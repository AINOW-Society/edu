const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const languages=['en','mk','sq'],levels=['primary','middle','high'];

function education(lang){
  const elements={},addresses=[];
  const element=id=>({id,innerHTML:'',textContent:'',dataset:{},style:{},attributes:{},scrollTop:0,
    classList:{names:new Set(),toggle(name,on){on?this.names.add(name):this.names.delete(name);},contains(name){return this.names.has(name);}},
    addEventListener(){},contains:()=>false,querySelector:selector=>elements[id+' '+selector]||=element(id+' '+selector),querySelectorAll:()=>[],
    attachShadow(){return this.shadowRoot=element(id+' shadow');},focus(){},setAttribute(name,value){this.attributes[name]=String(value);},scrollIntoView(){},remove(){}});
  const document={currentScript:{src:'https://x.test/assets/platform.js'},documentElement:{lang},activeElement:null,addEventListener(){},querySelector:selector=>elements[selector]||=element(selector),querySelectorAll:()=>[],getElementById:id=>elements[id]||=element(id)};
  const s={document,URL,URLSearchParams,Intl,console,TextEncoder,setTimeout(){},clearTimeout(){},addEventListener(){},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},location:{protocol:'file:',href:'file:///edu/index.html',search:'',hash:''},history:{state:null,pushState(){},replaceState(state,title,address){addresses.push(address);}}};
  s.window=s;vm.createContext(s);
  const pages=[...read('edu/index.html').matchAll(/<script defer src="((?:js|views)\/[^"?]+)/g)].map(match=>'edu/'+match[1]);
  const shared=['platform','platform-navigation','prompt-text','prompt-actions','ui','search'].map(name=>`assets/${name}.js`);
  for(const file of [...shared,...['docs','prompts','quizzes','homework','tests','lessons'].map(name=>`edu/js/lang/${lang}/${name}.js`),...pages])vm.runInContext(read(file),s,{filename:file});
  s.embeddedPromptsData=s.__embeddedPromptsByLang?.[lang]||s.embeddedPromptsData;
  const app=vm.runInContext('({App,Router,I18n,AINOWUi})',s);
  app.I18n.lang=lang;
  const view=s.ResourcesView;
  const show=(kind,id)=>{view.draw(kind,id);return elements['view-resources'].innerHTML;};
  return {...app,s,elements,addresses,view,show,maker:s.TestMaker,sheets:s.Sheets,texts:s.SHEET_TEXTS[lang],tests:s.TEST_DATA,homework:s.HOMEWORK_DATA,lessons:s.LESSON_DATA,live:()=>elements['resources-sheet'].shadowRoot.innerHTML,status:()=>elements['#view-resources .ainow-paper-status']};
}
const apps=Object.fromEntries(languages.map(lang=>[lang,education(lang)]));
const escaped=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const strip=html=>html.replace(/<style>[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const count=(html,part)=>html.split(part).length-1;
const setup=(level,topics,amount,more={})=>({level,topics:new Set(topics),amount,open:false,turn:0,dropped:new Set(),...more});
const types=(maker,ids)=>ids.reduce((sum,id)=>({...sum,[maker.find(id).type]:(sum[maker.find(id).type]||0)+1}),{});

test('every age group has six questions on each of its topics, in the agreed mix',()=>{
  const topics={primary:8,middle:11,high:13};
  for(const lang of languages){
    const {maker,tests}=apps[lang];
    assert.equal(tests.length,192);assert.equal(new Set(tests.map(question=>question.id)).size,192);
    for(const level of levels){
      assert.equal(maker.topics(level).length,topics[level],level);
      for(const topic of maker.topics(level))assert.deepEqual(types(maker,tests.filter(question=>question.level===level&&question.topic===topic).map(question=>question.id)),{truth:1,choice:3,match:1,open:1},level+' '+topic);
    }
  }
});
test('homework, lessons and tests say the same in the three languages',()=>{
  const shape=value=>Array.isArray(value)?Array.from(value,shape):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,shape(value[key])])):typeof value==='string'?Boolean(value):value;
  assert.equal(apps.en.homework.length,28);assert.equal(apps.en.lessons.length,12);
  for(const lang of ['mk','sq'])for(const kind of ['tests','homework','lessons']){
    const other=new Map(apps[lang][kind].map(entry=>[entry.id,entry]));
    for(const entry of apps.en[kind]){
      const {title,question,...rest}=entry,{title:otherTitle,question:otherQuestion,...otherRest}=other.get(entry.id);
      assert.deepEqual(shape(otherRest),shape(rest),lang+' '+entry.id);assert.notEqual(otherTitle||otherQuestion,title||question,lang+' '+entry.id);
    }
  }
});
test('facts in a row read as one line: small letters after a comma and no comma after a question mark',()=>{
  for(const lang of languages){
    const {show,sheets,homework,lessons}=apps[lang],lines=[];
    for(const kind of ['homework','lessons'])for(const entry of apps[lang][kind])lines.push(...[...show(kind,entry.id).matchAll(/<small>([^<]+)</g)].map(match=>match[1]));
    for(const sheet of [...homework.map(entry=>sheets.homework(entry,{guidance:true})),...lessons.map(sheets.lesson)])lines.push([...sheet.matchAll(/class="print-hint">([^<]+)</g)].map(match=>match[1]).find(text=>text.includes(', ')));
    assert.ok(lines.length>100);
    assert.deepEqual([...new Set(lines.filter(line=>/[?!.],|, \p{Lu}(?!\p{Lu})/u.test(line)))],[],lang);
  }
});
test('a test covers the chosen topics evenly and mixes the kinds of questions',()=>{
  const {maker}=apps.en;
  for(const level of levels){
    const topics=maker.topics(level);
    for(const amount of maker.amounts){
      const ids=maker.compose(setup(level,topics,amount)),covered=ids.map(id=>maker.find(id).topic);
      assert.equal(ids.length,amount);assert.equal(new Set(ids).size,amount);
      const most=Math.max(...topics.map(topic=>covered.filter(name=>name===topic).length)),least=Math.min(...topics.map(topic=>covered.filter(name=>name===topic).length));
      assert.ok(most-least<=1,level+' '+amount);
      const mix=types(maker,ids);assert.ok(mix.truth>=1&&mix.match>=1&&mix.choice>=amount*.4,level+' '+amount+' '+JSON.stringify(mix));assert.equal(mix.open,undefined);
    }
    const three=maker.compose(setup(level,topics.slice(0,3),10));assert.deepEqual([...topics.slice(0,3).map(topic=>three.filter(id=>maker.find(id).topic===topic).length)],[4,3,3]);
  }
});
test('open questions take a fifth of the test and only when the teacher wants them',()=>{
  const {maker}=apps.en,topics=maker.topics('middle');
  for(const [amount,open]of [[5,1],[10,2],[15,3],[20,4]]){
    const mix=types(maker,maker.compose(setup('middle',topics,amount,{open:true})));
    assert.equal(mix.open,open);assert.equal(Object.values(mix).reduce((sum,value)=>sum+value,0),amount);
  }
});
test('only lengths that the chosen topics can fill are offered',()=>{
  const {maker}=apps.en,topics=maker.topics('primary');
  assert.deepEqual([...maker.possible(setup('primary',topics.slice(0,1),10))],[5]);
  assert.deepEqual([...maker.possible(setup('primary',topics.slice(0,2),10))],[5,10]);
  assert.deepEqual([...maker.possible(setup('primary',topics,10))],[5,10,15,20]);
  assert.deepEqual([...maker.possible(setup('primary',[],10))],[]);
  assert.equal(maker.compose(setup('primary',topics.slice(0,1),10)).length,5,'the longest one that is possible');
});
test('a swapped question makes room for another one on the same topic and comes back only at the end',()=>{
  const {maker}=apps.en,plan=setup('middle',maker.topics('middle').slice(0,3),10),ids=maker.compose(plan),first=ids[0],topic=maker.find(first).topic;
  const seen=[first];let now=ids;
  for(let turn=0;turn<2&&seen.length<5;turn++){
    const next=maker.swap(plan.dropped,plan,now,now[0]);assert.equal(next.length,now.length);assert.deepEqual(next.slice(1),now.slice(1),'all others stay');
    assert.ok(!seen.includes(next[0])||seen.length>=2,'a new one');assert.equal(maker.find(next[0]).topic,topic);
    if(!seen.includes(next[0]))seen.push(next[0]);now=next;
  }
  const whole=setup('primary',maker.topics('primary').slice(0,1),5),every=maker.compose(whole);
  assert.equal(maker.swap(whole.dropped,whole,every,every[0]),null,'nothing left to swap with');
});
test('the letters are mixed the same way every time and the second version differs from the first',()=>{
  for(const lang of languages){
    const {maker}=apps[lang],letters={};
    for(const question of apps[lang].tests.filter(item=>item.options||item.pairs)){
      const a=[...maker.order(question)],b=[...maker.order(question,'B')],size=(question.options||question.pairs).length;
      assert.deepEqual([...a].sort(),[...Array(size).keys()]);assert.deepEqual(a,[...maker.order(question)]);
      assert.notDeepEqual(a,b,question.id);assert.deepEqual(a,[...apps.en.maker.order(question)],'the same in every language');
      if(question.pairs)for(const order of [a,b])assert.notDeepEqual(order,[...Array(size).keys()],question.id+' would be answered from top to bottom');
      else (letters[size]??=Array(size).fill(0))[a.indexOf(0)]++;
    }
    for(const [size,places]of Object.entries(letters)){const all=places.reduce((sum,value)=>sum+value,0);for(const place of places)assert.ok(Math.abs(place-all/size)<=levels.length,lang+' '+places.join());}
  }
});
test('the finished test is numbered through, grouped by kind and fits its answer page',()=>{
  for(const lang of languages){
    const {maker,sheets,texts,AINOWUi}=apps[lang];
    for(const level of levels)for(const version of ['','B']){
      const ids=maker.compose(setup(level,maker.topics(level),20,{open:true})),html=sheets.test(ids,{level,versions:Boolean(version),answers:true}),words=strip(html);
      const parts=html.split('<div class="print-module').slice(1),exams=parts.filter(part=>!part.startsWith(' is-key')&&!part.includes('is-key')),keys=parts.filter(part=>part.slice(0,60).includes('is-key'));
      assert.equal(exams.length,version?2:1);assert.equal(keys.length,version?2:1);
      assert.doesNotMatch(words,/undefined|\[object|\{\w+\}/);
      for(const [index,exam]of exams.entries()){
        const letterSet=lang==='mk'?['А','Б','В','Г']:['A','B','C','D'];
        const groups=maker.arrange(ids,index?'B':'');assert.deepEqual([...groups.map(group=>group.type)],['truth','choice','match','open']);
        assert.deepEqual([...groups.flatMap(group=>group.questions.map(item=>item.number))],[...ids.map((_,place)=>place+1)]);
        for(const group of groups)assert.equal(count(exam,escaped(texts['group.'+group.type])),1);
        const total=ids.reduce((sum,id)=>sum+maker.points(maker.find(id)),0);assert.ok(strip(exam).includes(texts.pointsOf.replace('{n}',AINOWUi.number(lang,total))));
        for(const {question,number}of groups.flatMap(group=>group.questions)){
          assert.ok(exam.includes(`<b>${number}.</b>`));assert.ok(exam.includes(escaped(question.question)),question.id);assert.ok(!exam.includes(escaped(question.why||question.sample)),'no answer on the test');
          if(question.options){
            const place=exam.indexOf(escaped(question.question)),order=maker.order(question,index?'B':'');
            const places=order.map(option=>exam.indexOf('<span>'+escaped(question.options[option])+'</span>',place));assert.ok(places.every(value=>value>0));assert.deepEqual([...places].sort((a,b)=>a-b),[...places]);
            const right=letterSet[order.indexOf(0)];assert.ok(strip(keys[index]).includes(`${number}. ${right}. ${question.options[0]}`),question.id);
          }
          if(question.pairs){const order=maker.order(question,index?'B':''),letters=question.pairs.map((_,pair)=>letterSet[order.indexOf(pair)]).join(', ');assert.ok(strip(keys[index]).includes(letters),question.id);}
          if(question.type==='open'){assert.ok(keys[index].includes(escaped(question.sample)));for(const line of question.give)assert.ok(keys[index].includes(escaped(line)));}
          else assert.ok(keys[index].includes(escaped(question.why)));
        }
      }
    }
  }
});
test('points and time follow from the questions',()=>{
  const {maker}=apps.en,of=(type,more)=>({type,...more});
  assert.equal(maker.points(of('truth')),1);assert.equal(maker.points(of('choice')),1);assert.equal(maker.points(of('match',{pairs:[1,2,3,4]})),4);assert.equal(maker.points(of('open',{give:['a','b']})),2);
  for(const level of levels)for(const amount of maker.amounts){const minutes=maker.minutes(maker.compose(setup(level,maker.topics(level),amount)));assert.equal(minutes%5,0);assert.ok(minutes>=amount&&minutes<=amount*2.5,level+' '+amount+' '+minutes);}
});
test('every homework sheet prints for students and keeps the solution on the page for the teacher',()=>{
  for(const lang of languages){
    const {homework,sheets,texts}=apps[lang];
    for(const sheet of homework){
      const html=sheets.homework(sheet,{guidance:true}),[student,teacher]=html.split('<div class="print-module').slice(1),words=strip(student);
      for(const text of [sheet.title,sheet.intro,...sheet.steps,...sheet.fields.map(field=>field.label),...(sheet.read?[sheet.read.title]:[]),texts['ai.'+sheet.ai]])assert.ok(words.includes(text.replace(/\s+/g,' ')),lang+' '+sheet.id+' '+text);
      for(const field of sheet.fields){
        const part=student.slice(student.indexOf(escaped(field.label)));
        if(field.lines)assert.ok(count(part,'<i>')>=field.lines);else assert.match(part,field.draw?/class="print-space"/:/<table class="print-grid"/);
      }
      assert.match(teacher.slice(0,40),/print-new-page/);
      for(const text of [sheet.goal,...sheet.good,sheet.easier,sheet.harder,sheet.talk,...sheet.points.map(([what])=>what)]){assert.ok(teacher.includes(escaped(text)),lang+' '+sheet.id);assert.ok(!student.includes(escaped(text)),lang+' '+sheet.id+' gives the solution away');}
      assert.equal(count(sheets.homework(sheet,{guidance:false}),'<div class="print-module'),1);
      assert.doesNotMatch(strip(html),/undefined|\[object|\{\w+\}/);
    }
  }
});
test('every lesson plan has its steps, answers, cards and texts, each on the right page',()=>{
  for(const lang of languages){
    const {lessons,homework,sheets}=apps[lang];
    for(const lesson of lessons){
      const pages=sheets.lesson(lesson).split('<div class="print-module').slice(1),[plan,...rest]=pages;
      for(const text of [lesson.title,...lesson.goals,...lesson.need,...lesson.steps.flatMap(step=>[step.title,step.text]),...(lesson.answers||[]),lesson.mistakes,lesson.longer,homework.find(sheet=>sheet.id===lesson.homework).title])assert.ok(plan.includes(escaped(text)),lang+' '+lesson.id+' '+text.slice(0,60));
      assert.equal(rest.length,(lesson.cards?1:0)+(lesson.read?1:0));
      for(const page of rest)assert.match(page.slice(0,40),/print-new-page/);
      if(lesson.cards){const page=rest[0];for(const card of lesson.cards)assert.ok(page.includes(escaped(card)));assert.match(page,/<table class="print-cards"/);}
      if(lesson.read)assert.ok(rest.at(-1).includes(escaped(lesson.read.title)));
      assert.doesNotMatch(strip(pages.join('')),/undefined|\[object|\{\w+\}/);
    }
  }
});
test('the page opens with a finished sheet in every kind',()=>{
  for(const lang of languages){
    const {view,show,live,texts,status}=education(lang);
    for(const kind of view.kinds){
      const html=show(kind),words=strip(html);
      assert.equal(count(html,'<h1'),1);assert.match(html,new RegExp('href="#/resources/'+kind+'" aria-current="page"'));assert.equal(count(html,'aria-current="page"'),1);
      for(const other of view.kinds)assert.ok(html.includes('href="#/resources/'+other+'"'));
      assert.ok(strip(live()).length>300,lang+' '+kind);
      assert.match(html,/data-ui-action="save"/);assert.match(html,/data-ui-action="word"/);assert.match(html,/data-ui-action="print"/);
      assert.doesNotMatch(html,/<details|aria-expanded| style=|onclick=|undefined|\[object|\{\w+\}/);assert.doesNotMatch(words,/(?:level|step|missing|paper|group|topic|ai|devices)\.[a-z]/);
      assert.ok(words.includes(texts[kind]));
    }
    assert.equal(view.kinds.join(),'tests,homework,lessons,guide,prompts');
    for(const kind of [undefined,'missing'])assert.match(show(kind),/href="#\/resources\/tests" aria-current="page"/);
    assert.ok(status);
  }
});
test('the ready test has ten questions for grades 6 to 9 and every choice changes the sheet at once',()=>{
  for(const lang of languages){
    const {view,show,live,maker,elements}=education(lang);
    show('tests');assert.equal(view.level,'middle');assert.equal(view.test.ids.length,10);const first=strip(live());
    view.actions.choose('level:high');assert.equal(view.level,'high');assert.notEqual(strip(live()),first);assert.equal(view.test.ids.length,10);assert.ok(view.test.ids.every(id=>id.startsWith('high-')));
    view.actions.choose('amount:15');assert.equal(view.test.ids.length,15);
    const topics=[...view.test.topics];view.actions.check('topic:'+topics[0],{checked:false});assert.ok(view.test.ids.every(id=>maker.find(id).topic!==topics[0]));
    view.actions.check('option:open',{checked:true});assert.ok(view.test.ids.some(id=>maker.find(id).type==='open'));
    view.actions.check('option:versions',{checked:true});assert.ok(strip(live()).includes(strip(live()).match(lang==='mk'?/група Б/:lang==='sq'?/grupi B/:/version B/)?.[0]||'missing'));
    assert.ok(elements['resources-questions'].innerHTML.includes('data-ui-action="swap"'));
  }
});
test('a sentence that may be wrong is never listed like advice',()=>{
  for(const [lang,ask]of [['en','True or false?'],['mk','Точно или неточно?'],['sq','E saktë apo e gabuar?']]){
    const {view,show,maker}=education(lang),rows=show('tests').split('id="resources-questions"')[1].split('<li>').slice(1);assert.equal(rows.length,view.test.ids.length);
    const asked=rows.filter(row=>row.includes(ask)).length;assert.ok(asked>0,lang);
    assert.equal(asked,view.test.ids.filter(id=>maker.find(id).type==='truth').length,lang);
  }
});
test('another age group never leaves the teacher with an empty test',()=>{
  const {view,show}=education('en');show('tests');view.actions.choose('level:high');
  view.actions.clear();view.actions.check('topic:history',{checked:true});assert.ok(view.test.ids.every(id=>id.startsWith('high-history')));
  view.actions.choose('level:primary');assert.ok(view.test.ids.length>=5&&view.test.ids.every(id=>id.startsWith('primary-')));
});
test('swapping and taking out a question changes only that question and says so',()=>{
  for(const lang of languages){
    const {view,show,status,texts}=education(lang);show('tests');
    const before=[...view.test.ids],id=before[3];view.actions.swap(id);
    assert.equal(view.test.ids.length,10);assert.notEqual(view.test.ids[3],id);assert.deepEqual([...view.test.ids].filter((_,index)=>index!==3),before.filter((_,index)=>index!==3));assert.match(status().textContent,/\p{L}/u);
    const gone=view.test.ids[0];view.actions.remove(gone);assert.equal(view.test.ids.length,9);assert.ok(!view.test.ids.includes(gone));
    view.actions.choose('amount:10');assert.equal(view.test.ids.length,10);assert.ok(!view.test.ids.includes(gone),'what the teacher took out stays out');
    const now=view.test.ids.join();view.actions.again();assert.notEqual(view.test.ids.join(),now);assert.equal(view.test.ids.length,10);
    for(const topic of [...view.test.topics])view.actions.check('topic:'+topic,{checked:false});
    assert.equal(view.sheet(),'');view.actions.word();assert.equal(status().textContent,texts['missing.tests']);assert.ok(status().classList.contains('is-problem'));
  }
});
test('a homework sheet or a lesson has its own address and its age group follows',()=>{
  for(const lang of languages){
    const {view,show,live,homework,lessons,addresses}=education(lang);
    const sheet=homework.find(item=>item.level==='high'),lesson=lessons.find(item=>item.level==='primary');
    show('homework',sheet.id);assert.equal(view.level,'high');assert.ok(strip(live()).includes(sheet.title));
    show('lessons',lesson.id);assert.equal(view.level,'primary');assert.ok(strip(live()).includes(lesson.title));
    const page=show('lessons',lesson.id);assert.ok(page.includes('href="#/resources/homework/'+lesson.homework+'"'));
    const other=lessons.filter(item=>item.level==='primary')[1];view.actions.choose('sheet:'+other.id);assert.ok(strip(live()).includes(other.title));assert.equal(addresses.at(-1),'#/resources/lessons/'+other.id);
    view.actions.choose('level:middle');assert.ok(lessons.some(item=>item.level==='middle'&&strip(live()).includes(item.title)));
    show('homework','missing');assert.ok(strip(live()).length>300);
  }
});
test('when a content file is missing the page still opens and nothing breaks',()=>{
  for(const lang of languages){
    const {s,view,show,live,status,texts}=education(lang);
    for(const list of ['TEST_DATA','HOMEWORK_DATA','LESSON_DATA'])s[list]=[];
    for(const kind of ['tests','homework','lessons']){
      const words=strip(show(kind));assert.ok(words.includes(texts[kind]));assert.doesNotMatch(words,/undefined|\{\w+\}/);assert.equal(strip(live()),texts['missing.'+kind]);
      view.actions.choose('level:high');for(const name of ['save','word','print'])view.actions[name]();assert.equal(status().textContent,texts['missing.'+kind]);
    }
  }
});
test('a question the teacher took out stays out however often the others are swapped',()=>{
  for(const lang of languages){
    const {view,show}=education(lang);show('tests');
    const gone=view.test.ids[2];view.actions.remove(gone);
    for(let turn=0;turn<30;turn++){
      view.actions.swap(view.test.ids[turn%view.test.ids.length]);
      assert.equal(view.test.ids.length,9,lang+' turn '+turn);assert.ok(!view.test.ids.includes(gone),lang+' turn '+turn);
    }
  }
});
test('a question that was taken out goes back to its place with one press',()=>{
  for(const lang of languages){
    const {view,show,status,texts,elements}=education(lang);show('tests');
    const before=[...view.test.ids],gone=before[4],place=view.place(gone);view.actions.remove(gone);
    assert.ok(elements['resources-questions'].innerHTML.includes('data-ui-action="back"'),lang);assert.ok(elements['resources-questions'].innerHTML.includes(escaped(texts.back)),lang);
    view.actions.back();
    assert.deepEqual([...view.test.ids],before);assert.equal(view.test.amount,10);assert.equal(view.test.undo,null);assert.ok(!view.test.removed.has(gone));
    assert.ok(status().textContent.startsWith(texts.returned.replace('{n}',place)),lang);assert.ok(!elements['resources-questions'].innerHTML.includes('data-ui-action="back"'),lang);
    view.actions.back();assert.deepEqual([...view.test.ids],before);
    view.actions.remove(gone);view.actions.swap(view.test.ids[0]);assert.equal(view.test.undo,null);assert.ok(!elements['resources-questions'].innerHTML.includes('data-ui-action="back"'),lang+': after a swap there is nothing to put back');
  }
});
test('the status counts the pages and says which are for the pupils and which for the teacher',()=>{
  for(const lang of languages){
    const {view,show,texts,AINOWUi}=education(lang);show('tests');
    const sheet=view.sheet(),whose=parts=>{view.counted={sheet,parts};return view.whose(sheet);};
    const split=whose([{pages:2,teacher:false},{pages:1,teacher:true}]);
    assert.ok(view.facts(sheet).includes(AINOWUi.count(lang,'pages',3)),lang);
    assert.ok(split.startsWith(texts['for.pupils.many'].replace('{a}',1).replace('{b}',2)),lang);assert.ok(split.toLowerCase().includes(texts['for.you'].replace('{a}',3).toLowerCase()),lang);assert.ok(!split.includes(texts.long),lang);
    assert.equal(whose([{pages:1,teacher:false}]),'',lang+': one page needs no split');
    assert.ok(whose([{pages:8,teacher:false},{pages:2,teacher:true}]).includes(texts.long),lang+': ten pages get a note');
    assert.doesNotMatch(split+view.facts(sheet),/undefined|\{\w+\}/);
  }
});
test('every word of the page exists in three languages and in the right script',()=>{
  const texts=apps.en.s.SHEET_TEXTS,keys=Object.keys(texts.en).sort();
  for(const lang of languages){
    assert.deepEqual(Object.keys(texts[lang]).sort(),keys);
    for(const key of keys){
      const text=texts[lang][key];assert.ok(typeof text==='string'&&text.trim(),lang+' '+key);assert.doesNotMatch(text,/залеп|…\.|[—→!]/i,lang+' '+key);
      if(lang==='mk')assert.match(text,/[а-ш]/i,key);else assert.doesNotMatch(text,/[а-ш]/i,key);
      if(lang!=='en')assert.notEqual(text,texts.en[key],lang+' '+key);
      assert.deepEqual(plain(text.match(/\{\w+\}/g)),plain(texts.en[key].match(/\{\w+\}/g)),lang+' '+key);
    }
    for(const topic of new Set(apps.en.tests.map(question=>question.topic)))assert.ok(texts[lang]['topic.'+topic],topic);
  }
});
