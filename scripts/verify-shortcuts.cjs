const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const text=tree=>Array.isArray(tree)?tree.map(text).join(' '):tree&&typeof tree==='object'?text(tree.children):tree==null||tree===false?'':String(tree);

function keyboard(){
  const handlers=[],calls=[],visited=[],documentHandlers=[];
  const location={};Object.defineProperty(location,'href',{get:()=>'https://example.test/biz/index.html',set:value=>visited.push(value)});
  const sandbox={console,location,localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener:(name,fn)=>documentHandlers.push([name,fn]),removeEventListener(){},querySelector:()=>null,documentElement:{}},React:{useState:value=>[typeof value==='function'?value():value,()=>{}],useEffect:fn=>fn(),useRef:value=>({current:value}),useMemo:fn=>fn(),useCallback:fn=>fn},AINOW:{'locales/locales':{getCachedLocale:()=>({})}}};
  sandbox.window=sandbox;sandbox.self=sandbox;sandbox.addEventListener=(name,fn)=>{if(name==='keydown')handlers.push(fn);};sandbox.removeEventListener=()=>{};
  vm.createContext(sandbox);vm.runInContext(read('biz/src/hooks.js'),sandbox);
  const shortcuts=Object.fromEntries(['onHelp','onEscape','onScratchpad'].map(name=>[name,()=>calls.push(name)]));
  sandbox.AINOW['src/hooks'].useGlobalShortcuts(shortcuts);
  const press=(key,options={})=>{const event={key,code:'',target:{tagName:'BODY',closest:()=>null,blur(){calls.push('blur');}},shiftKey:false,ctrlKey:false,metaKey:false,altKey:false,defaultPrevented:false,prevented:false,preventDefault(){this.prevented=true;this.defaultPrevented=true;},...options};for(const fn of handlers)fn(event);for(const [name,fn] of [...documentHandlers])if(name==='keydown')fn(event);return event;};
  return {press,calls,visited};
}

test('notes, the shortcut list and closing have one key each',()=>{
  const {press,calls}=keyboard();
  assert.equal(press('j',{ctrlKey:true}).prevented,true);press('?',{shiftKey:true});press('Escape');
  assert.deepEqual(calls,['onScratchpad','onHelp','onEscape']);
});

test('the search keys belong to the shared search and are left to it',()=>{
  const {press,calls}=keyboard();
  assert.equal(press('/').prevented,false);assert.equal(press('k',{ctrlKey:true}).prevented,false);assert.deepEqual(calls,[]);
  for(const file of ['biz/src/index.js','biz/src/agents.js','biz/src/hooks.js'])assert.doesNotMatch(read(file),/onSearch/,file);
});

test('the letter keys work on a Cyrillic keyboard too',()=>{
  const {press,calls}=keyboard();
  press('ј',{ctrlKey:true,code:'KeyJ'});
  assert.deepEqual(calls,['onScratchpad']);
});

test('ordinary typing never jumps to another page, changes the theme or hides the menu',()=>{
  const {press,calls,visited}=keyboard();
  for(const next of ['p','a','b','r']){press('g');press(next);}
  press('\\',{ctrlKey:true});press('/',{ctrlKey:true});press('k',{ctrlKey:true,shiftKey:true});press('k',{ctrlKey:true,altKey:true});
  assert.deepEqual(visited,[]);assert.deepEqual(calls,[]);
});

test('keys typed in a field or an open window stay there',()=>{
  const {press,calls}=keyboard();
  for(const tagName of ['INPUT','TEXTAREA','SELECT'])press('/',{target:{tagName,closest:()=>null,blur(){}}});
  press('/',{target:{tagName:'DIV',isContentEditable:true,closest:()=>null,blur(){}}});
  press('/',{target:{tagName:'BUTTON',closest:selector=>selector.includes('dialog')?{}:null,blur(){}}});
  press('?',{target:{tagName:'BUTTON',closest:selector=>selector.includes('dialog')?{}:null,blur(){}}});
  assert.deepEqual(calls,[]);
  press('j',{ctrlKey:true,target:{tagName:'INPUT',closest:()=>null,blur(){}}});assert.deepEqual(calls,['onScratchpad']);
});

for(const lang of ['en','mk','sq'])test('the shortcut window lists the same five keys as Help in '+lang,()=>{
  const sandbox={window:{}};sandbox.window=sandbox;sandbox.self=sandbox;sandbox.AINOW={};vm.createContext(sandbox);vm.runInContext(read('biz/locales/locales-'+lang+'.js'),sandbox);
  const data=sandbox.AINOW['locales/locales-'+lang].data,t=key=>key.split('.').reduce((value,part)=>value?.[part],data)??key;
  Object.assign(sandbox,{URL,Intl,location:{protocol:'https:'},document:{currentScript:{src:'https://example.test/assets/platform.js'}}});
  for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js'])vm.runInContext(read(file),sandbox);
  const createElement=(type,props,...children)=>({type,props:props||{},children});
  Object.assign(sandbox,{useLanguage:()=>({t,lang}),useDialog(){},useRef:()=>({current:null}),html:sandbox.htm.bind(createElement),Keyboard:()=>null,X:()=>null});
  const source=read('biz/src/components.js'),start=source.indexOf('const ShortcutsModal ='),end=source.indexOf('\n};',start)+3;
  vm.runInContext(source.slice(start,end)+'\nthis.subject=ShortcutsModal;',sandbox);
  const tree=sandbox.subject({isOpen:true,onClose(){}}),keys=nodes(tree).filter(node=>node.type==='kbd').map(node=>text(node.children).trim());
  assert.deepEqual(keys,['Ctrl / Cmd','K','/','Ctrl / Cmd','J','?','Esc']);
  const words=text(tree);
  for(const key of ['scratchpad.title','release.shortcuts','release.close']){assert.notEqual(t(key),key,key);assert.ok(words.includes(t(key)),key);}
  for(const key of ['searchAll','searchPage'])assert.ok(words.includes(sandbox.AINOWUi.text(lang,key)),key);
  assert.equal(sandbox.subject({isOpen:false}),null);
});
