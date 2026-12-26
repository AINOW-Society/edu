(function(){
  'use strict';
  const sections=[
    {id:'edu',topics:[
      {id:'edu/intro',open:'edu/index.html'},
      {id:'edu',open:'edu/index.html#/prompts'}
    ]},
    {id:'biz',topics:[
      {id:'biz/intro',open:'biz/index.html'},
      {id:'biz/features'},
      {id:'biz/situations',open:'biz/playbooks.html'},
      {id:'biz/builder',open:'biz/builder.html'},
      {id:'biz/saved',open:'settings.html?workspace=biz'},
      {id:'biz/shortcuts'},
      {id:'biz/tools'}
    ]},
    {id:'dev',topics:[
      {id:'dev',open:'dev/index.html#/dev-guides'},
      {id:'dev/skills',open:'dev/index.html#/dev-skills'},
      {id:'dev/skill-builder',open:'dev/index.html#/skill-builder'},
      {id:'dev/practice',open:'dev/index.html#/practice'}
    ]},
    {id:'general',topics:[
      {id:'general/prompt',open:'index.html'},
      {id:'general/saving',open:'settings.html'},
      {id:'general/settings',open:'settings.html'},
      {id:'general/problems'}
    ]}
  ];

  const en={
    intro:'Short instructions for every part of AINOW. Choose a topic, or go straight to a question.',
    general:'General questions',
    example:'An example',
    check:'What to check',
    questions:'Questions and answers',
    topics:{
      'edu/intro':{
        title:'First steps in Education',
        text:'What Education offers and where to find it.',
        open:'Open Education',
        questions:{
          order:['Do I have to read every chapter in order?','No. If AI is new to you, start with the first chapter. Otherwise open the chapter you need. Every chapter has its own list of topics, so you can go straight to one of them.'],
          kept:['Does Education keep my work?','No. It remembers only the language and the appearance. Copy a prompt you like into your own document, and save your test or homework sheet as a PDF.']
        }
      },
      edu:{
        title:'Prepare material for a lesson',
        text:'From a learning goal to material for your class.',
        open:'Open the prompts',
        steps:[
          ['Decide what students should learn','Write one sentence: what will students be able to explain or do at the end? Note the grade and how much time you have.'],
          ['Choose a prompt and change the details','Open Prompts and choose who it is for and the subject. Put in your own topic, grade and lesson length. Also say in which language the answer should be.'],
          ['Copy it into your AI app','Choose “Copy” and paste the text into the AI app you use. Read the answer and ask for changes until it fits your class.'],
          ['Check it as a teacher','Check the facts, the level, the instructions and the answers. Do not enter names or other personal data of students.']
        ],
        example:'Act as a science teacher. Plan a 30-minute lesson on the water cycle for grade 6. Include one learning objective, a five-minute explanation, a paired activity and three exit questions. Use simple language and no special equipment. Put the correct answers in a separate part for the teacher.',
        check:'Do the activities fit into 30 minutes? Are evaporation and condensation explained correctly? Can students answer the questions from what they heard in the lesson? Keep the teacher’s answers off the sheet for students.',
        questions:{
          tests:['Are there ready tests and homework sheets?','Yes, about AI. Open Resources, choose the topics and the number of questions, check the questions, and then print the sheet or save it as a PDF.'],
          students:['Can I give students what the AI wrote straight away?','Read it first. Check the content, the difficulty and the correct answers, and take out notes meant for the teacher. Follow your school’s rules for AI apps.'],
          counts:['Why does the number of prompts change with the language?','The prompts were written separately in English, Macedonian and Albanian. They are three different collections, not translations of one list.']
        }
      },
      'biz/intro':{
        title:'First steps in Business',
        text:'Find a ready request for AI, fill it in for your case and copy it into an AI app, for example ChatGPT.',
        open:'Open Business',
        steps:[
          ['Choose where to start','Prompts are ready requests for one task, such as an email or a summary. Agents give the AI a role. In Situations you answer a few questions and get a request for your case. In the Builder you write your own.'],
          ['Fill it in for your case','Open a prompt and fill in the part “Fill in for your case”, or choose “Edit text”. Say who it is for, what you want and how long it should be. Leave out confidential data.'],
          ['Copy it into an AI app','Choose “Copy”, or an app below the text, for example ChatGPT or Gemini. AINOW copies the text and also opens that app. Paste it into the box there (Ctrl+V on a computer) and send it. You get the answer in that app.'],
          ['Check the answer and keep what works','Check names, dates and promises before you send anything. If a prompt is good, press the heart next to it and you will find it under “Saved”.']
        ],
        example:'Draft an email to a client explaining that the delivery moves from Tuesday to Thursday. Give the reason as a final quality check, acknowledge the inconvenience and offer a short call. Keep it under 120 words. Use a professional tone and do not invent compensation or promises.',
        check:'Are the dates correct? Is the change explained without made-up facts or promises? Is the next step clear? Read the message as if you were the client.',
        questions:{
          edited:['Does “Save” keep the text I changed?','No. “Save” keeps the original on your list. If you changed the text, copy it or choose “Add to notes” before you close it.'],
          language:['Why are some texts in English?','Many ready texts were written in English. You can still use them: add a sentence such as “Answer in Macedonian.” Then read the answer carefully, because the quality differs from language to language.']
        }
      },
      'biz/features':{
        title:'What you find in Business',
        text:'Prompts, agents, situations and the Builder in a few words.',
        questions:{
          agent:['What is the difference between a prompt and an agent?','A prompt asks for one result, for example an email. An agent gives the AI app a role and rules for the whole chat. Use it when you have several questions on the same subject.']
        }
      },
      'biz/situations':{
        title:'Answer questions and get a request for your case',
        text:'Situations help with harder moments at work, such as a difficult conversation or a job application.',
        open:'Open the situations',
        steps:[
          ['Choose a situation','Open Situations and choose the one closest to yours. Search with a word or choose a category.'],
          ['Answer the questions','They come one at a time, and your text grows while you answer. You can change the answers later.'],
          ['Choose a version','“Short” is one prompt you can use right away. “Full” explains more. “Step by step” gives you several prompts to use one after another.'],
          ['Copy the text','Choose “Copy”, paste the text into your AI app and check the answer before you use it.']
        ],
        example:'Situation: “Prepare for a difficult conversation”. Your answers: a client, the delivery is late, you want to keep the agreement, you want to talk directly. The finished prompt asks the AI how to begin, what you must say and how to end well.',
        check:'Does the text describe your case correctly? Write roles instead of names, for example “client” instead of the name of the company.',
        questions:{
          several:['How do I use “Step by step”?','Copy the first prompt and wait for the answer. Then copy the next one into the same chat, and so on to the end.']
        }
      },
      'biz/builder':{
        title:'Make your own text in the Builder',
        text:'Five short steps. The text for your AI app takes shape as you type.',
        open:'Open the Builder',
        steps:[
          ['Task','Write what the AI should do, who it is for and what a good answer must contain. This is the only step you have to fill in.'],
          ['Style','Choose what the answer should look like, the tone and your wishes, for example “Keep it short”. Everything here can stay empty.'],
          ['Material','Add background, rules and an example of a good answer. The more the AI knows about your situation, the better the answer.'],
          ['Role','Fill this in only if you will use the text again and again, for example as instructions for a project in your AI app. Otherwise go to the last step.'],
          ['Copy','Choose “Copy the text” and paste it into your AI app. “Save as text” gives you a file.']
        ],
        example:'Task: turn my meeting notes into a short summary with decisions and next steps. Style: a list, a friendly tone, “Keep it short”. Material: we are a team of five, do not mention names.',
        check:'Read “Text for your AI app” before you copy it. Would someone who does not know you understand the task? Try it once with real material, then come back and improve it.',
        questions:{
          runs:['Does the Builder answer my question?','No. It prepares the text. The answer comes from the AI app where you paste it.'],
          draft:['What happens when I close the page?','Your text stays in this browser and opens again next time. To keep it as a file or move it to another computer, choose “Save a copy”, and there “Open a saved copy”.'],
          over:['How do I begin a new text?','Choose “Start over”. If that was a mistake, choose “Undo” right away.']
        }
      },
      'biz/saved':{
        title:'Notes and saved items',
        text:'Keep what you will need again.',
        open:'Open Settings',
        steps:[
          ['Save with the heart','Select the heart on a prompt, an agent or a situation. The item stays on the list “Saved” in the menu of that page.'],
          ['Write in Notes','Open Notes from the menu or with the button at the top of the page. Everything is saved while you type. “Add to notes” next to a text puts it there for you.'],
          ['Save a copy now and then','In Settings choose “Save a copy” next to Business. The file holds your saved items, the Builder draft and your notes.']
        ],
        example:'You answer customers in the same way every week. Save the prompt with the heart. In Notes keep your final wording and the date when you last checked it.',
        check:'Are there names or confidential data in your notes? Anyone who uses this browser can read them.',
        questions:{
          remove:['How do I remove something from “Saved”?','Select the heart once more.'],
          other:['Can I see my Business notes in Development?','No. Business and Development have separate notes and saved items.']
        }
      },
      'biz/shortcuts':{
        title:'Keyboard shortcuts',
        text:'Search, open your notes or close a window without the mouse.',
        questions:{
          silent:['Why does a shortcut do nothing?','The keys / and ? do not work while you are typing in a field. Press Esc to leave the field and try again. On a Mac use Cmd instead of Ctrl.']
        }
      },
      'biz/tools':{
        title:'AI apps by category',
        text:'Apps from other companies for writing, pictures, translation and more. The links open in a new tab.',
        questions:{
          price:['Do I have to pay for these apps?','Some have a free version, others ask for payment or registration. Look at the prices and rules on the website of the app before you use it.']
        }
      },
      dev:{
        title:'First steps in Development',
        text:'Learn how AI apps work, then try one small thing in your own app.',
        open:'Open the guide',
        steps:[
          ['Read the first chapters','Open the Guide and start at the top. The chapters explain in order how AI works, what a skill is and how an AI app connects to other services.'],
          ['Open one ready example','In Skills, Connectors or Workflows open one item. You see what it does, who published it and when it was last checked.'],
          ['Use it in your own AI app','Copy the text and paste it into your AI app, or follow the steps on the page. AINOW does not install or connect anything for you.'],
          ['Check a small result first','Start with a small, harmless task. See whether the app really used the skill or the service before you trust it with more.']
        ],
        example:'You want an AI app to correct your letters. Open a skill for proofreading, copy it and paste it at the start of a new chat. Then paste one short letter and ask for corrections.',
        check:'Did the app follow the instructions in the skill? Does the letter still say what you meant? Compare the two versions before you send the new one.',
        questions:{
          coding:['Do I need to know how to program?','Not for the guide or for skills about writing and planning. Some connectors and workflows are meant for people who already use a code editor.'],
          tool:['Which AI app should I choose?','Open AI tools and compare what each app is good for, what it needs and what to check. The order of the list is not a ranking.'],
          languages:['Why are some items in English?','Skills and descriptions from other publishers stay in the language they were written in. The guide, the workflows and the practice checks are in all three languages.'],
          updates:['Do the lists update by themselves?','No. They are part of AINOW and change only with a new version. That is why each item shows when it was last checked.']
        }
      },
      'dev/skills':{
        title:'Skills, connectors and workflows',
        text:'Three different things that help an AI app do more. This is what each one is for.',
        open:'Open the skills',
        parts:[
          ['A skill says how to do a task','It is a text with instructions, for example how to correct a letter or how to write a report. You copy it into a new chat, or add it in your AI app if the app supports skills.'],
          ['A connector opens the way to a service','With a connector your AI app can use another service, such as your files, a calendar or a code project. Most connectors use MCP, a widely used standard. You set it up and give permission in your AI app, not in AINOW.'],
          ['A workflow is a plan for one job','It lists what you need, the steps and what to check at the end. You go through the steps yourself, and the AI app helps you.']
        ],
        example:'Job: answer questions from customers. The skill says how to write a polite reply. The connector lets the AI app read the messages. The workflow gives the order: read, write a draft, check, send.',
        check:'Which of the three do you really need? Often a skill is enough. Add a connector only when the AI app needs information it cannot see, and give it as few permissions as possible.',
        questions:{
          unused:['Why does the AI app not use my skill or connector?','Saving an item in AINOW does not install it. Check in your AI app that it is turned on and has permission. Then ask for something that only this skill or service can do.'],
          runs:['Does AINOW carry out the workflow for me?','No. A workflow is a plan that you read and follow. AINOW keeps and prepares the text, and the work happens in your AI app.'],
          safe:['Is a skill or a connector from the list safe?','AINOW does not guarantee them. Read it before you use it. See who published it, which permissions it asks for and when it was last checked. Never put passwords or keys into a skill, a chat or a screenshot.']
        }
      },
      'dev/skill-builder':{
        title:'Make your own skill',
        text:'Four short steps. The skill takes shape as you type, and at the end you download it.',
        open:'Open the Skill builder',
        steps:[
          ['Task','Give the skill a name and say what it does and when the AI should use it. When to use it matters most: your AI app decides by that part.'],
          ['Steps','Write how the task is done, one step per line. You can also say what is needed at the start and add files, for example a template or a price list.'],
          ['Result','Describe a good result, add an example if you have one, and choose the rules that matter to you, for example “Makes nothing up”.'],
          ['Download','Find your app on the page, download the file for it and follow the steps beside it. Each app has its own button, because not all of them want the file packed the same way.']
        ],
        example:'After every meeting you write a summary. The skill reads your notes and always gives the same parts: decisions, a table of tasks and open questions. This example is ready on the page. Choose “Meeting notes” and change it for your work.',
        check:'Try the skill with a task it is meant for, with a similar one it is not meant for, and with one where something is missing. In the first case it should start, in the second it should not, and in the third it should ask.',
        questions:{
          install:['Does AINOW install the skill for me?','No. AINOW makes the file. You add it in your own AI app.'],
          account:['Do I need a paid account?','For Claude and Gemini the free account is enough, but Gemini asks you to be 18 or over. According to OpenAI, Skills in ChatGPT are for Business, Enterprise, Healthcare and Edu accounts. Microsoft asks for the paid Copilot (Premium) licence. In any other app you can attach the file SKILL.md to a chat.'],
          files:['Are my files sent somewhere?','No. AINOW puts them into the skill on your own device. They leave it only when you add the skill to an AI app, so do not add files with private data.'],
          change:['How do I change a skill later?','Your text stays in this browser. Change it, download the file again and add it in your app instead of the old one. The files you added have to be chosen again after you close the page.'],
          language:['In which language should I write the skill?','In the language you work in. Only the name of the folder is written in Latin letters, because the apps ask for that.']
        }
      },
      'dev/practice':{
        title:'Practice, tokens and saved work',
        text:'Check what you have learned, see how much text fits and keep what you need.',
        open:'Open the practice checks',
        steps:[
          ['Do a practice check','Open Practice checks and choose one. It has three short questions. You see at once whether your answer is right, and which chapter to read again.'],
          ['See how much text fits','Open Token calculator, paste your text and enter the space of your model. A token is a short piece of text, for example a part of a word.'],
          ['Keep what you need','Save an item with the heart. If you change a text, your version stays in this browser too. You find everything under “Saved”.']
        ],
        example:'You want to give a long report to your AI app. The calculator shows about 12,000 tokens, but your model has room for 8,000. Send the report in two parts and ask for a summary of each.',
        check:'The result is an estimate. Leave some space for the answer and for the chat so far.',
        questions:{
          read:['What does “Mark as read” do?','It helps you remember what you have read. You can undo it. The results of the practice checks are kept separately. Neither is a certificate.'],
          exact:['Is the token calculator exact?','Not quite. It gives an estimate, because every model counts a little differently. If your AI app shows the exact number, enter it. Your text is not sent anywhere.']
        }
      },
      'general/prompt':{
        title:'Use a prompt and check the answer',
        text:'A prompt is the text you give to an AI app. You use it in the same way in Education, Business and Development.',
        open:'Choose a workspace',
        steps:[
          ['Choose one small task','Take something you can check yourself, such as a short email, a lesson plan or a summary.'],
          ['Put in your own details','Read the whole prompt and replace the words in brackets. Say who it is for, what you need and what the answer should look like.'],
          ['Copy and paste','Choose “Copy”, open your AI app and paste the text. AINOW does not send anything and does not write the answer.'],
          ['Check and correct','Check facts, names, dates and numbers. If something is missing, say exactly what to change, for example: “Keep the same facts, but shorten this to 150 words.”']
        ],
        example:'Write an invitation to a parents’ meeting on Thursday at 18:00 in the school library. Keep it friendly and under 80 words. Do not add anything that is not written here.',
        check:'Are the day, the time and the place correct? Did the AI add something you did not ask for?',
        questions:{
          private:['What should I not put into a prompt?','Passwords, personal data of students, clients or colleagues, and confidential documents. Use made-up names or roles instead.'],
          trust:['How do I know whether an answer is true?','Look for the facts in a source you trust, such as an official website or a textbook. Open the links the AI gives you, because they can be wrong or made up. You are responsible for what you use.']
        }
      },
      'general/saving':{
        title:'Where your work is saved',
        text:'In this browser, on this device. AINOW does not send it anywhere. To be safe, or to continue on another computer, save a copy.',
        open:'Open Settings',
        steps:[
          ['Save a copy','Open Settings and choose “Save a copy” next to Business or Development. You get a file with your work.'],
          ['Take the file with you','Keep it where you keep your important files, or move it to the other computer.'],
          ['Open the copy there','On the other computer open AINOW and Settings, then choose “Open a saved copy”. AINOW asks before it replaces anything.']
        ],
        example:'You write notes at work and want to continue at home. Save a copy at work, take the file with you and open it in Settings at home. The two computers are not connected, so do the same on the way back.',
        check:'Look at your notes after you open the copy. Is everything there? Keep the file until you are sure.',
        questions:{
          gone:['Why can I not see my work?','It is tied to one browser and one address. You will not find it in another browser, in a private window, on another device or after the browsing data was deleted. If you have a saved copy, open it in Settings.'],
          copy:['What is the difference between “Copy” and “Save”?','“Copy” takes the text so that you can paste it somewhere else. “Save” keeps the item on your list in AINOW. Neither one installs or sends anything.'],
          offline:['Can I use AINOW without the internet?','Yes. Download the whole folder, keep all files together and open index.html. If you use the website, open a workspace once and leave it open for a few minutes, so that it is stored for later. AI apps and links to other websites still need the internet.']
        }
      },
      'general/settings':{
        title:'Search, language and appearance',
        text:'Find things quickly and set AINOW the way you like it. Your choices apply to Education, Business and Development.',
        open:'Open Settings',
        questions:{
          search:['How do I find something quickly?','Choose “Search everywhere” at the top of the page, or the magnifying glass on a phone, and write a word. It looks in the whole app: the guides, prompts, terms, AI tools, agents, situations and everything in Development. The field inside a list looks only in that list.'],
          workspace:['How do I go from Education to Business or Development?','Choose “Workspaces” at the top of the page and then the one you want. On a phone it is the button with nine dots.'],
          language:['How do I change the language?','Choose the globe at the top of the page and then English, Македонски or Shqip. You can also do it in Settings.'],
          dark:['How do I turn on a dark background?','Choose the moon at the top of the page, or open Settings. The sun turns the light one on again.'],
          menu:['Where is the menu on a phone?','It opens with the three lines at the top right. Close it with the X or choose a page.'],
          keyboard:['Can I use AINOW with the keyboard?','Yes. Tab moves to the next link or button, Enter opens it and Esc closes a window. Ctrl + K, or Cmd + K on a Mac, opens the search.']
        }
      },
      'general/problems':{
        title:'When something does not work',
        text:'Short answers to the most common problems.',
        questions:{
          empty:['Why is the list empty?','Delete the words in the search field and choose “Clear filters”. The list “Saved” stays empty until you save something with the heart.'],
          copying:['Why does copying not work?','Some browsers do not allow it, especially when AINOW was opened from a folder. Select the text, press Ctrl + C, or Cmd + C on a Mac, and paste it where you need it.'],
          outside:['Why does another website open?','Links to AI apps and sources lead to the websites of their makers. They have their own rules, prices and registration. AINOW does not sign you in there.']
        }
      }
    }
  };

  const mk={
    intro:'Кратки упатства за секој дел од AINOW. Изберете тема или одете директно на прашање.',
    general:'Општи прашања',
    example:'Пример',
    check:'Што да проверите',
    questions:'Прашања и одговори',
    topics:{
      'edu/intro':{
        title:'Први чекори во Образование',
        text:'Што нуди Образование и каде да го најдете.',
        open:'Отвори Образование',
        questions:{
          order:['Дали мора да ги читам сите поглавја по ред?','Не. Ако ВИ ви е нова, почнете од првото поглавје. Инаку отворете го поглавјето што ви треба. Секое поглавје има свој список на теми, па може да одите директно на една од нив.'],
          kept:['Дали Образование ја чува мојата работа?','Не. Ги памети само јазикот и изгледот. Промптот што ви се допаѓа копирајте го во ваш документ, а тестот или домашната задача зачувајте ги како PDF.']
        }
      },
      edu:{
        title:'Подгответе материјал за час',
        text:'Од наставната цел до материјал за вашиот клас.',
        open:'Отвори ги промптовите',
        steps:[
          ['Одредете што треба да научат учениците','Напишете една реченица: што ќе знаат да објаснат или да направат учениците на крајот? Запишете го одделението и колку време имате.'],
          ['Изберете промпт и сменете ги деталите','Отворете „Промптови“ и изберете за кого е и за кој предмет. Внесете ги вашата тема, одделението и траењето на часот. Наведете и на кој јазик да биде одговорот.'],
          ['Копирајте го во вашата ВИ апликација','Изберете „Копирај“ и вметнете го текстот во ВИ апликацијата што ја користите. Прочитајте го одговорот и барајте измени додека не биде добар за вашиот клас.'],
          ['Проверете го како наставник','Проверете ги фактите, нивото, упатствата и одговорите. Не внесувајте имиња или други лични податоци на ученици.']
        ],
        example:'Ти си искусен наставник по природни науки. Планирај 30-минутен час за кружењето на водата за 6. одделение. Вклучи една цел, петминутно објаснување, активност во парови и три завршни прашања. Користи едноставен јазик и не барај посебна опрема. Точните одговори стави ги во одделен дел за наставникот.',
        check:'Дали активностите може да се завршат за 30 минути? Дали испарувањето и кондензацијата се точно објаснети? Можат ли учениците да одговорат според она што го слушнале на часот? Одговорите за наставникот не треба да бидат на листот за учениците.',
        questions:{
          tests:['Има ли готови тестови и домашни задачи?','Да, на тема ВИ. Отворете „Ресурси“, изберете ги темите и бројот на прашања, проверете ги прашањата, па испечатете го листот или зачувајте го како PDF.'],
          students:['Може ли веднаш да им го дадам на учениците она што го напишала ВИ?','Прво прочитајте го. Проверете ги содржината, тежината и точните одговори и тргнете ги забелешките за наставникот. Почитувајте ги правилата на вашето училиште за ВИ апликации.'],
          counts:['Зошто бројот на промптови се менува со јазикот?','Промптовите се пишувани одделно на англиски, македонски и албански. Тоа се три различни збирки, а не преводи на еден список.']
        }
      },
      'biz/intro':{
        title:'Први чекори во Бизнис',
        text:'Најдете готово барање за ВИ, пополнете го за вашиот случај и копирајте го во ВИ апликација, на пример ChatGPT.',
        open:'Отвори Бизнис',
        steps:[
          ['Изберете од каде да почнете','Промптовите се готови барања за една задача, на пример е-маил или резиме. Агентите ѝ даваат улога на ВИ. Во „Ситуации“ одговарате на неколку прашања и добивате барање за вашиот случај. Во „Создавач“ составувате свое барање.'],
          ['Пополнете го за вашиот случај','Отворете промпт и пополнете го делот „Пополнете за вашиот случај“ или изберете „Уреди текст“. Наведете за кого е, што сакате и колку да биде долг. Не внесувајте доверливи податоци.'],
          ['Копирајте го во ВИ апликација','Изберете „Копирај“ или апликација под текстот, на пример ChatGPT или Gemini. AINOW го копира текстот и ја отвора таа апликација. Таму вметнете го во полето (на компјутер со Ctrl+V) и испратете го. Одговорот го добивате во таа апликација.'],
          ['Проверете го одговорот и зачувајте го добриот промпт','Проверете ги имињата, датумите и ветувањата пред да испратите нешто. Ако промптот е добар, притиснете на срцето до него и ќе го најдете во „Зачувано“.']
        ],
        example:'Напиши е-маил до клиент дека испораката се одложува од вторник за четврток. Како причина наведи завршна проверка на квалитетот, признај дека промената му создава непријатност и понуди краток разговор. Најмногу 120 зборови. Користи професионален тон и не измислувај надомест или ветувања.',
        check:'Дали се точни датумите? Дали промената е објаснета без измислени факти или ветувања? Дали е јасен следниот чекор? Прочитајте ја пораката како да сте клиентот.',
        questions:{
          edited:['Дали „Зачувај“ го чува текстот што го изменив?','Не. „Зачувај“ го чува оригиналот во вашиот список. Ако сте го измениле текстот, копирајте го или изберете „Додај во белешки“ пред да го затворите.'],
          language:['Зошто некои текстови се на англиски?','Многу од готовите текстови се напишани на англиски. Сепак може да ги користите: додајте реченица како „Одговори на македонски.“ Потоа внимателно прочитајте го одговорот, бидејќи квалитетот се разликува од јазик до јазик.']
        }
      },
      'biz/features':{
        title:'Што има во Бизнис',
        text:'Накратко за промптовите, агентите, ситуациите и Создавачот.',
        questions:{
          agent:['Која е разликата меѓу промпт и агент?','Промптот бара еден резултат, на пример е-маил. Агентот ѝ дава на ВИ апликацијата улога и правила за целиот разговор. Користете го кога имате повеќе прашања на иста тема.']
        }
      },
      'biz/situations':{
        title:'Одговорете на прашања и добијте барање за вашиот случај',
        text:'Ситуациите помагаат во потешки моменти на работа, на пример тежок разговор или пријава за работа.',
        open:'Отвори ги ситуациите',
        steps:[
          ['Изберете ситуација','Отворете „Ситуации“ и изберете ја онаа што е најблиску до вашата. Пребарувајте со збор или изберете категорија.'],
          ['Одговорете на прашањата','Се појавуваат едно по едно, а вашиот текст се дополнува додека одговарате. Подоцна може да ги промените одговорите.'],
          ['Изберете верзија','„Краток“ е еден промпт што може да го користите веднаш. „Целосен“ објаснува повеќе. „Чекор по чекор“ ви дава неколку промптови што се користат еден по друг.'],
          ['Копирајте го текстот','Изберете „Копирај“, вметнете го текстот во вашата ВИ апликација и проверете го одговорот пред да го употребите.']
        ],
        example:'Ситуација: „Подгответе се за тежок разговор“. Вашите одговори: клиент, испораката доцни, сакате да го задржите договорот, сакате да разговарате директно. Готовиот промпт ја прашува ВИ како да почнете, што мора да кажете и како добро да завршите.',
        check:'Дали текстот точно го опишува вашиот случај? Наместо имиња пишувајте улоги, на пример „клиент“ наместо името на фирмата.',
        questions:{
          several:['Како се користи „Чекор по чекор“?','Копирајте го првиот промпт и почекајте го одговорот. Потоа копирајте го следниот во истиот разговор, и така до крај.']
        }
      },
      'biz/builder':{
        title:'Составете свој текст во Создавачот',
        text:'Пет кратки чекори. Текстот за вашата ВИ апликација се составува додека пишувате.',
        open:'Отвори го Создавачот',
        steps:[
          ['Задача','Напишете што треба да направи ВИ, за кого е и што мора да содржи добар одговор. Само овој чекор мора да се пополни.'],
          ['Стил','Изберете како да изгледа одговорот, тонот и желбите, на пример „Нека биде кратко“. Тука сѐ може да остане празно.'],
          ['Материјал','Додајте контекст, правила и пример за добар одговор. Колку повеќе знае ВИ за вашата ситуација, толку е подобар одговорот.'],
          ['Улога','Пополнете го само ако текстот ќе го користите постојано, на пример како инструкции за проект во вашата ВИ апликација. Инаку одете на последниот чекор.'],
          ['Копирање','Изберете „Копирај го текстот“ и вметнете го во вашата ВИ апликација. „Зачувај како текст“ ви дава датотека.']
        ],
        example:'Задача: претвори ги моите белешки од состанок во кратко резиме со одлуки и следни чекори. Стил: список, пријателски тон, „Нека биде кратко“. Материјал: ние сме тим од пет луѓе, не спомнувај имиња.',
        check:'Прочитајте го „Текст за вашата ВИ апликација“ пред да го копирате. Дали задачата би ја разбрал некој што не ве познава? Пробајте еднаш со вистински материјал, па вратете се и подобрете го текстот.',
        questions:{
          runs:['Дали Создавачот одговара на моето прашање?','Не. Тој го подготвува текстот. Одговорот доаѓа од ВИ апликацијата во која ќе го вметнете.'],
          draft:['Што се случува кога ќе ја затворам страницата?','Текстот останува во овој прелистувач и повторно се отвора следниот пат. За да го чувате како датотека или да го пренесете на друг компјутер, изберете „Зачувај копија“, а таму „Отвори зачувана копија“.'],
          over:['Како да почнам нов текст?','Изберете „Почни одново“. Ако сте згрешиле, веднаш изберете „Врати го текстот“.']
        }
      },
      'biz/saved':{
        title:'Белешки и списокот „Зачувано“',
        text:'Чувајте го она што повторно ќе ви треба.',
        open:'Отвори ги поставките',
        steps:[
          ['Зачувајте со срцето','Изберете го срцето кај промпт, агент или ситуација. Она што ќе го зачувате останува во списокот „Зачувано“ во менито на таа страница.'],
          ['Пишувајте во „Белешки“','Отворете „Белешки“ од менито или со копчето горе на страницата. Сѐ се зачувува додека пишувате. „Додај во белешки“ кај некој текст го става таму наместо вас.'],
          ['Повремено зачувајте копија','Во „Поставки“ изберете „Зачувај копија“ кај Бизнис. Датотеката ги содржи зачуваните промптови, агенти и ситуации, нацртот од Создавачот и белешките.']
        ],
        example:'Секоја недела им одговарате на клиенти на ист начин. Зачувајте го промптот со срцето. Во „Белешки“ чувајте го вашиот конечен текст и датумот кога последен пат сте го провериле.',
        check:'Дали во белешките има имиња или доверливи податоци? Секој што го користи овој прелистувач може да ги прочита.',
        questions:{
          remove:['Како да отстранам нешто од „Зачувано“?','Изберете го срцето уште еднаш.'],
          other:['Дали белешките од Бизнис се гледаат во Развој?','Не. Бизнис и Развој имаат одделни белешки и одделни списоци „Зачувано“.']
        }
      },
      'biz/shortcuts':{
        title:'Кратенки на тастатура',
        text:'Пребарувајте, отворете ги белешките или затворете прозорец без глувче.',
        questions:{
          silent:['Зошто кратенката не прави ништо?','Копчињата / и ? не работат додека пишувате во поле. Притиснете Esc за да излезете од полето и обидете се повторно. На Mac наместо Ctrl користете Cmd.']
        }
      },
      'biz/tools':{
        title:'ВИ апликации по категории',
        text:'Апликации од други компании за пишување, слики, превод и друго. Линковите се отвораат во нова картичка.',
        questions:{
          price:['Дали овие апликации се плаќаат?','Некои имаат бесплатна верзија, а други бараат плаќање или регистрација. Пред да користите апликација, погледнете ги цените и правилата на нејзината страница.']
        }
      },
      dev:{
        title:'Први чекори во Развој',
        text:'Научете како работат ВИ апликациите, а потоа пробајте нешто мало во вашата апликација.',
        open:'Отвори го водичот',
        steps:[
          ['Прочитајте ги првите поглавја','Отворете „Водич“ и почнете од почеток. Поглавјата по ред објаснуваат како работи ВИ, што е skill и како ВИ апликација се поврзува со други услуги.'],
          ['Отворете еден готов пример','Во „Skills“, „Connectors“ или „Работни процеси“ отворете еден пример. Ќе видите што прави, кој го објавил и кога последен пат е проверен.'],
          ['Користете го во вашата ВИ апликација','Копирајте го текстот и вметнете го во вашата ВИ апликација или следете ги чекорите на страницата. AINOW не инсталира и не поврзува ништо наместо вас.'],
          ['Прво проверете мал резултат','Почнете со мала и безопасна задача. Погледнете дали апликацијата навистина го користела тој skill или таа услуга пред да ѝ доверите повеќе.']
        ],
        example:'Сакате ВИ апликација да ви ги поправа писмата. Отворете skill за лекторирање, копирајте го и вметнете го на почетокот на нов разговор. Потоа вметнете едно кратко писмо и побарајте исправки.',
        check:'Дали апликацијата ги следеше инструкциите од skill-от? Дали писмото сѐ уште го кажува она што сакавте да го кажете? Споредете ги двете верзии пред да ја испратите новата.',
        questions:{
          coding:['Дали треба да знам да програмирам?','За водичот не, а ни за skills за пишување и планирање. Некои connectors и работни процеси се за луѓе што веќе користат уредувач за код.'],
          tool:['Која ВИ апликација да ја изберам?','Отворете „ВИ алатки“ и споредете за што е добра секоја апликација, што ѝ треба и што да проверите. Редоследот во списокот не е рангирање.'],
          languages:['Зошто некои skills и connectors се на англиски?','Текстовите и описите од други издавачи остануваат на јазикот на кој се напишани. Водичот, работните процеси и практичните проверки се на сите три јазици.'],
          updates:['Дали списоците се обновуваат сами?','Не. Тие се дел од AINOW и се менуваат само со нова верзија. Затоа кај секој skill, connector и работен процес пишува кога последен пат е проверен.']
        }
      },
      'dev/skills':{
        title:'Skills, connectors и работни процеси',
        text:'Три различни работи што ѝ помагаат на ВИ апликацијата да направи повеќе. Еве за што служи секоја.',
        open:'Отвори Skills',
        parts:[
          ['Skill кажува како се извршува задача','Тоа е текст со инструкции, на пример како да се поправи писмо или како да се напише извештај. Го копирате во нов разговор или го додавате во вашата ВИ апликација, ако таа поддржува skills.'],
          ['Connector отвора пат до услуга','Со connector вашата ВИ апликација може да користи друга услуга, на пример вашите датотеки, календар или проект со код. Повеќето connectors користат MCP, распространет стандард за поврзување. Го поставувате и давате дозвола во вашата ВИ апликација, а не во AINOW.'],
          ['Работниот процес е план за една работа','Во него пишува што ви треба, кои се чекорите и што да проверите на крајот. Чекорите ги поминувате вие, а ВИ апликацијата ви помага.']
        ],
        example:'Работа: одговарање на прашања од клиенти. Skill-от кажува како се пишува љубезен одговор. Connector-от ѝ овозможува на ВИ апликацијата да ги прочита пораките. Работниот процес го дава редоследот: прочитај, напиши нацрт, провери, испрати.',
        check:'Кое од трите навистина ви треба? Често е доволен skill. Додајте connector само кога на ВИ апликацијата ѝ требаат информации што не може да ги види и дајте ѝ што помалку дозволи.',
        questions:{
          unused:['Зошто ВИ апликацијата не го користи мојот skill или connector?','Со зачувување во AINOW ништо не се инсталира. Проверете во вашата ВИ апликација дали skill-от или connector-от е вклучен и дали има дозвола. Потоа побарајте нешто што може да се направи само со тој skill или со таа услуга.'],
          runs:['Дали AINOW го извршува работниот процес наместо мене?','Не. Работниот процес е план што го читате и го следите. AINOW го чува и го подготвува текстот, а работата се одвива во вашата ВИ апликација.'],
          safe:['Дали се безбедни skills и connectors од списокот?','AINOW не гарантира за нив. Прочитајте ги пред да ги користите. Погледнете кој ги објавил, какви дозволи бараат и кога последен пат се проверени. Никогаш не ставајте лозинки или клучеви во skill, разговор или слика од екранот.']
        }
      },
      'dev/skill-builder':{
        title:'Направете свој skill',
        text:'Четири кратки чекори. Skill-от се составува додека пишувате, а на крајот го преземате.',
        open:'Отвори го Создавачот на skills',
        steps:[
          ['Задача','Дајте му име на skill-от и кажете што прави и кога треба ВИ да го користи. Најважно е кога да го користи: според тоа одлучува вашата ВИ апликација.'],
          ['Чекори','Напишете како се прави задачата, по еден чекор во секој ред. Може да кажете што е потребно на почетокот и да додадете датотеки, на пример образец или ценовник.'],
          ['Резултат','Опишете добар резултат, додајте пример ако имате и изберете ги правилата што ви се важни, на пример „Не измислува“.'],
          ['Преземање','Најдете ја вашата апликација на страницата, преземете ја датотеката за неа и следете ги чекорите. Секоја апликација има свое копче, затоа што датотеката не се пакува на ист начин за сите.']
        ],
        example:'По секој состанок пишувате резиме. Skill-от ги чита вашите белешки и секогаш ги дава истите делови: одлуки, табела со задачи и отворени прашања. Овој пример е веќе подготвен на страницата. Изберете „Белешки од состанок“ и прилагодете го за вашата работа.',
        check:'Пробајте го skill-от со задача за која е наменет, со слична за која не е и со задача во која нешто недостига. Во првиот случај треба да се вклучи, во вториот не треба, а во третиот треба да праша.',
        questions:{
          install:['Дали AINOW го инсталира skill-от наместо мене?','Не. AINOW ја прави датотеката, а вие ја додавате во вашата ВИ апликација.'],
          account:['Дали ми треба платена сметка?','За Claude и Gemini доволна е бесплатната сметка, но Gemini бара да имате најмалку 18 години. Според OpenAI, Skills во ChatGPT се за сметките Business, Enterprise, Healthcare и Edu. Microsoft ја бара платената лиценца Copilot (Premium). Во секоја друга апликација датотеката SKILL.md може да ја прикачите во разговор.'],
          files:['Дали моите датотеки се испраќаат некаде?','Не. AINOW ги става во skill-от на вашиот уред. Излегуваат од него дури кога ќе го додадете skill-от во ВИ апликација, па затоа не додавајте датотеки со лични податоци.'],
          change:['Како да го изменам skill-от подоцна?','Вашиот текст останува во овој прелистувач. Изменете го, повторно преземете ја датотеката и додајте ја во апликацијата наместо старата. Ако ја затворите страницата, датотеките што сте ги додале ќе треба повторно да ги изберете.'],
          language:['На кој јазик да го напишам skill-от?','На јазикот на кој работите. Само името на папката се пишува со латинични букви, затоа што така бараат апликациите.']
        }
      },
      'dev/practice':{
        title:'Проверки, токени и зачувана работа',
        text:'Проверете што научивте, видете колку текст собира во еден разговор и зачувајте го она што ви треба.',
        open:'Отвори ги практичните проверки',
        steps:[
          ['Направете практична проверка','Отворете „Практични проверки“ и изберете една. Има три кратки прашања. Веднаш гледате дали одговорот е точен и кое поглавје да го прочитате повторно.'],
          ['Видете колку текст собира во еден разговор','Отворете „Калкулатор за токени“, вметнете го текстот и внесете колку токени собира вашиот модел. Токен е кратко парче текст, на пример дел од збор.'],
          ['Зачувајте го она што ви треба','Изберете го срцето кај она што сакате да го зачувате. Ако измените некој текст, и вашата верзија останува во овој прелистувач. Сѐ ќе најдете во „Зачувано“.']
        ],
        example:'Сакате да ѝ дадете долг извештај на вашата ВИ апликација. Калкулаторот покажува околу 12.000 токени, а вашиот модел има место за 8.000. Испратете го извештајот во два дела и побарајте резиме од секој.',
        check:'Резултатот е проценка. Оставете место за одговорот и за досегашниот разговор.',
        questions:{
          read:['Што прави „Означете како прочитано“?','Ви помага да запомните што сте прочитале. Може да го поништите. Резултатите од проверките се чуваат одделно. Ниту едното ниту другото не е уверение.'],
          exact:['Дали калкулаторот за токени е точен?','Не сосема. Дава проценка, бидејќи секој модел брои малку поинаку. Ако вашата ВИ апликација го покажува точниот број, внесете го. Вашиот текст не се испраќа никаде.']
        }
      },
      'general/prompt':{
        title:'Користете промпт и проверете го одговорот',
        text:'Промпт е текстот што ѝ го давате на ВИ апликација. Се користи на ист начин во Образование, Бизнис и Развој.',
        open:'Избери простор',
        steps:[
          ['Изберете една мала задача','Земете нешто што може сами да го проверите, на пример краток е-маил, план за час или резиме.'],
          ['Пополнете го промптот за вашиот случај','Прочитајте го целиот промпт и заменете ги зборовите во загради. Кажете за кого е, што ви треба и како да изгледа одговорот.'],
          ['Копирајте и вметнете','Изберете „Копирај“, отворете ја вашата ВИ апликација и вметнете го текстот. AINOW не испраќа ништо и не го пишува одговорот.'],
          ['Проверете и поправете','Проверете ги фактите, имињата, датумите и бројките. Ако нешто недостига, кажете точно што да се смени, на пример: „Задржи ги истите факти, но скрати го на 150 зборови.“']
        ],
        example:'Напиши покана за родителска средба во четврток во 18:00 часот во училишната библиотека. Нека биде пријателска и пократка од 80 зборови. Не додавај ништо што не е напишано тука.',
        check:'Дали се точни денот, часот и местото? Дали ВИ додала нешто што не сте го побарале?',
        questions:{
          private:['Што не треба да внесувам во промпт?','Лозинки, лични податоци на ученици, клиенти или колеги и доверливи документи. Наместо тоа користете измислени имиња или улоги.'],
          trust:['Како да знам дали одговорот е точен?','Побарајте ги фактите во извор на кој му верувате, на пример официјална страница или учебник. Отворете ги линковите што ги дава ВИ, бидејќи може да се погрешни или измислени. Вие одговарате за она што го користите.']
        }
      },
      'general/saving':{
        title:'Каде се чува вашата работа',
        text:'Во овој прелистувач, на овој уред. AINOW не ја испраќа никаде. За сигурност, или за да продолжите на друг компјутер, зачувајте копија.',
        open:'Отвори ги поставките',
        steps:[
          ['Зачувајте копија','Отворете „Поставки“ и изберете „Зачувај копија“ кај Бизнис или Развој. Ќе добиете датотека со вашата работа.'],
          ['Понесете ја датотеката','Чувајте ја таму каде што ги чувате важните датотеки или пренесете ја на другиот компјутер.'],
          ['Отворете ја копијата таму','На другиот компјутер отворете AINOW и „Поставки“, па изберете „Отвори зачувана копија“. AINOW прашува пред да замени нешто.']
        ],
        example:'На работа пишувате белешки и сакате да продолжите дома. На работа зачувајте копија, понесете ја датотеката и дома отворете ја во „Поставки“. Двата компјутера не се поврзани, па истото направете го и кога се враќате.',
        check:'Откако ќе ја отворите копијата, погледнете ги белешките. Дали сѐ е тука? Чувајте ја датотеката додека не бидете сигурни.',
        questions:{
          gone:['Зошто не ја гледам мојата работа?','Таа е врзана за еден прелистувач и една адреса. Нема да ја најдете во друг прелистувач, во приватен прозорец, на друг уред или откако се избришани податоците од прелистувањето. Ако имате зачувана копија, отворете ја во „Поставки“.'],
          copy:['Која е разликата меѓу „Копирај“ и „Зачувај“?','„Копирај“ го зема текстот за да го вметнете на друго место. „Зачувај“ го додава во вашиот список во AINOW. Ниту едното ниту другото не инсталира и не испраќа ништо.'],
          offline:['Може ли да користам AINOW без интернет?','Да. Преземете ја целата папка, чувајте ги сите датотеки заедно и отворете index.html. Ако ја користите веб-страницата, отворете го просторот еднаш и оставете го отворен неколку минути за да се зачува за подоцна. ВИ апликациите и линковите до други страници и понатаму бараат интернет.']
        }
      },
      'general/settings':{
        title:'Пребарување, јазик и изглед',
        text:'Најдете нешто брзо и приспособете го AINOW како што сакате. Изборот важи за Образование, Бизнис и Развој.',
        open:'Отвори ги поставките',
        questions:{
          search:['Како брзо да најдам нешто?','Изберете „Пребарајте насекаде“ горе на страницата, или лупата на телефон, и напишете збор. Се пребарува целата апликација: водичите, промптовите, поимите, ВИ алатките, агентите, ситуациите и сѐ во Развој. Полето во еден список пребарува само во тој список.'],
          workspace:['Како да преминам од Образование во Бизнис или Развој?','Изберете „Простори“ горе на страницата, а потоа просторот што го сакате. На телефон тоа е копчето со девет точки.'],
          language:['Како да го сменам јазикот?','Изберете го глобусот горе на страницата, а потоа English, Македонски или Shqip. Истото може и во „Поставки“.'],
          dark:['Како да вклучам темна позадина?','Изберете ја месечината горе на страницата или отворете „Поставки“. Сонцето повторно ја вклучува светлата.'],
          menu:['Каде е менито на телефон?','Се отвора со трите линии горе десно. Затворете го со X или изберете страница.'],
          keyboard:['Може ли да користам AINOW со тастатура?','Да. Со Tab преминувате на следниот линк или копче, со Enter го отворате, а со Esc затворате прозорец. Со Ctrl + K, или Cmd + K на Mac, го отворате пребарувањето.']
        }
      },
      'general/problems':{
        title:'Кога нешто не работи',
        text:'Кратки одговори за најчестите проблеми.',
        questions:{
          empty:['Зошто списокот е празен?','Избришете ги зборовите во полето за пребарување и изберете „Исчисти филтри“. Списокот „Зачувано“ е празен додека не зачувате нешто со срцето.'],
          copying:['Зошто копирањето не работи?','Некои прелистувачи не го дозволуваат, особено кога AINOW е отворен од папка. Означете го текстот, притиснете Ctrl + C, или Cmd + C на Mac, и вметнете го каде што ви треба.'],
          outside:['Зошто се отвора друга веб-страница?','Линковите до ВИ апликации и извори водат до страниците на нивните издавачи. Тие имаат свои правила, цени и регистрација. AINOW не ве најавува таму.']
        }
      }
    }
  };

  const sq={
    intro:'Udhëzime të shkurtra për çdo pjesë të AINOW. Zgjidhni një temë ose shkoni drejt te një pyetje.',
    general:'Pyetje të përgjithshme',
    example:'Një shembull',
    check:'Çfarë të kontrolloni',
    questions:'Pyetje dhe përgjigje',
    topics:{
      'edu/intro':{
        title:'Hapat e parë te Arsimi',
        text:'Çfarë ofron Arsimi dhe ku ta gjeni.',
        open:'Hap hapësirën Arsimi',
        questions:{
          order:['A duhet t’i lexoj të gjithë kapitujt me radhë?','Jo. Nëse IA-ja është e re për ju, filloni me kapitullin e parë. Përndryshe hapni kapitullin që ju duhet. Çdo kapitull ka listën e vet të temave, prandaj mund të shkoni drejt te njëra prej tyre.'],
          kept:['A e ruan Arsimi punën time?','Jo. Ai mban mend vetëm gjuhën dhe pamjen. Promptin që ju pëlqen kopjojeni në dokumentin tuaj, kurse testin ose detyrën e shtëpisë ruajeni si PDF.']
        }
      },
      edu:{
        title:'Përgatitni material për një orë mësimi',
        text:'Nga qëllimi mësimor te materiali për klasën tuaj.',
        open:'Hap promptet',
        steps:[
          ['Vendosni çfarë duhet të mësojnë nxënësit','Shkruani një fjali: çfarë do të dinë të shpjegojnë ose të bëjnë nxënësit në fund? Shënoni klasën dhe sa kohë keni.'],
          ['Zgjidhni një prompt dhe ndryshoni të dhënat','Hapni “Prompte” dhe zgjidhni për kë është dhe për cilën lëndë. Vendosni temën tuaj, klasën dhe kohëzgjatjen e orës. Shkruani edhe në cilën gjuhë duhet të jetë përgjigjja.'],
          ['Kopjojeni në aplikacionin tuaj me IA','Zgjidhni “Kopjo” dhe ngjiteni tekstin në aplikacionin me IA që përdorni. Lexojeni përgjigjen dhe kërkoni ndryshime derisa t’i përshtatet klasës suaj.'],
          ['Kontrollojeni si mësues','Kontrolloni faktet, nivelin, udhëzimet dhe përgjigjet. Mos vendosni emra ose të dhëna të tjera personale të nxënësve.']
        ],
        example:'Vepro si mësues i shkencave të natyrës. Planifiko një orë mësimi 30-minutëshe për ciklin e ujit për klasën e 6-të. Përfshi një objektiv, një shpjegim pesëminutësh, një aktivitet në çifte dhe tri pyetje përfundimtare. Përdor gjuhë të thjeshtë, pa pajisje të posaçme. Përgjigjet e sakta vendosi në një pjesë të veçantë për mësuesin.',
        check:'A mund të përfundojnë aktivitetet në 30 minuta? A shpjegohen saktë avullimi dhe kondensimi? A mund të përgjigjen nxënësit nga ajo që dëgjuan në orë? Përgjigjet për mësuesin nuk duhet të jenë në fletën e nxënësve.',
        questions:{
          tests:['A ka teste dhe detyra shtëpie të gatshme?','Po, për temën e IA-së. Hapni “Burime”, zgjidhni temat dhe numrin e pyetjeve, kontrolloni pyetjet, pastaj printojeni fletën ose ruajeni si PDF.'],
          students:['A mund t’ua jap nxënësve menjëherë atë që ka shkruar IA-ja?','Lexojeni më parë. Kontrolloni përmbajtjen, vështirësinë dhe përgjigjet e sakta, dhe hiqni shënimet për mësuesin. Ndiqni rregullat e shkollës suaj për aplikacionet me IA.'],
          counts:['Pse ndryshon numri i prompteve kur ndryshoj gjuhën?','Promptet janë shkruar veçmas në anglisht, maqedonisht dhe shqip. Janë tri koleksione të ndryshme, jo përkthime të një liste.']
        }
      },
      'biz/intro':{
        title:'Hapat e parë te Biznesi',
        text:'Gjeni një kërkesë të gatshme për IA-në, plotësojeni për rastin tuaj dhe kopjojeni në një aplikacion me IA, për shembull ChatGPT.',
        open:'Hap hapësirën Biznesi',
        steps:[
          ['Zgjidhni nga të filloni','Promptet janë kërkesa të gatshme për një detyrë, për shembull një email ose një përmbledhje. Agjentët i japin IA-së një rol. Te “Situata” u përgjigjeni disa pyetjeve dhe merrni një kërkesë për rastin tuaj. Te “Ndërtuesi” shkruani kërkesën tuaj.'],
          ['Plotësojeni për rastin tuaj','Hapni një prompt dhe plotësoni pjesën “Plotësoni për rastin tuaj”, ose zgjidhni “Redakto tekstin”. Shkruani për kë është, çfarë doni dhe sa i gjatë duhet të jetë. Mos vendosni të dhëna konfidenciale.'],
          ['Kopjojeni në një aplikacion me IA','Zgjidhni “Kopjo” ose një aplikacion poshtë tekstit, për shembull ChatGPT ose Gemini. AINOW e kopjon tekstin dhe e hap atë aplikacion. Atje ngjiteni në fushë (në kompjuter me Ctrl+V) dhe dërgojeni. Përgjigjen e merrni në atë aplikacion.'],
          ['Kontrolloni përgjigjen dhe ruani atë që funksionon','Kontrolloni emrat, datat dhe premtimet para se të dërgoni diçka. Nëse prompti është i mirë, shtypni zemrën pranë tij dhe do ta gjeni te “Të ruajtura”.']
        ],
        example:'Shkruaj një email që njofton një klient se dërgesa shtyhet nga e marta në të enjten. Si arsye jep kontrollin përfundimtar të cilësisë, prano që ndryshimi i krijon shqetësim dhe ofro një bisedë të shkurtër. Më pak se 120 fjalë. Përdor ton profesional dhe mos shpik kompensim ose premtime.',
        check:'A janë të sakta datat? A shpjegohet ndryshimi pa fakte ose premtime të shpikura? A është i qartë hapi tjetër? Lexojeni mesazhin sikur të ishit klienti.',
        questions:{
          edited:['A e ruan “Ruaj” tekstin që kam ndryshuar?','Jo. “Ruaj” e mban origjinalin në listën tuaj. Nëse e keni ndryshuar tekstin, kopjojeni ose zgjidhni “Shto te shënimet” para se ta mbyllni.'],
          language:['Pse disa tekste janë në anglisht?','Shumë nga tekstet e gatshme janë shkruar në anglisht. Megjithatë mund t’i përdorni: shtoni një fjali si “Përgjigju në shqip.” Pastaj lexojeni me kujdes përgjigjen, sepse cilësia ndryshon nga gjuha në gjuhë.']
        }
      },
      'biz/features':{
        title:'Çfarë gjeni te Biznesi',
        text:'Shkurt për promptet, agjentët, situatat dhe Ndërtuesin.',
        questions:{
          agent:['Cili është dallimi mes një prompti dhe një agjenti?','Prompti kërkon një rezultat, për shembull një email. Agjenti i jep aplikacionit me IA një rol dhe rregulla për gjithë bisedën. Përdoreni kur keni disa pyetje për të njëjtën temë.']
        }
      },
      'biz/situations':{
        title:'Përgjigjuni pyetjeve dhe merrni një kërkesë për rastin tuaj',
        text:'Situatat ndihmojnë në momente më të vështira në punë, për shembull një bisedë e vështirë ose një aplikim për punë.',
        open:'Hap situatat',
        steps:[
          ['Zgjidhni një situatë','Hapni “Situata” dhe zgjidhni atë që është më afër rastit tuaj. Kërkoni me një fjalë ose zgjidhni një kategori.'],
          ['Përgjigjuni pyetjeve','Ato shfaqen një nga një, kurse teksti juaj plotësohet ndërsa përgjigjeni. Më vonë mund t’i ndryshoni përgjigjet.'],
          ['Zgjidhni një version','“I shkurtër” është një prompt që mund ta përdorni menjëherë. “I plotë” shpjegon më shumë. “Hap pas hapi” ju jep disa prompte që përdoren njëri pas tjetrit.'],
          ['Kopjoni tekstin','Zgjidhni “Kopjo”, ngjiteni tekstin në aplikacionin tuaj me IA dhe kontrolloni përgjigjen para se ta përdorni.']
        ],
        example:'Situata: “Përgatituni për një bisedë të vështirë”. Përgjigjet tuaja: një klient, dërgesa vonohet, doni ta ruani marrëveshjen, doni të flisni drejtpërdrejt. Prompti i gatshëm e pyet IA-në si të filloni, çfarë duhet të thoni dhe si ta mbyllni mirë.',
        check:'A e përshkruan teksti saktë rastin tuaj? Në vend të emrave shkruani role, për shembull “klient” në vend të emrit të firmës.',
        questions:{
          several:['Si përdoret “Hap pas hapi”?','Kopjoni promptin e parë dhe prisni përgjigjen. Pastaj kopjoni promptin tjetër në të njëjtën bisedë, e kështu deri në fund.']
        }
      },
      'biz/builder':{
        title:'Krijoni tekstin tuaj te Ndërtuesi',
        text:'Pesë hapa të shkurtër. Teksti për aplikacionin tuaj me IA krijohet ndërsa shkruani.',
        open:'Hap Ndërtuesin',
        steps:[
          ['Detyra','Shkruani çfarë duhet të bëjë IA-ja, për kë është dhe çfarë duhet të përmbajë një përgjigje e mirë. Vetëm ky hap është i detyrueshëm.'],
          ['Stili','Zgjidhni si duhet të duket përgjigjja, tonin dhe dëshirat, për shembull “Mbaje të shkurtër”. Çdo gjë këtu mund të mbetet bosh.'],
          ['Materiali','Shtoni kontekstin, rregullat dhe një shembull të një përgjigjeje të mirë. Sa më shumë di IA-ja për situatën tuaj, aq më e mirë është përgjigjja.'],
          ['Roli','Plotësojeni vetëm nëse tekstin do ta përdorni vazhdimisht, për shembull si udhëzime për një projekt në aplikacionin tuaj me IA. Përndryshe shkoni te hapi i fundit.'],
          ['Kopjimi','Zgjidhni “Kopjo tekstin” dhe ngjiteni në aplikacionin tuaj me IA. “Ruaj si tekst” ju jep një skedar.']
        ],
        example:'Detyra: ktheji shënimet e mia të takimit në një përmbledhje të shkurtër me vendime dhe hapat e ardhshëm. Stili: listë, ton miqësor, “Mbaje të shkurtër”. Materiali: jemi një ekip me pesë veta, mos përmend emra.',
        check:'Lexoni “Teksti për aplikacionin tuaj me IA” para se ta kopjoni. A do ta kuptonte detyrën dikush që nuk ju njeh? Provojeni një herë me material të vërtetë, pastaj kthehuni dhe përmirësojeni.',
        questions:{
          runs:['A i përgjigjet Ndërtuesi pyetjes sime?','Jo. Ai përgatit tekstin. Përgjigjja vjen nga aplikacioni me IA ku e ngjitni.'],
          draft:['Çfarë ndodh kur e mbyll faqen?','Teksti mbetet në këtë shfletues dhe hapet përsëri herën tjetër. Për ta mbajtur si skedar ose për ta çuar në një kompjuter tjetër, zgjidhni “Ruaj një kopje” dhe atje “Hap një kopje të ruajtur”.'],
          over:['Si të filloj një tekst të ri?','Zgjidhni “Nis nga e para”. Nëse e bëtë gabimisht, zgjidhni menjëherë “Rikthe tekstin”.']
        }
      },
      'biz/saved':{
        title:'Shënimet dhe elementet e ruajtura',
        text:'Mbani atë që do t’ju duhet përsëri.',
        open:'Hap cilësimet',
        steps:[
          ['Ruani me zemrën','Zgjidhni zemrën te një prompt, agjent ose situatë. Elementi mbetet në listën “Të ruajtura” në menynë e asaj faqeje.'],
          ['Shkruani te “Shënime”','Hapni “Shënime” nga menyja ose me butonin lart në faqe. Gjithçka ruhet ndërsa shkruani. “Shto te shënimet” pranë një teksti e vendos atje për ju.'],
          ['Herë pas here ruani një kopje','Te “Cilësimet” zgjidhni “Ruaj një kopje” pranë Biznesit. Skedari përmban elementet e ruajtura, draftin e Ndërtuesit dhe shënimet.']
        ],
        example:'Çdo javë u përgjigjeni klientëve në të njëjtën mënyrë. Ruajeni promptin me zemrën. Te “Shënime” mbani tekstin tuaj përfundimtar dhe datën kur e keni kontrolluar për herë të fundit.',
        check:'A ka në shënime emra ose të dhëna konfidenciale? Kushdo që përdor këtë shfletues mund t’i lexojë.',
        questions:{
          remove:['Si të heq diçka nga “Të ruajtura”?','Zgjidhni zemrën edhe një herë.'],
          other:['A shihen shënimet e Biznesit te Zhvillimi?','Jo. Biznesi dhe Zhvillimi kanë shënime dhe elemente të ruajtura të ndara.']
        }
      },
      'biz/shortcuts':{
        title:'Shkurtoret e tastierës',
        text:'Kërkoni, hapni shënimet ose mbyllni një dritare pa maus.',
        questions:{
          silent:['Pse shkurtorja nuk bën asgjë?','Tastet / dhe ? nuk funksionojnë ndërsa shkruani në një fushë. Shtypni Esc për të dalë nga fusha dhe provoni përsëri. Në Mac përdorni Cmd në vend të Ctrl.']
        }
      },
      'biz/tools':{
        title:'Aplikacione me IA sipas kategorive',
        text:'Aplikacione të kompanive të tjera për shkrim, imazhe, përkthim e të tjera. Lidhjet hapen në një skedë të re.',
        questions:{
          price:['A paguhen këto aplikacione?','Disa kanë një version falas, të tjerat kërkojnë pagesë ose regjistrim. Para se të përdorni një aplikacion, shikoni çmimet dhe rregullat në faqen e tij.']
        }
      },
      dev:{
        title:'Hapat e parë te Zhvillimi',
        text:'Mësoni si funksionojnë aplikacionet me IA, pastaj provoni diçka të vogël në aplikacionin tuaj.',
        open:'Hap udhëzuesin',
        steps:[
          ['Lexoni kapitujt e parë','Hapni “Udhëzuesi” dhe filloni nga fillimi. Kapitujt shpjegojnë me radhë si funksionon IA-ja, çfarë është një skill dhe si lidhet me shërbime të tjera një aplikacion me IA.'],
          ['Hapni një shembull të gatshëm','Te “Skills”, “Connectors” ose “Rrjedha pune” hapni një element. Do të shihni çfarë bën, kush e ka botuar dhe kur është kontrolluar së fundi.'],
          ['Përdoreni në aplikacionin tuaj me IA','Kopjojeni tekstin dhe ngjiteni në aplikacionin tuaj me IA, ose ndiqni hapat në faqe. AINOW nuk instalon dhe nuk lidh asgjë për ju.'],
          ['Kontrolloni së pari një rezultat të vogël','Filloni me një detyrë të vogël dhe pa rrezik. Shihni nëse aplikacioni e përdori vërtet skill-in ose shërbimin para se t’i besoni më shumë.']
        ],
        example:'Doni që një aplikacion me IA t’jua korrigjojë letrat. Hapni një skill për korrigjim gjuhësor, kopjojeni dhe ngjiteni në fillim të një bisede të re. Pastaj ngjitni një letër të shkurtër dhe kërkoni korrigjime.',
        check:'A i ndoqi aplikacioni udhëzimet e skill-it? A e thotë letra ende atë që donit të thoshit? Krahasoni dy versionet para se të dërgoni të riun.',
        questions:{
          coding:['A duhet të di të programoj?','Jo për udhëzuesin dhe as për skills për shkrim e planifikim. Disa connectors dhe rrjedha pune janë për njerëz që përdorin tashmë një redaktues kodi.'],
          tool:['Cilin aplikacion me IA të zgjedh?','Hapni “Mjete me IA” dhe krahasoni për çfarë është i mirë secili aplikacion, çfarë i duhet dhe çfarë të kontrolloni. Radha në listë nuk është renditje sipas cilësisë.'],
          languages:['Pse disa elemente janë në anglisht?','Tekstet dhe përshkrimet nga botues të tjerë mbeten në gjuhën në të cilën janë shkruar. Udhëzuesi, rrjedhat e punës dhe kontrollet praktike janë në të tria gjuhët.'],
          updates:['A përditësohen listat vetvetiu?','Jo. Ato janë pjesë e AINOW dhe ndryshojnë vetëm me një version të ri. Prandaj te çdo element shkruhet kur është kontrolluar së fundi.']
        }
      },
      'dev/skills':{
        title:'Skills, connectors dhe rrjedhat e punës',
        text:'Tri gjëra të ndryshme që e ndihmojnë një aplikacion me IA të bëjë më shumë. Ja për çfarë shërben secila.',
        open:'Hap Skills',
        parts:[
          ['Një skill tregon si bëhet një detyrë','Është një tekst me udhëzime, për shembull si korrigjohet një letër ose si shkruhet një raport. E kopjoni në një bisedë të re ose e shtoni në aplikacionin tuaj me IA, nëse ai mbështet skills.'],
          ['Një connector hap rrugën drejt një shërbimi','Me një connector aplikacioni juaj me IA mund të përdorë një shërbim tjetër, për shembull skedarët tuaj, një kalendar ose një projekt kodi. Shumica e connectors përdorin MCP, një standard të përhapur për lidhje. E vendosni dhe jepni lejen në aplikacionin tuaj me IA, jo te AINOW.'],
          ['Rrjedha e punës është plan për një punë','Aty shkruhet çfarë ju duhet, cilët janë hapat dhe çfarë të kontrolloni në fund. Hapat i ndiqni ju, kurse aplikacioni me IA ju ndihmon.']
        ],
        example:'Puna: përgjigje ndaj pyetjeve të klientëve. Skill-i tregon si shkruhet një përgjigje e sjellshme. Connector-i i mundëson aplikacionit me IA t’i lexojë mesazhet. Rrjedha e punës jep radhën: lexo, shkruaj një draft, kontrollo, dërgo.',
        check:'Cila nga të triat ju duhet vërtet? Shpesh mjafton një skill. Shtoni një connector vetëm kur aplikacionit me IA i duhen informacione që nuk mund t’i shohë dhe jepini sa më pak leje.',
        questions:{
          unused:['Pse aplikacioni me IA nuk e përdor skill-in ose connector-in tim?','Ruajtja e një elementi te AINOW nuk e instalon atë. Kontrolloni në aplikacionin tuaj me IA nëse është aktivizuar dhe nëse ka leje. Pastaj kërkoni diçka që mund të bëhet vetëm me atë skill ose me atë shërbim.'],
          runs:['A e kryen AINOW rrjedhën e punës për mua?','Jo. Rrjedha e punës është plan që e lexoni dhe e ndiqni. AINOW e ruan dhe e përgatit tekstin, kurse puna bëhet në aplikacionin tuaj me IA.'],
          safe:['A është i sigurt një skill ose connector nga lista?','AINOW nuk jep garanci për to. Lexojeni para se ta përdorni. Shihni kush e ka botuar, çfarë lejesh kërkon dhe kur është kontrolluar së fundi. Mos vendosni kurrë fjalëkalime ose çelësa në një skill, bisedë ose pamje ekrani.']
        }
      },
      'dev/skill-builder':{
        title:'Bëni skill-in tuaj',
        text:'Katër hapa të shkurtër. Skill-i merr formë ndërsa shkruani dhe në fund e shkarkoni.',
        open:'Hapni Ndërtuesin e skills',
        steps:[
          ['Detyra','Jepini skill-it një emër dhe thoni çfarë bën dhe kur duhet ta përdorë IA-ja. Më e rëndësishme është pjesa kur duhet ta përdorë: sipas saj vendos aplikacioni juaj me IA.'],
          ['Hapat','Shkruani si bëhet detyra, nga një hap në çdo rresht. Mund të thoni çfarë nevojitet në fillim dhe të shtoni skedarë, për shembull një shabllon ose një listë çmimesh.'],
          ['Rezultati','Përshkruani një rezultat të mirë, shtoni një shembull nëse keni dhe zgjidhni rregullat që janë të rëndësishme për ju, për shembull “Nuk shpik asgjë”.'],
          ['Shkarkimi','Gjeni aplikacionin tuaj në faqe, shkarkoni skedarin për të dhe ndiqni hapat. Çdo aplikacion ka butonin e vet, sepse jo të gjitha e kërkojnë skedarin të paketuar njësoj.']
        ],
        example:'Pas çdo mbledhjeje shkruani një përmbledhje. Skill-i i lexon shënimet tuaja dhe jep gjithmonë të njëjtat pjesë: vendimet, tabelën e detyrave dhe pyetjet e hapura. Ky shembull është gati në faqe. Zgjidhni “Shënime nga mbledhja” dhe përshtateni për punën tuaj.',
        check:'Provojeni skill-in me një detyrë për të cilën është bërë, me një të ngjashme për të cilën nuk është bërë dhe me një ku mungon diçka. Në rastin e parë duhet të niset, në të dytin jo, dhe në të tretin duhet të pyesë.',
        questions:{
          install:['A e instalon AINOW skill-in për mua?','Jo. AINOW e krijon skedarin, kurse ju e shtoni në aplikacionin tuaj me IA.'],
          account:['A më duhet një llogari me pagesë?','Për Claude dhe Gemini mjafton llogaria falas, por Gemini kërkon të jeni së paku 18 vjeç. Sipas OpenAI, Skills në ChatGPT janë për llogaritë Business, Enterprise, Healthcare dhe Edu. Microsoft kërkon licencën me pagesë Copilot (Premium). Në çdo aplikacion tjetër skedarin SKILL.md mund ta bashkëngjitni në një bisedë.'],
          files:['A dërgohen diku skedarët e mi?','Jo. AINOW i vendos në skill në pajisjen tuaj. Ata dalin prej saj vetëm kur ta shtoni skill-in në një aplikacion me IA, prandaj mos shtoni skedarë me të dhëna private.'],
          change:['Si ta ndryshoj skill-in më vonë?','Teksti juaj mbetet në këtë shfletues. Ndryshojeni, shkarkojeni përsëri skedarin dhe shtojeni në aplikacion në vend të të vjetrit. Skedarët që keni shtuar duhet t’i zgjidhni përsëri pasi ta mbyllni faqen.'],
          language:['Në cilën gjuhë ta shkruaj skill-in?','Në gjuhën në të cilën punoni. Vetëm emri i dosjes shkruhet pa shkronjat ë dhe ç, sepse kështu kërkojnë aplikacionet.']
        }
      },
      'dev/practice':{
        title:'Kontrollet, tokenët dhe puna e ruajtur',
        text:'Kontrolloni çfarë keni mësuar, shihni sa tekst nxë modeli dhe ruani atë që ju duhet.',
        open:'Hap kontrollet praktike',
        steps:[
          ['Bëni një kontroll praktik','Hapni “Kontrolle praktike” dhe zgjidhni një. Ka tri pyetje të shkurtra. Menjëherë shihni nëse përgjigjja është e saktë dhe cilin kapitull ta lexoni përsëri.'],
          ['Shihni sa tekst nxë modeli','Hapni “Llogaritës tokenësh”, ngjitni tekstin dhe vendosni hapësirën e modelit tuaj. Një token është një copë e shkurtër teksti, për shembull një pjesë e fjalës.'],
          ['Ruani atë që ju duhet','Ruani një element me zemrën. Nëse ndryshoni një tekst, edhe versioni juaj mbetet në këtë shfletues. Gjithçka e gjeni te “Të ruajtura”.']
        ],
        example:'Doni t’i jepni aplikacionit tuaj me IA një raport të gjatë. Llogaritësi tregon rreth 12.000 tokenë, kurse modeli juaj ka vend për 8.000. Dërgojeni raportin në dy pjesë dhe kërkoni një përmbledhje për secilën.',
        check:'Rezultati është një vlerësim. Lini vend për përgjigjen dhe për bisedën e deritanishme.',
        questions:{
          read:['Çfarë bën shenja “E lexuar”?','Ju ndihmon të mbani mend çfarë keni lexuar. Mund ta zhbëni. Rezultatet e kontrolleve ruhen veçmas. Asnjëra prej tyre nuk është certifikatë.'],
          exact:['A është i saktë llogaritësi i tokenëve?','Jo plotësisht. Ai jep një vlerësim, sepse çdo model numëron pak ndryshe. Nëse aplikacioni juaj me IA e tregon numrin e saktë, vendoseni atë. Teksti juaj nuk dërgohet askund.']
        }
      },
      'general/prompt':{
        title:'Përdorni një prompt dhe kontrolloni përgjigjen',
        text:'Prompti është teksti që i jepni një aplikacioni me IA. Përdoret në të njëjtën mënyrë te Arsimi, Biznesi dhe Zhvillimi.',
        open:'Zgjidh një hapësirë',
        steps:[
          ['Zgjidhni një detyrë të vogël','Merrni diçka që mund ta kontrolloni vetë, për shembull një email të shkurtër, një plan mësimor ose një përmbledhje.'],
          ['Vendosni të dhënat tuaja','Lexojeni të gjithë promptin dhe zëvendësoni fjalët në kllapa. Tregoni për kë është, çfarë ju duhet dhe si duhet të duket përgjigjja.'],
          ['Kopjoni dhe ngjitni','Zgjidhni “Kopjo”, hapni aplikacionin tuaj me IA dhe ngjiteni tekstin. AINOW nuk dërgon asgjë dhe nuk e shkruan përgjigjen.'],
          ['Kontrolloni dhe përmirësoni','Kontrolloni faktet, emrat, datat dhe numrat. Nëse mungon diçka, tregoni saktësisht çfarë duhet ndryshuar, për shembull: “Mbaji të njëjtat fakte, por shkurtoje në 150 fjalë.”']
        ],
        example:'Shkruaj një ftesë për takimin me prindërit të enjten në orën 18:00 në bibliotekën e shkollës. Le të jetë miqësore dhe më e shkurtër se 80 fjalë. Mos shto asgjë që nuk është shkruar këtu.',
        check:'A janë të sakta dita, ora dhe vendi? A ka shtuar IA-ja diçka që nuk e keni kërkuar?',
        questions:{
          private:['Çfarë nuk duhet të vendos në një prompt?','Fjalëkalime, të dhëna personale të nxënësve, klientëve ose kolegëve dhe dokumente konfidenciale. Në vend të tyre përdorni emra të sajuar ose role.'],
          trust:['Si ta di nëse një përgjigje është e vërtetë?','Kërkojini faktet në një burim që i besoni, për shembull një faqe zyrtare ose një tekst shkollor. Hapini lidhjet që jep IA-ja, sepse mund të jenë të gabuara ose të sajuara. Ju përgjigjeni për atë që përdorni.']
        }
      },
      'general/saving':{
        title:'Ku ruhet puna juaj',
        text:'Në këtë shfletues, në këtë pajisje. AINOW nuk e dërgon askund. Për siguri, ose për të vazhduar në një kompjuter tjetër, ruani një kopje.',
        open:'Hap cilësimet',
        steps:[
          ['Ruani një kopje','Hapni “Cilësimet” dhe zgjidhni “Ruaj një kopje” pranë Biznesit ose Zhvillimit. Do të merrni një skedar me punën tuaj.'],
          ['Merreni skedarin me vete','Mbajeni aty ku i mbani skedarët e rëndësishëm, ose kalojeni në kompjuterin tjetër.'],
          ['Hapeni kopjen atje','Në kompjuterin tjetër hapni AINOW dhe “Cilësimet”, pastaj zgjidhni “Hap një kopje të ruajtur”. AINOW ju pyet para se të zëvendësojë diçka.']
        ],
        example:'Në punë shkruani shënime dhe doni të vazhdoni në shtëpi. Në punë ruani një kopje, merreni skedarin me vete dhe në shtëpi hapeni te “Cilësimet”. Dy kompjuterët nuk janë të lidhur, prandaj bëni të njëjtën gjë edhe kur ktheheni.',
        check:'Pasi ta hapni kopjen, shikoni shënimet. A është gjithçka aty? Mbajeni skedarin derisa të jeni të sigurt.',
        questions:{
          gone:['Pse nuk e shoh punën time?','Ajo lidhet me një shfletues dhe një adresë. Nuk do ta gjeni në një shfletues tjetër, në një dritare private, në një pajisje tjetër ose pasi të jenë fshirë të dhënat e shfletimit. Nëse keni një kopje të ruajtur, hapeni te “Cilësimet”.'],
          copy:['Cili është dallimi mes “Kopjo” dhe “Ruaj”?','“Kopjo” e merr tekstin që ta ngjitni diku tjetër. “Ruaj” e mban elementin në listën tuaj te AINOW. Asnjëra nuk instalon dhe nuk dërgon asgjë.'],
          offline:['A mund ta përdor AINOW pa internet?','Po. Shkarkoni të gjithë dosjen, mbajini të gjithë skedarët bashkë dhe hapni index.html. Nëse përdorni faqen në internet, hapeni hapësirën një herë dhe lëreni të hapur disa minuta që të ruhet për më vonë. Aplikacionet me IA dhe lidhjet te faqe të tjera gjithsesi kërkojnë internet.']
        }
      },
      'general/settings':{
        title:'Kërkimi, gjuha dhe pamja',
        text:'Gjeni shpejt atë që ju duhet dhe përshtateni AINOW sipas dëshirës. Zgjedhjet vlejnë për Arsimin, Biznesin dhe Zhvillimin.',
        open:'Hap cilësimet',
        questions:{
          search:['Si të gjej diçka shpejt?','Zgjidhni “Kërkoni kudo” lart në faqe, ose lupën në telefon, dhe shkruani një fjalë. Kërkohet në gjithë aplikacionin: te udhëzuesit, promptet, termat, mjetet me IA, agjentët, situatat dhe gjithçka te Zhvillimi. Fusha brenda një liste kërkon vetëm në atë listë.'],
          workspace:['Si të kaloj nga Arsimi te Biznesi ose Zhvillimi?','Zgjidhni “Hapësirat” lart në faqe dhe pastaj atë që doni. Në telefon është butoni me nëntë pika.'],
          language:['Si ta ndryshoj gjuhën?','Zgjidhni globin lart në faqe dhe pastaj English, Македонски ose Shqip. Mund ta bëni edhe te “Cilësimet”.'],
          dark:['Si ta aktivizoj sfondin e errët?','Zgjidhni hënën lart në faqe ose hapni “Cilësimet”. Dielli e kthen përsëri sfondin e çelët.'],
          menu:['Ku është menyja në telefon?','Hapet me tri vijat lart djathtas. Mbylleni me X ose zgjidhni një faqe.'],
          keyboard:['A mund ta përdor AINOW me tastierë?','Po. Me Tab kaloni te lidhja ose butoni tjetër, me Enter e hapni dhe me Esc mbyllni një dritare. Me Ctrl + K, ose Cmd + K në Mac, hapni kërkimin.']
        }
      },
      'general/problems':{
        title:'Kur diçka nuk funksionon',
        text:'Përgjigje të shkurtra për problemet më të shpeshta.',
        questions:{
          empty:['Pse lista është bosh?','Fshini fjalët në fushën e kërkimit dhe zgjidhni “Pastro filtrat”. Lista “Të ruajtura” mbetet bosh derisa të ruani diçka me zemrën.'],
          copying:['Pse nuk funksionon kopjimi?','Disa shfletues nuk e lejojnë, sidomos kur AINOW është hapur nga një dosje. Përzgjidhni tekstin, shtypni Ctrl + C, ose Cmd + C në Mac, dhe ngjiteni aty ku ju duhet.'],
          outside:['Pse hapet një faqe tjetër?','Lidhjet te aplikacionet me IA dhe burimet çojnë te faqet e botuesve të tyre. Ato kanë rregullat, çmimet dhe regjistrimin e vet. AINOW nuk ju identifikon atje.']
        }
      }
    }
  };

  window.AINOW_HELP_CONTENT={sections,en,mk,sq};
})();
