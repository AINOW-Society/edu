const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const languages=['en','mk','sq'];
const strip=html=>html.replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const count=(html,part)=>html.split(part).length-1;

function guide(lang){
  const elements={},stored=[];
  const element=id=>({id,innerHTML:'',textContent:'',dataset:{},listeners:{},focused:0,addEventListener(type,listener){(this.listeners[type]||=[]).push(listener);},contains:()=>true,querySelector:selector=>elements[id+' '+selector]||=element(id+' '+selector),focus(){this.focused++;}});
  const document={currentScript:{src:'https://x.test/assets/platform.js'},documentElement:{lang},activeElement:null,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>elements[id]||=element(id)};
  const localStorage={getItem:()=>null,setItem:key=>stored.push(key),removeItem(){}};
  const sandbox={document,localStorage,URL,URLSearchParams,Intl,console,setTimeout(){},clearTimeout(){},addEventListener(){},location:{protocol:'file:',href:'file:///edu/index.html',search:'',hash:''},history:{pushState(){},replaceState(){}}};
  sandbox.window=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/prompt-text.js','assets/prompt-actions.js','assets/ui.js',`edu/js/lang/${lang}/docs.js`,`edu/js/lang/${lang}/quizzes.js`,'edu/views/guide.js','edu/js/i18n.js','edu/js/engine.js','edu/js/router.js','edu/js/app.js'])vm.runInContext(read(file),sandbox,{filename:file});
  const app=vm.runInContext('({App,Router,I18n,DOCS_DATA,QUIZ_DATA,AINOWUi})',sandbox);app.I18n.lang=lang;
  const show=(...place)=>{app.Router.show(...place);return elements['view-guide'].innerHTML;};
  const press=(action,value)=>{const target={dataset:{uiAction:action,uiValue:value},closest:()=>target,tagName:'BUTTON'};for(const listener of elements['view-guide'].listeners.click)listener({target});return elements['view-guide'].innerHTML;};
  return {...app,context:sandbox,elements,stored,show,press,chapters:app.Router.guideIds().map(id=>app.DOCS_DATA.find(chapter=>chapter.id===id))};
}
const guides=Object.fromEntries(languages.map(lang=>[lang,guide(lang)]));
const whole=['history','applications'];

test('the contents page shows all 25 chapters with one sentence and every topic as a link',()=>{
  for(const lang of languages){
    const {show,chapters,I18n}=guides[lang],html=show(),words=strip(html);
    assert.equal(chapters.length,25);assert.equal(count(html,'<h1'),1);assert.equal(count(html,'<h2'),4);assert.equal(count(html,'<h3'),25);
    for(const chapter of chapters){
      assert.ok(html.includes('href="#/guide/'+chapter.id+'"'),lang+': '+chapter.id);
      assert.ok(words.includes(chapter.title),lang+': '+chapter.id);
      assert.match(chapter.text,/^\p{Lu}.{25,170}\.$/u,lang+': '+chapter.id);assert.ok(words.includes(chapter.text),lang+': '+chapter.id);
      for(const topic of chapter.items){assert.ok(html.includes('href="#/guide/'+chapter.id+'/'+topic.id+'"'),lang+': '+topic.id);assert.ok(words.includes(topic.title),lang+': '+topic.title);}
    }
    for(const group of ['foundations','practice','reference','university'])assert.ok(words.includes(I18n.t('guide.cat.'+group))&&words.includes(I18n.t('guide.cat.'+group+'.text')),lang+': '+group);
    assert.match(html,/<a class="ainow-button" href="#\/guide\/intro">/);
    assert.doesNotMatch(html,/<details|aria-expanded|role="tab|\shidden[\s>=]| style=/);
  }
});

test('no text on a guide page is a raw key and nothing uses the old look',()=>{
  for(const lang of languages){
    const {show,chapters}=guides[lang];
    for(const chapter of [null,...chapters])for(const topic of chapter?chapter.items:[null]){
      const html=show(chapter?.id,topic?.id);
      assert.doesNotMatch(strip(html),/(?:guide|learning|widget)\.[a-z]+(?:\.|$)|\{\{|undefined|null|\[object/,lang+': '+chapter?.id+' '+topic?.id);
      assert.doesNotMatch(html,/ style=|onclick=|oninput=|guide-(?:container|tabs|watermark|title)|<details/,lang+': '+chapter?.id+' '+topic?.id);
    }
  }
});

test('a topic page has its title as the only h1, a way back, the topics of its chapter and its neighbours',()=>{
  for(const lang of languages){
    const {show,chapters,I18n,AINOWUi}=guides[lang],topics=chapters.flatMap(chapter=>whole.includes(chapter.id)?[{chapter,title:chapter.title,href:'#/guide/'+chapter.id}]:chapter.items.map(item=>({chapter,item,title:item.title,href:'#/guide/'+chapter.id+'/'+item.id})));
    for(const [index,place]of topics.entries()){
      const html=show(place.chapter.id,place.item?.id),where=lang+': '+place.href;
      assert.equal(count(html,'<h1'),1,where);assert.equal(strip(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]),place.title.trim(),where);
      assert.match(html,/class="ainow-back" href="#\/guide"/,where);
      for(const topic of place.chapter.items)assert.ok(html.includes('href="#/guide/'+place.chapter.id+'/'+topic.id+'"'),where);
      assert.equal(count(html.match(/<nav class="ainow-toc[\s\S]*?<\/nav>/)[0],'aria-current="page"'),place.item?1:0,where);
      const nav=html.match(/<nav class="ainow-reading-nav[\s\S]*?<\/nav>/)[0],before=topics[index-1],after=topics[index+1];
      if(before){assert.ok(nav.includes('href="'+before.href+'" rel="prev"'),where);assert.ok(strip(nav).includes(before.title.trim()),where);}else assert.ok(!nav.includes('rel="prev"'),where);
      if(after){assert.ok(nav.includes('href="'+after.href+'" rel="next"'),where);assert.ok(strip(nav).includes(after.title.trim()),where);}
      const minutes=strip(html.match(/class="ainow-page-meta">(.*?)<\/p>/s)[1]);
      assert.match(minutes,/\d/,where);if(place.item)assert.ok(minutes.includes(place.chapter.title),where);
      assert.ok([1,2,3,4,5,6].some(value=>minutes.includes(AINOWUi.count(lang,'minutes',value))),where+': '+minutes);
    }
  }
});

test('headings on every guide page go down one level at a time',()=>{
  for(const lang of languages){
    const {show,chapters}=guides[lang];
    for(const chapter of chapters)for(const topic of chapter.items){
      const levels=[...show(chapter.id,topic.id).matchAll(/<h([1-6])/g)].map(match=>+match[1]);
      assert.equal(levels[0],1);levels.forEach((level,index)=>assert.ok(!index||level<=levels[index-1]+1&&level>1,lang+': '+chapter.id+' '+topic.id+': '+levels));
    }
  }
});

test('a chapter address opens its first topic, a wrong topic opens the chapter and a wrong chapter the contents with an explanation',()=>{
  const missing=new Set();
  for(const lang of languages){
    const {show,Router,DOCS_DATA}=guides[lang],title=html=>strip(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]);
    assert.equal(title(show('definition')),DOCS_DATA.find(chapter=>chapter.id==='definition').items[0].title);
    assert.deepEqual(plain(Router.current),{section:'definition',item:'def-ai'});
    assert.equal(title(show('definition','missing')),DOCS_DATA.find(chapter=>chapter.id==='definition').items[0].title);
    show('history');assert.deepEqual(plain(Router.current),{section:'history',item:null});
    const contents=show(),wrong=show('missing');
    assert.equal(count(wrong,'<h3'),25);assert.notEqual(wrong,contents);missing.add(strip(wrong.match(/class="ainow-notice[\s\S]*?<\/div>/)[0]));
    assert.doesNotMatch(contents,/ainow-notice/);assert.equal(Router.current,null);
  }
  assert.equal(missing.size,3);
});

test('a chapter that is read whole shows all its parts and an address of one part goes to it',()=>{
  for(const lang of languages){
    const {show,DOCS_DATA,Router}=guides[lang];
    for(const id of whole){
      const chapter=DOCS_DATA.find(item=>item.id===id),part=chapter.items[2],html=show(id,part.id);
      for(const item of chapter.items){assert.ok(html.includes('id="topic-'+item.id+'"'),lang+': '+item.id);assert.ok(strip(html).includes(strip(item.content).slice(0,60)),lang+': '+item.id);}
      assert.equal(Router.show(id,part.id).id,'topic-'+part.id);assert.equal(Router.show(id),undefined);assert.equal(Router.show(id,'missing'),undefined);
    }
  }
});

test('the last topic of every chapter ends with three open questions and no other topic does',()=>{
  for(const lang of languages){
    const {show,chapters,QUIZ_DATA,I18n,Router}=guides[lang];
    for(const chapter of chapters){
      const questions=QUIZ_DATA[chapter.id],last=show(chapter.id,chapter.items.at(-1).id);
      assert.equal(questions.length,3);assert.equal(count(last,'class="ainow-question"'),3,lang+': '+chapter.id);assert.ok(strip(last).includes(I18n.t('learning.check.title')));
      assert.doesNotMatch(last,/is-right|is-wrong/);
      for(const question of questions){
        assert.ok(strip(last).includes(question.question),question.id);
        const values=[...last.matchAll(new RegExp('data-ui-action="choose" data-ui-value="'+question.id+':(\\d)"','g'))].map(match=>+match[1]);
        assert.deepEqual(values,plain(Router.optionOrder(question,Object.values(QUIZ_DATA).flat())),question.id);
      }
      if(!whole.includes(chapter.id))for(const topic of chapter.items.slice(0,-1))assert.equal(count(show(chapter.id,topic.id),'class="ainow-question"'),0,topic.id);
    }
  }
});

test('an answer is marked at once in words, the right one is named and nothing is stored',()=>{
  for(const lang of languages){
    const {show,press,chapters,QUIZ_DATA,AINOWUi,stored,elements}=guides[lang],reasons=new Set();
    for(const chapter of chapters){
      const [first,second]=QUIZ_DATA[chapter.id],topic=chapter.items.at(-1).id;
      show(chapter.id,topic);press('choose',first.id+':0');
      const part=(question,name)=>elements['question-'+question.id+' '+name],right=part(first,'.ainow-choices').outerHTML;
      assert.equal(count(right,'is-right'),1);assert.equal(count(right,'is-wrong'),0);assert.ok(strip(right).includes(AINOWUi.text(lang,'right')));assert.equal(part(first,'[aria-pressed=true]').focused>0,true);
      for(const question of QUIZ_DATA[chapter.id]){assert.match(question.why,/^[“„]?\p{Lu}.{40,240}[.”“]$/u,lang+': '+question.id);reasons.add(question.why);}
      assert.ok(part(first,'[role=status]').textContent.endsWith(first.why),first.id);assert.ok(!part(first,'[role=status]').textContent.includes('{'));
      press('choose',second.id+':1');
      const wrong=part(second,'.ainow-choices').outerHTML;
      assert.equal(count(wrong,'is-right'),1);assert.equal(count(wrong,'is-wrong'),1);
      for(const word of ['wrong','rightAnswer'])assert.ok(strip(wrong).includes(AINOWUi.text(lang,word)));
      const words=part(second,'[role=status]').textContent;assert.ok(words.includes(second.options[0].replace(/\.$/,''))&&words.endsWith(second.why)&&!words.includes('..'),second.id+': '+words);assert.doesNotMatch(wrong,/data-ui-action/);
      assert.doesNotMatch(show(chapter.id,topic),/is-right|is-wrong/);
    }
    assert.equal(reasons.size,75);assert.deepEqual(stored,[]);
  }
});

test('the right answer stands on every letter equally often and in the same place in all languages',()=>{
  const {Router,QUIZ_DATA}=guides.en,all=Object.values(QUIZ_DATA).flat(),places=[0,0,0,0],orders=new Set();
  for(const question of all){
    const order=plain(Router.optionOrder(question,all));assert.deepEqual([...order].sort(),[0,1,2,3]);places[order.indexOf(0)]++;orders.add(order.join());
    for(const lang of ['mk','sq']){const own=Object.values(guides[lang].QUIZ_DATA).flat();assert.deepEqual(plain(guides[lang].Router.optionOrder(own.find(item=>item.id===question.id),own)),order,question.id);}
  }
  assert.ok(Math.max(...places)-Math.min(...places)<=1,places.join());assert.ok(orders.size>=12,String(orders.size));
});

test('the menu lists every chapter under its group and marks the open one',()=>{
  for(const lang of languages){
    const {Router,chapters}=guides[lang];const html=Router.menu('prompts');
    assert.equal(count(html,'<nav'),4);assert.equal(count(html,'<a '),25);assert.equal(count(html,'aria-current="page"'),1);
    assert.match(html,/href="#\/guide\/prompts" aria-current="page"/);
    for(const chapter of chapters)assert.ok(strip(html).includes(chapter.title),lang+': '+chapter.id);
    assert.equal(count(Router.menu(),'aria-current'),0);
  }
});

test('the open chapter is scrolled into the visible part of the menu and nothing else moves',()=>{
  const {Router,context}=guides.en;
  const place=(top,start=0)=>{
    const list={scrollTop:start,getBoundingClientRect:()=>({top:60,bottom:660})},open=top===null?null:{closest:()=>list,getBoundingClientRect:()=>({top,bottom:top+44})};
    const old=context.document.querySelector;context.document.querySelector=()=>open;Router.showInMenu();context.document.querySelector=old;return list.scrollTop;
  };
  assert.equal(place(300,20),20);assert.equal(place(null,20),20);
  assert.equal(place(900),900+44-660+Router.menuRoom);assert.equal(place(10,400),400-(60-10)-Router.menuRoom);
});

const words={
  en:'intro 2993b83a,literacy 5c036efc,definition be647d51,functionality 83692c1b,history b51dd155,applications 2db89f13,prompts e92981c9,agents a702c190,glossary 2360af03,roadmap 0f3163d3,architecture 1c38124b,prompt-advanced 85f72b7f,memory-rag e2295627,safety-limits 9711a09a,performance-design 78badb40,agent-advanced 5a4ba303,future-principles a15efaa2,school-context bba92cc6,integrity-feedback 8d9b5824,uni-study 67c57d4d,uni-paper 4e8544c5,uni-sources 3e4a2ece,uni-honest 336c14df,uni-teaching 323cb821,uni-defence 547e787f',
  mk:'intro 714be39f,literacy eb88506e,definition 6178fe9d,functionality 1da7c83b,history 876baed0,applications 625f3064,prompts ffea3ed1,agents 356b3526,glossary 1e565c00,roadmap c57d6bc1,architecture 42376753,prompt-advanced 55d83587,memory-rag 0fd5b0ae,safety-limits 88c7a394,performance-design 39fc4d4d,agent-advanced e03d3fc3,future-principles 6f6ad4c9,school-context b4726a7a,integrity-feedback f3f2c12d,uni-study 9821ff94,uni-paper ed284319,uni-sources 3956bfba,uni-honest eb2214fc,uni-teaching e777bbe0,uni-defence cf66b329',
  sq:'intro 0ce85d6e,literacy 0626e420,definition df3a747f,functionality 90000902,history 22dbe8fb,applications 906cd588,prompts 473428ea,agents 5d562b77,glossary 4e68692c,roadmap 01bda804,architecture a38980c1,prompt-advanced 57b92e86,memory-rag 77f99a5b,safety-limits 517a1fec,performance-design 2d7131c8,agent-advanced fca97ade,future-principles e44446fe,school-context 8f9dee57,integrity-feedback 1504379a,uni-study b2d9a5c3,uni-paper e4bc1e38,uni-sources 2f747156,uni-honest 2e5e8116,uni-teaching 6f6b05f0,uni-defence 68330df3'
};

test('no lesson is cut short in Macedonian or Albanian',()=>{
  const lengths=lang=>Object.fromEntries(guides[lang].chapters.flatMap(chapter=>chapter.items.map(topic=>[chapter.id+'/'+topic.id,strip(topic.content).match(/[\p{L}\p{N}]+/gu).length])));
  const parts=lang=>guides[lang].chapters.flatMap(chapter=>chapter.items.map(topic=>chapter.id+'/'+topic.id+': '+['h2','h3','p','li','div','pre'].map(tag=>tag+' '+count(topic.content,'</'+tag+'>')).join(', ')));
  const english=lengths('en');
  for(const lang of ['mk','sq']){
    assert.deepEqual(Object.entries(lengths(lang)).filter(([topic,length])=>length<english[topic]*.7),[],lang);
    assert.deepEqual(plain(parts(lang)),plain(parts('en')),lang);
  }
});

test('the Macedonian lessons are quoted and spelled the Macedonian way',()=>{
  const texts=guides.mk.chapters.flatMap(chapter=>[[chapter.id,[chapter.title,chapter.text,...(guides.mk.QUIZ_DATA[chapter.id]||[]).flatMap(question=>[question.question,...question.options,question.why])].join(' ')],...chapter.items.map(topic=>[chapter.id+'/'+topic.id,strip(topic.title+' '+topic.content)])]);
  const wrong=/"|(?<!\p{L})'|„[^“]*(?:„|$)|,“|\p{L}—|—\p{L}|(?<!\p{L})(?:(?:на ВИ|ако|за да) и |(?:из|без|раз)[пткфсцчшх]\p{L}*|усмен|подсет|тековност|репозиторим|разбирливоста)/giu;
  assert.deepEqual(plain(texts.flatMap(([where,text])=>[...text.matchAll(wrong)].map(match=>where+': '+text.slice(Math.max(0,match.index-20),match.index+30)))),[]);
});

test('the lessons keep every word while their markup is only plain text parts and the few shared classes',()=>{
  const digest=chapter=>crypto.createHash('sha256').update(chapter.items.map(topic=>topic.id+' '+strip(topic.title+' '+topic.content).match(/[\p{L}\p{N}]+/gu).join(' ').toLowerCase()).join('\n')).digest('hex').slice(0,8);
  for(const lang of languages){
    const {chapters}=guides[lang],kept=Object.fromEntries(words[lang].split(',').map(entry=>entry.split(' ')));
    assert.equal(chapters.flatMap(chapter=>chapter.items).length,85);
    for(const chapter of chapters){
      assert.equal(digest(chapter),kept[chapter.id],lang+': the words of "'+chapter.id+'" changed. If that was on purpose, write '+digest(chapter)+' in the list above.');
      for(const topic of chapter.items){
        const where=lang+': '+chapter.id+'/'+topic.id;
        for(const [,tag,attributes]of topic.content.matchAll(/<([a-z]\w*)([^>]*)>/g)){
          assert.ok(['h2','h3','p','ul','ol','li','strong','em','br','pre','div','a'].includes(tag),where+': '+tag);
          if(tag==='a')assert.match(attributes,/^ href="(?:#\/prompts\/[a-z]+|https:\/\/[^"\s]+" target="_blank" rel="noopener noreferrer)"$/,where);
          else assert.match(attributes,/^(?: class="(?:ainow-note(?: is-problem)?|ainow-pairs)")?$/,where);
        }
        assert.doesNotMatch(topic.title+topic.content,/\p{Extended_Pictographic}/u,where);
        assert.doesNotMatch(strip(topic.content).replace(/\{\{.*?\}\}/g,''),/\p{Lu}{4,} \p{Lu}{4,}/u,where);
        const open=[];
        for(const [,end,tag]of topic.content.matchAll(/<(\/?)([a-z]\w*)/g)){if(tag==='br')continue;if(end)assert.equal(open.pop(),tag,where);else{assert.ok(!(open.at(-1)==='p'&&!['strong','em','a'].includes(tag)),where);open.push(tag);}}
        assert.deepEqual(open,[],where);
      }
    }
  }
});
