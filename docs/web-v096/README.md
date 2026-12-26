# AINOW v0.96: record of the work

State on 26 December 2026. The list of changes for users is in `CHANGELOG.md`; the release text is in `docs/RELEASE-NOTES-v0.96.md`.

## What was done

- **Look and structure.** One style sheet (`assets/design-system.css`) and one set of shared parts (`assets/ui.js`) for all pages. Tailwind and Fuse are gone. One search for the whole app (`assets/search.js`, `assets/quick-search.js`, `assets/search-index.js`).
- **Education.** 25 guide chapters with 85 topics and 75 questions, six of the chapters for universities. Four group pages (`edu/views/audience.js`). Tests, homework and lesson plans with print, PDF and Word (`edu/js/test-maker.js`, `edu/js/sheets.js`, `edu/js/word-file.js`).
- **Business.** 96 everyday prompts in three languages, 365 roles in three languages, eight guided situations. The 100 Macedonian and 100 Albanian templates speak to the AI in the simple form; the Albanian ones are written anew.
- **Situations.** The list shows the eight situations that exist in three languages. The 445 older English ones stay in the data: their addresses open and saved ones are still listed for the person who saved them (`listed` in `biz/src/situations-core.js`).
- **Development.** Plain texts in three languages and a Skill builder (`dev/skill-core.js`, `dev/skill-builder.js`) that follows the open specification at agentskills.io and the help pages of the makers, read on 26 December 2026.
- **Facts.** Mistakes in the school prompts were corrected in the three languages. Claims with a date in the glossary and the list of AI tools were checked on official pages on 26 December 2026.

Addresses, source IDs, saved work and both backup formats of v0.95 stay valid. The addresses of all 1,106 Education prompts were compared before and after the corrections and are the same.

## How the texts were read

AI editors read all Macedonian and Albanian texts from the first line to the last. A second, independent AI editor decided on every proposed correction, and a script checked placeholders, blanks and banned words before anything was written. Almost 3,000 places were corrected. No native speaker has read the texts yet.

## What was checked

- 787 automated checks in 45 files (`scripts/verify-*.cjs` and `dev/tools/verify-web.cjs`, run with `node --test`). The speed check of the search needs a quiet computer, so it runs alone.
- 46 pages in each of the three languages, opened by script at 320 and 1280 pixels: no sideways scroll, one main heading, the right language, no error.
- Contrast, names of controls, heading order and target size on the new and changed screens, light and dark, with axe-core.
- The ZIP: unpacked into a folder with Cyrillic letters in its name, 37 pages opened without internet, 406 local links followed.

## Not checked

- Firefox, Safari, physical phones and screen readers.
- Save as PDF, Save as Word file and Print by hand on a printer.
- Adding a finished skill in a real account of Claude, ChatGPT, Gemini or Copilot.
- A reading by native speakers.

## For maintainers

- After a change of content run `node scripts/build-search-index.cjs`.
- `python scripts/package-web.py` writes the ZIP and its checksum to `dist/`.
