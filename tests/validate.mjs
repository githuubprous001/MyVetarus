import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
let pass = 0; const t = async (n, f) => { try { await f(); pass++; console.log('  ✓', n); } catch (e) { console.error('  ✗', n, '\n   ', e.message); process.exitCode = 1; } };
const SRC = path.resolve('.'); const SCRIPT = path.join(SRC, 'scripts/validate-content.mjs');

const { PHYSIO1_FACTS: FIXED } = await import(pathToFileURL(path.join(SRC, 'tests/fixtures/legacy-physio1/physio1.facts.js')).href);
const FIXTURE_LOCK = Object.fromEntries(FIXED.facts.map(f => [f.id, { hash: f.contentHash, rev: f.rev, ...(f.hashAliases?.length ? { aliases: f.hashAliases } : {}) }]));

function sandbox(mutate) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-'));
  fs.mkdirSync(path.join(d, 'data')); fs.mkdirSync(path.join(d, 'content'));
  fs.copyFileSync(path.join(SRC, 'data/courses.js'), path.join(d, 'data/courses.js'));
  for (const f of ['physio1.js', 'physio1.facts.js']) fs.copyFileSync(path.join(SRC, 'tests/fixtures/legacy-physio1', f), path.join(d, 'data', f));
  // قالب قدیمی md→js فقط در این sandbox
  edit(d, 'data/courses.js', s => s.replace("prefix:'Phy', factPrefix:'Phy', idStyle:'field', abbrObject:true, content:{ dir:'./data/lessons/physio1/' }", "prefix:'PY1', factPrefix:'PY1', content:{ dir:'./data/lessons/physio1/', terms:'./data/physio1.js', facts:'./data/physio1.facts.js' }"));
  // قفل آزمایشی از همان نسخه‌ی ثابت ساخته می‌شود (نه از چکیده‌های زنده)؛ تا اصلاح تأییدشده‌ی محتوای فعلی این تست را قرمز نکند
  const lock = JSON.parse(fs.readFileSync(path.join(SRC, 'content-lock.json'), 'utf8'));
  lock.courses.physio1.facts = FIXTURE_LOCK;
  delete lock.courses.physio1.terms; delete lock.courses.physio1.retired;   // نسخه‌ی ثابت شناسه‌های قالب قدیم دارد
  fs.writeFileSync(path.join(d, 'content-lock.json'), JSON.stringify(lock, null, 1));
  fs.cpSync(path.join(SRC, 'data/lessons'), path.join(d, 'data/lessons'), { recursive: true });   // درس‌های JSON (فیزیولوژی ۲ و ۳ و …)
  fs.writeFileSync(path.join(d, 'package.json'), '{"type":"module"}');
  mutate?.(d);
  const r = spawnSync('node', [SCRIPT, ...(mutate?.args || [])], { cwd: d, encoding: 'utf8' });
  return { r, out: r.stdout, rep: JSON.parse(fs.readFileSync(path.join(d, 'reports/validate.json'), 'utf8')), d };
}
const codes = x => x.rep.findings.filter(f => f.sev === 'E').map(f => f.code);
const edit = (d, f, fn) => { const p = path.join(d, f); fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8'))); };

console.log('validate-content');
await t('محتوای فعلی: ۰ خطا و سطح R3', () => { const x = sandbox(); assert.equal(x.r.status, 0, x.out); assert.equal(x.rep.summary.find(s => s.id === 'physio1').level, 3); });
await t('L06: terms به ID ناموجود', () => { const x = sandbox(d => edit(d, 'data/physio1.facts.js', s => s.replace(/"PY1-T0\d\d"/, '"PY1-T999"'))); assert.ok(codes(x).includes('L06')); assert.equal(x.r.status, 1); });
await t('L07: ID اصطلاح تکراری', () => { const x = sandbox(d => edit(d, 'data/physio1.js', s => s.replace("id:'PY1-T002'", "id:'PY1-T001'"))); assert.ok(codes(x).includes('L07')); });
await t('L11: فایل مانیفست ناموجود', () => { const x = sandbox(d => fs.unlinkSync(path.join(d, 'data/physio1.facts.js'))); assert.ok(codes(x).includes('L11')); });
await t('L13: reviewStatus نامعتبر', () => { const x = sandbox(d => edit(d, 'data/physio1.facts.js', s => s.replace('"level": "basic",', '"level": "basic", "reviewStatus": "bogus",'))); assert.ok(codes(x).includes('L13')); });
await t('L16: سؤال تکراری', () => {
  const x = sandbox(d => edit(d, 'data/physio1.facts.js', s => { const m = s.match(/"q": "[^"]+"/g); return s.replace(m[1], m[0]); }));
  assert.ok(codes(x).includes('L16'));
});
await t('L36/L10: ready بدون سطح کافی (اصطلاح‌ها و داستان حذف شود)', () => {
  const x = sandbox(d => edit(d, 'data/courses.js', s => s.replace("terms:'./data/physio1.js', ", '')));
  assert.ok(codes(x).includes('L36'), x.out);
});
await t('L14: ناهمخوانی با content-lock', () => {
  const x = sandbox(d => edit(d, 'content-lock.json', s => s.replace(/"hash": "[^"]+"/, '"hash": "deadbeef"')));
  assert.ok(codes(x).includes('L14'));
});
await t('--release: L08 هشدار می‌ماند (الزامی نیست)', () => {
  const mut = d => {}; mut.args = ['--release'];
  const x = sandbox(mut); assert.ok(!codes(x).includes('L08')); assert.ok(x.rep.findings.some(f => f.code === 'L08' && f.sev === 'W'));
});

console.log('review-sample');
for (const sub of ['physio1', 'physio2', 'physio3']) await t(`برگه‌ی بازبینی ${sub} از درس JSON ساخته می‌شود`, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rs-'));
  fs.cpSync(path.join(SRC, 'data/lessons'), path.join(d, 'data/lessons'), { recursive: true });
  const r = spawnSync('node', [path.join(SRC, 'scripts/review-sample.mjs'), sub], { cwd: d, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const md = fs.readFileSync(path.join(d, `reports/${sub}.review-sample.md`), 'utf8');
  assert.ok((md.match(/^### /gm) || []).length >= 30);
  assert.doesNotMatch(md, /undefined|\[object Object\]/);
  assert.match(md, /\*\*منبع:\*\* \S/);
});
console.log(`\n${pass} passed`);

console.log('readiness-gate');
const GATE = path.join(SRC, 'scripts/readiness-gate.mjs'), VALID = SCRIPT;
function gateBox(mutate) {
  const x = sandbox(); const d = x.d;
  fs.mkdirSync(path.join(d, 'reports'), { recursive: true }); fs.mkdirSync(path.join(d, 'content/physio1'), { recursive: true }); fs.mkdirSync(path.join(d, 'scripts'));
  fs.copyFileSync(path.join(SRC, 'data/precache.json'), path.join(d, 'data/precache.json'));
  edit(d, 'data/precache.json', s => { const pc = JSON.parse(s); pc.data.push('./data/physio1.js', './data/physio1.facts.js'); return JSON.stringify(pc); });
  fs.writeFileSync(path.join(d, 'reports/physio1.lint.json'), JSON.stringify({ warnings: [], errors: [] }));
  mutate?.(d);
  const r = spawnSync('node', [GATE, '--sub', 'physio1', ...(mutate?.args || [])], { cwd: d, encoding: 'utf8' });
  return { r, d, out: r.stdout };
}
// اصطلاح‌های بی‌چکیده از خودِ محتوای فعلی خوانده می‌شوند (نه فهرست ثابت) تا با عوض‌شدن چکیده‌ها یا اصطلاح‌ها این تست خراب نشود
const { PHYSIO1: P1 } = await import(pathToFileURL(path.join(SRC, 'tests/fixtures/legacy-physio1/physio1.js')).href);
const { PHYSIO1_FACTS: F1 } = await import(pathToFileURL(path.join(SRC, 'tests/fixtures/legacy-physio1/physio1.facts.js')).href);
const linkedTerms = new Set(F1.facts.flatMap(f => f.terms || []));
const UNCOVERED = P1.terms.map(x => x.id).filter(id => !linkedTerms.has(id));
const resolveAll = d => { if (UNCOVERED.length) edit(d, 'data/physio1.js', s => s.replace(new RegExp(`(\\{ id:'(?:${UNCOVERED.join('|')})',)`, 'g'), "$1 curriculumRole:'extended',")); };
const attest = (d, o = {}) => fs.writeFileSync(path.join(d, 'content/physio1/READINESS.json'), JSON.stringify({ sample30: { done: true, errorsFound: 2, errorsFixed: 2 }, sensitive: { mode: 'self_reviewed' }, manualSession10: true, lessonSpecific: true, ...o }));
await t('gate: وضعیت فعلی (بدون گواهی انسانی) رد می‌شود؛ اصطلاح بی‌چکیده مانع نیست', () => { const g = gateBox(); assert.equal(g.r.status, 1); assert.match(g.out, /READINESS\.json/); assert.doesNotMatch(g.out, /L08/); });
await t('gate: همه‌ی شرایط برقرار → عبور؛ --promote فقط status را عوض می‌کند', () => {
  const m = d => { resolveAll(d); attest(d); }; m.args = ['--promote'];
  const g = gateBox(m); assert.equal(g.r.status, 0, g.out); assert.match(fs.readFileSync(path.join(g.d, 'data/courses.js'), 'utf8'), /id:'physio1'.*status:'ready'/);
});
await t('gate: خطای نمونه‌ی ۳۰تایی اصلاح‌نشده → رد', () => { const m = d => { resolveAll(d); attest(d, { sample30: { done: true, errorsFound: 3, errorsFixed: 1 } }); }; assert.equal(gateBox(m).r.status, 1); });
await t('gate: هشدار منبع L04 → رد', () => {
  const m = d => { resolveAll(d); attest(d); fs.writeFileSync(path.join(d, 'reports/physio1.lint.json'), JSON.stringify({ warnings: [{ code: 'L04' }] })); }; assert.equal(gateBox(m).r.status, 1);
});
const CI = fs.readFileSync(path.join(SRC, '.github/workflows/ci.yml'), 'utf8');
await t('CI: مقدار name/run که «: » دارد داخل گیومه است (وگرنه GitHub فایل را نمی‌خواند)', () => {
  const bad = CI.split('\n').filter(l => /^\s*(- )?(name|run): [^"'|>].*: /.test(l)); assert.deepEqual(bad, []);
});
await t('CI: تست مرورگری فقط دستی است (فهرست انتخابی یا کامل) و نسخه‌ی Playwright ثابت است', () => {
  assert.match(CI, /if: github\.event_name == 'workflow_dispatch' && /);
  assert.match(CI, /python3 tests\/e2e\/run_all\.py --only "\$TESTS"/);
  assert.match(CI, /make e2e-all/);
  assert.match(CI, /pip install playwright==\d+\.\d+\.\d+ /);
});
await t('مورد ۳۲: _headers تازه است؛ CSP فقط گزارشی و هر اسکریپت درون‌خطی هش دارد', async () => {
  const { buildHeaders, inlineScriptHashes, PAGES } = await import('../scripts/build-headers.mjs');
  const h = fs.readFileSync('_headers', 'utf8'); assert.equal(h, buildHeaders(), 'make build لازم است');
  assert.match(h, /Content-Security-Policy-Report-Only: /); assert.doesNotMatch(h, /Content-Security-Policy:/);
  const scripts = PAGES.flatMap(f => inlineScriptHashes(fs.readFileSync(f, 'utf8'))); assert.equal(scripts.length, 4);
  for (const x of scripts) assert.ok(h.includes(x));
  assert.ok(h.split('\n').every(l => l.length <= 2000), 'سقف طول خط Cloudflare Pages');
});
// ── اجراکننده‌ی e2e: انتخاب فایل‌ها (رفتاری؛ ‎--list تست مرورگری اجرا نمی‌کند) ──
const runner = (...args) => {
  const r = spawnSync('python3', [path.join(SRC, 'tests/e2e/run_all.py'), '--list', ...args], { encoding: 'utf8' });
  return { code: r.status, files: r.stdout.split('\n').filter(Boolean).map(f => f.replace(/\.py$/, '')), err: r.stderr };
};
const ALL_E2E = fs.readdirSync(path.join(SRC, 'tests/e2e')).filter(f => f.endsWith('.py') && !['harness.py', 'run_all.py'].includes(f)).map(f => f.slice(0, -3)).sort();
await t('e2e: فهرست کامل همه‌ی فایل‌های تست را دقیقاً یک بار دارد', () => {
  const r = runner(); assert.equal(r.code, 0, r.err); assert.deepEqual([...r.files].sort(), ALL_E2E);
});
await t('e2e: فقط فایل‌های خواسته‌شده انتخاب می‌شوند (فاصله، .py و تکرار مجاز)', () => {
  assert.deepEqual(runner('--only', 'smoke').files, ['smoke']);
  assert.deepEqual(runner('--only', ' v65414 , v6549.py,v6549').files, ['v6549', 'v65414']);
});
await t('e2e: ورودی خالی، فاصله یا ویرگول خطاست (نه سبزِ کاذب)', () => {
  for (const x of ['', '  ', ',', ' , ']) { const r = runner('--only', x); assert.notEqual(r.code, 0, JSON.stringify(x)); assert.deepEqual(r.files, []); }
});
await t('e2e: نام ناشناخته، حتی کنار نام درست، کل اجرا را رد می‌کند', () => {
  const r = runner('--only', 'smoke,v0000'); assert.notEqual(r.code, 0); assert.match(r.err, /v0000/); assert.deepEqual(r.files, []);
});
await t('e2e: هر فایل در جدول TEST-MAP هست و هر نام جدول وجود دارد', () => {
  const md = fs.readFileSync(path.join(SRC, 'docs/TEST-MAP.md'), 'utf8');
  const section = md.split('## تست مرورگری')[1].split('\n## ')[0];
  const names = new Set(section.split('\n').filter(l => l.startsWith('|')).flatMap(l => [...(l.split('|')[2] || '').matchAll(/`([^`]+)`/g)].flatMap(m => m[1].split(','))).filter(n => n !== 'tests'));
  assert.deepEqual([...names].sort(), ALL_E2E);
});
await t('CI: push فقط روی work و لاگ e2e هنگام شکست آپلود می‌شود', () => {
  assert.match(CI, /push:\n\s+branches: \[work\]/);
  assert.match(CI, /if: failure\(\) \|\| cancelled\(\)\n\s+uses: actions\/upload-artifact@/);
});
// ── اجراکننده‌ی e2e: رفتار اجرا (کپی run_all.py با فایل‌های ساختگی و سریع؛ مرورگر لازم نیست) ──
const fakeRunner = files => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-')); const dir = path.join(d, 'tests/e2e');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(SRC, 'tests/e2e/run_all.py'), path.join(dir, 'run_all.py'));
  fs.writeFileSync(path.join(d, 'Makefile'), 'e2e:\n\t' + Object.keys(files).map(n => `python3 tests/e2e/${n}.py`).join(' && ') + '\n');
  for (const [n, code] of Object.entries(files)) fs.writeFileSync(path.join(dir, n + '.py'), 'import os, subprocess, sys, time\n' + code + '\n');
  const logdir = path.join(d, 'logs');
  return { d, args: (...a) => [path.join(dir, 'run_all.py'), '--logdir', logdir, ...a], log: n => fs.readFileSync(path.join(logdir, n + '.log'), 'utf8') };
};
const statusOf = (out, n) => out.match(new RegExp(`^${n}\\.py\\s+(\\w+)\\s+PASS (\\d+)\\s+FAIL (\\d+)`, 'm'))?.slice(1).join(' ');
const alive = pid => { try { return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch { return false; } };
const until = async (cond, ms = 10000) => { const end = Date.now() + ms; while (!cond()) { if (Date.now() > end) return false; await new Promise(r => setTimeout(r, 50)); } return true; };
// چاپ بدون flush و بعد گیرکردن؛ یک پردازش فرزند هم می‌سازد (مثل مرورگر) تا بسته‌شدنش سنجیده شود
const HANG = "print('PASS before hang')\nprint('stderr line', file=sys.stderr)\nchild = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)'])\nwith open('pids', 'w') as f: f.write(f'{os.getpid()} {child.pid}')\ntime.sleep(60)";
const pidsOf = d => { try { return fs.readFileSync(path.join(d, 'pids'), 'utf8').split(' ').map(Number).filter(Boolean); } catch { return []; } };
const killLeft = d => { for (const pid of pidsOf(d)) if (alive(pid)) process.kill(pid, 'SIGKILL'); };

const FAKE = fakeRunner({
  f_fail: "print('PASS one')\nprint('FAIL two')\nsys.exit(1)",
  f_fail0: "print('PASS one')\nprint('  ✗ three')",
  f_crash: "print('PASS before crash')\nraise RuntimeError('boom')",
  f_hang: HANG,
  f_silent: "print('just some text')",
  f_summary: "print('PASS 0')",
  f_exit: 'sys.exit(3)',
  f_last: "print('  ✓ last')",
});
const run = spawnSync('python3', FAKE.args('--timeout', '3'), { encoding: 'utf8', timeout: 90000 });
await t('e2e اجرا: خط FAIL (حتی با کد خروج ۰) و کد خروج غیرصفر شکست است', () => {
  assert.equal(run.status, 1, run.stdout + run.stderr);
  assert.equal(statusOf(run.stdout, 'f_fail'), 'FAIL 1 1'); assert.equal(statusOf(run.stdout, 'f_fail0'), 'FAIL 1 1');
  assert.equal(statusOf(run.stdout, 'f_exit'), 'FAIL 0 0'); assert.match(run.stdout, /FAIL two/);
});
await t('e2e اجرا: crash و timeout گزارش می‌شوند', () => {
  assert.equal(statusOf(run.stdout, 'f_crash'), 'CRASH 1 0'); assert.match(run.stdout, /RuntimeError: boom/);
  assert.equal(statusOf(run.stdout, 'f_hang'), 'TIMEOUT 1 0');
});
await t('e2e اجرا: فایل بدون نتیجه‌ی PASS/FAIL، حتی با کد خروج ۰، شکست است (خط جمع‌بندی نتیجه نیست)', () => {
  assert.equal(statusOf(run.stdout, 'f_silent'), 'NORESULT 0 0'); assert.equal(statusOf(run.stdout, 'f_summary'), 'NORESULT 0 0');
  const only = spawnSync('python3', FAKE.args('--only', 'f_silent'), { encoding: 'utf8' }); assert.equal(only.status, 1, only.stdout);
});
await t('e2e اجرا: لاگ هر فایل ذخیره می‌شود و اجرای فایل‌های بعدی ادامه دارد', () => {
  assert.match(FAKE.log('f_fail'), /FAIL two/); assert.match(FAKE.log('f_crash'), /Traceback[\s\S]*boom/);
  assert.match(FAKE.log('f_hang'), /PASS before hang\nstderr line/); assert.match(FAKE.log('f_silent'), /just some text/);
  assert.equal(statusOf(run.stdout, 'f_last'), 'OK 1 0'); assert.match(FAKE.log('f_last'), /last/);
});
await t('e2e اجرا: همه سالم ← کد خروج ۰', () => {
  const r = spawnSync('python3', FAKE.args('--only', 'f_last'), { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr);
});
await t('e2e اجرا: فقط در GitHub Actions خلاصه و لاگ شکست‌ها annotation می‌شود', () => {
  const go = v => spawnSync('python3', FAKE.args('--only', 'f_fail,f_last'), { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: v } }).stdout;
  const on = go('true'); assert.match(on, /^::notice title=e2e::f_fail FAIL PASS 1 FAIL 1 .*%0Af_last OK /m);
  assert.match(on, /^::error title=f_fail\.py FAIL::two%0A.*PASS one%0AFAIL two/m); assert.doesNotMatch(on, /::error title=f_last/);
  assert.doesNotMatch(go(''), /^::/m);
});
await t('e2e اجرا: هنگام timeout پردازش تست و فرزندش بسته می‌شوند', async () => {
  try { assert.equal(pidsOf(FAKE.d).length, 2); assert.ok(await until(() => !pidsOf(FAKE.d).some(alive), 5000)); } finally { killLeft(FAKE.d); }
});
await t('e2e اجرا: لاگ همان لحظه نوشته می‌شود و با توقف اجراکننده می‌ماند و پردازش‌ها بسته می‌شوند', async () => {
  const f = fakeRunner({ f_hang: HANG });
  const p = spawn('python3', f.args(), { stdio: 'ignore' }); const done = new Promise(r => p.on('exit', r));
  try {
    const written = await until(() => { try { return pidsOf(f.d).length === 2 && /PASS before hang\nstderr line/.test(f.log('f_hang')); } catch { return false; } }, 8000);
    assert.ok(written && p.exitCode === null, 'هنگام اجرای تست، لاگ باید خروجی را داشته باشد');
    p.kill('SIGTERM'); await done;
    assert.match(f.log('f_hang'), /PASS before hang/);
    assert.ok(await until(() => !pidsOf(f.d).some(alive), 5000), 'پردازش تست یا فرزندش باز مانده');
  } finally { p.kill('SIGKILL'); killLeft(f.d); }
});
console.log(`\n${pass} passed`);
