(function () {
window.AINOW = window.AINOW || {};
var __exports = AINOW['src/help'] = AINOW['src/help'] || {};

const { ExternalLink } = lucide;

const html = htm.bind(React.createElement);

const TOOLS_DATA = [
    {
        category: "help.sections.tools.categories.general",
        tools: [
            { name: "ChatGPT", url: "https://chat.openai.com" },
            { name: "Microsoft Copilot", url: "https://copilot.microsoft.com" },
            { name: "Gemini", url: "https://gemini.google.com" },
            { name: "Claude", url: "https://claude.ai" },
            { name: "DeepSeek", url: "https://www.deepseek.com" },
            { name: "Perplexity", url: "https://www.perplexity.ai" }
        ]
    },
    {
        category: "help.sections.tools.categories.writing",
        tools: [
            { name: "Grammarly", url: "https://www.grammarly.com" },
            { name: "QuillBot", url: "https://quillbot.com" },
            { name: "Wordtune", url: "https://www.wordtune.com" },
            { name: "Jasper", url: "https://www.jasper.ai" },
            { name: "Sudowrite", url: "https://www.sudowrite.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.presentations",
        tools: [
            { name: "Gamma", url: "https://gamma.app" },
            { name: "Beautiful.ai", url: "https://www.beautiful.ai" },
            { name: "Canva", url: "https://www.canva.com" },
            { name: "Pitch", url: "https://pitch.com" },
            { name: "Decktopus", url: "https://www.decktopus.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.images",
        tools: [
            { name: "DALL·E", url: "https://openai.com/dall-e" },
            { name: "Midjourney", url: "https://www.midjourney.com" },
            { name: "Leonardo AI", url: "https://leonardo.ai" },
            { name: "OpenArt", url: "https://openart.ai" },
            { name: "StarryAI", url: "https://starryai.com" },
            { name: "Adobe Firefly", url: "https://www.adobe.com/firefly" }
        ]
    },
    {
        category: "help.sections.tools.categories.video",
        tools: [
            { name: "Runway ML", url: "https://runwayml.com" },
            { name: "Synthesia", url: "https://www.synthesia.io" },
            { name: "Pictory", url: "https://pictory.ai" },
            { name: "Elai", url: "https://elai.io" },
            { name: "Veo", url: "https://deepmind.google/models/veo" },
            { name: "Descript", url: "https://www.descript.com" },
            { name: "Kapwing", url: "https://www.kapwing.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.audio",
        tools: [
            { name: "Fliki", url: "https://fliki.ai" },
            { name: "ElevenLabs", url: "https://elevenlabs.io" },
            { name: "Otter.ai", url: "https://otter.ai" },
            { name: "Whisper", url: "https://openai.com/research/whisper" }
        ]
    },
    {
        category: "help.sections.tools.categories.music",
        tools: [
            { name: "Assisted Melody", url: "https://experiments.withgoogle.com/assisted-melody" },
            { name: "Semi Conductor", url: "https://experiments.withgoogle.com/semi-conductor" },
            { name: "Suno", url: "https://suno.ai" },
            { name: "Soundraw", url: "https://soundraw.io" }
        ]
    },
    {
        category: "help.sections.tools.categories.research",
        tools: [
            { name: "Consensus", url: "https://consensus.app" },
            { name: "Elicit", url: "https://elicit.org" },
            { name: "Scite", url: "https://scite.ai" },
            { name: "Connected Papers", url: "https://www.connectedpapers.com" },
            { name: "Research Rabbit", url: "https://www.researchrabbit.ai" }
        ]
    },
    {
        category: "help.sections.tools.categories.search",
        tools: [
            { name: "Google Fact Check Explorer", url: "https://toolbox.google.com/factcheck/explorer" },
            { name: "InVID WeVerify", url: "https://www.invid-project.eu" },
            { name: "TinEye", url: "https://tineye.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.math",
        tools: [
            { name: "Wolfram Alpha", url: "https://www.wolframalpha.com" },
            { name: "Photomath", url: "https://photomath.com" },
            { name: "Desmos", url: "https://www.desmos.com" },
            { name: "GeoGebra", url: "https://www.geogebra.org" },
            { name: "Kaggle Learn", url: "https://www.kaggle.com/learn" },
            { name: "Orange Data Mining", url: "https://orangedatamining.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.programming",
        tools: [
            { name: "GitHub Copilot", url: "https://github.com/features/copilot" },
            { name: "Replit", url: "https://replit.com" },
            { name: "Cursor", url: "https://cursor.sh" },
            { name: "Tabnine", url: "https://www.tabnine.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.assessment",
        tools: [
            { name: "Kahoot AI", url: "https://kahoot.com" },
            { name: "Wayground", url: "https://wayground.com" },
            { name: "Gradescope", url: "https://www.gradescope.com" },
            { name: "Turnitin", url: "https://www.turnitin.com" },
            { name: "Formative", url: "https://www.formative.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.collaboration",
        tools: [
            { name: "Notion AI", url: "https://www.notion.so/product/ai" },
            { name: "Miro AI", url: "https://miro.com/ai" },
            { name: "ClickUp AI", url: "https://clickup.com/ai" },
            { name: "Slack AI", url: "https://slack.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.translation",
        tools: [
            { name: "DeepL", url: "https://www.deepl.com" },
            { name: "Google Translate", url: "https://translate.google.com" },
            { name: "Microsoft Translator", url: "https://www.microsoft.com/translator" }
        ]
    },
    {
        category: "help.sections.tools.categories.multifunction",
        tools: [
            { name: "Character.AI", url: "https://character.ai" },
            { name: "Curipod", url: "https://curipod.com" },
            { name: "Poe", url: "https://poe.com" },
            { name: "Teachable Machine", url: "https://teachablemachine.withgoogle.com" }
        ]
    },
    {
        category: "help.sections.tools.categories.privacy",
        tools: [
            { name: "DuckDuckGo AI", url: "https://duckduckgo.com" },
            { name: "LM Studio", url: "https://lmstudio.ai" },
            { name: "Ollama", url: "https://ollama.com" },
            { name: "Nextcloud AI", url: "https://nextcloud.com" }
        ]
    }
];

const richText = text => ({ __html: text });

const GuideFeatures = ({ t }) => {
    const sections = [
        ['prompts', html`<p dangerouslySetInnerHTML=${richText(t('help.sections.features.library.text'))}></p>`],
        ['agents', html`
            <p>${t('help.sections.features.agents.text')}</p>
            <ul>${['list_1', 'list_2', 'list_3'].map(key => html`<li key=${key} dangerouslySetInnerHTML=${richText(t(`help.sections.features.agents.${key}`))}></li>`)}</ul>
        `],
        ['situations', html`<p>${t('help.sections.features.situations.text_1')}</p>`],
        ['builder', html`<p>${t('smooth.your_assistant_text')}</p><p>${t('help.sections.features.builder.tip')}</p>`]
    ];
    return html`
        <div className="platform-rows">
            ${sections.map(([key, body]) => html`
                <section key=${key} className="ainow-row">
                    <h2>${t('nav.' + key)}</h2>
                    <div className="ainow-article-body">${body}</div>
                </section>
            `)}
        </div>
    `;
};

const GuideShortcuts = ({ t, lang }) => {
    const shortcuts = [
        [['Ctrl / Cmd', 'K'], AINOWUi.text(lang, 'searchAll')],
        [['/'], AINOWUi.text(lang, 'searchPage')],
        [['Ctrl / Cmd', 'J'], t('scratchpad.title')],
        [['?'], t('release.shortcuts')],
        [['Esc'], t('release.close')]
    ];
    return html`
        <ul className="platform-rows">
            ${shortcuts.map(([keys, name]) => html`
                <li key=${name} className="ainow-row">
                    <span>${name}</span>
                    <span>${keys.map(key => html`<kbd key=${key}>${key}</kbd>`)}</span>
                </li>
            `)}
        </ul>
    `;
};

const GuideTools = ({ t }) => html`
    <div className="ainow-contents">
        <div className="platform-rows">
            ${TOOLS_DATA.map(group => html`
                <section key=${group.category} className="ainow-row">
                    <h2>${t(group.category)}</h2>
                    <ul>
                        ${group.tools.map(tool => html`
                            <li key=${tool.name}>
                                <a href=${tool.url} target="_blank" rel="noopener noreferrer">
                                    <span>${tool.name}</span>
                                    <${ExternalLink} aria-hidden="true" />
                                </a>
                            </li>
                        `)}
                    </ul>
                </section>
            `)}
        </div>
    </div>
`;

const GUIDE_PAGES = {
    features: GuideFeatures,
    shortcuts: GuideShortcuts,
    tools: GuideTools
};

__exports.GUIDE_PAGES = GUIDE_PAGES;
})();
