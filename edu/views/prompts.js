window.PromptsView = {
    sizes: { grid: 12, list: 24, table: 40 },
    offices: { school: ['director', 'pedagogue', 'psychologist', 'secretary', 'department_head'], faculty: ['leadership', 'student_services', 'quality'] },
    get groups() { return { school: ['primary_lower', 'primary_upper', 'secondary'], university: ['lecturer', 'researcher', 'doctoral'], administration: Object.values(this.offices).flat() }; },
    unfiltered: { query: '', audience: 'all', subject: '' },
    state: { query: '', audience: 'all', subject: '', order: 'original', view: 'grid', page: 1 },
    lists: {},
    finders: {},

    fields: {
        title: item => item.title,
        tags: item => [item.subject, ...item.tags].join(' '),
        body: item => item.text
    },

    mark(text) {
        let mark = 2166136261;
        for (const character of text) mark = Math.imul(mark ^ character.codePointAt(0), 16777619);
        return (mark >>> 0).toString(36);
    },

    all(lang = I18n.lang) {
        const source = window.__embeddedPromptsByLang?.[lang];
        if (!source) return [];
        const names = new Map();
        const nameOf = subject => { const key = subject.toLowerCase(); if (!names.has(key)) names.set(key, subject[0].toUpperCase() + subject.slice(1)); return names.get(key); };
        return this.lists[lang] ||= Object.values(source).flat().map(prompt => ({
            id: lang + '-' + (prompt.id || this.mark((prompt.title + '\n' + prompt.subject).toLowerCase())),
            title: prompt.title,
            text: prompt.prompt,
            subject: prompt.subject ? nameOf(prompt.subject) : '',
            audience: prompt.subcategory,
            grade: /\d/.test(prompt.grade || '') ? prompt.grade : '',
            tags: prompt.tags || []
        }));
    },

    fits(item, audience) {
        return audience === 'all' || item.audience === audience || (item.audience === 'all' && this.groups.school.includes(audience));
    },

    find() {
        const { query, audience, subject, order } = this.state, lang = I18n.lang;
        const found = query.trim() ? (this.finders[lang] ||= AINOWSearch.create(this.all(), this.fields)).find(query, { lang }) : { items: this.all() };
        const items = found.items.filter(item => this.fits(item, audience) && (!subject || item.subject === subject));
        return { ...found, items: order === 'name' ? App.byName(items, item => item.title) : items };
    },

    path({ audience, subject } = this.state) {
        return (audience !== 'all' || subject ? '/' + audience : '') + (subject ? '/' + encodeURIComponent(subject) : '');
    },

    asked([audience, subject]) {
        const known = Object.values(this.groups).flat().includes(audience);
        return { audience: known ? audience : 'all', subject: (known || audience === 'all') && this.all().some(item => item.subject === subject) ? subject : '' };
    },

    audienceName: audience => I18n.t(audience === 'all' ? 'prompts.cat.teachers' : 'prompts.sub.' + audience),

    facts(item) {
        const blanks = AINOWPromptText.fields(item.text).length;
        return [item.grade ? I18n.t('prompts.grade').replace('{n}', item.grade) : this.audienceName(item.audience), blanks > 0 && AINOWUi.count(I18n.lang, 'blanks', blanks)].filter(fact => fact && fact !== item.subject);
    },

    parts() {
        const ui = App.ui(), t = key => I18n.t(key), { query, audience, subject, order, view } = this.state, found = this.find();
        const size = this.sizes[view], pages = Math.max(1, Math.ceil(found.items.length / size)), page = this.state.page = Math.min(this.state.page, pages);
        const chips = [audience !== 'all' && { id: 'audience', label: this.audienceName(audience) }, subject && { id: 'subject', label: subject }].filter(Boolean);
        return {
            title: AINOWNavigation.text(I18n.lang, 'prompts'),
            intro: t('prompts.intro'),
            search: ui.search({ id: 'prompt-search', label: t('prompts.search'), value: query, shortcut: '/' }),
            filters: ui.filterButton({ active: chips.length }),
            sort: ui.sort({ value: order, options: [{ id: 'original', label: ui.text(query.trim() ? 'bestMatch' : 'original') }, { id: 'name', label: ui.text('nameOrder') }] }),
            views: ui.views({ value: view }),
            summary: ui.summary({ count: found.items.length, total: this.all().length, noun: 'prompts', filters: chips, active: Boolean(query.trim() || chips.length), note: ui.searchNote(found) }),
            content: found.items.length ? ui.grid({ view, items: found.items.slice((page - 1) * size, page * size).map(item => ui.card({ id: item.id, title: item.title, href: '#/prompt/' + item.id, text: AINOWUi.excerpt(item.text), category: item.subject, facts: this.facts(item), copy: true })) }) : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear') }),
            pager: ui.pager({ page, pages, size, total: found.items.length })
        };
    },

    draw() {
        Object.assign(this.state, this.asked([this.state.audience, this.state.subject]));
        document.getElementById('view-prompts').innerHTML = String(App.ui().library(this.parts()));
    },

    update(change) {
        Object.assign(this.state, { page: 1 }, change);
        App.updateLibrary('prompts', String(App.ui().library(this.parts())));
    },

    subjects() {
        const counts = new Map();
        for (const { subject } of this.all()) if (subject) counts.set(subject, (counts.get(subject) || 0) + 1);
        return App.byName([...counts].filter(([, count]) => count > 4).map(([subject]) => subject), subject => subject);
    },

    menu() {
        const ui = App.ui(), t = key => I18n.t(key), { audience, subject } = this.state;
        const row = (kind, id, label, active) => ({ id: kind + ':' + id, label, active, count: this.all().filter(item => this.fits(item, kind === 'audience' ? id : audience) && (kind === 'audience' ? !subject || item.subject === subject : !id || item.subject === id)).length });
        const people = ids => ids.map(id => row('audience', id, t('prompts.sub.' + id), audience === id));
        const group = (title, items) => { const shown = items.filter(item => item.count || item.active); return shown.length ? ui.filterGroup({ title, items: shown }) : ''; };
        return group(t('prompts.for'), [row('audience', 'all', t('prompts.all'), audience === 'all'), ...people(this.groups.school)])
            + ['university', 'administration'].map(id => group(AINOWNavigation.text(I18n.lang, id), people(this.groups[id]))).join('')
            + group(t('prompts.subject'), [row('subject', '', t('prompts.subject.all'), !subject), ...this.subjects().map(name => row('subject', name, name, subject === name))]);
    },

    choose(value) {
        const place = value.indexOf(':');
        this.update({ [value.slice(0, place)]: value.slice(place + 1) });
        App.drawMenu();
        window.scrollTo({ top: 0 });
    },

    clear(change = this.unfiltered) {
        this.update(change);
        document.getElementById('prompt-search').value = this.state.query;
        App.drawMenu();
        App.showResults('prompts');
    },

    actions: {
        search: value => PromptsView.update({ query: value }),
        sort: value => PromptsView.update({ order: value }),
        view: value => PromptsView.update({ view: value }),
        filters: () => App.openMenu('filters'),
        copy: id => App.copy(PromptsView.all().find(item => item.id === id).text),
        remove: id => PromptsView.clear({ [id]: id === 'audience' ? 'all' : '' }),
        clear: () => PromptsView.clear(),
        page: value => { PromptsView.update({ page: Number(value) }); App.showResults('prompts'); }
    }
};

window.PromptReader = {
    item: null,
    work: new Map(),

    wire(host) {
        let pressed = false;
        this.host = host;
        const outside = event => event.target.classList.contains('ainow-reader-overlay');
        host.addEventListener('pointerdown', event => { pressed = outside(event); });
        host.addEventListener('click', event => { if (pressed && outside(event)) this.leave(); });
        AINOWUi.listen(host, {
            close: () => this.leave(),
            copy: () => this.copy(),
            app: id => { this.copy(); window.open(AINOWPromptActions.tools.find(tool => tool.id === id).url, '_blank', 'noopener'); },
            share: () => this.share(),
            tag: tag => { location.hash = '#/prompts?q=' + encodeURIComponent(tag); },
            field: (value, input) => { this.state.values[input.dataset.uiName] = value; this.host.querySelector('.ainow-prompt-content').innerHTML = AINOWPromptText.render(this.item.text, this.state.values); },
            text: value => { this.state.draft = value; },
            edit: () => { this.edit(); },
            reset: () => { Object.assign(this.state, { draft: null, editing: false }); this.draw(); this.host.querySelector('[data-ui-action=edit]').focus(); }
        });
    },

    async open(id) {
        const lang = id.split('-')[0], known = Object.hasOwn(I18n.translations, lang);
        if (this.item?.id === id) return;
        this.close();
        this.wanted = id;
        if (known && !PromptsView.all(lang).length) await I18n.loadScript(`js/lang/${lang}/prompts.js`);
        if (this.wanted !== id) return;
        const item = known && PromptsView.all(lang).find(prompt => prompt.id === id);
        if (!item) {
            App.showToast(I18n.t('prompts.missing'));
            location.replace('#/prompts');
            return;
        }
        if (!this.work.has(id)) this.work.set(id, { values: {}, draft: null, editing: false });
        this.item = item;
        this.state = this.work.get(id);
        this.draw();
        this.release = AINOWUi.hold(this.host, () => this.leave());
        App.setTitle(item.title);
    },

    close() {
        this.wanted = '';
        if (!this.item) return;
        this.item = null;
        this.host.replaceChildren();
        this.release();
        App.setTitle(document.querySelector('#view-prompts h1')?.textContent);
        if (document.activeElement === document.body) App.focusHeading();
    },

    leave() {
        if (history.state?.listed) history.back();
        else location.replace('#/prompts');
    },

    text() {
        return this.state.draft ?? AINOWPromptText.fill(this.item.text, this.state.values);
    },

    draw() {
        const { values, draft, editing } = this.state, item = this.item, page = document.createElement('div');
        page.innerHTML = String(App.ui().reader({
            title: item.title, category: item.subject, facts: PromptsView.facts(item), note: I18n.t('prompts.note'), tags: item.tags,
            fields: draft === null ? AINOWPromptText.fields(item.text) : [], values, editing, draft: draft ?? '', canReset: draft !== null,
            body: AINOWPromptText.render(draft ?? item.text, draft === null ? values : null),
            share: location.protocol !== 'file:', focusField: window.matchMedia('(hover:hover) and (pointer:fine)').matches
        }));
        const fresh = page.querySelector('.ainow-reader'), panel = this.host.querySelector('.ainow-reader');
        if (!panel) return this.host.replaceChildren(...page.children);
        App.keepFocus(() => { panel.className = fresh.className; panel.replaceChildren(...fresh.children); });
    },

    redraw() {
        if (this.item) { this.draw(); App.setTitle(this.item.title); }
    },

    edit() {
        if (!this.state.editing && this.state.draft === null) this.state.draft = AINOWPromptText.editable(this.text());
        this.state.editing = !this.state.editing;
        this.draw();
        this.host.querySelector(this.state.editing ? 'textarea' : '[data-ui-action=edit]').focus();
    },

    async copy() {
        const message = await App.copy(this.text()), status = this.host.querySelector('.ainow-reader-footer [role=status]');
        if (status) status.textContent = message;
    },

    async share() {
        if (navigator.share && window.matchMedia('(pointer:coarse)').matches) try { await navigator.share({ title: this.item.title, url: location.href }); return; } catch (error) { if (error.name === 'AbortError') return; }
        App.copy(location.href);
    }
};
