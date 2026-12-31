// ============================================================
// core/liquid-wave.js — سطح آبِ واقعی برای لبه‌ی پرشدگی نوارهای مایع (V6.4.7)
//
// مدل: تلاطم خطی آب در مخزن (sloshing). لبه‌ی نوار مثل دیواره‌ی لیوان است و سطح آب روی آن
// جمع «مدهای کسینوسی» است: h(y,t) = Σ aₙ(t)·cos(nπy/H). هر مد یک نوسان‌گر میرای دقیق است با
//   ωₙ² = Ω²·n·tanh(nκ)      ← رابطه‌ی پاشندگی امواج گرانشی آب (موج کوتاه‌تر = آهسته‌تر)
//   γₙ  = γ₀ + γ₁(n−1)²      ← میرایی چسبندگی (موج ریز زود می‌میرد، تاب‌خوردن کلی دیرتر)
// دیواره‌های بالا/پایین بازتاب کامل‌اند (شرط نویمان) و حجم آب پایسته است (میانگین ارتفاع صفر).
// تحریک: ضربه‌های تصادفی (قطره/تکان)، تکان‌خوردن آهسته‌ی مجازی و — اگر مرورگر بدهد — شتاب واقعی گوشی؛
// یعنی گوشی را تکان بدهی آب داخل نوار واقعاً تاب می‌خورد.
// رندر: دو لایه‌ی آب (پشتی نیمه‌شفاف + جلویی) و خط براق سطح روی یک بوم کوچک کنار لبه‌ی هر نوار.
// همه‌ی نوارها یک حلقه‌ی requestAnimationFrame مشترک دارند؛ نوار خارج از دید یا صفحه‌ی پنهان خرج CPU نمی‌کند.
// (بدون کتابخانه‌ی بیرونی: برنامه آفلاین/PWA است و این مدل در حدود ۳۰۰ خط کامل و قابل تست است.)
//
// فهرست بخش‌ها:
//   ۱. ثابت‌ها و تنظیمات قابل‌تغییر
//   ۲. ابزارهای کوچک (تصادفی‌ساز، محدودکننده)
//   ۳. مدل فیزیکی آب (createWaterModel) — خالص و بدون DOM؛ قابل تست در Node
//   ۴. حسگر حرکت گوشی
//   ۵. رندر روی بوم
//   ۶. مدیر نوارها و حلقه‌ی انیمیشن (startLiquidWaves)
// ============================================================

import { liquidColor, WAVE_RESERVE, WAVE_CREST, WAVE_OVERLAP } from './liquid.js';

// ---------- ۱. ثابت‌ها و تنظیمات قابل‌تغییر ----------
export const USE_DEVICE_MOTION = true;   // false = موج فقط با تحریک داخلی (حسگر گوشی نادیده گرفته شود)
const BASE_H = 64;                       // ارتفاع مرجع نوار (px) برای مقیاس دامنه‌ها
const STEP = 1 / 120;                    // گام ثابت شبیه‌سازی (ثانیه)
const FREQ_HZ = 0.85;                    // بسامد مد اول (تاب‌خوردن کلی) — کند و سنگین مثل آب واقعی در لیوان
const KAPPA = 1.2;                       // نسبت عمق به طول در رابطه‌ی tanh
const G_EFF = 5.4;                       // «گرانش مؤثر» (m/s²) برای واکنش به شتاب؛ کمتر = حساس‌تر
const AMP_LIMIT = 8.5;                   // سقف نرم دامنه‌ی سطح (px) در نوار ۶۴px — با ارتفاع نوار کوچک می‌شود
const CREST_SHARPEN = 0.035;             // قله‌ها کمی تیزتر و قعرها پهن‌تر (مثل موج واقعی)

// ---------- ۲. ابزارهای کوچک ----------
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// محدودکننده‌ی نرمِ نامتقارن: قله تا lc و قعر تا lt (حدود نزدیک صفر خطی می‌ماند)
const softLimit = (h, lc, lt) => (h >= 0 ? lc * Math.tanh(h / lc) : -lt * Math.tanh(-h / lt));

// ---------- ۳. مدل فیزیکی آب ----------
const cosTables = new Map();
function cosTable(M, N) {   // C[j*N + (n-1)] = cos(nπ·j/(M-1)) ؛ بین نوارها به‌اشتراک گذاشته می‌شود
  const key = M * 100 + N; let t = cosTables.get(key); if (t) return t;
  t = new Float32Array(M * N);
  for (let j = 0; j < M; j++) for (let n = 1; n <= N; n++) t[j * N + n - 1] = Math.cos(n * Math.PI * j / (M - 1));
  cosTables.set(key, t); return t;
}

export function createWaterModel(H, seed = 1, opts = {}) {
  const rnd = mulberry32(seed);
  const N = clamp(Math.floor(H / 4), 3, 14);                       // تعداد مدها (موج کوتاه‌تر از ~۸px معنا ندارد)
  const M = clamp(Math.round(H / 2) + 1, 6, 49);                   // نقطه‌های نمونه‌ی سطح روی ارتفاع (هر ~۲px)
  const amp = clamp(H / BASE_H, 0.2, 1);                            // دامنه با ارتفاع نوار مقیاس می‌شود
  const W1 = 2 * Math.PI * FREQ_HZ * (opts.freqScale || 1);
  const energy = opts.energy ?? 1;                                  // ضریب کلی شدت تحریک
  const omega = new Float64Array(N + 1), gamma = new Float64Array(N + 1), G = new Float64Array(N + 1);
  const m11 = new Float64Array(N + 1), m12 = new Float64Array(N + 1), m21 = new Float64Array(N + 1), m22 = new Float64Array(N + 1);
  const th1 = Math.tanh(KAPPA);
  for (let n = 1; n <= N; n++) {
    const w = W1 * Math.sqrt(n * Math.tanh(n * KAPPA) / th1);
    const g = Math.min(0.45 + 0.07 * (n - 1) ** 2, 0.9 * w);
    omega[n] = w; gamma[n] = g;
    const wd = Math.sqrt(w * w - g * g), e = Math.exp(-g * STEP), c = Math.cos(wd * STEP), s = Math.sin(wd * STEP), k = g / wd;
    m11[n] = e * (c + k * s); m12[n] = e * s / wd; m21[n] = -e * (w * w / wd) * s; m22[n] = e * (c - k * s);
    // ضریب کوپل شتاب جانبی یکنواخت به مد n (فقط مدهای فرد): پاسخ شبه‌ایستا aₙ = 4H·acc / (g·n²π²)
    G[n] = n % 2 ? w * w * 4 * H / (G_EFF * n * n * Math.PI * Math.PI) : 0;
  }
  const a = new Float64Array(N + 1), v = new Float64Array(N + 1);
  const C = cosTable(M, N);
  // تحریک مجازیِ تاب‌خوردن آهسته (شتاب جانبی ≈ چند دهم m/s²) با دو بسامد نامتناسب تا هیچ‌وقت تکراری نشود
  const dA1 = 0.30 * energy * amp, dA2 = 0.18 * energy * amp;
  const dW1 = W1 * (0.55 + 0.1 * rnd()), dW2 = W1 * (0.83 + 0.12 * rnd()), dP1 = rnd() * 6.283, dP2 = rnd() * 6.283;
  let t = 0, accum = 0, nextRipple = 0.15 + rnd() * 0.5, nextSlosh = 0.1 + rnd() * 0.4;

  // ضربه‌ی موضعی (قطره): انرژی بین مدها با وزن n^-0.7 پخش می‌شود؛ y∈[0,1] از بالای نوار
  function ripple(y01, q) {
    let sw = 0; for (let n = 1; n <= N; n++) sw += n ** -0.7;
    for (let n = 1; n <= N; n++) v[n] += q * amp * energy * (n ** -0.7 / sw) * Math.cos(n * Math.PI * y01) * omega[n] * 1.6;
  }
  // تکان کلی: مدهای ۱ تا ۳ (تاب‌خوردن مثل الاکلنگ)
  function slosh(n, q) { n = clamp(n, 1, N); v[n] += q * amp * energy * omega[n]; }

  function stepOnce(accExt) {
    t += STEP;
    const acc = dA1 * Math.sin(dW1 * t + dP1) + dA2 * Math.sin(dW2 * t + dP2) + accExt;
    for (let n = 1; n <= N; n++) {
      const an = a[n], vn = v[n];
      a[n] = m11[n] * an + m12[n] * vn;
      v[n] = m21[n] * an + m22[n] * vn + G[n] * acc * STEP;
    }
    if (t >= nextRipple) { ripple(rnd(), (rnd() < 0.5 ? -1 : 1) * (1.4 + 4.2 * rnd() ** 2)); nextRipple = t - Math.log(1 - rnd()) * 0.75; }
    if (t >= nextSlosh) { slosh(1 + Math.floor(rnd() * 3), (rnd() < 0.5 ? -1 : 1) * (0.9 + 2.2 * rnd())); nextSlosh = t - Math.log(1 - rnd()) * 1.9; }
  }
  function advance(dt, accExt = 0) { accum += Math.min(dt, 0.1); while (accum >= STEP) { accum -= STEP; stepOnce(accExt); } }

  // ارتفاع سطح (px) در M نقطه؛ مثبت = قله (برآمدگی به سمت هوا). lc/lt سقف نرم قله/قعر
  function sample(out, lc = AMP_LIMIT * amp2(), lt = lc) {
    let sum = 0;
    for (let j = 0; j < M; j++) {
      let s = 0; const o = j * N; for (let n = 1; n <= N; n++) s += a[n] * C[o + n - 1];
      s += CREST_SHARPEN * s * s; out[j] = s; sum += s;
    }
    const mean = sum / M;   // پایستگی حجم: انحراف میانگین پس از تیزکردن قله‌ها برداشته می‌شود
    for (let j = 0; j < M; j++) out[j] = softLimit(out[j] - mean, lc, lt);
    return out;
  }
  function amp2() { return clamp(0.14 * H + 0.8, 1.5, 8.5) / AMP_LIMIT; }   // نسبت سقف برای نوارهای کوتاه
  function settle(seconds) { for (let i = 0; i < seconds / STEP; i++) stepOnce(0); }
  // شروعِ زنده: چند ضربه تا آب از لحظه‌ی اول جان داشته باشد
  slosh(1, (rnd() < 0.5 ? -1 : 1) * 2.4); ripple(rnd(), 3.2); ripple(rnd(), -2.6);
  return { N, M, H, advance, sample, ripple, slosh, settle, a, v, omega, gamma, G, get time() { return t; }, STEP };
}

// ---------- ۴. حسگر حرکت گوشی ----------
const sensor = { on: false, acc: 0, raw: 0, lp: 0, ts: 0 };
function screenAngle() { return (typeof screen !== 'undefined' && screen.orientation && screen.orientation.angle) || (typeof window !== 'undefined' && window.orientation) || 0; }
// شتاب دستگاه (dx راست، dy بالا) → شتاب در راستای عمودی صفحه (sy، پایین مثبت) با توجه به چرخش صفحه
export function deviceToScreenY(dx, dy, angle = 0) {
  switch (((angle % 360) + 360) % 360) { case 90: return -dx; case 180: return dy; case 270: return dx; default: return -dy; }
}
function onMotion(e) {
  let dx, dy;
  const a = e.acceleration;
  if (a && a.x != null && a.y != null) { dx = a.x; dy = a.y; }
  else { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; sensor.lp += 0.08 * (g.y - sensor.lp); dy = g.y - sensor.lp; dx = 0; }   // حذف گرانش با فیلتر بالاگذر
  let s = deviceToScreenY(dx || 0, dy || 0, screenAngle());
  s = Math.abs(s) < 0.12 ? 0 : s;                                   // ناحیه‌ی مرده: لرزش میز/نویز حسگر موج نسازد
  sensor.raw = clamp(s, -14, 14); sensor.ts = performance.now();
}
function sensorOn(want) {
  if (typeof window === 'undefined' || !USE_DEVICE_MOTION || typeof window.DeviceMotionEvent === 'undefined') return;
  if (typeof window.DeviceMotionEvent.requestPermission === 'function') return;   // iOS: بدون درخواست مجوز مزاحم نمی‌شویم
  if (want && !sensor.on) { window.addEventListener('devicemotion', onMotion, { passive: true }); sensor.on = true; }
  else if (!want && sensor.on) { window.removeEventListener('devicemotion', onMotion); sensor.on = false; sensor.acc = sensor.raw = 0; }
}
function sensorAcc(now) {
  if (!sensor.on) return 0;
  if (now - sensor.ts > 250) sensor.raw = 0;                         // رویدادی نیامده ⇒ بی‌حرکت
  sensor.acc += 0.35 * (sensor.raw - sensor.acc);                   // هموارسازی
  return sensor.acc;
}

// ---------- ۵. رندر روی بوم ----------
function lighten(hex, f) { const n = parseInt(hex.slice(1), 16); const m = c => Math.round(c + (255 - c) * f); return `rgb(${m(n >> 16 & 255)},${m(n >> 8 & 255)},${m(n & 255)})`; }
function tracePolyline(ctx, h, uN, dy, scale, off, close, cw, ch) {
  const n = h.length;
  ctx.beginPath();
  if (close) ctx.moveTo(cw + 1, -1);
  let px = uN - (h[0] * scale + off), py = 0;
  close ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  for (let j = 1; j < n; j++) {
    const x = uN - (h[j] * scale + off), y = j * dy;
    ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); px = x; py = y;
  }
  ctx.lineTo(px, py);
  if (close) { ctx.lineTo(cw + 1, ch + 1); ctx.closePath(); }
}
function draw(bar) {
  const { ctx, cw, ch, dpr } = bar;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const dy = ch / (bar.hF.length - 1);
  tracePolyline(ctx, bar.hB, bar.uN, dy, 1.12, 1.2, true, cw, ch);          // لایه‌ی پشتی: کمی بلندتر و نیمه‌شفاف و روشن‌تر
  ctx.globalAlpha = 0.45; ctx.fillStyle = bar.gradBack; ctx.fill();
  tracePolyline(ctx, bar.hF, bar.uN, dy, 1, 0, true, cw, ch);               // لایه‌ی جلویی: مات
  ctx.globalAlpha = 1; ctx.fillStyle = bar.grad; ctx.fill();
  ctx.save(); ctx.clip();                                                   // عمق: روشنایی نرم درست زیر سطح (فقط داخل آب)
  tracePolyline(ctx, bar.hF, bar.uN, dy, 1, 0, false, cw, ch); ctx.lineJoin = 'round';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.stroke();
  ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.stroke();
  ctx.restore();
  tracePolyline(ctx, bar.hF, bar.uN, dy, 1, 0, false, cw, ch);              // خط براق سطح
  ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,255,255,.32)'; ctx.stroke();
}

// ---------- ۶. مدیر نوارها و حلقه‌ی انیمیشن ----------
const bars = new Set();
const known = new WeakSet();   // بوم‌هایی که قبلاً راه‌اندازی شده‌اند (نه ویژگی DOM: innerHTML/کش، ویژگی را کپی می‌کند و بوم کپی هرگز راه نمی‌افتد)
let started = false, raf = 0, last = 0, seedCounter = 0, stride = 1, frameNo = 0, workEma = 0;
const reduced = () => typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduce';

function layout(bar) {
  const { liquid, canvas } = bar;
  const W = liquid.clientWidth, H = liquid.clientHeight;
  if (!W || !H) return false;
  const R = WAVE_RESERVE, Mx = WAVE_CREST, K = WAVE_OVERLAP;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const cw = R + Mx + K, ch = H;
  if (bar.H !== H) {                                                          // ارتفاع عوض شد ⇒ مدل تازه
    const seed = (++seedCounter * 2654435761 + (Date.now() & 0xffff)) >>> 0;
    bar.front = createWaterModel(H, seed, { energy: 1.5 });
    bar.back = createWaterModel(H, seed ^ 0x9e3779b9, { energy: 1.2, freqScale: 0.9 });
    bar.hF = new Float32Array(bar.front.M); bar.hB = new Float32Array(bar.back.M);
    bar.fresh = true;
  }
  bar.W = W; bar.H = H; bar.cw = cw; bar.ch = ch; bar.dpr = dpr;
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  bar.ctx = canvas.getContext('2d');
  const pw = bar.p * W, bw = Math.max(0, pw - R), rEff = pw - bw;
  bar.uN = Mx + (R - rEff);                                                    // جای سطح اسمی داخل بوم
  bar.lc = clamp(0.14 * H + 0.8, 1.5, AMP_LIMIT);                              // سقف قله (نوار کوتاه ⇒ موج کوچک‌تر)
  bar.lt = Math.max(0.6, Math.min(bar.lc, rEff - 0.5));                        // قعر بیشتر از جای موجود عقب نمی‌رود
  // گرادیانت افقی بوم هم‌رنگ با بدنه‌ی مایع: t از لبه‌ی راست نوار می‌شمارد (قرمز=۰ … آبی=۱)
  const tL = (bw + R + Mx) / W, tR = Math.max(0, (bw - K) / W);
  const g = ctx2grad(bar.ctx, cw, tL, tR, false), gb = ctx2grad(bar.ctx, cw, tL, tR, true);
  bar.grad = g; bar.gradBack = gb;
  return true;
}
function ctx2grad(ctx, cw, tL, tR, light) {
  const g = ctx.createLinearGradient(0, 0, cw, 0);
  for (let i = 0; i <= 4; i++) { const c = liquidColor(tL + (tR - tL) * i / 4); g.addColorStop(i / 4, light ? lighten(c, 0.14) : c); }
  return g;
}
function renderBar(bar) {
  bar.front.sample(bar.hF, bar.lc, bar.lt); bar.back.sample(bar.hB, bar.lc, bar.lt); draw(bar);
}
function setup(canvas) {
  const liquid = canvas.closest('.liquid'); if (!liquid) return;
  known.add(canvas);
  const bar = { canvas, liquid, p: parseFloat(canvas.dataset.p) || 0, H: 0, visible: true };
  if (!layout(bar)) { known.delete(canvas); return; }                      // هنوز اندازه ندارد (پنهان) ⇒ بعداً دوباره
  if (reduced() || bar.fresh) bar.front.settle(1.2 + Math.random()), bar.back.settle(1.4 + Math.random());   // سطح از اولین فریم «در حال تاب‌خوردن» است
  renderBar(bar);
  bar.io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { bar.visible = es[es.length - 1].isIntersecting; }, { rootMargin: '120px' }) : null;
  bar.io?.observe(liquid);
  bar.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (bar.canvas.isConnected && layout(bar)) renderBar(bar); }) : null;
  bar.ro?.observe(liquid);
  bars.add(bar);
}
function release(bar) { bar.io?.disconnect(); bar.ro?.disconnect(); bars.delete(bar); }
function scan() {
  for (const c of document.querySelectorAll('canvas.liquid-wave')) if (!known.has(c)) setup(c);
  if (bars.size) wake();
}
function tick(ts) {
  raf = 0;
  if (document.hidden || reduced() || !bars.size) { last = 0; sensorOn(false); return; }   // متوقف؛ با visibilitychange/تغییر حرکت دوباره بیدار می‌شود
  const dt = last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60; last = ts; frameNo++;
  for (const b of bars) if (!b.canvas.isConnected) release(b);
  const acc = sensorAcc(ts);
  const t0 = performance.now();
  for (const b of bars) {
    if (!b.visible) continue;
    b.front.advance(dt, acc); b.back.advance(dt, acc);
    if (stride === 1 || frameNo % stride === 0) renderBar(b);
  }
  workEma += 0.1 * ((performance.now() - t0) - workEma);                       // اگر کار هر فریم سنگین شد، رسم را یک‌درمیان می‌کنیم (فیزیک سر جایش)
  stride = workEma > 9 ? 2 : (workEma < 5 ? 1 : stride);
  raf = requestAnimationFrame(tick);
}
function wake() { if (!raf && bars.size && !document.hidden && !reduced()) { sensorOn(true); raf = requestAnimationFrame(tick); } }

export function startLiquidWaves() {
  if (started || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  started = true;
  const mo = new MutationObserver(() => scan());
  mo.observe(document.body || document.documentElement, { childList: true, subtree: true });
  new MutationObserver(() => { if (reduced()) { for (const b of bars) renderBar(b); } else wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = 0; wake(); } });
  scan();
}
export const _waveInternals = { bars };
