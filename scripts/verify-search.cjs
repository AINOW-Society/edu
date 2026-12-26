const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));

function load(){
  const s={performance};s.window=s;vm.createContext(s);vm.runInContext(read('assets/search.js'),s);return s.AINOWSearch;
}
function prompts(){
  const s={};s.window=s;s.AINOW={};vm.createContext(s);
  for(const file of ['assets/prompt-text.js','biz/src/prompts-core.js'])vm.runInContext(read(file),s);
  const core=s.AINOW['src/prompts-core'],list=[];
  for(const file of fs.readdirSync(path.join(root,'biz/data')).filter(name=>/^data-/.test(name)&&!/counts|agents|playbooks|situations/.test(name))){
    const before=new Set(Object.keys(s.AINOW));vm.runInContext(read('biz/data/'+file),s);
    const module=s.AINOW[Object.keys(s.AINOW).find(key=>!before.has(key))];
    list.push(...module[Object.keys(module)[0]].map(prompt=>core.inLanguage(core.prepare(prompt,file.slice(5,-3)),'en')));
  }
  return list;
}
const Search=load(),library=prompts();
const fields={title:item=>item.title,tags:item=>(item.tags||[]).join(' '),body:item=>item.prompt};
const business=Search.create(library,fields);
const sample=(...titles)=>titles.map((title,id)=>({id,title,tags:[],prompt:''}));
const titles=(items,query,options)=>plain(Search.create(items,fields).find(query,options).items.map(item=>item.title));

test('an empty query returns the collection in its own order',()=>{
  const items=sample('B','A','C');
  assert.deepEqual(titles(items,'   '),['B','A','C']);
});
test('a word in the title comes before the same word in the tags or the text',()=>{
  const items=[
    {id:1,title:'Weekly plan',tags:[],prompt:'Then send an email to the team.'},
    {id:2,title:'Follow up',tags:['email'],prompt:''},
    {id:3,title:'Polite email',tags:[],prompt:''}
  ];
  assert.deepEqual(titles(items,'email'),['Polite email','Follow up','Weekly plan']);
});
test('short words do not match inside other words, longer ones do',()=>{
  const items=[{id:1,title:'Digital strategy',tags:[],prompt:'A digital plan with legitimate goals.'},{id:2,title:'Git hooks',tags:[],prompt:''}];
  assert.deepEqual(titles(items,'git'),['Git hooks']);
  assert.deepEqual(titles(sample('Spreadsheet review'),'sheet'),['Spreadsheet review']);
  assert.deepEqual(titles([{id:1,title:'Plan',tags:[],prompt:'A digital plan.'}],'git'),[]);
});
test('the word itself beats a longer word that only starts the same way',()=>{
  const items=[{id:1,title:'Hotel excellence programme',tags:[],prompt:''},{id:2,title:'Monthly table',tags:['excel'],prompt:''},{id:3,title:'Excel formulas',tags:[],prompt:''}];
  assert.deepEqual(titles(items,'excel'),['Excel formulas','Monthly table','Hotel excellence programme']);
  assert.deepEqual(titles(sample('Presentation outline'),'presen'),['Presentation outline']);
  assert.deepEqual(titles([{id:1,title:'Follow up',tags:['email'],prompt:''},{id:2,title:'Polite emails',tags:[],prompt:''}],'email'),['Polite emails','Follow up']);
});
test('a single letter beside a real word does not narrow the search',()=>{
  for(const word of ['е-маил','е-пошта','имејл'])assert.deepEqual(titles(sample('Polite email','Recipe'),word,{lang:'mk'}),['Polite email'],word);
  assert.deepEqual(titles(sample('Polite e-mail','Recipe'),'polite x'),['Polite e-mail']);
  assert.deepEqual(titles(sample('C for beginners','Recipe'),'c'),['C for beginners']);
});
test('every word has to match, in any order',()=>{
  const items=sample('Meeting agenda','Notes from a meeting','Notes');
  assert.deepEqual(titles(items,'meeting notes'),['Notes from a meeting']);
});
test('filler words do not hide good results',()=>{
  assert.deepEqual(titles(sample('Polite email to clients','Recipe'),'write an email to the client').slice(0,1),['Polite email to clients']);
});
test('when no item has every word, items missing one word are offered and marked',()=>{
  const index=Search.create(sample('Budget plan','Recipe'),fields),result=index.find('budget zebra');
  assert.deepEqual(plain(result.items.map(item=>item.title)),['Budget plan']);assert.equal(result.partial,true);
  assert.equal(index.find('budget').partial,false);
  assert.equal(index.find('budget zebra giraffe').items.length,0);
});
test('small typing mistakes still find the word',()=>{
  const items=sample('Email reply','Invoice reminder','Weekly plan');
  assert.deepEqual(titles(items,'emial'),['Email reply']);
  assert.deepEqual(titles(items,'invioce'),['Invoice reminder']);
  assert.deepEqual(plain(Search.create(items,fields).find('emial').also),['email']);
});
test('singular, plural and inflected words find each other',()=>{
  assert.deepEqual(titles(sample('Meeting agenda'),'meetings'),['Meeting agenda']);
  assert.deepEqual(titles(sample('План за лекција'),'лекции'),['План за лекција']);
});
test('accents and capital letters do not matter',()=>{
  const items=sample('Përmbledhje e shkurtër','ЌЕ СЕ ВИДИМЕ');
  assert.deepEqual(titles(items,'permbledhje'),['Përmbledhje e shkurtër']);
  assert.deepEqual(titles(items,'ќе'),['ЌЕ СЕ ВИДИМЕ']);
});
test('Macedonian and Albanian words find English items and say which word was used',()=>{
  const items=sample('Meeting agenda','Invoice reminder','Security review');
  for(const [query,lang,title,word]of [['состанок','mk','Meeting agenda','meeting'],['состаноци','mk','Meeting agenda','meeting'],['фактура','mk','Invoice reminder','invoice'],['takimet','sq','Meeting agenda','meeting'],['faturë','sq','Invoice reminder','invoice'],['siguria','sq','Security review','security']]){
    const result=Search.create(items,fields).find(query,{lang});
    assert.deepEqual(plain(result.items.map(item=>item.title)),[title],query);assert.ok(result.also.includes(word),query);
  }
});
test('an item in the visitor\'s own language comes before its English counterpart',()=>{
  assert.deepEqual(titles(sample('Meeting agenda','Дневен ред за состанок'),'состанок',{lang:'mk'}),['Дневен ред за состанок','Meeting agenda']);
});
test('English words are not translated for an English visitor',()=>{
  assert.deepEqual(plain(Search.create(sample('Program plan','Code review'),fields).find('program',{lang:'en'}).also),[]);
});
test('Macedonian typed in Latin letters finds the same as in Cyrillic',()=>{
  const items=sample('План за час по математика','Писмо до родители','Учење со љубов','Схема на час','Ќошиња и џунгла','Билјана пишува','Only in English','Дипломска работа','Работа во група');
  for(const [latin,cyrillic] of [['matematika','математика'],['roditeli','родители'],['uchenje','учење'],['ucenje','учење'],['učenje','учење'],['ljubov','љубов'],['shema','схема'],['kjoshinja','ќошиња'],['dzhungla','џунгла'],['biljana','билјана'],['plan za cas','план за час'],['diplomska rabota','дипломска работа']]){
    const expected=titles(items,cyrillic,{lang:'mk'});assert.ok(expected.length,cyrillic);assert.deepEqual(titles(items,latin,{lang:'mk'}),expected,latin);
  }
  assert.deepEqual(titles(items,'matematika',{lang:'en'}),[]);assert.deepEqual(titles(items,'english',{lang:'mk'}),['Only in English']);
});

test('everyday Macedonian words in Latin letters also reach the English items',()=>{
  const items=sample('Meeting agenda','Invoice reminder','Holiday plan');
  for(const [word,title] of [['sostanok','Meeting agenda'],['faktura','Invoice reminder']]){
    const result=plain(Search.create(items,fields).find(word,{lang:'mk'}));assert.deepEqual(result.items.map(item=>item.title),[title]);assert.ok(result.also.length);
  }
});

test('a four-letter word matches at the end of a longer word but not in its middle',()=>{
  assert.deepEqual(titles(sample('Општествена улога','Тест за крај','Претест'),'тест',{lang:'mk'}),['Тест за крај','Претест']);
});

test('unknown words find nothing',()=>{
  for(const query of ['zz-no-such-template-9821','qqqqqq','9821'])assert.equal(business.find(query).items.length,0,query);
});
test('punctuation and code characters are safe',()=>{
  for(const query of ['.*','(','[','\\','c++','<b>','%'])assert.doesNotThrow(()=>business.find(query));
});
test('everyday searches in the real Business library lead with a matching title',()=>{
  for(const [query,expected]of [['email',/email/i],['meeting',/meeting/i],['meeting notes',/meeting notes/i],['emial',/email/i],['budget plan',/budget/i],['summary',/summary/i],['interview',/interview/i],['negotiation',/negotiat/i],['presentation',/presentation/i]]){
    const result=business.find(query);assert.match(result.items[0].title,expected,query);
  }
  for(const [query,lang]of [['состанок','mk'],['договор','mk'],['буџет','mk'],['takim','sq'],['kontratë','sq'],['buxhet','sq']])assert.ok(business.find(query,{lang}).items.length>5,query);
});
test('a search through all 3,366 prompts is fast enough to run while typing',()=>{
  assert.equal(library.length,3366);business.find('warm up');
  const times=['email','meeting notes','budget plan','emial','состанок'].map(query=>{const start=performance.now();business.find(query,{lang:'mk'});return performance.now()-start;}).sort((a,b)=>a-b);
  assert.ok(times[2]<250,'median '+Math.round(times[2])+' ms');
});
