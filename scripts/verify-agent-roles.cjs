const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const languages=['en','mk','sq'],ways=['short','detailed','options','check','future','steps'];
const s={};s.window=s;vm.createContext(s);
for(const file of ['assets/prompt-text.js','biz/data/data-agents.js','biz/src/agents-core.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),s,{filename:file});
const roles=s.AINOW['data/data-agents'].agentsData,core=s.AINOW['src/agents-core'],Text=s.AINOWPromptText;
const plain=value=>JSON.parse(JSON.stringify(value));
const spoken=value=>String(value).replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm,'').replace(/\s+/g,' ').trim();
const kinds={gov:10,sales:10,product:10,ai:10,data:10,hr:10,log:10,cyber:10,realestate:10,science:10,psych:10,eco:10,ngo:25,marketing:20,edu:20,files:20,utility:20,pmo:20,business:20,research:20,writing:20,dev:20,creative:20,health:20};

test('the library has 365 roles in the same fields of work and with the same numbers as before',()=>{
  assert.equal(roles.length,365);assert.equal(new Set(roles.map(role=>role.id)).size,365);
  const found={};
  for(const {id,category}of roles){assert.match(id,new RegExp('^agent-'+category+'-\\d+$'));found[category]=(found[category]||0)+1;}
  assert.deepEqual(found,kinds);
  assert.deepEqual(plain(roles.map(role=>Number(role.id.split('-').at(-1))).sort((a,b)=>a-b)),Array.from({length:365},(_,index)=>index+1));
});

test('every role is complete in the three languages and has its own name',()=>{
  for(const lang of languages){
    const names=new Set();
    for(const role of roles){
      const at=role.id+' '+lang;
      assert.ok(role.name[lang].length>=3&&role.name[lang].length<=46,at+': '+role.name[lang]);
      assert.ok(role.text[lang].length>=28&&role.text[lang].length<=130,at+': '+role.text[lang]);
      assert.ok(role.ask[lang].length>=10&&role.ask[lang].length<=78,at+': '+role.ask[lang]);
      assert.equal(role.how[lang].length,3,at);assert.equal(new Set(role.how[lang]).size,3,at);
      for(const line of role.how[lang])assert.match(line,/^[\p{Lu}\d„"].{22,150}[.?]$/u,at+': '+line);
      assert.ok(role.tags[lang].length>=2,at);
      const name=role.name[lang].toLowerCase();assert.ok(!names.has(name),at+' is used twice: '+name);names.add(name);
    }
  }
});

test('each language is really that language',()=>{
  for(const role of roles){
    const text=lang=>[role.name[lang],role.text[lang],role.ask[lang],...role.how[lang]].join(' ');
    assert.doesNotMatch(text('en')+text('sq'),/\p{Script=Cyrillic}/u,role.id);
    assert.ok((text('mk').match(/\p{Script=Cyrillic}/gu)||[]).length>text('mk').length/2,role.id);
    assert.doesNotMatch(text('mk'),/[ъьщюяйыэёћђ]/iu,role.id);
    assert.notEqual(role.how.sq.join(' '),role.how.en.join(' '),role.id);
  }
});

test('the names and texts use plain words',()=>{
  const empty=/\b(?:guru|ninja|world-class|cutting-edge|leverag\w*|unlock\w*|elevate|empower\w*|seamless\w*|robust|holistic|actionable|deep[- ]dive|synerg\w*|delve|supercharge|game-changing)\b/i;
  for(const role of roles)for(const line of [role.name.en,role.text.en,role.ask.en,...role.how.en])assert.doesNotMatch(line,empty,role.id+': '+line);
});

test('every role and every kind of answer becomes one readable text with one field to fill in',()=>{
  for(const lang of languages){
    const words=core.ui(lang);assert.deepEqual(plain(Object.keys(words.ways)),ways);
    for(const role of roles)for(const way of core.ways){
      const text=core.text(role,way,lang),at=role.id+' '+way.id+' '+lang;
      assert.deepEqual(plain(Text.fields(text)).map(field=>[field.hint?field.name+': '+field.hint:field.name,field.options]),[[role.ask[lang],null]],at);
      for(const part of [role.name[lang],role.text[lang],...role.how[lang],words.ways[way.id].tell,words.always,...(role.care?[words.care[role.care]]:[])])assert.ok(text.includes(part),at+': '+part);
      assert.doesNotMatch(text,/undefined|null|\{|\}|\[ROLE|SYSTEM/,at);
      assert.equal(spoken(Text.blocks(text).map(block=>block.text??block.items.join(' ')).join(' ')),spoken(text),at);
    }
  }
});

test('health, legal, money, security and personal topics carry a plain caution',()=>{
  const kinds=['health','law','money','safety','people'];
  for(const lang of languages)assert.deepEqual(plain(Object.keys(core.ui(lang).care)),kinds,lang);
  for(const role of roles)assert.ok(role.care===undefined||kinds.includes(role.care),role.id);
  for(const [category,care]of [['health','health'],['cyber','safety']])for(const role of roles.filter(role=>role.category===category))assert.ok(role.care,role.id+' needs a caution such as '+care);
});

test('all 2,190 addresses from earlier versions lead to a role and a kind of answer',()=>{
  const seen=new Set();
  for(const role of roles)for(const [index,way]of core.ways.entries()){
    const id=role.id+(index?'-v'+(index-1):''),opened=core.open(roles,id);
    assert.equal(opened.role,role);assert.equal(opened.way,way);assert.equal(core.idOf(role,way),id);assert.equal(core.address(role,way),'#/agent/'+id);seen.add(id);
  }
  assert.equal(seen.size,2190);
  for(const id of ['','agent-gov-9999','agent-gov-1-v5','agent-gov-1-v9','agent-gov-1-','__proto__',undefined])assert.equal(core.open(roles,id),null,String(id));
});
