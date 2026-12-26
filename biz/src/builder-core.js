(function(root){
  'use strict';
  const frameworks=['standard','cot','fewshot','socratic'],limit=100000;
  const defaults={framework:'standard',name:'',role:'',domain:'',expertise:'',focus:'',tone:'',methodology:'',capabilities:'',context:'',input_format:'',examples:'',constraints:[],task:'',output_format:''};
  const copy={
    en:{
      title:'Builder',
      intro:'This page puts together a request for AI. It does not answer questions. Describe what you need in a few short steps and copy the finished text into an AI app.',
      steps:['Task','Style','Material','Role','Copy'],
      headings:['What should the AI do?','How should it answer?','What should it know?','Do you want your own assistant?','Copy it and try it'],
      notes:['Describe one real task in your own words.','Choose only what matters to you. All of this can stay empty.','The more it knows about your situation, the better the answer. This step can stay empty.','Fill this in only if you will use the text again and again, for example as instructions for a project in your AI app. Otherwise go to the last step.'],
      labels:{task:'Your task',output_format:'How should the answer look? (optional)',tone:'Tone',focus:'What matters most',context:'Background and rules',input_format:'What material will you add?',examples:'An example of a good answer',name:'Name',role:'Role',domain:'Area of work',expertise:'What it should be good at',methodology:'How it should work',capabilities:'Other tasks it should help with'},
      hints:{task:'Say who it is for and what a good answer must contain.',capabilities:'Write one task per line.'},
      wishesLabel:'Wishes for the answer',
      wishes:{concise:'Keep it short',emoji:'No emojis',lectures:'Only advice that helps',dashes:'No long dashes',plain:'Plain text',balanced:'Facts apart from opinions',direct:'Result first'},
      approachLabel:'Way of answering',
      approaches:{standard:{label:'Just the answer',hint:'A clear answer to your task.'},cot:{label:'Answer with an explanation',hint:'It also says what it assumed and checked.'},fewshot:{label:'Like my example',hint:'You add the example in the next step.'},socratic:{label:'Teach me with questions',hint:'It asks and gives hints, so you find the answer yourself.'}},
      back:'Back',
      next:'Next',
      useSteps:['Copy the text and paste it into your AI app, at the start of a new conversation.','Add your material and read the first answer carefully.','Check the facts. If something is missing, come back here and change the text.'],
      taskMissing:'There is no task yet. Describe it in step 1.',
      goToStep:'Go to step {n}',
      preview:'Text for your AI app',
      empty:'Your text appears here as you type.',
      copy:'Copy the text',
      savedHere:'Saved in this browser.',
      keepTitle:'Keep your work',
      keepText:'What you type stays in this browser. To continue on another computer, save a copy and open it there.',
      startOver:'Start over',
      startOverQuestion:'Clear everything you typed in the Builder? You can undo this right afterwards.',
      cleared:'Everything you typed was cleared.',
      undo:'Undo',
      undone:'Your earlier text is back.',
      saveCopy:'Save a copy',
      copySaved:'A copy is being downloaded. To continue from it later, choose “Open a saved copy”.',
      openCopy:'Open a saved copy',
      opened:'Your saved copy is open. It replaced the text that was here.',
      wrongFile:'This file is not a saved copy from the Builder, or it is damaged. Nothing was changed. Choose a file that you made with “Save a copy”.',
      saveText:'Save as text',
      textSaved:'The instructions are being downloaded as a text file. You can add it to a conversation in your AI app.',
      cut:'The text was cut at 100,000 characters. The end is missing.',
      unsaved:'Your changes are not saved in this browser. Choose “Save a copy” at the end of the page to keep them.',
      unreadable:'The saved draft could not be read and has not been replaced. New changes will not be saved until you choose “Start over”.',
      exampleMissing:'The answers should follow your examples, but there is no example yet. Add one in step 3.',
      fileName:'assistant',
      placeholders:{
        task:'For example: turn my meeting notes into a short summary with decisions and next steps.',
        output_format:'For example: a short email, a list or a table',
        context:'For example: We are a small team of five. Do not mention names.',
        input_format:'For example: notes from a meeting, a table or an email',
        examples:'Material: notes from a weekly meeting\nGood answer: decisions, who is responsible and next steps',
        name:'For example: My assistant',
        role:'For example: an editor',
        domain:'For example: education',
        expertise:'For example: short summaries',
        focus:'For example: correct dates',
        tone:'For example: friendly',
        methodology:'For example: Ask when essential information is missing. State assumptions and check important claims.'
      },
      prompt:{
        name:'ASSISTANT',role:'ROLE',domain:'AREA OF WORK',task:'TASK',focus:'WHAT MATTERS MOST',output:'HOW THE ANSWER SHOULD LOOK',style:'HOW TO WORK',tone:'Tone',knowledge:'Skills',
        context:'BACKGROUND AND RULES',input:'MATERIAL I WILL ADD',capabilities:'OTHER TASKS',preferences:'WISHES FOR THE ANSWER',
        cot:'EXPLANATION',cotText:'Explain your answer briefly: what you assumed and what you checked.',
        socratic:'TEACH ME WITH QUESTIONS',socraticText:'Ask me one question at a time, starting with what I already know. Give hints first and explain when I need it.',
        examples:'EXAMPLE OF A GOOD ANSWER',follow:'Follow the format and style of this example.',askExample:'Ask me for an example of a good answer before you start. Then follow its format and style.',
        check:'BEFORE YOU ANSWER',checkText:'Ask me if something important is missing. Do not make up facts, sources or results. Tell me when something is uncertain.',
        language:'Answer in English, unless the task asks for another language.',
        constraints:{concise:'Keep the answer short.',emoji:'Do not use emojis.',lectures:'Give only advice that helps with the task.',dashes:'Do not use long dashes.',plain:'Write plain text without formatting.',balanced:'Keep facts apart from opinions.',direct:'Start with the result.'}
      }
    },
    mk:{
      title:'Создавач',
      intro:'Оваа страница составува барање за ВИ. Таа не одговара на прашања. Опишете што ви треба во неколку кратки чекори и копирајте го готовиот текст во ВИ апликација.',
      steps:['Задача','Стил','Материјал','Улога','Копирање'],
      headings:['Што треба да направи ВИ?','Како треба да одговара?','Што треба да знае?','Сакате ли сопствен асистент?','Копирајте и пробајте'],
      notes:['Опишете една вистинска задача со свои зборови.','Изберете само она што ви е важно. Сето ова може да остане празно.','Колку повеќе знае за вашата ситуација, толку е подобар одговорот. Овој чекор може да остане празен.','Пополнете го ова само ако текстот ќе го користите постојано, на пример како инструкции за проект во вашата ВИ апликација. Инаку, одете на последниот чекор.'],
      labels:{task:'Вашата задача',output_format:'Како треба да изгледа одговорот? (по желба)',tone:'Тон',focus:'Што е најважно',context:'Контекст и правила',input_format:'Каков материјал ќе додадете?',examples:'Пример за добар одговор',name:'Име',role:'Улога',domain:'Област',expertise:'Во што треба да биде добар',methodology:'Како треба да работи',capabilities:'Други задачи за кои треба да помогне'},
      hints:{task:'Наведете за кого е и што мора да содржи добар одговор.',capabilities:'Напишете по една задача во секој ред.'},
      wishesLabel:'Желби за одговорот',
      wishes:{concise:'Нека биде кратко',emoji:'Без емотикони',lectures:'Само совети што помагаат',dashes:'Без долги црти',plain:'Обичен текст',balanced:'Фактите одделно од мислењата',direct:'Прво резултатот'},
      approachLabel:'Начин на одговарање',
      approaches:{standard:{label:'Само одговорот',hint:'Јасен одговор на вашата задача.'},cot:{label:'Одговор со објаснување',hint:'Кажува и што претпоставува и што проверува.'},fewshot:{label:'Како мојот пример',hint:'Примерот го додавате во следниот чекор.'},socratic:{label:'Учење со прашања',hint:'Поставува прашања и дава насоки, а до одговорот доаѓате вие.'}},
      back:'Назад',
      next:'Следно',
      useSteps:['Копирајте го текстот и вметнете го во вашата ВИ апликација, на почетокот на нов разговор.','Додајте го вашиот материјал и внимателно прочитајте го првиот одговор.','Проверете ги фактите. Ако нешто недостига, вратете се овде и изменете го текстот.'],
      taskMissing:'Сѐ уште нема задача. Опишете ја во чекор 1.',
      goToStep:'Оди на чекор {n}',
      preview:'Текст за вашата ВИ апликација',
      empty:'Вашиот текст се појавува тука додека пишувате.',
      copy:'Копирај го текстот',
      savedHere:'Зачувано во овој прелистувач.',
      keepTitle:'Зачувајте ја вашата работа',
      keepText:'Она што го пишувате останува во овој прелистувач. За да продолжите на друг компјутер, зачувајте копија и отворете ја таму.',
      startOver:'Почни одново',
      startOverQuestion:'Да се избрише сѐ што внесовте во Создавачот? Веднаш потоа ќе можете да го вратите текстот.',
      cleared:'Сѐ што внесовте е избришано.',
      undo:'Врати го текстот',
      undone:'Вашиот претходен текст е вратен.',
      saveCopy:'Зачувај копија',
      copySaved:'Копијата се презема. За да продолжите од неа подоцна, изберете „Отвори зачувана копија“.',
      openCopy:'Отвори зачувана копија',
      opened:'Вашата зачувана копија е отворена. Го замени текстот што беше тука.',
      wrongFile:'Оваа датотека не е зачувана копија од Создавачот или е оштетена. Ништо не е променето. Изберете датотека што ја направивте со „Зачувај копија“.',
      saveText:'Зачувај како текст',
      textSaved:'Инструкциите се преземаат како текстуална датотека. Можете да ја додадете во разговор во вашата ВИ апликација.',
      cut:'Текстот е скратен на 100.000 знаци. Крајот недостига.',
      unsaved:'Промените не се зачувани во овој прелистувач. Изберете „Зачувај копија“ на крајот на страницата за да ги задржите.',
      unreadable:'Зачуваниот нацрт не може да се прочита и не е заменет. Новите промени нема да се зачуваат додека не изберете „Почни одново“.',
      exampleMissing:'Одговорите треба да ги следат вашите примери, но сѐ уште нема пример. Додајте еден во чекор 3.',
      fileName:'асистент',
      placeholders:{
        task:'На пример: претвори ги моите белешки од состанок во кратко резиме со одлуки и следни чекори.',
        output_format:'На пример: краток е-маил, список или табела',
        context:'На пример: Ние сме мал тим од пет луѓе. Не спомнувај имиња.',
        input_format:'На пример: белешки од состанок, табела или е-маил',
        examples:'Материјал: белешки од неделен состанок\nДобар одговор: одлуки, одговорни лица и следни чекори',
        name:'На пример: Мој асистент',
        role:'На пример: уредник',
        domain:'На пример: образование',
        expertise:'На пример: кратки резимеа',
        focus:'На пример: точни датуми',
        tone:'На пример: пријателски',
        methodology:'На пример: Прашај кога недостигаат важни информации. Наведи ги претпоставките и провери ги важните тврдења.'
      },
      prompt:{
        name:'АСИСТЕНТ',role:'УЛОГА',domain:'ОБЛАСТ',task:'ЗАДАЧА',focus:'ШТО Е НАЈВАЖНО',output:'КАКО ТРЕБА ДА ИЗГЛЕДА ОДГОВОРОТ',style:'НАЧИН НА РАБОТА',tone:'Тон',knowledge:'Вештини',
        context:'КОНТЕКСТ И ПРАВИЛА',input:'МАТЕРИЈАЛ ШТО ЌЕ ГО ДОДАДАМ',capabilities:'ДРУГИ ЗАДАЧИ',preferences:'ЖЕЛБИ ЗА ОДГОВОРОТ',
        cot:'ОБЈАСНУВАЊЕ',cotText:'Накратко објасни го одговорот: што претпостави и што провери.',
        socratic:'УЧЕЊЕ СО ПРАШАЊА',socraticText:'Поставувај ми по едно прашање, почнувајќи од она што веќе го знам. Прво дај насока, а објасни кога ќе ми треба.',
        examples:'ПРИМЕР ЗА ДОБАР ОДГОВОР',follow:'Следи ги форматот и стилот на овој пример.',askExample:'Побарај ми пример за добар одговор пред да почнеш. Потоа следи ги неговиот формат и стил.',
        check:'ПРЕД ДА ОДГОВОРИШ',checkText:'Прашај ме ако недостига нешто важно. Не измислувај факти, извори или резултати. Кажи ми кога нешто не е сигурно.',
        language:'Одговарај на македонски, освен ако задачата бара друг јазик.',
        constraints:{concise:'Одговорот нека биде краток.',emoji:'Не користи емотикони.',lectures:'Давај само совети што помагаат за задачата.',dashes:'Не користи долги црти.',plain:'Пишувај обичен текст без форматирање.',balanced:'Одделувај ги фактите од мислењата.',direct:'Почни со резултатот.'}
      }
    },
    sq:{
      title:'Ndërtuesi',
      intro:'Kjo faqe përgatit një kërkesë për IA-në. Ajo nuk u përgjigjet pyetjeve. Përshkruani çfarë ju duhet në disa hapa të shkurtër dhe kopjojeni tekstin e gatshëm në një aplikacion me IA.',
      steps:['Detyra','Stili','Materiali','Roli','Kopjimi'],
      headings:['Çfarë duhet të bëjë IA-ja?','Si duhet të përgjigjet?','Çfarë duhet të dijë?','Doni një asistent tuajin?','Kopjojeni dhe provojeni'],
      notes:['Përshkruani një detyrë reale me fjalët tuaja.','Zgjidhni vetëm çfarë ka rëndësi për ju. Të gjitha këto mund të mbeten bosh.','Sa më shumë di IA-ja për situatën tuaj, aq më e mirë është përgjigjja. Ky hap mund të mbetet bosh.','Plotësojeni këtë vetëm nëse tekstin do ta përdorni vazhdimisht, për shembull si udhëzime për një projekt në aplikacionin tuaj me IA. Përndryshe, shkoni te hapi i fundit.'],
      labels:{task:'Detyra juaj',output_format:'Si duhet të duket përgjigjja? (sipas dëshirës)',tone:'Toni',focus:'Çfarë ka më shumë rëndësi',context:'Konteksti dhe rregullat',input_format:'Çfarë materiali do të shtoni?',examples:'Shembull i një përgjigjeje të mirë',name:'Emri',role:'Roli',domain:'Fusha e punës',expertise:'Në çfarë duhet të jetë i mirë',methodology:'Si duhet të punojë',capabilities:'Detyra të tjera ku duhet të ndihmojë'},
      hints:{task:'Tregoni për kë është dhe çfarë duhet të përmbajë një përgjigje e mirë.',capabilities:'Shkruani nga një detyrë në çdo rresht.'},
      wishesLabel:'Dëshirat për përgjigjen',
      wishes:{concise:'Mbaje të shkurtër',emoji:'Pa emoji',lectures:'Vetëm këshilla që ndihmojnë',dashes:'Pa viza të gjata',plain:'Tekst i thjeshtë',balanced:'Faktet veç nga mendimet',direct:'Rezultati në fillim'},
      approachLabel:'Mënyra e përgjigjes',
      approaches:{standard:{label:'Vetëm përgjigjja',hint:'Një përgjigje e qartë për detyrën tuaj.'},cot:{label:'Përgjigje me shpjegim',hint:'Tregon edhe çfarë ka supozuar dhe çfarë ka kontrolluar.'},fewshot:{label:'Si shembulli im',hint:'Shembullin e shtoni në hapin tjetër.'},socratic:{label:'Mësim me pyetje',hint:'Bën pyetje dhe jep ndihmë, që përgjigjen ta gjeni vetë.'}},
      back:'Kthehu',
      next:'Vazhdo',
      useSteps:['Kopjojeni tekstin dhe ngjiteni në aplikacionin tuaj me IA, në fillim të një bisede të re.','Shtoni materialin tuaj dhe lexojeni me kujdes përgjigjen e parë.','Kontrolloni faktet. Nëse mungon diçka, kthehuni këtu dhe ndryshojeni tekstin.'],
      taskMissing:'Ende nuk ka detyrë. Përshkruajeni në hapin 1.',
      goToStep:'Shko te hapi {n}',
      preview:'Teksti për aplikacionin tuaj me IA',
      empty:'Teksti juaj shfaqet këtu ndërsa shkruani.',
      copy:'Kopjo tekstin',
      savedHere:'U ruajt në këtë shfletues.',
      keepTitle:'Ruajeni punën tuaj',
      keepText:'Ajo që shkruani mbetet në këtë shfletues. Për të vazhduar në një kompjuter tjetër, ruani një kopje dhe hapeni atje.',
      startOver:'Nis nga e para',
      startOverQuestion:'Të fshihet gjithçka që keni shkruar te Ndërtuesi? Menjëherë pas kësaj mund ta riktheni tekstin.',
      cleared:'Gjithçka që keni shkruar u fshi.',
      undo:'Rikthe tekstin',
      undone:'Teksti juaj i mëparshëm u rikthye.',
      saveCopy:'Ruaj një kopje',
      copySaved:'Kopja po shkarkohet. Për të vazhduar prej saj më vonë, zgjidhni “Hap një kopje të ruajtur”.',
      openCopy:'Hap një kopje të ruajtur',
      opened:'Kopja juaj e ruajtur është hapur. Ajo zëvendësoi tekstin që ishte këtu.',
      wrongFile:'Ky skedar nuk është kopje e ruajtur nga Ndërtuesi ose është i dëmtuar. Asgjë nuk u ndryshua. Zgjidhni një skedar që e keni krijuar me “Ruaj një kopje”.',
      saveText:'Ruaj si tekst',
      textSaved:'Udhëzimet po shkarkohen si skedar teksti. Mund ta shtoni në një bisedë në aplikacionin tuaj me IA.',
      cut:'Teksti u shkurtua në 100.000 karaktere. Mungon fundi.',
      unsaved:'Ndryshimet nuk janë ruajtur në këtë shfletues. Zgjidhni “Ruaj një kopje” në fund të faqes për t’i mbajtur.',
      unreadable:'Drafti i ruajtur nuk mund të lexohet dhe nuk është zëvendësuar. Ndryshimet e reja nuk do të ruhen derisa të zgjidhni “Nis nga e para”.',
      exampleMissing:'Përgjigjet duhet të ndjekin shembujt tuaj, por ende nuk ka shembull. Shtoni një në hapin 3.',
      fileName:'asistenti',
      placeholders:{
        task:'Për shembull: ktheji shënimet e mia të takimit në një përmbledhje të shkurtër me vendime dhe hapat e ardhshëm.',
        output_format:'Për shembull: një email i shkurtër, një listë ose një tabelë',
        context:'Për shembull: Jemi një ekip i vogël me pesë veta. Mos përmend emra.',
        input_format:'Për shembull: shënime takimi, një tabelë ose një email',
        examples:'Materiali: shënime nga takimi javor\nPërgjigje e mirë: vendimet, përgjegjësit dhe hapat e ardhshëm',
        name:'Për shembull: Asistenti im',
        role:'Për shembull: redaktor',
        domain:'Për shembull: arsim',
        expertise:'Për shembull: përmbledhje',
        focus:'Për shembull: data të sakta',
        tone:'Për shembull: miqësor',
        methodology:'Për shembull: Pyet kur mungon informacion thelbësor. Trego supozimet dhe kontrollo pohimet e rëndësishme.'
      },
      prompt:{
        name:'ASISTENTI',role:'ROLI',domain:'FUSHA E PUNËS',task:'DETYRA',focus:'ÇFARË KA MË SHUMË RËNDËSI',output:'SI DUHET TË DUKET PËRGJIGJJA',style:'MËNYRA E PUNËS',tone:'Toni',knowledge:'Aftësi',
        context:'KONTEKSTI DHE RREGULLAT',input:'MATERIALI QË DO TË SHTOJ',capabilities:'DETYRA TË TJERA',preferences:'DËSHIRAT PËR PËRGJIGJEN',
        cot:'SHPJEGIMI',cotText:'Shpjego shkurt përgjigjen: çfarë supozove dhe çfarë kontrollove.',
        socratic:'MËSIM ME PYETJE',socraticText:'Më bëj nga një pyetje, duke nisur nga ajo që di tashmë. Fillimisht jep një sugjerim dhe shpjego kur më duhet.',
        examples:'SHEMBULL I NJË PËRGJIGJEJE TË MIRË',follow:'Ndiq formatin dhe stilin e këtij shembulli.',askExample:'Më kërko një shembull të një përgjigjeje të mirë para se të nisësh. Pastaj ndiq formatin dhe stilin e tij.',
        check:'PARA SE TË PËRGJIGJESH',checkText:'Më pyet nëse mungon diçka e rëndësishme. Mos shpik fakte, burime ose rezultate. Më trego kur diçka nuk është e sigurt.',
        language:'Përgjigju në shqip, përveç kur detyra kërkon një gjuhë tjetër.',
        constraints:{concise:'Mbaje përgjigjen të shkurtër.',emoji:'Mos përdor emoji.',lectures:'Jep vetëm këshilla që ndihmojnë për detyrën.',dashes:'Mos përdor viza të gjata.',plain:'Shkruaj tekst të thjeshtë pa formatim.',balanced:'Ndaji faktet nga mendimet.',direct:'Nis me rezultatin.'}
      }
    }
  };
  const constraintKeys={'No Fluff / No Yapping':'concise','No Emojis':'emoji','No Moralizing Lectures':'lectures','No Em Dashes (—)':'dashes','No Markdown Formatting':'plain','No Bias / Opinionated Rants':'balanced','No Acknowledgement (Just Do It)':'direct'};
  const isRecord=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
  const ui=lang=>copy[lang]||copy.en;
  function restore(raw){
    if(!isRecord(raw))return {...defaults,constraints:[]};
    const state={...defaults,...raw};
    for(const key of Object.keys(defaults))if(key!=='constraints'&&typeof state[key]!=='string')state[key]=defaults[key];
    state.constraints=Array.isArray(raw.constraints)?raw.constraints.filter(x=>typeof x==='string'):[];
    if(!frameworks.includes(state.framework))state.framework='standard';
    return state;
  }
  const isEmpty=raw=>{const state=restore(raw);return state.framework==='standard'&&!state.constraints.length&&Object.keys(defaults).every(key=>['framework','constraints'].includes(key)||!state[key].trim());};
  function open(text){
    const raw=JSON.parse(text);
    const valid=isRecord(raw)&&frameworks.includes(raw.framework)&&Object.keys(defaults).every(key=>!Object.hasOwn(raw,key)||(key==='constraints'?Array.isArray(raw[key])&&raw[key].every(x=>typeof x==='string'):typeof raw[key]==='string'));
    if(!valid)throw new Error('Not a Builder copy');
    return restore(raw);
  }
  function clip(value,previous=''){
    const max=Math.max(limit,previous.length);
    return value.length>max?value.slice(0,max).replace(/[\uD800-\uDBFF]$/,''):value;
  }
  function prompt(raw,lang){
    const s=restore(raw),p=ui(lang).prompt,value=key=>s[key].trim();
    const line=(label,key)=>value(key)&&`${label}: ${value(key)}`,join=lines=>lines.filter(Boolean).join('\n'),section=(title,...lines)=>{const body=join(lines);return body&&`${title}\n${body}`;};
    const list=items=>items.map(x=>x.trim()).filter(Boolean).map(x=>'- '+x).join('\n');
    return [
      join([line(p.name,'name'),line(p.role,'role'),line(p.domain,'domain')]),
      section(p.task,value('task')),
      section(p.focus,value('focus')),
      section(p.output,value('output_format')),
      section(p.style,line(p.tone,'tone'),value('methodology'),line(p.knowledge,'expertise')),
      section(p.context,value('context')),
      section(p.input,value('input_format')),
      section(p.capabilities,list(s.capabilities.split('\n'))),
      section(p.preferences,list(s.constraints.map(x=>p.constraints[constraintKeys[x]]||x))),
      s.framework==='cot'&&section(p.cot,p.cotText),
      s.framework==='socratic'&&section(p.socratic,p.socraticText),
      section(p.examples,s.framework==='fewshot'&&(value('examples')?p.follow:p.askExample),value('examples')),
      section(p.check,p.checkText),
      p.language
    ].filter(Boolean).join('\n\n');
  }
  const api={defaults,copy,ui,frameworks,wishes:constraintKeys,restore,isEmpty,open,clip,prompt};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root){root.AINOW=root.AINOW||{};root.AINOW['src/builder-core']=api;}
})(typeof window!=='undefined'?window:null);
