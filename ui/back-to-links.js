// ui/back-to-links.js — V6.5.4.21 (بند ۷): دکمه‌ی شناورِ «بازگشت به پیوندها»
// وقتی از پنجره‌ی پیوندها (چکیده/اصطلاح مرتبط) روی «مشاهده کامل چکیده / اصطلاح» می‌زنیم و پنجره‌ی کامل باز می‌شود، یک مستطیلِ کاملاً گرد
// سمت راستِ صفحه (۲۵٪ ارتفاع از پایین) با انیمیشن تمیز می‌آید: راست = آیکون داخل دایره، چپ = متن «بازگشت به پیوندها».
// ۳ ثانیه (بعد از پایان انیمیشن ورود) متن باز می‌ماند؛ بعد مثل کشو جمع می‌شود و فقط دایره‌ی آیکون می‌ماند. کلیک ← onBack(snapshot).
// دکمه فقط تا وقتی هست که پنجره‌ی مقصد (match) باز باشد؛ با بسته‌شدن آن (کلیک بیرون، Esc، Back) خودش محو می‌شود.
// وضعیت (data-state): enter ← open (متن باز) ← closed (فقط دایره) ← exit.
export const LABEL = 'بازگشت به پیوندها';
export const HOLD_MS = 3000;        // مدت باز ماندنِ متن (بعد از پایان انیمیشن ورود)
export const ENTER_DELAY_MS = 260;  // بعد از بالا آمدن پنجره، تا اول خودِ پنجره دیده شود
const ENTER_MS = 640, COLLAPSE_MS = 700, EXIT_MS = 320, GIVE_UP_MS = 6000, GONE_GRACE_MS = 350;
// آیکونِ ارسالی کاربر (icons8 back، ۳۲×۳۲) — با currentColor رنگ می‌گیرد
const ICON_PATH = 'M 20.500,29.920 C 19.667,29.743 17.928,29.387 16.500,28.650 C 15.072,27.913 13.320,26.692 11.930,25.500 C 10.540,24.308 9.120,22.833 8.160,21.500 C 7.200,20.167 6.523,18.333 6.170,17.500 C 5.817,16.667 6.040,17.000 6.040,16.500 C 6.040,16.000 6.008,15.167 6.170,14.500 C 6.332,13.833 6.680,13.167 7.010,12.500 C 7.340,11.833 7.568,11.272 8.150,10.500 C 8.732,9.728 9.575,8.757 10.500,7.870 C 11.425,6.983 12.700,5.937 13.700,5.180 C 14.700,4.423 15.533,3.832 16.500,3.330 C 17.467,2.828 18.833,2.378 19.500,2.170 C 20.167,1.962 20.167,2.058 20.500,2.080 C 20.833,2.102 21.062,2.063 21.500,2.300 C 21.938,2.537 22.608,2.967 23.130,3.500 C 23.652,4.033 24.330,5.000 24.630,5.500 C 24.930,6.000 24.885,6.167 24.930,6.500 C 24.975,6.833 25.248,6.667 24.900,7.500 C 24.552,8.333 23.823,10.083 22.840,11.500 C 21.857,12.917 19.944,14.640 19.000,16.000 C 19.944,17.360 22.497,19.833 22.840,20.500 C 23.823,21.917 24.552,23.667 24.900,24.500 C 25.248,25.333 25.077,25.000 24.930,25.500 C 24.783,26.000 24.425,26.912 24.020,27.500 C 23.615,28.088 22.920,28.662 22.500,29.030 C 22.080,29.398 21.833,29.562 21.500,29.710 C 21.167,29.858 21.333,30.097 20.500,29.920 Z';
export const ICON_SVG = `<svg class="blf-ico" viewBox="0 0 32 32" width="22" height="22" focusable="false" aria-hidden="true"><path d="${ICON_PATH}" fill="currentColor"/></svg>`;

export function createBackToLinks({ doc = document, win = window, holdMs = HOLD_MS, enterDelayMs = ENTER_DELAY_MS } = {}) {
  let cfg = null, fab = null, obs = null, goneT = null, giveUpT = null;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const reduced = () => { try { return !!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const target = () => (cfg ? doc.querySelector(cfg.match) : null);

  function clearTimers() { timers.forEach(clearTimeout); timers.clear(); clearTimeout(goneT); clearTimeout(giveUpT); goneT = giveUpT = null; }
  function stopWatching() { obs?.disconnect(); obs = null; }

  // دکمه با انیمیشن خروج برداشته می‌شود (instant=true: بی‌درنگ)
  function hide(instant = false) {
    const el = fab; fab = null; clearTimers();
    if (!el) return;
    if (instant || reduced()) { el.remove(); return; }
    el.dataset.state = 'exit'; el.disabled = true;
    setTimeout(() => el.remove(), EXIT_MS + 40);
  }
  function dismiss(instant = false) { stopWatching(); cfg = null; hide(instant); }

  function show() {
    if (fab || !cfg) return;
    const el = doc.createElement('button');
    el.type = 'button'; el.className = 'back-links-fab'; el.dir = 'rtl'; el.dataset.state = 'enter';
    el.setAttribute('aria-label', LABEL); el.title = LABEL;
    el.innerHTML = `<span class="blf-orb" aria-hidden="true">${ICON_SVG}</span><span class="blf-label" aria-hidden="true"><span class="blf-label-in">${LABEL}</span></span>`;
    el.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      const c = cfg; if (!c || el !== fab) return;
      dismiss();                                 // اول دکمه محو می‌شود
      try { c.onBack?.(c.snapshot); } catch (err) { console.error(err); }
    });
    doc.body.appendChild(el); fab = el;
    // عرض طبیعیِ متن برای انیمیشنِ کشو (width عددی روان‌تر و سازگارتر از auto است)
    const inner = el.querySelector('.blf-label-in');
    el.style.setProperty('--blf-w', Math.ceil(inner.scrollWidth + 2) + 'px');
    const open = () => {
      if (el !== fab) return;
      el.dataset.state = 'open';
      later(() => { if (el === fab) el.dataset.state = 'closed'; }, holdMs);   // ۳ ثانیه، بعد کشو بسته می‌شود
    };
    if (reduced()) open();
    else later(open, ENTER_MS);
  }

  function check() {
    if (!cfg) return;
    if (target()) {
      clearTimeout(goneT); goneT = null; clearTimeout(giveUpT); giveUpT = null;
      if (!fab && !cfg.shown) { cfg.shown = true; later(() => { if (cfg && target() && !fab) show(); }, enterDelayMs); }
    } else if (cfg.shown && !goneT) {
      goneT = setTimeout(() => { goneT = null; if (cfg && !target()) dismiss(); }, GONE_GRACE_MS);   // پنجره‌ی مقصد بسته شد
    }
  }

  // match: انتخابگر پنجره‌ی مقصد (مثل '.sheet-overlay[data-sheet="full"][data-fid="X"]')؛ snapshot و onBack هر چه صدا زننده بخواهد
  function arm({ match, snapshot = null, onBack = null }) {
    dismiss(true);
    cfg = { match, snapshot, onBack, shown: false };
    obs = new win.MutationObserver(check); obs.observe(doc.body, { childList: true });
    giveUpT = setTimeout(() => { giveUpT = null; if (cfg && !cfg.shown) dismiss(true); }, GIVE_UP_MS);   // پنجره‌ی مقصد هیچ‌وقت باز نشد
    check();
  }

  return { arm, dismiss, isShown: () => !!fab };
}
