// Builds the submission PDFs from docs/ (needs pandoc and Playwright Chromium; dev only).
// Usage: SITE_URL=https://<site> node scripts/report.mjs [outDir]
// Output: <outDir>/01_Report.pdf, <outDir>/03_AI_Evidence.pdf, <outDir>/04_Demo.txt
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = process.argv[2] || join(ROOT, 'submission');
mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const SITE = process.env.SITE_URL || 'https://________ (fill after deployment)';
const REPO = 'https://github.com/AbdrakhmanYeskendir/personal-website';
const COMMIT = sh('git', ['rev-parse', '--short', 'HEAD']);
const TAG = (() => {
  try { return sh('git', ['describe', '--tags', '--exact-match']); } catch { /* HEAD is after the release */ }
  try {
    const t = sh('git', ['describe', '--tags', '--abbrev=0']);
    return `${t} (release commit ${sh('git', ['rev-list', '-n1', '--abbrev-commit', t])}; later commits change docs only)`;
  } catch { return 'v1.0.0 (to be tagged)'; }
})();
const DATE = '06.12.2026';
const live = 'local';
const liveShot = (n, cap) => existsSync(join(ROOT, `docs/evidence/screenshots/live_${n}.png`)) ? img(`docs/evidence/screenshots/live_${n}.png`, cap) : '';
const fence = (lang, text) => '\n```' + lang + '\n' + text.replace(/```/g, "'''") + '\n```\n';
const img = (p, cap) => `\n![${cap}](${p}){width=100%}\n`;
const shot = (n, cap) => img(`docs/evidence/screenshots/${live}_${n}.png`, cap);

const CSS = `
@page { size: A4; margin: 16mm 15mm 18mm; }
body { font: 10.5pt/1.45 "Inter","Segoe UI",Arial,sans-serif; color:#1c1917; max-width:none; margin:0; }
h1 { font-size: 18pt; margin: 18pt 0 8pt; break-before: page; color:#115e59; }
h1.title { break-before: avoid; font-size: 24pt; margin-top: 60pt; }
h2 { font-size: 13pt; margin: 14pt 0 6pt; break-after: avoid; } h3 { font-size: 11pt; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 9pt; break-inside: auto; }
th, td { border: 1px solid #d6d3d1; padding: 3pt 5pt; vertical-align: top; text-align: left; }
th { background: #f0fdfa; } tr { break-inside: avoid; }
code { font: 8.6pt/1.35 "DejaVu Sans Mono",Consolas,monospace; background:#f5f5f4; padding:0 2px; }
pre { background:#f5f5f4; padding:6pt; white-space: pre-wrap; word-break: break-word; font-size: 8pt; border-radius: 4px; }
pre code { background: none; padding: 0; }
blockquote { border-left: 3px solid #0f766e; margin: 6pt 0; padding: 2pt 10pt; color:#44403c; }
img { max-width: 100%; max-height: 225mm; display:block; margin: 6pt auto; border: 1px solid #e7e5e4; }
figure { margin: 8pt 0; break-inside: avoid; } figcaption { font-size: 9pt; color:#57534e; text-align:center; }
.cover td:first-child { width: 32%; font-weight: 600; }
header#title-block-header { display:none; }
`;

async function pdf(md, name, title) {
  const mdPath = join(OUT, `${name}.md`);
  const htmlPath = join(OUT, `${name}.html`);
  writeFileSync(mdPath, md);
  writeFileSync(join(OUT, 'report.css'), CSS);
  sh('pandoc', [mdPath, '-f', 'markdown+pipe_tables+implicit_figures', '-t', 'html5', '-s', '--embed-resources',
    '--resource-path', ROOT, '-c', join(OUT, 'report.css'), '--metadata', `title=${title}`, '-o', htmlPath]);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + htmlPath);
  await page.pdf({ path: join(OUT, `${name}.pdf`), format: 'A4', printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#78716c">${title} — <span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
    margin: { top: '16mm', bottom: '18mm', left: '15mm', right: '15mm' } });
  await browser.close();
}

const strip = (p) => read(p).replace(/^# .*\n/, ''); // drop the doc's own h1; the report adds numbered h1s
const cover = `<h1 class="title">TSIS #01 — Vibe-Coded Personal Website</h1>

<table class="cover">
<tr><td>Course</td><td>Software Engineering, KBTU</td></tr>
<tr><td>Student</td><td>Abdrakhman Yeskendir (24B030965)</td></tr>
<tr><td>Date</td><td>${DATE}</td></tr>
<tr><td>Vibe-coding platform</td><td>Claude Code (Anthropic), model Claude Opus 5.5</td></tr>
<tr><td>Public URL</td><td>${SITE}</td></tr>
<tr><td>Repository</td><td>${REPO}</td></tr>
<tr><td>Release / final commit</td><td>${TAG} / ${COMMIT}</td></tr>
<tr><td>Hosting</td><td>InfinityFree, free subdomain, system-wide SSL (nothing purchased)</td></tr>
</table>

**Contents.** 1 Requirements and Agile plan (T1) · 2 Content, privacy and ethics (T2) · 3 Software design (T3) · 4 Testing, security and quality (T6) · 5 AI-assisted workflow (T4, T7) · 6 Deployment and launch (T8) · 7 Reflection · Appendix A Screenshots · Appendix B Repository and commit history. Full AI prompts and responses: *03_AI_Evidence.pdf*.

**Summary.** A static trilingual (kk/ru/en) website with 7 pages per language (21 pages), a language chooser, a trilingual 404 page and a contact form that opens the visitor's mail app. Content is stored as one JSON file per language and rendered to HTML by a dependency-free Node build. ${'18'} automated tests (Playwright, axe-core, html-validate) are traced to 14 acceptance criteria. Two AI review rounds were run; the second, independent review produced 10 findings: 7 accepted, 2 corrected, 1 rejected.
`;

const design = strip('docs/03_design.md')
  + '\n## 3.5 Diagrams\n'
  + img('docs/wireframes/sitemap.svg', 'Figure 1. Sitemap')
  + img('docs/wireframes/wireframes-home.svg', 'Figure 2. Wireframes, desktop and mobile')
  + img('docs/uml/sequence-language-switch.svg', 'Figure 3. Sequence diagram: language switch and remembered language (source: docs/uml/sequence-language-switch.puml)')
  + img('docs/uml/components.svg', 'Figure 4. Component diagram (source: docs/uml/components.puml)')
  + '\nEditable sources: PlantUML `docs/uml/*.puml`, Mermaid `docs/uml/diagrams.md`.\n';

const testing = strip('docs/04_testing.md')
  + '\n## 4.7 Latest automated run\n' + fence('text', read('docs/evidence/test-run-5_review-round-2.txt').split('\n').filter((l) => /^(ok|not ok|# (tests|pass|fail|skipped))/.test(l)).join('\n'));

const gitlog = sh('git', ['log', '--reverse', '--date=format:%d.%m %H:%M UTC', '--format=%h  %ad  %s']);
const tree = sh('git', ['ls-files']).split('\n').filter((f) => !f.startsWith('docs/evidence/screenshots/')).join('\n');

const report = [
  cover,
  '# 1. Requirements baseline and Agile plan (T1)\n' + strip('docs/01_requirements.md'),
  '# 2. Content, privacy and ethics (T2)\n' + strip('docs/02_content_privacy.md'),
  '# 3. Software design (T3)\n' + design,
  '# 4. Testing, security and quality (T6)\n' + testing,
  '# 5. AI-assisted workflow (T4, T7)\n' + strip('docs/05_ai_workflow.md'),
  '# 6. Deployment and launch (T8)\n' + strip('docs/06_deployment.md'),
  '# 7. Reflection\n' + strip('docs/07_reflection.md'),
  `# Appendix A. Screenshots of the deployed site (${SITE})\n` + 'Taken in the student\'s browser on 06.12.2026; dark colour scheme because the browser was in dark mode.\n'
    + liveShot('en_home_desktop', 'L1. English home page, desktop')
    + liveShot('ru_projects_desktop', 'L2. Russian Projects page, desktop')
    + liveShot('kk_life_mobile', 'L3. Kazakh Beyond class page, 375 px')
    + liveShot('kk_menu_mobile', 'L4. Mobile menu open, Kazakh')
    + liveShot('404_desktop', 'L5. Trilingual 404 page (HTTP 404)')
    + '\n## Local build (Playwright, light scheme)\n'
    + shot('root_desktop', 'A1. Root language chooser (new visitor, browser language not kk/ru/en)')
    + shot('en_home_desktop', 'A2. English home page, desktop')
    + shot('kk_learning_desktop', 'A3. Kazakh Learning page')
    + shot('ru_projects_desktop', 'A4. Russian Projects page')
    + shot('en_contact_errors_desktop', 'A5. Contact form errors after an empty submit')
    + shot('kk_home_mobile', 'A6. Kazakh home page, 375 px')
    + shot('ru_menu_mobile', 'A7. Mobile menu open, Russian')
    + shot('404_desktop', 'A8. Trilingual 404 page'),
  '## Live checks\n' + fence('text', read('docs/evidence/test-run-live.txt')) + '\n# Appendix B. Repository and commit history\n' + `Repository: ${REPO}\n\n## Commits\n` + fence('text', gitlog) + '\n## Files\n' + fence('text', tree),
].join('\n\n');

const ev = (f) => read(`docs/ai/${f}`);
const evidence = [
  `<h1 class="title">TSIS #01 — AI Evidence</h1>\n\nAbdrakhman Yeskendir · ${DATE} · Platform: **Claude Code, model Claude Opus 5.5** · Repository: ${REPO} (commit ${COMMIT})\n\nThis file contains the exact prompts and complete responses of the AI exchanges listed in section 5 of the report. Times are local (UTC+5). Raw files: \`docs/ai/\` and \`docs/evidence/\` in the repository.`,
  '# Exchange summary\n' + strip('docs/05_ai_workflow.md'),
  '# E1. Planning — exact initial prompt and complete response\n## Prompt (student)\n' + fence('text', ev('E1_prompt.txt')) + '\n## Response (Claude Code)\n' + ev('E1_response.md'),
  '# E2. First output — generation of the first usable version\nPrompt: the same initial prompt (E1). The agent read the brief, the student\'s previous course reports and public GitHub repositories, and produced the commit below. Personal facts it could not know were written as `TODO`.\n' + fence('text', sh('git', ['show', '--stat', '--format=commit %h%nDate: %ad%n%n%B', '41f1cdd']))
    + img('docs/evidence/screenshots/v0_en_home_desktop.png', 'First output, English home page (v0)'),
  '# E3. Test generation and first run\nTrigger: acceptance criteria AC-01…AC-14 in `docs/01_requirements.md`. Complete output of run 1 (11 pass, 5 fail):\n' + fence('text', read('docs/evidence/test-run-1_before-fixes.txt')),
  '# E4. Debugging the lost submit click (D-02)\nTrigger: failure of T07 in run 1 (above). Response: the diagnosis in report section 4.5 (D-02) and this change:\n' + fence('diff', sh('git', ['show', '--format=%h %s%n%n%b', '56bf899', '--', 'assets/main.js'])) + '\nRun 2 after the fix:\n' + fence('text', read('docs/evidence/test-run-2_after-fixes.txt').split('\n').filter((l) => /^(ok|not ok|# (pass|fail|skipped))/.test(l)).join('\n')),
  '# E5. Self-review, round 1\nThe author agent reviewed its own diff against the requirements. Applied changes:\n' + fence('text', sh('git', ['show', '--stat', '--format=%h %s%n%n%b', '9e243ed'])),
  '# E6. Agentic review, round 2 (independent reviewer agent)\n## Exact prompt\n' + fence('text', ev('E6_review_prompt.txt')) + '\n## Complete response\n' + fence('json', ev('E6_review_response.json'))
    + '\n## Decisions (7 accepted, 2 corrected, 1 rejected)\nSee the table in section 5.3 of the summary above. Result of the fixes:\n' + fence('text', sh('git', ['show', '--stat', '--format=%h %s%n%n%b', '4b530ee'])),
  '# E7. Personal content\n' + (existsSync(join(ROOT, 'docs/ai/E7_prompt.txt'))
    ? '## Prompt (student)\n' + fence('text', ev('E7_prompt.txt')) + '\n## Response\n' + ev('E7_response.md')
    : '*To be added: the student\'s answers with personal facts and the resulting translation commit.*'),
  '# E8. Deployment\n' + (existsSync(join(ROOT, 'docs/ai/E8_prompt.txt'))
    ? '## Prompt (student)\n' + fence('text', ev('E8_prompt.txt')) + '\n## Response\n' + ev('E8_response.md')
    : '*To be added after upload: the student\'s message with the subdomain and the live test run.*'),
].join('\n\n');

await pdf(report, '01_Report', 'TSIS #01 Report — Abdrakhman Yeskendir');
await pdf(evidence, '03_AI_Evidence', 'TSIS #01 AI Evidence — Abdrakhman Yeskendir');

writeFileSync(join(OUT, '04_Demo.txt'), `Software Engineering — TSIS #01 — Abdrakhman Yeskendir

Public URL:        ${SITE}
Repository:        ${REPO}
Release tag:       ${TAG}
Final commit:      ${COMMIT}
Platform used:     Claude Code (Anthropic), model Claude Opus 5.5
Hosting:           InfinityFree, free subdomain, system-wide SSL certificate (nothing purchased)

Pages (each in kk, ru, en): Home, Education, Learning, Projects, Beyond class, Plans, Contact + privacy statement.
Root "/" chooses the language (remembered choice, then browser language, then three buttons). Unknown URLs show a trilingual 404.

How to test quickly:
  1. Open ${SITE}/ and pick a language; switch language on any page — the same page opens.
  2. Narrow the window to a phone width — the Menu button opens and closes the navigation (Escape closes it).
  3. Contact page: submit the empty form (errors in the page language), then valid data (your mail app opens; nothing is sent to a server).

Known limitations:
  - InfinityFree serves a short JavaScript anti-bot check and sets its own "__test" cookie; simple tools like curl may see that page instead of the site. The site itself sets no cookies.
  - The contact form uses mailto: (no server mail on the free plan), so a mail app is needed; the address is also shown as text.
  - Automated tests run in Chromium; checked by hand in Chrome (PC, Android), Edge and Firefox. Safari not checked.
  - Free plan limits (daily hits, possible suspension of inactive accounts); the site can be re-deployed from the repository.
`);
console.log(`Wrote 01_Report.pdf, 03_AI_Evidence.pdf, 04_Demo.txt to ${OUT}`);
