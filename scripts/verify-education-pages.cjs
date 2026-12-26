const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const names={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' '};
const decode=text=>text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(whole,name)=>name[0]!=='#'?names[name]??whole:String.fromCodePoint(name[1]==='x'?parseInt(name.slice(2),16):Number(name.slice(1))));
const encode=text=>String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const alone=new Set(['br','hr','img','input','link','meta']);
const raw=new Set(['script','style','noscript']);
const camel=name=>name.replace(/-(\w)/g,(_,letter)=>letter.toUpperCase()),dashed=name=>name.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());

function parse(html,document){
  const top={children:[]},open=[top];
  for(const match of html.matchAll(/<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?|\s*\/)*)\s*>|[^<]+|</gi)){
    const [whole,closing,opening,attributes]=match,parent=open.at(-1);
    if(raw.has(parent.name)&&closing?.toLowerCase()!==parent.name){parent.nodes.push(whole);continue;}
    if(closing){while(open.length>1&&open.pop().name!==closing.toLowerCase());continue;}
    if(!opening){if(!/^<!/.test(whole))(parent.nodes||parent.children).push(decode(whole));continue;}
    const node=new Element(opening.toLowerCase(),document);
    for(const [,name,,double,single,bare]of attributes.matchAll(/([^\s=>/]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))node.attributes.set(name.toLowerCase(),decode(double??single??bare??''));
    if(parent===top)top.children.push(node);else parent.append(node);
    if(!alone.has(node.name))open.push(node);
  }
  return top.children;
}

const simple=/^(?:([\w-]+|\*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:([\^*]?)=("[^"]*"|'[^']*'|[^\]]*))?\]|:(is|not)\()/;
function split(text,letters){
  const parts=[''];let depth=0;
  for(const letter of text){if('(['.includes(letter))depth++;if(')]'.includes(letter))depth--;if(!depth&&letters.includes(letter))parts.push(letter,'');else parts[parts.length-1]+=letter;}
  return parts;
}
function compound(text){
  const checks=[];let rest=text;
  while(rest){
    const match=simple.exec(rest);if(!match)throw Error('Selector not supported: '+text);
    const [whole,tag,id,style,name,how,quoted,pseudo]=match;rest=rest.slice(whole.length);
    if(tag&&tag!=='*')checks.push(node=>node.name===tag);
    if(id)checks.push(node=>node.attributes.get('id')===id);
    if(style)checks.push(node=>(' '+(node.attributes.get('class')||'')+' ').includes(' '+style+' '));
    if(name){const wanted=quoted?.replace(/^["']|["']$/g,'');checks.push(node=>{const value=node.attributes.get(name);return value!==undefined&&(wanted===undefined||(how==='^'?value.startsWith(wanted):how==='*'?value.includes(wanted):value===wanted));});}
    if(pseudo){let depth=1,end=0;while(depth){if(rest[end]==='(')depth++;if(rest[end]===')')depth--;end++;}const inner=compile(rest.slice(0,end-1));rest=rest.slice(end);checks.push(node=>inner(node)===(pseudo==='is'));}
  }
  return node=>checks.every(check=>check(node));
}
const compiled=new Map();
function compile(selector){
  if(!compiled.has(selector)){
    const choices=split(selector,',').filter(part=>part!==',').map(part=>{
      const steps=split(part.trim().replace(/\s*>\s*/g,'>'),' >').map((step,index)=>index%2?step:compound(step));
      const climb=(node,index)=>{
        if(!node||!steps[index](node))return false;
        if(!index)return true;
        if(steps[index-1]==='>')return climb(node.parentNode,index-2);
        for(let parent=node.parentNode;parent;parent=parent.parentNode)if(climb(parent,index-2))return true;
        return false;
      };
      return node=>climb(node,steps.length-1);
    });
    compiled.set(selector,node=>choices.some(choice=>choice(node)));
  }
  return compiled.get(selector);
}
const matches=(node,selector)=>compile(selector)(node);
function pick(node,test,found,first){
  for(const child of node.nodes)if(child instanceof Element){if(test(child)){found.push(child);if(first)return found;}pick(child,test,found,first);if(first&&found.length)return found;}
  return found;
}

const same=(node,other)=>assert.ok(node===other,(node?.outerHTML||'nothing').slice(0,160)+' instead of '+(other?.outerHTML||'nothing').slice(0,160));

class Element{
  constructor(name,document){Object.assign(this,{name,document,nodes:[],attributes:new Map(),listeners:{},parentNode:null,scrollTop:0,style:{}});}
  get tagName(){return this.name.toUpperCase();}
  get localName(){return this.name;}
  get children(){return this.nodes.filter(node=>node instanceof Element);}
  get firstElementChild(){return this.children[0]||null;}
  get parentElement(){return this.parentNode;}
  get isConnected(){for(let node=this;node;node=node.parentNode)if(node===this.document.documentElement)return true;return false;}
  get offsetParent(){for(let node=this;node;node=node.parentNode)if(node.hidden||node.inert)return null;return this.isConnected?this.document.body:null;}
  getAttribute(name){return this.attributes.has(name)?this.attributes.get(name):null;}
  setAttribute(name,value){this.attributes.set(name,String(value));}
  removeAttribute(name){this.attributes.delete(name);}
  hasAttribute(name){return this.attributes.has(name);}
  get className(){return this.getAttribute('class')||'';}
  set className(value){this.setAttribute('class',value);}
  get classList(){
    const node=this,all=()=>node.className.split(/\s+/).filter(Boolean),save=list=>{node.className=[...new Set(list)].join(' ');};
    return {contains:name=>all().includes(name),add:name=>save([...all(),name]),remove:name=>save(all().filter(item=>item!==name)),toggle:(name,force=!all().includes(name))=>{save(force?[...all(),name]:all().filter(item=>item!==name));return force;}};
  }
  get dataset(){
    const node=this;
    return new Proxy({},{get:(_,name)=>node.getAttribute('data-'+dashed(String(name)))??undefined,set:(_,name,value)=>{node.setAttribute('data-'+dashed(name),value);return true;}});
  }
  get value(){return this.typed??(this.name==='textarea'?this.textContent:this.name==='select'?(this.querySelector('option[selected]')||this.querySelector('option'))?.getAttribute('value')??'':this.getAttribute('value')??'');}
  set value(text){this.typed=String(text);}
  get textContent(){return this.nodes.map(node=>typeof node==='string'?node:node.textContent).join('');}
  set textContent(text){this.replaceChildren(String(text));}
  get innerHTML(){return this.nodes.map(node=>typeof node==='string'?encode(node):node.outerHTML).join('');}
  set innerHTML(html){this.replaceChildren(...parse(String(html),this.document));}
  get outerHTML(){return '<'+this.name+[...this.attributes].map(([name,value])=>' '+name+'="'+encode(value)+'"').join('')+'>'+(alone.has(this.name)?'':this.innerHTML+'</'+this.name+'>');}
  detach(){if(this.parentNode)this.parentNode.nodes.splice(this.parentNode.nodes.indexOf(this),1);this.parentNode=null;}
  insert(place,nodes){for(const node of nodes){if(node instanceof Element){const at=this.nodes.indexOf(node);if(at>=0&&at<place)place--;node.detach();node.parentNode=this;}this.nodes.splice(place++,0,node);}}
  append(...nodes){this.insert(this.nodes.length,nodes);}
  replaceChildren(...nodes){for(const node of this.children)node.parentNode=null;this.nodes=[];this.append(...nodes);}
  after(...nodes){this.parentNode.insert(this.parentNode.nodes.indexOf(this)+1,nodes);}
  replaceWith(...nodes){const parent=this.parentNode,place=parent.nodes.indexOf(this);this.detach();parent.insert(place,nodes);}
  remove(){this.detach();}
  contains(node){for(;node;node=node.parentNode)if(node===this)return true;return false;}
  matches(selector){return matches(this,selector);}
  closest(selector){for(let node=this;node;node=node.parentNode)if(matches(node,selector))return node;return null;}
  querySelectorAll(selector){return pick(this,compile(selector),[]);}
  querySelector(selector){return pick(this,compile(selector),[],true)[0]||null;}
  scrollIntoView(){this.document.shown=this;}
  get reachable(){return /^(button|input|textarea|select)$/.test(this.name)||this.name==='a'&&this.hasAttribute('href');}
  focus(){
    if(!this.reachable&&!this.hasAttribute('tabindex')||!this.offsetParent)return;
    this.document.focused=this;this.dispatch('focusin');
  }
  click(){const event=this.dispatch('click');if(!event.defaultPrevented){const link=this.closest('a[href]');if(link&&link.getAttribute('href').startsWith('#'))this.document.location.hash=link.getAttribute('href');}}
  type(text){this.typed=text;this.dispatch(this.name==='select'?'change':'input');}
  addEventListener(type,listener){(this.listeners[type]||=[]).push(listener);}
  removeEventListener(type,listener){this.listeners[type]=(this.listeners[type]||[]).filter(item=>item!==listener);}
  attachShadow(){return this.shadowRoot={innerHTML:''};}
  dispatch(type,extra={}){
    const event={type,target:this,defaultPrevented:false,preventDefault(){this.defaultPrevented=true;},stopImmediatePropagation(){this.stopped=true;},stopPropagation(){this.halted=true;},...extra};
    for(let node=this;node&&!event.halted;node=node.parentNode)for(const listener of [...node.listeners[type]||[]])listener.call(node,event);
    for(const listener of [...this.document.listeners[type]||[]])if(!event.stopped&&!event.halted)listener(event);
    return event;
  }
}
for(const name of ['id','title','lang','href','rel','src'])Object.defineProperty(Element.prototype,name,{get(){return this.getAttribute(name)||'';},set(value){this.setAttribute(name,value);}});
for(const name of ['hidden','inert','disabled'])Object.defineProperty(Element.prototype,name,{get(){return this.hasAttribute(name);},set(value){if(value)this.setAttribute(name,'');else this.removeAttribute(name);}});
Object.defineProperty(Element.prototype,'tabIndex',{get(){return Number(this.getAttribute('tabindex')??(this.reachable?0:-1));},set(value){this.setAttribute('tabindex',value);}});

const settle=async()=>{for(let turn=0;turn<12;turn++)await new Promise(resolve=>setImmediate(resolve));};

async function open({address='',lang='en',phone=false,stored,protocol='https:',missing=[],changes=()=>{}}={}){
  const [search,hash]=address.startsWith('?')?[address.split('#')[0],address.includes('#')?'#'+address.split('#')[1]:'']:['',address];
  const values=new Map(Object.entries(stored||{ainow_lang:lang})),windowListeners={},media={matches:phone,listeners:[],addEventListener(_,listener){this.listeners.push(listener);}};
  const entries=[{hash,state:null}],left=[],copied=[],opened=[],toasts=[];let place=0,waiting=null;
  const fire=(type,event={})=>{for(const listener of windowListeners[type]||[])listener({type,...event});};
  const move=(next,entry)=>{const before=entries[place].hash;if(entry)entries.splice(next,entries.length,entry);place=next;if(entries[place].hash!==before)setImmediate(()=>fire('hashchange'));};
  const location={protocol,pathname:'/edu/index.html',search,get hash(){return entries[place].hash;},set hash(value){const next=value.startsWith('#')?value:'#'+value;if(next!==entries[place].hash)move(place+1,{hash:next,state:null});},get href(){return protocol+'//x.test/edu/index.html'+search+this.hash;},replace(value){if(value.startsWith('#')){const before=entries[place].hash;entries[place]={hash:value,state:null};if(before!==value)setImmediate(()=>fire('hashchange'));}else left.push(value);},reload(){left.push('reload');}};
  const history={scrollRestoration:'auto',get state(){return entries[place].state;},replaceState(state,_,url){entries[place]={state,hash:url===undefined?entries[place].hash:url.includes('#')?url.slice(url.indexOf('#')):''};},back(){if(place)move(place-1);},forward(){if(place<entries.length-1)move(place+1);},get length(){return entries.length;}};
  const document={listeners:{},location,shown:null,currentScript:{src:'https://x.test/assets/platform.js'},title:'',addEventListener(type,listener){(this.listeners[type]||=[]).push(listener);},removeEventListener(type,listener){this.listeners[type]=this.listeners[type].filter(item=>item!==listener);},createElement(name){return new Element(name,document);},getElementById(id){return pick(this.documentElement,node=>node.attributes.get('id')===id,[],true)[0]||null;},querySelector(selector){return this.documentElement.querySelector(selector);},querySelectorAll(selector){return this.documentElement.querySelectorAll(selector);},get activeElement(){return this.focused?.isConnected?this.focused:this.body;},execCommand:()=>true};
  document.documentElement=parse(read('edu/index.html').replace(/<!DOCTYPE html>/i,''),document).find(node=>node instanceof Element);
  document.head=document.querySelector('head');document.body=document.querySelector('body');
  const sandbox={document,location,history,URL,URLSearchParams,Intl,console,setTimeout:()=>0,clearTimeout(){},navigator:{clipboard:{writeText:async text=>{copied.push(text);}}},localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)},matchMedia:query=>query.includes('max-width')?media:{matches:false},open:(...link)=>opened.push(link),scrollY:0,scrollTo({top}){this.scrollY=top;},addEventListener(type,listener){(windowListeners[type]||=[]).push(listener);}};
  sandbox.window=sandbox;vm.createContext(sandbox);sandbox.scrollTo=({top})=>{sandbox.scrollY=top;};
  const run=file=>vm.runInContext(read(file),sandbox,{filename:file});
  const late=[];
  document.head.append=script=>{const file='edu/'+script.src,done=()=>{if(missing.includes(file))script.onerror();else{run(file);script.onload();}};if(waiting)late.push([file,done]);else setImmediate(done);};
  for(const node of document.querySelectorAll('script[src]'))run(path.posix.normalize('edu/'+node.src.split('?')[0]));
  const app=vm.runInContext('({App,I18n,Router,PromptsView,PromptReader,ToolsView,GlossaryView,HomeView,TOOLS_DATA,GLOSSARY_DATA,AINOWUi,AINOWPromptText,AINOWPromptActions,AINOWNavigation})',sandbox);
  changes(app,sandbox);
  const toast=document.getElementById('toast');Object.defineProperty(toast,'textContent',{get:()=>toasts.at(-1)||'',set:text=>toasts.push(text)});
  document.listeners.DOMContentLoaded[0]();await settle();
  const page={...app,sandbox,document,values,copied,opened,left,toasts,late,history,media,fire,settle,get url(){return location.hash;},$:selector=>document.querySelector(selector),all:selector=>document.querySelectorAll(selector),
    async go(next){location.hash=next;await settle();},async press(selector){const node=typeof selector==='string'?document.querySelector(selector):selector;assert.ok(node,'missing '+selector);node.focus();node.dispatch('pointerdown');node.click();await settle();},
    async key(key,extra={}){document.activeElement.dispatch('keydown',{key,...extra});await settle();},async back(){history.back();await settle();},hold(value){waiting=value;},text:selector=>(document.querySelector(selector)?.textContent||'').replace(/\s+/g,' ').trim()};
  return page;
}

const shownView=page=>[...page.App.views].filter(id=>!page.$('#view-'+id).hidden);
const cards=page=>page.all('#view-prompts .ainow-template-title a').map(link=>link.textContent);

test('addresses from before still open the right page',async()=>{
  const page=await open();
  const cases={'':'','?view=guide&section=definition':'#/guide/definition','?view=guide':'#/guide','?view=prompts':'#/prompts','?view=tools':'#/tools','?view=glossary':'#/glossary','?view=home':'#/home','?view=resources&widget=homework':'#/resources/homework','?view=unknown':'#/home','?view=prompts#/tools':'#/tools'};
  for(const [before,after]of Object.entries(cases)){const [search,hash='']=before.split('#');assert.equal(page.App.newAddress(search,hash&&'#'+hash),after,before);}
  for(const [search,hash,target]of [['','#/help','help.html'],['','#/about','about.html'],['?view=help','','help.html'],['?view=about','','about.html'],['?intro=1','','help.html#/edu/intro']])assert.equal(page.App.newAddress(search,hash),'https://x.test/'+target);
  const old=await open({address:'?view=prompts'});assert.equal(old.url,'#/prompts');assert.deepEqual(shownView(old),['prompts']);assert.equal(old.history.length,1);
  const tour=await open({address:'?intro=1'});assert.deepEqual(tour.left,['https://x.test/help.html#/edu/intro']);assert.equal(tour.$('#view-home').innerHTML,'');
});

test('the first visit opens the overview without any window and keeps the chosen language for the other pages',async()=>{
  const page=await open({stored:{}});
  assert.equal(page.document.documentElement.lang,'mk');for(const key of ['ainow_lang','ainow-lang','language'])assert.equal(page.values.get(key),'mk');
  assert.ok(!page.values.has('ainow-theme')&&!page.values.has('theme'));
  assert.deepEqual(shownView(page),['home']);assert.equal(page.all('[role=dialog]').length,0);assert.equal(page.$('#reader').innerHTML,'');
  same(page.document.activeElement,page.document.body);assert.equal(page.document.title,'ВИ за настава и учење · AINOW Education');
  const denied=await open({changes:(_,sandbox)=>{sandbox.localStorage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};}});assert.deepEqual(shownView(denied),['home']);
});

const people=['elementary','high','university','administration'];
test('every address shows one page with one main heading, its own title and its menu item',async()=>{
  for(const lang of languages){
    const page=await open({lang});
    for(const view of ['home','prompts','tools','glossary']){
      await page.go('#/'+view);
      assert.deepEqual(shownView(page),[view]);
      const headings=page.all('#view-'+view+' h1');assert.equal(headings.length,1,lang+': '+view);
      assert.equal(page.document.title,headings[0].textContent+' · AINOW Education');
      const active=page.all('#sidebar [aria-current=page]').map(link=>link.dataset.navId);assert.deepEqual(active,[view]);
      for(const id of page.App.views.filter(name=>name!=='for'))assert.equal(page.$('#sidebar [data-nav-id='+id+']').href,'#/'+id);
    }
    await page.go('#/nowhere');assert.deepEqual(shownView(page),['home']);
  }
});

test('moving to a page puts the reader at its heading, and Back returns to the same place',async()=>{
  const page=await open({address:'#/prompts'});
  same(page.document.activeElement,page.document.body);
  page.sandbox.scrollY=1400;await page.go('#/tools');
  same(page.document.activeElement,page.$('#view-tools h1'));assert.equal(page.sandbox.scrollY,0);
  page.sandbox.scrollY=700;await page.back();assert.equal(page.url,'#/prompts');assert.equal(page.sandbox.scrollY,1400);
  page.history.forward();await page.settle();assert.equal(page.url,'#/tools');assert.equal(page.sandbox.scrollY,700);
  await page.press('.ainow-skip');same(page.document.activeElement,page.$('#view-tools h1'));assert.equal(page.url,'#/tools');
});

test('the overview counts what the reader can open in the chosen language and links to real places',async()=>{
  for(const lang of languages){
    const page=await open({lang}),number=value=>page.AINOWUi.number(lang,value),counted=(noun,value)=>page.AINOWUi.count(lang,noun,value),prompts=Object.values(page.sandbox.__embeddedPromptsByLang[lang]).flat().length;
    const places=Object.fromEntries(page.all('.ainow-starts li').map(item=>[item.querySelector('a').href,item.querySelector('.ainow-directory-count').textContent]));
    assert.deepEqual(places,{'#/guide':counted('chapters',page.Router.guideIds().length),'#/prompts':number(prompts),'#/tools':number(page.TOOLS_DATA.tools.length),'#/resources':counted('materials',3+page.sandbox.HOMEWORK_DATA.length+page.sandbox.LESSON_DATA.length),'#/glossary':number(page.GLOSSARY_DATA.terms.length)});
    assert.deepEqual(page.all('.ainow-doors a').map(link=>link.href),people.map(id=>'#/for/'+id));assert.equal(new Set(page.all('.ainow-doors a').map(link=>link.textContent)).size,4);
    assert.deepEqual(page.all('#view-home h2').map(title=>title.textContent),[page.I18n.t('home.ask'),page.I18n.t('home.direct')]);
    assert.equal(page.all('#view-home details').length+page.all('#view-home button').length,0);
  }
});

test('each of the four groups has one page with working links only, and every number is what the link then shows',async()=>{
  for(const lang of languages){
    const page=await open({lang}),number=text=>Number(text.replace(/\D/g,'')),chapters=new Set();
    for(const id of people){
      await page.go('#/for/'+id);assert.deepEqual(shownView(page),['for']);
      const name=page.sandbox.AINOWNavigation.text(lang,id),links=page.all('#view-for a').map(link=>[link.href,link.querySelector('.ainow-menu-count')?.textContent]);
      assert.equal(page.text('#view-for h1'),name);assert.equal(page.document.title,name+' · AINOW Education');assert.deepEqual(page.all('#sidebar [aria-current=page]').map(link=>link.href),['#/for/'+id]);
      assert.equal(page.all('#view-for button').length+page.all('#view-for details').length,0);assert.ok(page.all('#view-for h2').length>1);assert.doesNotMatch(page.text('#view-for'),/undefined|\[object|\bfor\./);
      assert.ok(links.length>10,lang+': '+id);
      for(const [href,count]of links){
        const [view,...parts]=href.slice(2).split('/').map(decodeURIComponent);
        if(view==='guide'){assert.ok(!parts[0]||page.Router.chapter(parts[0]),href);if(parts[1])assert.ok(page.Router.chapter(parts[0]).items.some(topic=>topic.id===parts[1]),href);if(parts[0])chapters.add(parts[0]);}
        else if(view==='prompt')assert.ok(page.PromptsView.all().some(item=>item.id===parts[0]),href);
        else if(view==='prompts'){await page.go(href);const {length}=page.PromptsView.find().items;assert.ok(length>0&&length<page.PromptsView.all().length,href);if(count)assert.equal(length,number(count),lang+': '+href);assert.equal(page.PromptsView.state.audience,parts[0]);assert.equal(page.PromptsView.state.subject,parts[1]||'');}
        else{assert.equal(view,'resources');await page.go(href);assert.equal(page.sandbox.ResourcesView.kind,parts[0]);const level={elementary:parts[1].match(/primary|middle/)?.[0],high:'high'}[id];assert.equal(page.sandbox.ResourcesView.level,level,href);if(count)assert.equal(page.sandbox.ResourcesView.ownSheets(parts[0]).length,number(count));}
      }
    }
    for(const id of page.Router.groups.university)assert.ok(chapters.has(id),id);
    const all=people.flatMap(id=>page.sandbox.AudienceView.sections(id)).flatMap(section=>section.chapters).map(chapter=>chapter.href);
    for(const audience of Object.values(page.PromptsView.groups).flat())assert.ok(all.includes('#/prompts/'+audience),audience);
    await page.go('#/for/nobody');assert.equal(page.text('#view-for h1'),page.sandbox.AINOWNavigation.text(lang,'elementary'));
  }
});

test('a prompt opened from a group page returns there, and a direct link still leads to the library',async()=>{
  for(const key of ['Escape','button']){
    const page=await open({lang:'mk',address:'#/for/administration'}),link=page.all('#view-for a').find(item=>item.href.startsWith('#/prompt/'));
    page.sandbox.scrollY=420;await page.go(link.href);assert.ok(page.$('.ainow-reader'));
    if(key==='Escape')await page.key('Escape');else await page.press('#reader [data-ui-action=close]');
    assert.equal(page.$('.ainow-reader'),null);assert.equal(page.url,'#/for/administration');assert.deepEqual(shownView(page),['for']);assert.equal(page.sandbox.scrollY,420);
    await page.go('#/prompts');assert.equal(page.PromptsView.state.audience,'all');
    const direct=await open({lang:'mk',address:link.href});await direct.key('Escape');assert.equal(direct.url,'#/prompts');
  }
});

test('the address keeps the chosen people and subject, and a wrong one never leaves an empty list',async()=>{
  const page=await open({lang:'mk',address:'#/prompts'}),address='#/prompts/primary_upper/'+encodeURIComponent('Историја');
  page.App.choose('audience:primary_upper');page.App.choose('subject:Историја');assert.equal(page.url,address);const {length}=page.PromptsView.find().items;assert.ok(length>4);
  const again=await open({lang:'mk',address});assert.equal(again.PromptsView.find().items.length,length);assert.equal(again.all('#view-prompts [data-ui-action=remove]').length,2);
  await again.go('#/tools');await again.back();assert.equal(again.PromptsView.state.subject,'Историја');
  await again.press('[data-header-control=language]');await again.press('#ainow-languages [lang=en]');assert.equal(again.PromptsView.state.subject,'');assert.equal(again.PromptsView.state.audience,'primary_upper');assert.ok(cards(again).length>0);
  for(const wrong of ['#/prompts/nobody/History','#/prompts/%E0%A4%A','#/prompts/all/Nothing']){const strange=await open({address:wrong});assert.deepEqual([strange.PromptsView.state.audience,strange.PromptsView.state.subject],['all','']);assert.equal(cards(strange).length,12);}
  page.PromptsView.clear();assert.equal(page.url,'#/prompts');
});

test('the prompt library lists every prompt of the language once, each with its own address',async()=>{
  for(const lang of languages){
    const page=await open({lang,address:'#/prompts'}),source=Object.values(page.sandbox.__embeddedPromptsByLang[lang]).flat(),items=page.PromptsView.all();
    assert.deepEqual([...items].map(item=>item.text),source.map(prompt=>prompt.prompt));
    assert.equal(new Set(items.map(item=>item.id)).size,source.length);assert.ok(items.every(item=>/^(en|mk|sq)-[\w-]+$/.test(item.id)));
    assert.equal(cards(page).length,12);assert.deepEqual(cards(page),[...items].slice(0,12).map(item=>item.title));
    const twins=new Set();for(const item of items){const key=item.subject.toLowerCase();if(item.subject){assert.ok(![...twins].some(name=>name!==item.subject&&name.toLowerCase()===key),lang+': '+item.subject);twins.add(item.subject);}}
    await page.press('#view-prompts [data-ui-action=page][data-ui-value="2"]');
    assert.deepEqual(cards(page),[...items].slice(12,24).map(item=>item.title));assert.equal(page.document.activeElement.textContent,items[12].title);
    await page.press('#view-prompts [data-ui-action=view][data-ui-value=table]');assert.equal(cards(page).length,40);assert.ok(page.$('.ainow-template-grid.is-table'));assert.equal(page.document.activeElement.dataset.uiValue,'table');
    page.$('#view-prompts select').type('name');await page.settle();const sorted=cards(page);assert.notDeepEqual(sorted,[...items].slice(0,40).map(item=>item.title));
    assert.deepEqual([...page.App.byName(sorted,title=>title)],sorted);
  }
});

test('a filter shows exactly as many prompts as it promises, for every person and subject',async()=>{
  for(const lang of languages){
    const page=await open({lang,address:'#/prompts'}),state=page.PromptsView.state;
    const rows=()=>page.all('#sidebar [data-ui-action=filter]').map(row=>[row.dataset.uiValue,Number(row.querySelector('.ainow-menu-count').textContent.replace(/\D/g,''))]);
    const first=rows();assert.ok(first.length>25);
    for(const [value,promised]of first){
      page.App.choose(value);assert.equal(page.PromptsView.find().items.length,promised,lang+': '+value);
      assert.equal(page.$('#sidebar [data-ui-value="'+value+'"]').getAttribute('aria-pressed'),'true');
      page.PromptsView.clear();
    }
    page.App.choose('audience:secondary');const narrowed=rows();
    for(const [value,promised]of narrowed.filter(([value])=>value.startsWith('subject:'))){page.App.choose(value);assert.equal(page.PromptsView.find().items.length,promised,lang+': '+value);assert.equal(state.audience,'secondary');}
    page.PromptsView.clear();assert.deepEqual(rows(),first);
  }
});

test('search looks at every school level, keeps the text and is announced',async()=>{
  for(const [lang,word]of [['en','university'],['mk','родители'],['sq','prindër']]){
    const page=await open({lang,address:'#/prompts'}),field=page.$('#prompt-search'),line=page.$('#view-prompts [role=status]');
    field.focus();field.type(word);await page.settle();
    const found=page.PromptsView.find().items;assert.ok(found.length>2,lang);assert.ok(new Set(found.map(item=>item.audience)).size>1,lang);
    assert.equal(page.$('#prompt-search'),field);same(page.document.activeElement,field);assert.equal(page.$('#view-prompts [role=status]'),line);
    assert.ok(line.textContent.startsWith(page.AINOWUi.number(lang,found.length)+' '),line.textContent);
    const level=page.all('#sidebar [data-ui-value^="audience:"]').find(row=>Number(row.querySelector('.ainow-menu-count').textContent)>0&&row.dataset.uiValue!=='audience:all');
    page.App.choose(level.dataset.uiValue);assert.equal(page.$('#prompt-search').value,word);
    await page.press('#view-prompts [data-ui-action=remove]');assert.equal(page.PromptsView.state.audience,'all');assert.equal(page.PromptsView.state.query,word);
    field.type('qqxzqx');await page.settle();assert.equal(cards(page).length,0);assert.equal(page.text('#view-prompts h2'),page.AINOWUi.text(lang,'emptyTitle'));
    await page.press('#view-prompts .ainow-empty button');assert.equal(field.value,'');assert.equal(cards(page).length,12);same(page.document.activeElement,page.$('#view-prompts .ainow-template-title a'));
  }
});

test('titles, subjects and tags from the data can never become markup',async()=>{
  const page=await open({address:'#/prompts',changes:(_,sandbox)=>{const load=sandbox.document.head.append;sandbox.document.head.append=script=>{load(script);const ready=script.onload;script.onload=()=>{if(script.src.endsWith('en/prompts.js'))sandbox.__embeddedPromptsByLang.en.teachers.unshift({title:'<img src=x onerror=alert(1)>',prompt:'Write [<b>TOPIC</b>] for <script>x</script> class',subject:'<i>Math</i>',subcategory:'secondary',tags:['<u>tag</u>']});ready();};};}});
  assert.equal(page.all('#view-prompts :is(img,i,b,script)').length,0);assert.equal(cards(page)[0],'<img src=x onerror=alert(1)>');
  await page.press('#view-prompts .ainow-template-title a');
  assert.equal(page.all('#reader :is(i,b,script,u)').length,0);assert.equal(page.all('#reader img[onerror]').length,0);assert.ok(page.text('.ainow-prompt-content').includes('<script>x</script>'));
});

test('the reader fills the blanks, copies what is on the screen and opens an app without sending the text',async()=>{
  for(const lang of languages){
    const page=await open({lang,address:'#/prompts'}),item=page.PromptsView.all().find(prompt=>page.AINOWPromptText.fields(prompt.text).length>1),blanks=page.AINOWPromptText.fields(item.text).map(field=>field.blank);
    await page.go('#/prompt/'+item.id);
    assert.equal(page.text('#ainow-reader-title'),item.title);assert.equal(page.document.title,item.title+' · AINOW Education');assert.deepEqual(shownView(page),['prompts']);
    const field=page.$('#reader [data-ui-input=field]');field.type('<b>7</b> & 8');await page.settle();
    assert.ok(page.$('.ainow-prompt-content').innerHTML.includes('&lt;b&gt;7&lt;/b&gt; &amp; 8'));assert.equal(page.all('.ainow-prompt-content b').length,0);
    await page.press('#reader [data-ui-action=copy]');assert.equal(page.copied.at(-1),item.text.split(blanks[0]).join('<b>7</b> & 8'));
    assert.equal(page.toasts.at(-1),page.AINOWUi.text(lang,'copied'));assert.equal(page.text('.ainow-reader-footer [role=status]'),page.AINOWUi.text(lang,'copied'));
    await page.press('#reader [data-ui-action=app][data-ui-value=claude]');const [url,target,how]=page.opened.at(-1);
    assert.equal(url,page.AINOWPromptActions.tools.find(tool=>tool.id==='claude').url);assert.equal(target,'_blank');assert.equal(how,'noopener');assert.equal(page.copied.length,2);assert.equal(page.copied[0],page.copied[1]);
    assert.equal(page.PromptsView.all().find(prompt=>prompt.id===item.id).text,item.text);
    await page.press('#view-prompts [data-ui-action=copy]');assert.equal(page.copied.at(-1),page.PromptsView.all()[0].text);
  }
});

test('changed text is copied, survives closing, a language change and a theme change, and goes back to the original on request',async()=>{
  const page=await open({lang:'mk',address:'#/prompts'}),original=page.PromptsView.all()[0].text;
  await page.press('#view-prompts .ainow-template-title a');const address=page.url;
  await page.press('#reader [data-ui-action=edit]');const editor=page.$('#reader textarea');same(page.document.activeElement,editor);assert.equal(editor.value.replace(/\s+/g,' '),original.replace(/\s+/g,' '));
  editor.type('Мој текст');await page.press('#reader [data-ui-action=copy]');assert.equal(page.copied.at(-1),'Мој текст');
  await page.key('Escape');assert.equal(page.url,'#/prompts');assert.equal(page.$('.ainow-reader'),null);same(page.document.activeElement,page.$('#view-prompts .ainow-template-title a'));
  await page.press('#view-prompts .ainow-template-title a');assert.equal(page.url,address);assert.equal(page.$('#reader textarea').value,'Мој текст');
  page.values.set('ainow_lang','en');page.fire('storage');await page.settle();
  assert.equal(page.I18n.lang,'en');assert.equal(page.url,address);assert.equal(page.$('#reader textarea').value,'Мој текст');assert.equal(page.$('#view-prompts h1').textContent,'Prompts');
  page.values.set('ainow-theme','dark');page.fire('storage');assert.equal(page.document.documentElement.dataset.theme,'dark');assert.equal(page.$('#reader textarea').value,'Мој текст');
  await page.press('#reader [data-ui-action=edit]');assert.equal(page.text('.ainow-prompt-content'),'Мој текст');assert.equal(page.$('#reader textarea'),null);
  await page.press('#reader [data-ui-action=reset]');await page.press('#reader [data-ui-action=copy]');assert.equal(page.copied.at(-1),original);assert.equal(page.$('#reader [data-ui-action=reset]'),null);
});

test('Back closes the reader, a shared address opens it, and a prompt that is gone says so',async()=>{
  const page=await open({address:'#/prompts'}),steps=page.history.length;page.sandbox.scrollY=900;
  await page.press(page.all('#view-prompts .ainow-template-title a')[4]);assert.equal(page.history.length,steps+1);assert.equal(page.document.body.style.overflow,'hidden');
  await page.back();assert.equal(page.$('.ainow-reader'),null);assert.equal(page.sandbox.scrollY,900);assert.ok(!page.document.body.style.overflow);
  const shared=await open({lang:'en',address:'#/prompt/mk-T-005'});assert.equal(shared.text('#ainow-reader-title'),shared.PromptsView.all('mk').find(item=>item.id==='mk-T-005').title);assert.equal(shared.$('#view-prompts h1').textContent,'Prompts');
  await shared.press('#reader [data-ui-action=close]');assert.equal(shared.url,'#/prompts');assert.equal(shared.history.length,1);same(shared.document.activeElement,shared.$('#view-prompts h1'));
  const empty=await open({address:'#/prompt/'});assert.deepEqual(shownView(empty),['prompts']);assert.equal(empty.$('.ainow-reader'),null);assert.equal(empty.toasts.length,0);
  for(const address of ['#/prompt/en-nothing','#/prompt/constructor-1','#/prompt/%broken']){const gone=await open({address});assert.equal(gone.url,'#/prompts',address);assert.equal(gone.toasts.at(-1),gone.I18n.t('prompts.missing'),address);assert.equal(gone.$('.ainow-reader'),null);assert.equal(cards(gone).length,12);}
});

test('the reader closes on the dark area only when the press began there',async()=>{
  const page=await open({address:'#/prompts'});await page.press('#view-prompts .ainow-template-title a');
  const shade=page.$('.ainow-reader-overlay');
  page.$('.ainow-prompt-content').dispatch('pointerdown');shade.dispatch('click');await page.settle();assert.ok(page.$('.ainow-reader'));
  shade.dispatch('pointerdown');shade.dispatch('click');await page.settle();assert.equal(page.$('.ainow-reader'),null);
});

test('a topic in the reader leads to the prompts about it',async()=>{
  const page=await open({lang:'mk',address:'#/prompts'});await page.press('#view-prompts .ainow-template-title a');
  const tag=page.$('#reader [data-ui-action=tag]'),name=tag.dataset.uiValue;await page.press(tag);
  assert.equal(page.$('.ainow-reader'),null);assert.equal(page.url,'#/prompts?q='+encodeURIComponent(name));assert.equal(page.$('#prompt-search').value,name);assert.ok(page.PromptsView.find().items.length>0);assert.ok(page.$('#view-prompts').contains(page.document.activeElement));
  await page.back();assert.ok(page.$('.ainow-reader'));await page.back();assert.equal(page.$('.ainow-reader'),null);assert.equal(page.$('#prompt-search').value,'');
  const {id}=page.PromptsView.all()[0],shared=await open({lang:'mk',address:'#/prompt/'+id});await shared.press('#reader [data-ui-action=tag]');await shared.back();assert.equal(shared.url,'#/prompt/'+id);assert.ok(shared.$('.ainow-reader'));
  await shared.key('Escape');assert.equal(shared.$('.ainow-reader'),null);assert.equal(shared.url,'#/prompts');assert.equal(shared.$('#prompt-search').value,'');assert.equal(cards(shared).length,12);
});

const searches=[['prompts','#prompt-search','PromptsView','audience:secondary','exam','parents'],['tools','#tool-search','ToolsView','price:paid','lesson','music'],['glossary','#glossary-search','GlossaryView','ai','prompt','data']];
test('an address with words opens the finished search without old filters',async()=>{
  for(const [view,field,name,filter,word,other]of searches){
    const page=await open({address:`#/${view}?q=${word}`}),shown=()=>page.$(`#view-${view} [role=status]`).textContent,count=words=>{const before=page[name].state.query;page[name].state.query=words;const {length}=page[name].find().items;page[name].state.query=before;return page.AINOWUi.number('en',length)+' ';};
    assert.deepEqual(shownView(page),[view]);assert.equal(page.$(field).value,word);assert.ok(shown().startsWith(count(word)),shown());assert.notEqual(count(word),count(''));
    assert.equal(page.$('#sidebar .ainow-menu-common [aria-current=page], #sidebar [aria-current=page]').getAttribute('href').split('/').at(-1),view);
    page.App.choose(filter);assert.ok(page.$(`#view-${view} [data-ui-action=remove]`));
    page.sandbox.scrollY=500;await page.go(`#/${view}?q=${other}`);
    assert.equal(page.$(field).value,other);assert.equal(page.$(`#view-${view} [data-ui-action=remove]`),null);assert.ok(shown().startsWith(count(other)),shown());same(page.document.activeElement,page.$(`#view-${view} h1`));assert.equal(page.sandbox.scrollY,0);
    await page.back();assert.equal(page.$(field).value,word);assert.equal(page.sandbox.scrollY,500);
    await page.go('#/home');await page.go(`#/${view}`);assert.equal(page.$(field).value,'');assert.ok(shown().startsWith(count('')),shown());
  }
  const strange=await open({address:'#/glossary?q=%E0%A4%A%3Cimg%20src=x%3E'});assert.ok(strange.$('#glossary-search').value.includes('<img src=x>'));assert.equal(strange.$('#view-glossary img'),null);
});

test('the address follows the typed words, so a reload and a closed prompt keep the search',async()=>{
  for(const [view,field,name]of searches){
    const page=await open({lang:'mk',address:'#/'+view}),entries=page.history.length;
    page.$(field).focus();page.$(field).type(' дете & ВИ ');await page.settle();
    assert.equal(page.url,`#/${view}?q=${encodeURIComponent('дете & ВИ')}`);assert.equal(page.history.length,entries);same(page.document.activeElement,page.$(field));
    const again=await open({lang:'mk',address:page.url});assert.equal(again.$(field).value,'дете & ВИ');assert.deepEqual([...again[name].find().items].map(item=>item.id),[...page[name].find().items].map(item=>item.id));
    page[name].clear();assert.equal(page.url,'#/'+view);
  }
  const page=await open({address:'#/prompts'});page.$('#prompt-search').type('exam');page.App.choose('audience:secondary');const before=cards(page);
  await page.press('#view-prompts .ainow-template-title a');await page.key('Escape');
  assert.equal(page.url,'#/prompts/secondary?q=exam');assert.equal(page.$('#prompt-search').value,'exam');assert.equal(page.PromptsView.state.audience,'secondary');assert.deepEqual(cards(page),before);
});

test('every AI tool shows its price and website and opens outside the app',async()=>{
  for(const lang of languages){
    const page=await open({lang,address:'#/tools'}),{tools,categories,checked}=page.TOOLS_DATA,seen=[];
    for(let step=1;step<=Math.ceil(tools.length/page.ToolsView.size);step++){
      if(step>1)await page.press('#view-tools [data-ui-action=page][data-ui-value="'+step+'"]');
      for(const card of page.all('#view-tools .ainow-template-card')){
        const link=card.querySelector('a'),tool=tools.find(item=>item.name===link.textContent.replace(/ \(.*$/,''));seen.push(tool.id);
        assert.equal(link.href,tool.url);assert.equal(link.getAttribute('target'),'_blank');assert.equal(link.rel,'noopener');
        const facts=card.querySelector('.ainow-template-facts').textContent;
        for(const fact of [categories.find(category=>category.id===tool.category).name[lang],page.I18n.t('tool.pricing.'+tool.price),new URL(tool.url).hostname.replace(/^www\./,'')])assert.ok(facts.includes(fact),lang+': '+tool.id+' '+fact);
        assert.equal(card.querySelector('.ainow-template-preview').textContent,tool.text[lang]);
      }
    }
    assert.deepEqual(seen,[...tools].map(tool=>tool.id));
    await page.go('#/home');await page.go('#/tools');
    const [year,month]=checked.split('-');assert.ok(page.text('#view-tools [role=status]').includes(page.ToolsView.months[lang][month-1]+' '+year));
    assert.equal(page.ToolsView.months[lang].length,12);assert.equal(new Set(page.ToolsView.months[lang]).size,12);assert.equal(page.ToolsView.month('2027-01',lang).split(' ')[1],'2027');
  }
});

test('AI tools are found by a word in any language, by category and by price',async()=>{
  const page=await open({lang:'sq',address:'#/tools'}),{tools}=page.TOOLS_DATA,search=word=>{page.$('#tool-search').type(word);return page.ToolsView.find().items.map(tool=>tool.id);};
  const tool=tools.find(item=>/презентаци/i.test(item.text.mk));for(const word of ['presentation','презентации','prezantim'])assert.ok(search(word).includes(tool.id),word);
  page.ToolsView.clear();
  for(const row of page.all('#sidebar [data-ui-action=filter]')){const promised=Number(row.querySelector('.ainow-menu-count').textContent);page.App.choose(row.dataset.uiValue);assert.equal(page.ToolsView.find().items.length,promised,row.dataset.uiValue);page.ToolsView.clear();}
  page.App.choose('price:free');assert.ok(page.ToolsView.find().items.every(item=>item.price==='free'));page.App.choose('category:text');assert.ok(page.ToolsView.find().items.every(item=>item.price==='free'&&item.category==='text'));
  assert.equal(page.all('#view-tools [data-ui-action=remove]').length,2);assert.equal(page.text('#view-tools .ainow-filter-count'),'2');
});

test('the glossary shows every explanation at once, in the order of the reader’s alphabet',async()=>{
  const alphabets={en:/^[A-Z]|A–Z|0–9$/,mk:/^[А-ШЃЅЈЉЊЌЏ]|A–Z|0–9$/,sq:/^[A-ZÇË]|A–Z|0–9$/};
  for(const lang of languages){
    const page=await open({lang,address:'#/glossary'}),{terms,categories}=page.GLOSSARY_DATA,rows=page.all('#view-glossary .ainow-row');
    assert.equal(rows.length,terms.length);
    const shown=rows.map(row=>terms.find(item=>'term-'+item.id===row.id));assert.equal(new Set(shown).size,terms.length);
    for(const [index,item]of shown.entries()){
      const row=rows[index];assert.ok(row.querySelector('dt').textContent.startsWith(item.term[lang]));assert.equal(row.querySelector('dd').textContent,item.text[lang]);
      const english=item.full?.en||item.term.en,name=row.querySelector('dt').textContent,note=name.slice(item.term[lang].length),marked=row.querySelectorAll('[lang=en]').map(part=>part.textContent).join(' '),has=(text,part)=>text.toLowerCase().includes(part.toLowerCase());
      assert.ok(has(name,item.full?.[lang]||''),lang+': '+item.id);
      if(lang==='en')assert.equal(row.querySelectorAll('[lang]').length,0);
      else{assert.ok(has(name,english)||has(english,item.term[lang]),lang+': '+item.id+' has no English name');if(has(note,english)&&!has(item.full?.[lang]||'',english))assert.ok(has(marked,english),lang+': '+item.id+' is not marked as English');}
      if(lang==='mk'&&note&&!/[а-ш]/i.test(note))assert.equal(marked,note,item.id);
    }
    const letters=page.all('.ainow-letters button').map(button=>button.dataset.uiValue);assert.equal(new Set(letters).size,letters.length);assert.deepEqual(letters,page.all('#view-glossary h2').map(heading=>heading.textContent));for(const letter of letters)assert.match(letter,alphabets[lang]);
    const letter=page.all('.ainow-letters button')[3];await page.press(letter);assert.equal(page.document.activeElement.id,'letter-'+letter.dataset.uiValue);same(page.document.shown,page.document.activeElement);
    for(const category of categories){page.App.choose(category.id);assert.equal(page.all('#view-glossary .ainow-row').length,terms.filter(item=>item.category===category.id).length);}
    page.GlossaryView.clear();page.$('#glossary-search').type('prompt');await page.settle();assert.ok(page.all('#view-glossary .ainow-row').length>0);
  }
});

test('Macedonian and Albanian names are sorted by their own alphabets',async()=>{
  const page=await open(),sorted=(lang,list)=>{page.I18n.lang=lang;return [...page.App.byName(list,name=>name)];};
  assert.deepEqual(sorted('mk',['Џез','Шах','Ѓорѓи','Гора','Дом','Јазик','Ива','Језеро','Њива','Нива','Zoom','2025']),['2025','Гора','Дом','Ѓорѓи','Ива','Јазик','Језеро','Нива','Њива','Џез','Шах','Zoom']);
  assert.deepEqual(sorted('sq',['Zhurmë','Zë','Çelës','Dhomë','Cak','Dy','Shtet','Sy','Gjuhë','Guri','Ëndërr','Emër']),['Cak','Çelës','Dy','Dhomë','Emër','Ëndërr','Guri','Gjuhë','Sy','Shtet','Zë','Zhurmë']);
});

test('on a phone the menu is a window that keeps the focus, and Filters shows only the filters',async()=>{
  const page=await open({phone:true,address:'#/prompts'}),panel=page.$('#sidebar'),menu=page.$('[data-header-control=menu]');
  assert.ok(panel.inert);assert.equal(panel.getAttribute('aria-hidden'),'true');assert.equal(menu.getAttribute('aria-expanded'),'false');
  await page.press(menu);
  assert.equal(panel.getAttribute('role'),'dialog');assert.equal(panel.getAttribute('aria-modal'),'true');assert.ok(!panel.inert&&!panel.hasAttribute('aria-hidden'));assert.equal(menu.getAttribute('aria-expanded'),'true');
  assert.equal(panel.getAttribute('aria-label'),page.AINOWNavigation.text('en','navigation'));assert.ok(panel.contains(page.document.activeElement));assert.ok(page.$('#sidebar-overlay').classList.contains('is-visible'));assert.ok(panel.querySelector('[data-nav-id=guide]'));
  await page.key('Tab',{shiftKey:true});same(page.document.activeElement,panel.querySelectorAll('a').at(-1));await page.key('Tab');assert.equal(page.document.activeElement.dataset.uiAction,'close');
  await page.key('Escape');assert.ok(panel.inert);assert.equal(page.document.activeElement,menu);assert.ok(!page.$('#sidebar-overlay').classList.contains('is-visible'));
  const button=page.$('#view-prompts .ainow-filter-button');await page.press(button);
  assert.equal(panel.querySelector('[data-nav-id]'),null);assert.ok(panel.querySelector('[data-ui-action=filter]'));assert.equal(panel.getAttribute('aria-label'),page.AINOWUi.text('en','filters'));assert.equal(button.getAttribute('aria-expanded'),'true');
  await page.press('#sidebar [data-ui-value="audience:secondary"]');assert.ok(panel.inert);same(page.document.activeElement,page.$('#view-prompts .ainow-filter-button'));assert.equal(page.text('#view-prompts .ainow-filter-count'),'1');
  await page.press('[data-header-control=menu]');page.$('#sidebar-overlay').dispatch('click');assert.ok(panel.inert);
  await page.press('[data-header-control=menu]');page.media.matches=false;for(const listener of page.media.listeners)listener();
  assert.ok(!panel.inert&&panel.getAttribute('role')==='complementary'&&!panel.hasAttribute('aria-hidden'));assert.ok(!page.document.body.style.overflow);assert.ok(panel.querySelector('[data-nav-id=guide]'));
  await page.press('[data-header-control=menu]');assert.equal(panel.getAttribute('role'),'complementary');assert.match(read('edu/index.html'),/<div class="ainow-sidebar[^>]*role="complementary"[^>]*id="sidebar"/);
});

test('a language change keeps the page, the search and the focus, and the last choice wins',async()=>{
  const page=await open({address:'#/tools'});page.$('#tool-search').type('Claude');await page.settle();const steps=page.history.length;
  await page.press('[data-header-control=language]');assert.equal(page.$('#ainow-languages').hidden,false);assert.equal(page.$('#ainow-languages [lang=en]').getAttribute('aria-pressed'),'true');
  await page.press('#ainow-languages [lang=sq]');
  assert.equal(page.url,'#/tools?q=Claude');assert.equal(page.history.length,steps);assert.equal(page.$('#tool-search').value,'Claude');assert.equal(page.document.documentElement.lang,'sq');assert.equal(page.$('#ainow-languages').hidden,true);same(page.document.activeElement,page.$('[data-header-control=language]'));
  for(const key of ['ainow_lang','ainow-lang','language'])assert.equal(page.values.get(key),'sq');
  page.hold(true);page.I18n.setLang('en');page.I18n.setLang('mk');assert.ok(page.late.every(([file])=>file.includes('/en/')));
  while(page.late.length){page.late.splice(0).reverse().forEach(([,done])=>done());await page.settle();}
  assert.equal(page.I18n.lang,'mk');assert.equal(page.$('#view-tools h1').textContent,'ВИ алатки');assert.match(page.sandbox.DOCS_DATA[0].title,/[А-ш]/);assert.equal(page.values.get('ainow_lang'),'mk');assert.equal(page.text('.ainow-language-code'),'MK');assert.match(page.$('[data-header-control=language]').getAttribute('aria-label'),/: MK$/);
  page.values.set('ainow_lang','constructor');page.fire('focus');await page.settle();assert.equal(page.I18n.lang,'mk');
});

test('the theme follows the other pages and is stored only when the reader changes it',async()=>{
  const page=await open(),html=page.document.documentElement;assert.equal(html.dataset.theme,'light');
  page.values.set('ainow-theme','dark');page.fire('focus');assert.equal(html.dataset.theme,'dark');assert.ok(html.classList.contains('dark'));assert.ok(!page.values.has('theme'));
  await page.press('[data-header-control=theme]');assert.equal(html.dataset.theme,'light');assert.ok(!html.classList.contains('dark'));assert.equal(page.values.get('theme'),'light');assert.equal(page.values.get('ainow-theme'),'light');
});

test('when a content file is missing the page says so and the rest keeps working',async()=>{
  const page=await open({address:'#/tools',missing:['docs','quizzes','tests','homework','lessons'].map(name=>`edu/js/lang/en/${name}.js`)});
  assert.ok(page.text('#load-problem').startsWith(page.I18n.t('load.problem')));assert.ok(page.all('#view-tools .ainow-template-card').length>0);
  await page.go('#/home');assert.equal(page.all('.ainow-doors a').length,4);assert.equal(page.all('.ainow-starts li').length,5);
  for(const id of people){await page.go('#/for/'+id);assert.ok(page.all('#view-for a').length>0,id);}
  await page.go('#/resources');assert.ok(page.text('#view-resources').includes(page.sandbox.SHEET_TEXTS.en['missing.tests']));
  await page.press('#load-problem button');assert.deepEqual(page.left,['reload']);
  const fine=await open();assert.equal(fine.$('#load-problem').innerHTML,'');
});

test('all wording of these pages exists in three languages and no key is visible',async()=>{
  const pages=['#/home',...people.map(id=>'#/for/'+id),'#/prompts','#/tools','#/glossary'],texts={};
  for(const lang of languages){
    const page=await open({lang});texts[lang]=page.I18n.translations[lang];
    for(const address of pages){await page.go(address);const text=page.text('#main-content')+' '+page.text('#sidebar');assert.doesNotMatch(text,/\b(?:home|prompts|tools|tool|glossary|load|a11y)\.[a-z]+|\{\w+\}|undefined|\[object/,lang+address);}
    assert.doesNotMatch(page.$('#main-content').innerHTML,/ style=|onclick=|<details/);
  }
  const keys=(file,start)=>[...read(file).matchAll(/\bt\('([\w.]+[a-z])'\)/g)].map(match=>start+match[1]);
  const used=new Set([...keys('edu/js/app.js',''),...keys('edu/views/home.js','home.'),...[...read('edu/views/audience.js').matchAll(/this\.t\('([a-z.]+)'\)/g)].map(match=>'for.'+match[1]),...people.flatMap(id=>['home.'+id,'for.'+id+'.intro']),'for.you',...['prompts','tools','glossary'].flatMap(name=>keys('edu/views/'+name+'.js',''))]);
  assert.ok(used.size>20);
  for(const key of used)for(const lang of languages)assert.ok(texts[lang][key]?.trim(),lang+': '+key);
});

test('the header has the controls of Business in the same order, and the list of workspaces follows the language',async()=>{
  const page=await open(),controls=()=>page.all('.ainow-header [data-header-control]'),button=()=>page.$('[data-header-control=workspaces]'),list=()=>page.$('#ainow-workspaces');
  for(const lang of languages){
    if(lang!=='en'){await page.press('[data-header-control=language]');await page.press(`#ainow-languages [lang=${lang}]`);}
    assert.deepEqual(controls().map(control=>control.dataset.headerControl),['search','workspaces','language','theme','about','menu']);
    for(const control of controls()){assert.ok(control.getAttribute('aria-label').length>2);assert.equal(control.title,control.getAttribute('aria-label'));}
    assert.equal(controls()[0].getAttribute('aria-label'),page.AINOWUi.text(lang,'searchAll'));assert.ok(controls()[0].hasAttribute('data-quick-search'));
    assert.ok(list().hidden);assert.ok(list().textContent.includes(page.AINOWUi.text(lang,'bizFor')));assert.deepEqual(page.all('#ainow-workspaces [aria-current]').map(link=>link.href),['https://x.test/edu/index.html']);
    await page.press(button());assert.equal(list().hidden,false);assert.equal(button().getAttribute('aria-expanded'),'true');
    page.$('#ainow-workspaces a').focus();await page.key('Escape');assert.ok(list().hidden);assert.equal(page.document.activeElement,button());
    await page.press(button());page.$('#view-home h1').dispatch('pointerdown');assert.ok(list().hidden);
  }
  const html=read('edu/index.html'),order=['platform.js','platform-navigation.js','ui.js','quick-search.js'].map(file=>html.indexOf('assets/'+file+'?'));
  assert.ok(order.every((place,index)=>place>(order[index-1]||0)),order.join());assert.ok(!html.includes('search-index.js'));
});

test('every search field of these pages shows the key that leads to it',async()=>{
  for(const view of ['prompts','tools','glossary']){const page=await open({address:'#/'+view});assert.equal(page.text(`#view-${view} .ainow-search-field .ainow-search-key`),'/');}
});

test('the page has the same frame as Business and nothing left over from the old windows',()=>{
  const html=read('edu/index.html'),order=['class="ainow-app"','class="ainow-header','class="ainow-app-body"','ainow-shade','ainow-sidebar ainow-sidebar-desktop','<main class="ainow-main" id="main-content"','</main>','class="platform-footer'].map(part=>html.indexOf(part));
  assert.ok(order.every((place,index)=>place>0&&(!index||place>order[index-1])),String(order));
  assert.doesNotMatch(html,/onclick=| style=|modal|onboarding|install-banner|update-banner/);
  for(const id of ['sidebar','sidebar-overlay','main-content','reader','toast','platform-footer'])assert.equal(html.split('id="'+id+'"').length,2,id);
  assert.doesNotMatch(read('edu/js/app.js')+read('edu/views/home.js')+read('edu/views/prompts.js')+read('edu/views/tools.js')+read('edu/views/glossary.js'),/localStorage\.setItem\(['"](?!ainow|theme)|fetch\(|XMLHttpRequest/);
});
