window.GuideView = {
    answers: new Map(),

    contents(ui, missing) {
        const t = key => I18n.t(key);
        return AINOWUi.markup('div', { className: 'guide-contents' },
            ui.heading({ title: t('nav.guide'), intro: t('guide.hero.subtitle') }),
            ui.actions({ items: [{ label: t('guide.start'), icon: 'BookOpen', href: Router.href(Router.guideIds()[0]) }] }),
            missing ? ui.notice({ text: t('guide.missing') }) : null,
            ui.contents({ sections: Object.entries(Router.groups).map(([group, ids]) => ({
                id: 'guide-' + group,
                title: t('guide.cat.' + group),
                text: t('guide.cat.' + group + '.text'),
                chapters: ids.map(id => Router.chapter(id)).filter(Boolean).map(chapter => ({
                    href: Router.href(chapter.id),
                    title: chapter.title,
                    text: chapter.text,
                    topics: chapter.items.map(topic => ({ href: Router.href(chapter.id, topic.id), title: topic.title }))
                }))
            })) }));
    },

    reading(ui, chapter, topic) {
        this.answers.clear();
        const name = chapter.title, last = !topic || topic === chapter.items.at(-1);
        const html = topic ? this.text(ui, topic) : chapter.items.map(item => String(AINOWUi.markup('h2', { id: 'topic-' + item.id, tabIndex: -1 }, item.title)) + this.text(ui, item)).join('');
        return ui.article({
            back: { href: Router.href(), label: I18n.t('guide.back') },
            title: topic ? topic.title : name,
            meta: this.time(html, topic && name),
            html: html + this.example(ui, chapter, topic),
            after: last ? this.check(ui, chapter) : null,
            aside: ui.toc({ title: name, items: chapter.items.map(item => ({ href: Router.href(chapter.id, item.id), label: item.title, active: item === topic })) }),
            previous: Router.neighbour(chapter.id, topic?.id, -1),
            next: Router.neighbour(chapter.id, topic?.id, 1)
        });
    },

    words: html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),

    body: topic => topic.content.replace(/^\s*<h2>(.*?)<\/h2>/s, (heading, words) => GuideView.words(words) === topic.title.trim() ? '' : heading),

    text(ui, topic) {
        return this.body(topic).replace('{{WIDGET:TOOL_TOKENS}}', () => String(Engine.counter(ui))).trim();
    },

    time(html, chapter) {
        const minutes = AINOWUi.count(I18n.lang, 'minutes', Math.max(1, Math.round(this.words(html).split(' ').length / 180)));
        return chapter ? I18n.t('guide.place').replace('{chapter}', chapter).replace('{minutes}', minutes) : minutes;
    },

    example(ui, chapter, topic) {
        if (!['how-to-use', 'what-is-prompt'].includes(topic?.id)) return '';
        const t = key => I18n.t('learning.example.' + key);
        return String(AINOWUi.markup('h2', null, t('title'))) + ['task', 'context', 'check'].map(key => String(AINOWUi.markup('p', null, AINOWUi.markup('strong', null, t(key) + ': '), t(key + '.text')))).join('');
    },

    questions: () => Object.values(QUIZ_DATA).flat(),

    check(ui, chapter) {
        const questions = QUIZ_DATA[chapter.id];
        if (!questions?.length) return null;
        return AINOWUi.markup('section', { className: 'guide-check', 'aria-labelledby': 'guide-check-title' },
            AINOWUi.markup('h2', { id: 'guide-check-title' }, I18n.t('learning.check.title')),
            AINOWUi.markup('p', null, I18n.t('learning.check.note')),
            questions.map(question => AINOWUi.markup('div', { id: 'question-' + question.id }, ui.question({ id: question.id, level: 'h3', title: question.question, body: this.choices(ui, question) }))));
    },

    choices(ui, question) {
        const chosen = this.answers.get(question.id), option = index => question.id + ':' + index;
        return ui.choices({
            labelledBy: question.id,
            options: Router.optionOrder(question, this.questions()).map(index => ({ id: option(index), label: question.options[index] })),
            ...(chosen === undefined ? {} : { chosen: option(chosen), answer: option(0), locked: true })
        });
    },

    answer(value) {
        const [id, index] = value.split(':'), question = this.questions().find(item => item.id === id), host = document.getElementById('question-' + id);
        if (!question || !host || this.answers.has(id)) return;
        this.answers.set(id, +index);
        host.querySelector('.ainow-choices').outerHTML = String(this.choices(AINOWUi.create(AINOWUi.markup, I18n.lang), question));
        host.querySelector('[role=status]').textContent = [+index ? I18n.t('learning.retry').replace('{answer}', question.options[0].replace(/\.$/, '')) : I18n.t('learning.correct'), question.why].join(' ');
        host.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    }
};
