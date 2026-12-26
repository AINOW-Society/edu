const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const run=(files,extra={})=>{const sandbox={URL,Intl,...extra};sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);for(const file of files)vm.runInContext(read(file),sandbox,{filename:file});return sandbox;};
const page=run(['assets/platform.js','assets/platform-navigation.js','assets/ui.js','assets/prompt-text.js','assets/prompt-actions.js','dev/core.js','assets/platform-start.js'],{document:{currentScript:{src:'https://example.test/assets/platform.js'},getElementById:()=>null},location:{protocol:'file:'}});
const start=page.AINOWStart;
const evaluate=(file,name,extra={})=>{const sandbox={...extra};vm.createContext(sandbox);vm.runInContext(read(file)+';this.found='+name+';',sandbox);return sandbox.found;};
const prompts=lang=>run([`edu/js/lang/${lang}/prompts.js`]).__embeddedPromptsByLang[lang];
const decode=html=>html.split(/<[^>]+>/).join('').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');

test('the example is a real Education template in every language, word for word',()=>{
  for(const lang of languages){
    const example=start.examples[lang],source=Object.values(prompts(lang)).flat().find(item=>item.title===example.title);
    assert.ok(source,lang+': '+example.title);assert.equal(example.prompt,source.prompt);
    assert.deepEqual([...example.fields].map(field=>field.blank),[...new Set(source.prompt.match(/\[[^\]]+\]/g))]);
    assert.ok(example.fields.every(field=>field.label&&field.value));
    assert.ok(example.prompt.includes(example.excerpt),lang+': the visible part is not a word for word part of the template');
    for(const field of example.fields)assert.ok(example.excerpt.includes(field.blank),lang+': '+field.blank);
    const rest=example.prompt.split(example.excerpt)[1].trim();assert.ok(rest.length>60);assert.ok(decode(String(start.render(lang))).includes(rest),lang+': the rest of the template is missing');
  }
});

test('the Business question is a real situation with its own answers and sentence',()=>{
  const find=(value,depth=0)=>{if(!value||typeof value!=='object'||depth>6)return null;if(value.difficult_conversation)return value.difficult_conversation;for(const key of Object.keys(value)){const found=find(value[key],depth+1);if(found)return found;}return null;};
  for(const lang of languages){
    const source=find(run([`biz/locales/locales-${lang}.js`],{AINOW:{}}).AINOW),situation=start.situations[lang];
    assert.equal(situation.title,source.title);assert.equal(situation.question,source.style_label);
    assert.deepEqual([...situation.answers],['style_direct','style_empathetic','style_diplomatic','style_assertive'].map(key=>source[key]));
    assert.ok(source.template_quick.includes(situation.sentence),lang+': '+situation.sentence);assert.ok(situation.sentence.includes('{{style}}'));
    const html=String(start.answer(lang,1));
    assert.ok(html.includes('>'+source.style_empathetic.toLowerCase()+'<'));for(const index of [0,1,2,3])assert.ok(!/ a <mark[^>]*>[aeiou]| an <mark[^>]*>[^aeiou]|<mark[^>]*>\p{Lu}/u.test(String(start.answer(lang,index))),lang+': '+start.answer(lang,index));assert.ok(!html.includes('{{'));assert.equal((html.match(/class="prompt-variable"/g)||[]).length,1);
  }
});

test('the DEV example counts tokens exactly like the token calculator',()=>{
  const core=page.AINOWDevCore,{message,reply,capacity,square}=start.context,count=(squares,id)=>squares.filter(item=>item===id).length;
  for(const history of [0,2400,6700,capacity]){
    const room=start.room(history),budget=core.budget('','',history,reply,capacity,message);
    assert.equal(room.left,budget.remaining);assert.equal(room.squares.length,capacity/square);
    assert.equal(count(room.squares,'history'),history/square);
    if(room.left>=0){assert.equal(count(room.squares,'message'),message/square);assert.equal(count(room.squares,'reply'),reply/square);assert.equal(count(room.squares,'free'),room.left/square);}
  }
  assert.ok(start.room(capacity).left<0);assert.equal(count(start.room(capacity).squares,'free'),0);
});

test('the Education example offers the same AI apps as every reader, drawn by the same shared part',()=>{
  for(const lang of languages){
    const html=String(start.render(lang)),shared=String(page.AINOWUi.create(page.AINOWUi.markup,lang).apps({}));
    assert.equal((shared.match(/data-ui-action="app"/g)||[]).length,page.AINOWPromptActions.tools.length);
    assert.ok(html.includes(shared),lang);assert.ok(html.includes(page.AINOWPromptActions.ui(lang).hint));
  }
  assert.ok(read('index.html').includes('assets/prompt-actions.js'));assert.doesNotMatch(read('landing.css'),/start-apps/);
});

test('the start page has no decorative shapes behind its cards',()=>{
  assert.ok(!/border-radius:50%[^}]*(?:aspect-ratio|width:min)|aspect-ratio:1[^}]*border-radius:50%/.test(read('landing.css')));
});

test('counts on the start page equal what each workspace really contains',()=>{
  const counts=start.counts,dev=run(['dev/data/catalog.js']).AINOW_DEV_DATA.library.items;
  for(const lang of languages)assert.equal(counts.edu.prompts[lang],Object.values(prompts(lang)).flat().length,lang);
  const kind=(id,catalogued)=>dev.filter(item=>item.kind===id&&(!catalogued||item.catalogType)).length;
  assert.equal(counts.dev['dev-guides'],dev.filter(item=>item.kind==='dev-guides'&&item.chapter).length);
  assert.equal(counts.dev['dev-skills'],kind('dev-skills',true));
  assert.equal(counts.dev['dev-connectors'],kind('dev-connectors',true));
  assert.equal(counts.dev['dev-tools'],kind('dev-tools',false));
  assert.equal(counts.dev['dev-workflows'],kind('dev-workflows',false));
  assert.equal(counts.biz.prompts,Object.values(run(['biz/data/data-counts.js']).AINOW['data/data-counts'].promptCounts).reduce((sum,value)=>sum+value,0));
  assert.equal(counts.biz.agents,run(['biz/data/data-agents.js']).AINOW['data/data-agents'].agentsData.length);
  const situations=run(['biz/data/data-situations.js']).AINOW;
  assert.equal(counts.biz.playbooks,situations['data/data-situations'].SITUATIONS.length);
  const glossary=evaluate('edu/js/glossary-data.js','GLOSSARY_DATA');
  for(const lang of languages){
    assert.equal(counts.edu.glossary,glossary.terms.length,lang);
    assert.equal(counts.edu.guide,evaluate('edu/js/lang/'+lang+'/docs.js','DOCS_DATA').length,lang);
  }
  assert.equal(counts.edu.tools,evaluate('edu/js/tools-data.js','TOOLS_DATA').tools.length);
});

test('the start page links to every section of every workspace menu',()=>{
  for(const lang of languages){
    const html=String(start.render(lang));
    for(const [workspace,entries]of Object.entries(page.AINOWNavigation.primary)){
      for(const entry of entries)assert.ok(html.includes('href="'+entry.file+'"'),lang+': '+workspace+' '+entry.file);
      for(const entry of entries)assert.ok(fs.existsSync(path.join(root,entry.file.split(/[?#]/)[0])),entry.file);
    }
  }
});

test('filling a blank replaces only that blank and keeps typed text safe',()=>{
  const example=start.examples.en,[subject,grade]=example.fields.map(field=>field.blank);
  const filled=start.fill('en',{[subject]:'Physics',[grade]:'9'});
  assert.equal(filled,example.prompt.replace(subject,'Physics').replace(grade,'9'));
  assert.equal(start.fill('en',{[subject]:'',[grade]:''}),example.prompt);
  const html=start.preview('en',{[subject]:'<img src=x>',[grade]:''});
  assert.ok(html.includes('&lt;img src=x&gt;'));assert.ok(!html.includes('<img'));assert.equal((html.match(/class="prompt-variable"/g)||[]).length,2);
  const flat=value=>value.replace(/\s+/g,'');assert.equal(flat(decode(html)),flat(example.prompt.replace(subject,'<img src=x>')));
  assert.equal(start.preview('en',{[subject]:'   ',[grade]:''}),start.preview('en',{}));
});

test('all start page wording exists in every language and none of it is a copy of English',()=>{
  const keys=Object.keys(start.copy.en).sort();
  for(const lang of languages){assert.deepEqual(Object.keys(start.copy[lang]).sort(),keys);for(const key of keys)assert.ok(String(start.copy[lang][key]).trim(),lang+':'+key);}
  for(const key of keys)for(const lang of ['mk','sq'])assert.notEqual(start.copy[lang][key],start.copy.en[key],lang+':'+key);
});

test('the first steps button opens the chapter it names',()=>{
  for(const lang of languages){
    const docs=evaluate('edu/js/lang/'+lang+'/docs.js','DOCS_DATA'),link=String(start.render(lang)).match(/href="edu\/index\.html#\/guide\/([a-z-]+)"/)[1];
    const chapter=docs.find(item=>item.id===link);assert.ok(start.copy[lang].firstOpen.includes(chapter.title),lang+': '+chapter.title);
    assert.match(String(start.render(lang)),/<header class="start-intro">(?:(?!<\/header>)[\s\S])*#\/guide\/definition/,'the first step stands under the title');
    const opened=search=>evaluate('edu/js/app.js','App',{window:{},URLSearchParams,document:{addEventListener(){}}}).newAddress(search,''),router=evaluate('edu/js/router.js','Router',{DOCS_DATA:docs});
    assert.equal(opened('?view=guide&section='+link),'#/guide/'+link);assert.equal(router.chapter(link),chapter);assert.equal(router.chapter('missing'),null);assert.equal(opened('?view=guide'),'#/guide');
  }
});

test('punctuation after a blank never moves to a line of its own',()=>{
  for(const lang of languages){
    const sentence=String(start.render(lang)).match(/<p class="start-sentence">(.*?)<\/p>/)[1];
    assert.ok(!/<input[^>]*>[.,]/.test(sentence.replace(/<span class="start-blank">.*?<\/span>/g,'')),lang);
    assert.equal((sentence.match(/<span class="start-blank"><input/g)||[]).length,start.examples[lang].fields.length);
  }
});

test('no wording is repeated inside one example',()=>{
  for(const lang of languages)for(const piece of String(start.render(lang)).split('class="start-piece"').slice(1)){
    const words=decode('<i '+piece.split('class="start-sections"')[0].replace(/></g,'>\n<')).split('\n').map(word=>word.trim()).filter(word=>word.length>8);
    assert.equal(new Set(words).size,words.length,lang+': '+words.filter((word,index)=>words.indexOf(word)!==index));
  }
});

test('the page has one visible title and labelled controls in every language',()=>{
  for(const lang of languages){
    const html=String(start.render(lang));
    assert.equal((html.match(/<h1/g)||[]).length,1);assert.ok(!html.includes('ainow-visually-hidden">AINOW'));
    assert.match(String(start.header(lang,'light')),new RegExp('<button type="button" lang="'+lang+'" aria-pressed="true"'));
  }
});

test('readers without scripts still get the title and all three workspaces',()=>{
  const html=read('index.html'),body=html.slice(html.indexOf('<main'));
  assert.ok(body.includes(start.copy.mk.title.replace(/&/g,'&amp;')));
  for(const file of ['edu/index.html','biz/index.html','dev/index.html'])assert.ok(body.includes('href="'+file+'"'),file);
});

const opening=saved=>{
  const classes=new Set(),listeners={},store=new Map(Object.entries(saved));
  const page={classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)},setAttribute(){}};
  const sandbox={document:{documentElement:page},localStorage:{getItem:key=>store.get(key)??null}};
  sandbox.window={addEventListener:(type,handler)=>{listeners[type]=handler;}};
  vm.createContext(sandbox);vm.runInContext(/<script>([\s\S]*?)<\/script[^>]*>/i.exec(read('index.html'))[1],sandbox);
  return {classes,listeners};
};

test('the version for readers without scripts never flashes while the page starts',()=>{
  const hidden=/\.([a-z-]+) main\{visibility:hidden\}/.exec(read('landing.css'))[1];
  for(const saved of [{},{'ainow-lang':'mk'},{'ainow-lang':'en'},{'ainow-lang':'sq'},{'ainow-lang':'mk','ainow-theme':'dark'}]){
    const {classes,listeners}=opening(saved);
    assert.ok(classes.has(hidden),'visible too early: '+JSON.stringify(saved));
    listeners.load();assert.ok(!classes.has(hidden),'stays hidden when a script fails: '+JSON.stringify(saved));
  }
});

test('the page is shown as soon as the first drawing is complete',()=>{
  const hidden=/\.([a-z-]+) main\{visibility:hidden\}/.exec(read('landing.css'))[1],steps=[];
  const part=name=>({addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],classList:{toggle(){}},set innerHTML(value){steps.push(name+(String(value).length>200?' drawn':' empty'));}});
  const parts={'start-header':part('header'),start:part('main'),'platform-footer':part('footer')};
  const element={setAttribute(){},classList:{remove:name=>steps.push('shown '+name)}};
  run(['assets/platform.js','assets/platform-navigation.js','assets/ui.js','assets/prompt-text.js','assets/prompt-actions.js','dev/core.js','assets/platform-start.js'],{document:{currentScript:{src:'https://example.test/assets/platform.js'},getElementById:id=>parts[id]||null,querySelector:()=>null,documentElement:element},location:{pathname:'/index.html'},localStorage:{getItem:()=>null},clearTimeout,addEventListener(){},getComputedStyle:()=>({getPropertyValue:()=>''})});
  assert.deepEqual(steps,['header drawn','main drawn','footer drawn','shown '+hidden]);
});

test('an installed app opens the chooser instead of jumping to Education',()=>{
  assert.ok(!/standalone/.test(read('index.html')));
});

test('page metadata covers all three workspaces',()=>{
  const html=read('index.html');
  for(const name of ['description','og:description']){
    const value=html.match(new RegExp('(?:name|property)="'+name+'" content="([^"]+)"'))[1];
    for(const word of ['образование','бизнис','развој'])assert.ok(value.toLowerCase().includes(word),name+': '+word);
  }
});

const css=read('assets/design-system.css'),landing=read('landing.css');
const DARK=':is(.dark,[data-theme=dark])';
const tokens=(accent='',dark=false)=>{const selector=accent?(dark?DARK+'[data-accent='+accent+'],':'[data-accent='+accent+']{'):dark?'.dark,[data-theme=dark]{':':root{--ui-font';const rule=css.split('\n').find(line=>line.startsWith(selector));assert.ok(rule,selector);return Object.fromEntries([...rule.matchAll(/(--ui-[a-z-]+):(#[0-9a-f]{3,8})/g)].map(match=>[match[1],match[2]]));};
const luminance=hex=>{const value=hex.length===4?[...hex.slice(1)].map(part=>part+part):hex.slice(1,7).match(/../g);const [r,g,b]=value.map(part=>{const channel=parseInt(part,16)/255;return channel<=.03928?channel/12.92:((channel+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;};
const contrast=(one,two)=>{const [light,dark]=[luminance(one),luminance(two)].sort((a,b)=>b-a);return (light+.05)/(dark+.05);};

test('every text colour of the new look stays readable on every surface in both themes',()=>{
  for(const dark of [false,true]){
    const base={...tokens(),...(dark?tokens('',true):{})};
    for(const accent of ['','edu','biz','dev']){
      const colours={...base,...(accent?tokens(accent,dark):{})},where=(dark?'dark':'light')+' '+(accent||'platform');
      for(const text of ['--ui-ink','--ui-soft','--ui-muted','--ui-accent'])for(const surface of ['--ui-bg','--ui-surface','--ui-inset'])assert.ok(contrast(colours[text],colours[surface])>=4.5,where+': '+text+' on '+surface+' '+contrast(colours[text],colours[surface]).toFixed(2));
      for(const text of ['--ui-ink','--ui-accent'])assert.ok(contrast(colours[text],colours['--ui-tint'])>=4.5,where+': '+text+' on tint '+contrast(colours[text],colours['--ui-tint']).toFixed(2));
      assert.ok(contrast(colours['--ui-control-line'],colours['--ui-surface'])>=3,where+': control line');
    }
  }
});

test('Google Sans is stored in the project with its licence and covers all three languages',()=>{
  const faces=read('assets/fonts/fonts.css'),files=['google-sans-latin.woff2','google-sans-latin-ext.woff2','google-sans-cyrillic.woff2','google-sans-cyrillic-ext.woff2'];
  const listed=run(['assets/platform-files.js']).AINOW_PLATFORM_FILES;
  for(const file of files){assert.ok(fs.existsSync(path.join(root,'assets/fonts',file)),file);assert.ok(faces.includes(file),file);assert.ok(listed.includes('assets/fonts/'+file),file);}
  const licence=read('assets/fonts/GoogleSans-OFL.txt');
  assert.ok(licence.includes('Copyright 2025 The Google Sans Project Authors'));assert.ok(licence.includes('SIL OPEN FONT LICENSE Version 1.1'));
  assert.ok(listed.includes('assets/fonts/GoogleSans-OFL.txt'));
  assert.ok(/--ui-font:'Google Sans'/.test(css));
});

test('the origin of every font file is recorded with its fingerprint',()=>{
  const record=JSON.parse(read('assets/fonts/google-sans-source.json')),notices=read('THIRD_PARTY_NOTICES.md');
  const files=fs.readdirSync(path.join(root,'assets/fonts')).filter(file=>file.startsWith('google-sans-')&&file.endsWith('.woff2'));
  assert.deepEqual(record.files.map(file=>file.file).sort(),files.sort());
  for(const file of record.files)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets/fonts',file.file))).digest('hex'),file.sha256,file.file);
  assert.equal(record.licence,'GoogleSans-OFL.txt');
  assert.ok(notices.includes('assets/fonts/GoogleSans-OFL.txt')&&notices.includes('assets/fonts/google-sans-source.json'));
  assert.ok(read('assets/platform-files.js').includes('assets/fonts/google-sans-source.json'));
});

test('the browser frame matches the page in light and dark',()=>{
  const html=read('index.html');
  assert.ok(html.includes('<meta name="theme-color" content="'+tokens()['--ui-bg']+'">'));
  assert.ok(!/#d97757|#faf9f7|#a94b30/i.test(html+css+landing));
});
