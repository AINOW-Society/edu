(function () {
window.AINOW = window.AINOW || {};
const { useState, useEffect, useRef, useMemo } = React;
const { createRoot } = ReactDOMClient;
const { BarChart3, Building2, GraduationCap, MessageSquare, Search, Target } = lucide;

const { Header, Footer, ShortcutsModal, SidebarWrapper, LIBRARY_VIEWS, PAGE_SIZES, useLanguage, useLibraryView, useSaved, useTheme, useToast, Toast, useGlobalShortcuts, Scratchpad, Pagination, addToNotes } = AINOW['src/components'];
const { CATEGORY_CONFIG } = AINOW['src/config'];
const { playbooksData } = AINOW['data/data-playbooks'];
const { SITUATIONS } = AINOW['data/data-situations'];
const { useDebounce, copyTextToClipboard } = AINOW['src/utils'];
const { TRANSLATIONS } = AINOW['locales/locales'];
const core = AINOW['src/situations-core'];

const html = htm.bind(React.createElement);

const ANSWERS_KEY = 'ainow_situation_answers';
const ALL_ITEMS = core.suggested(core.items(SITUATIONS, playbooksData));
const EVERY_LANGUAGE = Object.values(TRANSLATIONS).map(texts => key => key.split('.').reduce((value, part) => value?.[part], texts));
const ICONS = {
    ...Object.fromEntries(CATEGORY_CONFIG.map(({ id, icon }) => [id, icon])),
    communication: MessageSquare, data: BarChart3, education: GraduationCap, government: Building2, leadership: Target, research: Search
};
const writtenIn = (item, lang) => item.template && lang !== 'en' ? 'en' : undefined;

const QuestionPage = ({ item, step, answers, t, lang, onAnswer, onNext, onBack, onFinish }) => {
    const ui = AINOWUi.create(React.createElement, lang), words = core.ui(lang), heading = useRef(null);
    const question = item.questions[step], last = step === item.questions.length - 1, seen = item.questions.every(({ id }) => id in answers);
    const answer = answers[question.id], choices = question.type === 'select', own = choices && Boolean(item.template);
    const output = core.result(item, answers, t, lang);
    useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); }, [item.id, step]);

    const body = html`<div key=${question.id} className="situation-answer">
        ${choices && ui.choices({ labelledBy: 'ainow-question-title', compact: own, chosen: answer, options: core.options(item, question, t).map((label, id) => ({ id, label })), onChoose: id => onAnswer(question.id, id) })}
        ${(!choices || own) && ui.input({
            id: 'situation-answer', label: own ? t('release.own_answer') : words.answer, hint: core.placeholder(item, question, t), placeholder: own ? t('release.more_specific') : null,
            rows: question.type === 'textarea' ? 4 : undefined, value: core.answerText(item, question, answer, t), onChange: value => onAnswer(question.id, value)
        })}
    </div>`;

    return html`
        <div className="ainow-studio">
            <form onSubmit=${event => { event.preventDefault(); onNext(); }}>
                <a className="ainow-back" href="#/">${ui.icon('ChevronLeft')}${t('playbooks.list.all')}</a>
                ${ui.heading({ title: core.title(item, t), intro: step === 0 && core.description(item, t) })}
                ${ui.question({
                    title: core.questionLabel(item, question, t), progress: { step: step + 1, total: item.questions.length }, headingRef: heading, body,
                    actions: [
                        { label: last ? words.finish : t('situations.next_btn'), onSelect: () => onNext() },
                        step > 0 && { label: t('situations.back_btn'), icon: 'ChevronLeft', kind: 'secondary', onSelect: () => onBack() },
                        seen && !last && { label: words.finish, kind: 'secondary', onSelect: () => onFinish() }
                    ]
                })}
            </form>
            ${ui.paper({ title: words.text, textLang: writtenIn(item, lang), body: AINOWPromptText.render(output.quick), note: output.missing.length > 0 && words.grows })}
        </div>
    `;
};

const FinishedText = ({ id, title, textLang, text, draft, source, openIn, t, lang, onDraft, onCopy, showToast }) => {
    const ui = AINOWUi.create(React.createElement, lang), words = core.ui(lang), said = AINOWPromptActions.ui(lang), edit = AINOWPromptText.ui(lang);
    const [editing, setEditing] = useState(false), editor = useRef(null), toggle = useRef(null), opened = useRef(false);
    const edited = draft !== undefined, current = edited ? draft : text;
    useEffect(() => { if (opened.current) (editing ? editor : toggle).current?.focus(); opened.current = true; }, [editing]);

    const openApp = name => { onCopy(current); window.open(AINOWPromptActions.tools.find(app => app.id === name).url, '_blank', 'noopener'); };
    const reset = () => { onDraft(undefined, undefined); setEditing(false); };
    const actions = [
        { label: said.copy, icon: 'Copy', onSelect: () => onCopy(current) },
        { label: editing ? edit.preview : edit.edit, icon: editing ? 'Check' : 'Edit', kind: 'secondary', buttonRef: toggle, onSelect: () => setEditing(!editing) },
        edited && { label: edit.reset, icon: 'RotateCcw', kind: 'secondary', onSelect: reset },
        { label: ui.text('addNotes'), icon: 'NotebookPen', kind: 'secondary', onSelect: () => showToast(t(addToNotes(current) ? 'common.added_success' : 'release.storage_unavailable')) }
    ];
    const typing = editing && { label: edit.editing, value: edited ? draft : AINOWPromptText.editable(text), inputRef: editor, onChange: value => onDraft(value, edited ? source : text) };

    return html`
        <${React.Fragment}>
            ${edited && source !== text && ui.notice({ text: words.stale, action: { label: words.renew, onSelect: reset } })}
            ${ui.paper({ id, title, textLang, body: AINOWPromptText.render(current), editor: typing, actions, openIn, onApp: name => openApp(name), note: openIn && said.hint })}
        <//>
    `;
};

const ResultPage = ({ item, version, answers, t, lang, onAnswer, onAgain, showToast }) => {
    const ui = AINOWUi.create(React.createElement, lang), words = core.ui(lang), heading = useRef(null), total = item.questions.length;
    const output = core.result(item, answers, t, lang);
    useEffect(() => { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); }, [item.id]);

    const versions = [{ id: 'quick', label: words.short, text: t('situations.quick_desc') }, { id: 'full', label: words.full, text: t('situations.full_desc') }, { id: 'steps', label: words.steps, text: t('situations.chain_desc') }];
    const texts = version === 'steps' ? output.chains.map((text, index) => ({ name: 'step ' + (index + 1), title: t('situations.chain_step') + ' ' + (index + 1), text })) : [{ name: version, title: words.text, text: output[version] }];
    const copy = async (value, message = t('common.copied_success')) => showToast(await copyTextToClipboard(value) ? message : AINOWPromptActions.ui(lang).copyFailed);

    return ui.article({
        back: { href: '#/', label: t('playbooks.list.all') }, title: core.title(item, t), headingRef: heading,
        body: html`<${React.Fragment}><p>${words.ready}</p>${writtenIn(item, lang) && html`<p>${words.english}</p>`}<//>`,
        after: html`
            <div className="situation-result">
                ${output.missing.length > 0 && ui.notice({ title: words.missing, text: [words.missingText, ui.actions({ items: output.missing.map(({ step, label }) => ({ label, kind: 'secondary', href: core.address(item, step) })) })] })}
                <div>
                    ${ui.segments({ label: words.versions, value: version, items: versions.map(({ id, label }) => ({ id, label, href: core.address(item, total, id) })) })}
                    <p className="situation-version">${versions.find(({ id }) => id === version).text}</p>
                </div>
                ${texts.map(({ name, title, text }, index) => html`<${FinishedText} key=${name} id=${'situation-text-' + index} title=${title} textLang=${writtenIn(item, lang)} text=${text} draft=${answers['edited ' + name]} source=${answers['edited from ' + name]}
                    openIn=${version !== 'steps'} t=${t} lang=${lang} showToast=${showToast} onCopy=${copy} onDraft=${(draft, source) => { onAnswer('edited ' + name, draft); onAnswer('edited from ' + name, source); }} />`)}
            </div>
        `,
        aside: html`
            <section className="situation-answers" aria-labelledby="situation-answers">
                <h2 id="situation-answers">${words.answers}</h2>
                ${ui.button({ label: words.edit, icon: 'Edit', kind: 'secondary', href: core.address(item, 0) })}
                ${ui.directory({ items: output.answers.map(({ label, value }, step) => ({ href: core.address(item, step), title: label, text: AINOWUi.excerpt(value, 120) || words.missing })) })}
                ${ui.actions({ items: [
                    { label: words.again, icon: 'RotateCcw', kind: 'secondary', onSelect: () => onAgain() },
                    window.location.protocol !== 'file:' && { label: ui.text('share'), icon: 'Share2', kind: 'secondary', onSelect: () => copy(window.location.href.split('#')[0] + core.address(item, 0), words.linkCopied) }
                ] })}
            </section>
        `
    });
};

const App = () => {
    const { t, lang, isReady } = useLanguage();
    const { toast, showToast } = useToast();
    const ui = useMemo(() => AINOWUi.create(React.createElement, lang), [lang]), words = core.ui(lang);
    const tell = problem => showToast(problem === 'damaged' ? ui.text('savedDamaged') : t('release.storage_unavailable'));
    const [currentTheme, toggleTheme] = useTheme(tell);
    const [saved, changeSaved] = useSaved('favPlaybooks', tell);
    const [route, setRoute] = useState(() => window.location.hash);
    const [answers, setAnswers] = useState(() => { try { return core.restore(sessionStorage.getItem(ANSWERS_KEY)); } catch (_) { return {}; } });
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState(() => AINOWSearch.asked(window.location.hash));
    const [order, setOrder] = useState('suggested');
    const [view, setView] = useLibraryView('situationViewMode', tell);
    const [page, setPage] = useState(1);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const lastOpened = useRef(''), asked = useRef(window.location.hash);

    const active = useMemo(() => core.open(route, ALL_ITEMS, answers), [route, answers]);
    const activeAddress = active ? core.address(active.item, active.step, active.version) : '';
    const activeAnswers = active && answers[active.item.id] || {};

    useEffect(() => {
        const change = () => {
            const hash = window.location.hash, wanted = AINOWSearch.asked(hash);
            setRoute(hash); setIsSidebarOpen(false);
            if (!wanted || hash === asked.current) return;
            asked.current = hash; lastOpened.current = '#/';
            setQuery(wanted); setCategory('all'); setPage(1);
            window.scrollTo(0, 0); AINOWUi.focusHeading();
        };
        window.addEventListener('hashchange', change);
        return () => window.removeEventListener('hashchange', change);
    }, []);
    useEffect(() => {
        if (!activeAddress || activeAddress === route) return;
        window.history.replaceState(window.history.state, '', activeAddress);
        setRoute(activeAddress);
    }, [activeAddress, route]);
    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = [active ? core.title(active.item, t) : t('nav.playbooks'), 'AINOW Business'].join(' · ');
    }, [lang, isReady, active?.item]);
    useEffect(() => {
        if (active) { lastOpened.current = core.address(active.item, 0); return; }
        if (!lastOpened.current) return;
        const card = document.querySelector('main a[href="' + lastOpened.current + '"]');
        if (!card) { window.scrollTo(0, 0); AINOWUi.focusHeading(); return; }
        card.scrollIntoView({ block: 'center' });
        card.focus({ preventScroll: true });
    }, [active?.item]);

    useEffect(() => { try { sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(answers)); } catch (_) {} }, [answers]);

    const entries = useMemo(() => core.listed(ALL_ITEMS, saved).map(item => ({
        item, id: item.id, title: core.title(item, t), text: core.description(item, t), category: item.category, categoryName: core.categoryLabel(item.category, t)
    })), [lang, isReady, saved]);
    const finder = useMemo(() => AINOWSearch.create(entries, core.searchFields(t, EVERY_LANGUAGE)), [entries]);
    const typed = useDebounce(query, 150).trim();
    const found = useMemo(() => typed ? finder.find(typed, { lang }) : { items: entries, also: [], partial: false }, [finder, entries, typed, lang]);
    const byTitle = (a, b) => a.title.localeCompare(b.title, lang);
    const filtered = useMemo(() => {
        const matches = found.items.filter(entry => category === 'all' || (category === 'favorites' ? saved.includes(entry.id) : entry.category === category));
        if (order === 'name') return [...matches].sort(byTitle);
        if (order === 'category') return [...matches].sort((a, b) => a.categoryName.localeCompare(b.categoryName, lang) || byTitle(a, b));
        return matches;
    }, [found, category, saved, order]);
    const groups = useMemo(() => {
        const counts = new Map();
        for (const { category: id, categoryName } of entries) counts.set(id, { id, label: categoryName, count: (counts.get(id)?.count || 0) + 1 });
        return [...counts.values()].sort((a, b) => a.label.localeCompare(b.label, lang));
    }, [entries]);

    const size = PAGE_SIZES[view], pages = Math.max(1, Math.ceil(filtered.length / size)), current = Math.min(page, pages);
    const plainAddress = () => {
        asked.current = '';
        if (AINOWSearch.asked(window.location.hash)) window.history.replaceState(window.history.state, '', '#/');
    };
    const search = value => { setQuery(value); setPage(1); plainAddress(); };
    const choose = id => { setCategory(id); setPage(1); setIsSidebarOpen(false); plainAddress(); };
    const clear = () => { search(''); choose('all'); };
    const toggleSaved = id => {
        changeSaved(list => list.includes(id) ? list.filter(value => value !== id) : [...list, id]);
        if (category === 'favorites' || ALL_ITEMS.find(item => item.id === id).template) AINOWUi.focusHeading();
    };

    const goTo = address => {
        window.history.pushState({ from: window.location.hash }, '', address);
        setRoute(address);
    };
    const goBack = address => {
        if (window.history.state?.from === address) window.history.back();
        else goTo(address);
    };
    const answer = (id, value) => setAnswers(all => ({ ...all, [active.item.id]: { ...all[active.item.id], [id]: value } }));
    const goOn = () => {
        const { id } = active.item.questions[active.step];
        if (!(id in activeAnswers)) answer(id, '');
        goTo(core.address(active.item, active.step + 1));
    };
    const startAgain = () => {
        if (!window.confirm(words.againQuestion)) return;
        setAnswers(({ [active.item.id]: _, ...others }) => others);
        goTo(core.address(active.item, 0));
    };

    useGlobalShortcuts({
        onScratchpad: () => setIsScratchpadOpen(open => !open),
        onHelp: () => setShowShortcuts(open => !open),
        onEscape: () => { setIsSidebarOpen(false); setIsScratchpadOpen(false); setShowShortcuts(false); }
    });

    if (!isReady) return html`<div className="ainow-app"><div className="ainow-main">${ui.loading()}</div></div>`;

    const icon = id => html`<${ICONS[id] || MessageSquare} aria-hidden="true"/>`;
    const filters = html`<${React.Fragment}>
        <button type="button" className="ainow-menu-item" onClick=${() => goTo(core.address(entries[Math.floor(Math.random() * entries.length)].item, 0))}>${ui.icon('Shuffle')}<span>${t('common.surprise_me')}</span></button>
        ${ui.filterGroup({ title: t('common.categories_label'), onChoose: id => choose(id), items: [
            { id: 'all', label: t('playbooks.list.all'), count: entries.length },
            { id: 'favorites', label: ui.text('saved'), count: entries.filter(entry => saved.includes(entry.id)).length },
            ...groups
        ].map(group => ({ ...group, icon: icon(group.id), active: category === group.id })) })}
    <//>`;

    const list = () => {
        const chips = category === 'all' ? [] : [{ id: category, label: category === 'favorites' ? ui.text('saved') : core.categoryLabel(category, t) }];
        const nothingSaved = category === 'favorites' && !saved.length;
        const cards = filtered.slice((current - 1) * size, current * size).map(({ item, id, title, text, categoryName }) => ui.card({
            id, title, text, href: core.address(item, 0), category: categoryName, facts: [AINOWUi.count(lang, 'questions', item.questions.length), writtenIn(item, lang) && t('smooth.in_en')].filter(Boolean),
            save: true, saved: saved.includes(id), onSave: () => toggleSaved(id), onOpen: (_, event) => { event.preventDefault(); goTo(core.address(item, 0)); }
        }));
        return ui.library({
            title: t('nav.playbooks'), intro: words.intro,
            search: ui.search({ id: 'situation-search', label: t('playbooks.list.search'), value: query, onChange: search, shortcut: '/' }),
            filters: ui.filterButton({ expanded: isSidebarOpen === 'filters', active: chips.length, onOpen: () => setIsSidebarOpen('filters') }),
            sort: ui.sort({ value: order, options: [{ id: 'suggested', label: ui.text(typed ? 'bestMatch' : 'suggested') }, { id: 'name', label: ui.text('nameOrder') }, { id: 'category', label: ui.text('categoryOrder') }], onChange: value => { setOrder(value); setPage(1); } }),
            views: ui.views({ value: view, options: LIBRARY_VIEWS, onChange: value => { setView(value); setPage(1); } }),
            summary: ui.summary({ count: filtered.length, total: entries.length, noun: 'situations', filters: chips, active: Boolean(typed || chips.length), onRemove: () => choose('all'), onClear: () => clear(), note: ui.searchNote(found) }),
            content: cards.length ? ui.grid({ view: view === 'compact' ? 'list' : view, items: cards })
                : nothingSaved ? ui.empty({ icon: 'Heart', title: ui.text('savedTitle'), text: ui.text('savedText'), action: ui.text('clear'), onAction: () => clear() })
                : ui.empty({ title: ui.text('emptyTitle'), text: ui.text('emptyText'), action: ui.text('clear'), onAction: () => clear() }),
            pager: cards.length > 0 && html`<${Pagination} currentPage=${current} totalPages=${pages} onPageChange=${next => { setPage(next); window.scrollTo({ top: 0 }); }} totalItems=${filtered.length} itemsPerPage=${size} />`
        });
    };

    return html`
        <div className="ainow-app">
            <${Header} currentTheme=${currentTheme} onThemeToggle=${toggleTheme} onMenuClick=${() => setIsSidebarOpen(true)} onScratchpad=${() => setIsScratchpadOpen(true)} activePage="playbooks" />
            <div className="ainow-app-body">
                <${SidebarWrapper} onNotes=${() => setIsScratchpadOpen(true)} isOpen=${isSidebarOpen} onClose=${() => setIsSidebarOpen(false)} showOnDesktop=${true}>${!active && filters}<//>
                <main className="ainow-main">
                    ${!active ? list() : active.done
                        ? html`<${ResultPage} key=${active.item.id} item=${active.item} version=${active.version} answers=${activeAnswers} t=${t} lang=${lang} onAnswer=${answer} onAgain=${startAgain} showToast=${showToast} />`
                        : html`<${QuestionPage} item=${active.item} step=${active.step} answers=${activeAnswers} t=${t} lang=${lang} onAnswer=${answer} onNext=${goOn} onBack=${() => goBack(core.address(active.item, active.step - 1))} onFinish=${() => goTo(core.address(active.item, active.item.questions.length))} />`}
                </main>
            </div>
            <${Footer} />
            <${Toast} toast=${toast} />
            <${Scratchpad} isOpen=${isScratchpadOpen} onClose=${() => setIsScratchpadOpen(false)} />
            <${ShortcutsModal} isOpen=${showShortcuts} onClose=${() => setShowShortcuts(false)} />
        </div>
    `;
};

const { ErrorBoundary } = AINOW['src/ErrorBoundary'];

const root = createRoot(document.getElementById('root'));
root.render(html`<${ErrorBoundary}><${App} /><//>`);
})();
