const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];

function shared(more=[],extra={}){
  const sandbox={URL,Intl,console,setTimeout(){},clearTimeout(){},addEventListener(){},document:{currentScript:{src:'https://example.test/assets/platform.js'},addEventListener(){},removeEventListener(){},getElementById:()=>null,querySelector:()=>null},location:{protocol:'file:',pathname:'/index.html',hash:''},localStorage:{getItem:()=>null},...extra};
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/ui.js',...more])vm.runInContext(read(file),sandbox,{filename:file});
  return sandbox;
}
const controls=html=>[...html.matchAll(/<(?:a|button)[^>]*data-header-control="([a-z]+)"[^>]*>/g)];
const names=html=>controls(html).map(match=>match[1]);
const languageBar=html=>html.match(/<div class="ainow-popover-host"><button[^>]*data-header-control="language"[\s\S]*?<\/div><\/div>/)[0];

test('one shared top bar draws the controls that a page asks for, always in the same order',()=>{
  const {AINOWUi:U,AINOWPlatform:P}=shared();
  for(const lang of languages){
    const ui=U.create(U.markup,lang),all=String(ui.header({workspace:'biz',homeHref:'index.html',theme:'dark',search:true,notes:'Notes',menu:true})),short=String(ui.header({theme:'light',workspaces:false}));
    assert.deepEqual(names(all),['search','workspaces','notes','language','theme','about','menu']);
    assert.deepEqual(names(short),['language','theme','about']);
    for(const [tag]of [...controls(all),...controls(short)]){const label=tag.match(/aria-label="([^"]+)"/)[1];assert.ok(label.length>2);assert.ok(tag.includes('title="'+label+'"'),tag);assert.match(tag,/class="ainow-icon-control/);}
    assert.ok(all.includes(P.icon('Sun'))&&!all.includes(P.icon('Moon'))&&short.includes(P.icon('Moon')));
    assert.match(all,/<a class="ainow-brand" href="index.html" aria-label="AINOW BIZ">/);assert.match(short,/<span class="ainow-brand">/);assert.ok(!short.includes('ainow-workspace-label'));
    assert.equal(languageBar(all),languageBar(short),'the language button is the same with and without the other controls');
  }
});

test('every page starts with the same way past the menu, straight to its heading',()=>{
  const heading={focus(){heading.focused=true;}},document={currentScript:{src:'https://example.test/assets/platform.js'},addEventListener(){},removeEventListener(){},getElementById:()=>null,querySelector:()=>null,querySelectorAll:selector=>selector==='main h1'?[{closest:()=>({}),focus(){throw Error('hidden');}},heading]:[]};
  const {AINOWUi:U}=shared([],{document}),words={en:'Skip to content',mk:'Прескокни до содржината',sq:'Kalo te përmbajtja'};
  for(const lang of languages)for(const menu of [false,true]){
    const html=String(U.create(U.markup,lang).header({theme:'light',menu}));
    assert.ok(html.startsWith('<div class="ainow-header-inner"><button type="button" class="ainow-skip" data-ui-action="skip" data-ui-value="">'+words[lang]+'</button>'),html.slice(0,200));
  }
  const run={},host={addEventListener:(type,handler)=>{run[type]=handler;},contains:()=>true},target={dataset:{uiAction:'skip',uiValue:''},closest:()=>target};
  U.listen(host,{});run.click({target});assert.equal(heading.focused,true);
  for(const file of ['edu/index.html','edu/js/app.js','dev/shell.js','assets/platform-pages.js','assets/platform.css','dev/styles.css','edu/css/styles.css'])assert.ok(!/["' .](?:edu-skip|platform-skip|skip)["'{: ]/.test(read(file)),file+' has its own skip link');
});

test('the language button names the language, and its list writes every language in its own words',()=>{
  const {AINOWUi:U,AINOWPlatform:P}=shared();
  for(const lang of languages){
    const bar=languageBar(String(U.create(U.markup,lang).header({theme:'light'}))),name=P.text(lang,'language')+': '+lang.toUpperCase();
    assert.ok(bar.includes('aria-label="'+name+'"')&&bar.includes('aria-expanded="false"')&&bar.includes('aria-controls="ainow-languages"')&&bar.includes(P.icon('Globe')));
    assert.match(bar,/<div id="ainow-languages"[^>]* hidden>/);
    assert.deepEqual([...bar.matchAll(/<button type="button" lang="([a-z]+)" aria-pressed="(true|false)" data-ui-action="language" data-ui-value="([a-z]+)"><span>([^<]+)<\/span>/g)].map(match=>match.slice(1,5).join(' ')),[...P.languages].map(item=>[item.code,item.code===lang,item.code,item.name].join(' ')));
    assert.equal(bar.split(P.icon('Check')).length,2);
  }
});

test('choosing a language closes the list and gives the focus back to the button',()=>{
  const {AINOWUi:U}=shared(),own=new Map(),focused=[];
  const button={getAttribute:()=>'list',setAttribute(){},contains:target=>target===button,focus:()=>focused.push('button')},panel={hidden:true},choice={localName:'button',closest:()=>choice},link={localName:'a',closest:()=>link};
  const host={querySelector:selector=>selector==='[aria-controls]'?button:panel,addEventListener:(type,run)=>own.set(type,run),removeEventListener:type=>own.delete(type),contains:()=>true},area={querySelectorAll:selector=>selector==='.ainow-popover-host'?[host]:[]};
  const release=U.popovers(area),press=target=>own.get('click')({target});
  press(button);assert.equal(panel.hidden,false);press(choice);assert.equal(panel.hidden,true);assert.deepEqual(focused,['button']);
  press(button);press(link);assert.equal(panel.hidden,true);assert.equal(focused.length,1);
  release();assert.equal(own.size,0);
});

test('the start page has the same language button as the workspaces, then appearance and About',()=>{
  const {AINOWUi:U,AINOWStart}=shared(['assets/quick-search.js','assets/prompt-text.js','assets/prompt-actions.js','dev/core.js','assets/platform-start.js'],{module:undefined});
  for(const lang of languages){
    const start=String(AINOWStart.header(lang,'light'));
    assert.deepEqual(names(start),['language','theme','about']);
    assert.equal(languageBar(start),languageBar(String(U.create(U.markup,lang).header({workspace:'edu',theme:'light',menu:true}))));
  }
});

test('no page keeps a top bar of its own',()=>{
  const files=['index.html','404.html','help.html','about.html','settings.html','edu/index.html','biz/index.html','dev/index.html','edu/js/app.js','biz/src/components/layout/Header.js','assets/platform-start.js','assets/platform-pages.js','dev/shell.js'];
  for(const file of files)assert.doesNotMatch(read(file),/ainow-icon-control|ainow-language|start-language|ainow-header-inner/,file);
  for(const file of ['edu/js/app.js','biz/src/components/layout/Header.js','assets/platform-start.js','404.html'])assert.match(read(file),/\.header\(\{/,file);
  for(const file of ['landing.css','edu/css/styles.css'])assert.doesNotMatch(read(file),/start-language|header-shared|\.ainow-header|\.ainow-icon-control/,file);
});

test('on a phone About and the appearance move into the menu only where there is a menu',()=>{
  const {AINOWUi:U}=shared(),ui=U.create(U.markup,'en'),css=read('assets/design-system.css');
  assert.match(String(ui.header({theme:'light',menu:true})),/class="ainow-header-actions has-menu"/);assert.match(String(ui.header({theme:'light'})),/class="ainow-header-actions"/);
  for(const name of ['about','theme'])for(const [rule]of css.matchAll(/[^{}\n]*\{display:none\}/g))if(rule.includes('[data-header-control='+name+']'))assert.ok(rule.includes('.has-menu '),rule);
  assert.match(css,/\.ainow-header-actions\.has-menu :is\(\[data-header-control=notes\],\[data-header-control=about\]\)/);
});
