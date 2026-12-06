// Progressive enhancement only: every page works without JavaScript.
(function () {
  'use strict';
  var KEY = 'site-lang';
  var LANGS = ['kk', 'ru', 'en'];
  function store(lang) { try { localStorage.setItem(KEY, lang); } catch (e) { /* storage may be blocked */ } }
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  // FR-03: remember the language the visitor chose.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) store(a.getAttribute('data-lang'));
  });

  // Root page: go to the remembered or browser language, otherwise show the chooser.
  if (document.body.getAttribute('data-page') === 'root') {
    var saved = read();
    var pick = LANGS.indexOf(saved) >= 0 ? saved : null;
    if (!pick) {
      var langs = navigator.languages || [navigator.language || ''];
      for (var i = 0; i < langs.length && !pick; i++) {
        var code = String(langs[i]).slice(0, 2).toLowerCase();
        if (LANGS.indexOf(code) >= 0) pick = code;
      }
    }
    if (pick) location.replace('/' + pick + '/');
    return;
  }
  var lang = document.documentElement.lang;
  if (LANGS.indexOf(lang) >= 0) store(lang);

  // Mobile menu (FR-02, NFR-01).
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    document.documentElement.classList.add('js');
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Reveal animation, skipped when the visitor prefers reduced motion (NFR-03).
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('anim');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contact form: validate in the browser and open the visitor's mail app (FR-07).
  var form = document.getElementById('contact-form');
  if (!form) return;
  // F2: the section is hidden in HTML, so without JS no GET with personal data in the URL is possible.
  // R-04: it is shown only when a public email address is configured.
  if (form.dataset.to) form.closest('section').hidden = false;
  var status = form.querySelector('.form-status');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var rules = [
    { id: 'cf-name', msg: 'errName', ok: function (v) { return v.length >= 2 && v.length <= 80; } },
    { id: 'cf-email', msg: 'errEmail', ok: function (v) { return v.length <= 254 && EMAIL.test(v); } },
    { id: 'cf-message', msg: 'errMessage', ok: function (v) { return v.length >= 10 && v.length <= 1000; } }
  ];
  function check(rule) {
    var el = document.getElementById(rule.id);
    var err = document.getElementById(rule.id + '-error');
    var good = rule.ok(el.value.trim());
    el.setAttribute('aria-invalid', good ? 'false' : 'true');
    err.textContent = good ? '' : form.dataset[rule.msg];
    return good;
  }
  // D-02 fix: showing a new error on blur moved the button under the pointer, so the first
  // click on "submit" was lost. Errors now appear on submit; afterwards they update while typing.
  rules.forEach(function (r) {
    document.getElementById(r.id).addEventListener('input', function () {
      if (this.getAttribute('aria-invalid') === 'true') check(r);
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = rules.filter(function (r) { return !check(r); });
    if (bad.length) {
      status.textContent = form.dataset.errSummary;
      status.className = 'form-status is-error';
      document.getElementById(bad[0].id).focus();
      return;
    }
    var name = document.getElementById('cf-name').value.trim();
    var from = document.getElementById('cf-email').value.trim();
    var text = document.getElementById('cf-message').value.trim();
    status.textContent = form.dataset.ok;
    status.className = 'form-status is-ok';
    var to = form.dataset.to;
    if (to) {
      var body = text + '\n\n— ' + name + ' <' + from + '>';
      window.location.href = 'mailto:' + to + '?subject=' +  // R-05: address stays unencoded (RFC 6068)
        encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(body);
    }
  });
})();
