const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const languages=['en','mk','sq'];
const nodes=tree=>Array.isArray(tree)?tree.flatMap(nodes):tree&&typeof tree==='object'?[tree,...nodes(tree.children)]:[];
const raw=tree=>nodes(tree).map(node=>node.props?.dangerouslySetInnerHTML?.__html||'').join('');
const words=tree=>Array.isArray(tree)?tree.map(words).join(' '):tree&&typeof tree==='object'?words(tree.children):tree==null||typeof tree==='boolean'?'':String(tree);

function menu({phone=true,lang='en',...props}={}){
  const slots=[],effects=[],dialogs=[],closed=[],listeners=[];
  let cursor=0;
  const media={matches:phone,addEventListener:(type,run)=>listeners.push(run),removeEventListener(){}};
  const React={
    createElement:(type,settings,...children)=>({type,props:settings||{},children}),Fragment:'fragment',
    useState:initial=>{const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=value;}];},
    useRef:value=>{const i=cursor++;return slots[i]||(slots[i]={current:value});},
    useEffect:(run,watch)=>{const i=cursor++;if(!slots[i]){slots[i]=true;effects.push(run);}},
    useMemo:run=>run()
  };
  const sandbox={URL,Intl,React,lucide:{X:'x'},matchMedia:()=>media,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'file:',pathname:'/biz/index.html',hash:'#/prompts'}};
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/ui.js','biz/libs/htm.js'])vm.runInContext(read(file),sandbox,{filename:file});
  sandbox.AINOW={'src/hooks':{useLanguage:()=>({lang}),useDialog:open=>dialogs.push(open)}};
  vm.runInContext(read('biz/src/components/layout/Sidebar.js'),sandbox,{filename:'Sidebar.js'});
  const {SidebarWrapper}=sandbox.AINOW['src/components/layout/Sidebar'];
  const render=next=>{cursor=0;Object.assign(props,next);const tree=SidebarWrapper({onClose:()=>closed.push(true),children:'filters go here',...props});effects.splice(0).forEach(run=>run());return tree;};
  return {render,dialogs,closed,resize:matches=>{media.matches=matches;listeners.forEach(run=>run());}};
}
const panel=tree=>nodes(tree).find(node=>/^ainow-sidebar /.test(node.props.className||''));
const shade=tree=>nodes(tree).find(node=>/ainow-shade/.test(node.props.className||''));

test('the closed phone menu cannot be reached by keyboard or screen reader',()=>{
  const m=menu(),tree=m.render();
  assert.equal(panel(tree).props.inert,true);assert.equal(panel(tree).props['aria-hidden'],true);
  assert.equal(panel(tree).props.role,'complementary');assert.ok(!/is-visible/.test(shade(tree).props.className));assert.deepEqual(m.dialogs,[false]);
});

test('the open phone menu is a named window with every menu and a labelled close button',()=>{
  const named={en:'Navigation',mk:'Навигација',sq:'Navigimi'};
  for(const lang of languages){
    const m=menu({lang}),tree=m.render({isOpen:true}),side=panel(tree);
    assert.equal(side.props.role,'dialog');assert.equal(side.props['aria-modal'],true);assert.equal(side.props['aria-label'],named[lang]);assert.equal(side.props.inert,undefined);
    assert.match(side.props.className,/ainow-drawer-open/);assert.match(shade(tree).props.className,/is-visible/);assert.deepEqual(m.dialogs,[true]);
    for(const id of ['prompts','agents','playbooks','builder','notes','settings','about'])assert.ok(raw(tree).includes('data-nav-id="'+id+'"'),id);
    assert.ok(words(tree).includes('filters go here'));
    const close=nodes(side).find(node=>node.type==='button');assert.ok(close.props['aria-label']);close.props.onClick();shade(tree).props.onClick();assert.equal(m.closed.length,2);
  }
});

test('the filter button opens the same drawer with the filters alone',()=>{
  const named={en:'Filters',mk:'Филтри',sq:'Filtrat'};
  for(const lang of languages){
    const m=menu({lang}),tree=m.render({isOpen:'filters'});
    assert.equal(panel(tree).props['aria-label'],named[lang]);assert.ok(words(tree).includes(named[lang]));
    assert.ok(words(tree).includes('filters go here'));assert.equal(raw(tree),'');
    assert.equal(raw(m.render({isOpen:false})),'');assert.ok(raw(m.render({isOpen:true})).includes('data-nav-id="prompts"'));
  }
});

test('on wide screens the menu is part of the page and always complete',()=>{
  for(const isOpen of [false,'filters']){
    const m=menu({phone:false}),tree=m.render({isOpen}),side=panel(tree);
    assert.equal(side.type,'div');assert.equal(side.props.role,'complementary');assert.equal(side.props.inert,undefined);assert.equal(side.props['aria-hidden'],undefined);
    assert.ok(raw(tree).includes('data-nav-id="settings"'));assert.ok(words(tree).includes('filters go here'));assert.deepEqual(m.dialogs,[false]);
  }
});

test('turning a phone or widening the window closes an open drawer',()=>{
  const m=menu();m.render({isOpen:true});m.resize(false);assert.equal(m.closed.length,1);
  m.resize(true);assert.equal(m.closed.length,1);
});

function shared(){
  const listeners=new Map(),sandbox={URL,Intl,document:{currentScript:{src:'https://example.test/assets/platform.js'},addEventListener:(type,run)=>listeners.set(type,run),removeEventListener:type=>listeners.delete(type)},location:{protocol:'file:',pathname:'/biz/index.html'}};
  sandbox.window=sandbox;sandbox.self=sandbox;vm.createContext(sandbox);
  for(const file of ['assets/platform.js','assets/platform-navigation.js','assets/ui.js'])vm.runInContext(read(file),sandbox,{filename:file});
  return {...sandbox,listeners};
}

test('one short button in the header lists the three workspaces and the start page',()=>{
  const {AINOWUi:U,AINOWPlatform:P}=shared();
  for(const lang of languages)for(const current of ['edu','biz','dev','']){
    const html=String(U.create(U.markup,lang).workspaces({current})),button=html.match(/<button[^>]*data-header-control="workspaces"[^>]*>/)[0],name=U.text(lang,'workspaces');
    assert.ok(name.length<=12,name);assert.ok(html.includes('<span class="ainow-control-label">'+name+'</span>'));
    assert.ok(button.includes('aria-label="'+name+'"')&&button.includes('aria-expanded="false"')&&button.includes('aria-controls="ainow-workspaces"'));
    assert.match(html,/<nav[^>]*id="ainow-workspaces"[^>]* hidden>/);
    assert.deepEqual([...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map(match=>match[1]),['edu/index.html','biz/index.html','dev/index.html','index.html'].map(P.href));
    for(const id of ['edu','biz','dev'])assert.ok(html.includes(U.text(lang,id))&&html.includes(U.text(lang,id+'For')),lang+' '+id);
    assert.equal((html.match(/aria-current="true"/g)||[]).length,current?1:0);assert.ok(!html.includes(P.icon('Home')));
    assert.ok(html.includes(P.text(lang,'home')));assert.ok(P.text(lang,'home').length<=17,P.text(lang,'home'));
  }
});

test('the list of workspaces opens and closes by press, Escape, a choice or leaving it, and gives the focus back',()=>{
  const {AINOWUi:U,listeners}=shared(),own=new Map(),focused=[];
  const button={attributes:{'aria-controls':'list','aria-expanded':'false'},getAttribute:name=>button.attributes[name],setAttribute:(name,value)=>{button.attributes[name]=value;},contains:target=>target===button||target==='icon',focus:()=>focused.push('button')};
  const panel={hidden:true},link={closest:()=>link},line={closest:()=>null};
  const host={querySelector:selector=>selector==='[aria-controls]'?button:selector==='#list'?panel:null,addEventListener:(type,run)=>own.set(type,run),removeEventListener:type=>own.delete(type),contains:target=>[button,'icon',link,line].includes(target)};
  listeners.clear();
  const release=U.popover(host),press=target=>own.get('click')({target}),state=()=>[panel.hidden,button.attributes['aria-expanded']];
  press('icon');assert.deepEqual(state(),[false,'true']);press(line);assert.deepEqual(state(),[false,'true']);press(button);assert.deepEqual(state(),[true,'false']);
  press(button);listeners.get('pointerdown')({target:line});assert.equal(panel.hidden,false);listeners.get('pointerdown')({target:'page'});assert.deepEqual(state(),[true,'false']);
  press(button);listeners.get('focusin')({target:'page'});assert.deepEqual(state(),[true,'false']);assert.deepEqual(focused,[]);
  let stopped=0;const escape={key:'Escape',stopPropagation:()=>stopped++};own.get('keydown')(escape);assert.equal(stopped,0);
  press(button);own.get('keydown')(escape);assert.equal(stopped,1);assert.deepEqual(state(),[true,'false']);assert.deepEqual(focused,['button']);
  press(button);press(link);assert.deepEqual(state(),[true,'false']);
  release();assert.equal(own.size,0);assert.equal(listeners.size,0);
});

test('every line of a workspace menu has an icon of its own and opens its page directly',()=>{
  const {AINOWNavigation:N}=shared();
  for(const [workspace,items] of Object.entries(N.primary)){
    assert.equal(new Set(items.map(item=>item.icon)).size,items.length,workspace);
    for(const item of items)assert.ok(!item.file.includes('?view='),item.file);
  }
  assert.deepEqual([...N.primary.edu].slice(1).map(item=>item.file),['guide','prompts','tools','resources','glossary'].map(id=>'edu/index.html#/'+id));
});

test('the menu parts and the footer have different names for screen readers',()=>{
  const {AINOWNavigation:N,AINOWPlatform:P}=shared(),names=html=>[...html.matchAll(/<nav[^>]*aria-label="([^"]+)"/g)].map(match=>match[1]);
  for(const lang of languages){
    const found=[...['primary','utilities','common'].flatMap(group=>names(N.render('biz',lang,{group}))),...names(P.footer(lang))];
    assert.equal(found.length,4);assert.equal(new Set(found).size,4,found.join(' | '));
  }
});

test('every workspace menu has one house, for its overview, and names the workspace in full',()=>{
  const {AINOWNavigation:N,AINOWPlatform:P,AINOWUi:U}=shared();
  for(const lang of languages)for(const workspace of ['edu','biz','dev']){
    const html=N.render(workspace,lang);assert.equal(html.split(P.icon('Home')).length-1,1);
    assert.ok(html.includes('<p class="ainow-menu-label">'+U.text(lang,workspace)+'</p>'),lang+' '+workspace);
  }
});
