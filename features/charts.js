// ============================================================
// features/charts.js — صفحه‌ی نمودارها (روند درصد پاسخ درست آزمون‌ها)؛ استخراج‌شده از app.js در V6.5.4.28 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) renderCharts: قالب صفحه (انتخاب جلسه + یک کادر برای هر حالت gate1/gate2/gate3/bidirectional؛ بدون داده ← پیام خالی)
//   ۲) drawCharts: بعد از رندر، با داده‌ی db.sessions برای هر حالت یک SVG خطی/ناحیه‌ای می‌کشد (makeChart داخلی)
//
// نکته‌ی جابه‌جایی: بدنه (از `async function renderCharts` تا پایان `drawCharts`) عیناً همان ۹۰ خط بخش CHARTS در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: ۶ مورد از app.js با createCharts(ctx) (الگوی features/hard-problem.js)؛ هیچ‌کدام بازتخصیص ندارند
//   (appState و esc ثابت‌اند؛ db و pctFa واردات ثابت‌اند؛ getNumSessions و sessLbl اعلان تابع‌اند و hoist می‌شوند).
// خروجی به بیرون: { renderCharts, drawCharts } (فراخوان: RENDER DISPATCHER `case 'charts'` و postRender؛ و listener تغییر #chartSessionSelect در EVENTS).
// state مشترک: appState.chartSessionNum را این بخش می‌خواند و listener همان select در EVENTS (app.js) می‌نویسد؛ هر دو روی همان شیء appState‌اند. Listener سطح ماژول در بلوک: ندارد.
// ============================================================

export function createCharts(ctx) {
  const { appState, db, esc, getNumSessions, pctFa, sessLbl } = ctx;
async function renderCharts() {
  const numSessions = getNumSessions();
  const current = appState.chartSessionNum;
  const sessionOpts = ['<option value="all"' + (current === 'all' ? ' selected' : '') + '>همه جلسات</option>']
    .concat([...Array(numSessions).keys()].map(n => `<option value="${n}" ${current === n ? 'selected' : ''}>${sessLbl(n, true)}</option>`))
    .join('');

  const sessions = await db.sessions.where({ subId: appState.currentSub }).toArray();
  const completed = sessions.filter(s => s.endTime);
  const modes = ['gate1', 'gate2', 'gate3', 'bidirectional'];
  const labels = { gate1: 'گیت ۱', gate2: 'گیت ۲', gate3: 'گیت ۳', bidirectional: 'دوطرفه' };

  return `
    <div class="container">
      <div class="filter-grid" style="grid-template-columns:1fr;margin-bottom:var(--s-5)">
        <select class="filter-select" id="chartSessionSelect">${sessionOpts}</select>
      </div>
      ${modes.map(m => {
        const list = completed.filter(s => s.mode === m);
        const filtered = current === 'all' ? list : list.filter(s => s.sessionNum === current);
        if (!filtered.length) return `<div class="chart-container"><div class="chart-title">${labels[m]}</div><div class="chart-empty">هنوز داده‌ای برای این فیلتر نیست</div></div>`;
        return `<div class="chart-container"><div class="chart-title">${labels[m]}</div><div class="chart-wrap"><canvas id="ch-${m}"></canvas></div></div>`;
      }).join('')}
    </div>
  `;
}

async function drawCharts() {
  const modes = ['gate1', 'gate2', 'gate3', 'bidirectional'];
  const current = appState.chartSessionNum;
  const rootStyle = getComputedStyle(document.documentElement);
  const accent = rootStyle.getPropertyValue('--accent').trim() || '#9b72ff';
  const accent2 = rootStyle.getPropertyValue('--accent-2').trim() || '#21c8f6';
  const textColor = rootStyle.getPropertyValue('--text-3').trim() || '#9993c1';
  const gridColor = rootStyle.getPropertyValue('--border').trim() || 'rgba(143,121,255,.16)';
  const labels = { gate1: 'گیت ۱', gate2: 'گیت ۲', gate3: 'گیت ۳', bidirectional: 'دوطرفه' };
  const sessions = await db.sessions.where({ subId: appState.currentSub }).toArray();

  const makeChart = (data, xLabels, mode) => {
    const width = 720, height = 280;
    const left = 44, right = 18, top = 18, bottom = 44;
    const plotW = width - left - right, plotH = height - top - bottom;
    const x = i => data.length <= 1 ? left + plotW / 2 : left + (i / (data.length - 1)) * plotW;
    const y = v => top + ((100 - Math.max(0, Math.min(100, v))) / 100) * plotH;
    const points = data.map((v, i) => [x(i), y(v)]);
    const line = points.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L ${points.at(-1)?.[0] ?? left} ${top + plotH} L ${points[0]?.[0] ?? left} ${top + plotH} Z`;
    const gradId = `chart-fill-${mode}`;
    const grid = [0, 25, 50, 75, 100].map(v => {
      const yy = y(v);
      return `<g><line x1="${left}" y1="${yy}" x2="${width-right}" y2="${yy}" stroke="${gridColor}" stroke-dasharray="3 7"/><text x="${left-11}" y="${yy+4}" fill="${textColor}" font-size="12" text-anchor="end">${pctFa(v)}</text></g>`;
    }).join('');
    const dots = points.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${accent}" stroke="${accent2}" stroke-width="3"><title>${esc(xLabels[i] || '')}: ${pctFa(data[i])}</title></circle>`).join('');
    const ticks = xLabels.map((label, i) => {
      if (xLabels.length > 8 && i % Math.ceil(xLabels.length / 8) !== 0 && i !== xLabels.length - 1) return '';
      return `<text x="${x(i)}" y="${height-14}" fill="${textColor}" font-size="12" text-anchor="middle">${esc(label)}</text>`;
    }).join('');
    return `<svg class="v62-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(labels[mode])}؛ روند درصد پاسخ درست">
      <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${accent2}" stop-opacity=".32"/><stop offset="100%" stop-color="${accent}" stop-opacity=".015"/></linearGradient></defs>
      ${grid}<path d="${area}" fill="url(#${gradId})"/><path d="${line}" fill="none" stroke="${accent2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${dots}${ticks}
    </svg>`;
  };

  for (const mode of modes) {
    const wrap = document.querySelector(`#ch-${mode}`)?.closest('.chart-wrap');
    if (!wrap) continue;
    const all = sessions.filter(s => s.endTime && s.mode === mode);
    const filtered = current === 'all' ? all : all.filter(s => s.sessionNum === current);
    let xLabels = [], data = [];
    if (current === 'all') {
      const byRound = {};
      for (const session of filtered) {
        const round = session.round || 1;
        (byRound[round] ||= []).push(session);
      }
      const rounds = Object.keys(byRound).map(Number).sort((a, b) => a - b);
      xLabels = rounds.map(round => `دور ${round}`);
      data = rounds.map(round => {
        const list = byRound[round];
        const sum = list.reduce((acc, session) => acc + (session.totalQuestions ? session.correctCount / session.totalQuestions * 100 : 0), 0);
        return Math.round(sum / list.length);
      });
    } else {
      const sorted = [...filtered].sort((a, b) => (a.round || 1) - (b.round || 1));
      xLabels = sorted.map(session => `دور ${session.round || 1}`);
      data = sorted.map(session => session.totalQuestions ? Math.round(session.correctCount / session.totalQuestions * 100) : 0);
    }
    wrap.innerHTML = data.length ? makeChart(data, xLabels, mode) : '<div class="chart-empty">هنوز داده‌ای برای این فیلتر ثبت نشده است.</div>';
  }
}
  return { renderCharts, drawCharts };
}
