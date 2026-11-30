/* Contact form — validates, then either posts to an endpoint (form[data-endpoint], e.g. Formspree / Web3Forms)
   or opens the visitor's email app with the message ready to send (no server needed on GitHub Pages). */
(function () {
  'use strict';
  const form = document.getElementById('contactForm'); if (!form) return;
  const T = s => (window.TBH_I18N ? TBH_I18N.t(s) : s);
  const status = document.getElementById('cStatus');
  const to = form.dataset.mailto || 'hmaldhaheri@outlook.com';
  const say = (msg, kind) => { status.textContent = msg; status.dataset.kind = kind || ''; };
  const bad = (el, msg) => { el.setAttribute('aria-invalid', 'true'); say(T(msg), 'error'); el.focus(); };
  form.querySelectorAll('input,textarea,select').forEach(el => el.addEventListener('input', () => el.removeAttribute('aria-invalid')));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements, v = n => (f[n].value || '').trim();
    ['name', 'email', 'message'].forEach(n => f[n].removeAttribute('aria-invalid'));
    if (!v('name')) return bad(f.name, 'Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) return bad(f.email, 'Please enter a valid email address.');
    if (v('message').length < 5) return bad(f.message, 'Please write a message.');
    const topic = f.topic.options[f.topic.selectedIndex].text;
    const lines = ['Name: ' + v('name'), 'Email: ' + v('email')];
    if (v('phone')) lines.push('Phone: ' + v('phone'));
    lines.push('Subject: ' + topic, '', v('message'));
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      const btn = form.querySelector('[type=submit]'); btn.disabled = true;
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: v('name'), email: v('email'), phone: v('phone'), subject: topic, message: v('message') }) });
        if (!r.ok) throw new Error('bad status');
        form.reset(); say(T('Thank you. Your message has been sent.'), 'ok');
      } catch (err) { say(T('Something went wrong. Please email us directly.') + ' ' + to, 'error'); }
      btn.disabled = false; return;
    }
    const href = 'mailto:' + to + '?subject=' + encodeURIComponent('Website enquiry — ' + topic) + '&body=' + encodeURIComponent(lines.join('\n'));
    say(T('Your email app should open with the message ready to send. If it does not, please email') + ' ' + to, 'ok');
    window.location.href = href;
  });
})();
