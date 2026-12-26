const Router = {
    current: null,
    menuRoom: 56,

    groups: {
        foundations: ['intro', 'literacy', 'definition', 'functionality', 'history', 'applications'],
        practice: ['prompts', 'agents', 'architecture', 'prompt-advanced', 'memory-rag', 'performance-design', 'agent-advanced'],
        reference: ['safety-limits', 'future-principles', 'school-context', 'integrity-feedback', 'glossary', 'roadmap'],
        university: ['uni-study', 'uni-paper', 'uni-sources', 'uni-honest', 'uni-teaching', 'uni-defence']
    },

    readWhole: ['history', 'applications'],

    guideIds() {
        return Object.values(this.groups).flat().filter(id => DOCS_DATA.some(chapter => chapter.id === id));
    },

    chapter(id) {
        return this.guideIds().includes(id) ? DOCS_DATA.find(chapter => chapter.id === id) : null;
    },

    href(chapterId, topicId) {
        return ['#/guide', chapterId, topicId].filter(Boolean).join('/');
    },

    guideDestination(chapterId, topicId, direction) {
        const ids = this.guideIds(), place = ids.indexOf(chapterId);
        if (place < 0) return null;
        const topics = this.chapter(chapterId).items, index = Math.max(0, topics.findIndex(topic => topic.id === topicId));
        const nearby = this.readWhole.includes(chapterId) ? null : topics[index + direction];
        if (nearby) return { section: chapterId, item: nearby.id };
        const target = this.chapter(ids[place + direction]);
        if (!target) return direction > 0 ? { end: true } : null;
        return { section: target.id, item: this.readWhole.includes(target.id) ? null : target.items.at(direction < 0 ? -1 : 0).id };
    },

    neighbour(chapterId, topicId, direction) {
        const place = this.guideDestination(chapterId, topicId, direction);
        if (!place) return null;
        if (place.end) return { href: '#/resources', title: I18n.t('guide.end') };
        const chapter = this.chapter(place.section);
        return { href: this.href(place.section, place.item), title: chapter.items.find(topic => topic.id === place.item)?.title || chapter.title };
    },

    optionOrder(question, equals, version = '') {
        const size = question.options.length, index = equals.findIndex(other => other.id === question.id), block = Math.floor(index / size);
        const place = this.order((question.level || 'guide') + block, size)[index % size] + (version ? 1 + block % (size - 1) : 0);
        return this.order(question.id + version, size).filter(Boolean).toSpliced(place % size, 0, 0);
    },

    order(name, size) {
        let seed = 2166136261;
        for (const char of name) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
        const order = [...Array(size).keys()];
        for (let last = order.length - 1; last > 0; last--) {
            seed = Math.imul(seed ^ seed >>> 15, 2246822507);
            seed ^= seed >>> 13;
            const other = (seed >>> 0) % (last + 1);
            [order[last], order[other]] = [order[other], order[last]];
        }
        return order;
    },

    host() {
        const host = document.getElementById('view-guide');
        if (this.listening !== host) {
            this.listening = host;
            AINOWUi.listen(host, { choose: value => GuideView.answer(value), field: text => Engine.count(text) });
        }
        return host;
    },

    show(chapterId, topicId) {
        const ui = AINOWUi.create(AINOWUi.markup, I18n.lang), chapter = this.chapter(chapterId), whole = this.readWhole.includes(chapterId);
        const topic = chapter && !whole ? chapter.items.find(item => item.id === topicId) || chapter.items[0] : null;
        this.current = chapter ? { section: chapter.id, item: topic?.id || null } : null;
        this.host().innerHTML = String(chapter ? GuideView.reading(ui, chapter, topic) : GuideView.contents(ui, Boolean(chapterId)));
        return whole && chapter.items.some(item => item.id === topicId) ? document.getElementById('topic-' + topicId) : undefined;
    },

    menu(open) {
        const ui = AINOWUi.create(AINOWUi.markup, I18n.lang);
        return Object.entries(this.groups).map(([group, ids]) => ui.linkGroup({
            title: I18n.t('guide.cat.' + group),
            items: ids.map(id => this.chapter(id)).filter(Boolean).map(chapter => ({ href: this.href(chapter.id), label: chapter.title, active: chapter.id === open }))
        })).join('');
    },

    showInMenu() {
        const open = document.querySelector('#sidebar .ainow-sidebar-context [aria-current]'), list = open?.closest('.ainow-sidebar-scroll');
        if (!list) return;
        const place = open.getBoundingClientRect(), frame = list.getBoundingClientRect();
        if (place.top < frame.top) list.scrollTop -= frame.top - place.top + this.menuRoom;
        else if (place.bottom > frame.bottom) list.scrollTop += place.bottom - frame.bottom + this.menuRoom;
    }
};
