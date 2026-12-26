const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const run=file=>{const s={AINOW:{}};s.window=s;vm.createContext(s);vm.runInContext(read(file),s,{filename:file});return s;};
const Text=run('assets/prompt-text.js').AINOWPromptText;
const blanks=text=>plain(Text.fields(text)).map(field=>field.blank);
const field=text=>plain(Text.fields(text))[0];
const marks=text=>[...Text.render(text).matchAll(/<mark class="prompt-variable">(.*?)<\/mark>/g)].map(match=>match[1]);
const decode=html=>html.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');

const business=fs.readdirSync(path.join(root,'biz/data')).filter(name=>/^data-/.test(name)&&!/counts|agents|playbooks|situations/.test(name)).flatMap(file=>{
  const {AINOW}=run('biz/data/'+file),module=AINOW[Object.keys(AINOW)[0]];
  return module[Object.keys(module)[0]].flatMap(item=>typeof item.prompt==='string'?[item]:Object.values(item.prompt).map(prompt=>({id:item.id,prompt})));
});
function education(lang){
  const found=[];
  (function walk(value){if(!value||typeof value!=='object')return;if(typeof value.prompt==='string')found.push(value.prompt);else Object.values(value).forEach(walk);})(run(`edu/js/lang/${lang}/prompts.js`).__embeddedPromptsByLang[lang]);
  return found;
}
const lessons=Object.fromEntries(['en','mk','sq'].map(lang=>[lang,education(lang)]));

test('each different blank is listed once, in the order of the text',()=>{
  assert.deepEqual(blanks('A [TOPIC] for [GRADE], again [TOPIC] and [your notes].'),['[TOPIC]','[GRADE]','[your notes]']);
  assert.deepEqual(blanks(''),[]);assert.deepEqual(blanks(undefined),[]);
});
test('numbers, statistics, empty pairs, labels, stage directions and code are not blanks',()=>{
  for(const text of ['[]','[ ]','[38, 27, 43, 3, 9, 82, 10]','[-5, +5]','[1]','[14]','[95%CI 15.2-22.1]','[ROLE: SENIOR AGENT]','[ENTITY: Public Policy Analyst]','[DOMAIN: GOV]','[EXPERTISE: policy, legislation]','[PROPOSAL SUMMARY: Our platform offers scheduling.]','[PAUZË 3 SEKONDA]','[pause]','log10[concentration]'])assert.deepEqual(blanks('Before '+text+' after'),[],text);
});
test('capital letters without a colon are blanks in every language',()=>{
  assert.deepEqual(blanks('[SUBJECT] [ПРЕДМЕТ] [KLASA] [SUBJECT 2]'),['[SUBJECT]','[ПРЕДМЕТ]','[KLASA]','[SUBJECT 2]']);
});
test('a blank has a readable name and an example when the text gives one',()=>{
  const names=[['[SUBJECT]','Subject'],['[ПРЕДМЕТ 2]','Предмет 2'],['[EMRI_MBIEMRI]','Emri mbiemri'],['[SPORT/SKILL]','Sport/skill'],['[TEXT or TOPIC]','Text or topic'],['[Paste the SQL query or schema]','Paste the SQL query or schema'],['[Qëllimi]','Qëllimi']];
  for(const [text,name]of names)assert.deepEqual(field(text),{blank:text,name,hint:'',options:null},text);
  assert.deepEqual(field('[Describe the target company: industry, size]'),{blank:'[Describe the target company: industry, size]',name:'Describe the target company',hint:'industry, size',options:null});
  assert.deepEqual(field('[TOPIC, e.g., Airport / Hospital]'),{blank:'[TOPIC, e.g., Airport / Hospital]',name:'Topic',hint:'e.g., Airport / Hospital',options:null});
  assert.equal(field('[FUT TEMËN, psh. Aeroportit / Spitalit]').name,'Fut temën');
  for(const [text,name,hint]of [['[what happened, for example a late delivery]','What happened','for example a late delivery'],['[што доцни и од кога, на пример договорот, од петок]','Што доцни и од кога','на пример договорот, од петок'],['[çfarë ndodhi, për shembull një vonesë]','Çfarë ndodhi','për shembull një vonesë'],['[the new date]','The new date','']])assert.deepEqual(field(text),{blank:text,name,hint,options:null},text);
});
test('a list of choices comes only from the | sign',()=>{
  assert.deepEqual(field('[Tone: formal | friendly | short]'),{blank:'[Tone: formal | friendly | short]',name:'Tone',hint:'',options:['formal','friendly','short']});
  assert.deepEqual(field('[formal | friendly]').options,['formal','friendly']);
  assert.equal(field('[Tone: formal or friendly]').options,null);
});
test('filling a blank replaces it everywhere and leaves empty ones in place',()=>{
  assert.equal(Text.fill('[TOPIC] and [TOPIC] for [GRADE]',{'[TOPIC]':'Water','[GRADE]':''}),'Water and Water for [GRADE]');
  assert.equal(Text.fill('[TOPIC] for [GRADE]',{'[TOPIC]':'  '}),'[TOPIC] for [GRADE]');
  assert.equal(Text.fill('No blanks',null),'No blanks');
});
test('special characters, line breaks and brackets in a value are kept exactly',()=>{
  for(const value of ["$& $1 $$ $` $'",'first\r\nsecond\n\tthird','see [GRADE]','<b>&amp;</b>']){
    assert.equal(Text.fill('Use [TOPIC].',{'[TOPIC]':value,'[GRADE]':'5'}),'Use '+value+'.');
    assert.equal(Text.template('Use {{topic}}.',{topic:value,GRADE:'5'},'en'),'Use '+value+'.');
  }
  assert.equal(Text.template('{{a}}',{a:'{{b}}',b:'no'},'en'),'{{b}}');
  assert.equal(Text.fill('[1] [ROLE: X]',{'[1]':'no','[ROLE: X]':'no'}),'[1] [ROLE: X]');
});
test('template values replace every name and leave unanswered ones in place',()=>{
  assert.equal(Text.template('{{ who }} and {{who}} about {{topic}} {{constructor}}',{who:'Ana',topic:''},'mk'),'Ana and Ana about {{topic}} {{constructor}}');
});
test('English a and an follow the inserted value',()=>{
  const approach=value=>Text.template('Use a {{x}} approach.',{x:value},'en');
  for(const value of ['Assertive','Empathetic','hourly','honest','MVP','SQL','HR','8-week','11th','"open"','API','E-comm','Onboarding'])assert.equal(approach(value),'Use an '+value+' approach.',value);
  for(const value of ['Direct','unique','user-led','one-time','European','SaaS','UX','B2B','University','high-pressure','10-day','JS','React','Union'])assert.equal(approach(value),'Use a '+value+' approach.',value);
  assert.equal(Text.template('An {{x}} plan. A {{y}} plan.',{x:'Direct',y:'Assertive'},'en'),'A Direct plan. An Assertive plan.');
  assert.equal(Text.template('data {{x}}, a plan, {{x}}',{x:'Assertive'},'en'),'data Assertive, a plan, Assertive');
  assert.equal(approach('Директен'),'Use a Директен approach.');
});
test('other languages keep the words around the value',()=>{
  for(const lang of ['mk','sq'])assert.equal(Text.template('a {{x}} qasje',{x:'Assertive'},lang),'a Assertive qasje');
});
test('the text shown on screen marks exactly the blanks',()=>{
  assert.deepEqual(marks('Sort [3, 1, 2] for [GRADE].\n[ROLE: AGENT]\nlog10[concentration]'),['[GRADE]']);
  assert.match(Text.render('Sort [3, 1, 2].'),/Sort \[3, 1, 2\]\./);
  assert.match(Text.render('For [GRADE]',{'[GRADE]':'<5>'}),/<mark class="prompt-variable">&lt;5&gt;<\/mark>/);
});
test('Business prompts offer only fields a person can fill in',()=>{
  assert.equal(business.length,3270+3*96);
  assert.equal(business.filter(prompt=>/\[[^\]\n]*\]/.test(prompt.prompt)).length,444+3*96);
  const all=business.flatMap(prompt=>plain(Text.fields(prompt.prompt)));
  for(const item of all){assert.match(item.name,item.hint?/\p{L}{2}/u:/\p{L}{4}/u,item.blank);assert.equal(item.options,null);}
  for(const id of ['c-21','c-24','c-57','da-56','sci-16','sci-42','sci-44']){const prompt=business.find(item=>item.id===id);assert.ok(prompt,id);assert.deepEqual(blanks(prompt.prompt).filter(blank=>!/^\[(?:Paste|Describe)/.test(blank)),[],id);}
});
test('Education prompts keep every blank a teacher fills in',()=>{
  for(const [lang,total]of [['en',54],['mk',42],['sq',59]]){
    const bracketed=lessons[lang].filter(text=>/\[[^\]\n]*\]/.test(text));assert.equal(bracketed.length,total,lang);
    for(const text of bracketed){
      const expected=[...new Set(text.match(/\[[^\]\n]*\]/g))].filter(blank=>blank!=='[PAUZË 3 SEKONDA]');assert.deepEqual(blanks(text),expected);
      for(const item of plain(Text.fields(text)))assert.doesNotMatch(item.name,/_|^[\p{Lu}\s/]+$/u,item.blank);
    }
  }
});
test('the marked words on screen and the fields are the same in every bundled text',()=>{
  for(const text of [...business.map(prompt=>prompt.prompt),...Object.values(lessons).flat()]){
    if(!text.includes('[')||Text.blocks(text).some(block=>block.type==='code'))continue;
    assert.deepEqual([...new Set(marks(text).map(decode))].sort(),blanks(text).sort());
  }
});
test('filling every blank leaves none behind',()=>{
  for(const text of [...business.map(prompt=>prompt.prompt),...Object.values(lessons).flat()]){
    const values=Object.fromEntries(blanks(text).map(blank=>[blank,'value']));assert.deepEqual(blanks(Text.fill(text,values)),[]);
  }
});
test('words between two asterisks are shown in bold and copied as they are written',()=>{
  assert.equal(Text.render('- **Before the talk**: what to [find out]'),'<ul><li><strong>Before the talk</strong>: what to <mark class="prompt-variable">[find out]</mark></li></ul>');
  assert.equal(Text.render('Use **[name]** & **two** words.',{'[name]':'Ana <3'}),'<p>Use <strong><mark class="prompt-variable">Ana &lt;3</mark></strong> &amp; <strong>two</strong> words.</p>');
  for(const plain of ['2 ** 3 ** 4','a ** b','****','**open'])assert.equal(Text.render(plain),'<p>'+plain+'</p>',plain);
  assert.equal(Text.fill('**[name]**',{'[name]':'Ana'}),'**Ana**');assert.match(Text.editable('- **Name**: Ana'),/\*\*Name\*\*/);
});
test('numbered points keep their numbers on the page and in the text a person edits',()=>{
  assert.equal(Text.render('Write:\n1. how to begin\n2. how to [end]'),'<p>Write:</p><ol><li>how to begin</li><li>how to <mark class="prompt-variable">[end]</mark></li></ol>');
  assert.equal(Text.render('1. One\n- a point\n\n2) Two\n3) Three'),'<ol><li>One</li></ol><ul><li>a point</li></ul><ol start="2"><li>Two</li><li>Three</li></ol>');
  assert.equal(Text.editable('Write:\n1. how to begin\n2. how to end\n\n- a point'),'Write:\n\n1. how to begin\n2. how to end\n\n• a point');
  assert.equal(Text.editable(Text.editable('4. Four\n5. Five')),'4. Four\n5. Five');
});
test('an answer that ends a sentence is not followed by a second full stop',()=>{
  const put=(text,value,lang='en')=>Text.template(text,{x:value},lang);
  assert.equal(put('I talk to {{x}}. Help me.','a colleague who is late.'),'I talk to a colleague who is late. Help me.');
  assert.equal(put('Goal: {{x}}.','Can we agree?'),'Goal: Can we agree?');
  assert.equal(put('Goal: {{x}}.','a plan'),'Goal: a plan.');
  assert.equal(put('Goal: {{x}}, soon','a plan.'),'Goal: a plan., soon');
  assert.equal(put('Goal: {{y}}.','a plan.'),'Goal: {{y}}.');
});
