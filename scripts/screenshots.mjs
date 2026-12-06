// Dev helper: screenshots of the built site for the report. Usage: node scripts/screenshots.mjs [prefix] [baseUrl]
// Without baseUrl it serves dist/ locally. Output: docs/evidence/screenshots/<prefix>_*.png
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { start } from './serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const prefix = process.argv[2] || 'local';
let base = process.argv[3];
let server;
if (!base) { server = await start(0); base = `http://127.0.0.1:${server.address().port}`; }
const out = new URL('../docs/evidence/screenshots/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const shots = [
  ['root_desktop', '/', 1280, false, 'de-DE'],
  ['en_home_desktop', '/en/', 1280, true],
  ['kk_learning_desktop', '/kk/learning/', 1280, true],
  ['ru_projects_desktop', '/ru/projects/', 1280, true],
  ['en_contact_errors_desktop', '/en/contact/', 1280, false],
  ['kk_home_mobile', '/kk/', 375, false],
  ['ru_menu_mobile', '/ru/education/', 375, false],
  ['404_desktop', '/no-such-page/', 1280, false],
];
const browser = await chromium.launch();
for (const [name, path, width, full, locale = 'en-US'] of shots) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 740 : 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale });
  const p = await ctx.newPage();
  await p.goto(base + path);
  if (name === 'root_desktop') await p.evaluate(() => localStorage.clear());
  if (name.includes('contact_errors')) {
    await p.evaluate(() => { const s = document.querySelector('section[aria-labelledby="form-title"]'); if (s) s.hidden = false; });
    await p.click('#contact-form button[type=submit]');
    await p.locator('#contact-form').scrollIntoViewIfNeeded();
  }
  if (name === 'ru_menu_mobile') await p.click('.menu-toggle');
  await p.screenshot({ path: `${out}${prefix}_${name}.png`, fullPage: full });
  await ctx.close();
}
await browser.close();
server?.close();
console.log(`Saved ${shots.length} screenshots to docs/evidence/screenshots/ (${prefix})`);
