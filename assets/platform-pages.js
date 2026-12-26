(function(){
  'use strict';
  const {useState,useEffect,useRef,Fragment}=React,html=htm.bind(React.createElement),P=AINOWPlatform;
  const {Header}=AINOW['src/components/layout/Header'],{SidebarWrapper}=AINOW['src/components/layout/Sidebar'],{Footer}=AINOW['src/components/layout/Footer'];
  const {useLanguage,useStorageSync}=AINOW['src/hooks'];
  const page=document.body.dataset.platformPage;
  const aboutPages=new Map([['about'],['programme'],['partners','resources.nav.partners'],['services','resources.nav.services'],['documents','resources.nav.ethical_ai'],['policies'],['accessibility','resources.nav.accessibility']]);
  const address=()=>location.hash.replace(/^#\/?/,'').replace(/^guide\//,'biz/')||'overview';
  const workspaces=[['edu','education','GraduationCap'],['biz','business','Briefcase'],['dev','development','CodeXml']];
  const themes=['ainow-theme','theme'];
  const storedTheme=()=>{try{return themes.map(key=>localStorage.getItem(key)).find(Boolean)==='dark'?'dark':'light';}catch(_){return 'light';}};

  const moved=new Map([['biz','biz/intro'],['biz/getting-started','biz/intro'],['biz/faq','biz/intro/edited']]);
  const pairs=list=>list.map(([title,text])=>({title,text}));
  const tour=lang=>[1,2,3,4,5,6].map(number=>['title','body'].map(part=>I18n.translations[lang]['onboarding.slide.'+number+'.'+part]));
  const sectionName=(lang,id)=>id==='general'?AINOW_HELP_CONTENT[lang].general:P.text(lang,workspaces.find(place=>place[0]===id)[1]);
  function findTopic(current){
    const path=moved.get(current)||current;
    for(const {topics}of AINOW_HELP_CONTENT.sections)for(const [index,topic]of topics.entries()){
      const question=path.startsWith(topic.id+'/')?path.slice(topic.id.length+1):'';
      if(path===topic.id||Object.hasOwn(AINOW_HELP_CONTENT.en.topics[topic.id].questions||{},question))return {...topic,question,previous:topics[index-1],next:topics[index+1]};
    }
  }
  function HelpContents({lang,ui}){
    const words=AINOW_HELP_CONTENT[lang];
    const chapter=({id})=>{const {title,text,questions={}}=words.topics[id];return {href:'#/'+id,title,text,topics:Object.entries(questions).map(([key,[question]])=>({href:'#/'+id+'/'+key,title:question}))};};
    return html`<${Fragment}>
      ${ui.heading({title:P.text(lang,'help'),intro:words.intro})}
      ${ui.contents({sections:AINOW_HELP_CONTENT.sections.map(({id,topics})=>({id:'help-'+id,title:sectionName(lang,id),chapters:topics.map(chapter)}))})}
      <section className="ainow-starts"><h2>${P.text(lang,'contact')}</h2><p className="ainow-page-intro">${P.text(lang,'contactText')} <a href="mailto:contact@ainow.mk">contact@ainow.mk</a></p></section>
    <//>`;
  }
  function HelpTopic({lang,ui,t,topic}){
    const words=AINOW_HELP_CONTENT[lang],own=words.topics[topic.id],Reference=topic.id.startsWith('biz/')&&AINOW['src/help'].GUIDE_PAGES[topic.id.slice(4)];
    const steps=topic.id==='edu/intro'?tour(lang):own.steps,near=other=>other&&{href:'#/'+other.id,title:words.topics[other.id].title};
    return ui.article({
      back:{href:'#/overview',label:P.text(lang,'help')},title:own.title,body:html`<p>${own.text}</p>`,previous:near(topic.previous),next:near(topic.next),
      after:html`<${Fragment}>
        ${Reference&&html`<div className="ainow-starts"><${Reference} t=${t} lang=${lang}/></div>`}
        ${steps&&html`<div className="ainow-starts">${ui.steps({items:pairs(steps)})}</div>`}
        ${own.parts&&html`<div className="ainow-starts">${ui.rows({items:pairs(own.parts)})}</div>`}
        ${own.example&&html`<section className="ainow-starts"><h2>${words.example}</h2><div className="ainow-article-body"><p className="ainow-sample">${own.example}</p><h3>${words.check}</h3><p>${own.check}</p></div></section>`}
        ${own.open&&html`<div className="ainow-starts">${ui.actions({items:[{kind:'secondary',href:P.href(topic.open),label:own.open}]})}</div>`}
        ${own.questions&&html`<section className="ainow-starts"><h2>${words.questions}</h2>${ui.rows({items:Object.entries(own.questions).map(([key,[title,text]])=>({id:'question-'+key,title,text}))})}</section>`}
      <//>`
    });
  }

  function PlatformApp(){
    const {lang,setLang,t}=useLanguage(),ui=AINOWUi.create(React.createElement,lang),main=useRef(null);
    const [current,setCurrent]=useState(address),[menu,setMenu]=useState(false),[theme,setTheme]=useState(storedTheme),[outcome,setOutcome]=useState('');
    const topic=page==='help'&&findTopic(current),aboutId=[...aboutPages.keys()].find(id=>current==='page/'+id)||'about';
    const aboutName=id=>aboutPages.get(id)?t(aboutPages.get(id)):P.text(lang,id);
    const title=topic?AINOW_HELP_CONTENT[lang].topics[topic.id].title:page==='about'?aboutName(aboutId):P.text(lang,page);
    const left=useRef(null),places=useRef({});
    useStorageSync(themes,values=>setTheme(themes.map(key=>values[key]).find(Boolean)==='dark'?'dark':'light'));
    useEffect(()=>{
      if('scrollRestoration' in history)history.scrollRestoration='manual';
      const change=()=>{places.current[left.current]=scrollY;setCurrent(address());setMenu(false);};
      addEventListener('hashchange',change);return()=>removeEventListener('hashchange',change);
    },[]);
    useEffect(()=>{document.documentElement.lang=lang;document.title=title+' · AINOW';},[lang,title]);
    useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark');},[theme]);
    useEffect(()=>{
      const from=left.current,question=topic&&document.getElementById('question-'+topic.question);left.current=current;
      const back=from&&page==='help'&&!topic&&[...main.current.querySelectorAll('a')].find(link=>link.getAttribute('href')==='#/'+from);
      const target=question||back||from&&main.current.querySelector('h1');
      if(!target)return;
      if(target!==back)target.tabIndex=-1;
      if(question)question.scrollIntoView();else scrollTo(0,back?places.current[current]||0:0);
      target.focus({preventScroll:true});
    },[current]);
    useEffect(()=>{
      const link=document.querySelector('.ainow-sidebar-context [aria-current=page]'),panel=link?.closest('.ainow-sidebar-scroll');
      if(panel)panel.scrollTop+=link.getBoundingClientRect().top-panel.getBoundingClientRect().top-panel.clientHeight/2;
    },[current]);
    const changeLanguage=value=>setOutcome(setLang(value)===false?'failed':'saved');
    const changeTheme=value=>{setTheme(value);try{for(const key of themes)localStorage.setItem(key,value);setOutcome('saved');}catch(_){setOutcome('failed');}};
    const groups=page==='settings'?[{title:ui.text('workspaces'),items:workspaces.map(([id,key,mark])=>({href:P.href(id+'/index.html'),icon:mark,label:P.text(lang,key)}))}]
      :page==='help'?AINOW_HELP_CONTENT.sections.map(({id,topics})=>({title:sectionName(lang,id),items:topics.map(item=>({href:'#/'+item.id,label:AINOW_HELP_CONTENT[lang].topics[item.id].title,active:item.id===topic?.id}))}))
      :[{title:P.text(lang,'about'),items:[...aboutPages.keys()].map(id=>({href:'#/page/'+id,label:aboutName(id),active:id===aboutId}))}];
    const content=page==='settings'?html`<${AINOWSettings} lang=${lang} setLang=${changeLanguage} theme=${theme} setTheme=${changeTheme} outcome=${outcome}/>`
      :topic?html`<${HelpTopic} lang=${lang} ui=${ui} t=${t} topic=${topic}/>`
      :page==='help'?html`<${HelpContents} lang=${lang} ui=${ui}/>`
      :html`<${AINOW['src/StaticPages'].StaticPage} page=${aboutId}/>`;
    return html`<div className="ainow-app platform-pages">
      <${Header} workspace="platform" homeHref=${P.href('index.html')} languageControl=${{lang,setLang:changeLanguage}} currentTheme=${theme} onThemeToggle=${()=>changeTheme(theme==='dark'?'light':'dark')} onMenuClick=${()=>setMenu(true)}/>
      <div className="ainow-app-body">
        <${SidebarWrapper} isOpen=${menu} onClose=${()=>setMenu(false)} showNavigation=${false} active=${page}>
          ${groups.map(group=>html`<${Fragment} key=${group.title}>${ui.linkGroup(group)}<//>`)}
        <//>
        <main ref=${main} id="platform-main" className="ainow-main" tabIndex="-1">${content}</main>
      </div>
      <${Footer}/>
    </div>`;
  }
  ReactDOMClient.createRoot(document.getElementById('root')).render(html`<${PlatformApp}/>`);
})();
