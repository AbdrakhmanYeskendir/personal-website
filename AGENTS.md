# AGENTS.md — instructions for AI coding agents

## Scope
Trilingual (kk, ru, en) static personal website of Abdrakhman Yeskendir (KBTU student). Individual coursework (TSIS #01).
Allowed: edit `content/`, `assets/`, `scripts/`, `tests/`, `public/`, `docs/`. Not allowed without the owner's approval: adding runtime dependencies, CDNs, analytics, cookies, server code, login, deployment.

## Hard rules
- **Never invent personal facts** (education, achievements, hobbies, plans, grades). If a fact is missing, write `TODO:` — the release build fails on it.
- Never publish: student ID, phone, home address, grades, documents, photos of other people.
- Every text change must be made in **all three** `content/*.json` files with identical keys. Kazakh must use proper letters (ә ғ қ ң ө ұ ү һ і).
- Links in content must be `https://` or `mailto:` (enforced by `scripts/lib.mjs`).
- Never insert user input as HTML; use `textContent`.
- No secrets in the repository. Do not ask for or store hosting/email passwords.

## Commands
- `npm test` — build + all tests; must be green before any commit.
- `npm run build:release` — must pass before deployment.
- Live check: `BASE_URL=https://<site> RELEASE=1 node --test tests/site.test.mjs`.

## Conventions
- Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`), one logical change per commit, reference requirement IDs (FR-xx, NFR-xx, AC-xx, D-xx).
- Semantic HTML, one `h1` per page, labelled controls, visible focus, no horizontal scroll at 320 px.
- CSS: use the tokens in `:root`; keep light and dark schemes in sync.
- JS is progressive enhancement only — every page must work without it.

## Acceptance criteria
AC-01 … AC-14 in `docs/01_requirements.md`, mapped to tests in `docs/04_testing.md`.
