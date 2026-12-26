window.AudienceView = {
    beginning: { elementary: ['definition', 'prompts', 'safety-limits', 'integrity-feedback'], high: ['definition', 'prompts', 'safety-limits', 'integrity-feedback'], administration: ['definition', 'safety-limits', 'school-context', 'roadmap'] },
    shown: 6,

    ids: () => AINOWNavigation.utilities.edu.map(item => item.id.slice(4)),

    t: (key, lang = I18n.lang) => I18n.translations[lang]['for.' + key],

    lessons(level) {
        const audience = ResourcesView.schoolLists[level], own = new Map(), all = PromptsView.all().filter(item => PromptsView.fits(item, audience));
        for (const item of all) if (item.audience === audience && item.subject) own.set(item.subject, (own.get(item.subject) || 0) + 1);
        const subjects = App.byName([...own].filter(([, count]) => count > 1).map(([subject]) => subject), subject => subject);
        const link = (title, subject) => ({ href: '#/prompts' + PromptsView.path({ audience, subject }), title, count: subject ? all.filter(item => item.subject === subject).length : all.length });
        const sheets = kind => ResourcesView.entries[kind]().filter(entry => entry.level === level);
        return [
            { href: link('').href, title: this.t('lesson'), text: this.t('lesson.text'), topics: [...subjects.map(subject => link(subject, subject)), link(this.t('all'))] },
            { href: '#/resources/tests/' + level, title: this.t('sheet'), text: this.t('sheet.text'), topics: [
                { href: '#/resources/tests/' + level, title: Sheets.t('tests') },
                ...['homework', 'lessons'].map(kind => [kind, sheets(kind)]).filter(([, entries]) => entries.length).map(([kind, entries]) => ({ href: `#/resources/${kind}/${entries[0].id}`, title: Sheets.t(kind), count: entries.length }))
            ] }
        ];
    },

    work(audience) {
        const href = '#/prompts' + PromptsView.path({ audience }), items = PromptsView.all().filter(item => item.audience === audience);
        return { href, title: PromptsView.audienceName(audience), topics: [...items.slice(0, this.shown).map(item => ({ href: '#/prompt/' + item.id, title: item.title })), { href, title: this.t('all'), count: items.length }] };
    },

    chapter(id) {
        const chapter = Router.chapter(id);
        return chapter && { href: Router.href(id), title: chapter.title, text: chapter.text, topics: chapter.items.map(topic => ({ href: Router.href(id, topic.id), title: topic.title })) };
    },

    start(id) {
        const chapters = this.beginning[id].map(chapter => Router.chapter(chapter)).filter(Boolean);
        return { id: 'for-start', title: this.t('start'), chapters: [{ href: Router.href(), title: this.t('read'), text: this.t('read.text'), topics: chapters.map(chapter => ({ href: Router.href(chapter.id), title: chapter.title })) }] };
    },

    sections(id) {
        const people = ids => ids.map(audience => this.work(audience)), chapters = ids => ids.map(chapter => this.chapter(chapter)).filter(Boolean);
        const { school, faculty } = PromptsView.offices;
        return {
            elementary: () => [...['primary', 'middle'].map(level => ({ id: 'for-' + level, title: Sheets.t('level.' + level), chapters: this.lessons(level) })), this.start(id)],
            high: () => [{ id: 'for-high', title: this.t('teach'), chapters: this.lessons('high') }, this.start(id)],
            university: () => [
                { id: 'for-students', title: this.t('students'), chapters: chapters(Router.groups.university.filter(chapter => chapter !== 'uni-teaching')) },
                { id: 'for-lecturers', title: this.t('lecturers'), chapters: [...people(PromptsView.groups.university), ...chapters(['uni-teaching'])] }
            ],
            administration: () => [
                { id: 'for-school', title: this.t('school'), chapters: people(school) },
                { id: 'for-faculty', title: this.t('faculty'), chapters: people(faculty) },
                this.start(id)
            ]
        }[id]();
    },

    draw(id) {
        const known = this.ids().includes(id) ? id : this.ids()[0], ui = App.ui();
        document.getElementById('view-for').innerHTML = String(AINOWUi.markup('div', { className: 'edu-for' },
            ui.heading({ title: AINOWNavigation.text(I18n.lang, known), intro: this.t(known + '.intro') }),
            ui.contents({ sections: this.sections(known) })));
    },

    menu: open => App.ui().linkGroup({ title: AudienceView.t('you'), items: AINOWNavigation.utilities.edu.map(({ id, label, icon }) => ({ href: '#/for/' + id.slice(4), icon, label: AINOWNavigation.text(I18n.lang, label), active: id === 'for-' + open })) })
};
