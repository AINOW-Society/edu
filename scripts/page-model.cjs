const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scriptsOf=page=>[...read(page).matchAll(/<script src="([^"?]+)[^"]*"/g)].map(match=>path.posix.normalize(path.posix.join(path.posix.dirname(page),match[1]))).filter(file=>!/libs\/(?:tailwindcss|vendor)\.js$|tailwind-theme/.test(file));

function runtime(){
  const states=new Map(),effects=[];
  let place='',position=0,dirty=false;
  const slot=start=>{const list=states.get(place)||states.set(place,[]).get(place),index=position++;if(!(index in list))list[index]=start();return [list,index];};
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
  const React={
    Fragment:'fragment',memo:type=>type,Component:class{constructor(props){this.props=props;}},
    createElement:(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity)}),
    useState(initial){const [list,index]=slot(()=>typeof initial==='function'?initial():initial);return [list[index],value=>{const next=typeof value==='function'?value(list[index]):value;if(!Object.is(next,list[index])){list[index]=next;dirty=true;}}];},
    useMemo(create,deps){const [list,index]=slot(()=>({value:create(),deps}));if(!same(deps,list[index].deps))list[index]={value:create(),deps};return list[index].value;},
    useRef:value=>React.useMemo(()=>({current:value}),[]),
    useCallback:(run,deps)=>React.useMemo(()=>run,deps),
    createContext(value){const context={value};context.Provider={context};return context;},useContext:context=>context.value,
    useEffect(run,deps){const [list,index]=slot(()=>({}));if(!same(deps,list[index].deps)){const cleanup=list[index].cleanup;const entry=list[index]={deps,cleanup};effects.push(()=>{cleanup?.();entry.cleanup=run();});}}
  };
  const draw=(node,where,seen)=>{
    if(Array.isArray(node))return node.map((child,index)=>draw(child,where+'/'+(child?.props?.key??index),seen));
    if(!node||typeof node!=='object')return node;
    if(node.type?.context){const {context}=node.type,earlier=context.value;context.value=node.props.value;const children=draw(node.children,where,seen);context.value=earlier;return {...node,type:'context',children};}
    if(typeof node.type!=='function')return {...node,children:draw(node.children,where,seen)};
    const before=[place,position];place=where+':'+(node.props.key??node.type.name);position=0;seen.add(place);
    const props={...node.props,children:node.children},output=node.type.prototype?.render?new node.type(props).render():node.type(props),here=place;[place,position]=before;
    return draw([output],here,seen);
  };
  return {React,isDirty:()=>dirty,render(element){
    dirty=false;const seen=new Set(),tree=draw([element],'',seen);
    for(const [key,list]of states)if(!seen.has(key)){for(const entry of list)entry?.cleanup?.();states.delete(key);}
    while(effects.length)effects.shift()();
    return tree;
  }};
}
const all=tree=>Array.isArray(tree)?tree.flatMap(all):tree&&typeof tree==='object'?[tree,...all(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(''):tree&&typeof tree==='object'?(tree.props.dangerouslySetInnerHTML?.__html||'')+words(tree.children):['string','number'].includes(typeof tree)?String(tree):'';

async function open(file,{lang='en',hash='',stored={},blocked=false}={}){
  const {React,isDirty,render}=runtime(),listeners=new Map(),values=new Map(Object.entries({ainow_lang:lang,...stored})),copied=[],windows=[],steps=[hash];
  let element,tree,heading=0,top=0;
  const emit=(type,event={})=>{for(const run of [...listeners.get(type)||[]])run({type,...event});};
  const denied=()=>{throw Error('blocked');};
  const s={console,Intl,URLSearchParams,URL,Event:class{constructor(type){this.type=type;}},React,ReactDOMClient:{createRoot:()=>({render:value=>{element=value;}})},lucide:new Proxy({},{get:(_,name)=>name==='__esModule'?undefined:'svg'}),
    setTimeout:run=>{setImmediate(run);return 1;},clearTimeout(){},requestAnimationFrame:run=>{queueMicrotask(run);return 1;},cancelAnimationFrame(){},atob,btoa,scrollTo(){top++;return Promise.resolve();},matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),TextDecoder,
    navigator:{clipboard:{writeText:async value=>{copied.push(value);}}},open:(...args)=>windows.push(args),
    localStorage:blocked?{getItem:denied,setItem:denied,removeItem:denied}:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)},
    addEventListener:(type,run)=>(listeners.get(type)||listeners.set(type,new Set()).get(type)).add(run),removeEventListener:(type,run)=>listeners.get(type)?.delete(run),dispatchEvent:event=>{emit(event.type);return true;},
    document:{currentScript:null,title:'',documentElement:{classList:{toggle(){}},dataset:{}},body:{style:{}},querySelectorAll:selector=>selector==='main h1'?[{focus(){heading++;}}]:[],getElementById:()=>({focus(){},getBoundingClientRect:()=>({top:0,bottom:0,left:0,right:0,width:0,height:0})}),querySelector:()=>null,addEventListener(){},removeEventListener(){}},
    history:{back(){steps.pop();emit('hashchange');},replaceState(_state,_title,url){steps[steps.length-1]=url.includes('#')?url.slice(url.indexOf('#')):'';}},
    location:{protocol:'https:',pathname:'/'+file,search:'',get hash(){return steps.at(-1);},set hash(value){const next=value&&!value.startsWith('#')?'#'+value:value;if(next!==steps.at(-1)){steps.push(next);emit('hashchange');}},get href(){return 'https://example.test/'+file+steps.at(-1);}}};
  s.window=s;s.self=s;vm.createContext(s);
  for(const source of scriptsOf(file)){s.document.currentScript={src:'https://example.test/'+source,onload(){}};vm.runInContext(read(source),s,{filename:source});if(source==='biz/src/runtime.js')s.AINOW.loadScript=async name=>{const key=name.replace(/\.js$/,'');if(!s.AINOW[key])vm.runInContext(read('biz/'+name),s,{filename:name});return s.AINOW[key];};if(source==='assets/ui.js')s.AINOWUi={...s.AINOWUi,hold:()=>()=>{},popover:()=>()=>{},popovers:()=>()=>{}};}
  const settle=async()=>{for(let i=0;i<60;i++){if(!tree||isDirty())tree=render(element);await new Promise(setImmediate);if(!isDirty()&&i>3)return;}throw Error('The page did not settle');};
  await settle();
  const page={s,values,copied,windows,steps,settle,emit,
    nodes:()=>all(tree),text:()=>words(tree),
    find:test=>all(tree).filter(test),
    cards:()=>all(tree).filter(node=>node.type==='article').map(card=>({title:words(all(card).find(node=>node.type==='h3'||node.type==='h2')),facts:all(card).filter(node=>node.props.className==='ainow-template-facts').flatMap(node=>node.children.map(words)),nodes:all(card)})),
    dialog:()=>all(tree).find(node=>node.props.role==='dialog'),headings:()=>heading,tops:()=>top,
    async act(name,value,where=all(tree)){const found=where.find(node=>node.props['data-ui-action']===name&&(value===undefined||String(node.props['data-ui-value'])===value));assert.ok(found,'no control: '+name+' '+(value??''));await found.props.onClick({preventDefault(){},stopPropagation(){}});await settle();},
    async button(label,where=all(tree)){const found=where.find(node=>node.type==='button'&&(words(node).trim().startsWith(label)||node.props['aria-label']===label));assert.ok(found,'no button: '+label);await found.props.onClick({preventDefault(){},stopPropagation(){}});await settle();},
    async search(value){all(tree).find(node=>node.type==='input'&&node.props.type==='search').props.onChange({target:{value}});await settle();},
    async type(value){all(page.dialog()).find(node=>node.type==='textarea').props.onChange({target:{value}});await settle();},
    async go(next){s.location.hash=next;await settle();}
  };
  return page;
}

module.exports={open,all,words,read,root};
