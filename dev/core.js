(function (root) {
  'use strict';
  const key = 'ainow_dev_v095';
  const emptyState = () => ({version:1,saved:[],read:[],drafts:{},notes:'',goal:'',results:{},lastGuide:'',skill:{}});
  const text = (value,lang='en') => typeof value === 'string' ? value : value?.[lang] || value?.en || '';
  const browse = (items,kind) => items.filter(x => x.kind===kind);
  const everyText = value => typeof value==='string' ? value : [...new Set(Object.values(value||{}).flat())].join(' ');
  const searchFields = topics => ({
    title:x=>everyText(x.title),
    tags:x=>[everyText(topics[x.topic]),x.maker,x.publisher].join(' '),
    body:x=>[everyText(x.summary),everyText(x.steps),x.sourceId].join(' ')
  });
  const smallWords={
    en:'the and of to for with is this when use your are from that by or a an'.split(' '),
    pt:'de para com não nao uma os dos das da em na e ou ao'.split(' '),
    es:'de para con una los las del en el y al por'.split(' ')
  };
  const languageOf = value => {
    const words=value.replace(/```[\s\S]*?```/g,' ').toLowerCase().match(/\p{L}+/gu)||[],letters=words.join('');
    const mostly=script=>(letters.match(script)||[]).length*3>letters.length;
    if(mostly(/\p{Script=Hangul}/gu))return 'ko';
    if(mostly(/\p{Script=Han}/gu))return 'zh';
    const hits=lang=>words.filter(word=>smallWords[lang].includes(word)).length;
    return Object.keys(smallWords).reduce((best,lang)=>hits(lang)>hits(best)?lang:best);
  };
  const matches = (items,{topic='',status='',place='',saved=[],read=[]}={}) => {
    const savedIds=new Set(saved),readIds=new Set(read.map(mark=>mark.slice(3)));
    const has={saved:x=>savedIds.has(x.id),read:x=>readIds.has(x.id),unread:x=>!readIds.has(x.id)}[status];
    const runs={online:/http|sse/,local:/stdio/}[place];
    return items.filter(x=>(!topic||x.topic===topic)&&(!has||has(x))&&(!runs||runs.test(x.facts?.transports||'')));
  };
  const estimate = (value,perToken=4) => Math.ceil(Array.from(value).length/perToken);
  const wholeNumber = value => {
    const text=String(value??'').trim();
    return /^\d{1,9}$|^\d{1,3}(?:[.,\s]\d{3}){1,3}$/.test(text)?Number(text.replace(/\D/g,'')):null;
  };
  const clean = value => Number.isFinite(Number(value)) ? Math.max(0,Math.floor(Number(value))) : 0;
  const budget = (instructions,message,history,reply,capacity,manual,perToken) => {
    const parts=[estimate(instructions,perToken),clean(history),manual===''||manual===undefined?estimate(message,perToken):clean(manual),clean(reply)];
    const total=parts.reduce((a,b)=>a+b,0),limit=clean(capacity);
    return {parts,total,capacity:limit,remaining:limit-total};
  };
  const isObject = value => !!value && typeof value==='object' && !Array.isArray(value);
  function sortState(value,items,goals,checks) {
    if(!isObject(value)||value.version!==1||!Array.isArray(value.saved)||!Array.isArray(value.read)||typeof value.notes!=='string'||!isObject(value.drafts)||value.results&&!isObject(value.results)) throw new Error('Invalid DEV state');
    const kinds=new Map(items.map(x=>[x.id,x.kind])),state=emptyState(),aside={saved:[],read:[],drafts:{},results:{},goal:'',lastGuide:'',rest:{}};
    const known={
      saved:id=>kinds.has(id),
      read:mark=>typeof mark==='string'&&/^(en|mk|sq):/.test(mark)&&kinds.has(mark.slice(3)),
      drafts:([id,draft])=>kinds.has(id)&&typeof draft==='string',
      results:([id,record])=>{
        const [lang,goalId,revision]=id.split(':'),check=checks.find(c=>c.goalId===goalId&&String(c.revision)===revision);
        return ['en','mk','sq'].includes(lang)&&!!check&&Array.isArray(record?.answers)&&record.answers.length===check.questions.length&&record.answers.every((a,i)=>Number.isInteger(a)&&a>=0&&a<check.questions[i].options.length);
      },
      goal:id=>goals.some(x=>x.id===id),
      lastGuide:id=>kinds.get(id)==='dev-guides'
    };
    state.notes=value.notes;
    if(isObject(value.skill))state.skill=value.skill;
    for(const name of ['saved','read'])for(const entry of new Set(value[name]))(known[name](entry)?state:aside)[name].push(entry);
    for(const name of ['drafts','results']){
      const entries=Object.entries(value[name]||{});
      state[name]=Object.fromEntries(entries.filter(known[name]));
      aside[name]=Object.fromEntries(entries.filter(entry=>!known[name](entry)));
    }
    for(const name of ['goal','lastGuide'])if(value[name])(known[name](value[name])?state:aside)[name]=value[name];
    aside.rest=Object.fromEntries(Object.entries(value).filter(([name])=>!Object.hasOwn(state,name)));
    const skipped=aside.saved.length+aside.read.length+Object.keys(aside.drafts).length+Object.keys(aside.results).length+(aside.goal?1:0)+(aside.lastGuide?1:0);
    return {state,aside,skipped};
  }
  function readState(raw,items,goals,checks) {
    const empty=sortState(emptyState(),[],[],[]);
    if(!raw)return {...empty,damaged:false};
    try {return {...sortState(JSON.parse(raw),items,goals,checks),damaged:false};} catch(_) {return {...empty,damaged:true};}
  }
  const stateText = (state,aside) => JSON.stringify({...aside.rest,...state,saved:[...state.saved,...aside.saved],read:[...state.read,...aside.read],drafts:{...aside.drafts,...state.drafts},results:{...aside.results,...state.results},goal:state.goal||aside.goal,lastGuide:state.lastGuide||aside.lastGuide});
  function importState(value,items,goals,checks) {
    const {state,skipped}=sortState(value,items,goals,checks);
    const texts=[value.notes,...Object.values(value.drafts),...Object.values(isObject(value.skill)?value.skill:{}).flat()],marks=[...value.read,...Object.keys(value.results||{})];
    if(![...value.saved,value.goal||'',value.lastGuide||''].every(id=>typeof id==='string')||!marks.every(mark=>typeof mark==='string'&&/^(en|mk|sq):/.test(mark))||!texts.every(entry=>typeof entry==='string'&&entry.length<=100000)) throw new Error('Invalid DEV backup');
    return {state,skipped};
  }
  function skillSections(source) {
    const match=/^(?:\uFEFF)?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
    return match?{hasMetadata:true,metadata:match[0],instructions:source.slice(match[0].length)}:{hasMetadata:false,metadata:'',instructions:source};
  }
  const escapes={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'},escape=value=>value.replace(/[&<>"']/g,char=>escapes[char]);
  const inline=value=>{
    const codes=[];
    return escape(value.replace(/(`+)([^`]+)\1(?!`)/g,(_,marks,code)=>'\u0000'+(codes.push(code)-1)+'\u0000'))
      .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(all,label,to)=>{
        if(/^https:\/\//.test(to))return '<a href="'+to+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
        if(to[0]==='#')return label;
        if(!/^(?:http:\/\/)?[\w./#-]+$/.test(to))return all;
        const code=/^\u0000(\d+)\u0000$/.exec(label);
        return (code?codes[code[1]]:label)===to?'<code>'+to+'</code>':label+' (<code>'+to+'</code>)';
      })
      .replace(/\*\*(\S(?:.*?\S)?)\*\*/g,'<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^\s*](?:[^*]*[^\s*])?)\*(?=[\s.,:;)]|$)/g,'$1<em>$2</em>')
      .replace(/\u0000(\d+)\u0000/g,(_,index)=>'<code>'+escape(codes[index])+'</code>');
  };
  const cells=line=>line.trim().replace(/\\\||`[^`]*`/g,part=>part.replace(/\\?\|/g,'\u0001')).replace(/^\||\|$/g,'').split('|').map(cell=>inline(cell.trim().replace(/\u0001/g,'|')));
  const indent=line=>/^\s*/.exec(line)[0].length,blank=line=>!line?.trim();
  const listItem=line=>/^\s*([-*+•]|\d{1,3}[.)])\s+(?=\S)/.exec(line),numbered=item=>/\d/.test(item[1]);
  const ruler=line=>/^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line||'')&&line.includes('|');
  const starts=line=>/^\s*(?:`{3,}[^`]*$|~{3,}|>|#{1,6}\s)/.test(line)||!!listItem(line);
  function readable(source) {
    const levels=[...source.replace(/^\s*(`{3,}|~{3,})[^]*?^\s*\1.*$/gm,'').matchAll(/^ {0,3}(#{1,6})\s+\S/gm)].map(match=>match[1].length).filter(level=>level>1),top=levels.length?Math.min(...levels):2;
    const parse=lines=>{
      const out=[];let at=0,match;
      while(at<lines.length){
        const line=lines[at];
        if(blank(line)||/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line))at++;
        else if((match=/^\s*(`{3,}(?=[^`]*$)|~{3,})/.exec(line))){
          const closing=new RegExp('^\\s*'+match[1][0]+'{'+match[1].length+',}\\s*$'),kept=[];
          for(at++;at<lines.length&&!closing.test(lines[at]);at++)kept.push(lines[at].slice(Math.min(indent(line),indent(lines[at]))));
          at++;out.push('<pre><code>'+escape(kept.join('\n'))+'</code></pre>');
        }else if((match=/^\s*(#{1,6})\s+(.*?)[\s#]*$/.exec(line))){
          const tag=match[1].length>top?'h4':'h3';at++;
          if(match[2])out.push('<'+tag+'>'+inline(match[2])+'</'+tag+'>');
        }else if(line.includes('|')&&ruler(lines[at+1])){
          const head=cells(line),rows=[];
          for(at+=2;at<lines.length&&!blank(lines[at])&&lines[at].includes('|');at++)rows.push(cells(lines[at]));
          out.push('<div class="dev-scroll" tabindex="0"><table><thead><tr>'+head.map(cell=>'<th>'+cell+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
        }else if(/^\s*>/.test(line)){
          const kept=[];while(at<lines.length&&/^\s*>/.test(lines[at]))kept.push(lines[at++].replace(/^\s*> ?/,''));
          out.push('<blockquote class="ainow-note">'+parse(kept).join('')+'</blockquote>');
        }else if((match=listItem(line))){
          const base=indent(line),ordered=numbered(match),first=ordered?parseInt(match[1],10):1,entries=[];let width=0;
          while(at<lines.length){
            const next=lines[at],item=listItem(next);
            if(item&&indent(next)<=base+1){if(numbered(item)!==ordered||indent(next)<base)break;width=item[0].length;entries.push([next.slice(width)]);at++;}
            else if(blank(next)){
              let ahead=at;while(ahead<lines.length&&blank(lines[ahead]))ahead++;
              const later=lines[ahead],same=later&&listItem(later)&&indent(later)<=base+1&&indent(later)>=base&&numbered(listItem(later))===ordered;
              if(!later||!same&&indent(later)<=base+1)break;
              entries.at(-1).push('');at=ahead;
            }
            else if(indent(next)>base||!starts(next)){entries.at(-1).push(next.slice(Math.min(width,indent(next))));at++;}
            else break;
          }
          const tag=ordered?'ol':'ul';
          out.push('<'+tag+(first===1?'':' start="'+first+'"')+'>'+entries.map(entry=>'<li>'+parse(entry).join('').replace(/^<p>([^]*?)<\/p>/,'$1')+'</li>').join('')+'</'+tag+'>');
        }else{
          let written='',before='';
          while(at<lines.length&&!blank(lines[at])&&(!before||!starts(lines[at])&&!(lines[at].includes('|')&&ruler(lines[at+1])))){
            const next=lines[at++].trim();
            written+=(before?before.length>=60&&!/[:.]$/.test(before)?' ':'<br>':'')+inline(next);before=next;
          }
          out.push('<p>'+written+'</p>');
        }
      }
      return out;
    };
    return parse(source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').split('\n')).join('');
  }
  const api={key,emptyState,text,browse,searchFields,languageOf,matches,estimate,wholeNumber,budget,readState,stateText,importState,skillSections,readable};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AINOWDevCore=api;
})(typeof window!=='undefined'?window:globalThis);
