const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..'),target=path.join(root,'assets/search-index.js'),languages=['en','mk','sq'];
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');

function open(files,names=[]){
  const box={AINOW:{},Intl,URL,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'}};
  box.window=box;box.self=box;vm.createContext(box);
  for(const file of files)vm.runInContext(read(file),box,{filename:file});
  for(const name of names)box[name]=vm.runInContext(name,box);
  return box;
}
const letters=text=>[...new Set(String(text).toLowerCase().match(/\p{L}{3,}/gu)||[])];
function rareWords(items){
  const uses=new Map();
  for(const {text}of items)for(const word of letters(text))uses.set(word,(uses.get(word)||0)+1);
  return ({title,tags,text})=>{const known=letters(title+' '+tags);return letters(text).filter(word=>uses.get(word)<=20&&!known.includes(word)).join(' ');};
}
const together=value=>{const all=languages.map(lang=>value[lang]);return all.every(text=>text===all[0])?all[0]:all;};

function prompts(){
  const box=open([]);box.AINOW.loadScript=file=>'biz/'+file;
  vm.runInContext(read('biz/data/data.js'),box);
  const library=Object.entries(box.AINOW['data/data'].embeddedPromptsData).flatMap(([category,load])=>{
    const file=load(),[list]=Object.values(open([file]).AINOW[file.slice(4,-3)]);
    return list.flatMap(({id,title,tags=[],prompt})=>typeof title==='string'?[{category,id:String(id),title,tags:tags.join(' '),text:prompt}]:languages.map(lang=>({category,id,lang,title:title[lang],tags:tags[lang].join(' '),text:prompt[lang]})));
  }),rare=rareWords(library),categories={},inThree={};
  for(const item of library){
    const entry=[item.title,item.tags,rare(item)],list=categories[item.category]??=[];
    if(!item.lang)list.push([item.id,...entry]);
    else{(inThree[item.id]??=[]).push(entry);if(inThree[item.id].length===languages.length)list.push([item.id,...entry.map((_,part)=>inThree[item.id].map(version=>version[part]))]);}
  }
  return categories;
}
function lessons(){
  const {PromptsView}=open([...languages.map(lang=>`edu/js/lang/${lang}/prompts.js`),'edu/views/prompts.js']);
  return Object.fromEntries(languages.map(lang=>{
    const library=PromptsView.all(lang).map(({id,title,subject,tags,text})=>({id,title,tags:[subject,...tags].filter(Boolean).join(' '),text})),rare=rareWords(library);
    return [lang,library.map(item=>[item.id,item.title,item.tags,rare(item)])];
  }));
}
function roles(){
  const {AINOW}=open(['biz/data/data-agents.js']);
  return AINOW['data/data-agents'].agentsData.map(({id,category,name,text,tags})=>[id,category,together(name),together(text),languages.map(lang=>tags[lang].join(' '))]);
}
function situations(){
  const {AINOW}=open(['assets/platform.js',...languages.map(lang=>`biz/locales/locales-${lang}.js`),'biz/data/data-situations.js','biz/data/data-playbooks.js','assets/prompt-text.js','biz/src/situations-core.js']);
  const core=AINOW['src/situations-core'],translate=lang=>key=>key.split('.').reduce((value,part)=>value?.[part],AINOW['locales/locales-'+lang].data)??key;
  const all=(item,part)=>together(Object.fromEntries(languages.map(lang=>[lang,core[part](item,translate(lang))])));
  return core.listed(core.items(AINOW['data/data-situations'].SITUATIONS,AINOW['data/data-playbooks'].playbooksData)).map(item=>[core.address(item,0),all(item,'title'),all(item,'description')]);
}
function education(){
  const {TOOLS_DATA,GLOSSARY_DATA}=open(['edu/js/tools-data.js','edu/js/glossary-data.js'],['TOOLS_DATA','GLOSSARY_DATA']);
  const guide=lang=>open([`edu/js/lang/${lang}/docs.js`],['DOCS_DATA']).DOCS_DATA.flatMap(chapter=>[[chapter.id,'',chapter.title,chapter.text],...chapter.items.map(topic=>[chapter.id,topic.id,topic.title,chapter.title])]);
  return {tools:TOOLS_DATA.tools.map(({name,text})=>[name,together(text)]),terms:GLOSSARY_DATA.terms.map(({id,term,text})=>[id,together(term),together(text)]),guide:Object.fromEntries(languages.map(lang=>[lang,guide(lang)]))};
}
function development(){
  const {AINOW_DEV_DATA}=open(['dev/data/catalog.js']),kinds={};
  for(const {kind,id,title,summary}of AINOW_DEV_DATA.library.items)(kinds[kind]??=[]).push(['dev-skills','dev-connectors'].includes(kind)?[id,together(title)]:[id,together(title),together(summary)]);
  return kinds;
}

const source=()=>'window.AINOW_SEARCH_INDEX='+JSON.stringify({prompts:prompts(),lessons:lessons(),roles:roles(),situations:situations(),...education(),development:development()})+';\n';
module.exports={source,target};
if(require.main===module){fs.writeFileSync(target,source());console.log(path.relative(root,target),Math.round(fs.statSync(target).size/1024)+' KB');}
