(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/components'] = AINOW['src/components'] || {};
Object.assign(__exports, AINOW['src/hooks']);
const { useState, useEffect, useRef, useMemo } = React;

const { X } = lucide;
const { copyTextToClipboard } = AINOW['src/utils'];

const { useLanguage, useDialog, useStorageSync } = AINOW['src/hooks'];

const { Header } = AINOW['src/components/layout/Header'];
const { SidebarWrapper } = AINOW['src/components/layout/Sidebar'];
const { Footer } = AINOW['src/components/layout/Footer'];

const html = htm.bind(React.createElement);

const sharedParts = lang => AINOWUi.create(React.createElement, lang);

const Pagination = ({ currentPage, totalPages, onPageChange, totalItems, itemsPerPage }) => {
    const { lang } = useLanguage();
    return sharedParts(lang).pager({ page: currentPage, pages: totalPages, size: itemsPerPage, total: totalItems, onPage: onPageChange });
};

const Toast = ({ toast }) => {
    const { lang } = useLanguage();
    return sharedParts(lang).toast({ message: toast.msg || '', visible: Boolean(toast.show) });
};

const storedNotes = () => { try { return localStorage.getItem('ainow_scratchpad') || ''; } catch (_) { return null; } };

const Scratchpad = ({ isOpen, onClose, value, onChange, maxLength }) => {
    const { t, lang } = useLanguage();
    const panel = useRef(null), timer = useRef(0), managed = typeof onChange === 'function';
    const [content, setContent] = useState(() => managed ? value || '' : storedNotes() || '');
    const [persisted, setPersisted] = useState(true), [message, setMessage] = useState('');
    useDialog(isOpen, onClose, panel);
    useStorageSync(managed ? [] : ['ainow_scratchpad'], values => {
        if (!managed) { setContent(values.ainow_scratchpad || ''); setPersisted(true); }
    });

    useEffect(() => {
        if (!isOpen) return;
        if (managed) { setContent(value || ''); setPersisted(true); return; }
        const saved = storedNotes();
        if (saved === null) setPersisted(false);
        else if (saved) setContent(saved);
    }, [isOpen, managed ? value : undefined]);

    const write = text => {
        setContent(text);
        if (managed) { setPersisted(onChange(text) !== false); return; }
        try { localStorage.setItem('ainow_scratchpad', text); setPersisted(true); } catch (_) { setPersisted(false); }
    };
    const copy = async () => {
        const done = await copyTextToClipboard(content);
        setMessage(AINOWUi.text(lang, done ? 'copied' : 'copyFailed'));
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(''), done ? 1800 : 8000);
    };
    if (!isOpen) return null;
    const ui = sharedParts(lang), title = t('scratchpad.title');

    return html`
        <${React.Fragment}>
            <div className="ainow-shade is-visible is-notes no-print" onClick=${onClose}></div>
            <section ref=${panel} role="dialog" aria-modal="true" aria-labelledby="ainow-scratchpad-title" tabIndex="-1" className="ainow-notes no-print">
                <header>
                    <h2 id="ainow-scratchpad-title">${title}</h2>
                    <div>
                        <button type="button" onClick=${copy} disabled=${!content.trim()} className="ainow-action-control" aria-label=${t('release.copy_all')} title=${t('release.copy_all')}>${ui.icon('Copy')}</button>
                        <button type="button" onClick=${onClose} className="ainow-action-control" aria-label=${t('release.close')} title=${t('release.close')}>${ui.icon('X')}</button>
                    </div>
                </header>
                <textarea aria-label=${title} data-dialog-focus className="ainow-scratchpad-editor" maxLength=${maxLength} placeholder=${t('scratchpad.placeholder')} value=${content} onChange=${event => write(event.target.value)}></textarea>
                <p role="status">${message || t(persisted ? 'scratchpad.footer' : 'release.storage_unavailable')}</p>
            </section>
        <//>
    `;
};

const addToNotes = text => {
    try {
        const current = localStorage.getItem('ainow_scratchpad') || '';
        localStorage.setItem('ainow_scratchpad', current ? current + '\n\n' + text : text);
        return true;
    } catch (_) { return false; }
};

const PromptReader = ({ text, before = '', textLang, title, category, facts, tags = [], note, link, choice, saved, onSave, onTag, onClose, showToast }) => {
    const { t, lang } = useLanguage();
    const panel = useRef(null), editor = useRef(null);
    const [typed, setTyped] = useState([]), [draft, setDraft] = useState(null), [editing, setEditing] = useState(false);
    const fields = useMemo(() => AINOWPromptText.fields(text), [text]);
    const values = Object.fromEntries(fields.map(({ blank }, index) => [blank, typed[index] || '']));
    const words = AINOWPromptActions.ui(lang), original = () => (before && before + '\n\n') + AINOWPromptText.fill(text, values), current = () => draft ?? original();
    useDialog(true, onClose, panel);
    useEffect(() => { if (editing) editor.current?.focus(); }, [editing]);
    const copy = async (value, message) => { const done = await copyTextToClipboard(value); showToast(done ? message : words.copyFailed); return done; };
    const share = async () => {
        if (navigator.share && window.matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title, url: link }); return; } catch (error) { if (error.name === 'AbortError') return; } }
        copy(link, t('common.copied_success'));
    };
    return sharedParts(lang).reader({
        title, textLang, category, facts, note, tags, choice, fields: draft === null ? fields : [], values, editing, draft: draft ?? '', canReset: draft !== null,
        body: draft === null ? (before && `<div class="ainow-prompt-before" lang="${lang}">${AINOWPromptText.render(before, null)}</div>`) + AINOWPromptText.render(text, values) : AINOWPromptText.render(draft, null),
        save: Boolean(onSave), saved, notes: true, share: Boolean(link) && location.protocol !== 'file:',
        focusField: window.matchMedia('(hover:hover) and (pointer:fine)').matches, panelRef: panel, editorRef: editor,
        onClose, onSave, onTag, onShare: share,
        onNotes: () => showToast(addToNotes(current()) ? t('common.added_success') : t('release.storage_unavailable')),
        onField: (blank, value) => setTyped(before => fields.map((field, index) => field.blank === blank ? value : before[index] || '')),
        onEdit: () => { if (!editing && draft === null) setDraft(AINOWPromptText.editable(current())); setEditing(!editing); },
        onReset: () => { setDraft(null); setEditing(false); },
        onText: setDraft,
        onCopy: () => copy(current(), t('common.copied_success')),
        onApp: id => { copy(current(), t('common.copied_success')); window.open(AINOWPromptActions.tools.find(app => app.id === id).url, '_blank', 'noopener'); }
    });
};

const ShortcutsModal = ({ isOpen, onClose }) => {
    const { t, lang } = useLanguage(), panel = useRef(null);
    useDialog(isOpen, onClose, panel);
    if (!isOpen) return null;
    const rows = [
        [AINOWUi.text(lang, 'searchAll'), [['Ctrl / Cmd', 'K']]],
        [AINOWUi.text(lang, 'searchPage'), [['/']]],
        [t('scratchpad.title'), [['Ctrl / Cmd', 'J']]],
        [t('release.shortcuts'), [['?']]],
        [t('release.close'), [['Esc']]]
    ];
    return html`
        <div className="ainow-reader-overlay" onClick=${onClose}>
            <section ref=${panel} role="dialog" aria-modal="true" aria-labelledby="business-shortcuts-title" tabIndex="-1" className="ainow-small-dialog" onClick=${event => event.stopPropagation()}>
                <header>
                    <h2 id="business-shortcuts-title">${t('release.shortcuts')}</h2>
                    <button type="button" className="ainow-action-control" aria-label=${t('release.close')} onClick=${onClose}><${X}/></button>
                </header>
                <dl className="ainow-keys">
                    ${rows.map(([name, choices]) => html`<div key=${name}><dt>${name}</dt><dd>${choices.map((keys, index) => html`<span key=${index}>${keys.map(key => html`<kbd key=${key}>${key}</kbd>`)}</span>`)}</dd></div>`)}
                </dl>
            </section>
        </div>
    `;
};

  __exports.Pagination = Pagination;
  __exports.PromptReader = PromptReader;
  __exports.addToNotes = addToNotes;
  __exports.Toast = Toast;
  __exports.Scratchpad = Scratchpad;
  __exports.ShortcutsModal = ShortcutsModal;
  __exports.Header = Header;
  __exports.SidebarWrapper = SidebarWrapper;
  __exports.Footer = Footer;
})();
