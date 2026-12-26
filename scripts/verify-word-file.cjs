const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const zlib=require('node:zlib');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const entities={amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",nbsp:' '},plainText=text=>text.replace(/&(#?\w+);/g,(all,name)=>entities[name]??all);
const single=new Set(['br','col','img','hr','input']);

function parse(html){
  const body={nodeType:1,tagName:'BODY',className:'',childNodes:[]},open=[body];
  for(const [part,close,name,attributes]of html.matchAll(/<(\/?)([a-z][a-z0-9]*)((?:\s[^<>]*)?)>|[^<]+/gi)){
    if(!name){open.at(-1).childNodes.push({nodeType:3,nodeValue:plainText(part),childNodes:[]});continue;}
    if(close){assert.equal(open.pop().tagName,name.toUpperCase(),'closing '+part+' in '+html.slice(0,80));continue;}
    const node={nodeType:1,tagName:name.toUpperCase(),className:attributes.match(/class="([^"]*)"/)?.[1]||'',childNodes:[]};
    open.at(-1).childNodes.push(node);if(!single.has(name))open.push(node);
  }
  assert.equal(open.length,1,'every element is closed');
  return body;
}
function word(){
  const s={URL,console,TextEncoder,Uint8Array,DataView,DOMParser:class{parseFromString(html){return {body:parse(html)};}}};s.window=s;vm.createContext(s);
  vm.runInContext(read('assets/zip.js'),s);vm.runInContext(read('edu/js/word-file.js'),s,{filename:'word-file.js'});return s.WordFile;
}
function crc(bytes){let value=~0;for(const byte of bytes){value^=byte;for(let bit=0;bit<8;bit++)value=value>>>1^(value&1?0xedb88320:0);}return ~value>>>0;}
function unzip(file){
  const bytes=Buffer.from(file),end=bytes.length-22,parts={};
  assert.equal(bytes.readUInt32LE(end),0x06054b50,'end of the archive');
  const amount=bytes.readUInt16LE(end+10);let place=bytes.readUInt32LE(end+16);assert.equal(place+bytes.readUInt32LE(end+12),end,'the list of files is where the end says');
  for(let index=0;index<amount;index++){
    assert.equal(bytes.readUInt32LE(place),0x02014b50);const method=bytes.readUInt16LE(place+10),sum=bytes.readUInt32LE(place+16),size=bytes.readUInt32LE(place+20),length=bytes.readUInt16LE(place+28),local=bytes.readUInt32LE(place+42);
    const name=bytes.toString('utf8',place+46,place+46+length);assert.equal(bytes.readUInt32LE(local),0x04034b50);assert.equal(bytes.toString('utf8',local+30,local+30+bytes.readUInt16LE(local+26)),name);
    const start=local+30+bytes.readUInt16LE(local+26)+bytes.readUInt16LE(local+28),raw=bytes.subarray(start,start+size),content=method?zlib.inflateRawSync(raw):raw;
    assert.equal(crc(content),sum,name);parts[name]=content.toString('utf8');place+=46+length+bytes.readUInt16LE(place+30)+bytes.readUInt16LE(place+32);
  }
  assert.equal(place,end);return parts;
}
function wellFormed(xml,name){
  const open=[];assert.match(xml,/^<\?xml version="1\.0" encoding="UTF-8" standalone="yes"\?>/,name);assert.doesNotMatch(xml.replace(/&(?:amp|lt|gt|quot);/g,''),/&/,name);
  for(const [tag,close,element,,alone]of xml.replace(/^<\?[^>]*>/,'').matchAll(/<(\/?)([\w:]+)((?:\s[\w:]+="[^"<]*")*)\s*(\/?)>|<[^>]*>/g)){
    assert.ok(element,name+' '+tag);if(close)assert.equal(open.pop(),element,name);else if(!alone)open.push(element);
  }
  assert.deepEqual(open,[],name);assert.doesNotMatch(xml,/ w:\w+="-?\d+\.\d+"/,name+': Word accepts whole numbers only');
}
const build=(html,options={})=>unzip(word().fromHtml(html,{title:'Test',lang:'mk',...options}));
const body=html=>build(html)['word/document.xml'];
const texts=xml=>[...xml.matchAll(/<w:p[ >].*?<\/w:p>/gs)].map(([paragraph])=>plainText([...paragraph.matchAll(/<w:t [^>]*>([^<]*)<\/w:t>|<w:(tab|br)\/>/g)].map(([,text,space])=>space?' ':text).join('')).trim());

test('the file is a complete archive with every part that Word needs',()=>{
  const parts=build('<h1>Здраво</h1><p>Кратко &amp; јасно</p>');
  assert.deepEqual(Object.keys(parts).sort(),['[Content_Types].xml','_rels/.rels','docProps/core.xml','word/_rels/document.xml.rels','word/document.xml','word/footer1.xml','word/numbering.xml','word/settings.xml','word/styles.xml']);
  for(const [name,xml]of Object.entries(parts))wellFormed(xml,name);
  for(const [,target]of parts['word/_rels/document.xml.rels'].matchAll(/Target="([^"]+)"/g))assert.ok(parts['word/'+target],target);
  for(const [,part]of parts['[Content_Types].xml'].matchAll(/PartName="\/([^"]+)"/g))assert.ok(parts[part],part);
  assert.ok(parts['docProps/core.xml'].includes('<dc:title>Test</dc:title>'));assert.ok(parts['word/styles.xml'].includes('w:val="mk-MK"'));assert.ok(parts['word/footer1.xml'].includes('edu.ainow.mk'));
  assert.deepEqual(texts(parts['word/document.xml']),['Здраво','Кратко & јасно']);
});
test('special characters stay what they are and cannot break the file',()=>{
  const xml=body('<p>a &lt;b&gt; &amp; &quot;c&quot; „д“ ë ç\u0007</p>');wellFormed(xml,'document');assert.deepEqual(texts(xml),['a <b> & "c" „д“ ë ç']);
});
test('headings, bold and small words keep their weight',()=>{
  const xml=body('<h1>One</h1><h2>Two</h2><h3>Three</h3><p>This is <strong>important</strong> <small>(1 point)</small></p>');
  for(const level of [1,2,3])assert.ok(xml.includes(`<w:pStyle w:val="Heading${level}"/>`));
  assert.match(xml,/<w:r><w:rPr><w:b\/><\/w:rPr><w:t xml:space="preserve">important<\/w:t><\/w:r>/);assert.match(xml,/<w:sz w:val="\d+"\/><\/w:rPr><w:t xml:space="preserve">\(1 point\)<\/w:t>/);
  assert.equal(texts(xml).at(-1),'This is important (1 point)');
});
test('a numbered question hangs under its number and its options one step further in',()=>{
  const xml=body('<div class="print-item"><p class="print-row"><b>1.</b><span><strong>Why?</strong></span></p><p class="print-row is-inner"><b>А.</b><span>Because</span></p><p class="print-part print-spread"><span>Yes</span><span>No</span></p></div>');
  const [question,option,words]=[...xml.matchAll(/<w:p>.*?<\/w:p>/gs)].map(([part])=>part),left=part=>+part.match(/w:left="(\d+)"/)[1],hanging=part=>+part.match(/w:hanging="(\d+)"/)[1];
  assert.equal(left(question),hanging(question));assert.ok(left(option)>left(question));assert.ok(hanging(option)>0);assert.equal(left(words),left(question));
  assert.deepEqual(texts(xml),['1. Why?','А. Because','Yes No']);assert.match(words,/<w:tabs>.*<w:tab\/>/s);
});
test('a new page starts exactly where the sheet starts one',()=>{
  const xml=body('<div class="print-module"><h1>A</h1></div><div class="print-module print-new-page"><h1>B</h1><p>b</p></div><div class="print-new-page"><p>C</p></div>');
  const paragraphs=[...xml.matchAll(/<w:p>.*?<\/w:p>/gs)].map(([part])=>part);assert.deepEqual(paragraphs.map(part=>part.includes('<w:pageBreakBefore/>')),[false,true,false,true]);
});
test('lines, boxes, tables and cards leave room to write',()=>{
  const xml=body('<div class="print-lines"><i></i><i></i><i></i></div><div class="print-space"></div><table class="print-grid"><thead><tr><th>App</th><th>Why</th></tr></thead><tbody><tr><td>Map</td><td></td></tr></tbody></table><table class="print-cards"><tbody><tr><td>One</td><td>Two</td></tr></tbody></table><table class="print-match"><tbody><tr><td><p class="print-row is-gap"><b><i class="print-gap"></i></b><span>Left</span></p></td><td><p class="print-row is-inner"><b>A.</b><span>Right</span></p></td></tr></tbody></table><div class="print-fields"><p>Name</p><p>Class</p></div>');
  wellFormed(xml,'document');assert.equal((xml.match(/<w:between /g)||[]).length,3);assert.equal((xml.match(/<w:tbl>/g)||[]).length,5);
  assert.match(xml,/w:val="dashed"/);assert.match(xml,/<w:trHeight w:val="\d+" w:hRule="atLeast"\/>/);
  for(const [cell]of xml.matchAll(/<w:tc>.*?<\/w:tc>/gs))assert.match(cell,/<\/w:p><\/w:tc>$/,'Word refuses a cell without a paragraph');
  assert.doesNotMatch(xml,/<\/w:tbl><w:tbl>/,'two tables in a row would grow together');assert.match(xml,/<\/w:p><w:sectPr>/,'the document ends with a paragraph');
  assert.ok(texts(xml).some(text=>/^_{4,} Left$/.test(text)));assert.ok(texts(xml).includes('A. Right'));
  for(const [table]of xml.matchAll(/<w:tbl>.*?<\/w:tbl>/gs)){const columns=(table.match(/<w:gridCol /g)||[]).length;for(const [row]of table.matchAll(/<w:tr>.*?<\/w:tr>/gs))assert.equal((row.match(/<w:tc>/g)||[]).length,columns);}
});
test('columns are as wide as their words need and the name gets the most room',()=>{
  const columns=html=>[...body(html).matchAll(/<w:gridCol w:w="(\d+)"/g)].map(([,width])=>+width);
  const [time,app,reason]=columns('<table class="print-grid"><thead><tr><th>Time</th><th>What the app suggested</th><th>What it had to know about me</th></tr></thead><tbody><tr><td></td><td></td><td></td></tr></tbody></table>');
  assert.ok(time<app&&app<reason&&time>900,[time,app,reason].join());
  const [name,...others]=columns('<div class="print-fields"><p>Name and surname</p><p>Class</p><p>Date</p><p>Points out of 20</p><p>Grade</p></div>');assert.ok(others.every(width=>name>width*2&&width>=1150),[name,...others].join());
  assert.equal(new Set(columns('<table class="print-cards"><tbody><tr><td>One</td><td>A much longer card with more words</td></tr></tbody></table>')).size,1);
  for(const html of ['<table class="print-grid"><tbody><tr><td>a</td><td>bb</td><td>ccc</td></tr></tbody></table>'])assert.ok(columns(html).reduce((sum,width)=>sum+width)<=9638);
});
test('a text to hand out is printed larger than the rest',()=>{
  const xml=body('<p>Small</p><div class="print-read"><p>Large</p></div><p>Small again</p>'),runs=[...xml.matchAll(/<w:r>(.*?)<\/w:r>/gs)].map(([,part])=>+(part.match(/<w:sz w:val="(\d+)"/)?.[1]||22));
  assert.deepEqual(runs,[22,26,22]);
});
test('twelve cards fit one page and a question keeps its distance from the one before',()=>{
  const cards='<table class="print-cards"><tbody>'+'<tr><td>One</td><td>Two</td></tr>'.repeat(6)+'</tbody></table>',xml=body(cards),height=+xml.match(/<w:trHeight w:val="(\d+)"/)[1],margins=[...xml.matchAll(/<w:(?:top|bottom) w:w="(\d+)"/g)].reduce((sum,[,value])=>sum+ +value,0);
  assert.ok((height+margins)*6<16838-2*1134-1100,String(height+margins));
  const items=body('<h2>Group</h2><div class="print-item"><p class="print-row"><b>1.</b><span>One?</span></p><p class="print-row is-inner"><b>A.</b><span>Yes</span></p></div><div class="print-item"><p class="print-row"><b>2.</b><span>Two?</span></p></div>');
  const [,first,option,second]=[...items.matchAll(/<w:p>.*?<\/w:p>/gs)].map(([part])=>+(part.match(/w:before="(\d+)"/)?.[1]||0));
  assert.ok(second>=100&&option===0&&first<=second,[first,option,second].join());
});
test('every numbered list starts at one again and lists inside lists keep their step',()=>{
  const parts=build('<ol><li>a</li><li>b<ul><li>c</li></ul></li></ol><ol><li>d</li></ol><ul><li>e</li></ul>'),xml=parts['word/document.xml'];
  const used=[...xml.matchAll(/<w:ilvl w:val="(\d)"\/><w:numId w:val="(\d+)"\/>/g)].map(([,level,id])=>[+level,+id]);
  assert.equal(used.length,5);assert.equal(used[0][1],used[1][1]);assert.notEqual(used[0][1],used[3][1]);assert.equal(used[2][0],1);assert.equal(used[2][1],used[4][1]);
  for(const [,id]of used)assert.ok(parts['word/numbering.xml'].includes(`<w:num w:numId="${id}">`),String(id));
  assert.deepEqual(texts(xml),['a','b','c','d','e']);for(const [name,part]of Object.entries(parts))wellFormed(part,name);
});
test('a prompt keeps its line breaks inside a frame',()=>{
  const xml=body('<div class="print-prompt">First line\nSecond line\n\nNew part</div>');assert.match(xml,/<w:tbl>/);assert.equal((xml.match(/<w:br\/>/g)||[]).length,3);
});
module.exports={parse,unzip,wellFormed,texts,plainText};
