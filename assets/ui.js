(function(){
  'use strict';
  const P=window.AINOWPlatform;
  const labels={
    en:{skip:'Skip to content',workspaces:'Workspaces',searchAll:'Search everywhere',searchPage:'Search on this page',steps:'Steps',stepCurrent:'Current step',stepSeen:'Seen',stepOpen:'Coming next',edu:'Education',eduFor:'For teachers, schools and universities',biz:'Business',bizFor:'For everyday work tasks',dev:'Development',devFor:'For building with AI tools',suggested:'Suggested first',categoryOrder:'Category',details:'Fill in for your case',detailsHint:'The text changes as you type. Leave out names, personal numbers and other personal data. Add a long text or a file later, in the AI app.',addNotes:'Add to notes',share:'Copy link',close:'Close',choose:'Choose',tags:'Topics',view:'View',grid:'Grid view',list:'List view',table:'Table view',filters:'Filters',clear:'Clear filters',remove:'Remove filter: {name}',sort:'Sort order',copy:'Copy',copied:'Copied',copyFailed:'Copying did not work. Select the text and copy it.',save:'Save',saved:'Saved',outOf:'of',pages:'Pages',page:'Page',previous:'Previous page',next:'Next page',loading:'Loading…',emptyTitle:'Nothing matches',emptyText:'Try a shorter search or clear the filters.',savedTitle:'Nothing saved yet',savedText:'Select the heart on an item to keep it here.',savedDamaged:'Your saved list cannot be read, so it was not changed. You can reset it in Settings.',bestMatch:'Best match',nameOrder:'Name A–Z',original:'Original order',alsoSearched:'Also searched: {words}',mostWords:'No item has every word. These have most of them.',question:'Question {n} of {total}',step:'Step {n} of {total}',right:'Correct',rightAnswer:'Correct answer',wrong:'Not correct',read:'Read',previousRead:'Previous',nextRead:'Next',continueReading:'Continue reading',letters:'Go to a letter',newTab:'opens in a new tab'},
    mk:{skip:'Прескокни до содржината',workspaces:'Простори',searchAll:'Пребарајте насекаде',searchPage:'Пребарување на страницата',steps:'Чекори',stepCurrent:'Тековен чекор',stepSeen:'Прегледан',stepOpen:'Следува',edu:'Образование',eduFor:'За наставници, училишта и универзитети',biz:'Бизнис',bizFor:'За секојдневни работни задачи',dev:'Развој',devFor:'За создавање со ВИ алатки',suggested:'Прво предложените',categoryOrder:'Категорија',details:'Пополнете за вашиот случај',detailsHint:'Текстот се менува додека пишувате. Не внесувајте имиња, матични броеви и други лични податоци. Долг текст или датотека додајте подоцна, во ВИ апликацијата.',addNotes:'Додај во белешки',share:'Копирај линк',close:'Затвори',choose:'Изберете',tags:'Теми',view:'Приказ',grid:'Приказ во картички',list:'Приказ во листа',table:'Приказ во табела',filters:'Филтри',clear:'Исчисти филтри',remove:'Отстрани филтер: {name}',sort:'Редослед',copy:'Копирај',copied:'Копирано',copyFailed:'Копирањето не успеа. Означете го текстот и копирајте го.',save:'Зачувај',saved:'Зачувано',outOf:'од',pages:'Страници',page:'Страница',previous:'Претходна страница',next:'Следна страница',loading:'Се вчитува…',emptyTitle:'Нема резултати',emptyText:'Пробајте пократко пребарување или исчистете ги филтрите.',savedTitle:'Сѐ уште немате ништо зачувано',savedText:'Изберете го срцето кај она што сакате да го зачувате тука.',savedDamaged:'Вашата листа со зачувани записи не може да се прочита, па не е променета. Можете да ја исчистите во Поставки.',bestMatch:'Најсоодветни',nameOrder:'Име А–Ш',original:'Изворен редослед',alsoSearched:'Пребарано е и: {words}',mostWords:'Нема резултат со сите зборови. Овие ги содржат повеќето од нив.',question:'Прашање {n} од {total}',step:'Чекор {n} од {total}',right:'Точно',rightAnswer:'Точен одговор',wrong:'Неточно',read:'Прочитано',previousRead:'Претходно',nextRead:'Следно',continueReading:'Продолжете со читање',letters:'Одете на буква',newTab:'се отвора во нова картичка'},
    sq:{skip:'Kalo te përmbajtja',workspaces:'Hapësirat',searchAll:'Kërkoni kudo',searchPage:'Kërkimi në këtë faqe',steps:'Hapat',stepCurrent:'Hapi aktual',stepSeen:'I shikuar',stepOpen:'Vjen më pas',edu:'Arsimi',eduFor:'Për mësues, shkolla dhe universitete',biz:'Biznesi',bizFor:'Për detyrat e përditshme të punës',dev:'Zhvillimi',devFor:'Për të ndërtuar me mjete të IA-së',suggested:'Të sugjeruarat së pari',categoryOrder:'Kategoria',details:'Plotësoni për rastin tuaj',detailsHint:'Teksti ndryshon ndërsa shkruani. Mos shkruani emra, numra personalë dhe të dhëna të tjera personale. Tekstin e gjatë ose skedarin shtojeni më vonë, në aplikacionin me IA.',addNotes:'Shto te shënimet',share:'Kopjo lidhjen',close:'Mbyll',choose:'Zgjidhni',tags:'Temat',view:'Pamja',grid:'Pamje me karta',list:'Pamje në listë',table:'Pamje në tabelë',filters:'Filtrat',clear:'Pastro filtrat',remove:'Hiq filtrin: {name}',sort:'Renditja',copy:'Kopjo',copied:'U kopjua',copyFailed:'Kopjimi nuk funksionoi. Zgjidhni tekstin dhe kopjojeni.',save:'Ruaj',saved:'Të ruajtura',outOf:'nga',pages:'Faqet',page:'Faqja',previous:'Faqja e mëparshme',next:'Faqja tjetër',loading:'Po ngarkohet…',emptyTitle:'Nuk ka rezultate',emptyText:'Provoni një kërkim më të shkurtër ose pastroni filtrat.',savedTitle:'Ende nuk keni ruajtur asgjë',savedText:'Zgjidhni zemrën te një element për ta ruajtur këtu.',savedDamaged:'Lista juaj e ruajtur nuk mund të lexohet, prandaj nuk u ndryshua. Mund ta pastroni te Cilësimet.',bestMatch:'Përputhja më e mirë',nameOrder:'Emri A–Z',original:'Renditja fillestare',alsoSearched:'U kërkua edhe: {words}',mostWords:'Asnjë element nuk i ka të gjitha fjalët. Këto kanë shumicën e tyre.',question:'Pyetja {n} nga {total}',step:'Hapi {n} nga {total}',right:'E saktë',rightAnswer:'Përgjigjja e saktë',wrong:'E pasaktë',read:'E lexuar',previousRead:'E mëparshmja',nextRead:'Tjetra',continueReading:'Vazhdoni leximin',letters:'Shkoni te një shkronjë',newTab:'hapet në një skedë të re'}
  };
  const counted={
    en:{results:['{n} result','{n} results'],blanks:['{n} blank to fill','{n} blanks to fill'],questions:['{n} question','{n} questions'],prompts:['{n} prompt','{n} prompts'],agents:['{n} agent','{n} agents'],situations:['{n} situation','{n} situations'],skills:['{n} skill','{n} skills'],connectors:['{n} connector','{n} connectors'],workflows:['{n} workflow','{n} workflows'],tools:['{n} tool','{n} tools'],terms:['{n} term','{n} terms'],chapters:['{n} chapter','{n} chapters'],topics:['{n} topic','{n} topics'],materials:['{n} material','{n} materials'],items:['{n} item','{n} items'],points:['{n} point','{n} points'],pages:['{n} page','{n} pages'],lasting:['{n} minute','{n} minutes'],minutes:['{n} minute read','{n} minute read']},
    mk:{results:['{n} резултат','{n} резултати'],blanks:['{n} празно место','{n} празни места'],questions:['{n} прашање','{n} прашања'],prompts:['{n} промпт','{n} промптови'],agents:['{n} агент','{n} агенти'],situations:['{n} ситуација','{n} ситуации'],skills:['{n} skill','{n} skills'],connectors:['{n} connector','{n} connectors'],workflows:['{n} работен процес','{n} работни процеси'],tools:['{n} алатка','{n} алатки'],terms:['{n} поим','{n} поими'],chapters:['{n} поглавје','{n} поглавја'],topics:['{n} тема','{n} теми'],materials:['{n} материјал','{n} материјали'],items:['{n} запис','{n} записи'],points:['{n} бод','{n} бода'],pages:['{n} страница','{n} страници'],lasting:['{n} минута','{n} минути'],minutes:['{n} минута читање','{n} минути читање']},
    sq:{results:['{n} rezultat','{n} rezultate'],blanks:['{n} vend bosh','{n} vende bosh'],questions:['{n} pyetje','{n} pyetje'],prompts:['{n} prompt','{n} prompte'],agents:['{n} agjent','{n} agjentë'],situations:['{n} situatë','{n} situata'],skills:['{n} skill','{n} skills'],connectors:['{n} connector','{n} connectors'],workflows:['{n} rrjedhë pune','{n} rrjedha pune'],tools:['{n} mjet','{n} mjete'],terms:['{n} term','{n} terma'],chapters:['{n} kapitull','{n} kapituj'],topics:['{n} temë','{n} tema'],materials:['{n} material','{n} materiale'],items:['{n} element','{n} elemente'],points:['{n} pikë','{n} pikë'],pages:['{n} faqe','{n} faqe'],lasting:['{n} minutë','{n} minuta'],minutes:['{n} minutë lexim','{n} minuta lexim']}
  };
  const text=(lang,key)=>(labels[lang]||labels.en)[key]??labels.en[key]??key;
  const number=P.number;
  const fill=(value,parts)=>value.replace(/\{(\w+)\}/g,(match,name)=>name in parts?parts[name]:match);
  function count(lang,key,value){
    const forms=(counted[lang]||counted.en)[key]||['{n} '+key,'{n} '+key];
    return fill(forms[new Intl.PluralRules(lang).select(value)==='one'?0:1],{n:number(lang,value)});
  }

  class Markup{constructor(value){this.value=value;}toString(){return this.value;}}
  const escape=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const attributes={className:'class',htmlFor:'for',tabIndex:'tabindex',autoComplete:'autocomplete',maxLength:'maxlength'};
  const empties=new Set(['input','img','br','hr']);
  const flatten=child=>Array.isArray(child)?child.map(flatten).join(''):child==null||typeof child==='boolean'?'':child instanceof Markup?child.value:escape(child);
  function markup(type,props,...children){
    let open='<'+type,inner='';
    for(const [name,value]of Object.entries(props||{})){
      if(name==='key'||name==='ref'||typeof value==='function'||value==null)continue;
      if(name==='dangerouslySetInnerHTML'){inner=value.__html;continue;}
      const state=/^(aria|data)-/.test(name);
      if(value===false&&!state)continue;
      open+=' '+(attributes[name]||name)+(value===true&&!state?'':'="'+escape(value)+'"');
    }
    return new Markup(open+'>'+(empties.has(type)?'':inner+flatten(children)+'</'+type+'>'));
  }

  const roles=/^(?:You are|You're|Act as|Вие сте|Ти си|Дејствувај како|Ju jeni|Ti je|Vepro si|Veproni si) [^.!?]{0,240}[.!?]\s+/u;
  function excerpt(value,limit=200){
    const flat=String(value??'').replace(/\s+/g,' ').trim(),task=flat.replace(roles,'');
    const shown=task.length>=40?task:flat;
    return shown.length<=limit?shown:shown.slice(0,limit).replace(/\s+\S*$/,'').replace(/[,;:.\s]+$/,'')+'…';
  }

  const places=[{id:'edu',icon:'GraduationCap'},{id:'biz',icon:'Briefcase'},{id:'dev',icon:'CodeXml'}];
  const viewIcons={grid:'LayoutGrid',list:'List',table:'TableProperties'};
  function pageWindow(page,pages){
    if(pages<=5)return Array.from({length:pages},(_,index)=>index+1);
    const shown=[...new Set([1,page-1,page,page+1,pages])].filter(value=>value>=1&&value<=pages).sort((a,b)=>a-b);
    return shown.flatMap((value,index)=>index&&value-shown[index-1]>1?[null,value]:[value]);
  }

  function create(h,lang='en'){
    const t=key=>text(lang,key);
    const icon=name=>h('span',{className:'ainow-ui-icon','aria-hidden':'true',dangerouslySetInnerHTML:{__html:P.icon(name)}});
    const control=(action,value,handler)=>({'data-ui-action':action,'data-ui-value':value,...(handler?{onClick:event=>handler(value,event)}:{})});
    const outside={target:'_blank',rel:'noopener'};
    const spoken=code=>code&&code!==lang?{lang:code}:{};
    const thenHeading=run=>run&&((...details)=>{run(...details);focusHeading();});
    const newTab=()=>h('span',{className:'ainow-visually-hidden'},' ('+t('newTab')+')');
    const paragraphs=value=>Array.isArray(value)?value.map(part=>typeof part==='string'?h('p',null,part):part):[typeof value==='string'?h('p',null,value):value];

    const button=({id='open',value='',label,fullLabel,icon:name,kind='primary',href,external=false,disabled=false,pressed,buttonRef,onSelect})=>{
      const className='ainow-button'+(kind==='primary'?'':' is-'+kind),content=[name?icon(name):null,label];
      if(href)return h('a',{className,href,...(external?outside:{}),...(onSelect?{onClick:event=>onSelect(value,event)}:{})},...content,external?newTab():null);
      return h('button',{type:'button',className,disabled,...(buttonRef?{ref:buttonRef}:{}),...(fullLabel?{'aria-label':fullLabel}:{}),...(pressed==null?{}:{'aria-pressed':pressed}),...control(id,value,onSelect)},...content);
    };

    const actions=({items})=>h('div',{className:'ainow-actions'},...items.filter(Boolean).map(button));

    const selectBox=(props,value,options)=>h('span',{className:'ainow-sort-control'},h('select',{...props,...(h===markup?{}:{value})},...options.map(option=>h('option',{value:option.id,...(h===markup&&String(option.id)===String(value)?{selected:true}:{})},option.label))),icon('ChevronDown'));
    const textBox=(props,value)=>h('textarea',{...props,...(h===markup?{}:{value})},...(h===markup?[value]:[]));

    const textEditor=({label,value,inputRef,maxLength,textLang,onChange})=>h('div',{className:'ainow-prompt-editor',...spoken(textLang)},textBox({...(inputRef?{ref:inputRef}:{}),'aria-label':label,maxLength,'data-ui-input':'text',...(onChange?{onChange:event=>onChange(event.target.value)}:{})},value));

    const workspaces=({current=''}={})=>h('div',{className:'ainow-popover-host'},
      h('button',{type:'button',className:'ainow-icon-control ainow-workspaces-trigger','data-header-control':'workspaces','aria-label':t('workspaces'),title:t('workspaces'),'aria-expanded':false,'aria-controls':'ainow-workspaces'},icon('Grip'),h('span',{className:'ainow-control-label'},t('workspaces'))),
      h('nav',{id:'ainow-workspaces',className:'ainow-popover ainow-workspaces','aria-label':t('workspaces'),hidden:true},
        ...places.map(place=>h('a',{key:place.id,href:P.href(place.id+'/index.html'),...(place.id===current?{'aria-current':'true'}:{})},icon(place.icon),h('span',null,h('strong',null,t(place.id)),h('small',null,t(place.id+'For'))),place.id===current?icon('Check'):null)),
        h('a',{href:P.href('index.html')},P.text(lang,'home'))));

    const searchAll=({wide=false}={})=>h('button',{type:'button',className:wide?'ainow-search-field ainow-search-open':'ainow-icon-control ainow-search-all','data-quick-search':'','aria-haspopup':'dialog',...(wide?{}:{'data-header-control':'search','aria-label':t('searchAll'),title:t('searchAll')})},
      icon('Search'),h('span',{className:'ainow-control-label'},t('searchAll')),h('kbd',{className:'ainow-search-key','aria-hidden':true},/Mac|iP/.test(window.navigator?.platform||'')?'⌘ K':'Ctrl K'));

    const languages=({onChoose}={})=>{
      const name=P.text(lang,'language')+': '+lang.toUpperCase();
      return h('div',{className:'ainow-popover-host'},
        h('button',{type:'button',id:'ainow-language',className:'ainow-icon-control ainow-language-trigger','data-header-control':'language','aria-label':name,title:name,'aria-expanded':false,'aria-controls':'ainow-languages'},icon('Globe'),h('span',{className:'ainow-language-code'},lang.toUpperCase())),
        h('div',{id:'ainow-languages',className:'ainow-popover ainow-languages',role:'group','aria-label':P.text(lang,'language'),hidden:true},
          ...P.languages.map(item=>h('button',{key:item.code,type:'button',lang:item.code,'aria-pressed':item.code===lang,...control('language',item.code,onChoose)},h('span',null,item.name),item.code===lang?icon('Check'):null))));
    };

    const header=({workspace='',homeHref,theme,search:searches=false,workspaces:places=true,notes,menu=false,onNotes,onLanguage,onTheme,onMenu})=>{
      const tool=(id,name,label,run,more)=>h('button',{type:'button',className:'ainow-icon-control','data-header-control':id,'aria-label':label,title:label,...control(id,'',run),...more},icon(name));
      const label=workspace.toUpperCase(),about=P.text(lang,'about');
      return h('div',{className:'ainow-header-inner'},
        h('button',{type:'button',className:'ainow-skip',...control('skip','',()=>focusHeading())},t('skip')),
        h(homeHref?'a':'span',{className:'ainow-brand',...(homeHref?{href:homeHref,'aria-label':('AINOW '+label).trim()}:{})},
          h('span',{className:'ainow-brand-logo',dangerouslySetInnerHTML:{__html:P.logo()}}),
          label?h('span',{className:'ainow-workspace-label'},label):null,
          homeHref?null:h('span',{className:'ainow-visually-hidden'},'AINOW')),
        h('div',{className:'ainow-header-actions'+(menu?' has-menu':'')},
          searches?searchAll():null,
          places?workspaces({current:workspace}):null,
          notes?tool('notes','NotebookPen',notes,onNotes):null,
          languages({onChoose:onLanguage}),
          tool('theme',theme==='dark'?'Sun':'Moon',P.text(lang,'theme'),onTheme),
          h('a',{className:'ainow-icon-control','data-header-control':'about',href:P.href('about'),'aria-label':about,title:about},icon('Info')),
          menu?tool('menu','Menu',P.text(lang,'menu'),onMenu,{className:'ainow-icon-control ainow-menu-trigger',...(typeof menu==='string'?{'aria-controls':menu,'aria-expanded':false}:{})}):null));
    };

    const heading=({title,intro})=>h('header',{className:'ainow-library-heading'},h('h1',{className:'ainow-page-title'},title),intro?h('p',{className:'ainow-page-intro'},intro):null);

    const search=({id,label,value,onChange,inputRef,shortcut})=>h('label',{className:'ainow-search-field'},icon('Search'),h('input',{id,ref:inputRef,type:'search','aria-label':label,placeholder:label,value,autoComplete:'off','data-ui-input':'search',...(onChange?{onChange:event=>onChange(event.target.value)}:{})}),shortcut?h('kbd',{className:'ainow-search-key','aria-hidden':true},shortcut):null);

    const filterButton=({expanded=false,active=0,onOpen})=>h('button',{type:'button',className:'ainow-button is-secondary ainow-filter-button','aria-expanded':expanded,...control('filters','',onOpen)},icon('Settings2'),t('filters'),active?h('span',{className:'ainow-filter-count'},number(lang,active)):null);

    const sort=({value,options,onChange})=>selectBox({'aria-label':t('sort'),'data-ui-input':'sort',...(onChange?{onChange:event=>onChange(event.target.value)}:{})},value,options);

    const filterGroup=({title,items,onChoose})=>h('div',{className:'ainow-filter-group',role:'group','aria-label':title},h('p',{className:'ainow-menu-label'},title),...items.map(item=>h('button',{type:'button',className:'ainow-menu-item','aria-pressed':Boolean(item.active),...control('filter',item.id,onChoose)},typeof item.icon==='string'?icon(item.icon):item.icon,h('span',null,item.label),item.count!=null?h('span',{className:'ainow-menu-count'},number(lang,item.count)):null)));

    const searchNote=({also=[],partial=false})=>partial?t('mostWords'):also.length?fill(t('alsoSearched'),{words:also.join(', ')}):null;

    const views=({value,onChange,options=[{id:'grid'},{id:'list'},{id:'table'}]})=>h('div',{className:'ainow-view-controls',role:'group','aria-label':t('view')},...options.map(({id,kind=id})=>h('button',{type:'button','aria-label':t(kind),title:t(kind),'aria-pressed':value===id,...control('view',id,onChange)},icon(viewIcons[kind]))));

    const summary=({count:shown,total,noun,filters=[],active=filters.length>0,onRemove,onClear,note})=>h('div',{className:'ainow-library-summary'},
      h('p',{role:'status'},total!=null&&total!==shown?number(lang,shown)+' '+t('outOf')+' '+count(lang,noun,total):count(lang,noun,shown),note?h('span',null,note):null),
      ...filters.map(filter=>h('button',{type:'button',className:'ainow-filter-chip','aria-label':fill(t('remove'),{name:filter.label}),...control('remove',filter.id,thenHeading(onRemove))},filter.label,icon('X'))),
      active?h('button',{type:'button',className:'ainow-button is-text',...control('clear','',thenHeading(onClear))},t('clear')):null);

    const card=({id,key=id,title,textLang,href,external=false,text:body,category,facts=[],copy=false,save=false,saved=false,level='h2',onOpen,onCopy,onSave})=>{
      const controls=[
        copy?h('button',{type:'button',className:'ainow-action-control','aria-label':t('copy')+': '+title,title:t('copy'),...control('copy',id,onCopy)},icon('Copy')):null,
        save?h('button',{type:'button',className:'ainow-action-control ainow-save-control','aria-label':t('save')+': '+title,title:t(saved?'saved':'save'),'aria-pressed':saved,...control('save',id,onSave)},icon('Heart')):null
      ].filter(Boolean);
      return h('article',{key,className:'ainow-template-card'},
        h(level,{className:'ainow-template-title'},href?h('a',{href,...spoken(textLang),...(external?outside:{}),...(onOpen?{onClick:event=>{if(!event.button&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey)onOpen(id,event);}}:{})},title,external?newTab():null):h('button',{type:'button',...spoken(textLang),...control('open',id,onOpen)},title)),
        body?h('p',{className:'ainow-template-preview',...spoken(textLang)},body):null,
        h('div',{className:'ainow-template-footer'},
          h('p',{className:'ainow-template-facts'},category?h('span',{className:'ainow-template-category'},category):null,...facts.filter(Boolean).map(fact=>h('span',null,fact))),
          controls.length?h('div',{className:'ainow-template-actions'},...controls):external?h('span',{className:'ainow-template-leave'},icon('ExternalLink')):null));
    };

    const grid=({view='grid',items,label})=>h('div',{className:'ainow-template-grid'+(view==='grid'?'':' is-'+view),...(label?{'aria-label':label}:{})},...items);

    const empty=({icon:name='SearchX',title,text:body,action,onAction})=>h('div',{className:'ainow-empty'},icon(name),h('h2',null,title),h('p',null,body),action?h('button',{type:'button',className:'ainow-button is-secondary',...control('clear','',thenHeading(onAction))},action):null);

    const loading=()=>h('div',{className:'ainow-loading',role:'status'},h('span',{className:'ainow-visually-hidden'},t('loading')),...Array.from({length:6},()=>h('span',{className:'ainow-skeleton','aria-hidden':'true'})));

    const pager=({page,pages,size,total,onPage})=>{
      if(pages<=1)return null;
      const step=(target,label,name,disabled)=>h('button',{type:'button',className:'ainow-page-control ainow-page-step','aria-label':label,title:label,disabled,...control('page',target,onPage)},icon(name));
      return h('nav',{className:'ainow-pagination','aria-label':t('pages')},
        h('p',null,number(lang,(page-1)*size+1)+'–'+number(lang,Math.min(page*size,total)),' '+t('outOf')+' ',number(lang,total)),
        h('div',null,step(page-1,t('previous'),'ChevronLeft',page<=1),
          ...pageWindow(page,pages).map(value=>value===null?h('span',{'aria-hidden':'true'},'…'):h('button',{type:'button',className:'ainow-page-control','aria-label':t('page')+' '+value,...(value===page?{'aria-current':'page'}:{}),...control('page',value,onPage)},number(lang,value))),
          step(page+1,t('next'),'ChevronRight',page>=pages)));
    };

    const directory=({items})=>h('ul',{className:'ainow-directory'},...items.map(item=>h('li',null,h('a',{href:item.href},item.icon?icon(item.icon):null,h('span',{className:'ainow-directory-text'},h('strong',null,item.title),item.text?h('span',null,item.text):null),item.note||item.count!=null?h('span',{className:'ainow-directory-count'},item.note||number(lang,item.count)):null))));

    const toast=({message='',visible=Boolean(message)})=>h('div',{role:'status','aria-live':'polite',className:'ainow-toast'+(visible?' is-visible':'')},message);

    const factsLine=(category,facts)=>category||facts.some(Boolean)?h('p',{className:'ainow-template-facts'},category?h('span',{className:'ainow-template-category'},category):null,...facts.filter(Boolean).map(fact=>h('span',null,fact))):null;

    const field=(item,index,value,onField,focus)=>{
      const id='prompt-variable-'+index,hint=!item.options&&item.hint,shared={id,'data-ui-input':'field','data-ui-name':item.blank,...(hint?{'aria-describedby':id+'-hint'}:{}),...(focus&&!index?{'data-dialog-focus':''}:{}),...(onField?{onChange:event=>onField(item.blank,event.target.value)}:{})};
      return h('div',{className:'ainow-field',key:item.blank},h('label',{htmlFor:id},item.name),hint?h('p',{id:id+'-hint',className:'ainow-field-hint'},hint):null,
        item.options?selectBox(shared,value,[{id:'',label:t('choose')},...item.options.map(option=>({id:option,label:option}))]):textBox({...shared,rows:1,autoComplete:'off'},value));
    };

    const apps=({onApp})=>{
      const {tools,ui}=window.AINOWPromptActions,said=ui(lang);
      return h('div',{className:'ainow-apps',role:'group','aria-label':said.choose},...tools.map(app=>h('button',{type:'button','aria-label':said.choose+' '+app.name,title:said.choose+' '+app.name,...control('app',app.id,onApp)},h('img',{src:P.href('assets/ai-apps/'+app.id+'.svg'),width:22,height:22,alt:'',className:/chatgpt|perplexity/.test(app.id)?'is-monochrome':null}),h('span',null,app.name))));
    };

    const reader=({title,textLang,category,facts=[],note,fields=[],values={},choice,body='',editing=false,draft='',canReset=false,tags=[],save=false,saved=false,notes=false,share=false,status,focusField=false,panelRef,editorRef,onClose,onSave,onNotes,onShare,onField,onEdit,onReset,onText,onCopy,onApp,onTag})=>{
      const words=window.AINOWPromptText.ui(lang),said=window.AINOWPromptActions.ui(lang),showFields=fields.length>0&&!editing,showChoice=Boolean(choice)&&!editing&&!canReset;
      const tool=(action,label,name,handler,extra={})=>h('button',{type:'button',className:'ainow-action-control','aria-label':label,title:label,...control(action,'',handler),...extra},icon(name));
      return h('div',{className:'ainow-reader-overlay',...(onClose?{onClick:event=>{if(event.target===event.currentTarget)onClose();}}:{})},
        h('section',{ref:panelRef,role:'dialog','aria-modal':'true','aria-labelledby':'ainow-reader-title',tabIndex:-1,className:'ainow-reader'+(showFields||showChoice?' has-fields':'')},
          h('div',{className:'ainow-reader-header'},
            h('div',{className:'ainow-reader-name'},h('h2',{id:'ainow-reader-title',...spoken(textLang),tabIndex:-1,...(focusField&&showFields?{}:{'data-dialog-focus':''})},title),factsLine(category,facts)),
            h('div',{className:'ainow-reader-tools'},
              save?tool('save',t(saved?'saved':'save'),'Heart',onSave,{className:'ainow-action-control ainow-save-control','aria-pressed':saved}):null,
              notes?tool('notes',t('addNotes'),'NotebookPen',onNotes):null,
              share?tool('share',t('share'),'Share2',onShare):null,
              tool('close',t('close'),'X',onClose))),
          h('div',{className:'ainow-reader-body'},
            showFields||showChoice?h('div',{className:'ainow-reader-side'},
              showFields?h('section',{'aria-labelledby':'ainow-reader-details'},h('h3',{id:'ainow-reader-details'},t('details')),h('p',null,t('detailsHint')),...fields.map((item,index)=>field(item,index,values[item.blank]||'',onField,focusField))):null,
              showChoice?h('section',{'aria-labelledby':'ainow-reader-choice'},h('h3',{id:'ainow-reader-choice'},choice.title),choices({labelledBy:'ainow-reader-choice',compact:true,options:choice.options,chosen:choice.chosen,onChoose:choice.onChoose}),choice.note?h('p',{role:'status'},choice.note):null):null):null,
            h('div',{className:'ainow-reader-text'},
              h('div',{className:'ainow-prompt-tools'},h('span',null,editing?words.editing:words.instructions),h('div',null,canReset?h('button',{type:'button',...control('reset','',onReset)},words.reset):null,h('button',{type:'button',...control('edit','',onEdit)},icon(editing?'Check':'Edit'),editing?words.preview:words.edit))),
              editing?textEditor({label:words.instructions,value:draft,inputRef:editorRef,maxLength:100000,textLang,onChange:onText}):h('div',{className:'ainow-prompt-content',...spoken(textLang),dangerouslySetInnerHTML:{__html:body}}),
              editing||canReset?h('p',{className:'ainow-reader-note'},notes?words.unsavedNotes:words.unsaved):null,
              note?h('p',{className:'ainow-reader-note'},note):null,
              tags.length&&!editing?h('div',{className:'ainow-template-tags',role:'group','aria-label':t('tags')},...tags.map(tag=>onTag||h===markup?h('button',{type:'button',...control('tag',tag,onTag)},tag):h('span',null,tag))):null)),
          h('div',{className:'ainow-reader-footer'},
            h('button',{type:'button',className:'ainow-button',...control('copy','',onCopy)},icon('Copy'),said.copy),
            apps({onApp}),
            h('p',{role:'status'},status||said.hint))));
    };

    const overview=({title,intro,actions:links=[],question,places=[],startTitle,starts=[],note})=>h('div',{className:'ainow-overview'},
      h('header',{className:'ainow-overview-heading'},h('h1',{className:'ainow-page-title'},title),intro?h('p',{className:'ainow-page-intro'},intro):null,
        links.length?actions({items:links.map((link,index)=>({kind:index?'secondary':'primary',...link}))}):null),
      question?h('h2',{className:'ainow-doors-title',id:'ainow-doors-title'},question.title):null,
      question?h('ul',{className:'ainow-doors','aria-labelledby':'ainow-doors-title'},...question.items.map(item=>h('li',null,h('a',{href:item.href},h('span',{className:'ainow-place-icon'},icon(item.icon)),h('span',null,h('strong',null,item.title),h('span',null,item.text)))))):null,
      places.length?h('ul',{className:'ainow-places'},...places.map(place=>h('li',null,h('span',{className:'ainow-place-head'},h('span',{className:'ainow-place-icon'},icon(place.icon)),place.count!=null?h('span',{className:'ainow-place-count'},place.unit?count(lang,place.unit,place.count):number(lang,place.count)):null),
        h('h2',null,h('a',{href:place.href,...(place.onOpen?{onClick:place.onOpen}:{})},place.title)),h('p',null,place.text),place.sample||null))):null,
      starts.length?h('section',{className:'ainow-starts'},h('h2',null,startTitle),directory({items:starts})):null,
      note?h('p',{className:'ainow-overview-note'},note):null);

    const library=({title,intro,search:field,filters,sort:order,views:switcher,notice,summary:line,content,pager:pages})=>h('div',{className:'ainow-library'},
      heading({title,intro}),
      h('div',{className:'ainow-library-toolbar'},field,h('div',{className:'ainow-library-tools'},filters,order,switcher)),
      notice,line,content,pages);

    const linkGroup=({title,items})=>h('nav',{className:'ainow-filter-group','aria-label':title},h('p',{className:'ainow-menu-label'},title),...items.map(item=>h('a',{className:'ainow-menu-item',href:item.href,...(item.active?{'aria-current':'page'}:{}),...(item.id?{'data-ui-action':'go','data-ui-value':item.id}:{})},item.icon?icon(item.icon):null,h('span',null,item.label),item.count!=null?h('span',{className:'ainow-menu-count'},number(lang,item.count)):null)));

    const progress=({step,total,label='question'})=>h('div',{className:'ainow-progress'},h('p',null,fill(t(label),{n:number(lang,step),total:number(lang,total)})),h('progress',{max:total,value:step,'aria-hidden':true}));

    const choices=({label,labelledBy,options,chosen,answer,multiple=false,compact=false,locked=false,onChoose})=>h('div',{className:'ainow-choices'+(compact?' is-compact':''),role:'group',...(labelledBy?{'aria-labelledby':labelledBy}:{'aria-label':label})},...options.map(option=>{
      const pressed=multiple?(chosen||[]).includes(option.id):chosen===option.id,right=answer!=null&&option.id===answer,wrong=answer!=null&&pressed&&!right;
      return h('button',{type:'button',className:'ainow-choice'+(right?' is-right':wrong?' is-wrong':''),'aria-pressed':pressed,...(locked?{'aria-disabled':true}:control('choose',option.id,onChoose&&(value=>onChoose(value))))},
        option.icon?icon(option.icon):null,
        h('span',{className:'ainow-choice-text'},option.label,option.hint?h('small',null,option.hint):null),
        right||wrong?h('span',{className:'ainow-choice-result'},icon(right?'Check':'X'),t(wrong?'wrong':pressed?'right':'rightAnswer')):null);
    }));

    const question=({id='ainow-question-title',title,level='h2',note,progress:place,body,feedback,actions:next=[],headingRef})=>h('section',{className:'ainow-question','aria-labelledby':id},
      place?progress(place):null,
      h(level,{id,tabIndex:-1,...(headingRef?{ref:headingRef}:{})},title),note?h('p',{className:'ainow-question-note'},note):null,body,
      h('p',{className:'ainow-question-feedback',role:'status'},feedback||null),next.length?actions({items:next}):null);

    const paper=({id='ainow-paper-title',title,level='h2',textLang,body,empty,editor,note,status,problem=false,actions:next=[],openIn=false,statusFirst=false,onApp,headingRef})=>{
      const row=next.length?actions({items:next}):null,more=[openIn?apps({onApp}):null,note?h('p',{className:'ainow-paper-note'},note):null],use=[row,...more];
      const line=h('p',{className:'ainow-paper-status'+(problem?' is-problem':''),role:'status'},status||null);
      return h('section',{className:'ainow-paper'+(openIn?' is-ready':'')+(statusFirst?' is-led':''),'aria-labelledby':id},
        h(level,{id,tabIndex:-1,...(headingRef?{ref:headingRef}:{})},title),...(statusFirst?[line,row]:openIn?use:[]),
        editor?textEditor({...editor,textLang}):empty?h('div',{className:'ainow-paper-sheet is-empty'},h('p',null,empty)):h('div',{className:'ainow-paper-sheet ainow-prompt-content',...spoken(textLang),tabIndex:0,role:'group','aria-labelledby':id,dangerouslySetInnerHTML:{__html:body}}),
        ...(statusFirst?more:openIn?[]:use),statusFirst?null:line);
    };

    const contents=({sections})=>h('div',{className:'ainow-contents'},...sections.map(section=>h('section',{key:section.id,'aria-labelledby':section.id},
      h('h2',{id:section.id,tabIndex:-1},section.title),section.text?h('p',null,section.text):null,
      ...section.chapters.map(chapter=>h('div',{className:'ainow-row',key:chapter.href},
        h('div',null,h('h3',null,h('a',{href:chapter.href},chapter.title)),chapter.text?h('p',null,chapter.text):null,chapter.note?h('p',{className:'ainow-row-note'},chapter.note):null),
        chapter.topics?.length?h('ul',null,...chapter.topics.map(topic=>h('li',{key:topic.href},h('a',{href:topic.href},h('span',null,topic.title),topic.count!=null?h('span',{className:'ainow-menu-count'},number(lang,topic.count)):null,topic.done?h('span',{className:'ainow-read-mark'},icon('Check'),t('read')):null)))):null)))));

    const rows=({items})=>h('dl',{className:'ainow-rows'},...items.map(item=>h('div',{className:'ainow-row',key:item.id||item.title,...(item.id?{id:item.id}:{})},
      h('dt',null,item.title,item.sub?h('span',{className:'ainow-row-note',...(item.subLang?{lang:item.subLang}:{})},item.sub):null),
      h('dd',null,...paragraphs(item.body??item.text)))));

    const letters=({items,onChoose})=>h('nav',{className:'ainow-letters','aria-label':t('letters')},...items.map(letter=>h('button',{type:'button',...control('letter',letter,onChoose)},letter)));

    const toc=({title,items})=>h('nav',{className:'ainow-toc','aria-label':title},h('p',null,title),h('ul',null,...items.map(item=>h('li',null,h('a',{href:item.href,...(item.active?{'aria-current':'page'}:{})},item.label)))));

    const nearby=(page,label,direction)=>page?h('a',{href:page.href,rel:direction,className:'is-'+direction},h('span',null,t(label)),h('strong',null,page.title)):null;
    const readingNav=({previous,next})=>h('nav',{className:'ainow-reading-nav','aria-label':t('continueReading')},nearby(previous,'previousRead','prev'),nearby(next,'nextRead','next'));

    const article=({back,title,meta,html,body,contents,aside,after,previous,next,headingRef})=>{
      const beside=contents||aside?h('aside',{className:'ainow-article-aside'},contents||aside):null;
      return h('div',{className:'ainow-article'+(beside?' has-aside':'')},h('article',null,
        back?h('a',{className:'ainow-back',href:back.href},icon('ChevronLeft'),back.label):null,
        h('header',null,h('h1',{className:'ainow-page-title',tabIndex:-1,...(headingRef?{ref:headingRef}:{})},title),meta?h('p',{className:'ainow-page-meta'},meta):null),
        contents?beside:null,
        html!=null?h('div',{className:'ainow-article-body',dangerouslySetInnerHTML:{__html:html}}):h('div',{className:'ainow-article-body'},body),
        after||null,previous||next?readingNav({previous,next}):null,
        contents?null:beside));
    };

    const segments=({label,items,value,onChoose})=>h(items.some(item=>item.href)?'nav':'div',{className:'ainow-segments','aria-label':label,...(items.some(item=>item.href)?{}:{role:'group'})},...items.map(item=>item.href
      ?h('a',{href:item.href,...(item.id===value?{'aria-current':'page'}:{}),'data-ui-action':'segment','data-ui-value':item.id},item.label)
      :h('button',{type:'button','aria-pressed':item.id===value,...control('segment',item.id,onChoose&&(id=>onChoose(id)))},item.label)));

    const stepper=({names,current,seen,onGo})=>h('nav',{className:'ainow-stepper','aria-label':t('steps')},h('div',null,...names.map((name,index)=>h('button',{
      key:name,type:'button',...(index===current?{'aria-current':'step'}:{}),...control('step',index,onGo&&(()=>onGo(index))),
      onKeyDown:event=>{
        const next={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:names.length-1}[event.key];
        if(names[next]===undefined)return;
        event.preventDefault();onGo?.(next);
      }
    },h('span',{className:'ainow-stepper-number'},index+1),h('strong',null,name),h('span',{className:'ainow-visually-hidden'},t(index===current?'stepCurrent':seen.has(index)?'stepSeen':'stepOpen'))))));

    const input=({id,label,hint,error,value='',type='text',rows:lines,options,placeholder,name=id,maxLength,min,max,step,inputRef,onChange})=>{
      const described=[hint&&id+'-hint',error&&id+'-error'].filter(Boolean).join(' ');
      const shared={id,'data-ui-input':'field','data-ui-name':name,...(described?{'aria-describedby':described}:{}),...(error?{'aria-invalid':true}:{}),...(inputRef?{ref:inputRef}:{}),...(onChange?{onChange:event=>onChange(event.target.value,name)}:{})};
      return h('div',{className:'ainow-field'},h('label',{htmlFor:id},label),hint?h('p',{id:id+'-hint',className:'ainow-field-hint'},hint):null,
        options?selectBox(shared,value,options):lines?textBox({...shared,rows:lines,placeholder,maxLength},value):h('input',{...shared,type,value,placeholder,maxLength,min,max,step}),
        error?h('p',{id:id+'-error',className:'ainow-field-error',role:'alert'},error):null);
    };

    const checks=({label,labelledBy,items,onToggle})=>h('fieldset',{className:'ainow-checks',...(labelledBy?{'aria-labelledby':labelledBy}:{})},labelledBy?null:h('legend',null,label),...items.map(item=>h('label',{key:item.id},
      h('input',{type:'checkbox',value:item.id,checked:Boolean(item.checked),'data-ui-input':'check',...(onToggle?{onChange:event=>onToggle(item.id,event.target.checked)}:h===markup?{}:{readOnly:true})}),
      h('span',null,item.label,item.note?h('small',null,item.note):null))));

    const facts=({items})=>h('dl',{className:'ainow-facts'},...items.filter(Boolean).map(item=>h('div',{key:item.label},h('dt',null,item.label),h('dd',null,item.href?h('a',{href:item.href,...outside},item.value,newTab()):item.value))));

    const steps=({items})=>h('ol',{className:'ainow-steps'},...items.map((item,index)=>h('li',{key:index},item.title?h('strong',null,item.title):null,...(item.body||item.text?paragraphs(item.body??item.text):[]),item.link?h('a',{href:item.link.href},item.link.label):null)));

    const notice=({title,text:body,tone='plain',action})=>h('div',{className:'ainow-notice'+(tone==='problem'?' is-problem':''),...(tone==='problem'?{role:'alert'}:{})},h('div',null,title?h('strong',null,title):null,...paragraphs(body)),action?button({kind:'secondary',...action}):null);

    return {text:t,icon,button,actions,header,workspaces,languages,searchAll,heading,search,filterButton,filterGroup,linkGroup,sort,views,searchNote,summary,card,grid,empty,loading,pager,directory,toast,library,reader,overview,progress,choices,question,paper,contents,rows,letters,toc,readingNav,article,segments,stepper,input,checks,facts,steps,notice,apps};
  }

  function listen(host,handlers){
    host.addEventListener('click',event=>{
      const target=event.target.closest('[data-ui-action]');
      if(!target||!host.contains(target))return;
      if(target.dataset.uiAction==='skip')focusHeading();
      else handlers[target.dataset.uiAction]?.(target.dataset.uiValue,target,event);
    });
    for(const name of ['input','change'])host.addEventListener(name,event=>{
      const target=event.target.closest('[data-ui-input]');
      if(target&&host.contains(target)&&(name==='change')===(target.tagName==='SELECT'))handlers[target.dataset.uiInput]?.(target.value,target,event);
    });
  }

  function popover(host){
    const button=()=>host.querySelector('[aria-controls]'),panel=()=>host.querySelector('#'+button().getAttribute('aria-controls'));
    const show=(open,back)=>{
      panel().hidden=!open;
      button().setAttribute('aria-expanded',String(open));
      if(back)button().focus();
    };
    const press=event=>{if(button().contains(event.target))show(panel().hidden);else{const item=event.target.closest('a,button');if(item)show(false,item.localName==='button');}};
    const keydown=event=>{if(event.key==='Escape'&&!panel().hidden){event.stopPropagation();show(false,true);}};
    const leave=event=>{if(!host.contains(event.target)&&!panel().hidden)show(false);};
    const own={click:press,keydown},outside={pointerdown:leave,focusin:leave};
    for(const type in own)host.addEventListener(type,own[type]);
    for(const type in outside)document.addEventListener(type,outside[type]);
    return()=>{
      for(const type in own)host.removeEventListener(type,own[type]);
      for(const type in outside)document.removeEventListener(type,outside[type]);
    };
  }

  function popovers(area){
    const ends=[...area.querySelectorAll('.ainow-popover-host')].map(popover);
    return()=>ends.forEach(end=>end());
  }

  const held=[];
  let clicked=null;
  window.addEventListener?.('click',event=>{clicked=event.target.closest?.('button,a[href]')||null;},true);
  function inUse(){
    const active=document.activeElement;
    return active&&active!==document.body?active:clicked;
  }

  function hold(panel,onClose){
    const opener=inUse(),{overflow,paddingRight}=document.body.style,bar=window.innerWidth-document.documentElement?.clientWidth;
    const controls=()=>[...panel.querySelectorAll('button,a[href],input,textarea,select,[tabindex="0"]')].filter(node=>!node.disabled&&node.tabIndex!==-1&&node.offsetParent!==null);
    const keydown=event=>{
      if(held.at(-1)!==panel||document.activeElement?.localName==='option')return;
      if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();onClose();return;}
      if(event.key!=='Tab')return;
      const nodes=controls(),place=nodes.indexOf(document.activeElement);
      if(nodes.length&&(event.shiftKey?place>0:place<nodes.length-1&&panel.contains(document.activeElement)))return;
      event.preventDefault();
      (nodes.at(event.shiftKey?-1:0)||panel).focus();
    };
    held.push(panel);
    document.body.style.overflow='hidden';
    if(bar>0)document.body.style.paddingRight=bar+'px';
    (panel.querySelector('[data-dialog-focus]')||controls()[0]||panel).focus({preventScroll:true});
    document.addEventListener('keydown',keydown,true);
    return()=>{
      held.splice(held.lastIndexOf(panel),1);
      Object.assign(document.body.style,{overflow,paddingRight});
      document.removeEventListener('keydown',keydown,true);
      if(opener?.isConnected)opener.focus({preventScroll:true});else if(!held.length)focusHeading();
    };
  }

  function names(){
    const rest=450,neighbour=300,grace=120,named='button[title],a[title]';
    let host=null,name='',bubble=null,timer,closed=0,byKey=false;
    const shut=()=>{
      clearTimeout(timer);
      if(!bubble)return;
      bubble.remove();bubble=null;closed=Date.now();
    };
    const drop=()=>{
      shut();
      if(host&&!host.hasAttribute('title'))host.setAttribute('title',name);
      host=null;
    };
    const show=()=>{
      if(!host.isConnected||host.getAttribute('aria-expanded')==='true'||host.innerText.includes(name))return;
      bubble=document.createElement('div');
      bubble.className='ainow-tip no-print';bubble.textContent=name;bubble.setAttribute('aria-hidden','true');
      document.body.append(bubble);
      const at=host.getBoundingClientRect(),own=bubble.getBoundingClientRect(),above=at.top-own.height-8,edge=document.documentElement.clientWidth-own.width-8;
      bubble.style.left=Math.max(8,Math.min(edge,at.left+(at.width-own.width)/2))+'px';
      bubble.style.top=(above<8?at.bottom+8:above)+'px';
    };
    const take=(next,wait)=>{
      drop();
      const soon=Date.now()-closed<neighbour;
      host=next;name=next.getAttribute('title');
      if(!next.getAttribute('aria-label')&&!next.innerText.trim())next.setAttribute('aria-label',name);
      next.removeAttribute('title');
      timer=setTimeout(show,soon?0:wait);
    };
    const leave=()=>{
      if(!bubble)return drop();
      clearTimeout(timer);timer=setTimeout(drop,grace);
    };
    const on=(target,type,run,capture)=>target.addEventListener?.(type,run,capture);
    on(document,'pointerover',event=>{
      if(event.pointerType==='touch')return;
      if(host?.contains(event.target)||bubble?.contains(event.target)){if(bubble)clearTimeout(timer);return;}
      const next=event.target.closest?.(named);
      if(next)take(next,rest);else leave();
    });
    on(document,'pointerout',event=>{if(!event.relatedTarget)leave();});
    on(document,'pointerdown',()=>{byKey=false;shut();},true);
    on(document,'keydown',event=>{byKey=event.key==='Tab'||event.key.startsWith('Arrow');shut();},true);
    on(document,'focusin',event=>{const next=byKey&&event.target.closest?.(named);if(next)take(next,0);});
    on(document,'focusout',event=>{if(host?.contains(event.target))drop();});
    on(document,'scroll',shut,true);
    on(window,'blur',drop);
  }
  names();

  function focusHeading(){
    const heading=[...document.querySelectorAll?.('main h1')||[]].find(item=>!item.closest?.('[hidden]'));
    if(!heading)return;
    heading.tabIndex=-1;heading.focus({preventScroll:true});
  }

  let answered=null,answering;
  function answer(button){
    const clear=()=>{answered?.removeAttribute('data-done');answered=null;};
    clearTimeout(answering);clear();
    answered=button;button.setAttribute('data-done','');
    answering=setTimeout(clear,1500);
  }

  async function copyText(value){
    const button=inUse()?.closest?.('button'),done=await toClipboard(value);
    if(done&&button)answer(button);
    return done;
  }

  async function toClipboard(value){
    try{await navigator.clipboard.writeText(value);return true;}catch(_){}
    const opener=document.activeElement,field=document.createElement('textarea');
    field.value=value;field.className='ainow-visually-hidden';field.setAttribute('readonly','');
    document.body.append(field);field.select();
    try{return document.execCommand('copy');}catch(_){return false;}
    finally{field.remove();if(opener?.isConnected)opener.focus({preventScroll:true});}
  }

  window.AINOWUi=Object.freeze({places:Object.freeze(places),create,markup,listen,popover,popovers,hold,focusHeading,copyText,excerpt,text,count,number,keys:Object.freeze(Object.keys(labels.en))});
})();
