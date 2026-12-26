const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const nodes=value=>Array.isArray(value)?value.flatMap(nodes):value&&typeof value==='object'?[value,...nodes(value.children||[])]:[];
const text=value=>Array.isArray(value)?value.map(text).join(''):value&&typeof value==='object'?text(value.children||[]):typeof value==='string'?value:'';

function settings({lang='en',refuse=false}={}){
  const values=new Map(),slots=[],shown={dataset:{},classList:{toggle:(name,on)=>{shown[name]=on;}}};let current=lang,cursor=0,mounted,follow;
  const slot=initial=>{const index=cursor++;if(!(index in slots))slots[index]=typeof initial==='function'?initial():initial;return index;};
  const s={URL,URLSearchParams,Intl,history:{},addEventListener(){},removeEventListener(){},
    localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>{if(refuse)throw Error('Quota');values.set(key,value);}},
    location:{protocol:'file:',pathname:'/D:/AINOW/settings.html',hash:'',search:''},
    document:{currentScript:{src:'file:///D:/AINOW/assets/platform.js'},title:'',body:{dataset:{platformPage:'settings'}},documentElement:shown,getElementById:()=>null,querySelector:()=>null},
    React:{Fragment:'fragment',createElement:(type,props,...children)=>({type,props:props||{},children}),useEffect:(run,deps)=>{const last=slots[slot(()=>({}))];if(last.deps&&deps.every((value,index)=>value===last.deps[index]))return;last.deps=deps;run();},
      useRef:initial=>slots[slot(()=>({current:initial}))],useState:initial=>{const index=slot(initial);return [slots[index],next=>{slots[index]=typeof next==='function'?next(slots[index]):next;}];}},
    ReactDOMClient:{createRoot:()=>({render:node=>{mounted=node;}})},
    AINOW:{'src/components/layout/Header':{Header:'header'},'src/components/layout/Sidebar':{SidebarWrapper:'sidebar'},'src/components/layout/Footer':{Footer:'footer'},
      'src/hooks':{useStorageSync:(_,run)=>{follow=run;},useLanguage:()=>({lang:current,t:key=>key,setLang:value=>{if(refuse)return false;current=value;return true;}})}},
    AINOWBackupControls:'backup'};
  s.window=s;s.self=s;vm.createContext(s);
  for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js','assets/platform-settings.js','assets/platform-pages.js'])vm.runInContext(read(file),s,{filename:file});
  const expand=node=>Array.isArray(node)?node.map(expand):!node||typeof node!=='object'?node:typeof node.type==='function'?expand(node.type({...node.props,children:node.children})):{...node,children:expand(node.children)};
  const view=()=>{
    cursor=0;const all=nodes(expand(mounted)),[language,appearance]=all.filter(node=>node.props.role==='group').map(group=>group.children),header=all.find(node=>node.type==='header'&&node.props.onThemeToggle).props;
    const pressed=buttons=>buttons.findIndex(button=>button.props['aria-pressed']);
    return {language,appearance,header,chosen:[languages[pressed(language)],['light','dark'][pressed(appearance)]],message:all.find(node=>node.props.role==='status'&&text(node))};
  };
  return {view,values,shown,follow:changes=>follow(changes)};
}

test('Settings uses a choice at once and says whether the browser kept it',()=>{
  for(const lang of languages)for(const refuse of [false,true]){
    const h=settings({lang,refuse}),next=languages[(languages.indexOf(lang)+1)%3];assert.equal(h.view().message,undefined);
    h.view().appearance[1].props.onClick({});assert.deepEqual(h.view().chosen,[lang,'dark']);assert.equal(h.shown.dark,true);
    assert.equal(h.view().message.props.className.includes('is-error'),refuse);assert.deepEqual([...h.values.values()],refuse?[]:['dark','dark']);
    h.view().language[languages.indexOf(next)].props.onClick({});assert.deepEqual(h.view().chosen,[refuse?lang:next,'dark']);assert.equal(h.view().message.props.className.includes('is-error'),refuse);
  }
});
test('the header buttons and Settings always show the same language and appearance',()=>{
  const h=settings();
  h.view().header.onThemeToggle();assert.deepEqual(h.view().chosen,['en','dark']);assert.equal(h.view().header.currentTheme,'dark');
  h.view().header.languageControl.setLang('sq');assert.deepEqual(h.view().chosen,['sq','dark']);assert.equal(h.shown.lang,'sq');
  h.view().appearance[0].props.onClick({});assert.equal(h.view().header.currentTheme,'light');assert.equal(h.shown.dark,false);
});
test('Settings follows a choice made in another window',()=>{
  const h=settings();h.view();
  h.follow({'ainow-theme':'dark',theme:'light'});assert.deepEqual(h.view().chosen,['en','dark']);
  h.follow({'ainow-theme':null,theme:null});assert.deepEqual(h.view().chosen,['en','light']);
});
