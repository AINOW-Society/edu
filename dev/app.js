(function () {
  'use strict';
  const {useState,useEffect,useRef,useMemo,useContext,createContext}=React;
  const {useStorageSync,useToast,useDialog}=AINOW['src/hooks'],{useDebounce}=AINOW['src/utils'];
  const html=htm.bind(React.createElement),core=AINOWDevCore,data=AINOW_DEV_DATA;
  const items=data.library.items,guides=items.filter(x=>x.kind==='dev-guides'),Ctx=createContext(null);
  const href=id=>'#/entry/'+encodeURIComponent(id);
  const kindIcons=AINOWDevUi.collections;
  const {isRead}=AINOWDevUi;
  const sectionHref=(id,index)=>href(id)+'?section='+(index+1);
  const wordsIn=value=>String(value||'').split(/\s+/).filter(Boolean).length;
  const minutes=(entry,lang)=>{
    const parts=[entry.summary,...(entry.sections||[]).flatMap(section=>[section.title,section.text,section.code]),...[].concat(core.text(entry.steps,lang)),entry.exercise,entry.example];
    return Math.max(1,Math.ceil(parts.reduce((total,part)=>total+wordsIn(core.text(part,lang)),0)/200));
  };
  const unfinished=new Map();
  try{for(const [id,answers] of Object.entries(JSON.parse(sessionStorage.getItem('ainow-dev-practice')||'{}')))if(answers?.length&&answers.every(Number.isInteger))unfinished.set(id,answers);}catch(_){}
  const keepAnswers=(id,answers)=>{
    if(answers.length)unfinished.set(id,answers);else unfinished.delete(id);
    try{sessionStorage.setItem('ainow-dev-practice',JSON.stringify(Object.fromEntries(unfinished)));}catch(_){}
  };
  const resultOf=(c,goalId,revision)=>[c.lang,'en','mk','sq'].map(lang=>c.state.results[lang+':'+goalId+':'+revision]).find(Boolean);
  const scoreOf=(questions,answers)=>questions.filter((question,index)=>question.answer===answers[index]).length;
  const scoreText=(c,right,total)=>c.tr(c.number(right)+' of '+c.number(total)+' correct','Точни '+c.number(right)+' од '+c.number(total),c.number(right)+' nga '+c.number(total)+' të sakta');
  const useC=()=>useContext(Ctx);
  const useUi=()=>AINOWUi.create(React.createElement,useC().lang);
  const imported=entry=>entry.sourceLanguage==='original';
  const sourceOf=entry=>imported(entry)?core.languageOf(core.text(entry.title)+'. '+core.text(entry.summary)):undefined;
  const inLanguage=(c,id)=>({en:c.tr('in English','на англиски','në anglisht'),pt:c.tr('in Portuguese','на португалски','në portugalisht'),es:c.tr('in Spanish','на шпански','në spanjisht'),zh:c.tr('in Chinese','на кинески','në kinezisht'),ko:c.tr('in Korean','на корејски','në koreanisht')})[id];
  const suggested=new Map([
    ...['professional-proofreader','email-issue-fixer','presentation-deck','spreadsheet-manual-build','pdf-conversion-router','youtube-summarizer','copywriting','social-post-writer-seo','puzzle-activity-planner','team-calendar','budget-cash-flow','business-email-template'].map(id=>'catalog-skill:'+id),
    ...['new-ai-project','user-task-definition','product-faq-evidence','installation-guide','first-success-tutorial','translation-glossary','context-selection','helpful-empty-state','tool-comparison-criteria','skill-resource-audit','interface','debug'].map(id=>'workflow-'+id)
  ].map((id,index)=>[id,index]));
  const suggestedFirst=(a,b)=>(suggested.get(a.id)??suggested.size)-(suggested.get(b.id)??suggested.size);
  const pageSizes={grid:12,list:24,table:40};
  const placeOf=(entry,t)=>{
    const online=/http|sse/.test(entry.facts.transports),local=/stdio/.test(entry.facts.transports);
    return online&&local?t('Online or on your computer','Онлајн или на вашиот компјутер','Në internet ose në kompjuterin tuaj'):online?t('Online','Онлајн','Në internet'):t('On your computer','На вашиот компјутер','Në kompjuterin tuaj');
  };
  function ToolLogo({id}) {
    return html`<img className=${'dev-logo'+(/chatgpt|cursor|copilot/.test(id)?' is-monochrome':'')} src=${'assets/tool-icons/'+id+'.svg'} alt=""/>`;
  }
  function download(name,value,type='text/markdown;charset=utf-8') {
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([value],{type}));
    Object.assign(link,{href:url,download:name});document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  const everything={query:'',topic:'',status:'',view:'grid',sort:'suggested',page:1};
  function asked(){const query=AINOWSearch.asked(location.hash).trim();return query?{[getRoute()]:{...everything,query}}:{};}
  function getRoute(){try{return decodeURIComponent(location.hash.slice(2).split('?')[0])||'home';}catch(e){return 'not-found';}}
  function loadSkill(hash){
    if(window.AINOW_DEV_SKILLS?.[hash])return Promise.resolve(window.AINOW_DEV_SKILLS[hash]);
    return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='data/skills/'+hash+'.js';s.onload=()=>{s.remove();typeof window.AINOW_DEV_SKILLS?.[hash]==='string'?resolve(window.AINOW_DEV_SKILLS[hash]):reject(new Error('Missing source'));};s.onerror=()=>{s.remove();reject(new Error('Missing source'));};document.head.appendChild(s);});
  }
  const counted={text:'',language:'',space:'8000',reply:'1000',history:'0',instructions:'',exact:''};
  const without=(record,id)=>Object.fromEntries(Object.entries(record).filter(([key])=>key!==id));
  const kindName=(c,kind)=>kind==='dev-connectors'?AINOWNavigation.text(c.lang,'mcp'):AINOWNavigation.text(c.lang,{'dev-guides':'guide','dev-tools':'tools','dev-skills':'skills','dev-workflows':'workflows'}[kind]);
  const months={en:'January February March April May June July August September October November December',mk:'јануари февруари март април мај јуни јули август септември октомври ноември декември',sq:'janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor'};
  const nameOf=(entry,c)=>entry.kind==='dev-tools'?c.t(entry.title).split(' · ')[0]:c.t(entry.title);
  const day=(value,lang)=>{const [year,month,date]=value.slice(0,10).split('-').map(Number);return date+' '+months[lang].split(' ')[month-1]+' '+year;};
  const requestFor=(entry,{lang,t,tr})=>{
    if(lang==='en'||!entry.example)return t(entry.example);
    if(entry.contentFile)return tr('','Користи го skill-от '+entry.sourceId+' за [вашата задача]. Прво наведи кои податоци и датотеки ви се потребни. Објасни каков ќе биде резултатот и како можам да го проверам.','Përdor skill-in '+entry.sourceId+' për [detyrën tuaj]. Së pari trego cilat të dhëna dhe skedarë të duhen. Shpjego si do të jetë rezultati dhe si mund ta kontrolloj.');
    if(entry.facts)return tr('','Connector: '+entry.sourceId+'\nОпис од издавачот: '+t(entry.summary)+'\n\nМоја задача: [вашата задача]\nПотребни податоци: [податоци]\nОчекуван резултат: [резултат]\nПроверка: [како ќе ги проверите изворот и резултатот]\nПотребен пристап: [само читање или и промени]','Connector: '+entry.sourceId+'\nPërshkrimi i botuesit: '+t(entry.summary)+'\n\nDetyra ime: [detyra juaj]\nTë dhënat e nevojshme: [të dhënat]\nRezultati i pritur: [rezultati]\nKontrolli: [si do t’i kontrolloni burimin dhe rezultatin]\nQasja e nevojshme: [vetëm lexim ose edhe ndryshime]');
    if(entry.inputs)return tr('','Задача: ','Detyra: ')+t(entry.title)+'\n'+tr('','Почетен материјал: ','Materiali fillestar: ')+t(entry.inputs)+'\n\n'+t(entry.steps).map((step,index)=>index+1+'. '+step).join('\n')+'\n\n'+tr('','Користи ги постојните упатства и компоненти на проектот. Пред да менуваш датотеки, кажи кои податоци или пристап недостигаат. На крајот наведи што е направено, кои проверки навистина се извршени и што останува. Не наведувај проверка што не е извршена.','Përdor udhëzimet dhe pjesët ekzistuese të projektit. Para se të ndryshosh skedarë, trego cilat të dhëna ose qasje mungojnë. Në fund trego çfarë u bë, cilat kontrolle u kryen vërtet dhe çfarë mbetet. Mos përmend një kontroll që nuk është kryer.');
    return t(entry.example);
  };
  function EntryCard({entry}) {
    const c=useC(),ui=useUi(),t=c.tr,summary=AINOWUi.excerpt(c.t(entry.summary)),source=sourceOf(entry);
    const facts=()=>{
      const other=source&&source!=='en'&&t('Description ','Описот е ','Përshkrimi ')+inLanguage(c,source);
      if(entry.kind==='dev-skills')return [imported(entry)&&AINOWUi.count(c.lang,'minutes',entry.minutes),other];
      if(entry.kind==='dev-connectors')return [imported(entry)&&placeOf(entry,t),entry.publisher,other];
      return entry.kind==='dev-tools'?[c.t(entry.title).split(' · ')[1]]:[];
    };
    return ui.card({id:entry.id,title:nameOf(entry,c),href:href(entry.id),text:source?html`<span lang=${source}>${summary}</span>`:summary,
      category:entry.maker?html`<${React.Fragment}><${ToolLogo} id=${entry.id}/>${entry.maker}<//>`:(entry.topic?c.t(data.library.topics[entry.topic]):t('Example from AINOW','Пример од AINOW','Shembull nga AINOW')),facts:facts(),
      save:true,saved:c.state.saved.includes(entry.id),onSave:id=>c.bookmark(id)});
  }
  function Home() {
    const c=useC(),ui=useUi(),t=c.tr,menu=key=>AINOWNavigation.text(c.lang,key),last=guides.find(x=>x.id===c.state.lastGuide);
    const place=(kind,title,text,sample)=>({href:'#/'+kind,icon:kindIcons[kind],title,text,count:core.browse(items,kind).length,sample});
    return ui.overview({
      title:t('Make a website or a small app with AI','Направете веб-страница или мала апликација со ВИ','Krijoni një faqe interneti ose një aplikacion të vogël me IA'),
      intro:t('See how AI apps work, give them ready skills, connect them to your services and build one small project. You do the work in your own AI app.','Дознајте како работат ВИ апликациите, дајте им готови skills, поврзете ги со вашите услуги и изработете еден мал проект. Работите во вашата ВИ апликација.','Mësoni si punojnë aplikacionet me IA, jepuni skills të gatshme, lidhini me shërbimet tuaja dhe ndërtoni një projekt të vogël. Punën e bëni në aplikacionin tuaj me IA.'),
      actions:[last?{href:href(last.id),label:t('Continue the guide','Продолжете со водичот','Vazhdoni udhëzuesin')}:{href:'#/dev-guides',label:t('Open the guide','Отворете го водичот','Hapni udhëzuesin')},{href:'#/dev-skills',label:t('Find a skill','Најдете skill','Gjeni një skill')}],
      places:[
        {unit:'chapters',...place('dev-guides',menu('guide'),t('Short chapters in order, from how AI works to your first small project.','Кратки поглавја по ред: од тоа како работи ВИ до вашиот прв мал проект.','Kapituj të shkurtër me radhë, nga mënyra si punon IA-ja te projekti juaj i parë i vogël.'),html`<ul className="ainow-place-sample ainow-place-links">${guides.slice(0,4).map(entry=>html`<li key=${entry.id}><a href=${href(entry.id)}>${c.t(entry.title)}</a></li>`)}</ul>`)},
        place('dev-tools',menu('tools'),t('AI apps such as ChatGPT, Claude and Gemini: what each one is good for and what to check.','ВИ апликации како ChatGPT, Claude и Gemini: за што е добра секоја и што да проверите.','Aplikacione me IA si ChatGPT, Claude dhe Gemini: për çfarë shërben secili dhe çfarë të kontrolloni.')),
        place('dev-skills',menu('skills'),t('A skill is a ready set of instructions that teaches your AI app to do one task well.','Skill е готов збир инструкции што ја учи вашата ВИ апликација добро да изврши една задача.','Një skill është një grup udhëzimesh të gatshme që i mëson aplikacionit tuaj me IA ta bëjë mirë një detyrë.')),
        place('dev-connectors',menu('mcp'),t('A connector lets your AI app use another service, such as your files, a calendar or a code project.','Connector ѝ овозможува на вашата ВИ апликација да користи друга услуга: датотеки, календар или проект со код.','Një connector i lejon aplikacionit tuaj me IA të përdorë një shërbim tjetër: skedarë, kalendar ose projekt kodi.')),
        place('dev-workflows',t('Workflows','Работни процеси','Rrjedha pune'),t('A workflow is a step-by-step plan for one job, with a check at the end.','Работен процес е план чекор по чекор за една работа, со проверка на крајот.','Rrjedha e punës është një plan hap pas hapi për një punë, me një kontroll në fund.'))
      ],
      startTitle:t('Start with a task','Започнете со задача','Nisni me një detyrë'),
      starts:[
        {href:href('skills-explained'),icon:'Blocks',title:t('Install your first skill','Поставете го првиот skill','Instaloni skill-in e parë')},
        {href:'#/skill-builder',icon:'Wrench',title:t('Make your own skill','Направете свој skill','Bëni skill-in tuaj')},
        {href:href('mcp-remote'),icon:'Network',title:t('Connect your AI app to a service','Поврзете ја вашата ВИ апликација со услуга','Lidhni aplikacionin tuaj me IA me një shërbim')},
        {href:href('first-small-build'),icon:'Calendar',title:t('Plan a small project','Испланирајте мал проект','Planifikoni një projekt të vogël')},
        {href:'#/tokens',icon:'Calculator',title:t('Check how much text fits in one conversation','Проверете колку текст собира еден разговор','Kontrolloni sa tekst nxë një bisedë')},
        {href:'#/practice',icon:'CircleHelp',title:t('Check what you learned','Проверете што научивте','Kontrolloni çfarë mësuat')}
      ],
      note:t('Works offline. Your notes, drafts and saved items stay in this browser.','Работи без интернет. Белешките, нацртите и зачуваните записи остануваат во овој прелистувач.','Punon pa internet. Shënimet, draftet dhe elementet e ruajtura mbeten në këtë shfletues.')
    });
  }

  function GuideIndex() {
    const c=useC(),ui=useUi(),t=c.tr,read=guides.filter(x=>isRead(c.state,x.id)).length,last=guides.find(x=>x.id===c.state.lastGuide);
    const chapter=entry=>({
      href:href(entry.id),title:c.t(entry.title),text:c.t(entry.summary),
      note:html`<${React.Fragment}>${AINOWUi.count(c.lang,'minutes',minutes(entry,c.lang))}${isRead(c.state,entry.id)&&html` <span className="ainow-read-mark">${ui.icon('Check')}${ui.text('read')}</span>`}</${React.Fragment}>`,
      topics:entry.sections.map((section,index)=>({href:sectionHref(entry.id,index),title:c.t(section.title)}))
    });
    return html`<div className="ainow-library">
      ${ui.heading({title:AINOWNavigation.text(c.lang,'guide'),intro:t('Read the chapters in order, or open the topic you need. Every chapter ends with something to try yourself.','Читајте ги поглавјата по ред или отворете ја темата што ви треба. Секое поглавје завршува со нешто што ќе го пробате сами.','Lexoni kapitujt me radhë ose hapni temën që ju duhet. Çdo kapitull përfundon me diçka për ta provuar vetë.')})}
      <div className="dev-guide-start">
        ${ui.actions({items:[last?{href:href(last.id),label:t('Continue','Продолжете','Vazhdoni')+': '+c.t(last.title)}:{href:href(guides[0].id),label:t('Start with the first chapter','Почнете со првото поглавје','Filloni me kapitullin e parë')},{kind:'secondary',href:'#/practice',label:t('Check what you learned','Проверете што научивте','Kontrolloni çfarë mësuat')}]})}
        <p className="ainow-page-meta" role="status">${read?t(c.number(read)+' of '+c.number(guides.length)+' chapters read','Прочитани '+c.number(read)+' од '+c.number(guides.length)+' поглавја','Lexuar '+c.number(read)+' nga '+c.number(guides.length)+' kapituj'):AINOWUi.count(c.lang,'chapters',guides.length)}</p>
      </div>
      ${ui.contents({sections:Object.entries(data.library.guideParts).map(([part,title])=>({id:'guide-'+part,title:c.t(title),chapters:guides.filter(x=>x.part===part).map(chapter)}))})}
    </div>`;
  }
  function Practice() {
    const c=useC(),ui=useUi(),t=c.tr;
    const check=goal=>{
      const {questions,revision}=data.checks.find(x=>x.goalId===goal.id),result=resultOf(c,goal.id,revision),answered=unfinished.get(goal.id+':'+revision)?.length||0,right=result&&scoreOf(questions,result.answers),score=result&&scoreText(c,right,questions.length);
      return {
        href:'#/check/'+goal.id,title:c.t(goal.title),text:AINOWUi.count(c.lang,'questions',questions.length),
        note:answered?t('Started, '+c.number(answered)+' of '+c.number(questions.length)+' answered','Започнато, одговорени '+c.number(answered)+' од '+c.number(questions.length),'E filluar, '+c.number(answered)+' nga '+c.number(questions.length)+' të përgjigjura'):right===questions.length?html`<span className="ainow-read-mark">${ui.icon('Check')}${score}</span>`:score||t('Not started','Не е започнато','Nuk është filluar'),
        topics:goal.steps.map(step=>items.find(x=>x.id===step.id)).map(entry=>({href:href(entry.id),title:c.t(entry.title),done:isRead(c.state,entry.id)}))
      };
    };
    return html`<div className="ainow-library">
      ${ui.heading({title:AINOWNavigation.text(c.lang,'practice'),intro:t('Three short questions per check. Read its chapters first, or start and see what you already know.','По три кратки прашања во секоја проверка. Прво прочитајте ги нејзините поглавја или почнете и видете што веќе знаете.','Tri pyetje të shkurtra për çdo kontroll. Lexoni më parë kapitujt e tij, ose filloni dhe shihni çfarë dini tashmë.')})}
      ${ui.contents({sections:[{id:'practice-checks',title:t('Choose a check','Изберете проверка','Zgjidhni një kontroll'),chapters:data.goals.map(check)}]})}
    </div>`;
  }
  function Catalogue({kind}) {
    const c=useC(),ui=useUi(),t=c.tr,f=c.filter(kind),words=useDebounce(f.query,150).trim(),set=patch=>c.setFilter(kind,patch);
    const full=useMemo(()=>core.browse(items,kind),[kind]),finder=useMemo(()=>AINOWSearch.create(full,core.searchFields(data.library.topics)),[full]);
    const found=useMemo(()=>finder.find(words,{lang:c.lang}),[finder,words,c.lang]),topic=id=>c.t(data.library.topics[id]);
    const list={
      'dev-tools':{noun:'tools',search:t('Search AI tools','Пребарајте ВИ алатки','Kërkoni mjete me IA'),first:t('Maker A–Z','Производител А–Ш','Prodhuesi A–Z'),chapters:['choose-your-tool','ai-stack'],
        intro:t('Apps for writing and checking code with AI, and how to start with each one.','Апликации за пишување и проверка на код со ВИ и како да почнете со секоја од нив.','Aplikacione për të shkruar dhe kontrolluar kod me IA, dhe si të filloni me secilin.')},
      'dev-skills':{noun:'skills',search:t('Search skills','Пребарајте skills','Kërkoni skills'),first:ui.text('suggested'),chapters:['skills-explained','skill-authoring'],
        intro:t('Ready instructions for one kind of task. Open one, copy it and give it to your AI app.','Готови инструкции за еден вид задача. Отворете еден skill, копирајте го и дајте ѝ го на вашата ВИ апликација.','Udhëzime të gatshme për një lloj detyre. Hapni një skill, kopjojeni dhe jepjani aplikacionit tuaj me IA.')},
      'dev-connectors':{noun:'connectors',search:t('Search connectors','Пребарајте connectors','Kërkoni connectors'),first:ui.text('original'),chapters:['mcp-explained','mcp-remote','mcp-local'],
        intro:t('Services that an AI app can be allowed to use, such as a calendar or a file store. AINOW lists them; you connect them in your own AI app. Most of them use MCP (Model Context Protocol), the common way to connect a service to AI.','Услуги што ВИ апликација може да ги користи кога ќе ѝ дозволите, како календар или складиште за датотеки. AINOW ги наведува, а вие ги поврзувате во вашата ВИ апликација. Повеќето користат MCP (Model Context Protocol), заеднички начин за поврзување услуга со ВИ.','Shërbime që një aplikacion me IA mund t’i përdorë kur ia lejoni, si një kalendar ose një hapësirë për skedarë. AINOW i rendit; ju i lidhni në aplikacionin tuaj me IA. MCP është shkurtim për Model Context Protocol, mënyra e përbashkët për lidhje të tilla.'),
        note:t('An alphabetical part of the public MCP registry, not a ranking.','Дел од јавниот регистар на MCP по азбучен ред, а не рангирање.','Një pjesë e regjistrit publik të MCP sipas alfabetit, jo një renditje sipas cilësisë.')},
      'dev-workflows':{noun:'workflows',search:t('Search workflows','Пребарајте работни процеси','Kërkoni rrjedha pune'),first:ui.text('suggested'),chapters:['workflow-quality'],
        intro:t('Steps for a complete task, with a check at the end.','Чекори за цела задача, со проверка на крајот.','Hapa për një detyrë të plotë, me një kontroll në fund.')}
    }[kind];
    const title=entry=>c.t(entry.title),byTitle=(a,b)=>title(a).localeCompare(title(b),c.lang),matches=core.matches(found.items,{topic:f.topic,status:f.status,place:f.place,saved:c.state.saved,read:c.state.read});
    const result=f.sort==='title'?[...matches].sort(byTitle):f.sort==='topic'?[...matches].sort((a,b)=>topic(a.topic).localeCompare(topic(b.topic),c.lang)||byTitle(a,b)):words?matches:[...matches].sort(suggestedFirst);
    const size=pageSizes[f.view],pages=Math.max(1,Math.ceil(result.length/size)),page=Math.min(f.page,pages),shown=result.slice((page-1)*size,page*size);
    const chips=[f.status&&{id:'status',label:{saved:ui.text('saved'),read:t('Read','Прочитани','Të lexuara'),unread:t('Not read yet','Непрочитани','Të palexuara')}[f.status]},f.place&&{id:'place',label:f.place==='online'?t('Online','Онлајн','Në internet'):t('On your computer','На вашиот компјутер','Në kompjuterin tuaj')},f.topic&&{id:'topic',label:topic(f.topic)}].filter(Boolean);
    const clear=()=>set({query:'',topic:'',status:'',place:''}),english=c.lang!=='en'&&full.some(imported),nothingSaved=f.status==='saved'&&!full.some(x=>c.state.saved.includes(x.id));
    const emptyText=english&&words?t('','Имињата и описите се претежно на англиски. Пробајте со англиски збор, на пример „email“, или исчистете ги филтрите.','Emrat dhe përshkrimet janë kryesisht në anglisht. Provoni një fjalë angleze, për shembull “email”, ose pastroni filtrat.'):ui.text('emptyText');
    return html`<${React.Fragment}>${ui.library({
      title:kindName(c,kind),intro:list.intro,
      notice:kind==='dev-skills'&&ui.notice({text:t('Nothing here that fits your work? Make your own skill in four short steps.','Нема skill за вашата работа? Направете свој во четири кратки чекори.','Nuk ka skill për punën tuaj? Bëni tuajin në katër hapa të shkurtër.'),action:{label:t('Open the Skill builder','Отворете го Создавачот на skills','Hapni Ndërtuesin e skills'),href:'#/skill-builder'}}),
      search:ui.search({id:'dev-search',label:list.search,value:f.query,onChange:query=>set({query})}),
      filters:ui.filterButton({expanded:c.filtersOpen,active:chips.length,onOpen:c.openFilters}),
      sort:ui.sort({value:f.sort,onChange:sort=>set({sort}),options:[{id:'suggested',label:words?ui.text('bestMatch'):list.first},{id:'title',label:ui.text('nameOrder')},kind!=='dev-tools'&&{id:'topic',label:ui.text('categoryOrder')}].filter(Boolean)}),
      views:ui.views({value:f.view,onChange:view=>set({view}),...(kind==='dev-tools'?{options:[{id:'grid'},{id:'list'}]}:{})}),
      summary:ui.summary({count:result.length,total:full.length,noun:list.noun,filters:chips,active:Boolean(words||chips.length),onRemove:id=>set({[id]:''}),onClear:clear,
        note:ui.searchNote(found)||[list.note,english&&t('','Имињата и описите се претежно на англиски, како што ги објавил издавачот.','Emrat dhe përshkrimet janë kryesisht në anglisht, siç i ka publikuar botuesi.')].filter(Boolean).join(' ')}),
      content:shown.length?ui.grid({view:f.view,items:shown.map(entry=>html`<${EntryCard} key=${entry.id} entry=${entry}/>`)}):nothingSaved?ui.empty({icon:'Heart',title:ui.text('savedTitle'),text:ui.text('savedText'),action:ui.text('clear'),onAction:clear}):ui.empty({title:ui.text('emptyTitle'),text:emptyText,action:ui.text('clear'),onAction:clear}),
      pager:shown.length>0&&ui.pager({page,pages,size,total:result.length,onPage:next=>{set({page:next});c.toTop();}})
    })}
      <section className="ainow-starts"><h2>${t('From the guide','Од водичот','Nga udhëzuesi')}</h2>${ui.directory({items:list.chapters.map(id=>items.find(x=>x.id===id)).map(entry=>({href:href(entry.id),icon:'BookOpen',title:title(entry),text:c.t(entry.summary)}))})}</section>
    <//>`;
  }
  function WorkList({title,note,rows}) {
    const c=useC(),ui=useUi(),t=c.tr;
    if(!rows.length)return null;
    return html`<section className="dev-work"><h2>${title}</h2>${note&&html`<p>${note}</p>`}<ul className="ainow-directory">${rows.map(row=>html`<li key=${row.id}>
      <a href=${row.href}><span className="ainow-directory-text"><strong lang=${row.lang}>${row.title}</strong><span>${row.kept?row.text:t('Removed','Отстрането','U hoq')}</span></span></a>
      ${ui.button({kind:'text',onSelect:()=>{if((row.kept?row.remove():row.restore())&&row.kept)c.notify(t('Removed. Undo is next to it.','Отстрането. Веднаш до него е „Врати“.','U hoq. Pranë tij është “Zhbëj”.'));},label:[row.kept?t('Remove','Отстрани','Hiq'):t('Undo','Врати','Zhbëj'),html`<span key="name" className="ainow-visually-hidden">: ${row.title}</span>`]})}
    </li>`)}</ul></section>`;
  }
  function Saved() {
    const c=useC(),ui=useUi(),t=c.tr,{state}=c,seen=useRef({saved:[],read:[],drafts:{},results:{}}).current,entryOf=id=>items.find(x=>x.id===id);
    for(const name of ['saved','read'])seen[name]=[...new Set([...seen[name],...state[name]])];
    for(const name of ['drafts','results'])seen[name]={...seen[name],...state[name]};
    const about=entry=>[kindName(c,entry.kind),entry.maker||(entry.kind!=='dev-workflows'||entry.topic!=='workflow')&&c.t(data.library.topics[entry.topic])].filter(Boolean).join(', ');
    const link=(id,more)=>{const entry=entryOf(id);return {id,title:nameOf(entry,c),lang:sourceOf(entry),href:href(id),text:about(entry),...more};};
    const saved=seen.saved.map(id=>link(id,{kept:state.saved.includes(id),remove:()=>c.commit(now=>({saved:now.saved.filter(x=>x!==id)})),restore:()=>c.commit(now=>({saved:[...new Set([...now.saved,id])]}))}));
    const drafts=Object.keys(seen.drafts).map(id=>link(id,{text:AINOWUi.excerpt(seen.drafts[id],110),kept:id in state.drafts,remove:()=>c.commit(now=>({drafts:without(now.drafts,id)})),restore:()=>c.commit(now=>({drafts:{...now.drafts,[id]:seen.drafts[id]}}))}));
    const read=[...new Set(seen.read.map(mark=>mark.slice(3)))].sort((a,b)=>items.indexOf(entryOf(a))-items.indexOf(entryOf(b))).map(id=>link(id,{kept:c.isRead(id),remove:()=>c.markRead(id,false),restore:()=>c.commit(now=>({read:[...new Set([...now.read,...seen.read.filter(mark=>mark.slice(3)===id)])]}))}));
    const results=Object.entries(seen.results).map(([id,record])=>{
      const [lang,goalId]=id.split(':'),check=data.checks.find(x=>x.goalId===goalId),right=check.questions.filter((question,index)=>question.answer===record.answers[index]).length,total=check.questions.length;
      return {id,title:c.t(data.goals.find(x=>x.id===goalId).title),href:'#/check/'+goalId,text:t(right+' of '+total+' correct',right+' од '+total+' точни',right+' nga '+total+' të sakta')+(lang===c.lang?'':' ('+AINOWPlatform.languages.find(x=>x.code===lang).name+')'),kept:id in state.results,remove:()=>c.commit(now=>({results:without(now.results,id)})),restore:()=>c.commit(now=>({results:{...now.results,[id]:record}}))};
    });
    const chapters=guides.filter(x=>c.isRead(x.id)).length,empty=![saved,drafts,read,results].some(rows=>rows.length);
    return html`<div className="dev-saved">${ui.heading({title:AINOWNavigation.text(c.lang,'saved'),intro:t('What you saved, read and finished here. Open an item to continue, or remove what you no longer need.','Што зачувавте, прочитавте и завршивте тука. Отворете запис за да продолжите или отстранете го она што повеќе не ви треба.','Çfarë keni ruajtur, lexuar dhe përfunduar këtu. Hapni një element për të vazhduar ose hiqni atë që nuk ju duhet më.')})}
      ${ui.notice({text:t('Your work is kept only in this browser. Make a backup before you clear the browser or change computers.','Вашата работа се чува само во овој прелистувач. Направете резервна копија пред да го исчистите прелистувачот или да го смените компјутерот.','Puna juaj ruhet vetëm në këtë shfletues. Bëni një kopje rezervë para se ta pastroni shfletuesin ose të ndërroni kompjuterin.'),action:{label:t('Make a backup in Settings','Направете копија во Поставки','Bëni një kopje te Cilësimet'),href:AINOWPlatform.href('settings')}})}
      ${c.setAside>0&&ui.notice({text:t('Saved entries that are not in this version of Development: ','Зачувани записи што ги нема во оваа верзија на Развој: ','Zëra të ruajtur që nuk janë në këtë version të Zhvillimit: ')+c.number(c.setAside)+t('. They are kept and are part of your backup.','. Тие се чуваат и се дел од вашата резервна копија.','. Ata ruhen dhe janë pjesë e kopjes suaj rezervë.')})}
      ${empty&&ui.empty({icon:'Heart',title:ui.text('savedTitle'),text:ui.text('savedText'),action:t('Open the guide','Отворете го водичот','Hapni udhëzuesin'),onAction:()=>{location.hash='/dev-guides';}})}
      <${WorkList} title=${t('Saved entries','Зачувани записи','Elementet e ruajtura')} rows=${saved}/>
      <${WorkList} title=${t('Texts you changed','Текстови што ги изменивте','Tekstet që keni ndryshuar')} note=${t('Your own version opens with the entry.','Вашата верзија се отвора заедно со записот.','Versioni juaj hapet bashkë me elementin.')} rows=${drafts}/>
      <${WorkList} title=${t('Read','Прочитано','Të lexuara')} note=${t(chapters+' of '+guides.length+' chapters of the guide.',chapters+' од '+guides.length+' поглавја од водичот.',chapters+' nga '+guides.length+' kapituj të udhëzuesit.')} rows=${read}/>
      <${WorkList} title=${AINOWNavigation.text(c.lang,'practice')} rows=${results}/>
    </div>`;
  }
  function ScreenshotVisual({image,onLoad,onError,lazy=false}) {
    const c=useC();
    return html`<span className="dev-shot-visual"><img src=${image.src} width=${image.width} height=${image.height} alt=${c.t(image.title)} loading=${lazy?'lazy':undefined} decoding="async" onLoad=${onLoad} onError=${onError}/><svg viewBox=${'0 0 '+image.width+' '+image.height} aria-hidden="true">${(image.callouts||[]).map(({rect:[x,y,width,height]},index)=>html`<g key=${index} transform=${'translate('+x+' '+y+')'}><rect width=${width} height=${height} rx="8"/><g transform=${'translate(0 '+height/2+')'}><g className="dev-shot-number"><circle r="32"/><text dy="12" textAnchor="middle">${index+1}</text></g></g></g>`)}</svg></span>`;
  }
  function ScreenshotSteps({image}) {
    const c=useC(),place=[...new Set([image.tool,image.suppliedAt?day(image.suppliedAt,c.lang):c.t(image.version)].flatMap(value=>value.split(' · ')))],credit=image.credit.split(' · ').filter(part=>!place.includes(part)).join(', ');
    return html`<${React.Fragment}><p>${c.t(image.caption)}</p>${image.callouts?.length>0&&html`<ol>${image.callouts.map((mark,index)=>html`<li key=${index}>${c.t(mark.label)}</li>`)}</ol>`}<p className="dev-shot-source">${place.join(', ')}${credit&&'. '+c.tr('Picture','Слика','Figura')+': '+credit}</p></${React.Fragment}>`;
  }
  function ScreenshotViewer({image,onClose}) {
    const c=useC(),ui=useUi(),panel=useRef(null),[actual,setActual]=useState(false),[state,setState]=useState('loading');
    useDialog(true,onClose,panel);
    useEffect(()=>{if(actual)panel.current?.querySelector('.dev-shot-number')?.scrollIntoView({block:'center',inline:'center'});},[actual]);
    return html`<div className="ainow-reader-overlay no-print" onClick=${event=>{if(event.target===event.currentTarget)onClose();}}><section ref=${panel} role="dialog" aria-modal="true" aria-labelledby="dev-viewer-title" tabIndex="-1" className="ainow-reader dev-viewer">
      <div className="ainow-reader-header"><div className="ainow-reader-name"><h2 id="dev-viewer-title" tabIndex="-1" data-dialog-focus="">${c.t(image.title)}</h2></div><div className="ainow-reader-tools">${ui.button({kind:'secondary',icon:'Search',label:actual?c.tr('Fit to window','Прилагодете на прозорецот','Përshtateni me dritaren'):c.tr('Actual size','Вистинска големина','Madhësia reale'),onSelect:()=>setActual(!actual)})}<button type="button" className="ainow-action-control" aria-label=${ui.text('close')} title=${ui.text('close')} onClick=${onClose}>${ui.icon('X')}</button></div></div>
      <div className="ainow-reader-body">
        <p className="dev-viewer-status" role="status">${state==='loading'?ui.text('loading'):state==='failed'?c.tr('This picture could not be loaded. Check that the whole folder was downloaded.','Сликата не се вчита. Проверете дали е преземена целата папка.','Figura nuk u ngarkua. Kontrolloni nëse është shkarkuar e gjithë dosja.'):null}</p>
        <div className=${'dev-viewer-stage'+(actual?' is-actual':'')} tabIndex="0" role="region" aria-label=${c.t(image.title)}><${ScreenshotVisual} image=${image} onLoad=${()=>setState('')} onError=${()=>setState('failed')}/></div>
        <div className="dev-shot-notes"><${ScreenshotSteps} image=${image}/></div>
      </div>
    </section></div>`;
  }
  function GuideScreenshots({entryId,sectionIndex,onOpen}) {
    const c=useC(),media=window.AINOW_DEV_MEDIA,ids=media?.placements[entryId]?.[sectionIndex]||[];
    return ids.map(id=>media.images[id]).map(image=>html`<figure key=${image.id} className="dev-shot">
      <button type="button" aria-haspopup="dialog" aria-label=${c.tr('Enlarge the picture','Зголемете ја сликата','Zmadhoni figurën')+': '+c.t(image.title)} onClick=${()=>onOpen(image)}><${ScreenshotVisual} image=${image} lazy/><span className="dev-shot-enlarge">${useUi().icon('Search')}</span></button>
      <figcaption className="dev-shot-notes"><strong>${c.t(image.title)}</strong><${ScreenshotSteps} image=${image}/></figcaption>
    </figure>`);
  }
  function Explorer({name,entry,...props}) {
    const c=useC(),Component=window.AINOWDevExplorers[name];
    return html`<${Component} entry=${entry} items=${items} tr=${c.tr} t=${c.t} lang=${c.lang} onCopy=${c.copy} ...${props}/>`;
  }
  function SectionCode({entry,section,index}) {
    const c=useC(),{Sample,SkillAnatomy,requests}=window.AINOWDevLearningVisuals,[title,code]=requests[section.filename]?.[c.lang]||[];
    if(!section.code)return null;
    if(entry.id==='skill-authoring'&&index===1)return html`<${SkillAnatomy} tr=${c.tr} lang=${c.lang} code=${code||section.code} language=${code?c.lang:'en'} onCopy=${c.copy}/>`;
    return html`<${React.Fragment}><${Sample} title=${title||c.t(section.filename)||c.tr('Example','Пример','Shembull')} code=${code||section.code} lang=${c.lang} language=${code?c.lang:'en'} onCopy=${c.copy}/>${entry.id==='project-context'&&index===0&&html`<${Explorer} name="ProjectTree" entry=${entry}/>`}</${React.Fragment}>`;
  }
  function Example({entry,label,original:given,latest={}}) {
    const c=useC(),ui=useUi(),t=c.tr,english=core.text(entry.example),original=given??c.t(entry.example),[draft,setDraft]=useState(c.state.drafts[entry.id]??original);
    latest.current=draft;
    const write=value=>{
      setDraft(value);
      c.commit(now=>({drafts:value===original?without(now.drafts,entry.id):{...now.drafts,[entry.id]:value}}));
    };
    const mark=node=>{if(node)node.lang=draft===english?'en':c.lang;};
    const openApp=id=>{c.copy(draft);window.open(AINOWPromptActions.tools.find(app=>app.id===id).url,'_blank','noopener');};
    const hint=[/\[[^\]\n]+\]/.test(original)?t('Put your own details in place of the words in brackets.','Наместо зборовите во загради внесете ваши податоци.','Në vend të fjalëve në kllapa shkruani të dhënat tuaja.'):t('You can change the text before you copy it.','Текстот може да го измените пред да го копирате.','Tekstin mund ta ndryshoni para se ta kopjoni.'),c.lang!=='en'&&original===english&&t('','Примерот е на англиски, но може да пишувате и на македонски.','Shembulli është në anglisht, por mund të shkruani edhe në shqip.')].filter(Boolean).join(' ');
    return html`<section className="dev-example" aria-label=${t('Example you can change','Пример што можете да го менувате','Shembull që mund ta ndryshoni')}>
      ${ui.input({id:'example-text',rows:8,maxLength:100000,inputRef:mark,label:label||t('Change this example for your work','Прилагодете го примерот за вашата работа','Përshtateni shembullin për punën tuaj'),hint,value:draft,onChange:write})}
      ${ui.actions({items:[{label:ui.text('copy'),icon:'Copy',onSelect:()=>c.copy(draft)},{kind:'secondary',icon:'NotebookPen',label:ui.text('addNotes'),onSelect:()=>c.addNote(draft)},draft!==original&&{kind:'secondary',label:t('Back to the original','Вратете го изворниот текст','Kthejeni tekstin fillestar'),onSelect:()=>write(original)}]})}
      ${ui.apps({onApp:openApp})}<p className="dev-example-note">${AINOWPromptActions.ui(c.lang).hint}</p>
      <p className="ainow-paper-status" role="status">${draft!==original?t('Your changes are kept in this browser. You will find this page under Saved.','Измените се чуваат во овој прелистувач. Страницата ќе ја најдете во Зачувано.','Ndryshimet ruhen në këtë shfletues. Faqen do ta gjeni te Të ruajtura.'):null}</p>
    </section>`;
  }
  function Chapter({entry}) {
    const c=useC(),ui=useUi(),t=c.tr,[current,setCurrent]=useState(1),[picture,setPicture]=useState(null);
    const place=guides.indexOf(entry),earlier=guides[place-1],later=guides[place+1],read=isRead(c.state,entry.id),saved=c.state.saved.includes(entry.id);
    const titles=[...entry.sections.map(section=>c.t(section.title)),t('Put it into practice','Применете го наученото','Vëreni në praktikë')];
    const heading=number=>document.getElementById('section-'+number);
    const openSection=()=>{
      const target=getRoute()==='entry/'+entry.id&&heading(new URLSearchParams(location.hash.split('?')[1]).get('section'));
      if(target){window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY-96});target.focus({preventScroll:true});}
    };
    useEffect(()=>{
      const mark=()=>setCurrent(Math.max(1,titles.filter((_,index)=>heading(index+1)?.getBoundingClientRect().top<=140).length));
      const frame=requestAnimationFrame(()=>{
        openSection();
        const place=window.scrollY;
        document.fonts?.ready.then(()=>{if(window.scrollY===place)openSection();});
      });
      if(c.state.lastGuide!==entry.id)c.commit({lastGuide:entry.id});
      window.addEventListener('hashchange',openSection);
      window.addEventListener('scroll',mark,{passive:true});
      return()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',openSection);window.removeEventListener('scroll',mark);};
    },[]);
    const follow=event=>{
      const link=event.target.closest('a[href]');
      if(link?.rel==='next')c.markRead(entry.id,true);
      else if(link?.getAttribute('href')===location.hash){event.preventDefault();openSection();}
    };
    const related=(entry.related||[]).map(id=>items.find(x=>x.id===id)).filter(Boolean);
    return html`<${React.Fragment}><div onClick=${follow}>${ui.article({
      back:{href:'#/dev-guides',label:AINOWNavigation.text(c.lang,'guide')},
      title:c.t(entry.title),
      meta:html`<${React.Fragment}>${t('Chapter '+(place+1)+' of '+guides.length,'Поглавје '+(place+1)+' од '+guides.length,'Kapitulli '+(place+1)+' nga '+guides.length)}, ${AINOWUi.count(c.lang,'minutes',minutes(entry,c.lang))}${read&&html` <span className="ainow-read-mark">${ui.icon('Check')}${ui.text('read')}</span>`}</${React.Fragment}>`,
      body:html`<${React.Fragment}>
        <p>${c.t(entry.summary)}</p>
        ${entry.body&&c.t(entry.body)!==c.t(entry.summary)&&html`<p>${c.t(entry.body)}</p>`}
        ${entry.sections.map((section,index)=>html`<section key=${index} aria-labelledby=${'section-'+(index+1)}>
          <h2 id=${'section-'+(index+1)} tabIndex="-1">${titles[index]}</h2><p>${c.t(section.text)}</p>
          <${SectionCode} entry=${entry} section=${section} index=${index}/>
          ${window.AINOWDevExplorers.guideSlots[entry.id]===index&&html`<${Explorer} name="GuideVisual" entry=${entry}/>`}
          ${entry.id==='skill-authoring'&&index===3&&html`<${window.AINOWDevLearningVisuals.SkillTestCases} tr=${t} lang=${c.lang}/>`}
          <${GuideScreenshots} entryId=${entry.id} sectionIndex=${index} onOpen=${setPicture}/>
        </section>`)}
        <section aria-labelledby=${'section-'+titles.length}>
          <h2 id=${'section-'+titles.length} tabIndex="-1">${titles.at(-1)}</h2>
          <ol>${[].concat(c.t(entry.steps)).map((step,index)=>html`<li key=${index}>${step}</li>`)}</ol>
          ${entry.id==='skill-authoring'&&ui.actions({items:[{kind:'secondary',icon:'Wrench',href:'#/skill-builder',label:t('Open the Skill builder','Отворете го Создавачот на skills','Hapni Ndërtuesin e skills')}]})}
          ${entry.exercise&&html`<div className="ainow-note"><h3>${t('Try it yourself','Пробајте сами','Provojeni vetë')}</h3><p>${c.t(entry.exercise)}</p></div>`}
        </section>
      </${React.Fragment}>`,
      after:html`<${React.Fragment}>
        ${entry.example&&html`<${Example} entry=${entry} original=${window.AINOWDevLearningVisuals.examples[entry.id]?.[c.lang]}/>`}
        <div className="dev-chapter-end">${ui.actions({items:[
          {kind:'secondary',icon:read?undefined:'Check',label:read?t('Mark as unread','Означете како непрочитано','Shënojeni si të palexuar'):t('Mark as read','Означете како прочитано','Shënojeni si të lexuar'),onSelect:()=>c.markRead(entry.id,!read)},
          {kind:'secondary',icon:'Heart',pressed:saved,label:ui.text(saved?'saved':'save'),onSelect:()=>c.bookmark(entry.id)}
        ]})}</div>
        ${related.length>0&&html`<section className="ainow-starts"><h2>${t('Related','Поврзано','Të lidhura')}</h2>${ui.directory({items:related.map(other=>({href:href(other.id),icon:kindIcons[other.kind],title:c.t(other.title),text:c.t(other.summary)}))})}</section>`}
        <${References} sources=${(entry.sources||[]).filter(source=>/^https:\/\//.test(source.url))} reviewedAt=${entry.reviewedAt||data.library.reviewedAt} attribution=${entry.attribution||''}/>
      </${React.Fragment}>`,
      previous:earlier&&{href:href(earlier.id),title:c.t(earlier.title)},
      next:later?{href:href(later.id),title:c.t(later.title)}:{href:'#/practice',title:t('Check what you learned','Проверете што научивте','Kontrolloni çfarë mësuat')},
      contents:ui.toc({title:t('In this chapter','Во ова поглавје','Në këtë kapitull'),items:titles.map((label,index)=>({href:sectionHref(entry.id,index),label,active:index+1===current}))})
    })}</div>${picture&&html`<${ScreenshotViewer} image=${picture} onClose=${()=>setPicture(null)}/>`}</${React.Fragment}>`;
  }
  function References({sources=[],reviewedAt,attribution=''}) {
    const c=useC(),lines=attribution.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    const from=(url,site)=>(host=>host===site||host.endsWith('.'+site))(new URL(url).hostname);
    const creditLinks=lines.filter(line=>/^https?:\/\/\S+$/.test(line)).map(url=>({url,label:from(url,'creativecommons.org')?c.tr('Content licence','Лиценца на содржината','Licenca e përmbajtjes'):from(url,'github.com')?c.tr('Source repository','Изворен репозиториум','Depoja burimore'):new URL(url).hostname}));
    const links=[...sources.map(source=>({...source,lang:'en'})),...creditLinks].filter((source,index,all)=>all.findIndex(item=>item.url===source.url)===index);
    return html`<section className="article-references" aria-label=${c.tr('References','Референци','Referenca')}><div className="reference-heading"><h2>${c.tr('References','Референци','Referenca')}</h2>${reviewedAt&&html`<span className="reference-reviewed">${c.tr('Last checked','Последна проверка','Kontrolli i fundit')}: ${day(reviewedAt,c.lang)}</span>`}</div>${lines.filter(line=>!/^https?:\/\/\S+$/.test(line)).map((line,index)=>html`<p key=${index} lang="en" className="reference-attribution">${line}</p>`)}<ul className="reference-list">${links.map(source=>html`<li key=${source.url}><a href=${source.url} lang=${source.lang} target="_blank" rel="noopener noreferrer">${source.label.split(' · ').join(': ')}</a></li>`)}</ul></section>`;
  }
  function Reader({entry}) {
    const c=useC(),ui=useUi(),t=c.tr,{kind}=entry,own=!imported(entry),title=c.t(entry.title),[name,role]=kind==='dev-tools'?title.split(' · '):[title],request=requestFor(entry,c),latest=useRef(request),source=sourceOf(entry);
    const [file,setFile]=useState(''),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0),saved=c.state.saved.includes(entry.id),read=c.isRead(entry.id);
    useEffect(()=>{
      if(!entry.contentFile)return;
      let active=true;
      setFailed(false);
      loadSkill(entry.contentFile.slice(0,-3)).then(value=>{if(active)setFile(value);}).catch(()=>{if(active)setFailed(true);});
      return()=>{active=false;};
    },[attempt]);
    const steps=[].concat(c.t(entry.steps)||[]),guide=id=>({href:href(id),label:c.t(items.find(x=>x.id===id).title)}),checked=entry.reviewedAt||data.library.reviewedAt;
    const online=kind==='dev-connectors'&&!own&&/http|sse/.test(entry.facts.transports),sources=(entry.sources||[]).filter(source=>/^https:\/\//.test(source.url)),publisherPage=sources.at(-1);
    const plan={
      'dev-skills':[
        {title:t('Read what it does','Прочитајте што прави','Lexoni çfarë bën'),text:t('The whole text is on this page. If it mentions other files, you will find them at the source.','Целиот текст е на оваа страница. Ако спомнува други датотеки, ќе ги најдете кај изворот.','I gjithë teksti është në këtë faqe. Nëse përmend skedarë të tjerë, i gjeni te burimi.')},
        {title:t('Give it to your AI app','Дајте ѝ го на вашата ВИ апликација','Jepjani aplikacionit tuaj me IA'),text:t('Copy the skill and paste it at the start of a new chat. Some apps can also keep it, so you do not have to paste it every time.','Копирајте го skill-от и вметнете го на почетокот на нов разговор. Некои апликации можат и да го зачуваат, па не мора да го вметнувате секогаш.','Kopjoni skill-in dhe ngjiteni në fillim të një bisede të re. Disa aplikacione mund edhe ta ruajnë, kështu që nuk keni nevojë ta ngjitni çdo herë.'),link:guide('skills-explained')},
        {title:t('Say what you need and check the answer','Кажете што ви треба и проверете го одговорот','Thoni çfarë ju duhet dhe kontrolloni përgjigjen'),text:t('Use the request below as a start. Leave out passwords and private data.','Користете го барањето подолу како почеток. Не внесувајте лозинки и лични податоци.','Përdorni kërkesën më poshtë si fillim. Mos shkruani fjalëkalime dhe të dhëna private.')}],
      'dev-connectors':[
        {title:t('Open the publisher’s page','Отворете ја страницата на издавачот','Hapni faqen e botuesit'),text:t('Check who runs the service, what it can read or change, and whether you have to pay.','Проверете кој ја води услугата, што може да чита или да менува и дали се плаќа.','Kontrolloni kush e drejton shërbimin, çfarë mund të lexojë ose të ndryshojë dhe nëse duhet të paguani.')},
        online?{title:t('Connect it in your AI app','Поврзете ја во вашата ВИ апликација','Lidheni në aplikacionin tuaj me IA'),text:t('Look for Connectors or MCP in the settings of your app. Add the service with the address that the publisher gives.','Во поставките на апликацијата побарајте Connectors или MCP. Додајте ја услугата со адресата што ја дава издавачот.','Te cilësimet e aplikacionit kërkoni Connectors ose MCP. Shtojeni shërbimin me adresën që jep botuesi.'),link:guide('mcp-remote')}
          :{title:t('Install it and connect it','Инсталирајте ја и поврзете ја','Instalojeni dhe lidheni'),text:t('This one runs on your own computer, so it has to be installed first. Follow the publisher’s steps.','Оваа услуга работи на вашиот компјутер, па прво треба да се инсталира. Следете ги чекорите на издавачот.','Ky shërbim punon në kompjuterin tuaj, prandaj duhet instaluar më parë. Ndiqni hapat e botuesit.'),link:guide('mcp-local')},
        {title:t('Allow only what the task needs','Дозволете само она што е потребно за задачата','Lejoni vetëm atë që i duhet detyrës'),text:t('Start with a small request that only reads, and check the answer in the service itself.','Почнете со мало барање што само чита и проверете го одговорот во самата услуга.','Filloni me një kërkesë të vogël që vetëm lexon dhe kontrolloni përgjigjen te vetë shërbimi.')}]
    }[own?'':kind]||steps.map((step,index)=>entry.checks&&index===steps.length-1?{title:t('Check at the end','Проверка на крајот','Kontrolli në fund'),text:step}:{text:step});
    const part=(heading,body)=>html`<section className="ainow-starts"><h2>${heading}</h2>${body}</section>`;
    const skillParts=file&&core.skillSections(file),written=file&&core.languageOf(file),save={kind:'secondary',icon:'Heart',pressed:saved,label:ui.text(saved?'saved':'save'),onSelect:()=>c.bookmark(entry.id)};
    return ui.article({
      back:{href:'#/'+kind,label:kindName(c,kind)},title:kind==='dev-tools'?html`<${React.Fragment}><${ToolLogo} id=${entry.id}/>${name}<//>`:own?name:html`<span lang=${source}>${title}</span>`,
      meta:role||(entry.topic?c.t(data.library.topics[entry.topic])+(entry.contentFile?', '+AINOWUi.count(c.lang,'minutes',entry.minutes):''):t('Example from AINOW','Пример од AINOW','Shembull nga AINOW')),
      body:html`<${React.Fragment}><p lang=${source}>${c.t(entry.summary)}</p>${own&&!entry.inputs&&c.t(entry.body)!==c.t(entry.summary)&&html`<p>${c.t(entry.body)}</p>`}<//>`,
      after:html`<div className="dev-entry">
        ${ui.actions({items:[
          kind==='dev-skills'&&{icon:'Copy',label:t('Copy the skill','Копирајте го skill-от','Kopjoni skill-in'),disabled:!own&&!file,onSelect:()=>c.copy(own?latest.current:file)},
          kind==='dev-workflows'&&{icon:'Copy',label:t('Copy the text for AI','Копирајте го текстот за ВИ','Kopjoni tekstin për IA-në'),onSelect:()=>c.copy(latest.current)},
          entry.contentFile&&{kind:'secondary',icon:'Download',label:t('Download','Преземете','Shkarkoni'),disabled:!file,onSelect:()=>download('SKILL.md',file)},
          kind==='dev-connectors'&&!own&&{href:publisherPage.url,external:true,label:t('Open the publisher’s page','Отворете ја страницата на издавачот','Hapni faqen e botuesit')},
          kind==='dev-tools'&&{href:sources[0].url,external:true,label:t('Open the official page','Отворете ја официјалната страница','Hapni faqen zyrtare')},
          save]})}
        ${ui.facts({items:[
          {label:t('Publisher','Издавач','Botuesi'),value:entry.maker||entry.publisher||'AINOW'},
          entry.contentFile&&{label:t('Licence','Лиценца','Licenca'),value:'CC BY 4.0',href:'https://creativecommons.org/licenses/by/4.0/'},
          !own&&kind==='dev-connectors'&&{label:t('Where it runs','Каде работи','Ku punon'),value:placeOf(entry,t)},
          !own&&kind==='dev-connectors'&&{label:t('Version','Верзија','Versioni'),value:entry.facts.version},
          !own&&{label:t('Source','Извор','Burimi'),value:kind==='dev-skills'?'GitHub':'MCP Registry',href:sources[0].url},
          {label:t('Last checked','Последна проверка','Kontrolli i fundit'),value:day(checked,c.lang)}]})}
        ${!own&&kind==='dev-connectors'&&ui.notice({text:t('AINOW took this entry from the public MCP registry. It has not tried the service.','AINOW го презеде овој запис од јавниот регистар на MCP. Не ја има испробано услугата.','AINOW e mori këtë zë nga regjistri publik i MCP. Nuk e ka provuar shërbimin.')})}
        ${entry.inputs&&part(t('What you need','Што ви треба','Çfarë ju duhet'),html`<${React.Fragment}><p>${c.t(entry.inputs)}</p><p>${c.t(entry.exercise)}</p><//>`)}
        ${part(kind==='dev-workflows'?t('Steps','Чекори','Hapat'):t('What to do now','Што да направите сега','Çfarë të bëni tani'),ui.steps({items:plan}))}
        ${entry.sections&&!entry.inputs&&entry.sections.map((section,index)=>html`<${React.Fragment} key=${index}>${part(c.t(section.title),html`<p>${c.t(section.text)}</p>`)}<//>`)}
        ${entry.exercise&&!entry.inputs&&part(t('Try it yourself','Пробајте сами','Provojeni vetë'),html`<p>${c.t(entry.exercise)}</p>`)}
        ${entry.example&&html`<${Example} entry=${entry} original=${request} latest=${latest} label=${kind==='dev-workflows'?t('Text for your AI app','Текст за вашата ВИ апликација','Teksti për aplikacionin tuaj me IA'):own&&kind==='dev-skills'?t('The text of the skill','Текстот на skill-от','Teksti i skill-it'):t('Your request to the AI app','Вашето барање до ВИ апликацијата','Kërkesa juaj për aplikacionin me IA')}/>`}
        ${entry.contentFile&&part(t('The whole skill','Целиот skill','I gjithë skill-i'),failed?ui.notice({tone:'problem',text:t('The text of this skill could not be opened. Check that the whole AINOW folder was extracted, or connect to the internet once.','Текстот на skill-от не може да се отвори. Проверете дали е отпакувана целата папка на AINOW или еднаш поврзете се на интернет.','Teksti i skill-it nuk mund të hapet. Kontrolloni nëse është nxjerrë e gjithë dosja e AINOW ose lidhuni një herë me internetin.'),action:{label:t('Try again','Обидете се повторно','Provoni përsëri'),onSelect:()=>setAttempt(attempt+1)}})
          :!file?ui.loading()
          :html`<${React.Fragment}>${skillParts.hasMetadata&&html`<p>${t('The first lines tell the AI app what the skill is called and when to use it. The instructions follow. The text is '+inLanguage(c,written)+', as the publisher wrote it.','Првите редови ѝ кажуваат на ВИ апликацијата како се вика skill-от и кога да го користи. Потоа следуваат инструкциите. Текстот е '+inLanguage(c,written)+', како што го напишал издавачот.','Rreshtat e parë i tregojnë aplikacionit me IA si quhet skill-i dhe kur ta përdorë. Pastaj vijojnë udhëzimet. Teksti është '+inLanguage(c,written)+', siç e ka shkruar botuesi.')}</p>`}<div lang=${written} className="ainow-article-body">${skillParts.hasMetadata&&html`<pre>${skillParts.metadata.trim()}</pre>`}<div dangerouslySetInnerHTML=${{__html:core.readable(skillParts.instructions)}}/></div><//>`)}
        ${ui.actions({items:[{kind:'secondary',icon:read?undefined:'Check',label:read?t('Mark as unread','Означете како непрочитано','Shënojeni si të palexuar'):t('Mark as read','Означете како прочитано','Shënojeni si të lexuar'),onSelect:()=>c.markRead(entry.id,!read)}]})}
        <${References} sources=${sources} attribution=${entry.attribution||''}/>
      </div>`,
      aside:entry.related?.length>0&&ui.toc({title:t('Related','Поврзано','Të lidhura'),items:entry.related.map(id=>items.find(x=>x.id===id)).filter(Boolean).map(other=>({href:href(other.id),label:nameOf(other,c)}))})
    });
  }
  function Knowledge({goal}) {
    const c=useC(),ui=useUi(),t=c.tr,check=data.checks.find(x=>x.goalId===goal.id),questions=check.questions,total=questions.length,id=goal.id+':'+check.revision;
    const kept=unfinished.get(id),stored=resultOf(c,goal.id,check.revision),heading=useRef(null),moved=useRef(false);
    const [answers,setAnswers]=useState(()=>kept||stored?.answers||[]),[finished,setFinished]=useState(!kept&&!!stored),[step,setStep]=useState(kept?kept.length-1:0);
    useEffect(()=>{if(moved.current)heading.current?.focus();},[step,finished]);
    const chapterOf=question=>items.find(x=>x.id===goal.steps[question.reviewStep].id);
    const go=place=>{moved.current=true;setStep(place);};
    const choose=option=>{const next=answers.slice(0,step).concat(option,answers.slice(step+1));setAnswers(next);keepAnswers(id,next);};
    const finish=()=>{
      if(!questions.every((question,index)=>Number.isInteger(answers[index])&&answers[index]>=0&&answers[index]<question.options.length))return;
      const results=Object.fromEntries(Object.entries(c.state.results).filter(([key])=>!key.endsWith(':'+id)));
      if(c.commit({results:{...results,[c.lang+':'+id]:{answers}}}))keepAnswers(id,[]);
      moved.current=true;setFinished(true);
    };
    const retry=()=>{keepAnswers(id,[]);setAnswers([]);setFinished(false);go(0);};
    const page=(meta,after)=>ui.article({back:{href:'#/practice',label:AINOWNavigation.text(c.lang,'practice')},title:c.t(goal.title),meta,after});
    if(finished){
      const right=scoreOf(questions,answers),again=[...new Set(questions.filter((question,index)=>question.answer!==answers[index]).map(chapterOf))];
      return page(t('This is only for practice. You can take the check again at any time.','Ова е само за вежбање. Проверката може да ја повторите кога сакате.','Kjo është vetëm për praktikë. Kontrollin mund ta përsërisni kur të doni.'),html`<section className="dev-result" aria-labelledby="practice-result">
        <h2 id="practice-result" ref=${heading} tabIndex="-1">${scoreText(c,right,total)}</h2>
        ${again.length>0&&html`<h3>${t('Read these again','Прочитајте ги повторно','Lexojini sërish')}</h3>${ui.directory({items:again.map(entry=>({href:href(entry.id),icon:kindIcons[entry.kind],title:c.t(entry.title),text:c.t(entry.summary)}))})}`}
        <h3>${t('Your answers','Вашите одговори','Përgjigjet tuaja')}</h3>
        ${ui.rows({items:questions.map((question,index)=>{const isRight=answers[index]===question.answer;return {id:question.id,title:c.t(question.prompt),sub:ui.text(isRight?'right':'wrong'),body:[html`<p key="given"><strong>${t('Your answer','Вашиот одговор','Përgjigjja juaj')}:</strong> ${c.t(question.options[answers[index]])}</p>`,!isRight&&html`<p key="right"><strong>${ui.text('rightAnswer')}:</strong> ${c.t(question.options[question.answer])}</p>`,html`<p key="why">${c.t(question.explanation)}</p>`]};})})}
        ${ui.actions({items:[{label:t('Try again','Обидете се пак','Provoni përsëri'),onSelect:retry},{kind:'secondary',href:'#/practice',label:t('All checks','Сите проверки','Të gjitha kontrollet')}]})}
      </section>`);
    }
    const question=questions[step],chosen=answers[step],answered=Number.isInteger(chosen),isRight=chosen===question.answer,last=step===total-1;
    return page(t('Choose an answer to see at once if it is right, and why.','Изберете одговор и веднаш ќе видите дали е точен и зошто.','Zgjidhni një përgjigje dhe shihni menjëherë nëse është e saktë dhe pse.'),ui.question({
      title:c.t(question.prompt),progress:{step:step+1,total},headingRef:heading,
      body:ui.choices({labelledBy:'ainow-question-title',options:question.options.map((option,index)=>({id:index,label:c.t(option)})),chosen,answer:answered?question.answer:undefined,locked:answered,onChoose:choose}),
      feedback:answered&&(isRight?t('That is right.','Точно.','Saktë.'):t('Not quite.','Не сосема.','Jo plotësisht.'))+' '+c.t(question.explanation),
      actions:[
        answered&&(last?{label:t('See my result','Видете го резултатот','Shihni rezultatin'),onSelect:finish}:{label:t('Next question','Следно прашање','Pyetja tjetër'),onSelect:()=>go(step+1)}),
        step>0&&{kind:'secondary',label:t('Previous question','Претходно прашање','Pyetja e mëparshme'),onSelect:()=>go(step-1)},
        answered&&!isRight&&{kind:'secondary',href:href(chapterOf(question).id),label:t('Read the chapter','Прочитајте го поглавјето','Lexoni kapitullin')}
      ].filter(Boolean)
    }));
  }
  function Tokens() {
    const c=useC(),ui=useUi(),t=c.tr,[values,setValues]=useState(()=>({...counted})),set=(value,name)=>{counted[name]=value;setValues({...counted});};
    const numbers=Object.fromEntries(['space','reply','history','exact'].map(name=>[name,core.wholeNumber(values[name])])),exact=values.exact.trim()!=='';
    const wrong=t('Enter a whole number, 0 or more.','Внесете цел број, 0 или поголем.','Shkruani një numër të plotë, 0 ose më të madh.');
    const errors={space:!numbers.space&&t('Enter a whole number above 0.','Внесете цел број поголем од 0.','Shkruani një numër të plotë më të madh se 0.'),reply:numbers.reply===null&&wrong,history:numbers.history===null&&wrong,exact:exact&&numbers.exact===null&&wrong};
    const plan=core.budget(values.instructions,values.text,numbers.history,numbers.reply,numbers.space,exact?numbers.exact:'',(values.language||c.lang)==='en'?4:2.5),[instructions,history,message,reply]=plan.parts,over=plan.remaining<0;
    const invalid=Object.values(errors).some(Boolean),ready=!invalid&&(message>0||instructions>0),about=number=>(number?t('about ','околу ','rreth '):'')+c.number(number);
    const tokens=number=>c.number(number)+' '+t(number===1?'token':'tokens',number%10===1&&number%100!==11?'токен':'токени',number===1?'token':'tokenë');
    const size=(exact?'':t('about ','околу ','rreth '))+tokens(message),extra=tokens(Math.abs(plan.remaining));
    const answer=invalid?t('Correct the marked field and the result will appear here.','Поправете го означеното поле и резултатот ќе се појави тука.','Ndreqni fushën e shënuar dhe rezultati do të shfaqet këtu.')
      :!ready?t('Write or paste a text and the result will appear here.','Напишете или вметнете текст и резултатот ќе се појави тука.','Shkruani ose ngjitni një tekst dhe rezultati do të shfaqet këtu.')
      :over?t('Your text is '+size+'. It does not fit: '+extra+' too many. Shorten it, send it in parts or choose a model with more space.','Вашиот текст има '+size+'. Нема доволно место: вишокот е '+extra+'. Скратете го, испратете го во делови или изберете модел со повеќе простор.','Teksti juaj ka '+size+'. Nuk ka vend të mjaftueshëm: '+extra+' janë tepër. Shkurtojeni, dërgojeni në pjesë ose zgjidhni një model me më shumë hapësirë.')
      :t('Your text is '+size+'. It fits.','Вашиот текст има '+size+'. Има доволно место.','Teksti juaj ka '+size+'. Ka vend të mjaftueshëm.');
    const digits=node=>{if(node)node.inputMode='numeric';},field=(name,label,hint,more)=>ui.input({id:'token-'+name,name,label,hint,value:values[name],error:errors[name],onChange:set,...more});
    const rows=[
      [t('Your text','Вашиот текст','Teksti juaj'),exact?c.number(message):about(message)],
      [t('Standing instructions','Постојани инструкции','Udhëzimet e përhershme'),about(instructions)],
      [t('Earlier chat and files','Претходен разговор и датотеки','Biseda e mëparshme dhe skedarët'),c.number(history)],
      [t('Space for the answer','Простор за одговорот','Hapësira për përgjigjen'),c.number(reply)],
      [over?t('Too many','Вишок','Tepër'):t('Still free','Уште слободно','Ende e lirë'),about(Math.abs(plan.remaining))]
    ];
    return html`<div className="dev-tokens">${ui.heading({title:AINOWNavigation.text(c.lang,'tokens'),intro:t('Find out whether an AI model has room for your text. A token is a short piece of text, for example a part of a word.','Проверете дали ВИ моделот има место за вашиот текст. Токен е кратко парче текст, на пример дел од збор.','Shihni nëse modeli i IA-së ka vend për tekstin tuaj. Një token është një copë e shkurtër teksti, për shembull një pjesë e fjalës.')})}
      <div className="ainow-studio"><div>
        ${field('text',t('Your text','Вашиот текст','Teksti juaj'),t('Paste the text that you want to give to your AI app.','Вметнете го текстот што сакате да ѝ го дадете на вашата ВИ апликација.','Ngjitni tekstin që doni t’i jepni aplikacionit tuaj me IA.'),{rows:7})}
        ${field('language',t('Language of the text','Јазик на текстот','Gjuha e tekstit'),null,{value:values.language||c.lang,options:[{id:'en',label:t('English','Англиски','Anglisht')},{id:'mk',label:t('Macedonian','Македонски','Maqedonisht')},{id:'sq',label:t('Albanian','Албански','Shqip')},{id:'other',label:t('Another language or program code','Друг јазик или програмски код','Gjuhë tjetër ose kod programi')}]})}
      </div>
      <section id="token-result" className="ainow-paper" aria-labelledby="token-result-title"><h2 id="token-result-title">${t('Result','Резултат','Rezultati')}</h2>
        <div className="ainow-paper-sheet"><p role="status" className="dev-answer">${answer}</p>
          ${ready&&html`<${React.Fragment}><div className="ainow-progress"><p>${t(c.number(plan.total)+' of '+c.number(plan.capacity)+' tokens are in use','Во употреба се '+c.number(plan.total)+' од '+c.number(plan.capacity)+' токени','Janë në përdorim '+c.number(plan.total)+' nga '+c.number(plan.capacity)+' tokenë')}</p><progress max=${plan.capacity} value=${Math.min(plan.total,plan.capacity)} aria-hidden="true"/></div>
          <dl className="dev-sum">${rows.map(([label,value])=>html`<div key=${label}><dt>${label}</dt><dd>${value}</dd></div>`)}</dl><//>`}
        </div>
        <p className="ainow-paper-note">${t('How it is counted: one token is about 4 characters in English and about 2.5 in other languages and in code. Every model counts a little differently, so leave some space. Pictures and the price are not included. Your text stays in this browser.','Како се брои: еден токен е околу 4 знаци на англиски и околу 2,5 на другите јазици и во код. Секој модел брои малку поинаку, затоа оставете малку празен простор. Сликите и цената не се вклучени. Вашиот текст останува во овој прелистувач.','Si llogaritet: një token është rreth 4 shenja në anglisht dhe rreth 2,5 në gjuhët e tjera dhe në kod. Çdo model numëron pak ndryshe, prandaj lini pak hapësirë. Figurat dhe çmimi nuk përfshihen. Teksti juaj mbetet në këtë shfletues.')}</p>
      </section>
      <div>
        ${field('space',t('Space of your model, in tokens','Простор на вашиот модел, во токени','Hapësira e modelit tuaj, në tokenë'),t('8,000 is only an example. The help page of your AI app says how much your model has.','8.000 е само пример. На страницата за помош на вашата ВИ апликација пишува колку има вашиот модел.','8.000 është vetëm shembull. Faqja e ndihmës e aplikacionit tuaj me IA tregon sa ka modeli juaj.'),{inputRef:digits})}
        ${field('reply',t('Space for the answer','Простор за одговорот','Hapësira për përgjigjen'),t('1,000 tokens are about 750 words in English.','1.000 токени се околу 400 зборови на македонски.','1.000 tokenë janë rreth 400 fjalë në shqip.'),{inputRef:digits})}
        ${field('history',t('Earlier chat and files','Претходен разговор и датотеки','Biseda e mëparshme dhe skedarët'),t('Leave 0 for a new chat without files.','Оставете 0 за нов разговор без датотеки.','Lini 0 për një bisedë të re pa skedarë.'),{inputRef:digits})}
        ${field('instructions',t('Standing instructions','Постојани инструкции','Udhëzimet e përhershme'),t('For example a skill or the rules of your project. Leave this empty if you have none.','На пример skill или правила на вашиот проект. Оставете празно ако немате.','Për shembull një skill ose rregullat e projektit tuaj. Lëreni bosh nëse nuk keni.'),{rows:3})}
        ${field('exact',t('Exact count for your text, if you know it','Точен број за вашиот текст, ако го знаете','Numri i saktë për tekstin tuaj, nëse e dini'),t('Some AI apps show it. It is used instead of the estimate.','Некои ВИ апликации го покажуваат. Се користи наместо проценката.','Disa aplikacione me IA e tregojnë. Përdoret në vend të numrit të përafërt.'),{inputRef:digits})}
      </div></div>
      <section className="ainow-starts"><h2>${t('From the guide','Од водичот','Nga udhëzuesi')}</h2>${ui.directory({items:['ai-model','project-context'].map(id=>items.find(x=>x.id===id)).map(entry=>({href:href(entry.id),icon:'BookOpen',title:c.t(entry.title),text:c.t(entry.summary)}))})}</section>
      <${References} sources=${[{url:'https://platform.claude.com/docs/en/build-with-claude/token-counting',label:'Anthropic · Token counting'},{url:'https://ai.google.dev/gemini-api/docs/tokens',label:'Google · Tokens'},{url:'https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens',label:'OpenAI · Tokens'}]}/>
    </div>`;
  }
  function DataBackups() {
    useEffect(()=>{location.replace(AINOWPlatform.href('settings'));},[]);
    return html`<a href=${AINOWPlatform.href('settings')}>${AINOWPlatform.text(useC().lang,'settings')}</a>`;
  }
  function NotFound() {
    const c=useC(),ui=useUi();
    return html`<${React.Fragment}>${ui.heading({title:c.tr('Page not found','Страницата не е пронајдена','Faqja nuk u gjet'),intro:c.tr('This address does not lead to a page in this workspace. Go back to the overview or choose a page from the menu.','Оваа адреса не води до страница во овој простор. Вратете се на прегледот или изберете страница од менито.','Kjo adresë nuk çon te një faqe në këtë hapësirë. Kthehuni te përmbledhja ose zgjidhni një faqe nga menyja.')})}${ui.actions({items:[{href:'#/home',label:AINOWNavigation.text(c.lang,'home')}]})}<//>`;
  }
  function App() {
    const openState=()=>core.readState(localStorage.getItem(core.key),items,data.goals,data.checks);
    const [lang,setLang]=useState(()=>AINOWPlatform.language()),tr=(en,mk,sq)=>({en,mk,sq})[lang],t=value=>core.text(value,lang),number=value=>AINOWPlatform.number(lang,value);
    const [opened,setOpened]=useState(()=>{try{return openState();}catch(_){return {...core.readState('',[],[],[]),damaged:true};}}),{state}=opened;
    const [route,setRoute]=useState(getRoute),[menu,setMenu]=useState(false),[theme,setTheme]=useState(document.documentElement.dataset.theme||'light'),[storageFailed,setStorageFailed]=useState(opened.damaged),[scratch,setScratch]=useState(false);
    useStorageSync([core.key,'ainow-lang','ainow_lang','language','ainow-theme','theme'],values=>{
      try {const next=openState();setStorageFailed(next.damaged);if(!next.damaged)setOpened(next);} catch (_) {setStorageFailed(true);}
      setLang(current=>AINOWPlatform.language(current));
      setTheme((values['ainow-theme']||values.theme)==='dark'?'dark':'light');
    });
    const {toast,showToast:notify}=useToast();
    const [filters,setFilters]=useState(()=>{try{return {...JSON.parse(sessionStorage.getItem('ainow_dev_lists')),...asked()};}catch(_){return asked();}});
    useEffect(()=>{try{sessionStorage.setItem('ainow_dev_lists',JSON.stringify(filters));}catch(_){}},[filters]);
    const filter=key=>filters[key]||everything;
    const setFilter=(key,patch)=>setFilters(prev=>({...prev,[key]:{...(prev[key]||filter(key)),...patch,page:patch.page||1}}));
    const commit=patch=>{
      try{
        const now=openState();
        if(now.damaged)throw new Error('Unreadable');
        const next={...now,state:{...now.state,...(typeof patch==='function'?patch(now.state):patch)}};
        localStorage.setItem(core.key,core.stateText(next.state,next.aside));
        setOpened(next);setStorageFailed(false);return true;
      }catch(_){setStorageFailed(true);return false;}
    };
    const toTop=()=>{window.scrollTo({top:0});document.getElementById('main-content')?.focus({preventScroll:true});};
    const visit=useRef({route,places:{}});
    useEffect(()=>{
      if('scrollRestoration' in history)history.scrollRestoration='manual';
      const onHash=()=>{visit.current.places[visit.current.route]=window.scrollY;const wanted=asked();setFilters(prev=>({...prev,...wanted}));setRoute(getRoute());setMenu(false);};
      window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash);
    },[]);
    useEffect(()=>{
      const {route:from,places}=visit.current,place=places[route],moved=from!==route,returned=moved&&!!history.state?.seen;
      visit.current.route=route;
      try{history.replaceState({...history.state,seen:true},'');}catch(_){}
      const links=moved&&from.startsWith('entry/')&&(returned||!route.startsWith('entry/'))?[...document.querySelectorAll('.ainow-main a')].filter(link=>link.getAttribute('href')===href(from.slice(6))):[];
      if(!links.length&&!returned){if(moved)toTop();else window.scrollTo({top:0});return;}
      window.scrollTo({top:place||0});
      const inView=link=>{const {top,bottom}=link.getBoundingClientRect();return bottom>0&&top<innerHeight;};
      (links.find(inView)||links[0]||document.getElementById('main-content'))?.focus({preventScroll:place!==undefined});
    },[route]);
    useEffect(()=>{document.documentElement.lang=lang;AINOWPlatform.setLanguage(lang);window.dispatchEvent(new Event('languageChange'));},[lang]);
    useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');try{localStorage.setItem('ainow-theme',theme);localStorage.setItem('theme',theme);}catch(e){}},[theme]);
    useEffect(()=>{
      if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
    },[]);
    const entry=route.startsWith('entry/')?items.find(x=>x.id===route.slice(6)):null,goal=route.startsWith('check/')?data.goals.find(x=>x.id===route.slice(6)):null;
    useEffect(()=>{if(route==='help'||route==='about')location.replace(AINOWPlatform.href(route));},[route]);
    useEffect(()=>{if(route==='notes')setScratch(true);},[route]);
    const active=entry?.kind||(goal?'practice':route);
    const menuName={practice:'practice',tokens:'tokens',saved:'saved','skill-builder':'skillBuilder'}[route];
    const pageName=entry?t(entry.title):goal?t(goal.title):{home:'',notes:''}[route]??(menuName?AINOWNavigation.text(lang,menuName):data.library.categories.some(x=>x.id===route)?kindName({lang,tr},route):route==='data'?AINOWPlatform.text(lang,'settings'):tr('Page not found','Страницата не е пронајдена','Faqja nuk u gjet'));
    useEffect(()=>{document.title=[pageName.split(' · ')[0],'AINOW Development'].filter(Boolean).join(' · ');},[pageName]);
    const c={state,lang,tr,t,number,commit,openScratchpad:()=>{setMenu(false);setScratch(true);},notify,filter,setFilter,entry,route,filtersOpen:menu==='filters',openFilters:()=>setMenu('filters'),toTop,setAside:opened.skipped,
      copy:async value=>notify(AINOWUi.text(lang,await AINOWUi.copyText(value)?'copied':'copyFailed')),
      addNote:text=>{
        const full=state.notes?state.notes+'\n\n'+text:text,fits=full.length<=100000;
        if(!fits)notify(tr('Your notes are full. Remove something first.','Белешките се полни. Прво избришете нешто.','Shënimet janë plot. Fshini diçka më parë.'));
        else if(commit({notes:full}))notify(tr('Added to your notes.','Додадено во белешките.','U shtua te shënimet.'));
      },
      bookmark:id=>{
        const saving=!state.saved.includes(id);
        if(commit(now=>({saved:saving?[...new Set([...now.saved,id])]:now.saved.filter(x=>x!==id)})))notify(saving?tr('Saved. You will find it under Saved.','Зачувано. Ќе го најдете во „Зачувано“.','U ruajt. E gjeni te “Të ruajtura”.'):tr('Removed from Saved.','Отстрането од „Зачувано“.','U hoq nga “Të ruajtura”.'));
      },
      isRead:id=>AINOWDevUi.isRead(state,id),
      markRead:(id,value)=>commit(now=>({read:value?[...new Set([...now.read,lang+':'+id])]:now.read.filter(mark=>mark.slice(3)!==id)}))};
    return html`<${Ctx.Provider} value=${{...c,setLang}}><${window.AINOWDevShell} c=${{...c,setLang}} active=${active} menu=${menu} setMenu=${setMenu} theme=${theme} onTheme=${()=>setTheme(theme==='dark'?'light':'dark')}>
      ${storageFailed&&AINOWUi.create(React.createElement,lang).notice({tone:'problem',text:tr('Saved work in this browser cannot be read or changed right now. Copy your text before you leave. Nothing that was saved has been replaced.','Зачуваната работа во овој прелистувач сега не може да се прочита или промени. Копирајте го текстот пред да излезете. Ништо од зачуваното не е заменето.','Puna e ruajtur në këtë shfletues nuk mund të lexohet ose të ndryshohet tani. Kopjoni tekstin para se të dilni. Asgjë e ruajtur nuk është zëvendësuar.'),action:{label:AINOWPlatform.text(lang,'settings'),href:AINOWPlatform.href('settings')}})}
      ${route==='home'||route==='notes'?html`<${Home}/>`:entry?html`<${entry.kind==='dev-guides'?Chapter:Reader} key=${entry.id+lang} entry=${entry}/>`:goal?html`<${Knowledge} key=${goal.id+lang} goal=${goal}/>`:route==='dev-guides'?html`<${GuideIndex}/>`:route==='practice'?html`<${Practice}/>`:data.library.categories.some(x=>x.id===route)?html`<${Catalogue} key=${route} kind=${route}/>`:route==='saved'?html`<${Saved}/>`:route==='tokens'?html`<${Tokens}/>`:route==='skill-builder'?html`<${window.AINOWDevSkillBuilder} c=${c} download=${download} References=${References}/>`:(route==='help'||route==='about')?html`<a href=${AINOWPlatform.href(route)}>${AINOWPlatform.text(lang,route)}</a>`:route==='data'?html`<${DataBackups}/>`:html`<${NotFound}/>`}
    </${window.AINOWDevShell}><${AINOW['src/components'].Scratchpad} isOpen=${scratch} onClose=${()=>{setScratch(false);if(route==='notes')location.hash='/home';}} value=${state.notes} maxLength=${100000} onChange=${notes=>commit({notes})}/><${AINOW['src/components'].Toast} toast=${toast}/></${Ctx.Provider}>`;

  }
  ReactDOMClient.createRoot(document.getElementById('root')).render(html`<${App}/>`);
})();
