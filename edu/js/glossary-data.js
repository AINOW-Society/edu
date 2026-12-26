const GLOSSARY_DATA = {
    categories: [
        { id: 'ai', name: { en: 'Artificial intelligence', mk: 'Вештачка интелигенција', sq: 'Inteligjencë artificiale' } },
        { id: 'tech', name: { en: 'Technology', mk: 'Технологија', sq: 'Teknologji' } },
        { id: 'prompts', name: { en: 'Prompts', mk: 'Промптови', sq: 'Prompte' } },
        { id: 'edu', name: { en: 'Education', mk: 'Образование', sq: 'Arsim' } }
    ],
    terms: [
        {
            id: 'ai', category: 'ai',
            term: { en: 'Artificial intelligence (AI)', mk: 'Вештачка интелигенција (ВИ)', sq: 'Inteligjencë artificiale (IA)' },
            text: {
                en: 'Computer systems that do tasks which normally need human thinking, such as understanding speech, translating or recognising what is in a picture. You already use AI when your phone suggests the next word.',
                mk: 'Компјутерски системи што извршуваат задачи за кои обично е потребно човечко размислување, како разбирање говор, преведување или препознавање на тоа што е прикажано на слика. ВИ веќе ја користите кога телефонот ви го предлага следниот збор.',
                sq: 'Sisteme kompjuterike që kryejnë detyra për të cilat zakonisht duhet të mendojë njeriu, si të kuptuarit e të folurit, përkthimi ose njohja e asaj që shihet në një fotografi. IA-në e përdorni tashmë kur telefoni ju sugjeron fjalën e radhës.'
            }
        },
        {
            id: 'agi', category: 'ai',
            term: { en: 'Artificial general intelligence (AGI)', mk: 'Општа вештачка интелигенција (AGI)', sq: 'Inteligjencë artificiale e përgjithshme (AGI)' },
            text: {
                en: 'The idea of AI that can do almost any mental task at least as well as a person. Now and then the head of an AI company says it has arrived. Many experts disagree, and there is no agreed definition. When you read such a headline, check what is meant.',
                mk: 'Замисла за ВИ што речиси секоја умствена задача ја извршува барем толку добро колку и човек. Од време на време раководител на некоја ВИ компанија вели дека таа веќе е тука. Многу стручњаци не се согласуваат, а нема ни општоприфатена дефиниција. Кога читате таков наслов, проверете на што се мисли.',
                sq: 'Ideja për një IA që pothuajse çdo detyrë mendore e kryen të paktën po aq mirë sa njeriu. Herë pas here drejtuesi i ndonjë kompanie të IA-së thotë se ajo tashmë ekziston. Shumë ekspertë nuk pajtohen dhe nuk ka përkufizim të përbashkët. Kur lexoni një titull të tillë, shikoni çfarë nënkuptohet.'
            }
        },
        {
            id: 'agent', category: 'ai',
            term: { en: 'AI agent', mk: 'ВИ агент', sq: 'Agjent me IA' },
            text: {
                en: 'An AI program that takes several steps to reach a goal you give it. It can search, open files or fill in forms by itself, not only answer you. It should ask you before it sends, buys or deletes anything, and you should check the result.',
                mk: 'ВИ програма што презема повеќе чекори за да постигне зададена цел. Може сама да пребарува, да отвора датотеки или да пополнува формулари, а не само да одговара. Треба да ве праша пред да испрати, да купи или да избрише нешто, а вие треба да го проверите резултатот.',
                sq: 'Program me IA që ndërmerr disa hapa për të arritur qëllimin që ia caktoni. Mund të bëjë vetë kërkime, të hapë skedarë ose të plotësojë formularë, jo vetëm të përgjigjet. Duhet t’ju pyesë para se të dërgojë, të blejë ose të fshijë diçka, dhe ju duhet ta kontrolloni rezultatin.'
            }
        },
        {
            id: 'bias', category: 'ai',
            term: { en: 'AI bias', mk: 'Пристрасност на ВИ', sq: 'Paragjykim i IA-së' },
            text: {
                en: 'Unfair results that keep coming back because the examples the AI learned from were one-sided. Ask for a picture of doctors, for instance, and it may show only men. Look out for this before you use AI texts or pictures in a lesson.',
                mk: 'Неправедни резултати што се повторуваат затоа што примерите од кои учела ВИ биле еднострани. Ако побарате слика со лекари, на пример, може да прикаже само мажи. Внимавајте на тоа пред да користите текстови или слики од ВИ на час.',
                sq: 'Rezultate të padrejta që përsëriten sepse shembujt nga të cilët ka mësuar IA-ja kanë qenë të njëanshëm. Nëse kërkoni, për shembull, një imazh me mjekë, në të mund të shihen vetëm burra. Kini parasysh këtë para se të përdorni tekste ose imazhe të IA-së në orën e mësimit.'
            }
        },
        {
            id: 'algorithm', category: 'tech',
            term: { en: 'Algorithm', mk: 'Алгоритам', sq: 'Algoritëm' },
            text: {
                en: 'A precise list of steps that a computer follows to do a task, a bit like a cooking recipe. An algorithm finds the shortest route on a map, for example, or decides which video a social network shows you next.',
                mk: 'Точен редослед на чекори што компјутерот ги следи за да изврши задача, слично на рецепт за готвење. Алгоритам, на пример, го наоѓа најкраткиот пат на карта или одлучува кое видео следно ќе ви го прикаже социјалната мрежа.',
                sq: 'Renditje e saktë hapash që kompjuteri i ndjek për të kryer një detyrë, pak a shumë si një recetë gatimi. Një algoritëm, për shembull, gjen rrugën më të shkurtër në hartë ose vendos cilën video do t’jua tregojë më pas rrjeti social.'
            }
        },
        {
            id: 'ani', category: 'ai',
            term: { en: 'Narrow AI (ANI)', mk: 'Тесна ВИ (ANI)', sq: 'IA e ngushtë (ANI)' },
            text: {
                en: 'AI made for one kind of task, such as playing chess or recognising faces. It cannot use that ability for anything else. Many everyday tools are like this. Experts disagree on whether the name still fits chat assistants, which handle many kinds of tasks.',
                mk: 'ВИ направена за еден вид задача, како играње шах или препознавање лица. Таа способност не може да ја примени за нешто друго. Многу секојдневни алатки се такви. Стручњаците не се согласни дали името сѐ уште им одговара на асистентите за разговор, кои извршуваат различни задачи.',
                sq: 'IA e ndërtuar për një lloj detyre, si luajtja e shahut ose njohja e fytyrave. Atë aftësi nuk mund ta përdorë për diçka tjetër. Shumë mjete të përditshme janë të tilla. Ekspertët nuk pajtohen nëse emri u përshtatet ende asistentëve të bisedës, që kryejnë detyra të ndryshme.'
            }
        },
        {
            id: 'api', category: 'tech',
            term: { en: 'API', mk: 'API', sq: 'API' },
            full: { en: 'Application programming interface', mk: 'Интерфејс за програмирање на апликации', sq: 'Ndërfaqe për programimin e aplikacioneve' },
            text: {
                en: 'A set of rules by which one program asks another for data or a service. This is how a weather app gets its forecast from a weather service. You do not need an API to use a chat app, but you will meet the word in the price lists of AI tools.',
                mk: 'Збир правила според кои една програма бара податоци или услуга од друга. Така апликацијата за времето ја добива прогнозата од метеоролошка служба. За апликација за разговор не ви треба API, но зборот ќе го сретнете во ценовниците на ВИ алатките.',
                sq: 'Grup rregullash me të cilat një program i kërkon një programi tjetër të dhëna ose një shërbim. Kështu aplikacioni i motit e merr parashikimin nga shërbimi meteorologjik. Për një aplikacion bisede nuk ju duhet API, por fjalën do ta hasni në listat e çmimeve të mjeteve me IA.'
            }
        },
        {
            id: 'asi', category: 'ai',
            term: { en: 'Artificial superintelligence (ASI)', mk: 'Вештачка суперинтелигенција (ASI)', sq: 'Superinteligjencë artificiale (ASI)' },
            text: {
                en: 'An imagined AI that would be better than people at every kind of thinking. It does not exist today, and experts argue about whether and when it could. The word is sometimes also used for today’s AI, so check what is meant.',
                mk: 'Замислена ВИ што би била подобра од луѓето во секој вид размислување. Денес не постои, а стручњаците расправаат дали и кога би можела да се создаде. Зборот понекогаш се користи и за денешната ВИ, па проверете на што се мисли.',
                sq: 'IA e imagjinuar që do të ishte më e mirë se njerëzit në çdo lloj të menduari. Sot nuk ekziston dhe ekspertët debatojnë nëse dhe kur mund të krijohet. Fjala përdoret ndonjëherë edhe për IA-në e sotme, prandaj shikoni çfarë nënkuptohet.'
            }
        },
        {
            id: 'automation', category: 'tech',
            term: { en: 'Automation', mk: 'Автоматизација', sq: 'Automatizim' },
            text: {
                en: 'When a machine or program does a repeated job with little help from a person. A school example is a program that sends parents a message when the timetable changes. A person should still check what is sent.',
                mk: 'Кога машина или програма врши работа што се повторува, со малку помош од човек. Пример во училиште е програма што им испраќа порака на родителите кога ќе се промени распоредот. Сепак, човек треба да провери што се испраќа.',
                sq: 'Kur një makinë ose program kryen një punë që përsëritet, me pak ndihmë nga njeriu. Shembull në shkollë është programi që u dërgon mesazh prindërve kur ndryshon orari. Megjithatë, një njeri duhet të kontrollojë çfarë dërgohet.'
            }
        },
        {
            id: 'benchmark', category: 'ai',
            term: { en: 'Benchmark', mk: 'Бенчмарк', sq: 'Test krahasues' },
            text: {
                en: 'The same set of questions or tasks given to different AI programs so that their results can be compared. It is like one test for several classes. A high score does not mean that the tool suits your subject, your students or your language.',
                mk: 'Ист збир прашања или задачи што се дава на различни ВИ програми за да се споредат резултатите. Тоа е како еден тест за повеќе паралелки. Висок резултат не значи дека алатката е соодветна за вашиот предмет, за вашите ученици или за вашиот јазик.',
                sq: 'I njëjti grup pyetjesh ose detyrash që u jepet programeve të ndryshme me IA, që të krahasohen rezultatet e tyre. Është si një test i njëjtë për disa klasa. Rezultati i lartë nuk do të thotë se mjeti i përshtatet lëndës suaj, nxënësve tuaj ose gjuhës suaj.'
            }
        },
        {
            id: 'chain-of-thought', category: 'prompts',
            term: { en: 'Chain of thought', mk: 'Синџир на мисли', sq: 'Zinxhir i mendimit' },
            text: {
                en: 'Asking the AI to show its steps before the final answer, for example “Explain step by step how you got the result”. This makes the work easier to check. Many newer assistants already work in steps, so the answer itself may not get better.',
                mk: 'Кога барате од ВИ да ги покаже чекорите пред конечниот одговор, на пример „Објасни чекор по чекор како дојде до резултатот“. Така полесно ја проверувате постапката. Многу понови асистенти веќе работат чекор по чекор, па самиот одговор можеби нема да биде подобар.',
                sq: 'Kur i kërkoni IA-së t’i tregojë hapat para përgjigjes përfundimtare, për shembull “Shpjego hap pas hapi si arrite te rezultati”. Kështu e kontrolloni më lehtë mënyrën e zgjidhjes. Shumë asistentë më të rinj tashmë punojnë hap pas hapi, prandaj vetë përgjigjja mund të mos përmirësohet.'
            }
        },
        {
            id: 'chatbot', category: 'ai',
            term: { en: 'Chatbot', mk: 'Чет-бот', sq: 'Chatbot' },
            text: {
                en: 'A program you talk to by typing or speaking, and it replies in whole sentences. ChatGPT, Claude, Gemini and Microsoft Copilot are examples. It can sound sure and still be wrong, so check important facts.',
                mk: 'Програма со која разговарате пишувајќи или зборувајќи, а таа одговара со цели реченици. Примери се ChatGPT, Claude, Gemini и Microsoft Copilot. Може да звучи сигурно, а сепак да згреши, па проверувајте ги важните факти.',
                sq: 'Program me të cilin bisedoni duke shkruar ose duke folur, dhe ai përgjigjet me fjali të plota. Shembuj janë ChatGPT, Claude, Gemini dhe Microsoft Copilot. Mund të tingëllojë i sigurt e megjithatë të gabojë, prandaj kontrolloni faktet e rëndësishme.'
            }
        },
        {
            id: 'computer-vision', category: 'ai',
            term: { en: 'Computer vision', mk: 'Компјутерска визија', sq: 'Vizion kompjuterik' },
            text: {
                en: 'The part of AI that works out what is in a photo or video. It lets a phone unlock when it sees your face, or an app name a plant from a photo. It can be wrong, especially with blurred or unusual pictures.',
                mk: 'Дел од ВИ кој утврдува што се гледа на фотографија или видео. Со него телефонот се отклучува кога ќе го види вашето лице, а апликација препознава растение од фотографија. Може да згреши, особено кај нејасни или невообичаени слики.',
                sq: 'Pjesa e IA-së që dallon çfarë shihet në një fotografi ose video. Me të telefoni zhbllokohet kur sheh fytyrën tuaj, kurse një aplikacion mund ta njohë një bimë nga fotografia. Mund të gabojë, sidomos me pamje të paqarta ose të pazakonta.'
            }
        },
        {
            id: 'context-window', category: 'ai',
            term: { en: 'Context window', mk: 'Контекстен прозорец', sq: 'Dritare e kontekstit' },
            text: {
                en: 'The amount of text an AI can keep in view during one conversation, a little like the size of a desk. In a very long conversation, what you wrote at the start may be left out. Then repeat the important details or start a new conversation.',
                mk: 'Количината текст што ВИ може да ја има предвид во еден разговор, слично на големината на работна маса. Во многу долг разговор, она што сте го напишале на почетокот може да остане надвор. Тогаш повторете ги важните детали или започнете нов разговор.',
                sq: 'Sasia e tekstit që IA-ja mund ta ketë parasysh gjatë një bisede, pak a shumë si madhësia e një tavoline pune. Në një bisedë shumë të gjatë, ajo që keni shkruar në fillim mund të mbetet jashtë. Atëherë përsëritni hollësitë e rëndësishme ose nisni një bisedë të re.'
            }
        },
        {
            id: 'cptc', category: 'prompts',
            term: { en: 'CPTC', mk: 'CPTC', sq: 'CPTC' },
            full: { en: 'Context, persona, task, constraints', mk: 'Контекст, персона, задача, ограничувања', sq: 'Konteksti, persona, detyra, kufizimet' },
            text: {
                en: 'A short name that some guides use for the four parts of a good prompt: context, persona, task and constraints. This app calls the same four parts situation, role, task and rules.',
                mk: 'Кратко име што некои прирачници го користат за четирите дела на добриот промпт: контекст, персона, задача и ограничувања. Овде истите четири дела ги викаме ситуација, улога, задача и правила.',
                sq: 'Një emër i shkurtër që disa udhëzues e përdorin për katër pjesët e një prompti të mirë: konteksti, persona, detyra dhe kufizimet. Këtu të njëjtat katër pjesë i quajmë situata, roli, detyra dhe rregullat.'
            }
        },
        {
            id: 'css', category: 'tech',
            term: { en: 'CSS', mk: 'CSS', sq: 'CSS' },
            full: { en: 'Cascading style sheets', mk: 'Каскадни листови со стилови', sq: 'Fletë stilesh në kaskadë' },
            text: {
                en: 'The language that sets how a web page looks: its colours, letters, spacing and layout. It is not a programming language. If an AI app makes a web page for you, CSS is the part to change when you want larger text.',
                mk: 'Јазик што одредува како изгледа веб-страницата: бои, букви, растојанија и распоред. Не е програмски јазик. Ако ВИ апликација ви направи веб-страница, CSS е делот што го менувате кога сакате поголем текст.',
                sq: 'Gjuha që përcakton si duket një faqe interneti: ngjyrat, shkronjat, hapësirat dhe vendosja e elementeve. Nuk është gjuhë programimi. Nëse një aplikacion me IA ju krijon një faqe interneti, CSS është pjesa që ndryshoni kur doni tekst më të madh.'
            }
        },
        {
            id: 'data-privacy', category: 'edu',
            term: { en: 'Data privacy', mk: 'Заштита на личните податоци', sq: 'Mbrojtje e të dhënave personale' },
            text: {
                en: 'Rules and rights about who may collect, keep and use information about you. North Macedonia has its own law on this, close to the European Union rules known as GDPR. Never put students’ names, marks or health details into an AI app.',
                mk: 'Правила и права за тоа кој смее да собира, чува и користи податоци за вас. Северна Македонија има свој закон за ова, сличен на правилата на Европската Унија познати како GDPR. Не внесувајте имиња, оценки или здравствени податоци на ученици во ВИ апликација.',
                sq: 'Rregulla dhe të drejta për atë se kush mund të mbledhë, të ruajë dhe të përdorë të dhëna për ju. Maqedonia e Veriut ka ligjin e vet për këtë, të afërt me rregullat e Bashkimit Evropian të njohura si GDPR. Mos shkruani emra, nota ose të dhëna shëndetësore të nxënësve në një aplikacion me IA.'
            }
        },
        {
            id: 'deep-learning', category: 'ai',
            term: { en: 'Deep learning', mk: 'Длабоко учење', sq: 'Mësim i thellë' },
            text: {
                en: 'A way for a computer to learn from a very large number of examples, passing them through many layers of small calculations. Speech recognition and chat assistants are built this way. It is hard to see why such a system gave an answer, so check it.',
                mk: 'Начин на кој компјутерот учи од огромен број примери, така што ги пропушта низ многу слоеви мали пресметки. Така работат препознавањето говор и асистентите за разговор. Тешко е да се утврди зошто таков систем дал некој одговор, па проверете го.',
                sq: 'Mënyrë me të cilën kompjuteri mëson nga një numër shumë i madh shembujsh, duke i kaluar nëpër shumë shtresa llogaritjesh të vogla. Kështu janë ndërtuar njohja e të folurit dhe asistentët e bisedës. Është e vështirë të kuptohet pse një sistem i tillë dha një përgjigje, prandaj kontrollojeni.'
            }
        },
        {
            id: 'diffusion-model', category: 'ai',
            term: { en: 'Diffusion model', mk: 'Дифузиски модел', sq: 'Model difuzioni' },
            text: {
                en: 'A kind of AI that makes pictures, and sometimes sound or video. It starts from random dots, like a television without a signal, and clears them step by step until the picture fits your description. One example is Stable Diffusion.',
                mk: 'Вид ВИ што создава слики, а понекогаш и звук или видео. Почнува од случајни точки, како телевизор без сигнал, и ги расчистува чекор по чекор додека не се добие слика според вашиот опис. Еден пример е Stable Diffusion.',
                sq: 'Lloj IA-je që krijon imazhe, e ndonjëherë edhe zë ose video. Nis nga pika të rastësishme, si televizori pa sinjal, dhe i pastron hap pas hapi derisa të dalë një imazh sipas përshkrimit tuaj. Një shembull është Stable Diffusion.'
            }
        },
        {
            id: 'digital-literacy', category: 'edu',
            term: { en: 'Digital literacy', mk: 'Дигитална писменост', sq: 'Shkrim-lexim digjital' },
            text: {
                en: 'Being able to use digital tools well: to find information, judge whether it is true, make something and stay safe. With AI it also means knowing when to use it, what to check, and when to say openly that you used it.',
                mk: 'Умеење добро да користите дигитални алатки: да најдете информација, да процените дали е точна, да создадете нешто и да останете безбедни. Кај ВИ тоа значи и да знаете кога да ја користите, што да проверите и кога отворено да кажете дека сте ја користеле.',
                sq: 'Aftësia për t’i përdorur mirë mjetet digjitale: të gjeni informacion, të vlerësoni nëse është i saktë, të krijoni diçka dhe të qëndroni të sigurt. Për IA-në kjo do të thotë edhe të dini kur ta përdorni, çfarë të kontrolloni dhe kur të thoni hapur se e keni përdorur.'
            }
        },
        {
            id: 'embedding', category: 'ai',
            term: { en: 'Embedding', mk: 'Векторска репрезентација', sq: 'Paraqitje vektoriale' },
            text: {
                en: 'A list of numbers that stands for the meaning of a word, text or picture. Things with a similar meaning get similar numbers. That is why a search for “car” can also find a text that only says “automobile”.',
                mk: 'Низа броеви што го претставува значењето на збор, текст или слика. Работи со слично значење добиваат слични броеви. Затоа со пребарување по зборот „кола“ може да најдете и текст во кој пишува само „автомобил“.',
                sq: 'Varg numrash që paraqet kuptimin e një fjale, teksti ose imazhi. Gjërat me kuptim të ngjashëm marrin numra të ngjashëm. Prandaj kërkimi për “makinë” mund të gjejë edhe një tekst ku është shkruar vetëm “automobil”.'
            }
        },
        {
            id: 'few-shot', category: 'prompts',
            term: { en: 'Few-shot prompting', mk: 'Промпт со неколку примери', sq: 'Prompt me pak shembuj' },
            text: {
                en: 'Giving the AI two or three examples of what you want before you ask for more. Show it two quiz questions in your style, then ask for eight more. Examples often explain the form better than a long description.',
                mk: 'Кога на ВИ ѝ давате два или три примера од тоа што го сакате, па барате уште. Покажете ѝ две прашања за квиз во ваш стил, па побарајте уште осум. Примерите често го објаснуваат обликот подобро од долг опис.',
                sq: 'Kur i jepni IA-së dy ose tre shembuj të asaj që doni dhe pastaj kërkoni të tjerë. Jepini dy pyetje kuizi në stilin tuaj, pastaj kërkoni edhe tetë të tjera. Shembujt shpesh e shpjegojnë formën më mirë se një përshkrim i gjatë.'
            }
        },
        {
            id: 'fine-tuning', category: 'ai',
            term: { en: 'Fine-tuning', mk: 'Фино нагодување', sq: 'Trajnim plotësues' },
            text: {
                en: 'Teaching a ready-made AI program a little more with examples from one field, for instance medical texts, so that it does that work better. Schools rarely need this. Clear instructions and your own material in the chat are usually enough.',
                mk: 'Дополнителна обука на готова ВИ програма со примери од една област, на пример медицински текстови, за подобро да ја врши таа работа. На училиштата ретко им треба ова. Обично се доволни јасни инструкции и ваш материјал во разговорот.',
                sq: 'Trajnim i mëtejshëm i një programi të gatshëm të IA-së me shembuj nga një fushë, për shembull tekste mjekësore, që ta bëjë më mirë atë punë. Shkollave rrallë u duhet kjo. Zakonisht mjaftojnë udhëzime të qarta dhe materiali juaj në bisedë.'
            }
        },
        {
            id: 'foundation-model', category: 'ai',
            term: { en: 'Foundation model', mk: 'Темелен модел', sq: 'Model themelor' },
            text: {
                en: 'A large AI system that learned from many kinds of material, so it can be used for many tasks. The systems behind ChatGPT, Claude and Gemini are examples. Other apps, also for schools, are often built on one of them, so their answers can be alike.',
                mk: 'Голем ВИ систем што учел од многу видови материјал, па може да служи за разни задачи. Примери се системите со кои работат ChatGPT, Claude и Gemini. Врз нив често се градат и други апликации, вклучително и за училишта, па нивните одговори може да си личат.',
                sq: 'Sistem i madh i IA-së që ka mësuar nga shumë lloje materialesh, prandaj mund të shërbejë për detyra të ndryshme. Shembuj janë sistemet mbi të cilat funksionojnë ChatGPT, Claude dhe Gemini. Mbi to shpesh ndërtohen edhe aplikacione të tjera, edhe për shkolla, prandaj përgjigjet mund të jenë të ngjashme.'
            }
        },
        {
            id: 'generative-ai', category: 'ai',
            term: { en: 'Generative AI', mk: 'Генеративна ВИ', sq: 'IA gjenerative' },
            text: {
                en: 'AI that makes new text, pictures, sound or video from your instructions. It builds them from patterns in the examples it learned from, so the result can look right and still be wrong. Use it for a first draft that you then check.',
                mk: 'ВИ што според вашите инструкции создава нов текст, слики, звук или видео. Ги составува според она што се повторувало во примерите од кои учела, па резултатот може да изгледа точен, а да биде погрешен. Користете ја за прв нацрт што потоа ќе го проверите.',
                sq: 'IA që sipas udhëzimeve tuaja krijon tekste, imazhe, zë ose video të reja. I ndërton sipas asaj që është përsëritur në shembujt nga të cilët ka mësuar, prandaj rezultati mund të duket i saktë e megjithatë të jetë i gabuar. Përdoreni për një draft të parë që pastaj e kontrolloni.'
            }
        },
        {
            id: 'gpt', category: 'ai',
            term: { en: 'GPT', mk: 'GPT', sq: 'GPT' },
            full: { en: 'Generative pre-trained transformer', mk: 'Генеративен претходно обучен трансформер', sq: 'Transformer gjenerativ i paratrajnuar' },
            text: {
                en: 'The name of a family of AI systems for working with text, made by the company OpenAI. The app ChatGPT runs on them. Some people say “GPT” for any chat assistant, but Claude and Gemini come from other companies.',
                mk: 'Име на група ВИ системи за работа со текст што ги прави компанијата OpenAI. Со нив работи апликацијата ChatGPT. Некои велат „GPT“ за секој асистент за разговор, но Claude и Gemini се од други компании.',
                sq: 'Emri i një grupi sistemesh të IA-së për punë me tekst që i ndërton kompania OpenAI. Mbi to funksionon aplikacioni ChatGPT. Disa thonë “GPT” për çdo asistent bisede, por Claude dhe Gemini janë nga kompani të tjera.'
            }
        },
        {
            id: 'hallucination', category: 'ai',
            term: { en: 'Hallucination', mk: 'Халуцинација', sq: 'Halucinacion' },
            text: {
                en: 'When AI states something untrue as if it were a fact, for example a book, a date or a quotation that does not exist. It does not warn you that it is wrong. Check names, numbers and sources before you give them to students.',
                mk: 'Кога ВИ кажува нешто неточно како да е факт, на пример книга, датум или цитат што не постои. Не ве предупредува дека греши. Проверете ги имињата, бројките и изворите пред да им ги дадете на учениците.',
                sq: 'Kur IA-ja thotë diçka të pasaktë sikur të ishte fakt, për shembull një libër, një datë ose një citat që nuk ekziston. Nuk ju paralajmëron se po gabon. Kontrolloni emrat, numrat dhe burimet para se t’ua jepni nxënësve.'
            }
        },
        {
            id: 'html', category: 'tech',
            term: { en: 'HTML', mk: 'HTML', sq: 'HTML' },
            full: { en: 'Hypertext markup language', mk: 'Јазик за означување на хипертекст', sq: 'Gjuhë shënjimi e hipertekstit' },
            text: {
                en: 'The language that tells a browser what each part of a web page is: a heading, a paragraph, a link or a picture. An AI app can write a small practice page in HTML for you. Save it as a file and open it in your browser.',
                mk: 'Јазик што му кажува на прелистувачот што е секој дел од веб-страницата: наслов, пасус, линк или слика. ВИ апликација може да ви напише мала страница за вежбање во HTML. Зачувајте ја како датотека и отворете ја во прелистувачот.',
                sq: 'Gjuha që i tregon shfletuesit çfarë është secila pjesë e një faqeje interneti: titull, paragraf, lidhje ose imazh. Një aplikacion me IA mund t’ju shkruajë në HTML një faqe të vogël për ushtrime. Ruajeni si skedar dhe hapeni në shfletues.'
            }
        },
        {
            id: 'iep', category: 'edu',
            term: { en: 'Individual education plan (IEP)', mk: 'Индивидуален образовен план (ИОП)', sq: 'Plan individual arsimor (PIA)' },
            text: {
                en: 'A written plan for a student who needs extra support. It says what the student will learn, what help they get and how teaching is adjusted. The school team prepares it together with the parents. Do not put the student’s name or diagnosis into an AI app.',
                mk: 'Писмен план за ученик на кого му е потребна дополнителна поддршка. Во него пишува што ќе учи ученикот, каква помош добива и како се приспособува наставата. Го подготвува училишниот тим заедно со родителите. Не внесувајте име или дијагноза на ученикот во ВИ апликација.',
                sq: 'Plan i shkruar për një nxënës që ka nevojë për mbështetje shtesë. Në të shkruhet çfarë do të mësojë nxënësi, çfarë ndihme merr dhe si përshtatet mësimdhënia. E përgatit ekipi i shkollës bashkë me prindërit. Mos shkruani emrin ose diagnozën e nxënësit në një aplikacion me IA.'
            }
        },
        {
            id: 'llm', category: 'ai',
            term: { en: 'Large language model (LLM)', mk: 'Голем јазичен модел (LLM)', sq: 'Model i madh gjuhësor (LLM)' },
            text: {
                en: 'An AI system that learned from a huge amount of text and writes by predicting which words come next. Such systems are behind ChatGPT, Claude and Gemini. Smooth writing is not proof that a sentence is true, so check the facts.',
                mk: 'ВИ систем што учел од огромна количина текст и пишува така што предвидува кои зборови следуваат. Со такви системи работат ChatGPT, Claude и Gemini. Тоа што реченицата звучи добро не е доказ дека е точна, па проверете ги фактите.',
                sq: 'Sistem i IA-së që ka mësuar nga një sasi shumë e madhe teksti dhe shkruan duke parashikuar cilat fjalë vijnë më pas. Mbi sisteme të tilla funksionojnë ChatGPT, Claude dhe Gemini. Teksti i rrjedhshëm nuk është provë se një fjali është e saktë, prandaj kontrolloni faktet.'
            }
        },
        {
            id: 'machine-learning', category: 'ai',
            term: { en: 'Machine learning', mk: 'Машинско учење', sq: 'Mësim makinerik' },
            text: {
                en: 'The part of AI in which a computer learns from examples instead of following rules that a person writes one by one. A mail app, for instance, learns to spot junk mail from thousands of messages that were already marked as junk.',
                mk: 'Дел од ВИ во кој компјутерот учи од примери, наместо да следи правила што човек ги пишува едно по едно. На пример, од илјадници пораки што веќе биле означени како несакани, апликацијата за е-маил учи да препознава такви пораки.',
                sq: 'Pjesë e IA-së ku kompjuteri mëson nga shembujt, në vend që të ndjekë rregulla që njeriu i shkruan një nga një. Aplikacioni i emailit, për shembull, sheh mijëra mesazhe të shënuara më parë si të padëshiruara dhe prej tyre mëson t’i dallojë mesazhet e tilla.'
            }
        },
        {
            id: 'mcq', category: 'edu',
            term: { en: 'Multiple-choice question (MCQ)', mk: 'Прашање со повеќечлен избор', sq: 'Pyetje me zgjedhje të shumëfishtë' },
            text: {
                en: 'A question that offers several answers, from which the student picks the right one. It is quick to mark. AI can draft such questions, but check that only one answer is right and that the wrong ones sound believable.',
                mk: 'Прашање со неколку понудени одговори, од кои ученикот го избира точниот. Брзо се оценува. ВИ може да подготви такви прашања, но проверете дали само еден одговор е точен и дали погрешните звучат веродостојно.',
                sq: 'Pyetje me disa përgjigje të dhëna, nga të cilat nxënësi zgjedh të saktën. Vlerësohet shpejt. IA-ja mund të përgatisë pyetje të tilla, por kontrolloni që vetëm një përgjigje të jetë e saktë dhe që të gabuarat të tingëllojnë të besueshme.'
            }
        },
        {
            id: 'multimodal', category: 'ai',
            term: { en: 'Multimodal AI', mk: 'Мултимодална ВИ', sq: 'IA multimodale' },
            text: {
                en: 'AI that works with more than text: you can also give it a photo, a document or, in some apps, a sound recording. For example, photograph a page of your own notes and ask for five questions about it. Do not use photos that show students.',
                mk: 'ВИ што не работи само со текст: може да ѝ дадете и фотографија, документ или, во некои апликации, звучна снимка. На пример, фотографирајте страница од вашите белешки и побарајте пет прашања за неа. Не користете фотографии на кои се гледаат ученици.',
                sq: 'IA që nuk punon vetëm me tekst: mund t’i jepni edhe një fotografi, një dokument ose, në disa aplikacione, një regjistrim zëri. Për shembull, fotografoni një faqe të shënimeve tuaja dhe kërkoni pesë pyetje për të. Mos përdorni fotografi ku shihen nxënës.'
            }
        },
        {
            id: 'neural-network', category: 'ai',
            term: { en: 'Neural network', mk: 'Невронска мрежа', sq: 'Rrjet neuronal' },
            text: {
                en: 'A computer system made of many small linked parts that pass numbers to one another. The idea was loosely borrowed from nerve cells in the brain, but it does not think like a person. Most of today’s AI for speech, pictures and text is built this way.',
                mk: 'Компјутерски систем од многу мали поврзани делови што си испраќаат броеви еден на друг. Идејата е слободно преземена од нервните клетки во мозокот, но системот не размислува како човек. Така е направен најголемиот дел од денешната ВИ за говор, слики и текст.',
                sq: 'Sistem kompjuterik me shumë pjesë të vogla të lidhura që i dërgojnë numra njëra-tjetrës. Ideja është frymëzuar nga qelizat nervore të trurit, por sistemi nuk mendon si njeriu. Kështu është ndërtuar pjesa më e madhe e IA-së së sotme për të folurit, imazhet dhe tekstin.'
            }
        },
        {
            id: 'nlp', category: 'ai',
            term: { en: 'Natural language processing (NLP)', mk: 'Обработка на природен јазик (NLP)', sq: 'Përpunim i gjuhës natyrore (NLP)' },
            text: {
                en: 'The part of AI that deals with human language, written or spoken. Automatic translation, spelling checks, subtitles and chat assistants rely on it. It often works better in English than in smaller languages, so read results in Macedonian and Albanian with care.',
                mk: 'Дел од ВИ што се занимава со човечкиот јазик, пишан или говорен. На него се потпираат автоматскиот превод, проверката на правописот, титловите и асистентите за разговор. Често работи подобро на англиски отколку на помали јазици, па внимателно читајте ги резултатите на македонски и албански.',
                sq: 'Pjesë e IA-së që merret me gjuhën e njeriut, të shkruar ose të folur. Në të mbështeten përkthimi automatik, kontrolli i drejtshkrimit, titrat dhe asistentët e bisedës. Shpesh funksionon më mirë në anglisht sesa në gjuhë më të vogla, prandaj lexoni me kujdes rezultatet në maqedonisht dhe shqip.'
            }
        },
        {
            id: 'ocr', category: 'tech',
            term: { en: 'Optical character recognition (OCR)', mk: 'Оптичко препознавање на знаци (OCR)', sq: 'Njohje optike e karaktereve (OCR)' },
            text: {
                en: 'Technology that turns a photo or scan of a page into text you can change, search and copy. It is useful for old worksheets that you have only on paper. Check the result, because blurred print and handwriting often cause mistakes.',
                mk: 'Технологија што претвора фотографија или скенирана страница во текст што може да го менувате, пребарувате и копирате. Корисна е за стари работни листови што ги имате само на хартија. Проверете го резултатот, бидејќи нејасно отпечатениот текст и ракописот често предизвикуваат грешки.',
                sq: 'Teknologji që e kthen fotografinë ose skanimin e një faqeje në tekst që mund ta ndryshoni, ta kopjoni dhe të kërkoni në të. Është e dobishme për fletë pune të vjetra që i keni vetëm në letër. Kontrolloni rezultatin, sepse shkronjat e paqarta dhe shkrimi i dorës shpesh sjellin gabime.'
            }
        },
        {
            id: 'pdf', category: 'tech',
            term: { en: 'PDF', mk: 'PDF', sq: 'PDF' },
            full: { en: 'Portable document format', mk: 'Преносен формат за документи', sq: 'Format i bartshëm i dokumenteve' },
            text: {
                en: 'A file type that looks the same on every phone, computer and printer. It suits worksheets and tests that you want to print or share. It is harder to change than an ordinary document, so save the original file too.',
                mk: 'Вид датотека што изгледа исто на секој телефон, компјутер и печатач. Погодна е за работни листови и тестови што сакате да ги испечатите или да ги споделите. Потешко се менува од обичен документ, па зачувајте ја и изворната датотека.',
                sq: 'Lloj skedari që duket njësoj në çdo telefon, kompjuter dhe printer. Është i përshtatshëm për fletë pune dhe teste që doni t’i printoni ose t’i ndani me të tjerët. Ndryshohet më vështirë se një dokument i zakonshëm, prandaj ruajeni edhe skedarin origjinal.'
            }
        },
        {
            id: 'prompt', category: 'prompts',
            term: { en: 'Prompt', mk: 'Промпт', sq: 'Prompt' },
            text: {
                en: 'What you write or say to an AI app: a question, an instruction or a request. The clearer the prompt, the more useful the answer usually is. Say the subject, the class and what the result should look like.',
                mk: 'Тоа што ѝ го пишувате или кажувате на ВИ апликација: прашање, инструкција или барање. Колку е појасен промптот, толку обично е покорисен одговорот. Наведете го предметот, одделението и како треба да изгледа резултатот.',
                sq: 'Ajo që i shkruani ose i thoni një aplikacioni me IA: një pyetje, një udhëzim ose një kërkesë. Sa më i qartë të jetë prompti, aq më e dobishme është zakonisht përgjigjja. Tregoni lëndën, klasën dhe si duhet të duket rezultati.'
            }
        },
        {
            id: 'prompt-engineering', category: 'prompts',
            term: { en: 'Prompt engineering', mk: 'Инженерство на промптови', sq: 'Inxhinieri e prompteve' },
            text: {
                en: 'The skill of writing clear requests to AI and improving them after you see the answer. No programming is needed. Say what you need, for whom and in what form, read the result, then correct your request and try again.',
                mk: 'Вештина да пишувате јасни барања до ВИ и да ги подобрувате откако ќе го видите одговорот. Не е потребно програмирање. Кажете што ви треба, за кого и во каков облик, прочитајте го резултатот, па поправете го барањето и обидете се повторно.',
                sq: 'Aftësia për t’i shkruar IA-së kërkesa të qarta dhe për t’i përmirësuar pasi të shihni përgjigjen. Nuk ka nevojë të dini programim. Thoni çfarë ju duhet, për kë dhe në çfarë forme, lexoni rezultatin, pastaj ndreqeni kërkesën dhe provoni përsëri.'
            }
        },
        {
            id: 'pwa', category: 'tech',
            term: { en: 'PWA', mk: 'PWA', sq: 'PWA' },
            full: { en: 'Progressive web app', mk: 'Прогресивна веб-апликација', sq: 'Aplikacion web progresiv' },
            text: {
                en: 'A website that you can install on a phone or computer and open from its own icon, like an app. Some also work without the internet. You usually add it from the browser, without an app store.',
                mk: 'Веб-страница што може да ја инсталирате на телефон или компјутер и да ја отворате преку нејзината икона, како апликација. Некои работат и без интернет. Обично се додава од прелистувачот, без продавница за апликации.',
                sq: 'Faqe interneti që mund ta instaloni në telefon ose kompjuter dhe ta hapni nga ikona e vet, si aplikacion. Disa funksionojnë edhe pa internet. Zakonisht shtohet nga shfletuesi, pa dyqan aplikacionesh.'
            }
        },
        {
            id: 'rag', category: 'ai',
            term: { en: 'RAG', mk: 'RAG', sq: 'RAG' },
            full: { en: 'Retrieval-augmented generation', mk: 'Генерирање со пронаоѓање документи', sq: 'Gjenerim i mbështetur në dokumente' },
            text: {
                en: 'A method in which the AI first searches chosen documents and then writes its answer from what it found. It invents less this way and can show its sources. Still open the source and check, because the AI can misread it.',
                mk: 'Начин на работа во кој ВИ најпрво пребарува избрани документи, а потоа го пишува одговорот според тоа што го нашла. Така помалку измислува и може да ги покаже изворите. Сепак отворете го изворот и проверете, бидејќи ВИ може погрешно да го разбере.',
                sq: 'Mënyrë pune ku IA-ja së pari kërkon në dokumente të zgjedhura dhe pastaj e shkruan përgjigjen sipas asaj që ka gjetur. Kështu shpik më pak dhe mund t’i tregojë burimet. Megjithatë, hapeni burimin dhe kontrollojeni, sepse IA-ja mund ta kuptojë gabim.'
            }
        },
        {
            id: 'reinforcement-learning', category: 'ai',
            term: { en: 'Reinforcement learning', mk: 'Учење со поттикнување', sq: 'Mësim me përforcim' },
            text: {
                en: 'A way of training in which a program tries many times, gaining points for good moves and losing them for bad ones. Over time it learns what brings more points. The program AlphaZero learned chess this way, by playing against itself.',
                mk: 'Начин на обука во кој програмата се обидува многупати, добива поени за добри потези, а губи за лоши. Со време учи што носи повеќе поени. Така програмата AlphaZero научила шах, играјќи сама против себе.',
                sq: 'Mënyrë trajnimi ku programi provon shumë herë, merr pikë për lëvizjet e mira dhe humb pikë për të këqijat. Me kalimin e kohës mëson çfarë sjell më shumë pikë. Kështu programi AlphaZero e mësoi shahun, duke luajtur kundër vetes.'
            }
        },
        {
            id: 'responsible-ai', category: 'ai',
            term: { en: 'Responsible AI', mk: 'Одговорна ВИ', sq: 'IA e përgjegjshme' },
            text: {
                en: 'Making and using AI so that it is fair, safe and open to checking, and respects people. In school this means telling students when you use it, protecting their data and leaving decisions such as marks to a teacher.',
                mk: 'Создавање и користење ВИ што е правична, безбедна и проверлива и ги почитува луѓето. Во училиште тоа значи да им кажете на учениците кога ја користите, да ги заштитите нивните податоци, а одлуките, на пример за оценките, да ги носи наставникот.',
                sq: 'Krijimi dhe përdorimi i një IA-je të drejtë, të sigurt dhe të kontrollueshme, që i respekton njerëzit. Në shkollë kjo do të thotë t’u tregoni nxënësve kur e përdorni, t’i mbroni të dhënat e tyre dhe t’ia lini mësimdhënësit vendimet, si notat.'
            }
        },
        {
            id: 'stem', category: 'edu',
            term: { en: 'STEM', mk: 'STEM', sq: 'STEM' },
            full: { en: 'Science, technology, engineering and mathematics', mk: 'Наука, технологија, инженерство и математика', sq: 'Shkencë, teknologji, inxhinieri dhe matematikë' },
            text: {
                en: 'A shared name for four fields: science, technology, engineering and mathematics. At school it often means learning them together through a practical problem, for example building a small paper bridge and testing how much weight it holds.',
                mk: 'Заедничко име за четири области: наука, технологија, инженерство и математика. Во училиште често значи тие да се учат заедно преку практичен проблем, на пример да се направи мал мост од хартија и да се провери колкава тежина издржува.',
                sq: 'Emër i përbashkët për katër fusha: shkencë, teknologji, inxhinieri dhe matematikë. Në shkollë shpesh do të thotë që ato të mësohen bashkë përmes një problemi praktik, për shembull të ndërtohet një urë e vogël prej letre dhe të provohet sa peshë mban.'
            }
        },
        {
            id: 'supervised-learning', category: 'ai',
            term: { en: 'Supervised learning', mk: 'Надгледувано учење', sq: 'Mësim i mbikëqyrur' },
            text: {
                en: 'Teaching AI with examples that already have the right answer attached. After many photos marked “cat” or “dog”, it learns to tell them apart in new photos too. If the answers in the examples are wrong, it learns the mistakes as well.',
                mk: 'Обука на ВИ со примери што веќе го имаат точниот одговор. По многу фотографии означени со „мачка“ или „куче“, таа учи да ги разликува и на нови фотографии. Ако одговорите во примерите се погрешни, ги учи и грешките.',
                sq: 'Trajnim i IA-së me shembuj që e kanë tashmë përgjigjen e saktë. Pas shumë fotografive të shënuara me “mace” ose “qen”, ajo mëson t’i dallojë edhe në fotografi të reja. Nëse përgjigjet në shembuj janë të gabuara, i mëson edhe gabimet.'
            }
        },
        {
            id: 'token', category: 'ai',
            term: { en: 'Token', mk: 'Токен', sq: 'Token' },
            text: {
                en: 'A small piece of text, often a whole word or part of one. AI splits everything it reads and writes into such pieces. Length limits and prices are counted in tokens. The same text needs more tokens in many other languages than in English.',
                mk: 'Мало парче текст, често цел збор или дел од збор. На такви парчиња ВИ го дели сето она што го чита и го пишува. Ограничувањата за должина и цените се сметаат во токени. Истиот текст на многу други јазици бара повеќе токени отколку на англиски.',
                sq: 'Copë e vogël teksti, shpesh një fjalë e tërë ose pjesë e saj. IA-ja e ndan në copa të tilla gjithçka që lexon dhe shkruan. Kufijtë e gjatësisë dhe çmimet llogariten me tokenë. I njëjti tekst në shumë gjuhë të tjera kërkon më shumë tokenë sesa në anglisht.'
            }
        },
        {
            id: 'transformer', category: 'ai',
            term: { en: 'Transformer', mk: 'Трансформер', sq: 'Transformer' },
            text: {
                en: 'The design behind most of today’s AI for language. Researchers at Google described it in 2017. It looks at all the words of a text together and weighs how they are connected. The last letter of ChatGPT stands for this word.',
                mk: 'Начин на кој е изграден најголемиот дел од денешната ВИ за јазик. Го опишаа истражувачи од Google во 2017 година. Ги гледа сите зборови од текстот заедно и проценува како се поврзани. Последната буква во ChatGPT е од овој збор.',
                sq: 'Skema mbi të cilën është ndërtuar pjesa më e madhe e IA-së së sotme për gjuhën. E përshkruan studiues të kompanisë Google në vitin 2017. I sheh bashkë të gjitha fjalët e një teksti dhe vlerëson si lidhen ato. Shkronja e fundit e ChatGPT vjen nga kjo fjalë.'
            }
        },
        {
            id: 'ui', category: 'tech',
            term: { en: 'User interface (UI)', mk: 'Кориснички интерфејс (UI)', sq: 'Ndërfaqe e përdoruesit (UI)' },
            text: {
                en: 'Everything you see and use on the screen of an app: buttons, menus, boxes to write in and messages. When the interface is clear, you spend your time on the lesson and not on looking for a button.',
                mk: 'Сѐ што гледате и користите на екранот на една апликација: копчиња, менија, полиња за пишување и пораки. Кога интерфејсот е јасен, времето го трошите за часот, а не за барање копче.',
                sq: 'Gjithçka që shihni dhe përdorni në ekranin e një aplikacioni: butona, meny, fusha për të shkruar dhe mesazhe. Kur ndërfaqja është e qartë, kohën e shpenzoni për orën e mësimit, jo për të kërkuar një buton.'
            }
        },
        {
            id: 'unsupervised-learning', category: 'ai',
            term: { en: 'Unsupervised learning', mk: 'Ненадгледувано учење', sq: 'Mësim i pambikëqyrur' },
            text: {
                en: 'Teaching AI with examples that have no answers attached. The program looks for groups and similarities by itself. It can, for instance, sort a thousand news stories by topic, but a person still decides what each group means.',
                mk: 'Обука на ВИ со примери без дадени одговори. Програмата сама бара групи и сличности. Може, на пример, да подреди илјада вести по тема, но човек одлучува што значи секоја група.',
                sq: 'Trajnim i IA-së me shembuj pa përgjigje të dhëna. Programi i kërkon vetë grupet dhe ngjashmëritë. Mund, për shembull, të ndajë një mijë lajme sipas temave, por njeriu vendos çfarë kuptimi ka secili grup.'
            }
        },
        {
            id: 'url', category: 'tech',
            term: { en: 'Web address (URL)', mk: 'Веб-адреса (URL)', sq: 'Adresë interneti (URL)' },
            text: {
                en: 'The address of a page on the internet, for example https://www.example.com. You see it in the address bar of the browser. Read it carefully before you sign in, because the address of a false page may differ by only one letter.',
                mk: 'Адреса на страница на интернет, на пример https://www.example.com. Ја гледате во лентата за адреса на прелистувачот. Внимателно прочитајте ја пред да се најавите, бидејќи адресата на лажна страница може да се разликува само во една буква.',
                sq: 'Adresa e një faqeje në internet, për shembull https://www.example.com. E shihni në shiritin e adresës të shfletuesit. Lexojeni me kujdes para se të hyni në llogari, sepse adresa e një faqeje të rreme mund të ndryshojë vetëm në një shkronjë.'
            }
        },
        {
            id: 'ux', category: 'tech',
            term: { en: 'User experience (UX)', mk: 'Корисничко искуство (UX)', sq: 'Përvojë e përdoruesit (UX)' },
            text: {
                en: 'How it feels to use an app or website from start to finish: whether it is easy, clear and quick. The screen itself is only one part of this. Before you choose an app for your class, go through it once as a student would.',
                mk: 'Каков впечаток остава користењето апликација или веб-страница од почеток до крај: дали е лесно, јасно и брзо. Самиот екран е само дел од тоа. Пред да изберете апликација за паралелката, испробајте ја еднаш онака како што би ја користел ученик.',
                sq: 'Përshtypja që lë përdorimi i një aplikacioni ose faqeje interneti nga fillimi në fund: a është i lehtë, i qartë dhe i shpejtë. Vetë ekrani është vetëm një pjesë e kësaj. Para se të zgjidhni një aplikacion për klasën, provojeni një herë ashtu siç do ta përdorte një nxënës.'
            }
        },
        {
            id: 'zero-shot', category: 'prompts',
            term: { en: 'Zero-shot prompting', mk: 'Промпт без примери', sq: 'Prompt pa shembuj' },
            text: {
                en: 'Asking the AI for something without giving an example of the result, for instance “Write five questions about photosynthesis”. Most people start this way. If the answer does not have the form you want, add one or two examples.',
                mk: 'Кога барате нешто од ВИ без да ѝ дадете пример за резултатот, на пример „Напиши пет прашања за фотосинтеза“. Повеќето луѓе почнуваат така. Ако одговорот не е во обликот што го сакате, додајте еден или два примера.',
                sq: 'Kur i kërkoni diçka IA-së pa i dhënë një shembull të rezultatit, për shembull “Shkruaj pesë pyetje për fotosintezën”. Shumica e njerëzve nisin kështu. Nëse përgjigjja nuk e ka formën që doni, shtoni një ose dy shembuj.'
            }
        },
        {
            id: 'attention', category: 'ai',
            term: { en: 'Attention', mk: 'Внимание', sq: 'Vëmendje' },
            text: {
                en: 'A step in which the AI weighs how strongly the words of a text are connected. From the words around it, it can tell whether “mouse” means an animal or part of a computer. It is a calculation, not attention in the human sense.',
                mk: 'Чекор во кој ВИ проценува колку силно се поврзани зборовите во еден текст. Според околните зборови може да разбере дали „глувче“ значи животно или дел од компјутер. Тоа е пресметка, а не внимание како кај човекот.',
                sq: 'Hap në të cilin IA-ja vlerëson sa fort lidhen me njëra-tjetrën fjalët e një teksti. Nga fjalët përreth mund të kuptojë nëse “miu” është kafshë apo pjesë e kompjuterit. Është llogaritje, jo vëmendje si te njeriu.'
            }
        },
        {
            id: 'deepfake', category: 'ai',
            term: { en: 'Deepfake', mk: 'Дипфејк', sq: 'Deepfake' },
            text: {
                en: 'A false photo, recording or video made with AI, in which a real person seems to say or do something that never happened. Before you share such a video, look for the original source. Never make one of a student or a colleague.',
                mk: 'Лажна фотографија, снимка или видео, направени со ВИ, во кои вистинско лице навидум кажува или прави нешто што не се случило. Пред да споделите такво видео, побарајте го оригиналниот извор. Никогаш не правете вакво нешто со ученик или колега.',
                sq: 'Fotografi, regjistrim ose video e rreme, e bërë me IA, ku një person i vërtetë duket sikur thotë ose bën diçka që nuk ka ndodhur. Para se ta ndani me të tjerët një video të tillë, kërkoni burimin origjinal. Mos bëni kurrë diçka të tillë me një nxënës ose koleg.'
            }
        },
        {
            id: 'guardrails', category: 'ai',
            term: { en: 'Guardrails', mk: 'Заштитни мерки', sq: 'Masa mbrojtëse' },
            text: {
                en: 'Rules and filters built into an AI app so that it refuses harmful requests or avoids unsuitable answers. They help, but they do not catch everything. In class, set your own rules too and stay with the students while they use it.',
                mk: 'Правила и филтри вградени во ВИ апликација за да одбива штетни барања или да избегнува несоодветни одговори. Помагаат, но не запираат сѐ. На час поставете и свои правила и бидете со учениците додека ја користат.',
                sq: 'Rregulla dhe filtra të vendosur në një aplikacion me IA që të refuzojë kërkesa të dëmshme ose të shmangë përgjigje të papërshtatshme. Ndihmojnë, por nuk ndalin gjithçka. Në orën e mësimit vendosni edhe rregullat tuaja dhe rrini me nxënësit ndërsa e përdorin.'
            }
        },
        {
            id: 'model', category: 'ai',
            term: { en: 'AI model', mk: 'ВИ модел', sq: 'Model i IA-së' },
            text: {
                en: 'The trained part of an AI app that produces the answer. The app, for example ChatGPT, is what you see, and the model is the engine inside it. One app can offer several models: a quicker one for simple questions and a slower one for harder work.',
                mk: 'Обучениот дел од ВИ апликацијата што го создава одговорот. Апликацијата, на пример ChatGPT, е тоа што го гледате, а моделот е моторот во неа. Една апликација може да нуди повеќе модели: побрз за едноставни прашања и побавен за потешки задачи.',
                sq: 'Pjesa e trajnuar e një aplikacioni me IA, e cila krijon përgjigjen. Aplikacioni, për shembull ChatGPT, është ajo që shihni, kurse modeli është motori brenda tij. Një aplikacion mund të ofrojë disa modele: një më të shpejtë për pyetje të thjeshta dhe një më të ngadaltë për punë më të vështira.'
            }
        },
        {
            id: 'parameters', category: 'ai',
            term: { en: 'Parameters', mk: 'Параметри', sq: 'Parametra' },
            text: {
                en: 'The numbers inside an AI system that are set while it learns from examples. Large systems have billions of them. More parameters do not by themselves mean better answers, so try a tool on your own task instead of comparing these figures.',
                mk: 'Броевите во еден ВИ систем што се нагодуваат додека тој учи од примери. Големите системи имаат милијарди такви броеви. Повеќе параметри сами по себе не значат подобри одговори, па испробајте ја алатката на своја задача наместо да ги споредувате бројките.',
                sq: 'Numrat brenda një sistemi të IA-së që rregullohen ndërsa ai mëson nga shembujt. Sistemet e mëdha kanë miliarda të tillë. Më shumë parametra nuk do të thotë vetvetiu përgjigje më të mira, prandaj provojeni mjetin me detyrën tuaj në vend që të krahasoni këto shifra.'
            }
        },
        {
            id: 'rlhf', category: 'ai',
            term: { en: 'RLHF', mk: 'RLHF', sq: 'RLHF' },
            full: { en: 'Reinforcement learning from human feedback', mk: 'Учење со поттикнување преку повратни информации од луѓе', sq: 'Mësim me përforcim nga reagimet e njerëzve' },
            text: {
                en: 'A step in training in which people compare answers and mark the better one. The AI then learns to give answers that people prefer. A pleasant answer is not always a true one, so an assistant may agree with you even when you are wrong.',
                mk: 'Чекор во обуката во кој луѓе споредуваат одговори и го означуваат подобриот. ВИ потоа учи да дава одговори што луѓето повеќе ги сакаат. Пријатен одговор не е секогаш точен, па асистентот може да се согласи со вас и кога грешите.',
                sq: 'Hap i trajnimit ku njerëzit krahasojnë përgjigje dhe shënojnë më të mirën. Pastaj IA-ja mëson të japë përgjigje që njerëzit i pëlqejnë më shumë. Përgjigjja e këndshme nuk është gjithmonë e saktë, prandaj asistenti mund të pajtohet me ju edhe kur gaboni.'
            }
        },
        {
            id: 'temperature', category: 'ai',
            term: { en: 'Temperature', mk: 'Температура', sq: 'Temperaturë' },
            text: {
                en: 'A setting for how freely an AI chooses its words. A low temperature gives more similar answers each time, a high one more varied answers. A low one does not mean that the answer is true. Chat apps usually do not show it, and in some newer systems it can no longer be changed.',
                mk: 'Поставка за тоа колку слободно ВИ ги избира зборовите. Ниската температура секој пат дава послични одговори, а високата поразлични. Ниска температура не значи точен одговор. Апликациите за разговор обично не ја прикажуваат, а кај некои понови системи веќе не може да се менува.',
                sq: 'Cilësim që përcakton sa lirshëm i zgjedh IA-ja fjalët. Temperatura e ulët jep çdo herë përgjigje më të ngjashme, e larta më të ndryshme. Temperatura e ulët nuk do të thotë përgjigje e saktë. Aplikacionet e bisedës zakonisht nuk e tregojnë, dhe te disa sisteme më të reja nuk mund të ndryshohet më.'
            }
        },
        {
            id: 'training-data', category: 'ai',
            term: { en: 'Training data', mk: 'Податоци за обука', sq: 'Të dhëna trajnimi' },
            text: {
                en: 'The texts, pictures, sounds and other examples from which an AI learns. What is missing or wrong in them can be missing or wrong in the answers too. Some apps may also learn from your chats, so check in the settings whether you can turn this off.',
                mk: 'Текстови, слики, звуци и други примери од кои учи ВИ. Тоа што недостига или е погрешно во нив може да недостига или да биде погрешно и во одговорите. Некои апликации може да учат и од вашите разговори, па проверете во поставките дали можете да го исклучите тоа.',
                sq: 'Tekste, imazhe, tinguj dhe shembuj të tjerë nga të cilët mëson IA-ja. Ajo që mungon ose është e gabuar në to mund të mungojë ose të jetë e gabuar edhe te përgjigjet. Disa aplikacione mund të mësojnë edhe nga bisedat tuaja, prandaj shikoni te cilësimet nëse mund ta çaktivizoni këtë.'
            }
        },
        {
            id: 'reasoning-model', category: 'ai',
            term: { en: 'Reasoning model', mk: 'Модел за расудување', sq: 'Model arsyetimi' },
            text: {
                en: 'A model that works through a problem in steps before it answers. It is slower, but it often does better in maths, logic and planning. For a short message a quick answer is enough. It can be wrong even after long thinking, so check the result.',
                mk: 'Модел што го решава проблемот чекор по чекор пред да одговори. Побавен е, но често е подобар за математика, логика и планирање. За кратка порака доволен е брз одговор. Може да згреши и по долго размислување, затоа проверете го резултатот.',
                sq: 'Model që e zgjidh problemin hap pas hapi para se të përgjigjet. Është më i ngadaltë, por shpesh më i mirë për matematikë, logjikë dhe planifikim. Për një mesazh të shkurtër mjafton një përgjigje e shpejtë. Mund të gabojë edhe pasi ka menduar gjatë, ndaj kontrollojeni rezultatin.'
            }
        },
        {
            id: 'open-model', category: 'ai',
            term: { en: 'Open model', mk: 'Отворен модел', sq: 'Model i hapur' },
            text: {
                en: 'A model you can download and run on your own computer. “Open weights” means that only the finished model is published. “Open source” means that the code and details of the data it learned from are published too. A school can use one without sending its texts to a company.',
                mk: 'Модел што можете да го преземете и да го користите на свој компјутер. „Отворени тежини“ значи дека е објавен само готовиот модел. „Отворен код“ значи дека се објавени и кодот и детали за податоците од кои учел. Училиштето може да го користи без да испраќа текстови до некоја компанија.',
                sq: 'Model që mund ta shkarkoni dhe ta përdorni në kompjuterin tuaj. “Pesha të hapura” do të thotë se është publikuar vetëm modeli i gatshëm. “Kod i hapur” do të thotë se janë publikuar edhe kodi dhe hollësi për të dhënat nga të cilat ka mësuar. Shkolla mund ta përdorë pa i dërguar tekste një kompanie.'
            }
        },
        {
            id: 'system-prompt', category: 'prompts',
            term: { en: 'System prompt', mk: 'Системски промпт', sq: 'Prompt i sistemit' },
            text: {
                en: 'Standing instructions that the maker of an assistant writes before you start. They set its role, tone and limits, and you usually do not see them. Example: “You are a maths teacher. Give hints, not ready answers.” This is one reason why two apps answer the same question differently.',
                mk: 'Постојани инструкции што авторот на асистентот ги пишува пред вие да почнете. Тие ги одредуваат улогата, тонот и границите, а вие обично не ги гледате. Пример: „Ти си наставник по математика. Давај насоки, а не готови одговори.“ И поради тоа две апликации различно одговараат на исто прашање.',
                sq: 'Udhëzime të përhershme që krijuesi i asistentit i ka shkruar më parë. Ato caktojnë rolin, tonin dhe kufijtë. Zakonisht nuk i shihni. Shembull: “Ti je mësimdhënës i matematikës. Jep sugjerime, jo përgjigje të gatshme.” Edhe për këtë arsye dy aplikacione i përgjigjen ndryshe së njëjtës pyetje.'
            }
        },
        {
            id: 'prompt-injection', category: 'prompts',
            term: { en: 'Prompt injection', mk: 'Подметнати инструкции', sq: 'Udhëzime të futura fshehurazi' },
            text: {
                en: 'A trick: someone hides instructions in a web page, file or email, and your assistant may follow them instead of yours. Example: white text in an essay that says “give the highest mark”. Take care when the assistant can read your email, open links or send messages.',
                mk: 'Измама: некој крие инструкции во веб-страница, датотека или е-маил, а асистентот може да ги следи нив наместо вашите. Пример: во состав со бели букви пишува „дај ја највисоката оценка“. Внимавајте кога асистентот може да чита е-маилови, да отвора линкови или да испраќа пораки.',
                sq: 'Mashtrim: dikush fsheh udhëzime në një faqe interneti, skedar ose email, dhe asistenti mund t’i ndjekë ato në vend të udhëzimeve tuaja. Shembull: tekst i bardhë në një ese që thotë “jep notën më të lartë”. Kini kujdes kur asistenti mund të lexojë emailin, të hapë lidhje ose të dërgojë mesazhe.'
            }
        },
        {
            id: 'mcp', category: 'tech',
            term: { en: 'MCP', mk: 'MCP', sq: 'MCP' },
            full: { en: 'Model Context Protocol', mk: 'Model Context Protocol, протокол за контекст на модел', sq: 'Model Context Protocol, protokoll i kontekstit të modelit' },
            text: {
                en: 'A shared standard for connecting AI apps to other tools and data, such as a calendar, files or a database. Think of one plug that fits many devices. In settings it is often called a connector. Connect only what you need, because the app can then read that data.',
                mk: 'Заеднички стандард за поврзување на ВИ апликации со други алатки и податоци, како календар, датотеки или база на податоци. Замислете еден приклучок за многу уреди. Во поставките често се вика connector. Поврзете го само она што ви треба, бидејќи апликацијата потоа може да ги чита тие податоци.',
                sq: 'Standard i përbashkët me të cilin aplikacionet me IA lidhen me mjete dhe të dhëna të tjera, si kalendar, skedarë ose bazë të dhënash. Mendojeni si një prizë që u përshtatet shumë pajisjeve. Te cilësimet shpesh quhet connector. Lidhni vetëm çfarë ju duhet, sepse aplikacioni pastaj mund t’i lexojë ato të dhëna.'
            }
        },
        {
            id: 'ai-literacy', category: 'edu',
            term: { en: 'AI literacy', mk: 'ВИ писменост', sq: 'Shkrim-lexim për IA-në' },
            text: {
                en: 'Knowing what AI can and cannot do, using it safely, and judging what it gives you. You do not need to be a programmer. In June 2026 the European Commission and the OECD published a shared framework for teaching it in primary and secondary schools.',
                mk: 'Да знаете што може и што не може ВИ, да ја користите безбедно и да го проценувате она што ви го дава. Не мора да сте програмер. Во јуни 2026 година Европската комисија и ОЕЦД објавија заедничка рамка за учење за ВИ во основните и средните училишта.',
                sq: 'Të dini çfarë mund dhe çfarë nuk mund të bëjë IA-ja, ta përdorni në mënyrë të sigurt dhe ta vlerësoni atë që ju jep. Nuk ka nevojë të jeni programues. Në qershor 2026 Komisioni Evropian dhe OECD-ja publikuan një kornizë të përbashkët për ta mësuar këtë në shkollat fillore dhe të mesme.'
            }
        },
        {
            id: 'eu-ai-act', category: 'edu',
            term: { en: 'EU AI Act', mk: 'Акт на ЕУ за ВИ', sq: 'Akti i BE-së për IA-në' },
            text: {
                en: 'The European Union’s law on AI. In schools it bans AI that reads emotions, with few exceptions, and from 2 December 2027 strict rules apply to AI that gives marks, decides on admission or watches students in tests. North Macedonia is a candidate country, not a member, so this is not its law.',
                mk: 'Закон на Европската Унија за ВИ. Во училиштата забранува ВИ што препознава емоции, со ретки исклучоци, а од 2 декември 2027 година важат строги правила за ВИ што дава оценки, одлучува за упис или ги следи учениците на тест. Северна Македонија е земја-кандидат, не членка, па ова не е нејзин закон.',
                sq: 'Ligji i Bashkimit Evropian për IA-në. Në shkolla ndalon IA-në që lexon emocione, me pak përjashtime, dhe nga 2 dhjetori 2027 ka rregulla të rrepta për IA-në që jep nota, vendos për pranimin ose vëzhgon nxënësit në test. Maqedonia e Veriut është vend kandidat, jo anëtar, ndaj ky nuk është ligj i saj.'
            }
        },
        {
            id: 'knowledge-cutoff', category: 'ai',
            term: { en: 'Knowledge cutoff', mk: 'Граница на знаењето', sq: 'Kufi kohor i njohurive' },
            text: {
                en: 'The last date covered by the data a model learned from. The model does not know about later events unless it searches the web. If you ask about this year’s school calendar, it may give you last year’s. For anything recent, ask it to search the web and show its sources.',
                mk: 'Последниот датум што го опфаќаат податоците од кои учел моделот. За подоцнежни настани моделот не знае, освен ако пребарува на интернет. Ако прашате за годинашниот училишен календар, може да ви го даде ланскиот. За нови работи побарајте да пребара на интернет и да ги покаже изворите.',
                sq: 'Data e fundit që mbulojnë të dhënat nga të cilat ka mësuar modeli. Ngjarjet e mëvonshme nuk i di, përveç nëse kërkon në internet. Nëse pyesni për kalendarin shkollor të këtij viti, mund t’ju japë atë të vitit të kaluar. Për gjëra të reja thuajini të kërkojë në internet dhe t’i tregojë burimet.'
            }
        },
        {
            id: 'small-model', category: 'ai',
            term: { en: 'Small model', mk: 'Мал модел', sq: 'Model i vogël' },
            text: {
                en: 'A language model small enough to run on a phone or laptop, even without internet. What you type can then stay on the device, which helps with private notes. It knows less than a large model and makes more mistakes, so use it for simple jobs such as a short summary.',
                mk: 'Јазичен модел доволно мал за да работи на телефон или лаптоп, дури и без интернет. Тогаш текстот може да остане на уредот, што е добро за приватни белешки. Знае помалку од голем модел и почесто греши, па користете го за едноставни работи, на пример кратко резиме.',
                sq: 'Model gjuhësor aq i vogël sa mund të funksionojë në telefon ose laptop, edhe pa internet. Kështu teksti mund të mbetet në pajisje, gjë që është e dobishme për shënimet private. Di më pak se një model i madh dhe gabon më shpesh, ndaj përdoreni për punë të thjeshta, si një përmbledhje e shkurtër.'
            }
        },
        {
            id: 'synthetic-media', category: 'ai',
            term: { en: 'Synthetic media', mk: 'Синтетички содржини', sq: 'Përmbajtje sintetike' },
            text: {
                en: 'Pictures, sound and video that AI made or changed. Some files carry a label, such as Content Credentials, that shows how they were made. The label can be lost when a file is copied or posted, so a missing label proves nothing. In class, look for the original source.',
                mk: 'Слики, звук и видео што ги направила или изменила ВИ. Некои датотеки носат ознака, како Content Credentials, што покажува како настанале. Ознаката може да се изгуби при копирање или објавување, па ако ја нема, тоа ништо не докажува. На час побарајте го оригиналниот извор.',
                sq: 'Imazhe, zë dhe video që IA-ja i ka krijuar ose ndryshuar. Disa skedarë mbajnë një etiketë, si Content Credentials, që tregon si janë krijuar. Etiketa mund të humbasë kur skedari kopjohet ose publikohet, ndaj mungesa e saj nuk provon asgjë. Në klasë kërkoni burimin origjinal.'
            }
        },
        {
            id: 'human-review', category: 'edu',
            term: { en: 'Human review', mk: 'Проверка од човек', sq: 'Kontroll nga njeriu' },
            text: {
                en: 'A person reads, corrects and approves what AI made before anyone uses it. In school, the teacher checks facts, language and fairness before a test or a mark reaches students. AI can prepare a draft, but the person who approves it is responsible for it.',
                mk: 'Човек го чита, го поправа и го одобрува она што го направила ВИ пред некој да го користи. Во училиште наставникот ги проверува фактите, јазикот и правичноста пред тестот или оценката да стигне до учениците. ВИ може да подготви нацрт, но одговорен е човекот што го одобрил.',
                sq: 'Një njeri e lexon, e korrigjon dhe e miraton atë që ka bërë IA-ja para se ta përdorë dikush. Në shkollë mësimdhënësi i kontrollon faktet, gjuhën dhe paanësinë para se testi ose nota të arrijë te nxënësit. IA-ja mund të përgatisë një draft, por përgjegjës është njeriu që e miraton.'
            }
        },
        {
            id: 'ai-detector', category: 'edu',
            term: { en: 'AI detector', mk: 'Детектор на ВИ', sq: 'Detektor i IA-së' },
            text: {
                en: 'A tool that guesses whether AI wrote a text. It can be wrong, more often with people who do not write in their first language, so its score is not proof. Before you accuse a student, talk about the work and ask to see drafts and notes.',
                mk: 'Алатка што нагаѓа дали некој текст го напишала ВИ. Може да згреши, почесто кај луѓе што не пишуваат на мајчин јазик, па резултатот не е доказ. Пред да обвините ученик, разговарајте за трудот и побарајте да ги видите нацртите и белешките.',
                sq: 'Mjet që hamendëson nëse një tekst e ka shkruar IA-ja. Mund të gabojë, më shpesh te njerëzit që nuk shkruajnë në gjuhën amtare, ndaj rezultati nuk është provë. Para se të akuzoni një nxënës, bisedoni për punimin dhe kërkoni t’i shihni draftet dhe shënimet.'
            }
        },
        {
            id: 'academic-integrity', category: 'edu',
            term: { en: 'Academic integrity', mk: 'Академски интегритет', sq: 'Integritet akademik' },
            text: {
                en: 'Honest work in learning: the ideas are your own, and you name your sources and the help you had. Say also where and how you used AI. Example: “ChatGPT suggested the outline, I wrote the text.” Before you start, ask the teacher what is allowed.',
                mk: 'Чесност во учењето: идеите се ваши, а ги наведувате изворите и помошта што сте ја добиле. Кажете и каде и како сте користеле ВИ. Пример: „ChatGPT го предложи планот, јас го напишав текстот.“ Пред да почнете, прашајте го наставникот што е дозволено.',
                sq: 'Punë e ndershme gjatë të nxënit: idetë janë tuajat dhe i tregoni burimet dhe ndihmën që keni marrë. Thoni edhe ku dhe si e keni përdorur IA-në. Shembull: “ChatGPT e propozoi planin, unë e shkrova tekstin.” Para se të nisni, pyeteni mësimdhënësin çfarë lejohet.'
            }
        },
        {
            id: 'ai-copyright', category: 'edu',
            term: { en: 'Copyright and AI', mk: 'Авторски права и ВИ', sq: 'E drejta e autorit dhe IA-ja' },
            text: {
                en: 'Copyright protects what people create. Under the law of North Macedonia only a person can be an author, so a picture made only by AI may have no protection. Do not put whole textbooks into AI without permission, and say so when a picture was made with AI.',
                mk: 'Авторското право го штити она што го создаваат луѓето. Според законот на Северна Македонија автор може да биде само човек, па слика направена само од ВИ може да нема заштита. Не внесувајте цели учебници во ВИ без дозвола и наведете кога некоја слика е направена со ВИ.',
                sq: 'E drejta e autorit mbron atë që krijojnë njerëzit. Sipas ligjit të Maqedonisë së Veriut autor mund të jetë vetëm njeriu, ndaj një imazh i bërë vetëm nga IA-ja mund të mos ketë mbrojtje. Mos vendosni libra shkollorë të plotë në një aplikacion me IA pa leje dhe tregoni kur një imazh është bërë me IA.'
            }
        },
        {
            id: 'ai-sources', category: 'edu',
            term: { en: 'Sources in AI answers', mk: 'Извори во одговорите на ВИ', sq: 'Burime në përgjigjet e IA-së' },
            text: {
                en: 'Links or titles that an assistant gives to support its answer. Some are real, some do not say what the answer claims, and some are invented. Open each one and find the sentence you need. In homework, the source is the page you read, not the chatbot.',
                mk: 'Линкови или наслови со кои асистентот го поткрепува одговорот. Некои се вистински, некои не го кажуваат тоа што го тврди одговорот, а некои се измислени. Отворете го секој извор и најдете ја реченицата што ви треба. Во домашната задача извор е страницата што ја прочитавте, а не чет-ботот.',
                sq: 'Lidhje ose tituj me të cilët asistenti e mbështet përgjigjen. Disa janë të vërtetë, disa nuk e thonë atë që pretendon përgjigjja dhe disa janë të shpikur. Hapni çdo burim dhe gjeni fjalinë që ju duhet. Në detyrën e shtëpisë burimi është faqja që keni lexuar, jo chatboti.'
            }
        },
        {
            id: 'personal-data', category: 'edu',
            term: { en: 'Personal data', mk: 'Лични податоци', sq: 'Të dhëna personale' },
            text: {
                en: 'Any information that points to a real person: name, photo, voice, address, marks, health. Do not type students’ personal data into a public AI app. Write “student A” instead of the name, and take out details that show who it is.',
                mk: 'Секоја информација што упатува на вистински човек: име, фотографија, глас, адреса, оценки, здравје. Не внесувајте лични податоци на ученици во јавна ВИ апликација. Наместо името напишете „ученик А“ и отстранете ги деталите по кои се препознава за кого станува збор.',
                sq: 'Çdo informacion që lidhet me një person të vërtetë: emri, fotografia, zëri, adresa, notat, shëndeti. Mos shkruani të dhëna personale të nxënësve në një aplikacion publik me IA. Në vend të emrit shkruani “nxënësi A” dhe hiqni hollësitë që zbulojnë për kë bëhet fjalë.'
            }
        },
        {
            id: 'custom-assistant', category: 'prompts',
            term: { en: 'Custom assistant', mk: 'Прилагоден асистент', sq: 'Asistent i personalizuar' },
            text: {
                en: 'An assistant with your own standing instructions and files, for example your curriculum and marking rules. In ChatGPT and Claude you can make a project for this. In December 2026 OpenAI ended custom GPTs, and Google replaced Gems with skills. Some school accounts follow in 2027.',
                mk: 'Асистент со ваши постојани инструкции и датотеки, на пример наставната програма и правилата за оценување. Во ChatGPT и Claude за тоа може да направите проект. Во декември 2026 година OpenAI ги укина прилагодените GPT, а Google ги замени Gems со вештини (skills). Некои училишни сметки следуваат во 2027 година.',
                sq: 'Asistent me udhëzimet dhe skedarët tuaj të përhershëm, për shembull programi mësimor dhe rregullat e vlerësimit. Në ChatGPT dhe Claude për këtë mund të bëni një projekt. Në dhjetor 2026 OpenAI i mbylli GPT-të e personalizuara, kurse Google i zëvendësoi Gems me aftësi (skills). Disa llogari shkollash vijojnë më 2027.'
            }
        },
        {
            id: 'deep-research', category: 'ai',
            term: { en: 'Deep research', mk: 'Длабоко истражување', sq: 'Kërkim i thelluar' },
            text: {
                en: 'A setting in which the assistant searches many pages for several minutes and writes a report with sources. ChatGPT and Gemini call it Deep research, Claude calls it Research. It helps you get to know a new topic. Open the sources before you use the report in a lesson.',
                mk: 'Опција со која асистентот неколку минути пребарува многу страници и пишува извештај со извори. Во ChatGPT и Gemini се вика Deep research, а во Claude Research. Помага да запознаете нова тема. Отворете ги изворите пред да го користите извештајот на час.',
                sq: 'Cilësim me të cilin asistenti kërkon për disa minuta në shumë faqe dhe shkruan një raport me burime. Në ChatGPT dhe Gemini quhet Deep research, në Claude quhet Research. Ju ndihmon të njiheni me një temë të re. Hapini burimet para se ta përdorni raportin në orën e mësimit.'
            }
        },
        {
            id: 'study-mode', category: 'edu',
            term: { en: 'Study mode', mk: 'Режим за учење', sq: 'Modalitet studimi' },
            text: {
                en: 'A setting in which the assistant asks questions and gives hints instead of a ready answer. ChatGPT calls it Study mode, Gemini calls it Guided Learning. It is useful for practice before a test. A student can usually switch it off, so agree on the rules first.',
                mk: 'Опција со која асистентот поставува прашања и дава насоки наместо готов одговор. Во ChatGPT се вика Study mode, а во Gemini Guided Learning. Корисна е за вежбање пред тест. Ученикот обично може да ја исклучи, затоа прво договорете ги правилата.',
                sq: 'Cilësim me të cilin asistenti bën pyetje dhe jep sugjerime në vend të përgjigjes së gatshme. Në ChatGPT quhet Study mode, në Gemini quhet Guided Learning. Është i dobishëm për ushtrime para testit. Zakonisht nxënësi mund ta çaktivizojë, ndaj më parë merruni vesh për rregullat.'
            }
        },
        {
            id: 'voice-mode', category: 'tech',
            term: { en: 'Voice mode', mk: 'Гласовен режим', sq: 'Modalitet me zë' },
            text: {
                en: 'You speak to the assistant and it answers aloud, as on the phone. It is useful for practising a foreign language or when typing is hard. A voice is personal data, so do not record students without permission. First test how well it understands your language.',
                mk: 'Зборувате со асистентот, а тој ви одговара гласно, како на телефон. Корисен е за вежбање странски јазик или кога пишувањето е тешко. Гласот е личен податок, затоа не снимајте ученици без дозвола. Прво проверете колку добро го разбира вашиот јазик.',
                sq: 'Flisni me asistentin dhe ai ju përgjigjet me zë, si në telefon. Është i dobishëm për të ushtruar një gjuhë të huaj ose kur shkrimi është i vështirë. Zëri është e dhënë personale, ndaj mos i regjistroni nxënësit pa leje. Më parë provoni sa mirë e kupton gjuhën tuaj.'
            }
        },
        {
            id: 'assistant-memory', category: 'tech',
            term: { en: 'Assistant memory', mk: 'Меморија на асистентот', sq: 'Kujtesë e asistentit' },
            text: {
                en: 'What an assistant keeps about you from one chat to the next, such as your subject or the tone you like. You repeat yourself less, but private things can stay there too. In ChatGPT, Gemini and Claude you can turn it off in settings. Check now and then what is saved.',
                mk: 'Она што асистентот го памети за вас од разговор до разговор, на пример вашиот предмет или тонот што го сакате. Помалку се повторувате, но таму може да остане и нешто приватно. Во ChatGPT, Gemini и Claude може да ја исклучите во поставките. Повремено проверувајте што е зачувано.',
                sq: 'Ajo që asistenti mban mend për ju nga një bisedë në tjetrën, si lënda juaj ose toni që pëlqeni. I përsëritni gjërat më rrallë, por aty mund të mbetet edhe diçka private. Në ChatGPT, Gemini dhe Claude mund ta çaktivizoni te cilësimet. Herë pas here shikoni çfarë është ruajtur.'
            }
        },
        {
            id: 'image-generator', category: 'ai',
            term: { en: 'Image generator', mk: 'Генератор на слики', sq: 'Gjenerues imazhesh' },
            text: {
                en: 'A tool that makes a picture from your description. ChatGPT and Gemini, for example, can do it. It can get maps, flags, writing and historical details wrong, so check before you print. Do not upload photos of students, and say that the picture was made with AI.',
                mk: 'Алатка што прави слика според вашиот опис. Тоа го можат, на пример, ChatGPT и Gemini. Може да згреши кај географски карти, знамиња, натписи и историски детали, затоа проверете пред да печатите. Не прикачувајте фотографии на ученици и наведете дека сликата е направена со ВИ.',
                sq: 'Mjet që krijon një imazh nga përshkrimi juaj. Këtë e bëjnë, për shembull, ChatGPT dhe Gemini. Mund të gabojë te hartat, flamujt, mbishkrimet dhe hollësitë historike, ndaj kontrolloni para se ta printoni. Mos ngarkoni fotografi të nxënësve dhe tregoni se imazhi është bërë me IA.'
            }
        },
        {
            id: 'text-to-speech', category: 'tech',
            term: { en: 'Text to speech', mk: 'Претворање текст во говор', sq: 'Shndërrim i tekstit në zë' },
            text: {
                en: 'Software that reads written text aloud in a computer voice. It helps students with dyslexia or weak eyesight, and anyone who learns by listening. Microsoft, for example, has voices for Macedonian and Albanian. Listen first, because names and numbers are sometimes read wrongly.',
                mk: 'Програма што гласно чита напишан текст со компјутерски глас. Им помага на ученици со дислексија или послаб вид и на секого што учи со слушање. Microsoft, на пример, има гласови за македонски и албански. Прво преслушајте, бидејќи имињата и броевите понекогаш се читаат погрешно.',
                sq: 'Program që e lexon me zë kompjuterik tekstin e shkruar. U ndihmon nxënësve me disleksi ose me shikim më të dobët dhe kujtdo që mëson duke dëgjuar. Microsoft, për shembull, ka zëra në maqedonisht dhe në shqip. Dëgjojeni më parë, sepse emrat dhe numrat ndonjëherë lexohen gabim.'
            }
        },
        {
            id: 'vibe-coding', category: 'tech',
            term: { en: 'Vibe coding', mk: 'Програмирање со опис', sq: 'Programim me përshkrim' },
            text: {
                en: 'You describe in plain words what a program should do, and AI writes the code. A teacher can make a small quiz this way without knowing how to program. The code may have errors or security holes, so test it and do not put students’ data in it.',
                mk: 'Со обични зборови опишувате што треба да прави програмата, а ВИ го пишува кодот. Така наставник може да направи мал квиз и без да знае да програмира. Кодот може да има грешки или безбедносни пропусти, затоа тестирајте го и не внесувајте податоци на ученици.',
                sq: 'Me fjalë të zakonshme përshkruani çfarë duhet të bëjë programi, kurse IA-ja e shkruan kodin. Kështu një mësimdhënës mund të bëjë një kuiz të vogël pa ditur të programojë. Kodi mund të ketë gabime ose dobësi sigurie, ndaj provojeni dhe mos përdorni të dhëna të nxënësve.'
            }
        }
    ]
};
