"""V6.5.4.69 — فاز ۱ چک‌لیست، موارد ۱۵ و ۱۶؛ با Dexie واقعی (بدون شیم). اجرا: python3 tests/e2e/v65469.py

فهرست بخش‌ها: ۱) کمک‌ها  ۲) «پاک کردن همه»  ۳) خطای ارتقای v3→v4
"""
import os, sys, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
from harness import serve

# ───────────── ۱) کمک‌ها ─────────────
results = []
def case(name):
    def deco(fn):
        srv, base = serve()
        with sync_playwright() as pw:
            br = pw.chromium.launch()
            ctx = br.new_context(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, service_workers='block', accept_downloads=True)
            try:
                fn(ctx, base); results.append(True); print('  ✓', name, flush=True)
            except Exception as e:
                results.append(False); print('  ✗', name, '\n    ', str(e)[:400], flush=True)
            br.close()
        srv.shutdown()
    return deco

SEED = """async()=>{const {db,aidb}=await import('/core/db.js');
 await db.states.put({key:'physio1::Phy-T001',subId:'physio1',termId:'Phy-T001',viewed:true,isHard:true});
 for (const [k,v] of [['onboarded','true'],['vet_token','T'],['api_key','K'],['daily_goal','20']]) await aidb.settings.put({key:k,value:v});
 await aidb.chat.add({role:'user',content:'x',timestamp:1}); localStorage.setItem('vet-study-mode','list');}"""
STATE = """async()=>{const {db,aidb}=await import('/core/db.js');
 return {states:await db.states.count(), keys:(await aidb.settings.toArray()).map(r=>r.key), chat:await aidb.chat.count(), mode:localStorage.getItem('vet-study-mode')}}"""

def settings_page(ctx, base):
    p = ctx.new_page(); errors = []; p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(base + '/index.html#/'); p.wait_for_selector('main.content'); p.wait_for_timeout(1000)
    # بار اول پنجره‌ی خوش‌آمد باز است (Back آن مسیر را برمی‌گرداند)؛ پس از کاشت، اول reload، بعد رفتن به تنظیمات
    p.evaluate(SEED); p.reload(); p.wait_for_selector('main.content'); p.wait_for_timeout(800)
    p.evaluate("location.hash='#/settings'"); p.wait_for_selector('#clearAll'); p.wait_for_timeout(500)
    return p, errors

def answers(p, seq):
    asked = []
    def on(d):
        asked.append(d.message); d.accept() if seq[len(asked) - 1] else d.dismiss()
    p.on('dialog', on)
    return asked

# ───────────── ۲) «پاک کردن همه» ─────────────
@case('۱۵: لغوِ تأیید اول ← بدون دانلود و بدون تغییر')
def _(ctx, base):
    p, errors = settings_page(ctx, base); downloads = []; p.on('download', lambda d: downloads.append(d))
    before = p.evaluate(STATE); asked = answers(p, [False]); p.click('#clearAll'); p.wait_for_timeout(800)
    assert len(asked) == 1 and not downloads and p.evaluate(STATE) == before and not errors, (asked, errors)

@case('۱۵: لغوِ تأیید دوم ← پشتیبان دانلود می‌شود ولی داده می‌ماند')
def _(ctx, base):
    p, errors = settings_page(ctx, base); asked = answers(p, [True, False])
    with p.expect_download() as d: p.click('#clearAll')
    p.wait_for_timeout(800); s = p.evaluate(STATE)
    assert d.value.suggested_filename.startswith('vet-pre-clear') and len(asked) == 2, asked
    data = json.load(open(d.value.path(), encoding='utf8'))
    assert len(data['tables']['states']) == 1 and 'vet_token' not in data['settings'] and 'api_key' not in data['settings']
    assert s['states'] == 1 and 'vet_token' in s['keys'] and 'api_key' in s['keys'] and s['chat'] == 1 and not errors, (s, errors)

@case('۱۵: دو تأیید ← داده، توکن، کلید، تنظیمات، چت و localStorage پاک می‌شوند')
def _(ctx, base):
    p, errors = settings_page(ctx, base); answers(p, [True, True])
    with p.expect_navigation():
        p.click('#clearAll')
    p.wait_for_selector('main.content'); p.wait_for_timeout(1200); s = p.evaluate(STATE)
    assert s['states'] == 0 and s['chat'] == 0 and s['mode'] is None, s
    assert not {'vet_token', 'api_key', 'daily_goal'} & set(s['keys']) and not errors, (s, errors)

# ───────────── ۳) خطای ارتقای v3→v4 ─────────────
# دیتابیس نسخه‌ی Dexie 3 (= نسخه‌ی خام 30) با یک ردیف viewed
MAKE_V3 = """()=>new Promise((ok,no)=>{const r=indexedDB.open('VetLearningDB',30);
 r.onupgradeneeded=()=>{const d=r.result; d.createObjectStore('states',{keyPath:'key'}); d.createObjectStore('sessionProgress',{keyPath:'key'});
  for (const n of ['sessions','answers','activity']) d.createObjectStore(n,{keyPath:'id',autoIncrement:true});};
 r.onsuccess=()=>{const d=r.result,t=d.transaction('states','readwrite'); t.objectStore('states').put({key:'physio1::Homeostasis',subId:'physio1',termEn:'Homeostasis',viewed:true});
  t.oncomplete=()=>{d.close();ok(1)}}; r.onerror=()=>no(r.error);})"""
READ = """()=>new Promise(ok=>{const r=indexedDB.open('VetLearningDB'); r.onsuccess=()=>{const d=r.result,q=d.transaction('states').objectStore('states').count();
 q.onsuccess=()=>{ok({version:d.version,states:q.result,mastery:d.objectStoreNames.contains('mastery')}); d.close()}}})"""
FAIL_PUT = """const put=IDBObjectStore.prototype.put, add=IDBObjectStore.prototype.add;
 for (const [n,f] of [['put',put],['add',add]]) IDBObjectStore.prototype[n]=function(...a){ if(this.name==='mastery') throw new DOMException('e2e','DataError'); return f.apply(this,a); };"""

def upgrade(ctx, base, fail):
    p = ctx.new_page(); p.goto(base + '/manifest.json'); p.evaluate(MAKE_V3)
    if fail: p.add_init_script(FAIL_PUT)
    p.goto(base + '/index.html#/'); p.wait_for_timeout(3000)
    q = ctx.new_page(); q.goto(base + '/manifest.json')
    return p, q.evaluate(READ)

@case('۱۶: خطا در ارتقا ← پیام، نسخه بالا نمی‌رود و داده می‌ماند')
def _(ctx, base):
    p, s = upgrade(ctx, base, True)
    assert s == {'version': 30, 'states': 1, 'mastery': False}, s
    assert 'ناموفق' in p.inner_text('#dbAlert')

@case('۱۶: کنترل — بدون خطا ارتقا کامل می‌شود و پیامی نیست')
def _(ctx, base):
    p, s = upgrade(ctx, base, False)
    assert s == {'version': 70, 'states': 1, 'mastery': True}, s
    assert p.query_selector('#dbAlert') is None

print(f'\n{sum(results)}/{len(results)} passed'); sys.exit(0 if all(results) else 1)
