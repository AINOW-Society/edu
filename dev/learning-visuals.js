(function () {
  'use strict';
  const html=htm.bind(React.createElement),{useState}=React;
  const partsFor=lang=>AINOWUi.create(React.createElement,lang);
  const frame=(title,note,content)=>html`<div className="ainow-note dev-explorer"><h3>${title}</h3>${note&&html`<p>${note}</p>`}${content}</div>`;
  const pick=(lang,label,options,chosen,onChoose)=>partsFor(lang).segments({label,items:options.map((option,index)=>({id:index,label:option.label})),value:chosen,onChoose});
  const result=(title,content)=>html`<div className="dev-explorer-result" role="status">${title&&html`<h4>${title}</h4>`}${content}</div>`;
  function Sample({title,code,lang,language='en',onCopy,children}) {
    const ui=partsFor(lang),label=ui.text('copy');
    return html`<div className="dev-sample"><div className="ainow-prompt-tools"><span>${title}</span><div><button type="button" aria-label=${label+': '+title} onClick=${()=>onCopy(code)}>${ui.icon('Copy')}${label}</button></div></div><pre lang=${language}><code>${children||code}</code></pre></div>`;
  }
  function SkillAnatomy({tr,lang,code,language,onCopy}) {
    const [selected,setSelected]=useState(0);
    const parts=[
      {line:/^name:/,label:tr('Name','Име','Emri'),text:tr('The name line says what the skill is called: review-change. Choose a name that says what the skill does.','Редот name е името на skill-от: review-change. Изберете име што кажува што прави skill-от.','Rreshti name është emri i skill-it: review-change. Zgjidhni një emër që tregon çfarë bën skill-i.')},
      {line:/^description:/,label:tr('When to use it','Кога се користи','Kur përdoret'),text:tr('The description line says when the skill fits and when it does not: it reviews a change, it does not build a new feature. The app uses this line to choose the right skill.','Редот description кажува кога skill-от е соодветен, а кога не е: прегледува промена, не изработува нова функција. Според овој ред апликацијата го избира вистинскиот skill.','Rreshti description tregon kur skill-i përshtatet dhe kur jo: shqyrton një ndryshim, nuk ndërton një funksion të ri. Sipas këtij rreshti aplikacioni zgjedh skill-in e duhur.')},
      {line:/^[123]\./,label:tr('Steps','Чекори','Hapat'),text:tr('The first steps say what to look at and in which order: the task, the places the change affects, and the list of what must be true.','Првите чекори кажуваат што се гледа и по кој ред: задачата, местата што ги засега промената и списокот на тоа што мора да важи.','Hapat e parë tregojnë çfarë të shihet dhe me çfarë radhe: detyra, vendet që prek ndryshimi dhe lista e asaj që duhet të jetë e vërtetë.')},
      {line:/^[45]\./,label:tr('Expected result','Очекуван резултат','Rezultati i pritur'),text:tr('The last steps describe a useful answer: every problem with its file, line and proof, or a clear note about what was checked.','Последните чекори опишуваат корисен одговор: секој проблем со датотека, ред и доказ или јасна белешка за тоа што е проверено.','Hapat e fundit përshkruajnë një përgjigje të dobishme: çdo problem me skedarin, rreshtin dhe provën, ose një shënim të qartë për çfarë u kontrollua.')}
    ];
    return frame(tr('What is inside the SKILL.md file','Што има во датотеката SKILL.md','Çfarë përmban skedari SKILL.md'),tr('Choose a part to mark it in the file.','Изберете дел за да се означи во датотеката.','Zgjidhni një pjesë për ta shënuar në skedar.'),html`<${React.Fragment}>
      ${pick(lang,tr('Parts of a skill','Делови на skill','Pjesët e një skill-i'),parts,selected,setSelected)}
      ${result('',html`<p>${parts[selected].text}</p>`)}
      <${Sample} title="SKILL.md" code=${code} lang=${lang} language=${language} onCopy=${onCopy}>${code.split('\n').map((line,index)=>parts[selected].line.test(line)?html`<mark key=${index}>${line+'\n'}</mark>`:line+'\n')}</${Sample}>
    </${React.Fragment}>`);
  }
  function SkillTestCases({tr,lang}) {
    const [selected,setSelected]=useState(0);
    const cases=[
      {label:tr('It fits','Одговара','Përshtatet'),request:tr('Review the attached change against this approved picture. Report problems with proof and do not edit files.','Прегледај ја приложената промена според оваа одобрена слика. Пријави ги проблемите со доказ и не менувај датотеки.','Shqyrto ndryshimin e bashkëngjitur sipas kësaj figure të miratuar. Raporto problemet me prova dhe mos ndrysho skedarë.'),answer:tr('Use the review skill','Користете го skill-от за преглед','Përdoreni skill-in e shqyrtimit'),text:tr('The task is only to review. The skill reads the change and the picture, gives the file, the line and the proof for every problem, and says what it did not check.','Задачата е само преглед. Skill-от ги чита промената и сликата, за секој проблем наведува датотека, ред и доказ и кажува што не проверил.','Detyra është vetëm shqyrtim. Skill-i lexon ndryshimin dhe figurën, për çdo problem jep skedarin, rreshtin dhe provën, dhe thotë çfarë nuk kontrolloi.')},
      {label:tr('It does not fit','Не одговара','Nuk përshtatet'),request:tr('Build a new page for my app.','Изработи нова страница за мојата апликација.','Ndërto një faqe të re për aplikacionin tim.'),answer:tr('Choose something else','Изберете нешто друго','Zgjidhni diçka tjetër'),text:tr('This asks for something new, so a review skill should not take over. Use a workflow for building, and review the finished change afterwards.','Тука се бара изработка на нешто ново, па skill-от за преглед не треба да ја преземе задачата. Користете работен процес за изработка, а готовата промена прегледајте ја потоа.','Këtu kërkohet diçka e re, prandaj skill-i i shqyrtimit nuk duhet ta marrë detyrën. Përdorni një rrjedhë pune për ndërtim dhe shqyrtojeni ndryshimin e përfunduar më pas.')},
      {label:tr('Something is missing','Нешто недостига','Mungon diçka'),request:tr('Review this change. (No files or pictures are attached.)','Прегледај ја оваа промена. (Не се приложени датотеки или слики.)','Shqyrto këtë ndryshim. (Nuk janë bashkëngjitur skedarë ose figura.)'),answer:tr('Ask for what is missing','Побарајте го она што недостига','Kërkoni atë që mungon'),text:tr('The skill asks for the change and for the result you want. It must not invent files, line numbers or tests. It continues when it has the material.','Skill-от ги бара промената и посакуваниот резултат. Не смее да измислува датотеки, редови или тестови. Продолжува кога ќе го добие материјалот.','Skill-i kërkon ndryshimin dhe rezultatin që doni. Nuk duhet të shpikë skedarë, numra rreshtash ose teste. Vazhdon kur ta ketë materialin.')}
    ],current=cases[selected];
    return frame(tr('Three requests, three decisions','Три барања, три одлуки','Tri kërkesa, tri vendime'),tr('Choose a request to see what a skill for reviewing changes should do.','Изберете барање и видете што треба да направи skill за преглед на промени.','Zgjidhni një kërkesë dhe shihni çfarë duhet të bëjë një skill për shqyrtimin e ndryshimeve.'),html`<${React.Fragment}>
      ${pick(lang,tr('Example requests','Примери за барања','Shembuj kërkesash'),cases,selected,setSelected)}
      ${result('',html`<${React.Fragment}><blockquote>${current.request}</blockquote><h4>${current.answer}</h4><p>${current.text}</p></${React.Fragment}>`)}
    </${React.Fragment}>`);
  }
  const examples={
    'ai-model':{
      mk:`Задача: [прашање или промена]
Приложени докази: [документи или датотеки]
Информации што недостигаат: [што не е познато]
Очекуван резултат: [нешто што може да се види]
Проверка: [независна проверка]
Пред да продолжиш, означи ги претпоставките што немаат доказ.`,
      sq:`Detyra: [pyetje ose ndryshim]
Provat e dhëna: [dokumente ose skedarë]
Informacioni që mungon: [çfarë nuk dihet]
Rezultati i pritur: [diçka që mund të shihet]
Kontrolli: [verifikim i pavarur]
Para se të vazhdosh, shëno supozimet që nuk kanë prova.`
    },
    'ai-stack':{
      mk:`Цел -> ВИ апликација + модел
Постапка -> skill
Надворешни податоци -> connector / MCP-сервер
Дејства -> алатки на апликацијата
Докази -> тестови + приказ на готовиот резултат
Одлука -> преглед од човек`,
      sq:`Qëllimi -> aplikacioni me IA + modeli
Procedura -> skill
Të dhënat e jashtme -> connector / serveri MCP
Veprimet -> mjetet e aplikacionit
Provat -> testet + pamja e rezultatit të gatshëm
Vendimi -> shqyrtimi nga një njeri`
    },
    'choose-your-tool':{
      mk:`Задача: додај бројач на зачувани записи
Почетен материјал: постоен проект + слика од екранот
Потребно: прегледај ги датотеките, направи ја промената, стартувај ги проверките, покажи го резултатот
Успешно е кога: бројот е точен за нула, еден и многу записи; состојбата останува зачувана; распоредот не е променет
Спореди: однесување, труд за преглед, потрошено време, цена.`,
      sq:`Detyra: shto një numërues të elementeve të ruajtura
Materiali fillestar: projekti ekzistues + figura e ekranit
Kërkohet: shqyrto skedarët, bëj ndryshimin, nis kontrollet, trego rezultatin
Pranohet kur: numri është i saktë për zero, një dhe shumë elemente; gjendja mbetet e ruajtur; paraqitja nuk ka ndryshuar
Krahaso: sjelljen, punën e shqyrtimit, kohën e harxhuar, koston.`
    },
    'design-to-code':{
      mk:`Задача на корисникот: да се врати на зачуваниот нацрт на skill
Пример: [рамка или слика од екранот]
Задржи: фонтови, бои, растојанија, икони
Состојби: празно / зачувано / изменето / отстрането
Провери: големина на копчињата, тастатура, вратен нацрт, тесен екран, споредба со сликата.`,
      sq:`Detyra e përdoruesit: të kthehet te drafti i ruajtur i një skill-i
Shembulli: [korniza ose figura e ekranit]
Mbaj: shkronjat, ngjyrat, hapësirat, ikonat
Gjendjet: bosh / e ruajtur / e ndryshuar / e hequr
Kontrollo: madhësinë e butonave, tastierën, draftin e rikthyer, ekranin e ngushtë, krahasimin me figurën.`
    },
    'project-context':{
      mk:`Отвори го овој постоен проект и прегледај го пред да менуваш. Прочитај ги важечките упатства на проектот, README.md, docs/BRIEF.md и docs/CURRENT_STATE.md. Потврди ја главната папка, незавршените промени што се важни за задачата, вистинските команди за стартување и проверка и одобрениот дизајн. Оддели ги проверените факти од застарените белешки. Наведи кои барања недостигаат и предложи една мала прва промена. Откако ќе ја направиш, провери ја и дополни ја белешката за тековната состојба со докази и со точниот следен чекор.`,
      sq:`Hape këtë projekt ekzistues dhe shqyrtoje para se ta ndryshosh. Lexo udhëzimet në fuqi të projektit, README.md, docs/BRIEF.md dhe docs/CURRENT_STATE.md. Konfirmo dosjen kryesore, ndryshimet e papërfunduara që lidhen me detyrën, komandat e vërteta për nisje dhe kontroll dhe dizajnin e miratuar. Ndaji faktet e verifikuara nga shënimet e vjetruara. Trego cilat kërkesa mungojnë dhe propozo një ndryshim të parë të vogël. Pasi ta bësh, verifikoje dhe plotësoje shënimin e gjendjes aktuale me prova dhe me hapin e saktë të radhës.`
    },
    'skills-explained':{
      mk:`Skill: [име]
Се користи кога: [повод]
Потребни податоци: [контекст]
Придружни датотеки: [ги има или недостигаат]
Алатки и пристап: [што е потребно]
Очекуван резултат: [што треба да се добие]
Проверка: [како се проверува]
Лиценца и верзија: [потекло]`,
      sq:`Skill: [emri]
Përdoret kur: [rasti]
Të dhënat e nevojshme: [konteksti]
Skedarët shoqërues: [janë ose mungojnë]
Mjetet dhe qasja: [çfarë kërkohet]
Rezultati i pritur: [çfarë duhet të dalë]
Verifikimi: [si kontrollohet]
Licenca dhe versioni: [prejardhja]`
    },
    'mcp-explained':{
      mk:`ВИ апликација
  -> MCP-клиент
  -> stdio-процес или HTTP-адреса
  -> MCP-сервер
  -> услуга / датотеки

Skill: постапка што ги поврзува овие делови
Овластување: го спроведуваат правилата на апликацијата, серверот и услугата`,
      sq:`Aplikacioni me IA
  -> klienti MCP
  -> procesi stdio ose adresa HTTP
  -> serveri MCP
  -> shërbimi / skedarët

Skill: procedura që i lidh këto pjesë
Autorizimi: zbatohet nga rregullat e aplikacionit, serverit dhe shërbimit`
    },
    'mcp-remote':{
      mk:`Адреса: [адреса од издавачот]
Вид поврзување: Streamable HTTP
Најавување: без најава / OAuth / токен што го поддржува апликацијата
Овластена сметка и опсег: [ако е потребно]
Пробно барање: [едно читање]
Очекуван извор: [познат документ]
Добиен резултат: [цитат или доказ]
Како се исклучува пристапот: [поставка во апликацијата или кај услугата]`,
      sq:`Adresa: [adresa nga botuesi]
Lloji i lidhjes: Streamable HTTP
Identifikimi: pa identifikim / OAuth / token që e mbështet aplikacioni
Llogaria e autorizuar dhe shtrirja: [nëse duhet]
Kërkesa provë: [një lexim]
Burimi i pritur: [dokument i njohur]
Rezultati i marrë: [citim ose provë]
Si hiqet qasja: [cilësim në aplikacion ose te shërbimi]`
    },
    'mcp-local':{
      mk:`Апликација и верзија: [вредност]
Сервер, пакет и верзија: [вредност]
Вид поврзување: stdio
Команда и аргументи: [проверени вредности]
Дозволена папка: [само папка за проба]
Видливи алатки: [вистински имиња]
Проба: список на познати пробни датотеки
Добиен резултат: [доказ]
Каде е грешката: процес / протокол / повик / пристап`,
      sq:`Aplikacioni dhe versioni: [vlera]
Serveri, paketa dhe versioni: [vlera]
Lloji i lidhjes: stdio
Komanda dhe argumentet: [vlera të kontrolluara]
Dosja e lejuar: [vetëm dosje prove]
Mjetet e dukshme: [emrat e vërtetë]
Prova: lista e skedarëve të njohur të provës
Rezultati i marrë: [prova]
Ku është gabimi: procesi / protokolli / thirrja / qasja`
    },
    'skill-authoring':{
      mk:`Проба на skill-от
Одговара: преглед на промена на екран според приложена слика
Не одговара: изработка на API-функција што нема врска со прегледот
Недостига податок: нема слика ни критериуми
Успешно: skill-от се вклучува кога треба, кажува што недостига и наведува проблеми со докази
Неуспешно: измислени проверки, скриени измени, непотребен редизајн.`,
      sq:`Prova e skill-it
Përshtatet: shqyrtimi i një ndryshimi të ekranit sipas figurës së dhënë
Nuk përshtatet: ndërtimi i një funksioni API që nuk lidhet me shqyrtimin
Mungon një e dhënë: nuk ka figurë as kritere
Sukses: skill-i aktivizohet kur duhet, tregon çfarë mungon dhe i jep problemet me prova
Dështim: kontrolle të shpikura, ndryshime të fshehta, ridizajnim i panevojshëm.`
    },
    'choose-stack':{
      mk:`Задача за проба: [типична задача]
Поставки за споредба: [апликација + модел + skill + connector]
Успешно е кога: [однесување + резултат]
Оценки: точност / труд за преглед / брзина / цена / пристап
Случај со грешка: [како треба да се врати во исправна состојба]
Препорака: [докази и што се губи]
Провери повторно кога: [има важна промена]`,
      sq:`Detyra e provës: [detyrë tipike]
Konfigurimet për krahasim: [aplikacion + model + skill + connector]
Pranohet kur: [sjellja + rezultati]
Vlerësimi: saktësia / puna e shqyrtimit / shpejtësia / kostoja / qasja
Rasti me gabim: [si duhet të rikuperohet]
Rekomandimi: [provat dhe çfarë humbet]
Kontrollo përsëri kur: [ka ndryshim të rëndësishëm]`
    },
    'workflow-quality':{
      mk:`1. Прегледај -> пријава + важни датотеки + чекори за повторување на грешката
2. Определи -> очекувано однесување + проверки за прифаќање
3. Изработи -> мала промена што е прегледана
4. Провери -> соодветни тестови + вистински приказ
5. Оцени -> ризик од нови грешки + што останува нерешено
6. Предај -> резултат, докази и точниот следен чекор ако не е готово`,
      sq:`1. Shqyrto -> raporti + skedarët e rëndësishëm + hapat për ta përsëritur gabimin
2. Përcakto -> sjellja e pritur + kontrollet e pranimit
3. Ndërto -> ndryshim i vogël dhe i shqyrtuar
4. Verifiko -> testet përkatëse + pamja reale
5. Vlerëso -> rreziku për gabime të reja + çfarë mbetet e pazgjidhur
6. Dorëzo -> rezultati, provat dhe hapi i saktë i radhës nëse nuk ka përfunduar`
    },
    'first-small-build':{
      mk:`Што се изработува: функција за зачувани skills на самиот уред
Чекори на корисникот: пребарување -> читање -> прилагодување -> зачувување -> повторно отворање
Податоци: локални пробни податоци + зачувани нацрти
Задржи: одобрениот дизајн и постојните записи
Провери: нула, еден и многу записи, повторно отворање, празни резултати, долг текст, тастатура
Докази: список на промени + проверки + споредба на приказот
Предавање: точни чекори за стартување и изработка и кои ограничувања остануваат`,
      sq:`Çfarë ndërtohet: funksioni i skills të ruajtura në vetë pajisjen
Hapat e përdoruesit: kërkim -> lexim -> përshtatje -> ruajtje -> rihapje
Të dhënat: të dhëna lokale prove + draftet e ruajtura
Mbaj: dizajnin e miratuar dhe regjistrimet ekzistuese
Kontrollo: zero, një dhe shumë elemente, rihapjen, rezultatet bosh, tekstin e gjatë, tastierën
Provat: lista e ndryshimeve + kontrollet + krahasimi i pamjes
Dorëzimi: hapat e saktë për nisje dhe ndërtim dhe cilat kufizime mbeten`
    }
  };
  const requests={
    'Folder of a project':{
      mk:['Папка на проект',`my-project/
  README.md
    како се стартува и се тестира
  AGENTS.md
    правилата на проектот
  src/
    кодот
  tests/
    тестовите
  docs/BRIEF.md
    што изработувате и за кого
  docs/CURRENT_STATE.md
    каде сте застанале
  docs/DECISIONS.md
    што е одлучено и зошто
  design/
    одобрените слики
  .gitignore
    што мора да остане приватно`],
      sq:['Dosja e një projekti',`my-project/
  README.md
    si niset dhe si testohet
  AGENTS.md
    rregullat e projektit
  src/
    kodi i projektit
  tests/
    testet e projektit
  docs/BRIEF.md
    çfarë ndërtoni dhe për kë
  docs/CURRENT_STATE.md
    ku keni mbetur
  docs/DECISIONS.md
    çfarë u vendos dhe pse
  design/
    figurat e miratuara
  .gitignore
    çfarë duhet të mbetet private`]
    },
    'AGENTS.md':{
      mk:['',`# Правила за овој проект

Пред да менуваш нешто, прочитај ги README.md, docs/BRIEF.md и docs/CURRENT_STATE.md.

## Што мора да остане
- Задржи ги одобрениот дизајн и постојните папки.
- Менувај само она што е побарано.
- Пред да додадеш нешто ново, погледни како е правено досега.

## Како се проверува
- Стартувај го проектот и изврши ги тестовите со командите од README.md.
- Пробај го она што си го променил, и со погрешен и со празен внес, и погледни ја страницата.
- Кажи што си извршил и што се добило. Кажи што сè уште не е проверено.

## Како се продолжува
- Во docs/CURRENT_STATE.md запиши што е завршено и што е проверено.
- Одлуките запиши ги во docs/DECISIONS.md.
- На крајот запиши го следниот чекор и што е сè уште отворено.`],
      sq:['',`# Rregullat e këtij projekti

Para se të ndryshosh diçka, lexo README.md, docs/BRIEF.md dhe docs/CURRENT_STATE.md.

## Çfarë duhet të mbetet
- Ruaj dizajnin e miratuar dhe dosjet ekzistuese.
- Ndrysho vetëm atë që është kërkuar.
- Para se të shtosh diçka të re, shiko si është bërë deri tani.

## Si kontrollohet
- Nise projektin dhe kryej testet me komandat nga README.md.
- Provo atë që ke ndryshuar, edhe me të dhëna të gabuara e bosh, dhe shiko faqen.
- Thuaj çfarë ke ekzekutuar dhe çfarë doli. Thuaj çfarë nuk është kontrolluar ende.

## Si vazhdohet
- Shkruaj në docs/CURRENT_STATE.md çfarë ka përfunduar dhe çfarë është kontrolluar.
- Vendimet shkruaji në docs/DECISIONS.md.
- Në fund shkruaj hapin tjetër dhe çfarë ka mbetur e hapur.`]
    },
    'CLAUDE.md':{
      mk:['',`@AGENTS.md

# Само за Claude Code
Тука запишете нешто само ако не мора да важи за другите апликации.`],
      sq:['',`@AGENTS.md

# Vetëm për Claude Code
Shkruani diçka këtu vetëm nëse nuk duhet të vlejë për aplikacionet e tjera.`]
    },
    '.cursor/rules/interface.mdc':{
      mk:['',`---
description: Правила за страниците напишани во TypeScript
globs: src/**/*.tsx
alwaysApply: false
---
Користи ги деловите и боите што веќе постојат.
Страницата мора да работи и со тастатура, кога ништо не е зачувано и по повторно отворање.
Спореди ја готовата страница со одобрената слика.`],
      sq:['',`---
description: Rregullat për faqet e shkruara në TypeScript
globs: src/**/*.tsx
alwaysApply: false
---
Përdor pjesët dhe ngjyrat që ekzistojnë tashmë.
Faqja duhet të punojë edhe me tastierë, kur nuk është ruajtur asgjë dhe pas rihapjes.
Krahaso faqen e gatshme me figurën e miratuar.`]
    },
    'docs/CURRENT_STATE.md':{
      mk:['',`# Каде сме

Датум: [датум и час]
Цел: [што треба да работи на крајот]
Место: [папка или гранка, промени што не се зачувани]

## Завршено
- [што е променето и во која датотека]

## Проверено
- [што сте пробале и што се случило]

## Сè уште отворено
- [што не работи или не е пробано]

## Следен чекор
- [една работа и по што ќе знаете дека е готова]

## Корисни документи
- [дизајн, одлуки, белешки]`],
      sq:['',`# Ku jemi

Data: [data dhe ora]
Qëllimi: [çfarë duhet të punojë në fund]
Vendi: [dosja ose dega, ndryshimet që nuk janë ruajtur]

## E përfunduar
- [çfarë u ndryshua dhe në cilin skedar]

## E kontrolluar
- [çfarë provuat dhe çfarë ndodhi]

## Ende e hapur
- [çfarë nuk punon ose nuk është provuar]

## Hapi tjetër
- [një gjë dhe si do ta dini që ka përfunduar]

## Dokumente të dobishme
- [dizajni, vendimet, shënimet]`]
    },
    'SKILL.md':{
      mk:['',`---
name: review-change
description: Прегледува предложена промена во код и кажува што не е точно. Користи го кога се бара преглед, а не за пишување нов код.
---
1. Прочитај ги задачата, упатствата на проектот и промената.
2. Погледни што друго го користи изменетиот дел и што може да тргне наопаку.
3. Спореди ја промената со тоа што треба да го постигне.
4. За секој проблем наведи датотека, ред и доказ.
5. Ако нема проблеми, кажи што си проверил, а што не си.`],
      sq:['',`---
name: review-change
description: Shqyrton një ndryshim të propozuar në kod dhe tregon çfarë nuk është e saktë. Përdoret kur kërkohet një shqyrtim, jo për të shkruar kod të ri.
---
1. Lexo detyrën, udhëzimet e projektit dhe ndryshimin.
2. Shiko çfarë tjetër e përdor pjesën e ndryshuar dhe çfarë mund të shkojë keq.
3. Krahasoje ndryshimin me atë që duhet të arrijë.
4. Për çdo problem trego skedarin, rreshtin dhe provën.
5. Nëse nuk ka probleme, thuaj çfarë ke kontrolluar dhe çfarë jo.`]
    },
    'Codex placement and request':{
      mk:['Codex: каде се става и како се повикува',`my-project/.agents/skills/review-change/SKILL.md

# Во полето за барања на Codex CLI или во уредувачот
$review-change Прегледај ги тековните промени. Наведи ги проблемите со датотека и ред; не менувај датотеки.`],
      sq:['Codex: ku vendoset dhe si thirret',`my-project/.agents/skills/review-change/SKILL.md

# Në fushën e kërkesës së Codex CLI ose të redaktuesit
$review-change Shqyrto ndryshimet aktuale. Trego problemet me skedarin dhe rreshtin; mos ndrysho skedarë.`]
    },
    'Claude Code placement and request':{
      mk:['Claude Code: каде се става и како се повикува',`my-project/.claude/skills/review-change/SKILL.md

# Во полето за барања на Claude Code
/review-change Прегледај ги тековните промени. Наведи ги проблемите со датотека и ред; не менувај датотеки.`],
      sq:['Claude Code: ku vendoset dhe si thirret',`my-project/.claude/skills/review-change/SKILL.md

# Në fushën e kërkesës së Claude Code
/review-change Shqyrto ndryshimet aktuale. Trego problemet me skedarin dhe rreshtin; mos ndrysho skedarë.`]
    },
    'Example Claude chat request':{
      mk:['Пример за барање во Claude',`Користи го мојот skill review-change за приложените пробни промени. Најди што не е точно и наведи ги редовите. Не менувај датотеки.`],
      sq:['Shembull kërkese në Claude',`Përdor skill-in tim review-change për ndryshimet e provës që kam bashkëngjitur. Gjej çfarë nuk është e saktë dhe trego rreshtat. Mos ndrysho skedarë.`]
    },
    'Example ChatGPT Work requests':{
      mk:['Примери за барања во ChatGPT Work',`@skill-creator Направи skill review-change за повеќекратна употреба од приложената датотека SKILL.md. Нека служи само за преглед. Задржи ги потребните податоци и начинот на кој се наведуваат проблемите. Кажи кои придружни датотеки недостигаат пред да го пробаме.

# Откако ќе го прегледате и вклучите, изберете го зачуваниот skill со @
@review-change Прегледај ги приложените пробни промени и дај доказ за секој проблем.`],
      sq:['Shembuj kërkesash në ChatGPT Work',`@skill-creator Krijo nga skedari SKILL.md i bashkëngjitur një skill review-change që përdoret shumë herë. Le të shërbejë vetëm për shqyrtim. Mbaji të dhënat e nevojshme dhe mënyrën si paraqiten problemet. Trego cilët skedarë shoqërues mungojnë para se ta provojmë.

# Pasi ta shqyrtoni dhe ta aktivizoni, zgjidhni me @ skill-in që keni ruajtur
@review-change Shqyrto ndryshimet e provës që kam bashkëngjitur dhe jep provë për çdo problem.`]
    },
    'Example single-task request':{
      mk:['Пример за барање за една задача',`За оваа задача следи ја приложената постапка за преглед. Прегледај ги приложените пробни промени. Наведи ги проблемите со докази. Ако недостигаат потребни датотеки или алатки, кажи кои, наместо да тврдиш дека си ги користел.`],
      sq:['Shembull kërkese për një detyrë',`Për këtë detyrë ndiq procedurën e shqyrtimit që kam bashkëngjitur. Shqyrto ndryshimet e provës që kam bashkëngjitur. Trego problemet me prova. Nëse mungojnë skedarë ose mjete të nevojshme, trego cilët, në vend që të pretendosh se i ke përdorur.`]
    },
    'Example read-only documentation request':{
      mk:['Пример за барање што само чита документација',`Користи го поставениот connector за документација и најди го официјалниот преглед на услугата. Опиши го во две реченици и дај линк до изворот што си го добил. Ако алатките не се достапни во оваа сесија, кажи го тоа јасно.`],
      sq:['Shembull kërkese që vetëm lexon dokumentacionin',`Përdor connector-in e konfiguruar të dokumentacionit për të gjetur përshkrimin zyrtar të shërbimit. Përmblidhe në dy fjali dhe jep lidhjen e burimit që more. Nëse mjetet nuk janë të disponueshme në këtë sesion, thuaje qartë.`]
    },
    'First connected-service request':{
      mk:['Прво барање до поврзаната услуга',`Користи ја поврзаната услуга за документи и најди го краткиот опис на мојот пробен проект според точниот наслов. Дај ги насловот, изворот и кратко резиме. Ако нема резултат или нема пристап, кажи го тоа јасно. Не менувај и не споделувај ништо.`],
      sq:['Kërkesa e parë për shërbimin e lidhur',`Përdor shërbimin e lidhur të dokumenteve për të gjetur përshkrimin e projektit tim të provës sipas titullit të saktë. Jep titullin, burimin dhe një përmbledhje të shkurtër. Nëse nuk ka rezultat ose mungon qasja, thuaje qartë. Mos ndrysho dhe mos ndaj asgjë.`]
    }
  };
  window.AINOWDevLearningVisuals={partsFor,frame,pick,result,Sample,SkillAnatomy,SkillTestCases,examples,requests};
})();
