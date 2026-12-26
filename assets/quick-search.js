(function(){
  'use strict';
  const P=window.AINOWPlatform,N=window.AINOWNavigation,U=window.AINOWUi,h=U.markup,own=document.currentScript.src;
  const labels={
    en:{asked:'What are you looking for?',example:'For example',pages:'Pages',more:'More in {page}',none:'Nothing found for “{words}”',other:'Try other words, for example',failed:'The search list did not load',retry:'Try again'},
    mk:{asked:'Што барате?',example:'На пример',pages:'Страници',more:'Повеќе во „{page}“',none:'Нема ништо за „{words}“',other:'Пробајте со други зборови, на пример',failed:'Списокот за пребарување не се вчита',retry:'Обидете се пак'},
    sq:{asked:'Çfarë kërkoni?',example:'Për shembull',pages:'Faqe',more:'Më shumë te “{page}”',none:'Nuk u gjet asgjë për “{words}”',other:'Provoni me fjalë të tjera, për shembull',failed:'Lista e kërkimit nuk u ngarkua',retry:'Provoni përsëri'}
  };
  const examples={en:['lesson plan','email','translate','meeting'],mk:['план за час','е-маил','превод','состанок'],sq:['plan mësimi','email','përkthim','takim']};
  const topics={
    settings:{en:'language theme dark light backup restore data',mk:'јазик тема темна светла копија враќање податоци',sq:'gjuha tema e errët e çelët kopje rikthim të dhëna'},
    help:{en:'how to use questions install offline',mk:'како се користи прашања инсталација офлајн',sq:'si përdoret pyetje instalim offline'},
    about:{en:'AINOW Society programme services contact',mk:'AINOW Society програма услуги контакт',sq:'AINOW Society programi shërbime kontakt'}
  };
  const shown=4;
  const word=(lang,key,parts={})=>(labels[lang]||labels.en)[key].replace(/\{(\w+)\}/g,(match,name)=>parts[name]??match);
  const pick=(value,lang)=>Array.isArray(value)?value[P.languages.findIndex(language=>language.code===lang)]:value;
  const every=value=>[].concat(value).join(' '),code=encodeURIComponent;

  const kinds=[
    {id:'lessons',place:'edu',page:'prompts',read:(index,lang)=>index.lessons[lang].map(([id,title,tags,inside])=>({title,tags,inside,hash:'#/prompt/'+code(id)}))},
    {id:'tools',place:'edu',page:'tools',read:(index,lang)=>index.tools.map(([title,text])=>({title,text:pick(text,lang),hash:'#/tools?q='+code(title)}))},
    {id:'terms',place:'edu',page:'glossary',read:(index,lang)=>index.terms.map(([,term,text])=>({title:pick(term,lang),text:pick(text,lang),tags:every(term),hash:'#/glossary?q='+code(pick(term,lang))}))},
    {id:'guide',place:'edu',page:'guide',list:false,read:(index,lang)=>index.guide[lang].map(([chapter,topic,title,text])=>({title,text,hash:'#/guide/'+code(chapter)+(topic&&'/'+code(topic))}))},
    {id:'prompts',place:'biz',page:'prompts',read:(index,lang)=>Object.entries(index.prompts).flatMap(([category,prompts])=>prompts.map(([id,title,tags,inside])=>({title:pick(title,lang),tags:every(tags)+' '+(title===pick(title,lang)?'':every(title)+' ')+category,inside:every(inside),hash:'#/prompt/'+code(category)+'/'+code(id)})))},
    {id:'roles',place:'biz',page:'agents',read:(index,lang)=>index.roles.map(([id,,name,text,tags])=>({title:pick(name,lang),text:pick(text,lang),tags:every(name)+' '+every(tags),hash:'#/agent/'+code(id)}))},
    {id:'situations',place:'biz',page:'playbooks',read:(index,lang)=>index.situations.map(([hash,title,text])=>({title:pick(title,lang),text:pick(text,lang),tags:every(title),hash}))},
    ...['dev-guides','dev-tools','dev-skills','dev-connectors','dev-workflows'].map(id=>({id,place:'dev',page:id,list:id!=='dev-guides',read:(index,lang)=>index.development[id].map(([entry,title,text])=>({title:pick(title,lang),text:text&&pick(text,lang),tags:every(title),hash:'#/entry/'+code(entry)}))}))
  ].map(kind=>{
    const page=N.primary[kind.place].find(item=>item.id===kind.page),file=P.href(page.file.split(/[?#]/)[0]);
    return Object.freeze({...kind,label:page.label,icon:page.icon,file,library:kind.list===false?'':file+'#/'+kind.page});
  });

  const pages=lang=>[
    ...U.places.flatMap(({id:place,icon})=>[...N.primary[place],...N.utilities[place].filter(item=>item.file)].map(item=>item.id==='home'
      ?{place,icon,title:U.text(lang,place),text:U.text(lang,place+'For'),href:P.href(item.file)}
      :{place,icon:item.icon,title:N.text(lang,item.label),text:U.text(lang,place),tags:U.text(lang,place),href:P.href(item.file)})),
    ...P.pages.filter(page=>topics[page.id]).map(page=>({place:'',icon:page.icon,title:P.text(lang,page.id),text:'',tags:topics[page.id][lang],href:P.href(page.id)}))
  ].map(page=>({tags:'',inside:'',...page,kind:'pages'}));

  const lists={},fields={title:item=>item.title,tags:item=>item.tags,body:item=>item.text+' '+item.inside};
  function entries(index,lang){
    return lists[lang]??=[...pages(lang),...kinds.flatMap(kind=>kind.read(index,lang).map(({hash,title,text='',tags='',inside=''})=>({kind:kind.id,place:kind.place,icon:kind.icon,title,text,tags,inside,href:kind.file+hash})))];
  }
  const finders={};
  function find(index,words,{lang='en',place=''}={}){
    if(!words.trim())return {total:0,groups:[],also:[],partial:false};
    const found=(finders[lang]??=window.AINOWSearch.create(entries(index,lang),fields)).find(words,{lang}),groups=new Map();
    for(const item of found.items){
      if(!groups.has(item.kind)){const kind=kinds.find(({id})=>id===item.kind);groups.set(item.kind,{id:item.kind,place:item.place,label:kind?.label,library:kind?.library,items:[]});}
      groups.get(item.kind).items.push(item);
    }
    const rank=group=>group.id==='pages'?0:group.place===place?1:group.place==='dev'?3:2;
    return {total:found.items.length,also:found.also,partial:found.partial,groups:[...groups.values()].sort((a,b)=>rank(a)-rank(b)).map(({items,library,...group})=>({...group,items:items.slice(0,shown),more:library&&items.length>shown?library+'?q='+code(words.trim()):''}))};
  }

  const option=(index,active,{href,icon,title,text},className='')=>h('a',{id:'quick-option-'+index,role:'option',href,tabIndex:-1,'aria-selected':index===active,className:'ainow-finder-option'+className},icon||null,h('span',null,h('strong',null,title),text?h('small',null,text):null));
  const suggestions=(lang,title)=>h('div',{className:'ainow-finder-examples'},h('p',{className:'ainow-menu-label'},title),h('div',{className:'ainow-actions'},...examples[lang].map(example=>h('button',{type:'button',className:'ainow-button is-secondary','data-ui-action':'example','data-ui-value':example},example))));

  function frame(lang){
    const ui=U.create(h,lang),close=U.text(lang,'close');
    return h('section',{className:'ainow-finder',role:'dialog','aria-modal':'true','aria-label':U.text(lang,'searchAll'),tabIndex:-1},
      h('div',{className:'ainow-finder-top'},
        h('label',{className:'ainow-search-field'},ui.icon('Search'),h('input',{type:'search',role:'combobox','aria-label':U.text(lang,'searchAll'),'aria-controls':'quick-results','aria-expanded':false,'aria-autocomplete':'list',placeholder:word(lang,'asked'),autoComplete:'off',spellcheck:'false','data-dialog-focus':'','data-ui-input':'words'})),
        h('button',{type:'button',className:'ainow-action-control','aria-label':close,title:close,'data-ui-action':'close'},ui.icon('X'))),
      h('div',{className:'ainow-finder-body',tabIndex:0}),
      h('p',{className:'ainow-visually-hidden',role:'status'}));
  }

  function results({lang,words='',place='',found,problem=false}){
    const ui=U.create(h,lang),asked=words.trim();
    if(asked&&problem)return ui.notice({tone:'problem',title:word(lang,'failed'),text:[],action:{id:'retry',label:word(lang,'retry')}});
    if(asked&&!found)return h('div',{'aria-busy':'true'},ui.loading());
    if(asked&&!found.groups.length)return h('div',{className:'ainow-finder-none'},h('p',null,word(lang,'none',{words:asked})),suggestions(lang,word(lang,'other')));
    const near=pages(lang).filter(page=>!place||page.place===place),groups=asked?found.groups:[{id:'pages',place,items:near.filter(page=>place||page.place===''||page.text===U.text(lang,page.place+'For'))}];
    let index=0;
    const active=asked?0:-1,note=asked&&ui.searchNote(found);
    const list=groups.map(group=>{
      const name=group.id==='pages'?word(lang,'pages'):N.text(lang,group.label),id='quick-group-'+group.id;
      return h('div',{role:'group','aria-labelledby':id,'data-accent':group.id==='pages'?null:group.place},
        h('p',{id,className:'ainow-menu-label'},name,group.id==='pages'?null:h('span',null,U.text(lang,group.place))),
        ...group.items.map(item=>option(index++,active,{...item,icon:ui.icon(item.icon)})),
        group.more?option(index++,active,{href:group.more,title:word(lang,'more',{page:name})},' is-more'):null);
    });
    return h('div',null,asked?null:suggestions(lang,word(lang,'example')),note?h('p',{className:'ainow-finder-note'},note):null,h('div',{id:'quick-results',role:'listbox','aria-label':U.text(lang,'searchAll')},...list));
  }

  function step(key,active,total){
    if(!total||!['ArrowDown','ArrowUp'].includes(key))return null;
    return key==='ArrowDown'?(active+1)%total:(active<1?total:active)-1;
  }

  function asks({key,code='',target,ctrlKey,metaKey,altKey,shiftKey,defaultPrevented}){
    if(defaultPrevented||altKey||target.closest?.('[role="dialog"]'))return null;
    if(ctrlKey||metaKey)return !shiftKey&&(code||'Key'+key.toUpperCase())==='KeyK'?'all':null;
    return key==='/'&&!target.isContentEditable&&!['INPUT','TEXTAREA','SELECT'].includes(target.tagName)?'page':null;
  }

  const waiting={};
  const need=(file,name)=>window[name]?Promise.resolve():waiting[file]??=new Promise((ready,fail)=>{
    const script=document.createElement('script');
    script.src=own.replace('quick-search.js',file);
    script.onload=ready;
    script.onerror=()=>{delete waiting[file];script.remove();fail(new Error(file));};
    document.head.append(script);
  });
  const load=()=>Promise.all([need('search.js','AINOWSearch'),need('search-index.js','AINOW_SEARCH_INDEX')]);

  let shownNow=false;
  function show(){
    if(shownNow)return;
    shownNow=true;
    const lang=P.language(),place=location.pathname.match(/\/(edu|biz|dev)\/[^/]*$/)?.[1]||'',overlay=document.createElement('div');
    overlay.className='ainow-reader-overlay ainow-finder-overlay no-print';
    overlay.innerHTML=String(frame(lang));
    document.body.append(overlay);
    const panel=overlay.firstElementChild,field=panel.querySelector('input'),body=panel.querySelector('.ainow-finder-body'),status=panel.querySelector('[role=status]');
    let active=-1,problem=false,timer;
    const options=()=>[...body.querySelectorAll('[role=option]')];
    const mark=next=>{
      active=next;
      options().forEach((node,index)=>node.setAttribute('aria-selected',String(index===next)));
      if(next<0)field.removeAttribute('aria-activedescendant');else field.setAttribute('aria-activedescendant','quick-option-'+next);
    };
    const draw=()=>{
      const words=field.value,index=window.AINOW_SEARCH_INDEX,found=words.trim()&&index&&window.AINOWSearch?find(index,words,{lang,place}):undefined;
      body.innerHTML=String(results({lang,words,place,found,problem}));
      body.scrollTop=0;
      const total=options().length;
      field.setAttribute('aria-expanded',String(total>0));
      mark(words.trim()&&total?0:-1);
      status.textContent=!found?'':found.groups.length?U.count(lang,'results',found.total):word(lang,'none',{words:words.trim()});
    };
    const prepare=()=>{problem=false;draw();load().catch(()=>{problem=true;}).then(()=>{if(shownNow&&field.value.trim())draw();});};
    const release=U.hold(panel,()=>close());
    const close=()=>{clearTimeout(timer);shownNow=false;overlay.remove();release();};
    U.listen(panel,{
      close,retry:prepare,
      example:value=>{field.value=value;field.focus();draw();},
      words:()=>{clearTimeout(timer);timer=setTimeout(draw,120);}
    });
    overlay.addEventListener('click',event=>{
      const opens=event.target.closest('[role=option]')&&!(event.ctrlKey||event.metaKey||event.shiftKey);
      if(opens||event.target===overlay)close();
    });
    panel.addEventListener('keydown',event=>{
      if(event.target!==field)return;
      const next=step(event.key,active,options().length);
      if(next!==null){event.preventDefault();mark(next);options()[next].scrollIntoView({block:'nearest'});}
      else if(event.key==='Enter'){event.preventDefault();clearTimeout(timer);if(field.value.trim()&&active<0)draw();options()[active]?.click();}
    });
    body.addEventListener('pointermove',event=>{const next=options().indexOf(event.target.closest('[role=option]'));if(next>=0&&next!==active)mark(next);});
    prepare();
  }

  document.addEventListener('click',event=>{if(event.target.closest?.('[data-quick-search]'))show();});
  for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{if(event.target.closest?.('[data-quick-search]'))load().catch(()=>{});});
  window.addEventListener('keydown',event=>{
    const wanted=asks(event);
    if(!wanted)return;
    event.preventDefault();
    const field=wanted==='page'&&[...document.querySelectorAll('main [data-ui-input=search]')].find(node=>node.offsetParent!==null);
    if(field)field.focus();else show();
  });

  window.AINOWQuickSearch=Object.freeze({examples,entries,find,frame,results,step,asks,show});
})();
