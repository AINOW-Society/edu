const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const pages=['index.html','help.html','about.html','settings.html','404.html','edu/index.html','dev/index.html','biz/index.html','biz/agents.html','biz/playbooks.html','biz/builder.html'];
const local=(page,value)=>path.posix.normalize(path.posix.join(path.posix.dirname(page),value.split(/[?#]/)[0]));
const sheetsOf=page=>[...read(page).matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match=>match[1].startsWith('/')?match[1].slice(1):local(page,match[1]));
const sheets=[...new Set(pages.flatMap(sheetsOf))];
const old=/#(?:d97757|a94b30|efac91|f8eee8|3b2e28|faf9f7|f7f5f2|f5f4ef|fdfcfa|706a63|b7b2aa|e8e5df|eeebe8|3d3b36|0f766e|0d5c56|eaf3ef|86d4c5|183831|554a9e|f0eef9|c1b8f2|2d293f|191918|242422|2c2c29|6b5b4f)\b/gi;

test('the colours of the first look are gone from every page and style sheet',()=>{
  assert.ok(sheets.length>=10);
  for(const file of [...pages,...sheets])assert.deepEqual([...new Set(read(file).match(old)||[])],[],file);
});

test('Google Sans is the only interface font on every page',()=>{
  for(const file of [...pages,...sheets])assert.ok(!/manrope/i.test(read(file)),file);
  assert.match(read('assets/design-system.css'),/--ui-font:'Google Sans'/);
});

test('labels are written in sentence case, never forced into capitals',()=>{
  for(const file of sheets)assert.ok(!/text-transform:\s*uppercase/.test(read(file)),file);
});

test('every workspace page names its workspace so that it gets its own accent',()=>{
  const css=read('assets/design-system.css');
  for(const [page,mark] of [['edu/index.html','edu'],['biz/index.html','biz'],['biz/agents.html','biz'],['biz/playbooks.html','biz'],['biz/builder.html','biz'],['dev/index.html','dev']]){
    assert.match(read(page),new RegExp('<html[^>]*data-accent="'+mark+'"'),page);
    assert.ok(css.includes('[data-accent='+mark+']{'),mark);
  }
});

function parts(){
  const sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:'}};
  sandbox.window=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/prompt-actions.js','assets/ui.js'])vm.runInContext(read(file),sandbox,{filename:file});
  const ui=sandbox.AINOWUi.create(sandbox.AINOWUi.markup,'en');
  const card=ui.card({id:'a',title:'Title',href:'#a',text:'Text',category:'Writing',facts:['2 blanks'],copy:true,save:true,saved:true});
  return [
    ...['primary','utilities','common'].map(group=>sandbox.AINOWNavigation.render('dev','en',{group,active:'home',counts:{home:3}})),ui.apps({}),
    ui.library({title:'Prompts',intro:'Intro',search:ui.search({id:'s',label:'Search',value:''}),filters:ui.filterButton({active:2}),sort:ui.sort({value:'a',options:[{id:'a',label:'A'}]}),views:ui.views({value:'grid'}),notice:ui.toast({message:'Copied'}),summary:ui.summary({count:3,total:9,noun:'prompts',filters:[{id:'x',label:'X'}],note:'Note'}),content:ui.grid({items:[card]}),pager:ui.pager({page:4,pages:20,size:12,total:240})}),
    ui.grid({view:'list',items:[card]}),ui.grid({view:'table',items:[card]}),ui.empty({title:'None',text:'Text',action:'Clear'}),ui.loading(),
    ui.filterGroup({title:'Category',items:[{id:'a',label:'A',icon:'Heart',count:2,active:true}]}),ui.directory({items:[{href:'#',title:'T',text:'x',icon:'Heart',count:2}]}),
    ui.question({title:'Q',note:'n',progress:{step:1,total:2},feedback:'f',body:ui.choices({label:'Q',options:[{id:'a',label:'A',hint:'h',icon:'Heart'},{id:'b',label:'B'}],chosen:'a',answer:'b'}),actions:[{label:'Next'},{label:'Back',kind:'secondary'},{label:'Skip',kind:'text'},{label:'Delete',kind:'danger'}]}),
    ui.choices({label:'Q',compact:true,options:[{id:'a',label:'A'}]}),ui.paper({title:'T',body:'<p>x</p>',status:'s',note:'n',actions:[{label:'Copy'}]}),
    ui.contents({sections:[{id:'s',title:'S',text:'t',chapters:[{href:'#',title:'C',text:'t',note:'n',topics:[{href:'#',title:'T',done:true}]}]}]}),
    ui.article({back:{href:'#',label:'B'},title:'T',meta:'m',html:'<p>x</p>',aside:ui.toc({title:'C',items:[{href:'#',label:'L',active:true}]}),previous:{href:'#',title:'P'},next:{href:'#',title:'N'}}),
    ui.rows({items:[{title:'T',sub:'s',text:'x'}]}),ui.letters({items:['A']}),ui.segments({label:'S',value:'a',items:[{id:'a',label:'A',href:'#'}]}),
    ui.input({id:'i',label:'L',hint:'h',error:'e',value:''}),ui.checks({label:'L',items:[{id:'a',label:'A',note:'n'}]}),ui.facts({items:[{label:'L',value:'V',href:'#'}]}),
    ui.steps({items:[{title:'T',text:'x',link:{href:'#',label:'L'}}]}),ui.notice({title:'T',text:'x',tone:'problem',action:{label:'Retry'}}),ui.linkGroup({title:'T',items:[{href:'#',label:'L',count:1}]}),
    ui.card({id:'e',title:'T',href:'#',external:true,text:'x'})
  ].map(String).join('');
}

test('every class that a shared part draws has a style',()=>{
  const css=read('assets/design-system.css');
  const used=[...new Set([...parts().matchAll(/class="([^"]+)"/g)].flatMap(match=>match[1].split(/\s+/)))];
  assert.ok(used.length>70);
  assert.deepEqual(used.filter(name=>name!=='ainow-menu-primary'&&!new RegExp('\\.'+name+'(?![\\w-])').test(css)),[]);
});

test('no shared part hides its content behind a fold',()=>{
  assert.ok(!/<details|<summary/.test(parts()));
});

test('the names of the steps get the room they need and are never cut inside a word',()=>{
  const sheet=read('assets/design-system.css'),rules=[...sheet.matchAll(/([^{}]*ainow-stepper[^{}]*)\{([^{}]*)\}/g)].map(match=>({selector:match[1].trim(),style:match[2]}));
  assert.ok(rules.some(rule=>/container-type:inline-size/.test(rule.style)));assert.ok(rules.some(rule=>/minmax\(min-content,1fr\)/.test(rule.style)));
  for(const {selector,style} of rules)assert.doesNotMatch(style,/overflow-wrap:anywhere|word-break|hyphens:auto|clip-path/,selector);
  assert.doesNotMatch(read('assets/builder.css'),/builder-step/);
});

test('the row of AI apps goes on to the next line when a phone is too narrow for it',()=>{
  const css=read('assets/design-system.css'),rules=[...css.matchAll(/(?:^|\})\s*([^{}]*\.ainow-apps)\{([^}]*)\}/g)].map(([,selector,body])=>[selector.trim(),body]);
  assert.match(rules.find(([selector])=>selector==='.ainow-apps')[1],/flex-wrap:wrap/);
  assert.deepEqual(rules.filter(([selector,body])=>selector!=='.ainow-apps'&&/flex-wrap:wrap/.test(body)).map(([selector])=>selector),[]);
});
test('the foundation of every page is written once: spacing, text, links, buttons and the focus ring',()=>{
  const shared=read('assets/design-system.css'),own=sheets.filter(file=>file!=='assets/design-system.css'&&!/fonts\.css$/.test(file));
  for(const rule of ['*,::before,::after{box-sizing:border-box','body{','a{','ul,ol{','button{','img,svg{',':focus-visible{','.ainow-skip{'])assert.equal(shared.split('\n'+rule).length,2,rule);
  assert.deepEqual(sheets.flatMap(file=>read(file).split(/[{}]/).filter(rule=>/text-underline-offset/.test(rule)&&!/text-decoration(?:-line)?:[^;]*underline/.test(rule)).map(rule=>file+': '+rule)),[],'a link in a text keeps its line');
  assert.deepEqual(own.flatMap(file=>read(file).split(/\r?\n/).filter(line=>/^(?:\*|body|a|ul|ul,ol|button|img|img,svg|:focus-visible)(?:,[^{]*)?\{/.test(line)).map(line=>file+': '+line.slice(0,60))),[]);
});
const printed=()=>(read('assets/design-system.css').split('@media print{')[1]||'').split('\n}')[0];
test('paper has one shared look, and an open prompt is printed instead of the list behind it',()=>{
  assert.deepEqual(sheets.filter(file=>/@page|color-scheme:light\}/.test(read(file).split('@media print').slice(1).join(''))),['assets/design-system.css']);
  const print=printed(),hidden=print.split('{display:none!important}')[0];
  for(const part of ['.ainow-header','.ainow-sidebar','.platform-footer','.no-print','button','input','select','.ainow-library-toolbar','.ainow-pagination','.ainow-back','.ainow-reading-nav','.ainow-apps','.ainow-reader-tools','.ainow-reader-side','.ainow-reader-footer'])assert.ok(hidden.includes(part),part);
  assert.ok(print.includes('.ainow-app:has(~* .ainow-reader-overlay:not(.no-print)) .ainow-app-body')||print.includes(':has(.ainow-reader-overlay:not(.no-print))'));
  assert.match(read('assets/ui.js'),/className:'ainow-reader-overlay',/);
});
test('buttons stay flat and motion stops for people who ask for less of it',()=>{
  const css=read('assets/design-system.css');
  assert.ok(!/\.ainow-button[^{]*\{[^}]*box-shadow:(?!none)/.test(css));
  assert.match(css,/prefers-reduced-motion:reduce/);
});

test('no page carries a second styling tool: the look comes from the shared style sheets alone',()=>{
  const pages=['index.html','404.html','help.html','about.html','settings.html','edu/index.html','biz/index.html','biz/agents.html','biz/playbooks.html','biz/builder.html','dev/index.html'];
  for(const file of [...pages,'biz/sw.js','dev/offline-files.js','assets/platform-files.js','THIRD_PARTY_NOTICES.md'])assert.ok(!/tailwind/i.test(read(file)),file);
  for(const file of ['biz/libs/tailwindcss.js','assets/tailwind-theme.js','assets/licenses/tailwindcss-LICENSE.txt'])assert.ok(!fs.existsSync(path.join(root,file)),file);
});
test('a header button reached with the keyboard leaves the page where it is',()=>{
  const css=read('assets/design-system.css'),room=/html\{[^}]*scroll-padding-top:(\d+)px/.exec(css)[1];
  assert.ok(css.includes('.ainow-header :is(a,button){scroll-margin-top:-'+room+'px}'));
});

test('scroll bars have one quiet look where there is a mouse, and the one in the menu stays inside its frame',()=>{
  const css=read('assets/design-system.css');
  assert.deepEqual([...css.matchAll(/^(.*)::-webkit-scrollbar-thumb\{([^}]*)\}/gm)].map(match=>[match[1],/background/.test(match[2])]),[['',true],['.ainow-sidebar-scroll',false]]);
  assert.match(css,/\n\.ainow-sidebar-scroll\{flex:1;min-height:0;margin:12px 12px 0 8px;[^}]*overflow-y:auto/);
  assert.match(css,/@media\(hover:hover\) and \(pointer:fine\)\{\s*\.ainow-sidebar-scroll\{margin-right:4px;scrollbar-gutter:stable\}/);
  assert.ok(css.slice(0,css.indexOf('::-webkit-scrollbar')).lastIndexOf('@media(hover:hover) and (pointer:fine){')>css.slice(0,css.indexOf('::-webkit-scrollbar')).lastIndexOf('\n}'));
  for(const file of sheets)assert.ok(!/scrollbar-width/.test(file==='assets/design-system.css'?read(file).replace(/@supports not selector\(::-webkit-scrollbar\)\{[^}]*\}\}/,''):read(file)),file);
});

test('every style belongs to something that a page really draws',()=>{
  const sources=[],walk=folder=>{for(const item of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){const file=path.posix.join(folder,item.name);if(item.isDirectory()){if(!/^(?:\.git|build|dist|docs|android|mobile-prototype|scripts|assets\/licenses|biz\/(?:libs|data)|dev\/(?:content|tools)|edu\/js\/lib)$/.test(file))walk(file);}else if(/\.(?:js|html)$/.test(file)&&!file.endsWith('search-index.js'))sources.push(read(file));}};
  walk('.');
  const text=sources.join('\n'),built=new Set(['is-danger','is-list','is-table','is-good','is-next','is-prev','ainow-menu-utilities','ainow-menu-common']);
  for(const file of sheets){
    const names=new Set([...read(file).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\{[^{}]*\}/g,'{}').matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(match=>match[1]));
    assert.deepEqual([...names].filter(name=>!built.has(name)&&!new RegExp('(?:^|[^\\w-])'+name+'(?:$|[^\\w-])').test(text)),[],file);
  }
});

test('menus on small screens come in from the right, where the menu button is',()=>{
  const css=read('assets/design-system.css'),drawers=[...css.matchAll(/([^{}]*(?:drawer|sidebar)[^{}]*)\{([^}]*position:fixed[^}]*)\}/g)];
  assert.ok(drawers.length>=2);
  for(const [,selector,rule] of drawers){assert.match(rule,/inset:0 0 0 auto/,selector);assert.match(rule,/translateX\(100%\)/,selector);}
  for(const file of sheets)assert.ok(!/(?:sidebar|drawer)[^{}]*\{[^}]*translateX\(-100%\)/.test(read(file)),file);
});

test('a choice menu has the look of the app on a computer and stays the one of the phone on a touch screen',()=>{
  const sheet=read('assets/design-system.css'),start=sheet.indexOf('@media(hover:hover) and (pointer:fine){@supports(appearance:base-select){');
  assert.ok(start>0,'the styled menu is only for a mouse and for browsers that know it');
  let depth=0,end=start;
  do{const mark=sheet[end++];if(mark==='{')depth++;if(mark==='}')depth--;}while(depth||end<start+80);
  const block=sheet.slice(start,end),outside=sheet.slice(0,start)+sheet.slice(end);
  assert.match(block,/select,[^{]*::picker\(select\)\{appearance:base-select\}/);
  assert.match(block,/::picker\(select\)\{[^}]*background:var\(--ui-surface\)[^}]*color:var\(--ui-ink\)/);
  assert.match(block,/option:checked::checkmark\{[^}]*visibility:visible/);assert.match(block,/option:is\(:hover,:focus-visible\)\{[^}]*background:var\(--ui-inset\)/);
  assert.doesNotMatch(outside,/base-select|::picker|::checkmark/);assert.match(outside,/\.ainow-sort-control option\{background:var\(--ui-surface\);color:var\(--ui-ink\)\}/);
});

test('the words in a choice field of a form stay in the middle of the field',()=>{
  const rule=read('assets/design-system.css').match(/\n\.ainow-field \.ainow-sort-control select\{([^}]*)\}/g).map(part=>part.trim()).filter(part=>part.includes('min-height'));
  assert.equal(rule.length,1);assert.doesNotMatch(rule[0],/[{;]font:/);assert.match(rule[0],/font-size:16px/);
});

test('every style name with --ui- that a page uses really exists',()=>{
  const files=[];
  const walk=folder=>{for(const entry of fs.readdirSync(path.join(root,folder),{withFileTypes:true})){const file=folder?folder+'/'+entry.name:entry.name;if(entry.isDirectory()){if(!/^(?:\.git|node_modules|libs|lib|data|content|docs|scripts|tools|dist|build)$/.test(entry.name))walk(file);}else if(/\.(?:css|js|html)$/.test(entry.name)&&!/search-index|data-|vendor/.test(entry.name))files.push(file);}};
  walk('');
  const defined=new Set([...read('assets/design-system.css').matchAll(/[{;\s](--ui-[\w-]+):/g)].map(match=>match[1]));
  const used=files.flatMap(file=>[...read(file).matchAll(/var\((--ui-[\w-]+)\s*\)/g)].map(match=>({name:match[1],file})));
  assert.ok(used.length>200);assert.ok(defined.size>15);
  assert.deepEqual([...new Set(used.filter(({name})=>!defined.has(name)).map(({name,file})=>name+' in '+file))],[]);
});
