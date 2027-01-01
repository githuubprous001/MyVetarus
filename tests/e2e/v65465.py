"""V6.5.4.65 — فاز ۰، موارد ۱ تا ۳ چک‌لیست. اجرا: python3 tests/e2e/v65465.py

فهرست بخش‌ها: ۱) کمک‌ها  ۲) دکمه‌ی شناور و «ارسال» چت  ۳) فیلترهای جستجوی پیشرفته  ۴) معیار یکسان «مرور آماده»
"""
import os, sys, json, glob, datetime, traceback
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session, ROOT

# ───────────── ۱) کمک‌ها ─────────────
results = []
def case(name, **kw):
    def deco(fn):
        try:
            with Session(mobile=True, **kw) as s:
                fn(s)
                assert not s.errors, s.errors
            results.append((True, name)); print('  ✓', name, flush=True)
        except Exception as e:
            results.append((False, name)); print('  ✗', name, '\n    ', str(e)[:400], flush=True)
            if os.environ.get('TRACE'): traceback.print_exc()
    return deco

def idb(p, code, arg=None):
    return p.evaluate("async(a)=>{const {db,aidb}=await import('/core/db.js');" + code + "}", arg)

FAB_STATE = """()=>{const f=document.querySelector('#chatFab'), b=document.querySelector('#chatSend')||document.querySelector('#chatSaveApiKey');
  const cs=getComputedStyle(f); let top=null;
  if(document.querySelector('#chatSend')){const r=b.getBoundingClientRect(); const el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); top=!!el?.closest('#chatSend');}
  return {fabShown: cs.visibility!=='hidden' && cs.display!=='none', sendOnTop: top};}"""

# ───────────── ۲) دکمه‌ی شناور و «ارسال» چت ─────────────
def open_chat(s, width, token):
    p = s.open(); p.set_viewport_size({'width': width, 'height': 800})
    if token:
        idb(p, "await aidb.settings.put({key:'vet_token',value:'T'});")
    p.tap('#chatFab'); p.wait_for_selector('#chatInput' if token else '#chatVetToken'); p.wait_for_timeout(600)
    return p

for w in (360, 390, 412):
    def _(s, w=w):
        p = open_chat(s, w, True)
        st = p.evaluate(FAB_STATE)
        assert not st['fabShown'], st
        assert st['sendOnTop'], 'روی دکمه‌ی ارسال چیز دیگری افتاده: %s' % st
        s.ctx.route('**/api/**', lambda r: r.fulfill(status=429, body='{"error":"quota_requests"}', content_type='application/json'))
        p.fill('#chatInput', 'سلام'); p.tap('#chatSend')
        p.wait_for_selector('.chat-msg.user', timeout=5000)
        assert p.eval_on_selector('#chatPanel', "e=>e.classList.contains('open')"), 'لمس «ارسال» چت را بست'
        s.errors.clear()   # خطای ۴۲۹ ساختگی
        p.tap('#chatClose'); p.wait_for_timeout(600)
        assert p.evaluate(FAB_STATE)['fabShown'], 'بعد از بستن، دکمه‌ی شناور برنگشت'
    case(f'۱: عرض {w}: چت باز ← دکمه‌ی شناور پنهان، «ارسال» قابل لمس، بعد از ✕ برمی‌گردد')(_)

@case('۱: پنل راه‌اندازی (بدون توکن) هم دکمه‌ی شناور ندارد؛ Escape آن را برمی‌گرداند')
def _(s):
    p = open_chat(s, 390, False)
    assert not p.evaluate(FAB_STATE)['fabShown']
    p.keyboard.press('Escape'); p.wait_for_timeout(600)
    assert p.evaluate(FAB_STATE)['fabShown']

# ───────────── ۳) فیلترهای جستجوی پیشرفته ─────────────
OUTSIDE = """()=>{const w=document.documentElement.clientWidth;
  return [...document.querySelectorAll('.filter-grid > *, .gate-adv-wrap select')].filter(e=>e.getClientRects().length)
   .map(e=>{const r=e.getBoundingClientRect();return {id:e.id,l:Math.round(r.left),r:Math.round(r.right)}}).filter(o=>o.l<0||o.r>w);}"""
for w in (320, 360, 390, 412):
    def _(s, w=w):
        p = s.open('#/study/physio1'); p.wait_for_timeout(800)
        p.set_viewport_size({'width': w, 'height': 800})
        p.evaluate("location.hash='#/search'"); p.wait_for_selector('.filter-grid'); p.wait_for_timeout(300)
        out = p.evaluate(OUTSIDE); assert not out, out
        p.select_option('#fGate', index=1); p.wait_for_timeout(300)
        out = p.evaluate(OUTSIDE); assert not out, out
    case(f'۲: عرض {w}: همه‌ی فیلترهای جستجو داخل صفحه‌اند')(_)

# ───────────── ۴) معیار یکسان «مرور آماده» ─────────────
TERM = json.load(open(sorted(glob.glob(os.path.join(ROOT, 'data/lessons/physio1/terms/*.json')))[0], encoding='utf-8'))
TERM = TERM[0] if isinstance(TERM, list) else TERM.get('terms', [TERM])[0]
NOW = datetime.datetime.now().replace(hour=10, minute=0, second=0, microsecond=0)
ms = int(NOW.timestamp() * 1000)
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')

def seed(s, next_review, interval):
    s.page.clock.set_fixed_time(NOW)
    p = s.open('#/study/physio1'); p.wait_for_timeout(1000)
    idb(p,
      """const [nextReview,interval,t]=a; const row={subId:'physio1',reps:interval?1:0,lapses:interval?0:1,interval,nextReview,lastReview:1,ef:2.5,stability:1,state:interval?'review':'relearning'};
      await db.mastery.put({...row,key:'physio1::'+t.id,termId:t.id,termEn:t.en});
      await db.factMastery.put({...row,key:'physio1::Phy-A001',factId:'Phy-A001'});""", [next_review, interval, {'id': TERM['id'], 'en': TERM['en']}])
    p.evaluate("location.hash='#/'"); p.wait_for_selector('main.content .home-v64'); p.wait_for_timeout(800)
    return p

LATER = ms + 12 * 3600 * 1000   # ساعت ۲۲ همان روز

@case('۳: اصطلاحِ سررسیدِ امشب: خانه می‌شمارد و «مرور اصطلاحات» همان را باز می‌کند')
def _(s):
    p = seed(s, LATER, 1)
    assert '۱ اصطلاح و ۱ چکیده' in p.inner_text('.home-review-card'), p.inner_text('.home-review-card')
    p.tap('[data-start-review]'); p.wait_for_timeout(1000)
    assert 'study/physio1/random' in p.url, 'صف مرور باز نشد: ' + p.url
    p.wait_for_selector('.flashcard', timeout=4000)

@case('۳: چکیده‌ی سررسیدِ امشب: «مرور چکیده‌ها» کارت نشان می‌دهد')
def _(s):
    p = seed(s, LATER, 1)
    p.tap('[data-start-fact-review]'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(800)
    t = p.inner_text('#factsRoot')
    assert 'هیچ کارتی سررسید نیست' not in t and 'Phy-A001' in t, t[:300]

@case('۳: کارت «فراموشی» تا ۱۰ دقیقه نه شمرده می‌شود و نه در صف است؛ بعدش هر دو')
def _(s):
    p = seed(s, ms + 10 * 60 * 1000, 0)
    assert not p.query_selector('.home-review-card'), p.inner_text('.home-review-card')
    p.clock.set_fixed_time(NOW + datetime.timedelta(minutes=11))
    p.evaluate("location.hash='#/settings'"); p.wait_for_selector('#exportJson')
    p.evaluate("location.hash='#/'"); p.wait_for_selector('.home-review-card', timeout=5000)
    assert '۱ اصطلاح و ۱ چکیده' in p.inner_text('.home-review-card')
    p.tap('[data-start-review]'); p.wait_for_timeout(1000)
    assert 'study/physio1/random' in p.url, p.url

def _j(k, sub):
    return [x for f in sorted(glob.glob(os.path.join(ROOT, f'data/lessons/physio1/{sub}/*.json'))) for x in json.load(open(f, encoding='utf-8'))[k]]
LINKED = {i for t in _j('terms', 'terms') for i in t.get('factIds', [])}
NOTERM_ID = next(f['id'] for f in _j('facts', 'facts') if f['id'] not in LINKED)

# فیلتر باقی‌مانده در چکیده‌ها نباید صف «مرور امروز» خانه را خالی کند
def set_status_new(p):
    p.tap('.vdd[data-vdd="factStatus"] [data-vdd-btn]'); p.tap('.vdd[data-vdd="factStatus"] [data-value="new"]'); p.wait_for_timeout(400)
def tick_terms(p):
    p.check('#factsRoot [data-act="hasTerms"]'); p.wait_for_timeout(400)

for label, apply in (('وضعیت «جدید»', set_status_new), ('«دارای اصطلاح مرتبط»', tick_terms)):
    def _(s, apply=apply):
        p = seed(s, LATER, 1)
        if apply is tick_terms:   # چکیده‌ی سررسید را بدون اصطلاح مرتبط کن: یک چکیده‌ی بی‌اصطلاح
            idb(p, "const r=await db.factMastery.get('physio1::Phy-A001'); await db.factMastery.delete(r.key); await db.factMastery.put({...r,key:'physio1::'+a,factId:a});", NOTERM_ID)
        p.evaluate("location.hash='#/facts/physio1/list'"); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(600)
        apply(p)
        p.evaluate("location.hash='#/'"); p.wait_for_selector('[data-start-fact-review]')
        p.tap('[data-start-fact-review]'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(800)
        t = p.inner_text('#factsRoot')
        assert 'هیچ کارتی سررسید نیست' not in t and 'نمایش جواب' in t and (NOTERM_ID if apply is tick_terms else 'Phy-A001') in t, t[:300]
    case(f'۳: فیلتر {label} روشن مانده ← «مرور چکیده‌ها» از خانه باز هم کارت سررسید را نشان می‌دهد')(_)

# ───────────── نتیجه ─────────────
ok = sum(1 for r in results if r[0])
print(f'\n{ok} PASS / {len(results) - ok} FAIL')
sys.exit(0 if ok == len(results) else 1)
