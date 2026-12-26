(function(root){
  'use strict';
  const fields=['title','does','when','needs','steps','result','sample','rules'],standard=['ask','facts','check'];
  const limits={title:80,field:20000,name:64,description:1024,lines:500,characters:20000,files:10,size:10*1024*1024};
  const pictures=['png','jpg','jpeg'],types=['md','txt','csv','json','pdf','docx',...pictures];
  const letters={а:'a',б:'b',в:'v',г:'g',д:'d',ѓ:'gj',е:'e',ж:'zh',з:'z',ѕ:'dz',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ќ:'kj',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',џ:'dj',ш:'sh'};
  const words={
    en:{
      needs:'What is needed',files:'Files',steps:'Steps',result:'Result',sample:'Example of a good result',rules:'Rules',read:'Read it before you start.',
      wishes:{
        ask:'If something important is missing, ask before you start.',
        facts:'Do not make up facts, names, numbers or sources. Say what you are not sure about.',
        check:'Before you finish, compare the result with the steps and rules and correct what does not fit.',
        private:'Leave names, personal numbers and other private data out of the result.',
        language:'Answer in the language of the request.'
      }
    },
    mk:{
      needs:'Што е потребно',files:'Датотеки',steps:'Чекори',result:'Резултат',sample:'Пример за добар резултат',rules:'Правила',read:'Прочитај ја пред да почнеш.',
      wishes:{
        ask:'Ако недостига нешто важно, прашај пред да почнеш.',
        facts:'Не измислувај факти, имиња, бројки ни извори. Кажи за што не си сигурен.',
        check:'Пред да завршиш, спореди го резултатот со чекорите и правилата и поправи го она што не одговара.',
        private:'Во резултатот не наведувај имиња, матични броеви и други лични податоци.',
        language:'Одговарај на јазикот на барањето.'
      }
    },
    sq:{
      needs:'Çfarë nevojitet',files:'Skedarët',steps:'Hapat',result:'Rezultati',sample:'Shembull i një rezultati të mirë',rules:'Rregullat',read:'Lexoje para se të fillosh.',
      wishes:{
        ask:'Nëse mungon diçka e rëndësishme, pyet para se të fillosh.',
        facts:'Mos shpik fakte, emra, numra ose burime. Thuaj për çfarë nuk je i sigurt.',
        check:'Para se të përfundosh, krahaso rezultatin me hapat dhe rregullat dhe ndreq atë që nuk përputhet.',
        private:'Mos përmend në rezultat emra, numra personalë dhe të dhëna të tjera private.',
        language:'Përgjigju në gjuhën e kërkesës.'
      }
    }
  };
  const examples={
    meeting:{
      en:{
        title:'Meeting notes',
        does:'Turns meeting notes into a short summary with decisions and tasks.',
        when:'Use it when someone gives notes or a transcript of a meeting and asks for a summary.',
        needs:'The notes from the meeting\nThe date and the topic of the meeting',
        steps:'Read all the notes before you write.\nWrite down every decision that was made.\nList the tasks, with the person responsible and the deadline.\nList the questions that are still open.',
        result:'One page with four parts: topic and date, decisions, a table of tasks, open questions.',
        rules:'Write only what is in the notes.\nIf a task has no person or no deadline, write “not agreed”.'
      },
      mk:{
        title:'Белешки од состанок',
        does:'Од белешки од состанок прави кратко резиме со одлуки и задачи.',
        when:'Се користи кога некој ќе даде белешки или транскрипт од состанок и ќе побара резиме.',
        needs:'Белешките од состанокот\nДатумот и темата на состанокот',
        steps:'Прочитај ги сите белешки пред да почнеш да пишуваш.\nЗапиши ја секоја донесена одлука.\nНаведи ги задачите, со одговорно лице и рок.\nНаведи ги прашањата што останале отворени.',
        result:'Една страница со четири дела: тема и датум, одлуки, табела со задачи и отворени прашања.',
        rules:'Пишувај само она што го има во белешките.\nАко некоја задача нема одговорно лице или рок, напиши „не е договорено“.'
      },
      sq:{
        title:'Shënime nga mbledhja',
        does:'Nga shënimet e një mbledhjeje bën një përmbledhje të shkurtër me vendime dhe detyra.',
        when:'Përdoret kur dikush jep shënimet ose transkriptin e një mbledhjeje dhe kërkon përmbledhje.',
        needs:'Shënimet nga mbledhja\nData dhe tema e mbledhjes',
        steps:'Lexoji të gjitha shënimet para se të fillosh të shkruash.\nShëno çdo vendim që u mor.\nRendit detyrat, me personin përgjegjës dhe afatin.\nRendit pyetjet që mbetën të hapura.',
        result:'Një faqe me katër pjesë: tema dhe data, vendimet, tabela e detyrave dhe pyetjet e hapura.',
        rules:'Shkruaj vetëm atë që gjendet në shënime.\nNëse një detyrë nuk ka person përgjegjës ose afat, shkruaj “nuk është vendosur”.'
      }
    },
    quiz:{
      en:{
        title:'Quiz from a text',
        does:'Makes a short quiz from a lesson text, with an answer key.',
        when:'Use it when a teacher gives a text and asks for questions or a quiz.',
        needs:'The text of the lesson\nThe grade and the number of questions',
        steps:'Find the most important ideas in the text.\nWrite one question for each idea, from easier to harder.\nGive four possible answers to each question, only one of them correct.\nWrite the answer key, with the sentence in the text that proves each answer.',
        result:'A numbered list of questions, with the answer key on a separate page.',
        rules:'Ask only about what is in the text.\nUse words that pupils of that grade understand.'
      },
      mk:{
        title:'Квиз од текст',
        does:'Од текст на лекција прави краток квиз со точни одговори.',
        when:'Се користи кога наставник ќе даде текст и ќе побара прашања или квиз.',
        needs:'Текстот на лекцијата\nОдделението и бројот на прашања',
        steps:'Најди ги најважните мисли во текстот.\nЗа секоја напиши по едно прашање, од полесни кон потешки.\nКон секое прашање дај четири можни одговори, од кои само еден е точен.\nНапиши ги точните одговори, а до секој и реченицата од текстот што го потврдува.',
        result:'Нумериран список со прашања, а точните одговори на посебна страница.',
        rules:'Прашувај само за она што го има во текстот.\nКористи зборови што ги разбираат учениците од тоа одделение.'
      },
      sq:{
        title:'Kuiz nga një tekst',
        does:'Nga teksti i një mësimi bën një kuiz të shkurtër me përgjigjet e sakta.',
        when:'Përdoret kur një mësues jep një tekst dhe kërkon pyetje ose kuiz.',
        needs:'Teksti i mësimit\nKlasa dhe numri i pyetjeve',
        steps:'Gjej mendimet më të rëndësishme në tekst.\nPër secilin shkruaj nga një pyetje, nga më e lehta te më e vështira.\nJep katër përgjigje të mundshme për çdo pyetje, vetëm njërën të saktë.\nShkruaj përgjigjet e sakta dhe pranë secilës fjalinë e tekstit që e vërteton.',
        result:'Një listë e numëruar me pyetje, kurse përgjigjet e sakta në një faqe të veçantë.',
        rules:'Pyet vetëm për atë që gjendet në tekst.\nPërdor fjalë që i kuptojnë nxënësit e asaj klase.'
      }
    },
    reply:{
      en:{
        title:'Reply to a customer',
        does:'Writes a polite reply to a message from a customer.',
        when:'Use it when someone gives a customer’s message, for example a question or a complaint, and asks for a reply.',
        needs:'The message from the customer\nWhat can be offered: a deadline, a replacement or an explanation',
        steps:'Say in one sentence what the customer wants.\nAnswer every question in the message.\nSay what happens next and by when.\nShorten the reply until no sentence is unnecessary.',
        result:'A reply of up to 120 words, ready to send, with a greeting and a closing.',
        rules:'Do not promise anything that is not in the material.\nStay polite even when the message is angry.'
      },
      mk:{
        title:'Одговор на клиент',
        does:'Пишува учтив одговор на порака од клиент.',
        when:'Се користи кога некој ќе даде порака од клиент, на пример прашање или поплака, и ќе побара одговор.',
        needs:'Пораката од клиентот\nШто може да се понуди: рок, замена или објаснување',
        steps:'Во една реченица кажи што бара клиентот.\nОдговори на секое прашање од пораката.\nНапиши што следува и до кога.\nСкратувај го одговорот додека не остане ниту една непотребна реченица.',
        result:'Одговор до 120 зборови, готов за испраќање, со поздрав на почетокот и на крајот.',
        rules:'Не ветувај ништо што го нема во материјалот.\nОстани учтив и кога пораката е напишана со лутина.'
      },
      sq:{
        title:'Përgjigje për klientin',
        does:'Shkruan një përgjigje të sjellshme për mesazhin e një klienti.',
        when:'Përdoret kur dikush jep mesazhin e një klienti, për shembull një pyetje ose ankesë, dhe kërkon përgjigje.',
        needs:'Mesazhi i klientit\nÇfarë mund të ofrohet: një afat, një zëvendësim ose një shpjegim',
        steps:'Thuaj me një fjali çfarë kërkon klienti.\nPërgjigju çdo pyetjeje në mesazh.\nShkruaj çfarë ndodh më pas dhe deri kur.\nShkurtoje përgjigjen derisa të mos mbetet asnjë fjali e panevojshme.',
        result:'Një përgjigje deri në 120 fjalë, gati për dërgim, me përshëndetje në fillim dhe në fund.',
        rules:'Mos premto asgjë që nuk gjendet në material.\nQëndro i sjellshëm edhe kur mesazhi është shkruar me zemërim.'
      }
    },
    release:{
      en:{
        title:'Release notes',
        does:'Turns a list of code changes into release notes that users understand.',
        when:'Use it when someone gives commits or a list of changes and asks for release notes.',
        needs:'The commits or the list of changes\nThe number of the new version',
        steps:'Leave out the changes that users do not notice.\nGroup the rest: new, improved, fixed.\nDescribe each change in one sentence, from the user’s point of view.\nPut whatever the user has to do after the update at the top.',
        result:'A Markdown text with the version number as the heading and up to three groups.',
        rules:'Do not list a change that is not in the material.'
      },
      mk:{
        title:'Новости во верзијата',
        does:'Од список со промени во кодот прави текст за новата верзија што корисниците го разбираат.',
        when:'Се користи кога некој ќе даде commits или список со промени и ќе побара текст за нова верзија.',
        needs:'Списокот со промени или commits\nБројот на новата верзија',
        steps:'Изостави ги промените што корисниците не ги забележуваат.\nДругите подели ги во групи: ново, подобрено, поправено.\nОпиши ја секоја промена во една реченица, од гледна точка на корисникот.\nНа почетокот стави го она што корисникот мора да го направи по ажурирањето.',
        result:'Текст во Markdown со бројот на верзијата како наслов и најмногу три групи.',
        rules:'Не наведувај промена што ја нема во материјалот.'
      },
      sq:{
        title:'Risitë e versionit',
        does:'Nga një listë ndryshimesh në kod bën një tekst për versionin e ri që e kuptojnë përdoruesit.',
        when:'Përdoret kur dikush jep commits ose një listë ndryshimesh dhe kërkon tekstin për një version të ri.',
        needs:'Lista e ndryshimeve ose commits\nNumri i versionit të ri',
        steps:'Lëri jashtë ndryshimet që përdoruesit nuk i vënë re.\nTë tjerat ndaji në grupe: të reja, të përmirësuara, të rregulluara.\nPërshkruaje çdo ndryshim me një fjali, nga këndvështrimi i përdoruesit.\nVendos në fillim atë që përdoruesi duhet ta bëjë pas përditësimit.',
        result:'Një tekst në Markdown me numrin e versionit si titull dhe më së shumti tri grupe.',
        rules:'Mos përmend një ndryshim që nuk gjendet në material.'
      }
    }
  };
  const empty=()=>({...Object.fromEntries(fields.map(name=>[name,''])),wishes:[...standard],lang:''});
  const restore=value=>{
    const clean=empty(),given=value&&typeof value==='object'?value:{};
    for(const name of fields)if(typeof given[name]==='string')clean[name]=given[name];
    if(Array.isArray(given.wishes))clean.wishes=Object.keys(words.en.wishes).filter(id=>given.wishes.includes(id));
    if(Object.hasOwn(words,given.lang??''))clean.lang=given.lang;
    return clean;
  };
  const example=(id,lang)=>({...empty(),...examples[id][lang],lang});
  const isEmpty=skill=>fields.every(name=>!skill[name].trim());
  const line=value=>value.replace(/\s+/g,' ').trim();
  const sentence=value=>{const text=line(value).replace(/[<>]/g,'');return text&&!/[.!?…][”“")]*$/.test(text)?text+'.':text;};
  const items=value=>value.split('\n').map(item=>line(item).replace(/^(?:\d{1,3}[.)]|[-*•])\s+/,'')).filter(Boolean);
  const folder=title=>{
    const latin=[...title.toLowerCase()].map(char=>letters[char]??char).join('').normalize('NFD').replace(/\p{M}/gu,''),name=latin.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    return name.length<=limits.name?name:name.slice(0,limits.name+1).replace(/-[^-]*$/,'').slice(0,limits.name);
  };
  const description=skill=>[skill.does,skill.when].map(sentence).filter(Boolean).join(' ');
  const attach=(name,added=[])=>{
    const at=name.lastIndexOf('.'),type=at<0?'':name.slice(at+1).toLowerCase();
    if(!types.includes(type))return null;
    const base=(pictures.includes(type)?'assets/':'references/')+(folder(name.slice(0,at))||'file'),taken=added.map(item=>item.path);
    let path=base+'.'+type;
    for(let number=2;taken.includes(path);number++)path=base+'-'+number+'.'+type;
    return path;
  };
  const file=(skill,lang,added=[])=>{
    const own=words[skill.lang||lang],rules=[...items(skill.rules),...skill.wishes.map(id=>own.wishes[id])],part=(name,text)=>text?'## '+own[name]+'\n\n'+text:'';
    const bullets=list=>list.map(item=>'- '+item).join('\n');
    return '---\nname: '+folder(skill.title)+'\ndescription: '+JSON.stringify(description(skill))+'\n---\n\n'+[
      line(skill.title)&&'# '+line(skill.title),
      part('needs',bullets(items(skill.needs))),
      part('files',bullets(added.map(item=>'`'+item.path+'`: '+(sentence(item.use)||own.read)))),
      part('steps',items(skill.steps).map((item,index)=>index+1+'. '+item).join('\n')),
      part('result',skill.result.trim()),
      part('sample',skill.sample.trim()),
      part('rules',bullets(rules))
    ].filter(Boolean).join('\n\n')+'\n';
  };
  const files=(skill,lang,{added=[],flat=false}={})=>{
    const start=flat?'':folder(skill.title)+'/';
    return {[start+'SKILL.md']:file(skill,lang,added),...Object.fromEntries(added.map(item=>[start+item.path,item.bytes]))};
  };
  const problems=(skill,added=[])=>{
    const name=folder(skill.title),text=file(skill,'en',added);
    return [
      !skill.title.trim()?{id:'title',step:0}:!name?{id:'letters',step:0}:/claude|anthropic/.test(name)&&{id:'reserved',step:0},
      !(line(skill.does)&&line(skill.when))?{id:'use',step:0}:description(skill).length>limits.description&&{id:'description',step:0},
      !items(skill.steps).length?{id:'steps',step:1}:(text.split('\n').length>limits.lines||text.length>limits.characters)&&{id:'long',step:1}
    ].filter(Boolean);
  };
  const api={limits,types,attach,wishes:Object.keys(words.en.wishes),examples:Object.keys(examples),empty,restore,example,isEmpty,folder,description,file,files,problems};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.AINOWSkillCore=api;
})(typeof window!=='undefined'?window:globalThis);
