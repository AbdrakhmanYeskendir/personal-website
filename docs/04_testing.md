# 4. Testing, security and quality (T6)

Command: `npm test` (build + 18 automated tests: Node test runner, Playwright Chromium, axe-core 4.10, html-validate 9.4). Live: `BASE_URL=https://<subdomain> RELEASE=1 node --test tests/site.test.mjs`.
Evidence: `docs/evidence/test-run-1_before-fixes.txt` (11 pass / 5 fail), `test-run-2_after-fixes.txt` (16 pass), `test-run-3_after-review.txt` (17 pass, 1 live-only skipped), `test-run-4_deps-upgraded.txt`, `test-run-5_review-round-2.txt` (17 pass, 1 live-only skipped), `test-run-6_release.txt`, `test-run-live.txt`.

## 4.1 Requirements traceability
| AC | Requirement | Test(s) | Result (local) | Result (deployed) |
|---|---|---|---|---|
| AC-01 | FR-01 | T05, M-01 | Pass | Pass (live) |
| AC-02 | FR-03, NFR-08 | T03 | Pass | Pass (live) |
| AC-03 | FR-03 | T04 | Pass | Pass (live) |
| AC-04 | FR-04 | T12 (release, no TODO), M-02 | Pass after content | Pass (live) |
| AC-05 | FR-08, NFR-05 | T11 | Pass | Pass (live) |
| AC-06 | NFR-01 | T06, M-03 | Pass | Pass (live) |
| AC-07 | FR-07 | T07 | Pass (failed in run 1 → D-02) | Pass (live) |
| AC-08 | FR-07, NFR-04 | T08 | Pass | Pass (live) |
| AC-09 | NFR-02 | T09, T10, T15 | Pass | Pass (live) |
| AC-10 | FR-01, NFR-02 | T05 | Pass | Pass (live) |
| AC-11 | FR-10, NFR-04, NFR-06 | T14 | Pass | Pass (live) |
| AC-12 | FR-11 | T13 | Pass | Pass (live) |
| AC-13 | FR-02 | T01, T02 | Pass | Pass (live) |
| AC-14 | NFR-05, NFR-08 | T17 (live only), T12 | Skipped locally | Pass (live) |
| — | NFR-03 | T16 | Pass | — |
| — | NFR-05 | T18 (unit) | Pass | — |

## 4.2 Automated tests
| ID | Area | What is checked |
|---|---|---|
| T01 | Navigation / assets | 21 pages return 200; no failed CSS/JS/SVG requests |
| T02 | Links | Crawl of all internal links from all pages: 0 broken |
| T03 | Language switching | Switcher on every page points to the same page in the other language; click sets `<html lang>` |
| T04 | Language memory | Root follows browser language (ru), then remembered choice (en); no-JS fallback shows 3 buttons |
| T05 | Metadata | Unique titles, description > 40 chars, one `h1` per page |
| T06 | Responsive | No horizontal scroll at 320/375/768/1440 px on all 21 pages; Menu opens, navigates, Escape closes |
| T07 | Form errors | Trilingual error texts, summary, focus on first invalid field, `aria-invalid` |
| T08 | Form privacy | Valid submit sends 0 network requests; input with `<script>` is not injected |
| T09 | Accessibility | axe-core WCAG 2 A/AA + best practice: 0 serious/critical on 21 pages |
| T10 | Keyboard | Skip link first, visible focus, all images have `alt` |
| T11 | External links | HTTPS only, `rel=noopener` |
| T12 | i18n | Same JSON structure in kk/ru/en, UTF-8, correct `lang`, Kazakh letters present; release mode: no `TODO` |
| T13 | Error handling | Unknown URL → 404 status and trilingual page |
| T14 | Privacy / performance | Only first-party requests, no cookies set by the site, contact page < 100 KB, privacy link in every footer |
| T15 | HTML quality | html-validate recommended rules on all generated HTML |
| T16 | Motion | With `prefers-reduced-motion` all content is fully visible |
| T17 | Deployment | HTTPS and HTTP→HTTPS redirect (live only) |
| T18 | Security unit | `esc()` escapes HTML; `safeUrl()` rejects `javascript:`, `http:`, `data:` and quote injection |

## 4.3 Manual tests (with another person, 06.12.2026, live site)
| ID | Test | Tester | Device / browser | Expected | Result |
|---|---|---|---|---|---|
| M-01 | First impression: "Who is this and what does he study?" in 30 s | Aitmyrza Nurbergen | Android, Chrome | Answers correctly | Pass |
| M-02 | Read Education and Beyond class in Kazakh; report any unnatural phrase | Abdrakhman Yeskendir (native Kazakh speaker) | PC, Chrome | No errors / list of fixes | Pass, no changes needed |
| M-03 | On a real phone: switch ru → kk → en on Projects, open Menu, open a GitHub link | Aitmyrza Nurbergen | Android, Chrome | Same page each time, menu works | Pass |
| M-04 | Submit the form empty, then with valid data | Aitmyrza Nurbergen | Android, Chrome | Errors in the page language; mail app opens | Pass |
| M-05 | Browser compatibility: open the live site in Firefox and Edge; switch languages, narrow window + Menu, empty form submit | Abdrakhman Yeskendir | PC, Firefox and Microsoft Edge | Same layout, fonts and letters | Pass in both browsers |

## 4.4 Deployed-site checks
Done on 06.12.2026 at https://yeskendir.free.nf (see `06_deployment.md` 6.3 and `docs/evidence/test-run-live.txt`): HTTPS and HTTP→HTTPS redirect, 21/21 pages and all assets, security headers, Kazakh letters, 375 px layout and menu, 404 status, form errors, no third-party requests. The checks were run in a real browser on the student's computer, because the cloud test runner could not reach the host.

## 4.5 Defects and corrections
| ID | Found by | Defect | Correction | Verified by |
|---|---|---|---|---|
| D-01 | Screenshot review (CP-03) | Cards below the first screen were invisible in a full-page capture/print because the reveal animation starts at opacity 0 | Animation only after JS confirms motion is allowed; print and reduced-motion show everything | T16 |
| D-02 | T07 (run 1) | First click on "submit" was lost: an error appearing on blur pushed the button down between mousedown and mouseup | Errors appear on submit and update while typing | T07 (run 2) |
| D-03 | T15 (run 1) | 46 html-validate errors: lowercase `<!doctype>` | Uppercase `<!DOCTYPE html>` in the generator | T15 |
| D-04 | T09 (run 1) | axe reported low contrast on elements in the middle of the fade-in | Test measures final state (reduced motion); real colours pass AA | T09 |
| D-05 | Agentic review R-04 | With no email configured, the form said "your mail app should open" although nothing happened | Form hidden until an email is set; release test requires it | T07/T08 + RELEASE |
| D-06 | Agentic review R-05 | `mailto:` address was percent-encoded (`%40`), which some mail apps do not decode | Address left unencoded, subject/body still encoded | Manual M-04 |
| D-07 | Review 2, F2 | Without JS the form would submit a GET with name/email/message in the URL | Form section `hidden` in HTML, shown by `main.js` only | T07/T08 (run 5) |
| D-08 | Review 2, F3 | Language buttons ~36 px tall, below the 40 px touch target (NFR-01) | `min-height: 40px`, inline-flex centring | T06, visual check |
| D-09 | Review 2, F4 | Printing with JS on left blank gaps for not-yet-revealed cards | Print rule resets `.anim .reveal` | Manual print preview |
| D-10 | Review 2, F5 | Live regions were `display:none` while empty, so screen readers might not announce errors | One `role=status` region kept rendered and visually collapsed; field errors linked by `aria-describedby` | T07, T09 |
| D-11 | Review 2, F7 | Root and 404 declared `lang="kk"` with an English title | `lang="en"` plus `lang` spans on Kazakh/Russian text | T15, T09 |
| D-12 | Review 2, F8 | Email bypassed the URL allow-list | Strict email pattern + `safeUrl('mailto:…')` | T18, build |
| D-13 | Review 2, F9 | Key check did not look inside arrays, so a missing nested key in one language passed | `keysOf` walks arrays | build, T12 |
| D-15 | Screenshot review (report) | Main navigation started at the left edge instead of the content column (`ul` padding reset overrode `.wrap`) | `.site-nav ul.wrap` keeps the column padding | T06, screenshots |
| D-14 | Review 2, F10 | Cached CSS/JS could stay stale for 7 days after an update | `?v=<build date>` on asset URLs; expires rule for `text/javascript` | T01 |

## 4.6 Security and dependability review
| Topic | Status |
|---|---|
| HTTPS | `.htaccess` redirects HTTP → HTTPS (after the free SSL certificate is active in InfinityFree); T17 checks it live |
| Security headers | CSP `default-src 'self'`, `form-action 'none'`, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy |
| Input validation | Form: length and email checks in the browser; input never written into HTML (`textContent` only); content URLs allow-listed at build time (T18) |
| Secret handling | No secrets exist in the project; `.env` ignored; hosting/FTP password never committed or shared |
| Authentication | Not implemented by design (DD-4): no private content, so no login attack surface |
| Graceful failure | Works without JavaScript (nav open, chooser buttons); trilingual 404; storage errors caught in `main.js` |
| Dependencies | Zero runtime dependencies; dev tools only (Playwright, axe-core, html-validate); `npm audit` result in `docs/evidence/npm-audit.txt` |
| Backup | Git history on GitHub + tagged release `v1.0.0` + release ZIP |
