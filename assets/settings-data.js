
(function () {
  'use strict';
  function removeKeys(storage,keys) {
    const before=keys.map(key=>[key,storage.getItem(key)]);
    try { keys.forEach(key=>storage.removeItem(key)); }
    catch(error) { before.forEach(([key,value])=>{try{if(value!==null)storage.setItem(key,value);}catch(_) {}});throw error; }
  }
  const fail=code=>Object.assign(new Error(code),{code});
  const owner=raw=>raw?.format==='ainow-dev-web'?'dev':['favPrompts','ainow_scratchpad','ainow_builder_state'].some(key=>Object.hasOwn(Object(raw),key))?'biz':'';
  function business(storage,utils) {
    return {
      read:()=>{
        const file=Object.fromEntries([...utils.BUSINESS_DATA_KEYS,...utils.BUSINESS_PREFERENCE_KEYS].map(key=>[key,storage.getItem(key)]).filter(([,value])=>value!==null)),stored=utils.BUSINESS_WORK_KEYS.filter(key=>Object.hasOwn(file,key));
        const unreadable=stored.filter(key=>!utils.isBusinessValue(key,file[key])),empty=stored.every(key=>['','[]'].includes(file[key]));
        return {file:{favPrompts:'[]',...file},unreadable,empty};
      },
      validate:raw=>{
        if(owner(raw)==='dev')throw fail('workspace');
        const data=utils.parseBusinessBackup(JSON.stringify(raw)),replaces=utils.BUSINESS_WORK_KEYS.filter(key=>Object.hasOwn(data,key));
        if(!replaces.length)throw Error('No Business work');
        return {value:Object.fromEntries(replaces.map(key=>[key,data[key]])),replaces,unreadable:utils.BUSINESS_WORK_KEYS.filter(key=>Object.hasOwn(raw,key)&&!replaces.includes(key)),skipped:0};
      },
      restore:value=>utils.restoreBusinessBackup(storage,value),
      reset:()=>{removeKeys(storage,utils.BUSINESS_DATA_KEYS);try{sessionStorage.removeItem('ainow_situation_answers');}catch(_){}}
    };
  }
  function development(storage,core,library) {
    return {
      read:()=>{
        const value=storage.getItem(core.key);let state=value===null?core.emptyState():value,unreadable=[];
        if(value!==null)try{state=JSON.parse(value);core.importState(state,[],[],[]);}catch(_){unreadable=['all'];}
        return {file:{format:'ainow-dev-web',version:1,state},unreadable,empty:value===null};
      },
      validate:async raw=>{
        if(owner(raw)==='biz')throw fail('workspace');
        if(raw?.format!=='ainow-dev-web'||raw.version!==1)throw Error('Different format');
        core.importState(raw.state,[],[],[]);
        const data=await library(),{state,skipped}=core.importState(raw.state,data.library.items,data.goals,data.checks);
        return {value:state,replaces:['saved','drafts','notes','read','results'],unreadable:[],skipped};
      },
      restore:value=>storage.setItem(core.key,JSON.stringify(value)),
      reset:()=>removeKeys(storage,[core.key])
    };
  }
  let pending=null;
  function loadLibrary() {
    if(window.AINOW_DEV_DATA)return Promise.resolve(window.AINOW_DEV_DATA);
    if(!pending)pending=new Promise((resolve,reject)=>{
      const script=document.createElement('script'),failed=()=>{pending=null;script.remove();reject(fail('library'));};
      script.src='dev/data/catalog.js?v=964';
      script.onload=()=>window.AINOW_DEV_DATA?resolve(window.AINOW_DEV_DATA):failed();
      script.onerror=failed;
      document.head.append(script);
    });
    return pending;
  }
  window.AINOWSettingsData=Object.freeze({business,development,loadLibrary});
})();
