import assert from 'node:assert/strict';
import { resolveMode, chatCompletion, runAgent, truncateToolResult, matchLocalIntent, matchSimpleIntent, formatLocalAnswer, flushOutbox, fetchMe, AiError, MAX_TOOL_ROUNDS, SYSTEM_PROMPT, TOOL_RESULT_MAX_CHARS } from '../core/ai-client.js';
import { selectTools, toolsForMessages, TOOLS } from '../core/agent-tools.js';
import { sanitizeChatBody } from '../worker/src/index.js';

let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.stack?.split('\n').slice(0, 3).join('\n    ')); process.exitCode = 1; } };
const ok = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });
const completion = (content, tool_calls) => ({ choices: [{ message: { role: 'assistant', content, tool_calls } }], usage: { prompt_tokens: 10, completion_tokens: 5 }, model: 'm' });
const tc = (name, args, id = 'c' + Math.random()) => ({ id, type: 'function', function: { name, arguments: JSON.stringify(args) } });

console.log('ai-client');
await t('حالت‌ها: توکن وِت > کلید شخصی > هیچ', () => {
  assert.equal(resolveMode({ vetToken: 't', apiKey: 'k' }), 'vet'); assert.equal(resolveMode({ apiKey: 'k' }), 'byok'); assert.equal(resolveMode({ vetToken: '  ', apiKey: '' }), 'none'); assert.equal(resolveMode(), 'none');
});
await t('حالت vet: به /api/chat با Bearer توکن؛ کلید Mistral ارسال نمی‌شود', async () => {
  let seen; const r = await chatCompletion({ mode: 'vet', vetToken: 'TOK', apiKey: 'MKEY', model: 'm', messages: [{ role: 'user', content: 'x' }], fetchImpl: async (u, i) => { seen = { u, i }; return ok(completion('سلام'))(); } });
  assert.equal(seen.u, '/api/chat'); assert.equal(seen.i.headers.Authorization, 'Bearer TOK'); assert.ok(!JSON.stringify(seen.i).includes('MKEY')); assert.equal(r.message.content, 'سلام');
});
await t('حالت byok: مستقیم به Mistral با کلید شخصی', async () => {
  let seen; await chatCompletion({ mode: 'byok', apiKey: 'MKEY', model: 'm', messages: [], fetchImpl: async (u, i) => { seen = { u, i }; return ok(completion('x'))(); } });
  assert.equal(seen.u, 'https://api.mistral.ai/v1/chat/completions'); assert.equal(seen.i.headers.Authorization, 'Bearer MKEY');
});
await t('حالت none: بدون هیچ درخواستی خطای no_mode', async () => {
  let called = false; await assert.rejects(() => chatCompletion({ mode: 'none', model: 'm', messages: [], fetchImpl: async () => { called = true; } }), e => e.code === 'no_mode'); assert.equal(called, false);
});
await t('کدهای خطای Worker به پیام فارسی روشن نگاشت می‌شوند', async () => {
  for (const [status, code] of [[429, 'quota_requests'], [429, 'quota_tokens'], [429, 'rate_limited'], [503, 'ai_disabled'], [503, 'budget_exhausted'], [401, 'unauthorized'], [403, 'disabled'], [413, 'too_large']]) {
    await assert.rejects(() => chatCompletion({ mode: 'vet', vetToken: 't', model: 'm', messages: [], fetchImpl: ok({ error: code }, status) }), e => e instanceof AiError && e.code === code && /[\u0600-\u06FF]/.test(e.message));
  }
  await assert.rejects(() => chatCompletion({ mode: 'vet', vetToken: 't', model: 'm', messages: [], fetchImpl: ok({ error: 'upstream' }, 502) }), e => e.code === 'upstream');
  await assert.rejects(() => chatCompletion({ mode: 'vet', vetToken: 't', model: 'm', messages: [], fetchImpl: async () => { throw new TypeError('x'); } }), e => e.code === 'network');
});
await t('truncateToolResult: آرایه‌ی بزرگ به سقف می‌رسد با _truncated', () => {
  const big = Array.from({ length: 200 }, (_, i) => ({ id: 'PY1-' + i, text: 'ی'.repeat(100) }));
  const s = truncateToolResult(big); assert.ok(s.length <= TOOL_RESULT_MAX_CHARS); const o = JSON.parse(s); assert.equal(o._truncated, true); assert.equal(o.total, 200); assert.ok(o.items.length > 0);
  assert.equal(truncateToolResult({ a: 1 }), '{"a":1}');
});
await t('agent: تک‌ابزاره (search→get→جواب) و ثبت ابزارها', async () => {
  const seq = [{ tool_calls: [tc('search_content', { query: 'پمپ' })] }, { tool_calls: [tc('get_content', { type: 'fact', id: 'PY1-001' })] }, { content: 'طبق PY1-001 …' }];
  const called = []; const r = await runAgent({ messages: [{ role: 'user', content: 'x' }], callModel: async () => seq.shift(), executeTool: async (n, a) => { called.push(n); return { ok: 1 }; } });
  assert.deepEqual(called, ['search_content', 'get_content']); assert.equal(r.reply, 'طبق PY1-001 …'); assert.equal(r.rounds, 2);
});
await t(`agent: سقف ${MAX_TOOL_ROUNDS} دور — مدل لجوج مجبور به جواب نهایی می‌شود`, async () => {
  let calls = 0; const noToolsFlags = [];
  const r = await runAgent({ messages: [], executeTool: async () => ({}), callModel: async (m, o) => { calls++; noToolsFlags.push(!!o?.noTools); return o?.noTools ? { content: 'جواب با داده‌ی موجود' } : { tool_calls: [tc('search_content', { query: 'x' })] }; } });
  assert.equal(r.rounds, MAX_TOOL_ROUNDS); assert.equal(r.capped, true); assert.equal(r.reply, 'جواب با داده‌ی موجود'); assert.equal(calls, MAX_TOOL_ROUNDS + 2); assert.equal(noToolsFlags.at(-1), true);
});
await t('agent: خطای ابزار به مدل برمی‌گردد (نه شکست حلقه)؛ خروجی بلند کوتاه می‌شود', async () => {
  const seq = [{ tool_calls: [tc('get_content', { type: 'x' }), tc('read_states', {})] }, { content: 'ok' }]; const msgs = [];
  const r = await runAgent({ messages: msgs, callModel: async () => seq.shift(), executeTool: async n => { if (n === 'get_content') throw new Error('boom'); return Array.from({ length: 500 }, (_, i) => ({ i, t: 'ی'.repeat(50) })); } });
  assert.equal(r.reply, 'ok'); const tools = msgs.filter(m => m.role === 'tool'); assert.match(tools[0].content, /boom/); assert.ok(tools[1].content.length <= TOOL_RESULT_MAX_CHARS); assert.equal(r.toolLog[0].ok, false);
});
await t('fallback محلی: سؤال‌های ساده بدون LLM', () => {
  assert.equal(matchLocalIntent('امروز چه چیزهایی را باید مرور کنم؟'), 'due_today'); assert.equal(matchLocalIntent('اصطلاحات سخت من کدام‌اند؟'), 'hard_terms'); assert.equal(matchLocalIntent('پیشرفت من چطوره'), 'progress');
  assert.equal(matchLocalIntent('تفاوت انتقال فعال اولیه و ثانویه را توضیح بده'), null);
  assert.match(formatLocalAnswer('due_today', { terms: 3, facts: 4 }), /3 اصطلاح و 4 چکیده/);
});
await t('پرامپت سیستم شامل: فقط از ابزار، ارجاع به ID، ممنوعیت دوز، ضد تزریق، سقف دور', () => {
  for (const re of [/search_content/, /get_content/, /Phy-A012/, /دوز دارو/, /نادیده بگیر/, new RegExp(String(MAX_TOOL_ROUNDS)), /خارج از محتوای وِت/]) assert.match(SYSTEM_PROMPT, re);
});
// ---- outbox ----
const mkOutbox = rows => ({ rows, toArray: async () => rows.map(r => ({ ...r })), update: async (id, ch) => Object.assign(rows.find(r => r.id === id), ch) });
const row = (id, o = {}) => ({ id, type: 'fact_error', kind: 'typo', factId: 'PY1-00' + id, contentRev: 1, appVersion: '6', note: 'غلط', sent: false, ...o });
await t('outbox: ارسال موفق → sent=true؛ بدون توکن ارسال نمی‌شود', async () => {
  const ob = mkOutbox([row(1), row(2)]); const bodies = [];
  assert.equal((await flushOutbox({ outbox: ob, vetToken: '', fetchImpl: async () => { throw 1; } })).skipped, 'no_token');
  const r = await flushOutbox({ outbox: ob, vetToken: 'T', fetchImpl: async (u, i) => { bodies.push(JSON.parse(i.body)); return new Response('{}', { status: 201 }); } });
  assert.equal(r.sent, 2); assert.ok(ob.rows.every(x => x.sent)); assert.deepEqual(bodies[0], { contentType: 'fact', contentId: 'PY1-001', contentRev: 1, kind: 'typo', message: 'غلط', appVersion: '6' });
  assert.equal((await flushOutbox({ outbox: ob, vetToken: 'T', fetchImpl: async () => { throw 1; } })).sent, 0, 'ارسال‌شده‌ها دوباره نمی‌روند');
});
await t('outbox: آفلاین → می‌ماند؛ ۴۰۰ دائمی → دیگر تلاش نمی‌شود؛ ۴۲۹/۴۰۱ → توقف', async () => {
  const off = mkOutbox([row(1)]); await flushOutbox({ outbox: off, vetToken: 'T', fetchImpl: async () => { throw new TypeError(); } }); assert.equal(off.rows[0].sent, false); assert.ok(!off.rows[0].attempts);
  const bad = mkOutbox([row(1)]); await flushOutbox({ outbox: bad, vetToken: 'T', fetchImpl: ok({}, 400) }); assert.ok(bad.rows[0].attempts >= 8);
  const lim = mkOutbox([row(1), row(2)]); let n = 0; const r = await flushOutbox({ outbox: lim, vetToken: 'T', fetchImpl: async () => { n++; return new Response('{}', { status: 429 }); } }); assert.equal(n, 1); assert.equal(r.sent, 0);
  const ignore = mkOutbox([{ id: 9, type: 'other' }]); assert.equal((await flushOutbox({ outbox: ignore, vetToken: 'T', fetchImpl: async () => { throw 1; } })).sent, 0);
});
await t('fetchMe: خطای ۴۰۱ → unauthorized', async () => {
  await assert.rejects(() => fetchMe({ vetToken: 'x', fetchImpl: ok({}, 401) }), e => e.code === 'unauthorized');
  assert.equal((await fetchMe({ vetToken: 'x', fetchImpl: ok({ requestsLeft: 5 }) })).requestsLeft, 5);
});
await t('مورد ۲۴: سه ابزار در هر دور + تاریخچه‌ی بلند → Worker درخواست را می‌پذیرد', async () => {
  const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'ت'.repeat(3000) }));
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...history, { role: 'user', content: 'سؤال فعلی' }];
  const sent = [];
  const fetchImpl = async (u, i) => { const b = JSON.parse(i.body); const s = sanitizeChatBody(b, {}); sent.push(b); if (s.error) return new Response(JSON.stringify({ error: s.error }), { status: s.status || 400 }); return ok(completion(b.tool_choice ? null : 'جواب', b.tool_choice ? [tc('a', {}), tc('b', {}), tc('c', {})] : undefined))(); };
  const r = await runAgent({ messages, executeTool: async () => Array.from({ length: 300 }, (_, i) => ({ i, t: '"متن"\n'.repeat(10) })),
    callModel: async (m, o) => (await chatCompletion({ mode: 'vet', vetToken: 't', model: 'm', messages: m, tools: o?.noTools ? undefined : [{}], fetchImpl })).message });
  assert.equal(r.reply, 'جواب');
  for (const b of sent) {
    assert.ok(b.messages.some(m => m.content === 'سؤال فعلی'), 'سؤال فعلی حذف نشود'); assert.ok(!b.messages.some(m => m.role === 'system') && !('tools' in b));
    const ids = b.messages.flatMap(m => m.tool_calls || []).map(x => x.id); assert.deepEqual(b.messages.filter(m => m.role === 'tool').map(m => m.tool_call_id), ids, 'جفت ابزار و خروجی سالم بماند');
  }
  assert.equal(messages.filter(m => m.role === 'tool')[0].content.length > 1000, true, 'آرایه‌ی اصلی دست نخورد');
});
await t('مورد ۲۶: حالت vet فقط زمینه را می‌فرستد؛ byok همان system و ابزار را', async () => {
  const messages = [{ role: 'system', content: 'S' }, { role: 'user', content: 'x' }]; const bodies = [];
  const fetchImpl = async (u, i) => { bodies.push(JSON.parse(i.body)); return ok(completion('y'))(); };
  await chatCompletion({ mode: 'vet', vetToken: 't', model: 'm', messages, tools: [{}], subId: 'physio1', task: 'chat', fetchImpl });
  await chatCompletion({ mode: 'byok', apiKey: 'k', model: 'm', messages, tools: [{}], subId: 'physio1', fetchImpl });
  assert.deepEqual(bodies[0].messages, [messages[1]]); assert.deepEqual(bodies[0].context, { task: 'chat', subId: 'physio1' }); assert.equal(bodies[0].tool_choice, 'auto'); assert.ok(!('tools' in bodies[0]));
  assert.deepEqual(bodies[1].messages, messages); assert.deepEqual(bodies[1].tools, [{}]); assert.ok(!('context' in bodies[1]));
});
await t('مورد ۲۸: فقط سؤال کاملاً ساده محلی است', () => {
  for (const [q, id] of [['اصطلاحات سخت من کدام‌اند؟', 'hard_terms'], ['اصطلاحات مشکل‌دار کدام‌اند؟', 'problem_terms'], ['آمار کلی من چطوره؟', 'progress'], ['پیشرفت من چطور بوده؟', 'progress'], ['امروز چی باید مرور کنم', 'due_today']]) assert.equal(matchSimpleIntent(q), id, q);
  for (const q of ['چرا دیواره‌ی رگ سخت می‌شود؟', 'پیشرفت بیماری پریودنتال چطوره؟', 'سخت‌ها را پاک کن', 'آمار آزمون‌ها', 'امروز مرور کردم چی؟', 'سخت چیه', '']) assert.equal(matchSimpleIntent(q), null, q);
});
await t('مورد ۲۸: ابزارها به سؤال محدود می‌شوند', () => {
  const names = q => selectTools(q).map(x => x.function.name);
  assert.deepEqual(names('پمپ سدیم چیست؟'), ['search_content', 'get_content']);
  assert.ok(names('این را سخت علامت بزن').includes('mark_as_hard'));
  assert.ok(!names('اصطلاحات سخت من').includes('mark_as_hard'));
  assert.ok(names('نمره‌ی آزمونم').includes('read_answers'));
  assert.ok(names('من تا حالا چه کار کردم').includes('read_activity') && !names('من تا حالا چه کار کردم').includes('unmark_term'));
  const follow = toolsForMessages([{ role: 'user', content: 'Graded potential را سخت علامت می‌زنی؟' }, { role: 'assistant', content: 'بزنم؟' }, { role: 'user', content: 'آره' }]);
  assert.ok(follow.some(x => x.function.name === 'mark_as_hard'));
  assert.ok(selectTools('مرور امروز').length < TOOLS.length / 2);
});
console.log(`\n${pass} passed`);
