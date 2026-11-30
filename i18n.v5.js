/* =====================================================================
   Along with Hasher Maktoum — English / Arabic switch
   • The HTML stays English (source of truth). Arabic lives in i18n-ar.js as
     { "English text": "Arabic text" } — a missing entry simply stays English.
   • Switching sets <html lang dir>, swaps text/alt/aria-label/title, and
     re-renders prices and the booking widget. Choice is saved (tbh-lang).
   • Add ?lang=ar to any page URL to open it in Arabic.
   ===================================================================== */
(function(){
  'use strict';
  const KEY = 'tbh-lang';
  const root = document.documentElement;
  const DICT = window.TBH_AR || {};
  const norm = s => s.replace(/\s+/g, ' ').trim();
  let lang = root.getAttribute('lang') === 'ar' ? 'ar' : 'en';

  const INLINE = new Set(['A','STRONG','B','EM','I','SPAN','SMALL','BR','ABBR']);
  // content that scripts rewrite themselves (prices, calendar, booking summary…) — never walked
  const SKIP = 'script,style,svg,noscript,video,.logo,[data-no-i18n],#calGrid,#calMonth,[data-money],[data-solo-rate],[data-cur-note],[data-cur-switch] button,'
             + '#sDate,#sType,#sDest,#sGuests,#sAddons,#sEach,#sTotal,#sMsg,#typeHelp,#destHelp,#destHint,#gNote,#gCount,[data-choice-price],#year';
  const ATTRS = ['aria-label', 'alt', 'title', 'placeholder'];

  const entries = [];      // {kind:'unit'|'text'|'attr', ...}
  let built = false;

  function inlineOnly(el){
    for (const c of el.children) {
      if (!INLINE.has(c.tagName) || c.matches(SKIP) || !inlineOnly(c)) return false;
      if (c.tagName === 'SPAN' && !c.textContent.trim()) return false;      // decorative empty span (e.g. FAQ icon): translate the text node alone
    }
    return true;
  }
  function hasOwnText(el){ return [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()); }

  function walk(el){
    if (el.nodeType !== 1 || el.matches(SKIP)) return;
    if (hasOwnText(el) && inlineOnly(el)) {                 // one translatable unit (text + light inline markup)
      const html = el.children.length ? norm(el.innerHTML) : norm(el.textContent);
      entries.push({ kind: 'unit', el, key: html, orig: el.innerHTML, rich: !!el.children.length });
      return;
    }
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.nodeValue.trim()) entries.push({ kind: 'text', node: n, key: norm(n.nodeValue), orig: n.nodeValue });
      else if (n.nodeType === 1) walk(n);
    }
  }
  function build(){
    if (built) return; built = true;
    walk(document.body);
    document.querySelectorAll('[aria-label],[alt],[title],[placeholder]').forEach(el => {
      if (el.matches('script,style')) return;
      ATTRS.forEach(a => { if (el.hasAttribute(a)) entries.push({ kind: 'attr', el, attr: a, key: norm(el.getAttribute(a)), orig: el.getAttribute(a) }); });
    });
    const md = document.querySelector('meta[name="description"]');
    if (md) entries.push({ kind: 'attr', el: md, attr: 'content', key: norm(md.getAttribute('content')), orig: md.getAttribute('content') });
    entries.push({ kind: 'title', key: norm(document.title), orig: document.title });
  }

  function put(e, ar){
    if (e.kind === 'unit') {
      if (e.el.classList.contains('hl')) { e.el.textContent = ar === null ? e.orig : ar; if (window.TBH && TBH.wrapHl) TBH.wrapHl(e.el); }
      else if (ar === null) e.el.innerHTML = e.orig; else e.el.innerHTML = ar;
    } else if (e.kind === 'text') {
      if (ar === null) e.node.nodeValue = e.orig;
      else { const m = e.orig.match(/^(\s*)[\s\S]*?(\s*)$/); e.node.nodeValue = m[1] + ar + m[2]; }
    } else if (e.kind === 'attr') {
      e.el.setAttribute(e.attr, ar === null ? e.orig : ar);
    } else if (e.kind === 'title') {
      document.title = ar === null ? e.orig : ar;
    }
  }

  const listeners = [];
  function apply(l){
    build();
    lang = l;
    root.setAttribute('lang', l); root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr'); root.dataset.lang = l;
    entries.forEach(e => { const ar = l === 'ar' ? DICT[e.key] : undefined; put(e, ar === undefined ? null : ar); });
    syncSwitch(l);
    window.TBH_I18N.lang = l;
    if (window.TBH && TBH.renderPrices) TBH.renderPrices();
    listeners.forEach(fn => { try { fn(l); } catch (err) {} });
    document.dispatchEvent(new CustomEvent('tbh:lang', { detail: l }));
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 60);
    if (window.TBH && TBH.carouselUpdate) setTimeout(TBH.carouselUpdate, 60);
  }
  function set(l){
    if (l !== 'ar' && l !== 'en') return;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    if (l !== lang) apply(l);
  }

  window.TBH_I18N = {
    lang,
    t: s => (lang === 'ar' && DICT[norm(s)]) || s,         // translate a string used by scripts
    onChange: fn => listeners.push(fn),
    set, entries, DICT
  };

  // ---- language dropdown (flag + name) ----
  function syncSwitch(l){
    document.querySelectorAll('[data-lang-switch]').forEach(w => {
      w.querySelectorAll('[data-lang]').forEach(b => { const on = b.dataset.lang === l; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-selected', String(on)); });
      const opt = w.querySelector('[data-lang="' + l + '"]'), fl = w.querySelector('[data-cur-flag]'), nm = w.querySelector('[data-cur-name]');
      if (opt && fl && nm) { fl.innerHTML = opt.querySelector('.lang__flag').innerHTML; nm.textContent = opt.querySelector('.lang__name').textContent; }
    });
  }
  function closeDrop(w){ const b = w.querySelector('.lang__cur'), ls = w.querySelector('.lang__list'); if (!ls) return; ls.hidden = true; b.setAttribute('aria-expanded', 'false'); w.classList.remove('is-open'); }
  document.querySelectorAll('[data-lang-switch]').forEach(w => {
    const btn = w.querySelector('.lang__cur'), ls = w.querySelector('.lang__list');
    if (btn && ls) {
      btn.addEventListener('click', e => { e.stopPropagation(); const open = ls.hidden; ls.hidden = !open; btn.setAttribute('aria-expanded', String(open)); w.classList.toggle('is-open', open); });
      w.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrop(w); btn.focus(); } });
    }
    w.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); set(b.dataset.lang); closeDrop(w); }));
  });
  document.addEventListener('click', e => document.querySelectorAll('[data-lang-switch].is-open').forEach(w => { if (!w.contains(e.target)) closeDrop(w); }));
  build();                                    // snapshot the English DOM now (before site.js wraps words etc.)
  // initial state
  if (lang === 'ar') apply('ar');
  else syncSwitch('en');
  root.classList.remove('i18n-wait');
})();
