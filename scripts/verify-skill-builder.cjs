const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {open,all,words,read}=require('./page-model.cjs');
const core=require('../dev/skill-core.js'),state=require('../dev/core.js');
const languages=['en','mk','sq'],limits={name:64,description:1024,lines:500};
const plain=value=>JSON.parse(JSON.stringify(value));

function unzip(file,raw=false){
  const bytes=Buffer.from(file),end=bytes.length-22,parts={};
  assert.equal(bytes.readUInt32LE(end),0x06054b50);
  let place=bytes.readUInt32LE(end+16);
  for(let index=0;index<bytes.readUInt16LE(end+10);index++){
    const size=bytes.readUInt32LE(place+20),length=bytes.readUInt16LE(place+28),local=bytes.readUInt32LE(place+42),name=bytes.toString('utf8',place+46,place+46+length),start=local+30+bytes.readUInt16LE(local+26)+bytes.readUInt16LE(local+28);
    parts[name]=raw?bytes.subarray(start,start+size):bytes.toString('utf8',start,start+size);place+=46+length;
  }
  return parts;
}
function frontMatter(text){
  const [,head,body]=/^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text),fields=Object.fromEntries(head.split('\n').map(line=>[line.slice(0,line.indexOf(':')),line.slice(line.indexOf(':')+2)]));
  return {fields:{...fields,description:JSON.parse(fields.description)},body};
}

test('a name in any of the three languages becomes a folder name that every app accepts',()=>{
  const wanted={'Meeting notes':'meeting-notes','Белешки од состанок':'beleshki-od-sostanok','Ѓорѓи, Ќе џагор — љубов':'gjorgji-kje-djagor-ljubov','Përgjigje për klientin':'pergjigje-per-klientin','  --Çelës__(2)-- ':'celes-2','Žaba i šuma':'zaba-i-suma','日本':''};
  for(const [title,name]of Object.entries(wanted))assert.equal(core.folder(title),name,title);
  const long=core.folder('word '.repeat(40));assert.ok(long.length<=limits.name);assert.match(long,/^word(-word)*$/);
  assert.match(core.folder('a'.repeat(200)),/^a{64}$/);
});

for(const lang of languages)test('every example is a finished skill that keeps the official rules: '+lang,()=>{
  assert.equal(core.examples.length,4);
  for(const example of core.examples){
    const skill=core.example(example,lang),text=core.file(skill,lang),{fields,body}=frontMatter(text);
    assert.deepEqual(core.problems(skill),[],example);
    assert.deepEqual(Object.keys(fields),['name','description']);
    assert.match(fields.name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.ok(fields.name.length<=limits.name);
    assert.ok(fields.description.length<=limits.description&&!/[<>\n]/.test(fields.description));
    assert.ok(text.split('\n').length<limits.lines);
    assert.ok(body.startsWith('\n# '+skill.title+'\n'));
    assert.equal((body.match(/^\d+\. /gm)||[]).length,skill.steps.split('\n').length);
    assert.ok(!/undefined|\[object/.test(text));
    if(lang==='mk')assert.doesNotMatch(text.replace(/commits|Markdown|---|name:.*|description:/g,''),/[a-z]{2}/i,example);
  }
});

test('odd input never breaks the first lines of the file',()=>{
  const skill={...core.example('meeting','en'),title:'My: "best" skill',does:'Says "yes": \\ always\n# not a heading',when:'<b>Use it</b> when - needed'};
  const {fields}=frontMatter(core.file(skill,'en'));
  assert.equal(fields.name,'my-best-skill');
  assert.equal(fields.description,'Says "yes": \\ always # not a heading. bUse it/b when - needed.');
});

test('numbers and marks that people type themselves are not doubled',()=>{
  const {body}=frontMatter(core.file({...core.empty(),title:'A',does:'B',when:'C',steps:'1. First\n\n2) Second\n- Third\n • Fourth',rules:'* One\n- Two',wishes:[]},'en'));
  assert.ok(body.includes('1. First\n2. Second\n3. Third\n4. Fourth\n'));assert.ok(body.includes('- One\n- Two\n'));
});

test('a skill that an app would refuse is named together with the step to go to',()=>{
  const good=core.example('quiz','en'),codes=change=>core.problems({...good,...change}).map(({id,step})=>[id,step]);
  assert.deepEqual(core.problems(core.empty()).map(({id})=>id),['title','use','steps']);
  assert.deepEqual(codes({title:'  '}),[['title',0]]);
  assert.deepEqual(codes({title:'日本'}),[['letters',0]]);
  for(const title of ['Claude helper','My anthropic notes'])assert.deepEqual(codes({title}),[['reserved',0]]);
  assert.deepEqual(codes({when:''}),[['use',0]]);
  assert.deepEqual(codes({does:'x'.repeat(1100)}),[['description',0]]);
  assert.deepEqual(codes({steps:' \n '}),[['steps',1]]);
  assert.deepEqual(codes({steps:'step\n'.repeat(600)}),[['long',1]]);
});

test('the ZIP holds one folder with the name of the skill and one file in it',()=>{
  const box={TextEncoder,Uint8Array};box.window=box;vm.runInNewContext(read('assets/zip.js'),box);
  for(const lang of languages){
    const skill=core.example('reply',lang),name=core.folder(skill.title),files=unzip(box.AINOWZip(core.files(skill,lang)));
    assert.deepEqual(Object.keys(files),[name+'/SKILL.md']);assert.equal(files[name+'/SKILL.md'],core.file(skill,lang));
  }
});

test('the draft is part of the Development work, also in a copy of it, and odd values are left out',()=>{
  const skill=core.example('meeting','mk'),stored={...state.emptyState(),skill};
  assert.deepEqual(plain(state.readState(JSON.stringify(stored),[],[],[]).state.skill),plain(skill));
  assert.deepEqual(plain(state.importState(stored,[],[],[]).state.skill),plain(skill));
  const before={...state.emptyState()};delete before.skill;assert.deepEqual(plain(state.importState(before,[],[],[]).state.skill),{});
  assert.throws(()=>state.importState({...stored,skill:{...skill,steps:'x'.repeat(100001)}},[],[],[]));
  for(const odd of [null,7,[],'text',{title:7,steps:['a'],wishes:'ask',foreign:1}])assert.deepEqual(plain(core.restore(odd)),plain(core.empty()));
  assert.deepEqual(core.restore({...skill,wishes:['facts','unknown','facts']}).wishes,['facts']);
});

const field=(page,name)=>page.find(node=>node.props.id==='skill-'+name)[0];
const write=async(page,name,value)=>{field(page,name).props.onChange({target:{value}});await page.settle();};
const label=node=>words(node).replace(/<svg[\s\S]*?<\/svg>/g,'').trim();
const buttons=page=>page.find(node=>node.type==='button').map(label);
const saved=page=>JSON.parse(page.values.get(state.key)).skill;
const press=async(page,test)=>{const found=page.find(node=>node.type==='button'&&(typeof test==='string'?label(node)===test:test.test(label(node))))[0];assert.ok(found,'no button: '+test+' in '+buttons(page).join(' | '));found.props.onClick({preventDefault(){},stopPropagation(){}});await page.settle();};
const next={en:'Next',mk:'Следно',sq:'Vazhdo'};
const stepper=(page,index)=>all(page.find(node=>node.props.className==='ainow-stepper')).filter(node=>node.type==='button')[index];
const go=async(page,index)=>{stepper(page,index).props.onClick({preventDefault(){}});await page.settle();};

for(const lang of languages)test('from an empty page to a finished ZIP in four steps: '+lang,async()=>{
  const page=await open('dev/index.html',{lang,hash:'#/skill-builder'}),made=[];
  page.s.Blob=class{constructor(parts,{type}){made.push({content:parts[0],type});}};page.s.URL=class extends URL{static createObjectURL(){return 'blob:x';}static revokeObjectURL(){}};
  const names=[];page.s.document.createElement=()=>({click(){names.push(this.download);},remove(){}});page.s.document.body.appendChild=()=>{};page.s.TextEncoder=TextEncoder;
  assert.equal(page.find(node=>node.type==='h1').length,1);
  assert.equal(page.find(node=>['details','summary'].includes(node.type)).length,0);
  await go(page,3);
  assert.ok(!page.find(node=>node.type==='button').some(node=>/ZIP/.test(label(node))),'nothing to download yet');
  await go(page,0);
  const skill=core.example('meeting',lang);
  for(const name of ['title','does','when'])await write(page,name,skill[name]);
  assert.ok(page.text().includes('name: '+core.folder(skill.title)));
  await press(page,next[lang]);for(const name of ['needs','steps'])await write(page,name,skill[name]);
  await press(page,next[lang]);for(const name of ['result','rules'])await write(page,name,skill[name]);
  await press(page,next[lang]);
  assert.deepEqual(plain(saved(page)),plain(skill));
  const name=core.folder(skill.title),download={en:'Download',mk:'Преземи',sq:'Shkarko'}[lang],to={en:'for',mk:'за',sq:'për'}[lang];
  for(const [app,file,inside] of [['Claude',name+'.zip',name+'/SKILL.md'],['ChatGPT',name+'.zip',name+'/SKILL.md'],['Gemini',name+'-gemini.zip','SKILL.md'],['Copilot',name+'-copilot.zip','SKILL.md']]){
    await press(page,download+' '+to+' '+app);
    assert.equal(names.at(-1),file);assert.equal(made.at(-1).type,'application/zip');
    assert.deepEqual(unzip(made.at(-1).content),{[inside]:core.file(skill,lang)},app);
  }
  await press(page,download+' SKILL.md');
  assert.equal(names.at(-1),'SKILL.md');assert.equal(made.at(-1).content,core.file(skill,lang));
  const text=page.text();
  for(const app of ['Claude','ChatGPT','Gemini','Microsoft Copilot','GitHub Copilot','Antigravity','Codex','.claude/skills/','.agents/skills/'])assert.ok(text.includes(app),app);
  assert.ok(!/undefined|\[object/.test(text));
  for(const node of page.find(node=>node.type==='a'&&node.props.target==='_blank'))assert.match(node.props.rel||'',/noopener/);
});

test('files travel with the skill and the AI is told when to use each of them',()=>{
  const box={TextEncoder,Uint8Array};box.window=box;vm.runInNewContext(read('assets/zip.js'),box);
  assert.equal(core.attach('Ценовник 2026.CSV'),'references/cenovnik-2026.csv');assert.equal(core.attach('logo.PNG'),'assets/logo.png');
  assert.equal(core.attach('Ценовник 2026.csv',[{path:'references/cenovnik-2026.csv'}]),'references/cenovnik-2026-2.csv');
  assert.equal(core.attach('日本.pdf'),'references/file.pdf');
  for(const name of ['setup.exe','archive.zip','page.html','plain','.md.js'])assert.equal(core.attach(name),null,name);
  const bytes=Uint8Array.from([0,255,128,10]),added=[{path:'assets/logo.png',use:'Put it at the top',bytes},{path:'references/prices.csv',use:'',bytes}],skill=core.example('reply','en');
  for(const flat of [false,true]){
    const start=flat?'':'reply-to-a-customer/',files=unzip(box.AINOWZip(core.files(skill,'en',{added,flat})),true);
    assert.deepEqual(Object.keys(files),[start+'SKILL.md',start+'assets/logo.png',start+'references/prices.csv']);
    assert.deepEqual([...files[start+'assets/logo.png']],[...bytes]);
    const text=files[start+'SKILL.md'].toString();
    assert.ok(text.includes('- `assets/logo.png`: Put it at the top.\n- `references/prices.csv`: Read it before you start.\n'));
  }
});

test('files can be added, described and removed, and a refused one is named',async()=>{
  const page=await open('dev/index.html',{lang:'en',hash:'#/skill-builder'});
  await write(page,'title','Prices');await go(page,1);
  const picker=()=>page.find(node=>node.type==='input'&&node.props.type==='file')[0];
  const add=async(...files)=>{await picker().props.onChange({target:{files:files.map(([name,size])=>({name,size,arrayBuffer:async()=>new ArrayBuffer(size)})),value:'x'}});await page.settle();};
  await add(['Prices.csv',1200]);
  assert.ok(page.text().includes('references/prices.csv')&&page.text().includes('2 KB'));
  page.find(node=>node.props.id==='skill-file-0')[0].props.onChange({target:{value:'Take prices only from here'}});await page.settle();
  assert.ok(page.text().includes('Take prices only from here.'));
  await add(['tool.exe',10]);assert.ok(page.text().includes('tool.exe cannot be added.'));assert.ok(page.text().includes('references/prices.csv'));
  await add(['big.pdf',11*1024*1024]);assert.ok(page.text().includes('10 MB in total here'));assert.ok(!page.text().includes('references/big.pdf'));
  await press(page,'Remove');assert.ok(!page.text().includes('references/prices.csv'));
});

test('no part of the builder is drawn without a style',async()=>{
  const css=['assets/design-system.css','assets/builder.css','dev/styles.css','dev/chapters.css'].map(file=>{try{return read(file);}catch{return '';}}).join(''),page=await open('dev/index.html',{lang:'en',hash:'#/skill-builder'}),used=new Set();
  const collect=()=>{for(const node of all(page.find(node=>node.type==='main')))for(const name of String(node.props?.className||'').split(/\s+/))if(name)used.add(name);};
  collect();await go(page,3);collect();await go(page,0);
  page.find(node=>node.type==='button'&&label(node)==='Quiz from a text')[0].props.onClick({preventDefault(){}});await page.settle();
  for(const step of [1,2,3]){await go(page,step);collect();}
  assert.deepEqual([...used].filter(name=>!new RegExp('\\.'+name+'(?![\\w-])').test(css)),[]);
  for(const name of ['dev-install','dev-files'])assert.ok(used.has(name));
});

for(const lang of languages)test('an example fills the form, and one press brings the own text back: '+lang,async()=>{
  const page=await open('dev/index.html',{lang,hash:'#/skill-builder'});
  await write(page,'title','Mine');
  const choice=page.find(node=>node.type==='button'&&label(node)===core.example('quiz',lang).title)[0];
  choice.props.onClick({preventDefault(){}});await page.settle();
  assert.equal(field(page,'title').props.value,core.example('quiz',lang).title);assert.deepEqual(plain(saved(page)),plain(core.example('quiz',lang)));
  await press(page,{en:'Undo',mk:'Врати го текстот',sq:'Rikthe tekstin'}[lang]);
  assert.equal(field(page,'title').props.value,'Mine');
});

test('a skill keeps its own language when the language of the app changes',async()=>{
  const skill=core.example('quiz','sq'),page=await open('dev/index.html',{lang:'mk',hash:'#/skill-builder',stored:{[state.key]:JSON.stringify({...state.emptyState(),skill})}});
  assert.ok(page.text().includes('Çfarë nevojitet'));assert.ok(!page.text().includes('Што е потребно'));
  await go(page,2);await write(page,'rules','Shkruaj qartë.');assert.equal(saved(page).lang,'sq');assert.equal(core.restore({lang:'de'}).lang,'');
});

test('the text stays when the browser cannot save it, and starting over asks first',async()=>{
  const page=await open('dev/index.html',{lang:'en',hash:'#/skill-builder',blocked:true});
  await write(page,'title','Kept on the page');assert.equal(field(page,'title').props.value,'Kept on the page');assert.ok(!page.text().includes('Saved in this browser.'));
  const other=await open('dev/index.html',{lang:'en',hash:'#/skill-builder'});let answer=false;other.s.confirm=()=>answer;
  await write(other,'title','Mine');assert.ok(other.text().includes('Saved in this browser.'));
  await press(other,'Start over');assert.equal(field(other,'title').props.value,'Mine');
  answer=true;await press(other,'Start over');assert.equal(field(other,'title').props.value,'');assert.ok(!buttons(other).includes('Start over'));
  await press(other,'Undo');assert.equal(field(other,'title').props.value,'Mine');
});

test('the builder can be found from the menu, the overview, the skills, the guide and Help',async()=>{
  const place='#/skill-builder';
  for(const hash of ['#/home','#/dev-skills','#/entry/skill-authoring']){
    const page=await open('dev/index.html',{lang:'mk',hash}),main=all(page.find(node=>node.type==='main'));
    assert.ok(main.some(node=>node.type==='a'&&node.props.href===place),hash);
  }
  const box={URL,document:{currentScript:{src:'file:///AINOW/assets/platform.js'}},location:{protocol:'file:',href:'file:///AINOW/index.html'}};box.window=box;box.self=box;vm.createContext(box);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/platform-help.js'])vm.runInContext(read(file),box);
  for(const lang of languages){
    assert.ok(box.AINOWNavigation.render('dev',lang,{group:'utilities',active:'skill-builder'}).includes(place+'" data-nav-id="skill-builder" class="ainow-menu-item" aria-current="page"'),lang);
    assert.ok(box.AINOW_HELP_CONTENT[lang].topics['dev/skill-builder'].steps.length>=4,lang);
  }
});

test('the builder also works without internet',()=>{
  const files=vm.runInNewContext(read('dev/offline-files.js')+';self.AINOW_DEV_FILES',{self:{}});
  for(const file of ['./skill-core.js','./skill-builder.js','../assets/zip.js','../assets/builder.css'])assert.ok(files.includes(file),file);
  assert.ok(read('edu/service-worker.js').includes("'../assets/zip.js'"));assert.ok(read('biz/sw.js').includes("'../assets/builder.css'"));
});
