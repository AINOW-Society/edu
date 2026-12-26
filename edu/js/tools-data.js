const TOOLS_DATA = {
    checked: '2026-12',
    categories: [
        { id: 'text', name: { en: 'Text and content', mk: 'Текст и содржина', sq: 'Tekst dhe përmbajtje' } },
        { id: 'research', name: { en: 'Research', mk: 'Истражување', sq: 'Hulumtim' } },
        { id: 'planning', name: { en: 'Lesson planning', mk: 'Планирање на настава', sq: 'Planifikimi i mësimit' } },
        { id: 'assessment', name: { en: 'Assessment and quizzes', mk: 'Оценување и квизови', sq: 'Vlerësim dhe kuize' } },
        { id: 'presentation', name: { en: 'Presentations', mk: 'Презентации', sq: 'Prezantime' } },
        { id: 'visual', name: { en: 'Images and design', mk: 'Слики и дизајн', sq: 'Imazhe dhe dizajn' } },
        { id: 'multimedia', name: { en: 'Multimedia', mk: 'Мултимедија', sq: 'Multimedia' } },
        { id: 'math', name: { en: 'Mathematics', mk: 'Математика', sq: 'Matematikë' } },
        { id: 'students', name: { en: 'For students', mk: 'За ученици', sq: 'Për nxënësit' } }
    ],
    tools: [
        {
            id: 'gpt', name: 'ChatGPT', url: 'https://chatgpt.com', category: 'text', price: 'freemium',
            text: {
                en: 'Answers questions, explains topics and drafts lesson plans, tasks and other texts. Check its answers, because it can be wrong.',
                mk: 'Одговара на прашања, објаснува теми и составува планови за час, задачи и други текстови. Проверете ги одговорите, затоа што може да згреши.',
                sq: 'U përgjigjet pyetjeve, shpjegon tema dhe harton plane për orë mësimi, detyra dhe tekste të tjera. Kontrolloni përgjigjet, sepse mund të gabojë.'
            }
        },
        {
            id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com', category: 'text', price: 'freemium',
            text: {
                en: 'Google’s AI assistant. Explains topics, drafts texts and makes images. Works in Macedonian and Albanian. It can also use your Google files.',
                mk: 'ВИ асистент на Google. Објаснува теми, составува текстови и прави слики. Работи на македонски и албански. Може да користи и ваши датотеки на Google.',
                sq: 'Asistent me IA i Google. Shpjegon tema, harton tekste dhe krijon imazhe. Funksionon në maqedonisht dhe shqip. Mund t’i përdorë skedarët tuaj në Google.'
            }
        },
        {
            id: 'copilot', name: 'Microsoft Copilot', url: 'https://copilot.com', category: 'text', price: 'freemium',
            text: {
                en: 'Microsoft’s AI assistant. Answers questions, drafts texts and makes images. A school with Microsoft 365 can turn it on for teachers and students.',
                mk: 'ВИ асистент на Microsoft. Одговара на прашања, составува текстови и прави слики. Училиште со Microsoft 365 може да го вклучи за наставници и ученици.',
                sq: 'Asistent me IA i Microsoft. Jep përgjigje, harton tekste dhe krijon imazhe. Shkolla me Microsoft 365 mund ta aktivizojë për mësimdhënësit dhe nxënësit.'
            }
        },
        {
            id: 'claude', name: 'Claude', url: 'https://claude.ai', category: 'text', price: 'freemium',
            text: {
                en: 'Reads long documents, explains them in simple words and helps with writing. Only for people aged 18 or over.',
                mk: 'Чита долги документи, ги објаснува со едноставни зборови и помага при пишување. Само за лица со наполнети 18 години.',
                sq: 'Lexon dokumente të gjata, i shpjegon me fjalë të thjeshta dhe ju ndihmon të shkruani. Vetëm për persona që kanë mbushur 18 vjeç.'
            }
        },
        {
            id: 'notebooklm', name: 'Gemini Notebook', url: 'https://notebook.google.com', category: 'research', price: 'freemium',
            text: {
                en: 'Answers questions from the documents you add, and makes summaries, quizzes and flashcards from them. Formerly called NotebookLM.',
                mk: 'Одговара на прашања според документите што ќе ги додадете и од нив прави резимеа, квизови и картички за учење. Порано се викаше NotebookLM.',
                sq: 'U përgjigjet pyetjeve sipas dokumenteve që shtoni dhe krijon prej tyre përmbledhje, kuize dhe kartela mësimore. Më parë quhej NotebookLM.'
            }
        },
        {
            id: 'gtranslate', name: 'Google Translate', url: 'https://translate.google.com', category: 'text', price: 'free',
            text: {
                en: 'Translates text, speech, documents and text in photos, also between Macedonian and Albanian. Check important translations.',
                mk: 'Преведува текст, говор, документи и текст на фотографии, и од македонски на албански и обратно. Проверете ги важните преводи.',
                sq: 'Përkthen tekst, fjalë të folura, dokumente dhe tekst nga fotografitë, edhe mes maqedonishtes dhe shqipes. Kontrolloni përkthimet e rëndësishme.'
            }
        },
        {
            id: 'canva', name: 'Canva', url: 'https://www.canva.com', category: 'visual', price: 'freemium',
            text: {
                en: 'Design app for posters, worksheets, images and presentations. Its AI can make a first version from your description.',
                mk: 'Апликација за дизајн на постери, работни листови, слики и презентации. ВИ може да направи прва верзија според вашиот опис.',
                sq: 'Aplikacion për dizajnimin e posterave, fletëve të punës, imazheve dhe prezantimeve. IA-ja mund të krijojë një version të parë nga përshkrimi juaj.'
            }
        },
        {
            id: 'perp', name: 'Perplexity', url: 'https://www.perplexity.ai', category: 'research', price: 'freemium',
            text: {
                en: 'AI search that gives short answers with links to the sources. Open the links and check. From 1 January 2027 its terms allow only adults, 18 or over.',
                mk: 'ВИ пребарувач што дава кратки одговори со линкови до изворите. Отворете ги линковите и проверете. Од 1 јануари 2027 условите дозволуваат само полнолетни корисници.',
                sq: 'Motor kërkimi me IA që jep përgjigje të shkurtra me lidhje te burimet. Hapni lidhjet dhe kontrolloni. Nga 1 janari 2027 kushtet lejojnë vetëm moshën 18 vjeç e lart.'
            }
        },
        {
            id: 'ms', name: 'MagicSchool', url: 'https://www.magicschool.ai', category: 'planning', price: 'freemium',
            text: {
                en: 'Tools for teachers: lesson plans, quizzes, worksheets and comments on student work. Check every result before you use it.',
                mk: 'Алатки за наставници: планови за час, квизови, работни листови и коментари за ученички трудови. Проверете го секој резултат пред употреба.',
                sq: 'Mjete për mësimdhënësit: plane për orë mësimi, kuize, fletë pune dhe komente për punimet e nxënësve. Kontrolloni çdo rezultat para përdorimit.'
            }
        },
        {
            id: 'quiz', name: 'Wayground', url: 'https://wayground.com', category: 'assessment', price: 'freemium',
            text: {
                en: 'Formerly Quizizz. AI writes quizzes, worksheets and flashcards, also in Macedonian and Albanian. Check the answers before the lesson.',
                mk: 'Порано Quizizz. ВИ пишува квизови, работни листови и картички за учење, и на македонски и на албански. Проверете ги одговорите пред часот.',
                sq: 'Më parë quhej Quizizz. Me IA bën kuize, fletë pune dhe kartela mësimore, edhe në maqedonisht dhe shqip. Kontrolloni përgjigjet para orës së mësimit.'
            }
        },
        {
            id: 'kahoot', name: 'Kahoot!', url: 'https://kahoot.com', category: 'assessment', price: 'freemium',
            text: {
                en: 'Live quizzes that students play together on phones or computers. Most of its AI tools for making quizzes need a paid plan.',
                mk: 'Квизови што учениците ги играат заедно во живо, на телефон или компјутер. За повеќето ВИ алатки за правење квизови треба платен план.',
                sq: 'Kuize që nxënësit i luajnë së bashku drejtpërdrejt, në telefon ose kompjuter. Shumica e mjeteve me IA për krijimin e kuizeve kërkon plan me pagesë.'
            }
        },
        {
            id: 'amma', name: 'Gamma', url: 'https://gamma.app', category: 'presentation', price: 'freemium',
            text: {
                en: 'Makes a presentation, document or simple website from a short description or your own text. You can then edit the result yourself.',
                mk: 'Прави презентација, документ или едноставна веб-страница според краток опис или од ваш текст. Потоа можете сами да го уредите резултатот.',
                sq: 'Krijon një prezantim, dokument ose faqe të thjeshtë interneti nga një përshkrim i shkurtër ose nga teksti juaj. Pastaj mund ta redaktoni vetë.'
            }
        },
        {
            id: 'duck', name: 'Duck.ai', url: 'https://duck.ai', category: 'text', price: 'freemium',
            text: {
                en: 'Chat with several AI models without registration. The chats are not used to train them. Under 18 only with a parent or guardian.',
                mk: 'Разговор со повеќе ВИ модели без регистрација. Разговорите не се користат за нивна обука. Под 18 години само со родител или старател.',
                sq: 'Bisedoni me disa modele të IA-së pa regjistrim. Bisedat nuk përdoren për trajnimin e modeleve. Nën 18 vjeç vetëm me prind ose kujdestar ligjor.'
            }
        },
        {
            id: 'grammarly', name: 'Grammarly', url: 'https://www.grammarly.com', category: 'text', price: 'freemium',
            text: {
                en: 'Checks spelling and grammar and suggests clearer sentences in English and some other languages. It does not check Macedonian or Albanian.',
                mk: 'Проверува правопис и граматика и предлага појасни реченици на англиски и некои други јазици. Не проверува ни македонски ни албански текст.',
                sq: 'Kontrollon drejtshkrimin dhe gramatikën dhe propozon fjali më të qarta në anglisht e disa gjuhë të tjera. Nuk kontrollon as maqedonishten, as shqipen.'
            }
        },
        {
            id: 'quillbot', name: 'Quillbot', url: 'https://quillbot.com', category: 'text', price: 'freemium',
            text: {
                en: 'Rewrites your sentences in other words, checks grammar and makes summaries. Its lists of languages have no Macedonian or Albanian.',
                mk: 'Ги пишува вашите реченици со други зборови, проверува граматика и прави резимеа. На списоците со јазици нема ни македонски ни албански.',
                sq: 'I rishkruan fjalitë tuaja me fjalë të tjera, kontrollon gramatikën dhe bën përmbledhje. Listat e gjuhëve nuk përfshijnë as maqedonishten, as shqipen.'
            }
        },
        {
            id: 'notion', name: 'Notion AI', url: 'https://www.notion.com/product/ai', category: 'text', price: 'paid',
            text: {
                en: 'AI in Notion, an app for notes and documents. It writes drafts, makes summaries and finds information in your notes.',
                mk: 'ВИ во Notion, апликација за белешки и документи. Пишува нацрти, прави резимеа и наоѓа информации во вашите белешки.',
                sq: 'IA në Notion, një aplikacion për shënime dhe dokumente. Shkruan drafte, bën përmbledhje dhe gjen informacione në shënimet tuaja.'
            }
        },
        {
            id: 'otter', name: 'Otter.ai', url: 'https://otter.ai', category: 'text', price: 'freemium',
            text: {
                en: 'Turns speech into text, in English and some other languages. Ask everyone for permission before you record a lesson or meeting.',
                mk: 'Го претвора говорот во текст, на англиски и некои други јазици. Побарајте дозвола од сите пред да снимате час или состанок.',
                sq: 'E kthen të folurit në tekst, në anglisht dhe në disa gjuhë të tjera. Kërkoni leje nga të gjithë para se të regjistroni një orë mësimi ose takim.'
            }
        },
        {
            id: 'speechify', name: 'Speechify', url: 'https://speechify.com', category: 'text', price: 'freemium',
            text: {
                en: 'Reads documents, web pages and photographed text aloud. It helps when reading is hard. Check that it has a voice for your language.',
                mk: 'Гласно чита документи, веб-страници и фотографиран текст. Помага кога читањето е тешко. Проверете дали има глас за вашиот јазик.',
                sq: 'Lexon me zë dokumente, faqe interneti dhe tekst të fotografuar. Ndihmon kur leximi është i vështirë. Kontrolloni nëse ka zë për gjuhën tuaj.'
            }
        },
        {
            id: 'readwise', name: 'Readwise Reader', url: 'https://readwise.io/read', category: 'text', price: 'paid',
            text: {
                en: 'Keeps articles, books and documents in one place for reading and highlighting. AI explains terms and answers questions about the text.',
                mk: 'Чува статии, книги и документи на едно место за читање и означување. ВИ објаснува поими и одговара на прашања за текстот.',
                sq: 'Mban artikuj, libra dhe dokumente në një vend për lexim dhe nënvizim. IA-ja shpjegon terma dhe u përgjigjet pyetjeve për tekstin.'
            }
        },
        {
            id: 'taskade', name: 'Taskade', url: 'https://www.taskade.com', category: 'text', price: 'freemium',
            text: {
                en: 'Keeps tasks and documents in one place, and AI can build a small app from your description. Only for people aged 18 or over.',
                mk: 'Чува задачи и документи на едно место, а ВИ може да направи мала апликација според вашиот опис. Само за лица со наполнети 18 години.',
                sq: 'Mban detyra dhe dokumente në një vend, dhe IA-ja mund të bëjë një aplikacion të vogël nga përshkrimi juaj. Vetëm për persona që kanë mbushur 18 vjeç.'
            }
        },
        {
            id: 'deepl', name: 'DeepL', url: 'https://www.deepl.com/translator', category: 'text', price: 'freemium',
            text: {
                en: 'Translates text and documents, also into Macedonian and Albanian. Do not enter students’ personal data.',
                mk: 'Преведува текст и документи, и на македонски и на албански. Не внесувајте лични податоци на ученици.',
                sq: 'Përkthen tekst dhe dokumente, edhe në maqedonisht dhe në shqip. Mos shkruani të dhëna personale të nxënësve.'
            }
        },
        {
            id: 'vibe', name: 'Mistral Vibe', url: 'https://chat.mistral.ai', category: 'text', price: 'freemium',
            text: {
                en: 'An assistant from the French company Mistral that answers questions, helps with writing and searches the web. Check its answers.',
                mk: 'Асистент на француската компанија Mistral што одговара на прашања, помага при пишување и пребарува на интернет. Проверете ги одговорите.',
                sq: 'Asistent i kompanisë franceze Mistral që u përgjigjet pyetjeve, ju ndihmon të shkruani dhe kërkon në internet. Kontrolloni përgjigjet.'
            }
        },
        {
            id: 'elicit', name: 'Elicit', url: 'https://elicit.com', category: 'research', price: 'freemium',
            text: {
                en: 'Finds scientific papers, sums them up and puts the main findings in a table. Check the findings in the papers themselves.',
                mk: 'Наоѓа научни трудови, ги резимира и ги става главните наоди во табела. Проверете ги наодите во самите трудови.',
                sq: 'Gjen punime shkencore, i përmbledh dhe i vendos gjetjet kryesore në një tabelë. Kontrolloni gjetjet në vetë punimet.'
            }
        },
        {
            id: 'consensus', name: 'Consensus', url: 'https://consensus.app', category: 'research', price: 'freemium',
            text: {
                en: 'Answers a question with findings from scientific papers and links to each paper. Open the papers and check.',
                mk: 'Одговара на прашање со наоди од научни трудови и дава линк до секој труд. Отворете ги трудовите и проверете.',
                sq: 'I përgjigjet një pyetjeje me gjetje nga punime shkencore dhe jep lidhje te secili punim. Hapni punimet dhe kontrolloni.'
            }
        },
        {
            id: 'scite', name: 'Scite', url: 'https://scite.ai', category: 'research', price: 'freemium',
            text: {
                en: 'Shows which later papers cite a scientific paper, and whether they support it or dispute it.',
                mk: 'Покажува кои подоцнежни трудови цитираат одреден научен труд и дали го поддржуваат или го оспоруваат.',
                sq: 'Tregon cilat punime të mëvonshme e citojnë një punim shkencor dhe nëse e mbështesin apo e kundërshtojnë.'
            }
        },
        {
            id: 'semantic', name: 'Semantic Scholar', url: 'https://www.semanticscholar.org', category: 'research', price: 'free',
            text: {
                en: 'Searches scientific papers from all subjects and shows a short AI summary for some of them. Works mainly in English.',
                mk: 'Пребарува научни трудови од сите области и за некои покажува кратко резиме од ВИ. Работи главно на англиски јазик.',
                sq: 'Kërkon në punime shkencore nga të gjitha fushat dhe për disa prej tyre shfaq një përmbledhje të shkurtër nga IA-ja. Funksionon kryesisht në anglisht.'
            }
        },
        {
            id: 'connected', name: 'Connected Papers', url: 'https://www.connectedpapers.com', category: 'research', price: 'freemium',
            text: {
                en: 'Start from one scientific paper and see a map of related papers. Helps you find what else to read on the same topic.',
                mk: 'Почнете од еден научен труд и видете мапа на поврзани трудови. Помага да најдете што друго да прочитате на истата тема.',
                sq: 'Nisni nga një punim shkencor dhe shihni një hartë të punimeve që lidhen me të. Ju ndihmon të gjeni çfarë tjetër të lexoni për të njëjtën temë.'
            }
        },
        {
            id: 'researchrabbit', name: 'ResearchRabbit', url: 'https://www.researchrabbit.ai', category: 'research', price: 'freemium',
            text: {
                en: 'Start from a few scientific papers and find related papers on a map. You can save them in collections and share them.',
                mk: 'Почнете од неколку научни трудови и најдете поврзани трудови на мапа. Можете да ги зачувате во збирки и да ги споделите.',
                sq: 'Nisni nga disa punime shkencore dhe gjeni në një hartë punime që lidhen me to. Mund t’i ruani në koleksione dhe t’i ndani me të tjerët.'
            }
        },
        {
            id: 'curi', name: 'Curipod', url: 'https://curipod.com', category: 'planning', price: 'freemium',
            text: {
                en: 'Prepares a lesson with slides and writing tasks. Students write on their own devices, get comments from AI and improve their text.',
                mk: 'Подготвува час со слајдови и задачи за пишување. Учениците пишуваат на свој уред, добиваат коментари од ВИ и го подобруваат текстот.',
                sq: 'Përgatit një orë mësimi me slajde dhe detyra shkrimi. Nxënësit shkruajnë në pajisjen e tyre, marrin komente nga IA-ja dhe e përmirësojnë tekstin.'
            }
        },
        {
            id: 'brisk', name: 'Brisk Teaching', url: 'https://www.briskteaching.com', category: 'planning', price: 'freemium',
            text: {
                en: 'An add-on for the Chrome and Edge browsers that prepares materials and comments on student work. Read them before you send them.',
                mk: 'Додаток за прелистувачите Chrome и Edge што подготвува материјали и коментари за ученички трудови. Прочитајте ги пред да ги испратите.',
                sq: 'Shtesë për shfletuesit Chrome dhe Edge që përgatit materiale dhe komente për punimet e nxënësve. Lexojini para se t’i dërgoni.'
            }
        },
        {
            id: 'diff', name: 'Diffit', url: 'https://web.diffit.me', category: 'planning', price: 'freemium',
            text: {
                en: 'Adapts a text or a topic to the reading level you choose and adds questions and tasks. Only teachers and school staff can open an account.',
                mk: 'Приспособува текст или тема на избраното ниво на читање и додава прашања и задачи. Можат да се регистрираат само наставници и други вработени во училиштето.',
                sq: 'Përshtat një tekst ose temë me nivelin e leximit që zgjidhni dhe shton pyetje e detyra. Llogari mund të hapin vetëm mësimdhënësit dhe stafi shkollor.'
            }
        },
        {
            id: 'eduaide', name: 'Eduaide', url: 'https://www.eduaide.ai', category: 'planning', price: 'freemium',
            text: {
                en: 'Prepares lesson plans, worksheets, games and tests from your topic or your documents. It is for teachers, not for students.',
                mk: 'Подготвува планови за час, работни листови, игри и тестови според вашата тема или вашите документи. Наменета е за наставници, не за ученици.',
                sq: 'Përgatit plane për orë mësimi, fletë pune, lojëra dhe teste nga tema ose dokumentet tuaja. Është për mësimdhënësit, jo për nxënësit.'
            }
        },
        {
            id: 'teachbetter', name: 'TeachBetter.ai', url: 'https://teachbetter.ai', category: 'planning', price: 'paid',
            text: {
                en: 'Prepares lesson plans, worksheets, quizzes and slides. It is made mainly for schools in India, so adapt the results.',
                mk: 'Подготвува планови за час, работни листови, квизови и слајдови. Направена е главно за училишта во Индија, па приспособете ги резултатите.',
                sq: 'Përgatit plane për orë mësimi, fletë pune, kuize dhe slajde. Është bërë kryesisht për shkollat në Indi, prandaj përshtatini rezultatet.'
            }
        },
        {
            id: 'lessonplans', name: 'LessonPlans.ai', url: 'https://www.lessonplans.ai', category: 'planning', price: 'paid',
            text: {
                en: 'Writes a lesson plan from your description, with activities and a step-by-step guide. Adapt the plan to your own students.',
                mk: 'Според вашиот опис пишува план за час со активности и упатство чекор по чекор. Приспособете го планот за вашите ученици.',
                sq: 'Nga përshkrimi juaj shkruan një plan për orën e mësimit, me aktivitete dhe udhëzues hap pas hapi. Përshtateni planin për nxënësit tuaj.'
            }
        },
        {
            id: 'schoolai', name: 'SchoolAI', url: 'https://schoolai.com', category: 'planning', price: 'freemium',
            text: {
                en: 'You prepare a guided AI conversation on a topic, students join with a code, and you see who needs help.',
                mk: 'Подготвувате воден разговор со ВИ на одредена тема, учениците се приклучуваат со код, а вие гледате кому му треба помош.',
                sq: 'Përgatitni një bisedë të drejtuar me IA për një temë, nxënësit hyjnë me kod dhe ju shihni kush ka nevojë për ndihmë.'
            }
        },
        {
            id: 'khan', name: 'Khanmigo', url: 'https://www.khanmigo.ai', category: 'planning', price: 'free',
            text: {
                en: 'AI helper from Khan Academy for teachers. Prepares lesson plans, quizzes and marking criteria. For students it is offered only in the USA.',
                mk: 'ВИ помошник од Khan Academy за наставници. Подготвува планови за час, квизови и критериуми за оценување. За ученици се нуди само во САД.',
                sq: 'Ndihmës me IA nga Khan Academy për mësimdhënësit. Përgatit plane për orë mësimi, kuize dhe kritere vlerësimi. Për nxënësit ofrohet vetëm në SHBA.'
            }
        },
        {
            id: 'gclassroom', name: 'Gemini in Classroom', url: 'https://classroom.google.com', category: 'planning', price: 'free',
            text: {
                en: 'AI in Google Classroom that drafts lesson plans, quizzes and marking criteria. It needs school accounts from Google.',
                mk: 'ВИ во Google Classroom што подготвува планови за час, квизови и критериуми за оценување. Потребни се училишни сметки од Google.',
                sq: 'IA në Google Classroom që përgatit plane për orë mësimi, kuize dhe kritere vlerësimi. Duhen llogari shkollore të Google.'
            }
        },
        {
            id: 'msteach', name: 'Teach in the Microsoft Copilot App', url: 'https://copilot.cloud.microsoft/teach', category: 'planning', price: 'free',
            text: {
                en: 'Drafts lesson plans, quizzes and marking criteria, and simplifies texts. The teacher needs a school account from Microsoft.',
                mk: 'Подготвува планови за час, квизови и критериуми за оценување и поедноставува текстови. Наставникот треба да има училишна сметка од Microsoft.',
                sq: 'Përgatit plane për orë mësimi, kuize dhe kritere vlerësimi, si dhe thjeshton tekste. Mësimdhënësi duhet të ketë llogari shkollore të Microsoft.'
            }
        },
        {
            id: 'formative', name: 'Formative', url: 'https://www.formative.com', category: 'assessment', price: 'freemium',
            text: {
                en: 'You see the answers live while students work and can respond at once. Its AI assistant prepares questions from a topic or a PDF.',
                mk: 'Ги гледате одговорите додека учениците работат и можете веднаш да реагирате. ВИ асистентот подготвува прашања од зададена тема или од PDF.',
                sq: 'I shihni përgjigjet ndërsa nxënësit punojnë dhe mund të reagoni menjëherë. Asistenti me IA përgatit pyetje nga një temë ose PDF.'
            }
        },
        {
            id: 'gradescope', name: 'Gradescope', url: 'https://www.gradescope.com', category: 'assessment', price: 'freemium',
            text: {
                en: 'Teachers mark scanned tests and assignments question by question, with the same criteria. Help from AI needs a licence for the whole school.',
                mk: 'Наставниците оценуваат скенирани тестови и задачи прашање по прашање, според исти критериуми. За помош од ВИ треба лиценца за целото училиште.',
                sq: 'Mësimdhënësit vlerësojnë teste dhe detyra të skanuara pyetje pas pyetjeje, me të njëjtat kritere. Ndihma e IA-së kërkon licencë për gjithë shkollën.'
            }
        },
        {
            id: 'socrative', name: 'Socrative', url: 'https://www.socrative.com', category: 'assessment', price: 'freemium',
            text: {
                en: 'Students answer quizzes on their own devices, and you see the results at once. AI can suggest questions. Check them before the lesson.',
                mk: 'Учениците решаваат квизови на својот уред, а вие веднаш ги гледате резултатите. ВИ може да предложи прашања. Проверете ги пред часот.',
                sq: 'Nxënësit zgjidhin kuize në pajisjet e tyre dhe ju shihni rezultatet menjëherë. IA-ja mund të propozojë pyetje. Kontrollojini para orës së mësimit.'
            }
        },
        {
            id: 'classpoint', name: 'ClassPoint', url: 'https://www.classpoint.io', category: 'presentation', price: 'freemium',
            text: {
                en: 'Adds quizzes and lesson activities to PowerPoint and uses AI to draft quiz questions from your slides. Works on Windows.',
                mk: 'Додава квизови и активности за час во PowerPoint и со ВИ составува прашања за квиз од вашите слајдови. Работи на Windows.',
                sq: 'Shton kuize dhe aktivitete për orën e mësimit në PowerPoint dhe me IA harton pyetje kuizi nga slajdet tuaja. Funksionon në Windows.'
            }
        },
        {
            id: 'midj', name: 'Midjourney', url: 'https://www.midjourney.com', category: 'visual', price: 'paid',
            text: {
                en: 'Makes detailed, artistic images from a description. Others can usually see them, so do not enter names or photos of students.',
                mk: 'Прави детални, уметнички слики според опис. Другите обично можат да ги видат, затоа не внесувајте имиња или фотографии на ученици.',
                sq: 'Krijon imazhe artistike e të detajuara nga një përshkrim. Të tjerët zakonisht mund t’i shohin, prandaj mos vendosni emra ose foto të nxënësve.'
            }
        },
        {
            id: 'adobe', name: 'Adobe Express', url: 'https://www.adobe.com/express/', category: 'visual', price: 'freemium',
            text: {
                en: 'Makes posters, pictures and short videos from a template or from a description you write.',
                mk: 'Прави постери, слики и кратки видеа од шаблон или според опис што ќе го напишете.',
                sq: 'Krijon postera, imazhe dhe video të shkurtra nga një shabllon ose nga një përshkrim që shkruani.'
            }
        },
        {
            id: 'suno', name: 'Suno', url: 'https://suno.com', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Makes a song with music and singing from a short description, for example about the water cycle. Listen to it before the lesson.',
                mk: 'Според краток опис прави песна со музика и пеење, на пример за кружењето на водата. Преслушајте ја пред часот.',
                sq: 'Nga një përshkrim i shkurtër krijon një këngë me muzikë dhe zë, për shembull për ciklin e ujit. Dëgjojeni para orës së mësimit.'
            }
        },
        {
            id: 'pika', name: 'Pika', url: 'https://pika.art', category: 'multimedia', price: 'paid',
            text: {
                en: 'Turns a written description or a picture into a short video. The user must be at least 18 years old.',
                mk: 'Претвора пишан опис или слика во кратко видео. Корисникот мора да има најмалку 18 години.',
                sq: 'Kthen një përshkrim të shkruar ose një imazh në një video të shkurtër. Përdoruesi duhet të jetë të paktën 18 vjeç.'
            }
        },
        {
            id: 'synthesia', name: 'Synthesia', url: 'https://www.synthesia.io', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Makes a video in which a digital presenter reads your text aloud, also in Macedonian and Albanian. Check the pronunciation.',
                mk: 'Прави видео во кое дигитален презентер гласно го чита вашиот текст, и на македонски и на албански. Проверете го изговорот.',
                sq: 'Krijon një video ku një prezantues digjital e lexon me zë tekstin tuaj, edhe në maqedonisht dhe në shqip. Kontrolloni shqiptimin.'
            }
        },
        {
            id: 'pictory', name: 'Pictory', url: 'https://pictory.ai', category: 'multimedia', price: 'paid',
            text: {
                en: 'Turns a text, a web page or your slides into a video with pictures and a voice. Its list of voices has no Macedonian or Albanian.',
                mk: 'Претвора текст, веб-страница или ваши слајдови во видео со слики и глас. На списокот со гласови нема ни македонски ни албански.',
                sq: 'Kthen një tekst, një faqe interneti ose slajdet tuaja në video me imazhe dhe zë. Lista e zërave nuk përfshin as maqedonishten, as shqipen.'
            }
        },
        {
            id: 'descript', name: 'Descript', url: 'https://www.descript.com', category: 'multimedia', price: 'freemium',
            text: {
                en: 'You edit sound and video like a text: delete a word and it leaves the recording. It does not recognise Macedonian or Albanian speech.',
                mk: 'Звукот и видеото ги уредувате како текст: избришете збор и тој исчезнува од снимката. Не препознава ни македонски ни албански говор.',
                sq: 'Zërin dhe videon i redaktoni si tekst: fshini një fjalë dhe ajo hiqet nga regjistrimi. Nuk e njeh të folurit as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'lumen5', name: 'Lumen5', url: 'https://lumen5.com', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Turns an article or a document into a short video with pictures and text on the screen. It has no Macedonian or Albanian voice.',
                mk: 'Претвора статија или документ во кратко видео со слики и текст на екранот. Нема ни македонски ни албански глас.',
                sq: 'Kthen një artikull ose një dokument në video të shkurtër me imazhe dhe tekst në ekran. Nuk ka zë as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'animoto', name: 'Animoto', url: 'https://animoto.com', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Makes a video from your photos and clips, and AI can write the text. Downloading and sharing need a paid plan.',
                mk: 'Прави видео од вашите слики и снимки, а ВИ може да го напише текстот. За преземање и споделување треба платен план.',
                sq: 'Krijon video nga fotot dhe klipet tuaja, dhe IA-ja mund ta shkruajë tekstin. Për shkarkimin e videos dhe ndarjen me të tjerët duhet plan me pagesë.'
            }
        },
        {
            id: 'clipchamp', name: 'Clipchamp', url: 'https://clipchamp.com', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Edits videos, adds subtitles and reads your text aloud. It has Macedonian and Albanian voices.',
                mk: 'Уредува видеа, додава титлови и гласно го чита вашиот текст. Има македонски и албански гласови.',
                sq: 'Redakton video, shton titra dhe e lexon me zë tekstin tuaj. Ka zëra në maqedonisht dhe në shqip.'
            }
        },
        {
            id: 'turboscribe', name: 'TurboScribe', url: 'https://turboscribe.ai', category: 'multimedia', price: 'freemium',
            text: {
                en: 'Turns a recording into text or subtitles, also in Macedonian and Albanian. Ask people before you record them.',
                mk: 'Претвора снимка во текст или титлови, и на македонски и на албански. Прашајте ги луѓето пред да ги снимате.',
                sq: 'Kthen një regjistrim në tekst ose titra, edhe në maqedonisht dhe në shqip. Pyetni njerëzit para se t’i regjistroni.'
            }
        },
        {
            id: 'photomath', name: 'Photomath', url: 'https://photomath.com', category: 'math', price: 'freemium',
            text: {
                en: 'Take a photo of a maths problem and see the solution step by step. The app is not in Macedonian or Albanian.',
                mk: 'Фотографирајте математичка задача и погледнете го решението чекор по чекор. Апликацијата не е ни на македонски ни на албански.',
                sq: 'Fotografoni një detyrë matematike dhe shihni zgjidhjen hap pas hapi. Aplikacioni nuk është as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'wolf', name: 'Wolfram Alpha', url: 'https://www.wolframalpha.com', category: 'math', price: 'freemium',
            text: {
                en: 'Calculates answers to questions in mathematics and science, with graphs and data. To see the steps you need a paid plan.',
                mk: 'Пресметува и одговара на прашања од математика и природни науки, со графици и податоци. За да ги видите чекорите, треба платен план.',
                sq: 'Llogarit përgjigje për pyetje nga matematika dhe shkencat e natyrës, me grafikë dhe të dhëna. Për të parë hapat duhet plan me pagesë.'
            }
        },
        {
            id: 'symbolab', name: 'Symbolab', url: 'https://www.symbolab.com', category: 'math', price: 'freemium',
            text: {
                en: 'Solves maths problems, from equations to integrals, and shows the basic steps. For more detailed steps you need a paid plan.',
                mk: 'Решава математички задачи, од равенки до интеграли, и ги покажува основните чекори. За подетални чекори треба платен план.',
                sq: 'Zgjidh detyra matematike, nga ekuacionet te integralet, dhe tregon hapat bazë. Për hapa më të hollësishëm duhet plan me pagesë.'
            }
        },
        {
            id: 'mathway', name: 'Mathway', url: 'https://www.mathway.com', category: 'math', price: 'freemium',
            text: {
                en: 'Gives the answer to a typed or photographed maths problem. To see all the steps you need a paid plan.',
                mk: 'Го дава резултатот на внесена или фотографирана математичка задача. За да ги видите сите чекори, треба платен план.',
                sq: 'Jep përgjigjen e një detyre matematike të shkruar ose të fotografuar. Për të parë të gjithë hapat duhet plan me pagesë.'
            }
        },
        {
            id: 'duolingo', name: 'Duolingo', url: 'https://www.duolingo.com', category: 'students', price: 'freemium',
            text: {
                en: 'Short exercises for learning a foreign language. In some courses AI explains your mistakes. The app is not in Macedonian or Albanian.',
                mk: 'Кратки вежби за учење странски јазик. Во некои курсеви ВИ ги објаснува вашите грешки. Апликацијата не е ни на македонски ни на албански.',
                sq: 'Ushtrime të shkurtra për të mësuar gjuhë të huaja. Në disa kurse IA-ja i shpjegon gabimet tuaja. Aplikacioni nuk është as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'quizlet', name: 'Quizlet', url: 'https://quizlet.com', category: 'students', price: 'freemium',
            text: {
                en: 'Flashcards and practice tests for words and facts. Making cards with AI is offered only in some countries, not in North Macedonia.',
                mk: 'Картички за учење и тестови за вежбање зборови и факти. Правењето картички со ВИ се нуди само во некои земји, не и во Северна Македонија.',
                sq: 'Kartela mësimore dhe teste për fjalë dhe fakte. Krijimi i kartelave me IA ofrohet vetëm në disa vende, por jo në Maqedoninë e Veriut.'
            }
        },
        {
            id: 'brainly', name: 'Brainly', url: 'https://brainly.com', category: 'students', price: 'freemium',
            text: {
                en: 'Students ask homework questions and get answers from AI and from other students. Check the answers, because they can be wrong.',
                mk: 'Учениците прашуваат за домашни задачи и добиваат одговори од ВИ и од други ученици. Проверете ги одговорите, затоа што може да се погрешни.',
                sq: 'Nxënësit pyesin për detyrat e shtëpisë dhe marrin përgjigje nga IA-ja dhe nga nxënës të tjerë. Kontrolloni përgjigjet, sepse mund të jenë të gabuara.'
            }
        },
        {
            id: 'readcoach', name: 'Reading Coach', url: 'https://coach.microsoft.com', category: 'students', price: 'free',
            text: {
                en: 'A student reads aloud and then practises the difficult words. The tool works in Macedonian, but not in Albanian.',
                mk: 'Ученикот гласно чита, а потоа ги вежба тешките зборови. Алатката работи на македонски, но не и на албански.',
                sq: 'Nxënësi lexon me zë dhe pastaj ushtrohet me fjalët e vështira. Mjeti funksionon në maqedonisht, por jo në shqip.'
            }
        },
        {
            id: 'immersive', name: 'Immersive Reader', url: 'https://support.microsoft.com/en-us/accessibility/word/use-immersive-reader-in-word', category: 'students', price: 'free',
            text: {
                en: 'Helps with reading in Word, OneNote and Teams: reads aloud and shows one line at a time. It does not read aloud in Albanian.',
                mk: 'Помага при читање во Word, OneNote и Teams: гласно чита и покажува ред по ред. Не чита гласно на албански.',
                sq: 'Ndihmon gjatë leximit në Word, OneNote dhe Teams: lexon me zë dhe e shfaq tekstin rresht pas rreshti. Nuk lexon me zë në shqip.'
            }
        },
        {
            id: 'teachable', name: 'Teachable Machine', url: 'https://teachablemachine.withgoogle.com', category: 'students', price: 'free',
            text: {
                en: 'Students teach the computer to recognise pictures, sounds or poses, without coding. This shows how AI learns.',
                mk: 'Учениците го учат компјутерот да препознава слики, звуци или пози, без програмирање. Така се гледа како учи ВИ.',
                sq: 'Nxënësit e mësojnë kompjuterin të njohë imazhe, tinguj ose poza, pa programim. Kështu shihet si mëson IA-ja.'
            }
        },
        {
            id: 'codeai', name: 'CodeAI', url: 'https://code.org', category: 'students', price: 'free',
            text: {
                en: 'Formerly Code.org, with lessons in coding and in how AI works. Most are not available in Macedonian or Albanian.',
                mk: 'Порано Code.org, со часови по програмирање и за тоа како работи ВИ. Повеќето ги нема ни на македонски ни на албански.',
                sq: 'Më parë quhej Code.org. Ka orë mësimi për programim dhe për mënyrën si funksionon IA-ja. Shumica nuk janë as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'seek', name: 'Seek by iNaturalist', url: 'https://www.inaturalist.org/pages/seek_app', category: 'students', price: 'free',
            text: {
                en: 'Point a phone camera at a plant or an animal to see which species it may be. The app is not in Macedonian or Albanian.',
                mk: 'Насочете ја камерата на телефонот кон растение или животно за да видите кој вид може да биде. Апликацијата не е ни на македонски ни на албански.',
                sq: 'Drejtoni kamerën e telefonit nga një bimë ose kafshë për të parë çfarë lloji mund të jetë. Aplikacioni nuk është as në maqedonisht, as në shqip.'
            }
        },
        {
            id: 'microbit', name: 'micro:bit CreateAI', url: 'https://createai.microbit.org', category: 'students', price: 'free',
            text: {
                en: 'Students record movements with the small micro:bit computer and teach AI to recognise them. Using this in a program needs version V2.',
                mk: 'Учениците снимаат движења со малиот компјутер micro:bit и ја учат ВИ да ги препознава. За користење во програма треба верзија V2.',
                sq: 'Nxënësit regjistrojnë lëvizje me kompjuterin e vogël micro:bit dhe e mësojnë IA-në t’i njohë. Për ta përdorur në një program duhet versioni V2.'
            }
        }
    ]
};
