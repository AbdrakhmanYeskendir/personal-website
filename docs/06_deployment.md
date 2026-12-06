# 6. Deployment and launch (T8)

## 6.1 Target
- **Host:** InfinityFree free plan (Apache, `.htaccess` supported, no SSH, no Node.js, no SMTP). Nothing was bought.
- **Address:** free subdomain `https://<subdomain>.free.nf` (fill in the real one in 6.4 and in `04_Demo.txt`).
- **What is uploaded:** only the contents of `dist/`, which is static HTML, CSS, JS and SVG plus `.htaccess`. No source code, tests or secrets reach the server.

## 6.2 Release procedure
| Step | Who | Command / action | Check |
|---|---|---|---|
| 1 | Claude Code | Fill the content, then run `SITE_URL=https://<subdomain> BUILD_DATE=2026-12-06 npm run build:release` | The build fails while any `TODO` is left |
| 2 | Claude Code | `RELEASE=1 npm test` → `docs/evidence/test-run-6_release.txt` | 17 pass, T17 skipped locally |
| 3 | Claude Code | `cd dist && zip -r ../personal-website-v1.0.0-dist.zip .` | The ZIP has `index.html`, `.htaccess`, `kk/`, `ru/`, `en/`, `assets/` at its top level |
| 4 | Claude Code | `git tag -a v1.0.0`, push the tag and `main` to GitHub | Tag visible on GitHub |
| 5 | Student | InfinityFree, then **Create Account**, then a free subdomain (for example `yeskendir.free.nf`) | The account becomes Active |
| 6 | — | SSL: InfinityFree answered "Free subdomains no longer support custom SSL certificates and are automatically protected by a system-wide certificate", so no certificate request was needed (checked 06.12, 18:49) | `https://` opens without a warning |
| 7 | Student | **Online File Manager**, then `htdocs/`. Delete the default `index2.html`, upload the ZIP, then **Extract** it into `htdocs/` | `htdocs/index.html` and `htdocs/.htaccess` exist |
| 8 | Student | Open `https://<subdomain>/` in a browser | The language chooser or a redirect appears |
| 9 | Claude Code | `BASE_URL=https://<subdomain> RELEASE=1 node --test tests/site.test.mjs` → `test-run-live.txt` | All tests pass on the live site, including T17 (HTTP→HTTPS) |
| 10 | Claude Code + Student | Screenshots of the deployed site (desktop and mobile, kk/ru/en, 404) | Files in `docs/evidence/screenshots/` |

**Rollback.** Re-upload the ZIP of the previous tag (`git checkout <tag> && npm run build:release`). The site has no database, so there is nothing else to restore.

## 6.3 Live checks (fill after upload)
| Check | Expected | Result |
|---|---|---|
| `https://<subdomain>/` padlock | Valid certificate | ☐ |
| `http://<subdomain>/en/` | 301 to `https://…/en/` | ☐ |
| 21 pages + assets | 200, no console errors | ☐ (T01/T02 live) |
| Kazakh letters ә ғ қ ң ө ұ ү һ і | Rendered correctly | ☐ (T12 + screenshot) |
| Mobile (real phone) | Menu, no horizontal scroll | ☐ (M-03) |
| `/does-not-exist` | Trilingual 404 page | ☐ (T13 live) |
| Security headers | CSP, nosniff, X-Frame-Options present | ☐ (browser DevTools → Network → Headers) |

## 6.4 Launch record
| Item | Value |
|---|---|
| Public URL | `https://________________` |
| Repository | `https://github.com/AbdrakhmanYeskendir/personal-website` |
| Release tag / final commit | `v1.0.0` / `_______` |
| Date and time of upload | 06.12.2026 ____ |
| Live test run | `docs/evidence/test-run-live.txt` |

## 6.5 Known limitations
1. **InfinityFree anti-bot check.** The free host first serves a small JavaScript check and sets a `__test` cookie. Real browsers pass it without notice, but simple tools such as `curl`, some link previews and some search-engine bots may see the check page instead of the site. The privacy statement mentions this cookie.
2. **Security headers depend on the host.** If InfinityFree ignores `mod_headers` for the account, the CSP and the other headers are missing. The site stays safe because it has no inline scripts and no form backend, but the live header check (6.3) will show it.
3. **Shared certificate.** HTTPS on a free subdomain uses InfinityFree's system-wide certificate; the student cannot install or renew their own. **DNS delay:** a new subdomain can take up to 72 hours to resolve everywhere.
4. **Contact form uses `mailto:`.** A visitor without a configured mail app cannot send through the form, so the email address is also shown as text.
5. **Browser coverage.** Automated tests run only in Chromium; Firefox and Safari are checked by hand (M-05).
6. **Free-plan limits.** Daily hit limit and possible suspension of inactive accounts. The source code and the release ZIP stay in GitHub, so the site can be re-deployed elsewhere, for example to GitHub Pages, without code changes.
