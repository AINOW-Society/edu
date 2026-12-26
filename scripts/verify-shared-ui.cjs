const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
function load(extra={}){
  const sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:'},...extra};
  sandbox.window=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/ui.js'])vm.runInContext(read(file),sandbox,{filename:file});
  return sandbox;
}
const loadReader=()=>{const sandbox=load();for(const file of ['assets/prompt-text.js','assets/prompt-actions.js'])vm.runInContext(read(file),sandbox,{filename:file});return sandbox;};
const {AINOWUi}=load();
const element=(type,props,...children)=>({type,props:props||{},children});
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(' '):tree&&typeof tree==='object'?words(tree.children):tree==null||typeof tree==='boolean'?'':String(tree);
const find=(tree,predicate)=>nodes(tree).find(predicate);
const text=(lang='en')=>AINOWUi.create(AINOWUi.markup,lang);
const react=(lang='en')=>AINOWUi.create(element,lang);
const card={id:'prompt:finance:fin-1',title:'Cash <flow> plan',href:'#/prompt/finance/fin-1',text:'Prepare a 13-week view.',category:'Finance',facts:['2 blanks to fill']};

test('markup escapes text and attributes and leaves nested pieces intact',()=>{
  const html=String(AINOWUi.markup('p',{className:'note',title:'a "quoted" <b>'},'1 < 2 & 3',AINOWUi.markup('strong',null,'<script>')));
  assert.equal(html,'<p class="note" title="a &quot;quoted&quot; &lt;b&gt;">1 &lt; 2 &amp; 3<strong>&lt;script&gt;</strong></p>');
});

test('markup drops handlers and keys, keeps ARIA states and omits empty attributes',()=>{
  const html=String(AINOWUi.markup('button',{key:'x',onClick(){},disabled:false,hidden:true,'aria-pressed':false,'data-ui-value':0,title:null},'Go'));
  assert.equal(html,'<button hidden aria-pressed="false" data-ui-value="0">Go</button>');
  assert.equal(String(AINOWUi.markup('input',{type:'search',value:'"'})),'<input type="search" value="&quot;">');
});

test('a card names its link and controls after the item and shows a plain description',()=>{
  const html=String(text().card({...card,copy:true,save:true,saved:true}));
  assert.ok(html.includes('<a href="#/prompt/finance/fin-1">Cash &lt;flow&gt; plan</a>'));
  assert.ok(html.includes('Prepare a 13-week view.'));
  assert.ok(!html.includes('&quot;Prepare'));
  assert.ok(html.includes('aria-label="Copy: Cash &lt;flow&gt; plan"'));
  assert.ok(/aria-label="Save: Cash &lt;flow&gt; plan"[^>]*aria-pressed="true"/.test(html));
  assert.ok(html.includes('Finance'));assert.ok(html.includes('2 blanks to fill'));
});

test('a card without an address opens with a real button and only shows the controls it was given',()=>{
  const html=String(text().card({...card,href:undefined}));
  assert.ok(/<button type="button" data-ui-action="open" data-ui-value="prompt:finance:fin-1">Cash/.test(html));
  assert.ok(!html.includes('data-ui-action="save"'));assert.ok(!html.includes('data-ui-action="copy"'));
});

test('card controls call the same handlers in React',()=>{
  const calls=[],tree=react().card({...card,href:undefined,copy:true,save:true,onOpen:id=>calls.push(['open',id]),onCopy:id=>calls.push(['copy',id]),onSave:id=>calls.push(['save',id])});
  for(const action of ['open','copy','save'])find(tree,node=>node.props?.['data-ui-action']===action).props.onClick({});
  assert.deepEqual(calls,[['open',card.id],['copy',card.id],['save',card.id]]);
  assert.equal(find(tree,node=>node.props?.['data-ui-action']==='save').props['aria-pressed'],false);
});

test('the view switch is one labelled group with exactly one pressed choice',()=>{
  for(const lang of languages){
    const chosen=[],tree=react(lang).views({value:'list',onChange:value=>chosen.push(value)});
    assert.equal(tree.props.role,'group');assert.ok(tree.props['aria-label']);
    const buttons=nodes(tree).filter(node=>node.type==='button');
    assert.deepEqual(buttons.map(node=>node.props['aria-pressed']),[false,true,false]);
    assert.ok(buttons.every(node=>node.props['aria-label']&&node.props.title===node.props['aria-label']));
    buttons[2].props.onClick({});assert.deepEqual(chosen,['table']);
  }
});

test('the result line counts in the reader language and offers to clear only active filters',()=>{
  const plain=react('en').summary({count:1106,noun:'prompts'});
  assert.equal(find(plain,node=>node.props?.role==='status')!==undefined,true);
  assert.ok(words(plain).includes('1,106'));assert.ok(!nodes(plain).some(node=>node.type==='button'));
  assert.ok(words(react('mk').summary({count:1106,noun:'prompts'})).includes('1.106 промптови'));
  assert.ok(words(react('en').summary({count:1,noun:'prompts'})).includes('1 prompt'));assert.ok(!words(react('en').summary({count:1,noun:'prompts'})).includes('prompts'));
  const removed=[],tree=react('en').summary({count:12,total:319,noun:'prompts',filters:[{id:'finance',label:'Finance'}],onRemove:id=>removed.push(id),onClear:()=>removed.push('all')});
  assert.ok(words(tree).includes('12'));assert.ok(words(tree).includes('319'));
  const buttons=nodes(tree).filter(node=>node.type==='button');assert.equal(buttons.length,2);
  buttons[0].props.onClick({});buttons[1].props.onClick({});assert.deepEqual(removed,['finance','all']);
  assert.ok(buttons[0].props['aria-label'].includes('Finance'));
});

test('paging is absent for a single page and marks the current page otherwise',()=>{
  assert.equal(react().pager({page:1,pages:1,size:12,total:9}),null);
  assert.equal(react().pager({page:1,pages:0,size:12,total:0}),null);
  const visited=[],tree=react().pager({page:4,pages:27,size:12,total:319,onPage:value=>visited.push(value)});
  assert.equal(tree.type,'nav');assert.ok(tree.props['aria-label']);
  assert.ok(words(tree).includes('37–48'));assert.ok(words(tree).includes('319'));
  const current=nodes(tree).filter(node=>node.props?.['aria-current']==='page');assert.equal(current.length,1);assert.equal(words(current[0]).trim(),'4');
  const numbers=nodes(tree).filter(node=>node.type==='button'&&/^\d+$/.test(words(node).trim())).map(node=>Number(words(node)));
  assert.deepEqual(numbers,[1,3,4,5,27]);
  const buttons=nodes(tree).filter(node=>node.type==='button');buttons[0].props.onClick({});buttons.at(-1).props.onClick({});assert.deepEqual(visited,[3,5]);
});

test('paging stops at both ends',()=>{
  const ends=(page)=>{const buttons=nodes(react().pager({page,pages:3,size:12,total:30})).filter(node=>node.type==='button');return [buttons[0].props.disabled,buttons.at(-1).props.disabled];};
  assert.deepEqual(ends(1),[true,false]);assert.deepEqual(ends(3),[false,true]);
});

test('an empty list says what happened and offers the next step',()=>{
  let cleared=0;const tree=react().empty({title:'Nothing matches',text:'Try a shorter search.',action:'Clear filters',onAction:()=>cleared++});
  assert.ok(words(tree).includes('Nothing matches'));assert.ok(words(tree).includes('Try a shorter search.'));
  find(tree,node=>node.type==='button').props.onClick({});assert.equal(cleared,1);
  assert.ok(!nodes(react().empty({title:'A',text:'B'})).some(node=>node.type==='button'));
});

test('search has a visible-to-assistive-technology label and reports typed text',()=>{
  const typed=[],tree=react().search({id:'library-search',label:'Search prompts',value:'quiz',onChange:value=>typed.push(value)});
  const input=find(tree,node=>node.type==='input');
  assert.equal(input.props.type,'search');assert.equal(input.props['aria-label'],'Search prompts');assert.equal(input.props.value,'quiz');
  input.props.onChange({target:{value:'plan'}});assert.deepEqual(typed,['plan']);
});

test('a directory lists destinations with counts in the reader language',()=>{
  const html=String(text('mk').directory({items:[{href:'edu/index.html?view=prompts',icon:'MessageSquare',title:'Промптови',count:1106},{href:'a.html',icon:'BookOpen',title:'Водич',note:'19 поглавја'}]}));
  assert.ok(html.startsWith('<ul'));assert.ok(html.includes('1.106'));assert.ok(html.includes('19 поглавја'));
  assert.equal((html.match(/<a /g)||[]).length,2);
});

test('counted phrases follow each language and never leak a key',()=>{
  const cases={en:['1 blank to fill','3 blanks to fill','21 blanks to fill'],mk:['1 празно место','3 празни места','21 празно место'],sq:['1 vend bosh','3 vende bosh','21 vende bosh']};
  for(const lang of languages)assert.deepEqual([1,3,21].map(count=>AINOWUi.count(lang,'blanks',count)),cases[lang]);
  for(const lang of languages)for(const key of AINOWUi.keys)assert.ok(AINOWUi.text(lang,key)&&AINOWUi.text(lang,key)!==key,lang+':'+key);
});

test('one listener routes clicks from generated markup to named handlers',()=>{
  const listeners={},calls=[],inside=new Set();
  const host={addEventListener:(name,handler)=>listeners[name]=handler,contains:node=>inside.has(node)};
  AINOWUi.listen(host,{save:(value,control)=>calls.push([value,control])});
  const control={dataset:{uiAction:'save',uiValue:'a:1'}},other={dataset:{uiAction:'missing',uiValue:'x'}};inside.add(control);inside.add(other);
  listeners.click({target:{closest:()=>control}});listeners.click({target:{closest:()=>other}});listeners.click({target:{closest:()=>null}});
  assert.deepEqual(calls,[['a:1',control]]);
});

test('a message is announced politely and stays quiet when empty',()=>{
  const shown=react().toast({message:'Copied'}),hidden=react().toast({message:''});
  for(const tree of [shown,hidden]){assert.equal(tree.props.role,'status');assert.equal(tree.props['aria-live'],'polite');}
  assert.ok(shown.props.className.includes('is-visible'));assert.ok(!hidden.props.className.includes('is-visible'));assert.ok(words(shown).includes('Copied'));
});

test('a message keeps its words while it fades out',()=>{
  const leaving=react().toast({message:'Copied',visible:false});
  assert.ok(words(leaving).includes('Copied'));assert.ok(!leaving.props.className.includes('is-visible'));
});

test('a filter group is a labelled set of toggle buttons with counts in the reader language',()=>{
  const chosen=[],tree=react('mk').filterGroup({title:'Категории',items:[{id:'all',label:'Сите',count:3270,active:true},{id:'saved',label:'Зачувани',count:0},{id:'hr',label:'Човечки ресурси'}],onChoose:id=>chosen.push(id)});
  assert.equal(tree.props.role,'group');assert.equal(tree.props['aria-label'],'Категории');
  const buttons=nodes(tree).filter(node=>node.type==='button');
  assert.deepEqual(buttons.map(node=>node.props['aria-pressed']),[true,false,false]);
  assert.ok(words(buttons[0]).includes('3.270'));assert.ok(words(buttons[1]).includes('0'));assert.ok(!/\d/.test(words(buttons[2])));
  buttons[2].props.onClick();assert.deepEqual(chosen,['hr']);
  assert.ok(String(text().filterGroup({title:'Categories',items:[{id:'hr',label:'HR',icon:'Heart'}]})).includes('<svg'));
});

test('a result line can explain which words were searched as well',()=>{
  for(const lang of languages){
    const ui=react(lang);
    assert.equal(ui.searchNote({also:[],partial:false}),null);
    assert.ok(ui.searchNote({also:['meeting'],partial:false}).includes('meeting'));
    assert.ok(ui.searchNote({also:[],partial:true}).length>10);
    assert.ok(words(ui.summary({count:2,noun:'prompts',note:ui.searchNote({also:['meeting','agenda'],partial:false})})).includes('meeting, agenda'));
  }
});

test('paging keeps previous and next apart from the page numbers for small screens',()=>{
  const steps=nodes(react().pager({page:4,pages:27,size:12,total:319})).filter(node=>node.type==='button'&&node.props.className.includes('ainow-page-step'));
  assert.equal(steps.length,2);
});

test('the page numbers are never more than a small phone can show',()=>{
  for(const pages of [2,5,6,7,8,30,273])for(let page=1;page<=pages;page++){
    const tree=react().pager({page,pages,size:12,total:pages*12}),shown=nodes(tree).filter(node=>node.type==='button'&&!node.props.className.includes('ainow-page-step')).map(node=>Number(words(node).replace(/\D/g,'')));
    assert.ok(shown.length<=5,`${page} of ${pages}: ${shown}`);
    assert.ok([1,page,pages].every(value=>shown.includes(value)),`${page} of ${pages}: ${shown}`);
  }
});

test('every library page has the same order of parts',()=>{
  const ui=text(),html=String(ui.library({title:'Prompts',intro:'Open one and adapt it.',search:ui.search({id:'q',label:'Search',value:''}),views:ui.views({value:'grid'}),summary:ui.summary({count:2,noun:'prompts'}),content:ui.grid({view:'list',items:[ui.card(card)]}),pager:ui.pager({page:1,pages:2,size:1,total:2})}));
  const order=['<h1','Open one and adapt it.','type="search"','ainow-view-controls','role="status"','<article','<nav'].map(part=>html.indexOf(part));
  assert.ok(order.every(index=>index>=0));assert.deepEqual(order,[...order].sort((a,b)=>a-b));
  assert.ok(html.includes('ainow-template-grid is-list'));
});

test('shared icons resolve to real shapes instead of the fallback',()=>{
  const {AINOWPlatform:P}=load();
  for(const name of ['Search','Copy','Heart','LayoutGrid','List','TableProperties','Settings2','ChevronLeft','ChevronRight','ArrowRight','GraduationCap','Briefcase','CodeXml','SearchX','Share2','BookA','X','Check','Printer'])assert.notEqual(P.icon(name),P.icon('Info'),name);
});

test('a number on an overview can say what it counts',()=>{
  const place=(lang,options)=>words(AINOWUi.create(element,lang).overview({title:'Education',places:[{href:'#/guide',icon:'BookOpen',title:'Guide',text:'How AI works.',count:19,...options}]}));
  assert.match(place('en',{unit:'chapters'}),/19 chapters/);assert.match(place('mk',{unit:'chapters'}),/19 поглавја/);assert.match(place('sq',{unit:'materials'}),/19 materiale/);assert.doesNotMatch(place('en',{}),/chapters/);
});

test('typed text in generated markup reaches the named handler',()=>{
  const listeners={},calls=[],field={dataset:{uiInput:'search'},value:'quiz'};
  AINOWUi.listen({addEventListener:(name,handler)=>listeners[name]=handler,contains:()=>true},{search:value=>calls.push(value)});
  listeners.input({target:{closest:()=>field}});assert.deepEqual(calls,['quiz']);
});

test('a sort choice is labelled, selected in markup and controlled in React',()=>{
  const options=[{id:'match',label:'Best match'},{id:'title',label:'Name A–Z'}],chosen=[];
  assert.ok(String(text().sort({value:'title',options})).includes('<option value="title" selected>'));
  const tree=react().sort({value:'title',options,onChange:value=>chosen.push(value)}),select=find(tree,node=>node.type==='select');
  assert.equal(select.props.value,'title');assert.ok(!nodes(tree).some(node=>node.type==='option'&&'selected' in node.props));
  select.props.onChange({target:{value:'match'}});assert.deepEqual(chosen,['match']);assert.ok(select.props['aria-label']);
});

function clipboard({write,legacy}={}){
  const log={written:[],selected:[],removed:0,focused:0},opener={focus:()=>log.focused++,isConnected:true};
  const document={currentScript:{src:'https://example.test/assets/platform.js'},activeElement:opener,body:{append(){}},execCommand:()=>{if(legacy==='throws')throw Error('Blocked');return legacy===true;},createElement:()=>{const field={value:'',className:'',setAttribute(){},select(){log.selected.push(field.value);},remove(){log.removed++;}};return field;}};
  const navigator=write===undefined?{}:{clipboard:{writeText:async value=>{if(write==='rejects')throw Error('Denied');log.written.push(value);}}};
  return {log,ui:load({document,navigator}).AINOWUi};
}
test('copying uses the clipboard and reports success',async()=>{
  const {log,ui}=clipboard({write:true});assert.equal(await ui.copyText('Draft'),true);
  assert.deepEqual(log.written,['Draft']);assert.deepEqual(log.selected,[]);
});
test('copying falls back when the browser refuses, then cleans up and returns focus',async()=>{
  for(const write of [undefined,'rejects']){
    const {log,ui}=clipboard({write,legacy:true});assert.equal(await ui.copyText('Draft'),true);
    assert.deepEqual(log.selected,['Draft']);assert.equal(log.removed,1);assert.equal(log.focused,1);
  }
});
test('a copy that cannot work reports failure instead of success',async()=>{
  for(const legacy of [false,'throws']){
    const {log,ui}=clipboard({write:'rejects',legacy});assert.equal(await ui.copyText('Draft'),false);
    assert.equal(log.removed,1);assert.equal(log.focused,1);
  }
});

test('the pressed button itself shows for a moment that the text was copied, and only when it was',async()=>{
  const timers=[],press=name=>{const button={name,marks:{},isConnected:true,focus(){},setAttribute:(key,value)=>{button.marks[key]=value;},removeAttribute:key=>{delete button.marks[key];},closest:selector=>selector==='button'?button:null};return button;};
  let works=true;
  const document={currentScript:{src:'https://example.test/assets/platform.js'},activeElement:null,body:{append(){}},execCommand:()=>false,createElement:()=>({style:{},setAttribute(){},select(){},remove(){}})};
  const sandbox=load({document,navigator:{clipboard:{writeText:async()=>{if(!works)throw Error('refused');}}},setTimeout:(run,time)=>{timers.push({run,time,on:true});return timers.length;},clearTimeout:id=>{if(timers[id-1])timers[id-1].on=false;}});
  const copy=press('Copy'),other=press('Copy the list'),run=()=>{const timer=timers.findLast(entry=>entry.on);timer.on=false;timer.run();};
  document.activeElement=copy;await sandbox.AINOWUi.copyText('Draft');assert.ok('data-done'in copy.marks);assert.equal(timers.at(-1).time,1500);
  await sandbox.AINOWUi.copyText('Draft');assert.equal(timers.filter(timer=>timer.on).length,1);
  document.activeElement=other;await sandbox.AINOWUi.copyText('List');assert.ok(!('data-done'in copy.marks)&&'data-done'in other.marks);run();assert.ok(!('data-done'in other.marks));
  works=false;document.activeElement=copy;assert.equal(await sandbox.AINOWUi.copyText('Draft'),false);assert.ok(!('data-done'in copy.marks));
  works=true;document.activeElement={closest:()=>null};assert.equal(await sandbox.AINOWUi.copyText('Draft'),true);
  assert.match(read('assets/design-system.css'),/button\[data-done\] svg\{[^}]*mask:/);
});

test('numbers follow the reader language even when the browser has no data for it',()=>{
  const sandbox=load();vm.runInContext("Number.prototype.toLocaleString=function(){return 'english '+this;}",sandbox);
  vm.runInContext(read('assets/platform-navigation.js'),sandbox);
  const {AINOWPlatform:P,AINOWUi:ui,AINOWNavigation:N}=sandbox;
  assert.deepEqual(languages.map(lang=>P.number(lang,1234567)),['1,234,567','1.234.567','1.234.567']);
  assert.deepEqual([0,7,319,1000].map(value=>P.number('mk',value)),['0','7','319','1.000']);
  assert.equal(ui.count('mk','prompts',1106),'1.106 промптови');assert.equal(ui.count('mk','blanks',21),'21 празно место');assert.equal(ui.count('mk','blanks',11),'11 празни места');
  assert.ok(N.render('biz','mk',{counts:{prompts:3270}}).includes('>3.270<'));
});
test('no page formats numbers with browser language data',()=>{
  for(const file of ['assets/platform-navigation.js','assets/ui.js','dev/app.js','dev/shell.js','edu/js/app.js','biz/src/index.js','biz/src/agents.js','biz/src/playbooks.js','biz/src/components.js'])assert.ok(!/toLocaleString\(/.test(read(file)),file);
});

test('a linked card tells the page before it opens and leaves new-tab clicks alone',()=>{
  const opened=[],tree=react().card({...card,onOpen:id=>opened.push(id)}),link=find(tree,node=>node.type==='a');
  assert.equal(link.props.href,card.href);
  link.props.onClick({button:0});link.props.onClick({button:0,ctrlKey:true});link.props.onClick({button:0,metaKey:true});link.props.onClick({button:1});
  assert.deepEqual(opened,[card.id]);
});

test('an excerpt stays on whole words, joins lines and starts with the task',()=>{
  assert.equal(AINOWUi.excerpt('Short\n\n text.'),'Short text.');
  const long=AINOWUi.excerpt('word '.repeat(90));assert.ok(long.length<=201);assert.ok(/word…$/.test(long));
  assert.equal(AINOWUi.excerpt('You are a tax adviser. An investor is selling a building and wants a plan for the money.'),'An investor is selling a building and wants a plan for the money.');
  assert.equal(AINOWUi.excerpt('You are a tax adviser. Go.'),'You are a tax adviser. Go.');
});

test('the prompt window names itself, shows details first and can be worked without a mouse',()=>{
  for(const lang of languages){
    const sandbox=loadReader(),ui=sandbox.AINOWUi.create(element,lang),calls=[];
    const note=name=>(...values)=>calls.push([name,...values.slice(0,2)]);
    const example=String(sandbox.AINOWUi.create(sandbox.AINOWUi.markup,lang).reader({title:'Reply',fields:sandbox.AINOWPromptText.fields('[what happened, for example a delay]'),values:{},body:'x'}));
    assert.match(example,/<label[^>]*for="prompt-variable-0"[^>]*>What happened<\/label><p id="prompt-variable-0-hint" class="ainow-field-hint">for example a delay<\/p>/);assert.match(example,/aria-describedby="prompt-variable-0-hint"/);assert.ok(!example.includes('placeholder="for example'));
    const fields=sandbox.AINOWPromptText.fields('Write to [client name] in a [friendly|formal] tone.');
    const tree=ui.reader({title:'Reply',category:'Sales',fields,values:{'[client name]':'Ana'},body:'<p>x</p>',save:true,saved:true,notes:true,share:true,tags:['email'],onClose:note('close'),onSave:note('save'),onNotes:note('notes'),onShare:note('share'),onField:note('field'),onEdit:note('edit'),onCopy:note('copy'),onApp:note('app'),onTag:note('tag')});
    const dialog=find(tree,node=>node.props?.role==='dialog');assert.equal(dialog.props['aria-modal'],'true');
    assert.equal(find(tree,node=>node.props?.id===dialog.props['aria-labelledby']).children[0],'Reply');
    const first=find(tree,node=>node.props?.id==='prompt-variable-0'),second=find(tree,node=>node.props?.id==='prompt-variable-1');
    assert.equal(first.type,'textarea');assert.equal(first.props.value,'Ana');assert.equal(second.type,'select');
    assert.ok(find(tree,node=>node.type==='label'&&node.props.htmlFor==='prompt-variable-0'));
    first.props.onChange({target:{value:'Ben'}});second.props.onChange({target:{value:'formal'}});
    for(const action of ['close','save','notes','share','edit','copy','app','tag'])find(tree,node=>node.props?.['data-ui-action']===action).props.onClick({});
    assert.deepEqual(calls.map(call=>call[0]),['field','field','close','save','notes','share','edit','copy','app','tag']);
    assert.deepEqual(calls[0],['field','[client name]','Ben']);
    for(const button of nodes(tree).filter(node=>node.type==='button'))assert.ok((button.props['aria-label']||words(button)).trim(),lang);
  }
});

test('an open prompt window does not give the page a second header and footer',()=>{
  const tree=loadReader().AINOWUi.create(element,'en').reader({id:1,title:'Weekly plan',prompt:'Write a plan.',onClose(){},onCopy(){}});
  assert.ok(find(tree,node=>node.props.className==='ainow-reader-header')&&find(tree,node=>node.props.className==='ainow-reader-footer'));
  assert.deepEqual(nodes(tree).filter(node=>['header','footer'].includes(node.type)),[]);
});

test('the prompt window can offer a visible choice that explains itself, and hides it while the text is edited',()=>{
  const sandbox=loadReader(),ui=sandbox.AINOWUi.create(element,'en'),chosen=[],choice={title:'What kind of answer?',note:'Starts with the result.',chosen:'b',options:[{id:'a',label:'Long'},{id:'b',label:'Short'}],onChoose:id=>chosen.push(id)};
  const tree=ui.reader({title:'Reply',body:'<p>x</p>',choice}),group=find(tree,node=>node.props?.role==='group'&&node.props['aria-labelledby']);
  assert.equal(words(find(tree,node=>node.props?.id===group.props['aria-labelledby'])),'What kind of answer?');
  const buttons=nodes(group).filter(node=>node.type==='button');assert.deepEqual(buttons.map(node=>[words(node).trim(),node.props['aria-pressed']]),[['Long',false],['Short',true]]);
  buttons[0].props.onClick({});assert.deepEqual(chosen,['a']);assert.equal(words(find(tree,node=>node.type==='p'&&words(node)==='Starts with the result.')),'Starts with the result.');
  for(const state of [{editing:true,draft:'x'},{canReset:true}])assert.equal(nodes(ui.reader({title:'Reply',body:'<p>x</p>',choice,...state})).filter(node=>node.props?.['data-ui-action']==='choose').length,0);
});

test('editing replaces the details and the formatted text with one labelled text box',()=>{
  const sandbox=loadReader(),ui=sandbox.AINOWUi.create(sandbox.AINOWUi.markup,'en');
  const html=String(ui.reader({title:'Reply',fields:sandbox.AINOWPromptText.fields('[name]'),editing:true,draft:'My <own> text',canReset:true,body:'<p>x</p>'}));
  assert.ok(/<textarea[^>]*aria-label="[^"]+"[^>]*>My &lt;own&gt; text<\/textarea>/.test(html));
  assert.ok(!html.includes('prompt-variable-0'));assert.ok(html.includes('data-ui-action="reset"'));
});

test('a person who changes a text is told that the change is not kept and how to keep it',()=>{
  const sandbox=loadReader();
  for(const lang of ['en','mk','sq']){
    const ui=sandbox.AINOWUi.create(sandbox.AINOWUi.markup,lang),said=sandbox.AINOWPromptText.ui(lang),show=state=>String(ui.reader({title:'Reply',body:'<p>x</p>',...state}));
    assert.ok(!show({}).includes(said.unsaved));assert.ok(!show({notes:true}).includes(said.unsavedNotes));
    for(const state of [{editing:true,draft:'x',canReset:true},{canReset:true}]){
      assert.ok(show(state).includes('<p class="ainow-reader-note">'+said.unsaved+'</p>'),lang);assert.ok(show({...state,notes:true}).includes('<p class="ainow-reader-note">'+said.unsavedNotes+'</p>'),lang);
    }
    assert.ok(said.unsavedNotes.includes(sandbox.AINOWUi.text(lang,'addNotes')),lang);
  }
});

test('an overview has one title, one main action and a counted link to every place',()=>{
  const html=String(text('en').overview({title:'Business',intro:'Find a template.',actions:[{href:'#/prompts',label:'Open prompts'},{href:'help.html',label:'How it works'}],places:[{href:'#/prompts',icon:'MessageSquare',title:'Prompts',text:'Ready texts.',count:3270},{href:'agents.html',icon:'Cpu',title:'Agents',text:'Roles.'}],startTitle:'Start with a task',starts:[{href:'#/a',title:'Write an email'}]}));
  assert.equal(html.match(/<h1/g).length,1);assert.ok(html.includes('3,270'));
  assert.equal(html.match(/class="ainow-button"/g).length,1);assert.ok(html.includes('class="ainow-button is-secondary"'));
  assert.ok(html.includes('Start with a task'));assert.ok(html.includes('href="agents.html"'));
});

test('one button part draws actions and links and says when a link opens a new tab',()=>{
  const calls=[],next=react().button({id:'next',value:'2',label:'Next question',onSelect:value=>calls.push(value)});
  assert.equal(next.type,'button');assert.equal(next.props.type,'button');assert.equal(next.props.className,'ainow-button');
  next.props.onClick({});assert.deepEqual(calls,['2']);
  const hidden={en:'opens in a new tab',mk:'се отвора во нова картичка',sq:'hapet në një skedë të re'};
  for(const lang of languages){
    const html=String(text(lang).button({label:'Duck.ai',href:'https://duck.ai',external:true,kind:'secondary'}));
    assert.ok(/^<a class="ainow-button is-secondary" href="https:\/\/duck\.ai" target="_blank" rel="noopener">/.test(html));assert.ok(html.includes(hidden[lang]));
  }
  assert.ok(!String(text().button({label:'Settings',href:'settings.html'})).includes('_blank'));
});

test('progress tells the place in words and as a bar',()=>{
  const said={en:'Question 2 of 5',mk:'Прашање 2 од 5',sq:'Pyetja 2 nga 5'};
  for(const lang of languages){
    const tree=react(lang).progress({step:2,total:5}),bar=find(tree,node=>node.type==='progress');
    assert.equal(words(tree).trim(),said[lang]);assert.equal(bar.props.max,5);assert.equal(bar.props.value,2);
  }
});

test('answers are pressed buttons and only the chosen one is marked',()=>{
  const chosen=[],tree=react().choices({label:'Pick one',options:[{id:'a',label:'First'},{id:'b',label:'Second',hint:'More'}],chosen:'b',onChoose:(...values)=>chosen.push(values)});
  assert.equal(tree.props.role,'group');assert.equal(tree.props['aria-label'],'Pick one');
  const buttons=nodes(tree).filter(node=>node.type==='button');
  assert.deepEqual(buttons.map(node=>node.props['aria-pressed']),[false,true]);assert.ok(words(buttons[1]).includes('More'));
  buttons[0].props.onClick({});assert.deepEqual(chosen,[['a']]);
  const many=react().choices({label:'Preferences',multiple:true,compact:true,options:[{id:'a',label:'A'},{id:'b',label:'B'}],chosen:['a','b']});
  assert.deepEqual(nodes(many).filter(node=>node.type==='button').map(node=>node.props['aria-pressed']),[true,true]);
});

test('a checked answer says right or wrong in words, not only in colour',()=>{
  const said={en:['Not correct','Correct answer','Correct'],mk:['Неточно','Точен одговор','Точно'],sq:['E pasaktë','Përgjigjja e saktë','E saktë']};
  for(const lang of languages){
    const options=[{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'}];
    const wrong=nodes(react(lang).choices({label:'x',options,chosen:'a',answer:'b',locked:true})).filter(node=>node.type==='button');
    assert.ok(words(wrong[0]).includes(said[lang][0]));assert.ok(words(wrong[1]).includes(said[lang][1]));assert.equal(words(wrong[2]).trim(),'Third');
    assert.ok(wrong.every(node=>node.props['aria-disabled']===true&&!node.props.onClick));
    const right=nodes(react(lang).choices({label:'x',options,chosen:'b',answer:'b'})).filter(node=>node.type==='button');
    assert.ok(words(right[1]).includes(said[lang][2]));assert.ok(!words(right[0]).includes(said[lang][0]));
  }
});

test('a question keeps its order: progress, question, answers, feedback, next step',()=>{
  const ui=text(),html=String(ui.question({title:'What is a token?',progress:{step:1,total:3},body:ui.choices({label:'What is a token?',options:[{id:'a',label:'A piece of text'}]}),feedback:'Yes.',actions:[{id:'next',label:'Next question'}]}));
  const order=['<progress','<h2','ainow-choice','role="status"','Next question'].map(part=>html.indexOf(part));
  assert.ok(order.every(index=>index>=0));assert.deepEqual(order,[...order].sort((a,b)=>a-b));
  assert.ok(/aria-labelledby="([^"]+)"/.test(html)&&html.includes('id="'+/aria-labelledby="([^"]+)"/.exec(html)[1]+'"'));
});

test('a sheet of live text has a name, keeps its formatted text and one main action',()=>{
  const html=String(text().paper({title:'Your instructions',body:'<p>Write to <mark>Ana</mark></p>',actions:[{id:'copy',label:'Copy',icon:'Copy'},{id:'save',label:'Save',kind:'secondary'}],note:'AINOW does not run AI.'}));
  assert.ok(html.includes('<p>Write to <mark>Ana</mark></p>'));assert.ok(html.includes('AINOW does not run AI.'));
  assert.equal(html.match(/class="ainow-button"/g).length,1);assert.ok(/tabindex="0"[^>]*role="group"|role="group"[^>]*tabindex="0"/.test(html));
});

const guide={sections:[{id:'basics',title:'Foundations',text:'Start here.',chapters:[{href:'?chapter=ai',title:'What is AI',note:'2 topics',topics:[{href:'?chapter=ai&topic=a',title:'A short definition',done:true},{href:'?chapter=ai&topic=b',title:'Where it helps'}]}]}]};
test('the contents of a guide show every chapter and topic as a plain link with nothing to unfold',()=>{
  for(const lang of languages){
    const html=String(text(lang).contents(guide));
    assert.equal((html.match(/<a /g)||[]).length,3);assert.ok(html.includes('<h2'));assert.ok(html.includes('<h3'));
    assert.ok(!/<details|<summary|aria-expanded|\shidden(?=[\s>=])/.test(html));
    assert.ok(html.includes({en:'Read',mk:'Прочитано',sq:'E lexuar'}[lang]));
  }
});

test('a reading page has one title, a way back and named pages before and after',()=>{
  const ui=text('en'),html=String(ui.article({back:{href:'?view=guide',label:'Guide'},title:'Where it helps',meta:'What is AI',html:'<p>Text</p>',aside:ui.toc({title:'In this chapter',items:[{href:'#a',label:'A short definition'},{href:'#b',label:'Where it helps',active:true}]}),previous:{href:'#a',title:'A short definition'},next:{href:'#c',title:'Limits'}}));
  assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(html.includes('<p>Text</p>'));
  assert.ok(html.indexOf('?view=guide')<html.indexOf('<h1'));
  for(const part of ['Previous','A short definition','Next','Limits','aria-label="Continue reading"','aria-label="In this chapter"'])assert.ok(html.includes(part),part);
  assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
  assert.ok(!String(ui.article({title:'Only page',html:'<p>x</p>'})).includes('<nav'));
});
test('the contents of a long chapter stand before its text, a list of other pages stands after it',()=>{
  const ui=text('en'),list=ui.toc({title:'In this chapter',items:[{href:'#a',label:'A'}]}),at=(html,part)=>{const place=html.indexOf(part);assert.ok(place>=0,part);return place;};
  const long=String(ui.article({title:'Long',html:'<p>Body</p>',contents:list})),short=String(ui.article({title:'Short',html:'<p>Body</p>',aside:list}));
  assert.ok(at(long,'</header>')<at(long,'ainow-toc')&&at(long,'ainow-toc')<at(long,'<p>Body</p>'));
  assert.ok(at(short,'<p>Body</p>')<at(short,'ainow-toc'));
  for(const html of [long,short])assert.ok(html.startsWith('<div class="ainow-article has-aside"><article>')&&html.endsWith('</article></div>'),html);
});

test('open rows pair a name with its explanation and mark a name in another language',()=>{
  const html=String(text('mk').rows({items:[{id:'term-token',title:'Токен',sub:'Token',subLang:'en',text:'Мал дел од текст.'},{title:'Прашање',text:['Прв дел.','Втор дел.']}]}));
  assert.ok(html.startsWith('<dl'));assert.equal((html.match(/<dt/g)||[]).length,2);assert.equal((html.match(/<dd/g)||[]).length,2);
  assert.ok(html.includes('id="term-token"'));assert.ok(html.includes('lang="en"'));assert.equal((html.match(/<p>/g)||[]).length,3);
});

test('a letter row jumps to a letter',()=>{
  const chosen=[],tree=react('sq').letters({items:['A','Ç'],onChoose:letter=>chosen.push(letter)});
  assert.equal(tree.type,'nav');assert.ok(tree.props['aria-label']);
  nodes(tree).filter(node=>node.type==='button')[1].props.onClick({});assert.deepEqual(chosen,['Ç']);
});

test('the steps of a form show every name, mark the current one and say which were opened',()=>{
  const names=['First','Second','Third'];
  for(const lang of languages){
    const label=key=>AINOWUi.text(lang,key),tree=react(lang).stepper({names,current:1,seen:new Set([0,1])}),buttons=nodes(tree).filter(node=>node.type==='button');
    assert.equal(tree.type,'nav');assert.equal(tree.props['aria-label'],label('steps'));
    assert.deepEqual(buttons.map(node=>node.props['aria-current']),[undefined,'step',undefined]);
    assert.deepEqual(nodes(tree).filter(node=>node.type==='strong').map(words),names);
    for(const [index,key] of ['stepSeen','stepCurrent','stepOpen'].entries()){assert.ok(label(key)&&label(key)!==key,lang+' '+key);assert.ok(words(buttons[index]).includes(label(key)),lang+' '+key);}
  }
});

test('the steps of a form move with a click and the arrow keys and stop at both ends',()=>{
  const gone=[],press=(current,index,key)=>{let stopped=0;nodes(react().stepper({names:['A','B','C'],current,seen:new Set(),onGo:(...args)=>gone.push(args)})).filter(node=>node.type==='button')[index].props.onKeyDown({key,preventDefault(){stopped++;}});return stopped;};
  nodes(react().stepper({names:['A','B','C'],current:0,seen:new Set(),onGo:(...args)=>gone.push(args)})).filter(node=>node.type==='button')[2].props.onClick({type:'click'});
  assert.deepEqual([press(1,1,'ArrowRight'),press(1,1,'ArrowLeft'),press(1,1,'Home'),press(1,1,'End')],[1,1,1,1]);
  assert.deepEqual(gone,[[2],[2],[0],[0],[2]]);
  assert.deepEqual([press(2,2,'ArrowRight'),press(0,0,'ArrowLeft'),press(1,1,'Tab'),press(1,1,'a')],[0,0,0,0]);assert.equal(gone.length,5);
});

test('segments mark exactly one place and work as links or buttons',()=>{
  const links=react().segments({label:'Resources',value:'tests',items:[{id:'tests',label:'Tests',href:'?widget=tests'},{id:'homework',label:'Homework',href:'?widget=homework'}]});
  assert.equal(links.type,'nav');assert.deepEqual(nodes(links).filter(node=>node.type==='a').map(node=>node.props['aria-current']),['page',undefined]);
  const chosen=[],buttons=react().segments({label:'Model',value:'b',items:[{id:'a',label:'A'},{id:'b',label:'B'}],onChoose:id=>chosen.push(id)});
  assert.equal(buttons.props.role,'group');const list=nodes(buttons).filter(node=>node.type==='button');
  assert.deepEqual(list.map(node=>node.props['aria-pressed']),[false,true]);list[0].props.onClick({});assert.deepEqual(chosen,['a']);
});

test('a form field ties its label, hint and problem to the control and reports what is typed',()=>{
  const typed=[],tree=react().input({id:'school',label:'School name',hint:'Shown at the top.',error:'Write a name.',value:'',onChange:(value,name)=>typed.push([value,name])});
  const label=find(tree,node=>node.type==='label'),field=find(tree,node=>node.type==='input');
  assert.equal(label.props.htmlFor,'school');assert.equal(field.props.id,'school');assert.equal(field.props['aria-invalid'],true);
  for(const id of field.props['aria-describedby'].split(' '))assert.ok(find(tree,node=>node.props?.id===id),id);
  field.props.onChange({target:{value:'Goce'}});assert.deepEqual(typed,[['Goce','school']]);
  assert.ok(/<textarea[^>]*>My &lt;text&gt;<\/textarea>/.test(String(text().input({id:'note',label:'Note',rows:3,value:'My <text>'}))));
  const select=String(text().input({id:'level',label:'Level',value:'b',options:[{id:'a',label:'A'},{id:'b',label:'B'}]}));
  assert.ok(select.includes('<option value="b" selected>'));
});

test('a list of choices to tick uses real checkboxes with their labels',()=>{
  const changed=[],tree=react().checks({label:'Questions',items:[{id:'q1',label:'What is AI?',note:'Easy',checked:true},{id:'q2',label:'What is a token?'}],onToggle:(id,checked)=>changed.push([id,checked])});
  assert.equal(tree.type,'fieldset');assert.ok(words(find(tree,node=>node.type==='legend')).includes('Questions'));
  const boxes=nodes(tree).filter(node=>node.type==='input');assert.deepEqual(boxes.map(node=>[node.props.type,node.props.checked]),[['checkbox',true],['checkbox',false]]);
  boxes[1].props.onChange({target:{checked:true}});assert.deepEqual(changed,[['q2',true]]);
});

test('facts, steps and messages are plain lists that can be read in order',()=>{
  const ui=text(),facts=String(ui.facts({items:[{label:'Licence',value:'MIT'},null,{label:'Source',value:'example.org',href:'https://example.org'}]}));
  assert.ok(facts.startsWith('<dl'));assert.equal((facts.match(/<dt/g)||[]).length,2);assert.ok(facts.includes('rel="noopener"'));
  const steps=String(ui.steps({items:[{title:'Open Prompts',text:'Use the side menu.'},{title:'Copy it',link:{href:'biz/index.html',label:'Open Business'}}]}));
  assert.ok(steps.startsWith('<ol'));assert.equal((steps.match(/<li/g)||[]).length,2);assert.ok(steps.includes('href="biz/index.html"'));
  assert.ok(String(ui.notice({title:'Not saved',text:'The browser refused.',tone:'problem'})).includes('role="alert"'));
  assert.ok(!String(ui.notice({text:'Saved in this browser.'})).includes('role='));
});

test('a card that leads outside the app opens a new tab and says so',()=>{
  const html=String(text('en').card({id:'duck',title:'Duck.ai',href:'https://duck.ai',external:true,text:'Chat.',facts:['Free']}));
  assert.ok(/<a href="https:\/\/duck\.ai" target="_blank" rel="noopener">/.test(html));assert.ok(html.includes('opens in a new tab'));
  assert.ok(!String(text().card(card)).includes('_blank'));
});

test('a side list of links marks the open page',()=>{
  const html=String(text().linkGroup({title:'Resources',items:[{href:'?widget=tests',label:'Tests',active:true,count:200},{href:'?widget=homework',label:'Homework'}]}));
  assert.ok(html.includes('aria-label="Resources"'));assert.equal((html.match(/aria-current="page"/g)||[]).length,1);assert.ok(html.includes('200'));
});

function room(){
  const sandbox=load(),handlers=[],control=name=>({name,offsetParent:{},isConnected:true,focus(){sandbox.document.activeElement=this;}});
  const opener=control('opener');
  Object.assign(sandbox.document,{body:{style:{overflow:'auto'}},activeElement:opener,addEventListener:(type,run)=>handlers.push(run),removeEventListener:(type,run)=>handlers.splice(handlers.indexOf(run),1)});
  const panel=(...names)=>{const controls=names.map(control);return {controls,isConnected:true,focus(){sandbox.document.activeElement=this;},contains:node=>node?.outside?false:controls.includes(node)||node?.inside===true,querySelector:()=>null,querySelectorAll:()=>controls};};
  const press=(key,shiftKey=false)=>{const event={key,shiftKey,prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;}};for(const run of [...handlers])if(!event.stopped)run(event);return event;};
  return {sandbox,opener,panel,press,handlers,active:()=>sandbox.document.activeElement,hold:sandbox.AINOWUi.hold,body:sandbox.document.body};
}

test('an open window keeps the keyboard inside and gives focus and scrolling back when it closes',()=>{
  const r=room(),panel=r.panel('first','middle','last'),release=r.hold(panel,()=>{});
  assert.equal(r.body.style.overflow,'hidden');assert.equal(r.active().name,'first');
  assert.ok(r.press('Tab',true).prevented);assert.equal(r.active().name,'last');
  assert.ok(r.press('Tab').prevented);assert.equal(r.active().name,'first');
  assert.ok(!r.press('Tab').prevented);
  r.sandbox.document.activeElement={inside:true};assert.ok(r.press('Tab',true).prevented);assert.equal(r.active().name,'last');
  r.sandbox.document.activeElement={outside:true};assert.ok(r.press('Tab').prevented);assert.equal(r.active().name,'first');
  release();assert.equal(r.active(),r.opener);assert.equal(r.body.style.overflow,'auto');assert.equal(r.handlers.length,0);
});

test('the page behind an open window keeps its place when its scroll bar goes away',()=>{
  const r=room();r.body.style.paddingRight='4px';r.sandbox.innerWidth=1440;r.sandbox.document.documentElement={clientWidth:1424};
  const below=r.hold(r.panel('a'),()=>{});assert.equal(r.body.style.paddingRight,'16px');
  r.sandbox.document.documentElement.clientWidth=1440;const above=r.hold(r.panel('b'),()=>{});assert.equal(r.body.style.paddingRight,'16px');
  above();assert.equal(r.body.style.paddingRight,'16px');below();assert.equal(r.body.style.paddingRight,'4px');
});

test('the keyboard passes over what only the arrow keys reach',()=>{
  const r=room(),panel=r.panel('field','close','result'),release=r.hold(panel,()=>{});
  panel.controls[2].tabIndex=-1;r.sandbox.document.activeElement=panel.controls[1];
  assert.ok(r.press('Tab').prevented);assert.equal(r.active().name,'field');release();
});

test('Escape closes only the window on top',()=>{
  const r=room(),closed=[],below=r.hold(r.panel('a'),()=>closed.push('below')),above=r.hold(r.panel('b'),()=>closed.push('above'));
  assert.ok(r.press('Escape').prevented);assert.deepEqual(closed,['above']);
  above();r.press('Escape');assert.deepEqual(closed,['above','below']);below();assert.equal(r.active(),r.opener);
});

test('an open choice menu gets the keys first, so Escape closes the menu and not the window around it',()=>{
  const r=room(),closed=[],panel=r.panel('first','last'),release=r.hold(panel,()=>closed.push('window'));
  r.sandbox.document.activeElement={inside:true,localName:'option'};
  for(const key of ['Escape','Tab']){const event=r.press(key);assert.ok(!event.prevented&&!event.stopped,key);}
  assert.deepEqual(closed,[]);
  r.sandbox.document.activeElement=panel.controls[0];r.press('Escape');assert.deepEqual(closed,['window']);release();
});

test('a window without controls still takes the focus',()=>{
  const r=room(),panel=r.panel(),release=r.hold(panel,()=>{});
  assert.equal(r.active(),panel);assert.ok(r.press('Tab').prevented);assert.equal(r.active(),panel);release();
});

test('a window whose button is gone leads back to the heading of the page',()=>{
  const r=room(),heading={focus(){r.sandbox.document.activeElement=this;}};r.sandbox.document.querySelectorAll=selector=>selector==='main h1'?[heading]:[];
  const panel=r.panel('a'),below=r.hold(panel,()=>{}),above=r.hold(r.panel('b'),()=>{});
  panel.controls[0].isConnected=false;above();assert.notEqual(r.active(),heading);
  r.opener.isConnected=false;below();assert.equal(r.active(),heading);
});

test('a browser that does not focus a pressed button still gives the focus back to it',()=>{
  const clicks=[],sandbox=load({addEventListener:(type,run)=>{if(type==='click')clicks.push(run);},removeEventListener(){}});
  const button={name:'open',isConnected:true,localName:'button',closest(){return this;},focus(){sandbox.document.activeElement=this;}},body={style:{overflow:''}},inside={offsetParent:{},focus(){sandbox.document.activeElement=this;}};
  Object.assign(sandbox.document,{body,activeElement:body,addEventListener(){},removeEventListener(){}});
  for(const run of clicks)run({target:button});
  const release=sandbox.AINOWUi.hold({isConnected:true,contains:()=>true,querySelector:()=>null,querySelectorAll:()=>[inside],focus(){}},()=>{});
  assert.equal(sandbox.document.activeElement,inside);release();assert.equal(sandbox.document.activeElement,button);
});

test('no shared component source carries comments',()=>{
  const source=read('assets/ui.js');
  assert.ok(!/\/\*|^\s*\/\//m.test(source));
});

function pointing(){
  const listeners={},timers=new Map(),shown=[];
  let clock=10000,next=1;
  const box=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
  const document={currentScript:{src:'https://example.test/assets/platform.js'},documentElement:{clientWidth:1000},body:{append:node=>shown.push(node)},
    addEventListener:(type,run)=>{(listeners[type]??=[]).push(run);},
    createElement:()=>{const node={style:{},attributes:{},setAttribute(name,value){this.attributes[name]=value;},remove(){shown.splice(shown.indexOf(node),1);},contains:target=>target===node,getBoundingClientRect:()=>box(0,0,120,30)};return node;}};
  const sandbox=load({document,Date:{now:()=>clock},setTimeout:(run,wait=0)=>{timers.set(next,{run,at:clock+wait});return next++;},clearTimeout:id=>timers.delete(id),addEventListener:(type,run)=>{(listeners[type]??=[]).push(run);}});
  const button=(title,{text='',label,place=[400,300,44,44],expanded}={})=>{
    const node={isConnected:true,innerText:text,attributes:{title,...(label===undefined?{'aria-label':title}:label?{'aria-label':label}:{}),...(expanded?{'aria-expanded':'true'}:{})},
      getAttribute:name=>node.attributes[name]??null,hasAttribute:name=>name in node.attributes,setAttribute:(name,value)=>{node.attributes[name]=value;},removeAttribute:name=>{delete node.attributes[name];},
      contains:target=>target===node||target===node.inner,closest:selector=>/\[title\]/.test(selector)&&'title'in node.attributes?node:null,getBoundingClientRect:()=>box(...place)};
    node.inner={closest:selector=>node.closest(selector)};
    return node;
  };
  const elsewhere={closest:()=>null};
  const send=(type,event={})=>{for(const run of listeners[type]||[])run({type,pointerType:'mouse',relatedTarget:elsewhere,...event});};
  const wait=time=>{const until=clock+time;for(;;){const due=[...timers].filter(([,timer])=>timer.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);clock=Math.max(clock,due[1].at);due[1].run();}clock=until;};
  return {sandbox,button,elsewhere,send,wait,over:(target,more)=>send('pointerover',{target,...more}),names:()=>shown.map(node=>node.textContent),shown};
}

test('an icon button says its name after a short rest of the mouse, its neighbour at once',()=>{
  const page=pointing(),copy=page.button('Copy'),save=page.button('Save');
  page.over(copy.inner);page.wait(200);assert.deepEqual(page.names(),[]);page.wait(400);assert.deepEqual(page.names(),['Copy']);
  page.over(save);page.wait(0);assert.deepEqual(page.names(),['Save']);
  page.over(page.elsewhere);page.wait(150);assert.deepEqual(page.names(),[]);
  page.wait(100);page.over(copy);page.wait(0);assert.deepEqual(page.names(),['Copy']);
  page.over(page.elsewhere);page.wait(2000);page.over(save);page.wait(100);assert.deepEqual(page.names(),[]);
});

test('crossing a row of buttons quickly shows nothing',()=>{
  const page=pointing(),row=['Copy','Save','Share'].map(name=>page.button(name));
  for(const button of row){page.over(button);page.wait(60);}
  page.over(page.elsewhere);page.wait(1000);assert.deepEqual(page.names(),[]);
  assert.deepEqual(row.map(button=>button.attributes.title),['Copy','Save','Share']);
});

test('the label of the browser is taken away while ours is there and given back afterwards',()=>{
  const page=pointing(),copy=page.button('Copy'),bare=page.button('Print',{label:null});
  page.over(copy);assert.ok(!copy.hasAttribute('title'));page.wait(600);page.over(page.elsewhere);page.wait(150);assert.equal(copy.attributes.title,'Copy');
  page.over(bare);page.wait(600);assert.equal(bare.attributes['aria-label'],'Print');assert.equal(page.shown[0].attributes['aria-hidden'],'true');
  bare.setAttribute('title','Printed');page.over(page.elsewhere);page.wait(150);assert.equal(bare.attributes.title,'Printed');
});

test('the mouse can rest on the name, and Escape, a press or scrolling take it away',()=>{
  const page=pointing(),copy=page.button('Copy'),open=()=>{page.wait(3000);page.over(copy);page.wait(600);assert.deepEqual(page.names(),['Copy']);},leave=()=>{page.over(page.elsewhere);page.wait(200);};
  open();page.over(page.elsewhere);page.wait(50);page.over(page.shown[0]);page.wait(1000);assert.deepEqual(page.names(),['Copy']);leave();assert.deepEqual(page.names(),[]);
  open();page.send('keydown',{key:'Escape'});assert.deepEqual(page.names(),[]);leave();
  open();page.send('pointerdown',{target:copy});assert.deepEqual(page.names(),[]);page.over(copy.inner);page.wait(2000);assert.deepEqual(page.names(),[]);assert.ok(!copy.hasAttribute('title'));leave();assert.equal(copy.attributes.title,'Copy');
  open();page.send('scroll');assert.deepEqual(page.names(),[]);leave();
  open();page.send('pointerout',{target:copy,relatedTarget:null});page.wait(200);assert.deepEqual(page.names(),[]);
  open();page.send('blur');assert.deepEqual(page.names(),[]);
});

test('the Tab key shows the name at once, a press or a closing window does not',()=>{
  const page=pointing(),copy=page.button('Copy');
  page.send('focusin',{target:copy});page.wait(1000);assert.deepEqual(page.names(),[]);
  page.send('keydown',{key:'Tab'});page.send('focusin',{target:copy});page.wait(0);assert.deepEqual(page.names(),['Copy']);
  page.send('focusout',{target:copy});assert.deepEqual(page.names(),[]);assert.equal(copy.attributes.title,'Copy');
  page.send('pointerdown',{target:copy});page.send('focusin',{target:copy});page.wait(1000);assert.deepEqual(page.names(),[]);
  page.send('keydown',{key:'Tab'});page.send('keydown',{key:'Escape'});page.send('focusin',{target:copy});page.wait(1000);assert.deepEqual(page.names(),[]);
});

test('touch, a name that is already on the button and an open menu get no extra label',()=>{
  const page=pointing();
  page.over(page.button('Copy'),{pointerType:'touch'});page.wait(1000);
  for(const button of [page.button('Workspaces',{text:'Workspaces'}),page.button('Language',{text:'EN',expanded:true})]){page.over(button);page.wait(1000);page.over(page.elsewhere);page.wait(1000);}
  assert.deepEqual(page.names(),[]);
  page.over(page.button('Language',{text:'EN'}));page.wait(1000);assert.deepEqual(page.names(),['Language']);
});

test('the name stands above the button, below it when there is no room, and always inside the window',()=>{
  const at=place=>{const page=pointing();page.over(page.button('Copy',{place}));page.wait(1000);const {left,top}=page.shown[0].style;return [left,top];};
  assert.deepEqual(at([400,300,44,44]),['362px','262px']);
  assert.deepEqual(at([400,10,44,44]),['362px','62px']);
  assert.deepEqual(at([2,300,44,44]),['8px','262px']);assert.deepEqual(at([950,300,44,44]),['872px','262px']);
});

test('after a filter is taken away the keyboard goes on from the heading of the page',()=>{
  const order=[],heading={focus:options=>order.push(['heading',options.preventScroll])};
  const document={currentScript:{src:'https://example.test/assets/platform.js'},querySelectorAll:selector=>selector==='main h1'?[heading]:[]};
  const {AINOWUi:own}=load({document}),ui=own.create(element),press=(tree,action)=>find(tree,node=>node.props?.['data-ui-action']===action).props.onClick({});
  const line=ui.summary({count:3,total:9,noun:'prompts',filters:[{id:'tag',label:'Email'}],onRemove:id=>order.push(['remove',id]),onClear:()=>order.push(['clear'])});
  press(line,'remove');press(line,'clear');press(ui.empty({title:'Nothing',text:'Try again',action:'Clear',onAction:()=>order.push(['empty'])}),'clear');
  assert.deepEqual(order,[['remove','tag'],['heading',true],['clear'],['heading',true],['empty'],['heading',true]]);assert.equal(heading.tabIndex,-1);
  const html=String(own.create(own.markup).summary({count:3,total:9,noun:'prompts',filters:[{id:'tag',label:'Email'}]}));
  assert.ok(!html.includes('onclick'));
});

test('a text in another language than the page says so, wherever it is shown',()=>{
  const {AINOWUi:own}=loadReader(),ui=own.create(own.markup,'mk');
  const shown=String(ui.card({...card,textLang:'en'}));
  assert.ok(shown.includes('<a href="#/prompt/finance/fin-1" lang="en">'));assert.ok(shown.includes('<p class="ainow-template-preview" lang="en">'));
  const sheet=String(ui.paper({title:'Текст',body:'<p>Plan</p>',textLang:'en'}));
  assert.ok(/<div class="ainow-paper-sheet ainow-prompt-content" lang="en"/.test(sheet));assert.ok(!/<h2[^>]*lang=/.test(sheet));
  const base={title:'Cash plan',body:'<p>Plan</p>',fields:[],values:{},tags:['cash']};
  for(const editing of [false,true]){
    const open=String(ui.reader({...base,editing,draft:'Plan',textLang:'en'}));
    assert.ok(/<h2[^>]*lang="en"[^>]*>Cash plan/.test(open));assert.ok(/<div class="ainow-prompt-(?:content|editor)" lang="en">/.test(open));
  }
  for(const html of [String(ui.card(card)),String(ui.paper({title:'Текст',body:''})),String(ui.reader(base)),String(ui.card({...card,textLang:'mk'})),String(ui.reader({...base,textLang:'mk'}))])assert.ok(!html.includes(' lang='),html.slice(0,200));
});

test('a sheet turns into a text field with a name when the text can be changed',()=>{
  const typed=[],ref={},tree=react().paper({title:'Your text',body:'',editor:{label:'Edit your copy',value:'Draft',inputRef:ref,onChange:value=>typed.push(value)}});
  const field=find(tree,node=>node.type==='textarea');
  assert.equal(field.props['aria-label'],'Edit your copy');assert.equal(field.props.value,'Draft');assert.equal(field.props.ref,ref);
  field.props.onChange({target:{value:'New'}});assert.deepEqual(typed,['New']);
  assert.ok(!find(tree,node=>/ainow-paper-sheet/.test(node.props?.className||'')));
  assert.ok(String(text().paper({title:'Your text',body:'',editor:{label:'Edit',value:'a < b'}})).includes('<textarea aria-label="Edit" data-ui-input="text">a &lt; b</textarea>'));
});
