// ============================================================
// ui/stats.js — شش کارت آماری صفحه‌ی پیشرفت (بخش ۱۱) و هدف‌گذاری (بخش ۱۲)
// همه‌ی عددها از core/progress.js می‌آیند؛ این فایل فقط نمایش و ذخیره‌ی تنظیم هدف است.
// V6.4.7.22: صفحه‌ی هدف‌گذاری یک فرم سه‌مرحله‌ای (نوع هدف ← شیوه ← بازه ← عدد) است؛ واحد (فلش‌کارتی/جلسه‌ای)
//            برای هر بازه جداگانه ذخیره می‌شود (goals[نوع].units[بازه]).
// ============================================================
import { overallProgress, uniqueCounts, dayCounts, masteryOverall, periodActivity } from '../core/progress.js';
import { liquidBar } from '../core/liquid.js';
import { periodRange, localDateStr } from '../core/periods.js';
import { parseIntFa, fa, pctFa, toFaDigits, toEnDigits } from '../core/fa-digits.js';
import { dropdownHtml, onDropdownChange } from './shared.js';

const PERIOD_KEYS = ['daily', 'weekly', 'monthly'];
const UNIT_KEYS = ['items', 'sessions'];
export const DEFAULT_GOALS = {
  terms: { daily: 10, weekly: 0, monthly: 0, units: { daily: 'items', weekly: 'items', monthly: 'items' } },
  facts: { daily: 10, weekly: 0, monthly: 0, units: { daily: 'items', weekly: 'items', monthly: 'items' } },
  exams: { daily: 1, weekly: 0, monthly: 0 },
};
export function normalizeGoals(raw) {
  const g = JSON.parse(JSON.stringify(DEFAULT_GOALS));
  if (raw && typeof raw === 'object') for (const k of Object.keys(g)) {
    const src = raw[k]; if (!src || typeof src !== 'object') continue;
    for (const p of PERIOD_KEYS) { const v = src[p]; if (v !== null && v !== '' && Number.isFinite(+v) && +v >= 0 && +v <= 9999) g[k][p] = Math.floor(+v); }
    if (g[k].units) for (const p of PERIOD_KEYS) {                      // واحد هر بازه؛ داده‌ی قدیمی (یک «unit» برای کل نوع) به هر سه بازه می‌رسد
      const u = src.units?.[p]; const legacy = src.unit;
      g[k].units[p] = UNIT_KEYS.includes(u) ? u : (UNIT_KEYS.includes(legacy) ? legacy : 'items');
    }
  }
  return g;
}
export const goalUnit = (goals, key, period) => (key === 'exams' ? 'exams' : (goals[key].units?.[period] === 'sessions' ? 'sessions' : 'items'));
const PERIODS = [['daily', 'روزانه'], ['weekly', 'هفتگی'], ['monthly', 'ماهانه']];
const KINDS = [['terms', 'مطالعه اصطلاحات'], ['facts', 'مطالعه چکیده‌ها'], ['exams', 'شرکت در آزمون']];
const MODES = [['items', 'فلش‌کارتی'], ['sessions', 'جلسه‌ای']];
const UNIT_WORD = { terms: { items: 'اصطلاح', sessions: 'جلسه' }, facts: { items: 'چکیده', sessions: 'جلسه' }, exams: { exams: 'آزمون' } };
const SAVED_MS = 3000;                                              // V6.5.4.12: «هدف ذخیره شد» داخل مستطیل پایین ۳ ثانیه می‌ماند (قبلاً ۴) و در این مدت ذخیره‌ی دوباره بی‌اثر است
const TOAST_MS = 4000;                                              // toast «هدف ذخیره شد» مثل قبل ۴ ثانیه (فقط مستطیل پایین ۳ ثانیه شد)
const PLACEHOLDER = { gfKind: 'نوع هدف', gfMode: 'نوع مطالعه', gfPeriod: 'بازه' };   // متن راهنمای دروپ‌داون‌ها (برای ریست آبشاری)
const SAVE_ICON = '<svg class="gf-save-ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

export function createStats(ctx) {
  const { getModels, getStudyState, getQuizSessions, getGoals, saveGoals, ic, toast } = ctx;
  let rot = null;

  async function renderCards() {
    const [models, state, quiz] = await Promise.all([getModels(), getStudyState(), getQuizSessions()]);
    const ov = overallProgress(models, state), mastery = masteryOverall(quiz), uc = uniqueCounts(models, state), today = dayCounts(models, state, localDateStr());
    const simple = (id, label, value, sub = '') => `<article class="stat6-card" data-stat="${id}"><div class="stat6-label">${label}</div><div class="stat6-value">${value}</div>${sub ? `<small class="stat6-sub">${sub}</small>` : ''}</article>`;
    // کارت‌های چرخان: ۳ ثانیه درصد، ۳ ثانیه «تعداد مطالعه‌شده» (بدون مخرج)
    const flip = (id, label, c, unit) => `<article class="stat6-card flip" data-stat="${id}" data-flip><div class="stat6-label">${label}</div>
      <div class="stat6-flip"><div class="stat6-face on" data-face="pct"><div class="stat6-value">${pctFa(Math.round(c.p * 100))}</div></div>
      <div class="stat6-face" data-face="count" aria-hidden="true"><div class="stat6-value">${c.studied}</div><small class="stat6-sub">${unit} مطالعه‌شده</small></div></div>
      <span class="sr-only" role="status">${Math.round(c.p * 100)} درصد، ${c.studied} ${unit} مطالعه‌شده</span></article>`;
    // ترتیب DOM در RTL از راست: ردیف۱: پیشرفت کلی | تسلط کلی | اصطلاحات ؛ ردیف۲: چکیده‌ها | اصطلاحات امروز | چکیده‌های امروز
    return `<section class="stat6" aria-label="آمار کلی">
      ${simple('overall', 'پیشرفت کلی', pctFa(ov.pct), ov.itemTotal ? `${ov.itemDone} از ${ov.itemTotal} مورد` : 'محتوایی نیست')}
      ${simple('mastery', 'تسلط کلی', mastery.avg === null ? '—' : pctFa(mastery.avg), mastery.exams ? `میانگین ${mastery.exams} آزمون` : 'هنوز آزمونی کامل نشده')}
      ${flip('terms', 'اصطلاحات', uc.terms, 'اصطلاح')}
      ${flip('facts', 'چکیده‌ها', uc.facts, 'چکیده')}
      ${simple('termsToday', 'اصطلاحات امروز', today.terms)}
      ${simple('factsToday', 'چکیده‌های امروز', today.facts)}
    </section>`;
  }
  function bindCards() {
    if (rot) { clearInterval(rot); rot = null; }
    const cards = [...document.querySelectorAll('[data-flip]')]; if (!cards.length) return;
    let showCount = false;
    rot = setInterval(() => {
      if (!document.querySelector('[data-flip]')) { clearInterval(rot); rot = null; return; }
      showCount = !showCount;
      document.querySelectorAll('[data-flip]').forEach(c => { c.querySelector('[data-face="pct"]').classList.toggle('on', !showCount); c.querySelector('[data-face="count"]').classList.toggle('on', showCount); c.querySelector('[data-face="count"]').setAttribute('aria-hidden', String(!showCount)); });
    }, 3000);
  }

  // ---------- هدف‌گذاری (فرم مرحله‌ای) ----------
  // وضعیت فرم فقط در حافظه است؛ هر بار که صفحه ساخته می‌شود از اول شروع می‌کند.
  let form = { kind: '', mode: '', period: '' }, goalsCache = null, settleTimers = {}, doneTimer = null, saving = false;
  const hasMode = () => form.kind === 'terms' || form.kind === 'facts';
  const hasPeriod = () => !!form.kind && (!hasMode() || !!form.mode);
  const hasNum = () => hasPeriod() && !!form.period;
  const unitWord = () => (form.kind === 'exams' ? UNIT_WORD.exams.exams : UNIT_WORD[form.kind]?.[form.mode] || '');

  async function renderGoals() {
    form = { kind: '', mode: '', period: '' }; goalsCache = await getGoals();
    const dd = (id, label, placeholder, options) => dropdownHtml({ id, value: '', label, placeholder, options: options.map(([value, text]) => ({ value, label: text })) });
    return `<div class="container goals-page"><h1 class="page-title">هدف‌گذاری</h1>
      <section class="gf" data-gf dir="rtl" aria-label="تنظیم هدف">
        <div class="gf-bg" aria-hidden="true"><i></i><i></i></div>
        <div class="gf-r1" data-gf-r1>
          <div class="gf-cell gf-kind" data-gf-cell="kind">${dd('gfKind', 'نوع هدف', 'نوع هدف', KINDS)}</div>
          <div class="gf-cell gf-mode" data-gf-cell="mode" inert aria-hidden="true">${dd('gfMode', 'نوع مطالعه', 'نوع مطالعه', MODES)}</div>
        </div>
        <div class="gf-r2"><div class="gf-r2-in"><div class="gf-r2-pad" data-gf-r2>
          <div class="gf-cell gf-period" data-gf-cell="period" inert aria-hidden="true">${dd('gfPeriod', 'بازه‌ی زمانی', 'بازه', PERIODS)}</div>
          <div class="gf-cell gf-num" data-gf-cell="num" inert aria-hidden="true"><label class="gf-numbox is-empty" data-gf-numbox><span class="gf-grow" data-gf-grow data-v="تعداد"><input class="gf-input" data-gf-input type="text" size="1" inputmode="numeric" pattern="[0-9۰-۹]*" maxlength="4" autocomplete="off" placeholder="تعداد" dir="rtl" aria-label="تعداد هدف"></span><span class="gf-unit-w" aria-hidden="true"><small class="gf-unit" data-gf-unit></small></span></label></div>
        </div></div></div>
        <div class="gf-r3"><div class="gf-r3-in"><div class="gf-r3-pad">
          <button type="button" class="gf-save" data-gf-save><span class="gf-save-face gf-save-idle">ذخیره هدف</span><span class="gf-save-face gf-save-ok">${SAVE_ICON}هدف ذخیره شد</span></button>
        </div></div></div>
      </section></div>`;
  }

  // ---- همگام‌سازی نمایش با وضعیت (انیمیشن‌ها با CSS و کلاس‌های has-*) ----
  function setDd(id, value, text) {
    const d = document.querySelector(`[data-vdd="${id}"]`); if (!d) return;
    const b = d.querySelector('[data-vdd-btn]'); b.classList.remove('is-ph'); d.querySelector('.vdd-label').textContent = text;
    d.querySelectorAll('.vdd-opt').forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === value)));
  }
  // V6.5.4.1: «تعداد» و واحد («جلسه» / «اصطلاح» / …) در یک ردیف‌اند؛ عرض کادر ورودی به اندازه‌ی متنش (عدد یا «تعداد») رشد می‌کند
  function growInput(inp) {
    const g = inp.closest('[data-gf-grow]'); if (!g) return;
    g.dataset.v = inp.value || inp.placeholder;
    inp.closest('[data-gf-numbox]')?.classList.toggle('is-empty', !inp.value);
  }
  function prefill() {
    const inp = document.querySelector('[data-gf-input]'); if (!inp || !hasNum()) return;
    const g = goalsCache?.[form.kind]; const v = g?.[form.period];
    const same = form.kind === 'exams' || g?.units?.[form.period] === form.mode;         // هدف ثبت‌شده فقط وقتی نشان داده می‌شود که با شیوه‌ی انتخاب‌شده یکی باشد
    inp.value = same && v > 0 ? fa(v) : '';
    inp.dataset.arm = inp.value ? '1' : '';                                           // V6.5.4.18: عدد ثبت‌شده هم با اولین کلیک داخل کادر پاک می‌شود (تغییر سریع)
    const u = document.querySelector('[data-gf-unit]'); if (u) u.textContent = unitWord();
    growInput(inp);
  }
  // «شرکت در آزمون» شیوه ندارد: بازه به جای «نوع مطالعه» بالا-چپ می‌رود و کادر عدد زیر «نوع هدف» می‌نشیند.
  // گره‌ی بازه بین ردیف ۱ و ردیف ۲ جابه‌جا می‌شود؛ جابه‌جایی با FLIP (انیمیشن از جای قبلی) نرم است.
  function placeCells(el) {
    const exams = form.kind === 'exams', per = el.querySelector('[data-gf-cell="period"]'), num = el.querySelector('[data-gf-cell="num"]');
    const r1 = el.querySelector('[data-gf-r1]'), r2 = el.querySelector('[data-gf-r2]');
    if (!per || !r1 || !r2) return;
    const wasExams = el.classList.contains('is-exams'); if (wasExams === exams) return;
    const shown = c => c.getAttribute('aria-hidden') === 'false';
    const before = [per, num].map(c => (shown(c) ? c.getBoundingClientRect() : null));
    el.classList.toggle('is-exams', exams);
    (exams ? r1 : r2).insertBefore(per, exams ? null : r2.firstChild);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce') return;
    [per, num].forEach((c, i) => {
      const a = before[i]; if (!a || !c.animate) return; const b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) return;
      c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.25,1)' });
    });
  }
  function sync() {
    const el = document.querySelector('[data-gf]'); if (!el) return;
    const m = hasMode(), p = hasPeriod(), n = hasNum(), exams = form.kind === 'exams';
    placeCells(el);
    const r2 = exams ? n : p;                                                         // ردیف دوم: آزمون با انتخاب بازه، بقیه با انتخاب نوع مطالعه
    const was = { r2: el.classList.contains('has-r2'), num: el.classList.contains('has-num') };
    el.classList.toggle('has-mode', m); el.classList.toggle('has-period', p); el.classList.toggle('has-num', n); el.classList.toggle('has-r2', r2);
    const cellOn = { mode: m, period: p, num: n };
    el.querySelectorAll('[data-gf-cell]').forEach(c => { const on = c.dataset.gfCell === 'kind' || cellOn[c.dataset.gfCell]; c.inert = !on; c.setAttribute('aria-hidden', String(!on)); });
    // بعد از باز شدن هر ردیف، سرریز آزاد می‌شود (لیست «بازه» و درخشش دکمه بریده نشود)؛ با بسته شدن ردیف، بلافاصله دوباره بریده می‌شود
    for (const [row, on, cls] of [['r2', r2, 'settled'], ['num', n, 'settled-n']]) {
      clearTimeout(settleTimers[row]);
      if (!on) el.classList.remove(cls); else if (!was[row]) settleTimers[row] = setTimeout(() => el.classList.add(cls), 620); else el.classList.add(cls);
    }
    prefill();
  }
  const PICK = { kind: ['gfKind', KINDS], mode: ['gfMode', MODES], period: ['gfPeriod', PERIODS] };
  // V6.5.4.12: ریست آبشاری. با «تغییر» دروپ‌داون اول، همه‌ی انتخاب‌های بعدی (نوع مطالعه، بازه، عدد) پاک می‌شوند و متن راهنما برمی‌گردد؛
  // با تغییر دروپ‌داون دوم، انتخاب بازه و عدد پاک می‌شود. (انتخاب دوباره‌ی همان گزینه تغییر حساب نمی‌شود.)
  function resetDd(id) {
    const d = document.querySelector(`[data-vdd="${id}"]`); if (!d) return;
    d.querySelector('[data-vdd-btn]').classList.add('is-ph'); d.querySelector('.vdd-label').textContent = PLACEHOLDER[id];
    d.querySelectorAll('.vdd-opt').forEach(o => o.setAttribute('aria-selected', 'false'));
  }
  function resetBelow(field) {
    if (field === 'kind') { form.mode = ''; resetDd('gfMode'); }
    form.period = ''; resetDd('gfPeriod');
    const inp = document.querySelector('[data-gf-input]'); if (inp) { inp.value = ''; growInput(inp); }
  }
  const onPick = field => value => {
    const changed = form[field] !== value;
    if (!changed) return;                                                              // انتخاب دوباره‌ی همان گزینه هیچ چیز را عوض نمی‌کند (نه ریست، نه پاک‌شدن عدد تایپ‌شده)
    form[field] = value;
    if (field !== 'period') resetBelow(field);
    const [id, list] = PICK[field]; setDd(id, value, list.find(([k]) => k === value)?.[1] || '');
    sync();
  };
  onDropdownChange('gfKind', onPick('kind')); onDropdownChange('gfMode', onPick('mode')); onDropdownChange('gfPeriod', onPick('period'));

  async function saveForm() {
    const el = document.querySelector('[data-gf]'); if (!el || saving || !hasNum()) return;
    const inp = el.querySelector('[data-gf-input]'), box = el.querySelector('[data-gf-numbox]'), btn = el.querySelector('[data-gf-save]');
    if (btn.classList.contains('done')) return;                                       // V6.5.4.12: تا وقتی «هدف ذخیره شد» روی دکمه است، کلیک/Enter چیزی ذخیره نمی‌کند و toast نمی‌آورد
    const raw = inp.value.trim();
    if (!raw) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); toast('تعداد هدف را وارد کن', 'error'); inp.focus({ preventScroll: true }); return; }
    const n = Math.max(0, Math.min(9999, parseIntFa(raw)));
    saving = true; btn.classList.add('busy');
    try {
      const g = await getGoals(); g[form.kind][form.period] = n; if (form.kind !== 'exams') g[form.kind].units[form.period] = form.mode;
      await saveGoals(g); goalsCache = normalizeGoals(g);
      inp.value = n > 0 ? fa(n) : ''; growInput(inp);
      toast(n > 0 ? 'هدف ذخیره شد ✔' : 'هدف حذف شد', 'success', TOAST_MS);   // چک اول متن (سمت راست) می‌نشیند؛ toast مثل قبل ۴ ثانیه
      btn.classList.add('done'); clearTimeout(doneTimer); doneTimer = setTimeout(() => btn.classList.remove('done'), SAVED_MS);   // «هدف ذخیره شد» سه ثانیه می‌ماند و بعد به «ذخیره هدف» برمی‌گردد
    } catch { toast('ذخیره‌ی هدف انجام نشد', 'error'); }
    finally { saving = false; btn.classList.remove('busy'); }
  }
  let bound = false;
  function bindGoals() {
    if (bound) return; bound = true;
    document.addEventListener('click', e => { if (document.querySelector('[data-gf]') && e.target.closest('[data-gf-save]')) saveForm(); });
    document.addEventListener('input', e => {                                         // فقط رقم، حداکثر چهار رقم، همیشه فارسی
      const i = e.target.closest?.('[data-gf-input]'); if (!i) return;
      const clean = toFaDigits(toEnDigits(i.value).replace(/\D/g, '').slice(0, 4)); if (clean !== i.value) i.value = clean;
      growInput(i);
    });
    // V6.5.4.18: وقتی کادر عدد را ترک کردیم (کلیک بیرون، Tab، دکمه…) و دوباره داخلش کلیک کردیم، عدد قبلی پاک می‌شود تا کاربر بدون پاک‌کردن دستی عدد تازه بنویسد.
    // اگر فوکوس فقط به‌خاطر رفتن پنجره/تب به پس‌زمینه از دست رفته باشد (document.hasFocus() نادرست) عدد دست‌نخورده می‌ماند.
    document.addEventListener('focusout', e => { const i = e.target.closest?.('[data-gf-input]'); if (i && i.value && document.hasFocus()) i.dataset.arm = '1'; });
    document.addEventListener('focusin', e => { const i = e.target.closest?.('[data-gf-input]'); if (!i) return; if (i.dataset.arm === '1' && i.value) { i.value = ''; growInput(i); } i.dataset.arm = ''; });
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest?.('[data-gf-input]')) { e.preventDefault(); saveForm(); } });
  }
  // کارت هدف روزانه‌ی صفحه‌ی اصلی (متن «پیوستگی از سرعت مهم‌تر است» حذف شده است)
  async function renderHomeGoal() {
    const [models, state, quiz, goals] = await Promise.all([getModels(), getStudyState(), getQuizSessions(), getGoals()]);
    const a = periodActivity(models, state, quiz, periodRange('daily'));
    const row = (key, name) => { const u = goalUnit(goals, key, 'daily'); return [key, name, goals[key].daily, u === 'exams' ? a.exams : a[key][u], u === 'sessions' ? 'جلسه' : (key === 'exams' ? 'آزمون' : 'مورد')]; };
    const rows = [row('terms', 'اصطلاحات'), row('facts', 'چکیده‌ها'), row('exams', 'آزمون')].filter(r => r[2] > 0);
    return `<section class="home-goal-card" aria-label="هدف مطالعه امروز"><div class="home-goal-top"><div><span class="home-section-kicker home-goal-kicker">هدف روزانه</span></div><button class="home-text-action home-goal-link" data-nav-goals type="button">هدف‌گذاری ${ic('chevronLeft', 28)}</button></div>
      ${rows.length ? rows.map(([, name, goal, done, unit]) => `<div class="hg-row"><span>${name}</span><span>${done} از ${goal} ${unit}</span></div>${liquidBar({ p: Math.min(1, done / goal), showPct: false, cls: 'gl-bar', label: '' })}`).join('') : '<p class="gl-hint">هنوز هدف روزانه‌ای تعیین نکرده‌ای.</p>'}</section>`;
  }
  return { renderCards, bindCards, renderGoals, bindGoals, renderHomeGoal };
}
