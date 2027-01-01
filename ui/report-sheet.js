// ============================================================
// ui/report-sheet.js — پنجره‌ی «گزارش مشکل»: پیام آماده برای پشتیبانی تلگرام (@MyVetarus)
// مشترک بین چکیده‌ها و اصطلاح‌ها (تسک ۶). برنامه خودش چیزی نمی‌فرستد؛ کاربر پیام را در تلگرام ارسال می‌کند.
// فهرست بخش‌ها: ۱) متن پیام و نشانی  ۲) پنجره
// ============================================================
import { COURSES } from '../data/courses.js';
import { icon } from './svg-icons.js';
import { createFocusTrap } from './a11y.js';

// ---------- ۱) متن پیام و نشانی ----------
export const SUPPORT_ID = 'MyVetarus';
const PART = { term: 'اصطلاحات', fact: 'چکیده‌ها' };
const courseName = subId => COURSES.flatMap(c => c.subs).find(s => s.id === subId)?.name || subId;
export const reportText = ({ subId, kind, code, note = '' }) =>
  `سلام خسته نباشید\nدرس ${courseName(subId)}، بخش ${PART[kind]}\nکد: ${code}\n\nمشکل: ${note.trim()}`;
export const reportUrl = info => `https://t.me/${SUPPORT_ID}?text=${encodeURIComponent(reportText(info))}`;

// ---------- ۲) پنجره ----------
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function openReport({ subId, kind, code }) {
  if (document.querySelector('[data-sheet="report"]')) return;
  const prev = document.activeElement;
  const info = { subId, kind, code };
  const ov = document.createElement('div'); ov.className = 'sheet-overlay'; ov.dataset.sheet = 'report';
  ov.innerHTML = `<div class="sheet report-sheet" role="dialog" aria-modal="true" aria-label="گزارش مشکل ${esc(code)}">
    <h3 class="sheet-title fact-report-title">${icon('reportIssue', 22)} گزارش مشکل</h3>
    <div class="report-msg">
      <span>سلام خسته نباشید</span>
      <span>درس ${esc(courseName(subId))}، بخش ${PART[kind]}</span>
      <span>کد: <bdi dir="ltr" class="report-code">${esc(code)}</bdi></span>
    </div>
    <label class="modal-label" for="rpNote">مشکل این بخش را توضیح بده</label>
    <textarea id="rpNote" class="modal-input" rows="4" maxlength="500" placeholder="مثلاً: معنی فارسی اشتباه است…"></textarea>
    <a class="report-send" href="${reportUrl(info)}" target="_blank" rel="noopener">${icon('send', 20)} ارسال در تلگرام <bdi dir="ltr">@${SUPPORT_ID}</bdi></a>
    <p class="report-hint" role="status">پیام در تلگرام آماده می‌شود؛ ارسال نهایی با خودت است.</p>
    <div class="sheet-actions"><button type="button" class="btn" data-rp-cancel>بستن</button></div></div>`;
  const note = () => ov.querySelector('#rpNote').value;
  const link = ov.querySelector('.report-send');
  const hint = ov.querySelector('.report-hint');
  let release = null;
  // روی window و در فاز capture: پیش از میانبرهای فلش‌کارت و Esc پنجره‌ی زیرین اجرا می‌شود
  const onKey = e => {
    if (!ov.isConnected) return window.removeEventListener('keydown', onKey, true);
    if (e.key === 'Tab') return;
    e.stopPropagation();
    if (e.key === 'Escape') close();
  };
  const close = () => { window.removeEventListener('keydown', onKey, true); release?.(); ov.remove(); prev?.focus?.(); };
  ov.addEventListener('input', () => { link.href = reportUrl({ ...info, note: note() }); });
  ov.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target === ov || e.target.closest('[data-rp-cancel]')) return close();
    if (!e.target.closest('.report-send')) return;
    const offline = !navigator.onLine;
    navigator.clipboard?.writeText(reportText({ ...info, note: note() })).then(() => {
      hint.textContent = offline ? '✔ متن کپی شد. آفلاین هستی؛ بعد از اتصال در تلگرام بفرست.' : '✔ متن کپی هم شد؛ اگر در تلگرام نیامد، همان‌جا Paste کن.';
    }).catch(() => {});
  });
  window.addEventListener('keydown', onKey, true);
  document.body.appendChild(ov);
  release = createFocusTrap(ov.querySelector('.sheet'), { initialFocus: () => ov.querySelector('.sheet') });
}
