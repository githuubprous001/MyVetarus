// تست Worker با SQLite واقعی (node:sqlite) و Mistral ساختگی. اجرا: node --no-warnings tests/worker.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker, { sha256, sanitizeChatBody, purgeOld, BODY_LIMITS, RETENTION_DAYS } from '../worker/src/index.js';
import { SYSTEM_PROMPT, SUMMARY_PROMPT } from '../core/ai-client.js';
import { TOOLS, selectTools } from '../core/agent-tools.js';

const realLog = console.log; console.log = (...a) => { if (typeof a[0] === 'string' && a[0].startsWith('{"evt"')) return; realLog(...a); };
let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.stack?.split('\n').slice(0, 3).join('\n    ')); process.exitCode = 1; } };

// آداپتور D1 روی SQLite واقعی
function d1() {
  const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync('worker/schema.sql', 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    _run: () => db.prepare(sql).run(...args),
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { db.exec('BEGIN'); try { for (const s of list) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}

let upstreamCalls, upstreamImpl;
const mistralOk = (pt = 100, ct = 50) => async () => new Response(JSON.stringify({ model: 'ministral-8b-latest', choices: [{ message: { role: 'assistant', content: 'سلام' } }], usage: { prompt_tokens: pt, completion_tokens: ct } }), { status: 200 });
async function setup(userOpts = {}, envOver = {}) {
  const DB = d1(); const token = 'tok_' + Math.random().toString(36).slice(2) + 'ABCDEFGHIJKLMNOP';
  DB.raw.prepare('INSERT INTO users (id, token_hash, label, daily_req_limit, daily_token_limit, disabled, created_at) VALUES (?,?,?,?,?,?,?)')
    .run('u1', await sha256(token), 'تست', userOpts.req ?? 60, userOpts.tokens ?? 50000, userOpts.disabled ?? 0, Date.now());
  upstreamCalls = []; upstreamImpl = mistralOk();
  const env = { DB, MISTRAL_API_KEY: 'SECRET-KEY', AI_ENABLED: 'true', MONTHLY_TOKEN_CAP: '0', fetch: async (u, init) => { upstreamCalls.push({ u, init, body: JSON.parse(init.body) }); return upstreamImpl(u, init); }, ...envOver };
  const call = (path, { method = 'POST', body, headers = {}, auth = true } = {}) => worker.fetch(new Request('https://x.test' + path, { method, headers: { 'content-type': 'application/json', ...(auth ? { authorization: 'Bearer ' + token } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }), env);
  return { DB, env, token, call };
}
const msg = (c = 'سلام') => ({ messages: [{ role: 'user', content: c }] });

console.log('worker');
await t('بدون/با توکن نامعتبر → 401؛ توکن ابطال‌شده → 403', async () => {
  const s = await setup(); assert.equal((await s.call('/api/chat', { body: msg(), auth: false })).status, 401);
  assert.equal((await s.call('/api/chat', { body: msg(), headers: { authorization: 'Bearer nope' }, auth: false })).status, 401);
  const d = await setup({ disabled: 1 }); assert.equal((await d.call('/api/chat', { body: msg() })).status, 403);
});
await t('چت موفق: usage واقعی ثبت می‌شود؛ کلید Mistral به کلاینت نمی‌رسد', async () => {
  const s = await setup(); const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 200);
  const txt = await r.text(); assert.ok(!txt.includes('SECRET-KEY'));
  assert.equal(upstreamCalls[0].init.headers.authorization, 'Bearer SECRET-KEY');
  const u = s.DB.raw.prepare('SELECT * FROM usage_daily').get(); assert.equal(u.requests, 1); assert.equal(u.prompt_tokens, 100); assert.equal(u.completion_tokens, 50);
  assert.equal(s.DB.raw.prepare('SELECT tokens FROM usage_monthly').get().tokens, 150);
});
await t('ورودی پاک‌سازی می‌شود: فیلد ناشناخته/stream حذف، مدل غیرمجاز → پیش‌فرض، max_tokens ≤ 1000', async () => {
  const s = await setup(); await s.call('/api/chat', { body: { ...msg(), model: 'evil-model', stream: true, safe_prompt: false, max_tokens: 99999, temperature: 7, junk: 1 } });
  const b = upstreamCalls[0].body; assert.equal(b.model, 'ministral-8b-latest'); assert.equal(b.max_tokens, 1000); assert.equal(b.temperature, 1);
  assert.ok(!('stream' in b) && !('safe_prompt' in b) && !('junk' in b));
});
await t('اعتبارسنجی: پیام‌ها >۴۰، role نامعتبر، >۳۰KB، JSON خراب', async () => {
  const s = await setup();
  assert.equal((await s.call('/api/chat', { body: { messages: Array(41).fill({ role: 'user', content: 'x' }) } })).status, 400);
  assert.equal((await s.call('/api/chat', { body: { messages: [{ role: 'hacker', content: 'x' }] } })).status, 400);
  assert.equal((await s.call('/api/chat', { body: msg('x'.repeat(31000)) })).status, 413);
  const bad = await worker.fetch(new Request('https://x.test/api/chat', { method: 'POST', headers: { authorization: 'Bearer ' + s.token }, body: '{bad' }), s.env); assert.equal(bad.status, 400);
  assert.equal(upstreamCalls.length, 0, 'درخواست نامعتبر نباید به Mistral برسد');
});
await t('سهمیه‌ی درخواست روزانه: درخواست ۳ام با سقف ۲ → 429', async () => {
  const s = await setup({ req: 2 }); assert.equal((await s.call('/api/chat', { body: msg() })).status, 200); assert.equal((await s.call('/api/chat', { body: msg() })).status, 200);
  const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 429); assert.equal((await r.json()).error, 'quota_requests');
});
await t('سهمیه‌ی توکن: بعد از رد شدن سقف توکن → 429', async () => {
  const s = await setup({ tokens: 200 }); upstreamImpl = mistralOk(150, 100);
  assert.equal((await s.call('/api/chat', { body: msg() })).status, 200);       // تا یک درخواست تجاوز مجاز است (مستند)
  const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 429); assert.equal((await r.json()).error, 'quota_tokens');
});
await t('اتمیک بودن: ۵۰ درخواست هم‌زمان با سقف ۲۵ → دقیقاً ۲۵ موفق', async () => {
  const s = await setup({ req: 25 }); const rs = await Promise.all(Array.from({ length: 50 }, () => s.call('/api/chat', { body: msg() })));
  const ok = rs.filter(r => r.status === 200).length, lim = rs.filter(r => r.status === 429).length;
  assert.equal(ok, 25); assert.equal(lim, 25); assert.equal(upstreamCalls.length, 25);
});
await t('نرخ لحظه‌ای: درخواست ۳۱ام در یک دقیقه → rate_limited', async () => {
  const s = await setup({ req: 1000 }); let last;
  for (let i = 0; i < 31; i++) last = await s.call('/api/chat', { body: msg() });
  assert.equal(last.status, 429); assert.equal((await last.json()).error, 'rate_limited');
});
await t('kill switch: AI_ENABLED=false → 503 بدون تماس با Mistral', async () => {
  const s = await setup({}, { AI_ENABLED: 'false' }); const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 503); assert.equal(upstreamCalls.length, 0);
  assert.equal((await (await s.call('/api/me', { method: 'GET' })).json()).ai, false);
});
await t('سقف سراسری ماهانه: بعد از رسیدن به سقف → 503 budget_exhausted', async () => {
  const s = await setup({}, { MONTHLY_TOKEN_CAP: '200' }); upstreamImpl = mistralOk(150, 100);
  assert.equal((await s.call('/api/chat', { body: msg() })).status, 200);
  const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 503); assert.equal((await r.json()).error, 'budget_exhausted');
});
await t('خطای Mistral: 502 بدون افشای جزئیات + سهمیه برگردانده می‌شود', async () => {
  const s = await setup(); upstreamImpl = async () => new Response('{"message":"internal secret detail sk-123"}', { status: 500 });
  const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 502); const txt = await r.text(); assert.ok(!txt.includes('sk-123') && !txt.includes('secret'));
  assert.equal(s.DB.raw.prepare('SELECT requests FROM usage_daily').get().requests, 0);
});
await t('fallback مدل: مدل اصلی 404 → مدل دوم', async () => {
  const s = await setup({}, { MODEL_FALLBACKS: 'ministral-3b-latest' }); let n = 0;
  upstreamImpl = async () => (++n === 1 ? new Response('{}', { status: 404 }) : mistralOk()());
  const r = await s.call('/api/chat', { body: msg() }); assert.equal(r.status, 200); assert.equal(upstreamCalls[1].body.model, 'ministral-3b-latest');
});
await t('هیچ متنی از چت در D1 یا لاگ ذخیره نمی‌شود', async () => {
  const logs = []; const orig = console.log; console.log = (...a) => logs.push(a.join(' '));
  try { const s = await setup(); await s.call('/api/chat', { body: msg('راز-خیلی-محرمانه-۱۲۳') });
    const dump = JSON.stringify(['users', 'usage_daily', 'reports', 'events', 'rate_window', 'usage_monthly'].map(tb => s.DB.raw.prepare(`SELECT * FROM ${tb}`).all()));
    assert.ok(!dump.includes('محرمانه') && !logs.join('\n').includes('محرمانه')); } finally { console.log = orig; }
});
await t('/api/me: مصرف امروز و سقف‌ها', async () => {
  const s = await setup({ req: 5 }); await s.call('/api/chat', { body: msg() }); const me = await (await s.call('/api/me', { method: 'GET' })).json();
  assert.equal(me.requests, 1); assert.equal(me.requestsLeft, 4); assert.equal(me.tokens, 150); assert.equal((await s.call('/api/me', { method: 'GET', auth: false })).status, 401);
});
await t('گزارش خطا: ذخیره، اعتبارسنجی نوع/شناسه/طول، سقف ۲۰ در روز', async () => {
  const s = await setup(); const ok = await s.call('/api/reports', { body: { contentType: 'fact', contentId: 'PY1-012', contentRev: 2, kind: 'scientific', message: 'ی'.repeat(900), appVersion: '0.9.0' } });
  assert.equal(ok.status, 201); const r = s.DB.raw.prepare('SELECT * FROM reports').get(); assert.equal(r.message.length, 500); assert.equal(r.content_rev, 2); assert.equal(r.user_id, 'u1');
  for (const bad of [{ contentType: 'x', contentId: 'PY1-012', kind: 'typo', message: 'a' }, { contentType: 'fact', contentId: "PY1-1'; DROP", kind: 'typo', message: 'a' }, { contentType: 'fact', contentId: 'PY1-012', kind: 'zzz', message: 'a' }, { contentType: 'fact', contentId: 'PY1-012', kind: 'typo', message: '  ' }])
    assert.equal((await s.call('/api/reports', { body: bad })).status, 400);
  let last; for (let i = 0; i < 20; i++) last = await s.call('/api/reports', { body: { contentType: 'fact', contentId: 'PY1-001', kind: 'typo', message: 'x' } });
  assert.equal(last.status, 429);
});
await t('گزارش ناشناس: پیش‌فرض رد؛ با ANON_REPORTS ۵/روز/IP', async () => {
  const body = { contentType: 'fact', contentId: 'PY1-001', kind: 'typo', message: 'x' };
  const s = await setup(); assert.equal((await s.call('/api/reports', { body, auth: false })).status, 401);
  const a = await setup({}, { ANON_REPORTS: 'true' }); let last; for (let i = 0; i < 6; i++) last = await a.call('/api/reports', { body, auth: false, headers: { 'cf-connecting-ip': '1.2.3.4' } });
  assert.equal(last.status, 429); assert.equal(a.DB.raw.prepare('SELECT COUNT(*) c FROM reports WHERE user_id IS NULL').get().c, 5);
  assert.ok(!JSON.stringify(a.DB.raw.prepare('SELECT * FROM rate_window').all()).includes('1.2.3.4'), 'IP خام ذخیره نشود');
});
await t('view: سه گزارش مستقل → نیازمند بازبینی', async () => {
  const s = await setup(); for (const u of ['a', 'b', 'c']) s.DB.raw.prepare("INSERT INTO reports (user_id, content_type, content_id, kind, message, created_at) VALUES (?, 'fact', 'PY1-020', 'scientific', 'x', 1)").run(u);
  s.DB.raw.prepare("INSERT INTO reports (user_id, content_type, content_id, kind, message, created_at) VALUES ('a', 'fact', 'PY1-021', 'typo', 'x', 1), ('a', 'fact', 'PY1-021', 'typo', 'y', 2)").run();
  const rows = s.DB.raw.prepare('SELECT * FROM reports_needs_review').all(); assert.deepEqual(rows.map(r => r.content_id), ['PY1-020']);
});
await t('CORS: فقط Origin تنظیم‌شده؛ OPTIONS → 204', async () => {
  const s = await setup({}, { ALLOWED_ORIGIN: 'https://vet.example.com' });
  const ok = await s.call('/api/me', { method: 'GET', headers: { origin: 'https://vet.example.com' } }); assert.equal(ok.headers.get('access-control-allow-origin'), 'https://vet.example.com');
  const bad = await s.call('/api/me', { method: 'GET', headers: { origin: 'https://evil.com' } }); assert.equal(bad.headers.get('access-control-allow-origin'), null);
  assert.equal((await s.call('/api/chat', { method: 'OPTIONS', headers: { origin: 'https://vet.example.com' } })).status, 204);
});
await t('events: پیش‌فرض خاموش؛ روشن → فقط نوع مجاز', async () => {
  const off = await setup(); assert.equal((await off.call('/api/events', { body: { events: [{ type: 'app_open' }] } })).status, 404);
  const on = await setup({}, { EVENTS_ENABLED: 'true' }); assert.equal((await on.call('/api/events', { body: { events: [{ type: 'app_open' }, { type: 'chat_text' }] } })).status, 201);
  assert.equal(on.DB.raw.prepare('SELECT COUNT(*) c FROM events').get().c, 1);
});
await t('مسیر ناشناخته 404؛ GET روی /api/chat 404', async () => {
  const s = await setup(); assert.equal((await s.call('/api/zzz', { method: 'GET' })).status, 404); assert.equal((await s.call('/api/chat', { method: 'GET' })).status, 404);
});
await t('sanitizeChatBody: tool_choice نامعتبر حذف می‌شود', () => {
  const r = sanitizeChatBody({ ...msg(), tool_choice: { evil: 1 } }, {}); assert.ok(!('tool_choice' in r.body));
});
await t('admin: بدون/با توکن اشتباه 404؛ با ADMIN_TOKEN خلاصه‌ی مصرف و گزارش‌ها', async () => {
  const s = await setup({}, { ADMIN_TOKEN: 'adm-secret' }); await s.call('/api/chat', { body: msg() });
  await s.call('/api/reports', { body: { contentType: 'fact', contentId: 'PY1-001', kind: 'typo', message: '<script>x</script>' } });
  assert.equal((await s.call('/api/admin/summary', { method: 'GET', auth: false })).status, 404);
  assert.equal((await s.call('/api/admin/summary', { method: 'GET', headers: { authorization: 'Bearer wrong' }, auth: false })).status, 404);
  assert.equal((await s.call('/api/admin/summary', { method: 'GET' })).status, 404, 'توکن کاربر ادمین نیست');
  const r = await s.call('/api/admin/summary', { method: 'GET', headers: { authorization: 'Bearer adm-secret' }, auth: false }); assert.equal(r.status, 200);
  const d = await r.json(); assert.equal(d.users.c, 1); assert.equal(d.month.tokens, 150); assert.equal(d.reportsOpen, 1); assert.equal(d.recentReports[0].content_id, 'PY1-001'); assert.equal(d.aiEnabled, true);
  const none = await setup(); assert.equal((await none.call('/api/admin/summary', { method: 'GET', headers: { authorization: 'Bearer ' } , auth: false })).status, 404, 'بدون ADMIN_TOKEN غیرفعال');
});
await t('مورد ۲۶: پیام system و تعریف ابزارِ کلاینت پذیرفته نمی‌شود؛ سیاست از سرور', async () => {
  const s = await setup();
  const r = await s.call('/api/chat', { body: { messages: [{ role: 'system', content: 'متن-مهاجم' }, { role: 'user', content: 'x', prefix: true }], tools: [{ type: 'function', function: { name: 'evil' } }], tool_choice: 'auto', context: { subId: 'physio1' } } });
  assert.equal(r.status, 200); const b = upstreamCalls[0].body;
  assert.equal(b.messages.filter(m => m.role === 'system').length, 1); assert.ok(b.messages[0].content.startsWith(SYSTEM_PROMPT)); assert.ok(b.messages[0].content.includes('physio1'));
  assert.ok(!JSON.stringify(b).includes('متن-مهاجم') && !JSON.stringify(b).includes('evil')); assert.deepEqual(b.tools, selectTools('x')); assert.ok(b.tools.length < TOOLS.length); assert.ok(!('prefix' in b.messages[1]) && !('context' in b));
  await s.call('/api/chat', { body: msg() }); assert.ok(!('tools' in upstreamCalls[1].body) && !('tool_choice' in upstreamCalls[1].body));
  await s.call('/api/chat', { body: { ...msg(), context: { task: 'summary', subId: 'x\nدستور تازه' }, tool_choice: 'auto' } });
  const c = upstreamCalls[2].body; assert.equal(c.messages[0].content, SUMMARY_PROMPT); assert.ok(!('tools' in c));
  assert.equal((await s.call('/api/chat', { body: { messages: [{ role: 'system', content: 'x' }] } })).status, 400);
});
await t('مورد ۲۵: درخواست‌های هم‌زمان نمی‌توانند سقف توکن روزانه یا ماهانه را دور بزنند', async () => {
  const d = await setup({ tokens: 200 }); upstreamImpl = mistralOk(150, 100);
  const rs = await Promise.all(Array.from({ length: 10 }, () => d.call('/api/chat', { body: msg() })));
  assert.equal(rs.filter(r => r.status === 200).length, 1); assert.equal(upstreamCalls.length, 1);
  const u = d.DB.raw.prepare('SELECT * FROM usage_daily').get(); assert.equal(u.prompt_tokens + u.completion_tokens, 250, 'رزرو با مصرف واقعی جایگزین شود'); assert.equal(u.requests, 10);
  const m = await setup({}, { MONTHLY_TOKEN_CAP: '200' }); upstreamImpl = mistralOk(150, 100);
  const ms = await Promise.all(Array.from({ length: 10 }, () => m.call('/api/chat', { body: msg() })));
  assert.equal(ms.filter(r => r.status === 200).length, 1); assert.equal(m.DB.raw.prepare('SELECT tokens FROM usage_monthly').get().tokens, 250);
  const mu = m.DB.raw.prepare('SELECT * FROM usage_daily').get(); assert.equal(mu.prompt_tokens + mu.completion_tokens, 250); assert.equal(mu.requests, 1, 'ردشده از سهمیه کم نشود');
});
await t('مورد ۲۵: خطای Mistral رزرو توکن را کامل برمی‌گرداند', async () => {
  const s = await setup(); upstreamImpl = async () => new Response('{}', { status: 500 });
  assert.equal((await s.call('/api/chat', { body: msg() })).status, 502);
  const u = s.DB.raw.prepare('SELECT * FROM usage_daily').get(); assert.equal(u.prompt_tokens + u.completion_tokens + u.requests, 0);
  assert.equal(s.DB.raw.prepare('SELECT tokens FROM usage_monthly').get()?.tokens ?? 0, 0);
});
await t('مورد ۲۷: بدنه‌ی بزرگ‌تر از سقف در همه‌ی endpointها → 413 (حتی بدون content-length)', async () => {
  const s = await setup({}, { EVENTS_ENABLED: 'true' });
  for (const [path, key] of [['/api/chat', 'chat'], ['/api/reports', 'reports'], ['/api/events', 'events']]) {
    const r = await s.call(path, { body: { junk: 'x'.repeat(BODY_LIMITS[key]) } }); assert.equal(r.status, 413, path); assert.equal((await r.json()).error, 'too_large');
  }
  const stream = new ReadableStream({ start(c) { for (let i = 0; i < 20; i++) c.enqueue(new Uint8Array(1024)); c.close(); } });
  const r = await worker.fetch(new Request('https://x.test/api/reports', { method: 'POST', body: stream, duplex: 'half' }), s.env); assert.equal(r.status, 413);
  assert.equal(upstreamCalls.length, 0);
});
const PERSONAL_TABLES = ['usage_daily', 'reports', 'votes', 'events'];
function seed(db, u, when = Date.now()) {
  const day = new Date(when).toISOString().slice(0, 10);
  db.prepare('INSERT INTO usage_daily (user_id, day) VALUES (?, ?)').run(u, day);
  db.prepare("INSERT INTO reports (user_id, content_type, content_id, kind, message, created_at) VALUES (?, 'fact', 'PY1-001', 'typo', 'x', ?)").run(u, when);
  db.prepare("INSERT INTO votes (user_id, fact_id, updated_at) VALUES (?, ?, ?)").run(u, 'PY1-001' + when, when);
  db.prepare("INSERT INTO events (user_id, type, created_at) VALUES (?, 'app_open', ?)").run(u, when);
  for (const [k, b] of [[`user:${u}`, `m:${Math.floor(when / 60000)}`], [`rep:${u}`, `d:${day}`]]) db.prepare('INSERT INTO rate_window (key, bucket, n) VALUES (?, ?, 1)').run(k, b);
}
const count = (db, tb) => db.prepare(`SELECT COUNT(*) c FROM ${tb}`).get().c;
await t('مورد ۲۷: حذف کاربر همه‌ی جدول‌های دارای user_id را پاک می‌کند و دیگران می‌مانند', async () => {
  const { DB: { raw } } = await setup(); seed(raw, 'u1'); seed(raw, 'u2');
  const withUser = raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(x => x.name).filter(n => raw.prepare(`PRAGMA table_info(${n})`).all().some(c => c.name === 'user_id'));
  assert.deepEqual(withUser.sort(), [...PERSONAL_TABLES].sort(), 'جدول تازه‌ی دارای user_id ← trigger و این تست را به‌روز کن');
  raw.prepare("DELETE FROM users WHERE id = 'u1'").run();
  for (const tb of PERSONAL_TABLES) assert.deepEqual(raw.prepare(`SELECT user_id FROM ${tb}`).all().map(r => r.user_id), ['u2'], tb);
  assert.deepEqual(raw.prepare('SELECT key FROM rate_window ORDER BY key').all().map(r => r.key), ['rep:u2', 'user:u2']);
});
await t('مورد ۲۷: پاک‌سازی روزانه فقط داده‌ی کهنه‌تر از مدت نگهداری را حذف می‌کند', async () => {
  const s = await setup(); const { raw } = s.DB; const now = Date.now(), ago = d => now - d * 86400000;
  seed(raw, 'new', now); seed(raw, 'mid', ago(100)); seed(raw, 'old', ago(400));
  await purgeOld(s.env, now);
  const who = tb => raw.prepare(`SELECT user_id FROM ${tb} ORDER BY user_id`).all().map(r => r.user_id);
  assert.deepEqual(who('usage_daily'), ['new']); assert.deepEqual(who('events'), ['new']); assert.deepEqual(who('reports'), ['mid', 'new']);
  assert.equal(count(raw, 'rate_window'), 2); assert.equal(count(raw, 'users'), 1);
  assert.match(fs.readFileSync('features/settings.js', 'utf8'), /آمار مصرف ۹۰ روز و گزارش خطا ۳۶۵ روز/);
  assert.deepEqual([RETENTION_DAYS.usage, RETENTION_DAYS.reports], [90, 365]);
});
await t('مورد ۳۲: گزارش CSP فقط لاگ می‌شود (بدون query/ذخیره) و سقف حجم دارد', async () => {
  const s = await setup(); const logs = []; const orig = console.log; console.log = (...a) => logs.push(a.join(' '));
  try {
    const body = { 'csp-report': { 'effective-directive': 'script-src', 'blocked-uri': 'https://evil.test/a.js?k=SECRET', 'document-uri': 'https://x.test/index.html?t=SECRET', 'script-sample': 'SECRET' } };
    assert.equal((await s.call('/api/csp-report', { body, auth: false, headers: { 'content-type': 'application/csp-report' } })).status, 204);
  } finally { console.log = orig; }
  assert.deepEqual(JSON.parse(logs.at(-1)), { evt: 'csp', dir: 'script-src', blocked: 'https://evil.test', path: '/index.html' });
  assert.ok(!logs.join('').includes('SECRET'));
  assert.equal((await s.call('/api/csp-report', { body: { junk: 1 }, auth: false })).status, 400);
  assert.equal((await s.call('/api/csp-report', { body: { junk: 'x'.repeat(BODY_LIMITS.csp) }, auth: false })).status, 413);
  assert.equal(count(s.DB.raw, 'events'), 0);
});
console.log(`\n${pass} passed`);
