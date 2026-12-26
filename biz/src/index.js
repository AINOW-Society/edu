(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/index'] = AINOW['src/index'] || {};
const { useState, useMemo, useEffect, useRef, useCallback } = React;
const { createRoot } = ReactDOMClient;

const { embeddedPromptsData } = AINOW['data/data'];
const { promptCounts } = AINOW['data/data-counts'];
const { Header, Footer, ShortcutsModal, SidebarWrapper, LIBRARY_VIEWS, PAGE_SIZES, useLanguage, useLibraryView, useSaved, useTheme, PromptReader, useToast, Toast, useGlobalShortcuts, Scratchpad, Pagination } = AINOW['src/components'];
const { CATEGORY_CONFIG } = AINOW['src/config'];
const { EVERYDAY, topics, ownLibrary, prepare, inLanguage, hasTag, tagName, byTitle, suggestedOrder, isExample } = AINOW['src/prompts-core'];
const { useDebounce, copyTextToClipboard, promptKey, promptHref, isPromptFavorite, togglePromptFavorite, findPromptForHash } = AINOW['src/utils'];

const html = htm.bind(React.createElement);

const WRITTEN_IN = { en: 'smooth.in_en', mk: 'smooth.in_mk', sq: 'smooth.in_sq' };
const SEARCH_FIELDS = { title: item => item.title, tags: item => [...(item.otherWords || item.tags || []), item.category].join(' '), body: item => item.prompt };
const libraryHash = (category, tag) => {
    const query = new URLSearchParams({ ...(category === 'all' ? {} : { category }), ...(tag ? { tag } : {}) }).toString();
    return '#/prompts' + (query && '?' + query);
};
const filtersFromHash = hash => {
    const query = new URLSearchParams(hash.startsWith('#/prompts?') ? hash.slice(hash.indexOf('?') + 1) : '');
    return { category: query.get('category') || 'all', tag: query.get('tag'), words: AINOWSearch.asked(hash) };
};
const BusinessHome = ({ t, lang, suggested }) => {
    const ui = AINOWUi.create(React.createElement, lang);
    const total = Object.values(promptCounts).reduce((sum, value) => sum + value, 0);
    return ui.overview({
        title: t('smooth.home_title'), intro: t('smooth.home_subtitle'),
        actions: [{ href: '#/prompts', label: t('smooth.browse_prompts') }, { href: AINOWPlatform.href('help') + '#/biz/intro', label: t('smooth.how_it_works') }],
        places: [
            { href: '#/prompts', icon: 'MessageSquare', title: t('nav.prompts'), text: t('smooth.prompts_text'), count: total, sample: suggested.length > 0 && html`<ul className="ainow-place-sample ainow-place-links">${suggested.map(prompt => html`<li key=${promptKey(prompt)}><a href=${promptHref(prompt)}>${prompt.title}</a></li>`)}</ul>` },
            { href: 'agents.html', icon: 'Cpu', title: t('nav.agents'), text: t('smooth.assistant_templates_text'), count: 365 },
            { href: 'playbooks.html', icon: 'Sparkles', title: t('nav.playbooks'), text: t('smooth.work_situations_text'), count: 8 },
            { href: 'builder.html', icon: 'Wrench', title: t('nav.builder'), text: t('smooth.your_assistant_text') }
        ],
        startTitle: t('smooth.start_title'),
        starts: topics.map(({ id, title, text }) => ({ href: libraryHash(EVERYDAY, id), title: title[lang], text: text[lang] }))
    });
};

const PromptItem = React.memo(({ prompt, before, facts, favorites, toggleFavorite, onSelect, showToast, lang, categoryName }) => AINOWUi.create(React.createElement, lang).card({
    id: promptKey(prompt), title: prompt.title, textLang: prompt.language, href: promptHref(prompt), text: AINOWUi.excerpt(prompt.prompt), category: categoryName, facts,
    copy: true, save: true, saved: isPromptFavorite(prompt, favorites),
    onOpen: () => onSelect(prompt), onSave: () => toggleFavorite(prompt),
    onCopy: async () => showToast(AINOWUi.text(lang, await copyTextToClipboard(before ? before + '\n\n' + prompt.prompt : prompt.prompt) ? 'copied' : 'copyFailed'))
}));

const PromptModal = ({ prompt, before, facts, way, setWay, onClose, showToast, favorites, toggleFavorite, onTag, categoryName }) => {
    const { t } = useLanguage();
    const choice = isExample(prompt) && { title: t('smooth.case_title'), note: t(way === 'mine' ? 'smooth.case_mine_note' : 'smooth.case_original_note'), chosen: way, options: [{ id: 'mine', label: t('smooth.case_mine') }, { id: 'original', label: t('smooth.case_original') }], onChoose: id => setWay(id) };
    return html`<${PromptReader} key=${promptKey(prompt)} text=${prompt.prompt} before=${before} textLang=${prompt.language} title=${prompt.title} category=${categoryName} tags=${prompt.tags} facts=${facts} choice=${choice}
        link=${window.location.href.split('#')[0] + promptHref(prompt)}
        saved=${isPromptFavorite(prompt, favorites)} onSave=${() => toggleFavorite(prompt)} onTag=${onTag} onClose=${onClose} showToast=${showToast} />`;
};

const SidebarNav = React.memo(({ total, selectedCat, topic, favoritesCount, counts, t, lang, onSurpriseMe, onCategorySelect, onTopicSelect }) => {
    const ui = AINOWUi.create(React.createElement, lang);
    const items = CATEGORY_CONFIG.map(({ id, icon: Icon, nameKey }) => ({ id, label: t(nameKey), icon: html`<${Icon} aria-hidden="true"/>`, active: selectedCat === id, count: id === 'all' ? total : id === 'favorites' ? favoritesCount : counts[id] || 0 }));
    const rank = item => item.id === 'all' ? 0 : item.id === 'favorites' ? 1 : item.id === EVERYDAY ? 2 : item.id === ownLibrary[lang] ? 3 : 4;
    return html`<${React.Fragment}>
        <button type="button" className="ainow-menu-item" onClick=${onSurpriseMe}>${ui.icon('Shuffle')}<span>${t('common.surprise_me')}</span></button>
        ${selectedCat === EVERYDAY && ui.filterGroup({ title: t('smooth.topics'), items: topics.map(({ id, title }) => ({ id, label: title[lang], active: topic === id })), onChoose: id => onTopicSelect(id) })}
        ${ui.filterGroup({ title: t('common.categories_label'), items: items.sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label, lang)), onChoose: category => onCategorySelect(category) })}
    <//>`;
});

const App = () => {
    const { t, lang, isReady } = useLanguage();
    const { toast, showToast } = useToast();
    const ui = useMemo(() => AINOWUi.create(React.createElement, lang), [lang]);
    const tell = problem => showToast(problem === 'damaged' ? ui.text('savedDamaged') : t('release.storage_unavailable'));
    const [currentTheme, toggleTheme] = useTheme(tell);
    const [view, setView] = useLibraryView('viewMode', tell);
    const [favorites, changeFavorites] = useSaved('favPrompts', tell);
    const [loaded, setLoaded] = useState([]);
    const [way, setWay] = useState('mine');
    const all = useMemo(() => loaded.map(prompt => inLanguage(prompt, lang)), [loaded, lang]);
    const [collectionReady, setCollectionReady] = useState(false);
    const [route, setRoute] = useState(() => window.location.hash);
    const [selectedCat, setSelectedCat] = useState(() => filtersFromHash(window.location.hash).category);
    const [selectedTag, setSelectedTag] = useState(() => filtersFromHash(window.location.hash).tag);
    const [query, setQuery] = useState(() => filtersFromHash(window.location.hash).words);
    const [order, setOrder] = useState('suggested');
    const [page, setPage] = useState(1);
    const [selPrompt, setSelPrompt] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const searchInputRef = useRef(null), readerFromLibrary = useRef(false), libraryAddress = useRef(window.location.hash);
    const isHome = !route || route === '#/home';
    const favoritesSet = useMemo(() => new Set(favorites), [favorites]);
    const categoryNames = useMemo(() => new Map(CATEGORY_CONFIG.map(({ id, nameKey }) => [id, t(nameKey)])), [t]);
    const nameOf = category => categoryNames.get(category) || category;

    useEffect(() => {
        const change = () => {
            const hash = window.location.hash;
            setRoute(hash); setIsSidebarOpen(false); setSelPrompt(null);
            if (hash.startsWith('#/prompt/')) return;
            readerFromLibrary.current = false;
            if (!hash.startsWith('#/prompts') || hash === libraryAddress.current) return;
            const filters = filtersFromHash(hash);
            libraryAddress.current = hash;
            setSelectedCat(filters.category); setSelectedTag(filters.tag); setQuery(filters.words); setPage(1);
            window.scrollTo({ top: 0 }); AINOWUi.focusHeading();
        };
        window.addEventListener('hashchange', change);
        return () => window.removeEventListener('hashchange', change);
    }, []);
    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = [selPrompt?.title || (isHome ? '' : t('nav.prompts')), 'AINOW Business'].filter(Boolean).join(' · ');
    }, [lang, t, isHome, selPrompt]);
    const firstView = useRef(true);
    useEffect(() => {
        if (firstView.current) { firstView.current = false; return; }
        window.scrollTo({ top: 0 }); AINOWUi.focusHeading();
    }, [isHome, selectedTag]);

    const toggleFavorite = useCallback(prompt => changeFavorites(saved => togglePromptFavorite(saved, prompt)), []);
    const toggleInList = useCallback(prompt => { toggleFavorite(prompt); if (selectedCat === 'favorites') AINOWUi.focusHeading(); }, [selectedCat]);

    useEffect(() => {
        const names = Object.keys(embeddedPromptsData), first = [EVERYDAY, ownLibrary[lang], filtersFromHash(window.location.hash).category].filter((name, index, list) => names.includes(name) && list.indexOf(name) === index);
        const load = async category => {
            try {
                const [prompts] = Object.values(await embeddedPromptsData[category]());
                return prompts.map(prompt => prepare(prompt, category));
            } catch (_) { return []; }
        };
        const start = async () => {
            const start = (await Promise.all(first.map(load))).flat();
            setLoaded(start);
            const rest = async () => { setLoaded([...start, ...(await Promise.all(names.filter(name => !first.includes(name)).map(load))).flat()]); setCollectionReady(true); };
            if ('requestIdleCallback' in window) requestIdleCallback(rest); else setTimeout(rest, 200);
        };
        start();
    }, []);

    const total = collectionReady ? all.length : Object.values(promptCounts).reduce((sum, value) => sum + value, 0);
    const finder = useMemo(() => AINOWSearch.create(all, SEARCH_FIELDS), [all]);
    const words = useDebounce(query, 150).trim();
    const found = useMemo(() => words ? finder.find(words, { lang }) : { items: all, also: [], partial: false }, [finder, all, words, lang]);
    const filtered = useMemo(() => {
        const matches = found.items.filter(prompt => (selectedCat === 'all' || (selectedCat === 'favorites' ? isPromptFavorite(prompt, favoritesSet) : prompt.category === selectedCat)) && (!selectedTag || hasTag(prompt, selectedTag)));
        if (order === 'name') return [...matches].sort(byTitle);
        if (order === 'category') return [...matches].sort((a, b) => nameOf(a.category).localeCompare(nameOf(b.category), lang) || byTitle(a, b));
        return words ? matches : [...matches].sort(suggestedOrder(lang));
    }, [found, words, selectedCat, selectedTag, selectedCat === 'favorites' && favoritesSet, order, lang, categoryNames]);
    const suggested = useMemo(() => isHome ? [...all].sort(suggestedOrder(lang)).slice(0, 4) : [], [isHome, all, lang]);

    const filtering = Boolean(words || selectedCat !== 'all' || selectedTag);
    const size = PAGE_SIZES[view], pages = Math.max(1, Math.ceil(filtered.length / size)), current = Math.min(page, pages);
    const goTo = next => { setPage(next); window.scrollTo({ top: 0 }); };
    const choose = useCallback((category, tag = null) => {
        setSelectedCat(category); setSelectedTag(tag); setPage(1); setIsSidebarOpen(false);
        if (!window.location.hash.startsWith('#/prompts')) return;
        libraryAddress.current = libraryHash(category, tag);
        window.history.replaceState(null, '', libraryAddress.current);
    }, []);
    const search = value => { setQuery(value); setPage(1); if (AINOWSearch.asked(window.location.hash)) choose(selectedCat, selectedTag); };
    const clear = () => { search(''); choose('all'); };

    const openPrompt = useCallback(prompt => {
        if (!prompt) return;
        readerFromLibrary.current = true;
        window.location.hash = promptHref(prompt);
    }, []);
    const closePrompt = useCallback(() => {
        setSelPrompt(null);
        if (!window.location.hash.startsWith('#/prompt/')) return;
        if (readerFromLibrary.current) { readerFromLibrary.current = false; window.history.back(); }
        else { const hash = libraryHash(selectedCat, selectedTag); window.history.replaceState(null, '', hash); setRoute(hash); }
    }, [selectedCat, selectedTag]);
    useEffect(() => {
        if (route.startsWith('#/prompt/') && all.length) setSelPrompt(findPromptForHash(all, route) || null);
    }, [all, route]);
    const chooseTag = tag => { search(''); setOrder('suggested'); closePrompt(); choose('all', tag); };

    useGlobalShortcuts({
        onScratchpad: () => setIsScratchpadOpen(open => !open),
        onHelp: () => setShowShortcuts(open => !open),
        onEscape: () => { setIsSidebarOpen(false); setIsScratchpadOpen(false); setShowShortcuts(false); }
    });

    if (!isReady) return html`<div className="ainow-app"><div className="ainow-main">${ui.loading()}</div></div>`;

    const chips = [
        selectedCat !== 'all' && { id: 'category', label: selectedCat === 'favorites' ? ui.text('saved') : nameOf(selectedCat) },
        selectedTag && { id: 'tag', label: tagName(all, selectedTag, lang) }
    ].filter(Boolean);
    const beforeOf = prompt => isExample(prompt) && way === 'mine' ? t('smooth.case_intro') : '';
    const factsOf = prompt => [prompt.language !== lang && t(WRITTEN_IN[prompt.language]), prompt.blanks > 0 && AINOWUi.count(lang, 'blanks', prompt.blanks)];
    const nothingSaved = selectedCat === 'favorites' && !favorites.length;
    const cards = filtered.slice((current - 1) * size, current * size).map(prompt => html`<${PromptItem} key=${promptKey(prompt)} prompt=${prompt} before=${beforeOf(prompt)} facts=${factsOf(prompt)} viewMode=${view} favorites=${favoritesSet} toggleFavorite=${toggleInList} onSelect=${openPrompt} showToast=${showToast} lang=${lang} categoryName=${nameOf(prompt.category)} />`);

    return html`
        <div className="ainow-app">
            <${Header} currentTheme=${currentTheme} onThemeToggle=${toggleTheme} onMenuClick=${() => setIsSidebarOpen(true)} onScratchpad=${() => setIsScratchpadOpen(true)} activePage=${isHome ? 'home' : 'prompts'} />
            <div className="ainow-app-body">
                <${SidebarWrapper} onNotes=${() => setIsScratchpadOpen(true)} isOpen=${isSidebarOpen} onClose=${() => setIsSidebarOpen(false)} showOnDesktop=${true}>
                    ${!isHome && html`<${SidebarNav} total=${total} selectedCat=${selectedCat} topic=${selectedTag} favoritesCount=${favorites.length} counts=${promptCounts} t=${t} lang=${lang} onSurpriseMe=${() => openPrompt(all[Math.floor(Math.random() * all.length)])} onCategorySelect=${category => choose(category)} onTopicSelect=${topic => choose(EVERYDAY, topic)} />`}
                <//>
                <main className="ainow-main">
                    ${isHome ? html`<${BusinessHome} t=${t} lang=${lang} suggested=${suggested} />` : ui.library({
                        title: t('nav.prompts'), intro: t('smooth.library_help'),
                        search: ui.search({ id: 'prompt-search', label: t('common.search_prompts'), value: query, onChange: search, inputRef: searchInputRef, shortcut: '/' }),
                        filters: ui.filterButton({ expanded: isSidebarOpen === 'filters', active: chips.length, onOpen: () => setIsSidebarOpen('filters') }),
                        sort: ui.sort({ value: order, options: [{ id: 'suggested', label: ui.text(words ? 'bestMatch' : 'suggested') }, { id: 'name', label: ui.text('nameOrder') }, { id: 'category', label: ui.text('categoryOrder') }], onChange: value => { setOrder(value); setPage(1); } }),
                        views: ui.views({ value: view, options: LIBRARY_VIEWS, onChange: value => { setView(value); setPage(1); } }),
                        summary: ui.summary({ count: filtering ? filtered.length : total, total, noun: 'prompts', filters: chips, active: filtering, onRemove: id => id === 'tag' ? choose(selectedCat) : choose('all', selectedTag), onClear: clear, note: filtering && !collectionReady ? t('smooth.loading_library') : ui.searchNote(found) }),
                        content: !all.length || (!cards.length && !collectionReady) ? ui.loading() : cards.length ? ui.grid({ view: view === 'compact' ? 'list' : view, items: cards }) : nothingSaved ? ui.empty({ icon: 'Heart', title: ui.text('savedTitle'), text: ui.text('savedText'), action: ui.text('clear'), onAction: clear }) : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear'), onAction: clear }),
                        pager: cards.length > 0 && html`<${Pagination} currentPage=${current} totalPages=${pages} onPageChange=${goTo} totalItems=${filtering ? filtered.length : total} itemsPerPage=${size} />`
                    })}
                </main>
            </div>
            <${Footer} />
            <${Toast} toast=${toast} />
            <${Scratchpad} isOpen=${isScratchpadOpen} onClose=${() => setIsScratchpadOpen(false)} />
            <${ShortcutsModal} isOpen=${showShortcuts} onClose=${() => setShowShortcuts(false)} />
            ${selPrompt && html`<${PromptModal} prompt=${selPrompt} before=${beforeOf(selPrompt)} facts=${factsOf(selPrompt)} way=${way} setWay=${setWay} onClose=${closePrompt} showToast=${showToast} favorites=${favoritesSet} toggleFavorite=${toggleFavorite} onTag=${chooseTag} categoryName=${nameOf(selPrompt.category)} />`}
        </div>
    `;
};

const { ErrorBoundary } = AINOW['src/ErrorBoundary'];

const root = createRoot(document.getElementById('root'));
root.render(html`<${ErrorBoundary}><${App} /><//>`);
})();
