const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const core=require('../dev/core.js');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const languages=['en','mk','sq'];
const nodes=value=>Array.isArray(value)?value.flatMap(nodes):value&&typeof value==='object'?[value,...nodes(value.children||[])]:[];
const text=value=>Array.isArray(value)?value.map(text).join(''):value&&typeof value==='object'?text(value.children||[]):typeof value==='string'||typeof value==='number'?String(value):'';
const catalog=(()=>{const s={window:{}};vm.runInNewContext(read('dev/data/catalog.js'),s);return plain(s.window.AINOW_DEV_DATA);})();
const sources=[catalog.library.items,catalog.goals,catalog.checks];
const skill=catalog.library.items.find(item=>item.kind==='dev-skills'),workflow=catalog.library.items.find(item=>item.kind==='dev-workflows'),guide=catalog.library.items.find(item=>item.kind==='dev-guides');
const check=catalog.checks[0],result='en:'+check.goalId+':'+check.revision,answers=check.questions.map(question=>question.answer);
const work=()=>({...core.emptyState(),saved:[skill.id],read:['mk:'+guide.id],drafts:{[workflow.id]:'My brief'},notes:'My notes',goal:check.goalId,results:{[result]:{answers}},lastGuide:guide.id});
const aged=()=>({...work(),saved:['gone-skill',skill.id],read:['sq:gone-guide','mk:'+guide.id],drafts:{'gone-workflow':'Text I wrote',[workflow.id]:'My brief'},results:{['en:'+check.goalId+':0']:{answers:[0]},[result]:{answers}}});
const devFile=state=>({format:'ainow-dev-web',version:1,state});

function storage(initial={}){
  const values=new Map(Object.entries(initial));
  return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function page(initial={},{lang='en',workspace='biz',confirm=()=>true,now,library=()=>catalog,url='file:///D:/AINOW/settings.html'}={}){
  const store=storage(initial),downloads=[],questions=[],scripts=[],slots=[];let cursor=0,started=0;
  const s={URL,URLSearchParams,Blob,setTimeout:()=>0,localStorage:store,location:{protocol:'file:',pathname:'/D:/AINOW/settings.html',href:url,search:'?workspace='+workspace},React:{createElement:(type,props,...children)=>({type,props:props||{},children}),useEffect(){},useRef:value=>({current:value}),useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],value=>slots[i]=value];}},AINOWDevCore:core};
  s.document={currentScript:{src:'file:///D:/AINOW/assets/platform.js'},body:{appendChild(){}},head:{append(script){scripts.push(script);setTimeout(()=>{const data=library();if(data){s.AINOW_DEV_DATA=data;script.onload();}else script.onerror();},0);}},createElement:type=>type==='script'?{remove(){}}:{click(){downloads.push({name:this.download,blob:this.href});},remove(){}}};
  s.window=s;s.self=s;s.confirm=question=>{questions.push(question);return confirm(question,store);};
  vm.createContext(s);
  s.URL=class extends URL{static createObjectURL(blob){return blob;}static revokeObjectURL(){}};
  if(now)vm.runInContext('Date=class extends Date{constructor(...values){super(...(values.length?values:['+JSON.stringify(now)+']));}};',s);
  for(const file of ['biz/libs/htm.js','assets/platform.js','biz/src/utils.js','assets/settings-data.js','assets/backup-controls.js'])vm.runInContext(read(file),s,{filename:file});
  const settings=s.AINOWSettingsData,adapter=workspace==='biz'?settings.business(store,s.AINOW['src/utils']):settings.development(store,core,settings.loadLibrary);
  const render=()=>{cursor=0;return nodes(s.AINOWBackupControls({lang,workspace,description:'',filename:workspace==='biz'?'ainow-business-backup':'ainow-dev-backup',read:adapter.read,validate:adapter.validate,restore:adapter.restore,onStart:()=>started++}));};
  const status=()=>render().find(node=>node.props.role==='status');
  return {s,store,adapter,downloads,questions,scripts,render,message:()=>text(status()),error:()=>status().props.className.includes('is-error'),starts:()=>started,
    download:()=>render().find(node=>node.type==='button').props.onClick(),
    restore:(value,size)=>{const raw=typeof value==='string'?value:JSON.stringify(value);return render().find(node=>node.props.type==='file').props.onChange({target:{files:[{size:size||Buffer.byteLength(raw),text:async()=>raw}],value:'file'}});},
    file:async index=>JSON.parse(await downloads.at(index??-1).blob.text())};
}

test('DEV work with removed items opens with everything known and sets the rest aside',()=>{
  const opened=core.readState(JSON.stringify(aged()),...sources);
  assert.equal(opened.damaged,false);assert.equal(opened.skipped,4);assert.deepEqual(plain(opened.state),work());
  assert.deepEqual(plain(opened.aside.saved),['gone-skill']);assert.deepEqual(plain(opened.aside.read),['sq:gone-guide']);
  assert.equal(opened.aside.drafts['gone-workflow'],'Text I wrote');assert.deepEqual(Object.keys(opened.aside.results),['en:'+check.goalId+':0']);
});
test('saving new DEV work keeps what was set aside, and a returned item shows again',()=>{
  const opened=core.readState(JSON.stringify(aged()),...sources),next={...opened.state,notes:'New notes',saved:[]};
  const stored=JSON.parse(core.stateText(next,opened.aside));
  assert.equal(stored.notes,'New notes');assert.deepEqual(stored.saved,['gone-skill']);assert.equal(stored.drafts['gone-workflow'],'Text I wrote');assert.equal(stored.drafts[workflow.id],'My brief');assert.deepEqual(Object.keys(stored).sort(),Object.keys(core.emptyState()).sort());
  const later=core.readState(JSON.stringify(stored),[...sources[0],{id:'gone-skill',kind:'dev-skills'},{id:'gone-workflow',kind:'dev-workflows'}],sources[1],sources[2]);
  assert.deepEqual(plain(later.state.saved),['gone-skill']);assert.equal(later.state.drafts['gone-workflow'],'Text I wrote');assert.equal(later.skipped,2);
});
test('odd entries, a removed goal and a removed chapter never hide DEV notes',()=>{
  const value={...work(),saved:[42,null,skill.id],drafts:{[workflow.id]:7,'gone':'Kept'},goal:'gone-goal',lastGuide:'gone-guide',later:{kept:true}};
  const opened=core.readState(JSON.stringify(value),...sources);
  assert.equal(opened.state.notes,'My notes');assert.deepEqual(plain(opened.state.saved),[skill.id]);assert.equal(opened.state.goal,'');assert.equal(opened.state.lastGuide,'');
  const stored=JSON.parse(core.stateText(opened.state,opened.aside));
  assert.deepEqual(stored.later,{kept:true});assert.deepEqual(stored.saved,[skill.id,42,null]);assert.equal(stored.drafts[workflow.id],7);assert.equal(stored.goal,'gone-goal');assert.equal(stored.lastGuide,'gone-guide');
});
test('DEV text that is not readable is reported as damaged, and empty storage is not',()=>{
  for(const raw of ['{broken','null','[]','{"version":2}'])assert.equal(core.readState(raw,...sources).damaged,true,raw);
  for(const raw of [null,'']){const opened=core.readState(raw,...sources);assert.equal(opened.damaged,false);assert.equal(opened.skipped,0);assert.deepEqual(plain(opened.state),core.emptyState());assert.deepEqual(JSON.parse(core.stateText(opened.state,opened.aside)),core.emptyState());}
});
test('a DEV import skips and counts unknown entries but refuses a wrong format',()=>{
  const imported=core.importState(aged(),...sources);
  assert.equal(imported.skipped,4);assert.deepEqual(plain(imported.state),work());
  for(const bad of [{...work(),saved:[42]},{...work(),read:['de:'+guide.id]},{...work(),notes:'x'.repeat(100001)},{...work(),drafts:{[workflow.id]:7}},{...work(),drafts:[]},{...work(),version:2},{...work(),results:{'de:x:1':{answers:[]}}},'text',null])assert.throws(()=>core.importState(bad,...sources));
});

test('a DEV backup is a copy of the stored work, also when items were removed',async()=>{
  const h=page({[core.key]:JSON.stringify(aged())},{workspace:'dev'});h.download();
  assert.deepEqual(await h.file(),devFile(aged()));assert.equal(h.error(),false);assert.equal(h.scripts.length,0,'a download must not load the DEV library');
});
test('damaged DEV work still gives a backup with the stored text and says so',async()=>{
  const h=page({[core.key]:'{"notes":"half a fi'},{workspace:'dev'});h.download();
  assert.equal((await h.file()).state,'{"notes":"half a fi');assert.match(h.message(),/could not be read/);assert.equal(h.error(),true);assert.equal(h.store.getItem(core.key),'{"notes":"half a fi');
});
test('a Business backup copies every stored value and names the ones that cannot be read',async()=>{
  const stored={favPrompts:'["a"]',favAgents:'{broken',ainow_builder_state:'[]',ainow_scratchpad:'Notes',theme:'system',language:'en-US',viewMode:'list'};
  const h=page(stored);h.download();
  assert.deepEqual(await h.file(),stored);assert.match(h.message(),/saved agents/i);assert.match(h.message(),/Builder draft/);assert.doesNotMatch(h.message(),/saved prompts|theme|language|viewMode/i);
  await page().restore(await h.file());
  const target=page();await target.restore(await h.file());
  assert.equal(target.store.getItem('ainow_scratchpad'),'Notes');assert.equal(target.store.getItem('favAgents'),null);assert.match(target.message(),/saved agents/i);assert.match(target.questions[0],/saved agents/i);
});
test('generic keys from another page never block a Business backup',()=>{
  const h=page({theme:'system',language:'en-US',viewMode:'list',favPrompts:'["a"]'});h.download();assert.equal(h.downloads.length,1);assert.equal(h.error(),false);
});
test('blocked browser storage gives a message and no file',()=>{
  const h=page();h.store.getItem=()=>{throw Error('Blocked');};h.download();assert.equal(h.downloads.length,0);assert.equal(h.error(),true);assert.ok(h.message().length>10);
});
test('work over the size limit is still saved, with a warning that it cannot be restored here',()=>{
  const h=page({ainow_scratchpad:'б'.repeat(1100000)});h.download();assert.equal(h.downloads.length,1);assert.match(h.message(),/2 MB/);assert.equal(h.error(),true);
});
test('backup files are named after the workspace and the local date',()=>{
  const zone=process.env.TZ;process.env.TZ='Europe/Skopje';
  try{
    for(const [workspace,name] of [['biz','ainow-business-backup-2026-12-24.json'],['dev','ainow-dev-backup-2026-12-24.json']]){
      const h=page({},{workspace,now:'2026-12-23T23:41:00Z'});h.download();assert.equal(h.downloads[0].name,name);assert.ok(h.message().includes(name));
    }
  }finally{if(zone===undefined)delete process.env.TZ;else process.env.TZ=zone;}
});
test('Settings passes the same file names to the backup controls',()=>{
  const source=read('assets/platform-settings.js');assert.ok(source.includes("'ainow-business-backup'"));assert.ok(source.includes("'ainow-dev-backup'"));
});

test('restoring downloads the current work first, names the workspace and keeps language and appearance',async()=>{
  const current={favPrompts:'["mine"]',ainow_scratchpad:'Newer note',ainow_lang:'en','ainow-theme':'light',[core.key]:'dev stays','edu-view':'prompts'};
  let before;const h=page(current,{confirm:(_,store)=>{before=[...store.values];return true;}});
  await h.restore({favPrompts:'["older"]',ainow_scratchpad:'Older note',language:'sq',ainow_lang:'sq',theme:'dark','ainow-theme':'dark'});
  assert.deepEqual(before,Object.entries(current),'nothing may change before the answer');
  assert.equal(h.downloads.length,1);const copy=await h.file();assert.equal(copy.ainow_scratchpad,'Newer note');assert.equal(copy.favPrompts,'["mine"]');
  assert.equal(h.store.getItem('ainow_scratchpad'),'Older note');assert.equal(h.store.getItem('ainow_lang'),'en');assert.equal(h.store.getItem('ainow-theme'),'light');assert.equal(h.store.getItem('language'),null);
  assert.equal(h.store.getItem(core.key),'dev stays');assert.equal(h.store.getItem('edu-view'),'prompts');
  const question=h.questions[0];assert.match(question,/Business/);assert.match(question,/saved prompts/i);assert.match(question,/notes/i);assert.doesNotMatch(question,/Builder draft|saved agents/i);assert.match(h.message(),/Business/);
});
test('a DEV restore replaces only DEV, counts skipped entries and offers the way back',async()=>{
  const newer={...work(),notes:'Newer DEV note'},h=page({[core.key]:JSON.stringify(newer),ainow_scratchpad:'Business note'},{workspace:'dev'});
  await h.restore(devFile(aged()));
  assert.deepEqual(JSON.parse(h.store.getItem(core.key)),work());assert.equal(h.store.getItem('ainow_scratchpad'),'Business note');
  assert.match(h.questions[0],/in Development/);assert.match(h.questions[0],/4/);assert.match(h.message(),/4/);
  await h.restore(await h.file(0));assert.equal(JSON.parse(h.store.getItem(core.key)).notes,'Newer DEV note');
});
test('a cancelled restore changes nothing, downloads nothing and clears the old message',async()=>{
  const h=page({ainow_scratchpad:'Mine'},{confirm:()=>false});
  await h.restore('not a backup');assert.equal(h.error(),true);assert.equal(h.starts(),1);
  await h.restore({ainow_scratchpad:'Other'});assert.equal(h.message(),'');assert.equal(h.starts(),2);assert.equal(h.downloads.length,0);assert.equal(h.store.getItem('ainow_scratchpad'),'Mine');
});
test('nothing is downloaded before a restore when there is no work yet',async()=>{
  for(const [workspace,value] of [['biz',{ainow_scratchpad:'Note'}],['dev',devFile(work())]]){
    const h=page({},{workspace});await h.restore(value);assert.equal(h.downloads.length,0);assert.equal(h.error(),false);assert.equal(h.store.values.size,1);
  }
});
test('a restore that cannot be saved keeps the earlier work and says so',async()=>{
  const h=page({ainow_scratchpad:'Mine',favPrompts:'["mine"]'}),write=h.store.setItem;let failed=false;
  h.store.setItem=(key,value)=>{if(key==='ainow_scratchpad'&&!failed){failed=true;throw Error('Quota');}write(key,value);};
  await h.restore({favPrompts:'["other"]',ainow_scratchpad:'Other'});
  assert.equal(h.store.getItem('favPrompts'),'["mine"]');assert.equal(h.store.getItem('ainow_scratchpad'),'Mine');assert.equal(h.error(),true);
});
test('a full browser storage never costs earlier work, and a backup that fits is restored',async()=>{
  const limited=(initial,limit)=>{const h=page(initial),write=h.store.setItem;h.store.setItem=(key,value)=>{const total=[...h.store.values].reduce((sum,[name,stored])=>name===key?sum:sum+stored.length,0);if(total+value.length>limit)throw Error('Quota');write(key,value);};return h;};
  const mine={favPrompts:JSON.stringify(['a'.repeat(500)]),ainow_scratchpad:'short',ainow_builder_state:JSON.stringify({name:'b'.repeat(300)})};
  const over=limited(mine,1000);await over.restore({favPrompts:'[]',ainow_builder_state:JSON.stringify({name:'c'.repeat(700)}),ainow_scratchpad:'d'.repeat(900)});
  assert.equal(over.error(),true);assert.deepEqual(Object.fromEntries(over.store.values),mine);
  const fits=limited({favPrompts:'["a"]',ainow_scratchpad:'short',ainow_builder_state:JSON.stringify({name:'f'.repeat(500)})},1000);
  await fits.restore({favPrompts:JSON.stringify(['g'.repeat(700)]),ainow_scratchpad:'short',ainow_builder_state:'{}'});
  assert.equal(fits.error(),false);assert.equal(fits.store.getItem('ainow_builder_state'),'{}');assert.equal(fits.store.getItem('favPrompts').length,704);
});
test('a Business reset also clears the situation answers of this visit and leaves DEV alone',()=>{
  const h=page({favPrompts:'["a"]',[core.key]:JSON.stringify(work())}),visit=storage({ainow_situation_answers:'{"negotiation":{"what_you_want":"Private"}}'});
  h.s.sessionStorage=visit;h.adapter.reset();assert.equal(visit.values.size,0);assert.deepEqual([...h.store.values.keys()],[core.key]);
  h.s.sessionStorage={removeItem(){throw Error('blocked');}};assert.doesNotThrow(()=>h.adapter.reset());
});
test('the chosen view of every Business library is in the copy, stays as it is when a copy is opened and leaves with a reset',async()=>{
  const views={viewMode:'table',agentViewMode:'compact',situationViewMode:'table'},h=page({favPrompts:'["a"]',...views});h.download();
  for(const [key,value]of Object.entries(views))assert.equal((await h.file())[key],value,key);
  await h.restore({favPrompts:'["b"]',situationViewMode:'grid'});assert.equal(h.store.getItem('situationViewMode'),'table');
  h.adapter.reset();for(const key of Object.keys(views))assert.equal(h.store.getItem(key),null,key);
});
test('wrong files are refused with the reason and change nothing',async()=>{
  const biz={favPrompts:'["a"]'},cases=[['biz',devFile(work()),/is from Development/],['dev',biz,/is from Business/],['biz','',/not a .*from Business/],['dev','{"a":1}',/not a .*from Development/],['dev',{format:'ainow-dev-web',version:2,state:work()},/not a .*from Development/],['biz',{language:'sq',theme:'dark'},/not a .*from Business/]];
  for(const [workspace,file,expected] of cases){const h=page({},{workspace});await h.restore(file);assert.match(h.message(),expected);assert.equal(h.error(),true);assert.equal(h.questions.length,0);assert.equal(h.store.values.size,0);}
  const large=page();await large.restore({favPrompts:'[]'},2*1024*1024+1);assert.match(large.message(),/2 MB/);assert.equal(large.questions.length,0);
});
test('backups from v0.94 and v0.95 restore in both formats',async()=>{
  const old={favPrompts:'[7,"legacy-id","prompt:product:prod-13"]',ainow_builder_state:'{"persona":"Writer","futureSetting":{"keep":true}}',ainow_recent_items:'[{"id":"legacy-id","title":"Saved","type":"prompt","url":"index.html#/prompt/legacy-id"}]',language:'sq',theme:'dark',viewMode:'compact'};
  const biz=page();await biz.restore(old);for(const key of ['favPrompts','ainow_builder_state','ainow_recent_items'])assert.equal(biz.store.getItem(key),old[key]);assert.equal(biz.error(),false);
  const dev=page({},{workspace:'dev'});await dev.restore(devFile(work()));assert.deepEqual(JSON.parse(dev.store.getItem(core.key)),work());assert.equal(dev.error(),false);
});

test('Settings loads the DEV library only for a DEV restore, once, and can try again after a failure',async()=>{
  assert.ok(!read('settings.html').includes('catalog.js'));
  const biz=page();biz.download();await biz.restore({favPrompts:'[]'});assert.equal(biz.scripts.length,0);
  let ready=false;const h=page({},{workspace:'dev',library:()=>ready?catalog:null});
  await h.restore(devFile(work()));assert.equal(h.error(),true);assert.match(h.message(),/library/i);assert.equal(h.store.values.size,0);
  ready=true;await h.restore(devFile(work()));assert.equal(h.error(),false);assert.equal(h.scripts.length,2);
  await h.restore(devFile(work()));assert.equal(h.scripts.length,2);
  const file=h.scripts[0].src.split('?')[0];assert.ok(fs.existsSync(path.join(root,file)),file);
});
test('every message and question is complete in the three languages and names the workspace',async()=>{
  for(const lang of languages)for(const workspace of ['biz','dev']){
    const stored=workspace==='biz'?{favAgents:'{broken',ainow_scratchpad:'б'.repeat(1100000)}:{[core.key]:'{broken'},h=page(stored,{lang,workspace});
    const seen=[];const note=()=>{const value=h.message();assert.ok(value.length>10,lang);seen.push(value);};
    h.download();note();await h.restore('x');note();await h.restore(workspace==='biz'?devFile(work()):{favPrompts:'[]'});note();
    await h.restore(workspace==='biz'?{favPrompts:'[]',favAgents:'{broken'}:devFile(aged()));note();seen.push(h.questions[0]);
    const name=(workspace==='dev'?{en:'Development',mk:'Развој',sq:'Zhvillimi'}:{en:'Business',mk:'Бизнис',sq:'Biznes'})[lang];assert.ok(h.questions[0].includes(name),h.questions[0]);
    if(workspace==='dev')assert.match(h.questions[0],{en:/practice checks/,mk:/практичните проверки/,sq:/kontrolleve praktike/}[lang]);
    for(const value of seen){assert.doesNotMatch(value,/undefined|\{\w+\}|\bbackup[A-Z]/,lang+': '+value);if(lang==='mk')assert.doesNotMatch(value,/залеп|[a-z][а-ш]|[а-ш][a-z]/i,value);}
  }
});
