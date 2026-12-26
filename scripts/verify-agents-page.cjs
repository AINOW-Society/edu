const test=require('node:test');
const assert=require('node:assert/strict');
const {open:openPage,all,words,read}=require('./page-model.cjs');
const languages=['en','mk','sq'];
const ways=['short','detailed','options','check','future','steps'];

async function open(options){
  const page=await openPage('biz/agents.html',options),roles=page.s.AINOW['data/data-agents'].agentsData;
  return Object.assign(page,{core:page.s.AINOW['src/agents-core'],roles,role:id=>roles.find(role=>role.id===id)});
}
const word=(page,lang,key)=>key.split('.').reduce((value,part)=>value?.[part],page.s.AINOW['locales/locales-'+lang].data);
const titleOf=page=>words(all(page.dialog()).find(node=>node.type==='h2'));

const press=async(page,node)=>{await node.props.onClick({preventDefault(){},stopPropagation(){}});await page.settle();};
const openCard=async(page,card)=>{const link=card.nodes.find(node=>node.type==='a');link.props.onClick({button:0});await page.go(link.props.href);};
const heart=card=>card.nodes.find(node=>node.props['data-ui-action']==='save');
const said=(page,part)=>words(page.dialog()).includes(part.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])));

test('every role is listed once, familiar ones first, and nothing has to be unfolded',async()=>{
  for(const lang of languages){
    const page=await open({lang}),cards=page.cards(),intro=page.core.ui(lang).intro;
    assert.ok(page.text().includes(page.s.AINOWUi.count(lang,'agents',365)),lang);assert.ok(intro.length>40);assert.ok(page.text().includes(intro));
    assert.equal(cards.length,12);assert.equal(new Set(cards.map(card=>card.title)).size,12);
    for(const id of ['agent-files-193','agent-writing-301','agent-writing-297'])assert.ok(cards.some(card=>card.title===page.role(id).name[lang]),lang+' '+id);
    assert.deepEqual(page.find(node=>['details','summary'].includes(node.type)),[]);assert.equal(page.find(node=>node.type==='h1').length,1);
  }
});

test('every earlier address opens its role with the kind of answer it stood for',async()=>{
  const page=await open();
  for(const base of ['agent-gov-1','agent-health-365','agent-ngo-131'])for(const [index,way]of ways.entries()){
    await page.go('#/agent/'+base+(index?'-v'+(index-1):''));assert.equal(titleOf(page),page.role(base).name.en);
    const options=all(page.dialog()).filter(node=>node.props['data-ui-action']==='choose'),named=page.core.ui('en').ways;
    assert.deepEqual(options.map(node=>words(node)),ways.map(name=>named[name].name));
    assert.equal(options.findIndex(node=>node.props['aria-pressed']===true),index);
    assert.ok(said(page,named[way].tell),way);assert.ok(said(page,named[way].hint),way);assert.ok(said(page,page.core.ui('en').choose));
  }
  for(const id of ['agent-gov-9999','agent-gov-1-v9','%E0%A4%A']){await page.go('#/agent/'+id);assert.equal(page.dialog(),undefined,id);assert.equal(page.cards().length,12);}
});

test('another kind of answer changes the text and the address, keeps typed details and adds no step to Back',async()=>{
  const page=await open(),role=page.role('agent-gov-1'),name=role.name.en,named=page.core.ui('en').ways;await page.search(name);
  await openCard(page,page.cards().find(card=>card.title===name));assert.equal(titleOf(page),name);assert.equal(page.steps.length,2);
  await page.type('A town with 9,000 people');await page.act('choose','check',all(page.dialog()));
  assert.equal(titleOf(page),name);assert.deepEqual(page.steps,['','#/agent/agent-gov-1-v2']);
  await page.act('copy',undefined,all(page.dialog()));
  assert.ok(page.copied[0].includes(named.check.tell));assert.ok(!page.copied[0].includes(named.short.tell));assert.ok(page.copied[0].includes('A town with 9,000 people'));assert.ok(!page.copied[0].includes('['));
  await page.act('close',undefined,all(page.dialog()));assert.equal(page.dialog(),undefined);assert.deepEqual(page.steps,['']);
});

test('the whole text is in the language of the reader, and typed details stay when the language changes',async()=>{
  for(const lang of languages){
    const page=await open({lang,hash:'#/agent/agent-gov-1'});await page.act('copy',undefined,all(page.dialog()));
    assert.equal(page.copied[0],page.core.text(page.role('agent-gov-1'),page.core.ways[0],lang));
    assert.equal(titleOf(page),page.role('agent-gov-1').name[lang]);assert.ok(said(page,page.role('agent-gov-1').ask[lang]));
  }
  const page=await open({lang:'en',hash:'#/agent/agent-gov-1'});await page.type('Tetovo, 90 000');
  page.values.set('ainow_lang','mk');page.emit('languageChange');await page.settle();
  assert.equal(titleOf(page),page.role('agent-gov-1').name.mk);await page.act('copy',undefined,all(page.dialog()));assert.ok(page.copied[0].includes('Tetovo, 90 000'));assert.ok(!page.copied[0].includes('['));
});

test('saved agents from before are listed one by one, and the heart on a role removes all of its saved versions',async()=>{
  const stored={favAgents:'["agent-gov-1-v0","agent-gov-1-v2","agent-gov-2","agent-gone-7"]'},page=await open({stored}),named=page.core.ui('en').ways;
  await page.act('filter','favorites');const list=()=>page.cards().map(card=>[card.title,card.facts.at(-1)]);
  assert.deepEqual(list(),[[page.role('agent-gov-1').name.en,named.detailed.name],[page.role('agent-gov-1').name.en,named.check.name],[page.role('agent-gov-2').name.en,named.short.name]]);
  await press(page,heart(page.cards()[1]));assert.deepEqual(JSON.parse(page.values.get('favAgents')),['agent-gov-1-v0','agent-gov-2','agent-gone-7']);assert.equal(page.cards().length,2);
  await openCard(page,page.cards()[0]);assert.equal(page.s.location.hash,'#/agent/agent-gov-1-v0');
  const other=await open({stored}),name=other.role('agent-gov-1').name.en;await other.search(name);const card=()=>other.cards().find(item=>item.title===name);
  assert.equal(heart(card()).props['aria-pressed'],true);await press(other,heart(card()));
  assert.deepEqual(JSON.parse(other.values.get('favAgents')),['agent-gov-2','agent-gone-7']);assert.equal(heart(card()).props['aria-pressed'],false);
  await press(other,heart(card()));assert.deepEqual(JSON.parse(other.values.get('favAgents')),['agent-gov-2','agent-gone-7','agent-gov-1']);
});

test('the heart in the window saves the kind of answer that is shown',async()=>{
  const page=await open({hash:'#/agent/agent-gov-1-v4'}),save=()=>all(page.dialog()).find(node=>node.props['data-ui-action']==='save');
  assert.equal(save().props['aria-pressed'],false);await press(page,save());assert.equal(save().props['aria-pressed'],true);assert.deepEqual(JSON.parse(page.values.get('favAgents')),['agent-gov-1-v4']);
  await page.act('choose','short',all(page.dialog()));assert.equal(save().props['aria-pressed'],false);
});

test('a saved list that cannot be read is reported and never replaced',async()=>{
  for(const lang of languages){
    const page=await open({lang,stored:{favAgents:'{damaged'}});assert.equal(page.values.get('favAgents'),'{damaged');
    await press(page,heart(page.cards()[0]));assert.equal(page.values.get('favAgents'),'{damaged');
    assert.ok(page.text().includes(page.s.AINOWUi.text(lang,'savedDamaged')),lang);assert.equal(heart(page.cards()[0]).props['aria-pressed'],false);
  }
});

test('the page works and says so when the browser does not allow storage',async()=>{
  const page=await open({lang:'mk',blocked:true});assert.equal(page.cards().length,12);assert.ok(page.text().includes(word(page,'mk','release.storage_unavailable')));
  await press(page,heart(page.cards()[0]));assert.equal(heart(page.cards()[0]).props['aria-pressed'],true);
});

test('a reset or a restored backup in another tab is adopted without reviving old hearts',async()=>{
  const page=await open({stored:{favAgents:'["agent-gov-2"]'}}),count=()=>words(page.find(node=>node.props['data-ui-action']==='filter'&&node.props['data-ui-value']==='favorites')[0]);
  assert.match(count(),/1$/);page.values.delete('favAgents');page.emit('focus');await page.settle();assert.match(count(),/0$/);assert.equal(page.values.has('favAgents'),false);
  page.values.set('favAgents','["agent-gov-3","agent-gov-4"]');page.emit('pageshow');await page.settle();assert.match(count(),/2$/);assert.equal(page.values.get('favAgents'),'["agent-gov-3","agent-gov-4"]');
});

test('an AI app opens after the filled text was copied and the role stays unchanged',async()=>{
  const page=await open({hash:'#/agent/agent-gov-2'}),before=JSON.stringify(page.role('agent-gov-2'));
  await page.type('A fictional team');await page.act('app','chatgpt',all(page.dialog()));
  assert.match(page.copied[0],/A fictional team/);assert.equal(page.windows[0][0],'https://chatgpt.com/');assert.equal(JSON.stringify(page.role('agent-gov-2')),before);
});

test('an agent somebody shared opens under a name in the chosen language, without buttons that cannot work',async()=>{
  const text='You are a careful editor. Žolta kuќa.',hash='#/share/'+Buffer.from(text,'utf8').toString('base64');
  for(const lang of languages){
    const page=await open({lang,hash});assert.equal(titleOf(page),page.core.ui(lang).shared);assert.ok(words(page.dialog()).includes('You are a careful editor.'));
    assert.equal(all(page.dialog()).filter(node=>['choose','save','share'].includes(node.props['data-ui-action'])).length,0);
    await page.act('close',undefined,all(page.dialog()));assert.equal(page.dialog(),undefined);assert.equal(page.s.location.hash,'');
  }
  for(const broken of ['#/share/%%%','#/share/','#/share/gICA']){const page=await open({hash:broken});assert.equal(page.dialog(),undefined,broken);assert.equal(page.cards().length,12);}
});

test('search understands the three languages, and an empty result leads back to all agents',async()=>{
  for(const [lang,query,id]of [['en','resume','agent-writing-297'],['mk','биографија','agent-writing-297'],['mk','превод','agent-writing-301'],['sq','përkthim','agent-writing-301'],['sq','translate','agent-writing-301']]){
    const page=await open({lang});await page.search(query);assert.ok(page.cards().some(card=>card.title===page.role(id).name[lang]),lang+' '+query+': '+page.cards().map(card=>card.title));
  }
  const page=await open({lang:'mk'});await page.search('zz-nema-takov');assert.equal(page.cards().length,0);assert.ok(page.text().includes(page.s.AINOWUi.text('mk','emptyTitle')));
  await page.button(page.s.AINOWUi.text('mk','clear'));assert.equal(page.cards().length,12);
});

test('a field of work in the side menu shows its roles with the right count, on a phone the menu closes after the choice',async()=>{
  for(const lang of languages){
    const page=await open({lang});await page.act('filters');await page.act('filter','edu');
    assert.ok(page.text().includes(word(page,lang,'agent_categories.edu')));assert.equal(page.cards().length,12);assert.ok(page.cards().every(card=>card.facts[0]===word(page,lang,'agent_categories.edu')));
    assert.match(words(page.find(node=>node.props['data-ui-action']==='filter'&&node.props['data-ui-value']==='edu')[0]),/20$/);
    assert.equal(page.find(node=>node.props['data-ui-action']==='filters')[0].props['aria-expanded'],false);
    await page.act('remove');assert.ok(page.text().includes(page.s.AINOWUi.count(lang,'agents',365)));
  }
});

test('pages: another view starts at the first page, and removing the last saved agent of a page leads to the page before',async()=>{
  const page=await open(),pager=()=>page.find(node=>node.props['aria-current']==='page'&&node.type==='button').map(words).join();
  await page.act('page','2');assert.equal(pager(),'2');await page.act('view','table');assert.equal(pager(),'1');assert.equal(page.values.get('agentViewMode'),'table');
  const stored={favAgents:JSON.stringify(Array.from({length:13},(_,index)=>'agent-gov-'+Math.min(index+1,10)+(index>9?'-v'+(index-10):'')))},saved=await open({stored});
  await saved.act('filter','favorites');assert.equal(saved.cards().length,12);await saved.act('page','2');assert.equal(saved.cards().length,1);
  assert.equal(saved.headings(),0);await press(saved,heart(saved.cards()[0]));assert.equal(saved.cards().length,12);assert.equal(saved.headings(),1);
});

test('the agents open with the words that come from the search for everything',async()=>{
  const page=await open({hash:'#/agents?q=policy'}),field=()=>all(page.nodes()).find(node=>node.type==='input'&&node.props.type==='search');
  assert.equal(field().props.value,'policy');assert.equal(page.dialog(),undefined);const first=page.cards().length;assert.ok(first>0&&first<page.roles.length);
  await page.go('#/agents?q=budget');assert.equal(field().props.value,'budget');
  await page.search('policy');assert.equal(field().props.value,'policy');
  await openCard(page,page.cards()[0]);assert.ok(page.dialog());page.s.history.back();await page.settle();
  assert.equal(page.dialog(),undefined);assert.equal(field().props.value,'policy');
});

test('the same words can be asked again, and the new list starts at its heading',async()=>{
  const page=await open({hash:'#/agents?q=policy'}),field=()=>all(page.nodes()).find(node=>node.type==='input'&&node.props.type==='search');
  assert.equal(page.headings(),0);await page.search('');assert.equal(field().props.value,'');assert.equal(page.s.location.hash,'');
  await page.go('#/agents?q=policy');assert.equal(field().props.value,'policy');assert.equal(page.headings(),1);assert.equal(page.tops(),1);
  await page.act('filters');await page.act('filter','edu');assert.equal(page.s.location.hash,'');assert.equal(page.headings(),1);
  await page.act('remove');assert.equal(page.headings(),2);
});
