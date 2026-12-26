const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const core=require('../dev/core.js');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(' '):tree&&typeof tree==='object'?tree.props.dangerouslySetInnerHTML?tree.props.dangerouslySetInnerHTML.__html.replace(/<[^>]+>/g,' '):words(tree.children):tree==null||typeof tree==='boolean'?'':String(tree);
const text=tree=>words(tree).replace(/\s+/g,' ').replace(/ ([,.:;)])/g,'$1').trim();
const pageScripts=[...read('dev/index.html').matchAll(/<script src="([^"?]+)/g)].map(match=>path.posix.join('dev',match[1])).filter(file=>!/tailwind|vendor/.test(file));
const catalog={window:{}};vm.runInNewContext(read('dev/data/catalog.js'),catalog);
const data=catalog.window.AINOW_DEV_DATA,items=data.library.items;

function miniReact(changed){
  const kept=new Map(),queue=[];let now,seen;
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
  const slot=make=>now.slots[now.at++]??=make();
  const React={
    Fragment:'fragment',Component:class{},forwardRef:draw=>props=>draw(props,props.ref),
    createElement:(type,props,...children)=>({type,props:props||{},children}),
    createContext:value=>{const context={value};context.Provider={context};return context;},
    useContext:context=>context.value,
    useState:initial=>{const own=slot(()=>{const state={value:typeof initial==='function'?initial():initial};state.set=value=>{const next=typeof value==='function'?value(state.value):value;if(!Object.is(next,state.value)){state.value=next;changed();}};return state;});return [own.value,own.set];},
    useRef:value=>slot(()=>({current:value})),
    useMemo:(make,deps)=>{const own=slot(()=>({}));if(!same(deps,own.deps))Object.assign(own,{value:make(),deps});return own.value;},
    useCallback:(fn,deps)=>React.useMemo(()=>fn,deps),
    useEffect:(run,deps)=>{const own=slot(()=>({}));if(!deps||!same(deps,own.deps)){own.deps=deps;queue.push(()=>{own.stop?.();own.stop=run();});}}
  };
  const grow=(node,place,element)=>{
    if(Array.isArray(node))return node.map((child,index)=>grow(child,place+'/'+(child?.props?.key??index),element));
    if(!node||typeof node!=='object')return node;
    if(node.type?.context){const {context}=node.type,before=context.value;context.value=node.props.value;const children=grow(node.children,place,element);context.value=before;return {...node,type:'context',children};}
    if(typeof node.type==='function'){
      const at=place+':'+node.type.name,own=kept.get(at)||{slots:[]},before=now;
      kept.set(at,own);seen.add(at);own.at=0;now=own;
      const result=node.type({...node.props,children:node.children});now=before;
      return {...node,name:node.type.name,children:grow(result,at,element)};
    }
    const grown={...node,children:grow(node.children,place,element)};
    if(node.props.ref&&typeof node.props.ref==='object')node.props.ref.current=element(grown,place);
    return grown;
  };
  return {React,render:(root,element,show)=>{
    seen=new Set();const tree=grow(root,'app',element);
    for(const [at,own] of kept)if(!seen.has(at)){for(const slot of own.slots)slot.stop?.();kept.delete(at);}
    show(tree);while(queue.length)queue.shift()();
  }};
}

function open({lang='en',hash='#/home',stored={},session={},copies=true}={}){
  const values=new Map(Object.entries({'ainow-lang':lang,...stored})),sessions=new Map(Object.entries(session)),listeners=new Map(),timers=[],copied=[],downloads=[],history=[hash];
  const page={blocked:false,active:null,tree:null};let dirty=true,rootNode,current=hash;
  const {React,render}=miniReact(()=>{dirty=true;});
  const storage=map=>({getItem:key=>{if(page.blocked)throw Error('Unavailable');return map.get(key)??null;},setItem:(key,value)=>{if(page.blocked)throw Error('Unavailable');map.set(key,String(value));},removeItem:key=>map.delete(key)});
  const emit=(type,event={})=>{for(const fn of [...listeners.get(type)||[]])fn({type,preventDefault(){},...event});};
  const element=(node,place)=>({node,place,style:{},classList:{toggle(){},add(){},remove(){}},scrollTop:0,isConnected:true,focus(){page.active=this;},getAttribute:name=>node.props[name]??null,setAttribute(){},contains:()=>false,closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},removeEventListener(){},scrollIntoView(){},getBoundingClientRect:()=>({top:0,bottom:0,left:0,width:0,height:0}),click(){},remove(){}});
  const inMain=()=>nodes(nodes(page.tree).find(node=>node.type==='main'));
  const sandbox={console,URL,URLSearchParams,Intl,Event:class{constructor(type){this.type=type;}},Blob:class{constructor(parts,options){this.parts=parts;this.type=options?.type;}},encodeURIComponent,decodeURIComponent,React,
    ReactDOMClient:{createRoot:()=>({render:node=>{rootNode=node;}})},lucide:new Proxy({},{get:(_,name)=>name==='createElement'?undefined:()=>null,has:()=>true,ownKeys:()=>[]}),
    setTimeout:(fn,wait)=>{const timer={fn,wait,on:true};timers.push(timer);return timer;},clearTimeout:timer=>{if(timer)timer.on=false;},
    localStorage:storage(values),sessionStorage:storage(sessions),navigator:{clipboard:{writeText:async value=>{if(!copies)throw Error('Denied');copied.push(value);}}},
    matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),scrollY:0,scrollTo:options=>{sandbox.scrollY=options.top;},requestAnimationFrame:fn=>fn(),cancelAnimationFrame(){},open:url=>{page.opened=url;},
    addEventListener:(type,fn)=>{if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(fn);},removeEventListener:(type,fn)=>listeners.get(type)?.delete(fn),dispatchEvent:event=>{emit(event.type);return true;},
    location:{protocol:'file:',pathname:'/AINOW/dev/index.html',search:'',href:'file:///AINOW/dev/index.html',get hash(){return current;},set hash(value){visit('#'+String(value).replace(/^#/,''));},replace(value){page.replaced=value;}},
    history:{scrollRestoration:'auto',back:()=>{history.pop();current=history.at(-1);emit('hashchange');}},
    document:{currentScript:{src:'file:///AINOW/assets/platform.js'},title:'',body:{append(){},appendChild(){},style:{}},head:{appendChild:script=>{const file='dev/'+script.src;page.loading=(page.loading||Promise.resolve()).then(()=>{if(fs.existsSync(path.join(root,file))&&!page.offline){vm.runInContext(read(file),sandbox);script.onload();}else script.onerror();});}},
      documentElement:{dataset:{theme:'light'},classList:{toggle(){}},lang:''},addEventListener(){},removeEventListener(){},execCommand:()=>false,
      createElement:tag=>{const made={...element({props:{}},tag),tagName:tag,select(){}};if(tag==='a')made.click=()=>downloads.push({name:made.download,href:made.href});return made;},
      getElementById:id=>{const found=nodes(page.tree).find(node=>node.props.id===id);return found?element(found,id):id==='root'?{}:null;},querySelector:()=>null,
      querySelectorAll:selector=>selector==='.ainow-main a'?inMain().filter(node=>node.type==='a').map(node=>element(node,'a')):[]}};
  function visit(next){if(next===current)return;current=next;history.push(next);emit('hashchange');}
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  sandbox.URL.createObjectURL=blob=>{downloads.push({blob});return 'blob:one';};sandbox.URL.revokeObjectURL=()=>{};
  for(const file of pageScripts)vm.runInContext(read(file),sandbox,{filename:file});
  const draw=()=>{for(let turn=0;turn<40&&dirty;turn++){dirty=false;render(rootNode,element,tree=>{page.tree=tree;});}assert.equal(dirty,false,'the page keeps changing');return page.tree;};
  const settle=async()=>{for(let turn=0;turn<20;turn++){draw();await page.loading;await new Promise(resolve=>setImmediate(resolve));if(!dirty)break;}return draw();};
  const wait=async()=>{const due=timers.splice(0).filter(timer=>timer.on);for(const timer of due)timer.fn();await settle();};
  const all=()=>nodes(page.tree),main=()=>inMain();
  const label=node=>node.props['aria-label']||text(node);
  const find=(type,name,list=main())=>list.find(node=>node.type===type&&(name instanceof RegExp?name.test(label(node)):label(node)===name));
  const need=(type,name,list)=>{const found=find(type,name,list);assert.ok(found,type+': '+name+' in '+main().filter(node=>node.type===type).map(label).join(' | ').slice(0,600));return found;};
  return {sandbox,values,sessions,copied,downloads,page,settle,wait,all,main,find,need,emit:async(type,event)=>{emit(type,event);await settle();},
    go:async next=>{visit(next);await settle();},back:async()=>{sandbox.history.back();await settle();},
    press:async(name,list)=>{const node=need('button',name,list);assert.ok(!node.props.disabled,name+' is disabled');node.props.onClick?.({preventDefault(){},stopPropagation(){},currentTarget:element(node,'button'),target:element(node,'button')});await settle();},
    type:async(name,value)=>{const field=main().find(node=>['input','textarea','select'].includes(node.type)&&(node.props.id===name||node.props.name===name));assert.ok(field,'field '+name);field.props.onChange({target:{value,name}});await settle();},
    heading:()=>text(main().find(node=>node.type==='h1')),cards:()=>main().filter(node=>node.type==='article'&&/(^| )ainow-template-card( |$)/.test(node.props.className||'')),text:()=>text(nodes(page.tree).find(node=>node.type==='main')),
    state:()=>JSON.parse(values.get(core.key)||'null')};
}
const start=async options=>{const app=open(options);await app.settle();return app;};

test('the four catalogues show every entry, also the examples that AINOW wrote',async()=>{
  const sizes={'dev-tools':7,'dev-skills':1003,'dev-connectors':1003,'dev-workflows':200};
  for(const [kind,size] of Object.entries(sizes)){
    assert.equal(core.browse(items,kind).length,size,kind);
    for(const lang of languages){
      const app=await start({lang,hash:'#/'+kind});
      assert.ok(app.text().includes(app.sandbox.AINOWPlatform.number(lang,size)),lang+' '+kind);
      assert.equal(app.cards().length,Math.min(size,12),lang+' '+kind);
    }
  }
});

const skillFiles=vm.createContext({window:{}}),skillText=entry=>{const hash=entry.contentFile.slice(0,-3);vm.runInContext(read('dev/data/skills/'+hash+'.js'),skillFiles);return skillFiles.window.AINOW_DEV_SKILLS[hash];};
const decode=html=>html.replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
test('every skill file is shown with all of its words and nothing in it can run',()=>{
  const allowed=/^<\/?(?:h3|h4|p|br|ul|ol(?: start="\d+")?|li|pre|code|strong|em|blockquote class="ainow-note"|blockquote|div class="dev-scroll" tabindex="0"|div|table|thead|tbody|tr|th|td|a href="https:\/\/[^"<>\s]+" target="_blank" rel="noopener noreferrer"|a)>$/;
  const wordsOf=value=>value.normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[];
  for(const entry of items.filter(x=>x.contentFile)){
    const {instructions}=core.skillSections(skillText(entry)),html=core.readable(instructions);
    for(const tag of html.match(/<[^>]*>/g)||[])assert.match(tag,allowed,entry.id);
    const plain=instructions.replace(/^[\s>]*(?:`{3,}|~{3,})[^`\n]*$/gm,' ').replace(/\[(`?)([^\]`]+)\1\]\(\2\)/g,' $2 ').replace(/\]\((?:https:\/\/|#)[^\s)]+\)/g,' ').replace(/^(?:[\s>]*(?:[-*+•]|\d{1,3}[.)])\s+)+/gm,' ');
    const left=new Map();for(const word of wordsOf(decode(html)))left.set(word,(left.get(word)||0)+1);
    for(const word of wordsOf(plain)){assert.ok(left.get(word)>0,entry.id+' lost '+word);left.set(word,left.get(word)-1);}
  }
});
test('lists, numbers, code, tables and links of a skill file stay what they are',()=>{
  const html=core.readable('# Title\n\nFirst line,\nsecond line.\n\n3. Three\n   - inner `a|b`\n4. Four\n\n```js\nif (a < b) {\n  go("x");\n}\n```\n\n| Name | Use |\n|---|---|\n| `a|b` | **bold** |\n\n> Quote\n\n[Docs](https://example.test/a?b=1&c=2) [File](references/one.md) [`two.md`](two.md) [Below](#below) [Old](http://example.test/) [Bad](javascript:alert(1)) <script>alert(1)</script>');
  assert.ok(html.startsWith('<h3>Title</h3><p>First line,<br>second line.</p><ol start="3"><li>Three<ul><li>inner <code>a|b</code></li></ul></li><li>Four</li></ol>'),html);
  assert.ok(html.includes('<pre><code>if (a &lt; b) {\n  go(&quot;x&quot;);\n}</code></pre>'));
  assert.ok(html.includes('<thead><tr><th>Name</th><th>Use</th></tr></thead><tbody><tr><td><code>a|b</code></td><td><strong>bold</strong></td></tr></tbody>'));
  assert.ok(html.includes('<blockquote class="ainow-note"><p>Quote</p></blockquote>'));
  assert.ok(html.includes('<a href="https://example.test/a?b=1&amp;c=2" target="_blank" rel="noopener noreferrer">Docs</a>'));
  assert.ok(html.includes(' File (<code>references/one.md</code>) <code>two.md</code> Below Old (<code>http://example.test/</code>) ')&&html.includes('[Bad](javascript:alert(1))')&&html.includes('&lt;script&gt;'));
  assert.equal(core.readable('## Two\n#### Four\n### Three'),'<h3>Two</h3><h4>Four</h4><h4>Three</h4>');
  assert.equal(core.readable('### Three\n#### Four'),'<h3>Three</h3><h4>Four</h4>');
});

const resultWords={
  en:{fits:'Your text is about 1,250 tokens. It fits.',over:'It does not fit',empty:'Write or paste a text',wrong:'Enter a whole number, 0 or more.'},
  mk:{fits:'Вашиот текст има околу 1.250 токени. Има доволно место.',over:'Нема доволно место',empty:'Напишете или вметнете текст',wrong:'Внесете цел број, 0 или поголем.'},
  sq:{fits:'Teksti juaj ka rreth 1.250 tokenë. Ka vend të mjaftueshëm.',over:'Nuk ka vend të mjaftueshëm',empty:'Shkruani ose ngjitni një tekst',wrong:'Shkruani një numër të plotë, 0 ose më të madh.'}
};
for(const lang of languages)test('the calculator counts the whole text and says in words whether it fits in '+lang,async()=>{
  const app=await start({lang,hash:'#/tokens'}),said=resultWords[lang],result=()=>text(app.main().find(node=>node.props.id==='token-result'));
  assert.ok(result().includes(said.empty),result());
  await app.type('token-text','a'.repeat(lang==='en'?5000:3125));assert.ok(result().includes(said.fits),result());
  const long='я'.repeat(60000);await app.type('token-text',long);
  assert.equal(app.main().find(node=>node.props.id==='token-text').props.value.length,60000);
  assert.ok(app.main().every(node=>node.type!=='textarea'||node.props.maxLength===undefined));
  assert.ok(result().includes(said.over)&&result().includes(app.sandbox.AINOWPlatform.number(lang,lang==='en'?15000:24000)),result());
  for(const written of ['128.000','128,000','128 000','128000']){await app.type('token-space',written);assert.ok(result().includes(app.sandbox.AINOWPlatform.number(lang,128000))&&!result().includes(said.over),written+': '+result());}
  for(const written of ['','abc','-4','1.5']){
    await app.type('token-reply',written);const field=app.main().find(node=>node.props.id==='token-reply');
    assert.equal(field.props['aria-invalid'],true,written);assert.ok(field.props['aria-describedby'].includes('token-reply-error'));
    assert.equal(text(app.main().find(node=>node.props.id==='token-reply-error')),said.wrong);
  }
  await app.type('token-reply','500');await app.go('#/entry/ai-model');await app.back();
  assert.equal(app.main().find(node=>node.props.id==='token-text').props.value,long);assert.equal(app.main().find(node=>node.props.id==='token-reply').props.value,'500');
  await app.type('token-exact','4000');assert.ok(result().includes(app.sandbox.AINOWPlatform.number(lang,4000)),result());
});
test('whole numbers may be written with the separators of every language',()=>{
  for(const [written,value] of [['0',0],[' 8000 ',8000],['8,000',8000],['8.000',8000],['1 048 576',1048576],['1\u00a0000',1000]])assert.equal(core.wholeNumber(written),value,written);
  for(const written of ['','  ','8.5','8,00','-1','1e3','eight','99999999999999999999'])assert.equal(core.wholeNumber(written),null,written);
});

const work=(more={})=>({[core.key]:JSON.stringify({...core.emptyState(),...more})});
const skills=items.filter(x=>x.kind==='dev-skills'),connectors=items.filter(x=>x.kind==='dev-connectors'),workflows=items.filter(x=>x.kind==='dev-workflows');
test('every filter in the side menu has a number that matches the list it opens',async()=>{
  const number=value=>value.toLocaleString('en');
  const app=await start({hash:'#/dev-skills',stored:work({saved:[skills[5].id],read:['mk:'+skills[5].id,'sq:'+skills[9].id]})});
  const filters=()=>app.all().filter(node=>node.type==='button'&&node.props['data-ui-action']==='filter'),counted=node=>text(nodes(node).find(part=>/ainow-menu-count/.test(part.props.className||'')));
  assert.deepEqual(filters().slice(0,4).map(node=>text(node)),['All '+number(1003),'Saved 1','Unread '+number(1001),'Read 2']);
  assert.equal(filters().length,4+Object.keys(data.library.topics).length);
  for(const choice of filters().map(node=>node.props['data-ui-value'])){
    const button=filters().find(node=>node.props['data-ui-value']===choice),expected=counted(button);
    button.props.onClick({});await app.settle();
    const line=text(app.main().find(node=>node.type==='p'&&node.props.role==='status'));
    assert.ok(line.startsWith(expected+' '),choice+': '+line+' instead of '+expected);
    const chips=app.main().filter(node=>node.props.className==='ainow-filter-chip');assert.equal(chips.length,choice?1:0,choice);
    for(const chip of chips){chip.props.onClick({});await app.settle();}
    assert.equal(app.main().filter(node=>node.props.className==='ainow-filter-chip').length,0);
  }
});
test('connections can be limited to those that run online or on the own computer',async()=>{
  const local=connectors.filter(x=>x.facts?.transports.includes('stdio')),online=connectors.filter(x=>/http|sse/.test(x.facts?.transports));
  assert.equal(core.matches(connectors,{place:'local'}).length,local.length);assert.equal(core.matches(connectors,{place:'online'}).length,online.length);
  const app=await start({lang:'mk',hash:'#/dev-connectors'});
  await app.press(/^На вашиот компјутер/,app.all());assert.ok(app.text().includes(app.sandbox.AINOWPlatform.number('mk',local.length)+' од '),app.text().slice(0,400));
  assert.ok(app.find('button','Отстрани филтер: На вашиот компјутер'));
});
test('a filter chosen on a phone closes the drawer, and one chosen on an entry opens the list',async()=>{
  const app=await start({hash:'#/dev-workflows'}),aside=()=>app.all().find(node=>node.name==='SidebarWrapper').props.isOpen;
  app.main().find(node=>node.props['data-ui-action']==='filters').props.onClick({});await app.settle();assert.equal(aside(),'filters');
  await app.press(/^Data & AI/,app.all());assert.equal(aside(),false);assert.equal(app.cards().length,12);assert.ok(app.text().includes('25 of 200 workflows'));
  await app.go('#/entry/'+workflows[0].id);await app.press(/^Cloud & DevOps/,app.all());
  assert.equal(app.sandbox.location.hash,'#/dev-workflows');assert.ok(app.find('button','Remove filter: Cloud & DevOps'));
});

const placeholder=/\[[^\]\n]+\]/;
for(const lang of languages)test('a work text can be copied, changed, noted and taken to an AI app in '+lang,async()=>{
  const entry=workflows.find(x=>x.inputs&&!placeholder.test(core.text(x.example))),app=await start({lang,hash:'#/entry/'+entry.id}),field=()=>app.main().find(node=>node.props.id==='example-text');
  const copyTop={en:'Copy the text for AI',mk:'Копирајте го текстот за ВИ',sq:'Kopjoni tekstin për IA-në'}[lang],brackets={en:/brackets/,mk:/загради/,sq:/kllapa/}[lang];
  const original=field().props.value;assert.ok(original.includes(core.text(entry.title,lang))&&core.text(entry.steps,lang).every(step=>original.includes(step)),original);
  assert.doesNotMatch(app.text(),brackets);
  await app.press(copyTop);assert.equal(app.copied.at(-1),original);
  await app.type('example-text',original+'\nмоја белешка');await app.press(copyTop);assert.equal(app.copied.at(-1),original+'\nмоја белешка');
  const tool=app.sandbox.AINOWPromptActions.tools[0];
  await app.press(new RegExp(tool.name));assert.equal(app.page.opened,tool.url);assert.equal(app.copied.at(-1),original+'\nмоја белешка');
  assert.ok(app.text().includes(app.sandbox.AINOWPromptActions.ui(lang).hint));
  await app.go('#/entry/'+encodeURIComponent('catalog-skill:professional-proofreader'));assert.match(app.text(),brackets);assert.match(field().props.value,placeholder);
});
for(const lang of languages)test('the examples from AINOW are written in the language of the page in '+lang,async()=>{
  const own=data.library.items.filter(entry=>entry.example&&entry.kind!=='dev-guides'&&!/^catalog-/.test(entry.id));assert.equal(own.length,213);
  const app=await start({lang}),foreign=[];
  for(const entry of own){
    await app.go('#/entry/'+entry.id);const text=app.main().find(node=>node.props.id==='example-text').props.value,letters=text.replace(/^---[^]*?---/,'').replace(/\p{Script=Latin}*(GitHub|AI|MCP)\p{Script=Latin}*/gu,'');
    if(lang==='mk'?!/\p{Script=Cyrillic}{3}/u.test(letters):lang==='sq'?!/[ëç]/.test(letters):/[ëç]|\p{Script=Cyrillic}/u.test(letters))foreign.push(entry.id);
  }
  assert.deepEqual(foreign,[]);
});
for(const lang of languages)test('the connector list says what MCP means and how the list was made in '+lang,async()=>{
  const app=await start({lang,hash:'#/dev-connectors'});
  assert.ok(app.text().includes('Model Context Protocol'));assert.match(app.text(),{en:/alphabetical/,mk:/азбучен ред/,sq:/sipas alfabetit/}[lang]);
});
test('tool cards name the app and its use as two things',async()=>{
  for(const lang of languages){
    const app=await start({lang,hash:'#/dev-tools'});
    for(const [index,entry] of items.filter(x=>x.kind==='dev-tools').entries()){
      const [name,use]=core.text(entry.title,lang).split(' · '),card=app.cards()[index];
      assert.equal(text(nodes(card).find(node=>node.type==='h2')),name);assert.ok(text(card).includes(use)&&text(card).includes(entry.maker),text(card));assert.ok(!text(card).includes('·'));
    }
  }
});
test('an empty saved page leads to the guide',async()=>{
  const app=await start({hash:'#/saved'});
  await app.press('Open the guide');assert.equal(app.sandbox.location.hash,'#/dev-guides');
});

for(const lang of languages)test('search finds entries by the words of the page language and says when names are in English in '+lang,async()=>{
  const app=await start({lang,hash:'#/dev-workflows'}),query={en:'glossary',mk:'речник',sq:'glosar'}[lang];
  await app.type('dev-search',query);await app.wait();
  assert.ok(app.cards().length>0&&app.cards().length<12,app.cards().length);
  assert.ok(app.cards().every(card=>nodes(card).every(node=>node.props.lang!=='en')));
  await app.go('#/dev-skills');assert.equal(app.main().find(node=>node.props.id==='dev-search').props.value,'');
  const english=nodes(app.cards()[0]).find(node=>node.props.lang==='en');assert.ok(english,'the description is marked as English');
  assert.equal(/на англиски|në anglisht/.test(app.text()),lang!=='en');
  await app.type('dev-search','zzzz qqqq');await app.wait();assert.equal(app.cards().length,0);
  await app.press(app.sandbox.AINOWUi.text(lang,'clear'));await app.wait();assert.equal(app.cards().length,12);
});
test('the language of a published text is told from the text itself',()=>{
  const words=id=>{const entry=items.find(x=>x.id===id);return core.text(entry.title)+'. '+core.text(entry.summary);};
  const known={en:['catalog-skill:professional-proofreader','catalog-skill:bdistill-behavioral-xray','catalog-mcp:ai.aqta/seal','catalog-mcp:ai.exa/exa'],pt:['catalog-skill:amazon-alexa','catalog-skill:leiloeiro-risco','catalog-skill:yann-lecun-filosofia','catalog-mcp:ai.libelus/conector'],es:['catalog-skill:10-andruia-skill-smith','catalog-skill:x402-express-wrapper'],zh:['catalog-skill:ai-analyzer'],ko:['catalog-mcp:ai.hotker/hotker']};
  for(const [lang,ids] of Object.entries(known))for(const id of ids)assert.equal(core.languageOf(words(id)),lang,id);
  for(const short of ['','Exa','SQL 2.0'])assert.equal(core.languageOf(short),'en');
  assert.equal(core.languageOf('Para o projeto.\n```\nthe and of to for with\n```'),'pt','program code does not count');
});
for(const lang of languages)test('a published text that is not in English says so and is marked with its own language in '+lang,async()=>{
  const portuguese={en:'in Portuguese',mk:'на португалски',sq:'në portugalisht'}[lang],english={en:'in English',mk:'на англиски',sq:'në anglisht'}[lang];
  const app=await start({lang,hash:'#/dev-skills'}),marks=()=>[...new Set(app.main().filter(node=>node.type==='h1'||/ainow-article-body/.test(node.props.className||'')).flatMap(nodes).map(node=>node.props.lang).filter(Boolean))];
  await app.type('dev-search','whatsapp cloud api');await app.wait();
  const card=app.cards().find(card=>text(card).includes('Whatsapp Cloud API'));
  assert.ok(text(card).includes(portuguese),text(card));assert.ok(nodes(card).some(node=>node.props.lang==='pt'));
  await app.go('#/entry/'+encodeURIComponent('catalog-skill:whatsapp-cloud-api'));
  assert.ok(app.text().includes(portuguese));assert.ok(!app.text().includes(english));assert.deepEqual(marks(),['pt']);
  await app.go('#/entry/'+encodeURIComponent('catalog-skill:amazon-alexa'));
  assert.ok(app.text().includes(english),'its text is in English, only the description is not');assert.deepEqual(marks().sort(),['en','pt']);
  await app.go('#/entry/'+encodeURIComponent('catalog-skill:professional-proofreader'));
  assert.ok(app.text().includes(english));assert.deepEqual(marks(),['en']);
});
test('the best match comes first and a word inside another word comes last',async()=>{
  const app=await start({hash:'#/dev-skills'}),title=card=>text(nodes(card).find(node=>node.type==='h2'));
  await app.type('dev-search','git');await app.wait();
  assert.ok(app.cards().slice(0,8).every(card=>/\bgit\b/i.test(title(card))),app.cards().map(title).join(', '));
});
test('an address with words opens the list with exactly these words',async()=>{
  const app=await start({hash:'#/dev-skills?q=email',session:{ainow_dev_lists:JSON.stringify({'dev-skills':{query:'video',topic:'media',status:'saved',view:'list',sort:'title',page:3}})}});
  const words=()=>app.main().find(node=>node.props.id==='dev-search').props.value;
  assert.equal(words(),'email');assert.ok(app.cards().length>0);
  await app.go('#/dev-skills?q=browser');assert.equal(words(),'browser');
  await app.go('#/dev-connectors?q=calendar');assert.equal(words(),'calendar');
  await app.go('#/dev-skills');assert.equal(words(),'browser');
});

test('Back returns to the same list, page, place and card',async()=>{
  const app=await start({hash:'#/dev-skills'});
  await app.press('Page 2');await app.press('Page 3');
  const page=()=>text(app.main().find(node=>/pagination/.test(node.props.className||'')));
  const before=page(),card=app.cards()[4],link=nodes(card).find(node=>node.type==='a');assert.ok(before.includes('25–36'),before);
  app.sandbox.scrollY=1480;await app.go(link.props.href);assert.equal(app.sandbox.scrollY,0);assert.equal(app.page.active.node.props.id,'main-content');
  await app.back();
  assert.equal(page(),before);assert.equal(app.sandbox.scrollY,1480);assert.equal(app.page.active.node.props.href,link.props.href);
  const again=await start({hash:'#/dev-skills',session:{ainow_dev_lists:app.sessions.get('ainow_dev_lists')}});
  assert.equal(text(again.main().find(node=>/pagination/.test(node.props.className||''))),before);
});
test('the browser tab names the page in every language',async()=>{
  for(const lang of languages){
    const app=await start({lang,hash:'#/dev-workflows'}),title=()=>app.sandbox.document.title;
    assert.equal(title(),app.heading()+' · AINOW Development');
    for(const hash of ['#/tokens','#/saved','#/dev-connectors','#/entry/'+workflows[3].id,'#/entry/'+encodeURIComponent(skills.at(-1).id)]){await app.go(hash);assert.equal(title(),app.heading()+' · AINOW Development',hash);}
    await app.go('#/home');assert.equal(title(),'AINOW Development');
  }
});

const asideWords={en:'Saved entries that are not in this version of Development: 2. They are kept and are part of your backup.',mk:'Зачувани записи што ги нема во оваа верзија на Развој: 2. Тие се чуваат и се дел од вашата резервна копија.',sq:'Zëra të ruajtur që nuk janë në këtë version të Zhvillimit: 2. Ata ruhen dhe janë pjesë e kopjes suaj rezervë.'};
for(const lang of languages)test('saved work from another version stays in storage and is mentioned in '+lang,async()=>{
  const stored=work({saved:['no-longer-here',skills[0].id],read:['mk:also-gone'],notes:'мое'}),app=await start({lang,hash:'#/saved',stored});
  assert.ok(app.text().includes(asideWords[lang]),app.text().slice(0,700));
  await app.go('#/entry/'+workflows[2].id);await app.press(app.sandbox.AINOWUi.text(lang,'save'));
  const kept=app.state();
  assert.ok(kept.saved.includes('no-longer-here')&&kept.saved.includes(skills[0].id)&&kept.saved.includes(workflows[2].id),JSON.stringify(kept.saved));
  assert.ok(kept.read.includes('mk:also-gone'));assert.equal(kept.notes,'мое');
});
test('unreadable work is never replaced and the message leads to Settings',async()=>{
  for(const lang of languages){
    const app=await start({lang,hash:'#/dev-skills',stored:{[core.key]:'{"version":1,"saved":'}});
    const notice=app.main().find(node=>/ainow-notice is-problem/.test(node.props.className||''));assert.ok(notice);
    assert.ok(nodes(notice).some(node=>node.type==='a'&&node.props.href===app.sandbox.AINOWPlatform.href('settings')));
    await app.press(new RegExp('^'+app.sandbox.AINOWUi.text(lang,'save')+': '),nodes(app.cards()[0]));
    assert.equal(app.values.get(core.key),'{"version":1,"saved":');
    app.values.set(core.key,JSON.stringify({...core.emptyState(),saved:[skills[3].id]}));await app.emit('storage',{key:core.key});
    assert.ok(!app.main().some(node=>/is-problem/.test(node.props.className||'')));
    await app.go('#/saved');assert.ok(app.text().includes(core.text(skills[3].title)));
  }
});
test('a blocked storage is announced and the text stays on the page',async()=>{
  const app=await start({hash:'#/entry/'+workflows[1].id});app.page.blocked=true;
  await app.type('example-text','only here');
  assert.equal(app.main().find(node=>node.props.id==='example-text').props.value,'only here');
  assert.ok(app.main().some(node=>/is-problem/.test(node.props.className||'')));
  await app.press('Copy the text for AI');assert.equal(app.copied.at(-1),'only here');
  app.page.blocked=false;await app.type('example-text','now kept');
  assert.ok(!app.main().some(node=>/is-problem/.test(node.props.className||'')));assert.equal(app.state().drafts[workflows[1].id],'now kept');
});
test('a changed text is kept when leaving, after a reload and until it is put back',async()=>{
  const entry=workflows[4],hash='#/entry/'+entry.id,app=await start({hash}),field=page=>page.main().find(node=>node.props.id==='example-text').props.value,original=field(app);
  await app.type('example-text','my own words');await app.go('#/dev-workflows');await app.go(hash);assert.equal(field(app),'my own words');
  assert.deepEqual(app.state().saved,[],'writing does not save the entry for the person');
  const later=await start({lang:'sq',hash,stored:{[core.key]:app.values.get(core.key)}});assert.equal(field(later),'my own words');
  await later.go('#/saved');assert.ok(later.text().includes('my own words')&&later.text().includes(core.text(entry.title,'sq')));
  await app.press('Back to the original');assert.equal(field(app),original);assert.deepEqual(app.state().drafts,{});
});
test('removing from the saved page can be undone for every kind of work',async()=>{
  const check=data.checks[0],guide=items.find(x=>x.kind==='dev-guides'),result='en:'+check.goalId+':'+check.revision;
  const stored=work({saved:[skills[8].id],read:['mk:'+guide.id],drafts:{[workflows[6].id]:'draft words'},results:{[result]:{answers:check.questions.map(question=>question.answer)}}});
  const app=await start({hash:'#/saved',stored}),before=app.state(),names=[skills[8].title,workflows[6].title,guide.title,data.goals.find(x=>x.id===check.goalId).title].map(title=>core.text(title));
  for(const name of names){
    await app.press('Remove: '+name);const without=app.state();assert.notDeepEqual(without,before,name);
    assert.ok(app.text().includes('Removed'));
    await app.press('Undo: '+name);assert.deepEqual(app.state(),before,name);
  }
  await app.press('Remove: '+names[0]);await app.go('#/home');await app.go('#/saved');assert.ok(!app.find('button','Undo: '+names[0])&&!app.text().includes(names[0]));
});
test('read marks count in every language and can be taken back',async()=>{
  const entry=connectors[40],app=await start({lang:'sq',hash:'#/entry/'+encodeURIComponent(entry.id),stored:work({read:['en:'+entry.id]})});
  await app.press('Shënojeni si të palexuar');assert.deepEqual(app.state().read,[]);
  await app.press('Shënojeni si të lexuar');assert.deepEqual(app.state().read,['sq:'+entry.id]);
});
test('notes take a text without losing what is there and say when they are full',async()=>{
  const app=await start({hash:'#/entry/'+workflows[9].id,stored:work({notes:'before'})}),words=app.main().find(node=>node.props.id==='example-text').props.value;
  await app.press('Add to notes');assert.equal(app.state().notes,'before\n\n'+words);
  await app.type('example-text','x'.repeat(100000));await app.press('Add to notes');assert.equal(app.state().notes,'before\n\n'+words);
  assert.ok(app.all().some(node=>/notes are full/.test(text(node))));
});
test('a skill can be copied and downloaded exactly as published, and a missing file can be tried again',async()=>{
  const entry=skills.find(x=>x.contentFile),source=skillText(entry),app=await start({hash:'#/dev-skills'});
  app.page.offline=true;await app.go('#/entry/'+encodeURIComponent(entry.id));assert.ok(app.main().some(node=>/is-problem/.test(node.props.className||'')));
  assert.ok(app.need('button','Copy the skill').props.disabled&&app.need('button','Download').props.disabled);
  app.page.offline=false;await app.press('Try again');
  await app.press('Copy the skill');assert.equal(app.copied.at(-1),source);
  await app.press('Download');assert.equal(app.downloads.find(item=>item.name).name,'SKILL.md');const {blob}=app.downloads.find(item=>item.blob);assert.equal(blob.parts.join(''),source);assert.match(blob.type,/^text\/markdown/);
});
test('a failed copy is said in words',async()=>{
  for(const lang of languages){
    const app=await start({lang,hash:'#/entry/'+workflows[0].id,copies:false});
    await app.press({en:'Copy the text for AI',mk:'Копирајте го текстот за ВИ',sq:'Kopjoni tekstin për IA-në'}[lang]);
    assert.ok(app.all().some(node=>text(node)===app.sandbox.AINOWUi.text(lang,'copyFailed')));
  }
});
test('only the three saved things decide what the saved page shows, never Business notes',async()=>{
  const app=await start({hash:'#/saved',stored:{'ainow-scratchpad':'business words',scratchpad:'business words'}});
  assert.ok(!app.text().includes('business words'));assert.ok(app.text().includes(app.sandbox.AINOWUi.text('en','savedTitle')));
});
