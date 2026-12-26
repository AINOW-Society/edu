(function () {
  'use strict';
  window.AINOW = window.AINOW || {};
  const exports = AINOW['src/components/layout/Header'] = {};
  const {useEffect, useRef} = React;
  const {useLanguage} = AINOW['src/hooks'];

  function Header({currentTheme, onThemeToggle, onMenuClick, onScratchpad, workspace = 'biz', languageControl, homeHref = 'index.html', labels = {}}) {
    const bar = useRef(null), {lang, setLang, t} = {...useLanguage(), ...languageControl};
    useEffect(() => AINOWUi.popovers(bar.current), []);
    return React.createElement('header', {ref: bar, className: 'ainow-header no-print'}, AINOWUi.create(React.createElement, lang).header({
      workspace: workspace === 'platform' ? '' : workspace,
      homeHref,
      theme: currentTheme,
      search: Boolean(window.AINOWQuickSearch),
      notes: onScratchpad && (labels.notes || t('scratchpad.title')),
      menu: true,
      onNotes: onScratchpad,
      onLanguage: code => setLang(code),
      onTheme: () => onThemeToggle(),
      onMenu: () => onMenuClick()
    }));
  }
  exports.Header = Header;
})();
