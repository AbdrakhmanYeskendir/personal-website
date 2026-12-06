# Personal website — Abdrakhman Yeskendir

Trilingual (Қазақша / Русский / English) personal website built for **KBTU Software Engineering, TSIS #01 "Vibe-Coded Personal Website"**.
Static HTML generated from JSON content, no framework, no runtime dependencies, hosted on InfinityFree.

- Live site: see `04_Demo.txt` / release notes (InfinityFree free subdomain, HTTPS)
- Pages: Home, Education, Learning, Projects, Beyond class, Plans, Contact (+ privacy) — in each of `kk`, `ru`, `en`
- Docs: [`docs/`](docs) — requirements, privacy, design + UML, testing + traceability, AI workflow, deployment

## Requirements
Node.js 20+ (no runtime packages). Tests need Playwright with Chromium. It is not in `devDependencies` because the course machine already has it globally; on a new machine run `npm i -D playwright && npx playwright install chromium` (the test file prints this hint if Playwright is missing).

## Commands
| Command | What it does |
|---|---|
| `npm install` | Installs dev-only test tools (axe-core, html-validate) |
| `npm run build` | Builds `dist/` from `content/*.json` (warns about `TODO`) |
| `npm run build:release` | Same, but **fails** if any `TODO` placeholder or missing translation key remains |
| `npm run serve` | Serves `dist/` on http://127.0.0.1:8080 (Apache-like: directory index + 404) |
| `npm test` | Build + 18 automated tests (Playwright, axe-core, html-validate) |
| `BASE_URL=https://<site> RELEASE=1 node --test tests/site.test.mjs` | Same tests against the deployed site |

Set the public URL for canonical/hreflang/sitemap with `SITE_URL=https://<subdomain> npm run build:release`.

## Project structure
```
content/        kk.json, ru.json, en.json — all text (same keys in every file)
assets/         style.css, main.js, avatar.svg, favicon.svg
public/         .htaccess (HTTPS redirect, security headers, 404)
scripts/        build.mjs (generator), lib.mjs (escaping, URL allow-list), serve.mjs (local server)
tests/          site.test.mjs (acceptance tests T01–T18)
docs/           requirements, design, UML (.puml + Mermaid + SVG), wireframes, testing, AI evidence, deployment
dist/           build output — upload its contents to InfinityFree htdocs/ (not committed)
```

## Editing content
Change the text in all three `content/*.json` files (keep the keys identical), run `npm test`, then `npm run build:release` and upload `dist/`.

## Deploy (InfinityFree)
1. Control panel → SSL/TLS → issue the free certificate for the subdomain (needed before the HTTPS redirect).
2. File Manager → `htdocs/` → delete the default `index2.html` → upload the release ZIP and extract it (or upload the contents of `dist/`, including `.htaccess`).
3. Open `https://<subdomain>/` and run the live tests.

## License
Code and own content: MIT (see `LICENSE`). Dev tools keep their own licences (Playwright Apache-2.0, axe-core MPL-2.0, html-validate MIT); none of them is shipped in `dist/`.
