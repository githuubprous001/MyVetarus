// ============================================================
// features/session-bar.js — نوار جلسه‌ها (دایره‌های جلسه + تاس/کتاب + چیپ گیت‌ها)؛ استخراج‌شده از app.js در V6.5.4.41 (فاز ۳، گام ۱، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها: ۱) import مستقیم · ۲) وابستگی‌ها (`ctx`) · ۳) بدنه‌ی منتقل‌شده (رندر، تازه‌سازی، اتصال رویدادها) · ۴) خروجی
// بدنه (84 خط، 4,474 بایت) عیناً همان متن بلوک «SESSION BAR» در app.js است؛ عمداً بدون ویرایش و بدون تورفتگی اضافه نگه داشته شده
// تا بایت‌به‌بایت قابل مقایسه بماند (بنر در app.js ماند و خط `createSessionBar(...)` جای بدنه نشست).
// import مستقیم: `db`، `sessKey`، `gateBests`، `gateColor`، `pctFa`، `ringSvg`، `termRingQuarters`، `navigate`.
// وابستگی‌ها از `ctx` (محلیِ app.js؛ همه پیش از فراخوانی تعریف یا hoisted‌اند و بازتخصیص ندارند): `$$`، `appState`، `currentTopicInfo`،
//   `esc`، `getSessionProgress`، `getStudyState`، `ic`.
// خروجی: { renderSessionBar, refreshSessionBar, bindSessionBarEvents }. مصرف‌کننده‌ها (فقط داخل تابع و هنگام اجرا): بخش Flashcard و بخش Events در app.js.
// state/listener: `let` سطح‌بالا ندارد ✅؛ کلیدهای `appState` فقط خوانده/نوشته می‌شوند (از جمله کلید پویای `lastNumericSession`)؛
//   listenerها (کلیک و کیبورد دایره‌ها/دکمه‌ها) هنگام اجرای bindSessionBarEvents بسته می‌شوند، نه هنگام بارگذاری.
// ============================================================

import { db } from '../core/db.js';
import { sessKey } from '../core/study-store.js';
import { gateBests } from '../core/progress.js';
import { liquidColor, GATE_NEUTRAL } from '../core/liquid.js';
import { pctFa } from '../core/fa-digits.js';
import { ringSvg, termRingQuarters } from '../ui/shared.js';
import { navigate } from '../core/router.js';

export function createSessionBar(ctx) {
  const { $$, appState, currentTopicInfo, esc, getSessionProgress, getStudyState, ic } = ctx;
async function renderSessionBar(subId) {
  const ti = currentTopicInfo();
  const sessions = ti ? ti.t.termSessions : [];
  const [sst, quiz] = await Promise.all([getStudyState(), db.sessions.where({ subId }).toArray()]);
  const GN = { gate1: 'گیت ۱', gate2: 'گیت ۲', gate3: 'گیت ۳' };
  const rows = await Promise.all(sessions.map(async (sObj, i) => {
    const done = sst.sessions.has(sessKey('term', subId, sObj.key));
    const bests = gateBests(quiz, subId, sObj.sessionNum);
    const sp = await getSessionProgress(subId, sObj.sessionNum);
    return { sObj, i, done, bests, sp };
  }));
  const circles = rows.map(({ sObj, i, done, bests, sp }) => {
    const n = sObj.sessionNum;
    const isActive = appState.sessionNum === n ? 'active' : '';
    const g = k => bests[k].best === null ? `${GN[k]} ✗` : `${GN[k]} ${pctFa(Math.round(bests[k].best))}`;
    const ariaLabel = `جلسه ${i + 1}: مطالعه ${done ? '✓' : '✗'}، ${g('gate1')}، ${g('gate2')}، ${g('gate3')}`;
    return `
      <div class="session-circle ${isActive}" data-session="${n}" role="button" tabindex="0" aria-label="${esc(ariaLabel)}" title="${esc(ariaLabel)}">
        ${ringSvg(termRingQuarters(done, bests), { size: 48, stroke: 6 })}
        <span class="session-num">${i + 1}</span>
      </div>`;
  });
  const act = rows.find(r => r.sObj.sessionNum === appState.sessionNum);
  const note = act ? `<div class="gate-note" role="status">${['gate1', 'gate2', 'gate3'].map(k => {
    const b = act.bests[k].best; const col = b === null ? GATE_NEUTRAL : liquidColor(b / 100);   // همان طیف نوار مبحث‌ها
    // V6.4.3: بعد از درصد هیچ متنی نیست؛ فاصله‌ی «گیت n» تا درصد بیشتر (.gc-pct در theme-v64.css)
    return `<span class="gate-chip" ${b === null ? '' : 'data-scored '}style="--gc:${col}"><i></i><b class="gc-name">${GN[k]}</b>${b === null ? ' اجرا نشده' : `<span class="gc-pct">${pctFa(Math.round(b))}</span>`}</span>`;
  }).join('')}</div>` : '';
  return `
    <div class="session-bar">
      <div class="session-circles">${circles.join('')}</div>
      <div class="session-actions">
        <button class="btn sm ${appState.sessionNum === 'random' ? 'primary' : ''}" data-session="random" aria-pressed="${appState.sessionNum === 'random'}" title="تصادفی ۱۰تایی">${ic('dice', 14)}</button>
        <button class="btn sm ${appState.sessionNum === 'all' ? 'primary' : ''}" data-session="all" aria-pressed="${appState.sessionNum === 'all'}" title="همه‌ی اصطلاحات مبحث">${ic('bookOpen', 14)}</button>
      </div>
      ${note}
    </div>
  `;
}

async function refreshSessionBar() {
  const oldBar = document.querySelector('.session-bar');
  if (!oldBar || !appState.currentSub) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = await renderSessionBar(appState.currentSub);
  const newBar = wrapper.firstElementChild;
  if (!newBar) return;
  oldBar.replaceWith(newBar);
  bindSessionBarEvents();
}

function bindSessionBarEvents() {
  $$('[data-session]').forEach(b => {
    const handler = () => {
      const s = b.dataset.session;
      // V6.4.7.17: جلسه‌ی عددیِ فعلی را نگه می‌داریم تا با کلیک دوباره روی تاس/کتاب (غیرفعال‌سازی) به همان برگردیم
      if (typeof appState.sessionNum === 'number') appState.lastNumericSession = appState.sessionNum;
      const isToggle = (s === 'random' || s === 'all');
      if (isToggle && appState.sessionNum === s) {
        // V6.4.7.17: کلیک دوباره روی دکمه‌ی فعال → غیرفعال می‌شود و به جلسه‌ی قبلی برمی‌گردیم
        appState.randomQueue = null;
        appState.randomQueueSubId = null;
        const back = (typeof appState.lastNumericSession === 'number') ? appState.lastNumericSession : 0;
        if (appState.currentSub) navigate('study', { subId: appState.currentSub, sessionNum: back });
        return;
      }
      if (s === 'random') {
        appState.randomQueue = null;
        appState.randomQueueSubId = null;
      }
      const n = isToggle ? s : parseInt(s, 10);
      if (appState.currentSub) navigate('study', { subId: appState.currentSub, sessionNum: n });
    };
    b.addEventListener('click', handler);
    if (b.classList.contains('session-circle')) {
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    }
  });
}

  return { renderSessionBar, refreshSessionBar, bindSessionBarEvents };
}
