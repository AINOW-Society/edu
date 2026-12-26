# Contributing to AINOW

AINOW is a static web app with three parts: Education, Business and Development. Run it with the instructions in [README.md](README.md); no npm install or build is needed. UI and authored learning content support English, Macedonian and Albanian.

## Before changing a file

- Read [AGENTS.md](AGENTS.md) and the [interface contract](docs/web-v096/README.md).
- Keep the existing structure, source IDs, deep links, saved-work keys and backup formats. Do not regenerate data merely to change presentation.
- Add real EN/MK/SQ labels for new authored interface text. Imported source text keeps its original language. Albanian glossary is **Glosar**.
- Keep attribution, licences, review dates and pinned revisions with imported content. Do not describe bundled catalogues as live feeds or live integrations.
- Write in plain words for a person who has never used AI. Macedonian must be Macedonian: use „вметнете“ for paste, „е-маил“, „без регистрација“ and „работни процеси“. "Skills" and "Connectors" stay in English in all languages.
- No comments in the app code. `scripts/verify-clean-code.cjs` checks this; licence notices are the only exception.
- Web work stays in public web paths and maintainer documentation. Android, the mobile prototype and other source projects are separate and read-only for this release.

## Education content

Language packs live under `edu/js/lang/{en,mk,sq}/`.

| File | Content |
| --- | --- |
| `prompts.js` | `window.__embeddedPromptsByLang[language]`: `teachers`, `administration` and `higher_ed` arrays. |
| `docs.js` | `DOCS_DATA`: guide chapters with a stable `id`, `title` and `items`; each item has an `id`, `title` and HTML `content`. |
| `tests.js` | `TEST_DATA`: questions for the test maker by age group (`primary`, `middle`, `high`) and topic. |
| `homework.js` | `HOMEWORK_DATA`: one-page sheets with a goal, tasks and ten points. |
| `lessons.js` | `LESSON_DATA`: lesson plans whose steps add up to 40 minutes. |
| `quizzes.js` | `QUIZ_DATA`: three questions at the end of each guide chapter. |

Use a nearby record in the same language and category as the schema reference. Some prompt packs carry explicit IDs/grade fields and others use their existing normalized format; preserve that format and never renumber existing entries. Education prompt sets are independently authored, so their lengths do not have to match. A UI or shared lesson change needs equivalent EN/MK/SQ wording; a source-language prompt addition must not be presented as a translation that does not exist.

Keep Macedonian AI terminology consistent with **ВИ**. Write practical tasks without real personal/student data. Match chapter and item IDs across translated guide updates and check the corresponding quiz/homework references. Do not append a synthetic About chapter; About is a shared platform page.

The AI tools are in `edu/js/tools-data.js` and the glossary in `edu/js/glossary-data.js`, each with its three languages in one record. Check the publisher's own page before you change a price, an age limit or a capability, and update the `checked` date. The words of the sheets and buttons in Resources are in `edu/js/sheet-texts.js`.

A changed prompt title changes the address of that prompt. `scripts/verify-education-texts.cjs` and `scripts/verify-education-guide.cjs` notice such changes and print the value to record when the change is on purpose.

## Business content

Category collections are in `biz/data/data-*.js`. The category registry is in `biz/src/config.js`; loading and counts also use `biz/data/data-counts.js` and the existing registry/configuration. Inspect those references when adding a category. `data-everyday.js` holds the everyday tasks: one record with three languages each. `data-agents.js` holds the 365 roles; `biz/src/agents-core.js` turns a role into a text. The guided situations are in the locale files. An English situation is marked as English in the other two languages.

Preserve original source IDs. New prompt links and favorites use category-qualified identities because IDs can repeat between collections; legacy saved IDs still need to resolve. Do not replace `promptKey`, `promptHref` or the legacy compatibility behavior with an unqualified ID. Business interface text is in `biz/locales/locales-{en,mk,sq}.js`; source prompt/agent instructions keep their recorded language.

## Development content

`dev/data/catalog.js` and `dev/data/skills/*.js` are bundled snapshots. Keep imported original files, hashes, source languages, licences and revision attribution intact. Authored guide texts are in `dev/data/web-guide-updates.json` (`set`, `replace`, `insertAfter`, `append` and `rewrite` by section) and word corrections in `dev/data/web-wording.json`, where every entry must still match. Pictures are placed by section title in `dev/data/guide-media.json`; their provenance is in `dev/assets/guide-screenshots/provenance.json`.

The maintainer sync helper reads `android/app/src/main/assets/content/` as a canonical reference. This path is outside the public web distribution. Only use the helper in a complete maintainer checkout that has that reference; do not edit native source for a web task. Normal contributors can run the portable checks without it.

## Shared interface

- Pages are built from the shared parts in `assets/ui.js` (`AINOWUi`). The same part draws plain markup in Education and React elements in Business and Development. Extend a part instead of copying it into a page.
- `assets/design-system.css` holds the only base, colour, type, spacing and print rules. There is no Tailwind. Replace a rule that is no longer needed; do not add a second one on top.
- One top bar (`ui.header`), one side menu (`AINOWNavigation`), one prompt window (`ui.reader`) and one search (`AINOWQuickSearch`) serve all pages. The start page uses the same top bar without a menu.
- Everything a person needs is visible. No part has to be unfolded.
- Use `AINOWPlatform.logo()` and the original brand SVGs. Only the round symbol takes the colour of the workspace.
- Help and About are `help.html` and `about.html`. Help is linked in the footer.
- Every new label needs English, Macedonian and Albanian.

## Checks

After a change to a text, prompt, tool, term or label, rebuild the search list:

```text
node scripts/build-search-index.cjs
```

Then run all checks from the root:

```text
node --test scripts/verify-*.cjs dev/tools/verify-web.cjs
```

With the content reference available, also run:

```text
python -X utf8 dev/tools/sync-content.py --check
```

Then check the actual browser UI: desktop sidebar, 320px and 390px mobile layouts, 767/768px navigation boundary, EN/MK/SQ, light/dark appearance, search/filter/view controls, pagination, dialog keyboard exit and focus restoration. Preserve existing saved work. Use fictional test input and never reset a user's storage to simplify testing. Record what was checked and any remaining gaps under `docs/web-v096/`.

## Prepare a release

1. Update [CHANGELOG.md](CHANGELOG.md) and the current candidate/status in the README. Keep unreleased changes labelled until publication.
2. Set the version everywhere with `scripts/bump-version.ps1 -NewVersion 0.96`. It changes the page addresses, the four offline caches and the visible version.
3. Maintain `assets/platform-files.js` and the generated `dev/offline-files.js` when shared assets change. Preserve source notices in `THIRD_PARTY_NOTICES.md`.
4. Run the applicable checks and inspect the UI. Check cached content with the origin unavailable; record the setup and limitations. Real-device and final-hosting checks are separate.
5. Set the date in `scripts/package-web.py` and run `python -X utf8 scripts/package-web.py`. It creates one ZIP, `dist/AINOW-Literacy-v0.96.zip`, with one `index.html` and one `app` folder. Check its contents and checksum, unpack it and open `index.html`. Publish that ZIP under the release titled exactly `v0.96`. Do not add separate hosting or source downloads.
6. Review the exact Git diff and file list before staging. Local native/prototype folders, raw incoming media, personal paths, generated archives and private tooling are outside the web release. Never stage the whole maintainer workspace blindly.
7. Publish or deploy only after owner authorization and the remaining release checks. Do not attach stale candidate ZIPs to a newer source revision.

Submit a focused change with the problem, resulting behavior and relevant verification. Keep GPLv3 application licensing and all original third-party notices.
