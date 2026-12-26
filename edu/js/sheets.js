window.Sheets = (() => {
    const h = AINOWUi.markup;
    const t = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), (SHEET_TEXTS[I18n.lang] || SHEET_TEXTS.en)[key]);
    const count = (noun, amount) => AINOWUi.count(I18n.lang, noun, amount);
    const writing = { primary: 3, middle: 4, high: 6 };

    const small = text => /^\p{Lu}\p{Lu}/u.test(text) ? text : text[0].toLowerCase() + text.slice(1);
    const facts = (first, ...rest) => rest.reduce((line, text) => /[?!.]$/.test(line) ? `${line} ${text[0].toUpperCase()}${text.slice(1)}` : `${line}, ${small(text)}`, first);
    const note = kind => kind.includes('print-new-page') ? { 'data-note': t(kind.includes('is-key') ? 'page.you' : 'page.new') } : {};
    const module = (title, { meta, kind = '' }, ...parts) => h('div', { className: 'print-module' + kind, ...note(kind) }, h('h1', { className: 'print-module-title' }, title), meta ? h('p', { className: 'print-hint' }, meta) : null, ...parts);
    const minutes = plan => plan.steps.reduce((sum, step) => sum + step.minutes, 0);
    const section = (title, ...body) => h('div', { className: 'print-item' }, h('h2', { className: 'print-item-title' }, title), ...body);
    const row = (mark, text, kind = '') => h('p', { className: 'print-row' + kind }, h('b', null, mark), h('span', null, text));
    const bullets = (items, kind) => h('ul', kind ? { className: kind } : null, items.map(item => h('li', null, item)));
    const lines = amount => h('div', { className: 'print-lines', 'aria-hidden': 'true' }, Array.from({ length: amount }, () => h('i')));
    const passages = text => text.split(/\n+/).map(part => h('p', null, part));
    const html = content => h('div', { className: 'print-text', dangerouslySetInnerHTML: { __html: content } });
    const table = (kind, rows, names) => h('table', { className: kind }, names ? h('thead', null, h('tr', null, names.map(name => h('th', null, name)))) : null, h('tbody', null, rows.map(cells => h('tr', null, cells.map(cell => h('td', null, cell))))));
    const fields = (level, total) => h('div', { className: 'print-fields' }, [t('name'), t(level === 'high' ? 'class.high' : 'class'), t('date'), ...(total ? [t('pointsOf', { n: AINOWPlatform.number(I18n.lang, total) }), t('grade')] : [])].map(label => h('p', null, label)));

    const answering = {
        truth: () => h('p', { className: 'print-part print-spread' }, h('span', null, t('true')), h('span', null, t('false'))),
        choice: ({ options }, order, letters) => h('div', { className: 'print-options' + (options.some(option => option.length > 44) ? ' is-wide' : '') }, order.map((option, place) => row(letters[place] + '.', options[option], ' is-inner'))),
        match: ({ pairs }, order, letters) => table('print-match', pairs.map(([left], place) => [row(h('i', { className: 'print-gap' }), left, ' is-gap'), row(letters[place] + '.', pairs[order[place]][1], ' is-inner')])),
        open: ({ level }) => lines(writing[level])
    };

    const solving = {
        truth: ({ answer, why }) => [h('strong', null, t(String(answer)) + '.'), ' ', why],
        choice: ({ options, why }, order, letters) => [h('strong', null, `${letters[order.indexOf(0)]}. ${options[0]}`), ' (', why, ')'],
        match: ({ pairs, why }, order, letters) => [h('strong', null, t('key.match', { letters: pairs.map((_, place) => letters[order.indexOf(place)]).join(', ') })), ' ', why],
        open: ({ sample }) => [h('strong', null, t('key.sample')), ' ', sample]
    };

    const orderOf = (question, version) => question.options || question.pairs ? TestMaker.order(question, version) : [];

    function ask({ question, number }, letters, version) {
        const words = [h('strong', null, question.question), ' ', h('small', null, `(${count('points', TestMaker.points(question))})`)];
        return h('div', { className: 'print-item' },
            question.text ? [row(number + '.', question.text), h('p', { className: 'print-part' }, words)] : row(number + '.', words),
            answering[question.type](question, orderOf(question, version), letters));
    }

    function solve({ question, number }, letters, version) {
        return h('div', { className: 'print-item' }, row(number + '.', solving[question.type](question, orderOf(question, version), letters)),
            question.give ? [h('p', { className: 'print-part' }, t('key.give')), bullets(question.give, 'print-part')] : null);
    }

    function test(ids, { level, versions, answers }) {
        const letters = TestMaker.letters[I18n.lang] || TestMaker.letters.en, total = TestMaker.total(ids);
        const papers = (versions ? ['', 'B'] : ['']).map((version, place) => ({
            groups: TestMaker.arrange(ids, version),
            name: versions ? t('version', { letter: letters[place] }) : '',
            version
        }));
        const meta = name => name ? facts(t('level.' + level), name) : t('level.' + level);
        return [
            ...papers.map(({ groups, name, version }, place) => module(t('title.tests'), { meta: meta(name), kind: place ? ' print-new-page' : '' }, fields(level, total),
                groups.map(({ type, questions }) => [h('h2', { className: 'print-group' }, t('group.' + type)), questions.map(item => ask(item, letters, version))]))),
            ...(answers ? papers.map(({ groups, name, version }) => module(t('key'), { meta: meta(name), kind: ' is-key print-new-page' },
                groups.flatMap(({ questions }) => questions).map(item => solve(item, letters, version)))) : [])
        ].join('');
    }

    const place = field => field.lines ? lines(field.lines) : field.draw ? h('div', { className: 'print-space' }) : table('print-grid', field.rows, field.columns);
    const about = ({ level, topic }, ...more) => facts(t('topic.' + topic), t('level.' + level), ...more);

    function homework(sheet, { guidance, after }) {
        const plan = LESSON_DATA.find(item => item.homework === sheet.id);
        return [
            module(sheet.title, { kind: after ? ' print-new-page' : '' }, fields(sheet.level), h('p', null, sheet.intro), h('p', { className: 'print-hint' }, t('ai.' + sheet.ai)),
                sheet.read ? h('div', { className: 'print-box' }, h('h2', { className: 'print-label' }, sheet.read.title), passages(sheet.read.text)) : null,
                h('div', { className: 'print-steps' }, sheet.steps.map((text, index) => row(index + 1 + '.', text))),
                sheet.fields.map(field => h('div', { className: 'print-item' }, h('h2', { className: 'print-label' }, field.label), place(field)))),
            guidance ? module(`${t('teacher')}: ${sheet.title}`, { meta: about(sheet, t('work', { minutes: count('lasting', sheet.minutes) })), kind: ' is-key print-new-page' },
                section(t('goal'), h('p', null, sheet.goal)), section(t('good'), bullets(sheet.good)),
                section(t('points'), table('print-grid', sheet.points.map(([what, points]) => [what, count('points', points)]))),
                ['easier', 'harder', 'talk'].map(key => section(t(key), h('p', null, sheet[key]))),
                plan ? section(t('fits.lesson'), h('p', null, plan.title)) : null) : ''
        ].join('');
    }

    function lesson(plan, { along } = {}) {
        const sheet = HOMEWORK_DATA.find(item => item.id === plan.homework), pairs = plan.cards?.filter((_, index) => index % 2 === 0).map((card, index) => [card, plan.cards[index * 2 + 1] || '']);
        return [
            module(plan.title, { meta: about(plan, count('lasting', minutes(plan)), t('devices.' + plan.devices)), kind: ' is-key' },
                section(t('goals'), bullets(plan.goals)), section(t('need'), bullets(plan.need)),
                h('h2', { className: 'print-item-title' }, t('plan')),
                plan.steps.map(step => h('div', { className: 'print-item' }, row(count('lasting', step.minutes), [h('strong', null, step.title), h('br'), step.text], ' is-time'))),
                plan.answers ? section(t('solutions'), bullets(plan.answers)) : null,
                section(t('mistakes'), h('p', null, plan.mistakes)), section(t('longer', { minutes: count('lasting', minutes(plan)) }), h('p', null, plan.longer)),
                sheet ? section(t('fits'), h('p', null, sheet.title)) : null),
            pairs ? module(t('cards'), { meta: plan.title, kind: ' print-new-page' }, table('print-cards', pairs)) : '',
            plan.read ? module(plan.read.title, { kind: ' print-new-page' }, h('div', { className: 'print-read' }, passages(plan.read.text))) : '',
            along && sheet ? homework(sheet, { guidance: false, after: true }) : ''
        ].join('');
    }

    function guide(chapters) {
        return chapters.map((chapter, index) => module(chapter.title, { kind: index ? ' print-new-page' : '' }, chapter.items.map(topic => h('div', { className: 'print-item is-long' },
            h('h2', { className: 'print-item-title' }, topic.title),
            html(GuideView.body(topic).replace(/\{\{[^}]+\}\}/g, '').replace(/<(\/?)h([23])\b/g, (tag, close, level) => `<${close}h${+level + 1}`)))))).join('');
    }

    function prompts(lists) {
        const printed = new Set();
        return lists.map(({ title, prompts: all }, index) => {
            const fresh = all.filter(prompt => !printed.has(prompt));
            fresh.forEach(prompt => printed.add(prompt));
            return module(title, { kind: index ? ' print-new-page' : '' },
                fresh.length < all.length ? h('p', { className: 'print-hint' }, t('repeated', { n: all.length - fresh.length })) : null,
                fresh.map(prompt => h('div', { className: 'print-item' }, h('h2', { className: 'print-item-title' }, prompt.title), prompt.tags.length ? h('p', { className: 'print-hint' }, prompt.tags.join(', ')) : null, h('div', { className: 'print-prompt' }, prompt.text))));
        }).join('');
    }

    return { t, facts, minutes, test, homework, lesson, guide, prompts };
})();
