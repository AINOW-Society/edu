const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const evaluate=(file,name)=>{const box={};vm.createContext(box);vm.runInContext(read(file),box,{filename:file});return JSON.parse(JSON.stringify(vm.runInContext(name,box)));};
const tools=evaluate('edu/js/tools-data.js','TOOLS_DATA');
const glossary=evaluate('edu/js/glossary-data.js','GLOSSARY_DATA');
const latinOnly=value=>!/\p{Script=Cyrillic}/u.test(value);

const inThreeLanguages=(value,where)=>{
  assert.deepEqual(Object.keys(value||{}).sort(),languages,where);
  for(const code of languages)assert.ok(value[code].trim(),where+' '+code);
  assert.ok(latinOnly(value.en)&&latinOnly(value.sq),where);
};

test('every AI tool has a working kind of address, a price, a known category and three explanations',()=>{
  const categories=tools.categories.map(item=>item.id),ids=tools.tools.map(item=>item.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(new Set(tools.tools.map(item=>item.name)).size,ids.length);
  for(const item of tools.categories)inThreeLanguages(item.name,item.id);
  for(const item of tools.tools){
    assert.equal(new URL(item.url).protocol,'https:',item.id);
    assert.ok(categories.includes(item.category),item.id+' '+item.category);
    assert.ok(['free','freemium','paid'].includes(item.price),item.id+' '+item.price);
    inThreeLanguages(item.text,item.id);
    for(const code of languages)assert.ok(item.text[code].length<=170,item.id+' '+code+' '+item.text[code].length);
  }
  for(const id of categories)assert.ok(tools.tools.some(item=>item.category===id),id);
});

test('the AI tools list leaves out services that closed or changed their name',()=>{
  const names=tools.tools.map(item=>item.name.toLowerCase()),hosts=tools.tools.map(item=>new URL(item.url).hostname.replace(/^www\./,''));
  for(const name of ['tome','socratic','quizizz ai','dall-e 3'])assert.ok(!names.includes(name),name);
  for(const host of ['tome.app','socratic.org','quizizz.com','chat.openai.com','labs.openai.com'])assert.ok(!hosts.includes(host),host);
  assert.match(tools.checked,/^\d{4}-\d{2}$/);
});

test('most listed tools can be tried without paying and the well known assistants say so',()=>{
  const price=Object.fromEntries(tools.tools.map(item=>[item.name,item.price]));
  for(const name of ['ChatGPT','Claude','Gemini','Microsoft Copilot','Perplexity'])assert.equal(price[name],'freemium',name);
  assert.ok(tools.tools.filter(item=>item.price!=='paid').length>tools.tools.length/2);
});

test('every glossary term keeps its three languages together and explains itself in plain words',()=>{
  const categories=glossary.categories.map(item=>item.id),ids=glossary.terms.map(item=>item.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const code of languages)assert.equal(new Set(glossary.terms.map(item=>item.term[code].toLowerCase())).size,ids.length,code);
  for(const item of glossary.terms){
    assert.ok(categories.includes(item.category),item.id);
    inThreeLanguages(item.term,item.id+' term');
    if(item.full)inThreeLanguages(item.full,item.id+' full');
    inThreeLanguages(item.text,item.id+' text');
    for(const code of languages)assert.ok(item.text[code].length>=40&&item.text[code].length<=330,item.id+' '+code+' '+item.text[code].length);
  }
});

test('the glossary covers what people read about AI today',()=>{
  const ids=glossary.terms.map(item=>item.id);
  for(const id of ['agent','reasoning-model','open-model','system-prompt','prompt-injection','mcp','ai-literacy','eu-ai-act','knowledge-cutoff','small-model','synthetic-media','human-review'])assert.ok(ids.includes(id),id);
});
