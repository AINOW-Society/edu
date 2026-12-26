var DOCS_DATA = [
    {
        id: "intro",
        title: "Introduction",
        text: "Why schools need to understand AI, who this guide is for and how to use it.",
        items: [
            {
                id: "importance",
                title: "Why did we write this guide?",
                content: `<h2>Why did we write this guide?</h2>
                    <p>Artificial intelligence (AI) has entered schools too. Many teachers, pupils and parents are confused and do not know where to begin.</p>
                    <p>This guide explains what AI is, how to use it for your lessons and what to watch out for. You need no previous knowledge.</p>`
            },
            {
                id: "goals",
                title: "What will you learn?",
                content: `<h2>What will you learn?</h2>
                    <ul><li>What AI is, how it works and what it cannot do.</li><li>How to write a good prompt, with examples for lessons.</li><li>How to protect personal data and use AI honestly at school.</li><li>How to check whether what the AI wrote is true.</li></ul>`
            },
            {
                id: "target-audience",
                title: "Who is this guide for?",
                content: `<h2>Who is this guide for?</h2>
                    <ul><li><strong>Teachers</strong> who want to prepare lessons and tests more easily and spend less time on paperwork.</li><li><strong>Pedagogues, psychologists and special educators</strong> who help pupils, parents and colleagues with the new technology.</li><li><strong>Pupils</strong> who want AI to help them learn and still think for themselves.</li></ul>`
            },
            {
                id: "actuality",
                title: "Why now?",
                content: `<h2>Why now?</h2>
                    <p>Pupils already use ChatGPT, Gemini and Claude, often without anyone explaining to them how these apps work.</p>
                    <p>A ban does not teach them much. It helps more when they try AI together with you, see where it goes wrong and learn when not to use it.</p>`
            },
            {
                id: "how-to-use",
                title: "How to use this guide?",
                content: `<h2>How to use this guide?</h2>
                    <ul><li><strong>If AI is new to you,</strong> read the chapters in order. They are short.</li><li><strong>If you are looking for one thing,</strong> choose the topic from the contents or use the search.</li><li><strong>If you are preparing a lesson,</strong> take the examples from the chapters and the finished materials from “Resources”.</li></ul>`
            }
        ]
    },
    {
        id: "literacy",
        title: "AI literacy",
        text: "What you need to know about AI, and what to talk about with your pupils first.",
        items: [
            {
                id: "what-is-literacy",
                title: "What does AI literacy mean?",
                content: `<p>A person who can read and write can find their way with texts. With AI it is similar.</p>
                    <p>An AI-literate person:</p>
                    <ul>
                        <li>knows roughly how AI works</li>
                        <li>can use it for their own work</li>
                        <li>checks the answers</li>
                        <li>knows when it is better not to use it</li>
                    </ul>
                    <p>You do not need to know how to program.</p>`
            },
            {
                id: "youth-needs",
                title: "Pupils already use it",
                content: `<p>Many pupils already use AI for fun, for messages and for homework. Often nobody has told them what to watch out for.</p>
                    <p>These things happen most often:</p>
                    <ul>
                        <li>They believe a wrong answer because it is well written. AI can even make up a quotation or an author.</li>
                        <li>They hand in work that is not theirs.</li>
                        <li>They type in names, photos and marks, and do not know that the app may store and use them.</li>
                    </ul>
                    <p>So talk with them about this first, and only then about rules.</p>`
            },
            {
                id: "educational-priority",
                title: "What should pupils learn?",
                content: `<p>Four things are enough for a start:</p>
                    <ol>
                        <li><strong>To understand:</strong> what AI is and what it has learned from.</li>
                        <li><strong>To use:</strong> how to ask it for help with a real task.</li>
                        <li><strong>To check:</strong> whether the answer is true.</li>
                        <li><strong>To decide:</strong> what is honest, what is safe and what they should do themselves.</li>
                    </ol>`
            }
        ]
    },
    {
        id: "definition",
        title: "What is AI?",
        text: "What AI is in plain words, what it can do today and what is still only an idea.",
        items: [
            {
                id: "def-ai",
                title: "AI in plain words",
                content: `<p>Artificial intelligence (AI), as we use it today, is a program that has learned from many examples. From them it has kept what usually goes together, and it uses this to guess: which word comes next, what is in a picture, which song you might like.</p>
                    <p>It does not think like a person and has no experience of its own. It does not know your class, your school or your town unless you tell it.</p>
                    <div class="ainow-note">
                        <p><strong>Like a new colleague who has read a lot</strong></p>
                        <p>Imagine a colleague who has read thousands of books but has never been in a classroom. They can quickly write a lesson plan for you, but you know whether it will work with your pupils.</p>
                    </div>`
            },
            {
                id: "types-capability",
                title: "Three words you will hear",
                content: `<p>People often talk about AI as if it could do everything. That is why it helps to know three terms: narrow AI, general AI and super AI.</p>
                    <p>Only the first one exists. The other two are ideas about the future.</p>`
            },
            {
                id: "narrow-ai",
                title: "Narrow AI: the one we have",
                content: `<p>Narrow AI is made for certain kinds of work. All the apps we use today are like this.</p>
                    <ul>
                        <li><strong>What it can do:</strong> write a text, translate, recognise a plant in a photo or suggest a route.</li>
                        <li><strong>What it cannot do:</strong> work it has not learned. An app that learned only from pictures of plants will get birds wrong.</li>
                        <li><strong>And chatbots such as ChatGPT, Gemini or Claude?</strong> A chatbot is an app that you write to and that writes back. It writes about many topics, but it does not understand them the way a person does. That is why its answers must be checked.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Compare it with a scale</strong></p>
                        <p>A scale measures weight exactly, but it cannot tell you the time. It is not bad, it is just made for something else.</p>
                    </div>`
            },
            {
                id: "general-ai",
                title: "General AI: does not exist yet",
                content: `<p>General AI (AGI) would be a machine that can learn any kind of work, like a person.</p>
                    <ul>
                        <li><strong>What it could do:</strong> learn biology today, repair a bicycle tomorrow and run a club the day after, without being built for each of these separately.</li>
                        <li><strong>Does it exist?</strong> Most experts say no. Some companies say that it is already here, but there is no agreed way to check this.</li>
                        <li><strong>What to watch out for:</strong> when an advert says that its AI “thinks like a teacher” and “knows every subject”, that is an exaggeration.</li>
                    </ul>`
            },
            {
                id: "super-ai",
                title: "Super AI: only an idea",
                content: `<p>Super AI (ASI) would be cleverer than all people together.</p>
                    <ul>
                        <li><strong>Does it exist?</strong> No. We meet it in films, in books and in discussions among scientists.</li>
                        <li><strong>Why do people talk about it?</strong> They ask who would control such a machine and how it could be safe.</li>
                        <li><strong>What to tell your pupils:</strong> the apps we use today are not that. They make mistakes and we have to check them.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "functionality",
        title: "What AI can remember and understand",
        text: "Whether AI remembers what you told it, and whether it understands how you feel.",
        items: [
            {
                id: "reactive-machines",
                title: "Programs without memory",
                content: `<p>The oldest programs see only what is in front of them. They do not remember what happened before.</p>
                    <ul>
                        <li><strong>How they work:</strong> in the same situation they always do the same.</li>
                        <li><strong>A well-known example:</strong> in 1997 the computer Deep Blue beat the world chess champion Garry Kasparov. It calculated millions of possible moves from the position on the board.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Like a calculator</strong></p>
                        <p>When you type 5 + 5, a calculator always shows 10. It does not know what you calculated yesterday.</p>
                    </div>`
            },
            {
                id: "limited-memory",
                title: "Programs that remember for a short time",
                content: `<p>Almost all of today's apps are like this: chatbots, maps that show traffic jams, or a car that keeps its distance.</p>
                    <p>When you write “now make it shorter” to a chatbot, it knows what you mean, because it looks back at the earlier part of the conversation.</p>
                    <ul>
                        <li><strong>Learned beforehand:</strong> what it kept from many examples before you started to use it.</li>
                        <li><strong>Remembered now:</strong> what you wrote to it in this conversation. In a very long conversation it can lose the beginning. Some apps also keep a few things about you for later conversations. You can usually see and delete them in the settings.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Like a driver</strong></p>
                        <p>A driver learned the rules long ago. While driving they look in the mirror and remember for a moment that a car is coming from behind.</p>
                    </div>`
            },
            {
                id: "theory-of-mind",
                title: "Does AI understand feelings?",
                content: `<p>No. Researchers are trying to build programs that recognise how a person feels, but recognising is not the same as understanding.</p>
                    <p>When a chatbot writes “I understand how you feel”, it has put together words that fit. It feels nothing itself.</p>
                    <ul>
                        <li><strong>What it can do:</strong> notice words such as “I am afraid” and answer kindly.</li>
                        <li><strong>What it cannot do:</strong> know what is really happening to the child.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>In your classroom</strong></p>
                        <p>A pupil hands in an empty test. The app will suggest studying the lesson again. You see that the pupil is nervous, and you talk to them first.</p>
                    </div>`
            },
            {
                id: "self-awareness",
                title: "Does AI have a will of its own?",
                content: `<p>No, only in films. Today's AI does not know that it exists, has no wishes and does nothing because it wants to.</p>
                    <ul>
                        <li><strong>Why it seems different:</strong> it learned from texts written by people, so it writes “I think” and “I would like” as they do.</li>
                        <li><strong>What to say when a pupil asks:</strong> “It only puts sentences together. People tell it what to do.”</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Like a puppet on strings</strong></p>
                        <p>The puppet moves only when someone pulls the strings. AI also starts only when someone gives it a task.</p>
                    </div>`
            }
        ]
    },
    {
        id: "history",
        title: "History of AI",
        text: "From a question asked in 1950 to ChatGPT, in seven short stories.",
        items: [
            {
                id: "early",
                title: "1950: Can machines think?",
                content: `<p>In 1950 the British mathematician <strong>Alan Turing</strong> asked: “Can machines think?” He also suggested a test: if you cannot tell whether a person or a machine is writing to you, the machine has passed. Today this is called the Turing test.</p>`
            },
            {
                id: "birth",
                title: "1956: AI gets its name",
                content: `<p>In the summer of 1956 a small group of scientists met at Dartmouth College in the USA. John McCarthy had suggested the name for their meeting: <strong>artificial intelligence</strong>. The scientists believed that machines would soon be as clever as people.</p>`
            },
            {
                id: "winter-1",
                title: "1970s: The first disappointment",
                content: `<p>The computers were weak and the promises too big. When it became clear that machines could not do what had been promised, governments gave much less money for research. This time is called the <strong>AI winter</strong>.</p>
                    <div class="ainow-note">
                        <p><strong>What we can learn from it</strong></p>
                        <p>Today, too, some companies promise that their AI will replace a whole profession in a year. Ask what it can do now.</p>
                    </div>`
            },
            {
                id: "expert-systems",
                title: "1980s: Programs with rules",
                content: `<p>People wrote rules one by one, for example: “If the order has two disks, add a second cable.” Such programs were called <strong>expert systems</strong>. Companies used them, for example, to check whether an order for a computer was complete.</p>`
            },
            {
                id: "winter-2",
                title: "Late 1980s: Disappointed again",
                content: `<p>Programs with thousands of rules were expensive and hard to change. Whenever something changed, someone had to write new rules. Companies stopped paying for them, and there was less money for AI once more.</p>`
            },
            {
                id: "intelligent-agents",
                title: "1990s: Machines learn from examples",
                content: `<p>Computers became faster, and the internet brought a lot of data. Instead of writing rules, researchers more and more often let programs find for themselves what the examples have in common. In 1997 the computer Deep Blue beat the world chess champion. But it won mainly by calculating very fast, not by learning from examples.</p>`
            },
            {
                id: "ml-bigdata",
                title: "From 2010 until today: AI that writes and draws",
                content: `<p>Today's AI programs, called models, learn from a huge number of texts, pictures and recordings. In 2017 researchers at Google described a new way of building them, the <strong>transformer</strong>. The letter T in ChatGPT comes from it. ChatGPT appeared in November 2022. Since then anyone can ask AI for a text or an explanation in ordinary words.</p>`
            }
        ]
    },
    {
        id: "applications",
        title: "Everyday applications",
        text: "Where AI already works around you: health care, transport, media, banks, farming and entertainment.",
        items: [
            {
                id: "health",
                title: "Health",
                content: `<p>AI helps doctors look through many pictures and a lot of data. The doctor still decides.</p>
                    <ul>
                        <li><strong>X-rays and other pictures:</strong> the program marks places that the doctor should look at again. It can miss something or mark something harmless, so a doctor checks every picture.</li>
                        <li><strong>New medicines:</strong> AI helps researchers choose which substances are worth testing. The tests with people still take years.</li>
                    </ul>`
            },
            {
                id: "transport",
                title: "Traffic",
                content: `<p>AI helps us arrive faster and more safely, but the driver still watches the road.</p>
                    <ul>
                        <li><strong>The map on your phone:</strong> from the movement of many phones it works out where the traffic is standing still and suggests another way.</li>
                        <li><strong>The car:</strong> it warns you when you leave the lane, or brakes by itself. Cars without a driver work only in some cities in the world so far.</li>
                    </ul>`
            },
            {
                id: "media",
                title: "Videos and social networks",
                content: `<p>The app notices what you watch to the end and offers you more of the same.</p>
                    <ul>
                        <li><strong>TikTok, Instagram and YouTube:</strong> a program decides which video comes next. The aim is that you stay as long as possible.</li>
                        <li><strong>Netflix and Spotify:</strong> they suggest what people with a similar taste have chosen.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Like a shop assistant who remembers everything</strong></p>
                        <p>Imagine a shop assistant who sees what you stop to look at. Next time only such things lie in front of you. That is convenient, but you no longer see the rest.</p>
                    </div>`
            },
            {
                id: "finance",
                title: "Banks and payments",
                content: `<p>With AI, banks quickly notice when something is unusual.</p>
                    <ul>
                        <li><strong>Protection from fraud:</strong> if someone pays with your card in another country, the bank can stop the payment until you confirm it.</li>
                        <li><strong>Loans:</strong> a program can estimate whether a person will pay back a loan. It can be wrong or unfair, so ask a person at the bank to explain the decision.</li>
                    </ul>`
            },
            {
                id: "agriculture",
                title: "Farming",
                content: `<p>On some farms AI helps to see sooner what the plants need.</p>
                    <ul>
                        <li><strong>Photos from the air:</strong> a drone takes photos of the field. The program shows where weeds grow or where the plants are dry.</li>
                        <li><strong>The right day for the harvest:</strong> the program compares the weather forecast with the state of the crop and suggests when to harvest. The farmer knows the field and decides.</li>
                    </ul>`
            },
            {
                id: "entertainment",
                title: "Games, music and film",
                content: `<p>In games AI controls the opponents and the characters around you. In music and film it helps to clean up sound, change a background or make a picture. When something was made with AI, it is honest to say so.</p>`
            }
        ]
    },
    {
        id: "prompts",
        title: "How to write a good prompt",
        text: "How to write a clear prompt with four parts that lead to a better answer.",
        items: [
            {
                id: "what-is-prompt",
                title: "What is a prompt?",
                content: `<p>A <strong>prompt</strong> is the request or the question that you write in an AI app, for example ChatGPT. The more clearly you write what you need, the more useful the answer.</p>
                    <p>Check the answer all the same, because AI can be wrong even when the prompt is good.</p>
                    <div class="ainow-note"><p><strong>Like ordering in a restaurant</strong></p><p>If you tell the waiter “Bring me some food”, you may get a hot curry although you wanted a salad. If you say “I do not eat meat. A light salad without nuts, please”, you get what you need. It is the same with AI.</p></div>`
            },
            {
                id: "framework-structure",
                title: "The four parts of a good prompt",
                content: `<p>A good prompt usually has four parts. You do not need all four every time, but they help when the answer is not what you wanted.</p>
                    <div class="ainow-pairs">
                        <div class="ainow-note">
                            <p><strong>1. Situation</strong></p>
                            <p>Say what it is about and who it is for.</p>
                            <p><em>Example: “I am planning a 6th-grade lesson on fractions.”</em></p>
                        </div>
                        <div class="ainow-note">
                            <p><strong>2. Role</strong></p>
                            <p>Say who the AI should answer as.</p>
                            <p><em>Example: “You are an experienced math teacher.”</em></p>
                        </div>
                        <div class="ainow-note">
                            <p><strong>3. Task</strong></p>
                            <p>Say exactly what the AI should make.</p>
                            <p><em>Example: “Create 3 exercises with real-world examples.”</em></p>
                        </div>
                        <div class="ainow-note">
                            <p><strong>4. Rules</strong></p>
                            <p>Say how long, how simple and in what form the answer should be.</p>
                            <p><em>Example: “Use simple language. Format as bullet points.”</em></p>
                        </div>
                    </div>`
            },
            {
                id: "what-is-token",
                title: "How much text fits in?",
                content: `<p>AI divides a text into small parts called <strong>tokens</strong>. A token is a short word or a part of a longer one. The more text there is, the more tokens it has.</p>
                    <ul>
                        <li><strong>How many are there?</strong> Each app divides words in its own way. Macedonian and Albanian words usually take more tokens than English ones.</li>
                        <li><strong>Why does it matter?</strong> AI can look at only a limited amount of text at once. In a very long conversation it can lose what you wrote at the beginning. Repeat what matters or start a new conversation.</li>
                    </ul>
                    {{WIDGET:TOOL_TOKENS}}`
            }
        ]
    },
    {
        id: "agents",
        title: "AI agents",
        text: "How a program that only answers differs from one that also does things.",
        items: [
            {
                id: "what-is-agent",
                title: "What is an AI agent?",
                content: `<p>An ordinary chatbot answers you with text. An <strong>agent</strong> also does something: it opens pages, fills in a form, sends an invitation or writes in the calendar.</p>
                    <ul>
                        <li><strong>When a chatbot is enough:</strong> when you need a text, an idea or an explanation.</li>
                        <li><strong>When you need an agent:</strong> when something has to be done, for example finding a free date in three calendars and sending invitations.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Tell it how far it may go</strong></p>
                        <p>An agent can also book and pay. That is why you should add: “Ask me before you book or pay.”</p>
                    </div>`
            },
            {
                id: "how-agents-work",
                title: "How does an agent work?",
                content: `<p>An agent does not stop after one answer. It repeats these three steps until the work is done:</p>
                    <ol>
                        <li><strong>It plans:</strong> it divides the task into smaller steps.</li>
                        <li><strong>It acts:</strong> it opens a page, searches or writes something down.</li>
                        <li><strong>It checks:</strong> it looks at what it got. If a page does not open, it searches somewhere else.</li>
                    </ol>
                    <p>When it has finished, check its work as you would check a new colleague's.</p>`
            }
        ]
    },
    {
        id: "glossary",
        title: "Glossary",
        text: "Eight words that you will meet most often.",
        items: [
            {
                id: "glossary-list",
                title: "The most important words",
                content: `<ul>
                        <li><strong>Large language model (LLM):</strong> a program that has learned from many texts and writes text itself. ChatGPT, Gemini and Claude are built on such models.</li>
                        <li><strong>Machine learning:</strong> the computer learns from examples, so nobody has to write a rule for every case.</li>
                        <li><strong>Deep learning:</strong> machine learning with many layers of calculation.</li>
                        <li><strong>Hallucination:</strong> AI has written something made up, and it sounds certain.</li>
                        <li><strong>Natural language processing (NLP):</strong> everything that programs do with text and speech, for example translation.</li>
                        <li><strong>Token:</strong> a small part of a text, often a part of a word.</li>
                        <li><strong>RAG:</strong> AI first looks for the answer in the documents you gave it, and then writes.</li>
                        <li><strong>Embedding:</strong> the meaning of a text written as numbers. That is why a search for “trip” can also find a text that only says “excursion”.</li>
                    </ul>
                    <p>You will find many more words in the Glossary, each with a simple explanation.</p>`
            }
        ]
    },
    {
        id: "roadmap",
        title: "Bringing AI into the classroom",
        text: "Four steps for bringing AI into the classroom safely.",
        items: [
            {
                id: "roadmap-steps",
                title: "How to start at school",
                content: `<p>Go step by step. You do not have to do everything in one month.</p>
                    <ol>
                        <li><strong>Get to know it:</strong> read what AI can do, where it goes wrong and what must not be typed in.</li>
                        <li><strong>Try it yourself:</strong> write a lesson plan or an email with it before your pupils use it.</li>
                        <li><strong>Then with the pupils:</strong> in the first lesson let them look for mistakes in an answer written by AI.</li>
                        <li><strong>Agree on rules:</strong> before every task say what is allowed with AI and what is not.</li>
                    </ol>
                    <div class="ainow-note">
                        <p><strong>Check how old a pupil must be</strong></p>
                        <p>Every app has its own minimum age, and for younger pupils it often asks for a parent's consent. Read the terms and ask at your school before pupils sign in themselves.</p>
                    </div>`
            }
        ]
    },
    {
        id: "architecture",
        title: "How AI comes to an answer",
        text: "What happens between your question and the answer, and why AI can be wrong.",
        items: [
            {
                id: "ai-architecture",
                title: "From question to answer",
                content: `<p>When you write a question, three things happen:</p>
                    <ol>
                        <li><strong>It takes in the text:</strong> it divides it into small parts (tokens) and turns them into numbers.</li>
                        <li><strong>It calculates:</strong> from what it has learned it works out what fits best.</li>
                        <li><strong>It writes:</strong> it puts the answer together word by word. Among the words that fit, it does not always choose the same one.</li>
                    </ol>
                    <p>That is why the same question in two chats can give you two different answers.</p>
                    <div class="ainow-note">
                        <p><strong>Like a librarian who never leaves the library</strong></p>
                        <p>They have read a great deal and answer quickly. But what happened in your town this morning they know only if someone tells them.</p>
                    </div>`
            },
            {
                id: "how-models-work",
                title: "AI guesses the next word",
                content: `<p>This is the most important thing in the whole guide: <strong>AI does not look up the answer in a book. It guesses which word fits best next.</strong></p>
                    <ul>
                        <li><strong>While it learns:</strong> the model goes through a huge number of texts and remembers which words go together.</li>
                        <li><strong>While it answers:</strong> word by word it adds what fits your question best.</li>
                    </ul>
                    <p>That is why an answer can sound excellent and still be wrong.</p>
                    <div class="ainow-note">
                        <p><strong>Like the keyboard on your phone</strong></p>
                        <p>When you type “See you”, the phone offers “tomorrow”. AI does the same, only much better and for whole texts.</p>
                    </div>`
            },
            {
                id: "model-types-detail",
                title: "What can different models do?",
                content: `<p>Each model is made for certain material: text, pictures, sound or several of them together.</p>
                    <h2>Models for text</h2>
                    <p>They read and write text. ChatGPT, Gemini, Claude and Copilot are built on such models.</p>
                    <h2>Models for pictures and video</h2>
                    <p>Some recognise what is in a picture, for example a plant. Others make a new picture from a description, for example Midjourney, and some also make short videos. These are two different tasks: a program that only draws cannot tell you which plant is in your photo.</p>
                    <h2>Models for speech and music</h2>
                    <p>They turn speech into text, read a text aloud or make music. Examples are Whisper and Suno.</p>
                    <h2>Models for several kinds together</h2>
                    <p>They take text, pictures and sound in the same conversation. You can photograph a diagram on the blackboard and ask for an explanation. They are called <strong>multimodal</strong>, and most well-known chat apps work this way today.</p>`
            },
            {
                id: "core-concepts-detail",
                title: "Why does it forget, and why does it change its answer?",
                content: `<p>Three terms explain this.</p>
                    <h2>Tokens</h2>
                    <p>AI divides the text into small parts. A token is a short word or a part of a word.</p>
                    <h2>Context window</h2>
                    <p>This is how much text AI can look at at once. If a conversation or a document is longer, a part is left out. Give it long documents in parts and ask about one part at a time.</p>
                    <h2>Temperature</h2>
                    <p>This setting decides how much the answers may differ. When it is low, the answers are alike, which suits tables and code. When it is high, they vary more, which suits ideas and stories. A low temperature does not mean that the answer is true. In most chat apps you do not see this setting.</p>`
            }
        ]
    },
    {
        id: "prompt-advanced",
        title: "More ways to a better answer",
        text: "Three ways to get better answers: give AI a role, show it examples and ask it to explain its steps.",
        items: [
            {
                id: "prompt-patterns",
                title: "Three ways to a better answer",
                content: `<h2>Give AI a role</h2>
                    <p>Say who it should be. This changes the words and the tone, but it knows no more than before.</p>
                    <p><em>“You are a kind kindergarten teacher. Explain what gravity is.”</em></p>
                    <h2>Show it two or three examples</h2>
                    <p>AI copies the pattern you show. If you want quiz questions that look like yours, show it two or three of your own.</p>
                    <p><em>“river: noun, run: verb, quiet: ?”</em></p>
                    <h2>Ask for the steps</h2>
                    <p>When it gives you only the result, you cannot see where a mistake is. Ask it to show the calculation as well.</p>
                    <p><em>“Solve it step by step and show the calculation.”</em></p>`
            },
            {
                id: "prompt-structure",
                title: "A pattern you can copy",
                content: `<p>When the request is longer, write each part on a new line:</p>
                    <pre>Role: You are a biology teacher.
Situation: Grade 8, 26 pupils, they are learning about the cell.
Task: Write five revision questions.
Rules: No more than two sentences per question. In Macedonian.</pre>`
            }
        ]
    },
    {
        id: "memory-rag",
        title: "Memory, your documents and tools",
        text: "What AI remembers, how it answers from your document and what else it can do.",
        items: [
            {
                id: "memory-types",
                title: "What does the app remember?",
                content: `<ul>
                        <li><strong>This conversation:</strong> it remembers what you wrote in it. A new conversation usually starts from the beginning.</li>
                        <li><strong>Your settings:</strong> in some apps you can write once, for example, “I teach grade 3”, and it applies to every new conversation.</li>
                        <li><strong>Earlier conversations:</strong> some apps also remember things about you from earlier conversations and use them in new ones.</li>
                        <li><strong>Your documents:</strong> some apps answer from documents that you have added.</li>
                    </ul>
                    <p>Look in the settings to see what the app keeps, and delete what should not stay there.</p>`
            },
            {
                id: "rag",
                title: "An answer from your own document",
                content: `<p>If you ask how absences are excused at your school, AI gives general advice, because it does not know your school's rules.</p>
                    <p>Add the document and write: “Answer only from this document and tell me on which page it says so.” AI then first looks for the right place and only then writes. This is called <strong>RAG</strong>.</p>
                    <div class="ainow-note">
                        <p><strong>Like an open-book test</strong></p>
                        <p>The pupil does not guess from memory but finds the place in the book. There are fewer wrong answers, but still check what matters.</p>
                    </div>`
            },
            {
                id: "tool-usage",
                title: "When AI uses other programs",
                content: `<p>Some apps can also open pages and use other programs.</p>
                    <ul>
                        <li><strong>Only reading:</strong> they search the internet or compare prices. The risk here is small.</li>
                        <li><strong>Changing something:</strong> they send messages, write in a calendar or delete files. Before such a step, read what will be sent, changed or deleted, and allow it only then.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "safety-limits",
        title: "Limitations and safety",
        text: "What AI cannot do, which mistakes are common and what you should never type in.",
        items: [
            {
                id: "limitations-detail",
                title: "What can AI not do?",
                content: `<ul>
                        <li><strong>It does not know whether something is true:</strong> it writes what sounds right. Some apps search the internet, but open the source even then.</li>
                        <li><strong>It can make mistakes when it calculates:</strong> for the average of marks use a calculator or a spreadsheet.</li>
                        <li><strong>It does not know your day:</strong> what your class is like and what happened today, it knows only if you tell it.</li>
                        <li><strong>It has no feelings:</strong> “I am happy to help” is just a polite sentence.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Like a pupil who speaks well but has not studied</strong></p>
                        <p>The answer sounds certain. Only when you ask “How do you know that?” do you see whether the pupil really knows.</p>
                    </div>`
            },
            {
                id: "failure-modes",
                title: "Three common mistakes",
                content: `<h2>It makes things up</h2>
                    <p>It can name a date, a book or a quotation that does not exist. Check important facts somewhere else. Experts call this a hallucination.</p>
                    <h2>It repeats prejudices</h2>
                    <p>It learned from texts written by people. That is why in its stories the principals are often men and the cleaners women. Tell it what you want to be different.</p>
                    <h2>It agrees with you</h2>
                    <p>If there is a mistake in your question, it often accepts it. Asked “Why is Lake Ohrid the youngest lake in Europe?”, it may give three reasons, although the lake is one of the oldest. Ask neutrally instead: “How old is Lake Ohrid?”</p>`
            },
            {
                id: "best-practices",
                title: "Four good habits",
                content: `<ul>
                        <li><strong>Say exactly what you want:</strong> who the text is for, how long it should be and in what tone.</li>
                        <li><strong>Go step by step:</strong> first ask for a plan, then for the introduction, then for the rest.</li>
                        <li><strong>Read it before you use it:</strong> every text from AI is a draft. Your name stands under it.</li>
                        <li><strong>Use another program for numbers:</strong> a calculator and a spreadsheet do not guess.</li>
                    </ul>`
            },
            {
                id: "safety-rules",
                title: "Safety",
                content: `<div class="ainow-note is-problem">
                        <p><strong>Never type this in</strong></p>
                        <p>Real names of pupils, personal identification numbers, diagnoses, addresses, passwords and confidential documents.</p>
                    </div>
                    <ul>
                        <li><strong>Health, law and money:</strong> AI can explain a term, but make the decision with a professional.</li>
                        <li><strong>Pupils:</strong> check the minimum age for the app and whether a parent has to agree.</li>
                        <li><strong>If something goes wrong:</strong> take a picture of the screen and tell the person responsible at your school.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "performance-design",
        title: "Quality, speed and cost",
        text: "How to judge an answer, how to get it sooner and what happens in the app.",
        items: [
            {
                id: "optimization",
                title: "Less text, a better answer",
                content: `<p>The more text you send, the longer you wait. In some apps you can then also ask fewer questions, because they limit how much you can use them in a given period.</p>
                    <ul>
                        <li><strong>Send only what is needed:</strong> for questions about one lesson you do not need the whole textbook, only the pages with that lesson.</li>
                        <li><strong>Do not ask the same thing twice:</strong> save a good answer in your notes.</li>
                        <li><strong>Start a new conversation for a new topic:</strong> then the old messages do not get in the way.</li>
                    </ul>`
            },
            {
                id: "evaluation",
                title: "How do you judge an answer?",
                content: `<ul>
                        <li><strong>Is it true?</strong> Check names, numbers and dates in another source.</li>
                        <li><strong>Does it answer the question?</strong> Sometimes everything is true, but it is not what you asked.</li>
                        <li><strong>How long do you wait?</strong> Some apps let you choose between a faster model and a slower but more thorough one. For a short task the faster one is enough.</li>
                        <li><strong>What does it cost?</strong> Free versions usually limit how much you can use them. The more thorough models are often only in the paid version.</li>
                    </ul>
                    <p>When you compare two apps, give them the same task.</p>`
            },
            {
                id: "system-design",
                title: "What happens in the app?",
                content: `<h2>In a chatbot</h2>
                    <ol>
                        <li>You write a question.</li>
                        <li>The app sends it to the model.</li>
                        <li>The model puts an answer together.</li>
                        <li>You read it and check it.</li>
                    </ol>
                    <h2>In an agent</h2>
                    <ol>
                        <li>You give it a goal.</li>
                        <li>It makes a plan.</li>
                        <li>It uses a program and looks at the result.</li>
                        <li>It repeats this until the goal is reached.</li>
                    </ol>`
            }
        ]
    },
    {
        id: "agent-advanced",
        title: "How an agent works step by step",
        text: "One example from start to finish, and the forms in which you can ask for an answer.",
        items: [
            {
                id: "agent-execution",
                title: "An example: three buses for the trip",
                content: `<p>You write: “Find three buses with 50 seats from Skopje to Ohrid for 12 May, with prices.” The agent works like this:</p>
                    <ol>
                        <li>It reads the goal and notes when the work is done: three offers with prices.</li>
                        <li>It searches the internet and opens the page of a bus company.</li>
                        <li>It writes down the first offer.</li>
                        <li>It checks what is still missing and plans the next step.</li>
                        <li>It stops when it has all three and shows them to you.</li>
                    </ol>
                    <p>The clearer the goal, the easier it is for the agent to know when to stop. “Find something for the trip” is not clear enough.</p>`
            },
            {
                id: "output-formats",
                title: "What should the answer look like?",
                content: `<p>You can say what form you want:</p>
                    <ul>
                        <li><strong>Plain text:</strong> for a letter, a message or an explanation.</li>
                        <li><strong>A table:</strong> for a timetable, a comparison or a list.</li>
                        <li><strong>Markdown:</strong> text with marks. Stars around a word mean that it should be bold. If you see them in Word, you can delete them.</li>
                        <li><strong>JSON:</strong> ordered data for another program. You will rarely need it.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "future-principles",
        title: "The future and the basic rules",
        text: "What comes next, and how to tell AI to behave like a good helper.",
        items: [
            {
                id: "future-directions",
                title: "What comes next?",
                content: `<p>Nobody knows exactly. These four directions can already be seen:</p>
                    <ul>
                        <li><strong>AI that does tasks:</strong> it not only answers but also opens pages, fills in forms and sends messages. Such programs are called agents.</li>
                        <li><strong>AI on your own device:</strong> smaller models work on a phone or laptop without the internet. The text then does not have to be sent to a company's server.</li>
                        <li><strong>Talking and showing:</strong> you speak to AI and show it something with the camera, and it answers almost at once.</li>
                        <li><strong>AI in other programs:</strong> you find it in email, in text editors and on your phone, not only in a separate app.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Remember the phone</strong></p>
                        <p>Once it was only for calls. Today it is also a camera, a map and a bank. AI is slowly becoming a part of many programs too, so it is worth learning now how to check it.</p>
                    </div>`
            },
            {
                id: "strict-rules",
                title: "How does a good helper behave?",
                content: `<p>A good helper does these four things. AI does not always do them by itself, so ask it to:</p>
                    <ul>
                        <li><strong>It keeps to the request:</strong> it does not add things you did not ask for.</li>
                        <li><strong>It asks when something is missing:</strong> if you forgot the date, it asks before it writes the letter.</li>
                        <li><strong>It checks its work:</strong> it reads the answer once more before you get it.</li>
                        <li><strong>It admits when it does not know:</strong> “I have no reliable information” is a good answer.</li>
                    </ul>
                    <p>Write this to it: “If something is missing, ask me. If you are not sure, say so.” Then still check what matters.</p>`
            },
            {
                id: "system-template",
                title: "Instructions that always apply",
                content: `<p>In the settings of many apps you can write instructions that apply to every conversation. For example:</p>
                    <pre>I teach Macedonian in grade 7.
Write in Macedonian, in short sentences.
If something is missing, ask me before you start.
If you are not sure, say so.
Do not make up facts or sources.</pre>`
            },
            {
                id: "summary",
                title: "If you remember only one thing",
                content: `<div class="ainow-note">
                        <p><strong>AI guesses. You decide.</strong></p>
                        <p>Tell it clearly what you want, give it correct facts and check what it has written.</p>
                    </div>`
            }
        ]
    },
    {
        id: "school-context",
        title: "Schools in North Macedonia and the region",
        text: "Several languages in one class, pupils' data, and lessons without the internet.",
        items: [
            {
                id: "local-landscape",
                title: "Several languages in one school",
                content: `<p>In many schools children speak another language at home. AI can help, but you know what each child will understand.</p>
                    <ul>
                        <li><strong>Write the language in the request:</strong> “Answer in Albanian, for grade 6.”</li>
                        <li><strong>A translation for parents:</strong> before you send it, give it to someone who knows the language well.</li>
                        <li><strong>No internet at home:</strong> print an answer from AI and give the task on paper, for example to find the mistakes in it.</li>
                    </ul>`
            },
            {
                id: "prompting-cyrillic-latin",
                title: "Macedonian, Albanian and English",
                content: `<p>AI sometimes mixes alphabets or switches to English. It helps to write this in your request:</p>
                    <ul>
                        <li>“Write only in Cyrillic.”</li>
                        <li>“Write in standard Albanian.”</li>
                        <li>“Use words that a pupil in grade 4 understands.”</li>
                        <li>“If you do not know a regulation, say that you do not know.”</li>
                    </ul>
                    <p>In Macedonian it sometimes uses Bulgarian or Serbian words. In Albanian it sometimes gets endings wrong or translates sentences word for word. So read the text before you hand it out. For literature and history, give it the text from the textbook your pupils use, because AI may not know what is in it.</p>`
            },
            {
                id: "data-institutional-care",
                title: "What must not be typed in?",
                content: `<p>Do not type in <strong>a full name, marks, a diagnosis, an address or a description of an event</strong> from which the child can be recognised.</p>
                    <ul>
                        <li><strong>Write this instead:</strong> “A pupil in grade 8 has missed many lessons since March.”</li>
                        <li><strong>Regulations and rights:</strong> AI is not a lawyer. Look at the official text or ask at your school.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>What about AINOW?</strong></p>
                        <p>What you write here stays on your device. Once you copy it into an AI app, the rules of that app apply.</p>
                    </div>`
            },
            {
                id: "using-ainow-offline",
                title: "Materials for a lesson without internet",
                content: `<p>AINOW also works without the internet. For a lesson you can prepare:</p>
                    <ul>
                        <li><strong>Tests, homework and lesson plans:</strong> in Resources, by age. Print them or save them as a Word file.</li>
                        <li><strong>Prompts:</strong> in Prompts, by subject and by the work you do.</li>
                        <li><strong>An explanation of a term:</strong> in the Glossary.</li>
                    </ul>
                    <p>Every prompt is only a beginning. Change it for your grade and your school.</p>`
            }
        ]
    },
    {
        id: "integrity-feedback",
        title: "Honest use and grading",
        text: "What to agree on with pupils, which tasks to set and what to do when a piece of work is not theirs.",
        items: [
            {
                id: "student-disclosure",
                title: "When should pupils say that they used AI?",
                content: `<p>Tell pupils <strong>before</strong> the task which apps are allowed and for what, for example for ideas or for spelling.</p>
                    <p>One sentence under the work is enough: “AI suggested the plan, I wrote the text and checked the dates.”</p>
                    <ul>
                        <li><strong>Responsibility:</strong> the pupil is always responsible for what is true.</li>
                        <li><strong>Important work:</strong> look at the plan, the sources and the first version in class.</li>
                        <li><strong>The same rules:</strong> agree with the other teachers, so that it is not different in every lesson.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>A ban alone does not help</strong></p>
                        <p>Then pupils use AI in secret. Show them what honest use looks like.</p>
                    </div>`
            },
            {
                id: "assessment-design",
                title: "Tasks that show what the pupil knows",
                content: `<p>AI easily writes a general essay. It is harder to replace the pupil when the task asks for:</p>
                    <ul>
                        <li><strong>Something from your town:</strong> “Compare two old photos of our street and explain them in class.”</li>
                        <li><strong>Traces of the work:</strong> notes, sources and the first version.</li>
                        <li><strong>An explanation aloud:</strong> two or three questions at the end.</li>
                        <li><strong>A mistake to find:</strong> why is this answer wrong?</li>
                    </ul>
                    <p>Give more points for the explanation and the sources, and fewer for a beautiful style.</p>`
            },
            {
                id: "feedback-human-loop",
                title: "When the work does not sound like the pupil",
                content: `<p>Talk first. Ask the pupil to explain the text and to show you the notes. Programs that claim to detect AI are often wrong, so they cannot be proof.</p>
                    <p>Then judge the text like any other:</p>
                    <ul>
                        <li><strong>Is it true?</strong> Which facts did the pupil check, and where?</li>
                        <li><strong>Is it clear?</strong> Does one thought follow from another?</li>
                        <li><strong>Whose voice is it?</strong> Which part did the pupil write alone, and how can you tell?</li>
                    </ul>`
            },
            {
                id: "whole-school-alignment",
                title: "The same rules for the whole school",
                content: `<p>It is best to have the rules on one page that parents understand too:</p>
                    <ul>
                        <li><strong>What is allowed:</strong> with two or three examples.</li>
                        <li><strong>What is not:</strong> handing in a text from AI as your own.</li>
                        <li><strong>What happens then:</strong> first a talk and another chance, only then a pedagogical measure.</li>
                        <li><strong>Help at home:</strong> what parents may do with AI and what they should leave to the child.</li>
                    </ul>
                    <p>Read the rules again every year, because the apps change.</p>`
            }
        ]
    },
    {
        id: "uni-study",
        title: "Studying with AI",
        text: "How to understand the material better and check what you know, without AI doing the learning for you.",
        items: [
            {
                id: "study-understand",
                title: "When you do not understand something",
                content: `<p>AI helps most when it explains what you are already reading. Attach the page from the textbook or insert the passage, and say exactly where you got stuck.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“I study economics, first year. Explain the elasticity of demand with an example from a small shop. Then ask me two questions, one by one, and wait for my answers.”</p>
                    </div>
                    <ul>
                        <li><strong>Say what you know:</strong> with “I understand the formula, but not why the result is negative” you get a better answer than with “explain”.</li>
                        <li><strong>Ask for another way:</strong> with an example, a comparison or a solved task.</li>
                        <li><strong>Compare with the textbook:</strong> if they differ, keep to the textbook and ask during office hours.</li>
                    </ul>`
            },
            {
                id: "study-notes",
                title: "Notes you can learn from",
                content: `<p>A summary written by AI is quickly read and quickly forgotten. First write your own, even a short one, and then let AI look for what is missing.</p>
                    <ol>
                        <li>After the lecture, write down the main ideas in your own words.</li>
                        <li>Insert them together with the material and ask: “What did I leave out, and what did I understand wrongly?”</li>
                        <li>Correct the notes yourself and check the changes in the material.</li>
                    </ol>
                    <div class="ainow-note">
                        <p><strong>Recordings and slides</strong></p>
                        <p>They belong to the lecturer. Ask before you upload a recording or somebody else’s slides to an AI app.</p>
                    </div>`
            },
            {
                id: "study-check",
                title: "Check what you know",
                content: `<p>Practice is worth more than reading again. Let AI ask, and answer without looking at your notes.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“Here is the material for the mid-term. Ask me ten questions, from easier to harder, one at a time. After each answer, tell me what is right and what is missing. At the end, list the topics I should repeat.”</p>
                    </div>
                    <ul>
                        <li><strong>Repeat after a few days:</strong> ask for new questions on the same topics.</li>
                        <li><strong>Calculate yourself:</strong> AI also makes mistakes in numbers and formulas, so check every step.</li>
                        <li><strong>Explain it aloud:</strong> if you can explain the topic without notes, you know it.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "uni-paper",
        title: "Seminar paper and thesis",
        text: "From the first idea to the last correction: what AI can help with and what has to stay yours.",
        items: [
            {
                id: "paper-topic",
                title: "From a topic to a question",
                content: `<p>“Tourism in Ohrid” is a topic for a whole book. A paper needs one question that you can answer with the sources and the time you have.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“I am writing a seminar paper of 15 pages about tourism in Ohrid. Suggest five narrow research questions. For each one, say which data I need and what could be a problem.”</p>
                    </div>
                    <p>Then decide yourself:</p>
                    <ul>
                        <li><strong>Are there sources?</strong> Look in the library before you choose.</li>
                        <li><strong>Will you manage in time?</strong> A survey takes longer than it seems.</li>
                        <li><strong>Does your mentor agree?</strong> Show the question before you start writing.</li>
                    </ul>`
            },
            {
                id: "paper-outline",
                title: "The outline and the first version",
                content: `<p>Ask AI for an outline, but do not take the first one. Ask for two different ones, compare them and make your own.</p>
                    <p>While you write, AI can help with:</p>
                    <ul>
                        <li><strong>Order:</strong> “Do these three chapters follow logically from one another?”</li>
                        <li><strong>Beginning:</strong> “Ask me five questions that will help me write the introduction.”</li>
                        <li><strong>Method:</strong> “What are the weak points of a survey with 40 participants?”</li>
                    </ul>
                    <div class="ainow-note is-problem">
                        <p><strong>What has to stay yours</strong></p>
                        <p>The claims, the analysis and the conclusion. You will have to defend every sentence, so do not leave in any that you could not explain yourself.</p>
                    </div>
                    <p>Keep the earlier versions and your notes. They show how the paper came about.</p>`
            },
            {
                id: "paper-feedback",
                title: "An opinion on your text",
                content: `<p>When the text is yours, let AI read it as a strict reader, not write it again.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“Read this chapter as a reviewer. List the five places where the arguments are weakest and explain why. Do not rewrite the text and do not add sources.”</p>
                    </div>
                    <ul>
                        <li><strong>Language:</strong> ask for a list of corrections with explanations. You decide about each of them.</li>
                        <li><strong>Meaning:</strong> after every correction, check that the sentence still says what you meant.</li>
                        <li><strong>Other people’s data:</strong> do not enter interviews, medical data or unpublished results without permission.</li>
                    </ul>`
            }
        ]
    },
    {
        id: "uni-sources",
        title: "Sources and citing",
        text: "Where to find reliable literature, how to spot an invented source and how to say that you used AI.",
        items: [
            {
                id: "sources-find",
                title: "Where to look for literature",
                content: `<p>An AI app is not a library. Let it help you find the right words to search with, and look for the sources here:</p>
                    <ul>
                        <li><strong>COBISS+:</strong> the shared catalogue of the libraries in North Macedonia, with books, articles and theses: <a href="https://mk.cobiss.net" target="_blank" rel="noopener noreferrer">mk.cobiss.net</a></li>
                        <li><strong>Repository of UKIM:</strong> articles, master’s theses and dissertations, many of them open to everyone: <a href="https://repository.ukim.mk" target="_blank" rel="noopener noreferrer">repository.ukim.mk</a></li>
                        <li><strong>Google Scholar:</strong> research papers from all over the world: <a href="https://scholar.google.com" target="_blank" rel="noopener noreferrer">scholar.google.com</a></li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“I am looking for literature about pupils’ motivation to read. Give me ten search terms in Macedonian and in English, from broader to narrower. Do not name any sources.”</p>
                    </div>
                    <p>Ask in the library of your faculty which databases of research papers you can use free of charge.</p>`
            },
            {
                id: "sources-check",
                title: "Check every source that AI names",
                content: `<p>AI can make up an author, a title and even a DOI, the permanent number of a paper. The invented source looks just like a real one.</p>
                    <ol>
                        <li>Search for the title, in quotation marks, in Google Scholar or COBISS+.</li>
                        <li>If there is a DOI, open it at <a href="https://doi.org" target="_blank" rel="noopener noreferrer">doi.org</a>. It has to lead to the same paper.</li>
                        <li>Compare the author, the year and the journal.</li>
                        <li>Open the paper and read the part that you cite. Even a real source may not say that.</li>
                    </ol>
                    <div class="ainow-note is-problem">
                        <p><strong>If you cannot find it, do not cite it</strong></p>
                        <p>One invented source is enough for the committee to lose trust in the whole paper.</p>
                    </div>`
            },
            {
                id: "sources-cite",
                title: "How to cite and how to mention AI",
                content: `<p>An AI app is not a source of facts. For a fact, cite the book or the paper in which you checked it. Mention AI when it helped with the work or when you quote its answer.</p>
                    <p>In APA style, a chat is listed like this:</p>
                    <div class="ainow-note">
                        <p><strong>Example</strong></p>
                        <p>OpenAI. (2026, March 14). <em>Interview questions about reading habits</em> [Generative AI chat]. ChatGPT. https://chatgpt.com/share/...</p>
                    </div>
                    <ul>
                        <li><strong>Other styles:</strong> Harvard, Chicago and MLA have their own form. Follow the instructions of your faculty.</li>
                        <li><strong>Help with the outline or the language:</strong> mention it in the introduction, in the part about the method, in a footnote or in the statement at the end.</li>
                        <li><strong>Official explanation:</strong> <a href="https://apastyle.apa.org/blog/cite-generative-ai-references" target="_blank" rel="noopener noreferrer">apastyle.apa.org</a></li>
                    </ul>`
            }
        ]
    },
    {
        id: "uni-honest",
        title: "Honest use at university",
        text: "What is allowed, how to say that you used AI and what you must not upload.",
        items: [
            {
                id: "honest-rules",
                title: "What is allowed?",
                content: `<p>It depends on the faculty, the subject and the task. What one professor allows, another may forbid. Ask before you start, preferably in writing.</p>
                    <p>In 2024 the Ss. Cyril and Methodius University in Skopje adopted a declaration about this. In short, it says:</p>
                    <ul>
                        <li>AI can support learning, but the author answers for the content.</li>
                        <li>It is not allowed to hand in work made with AI in a way that the professor or the assistant did not permit.</li>
                        <li>It is not allowed to copy text from AI without saying so.</li>
                        <li>Confidential data must not be entered in public tools.</li>
                    </ul>
                    <p>The whole text, in Macedonian: <a href="https://ukim.edu.mk/wp-content/uploads/2025/02/deklaracija-za-veshtachka-inteligencija-2024.pdf" target="_blank" rel="noopener noreferrer">Declaration of UKIM, 2024</a></p>
                    <div class="ainow-note">
                        <p><strong>Do you study at another university?</strong></p>
                        <p>Look for the rules on the website of your faculty or ask in the student office. If there are none, agree with your professor.</p>
                    </div>`
            },
            {
                id: "honest-statement",
                title: "A statement about using AI",
                content: `<p>A short statement at the end of the paper, or wherever your faculty asks for it, removes any doubt. Say which app you used, for what, and what you did yourself.</p>
                    <div class="ainow-note">
                        <p><strong>Example</strong></p>
                        <p>“In this paper I used ChatGPT (March 2026) to check the outline and correct the language. I found and read all the sources myself. The analysis and the conclusions are mine, and I answer for the content.”</p>
                    </div>
                    <p>Write only what is true. If AI translated a part of the text or processed data, say that too.</p>
                    <ul>
                        <li><strong>Save the chats:</strong> they will help you if somebody asks how you worked.</li>
                        <li><strong>Group work:</strong> agree at the beginning and write one statement for everyone.</li>
                    </ul>`
            },
            {
                id: "honest-data",
                title: "What you must not upload",
                content: `<p>What you enter in a public AI app leaves your computer and may be stored. In a thesis, this matters most when the data is about people.</p>
                    <ul>
                        <li><strong>Interviews and surveys:</strong> delete the names, the contacts and anything else by which somebody can be recognised.</li>
                        <li><strong>Patients, pupils and clients:</strong> do not enter their data, not even without names, until you have permission.</li>
                        <li><strong>Other people’s papers:</strong> do not upload a colleague’s paper or a text that you received for review.</li>
                        <li><strong>Unpublished results:</strong> ask your mentor and the co-authors.</li>
                    </ul>
                    <div class="ainow-note">
                        <p><strong>For researchers</strong></p>
                        <p>The guidelines of the European Commission say the same: AI cannot be an author, its use is stated openly, and the researcher answers for the results. <a href="https://research-and-innovation.ec.europa.eu/document/2b6cf7e5-36ac-41cb-aab5-0d32050143dc_en" target="_blank" rel="noopener noreferrer">Guidelines of the European Commission</a></p>
                    </div>`
            }
        ]
    },
    {
        id: "uni-teaching",
        title: "For professors and assistants",
        text: "Clear rules, tasks in which you see the student’s thinking, and what to do when you have doubts.",
        items: [
            {
                id: "teaching-rules",
                title: "Say what is allowed",
                content: `<p>Write the rule in the syllabus and repeat it in every task. A few sentences are enough, if they show what is allowed, what is not and what has to be stated.</p>
                    <div class="ainow-note">
                        <p><strong>Example for a seminar paper</strong></p>
                        <p>“You may use AI for ideas, for the outline and for language corrections. The text, the analysis and the choice of sources must be yours. At the end, state which app you used and for what.”</p>
                    </div>
                    <ul>
                        <li><strong>Same rules in the department:</strong> agree with your colleagues, so that students do not get confused.</li>
                        <li><strong>Equal conditions:</strong> do not ask for an app that has to be paid for.</li>
                        <li><strong>Grading:</strong> AI can help with the comments, but the grade is given by the teacher.</li>
                    </ul>`
            },
            {
                id: "teaching-tasks",
                title: "Tasks in which you see the student’s work",
                content: `<p>AI quickly writes a general essay. It is harder for it to replace a student when the task asks for:</p>
                    <ul>
                        <li><strong>Own material:</strong> data, observations or an example from the field.</li>
                        <li><strong>The way to the result:</strong> the outline, the first version and the list of checked sources.</li>
                        <li><strong>Judgement:</strong> “Find three mistakes in this answer by AI and prove them with literature.”</li>
                        <li><strong>A short talk:</strong> five minutes of questions about the paper.</li>
                    </ul>
                    <p>You do not have to start from zero. Look at <a href="#/prompts/lecturer">the prompts for lecturers</a>. There are ten, for example for a syllabus, tasks and assessment.</p>`
            },
            {
                id: "teaching-doubt",
                title: "When you doubt that the paper is the student’s",
                content: `<p>Programs that claim to recognise AI often make mistakes. In a study by Stanford University from 2023, such programs marked more than half of the essays by people who are not native speakers of English as written by AI. Their result is not proof.</p>
                    <ol>
                        <li>Check the sources. Invented ones are the easiest to prove.</li>
                        <li>Invite the student to a talk and ask about the method, the sources and the conclusion.</li>
                        <li>Ask for the earlier versions and the notes.</li>
                        <li>If the doubt remains, follow the procedure of your faculty.</li>
                    </ol>
                    <p>The study: <a href="https://hai.stanford.edu/news/ai-detectors-biased-against-non-native-english-writers" target="_blank" rel="noopener noreferrer">hai.stanford.edu</a></p>`
            }
        ]
    },
    {
        id: "uni-defence",
        title: "Exam and defence",
        text: "How to practise for an exam, prepare a presentation and be ready for the committee’s questions.",
        items: [
            {
                id: "defence-exam",
                title: "A plan until the exam",
                content: `<p>Start from the list of exam topics, not from the thickest textbook.</p>
                    <ol>
                        <li>Next to every topic, write: I know it, I partly know it, I do not know it.</li>
                        <li>Give AI the list, the date and the number of hours you have each day.</li>
                        <li>Ask for a plan with revision every third day and with one free day.</li>
                        <li>Change the plan yourself. You know best when you are tired.</li>
                    </ol>
                    <div class="ainow-note">
                        <p><strong>Questions from earlier exams</strong></p>
                        <p>If the professor has published them, practise with them. Ask AI for similar questions, not for answers.</p>
                    </div>`
            },
            {
                id: "defence-slides",
                title: "From a thesis to ten slides",
                content: `<p>The committee has read the thesis. At the defence it wants to see that you understand it.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“Here is the summary of my thesis. I have ten minutes. Suggest ten slides, each with one main idea and at most 20 words. Do not add anything that is not in the summary.”</p>
                    </div>
                    <ul>
                        <li><strong>Question, method, result:</strong> leave most of the time for the result.</li>
                        <li><strong>Numbers:</strong> compare every number on the slides with the thesis.</li>
                        <li><strong>Aloud and with a clock:</strong> practise at least three times in front of somebody.</li>
                    </ul>`
            },
            {
                id: "defence-questions",
                title: "Practise the committee’s questions",
                content: `<p>Let AI be the committee. Practise in the language in which you will defend the thesis.</p>
                    <div class="ainow-note">
                        <p><strong>Try this prompt</strong></p>
                        <p>“You are a member of the committee for my thesis. Ask me one question at a time about the method, the limitations and the conclusion. After each answer, tell me what was not clear. Be strict, but fair.”</p>
                    </div>
                    <p>Prepare short answers to the questions that are almost always asked:</p>
                    <ul>
                        <li>Why did you choose this topic and this method?</li>
                        <li>What would you do differently?</li>
                        <li>What is new in your thesis?</li>
                        <li>Where did you use AI, and how did you check the result?</li>
                    </ul>
                    <p>If you do not know the answer, say so and explain how you would look for it.</p>`
            }
        ]
    }
];
