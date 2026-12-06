# 2. Content, privacy and ethics (T2)

## 2.1 Content inventory (all three languages)
Source of truth: `content/kk.json`, `content/ru.json`, `content/en.json` (same keys; the build fails if a key is missing in one language).

| Page | Content item | kk | ru | en | Source / owner |
|---|---|---|---|---|---|
| Home | Name, tagline, intro (3 paragraphs), 6 section cards | ✓ | ✓ | ✓ | Student (facts), text drafted with Claude Code and reviewed by the student |
| Education | KBTU (2024 – now), major, previous school | ✓ | ✓ | ✓ | Student |
| Learning | 6 completed courses with descriptions | ✓ | ✓ | ✓ | Student; descriptions checked against own course repositories (PP2, Web-Dev, Data-Bases, Applied-Cryptography, research-university-system) |
| Projects | 4 projects with technologies and GitHub links | ✓ | ✓ | ✓ | Student's own public repositories (github.com/AbdrakhmanYeskendir) |
| Beyond class | hobbies, achievements, activities | ✓ | ✓ | ✓ | Student |
| Plans | short- and long-term plans | ✓ | ✓ | ✓ | Student |
| Contact | GitHub link, public email, form labels, 5 validation messages, privacy statement (4 points) | ✓ | ✓ | ✓ | Student |
| All pages | navigation labels, buttons, skip link, footer, page titles and meta descriptions | ✓ | ✓ | ✓ | Own text |
| 404 | title and text in kk/ru/en | ✓ | ✓ | ✓ | Own text |

**External items (images, icons, certificates).**

| Item | Source | Owner / licence |
|---|---|---|
| Avatar (initials "AY" on gradient) | `assets/avatar.svg`, hand-written SVG | Student, MIT |
| Favicon | `assets/favicon.svg`, hand-written SVG | Student, MIT |
| Photos | none published | — |
| Certificates / documents | none published | — |
| Icons / fonts | none downloaded; system fonts | OS |

No information or photograph about another person is published. The OOP project mentions "team of 3" without naming teammates; teammates' names would need their permission.

## 2.2 Classification of personal details
| Detail | Class | Reason |
|---|---|---|
| Full name (Abdrakhman Yeskendir) | Public | Needed to identify the author |
| University (KBTU), city (Almaty), start year | Public | Required content, low risk |
| Major, previous school (name or city only) | Public | Required content; student decides how specific |
| Completed courses (names, descriptions) | Public | Required content |
| Projects and GitHub profile | Public | Already public; shows skills |
| Hobbies, achievements, activities, plans | Public | Required content; only what the student agreed to |
| Work experience (sales, study-abroad consulting, ~8 months, results) | Public, employer name omitted | Shows achievements; the employer is not named at the student's request |
| State grant (fact only) | Public; grant number omitted | Achievement; the number is a private identifier |
| Contact email | Public (separate, non-personal address recommended) | Required contact method without exposing private data |
| Grades, GPA, transcripts | Omitted | Brief forbids grades |
| Student ID (24B…) | Omitted | Private identifier |
| Phone number, home address, date of birth | Omitted | Private identifiers |
| Photos of the student | Omitted (initials avatar instead) | Reduces face-recognition / scraping risk |
| Photos or names of other people | Omitted | No permission obtained |

## 2.3 Privacy and ethical risk assessment
| Risk | Assessment | Mitigation |
|---|---|---|
| Oversharing | Personal sites are scraped and archived; details cannot be taken back. | Classification above; no ID, phone, address, grades, photos. Privacy statement on every page footer. |
| Copyright | Copying text, photos or templates from other sites or the example sites (Karpathy, Fridman, Eric). | Only studied for structure; all code, text and images are own work; licences of dev tools listed in `03_design.md`. |
| False claims | AI assistants invent achievements and experience. | Every factual sentence comes from the student; placeholders are `TODO` and `npm run build:release` refuses to build while any remain; course descriptions were checked against the student's own repositories. |
| Bias in generated text | AI text can over-praise ("passionate", "expert") or use culturally odd phrasing in Kazakh. | Plain, factual tone; no superlatives; the student (native Kazakh speaker, fluent Russian) reviews all three translations. |
| Account security | Hosting, GitHub and email accounts could be taken over and the site defaced. | Unique passwords + 2FA on GitHub and email; InfinityFree password never shared or committed; no secrets in the repository (`.gitignore` covers `.env`); site is static, so there is no admin panel to attack. |
| Visitor data | Contact messages could leak if stored. | Form never sends or stores data; it opens the visitor's own mail app; no analytics or cookies by the site. |

## 2.4 Contact method
A public email address (preferably a separate address used only for the site) shown on the Contact page, plus the GitHub profile. The form builds a `mailto:` message in the visitor's browser. No phone number or messenger account is exposed.
