// Automated acceptance tests (node:test + Playwright Chromium + axe-core + html-validate).
// Local:  npm test                       (builds, serves dist/ on a random port, runs all tests)
// Live:   node --test tests/site.test.mjs with BASE_URL=https://<subdomain>  (deployed-site checks)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HtmlValidate } from 'html-validate';
import { start } from '../scripts/serve.mjs';
import { esc, safeUrl } from '../scripts/lib.mjs';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const LANGS = ['kk', 'ru', 'en'];
const PAGES = ['', 'education/', 'learning/', 'projects/', 'life/', 'plans/', 'contact/'];
const content = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(ROOT, 'content', `${l}.json`), 'utf8'))]));

let server, browser, BASE;
const LIVE = Boolean(process.env.BASE_URL);
before(async () => {
  if (LIVE) BASE = process.env.BASE_URL.replace(/\/$/, '');
  else { server = await start(0); BASE = `http://127.0.0.1:${server.address().port}`; }
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });
const page = async (opts = {}) => browser.newPage({ viewport: { width: 1280, height: 900 }, ...opts });

test('T01 AC-13 every page of every language returns 200 and loads its CSS/JS/images', async () => {
  const p = await page();
  const failed = [];
  p.on('requestfailed', (r) => failed.push(r.url()));
  p.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  for (const l of LANGS) for (const pg of PAGES) {
    const res = await p.goto(`${BASE}/${l}/${pg}`);
    assert.equal(res.status(), 200, `${l}/${pg}`);
  }
  assert.deepEqual(failed, []);
  await p.close();
});

test('T02 AC-13 no broken internal links (crawl from every page)', async () => {
  const p = await page();
  const seen = new Set();
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${l}/${pg}`);
    const hrefs = await p.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href').split('#')[0]));
    hrefs.forEach((h) => seen.add(h));
  }
  for (const h of seen) {
    const r = await p.request.get(BASE + h);
    assert.equal(r.status(), 200, `broken link ${h}`);
  }
  assert.ok(seen.size >= 21);
  await p.close();
});

test('T03 AC-02 language switch keeps the same page and sets <html lang>', async () => {
  const p = await page();
  for (const from of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${from}/${pg}`);
    for (const to of LANGS) {
      const href = await p.getAttribute(`.lang-switch a[data-lang="${to}"]`, 'href');
      assert.equal(href, `/${to}/${pg}`, `${from}/${pg} -> ${to}`);
    }
  }
  await p.goto(`${BASE}/en/projects/`);
  await p.click('.lang-switch a[data-lang="kk"]');
  await p.waitForURL(`${BASE}/kk/projects/`);
  assert.equal(await p.getAttribute('html', 'lang'), 'kk');
  assert.equal(await p.textContent('h1'), content.kk.pages.projects.h1);
  await p.close();
});

test('T04 AC-03 root page sends the visitor to the remembered or browser language', async () => {
  const ctx = await browser.newContext({ locale: 'ru-RU' });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/`);
  await p.waitForURL(`${BASE}/ru/`);
  await p.click('.lang-switch a[data-lang="en"]');
  await p.waitForURL(`${BASE}/en/`);
  await p.goto(`${BASE}/`);
  await p.waitForURL(`${BASE}/en/`); // remembered choice wins over browser language
  await ctx.close();
  const ctx2 = await browser.newContext({ locale: 'de-DE', javaScriptEnabled: false });
  const p2 = await ctx2.newPage();
  await p2.goto(`${BASE}/`);
  assert.equal(await p2.locator('.lang-choice a').count(), 3); // no-JS fallback: chooser stays usable
  await ctx2.close();
});

test('T05 AC-01/AC-10 every page has a unique title, a description and exactly one h1', async () => {
  const p = await page();
  const titles = new Set();
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${l}/${pg}`);
    const t = await p.title();
    assert.ok(t.length > 5 && !titles.has(t), `title ${t}`);
    titles.add(t);
    assert.ok((await p.getAttribute('meta[name=description]', 'content')).length > 40);
    assert.equal(await p.locator('h1').count(), 1);
  }
  await p.close();
});

test('T06 AC-06 no horizontal scroll at 320, 375, 768 and 1440 px; mobile menu opens and closes', async () => {
  for (const width of [320, 375, 768, 1440]) {
    const p = await page({ viewport: { width, height: 800 } });
    for (const l of LANGS) for (const pg of PAGES) {
      await p.goto(`${BASE}/${l}/${pg}`);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, `${width}px ${l}/${pg} overflows by ${over}px`);
    }
    if (width <= 375) {
      await p.goto(`${BASE}/ru/`);
      const nav = p.locator('#site-nav');
      assert.equal(await nav.isVisible(), false);
      await p.click('.menu-toggle');
      assert.equal(await p.getAttribute('.menu-toggle', 'aria-expanded'), 'true');
      await p.click('#site-nav a[href="/ru/contact/"]');
      await p.waitForURL(`${BASE}/ru/contact/`);
      await p.click('.menu-toggle');
      await p.keyboard.press('Escape');
      assert.equal(await p.getAttribute('.menu-toggle', 'aria-expanded'), 'false');
    }
    await p.close();
  }
});

// Until the student adds a public email the form section is hidden (R-04); tests reveal it to exercise the logic.
const openForm = async (p) => {
  const hidden = await p.locator('section[aria-labelledby="form-title"][hidden]').count();
  if (hidden && process.env.RELEASE) assert.fail('release build must show the contact form');
  if (hidden) await p.evaluate(() => document.querySelector('section[aria-labelledby="form-title"]').removeAttribute('hidden'));
};

test('T07 AC-07 invalid contact form shows errors in the page language and focuses the first bad field', async () => {
  const p = await page();
  for (const l of LANGS) {
    await p.goto(`${BASE}/${l}/contact/`);
    await openForm(p);
    await p.fill('#cf-email', 'not-an-email');
    await p.click('#contact-form button[type=submit]');
    const f = content[l].pages.contact.form;
    assert.equal(await p.textContent('#cf-name-error'), f.errName);
    assert.equal(await p.textContent('#cf-email-error'), f.errEmail);
    assert.equal(await p.textContent('#cf-message-error'), f.errMessage);
    assert.equal(await p.textContent('.form-status'), f.errSummary);
    assert.equal(await p.evaluate(() => document.activeElement.id), 'cf-name');
    assert.equal(await p.getAttribute('#cf-email', 'aria-invalid'), 'true');
  }
  await p.close();
});

test('T08 AC-08 valid form makes no network request and builds a mailto link', async () => {
  const p = await page();
  await p.goto(`${BASE}/en/contact/`);
  await openForm(p);
  const requests = [];
  p.on('request', (r) => requests.push(r.url()));
  await p.fill('#cf-name', 'Test Visitor');
  await p.fill('#cf-email', 'visitor@example.com');
  await p.fill('#cf-message', 'Hello, this is a test message <script>alert(1)</script>');
  await p.click('#contact-form button[type=submit]');
  assert.equal(await p.textContent('.form-status'), content.en.pages.contact.form.ok);
  assert.deepEqual(requests.filter((u) => u.startsWith('http')), [], 'form must not send data over the network');
  assert.equal(await p.evaluate(() => document.querySelectorAll('script').length), 1, 'input must not be injected into the DOM');
  const to = await p.getAttribute('#contact-form', 'data-to');
  if (process.env.RELEASE) assert.match(to, /^[^@\s]+@[^@\s]+$/, 'release build must have a public contact email');
  await p.close();
});

test('T09 AC-09 axe-core finds no serious or critical accessibility violations (all 21 pages)', async () => {
  // reducedMotion: axe must measure final colours, not elements in the middle of the fade-in.
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const problems = [];
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${l}/${pg}`);
    await p.addScriptTag({ content: AXE });
    const res = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] })).violations
      .filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}(${v.nodes.length})`));
    if (res.length) problems.push(`${l}/${pg}: ${res.join(', ')}`);
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

test('T10 AC-09 keyboard: skip link is first, focus is visible, images have alt', async () => {
  const p = await page();
  await p.goto(`${BASE}/kk/`);
  await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(() => document.activeElement.className), 'skip-link');
  const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.notEqual(outline, 'none');
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => location.hash), '#main');
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${l}/${pg}`);
    assert.equal(await p.locator('img:not([alt])').count(), 0);
  }
  await p.close();
});

test('T11 AC-05/NFR-05 external links are HTTPS and open safely in a new tab', async () => {
  const p = await page();
  for (const l of LANGS) for (const pg of ['projects/', 'contact/']) {
    await p.goto(`${BASE}/${l}/${pg}`);
    const links = await p.$$eval('a[target=_blank]', (as) => as.map((a) => [a.href, a.rel]));
    assert.ok(links.length >= 1);
    for (const [href, rel] of links) {
      assert.match(href, /^https:\/\//);
      assert.match(rel, /noopener/);
    }
  }
  await p.close();
});

test('T12 NFR-08 all three languages have identical structure and no untranslated placeholders', async () => {
  const shape = (o) => (Array.isArray(o) ? o.map(shape) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, shape(o[k])])) : '');
  const same = (a, b) => assert.equal(JSON.stringify(shape(a)), JSON.stringify(shape(b)));
  same(content.kk, content.en);
  same(content.ru, content.en);
  const p = await page();
  for (const l of LANGS) for (const pg of PAGES) {
    await p.goto(`${BASE}/${l}/${pg}`);
    const html = await p.content();
    assert.match(html, /<meta charset="utf-8">/i);
    assert.equal(await p.getAttribute('html', 'lang'), l);
    if (process.env.RELEASE) assert.doesNotMatch(html, /TODO/, `${l}/${pg} still has TODO`);
  }
  await p.goto(`${BASE}/kk/`);
  const kkText = await p.textContent('body');
  assert.match(kkText, /[әғқңөұүһі]/i, 'Kazakh letters render');
  await p.close();
});

test('T13 AC-12 unknown URL shows the trilingual 404 page', async () => {
  const p = await page();
  const res = await p.goto(`${BASE}/en/does-not-exist/`);
  assert.equal(res.status(), 404);
  for (const l of LANGS) assert.ok((await p.textContent('body')).includes(content[l].notFound.title));
  await p.close();
});

test('T14 AC-11/NFR-04/NFR-06 no third-party requests, no cookies set by the site, page weight < 100 KB', async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  let bytes = 0;
  const hosts = new Set();
  p.on('response', async (r) => { hosts.add(new URL(r.url()).host); try { bytes += (await r.body()).length; } catch {} });
  await p.goto(`${BASE}/en/contact/`, { waitUntil: 'networkidle' });
  assert.deepEqual([...hosts], [new URL(BASE).host]);
  assert.ok(bytes < 100 * 1024, `page weight ${bytes} bytes`);
  if (!LIVE) assert.deepEqual(await ctx.cookies(), []);
  for (const l of LANGS) {
    await p.goto(`${BASE}/${l}/`);
    assert.equal(await p.getAttribute('footer a[href$="#privacy"]', 'href'), `/${l}/contact/#privacy`);
  }
  await ctx.close();
});

test('T15 NFR-02 generated HTML is valid (html-validate, recommended rules)', { skip: LIVE }, async () => {
  const hv = new HtmlValidate({ extends: ['html-validate:recommended'], rules: { 'no-inline-style': 'off', 'long-title': 'off', 'no-trailing-whitespace': 'off' } });
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); });
  walk(join(ROOT, 'dist'));
  const errors = [];
  for (const f of files) {
    const r = await hv.validateFile(f);
    if (!r.valid) errors.push(...r.results.flatMap((x) => x.messages.map((m) => `${f.replace(ROOT, '')}:${m.line} ${m.ruleId} ${m.message}`)));
  }
  assert.deepEqual(errors, []);
});

test('T16 NFR-03 reduced-motion visitors see all content without animation', async () => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/en/`);
  const hidden = await p.$$eval('.reveal', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
  assert.equal(hidden, 0);
  await ctx.close();
});

test('T17 AC-14 deployed site uses HTTPS and redirects HTTP', { skip: !LIVE }, async () => {
  assert.match(BASE, /^https:\/\//);
  const httpUrl = BASE.replace('https://', 'http://') + '/en/';
  const p = await page();
  await p.goto(httpUrl);
  assert.match(p.url(), /^https:\/\//);
  await p.close();
});

test('T18 NFR-05 unit: HTML escaping and URL allow-list reject unsafe content', () => {
  assert.equal(esc('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
  assert.equal(safeUrl('https://github.com/AbdrakhmanYeskendir'), 'https://github.com/AbdrakhmanYeskendir');
  for (const bad of ['javascript:alert(1)', 'http://example.com', 'https://x.com/"onmouseover=1', 'data:text/html,hi']) {
    assert.throws(() => safeUrl(bad), /Unsafe/);
  }
});
