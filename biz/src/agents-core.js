(function () {
  'use strict';
  window.AINOW = window.AINOW || {};
  const ways = [['short', ''], ['detailed', '-v0'], ['options', '-v1'], ['check', '-v2'], ['future', '-v3'], ['steps', '-v4']].map(([id, suffix]) => ({ id, suffix }));
  const familiar = ['files-193', 'writing-301', 'writing-297', 'files-200', 'files-199', 'files-187', 'business-259', 'hr-51', 'edu-174', 'edu-181', 'writing-292', 'business-253', 'pmo-237', 'research-284', 'sales-14', 'marketing-157', 'writing-305', 'business-251'].map(id => 'agent-' + id);
  const copy = {
    en: {
      intro: 'An agent is a prompt that gives the AI a role, for example translator. Choose a role, describe what you need and copy the text into an AI app.',
      search: 'Search agents', shared: 'Shared agent', choose: 'What kind of answer do you want?',
      labels: { role: 'Role', task: 'Task', situation: 'My situation', how: 'How to work', answer: 'How to answer' },
      ways: {
        short: { name: 'Short and clear', hint: 'The result first, without a long introduction.', tell: 'Start with the result. Keep it short and leave out introductions.' },
        detailed: { name: 'Detailed', hint: 'With reasons and examples.', tell: 'Go into detail. Give the reasons for each recommendation and add examples.' },
        options: { name: 'Options to compare', hint: 'A few options with cost, benefit and a recommendation.', tell: 'Give me two or three options in a table with cost, benefit and risk. Then recommend one.' },
        check: { name: 'Critical check', hint: 'Looks for mistakes, risks and what is missing.', tell: 'Look for mistakes, risks and gaps first. List them by importance and say how to fix each one.' },
        future: { name: 'Long-term view', hint: 'What to do now, in one year and in three years.', tell: 'Think long term. Show what to do now, within a year and within three years, and what could change.' },
        steps: { name: 'Step by step', hint: 'Every step in simple words, for a first try.', tell: 'Explain every step in simple words, as if I am doing this for the first time. Explain the technical terms.' }
      },
      always: 'Before you answer, ask me up to three questions if something important is missing. If something is not certain, say so. Do not make up facts, numbers or sources.',
      care: {
        health: 'This is general information, not a diagnosis. Tell me when I should see a doctor or another professional.',
        law: 'This is not legal advice. Tell me what to check with a lawyer or the responsible institution before I decide.',
        money: 'This is not financial advice. Tell me what to check with an accountant, the bank or the tax office before I decide.',
        safety: 'Help only with systems that I own or am allowed to check.',
        people: 'Do not ask me for names, personal numbers or other personal data. Remind me to leave them out.'
      }
    },
    mk: {
      intro: 'Агент е промпт што ѝ дава улога на ВИ, на пример преведувач. Изберете улога, опишете што ви треба и копирајте го текстот во ВИ апликација.',
      search: 'Пребарајте агенти', shared: 'Споделен агент', choose: 'Каков одговор сакате?',
      labels: { role: 'Улога', task: 'Задача', situation: 'Мојата ситуација', how: 'Како да работиш', answer: 'Како да одговориш' },
      ways: {
        short: { name: 'Кратко и јасно', hint: 'Прво резултатот, без долг вовед.', tell: 'Почни со резултатот. Биди краток и прескокни го воведот.' },
        detailed: { name: 'Подробно', hint: 'Со образложение и примери.', tell: 'Одговори подробно. Наведи ги причините за секоја препорака и додај примери.' },
        options: { name: 'Споредба на можности', hint: 'Неколку можности со трошок, корист и препорака.', tell: 'Дај ми две или три можности во табела со трошок, корист и ризик. Потоа препорачај една.' },
        check: { name: 'Критичка проверка', hint: 'Бара грешки, ризици и што недостасува.', tell: 'Прво побарај грешки, ризици и пропусти. Подреди ги по важност и кажи како да се поправи секој од нив.' },
        future: { name: 'Долгорочен поглед', hint: 'Што да се направи сега, за една година и за три години.', tell: 'Размислувај долгорочно. Покажи што да се направи сега, во рок од една година и во рок од три години, и што би можело да се промени.' },
        steps: { name: 'Чекор по чекор', hint: 'Секој чекор со едноставни зборови, за прв обид.', tell: 'Објасни го секој чекор со едноставни зборови, како да го правам ова првпат. Објасни ги стручните зборови.' }
      },
      always: 'Пред да одговориш, постави ми најмногу три прашања ако недостасува нешто важно. Ако нешто не е сигурно, кажи го тоа. Не измислувај факти, бројки или извори.',
      care: {
        health: 'Ова се општи информации, а не дијагноза. Кажи ми кога треба да одам на лекар или кај друго стручно лице.',
        law: 'Ова не е правен совет. Кажи ми што треба да проверам кај адвокат или во надлежната институција пред да одлучам.',
        money: 'Ова не е финансиски совет. Кажи ми што треба да проверам кај сметководител, во банката или кај даночните органи пред да одлучам.',
        safety: 'Помагај само за системи што се мои или за кои имам дозвола да ги проверувам.',
        people: 'Не барај од мене имиња, матични броеви или други лични податоци. Потсети ме да не ги внесувам.'
      }
    },
    sq: {
      intro: 'Agjenti është një prompt që i jep IA-së një rol, për shembull përkthyes. Zgjidhni një rol, përshkruani çfarë ju duhet dhe kopjojeni tekstin në një aplikacion me IA.',
      search: 'Kërkoni agjentë', shared: 'Agjent i ndarë me ju', choose: 'Çfarë përgjigjeje doni?',
      labels: { role: 'Roli', task: 'Detyra', situation: 'Situata ime', how: 'Si të punosh', answer: 'Si të përgjigjesh' },
      ways: {
        short: { name: 'Shkurt dhe qartë', hint: 'Së pari rezultati, pa hyrje të gjatë.', tell: 'Fillo me rezultatin. Shkruaj shkurt, pa hyrje.' },
        detailed: { name: 'Me hollësi', hint: 'Me arsyetim dhe shembuj.', tell: 'Përgjigju me hollësi. Jep arsyet për çdo rekomandim dhe shto shembuj.' },
        options: { name: 'Krahasim mundësish', hint: 'Disa mundësi me kosto, përfitim dhe rekomandim.', tell: 'Më jep dy ose tri mundësi në një tabelë me koston, përfitimin dhe rrezikun. Pastaj rekomando njërën.' },
        check: { name: 'Kontroll kritik', hint: 'Kërkon gabime, rreziqe dhe çfarë mungon.', tell: 'Së pari kërko gabime, rreziqe dhe mangësi. Renditi sipas rëndësisë dhe trego si të ndreqet secila.' },
        future: { name: 'Vështrim afatgjatë', hint: 'Çfarë të bëhet tani, brenda një viti dhe brenda tre vjetësh.', tell: 'Mendo afatgjatë. Trego çfarë duhet bërë tani, brenda një viti dhe brenda tre vjetësh, dhe çfarë mund të ndryshojë.' },
        steps: { name: 'Hap pas hapi', hint: 'Çdo hap me fjalë të thjeshta, si për herë të parë.', tell: 'Shpjego çdo hap me fjalë të thjeshta, sikur ta bëj këtë për herë të parë. Shpjego fjalët teknike.' }
      },
      always: 'Para se të përgjigjesh, më bëj deri në tri pyetje nëse mungon diçka e rëndësishme. Nëse diçka nuk është e sigurt, thuaje. Mos shpik fakte, shifra ose burime.',
      care: {
        health: 'Ky është informacion i përgjithshëm, jo diagnozë. Më thuaj kur duhet të shkoj te mjeku ose te një profesionist tjetër.',
        law: 'Kjo nuk është këshillë ligjore. Më thuaj çfarë duhet të kontrolloj me një avokat ose me institucionin përgjegjës para se të vendos.',
        money: 'Kjo nuk është këshillë financiare. Më thuaj çfarë duhet të kontrolloj me një kontabilist, me bankën ose me administratën tatimore para se të vendos.',
        safety: 'Ndihmo vetëm për sisteme që janë të miat ose që kam leje t’i kontrolloj.',
        people: 'Mos më kërko emra, numra personalë ose të dhëna të tjera personale. Më kujto të mos i shkruaj.'
      }
    }
  };
  const ui = lang => copy[lang] || copy.en;
  const idOf = (role, way) => role.id + way.suffix;
  const address = (role, way) => '#/agent/' + encodeURIComponent(idOf(role, way));
  const open = (roles, id) => {
    const [, base, suffix = ''] = String(id).match(/^(.*?)(-v\d+)?$/), role = roles.find(role => role.id === base), way = ways.find(way => way.suffix === suffix);
    return role && way ? { role, way } : null;
  };
  const decode = value => { try { return decodeURIComponent(value); } catch (_) { return ''; } };
  const readShared = code => {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(code), character => character.charCodeAt(0))).trim(); } catch (_) { return ''; }
  };
  const fromHash = (roles, hash) => {
    if (hash.startsWith('#/agent/')) return open(roles, decode(hash.slice(8)));
    const shared = hash.startsWith('#/share/') && readShared(decode(hash.slice(8)));
    return shared ? { shared } : null;
  };
  const text = (role, way, lang) => {
    const words = ui(lang), { labels } = words;
    return [
      labels.role + ': ' + role.name[lang],
      labels.task + ': ' + role.text[lang],
      labels.situation + ': [' + role.ask[lang] + ']',
      labels.how + ':\n' + role.how[lang].map(line => '- ' + line).join('\n'),
      labels.answer + ': ' + words.ways[way.id].tell,
      words.always,
      role.care && words.care[role.care]
    ].filter(Boolean).join('\n\n');
  };
  const suggested = roles => {
    const place = role => { const index = familiar.indexOf(role.id); return index < 0 ? familiar.length : index; };
    return [...roles].sort((a, b) => place(a) - place(b));
  };
  window.AINOW['src/agents-core'] = Object.freeze({ ways, ui, idOf, address, open, fromHash, text, suggested });
})();
