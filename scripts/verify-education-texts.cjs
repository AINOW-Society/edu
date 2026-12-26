const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const evaluate=(files,name)=>{const sandbox={};sandbox.window=sandbox;vm.createContext(sandbox);for(const file of files)vm.runInContext(read(file),sandbox,{filename:file});return vm.runInContext(name,sandbox);};
const plain=value=>JSON.parse(JSON.stringify(value));
const lang=(code,file,name)=>plain(evaluate(['edu/js/lang/'+code+'/'+file+'.js'],name));
const texts=plain(evaluate(['edu/js/i18n.js'],'I18n.translations'));
const glossary=Object.fromEntries(languages.map(code=>[code,plain(evaluate(['edu/js/glossary-data.js'],'GLOSSARY_DATA')).terms.map(item=>({term:item.term[code],full:item.full?.[code]||'',desc:item.text[code]}))]));
const tools=Object.fromEntries(languages.map(code=>[code,plain(evaluate(['edu/js/tools-data.js'],'TOOLS_DATA')).tools.map(item=>item.text[code])]));
const prompts=Object.fromEntries(['en','mk'].map(code=>[code,lang(code,'prompts','__embeddedPromptsByLang.'+code)]));
const quizzes=Object.fromEntries(['en','mk'].map(code=>[code,Object.values(lang(code,'quizzes','QUIZ_DATA')).flat()]));
const homework=Object.fromEntries(['en','mk'].map(code=>[code,lang(code,'homework','HOMEWORK_DATA')]));
const docs=Object.fromEntries(languages.map(code=>[code,lang(code,'docs','DOCS_DATA')]));
const strings=(value,where='')=>typeof value==='string'?[[where,value]]:value&&typeof value==='object'?Object.entries(value).flatMap(([key,item])=>strings(item,where?where+'.'+key:key)):[];
const visible=html=>html.replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ');
const words=html=>visible(html).match(/[\p{L}\p{N}]+/gu)||[];
const digest=list=>crypto.createHash('sha256').update(list.join('\n')).digest('hex').slice(0,16);
const platform=(()=>{const sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'},getElementById:()=>null},location:{protocol:'file:'}};sandbox.window=sandbox;vm.createContext(sandbox);for(const file of ['assets/platform.js','assets/platform-navigation.js'])vm.runInContext(read(file),sandbox,{filename:file});return sandbox;})();
const macedonian=[...strings(texts.mk,'i18n'),...strings(glossary.mk,'glossary'),...strings(tools.mk,'tools'),...strings(prompts.mk,'prompts'),...strings(quizzes.mk,'quizzes'),...strings(homework.mk,'homework'),...strings(docs.mk,'docs')];

test('the interface has the same keys in three languages and none is empty',()=>{
  const keys=Object.keys(texts.en).sort();
  for(const code of languages){assert.deepEqual(Object.keys(texts[code]).sort(),keys,code);for(const key of keys)assert.ok(texts[code][key].trim(),code+': '+key);}
});

test('the interface has no emoji, no check mark in the text and no words in capitals',()=>{
  const names=/^(?:AINOW|EDU|PDF|DEV|MCP|LLM|IEP|ZDNET|EBIS|HTML|UI|UX|MMLU|HELM|CPTC|GDPR|ИОП|ЧПП|ФАП)$/;
  for(const code of languages)for(const [key,value]of Object.entries(texts[code])){
    assert.ok(!/[\p{Extended_Pictographic}\u2713\u2714]/u.test(value),code+': '+key);
    for(const word of value.match(/\p{Lu}{4,}/gu)||[])assert.ok(names.test(word),code+': '+key+': '+word);
  }
});

test('the welcome tour keeps six steps and names only what is on the screen',()=>{
  const old=/bottom bar|along the bottom|book icon|globe|moon|dedicated icon|Help \(\?\)|Privacy First|долното мени|Долу на екранот|глобус|месечина|икона|\(\?\)|на прво место|shirit|Në fund të ekranit|ikona|globi|(?<!\p{L})hëna|në radhë të parë/iu;
  for(const code of languages){
    assert.equal(Object.keys(texts[code]).filter(key=>/^onboarding\.slide\.\d+\.body$/.test(key)).length,6);
    const body=number=>texts[code]['onboarding.slide.'+number+'.body'];
    for(let number=1;number<=6;number++)assert.ok(!old.test(body(number)+texts[code]['onboarding.slide.'+number+'.title']),code+': step '+number);
    for(const entry of platform.AINOWNavigation.primary.edu)assert.ok(body(2).includes(platform.AINOWNavigation.text(code,entry.label)),code+': '+entry.label);
    assert.ok(body(5).includes(platform.AINOWPlatform.text(code,'help')),code);
    assert.ok(body(5).includes(platform.AINOWNavigation.text(code,'glossary')),code);
    assert.ok(body(6).includes(platform.AINOWPlatform.text(code,'policies')),code);
    assert.ok(body(6).includes(platform.AINOWNavigation.text(code,platform.AINOWNavigation.primary.edu[0].label)),code);
  }
});

test('the glossary, the list of all tools and the tools on the overview have their agreed names',()=>{
  const names={en:'Glossary',mk:'Речник',sq:'Glosar'},all={en:'All tools',mk:'Сите алатки',sq:'Të gjitha mjetet'};
  for(const code of languages){
    assert.equal(platform.AINOWNavigation.text(code,'glossary'),names[code],code);assert.ok(docs[code].find(chapter=>chapter.id==='glossary').title.includes(names[code]),code);
    assert.equal(texts[code]['tools.cat.all'],all[code]);
    assert.ok(/plan|план/.test(texts[code]['home.tools']),code);
  }
  assert.deepEqual(macedonian.filter(([,value])=>/поимник/i.test(value)),[]);
});

test('a guide chapter has the same name in the menu and above the text',()=>{
  for(const code of languages){
    assert.deepEqual(Object.keys(texts[code]).filter(key=>key.startsWith('guide.section.')),[]);
    const sandbox={URL,Intl,DOCS_DATA:docs[code],I18n:{lang:code,t:key=>key},document:{currentScript:{src:'https://example.test/assets/platform.js'},addEventListener(){}},location:{protocol:'file:'}};sandbox.window=sandbox;vm.createContext(sandbox);for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/prompt-actions.js','assets/ui.js','edu/js/router.js'])vm.runInContext(read(file),sandbox,{filename:file});
    const menu=visible(vm.runInContext('Router.menu()',sandbox)).replace(/\s+/g,' ');
    for(const chapter of docs[code])assert.ok(menu.includes(chapter.title),code+': '+chapter.id);
  }
});

test('every English prompt asks for something instead of reporting finished work',()=>{
  const report=/(?:^|[.:!?]\s+(?:Then\s+)?)(?:(?:He|She|They)\s+)?(?:prepared|designed|created|wrote|made|compiled|developed|generated|drafted|composed)\b|\b(?:He|She|They) (?:prepared|designed)\b/i;
  for(const [index,item]of Object.values(prompts.en).flat().entries()){
    assert.ok(!report.test(item.prompt),index+': '+item.title+': '+item.prompt.slice(0,60));
    assert.ok(!/(?:^|[.!?]\s)Includes:/.test(item.prompt),item.title);
    for(const [where,value]of strings(item))assert.ok(!/\p{Script=Cyrillic}/u.test(value)||where==='prompt',item.title+': '+where);
  }
});

test('the three mistranslated English prompts are correct',()=>{
  const all=JSON.stringify(prompts.en);
  assert.ok(!/Rhythm and Rhythm|in the NEW|"NEW"|NOAM|guiding guiding/.test(all));
  const rhyme=prompts.en.teachers.find(item=>/rhyme/i.test(item.title)&&/second grade/i.test(item.title));
  assert.deepEqual(rhyme.tags,['Macedonian language','Poetry','Rhyme','2nd grade']);
});

test('the prompt libraries keep their size, order and IDs',()=>{
  const sizes=code=>Object.fromEntries(Object.entries(prompts[code]).map(([key,list])=>[key,list.length]));
  assert.deepEqual(sizes('en'),{teachers:216,administration:43,higher_ed:60});
  assert.deepEqual(sizes('mk'),{teachers:258,administration:66,higher_ed:60});
  assert.equal(Object.values(prompts.en).flat().length,319);
  const ids=Object.values(prompts.mk).flat().map(item=>item.id);
  assert.equal(new Set(ids).size,384);assert.equal(digest(ids),'be8a7f9035d47378');
  const view=vm.runInNewContext('var window=this;var AINOWSearch={},AINOWUi={},I18n={lang:"en"};'+['en','mk','sq'].map(code=>fs.readFileSync(path.join(root,'edu/js/lang/'+code+'/prompts.js'),'utf8').replace(/^\uFEFF/,'')).join(';')+';'+fs.readFileSync(path.join(root,'edu/views/prompts.js'),'utf8')+';window.PromptsView',{});
  assert.deepEqual(['en','mk','sq'].map(code=>digest(view.all(code).map(item=>item.id))),['6e53078fdf5b9b56','ee93837b2b8dbeee','a7f96cb4c2888e0a']);
  assert.equal(digest(Object.entries(prompts.en).flatMap(([key,list])=>list.map(item=>[key,item.subcategory,item.subject].join('|')))),'3f3ce1a386b80ce4');
});

test('every subject has one spelling, written like a sentence',()=>{
  const names=['Bologna Process','STEM','Macedonian','English','Bolonjës'],alike=(lang,name)=>lang==='sq'?name.toLowerCase().replace(/(?:imi|imin)(?= |$)/g,'im').replace(/ënia$/,'ënie'):name.toLowerCase();
  for(const [lang,groups]of Object.entries(prompts)){
    const subjects=[...new Set(Object.values(groups).flat().map(item=>item.subject).filter(Boolean))],seen=new Map();
    for(const name of subjects){
      assert.equal(name[0],name[0].toUpperCase(),lang+': '+name);
      assert.doesNotMatch(names.reduce((text,known)=>text.replaceAll(known,''),name).slice(1),/ \p{Lu}/u,lang+': '+name);
      assert.ok(!seen.has(alike(lang,name)),lang+': '+name+' / '+seen.get(alike(lang,name)));seen.set(alike(lang,name),name);
    }
  }
});

test('every question of the guide has its own ID, the same in English and Macedonian',()=>{
  const ids=code=>quizzes[code].map(question=>question.id);
  for(const code of ['en','mk'])assert.equal(new Set(ids(code)).size,ids(code).length,code+': '+ids(code).filter((id,index,list)=>list.indexOf(id)!==index));
  assert.deepEqual(ids('mk'),ids('en'));
  for(const [index,question]of quizzes.en.entries())assert.equal(quizzes.mk[index].options.length,question.options.length,question.id);
});

test('tests, homework and lessons say as much in Macedonian and Albanian as in English',()=>{
  const length=entry=>strings(entry).reduce((sum,[,value])=>sum+words(value).length,0);
  for(const [name,source]of [['tests','TEST_DATA'],['homework','HOMEWORK_DATA'],['lessons','LESSON_DATA']]){
    const english=lang('en',name,source);
    for(const code of ['mk','sq'])for(const [index,entry]of lang(code,name,source).entries()){
      const share=length(entry)/length(english[index]);
      assert.equal(entry.id,english[index].id);assert.ok(share>=.6&&share<=1.6,code+' '+entry.id+': '+Math.round(share*100)+'%');
    }
  }
});

test('English and Macedonian texts have no invisible characters',()=>{
  const english=[texts.en,glossary.en,tools.en,prompts.en,quizzes.en,homework.en,docs.en].flatMap(value=>strings(value));
  assert.deepEqual([...english,...macedonian].filter(([,value])=>/[\u00ad\u200b-\u200d\ufeff]/.test(value)).map(([where])=>where),[]);
});

test('Macedonian words have no Latin letters inside',()=>{
  const mixed=macedonian.flatMap(([where,value])=>(visible(value).match(/[\p{L}\p{M}]+/gu)||[]).filter(word=>/\p{Script=Cyrillic}/u.test(word)&&/\p{Script=Latin}/u.test(word)).map(word=>where+': '+word));
  assert.deepEqual(mixed,[]);
});

test('Macedonian texts have no Macedonian words written in Latin letters',()=>{
  const latin=text=>visible(text).match(/[\p{Script=Latin}][\p{Script=Latin}'’]*/gu)||[];
  const known=new Set([...strings(texts.en),...strings(glossary.en),...strings(tools.en),...strings(prompts.en),...strings(quizzes.en),...strings(homework.en),...strings(docs.en)].flatMap(([,value])=>latin(value.replace(/\$\{[^}]*\}/g,' '))).map(word=>word.toLowerCase()));
  for(const word of 'Shqip Opportunities ups likes tail legs unplugged NaCl whereas similarly conversely Arrays Java SWOT Threats roll skimming highlighting SQL MySQL JOIN AUG kV VAK Erasmus KA cheat justice IBM NPC pick III IV VI VII VIII IX colours tg Biston betularia'.split(' '))known.add(word.toLowerCase());
  const skip=/(?:^|\.)(?:id|category|subcategory|topic|type|grade|section)$/;
  const unknown=[...new Set(macedonian.filter(([where])=>!skip.test(where)).flatMap(([where,value])=>latin(value).filter(word=>word.length>1&&!known.has(word.toLowerCase())).map(word=>where+': '+word)))];
  assert.deepEqual(unknown,[]);
});

test('Macedonian uses the agreed words and never the rejected ones',()=>{
  const wrong=macedonian.flatMap(([where,value])=>(value.match(/залеп\p{L}*|генеричка ВИ|чат-?бот\p{L}*|промпти(?!\p{L})|одоговор\p{L}*/giu)||[]).map(word=>where+': '+word));
  assert.deepEqual(wrong,[]);
});

test('Macedonian texts use only letters of the Macedonian alphabet',()=>{
  const foreign=macedonian.flatMap(([where,value])=>(visible(value).match(/\p{L}*[ыэёъщюяйьґїєћђ]\p{L}*/giu)||[]).map(word=>where+': '+word));
  assert.deepEqual(foreign,[]);
});

test('Albanian interface and lessons use one form of the verb for paste',()=>{
  const albanian=[...strings(texts.sq,'i18n'),...strings(docs.sq,'docs'),...strings(lang('sq','homework','HOMEWORK_DATA'),'homework'),...strings(lang('sq','prompts','__embeddedPromptsByLang.sq'),'prompts')];
  assert.deepEqual(albanian.filter(([,value])=>/(?<!\p{L})ngjis(?:ni)?(?!\p{L})/iu.test(value)).map(([where])=>where),[]);
});

test('Macedonian test questions speak in the polite form',()=>{
  const informal=quizzes.mk.filter(question=>/^(?:Наведи|Објасни|Напиши|Опиши|Спореди|Дај|Избери|Одговори|Креирај|Создај)(?!\p{L})|(?<!\p{L})(?:твој\p{L}*|твоја|твое|твои|можеш|треба да си ги поставиш|користиш)(?!\p{L})/u.test(question.question));
  assert.deepEqual(informal.map(question=>question.id),[]);
});
