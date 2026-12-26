(function(){
  'use strict';
  const {useEffect}=React;
  const html=htm.bind(React.createElement);
  const {Header}=AINOW['src/components/layout/Header'];
  const {SidebarWrapper}=AINOW['src/components/layout/Sidebar'];
  const {Footer}=AINOW['src/components/layout/Footer'];
  const core=AINOWDevCore,data=AINOW_DEV_DATA,items=data.library.items;
  const collections=Object.freeze({'dev-guides':'BookOpen','dev-tools':'Cpu','dev-skills':'Blocks','dev-connectors':'Network','dev-workflows':'GitBranch'});
  const topics=Object.freeze({code:'CodeXml',design:'Palette',quality:'ShieldCheck',cloud:'Cloud',data:'Database',content:'FileText',product:'Briefcase',workflow:'Workflow'});
  const guides=Object.freeze({'ai-model':'Brain','ai-stack':'Layers','choose-your-tool':'Compass','design-to-code':'Palette','project-context':'FolderTree','skills-explained':'Blocks','mcp-explained':'Network','mcp-remote':'Cloud','mcp-local':'Terminal','skill-authoring':'FileCode2','choose-stack':'GitBranch','workflow-quality':'ShieldCheck','first-small-build':'Rocket'});
  const isRead=(state,id)=>state.read.some(mark=>mark.slice(3)===id);
  window.AINOWDevUi=Object.freeze({collections,topics,guides,isRead});

  function Chapters({c}) {
    const ui=AINOWUi.create(React.createElement,c.lang),current=c.entry?.id;
    useEffect(()=>{
      const link=document.querySelector('.ainow-sidebar-context [aria-current=page]'),panel=link?.closest('.ainow-sidebar-scroll');
      if(panel)panel.scrollTop+=link.getBoundingClientRect().top-panel.getBoundingClientRect().top-panel.clientHeight/2;
    },[current]);
    const chapter=entry=>{
      const done=isRead(c.state,entry.id);
      return {href:'#/entry/'+entry.id,active:entry.id===current,icon:done?'Check':'FileText',label:done?[c.t(entry.title),html`<span key="read" className="ainow-visually-hidden"> (${ui.text('read')})</span>`]:c.t(entry.title)};
    };
    return Object.entries(data.library.guideParts).map(([part,title])=>html`<${React.Fragment} key=${part}>${ui.linkGroup({title:c.t(title),items:items.filter(x=>x.kind==='dev-guides'&&x.part===part).map(chapter)})}</${React.Fragment}>`);
  }

  function Filters({c,active,close}) {
    const ui=AINOWUi.create(React.createElement,c.lang),f=c.filter(active),t=c.tr,full=core.browse(items,active);
    const count=choice=>core.matches(full,{...choice,saved:c.state.saved,read:c.state.read}).length;
    const choose=patch=>{c.setFilter(active,patch);if(c.entry)location.hash='/'+active;close();};
    const group=(name,title,choices)=>ui.filterGroup({title,onChoose:id=>choose({[name]:f[name]===id?'':id}),items:choices.map(([id,label])=>({id,label,active:(f[name]||'')===id,count:count({[name]:id})})).filter(x=>x.count||name!=='topic')});
    return html`<${React.Fragment}>
      ${group('status',t('Show','Прикажи','Shfaq'),[['',t('All','Сите','Të gjitha')],['saved',ui.text('saved')],['unread',t('Unread','Непрочитани','Të palexuara')],['read',t('Read','Прочитани','Të lexuara')]])}
      ${active==='dev-connectors'&&group('place',t('Where it runs','Каде работи','Ku punon'),[['online',t('Online','Онлајн','Në internet')],['local',t('On your computer','На вашиот компјутер','Në kompjuterin tuaj')]])}
      ${active!=='dev-tools'&&group('topic',ui.text('tags'),Object.entries(data.library.topics).map(([id,title])=>[id,c.t(title)]))}
    </${React.Fragment}>`;
  }

  window.AINOWDevShell=function({c,active,menu,setMenu,theme,onTheme,children}){
    const close=()=>setMenu(false),isCollection=['dev-tools','dev-skills','dev-connectors','dev-workflows'].includes(active);
    const counts=Object.fromEntries([...data.library.categories.map(category=>[category.id,core.browse(items,category.id).length]),['saved',c.state.saved.length]]);
    return html`<div className="ainow-app dev-shell">
      <${Header} labels=${{notes:AINOWNavigation.text(c.lang,'notes')}} workspace="dev" languageControl=${{lang:c.lang,setLang:c.setLang}} homeHref="#/home" currentTheme=${theme} onThemeToggle=${onTheme} onMenuClick=${()=>setMenu(true)} onScratchpad=${c.openScratchpad}/>
      <div className="ainow-app-body">
        <${SidebarWrapper} isOpen=${menu} onClose=${close} workspace="dev" onNotes=${c.openScratchpad} active=${active} counts=${counts}>
          ${active==='dev-guides'&&html`<${Chapters} c=${c}/>`}
          ${isCollection&&html`<${Filters} c=${c} active=${active} close=${close}/>`}
        </${SidebarWrapper}>
        <main id="main-content" className="ainow-main" tabIndex="-1">${children}</main>
      </div>
      <${Footer}/>
    </div>`;
  };
})();
