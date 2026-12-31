// ============================================================
// features/onboarding.js — پنجره‌ی خوش‌آمدگویی (Onboarding)؛ استخراج‌شده از app.js در V6.5.4.24 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) بررسی نمایش: checkOnboarding (کلید `onboarded` در VetAIDB.settings؛ اگر دیده نشده بود، پنجره را باز می‌کند)
//   ۲) پنجره‌ی خوش‌آمد: showOnboarding (مراحل شروع، نکته‌ی نصب iOS، پشتیبان، هدف روزانه، پیوند حریم خصوصی؛ دو listener روی دکمه/پیوندی که خودش می‌سازد)
//
// نکته‌ی جابه‌جایی: بدنه (از `async function checkOnboarding` تا پایان `showOnboarding`) عیناً همان ۶۵ خط بخش ONBOARDING در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: هر ۷ مورد از app.js با createOnboarding(ctx) (الگوی ui/home.js و features/command-palette.js)؛ هیچ‌کدام بازتخصیص ندارند.
// خروجی به بیرون: فقط { checkOnboarding } (فراخوان: init() با تأخیر ۴۰۰ms)؛ showOnboarding فقط داخلی است.
// ============================================================

export function createOnboarding(ctx) {
  const { $, ic, aiGet, aiSet, isIosNotInstalled, openModalWithFocus, closeModal } = ctx;
async function checkOnboarding() {
  const seen = await aiGet('onboarded');
  if (seen === 'true') return false;
  showOnboarding();
  return true;
}

function showOnboarding() {
  const overlay = $('#modalOverlay');
  overlay.innerHTML = `<div class="modal onboarding-modal">
    <div class="onboarding-icon">${ic('sparkles', 40)}</div>
    <div class="modal-title">به وِت خوش آمدی</div>
    <div class="modal-sub">سه قدم تا شروع یادگیری</div>
    <div class="onboarding-list">
      <div class="onboarding-step">
        <div class="onboarding-step-num">۱</div>
        <div>
          <div class="onboarding-step-title">درس را انتخاب کن</div>
          <div class="onboarding-step-desc">از صفحه اصلی یک درس باز کن</div>
        </div>
      </div>
      <div class="onboarding-step">
        <div class="onboarding-step-num">۲</div>
        <div>
          <div class="onboarding-step-title">کارت‌ها را مرور کن</div>
          <div class="onboarding-step-desc">هر جلسه ۱۰ کارت — با دیدن کامل، جلسه باز می‌شود</div>
        </div>
      </div>
      <div class="onboarding-step">
        <div class="onboarding-step-num">۳</div>
        <div>
          <div class="onboarding-step-title">گیت‌ها را بگذران</div>
          <div class="onboarding-step-desc">۳ گیت + آزمون دوطرفه برای تثبیت هر اصطلاح</div>
        </div>
      </div>
    </div>
    ${isIosNotInstalled() ? `<div class="onboarding-step" id="iosInstallHint">
        <div class="onboarding-step-num">📲</div>
        <div><div class="onboarding-step-title">اپ را نصب کن (مهم در iOS)</div>
        <div class="onboarding-step-desc">در Safari دکمه‌ی اشتراک‌گذاری ⬆️ را بزن و «Add to Home Screen» را انتخاب کن؛ بدون نصب، iOS ممکن است داده‌ی سایت را پاک کند.</div></div></div>` : ''}
    <div class="onboarding-step">
      <div class="onboarding-step-num">💾</div>
      <div><div class="onboarding-step-title">پشتیبان بگیر</div>
      <div class="onboarding-step-desc">پیشرفتت فقط روی همین دستگاه ذخیره می‌شود. از «تنظیمات» گاهی پشتیبان بگیر.</div></div></div>
    <div class="onboarding-step">
      <div class="onboarding-step-num">⚕️</div>
      <div><div class="onboarding-step-title">محتوا آموزشی است</div>
      <div class="onboarding-step-desc">مرجع تصمیم‌های بالینی یا دارویی نیست.</div></div></div>
    <div class="onboarding-step">
      <div class="onboarding-step-num">🎯</div>
      <div style="flex:1"><div class="onboarding-step-title"><label for="onboardingGoal">هدف روزانه</label></div>
      <select class="modal-select" id="onboardingGoal">${[5, 10, 15, 20, 30].map(n => `<option value="${n}" ${n === 10 ? 'selected' : ''}>${n} کارت در روز</option>`).join('')}</select>
      <div class="onboarding-step-desc"><a href="#/privacy" id="onboardingPrivacy">حریم خصوصی و سلب مسئولیت</a></div></div></div>
    <div class="modal-actions">
      <button class="btn primary lg" id="onboardingStart" style="width:100%;justify-content:center">شروع کن</button>
    </div>
  </div>`;
  openModalWithFocus(overlay);
  $('#onboardingPrivacy')?.addEventListener('click', async () => { await aiSet('onboarded', 'true'); closeModal(); });
  $('#onboardingStart')?.addEventListener('click', async () => {
    await aiSet('daily_goal', $('#onboardingGoal')?.value || '10');
    await aiSet('onboarded', 'true');
    closeModal();
  });
}
  return { checkOnboarding };
}
