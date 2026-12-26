window.GlossaryView = {
    unfiltered: { query: '', category: 'all' },
    state: { query: '', category: 'all' },

    fields: {
        title: item => Object.values(item.term).join(' '),
        tags: item => Object.values(item.full || {}).join(' '),
        body: item => Object.values(item.text).join(' ')
    },

    find() {
        const { query, category } = this.state, lang = I18n.lang;
        const found = query.trim() ? (this.finder ||= AINOWSearch.create(GLOSSARY_DATA.terms, this.fields)).find(query, { lang }) : { items: GLOSSARY_DATA.terms };
        const items = found.items.filter(item => category === 'all' || item.category === category);
        return { ...found, items: App.byName(items, item => item.term[lang]) };
    },

    letter(item) {
        const [[letter, order]] = App.letters(item.term[I18n.lang]);
        return order >= 200 ? 'A–Z' : order >= 100 ? letter[0].toUpperCase() + letter.slice(1) : '0–9';
    },

    names(item) {
        const lang = I18n.lang, term = item.term[lang], full = item.full?.[lang], english = item.full?.en || item.term.en;
        if ([term, full].some(name => name?.toLowerCase().includes(english.toLowerCase()))) return { sub: full };
        return full ? { sub: [full, AINOWUi.markup('span', { className: 'ainow-row-note', lang: 'en' }, english)] } : { sub: english, subLang: 'en' };
    },

    parts() {
        const ui = App.ui(), t = key => I18n.t(key), { query, category } = this.state, found = this.find(), groups = new Map();
        for (const item of found.items) { const letter = this.letter(item); groups.set(letter, [...(groups.get(letter) || []), item]); }
        const chips = category === 'all' ? [] : [{ id: 'category', label: this.category(category) }], h = AINOWUi.markup;
        return {
            title: AINOWNavigation.text(I18n.lang, 'glossary'),
            intro: t('glossary.intro'),
            search: ui.search({ id: 'glossary-search', label: t('glossary.search'), value: query, shortcut: '/' }),
            filters: ui.filterButton({ active: chips.length }),
            summary: ui.summary({ count: found.items.length, total: GLOSSARY_DATA.terms.length, noun: 'terms', filters: chips, active: Boolean(query.trim() || chips.length), note: ui.searchNote(found) }),
            content: found.items.length ? h('div', { className: 'edu-glossary' }, groups.size > 1 ? ui.letters({ items: [...groups.keys()] }) : null,
                h('div', { className: 'ainow-contents' }, [...groups].map(([letter, items]) => h('section', { 'aria-labelledby': 'letter-' + letter }, h('h2', { id: 'letter-' + letter, tabIndex: -1 }, letter), ui.rows({ items: items.map(item => ({ id: 'term-' + item.id, title: item.term[I18n.lang], text: item.text[I18n.lang], ...this.names(item) })) })))))
                : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear') })
        };
    },

    category: id => GLOSSARY_DATA.categories.find(category => category.id === id).name[I18n.lang],

    draw() {
        document.getElementById('view-glossary').innerHTML = String(App.ui().library(this.parts()));
    },

    update(change) {
        Object.assign(this.state, change);
        App.updateLibrary('glossary', String(App.ui().library(this.parts())));
    },

    menu() {
        const { terms, categories } = GLOSSARY_DATA, row = (id, label, count) => ({ id, label, count, active: this.state.category === id });
        return String(App.ui().filterGroup({ title: I18n.t('filter.category'), items: [row('all', I18n.t('glossary.cat.all'), terms.length), ...categories.map(({ id }) => row(id, this.category(id), terms.filter(item => item.category === id).length))] }));
    },

    choose(value) {
        this.update({ category: value });
        App.drawMenu();
        window.scrollTo({ top: 0 });
    },

    clear(change = this.unfiltered) {
        this.update(change);
        document.getElementById('glossary-search').value = this.state.query;
        App.drawMenu();
        App.showResults('glossary');
    },

    actions: {
        search: value => GlossaryView.update({ query: value }),
        filters: () => App.openMenu('filters'),
        remove: () => GlossaryView.clear({ category: 'all' }),
        clear: () => GlossaryView.clear(),
        letter: letter => { const heading = document.getElementById('letter-' + letter); heading.scrollIntoView({ block: 'start' }); heading.focus({ preventScroll: true }); }
    }
};
