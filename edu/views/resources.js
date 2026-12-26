window.ResourcesView = {
    basics: ['what', 'true', 'privacy'],
    kinds: ['tests', 'homework', 'lessons', 'guide', 'prompts'],
    levels: ['primary', 'middle', 'high'],
    schoolLists: { primary: 'primary_lower', middle: 'primary_upper', high: 'secondary' },
    store: 'ainow_edu_resources',
    kind: 'tests',
    level: 'middle',
    follow: true,
    options: new Set(['answers', 'guidance']),
    chosen: { homework: null, lessons: null, guide: new Set(['intro']), prompts: new Set() },
    test: { topics: new Set(), amount: 10, turn: 0, dropped: new Set(), removed: new Set(), ids: [], edited: false, undo: null },

    actions: {
        choose: value => ResourcesView.choose(value),
        check: (value, box) => ResourcesView.check(value, box.checked),
        all: () => ResourcesView.chooseAll(true),
        clear: () => ResourcesView.chooseAll(false),
        swap: id => ResourcesView.swap(id),
        remove: id => ResourcesView.remove(id),
        back: () => ResourcesView.back(),
        again: () => ResourcesView.again(),
        look: () => ResourcesView.look(),
        save: () => ResourcesView.save(),
        word: () => ResourcesView.word(),
        print: () => ResourcesView.print()
    },

    t: (key, values) => Sheets.t(key, values),

    entries: { homework: () => HOMEWORK_DATA, lessons: () => LESSON_DATA },

    lists: {
        guide: () => Object.entries(Router.groups).flatMap(([group, ids]) => ids.filter(id => Router.chapter(id)).map(id => ({ id, group: I18n.t('guide.cat.' + group), label: Router.chapter(id).title }))),
        prompts: () => Object.entries(PromptsView.groups).flatMap(([group, ids]) => ids.map(id => ({ id, group: group === 'school' ? ResourcesView.t('lists.school') : AINOWNavigation.text(I18n.lang, group), label: ResourcesView.listName(id), note: AINOWUi.count(I18n.lang, 'prompts', ResourcesView.promptsFor(id).length) })))
    },

    listName(id) {
        const level = this.levels.find(name => this.schoolLists[name] === id);
        return level ? this.t('level.' + level) : PromptsView.audienceName(id);
    },

    promptsFor: id => PromptsView.all().filter(prompt => PromptsView.fits(prompt, id)),

    ownSheets: kind => ResourcesView.entries[kind]().filter(entry => entry.level === ResourcesView.level),

    setup() {
        return { ...this.test, level: this.level, open: this.options.has('open') };
    },

    current() {
        const own = this.entries[this.kind] ? this.ownSheets(this.kind) : [];
        return own.find(entry => entry.id === this.chosen[this.kind]) || own[0];
    },

    compose() {
        Object.assign(this.test, { ids: TestMaker.compose(this.setup()), edited: false, undo: null });
    },

    recall() {
        try {
            const saved = JSON.parse(localStorage.getItem(this.store));
            if (this.levels.includes(saved?.level)) this.level = saved.level;
            if (Array.isArray(saved?.options)) this.options = new Set(saved.options.filter(id => ['open', 'versions', 'answers', 'guidance', 'along'].includes(id)));
        } catch (_) {}
    },

    remember() {
        try { localStorage.setItem(this.store, JSON.stringify({ level: this.level, options: [...this.options] })); } catch (_) {}
    },

    topicAt(id) {
        const [level, topic] = String(id || '').split('-');
        return this.levels.includes(level) && (!topic || TestMaker.topics(level).includes(topic)) ? { level, topic } : null;
    },

    useLevel(level, topic) {
        this.level = level;
        if (topic) this.test.topics = new Set([topic]);
        else if (!TestMaker.topics(level).some(name => this.test.topics.has(name))) this.test.topics = new Set(this.basics);
        this.test.dropped.clear();
        this.test.removed.clear();
        if (this.follow) this.chosen.prompts = new Set([this.schoolLists[level]]);
        this.compose();
    },

    choose(value) {
        const [part, choice] = value.split(':');
        if (part === 'amount') {
            this.test.amount = Number(choice);
            Object.assign(this.test, { ids: TestMaker.adjust(this.setup(), this.test.ids), undo: null });
            this.refresh();
            return;
        }
        if (part === 'level') {
            this.useLevel(choice);
            this.remember();
        } else this.chosen[this.kind] = choice;
        this.redraw();
        this.showAddress();
    },

    showAddress() {
        const entry = this.current();
        if (!entry) return;
        try { history.replaceState(history.state, '', `#/resources/${this.kind}/${entry.id}`); } catch (_) {}
    },

    check(value, on) {
        const [part, id] = value.split(':'), list = part === 'topic' ? this.test.topics : part === 'option' ? this.options : this.chosen[this.kind];
        const again = part === 'topic' || id === 'open', edited = this.test.edited;
        list[on ? 'add' : 'delete'](id);
        if (again) this.compose();
        if (part === 'option') this.remember();
        if (part === 'pick') this.follow = false;
        this.refresh(again && edited ? this.t('recomposed') : '');
    },

    chooseAll(on) {
        if (this.kind === 'tests') {
            this.test.topics = new Set(on ? TestMaker.topics(this.level) : []);
            this.compose();
        } else {
            this.chosen[this.kind] = new Set(on ? this.lists[this.kind]().map(item => item.id) : []);
            this.follow = false;
        }
        this.redraw();
    },

    place(id) {
        return TestMaker.arrange(this.test.ids).flatMap(group => group.questions).find(item => item.question.id === id).number;
    },

    swap(id) {
        const ids = TestMaker.swap(this.test.dropped, this.setup(), this.test.ids, id);
        if (!ids) return;
        const next = ids[this.test.ids.indexOf(id)];
        Object.assign(this.test, { ids, edited: true, undo: null });
        this.refresh(this.t('swapped', { n: this.place(next) }));
        const button = document.querySelector(`[data-ui-action="swap"][data-ui-value="${next}"]`);
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({ block: 'nearest' });
    },

    remove(id) {
        const place = this.place(id), { ids, amount } = this.test;
        this.test.removed.add(id);
        Object.assign(this.test, { ids: ids.filter(item => item !== id), amount: ids.length - 1, edited: true, undo: { ids, amount, id, place } });
        this.refresh(this.t('removed', { n: place }));
        const rows = [...document.querySelectorAll('#resources-questions [data-ui-action="remove"]')];
        (rows[place - 1] || rows.at(-1) || document.getElementById('resources-questions-title')).focus({ preventScroll: true });
    },

    back() {
        const { undo } = this.test;
        if (!undo) return;
        this.test.removed.delete(undo.id);
        Object.assign(this.test, { ids: undo.ids, amount: undo.amount, undo: null });
        this.refresh(this.t('returned', { n: undo.place }));
        document.querySelector(`[data-ui-action="remove"][data-ui-value="${undo.id}"]`)?.focus({ preventScroll: true });
    },

    again() {
        if (!this.test.ids.length) {
            this.test.removed.clear();
            this.test.amount = 10;
        }
        this.test.turn += 1;
        this.test.dropped.clear();
        this.compose();
        this.refresh(this.t('changed'));
    },

    look() {
        const title = document.getElementById('ainow-paper-title');
        title.scrollIntoView({ block: 'start' });
        title.focus({ preventScroll: true });
    },

    intro() {
        const minutes = HOMEWORK_DATA.map(sheet => sheet.minutes);
        if (this.kind !== 'homework') return this.t('intro.' + this.kind);
        return minutes.length ? this.t('intro.homework', { from: Math.min(...minutes), to: Math.max(...minutes) }) : '';
    },

    draw(kind, id) {
        const ui = App.ui(), h = AINOWUi.markup, switched = document.activeElement?.closest?.('#view-resources .ainow-segments');
        if (!this.opened) this.recall();
        this.kind = this.kinds.includes(kind) ? kind : 'tests';
        const entry = this.entries[this.kind]?.().find(item => item.id === id), asked = this.kind === 'tests' ? this.topicAt(id) : null;
        if (entry) this.chosen[this.kind] = id;
        if (!this.opened || entry && entry.level !== this.level || asked) this.useLevel(entry?.level || asked?.level || this.level, asked?.topic);
        if (asked) try { history.replaceState(history.state, '', '#/resources/tests'); } catch (_) {}
        this.opened = true;
        document.getElementById('view-resources').innerHTML = String(h('div', { className: 'edu-resources' },
            ui.heading({ title: AINOWNavigation.text(I18n.lang, 'resources'), intro: this.intro() }),
            ui.segments({ label: this.t('kinds'), value: this.kind, items: this.kinds.map(name => ({ id: name, label: this.t(name), href: '#/resources/' + name })) }),
            h('div', { className: 'ainow-studio' },
                h('div', { className: 'edu-setup', id: 'resources-setup' }, this.steps(ui)),
                this.kind === 'tests' ? h('section', { className: 'edu-questions', id: 'resources-questions', 'aria-labelledby': 'resources-questions-title' }, this.questions(ui)) : null,
                h('div', { className: 'edu-bar' }, h('p', { id: 'resources-bar', 'aria-hidden': 'true' }), ui.button({ id: 'look', kind: 'secondary', label: this.t('show') })),
                ui.paper({
                    title: this.t('sheet.' + this.kind),
                    body: '<div id="resources-sheet"></div>',
                    actions: [{ id: 'save', icon: 'Download', label: this.t('save') }, { id: 'word', kind: 'secondary', label: this.t('word') }, { id: 'print', kind: 'secondary', icon: 'Printer', label: this.t('print') }],
                    note: this.t('hint'),
                    statusFirst: true
                }))));
        this.update();
        return switched ? { focus: options => document.querySelector('#view-resources .ainow-segments [aria-current="page"]')?.focus(options) } : undefined;
    },

    redraw() {
        App.keepFocus(() => { document.getElementById('resources-setup').innerHTML = this.steps(App.ui()).join(''); });
        this.refresh();
    },

    refresh(message) {
        if (this.kind === 'tests') for (const part of ['length', 'questions']) {
            const host = document.getElementById('resources-' + part);
            App.keepFocus(() => { host.innerHTML = [this[part](App.ui())].flat().join(''); });
        }
        this.update(message);
    },

    update(message) {
        const sheet = this.sheet(), host = document.getElementById('resources-sheet'), root = host.shadowRoot || host.attachShadow({ mode: 'open' });
        root.innerHTML = sheet ? ResourcePrinter.previewHtml(sheet, this.t('paper.' + this.kind)) : ResourcePrinter.emptyHtml(this.t('missing.' + this.kind));
        document.getElementById('resources-bar').textContent = sheet ? this.facts(sheet) : this.t('missing.' + this.kind);
        this.say([message, sheet ? [this.facts(sheet), this.whose(sheet)].filter(Boolean).join('\n') : this.t('missing.' + this.kind)].filter(Boolean).join('\n'));
    },

    group(ui, id, title, items, ...more) {
        const h = AINOWUi.markup;
        return h('section', null, h('h2', { id }, title), ui.checks({ labelledBy: id, items }), ...more);
    },

    option(id, note = this.t(id + '.note')) {
        return { id: 'option:' + id, label: this.t(id), note, checked: this.options.has(id) };
    },

    picks(ui, title, items, note) {
        const h = AINOWUi.markup, id = 'resources-picks', groups = [...new Set(items.map(item => item.group))];
        return h('section', null, h('h2', { id }, title),
            h('div', { className: 'edu-columns' }, groups.map(group => ui.checks({ label: group, labelledBy: group ? null : id, items: items.filter(item => item.group === group) }))),
            note ? h('p', null, note) : null,
            ui.actions({ items: [{ id: 'all', kind: 'secondary', label: this.t(this.kind === 'guide' ? 'all.guide' : 'all') }, { id: 'clear', kind: 'text', label: this.t('clear') }] }));
    },

    about(entry) {
        const more = this.kind === 'homework'
            ? [AINOWUi.count(I18n.lang, 'lasting', entry.minutes), this.t('needs.' + entry.ai)]
            : [this.t('devices.' + entry.devices), entry.cards && this.t('has.cards'), entry.read && this.t('has.read')];
        return Sheets.facts(this.t('topic.' + entry.topic), ...more.filter(Boolean));
    },

    same(entry) {
        if (!entry) return null;
        const h = AINOWUi.markup, plan = this.kind === 'homework' && LESSON_DATA.find(item => item.homework === entry.id), sheet = this.kind === 'lessons' && HOMEWORK_DATA.find(item => item.id === entry.homework);
        const links = [
            plan && { href: '#/resources/lessons/' + plan.id, label: this.t('same.lesson', { title: plan.title }) },
            sheet && { href: '#/resources/homework/' + sheet.id, label: this.t('same.homework', { title: sheet.title }) },
            TestMaker.topics(entry.level).includes(entry.topic) && { href: `#/resources/tests/${entry.level}-${entry.topic}`, label: this.t('same.tests') }
        ].filter(Boolean);
        return links.length ? h('section', null, h('h2', null, this.t('same')), h('ul', { className: 'edu-links' }, links.map(link => h('li', null, h('a', { href: link.href }, link.label))))) : null;
    },

    steps(ui) {
        const h = AINOWUi.markup, block = (title, ...body) => h('section', null, h('h2', null, title), ...body), entry = this.current();
        const who = () => block(this.t('level'), ui.choices({ label: this.t('level'), compact: true, chosen: 'level:' + this.level, options: this.levels.map(level => ({ id: 'level:' + level, label: this.t('level.' + level) })) }));
        const sheets = () => block(this.t('step.' + this.kind), ui.choices({
            label: this.t('step.' + this.kind),
            chosen: 'sheet:' + entry?.id,
            options: this.ownSheets(this.kind).map(item => ({ id: 'sheet:' + item.id, label: item.title, hint: this.about(item) }))
        }));
        const list = note => this.picks(ui, this.t('step.' + this.kind), this.lists[this.kind]().map(item => ({ ...item, id: 'pick:' + item.id, checked: this.chosen[this.kind].has(item.id) })), note);
        const also = items => this.group(ui, 'resources-also', this.t('step.also'), items);
        const along = () => {
            const sheet = HOMEWORK_DATA.find(item => item.id === entry?.homework);
            return sheet ? also([this.option('along', this.t('along.note', { title: sheet.title, minutes: AINOWUi.count(I18n.lang, 'lasting', sheet.minutes) }))]) : null;
        };
        return {
            tests: () => [who(), this.picks(ui, this.t('step.topics'), TestMaker.topics(this.level).map(topic => ({ id: 'topic:' + topic, label: this.t('topic.' + topic), checked: this.test.topics.has(topic) }))),
                h('section', { id: 'resources-length' }, this.length(ui)), also([this.option('versions'), this.option('answers')])],
            homework: () => [who(), sheets(), also([this.option('guidance')]), this.same(entry)],
            lessons: () => [who(), sheets(), along(), this.same(entry)],
            guide: () => [list()],
            prompts: () => [list(this.t('once'))]
        }[this.kind]();
    },

    length(ui) {
        const h = AINOWUi.markup, possible = TestMaker.possible(this.setup()), size = this.test.ids.length, amounts = [...new Set([...possible, ...(size ? [size] : [])])].sort((a, b) => a - b);
        const note = !TestMaker.topics(this.level).some(topic => this.test.topics.has(topic)) ? 'firstTopic' : possible.length < TestMaker.amounts.length ? 'moreTopics' : '';
        return [h('h2', { id: 'resources-length-title' }, this.t('step.length')),
            amounts.length ? ui.choices({ label: this.t('step.length'), compact: true, chosen: 'amount:' + size, options: amounts.map(amount => ({ id: 'amount:' + amount, label: AINOWPlatform.number(I18n.lang, amount) })) }) : null,
            note ? h('p', null, this.t(note)) : null,
            ui.checks({ labelledBy: 'resources-length-title', items: [this.option('open')] })];
    },

    questions(ui) {
        const h = AINOWUi.markup, items = TestMaker.arrange(this.test.ids).flatMap(group => group.questions), free = TestMaker.pool(this.setup()).length > items.length;
        const title = h('h2', { id: 'resources-questions-title', tabIndex: -1 }, this.t('questions')), again = ui.actions({ items: [{ id: 'again', kind: 'secondary', icon: 'Shuffle', label: this.t('again') }] });
        const undo = this.test.undo ? ui.notice({ text: this.t('removed', { n: this.test.undo.place }), action: { id: 'back', label: this.t('back') } }) : null;
        if (!items.length) return TestMaker.pool({ ...this.setup(), removed: null }).length ? [title, undo, h('p', null, this.t('allOut')), again] : [];
        return [title, h('p', null, this.t(free ? 'questions.note' : 'questions.only')), undo,
            h('ol', null, items.map(({ question, number }) => h('li', null,
                h('p', null, question.type === 'truth' ? this.t('ask.truth') + ' ' : null, question.text ? AINOWUi.excerpt(question.text, 90) + ' ' : null, question.question, h('small', null, this.t('topic.' + question.topic))),
                h('div', { className: 'edu-question-actions' },
                    free ? ui.button({ id: 'swap', value: question.id, kind: 'secondary', label: this.t('swap'), fullLabel: this.t('swap.name', { n: number }) }) : null,
                    ui.button({ id: 'remove', value: question.id, kind: 'text', label: this.t('remove'), fullLabel: this.t('remove.name', { n: number }) }))))),
            free ? again : null];
    },

    parts(sheet) {
        if (this.counted?.sheet !== sheet) {
            let parts = [];
            try { parts = ResourcePrinter.count(sheet, this.t('paper.' + this.kind)); } catch (_) {}
            this.counted = { sheet, parts };
        }
        return this.counted.parts;
    },

    facts(sheet) {
        const count = (noun, amount) => AINOWUi.count(I18n.lang, noun, amount), ids = this.test.ids, picked = this.chosen[this.kind], entry = this.current();
        const pages = this.parts(sheet).reduce((sum, part) => sum + part.pages, 0);
        const line = {
            tests: () => this.t('sum', { questions: count('questions', ids.length), points: count('points', TestMaker.total(ids)), minutes: count('lasting', TestMaker.minutes(ids)) }),
            homework: () => this.t('work', { minutes: count('lasting', entry.minutes) }),
            lessons: () => this.t('lasts', { minutes: count('lasting', Sheets.minutes(entry)) }),
            guide: () => count('chapters', picked.size),
            prompts: () => count('prompts', new Set([...picked].flatMap(this.promptsFor)).size)
        }[this.kind]();
        return pages ? Sheets.facts(line, count('pages', pages)) : line;
    },

    whose(sheet) {
        const runs = [];
        let page = 0;
        for (const part of this.parts(sheet)) {
            const last = runs.at(-1), from = page + 1;
            page += part.pages;
            if (last?.teacher === part.teacher) last.to = page;
            else runs.push({ teacher: part.teacher, from, to: page });
        }
        const split = runs.length > 1 ? Sheets.facts(...runs.map(run => this.t((run.teacher ? 'for.you' : 'for.pupils') + (run.to > run.from ? '.many' : ''), { a: run.from, b: run.to }))) + '.' : '';
        return [split, page >= 10 ? this.t('long') : ''].filter(Boolean).join(' ');
    },

    say(text, problem = false) {
        const line = document.querySelector('#view-resources .ainow-paper-status');
        line.textContent = text;
        line.classList.toggle('is-problem', problem);
    },

    sheet() {
        const picked = () => this.lists[this.kind]().filter(item => this.chosen[this.kind].has(item.id)), entry = this.current();
        return {
            tests: () => this.test.ids.length ? Sheets.test(this.test.ids, { level: this.level, versions: this.options.has('versions'), answers: this.options.has('answers') }) : '',
            homework: () => entry ? Sheets.homework(entry, { guidance: this.options.has('guidance') }) : '',
            lessons: () => entry ? Sheets.lesson(entry, { along: this.options.has('along') }) : '',
            guide: () => Sheets.guide(picked().map(({ id }) => Router.chapter(id))),
            prompts: () => Sheets.prompts(picked().map(({ id, label }) => ({ title: label, prompts: this.promptsFor(id) })))
        }[this.kind]();
    },

    finished() {
        const sheet = this.sheet();
        if (!sheet) this.say(this.t('missing.' + this.kind), true);
        return sheet;
    },

    print() {
        const sheet = this.finished();
        if (sheet) ResourcePrinter.print(sheet, this.t('paper.' + this.kind));
    },

    word() {
        const sheet = this.finished();
        if (!sheet) return;
        try {
            ResourcePrinter.word(sheet, this.t('paper.' + this.kind), this.kind);
            this.say(this.t('ready'));
        } catch (error) {
            console.error('[AINOW Word]', error);
            this.say(this.t('failed.word'), true);
        }
    },

    async save() {
        const sheet = !this.saving && this.finished();
        if (!sheet) return;
        this.saving = true;
        this.say(this.t('preparing'));
        try {
            await ResourcePrinter.save(sheet, this.t('paper.' + this.kind), this.kind, (page, pages) => this.say(this.t('page', { page, pages })));
            this.say(this.t('ready'));
        } catch (error) {
            console.error('[AINOW PDF]', error);
            this.say(this.t('failed'), true);
        } finally {
            this.saving = false;
        }
    }
};
