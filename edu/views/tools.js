window.ToolsView = {
    size: 24,
    prices: ['free', 'freemium', 'paid'],
    unfiltered: { query: '', category: 'all', price: 'all' },
    state: { query: '', category: 'all', price: 'all', order: 'original', page: 1 },

    months: {
        en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        mk: ['јануари', 'февруари', 'март', 'април', 'мај', 'јуни', 'јули', 'август', 'септември', 'октомври', 'ноември', 'декември'],
        sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor']
    },

    fields: {
        title: tool => tool.name,
        tags: tool => Object.values(TOOLS_DATA.categories.find(category => category.id === tool.category).name).join(' '),
        body: tool => Object.values(tool.text).join(' ')
    },

    month(value, lang = I18n.lang) {
        const [year, month] = value.split('-');
        return this.months[lang][month - 1] + ' ' + year;
    },

    category: id => TOOLS_DATA.categories.find(category => category.id === id).name[I18n.lang],

    find() {
        const { query, category, price, order } = this.state;
        const found = query.trim() ? (this.finder ||= AINOWSearch.create(TOOLS_DATA.tools, this.fields)).find(query, { lang: I18n.lang }) : { items: TOOLS_DATA.tools };
        const items = found.items.filter(tool => (category === 'all' || tool.category === category) && (price === 'all' || tool.price === price));
        return { ...found, items: order === 'name' ? App.byName(items, tool => tool.name) : items };
    },

    parts() {
        const ui = App.ui(), t = key => I18n.t(key), { query, category, price, order } = this.state, found = this.find(), size = this.size;
        const pages = Math.max(1, Math.ceil(found.items.length / size)), page = this.state.page = Math.min(this.state.page, pages);
        const chips = [category !== 'all' && { id: 'category', label: this.category(category) }, price !== 'all' && { id: 'price', label: t('tool.pricing.' + price) }].filter(Boolean);
        return {
            title: AINOWNavigation.text(I18n.lang, 'tools'),
            intro: t('tools.intro'),
            search: ui.search({ id: 'tool-search', label: t('tools.search'), value: query, shortcut: '/' }),
            filters: ui.filterButton({ active: chips.length }),
            sort: ui.sort({ value: order, options: [{ id: 'original', label: ui.text(query.trim() ? 'bestMatch' : 'suggested') }, { id: 'name', label: ui.text('nameOrder') }] }),
            summary: ui.summary({ count: found.items.length, total: TOOLS_DATA.tools.length, noun: 'tools', filters: chips, active: Boolean(query.trim() || chips.length), note: ui.searchNote(found) || t('tools.checked').replace('{month}', this.month(TOOLS_DATA.checked)) }),
            content: found.items.length ? ui.grid({ items: found.items.slice((page - 1) * size, page * size).map(tool => ui.card({ id: tool.id, title: tool.name, href: tool.url, external: true, text: tool.text[I18n.lang], category: this.category(tool.category), facts: [t('tool.pricing.' + tool.price), new URL(tool.url).hostname.replace(/^www\./, '')] })) }) : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear') }),
            pager: ui.pager({ page, pages, size, total: found.items.length })
        };
    },

    draw() {
        document.getElementById('view-tools').innerHTML = String(App.ui().library(this.parts()));
    },

    update(change) {
        Object.assign(this.state, { page: 1 }, change);
        App.updateLibrary('tools', String(App.ui().library(this.parts())));
    },

    menu() {
        const ui = App.ui(), t = key => I18n.t(key), { category, price } = this.state;
        const count = (kind, value) => TOOLS_DATA.tools.filter(tool => (kind === 'price' || value === 'all' || tool.category === value) && (kind === 'category' || value === 'all' || tool.price === value) && (kind === 'category' ? price === 'all' || tool.price === price : category === 'all' || tool.category === category)).length;
        const row = (kind, id, label) => ({ id: kind + ':' + id, label, active: this.state[kind] === id, count: count(kind, id) });
        const shown = items => items.filter(item => item.count || item.active);
        return ui.filterGroup({ title: t('filter.category'), items: shown([row('category', 'all', t('tools.cat.all')), ...TOOLS_DATA.categories.map(({ id }) => row('category', id, this.category(id)))]) })
            + ui.filterGroup({ title: t('tools.price'), items: shown([row('price', 'all', t('tools.price.all')), ...this.prices.map(id => row('price', id, t('tool.pricing.' + id)))]) });
    },

    choose(value) {
        const [kind, id] = value.split(':');
        this.update({ [kind]: id });
        App.drawMenu();
        window.scrollTo({ top: 0 });
    },

    clear(change = this.unfiltered) {
        this.update(change);
        document.getElementById('tool-search').value = this.state.query;
        App.drawMenu();
        App.showResults('tools');
    },

    actions: {
        search: value => ToolsView.update({ query: value }),
        sort: value => ToolsView.update({ order: value }),
        filters: () => App.openMenu('filters'),
        remove: id => ToolsView.clear({ [id]: 'all' }),
        clear: () => ToolsView.clear(),
        page: value => { ToolsView.update({ page: Number(value) }); App.showResults('tools'); }
    }
};
