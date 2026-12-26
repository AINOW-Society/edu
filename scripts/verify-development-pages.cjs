const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const core=require('../dev/core.js');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const scripts=[...read('dev/index.html').matchAll(/<script src="([^"?]+)/g)].map(match=>path.posix.join('dev',match[1])).filter(file=>!/tailwind|vendor/.test(file));
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(' '):tree&&typeof tree==='object'?words(tree.children):tree==null||typeof tree==='boolean'?'':String(tree);
const tidy=value=>value.replace(/\s+/g,' ').replace(/ ([,.:;)])/g,'$1').trim();
const text=tree=>tidy(words(tree));
const label=node=>node.props['aria-label']||text(node);
const has=name=>node=>new RegExp('(^| )'+name+'( |$)').test(node.props.className||'');
const catalog={window:{}};
vm.runInNewContext(read('dev/data/catalog.js'),catalog);
vm.runInNewContext(read('dev/guide-media.js'),catalog);
const {AINOW_DEV_DATA:data,AINOW_DEV_MEDIA:media}=JSON.parse(JSON.stringify(catalog.window)),items=data.library.items,chapters=items.filter(entry=>entry.kind==='dev-guides');

function renderer(changed){
  const kept=new Map(),effects=[];let now,seen;
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
  const slot=make=>{const at=now.at++;return now.slots[at]??=make();};
  const React={
    Fragment:'fragment',Component:class{},forwardRef:draw=>props=>draw(props,props.ref),
    createElement:(type,props,...children)=>({type,props:props||{},children}),
    createContext:value=>{const context={value};context.Provider={context};return context;},
    useContext:context=>context.value,
    useState:first=>{const own=slot(()=>{const state={value:typeof first==='function'?first():first};state.set=value=>{const next=typeof value==='function'?value(state.value):value;if(!Object.is(next,state.value)){state.value=next;changed();}};return state;});return [own.value,own.set];},
    useRef:value=>slot(()=>({current:value})),
    useMemo:(make,deps)=>{const own=slot(()=>({}));if(!same(deps,own.deps))Object.assign(own,{value:make(),deps});return own.value;},
    useCallback:(fn,deps)=>React.useMemo(()=>fn,deps),
    useEffect:(run,deps)=>{const own=slot(()=>({}));if(!deps||!same(deps,own.deps)){own.deps=deps;effects.push(()=>{own.stop?.();own.stop=run();});}}
  };
  const grow=(node,place,element)=>{
    if(Array.isArray(node))return node.map((child,index)=>grow(child,place+'/'+(child?.props?.key??index),element));
    if(!node||typeof node!=='object')return node;
    if(node.type?.context){const {context}=node.type,before=context.value;context.value=node.props.value;const children=grow(node.children,place,element);context.value=before;return {...node,type:'context',children};}
    if(typeof node.type==='function'){
      const at=place+':'+node.type.name,own=kept.get(at)||{slots:[]},before=now;
      kept.set(at,own);seen.add(at);own.at=0;now=own;
      const result=node.type(node.children.length?{...node.props,children:node.children.length>1?node.children:node.children[0]}:node.props);now=before;
      return {...node,type:'part',children:grow(result,at,element)};
    }
    const grown={...node,children:grow(node.children,place,element)};
    if(node.props.ref&&typeof node.props.ref==='object')node.props.ref.current=element(grown);
    return grown;
  };
  return {React,render:(tree,element,ready)=>{
    seen=new Set();const grown=grow(tree,'app',element);ready(grown);
    for(const [at,own] of kept)if(!seen.has(at)){for(const slot of own.slots)slot.stop?.();kept.delete(at);}
    while(effects.length)effects.shift()();
  }};
}

async function open({lang='en',hash='#/home',stored={},session={}}={}){
  const values=new Map(Object.entries({'ainow-lang':lang,...stored})),sessions=new Map(Object.entries(session)),listeners=new Map(),app={copied:[],tops:{},focused:null,tree:null,values,sessions,blocked:false,at:()=>null},frames=[],visits=[{hash,state:null}];
  let dirty=true,mounted,current=hash,visit=0;
  const {React,render}=renderer(()=>{dirty=true;});
  const storage=map=>({getItem:key=>{if(app.blocked)throw Error('Unavailable');return map.get(key)??null;},setItem:(key,value)=>{if(app.blocked)throw Error('Unavailable');map.set(key,String(value));},removeItem:key=>map.delete(key)});
  const emit=type=>{for(const listener of [...listeners.get(type)||[]])listener({type,preventDefault(){}});};
  const element=node=>({node,style:{},classList:{toggle(){},add(){},remove(){}},scrollTop:0,isConnected:true,focus(){app.focused=node;},getAttribute:name=>node.props[name]??null,setAttribute(){},contains:()=>false,closest:selector=>selector==='a[href]'&&node.type==='a'?element(node):null,rel:node.props.rel,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},scrollIntoView(){return Promise.resolve();},getBoundingClientRect:()=>app.at(node)||({top:app.tops[node.props.id]??0,bottom:0,left:0,width:0,height:0})});
  const box={console,URL,URLSearchParams,Intl,Event:class{constructor(type){this.type=type;}},React,ReactDOMClient:{createRoot:()=>({render:tree=>{mounted=tree;}})},
    lucide:new Proxy({},{get:(_,name)=>name==='createElement'?undefined:()=>null,has:()=>true,ownKeys:()=>[]}),
    setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:run=>frames.push(run),cancelAnimationFrame:id=>{frames[id-1]=null;},scrollY:0,innerHeight:900,scrollTo:({top})=>{box.scrollY=top;return Promise.resolve();},matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),open(){},
    localStorage:storage(values),sessionStorage:storage(sessions),navigator:{clipboard:{writeText:async value=>{app.copied.push(value);}}},
    addEventListener:(type,listener)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(listener);},removeEventListener:(type,listener)=>listeners.get(type)?.delete(listener),dispatchEvent:event=>{emit(event.type);return true;},
    location:{protocol:'file:',pathname:'/AINOW/dev/index.html',search:'',href:'file:///AINOW/dev/index.html',get hash(){return current;},set hash(value){move('#'+String(value).replace(/^#/,''));},replace(){}},history:{scrollRestoration:'auto',get state(){return visits[visit].state;},replaceState:state=>{visits[visit].state=state;}},
    document:{get activeElement(){return app.focused?element(app.focused):null;},currentScript:{src:'file:///AINOW/assets/platform.js'},title:'',body:{style:{}},documentElement:{dataset:{theme:'light'},classList:{toggle(){}},lang:''},addEventListener(){},removeEventListener(){},querySelector:()=>null,querySelectorAll:selector=>selector==='.ainow-main a'?list().filter(node=>node.type==='a').map(element):[],
      getElementById:id=>{const found=nodes(app.tree).find(node=>node.props.id===id);return found?element(found):id==='root'?{}:null;}}};
  function move(next){if(next===current)return;current=next;visits.splice(++visit,visits.length,{hash:next,state:null});emit('hashchange');}
  const back=async()=>{current=visits[--visit].hash;emit('hashchange');await draw();};
  box.window=box;box.self=box;vm.createContext(box);
  for(const file of scripts)vm.runInContext(read(file),box,{filename:file});
  const draw=async()=>{for(let turn=0;turn<30&&dirty;turn++){dirty=false;render(mounted,element,tree=>{app.tree=tree;});for(const run of frames.splice(0))run?.();await new Promise(resolve=>setImmediate(resolve));}assert.equal(dirty,false,'The page keeps changing');};
  const list=()=>nodes(nodes(app.tree).find(node=>node.type==='main'));
  const press=async(node,extra={})=>{assert.ok(!node.props.disabled&&!node.props['aria-disabled'],label(node)+' is not available');if(node.type==='button')app.focused=node;node.props.onClick({preventDefault(){},stopPropagation(){},target:element(node),currentTarget:element(node),...extra});await draw();};
  const button=(name,from=list())=>{const found=from.find(node=>node.type==='button'&&label(node)===name);assert.ok(found,'Button '+name+' in '+from.filter(node=>node.type==='button').map(label).join(' | '));return found;};
  await draw();
  return Object.assign(app,{box,draw,list,press,button,back,text:()=>text(nodes(app.tree).find(node=>node.type==='main')),title:()=>box.document.title,
    links:()=>list().filter(node=>node.type==='a').map(node=>node.props.href),headings:level=>list().filter(node=>node.type===level).map(text),
    go:async next=>{move(next);await draw();},scroll:async()=>{emit('scroll');await draw();},state:()=>JSON.parse(values.get(core.key)||'null')});
}

const say=(value,lang)=>core.text(value,lang);
const opens=href=>{
  const [route,query='']=href.slice(2).split('?'),[kind,id]=route.split('/');
  if(kind==='entry')return items.some(entry=>entry.id===id)&&(!query||/^section=\d+$/.test(query));
  if(kind==='check')return data.goals.some(goal=>goal.id===id);
  return ['home','skill-builder','practice','tokens','saved',...data.library.categories.map(category=>category.id)].includes(route);
};
const nothingFolded=(app,name)=>assert.ok(app.list().every(node=>!['details','summary'].includes(node.type)),name+' hides something');
const levels=(app,name)=>{const found=app.list().filter(node=>/^h[1-6]$/.test(node.type)).map(node=>+node.type[1]);assert.equal(found.filter(level=>level===1).length,1,name);found.reduce((last,level)=>{assert.ok(level<=last+1,name+' jumps from h'+last+' to h'+level);return level;});};
const segments=list=>list.filter(node=>node.type==='button'&&node.props['aria-pressed']!==undefined);
const explorerOf=app=>nodes(app.list().find(has('dev-explorer')));

for(const lang of languages)test('the overview explains five places and offers six tasks that all open in '+lang,async()=>{
  const app=await open({lang}),links=app.links();
  levels(app,lang);nothingFolded(app,lang);
  assert.ok(links.length>=14);for(const href of links)assert.ok(opens(href),href);
  assert.equal(app.headings('h2').length,6);
  assert.deepEqual(links.filter(href=>href.startsWith('#/entry/')).slice(0,4),chapters.slice(0,4).map(entry=>'#/entry/'+entry.id));
  for(const kind of data.library.categories)assert.ok(app.text().includes(app.box.AINOWPlatform.number(lang,core.browse(items,kind.id).length)),kind.id);
  assert.deepEqual(app.list().filter(has('ainow-starts')).flatMap(nodes).filter(node=>node.type==='a').map(node=>node.props.href),['#/entry/skills-explained','#/skill-builder','#/entry/mcp-remote','#/entry/first-small-build','#/tokens','#/practice']);
  assert.doesNotMatch(app.text(),/(^|[^а-ш])тек(ови|овите|от)?([^а-ш]|$)/i);
  if(lang==='sq')for(const [found] of app.text().matchAll(/rrjedh\S*(?: \S+){0,2}/gi))assert.match(found,/pun/i);
});

for(const lang of languages)test('the guide shows 13 chapters in order and every topic link opens its place in '+lang,async()=>{
  const app=await open({lang,hash:'#/dev-guides'});
  levels(app,lang);nothingFolded(app,lang);
  assert.deepEqual(app.headings('h3'),chapters.map(entry=>say(entry.title,lang)));
  for(const entry of chapters)assert.ok(app.text().includes(say(entry.summary,lang)),entry.id);
  const places=app.links().filter(href=>href.includes('?section='));
  assert.equal(places.length,chapters.reduce((total,entry)=>total+entry.sections.length,0));
  for(const entry of chapters)for(let index=0;index<entry.sections.length;index++){
    const href='#/entry/'+entry.id+'?section='+(index+1);assert.ok(places.includes(href),href);
    if(lang!=='en'&&index!==entry.sections.length-1)continue;
    await app.go(href);
    assert.equal(app.focused.props.id,'section-'+(index+1),href);assert.equal(text(app.focused),say(entry.sections[index].title,lang),href);
  }
});

const asks=section=>section.code&&!/^(codex|claude) /m.test(section.code);

for(const lang of languages)test('every chapter shows all of its words, code, pictures and sources in '+lang,async()=>{
  for(const [place,entry] of chapters.entries()){
    const app=await open({lang,hash:'#/entry/'+entry.id}),page=app.text(),name=lang+' '+entry.id;
    levels(app,name);nothingFolded(app,name);
    assert.deepEqual(app.headings('h1'),[say(entry.title,lang)]);
    for(const part of [entry.summary,entry.exercise,...entry.sections.flatMap(section=>[section.title,section.text])])assert.ok(page.includes(tidy(say(part,lang))),name+': '+say(part,lang));
    for(const step of say(entry.steps,lang))assert.ok(page.includes(tidy(step)),name+': '+step);
    const example=app.list().find(node=>node.type==='textarea').props.value,shape=value=>[value.split('\n').length,...[/\[[^\]\n]+\]/g,/->/g].map(pattern=>(value.match(pattern)||[]).length)];
    if(lang==='en')assert.equal(example,entry.example,name);
    else{assert.deepEqual(shape(example),shape(say(entry.example,'en')),name);assert.ok(example.split('\n').filter(Boolean).every(line=>(lang==='mk'?/[а-ш]/:/[a-zë]/).test(line)),name);assert.notEqual(example,say(entry.example,'en'),name+' is still in English');assert.ok(!page.includes(lang==='mk'?'Примерот е на англиски':'Shembulli është në anglisht'),name);}
    const codes=entry.sections.filter(section=>section.code&&(lang==='en'||!asks(section))).map(section=>section.code),shown=app.list().filter(node=>node.type==='pre').map(node=>words(node).replace(/\r/g,''));
    for(const code of codes)assert.ok(shown.some(value=>value.replace(/\s+/g,'')===code.replace(/\s+/g,'')),name+': '+code.slice(0,40));
    const sections=app.list().filter(has('ainow-toc')).flatMap(nodes).filter(node=>node.type==='a');
    assert.equal(sections.length,entry.sections.length+1,name);
    assert.ok(app.list().findIndex(has('ainow-toc'))<app.list().findIndex(node=>node.props.id==='section-1'),name+': the contents come first');
    sections.forEach((link,index)=>{const heading=app.list().find(node=>node.props.id==='section-'+(index+1));assert.equal(text(heading),text(link),name);assert.equal(link.props.href,'#/entry/'+entry.id+'?section='+(index+1));});
    const pictures=Object.values(media.placements[entry.id]||{}).flat(),figures=app.list().filter(node=>node.type==='figure');
    assert.equal(figures.length,pictures.length,name);
    pictures.forEach((id,index)=>{for(const part of [media.images[id].title,media.images[id].caption,...media.images[id].callouts.map(mark=>mark.label)])assert.ok(text(figures[index]).includes(tidy(say(part,lang))),id);assert.equal(nodes(figures[index]).find(node=>node.type==='img').props.src,media.images[id].src);const note=text(nodes(figures[index]).find(has('dev-shot-source')));assert.match(note,{en:/, 20 October 2026\. Picture: AINOW$/,mk:/, 20 октомври 2026\. Слика: AINOW$/,sq:/, 20 tetor 2026\. Figura: AINOW$/}[lang]);assert.doesNotMatch(note,/supplied|доставен|dërguar/i);});
    for(const source of entry.sources){const link=app.list().find(node=>node.type==='a'&&node.props.href===source.url);assert.ok(link,name+': '+source.url);assert.match(link.props.rel,/noopener/);assert.equal(text(link),source.label.replace(' · ',': '));}
    for(const [side,other] of [['prev',chapters[place-1]],['next',chapters[place+1]]]){const link=app.list().find(node=>node.type==='a'&&node.props.rel===side);if(other){assert.equal(link.props.href,'#/entry/'+other.id,name);assert.ok(text(link).includes(say(other.title,lang)),name);}else if(side==='next')assert.equal(link.props.href,'#/practice');else assert.equal(link,undefined);}
    assert.ok(!/undefined|\[object/.test(page),name);
    for(const href of app.links().filter(href=>href.startsWith('#/')))assert.ok(opens(href),name+' '+href);
  }
});

test('an example inside a chapter is in the language of the reader, its commands and file names stay',async()=>{
  const names=value=>value.split('\n').map(line=>[line.match(/^[$@\/][\w-]+/)?.[0],...(line.match(/[$@\/](?:skill-creator|review-change)\b|my-project\/\S*|[\w.\/*-]+\.(?:mdc?|tsx)\b|\b(?:src|tests|design)\/|\.gitignore|\breview-change\b|^(?:name|description|globs|alwaysApply):/g)||[]).sort()]);let seen=0;
  for(const lang of ['mk','sq'])for(const entry of chapters.filter(chapter=>chapter.sections.some(asks))){
    const app=await open({lang,hash:'#/entry/'+entry.id}),samples=app.list().filter(has('dev-sample')),sections=entry.sections.filter(section=>section.code);
    assert.equal(samples.length,sections.length);
    for(const [index,section] of sections.entries())if(asks(section)){
      const parts=nodes(samples[index]),block=parts.find(node=>node.type==='pre'),title=text(parts.find(node=>node.type==='span')),where=lang+' '+section.filename,bare=value=>value.replace(/\s+/g,'');seen++;
      await app.press(parts.find(node=>node.type==='button'));const shown=app.copied.at(-1);assert.equal(bare(words(block)),bare(shown),where);
      if(/ /.test(section.filename)){assert.notEqual(title,section.filename,where);assert.match(title,lang==='mk'?/[а-ш]{4}/:/[a-zë]{4}/,where);}else assert.equal(title,section.filename,where);
      assert.notEqual(shown,section.code,where);assert.deepEqual(names(shown),names(section.code),where);
      const english=new Set(section.code.split('\n')),plain=line=>/^(---|@AGENTS\.md|my-project\/\S*|(name|globs|alwaysApply): .*|\s*[\w.\/]+)$/.test(line);
      assert.deepEqual(shown.split('\n').filter(line=>line&&!plain(line)&&(lang==='mk'?!/[а-ш]{3}/.test(line):english.has(line))),[],where);
      assert.equal(block.props.lang,lang,where);
    }else assert.equal(nodes(samples[index]).find(node=>node.type==='pre').props.lang,'en');
  }
  assert.equal(seen,28);
});

test('a code sample is copied exactly as it is written',async()=>{
  for(const entry of chapters.filter(chapter=>chapter.sections.some(section=>section.code))){
    const app=await open({hash:'#/entry/'+entry.id}),codes=entry.sections.filter(section=>section.code).map(section=>section.code),samples=app.list().filter(has('dev-sample'));
    for(const sample of samples)await app.press(nodes(sample).find(node=>node.type==='button'));
    for(const code of codes)assert.ok(app.copied.includes(code),entry.id);
  }
});

test('a chapter read in one language is read in all of them and can be marked as unread',async()=>{
  const id=chapters[0].id,stored={[core.key]:JSON.stringify({...core.emptyState(),read:['en:'+id,'sq:'+id,'mk:'+chapters[1].id]})};
  const app=await open({lang:'mk',hash:'#/dev-guides',stored});
  assert.ok(app.text().includes('Прочитани 2 од 13 поглавја'),app.text().slice(0,400));
  await app.go('#/entry/'+id);await app.press(app.button('Означете како непрочитано'));
  assert.deepEqual(app.state().read,['mk:'+chapters[1].id]);
  await app.press(app.button('Означете како прочитано'));assert.deepEqual(app.state().read,['mk:'+chapters[1].id,'mk:'+id]);
});

test('going on to the next chapter marks this one as read and the overview offers to continue there',async()=>{
  const app=await open({hash:'#/entry/'+chapters[0].id}),next=app.list().find(node=>node.type==='a'&&node.props.rel==='next'),area=app.list().find(node=>node.type==='div'&&node.props.onClick);
  await app.press(area,{target:{closest:()=>({rel:'next',getAttribute:()=>next.props.href})}});await app.go(next.props.href);
  assert.deepEqual(app.state().read,['en:'+chapters[0].id]);assert.equal(app.state().lastGuide,chapters[1].id);
  await app.go('#/home');assert.ok(app.links().includes('#/entry/'+chapters[1].id));assert.equal(app.list().filter(node=>node.type==='a').find(node=>text(node)==='Continue the guide').props.href,'#/entry/'+chapters[1].id);
});

test('the list of sections marks the place where the reader is',async()=>{
  const app=await open({hash:'#/entry/'+chapters[0].id}),marked=()=>app.list().filter(has('ainow-toc')).flatMap(nodes).filter(node=>node.props['aria-current']).map(node=>node.props.href.split('=')[1]);
  for(const [tops,expected] of [[{'section-1':300,'section-2':900,'section-3':1500,'section-4':2100},'1'],[{'section-1':-600,'section-2':96,'section-3':700,'section-4':1300},'2'],[{'section-1':-2000,'section-2':-1400,'section-3':-800,'section-4':100},'4']]){
    app.tops=tops;await app.scroll();assert.deepEqual(marked(),[expected]);
  }
});

test('going back returns to the same place and link, going on starts at the top',async()=>{
  const app=await open({hash:'#/dev-guides'}),chapter=index=>'#/entry/'+chapters[index].id,top=()=>app.box.scrollY===0&&app.focused.props.id==='main-content';
  app.at=node=>node.type==='a'&&/ainow-button/.test(node.props.className||'')?{top:-1400,bottom:-1356}:node.type==='a'?{top:300,bottom:340}:null;
  for(const leave of [()=>app.back(),()=>app.go('#/dev-guides')]){
    app.box.scrollY=1500;await app.go(chapter(7));assert.ok(top());
    app.box.scrollY=6000;await leave();
    assert.equal(app.box.scrollY,1500);assert.equal(text(app.focused),say(chapters[7].title,'en'));
  }
  await app.go(chapter(7));app.box.scrollY=6000;
  await app.go(chapter(8));assert.ok(top(),'The next chapter starts at the top');
  app.box.scrollY=2500;await app.go(chapter(7));assert.ok(top(),'The previous chapter starts at the top');
  await app.back();assert.equal(app.box.scrollY,2500);assert.equal(app.focused.props.href,chapter(7));
});

test('the changed example is kept, can be copied and can be set back',async()=>{
  const entry=chapters[0],app=await open({lang:'sq',hash:'#/entry/'+entry.id}),field=()=>app.list().find(node=>node.type==='textarea'),original=field().props.value;
  field().props.onChange({target:{value:'Detyra ime'}});await app.draw();
  assert.equal(app.state().drafts[entry.id],'Detyra ime');
  const copy=nodes(app.list().find(has('dev-example'))).find(node=>node.type==='button'&&text(node)===app.box.AINOWUi.text('sq','copy'));await app.press(copy);assert.deepEqual(app.copied,['Detyra ime']);
  await app.go('#/home');await app.go('#/entry/'+entry.id);assert.equal(field().props.value,'Detyra ime');
  await app.press(app.button('Kthejeni tekstin fillestar'));assert.equal(field().props.value,original);assert.deepEqual(app.state().drafts,{});
});

test('a picture opens in a window with its notes, says when it is missing and closes again',async()=>{
  const app=await open({hash:'#/entry/mcp-remote'}),picture=media.images[media.placements['mcp-remote'][4][0]],dialog=()=>app.list().find(node=>node.props.role==='dialog'),status=()=>text(nodes(dialog()).find(node=>node.props.role==='status'));
  await app.press(app.button('Enlarge the picture: '+picture.title.en));
  assert.ok(text(dialog()).includes(picture.caption.en));assert.equal(dialog().props['aria-modal'],'true');assert.deepEqual(nodes(dialog()).filter(node=>['header','footer'].includes(node.type)),[]);assert.ok(status());assert.doesNotMatch(status(),/undefined|loading$/);
  nodes(dialog()).find(node=>node.type==='img').props.onLoad();await app.draw();assert.equal(status(),'');
  nodes(dialog()).find(node=>node.type==='img').props.onError();await app.draw();assert.match(status(),/could not be loaded/);
  await app.press(app.button('Actual size'));assert.ok(nodes(dialog()).some(has('is-actual')));
  await app.press(app.button('Close'));assert.equal(dialog(),undefined);assert.equal(label(app.focused),'Enlarge the picture: '+picture.title.en);
});

for(const lang of languages)test('every choice in the interactive parts says something of its own in '+lang,async()=>{
  let parts=0;
  for(const entry of chapters){
    const app=await open({lang,hash:'#/entry/'+entry.id}),count=app.list().filter(has('dev-explorer')).length;parts+=count;
    for(let at=0;at<count;at++){
      const part=()=>nodes(app.list().filter(has('dev-explorer'))[at]),answers=[];
      for(let index=0;index<segments(part()).length;index++){
        await app.press(segments(part())[index]);
        assert.equal(segments(part()).filter(node=>node.props['aria-pressed']).length,1);assert.equal(segments(part())[index].props['aria-pressed'],true);
        const answer=part().filter(node=>node.props.role==='status').map(text).join(' ');
        assert.ok(answer.length>10,lang+' '+entry.id);assert.doesNotMatch(answer,/undefined|\[object/);answers.push(answer);
      }
      assert.equal(new Set(answers).size,answers.length,lang+' '+entry.id+' repeats an answer');
    }
  }
  assert.ok(parts>=13,'interactive parts: '+parts);
});

test('the conversation example adds up and says when it does not fit any more',async()=>{
  const app=await open({hash:'#/entry/ai-model'}),fields=()=>explorerOf(app).filter(node=>node.type==='input'),said=()=>text(explorerOf(app).find(node=>node.props.role==='status'));
  assert.equal(fields().length,3);assert.match(said(),/700 of 1,000/);
  fields()[0].props.onChange({target:{value:String(fields()[0].props.max)}});await app.draw();const over=said();
  assert.doesNotMatch(over,/700 of/);assert.notEqual(over,'');
  assert.ok(explorerOf(app).some(node=>node.type==='a'&&node.props.href==='#/tokens'));
});

for(const lang of languages)test('the list of checks says how far the reader is in '+lang,async()=>{
  const goal=data.goals[0],check=data.checks.find(item=>item.goalId===goal.id),said={en:['Not started','Started, 1 of 3 answered','3 of 3 correct'],mk:['Не е започнато','Започнато, одговорени 1 од 3','Точни 3 од 3'],sq:['Nuk është filluar','E filluar, 1 nga 3 të përgjigjura','3 nga 3 të sakta']}[lang];
  const app=await open({lang,hash:'#/practice'});levels(app,lang);nothingFolded(app,lang);
  assert.deepEqual(app.headings('h3'),data.goals.map(item=>say(item.title,lang)));
  for(const item of data.goals){assert.ok(app.links().includes('#/check/'+item.id));for(const step of item.steps)assert.ok(app.links().includes('#/entry/'+step.id),step.id);}
  assert.ok(app.text().includes(said[0]));
  const options=()=>segments(app.list());
  await app.go('#/check/'+goal.id);assert.equal(app.headings('h2')[0],say(check.questions[0].prompt,lang));await app.press(options()[check.questions[0].answer]);
  await app.go('#/practice');assert.ok(app.text().includes(said[1]));
  const again=await open({lang,hash:'#/check/'+goal.id,session:Object.fromEntries(app.sessions)});
  assert.equal(again.headings('h2')[0],say(check.questions[0].prompt,lang));assert.ok(again.text().includes(say(check.questions[0].explanation,lang)),'The answer is still there after the page is opened again');
  const result=JSON.stringify({...core.emptyState(),results:{['en:'+goal.id+':'+check.revision]:{answers:check.questions.map(question=>question.answer)}}});
  const done=await open({lang,hash:'#/practice',stored:{[core.key]:result}});assert.ok(done.text().includes(said[2]),'A result from another language counts too');
});

test('the result names the chapters to read again and links to them',async()=>{
  for(const goal of data.goals){
    const {questions}=data.checks.find(item=>item.goalId===goal.id),app=await open({hash:'#/check/'+goal.id});
    for(const [index,question] of questions.entries()){await app.press(segments(app.list())[(question.answer+1)%question.options.length]);await app.press(app.button(index<2?'Next question':'See my result'));}
    assert.ok(app.text().includes('0 of 3 correct'));
    const again=nodes(app.list().find(has('dev-result'))).filter(node=>node.type==='a').map(node=>node.props.href);
    for(const question of questions)assert.ok(again.includes('#/entry/'+goal.steps[question.reviewStep].id),goal.id);
    assert.equal(app.focused.props.id,'practice-result');
  }
});

test('answers are not lost when this browser cannot save them',async()=>{
  const goal=data.goals[0],{questions}=data.checks.find(item=>item.goalId===goal.id),app=await open({hash:'#/check/'+goal.id});
  app.blocked=true;
  for(const [index,question] of questions.entries()){await app.press(segments(app.list())[question.answer]);await app.press(app.button(index<2?'Next question':'See my result'));}
  assert.ok(app.text().includes('3 of 3 correct'));assert.ok(app.list().some(node=>node.props.role==='alert'),'The page says that saving does not work');
  await app.go('#/practice');assert.ok(app.text().includes('Started, 3 of 3 answered'));
  await app.go('#/check/'+goal.id);await app.press(app.button('See my result'));assert.ok(app.text().includes('3 of 3 correct'));
  app.blocked=false;await app.press(app.button('Try again'));assert.equal(app.headings('h2')[0],questions[0].prompt.en);
});

test('going from page to page works in a browser whose scrolling answers with a promise',async()=>{
  for(const lang of languages){
    const app=await open({lang}),chapter=chapters[0].id;
    assert.ok(app.box.scrollTo({top:0}) instanceof Promise,'the test browser scrolls the way current browsers do');
    for(const hash of ['#/dev-guides','#/entry/'+chapter,'#/dev-tools','#/home','#/practice','#/tokens','#/home']){
      await app.go(hash);assert.ok(app.text().length>100,lang+' '+hash+' is empty');assert.equal(app.headings('h1').length,1,lang+' '+hash);
    }
    await app.back();assert.ok(app.text().length>100,lang+' back');
  }
});
test('every page has its own browser title and an unknown address leads back',async()=>{
  for(const lang of languages){
    const app=await open({lang}),name=key=>app.box.AINOWNavigation.text(lang,key);
    assert.equal(app.title(),'AINOW Development');
    for(const [hash,title] of [['#/dev-guides',name('guide')],['#/practice',name('practice')],['#/tokens',name('tokens')],['#/saved',name('saved')],['#/dev-tools',name('tools')],['#/entry/'+chapters[0].id,say(chapters[0].title,lang)],['#/check/'+data.goals[0].id,say(data.goals[0].title,lang)]]){await app.go(hash);assert.equal(app.title(),title+' · AINOW Development');}
    await app.go('#/nowhere');levels(app,lang);assert.ok(app.links().includes('#/home'));assert.ok(app.title().startsWith(app.headings('h1')[0]));
  }
});

test('the frame has one main part and closes the menu after a choice',async()=>{
  const app=await open({hash:'#/entry/'+chapters[2].id}),all=nodes(app.tree);
  assert.ok(app.focused===null,'the keyboard starts at the top of the page');
  assert.equal(all.filter(node=>node.type==='main').length,1);
  const chapterLinks=all.filter(has('ainow-filter-group')).flatMap(nodes).filter(node=>node.type==='a');
  assert.deepEqual(chapterLinks.map(node=>node.props.href),chapters.map(entry=>'#/entry/'+entry.id));
  assert.deepEqual(chapterLinks.filter(node=>node.props['aria-current']).map(node=>node.props.href),['#/entry/'+chapters[2].id]);
  const menu=()=>nodes(app.tree).find(node=>node.props.isOpen!==undefined).props.isOpen;
  assert.equal(menu(),false);
  await app.press(nodes(app.tree).find(node=>node.props['data-header-control']==='menu'));assert.equal(menu(),true);
  await app.go('#/entry/'+chapters[3].id);assert.equal(menu(),false);
});
