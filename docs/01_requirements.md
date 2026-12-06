# 1. Requirements baseline and Agile plan (T1)

## 1.1 Vision, audience and goals
**Vision.** A small, honest, trilingual personal website that presents Abdrakhman Yeskendir as a KBTU student and junior developer, and that is itself evidence of a disciplined engineering process.

| Audience | Goal on the site |
|---|---|
| Teacher / teaching assistants | Verify required content, languages, process evidence |
| Recruiters, internship mentors | Understand skills and projects in under a minute, find GitHub |
| Classmates, project teammates | Find projects and a contact channel |
| Kazakh- and Russian-speaking family/community | Read the same content in their language |

**Scope (in).** 7 pages × 3 languages (kk, ru, en): Home, Education, Learning portfolio, Projects, Beyond class (hobbies, achievements, extracurricular), Plans, Contact + privacy. Language chooser at `/`, trilingual 404, sitemap.
**Out of scope / exclusions.** Login and private area (no restricted content is published, so authentication would add risk without value), blog/CMS, server-side form handling, analytics, photos of other people, grades, documents, student ID, phone, home address.
**Constraints.** Free InfinityFree hosting and free subdomain only, no purchases; static files (no build on the server); individual work; deadline 06.12.2026 23:59; no paid AI subscriptions.
**Risks.**

| ID | Risk | L×I | Mitigation |
|---|---|---|---|
| R-01 | AI-generated text contains invented facts | 3×3 | Facts only from the student; build `--strict` fails on `TODO`; manual review |
| R-02 | Poor Kazakh/Russian translation | 2×3 | Native-speaker review by the student; same keys in all JSON files (build check) |
| R-03 | Oversharing personal data | 2×3 | Content classification (T2), privacy statement |
| R-04 | InfinityFree limits (no SMTP, anti-bot JS check, SSL delay) | 2×2 | Static site, mailto form, documented limitations |
| R-05 | Deadline on the same day | 3×2 | Two short iterations, automation first |

## 1.2 Functional requirements
| ID | Requirement |
|---|---|
| FR-01 | The home page shows the name, a short introduction and a clear language selector. |
| FR-02 | Every page has the same main navigation to all 7 pages and marks the current page. |
| FR-03 | Every page has a language switcher that opens the same page in Kazakh, Russian or English; the last language the visitor viewed is remembered in the browser and used by the root page (decision after review F6). |
| FR-04 | The Education page shows KBTU, the major and the previous high school. |
| FR-05 | The Learning page lists completed subjects with accurate descriptions. |
| FR-06 | The Beyond class page lists hobbies, achievements and extracurricular activities. |
| FR-07 | The Contact page shows professional links and a contact form that validates input in the page language and does not store or send data to a server. |
| FR-08 | The Projects page lists projects with descriptions and safe (HTTPS, `noopener`) links to source code. |
| FR-09 | The Plans page shows future study and career plans. |
| FR-10 | Every page footer links to the privacy statement. |
| FR-11 | Unknown URLs show a trilingual 404 page with links to all three home pages. |

## 1.3 Non-functional requirements
| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | No horizontal scroll from 320 px to 1920 px; navigation usable on touch (targets ≥ 40 px). |
| NFR-02 | Accessibility | WCAG 2.1 AA basics: correct `lang`, skip link, labelled form controls, alt text, visible focus; 0 serious/critical axe-core violations; valid HTML. |
| NFR-03 | Usability | Any content reachable in ≤ 2 clicks from any page; animations respect `prefers-reduced-motion`. |
| NFR-04 | Privacy | No private identifiers published; no analytics, third-party scripts or cookies set by the site. |
| NFR-05 | Security | HTTPS only (redirect), security headers incl. CSP, only `https:`/`mailto:` links, no secrets in the repository, form input never inserted as HTML. |
| NFR-06 | Performance | Each page < 100 KB transferred, no external requests, no framework. |
| NFR-07 | Maintainability | Content separated from templates (JSON per language); one build command; README and AGENTS.md; automated tests. |
| NFR-08 | Internationalisation | UTF-8, `<html lang>` per page, identical structure in all languages, Kazakh letters (ә ғ қ ң ө ұ ү һ і) render on the deployed site. |

## 1.4 User stories and acceptance criteria
| Story | Acceptance criteria (Given / When / Then) |
|---|---|
| US-01 As a recruiter I want to see who Yeskendir is at a glance, so that I can decide whether to read further. | **AC-01** Given I open `/en/`, when the page loads, then I see the name, a tagline, a 2–3 sentence intro and links to all sections. **AC-10** Given any page, then it has a unique, meaningful title and description and exactly one `h1`. |
| US-02 As a Kazakh- or Russian-speaking visitor I want to switch language on any page, so that I can read in my language without getting lost. | **AC-02** Given I am on any page in any language, when I choose another language, then the same page opens in that language and `<html lang>` matches it. **AC-03** Given I chose a language before, when I open `/`, then I go to that language; given a new visitor, the browser language is used; without JavaScript the chooser still works. |
| US-03 As a teacher I want to see education details, so that I can check required content. | **AC-04** Given the Education page in any language, then KBTU, the major and the previous school are shown. |
| US-04 As a classmate I want to see projects with code links, so that I can look at the work. | **AC-05** Given the Projects page, then every project has a description, technologies and an HTTPS link that opens in a new tab with `rel="noopener"`. |
| US-05 As a mobile visitor I want a readable layout, so that I can use the site on my phone. | **AC-06** Given a 320–768 px screen, then there is no horizontal scroll and the Menu button opens and closes the navigation (also with Escape). |
| US-06 As a visitor I want to send a message, so that I can contact Yeskendir. | **AC-07** Given the contact form with invalid input, when I submit, then error messages appear in the page language and focus moves to the first invalid field. **AC-08** Given valid input, when I submit, then my mail app opens with the message and no data is sent over the network. |
| US-07 As a keyboard or screen-reader user I want an accessible site. | **AC-09** Given any page, then the first Tab reaches the skip link, focus is visible, images have alt text and axe-core reports no serious/critical issues. |
| US-08 As a privacy-conscious visitor I want to know what happens to my data. | **AC-11** Given any page, then the footer links to the privacy statement and the site makes no third-party requests and sets no cookies itself. **AC-12** Given an unknown URL, then a trilingual 404 page is shown. **AC-13** Given any page, then all internal links and assets load (no 404s). **AC-14** Given the deployed site, then it is served over HTTPS (HTTP redirects) and Kazakh/Cyrillic text renders correctly. |

## 1.5 Prioritised backlog and iterations
| # | Item | Links | Priority | Iteration |
|---|---|---|---|---|
| B-01 | Requirements, stories, content plan, privacy classification | T1, T2 | Must | 1 |
| B-02 | Design: sitemap, wireframes, UML, architecture decisions | T3 | Must | 1 |
| B-03 | Generator + 7 page templates + 3 JSON content files | FR-01…FR-11 | Must | 1 |
| B-04 | Language switcher, root chooser, remembered language | FR-03, AC-02/03 | Must | 1 |
| B-05 | Responsive layout, mobile menu, reduced motion | NFR-01/03 | Must | 1 |
| B-06 | Contact form with trilingual validation (mailto) | FR-07, AC-07/08 | Must | 1 |
| B-07 | Automated tests (18) + traceability | T6 | Must | 2 |
| B-08 | Fix defects from tests and agentic review | T6, T7 | Must | 2 |
| B-09 | Real personal content from the student, translation review | T2, T5 | Must | 2 |
| B-10 | .htaccess (HTTPS, headers, 404), deploy to InfinityFree, live tests | T8 | Must | 2 |
| B-11 | Photo gallery behind login | — | Won't (this release) | — |
| B-12 | Additional language (e.g. Turkish) | — | Could | later |

**Iteration 1 (06.12, 18:13–18:20 local time):** B-01…B-06 → first usable version (commit `41f1cdd`).
**Iteration 2 (06.12, from 18:20 local time):** B-07…B-10 → tests, fixes, review, real content, release.

## 1.6 Supervision checkpoints — what changed
| Checkpoint | Evidence | Change after review |
|---|---|---|
| CP-01 Requirements | this document | Login removed from scope (no private content → no need; cosmetic login gets no credit). Grades/ID/phone moved to "omitted". |
| CP-02 Design | `03_design.md`, UML, wireframes | Chose static pages per language instead of client-side translation (see D-1). |
| CP-03 Prototype | commit `41f1cdd`, screenshots `v0_*` | Below-the-fold cards were invisible in full-page capture → reveal animation made opt-in and reduced-motion safe. |
| CP-04 Quality | test runs 1 and 2, review log | Form submit bug D-02 fixed; HTML doctype fixed; review findings applied; second agentic review (F1–F10): 7 accepted, 2 corrected, 1 rejected (see `05_ai_workflow.md`). |
| CP-05 Launch | `06_deployment.md`, Demo.txt | Public URL, live tests, limitations recorded. |

Note: the checkpoints were run as self-reviews against the teacher's checkpoint list because the whole TSIS was completed on the deadline day; the teacher's own comments, if received, should be added here.
