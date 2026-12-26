(function () {
window.AINOW = window.AINOW || {};
const { useState, useMemo, useEffect, useRef } = React;
const { createRoot } = ReactDOMClient;

const { agentsData } = AINOW['data/data-agents'];
const { Header, Footer, ShortcutsModal, SidebarWrapper, LIBRARY_VIEWS, PAGE_SIZES, useLanguage, useLibraryView, useSaved, useTheme, PromptReader, useToast, Toast, useGlobalShortcuts, Scratchpad, Pagination } = AINOW['src/components'];
const { AGENT_CATEGORIES } = AINOW['src/config'];
const { useDebounce } = AINOW['src/utils'];
const core = AINOW['src/agents-core'];

const html = htm.bind(React.createElement);

const ROLES = core.suggested(agentsData);
const ICONS = Object.fromEntries(AGENT_CATEGORIES.map(({ id, icon }) => [id, icon]));
const SEARCH_FIELDS = { title: entry => entry.title, tags: entry => entry.tags, body: entry => entry.text };

const App = () => {
    const { t, lang, isReady } = useLanguage();
    const { toast, showToast } = useToast();
    const ui = useMemo(() => AINOWUi.create(React.createElement, lang), [lang]), words = core.ui(lang);
    const tell = problem => showToast(problem === 'damaged' ? ui.text('savedDamaged') : t('release.storage_unavailable'));
    const [currentTheme, toggleTheme] = useTheme(tell);
    const [view, setView] = useLibraryView('agentViewMode', tell);
    const [saved, changeSaved] = useSaved('favAgents', tell);
    const [route, setRoute] = useState(() => window.location.hash);
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState(() => AINOWSearch.asked(window.location.hash));
    const [order, setOrder] = useState('suggested');
    const [page, setPage] = useState(1);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const searchInput = useRef(null), fromLibrary = useRef(false), libraryAddress = useRef(window.location.hash);
    const opened = useMemo(() => core.fromHash(agentsData, route), [route]);

    useEffect(() => {
        const change = () => {
            const hash = window.location.hash;
            setRoute(hash); setIsSidebarOpen(false);
            if (!AINOWSearch.asked(hash) || hash === libraryAddress.current) return;
            libraryAddress.current = hash;
            setCategory('all'); setQuery(AINOWSearch.asked(hash)); setPage(1);
            window.scrollTo({ top: 0 }); AINOWUi.focusHeading();
        };
        window.addEventListener('hashchange', change);
        return () => window.removeEventListener('hashchange', change);
    }, []);
    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = [opened?.role?.name[lang] || t('nav.agents'), 'AINOW Business'].join(' · ');
    }, [lang, isReady, opened]);

    const categoryNames = useMemo(() => new Map(AGENT_CATEGORIES.map(({ id, nameKey }) => [id, t(nameKey)])), [lang, isReady]);
    const entryOf = useMemo(() => new Map(ROLES.map(role => [role.id, {
        id: role.id, role, way: core.ways[0], title: role.name[lang], text: role.text[lang], category: role.category, categoryName: categoryNames.get(role.category),
        tags: Object.keys(role.name).flatMap(code => [role.name[code], ...role.tags[code]]).join(' ')
    }])), [categoryNames]);
    const savedEntries = useMemo(() => saved.map(id => core.open(agentsData, id)).filter(Boolean).map(({ role, way }) => ({
        ...entryOf.get(role.id), id: core.idOf(role, way), way, kind: words.ways[way.id].name
    })), [entryOf, saved]);
    const entries = category === 'favorites' ? savedEntries : [...entryOf.values()];
    const finder = useMemo(() => AINOWSearch.create(entries, SEARCH_FIELDS), [entryOf, category === 'favorites' && savedEntries]);
    const typed = useDebounce(query, 150).trim();
    const found = typed ? finder.find(typed, { lang }) : { items: entries, also: [], partial: false };
    const byTitle = (a, b) => a.title.localeCompare(b.title, lang);
    const matches = found.items.filter(entry => ['all', 'favorites', entry.category].includes(category));
    const filtered = order === 'name' ? [...matches].sort(byTitle) : order === 'category' ? [...matches].sort((a, b) => a.categoryName.localeCompare(b.categoryName, lang) || byTitle(a, b)) : matches;

    const size = PAGE_SIZES[view], pages = Math.max(1, Math.ceil(filtered.length / size)), current = Math.min(page, pages);
    const goTo = address => { window.history.replaceState(null, '', address || window.location.pathname + window.location.search); setRoute(address); };
    const plainAddress = () => { if (AINOWSearch.asked(window.location.hash)) { libraryAddress.current = ''; goTo(''); } };
    const search = value => { setQuery(value); setPage(1); plainAddress(); };
    const choose = id => { setCategory(id); setPage(1); setIsSidebarOpen(false); plainAddress(); };
    const clear = () => { search(''); choose('all'); };
    const open = ({ role, way = core.ways[0] }) => { fromLibrary.current = true; window.location.hash = core.address(role, way); };
    const close = () => {
        if (!fromLibrary.current) { goTo(''); return; }
        fromLibrary.current = false;
        window.history.back();
    };
    const toggle = id => changeSaved(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
    const versions = role => core.ways.map(way => core.idOf(role, way));
    const toggleRole = role => changeSaved(list => versions(role).some(id => list.includes(id)) ? list.filter(id => !versions(role).includes(id)) : [...list, role.id]);

    useGlobalShortcuts({
        onScratchpad: () => setIsScratchpadOpen(open => !open),
        onHelp: () => setShowShortcuts(open => !open),
        onEscape: () => { setIsSidebarOpen(false); setIsScratchpadOpen(false); setShowShortcuts(false); }
    });

    if (!isReady) return html`<div className="ainow-app"><div className="ainow-main">${ui.loading()}</div></div>`;

    const icon = id => html`<${ICONS[id]} aria-hidden="true"/>`;
    const groups = AGENT_CATEGORIES.filter(({ id }) => id !== 'all' && id !== 'favorites')
        .map(({ id }) => ({ id, label: categoryNames.get(id), count: ROLES.filter(role => role.category === id).length })).sort((a, b) => a.label.localeCompare(b.label, lang));
    const filters = html`<${React.Fragment}>
        <button type="button" className="ainow-menu-item" onClick=${() => open({ role: ROLES[Math.floor(Math.random() * ROLES.length)] })}>${ui.icon('Shuffle')}<span>${t('common.surprise_me')}</span></button>
        ${ui.filterGroup({ title: t('common.categories_label'), onChoose: id => choose(id), items: [
            { id: 'all', label: categoryNames.get('all'), count: ROLES.length },
            { id: 'favorites', label: ui.text('saved'), count: savedEntries.length },
            ...groups
        ].map(group => ({ ...group, icon: icon(group.id), active: category === group.id })) })}
    <//>`;

    const chips = category === 'all' ? [] : [{ id: category, label: category === 'favorites' ? ui.text('saved') : categoryNames.get(category) }];
    const nothingSaved = category === 'favorites' && !savedEntries.length;
    const cards = filtered.slice((current - 1) * size, current * size).map(entry => ui.card({
        id: entry.id, title: entry.title, text: entry.text, href: core.address(entry.role, entry.way), category: entry.categoryName, facts: [entry.kind],
        save: true, saved: entry.kind ? true : versions(entry.role).some(id => saved.includes(id)),
        onOpen: () => open(entry),
        onSave: () => { if (!entry.kind) return toggleRole(entry.role); toggle(entry.id); AINOWUi.focusHeading(); }
    }));

    const reader = () => {
        if (opened.shared) return html`<${PromptReader} key="shared" text=${opened.shared} title=${words.shared} onClose=${close} showToast=${showToast} />`;
        const { role, way } = opened, id = core.idOf(role, way);
        return html`<${PromptReader} key=${role.id} text=${core.text(role, way, lang)} title=${role.name[lang]} category=${categoryNames.get(role.category)}
            choice=${{ title: words.choose, note: words.ways[way.id].hint, chosen: way.id, options: core.ways.map(({ id }) => ({ id, label: words.ways[id].name })), onChoose: id => goTo(core.address(role, core.ways.find(way => way.id === id))) }}
            link=${window.location.href.split('#')[0] + core.address(role, way)} saved=${saved.includes(id)} onSave=${() => toggle(id)} onClose=${close} showToast=${showToast} />`;
    };

    return html`
        <div className="ainow-app">
            <${Header} currentTheme=${currentTheme} onThemeToggle=${toggleTheme} onMenuClick=${() => setIsSidebarOpen(true)} onScratchpad=${() => setIsScratchpadOpen(true)} activePage="agents" />
            <div className="ainow-app-body">
                <${SidebarWrapper} onNotes=${() => setIsScratchpadOpen(true)} isOpen=${isSidebarOpen} onClose=${() => setIsSidebarOpen(false)} showOnDesktop=${true}>${filters}<//>
                <main className="ainow-main">
                    ${ui.library({
                        title: t('nav.agents'), intro: words.intro,
                        search: ui.search({ id: 'agent-search', label: words.search, value: query, onChange: search, inputRef: searchInput, shortcut: '/' }),
                        filters: ui.filterButton({ expanded: isSidebarOpen === 'filters', active: chips.length, onOpen: () => setIsSidebarOpen('filters') }),
                        sort: ui.sort({ value: order, options: [{ id: 'suggested', label: ui.text(typed ? 'bestMatch' : 'suggested') }, { id: 'name', label: ui.text('nameOrder') }, { id: 'category', label: ui.text('categoryOrder') }], onChange: value => { setOrder(value); setPage(1); } }),
                        views: ui.views({ value: view, options: LIBRARY_VIEWS, onChange: value => { setView(value); setPage(1); } }),
                        summary: ui.summary({ count: filtered.length, total: typed || chips.length ? ROLES.length : undefined, noun: 'agents', filters: chips, active: Boolean(typed || chips.length), onRemove: () => choose('all'), onClear: clear, note: ui.searchNote(found) }),
                        content: cards.length ? ui.grid({ view: view === 'compact' ? 'list' : view, items: cards })
                            : nothingSaved ? ui.empty({ icon: 'Heart', title: ui.text('savedTitle'), text: ui.text('savedText'), action: ui.text('clear'), onAction: clear })
                            : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear'), onAction: clear }),
                        pager: cards.length > 0 && html`<${Pagination} currentPage=${current} totalPages=${pages} onPageChange=${next => { setPage(next); window.scrollTo({ top: 0 }); }} totalItems=${filtered.length} itemsPerPage=${size} />`
                    })}
                </main>
            </div>
            <${Footer} />
            <${Toast} toast=${toast} />
            <${Scratchpad} isOpen=${isScratchpadOpen} onClose=${() => setIsScratchpadOpen(false)} />
            <${ShortcutsModal} isOpen=${showShortcuts} onClose=${() => setShowShortcuts(false)} />
            ${opened && reader()}
        </div>
    `;
};

const { ErrorBoundary } = AINOW['src/ErrorBoundary'];

const root = createRoot(document.getElementById('root'));
root.render(html`<${ErrorBoundary}><${App} /><//>`);
})();
