# AINOW web v0.96

v0.96 is the redesign of the web app that the owner asked for in December 2026. It builds on v0.95 (Education, Business and Development in one app). Where an older note in `docs/` disagrees with this file, this file wins.

## Limits

- Android and mobile-prototype are read-only for web work. Do not rebuild, edit or replace their source, state or delivered packages. AI Balkans is read-only too.
- Commit, publish or deploy only when the owner asks for it.
- No new framework, build step, API, account, telemetry or remote AI. The app must open with a double-click on `index.html`, from a folder, without internet. Ordinary static hosting keeps working with the same addresses.
- Nothing in the web app depends on android/ or mobile-prototype/ at run time.
- Preserve source IDs, links, saved work, storage keys (also `ainow_dev_v095`) and both backup formats. Business and Development keep separate notes and saves.
- Imported Skills, Connectors and workflows keep their text, language, author, licence, revision and source links. Do not describe them as live or automatically updated.

## Words

- Write for a person who has never used AI: short sentences, plain words, a concrete example, no jargon and no sales talk.
- Every label and every AINOW text exists in English, Macedonian and Albanian. Macedonian must be Macedonian, never Bulgarian, Serbian, Russian or Ukrainian.
- Macedonian: paste is „вметнете“, email is „е-маил“ (masculine), „без регистрација“ (never „без сметка“), workflow is „работен процес“. Albanian: "pa regjistrim", "rrjedhë pune", the glossary is "Glosar".
- "Skills" and "Connectors" stay in English in all languages. MCP appears only where the technical standard is explained.
- The parts are called Education, Business and Development; the list of them is Workspaces (Простори, Hapësirat). DEV is only the small label beside the logo.
- Interface texts are polite. School sheets speak to one pupil; texts written to the AI use the simple form.

## Look

- White page, near-black text, light grey areas with white panels, Google Sans, black main button (white in dark mode). The colour of a workspace appears only in working elements: Education #F65C23, Business #239B79, Development #9D89DB.
- No coloured background shapes, circles, gradients, glows, cream or terracotta. No labels above headings, no emoji as icons.
- Nothing is folded away: no accordions, tabs or "show more" for content.
- One icon has one meaning. A house is the overview of the current workspace, nine dots are the workspaces.
- Use the original wordmark through `AINOWPlatform.logo()`; never redraw it. Only the round symbol takes the workspace colour. EDU, BIZ and DEV stand beside it on desktop only.

## Structure

- `assets/ui.js` (`AINOWUi`) holds the shared parts for all pages, `assets/design-system.css` the only base, colour, type, spacing and print rules. Reuse and extend them; replace rules instead of adding a second layer. No Tailwind.
- One top bar on every page with the same language button, also on the start page. One side menu (`AINOWNavigation`): fixed from 768px, on phones it opens from the right. One prompt window. One search for the whole app (`AINOWQuickSearch`, Ctrl+K).
- Settings and About stay at the bottom of the side menu. Help is linked in the footer only.
- Help, About and Settings are `help.html`, `about.html` and `settings.html` for the whole app; older links lead there. Help explains a task on the page before it links to a workspace.
- Education opens with "Where do you work or study?" and four groups (`edu/views/audience.js`, `#/for/<group>`). A group page shows only what fits that group. Filters of the prompt library belong to its address.
- The Skill builder (`dev/skill-core.js`, `dev/skill-builder.js`) follows the published rules of each app; check the linked official pages before you change a step or a limit.
- BIZ opens on its overview; the prompt library is `biz/index.html#/prompts`. Prompt links and saves use the category and the id.
- About keeps the wordmark map, all eight reviewed areas of the programme and AI Balkans with the unchanged original SVG. Services leads with AINOW training and contact; CTRLab is a small partner section with its original SVGs.
- Platform GitHub links use https://github.com/AINOW-Society/.
- No comments in the app code. Licence notices are the only exception.
- After a content change run `node scripts/build-search-index.cjs`.

## Checks

- `node --test scripts/verify-*.cjs dev/tools/verify-web.cjs` must be green.
- Look at the real pages at 320, 390, 768, 1024 and 1440 pixels, in light and dark, in the three languages, and open the unpacked download from a folder. Never claim a check on a physical device that was only emulated.
- Record what was checked and what is still open in `docs/web-v096/`. `scripts/serve-web.py` serves only public web paths on port 4180.

## Release

- One release titled exactly `v0.96` with one file, `AINOW-Literacy-v0.96.zip`. It holds one `index.html` and one `app` folder. No separate source or hosting packages, no subtitle. Android stays out.
