"""V6.5.4.57 — پشتیبان و بازیابی کامل با Dexie واقعی (نه شیم). اجرا: python3 tests/e2e/v65457.py

فهرست بخش‌ها: ۱) کمک‌ها  ۲) فهرست storeها در برابر IndexedDB واقعی  ۳) رفت‌وبرگشت کامل
  ۴) api_base با تأیید  ۵) شکست پشتیبان خودکار  ۶) فایل‌های قدیمی
"""
import os, sys, json, tempfile, traceback
sys.path.insert(0, os.path.dirname(__file__))
from harness import serve
from playwright.sync_api import sync_playwright

# ───────────── ۱) کمک‌ها ─────────────
SEED = """async()=>{ const {db,aidb}=await import('/core/db.js');
  for (const t of db.tables) { const auto=t.schema.primKey.auto;
    await t.put({ ...(auto?{id:9001}:{key:'zz::'+t.name}), subId:'zz', marker:'M-'+t.name }); }
  for (const [k,v] of Object.entries({onboarded:'true',use_history:'true',model:'m-test',daily_goal:'33',api_base:'https://mine.example/api',api_key:'SECRET-KEY',vet_token:'SECRET-TOK'}))
    await aidb.settings.put({key:k,value:v});
  await aidb.chat.clear();
  await aidb.chat.bulkPut([{id:1,role:'user',content:'پرسش',timestamp:1},{id:2,role:'assistant',content:'<img src=x onerror=window.__xss=1>',timestamp:2}]);
  localStorage.setItem('vet-theme','light'); localStorage.setItem('vet-study-mode','list'); localStorage.setItem('vet-sidebar-collapsed','true'); }"""
READ = """async()=>{ const {db,aidb}=await import('/core/db.js'); const out={markers:{},settings:{},local:{}};
  for (const t of db.tables) out.markers[t.name]=(await t.toArray()).some(r=>r.marker==='M-'+t.name);
  for (const r of await aidb.settings.toArray()) out.settings[r.key]=r.value;
  out.chat=(await aidb.chat.toArray()).map(r=>[r.id,r.role,r.content]);
  for (const k of ['vet-theme','vet-study-mode','vet-sidebar-collapsed']) out.local[k]=localStorage.getItem(k);
  return out; }"""
WIPE = """async()=>{ const {db,aidb}=await import('/core/db.js');
  for (const t of db.tables) await t.clear(); await aidb.settings.clear(); await aidb.chat.clear(); localStorage.clear();
  await aidb.settings.put({key:'onboarded',value:'true'}); }"""

class App:
    def __init__(self, browser, base):
        self.base = base
        self.ctx = browser.new_context(viewport={'width': 390, 'height': 800}, service_workers='block', accept_downloads=True)
        self.page = p = self.ctx.new_page()
        self.errors, self.dialogs, self.downloads, self.answer = [], [], [], lambda msg: True
        p.on('pageerror', lambda e: self.errors.append(str(e)))
        p.on('download', lambda d: self.downloads.append(d))
        def on_dialog(d):
            self.dialogs.append(d.message)
            d.accept() if self.answer(d.message) else d.dismiss()
        p.on('dialog', on_dialog)
        self.settings()
    def settings(self):
        self.page.goto(self.base + '/index.html#/settings'); self.page.reload()
        self.page.wait_for_selector('#importFile', state='attached', timeout=10000)
        self.page.wait_for_timeout(800)
    def js(self, code): return self.page.evaluate(code)
    def export(self):
        with self.page.expect_download() as d: self.page.click('#exportJson')
        self.page.wait_for_timeout(300)
        return json.load(open(d.value.path(), encoding='utf-8'))
    def restore(self, data):
        f = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8'); json.dump(data, f); f.close()
        self.dialogs.clear(); self.downloads.clear()
        self.page.set_input_files('#importFile', f.name); self.page.wait_for_timeout(1500)
    def close(self): self.ctx.close()

results = []
def case(name):
    def deco(fn):
        app = App(browser, base)
        try:
            fn(app); assert not app.errors, app.errors
            results.append((name, True, ''))
        except Exception as e:
            results.append((name, False, ''.join(traceback.format_exception_only(type(e), e)).strip()[:300]))
        app.close()
        return fn
    return deco

srv, base = serve()
pw = sync_playwright().start()
browser = pw.chromium.launch()

# ───────────── ۲) فهرست‌ها در برابر دیتابیس واقعی ─────────────
@case('فهرست جدول‌ها = objectStoreهای واقعی IndexedDB')
def _(a):
    real = a.js("""async()=>{ const o={}; for (const n of ['VetLearningDB','VetAIDB']) o[n]=await new Promise((ok,no)=>{ const r=indexedDB.open(n);
        r.onsuccess=()=>{ ok([...r.result.objectStoreNames]); r.result.close(); }; r.onerror=()=>no(r.error); }); return o; }""")
    tables = a.js("async()=>(await import('/core/backup.js')).TABLES")
    assert sorted(tables) == sorted(real['VetLearningDB']), (tables, real)
    assert sorted(real['VetAIDB']) == ['chat', 'settings'], real
    assert a.js('!!Dexie.semVer'), 'Dexie واقعی نیست'

@case('کلیدهای localStorage و تنظیماتِ دیتابیس واقعی پس از کار با برنامه همه دسته‌بندی شده‌اند')
def _(a):
    a.page.goto(a.base + '/index.html#/'); a.page.wait_for_timeout(500)
    a.settings(); a.js(SEED)
    r = a.js("""async()=>{ const B=await import('/core/backup.js'); const {aidb}=await import('/core/db.js');
        const known=[...B.BACKUP_SETTINGS,...(B.BACKUP_CONFIRM_SETTINGS||[]),...(B.BACKUP_SECRET_SETTINGS||[]),...(B.BACKUP_SKIPPED_SETTINGS||[])];
        return { s:(await aidb.settings.toCollection().primaryKeys()).filter(k=>!known.includes(k)),
                 l:Object.keys(localStorage).filter(k=>!(k in (B.BACKUP_LOCAL_KEYS||{}))) }; }""")
    assert r == {'s': [], 'l': []}, r

# ───────────── ۳) رفت‌وبرگشت کامل ─────────────
@case('رفت‌وبرگشت کامل: خروجی، پاک‌کردن، بازیابی')
def _(a):
    a.js(SEED); a.settings(); data = a.export()
    assert 'SECRET' not in json.dumps(data), 'کلید/توکن در فایل'
    a.js(WIPE); a.settings(); a.restore(data)
    r = a.js(READ)
    assert all(r['markers'].values()), r['markers']
    assert r['chat'] == [[1, 'user', 'پرسش'], [2, 'assistant', '<img src=x onerror=window.__xss=1>']], r['chat']
    s = r['settings']
    assert (s.get('use_history'), s.get('model'), s.get('daily_goal'), s.get('api_base')) == ('true', 'm-test', '33', 'https://mine.example/api'), s
    assert 'api_key' not in s and 'vet_token' not in s, s
    assert r['local'] == {'vet-theme': 'light', 'vet-study-mode': 'list', 'vet-sidebar-collapsed': 'true'}, r['local']
    assert a.js('document.documentElement.dataset.theme') == 'light', 'تم بلافاصله اعمال نشد'
    a.page.click('#chatFab'); a.page.wait_for_timeout(500)
    assert not a.js('!!window.__xss'), 'چت بازیابی‌شده HTML اجرا کرد'

# ───────────── ۴) api_base فقط با تأیید ─────────────
@case('api_base دستکاری‌شده: رد کاربر ← نشانی قبلی می‌ماند؛ بقیه بازیابی می‌شود')
def _(a):
    a.js(SEED); a.settings(); data = a.export()
    data['settings']['api_base'] = 'https://mine.example@evil.example/api'; data['settings']['daily_goal'] = '44'
    a.answer = lambda m: 'evil.example' not in m
    a.restore(data)
    s = a.js(READ)['settings']
    assert any('سرور: evil.example' in m for m in a.dialogs), a.dialogs
    assert s['api_base'] == 'https://mine.example/api' and s['daily_goal'] == '44', s

@case('api_base: تأیید صریح ← بازیابی می‌شود؛ مقدار یکسان ← پرسش دوم ندارد')
def _(a):
    a.js(SEED); a.settings(); data = a.export()
    a.restore(data); assert len(a.dialogs) == 1, a.dialogs
    data['settings']['api_base'] = 'https://new.example/api'; a.restore(data)
    assert len(a.dialogs) == 2 and a.js(READ)['settings']['api_base'] == 'https://new.example/api', a.dialogs

# ───────────── ۵) شکست پشتیبان خودکار ─────────────
@case('شکست پشتیبان پیش از بازیابی ← هیچ چیز تغییر نمی‌کند')
def _(a):
    a.js(SEED); a.settings(); data = a.export()
    data['settings']['daily_goal'] = '99'; data['tables']['mastery'] = []; data['counts']['mastery'] = 0
    a.js("()=>{ URL.createObjectURL=()=>{ throw new Error('e2e: دانلود نشد'); }; }")
    before = a.js(READ); a.restore(data); after = a.js(READ)
    assert before == after, (before, after)
    assert 'متوقف شد' in a.page.inner_text('body'), 'پیام توقف دیده نشد'

# ───────────── ۶) فایل‌های قدیمی ─────────────
@case('فایل v6 قدیمی و v4: بازیابی می‌شوند و چت، use_history و localStorage دست نمی‌خورند')
def _(a):
    a.js(SEED); a.settings()
    old = {'format': 'vet-backup', 'version': 6, 'counts': {'mastery': 1}, 'tables': {'mastery': [{'key': 'zz::old6', 'subId': 'zz'}]}, 'settings': {'daily_goal': '11'}}
    v4 = {'version': 4, 'states': [], 'mastery': [{'key': 'zz::old4', 'subId': 'zz'}]}
    for data, key in ((old, 'zz::old6'), (v4, 'zz::old4')):
        before = a.js(READ); a.restore(data); after = a.js(READ)
        assert a.js(f"async()=>!!(await (await import('/core/db.js')).db.mastery.get('{key}'))"), key
        assert after['chat'] == before['chat'] and after['local'] == before['local'], (before, after)
        assert after['settings']['use_history'] == 'true' and after['settings']['api_base'] == 'https://mine.example/api', after['settings']

browser.close(); pw.stop(); srv.shutdown()
for n, ok, msg in results: print(('PASS' if ok else 'FAIL'), n, '' if ok else '\n     ' + msg)
print(f"{sum(o for _, o, _ in results)}/{len(results)} PASS")
sys.exit(0 if all(o for _, o, _ in results) else 1)
