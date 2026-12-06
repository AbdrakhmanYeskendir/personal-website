# 3. Software design (T3)

## 3.1 Sitemap and wireframes
- Sitemap: `docs/wireframes/sitemap.svg` — `/` (language chooser) → `/kk/`, `/ru/`, `/en/` → 6 inner pages each; trilingual `/404.html`.
- Wireframes (desktop 1280 px, mobile 375 px): `docs/wireframes/wireframes-home.svg`. Inner pages reuse the same header and footer with a single 46 rem content column.

## 3.2 Architecture
**Style:** static site generated at build time ("JAMstack without a framework").

```
content/{kk,ru,en}.json ──► scripts/build.mjs ──► dist/<lang>/<page>/index.html (21 pages)
assets/ (CSS, JS, SVG) ─────────────────────────► dist/assets/
public/.htaccess ───────────────────────────────► dist/.htaccess  ──upload──► InfinityFree htdocs/
```

| Part | Responsibility |
|---|---|
| `content/*.json` | All text per language (content separated from presentation). Same keys in every file — the build fails otherwise. |
| `scripts/build.mjs` | Layout + 7 page renderers, escaping, URL allow-list, sitemap/robots, root chooser, 404. `--strict` fails on `TODO`. |
| `scripts/lib.mjs` | Pure helpers `esc`, `safeUrl` (unit-tested). |
| `assets/style.css` | One stylesheet with design tokens, light/dark scheme, responsive rules, reduced-motion rule. |
| `assets/main.js` | Progressive enhancement only: remember language, root redirect, mobile menu, reveal animation, form validation → `mailto:`. |
| `public/.htaccess` | HTTPS redirect, security headers (CSP, nosniff, frame-deny), 404 page, caching. |
| `tests/site.test.mjs` | 18 automated acceptance tests (Playwright Chromium, axe-core, html-validate). |

**Navigation.** Every page has the main nav (7 links, `aria-current="page"`) and the language switcher (3 links, `aria-current="true"`). On ≤ 640 px the nav collapses behind a Menu button (`aria-expanded`, Escape closes). Without JavaScript the nav simply stays open.

**Language switching.** Each language has its own URL prefix. The switcher links to the *same page* in the other language (`/en/projects/` ↔ `/kk/projects/`), each page declares `<html lang>`, `hreflang` alternates and a canonical URL. The root `/` reads the remembered choice from `localStorage` (key `site-lang`), then the browser language, otherwise shows three buttons. Sequence diagram: `docs/uml/sequence-language-switch.(puml|svg)`.

**Storage.** No database and no server code. Only `localStorage["site-lang"]` in the visitor's browser. The contact form is processed in the browser and opens the visitor's email app (`mailto:`); nothing is stored on the server. Source backup = Git repository on GitHub + release ZIP.

Component diagram: `docs/uml/components.(puml|svg)`; Mermaid copies: `docs/uml/diagrams.md`.

## 3.3 Design decisions and trade-offs
| ID | Decision | Alternatives | Trade-off |
|---|---|---|---|
| DD-1 | Pre-render one static HTML page per language and page (21 files). | Client-side i18n (one page + JS dictionary); PHP with `?lang=`. | + works without JS, correct `lang` and titles for search engines and screen readers, no server code on InfinityFree. − content must be rebuilt after each change (one command). |
| DD-2 | No CSS/JS framework; hand-written CSS with tokens. | Bootstrap / Tailwind via CDN. | + < 30 KB per page, no third-party requests (privacy, CSP `self`), full control of contrast. − more CSS to maintain, no ready components. |
| DD-3 | Contact via `mailto:` form with client-side validation. | PHP `mail()` (disabled on InfinityFree free plan), third-party form service. | + no personal data stored or sent to third parties, no spam endpoint. − requires the visitor to have an email app; documented in the privacy statement. |
| DD-4 | No login / private area. | PHP session login with hashed password. | + no authentication attack surface; nothing private is published. − no private gallery (backlog B-11, "Won't"). |

## 3.4 Reuse and licences
| Component | Use | Licence |
|---|---|---|
| Own code (build, CSS, JS, tests) | whole site | MIT (`LICENSE`) |
| Playwright | browser tests (dev only, not deployed) | Apache-2.0 |
| axe-core 4.10 | accessibility checks (dev only) | MPL-2.0 |
| html-validate 9.4 | HTML validation (dev only) | MIT |
| System font stack | typography, no web fonts downloaded | OS fonts |
| Avatar and favicon | own SVG initials "AY", no photo | MIT (own work) |

Nothing from the reused packages is shipped to visitors; `dist/` contains only own files.
