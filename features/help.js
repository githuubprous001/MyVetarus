// ============================================================
// features/help.js — پنجره‌ی راهنما (دکمه‌ی «؟»)؛ استخراج‌شده از app.js در V6.5.4.25 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) توضیح تاریخچه‌ی V6.4.6 (دو خط کامنت، همراه کد جابه‌جا شد)
//   ۲) HELP_SECTIONS: متن ثابت هشت بخش راهنما (آیکون، عنوان، توضیح؛ فقط داخلی)
//   ۳) showHelpModal: ساخت پنجره (modal/focus-trap)، Esc و کلیک روی پس‌زمینه/«متوجه شدم»/حریم خصوصی می‌بندد
//
// نکته‌ی جابه‌جایی: بدنه (از کامنت V6.4.6 تا پایان `showHelpModal`) عیناً همان ۳۰ خط بخش HELP در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: ۵ مورد از app.js با createHelp(ctx) (الگوی features/onboarding.js)؛ هیچ‌کدام بازتخصیص ندارند.
// خروجی به بیرون: فقط { showHelpModal } (فراخوان: bindEvents در EVENTS روی #helpBtn).
// ============================================================

export function createHelp(ctx) {
  const { $, closeModal, esc, ic, openModalWithFocus } = ctx;
// V6.4.6: دکمه‌ی «؟» بالای صفحه همیشه showHelpModal را صدا می‌زد ولی تابع وجود نداشت (ReferenceError). همان قالب modal/focus-trap/Esc
// که onboarding استفاده می‌کند؛ Esc و کلیک روی پس‌زمینه می‌بندد. فقط متن ثابت است (بدون داده‌ی کاربر → بدون ریسک XSS).
const HELP_SECTIONS = [
  ['bookOpen', 'شروع', 'از «خانه» یا «درس‌ها» یک درس را باز کن. هر درس دو بخش دارد: «اصطلاحات» (انگلیسی ↔ فارسی) و «چکیده‌ها» (نکته‌های کلیدی).'],
  ['layers', 'مطالعه‌ی کارتی', 'هر جلسه ۱۰ کارت دارد. کارت را با ضربه یا کلید Space برگردان؛ → قبلی، ← بعدی. کلید H اصطلاح را «سخت» علامت می‌زند. دکمه‌ی بلندگو تلفظ را می‌خواند.'],
  ['target', 'گیت‌ها و آزمون', 'بعد از دیدن همه‌ی کارت‌های یک جلسه، سه گیت و آزمون دوطرفه باز می‌شوند. درصد بهترین نتیجه‌ی هر گیت در صفحه‌ی مطالعه کنار جلسه نشان داده می‌شود.'],
  ['list', 'چکیده‌ها و مرور', 'بعد از دیدن پاسخ، خودت را نمره بده: ۱ فراموشی، ۲ سخت، ۳ خوب، ۴ آسان. چکیده‌هایی که سخت‌تر بودند زودتر دوباره می‌آیند.'],
  ['search', 'جستجو', 'در «خانه» نوار جستجو هست؛ در کامپیوتر با Ctrl+K هم می‌توانی در همه‌ی اصطلاح‌ها و چکیده‌ها بگردی. جستجو آفلاین هم کار می‌کند.'],
  ['sparkles', 'دستیار هوشمند', 'دکمه‌ی ✦ پایین صفحه دستیار را باز می‌کند. برای استفاده «توکن وِت» یا کلید شخصی لازم است؛ بدون آن، جستجوی محلی کار می‌کند.'],
  ['sun', 'ظاهر برنامه', 'تغییر حالت روشن/تاریک از بالای منو (☰) است. «حالت تمرکز» هم از پایین منو.'],
  ['download', 'پشتیبان‌گیری', 'پیشرفتت فقط روی همین دستگاه ذخیره می‌شود. از «تنظیمات» گاهی پشتیبان بگیر.'],
];
function showHelpModal() {
  const overlay = $('#modalOverlay');
  if (!overlay) return;
  overlay.innerHTML = `<div class="modal help-modal" role="dialog" aria-modal="true" aria-labelledby="helpTitle">
    <div class="modal-title" id="helpTitle">راهنمای وِت</div>
    <div class="modal-sub">خلاصه‌ی کار با برنامه</div>
    <div class="help-list">${HELP_SECTIONS.map(([icn, title, desc]) => `
      <section class="help-item">
        <span class="help-ic" aria-hidden="true">${ic(icn, 20)}</span>
        <div><h3 class="help-title">${esc(title)}</h3><p class="help-desc">${esc(desc)}</p></div>
      </section>`).join('')}
    </div>
    <p class="help-note">محتوا آموزشی است و مرجع تصمیم‌های بالینی یا دارویی نیست. <a href="#/privacy" id="helpPrivacy">حریم خصوصی</a></p>
    <div class="modal-actions"><button class="btn primary" id="helpClose" style="width:100%;justify-content:center">متوجه شدم</button></div>
  </div>`;
  overlay.onclick = (e) => { if (e.target === overlay || e.target.closest('#helpClose') || e.target.closest('#helpPrivacy')) closeModal(); };
  openModalWithFocus(overlay, () => $('#helpClose'));
}
  return { showHelpModal };
}
