(function () {
  'use strict';
  const names={biz:'business',dev:'development'};
  const copy={
    en:{
      parts:{favPrompts:'saved prompts',favAgents:'saved agents',favPlaybooks:'saved situations',ainow_builder_state:'Builder draft',ainow_scratchpad:'notes',ainow_recent_items:'recently opened items',saved:'saved items',drafts:'drafts',notes:'notes',read:'reading progress',results:'results of practice checks',all:'all your saved work'},
      save:'Save a copy',
      open:'Open a saved copy',
      done:'The copy is in your downloads: {file}.',
      unreadable:'These parts could not be read: {parts}. The copy keeps them as they are, but they cannot be opened here.',
      large:'The copy is larger than 2 MB, so it cannot be opened here. Shorten long notes or drafts, then save a copy again.',
      checking:'Checking the file…',
      question:'Replace your work in {workspace} with this copy?',
      replaced:'This is replaced: {parts}.',
      unchanged:'Everything else stays as it is, including language, appearance and your work in other workspaces.',
      safety:'Before that, a copy of your present work in {workspace} is saved to your downloads.',
      restored:'Your saved copy is open in {workspace}.',
      earlier:'The work that was there before is in your downloads: {file}.',
      skipped:'Items left out because this version of {workspace} does not have them: {count}.',
      omitted:'These parts of the file cannot be read and are left out: {parts}.',
      tooLarge:'This file is larger than 2 MB and cannot be opened. Nothing was changed.',
      invalid:'This is not a saved copy from {workspace}, or the file is damaged. Nothing was changed.',
      workspace:'This copy is from {workspace}. Open it with the button in the {workspace} row on this page. Nothing was changed.',
      library:'The {workspace} library did not load, so the file could not be checked. Reload the page and try again. Nothing was changed.',
      storage:'This browser does not allow access to your saved work. Nothing was changed.',
      failed:'The copy could not be stored in this browser. Your earlier work is unchanged.'
    },
    mk:{
      parts:{favPrompts:'зачувани промптови',favAgents:'зачувани агенти',favPlaybooks:'зачувани ситуации',ainow_builder_state:'нацрт од Создавачот',ainow_scratchpad:'белешки',ainow_recent_items:'неодамна отворени записи',saved:'зачувани записи',drafts:'нацрти',notes:'белешки',read:'напредок во читањето',results:'резултати од практичните проверки',all:'целата ваша зачувана работа'},
      save:'Зачувај копија',
      open:'Отвори зачувана копија',
      done:'Копијата е во вашите преземања: {file}.',
      unreadable:'Овие делови не можеа да се прочитаат: {parts}. Во копијата остануваат такви какви што се, но не можат да се отворат тука.',
      large:'Копијата е поголема од 2 MB, па не може да се отвори тука. Скратете ги долгите белешки или нацрти и зачувајте копија повторно.',
      checking:'Датотеката се проверува…',
      question:'Да се замени вашата работа во {workspace} со оваа копија?',
      replaced:'Се заменува: {parts}.',
      unchanged:'Сѐ друго останува исто, вклучувајќи ги јазикот, изгледот и вашата работа во другите простори.',
      safety:'Пред тоа, во преземањата се зачувува копија од вашата сегашна работа во {workspace}.',
      restored:'Вашата зачувана копија е отворена во {workspace}.',
      earlier:'Работата што беше таму претходно е во преземањата: {file}.',
      skipped:'Изоставени записи што ги нема во оваа верзија на {workspace}: {count}.',
      omitted:'Овие делови од датотеката не можат да се прочитаат и се изоставени: {parts}.',
      tooLarge:'Оваа датотека е поголема од 2 MB и не може да се отвори. Ништо не е променето.',
      invalid:'Ова не е зачувана копија од {workspace} или датотеката е оштетена. Ништо не е променето.',
      workspace:'Оваа копија е од {workspace}. Отворете ја со копчето во редот {workspace} на оваа страница. Ништо не е променето.',
      library:'Библиотеката на {workspace} не се вчита, па датотеката не можеше да се провери. Вчитајте ја страницата повторно и обидете се пак. Ништо не е променето.',
      storage:'Овој прелистувач не дозволува пристап до вашата зачувана работа. Ништо не е променето.',
      failed:'Копијата не можеше да се зачува во овој прелистувач. Вашата претходна работа е непроменета.'
    },
    sq:{
      parts:{favPrompts:'promptet e ruajtura',favAgents:'agjentët e ruajtur',favPlaybooks:'situatat e ruajtura',ainow_builder_state:'drafti i Ndërtuesit',ainow_scratchpad:'shënimet',ainow_recent_items:'elementet e hapura së fundi',saved:'elementet e ruajtura',drafts:'draftet',notes:'shënimet',read:'ecuria e leximit',results:'rezultatet e kontrolleve praktike',all:'e gjithë puna juaj e ruajtur'},
      save:'Ruaj një kopje',
      open:'Hap një kopje të ruajtur',
      done:'Kopja është te shkarkimet tuaja: {file}.',
      unreadable:'Këto pjesë nuk mund të lexoheshin: {parts}. Kopja i mban ashtu siç janë, por ato nuk mund të hapen këtu.',
      large:'Kopja është më e madhe se 2 MB, prandaj nuk mund të hapet këtu. Shkurtoni shënimet ose draftet e gjata, pastaj ruani përsëri një kopje.',
      checking:'Skedari po kontrollohet…',
      question:'Të zëvendësohet puna juaj në hapësirën {workspace} me këtë kopje?',
      replaced:'Zëvendësohen: {parts}.',
      unchanged:'Gjithçka tjetër mbetet siç është, edhe gjuha, pamja dhe puna juaj në hapësirat e tjera.',
      safety:'Para kësaj, te shkarkimet ruhet një kopje e punës suaj të tanishme në hapësirën {workspace}.',
      restored:'Kopja juaj e ruajtur është hapur në hapësirën {workspace}.',
      earlier:'Puna që ishte atje më parë është te shkarkimet: {file}.',
      skipped:'Elemente të lëna jashtë sepse nuk gjenden në këtë version të hapësirës {workspace}: {count}.',
      omitted:'Këto pjesë të skedarit nuk mund të lexohen dhe lihen jashtë: {parts}.',
      tooLarge:'Ky skedar është më i madh se 2 MB dhe nuk mund të hapet. Asgjë nuk ndryshoi.',
      invalid:'Kjo nuk është kopje e ruajtur nga hapësira {workspace}, ose skedari është i dëmtuar. Asgjë nuk ndryshoi.',
      workspace:'Kjo kopje është nga hapësira {workspace}. Hapeni me butonin te rreshti {workspace} në këtë faqe. Asgjë nuk ndryshoi.',
      library:'Biblioteka e hapësirës {workspace} nuk u ngarkua, prandaj skedari nuk mund të kontrollohej. Ringarkoni faqen dhe provoni përsëri. Asgjë nuk ndryshoi.',
      storage:'Ky shfletues nuk lejon qasje te puna juaj e ruajtur. Asgjë nuk ndryshoi.',
      failed:'Kopja nuk mund të ruhej në këtë shfletues. Puna juaj e mëparshme nuk ka ndryshuar.'
    }
  };
  const limit=2*1024*1024;
  const today=()=>{const now=new Date();return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(part=>String(part).padStart(2,'0')).join('-');};
  window.AINOWBackupControls = function ({lang, workspace, description, read, validate, restore, filename, onStart}) {
    const {useState,useRef}=React, html=htm.bind(React.createElement), P=AINOWPlatform;
    const [message,setMessage]=useState({text:'',kind:''}), picker=useRef(null), words=copy[lang]||copy.en, name=id=>P.text(lang,names[id]);
    const say=(key,values)=>words[key].replace(/\{(\w+)\}/g,(_,part)=>({workspace:name(workspace),...values})[part]);
    const list=parts=>({parts:parts.map(part=>words.parts[part]).join(', ')});
    const show=(lines,kind)=>setMessage({text:lines.filter(Boolean).join(' '),kind});
    const begin=()=>{show([],'');if(onStart)onStart();};
    const collect=()=>{
      const {file,unreadable,empty}=read(),blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'});
      return {blob,empty,problems:[unreadable.length&&say('unreadable',list(unreadable)),blob.size>limit&&say('large')].filter(Boolean)};
    };
    const save=blob=>{
      const url=URL.createObjectURL(blob), link=document.createElement('a'), file=filename+'-'+today()+'.json';
      link.href=url;link.download=file;
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),0);
      return file;
    };
    const exportBackup=()=>{
      begin();
      try {const current=collect();show([say('done',{file:save(current.blob)}),...current.problems],current.problems.length?'error':'done');}
      catch (_) {show([say('storage')],'error');}
    };
    const importBackup=async event=>{
      const input=event.target,incoming=input.files?.[0];if(!incoming)return;
      begin();
      if(incoming.size>limit){input.value='';show([say('tooLarge')],'error');return;}
      let checked,current;
      try {show([say('checking')],'busy');checked=await validate(JSON.parse(await incoming.text()));}
      catch (error) {
        const other=name(workspace==='biz'?'dev':'biz');
        show([error.code==='workspace'?say('workspace',{workspace:other}):say(error.code==='library'?'library':'invalid')],'error');return;
      } finally {input.value='';}
      try {current=collect();} catch (_) {show([say('storage')],'error');return;}
      const notes=[checked.unreadable.length&&say('omitted',list(checked.unreadable)),checked.skipped&&say('skipped',{count:checked.skipped})];
      const question=[say('question'),say('replaced',list(checked.replaces)),...notes,say('unchanged'),!current.empty&&[say('safety'),...current.problems].join(' ')];
      if(!window.confirm(question.filter(Boolean).join('\n\n'))){show([],'');return;}
      const earlier=!current.empty&&say('earlier',{file:save(current.blob)});
      try {restore(checked.value);} catch (_) {show([say('failed'),earlier],'error');return;}
      show([say('restored'),...notes,earlier],'done');
    };
    const button=(kind,label,onClick)=>html`<button type="button" className=${'ainow-button'+kind} onClick=${onClick}>${words[label]}<span className="ainow-visually-hidden">: ${name(workspace)}</span></button>`;
    return html`<div className="settings-row"><div><h3>${name(workspace)}</h3><p>${description}</p></div>
      <div className="ainow-actions">${button('','save',exportBackup)}${button(' is-secondary','open',()=>picker.current.click())}<input ref=${picker} type="file" accept=".json,application/json" hidden onChange=${importBackup}/></div>
      <p className=${'settings-status'+(message.kind==='error'?' is-error':'')} role="status">${message.text&&html`<span className="ainow-ui-icon" dangerouslySetInnerHTML=${{__html:P.icon(message.kind==='done'?'Check':'Info')}}/><span>${message.text}</span>`}</p></div>`;
  };
})();
