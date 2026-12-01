/* =====================================================================
   Booking demo (book.html) — design-only preview, nothing is sent.
   Pricing + currency come from site.js (window.TBH).
   Query options:  ?type=one|two|three|quote   ?guests=1..4   ?dest=founder|mosque|palace
   ===================================================================== */
(function(){
  'use strict';
  const form = document.getElementById('bookForm'); if (!form || !window.TBH) return;
  const { GROUP_AED, SOLO_AED, money, onPrices, T } = window.TBH;
  const isAr = () => window.TBH_I18N && TBH_I18N.lang === 'ar';
  const loc = () => isAr() ? 'ar-AE-u-nu-latn' : 'en-GB';
  const guestsLabel = n => n === 1 ? T('1 guest (solo)') : isAr() ? (n === 2 ? 'ضيفان' : n + ' ضيوف') : n + ' guests';
  const $ = id => document.getElementById(id);

  const state = { date: null, type: 'one', guests: 2, destinations: ['Sheikh Zayed Grand Mosque'] };
  const typeNames = { one: 'Private Cultural Introduction · 1 outing', two: 'Abu Dhabi Across Your Stay · 2 outings', three: 'Signature Abu Dhabi Stay · 3 outings', quote: 'Three outings + after-tour activities · private quote' };
  const packageCounts = { one: 1, two: 2, three: 3, quote: 3 };
  const destMap = { founder: "The Founder's Memorial", mosque: 'Sheikh Zayed Grand Mosque', palace: 'Qasr Al Watan' };
  const calGrid = $('calGrid'), calMonth = $('calMonth'), prevBtn = $('calPrev'), nextBtn = $('calNext');
  const today = new Date(); today.setHours(0,0,0,0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  const fmtOpts = { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' };
  const fmt = { format: d => new Intl.DateTimeFormat(loc(), fmtOpts).format(d) };

  function renderCal(){
    calMonth.textContent = view.toLocaleString(loc(), { month: 'long', year: 'numeric' });
    prevBtn.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    nextBtn.disabled = view >= new Date(today.getFullYear(), today.getMonth() + 11, 1);
    let html = T('Mo,Tu,We,Th,Fr,Sa,Su').split(',').map(d => `<span class="cal__dow" aria-hidden="true">${d}</span>`).join('');
    const offset = (view.getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) html += '<span></span>';
    const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const dt = new Date(view.getFullYear(), view.getMonth(), d);
      const past = dt < today; const sel = state.date && dt.getTime() === state.date.getTime();
      html += `<button type="button" class="cal__day${dt.getTime() === today.getTime() ? ' is-today' : ''}" data-d="${d}" ${past ? 'disabled' : ''} aria-pressed="${sel}" aria-label="${fmt.format(dt)}${past ? T(', unavailable') : ''}">${d}</button>`;
    }
    calGrid.innerHTML = html;
  }
  calGrid.addEventListener('click', e => {
    const b = e.target.closest('.cal__day'); if (!b || b.disabled) return;
    state.date = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d); renderCal(); renderSummary();
    calGrid.querySelector(`[data-d="${b.dataset.d}"]`).focus();
  });
  prevBtn.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  nextBtn.addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });

  const destBoxes = [...document.querySelectorAll('#destSelections input')];
  function syncDestinations(){
    const max = packageCounts[state.type];
    if (state.destinations.length > max) state.destinations = state.destinations.slice(-max);
    const full = state.destinations.length >= max && max > 1;
    destBoxes.forEach(b => { b.checked = state.destinations.includes(b.value); b.disabled = full && !b.checked; });
    $('destHelp').textContent = 'Select ' + (max === 1 ? 'one destination' : 'up to ' + max + ' destinations') + ' (' + state.destinations.length + ' of ' + max + ')';
    $('destHint').textContent = 'Your package includes ' + max + ' outing' + (max > 1 ? 's' : '') + ', so you can choose ' + (max === 1 ? 'one destination' : 'up to ' + max) + '. Hasher confirms the final itinerary and dates with you.';
  }
  function setType(t){
    if (!packageCounts[t]) return;
    state.type = t;
    const r = $('t-' + t); if (r) r.checked = true;
    syncDestinations(); renderSummary();
  }
  document.querySelectorAll('input[name="type"]').forEach(r => r.addEventListener('change', () => setType(r.value)));
  destBoxes.forEach(box => box.addEventListener('change', () => {
    const max = packageCounts[state.type];
    if (box.checked) { state.destinations = state.destinations.concat(box.value).slice(-max); }
    else state.destinations = state.destinations.filter(v => v !== box.value);
    syncDestinations(); renderSummary();
  }));

  const gCount = $('gCount'), gMinus = $('gMinus'), gPlus = $('gPlus'), gNote = $('gNote');
  function renderGuests(){
    gCount.textContent = state.guests; gMinus.disabled = state.guests <= 1; gPlus.disabled = state.guests >= 4;
    gNote.textContent = state.guests === 1 ? T('solo guest') : state.guests === 4 ? T('guests (maximum)') : T('guests');
  }
  gMinus.addEventListener('click', () => { state.guests = Math.max(1, state.guests - 1); renderGuests(); renderSummary(); });
  gPlus.addEventListener('click', () => { state.guests = Math.min(4, state.guests + 1); renderGuests(); renderSummary(); });

  const activities = $('fActivities');
  activities.addEventListener('input', renderSummary);
  function renderSummary(){
    $('sDate').textContent = state.date ? fmt.format(state.date) : T('Choose first date');
    $('sType').textContent = T(typeNames[state.type]);
    $('sDest').textContent = state.destinations.length ? state.destinations.map(T).join(isAr() ? '، ' : ', ') : T('Discuss with Hasher');
    $('sGuests').textContent = guestsLabel(state.guests);
    $('sAddons').textContent = activities.value.trim() ? T('Quote requested') : T('None requested');
    const solo = state.guests === 1;
    const sn = $('soloNote'); if (sn) sn.hidden = !solo;
    $('typeHelp').textContent = solo ? T('Solo traveller') : T('Per private group · 2–4 guests');
    document.querySelectorAll('[data-choice-price]').forEach(el => {
      const k = el.dataset.choicePrice;
      if (solo) el.textContent = SOLO_AED[k] == null ? T('Solo price to be confirmed') : money(SOLO_AED[k]) + ' ' + T('solo');
      else el.textContent = money(GROUP_AED[k], state.guests) + ' ' + T('each');
    });
    const each = $('sEach'), total = $('sTotal');
    if (state.type === 'quote') { each.textContent = T('Private quotation'); total.textContent = ''; return; }
    if (solo) {
      const v = SOLO_AED[state.type];
      if (v == null) { each.innerHTML = T('Solo price') + ' <small>' + T('to be confirmed') + '</small>'; total.textContent = ''; }
      else { each.innerHTML = money(v) + ' <small>' + T('solo') + '</small>'; total.textContent = ''; }
      return;
    }
    const g = GROUP_AED[state.type];
    each.innerHTML = money(g, state.guests) + ' <small>' + T('per guest') + '</small>';
    total.innerHTML = T('Group of') + ' ' + state.guests + ' · <b>' + money(g) + '</b> ' + T('in total');
  }
  onPrices(renderSummary);

  const msg = $('sMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('fName').value.trim(), email = $('fEmail').value.trim();
    msg.className = 'summary__msg';
    if (!state.date) { msg.textContent = T('Please choose a date first.'); msg.classList.add('is-error'); return; }
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = T('Please add your name and a valid email.'); msg.classList.add('is-error'); (name ? $('fEmail') : $('fName')).focus(); return; }
    msg.textContent = T('Preview only: no request was sent, no dates were reserved and no payment was taken. Other outing dates and inclusions must be confirmed with Hasher.');
    msg.classList.add('is-ok');
  });

  // Pre-selection from the links on the other pages
  const q = new URLSearchParams(location.search);
  if (q.get('dest') && destMap[q.get('dest')]) state.destinations = [destMap[q.get('dest')]];
  const g = parseInt(q.get('guests'), 10); if (g >= 1 && g <= 4) state.guests = g;
  if (packageCounts[q.get('type')]) state.type = q.get('type');
  const r = $('t-' + state.type); if (r) r.checked = true;

  syncDestinations(); renderCal(); renderGuests(); renderSummary();
  document.addEventListener('tbh:lang', () => { syncDestinations(); renderCal(); renderGuests(); renderSummary(); });
})();
