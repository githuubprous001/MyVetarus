// ============================================================
// features/all-courses.js — صفحه‌ی «همه‌ی درس‌ها» (کارت‌های دونات با سه نمای ۳ثانیه‌ای)؛ استخراج‌شده از app.js در V6.5.4.33 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// بدنه (۴۱ خط: `renderAllCourses`) عیناً همان متن بلوک `ALL COURSES` در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند و خط `createAllCourses(...)` جای بدنه نشست).
// وابستگی‌ها: ۶ مورد مستقیم import (`core/progress.js`، `core/liquid.js`) + ۴ مورد با createAllCourses(ctx): `esc` (ثابت)،
//   `getStudyState` (ثابت)، `shownCourses` (ثابت)، `getModels` (اعلان تابع، hoisted)؛ همه پیش از فراخوانی تعریف شده‌اند؛ بازتخصیص ندارند.
// خروجی: { renderAllCourses } ← فقط RENDER DISPATCHER (`case 'all-courses'`؛ داخل تابع، زمان اجرا، نه eager).
// state/listener: `let` سطح‌بالا و listener ندارد ✅.
// ⚠️ تست: `tests/v64.mjs` (V6.4.7.9 بند ۱۳) متن `read('../app.js')` را از ابتدای تابعِ همین صفحه تا اولین بنر «PROGRESS» بعد از آن برش می‌زند.
//   چون متن ماژول در انتهای `readApp()` می‌آید و بعد از تابع بنر PROGRESS نیست، پایان برش -۱ می‌شود و تا انتهای متن (فقط همین تابع) ادامه می‌یابد؛
//   تست بدون تغییر هنوز همان رشته‌ها را در همان تابع می‌سنجد. ⚠️ در این کامنت عمداً عین رشته‌های لنگر تست نیامده (تکرارشان اینجا برش را زودتر می‌بُرد).
// ============================================================

import { courseProgress, courseKindProgress } from '../core/progress.js';
import { donut, tickIcon, DONUT_SIZE, DONUT_STROKE } from '../core/liquid.js';

export function createAllCourses(ctx) {
  const { esc, getModels, getStudyState, shownCourses } = ctx;
async function renderAllCourses() {
  const [models, state] = await Promise.all([getModels(), getStudyState()]);
  const cards = shownCourses().map(c => {
    const m = models.find(x => x.courseId === c.id);
    const cp = m ? courseProgress(m, state) : { p: 0, topicsDone: 0, topicsTotal: 0, sessionsDone: 0 };
    const kp = m ? courseKindProgress(m, state) : { term: { done: 0, total: 0, p: 0, topicsDone: 0 }, fact: { done: 0, total: 0, p: 0, topicsDone: 0 } };
    const pctOf = x => Math.round(x * 100);
    const digCls = n => (n >= 100 ? 'cc-d3' : n >= 10 ? 'cc-d2' : '');   // عدد چندرقمی: متن کمی کوچک‌تر تا در یک خط بماند
    // V6.4.7.9: سه فاز ۳ثانیه‌ای روی هم (CSS انیمیشن ۹ثانیه‌ای): ۱) اصطلاحات ۲) چکیده‌ها (رنگ نئونیِ درصد) ۳) کلی — همان نمای قبلیِ کارت،
    // ولی بخش رنگی دونات دو «بیضی خمیده» است: سهم اصطلاحات و سهم چکیده‌ها (چکیده‌ها با رنگ نئونیِ درصد، بدون خط سفید/سیاه)
    const kindPhase = (cls, label, k, neon) => `
          <div class="cc-top cc-phase ${cls}">
            ${donut({ p: k.p, size: DONUT_SIZE, stroke: DONUT_STROKE, neon })}
            <ul class="cc-stats cc-stats-kind">
              <li class="cc-kind"><span class="cc-badge">${label}</span></li>
              <li class="${digCls(k.topicsDone)}">${tickIcon(k.p, 15)}<span>${k.topicsDone} مبحث</span></li>
              <li class="${digCls(k.done)}">${tickIcon(k.p, 15)}<span>${k.done} جلسه</span></li>
            </ul>
          </div>`;
    const all = kp.term.itemTotal + kp.fact.itemTotal;   // V6.4.7.12: سهم هر بخش بر پایه‌ی تک‌تک موردها
    const parts = all ? [{ p: kp.term.itemDone / all, neon: false }, { p: kp.fact.itemDone / all, neon: true }] : [];
    return `
      <div class="course-card v64" data-course="${c.id}" role="button" tabindex="0" aria-label="${esc(c.name)}: ${pctOf(cp.p)} درصد پیشرفت کلی؛ اصطلاحات ${pctOf(kp.term.p)} درصد، چکیده‌ها ${pctOf(kp.fact.p)} درصد">
        <div class="cc-phases" aria-hidden="true">${kindPhase('cc-ph-term', 'اصطلاحات', kp.term, false)}${kindPhase('cc-ph-fact', 'چکیده‌ها', kp.fact, true)}
          <div class="cc-top cc-phase cc-ph-all">
            ${donut({ p: cp.p, size: DONUT_SIZE, stroke: DONUT_STROKE, parts })}
            <ul class="cc-stats">
              <li>${tickIcon(cp.p, 15)}<span>${cp.topicsDone} مبحث</span></li>
              <li>${tickIcon(cp.p, 15)}<span>${cp.sessionsDone} جلسه</span></li>
            </ul>
          </div>
        </div>
        <div class="course-card-name">${esc(c.name)}</div>
      </div>`;
  });
  return `
    <div class="container">
      <div class="courses-grid">${cards.join('')}</div>
    </div>
  `;
}
  return { renderAllCourses };
}
