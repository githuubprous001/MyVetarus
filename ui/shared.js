// ============================================================
// ui/shared.js — اجزای مشترک رابط V6.4: Skeleton، Dropdown اختصاصی، حلقه‌ی چهارقسمتی جلسه
// خالص (رشته‌ی HTML) + یک bind سراسری برای Dropdown؛ بدون وابستگی به app.js.
// ============================================================
import { gateColor, GATE_NEUTRAL } from '../core/liquid.js';

export const escH = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// ---------- Skeleton (شبیه اندازه‌ی واقعی؛ Shimmer ملایم؛ بدون پرش چیدمان) ----------
const sk = (w, h, extra = '') => `<span class="sk-bone" style="width:${w};height:${h};${extra}"></span>`;
export const SKELETONS = {
  courses: () => `<div class="container sk-wrap" aria-busy="true" aria-label="در حال بارگذاری"><div class="courses-grid">${Array.from({ length: 4 }, () => `<div class="course-card sk-card-box">${sk('76px', '76px', 'border-radius:50%')}${sk('70%', '14px', 'margin-top:14px')}${sk('45%', '11px', 'margin-top:8px')}</div>`).join('')}</div></div>`,
  course: () => `<div class="container sk-wrap" aria-busy="true"><div class="cw-tabs">${sk('100%', '58px', 'border-radius:18px')}${sk('100%', '58px', 'border-radius:18px')}</div>${Array.from({ length: 3 }, () => sk('100%', '64px', 'border-radius:16px;margin-top:10px')).join('')}</div>`,
  list: () => `<div class="container sk-wrap" aria-busy="true">${Array.from({ length: 6 }, () => sk('100%', '58px', 'border-radius:14px;margin-bottom:9px')).join('')}</div>`,
  cards: () => `<div class="container sk-wrap" aria-busy="true">${sk('100%', '48px', 'border-radius:16px;margin-bottom:12px')}${sk('100%', '320px', 'border-radius:26px')}</div>`,
  stats: () => `<div class="container sk-wrap" aria-busy="true"><div class="stat6">${Array.from({ length: 6 }, () => `<div class="stat6-card">${sk('50%', '12px')}${sk('65%', '26px', 'margin-top:10px')}</div>`).join('')}</div></div>`,
  home: () => `<div class="container sk-wrap" aria-busy="true">${sk('100%', '300px', 'border-radius:26px')}${sk('100%', '52px', 'border-radius:16px;margin-top:14px')}${sk('100%', '76px', 'border-radius:18px;margin-top:12px')}</div>`,
  results: () => `<div class="container sk-wrap" aria-busy="true">${sk('100%', '52px', 'border-radius:16px;margin-bottom:12px')}${Array.from({ length: 4 }, () => sk('100%', '120px', 'border-radius:18px;margin-bottom:10px')).join('')}</div>`,
  profile: () => `<div class="container sk-wrap" aria-busy="true">${sk('84px', '84px', 'border-radius:50%')}${sk('50%', '18px', 'margin-top:12px')}</div>`,
};
const SK_FOR = { 'all-courses': 'courses', course: 'course', progress: 'stats', home: 'home', results: 'results', profile: 'profile', facts: 'list', study: 'cards', goals: 'list' };
export const skeletonFor = view => (SK_FOR[view] ? SKELETONS[SK_FOR[view]]() : '');

// ---------- Dropdown اختصاصی (راست‌چین، لمس‌پسند، صفحه‌کلید) ----------
// options: [{ value, label, count, icon (HTML آماده), cls }]
export function dropdownHtml({ id, value, options, label = '', placeholder = '' }) {
  // V6.4.7.22: با placeholder و بدون مقدار، دکمه متن راهنما را نشان می‌دهد و هیچ گزینه‌ای انتخاب‌شده نیست
  const hasPh = !!placeholder && (value === null || value === undefined || value === '');
  const cur = hasPh ? { label: placeholder, value: null } : (options.find(o => String(o.value) === String(value)) || options[0]);
  return `<div class="vdd" data-vdd="${escH(id)}">
    <button type="button" class="vdd-btn${hasPh ? ' is-ph' : ''}" aria-haspopup="listbox" aria-expanded="false" aria-label="${escH(label)}" data-vdd-btn>
      <span class="vdd-cur"><span class="vdd-label">${escH(cur.label)}</span>${cur.count !== undefined ? `<b class="vdd-count">${cur.count}</b>` : ''}</span>
      <svg class="vdd-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    <ul class="vdd-list" role="listbox" tabindex="-1" aria-label="${escH(label)}" hidden>
      ${options.map(o => `<li role="option" tabindex="-1" class="vdd-opt${o.cls ? ` ${o.cls}` : ''}" data-value="${escH(o.value)}" aria-selected="${!hasPh && String(o.value) === String(cur.value)}"><span>${escH(o.label)}</span>${o.count !== undefined ? `<b class="vdd-count">${o.count}</b>` : ''}${o.icon || ''}</li>`).join('')}
    </ul></div>`;
}
let ddBound = false; const ddHandlers = new Map();
export function onDropdownChange(id, fn) { ddHandlers.set(id, fn); }
function closeAll(except) { document.querySelectorAll('.vdd.open').forEach(d => { if (d !== except) closeDd(d); }); }
function closeDd(d, focusBtn = false) { d.classList.remove('open'); const b = d.querySelector('[data-vdd-btn]'); b?.setAttribute('aria-expanded', 'false'); d.querySelector('.vdd-list').hidden = true; if (focusBtn) b?.focus({ preventScroll: true }); }   // V6.5.4.13: focus بدون اسکرول (صفحه نمی‌پرد)
function openDd(d) { closeAll(d); d.classList.add('open'); d.querySelector('[data-vdd-btn]').setAttribute('aria-expanded', 'true'); const l = d.querySelector('.vdd-list'); l.hidden = false; (l.querySelector('[aria-selected="true"]') || l.firstElementChild)?.focus({ preventScroll: true }); }
export function bindDropdowns() {
  if (ddBound || typeof document === 'undefined') return; ddBound = true;
  const choose = (d, opt) => { closeDd(d, true); ddHandlers.get(d.dataset.vdd)?.(opt.dataset.value); };
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-vdd-btn]');
    if (btn) { const d = btn.closest('.vdd'); d.classList.contains('open') ? closeDd(d) : openDd(d); return; }
    const opt = e.target.closest('.vdd-opt'); if (opt) { choose(opt.closest('.vdd'), opt); return; }
    if (!e.target.closest('.vdd')) closeAll();
  });
  document.addEventListener('keydown', e => {
    const d = e.target.closest?.('.vdd'); if (!d) return;
    const list = d.querySelector('.vdd-list'); const opts = [...list.querySelectorAll('.vdd-opt')]; const i = opts.indexOf(document.activeElement);
    if (e.key === 'Escape' && d.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); closeDd(d, true); }
    else if (e.target.matches('[data-vdd-btn]') && ['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); openDd(d); }
    else if (document.activeElement.classList?.contains('vdd-opt')) {
      if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(opts.length - 1, i + 1)].focus({ preventScroll: true }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(0, i - 1)].focus({ preventScroll: true }); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(d, opts[i]); }
      else if (e.key === 'Tab') closeDd(d);
    }
  }, true);
}

// ---------- حلقه‌ی چهارقسمتی جلسه ----------
// quarters: [{ color, filled }] به ترتیب: مطالعه، گیت ۱، گیت ۲، گیت ۳ ؛ برای چکیده‌ها فقط یک ربع (دایره‌ی کامل)
// V6.4.2: حلقه مثل ساعت است (۶۰ دقیقه = ۳۶۰°؛ هر دقیقه ۶°، دقیقه‌ی ۰ بالا، ساعت‌گرد).
//   هر ربع ۱۵ دقیقه‌ی ساعت است ولی ۳ دقیقه (۱۸°) فاصله‌ی بین ربع‌ها می‌افتد: ربع اول از دقیقه‌ی ۱:۳۰ (۹°) تا ۱۳:۳۰ (۸۱°)،
//   ربع دوم ۱۶:۳۰ تا ۲۸:۳۰ (۹۹°–۱۷۱°)، ربع سوم ۳۱:۳۰ تا ۴۳:۳۰ و ربع چهارم ۴۶:۳۰ تا ۵۸:۳۰؛ یعنی هر ربع ۷۲° و
//   نیمِ فاصله (۹°) در ابتدا و انتهای هر ربع. برای حلقه‌ی تک‌ربعی (چکیده‌ها) دایره‌ی کامل و بدون فاصله است.
export const RING_GAP_DEG = 18;
export function ringArcs(n, gapDeg = RING_GAP_DEG) {
  const seg = 360 / n, gap = n > 1 ? gapDeg : 0;
  return Array.from({ length: n }, (_, i) => ({ startDeg: seg * i + gap / 2, lenDeg: seg - gap }));
}
export function ringSvg(quarters, { size = 48, stroke = 6, gapDeg = RING_GAP_DEG } = {}) {
  const h = size / 2, r = h - stroke / 2 - 1, c = 2 * Math.PI * r, n = quarters.length;
  const geo = ringArcs(n, gapDeg);
  const track = `<circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="var(--ring-track,rgba(140,130,200,.22))" stroke-width="${stroke}"/>`;
  const arcs = quarters.map((q, i) => {
    const len = Math.max(0.1, c * geo[i].lenDeg / 360), off = c * geo[i].startDeg / 360;
    return `<circle class="ring-q${q.filled ? ' on' : ''}" data-start-deg="${geo[i].startDeg}" data-len-deg="${geo[i].lenDeg}" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${q.filled ? q.color : 'transparent'}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(3)} ${(c - len).toFixed(3)}" stroke-dashoffset="${(-off).toFixed(3)}" transform="rotate(-90 ${h} ${h})"/>`;
  }).join('');
  return `<svg class="session-ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true" focusable="false">${track}${arcs}</svg>`;
}

// ---------- سرصفحه‌ی «والد ← عنوان» (V6.4.2) ----------
// یک قالب مشترک برای: پنجره‌ی درس («درس‌ها ← نام درس»)، صفحه‌ی مطالعه‌ی اصطلاحات و صفحه‌ی چکیده‌ها («نام درس ← نام مبحث»).
// متن والد هم‌اندازه‌ی عنوان ولی با ضخامت ≈۶۰٪ عنوان؛ فاصله‌ی دو متن ≈۱۰٪ عرض گوشی و فلش (هم‌اندازه و هم‌ضخامت عنوان) وسط آن، از والد به عنوان.
export const CRUMB_ARROW = `<svg class="crumb-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><polyline points="15 18 9 12 15 6"/></svg>`;
export function crumbHtml({ backAttrs = '', backLabel = '', aria = '', title = '', titleTag = 'h1' } = {}) {
  const sep = title ? `<span class="crumb-sep" aria-hidden="true">${CRUMB_ARROW}</span><${titleTag} class="crumb-title">${escH(title)}</${titleTag}>` : '';
  return `<div class="crumb-head"><button type="button" class="crumb-back" ${backAttrs}${aria ? ` aria-label="${escH(aria)}"` : ''}>${escH(backLabel)}</button>${sep}</div>`;
}
export const STUDY_COLOR = 'var(--accent)';
export const termRingQuarters = (done, bests) => [{ color: STUDY_COLOR, filled: !!done }, ...['gate1', 'gate2', 'gate3'].map(g => ({ color: gateColor(bests?.[g]?.best), filled: bests?.[g]?.best !== null && bests?.[g]?.best !== undefined }))];
export { GATE_NEUTRAL };

// دکمه‌های تاس/کتابِ کنار دایره‌های جلسه (مشترک اصطلاحات و چکیده‌ها). attr(key) ویژگیِ data هر دکمه را می‌دهد تا هر بخش شنونده‌ی خودش را داشته باشد.
export function sessionActionsHtml(current, ic, attr) {
  const b = (key, icon, title) => `<button type="button" class="btn sm ${current === key ? 'primary' : ''}" ${attr(key)} aria-pressed="${current === key}" aria-label="${title}" title="${title}">${ic(icon, 14)}</button>`;
  return `<div class="session-actions">${b('random', 'dice', 'تصادفی ۱۰تایی')}${b('all', 'bookOpen', 'همه‌ی موارد مبحث')}</div>`;
}
