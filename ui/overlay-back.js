// ui/overlay-back.js — V6.5.4.5 (بند ۱۲): کلید Back گوشی (یا مرورگر) پنجره‌ی بازِ کارت را می‌بندد، نه صفحه‌ی زیرِ آن را.
// هر وقت یک «.sheet-overlay» (پنجره‌ی چکیده، اصطلاح، مسیر، گزارش) باز شود، یک ورودیِ هم‌نشانی به تاریخچه اضافه می‌شود؛
// Back آن ورودی را برمی‌دارد و پنجره بسته می‌شود (نشانیِ صفحه عوض نمی‌شود، پس مسیریاب چیزی نمی‌بیند و لیست سر جایش می‌ماند).
// اگر پنجره با روش دیگری بسته شود (کلیک بیرون، Esc، دکمه)، همان ورودیِ اضافه به‌صورت خودکار برداشته می‌شود تا Back بعدی دو بار لازم نشود.
// V6.5.4.67: همین رفتار برای منوی کشویی، راهنما و دیگر مودال‌ها و پنل چت (فهرست: LAYER_SELECTORS).
export const OVERLAY_SELECTOR = '.sheet-overlay';
// V6.5.4.67: پنجره‌ی مودال (راهنما، تأیید دستیار، خوش‌آمد)، پنل چت و منوی کشویی. هر کدام یک ورودیِ تاریخچه‌ی خودش را دارد.
export const LAYER_SELECTORS = ['#modalOverlay.show', '#chatPanel.open', '.drawer.open'];

export function initOverlayBack({ doc = document, win = window } = {}) {
  let owned = 0, pushHash = '', pushLen = 0, skip = 0, timer = 0;   // owned: تعداد ورودی‌هایی که برای پنجره‌های باز افزوده‌ایم
  const top = () => doc.querySelector(OVERLAY_SELECTOR);
  const depth = () => (top() ? 1 : 0) + LAYER_SELECTORS.filter(s => doc.querySelector(s)).length;   // همه‌ی پنجره‌های کارت یک لایه‌اند
  const samePage = () => win.location.hash === pushHash && win.history.length === pushLen;
  // روی body (نه document) تا پنجره‌ای که Esc را گرفت، جلوی بسته‌شدنِ لایه‌ی زیرش را بگیرد
  const esc = () => doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));   // همان راه بستنِ هر پنجره (Esc)

  function closeSheets() {
    for (let i = 0; i < 8; i++) {
      const ov = top(); if (!ov) return;
      esc();
      if (top() === ov) ov.click();                                   // کلیک روی پس‌زمینه
      if (top() === ov) ov.remove();                                  // آخرین چاره
    }
  }
  // فقط بالاترین لایه: کارت‌ها، وگرنه Esc (app.js به ترتیب مودال ← چت ← منو می‌بندد)
  const closeTop = () => (top() ? closeSheets() : esc());

  function push() {
    try {
      // ورودیِ زیرین نشانه‌گذاری می‌شود تا «برگشت» از «رفتن به صفحه‌ی تازه» جدا شود
      if (!owned) win.history.replaceState({ ...(win.history.state || {}), vetBase: 1 }, '', win.location.href);
      win.history.pushState({ vetOverlay: owned + 1 }, '', win.location.href);
      owned++; pushHash = win.location.hash; pushLen = win.history.length; return true;
    } catch { return false; /* تاریخچه در دسترس نیست */ }
  }

  function sync() {
    if (skip > 0) return;                                             // منتظر برگشتِ خودمان؛ popstate دوباره صدا می‌زند
    const n = depth();
    // V6.5.4.16 (بند ۱۳): پنجره‌ی باز مانده ولی صفحه‌ی زیرش عوض شد (مثلاً «مشاهده کامل» ← لیست در پس‌زمینه): ورودی‌ها برای نشانی تازه دوباره اضافه می‌شوند
    if (n && owned && win.location.hash !== pushHash && win.history.length !== pushLen) owned = 0;
    while (owned < n) if (!push()) return;
    // برداشتن ورودیِ اضافه کمی عقب می‌افتد تا لینکی که همزمان صفحه را عوض می‌کند (یا پنجره‌ی بعدی) برسد
    if (owned > n && !timer) timer = win.setTimeout(release, 0);
  }

  function release() {
    timer = 0;
    if (skip > 0) return;
    const n = depth(), extra = owned - n;
    if (extra > 0) {
      // پنجره با روشِ دیگری بسته شد: ورودیِ اضافه را برمی‌داریم، مگر این‌که همزمان به صفحه‌ی دیگری رفته باشیم (آن‌وقت نباید عقب برگردیم)
      const back = samePage(); owned = n;
      if (back) { skip++; try { win.history.go(-extra); } catch { skip--; } return; }
    }
    sync();
  }

  win.addEventListener('popstate', () => {
    if (skip > 0) { skip--; sync(); return; }
    const st = win.history.state, level = st?.vetOverlay || 0;
    if (owned) {
      if (level || st?.vetBase || samePage()) {                       // کاربر Back زد و پنجره باز بود ← فقط پنجره‌ی رویی بسته می‌شود
        owned = Math.min(owned, level);
        for (let i = 0; i < 4 && depth() > level; i++) closeTop();
      } else { owned = 0; closeSheets(); }                            // رفتن به صفحه‌ی دیگر: پنجره‌ی کارت بسته می‌شود؛ منو و چت دست نمی‌خورند
      sync(); return;
    }
    if (level && !depth()) { try { win.history.back(); } catch { /* */ } }   // ورودیِ اضافیِ باقی‌مانده را رد کن
  });
  if (win.history.state?.vetOverlay) { try { win.history.back(); } catch { /* */ } }   // بازنشانیِ صفحه روی ورودیِ اضافه
  const mo = new win.MutationObserver(sync); mo.observe(doc.body, { childList: true });
  for (const id of ['modalOverlay', 'chatPanel']) { const el = doc.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] }); }
  const app = doc.getElementById('app');                              // منوی کشویی داخل #app است و با هر رندر دوباره ساخته می‌شود
  if (app) mo.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  sync();
  return () => mo.disconnect();
}
