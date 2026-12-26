const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
function actions(extra={}){const s={AINOWPlatform:{icon:name=>'<svg data-icon="'+name+'"></svg>',href:path=>'https://example.test/'+path},...extra};s.window=s;s.self=s;vm.createContext(s);vm.runInContext(read('assets/prompt-actions.js'),s);return s;}
test('one shared part draws the five AI apps, translated, for every reader and sheet',()=>{
  const s=actions({document:{addEventListener(){}}});vm.runInContext(read('assets/ui.js'),s);assert.equal(s.AINOWPromptActions.tools.length,5);assert.deepEqual(Object.keys(s.AINOWPromptActions).sort(),['tools','ui']);
  for(const lang of ['en','mk','sq']){const ui=s.AINOWPromptActions.ui(lang),html=String(s.AINOWUi.create(s.AINOWUi.markup,lang).apps({}));for(const value of Object.values(ui))assert.ok(value);assert.ok(html.includes(ui.choose));assert.equal((html.match(/data-ui-action="app"/g)||[]).length,5);assert.equal((html.match(/<button /g)||[]).length,5);assert.equal((html.match(/<img /g)||[]).length,5);assert.equal((html.match(/<button [^>]*aria-label=/g)||[]).length,5);assert.ok(!html.includes('<details'));}
  for(const tool of s.AINOWPromptActions.tools)assert.ok(fs.existsSync(path.join(root,'assets/ai-apps',tool.id+'.svg')));
  for(const tool of s.AINOWPromptActions.tools){assert.ok(tool.url.startsWith('https://'));assert.ok(!tool.url.includes('?'));assert.equal(tool.promptUrl.split('?')[0],tool.url);}
  for(const file of ['edu/index.html','biz/index.html','biz/agents.html'])assert.ok(read(file).indexOf('prompt-actions.js')<read(file).indexOf(file.startsWith('edu')?'js/app.js':'src/config.js'));
  assert.ok(read('assets/platform-files.js').includes('assets/prompt-actions.js'));
  const icons={URL,document:{currentScript:{src:'https://example.test/assets/platform.js'}},location:{protocol:'https:'}};icons.window=icons;vm.runInNewContext(read('assets/platform.js'),icons);assert.notEqual(icons.AINOWPlatform.icon('ExternalLink'),icons.AINOWPlatform.icon('Info'));assert.ok(icons.AINOWPlatform.icon('ExternalLink').includes('M15 3h6v6'));
});
test('Education launches copy the edited text without placing its content in an external URL',()=>{
  const copied=[],opened=[],s=actions({document:{addEventListener(){}},open:(...args)=>opened.push(args)});for(const file of ['assets/prompt-text.js','assets/ui.js','edu/js/app.js','edu/views/prompts.js'])vm.runInContext(read(file),s);
  const reader=vm.runInContext('App.copy=async text=>{copied(text);};PromptReader',Object.assign(s,{copied:text=>copied.push(text)}));let click;
  reader.wire({addEventListener:(type,listener)=>{if(type==='click')click=listener;},contains:()=>true,querySelector:()=>null});
  reader.item={text:'Original instructions'};reader.state={values:{},draft:'Edited local copy',editing:false};
  const button={dataset:{uiAction:'app',uiValue:'claude'},closest:()=>button};click({target:button});
  assert.deepEqual(copied,['Edited local copy']);assert.deepEqual(opened,[['https://claude.ai/new','_blank','noopener']]);assert.equal(reader.item.text,'Original instructions');
});
