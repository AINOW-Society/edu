(function () {
window.AINOW = window.AINOW || {};
const TRANSLATIONS = Object.fromEntries(['en', 'mk', 'sq'].map(code => [code, AINOW['locales/locales-' + code].data]));
AINOW['locales/locales'] = { TRANSLATIONS, getCachedLocale: code => TRANSLATIONS[code] || TRANSLATIONS.en };
})();
