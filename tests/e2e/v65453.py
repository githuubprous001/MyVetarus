"""V6.5.4.53 — ارتقای دو‌نسخه‌ای با Service Worker واقعی. اجرا: python3 tests/e2e/v65453.py

فهرست بخش‌ها:
  ۱) ساخت دو نسخه از درخت فعلی  ۲) سرور (خاموشی واقعی = آفلاین)  ۳) کمک‌ها
  ۴) ایستا: Dexie و precache     ۵) سناریوها (نپذیرفتن، پذیرفتن، نصب ناقص، ریدایرکت، دکمه‌های توسعه‌دهنده، admin)
  ۶) داده‌ی کاربر (IndexedDB و localStorage) قبل و بعد ارتقا

برخلاف harness.py (که service_workers='block' دارد) اینجا SW واقعی ثبت می‌شود. «نسخه‌ی تازه» نسبت به درخت فعلی:
یک ماژول جابه‌جا شده، یک CSS تازه، تغییر در یک فایل داده، نشانگر در app.js و admin.html، و precache دوباره ساخته شده است.
نیاز: node (برای build-precache) و vendor/dexie.min.js.
"""
import http.server, socketserver, threading, os, sys, re, json, time, shutil, tempfile, posixpath, subprocess, traceback
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MOVED_FROM, MOVED_TO = 'features/help.js', 'features/help/panel.js'
NEW_CSS = 'styles/e2e-upgrade.css'

# ───────────── ۱) ساخت دو نسخه ─────────────
def read(d, f): return open(os.path.join(d, f), encoding='utf-8').read()
def write(d, f, s):
    os.makedirs(os.path.dirname(os.path.join(d, f)), exist_ok=True)
    open(os.path.join(d, f), 'w', encoding='utf-8').write(s)

def build(d):
    r = subprocess.run(['node', 'scripts/build-precache.mjs'], cwd=d, capture_output=True, text=True)
    assert r.returncode == 0, 'build-precache: ' + r.stderr + r.stdout

def copy_tree(dst):
    shutil.copytree(ROOT, dst, ignore=shutil.ignore_patterns('tests', 'docs', '__pycache__', '.git', 'worker', '.github'))

def make_versions(tmp):
    old, new = os.path.join(tmp, 'old'), os.path.join(tmp, 'new')
    copy_tree(old); build(old)
    copy_tree(new)
    body = read(new, MOVED_FROM)
    body = re.sub(r"(from\s*['\"])(\.\.?/)", lambda m: m[1] + ('../' if m[2] == './' else '../../'), body)
    write(new, MOVED_TO, body); os.remove(os.path.join(new, MOVED_FROM))
    app = read(new, 'app.js')
    assert app.count(f"'./{MOVED_FROM}'") == 1, 'import ماژول جابه‌جاشده در app.js پیدا نشد'
    write(new, 'app.js', "document.documentElement.dataset.e2eBuild = 'new';\n" + app.replace(f"'./{MOVED_FROM}'", f"'./{MOVED_TO}'"))
    write(new, NEW_CSS, ':root { --e2e-new: 1; }\n')
    write(new, 'index.html', read(new, 'index.html').replace('<!-- styles:end -->', f'<link rel="stylesheet" href="./{NEW_CSS}">\n<!-- styles:end -->'))
    write(new, 'data/topics.js', read(new, 'data/topics.js') + '\n// e2e: نسخه‌ی تازه‌ی داده\n')
    write(new, 'admin.html', read(new, 'admin.html').replace('<body', '<body data-e2e="new"', 1))
    build(new)
    return old, new

# ───────────── ۲) سرور ─────────────
class Server:
    def __init__(self): self.root, self.redirect_index, self.port, self.srv = None, False, 0, None
    def up(self):
        outer = self
        class H(http.server.SimpleHTTPRequestHandler):
            def __init__(s, *a, **k): super().__init__(*a, directory=outer.root, **k)
            def log_message(s, *a): pass
            def send_head(s):
                if outer.redirect_index and s.path.split('?')[0] == '/index.html':
                    s.send_response(308); s.send_header('Location', './'); s.send_header('Content-Length', '0'); s.end_headers(); return None
                del s.headers['If-Modified-Since']   # هر انتشار با محتوای واقعی (200)، نه 304 بر پایه‌ی تاریخ فایل
                return super().send_head()
            def end_headers(s): s.send_header('Cache-Control', 'no-cache'); super().end_headers()
        class T(socketserver.ThreadingTCPServer):
            allow_reuse_address = True; daemon_threads = True
            def handle_error(s, *a): pass   # قطع اتصال هنگام نصب ناقص طبیعی است
        self.srv = T(('127.0.0.1', self.port), H); self.port = self.srv.server_address[1]
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
    def down(self):
        if self.srv: self.srv.shutdown(); self.srv.server_close(); self.srv = None
    @property
    def url(self): return f'http://127.0.0.1:{self.port}/'

# ───────────── ۳) کمک‌ها ─────────────
def check(cond, msg):
    if not cond: raise AssertionError(msg)

class World:
    """یک مرورگر تازه + سرور روی نسخه‌ی قدیم."""
    def __init__(self, browser, old, redirect=False):
        self.srv = Server(); self.srv.root = old; self.srv.redirect_index = redirect; self.srv.up()
        self.ctx = browser.new_context(viewport={'width': 390, 'height': 800})
        self.bad = []
        self.page = self.new_page()
    def new_page(self):
        p = self.ctx.new_page()
        p.on('response', lambda r: r.status >= 400 and self.bad.append(f'{r.status} {r.url.replace(self.srv.url, "/")}'))
        p.on('pageerror', lambda e: self.bad.append('pageerror ' + str(e)))
        p.on('dialog', lambda d: d.accept())
        return p
    def close(self): self.ctx.close(); self.srv.down()

def booted(p, ms=8000):
    try:
        p.wait_for_selector('main.content', timeout=ms)
    except Exception:
        return False
    return not p.query_selector('.dependency-alert')

def running(p): return p.evaluate("document.documentElement.dataset.e2eBuild || 'old'")

def poll(fn, secs=20):
    end = time.time() + secs
    while time.time() < end:
        try:
            if fn(): return True
        except Exception:
            pass
        time.sleep(0.25)
    return False

def waiting(p): return p.evaluate("async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting")

SNAP = """async () => { const out = {}; for (const name of await caches.keys()) { const c = await caches.open(name); out[name] = {};
  for (const r of await c.keys()) { const b = await (await c.match(r)).arrayBuffer(); const h = await crypto.subtle.digest('SHA-1', b);
    out[name][new URL(r.url).pathname] = [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); } } return out; }"""

ONBOARDED = """() => new Promise((res, rej) => { const r = indexedDB.open('VetAIDB'); r.onerror = () => rej(r.error);
  r.onsuccess = () => { const db = r.result, tx = db.transaction('settings', 'readwrite'); tx.objectStore('settings').put({ key: 'onboarded', value: 'true' });
    tx.oncomplete = () => { db.close(); res(); }; }; })"""

def install_old(w, path=''):
    p = w.page
    p.goto(w.srv.url + path); check(booted(p), 'نسخه‌ی قدیم بالا نیامد')
    p.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    p.evaluate(ONBOARDED)   # پنجره‌ی خوش‌آمد جلوی کلیک‌ها را نگیرد
    p.reload(); check(booted(p), 'نسخه‌ی قدیم (بازدید دوم) بالا نیامد')
    check(p.evaluate("!!navigator.serviceWorker.controller"), 'صفحه زیر کنترل SW نیست')
    time.sleep(1.5)
    return p.evaluate(SNAP)

def publish_and_visit(w, new):
    p = w.page
    w.srv.root = new
    p.reload(); check(booted(p), 'بازدید آنلاین بعد از انتشار بالا نیامد')
    check(poll(lambda: waiting(p)), 'SW تازه به حالت waiting نرسید')
    time.sleep(1.5)

def unchanged(before, after, new_only=()):
    """هیچ مدخلی از کش‌های نسخه‌ی قدیم نباید عوض، حذف یا با فایل نسخه‌ی تازه پر شود."""
    diff = []
    for name, files in before.items():
        for path, h in files.items():
            if after.get(name, {}).get(path) != h: diff.append(f'{name}{path}')
        diff += [f'{name}{x} (فایل نسخه‌ی تازه)' for x in after.get(name, {}) if x.lstrip('/') in new_only]
    check(not diff, f'کش نسخه‌ی قدیم دستکاری شد ({len(diff)}): {diff[:6]}')

def offline_reload(w, want):
    w.srv.down(); w.bad.clear()
    p = w.page
    try: p.reload()
    except Exception as e: raise AssertionError('رفرش آفلاین: ' + str(e).splitlines()[0])
    ok = booted(p)
    check(ok, f'آفلاین بالا نیامد؛ {len(w.bad)} خطا: {w.bad[:4]}')
    check(running(p) == want, f'آفلاین نسخه‌ی «{running(p)}» اجرا شد، باید «{want}»')
    time.sleep(1)
    check(not w.bad, f'آفلاین خطا داشت: {w.bad[:6]}')

NEW_ONLY = (MOVED_TO, NEW_CSS)
results = []
def case(name, fn):
    try:
        fn(); results.append(True); print('PASS', name, flush=True)
    except Exception as e:
        results.append(False); print('FAIL', name, '\n     ', ''.join(traceback.format_exception_only(type(e), e)).strip()[:500], flush=True)

# ───────────── ۴) ایستا ─────────────
def static_dexie():
    check(os.path.exists(os.path.join(ROOT, 'vendor/dexie.min.js')), 'vendor/dexie.min.js در بسته نیست')
    core = json.loads(read(ROOT, 'data/precache.json'))['core']
    check('./vendor/dexie.min.js' in core, 'dexie در data/precache.json نیست')
    block = re.search(r'const PRECACHE_CORE = (\[.*?\]);', read(ROOT, 'sw.js'))[1]
    check(json.loads(block) == core, 'PRECACHE_CORE در sw.js با data/precache.json یکی نیست')

# ───────────── ۵) سناریوها ─────────────
def s_first_visit(br, old, new):
    w = World(br, old)
    try:
        p = w.page; p.goto(w.srv.url); check(booted(p), 'بالا نیامد')
        p.evaluate("navigator.serviceWorker.ready.then(()=>1)"); time.sleep(1.5)
        offline_reload(w, 'old')
    finally: w.close()

def s_decline(br, old, new, path):
    w = World(br, old)
    try:
        before = install_old(w, path)
        publish_and_visit(w, new)
        check(running(w.page) == 'old', 'بدون «بروزرسانی» کد تازه اجرا شد (بازدید آنلاین)')
        w.page.reload(); check(booted(w.page), 'رفرش آنلاین دوم بالا نیامد'); time.sleep(1.5)
        check(running(w.page) == 'old', 'بدون «بروزرسانی» کد تازه اجرا شد (رفرش دوم)')
        unchanged(before, w.page.evaluate(SNAP), NEW_ONLY)
        offline_reload(w, 'old')
    finally: w.close()

def s_close_reopen(br, old, new, path):
    w = World(br, old)
    try:
        install_old(w, path); publish_and_visit(w, new)
        w.srv.down(); w.page.close(); time.sleep(3); w.bad.clear()
        p = w.page = w.new_page(); p.goto(w.srv.url + path); check(booted(p), f'بعد از بستن تب آفلاین بالا نیامد: {w.bad[:4]}')
        check(running(p) == 'new', 'بعد از بستن همه‌ی تب‌ها باید نسخه‌ی تازه اجرا شود')
        time.sleep(1); check(not w.bad, f'خطا: {w.bad[:6]}')
    finally: w.close()

def s_accept(br, old, new, path):
    w = World(br, old)
    try:
        before = install_old(w, path); publish_and_visit(w, new)
        p = w.page
        check(p.evaluate("document.querySelector('#updateBanner').classList.contains('show')"), 'بنر بروزرسانی دیده نشد')
        with p.expect_navigation(): p.evaluate("document.querySelector('#updateNow').click()")
        check(booted(p), 'بعد از «بروزرسانی» بالا نیامد')
        check(running(p) == 'new', 'بعد از «بروزرسانی» نسخه‌ی تازه اجرا نشد')
        time.sleep(1.5)
        left = set(before) & set(p.evaluate("caches.keys()"))
        check(not {x for x in left if not x.startswith('vet-fonts')}, f'کش نسخه‌ی قدیم پاک نشد: {left}')
        offline_reload(w, 'new')
    finally: w.close()

def s_broken(br, old, new, missing):
    w = World(br, old)
    broken = new + '-broken'
    shutil.rmtree(broken, ignore_errors=True); shutil.copytree(new, broken); os.remove(os.path.join(broken, missing))
    try:
        before = install_old(w)
        p = w.page; w.srv.root = broken
        p.reload(); check(booted(p), 'بازدید آنلاین بالا نیامد'); time.sleep(4)
        check(not waiting(p), f'نصب ناقص (بدون {missing}) پذیرفته شد')
        p.reload(); check(booted(p), 'رفرش دوم بالا نیامد'); time.sleep(3)
        check(not waiting(p), 'نصب ناقص در تلاش دوم پذیرفته شد')
        check(running(p) == 'old', 'نسخه‌ی قدیم سالم نماند')
        unchanged(before, p.evaluate(SNAP), NEW_ONLY)
        offline_reload(w, 'old')
        w.srv.root = new; w.srv.up(); p.reload(); check(booted(p), 'بعد از کامل‌شدن انتشار بالا نیامد')
        check(poll(lambda: waiting(p)), 'بعد از کامل‌شدن انتشار، نصب دوباره تلاش نشد')
    finally: w.close()

def s_redirect_host(br, old, new):
    w = World(br, old, redirect=True)
    try:
        install_old(w)
        p = w.page; p.goto(w.srv.url + 'index.html'); check(booted(p), 'آنلاین /index.html بالا نیامد')
        w.srv.down(); w.bad.clear()
        try: p.goto(w.srv.url + 'index.html')
        except Exception as e: raise AssertionError('آفلاین /index.html: ' + str(e).splitlines()[0])
        check(booted(p), f'آفلاین /index.html بالا نیامد: {w.bad[:4]}')
    finally: w.close()

def s_prepare_button(br, old, new):
    w = World(br, old)
    try:
        before = install_old(w); publish_and_visit(w, new)
        p = w.page; p.goto(w.srv.url + '#/developer'); p.wait_for_selector('#prepareOfflineBtn', timeout=8000)
        p.click('#prepareOfflineBtn')
        p.wait_for_selector('#offlineStatus.ok, #offlineStatus.err', timeout=30000)
        unchanged(before, p.evaluate(SNAP), NEW_ONLY)
        after = p.evaluate(SNAP)
        import hashlib
        pc = json.loads(read(new, 'data/precache.json'))
        nc = after.get(pc['staticCache'], {})
        want = hashlib.sha1(open(os.path.join(new, 'app.js'), 'rb').read()).hexdigest()
        check(nc.get('/app.js') == want, 'دکمه‌ی «آماده‌سازی آفلاین» محتوای قدیم را در کش نسخه‌ی تازه نوشت')
    finally: w.close()

def s_clear_cache_button(br, old, new):
    w = World(br, old)
    try:
        install_old(w)
        p = w.page; p.goto(w.srv.url + '#/developer'); p.wait_for_selector('#devClearCache', timeout=8000)
        with p.expect_navigation(): p.click('#devClearCache')
        check(booted(p), 'بعد از «پاک کردن Cache» بالا نیامد')
        def refilled():
            snap = p.evaluate(SNAP)
            return any('/app.js' in f and '/vendor/dexie.min.js' in f for f in snap.values())
        check(poll(refilled), 'بعد از «پاک کردن Cache» فایل‌ها دوباره ذخیره نشدند')
        time.sleep(1.5); p.reload(); check(booted(p), 'رفرش بالا نیامد'); time.sleep(1.5)
        offline_reload(w, 'old')
    finally: w.close()

def s_admin(br, old, new):
    w = World(br, old)
    try:
        install_old(w); w.srv.root = new
        p = w.page; p.goto(w.srv.url + 'admin.html')
        check(p.evaluate("document.body.dataset.e2e") == 'new', 'admin.html آنلاین از شبکه‌ی تازه نیامد')
    finally: w.close()

# ───────────── ۶) داده‌ی کاربر ─────────────
SEED = """async () => {
  const d = await (await fetch('./data/lessons/physio1/terms/01-cell-physiology.json')).json();
  const t = d.terms.slice(0, 3), now = Date.now() - 3 * 86400000;
  const open = n => new Promise((res, rej) => { const r = indexedDB.open(n); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const rows = {
    VetLearningDB: {
      states: t.map((x, i) => ({ key: `physio1::${x.id}`, subId: 'physio1', termId: x.id, termEn: x.en, isHard: i === 0, isProblem: i === 1, viewed: true, lastReview: now, reviewCount: i + 1, gate: 1 })),
      mastery: t.map(x => ({ key: `physio1::${x.id}`, subId: 'physio1', termId: x.id, termEn: x.en, nextReview: now + 86400000, state: 'learning', stability: 2, reps: 2, interval: 2, lastReview: now })),
      sessions: [{ id: 901, subId: 'physio1', mode: 'gate1', sessionNum: 1, round: 1, startTime: now, endTime: now + 60000, totalQuestions: 3, correctCount: 2, wrongCount: 1 }],
      answers: t.map((x, i) => ({ id: 901 + i, sessionId: 901, subId: 'physio1', termId: x.id, termEn: x.en, questionNumber: i + 1, correct: i < 2, timeSpentMs: 4000, timestamp: now })),
      sessionProgress: [{ key: 'physio1::1', subId: 'physio1', sessionNum: 1, viewed: true, gate1: true, gate2: false, gate3: false, updatedAt: now }],
      activity: [{ id: 901, type: 'e2e_seed', payload: { note: 'کاشته‌شده' }, timestamp: now }],
      factMastery: [{ key: 'physio1::E2E-F1', subId: 'physio1', factId: 'E2E-F1', nextReview: now, state: 'review' }],
      factStates: [{ key: 'physio1::E2E-F1', subId: 'physio1', factId: 'E2E-F1', isHard: true, lastReview: now, viewed: true }],
      outbox: [{ id: 901, type: 'report', subId: 'physio1', createdAt: now, sent: false }],
      meta: [{ key: 'e2eMarker', value: 'کاشته‌شده', at: now }],
      studied: [{ key: 'term::physio1::E2E-S', kind: 'term', subId: 'physio1', itemId: 'E2E-S', lastStudiedAt: now, firstStudiedAt: now, days: [] }],
      openedInList: [{ key: 'term::physio1::E2E-O', kind: 'term', subId: 'physio1', sessionKey: 'E2E-O' }],
      sessionStudy: [{ key: 'term::physio1::E2E-K', kind: 'term', subId: 'physio1', sessionKey: 'E2E-K', completedAt: now }],
    },
    VetAIDB: {
      settings: [{ key: 'onboarded', value: 'true' }, { key: 'e2eSetting', value: 'کاشته‌شده' }],
      chat: [{ id: 901, role: 'user', content: 'سلام', timestamp: now }],
    },
  };
  const counts = {};
  for (const [name, stores] of Object.entries(rows)) {
    const db = await open(name);
    for (const [s, list] of Object.entries(stores)) {
      const tx = db.transaction(s, 'readwrite'); for (const r of list) tx.objectStore(s).put(r);
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
      counts[`${name}.${s}`] = list.length;
    }
    const missing = [...db.objectStoreNames].filter(s => !stores[s]); if (missing.length) throw new Error('بدون داده‌ی کاشته: ' + missing);
    db.close();
  }
  localStorage.setItem('vet-theme', 'light'); localStorage.setItem('vet-study-mode', 'list');
  localStorage.setItem('vet-sidebar-collapsed', 'true'); localStorage.setItem('e2e-marker', 'کاشته‌شده');
  return counts;
}"""

DUMP = """async () => {
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const out = {};
  for (const name of ['VetLearningDB', 'VetAIDB']) {
    const db = await req(indexedDB.open(name)); out[name + ' (version)'] = { v: String(db.version) };
    for (const s of db.objectStoreNames) {
      const st = db.transaction(s).objectStore(s); const [keys, vals] = [await req(st.getAllKeys()), await req(db.transaction(s).objectStore(s).getAll())];
      out[`${name}.${s}`] = Object.fromEntries(keys.map((k, i) => [JSON.stringify(k), JSON.stringify(vals[i])]));
    }
    db.close();
  }
  out.localStorage = { ...localStorage };
  return out;
}"""

def s_data(br, old, new, mode):
    w = World(br, old)
    try:
        install_old(w)
        p = w.page
        counts = p.evaluate(SEED)
        p.reload(); check(booted(p), 'بعد از کاشت داده بالا نیامد'); time.sleep(3)
        before = p.evaluate(DUMP)
        for store, n in counts.items():
            check(len(before[store]) >= n, f'داده‌ی کاشته‌شده در {store} حتی پیش از ارتقا نماند')
        publish_and_visit(w, new)
        if mode == 'accept':
            with p.expect_navigation(): p.evaluate("document.querySelector('#updateNow').click()")
            check(booted(p) and running(p) == 'new', 'ارتقا انجام نشد')
            offline_reload(w, 'new')
        else:
            offline_reload(w, 'old')
        time.sleep(3)
        after = p.evaluate(DUMP)
        lost = [f'{s}[{k}]' for s, rows in before.items() for k, v in rows.items() if after.get(s, {}).get(k) != v]
        check(not lost, f'{len(lost)} ردیف عوض یا پاک شد: {lost[:5]}')
        total = sum(len(v) for s, v in before.items() if '(version)' not in s)
        added = sum(len(set(after[s]) - set(before.get(s, {}))) for s in after)
        print(f'      داده ({mode}): {total} مورد در {len(before) - 2} محل؛ همه بایت‌به‌بایت ماندند؛ مورد تازه: {added}')
    finally: w.close()

# ───────────── اجرا ─────────────
def main():
    case('ایستا: vendor/dexie.min.js در بسته و در فهرست پیش‌کش است', static_dexie)
    tmp = tempfile.mkdtemp(prefix='vet-upgrade-')
    try:
        old, new = make_versions(tmp)
        only = sys.argv[1:]
        with sync_playwright() as pw:
            br = pw.chromium.launch()
            cases = [('اولین بازدید ← آفلاین', lambda: s_first_visit(br, old, new))]
            for path in ('', 'index.html'):
                tag = '/' + path
                cases += [
                    (f'{tag} انتشار + نپذیرفتن ← کش قدیم دست‌نخورده و آفلاین نسخه‌ی قدیم', lambda path=path: s_decline(br, old, new, path)),
                    (f'{tag} «بروزرسانی» ← آفلاین نسخه‌ی تازه', lambda path=path: s_accept(br, old, new, path)),
                    (f'{tag} بستن تب ← آفلاین نسخه‌ی تازه، بدون خطا', lambda path=path: s_close_reopen(br, old, new, path)),
                ]
            cases += [
                ('نصب ناقص (یک فایل کد نیست) ← نسخه‌ی قدیم سالم', lambda: s_broken(br, old, new, MOVED_TO)),
                ('نصب ناقص (یک فایل داده نیست) ← نسخه‌ی قدیم سالم', lambda: s_broken(br, old, new, 'data/topics.js')),
                ('هاستی که /index.html را ریدایرکت می‌کند ← آفلاین', lambda: s_redirect_host(br, old, new)),
                ('دکمه‌ی «آماده‌سازی آفلاین» کش نسخه‌ها را قاطی نمی‌کند', lambda: s_prepare_button(br, old, new)),
                ('دکمه‌ی «پاک کردن Cache» ← دوباره آفلاین کار می‌کند', lambda: s_clear_cache_button(br, old, new)),
                ('admin.html آنلاین همیشه تازه', lambda: s_admin(br, old, new)),
                ('داده‌ی کاربر: ارتقا با «بروزرسانی»', lambda: s_data(br, old, new, 'accept')),
                ('داده‌ی کاربر: انتشار بدون پذیرفتن', lambda: s_data(br, old, new, 'decline')),
            ]
            for name, fn in cases:
                if not only or any(x in name for x in only): case(name, fn)
            br.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'\n{sum(results)} PASS / {len(results) - sum(results)} FAIL')
    sys.exit(0 if all(results) else 1)

if __name__ == '__main__':
    main()
