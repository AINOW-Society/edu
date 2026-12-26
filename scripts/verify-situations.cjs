const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const languages=['en','mk','sq'];
const s={};s.window=s;vm.createContext(s);
for(const file of ['assets/prompt-text.js','assets/prompt-actions.js','biz/data/data-situations.js','biz/data/data-playbooks.js','biz/locales/locales-en.js','biz/locales/locales-mk.js','biz/locales/locales-sq.js','biz/src/situations-core.js'])if(fs.existsSync(path.join(root,file)))vm.runInContext(read(file),s,{filename:file});
const core=s.AINOW['src/situations-core'];
const {SITUATIONS}=s.AINOW['data/data-situations'],{playbooksData}=s.AINOW['data/data-playbooks'];
const look=(lang,key)=>key.split('.').reduce((value,part)=>value?.[part],s.AINOW['locales/locales-'+lang].data);
const translate=lang=>key=>look(lang,key)||look('en',key)||key;
const words=Object.fromEntries(languages.map(lang=>[lang,translate(lang)]));
const items=core?.items(SITUATIONS,playbooksData)||[];
const find=id=>items.find(item=>item.id===id);
const group=id=>id.slice(0,5);
const filled=item=>Object.fromEntries(item.questions.map((question,index)=>[question.id,question.options?index%question.options.length:'marker-'+index]));
const texts=result=>[result.quick,result.full,...result.chains];

test('all 453 situations are listed once, each with questions and texts',()=>{
  assert.equal(items.length,SITUATIONS.length+playbooksData.length);assert.equal(items.length,453);
  assert.equal(new Set(items.map(item=>item.id)).size,453);
  for(const item of items){
    assert.equal(item.questionCount,item.questions.length);assert.ok(item.questions.length>2,item.id);
    assert.ok(core.title(item,words.en));assert.ok(core.description(item,words.en));
  }
});
test('the options of a question were written for that question',()=>{
  const topical={'pb-ce':'GOAL','pb-ux':'TOP_ISSUE','pb-cr':'GOAL'},base={};
  for(const item of items.filter(item=>item._type==='playbook'))for(const question of item.questions){
    if(!question.options)continue;
    const list=JSON.stringify(question.options),key=group(item.id)+':'+question.id;(base[key]??=new Set()).add(list);
    if(topical[group(item.id)]!==question.id)assert.equal(base[key].size,1,item.id+' '+question.id);
  }
  const owners={};
  for(const [key,lists]of Object.entries(base))for(const list of lists)(owners[list]??=new Set()).add(key);
  for(const [list,keys]of Object.entries(owners))assert.equal(keys.size,1,[...keys].join()+' '+list);
  const options=(id,question)=>plain(core.options(find(id),find(id).questions.find(item=>item.id===question),words.en));
  assert.ok(options('pb-ir-sa','SEVERITY').some(option=>option.startsWith('Critical')));
  assert.ok(options('pb-hr-li','PRIORITY').includes('Deep technical expertise'));
  assert.ok(options('pb-rs-py','STAGE').includes('Literature review'));
  assert.ok(options('pb-cc-sa','LEARNER').includes('Complete beginners'));
  assert.ok(options('pb-ce-li','GOAL').includes('Build thought leadership'));
  assert.ok(options('pb-cr-py','GOAL').includes('Add type hints (mypy)'));
  assert.ok(options('pb-ux-ec','TOP_ISSUE').includes('High cart abandonment'));
});
test('a question that is answered by choosing always has choices',()=>{
  for(const item of items)for(const question of item.questions){
    assert.equal(question.type==='select',Boolean(question.options),item.id+' '+question.id);
    if(question.options)for(const lang of languages){const labels=plain(core.options(item,question,words[lang]));assert.equal(new Set(labels).size,question.options.length);for(const label of labels)assert.doesNotMatch(label,/^(?:situations|playbooks)\./);}
  }
});
for(const lang of languages)test('every answer reaches the copied texts and is named by its question in '+lang,()=>{
  for(const item of items){
    const answers=filled(item),result=core.result(item,answers,words[lang],lang),all=texts(result);
    for(const [index,question]of item.questions.entries()){
      const value=core.answerText(item,question,answers[question.id],words[lang]);assert.ok(value);
      for(const [name,text]of [['quick',result.quick],['full',result.full],['chain',result.chains.join('\n')]])assert.ok(text.includes(value),`${item.id} ${question.id} is missing in ${name}`);
      assert.deepEqual(plain(result.answers[index]),{id:question.id,label:core.questionLabel(item,question,words[lang]),value});
    }
    for(const text of all){assert.ok(text.trim());assert.doesNotMatch(text,/\{\{|\}\}|undefined/,item.id);}
    for(const answer of result.answers){assert.match(answer.label,/\s/);assert.doesNotMatch(answer.label,/_|^(?:situations|playbooks)\./);assert.notEqual(answer.label,answer.id);}
  }
});
test('questions are asked in the reader\'s language',()=>{
  for(const item of items)for(const question of item.questions){
    assert.match(core.questionLabel(item,question,words.mk),/\p{Script=Cyrillic}/u,item.id);
    assert.notEqual(core.questionLabel(item,question,words.sq),core.questionLabel(item,question,words.en));
  }
});
test('typed text is copied exactly, also with special characters',()=>{
  const item=find('pb-cr-py'),code="const a = '$&';\r\n\tif (x[0]) { return `{{GOAL}}`; }",result=core.result(item,{CODE:code,GOAL:0,CONTEXT:'none'},words.en,'en');
  assert.ok(result.quick.includes(code));
});
test('English texts use a or an to suit the situation',()=>{
  const result=core.result(find('pb-ux-ec'),filled(find('pb-ux-ec')),words.en,'en');
  assert.doesNotMatch(texts(result).join('\n'),/\ba E-comm/);
  const item=find('difficult_conversation'),style=item.questions.find(question=>question.id==='style').options.indexOf('assertive');
  assert.doesNotMatch(texts(core.result(item,{...filled(item),style},words.en,'en')).join('\n'),/\ba Assertive/);
});
test('an option is kept by position, so its words follow the language',()=>{
  const item=find('handle_complaint'),question=item.questions[0];
  const answer=lang=>core.answerText(item,question,1,words[lang]);
  assert.equal(new Set(languages.map(answer)).size,3);
  assert.equal(core.answerText(item,question,99,words.en),'');
  assert.equal(core.hasAnswer(question,99),false);assert.equal(core.hasAnswer(question,0),true);
  assert.equal(core.hasAnswer(question,'  '),false);assert.equal(core.hasAnswer(question,undefined),false);assert.equal(core.hasAnswer(question,'text'),true);
});
test('every step has its own address and opens again from it',()=>{
  for(const item of items){
    const saved={[item.id]:filled(item)},total=item.questions.length;
    for(let step=0;step<=total;step++){
      const view=core.open(core.address(item,step),items,saved);
      assert.equal(view.item,item);assert.equal(view.step,step);assert.equal(view.done,step===total);
    }
  }
  const item=find('daily_planning'),total=item.questions.length,saved={daily_planning:filled(item)};
  assert.equal(core.address(item,0),'#/situation/daily_planning');
  assert.equal(core.address(item,1),'#/situation/daily_planning/2');
  assert.equal(core.address(item,total),'#/situation/daily_planning/result');
  for(const [version,ending]of [['quick',''],['full','/full'],['steps','/steps']]){
    assert.equal(core.address(item,total,version),'#/situation/daily_planning/result'+ending);
    const view=core.open(core.address(item,total,version),items,saved);assert.equal(view.version,version);assert.equal(view.done,true);
  }
});
test('older addresses still open the situation',()=>{
  for(const item of items){const view=core.open('#/'+item.id,items,{});assert.equal(view.item,item);assert.equal(view.step,0);}
});
test('a later step without the answers before it opens the first unanswered question',()=>{
  const item=find('negotiation'),[first,second]=item.questions,open=(step,answers)=>core.open(core.address(item,step),items,answers?{[item.id]:answers}:{}).step;
  assert.equal(open(item.questions.length),0);
  assert.equal(open(item.questions.length,{[first.id]:0}),1);
  assert.equal(open(4,{[first.id]:0,[second.id]:0}),2);
  assert.equal(open(0,{[first.id]:0,[second.id]:0}),0);
});
test('a question that was left open does not block the finished text, which names it',()=>{
  for(const lang of languages)for(const item of items){
    const answers=Object.fromEntries(item.questions.map(question=>[question.id,''])),view=core.open(core.address(item,item.questions.length),items,{[item.id]:answers});
    assert.equal(view.done,true,item.id);
    const result=core.result(item,answers,words[lang],lang);
    assert.deepEqual(plain(result.missing),plain(item.questions.map((question,step)=>({step,label:core.questionLabel(item,question,words[lang])}))));
    for(const text of texts(result))assert.doesNotMatch(text,/\{\{|\}\}|undefined/,item.id);
    for(const {label}of result.missing)assert.ok(result.quick.includes('['+label+']'),item.id+' '+label);
  }
  const item=find('negotiation'),answers={...filled(item),what_you_want:'  '},result=core.result(item,answers,words.en,'en');
  assert.equal(result.missing.length,1);assert.equal(item.questions[result.missing[0].step].id,'what_you_want');
  assert.equal(core.result(item,filled(item),words.en,'en').missing.length,0);
  const html=s.AINOWPromptText.render(result.quick);
  assert.equal(html.match(/<mark class="prompt-variable">/g).length,1);assert.ok(html.includes('<mark class="prompt-variable">['+result.missing[0].label+']</mark>'));
});
test('questions read as headings: no colon at the end and no brackets',()=>{
  for(const lang of languages)for(const item of items)for(const question of item.questions)assert.doesNotMatch(core.questionLabel(item,question,words[lang]),/:\s*$|[[\]\n]/,item.id);
});
test('the short guided situations are suggested first, then a different kind each time',()=>{
  const list=core.suggested(items);
  assert.equal(new Set(list).size,453);
  assert.deepEqual(list.slice(0,SITUATIONS.length).map(item=>item.id),SITUATIONS.map(item=>item.id));
  const next=list.slice(SITUATIONS.length,SITUATIONS.length+20).map(item=>group(item.id));assert.equal(new Set(next).size,20);
  assert.ok(next.indexOf('pb-cr')>next.indexOf('pb-hr'));assert.equal(items[8].id,playbooksData[0].id);
});
test('an unknown address shows the list',()=>{
  for(const hash of ['','#','#/','#/unknown','#/situation','#/situation/','#/situation/unknown','#/situation/unknown/2','#/situation/negotiation/0','#/situation/negotiation/99','#/situation/negotiation/last','#/negotiation/2/3','#/situation/%E0%A4%A','#/situation/constructor','#main'])assert.equal(core.open(hash,items,{}),null,hash);
});
test('saved answers are read back and damaged ones are ignored',()=>{
  const saved={negotiation:{neg_type:0,what_you_want:'two lines\nof text'}};
  assert.deepEqual(plain(core.restore(JSON.stringify(saved))),saved);
  for(const raw of [null,undefined,'','{broken','null','[]','42','"text"'])assert.deepEqual(plain(core.restore(raw)),{});
  assert.deepEqual(plain(core.restore('{"a":[1],"b":null,"c":{"x":{"y":1},"z":-1,"w":1.5,"ok":2,"text":"yes"}}')),{c:{ok:2,text:'yes'}});
});
test('categories have a name in every language',()=>{
  for(const category of new Set(items.map(item=>item.category)))for(const lang of languages){
    const label=core.categoryLabel(category,words[lang]);assert.doesNotMatch(label,/\./);if(lang==='mk')assert.match(label,/\p{Script=Cyrillic}|НВО|HR/u,category);
  }
  assert.equal(core.categoryLabel('new-topic',words.en),'New-topic');
});
test('the words of these pages exist in every language',()=>{
  const keys=Object.keys(core.ui('en'));
  for(const lang of languages){assert.deepEqual(Object.keys(core.ui(lang)),keys);for(const value of Object.values(core.ui(lang)))assert.ok(value.trim());}
  assert.equal(core.ui('xx'),core.ui('en'));
  assert.match(Object.values(core.ui('mk')).join('').replaceAll('ChatGPT',''),/^[^A-Za-z]+$/);
});

const nodes=tree=>tree.flatMap(node=>typeof node==='string'?[]:[node,...nodes(node.children)]);
const text=tree=>(Array.isArray(tree)?tree:[tree]).map(node=>typeof node==='string'?node:node.props.dangerouslySetInnerHTML?node.props.dangerouslySetInnerHTML.__html.replace(/<[^>]+>/g,' '):text(node.children)).join('');
const name=node=>(node.props['aria-label']||text(node)).trim();
const event=()=>({preventDefault(){}});
const pages=['biz/locales/locales-en.js','biz/locales/locales-mk.js','biz/locales/locales-sq.js','biz/locales/locales.js','biz/src/hooks.js'];
function visit({lang='en',hash='',saved,session=new Map(),stored=new Map(),broken=false,agree=true,protocol='https:'}={}){
  const instances=new Map(),listeners=new Map(),entries=[{state:null,hash}],page={hash,session},messages=[],copied=[],opened=[],asked=[];
  let position=0,app,current,dirty=true,tree=[],effects=[],focused,scrolled,said;
  stored.set('ainow_lang',lang);
  if(saved)session.set('ainow_situation_answers',JSON.stringify(saved));
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
  const slot=make=>current.slots[current.cursor++]??=make();
  const React={
    Fragment:({children})=>children,createElement:(type,props,...children)=>({type,props:props||{},children}),
    useState:initial=>{const held=slot(()=>({value:typeof initial==='function'?initial():initial}));return [held.value,value=>{const next=typeof value==='function'?value(held.value):value;if(!Object.is(next,held.value)){held.value=next;dirty=true;}}];},
    useRef:value=>slot(()=>({current:value})),
    useMemo:(make,deps)=>{const held=slot(()=>({}));if(!same(deps,held.deps)){held.value=make();held.deps=deps;}return held.value;},
    useCallback:(run,deps)=>React.useMemo(()=>run,deps),
    useEffect:(run,deps)=>{const held=slot(()=>({}));if(!same(deps,held.deps)){held.deps=deps;effects.push(()=>{held.cleanup?.();held.cleanup=run();});}}
  };
  const expand=(node,place,seen)=>{
    if(Array.isArray(node))return node.flatMap((child,index)=>expand(child,place+'.'+(child?.props?.key??index),seen));
    if(node===null||node===undefined||typeof node==='boolean')return [];
    if(typeof node!=='object')return [String(node)];
    if(typeof node.type!=='function'){
      const element={type:node.type,props:node.props,children:expand(node.children,place+'/'+node.type,seen)};
      if(node.props.ref)node.props.ref.current={focus(){focused=element;}};
      return [element];
    }
    const own=place+'/'+node.type.name;seen.add(own);
    if(!instances.has(own))instances.set(own,{slots:[]});
    current=instances.get(own);current.cursor=0;
    return expand(node.type({...node.props,children:node.children}),own,seen);
  };
  const render=()=>{
    for(let turn=0;dirty;turn++){
      assert.ok(turn<30,'the page keeps rendering');dirty=false;
      const seen=new Set();tree=expand({type:app,props:{},children:[]},'',seen);
      for(const [own,{slots}]of instances)if(!seen.has(own)){for(const held of slots)held.cleanup?.();instances.delete(own);}
      for(const effect of effects.splice(0))effect();
      const {toast}=nodes(tree).find(node=>node.type==='toast').props;if(toast.show&&toast!==said)messages.push(toast.msg);said=toast;
    }
    return nodes(tree);
  };
  const emit=(type,detail)=>{render();for(const fn of [...listeners.get(type)||[]])fn({type,...detail});};
  const store=values=>({getItem:key=>{if(broken)throw Error('blocked');return values.get(key)??null;},setItem:(key,value)=>{if(broken)throw Error('blocked');values.set(key,String(value));}});
  const document={currentScript:{src:'https://example.test/assets/platform.js'},title:'',getElementById:()=>null,documentElement:{classList:{toggle(){}}},
    querySelector:selector=>{const href=/\[href="(.*)"\]/.exec(selector)?.[1],found=nodes(tree).find(node=>href?node.props.href===href:node.type==='h1');return found?{focus(){focused=found;},scrollIntoView(){scrolled=name(found);return Promise.resolve();}}:null;},querySelectorAll:selector=>[document.querySelector(selector)].filter(Boolean)};
  const w={console,Event,URL,URLSearchParams,Intl,React,document,setTimeout:()=>0,clearTimeout(){},localStorage:store(stored),sessionStorage:store(session),scrollTo(){scrolled='top';return Promise.resolve();},open:address=>opened.push(address),confirm:question=>{asked.push(question);return agree;},lucide:new Proxy({},{get:(_,icon)=>Object.defineProperty(()=>null,'name',{value:icon})}),
    location:{protocol,pathname:'/biz/playbooks.html',search:'',get href(){return protocol+'//example.test/biz/playbooks.html'+page.hash;},get hash(){return page.hash;}},
    addEventListener:(type,fn)=>listeners.set(type,[...listeners.get(type)||[],fn]),removeEventListener:(type,fn)=>listeners.set(type,(listeners.get(type)||[]).filter(other=>other!==fn)),
    ReactDOMClient:{createRoot:()=>({render:root=>{app=()=>root;}})}};
  const move=index=>{render();position=index;page.hash=entries[index].hash;emit('hashchange');};
  const go=next=>{entries.splice(position+1,Infinity,{state:null,hash:next});move(position+1);};
  w.window=w;w.self=w;w.history={get state(){return entries[position].state;},pushState(state,_title,url){entries.splice(++position,Infinity,{state,hash:url});page.hash=url;},replaceState(state,_title,url){entries[position]={state,hash:url};page.hash=url;},back:()=>move(position-1)};
  vm.createContext(w);
  for(const file of ['assets/platform.js','assets/ui.js','assets/search.js','assets/prompt-text.js','assets/prompt-actions.js','biz/libs/htm.js','biz/src/config.js','biz/data/data-situations.js','biz/data/data-playbooks.js','biz/src/situations-core.js',...pages])vm.runInContext(read(file),w,{filename:file});
  const part=type=>props=>({type,props,children:props.children||[]});
  w.AINOW['src/ErrorBoundary']={ErrorBoundary:({children})=>children};
  const notesPart=read('biz/src/components.js'),addToNotes=vm.runInContext('('+notesPart.slice(notesPart.indexOf('const addToNotes =')+'const addToNotes ='.length,notesPart.indexOf('const PromptReader =')).trim().replace(/;$/,'')+')',w);
  w.AINOW['src/components']={addToNotes,Header:part('header'),Footer:part('footer'),ShortcutsModal:part('shortcuts'),Toast:part('toast'),Scratchpad:part('notes'),SidebarWrapper:part('sidebar'),Pagination:part('pages'),...w.AINOW['src/hooks']};
  w.AINOW['src/utils']={useDebounce:value=>value,copyTextToClipboard:async value=>{copied.push(value);return !broken;}};
  vm.runInContext(read('biz/src/playbooks.js'),w,{filename:'playbooks.js'});
  const find=(type,label)=>render().find(node=>node.type===type&&(label instanceof RegExp?label.test(name(node)):name(node)===label));
  const press=async(type,label)=>{
    const found=find(type,label);assert.ok(found,`no ${type} "${label}" among: ${render().filter(node=>node.type===type).map(name).join(' | ').slice(0,900)}`);
    if(found.props.onClick)await found.props.onClick({...event(),currentTarget:found,target:found});else if(type==='a')go(found.props.href);
  };
  const field=label=>{const list=render(),own=list.find(node=>node.type==='label'&&text(node).trim()===label);return list.find(node=>['input','select','textarea'].includes(node.type)&&(node.props['aria-label']===label||own&&node.props.id===own.props.htmlFor));};
  const sheets=()=>render().filter(node=>/ainow-paper-sheet/.test(node.props.className));
  return {page,copied,opened,asked,render,get messages(){render();return messages;},find,field,go,get session(){render();return session;},get stored(){render();return stored;},get document(){render();return document;},ui:w.AINOWUi.create(React.createElement,lang),count:(noun,value)=>w.AINOWUi.count(lang,noun,value),
    text:()=>{render();return text(tree);},part:type=>render().find(node=>node.type===type).props,
    click:label=>press('button',label),follow:label=>press('a',label),
    type:(label,value)=>{const found=field(label);assert.ok(found,'no field: '+label);found.props.onChange({target:{value}});},
    enter:()=>render().find(node=>node.type==='form').props.onSubmit(event()),
    heading:()=>text(render().find(node=>node.type==='h1')||[]),question:()=>{const found=render().find(node=>node.props.id==='ainow-question-title');return found&&text(found);},
    sheets:()=>sheets().map(node=>text(node).trim()),blanks:()=>sheets().map(node=>(node.props.dangerouslySetInnerHTML.__html.match(/<mark class="prompt-variable">/g)||[]).length),
    cards:()=>render().filter(node=>node.type==='article').map(card=>{const link=nodes([card]).find(node=>node.type==='a');return {title:text(link),href:link.props.href,text:text(card)};}),
    focus:()=>{render();return focused&&name(focused);},scrolled:()=>{render();return scrolled;},escape:()=>emit('keydown',{key:'Escape',target:{tagName:'BODY'}}),change:(key,value)=>{render();stored.set(key,value);emit('storage',{key});},
    back:()=>move(position-1),language:next=>emit('languageChange',{language:next}),length:()=>entries.length};
}
const said=core.ui('en'),actionWords=s.AINOWPromptActions.ui('en'),editWords=s.AINOWPromptText.ui('en'),all=words.en('playbooks.list.all'),next=words.en('situations.next_btn'),previous=words.en('situations.back_btn');
const label=(item,step,lang='en')=>core.questionLabel(item,item.questions[step],words[lang]);
const everything=()=>new Map([['favPlaybooks',JSON.stringify(items.map(item=>item.id))]]),heartOf=(view,id,lang='en')=>view.ui.text('save')+': '+core.title(find(id),words[lang]);
const kept=view=>JSON.parse(view.session.get('ainow_situation_answers')||'{}');
const finished=(id,options)=>{const item=find(id);return visit({hash:core.address(item,item.questions.length),saved:{[id]:filled(item)},...options});};
const counted=text=>new RegExp('^'+text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*\\d+$');
async function give(view,item,step,lang='en'){
  const question=item.questions[step],value=filled(item)[question.id];
  if(question.options)await view.click(core.options(item,question,words[lang])[value]);else view.type(core.ui(lang).answer,value);
}
async function complete(view,item,lang='en'){
  for(const step of item.questions.keys()){
    assert.equal(view.question(),label(item,step,lang));await give(view,item,step,lang);
    await view.click(step===item.questions.length-1?core.ui(lang).finish:words[lang]('situations.next_btn'));
  }
}

test('the list shows the eight situations written in three languages, and no others',()=>{
  for(const lang of languages){
    const view=visit({lang}),cards=view.cards();assert.ok(view.text().includes(view.count('situations',8)));
    assert.deepEqual(cards.map(card=>card.href),plain(SITUATIONS.map(({id})=>'#/situation/'+id)));
    for(const card of cards)assert.equal(card.text.includes(words[lang]('smooth.in_en')),false,card.title);
  }
  assert.equal(core.listed(items).length,SITUATIONS.length);assert.equal(core.listed(items,['pb-hr-li','unknown']).length,SITUATIONS.length+1);
});
test('an older English situation keeps its address and stays in the list of a person who saved it',async()=>{
  const old=visit({hash:'#/situation/pb-hr-li'});assert.equal(old.question(),label(find('pb-hr-li'),0));
  const view=visit({stored:new Map([['favPlaybooks','["pb-hr-li"]']])}),people=core.categoryLabel('hr',words.en);
  assert.equal(view.cards().length,9);assert.equal(view.cards()[8].href,'#/situation/pb-hr-li');
  await view.click(counted(people));assert.equal(view.cards().length,1);
  await view.click(heartOf(view,'pb-hr-li'));assert.equal(view.cards().length,0);assert.equal(view.focus(),words.en('nav.playbooks'));
  await view.click(view.ui.text('clear'));assert.equal(view.cards().length,8);assert.equal(view.find('button',counted(people)),undefined);
});
test('the list says what each situation gives and starts with the short guided ones',()=>{
  const view=visit({stored:everything()}),cards=view.cards(),list=core.suggested(items);
  assert.equal(view.heading(),words.en('nav.playbooks'));assert.ok(view.text().includes(said.intro));assert.ok(view.text().includes(view.count('situations',453)));
  assert.equal(cards.length,12);
  for(const [index,card]of cards.entries()){
    const item=list[index];assert.equal(card.title,core.title(item,words.en));assert.equal(card.href,core.address(item,0));
    for(const part of [core.description(item,words.en),core.categoryLabel(item.category,words.en),view.count('questions',item.questions.length)])assert.ok(card.text.includes(part),item.id+': '+part);
  }
  assert.deepEqual(cards.slice(0,8).map(card=>card.href),plain(SITUATIONS.map(({id})=>'#/situation/'+id)));
});
test('a situation with an English text says so in the Macedonian and Albanian list',()=>{
  for(const lang of languages)for(const card of visit({lang,stored:everything()}).cards()){
    const guided=SITUATIONS.some(({id})=>card.href.endsWith('/'+id));
    assert.equal(card.text.includes(words[lang]('smooth.in_en')),!guided&&lang!=='en',lang+' '+card.title);
  }
});
for(const lang of languages)test('search finds a situation by its name in '+lang,async()=>{
  const view=visit({lang,stored:everything()}),search=words[lang]('playbooks.list.search');
  for(const id of ['negotiation','handle_complaint','pb-hr-li']){const title=core.title(find(id),words[lang]);view.type(search,title);assert.equal(view.cards()[0].title,title);}
  view.type(search,'zzqqxx');assert.equal(view.cards().length,0);assert.ok(view.text().includes(view.ui.text('emptyTitle')));
  await view.click(view.ui.text('clear'));assert.equal(view.cards().length,12);assert.equal(view.field(search).props.value,'');assert.equal(view.focus(),words[lang]('nav.playbooks'));
});
for(const [lang,word,first,least]of [['en','salary','job_application',10],['en','meeting','daily_planning',40],['en','cover letter','job_application',3],['en','interveiw','job_application',10],['mk','состанок','client_pitch',40],['mk','мотивациско писмо','job_application',1],['sq','takim','client_pitch',40],['sq','ankesë','handle_complaint',1],['en','тежок разговор','difficult_conversation',1],['mk','difficult conversation','difficult_conversation',1],['sq','пријава за работа','job_application',1]])
  test(`"${word}" finds situations by their names, choices, questions and texts in ${lang}`,()=>{
    const view=visit({lang,stored:everything()});view.type(words[lang]('playbooks.list.search'),word);
    assert.equal(view.cards()[0].href,core.address(find(first),0));assert.ok(view.part('pages').totalItems>=least,String(view.part('pages').totalItems));
  });
test('the words from the search for everything open the list with them',async()=>{
  const search=words.en('playbooks.list.search'),view=visit({hash:'#/playbooks?q=cover%20letter',stored:everything()}),typed=()=>view.field(search).props.value,titles=()=>view.cards().map(card=>card.title);
  assert.equal(typed(),'cover letter');assert.equal(view.cards()[0].href,'#/situation/job_application');assert.equal(view.length(),1);
  await view.click(counted(core.categoryLabel('hr',words.en)));view.go('#/playbooks?q=meeting');
  assert.equal(typed(),'meeting');assert.equal(view.find('button',new RegExp(core.categoryLabel('hr',words.en))).props['aria-pressed'],false);assert.ok(view.part('pages').totalItems>=40);
  view.part('pages').onPageChange(2);const second=titles();await view.follow(second[0]);view.back();
  assert.equal(typed(),'meeting');assert.deepEqual(titles(),second);
  view.go('#/playbooks?q=report');assert.equal(typed(),'report');assert.equal(view.part('pages').currentPage,1);assert.ok(view.part('pages').totalPages>2);
});
test('after other words are typed, the address no longer holds the old ones and the same request works again',async()=>{
  const search=words.en('playbooks.list.search'),view=visit({hash:'#/playbooks?q=meeting'}),typed=()=>view.field(search).props.value;
  assert.equal(view.focus(),undefined);view.type(search,'salary');assert.equal(typed(),'salary');assert.equal(view.page.hash,'#/');assert.equal(view.length(),1);
  view.go('#/playbooks?q=meeting');assert.equal(typed(),'meeting');assert.equal(view.focus(),words.en('nav.playbooks'));assert.equal(view.scrolled(),'top');
  view.go('#/situation/negotiation');assert.ok(view.question());view.go('#/playbooks?q=salary');assert.equal(view.question(),undefined);assert.equal(typed(),'salary');
  assert.equal(view.cards()[0].href,'#/situation/job_application');assert.equal(view.focus(),words.en('nav.playbooks'));assert.equal(view.scrolled(),'top');
  await view.click(counted(all));assert.equal(typed(),'salary');assert.equal(view.page.hash,'#/');
});
test('order, view, category and page change the list, and the chip takes the category away',async()=>{
  const view=visit({stored:everything()}),{ui}=view,names=plain(items.map(item=>core.title(item,words.en))).sort((a,b)=>a.localeCompare(b,'en')),titles=()=>view.cards().map(card=>card.title);
  view.type(ui.text('sort'),'name');assert.deepEqual(titles(),names.slice(0,12));
  await view.click(ui.text('table'));assert.deepEqual(titles(),names.slice(0,40));
  view.part('pages').onPageChange(2);assert.deepEqual(titles(),names.slice(40,80));
  const people=core.categoryLabel('hr',words.en),members=items.filter(item=>item.category==='hr');
  await view.click(counted(people));assert.equal(view.part('pages').totalItems,members.length);assert.equal(view.part('pages').currentPage,1);
  for(const card of view.cards())assert.ok(card.text.includes(people));
  assert.equal(view.focus(),undefined);await view.click(ui.text('remove').replace('{name}',people));assert.deepEqual(titles(),names.slice(0,40));assert.equal(view.focus(),words.en('nav.playbooks'));
  view.type(ui.text('sort'),'suggested');await view.click(ui.text('grid'));assert.equal(view.cards()[0].href,'#/situation/'+SITUATIONS[0].id);
});
test('the filter button opens the drawer with the filters, and a choice closes it',async()=>{
  const view=visit(),category=core.categoryLabel('leadership',words.en);assert.equal(view.part('sidebar').isOpen,false);
  await view.click(view.ui.text('filters'));assert.equal(view.part('sidebar').isOpen,'filters');
  await view.click(counted(category));assert.equal(view.part('sidebar').isOpen,false);
  view.part('header').onMenuClick();assert.equal(view.part('sidebar').isOpen,true);
  view.escape();assert.equal(view.part('sidebar').isOpen,false);
  view.go('#/situation/negotiation');assert.equal(view.find('button',counted(category)),undefined);
});
for(const lang of languages)test('from a card to the finished text in '+lang,async()=>{
  const view=visit({lang}),item=find(SITUATIONS[0].id);
  await view.follow(core.title(item,words[lang]));assert.equal(view.page.hash,'#/situation/'+item.id);assert.equal(view.heading(),core.title(item,words[lang]));
  assert.ok(view.text().includes(core.description(item,words[lang])));
  await complete(view,item,lang);
  assert.equal(view.page.hash,'#/situation/'+item.id+'/result');assert.deepEqual(kept(view)[item.id],filled(item));assert.deepEqual(view.blanks(),[0]);
  await view.click(s.AINOWPromptActions.ui(lang).copy);assert.equal(view.copied[0],core.result(item,filled(item),words[lang],lang).quick);
});
test('starting from a card, each question is one step in the browser history',async()=>{
  const view=visit(),item=find(SITUATIONS[0].id),total=item.questions.length;await view.follow(core.title(item,words.en));assert.equal(view.question(),label(item,0));
  await complete(view,item);
  view.back();assert.equal(view.question(),label(item,total-1));assert.equal(view.page.hash,'#/situation/'+item.id+'/'+total);
  const before=view.length();await view.click(previous);assert.equal(view.question(),label(item,total-2));assert.equal(view.length(),before);view.back();assert.equal(view.question(),label(item,total-3));
  while(view.question()!==label(item,0))view.back();
  assert.equal(view.find('button',previous),undefined);view.back();assert.equal(view.question(),undefined);assert.equal(view.cards().length,8);
});
test('answers survive Escape, a language change, the list, another page and a reload',async()=>{
  const item=find('negotiation'),given={neg_type:1,relationship:2,what_you_want:'half a sentence'},view=visit({hash:'#/situation/negotiation'}),at=(open,lang='en')=>{assert.equal(open.question(),label(item,2,lang));assert.equal(open.field(core.ui(lang).answer).props.value,'half a sentence');assert.deepEqual(kept(open).negotiation,given);};
  await view.click(core.options(item,item.questions[0],words.en)[1]);await view.click(next);await view.click(core.options(item,item.questions[1],words.en)[2]);await view.click(next);view.type(said.answer,'half a sentence');
  view.escape();at(view);view.language('sq');at(view,'sq');view.language('en');
  await view.follow(all);assert.equal(view.question(),undefined);view.go('#/situation/negotiation/3');at(view);
  at(visit({hash:'#/situation/negotiation/3',session:view.session}));
});
test('Enter goes on, the focus moves to the new question and the text fills in',async()=>{
  const item=find('negotiation'),view=visit({hash:'#/situation/negotiation'}),open=view.blanks()[0],[first]=core.options(item,item.questions[0],words.en);
  assert.equal(open,core.result(item,{},words.en,'en').quick.match(/\[[^\]]+\]/g).length);assert.equal(view.focus(),label(item,0));
  await view.click(first);assert.ok(view.sheets()[0].includes(first));assert.ok(view.blanks()[0]<open);assert.equal(view.question(),label(item,0));
  for(let step=1;step<4;step++){view.enter();assert.equal(view.question(),label(item,step));assert.equal(view.focus(),label(item,step));assert.ok(view.text().includes(`Question ${step+1} of ${item.questions.length}`));}
  assert.ok(view.text().includes(said.grows));assert.equal(visit({hash:core.address(item,2),saved:{negotiation:filled(item)}}).text().includes(said.grows),false);
});
test('a question that was passed is named beside the finished text and leads back to itself',async()=>{
  const item=find('negotiation'),view=visit({hash:'#/situation/negotiation'});
  for(const step of item.questions.keys()){if(step!==2)await give(view,item,step);view.enter();}
  assert.equal(view.page.hash,'#/situation/negotiation/result');assert.ok(view.text().includes(said.missingText));assert.ok(view.sheets()[0].includes('['+label(item,2)+']'));assert.deepEqual(view.blanks(),[1]);
  await view.follow(label(item,2));assert.equal(view.question(),label(item,2));view.type(said.answer,'A fair price');
  await view.click(said.finish);assert.equal(view.page.hash,'#/situation/negotiation/result');assert.equal(view.text().includes(said.missing),false);assert.deepEqual(view.blanks(),[0]);assert.ok(view.sheets()[0].includes('A fair price'));
});
test('a choice can be changed into your own words',async()=>{
  const item=find('pb-hr-li'),step=item.questions.findIndex(({id})=>id==='PRIORITY'),own=words.en('release.own_answer'),choice='Deep technical expertise',view=visit({hash:core.address(item,step),saved:{[item.id]:filled(item)}});
  await view.click(choice);assert.equal(view.find('button',choice).props['aria-pressed'],true);assert.equal(view.field(own).props.value,choice);
  view.type(own,choice+' for schools');assert.equal(view.find('button',choice).props['aria-pressed'],false);assert.ok(view.sheets()[0].includes(choice+' for schools'));
});
test('the finished text can be copied, opened in an app, kept in the notes and edited',async()=>{
  const item=find('negotiation'),{quick}=core.result(item,filled(item),words.en,'en'),view=finished('negotiation'),[app]=s.AINOWPromptActions.tools;
  assert.equal(view.focus(),core.title(item,words.en));
  await view.click(actionWords.copy);assert.deepEqual(view.copied,[quick]);assert.equal(view.messages.at(-1),words.en('common.copied_success'));
  await view.click(actionWords.choose+' '+app.name);assert.deepEqual(view.copied,[quick,quick]);assert.deepEqual(view.opened,[app.url]);
  await view.click(view.ui.text('addNotes'));assert.equal(view.stored.get('ainow_scratchpad'),quick);await view.click(view.ui.text('addNotes'));assert.equal(view.stored.get('ainow_scratchpad'),quick+'\n\n'+quick);
  await view.click(editWords.edit);assert.equal(view.focus(),editWords.editing);assert.equal(view.field(editWords.editing).props.value,s.AINOWPromptText.editable(quick));
  view.type(editWords.editing,'My own text');await view.click(actionWords.copy);assert.equal(view.copied.at(-1),'My own text');
  await view.click(editWords.preview);assert.equal(view.focus(),editWords.edit);assert.deepEqual(view.sheets(),['My own text']);
  await view.click(editWords.reset);await view.click(actionWords.copy);assert.equal(view.copied.at(-1),quick);
});
test('an English text is marked as English on a page in another language, and only there',()=>{
  const english=items.find(item=>item.template),own=find('negotiation');
  for(const [lang,item,expected]of [['mk',english,'en'],['sq',english,'en'],['en',english,''],['mk',own,'']])for(const step of [0,item.questions.length]){
    const view=visit({lang,hash:core.address(item,step),saved:{[item.id]:filled(item)}});
    assert.deepEqual([...new Set(view.render().filter(node=>/ainow-paper-sheet/.test(node.props.className)).map(node=>node.props.lang||''))],[expected],lang+' '+item.id+' '+step);
  }
});
test('an edited text is kept, and a newer one is offered after an answer changes',async()=>{
  const item=find('negotiation'),first=finished('negotiation');await first.click(editWords.edit);first.type(editWords.editing,'My own text');
  const view=visit({hash:'#/situation/negotiation/result',session:first.session});assert.deepEqual(view.sheets(),['My own text']);assert.equal(view.text().includes(said.stale),false);
  view.go(core.address(item,2));view.type(said.answer,'A longer deadline');await view.click(said.finish);
  assert.deepEqual(view.sheets(),['My own text']);assert.ok(view.text().includes(said.stale));
  await view.click(said.renew);assert.ok(view.sheets()[0].includes('A longer deadline'));assert.equal(view.text().includes(said.stale),false);
});
test('the short text, the full text and the steps each have an address',async()=>{
  const item=find('negotiation'),result=core.result(item,filled(item),words.en,'en'),view=finished('negotiation');
  await view.follow(said.full);assert.equal(view.page.hash,'#/situation/negotiation/result/full');assert.ok(view.text().includes(words.en('situations.full_desc')));await view.click(actionWords.copy);assert.equal(view.copied.at(-1),result.full);
  await view.follow(said.steps);assert.equal(view.page.hash,'#/situation/negotiation/result/steps');assert.equal(view.sheets().length,3);
  const copies=view.render().filter(node=>node.type==='button'&&name(node)===actionWords.copy);for(const copy of copies)await copy.props.onClick(event());assert.deepEqual(view.copied.slice(-3),plain(result.chains));
  view.back();view.back();assert.equal(view.page.hash,'#/situation/negotiation/result');assert.equal(view.find('a',said.short).props['aria-current'],'page');
});
test('the answers can be changed, and Start again asks first and clears only that situation',async()=>{
  const item=find('daily_planning'),saved={daily_planning:filled(item),negotiation:{neg_type:0}},view=finished('daily_planning',{saved});
  await view.follow(said.edit);assert.equal(view.question(),label(item,0));assert.deepEqual(kept(view),saved);
  view.back();await view.click(said.again);assert.deepEqual(view.asked,[said.againQuestion]);assert.equal(view.question(),label(item,0));
  assert.equal(view.render().some(node=>node.type==='button'&&node.props['aria-pressed']===true),false);assert.deepEqual(kept(view),{negotiation:{neg_type:0}});
  const other=finished('daily_planning',{saved,agree:false});await other.click(said.again);assert.equal(other.page.hash,'#/situation/daily_planning/result');assert.deepEqual(kept(other),saved);
});
test('the link opens the situation without the answers and is offered only where it works',async()=>{
  const view=finished('negotiation');await view.click(view.ui.text('share'));assert.deepEqual(view.copied,['https://example.test/biz/playbooks.html#/situation/negotiation']);assert.equal(view.messages.at(-1),said.linkCopied);
  const local=finished('negotiation',{protocol:'file:'});assert.equal(local.find('button',local.ui.text('share')),undefined);assert.ok(local.find('button',actionWords.copy));
});
test('older and incomplete addresses are corrected in place and unknown ones show the list',()=>{
  const old=visit({hash:'#/pb-ir-sa'});assert.equal(old.question(),label(find('pb-ir-sa'),0));assert.equal(old.page.hash,'#/situation/pb-ir-sa');assert.equal(old.length(),1);
  const early=visit({hash:'#/situation/negotiation/result'});assert.equal(early.question(),label(find('negotiation'),0));assert.equal(early.page.hash,'#/situation/negotiation');assert.equal(early.length(),1);
  const unknown=visit({hash:'#/situation/nothing'});assert.equal(unknown.question(),undefined);assert.equal(unknown.cards().length,8);
});
test('leaving a situation returns to its card in the same list',async()=>{
  const view=visit(),item=find('handle_complaint'),title=core.title(item,words.en),search=words.en('playbooks.list.search');view.type(search,title);
  await view.follow(title);assert.equal(view.document.title,title+' · AINOW Business');await view.follow(all);
  assert.equal(view.focus(),title);assert.equal(view.scrolled(),title);assert.equal(view.field(search).props.value,title);assert.equal(view.document.title,words.en('nav.playbooks')+' · AINOW Business');
  view.language('mk');assert.equal(view.document.documentElement.lang,'mk');assert.equal(view.document.title,words.mk('nav.playbooks')+' · AINOW Business');
});
test('saved situations change only when the person saves or removes one',async()=>{
  const heart=id=>view.ui.text('save')+': '+core.title(find(id),words.en),damaged=new Map([['favPlaybooks','{broken']]);
  for(const lang of languages){
    const other=visit({lang,stored:damaged});assert.equal(other.cards().length,8);assert.equal(damaged.get('favPlaybooks'),'{broken');
    await other.click(other.ui.text('save')+': '+core.title(find('negotiation'),words[lang]));
    assert.equal(other.stored.get('favPlaybooks'),'{broken');assert.equal(other.messages.at(-1),other.ui.text('savedDamaged'));
  }
  const stored=new Map([['favPlaybooks','["pb-ir-sa"]']]),view=visit({stored});view.render();
  stored.set('favPlaybooks','["pb-ir-sa","pb-ux-ec"]');await view.click(heart('negotiation'));assert.deepEqual(JSON.parse(stored.get('favPlaybooks')),['pb-ir-sa','pb-ux-ec','negotiation']);
  await view.click(counted(view.ui.text('saved')));assert.equal(view.cards().length,3);assert.equal(view.focus(),undefined);
  await view.click(heart('pb-ir-sa'));assert.deepEqual(JSON.parse(stored.get('favPlaybooks')),['pb-ux-ec','negotiation']);assert.equal(view.cards().length,2);assert.equal(view.focus(),words.en('nav.playbooks'));
  view.change('favPlaybooks','[]');assert.equal(view.cards().length,0);assert.ok(view.text().includes(view.ui.text('savedTitle')));
  await view.click(view.ui.text('clear'));assert.equal(view.cards().length,8);
});
test('the chosen view of the list is still there on the next visit',async()=>{
  const view=visit();await view.click(view.ui.text('table'));assert.equal(view.stored.get('situationViewMode'),'table');
  const next=visit({stored:new Map([['situationViewMode','table']])});assert.equal(next.find('button',next.ui.text('table')).props['aria-pressed'],true);
});
test('Situations works when the browser blocks storage',async()=>{
  const item=find('negotiation'),[first]=core.options(item,item.questions[0],words.mk),view=visit({hash:'#/situation/negotiation',broken:true});
  await view.click(first);await view.click(words.mk('situations.next_btn'));assert.equal(view.question(),label(item,1,'mk'));assert.equal(view.messages.at(-1),words.mk('release.storage_unavailable'));
  view.back();assert.equal(view.find('button',first).props['aria-pressed'],true);
});
test('each page has one main heading, no skipped level and a style for everything on it',async()=>{
  const sheet=[...read('biz/playbooks.html').matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(([,href])=>read(path.join('biz',href))).join('\n'),styled=new Set([...sheet.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(([,found])=>found));
  const item=find('negotiation'),part=filled(item);part.what_you_want='';
  const views=[visit(),visit({stored:new Map([['favPlaybooks','["negotiation"]']])}),visit({hash:'#/situation/negotiation'}),visit({hash:'#/situation/negotiation/3',saved:{negotiation:filled(item)}}),visit({hash:'#/pb-hr-li'}),finished('negotiation'),finished('negotiation',{saved:{negotiation:part}}),finished('pb-hr-li',{lang:'mk'}),finished('negotiation',{hash:'#/situation/negotiation/result/steps'})];
  await views[5].click(editWords.edit);await views[1].click(views[1].ui.text('table'));
  for(const view of views){
    const list=view.render(),levels=list.filter(node=>/^h[1-6]$/.test(node.type)).map(node=>Number(node.type[1]));
    assert.equal(levels.filter(level=>level===1).length,1,view.page.hash);
    for(const [index,level]of levels.entries())assert.ok(level<=(levels[index-1]||0)+1,view.page.hash+' '+levels);
    for(const node of list)for(const className of String(node.props.className||'').split(/\s+/).filter(Boolean))assert.ok(styled.has(className),view.page.hash+' has no style for '+className);
  }
});
