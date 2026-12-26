(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/StaticPages'] = AINOW['src/StaticPages'] || {};
const { Fragment } = React;
const { useLanguage } = AINOW['src/components'];

const html = htm.bind(React.createElement);

const Mail = () => html`<a href="mailto:contact@ainow.mk">contact@ainow.mk</a>`;

const Outside = ({ ui, href, label, image }) => html`<a href=${href} target="_blank" rel="noopener" aria-label=${`${label} (${ui.text('newTab')})`}>${image || label}</a>`;

const CtrlabLogo = () => html`
    <span className="ctrlab-wordmark">
        <img className="ctrlab-for-light" src=${AINOWPlatform.href('assets/brand/ctrlab-black.svg')} alt="CTRLab" width="172" height="40"/>
        <img className="ctrlab-for-dark" src=${AINOWPlatform.href('assets/brand/ctrlab-white.svg')} alt="CTRLab" width="172" height="40"/>
    </span>
`;

const Section = ({ title, intro, children }) => html`
    <section className="ainow-starts">
        <h2>${title}</h2>
        ${intro && html`<p className="ainow-page-intro">${intro}</p>`}
        ${children}
    </section>
`;

const Rows = ({ level = 'h3', items }) => html`
    <div className="platform-rows">
        ${items.map(({ id, title, note, body }) => html`
            <section key=${id || title} className="ainow-row">
                <${level}>${title}${note && html`<span className="ainow-row-note">${note}</span>`}<//>
                <div className="ainow-article-body">${[].concat(body).map((part, index) => typeof part === 'string' ? html`<p key=${index}>${part}</p>` : html`<${Fragment} key=${index}>${part}<//>`)}</div>
            </section>
        `)}
    </div>
`;

const list = items => html`<ul>${items.map(item => html`<li key=${item}>${item}</li>`)}</ul>`;

const AboutPage = ({ t, lang, ui }) => {
    const words = AINOW_ABOUT_CONTENT[lang], sources = AINOW_ABOUT_CONTENT.sources, person = key => t('pages.about.' + key);
    return html`<${Fragment}>
        ${ui.heading({ title: AINOWPlatform.text(lang, 'about'), intro: words.intro })}
        <${Section} title="AINOW Society" intro=${words.societyIntro}>
            <${Rows} items=${['mission', 'values'].map(key => ({ title: person(key + '_title'), body: person(key + '_text') }))}/>
            ${ui.actions({ items: [
                { kind: 'secondary', href: '#/page/programme', label: AINOWPlatform.text(lang, 'programme') },
                { kind: 'secondary', href: sources.about, external: true, label: words.aboutSource }
            ] })}
        <//>
        <${Section} title=${person('team.title')}>
            <${Rows} items=${[
                {
                    title: person('creator_name'), note: person('creator_role'),
                    body: [person('creator_bio'), person('creator_quote'), person('creator_quote_2'), html`<p><${Outside} ui=${ui} href="https://suad.ainow.mk" label=${person('bio_link')}/></p>`]
                },
                ...['sead', 'bojan', 'biljana', 'aleksandra', 'maja'].map(id => ({ title: person(`team.${id}.name`), note: person(`team.${id}.role`), body: person(`team.${id}.bio`) }))
            ]}/>
        <//>
        <${Section} title=${words.communityTitle} intro=${words.communityText}>
            ${ui.actions({ items: [
                { href: sources.join, external: true, label: words.joinLabel },
                { kind: 'secondary', href: 'https://ainow.mk/contactus', external: true, label: words.contactLabel }
            ] })}
        <//>
    <//>`;
};

const ProgrammePage = ({ lang, ui }) => {
    const words = AINOW_ABOUT_CONTENT[lang], sources = AINOW_ABOUT_CONTENT.sources;
    return html`<${Fragment}>
        <div className="programme-top">
            ${ui.heading({ title: AINOWPlatform.text(lang, 'programme'), intro: words.programmeIntro })}
            <div className="programme-map" aria-hidden="true">
                <svg viewBox="0 0 420 230" fill="none"><path d="M106 30C140 30 150 66 166 95M314 30C280 30 270 66 254 95M106 170C136 170 152 160 166 135M314 170C284 170 268 160 254 135"/></svg>
                <span className="programme-map-logo" dangerouslySetInnerHTML=${{ __html: AINOWPlatform.logo() }}/>
                ${['GraduationCap', 'Search', 'ShieldCheck', 'Users'].map((name, index) => html`<span key=${name} className="programme-map-node"><${lucide[name]}/><span>${words.mapLabels[index]}</span></span>`)}
            </div>
        </div>
        <${Section} title=${words.prioritiesTitle}>
            <${Rows} items=${words.priorities.map((title, index) => ({ title, body: words.focusDetails[index] }))}/>
        <//>
        <div className="ainow-starts">
            <${Rows} level="h2" items=${[{
                id: 'ai-balkans', title: html`<img className="ai-balkans-wordmark" src=${AINOWPlatform.href('assets/brand/ai-balkans.svg')} alt="AI Balkans" width="285" height="50"/>`,
                body: [words.aiBalkansText, words.aiBalkansDescription, ui.actions({ items: [{ kind: 'secondary', href: 'https://aibalkans.com', external: true, label: words.visitAiBalkans }] })]
            }]}/>
        </div>
        <${Section} title=${words.platformTitle} intro=${words.platformIntro}>
            ${ui.directory({ items: [['edu', 'education', 'GraduationCap'], ['biz', 'business', 'Briefcase'], ['dev', 'development', 'CodeXml']].map(([id, name, icon], index) => ({ href: AINOWPlatform.href(id + '/index.html'), icon, title: AINOWPlatform.text(lang, name), text: words.workspaceSummaries[index] })) })}
        <//>
        <div className="ainow-starts">
            ${ui.actions({ items: [
                { href: sources.join, external: true, label: words.joinLabel },
                { kind: 'secondary', href: sources.programme, external: true, label: words.programmeSource }
            ] })}
        </div>
    <//>`;
};

const PartnersPage = ({ t, lang, ui }) => html`<${Fragment}>
    ${ui.heading({ title: t('pages.partners.title'), intro: t('pages.partners.intro') })}
    <${Rows} level="h2" items=${[
        { id: 'education', title: html`<${Outside} ui=${ui} href="https://www.mcgo.org.mk" label=${t('pages.partners.education_name')}/>`, body: AINOWPlatform.text(lang, 'educationPartner') },
        { id: 'technology', title: html`<${Outside} ui=${ui} href="https://ctrlab.net" label="CTRLab" image=${html`<${CtrlabLogo}/>`}/>`, body: t('pages.partners.ctrlab_text') }
    ]}/>
    <${Section} title=${t('pages.partners.areas')}>
        <${Rows} items=${['academic', 'ngo', 'tech', 'industry'].map(key => ({ title: t('pages.partners.' + key), body: t(`pages.partners.${key}_text`) }))}/>
    <//>
    <${Section} title=${t('pages.partners.become')} intro=${html`${t('pages.partners.become_text')} <${Mail}/>`}/>
<//>`;

const ServicesPage = ({ lang, ui }) => {
    const words = AINOW_SERVICES.content[lang], urls = AINOW_SERVICES.urls, rows = items => items.map(([title, body]) => ({ title, body }));
    return html`<${Fragment}>
        <div className="services-heading">
            ${ui.heading({ title: words.title, intro: words.intro })}
            <p className="ainow-page-intro">${words.start}</p>
            ${ui.actions({ items: [
                { href: urls.ainowContact, external: true, label: words.contact },
                { kind: 'secondary', href: '#/page/programme', label: words.programme }
            ] })}
        </div>
        <${Section} title=${words.trainingTitle} intro=${words.trainingIntro}><${Rows} items=${rows(words.training)}/><//>
        <${Section} title=${words.ainowTitle}><${Rows} items=${rows(words.ainow)}/><//>
        <section className="services-technical">
            <${Rows} level="h2" items=${[{
                title: words.servicesTitle,
                body: [words.servicesIntro, list(words.services.map(([, title]) => title)), html`<${Outside} ui=${ui} href="https://www.ctrlab.net/" label="CTRLab" image=${html`<${CtrlabLogo}/>`}/>`]
            }]}/>
        </section>
        <${Section} title=${words.sources} intro=${words.reviewed}>
            <ul className="reference-list">
                ${[['https://www.ctrlab.net/services/', words.sourceCtrlab], [urls.programme, words.sourceAinow], [urls.community, words.sourceCommunity]].map(([href, label]) => html`<li key=${href}><${Outside} ui=${ui} href=${href} label=${label}/></li>`)}
            </ul>
        <//>
    <//>`;
};

const DocumentsPage = ({ t, ui }) => {
    const row = (key, ...more) => ({ title: t(`pages.ethical.${key}.title`), body: [t(`pages.ethical.${key}.text`), ...more] });
    return html`<${Fragment}>
        ${ui.heading({ title: t('pages.ethical.title'), intro: t('pages.ethical.intro') })}
        <${Rows} level="h2" items=${[
            ...['human', 'privacy', 'fairness', 'transparency'].map(key => row('pillars.' + key)),
            row('philosophy'),
            row('literacy'),
            { title: t('pages.ethical.community.title'), body: [t('pages.ethical.community.intro'), list(t('pages.ethical.community.items'))] },
            row('accessibility'),
            { title: t('pages.ethical.user_resp.title'), body: list(t('pages.ethical.user_resp.items')) },
            { title: t('pages.ethical.risk.title'), body: html`<p>${t('pages.ethical.risk.text')} <${Mail}/></p>` },
            row('stand')
        ]}/>
    <//>`;
};

const PoliciesPage = ({ t, lang, ui }) => {
    const row = (key, body = t(`pages.legal.${key}_text`), title = key + '_title') => ({ title: t('pages.legal.' + title), body });
    const operator = [
        ['organization', 'Здружение за вештачка интелигенција АИ Сега Скопје (NGO AI NOW Skopje)'],
        ['email', html`<${Mail}/>`],
        ['status', t('pages.legal.operator_status_text')]
    ];
    return html`<${Fragment}>
        ${ui.heading({ title: AINOWPlatform.text(lang, 'policies') })}
        <${Section} title=${t('pages.legal.privacy_title')}><${Rows} items=${[row('no_tracking'), row('local_storage'), row('third_party')]}/><//>
        <${Section} title=${t('pages.legal.terms_title')}>
            <${Rows} items=${[
                row('open_source'),
                row('license_software', html`<p>${AINOWPlatform.text(lang, 'licenseSource')} <${Outside} ui=${ui} href=${AINOWPlatform.href('assets/licenses/gpl-3.0.txt')} label="GPLv3"/></p>`, 'license_software'),
                row('license_content', AINOWPlatform.text(lang, 'contentLicense'), 'license_content'),
                row('user_resp')
            ]}/>
        <//>
        <${Section} title=${t('pages.legal.notice_title')}>
            <${Rows} items=${[
                row('notice_1'),
                row('notice_2'),
                row('notice_3', html`<ul>${operator.map(([key, value]) => html`<li key=${key}><strong>${t(`pages.legal.operator_${key}`)}:</strong> ${value}</li>`)}</ul>`)
            ]}/>
        <//>
    <//>`;
};

const AccessibilityPage = ({ t, lang, ui }) => html`<${Fragment}>
    ${ui.heading({ title: t('pages.accessibility.title'), intro: t('pages.accessibility.intro') })}
    <${Rows} level="h2" items=${[
        { title: t('pages.accessibility.commitment.title'), body: [t('pages.accessibility.commitment.text'), list(t('pages.accessibility.commitment.items'))] },
        { title: AINOWPlatform.text(lang, 'contact'), body: html`<p>${AINOWPlatform.text(lang, 'contactText')} <${Mail}/></p>` }
    ]}/>
<//>`;

const pages = {
    about: AboutPage,
    programme: ProgrammePage,
    partners: PartnersPage,
    services: ServicesPage,
    documents: DocumentsPage,
    policies: PoliciesPage,
    accessibility: AccessibilityPage
};

const StaticPage = ({ page }) => {
    const { t, lang } = useLanguage(), Page = pages[page] || AboutPage;
    return html`<${Page} t=${t} lang=${lang} ui=${AINOWUi.create(React.createElement, lang)}/>`;
};
  __exports.StaticPage = StaticPage;
})();
