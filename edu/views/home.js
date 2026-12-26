window.HomeView = {
    draw() {
        const ui = App.ui(), t = key => I18n.t('home.' + key), name = key => AINOWNavigation.text(I18n.lang, key);
        const place = (id, icon, count, noun) => ({ href: '#/' + id, icon, title: name(id), text: t(id), note: noun ? AINOWUi.count(I18n.lang, noun, count) : AINOWPlatform.number(I18n.lang, count) });
        document.getElementById('view-home').innerHTML = String(ui.overview({
            title: t('title'),
            intro: t('intro'),
            question: { title: t('ask'), items: AINOWNavigation.utilities.edu.map(({ id, label, icon }) => ({ href: '#/for/' + id.slice(4), icon, title: name(label), text: t(label) })) },
            startTitle: t('direct'),
            starts: [
                place('guide', 'BookOpen', Router.guideIds().length, 'chapters'),
                place('prompts', 'MessageSquare', PromptsView.all().length),
                place('tools', 'Cpu', TOOLS_DATA.tools.length),
                place('resources', 'FileText', ResourcesView.levels.length + HOMEWORK_DATA.length + LESSON_DATA.length, 'materials'),
                place('glossary', 'BookA', GLOSSARY_DATA.terms.length)
            ]
        }));
    }
};
