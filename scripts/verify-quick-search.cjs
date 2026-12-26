const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..'),languages=['en','mk','sq'];
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const {source}=require('./build-search-index.cjs');

function open(files,names=[]){
  const box={AINOW:{},Intl,URL,URLSearchParams,console,document:{currentScript:{src:'https://example.test/assets/quick-search.js?v=1'},addEventListener(){}},location:{protocol:'https:',pathname:'/biz/index.html',hash:''}};
  box.window=box;box.self=box;box.addEventListener=()=>{};vm.createContext(box);
  for(const file of files)vm.runInContext(read(file),box,{filename:file});
  for(const name of names)box[name]=vm.runInContext(name,box);
  return box;
}
const app=open(['assets/platform.js','assets/platform-navigation.js','assets/ui.js','assets/search.js','assets/search-index.js','assets/quick-search.js']);
const Quick=app.AINOWQuickSearch,index=app.AINOW_SEARCH_INDEX,plain=value=>JSON.parse(JSON.stringify(value));
const find=(words,lang='en',place='')=>plain(Quick.find(index,words,{lang,place}));
const group=(found,id)=>found.groups.find(entry=>entry.id===id);
const titles=(found,id)=>(group(found,id)?.items||[]).map(item=>item.title);
const attribute=(tag,name)=>tag.match(new RegExp(' '+name+'="([^"]*)"'))?.[1];
const tags=(html,pattern)=>[...String(html).matchAll(pattern)].map(match=>match[0]);

test('the search index holds exactly the content that is in the app now',()=>{
  assert.ok(read('assets/search-index.js').replace(/\r\n/g,'\n')===source(),'Run: node scripts/build-search-index.cjs');
});

const wishes=[
  ['en','builder','pages',/Builder/],['en','glossary','pages',/Glossary/],['en','homework','lessons',/homework/i],['en','invoice','prompts',/./],['en','chatgpt','tools',/ChatGPT/],['en','hallucination','terms',/hallucination/i],['en','difficult conversation','situations',/difficult conversation/i],['en','docker','dev-skills',/docker/i],['en','thesis','lessons',/Thesis structure/],
  ['mk','речник','pages',/Речник/],['mk','домашна','lessons',/домашн/i],['mk','преведувач','tools',/Translate|DeepL/],['mk','халуцинација','terms',/халуцинаци/i],['mk','тежок разговор','situations',/тежок разговор/],['mk','имејл','prompts',/email/i],
  ['mk','е-пошта','prompts',/email/i],['mk','е-маил','prompts',/email/i],['mk','ексел','prompts',/./],['mk','дипломска работа','lessons',/труд/i],['mk','мотивационо писмо','prompts',/Cover Letter/i],['mk','лозинка','prompts',/password/i],['mk','плагијат','prompts',/misconduct/i],
  ['sq','glosar','pages',/Glosar/],['sq','detyra shtëpie','lessons',/detyr/i],['sq','përkthim','tools',/Translate|DeepL/],['sq','halucinacion','terms',/halucinacion/i],['sq','bisedë e vështirë','situations',/bisedë të vështirë/],
  ['sq','punim diplome','lessons',/tez/i],['sq','letër motivuese','prompts',/Cover Letter/i],['sq','fjalëkalim','prompts',/password/i],['sq','privatësi','prompts',/privacy/i]
];
for(const lang of languages)test('ordinary words lead to the right thing: '+lang,()=>{
  for(const [language,words,id,wanted]of wishes)if(language===lang)assert.ok(titles(find(words,lang),id).some(title=>wanted.test(title)),words+' in '+id+': '+JSON.stringify(find(words,lang).groups.map(entry=>[entry.id,entry.items.map(item=>item.title)])));
});

test('a typing error still finds the tool, and nonsense finds nothing',()=>{
  assert.ok(titles(find('chatgtp'),'tools').includes('ChatGPT'));
  assert.deepEqual(find('qwxzzv').groups,[]);
  assert.ok(titles(find('refund'),'prompts').length>0);
  assert.deepEqual(find('   ').groups,[]);
});

test('pages come first and then the workspace the person is in',()=>{
  const biz=find('email','en','biz').groups.filter(entry=>entry.id!=='pages'),edu=find('email','en','edu').groups.filter(entry=>entry.id!=='pages');
  assert.equal(biz[0].place,'biz');assert.equal(edu[0].place,'edu');
  for(const list of [biz,edu]){
    const places=list.map(entry=>entry.place);
    assert.deepEqual(places.filter(place=>place===places[0]),places.slice(0,places.lastIndexOf(places[0])+1));
  }
  assert.equal(find('prompts','en','dev').groups[0].id,'pages');
  const start=find('invoice','en','').groups.map(entry=>entry.place);
  assert.ok(start.indexOf('biz')<start.indexOf('dev'),'the technical lists come last on the start page');
});

test('every group is short and leads on to its own list with the same words',()=>{
  const found=find('email & report','en','biz'),many=group(find('email','en','biz'),'prompts');
  assert.equal(many.items.length,4);assert.equal(many.more,'https://example.test/biz/index.html#/prompts?q=email');
  for(const entry of [...found.groups,...find('data','en','dev').groups]){
    assert.ok(entry.items.length>0&&entry.items.length<=4,entry.id);
    if(entry.more)assert.match(entry.more,/#\/[\w-]+\?q=[^\s&]+$/,entry.id);
  }
});

test('a term is explained in the result itself',()=>{
  for(const [lang,words]of [['en','hallucination'],['mk','халуцинација'],['sq','halucinacion']]){
    const [item]=group(find(words,lang),'terms').items;
    assert.ok(item.text.length>30,lang);assert.ok(plain(index.terms).some(([,term,text])=>[term].flat().includes(item.title)&&[text].flat().includes(item.text)),lang);
  }
});

test('every result opens something that exists',()=>{
  const at=file=>'https://example.test/'+file,all=lang=>plain(Quick.entries(index,lang));
  const business=open(['biz/data/data-agents.js','assets/platform.js','assets/platform-navigation.js','assets/ui.js','assets/prompt-text.js','biz/src/agents-core.js','biz/data/data-situations.js','biz/data/data-playbooks.js',...languages.map(lang=>'biz/locales/locales-'+lang+'.js'),'biz/src/situations-core.js']);
  const {agentsData}=business.AINOW['data/data-agents'],agents=business.AINOW['src/agents-core'],situations=business.AINOW['src/situations-core'];
  const cases=situations.listed(situations.items(business.AINOW['data/data-situations'].SITUATIONS,business.AINOW['data/data-playbooks'].playbooksData));
  const lessons=open([...languages.map(lang=>`edu/js/lang/${lang}/prompts.js`),'edu/views/prompts.js']).PromptsView,dev=open(['dev/data/catalog.js']).AINOW_DEV_DATA.library.items;
  for(const lang of languages){
    const items=all(lang),of=kind=>items.filter(item=>item.kind===kind).map(item=>item.href);
    assert.equal(new Set(items.map(item=>item.href)).size,items.length,lang+': two results share an address');
    for(const item of items){assert.ok(item.title&&!/undefined|\[object|situations\./.test(item.title+item.text+item.tags),lang+' '+item.href);assert.ok(item.href.startsWith('https://example.test/'),item.href);}
    assert.deepEqual(of('roles').sort(),plain(agentsData).map(role=>at('biz/agents.html'+agents.address(role,agents.ways[0]))).sort());
    assert.deepEqual(of('situations').sort(),plain(cases).map(item=>at('biz/playbooks.html'+situations.address(item,0))).sort());
    assert.deepEqual(of('lessons').sort(),plain(lessons.all(lang)).map(item=>at('edu/index.html#/prompt/'+encodeURIComponent(item.id))).sort());
    assert.deepEqual([...new Set(items.filter(item=>item.kind.startsWith('dev-')).map(item=>item.href))].sort(),plain(dev).map(item=>at('dev/index.html#/entry/'+encodeURIComponent(item.id))).sort());
    const chapters=open([`edu/js/lang/${lang}/docs.js`],['DOCS_DATA']).DOCS_DATA;
    assert.deepEqual(of('guide').sort(),plain(chapters).flatMap(chapter=>[chapter.id,...chapter.items.map(topic=>chapter.id+'/'+topic.id)]).map(place=>at('edu/index.html#/guide/'+place)).sort());
  }
  const named=JSON.parse(JSON.stringify(Object.keys(index.prompts)));
  assert.equal(all('en').filter(item=>item.kind==='prompts').length,named.reduce((sum,name)=>sum+index.prompts[name].length,0));
  assert.ok(all('en').some(item=>item.href===at('biz/index.html#/prompt/creativevisual/'+index.prompts.creativevisual[0][0])));
});

for(const lang of languages)test('the window has names, a list and one marked result: '+lang,()=>{
  const words={en:'email',mk:'имејл',sq:'email'}[lang],frame=String(Quick.frame(lang)),results=String(Quick.results({lang,words,found:Quick.find(index,words,{lang,place:'biz'})}));
  assert.match(frame,/role="dialog"/);assert.match(frame,/aria-modal="true"/);
  const input=tags(frame,/<input[^>]*>/g)[0];
  assert.equal(attribute(input,'role'),'combobox');assert.equal(attribute(input,'aria-controls'),'quick-results');assert.equal(attribute(input,'autocomplete'),'off');assert.ok(attribute(input,'aria-label'));
  const options=tags(results,/<a[^>]*role="option"[^>]*>/g),ids=options.map(option=>attribute(option,'id'));
  assert.ok(options.length>3);assert.equal(new Set(ids).size,ids.length);assert.equal(options.filter(option=>attribute(option,'aria-selected')==='true').length,1);
  for(const option of options)assert.equal(attribute(option,'tabindex'),'-1');
  for(const section of tags(results,/<[a-z]+[^>]*role="group"[^>]*>/g))assert.ok(results.includes('id="'+attribute(section,'aria-labelledby')+'"'));
  assert.doesNotMatch(frame+results,/undefined|\[object|\{\w+\}/);
});

for(const lang of languages)test('an empty field offers examples that really find something: '+lang,()=>{
  const html=String(Quick.results({lang,words:'',place:'edu'})),examples=plain(Quick.examples[lang]);
  assert.equal(examples.length,4);
  for(const example of examples){
    assert.ok(html.includes('data-ui-value="'+example+'"'),example);
    const found=find(example,lang,'');assert.ok(found.groups.length>1,example);assert.equal(found.partial,false,example);
  }
  assert.match(html,/#\/glossary|view=glossary/);
});

for(const lang of languages)test('no result, loading and a failed list each say what to do: '+lang,()=>{
  const none=String(Quick.results({lang,words:'qwxzzv',found:Quick.find(index,'qwxzzv',{lang,place:''})}));
  assert.match(none,/qwxzzv/);assert.ok(none.includes('data-ui-action="example"'));assert.doesNotMatch(none,/role="listbox"/);
  const failed=String(Quick.results({lang,words:'email',problem:true}));
  assert.match(failed,/role="alert"/);assert.match(failed,/data-ui-action="retry"/);
  assert.match(String(Quick.results({lang,words:'email'})),/aria-busy="true"/);
});

test('typed characters are shown as text, never as part of the page',()=>{
  const html=String(Quick.results({lang:'en',words:'<img src=x onerror=1>qwx',found:{groups:[],also:[],partial:false}}));
  assert.doesNotMatch(html,/<img/);
});

test('the arrow keys go round the results and nothing else is caught',()=>{
  assert.equal(Quick.step('ArrowDown',-1,3),0);assert.equal(Quick.step('ArrowDown',2,3),0);assert.equal(Quick.step('ArrowUp',0,3),2);assert.equal(Quick.step('ArrowUp',-1,3),2);
  assert.equal(Quick.step('a',1,3),null);assert.equal(Quick.step('ArrowDown',-1,0),null);
});

const key=(name,more={})=>Quick.asks({key:name,code:'',ctrlKey:false,metaKey:false,altKey:false,shiftKey:false,defaultPrevented:false,target:{tagName:'BODY',closest:()=>null},...more});
test('Ctrl or Cmd and K opens the search on every keyboard, also while typing',()=>{
  assert.equal(key('k',{ctrlKey:true}),'all');assert.equal(key('k',{metaKey:true}),'all');assert.equal(key('к',{ctrlKey:true,code:'KeyK'}),'all');
  assert.equal(key('k',{ctrlKey:true,target:{tagName:'INPUT',closest:()=>null}}),'all');
  assert.equal(key('k'),null);assert.equal(key('k',{ctrlKey:true,shiftKey:true}),null);assert.equal(key('k',{ctrlKey:true,altKey:true}),null);
});
test('the slash goes to the search of the page, but never while someone types',()=>{
  assert.equal(key('/'),'page');assert.equal(key('/',{shiftKey:true}),'page');assert.equal(key('/',{ctrlKey:true}),null);
  for(const tagName of ['INPUT','TEXTAREA','SELECT'])assert.equal(key('/',{target:{tagName,closest:()=>null}}),null);
  assert.equal(key('/',{target:{tagName:'DIV',isContentEditable:true,closest:()=>null}}),null);
});
test('an open window keeps its own keys',()=>{
  const inside={tagName:'BUTTON',closest:selector=>selector.includes('dialog')?{}:null};
  assert.equal(key('/',{target:inside}),null);assert.equal(key('k',{ctrlKey:true,target:inside}),null);assert.equal(key('/',{defaultPrevented:true}),null);
});

for(const lang of languages)test('one shared button opens the search, small in the header and wide on the start page: '+lang,()=>{
  const ui=app.AINOWUi.create(app.AINOWUi.markup,lang),small=String(ui.searchAll()),wide=String(ui.searchAll({wide:true})),name=app.AINOWUi.text(lang,'searchAll');
  for(const html of [small,wide]){assert.match(html,/^<button type="button"/);assert.match(html,/data-quick-search/);assert.match(html,/aria-haspopup="dialog"/);assert.ok(html.includes(name));}
  const hidden=[...read('assets/design-system.css').matchAll(/([^{}]*)\{display:none\}/g)].flatMap(rule=>rule[1].split(',')).filter(part=>part.includes('.ainow-control-label'));assert.deepEqual(hidden.map(part=>part.trim()),['.ainow-header .ainow-control-label']);
  assert.match(small,/data-header-control="search"/);assert.ok(small.includes('aria-label="'+name+'"'));assert.doesNotMatch(wide,/data-header-control/);
  assert.ok(String(Quick.frame(lang)).includes('aria-label="'+name+'"'));
});

test('the start page has the wide search under its question',()=>{
  const start=open(['assets/platform.js','assets/platform-navigation.js','assets/ui.js','assets/prompt-text.js','assets/prompt-actions.js','dev/core.js']);
  start.document.getElementById=()=>null;vm.runInContext(read('assets/platform-start.js'),start);
  for(const lang of languages){const html=String(start.AINOWStart.render(lang));assert.ok(html.indexOf('</h1>')<html.indexOf('data-quick-search')&&html.indexOf('data-quick-search')<html.indexOf('start-trays'),lang);}
});

const pages=['index.html','edu/index.html','biz/index.html','biz/agents.html','biz/playbooks.html','biz/builder.html','dev/index.html'];
for(const page of pages)test('the search is ready on '+page,()=>{
  const html=read(page),order=['platform.js','platform-navigation.js','ui.js','quick-search.js'].map(file=>html.indexOf('assets/'+file+'?'));
  assert.ok(order.every(place=>place>0),order.join());assert.deepEqual(order,[...order].sort((a,b)=>a-b));
  assert.ok(!html.includes('search-index.js'),'the long list loads only when someone opens the search');
});
test('the search works offline on the hosted version too',()=>{
  const files=vm.runInNewContext(read('assets/platform-files.js')+';self.AINOW_PLATFORM_FILES',{self:{}});
  for(const file of ['assets/quick-search.js','assets/search.js','assets/search-index.js'])assert.ok(files.includes(file),file);
});

test('a guide has no search field of its own, so it gets no link to a longer list',()=>{
  for(const id of ['guide','dev-guides']){
    const group=['ai','model','app','work'].map(words=>Quick.find(index,words,{lang:'en'}).groups.find(found=>found.id===id)).find(found=>found?.items.length===4);
    assert.ok(group,id);assert.equal(group.more,'',id);
  }
});

test('a library opens with the words from the search',()=>{
  assert.equal(app.AINOWSearch.asked('#/prompts?q=email%20%26%20report'),'email & report');assert.equal(app.AINOWSearch.asked('#/prompts?category=hr&q=plan+b'),'plan b');
  for(const hash of ['','#/prompts','#/prompts?category=hr'])assert.equal(app.AINOWSearch.asked(hash),'');
});
