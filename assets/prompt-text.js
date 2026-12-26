
(function () {
  'use strict';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const translations = {
    en: {instructions:'Prompt',edit:'Edit text',preview:'Preview',reset:'Reset changes',editing:'Editing your copy',unsaved:'Your changes are not saved. To keep them, copy the text.',unsavedNotes:'Your changes are not saved. To keep them, copy the text or choose “Add to notes”.'},
    mk: {instructions:'Промпт',edit:'Уреди текст',preview:'Преглед',reset:'Откажи ги измените',editing:'Ја уредувате вашата копија',unsaved:'Измените не се чуваат. За да не ги изгубите, копирајте го текстот.',unsavedNotes:'Измените не се чуваат. За да не ги изгубите, копирајте го текстот или изберете „Додај во белешки“.'},
    sq: {instructions:'Prompti',edit:'Redakto tekstin',preview:'Pamje paraprake',reset:'Anulo ndryshimet',editing:'Po redaktoni kopjen tuaj',unsaved:'Ndryshimet nuk ruhen. Që të mos i humbni, kopjojeni tekstin.',unsavedNotes:'Ndryshimet nuk ruhen. Që të mos i humbni, kopjojeni tekstin ose zgjidhni “Shto te shënimet”.'}
  };
  function sentences(text) {
    const parts = [], breaks = /[.!?][”"’)]*\s+(?=[\p{Lu}\p{N}\[])/gu;
    let start = 0, match;
    while ((match = breaks.exec(text))) {
      const end = match.index + match[0].trimEnd().length;
      if (text.lastIndexOf('[',end)>text.lastIndexOf(']',end)) continue;
      if (/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc)|\be\.g|\bi\.e)\.$/i.test(text.slice(start,end))) continue;
      parts.push(text.slice(start,end)); start = breaks.lastIndex;
    }
    if (text.slice(start).trim()) parts.push(text.slice(start).trim());
    return parts;
  }
  function commaItems(text) {
    const items = []; let start = 0, depth = 0, quote = '';
    for (let i=0;i<text.length;i++) {
      const c=text[i];
      if (quote) { if(c===quote && text[i-1]!=='\\')quote=''; continue; }
      if (c==='"' || c==='“') {quote=c==='“'?'”':c;continue;}
      if ('([{'.includes(c))depth++;
      if (')]}'.includes(c))depth=Math.max(0,depth-1);
      if(c===',' && depth===0){items.push(text.slice(start,i+1).trim());start=i+1;}
    }
    items.push(text.slice(start).trim()); return items;
  }
  function prose(text) {
    const colon=text.indexOf(':');
    if (colon>0 && !/https?$/i.test(text.slice(0,colon))) {
      const lead=text.slice(0,colon+1), tail=text.slice(colon+1).trim();
      const numbered=tail.split(/\s+(?=\(\d+\)\s)/);
      if(numbered.length>=2 && numbered.every(x=>/^\(\d+\)\s/.test(x)))return [{type:'paragraph',text:lead},{type:'list',items:numbered}];
      const items=commaItems(tail);
      if(items.length>=3 && items.every(x=>/^(?:(?:and|or|и|или|dhe|ose)\s+)?(?:a|an|the|three|two|four|five|një|dy|tre|еден|една|едно|две|три)\b/i.test(x)))return [{type:'paragraph',text:lead},{type:'list',items}];
    }
    return [{type:'paragraph',text}];
  }
  function blocks(value) {
    const text=String(value??'').replace(/\r\n?/g,'\n');
    if (/^\s*(?:\{|\[\s*\{|<\?php|#!)/.test(text)) return [{type:'code',text}];
    if(text.includes('```')) return [{type:'code',text}];
    const out=[];
    for(const paragraph of text.split(/\n\s*\n/)) {
      if(!paragraph.trim())continue;
      const lines=paragraph.trim().split('\n');
      const isHeading=line=>/^#{1,4}\s+/.test(line)||(/^[\p{Lu}\d][\p{Lu}\d\s/&(),:–—-]{2,79}$/u.test(line)&&/\p{Lu}/u.test(line));
      const isBullet=line=>/^\s*(?:[-*•]|\d+[.)])\s+/.test(line);
      if(lines.some(isHeading)||lines.some(isBullet)) {
        let pending=[],list=[],first;
        const flushText=()=>{if(pending.length){out.push(...prose(pending.join('\n')));pending=[];}};
        const flushList=()=>{if(list.length){out.push({type:'list',items:list,...(first?{first}:{})});list=[];}};
        for(const line of lines) {
          if(isHeading(line)){flushText();flushList();out.push({type:'heading',text:line.replace(/^#{1,4}\s+/,'')});}
          else if(isBullet(line)){
            flushText();const number=Number(line.match(/^\s*(\d+)/)?.[1]||0);
            if(list.length&&Boolean(first)!==Boolean(number))flushList();
            if(!list.length)first=number;
            list.push(line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,''));}
          else {flushList();pending.push(line);}
        }
        flushText();flushList();continue;
      }
      if(paragraph.length>220 && !paragraph.includes('\n'))sentences(paragraph).forEach(part=>out.push(...prose(part)));
      else out.push(...prose(paragraph.trim()));
    }
    return out;
  }
  function isBlank(blank,before) {
    const inner=blank.slice(1,-1).trim();
    return /\p{L}/u.test(inner) && !/[\p{L}\p{N}]/u.test(before) && !/^\p{Lu}[\p{Lu}\p{N}\s_/&-]*:/u.test(inner) && !/^\d+\s*%\s*CI\b/i.test(inner) && !/^(?:PAUZË|PAUSE|ПАУЗА)(?:\s+\d.*)?$/iu.test(inner);
  }
  function pieces(value) {
    const text=String(value??''), out=[]; let end=0;
    for(const match of text.matchAll(/\[[^\[\]\n]*\]/g)) {
      if(!isBlank(match[0],text[match.index-1]||''))continue;
      out.push({text:text.slice(end,match.index)},{text:match[0],blank:true}); end=match.index+match[0].length;
    }
    out.push({text:text.slice(end)}); return out;
  }
  function given(values,key) {
    const value=values&&Object.prototype.hasOwnProperty.call(values,key)?String(values[key]??''):'';
    return value.trim()?value:'';
  }
  function describe(blank) {
    const inner=blank.slice(1,-1).trim(), [,label,rest]=inner.match(/^(.+?)(?::\s+|,\s+(?=(?:e\.g|psh|пр|на пр)\.|(?:for example|на пример|për shembull)\s))(.*)$/u)||[,inner,''];
    const options=inner.includes('|')?(rest||inner).split('|').map(option=>option.trim()).filter(Boolean):null;
    const upper=label.split(/\s+/).every(word=>/^(?:or|and|ose|dhe|или|и)$/.test(word)||!/\p{Ll}/u.test(word));
    const words=(upper?label.toLowerCase():label).replace(/_/g,' ');
    return {blank,name:words.charAt(0).toUpperCase()+words.slice(1),hint:options?'':rest,options};
  }
  function fields(text) { return [...new Set(pieces(text).filter(part=>part.blank).map(part=>part.text))].map(describe); }
  function fill(text,values) { return pieces(text).map(part=>part.blank&&given(values,part.text)||part.text).join(''); }
  function article(word,value) {
    const next=value.match(/[\p{L}\p{N}]+/u)?.[0].normalize('NFD')||'';
    if(!/^[a-z\d]/i.test(next))return word;
    const spelled=/^[A-Z][A-Z\d]*$/.test(next)&&(next.length<4||!/[AEIOU]/.test(next));
    const an=spelled?/^[AEFHILMNORSX]/.test(next):/^(?:8|1[18](?!\d)|hour|honest|honou?r|heir|(?!uni(?![nmd])|us[aeu]|ut[io]|uk|eu|one$|once$)[aeiou])/i.test(next);
    return word[0]+(an?'n':'');
  }
  function template(text,values,lang) {
    return String(text??'').replace(/(?:\b(an?)(\s+))?\{\{([^{}]+)\}\}(\.)?/gi,(match,word,space,key,stop='')=>{
      const value=given(values,key.trim());
      if(!value)return match;
      return (word?(lang==='en'?article(word,value):word)+space:'')+value+(/[.!?…]\s*$/.test(value)?'':stop);
    });
  }
  function inline(value,values) {
    return pieces(value).map(part=>part.blank?'<mark class="prompt-variable">'+escape(given(values,part.text)||part.text)+'</mark>':escape(part.text)).join('').replace(/\*\*(?=[^\s*])(.+?)(?<=[^\s*])\*\*/g,'<strong>$1</strong>');
  }
  function render(text,values) {
    return blocks(text).map(block=>block.type==='list'?(block.first?'<ol'+(block.first>1?' start="'+block.first+'"':'')+'>':'<ul>')+block.items.map(item=>'<li>'+inline(item,values)+'</li>').join('')+(block.first?'</ol>':'</ul>'):block.type==='code'?'<pre>'+escape(block.text)+'</pre>':block.type==='heading'?'<h3>'+inline(block.text,values)+'</h3>':'<p>'+inline(block.text,values)+'</p>').join('');
  }
  function editable(text) { return blocks(text).map(block=>block.type==='list'?block.items.map((item,index)=>(block.first?block.first+index+'. ':'• ')+item).join('\n'):block.text).join('\n\n'); }
  window.AINOWPromptText=Object.freeze({blocks,render,editable,fields,fill,template,ui:lang=>translations[lang]||translations.en});
})();
