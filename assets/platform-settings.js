(function () {
  'use strict';
  const {useState}=React,html=htm.bind(React.createElement),P=AINOWPlatform;
  const copy={
    en:{intro:'Language, appearance and a copy of your work.',back:'Back to {workspace}',everywhere:'For the whole app',language:'Language',languageHint:'The app also opens in this language next time. Some texts from other sources stay in their original language.',appearance:'Appearance',appearanceHint:'A light or a dark background.',light:'Light',dark:'Dark',saved:'Saved in this browser.',copies:'A copy of your work',copiesHint:'Your work stays only in this browser. Save a copy so that you do not lose it, or open the copy on another computer and continue there. You see what is replaced before anything changes.',copiesNote:'Education is not listed because it keeps no notes, saved items or drafts. A copy is a file that stays with you: AINOW does not send it anywhere.',bizWork:'Your saved prompts, agents and situations, your Builder draft and your notes.',devWork:'Your saved items, drafts, notes, reading progress and the results of your practice checks.',clearing:'Delete your work',clearingHint:'Your work is deleted from this device and you can get it back only from a saved copy. Save a copy first. Language, appearance and your work in the other workspace stay as they are.',bizClear:'Deletes your saved prompts, agents and situations, your Builder draft and your notes.',devClear:'Deletes your saved items, drafts, notes, reading progress and the results of your practice checks.',clear:'Delete your work in {workspace}',clearQuestion:'Delete your work in {workspace} from this browser? You can get it back only from a saved copy. Everything else stays.',cleared:'Your work in {workspace} was deleted from this browser.',clearFailed:'Your work in {workspace} could not be deleted. Nothing was changed.'},
    mk:{intro:'Јазик, изглед и копија од вашата работа.',back:'Назад во {workspace}',everywhere:'За целата апликација',language:'Јазик',languageHint:'Апликацијата и следниот пат се отвора на овој јазик. Некои текстови од други извори остануваат на изворниот јазик.',appearance:'Изглед',appearanceHint:'Светла или темна позадина.',light:'Светол',dark:'Темен',saved:'Зачувано во овој прелистувач.',copies:'Копија од вашата работа',copiesHint:'Вашата работа останува само во овој прелистувач. Зачувајте копија за да не ја изгубите или отворете ја копијата на друг компјутер и продолжете таму. Пред да се промени нешто, гледате што ќе се замени.',copiesNote:'Образование го нема на списокот бидејќи во него не се чуваат белешки, зачувани записи или нацрти. Копијата е датотека што останува кај вас: AINOW не ја испраќа никаде.',bizWork:'Вашите зачувани промптови, агенти и ситуации, нацртот од Создавачот и белешките.',devWork:'Вашите зачувани записи, нацрти, белешки, напредокот во читањето и резултатите од практичните проверки.',clearing:'Бришење на вашата работа',clearingHint:'Вашата работа се брише од овој уред и може да ја вратите само од зачувана копија. Затоа прво зачувајте копија. Јазикот, изгледот и работата во другиот простор остануваат исти.',bizClear:'Ги брише вашите зачувани промптови, агенти и ситуации, нацртот од Создавачот и белешките.',devClear:'Ги брише вашите зачувани записи, нацрти, белешки, напредокот во читањето и резултатите од практичните проверки.',clear:'Избриши ја работата во {workspace}',clearQuestion:'Да се избрише вашата работа во {workspace} од овој прелистувач? Ќе можете да ја вратите само од зачувана копија. Сѐ друго останува.',cleared:'Вашата работа во {workspace} е избришана од овој прелистувач.',clearFailed:'Вашата работа во {workspace} не можеше да се избрише. Ништо не е променето.'},
    sq:{intro:'Gjuha, pamja dhe një kopje e punës suaj.',back:'Kthehu te {workspace}',everywhere:'Për të gjithë aplikacionin',language:'Gjuha',languageHint:'Edhe herën tjetër aplikacioni hapet në këtë gjuhë. Disa tekste nga burime të tjera mbeten në gjuhën e tyre origjinale.',appearance:'Pamja',appearanceHint:'Sfond i çelët ose i errët.',light:'E çelët',dark:'E errët',saved:'U ruajt në këtë shfletues.',copies:'Një kopje e punës suaj',copiesHint:'Puna juaj mbetet vetëm në këtë shfletues. Ruani një kopje që të mos e humbni, ose hapeni kopjen në një kompjuter tjetër dhe vazhdoni atje. Para se të ndryshojë diçka, shihni çfarë do të zëvendësohet.',copiesNote:'Arsimi nuk është në listë, sepse nuk mban shënime, elemente të ruajtura ose drafte. Kopja është një skedar që mbetet te ju: AINOW nuk e dërgon askund.',bizWork:'Promptet, agjentët dhe situatat tuaja të ruajtura, drafti i Ndërtuesit dhe shënimet.',devWork:'Elementet tuaja të ruajtura, draftet, shënimet, ecuria e leximit dhe rezultatet e kontrolleve praktike.',clearing:'Fshirja e punës suaj',clearingHint:'Puna juaj fshihet nga kjo pajisje dhe mund ta riktheni vetëm nga një kopje e ruajtur. Prandaj ruani së pari një kopje. Gjuha, pamja dhe puna në hapësirën tjetër mbeten siç janë.',bizClear:'Fshin promptet, agjentët dhe situatat tuaja të ruajtura, draftin e Ndërtuesit dhe shënimet.',devClear:'Fshin elementet tuaja të ruajtura, draftet, shënimet, ecurinë e leximit dhe rezultatet e kontrolleve praktike.',clear:'Fshi punën në hapësirën {workspace}',clearQuestion:'Të fshihet puna juaj në hapësirën {workspace} nga ky shfletues? Mund ta riktheni vetëm nga një kopje e ruajtur. Gjithçka tjetër mbetet.',cleared:'Puna juaj në hapësirën {workspace} u fshi nga ky shfletues.',clearFailed:'Puna juaj në hapësirën {workspace} nuk mund të fshihej. Asgjë nuk ndryshoi.'}
  };
  const mark=(ui,problem)=>ui.icon(problem?'Info':'Check');
  const names={edu:'education',biz:'business',dev:'development'};
  const work={
    biz:{file:'ainow-business-backup',data:()=>AINOWSettingsData.business(localStorage,AINOW['src/utils'])},
    dev:{file:'ainow-dev-backup',data:()=>AINOWSettingsData.development(localStorage,AINOWDevCore,AINOWSettingsData.loadLibrary)}
  };
  const cameFrom=()=>{const value=new URLSearchParams(location.search).get('workspace');return Object.hasOwn(names,value)?value:'';};

  window.AINOWSettings=function({lang,setLang,theme,setTheme,outcome}){
    const text=copy[lang]||copy.en,ui=AINOWUi.create(React.createElement,lang),from=cameFrom();
    const [attempt,setAttempt]=useState(0),[result,setResult]=useState({});
    const named=(key,workspace)=>text[key].replace('{workspace}',P.text(lang,names[workspace]));
    const forget=()=>setResult({});
    const clear=workspace=>{
      forget();setAttempt(attempt+1);
      if(!confirm(named('clearQuestion',workspace)))return;
      try{work[workspace].data().reset();setResult({[workspace]:'cleared'});}catch(_){setResult({[workspace]:'clearFailed'});}
    };
    const status=(message,problem)=>html`<p className=${'settings-status'+(problem?' is-error':'')} role="status">${message&&html`${mark(ui,problem)}<span>${message}</span>`}</p>`;
    const row=({id,title,body,control,message=''})=>html`<div className="settings-row" key=${id}><div><h3>${title}</h3><p>${body}</p></div>${control}${message}</div>`;
    const section=(id,title,intro,...content)=>html`<section aria-labelledby=${id}><h2 id=${id}>${title}</h2>${intro&&html`<p>${intro}</p>`}${content}</section>`;
    const failed=outcome==='failed';

    return html`<div className="settings">
      ${from&&html`<a className="ainow-back" href=${P.href(from+'/index.html')}>${ui.icon('ChevronLeft')}${named('back',from)}</a>`}
      ${ui.heading({title:P.text(lang,'settings'),intro:text.intro})}
      ${section('settings-preferences',text.everywhere,'',
        row({id:'language',title:text.language,body:text.languageHint,control:ui.segments({label:text.language,value:lang,items:P.languages.map(language=>({id:language.code,label:language.name})),onChoose:setLang})}),
        row({id:'appearance',title:text.appearance,body:text.appearanceHint,control:ui.segments({label:text.appearance,value:theme,items:['light','dark'].map(id=>({id,label:text[id]})),onChoose:setTheme})}),
        html`<div key="outcome">${status(outcome&&(failed?P.text(lang,'backupStorageError'):text.saved),failed)}</div>`)}
      ${section('settings-copies',text.copies,text.copiesHint,
        ...Object.keys(work).map(workspace=>html`<${AINOWBackupControls} key=${workspace+lang+attempt} lang=${lang} workspace=${workspace} description=${text[workspace+'Work']} filename=${work[workspace].file} read=${()=>work[workspace].data().read()} validate=${value=>work[workspace].data().validate(value)} restore=${value=>work[workspace].data().restore(value)} onStart=${forget}/>`),
        html`<p key="note" className="settings-note">${text.copiesNote}</p>`)}
      ${section('settings-clearing',text.clearing,text.clearingHint,
        ...Object.keys(work).map(workspace=>row({id:workspace,title:P.text(lang,names[workspace]),body:text[workspace+'Clear'],
          control:ui.button({kind:'danger',label:named('clear',workspace),onSelect:()=>clear(workspace)}),
          message:status(result[workspace]&&named(result[workspace],workspace),result[workspace]==='clearFailed')})))}
    </div>`;
  };
})();
