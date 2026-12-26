(function(){
  'use strict';
  const related={
    mk:{'маил':'email','имејл':'email','мејл':'email','пошт':'email','состан':'meeting','презентац':'presentation','превод':'translation translate','превед':'translation translate','безбедн':'security','табел':'spreadsheet table','документ':'document','буџет':'budget','извешт':'report','договор':'contract','план':'plan','маркетинг':'marketing','продажб':'sales','фактур':'invoice','понуд':'proposal offer','интервј':'interview','биографиј':'resume','обук':'training','вработув':'hiring','вработен':'employee','клиент':'client customer','писм':'letter','резиме':'summary','истражув':'research','настав':'teaching lesson','лекци':'lesson','учениц':'student','студент':'student','оценув':'assessment evaluation','квиз':'quiz','проект':'project','грант':'grant','донац':'donation fundraising','финанс':'finance financial','данок':'tax','даноц':'tax','даноч':'tax','сметковод':'accounting','стратег':'strategy','анализ':'analysis','податоц':'data','податок':'data','програмир':'programming code','код':'code','дизајн':'design','слик':'image','видео':'video','реклам':'advertising','објав':'post','социјалн':'social','мреж':'network','страниц':'website page','продукт':'product','производ':'product','набавк':'procurement','логистик':'logistics','здрав':'health','медицин':'medical medicine','правн':'legal','закон':'law legal','политик':'policy','поплак':'complaint','жалб':'complaint','одговор':'reply response','говор':'speech','приказн':'story','новинар':'journalism','земјодел':'agriculture','туриз':'tourism','хотел':'hotel','недвижн':'estate','клим':'climate','психолог':'psychology','продуктивн':'productivity','врем':'time','задач':'task','тим':'team','лидер':'leadership','конфликт':'conflict','преговор':'negotiation','цен':'pricing price','бренд':'brand','кариер':'career','патув':'travel','рецепт':'recipe','ризик':'risk','усоглас':'compliance','автоматиз':'automation','конектор':'connector','агент':'agent','асистент':'assistant','промпт':'prompt','ексел':'excel spreadsheet','дипломск':'труд thesis','магистерск':'труд thesis','семинарск':'есеј essay','домашн':'homework','испит':'exam','тест':'test quiz','оценк':'grading grade','родител':'parents','есеј':'essay','математик':'math','физик':'physics','хемиј':'chemistry','биологиј':'biology','историј':'history','географ':'geography','јазик':'language','вежб':'exercise','извор':'source','цитир':'citation','плагијат':'недолично misconduct plagiarism','препишув':'недолично misconduct plagiarism','приватн':'privacy','лозинк':'password','логопед':'говор','лого':'logo','сајт':'website','веб':'website web','мотивацион':'cover','записни':'meeting','вештин':'skill','алатк':'tool','сервер':'server','апликац':'application app','тестир':'testing','корисни':'user customer','календар':'calendar','распоред':'schedule','белешк':'notes','книг':'book','музик':'music','фотограф':'photography'},
    sq:{'poste':'email','takim':'meeting','mbledhj':'meeting','prezantim':'presentation','perkth':'translation translate','siguri':'security','tabel':'spreadsheet table','dokument':'document','buxhet':'budget','raport':'report','kontrat':'contract','marreveshj':'agreement contract','shitj':'sales','fatur':'invoice','ofert':'proposal offer','intervist':'interview','trajnim':'training','punesim':'hiring','rekrutim':'hiring recruitment','punonjes':'employee','klient':'client customer','leter':'letter','permbledhj':'summary','hulumtim':'research','kerkim':'research','mesim':'lesson learning','mesues':'teacher','nxenes':'student','vleresim':'assessment evaluation','kuiz':'quiz','projekt':'project','donacion':'donation fundraising','financ':'finance financial','tatim':'tax','kontabil':'accounting','strategji':'strategy','analiz':'analysis','dhena':'data','programim':'programming code','kod':'code','dizajn':'design','imazh':'image','reklam':'advertising','postim':'post','rrjet':'network','faqe':'website page','produkt':'product','prokurim':'procurement','furnizim':'supply procurement','logjistik':'logistics','shendet':'health','mjek':'medical medicine','ligj':'legal law','politik':'policy','ankes':'complaint','pergjigj':'reply response','fjalim':'speech','tregim':'story','gazetar':'journalism','bujqesi':'agriculture','turiz':'tourism','hotel':'hotel','pasuri':'estate','klim':'climate','psikologji':'psychology','produktivitet':'productivity','koha':'time','kohe':'time','detyr':'task','qellim':'goal','ekip':'team','udheheq':'leadership','konflikt':'conflict','negoci':'negotiation','cmim':'pricing price','brend':'brand','karrier':'career','udhetim':'travel','recet':'recipe','rrezik':'risk','pajtueshmeri':'compliance','perputhshmeri':'compliance','automatiz':'automation','agjent':'agent','asistent':'assistant','diplom':'teze thesis','master':'teze thesis','seminarik':'ese essay','teze':'thesis','provim':'exam','shtepi':'homework','prind':'parents','ese':'essay','matematik':'math','fizik':'physics','kimi':'chemistry','biologji':'biology','histori':'history','gjeografi':'geography','gjuh':'language','ushtrim':'exercise','burim':'source','citim':'citation','plagjiat':'shkelje misconduct','privatesi':'privacy','fjalekalim':'password','motivues':'cover','procesverbal':'meeting','aftesi':'skill','lidhes':'connector','mjet':'tool','aplikacion':'application app','testim':'testing','perdorues':'user','kalendar':'calendar','orar':'schedule','shenim':'notes','liber':'book','libra':'book','muzik':'music'}
  };
  const fillers=new Set('a an and at by for how in is it my of on or the to with write и на за од со во да се по ми го ја ги dhe e i me ne nga nje ose per te'.split(' '));
  const fold=value=>{const text=String(value??'').toLowerCase();return /[^\x00-\x7f]/.test(text)?text.normalize('NFD').replace(/[\u0300-\u036f]/g,''):text;};
  const papers=[[/((?:дипломск|магистерск|семинарск)\S*) работ\S*/g,'$1'],[/((?:diplomsk|magistersk|seminarsk)\S*) rabot\S*/g,'$1'],[/punim\S* (?=(?:i |te |e )?(?:diplom|master|seminar))/g,'']];
  const oneThing=query=>papers.reduce((text,[pattern,word])=>text.replace(pattern,word),query);
  const split=text=>text.match(/[\p{L}\p{N}]+/gu)||[];
  const letters=Object.fromEntries([...'абвгдежзѕијклљмнњопрстуфхцчџш'].map((letter,index)=>[letter,'a b v g d e z z dz i j k l l m n n o p r s t u f h c c dz s'.split(' ')[index]]));
  const bare=word=>word.replace(/([csz])h|([gkln])j/g,'$1$2');
  const latin=text=>bare(text.replace(/[^а-џ\s]+/g,'').replace(/[а-џ]/g,letter=>letters[letter]??letter));
  const latinFillers=new Set([...fillers].map(latin));
  const stems=Object.fromEntries(Object.entries(related).map(([lang,entries])=>[lang,Object.entries(entries).map(([stem,words])=>[fold(stem),words.split(' ')])]));
  const latinStems=stems.mk.map(([stem,words])=>[latin(stem),words]);
  const translate=(word,lang)=>{
    const entries=/[а-я]/.test(word)?stems.mk:{sq:stems.sq,mk:latinStems}[lang]||[];
    return [...new Set(entries.filter(([stem])=>word.startsWith(stem)).sort((a,b)=>b[0].length-a[0].length).slice(0,1).flatMap(([,words])=>words))].filter(value=>value!==word);
  };
  const attached=character=>character!==undefined&&(character>='a'&&character<='z'||character>='0'&&character<='9'||character>'\x7f'&&/[\p{L}\p{N}]/u.test(character));
  function inText(text,word){
    for(let at=text.indexOf(word);at!==-1;at=text.indexOf(word,at+1))if(!attached(text[at-1])&&(word.length>3||!attached(text[at+word.length])))return true;
    return false;
  }
  function sameRoot(value,word){
    let shared=0;
    while(shared<value.length&&value[shared]===word[shared])shared++;
    return shared>=Math.max(4,word.length-2)&&value.length-shared<=3;
  }
  const strongest=(values,word,[exact,start,longer,form,inside])=>{
    let best=0;
    for(const value of values){
      const score=value===word?exact:value.startsWith(word)?(word.length<3?inside:value.length-word.length<4?start:longer):sameRoot(value,word)?form:(word.length>4?value.includes(word):word.length===4&&value.endsWith(word))?inside:0;
      if(score>best)best=score;
    }
    return best;
  };
  const weigh=(record,word)=>strongest(record.title,word,[100,70,35,45,30])||strongest(record.tags,word,[40,30,15,18,10])||(inText(record.body,word)?6:0);
  function distance(a,b,limit){
    if(Math.abs(a.length-b.length)>limit)return limit+1;
    let before=[],row=Array.from({length:b.length+1},(_,index)=>index);
    for(let i=1;i<=a.length;i++){
      const next=[i];
      for(let j=1;j<=b.length;j++){
        next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])next[j]=Math.min(next[j],before[j-2]+1);
      }
      if(Math.min(...next)>limit)return limit+1;
      before=row;row=next;
    }
    return row[b.length];
  }

  const caches=new WeakMap();
  function create(items,fields){
    if(!caches.has(fields))caches.set(fields,new WeakMap());
    const cache=caches.get(fields);
    const record=item=>{
      if(!cache.has(item))cache.set(item,{title:split(fold(fields.title(item))),tags:fields.tags?split(fold(fields.tags(item))):[],body:fields.body?fold(fields.body(item)):''});
      return cache.get(item);
    };
    const inLatin=entry=>entry.latin??={title:entry.title.map(latin),tags:entry.tags.map(latin),body:latin(entry.body)};
    let vocabulary;
    const correct=word=>{
      if(word.length<4||/\d/.test(word))return [];
      vocabulary??=new Set(items.flatMap(item=>[...record(item).title,...record(item).tags]).filter(value=>value.length>3));
      const limit=word.length>7?2:1,close=[...vocabulary].filter(value=>value[0]===word[0]).map(value=>[distance(word,value,limit),value]).filter(([steps])=>steps<=limit);
      const nearest=Math.min(...close.map(([steps])=>steps));
      return close.filter(([steps])=>steps===nearest).slice(0,3).map(([,value])=>value);
    };

    function find(query,{lang='en'}={}){
      const typed=[...new Set(split(oneThing(fold(query))))],words=typed.filter(word=>word.length>1&&!fillers.has(word)&&!(lang==='mk'&&latinFillers.has(word))),wanted=words.length?words:typed;
      if(!wanted.length)return {items:/\S/.test(String(query??''))?[]:[...items],also:[],partial:false};
      const records=items.map(record),also=new Set();
      const rate=(terms,scale)=>records.map(entry=>{
        let best=0,used;
        for(const term of terms){const score=weigh(entry,term);if(score>best){best=score;used=term;}}
        if(best&&scale<1)also.add(used);
        return best*scale;
      });
      const table=wanted.map(word=>{
        const own=rate([word],1),spelled=lang==='mk'&&/^[a-z]{3,}$/.test(word)?bare(word):null,translated=translate(spelled||word,lang);
        if(spelled)records.forEach((entry,index)=>{own[index]=Math.max(own[index],weigh(inLatin(entry),spelled));});
        if(translated.length){const other=rate(translated,.8);return own.map((score,index)=>Math.max(score,other[index]));}
        return own.some(Boolean)?own:rate(correct(word),.8);
      });
      const phrase=wanted.join(' ');
      const ranked=records.map((entry,index)=>{
        const scores=table.map(column=>column[index]),found=scores.filter(Boolean),hits=found.length;
        return {index,hits,near:hits>0&&hits===wanted.length-1&&found.every(score=>score>=10),score:scores.reduce((sum,score)=>sum+score,0)+(wanted.length>1&&entry.title.join(' ').includes(phrase)?60:0),length:entry.title.length};
      }).filter(entry=>entry.hits);
      const complete=ranked.filter(entry=>entry.hits===wanted.length),chosen=complete.length?complete:ranked.filter(entry=>entry.near);
      chosen.sort((a,b)=>b.hits-a.hits||b.score-a.score||a.length-b.length||a.index-b.index);
      return {items:chosen.map(entry=>items[entry.index]),also:[...also],partial:!complete.length&&chosen.length>0};
    }
    return Object.freeze({find});
  }
  const asked=hash=>new URLSearchParams(hash.includes('?')?hash.slice(hash.indexOf('?')):'').get('q')||'';
  window.AINOWSearch=Object.freeze({create,fold,asked});
})();
