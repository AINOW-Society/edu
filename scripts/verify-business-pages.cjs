const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];

const app={URL,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'},scrollTo(){}};
app.window=app;app.self=app;vm.createContext(app);
for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js','assets/platform-about.js','assets/platform-services.js',...languages.map(lang=>`biz/locales/locales-${lang}.js`),'biz/locales/locales.js'])vm.runInContext(read(file),app,{filename:file});
const registry=app.AINOW['locales/locales'].TRANSLATIONS;
const text=(lang,key)=>key.split('.').reduce((value,part)=>value?.[part],registry[lang]);
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(''):tree&&typeof tree==='object'?(tree.props.dangerouslySetInnerHTML?.__html||'')+words(tree.children):['string','number'].includes(typeof tree)?String(tree):'';
function load(lang){
  const missing=[],sandbox={...app};sandbox.window=sandbox;
  sandbox.lucide=new Proxy({},{get:(_,name)=>'icon-'+String(name)});
  sandbox.React={useEffect(){},createElement:(type,props,...children)=>typeof type==='function'?type({...props,children}):({type,props:props||{},children})};
  const t=key=>{const value=text(lang,key);if(value===undefined)missing.push(key);return value??key;};
  sandbox.AINOW={...app.AINOW,'src/components':{useLanguage:()=>({lang,t})}};
  vm.createContext(sandbox);for(const file of ['biz/src/StaticPages.js','biz/src/help.js'])vm.runInContext(read(file),sandbox,{filename:file});
  return{missing,about:page=>nodes(sandbox.AINOW['src/StaticPages'].StaticPage({page})),guide:page=>nodes(sandbox.AINOW['src/help'].GUIDE_PAGES[page]({t,lang,embedded:true}))};
}
const pages=[...['about','policies','documents','partners','accessibility'].map(page=>['about',page]),...['features','shortcuts','tools'].map(page=>['guide',page])];
const every=run=>{for(const lang of languages){const view=load(lang);for(const [kind,page] of pages)run(view[kind](page),`${lang} ${page}`,kind,view);}};
const links=tree=>tree.filter(node=>node.type==='a');

test('every text on the About and Help detail pages exists in all three languages',()=>{
  every((tree,name,kind,view)=>{assert.ok(words(tree[0]).length>60,name);assert.deepEqual(view.missing,[],name);});
});

test('the operator and the education partner are named in the chosen language',()=>{
  const expected={
    en:[['Organization:','Email:','Status:','Law on Associations and Foundations'],'Macedonian Civic Education Center'],
    mk:[['Организација:','Е-маил:','Статус:','Законот за здруженија и фондации'],'Македонски центар за граѓанско образование'],
    sq:[['Organizata:','Email:','Statusi:','Ligjit për shoqata dhe fondacione'],'Qendra Maqedonase për Edukim Qytetar']
  };
  for(const lang of languages){
    const view=load(lang),policies=words(view.about('policies')[0]),partner=links(view.about('partners')).find(link=>link.props.href==='https://www.mcgo.org.mk');
    for(const part of expected[lang][0])assert.ok(policies.includes(part),lang+': '+part);
    assert.ok(words(partner).includes(expected[lang][1]),lang);
    if(lang!=='en')assert.doesNotMatch((lang==='sq'?policies.replace(/Email:/g,''):policies)+words(partner),/Organization|Email|Status:|Non-profit|Macedonian/);
  }
});

test('colours come from the shared design, so light and dark both stay readable',()=>{
  every((tree,name)=>{for(const node of tree)assert.doesNotMatch(String(node.props.className||''),/\b(slate|teal|amber|sky|emerald|green|blue|opal|coral|charcoal|stone|mist|white|black)\b|shadow|scale|opacity-0|text-\[10px\]|uppercase/,name);});
});

test('headings go down one level at a time',()=>{
  every((tree,name,kind)=>{
    let level=kind==='guide'?1:0;
    for(const next of tree.filter(node=>/^h[1-6]$/.test(node.type)).map(node=>Number(node.type[1]))){assert.ok(next<=level+1,`${name}: h${level} is followed by h${next}`);level=next;}
    if(kind==='about')assert.equal(tree.filter(node=>node.type==='h1').length,1,name);
  });
});

test('the accessibility page says where to report a barrier, right after asking for it',()=>{
  for(const lang of languages){
    const tree=load(lang).about('accessibility'),last=tree.findLastIndex(node=>node.type==='li'),mail=tree.findIndex(node=>node.props.href==='mailto:contact@ainow.mk');
    assert.ok(mail>last,lang);assert.ok(words(tree[0]).includes(app.AINOWPlatform.text(lang,'contactText')),lang);
  }
});

test('the GPLv3 link opens a readable text file in a new tab',()=>{
  for(const lang of languages){
    const link=links(load(lang).about('policies')).find(node=>words(node)==='GPLv3');
    assert.equal(link.props.href,app.AINOWPlatform.href('assets/licenses/gpl-3.0.txt'));assert.equal(link.props.target,'_blank');assert.match(link.props.rel,/noopener/);
  }
  assert.match(read('assets/licenses/gpl-3.0.txt'),/GNU GENERAL PUBLIC LICENSE/);
});

test('links that open a new tab are protected',()=>{
  every((tree,name)=>{for(const link of links(tree))if(link.props.target==='_blank')assert.match(String(link.props.rel),/noopener/,name+': '+link.props.href);});
});

test('the About link is an ordinary shared button',()=>{
  for(const lang of languages){const link=links(load(lang).about('about')).find(node=>node.props.href===app.AINOW_ABOUT_CONTENT.sources.about);assert.match(link.props.className,/^ainow-button\b/);}
});

test('an unknown About address shows the About page',()=>{
  const view=load('en');assert.equal(words(view.about('missing')[0]),words(view.about('about')[0]));
});

test('the shortcut list has the five shortcuts that exist, each with a translated name',()=>{
  for(const lang of languages){
    const tree=load(lang).guide('shortcuts'),rows=tree.filter(node=>node.type==='li').map(row=>{const keys=nodes(row).filter(node=>node.type==='kbd').map(words);return{keys:keys.join(' '),label:words(row).replace(keys.join(''),'').trim()};});
    assert.deepEqual(rows.map(row=>row.keys),['Ctrl / Cmd K','/','Ctrl / Cmd J','?','Esc']);
    for(const row of rows)assert.ok(row.label.length>2,lang+' '+row.keys);
    assert.deepEqual(rows.slice(0,2).map(row=>row.label),['searchAll','searchPage'].map(key=>app.AINOWUi.text(lang,key)));assert.equal(rows[2].label,app.AINOW['locales/locales'].TRANSLATIONS[lang].scratchpad.title);
    assert.equal(tree.filter(node=>/^h[1-6]$/.test(node.type)).length,0,'the page heading is already shown by Help');
  }
});

test('Help uses the names from the menu and describes Situations once',()=>{
  for(const lang of languages){
    const titles=load(lang).guide('features').filter(node=>node.type==='h2').map(words);
    assert.deepEqual(titles,['prompts','agents','situations','builder'].map(key=>text(lang,'nav.'+key)));
  }
});

test('the AI tools list has no closed or renamed services and every outside link is marked',()=>{
  for(const lang of languages){
    const tree=load(lang).guide('tools'),tools=links(tree),names=tools.map(link=>words(link).trim());
    for(const name of ['Tome','Play.ht','CodeWP','Quizizz AI'])assert.ok(!names.includes(name),name);
    assert.equal(tools[names.indexOf('Wayground')].props.href,'https://wayground.com');
    assert.equal(new Set(names).size,names.length);
    for(const link of tools)assert.equal(nodes(link).filter(node=>node.type==='icon-ExternalLink').length,1,words(link));
    assert.ok(tree.some(node=>node.type==='h2'&&words(node).trim()===text(lang,'help.sections.tools.categories.privacy')),lang);
  }
});
