const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
function storage(initial={}) {
  const values=new Map(Object.entries(initial));
  return {getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function hookHarness(initial={}) {
  const effects=[],handlers=new Map(),store=storage(initial);
  const s={localStorage:store,React:{useRef:value=>({current:value}),useEffect:fn=>effects.push(fn)},AINOW:{'locales/locales':{}}};
  s.window=s;s.addEventListener=(name,fn)=>{if(!handlers.has(name))handlers.set(name,new Set());handlers.get(name).add(fn);};s.removeEventListener=(name,fn)=>handlers.get(name).delete(fn);
  vm.runInNewContext(read('biz/src/hooks.js'),s);
  return {s,store,effects,handlers,emit:(type,key)=>{for(const fn of handlers.get(type)||[])fn({type,key});}};
}
test('storage synchronization refreshes only changed watched keys and removes its listeners',()=>{
  const h=hookHarness({notes:'old',theme:'light'}),calls=[];
  h.s.AINOW['src/hooks'].useStorageSync(['notes','theme'],values=>calls.push(plain(values)));
  const dispose=h.effects[0]();
  h.store.setItem('unrelated','changed');h.emit('storage','unrelated');assert.equal(calls.length,0);
  h.store.setItem('notes','restored');h.emit('storage','notes');assert.deepEqual(calls,[{notes:'restored',theme:'light'}]);
  h.emit('focus');assert.equal(calls.length,1);
  h.store.removeItem('notes');h.emit('pageshow');assert.deepEqual(calls[1],{notes:null,theme:'light'});
  h.store.setItem('theme','dark');h.emit('storage',null);assert.equal(calls[2].theme,'dark');
  dispose();assert.ok([...h.handlers.values()].every(value=>value.size===0));
});
test('managed notes can disable external storage access and denied storage never crashes synchronization',()=>{
  const h=hookHarness();h.s.localStorage.getItem=()=>{throw Error('Unavailable');};
  h.s.AINOW['src/hooks'].useStorageSync([],()=>assert.fail('No watched keys'));
  assert.doesNotThrow(()=>h.effects[0]());
  h.s.AINOW['src/hooks'].useStorageSync(['notes'],()=>assert.fail('Unreadable values'));
  assert.doesNotThrow(()=>h.effects[1]());assert.equal(h.handlers.size,0);
});
function education(address='#/prompts') {
  const entries=[{hash:address,state:null}],drawn=[],widgets=[],loading=[];let place=0;
  const s={URL,URLSearchParams,Intl,document:{addEventListener(){},activeElement:null,querySelector:()=>null},I18n:{lang:'en',translations:{en:{},mk:{},sq:{}},t:key=>key,loadScript:file=>new Promise(resolve=>loading.push([file,resolve]))},scrollY:0,scrollTo({top}){s.scrollY=top;},location:{pathname:'/edu/index.html',search:'',get hash(){return entries[place].hash;},replace(hash){entries[place]={hash,state:null};s.app.route();}},history:{get state(){return entries[place].state;},replaceState:(state,_,url)=>{entries[place]={state,hash:url===undefined?entries[place].hash:url.slice(url.indexOf('#'))};}}};
  s.window=s;vm.createContext(s);vm.runInContext(['assets/search.js','edu/js/app.js','edu/views/prompts.js','edu/views/tools.js','edu/views/glossary.js'].map(read).join(';')+';this.app=App;',s);const app=s.app;
  for(const name of ['showLanguages','closeMenu','drawMenu','focusHeading','setTitle','showToast'])app[name]=()=>{};
  app.draw=()=>{const {view,parts}=app.readAddress();drawn.push(view);return view==='resources'?app.pages.resources(...parts):undefined;};
  s.ResourcesView={draw:kind=>{widgets.push(kind);}};
  Object.assign(s.PromptReader,{host:{replaceChildren(){}},draw(){drawn.push(this.item.id);}});s.AINOWUi={hold:()=>()=>{}};
  return {s,app,drawn,widgets,loading,entries,start(){app.translateAddress();app.route();},go(hash){if(hash===entries[place].hash)return;entries.splice(++place,entries.length,{hash,state:null});app.route();},move(steps){place+=steps;app.route();},url:()=>entries[place].hash};
}
test('Education navigation updates deep links and restores Back/Forward without duplicate history',()=>{
  const h=education();h.start();h.go('#/tools');assert.equal(h.app.currentView,'tools');assert.equal(h.entries.length,2);
  h.go('#/tools');h.app.route();assert.equal(h.entries.length,2);assert.deepEqual(h.drawn,['prompts','tools']);
  h.s.scrollY=640;h.go('#/glossary');assert.equal(h.s.scrollY,0);h.move(-1);assert.equal(h.app.currentView,'tools');assert.equal(h.s.scrollY,640);h.move(1);assert.equal(h.app.currentView,'glossary');assert.equal(h.entries.length,3);
  h.go('#/unknown');assert.equal(h.app.currentView,'home');
});
test('a slower Education view cannot replace a later navigation',async()=>{
  const h=education();h.start();h.go('#/prompt/mk-slow');h.go('#/prompt/sq-later');h.go('#/tools');
  assert.deepEqual(h.loading.map(([file])=>file),['js/lang/mk/prompts.js','js/lang/sq/prompts.js']);
  h.s.__embeddedPromptsByLang={mk:{teachers:[{id:'slow',title:'A',prompt:'A',subject:''}]},sq:{teachers:[{id:'later',title:'B',prompt:'B',subject:''}]}};
  for(const [,done]of h.loading.reverse())done(true);await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(h.drawn,['prompts','tools']);assert.equal(h.app.currentView,'tools');assert.equal(h.s.PromptReader.item,null);
  h.go('#/prompt/sq-later');await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(h.drawn,['prompts','tools','prompts','sq-later']);
});
test('Education resource deep links survive initial navigation and the latest widget wins',()=>{
  const h=education('');h.s.location.search='?view=resources&widget=homework';h.start();
  assert.equal(h.url(),'#/resources/homework');assert.equal(h.entries.length,1);
  h.go('#/resources/tests');h.go('#/resources/handouts');assert.equal(h.app.currentView,'resources');assert.deepEqual(h.widgets,['homework','tests','handouts']);
});
function development(initial) {
  const core=require('../dev/core.js'),data={library:{items:[{id:'guide',kind:'dev-guides'}],categories:[]},goals:[],checks:[]};
  const store=storage({[core.key]:initial}),slots=[],refs=[],sync=[];let cursor=0,refCursor=0;
  const s={URL,Intl,core,data,items:data.library.items,localStorage:store,navigator:{},matchMedia:()=>({matches:false}),React:{createElement:(type,props,...children)=>({type,props:props||{},children})},useToast:()=>({toast:null,showToast(){}}),kindName:(_,kind)=>kind,useState:value=>{const i=cursor++;if(!(i in slots))slots[i]=typeof value==='function'?value():value;return [slots[i],value=>slots[i]=typeof value==='function'?value(slots[i]):value];},useRef:value=>{const i=refCursor++;return refs[i]||(refs[i]={current:value});},useEffect(){},useStorageSync:(_,fn)=>sync.push(fn),getRoute:()=>'home',asked:()=>({}),everything:{query:'',topic:'',status:'',view:'grid',sort:'suggested',page:1},document:{currentScript:{src:'https://example.test/assets/platform.js'},documentElement:{dataset:{theme:'light'}}},setTimeout,clearTimeout,Ctx:{Provider:'provider'},AINOWDevShell:'shell',AINOW:{'src/components':{Scratchpad:'scratchpad'}},Home:'home',location:{protocol:'https:'}};
  s.window=s;s.self=s;vm.createContext(s);for(const file of ['biz/libs/htm.js','assets/platform.js','assets/platform-navigation.js','assets/ui.js'])vm.runInContext(read(file),s);s.html=s.htm.bind(s.React.createElement);
  const source=read('dev/app.js'),start=source.indexOf('  function App() {'),end=source.indexOf('  ReactDOMClient.createRoot',start);
  vm.runInContext(source.slice(start,end)+';this.subject=App;',s);
  return {core,data,store,render:()=>{cursor=0;refCursor=0;return s.subject().props.value;},sync:values=>sync.at(-1)(values)};
}
test('DEV refuses to replace unreadable saved work when a user makes a new change',()=>{
  const h=development('{broken'),context=h.render();assert.equal(context.commit({notes:'new'}),false);assert.equal(h.store.getItem(h.core.key),'{broken');
});
test('DEV commits preserve restored fields and synchronize reset from another page',()=>{
  const core=require('../dev/core.js'),h=development(JSON.stringify(core.emptyState())),context=h.render();
  const restored={...core.emptyState(),notes:'restored',saved:['guide'],drafts:{guide:'Recovered draft'}};h.store.setItem(core.key,JSON.stringify(restored));
  assert.equal(context.commit({notes:'typed after restore'}),true);let value=JSON.parse(h.store.getItem(core.key));assert.deepEqual(value.saved,['guide']);assert.equal(value.drafts.guide,'Recovered draft');
  h.store.removeItem(core.key);h.sync({[core.key]:null,'ainow-lang':'en'});assert.deepEqual(plain(h.render().state),core.emptyState());
});
test('DEV topic searches use the translated label as well as the original source fields',()=>{
  const core=require('../dev/core.js'),items=[{id:'one',title:'Sample',summary:'Example',topic:'quality'}],topics={quality:{en:'Testing',mk:'Проверка',sq:'Kontrollimi'}};
  const s={};s.window=s;vm.runInNewContext(read('assets/search.js'),s);const finder=s.AINOWSearch.create(items,core.searchFields(topics));
  for(const [lang,query] of [['en','testing'],['mk','проверка'],['sq','kontrollimi']])for(const page of ['en','mk','sq'])assert.equal(finder.find(query,{lang:page}).items.length,1,lang+' word on a '+page+' page');
  for(const query of ['sample','example'])assert.equal(finder.find(query,{lang:'mk'}).items.length,1);
  assert.equal(finder.find('unmatched',{lang:'en'}).items.length,0);
});
test('Business exports copy existing work as it is and name values that cannot be restored',()=>{
  const s={React:{}};s.window=s;vm.runInNewContext(read('biz/src/utils.js'),s);vm.runInNewContext(read('assets/settings-data.js'),s);
  const utils=s.AINOW['src/utils'];
  for(const values of [{ainow_builder_state:'{broken'},{favPrompts:'{}'}]){const [key]=Object.keys(values),copy=s.AINOWSettingsData.business(storage(values),utils).read();assert.equal(copy.file[key],values[key]);assert.deepEqual(plain(copy.unreadable),[key]);}
  const adapter=s.AINOWSettingsData.business(storage({ainow_scratchpad:'A sample note'}),utils),backup=plain(adapter.read().file);
  assert.equal(backup.ainow_scratchpad,'A sample note');assert.equal(backup.favPrompts,'[]');assert.deepEqual(plain(adapter.validate(backup).value),backup);
});
test('backup export measures the UTF-8 file size and warns above the restore limit',()=>{
  const slots=[];let cursor=0,downloads=0;
  const s={Blob,React:{useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],value=>slots[i]=value];},useRef:()=>({current:null})},AINOWPlatform:{text:(_,key)=>key,icon:()=>''},URL:{createObjectURL:()=>{downloads++;return 'blob:sample';}},document:{body:{appendChild(){}},createElement:()=>({click(){},remove(){}})},setTimeout(){}};
  s.window=s;s.self=s;vm.createContext(s);vm.runInContext(read('biz/libs/htm.js'),s);s.React.createElement=(type,props,...children)=>({type,props:props||{},children});vm.runInContext(read('assets/backup-controls.js'),s);
  const nodes=x=>Array.isArray(x)?x.flatMap(nodes):x&&typeof x==='object'?[x,...nodes(x.children)]:[];
  const render=()=>{cursor=0;return nodes(s.AINOWBackupControls({lang:'en',workspace:'biz',description:'Backup',read:()=>({file:{notes:'文'.repeat(700000)},unreadable:[],empty:false}),filename:'sample'}));};
  render().find(node=>node.type==='button').props.onClick();assert.equal(downloads,1);const status=render().find(node=>node.props.role==='status');assert.match(status.props.className,/is-error/);assert.ok(nodes(status).some(node=>node.children.some(child=>typeof child==='string'&&child.includes('2 MB'))));
});

