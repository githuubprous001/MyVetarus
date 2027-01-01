// ============================================================
// ui/quiz-result.js — صفحه‌ی «نتیجه‌ی آزمون» با سه تب (تسک ۱۲)؛ فقط HTML و جابه‌جایی تب، بدون دیتابیس
// فهرست بخش‌ها: ۱) محاسبه  ۲) خلاصه  ۳) پیشرفت  ۴) قاب و تب‌ها
// ============================================================
import { fa, pctFa } from '../core/fa-digits.js';
import { icon } from './svg-icons.js';

// ---------- ۱) محاسبه ----------
// فقط دورهای کاملِ همان گیت و جلسه، تا همین دور (به ترتیب زمان)
export const comparableRounds = (rows, s) => rows
  .filter(r => r.mode === s.mode && r.sessionNum === s.sessionNum && r.completed && !r.draft && r.endTime <= s.endTime)
  .sort((a, b) => a.endTime - b.endTime);
const secFa = ms => `${fa((ms / 1000).toFixed(1))} ثانیه`;

// ---------- ۲) خلاصه ----------
function deltaHtml(session, rounds, pct) {
  if (!session.completed) return '<p class="qr-note">دور ناقص؛ در مقایسه حساب نمی‌شود</p>';
  const prev = rounds[rounds.length - 2];
  if (!prev) return '<p class="qr-note">اولین دور؛ مبنای پیشرفتت ثبت شد</p>';
  const d = pct - Math.round(prev.scorePct || 0);
  const [cls, arrow] = d > 0 ? ['up', '▲'] : d < 0 ? ['down', '▼'] : ['same', '●'];
  return `<div class="qr-delta ${cls}"><b>${arrow} ${pctFa(Math.abs(d))}</b><span>نسبت به دور قبل</span></div>`;
}
const row = (cls, ic, label, value) => `<div class="qr-row ${cls}">${icon(ic, 18)}<span>${label}</span><b>${value}</b></div>`;
function summaryHtml({ session, rounds, pct, correct, wrong, blank, total, durationMs, avgMs }) {
  const of = n => `<bdi dir="ltr">${fa(n)}/${fa(total)}</bdi>`;
  return `<div class="qr-hero">
      <div class="qr-side">${deltaHtml(session, rounds, pct)}</div>
      <div class="qr-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="qr-track" cx="60" cy="60" r="52"/><circle class="qr-arc" cx="60" cy="60" r="52" pathLength="100" style="stroke-dasharray:${pct} 100"/></svg>
        <div class="qr-score"><b>${pctFa(pct)}</b><span>نمره‌ی آزمون</span></div>
      </div>
    </div>
    <div class="qr-rows">
      ${row('good', 'checkCircle', 'درست', of(correct))}
      ${row('bad', 'x', 'غلط', of(wrong))}
      ${row('', 'minus', 'بی‌پاسخ', of(blank))}
      ${row('', 'clock', 'زمان کل', durationMs)}
      ${row('', 'target', 'میانگین هر سؤال', secFa(avgMs))}
    </div>`;
}

// ---------- ۳) پیشرفت ----------
function progressHtml({ rounds, missed, esc }) {
  if (!rounds.length) return '<p class="qr-note">بعد از اولین دور کامل، نمودار اینجا می‌آید.</p>';
  const scores = rounds.slice(-12).map(r => Math.round(r.scorePct || 0));
  const x = i => scores.length === 1 ? 150 : 16 + i * 268 / (scores.length - 1);
  const y = v => 112 - v;
  const best = Math.max(...rounds.map(r => Math.round(r.scorePct || 0)));
  return `<svg class="qr-chart" viewBox="0 0 300 124" role="img" aria-label="نمره‌ی دورهای کامل">
      ${[0, 50, 100].map(v => `<line x1="8" x2="292" y1="${y(v)}" y2="${y(v)}"/>`).join('')}
      <polyline points="${scores.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>
      ${scores.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4"/>`).join('')}
    </svg>
    <div class="qr-rows">
      ${row('good', 'trophy', 'بهترین نمره', pctFa(best))}
      ${row('', 'refreshCw', 'دورهای کامل', fa(rounds.length))}
    </div>
    ${missed.length ? `<h3 class="qr-sub">اصطلاح‌های پرغلط</h3><div class="qr-rows">${missed.map(([en, n]) => row('bad', 'alertTriangle', `<bdi dir="ltr">${esc(en)}</bdi>`, `${fa(n)} بار`)).join('')}</div>` : ''}`;
}

// ---------- ۴) قاب و تب‌ها ----------
const TABS = [['summary', 'خلاصه'], ['answers', 'پاسخ‌نامه'], ['progress', 'پیشرفت']];
export function resultHtml(data, answersHtml) {
  const panes = { summary: summaryHtml(data), answers: answersHtml, progress: progressHtml(data) };
  return `<div class="qr">
    <h2 class="qr-title">${icon('trophy', 24)} نتیجه‌ی آزمون</h2>
    <div class="qr-tabs" role="tablist">${TABS.map(([k, l], i) => `<button type="button" role="tab" id="qrTab-${k}" aria-controls="qrPane-${k}" aria-selected="${!i}" data-qr-tab="${k}">${l}</button>`).join('')}</div>
    ${TABS.map(([k], i) => `<section class="qr-pane" role="tabpanel" id="qrPane-${k}" aria-labelledby="qrTab-${k}"${i ? ' hidden' : ''}>${panes[k]}</section>`).join('')}
  </div>`;
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', e => {
    const tab = e.target.closest?.('[data-qr-tab]'); if (!tab) return;
    const box = tab.closest('.qr');
    box.querySelectorAll('[data-qr-tab]').forEach(b => b.setAttribute('aria-selected', String(b === tab)));
    box.querySelectorAll('.qr-pane').forEach(p => { p.hidden = p.id !== `qrPane-${tab.dataset.qrTab}`; });
  });
}
