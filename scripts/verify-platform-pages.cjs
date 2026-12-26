const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
function platform(origin='https://example.test/sub/'){const s={URL,document:{currentScript:{src:origin+'assets/platform.js'}},location:{protocol:origin.startsWith('file:')?'file:':'https:'}};s.window=s;vm.runInNewContext(read('assets/platform.js'),s);return s.AINOWPlatform;}
test('every platform menu label is translated and all workspaces use the same canonical pages',()=>{
  for(const origin of ['https://example.test/sub/','file:///D:/AINOW/']){const p=platform(origin);
    for(const lang of ['en','mk','sq'])for(const item of p.pages){assert.notEqual(p.text(lang,item.id),item.id);assert.ok(p.links(lang,true).includes(p.href(item.id)));}
    assert.equal(p.href('help'),origin+'help.html');assert.equal(p.href('about'),origin+'about.html');assert.equal(p.href('policies'),origin+'about.html#/page/policies');
    const destinations=[...p.footer('en').matchAll(/href="([^"]+)"/g)].map(match=>new URL(match[1]));
    assert.ok(destinations.some(url=>url.origin==='https://github.com'&&url.pathname==='/AINOW-Society/'));assert.equal(p.text('en','about'),'About');assert.equal(p.languages.map(x=>x.code).join(','),'en,mk,sq');assert.equal(p.languages.map(x=>x.label).join(','),'EN,MK,SQ');
  }
});
test('all main workspace pages load the common contract and menu styles',()=>{
  const files=['index.html','edu/index.html','dev/index.html',...['index','agents','playbooks','builder'].map(x=>'biz/'+x+'.html'),'help.html','about.html','settings.html'];
  for(const file of files){assert.ok(read(file).includes('assets/platform.js'),file);assert.ok(read(file).includes('assets/platform.css'),file);}
  const s={URL,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:'}};s.window=s;vm.createContext(s);for(const file of ['assets/platform.js','assets/platform-navigation.js','edu/js/i18n.js'])vm.runInContext(read(file),s);
  assert.deepEqual(['en','mk','sq'].map(lang=>s.AINOWNavigation.text(lang,'glossary')),['Glossary','Речник','Glosar']);
  const education=vm.runInContext('I18n.translations',s);for(const lang of ['en','mk','sq'])assert.deepEqual(Object.keys(education[lang]).filter(key=>/^(?:about|help)\./.test(key)),[]);
});
test('older Business help and about links preserve useful destinations',()=>{
  for(const [file,hash,expected] of [['help','#/guide/features','../help.html#/biz/features'],['help','#/page/policies','../about.html#/page/policies'],['about','#/page/partners','../about.html#/page/partners'],['help','','../help.html'],['about','','../about.html']]){let got;vm.runInNewContext(read('biz/'+file+'.html').match(/<script>([\s\S]*?)<\/script>/)[1],{location:{hash,replace:url=>got=url}});assert.equal(got,expected);}
});
test('Society programme and optional community information have reviewed sources and complete translations',()=>{
  const s={window:{}};vm.runInNewContext(read('assets/platform-about.js'),s);const data=s.window.AINOW_ABOUT_CONTENT;
  assert.equal(data.sources.about,'https://ainow.mk/about');assert.equal(data.sources.join,'https://ainow.mk/join');assert.equal(data.sources.programme,'https://ainow.mk/program');
  assert.equal(data.reviewed,'2026-10-22');
  for(const lang of ['en','mk','sq']){assert.equal(data[lang].priorities.length,8);assert.equal(data[lang].focusDetails.length,8);assert.equal(data[lang].mapLabels.length,4);assert.equal(data[lang].workspaceSummaries.length,3);for(const row of data[lang].focusDetails){assert.equal(row.length,2);assert.ok(row.every(text=>typeof text==='string'&&text.length>20));}for(const key of Object.keys(data.en))assert.ok(data[lang][key],lang+':'+key);}
  const page=read('about.html'),content=page.indexOf('assets/platform-about.js');assert.ok(content>=0&&content<page.indexOf('biz/src/StaticPages.js'));
});

test('Help explains every workspace with steps and a worked example, and answers every question in plain text',()=>{
  const s={window:{}};vm.runInNewContext(read('assets/platform-help.js'),s);const content=s.window.AINOW_HELP_CONTENT;
  assert.equal(content.sections.map(section=>section.id).sort().join(),'biz,dev,edu,general');
  for(const lang of ['en','mk','sq'])for(const {id,topics}of content.sections){
    const pages=topics.map(topic=>content[lang].topics[topic.id]),questions=pages.flatMap(page=>Object.values(page.questions||{}));
    assert.ok(pages.some(page=>page.steps?.length>=4&&page.steps.every(([title,body])=>title&&body)&&page.example&&page.check),lang+' '+id);
    assert.ok(questions.length>=3,lang+' '+id);for(const [question,answer]of questions){assert.ok(question&&answer);assert.doesNotMatch(answer,/<\w|onclick|location\./i);}
  }
});
test('shared offline files contain all page dependencies and stay inside the public web',()=>{
  const s={self:{}};vm.runInNewContext(read('assets/platform-files.js'),s);const files=s.self.AINOW_PLATFORM_FILES;
  for(const file of files){assert.ok(fs.existsSync(path.join(root,file)),file);assert.doesNotMatch(file,/android|mobile-prototype|\.\./);}
  for(const page of ['help.html','about.html'])for(const match of read(page).matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)){const file=match[1];if(!/^(https?:|mailto:)/.test(file))assert.ok(files.includes(file),page+':'+file);}
});
test('the platform worker uses its own cache and preserves workspace caches during migration',async()=>{
  const handlers={},deleted=[],current={ok:true,release:'platform'},s={URL,self:{location:{href:'https://example.test/service-worker.js'},clients:{claim:async()=>{}},addEventListener:(type,fn)=>handlers[type]=fn},caches:{keys:async()=>['ainow-platform-old','ainow-platform-v0.96','ai-edu-current','ai-edu-root-legacy','ainow-biz-current','ainow-dev-current'],delete:async name=>deleted.push(name),open:async name=>name==='ainow-platform-v0.96'?{match:async()=>current}:{keys:async()=>[{url:'https://example.test/'+(name==='ai-edu-root-legacy'?'index.html':'edu/index.html')}] }},fetch:async()=>{throw Error('Offline');}};
  s.importScripts=()=>vm.runInNewContext(read('assets/platform-files.js'),s);vm.runInNewContext(read('service-worker.js'),s);
  let pending;handlers.activate({waitUntil:p=>pending=p});await pending;assert.deepEqual(deleted,['ainow-platform-old','ai-edu-root-legacy']);
  let response;handlers.fetch({request:{method:'GET',url:'https://example.test/help.html'},respondWith:p=>response=p});assert.equal(await response,current);
  let intercepted=false;handlers.fetch({request:{method:'GET',url:'https://example.test/dev/index.html'},respondWith:()=>intercepted=true});assert.equal(intercepted,false);
});


test('one workspace menu model supplies translated internal links, shared utilities and active state',()=>{
 const s={URL,document:{currentScript:{src:'https://example.test/sub/assets/platform.js'}},location:{protocol:'file:',pathname:'/sub/edu/index.html'}};s.window=s;vm.createContext(s);
 vm.runInContext(read('assets/platform.js'),s);vm.runInContext(read('assets/platform-navigation.js'),s);
 const menu=s.AINOWNavigation;
 for(const lang of ['en','mk','sq'])for(const workspace of ['edu','biz','dev']){
   const primary=menu.render(workspace,lang,{active:'home',counts:{saved:3}}),common=menu.render(workspace,lang,{group:'common'});
   assert.equal((primary.match(/aria-current="page"/g)||[]).length,1);
   assert.equal((primary.match(/data-nav-id=/g)||[]).length,menu.primary[workspace].length);
   for(const item of [...menu.primary[workspace],...menu.utilities[workspace]])assert.notEqual(menu.text(lang,item.label),undefined);
   for(const [,url] of (primary+common).matchAll(/href="([^"]+)"/g))assert.ok(url.startsWith('https://example.test/sub/'));
   assert.ok(common.includes('data-nav-id="settings"'));assert.ok(common.includes('data-nav-id="about"'));assert.ok(!common.includes('data-nav-id="help"'));
   assert.doesNotMatch(primary,/ainow\.mk|github\.com|chatgpt|gemini|claude/i);
 }
 assert.equal(menu.text('sq','glossary'),'Glosar');
 assert.ok(menu.render('biz','en',{group:'utilities'}).includes('data-nav-action="notes"'));
 assert.ok(menu.render('dev','en',{group:'utilities',counts:{saved:3}}).includes('>3</span>'));
});

test('Education Resources uses the same menu and keeps unrelated sidebar lists retired',()=>{
 const links=[],sidebar={innerHTML:'',firstElementChild:{},setAttribute(){},querySelectorAll:()=>links},s={URL,document:{currentScript:{src:'https://example.test/assets/platform.js'},getElementById:id=>id==='sidebar'?sidebar:null,querySelector:()=>null,addEventListener(){}},location:{protocol:'file:',pathname:'/edu/index.html'},I18n:{lang:'en',t:key=>key}};
 s.window=s;vm.createContext(s);for(const file of ['assets/platform.js','assets/platform-navigation.js'])vm.runInContext(read(file),s);vm.runInContext(read('edu/js/app.js')+';this.subject=App;',s);
 const app=Object.assign(s.subject,{currentView:'resources',phone:{matches:false},keepFocus:draw=>draw(),markMenu(){}});
 app.drawMenu();assert.ok(sidebar.innerHTML.includes('data-nav-id="resources" class="ainow-menu-item" aria-current="page"'));
 assert.doesNotMatch(sidebar.innerHTML,/AINOW Society|sidebar-ai-tools|sidebar-tip|github.com|claude.ai|gemini.google/);
 assert.equal((sidebar.innerHTML.match(/data-nav-id=/g)||[]).length,8);
 const link={dataset:{navId:'prompts'},setAttribute:(name,value)=>{link[name]=value;}};links.push(link);app.drawMenu();assert.equal(link.href,'#/prompts');
});
