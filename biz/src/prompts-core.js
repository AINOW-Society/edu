(function () {
  'use strict';
  const AINOW = window.AINOW = window.AINOW || {}, exports = AINOW['src/prompts-core'] = {};
  const EVERYDAY = 'everyday', writtenIn = {macedonian: 'mk', albanian: 'sq'}, ownLibrary = {mk: 'macedonian', sq: 'albanian'};
  const first = ['day-1', 'day-10', 'day-17', 'day-50', 'day-73', 'day-33', 'day-82', 'day-65'];
  const suggested = {
    en: ['productivity/prod-1', 'business/b-1', 'writing/w-46', 'career/car-5', 'business/b-35', 'marketing/m-71', 'productivity/prod-12', 'business/b-5', 'hr/hr-13', 'career/car-85', 'writing/w-47', 'productivity/prod-33', 'career/car-8', 'business/b-2', 'productivity/prod-40', 'career/car-20', 'business/b-12', 'psychology/psy-39', 'productivity/prod-56', 'business/b-24', 'business/b-60', 'hr/hr-57', 'business/b-62', 'productivity/prod-96'],
    mk: ['macedonian/mk-1', 'macedonian/mk-38', 'macedonian/mk-60', 'macedonian/mk-74', 'macedonian/mk-42', 'macedonian/mk-10', 'macedonian/mk-82', 'macedonian/mk-71'],
    sq: ['albanian/sq-1', 'albanian/sq-100', 'albanian/sq-2', 'albanian/sq-36', 'albanian/sq-57', 'albanian/sq-83']
  };
  const topics = [
    {id: 'messages', title: {en: 'Messages and emails', mk: 'Пораки и е-маилови', sq: 'Mesazhe dhe emaile'}, text: {en: 'Reply to a complaint, remind politely, say no, apologise', mk: 'Одговор на поплака, потсетување, одбивање, извинување', sq: 'Përgjigje ndaj ankesës, kujtesë, refuzim, kërkimfalje'}},
    {id: 'meetings', title: {en: 'Meetings', mk: 'Состаноци', sq: 'Mbledhje'}, text: {en: 'Agenda, minutes from your notes, a short speech', mk: 'Дневен ред, записник од белешки, краток говор', sq: 'Rend dite, procesverbal nga shënimet, fjalim i shkurtër'}},
    {id: 'offers', title: {en: 'Offers and payments', mk: 'Понуди и плаќања', sq: 'Oferta dhe pagesa'}, text: {en: 'An offer from your price list, reminders for unpaid invoices', mk: 'Понуда според ценовник, потсетник за неплатена фактура', sq: 'Ofertë sipas listës së çmimeve, kujtesë për faturë të papaguar'}},
    {id: 'customers', title: {en: 'Customers', mk: 'Клиенти', sq: 'Klientë'}, text: {en: 'Frequent questions, online reviews, a short survey', mk: 'Чести прашања, рецензии на интернет, кратка анкета', sq: 'Pyetje të shpeshta, komente në internet, anketë e shkurtër'}},
    {id: 'marketing', title: {en: 'Marketing', mk: 'Маркетинг', sq: 'Marketing'}, text: {en: 'Posts for social networks, product descriptions, flyers', mk: 'Објави за социјални мрежи, описи на производи, летоци', sq: 'Postime për rrjetet sociale, përshkrime produktesh, fletushka'}},
    {id: 'people', title: {en: 'Team and hiring', mk: 'Тим и вработување', sq: 'Ekipi dhe punësimi'}, text: {en: 'Job adverts, interview questions, a fair shift schedule', mk: 'Огласи за работа, прашања за интервју, распоред за смени', sq: 'Shpallje pune, pyetje interviste, orar për ndërrimet'}},
    {id: 'documents', title: {en: 'Documents', mk: 'Документи', sq: 'Dokumente'}, text: {en: 'A long text on one page, a contract in plain words', mk: 'Долг текст на една страница, договор со обични зборови', sq: 'Tekst i gjatë në një faqe, kontratë me fjalë të thjeshta'}},
    {id: 'money', title: {en: 'Money and budget', mk: 'Пари и буџет', sq: 'Para dhe buxhet'}, text: {en: 'Monthly budget, price calculation, a short business plan', mk: 'Месечен буџет, пресметка на цена, краток бизнис-план', sq: 'Buxhet mujor, llogaritje çmimi, plan i shkurtër biznesi'}},
    {id: 'tables', title: {en: 'Tables and Excel', mk: 'Табели и Excel', sq: 'Tabela dhe Excel'}, text: {en: 'Formulas, fixing errors, tidy lists, the right chart', mk: 'Формули, поправка на грешки, уредни списоци, графикони', sq: 'Formula, rregullim gabimesh, lista të rregullta, grafikë'}},
    {id: 'language', title: {en: 'Translation and language', mk: 'Превод и јазик', sq: 'Përkthim dhe gjuhë'}, text: {en: 'Natural translation, corrections, a friendlier text', mk: 'Природен превод, поправка на текст, попријателски тон', sq: 'Përkthim i natyrshëm, korrigjim teksti, ton më miqësor'}},
    {id: 'planning', title: {en: 'Planning', mk: 'Планирање', sq: 'Planifikim'}, text: {en: 'Tasks by importance, your week, a choice, new ideas', mk: 'Задачи по важност, работна недела, избор, нови идеи', sq: 'Detyra sipas rëndësisë, java e punës, zgjedhje, ide të reja'}},
    {id: 'safety', title: {en: 'Safe use of AI', mk: 'Безбедна работа со ВИ', sq: 'Punë e sigurt me IA'}, text: {en: 'Spot a scam, remove personal data, check the facts', mk: 'Препознавање измама, лични податоци, проверка на факти', sq: 'Dallimi i mashtrimit, të dhëna personale, kontroll faktesh'}}
  ];

  const blanksIn = text => AINOWPromptText.fields(text).length;
  const prepare = (prompt, category) => category === EVERYDAY ? {...prompt, category} : {...prompt, category, language: writtenIn[category] || 'en', blanks: blanksIn(prompt.prompt)};
  function inLanguage(prompt, lang) {
    if (!prompt.topic) return prompt;
    const topic = topics.find(({id}) => id === prompt.topic), count = Math.max(...Object.values(prompt.tags).map(list => list.length));
    const names = [{id: topic.id, ...topic.title}, ...Array.from({length: count}, (_, index) => Object.fromEntries(Object.entries(prompt.tags).map(([code, list]) => [code, list[index]])))];
    return {...prompt, language: lang, title: prompt.title[lang], prompt: prompt.prompt[lang], tags: names.map(name => name[lang]).filter(Boolean), names, otherWords: [...Object.values(prompt.title), ...names.flatMap(name => Object.values(name))].filter(Boolean), blanks: blanksIn(prompt.prompt[lang])};
  }
  const isTopic = tag => topics.some(({id}) => id === tag);
  const nameOf = (prompt, tag) => prompt.names?.find(name => isTopic(tag) ? name.id === tag : Object.values(name).includes(tag));
  const hasTag = (prompt, tag) => Boolean(prompt.topic ? nameOf(prompt, tag) : prompt.tags?.includes(tag));
  function tagName(prompts, tag, lang) {
    for (const prompt of prompts) { const name = nameOf(prompt, tag); if (name) return name[lang] || tag; }
    return tag;
  }
  const byTitle = (a, b) => a.title.localeCompare(b.title);
  function suggestedOrder(lang) {
    const own = ownLibrary[lang], places = new Map([...first.map(id => EVERYDAY + '/' + id), ...(suggested[own ? lang : 'en']), ...suggested.en].map((id, index) => [id, index]).reverse());
    const rank = item => (item.category === EVERYDAY ? 0 : item.category === own ? 1000 : 2000) + (places.get(item.category + '/' + item.id) ?? (item.category === EVERYDAY ? 100 + Number(item.id.slice(4)) : 999));
    return (a, b) => rank(a) - rank(b) || byTitle(a, b);
  }
  const isExample = prompt => prompt.language === 'en' && prompt.category !== EVERYDAY;

  Object.assign(exports, {EVERYDAY, topics, ownLibrary, suggested, prepare, inLanguage, hasTag, tagName, byTitle, suggestedOrder, isExample});
})();
