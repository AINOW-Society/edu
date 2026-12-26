const Engine = {
    counter(ui) {
        const t = key => I18n.t('widget.token.' + key);
        return AINOWUi.markup('div', { className: 'guide-counter' },
            AINOWUi.markup('h2', null, t('title')),
            ui.input({ id: 'token-text', label: t('label'), hint: t('desc'), placeholder: t('placeholder'), rows: 3 }),
            AINOWUi.markup('p', { id: 'token-result', role: 'status' }, this.result('')));
    },

    estimate(text) {
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        return { words, tokens: Math.round(words * 1.5 + text.length * .1) };
    },

    result(text) {
        const { words, tokens } = this.estimate(text), form = new Intl.PluralRules(I18n.lang);
        const count = (key, value) => I18n.t('widget.token.' + key).split('|')[form.select(value) === 'one' ? 0 : 1].replace('{n}', AINOWUi.number(I18n.lang, value));
        return I18n.t('widget.token.result').replace('{words}', count('words', words)).replace('{tokens}', count('tokens', tokens));
    },

    count(text) {
        document.getElementById('token-result').textContent = this.result(text);
    }
};
