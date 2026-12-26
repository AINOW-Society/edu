const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const vendor=/^(?:biz\/libs|edu\/js\/lib|assets\/licenses|docs|android|mobile-prototype|build|dist|node_modules|AINOW-Literacy-v[\d.]+|\.[^/]+)(?:\/|$)/;
const walk=(folder='')=>fs.readdirSync(path.join(root,folder),{withFileTypes:true}).flatMap(entry=>{const name=folder?folder+'/'+entry.name:entry.name;return vendor.test(name)?[]:entry.isDirectory()?walk(name):[name];});
const files=walk();
const licence=/licen[cs]e|copyright|©/i;
const regexAfter=/(?:^|[=(,;:!&|?{}[+\-*%<>~^]|\b(?:return|typeof|case|in|of|do|else|void|delete|yield|await))\s*$/;

function commentsIn(source,{line=[],block=[],strings=[],long=[],code=false}){
  const found=[];
  function scan(from,until){
    let at=from,plain='';
    const quoted=end=>{at+=end.length;while(at<source.length&&!source.startsWith(end,at)){at+=code&&end==='`'&&source.startsWith('${',at)?0:source[at]==='\\'?2:1;if(code&&end==='`'&&source.startsWith('${',at))at=scan(at+2,'}')+1;}at+=end.length;plain+='"';};
    while(at<source.length){
      if(until&&source[at]===until)return at;
      const start=at,opener=block.find(([open])=>source.startsWith(open,at)),marker=line.find(mark=>source.startsWith(mark,at)&&(mark!=='#'||at===0||/[\s;{(]/.test(source[at-1]))),quote=[...long,...strings].find(mark=>source.startsWith(mark,at));
      if(quote){quoted(quote);continue;}
      if(opener){const end=source.indexOf(opener[1],at+opener[0].length);at=end<0?source.length:end+opener[1].length;found.push(source.slice(start,at));continue;}
      if(marker){const end=source.indexOf('\n',at);at=end<0?source.length:end;found.push(source.slice(start,at).trim());continue;}
      if(code&&source[at]==='/'&&regexAfter.test(plain.slice(-40))){at++;for(let set=false;at<source.length&&(set||source[at]!=='/');at++){if(source[at]==='\\')at++;else if(source[at]==='[')set=true;else if(source[at]===']')set=false;}at++;plain+='"';continue;}
      if(code&&source[at]==='{'){plain+='{';at=scan(at+1,'}');plain+='}';at++;continue;}
      plain+=source[at++];
    }
    return at;
  }
  scan(0);return found;
}
const kinds={
  js:{line:['//'],block:[['/*','*/']],strings:["'",'"','`'],code:true},
  css:{block:[['/*','*/']],strings:["'",'"']},
  py:{line:['#'],long:['"""',"'''"],strings:["'",'"']},
  ps1:{line:['#'],block:[['<#','#>']],strings:["'",'"']}
};
kinds.cjs=kinds.mjs=kinds.js;
function comments(file){
  const source=read(file),type=file.split('.').pop();
  if(type==='html')return [...(source.match(/<!--[\s\S]*?-->/g)||[]),...[...source.matchAll(/<script(?![^>]*(?:src=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match=>commentsIn(match[1],kinds.js)),...[...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].flatMap(match=>commentsIn(match[1],kinds.css))];
  return kinds[type]?commentsIn(source,kinds[type]).filter(text=>!text.startsWith('#!')):[];
}

test('the scanner sees comments and is not fooled by addresses, patterns or texts',()=>{
  const js="const a='https://x.test//y';const b=/[/*]\\/\\/x/;const c=`#1 ${d?'//e':`/*${f}*/`} // g`;\nreturn 4/2/1; // real\n/* two */",found=commentsIn(js,kinds.js);
  assert.deepEqual(found,['// real','/* two */']);
  assert.deepEqual(commentsIn('a{background:url("//x/*y*/")}/* z */',kinds.css),['/* z */']);
  assert.deepEqual(commentsIn('color = "#fff"\nx = 1  # real\n"""# text"""',kinds.py),['# real']);
});
test('the code carries no comments; only licence notices stay',()=>{
  const wrong=files.filter(file=>/\.(?:js|cjs|mjs|css|html|py|ps1)$/.test(file)).flatMap(file=>comments(file).filter(text=>!licence.test(text)).map(text=>file+': '+text.slice(0,80).replace(/\s+/g,' ')));
  assert.deepEqual(wrong,[]);
});
test('nothing in the app has to be unfolded before it can be read',()=>{
  const wrong=files.filter(file=>/\.(?:js|html|css)$/.test(file)&&!file.startsWith('scripts/')&&!file.startsWith('dev/data/skills/')).filter(file=>/<\/?(?:details|summary)\b|createElement\(['"](?:details|summary)/.test(read(file)));
  assert.deepEqual(wrong,[]);
});
