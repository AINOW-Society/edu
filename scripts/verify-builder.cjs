const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const core=require('../biz/src/builder-core.js');
const languages=['en','mk','sq'];
const draftKey='ainow_builder_state',stepKey='ainow_builder_step',last=4;
const stepFields=[['task','output_format'],['tone','focus'],['context','input_format','examples'],['name','role','domain','expertise','methodology','capabilities'],[]];
const legacy={framework:'standard',name:'My assistant',role:'Helpful work assistant',domain:'Everyday work',expertise:'Writing, organising and reviewing information',focus:'A clear, useful result',tone:'Clear and professional',methodology:'Ask when essential information is missing. State assumptions and check important claims.',capabilities:'',context:'',input_format:'',examples:'',constraints:[],task:'',output_format:''};
const complete={framework:'cot',name:'N1',role:'R1',domain:'D1',expertise:'E1',focus:'F1',tone:'T1',methodology:'M1',capabilities:'C1\nC2',context:'X1',input_format:'I1',examples:'S1',constraints:['No Emojis','Моја желба'],task:'Q1',output_format:'O1'};
const answer={en:/Answer in English[^\n]*$/,mk:/Одговарај на македонски[^\n]*$/,sq:/Përgjigju në shqip[^\n]*$/};
const allText=value=>typeof value==='string'?[value]:Object.values(value).flatMap(allText);
const shape=value=>typeof value==='string'?'text':Object.fromEntries(Object.keys(value).sort().map(key=>[key,shape(value[key])]));

function storage(initial={}){
  const values=new Map(Object.entries(initial));
  return {getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function page({lang='en',saved,session=storage(),confirm=true,blocked=false}={}){
  const denied=()=>{throw Error('blocked');},store=blocked?{getItem:denied,setItem:denied,removeItem:denied}:storage(saved===undefined?{}:{[draftKey]:typeof saved==='string'?saved:JSON.stringify(saved)});
  const slots=[],effects=[],downloads=[],questions=[],copied=[],toasts=[],opened=[];
  let cursor=0,App,sync;
  const React={
    createElement:(type,props,...children)=>({type,props:props||{},children}),
    useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];},
    useRef:initial=>{const i=cursor++;return slots[i]||(slots[i]={current:initial});},
    useEffect:(run,deps)=>{const i=cursor++;if(!slots[i]||!deps||deps.some((value,j)=>value!==slots[i][j])){slots[i]=deps;effects.push(run);}},
    useMemo:run=>run()
  };
  const anchor=()=>({click(){downloads.push({name:this.download,blob:this.href.blob});},remove(){}});
  class Address extends URL{static createObjectURL(blob){return {blob};}static revokeObjectURL(){}}
  const s={React,Blob,console,Intl,setTimeout(){},URL:Address,location:{href:'https://example.test/biz/builder.html',protocol:'https:'},open:address=>opened.push(address),localStorage:store,sessionStorage:session,confirm:text=>{questions.push(text);return confirm;},
    document:{currentScript:{src:'https://example.test/assets/platform.js'},body:{appendChild(){}},createElement:anchor,getElementById:()=>({scrollIntoView(){}}),documentElement:{classList:{toggle(){}}}},
    lucide:new Proxy({},{get:(_,name)=>name}),ReactDOMClient:{createRoot:()=>({render:tree=>{App=tree.type;}})},AINOW:{}};
  s.window=s;s.self=s;vm.createContext(s);
  for(const file of ['assets/platform.js','assets/prompt-actions.js','assets/ui.js','biz/libs/htm.js','assets/prompt-text.js',`biz/locales/locales-${lang}.js`])vm.runInContext(read(file),s,{filename:file});
  const words=s.AINOW['locales/locales-'+lang].data,t=key=>key.split('.').reduce((value,part)=>value?.[part],words)||key;
  s.AINOW['src/builder-core']=core;
  s.AINOW['src/utils']={copyTextToClipboard:async text=>{copied.push(text);return true;}};
  s.AINOW['src/components']={Header:'header',Footer:'footer',SidebarWrapper:'sidebar',Scratchpad:'scratch',Toast:'toast',useLanguage:()=>({lang,t,isReady:true}),useToast:()=>({toast:{},showToast:text=>toasts.push(text)}),useGlobalShortcuts(){},useStorageSync:(_,run)=>{sync=run;},useTheme:()=>['light',()=>{}]};
  vm.runInContext(read('biz/src/builder.js'),s,{filename:'biz/src/builder.js'});
  const expand=node=>Array.isArray(node)?node.flatMap(expand):!node||typeof node!=='object'?[]:typeof node.type==='function'?expand(node.type(node.props)):[node,...expand(node.children)];
  const text=node=>Array.isArray(node)?node.map(text).join(''):node===null||node===undefined||typeof node==='boolean'?'':typeof node!=='object'?String(node):typeof node.type==='function'?text(node.type(node.props)):text(node.children);
  const render=()=>{let tree;for(let i=0;i<3;i++){cursor=0;tree=App({});while(effects.length)effects.shift()();}return expand(tree);};
  const button=label=>render().find(node=>node.type==='button'&&text(node).trim()===label);
  return {label:key=>s.AINOWUi.text(lang,key),store,session,downloads,questions,copied,toasts,opened,render,text,button,document:s.document,
    click:label=>{const found=button(label);assert.ok(found,'no button: '+label);return found.props.onClick();},
    field:key=>render().find(node=>node.props.id==='builder-'+key),
    type(key,value){this.field(key).props.onChange({target:{value}});},
    go:step=>render().filter(node=>node.type==='button'&&node.props.onKeyDown)[step].props.onClick(),
    step:()=>render().filter(node=>node.type==='button'&&node.props.onKeyDown).findIndex(node=>node.props['aria-current']==='step'),
    status:()=>render().filter(node=>['status','alert'].includes(node.props.role)).map(text).join(' | '),
    all:()=>{render();cursor=0;return text(App({}));},
    draft:()=>JSON.parse(store.getItem(draftKey)),
    open:async content=>{await render().find(node=>node.type==='input'&&node.props.type==='file').props.onChange({target:{value:'x',files:[{size:content.length,text:async()=>content}]}});},
    sync:()=>sync({[draftKey]:store.getItem(draftKey),'ainow-theme':store.getItem('ainow-theme')})};
}

test('the finished instructions are written in the chosen language and ask for answers in it',()=>{
  const lines=Object.fromEntries(languages.map(lang=>[lang,core.prompt(complete,lang).split('\n')]));
  for(const lang of languages)assert.match(core.prompt(complete,lang),answer[lang],lang);
  assert.equal(new Set(languages.map(lang=>lines[lang].length)).size,1);
  const own=/^(?:- )?(?:[A-Z]\d|Моја желба)$/;
  for(const [i,line] of lines.en.entries()){
    if(!line||own.test(line)){assert.equal(lines.mk[i],line);assert.equal(lines.sq[i],line);continue;}
    assert.notEqual(lines.mk[i],line);assert.notEqual(lines.sq[i],line);
    assert.doesNotMatch(lines.mk[i].replace(/\b[A-Z]\d\b/g,''),/[A-Za-z]/,lines.mk[i]);
  }
  for(const heading of ['АСИСТЕНТ: N1','УЛОГА: R1','ОБЛАСТ: D1','ЗАДАЧА','ШТО Е НАЈВАЖНО','НАЧИН НА РАБОТА','КОНТЕКСТ И ПРАВИЛА','ПРЕД ДА ОДГОВОРИШ'])assert.ok(lines.mk.includes(heading),heading);
  for(const heading of ['ASISTENTI: N1','ROLI: R1','FUSHA E PUNËS: D1','DETYRA','ÇFARË KA MË SHUMË RËNDËSI','MËNYRA E PUNËS','KONTEKSTI DHE RREGULLAT','PARA SE TË PËRGJIGJESH'])assert.ok(lines.sq.includes(heading),heading);
  assert.equal(core.prompt(complete),core.prompt(complete,'en'));
});

test('the finished text uses the words of the form and no technical sentences',()=>{
  const same={focus:'focus',context:'context',domain:'domain',preferences:'wishes'};
  for(const lang of languages){
    const c=core.copy[lang],words=c.prompt,upper=value=>value.toLocaleUpperCase(lang);
    for(const [heading,label] of Object.entries(same))assert.equal(words[heading],upper(label==='wishes'?c.wishesLabel:c.labels[label]),lang+' '+heading);
    assert.doesNotMatch(core.prompt(complete,lang),/tool access|permission|integration|пристап до алатк|интеграци|qasje në mjete|integrim/i);
    assert.ok(words.checkText.length<130,lang);
  }
});

test('an empty Builder invites to start and offers nothing to copy, keep or clear',()=>{
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang}),apps=()=>h.render().filter(node=>node.type==='button'&&node.props['data-ui-action']==='app').length;
    const sheet=()=>h.render().find(node=>/ainow-paper-sheet/.test(node.props.className||'')).props.dangerouslySetInnerHTML?.__html||'';
    for(const step of [0,last]){
      h.go(step);assert.ok(h.all().includes(c.empty),lang+' '+step);assert.equal(sheet(),'');
      for(const label of [c.copy,c.saveCopy,c.saveText,c.startOver])assert.equal(h.button(label),undefined,lang+' '+label);
      assert.ok(h.button(c.openCopy));assert.equal(apps(),0);assert.ok(!h.all().includes(c.savedHere));
    }
    assert.ok(h.all().includes(c.taskMissing));h.go(0);h.type('task','T');
    for(const label of [c.copy,c.saveCopy,c.openCopy,c.saveText,c.startOver])assert.ok(h.button(label),lang+' '+label);
    assert.ok(!h.all().includes(c.empty)&&h.all().includes(c.savedHere)&&sheet().includes(c.prompt.checkText));h.go(last);assert.ok(apps()>1);
  }
  for(const [key,value] of Object.entries(core.defaults)){
    assert.equal(core.isEmpty({}),true);assert.equal(core.isEmpty({[key]:key==='framework'?'cot':key==='constraints'?['No Emojis']:'x'}),false,key);
    if(typeof value==='string'&&key!=='framework')assert.equal(core.isEmpty({[key]:'  '}),true,key);
  }
  const damaged=page({saved:'{oops'});assert.ok(damaged.button(core.copy.en.startOver));
});

test('a heading or line appears only when it has content',()=>{
  const values=['name','role','domain','task','focus','output_format','tone','methodology','expertise','context','input_format','capabilities','examples'];
  for(const lang of languages){
    const empty=core.prompt({},lang);
    assert.deepEqual(values.map(key=>core.prompt({[key]:'  '},lang)),values.map(()=>empty));
    assert.equal(empty.split('\n\n').length,2);assert.doesNotMatch(empty,/:\s*$/m);
    for(const key of values){
      const extra=core.prompt({[key]:'Zz9'},lang).replace('\n\n'+empty,'').split('\n');
      assert.ok(extra.at(-1).endsWith('Zz9'),lang+' '+key);assert.ok(extra.length<=3,lang+' '+key+': '+extra);
    }
    assert.doesNotMatch(core.prompt({constraints:[]},lang),/undefined|null/);
  }
});

test('following examples is a clear instruction with and without an example',()=>{
  for(const lang of languages){
    const example='Input: A\nOutput: B',plain=core.prompt({task:'T',examples:example},lang),followed=core.prompt({task:'T',examples:example,framework:'fewshot'},lang);
    assert.notEqual(followed,plain);assert.ok(followed.includes(example));
    assert.notEqual(core.prompt({task:'T',framework:'fewshot'},lang),core.prompt({task:'T'},lang));
  }
  assert.match(core.prompt({examples:'A',framework:'fewshot'}),/Follow the format/);
});

test('saved drafts load unchanged, with the old English values and unknown fields',()=>{
  assert.deepEqual(core.restore(legacy),legacy);
  const later={...legacy,name:'Мој асистент',futureSetting:{keep:true}};assert.deepEqual(core.restore(later),later);
  const h=page({lang:'mk',saved:legacy});h.go(3);
  assert.equal(h.field('name').props.value,'My assistant');assert.equal(h.store.getItem(draftKey),JSON.stringify(legacy));
  for(const [key,value] of Object.entries(core.defaults))if(!['framework','constraints'].includes(key))assert.equal(value,'',key);
});

test('optional fields start empty and show an example in the chosen language',()=>{
  const seen={};
  for(const lang of languages){
    const h=page({lang});seen[lang]=[];
    for(const [step,keys] of stepFields.entries()){
      h.go(step);for(const key of keys){const field=h.field(key);assert.equal(field.props.value,'',lang+' '+key);const example=field.props.placeholder||h.text(h.render().find(node=>node.props.id===field.props['aria-describedby']));assert.ok(example,lang+' '+key);seen[lang].push(example);}
    }
  }
  for(let i=0;i<seen.en.length;i++)assert.equal(new Set(languages.map(lang=>seen[lang][i])).size,3,seen.en[i]);
});

test('every own text exists in three languages and uses the words of the menu',()=>{
  const reference=shape(core.copy.en);
  for(const lang of languages){assert.deepEqual(shape(core.copy[lang]),reference);assert.ok(allText(core.copy[lang]).every(text=>text.trim()));}
  assert.deepEqual(languages.map(lang=>core.copy[lang].title),['Builder','Создавач','Ndërtuesi']);
  const mk=allText(core.copy.mk).join('\n').replaceAll('{n}','');assert.doesNotMatch(mk,/залеп|лепење/i);assert.doesNotMatch(mk,/[A-Za-z]/);
  for(const lang of languages)assert.doesNotMatch(allText(core.copy[lang]).join('\n'),/agent builder|градител|ndërtuesi i agjentëve/i);
});

test('Start over is a labelled button that asks a full question and can be undone',()=>{
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang,saved:{...legacy,task:'Keep me'}});h.go(2);
    h.click(c.startOver);
    assert.deepEqual(h.questions,[c.startOverQuestion]);assert.match(c.startOverQuestion,/\?/);assert.ok(c.startOverQuestion.length>50);
    assert.equal(h.step(),0);assert.equal(h.field('task').props.value,'');assert.equal(h.draft().task,'');assert.ok(h.status().includes(c.cleared));
    h.click(c.undo);assert.equal(h.field('task').props.value,'Keep me');assert.equal(h.draft().name,'My assistant');assert.equal(h.draft().task,'Keep me');assert.equal(h.button(c.undo),undefined);
  }
  const no=page({saved:legacy,confirm:false});no.click(core.copy.en.startOver);no.go(3);assert.equal(no.field('name').props.value,'My assistant');assert.equal(no.button(core.copy.en.undo),undefined);
  const typed=page({saved:legacy});typed.click(core.copy.en.startOver);typed.type('task','New text');assert.equal(typed.button(core.copy.en.undo),undefined);
});

test('undo after an unreadable draft puts the original stored value back',()=>{
  const h=page({saved:'{broken'});h.render();assert.match(h.status(),/could not be read/);assert.ok(h.status().includes(core.copy.en.startOver));
  h.click(core.copy.en.startOver);h.render();assert.equal(h.draft().task,'');
  h.click(core.copy.en.undo);h.render();assert.equal(h.store.getItem(draftKey),'{broken');assert.match(h.status(),/could not be read/);
});

test('a saved copy opens again with every value and can be undone',async()=>{
  for(const lang of languages){
    const c=core.copy[lang],source=page({lang,saved:{...complete,futureSetting:{keep:true}}});source.go(last);source.click(c.saveCopy);
    assert.equal(source.downloads[0].name,'N1-settings.json');assert.ok(source.status().includes(c.copySaved));
    const file=await source.downloads[0].blob.text(),h=page({lang,saved:{...legacy,task:'Before'}});h.go(last);
    assert.ok(h.button(c.openCopy));await h.open(file);h.render();
    assert.deepEqual(h.draft(),{...complete,futureSetting:{keep:true}});assert.ok(h.status().includes(c.opened));
    h.click(c.undo);h.render();assert.equal(h.draft().task,'Before');
  }
});

test('a wrong file is refused with a clear message and changes nothing',async()=>{
  const wrong=['','not json','null','[]','{}','{"name":"some-package","version":"1.0.0"}','{"framework":"react","name":"x"}',JSON.stringify({ainow_builder_state:JSON.stringify(legacy)}),JSON.stringify({...legacy,task:42}),JSON.stringify({...legacy,constraints:[null]})];
  for(const lang of languages)for(const file of wrong){
    const h=page({lang,saved:{...legacy,task:'Stay'}});await h.open(file);
    assert.ok(h.status().includes(core.copy[lang].wrongFile),file);assert.equal(h.draft().task,'Stay');assert.equal(h.button(core.copy[lang].undo),undefined);
  }
});

test('Save as text downloads the finished instructions as a text file',async()=>{
  for(const lang of languages){
    const h=page({lang,saved:{...complete,name:lang==='mk'?'Мој асистент':''}});h.go(last);h.click(core.copy[lang].saveText);
    const [file]=h.downloads;assert.match(file.name,/\.txt$/);assert.match(file.name,lang==='mk'?/^Мој-асистент/:/^\p{L}/u);assert.match(file.blob.type,/^text\/plain/);
    assert.equal(await file.blob.text(),core.prompt(h.draft(),lang));
    await h.click(h.text(h.render().filter(node=>node.type==='button').find(node=>node.props.className==='ainow-button')).trim());assert.equal(h.copied[0],core.prompt(h.draft(),lang));
  }
});

test('the page says when a text was cut and never cuts an older longer text on its own',()=>{
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang});h.type('task','a'.repeat(120000));
    assert.equal(h.field('task').props.value.length,100000);assert.ok(h.status().includes(c.cut));assert.equal(h.draft().task.length,100000);
    h.type('task','b'.repeat(100000));assert.ok(!h.status().includes(c.cut));
  }
  const old=page({saved:{...legacy,task:'c'.repeat(100500)}});old.render();assert.equal(old.field('task').props.value.length,100500);
  old.type('task','c'.repeat(100400));assert.equal(old.field('task').props.value.length,100400);
  const pair=page();pair.type('task','a'.repeat(99999)+'😀');assert.equal(pair.field('task').props.value.length,99999);
});

test('the current step is remembered during the visit',()=>{
  const session=storage(),h=page({session});h.go(2);h.render();assert.equal(session.getItem(stepKey),'2');
  assert.equal(page({session}).step(),2);assert.equal(page().step(),0);
  for(const value of ['5','9','-1','x','1.5'])assert.equal(page({session:storage({[stepKey]:value})}).step(),0,value);
  const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};const b=page({session:blocked});b.go(1);assert.equal(b.step(),1);
});

test('the last step shows the finished text and Copy first, and leads back to what is missing',()=>{
  const order=h=>{const nodes=h.render();return [nodes.findIndex(node=>/(?:^| )ainow-paper(?: |$)/.test(node.props.className)),nodes.findIndex(node=>node.props.className==='ainow-question')];};
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang,saved:{framework:'fewshot'}});
    let [paper,form]=order(h);assert.ok(form>=0&&form<paper);
    assert.ok(!h.all().includes(c.taskMissing)&&!h.all().includes(c.exampleMissing));
    h.go(last);[paper,form]=order(h);assert.ok(paper>=0&&paper<form);
    const nodes=h.render(),at=test=>nodes.findIndex(test);assert.ok(at(node=>node.type==='button'&&h.text(node)===c.copy)<at(node=>node.props['data-ui-action']==='app'));assert.ok(at(node=>node.props['data-ui-action']==='app')<at(node=>/ainow-paper-sheet/.test(node.props.className||'')));
    assert.ok(h.all().includes(c.taskMissing)&&h.all().includes(c.exampleMissing));
    h.click(c.goToStep.replace('{n}','1'));assert.equal(h.step(),0);h.type('task','T');
    h.go(last);assert.ok(!h.all().includes(c.taskMissing));
    h.click(c.goToStep.replace('{n}','3'));assert.equal(h.step(),2);h.type('examples','One example');h.go(last);assert.ok(!h.all().includes(c.exampleMissing));
  }
});

test('every step shows all of its fields with a visible label and nothing has to be unfolded',()=>{
  for(const lang of languages){
    const h=page({lang});
    for(const [step,keys] of stepFields.entries()){
      h.go(step);const nodes=h.render();
      assert.deepEqual(nodes.filter(node=>['details','summary'].includes(node.type)),[]);
      const fields=nodes.filter(node=>/^builder-/.test(node.props.id||'')&&['input','textarea','select'].includes(node.type)).map(node=>node.props.id.slice(8));
      assert.deepEqual(fields,keys,lang+' '+step);
      for(const key of keys)assert.ok(h.text(nodes.find(node=>node.type==='label'&&node.props.htmlFor==='builder-'+key)).trim(),lang+' '+key);
    }
    assert.deepEqual(stepFields.flat().sort(),Object.keys(core.defaults).filter(key=>!['framework','constraints'].includes(key)).sort());
  }
});

test('example texts of the narrow fields are short enough to be read',()=>{
  for(const lang of languages)for(const key of ['tone','focus','name','role','domain','expertise'])assert.ok(core.copy[lang].placeholders[key].length<=30,lang+' '+key+' '+core.copy[lang].placeholders[key].length);
});

test('wishes and the way of answering are chosen with buttons and change the text',()=>{
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang});h.go(1);
    const choice=label=>h.render().find(node=>node.type==='button'&&node.props['data-ui-action']==='choose'&&h.text(node).includes(label));
    for(const label of [...Object.values(c.wishes),...Object.values(c.approaches).map(item=>item.label)])assert.ok(choice(label),lang+' '+label);
    const choose=label=>{choice(label).props.onClick();h.render();return h.draft();};
    assert.deepEqual(choose(c.wishes.emoji).constraints,['No Emojis']);assert.equal(choice(c.wishes.emoji).props['aria-pressed'],true);
    assert.deepEqual(choose(c.wishes.direct).constraints,['No Emojis','No Acknowledgement (Just Do It)']);
    assert.deepEqual(choose(c.wishes.emoji).constraints,['No Acknowledgement (Just Do It)']);
    assert.equal(choose(c.approaches.socratic.label).framework,'socratic');assert.equal(choice(c.approaches.standard.label).props['aria-pressed'],false);
  }
});

test('the last step copies the text and opens the chosen AI app',async()=>{
  const h=page({saved:{task:'T'}});h.go(last);
  const app=h.render().find(node=>node.type==='button'&&node.props['data-ui-action']==='app'&&node.props['data-ui-value']==='claude');assert.ok(app);
  await app.props.onClick();assert.deepEqual(h.copied,[core.prompt(h.draft(),'en')]);assert.deepEqual(h.opened,['https://claude.ai/new']);
});

test('a browser that blocks storage says so and does not talk about a damaged draft',()=>{
  for(const lang of languages){
    const c=core.copy[lang],h=page({lang,blocked:true});assert.ok(h.status().includes(c.unsaved));assert.ok(!h.status().includes(c.unreadable));
    h.type('task','Still works');assert.equal(h.field('task').props.value,'Still works');assert.ok(h.status().includes(c.saveCopy));
  }
});

test('a theme change keeps a draft that could not be saved',()=>{
  const h=page({saved:{task:'Saved task'}});assert.equal(h.field('task').props.value,'Saved task');
  const write=h.store.setItem;h.store.setItem=(key,value)=>{if(key===draftKey)throw Error('Quota full');write(key,value);};
  h.type('task','Keep this unsaved task');assert.equal(h.field('task').props.value,'Keep this unsaved task');
  write('ainow-theme','dark');h.sync();assert.equal(h.field('task').props.value,'Keep this unsaved task');
  write(draftKey,JSON.stringify({task:'Explicitly restored task'}));h.sync();assert.equal(h.field('task').props.value,'Explicitly restored task');
});

test('steps can be reached with the mouse and the arrow keys, keep the draft and show which ones were seen',()=>{
  const h=page(),c=Object.fromEntries(['stepOpen','stepCurrent','stepSeen'].map(key=>[key,h.label(key)])),steps=()=>h.render().filter(node=>node.type==='button'&&node.props.onKeyDown);
  h.type('task','A retained task');h.go(last);
  assert.ok(h.text(steps()[1]).includes(c.stepOpen));assert.ok(h.text(steps()[last]).includes(c.stepCurrent));
  let stopped=0;steps()[last].props.onKeyDown({key:'Home',preventDefault(){stopped++;}});
  assert.equal(stopped,1);assert.equal(h.step(),0);assert.ok(h.text(steps()[last]).includes(c.stepSeen));
  steps()[0].props.onKeyDown({key:'ArrowRight',preventDefault(){}});assert.equal(h.step(),1);
  steps()[1].props.onKeyDown({key:'End',preventDefault(){}});assert.equal(h.step(),last);h.go(0);
  assert.equal(h.field('task').props.value,'A retained task');assert.equal(h.draft().task,'A retained task');
});

test('the page has the menu name and tells people how to keep work that cannot be saved',()=>{
  for(const lang of languages){
    const h=page({lang}),c=core.copy[lang];assert.equal(h.text(h.render().find(node=>node.type==='h1')),c.title);
    assert.equal(h.document.documentElement.lang,lang);assert.ok(h.document.title.startsWith(c.title));
    h.store.setItem=()=>{throw Error('full');};h.type('task','Draft');h.render();assert.ok(h.status().includes(c.saveCopy));
  }
  assert.doesNotMatch(read('biz/builder.html'),/agent builder|IDE\b|AINOW OS|intelligence assets/i);
});

test('printing leaves only the finished text on the paper',()=>{
  const hidden=['assets/builder.css','assets/design-system.css'].flatMap(file=>(read(file).split('@media print{')[1].match(/([^{}]*)\{display:none!important\}/)?.[1]||'').split(',').map(name=>name.trim()));
  for(const part of ['.ainow-stepper','.builder-keep','.ainow-question','.ainow-actions','.ainow-apps'])assert.ok(hidden.includes(part),part);
});
