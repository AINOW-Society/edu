const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {open:openPage,all,words,read}=require('./page-model.cjs');
const languages=['en','mk','sq'];
const topics=['messages','meetings','offers','customers','marketing','people','documents','money','tables','language','planning','safety'];
const plain=value=>JSON.parse(JSON.stringify(value));

function modules(){
  const box={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:'}};
  box.window=box;vm.createContext(box);
  for(const file of ['assets/platform.js','assets/prompt-text.js','biz/data/data-counts.js','biz/data/data-everyday.js','biz/src/prompts-core.js'])vm.runInContext(read(file),box,{filename:file});
  return {text:box.AINOWPromptText,counts:box.AINOW['data/data-counts'].promptCounts,list:plain(box.AINOW['data/data-everyday'].everydayPrompts),core:box.AINOW['src/prompts-core']};
}
const open=async options=>{
  const page=await openPage('biz/index.html',options),data=page.s.AINOW['data/data-everyday'].everydayPrompts;
  const label=(lang,key)=>key.split('.').reduce((value,part)=>value?.[part],page.s.AINOW['locales/locales-'+lang].data);
  const card=title=>page.cards().find(item=>item.title===title);
  return Object.assign(page,{data:plain(data),label,card,menu:()=>page.find(node=>node.props['data-ui-action']==='choose'&&!node.props['aria-pressed']?.length),filter:name=>page.find(node=>node.type==='button'&&node.props.className?.includes('ainow-menu-item')&&words(node).startsWith(name))[0],
    dialogText:()=>words(page.dialog()),options:()=>all(page.dialog()).filter(node=>node.props['data-ui-action']==='choose')});
};

const counted=(page,lang,count)=>{const U=page.s.AINOWUi;return String(U.create(U.markup,lang).summary({count,total:3366,noun:'prompts'})).match(/<p[^>]*>([^<]+)</)[1];};

test('every everyday prompt is complete in three languages and asks for the same few details',()=>{
  const {list,text,counts,core}=modules();
  assert.equal(list.length,96);assert.equal(counts.everyday,96);assert.deepEqual(list.map(item=>item.id),Array.from({length:96},(_,index)=>'day-'+(index+1)));
  assert.deepEqual(plain(core.topics).map(topic=>topic.id),topics);
  for(const topic of topics)assert.equal(list.filter(item=>item.topic===topic).length,8,topic);
  for(const item of list){
    const blanks=languages.map(lang=>text.fields(item.prompt[lang]).length);
    assert.ok(blanks[0]>=1&&blanks[0]<=4&&blanks.every(count=>count===blanks[0]),item.id+' '+blanks);
    for(const lang of languages){assert.ok(item.title[lang].length<=62,item.id+' '+lang);assert.ok(item.prompt[lang].length>=450&&item.prompt[lang].length<=1000,item.id+' '+lang);assert.ok(item.tags[lang].length>=3);}
  }
  for(const lang of languages)assert.equal(new Set(list.map(item=>item.title[lang])).size,96,lang);
});

test('the everyday prompts come first, in the language of the page',async()=>{
  for(const lang of languages){
    const page=await open({lang,hash:'#/prompts'}),titles=new Set(page.data.map(item=>item.title[lang]));
    assert.ok(page.cards().every(card=>titles.has(card.title)),lang);
    assert.ok(page.text().includes(page.s.AINOWUi.number(lang,3366)),lang+' total');
    await page.go('#/prompts?category=everyday');assert.ok(page.text().includes(counted(page,lang,96)),lang);
    const first=page.filter(page.label(lang,'categories.everyday'));assert.ok(words(first).endsWith('96'));assert.ok(first.props['aria-pressed'],lang);
    const names=page.find(node=>node.type==='button'&&node.props.className?.includes('ainow-menu-item')).map(node=>words(node));
    assert.ok(names.findIndex(name=>name.startsWith(page.label(lang,'categories.everyday')))<names.findIndex(name=>name.startsWith(page.label(lang,'categories.finance'))),lang);
  }
});

test('the overview starts with twelve kinds of everyday tasks, and each opens its eight prompts',async()=>{
  for(const lang of languages){
    const page=await open({lang}),links=page.find(node=>node.props.className==='ainow-starts').flatMap(all).filter(node=>node.type==='a');
    assert.equal(links.length,12,lang);assert.equal(new Set(links.map(words)).size,12);
    for(const [index,link]of links.entries()){
      assert.equal(link.props.href,'#/prompts?category=everyday&tag='+topics[index]);
      const [name,example]=all(link).filter(node=>['strong','span'].includes(node.type)&&node.children.every(child=>typeof child==='string')).map(words);
      assert.ok(name.length>=5&&name.length<=26,lang+' '+name);assert.ok(example.length>=30&&example.length<=95,lang+' '+example);
      await page.go(link.props.href);const shown=page.cards().map(card=>card.title);
      assert.deepEqual([...shown].sort(),page.data.filter(item=>item.topic===topics[index]).map(item=>item.title[lang]).sort(),lang+' '+topics[index]);
      assert.ok(page.text().includes(counted(page,lang,8)));
      await page.go('#/home');
    }
    const samples=page.find(node=>node.props.className?.includes('ainow-place-links')).flatMap(all).filter(node=>node.type==='a');
    assert.equal(samples.length,4);assert.ok(samples.every(link=>link.props.href.startsWith('#/prompt/everyday/')),lang);
  }
});

test('the topics stand in the menu while everyday work is open, and one press changes the topic',async()=>{
  const page=await open({lang:'mk',hash:'#/prompts?category=everyday&tag=meetings'}),name=id=>page.s.AINOW['src/prompts-core'].topics.find(topic=>topic.id===id).title.mk;
  for(const id of topics)assert.ok(page.filter(name(id)),id);
  assert.equal(page.filter(name('meetings')).props['aria-pressed'],true);
  await press(page,page.filter(name('money')));assert.equal(page.steps.at(-1),'#/prompts?category=everyday&tag=money');assert.equal(page.cards().length,8);
  await press(page,page.filter(page.label('mk','categories.finance')));assert.ok(!page.text().includes(page.label('mk','smooth.topics')+name('messages')));for(const id of ['messages','meetings','offers','tables','safety'])assert.ok(!page.filter(name(id)),id+' is still there');
});

test('a topic or a tag stays chosen when the language changes',async()=>{
  const page=await open({lang:'en',hash:'#/prompts?category=everyday&tag=tables'});
  page.s.AINOWPlatform.setLanguage('sq');page.emit('focus');await page.settle();
  assert.equal(page.cards().length,8);assert.ok(page.cards().every(card=>page.data.some(item=>item.topic==='tables'&&item.title.sq===card.title)));
  const item=page.data[0];await page.go('#/prompt/everyday/day-1');const tag=item.tags.sq[0];
  await page.act('tag',tag,all(page.dialog()));assert.ok(page.cards().some(card=>card.title===item.title.sq));
  page.s.AINOWPlatform.setLanguage('mk');page.emit('focus');await page.settle();
  assert.ok(page.cards().some(card=>card.title===item.title.mk),'the tag is found in the other language');assert.ok(page.text().includes(item.tags.mk[0]));
});

test('an everyday prompt keeps its address and its heart in every language',async()=>{
  const page=await open({lang:'mk',hash:'#/prompt/everyday/day-10'}),item=page.data[9];
  assert.equal(words(all(page.dialog()).find(node=>node.type==='h2')),item.title.mk);assert.equal(page.options().length,0);
  await page.act('save',undefined,all(page.dialog()));assert.deepEqual(JSON.parse(page.values.get('favPrompts')),['prompt:everyday:day-10']);
  page.s.AINOWPlatform.setLanguage('sq');page.emit('focus');await page.settle();
  assert.equal(words(all(page.dialog()).find(node=>node.type==='h2')),item.title.sq);
});

test('a long English example is adapted to the reader first, and one press gives it exactly as written',async()=>{
  for(const lang of languages){
    const page=await open({lang,hash:'#/prompt/finance/fin-1'}),original=page.s.AINOW['data/data-finance'].financePrompts.find(item=>item.id==='fin-1').prompt,intro=page.label(lang,'smooth.case_intro');
    assert.deepEqual(page.options().map(node=>words(node)),[page.label(lang,'smooth.case_mine'),page.label(lang,'smooth.case_original')]);
    assert.equal(page.options()[0].props['aria-pressed'],true);assert.ok(page.dialogText().includes(page.label(lang,'smooth.case_mine_note')));
    await page.act('copy',undefined,all(page.dialog()));assert.equal(page.copied.at(-1),intro+'\n\n'+original);
    const text=all(page.dialog()).find(node=>node.props.className==='ainow-prompt-content');
    if(lang!=='en'){assert.equal(text.props.lang,'en');assert.match(text.props.dangerouslySetInnerHTML.__html,new RegExp('^<div class="ainow-prompt-before" lang="'+lang+'">'));}
    await press(page,page.options()[1]);await page.act('copy',undefined,all(page.dialog()));assert.equal(page.copied.at(-1),original);
    assert.ok(page.dialogText().includes(page.label(lang,'smooth.case_original_note')));
    await page.go('#/prompt/finance/fin-2');assert.equal(page.options()[1].props['aria-pressed'],true,'the choice stays for the next prompt');
  }
});

test('the introduction to an example asks for few questions and an answer in the language of the reader',()=>{
  const said={en:[/five/,/one at a time/,/English/],mk:[/пет/,/едно по едно/,/македонски/],sq:[/pesë/,/një nga një/,/shqip/]};
  for(const lang of languages){
    const box={};box.window=box;vm.createContext(box);vm.runInContext(read(`biz/locales/locales-${lang}.js`),box);
    const intro=box.AINOW['locales/locales-'+lang].data.smooth.case_intro;for(const part of said[lang])assert.match(intro,part);assert.ok(intro.length<520);assert.doesNotMatch(intro,/\[/);
  }
});

test('a card says when a prompt is not in the language of the page, and copies what its window shows',async()=>{
  for(const [lang,hash,file,name]of [['mk','#/prompts?category=finance','data/data-finance','financePrompts'],['en','#/prompts?category=macedonian','data/data-macedonian','macedonianPrompts'],['sq','#/prompts?category=macedonian','data/data-macedonian','macedonianPrompts']]){
    const page=await open({lang,hash}),other=hash.includes('finance')?'en':'mk',card=page.cards()[0],item=page.s.AINOW[file][name].find(prompt=>prompt.title===card.title);
    assert.ok(card.facts.includes(page.label(lang,'smooth.in_'+other)),lang+' '+card.facts);
    assert.ok(card.nodes.some(node=>node.props.lang===other),'the language is marked for screen readers');
    await page.act('copy',undefined,card.nodes);assert.equal(page.copied.at(-1),other==='en'?page.label(lang,'smooth.case_intro')+'\n\n'+item.prompt:item.prompt);
  }
  const own=await open({lang:'mk',hash:'#/prompts?category=macedonian'});assert.ok(own.cards().every(card=>!card.facts.includes(own.label('mk','smooth.in_mk'))));
});

test('words in any of the three languages find an everyday prompt',async()=>{
  for(const [lang,query]of [['mk','записник'],['sq','procesverbal'],['en','minutes'],['en','записник'],['mk','поплака'],['sq','ankesë']]){
    const page=await open({lang,hash:'#/prompts?q='+encodeURIComponent(query)}),wanted=page.data[/поплака|ankesë/.test(query)?0:9].title[lang];
    assert.ok(page.cards().slice(0,4).some(card=>card.title===wanted),lang+' '+query+': '+page.cards().slice(0,4).map(card=>card.title).join(' | '));
  }
});

test('the everyday prompts are stored for use without internet',()=>{
  const worker=read('biz/sw.js');for(const file of ['./data/data-everyday.js','./src/prompts-core.js'])assert.ok(worker.includes("'"+file+"'"),file);
});

async function press(page,node){assert.ok(node);await node.props.onClick({preventDefault(){},stopPropagation(){}});await page.settle();}
