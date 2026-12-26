const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(' '):tree&&typeof tree==='object'?words(tree.children):tree==null||typeof tree==='boolean'?'':String(tree);

function notes({stored='My first note',lang='en',copies=true,full=false,...props}={}){
  const slots=[],effects=[],saved=new Map(stored===null?[]:[['ainow_scratchpad',stored]]),copied=[],timers=[],dialogs=[];let cursor=0;
  const React={
    createElement:(type,settings,...children)=>({type,props:settings||{},children}),Fragment:'fragment',
    useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];},
    useRef:value=>{const i=cursor++;return slots[i]||(slots[i]={current:value});},useEffect:run=>effects.push(run),useMemo:run=>run()
  };
  const s={URL,Intl,React,lucide:{},console,setTimeout:run=>timers.push(run),clearTimeout(){},document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:',pathname:'/biz/index.html',hash:''},
    localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>{if(full)throw Error('Quota');saved.set(key,value);}},
    AINOW:{'src/config':{},'src/utils':{copyTextToClipboard:async text=>{copied.push(text);return copies;}},'src/hooks':{useDialog:(open,close)=>dialogs.push({open,close}),useStorageSync(){}},'src/components/layout/Header':{},'src/components/layout/Sidebar':{},'src/components/layout/Footer':{}}};
  s.window=s;s.self=s;vm.createContext(s);
  for(const file of ['assets/platform.js','assets/ui.js','biz/libs/htm.js','biz/locales/locales-en.js','biz/locales/locales-mk.js','biz/locales/locales-sq.js','biz/locales/locales.js'])vm.runInContext(read(file),s,{filename:file});
  const table=s.AINOW['locales/locales'].TRANSLATIONS[lang],t=key=>key.split('.').reduce((value,part)=>value?.[part],table)??key;
  s.AINOW['src/hooks'].useLanguage=()=>({t,lang});vm.runInContext(read('biz/src/components.js'),s,{filename:'components.js'});
  const {Scratchpad}=s.AINOW['src/components'];
  const render=()=>{cursor=0;const tree=Scratchpad({isOpen:true,onClose(){},...props});effects.splice(0).forEach(run=>run());return tree;};
  return {render,saved,copied,timers,dialogs,t,ui:s.AINOWUi};
}
const part=(tree,test)=>nodes(tree).find(test);
const button=(tree,label)=>part(tree,node=>node.type==='button'&&node.props['aria-label']===label);
const status=tree=>words(part(tree,node=>node.props.role==='status'));

test('Notes is a named window with a heading, a labelled text field and a way to close it',()=>{
  for(const [lang,title] of [['en','Notes'],['mk','Белешки'],['sq','Shënime']]){
    const h=notes({lang}),tree=h.render(),panel=part(tree,node=>node.props.role==='dialog'),heading=part(tree,node=>node.type==='h2');
    assert.equal(panel.props['aria-modal'],'true');assert.equal(panel.props['aria-labelledby'],heading.props.id);assert.equal(words(heading).trim(),title);
    const editor=part(tree,node=>node.type==='textarea');assert.equal(editor.props['aria-label'],title);assert.ok('data-dialog-focus' in editor.props);assert.equal(editor.props.value,'My first note');
    assert.ok(button(tree,h.t('release.close')));assert.ok(button(tree,h.t('release.copy_all')));assert.equal(h.dialogs.at(-1).open,true);
  }
});

test('copying the notes says that it worked, or what to do when it did not',async()=>{
  const good=notes();await button(good.render(),good.t('release.copy_all')).props.onClick();
  assert.deepEqual(good.copied,['My first note']);assert.match(status(good.render()),/Copied/);
  good.timers.forEach(run=>run());assert.equal(status(good.render()).trim(),good.t('scratchpad.footer'));
  const bad=notes({copies:false});await button(bad.render(),bad.t('release.copy_all')).props.onClick();assert.ok(status(bad.render()).includes(bad.ui.text('en','copyFailed')));
});

test('there is nothing to copy while the notes are empty',()=>{
  const h=notes({stored:null});assert.equal(button(h.render(),h.t('release.copy_all')).props.disabled,true);
  part(h.render(),node=>node.type==='textarea').props.onChange({target:{value:'Now there is'}});
  assert.equal(button(h.render(),h.t('release.copy_all')).props.disabled,false);assert.equal(h.saved.get('ainow_scratchpad'),'Now there is');
});

test('a full browser storage is said plainly and the typed text stays',()=>{
  const h=notes({full:true});part(h.render(),node=>node.type==='textarea').props.onChange({target:{value:'Longer note'}});
  const tree=h.render();assert.equal(part(tree,node=>node.type==='textarea').props.value,'Longer note');assert.ok(status(tree).includes(h.t('release.storage_unavailable')));
});

test('the notes window is drawn with the shared classes only',()=>{
  const css=read('assets/design-system.css'),used=nodes(notes().render()).flatMap(node=>(node.props.className||'').split(/\s+/)).filter(Boolean);
  assert.ok(used.includes('ainow-notes'));assert.deepEqual([...new Set(used)].filter(name=>name!=='no-print'&&!css.includes('.'+name)),[]);
});
