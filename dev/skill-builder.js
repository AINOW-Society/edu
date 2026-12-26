(function(){
  'use strict';
  const {useState,useEffect,useRef}=React,html=htm.bind(React.createElement),core=AINOWSkillCore;
  const steps=[['title','does','when'],['needs','steps'],['result','sample','rules']],last=steps.length;
  const place={step:0,seen:[0],added:[]};
  const escape=value=>value.replace(/[&<>"']/g,char=>'&#'+char.charCodeAt(0)+';');

  function SkillBuilder({c,download,References}) {
    const t=c.tr,ui=AINOWUi.create(React.createElement,c.lang),[unsaved,setUnsaved]=useState(null),[step,setStep]=useState(place.step),[notice,setNotice]=useState(null),[added,setAdded]=useState(place.added),[refused,setRefused]=useState('');
    const heading=useRef(null),moved=useRef(false),before=useRef(null),picker=useRef(null);
    const skill=core.restore(unsaved||c.state.skill),empty=core.isEmpty(skill)&&!added.length,text=core.file(skill,c.lang,added),problems=core.problems(skill,added),name=core.folder(skill.title);
    useEffect(()=>{if(moved.current)heading.current?.focus({preventScroll:true});moved.current=true;},[step]);
    const keep=next=>setUnsaved(c.commit({skill:next})?null:next);
    const update=(value,field)=>{setNotice(null);keep({...skill,[field]:value,lang:!empty&&skill.lang||c.lang});};
    const go=index=>{place.step=index;place.seen=[...new Set([...place.seen,index])];setStep(index);window.scrollTo({top:0});};
    const keepFiles=next=>{place.added=next;setAdded(next);setRefused('');};
    const replace=(next,message)=>{before.current={skill,added};keep(next);keepFiles([]);setNotice({text:message,undo:!empty});};
    const undo=()=>{keep(before.current.skill);keepFiles(before.current.added);setNotice({text:t('Your earlier text is back.','Вашиот претходен текст е вратен.','Teksti juaj i mëparshëm u rikthye.')});};
    const startOver=()=>{
      if(!window.confirm(t('Clear everything you typed in the Skill builder? You can undo this right afterwards.','Да се избрише сѐ што внесовте во Создавачот на skills? Веднаш потоа ќе можете да го вратите текстот.','Të fshihet gjithçka që keni shkruar te Ndërtuesi i skills? Menjëherë pas kësaj mund ta riktheni tekstin.')))return;
      replace({},t('Everything you typed was cleared.','Сѐ што внесовте е избришано.','Gjithçka që keni shkruar u fshi.'));go(0);
    };
    const save=(file,content,type)=>{download(file,content,type);c.notify(t('Downloading: '+file,'Се презема: '+file,'Po shkarkohet: '+file));};
    const size=bytes=>new Intl.NumberFormat(c.lang,{maximumFractionDigits:bytes<1048576?0:1}).format(bytes<1048576?Math.ceil(bytes/1024):bytes/1048576)+(bytes<1048576?' KB':' MB');
    const addFiles=async event=>{
      const chosen=[...event.target.files],next=[...added];event.target.value='';
      let problem='';
      for(const item of chosen){
        const path=core.attach(item.name,next),total=next.reduce((sum,file)=>sum+file.bytes.length,item.size);
        if(!path)problem=t(item.name+' cannot be added. Save it as text, CSV, PDF, Word or a picture.',item.name+' не може да се додаде. Зачувајте ја датотеката како текст, CSV, PDF, Word или слика.',item.name+' nuk mund të shtohet. Ruajeni si tekst, CSV, PDF, Word ose fotografi.');
        else if(next.length>=core.limits.files||total>core.limits.size)problem=t('A skill may have up to 10 files and 10 MB in total here.','Тука еден skill може да има најмногу 10 датотеки и вкупно 10 MB.','Këtu një skill mund të ketë më së shumti 10 skedarë dhe gjithsej 10 MB.');
        else next.push({name:item.name,path,use:'',bytes:new Uint8Array(await item.arrayBuffer())});
      }
      keepFiles(next);setRefused(problem);
    };
    const labels={
      title:[t('Name','Име','Emri'),t('Two or three words. The name of the folder is made from it.','Два-три збора. Од нив се прави и името на папката.','Dy-tri fjalë. Prej tyre krijohet edhe emri i dosjes.')],
      does:[t('What does it do?','Што прави?','Çfarë bën?'),t('One sentence.','Една реченица.','Një fjali.')],
      when:[t('When should the AI use it?','Кога треба ВИ да го користи?','Kur duhet ta përdorë IA-ja?'),t('Your AI app decides by this. Say in which situations and, if it helps, when not.','Според ова одлучува вашата ВИ апликација. Кажете во кои ситуации, а по потреба и кога не.','Sipas kësaj vendos aplikacioni juaj me IA. Thoni në cilat raste dhe, sipas nevojës, kur jo.')],
      needs:[t('What does it need at the start? (optional)','Што му е потребно на почетокот? (по желба)','Çfarë i duhet në fillim? (sipas dëshirës)'),t('Write each thing on its own line.','По едно нешто во секој ред.','Shkruajeni secilën gjë në një rresht të ri.')],
      steps:[t('Steps, in order','Чекори, по ред','Hapat, me radhë'),t('One step per line. The numbers are added for you.','По еден чекор во секој ред. Броевите се додаваат сами.','Nga një hap në çdo rresht. Numrat shtohen vetë.')],
      result:[t('What should you get at the end? (optional)','Што треба да добиете на крајот? (по желба)','Çfarë duhet të merrni në fund? (sipas dëshirës)'),t('Say how long it is, which parts it has and what it looks like.','Кажете колку е долго, кои делови ги има и како изгледа.','Thoni sa i gjatë është, cilat pjesë ka dhe si duket.')],
      sample:[t('An example of a good result (optional)','Пример за добар резултат (по желба)','Shembull i një rezultati të mirë (sipas dëshirës)'),t('If you already have a good one, put it here without private data. The AI will follow its form.','Ако веќе имате добар пример, вметнете го тука, без лични податоци. ВИ ќе ја следи неговата форма.','Nëse keni tashmë një shembull të mirë, ngjiteni këtu, pa të dhëna private. IA-ja do të ndjekë formën e tij.')],
      rules:[t('Your own rules (optional)','Ваши правила (по желба)','Rregullat tuaja (sipas dëshirës)'),t('One rule per line, for example something it must never do.','По едно правило во секој ред, на пример нешто што никогаш не смее да го направи.','Nga një rregull në çdo rresht, për shembull diçka që nuk duhet ta bëjë kurrë.')]
    };
    const messages={
      title:t('The skill has no name yet.','Skill-от сѐ уште нема име.','Skill-i ende nuk ka emër.'),
      letters:t('The name needs at least one letter or number.','Името мора да има барем една буква или бројка.','Emri duhet të ketë të paktën një shkronjë ose numër.'),
      reserved:t('A name with “Claude” or “Anthropic” is not accepted. Choose another name.','Не се прифаќа име што содржи „Claude“ или „Anthropic“. Изберете друго.','Nuk pranohet emër që përmban “Claude” ose “Anthropic”. Zgjidhni një tjetër.'),
      use:t('Write what the skill does and when the AI should use it.','Напишете што прави skill-от и кога треба ВИ да го користи.','Shkruani çfarë bën skill-i dhe kur duhet ta përdorë IA-ja.'),
      description:t('What it does and when it is used may have 1,024 characters together. Shorten one of them.','Одговорите на „Што прави?“ и „Кога треба ВИ да го користи?“ заедно може да имаат најмногу 1.024 знаци. Скратете еден од нив.','Përgjigjet te “Çfarë bën?” dhe “Kur duhet ta përdorë IA-ja?” së bashku mund të kenë më së shumti 1.024 shenja. Shkurtoni njërën.'),
      steps:t('Write at least one step.','Напишете барем еден чекор.','Shkruani të paktën një hap.'),
      long:t('The skill is too long. An app reads all of it every time, so keep only what is needed.','Skill-от е предолг. Апликацијата секогаш го чита целиот, па оставете го само она што е потребно.','Skill-i është tepër i gjatë. Aplikacioni e lexon çdo herë të tërin, prandaj lini vetëm atë që nevojitet.')
    };
    const shown={letters:'title',reserved:'title',description:'when',long:'steps'},sample=t('For example: ','На пример: ','Për shembull: '),meeting=core.example('meeting',c.lang);
    const field=key=>html`<${React.Fragment} key=${key}>${ui.input({id:'skill-'+key,name:key,label:labels[key][0],hint:labels[key][1],value:skill[key],
      rows:{title:0,does:2,when:2,needs:3,steps:7,result:3,sample:4,rules:3}[key],maxLength:key==='title'?core.limits.title:core.limits.field,
      placeholder:key==='sample'?t('Topic: open day at the school\nDecisions: it takes place on 12 May\nTasks: posters, by 2 May','Тема: отворен ден во училиштето\nОдлуки: ќе се одржи на 12 мај\nЗадачи: плакати, до 2 мај','Tema: dita e hapur në shkollë\nVendimet: mbahet më 12 maj\nDetyrat: posterat, deri më 2 maj'):key==='steps'||key==='needs'||key==='rules'?meeting[key]:sample+meeting[key],error:messages[problems.find(problem=>shown[problem.id]===key)?.id],onChange:update})}</${React.Fragment}>`;
    const group=(id,label,choices)=>html`<div className="builder-group" key=${id}><h3 id=${id}>${label}</h3>${ui.choices({labelledBy:id,compact:true,...choices})}</div>`;
    const examples=()=>group('skill-examples',t('Start from an example, or write your own','Почнете од пример или напишете свој','Nisni nga një shembull ose shkruani tuajin'),{
      options:core.examples.map(id=>({id,label:core.example(id,c.lang).title})),chosen:core.examples.find(id=>core.file(core.example(id,c.lang),c.lang)===text),
      onChoose:id=>replace(core.example(id,c.lang),t('The example is open in all the steps. Change it for your work.','Примерот е внесен во сите чекори. Прилагодете го за вашата работа.','Shembulli u vendos në të gjithë hapat. Përshtateni për punën tuaj.'))});
    const wishes=()=>{
      const names={ask:t('Ask when something is missing','Прашува кога нешто недостига','Pyet kur mungon diçka'),facts:t('Makes nothing up','Не измислува','Nuk shpik asgjë'),check:t('Checks its result','Го проверува резултатот','E kontrollon rezultatin'),private:t('Leaves out private data','Не наведува лични податоци','Nuk përmend të dhëna private'),language:t('Answers in my language','Одговара на мојот јазик','Përgjigjet në gjuhën time')};
      return group('skill-wishes',t('Rules that help in most skills','Правила што се корисни речиси секогаш','Rregulla të dobishme pothuajse gjithmonë'),{multiple:true,options:core.wishes.map(id=>({id,label:names[id]})),chosen:skill.wishes,onChoose:id=>update(core.wishes.filter(wish=>skill.wishes.includes(wish)!==(wish===id)),'wishes')});
    };
    const files=()=>html`<div className="builder-group dev-files" key="files"><h3 id="skill-files">${t('Files the skill should use (optional)','Датотеки што ќе ги користи skill-от (по желба)','Skedarë që do t’i përdorë skill-i (sipas dëshirës)')}</h3>
      <p className="ainow-field-hint">${t('For example a template, a price list or your rules for writing. Text, CSV, PDF, Word files and pictures, up to 10 MB in total.','На пример образец, ценовник или вашите правила за пишување. Текст, CSV, PDF, Word и слики, вкупно до 10 MB.','Për shembull një shabllon, një listë çmimesh ose rregullat tuaja të shkrimit. Tekst, CSV, PDF, Word dhe fotografi, gjithsej deri në 10 MB.')}</p>
      ${added.length>0&&html`<ul aria-labelledby="skill-files">${added.map((item,index)=>html`<li key=${item.path}>
        <div className="dev-file-name"><strong>${item.name}</strong><span>${size(item.bytes.length)}</span>${ui.button({kind:'text',icon:'Trash2',label:t('Remove','Отстрани','Hiqe'),fullLabel:t('Remove ','Отстрани ','Hiqe ')+item.name,onSelect:()=>keepFiles(added.filter(file=>file!==item))})}</div>
        ${ui.input({id:'skill-file-'+index,label:t('When should the AI use it?','Кога треба ВИ да ја користи?','Kur duhet ta përdorë IA-ja?'),value:item.use,maxLength:300,placeholder:sample+t('Take the prices only from here','Цените земај ги само оттука','Çmimet merri vetëm nga këtu'),onChange:use=>keepFiles(added.map(file=>file===item?{...file,use}:file))})}</li>`)}</ul>`}
      <div role="alert">${refused&&html`<p className="ainow-field-error">${refused}</p>`}</div>
      ${ui.button({kind:'secondary',icon:'Upload',label:t('Add files','Додај датотеки','Shto skedarë'),onSelect:()=>picker.current.click()})}
      <input ref=${picker} className="ainow-visually-hidden" type="file" multiple=${true} accept=${core.types.map(type=>'.'+type).join(',')} tabIndex="-1" aria-hidden="true" onChange=${addFiles}/>
      ${added.length>0&&html`<p className="ainow-field-hint">${t('The files are kept only until you close or reload this page.','Датотеките се чуваат само додека не ја затворите или освежите страницата.','Skedarët ruhen vetëm derisa ta mbyllni ose ta rifreskoni faqen.')}</p>`}
    </div>`;
    const code=value=>html`<code key=${value}>${value}</code>`,own=name||'skill';
    const request=t('Adapt this skill for this app and install it. If it cannot be installed here, follow it in this chat.','Прилагоди го овој skill за оваа апликација и инсталирај го. Ако тука не може да се инсталира, работи според него во овој разговор.','Përshtate këtë skill për këtë aplikacion dhe instaloje. Nëse nuk mund të instalohet këtu, puno sipas tij në këtë bisedë.');
    const {Sample}=AINOWDevLearningVisuals;
    const zip=(app,flat='')=>({label:t('Download for '+app,'Преземи за '+app,'Shkarko për '+app),icon:'Download',onSelect:()=>save(name+flat+'.zip',AINOWZip(core.files(skill,c.lang,{added,flat:Boolean(flat)})),'application/zip')});
    const apps=[
      {id:'claude',title:'Claude',note:t('For every account, also the free one.','За секоја сметка, и за бесплатната.','Për çdo llogari, edhe për atë falas.'),file:zip('Claude'),steps:[
        t('In Settings, under Capabilities, turn on “Code execution and file creation”.','Во Settings, во делот Capabilities, вклучете „Code execution and file creation“.','Te Settings, në pjesën Capabilities, aktivizoni “Code execution and file creation”.'),
        t('Open Customize and then Skills. If the menu shows Plugins, open that.','Отворете Customize, па Skills. Ако во менито пишува Plugins, отворете го тоа.','Hapni Customize, pastaj Skills. Nëse në meny shkruan Plugins, hapeni atë.'),
        t('Choose Add, then Upload skill or Upload plugin, and add the ZIP file.','Изберете Add, па Upload skill или Upload plugin, и додајте ја ZIP датотеката.','Zgjidhni Add, pastaj Upload skill ose Upload plugin, dhe shtoni skedarin ZIP.'),
        t('Turn the skill on and start a new chat.','Вклучете го skill-от и почнете нов разговор.','Aktivizoni skill-in dhe nisni një bisedë të re.')]},
      {id:'chatgpt',title:'ChatGPT',note:t('According to OpenAI, Skills are for Business, Enterprise, Healthcare and Edu accounts. If you do not see Skills, use the last way below.','Според OpenAI, Skills се за сметките Business, Enterprise, Healthcare и Edu. Ако не гледате Skills, користете го последниот начин подолу.','Sipas OpenAI, Skills janë për llogaritë Business, Enterprise, Healthcare dhe Edu. Nëse nuk shihni Skills, përdorni mënyrën e fundit më poshtë.'),file:zip('ChatGPT'),steps:[
        t('Open Plugins in the side menu, then the Skills tab.','Во страничното мени отворете Plugins, па картичката Skills.','Në menynë anësore hapni Plugins, pastaj skedën Skills.'),
        t('Choose Add, then “Upload from your computer”, and add the ZIP file.','Изберете Add, па „Upload from your computer“, и додајте ја ZIP датотеката.','Zgjidhni Add, pastaj “Upload from your computer”, dhe shtoni skedarin ZIP.'),
        t('Wait until ChatGPT has checked the file. Then start a new chat.','Почекајте ChatGPT да ја провери датотеката. Потоа почнете нов разговор.','Prisni derisa ChatGPT ta kontrollojë skedarin. Pastaj nisni një bisedë të re.')]},
      {id:'gemini',title:'Gemini',note:t('For people aged 18 or over.','За лица од 18 години и постари.','Për persona 18 vjeç e lart.'),file:zip('Gemini','-gemini'),steps:[
        t('Open gemini.google.com, choose Customize and then Skills.','Отворете gemini.google.com, изберете Customize, па Skills.','Hapni gemini.google.com, zgjidhni Customize, pastaj Skills.'),
        t('Choose Create, then Upload, and add the ZIP file.','Изберете Create, па Upload, и додајте ја ZIP датотеката.','Zgjidhni Create, pastaj Upload, dhe shtoni skedarin ZIP.'),
        t('Choose Create to save the skill.','Изберете Create за да го зачувате skill-от.','Zgjidhni Create për ta ruajtur skill-in.'),
        t('In a chat, type / and choose the skill.','Во разговорот внесете коса црта (/) и изберете го skill-от.','Në një bisedë shkruani / dhe zgjidhni skill-in.')]},
      {id:'copilot',title:'Microsoft Copilot',note:t('Only with the paid Microsoft Copilot (Premium) licence.','Само со платената лиценца Microsoft Copilot (Premium).','Vetëm me licencën me pagesë Microsoft Copilot (Premium).'),file:zip('Copilot','-copilot'),steps:[
        t('On the Home page, right-click Agents and choose More agents.','На страницата Home кликнете на Agents со десното копче на глувчето и изберете More agents.','Në faqen Home klikoni me butonin e djathtë mbi Agents dhe zgjidhni More agents.'),
        t('Choose Add, then Upload skill, and add the ZIP file.','Изберете Add, па Upload skill, и додајте ја ZIP датотеката.','Zgjidhni Add, pastaj Upload skill, dhe shtoni skedarin ZIP.'),
        t('Check the name and the description and save the skill.','Проверете ги името и описот и зачувајте го skill-от.','Kontrolloni emrin dhe përshkrimin dhe ruajeni skill-in.')]},
      {id:'code',icon:'Cpu',title:t('Tools for writing code','Алатки за пишување код','Mjetet për të shkruar kod'),note:t('Claude Code, Codex, GitHub Copilot and Antigravity.','Claude Code, Codex, GitHub Copilot и Antigravity.','Claude Code, Codex, GitHub Copilot dhe Antigravity.'),file:{...zip(''),label:t('Download the folder','Преземи ја папката','Shkarko dosjen')},steps:[
        html`${t('Unzip the file. Inside is the folder ','Отпакувајте ја датотеката. Внатре е папката ','Shpaketojeni skedarin. Brenda është dosja ')}${code(own)}.`,
        html`${t('For Claude Code, put the folder in ','За Claude Code, ставете ја папката во ','Për Claude Code, vendoseni dosjen te ')}${code('.claude/skills/')}${t(' in your project. For the others, put it in ',' во вашиот проект. За другите, ставете ја во ',' në projektin tuaj. Për të tjerat, vendoseni te ')}${code('.agents/skills/')}.`,
        html`${t('Start the skill with ','Повикајте го skill-от со ','Thirreni skill-in me ')}${code('/'+own)}${t(', and in Codex with ',', а во Codex со ',', kurse në Codex me ')}${code('$'+own)}.`]},
      {id:'other',icon:'MessageSquare',title:t('Any other AI app','Секоја друга ВИ апликација','Çdo aplikacion tjetër me IA'),note:t('Also when an app does not accept the ZIP file.','И кога апликацијата не ја прифаќа ZIP датотеката.','Edhe kur aplikacioni nuk e pranon skedarin ZIP.'),file:{label:t('Download SKILL.md','Преземи SKILL.md','Shkarko SKILL.md'),icon:'Download',onSelect:()=>save('SKILL.md',text)},body:html`<div>
        <p>${added.length?t('Attach SKILL.md and your files to a new chat and send this text with them.','Прикачете ги SKILL.md и вашите датотеки во нов разговор и со нив испратете го овој текст.','Bashkëngjitni SKILL.md dhe skedarët tuaj në një bisedë të re dhe dërgoni bashkë me ta këtë tekst.'):t('Attach SKILL.md to a new chat and send this text with it.','Прикачете ја датотеката SKILL.md во нов разговор и со неа испратете го овој текст.','Bashkëngjitni skedarin SKILL.md në një bisedë të re dhe dërgoni bashkë me të këtë tekst.')}</p>
        <${Sample} title=${t('Text to send','Текст за испраќање','Teksti për dërgim')} code=${request} lang=${c.lang} language=${c.lang} onCopy=${c.copy}/></div>`}
    ];
    const install=()=>html`<div className="dev-install">${apps.map(app=>html`<section key=${app.id} aria-labelledby=${'skill-app-'+app.id}>
      <div><h3 id=${'skill-app-'+app.id}>${app.icon?html`<span className="dev-logo" dangerouslySetInnerHTML=${{__html:AINOWPlatform.icon(app.icon)}}></span>`:html`<img className=${'dev-logo'+(app.id==='chatgpt'?' is-monochrome':'')} src=${AINOWPlatform.href('assets/ai-apps/'+app.id+'.svg')} alt="" width="24" height="24"/>`}${app.title}</h3><p>${app.note}</p>${ui.actions({items:[{kind:'secondary',...app.file}]})}</div>
      ${app.body||ui.steps({items:app.steps.map(step=>({body:html`<p>${step}</p>`}))})}
    </section>`)}</div>`;
    const trying=()=>ui.question({id:'skill-try-title',title:t('Try it three times','Пробајте го трипати','Provojeni tri herë'),note:t('Start a new chat each time.','Секој пат почнете нов разговор.','Çdo herë nisni një bisedë të re.'),body:html`<${React.Fragment}>${ui.steps({items:[
        {title:t('A task it is meant for','Задача за која е наменет','Një detyrë për të cilën është bërë'),text:t('The skill should start and follow all the steps.','Skill-от треба да се вклучи и да ги следи сите чекори.','Skill-i duhet të niset dhe të ndjekë të gjithë hapat.')},
        {title:t('A similar task it is not meant for','Слична задача за која не е наменет','Një detyrë e ngjashme për të cilën nuk është bërë'),text:t('It should not start. If it does, say more clearly when to use it.','Не треба да се вклучи. Ако се вклучи, појасно напишете кога се користи.','Nuk duhet të niset. Nëse niset, shkruani më qartë kur përdoret.')},
        {title:t('A task with something missing','Задача во која нешто недостига','Një detyrë ku mungon diçka'),text:t('It should ask you and not make things up.','Треба да ве праша, а не да измислува.','Duhet t’ju pyesë dhe të mos shpikë.')}
      ]})}</${React.Fragment}>`,actions:[
        {label:t('Read more in the guide','Прочитајте повеќе во водичот','Lexoni më shumë në udhëzues'),kind:'secondary',icon:'BookOpen',href:'#/entry/skill-authoring'},
        {label:t('Questions and answers','Прашања и одговори','Pyetje dhe përgjigje'),kind:'secondary',icon:'CircleHelp',href:'../help.html#/dev/skill-builder'}
      ]});
    const missing=()=>html`<div className="dev-missing">${problems.map(problem=>html`<${React.Fragment} key=${problem.id}>${ui.notice({text:messages[problem.id],action:{label:t('Go to step '+(problem.step+1),'Оди на чекор '+(problem.step+1),'Shko te hapi '+(problem.step+1)),onSelect:()=>go(problem.step)}})}</${React.Fragment}>`)}</div>`;
    const finished=step===last,ready=finished&&!problems.length;
    const titles=[t('What should the skill do?','Што треба да прави skill-от?','Çfarë duhet të bëjë skill-i?'),t('How is it done?','Како се прави тоа?','Si bëhet kjo?'),t('What does a good result look like?','Како изгледа добар резултат?','Si duket një rezultat i mirë?'),ready?t('Add it to your AI app','Додајте го во вашата ВИ апликација','Shtojeni në aplikacionin tuaj me IA'):t('Something is still missing','Уште нешто недостига','Mungon edhe diçka')];
    const notes=[t('Choose something you do often and already do well yourself.','Изберете нешто што го правите често и што веќе добро го правите сами.','Zgjidhni diçka që e bëni shpesh dhe që tashmë e bëni mirë vetë.'),t('Write it as if you were explaining it to a new colleague.','Пишувајте како да му објаснувате на нов колега.','Shkruajeni sikur t’ia shpjegonit një kolegu të ri.'),t('The more clearly you describe it, the less you correct later.','Колку појасно ќе го опишете, толку помалку ќе поправате потоа.','Sa më qartë ta përshkruani, aq më pak do të ndreqni më vonë.'),ready?t('The skill keeps the rules of all these apps. Find yours, download its file and follow the steps beside it.','Skill-от ги исполнува правилата на сите овие апликации. Најдете ја вашата, преземете ја нејзината датотека и следете ги чекорите.','Skill-i i respekton rregullat e të gjitha këtyre aplikacioneve. Gjeni tuajin, shkarkoni skedarin e tij dhe ndiqni hapat.'):t('Fill this in and your skill will be ready to download.','Пополнете го ова и skill-от ќе биде подготвен за преземање.','Plotësojeni këtë dhe skill-i do të jetë gati për shkarkim.')];
    const form=html`<${React.Fragment} key=${'form-'+step}>${ui.question({title:titles[step],note:notes[step],headingRef:heading,
      body:finished?ready?install():missing():html`<div className="builder-fields">${step===0&&examples()}${steps[step].map(field)}${step===1&&files()}${step===2&&wishes()}</div>`,
      actions:[!finished&&{label:t('Next','Следно','Vazhdo'),onSelect:()=>go(step+1)},step>0&&{label:t('Back','Назад','Kthehu'),kind:'secondary',icon:'ChevronLeft',onSelect:()=>go(step-1)}].filter(Boolean)})}</${React.Fragment}>`;
    const {metadata,instructions}=AINOWDevCore.skillSections(text),title=t('Your skill','Вашиот skill','Skill-i juaj');
    const paper=html`<${React.Fragment} key="paper">${ui.paper(empty?{title,empty:t('Your skill appears here as you type.','Вашиот skill се појавува тука додека пишувате.','Skill-i juaj shfaqet këtu ndërsa shkruani.')}:{title,body:'<pre><code>'+escape(metadata.trim())+'</code></pre>'+AINOWDevCore.readable(instructions),
      status:unsaved?null:t('Saved in this browser.','Зачувано во овој прелистувач.','U ruajt në këtë shfletues.'),
      actions:finished?[{label:ui.text('copy'),icon:'Copy',onSelect:()=>c.copy(text)}]:[]})}</${React.Fragment}>`;
    return html`<div className="builder dev-skill-builder">${ui.heading({title:AINOWNavigation.text(c.lang,'skillBuilder'),intro:t('Make your own skill in four short steps. At the end you download the right file for Claude, ChatGPT, Gemini, Copilot or another AI app.','Направете свој skill во четири кратки чекори. На крајот ја преземате вистинската датотека за Claude, ChatGPT, Gemini, Copilot или друга ВИ апликација.','Bëni skill-in tuaj në katër hapa të shkurtër. Në fund shkarkoni skedarin e duhur për Claude, ChatGPT, Gemini, Copilot ose një aplikacion tjetër me IA.')})}
      <div role="status">${notice&&ui.notice({text:notice.text,action:notice.undo?{label:t('Undo','Врати го текстот','Rikthe tekstin'),onSelect:undo}:null})}</div>
      ${ui.stepper({names:[t('Task','Задача','Detyra'),t('Steps','Чекори','Hapat'),t('Result','Резултат','Rezultati'),t('Download','Преземање','Shkarkimi')],current:step,seen:new Set(place.seen),onGo:go})}
      ${ready&&form}
      <div className=${'ainow-studio'+(finished?' builder-finish':'')}>${ready?[paper,html`<${React.Fragment} key="try">${trying()}</${React.Fragment}>`]:finished?[paper,form]:[form,paper]}</div>
      ${!empty&&html`<section className="builder-keep" aria-labelledby="skill-keep-title"><div><h2 id="skill-keep-title">${t('Begin another skill','Почнете друг skill','Nisni një skill tjetër')}</h2><p>${t('This page keeps one skill at a time. Download it before you begin a new one.','Оваа страница чува по еден skill. Преземете го пред да почнете нов.','Kjo faqe ruan vetëm një skill. Shkarkojeni para se të nisni një të ri.')}</p></div>${ui.actions({items:[{label:t('Start over','Почни одново','Nis nga e para'),icon:'RotateCcw',kind:'secondary',onSelect:startOver}]})}</section>`}
      ${ready&&html`<${References} reviewedAt="2026-12-26" sources=${[
        {url:'https://support.claude.com/en/articles/12512198-how-to-create-custom-skills',label:'Anthropic · Create custom skills'},
        {url:'https://help.openai.com/en/articles/20001066-skills-in-chatgpt',label:'OpenAI · Skills in ChatGPT'},
        {url:'https://learn.chatgpt.com/docs/build-skills',label:'OpenAI · Build skills'},
        {url:'https://support.google.com/gemini/answer/17094296',label:'Google · Skills in Gemini'},
        {url:'https://support.microsoft.com/en-us/microsoft-365-copilot/create-edit-skills-copilot',label:'Microsoft · Skills in Copilot'},
        {url:'https://docs.github.com/en/copilot/concepts/agents/about-agent-skills',label:'GitHub · Agent skills'},
        {url:'https://antigravity.google/docs/skills',label:'Google · Skills in Antigravity'},
        {url:'https://agentskills.io/specification',label:'Agent Skills · Specification'}
      ]}/>`}
    </div>`;
  }
  window.AINOWDevSkillBuilder=SkillBuilder;
})();
