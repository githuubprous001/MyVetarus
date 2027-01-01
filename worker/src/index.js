// ============================================================
// Worker وِت — /api/chat | /api/reports | /api/me | /api/events | /api/health
// کلید Mistral فقط Secret؛ توکن کاربر فقط به‌صورت هش SHA-256 مقایسه می‌شود؛ متن چت هرگز ذخیره/لاگ نمی‌شود.
// تست: node tests/worker.mjs  (با SQLite واقعی از node:sqlite و fetch ساختگی)
// ============================================================
import { systemPromptFor, CHAT_LIMITS } from '../../core/ai-client.js';
import { toolsForMessages } from '../../core/agent-tools.js';

export const ALLOWED_FIELDS = ['model', 'messages', 'tool_choice', 'temperature', 'max_tokens'];
const ROLES = new Set(['system', 'user', 'assistant', 'tool']);                 // system پذیرفته ولی دور ریخته می‌شود
const MESSAGE_FIELDS = ['role', 'content', 'tool_calls', 'tool_call_id', 'name'];
export const REPORT_KINDS = new Set(['scientific', 'typo', 'source', 'unclear', 'other']);
export const REPORT_TYPES = new Set(['fact', 'term', 'story']);
const ID_RE = /^(?:(?:T-)?[A-Z0-9]{2,6}-(?:T|S)?\d{1,4}|Phy-[TA]\d{3,4})$/;      // PY1-012 | PY1-T012 | PY1-S01 | T-PY1-012 (اصطلاح درس JSON) …
const LIMITS = { ...CHAT_LIMITS, maxTokensOut: 1000, perMinute: 30, reportsPerDay: 20, anonReportsPerDay: 5, maxReportChars: 500 };

// مورد ۲۷: سقف حجم بدنه (بایت) برای هر endpoint ورودی‌دار، و مدت نگهداری داده (روز) — متن صفحه‌ی حریم با این یکی است
export const BODY_LIMITS = { chat: 128 * 1024, reports: 16 * 1024, events: 64 * 1024, csp: 8 * 1024 };
export const RETENTION_DAYS = { usage: 90, reports: 365, events: 90, rate: 2 };

// بدنه را تا سقف می‌خواند (حتی بدون content-length)؛ → { value } | { error, status }
async function readJson(req, max) {
  const tooLarge = { error: 'too_large', status: 413 };
  if (Number(req.headers.get('content-length')) > max) return tooLarge;
  const chunks = []; let size = 0;
  if (req.body) {
    const reader = req.body.getReader();
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength; if (size > max) { await reader.cancel(); return tooLarge; }
      chunks.push(value);
    }
  }
  try { return { value: JSON.parse(await new Blob(chunks).text()) }; } catch { return { error: 'bad_request', status: 400 }; }
}

const json = (o, s = 200, extra = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

export async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

function cors(req, env) {
  const origin = req.headers.get('origin'); const allow = (env.ALLOWED_ORIGIN || '').trim();
  if (!allow || !origin || origin !== allow) return {};
  return { 'access-control-allow-origin': allow, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'vary': 'Origin', 'access-control-max-age': '600' };
}
const log = (o) => console.log(JSON.stringify(o));      // فقط شمارنده‌ها/وضعیت — بدون محتوای چت

// مورد ۲۷: پاک‌سازی روزانه (cron در wrangler.toml)
export async function purgeOld(env, now = Date.now()) {
  const ago = d => now - d * 86400000;
  const day = d => new Date(ago(d)).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM usage_daily WHERE day < ?').bind(day(RETENTION_DAYS.usage)),
    env.DB.prepare('DELETE FROM reports WHERE created_at < ?').bind(ago(RETENTION_DAYS.reports)),
    env.DB.prepare('DELETE FROM events WHERE created_at < ?').bind(ago(RETENTION_DAYS.events)),
    env.DB.prepare("DELETE FROM rate_window WHERE (bucket LIKE 'd:%' AND bucket < ?) OR (bucket LIKE 'm:%' AND CAST(substr(bucket, 3) AS INTEGER) < ?)")
      .bind(`d:${day(RETENTION_DAYS.rate)}`, Math.floor(ago(RETENTION_DAYS.rate) / 60000)),
  ]);
}

export default {
  async scheduled(event, env) { await purgeOld(env); log({ evt: 'purge' }); },
  async fetch(req, env) {
    const url = new URL(req.url); const h = cors(req, env);
    const wrap = async p => { const r = await p; for (const [k, v] of Object.entries(h)) r.headers.set(k, v); return r; };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      if (url.pathname === '/api/health') return wrap(json({ ok: true, ai: env.AI_ENABLED !== 'false' }));
      if (url.pathname === '/api/csp-report' && req.method === 'POST') return await wrap(cspReport(req));
      if (url.pathname === '/api/chat' && req.method === 'POST') return await wrap(chat(req, env));
      if (url.pathname === '/api/reports' && req.method === 'POST') return await wrap(report(req, env));
      if (url.pathname === '/api/me' && req.method === 'GET') return await wrap(me(req, env));
      if (url.pathname === '/api/events' && req.method === 'POST') return await wrap(events(req, env));
      if (url.pathname === '/api/admin/summary' && req.method === 'GET') return await wrap(adminSummary(req, env));
    } catch (e) { log({ evt: 'error', msg: String(e?.message || e).slice(0, 120) }); return json({ error: 'internal' }, 500, h); }
    return json({ error: 'not_found' }, 404, h);
  },
};

async function auth(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!t || t.length > 200) return null;
  return await env.DB.prepare('SELECT * FROM users WHERE token_hash = ?').bind(await sha256(t)).first();
}
const today = () => new Date().toISOString().slice(0, 10);

// شمارنده‌ی اتمیک پنجره‌ای (دقیقه/روز)
async function bump(env, key, bucket) {
  const r = await env.DB.prepare(`INSERT INTO rate_window (key, bucket, n) VALUES (?, ?, 1) ON CONFLICT (key, bucket) DO UPDATE SET n = n + 1 RETURNING n`).bind(key, bucket).first();
  return r.n;
}

// ---------------- /api/chat ----------------
// برآورد محافظه‌کارانه برای رزرو: هر ۲ کاراکتر ≈ ۱ توکن + سقف خروجی
export const estimateTokens = body => Math.ceil((JSON.stringify(body.messages).length + JSON.stringify(body.tools || []).length) / 2) + body.max_tokens;

export function sanitizeChatBody(raw, env) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'bad_request' };
  const body = {};
  for (const k of ALLOWED_FIELDS) if (raw[k] !== undefined) body[k] = raw[k];       // stream/safe_prompt/... حذف می‌شود
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > LIMITS.maxMessages) return { error: 'bad_request' };
  for (const m of body.messages) {
    if (!m || typeof m !== 'object' || !ROLES.has(m.role)) return { error: 'bad_request' };
    if (m.content != null && typeof m.content !== 'string') return { error: 'bad_request' };
  }
  // سیاست سمت سرور (مورد ۲۶): system و فیلدهای ناشناخته‌ی پیام (مثل prefix) دور ریخته می‌شوند
  body.messages = body.messages.filter(m => m.role !== 'system').map(m => Object.fromEntries(MESSAGE_FIELDS.filter(k => m[k] !== undefined).map(k => [k, m[k]])));
  if (!body.messages.length) return { error: 'bad_request' };
  if (JSON.stringify(body.messages).length > LIMITS.maxBytes) return { error: 'too_large', status: 413 };
  const task = raw.context?.task === 'summary' ? 'summary' : 'chat';
  const subId = typeof raw.context?.subId === 'string' && /^[A-Za-z0-9_-]{1,30}$/.test(raw.context.subId) ? raw.context.subId : '';
  // از تعریف ابزارِ کلاینت فقط «ابزار می‌خواهم» فهمیده می‌شود؛ خود تعریف از سرور است
  const wantsTools = task === 'chat' && (['auto', 'any', 'required'].includes(body.tool_choice) || (body.tool_choice === undefined && Array.isArray(raw.tools)));
  if (wantsTools) { body.tools = toolsForMessages(body.messages); body.tool_choice ||= 'auto'; } else delete body.tool_choice;
  body.messages.unshift({ role: 'system', content: systemPromptFor({ task, subId }) });
  const allowed = new Set((env.ALLOWED_MODELS || 'ministral-8b-latest,ministral-3b-latest').split(',').map(s => s.trim()).filter(Boolean));
  if (!allowed.has(body.model)) body.model = env.DEFAULT_MODEL || 'ministral-8b-latest';
  body.max_tokens = Math.max(1, Math.min(num(body.max_tokens, 800), LIMITS.maxTokensOut));
  if (body.temperature !== undefined) body.temperature = Math.max(0, Math.min(num(body.temperature, 0.3), 1));
  return { body };
}

async function chat(req, env) {
  if (env.AI_ENABLED === 'false') return json({ error: 'ai_disabled' }, 503);              // kill switch
  const user = await auth(req, env);
  if (!user) return json({ error: 'unauthorized' }, 401);
  if (user.disabled) return json({ error: 'disabled' }, 403);

  const read = await readJson(req, BODY_LIMITS.chat); if (read.error) return json({ error: read.error }, read.status);
  const raw = read.value;
  const s = sanitizeChatBody(raw, env); if (s.error) return json({ error: s.error }, s.status || 400);
  const body = s.body;

  const day = today(), month = day.slice(0, 7);
  // سقف سراسری ماهانه (قبل از هر شمارش)
  const cap = num(env.MONTHLY_TOKEN_CAP, 0);
  if (cap > 0) { const g = await env.DB.prepare('SELECT tokens FROM usage_monthly WHERE month = ?').bind(month).first(); if (g && g.tokens >= cap) { log({ evt: 'budget_cap' }); return json({ error: 'budget_exhausted' }, 503); } }
  // نرخ لحظه‌ای
  const minute = Math.floor(Date.now() / 60000);
  if (await bump(env, `user:${user.id}`, `m:${minute}`) > LIMITS.perMinute) return json({ error: 'rate_limited' }, 429, { 'retry-after': '30' });
  // سهمیه‌ی روزانه (اتمیک)
  const row = await env.DB.prepare(`INSERT INTO usage_daily (user_id, day, requests) VALUES (?, ?, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET requests = requests + 1
     RETURNING requests`).bind(user.id, day).first();
  if (row.requests > user.daily_req_limit) return json({ error: 'quota_requests' }, 429);

  // رزرو توکن پیش از تماس (مورد ۲۵): برآورد در همان ستون‌های مصرف نوشته و بعد از پاسخ با مقدار واقعی جایگزین می‌شود.
  // شرط و افزایش در یک دستور است، پس درخواست هم‌زمان رزرو قبلی را می‌بیند.
  const reserve = estimateTokens(body);
  const reserved = await env.DB.prepare('UPDATE usage_daily SET prompt_tokens = prompt_tokens + ? WHERE user_id = ? AND day = ? AND prompt_tokens + completion_tokens <= ? RETURNING requests')
    .bind(reserve, user.id, day, user.daily_token_limit).first();
  if (!reserved) return json({ error: 'quota_tokens' }, 429);
  const refundDaily = () => env.DB.prepare('UPDATE usage_daily SET requests = MAX(requests - 1, 0), prompt_tokens = MAX(prompt_tokens - ?, 0) WHERE user_id = ? AND day = ?').bind(reserve, user.id, day).run();
  await env.DB.prepare('INSERT INTO usage_monthly (month, requests, tokens) VALUES (?, 0, 0) ON CONFLICT (month) DO NOTHING').bind(month).run();
  const monthly = await env.DB.prepare('UPDATE usage_monthly SET tokens = tokens + ? WHERE month = ? AND (? <= 0 OR tokens < ?) RETURNING tokens').bind(reserve, month, cap, cap).first();
  if (!monthly) { await refundDaily(); log({ evt: 'budget_cap' }); return json({ error: 'budget_exhausted' }, 503); }

  // Mistral (کلید فقط اینجا) + fallback مدل
  const models = [body.model, ...(env.MODEL_FALLBACKS || '').split(',').map(x => x.trim()).filter(x => x && x !== body.model)].slice(0, 2);
  let data = null, upstreamStatus = 0;
  for (const model of models) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), num(env.UPSTREAM_TIMEOUT_MS, 25000));
    try {
      const r = await (env.fetch || fetch)(env.UPSTREAM_URL || 'https://api.mistral.ai/v1/chat/completions', {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', authorization: `Bearer ${env.MISTRAL_API_KEY}` },
        body: JSON.stringify({ ...body, model }),
      });
      upstreamStatus = r.status;
      if (r.ok) { data = await r.json(); break; }
      if (!(r.status >= 500 || r.status === 404 || r.status === 400)) break;       // خطای کلاینت/احراز: fallback بی‌فایده
    } catch { upstreamStatus = 0; } finally { clearTimeout(to); }
  }
  if (!data) {
    await refundDaily();                                                           // خطای بالادست از سهمیه کم نشود
    await env.DB.prepare('UPDATE usage_monthly SET tokens = MAX(tokens - ?, 0) WHERE month = ?').bind(reserve, month).run();
    log({ evt: 'upstream_fail', status: upstreamStatus });
    return json({ error: 'upstream' }, 502);                                       // جزئیات داخلی افشا نمی‌شود
  }
  const u = data.usage || {}; const pt = num(u.prompt_tokens, 0), ct = num(u.completion_tokens, 0);
  const spent = data.usage ? pt : reserve;                                         // بدون usage، رزرو می‌ماند
  await env.DB.batch([
    env.DB.prepare('UPDATE usage_daily SET prompt_tokens = MAX(prompt_tokens + ?, 0), completion_tokens = completion_tokens + ? WHERE user_id = ? AND day = ?').bind(spent - reserve, ct, user.id, day),
    env.DB.prepare('UPDATE usage_monthly SET requests = requests + 1, tokens = MAX(tokens + ?, 0) WHERE month = ?').bind(spent + ct - reserve, month),
  ]);
  log({ evt: 'chat', pt, ct, model: data.model });
  return json(data);
}

// ---------------- /api/reports ----------------
async function report(req, env) {
  const read = await readJson(req, BODY_LIMITS.reports); if (read.error) return json({ error: read.error }, read.status);
  const b = read.value;
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);
  const type = b.contentType, id = String(b.contentId || ''), kind = b.kind, msg = String(b.message || '').trim();
  if (!REPORT_TYPES.has(type) || !ID_RE.test(id) || !REPORT_KINDS.has(kind)) return json({ error: 'bad_request' }, 400);
  if (!msg) return json({ error: 'empty_message' }, 400);
  const user = await auth(req, env);
  const authed = !!user && !user.disabled;
  if (!authed) {
    if (user?.disabled) return json({ error: 'disabled' }, 403);
    if (env.ANON_REPORTS !== 'true') return json({ error: 'unauthorized' }, 401);
    const ip = req.headers.get('cf-connecting-ip') || 'unknown';
    if (await bump(env, `ip:${(await sha256(ip + today())).slice(0, 16)}`, `d:${today()}`) > LIMITS.anonReportsPerDay) return json({ error: 'rate_limited' }, 429);
  } else if (await bump(env, `rep:${user.id}`, `d:${today()}`) > LIMITS.reportsPerDay) return json({ error: 'rate_limited' }, 429);
  const rev = Number.isInteger(b.contentRev) ? b.contentRev : null;
  await env.DB.prepare('INSERT INTO reports (user_id, content_type, content_id, content_rev, kind, message, app_version, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(authed ? user.id : null, type, id, rev, kind, msg.slice(0, LIMITS.maxReportChars), String(b.appVersion || '').slice(0, 20), Date.now()).run();
  return json({ ok: true }, 201);
}

// ---------------- /api/csp-report (مورد ۳۲) ----------------
// فقط لاگ، بدون ذخیره در D1: نام قاعده، مبدأ مسدودشده و مسیر صفحه (بدون query و محتوای صفحه)
async function cspReport(req) {
  const read = await readJson(req, BODY_LIMITS.csp); if (read.error) return json({ error: read.error }, read.status);
  const r = read.value?.['csp-report'];
  if (!r || typeof r !== 'object') return json({ error: 'bad_request' }, 400);
  const part = (v, key) => { const s = String(v || ''); try { const u = new URL(s); return u[key] === 'null' ? u.protocol : u[key]; } catch { return s.slice(0, 20); } };
  log({ evt: 'csp', dir: String(r['effective-directive'] || r['violated-directive'] || '').slice(0, 40), blocked: part(r['blocked-uri'], 'origin').slice(0, 100), path: part(r['document-uri'], 'pathname').slice(0, 100) });
  return new Response(null, { status: 204 });
}

// ---------------- /api/me ----------------
async function me(req, env) {
  const user = await auth(req, env);
  if (!user) return json({ error: 'unauthorized' }, 401);
  const u = await env.DB.prepare('SELECT requests, prompt_tokens, completion_tokens FROM usage_daily WHERE user_id = ? AND day = ?').bind(user.id, today()).first() || { requests: 0, prompt_tokens: 0, completion_tokens: 0 };
  const tokens = u.prompt_tokens + u.completion_tokens;
  return json({ plan: user.plan, disabled: !!user.disabled, ai: env.AI_ENABLED !== 'false', day: today(),
    requests: u.requests, requestLimit: user.daily_req_limit, tokens, tokenLimit: user.daily_token_limit,
    requestsLeft: Math.max(0, user.daily_req_limit - u.requests), tokensLeft: Math.max(0, user.daily_token_limit - tokens) });
}

// ---------------- /api/events (اختیاری، بتا؛ بدون متن چت) ----------------
const EVENT_TYPES = new Set(['app_open', 'session_done', 'fact_review', 'lesson_open', 'offline_prepared', 'install']);
async function events(req, env) {
  if (env.EVENTS_ENABLED !== 'true') return json({ error: 'not_found' }, 404);
  const user = await auth(req, env); if (!user || user.disabled) return json({ error: 'unauthorized' }, 401);
  const read = await readJson(req, BODY_LIMITS.events); if (read.error) return json({ error: read.error }, read.status);
  const b = read.value;
  const list = Array.isArray(b?.events) ? b.events.slice(0, 50) : [];
  const ok = list.filter(e => e && EVENT_TYPES.has(e.type));
  if (!ok.length) return json({ error: 'bad_request' }, 400);
  await env.DB.batch(ok.map(e => env.DB.prepare('INSERT INTO events (user_id, type, payload, created_at) VALUES (?, ?, ?, ?)').bind(user.id, e.type, JSON.stringify(e.payload || {}).slice(0, 500), Date.now())));
  return json({ ok: true, n: ok.length }, 201);
}

// ---------------- /api/admin/summary (داشبورد ساده‌ی مدیر؛ فقط با ADMIN_TOKEN) ----------------
async function adminSummary(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!env.ADMIN_TOKEN || !t || await sha256(t) !== await sha256(env.ADMIN_TOKEN)) return json({ error: 'not_found' }, 404);   // وجود endpoint لو نرود
  const all = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results;
  const month = today().slice(0, 7);
  return json({
    day: today(),
    users: (await env.DB.prepare('SELECT COUNT(*) c, SUM(disabled) d FROM users').first()),
    usage7d: await all("SELECT day, SUM(requests) requests, SUM(prompt_tokens + completion_tokens) tokens, COUNT(DISTINCT user_id) users FROM usage_daily WHERE day >= date('now','-6 day') GROUP BY day ORDER BY day"),
    topToday: await all('SELECT u.label, d.requests, d.prompt_tokens + d.completion_tokens AS tokens FROM usage_daily d JOIN users u ON u.id = d.user_id WHERE d.day = ? ORDER BY tokens DESC LIMIT 10', today()),
    month: (await env.DB.prepare('SELECT requests, tokens FROM usage_monthly WHERE month = ?').bind(month).first()) || { requests: 0, tokens: 0 },
    monthlyCap: num(env.MONTHLY_TOKEN_CAP, 0), aiEnabled: env.AI_ENABLED !== 'false',
    reportsOpen: (await env.DB.prepare("SELECT COUNT(*) c FROM reports WHERE status = 'open'").first()).c,
    needsReview: await all('SELECT * FROM reports_needs_review ORDER BY reporters DESC LIMIT 20'),
    recentReports: await all('SELECT id, content_type, content_id, content_rev, kind, message, created_at FROM reports ORDER BY id DESC LIMIT 30'),
  });
}
