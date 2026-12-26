(function () {
'use strict';
window.AINOW = window.AINOW || {};
const exports = AINOW['src/components/layout/Sidebar'] = {};
const { useState, useEffect, useMemo, useRef } = React;
const { X } = lucide;
const { useLanguage, useDialog } = AINOW['src/hooks'];
const html = htm.bind(React.createElement);
const phone = '(max-width:767.98px)';

const currentPage = () => {
    const page = location.pathname.split('/').pop();
    return { 'agents.html': 'agents', 'builder.html': 'builder', 'playbooks.html': 'playbooks' }[page] || (/^#\/prompts?(?:\/|$)/.test(location.hash) ? 'prompts' : 'home');
};

const SidebarWrapper = ({ isOpen = false, onClose, children, showOnDesktop = true, showNavigation = true, onNotes, workspace = 'biz', active = currentPage(), counts = {} }) => {
    const { lang } = useLanguage(), menu = AINOWNavigation;
    const panel = useRef(null), close = useRef(onClose), mode = useRef(isOpen);
    const [isPhone, setIsPhone] = useState(() => window.matchMedia(phone).matches);
    const docked = showOnDesktop && !isPhone, open = Boolean(isOpen) && !docked;
    close.current = onClose;
    if (isOpen) mode.current = isOpen;
    const onlyFilters = mode.current === 'filters' && !docked;
    useEffect(() => {
        const media = window.matchMedia(phone);
        const update = () => { setIsPhone(media.matches); if (!media.matches) close.current(); };
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    useDialog(open, onClose, panel);
    const shownCounts = JSON.stringify(counts);
    const [primary, utilities, common] = useMemo(() => ['primary', 'utilities', 'common'].map(group => ({ __html: menu.render(workspace, lang, { group, active, counts }) })), [workspace, lang, active, shownCounts]);
    const title = onlyFilters ? AINOWUi.text(lang, 'filters') : menu.text(lang, 'navigation');
    const openNotes = event => {
        if (!onNotes || !event.target.closest('[data-nav-action=notes]')) return;
        event.preventDefault();
        onClose();
        onNotes();
    };
    const state = open ? { role: 'dialog', 'aria-modal': true } : { role: 'complementary', ...(docked ? {} : { inert: true, 'aria-hidden': true }) };

    return html`
    <${React.Fragment}>
        <div className=${'ainow-shade no-print' + (open ? ' is-visible' : '')} onClick=${onClose}></div>
        <div ref=${panel} aria-label=${title} ...${state} className=${`ainow-sidebar ${showOnDesktop ? 'ainow-sidebar-desktop' : 'ainow-sidebar-drawer'}${open ? ' ainow-drawer-open' : ''} no-print`}>
            <div className="ainow-sidebar-scroll">
                <div className="ainow-drawer-heading"><span>${title}</span><button type="button" onClick=${onClose} aria-label=${AINOWPlatform.text(lang, 'close')}><${X}/></button></div>
                ${showNavigation && !onlyFilters && html`<div dangerouslySetInnerHTML=${primary}/>`}
                ${showNavigation && !onlyFilters && html`<div onClick=${openNotes} dangerouslySetInnerHTML=${utilities}/>`}
                <div className="ainow-sidebar-context">${children}</div>
            </div>
            ${!onlyFilters && html`<div dangerouslySetInnerHTML=${common}/>`}
        </div>
    <//>
    `;
};
exports.SidebarWrapper = SidebarWrapper;
})();
