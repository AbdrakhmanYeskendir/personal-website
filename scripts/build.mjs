// Static site generator: content/{kk,ru,en}.json -> dist/{kk,ru,en}/<page>/index.html
// No dependencies. Usage: node scripts/build.mjs [--strict]
// --strict fails the build if any "TODO" placeholder is left in the content (release gate).
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist');
const LANGS = ['kk', 'ru', 'en'];
const DEFAULT_LANG = 'kk';
const PAGES = ['home', 'education', 'learning', 'projects', 'life', 'plans', 'contact'];
const SITE_URL = (process.env.SITE_URL || 'https://yeskendir.free.nf').replace(/\/$/, '');
const BUILD_DATE = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const strict = process.argv.includes('--strict');

const content = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(join(ROOT, 'content', `${l}.json`), 'utf8'))])
);

// ---------- helpers ----------
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const pagePath = (lang, page) => (page === 'home' ? `/${lang}/` : `/${lang}/${page}/`);
const safeUrl = (u) => {
  // Only https links and mailto are allowed in content (FR-08 / NFR-05).
  if (/^https:\/\//.test(u) || /^mailto:/.test(u)) return u;
  throw new Error(`Unsafe or non-HTTPS URL in content: ${u}`);
};
const extLink = (c, url, label) =>
  `<a href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="visually-hidden"> (${esc(c.ui.external)})</span></a>`;

// ---------- validation ----------
function keysOf(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keysOf(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  );
}
const enKeys = keysOf(content.en).sort().join('|');
for (const l of LANGS) {
  if (keysOf(content[l]).sort().join('|') !== enKeys) {
    throw new Error(`content/${l}.json does not have the same keys as content/en.json`);
  }
}
const todos = LANGS.flatMap((l) =>
  JSON.stringify(content[l]).includes('TODO') ? [`${l}: ${(JSON.stringify(content[l]).match(/TODO[^"]*/g) || []).length} TODO`] : []
);
if (todos.length) {
  const msg = `Placeholders left: ${todos.join(', ')}`;
  if (strict) throw new Error(msg);
  console.warn(`WARNING ${msg}`);
}

// ---------- layout ----------
function layout(lang, page, body) {
  const c = content[lang];
  const p = c.pages[page];
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${pagePath(l, page)}">`
  ).join('\n    ');
  const nav = PAGES.map(
    (pg) =>
      `<li><a href="${pagePath(lang, pg)}"${pg === page ? ' aria-current="page"' : ''}>${esc(c.nav[pg])}</a></li>`
  ).join('');
  const switcher = LANGS.map((l) => {
    const name = content[l].langName;
    return l === lang
      ? `<li><a href="${pagePath(l, page)}" lang="${l}" hreflang="${l}" aria-current="true" data-lang="${l}">${esc(name)}</a></li>`
      : `<li><a href="${pagePath(l, page)}" lang="${l}" hreflang="${l}" data-lang="${l}">${esc(name)}</a></li>`;
  }).join('');
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(p.title)}</title>
    <meta name="description" content="${esc(p.description)}">
    <meta name="author" content="${esc(c.person.name)}">
    <meta name="color-scheme" content="light dark">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(p.description)}">
    <meta property="og:locale" content="${c.ogLocale}">
    <meta property="og:type" content="website">
    <link rel="canonical" href="${SITE_URL}${pagePath(lang, page)}">
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${SITE_URL}/">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/assets/style.css">
    <script src="/assets/main.js" defer></script>
  </head>
  <body data-page="${page}">
    <a class="skip-link" href="#main">${esc(c.ui.skip)}</a>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand" href="${pagePath(lang, 'home')}">${esc(c.person.name)}</a>
        <nav class="lang-switch" aria-label="${esc(c.ui.langLabel)}"><ul>${switcher}</ul></nav>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${esc(c.ui.menu)}</button>
      </div>
      <nav id="site-nav" class="site-nav" aria-label="${esc(c.ui.nav)}">
        <ul class="wrap">${nav}</ul>
      </nav>
    </header>
    <main id="main" tabindex="-1" class="wrap">
${body}
    </main>
    <footer class="site-footer">
      <div class="wrap">
        <p>${esc(c.ui.footer)}</p>
        <p><a href="${pagePath(lang, 'contact')}#privacy">${esc(c.ui.privacyLink)}</a> · ${esc(c.ui.updated)}: <time datetime="${BUILD_DATE}">${BUILD_DATE}</time></p>
      </div>
    </footer>
  </body>
</html>
`;
}

// ---------- pages ----------
const render = {
  home(c) {
    const p = c.pages.home;
    const cards = PAGES.filter((pg) => pg !== 'home')
      .map(
        (pg) =>
          `<li class="card reveal"><a href="${pagePath(c.lang, pg)}"><h3>${esc(c.nav[pg])}</h3><p>${esc(p.cards[pg])}</p></a></li>`
      )
      .join('\n');
    return `<section class="hero reveal">
  <img class="avatar" src="/assets/avatar.svg" alt="" width="96" height="96">
  <div>
    <h1>${esc(p.h1)}</h1>
    <p class="tagline">${esc(c.person.tagline)}</p>
  </div>
</section>
<section class="prose reveal">${p.intro.map((t) => `<p>${esc(t)}</p>`).join('')}</section>
<section aria-labelledby="cards-title">
  <h2 id="cards-title">${esc(p.cardsTitle)}</h2>
  <ul class="cards">${cards}</ul>
</section>`;
  },
  education(c) {
    const p = c.pages.education;
    return `<h1>${esc(p.h1)}</h1>
<ol class="timeline">${p.items
      .map(
        (it) => `<li class="reveal"><p class="period">${esc(it.period)}</p><h2>${esc(it.place)}</h2><p class="role">${esc(it.role)}</p><p>${esc(it.text)}</p></li>`
      )
      .join('')}</ol>`;
  },
  learning(c) {
    const p = c.pages.learning;
    return `<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<ul class="list-cards">${p.items.map((it) => `<li class="reveal"><h2>${esc(it.name)}</h2><p>${esc(it.text)}</p></li>`).join('')}</ul>`;
  },
  projects(c) {
    const p = c.pages.projects;
    return `<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<ul class="list-cards">${p.items
      .map(
        (it) => `<li class="reveal"><h2>${esc(it.name)}</h2><p class="tech">${esc(it.tech)}</p><p>${esc(it.text)}</p><p>${extLink(c, it.url, p.codeLink)}</p></li>`
      )
      .join('')}</ul>`;
  },
  life(c) {
    const p = c.pages.life;
    const block = (t, arr) => `<section class="reveal"><h2>${esc(t)}</h2><ul class="bullets">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
    return `<h1>${esc(p.h1)}</h1>
${block(p.hobbiesTitle, p.hobbies)}
${block(p.achievementsTitle, p.achievements)}
${block(p.activitiesTitle, p.activities)}`;
  },
  plans(c) {
    const p = c.pages.plans;
    return `<h1>${esc(p.h1)}</h1>
<ol class="timeline">${p.items.map((it) => `<li class="reveal"><p class="period">${esc(it.when)}</p><p>${esc(it.text)}</p></li>`).join('')}</ol>`;
  },
  contact(c) {
    const p = c.pages.contact;
    const f = p.form;
    const hasEmail = /@/.test(p.email);
    const field = (id, label, input) =>
      `<div class="field"><label for="${id}">${esc(label)} <span class="req">(${esc(f.required)})</span></label>${input}<p class="error" id="${id}-error" aria-live="polite"></p></div>`;
    return `<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<section aria-labelledby="links-title" class="reveal">
  <h2 id="links-title">${esc(p.linksTitle)}</h2>
  <ul class="bullets">${p.links.map((l) => `<li>${extLink(c, l.url, l.label)}</li>`).join('')}${
      hasEmail ? `<li>${esc(p.emailLabel)}: <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></li>` : ''
    }</ul>
</section>
<section aria-labelledby="form-title" class="reveal">
  <h2 id="form-title">${esc(p.formTitle)}</h2>
  <form id="contact-form" class="contact-form" novalidate
    data-to="${esc(hasEmail ? p.email : '')}" data-subject="${esc(f.subject)}"
    data-err-name="${esc(f.errName)}" data-err-email="${esc(f.errEmail)}"
    data-err-message="${esc(f.errMessage)}" data-err-summary="${esc(f.errSummary)}" data-ok="${esc(f.ok)}">
    <p class="form-status" role="status" aria-live="polite"></p>
    ${field('cf-name', f.name, `<input id="cf-name" name="name" type="text" autocomplete="name" required minlength="2" maxlength="80" aria-describedby="cf-name-error">`)}
    ${field('cf-email', f.email, `<input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="254" aria-describedby="cf-email-error">`)}
    ${field('cf-message', f.message, `<textarea id="cf-message" name="message" rows="6" required minlength="10" maxlength="1000" aria-describedby="cf-message-error"></textarea>`)}
    <button type="submit" class="button">${esc(f.submit)}</button>
  </form>
</section>
<section id="privacy" aria-labelledby="privacy-title" class="reveal">
  <h2 id="privacy-title">${esc(p.privacyTitle)}</h2>
  ${p.privacy.map((t) => `<p>${esc(t)}</p>`).join('')}
</section>`;
  },
};

// ---------- root pages ----------
function rootIndex() {
  const links = LANGS.map(
    (l) => `<li><a href="/${l}/" lang="${l}" hreflang="${l}" data-lang="${l}">${esc(content[l].langName)}</a></li>`
  ).join('');
  const titles = LANGS.map((l) => content[l].person.name).join(' · ');
  return `<!doctype html>
<html lang="kk">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(content.en.person.name)} — ${LANGS.map((l) => esc(content[l].langName)).join(' / ')}</title>
    <meta name="description" content="${esc(content.en.pages.home.description)}">
    <link rel="canonical" href="${SITE_URL}/">
    ${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}/${l}/">`).join('\n    ')}
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/assets/style.css">
    <script src="/assets/main.js" defer></script>
  </head>
  <body class="chooser" data-page="root">
    <main id="main" class="wrap">
      <img class="avatar" src="/assets/avatar.svg" alt="" width="96" height="96">
      <h1>${esc(titles)}</h1>
      <nav aria-label="Тіл / Язык / Language"><ul class="lang-choice">${links}</ul></nav>
    </main>
  </body>
</html>
`;
}
function notFound() {
  const blocks = LANGS.map(
    (l) => `<section lang="${l}"><h2>${esc(content[l].notFound.title)}</h2><p>${esc(content[l].notFound.text)}</p><p><a href="/${l}/" hreflang="${l}">${esc(content[l].ui.backHome)}</a></p></section>`
  ).join('\n');
  return `<!doctype html>
<html lang="kk">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>404 — ${LANGS.map((l) => esc(content[l].notFound.title)).join(' / ')}</title>
    <link rel="stylesheet" href="/assets/style.css">
  </head>
  <body class="chooser">
    <main id="main" class="wrap">
      <h1>404</h1>
      ${blocks}
    </main>
  </body>
</html>
`;
}

// ---------- write ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
if (existsSync(join(ROOT, 'public'))) cpSync(join(ROOT, 'public'), OUT, { recursive: true });
let count = 0;
for (const lang of LANGS) {
  for (const page of PAGES) {
    const file = join(OUT, pagePath(lang, page), 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, layout(lang, page, render[page](content[lang])));
    count++;
  }
}
writeFileSync(join(OUT, 'index.html'), rootIndex());
writeFileSync(join(OUT, '404.html'), notFound());
const urls = LANGS.flatMap((l) => PAGES.map((p) => `  <url><loc>${SITE_URL}${pagePath(l, p)}</loc><lastmod>${BUILD_DATE}</lastmod></url>`));
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Built ${count} pages + root, 404, sitemap into dist/ (default language ${DEFAULT_LANG}, site ${SITE_URL})`);
