const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const catalog={window:{}};
vm.runInNewContext(read('dev/data/catalog.js'),catalog);
const data=catalog.window.AINOW_DEV_DATA;
const utilities={React:{},AINOW:{}};utilities.window=utilities;
vm.runInNewContext(read('biz/src/utils.js'),utilities);
const promptUtils=utilities.AINOW['src/utils'];
function harness(goal,lang='en',saved=null,storageWorks=true){
  const slots=[],patches=[];let cursor=0;
  const check=data.checks.find(x=>x.goalId===goal.id),key=lang+':'+goal.id+':'+check.revision;
  const context={lang,t:value=>typeof value==='string'?value:value?.[lang]||value?.en||'',tr:(...values)=>values[['en','mk','sq'].indexOf(lang)],state:{results:saved?{[key]:{answers:saved.slice()}}:{}},commit:patch=>{patches.push(plain(patch));if(storageWorks)context.state={...context.state,...patch};return storageWorks;}};
  const sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'},navigator:{},localStorage:{getItem:()=>'',setItem(){}},matchMedia:()=>({matches:false}),sessionStorage:{getItem:()=>null,setItem(){}},data,items:data.library.items,kindIcons:{},core:{text:(value,name)=>value?.[name]||value},useC:()=>context,href:id=>'#/entry/'+id,React:{createElement:(type,props,...children)=>({type,props:props||{},children})},
    useState:initial=>{const index=cursor++;if(!(index in slots))slots[index]=typeof initial==='function'?initial():initial;return [slots[index],value=>{slots[index]=typeof value==='function'?value(slots[index]):value;}];},
    useRef:()=>({current:null}),useEffect:()=>{}};
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  for(const file of ['biz/libs/htm.js','assets/platform.js','assets/platform-navigation.js','assets/ui.js'])vm.runInContext(read(file),sandbox,{filename:file});
  context.number=value=>sandbox.AINOWPlatform.number(lang,value);sandbox.useUi=()=>sandbox.AINOWUi.create(sandbox.React.createElement,lang);
  sandbox.html=sandbox.htm.bind(sandbox.React.createElement);
  const source=read('dev/app.js'),helpers=source.indexOf('  const unfinished=new Map();'),start=source.indexOf('  function Knowledge({goal}) {'),end=source.indexOf('  function Tokens() {',start);
  vm.runInContext(source.slice(helpers,source.indexOf('  const useC=',helpers))+source.slice(start,end)+'\nthis.subject=Knowledge;',sandbox);
  return {check,key,patches,context,render:()=>{cursor=0;return sandbox.subject({goal});}};
}
function nodes(tree){if(Array.isArray(tree))return tree.flatMap(nodes);if(!tree||typeof tree!=='object')return [];return [tree,...nodes(tree.children)];}
function text(tree){if(Array.isArray(tree))return tree.map(text).join('');if(tree==null||typeof tree==='boolean')return '';if(typeof tree!=='object')return String(tree);return text(tree.children);}
function button(tree,label){const found=nodes(tree).find(x=>x.type==='button'&&text(x)===label);assert.ok(found,'Button: '+label);return found;}
const labels={en:['Next question','See my result','2 of 3 correct'],mk:['Следно прашање','Видете го резултатот','Точни 2 од 3'],sq:['Pyetja tjetër','Shihni rezultatin','2 nga 3 të sakta']};
const options=tree=>nodes(tree).filter(x=>x.type==='button'&&x.props['aria-pressed']!==undefined);
const feedback=tree=>text(nodes(tree).find(x=>x.type==='p'&&x.props.role==='status'));
for(const lang of ['en','mk','sq'])test('every practice check works one question at a time in '+lang,()=>{
  for(const goal of data.goals){
    const h=harness(goal,lang),choices=[];let tree=h.render();
    for(let step=0;step<h.check.questions.length;step++){
      assert.equal(nodes(tree).filter(x=>x.type==='section').length,1);assert.equal(feedback(tree),'');
      assert.ok(options(tree).every(x=>x.props['aria-pressed']===false&&!x.props['aria-disabled']));
      assert.ok(!nodes(tree).some(x=>x.type==='button'&&text(x)===labels[lang][step<2?0:1]),'The next step waits for an answer');
      const q=h.check.questions[step],selected=step===0?(q.answer+1)%q.options.length:q.answer;choices.push(selected);
      assert.deepEqual(options(tree).map(text),plain(q.options.map(h.context.t)));options(tree)[selected].props.onClick({});tree=h.render();
      assert.ok(feedback(tree).includes(h.context.t(q.explanation)));
      assert.ok(options(tree).every(x=>x.props['aria-disabled']&&!x.props.onClick));assert.equal(h.patches.length,0,'No result is stored before finishing');
      button(tree,labels[lang][step<2?0:1]).props.onClick({});tree=h.render();
    }
    assert.equal(options(tree).length,0);assert.ok(text(tree).includes(labels[lang][2]));
    assert.equal(h.patches.length,1);assert.deepEqual(Object.keys(h.patches[0]),['results']);assert.deepEqual(h.patches[0].results[h.key].answers,choices);
  }
});
test('saved results open in review and retry preserves the previous saved result until completion',()=>{
  const goal=data.goals[0],check=data.checks.find(x=>x.goalId===goal.id),saved=check.questions.map(q=>q.answer),h=harness(goal,'en',saved);
  let tree=h.render();assert.ok(text(tree).includes('3 of 3 correct'));
  for(const q of check.questions)for(const words of [q.prompt.en,q.options[q.answer].en,q.explanation.en])assert.ok(text(tree).includes(words),words);
  assert.equal(options(tree).length,0);button(tree,'Try again').props.onClick({});tree=h.render();
  assert.ok(options(tree).every(x=>x.props['aria-pressed']===false));assert.ok(text(tree).includes(check.questions[0].prompt.en));assert.equal(h.patches.length,0);assert.deepEqual(plain(h.context.state.results[h.key].answers),plain(saved));
});
test('unavailable storage does not prevent showing a local practice result',()=>{
  const h=harness(data.goals[0],'en',null,false);let tree=h.render();
  for(let step=0;step<3;step++){options(tree)[h.check.questions[step].answer].props.onClick({});tree=h.render();button(tree,step<2?'Next question':'See my result').props.onClick({});tree=h.render();}
  assert.ok(text(tree).includes('3 of 3 correct'));assert.equal(h.patches.length,1);assert.deepEqual(h.context.state.results,{});
});
test('every BIZ icon import used in the changed screens exists in the actual vendor bundle',()=>{
  const vendor={};vendor.window=vendor;vendor.self=vendor;vm.runInNewContext(read('biz/libs/vendor.js'),vendor);
  for(const file of ['biz/src/index.js','biz/src/builder.js','biz/src/components/layout/Sidebar.js','biz/src/components/layout/Header.js']){
    for(const match of read(file).matchAll(/(?:const|let)\s*\{([^}]+)\}\s*=\s*lucide\s*;/g))for(const name of match[1].split(',').map(x=>x.trim()).filter(Boolean))assert.ok(vendor.lucide[name],file+': missing '+name);
  }
});
test('the practice styles are included for offline use',()=>{
  assert.ok(read('dev/offline-files.js').includes('./practice.css'));assert.ok(read('dev/index.html').includes('practice.css'));
});
test('the prompt reader copies filled variables and edited text without rewriting its source',async()=>{
  const slots=[],copied=[],opened=[],messages=[];let cursor=0;
  const sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'},navigator:{},localStorage:{getItem:()=>'',setItem(){}},matchMedia:()=>({matches:false}),useLanguage:()=>({lang:'en',t:key=>key}),useDialog(){},useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];},useEffect:()=>{},useRef:()=>({current:null}),useMemo:fn=>fn(),copyTextToClipboard:async value=>{copied.push(value);return true;},open:url=>opened.push(url),React:{createElement:(type,props,...children)=>({type,props:props||{},children})}};
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/ui.js','assets/prompt-text.js','assets/prompt-actions.js'])vm.runInContext(read(file),sandbox,{filename:file});
  const source=read('biz/src/components.js'),start=source.indexOf('const sharedParts ='),end=source.indexOf('const Pagination =',start),reader=source.indexOf('const addToNotes ='),stop=source.indexOf('const ShortcutsModal =',reader);
  vm.runInContext(source.slice(start,end)+source.slice(reader,stop)+'\nthis.subject=PromptReader;',sandbox);
  const prompt='Write to [audience].',props={text:prompt,title:'Example',onClose(){},showToast:message=>messages.push(message)};
  const render=()=>{cursor=0;return sandbox.subject(props);};
  const press=async(tree,action,value)=>nodes(tree).find(node=>node.props?.['data-ui-action']===action&&(value===undefined||node.props['data-ui-value']===value)).props.onClick({});
  let tree=render();nodes(tree).find(x=>x.props?.id==='prompt-variable-0').props.onChange({target:{value:'наставниците'}});tree=render();
  await press(tree,'copy');assert.equal(copied[0],'Write to наставниците.');
  await press(tree,'edit');tree=render();const editor=nodes(tree).find(x=>x.type==='textarea');assert.equal(editor.props.value,'Write to наставниците.');
  editor.props.onChange({target:{value:'Три кратки предлози. Tre sugjerime të shkurtra.'}});tree=render();await press(tree,'copy');
  assert.equal(copied[1],'Три кратки предлози. Tre sugjerime të shkurtra.');assert.equal(props.text,'Write to [audience].');
  await press(tree,'app','chatgpt');assert.equal(copied[2],copied[1]);assert.equal(opened[0],'https://chatgpt.com/');
  await press(tree,'reset');tree=render();assert.ok(nodes(tree).find(x=>x.props?.id==='prompt-variable-0'),'The details return after a reset');
});
test('shared source IDs open the intended category while older prompt links still resolve',()=>{
  const first={id:'prod-13',category:'product',title:'Roadmap'},second={id:'prod-13',category:'productivity',title:'Priority'},unicode={id:'план / 1',category:'punë & mësim'};
  const prompts=[first,second,unicode];
  assert.equal(promptUtils.findPromptForHash(prompts,promptUtils.promptHref(second)),second);
  assert.equal(promptUtils.findPromptForHash([first],promptUtils.promptHref(second)),null,'A later-loading category must not open an unrelated template');
  assert.equal(promptUtils.findPromptForHash(prompts,'#/prompt/prod-13'),first);
  assert.equal(promptUtils.findPromptForHash(prompts,promptUtils.promptHref(unicode)),unicode);
  assert.equal(promptUtils.findPromptForHash(prompts,'#/prompt/%broken'),null);
  assert.equal(promptUtils.findPromptForHash(prompts,'#/home'),null);
});
test('favorites distinguish shared IDs and retain legacy saved items without rewriting source IDs',()=>{
  const first={id:'prod-13',category:'product'},second={id:'prod-13',category:'productivity'};
  let saved=promptUtils.togglePromptFavorite(['older-item'],second);
  assert.equal(promptUtils.isPromptFavorite(first,new Set(saved)),false);
  assert.equal(promptUtils.isPromptFavorite(second,new Set(saved)),true);
  saved=promptUtils.togglePromptFavorite(saved,first);
  assert.equal(promptUtils.isPromptFavorite(first,new Set(saved)),true);
  saved=promptUtils.togglePromptFavorite(saved,second);
  assert.equal(promptUtils.isPromptFavorite(second,new Set(saved)),false);
  assert.ok(saved.includes('older-item'));
  assert.equal(promptUtils.isPromptFavorite(first,new Set(['prod-13'])),true);
  assert.deepEqual(plain(promptUtils.togglePromptFavorite(['prod-13','older-item'],first)),['older-item']);
  assert.notEqual(promptUtils.promptKey(first),promptUtils.promptKey(second));
  assert.equal(first.id,'prod-13');assert.equal(second.id,'prod-13');
});


function educationPrompts(prompts){
  const s={URL,Intl,document:{addEventListener(){},currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'},I18n:{lang:'en',translations:{en:{}},t:key=>key},__embeddedPromptsByLang:{en:{teachers:prompts}}};s.window=s;vm.createContext(s);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/prompt-actions.js','assets/ui.js','assets/search.js','assets/prompt-text.js','edu/js/app.js','edu/views/prompts.js'])vm.runInContext(read(file),s,{filename:file});
  vm.runInContext('this.app=App',s);return s;
}
test('Education prompt views preserve filtering, page records and safe markup',()=>{
  const {app,PromptsView}=educationPrompts([{id:'source-1',title:'A <script> title',prompt:'A full classroom example',subject:'Math',subcategory:'primary_lower',tags:['lesson']},{id:'source-2',title:'Other',prompt:'Another subject',subject:'Science',subcategory:'all',tags:[]},{id:'source-3',title:'Third',prompt:'For the director',subject:'Science',subcategory:'director',tags:[]}]);
  for(const mode of ['grid','list','table']){
    Object.assign(PromptsView.state,{query:'classroom',view:mode});
    const found=PromptsView.find().items,html=String(app.ui().library(PromptsView.parts()));
    assert.equal(found.length,1);assert.equal(found[0].id,'en-source-1');
    assert.ok(html.includes('A &lt;script&gt; title'));assert.ok(!html.includes('A <script> title'));
    assert.ok(html.includes('A full classroom example'));assert.ok(html.includes('href="#/prompt/en-source-1"'));
    assert.ok(html.includes('data-ui-action="copy" data-ui-value="en-source-1"'));
    assert.ok(html.includes('aria-pressed="true" data-ui-action="view" data-ui-value="'+mode+'"'));
  }
  const copied=[];app.copy=text=>copied.push(text);PromptsView.actions.copy('en-source-1');assert.deepEqual(copied,['A full classroom example']);
  Object.assign(PromptsView.state,{query:'',audience:'primary_lower'});assert.deepEqual([...PromptsView.find().items].map(item=>item.id),['en-source-1','en-source-2']);
  Object.assign(PromptsView.state,{audience:'director'});assert.deepEqual([...PromptsView.find().items].map(item=>item.id),['en-source-3']);
});


function promptFormatter(){const s={window:{}};vm.runInNewContext(read('assets/prompt-text.js'),s);return s.window.AINOWPromptText;}
test('shared prompt formatting separates the CFO requirements without changing its words or numbers',()=>{
 const s={};s.window=s;vm.runInNewContext(read('biz/data/data-finance.js'),s);
 const source=s.AINOW['data/data-finance'].financePrompts.find(x=>x.id==='fin-1');
 const before=JSON.stringify(source),format=promptFormatter(),blocks=format.blocks(source.prompt);
 assert.equal(blocks.find(x=>x.type==='list').items.length,5);
 const joined=blocks.flatMap(x=>x.type==='list'?x.items:[x.text]).join(' ').replace(/\s+/g,' ').trim();
 assert.equal(joined,source.prompt);assert.equal(JSON.stringify(source),before);
 for(const value of ['$4.2M','58%','$180K/month','18 months'])assert.ok(format.render(source.prompt).includes(value));
});
test('shared prompt rendering escapes source and placeholder values while retaining code',()=>{
 const format=promptFormatter(),html=format.render('Use [context].',{ '[context]':'<img src=x onerror=alert(1)>' });
 assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));
 const code='```js\nconst value = "A. B.";\n\nconsole.log(value);\n```';
 assert.equal(format.blocks(code)[0].text,code);assert.equal(format.editable(code),code);
 for(const lang of ['en','mk','sq'])for(const value of Object.values(format.ui(lang)))assert.equal(typeof value,'string');
});
test('Education copies the current edited text and reset restores only the open source copy',()=>{
 const s=educationPrompts([]),reader=s.PromptReader,listeners=[],button={focus(){}};let copied;
 s.app.copy=async text=>{copied=text;};reader.draw=()=>{};
 reader.wire({addEventListener:(type,listener)=>{if(type==='click')listeners.push(listener);},contains:()=>true,querySelector:()=>button});
 const press=action=>{const target={dataset:{uiAction:action},classList:{contains:()=>false},closest:()=>target};for(const listener of listeners)listener({target});};
 reader.item={text:'Original text'};reader.state={values:{},draft:'Edited text',editing:false};press('copy');assert.equal(copied,'Edited text');
 reader.state.draft='';press('copy');assert.equal(copied,'');press('reset');press('copy');assert.equal(copied,'Original text');
 assert.equal(reader.item.text,'Original text');
});


test('mixed instruction sections retain their heading, requirements and original wording',()=>{
 const text='WORKING STYLE\nUse a professional tone.\n\nREQUESTED TASKS\n- Prepare a draft\n- Check three figures\n\nCHECK BEFORE ANSWERING\nAsk for missing information.';
 const blocks=promptFormatter().blocks(text);
 assert.equal(blocks.filter(x=>x.type==='heading').length,3);assert.equal(blocks.find(x=>x.type==='list').items.length,2);
 const words=value=>value.match(/[\p{L}\p{N}]+/gu);
 assert.deepEqual(words(blocks.map(x=>x.text||x.items.join(' ')).join(' ')),words(text));
});
