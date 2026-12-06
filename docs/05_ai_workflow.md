# 5. AI-assisted workflow (T4, T7)

**Platform.** Claude Code (Anthropic), model **Claude Opus 5.5**, cloud session in the Claude app, 06.12.2026. No paid subscription was bought for this work.
**How it was used.** One agent did the planning, code, tests and documents in a Git repository. A second, separate reviewer agent (Claude Code `code-review` skill, run as a forked agent that sees only the repository and the prompt) reviewed the result. Every change made by AI went through `npm test` and a commit. The student supplied all personal facts and reviewed the texts.
All times are local (Asia/Qyzylorda, UTC+5). The complete prompts and responses are in `03_AI_Evidence.pdf`.

## 5.1 Exact initial prompt and first output (T4)
**Prompt (student, 18:13, with the brief "Lesson 14 - Software Engineering - TSIS 01.pdf" attached):**
> Сделай полностью все что сможешь и после скажи что требуется от меня

*(English: "Do everything you can completely, and then tell me what is required from me.")*

**First output (18:13–18:18):**
1. A plan and 6 questions about the student's facts. The agent refused to invent facts, because the brief penalises fabricated content.
2. Commit `41f1cdd`, "first usable version": 3 JSON content files, the generator, CSS/JS and `.htaccess`, building 21 pages. Facts the agent did not know were left as `TODO`.
3. Screenshots `v0_en_home_desktop.png` and `v0_kk_home_mobile.png`.

## 5.2 Exchange log
| # | Time | Purpose | Prompt / trigger (exact text in evidence) | AI output | Decision |
|---|---|---|---|---|---|
| E1 | 18:13 | Planning | Student prompt above + PDF | Plan for T1–T8, 6 questions about personal facts, list of actions for the student (GitHub repo, InfinityFree account) | Accepted |
| E2 | 18:14–18:18 | Generation | Same prompt; the agent read the brief, the student's earlier reports and their public GitHub repositories to describe courses and projects | Repository, generator, 21 pages, commit `41f1cdd` | Accepted. Personal facts were left as `TODO` and are not invented. |
| E3 | 18:18–18:21 | Tests | Requirements FR/NFR and AC-01…AC-14 from `01_requirements.md` | 17 automated tests, run 1: 11 pass, 5 fail (`test-run-1_before-fixes.txt`) | Accepted. 3 failures were real defects, 2 were test bugs. |
| E4 | 18:21 | Debugging | Failure output of T07 ("first click on submit was lost") | Diagnosis: the blur error pushed the button down between mousedown and mouseup. Fix: errors on submit, then live update (D-02). Also doctype fix (D-03) and reduced-motion axe run (D-04). | Accepted. Run 2: 16 pass. |
| E5 | 18:22–18:24 | Self-review, round 1 | Agent's own review of the diff against requirements | `esc`/`safeUrl` moved to `lib.mjs` with unit test T18; no false "mail app will open" message (D-05); mailto not percent-encoded (D-06); `lang` spans on the root page | Accepted |
| E6 | 18:27 | **Agentic review, round 2** (independent reviewer agent) | `/code-review medium` with the prompt in 5.3 | 10 findings F1–F10 (complete JSON in evidence) | **7 accepted, 2 corrected, 1 rejected** (5.3). Commit `4b530ee`, run 5: 17 pass, 1 skipped (live-only). |
| E7 | 18:35–18:45 | Personal content | Student's answers and portal screenshots (exact text in evidence) | Facts written in kk/ru/en, 0 `TODO`, release build and release tests pass. The grant number, ID, grades and screenshots are not published. | Accepted. Achievements were suggested by the AI from the student's facts and confirmed by the student; the student reviews the Kazakh and Russian wording. |
| E8 | 18:41–19:00 | Deployment | Student's screenshots of InfinityFree (account, SSL notice, File Manager) | Upload steps, live checks in the student's browser, 5 live screenshots | Accepted. The free subdomain uses a system-wide SSL certificate, and the docs were corrected. |

## 5.3 Agentic review round 2: accepted, corrected and rejected suggestions
Prompt given to the reviewer agent (exact):
> medium /home/user/personal-website (whole repository at HEAD 6d14a55: scripts/build.mjs, scripts/lib.mjs, scripts/serve.mjs, assets/main.js, assets/style.css, public/.htaccess, tests/site.test.mjs). Review against requirements docs/01_requirements.md (FR-01..FR-11, NFR-01..NFR-08), security, accessibility and maintainability.

| ID | Finding (short) | Decision | What was done and why |
|---|---|---|---|
| F1 | Playwright is not in `devDependencies`, so `npm test` breaks on a clean checkout | **Corrected** | The suggestion was to add and lock Playwright. In this environment Playwright is preinstalled globally and reinstalling a second version breaks the browser path. So the test file now prints a clear install command when Playwright is missing, and the README explains it. |
| F2 | Without JS the form submits a GET with the visitor's data in the URL | **Accepted** | Form section is `hidden` in the HTML and shown by `main.js` (D-07) |
| F3 | Language buttons are about 36 px tall, below the 40 px target | **Accepted** | `min-height: 40px`, centred (D-08) |
| F4 | Printing leaves blank gaps for blocks that have not been revealed | **Accepted** | Print CSS resets the animation (D-09) |
| F5 | Live regions with `display:none` may not be announced; 4 polite regions update together | **Corrected** | Accepted the problem, changed the fix: one `role=status` region is always rendered and only collapsed visually. Field errors are not live regions but are linked by `aria-describedby`, so they are read when focus moves to the field (D-10). |
| F6 | Page load overwrites the saved language, not only the explicit switcher click | **Rejected** | Reason: a visitor who follows a link to `/en/…` and reads in English most likely wants English next time. "Last viewed language" is simpler and predictable. FR-03 was reworded to state this behaviour, and T04 tests it. |
| F7 | Root and 404 pages say `lang="kk"` but have an English title | **Accepted** | `lang="en"` and `lang` spans (D-11) |
| F8 | Email does not go through the URL allow-list | **Accepted** | Strict pattern + `safeUrl` (D-12) |
| F9 | Key-equality check does not look inside arrays | **Accepted** | `keysOf` walks arrays (D-13) |
| F10 | CSS/JS cached for 7 days without a version | **Accepted** | `?v=<build date>` on asset URLs (D-14) |

## 5.4 What AI did well and where it needed control
- **Well.** It produced the generator, 21 pages, tests and documents in about 15 minutes. It found real defects by testing, such as D-02, which a person would hardly notice. The independent reviewer found problems the author agent had missed (F2, F5).
- **Needed control.**
  - The first test run had 2 bugs in the tests themselves.
  - The first contrast failures were false positives caused by the fade-in animation.
  - The reviewer's F1 fix would not work in this environment, and F6 contradicted a deliberate design choice.
  - AI cannot know the student's school, hobbies or plans, so every personal fact comes from the student, and the release build refuses to run while any `TODO` is left.
- **Limits of the environment.** Only Chromium was available, so Firefox and Edge were checked manually (M-05). Downloading PlantUML and Mermaid renderers was blocked, so the SVG diagrams were drawn by a script, and the `.puml`/Mermaid sources stay editable.
