const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['assets','biz/locales','biz/src','dev','dev/data','edu/js','edu/js/lang/mk','edu/views'].flatMap(folder=>fs.readdirSync(path.join(root,folder)).filter(name=>name.endsWith('.js')&&name!=='search-index.js').map(name=>folder+'/'+name));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const around=(text,pattern)=>[...text.matchAll(new RegExp(pattern.source,'giu'))].map(match=>text.slice(Math.max(0,match.index-30),match.index+match[0].length+30).replace(/\s+/g,' '));

test('Macedonian uses one word for paste everywhere',()=>{
  const poster='да се залепи во лабораторија';
  const wrong=files.flatMap(file=>around(read(file).replaceAll(poster,''),/залеп/).map(match=>file+': '+match));
  assert.deepEqual(wrong,[]);
});

test('all three languages promise the same thing: no registration',()=>{
  const pages=[...files.filter(file=>file!=='dev/data/catalog.js'),'index.html','edu/index.html','biz/index.html','biz/agents.html','biz/builder.html','biz/playbooks.html','dev/index.html','about.html','help.html','settings.html'];
  const other=[/без (?:корисничка )?сметка|не (?:ви )?треба (?:корисничка )?сметка|не бара (?:корисничка )?сметка/i,/\bpa llogari\b|nuk (?:nevojitet|kërkon|ju duhet) llogari|krijoj një llogari/i,/\bno accounts?\b|without an account|not need an account|need to create an account/i];
  const wrong=pages.flatMap(file=>{const source=read(file);return other.flatMap(pattern=>around(source,pattern).map(match=>file+': '+match));});
  assert.deepEqual(wrong,[]);
  const start=read('assets/platform-start.js');
  for(const promise of ['no registration and no tracking','без регистрација и без следење','pa regjistrim dhe pa gjurmim'])assert.ok(start.includes(promise),promise);
});

test('search fields speak to people politely, like the rest of the interface',()=>{
  const own=files.filter(file=>!/^(?:dev\/data|edu\/js\/lang|assets\/platform-help)/.test(file)),wrong=own.flatMap(file=>around(read(file),/['"](?:Пребарај(?!те)|Kërko(?!n))[^'"]*['"]/).map(match=>file+': '+match));
  assert.deepEqual(wrong,[]);
});

test('the words of the Situations page are only those that the page shows',()=>{
  const languages=['en','mk','sq'].map(lang=>{const sandbox={AINOW:{}};sandbox.window=sandbox;require('node:vm').runInNewContext(read('biz/locales/locales-'+lang+'.js'),sandbox);const find=(value,key)=>{if(!value||typeof value!=='object')return null;if(value[key])return value;for(const next of Object.values(value)){const found=find(next,key);if(found)return found;}return null;};return find(sandbox.AINOW,'playbooks');});
  for(const texts of languages){
    assert.deepEqual(Object.keys(texts.playbooks),['list','ql']);assert.deepEqual(Object.keys(texts.playbooks.list).sort(),['all','search']);
    assert.deepEqual(['badge','page_title','page_subtitle','start_btn','generate_btn','restart_btn','step_label','of_label','questions_label','output_title','output_subtitle','your_context','quick_label','full_label','chain_label','copy_prompt','copied','sidebar_topics','sidebar_all_topics'].filter(key=>key in texts.situations),[]);
  }
});

const list=(folder,pattern=/\.js$/)=>fs.readdirSync(path.join(root,folder)).filter(name=>pattern.test(name)).map(name=>(folder==='.'?'':folder+'/')+name);
const translated=(value,lang,found=[])=>{
  if(Array.isArray(value))value.forEach(item=>translated(item,lang,found));
  else if(value&&typeof value==='object'){
    if(typeof value[lang]==='string'&&value[lang]!==value.en)found.push(value[lang]);
    else if(Array.isArray(value[lang]))found.push(...value[lang].filter((text,index)=>typeof text==='string'&&text!==value.en?.[index]));
    Object.values(value).forEach(item=>typeof item==='object'&&translated(item,lang,found));
  }
  return found;
};
const developmentTexts=lang=>translated(JSON.parse(read('dev/data/catalog.js').replace(/^[^=]+=/,'').trim().replace(/;$/,'')),lang).join('\n');

test('workflows have one plain name in Macedonian and Albanian',()=>{
  const own=files.filter(file=>!file.startsWith('dev/data/')&&!file.startsWith('edu/js/lang/'));
  const macedonian=/(?<!\p{L})(?:(?<!туристички )текови(?:те)?|(?<!(?:во|со|низ) )тек(?:от)?)(?!\p{L})/u;
  const albanian=/(?<!\p{L})rrjedh(?:ë|ën|ës|a|at|ave)(?!\p{L})(?!(?:\s+\p{L}+){0,3}\s+pun(?:e|ës)(?!\p{L}))/u;
  const wrong=[...own.map(file=>[file,read(file)]),['dev/data mk',developmentTexts('mk')],['dev/data sq',developmentTexts('sq')]].flatMap(([file,text])=>[macedonian,albanian].flatMap(pattern=>around(text,pattern).map(match=>file+': '+match)));
  assert.deepEqual(wrong,[]);
  const interface=read('assets/ui.js')+read('assets/platform-navigation.js');
  for(const name of ['работен процес','работни процеси','rrjedhë pune','rrjedha pune'])assert.ok(interface.toLowerCase().includes(name),name);
});

const macedonianSources=()=>[...[...new Set([...files.filter(file=>!file.startsWith('dev/data/')),...list('biz/data'),...list('.',/\.html$/),...list('biz',/\.html$/),'edu/index.html','dev/index.html'])].map(file=>[file,read(file).replaceAll('[а-я]','')]),['dev/data',developmentTexts('mk')]];

test('Macedonian has one word for email, and the search still understands the others',()=>{
  const other=/(?<!\p{L})(?:[еe][-\s]?пошт|електронск\p{L}+\s+пошт|[еe]?-?м[ае]јл|имејл)\p{L}*/u;
  const wrong=macedonianSources().flatMap(([file,text])=>around(file==='assets/search.js'?text.replace(/'(?:имејл|мејл|пошт|маил)':'email',?/g,''):text,other).map(match=>file+': '+match));
  assert.deepEqual(wrong,[]);
  for(const word of ['имејл','мејл','пошт','маил'])assert.ok(read('assets/search.js').includes(`'${word}':'email'`),word);
});

test('Macedonian texts are Macedonian, without Bulgarian, Russian, Ukrainian or Serbian forms',()=>{
  const foreign=[
    /[ъьщюяйыэёћђіїєґ]/u,
    /(?<![\p{L}-])(?:от|ще|че|са|към|чрез|който|която|които|което|този|тази|това|всички|използвай(?:те)?|използване|потребител(?:и|ите)?|настройки|приложени[ея]|съобщени[ея]|качество|количество|защото|когато|например|съдържание|достъп|повече|още|вече|много|малко|обучение|файл(?:ове)?|парола|акаунт|имейл|поръчка|поверителност|уколико|такође|потребно је|це|або|дуже|пошук|застосунок|користувач(?:а|у|ем)?|завантажити|навчити)(?!\p{L})/u,
    /(?<![\p{L}-])(?:по|нај)-\p{L}{3,}/u
  ];
  const wrong=macedonianSources().flatMap(([file,text])=>foreign.flatMap(pattern=>around(text,pattern).map(match=>file+': '+match)));
  assert.deepEqual(wrong,[]);
});

test('Development uses the names that people see in ChatGPT and Claude: Skills and Connectors',()=>{
  const own=[...list('dev'),'dev/data/guide-media.json','assets/ui.js','assets/platform-navigation.js','assets/platform.js','assets/platform-help.js','assets/platform-about.js'];
  const texts=[...own.map(file=>[file,read(file)]),['dev/data mk',developmentTexts('mk')],['dev/data sq',developmentTexts('sq')]];
  const translatedName=/(?<!\p{L})(?:вештин|конектор|MCP[-\s]поврзувањ|aftësi|lidhës|lidhj\p{L}*\sMCP)\p{L}*/u,joined=/(?<!\p{L})(?:skill|connector)(?:s?[а-шѓѕјќљњџ]|s?-(?!от(?!\p{L}))[а-шѓѕјќљњџ])/u,brokenWord=/(?<!\p{L})(?:skill|connector)(?!s?(?!\p{L}))\p{L}+/u;
  assert.deepEqual(texts.flatMap(([file,text])=>[translatedName,joined,...(file.startsWith('dev/data ')?[brokenWord]:[])].flatMap(pattern=>around(text,pattern).map(match=>file+': '+match))),[]);
  const box={AINOWPlatform:{}};box.window=box;require('node:vm').runInNewContext(read('assets/platform-navigation.js'),box);
  for(const lang of ['en','mk','sq'])assert.deepEqual([box.AINOWNavigation.text(lang,'skills'),box.AINOWNavigation.text(lang,'mcp')],['Skills','Connectors'],lang);
  for(const [word,name]of [['вештин','skill'],['конектор','connector'],['aftesi','skill'],['lidhes','connector']])assert.ok(read('assets/search.js').includes(`'${word}':'${name}'`),word);
});

test('Macedonian prompts and pages speak the way a teacher here does',()=>{
  assert.deepEqual(around(read('edu/js/lang/mk/prompts.js'),/(?:Делувај|Дејствувај) како|Персона:/),[]);
  const wrong=files.flatMap(file=>around(read(file),/подготовк\p{L}* за час/u).map(match=>file+': '+match));
  assert.deepEqual(wrong,[]);
});
