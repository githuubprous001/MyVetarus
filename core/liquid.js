// ============================================================
// core/liquid.js — منبع واحد رنگ و پرشدگی نوارهای مایع، دونات کارت درس و آیکون‌های تیک (بخش ۳ و ۴)
// طیف (V6.4.7.3): گذار هموار (گرادیانت رنگین‌کمانی) —
//   ۰٪ قرمزِ خون/جگر ← ۴۰٪ سبزِ چمنی روشن (سبز همان‌جا تمام می‌شود و آبیِ کم‌رنگ شروع می‌شود)
//   ← ۶۰٪ آبیِ کم‌رنگ (گذار ملایم سبز ← آبی کم‌رنگ از فیروزه‌ای می‌گذرد)
//   ← از ۶۰٪ تا ۱۰۰٪ آبیِ کم‌رنگ پیوسته به بنفشِ آیکون هوش مصنوعی عوض می‌شود و در ۱۰۰٪ دقیقاً همان است
// همه‌ی اجزای UI فقط از liquidColor / LIQUID_STOPS / liquidGradient استفاده می‌کنند.
//
// فهرست بخش‌ها:
//   ۱. رنگ‌های لنگر و ثابت‌های موج
//   ۲. درون‌یابی هموار رنگ (OKLCH)
//   ۳. طیف: liquidColor / liquidGradient / liquidCssVars
//   ۴. نوار مایع افقی (liquidBar)
//   ۵. دونات دایره‌ی کامل
//   ۶. آیکون تیک و رنگ ربع گیت
// ============================================================

import { pctFa } from './fa-digits.js';

// ---------- ۱. رنگ‌های لنگر و ثابت‌های موج ----------
export const LIQUID_RED = '#9c1a22', LIQUID_GREEN = '#86c440', LIQUID_BLUE = '#4db6f5';   // خون/جگر | چمنی روشن | آبی آسمانی (ربع‌های گیت)
// V6.4.7.3: آبیِ کم‌رنگ — لنگر سوم طیف پیوسته (روشن‌تر از LIQUID_BLUE که فقط برای ربع‌های گسسته‌ی گیت می‌ماند)
export const LIQUID_LIGHT_BLUE = '#79c9f8';
// V6.4.7.1: آبیِ آیکون هوش مصنوعی (سر آبی گرادیانت دکمه‌ی ✦ در theme-v62-complete.css: linear-gradient(140deg,#5430da,…)) — رنگ پایان طیف
export const LIQUID_AI = '#5430da';
export const LIQUID_STOPS = [LIQUID_RED, LIQUID_GREEN, LIQUID_LIGHT_BLUE, LIQUID_AI];
// نقطه‌های طیف (کسر ۰..۱): سبز کامل در ۴۰٪ (آبیِ کم‌رنگ از همان‌جا شروع می‌شود) ← آبیِ کم‌رنگ کامل در ۶۰٪ ← بنفشِ هوش مصنوعی در ۱۰۰٪
export const SPECTRUM_GREEN_AT = 0.4, SPECTRUM_BLUE_AT = 0.6;
// فضای (px) اطراف لبه‌ی پرشدگی برای بوم موج — باید با --wave-r / --wave-m / --wave-k در theme-v64.css یکی باشد
export const WAVE_RESERVE = 10;   // جای فرورفتگی (قعر): لبه‌ی بدنه‌ی مایع این‌قدر از سطح اسمی عقب‌تر است
export const WAVE_CREST = 15;     // جای برآمدگی (قله) بیرون از سطح اسمی
export const WAVE_OVERLAP = 3;    // هم‌پوشانی بوم با بدنه‌ی مایع برای حذف درز

const clamp01 = x => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));

// ---------- ۲. درون‌یابی هموار رنگ (OKLCH) ----------
// درون‌یابی RGB بین قرمز تیره و سبز، رنگ گل‌آلود می‌دهد؛ در OKLCH مسیر رنگ‌مایه (hue) از نارنجی/زرد می‌گذرد
// و گذار سبز ← آبی از فیروزه‌ای عبور می‌کند، یعنی همان حس رنگین‌کمان بدون هیچ باند سختی.
const toLin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function hexToOklch(hex) {
  const n = parseInt(hex.slice(1), 16), r = toLin((n >> 16 & 255) / 255), g = toLin((n >> 8 & 255) / 255), b = toLin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return { L, C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}
function oklchToRgb({ L, C, h }) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
const inGamut = rgb => rgb.every(v => v >= -0.0005 && v <= 1.0005);
function oklchToHex(c) {
  let rgb = oklchToRgb(c);
  if (!inGamut(rgb)) { let lo = 0, hi = c.C; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (inGamut(oklchToRgb({ ...c, C: mid }))) lo = mid; else hi = mid; } rgb = oklchToRgb({ ...c, C: lo }); }
  return '#' + rgb.map(v => Math.round(Math.max(0, Math.min(1, toGam(Math.max(0, Math.min(1, v))))) * 255).toString(16).padStart(2, '0')).join('');
}
const STOPS_LCH = LIQUID_STOPS.map(hexToOklch);
function mixLch(a, b, f) {
  let dh = b.h - a.h; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;   // کوتاه‌ترین مسیر رنگ‌مایه
  return { L: a.L + (b.L - a.L) * f, C: a.C + (b.C - a.C) * f, h: (a.h + dh * f + 360) % 360 };
}

// ---------- ۳. طیف ----------
// t ∈ [0,1] → رنگ هموار (V6.4.7.3):
//   ۰ … ۰٫۴      قرمز ← سبز (smootherstep؛ سبز دقیقاً در ۴۰٪ کامل است)
//   ۰٫۴ … ۰٫۶    سبز ← آبیِ کم‌رنگ (smoothstep؛ از ۴۰٪ به بعد دیگر سبز نیست و از فیروزه‌ای می‌گذرد)
//   ۰٫۶ … ۱      آبیِ کم‌رنگ ← بنفشِ آیکون هوش مصنوعی (پیوسته تا آخر؛ در ۱۰۰٪ دقیقاً LIQUID_AI)
// درون‌یابی در OKLCH با کوتاه‌ترین مسیر رنگ‌مایه است، پس هیچ باند سختی دیده نمی‌شود.
const ease = f => f * f * f * (f * (6 * f - 15) + 10);   // smootherstep
const soft = f => f * f * (3 - 2 * f);                    // smoothstep
const colorMemo = new Map();
export function liquidColor(t) {
  t = clamp01(t); const key = Math.round(t * 1000);
  let hex = colorMemo.get(key); if (hex) return hex;
  const u = key / 1000, [R, G, B, A] = STOPS_LCH;
  if (u <= SPECTRUM_GREEN_AT) hex = u === 0 ? LIQUID_RED : u === SPECTRUM_GREEN_AT ? LIQUID_GREEN : oklchToHex(mixLch(R, G, ease(u / SPECTRUM_GREEN_AT)));
  else if (u < SPECTRUM_BLUE_AT) hex = oklchToHex(mixLch(G, B, soft((u - SPECTRUM_GREEN_AT) / (SPECTRUM_BLUE_AT - SPECTRUM_GREEN_AT))));
  else hex = u === 1 ? LIQUID_AI : u === SPECTRUM_BLUE_AT ? LIQUID_LIGHT_BLUE : oklchToHex(mixLch(B, A, (u - SPECTRUM_BLUE_AT) / (1 - SPECTRUM_BLUE_AT)));
  colorMemo.set(key, hex); return hex;
}
// گرادیانت CSS هم‌جهت با «پرشدن از راست به چپ» (to left): ۴۱ ایستگاه (هر ۲٫۵٪) از همان تابع liquidColor (بدون باند سخت)
export const LIQUID_GRAD_STEPS = 40;
export const liquidGradient = (dir = 'to left') =>
  `linear-gradient(${dir}, ${Array.from({ length: LIQUID_GRAD_STEPS + 1 }, (_, i) => `${liquidColor(i / LIQUID_GRAD_STEPS)} ${(i / LIQUID_GRAD_STEPS * 100).toFixed(2)}%`).join(', ')})`;
export const liquidCssVars = () => `--liquid-grad:${liquidGradient()};` + LIQUID_STOPS.map((c, i) => `--liquid-${i}:${c};`).join('')
  + `--wave-r:${WAVE_RESERVE}px;--wave-m:${WAVE_CREST}px;--wave-k:${WAVE_OVERLAP}px;`;

export const pct = (done, total) => (total > 0 ? Math.max(0, Math.min(100, Math.round((done / total) * 100))) : 0);

// ---------- ۴. نوار مایع افقی ----------
// p: ۰..۱ ؛ label: متن؛ showPct: درصد فارسی سمت چپ (مستطیل مبحث) یا بدون عدد (تب اصلی)
let uid = 0;
export function liquidBar({ p = 0, label = '', meta = '', showPct = true, tag = 'div', attrs = '', cls = '', pctText = null }) {
  p = clamp01(p); if (p >= 0.995) p = 1;   // V6.4.7.2: درصدِ نوشته‌شده «۱۰۰٪» است ⇒ نوار تا آخر پر می‌شود (بدون ۱۰px خالیِ ته نوار)
  const id = ++uid;
  const edge = liquidColor(p);
  // سطح آبِ لبه‌ی جلویی (V6.4.7): بوم کوچکی که core/liquid-wave.js با شبیه‌ساز فیزیکی تلاطم آب در آن می‌کشد
  // (اگر JS موج اجرا نشود فقط بدنه‌ی مایع دیده می‌شود؛ خود نوار و درصد سالم می‌مانند)
  const wave = p > 0 && p < 1 ? `<canvas class="liquid-wave" data-p="${p.toFixed(4)}" aria-hidden="true"></canvas>` : '';
  const pctLabel = pctText ?? pctFa(Math.round(p * 100));
  return `<${tag} class="liquid ${cls}" style="--p:${p.toFixed(4)};--edge:${edge}" data-liquid="${id}" ${attrs}>
    <span class="liquid-track" aria-hidden="true"><span class="liquid-fill">${wave}</span></span>
    <span class="liquid-body"><span class="liquid-label">${label}</span>${meta ? `<small class="liquid-meta">${meta}</small>` : ''}</span>
    ${showPct ? `<span class="liquid-pct" dir="rtl">${pctLabel}</span>` : ''}
  </${tag}>`;
}

// ---------- ۵. دونات دایره‌ی کامل ۳۶۰ درجه ----------
// V6.4.7: قطر و ضخامت حلقه ۱٫۳ برابر شد (۷۶ ← ۹۸٫۸ و ۸ ← ۱۰٫۴)
// V6.4.7.3: عدد وسط دونات ×۱٫۴ در CSS (.donut-text)
// V6.4.7.1: ضخامت حلقه ×۱٫۵ (۱۰٫۴ ← ۱۵٫۶؛ دایره‌ی درونی کوچک‌تر می‌شود) و قطر کل ×۱٫۱ (۹۸٫۸ ← ۱۰۸٫۶۸)؛ متن درصد ×۱٫۲ در CSS (.donut-text)
export const DONUT_SIZE = 108.68, DONUT_STROKE = 15.6;
// V6.4.7.9: دونات دوقسمتی + هاله‌ی نئونی (کارت درس‌ها: فاز «چکیده‌ها» و فاز «کلی»)
//   parts: [{ p, neon }, …] به ترتیب از بالای دایره، ساعت‌گرد؛ p سهم هر بخش از کل دایره (۰..۱) و مجموعشان درصد کلی است.
//   وقتی بیش از یک بخش پُر باشد، هر بخش «بیضی خمیده»ی جدا (با گوشه‌ی گرد) است و بین دو بخش فاصله‌ی دیدنیِ DONUT_SEG_GAP می‌ماند
//   (فاصله‌ی دیدنی = بین لبه‌های گردِ دو بخش، نه مرکز خط)؛ رنگ همه‌ی بخش‌ها رنگ طیفِ درصد کلی است.
//   neon (V6.4.7.14): خط نازک سفید/سیاه دور بخش و رنگ نئونیِ قبلی حذف شد؛ بخشِ neon (چکیده‌ها) همان رنگِ طیفِ درصد را دارد (خودِ رنگِ بخشِ پُر نئونی است)
//   V6.4.7.30: درخشش نئونی (drop-shadow) هم حذف شد؛ پرچم neon فقط تعیین می‌کند کدام بخش (چکیده‌ها) نوار سفید داخل حلقه (donutBar) بگیرد.
export const DONUT_SEG_GAP = 4;
// V6.4.7.18: فاصله‌ی دیدنیِ بین دو بخشِ رنگی (اصطلاحات | چکیده‌ها) صفر شد: لبه‌های گردِ دو بخش به هم می‌چسبند.
//   فاصله‌ی محل «بسته‌شدن دایره» (انتهای بخش آخر تا ابتدای بخش اول) همان DONUT_SEG_GAP می‌ماند.
export const DONUT_MID_GAP = 0;
const f2 = n => n.toFixed(2);
// بخش‌های پُر را روی خط مرکزی حلقه (طول c) جا می‌دهد؛ فاصله‌ی دیدنی بین بخش‌ها و در محل «بسته‌شدن دایره» حفظ می‌شود
export function donutSegments(parts, c, w, gap = DONUT_SEG_GAP, midGap = DONUT_MID_GAP) {
  const list = parts.filter(x => x.p > 0); const half = (w + midGap) / 2; const segs = []; let off = 0;
  list.forEach((x, i) => {
    const rawS = off, rawE = off + c * clamp01(x.p); off = rawE; const last = i === list.length - 1;
    let s = rawS, e = rawE;
    if (list.length > 1) {
      if (i > 0) s = Math.max(rawS + half, segs[i - 1].e + w + midGap);
      if (!last) e = rawE - half; else e = Math.min(rawE, c - w - gap);
      e = Math.max(e, s);
    }
    segs.push({ s: Math.min(s, c), e: Math.min(e, c), neon: !!x.neon });
  });
  return segs;
}
// V6.4.7.30: نوار سفید گردِ داخل حلقه‌ی «چکیده‌ها» (جای هاله‌ی نئونی که حذف شد).
//   ضخامت = ۴۰٪ ضخامت حلقه، روی خط مرکزی حلقه؛ طول دیدنیِ بخش (V = len + stroke، چون سرِ خط گرد است) را ۱۰٪ از هر دو انتها خالی می‌گذارد
//   (۸۰٪ وسط)؛ لبه‌های گرد نوار هم داخل همین بازه‌اند. هر بخشِ چکیده‌ها یک نوار دارد (دونات تک‌بخشی چکیده‌ها و بخش چکیده‌ی دونات کلی).
// V6.5.4: ضخامت نوار سفید نصف شد (۴۰٪ ← ۲۰٪ ضخامت حلقه)؛ فاصله‌ی ۱۰٪ از دو انتها بدون تغییر.
export const DONUT_BAR_THICK = 0.2, DONUT_BAR_INSET = 0.1;
function donutBar(s, len, stroke, c, r, h) {
  const V = len + stroke, t = stroke * DONUT_BAR_THICK;          // طول دیدنی بخش و ضخامت نوار
  const vis = V * (1 - 2 * DONUT_BAR_INSET);                       // طول دیدنی نوار
  const dash = Math.max(0.01, vis - t);                            // طول خط مرکزی (دو سرِ گرد t را اضافه می‌کنند)
  const start = (s - stroke / 2) + V * DONUT_BAR_INSET + t / 2;    // شروع خط مرکزی روی حلقه
  return `<circle class="donut-bar" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="#fff" stroke-width="${t.toFixed(2)}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${(c - dash + 0.01).toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>`;
}
export function donut({ p = 0, size = DONUT_SIZE, stroke = DONUT_STROKE, center = true, neon = false, parts = null }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, h = size / 2;
  const segParts = parts ? parts.filter(x => x.p > 0) : (neon ? [{ p: clamp01(p), neon: true }] : []);
  if (parts) p = segParts.reduce((a, x) => a + x.p, 0);
  p = clamp01(p); const col = liquidColor(p);
  let arcs;
  if (!segParts.length) {   // حالت ساده (بدون نئون، یک بخش) — همان نشانه‌گذاری همیشگی
    const len = c * p;
    arcs = `<circle class="donut-arc" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${len.toFixed(2)} ${(c - len + 0.01).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>`;
  } else {
    const segs = donutSegments(segParts, c, stroke);
    arcs = segs.map(g => { const len = Math.max(0.01, g.e - g.s);
      const arc = `<circle class="donut-arc" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${len.toFixed(2)} ${(c - len + 0.01).toFixed(2)}" stroke-dashoffset="${(-g.s).toFixed(2)}" transform="rotate(-90 ${h} ${h})"/>`;
      return g.neon ? arc + donutBar(g.s, len, stroke, c, r, h) : arc; }).join('');
  }
  return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${pctFa(Math.round(p * 100))}" focusable="false">
    <circle class="donut-track" cx="${h}" cy="${h}" r="${r}" fill="none" stroke-width="${stroke}"/>
    ${arcs}
    ${center ? `<text class="donut-text" x="${h}" y="${h}" text-anchor="middle" dominant-baseline="central">${pctFa(Math.round(p * 100))}</text>` : ''}
  </svg>`;
}

// ---------- ۶. آیکون تیک و رنگ ربع گیت ----------
// V6.4.7.1: «چک تأیید» — دایره‌ی سبزِ پُر با تیک سفید (همان سبزِ معروفِ علامت تأیید)، دیگر هم‌رنگ طیف نیست.
// آرگومان اول (p) فقط برای سازگاری امضا مانده و نادیده گرفته می‌شود.
export const TICK_GREEN = '#22c55e';
export const tickIcon = (p, size = 16) => `<svg class="tick-ic" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="${TICK_GREEN}"/><path d="M6.6 12.4l3.6 3.6 7.2-7.6" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// رنگ ربع گیت (بخش ۹.۴) — فقط کیفیت درصد؛ جدا از قبولی/ردی
export const GATE_NEUTRAL = '#6b7280';
export const GATE_RED = LIQUID_RED, GATE_GREEN = LIQUID_GREEN, GATE_BLUE = LIQUID_BLUE;   // همان سه رنگ لنگر طیف (ربع‌ها گسسته می‌مانند)
// V6.4.7.3: سبز تا ۴۰٪ (قبلاً تا ۵۰٪)؛ از ۴۱٪ به بعد آبی — هم‌خوان با طیف پیوسته
export function gateColor(best) {
  if (best === null || best === undefined || Number.isNaN(best)) return GATE_NEUTRAL;
  if (best <= 33) return GATE_RED;
  if (best <= 40) return GATE_GREEN;
  return GATE_BLUE;
}
