(function () {
'use strict';
window.AINOW=window.AINOW||{};
const {useState,useEffect,useMemo,useRef}=React;
const {Header,Footer,SidebarWrapper,useLanguage,useToast,Toast,useGlobalShortcuts,Scratchpad,useStorageSync,useTheme}=AINOW['src/components'];
const {copyTextToClipboard}=AINOW['src/utils'],core=AINOW['src/builder-core'];
const html=htm.bind(React.createElement),storageKey='ainow_builder_state',visitKey='ainow_builder_step';
const stepFields=[['task','output_format'],['tone','focus'],['context','input_format','examples'],['name','role','domain','expertise','methodology','capabilities'],[]];
const longFields={task:4,output_format:2,context:4,input_format:2,examples:4,methodology:3,capabilities:3};
const last=stepFields.length-1;

const storedStep=()=>{try{const step=Number(sessionStorage.getItem(visitKey));return stepFields[step]?step:0;}catch(_){return 0;}};
const readDraft=saved=>{
  if(!saved)return null;
  const raw=JSON.parse(saved);
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid saved draft');
  return raw;
};
const openDraft=()=>{
  let saved;
  try{saved=localStorage.getItem(storageKey);}catch(_){return {state:core.restore(),status:'unsaved'};}
  try{return {saved,state:core.restore(readDraft(saved)),status:'saved'};}catch(_){return {saved,state:core.restore(),status:'unreadable'};}
};
const downloadFile=(content,type,filename)=>{
  const url=URL.createObjectURL(new Blob([content],{type})),link=document.createElement('a');
  link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};

function BuilderApp(){
  const {t,lang,isReady}=useLanguage(),{toast,showToast}=useToast(),words=core.ui(lang),ui=AINOWUi.create(React.createElement,lang);
  const [opened]=useState(openDraft),[state,setState]=useState(opened.state),[saveStatus,setSaveStatus]=useState(opened.status);
  const [step,setStep]=useState(storedStep),[seen,setSeen]=useState(()=>new Set([0,step])),[notice,setNotice]=useState(null),[cutField,setCutField]=useState(null);
  const [isSidebarOpen,setIsSidebarOpen]=useState(false),[scratch,setScratch]=useState(false),[theme,toggleTheme]=useTheme(()=>{});
  const edited=useRef(false),blocked=useRef(opened.status==='unreadable'),storedDraft=useRef(opened.saved),before=useRef(null),heading=useRef(null),fileInput=useRef(null);
  const finalText=useMemo(()=>core.prompt(state,lang),[state,lang]),empty=core.isEmpty(state);

  useStorageSync([storageKey],values=>{
    if(values[storageKey]===storedDraft.current)return;
    storedDraft.current=values[storageKey];
    try{
      const raw=readDraft(values[storageKey]);
      edited.current=false;blocked.current=false;setState(core.restore(raw));setSaveStatus('saved');setNotice(null);setCutField(null);
    }catch(_){blocked.current=true;setSaveStatus('unreadable');}
  });
  useEffect(()=>{
    if(!edited.current)return;
    if(blocked.current){setSaveStatus('unreadable');return;}
    try{const raw=JSON.stringify(state);localStorage.setItem(storageKey,raw);storedDraft.current=raw;setSaveStatus('saved');}catch(_){setSaveStatus('unsaved');}
  },[state]);
  useEffect(()=>{heading.current?.focus({preventScroll:true});try{sessionStorage.setItem(visitKey,String(step));}catch(_){}},[step]);
  useEffect(()=>{document.documentElement.lang=lang||'en';document.title=words.title+' | AINOW Business';},[lang]);
  useGlobalShortcuts({onScratchpad:()=>setScratch(true),onEscape:()=>{setIsSidebarOpen(false);setScratch(false);}});

  const update=(key,value)=>{edited.current=true;setNotice(null);setState(previous=>({...previous,[key]:value}));};
  const type=(value,key)=>{const text=core.clip(value,state[key]);setCutField(text===value?null:key);update(key,text);};
  const go=next=>{const index=Math.max(0,Math.min(last,next));setStep(index);setSeen(previous=>new Set([...previous,index]));document.getElementById('builder-top')?.scrollIntoView({block:'start',behavior:'auto'});};
  const copy=async()=>{const done=await copyTextToClipboard(finalText);showToast(done?t('common.copied_success'):AINOWPromptActions.ui(lang).copyFailed);return done;};
  const openApp=id=>{copy();window.open(AINOWPromptActions.tools.find(app=>app.id===id).url,'_blank','noopener');};
  const replace=(next,text)=>{before.current={state,raw:storedDraft.current,blocked:blocked.current};blocked.current=false;edited.current=true;setCutField(null);setState(next);setNotice({text,undo:true});};
  const reset=()=>{if(window.confirm(words.startOverQuestion)){replace(core.restore(),words.cleared);setSeen(new Set([0]));go(0);}};
  const undo=()=>{
    const {state:previous,raw,blocked:unreadable}=before.current;
    if(unreadable&&typeof raw==='string')try{localStorage.setItem(storageKey,raw);storedDraft.current=raw;}catch(_){}
    blocked.current=unreadable;edited.current=true;setState(previous);setNotice({text:words.undone});heading.current?.focus({preventScroll:true});
  };
  const fileName=ending=>((state.name.match(/[\p{L}\p{N}_]+/gu)||[words.fileName]).join('-').slice(0,80))+ending;
  const saveCopy=()=>{downloadFile(JSON.stringify(state,null,2),'application/json',fileName('-settings.json'));setNotice({text:words.copySaved});};
  const saveText=()=>{downloadFile(finalText,'text/plain;charset=utf-8',fileName('.txt'));setNotice({text:words.textSaved});};
  const openCopy=async event=>{
    const input=event.target,file=input.files[0];
    if(!file)return;
    try{if(file.size>5*1024*1024)throw new Error('Too large');replace(core.open(await file.text()),words.opened);}
    catch(_){setNotice({text:words.wrongFile,problem:true});}
    input.value='';
  };
  if(!isReady)return null;

  const field=key=>html`<${React.Fragment} key=${key}>${ui.input({id:'builder-'+key,name:key,label:words.labels[key],hint:words.hints[key],error:cutField===key?words.cut:null,value:state[key],rows:longFields[key],placeholder:words.placeholders[key],onChange:type})}</${React.Fragment}>`;
  const group=(id,label,choices)=>html`<div className="builder-group"><h3 id=${id}>${label}</h3>${ui.choices({labelledBy:id,...choices})}</div>`;
  const wishes=()=>group('builder-wishes',words.wishesLabel,{multiple:true,compact:true,options:Object.entries(core.wishes).map(([id,name])=>({id,label:words.wishes[name]})),chosen:state.constraints,onChoose:id=>update('constraints',state.constraints.includes(id)?state.constraints.filter(value=>value!==id):[...state.constraints,id])});
  const approaches=()=>group('builder-approaches',words.approachLabel,{options:core.frameworks.map(id=>({id,...words.approaches[id]})),chosen:state.framework,onChoose:id=>update('framework',id)});
  const missing=[!state.task.trim()&&[words.taskMissing,0],state.framework==='fewshot'&&!state.examples.trim()&&[words.exampleMissing,2]].filter(Boolean);
  const body=step===last
    ?html`<div className="builder-use">${missing.map(([text,target])=>html`<${React.Fragment} key=${target}>${ui.notice({text,action:{label:words.goToStep.replace('{n}',target+1),onSelect:()=>go(target)}})}</${React.Fragment}>`)}${ui.steps({items:words.useSteps.map(text=>({text}))})}</div>`
    :html`<div className=${'builder-fields'+(step===3||step===1?' has-pairs':'')}>${stepFields[step].map(field)}${step===1&&html`${wishes()}${approaches()}`}</div>`;
  const form=html`<${React.Fragment} key=${'form-'+step}>${ui.question({title:words.headings[step],note:words.notes[step],body,headingRef:heading,actions:[
    step<last&&{label:words.next,onSelect:()=>go(step+1)},
    step>0&&{label:words.back,kind:'secondary',icon:'ChevronLeft',onSelect:()=>go(step-1)}
  ].filter(Boolean)})}</${React.Fragment}>`;
  const paper=html`<${React.Fragment} key="paper">${ui.paper(empty?{title:words.preview,empty:words.empty}:{title:words.preview,body:AINOWPromptText.render(finalText),openIn:step===last,onApp:openApp,status:saveStatus==='saved'?words.savedHere:null,note:step===last?AINOWPromptActions.ui(lang).hint:null,actions:[{label:words.copy,icon:'Copy',kind:step===last?'primary':'secondary',onSelect:copy}]})}</${React.Fragment}>`;
  return html`<div className="ainow-app"><${Header} activePage="builder" currentTheme=${theme} onThemeToggle=${toggleTheme} onMenuClick=${()=>setIsSidebarOpen(true)} onScratchpad=${()=>setScratch(true)}/><div className="ainow-app-body"><${SidebarWrapper} onNotes=${()=>setScratch(true)} isOpen=${isSidebarOpen} onClose=${()=>setIsSidebarOpen(false)}></${SidebarWrapper}>
    <main className="ainow-main builder" id="builder-top">${ui.heading({title:words.title,intro:words.intro})}
      ${saveStatus!=='saved'&&ui.notice({tone:'problem',text:words[saveStatus]})}
      <div role="status">${notice&&!notice.problem&&ui.notice({text:notice.text,action:notice.undo?{label:words.undo,onSelect:undo}:null})}</div>
      ${notice?.problem&&ui.notice({tone:'problem',text:notice.text})}
      ${ui.stepper({names:words.steps,current:step,seen,onGo:go})}
      <div className=${'ainow-studio'+(step===last?' builder-finish':'')}>${step===last?[paper,form]:[form,paper]}</div>
      <section className="builder-keep" aria-labelledby="builder-keep-title"><div><h2 id="builder-keep-title">${words.keepTitle}</h2><p>${words.keepText}</p></div>${ui.actions({items:[
        !empty&&{label:words.saveCopy,icon:'Download',kind:'secondary',onSelect:saveCopy},
        {label:words.openCopy,icon:'Upload',kind:'secondary',onSelect:()=>fileInput.current?.click()},
        !empty&&{label:words.saveText,icon:'FileText',kind:'secondary',onSelect:saveText},
        (!empty||saveStatus==='unreadable')&&{label:words.startOver,icon:'RotateCcw',kind:'secondary',onSelect:reset}
      ].filter(Boolean)})}<input ref=${fileInput} className="ainow-visually-hidden" type="file" accept="application/json,.json" tabIndex="-1" aria-hidden="true" onChange=${openCopy}/></section>
    </main></div><${Toast} toast=${toast}/><${Scratchpad} isOpen=${scratch} onClose=${()=>setScratch(false)}/><${Footer}/></div>`;
}
ReactDOMClient.createRoot(document.getElementById('root')).render(html`<${BuilderApp}/>`);
})();
