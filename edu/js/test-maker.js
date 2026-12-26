window.TestMaker = {
    amounts: [5, 10, 15, 20],
    turns: ['choice', 'truth', 'choice', 'match', 'choice'],
    groups: ['truth', 'choice', 'match', 'open'],
    letters: { en: 'ABCD', mk: 'АБВГ', sq: 'ABCD' },
    time: { truth: 1, choice: 1.5, match: 2, open: 5 },

    find: id => TEST_DATA.find(question => question.id === id),

    topics: level => [...new Set(TEST_DATA.filter(question => question.level === level).map(question => question.topic))],

    pool: ({ level, topics, open, removed }) => TEST_DATA.filter(question => question.level === level && topics.has(question.topic) && (open || question.type !== 'open') && !removed?.has(question.id)),

    possible(setup) {
        const available = this.pool(setup).length;
        return this.amounts.filter(amount => amount <= available);
    },

    compose(setup) {
        const pool = this.pool(setup), amount = setup.amount <= pool.length ? setup.amount : this.possible(setup).at(-1) || pool.length;
        const fresh = pool.filter(question => !setup.dropped.has(question.id)), source = fresh.length < amount ? pool : fresh;
        const topics = this.topics(setup.level).filter(topic => setup.topics.has(topic));
        const byTopic = open => topics.map(topic => source.filter(question => question.topic === topic && (question.type === 'open') === open));
        const open = this.spread(byTopic(true), Math.round(amount / 5));
        const closed = this.spread(byTopic(false).map((list, place) => this.mixed(this.turned(list, setup.turn), place + setup.turn)), amount - open.length);
        return [...closed, ...open].map(question => question.id);
    },

    adjust(setup, ids) {
        const wanted = this.compose(setup), fits = new Set(this.pool(setup).map(question => question.id)), open = id => this.find(id).type === 'open';
        const part = kind => {
            const target = wanted.filter(id => open(id) === kind), kept = ids.filter(id => fits.has(id) && open(id) === kind).slice(0, target.length);
            return [...kept, ...target.filter(id => !kept.includes(id))].slice(0, target.length);
        };
        return [...part(false), ...part(true)];
    },

    turned: (list, turn) => list.length ? [...list.slice(turn % list.length), ...list.slice(0, turn % list.length)] : [],

    mixed(list, start) {
        const rest = [...list], order = [];
        for (let turn = start; rest.length; turn++) {
            const place = rest.findIndex(question => question.type === this.turns[turn % this.turns.length]);
            order.push(...rest.splice(Math.max(0, place), 1));
        }
        return order;
    },

    spread(lists, amount) {
        const rounds = Math.max(0, ...lists.map(list => list.length));
        return Array.from({ length: rounds }, (_, round) => lists.map(list => list[round])).flat().filter(Boolean).slice(0, amount);
    },

    swap(dropped, setup, ids, id) {
        const old = this.find(id), earlier = [...dropped];
        const rank = question => [question.topic !== old.topic, earlier.indexOf(question.id), question.type !== old.type].map(Number);
        const [next] = this.pool(setup).filter(question => !ids.includes(question.id)).sort((a, b) => {
            const first = rank(a), second = rank(b), place = first.findIndex((value, index) => value !== second[index]);
            return place < 0 ? 0 : first[place] - second[place];
        });
        if (!next) return null;
        dropped.delete(next.id);
        dropped.delete(id);
        dropped.add(id);
        return ids.map(item => item === id ? next.id : item);
    },

    order: (question, version = '') => TestMaker[question.pairs ? 'pairOrder' : 'optionOrder'](question, version),

    optionOrder: (question, version) => Router.optionOrder(question, TEST_DATA.filter(other => other.level === question.level && other.options?.length === question.options.length), version),

    pairOrder(question, version) {
        const size = question.pairs.length, used = [[...Array(size).keys()].join()];
        const pick = seed => {
            let order = Router.order(seed, size);
            for (let turn = 1; used.includes(order.join()); turn++) order = Router.order(seed + turn, size);
            used.push(order.join());
            return order;
        };
        const first = pick(question.id);
        return version ? pick(question.id + version) : first;
    },

    arrange(ids, version = '') {
        const questions = ids.map(this.find).filter(Boolean);
        let number = 0;
        return this.groups.map(type => {
            const own = questions.filter(question => question.type === type), order = [...own.keys()], other = version ? Router.order(type + ids.join() + version, own.length) : order;
            return { type, questions: (version && other.join() === order.join() ? this.turned(order, 1) : other).map(place => own[place]) };
        }).filter(group => group.questions.length).map(group => ({ ...group, questions: group.questions.map(question => ({ question, number: ++number })) }));
    },

    points: question => question.pairs?.length || question.give?.length || 1,

    total: ids => ids.reduce((sum, id) => sum + TestMaker.points(TestMaker.find(id)), 0),

    minutes: ids => Math.ceil(ids.reduce((sum, id) => sum + TestMaker.time[TestMaker.find(id).type], 0) / 5) * 5
};
