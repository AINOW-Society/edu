(function(){
  'use strict';
  const P=window.AINOWPlatform,N=window.AINOWNavigation,U=window.AINOWUi,T=window.AINOWPromptText,A=window.AINOWPromptActions,D=window.AINOWDevCore;
  const copy={
    en:{
      documentTitle:'AINOW: learn to use AI in class, at work and in your projects',
      title:'What do you want to use AI for?',
      intro:'Free guides and ready requests for AI from AINOW Society. AINOW works without internet, with no registration and no tracking. ChatGPT and other AI apps need internet, and some ask you to sign in.',
      choose:'Choose where to start',open:'Open',
      copyText:'Copy',copied:'Copied',paste:'Copied. Paste it into an AI app, for example ChatGPT, and send it.',
      left:'tokens free in this example',over:'tokens over the limit',longer:'Make the conversation longer or shorter',history:'Conversation',message:'Your message',reply:'Space for the reply',square:'A token is a word or part of a word. 1 square is 100 tokens',
      first:'Never used AI?',firstOpen:'Start with “What is AI?”'
    },
    mk:{
      documentTitle:'AINOW: научете да користите ВИ на час, на работа и во проекти',
      title:'За што сакате да користите ВИ?',
      intro:'Бесплатни водичи и готови барања за ВИ од AINOW Society. AINOW работи без интернет, без регистрација и без следење. За ChatGPT и за другите ВИ апликации треба интернет, а за некои и најава.',
      choose:'Изберете каде да почнете',open:'Отвори',
      copyText:'Копирај',copied:'Копирано',paste:'Копирано. Вметнете го во ВИ апликација, на пример ChatGPT, и испратете го.',
      left:'слободни токени во примерот',over:'токени над ограничувањето',longer:'Продолжете го или скратете го разговорот',history:'Разговор',message:'Вашата порака',reply:'Простор за одговорот',square:'Токен е збор или дел од збор. 1 квадратче е 100 токени',
      first:'Никогаш не сте користеле ВИ?',firstOpen:'Почнете со „Што е ВИ?“'
    },
    sq:{
      documentTitle:'AINOW: mësoni ta përdorni IA-në në klasë, në punë dhe në projekte',
      title:'Për çfarë doni ta përdorni IA-në?',
      intro:'Udhëzues falas dhe kërkesa të gatshme për IA-në nga AINOW Society. AINOW punon pa internet, pa regjistrim dhe pa gjurmim. ChatGPT dhe aplikacionet e tjera me IA kërkojnë internet, e disa edhe regjistrim.',
      choose:'Zgjidhni ku të filloni',open:'Hap',
      copyText:'Kopjo',copied:'U kopjua',paste:'U kopjua. Ngjiteni në një aplikacion me IA, për shembull ChatGPT, dhe dërgojeni.',
      left:'tokenë të lirë në këtë shembull',over:'tokenë mbi kufirin',longer:'Zgjateni ose shkurtojeni bisedën',history:'Biseda',message:'Mesazhi juaj',reply:'Hapësira për përgjigjen',square:'Tokeni është një fjalë ose pjesë e fjalës. 1 katror është 100 tokenë',
      first:'Nuk e keni përdorur kurrë IA-në?',firstOpen:'Filloni me “Çfarë është IA-ja?”'
    }
  };
  const examples={
    en:{title:'Yearly Curriculum Generator',prompt:'Role: Educational curriculum expert. Situation: I am a teacher and need to create a curriculum for [SUBJECT], grade [GRADE]. Task: Provide a tabular structure with 4 columns (Month, Topic, Sub-topics, Practical activities). Rules: Divide the year into two semesters and leave blank weeks for review and testing.',excerpt:'I am a teacher and need to create a curriculum for [SUBJECT], grade [GRADE].',fields:[{blank:'[SUBJECT]',label:'Subject',value:'Biology'},{blank:'[GRADE]',label:'Grade',value:'8'}]},
    mk:{title:'Дигитално портфолио: систем за оценување',prompt:'Сакам да ги заменам завршните тестови со дигитално портфолио за [ПРЕДМЕТ] во [ОДДЕЛЕНИЕ]. Направи целосен систем за оценување со портфолио. Наведи: кои изработки ги собираат учениците (4–6 вида), прашање за размислување за секоја изработка, листа за самооценување пред предавањето на портфолиото и мојата конечна рубрика за оценување (5 критериуми). Портфолиото треба да го покажува напредокот, а не само крајниот резултат.',excerpt:'Сакам да ги заменам завршните тестови со дигитално портфолио за [ПРЕДМЕТ] во [ОДДЕЛЕНИЕ].',fields:[{blank:'[ПРЕДМЕТ]',label:'Предмет',value:'биологија'},{blank:'[ОДДЕЛЕНИЕ]',label:'Одделение',value:'VIII одделение'}]},
    sq:{title:'Gjenerator i planprogramit vjetor',prompt:'Roli: Ekspert i kurrikulës arsimore. Situata: Jam mësues dhe më duhet të krijoj një planprogram për lëndën e [FUT LËNDËN], klasa e [FUT KLASËN]. Detyra: Më jep një tabelë me 4 kolona (Muaji, Tema, Nëntemat, Aktivitetet praktike). Rregullat: Ndaje vitin në dy gjysmëvjetorë dhe lër javë të lira për përsëritje dhe testime.',excerpt:'Jam mësues dhe më duhet të krijoj një planprogram për lëndën e [FUT LËNDËN], klasa e [FUT KLASËN].',fields:[{blank:'[FUT LËNDËN]',label:'Lënda',value:'biologjisë'},{blank:'[FUT KLASËN]',label:'Klasa',value:'tetë'}]}
  };
  const situations={
    en:{title:'Prepare for a difficult conversation',question:'How do you want to talk?',answers:['Directly','With understanding','Diplomatically','Firmly'],sentence:'I want to talk {{style}}. Help me prepare. Write:\n1. how to begin\n2. what I must say clearly\n3. what to answer if the other person gets upset\n4. how to end so that we stay on good terms'},
    mk:{title:'Подгответе се за тежок разговор',question:'Како сакате да разговарате?',answers:['Директно','Со разбирање','Дипломатски','Одлучно'],sentence:'Сакам да разговарам {{style}}. Помогни ми да се подготвам. Напиши:\n1. како да почнам\n2. што мора јасно да кажам\n3. што да одговорам ако другиот се налути\n4. како да завршиме во добри односи'},
    sq:{title:'Përgatituni për një bisedë të vështirë',question:'Si doni të flisni?',answers:['Drejtpërdrejt','Me mirëkuptim','Me diplomaci','Me vendosmëri'],sentence:'Dua të flas {{style}}. Më ndihmo të përgatitem. Shkruaj:\n1. si të filloj\n2. çfarë duhet të them qartë\n3. si të përgjigjem nëse tjetri mërzitet\n4. si ta mbyllim duke mbetur në marrëdhënie të mira'}
  };
  const context={history:2400,message:300,reply:1000,capacity:8000,square:100};
  const counts={
    edu:{guide:25,prompts:{en:319,mk:384,sq:403},tools:66,glossary:84},
    biz:{prompts:3366,agents:365,playbooks:8},
    dev:{'dev-guides':13,'dev-tools':7,'dev-skills':1000,'dev-connectors':1000,'dev-workflows':200}
  };
  const h=U.markup;
  const entered=values=>Object.fromEntries(Object.entries(values).map(([blank,value])=>[blank,value.trim()]).filter(([,value])=>value));
  const fill=(lang,values)=>Object.entries(entered(values)).reduce((text,[blank,value])=>text.split(blank).join(value),examples[lang].prompt);
  const preview=(lang,values)=>T.render(examples[lang].prompt,entered(values));
  const initial=lang=>Object.fromEntries(examples[lang].fields.map(field=>[field.blank,field.value]));
  const answer=(lang,index)=>{const value=situations[lang].answers[index].toLowerCase(),blank='['+value+']';return T.render(T.template(situations[lang].sentence,{style:blank},lang),{[blank]:value});};
  const width=value=>Math.max(value.length,3);

  function room(history){
    const budget=D.budget('','',history,context.reply,context.capacity,context.message),[,...parts]=budget.parts;
    const used=['history','message','reply'].flatMap((id,index)=>Array(Math.round(parts[index]/context.square)).fill(id));
    return {left:budget.remaining,squares:Array.from({length:context.capacity/context.square},(_,index)=>used[index]||'free')};
  }
  const roomText=(lang,left)=>copy[lang][left<0?'over':'left'];

  const header=(lang,theme)=>U.create(h,lang).header({theme,workspaces:false});

  function template(lang,ui){
    const example=examples[lang],t=copy[lang],rest=example.prompt.split(example.excerpt)[1].trim();
    return h('div',{className:'start-piece'},
      h('h3',null,example.title.replace(' — ','\u00a0— ')),
      h('p',{className:'start-sentence'},...example.excerpt.split(/(\[[^\]]+\][.,]?)/).map(part=>{
        const field=example.fields.find(item=>part.startsWith(item.blank));
        return field?h('span',{className:'start-blank'},h('input',{type:'text',value:field.value,size:width(field.value),maxLength:60,autoComplete:'off','aria-label':field.label,'data-ui-input':'blank','data-blank':field.blank}),part.slice(field.blank.length)):part;
      })),
      h('p',{className:'start-rest'},rest),
      h('div',{className:'start-use'},
        h('button',{type:'button',className:'ainow-button',id:'start-copy','data-ui-action':'copy','data-ui-value':''},h('span',{className:'ainow-swap'},ui.icon('Copy'),ui.icon('Check')),h('span',{id:'start-copy-label'},t.copyText)),
        ui.apps({})),
      h('p',{className:'start-hint',role:'status',id:'start-copy-status'},A.ui(lang).hint));
  }

  function situation(lang){
    const item=situations[lang];
    return h('div',{className:'start-piece'},
      h('h3',null,item.title),
      h('p',{className:'start-question',id:'start-question'},item.question),
      h('div',{className:'start-answers',role:'group','aria-labelledby':'start-question'},...item.answers.map((text,index)=>h('button',{type:'button','aria-pressed':index===2,'data-ui-action':'answer','data-ui-value':index},text))),
      h('div',{className:'start-result',id:'start-answer','aria-live':'polite',dangerouslySetInnerHTML:{__html:answer(lang,2)}}));
  }

  function calculator(lang){
    const t=copy[lang],state=room(context.history);
    return h('div',{className:'start-piece'},
      h('h3',null,N.text(lang,'tokens')),
      h('p',{className:'start-room'},h('strong',{id:'start-room-left'},P.number(lang,Math.abs(state.left))),h('span',{id:'start-room-label'},roomText(lang,state.left))),
      h('div',{className:'start-squares',id:'start-squares','aria-hidden':'true'},...state.squares.map((part,index)=>h('span',{'data-part':part,style:'--i:'+index}))),
      h('ul',{className:'start-legend'},...['history','message','reply'].map(key=>h('li',{'data-part':key},t[key])),h('li',null,t.square)),
      h('label',{className:'start-history'},t.longer,h('input',{type:'range',style:'--filled:'+context.history/context.capacity*100+'%',min:0,max:context.capacity,step:context.square,value:context.history,'aria-valuetext':P.number(lang,state.left)+' '+t.left,'data-ui-input':'history'})));
  }

  function render(lang){
    const t=copy[lang],ui=U.create(h,lang),pieces={edu:template,biz:situation,dev:calculator};
    const amount=(workspace,id)=>{const value=counts[workspace][id];return typeof value==='object'?value[lang]:value;};
    const sections=workspace=>N.primary[workspace].filter(entry=>entry.id!=='home').map(entry=>{
      const value=amount(workspace,entry.id);
      return h('li',null,h('a',{href:entry.file},N.text(lang,entry.label),value?h('span',null,P.number(lang,value)):null));
    });
    return h('div',{className:'start-page'},
      h('header',{className:'start-intro'},h('h1',null,t.title),h('p',null,t.intro),h('p',{className:'start-first'},t.first+' ',h('a',{href:'edu/index.html#/guide/definition'},t.firstOpen)),ui.searchAll({wide:true})),
      h('div',{className:'start-trays'},...U.places.map(({id,icon})=>h('section',{className:'start-tray','data-accent':id,'aria-labelledby':'start-'+id},
        h('div',{className:'start-tray-head'},
          h('span',{className:'start-tray-icon'},ui.icon(icon)),
          h('h2',{id:'start-'+id},h('a',{href:N.primary[id][0].file},ui.text(id))),
          h('span',{className:'start-open','aria-hidden':'true'},h('span',null,t.open),ui.icon('ArrowRight')),
          h('p',null,ui.text(id+'For'))),
        pieces[id](lang,ui),
        h('ul',{className:'start-sections'},...sections(id))))));
  }

  const read=(keys,allowed,fallback)=>{try{for(const key of keys){const value=localStorage.getItem(key);if(allowed(value))return value;}}catch(_){}return fallback;};
  const write=(keys,value)=>{try{for(const key of keys)localStorage.setItem(key,value);}catch(_){}};
  const themeKeys=['ainow-theme','theme'];

  function mount(){
    const top=document.getElementById('start-header'),main=document.getElementById('start'),footer=document.getElementById('platform-footer');
    if(!top||!main||!footer)return;
    const savedTheme=()=>read(themeKeys,Boolean,'light')==='dark'?'dark':'light';
    const frame=document.querySelector('meta[name="theme-color"]');
    let lang,theme,values,timer,release;
    function show(nextLanguage,nextTheme){
      const changed=nextLanguage!==lang;
      main.classList.toggle('start-enter',!lang);
      lang=nextLanguage;theme=nextTheme;
      document.documentElement.setAttribute('data-theme',theme);
      release?.();top.innerHTML=header(lang,theme);release=U.popovers(top);
      if(frame)frame.content=getComputedStyle(document.documentElement).getPropertyValue('--ui-bg').trim();
      if(!changed)return;
      values=initial(lang);clearTimeout(timer);
      document.documentElement.lang=lang;document.title=copy[lang].documentTitle;
      main.innerHTML=render(lang);footer.innerHTML=P.footer(lang);
    }
    async function copyExample(){
      const button=document.getElementById('start-copy'),label=document.getElementById('start-copy-label'),status=document.getElementById('start-copy-status'),t=copy[lang];
      const copied=await U.copyText(fill(lang,values));
      label.textContent=copied?t.copied:t.copyText;status.textContent=copied?t.paste:U.text(lang,'copyFailed');
      for(const item of [button,status])item.classList.toggle('is-done',copied);
      clearTimeout(timer);timer=setTimeout(()=>{label.textContent=t.copyText;for(const item of [button,status])item.classList.remove('is-done');},2400);
      return copied;
    }
    function choose(value,button){
      for(const item of button.parentElement.children)item.setAttribute('aria-pressed',String(item===button));
      document.getElementById('start-answer').innerHTML=answer(lang,Number(value));
    }
    function converse(value,range){
      const state=room(Number(value)),number=P.number(lang,Math.abs(state.left)),label=roomText(lang,state.left);
      document.getElementById('start-room-left').textContent=number;document.getElementById('start-room-label').textContent=label;
      range.setAttribute('aria-valuetext',number+' '+label);
      range.style.setProperty('--filled',Number(value)/context.capacity*100+'%');
      [...document.getElementById('start-squares').children].forEach((square,index)=>{square.dataset.part=state.squares[index];});
    }
    U.listen(top,{
      language:value=>{P.setLanguage(value);show(value,theme);top.querySelector('[data-header-control=language]').focus();},
      theme:()=>{const next=theme==='dark'?'light':'dark';write(themeKeys,next);show(lang,next);top.querySelector('[data-header-control=theme]').focus();}
    });
    U.listen(main,{
      copy:copyExample,answer:choose,history:converse,
      app:async id=>{if(await copyExample())window.open(A.tools.find(tool=>tool.id===id).url,'_blank','noopener,noreferrer');},
      blank:(value,field)=>{values[field.dataset.blank]=value;field.size=width(value);}
    });
    main.addEventListener('focusin',event=>{if(event.target.dataset?.blank)event.target.select();});
    const sync=()=>{const nextLanguage=P.language(),nextTheme=savedTheme();if(nextLanguage!==lang||nextTheme!==theme)show(nextLanguage,nextTheme);};
    sync();
    document.documentElement.classList.remove('is-starting');
    for(const type of ['storage','pageshow','focus'])window.addEventListener(type,sync);
  }

  window.AINOWStart=Object.freeze({copy,examples,situations,context,counts,fill,preview,answer,room,header,render});
  mount();
})();
