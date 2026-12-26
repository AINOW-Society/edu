const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const languages=['en','mk','sq'];

function education(lang){
  const elements={};
  const element=id=>({id,innerHTML:'',textContent:'',dataset:{},style:{},attributes:{},focused:0,
    classList:{names:new Set(),toggle(name,on){on?this.names.add(name):this.names.delete(name);},contains(name){return this.names.has(name);}},
    addEventListener(){},contains(node){return Boolean(node)&&node.parent===id;},querySelector:selector=>elements[id+' '+selector]||=element(id+' '+selector),querySelectorAll:()=>[],
    attachShadow(){return this.shadowRoot=element(id+' shadow');},focus(){this.focused++;},setAttribute(name,value){this.attributes[name]=String(value);},scrollIntoView(){},remove(){}});
  const document={currentScript:{src:'https://x.test/assets/platform.js'},documentElement:{lang},activeElement:null,addEventListener(){},querySelector:selector=>elements[selector]||=element(selector),querySelectorAll:()=>[],getElementById:id=>elements[id]||=element(id)};
  const s={document,URL,URLSearchParams,Intl,console,TextEncoder,setTimeout(){},clearTimeout(){},addEventListener(){},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},location:{protocol:'file:',href:'file:///edu/index.html',search:'',hash:''},history:{pushState(){},replaceState(){}}};
  s.window=s;vm.createContext(s);
  const pages=[...read('edu/index.html').matchAll(/<script defer src="((?:js|views)\/[^"?]+)/g)].map(match=>'edu/'+match[1]);
  for(const file of [...['platform','platform-navigation','prompt-text','prompt-actions','ui','search'].map(name=>`assets/${name}.js`),...['docs','prompts','quizzes','tests','homework','lessons'].map(name=>`edu/js/lang/${lang}/${name}.js`),...pages])vm.runInContext(read(file),s,{filename:file});
  s.embeddedPromptsData=s.__embeddedPromptsByLang?.[lang]||s.embeddedPromptsData;
  const app=vm.runInContext('({App,Router,I18n,DOCS_DATA,QUIZ_DATA,AINOWUi})',s);
  app.I18n.lang=lang;
  const view=s.ResourcesView,printer=s.ResourcePrinter;
  const show=(kind,id)=>{view.draw(kind,id);return elements['view-resources'].innerHTML;};
  const live=()=>elements['resources-sheet'].shadowRoot.innerHTML;
  const status=()=>elements['#view-resources .ainow-paper-status'];
  return {...app,elements,document,view,printer,show,live,status,texts:s.SHEET_TEXTS[lang],prompts:s.PromptsView,guide:s.GuideView,s};
}
const apps=Object.fromEntries(languages.map(lang=>[lang,education(lang)]));
const strip=html=>html.replace(/<style>[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const escaped=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const count=(html,part)=>html.split(part).length-1;
const everything=['open','versions','answers','guidance'];
const choose=(lang,kind,ids,options=everything)=>{
  const {view}=apps[lang];
  view.draw(kind);view.options=new Set(options);
  if(kind==='tests'){view.test.topics=new Set(ids);view.compose();}else view.chosen[kind]=['homework','lessons'].includes(kind)?ids[0]:new Set(ids);
  return view.sheet();
};
const every=(lang,kind)=>{
  const {view,s}=apps[lang];
  if(kind==='tests')return view.levels.map(level=>{view.useLevel(level);return choose(lang,kind,[...s.TestMaker.topics(level)]);});
  if(kind==='homework'||kind==='lessons')return view.entries[kind]().map(entry=>{view.useLevel(entry.level);return choose(lang,kind,[entry.id]);});
  return [choose(lang,kind,view.lists[kind]().map(item=>item.id))];
};
const paper=(lang,kind,ids,forPDF,options)=>{
  const sheet=choose(lang,kind,ids,options),{printer,texts}=apps[lang];
  return printer[forPDF?'pdfHtml':'printHtml'](sheet,texts['paper.'+kind]);
};

function layout(html){
  const box={starts:[0],boxes:[],lines:[],titles:[]};let y=60;
  const body=html.replace(/<style>[\s\S]*?<\/style>/g,'');
  const parts=body.split(/(?=<div class="print-module|<h1 class="print-module-title|<div class="print-item[ "])/);
  for(const part of parts){
    if(part.startsWith('<div class="print-module')){if(/print-new-page/.test(part.slice(0,80)))box.starts.push(y);continue;}
    const text=part.replace(/<[^>]*>/g,' ').trim();if(!text)continue;
    if(part.startsWith('<h1')){box.titles.push({top:y,bottom:y+40});box.lines.push({top:y,bottom:y+40});box.boxes.push({top:y,bottom:y+40});y+=64;continue;}
    const rows=Math.ceil(text.length/60),top=y;
    for(let row=0;row<rows;row++)box.lines.push({top:y+4+row*22,bottom:y+22+row*22});
    y+=rows*22+8;box.boxes.push({top,bottom:y});y+=24;
  }
  return {...box,height:y};
}
const {height,top:above,bottom:below,scale}=apps.en.printer.page,pageHeight=height-above-below;

for(const lang of languages)test('the full '+lang+' prompt selection never needs a canvas over the limit',()=>{
  const {view,printer}=apps[lang],ids=view.lists.prompts().map(choice=>choice.id);
  const page=layout(paper(lang,'prompts',ids,true));
  assert.ok(page.height*scale>65535,'the selection is long enough to break one single canvas: '+page.height*scale);
  assert.equal(page.starts.length,ids.length);
  const pages=printer.planPages(page,pageHeight),canvases=printer.planCanvases(pages,scale);
  assert.ok(pages.length>50);
  for(const canvas of canvases){assert.ok(canvas.height>0);assert.ok(canvas.height*scale<=32000,String(canvas.height*scale));}
  assert.deepEqual(plain(canvases.flatMap(canvas=>canvas.pages)),plain(pages));
  for(const canvas of canvases)for(const item of canvas.pages){assert.ok(item.top>=canvas.top);assert.ok(item.bottom<=canvas.top+canvas.height);}
  for(const item of pages)assert.ok(item.bottom-item.top<=pageHeight&&item.bottom>item.top);
  for(const line of page.lines)assert.equal(pages.filter(item=>line.top>=item.top&&line.bottom<=item.bottom).length,1);
  for(const start of page.starts)assert.ok(pages.some(item=>item.top===start));
});
test('one very long block without any gap is still cut into canvases under the limit',()=>{
  const {printer}=apps.en;
  const pages=printer.planPages({starts:[0],boxes:[{top:0,bottom:90000}],lines:[],titles:[]},pageHeight);
  assert.equal(pages.at(-1).bottom,90000);
  for(const canvas of printer.planCanvases(pages,scale))assert.ok(canvas.height*scale<=32000);
});
test('a page never ends with a title and never leaves a title alone',()=>{
  const {printer}=apps.en;
  const line=(top,bottom)=>({top,bottom});
  const near=printer.planPages({starts:[0],boxes:[line(0,800),line(820,850),line(870,1300)],lines:[line(780,800),line(822,848),line(880,900),line(1200,1290)],titles:[line(820,850)]},pageHeight);
  assert.equal(near[0].bottom,820);
  const lines=[line(10,40)].concat(Array.from({length:60},(_,i)=>line(60+i*22,78+i*22)));
  const tall=printer.planPages({starts:[0],boxes:[line(10,40),line(56,1400)],lines,titles:[line(10,40)]},pageHeight);
  assert.ok(tall[0].bottom>pageHeight*.9,'the text starts under its title');
});
test('every printed page keeps room for the footer and the saved one has the same margins',()=>{
  const {view,printer}=apps.en,perMillimetre=printer.page.height/297;
  for(const kind of view.kinds){
    const html=printer.printHtml(every('en',kind)[0],'Name'),foot=+html.match(/tfoot>tr>td\{height:(\d+)mm/)[1],[,above,side]=html.match(/thead>tr>td\{padding:(\d+)mm (\d+)mm/).map(Number);
    assert.match(html,/<tfoot><tr><td><\/td><\/tr><\/tfoot>/,kind);
    assert.ok(Math.abs(foot*perMillimetre-printer.page.bottom)<2);assert.ok(Math.abs(side*perMillimetre-printer.page.side)<2);assert.equal(above*perMillimetre<printer.page.top,true);
  }
});
test('a sheet that is only a little longer than a page is set tighter, so the last lines do not need a second sheet of paper',()=>{
  const {printer}=apps.en,parts=[pageHeight-1,pageHeight*1.05,pageHeight*1.4,pageHeight*2.05].map(height=>({names:[],getBoundingClientRect:()=>({height}),classList:{add(name){parts.find(part=>part.classList===this).names.push(name);}}}));
  printer.tighten({querySelectorAll:selector=>selector==='.print-module'?parts:[]});
  assert.deepEqual(parts.map(part=>part.names.join()),['','is-tight','','']);
  assert.match(printer.openFrame.toString(),/this\.tighten\(frame\.contentDocument\)/,'printing and saving both use it');
});
test('a row that is the whole question may stay at the end of a page, a row with something under it may not',()=>{
  const {printer}=apps.en,asked=[];
  const paper={querySelectorAll:selector=>{asked.push(selector);return [];},getBoundingClientRect:()=>({top:0}),ownerDocument:{createTreeWalker:()=>({nextNode:()=>null}),createRange:()=>({})}};
  apps.en.s.NodeFilter={SHOW_TEXT:4};printer.measurePages(paper);
  assert.ok(asked.some(selector=>selector.includes('.print-row:first-child:not(:last-child)')));
});
test('each kind of sheet is shown, printed and saved with the same words',()=>{
  for(const lang of languages){
    const {view,printer,live,texts}=apps[lang];
    for(const kind of view.kinds){
      const name=texts['paper.'+kind],sheet=every(lang,kind).at(-1);view.redraw();
      const words=strip(sheet);assert.ok(words.length>200,kind);
      for(const html of [live(),printer.pdfHtml(sheet,name),printer.printHtml(sheet,name)]){assert.ok(strip(html).includes(words),kind);assert.ok(strip(html).startsWith(name),kind);assert.ok(html.includes(printer.styles),kind);}
      const levels=html=>[...html.matchAll(/<h([1-6])/g)].map(match=>+match[1]);
      for(const [html,top]of [[sheet,0],[live(),2]])levels(html).reduce((last,level)=>{assert.ok(level<=last+1&&level>top,lang+' '+kind+' '+last+' '+level);return level;},top);
    }
  }
});
test('every sheet is black on white and brings no formatting of its own',()=>{
  for(const lang of languages){
    const {view,printer,Router,guide}=apps[lang];
    assert.doesNotMatch(printer.styles,/#[0-9a-f]{3,8}\b|var\(|color-mix|gradient|uppercase/i);
    for(const kind of view.kinds)for(const sheet of every(lang,kind)){assert.doesNotMatch(sheet,/ style="/,kind);assert.doesNotMatch(sheet,/\{\{|undefined|\[object|\p{Extended_Pictographic}/u,kind);}
    const chapters=strip(every(lang,'guide')[0]);
    for(const id of Router.guideIds())for(const topic of Router.chapter(id).items)assert.ok(chapters.includes(strip(guide.body(topic).replace(/\{\{[^}]+\}\}/g,''))),lang+' '+topic.id);
  }
});
test('every class of a sheet has a style and every style belongs to something a sheet uses',()=>{
  const {view,printer}=apps.en,classes=html=>[...html.matchAll(/class="([^"]+)"/g)].flatMap(match=>match[1].split(' ')),used=new Set(view.kinds.flatMap(kind=>every('en',kind).flatMap(classes)));
  for(const name of [...classes(printer.printHtml('','x')),...classes(printer.emptyHtml('x')),'is-preview','is-tight'])used.add(name);
  const styled=new Set([...printer.styles.matchAll(/\.([a-z][\w-]*)/g)].map(match=>match[1]));
  assert.deepEqual([...styled].filter(name=>!used.has(name)),[]);
  assert.deepEqual([...used].filter(name=>!styled.has(name)&&!['print-student','is-key','is-problem','ainow-wordmark','ainow-logo-symbol','ainow-logo-text'].includes(name)),[]);
});
test('whole lists can be chosen at once and cleared again, and an empty one says what to do',()=>{
  for(const lang of languages){
    const {view,printer,show,live,status,texts}=education(lang);let made=0;
    printer.save=async()=>{made++;};printer.print=()=>{made++;};printer.word=()=>{made++;};
    for(const kind of ['guide','prompts']){
      show(kind);view.actions.all();assert.equal(view.chosen[kind].size,view.lists[kind]().length);assert.ok(view.sheet());
      view.actions.clear();assert.equal(view.chosen[kind].size,0);assert.equal(view.sheet(),'');assert.equal(strip(live()),texts['missing.'+kind]);
      for(const action of ['save','word','print']){view.actions[action]();assert.equal(status().textContent,texts['missing.'+kind]);assert.ok(status().classList.contains('is-problem'));}
    }
    assert.equal(made,0);
  }
});
test('saving says what happens from the first page to the finished file and runs once at a time',async()=>{
  for(const lang of languages){
    const {view,printer,show,status,texts}=education(lang),said=[],calls=[];let finish;
    printer.save=(sheet,name,kind,progress)=>{calls.push([sheet,name,kind]);progress(2,5);said.push(status().textContent);return new Promise((resolve,reject)=>finish={resolve,reject});};
    show('tests');const sheet=view.sheet();
    const first=view.save();view.save();assert.equal(calls.length,1);assert.deepEqual(plain(calls[0]),[sheet,texts['paper.tests'],'tests']);
    assert.match(said[0],/2.*5/);finish.resolve();await first;assert.equal(status().textContent,texts.ready);assert.ok(!status().classList.contains('is-problem'));
    const log=console.error;console.error=()=>{};const second=view.save();finish.reject(new Error('no memory'));await second;
    assert.equal(calls.length,2);assert.equal(status().textContent,texts.failed);assert.ok(status().classList.contains('is-problem'));
    printer.word=()=>{throw new Error('no memory');};view.word();console.error=log;assert.equal(status().textContent,texts['failed.word']);assert.ok(status().classList.contains('is-problem'));
  }
});
test('a file is named after its content and the local date',()=>{
  const {printer}=apps.mk;
  for(const hour of [0,12,23])for(const ending of ['pdf','docx'])assert.equal(printer.fileName('homework',ending,new Date(2026,0,2,hour,30)),'AINOW-Homework-2026-01-02.'+ending);
});
test('the prompt lists cover every prompt and match the Prompts page',()=>{
  for(const lang of languages){
    const {view,prompts,show,AINOWUi}=apps[lang],list=view.lists.prompts(),all=prompts.all(),fits=id=>all.filter(prompt=>prompts.fits(prompt,id));
    assert.deepEqual(plain(all.filter(prompt=>!list.some(({id})=>prompts.fits(prompt,id))).map(prompt=>prompt.title)),[]);
    assert.equal(new Set(list.map(choice=>choice.id)).size,list.length);
    const page=show('prompts');
    for(const {id,label}of list){assert.ok(page.includes(escaped(label)),id);assert.ok(page.includes(AINOWUi.count(lang,'prompts',fits(id).length)),id);}
    assert.equal(count(paper(lang,'prompts',['primary_lower'],true),'<div class="print-item"'),fits('primary_lower').length);
    assert.equal(count(paper(lang,'prompts',list.map(choice=>choice.id),true),'<div class="print-item"'),all.length,'each prompt is printed once');
  }
});
test('printed dates and the print page follow the chosen language',()=>{
  for(const lang of languages){
    const {printer}=apps[lang];
    assert.equal(printer.date(new Date(2026,2,5)),'5.3.2026');
    const page=printer.documentHtml('<p>x</p>','A & B');
    assert.ok(page.startsWith('<!DOCTYPE html><html lang="'+lang+'"'));assert.ok(page.includes('<title>AINOW - A &amp; B</title>'));
  }
});
test('the Guide remembers its chapter and topic and its menu follows',()=>{
  const {Router}=education('mk');
  Router.show('intro');assert.deepEqual(plain(Router.current),{section:'intro',item:Router.chapter('intro').items[0].id});
  Router.show('intro','how-to-use');assert.deepEqual(plain(Router.current),{section:'intro',item:'how-to-use'});
  const open=id=>Router.menu(id).match(/<a class="ainow-menu-item" href="([^"]+)" aria-current="page"/)[1];
  assert.equal(open('intro'),'#/guide/intro');assert.equal(open('prompts'),'#/guide/prompts');
  Router.show();assert.equal(Router.current,null);assert.ok(!Router.menu().includes('aria-current'));
});
test('a missing chapter is explained in the chosen language',()=>{
  const texts=languages.map(lang=>{const {Router,elements,I18n}=education(lang);Router.show('missing');assert.ok(elements['view-guide'].innerHTML.includes(escaped(I18n.t('guide.missing'))));return I18n.t('guide.missing');});
  assert.equal(new Set(texts).size,3);assert.match(texts[1],/[а-ш]/);assert.ok(!texts[2].includes('not found'));
});
