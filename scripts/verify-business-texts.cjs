const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'],translated=['mk','sq'];
const templates=['template_quick','template_full','chain_1','chain_2','chain_3'];

const app={URL,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'},scrollTo(){}};
app.window=app;app.self=app;vm.createContext(app);
for(const file of ['biz/libs/htm.js','assets/platform.js','assets/ui.js','assets/platform-about.js','assets/platform-services.js',...languages.map(lang=>`biz/locales/locales-${lang}.js`),'biz/locales/locales.js','biz/data/data-situations.js'])vm.runInContext(read(file),app,{filename:file});
const registry=app.AINOW['locales/locales'].TRANSLATIONS,situations=app.AINOW['data/data-situations'].SITUATIONS;
const get=(object,key)=>key.split('.').reduce((value,part)=>value?.[part],object);
const flatten=(object,prefix='')=>Object.entries(object).flatMap(([key,value])=>value&&typeof value==='object'?flatten(value,prefix+key+'.'):[[prefix+key,value]]);
const values=Object.fromEntries(languages.map(lang=>[lang,flatten(registry[lang])]));
const text=(lang,key)=>get(registry[lang],key);
const failing=(lang,rule,skip=()=>false)=>values[lang].filter(([key,value])=>!skip(key)&&rule(value)).map(([key,value])=>lang+' '+key+': '+value.slice(0,90));
const placeholders=value=>[...new Set(value.match(/\{\{\w+\}\}/g))].sort();

const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const words=tree=>Array.isArray(tree)?tree.map(words).join(''):tree&&typeof tree==='object'?(tree.props.dangerouslySetInnerHTML?.__html||'')+words(tree.children):['string','number'].includes(typeof tree)?String(tree):'';
function render(lang,file,show){
  const sandbox={...app};sandbox.window=sandbox;
  sandbox.lucide=new Proxy({},{get:(_,name)=>'icon-'+String(name)});
  sandbox.React={useEffect(){},createElement:(type,props,...children)=>typeof type==='function'?type({...props,children}):({type,props:props||{},children})};
  const t=key=>get(registry[lang],key)||key;
  sandbox.AINOW={...app.AINOW,'src/components':{useLanguage:()=>({lang,t})}};
  vm.createContext(sandbox);vm.runInContext(read(file),sandbox,{filename:file});
  return nodes(show(sandbox.AINOW,t));
}
const about=(lang,page)=>render(lang,'biz/src/StaticPages.js',modules=>modules['src/StaticPages'].StaticPage({page}));
const guide=(lang,page)=>render(lang,'biz/src/help.js',(modules,t)=>modules['src/help'].GUIDE_PAGES[page]({t,lang,embedded:true}));
const aboutPages=['about','policies','documents','partners','accessibility'],guidePages=['features','shortcuts','tools'];
const every=run=>{for(const lang of languages){for(const page of aboutPages)run(about(lang,page),lang+' '+page,1);for(const page of guidePages)run(guide(lang,page),lang+' '+page,0);}};

test('all three languages have the same keys and no empty text',()=>{
  const keys=lang=>values[lang].map(([key])=>key).sort();
  for(const lang of translated)assert.deepEqual(keys(lang),keys('en'),lang);
  for(const lang of languages)assert.deepEqual(failing(lang,value=>typeof value!=='string'||!value.trim()),[]);
});

test('every template of the 8 translated situations uses the same answers as the English one',()=>{
  assert.equal(situations.length,8);
  for(const {id} of situations)for(const template of templates)for(const lang of translated){
    const key=`situations.${id}.${template}`;
    assert.deepEqual(placeholders(text(lang,key)),placeholders(text('en',key)),lang+' '+key);
  }
});

test('every answer a person gives reaches the finished quick prompt and the full brief',()=>{
  for(const lang of languages)for(const {id,questions} of situations){
    for(const question of questions){
      assert.ok(text(lang,question.labelKey),lang+' '+question.labelKey);
      for(const option of question.options||[])assert.ok(text(lang,`situations.${id}.${question.id}_${option}`),lang+' '+id+' '+option);
      for(const template of ['template_quick','template_full'])assert.ok(text(lang,`situations.${id}.${template}`).includes(`{{${question.id}}}`),`${lang} ${id} ${template} leaves out ${question.id}`);
    }
    for(const template of templates)for(const name of placeholders(text(lang,`situations.${id}.${template}`)))assert.ok(questions.some(question=>`{{${question.id}}}`===name),`${lang} ${id} ${template} asks for unknown ${name}`);
  }
});

test('one word for paste in Macedonian and Albanian',()=>{
  assert.deepEqual(failing('mk',value=>/залеп|лепењ|прилепи/i.test(value)),[]);
  assert.deepEqual(failing('sq',value=>/(?<!më)ngjis|(?<!më)ngjes/i.test(value)),[]);
  assert.match(text('mk','smooth.copy_use_hint'),/вметнете/);assert.match(text('sq','smooth.copy_use_hint'),/ngjiteni/);
});

test('Macedonian words contain no Latin letters',()=>{
  assert.deepEqual(failing('mk',value=>/\p{Script=Cyrillic}\p{Script=Latin}|\p{Script=Latin}\p{Script=Cyrillic}/u.test(value)),[]);
});

test('the names in the menu are the only names, old names are gone',()=>{
  const old={en:/favou?rit|scratchpad|playbook|situation advisor|agent builder/i,mk:/омилен|бележник|прирачни|советник|градител|поимник/i,sq:/preferuar|bllok[ui]n? (i|e|të|global)|playbook|këshillt|këshilluesit|ndërtues(i|it)? (i|të) agjent|akses(ueshmëri|ibilit)/i};
  const content=key=>/^situations\.\w+\.(template_|chain_\d)/.test(key);
  assert.deepEqual(failing('en',value=>old.en.test(value),content),[]);
  for(const lang of translated)assert.deepEqual(failing(lang,value=>old[lang].test(value),content),[]);
  assert.deepEqual(failing('mk',value=>/образец/i.test(value)),[]);
  for(const [key,names] of Object.entries({'nav.builder':['Builder','Создавач','Ndërtuesi'],'nav.playbooks':['Situations','Ситуации','Situata'],'scratchpad.title':['Notes','Белешки','Shënime'],'categories.favorites':['Saved','Зачувано','Të ruajtura'],'agent_categories.favorites':['Saved','Зачувано','Të ruajtura'],'pages.accessibility.title':['Accessibility','Пристапност','Qasshmëria']}))assert.deepEqual(languages.map(lang=>text(lang,key)),names,key);
});

test('AI is ВИ in Macedonian and IA in Albanian',()=>{
  const stripped=value=>value.replace(/AI NOW|AI Balkans/g,'');
  assert.deepEqual(failing('mk',value=>/(?<!\p{L})(AI|АИ)(?!\p{L})/u.test(stripped(value))),[]);
  assert.deepEqual(failing('sq',value=>/(?<!\p{L})AI(?!\p{L})/u.test(stripped(value))),[]);
});

test('no text shouts in capitals',()=>{
  const names=/AINOW|AI NOW|BATNA|JSON|HTML|ARIA|ZDNet|CTRLab|LL\.M/g;
  for(const lang of languages)assert.deepEqual(failing(lang,value=>/(?<!\p{L})\p{Lu}{5,}(?!\p{L})/u.test(value.replace(names,''))),[]);
});

test('the names and descriptions of the situations use the polite form',()=>{
  for(const [lang,familiar] of [['mk',/(?<!\p{L})(избери|одговори|копирај|твој\p{L}*)(?!\p{L})/iu],['sq',/(?<!\p{L})(zgjidh|përgjigju|kopjo|tënd|yt|jote)(?!\p{L})/iu]]){
    for(const {id,titleKey,descKey} of situations)assert.doesNotMatch(text(lang,titleKey)+' '+text(lang,descKey),familiar,id);
  }
});

test('the privacy texts promise the same in every language',()=>{
  for(const lang of languages){
    assert.doesNotMatch(text(lang,'pages.legal.license_software'),/MIT/);
    assert.match(text(lang,'pages.legal.third_party_text'),/IP/);
  }
  for(const [key,facts] of Object.entries({
    'pages.legal.local_storage_text':[[/notes/,/drafts/,/recent/,/never/],[/белешки/,/нацрт/,/неодамна/,/никогаш/],[/shënim/,/draft/,/fundit/,/kurrë/]],
    'pages.legal.third_party_text':[[/cookies/],[/колачиња/],[/cookie/]],
    'pages.legal.no_tracking_text':[[/search history/],[/историја/],[/histori/]],
    'pages.legal.notice_2_text':[[/responsibility/],[/одговорн/],[/përgjegjës/]]
  }))languages.forEach((lang,index)=>{for(const fact of facts[index])assert.match(text(lang,key),fact,lang+' '+key);});
  for(const lang of languages)for(const key of ['pages.ethical.user_resp.items','pages.ethical.community.items'])assert.equal(text(lang,key).length,text('en',key).length);
  for(const lang of translated)for(const [key,value] of flatten(registry.en.pages.ethical))assert.ok(text(lang,'pages.ethical.'+key).length>value.length*.6,`${lang} pages.ethical.${key} is much shorter than the English text`);
});

test('About and Help pages show translated text only',()=>{
  const english=/Organization|Email:|Status:|Non-profit|Macedonian Civic|Platform and privacy|\bthen\b/;
  every((tree,name)=>{
    const shown=words(tree[0]);assert.ok(shown.length>60,name);assert.doesNotMatch(shown,/undefined|(?<!\w)(pages|help|release|common)\.[a-z_]+\.[a-z_.]+/,name);
    if(!name.startsWith('en'))assert.doesNotMatch(name.startsWith('sq')?shown.replace(/Email:/g,''):shown,english,name);
  });
});

test('headings on About and Help pages do not skip a level',()=>{
  every((tree,name,start)=>{
    let level=1-start;
    for(const next of tree.map(node=>/^h[1-6]$/.test(node.type)&&Number(node.type[1])).filter(Boolean)){assert.ok(next<=level+1||(!start&&next===2),`${name}: h${level} is followed by h${next}`);level=next;}
  });
});

test('About and Help pages take their colours from the shared design',()=>{
  every((tree,name)=>{for(const node of tree)assert.doesNotMatch(String(node.props.className||''),/\b(slate|teal|amber|sky|emerald|green|blue|navy|opal|coral|charcoal|stone|mist)\b|opacity-0|text-\[10px\]|uppercase/,name);});
});

test('the accessibility page has an address for reporting a barrier',()=>{
  for(const lang of languages){
    const tree=about(lang,'accessibility'),items=tree.findLastIndex(node=>node.type==='li'),mail=tree.findIndex(node=>node.props.href==='mailto:contact@ainow.mk');
    assert.ok(mail>items,lang);assert.ok(words(tree[0]).includes(app.AINOWPlatform.text(lang,'contactText')));
  }
});

test('the GPLv3 link opens a readable text file in a new tab',()=>{
  for(const lang of languages){
    const link=about(lang,'policies').find(node=>node.type==='a'&&words(node)==='GPLv3');
    assert.equal(link.props.href,app.AINOWPlatform.href('assets/licenses/gpl-3.0.txt'));assert.equal(link.props.target,'_blank');assert.match(link.props.rel,/noopener/);
    assert.ok(fs.existsSync(path.join(root,'assets/licenses/gpl-3.0.txt')));
  }
});

test('the shortcut list names only shortcuts that work',()=>{
  for(const lang of languages){
    const rows=guide(lang,'shortcuts').filter(node=>node.type==='li').map(row=>nodes(row).filter(node=>node.type==='kbd').map(words).join(' '));
    assert.deepEqual(rows,['Ctrl / Cmd K','/','Ctrl / Cmd J','?','Esc']);
  }
});

test('Help describes Situations once and the tools list has no closed services',()=>{
  for(const lang of languages){
    const features=guide(lang,'features');
    assert.equal(features.filter(node=>node.type==='h2'&&words(node)===text(lang,'nav.situations')).length,1);assert.match(words(features[0]),/Eight work situations|Осум работни ситуации|Tetë situata pune/);
    const tools=guide(lang,'tools'),names=tools.filter(node=>node.type==='a').map(words);
    for(const name of ['Tome','Play.ht','CodeWP','Quizizz AI'])assert.ok(!names.includes(name),name);
    assert.equal(tools.find(node=>node.type==='a'&&words(node)==='Wayground').props.href,'https://wayground.com');
    assert.equal(tools.filter(node=>node.type==='icon-ExternalLink').length,names.length);
  }
});
