const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const plain=value=>JSON.parse(JSON.stringify(value));

function load(lang){
  const sandbox={};sandbox.window=sandbox;vm.createContext(sandbox);
  for(const name of ['docs','prompts','quizzes','tests','homework','lessons'])vm.runInContext(fs.readFileSync(path.join(root,`edu/js/lang/${lang}/${name}.js`),'utf8'),sandbox,{filename:name});
  return plain({docs:sandbox.DOCS_DATA,quizzes:sandbox.QUIZ_DATA,tests:sandbox.TEST_DATA,homework:sandbox.HOMEWORK_DATA,lessons:sandbox.LESSON_DATA,prompts:sandbox.__embeddedPromptsByLang[lang]});
}
const en=load('en'),sq=load('sq');
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\{\{[^}]+\}\}/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
const words=html=>(text(html).match(/[\p{L}\p{N}]+/gu)||[]).length;
const sections=data=>data.docs.flatMap(chapter=>chapter.items.map(item=>({...item,chapter:chapter.id})));
const questions=data=>Object.values(data.quizzes).flat();
const strings=value=>typeof value==='string'?[value]:value&&typeof value==='object'?Object.values(value).flatMap(strings):[];
const section=id=>text(sections(sq).find(item=>item.id===id).content);
const lessonTexts=[
  ...sq.docs.map(chapter=>[chapter.id,chapter.title]),
  ...sections(sq).map(item=>[item.id,item.title+' '+text(item.content)]),
  ...[...questions(sq),...sq.tests,...sq.homework,...sq.lessons].map(({id,level,topic,type,ai,devices,homework,...entry})=>[id,strings(entry).join(' ')])
];
const matches=pattern=>lessonTexts.flatMap(([id,value])=>[...value.matchAll(pattern)].map(match=>id+': '+match[0]));

test('the guide has the same chapters and sections as English, in the same order',()=>{
  const outline=data=>data.docs.map(chapter=>[chapter.id,chapter.items.map(item=>item.id)]);
  assert.deepEqual(outline(sq),outline(en));
});
test('the questions of the guide match English one to one and have four different answers',()=>{
  const outline=data=>Object.entries(data.quizzes).map(([topic,list])=>[topic,list.map(item=>[item.id,item.options.length])]);
  assert.deepEqual(outline(sq),outline(en));
  for(const item of questions(sq))assert.equal(new Set(item.options).size,4,item.id);
});
test('every question id is used once',()=>{
  const ids=questions(sq).map(item=>item.id);
  assert.deepEqual(ids.filter((id,index)=>ids.indexOf(id)!==index),[]);
});
test('no lesson is cut short',()=>{
  const short=[];
  const compare=(id,source,translation)=>{const share=words(translation)/words(source);if(share<0.7)short.push(id+' '+Math.round(share*100)+'%');};
  const english=sections(en),albanian=sections(sq);
  english.forEach((item,index)=>compare(item.id,item.content,albanian[index].content));
  assert.deepEqual(short,[]);
});
test('lessons have only closed tags, and tests and sheets are plain text',()=>{
  for(const entry of [...sq.tests,...sq.homework,...sq.lessons,...questions(sq)])assert.doesNotMatch(strings(entry).join(' '),/<\/?[a-z]/i,entry.id);
  for(const [id,html] of sections(sq).map(item=>[item.id,item.content])){
    const open=[];
    for(const [,close,name] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)[^>]*>/gi)){
      if(/^(br|circle|path|polyline|line|rect)$/.test(name))continue;
      if(!close)open.push(name);else assert.equal(open.pop(),name,id);
    }
    assert.deepEqual(open.filter(name=>!/^(svg)$/.test(name)),[],id);
  }
});
test('no word is written in capitals except known abbreviations',()=>{
  const known=new Set(['IA','AI','AGI','ASI','API','CPTC','RAG','LLM','NLP','NPC','GPT','IBM','MRI','PDF','JSON','GPU','AINOW','URL','BZHA','BNJ','ML','SHBA','RAM','TV','ELIZA','COBISS','ALPAC','UKIM','DOI','APA','MLA']);
  assert.deepEqual(matches(/(?<![\p{L}\p{N}])\p{Lu}{2,}(?![\p{L}\p{N}])/gu).filter(item=>!known.has(item.split(': ').at(-1))&&!/: [IVX]+$/.test(item)),[]);
});
test('slang, broken words and shouting from the old text are gone',()=>{
  assert.deepEqual(matches(/\bngran\b|bëm diçka|paçavure|passworde|Mudn|\bZOT\b|rrena|\bPse me u\b|\bkot!|!!|!\s*!|llogji|psh\b|t'the|\bfiks\b|shendull|Paragjyku\b|pasquron|sjetës|Altropoll|Milisikonda|Bari i keq|promptësh|çaktivizueshme|BNR|literaci/giu),[]);
});
test('Albanian texts say IA, not AI',()=>{
  assert.deepEqual(matches(/(?<![\p{L}\p{N}])AI(?![\p{L}\p{N}])/gu).filter(item=>!item.startsWith('Q-015:')&&item!=='sources-cite: AI'),[]);
});
test('homework speaks to one pupil and lesson plans speak politely to the teacher',()=>{
  const polite=/(?<!\p{L})(Përdorni|Shkruani|Zgjidhni|Shpjegoni|Nënvizoni|Jepni|Përgjigjuni|Lexoni|Vizatoni|Plotësoni|Krahasoni|tuajën?|juaj)(?!\p{L})/gu,informal=/(?<!\p{L})(Përdor|Shkruaj|Zgjidh|Shpjego|Nënvizo|Jep|Përgjigju|Lexo|Vizato|Plotëso|Krahaso|tënde|tënd|yte)(?!\p{L})/gu;
  const said=text=>text.replace(/“[^”]*”/g,''),together=['hw-primary-3: juaj','hw-primary-7: Krahasoni','hw-primary-7: Shkruani'];
  assert.deepEqual(sq.homework.flatMap(sheet=>[...said([sheet.intro,...sheet.steps,...sheet.fields.map(field=>field.label)].join(' ')).matchAll(polite)].map(match=>sheet.id+': '+match[0])).filter(item=>!together.includes(item)),[]);
  assert.deepEqual(sq.lessons.flatMap(lesson=>[...said([...lesson.need,...lesson.steps.map(step=>step.text),lesson.mistakes,lesson.longer].join(' ')).matchAll(informal)].map(match=>lesson.id+': '+match[0])),[]);
});
test('the three safety rules are complete',()=>{
  const rules=section('safety-rules');
  assert.match(rules,/Emra të vërtetë nxënësish/);assert.match(rules,/diagnoza/);assert.match(rules,/fjalëkalime/);
  assert.match(rules,/Shëndeti, ligji dhe paratë:[^.]*vendimin merreni me një specialist/);
  assert.match(rules,/kontrolloni nga çfarë moshe[^.]*prindi/);
  assert.match(section('strict-rules'),/Pyet kur mungon diçka/);assert.match(section('strict-rules'),/E pranon kur nuk e di/);
  assert.match(section('winter-2'),/më pak para/);
  assert.match(section('prompt-patterns'),/hap pas hapi/);
});
