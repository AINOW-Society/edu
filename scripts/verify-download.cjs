const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const listing=()=>JSON.parse(execFileSync('python',['-X','utf8',path.join('scripts','package-web.py'),'--list'],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}));
const start=()=>read('scripts/start.html');

test('the download opens to one index.html and one app folder',()=>{
  const names=Object.keys(listing());
  assert.deepEqual([...new Set(names.map(name=>name.split('/')[0]))].sort(),['app','index.html']);
  assert.equal(listing()['index.html'],'scripts/start.html');
});

test('every page, stylesheet and script a page asks for is inside the app folder',()=>{
  const files=listing(),missing=[];
  const pages=Object.keys(files).filter(name=>/^app\/([a-z]+\/)?[a-z0-9-]+\.html$/.test(name));
  assert.ok(pages.length>10);
  for(const page of pages)for(const [,ref] of read(files[page]).matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"#]+)"/g)){
    if(/^(https?:|data:|\/)/.test(ref))continue;
    const target=path.posix.normalize(path.posix.join(path.posix.dirname(page),ref.split('?')[0]));
    if(!files[target])missing.push(page+' -> '+ref);
  }
  assert.deepEqual(missing,[]);
});

test('files keep their relative positions so internal links do not change',()=>{
  const files=listing();
  for(const file of ['index.html','help.html','about.html','settings.html','edu/index.html','biz/index.html','dev/index.html','assets/platform.js','LICENSE','THIRD_PARTY_NOTICES.md'])assert.equal(files['app/'+file],file);
});

test('every file the offline workers store is in the download',()=>{
  const files=listing(),scope={self:{}};
  vm.runInNewContext(read('assets/platform-files.js'),scope);vm.runInNewContext(read('dev/offline-files.js'),scope);
  const wanted=[...scope.self.AINOW_PLATFORM_FILES.map(file=>path.posix.normalize('app/'+file)),...scope.self.AINOW_DEV_FILES.map(file=>path.posix.normalize('app/dev/'+file))];
  assert.ok(wanted.length>1000);
  assert.deepEqual(wanted.map(file=>file.split('?')[0]).filter(file=>!file.endsWith('/')&&!files[file]),[]);
});

test('website-only and developer files stay out of the download',()=>{
  const names=Object.keys(listing());
  for(const name of ['app/404.html','app/robots.txt','app/sitemap.xml','app/CNAME','app/README.md','app/AGENTS.md'])assert.ok(!names.includes(name),name);
  assert.deepEqual(names.filter(name=>/(^|\/)(tools|tests|docs|scripts|android|mobile-prototype|node_modules)\//.test(name)&&!name.startsWith('app/dev/assets/')),[]);
});

test('the start page opens the app when the app folder is beside it',()=>{
  const html=start(),code=[...html.matchAll(/<script>([\s\S]*?)<\/script[^>]*>/gi)].map(match=>match[1]).join('\n');
  const opened=[],probes=[],help={hidden:true};
  class Probe{constructor(){probes.push(this);}}
  const scope={Image:Probe,localStorage:{getItem:()=>null},location:{replace:url=>opened.push(url)},document:{documentElement:{dataset:{}},getElementById:()=>help}};
  scope.window=scope;vm.runInNewContext(code,scope);
  assert.equal(probes.length,1);
  assert.ok(listing()[probes[0].src],'The start page checks for a file that is really in the download');
  probes[0].onload();
  assert.deepEqual(opened,['app/index.html']);assert.equal(help.hidden,true);
});

test('the start page explains extracting the ZIP when the app folder is missing',()=>{
  const html=start(),code=[...html.matchAll(/<script>([\s\S]*?)<\/script[^>]*>/gi)].map(match=>match[1]).join('\n');
  const opened=[],probes=[],help={hidden:true};
  class Probe{constructor(){probes.push(this);}}
  const scope={Image:Probe,localStorage:{getItem(){throw Error('blocked');}},location:{replace:url=>opened.push(url)},document:{documentElement:{dataset:{}},getElementById:()=>help}};
  scope.window=scope;vm.runInNewContext(code,scope);
  probes[0].onerror();
  assert.deepEqual(opened,[]);assert.equal(help.hidden,false);
  for(const lang of ['en','mk','sq']){
    const block=html.match(new RegExp('<section lang="'+lang+'">([\\s\\S]*?)</section>'))?.[1]||'';
    assert.equal((block.match(/<li>/g)||[]).length,3,lang);assert.ok(/<h[12]>/.test(block),lang);
  }
});

test('the start page looks like the app: the same logo and the same colours in light and dark',()=>{
  const html=start(),tokens=read('assets/design-system.css').split(/\r?\n/),app={URL,Intl,localStorage:{getItem:()=>null},location:{protocol:'https:',pathname:'/',hash:''},document:{currentScript:{src:'https://x.test/assets/platform.js'},addEventListener(){}},addEventListener(){}};
  app.window=app;vm.runInNewContext(read('assets/platform.js'),app);assert.ok(html.includes(app.AINOWPlatform.logo()));assert.match(html,/\.ainow-logo-symbol\{fill:#00afef\}/,'the symbol is visible on a dark page');
  const light=tokens.find(line=>line.startsWith(':root{--ui-font')),dark=tokens.find(line=>line.startsWith('.dark,[data-theme=dark]{--ui-bg')),value=(line,name)=>line.match(new RegExp('--ui-'+name+':(#\\w+)'))[1];
  for(const [line,opening]of [[light,':root{'],[dark,'.dark{']]){
    const own=html.split('\n').find(row=>row.startsWith(opening));
    for(const name of ['bg','inset','surface','ink','soft'])assert.ok(own.includes('--'+name+':'+value(line,name)+';'),opening+name);
  }
  assert.doesNotMatch(html.split('</style>')[1],/#[\da-f]{3,8}\b/i);
});

test('the start page still works when scripts are switched off',()=>{
  assert.match(start(),/<noscript>[\s\S]*href="app\/index\.html"[\s\S]*<\/noscript>/);
});
