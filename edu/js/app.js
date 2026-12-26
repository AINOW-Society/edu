const App = {
    views: ['home', 'for', 'guide', 'prompts', 'tools', 'resources', 'glossary'],
    currentView: 'home',
    theme: 'light',
    visits: 0,
    scrolls: {},

    pages: {
        home: () => HomeView.draw(),
        for: id => AudienceView.draw(id),
        guide: (chapter, topic) => Router.show(chapter, topic),
        prompts: () => PromptsView.draw(),
        tools: () => ToolsView.draw(),
        resources: (kind, id) => ResourcesView.draw(kind, id),
        glossary: () => GlossaryView.draw()
    },

    menus: {
        for: () => AudienceView.menu(App.readAddress().parts[0]),
        guide: () => Router.menu(App.readAddress().parts[0]),
        prompts: () => PromptsView.menu(),
        tools: () => ToolsView.menu(),
        glossary: () => GlossaryView.menu()
    },

    library: view => ({ prompts: PromptsView, tools: ToolsView, glossary: GlossaryView })[view],

    ui: () => AINOWUi.create(AINOWUi.markup, I18n.lang),

    async init() {
        if (!this.translateAddress()) return;
        await I18n.init();
        this.wire();
        this.showTheme(this.saved('ainow-theme', 'theme'));
        this.drawFrame();
        this.route();
    },

    saved(...keys) {
        try { return keys.map(key => localStorage.getItem(key)).find(Boolean); } catch (_) { return undefined; }
    },

    wire() {
        const main = document.getElementById('main-content'), sidebar = document.getElementById('sidebar');
        AINOWUi.listen(document.getElementById('header'), {
            language: code => I18n.setLang(code),
            theme: () => this.setTheme(this.theme === 'dark' ? 'light' : 'dark'),
            menu: () => this.openMenu('all')
        });
        document.getElementById('sidebar-overlay').addEventListener('click', () => this.closeMenu());
        AINOWUi.listen(sidebar, { close: () => this.closeMenu(), filter: value => this.choose(value) });
        for (const [id, view] of [['prompts', PromptsView], ['tools', ToolsView], ['resources', ResourcesView], ['glossary', GlossaryView]]) AINOWUi.listen(document.getElementById('view-' + id), view.actions);
        PromptReader.wire(document.getElementById('reader'));
        AINOWUi.listen(document.getElementById('load-problem'), { reload: () => location.reload() });

        this.phone = window.matchMedia('(max-width:767.98px)');
        this.phone.addEventListener('change', () => { this.closeMenu(); this.drawMenu(); });
        window.addEventListener('hashchange', () => { if (!location.hash || location.hash.startsWith('#/')) this.route(); });
        window.addEventListener('pagehide', () => { try { history.replaceState({ ...history.state, place: this.place, scroll: window.scrollY }, ''); } catch (_) {} });
        for (const type of ['storage', 'pageshow', 'focus']) window.addEventListener(type, () => this.followSettings());
        history.scrollRestoration = 'manual';
    },

    followSettings() {
        const language = AINOWPlatform.language(I18n.lang), theme = this.saved('ainow-theme', 'theme') === 'dark' ? 'dark' : 'light';
        if (language !== I18n.lang) I18n.setLang(language);
        if (theme !== this.theme) this.showTheme(theme);
    },

    newAddress(search, hash) {
        const query = new URLSearchParams(search), page = hash.match(/^#\/?(help|about)$/)?.[1] || (hash.startsWith('#/') ? '' : query.get('view'));
        if (page === 'help' || page === 'about') return AINOWPlatform.href(page);
        if (hash.startsWith('#/')) return hash;
        if (query.get('intro') === '1') return AINOWPlatform.href('help') + '#/edu/intro';
        if (!page) return hash;
        const part = { guide: query.get('section'), resources: query.get('widget') }[page];
        return this.views.includes(page) ? '#/' + page + (part ? '/' + encodeURIComponent(part) : '') : '#/home';
    },

    translateAddress() {
        const address = this.newAddress(location.search, location.hash);
        if (address && !address.startsWith('#')) { location.replace(address); return false; }
        if (address !== location.hash) try { history.replaceState(null, '', location.pathname + address); } catch (_) { location.hash = address; }
        return true;
    },

    readAddress() {
        const [name, ...parts] = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').map(part => { try { return decodeURIComponent(part); } catch (_) { return part; } });
        return { view: name === 'prompt' ? 'prompts' : this.views.includes(name) ? name : 'home', parts, prompt: name === 'prompt' ? parts[0] || '' : '', words: AINOWSearch.asked(location.hash).trim() };
    },

    route() {
        const { view, parts, prompt, words } = this.readAddress(), first = !this.page, fresh = !history.state, library = prompt ? null : this.library(view);
        const page = view === 'prompts' ? view : [view, ...parts].join('/'), wanted = library && { ...library.asked?.(parts), query: words }, searched = library && Object.keys(wanted).some(key => library.state[key].trim() !== wanted[key]);
        this.closeMenu();
        if (!prompt) PromptReader.close();
        if (searched) Object.assign(library.state, library.unfiltered, wanted, { page: 1 });
        if (page !== this.page || searched) {
            const scroll = this.takePlace();
            this.page = page;
            this.currentView = view;
            const target = this.draw();
            this.drawMenu();
            if (view === 'guide') Router.showInMenu();
            if (target?.scrollIntoView && scroll === undefined) target.scrollIntoView({ block: 'start' });
            else window.scrollTo({ top: scroll || 0 });
            if (!first) this.focusHeading(target);
        }
        if (prompt) {
            if (this.listed && fresh) try { history.replaceState({ ...history.state, listed: true }, ''); } catch (_) {}
            PromptReader.open(prompt);
        }
        this.listed = library === PromptsView || view === 'for';
    },

    focusHeading(target) {
        const heading = target?.focus ? target : document.querySelector(`#view-${this.currentView} h1`);
        if (!heading) return;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
    },

    takePlace() {
        if (this.place) this.scrolls[this.place] = window.scrollY;
        const known = history.state?.place;
        this.place = known || this.visits + 1;
        this.visits = Math.max(this.visits, this.place);
        if (!known) try { history.replaceState({ place: this.place }, ''); } catch (_) {}
        return known ? this.scrolls[known] ?? history.state.scroll : undefined;
    },

    draw() {
        const { view, parts } = this.readAddress(), section = document.getElementById('view-' + view);
        for (const id of this.views) document.getElementById('view-' + id).hidden = id !== view;
        const target = this.pages[view](...parts);
        this.setTitle(section.querySelector('h1')?.textContent);
        return target;
    },

    setTitle(name) {
        document.title = [name?.trim(), 'AINOW Education'].filter(Boolean).join(' · ');
    },

    redraw() {
        const scroll = window.scrollY;
        this.drawFrame();
        this.keepFocus(() => this.draw());
        this.drawMenu();
        PromptReader.redraw();
        window.scrollTo({ top: scroll });
    },

    drawFrame() {
        const ui = this.ui(), header = document.getElementById('header');
        this.releaseHeader?.();
        this.keepFocus(() => { header.innerHTML = String(ui.header({ workspace: 'edu', homeHref: '#/home', theme: this.theme, search: true, menu: 'sidebar' })); });
        this.releaseHeader = AINOWUi.popovers(header);
        document.getElementById('platform-footer').innerHTML = AINOWPlatform.footer(I18n.lang);
        document.getElementById('load-problem').innerHTML = I18n.incomplete ? String(ui.notice({ tone: 'problem', text: I18n.t('load.problem'), action: { id: 'reload', label: I18n.t('load.again') } })) : '';
    },

    drawMenu() {
        const lang = I18n.lang, nav = AINOWNavigation, panel = document.getElementById('sidebar'), scroll = this.menuView === this.currentView ? panel.firstElementChild?.scrollTop || 0 : 0;
        const filters = this.phone.matches && this.menuMode === 'filters', group = name => filters ? '' : nav.render('edu', lang, { group: name, active: this.currentView });
        const title = filters ? AINOWUi.text(lang, 'filters') : nav.text(lang, 'navigation');
        this.menuView = this.currentView;
        this.keepFocus(() => {
            panel.innerHTML = `<div class="ainow-sidebar-scroll"><div class="ainow-drawer-heading"><span>${title}</span><button type="button" data-ui-action="close" aria-label="${AINOWPlatform.text(lang, 'close')}">${AINOWPlatform.icon('X')}</button></div>${group('primary')}<div class="ainow-sidebar-context">${this.menus[this.currentView]?.() || ''}</div></div>${group('common')}`;
            for (const link of panel.querySelectorAll('.ainow-menu-primary [data-nav-id]')) link.setAttribute('href', '#/' + link.dataset.navId);
            this.markMenu();
        });
        panel.setAttribute('aria-label', title);
        panel.firstElementChild.scrollTop = scroll;
    },

    markMenu() {
        const panel = document.getElementById('sidebar'), open = Boolean(this.menuOpen), away = this.phone.matches && !open;
        const set = (name, value) => value ? panel.setAttribute(name, value) : panel.removeAttribute(name);
        set('role', open ? 'dialog' : 'complementary');
        set('aria-modal', open && 'true');
        set('aria-hidden', away && 'true');
        panel.inert = away;
        panel.classList.toggle('ainow-drawer-open', open);
        document.getElementById('sidebar-overlay').classList.toggle('is-visible', open);
        document.querySelector('[data-header-control=menu]').setAttribute('aria-expanded', String(open && this.menuMode === 'all'));
        document.querySelector(`#view-${this.currentView} .ainow-filter-button`)?.setAttribute('aria-expanded', String(open && this.menuMode === 'filters'));
    },

    openMenu(mode) {
        if (this.menuOpen || !this.phone.matches) return;
        this.menuOpen = true;
        this.menuMode = mode;
        this.drawMenu();
        this.releaseMenu = AINOWUi.hold(document.getElementById('sidebar'), () => this.closeMenu());
    },

    closeMenu() {
        if (!this.menuOpen) return;
        this.menuOpen = false;
        this.markMenu();
        this.releaseMenu();
    },

    choose(value) {
        this.closeMenu();
        this.library(this.currentView).choose(value);
    },

    showTheme(theme) {
        const root = document.documentElement, icon = document.querySelector('[data-header-control=theme] .ainow-ui-icon');
        this.theme = theme === 'dark' ? 'dark' : 'light';
        root.dataset.theme = this.theme;
        root.classList.toggle('dark', this.theme === 'dark');
        if (icon) icon.innerHTML = AINOWPlatform.icon(this.theme === 'dark' ? 'Sun' : 'Moon');
    },

    setTheme(theme) {
        this.showTheme(theme);
        try { for (const key of ['ainow-theme', 'theme']) localStorage.setItem(key, this.theme); } catch (_) {}
    },

    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
    },

    async copy(text) {
        const message = AINOWUi.text(I18n.lang, await AINOWUi.copyText(text) ? 'copied' : 'copyFailed');
        this.showToast(message);
        return message;
    },

    keepFocus(draw) {
        const before = document.activeElement, { uiAction, uiValue } = before?.dataset || {};
        draw();
        if (!before || before.isConnected) return;
        const again = before.id ? document.getElementById(before.id) : [...document.querySelectorAll('[data-ui-action]')].find(node => node.dataset.uiAction === uiAction && node.dataset.uiValue === uiValue);
        again?.focus({ preventScroll: true });
    },

    updateLibrary(view, html) {
        const words = this.library(view).state.query.trim(), address = '#/' + view + (this.library(view).path?.() || '') + (words && '?q=' + encodeURIComponent(words));
        if (address !== location.hash) try { history.replaceState(history.state, '', address); } catch (_) {}
        const fresh = Object.assign(document.createElement('div'), { innerHTML: html }).firstElementChild, old = document.querySelector(`#view-${view} .ainow-library`);
        const line = old.querySelector('.ainow-library-summary'), next = fresh.querySelector('.ainow-library-summary'), rest = parent => [...parent.parentNode.children].slice([...parent.parentNode.children].indexOf(parent) + 1);
        this.keepFocus(() => {
            old.querySelector('.ainow-library-tools').replaceWith(fresh.querySelector('.ainow-library-tools'));
            line.firstElementChild.innerHTML = next.firstElementChild.innerHTML;
            for (const node of [...rest(line.firstElementChild), ...rest(line)]) node.remove();
            line.append(...rest(next.firstElementChild));
            line.after(...rest(next));
        });
    },

    alphabets: {
        en: [...'abcdefghijklmnopqrstuvwxyz'],
        mk: [...'абвгдѓежзѕијклљмнњопрстќуфхцчџш'],
        sq: ['a', 'b', 'c', 'ç', 'd', 'dh', 'e', 'ë', 'f', 'g', 'gj', 'h', 'i', 'j', 'k', 'l', 'll', 'm', 'n', 'nj', 'o', 'p', 'q', 'r', 'rr', 's', 'sh', 't', 'th', 'u', 'v', 'w', 'x', 'xh', 'y', 'z', 'zh']
    },

    letters(text, lang = I18n.lang) {
        const alphabet = this.alphabets[lang], letters = [], word = String(text).toLowerCase();
        for (let place = 0; place < word.length;) {
            const letter = alphabet.includes(word.slice(place, place + 2)) ? word.slice(place, place + 2) : word[place];
            const own = alphabet.indexOf(letter), latin = this.alphabets.en.indexOf(letter);
            letters.push([letter, own >= 0 ? own + 100 : latin >= 0 ? latin + 200 : /\p{L}/u.test(letter) ? 300 : /\d/.test(letter) ? 10 + Number(letter) : 0]);
            place += letter.length;
        }
        return letters;
    },

    byName(items, name) {
        const weight = new Map(items.map(item => [item, this.letters(name(item)).map(([, order]) => order)]));
        return [...items].sort((a, b) => {
            const first = weight.get(a), second = weight.get(b), place = first.findIndex((order, index) => order !== second[index]);
            return place < 0 ? first.length - second.length : first[place] - (second[place] ?? -1);
        });
    },

    showResults(view) {
        window.scrollTo({ top: 0 });
        document.querySelector(`#view-${view} :is(.ainow-template-title a, .ainow-letters button)`)?.focus({ preventScroll: true });
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
