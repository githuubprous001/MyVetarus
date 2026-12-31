// ============================================================
// ui/home.js — صفحه‌ی اصلی V6.4: هدر تصویر اسب + پروفایل + کاروسل پنج‌تایی، جستجو، ادامه‌ی مطالعه، پروفایل، نتایج جستجو
// ============================================================
import { DAILY_KNOWLEDGE } from '../data/daily-knowledge.js';
import { buildSearchIndex, searchIndex, highlightHtml, snippetAround, isolateLatinHtml, FACT_FIELD_LABEL } from '../content/search.js';
const hl = (t, q) => isolateLatinHtml(highlightHtml(t, q));
import { bidiHtml } from '../features/facts-view.js';
import { escH } from './shared.js';
const SESS_LEVEL = { basic: 'پایه', challenge: 'چالشی' };   // V6.4.7.8: سطح چکیده کنار نام جلسه (جلسه‌های پایه و چالشی هر کدام از ۱ شماره می‌خورند)

const TYPE_LABEL = { fact: 'چکیده', term: 'اصطلاح', note: 'مطلب علمی' };
// مدل پروفایل: «نام نمایشی» (displayName) با نام کاربری فنی (username) متفاوت است
export const PROFILE_FIELDS = { displayName: 'نام نمایشی', username: 'نام کاربری' };
// V6.4.7.19: آیکون آدمک پروفایل صفحه‌ی اصلی (سر گرد + شانه‌های نرم، توپر و هم‌رنگ متن)
const HERO_PERSON_ICON = `<svg class="hero-avatar-ic" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" focusable="false"><circle cx="12" cy="8" r="3.9"/><path d="M4.6 19.6c0-3.7 3.2-6.2 7.4-6.2s7.4 2.5 7.4 6.2c0 .5-.4.9-.9.9H5.5a.9.9 0 0 1-.9-.9z"/></svg>`;
export const DEFAULT_PROFILE = { displayName: 'دانشجوی وِت' };

export function createHome(ctx) {
  const { catalog, getStudyState, getProfile, saveProfile, navigate, ic, esc, renderEmptyState, factsView, openTermSheet, db } = ctx;
  const reduced = () => document.documentElement.dataset.motion === 'reduce';

  // ---------- ایندکس جستجو (کل محتوای محلی؛ آفلاین) ----------
  let indexP = null;
  const invalidateIndex = () => { indexP = null; };
  async function getIndex() {
    if (!indexP) indexP = (async () => {
      const lessons = await catalog.lessons(); const models = await catalog.models(); const arr = [];
      for (const m of models) {
        const topicOfTerm = new Map(), topicOfFact = new Map(), sessOfTerm = new Map(), sessOfFact = new Map();
        for (const t of m.topics) { for (const x of t.terms) topicOfTerm.set(x.id, t.name); for (const f of t.facts) topicOfFact.set(f.id, t.name);
          // V6.4.7.8: نام جلسه‌ای که اصطلاح/چکیده در آن است (همان شماره‌ی محلی مبحث که در لیست‌ها و فلش‌کارت می‌بینی)
          t.termSessions.forEach((s, i) => s.ids.forEach(id => sessOfTerm.set(id, `جلسه ${i + 1}`)));
          for (const lv of Object.keys(SESS_LEVEL)) (t.factSessions?.[lv] || []).forEach((s, i) => s.ids.forEach(id => sessOfFact.set(id, `جلسه ${i + 1} (${SESS_LEVEL[lv]})`))); }
        for (const sub of m.course.subs) { const l = lessons.get(sub.id); if (!l) continue;
          arr.push({ subId: sub.id, courseId: m.courseId, courseName: m.course.name, terms: l.terms, facts: l.facts,
            topicNameOfTerm: t => topicOfTerm.get(t.id) || '', topicNameOfFact: f => topicOfFact.get(f.id) || f.section || '',
            sessionNameOfTerm: t => sessOfTerm.get(t.id) || '', sessionNameOfFact: f => sessOfFact.get(f.id) || '' }); }
      }
      return buildSearchIndex({ lessons: arr, notes: DAILY_KNOWLEDGE.map(n => ({ id: n.id, title: n.title, text: n.text })) });
    })();
    return indexP;
  }

  // ---------- کاروسل ----------
  let cTimer = null, cIdx = 0, cHeld = false, cDrag = null;
  const clearTimer = () => { if (cTimer) { clearInterval(cTimer); cTimer = null; } };
  function show(i, animate = true) {
    const track = document.querySelector('[data-carousel-track]'); if (!track) return;
    const n = DAILY_KNOWLEDGE.length; cIdx = ((i % n) + n) % n;
    track.style.transition = animate && !reduced() ? '' : 'none';
    track.style.transform = `translateX(${cIdx * 100}%)`;                     // RTL: کارت بعدی از چپ می‌آید
    document.querySelectorAll('[data-carousel-dot]').forEach((d, k) => { d.classList.toggle('on', k === cIdx); d.setAttribute('aria-current', k === cIdx ? 'true' : 'false'); });
    document.querySelectorAll('[data-carousel-slide]').forEach((s, k) => { s.setAttribute('aria-hidden', k === cIdx ? 'false' : 'true'); });
  }
  function startTimer() {
    clearTimer(); if (reduced() || cHeld || !document.querySelector('[data-carousel]')) return;
    cTimer = setInterval(() => { if (!document.querySelector('[data-carousel]')) return clearTimer(); if (!cHeld && !document.hidden) show(cIdx + 1); }, 7000);
  }
  function hold() { cHeld = true; clearTimer(); }
  function release() { if (!cHeld) return; cHeld = false; startTimer(); }
  function bindCarousel() {
    clearTimer(); cHeld = false; cDrag = null;
    const el = document.querySelector('[data-carousel]'); if (!el) return;
    show(cIdx, false); startTimer();
    el.addEventListener('pointerdown', e => { hold(); cDrag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; });
    el.addEventListener('pointermove', e => { if (cDrag && Math.abs(e.clientX - cDrag.x) > 8) cDrag.moved = true; });
    const end = e => {
      if (cDrag) { const dx = e.clientX - cDrag.x, dy = e.clientY - cDrag.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cIdx + (dx > 0 ? -1 : 1)); }   // RTL: کشیدن به راست = قبلی
      cDrag = null; release();
    };
    ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, end));
    el.addEventListener('focusin', hold); el.addEventListener('focusout', release);
    el.addEventListener('contextmenu', release);
  }
  const carouselHtml = () => `<div class="dk" data-carousel role="region" aria-roledescription="carousel" aria-label="مطالب علمی" tabindex="0">
      <div class="dk-view"><div class="dk-track" data-carousel-track>${DAILY_KNOWLEDGE.map((n, i) => `<article class="dk-slide" data-carousel-slide aria-hidden="${i ? 'true' : 'false'}"><div class="dk-card"><p class="dk-body"><b class="dk-title">${bidiHtml(n.title, escH)}</b> ${bidiHtml(n.text, escH)}</p></div></article>`).join('')}</div></div>
      <div class="dk-dots" aria-hidden="true">${DAILY_KNOWLEDGE.map((_, i) => `<i class="dk-dot${i === 0 ? ' on' : ''}" data-carousel-dot></i>`).join('')}</div></div>`;

  // ---------- جستجوی خانه + تکمیل خودکار ----------
  let ac = { q: '', items: [], active: -1 };
  const closeAc = () => { const b = document.querySelector('[data-ac]'); if (b) { b.hidden = true; b.innerHTML = ''; } document.querySelector('[data-home-search-input]')?.setAttribute('aria-expanded', 'false'); ac = { q: '', items: [], active: -1 }; };
  // V6.4.7.8: برچسب «n نتیجه» کنار ذره‌بین (تعداد کل نتایج؛ نه فقط ۱۰ مورد تکمیل خودکار). n=null → پنهان
  const setCount = n => { const el = document.querySelector('[data-hs-count]'); if (!el) return; el.hidden = n == null; el.textContent = n == null ? '' : `${n} نتیجه`; };
  // V6.4.7.8: مسیر «درس ‹ مبحث ‹ جلسه» با فلش (به‌جای نقطه‌ی «·»)؛ بعدش «— برچسب: متن» مثل قبل
  const acArrow = `<span class="ac-arrow" aria-hidden="true">${ic('chevronLeft', 13)}</span>`;
  async function updateAc(q) {
    const box = document.querySelector('[data-ac]'); if (!box) return;
    if (!q.trim()) { setCount(null); return closeAc(); }
    const idx = await getIndex(); const all = searchIndex(idx, q); const res = all.slice(0, 10);   // سقف ۱۰تایی فقط برای تکمیل خودکار
    const cur = document.querySelector('[data-home-search-input]'); if (cur && cur.value.trim() !== q.trim()) return;   // پاسخ کهنه‌ی تایپ قبلی
    setCount(all.length);
    ac = { q, items: res, active: -1 };
    if (!res.length) { box.innerHTML = `<div class="ac-empty">نتیجه‌ای برای «${escH(q)}» پیدا نشد</div>`; box.hidden = false; return; }
    box.innerHTML = res.map((r, i) => {
      const f = r.d.fields.find(x => r.hitFields.includes(x.k)) || r.d.fields[0];
      const path = [r.d.courseName, r.d.topicName, r.d.sessionName].filter(Boolean).map(escH).join(acArrow);
      return `<button type="button" role="option" class="ac-item" data-ac-i="${i}" id="ac-${i}"><span class="ac-type t-${r.d.type}">${TYPE_LABEL[r.d.type]}</span>
        <span class="ac-body"><span class="ac-title">${hl(r.d.title, q)}</span><small class="ac-sub">${path}${f && f.k !== 'q' && f.k !== 'en' ? ` — ${escH(f.label)}: ${hl(snippetAround(f.text, q, 70), q)}` : ''}</small></span></button>`;
    }).join('');
    box.hidden = false; document.querySelector('[data-home-search-input]')?.setAttribute('aria-expanded', 'true');
  }
  const goResults = q => { if (q.trim()) { closeAc(); navigate('results', { q: q.trim() }); } };
  function bindSearch() {
    const input = document.querySelector('[data-home-search-input]'); if (!input) return;
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => updateAc(input.value), 120); });
    input.addEventListener('keydown', e => {
      const items = [...document.querySelectorAll('.ac-item')];
      if (e.key === 'Enter') { e.preventDefault(); if (ac.active >= 0 && items[ac.active]) items[ac.active].click(); else goResults(input.value); }
      else if (e.key === 'Escape') { if (!document.querySelector('[data-ac]').hidden) { e.stopPropagation(); closeAc(); } }
      else if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); ac.active = Math.min(items.length - 1, ac.active + 1); items.forEach((x, i) => x.classList.toggle('on', i === ac.active)); input.setAttribute('aria-activedescendant', `ac-${ac.active}`); }
      else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); ac.active = Math.max(0, ac.active - 1); items.forEach((x, i) => x.classList.toggle('on', i === ac.active)); input.setAttribute('aria-activedescendant', `ac-${ac.active}`); }
    });
    input.addEventListener('focus', () => { if (input.value.trim()) updateAc(input.value); });
  }
  let docBound = false;
  function bindDoc() {
    if (docBound) return; docBound = true;
    document.addEventListener('click', e => {
      const it = e.target.closest('.ac-item'); if (it) { goResults(ac.q); return; }
      if (e.target.closest('[data-home-search-go]')) { goResults(document.querySelector('[data-home-search-input]')?.value || ''); return; }
      if (!e.target.closest('.home-search')) closeAc();
    });
  }

  // ---------- صفحه‌ی اصلی ----------
  async function renderHero() {
    const p = await getProfile();
    return `<section class="home-hero v64" aria-label="هدر">
      <div class="home-hero-art" aria-hidden="true"><img src="./assets/home-horse.webp" alt="" fetchpriority="high"></div>
      <div class="home-hero-shade" aria-hidden="true"></div>
      <button class="hero-profile" data-nav-profile type="button" aria-label="پروفایل کاربر: ${escH(p.displayName)}"><span class="hero-avatar" aria-hidden="true">${HERO_PERSON_ICON}</span><span class="hero-name">${escH(p.displayName)}</span></button>
      ${carouselHtml()}
    </section>`;
  }
  // V6.4.7.8: ذره‌بین سمت چپ (در RTL آخرین فرزند = چپ‌ترین)؛ برچسب «n نتیجه» با فاصله‌ی کم کنارش؛ ورودی از راست شروع می‌شود
  const searchHtml = count => `<div class="home-search" role="search"><div class="hs-box">
      <input class="hs-input" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="جستجو در دانشنامه وِت" aria-label="جستجو در دانشنامه وِت" role="combobox" aria-expanded="false" aria-controls="acBox" aria-autocomplete="list" data-home-search-input>
      <span class="hs-count" data-hs-count role="status" aria-live="polite" ${count == null ? 'hidden' : ''}>${count == null ? '' : `${count} نتیجه`}</span>
      <button type="button" class="hs-ic" data-home-search-go aria-label="جستجو">${ic('search', 24)}</button></div>
      <div class="ac-box" id="acBox" role="listbox" data-ac hidden></div></div>`;

  // ---------- صفحه‌ی نتایج ----------
  const BATCH = 30;
  let rs = { list: [], shown: 0, q: '' };
  const LV = { basic: 'پایه', challenge: 'چالشی' };
  function resultCard(r, q) {
    const d = r.d; const crumbs = [TYPE_LABEL[d.type], d.courseName, d.topicName].filter(Boolean);
    let body = '';
    if (d.type === 'fact') {
      const f = d.item;
      body = `<h3 class="rs-title">${hl(f.q, q)}</h3>${d.fields.filter(x => x.k !== 'q').map(x => `<div class="rs-field"><b>${escH(FACT_FIELD_LABEL[x.k] || x.label)}</b><div>${hl(x.text, q)}</div></div>`).join('')}
        ${(f.sources || []).length ? `<div class="rs-field"><b>منبع</b><div>${(f.sources || []).map(x => `<bdi dir="ltr" class="ltr-run">${escH(x.raw || '')}</bdi>`).join('؛ ')}</div></div>` : ''}
        ${d.related?.length ? `<div class="rs-chips">${d.related.map(t => `<span class="rs-chip"><bdi dir="ltr" class="ltr-run">${escH(t.en)}</bdi> ${escH(t.fa)}</span>`).join('')}</div>` : ''}`;
    } else if (d.type === 'term') body = `<h3 class="rs-title" dir="ltr">${highlightHtml(d.item.en, q)}</h3><div class="rs-fa">${hl(d.item.fa || '', q)}</div>${d.fields.filter(x => !['en', 'fa'].includes(x.k)).map(x => `<div class="rs-field"><b>${escH(x.label)}</b><div>${hl(x.text, q)}</div></div>`).join('')}`;
    else body = `<h3 class="rs-title">${hl(d.item.title, q)}</h3><div class="rs-field"><div>${hl(d.item.text, q)}</div></div>`;
    const lvl = d.type === 'fact' ? `<span class="rs-lv">${LV[d.item.level] || ''}</span>` : '';
    return `<article class="rs-card t-${d.type}" data-rs-id="${escH(d.id)}"><div class="rs-meta">${crumbs.map((c, i) => `<span class="${i === 0 ? 'rs-type' : ''}">${escH(c)}</span>`).join('')}${lvl}<span class="fact-id">${escH(d.id)}</span></div>${body}</article>`;
  }
  async function renderResults(q) {
    q = (q || '').trim();
    // V6.4.7.8: برچسب «n نتیجه» کنار ذره‌بین از همان ابتدا پر است (با تایپ تازه در همین صفحه هم زنده به‌روز می‌شود)
    const headFor = n => `<div class="container results-page"><div class="rs-top">${searchHtml(n).replace('data-home-search-input', 'data-home-search-input data-results-input').replace('<input', `<input value="${escH(q)}"`)}</div>`;
    if (!q) return headFor(null) + `${renderEmptyState({ icon: 'search', title: 'عبارتی برای جستجو بنویس', description: 'در همه‌ی اصطلاحات، چکیده‌ها و مطالب علمی جستجو می‌شود.' })}</div>`;
    const idx = await getIndex(); const list = searchIndex(idx, q); const head = headFor(list.length);
    rs = { list, shown: Math.min(BATCH, list.length), q };
    if (!list.length) return head + `${renderEmptyState({ icon: 'search', title: 'نتیجه‌ای یافت نشد', description: `برای «${q}» چیزی پیدا نشد؛ عبارت دیگری امتحان کن.` })}</div>`;
    return head + `<div class="rs-count" role="status" aria-live="polite" data-rs-count>${list.length} نتیجه برای «${escH(q)}»</div>
      <div class="rs-list" data-rs-list>${list.slice(0, rs.shown).map(r => resultCard(r, q)).join('')}</div>
      <div class="rs-more" data-rs-more ${rs.shown >= list.length ? 'hidden' : ''}><button class="btn" data-rs-more-btn type="button">نمایش نتایج بیشتر (${list.length - rs.shown} مورد دیگر)</button></div></div>`;
  }
  let io = null;
  function loadMore() {
    const box = document.querySelector('[data-rs-list]'); if (!box || rs.shown >= rs.list.length) return;
    const next = Math.min(rs.list.length, rs.shown + BATCH);
    box.insertAdjacentHTML('beforeend', rs.list.slice(rs.shown, next).map(r => resultCard(r, rs.q)).join('')); rs.shown = next;
    const more = document.querySelector('[data-rs-more]'); if (more) { more.hidden = rs.shown >= rs.list.length; const b = more.querySelector('button'); if (b) b.textContent = `نمایش نتایج بیشتر (${rs.list.length - rs.shown} مورد دیگر)`; }
  }
  function bindResults() {
    io?.disconnect(); io = null;
    const more = document.querySelector('[data-rs-more]'); if (!more) return;
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadMore(); }, { rootMargin: '400px' }); io.observe(more); }
    more.querySelector('button')?.addEventListener('click', loadMore);
  }

  return { renderHero, searchHtml, carouselHtml, bindHome() { bindCarousel(); bindSearch(); bindDoc(); }, stopCarousel: clearTimer, restartCarousel: startTimer,
    renderResults, bindResults, getIndex, invalidateIndex, closeAc };
}
