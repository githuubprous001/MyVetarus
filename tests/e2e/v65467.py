"""V6.5.4.67 — فاز ۰، موارد ۴ تا ۸ چک‌لیست. اجرا: python3 tests/e2e/v65467.py

فهرست بخش‌ها: ۱) کمک‌ها  ۲) «فراموشی» ≠ «جدید»  ۳) پنجره‌ی تأیید دستیار (و V6.5.4.68: چت تمام‌صفحه)  ۴) دکمه‌ی برگشت (منو، راهنما، چت)
             ۵) متن کارت‌های علمی خانه  ۶) دکمه‌ی Excel
"""
import os, sys, json, time, traceback
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session, ROOT

# ───────────── ۱) کمک‌ها ─────────────
results = []
def case(name, mobile=True, **kw):
    def deco(fn):
        try:
            with Session(mobile=mobile, **kw) as s:
                fn(s)
                assert not s.errors, s.errors
            results.append((True, name)); print('  ✓', name, flush=True)
        except Exception as e:
            results.append((False, name)); print('  ✗', name, '\n    ', str(e)[:300], flush=True)
            if os.environ.get('TRACE'): traceback.print_exc()
    return deco

def idb(p, code, arg=None):
    return p.evaluate("async(a)=>{const {db,aidb}=await import('/core/db.js');" + code + "}", arg)

def hash_of(p): return p.evaluate('location.hash')
def back(p): p.evaluate('history.back()'); p.wait_for_timeout(600)
def has(p, sel): return p.query_selector(sel) is not None
MODAL, CHAT, DRAWER = '#modalOverlay.show', '#chatPanel.open', '.drawer.open'

def start(s, view='#/settings'):
    """خانه ← یک صفحه‌ی دیگر، تا «برگشت» جایی برای رفتن داشته باشد."""
    p = s.open('#/'); p.wait_for_timeout(700)
    p.evaluate("h=>location.hash=h", view); p.wait_for_timeout(700)
    return p

# ───────────── ۲) «فراموشی» ≠ «جدید» ─────────────
@case('۴: چکیده‌ی فراموش‌شده در فیلتر «جدید» نیست و نقطه‌ی «نیاز به مرور» دارد')
def _(s):
    p = s.open('#/'); p.wait_for_timeout(700)
    idb(p, """await db.factMastery.put({key:'physio1::Phy-A001',subId:'physio1',factId:'Phy-A001',reps:0,lapses:1,interval:0,
      nextReview:Date.now()+600000,lastReview:Date.now(),ef:2.3,stability:.1,state:'relearning'});""")
    p.evaluate("location.hash='#/facts/physio1/list'"); p.wait_for_selector('.fact-row'); p.wait_for_timeout(600)
    cls = p.get_attribute('.fact-row[data-id="Phy-A001"] .dot', 'class')
    assert 'dot-relearning' in cls, cls
    p.tap('.vdd[data-vdd="factStatus"] [data-vdd-btn]'); p.tap('.vdd[data-vdd="factStatus"] [data-value="new"]'); p.wait_for_timeout(500)
    assert has(p, '.fact-row') and not has(p, '.fact-row[data-id="Phy-A001"]')

# ───────────── ۳) پنجره‌ی تأیید دستیار ─────────────
TOOL_REPLY = {'choices': [{'message': {'role': 'assistant', 'content': '', 'tool_calls': [{'id': 'c1', 'type': 'function',
    'function': {'name': 'mark_as_hard', 'arguments': json.dumps({'subId': 'physio1', 'termEn': 'Graded potential'})}}]}}]}
TEXT_REPLY = {'choices': [{'message': {'role': 'assistant', 'content': 'باشد، انجام ندادم.'}}]}

def ask_confirm(s, fullscreen=False):
    """چت باز ← پیام ← مدلِ ساختگی ابزار تغییردهنده می‌خواهد ← پنجره‌ی تأیید."""
    n = {'i': 0}
    def model(route):
        n['i'] += 1
        route.fulfill(status=200, content_type='application/json', body=json.dumps(TOOL_REPLY if n['i'] == 1 else TEXT_REPLY))
    s.ctx.route('https://api.mistral.ai/**', model)
    p = start(s)
    idb(p, "await aidb.settings.put({key:'api_key',value:'K'});")
    p.tap('#chatFab'); p.wait_for_selector('#chatInput'); p.wait_for_timeout(600)
    if fullscreen:
        p.tap('#chatFullscreen'); p.wait_for_timeout(600)
    p.fill('#chatInput', 'این را سخت علامت بزن'); p.tap('#chatSend')
    p.wait_for_selector('#toolConfirm', timeout=8000); p.wait_for_timeout(300)
    return p

def finished(p):
    p.wait_for_selector('.chat-msg.loading', state='detached', timeout=5000)
    assert 'انجام ندادم' in p.inner_text('#chatMessages') and not p.is_disabled('#chatSend')
    assert not idb(p, "return (await db.states.toArray()).some(x=>x.isHard)"), 'بدون تأیید علامت خورد'

@case('۵: Escape روی پنجره‌ی تأیید ← «لغو» حساب می‌شود و چت گیر نمی‌کند')
def _(s):
    p = ask_confirm(s); p.keyboard.press('Escape'); finished(p)
    assert not has(p, MODAL) and has(p, CHAT)

@case('۵: «برگشت» روی پنجره‌ی تأیید ← فقط پنجره بسته می‌شود؛ صفحه و چت می‌مانند؛ برگشت بعدی چت')
def _(s):
    p = ask_confirm(s); h = hash_of(p); back(p)
    assert not has(p, MODAL) and has(p, CHAT) and hash_of(p) == h, (hash_of(p), has(p, MODAL), has(p, CHAT))
    finished(p); back(p)
    assert not has(p, CHAT) and hash_of(p) == h, hash_of(p)
    back(p); assert hash_of(p) == '#/', hash_of(p)

@case('۵: لمس پس‌زمینه‌ی پنجره‌ی تأیید ← «لغو» حساب می‌شود و چت گیر نمی‌کند')
def _(s):
    p = ask_confirm(s)
    assert p.evaluate("document.elementFromPoint(10,10).id") == 'modalOverlay', 'نقطه‌ی لمس روی پس‌زمینه نیست'
    p.touchscreen.tap(10, 10); finished(p)
    assert not has(p, MODAL) and has(p, CHAT)

@case('۵: دکمه‌های «لغو» و «تایید» مثل قبل کار می‌کنند')
def _(s):
    p = ask_confirm(s); p.tap('#toolCancel'); finished(p)

# V6.5.4.68 (مورد ۸ب): در چت تمام‌صفحه هم پنجره‌ی تأیید باید دیده و لمس شود
ON_TOP = """()=>['#toolConfirm','#toolCancel'].every(q=>{const b=document.querySelector(q), r=b.getBoundingClientRect();
  return b.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2))})"""
for theme in ('dark', 'light'):
    def _(s, theme=theme):
        p = ask_confirm(s, fullscreen=True); p.evaluate("t=>document.documentElement.dataset.theme=t", theme)
        assert p.evaluate(ON_TOP), 'پنجره‌ی تأیید پشت چت مانده'
        p.tap('#toolCancel'); finished(p); assert has(p, '#chatPanel.open.fullscreen')
    case(f'۸ب: چت تمام‌صفحه ({theme}): پنجره‌ی تأیید رو است و «لغو» لمس می‌شود')(_)

@case('۸ب: چت تمام‌صفحه: «تایید» کار را انجام می‌دهد')
def _(s):
    p = ask_confirm(s, fullscreen=True); assert p.evaluate(ON_TOP)
    p.tap('#toolConfirm'); p.wait_for_selector('.chat-msg.loading', state='detached', timeout=5000)
    assert idb(p, "return (await db.states.toArray()).some(x=>x.isHard)")

@case('۸ب: چت تمام‌صفحه: «برگشت» اول فقط پنجره را می‌بندد، بعدی چت را')
def _(s):
    p = ask_confirm(s, fullscreen=True); h = hash_of(p); back(p)
    assert not has(p, MODAL) and has(p, '#chatPanel.open.fullscreen') and hash_of(p) == h
    finished(p); back(p); assert not has(p, CHAT) and hash_of(p) == h

# ───────────── ۴) دکمه‌ی برگشت: منو، راهنما، چت ─────────────
OPENERS = {
    'منو': (lambda p: p.tap('#hamburger'), DRAWER),
    'منو از «بیشتر»': (lambda p: p.tap('.bottom-tabs__item[data-tab="more"]'), DRAWER),
    'راهنما': (lambda p: p.tap('#helpBtn'), MODAL),
    'چت': (lambda p: p.tap('#chatFab'), CHAT),
}
for label, (opener, sel) in OPENERS.items():
    def _(s, opener=opener, sel=sel):
        p = start(s); h = hash_of(p)
        for _i in range(2):   # دو بار پشت سر هم: تاریخچه خراب نشود
            opener(p); p.wait_for_selector(sel); p.wait_for_timeout(400)
            back(p)
            assert not has(p, sel) and hash_of(p) == h, (has(p, sel), hash_of(p))
        back(p); assert hash_of(p) == '#/', 'برگشتِ بعدی باید با یک بار به خانه برود: ' + hash_of(p)
    case(f'۶: «برگشت» {label} را می‌بندد و صفحه عوض نمی‌شود')(_)

    def _(s, opener=opener, sel=sel):
        p = start(s); opener(p); p.wait_for_selector(sel); p.wait_for_timeout(400)
        p.keyboard.press('Escape'); p.wait_for_timeout(600)
        assert not has(p, sel)
        back(p); assert hash_of(p) == '#/', 'بعد از بستن با Esc، برگشت باید یک‌بارِ کافی باشد: ' + hash_of(p)
    case(f'۶: {label} با Escape بسته شود ← برگشت بعدی دو بار لازم نیست')(_)

@case('۶: لینک منو صفحه را عوض می‌کند و «برگشت» یک‌باره به صفحه‌ی قبل می‌رود')
def _(s):
    p = start(s); p.tap('#hamburger'); p.wait_for_selector(DRAWER); p.wait_for_timeout(400)
    p.evaluate("document.querySelector('.drawer-link[data-view=\"goals\"]').click()"); p.wait_for_timeout(900)
    assert hash_of(p) == '#goals' and not has(p, DRAWER), hash_of(p)
    back(p); assert hash_of(p) == '#/settings' and not has(p, DRAWER), hash_of(p)
    back(p); assert hash_of(p) == '#/', hash_of(p)

@case('۶: کلید برگشتِ مرورگر (go_back) هم همین کار را می‌کند: چت')
def _(s):
    p = start(s); h = hash_of(p); p.tap('#chatFab'); p.wait_for_selector(CHAT); p.wait_for_timeout(500)
    p.go_back(); p.wait_for_timeout(600)
    assert not has(p, CHAT) and hash_of(p) == h

# ───────────── ۵) متن کارت‌های علمی خانه ─────────────
CUT = """()=>{const v=document.querySelector('.dk-view').getBoundingClientRect();
  return {cut:[...document.querySelectorAll('.dk-body')].map((b,i)=>{const c=b.closest('.dk-card').getBoundingClientRect(), r=b.getBoundingClientRect();
    return (b.scrollHeight>b.clientHeight+1 || r.bottom>c.bottom+.5 || r.top<c.top-.5 || c.bottom>v.bottom+.5) ? i+1 : 0}).filter(Boolean),
    wide: document.documentElement.scrollWidth>document.documentElement.clientWidth}}"""
for w in (320, 360, 390, 412, 1200):
    def _(s, w=w):
        p = s.page; p.set_viewport_size({'width': w, 'height': 800}); s.open('#/'); p.wait_for_selector('.dk'); p.wait_for_timeout(900)
        r = p.evaluate(CUT); assert not r['cut'] and not r['wide'], r
        for i in range(1, 6):   # هر کارت در جای خودش دیده می‌شود
            p.evaluate("i=>{const t=document.querySelector('[data-carousel-track]');t.style.transition='none';t.style.transform=`translateX(${i*100}%)`}", i - 1)
            d = p.evaluate("""i=>{const v=document.querySelector('.dk-view').getBoundingClientRect(), c=document.querySelectorAll('.dk-card')[i].getBoundingClientRect();
              return [Math.abs(c.left-v.left), Math.abs(c.right-v.right)]}""", i - 1)
            assert max(d) < 1, (i, d)
    case(f'۷: عرض {w}: هیچ کارت علمی خانه بریده نمی‌شود', mobile=w < 700)(_)

# ───────────── ۶) دکمه‌ی Excel ─────────────
@case('۸: تنظیمات دکمه‌ی Excelِ خراب ندارد؛ پشتیبان JSON سر جایش است')
def _(s):
    p = s.open('#/settings'); p.wait_for_selector('#exportJson')
    assert not has(p, '#exportXlsx') or os.path.exists(os.path.join(ROOT, 'vendor/xlsx.full.min.js'))

ok = sum(1 for r in results if r[0])
print(f'\n{ok} PASS / {len(results) - ok} FAIL')
sys.exit(0 if ok == len(results) else 1)
