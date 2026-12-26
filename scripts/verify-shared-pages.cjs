const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const plain=value=>JSON.parse(JSON.stringify(value));
const nodes=value=>Array.isArray(value)?value.flatMap(nodes):value&&typeof value==='object'?[value,...nodes(value.children||[])]:[];
const text=value=>Array.isArray(value)?value.map(text).join(''):value&&typeof value==='object'?value.props?.dangerouslySetInnerHTML?'':text(value.children||[]):typeof value==='string'||typeof value==='number'?String(value):'';
const headings=list=>list.filter(node=>/^h[1-6]$/.test(node.type)).map(node=>Number(node.type[1]));
const complete=(list,where)=>{
  assert.doesNotMatch(JSON.stringify(list),/undefined|\{\w+\}|null null/,where);
  const levels=headings(list);assert.equal(levels[0],1,where+': starts with the page title');assert.equal(levels.filter(level=>level===1).length,1,where+': one page title');
  levels.forEach((level,index)=>assert.ok(!index||level-levels[index-1]<=1,where+': heading levels '+levels.join(' ')));
  assert.ok(!list.some(node=>['details','summary','select'].includes(node.type)),where+': nothing is folded away');
};
const styles=['assets/design-system.css','assets/platform.css','assets/platform-settings.css'].map(read).join('\n'),hooks=['services-heading','services-technical'];
const styled=(list,where)=>{for(const name of new Set(list.flatMap(node=>String(node.props.className||'').split(/\s+/).filter(Boolean))))assert.ok(hooks.includes(name)||new RegExp('\\.'+name+'(?![\\w-])').test(styles),where+': .'+name+' has no style');};

function storage(initial={}){
  const values=new Map(Object.entries(initial));
  return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function settings({lang='en',search='',theme='light',stored={},answer=true,outcome=''}={}){
  const slots=[],questions=[],chosen=[],store=storage(stored);let cursor=0;
  const s={URL,URLSearchParams,localStorage:store,location:{protocol:'file:',pathname:'/D:/AINOW/settings.html',search},document:{currentScript:{src:'file:///D:/AINOW/assets/platform.js'}},Intl,
    confirm:question=>{questions.push(question);return typeof answer==='function'?answer(question):answer;},
    React:{createElement:(type,props,...children)=>({type,props:props||{},children}),useState:value=>{const index=cursor++;if(!(index in slots))slots[index]=typeof value==='function'?value():value;return [slots[index],next=>slots[index]=typeof next==='function'?next(slots[index]):next];}}};
  s.window=s;s.self=s;vm.createContext(s);
  for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js','biz/src/utils.js','dev/core.js','assets/settings-data.js'])vm.runInContext(read(file),s,{filename:file});
  s.AINOWBackupControls='backup';
  vm.runInContext(read('assets/platform-settings.js'),s,{filename:'assets/platform-settings.js'});
  const render=()=>{cursor=0;return nodes(s.AINOWSettings({lang,theme,outcome,setLang:value=>chosen.push(['language',value]),setTheme:value=>chosen.push(['theme',value])}));};
  return {s,store,questions,chosen,render,name:key=>s.AINOWPlatform.text(lang,key)};
}
const work={favPrompts:'["one"]',favAgents:'["two"]',favPlaybooks:'["three"]',ainow_builder_state:'{"task":"Mine"}',ainow_scratchpad:'Business note',ainow_recent_items:'[]',ainow_lang:'mk','ainow-theme':'dark'};

test('Settings shows a row for every setting, open and complete in three languages',()=>{
  for(const lang of languages){
    const h=settings({lang}),list=h.render();complete(list,lang);styled(list,lang);
    const groups=list.filter(node=>node.props.role==='group');assert.equal(groups.length,2);
    assert.deepEqual(groups[0].children.map(button=>text(button)),['English','Македонски','Shqip']);assert.equal(groups[1].children.length,2);
    assert.deepEqual(groups[0].children.map(button=>button.props['aria-pressed']),languages.map(code=>code===lang));
    assert.deepEqual(list.filter(node=>node.type==='backup').map(node=>node.props.workspace),['biz','dev']);
    const danger=list.filter(node=>node.props.className?.includes('is-danger'));assert.deepEqual(danger.map(button=>[h.name('business'),h.name('development')].filter(name=>text(button).includes(name)).length),[1,1]);
    for(const section of list.filter(node=>node.type==='section'))assert.ok(list.some(node=>node.props.id===section.props['aria-labelledby']),lang+': every section has a name');
  }
});
test('Settings calls the practice checks what the menu calls them',()=>{
  for(const lang of languages){
    const h=settings({lang});vm.runInContext(read('assets/platform-navigation.js'),h.s);
    const name=new RegExp(h.s.AINOWNavigation.text(lang,'practice').split(' ').map(word=>word.slice(0,6)+'\\p{L}*').join(' '),'iu'),list=h.render();
    assert.match(list.find(node=>node.type==='backup'&&node.props.workspace==='dev').props.description,name);
    assert.match(text(list.filter(node=>node.props.className==='settings-row').at(-1)),name);
  }
});
test('language and appearance are chosen with one click and the page says when they are saved',()=>{
  const h=settings();const [language,appearance]=h.render().filter(node=>node.props.role==='group');
  language.children[2].props.onClick({});appearance.children[1].props.onClick({});assert.deepEqual(h.chosen,[['language','sq'],['theme','dark']]);
  for(const [outcome,problem]of [['saved',false],['failed',true]]){const status=settings({outcome}).render().find(node=>node.props.role==='status');assert.ok(text(status).length>10);assert.equal(status.props.className.includes('is-error'),problem);}
  assert.equal(text(settings().render().find(node=>node.props.role==='status')),'');
});
test('both workspaces are always visible, whatever workspace the address names',()=>{
  for(const search of ['','?workspace=dev','?workspace=biz','?workspace=edu','?workspace=nothing','?workspace=%3Cb%3E']){
    const list=settings({search}).render();assert.deepEqual(list.filter(node=>node.type==='backup').map(node=>node.props.workspace),['biz','dev'],search);
    const back=list.find(node=>node.props.className==='ainow-back'),expected=/=(edu|biz|dev)$/.exec(search)?.[1];
    assert.equal(back?.props.href,expected&&'file:///D:/AINOW/'+expected+'/index.html',search);
  }
});
test('clearing asks first, names the workspace and leaves everything else alone',()=>{
  const core=require('../dev/core.js'),stored={...work,[core.key]:JSON.stringify(core.emptyState())};
  for(const lang of languages)for(const [index,workspace]of ['biz','dev'].entries()){
    const press=h=>h.render().filter(node=>node.props.className?.includes('is-danger'))[index].props.onClick({}),status=h=>h.render().filter(node=>node.props.role==='status').map(text).join('');
    const name=workspace==='biz'?'business':'development';
    const kept=settings({lang,stored,answer:false});press(kept);assert.equal(kept.questions.length,1);assert.ok(kept.questions[0].includes(kept.name(name)));assert.doesNotMatch(kept.questions[0],/\{/);assert.deepEqual(Object.fromEntries(kept.store.values),stored);assert.equal(status(kept),'');
    let before;const h=settings({lang,stored,answer:()=>{before=Object.fromEntries(h.store.values);return true;}});press(h);
    assert.deepEqual(before,stored,'nothing may change before the answer');assert.ok(status(h).includes(h.name(name)));
    for(const key of ['favPrompts','favAgents','favPlaybooks','ainow_builder_state','ainow_scratchpad','ainow_recent_items'])assert.equal(h.store.values.has(key),workspace==='dev',key);
    assert.equal(h.store.values.has(core.key),workspace==='biz');assert.equal(h.store.getItem('ainow_lang'),'mk');assert.equal(h.store.getItem('ainow-theme'),'dark');
    const failing=settings({lang,stored});failing.store.removeItem=()=>{throw Error('blocked');};press(failing);assert.ok(status(failing).length>10);assert.ok(failing.render().some(node=>node.props.role==='status'&&node.props.className.includes('is-error')));assert.equal(failing.store.getItem('ainow_scratchpad'),'Business note');
  }
});
test('a new attempt with a copy clears the message of an earlier deletion',()=>{
  const h=settings({stored:work}),keys=()=>h.render().filter(node=>node.type==='backup').map(node=>node.props.key),first=keys();
  h.render().find(node=>node.props.className?.includes('is-danger')).props.onClick({});assert.notDeepEqual(keys(),first,'messages about earlier copies must disappear');
  const status=()=>h.render().filter(node=>node.props.role==='status').map(text).join('');assert.ok(status());
  h.render().find(node=>node.type==='backup').props.onStart();assert.equal(status(),'');
});

function open({page='help',lang='en',hash='',pathname='/D:/AINOW/'+page+'.html'}={}){
  const listeners=[],stores=new Map(),effects=[],scrolls=[],menu={scrollTop:0,clientHeight:400,getBoundingClientRect:()=>({top:100})};let frame,mounted;
  const slot=initial=>{const {store}=frame,index=frame.cursor++;if(!(index in store))store[index]=typeof initial==='function'?initial():initial;return index;};
  const s={URL,URLSearchParams,Intl,localStorage:storage(),location:{protocol:'file:',pathname,hash,search:''},history:{},scrollY:0,
    scrollTo:(...place)=>scrolls.push(place),addEventListener:(type,run)=>{if(type==='hashchange')listeners.push(run);},removeEventListener(){},
    lucide:new Proxy({},{get:(_,name)=>'icon-'+String(name)}),
    document:{currentScript:{src:'file:///D:/AINOW/assets/platform.js'},title:'',body:{dataset:{platformPage:page}},documentElement:{dataset:{},classList:{toggle(){}}},getElementById:()=>null,querySelector:()=>null},
    ReactDOMClient:{createRoot:()=>({render:node=>{mounted=node;}})},
    React:{Fragment:'fragment',createElement:(type,props,...children)=>({type,props:props||{},children}),
      useState(initial){const {store}=frame,index=slot(initial);return [store[index],next=>{store[index]=typeof next==='function'?next(store[index]):next;}];},
      useRef(initial){const {store}=frame,index=slot(()=>({current:initial}));return store[index];},
      useEffect(run,deps){const {store}=frame,index=slot(()=>({})),last=store[index];if(!last.deps||!deps||deps.some((value,place)=>value!==last.deps[place])){last.deps=deps||[];effects.push(run);}}}};
  s.window=s;s.self=s;vm.createContext(s);
  const load=file=>vm.runInContext(read(file),s,{filename:file});
  for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js',...languages.map(code=>`biz/locales/locales-${code}.js`),'biz/locales/locales.js'])load(file);
  const texts=s.AINOW['locales/locales'].TRANSLATIONS,missing=[];let current=lang;
  const useLanguage=()=>({lang:current,setLang:value=>{current=value;},isReady:true,t:key=>{const value=key.split('.').reduce((part,name)=>part?.[name],texts[current]);if(value===undefined)missing.push(key);return value??key;}});
  Object.assign(s.AINOW,{'src/hooks':{useLanguage,useStorageSync(){}},'src/components':{useLanguage},'src/components/layout/Header':{Header:'top'},'src/components/layout/Sidebar':{SidebarWrapper:'side'},'src/components/layout/Footer':{Footer:'bottom'}});
  s.AINOWSettings='settings';
  for(const match of read(page+'.html').matchAll(/<script src="([^"?]+)/g))if(/^(assets\/platform-(?!navigation|settings)|biz\/src\/(StaticPages|help)|edu\/js\/i18n)/.test(match[1]))load(match[1]);
  const expand=(node,place='root')=>{
    if(Array.isArray(node))return node.map((child,index)=>expand(child,place+'.'+index));
    if(!node||typeof node!=='object')return node;
    if(typeof node.type!=='function')return {...node,children:expand(node.children,place)};
    const own=place+':'+node.type.name,outer=frame;if(!stores.has(own))stores.set(own,[]);
    frame={store:stores.get(own),cursor:0};const result=node.type({...node.props,children:node.children});frame=outer;return expand(result,own);
  };
  const focused=[],element=node=>node&&{tabIndex:0,focus:()=>focused.push(text(node)),scrollIntoView(){},getAttribute:name=>node.props[name],querySelector:type=>element(nodes(node.children).find(child=>child.type===type)),querySelectorAll:type=>nodes(node.children).filter(child=>child.type===type).map(element)};
  const view=()=>{
    const all=nodes(expand(mounted));s.document.getElementById=id=>element(all.find(node=>node.props.id===id))||null;
    for(const node of all)if(node.props.ref)node.props.ref.current=element(node);
    const main=nodes(all.find(node=>node.type==='main').children),side=nodes(all.find(node=>node.type==='side').children),links=side.filter(node=>node.type==='a'),marked=links.findIndex(node=>node.props['aria-current']==='page');
    s.document.querySelector=()=>marked<0?null:{closest:()=>menu,getBoundingClientRect:()=>({top:100+marked*50-menu.scrollTop})};
    for(const run of effects.splice(0))run();
    return {all,main,side};
  };
  view();
  return {s,missing,scrolls,focused,menu,view,title:()=>s.document.title,texts:texts[lang],name:key=>s.AINOWPlatform.text(lang,key),go(next){s.location.hash=next;for(const run of listeners)run({});return view();}};
}
const local=list=>list.filter(node=>node.type==='a'&&node.props.href?.startsWith('#/')).map(node=>node.props.href);
const exists=(h,href)=>{const url=new URL(href);if(url.protocol!=='file:')return true;return fs.existsSync(path.join(root,decodeURIComponent(url.pathname).replace('/D:/AINOW/','')));};
const topicsOf=h=>h.s.AINOW_HELP_CONTENT.sections.flatMap(section=>section.topics.map(topic=>topic.id));

test('the contents page of Help lists every topic and every question with an address that works',()=>{
  for(const lang of languages){
    const h=open({lang}),{main}=h.view(),content=h.s.AINOW_HELP_CONTENT,ids=topicsOf(h);complete(main,lang);styled(main,lang);
    const sections=main.filter(node=>node.type==='h2').map(text);for(const key of ['education','business','development'])assert.ok(sections.includes(h.name(key)),lang+' '+key);assert.ok(sections.includes(content[lang].general));
    const addresses=local(main);assert.equal(new Set(addresses).size,addresses.length);
    assert.deepEqual(plain(main.filter(node=>node.type==='h3').map(text)),plain(ids.map(id=>content[lang].topics[id].title)));
    for(const id of ids){
      const questions=content[lang].topics[id].questions||{};
      for(const address of ['#/'+id,...Object.keys(questions).map(question=>'#/'+id+'/'+question)])assert.ok(addresses.includes(address),lang+' '+address);
    }
    assert.equal(addresses.length,ids.reduce((sum,id)=>sum+1+Object.keys(content[lang].topics[id].questions||{}).length,0));
    assert.ok(main.some(node=>node.props.href==='mailto:contact@ainow.mk'));
  }
});
test('every help topic is one open page with its own title, steps, example and answers',()=>{
  for(const lang of languages){
    const h=open({lang}),content=h.s.AINOW_HELP_CONTENT;
    for(const section of content.sections)for(const [index,{id}]of section.topics.entries()){
      const topic=content[lang].topics[id],{main,side}=h.go('#/'+id),where=lang+' '+id,shown=text(main[0].type?main:main);complete(main,where);styled(main,where);
      assert.equal(text(main.find(node=>node.type==='h1')),topic.title,where);assert.ok(h.title().startsWith(topic.title+' '),where+': '+h.title());
      assert.equal(main.find(node=>node.props.className==='ainow-back').props.href,'#/overview');
      assert.deepEqual(side.filter(node=>node.props['aria-current']==='page').map(node=>node.props.href),['#/'+id],where);
      const steps=id==='edu/intro'?6:topic.steps?.length||0;assert.equal(main.filter(node=>node.type==='ol'&&node.props.className==='ainow-steps').flatMap(list=>list.children).length,steps,where);
      for(const value of [topic.example,topic.check,...(topic.parts||[]).flat(),...(topic.steps||[]).flat()].filter(Boolean))assert.ok(main.some(node=>text(node.children||[])===value),where+': '+value);
      for(const [name,[question,answer]]of Object.entries(topic.questions||{})){const row=main.find(node=>node.props.id==='question-'+name);assert.ok(text(row).startsWith(question),where);assert.ok(text(row).endsWith(answer),where);}
      const neighbours=main.filter(node=>node.props.rel==='prev'||node.props.rel==='next').map(node=>node.props.href);
      assert.deepEqual(neighbours,[section.topics[index-1],section.topics[index+1]].filter(Boolean).map(other=>'#/'+other.id),where);
      for(const link of main.filter(node=>node.type==='a'&&/^file:/.test(node.props.href)))assert.ok(exists(h,link.props.href),where+': '+link.props.href);
    }
    assert.deepEqual(h.missing,[],lang);
  }
});
test('older help addresses still open the right topic, and an unknown one opens the contents',()=>{
  const h=open(),{topics}=h.s.AINOW_HELP_CONTENT.en,heading=hash=>text(h.go(hash).main.find(node=>node.type==='h1'));
  const table={'#/edu':'edu','#/edu/intro':'edu/intro','#/dev':'dev','#/biz':'biz/intro','#/biz/intro':'biz/intro','#/biz/getting-started':'biz/intro','#/biz/faq':'biz/intro','#/biz/features':'biz/features','#/biz/shortcuts':'biz/shortcuts','#/biz/tools':'biz/tools','#/guide/features':'biz/features','#/guide/tools':'biz/tools','#/guide/intro':'biz/intro'};
  for(const [hash,id]of Object.entries(table))assert.equal(heading(hash),topics[id].title,hash);
  for(const hash of ['','#/','#/overview','#/nothing','#/biz/nothing/here','#/edu/nothing','#/constructor','#/edu/constructor','#/%','#/<b>'])assert.equal(heading(hash),h.name('help'),hash);
});
test('the keyboard starts at the new heading, at the addressed question, or at the link that was left',()=>{
  const h=open(),{topics}=h.s.AINOW_HELP_CONTENT.en;assert.deepEqual(h.focused,[]);
  h.go('#/biz/builder');assert.deepEqual(h.focused.splice(0),[topics['biz/builder'].title]);assert.deepEqual(plain(h.scrolls.splice(0)),[[0,0]]);
  h.s.scrollY=740;h.go('#/overview');assert.deepEqual(h.focused.splice(0),[topics['biz/builder'].title]);
  h.go('#/biz/builder/draft');const [question,answer]=topics['biz/builder'].questions.draft;assert.deepEqual(h.focused.splice(0),[question+answer]);
  const direct=open({hash:'#/general/problems/empty'});assert.equal(direct.focused.length,1);assert.ok(direct.focused[0].startsWith(direct.s.AINOW_HELP_CONTENT.en.topics['general/problems'].questions.empty[0]));
});
test('the side menu brings the open topic into view',()=>{
  const h=open(),ids=topicsOf(h);h.menu.scrollTop=30;h.view();assert.equal(h.menu.scrollTop,30,'the contents page leaves the menu alone');
  h.go('#/'+ids.at(-1));assert.equal(h.menu.scrollTop,(ids.length-1)*50-200);
  const direct=open({hash:'#/'+ids[12]});assert.equal(direct.menu.scrollTop,12*50-200);
});
test('all three languages have the same help topics, steps and questions',()=>{
  const {s}=open(),content=s.AINOW_HELP_CONTENT,shape=value=>Array.isArray(value)?value.map(shape):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([key,part])=>[key,shape(part)])):typeof value;
  assert.deepEqual(plain(shape(content.mk)),plain(shape(content.en)));assert.deepEqual(plain(shape(content.sq)),plain(shape(content.en)));
  assert.deepEqual(Object.keys(content.en.topics).sort(),plain(topicsOf({s})).sort());
  const all=value=>typeof value==='string'?[value]:Object.values(value).flatMap(all);
  for(const lang of languages)for(const value of all(content[lang])){assert.equal(value,value.trim());assert.ok(value.length>3,value);if(lang==='mk')assert.doesNotMatch(value,/[А-Яа-яЃѓЅѕЈјЉљЊњЌќЏџЀѐЍѝ][A-Za-zÀ-ÿ]|[A-Za-zÀ-ÿ][А-Яа-яЃѓЅѕЈјЉљЊњЌќЏџЀѐЍѝ]/,value);}
});
test('Help calls every button and page by the name people see on it',()=>{
  const {s}=open(),content=s.AINOW_HELP_CONTENT,load=file=>vm.runInContext(read(file),s,{filename:file});
  for(const file of ['biz/src/builder-core.js','biz/src/situations-core.js','assets/prompt-text.js'])load(file);
  const builder=s.AINOW['src/builder-core'].copy,situations=s.AINOW['src/situations-core'],texts=s.AINOW['locales/locales'].TRANSLATIONS,quotes={en:['“','”'],mk:['„','“'],sq:['“','”']};
  for(const lang of languages){
    const topics=content[lang].topics,words=id=>JSON.stringify(topics[id]),quoted=name=>quotes[lang][0]+name+quotes[lang][1],copy=builder[lang];
    assert.deepEqual(plain(topics['biz/builder'].steps.map(step=>step[0])),plain(copy.steps),lang);
    for(const key of ['copy','saveText','saveCopy','openCopy','startOver','undo','preview'])assert.ok(words('biz/builder').includes(quoted(copy[key])),lang+' '+copy[key]);
    assert.ok(words('biz/builder').includes(quoted(copy.wishes.concise)),lang);
    const ui=key=>s.AINOWUi.text(lang,key);
    for(const [id,key]of [['general/prompt','copy'],['general/problems','clear'],['general/problems','saved'],['general/saving','copy'],['general/saving','save'],['general/settings','workspaces'],['general/settings','searchAll'],['biz/intro','details'],['biz/intro','copy'],['biz/intro','addNotes'],['biz/intro','save'],['biz/saved','addNotes'],['biz/saved','saved'],['dev/practice','saved'],['biz/situations','copy'],['edu','copy']])assert.ok(words(id).includes(quoted(ui(key))),lang+' '+id+' '+ui(key));
    assert.ok(words('biz/saved').includes(quoted(copy.saveCopy)));for(const key of ['saveCopy','openCopy'])assert.ok(words('general/saving').includes(quoted(copy[key])),lang);
    assert.ok(words('biz/saved').includes(texts[lang].scratchpad.title));assert.ok(words('biz/situations').includes(texts[lang].nav.situations));assert.ok(words('general/saving').includes(texts[lang].nav.settings));
    assert.ok(words('biz/intro').includes(quoted(s.AINOWPromptText.ui(lang).edit)),lang);
    const keys=Object.fromEntries(open({lang,hash:'#/biz/shortcuts'}).view().main.filter(node=>node.type==='li'&&nodes(node).some(part=>part.type==='kbd')).map(row=>[nodes(row).filter(part=>part.type==='kbd').map(text).join(' '),text(row.children[0])]));
    assert.deepEqual(keys,{'/':ui('searchPage'),'Ctrl / Cmd K':ui('searchAll'),'Ctrl / Cmd J':texts[lang].scratchpad.title,'?':texts[lang].release.shortcuts,Esc:texts[lang].release.close});
    const versions=situations.ui(lang);
    for(const key of ['short','full','steps'])assert.ok(words('biz/situations').includes(quoted(versions[key])),lang+' '+versions[key]);
  }
});
test('First steps in Education tells the welcome tour, and Development explains workflows by their right name',()=>{
  for(const lang of languages){
    const h=open({lang}),{main}=h.go('#/edu/intro'),tour=vm.runInContext('I18n.translations',h.s)[lang],items=main.find(node=>node.type==='ol').children;
    items.forEach((item,index)=>assert.equal(text(item),tour['onboarding.slide.'+(index+1)+'.title']+tour['onboarding.slide.'+(index+1)+'.body']));
    const shown=text(h.go('#/dev/skills').main[0])+JSON.stringify(h.s.AINOW_HELP_CONTENT[lang]);
    if(lang==='mk'){assert.match(shown,/аботни процеси/);assert.doesNotMatch(shown,/(^|[^А-ш])тек(ови|от|овите)?(?![А-ш])/);}
    if(lang==='sq'){assert.match(shown,/rrjedhat e punës/i);for(const [,after]of shown.matchAll(/rrjedh\p{L}*(.{0,8})/giu))assert.match(after,/^ (?:e )?pun/);}
    assert.doesNotMatch(shown,/Favorite|Scratchpad|Playbook|Омилени|Бележник|плејбук|Të preferuarat|Blloku|залеп/i);
  }
});

const aboutPages=['about','programme','partners','services','documents','policies','accessibility'];
const texts=value=>typeof value==='string'?[value]:Object.values(value).flatMap(texts);
const about=(lang,id)=>{const h=open({page:'about',lang,hash:'#/page/'+id});return {h,...h.view(),data:h.s.AINOW_ABOUT_CONTENT[lang],sources:h.s.AINOW_ABOUT_CONTENT.sources};};
const linksTo=(list,href)=>list.filter(node=>node.type==='a'&&node.props.href===href);
const rowsOf=list=>list.filter(node=>node.props.className==='ainow-row');

test('every About page is open, has its own title and marks its place in the menu',()=>{
  for(const lang of languages){
    const h=open({page:'about',lang}),titles=new Set();
    for(const id of aboutPages){
      const {main,side}=h.go('#/page/'+id),where=lang+' '+id;complete(main,where);styled(main,where);
      const marked=side.filter(node=>node.props['aria-current']==='page');assert.deepEqual(marked.map(node=>node.props.href),['#/page/'+id],where);
      titles.add(h.title());assert.ok(h.title().startsWith(text(marked[0])+' '),where+': '+h.title());
      for(const {props:{href,target,rel}}of main.filter(node=>node.type==='a')){
        assert.ok(exists(h,new URL(href,'file:///D:/AINOW/about.html').href),where+': '+href);assert.equal(/^https?:/.test(href),target==='_blank'&&/noopener/.test(rel)&&/^https:/.test(href),where+': '+href);
        if(href.startsWith('#'))assert.ok(aboutPages.includes(href.replace('#/page/','')),where+': '+href);
      }
      for(const image of main.filter(node=>node.type==='img')){assert.ok(exists(h,image.props.src),where+': '+image.props.src);assert.ok(image.props.alt,where);}
    }
    assert.equal(titles.size,aboutPages.length,lang);assert.deepEqual(h.missing,[],lang);
  }
});
test('Programme shows the map with its four labels, all eight areas, the workspaces and AI Balkans',()=>{
  for(const lang of languages){
    const {h,main,data,sources}=about(lang,'programme'),map=main.find(node=>node.props.className==='programme-map'),parts=nodes(map);
    assert.equal(map.props['aria-hidden'],'true');assert.ok(parts.some(node=>node.props.dangerouslySetInnerHTML?.__html===h.s.AINOWPlatform.logo()));
    assert.deepEqual(plain(parts.filter(node=>node.props.className==='programme-map-node').map(text)),plain(data.mapLabels),lang);assert.equal(data.mapLabels.length,4);
    assert.equal(data.priorities.length,8);
    data.priorities.forEach((title,index)=>{const row=rowsOf(main).find(node=>text(node).startsWith(title));for(const part of data.focusDetails[index])assert.ok(text(row).includes(part),lang+' '+title);});
    for(const [index,id]of ['edu','biz','dev'].entries())assert.ok(linksTo(main,h.s.AINOWPlatform.href(id+'/index.html')).some(link=>text(link).includes(data.workspaceSummaries[index])),lang+' '+id);
    const logo=main.find(node=>node.type==='img');assert.ok(logo.props.src.endsWith('assets/brand/ai-balkans.svg'));assert.equal(logo.props.alt,'AI Balkans');
    assert.ok(text(main).includes(data.aiBalkansText));assert.ok(text(main).includes(data.aiBalkansDescription));assert.ok(linksTo(main,'https://aibalkans.com').some(link=>text(link).includes(data.visitAiBalkans)));
    assert.equal(linksTo(main,sources.programme).length,1);assert.equal(linksTo(main,sources.join).length,1);
  }
});
test('the About page says who makes AINOW, introduces six people and explains how to take part',()=>{
  for(const lang of languages){
    const {h,main,data,sources}=about(lang,'about'),people=h.texts.pages.about,shown=text(main);
    for(const value of [data.intro,data.societyIntro,people.mission_text,people.values_text,data.communityText])assert.ok(shown.includes(value),lang+': '+value);
    for(const person of [{name:people.creator_name,role:people.creator_role,bio:people.creator_bio},...['sead','bojan','biljana','aleksandra','maja'].map(id=>people.team[id])]){const row=rowsOf(main).find(node=>text(node).startsWith(person.name));assert.ok(text(row).includes(person.role)&&text(row).includes(person.bio),lang+' '+person.name);}
    for(const href of [sources.about,sources.join,'https://ainow.mk/contactus','https://suad.ainow.mk','#/page/programme'])assert.equal(linksTo(main,href).length,1,lang+' '+href);
  }
});
test('the ethics, privacy and licence texts stay complete',()=>{
  for(const lang of languages){
    const pages=about(lang,'documents').h.texts.pages,{title,...legal}=pages.legal;assert.ok(title);
    const documents=text(about(lang,'documents').main);for(const value of texts(pages.ethical))assert.ok(documents.includes(value),lang+': '+value);
    const {h,main}=about(lang,'policies'),policies=text(main);for(const value of texts(legal))assert.ok(policies.includes(value),lang+': '+value);
    for(const key of ['licenseSource','contentLicense'])assert.ok(policies.includes(h.name(key)),lang+' '+key);
    assert.equal(linksTo(main,h.s.AINOWPlatform.href('assets/licenses/gpl-3.0.txt')).length,1);
  }
});
test('Services starts with training by AINOW and the contact link, and CTRLab comes last',()=>{
  for(const lang of languages){
    const {h,main}=about(lang,'services'),data=h.s.AINOW_SERVICES.content[lang],shown=text(main[0]),order=[data.title,data.start,data.training[0][0],data.training[3][1],data.ainow[2][1],data.servicesTitle,data.services[5][1],data.reviewed].map(part=>shown.indexOf(part));
    assert.ok(order.every((place,index)=>place>=0&&(!index||place>order[index-1])),lang+' '+order);
    const first=main.find(node=>node.type==='a');assert.equal(first.props.href,'https://ainow.mk/contactus');assert.equal(first.props.className,'ainow-button');assert.equal(main.filter(node=>node.props.className==='ainow-button').length,1);
    assert.equal(shown.split('CTRLab').length-1,2,lang);assert.doesNotMatch(shown,/[·—]/);
  }
});
test('the About pages tell each fact once',()=>{
  for(const lang of languages){
    const seen=new Map(),h=open({page:'about',lang});
    for(const id of aboutPages)for(const value of h.go('#/page/'+id).main.flatMap(node=>[node.children].flat(9).filter(child=>typeof child==='string')))for(const sentence of value.split(/(?<=[.!?])\s+/).filter(part=>part.length>32&&/[.!?]$/.test(part))){assert.ok(!seen.has(sentence),lang+' '+id+' repeats '+seen.get(sentence)+': '+sentence);seen.set(sentence,id);}
    assert.ok(seen.size>60);
  }
});

const shells=['help.html','about.html','settings.html'];
const parts=file=>[...read(file).matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="(?!https?:)([^"?]+)(\?v=\d+)?"/g)].map(([,name,version])=>({name,version}));
test('every shared page loads only what it uses, from files that also work offline',()=>{
  const files=vm.runInNewContext(read('assets/platform-files.js')+';self.AINOW_PLATFORM_FILES',{self:{}});
  for(const page of shells){
    const list=parts(page),names=list.map(part=>part.name),order=['platform.js','platform-navigation.js','ui.js','quick-search.js'].map(file=>names.indexOf('assets/'+file));
    const code=names.filter(name=>/\.(js|css)$/.test(name));assert.equal(new Set(code).size,code.length,page);assert.ok(order.every((place,index)=>place>=0&&(!index||place>order[index-1])),page+' '+order);
    for(const {name,version}of list){assert.ok(fs.existsSync(path.join(root,name)),page+': '+name);assert.ok(files.includes(name),page+': '+name+' is missing offline');if(/\.(js|css)$/.test(name))assert.equal(version,'?v=961',page+': '+name);}
    assert.ok(!names.some(name=>/tailwind|workspaces\.css|biz\/assets|dev\/data|dev\/assets/.test(name)),page+' loads styles or lists of another page');
    assert.match(read(page),/<noscript>[^<]*contact@ainow\.mk<\/noscript>/);
  }
});
test('one version number reaches every script, also the ones that load later and the lists of the offline workers',()=>{
  const pages=['index.html','help.html','about.html','settings.html','edu/index.html','dev/index.html',...['index','agents','builder','playbooks'].map(name=>'biz/'+name+'.html')];
  const seen=new Set(pages.flatMap(page=>parts(page).filter(part=>/\.(js|css)$/.test(part.name)).map(part=>part.version)));
  assert.equal(seen.size,1,[...seen].join(' '));
  const [version]=seen,added=[],page=src=>{const box={URL,document:{currentScript:{src},createElement:()=>({remove(){}}),head:{append:script=>added.push(script.src),appendChild:script=>added.push(script.src)}}};box.window=box;return vm.createContext(box);};
  vm.runInContext(read('biz/src/runtime.js')+';AINOW.basePath="../biz/";AINOW.loadScript("data/data-writing.js");',page('https://x.test/biz/src/runtime.js'+version));
  vm.runInContext(read('edu/js/i18n.js')+';I18n.loadScript("js/lang/mk/docs.js");',page('https://x.test/edu/js/i18n.js'+version));
  assert.deepEqual(added,['../biz/data/data-writing.js'+version,'js/lang/mk/docs.js'+version]);
  for(const worker of ['service-worker.js','edu/service-worker.js','biz/sw.js','dev/sw.js'])assert.equal(read(worker).match(/^importScripts\('[^'?]+(\?v=\d+)?'\)/)?.[1],version,worker);
  assert.ok(read('assets/settings-data.js').includes('catalog.js'+version+"'"));
});
test('the shared styles use the common colours and hold nothing that no page needs',()=>{
  const users=['index.html','404.html',...shells,'edu/index.html','assets/platform.js','assets/platform-start.js','assets/platform-pages.js','assets/platform-settings.js','assets/backup-controls.js','assets/ui.js','biz/src/StaticPages.js','biz/src/help.js','biz/src/components/layout/Footer.js'].map(read).join('\n');
  const defined=new Set([...read('assets/design-system.css').matchAll(/(--[\w-]+)\s*:/g)].map(match=>match[1]));
  for(const file of ['assets/platform.css','assets/platform-settings.css']){
    const css=read(file);
    assert.doesNotMatch(css,/#[\da-f]{3,8}\b|rgba?\(|hsla?\(|!important|gradient|\/\*/i,file);assert.doesNotMatch(css,/\b(details|summary)\b/,file);
    for(const [,name]of css.matchAll(/var\((--[\w-]+)/g))assert.ok(defined.has(name),file+': '+name);
    for(const name of new Set([...css.replace(/\{[^}]*\}/g,'{}').matchAll(/\.(-?[a-z][\w-]*)/gi)].map(match=>match[1])))assert.ok(name==='dark'||new RegExp('(?<![\\w-])'+name+'(?![\\w-])').test(users),file+': .'+name+' is not used');
    const rules=[...css.replace(/@media[^{]*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g,'').matchAll(/([^{}]+)\{/g)].map(match=>match[1].trim());assert.equal(new Set(rules).size,rules.length,file+': a selector has two rules');
  }
});
test('shared links and search engines get a Macedonian title, a description and the whole address of a picture',()=>{
  const site='https://edu.ainow.mk/',pages={'index.html':'','edu/index.html':'edu/','biz/index.html':'biz/','biz/agents.html':'biz/agents.html','biz/builder.html':'biz/builder.html','biz/playbooks.html':'biz/playbooks.html','dev/index.html':'dev/','help.html':'help.html','about.html':'about.html'};
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)</g)].map(match=>match[1]),Object.values(pages).map(address=>site+address));
  const seen=new Set();
  for(const [file,address]of Object.entries({...pages,'settings.html':'settings.html'})){
    const html=read(file),meta=name=>html.match(new RegExp('<meta (?:name|property)="'+name+'" content="([^"]*)"'))?.[1]||'',title=html.match(/<title>([^<]+)</)[1];
    assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1],site+address,file);assert.match(html,/rel="icon" type="image\/svg\+xml" href="(?:\.\.\/)?(?:edu\/)?assets\/logo\.svg"/,file);
    for(const text of [title,meta('description'),meta('og:title'),meta('og:description')]){assert.match(text,/\p{Script=Cyrillic}{3}/u,file+': '+text);assert.doesNotMatch(text,/—|вештини|MCP|DEV\b|\bOS\b/,file);}
    assert.equal(meta('og:url'),site+address,file);assert.equal(meta('og:image'),site+'edu/assets/ainow.png',file);assert.equal(meta('theme-color'),'#ffffff',file);
    seen.add(title);
  }
  assert.equal(seen.size,10);
  const areas=languages=>languages.map(lang=>read('assets/platform.js').match(new RegExp(lang+":\\{links:'([^']+)'"))?.[1]);
  assert.equal(new Set(areas(['en','mk','sq'])).size,3,'the links in the footer have their own name for screen readers');
});
test('an installed workspace has its own name, Macedonian description and the colours of the app',()=>{
  for(const [file,name]of [['manifest.json','AINOW'],['edu/manifest.json','AINOW Education'],['biz/manifest.json','AINOW Business'],['dev/manifest.json','AINOW Development']]){
    const manifest=JSON.parse(read(file));
    assert.equal(manifest.name,name);assert.equal(manifest.short_name,name.replace('AINOW ',''));assert.equal(manifest.lang,'mk',file);
    assert.match(manifest.description,/\p{Script=Cyrillic}{3}/u,file);assert.doesNotMatch(manifest.description,/вештини|MCP/,file);
    assert.equal(manifest.background_color,'#ffffff',file);assert.equal(manifest.theme_color,'#ffffff',file);
    for(const icon of manifest.icons)assert.ok(fs.existsSync(path.join(root,path.dirname(file),icon.src)),file+' '+icon.src);
  }
});
test('the bare address of the site opens offline as well',()=>{
  assert.match(read('service-worker.js'),/const FILES=\['\.\/',\.\.\.self\.AINOW_PLATFORM_FILES\]/);assert.ok(read('assets/platform-files.js').includes('"edu/assets/logo.png"'));
});
test('the page-not-found page leads to the three workspaces, with and without scripts',()=>{
  const html=read('404.html'),still=html.slice(html.indexOf('<body'),html.lastIndexOf('<script')),places=['/edu/index.html','/biz/index.html','/dev/index.html'];
  for(const href of [...places,'/','/help.html'])assert.ok(still.includes('href="'+href+'"'),href+' is missing without scripts');
  assert.equal(still.split('<h1').length,2);assert.doesNotMatch(html,/<style| style=|#[\da-f]{3,8}\b/i);
  const own=[...html.matchAll(/<script>([\s\S]*?)<\/script[^>]*>/gi)].map(match=>match[1]),shared=[...html.matchAll(/<script src="\/([^"?]+)/g)].map(match=>match[1]),titles=new Set();
  for(const [lang,stored,theme]of [['mk',{},'light'],['en',{language:'en',theme:'dark'},'dark'],['sq',{'ainow-lang':'sq','ainow-theme':'dark',theme:'light'},'dark'],['mk',{ainow_lang:'mk'},'light']]){
    const areas={},looks=new Set(),s={URL,Intl,localStorage:storage(stored),location:{protocol:'https:',pathname:'/biz/nothing/here',hash:''},
      document:{title:'',currentScript:{src:'https://example.test/assets/platform.js'},documentElement:{lang:'en',classList:{add:name=>looks.add(name),contains:name=>looks.has(name),toggle:(name,on)=>on&&looks.add(name)}},getElementById:id=>{assert.ok(still.includes('id="'+id+'"'),id);return areas[id]??={innerHTML:'',run:{},addEventListener(type,handler){this.run[type]=handler;},contains:()=>true,querySelectorAll:()=>[],querySelector:()=>({focus(){}})};}}};
    s.window=s;s.self=s;vm.createContext(s);
    vm.runInContext(own[0],s);for(const file of shared)vm.runInContext(read(file),s,{filename:file});for(const code of own.slice(1))vm.runInContext(code,s);
    const shown=Object.values(areas).map(area=>area.innerHTML).join(''),links=[...shown.matchAll(/href="([^"]+)"/g)].map(match=>match[1]);
    for(const href of [...places,'/index.html','/help.html'])assert.ok(links.includes('https://example.test'+href),lang+' '+href);
    for(const id of ['edu','biz','dev'])assert.ok(shown.includes(s.AINOWUi.text(lang,id+'For')),lang+' '+id);
    assert.equal(shown.split('<h1').length,2);assert.ok(shown.includes(s.AINOWPlatform.logo()));assert.doesNotMatch(shown,/undefined|\[object/);
    const title=/<h1[^>]*>([^<]+)/.exec(shown)[1];const named='AINOW: '+title[0].toLowerCase()+title.slice(1);assert.equal(s.document.title,named);assert.equal(s.document.documentElement.lang,lang);titles.add(title);assert.equal(looks.has('dark'),theme==='dark',lang);
    const button={dataset:{uiAction:'language',uiValue:lang==='sq'?'en':'sq'},closest:()=>button};Object.values(areas).find(area=>area.run.click).run.click({target:button});
    assert.equal(s.document.documentElement.lang,button.dataset.uiValue);assert.notEqual(s.document.title,named);
  }
  assert.equal(titles.size,3);
});
