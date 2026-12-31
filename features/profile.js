// ============================================================
// features/profile.js — صفحه‌ی «پروفایل کاربر» (V6.5.4.80، مورد ۳۹)
// فهرست بخش‌ها:
//   ۱) رندر: ویرایش نام نمایشی + پیوند به هدف‌گذاری، پیشرفت و تنظیمات
//   ۲) ذخیره‌ی نام (فقط displayName عوض می‌شود؛ بقیه‌ی پروفایل دست نمی‌خورد)
// وابستگی‌ها با createProfile(ctx). خروجی: { renderProfile }. ظاهر: styles/features/profile.css
// ============================================================
import { DEFAULT_PROFILE } from '../ui/home.js';

const LINKS = [
  ['goals', 'target', 'هدف‌گذاری', 'هدف روزانه‌ی مطالعه'],
  ['progress', 'layers', 'پیشرفت من', 'آمار و تقویم مطالعه'],
  ['settings', 'download', 'تنظیمات و پشتیبان', 'دستیار و نگه‌داری داده'],
];

export function createProfile(ctx) {
  const { aiSet, esc, getProfile, ic, toast } = ctx;

  // ───── ۱) رندر ─────
  async function renderProfile() {
    const p = await getProfile();
    return `<div class="container profile-page"><h1 class="page-title">پروفایل کاربر</h1>
      <section class="profile-body" aria-label="پروفایل کاربر">
        <form class="pf-card" data-pf-form>
          <label class="pf-label" for="pfName">نام نمایشی</label>
          <div class="pf-row">
            <input class="pf-input" id="pfName" type="text" maxlength="30" autocomplete="nickname" value="${esc(p.displayName)}">
            <button class="btn btn-primary pf-save" type="submit">ذخیره</button>
          </div>
          <small class="pf-hint">این نام بالای صفحه‌ی خانه دیده می‌شود و فقط روی همین دستگاه می‌ماند.</small>
        </form>
        <nav class="pf-links" aria-label="پیوندهای پروفایل">${LINKS.map(([view, icon, title, sub]) => `<a class="pf-card pf-link" href="#${view}">${ic(icon, 22)}<span><b>${title}</b><small>${sub}</small></span></a>`).join('')}</nav>
      </section></div>`;
  }

  // ───── ۲) ذخیره‌ی نام ─────
  if (typeof document !== 'undefined') document.addEventListener('submit', async e => {
    const form = e.target.closest?.('[data-pf-form]');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('#pfName');
    const displayName = input.value.trim().slice(0, 30) || DEFAULT_PROFILE.displayName;
    try {
      await aiSet('profile', JSON.stringify({ ...(await getProfile()), displayName }));
      input.value = displayName;
      toast('نام ذخیره شد', 'success');
    } catch (err) {
      console.error('profile save failed', err);
      toast('نام ذخیره نشد', 'error');
    }
  });

  return { renderProfile };
}
