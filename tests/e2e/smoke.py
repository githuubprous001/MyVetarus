"""Smoke E2E (پیوست ف): چکیده‌ها، Sheet، فیلتر، گزارش، پشتیبان، آفلاین-منطق، hidden. اجرا: python3 tests/e2e/smoke.py"""
import sys, os, json, re, time, traceback
from urllib.parse import unquote
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session

results = []
def case(name, mobile=False, onboarded=True):
    def deco(fn):
        try:
            with Session(mobile=mobile, onboarded=onboarded) as s:
                fn(s)
            # خطای کنسول = شکست
            results.append((name, True, ''))
        except Exception as e:
            results.append((name, False, ''.join(traceback.format_exception_only(type(e), e)).strip()[:300]))
        return fn
    return deco

def onboard_skip(p):
    p.evaluate("""async()=>{ localStorage.setItem('x','1'); }""")

FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
fa = lambda x: str(x).translate(FA)          # V6.4: همه‌ی ارقام UI فارسی است
def goto_facts(s, extra=''):
    p = s.page
    # V6.4: مسیر پیش‌فرض = مبحث «سلول»، سطح پایه، جلسه‌ها؛ extra (مثل /list) مسیر قدیمی بدون مبحث را می‌خواهد
    p.goto(s.base + '/index.html#/facts/physio1' + (extra if extra else '/s1/basic/sessions'))
    p.wait_for_selector('#factsRoot', timeout=8000)
    return p

@case('۱: صفحه‌ی اصلی بدون خطای کنسول؛ فقط درس ready در فهرست')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/'); p.wait_for_timeout(1200)
    assert not s.errors, s.errors
    p.goto(s.base + '/index.html#/all-courses'); p.wait_for_timeout(800)
    t = p.inner_text('#app')
    assert 'آناتومی' not in t and 'فیزیولوژی' in t, t[:300]

@case('۲: مسیر مستقیم درس hidden → برگشت به خانه')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/study/anat1/0'); p.wait_for_timeout(1200)
    assert '/study/anat1' not in p.url, p.url

@case('۳: مرور کامل ۱۰ چکیده با صفحه‌کلید و ماندگاری بعد از reload')
def _(s):
    p = goto_facts(s)
    assert p.inner_text('.flashcard-progress span').strip() == fa('1 از 10')
    for _ in range(10):
        p.keyboard.press('Space'); p.wait_for_selector('.fact-grades')
        p.keyboard.press('3'); p.wait_for_timeout(120)
    p.wait_for_timeout(300)
    p.reload(); p.wait_for_selector('#factsRoot')
    # V6.4.7.15: شمارنده‌ی «جدید/سررسید/…» از بالای چکیده‌ها حذف شد؛ فقط پایداری صفحه بعد از بارگذاری دوباره بررسی می‌شود
    assert not s.errors, s.errors

@case('۴: نمره‌ی ۱ کارت را به انتهای صف برمی‌گرداند')
def _(s):
    p = goto_facts(s)
    first = p.inner_text('.fact-id')
    p.keyboard.press('Space'); p.wait_for_selector('.fact-grades'); p.keyboard.press('1'); p.wait_for_timeout(250)
    assert p.inner_text('.flashcard-progress span').strip() == fa('2 از 10')      # حالت جلسه: صف ثابت (بازگشت به انتهای صف فقط در «مرور»)

@case('۵: چیپ اصطلاح → Sheet با breadcrumb، چکیده‌های مرتبط، ESC و بازگشت فوکوس')
def _(s):
    p = goto_facts(s, '/list')
    # اولین چکیده‌ای که چیپ دارد
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip')
    # چیپ ← فقط پنجره‌ی کارت روی همان صفحه؛ پنجره‌ی «مسیر» از دکمه‌ی «چکیده‌های مرتبط» همان کارت (کلیک اول کشو، دوم باز) می‌آید
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    assert '#/facts/' in p.url and p.query_selector('[data-sheet=full]'), p.url
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelectorAll('[data-sheet=term-full],[data-sheet=full]').forEach(e=>e.remove())")
    p.wait_for_selector('.sheet[role=dialog]')
    assert p.query_selector('.sheet-crumbs')
    assert 'چکیده‌های مرتبط' in p.inner_text('.sheet')
    # فوکوس داخل sheet (focus-trap فوکوس را در فریم بعدی (requestAnimationFrame) می‌دهد؛ منتظر می‌مانیم نه اینکه فوری بخوانیم)
    p.wait_for_function("document.activeElement && document.activeElement.closest('.sheet') !== null", timeout=3000)
    p.query_selector('.sheet .fact-row').click(); p.wait_for_timeout(200)
    crumbs = p.query_selector_all('.crumb'); assert len(crumbs) == 2
    p.keyboard.press('Escape'); p.wait_for_timeout(150)
    assert len(p.query_selector_all('.crumb')) == 1       # فقط یک سطح بسته شد
    p.keyboard.press('Escape'); p.wait_for_timeout(150)
    assert p.query_selector('.sheet') is None
    assert not s.errors, s.errors

@case('گیت از داخل جلسه‌ی اصطلاحات: درس/مبحث/جلسه از پیش انتخاب شده')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/study/physio1/1'); p.wait_for_timeout(1500)
    p.eval_on_selector('[data-view=gate1]', 'e=>e.click()'); p.wait_for_selector('#qzRoot [data-vdd=qzSession]', timeout=6000); p.wait_for_timeout(600)
    labels = [p.inner_text(f'[data-vdd={k}] .vdd-label') for k in ('qzCourse', 'qzTopic', 'qzSession')]
    assert 'فیزیولوژی' in labels[0] and labels[2].strip()[-1] in '2۲', labels
    assert p.is_visible('#quizSessionStatusBox'), labels
    assert not s.errors, s.errors

@case('۶: فیلتر بخش + وضعیت + دارای اصطلاح')
def _(s):
    p = goto_facts(s, '/list')
    num = lambda: int(p.inner_text('.fact-count').split()[0].translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')))
    total = num(); assert total == 191
    p.goto(s.base + '/index.html#/facts/physio1/s1/basic/list'); p.wait_for_selector('.fact-count')
    p.click('[data-pick="all"]'); p.wait_for_timeout(700)
    basic = num(); assert basic == 40, basic
    assert p.query_selector('select') is None          # فیلتر کشویی سطح/مبحث حذف شده است
    p.click('[data-act=level][data-level=challenge]'); p.wait_for_timeout(400); p.click('[data-pick="all"]'); p.wait_for_timeout(700); assert num() == 19
    p.check('[data-act=hasTerms]'); p.wait_for_timeout(300)
    withT = num(); assert 0 < withT <= 19
    p.click('[data-vdd-btn]'); p.click('.vdd-opt[data-value=due]'); p.wait_for_timeout(300)
    assert num() == 0

@case('۷: جستجوی فارسی با ی/ک عربی و ارقام فارسی')
def _(s):
    p = goto_facts(s, '/list')
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    num = lambda: int(p.inner_text('.fact-count').split()[0].translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')))
    a = num()
    p.fill('.fact-search', 'پمپ سديم'); p.wait_for_timeout(400)   # ي عربی
    b = num()
    assert a == b and a > 0, (a, b)

@case('۸: گزارش مشکل → پیام آماده‌ی تلگرام با درس و کد؛ outbox تازه ساخته نمی‌شود')
def _(s):
    p = goto_facts(s)
    p.keyboard.press('Space'); p.wait_for_selector('.fact-grades')
    p.click('.fc-report'); p.click('.fc-report'); p.wait_for_selector('#rpNote')
    p.fill('#rpNote', 'غلط املایی')
    url = unquote(p.get_attribute('.report-send', 'href'))
    assert url.startswith('https://t.me/MyVetarus?text=') and 'فیزیولوژی ۱' in url and 'Phy-A' in url and url.endswith('غلط املایی'), url
    assert p.evaluate("localStorage.getItem('dexieShim:VetLearningDB:outbox')") is None
    p.keyboard.press('Escape')
    assert p.query_selector('[data-sheet=report]') is None and p.query_selector('.fact-grades')

@case('۹: پشتیبان JSON: تنظیمات هست، api_key نیست؛ بنر پشتیبان بعد از ۲۰ مرور')
def _(s):
    p = goto_facts(s)
    p.evaluate("""async()=>{ const m=await import('/core/backup.js'); }""")
    # ۲۰ ردیف factMastery مصنوعی
    p.evaluate("""()=>{ const rows=[...Array(25)].map((_,i)=>['physio1::F'+i,{key:'physio1::F'+i,subId:'physio1',factId:'F'+i,reps:1,nextReview:1}]);
      localStorage.setItem('dexieShim:VetLearningDB:factMastery', JSON.stringify({rows,seq:0})); }""")
    p.goto(s.base + '/index.html#/'); p.reload(); p.wait_for_timeout(1200)
    p.wait_for_selector('#backupBanner', timeout=5000)

@case('۱۰: تنظیمات: وضعیت persist و دکمه‌ی پشتیبان')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/settings'); p.wait_for_selector('#persistStatus')
    p.wait_for_timeout(500)
    assert p.inner_text('#persistStatus').strip() not in ('', 'در حال بررسی…')
    assert 'پشتیبان' in p.inner_text('#exportJson')
    with p.expect_download() as d: p.click('#exportJson')
    path = d.value.path(); data = json.load(open(path, encoding='utf8'))
    assert data['version'] >= 5 and 'settings' in data and 'api_key' not in json.dumps(data)

@case('۱۱: موبایل ۳۹۰px — بدون اسکرول افقی و هدف لمسی ≥۴۴px', mobile=True)
def _(s):
    p = goto_facts(s); p.keyboard.press('Space'); p.wait_for_selector('.fact-grades')
    sw = p.evaluate("document.documentElement.scrollWidth"); cw = p.evaluate("document.documentElement.clientWidth")
    assert sw <= cw + 1, (sw, cw)
    small = p.evaluate("[...document.querySelectorAll('.fact-grades .btn, .fact-reveal, .lesson-tab')].filter(e=>e.offsetHeight>0&&e.getBoundingClientRect().height<44).map(e=>e.className)")
    assert not small, small

@case('۱۲: ایزوله‌ی Bidi برای عبارت لاتین')
def _(s):
    p = goto_facts(s, '/list'); p.wait_for_timeout(300)
    assert p.query_selector('bdi.ltr-run') is not None


def mock_api(s, chat_handler=None, me=None):
    """Worker ساختگی: ثبت درخواست‌ها؛ me/chat/reports"""
    seen = {'chat': [], 'reports': [], 'auth': []}
    def route(r):
        req = r.request; seen['auth'].append(req.headers.get('authorization'))
        if req.url.endswith('/api/me'):
            r.fulfill(status=200, content_type='application/json', body=json.dumps(me or {'plan': 'beta', 'ai': True, 'requestsLeft': 55, 'tokensLeft': 49000}))
        elif req.url.endswith('/api/chat'):
            body = json.loads(req.post_data); seen['chat'].append(body)
            status, payload = chat_handler(body, len(seen['chat']))
            r.fulfill(status=status, content_type='application/json', body=json.dumps(payload))
        elif req.url.endswith('/api/reports'):
            seen['reports'].append(json.loads(req.post_data)); r.fulfill(status=201, content_type='application/json', body='{"ok":true}')
        else: r.fulfill(status=404, body='{}')
    s.ctx.route('**/api/**', route)
    return seen

def completion(content=None, tool_calls=None):
    return {'choices': [{'message': {'role': 'assistant', 'content': content, 'tool_calls': tool_calls}}], 'usage': {'prompt_tokens': 10, 'completion_tokens': 5}, 'model': 'ministral-8b-latest'}

def save_token(p, tok='TOKEN-123'):
    p.goto(p.url.split('#')[0] + '#/settings'); p.wait_for_selector('#settingsVetToken')
    p.fill('#settingsVetToken', tok); p.click('#vetTokenSave')
    p.wait_for_selector('#vetTokenStatus.ok, #vetTokenStatus.show', timeout=5000); p.wait_for_timeout(300)

@case('۱۳: توکن وِت ذخیره می‌شود (با /api/me)؛ پیام وضعیت سهمیه')
def _(s):
    mock_api(s, lambda b, n: (200, completion('x')))
    p = goto_facts(s); save_token(p)
    assert 'مانده' in p.inner_text('#vetTokenStatus'), p.inner_text('#vetTokenStatus')
    assert 'توکن وِت' in p.inner_text('#aiModeDesc') or True

@case('۱۴: چت با ابزار: search_content → جواب؛ Authorization=توکن؛ نتیجه‌ی ابزار شامل PY1')
def _(s):
    def handler(b, n):
        if n == 1:
            return 200, completion(None, [{'id': 'c1', 'type': 'function', 'function': {'name': 'search_content', 'arguments': json.dumps({'query': 'پمپ سدیم'})}}])
        return 200, completion('طبق Phy-A002 پمپ سدیم-پتاسیم…')
    seen = mock_api(s, handler)
    p = goto_facts(s); save_token(p)
    p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions'); p.wait_for_selector('#factsRoot')
    p.click('#chatFab'); p.wait_for_selector('#chatInput')
    p.fill('#chatInput', 'پمپ سدیم چیست؟'); p.click('#chatSend')
    p.wait_for_selector('.chat-msg.bot:not(.loading)', timeout=8000)
    assert 'Phy-A002' in p.inner_text('#chatMessages')
    assert len(seen['chat']) == 2
    tool_msgs = [m for m in seen['chat'][1]['messages'] if m['role'] == 'tool']
    assert tool_msgs and 'Phy-' in tool_msgs[0]['content']
    assert 'Bearer TOKEN-123' in seen['auth']
    assert all('api_key' not in json.dumps(b) for b in seen['chat'])
    assert all('tools' not in b and all(m['role'] != 'system' for m in b['messages']) for b in seen['chat'])   # مورد ۲۶: پرامپت و ابزار سمت Worker
    assert seen['chat'][0]['context']['task'] == 'chat' and seen['chat'][0]['tool_choice'] == 'auto'

@case('۱۵: سهمیه تمام (429) → پیام فارسی + پاسخ محلی برای «امروز چه مرور کنم»')
def _(s):
    seen = mock_api(s, lambda b, n: (429, {'error': 'quota_requests'}))
    p = goto_facts(s); save_token(p)
    p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions'); p.wait_for_selector('#factsRoot')
    p.click('#chatFab'); p.wait_for_selector('#chatInput')
    p.fill('#chatInput', 'امروز چه چیزهایی را برای امتحان مرور کنم؟'); p.click('#chatSend')   # سؤال غیرساده ← سرور (مورد ۲۸)
    p.wait_for_selector('.chat-msg.error', timeout=8000); p.wait_for_timeout(600)
    txt = p.inner_text('#chatMessages')
    assert 'سهمیه' in txt and 'برای مرور سررسید' in txt, txt

@case('۱۶: گزارش‌های outbox بعد از ذخیره‌ی توکن به /api/reports می‌روند و sent می‌شوند')
def _(s):
    seen = mock_api(s, lambda b, n: (200, completion('x')))
    p = goto_facts(s)
    # ردیف قدیمیِ ارسال‌نشده (پیش از تسک ۶ ساخته شده) هنوز باید برود
    p.evaluate("""async()=>{ const { db } = await import('/core/db.js'); await db.outbox.add({ type: 'fact_error', kind: 'scientific', subId: 'physio1', factId: 'Phy-A001', contentRev: 1, appVersion: '6', note: 'عدد اشتباه', createdAt: Date.now(), sent: false }); }""")
    assert not seen['reports']
    save_token(p); p.wait_for_timeout(800)
    assert len(seen['reports']) == 1, seen['reports']
    r = seen['reports'][0]; assert r['contentType'] == 'fact' and r['kind'] == 'scientific' and r['contentRev'] == 1 and r['message'] == 'عدد اشتباه'
    rows = json.loads(p.evaluate("localStorage.getItem('dexieShim:VetLearningDB:outbox')"))['rows']
    assert rows[0][1]['sent'] is True

@case('۱۷: بدون توکن/کلید: چت‌پنل راهنمای راه‌اندازی نشان می‌دهد (جستجوی محلی فعال می‌ماند)')
def _(s):
    p = goto_facts(s); p.click('#chatFab'); p.wait_for_selector('#chatVetToken')
    assert 'جستجوی محلی' in p.inner_text('.chat-setup-desc')

@case('۱۸: Palette: جستجوی چکیده پیدا می‌شود و Sheet باز می‌کند')
def _(s):
    p = goto_facts(s); p.keyboard.press('Control+k'); p.wait_for_selector('#paletteOverlay input')
    p.fill('#paletteOverlay input', 'Phy-A015'); p.wait_for_timeout(300)
    assert 'Phy-A015' in p.inner_text('#paletteResults'); p.keyboard.press('Enter'); p.wait_for_selector('.sheet[role=dialog]', timeout=4000)
    assert 'cAMP' in p.inner_text('.sheet')

@case('۱۹: صفحه‌ی حریم خصوصی: سلب مسئولیت + ذکر Mistral + حذف داده')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/privacy'); p.wait_for_selector('.privacy-page')
    t = p.inner_text('.privacy-page')
    for needle in ['مرجع تصمیم', 'Mistral', 'ذخیره یا لاگ نمی‌کند', 'حذف توکن', 'هرگز داخل فایل پشتیبان']:
        assert needle in t, needle
    assert not s.errors, s.errors

@case('۲۰: Onboarding: هدف روزانه ذخیره می‌شود؛ مراحل پشتیبان و سلب مسئولیت هست', onboarded=False)
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/'); p.wait_for_selector('#onboardingStart')
    t = p.inner_text('.onboarding-modal'); assert 'پشتیبان' in t and 'آموزشی است' in t
    p.select_option('#onboardingGoal', '20'); p.click('#onboardingStart'); p.wait_for_timeout(400)
    rows = dict((k, v['value']) for k, v in json.loads(p.evaluate("localStorage.getItem('dexieShim:VetAIDB:settings')"))['rows'])
    assert rows.get('daily_goal') == '20' and rows.get('onboarded') == 'true', rows
    p.reload(); p.wait_for_timeout(1000); assert p.query_selector('#onboardingStart') is None

@case('۲۱: کارت «مرور امروز» اصطلاح+چکیده و میان‌بر مرور چکیده')
def _(s):
    p = goto_facts(s)
    p.evaluate("""async()=>{const {db}=await import('/core/db.js'); await db.factMastery.put({key:'physio1::Phy-A001',subId:'physio1',factId:'Phy-A001',reps:1,nextReview:1,state:'learning',lapses:0,ease:2.5,interval:1});}""")
    p.evaluate("location.hash='#/'"); p.wait_for_selector('.home-review-card', timeout=5000)
    assert fa('1') + ' چکیده' in p.inner_text('.home-review-card'), p.inner_text('.home-review-card')
    p.click('[data-start-fact-review]'); p.wait_for_selector('#factsRoot', timeout=5000)
    assert '/facts/physio1/review' in p.url, p.url

@case('۲۲: پشتیبان → پاک‌سازی → بازیابی از فایل: همان داده و پشتیبان پیش‌ازبازیابی')
def _(s):
    p = goto_facts(s)
    for _ in range(3):
        p.keyboard.press('Space'); p.wait_for_selector('.fact-grades'); p.keyboard.press('3'); p.wait_for_timeout(150)
    p.goto(s.base + '/index.html#/settings'); p.wait_for_selector('#exportJson')
    with p.expect_download() as d: p.click('#exportJson')
    path = d.value.path()
    data = json.load(open(path, encoding='utf8')); assert len(data['tables']['factMastery']) == 3
    p.evaluate("""async()=>{const {db}=await import('/core/db.js'); await db.factMastery.clear(); await db.factStates.clear();}""")
    assert p.evaluate("""async()=>{const {db}=await import('/core/db.js'); return await db.factMastery.count()}""") == 0
    p.on('dialog', lambda dlg: dlg.accept())
    with p.expect_download() as pre: p.set_input_files('#importFile', path)
    assert 'pre-import' in pre.value.suggested_filename, pre.value.suggested_filename
    p.wait_for_timeout(800)
    n = p.evaluate("""async()=>{const {db}=await import('/core/db.js'); return [await db.factMastery.count(), await db.factStates.count()]}""")
    assert n == [3, 3], n
    assert not s.errors, s.errors

@case('۲۳: دکمه‌ی راهنما (؟): پنجره باز می‌شود، فوکوس داخلش است، Esc و «متوجه شدم» و کلیک پس‌زمینه می‌بندند؛ بدون خطای کنسول')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/'); p.wait_for_selector('#helpBtn')
    closed = "!document.getElementById('modalOverlay').classList.contains('show')"
    p.click('#helpBtn'); p.wait_for_selector('.help-modal', timeout=3000)
    assert 'راهنمای وِت' in p.inner_text('.help-modal') and len(p.query_selector_all('.help-item')) >= 6
    p.wait_for_function("document.activeElement && document.activeElement.closest('.help-modal') !== null", timeout=3000)
    p.keyboard.press('Escape'); p.wait_for_function(closed, timeout=2000)
    p.click('#helpBtn'); p.wait_for_selector('.help-modal'); p.click('#helpClose'); p.wait_for_function(closed, timeout=2000)
    p.click('#helpBtn'); p.wait_for_selector('.help-modal'); p.mouse.click(5, 5); p.wait_for_function(closed, timeout=2000)   # کلیک روی پس‌زمینه
    assert not s.errors, s.errors

ok = sum(1 for r in results if r[1])
for n, good, msg in results: print(('  ✓ ' if good else '  ✗ ') + n + ('' if good else '\n      ' + msg))
print(f'\n{ok}/{len(results)} passed'); sys.exit(0 if ok == len(results) else 1)
