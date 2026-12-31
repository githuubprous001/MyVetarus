"""V6.5.4.76 — فاز ۳، موارد ۲۷ تا ۲۹ چک‌لیست (بخش مرورگری). اجرا: python3 tests/e2e/v65476.py

فهرست بخش‌ها: ۱) کمک‌ها  ۲) علامت‌زدن اصطلاح ناموجود (۲۹)  ۳) سؤال ساده = پاسخ محلی (۲۸)  ۴) ابزارهای مرتبط (۲۸)  ۵) متن حریم (۲۷)
"""
import os, sys, json, traceback
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session

# ───────────── ۱) کمک‌ها ─────────────
results = []
def case(name):
    def deco(fn):
        try:
            with Session(mobile=True) as s:
                fn(s); assert not s.errors, s.errors
            results.append(True); print('  ✓', name, flush=True)
        except Exception as e:
            results.append(False); print('  ✗', name, '\n    ', str(e)[:300], flush=True)
            if os.environ.get('TRACE'): traceback.print_exc()
    return deco

def idb(p, code):
    return p.evaluate("async()=>{const {db,aidb}=await import('/core/db.js');" + code + "}")

def call(name, args):
    return {'choices': [{'message': {'role': 'assistant', 'content': '', 'tool_calls': [{'id': 'c1', 'type': 'function',
        'function': {'name': name, 'arguments': json.dumps(args)}}]}}]}
TEXT = {'choices': [{'message': {'role': 'assistant', 'content': 'پایان'}}]}

def open_chat(s, first=TEXT):
    """مدل ساختگی (کلید شخصی): پاسخ اول = first، بعدی‌ها متن. خروجی: صفحه و بدنه‌ی درخواست‌ها."""
    seen = []
    def model(route):
        seen.append(json.loads(route.request.post_data))
        route.fulfill(status=200, content_type='application/json', body=json.dumps(first if len(seen) == 1 else TEXT))
    s.ctx.route('https://api.mistral.ai/**', model)
    p = s.open('#/'); p.wait_for_timeout(700)
    p.evaluate("location.hash='#/facts/physio1/list'"); p.wait_for_selector('.fact-row'); p.wait_for_timeout(500)
    idb(p, "await aidb.settings.put({key:'api_key',value:'K'});")
    p.tap('#chatFab'); p.wait_for_selector('#chatInput'); p.wait_for_timeout(600)
    return p, seen

def ask(p, text):
    p.fill('#chatInput', text); p.tap('#chatSend')

def done(p):
    p.wait_for_selector('.chat-msg.loading', state='detached', timeout=8000); p.wait_for_timeout(300)

STATES = "return (await db.states.toArray()).filter(x=>x.isHard||x.isProblem||/nope/i.test(x.key)).map(x=>x.key)"

# ───────────── ۲) اصطلاح ناموجود ─────────────
for tool in ('mark_as_hard', 'mark_as_problem', 'unmark_term'):
    def _(s, tool=tool):
        p, seen = open_chat(s, call(tool, {'subId': 'physio1', 'termEn': 'Nope term'}))
        ask(p, 'اصطلاح Nope term را سخت علامت بزن'); p.wait_for_timeout(1500)
        assert p.query_selector('#toolConfirm') is None, 'برای اصطلاح ناموجود تأیید خواسته شد'
        done(p)
        assert idb(p, STATES) == [], idb(p, STATES)
        assert 'پیدا نشد' in [m for m in seen[1]['messages'] if m['role'] == 'tool'][0]['content']
    case(f'۲۹: {tool} برای اصطلاح ناموجود رکورد نمی‌سازد و تأیید نمی‌خواهد')(_)

@case('۲۹: اصطلاح واقعی با حروف دیگر ← همان رکورد اصلی (نه رکورد دوم)')
def _(s):
    p, seen = open_chat(s, call('mark_as_hard', {'subId': 'physio1', 'termEn': ' graded POTENTIAL '}))
    ask(p, 'graded potential را سخت علامت بزن'); p.wait_for_selector('#toolConfirm'); p.tap('#toolConfirm'); done(p)
    rows = idb(p, "return (await db.states.toArray()).filter(x=>x.isHard)")
    assert [(r['termEn'], r['key'] == 'physio1::' + str(r['termId'])) for r in rows] == [('Graded potential', True)], rows

# ───────────── ۳) سؤال ساده ─────────────
@case('۲۸: سؤال‌های ساده بدون درخواست به مدل جواب می‌گیرند')
def _(s):
    p, seen = open_chat(s)
    for q in ('اصطلاحات سخت من کدام‌اند؟', 'آمار کلی من چطوره؟', 'امروز چه چیزهایی را باید مرور کنم؟', 'اصطلاحات مشکل‌دار کدام‌اند؟'):
        n = len(p.query_selector_all('.chat-msg.bot')); ask(p, q)
        p.wait_for_function("n=>document.querySelectorAll('.chat-msg.bot').length>n", arg=n, timeout=5000)
    assert seen == [], f'{len(seen)} درخواست رفت'
    assert '۲۰۰' in p.inner_text('#chatMessages'), p.inner_text('#chatMessages')

@case('۲۸: سؤال علمی که واژه‌ی «سخت» دارد به مدل می‌رود')
def _(s):
    p, seen = open_chat(s); ask(p, 'چرا دیواره‌ی رگ سخت می‌شود؟'); done(p)
    assert len(seen) == 1

# ───────────── ۴) ابزارهای مرتبط ─────────────
@case('۲۸: برای سؤال علمی فقط ابزارهای محتوا فرستاده می‌شود')
def _(s):
    p, seen = open_chat(s); ask(p, 'پمپ سدیم چیست؟'); done(p)
    names = [t['function']['name'] for t in seen[0]['tools']]
    assert names == ['search_content', 'get_content'], names

# ───────────── ۵) متن حریم ─────────────
@case('۲۷: صفحه‌ی حریم مدت نگهداری داده‌ی سرور را می‌گوید')
def _(s):
    p = s.open('#/'); p.wait_for_timeout(500); p.evaluate("location.hash='#/privacy'"); p.wait_for_timeout(900)
    t = p.inner_text('main.content')
    assert 'مدت نگهداری' in t and '۹۰ روز' in t and '۳۶۵ روز' in t, t[-600:]

print(f'\n{sum(results)} PASS · {len(results) - sum(results)} FAIL')
sys.exit(0 if all(results) else 1)
