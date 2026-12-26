(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/hooks'] = AINOW['src/hooks'] || {};
const { useState, useEffect, useCallback, useRef } = React;
const { getCachedLocale } = AINOW['locales/locales'];

const phrase = (lang, key) => key.split('.').reduce((value, part) => value?.[part], getCachedLocale(lang));
const translate = (lang, key, values = {}) => {
    const found = phrase(lang, key) ?? phrase('en', key);
    return typeof found === 'string' ? found.replace(/\$\{(\w+)\}/g, (match, name) => name in values ? values[name] : match) || key : found || key;
};

const useLanguage = () => {
    const [lang, show] = useState(() => AINOWPlatform.language());
    useEffect(() => {
        const follow = event => show(current => event.language || AINOWPlatform.language(current)), events = ['languageChange', 'storage', 'pageshow', 'focus'];
        for (const name of events) window.addEventListener(name, follow);
        return () => { for (const name of events) window.removeEventListener(name, follow); };
    }, []);
    const t = useCallback((key, values) => translate(lang, key, values), [lang]);
    const setLang = useCallback(language => {
        if (!AINOWPlatform.known(language)) return false;
        const stored = AINOWPlatform.setLanguage(language);
        window.dispatchEvent(Object.assign(new Event('languageChange'), { language }));
        return stored;
    }, []);
    return { lang, setLang, t, isReady: true };
};

const useToast = () => {
    const [toast, setToast] = useState({ msg: '', show: false, type: 'success' });
    const timerRef = useRef(null);

    useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

    const showToast = useCallback((msg, type = 'success') => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setToast({ msg, show: true, type });
        timerRef.current = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
    }, []);

    return { toast, showToast };
};

const useStorageSync = (keys, onChange) => {
    const callback = useRef(onChange);
    callback.current = onChange;
    const signature = keys.join('\u0000');
    useEffect(() => {
        if (!signature) return;
        const watched = signature.split('\u0000');
        const read = () => Object.fromEntries(watched.map(key => [key, localStorage.getItem(key)]));
        let previous;
        try { previous = read(); } catch (_) { return; }
        const sync = event => {
            if (event.type === 'storage' && event.key !== null && !watched.includes(event.key)) return;
            try {
                const next = read();
                if (watched.every(key => next[key] === previous[key])) return;
                previous = next;
                callback.current(next);
            } catch (_) {}
        };
        window.addEventListener('storage', sync);
        window.addEventListener('pageshow', sync);
        window.addEventListener('focus', sync);
        return () => {
            window.removeEventListener('storage', sync);
            window.removeEventListener('pageshow', sync);
            window.removeEventListener('focus', sync);
        };
    }, [signature]);
};

const LIBRARY_VIEWS = [{ id: 'grid' }, { id: 'compact', kind: 'list' }, { id: 'table' }];
const PAGE_SIZES = { grid: 12, compact: 24, table: 40 };

const useStoredValue = (key, read, write, tell) => {
    const [value, setValue] = useState(() => { try { return read(localStorage.getItem(key)); } catch (_) { return read(null); } });
    useStorageSync([key], values => setValue(read(values[key])));
    useEffect(() => { try { write(value); } catch (_) { tell('blocked'); } }, [value]);
    return [value, setValue];
};
const useLibraryView = (key, tell) => useStoredValue(key, stored => Object.hasOwn(PAGE_SIZES, stored) ? stored : 'grid', view => localStorage.setItem(key, view), tell);
const useTheme = tell => {
    const [theme, setTheme] = useStoredValue('ainow-theme', stored => (stored || oldTheme()) === 'dark' ? 'dark' : 'light', value => {
        document.documentElement.classList.toggle('dark', value === 'dark');
        for (const key of ['theme', 'ainow-theme']) localStorage.setItem(key, value);
    }, tell);
    return [theme, () => setTheme(value => value === 'dark' ? 'light' : 'dark')];
};
const oldTheme = () => { try { return localStorage.getItem('theme'); } catch (_) { return null; } };

const readList = stored => {
    if (stored === null) return [];
    try { const list = JSON.parse(stored); return Array.isArray(list) ? list : null; } catch (_) { return null; }
};
const useSaved = (key, tell) => {
    const [saved, setSaved] = useState(() => { try { return readList(localStorage.getItem(key)) || []; } catch (_) { return []; } });
    const latest = useRef(saved), report = useRef(tell);
    latest.current = saved;
    report.current = tell;
    useStorageSync([key], values => setSaved(readList(values[key]) || []));
    const change = useCallback(update => {
        let stored;
        try { stored = readList(localStorage.getItem(key)); } catch (_) { stored = latest.current; }
        if (!stored) { report.current('damaged'); return; }
        const next = update(stored);
        latest.current = next;
        setSaved(next);
        try { localStorage.setItem(key, JSON.stringify(next)); } catch (_) { report.current('blocked'); }
    }, [key]);
    return [saved, change];
};

const useDialog = (isOpen, onClose, panel) => {
    const close = useRef(onClose);
    close.current = onClose;
    useEffect(() => isOpen ? AINOWUi.hold(panel.current, () => close.current()) : undefined, [isOpen]);
};

const useGlobalShortcuts = ({ onScratchpad, onHelp, onEscape }) => {
    useEffect(() => {
        const handleKeyDown = event => {
            const { key, code, target } = event, typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable;
            if (key === 'Escape') {
                if (typing) target.blur();
                onEscape?.();
                return;
            }
            const withControl = event.ctrlKey || event.metaKey, letter = code || 'Key' + key.toUpperCase();
            if (event.altKey || target.closest?.('[role="dialog"]')) return;
            const action = withControl
                ? !event.shiftKey && { KeyJ: onScratchpad }[letter]
                : !typing && { '?': onHelp }[key];
            if (!action) return;
            event.preventDefault();
            action();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onScratchpad, onHelp, onEscape]);
};
  __exports.useLanguage = useLanguage;
  __exports.useToast = useToast;
  __exports.useGlobalShortcuts = useGlobalShortcuts;
  __exports.useDialog = useDialog;
  __exports.useStorageSync = useStorageSync;
  Object.assign(__exports, { LIBRARY_VIEWS, PAGE_SIZES, useLibraryView, useSaved, useTheme });
})();
