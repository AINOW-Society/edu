const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function page(stored={},blocked=false){
  const values=new Map(Object.entries(stored)),listeners=new Map(),slots=[],effects=[],told=[],dark=[];let position=0,again=false;
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index])),fail=()=>{throw Error('blocked');};
  const React={
    useState(initial){const index=position++;if(!(index in slots))slots[index]=typeof initial==='function'?initial():initial;return [slots[index],value=>{const next=typeof value==='function'?value(slots[index]):value;if(!Object.is(next,slots[index])){slots[index]=next;again=true;}}];},
    useMemo(create,deps){const index=position++;if(!same(deps,slots[index]?.deps))slots[index]={value:create(),deps};return slots[index].value;},
    useRef:value=>React.useMemo(()=>({current:value}),[]),useCallback:(run,deps)=>React.useMemo(()=>run,deps),
    useEffect(run,deps){const index=position++;if(!same(deps,slots[index]?.deps)){const before=slots[index];slots[index]={deps};effects.push(()=>{before?.stop?.();slots[index].stop=run();});}}
  };
  const s={URL,Intl,React,Event:class{constructor(type){this.type=type;}},setTimeout:()=>0,clearTimeout(){},location:{protocol:'https:'},document:{currentScript:{src:'https://example.test/assets/platform.js'},documentElement:{classList:{toggle:(_name,on)=>dark.push(on)}}},
    localStorage:blocked?{getItem:fail,setItem:fail}:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value))},
    addEventListener:(type,run)=>(listeners.get(type)||listeners.set(type,new Set()).get(type)).add(run),removeEventListener:(type,run)=>listeners.get(type)?.delete(run),dispatchEvent:event=>{for(const run of [...listeners.get(event.type)||[]])run(event);return true;}};
  s.window=s;vm.createContext(s);
  for(const file of ['assets/platform.js','biz/locales/locales-en.js','biz/locales/locales-mk.js','biz/locales/locales-sq.js','biz/locales/locales.js','biz/src/hooks.js'])vm.runInContext(read(file),s,{filename:file});
  const hooks=s.AINOW['src/hooks'],use=run=>{let result;const draw=()=>{do{position=0;again=false;result=run(hooks);while(effects.length)effects.shift()();}while(again);return result;};draw();return draw;};
  return {s,values,told,dark,use,tell:problem=>told.push(problem),emit:type=>s.dispatchEvent({type})};
}

test('a first visit starts in Macedonian on every page, a saved language is kept under any of its names',()=>{
  assert.equal(page().s.AINOWPlatform.language(),'mk');assert.equal(page({},true).s.AINOWPlatform.language(),'mk');
  for(const key of ['ainow-lang','ainow_lang','language'])assert.equal(page({[key]:'sq'}).s.AINOWPlatform.language(),'sq',key);
  assert.equal(page({ainow_lang:'fr',language:'en'}).s.AINOWPlatform.language(),'en');assert.equal(page({ainow_lang:'constructor'}).s.AINOWPlatform.language(),'mk');
  assert.equal(page().use(hooks=>hooks.useLanguage())().lang,'mk');
});

test('a new language is there at once, without an empty page in between, and every part of the page follows',()=>{
  for(const blocked of [false,true]){
    const p=page({ainow_lang:'en'},blocked),first=p.use(hooks=>[hooks.useLanguage(),hooks.useLanguage()]);
    first()[0].setLang('sq');const parts=first();
    for(const {lang,t}of parts){assert.equal(lang,'sq');assert.equal(t('nav.prompts'),p.s.AINOW['locales/locales-sq'].data.nav.prompts);}
    if(!blocked)for(const key of ['ainow-lang','ainow_lang','language'])assert.equal(p.values.get(key),'sq');
    p.emit('focus');assert.equal(first()[1].lang,'sq');
    first()[0].setLang('fr');assert.equal(first()[0].lang,'sq');
  }
  const other=page({ainow_lang:'en'}),shown=other.use(hooks=>hooks.useLanguage());for(const key of ['ainow-lang','ainow_lang','language'])other.values.set(key,'mk');other.emit('storage');assert.equal(shown().lang,'mk');
});

test('texts fall back to English and fill in their values',()=>{
  const p=page({ainow_lang:'mk'}),{t}=p.use(hooks=>hooks.useLanguage())();delete p.s.AINOW['locales/locales-mk'].data.nav.prompts;
  assert.equal(t('nav.prompts'),p.s.AINOW['locales/locales-en'].data.nav.prompts);assert.equal(t('no.such.key'),'no.such.key');
  p.s.AINOW['locales/locales-mk'].data.sample='${a} и ${b} и ${c}';assert.equal(t('sample',{a:'1',b:'$&'}),'1 и $& и ${c}');
});

test('light and dark follow the saved choice and other tabs, and blocked storage is reported',()=>{
  const p=page({theme:'dark'}),shown=p.use(hooks=>hooks.useTheme(p.tell));assert.equal(shown()[0],'dark');assert.equal(p.dark.at(-1),true);assert.equal(p.values.get('ainow-theme'),'dark');
  shown()[1]();assert.equal(shown()[0],'light');assert.equal(p.values.get('theme'),'light');assert.equal(p.dark.at(-1),false);
  p.values.set('ainow-theme','dark');p.emit('focus');assert.equal(shown()[0],'dark');
  const blocked=page({},true),switched=blocked.use(hooks=>hooks.useTheme(blocked.tell));assert.deepEqual(blocked.told,['blocked']);switched()[1]();assert.equal(switched()[0],'dark');
});

test('the chosen view of a library is remembered, unknown values fall back to cards',()=>{
  for(const [stored,view]of [['table','table'],['compact','compact'],['constructor','grid'],['x','grid']]){const p=page({viewMode:stored});assert.equal(p.use(hooks=>hooks.useLibraryView('viewMode',p.tell))()[0],view);}
  const p=page(),shown=p.use(hooks=>hooks.useLibraryView('viewMode',p.tell));shown()[1]('table');shown();assert.equal(p.values.get('viewMode'),'table');
});

test('saved items are read, changed and followed, and a list that cannot be read is never replaced',()=>{
  const p=page({favs:'["a"]'}),shown=p.use(hooks=>hooks.useSaved('favs',p.tell)),add=id=>shown()[1](list=>[...list,id]);
  add('b');assert.deepEqual([...shown()[0]],['a','b']);assert.equal(p.values.get('favs'),'["a","b"]');
  p.values.set('favs','["c"]');add('d');assert.deepEqual([...shown()[0]],['c','d']);
  p.values.set('favs','["e"]');p.emit('pageshow');assert.deepEqual([...shown()[0]],['e']);p.values.delete('favs');p.emit('focus');assert.deepEqual([...shown()[0]],[]);assert.equal(p.values.has('favs'),false);assert.deepEqual(p.told,[]);
  for(const damaged of ['{broken','{"a":1}','"text"','null']){
    const p=page({favs:damaged}),shown=p.use(hooks=>hooks.useSaved('favs',p.tell));assert.deepEqual([...shown()[0]],[]);
    shown()[1](list=>[...list,'x']);assert.equal(p.values.get('favs'),damaged);assert.deepEqual([...shown()[0]],[]);assert.deepEqual(p.told,['damaged']);
  }
  const blocked=page({},true),here=blocked.use(hooks=>hooks.useSaved('favs',blocked.tell));here()[1](list=>[...list,'x']);here()[1](list=>[...list,'y']);assert.deepEqual([...here()[0]],['x','y']);assert.deepEqual(blocked.told,['blocked','blocked']);
});
