"""E2E مخصوص V6.4 (Chromium/موبایل): پنجره‌ی درس، فلش‌کارت، فهرست و شمارش یکتا، حلقه‌ی گیت، آمار، جستجو، اهداف، ارقام فارسی،
Reduced Motion و منوی کشویی. اجرا: python3 tests/e2e/v64.py   (خروجی: PASS/FAIL؛ کد خروج ≠ ۰ در صورت شکست)"""
import sys, os, re, json, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V64_SHOTS', tempfile.mkdtemp(prefix='v64-shots-'))
_fails = []

def chip_to_sheet(p, chip='.term-chip'):
    """V6.4.7.34: چیپ اصطلاحِ پایین چکیده دیگر پنجره‌ی «مسیر» را مستقیم باز نمی‌کند (به لیست اصطلاحات می‌رود و پنجره‌ی کارت همان اصطلاح را باز می‌کند)؛
    پنجره‌ی «چکیده‌های مرتبط» از دکمه‌ی همان کارت (کلیک اول کشو، کلیک دوم باز می‌کند) می‌آید. پنجره‌ی کارت برداشته می‌شود تا انتخابگرهای قدیمیِ «.sheet» فقط پنجره‌ی مسیر را بگیرند."""
    p.click(chip); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelectorAll('[data-sheet=term-full],[data-sheet=full]').forEach(e=>e.remove())")
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

# ---------- بخش a ----------
with Session(mobile=True) as s:
    p = s.open('#/all-courses'); p.wait_for_timeout(1000)
    card = p.query_selector('.course-card.v64')
    ok(card is not None, 'course card v64 exists')
    t = p.inner_text('.course-card.v64'); print(repr(t))
    ok('۰ مبحث' in t and '۰ جلسه' in t and 'تکمیل‌شده' not in t and 'مطالعه‌شده' not in t, 'card stats text «n مبحث» / «n جلسه» (Persian digits)')
    ok('همه درس‌ها' not in p.inner_text('main'), 'no «همه درس‌ها» title on courses page')
    p.screenshot(path=SHOTS + '/courses.png')
    p.click('.course-card.v64'); p.wait_for_timeout(900)
    ok('/course/physiology' in p.url, 'course window route ' + p.url)
    ok(p.query_selector('.course-window') is not None, 'course window rendered')
    names = [e.inner_text().split('\n')[0] for e in p.query_selector_all('.cw-topic .liquid-label')]
    print(names)
    ok(names == ['مقدمات و فیزیولوژی سلول','عضله','اعصاب','تنفس','گوارش','قلب و گردش خون','کلیه و مایعات','غدد درون‌ریز','تولید مثل و شیردهی'] , f'۹ مبحث به ترتیب آسان ← سخت ({names})')
    p.screenshot(path=SHOTS + '/course_terms.png')
    p.click('[data-cw-tab="facts"]'); p.wait_for_timeout(600)
    names2 = [e.inner_text() for e in p.query_selector_all('.cw-topic .liquid-label')]
    ok(names2 == names, 'same topic order in facts tab')
    p.screenshot(path=SHOTS + '/course_facts.png')
    print('errors', s.errors)

# ---------- بخش b ----------
with Session(mobile=True) as s:
    p = s.open('#/course/physiology/terms'); p.wait_for_timeout(900)
    p.click('[data-cw-topic="physio1.s2"]'); p.wait_for_timeout(1200)
    print(p.url)
    ok('study/physio1/7' in p.url, 'muscle topic opens legacy session 7')
    circles = p.query_selector_all('.session-circle')
    ok(len(circles) == 5, f'topic shows 5 session circles ({len(circles)})')
    nums = [c.inner_text().strip() for c in circles]; print(nums)
    ok(nums == ['۱','۲','۳','۴','۵'], 'local numbering')
    # flashcard flip
    fc = p.query_selector('.flashcard')
    st = p.evaluate("""()=>{const f=document.querySelector('.flashcard');const a=getComputedStyle(f.querySelector('.flashcard-front')).visibility,b=getComputedStyle(f.querySelector('.flashcard-back')).visibility;return [a,b]}""")
    ok(st == ['visible','hidden'], f'before flip front visible {st}')
    p.click('.flashcard', position={'x':24,'y':24}); p.wait_for_timeout(900)
    st = p.evaluate("""()=>{const f=document.querySelector('.flashcard');const a=getComputedStyle(f.querySelector('.flashcard-front')).visibility,b=getComputedStyle(f.querySelector('.flashcard-back')).visibility;const r=f.querySelector('.flashcard-back').getBoundingClientRect();return [a,b,Math.round(r.width),Math.round(r.height), f.getAttribute('aria-pressed')]}""")
    ok(st[0]=='hidden' and st[1]=='visible' and st[2]>100 and st[4]=='true', f'after flip back visible {st}')
    p.screenshot(path=SHOTS + '/flip.png')
    p.click('.flashcard', position={'x':24,'y':24}); p.wait_for_timeout(900)
    st = p.evaluate("""()=>{const f=document.querySelector('.flashcard');return [getComputedStyle(f.querySelector('.flashcard-front')).visibility,getComputedStyle(f.querySelector('.flashcard-back')).visibility]}""")
    ok(st == ['visible','hidden'], f'flip back to front {st}')
    # study all 10 in session 7 via flashcards
    for i in range(10):
        p.click('.flashcard', position={'x':24,'y':24}); p.wait_for_timeout(250)
        nxt = p.query_selector('[data-flashcard-next]')
        if nxt: nxt.click(); p.wait_for_timeout(350)
    p.wait_for_timeout(800)
    cp = p.inner_text('.container')[:200]; print(cp.replace('\n',' | '))
    ring = p.evaluate("""()=>document.querySelector('.session-circle[data-session="7"] .ring-q.on')?1:0""")
    ok(ring == 1, f'study quarter filled after session {ring}')   # V6.4.3: بدون «or True»
    p.goto(s.base + '/index.html#/course/physiology/terms'); p.wait_for_timeout(1000)
    t = p.inner_text('[data-cw-topic="physio1.s2"]'); print(repr(t))
    ok('۱ از ۵ جلسه' in t, 'muscle topic: 1 of 5 sessions')
    t2 = p.inner_text('.course-window')
    p.screenshot(path=SHOTS + '/course_after.png')
    p.goto(s.base + '/index.html#/all-courses'); p.wait_for_timeout(900)
    print(repr(p.inner_text('.course-card.v64')))
    print('errors', s.errors)

# ---------- بخش c ----------
with Session(mobile=True) as s:
    # --- terms list mode ---
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1000)
    p.click('[data-study-mode="list"]'); p.wait_for_timeout(700)
    rows = p.query_selector_all('.term-row'); ok(len(rows) == 10, f'list rows {len(rows)}')
    p.evaluate("window.scrollTo(0, document.body.scrollHeight)"); p.wait_for_timeout(1500)
    ok(len(p.query_selector_all('.term-row.is-opened')) == 0, 'scroll alone opens nothing')
    p.click('.term-row >> nth=0'); p.wait_for_timeout(600)
    ok(p.query_selector('.sheet-overlay[data-sheet="term-full"]') is not None, 'full card sheet opened')
    p.keyboard.press('Escape'); p.wait_for_timeout(300)
    ok(len(p.query_selector_all('.term-row.is-opened')) == 1, 'one row green')
    # reload: persisted
    p.reload(); p.wait_for_selector('.term-row', timeout=15000); p.wait_for_timeout(1200)   # اول رسم فهرست، بعد شمارش (دستگاه کند)
    p.click('[data-study-mode="list"]') if p.query_selector('[data-study-mode="list"]:not(.active)') else None
    p.wait_for_timeout(500)
    ok(len(p.query_selector_all('.term-row.is-opened')) == 1, 'opened persisted after reload')
    ok('۱ از ۱۰ باز شده' in p.inner_text('.list-progress'), 'progress text ' + p.inner_text('.list-progress'))
    for i in range(1, 10):
        p.click(f'.term-row >> nth={i}'); p.wait_for_timeout(350); p.keyboard.press('Escape'); p.wait_for_timeout(250)
    p.wait_for_timeout(500)
    ok(len(p.query_selector_all('.term-row.is-opened')) == 10, 'all 10 opened')
    ring = p.evaluate("""()=>document.querySelector('.session-circle[data-session="0"] .ring-q.on')?1:0""")
    ok(ring == 1, 'session 0 study quarter filled after opening all in list')
    # --- facts ---
    p.goto(s.base + '/index.html#/course/physiology/facts'); p.wait_for_timeout(900)
    p.click('[data-cw-topic="physio1.s1"]'); p.wait_for_timeout(1200)
    print(p.url)
    ok('/facts/physio1/s1/basic/sessions' in p.url or 'facts/physio1/s1' in p.url, 'facts url')
    ok(len(p.query_selector_all('.fact-level .btn')) == 2, 'تب‌های سطح «پایه | چالشی» در «جلسه‌ها» هست')
    ok(p.query_selector('select') is None, 'no <select> elements in facts view')
    p.click('[data-vdd-btn]'); p.wait_for_timeout(300)
    opts = [e.inner_text().replace('\n',' ') for e in p.query_selector_all('.vdd-opt')]; print(opts)
    ok(len(opts) == 8, '8 status options')
    p.keyboard.press('Escape'); p.wait_for_timeout(200)
    ok(p.query_selector('.vdd.open') is None, 'Esc closes dropdown')
    nsess = len(p.query_selector_all('.fact-sessions .session-circle')); ok(nsess == 4, f'sessions {nsess} (۴۰ چکیده‌ی پایه = ۴ جلسه)')
    # reveal 10 via space
    for i in range(10):
        p.keyboard.press('Space'); p.wait_for_timeout(250)
        p.keyboard.press('3'); p.wait_for_timeout(350)
    p.wait_for_timeout(500)
    print(p.inner_text('#factsRoot')[:260].replace('\n',' | '))
    p.click('[data-act="tab"][data-tab="list"]'); p.wait_for_timeout(700)
    ok(len(p.query_selector_all('.fact-level .btn')) == 2, 'در لیست: تب‌های پایه | چالشی')
    p.click('[data-pick="all"]'); p.wait_for_timeout(700)   # تسک ۷: کتاب = همه‌ی جلسه‌ها
    ok(len(p.query_selector_all('.fact-row')) == 40, 'پایه: ۴۰ -> %d' % len(p.query_selector_all('.fact-row')))
    p.click('[data-act="level"][data-level="challenge"]'); p.wait_for_timeout(700)
    p.click('[data-pick="all"]'); p.wait_for_timeout(700)
    ok(len(p.query_selector_all('.fact-row')) == 19, 'challenge list rows 19 -> %d' % len(p.query_selector_all('.fact-row')))
    p.click('.fact-row >> nth=0'); p.wait_for_timeout(500)
    ok(p.query_selector('.sheet-overlay[data-sheet="full"]') is not None, 'fact full sheet')
    p.keyboard.press('Escape'); p.wait_for_timeout(300)
    ok(len(p.query_selector_all('.fact-row.is-opened')) == 1, 'fact row green')
    p.screenshot(path=SHOTS + '/facts_list.png')
    print('errors', s.errors)

# ---------- بخش d ----------
with Session(mobile=True) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1000)
    p.evaluate("""async()=>{const {db}=await import('./core/db.js');
      const mk=(mode,c,t,extra={})=>({subId:'physio1',mode,sessionNum:0,round:1,startTime:Date.now()-5000,endTime:Date.now(),totalQuestions:t,correctCount:c,wrongCount:t-c,currentIndex:t,...extra});
      await db.sessions.add(mk('gate1',3,10)); await db.sessions.add(mk('gate1',2,10)); await db.sessions.add(mk('gate2',4,10)); await db.sessions.add(mk('gate3',9,10));
      await db.sessions.add(mk('gate3',1,10,{endTime:Date.now()+1}));}""")
    p.reload()
    # به‌جای صبر ثابت: منتظر رسم داده‌ی سه گیت در حلقه و یادداشت (رنگ‌ها و درصدها را assertionهای پایین می‌سنجند)
    try: p.wait_for_function("""()=>document.querySelectorAll('.session-circle[data-session="0"] .ring-q.on').length>=3 && !!document.querySelector('.gate-note')""", timeout=15000)
    except Exception as e: print('ring not rendered in time:', str(e).split('\n')[0])
    cols = p.evaluate("""()=>[...document.querySelectorAll('.session-circle[data-session="0"] .ring-q')].map(c=>c.getAttribute('stroke'))""")
    print(cols)
    ok(cols[1]=='#9c1a22' and cols[2]=='#86c440' and cols[3]=='#4db6f5', 'quarters: gate1 blood-red(best 30), gate2 grass-green(40, green now ends at 40), gate3 sky-blue(best 90 kept)')
    note = p.inner_text('.gate-note'); print(note.replace('\n',' | '))
    ok('٪۳۰' in note and '٪۴۰' in note and '٪۹۰' in note, 'best percentages shown with ٪ on the left of the number (rerun does not erase best)')
    ok(p.evaluate("""()=>document.querySelectorAll('.session-circle[data-session="1"] .ring-q.on').length""") == 0, 'untouched session has no filled quarter')
    p.screenshot(path=SHOTS + '/ring.png', clip={'x':0,'y':60,'width':390,'height':220})
    # --- mastery card ---
    p.goto(s.base + '/index.html#progress'); p.wait_for_timeout(1200)
    cards = p.query_selector_all('.stat6-card'); ok(len(cards)==6, f'6 stat cards ({len(cards)})')
    labels = [c.query_selector('.stat6-label').inner_text() for c in cards]; print(labels)
    ok(labels == ['پیشرفت کلی','تسلط کلی','اصطلاحات','چکیده‌ها','اصطلاحات امروز','چکیده‌های امروز'], 'card order')
    print([c.inner_text().replace('\n',' / ') for c in cards])
    p.screenshot(path=SHOTS + '/stats.png')
    # --- search ---
    p.goto(s.base + '/index.html#/'); p.wait_for_timeout(900)
    p.fill('[data-home-search-input]', 'پمپ سدیم'); p.wait_for_timeout(500)
    n = len(p.query_selector_all('.ac-item')); ok(1 <= n <= 10, f'autocomplete {n}')
    p.screenshot(path=SHOTS + '/ac.png')
    p.keyboard.press('Enter'); p.wait_for_timeout(900)
    ok('results' in p.url, 'results route ' + p.url)
    cnt = p.inner_text('[data-rs-count]'); print(cnt)
    p.goto(s.base + '/index.html#/results/' + 'ا'); p.wait_for_timeout(900)
    cnt = p.inner_text('[data-rs-count]'); print(cnt)
    shown0 = len(p.query_selector_all('.rs-card'))
    p.evaluate("document.querySelector('[data-rs-more-btn]')?.click()"); p.wait_for_timeout(400)
    shown1 = len(p.query_selector_all('.rs-card')); ok(shown1 > shown0 > 0, f'results load more {shown0}->{shown1}')
    p.goto(s.base + '/index.html#/results/' + '%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E'); p.wait_for_timeout(700)
    ok(p.query_selector('.results-page img') is None, 'no HTML injection from query')
    # --- goals & profile ---
    p.goto(s.base + '/index.html#goals'); p.wait_for_timeout(900)
    def pick(dd, val):
        p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(250)
        p.click(f'[data-vdd="{dd}"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(900)
    vis = lambda sel: p.is_visible(sel)
    t0 = p.inner_text('.goals-page')
    ok('عدد صفر یعنی' not in t0 and 'تقویم شمسی' not in t0, 'goals: old hint text removed')
    ok(not vis('[data-vdd="gfMode"]') and not vis('[data-vdd="gfPeriod"]') and not vis('[data-gf-input]') and not vis('[data-gf-save]'), 'goals: only first dropdown visible at start')
    bb = lambda sel: p.query_selector(sel).bounding_box()
    ok(p.evaluate("document.querySelector('[data-vdd=\"gfMode\"] .vdd-label').textContent") == 'نوع مطالعه' and 'شیوه' not in p.evaluate("document.querySelector('.gf').textContent"), 'goals: «شیوه» renamed to «نوع مطالعه»')
    pick('gfKind', 'terms')
    ok(vis('[data-vdd="gfMode"]') and not vis('[data-vdd="gfPeriod"]'), 'goals: mode dropdown appears for terms, period still hidden')
    kb, mb = bb('[data-vdd="gfKind"] .vdd-btn'), bb('[data-vdd="gfMode"] .vdd-btn')
    ok(mb['x'] < kb['x'] and abs(mb['y'] - kb['y']) < 2 and abs(mb['width'] - kb['width']) < 1 and abs(mb['height'] - kb['height']) < 1, 'goals: mode is left of kind (top row), same size')
    gb = bb('[data-gf]')
    ok(kb['x'] + kb['width'] <= gb['x'] + gb['width'] and gb['x'] + gb['width'] - (kb['x'] + kb['width']) < 14 and mb['x'] - gb['x'] < 14, f'goals: two rectangles reach near the big frame edges (right gap {gb["x"]+gb["width"]-kb["x"]-kb["width"]:.1f}, left gap {mb["x"]-gb["x"]:.1f})')
    ok(abs(kb['height'] - 48) < 1, f'goals: dropdown height 48 (V6.5.4.12: text-to-edge distance halved, 64→48) ({kb["height"]}px)')
    pick('gfMode', 'sessions')
    ok(vis('[data-vdd="gfPeriod"]') and not vis('[data-gf-input]'), 'goals: period appears after mode')
    pb = bb('[data-vdd="gfPeriod"] .vdd-btn')
    ok(abs(pb['x'] - kb['x']) < 1 and pb['y'] > kb['y'] + kb['height'] and abs(pb['width'] - kb['width']) < 1, 'goals: period directly under kind (bottom right), same size')
    h_before = bb('[data-gf]')['height']
    pick('gfPeriod', 'weekly')
    nb = bb('[data-gf-numbox]')
    ok(vis('[data-gf-input]') and vis('[data-gf-save]') and abs(nb['x'] - mb['x']) < 1 and abs(nb['y'] - pb['y']) < 2 and abs(nb['width'] - pb['width']) < 1 and abs(nb['height'] - pb['height']) < 1, 'goals: number box bottom-left (under mode), same size as period; save visible')
    ok(bb('[data-gf]')['height'] > h_before + 40, 'goals: rectangle grew in height')
    p.fill('[data-gf-input]', '12abc'); ok(p.input_value('[data-gf-input]') == '۱۲', 'goals: digits only, Persian')
    p.click('[data-gf-save]'); p.wait_for_timeout(600)
    ok(p.query_selector('[data-gf-save].done') is not None, 'goals: save feedback shown')
    p.wait_for_timeout(1800)   # ~2.4s after save: still «هدف ذخیره شد» (was 1.9s before)
    ok(p.query_selector('[data-gf-save].done') is not None and 'هدف ذخیره شد' in p.inner_text('[data-gf-save]'), 'goals: «هدف ذخیره شد» still shown at ~2.4s')
    p.wait_for_timeout(1100)   # ~3.5s: V6.5.4.12 — «هدف ذخیره شد» ۳ ثانیه می‌ماند (قبلاً ۴) و بعد «ذخیره هدف» برمی‌گردد
    ok(p.query_selector('[data-gf-save].done') is None and p.evaluate("getComputedStyle(document.querySelector('.gf-save-idle')).opacity") == '1', 'goals: after 3s button is back to «ذخیره هدف»')
    saved = json.loads(p.evaluate("(()=>{const r=JSON.parse(localStorage.getItem('dexieShim:VetAIDB:settings')||'{}').rows||[];const g=r.find(x=>x[0]==='goals');return g?g[1].value:'null'})()"))
    ok(saved and saved['terms']['weekly'] == 12 and saved['terms']['units']['weekly'] == 'sessions' and saved['terms']['units']['daily'] == 'items', 'goals: saved 12 sessions weekly; daily unit untouched')
    p.goto(s.base + '/index.html#goals'); p.wait_for_timeout(700)
    pick('gfKind', 'terms'); pick('gfMode', 'sessions'); pick('gfPeriod', 'weekly')
    ok(p.input_value('[data-gf-input]') == '۱۲', 'goals: stored value prefilled')
    pick('gfMode', 'items'); ok(p.input_value('[data-gf-input]') == '', 'goals: different mode → empty (no stale value)')
    pick('gfKind', 'exams'); ok(not vis('[data-vdd="gfMode"]') and vis('[data-vdd="gfPeriod"]'), 'goals: exams has no mode dropdown, period straight away')
    pick('gfPeriod', 'weekly')   # V6.5.4.12: با تغییر نوع هدف بازه ریست می‌شود؛ برای دیدن کادر عدد دوباره انتخابش می‌کنیم
    kb2, pb2, nb2 = bb('[data-vdd="gfKind"] .vdd-btn'), bb('[data-vdd="gfPeriod"] .vdd-btn'), bb('[data-gf-numbox]')
    ok(pb2['x'] < kb2['x'] and abs(pb2['y'] - kb2['y']) < 2 and abs(pb2['width'] - kb2['width']) < 1, 'goals: exams → period moved to top-left, same size as kind')
    ok(abs(nb2['x'] - kb2['x']) < 1 and nb2['y'] > kb2['y'] + kb2['height'] and abs(nb2['width'] - kb2['width']) < 1, 'goals: exams → number box directly under kind, same width')
    pick('gfKind', 'facts'); pick('gfMode', 'items'); pick('gfPeriod', 'weekly')
    pb3, nb3, kb3 = bb('[data-vdd="gfPeriod"] .vdd-btn'), bb('[data-gf-numbox]'), bb('[data-vdd="gfKind"] .vdd-btn')
    ok(abs(pb3['x'] - kb3['x']) < 1 and pb3['y'] > kb3['y'] + kb3['height'] and nb3['x'] < pb3['x'], 'goals: back to terms/facts → period bottom-right, number bottom-left')
    pick('gfKind', 'exams'); pick('gfPeriod', 'weekly')
    p.fill('[data-gf-input]', ''); p.click('[data-gf-save]'); p.wait_for_timeout(300)
    ok(p.query_selector('[data-gf-numbox].shake') is not None, 'goals: empty value → shake, nothing saved')
    ow = p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); ok(ow <= 0, f'goals: no horizontal overflow ({ow})')
    p.screenshot(path=SHOTS + '/goals.png')
    p.goto(s.base + '/index.html#profile'); p.wait_for_timeout(700)
    ok('پروفایل کاربر' in p.inner_text('.profile-page'), 'profile page')
    p.goto(s.base + '/index.html#settings'); p.wait_for_timeout(900)
    t = p.inner_text('#app')
    ok('هدف‌گذاری' not in t.split('دستیار هوشمند')[0], 'goals removed from settings')
    print('errors', s.errors)

# ---------- بخش e ----------
SCAN = """()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,.fact-id,.ltr-run,[dir=ltr],input,textarea,code,kbd,bdi'))continue;
  for(const tok of n.nodeValue.split(/\\s+/)){if(/^[(]?[0-9]+([.,:\\/][0-9]+)*[%)]?[،.:؛]?$/.test(tok))out.push(tok+' @ '+p.className)}}return out}"""
with Session(mobile=True) as s:
    for h in ['#/', '#/all-courses', '#/course/physiology/terms', '#/course/physiology/facts', '#/study/physio1/0', '#/facts/physio1/s1/basic/list', '#progress', '#goals', '#/results/%D8%B3%D9%84%D9%88%D9%84', '#settings', '#profile']:
        p = s.open(h); p.wait_for_timeout(1100)
        bad = p.evaluate(SCAN); ok(not bad, f'no ASCII digits in {h}: {bad[:6]}')
    # reduced motion
    p = s.page; p.emulate_media(reduced_motion='reduce'); p.goto(s.base + '/index.html#/'); p.wait_for_timeout(8500)
    tr = p.evaluate("document.querySelector('[data-carousel-track]').style.transform")
    ok(tr in ('translateX(0%)', ''), f'carousel does not auto-advance under reduced motion ({tr})')
    p.goto(s.base + '/index.html#/course/physiology/terms'); p.wait_for_timeout(500)
    ok(p.evaluate("document.documentElement.dataset.motion") == 'reduce', 'motion flag')
    # drawer scrollbar
    p.emulate_media(reduced_motion='no-preference'); p.goto(s.base + '/index.html#/'); p.wait_for_timeout(600)
    p.click('#hamburger'); p.wait_for_timeout(500)
    sw = p.evaluate("(()=>{const n=document.querySelector('.drawer-nav');const cs=getComputedStyle(n);return [cs.scrollbarGutter,cs.scrollbarWidth,cs.overflowY]})()"); print(sw)
    ok('stable' in sw[0] and sw[1] == 'thin', 'drawer scrollbar gutter stable + thin')
    t = p.inner_text('.drawer'); ok('هدف‌گذاری' in t and 'تنظیمات' in t and 'آمار و تنظیمات' not in t, 'drawer has goals, title تنظیمات')
    print('errors', s.errors)

# ---------- بخش f (V6.4.4: بندهای ۱۳ تا ۱۷) ----------
with Session(mobile=True) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
    idx = lambda: p.inner_text('.flashcard-progress span')
    exp = lambda sel: p.evaluate("(q)=>document.querySelector(q).getAttribute('aria-expanded')", sel)
    flipped = lambda: p.evaluate("()=>document.querySelector('.flashcard').classList.contains('flipped')")
    # ۱۷) متن‌ها و آیکون‌ها
    ok(p.query_selector('.flashcard-hint') is None and 'برای دیدن پاسخ' not in p.inner_text('main'), '17: hint text removed')
    ok(p.query_selector('.flashcard-keyboard-hints') is None, '16: keyboard hints under prev/next removed')
    ok(p.query_selector('.related-btn') is None, '17: related button no longer under prev/next')
    xs = p.evaluate("()=>['.fc-speak','.fc-related','.fc-hard'].map(q=>{const r=document.querySelector('.flashcard-front '+q).getBoundingClientRect();return [Math.round(r.right),Math.round(r.top),Math.round(r.height)]})")
    ok(xs[0][0] > xs[1][0] > xs[2][0] and len({x[1] for x in xs}) == 1, f'17: one row, right→left = speaker, related, hard {xs}')
    ok(all(abs(x[2] - 45.9) <= .3 for x in xs), '17: icon circles 45.9px (36 × 1.5 × 0.85 — V6.4.7.4: ۱۵٪ کوچک‌تر)')
    fs = p.evaluate("()=>parseFloat(getComputedStyle(document.querySelector('.flashcard-front .term-en')).fontSize)")
    ok(abs(fs - 40.5) < 0.6, f'17: word font ×1.5 (27→40.5) got {fs}')
    b = p.evaluate("()=>{const b=document.querySelector('.flashcard-front .fc-badge');const w=b.parentElement.getBoundingClientRect();const r=b.getBoundingClientRect();const cs=getComputedStyle(b);return [b.textContent,cs.backgroundColor,Math.round(r.top-w.top),Math.round(w.right-r.right),r.left<w.right]}")
    ok(b[0] == '۱' and b[1] == 'rgb(22, 163, 74)' and b[2] < 0 and b[3] < 0 and b[4], f'17: green badge top-right overlapping icon {b}')
    # کشو
    p.click('.flashcard-front .fc-hard'); p.wait_for_timeout(450)
    ok(exp('.flashcard-front .fc-hard') == 'true' and not flipped() and idx() == '۱ از ۱۰', '17: first tap opens drawer; no flip, no next')
    w = p.evaluate("()=>Math.round(document.querySelector('.flashcard-front .fc-hard').getBoundingClientRect().width)")
    ok(w > 54 and p.evaluate("()=>document.querySelector('.flashcard-front .fc-hard .fc-pill-label').textContent") == 'سخت', f'17: drawer shows text «سخت» (width {w})')
    p.click('.flashcard-front .fc-related'); p.wait_for_timeout(450)
    ok(exp('.flashcard-front .fc-hard') == 'false' and exp('.flashcard-front .fc-related') == 'true', '17: opening another drawer closes the first')
    ox, oy = p.evaluate("()=>{const c=document.querySelector('.flashcard').getBoundingClientRect();return [Math.max(2, c.left / 2), c.top + 120]}")   # V6.4.7: نقطه‌ی بیرون از کارت را از جای فعلی کارت حساب کن (سه آیکون پایین کارت‌اند و صفحه برای رسیدن به آن‌ها اسکرول می‌شود)
    p.mouse.click(ox, oy); p.wait_for_timeout(450)
    ok(exp('.flashcard-front .fc-related') == 'false' and idx() == '۱ از ۱۰', '17: outside click closes drawer back to icon')
    p.click('.flashcard-front .fc-related'); p.wait_for_timeout(300); p.click('.flashcard-front .fc-related'); p.wait_for_timeout(700)
    ok(p.query_selector('.sheet-overlay') is not None and idx() == '۱ از ۱۰', '17: second tap on related opens related facts')
    p.keyboard.press('Escape'); p.wait_for_timeout(400)
    p.click('.flashcard-front .fc-hard'); p.wait_for_timeout(300); p.click('.flashcard-front .fc-hard'); p.wait_for_timeout(900)
    ok(p.evaluate("()=>document.querySelector('.flashcard-front .fc-hard').classList.contains('on')") and idx() == '۱ از ۱۰', '17: second tap on hard toggles hard (still same card)')
    # ۱۵) رقم‌ها در مربع‌های نمره
    p.click('.flashcard', position={'x': 30, 'y': 30}); p.wait_for_timeout(800)
    ok(flipped(), 'card flips by tapping the card')
    g = [e.inner_text() for e in p.query_selector_all('.grade-btn')]
    ok(g == ['آسان', 'خوب', 'سخت', 'فراموشی'], f'15/20: grade squares only words, last = «فراموشی» {g}')
    ok(p.query_selector('.flashcard-back .fc-hard') is not None, '17: icons also on card back')
    # ۱۳–۱۵) چکیده‌ها
    p.goto(s.base + '/index.html#/course/physiology/facts'); p.wait_for_timeout(900)
    p.click('[data-cw-topic="physio1.s1"]'); p.wait_for_timeout(1200)
    p.click('[data-act="tab"][data-tab="list"]'); p.wait_for_timeout(700)
    r = p.evaluate("()=>['.fact-level','.fact-mode'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),Math.round(r.height)]})")
    ok(r[0][0] == r[1][0] and r[0][1] == r[1][1], f'13: level bar same left/right edges as other elements {r}')
    wb = p.evaluate("()=>[...document.querySelectorAll('.fact-level .btn')].map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})")
    ok(len(wb) == 2 and wb[0] == wb[1], f'13: پایه/چالشی هم‌اندازه {wb}')
    hm = p.evaluate("()=>[document.querySelector('.fact-level .btn').getBoundingClientRect().height,document.querySelector('.fact-mode .btn').getBoundingClientRect().height]")
    ok(hm[0] == hm[1], f'13: same height as mode tabs {hm}')
    ok([e.inner_text() for e in p.query_selector_all('.fact-mode .btn')] == ['جلسه‌ها', 'مرور', 'لیست'], '14: tab renamed «لیست»')
    p.click('[data-act="tab"][data-tab="list"]'); p.wait_for_timeout(600)
    ok(p.get_attribute('.fact-search', 'placeholder') == 'جستجو در این لیست…', '14: list search placeholder')
    p.click('[data-act="tab"][data-tab="review"]'); p.wait_for_timeout(500)
    p.click('[data-act="tab"][data-tab="sessions"]'); p.wait_for_timeout(600)
    p.keyboard.press('Space'); p.wait_for_timeout(500)
    gt = [e.inner_text().strip() for e in p.query_selector_all('.fact-grades .btn')]
    ok(gt == ['آسان', 'خوب', 'سخت', 'فراموشی'], f'15: fact grade squares: words only, last = «فراموشی» {gt}')
    ok(p.query_selector('.fact-grades kbd') is None, '15: no kbd digit inside fact grade squares')
    print('errors', s.errors)

# ---------- بخش g (V6.4.5: بندهای ۱۸ تا ۲۰) ----------
with Session(mobile=True) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
    fsz = lambda q: p.evaluate("(q)=>{const e=document.querySelector(q);if(!e)return null;const c=getComputedStyle(e);return [parseFloat(c.fontSize),c.fontWeight]}", q)
    # ۱۹) فلش‌کارت: متن‌های کوچک ×۱٫۵؛ کلمه‌ی کارت بدون تغییر نسبت به V6.4.4
    ok(abs(fsz('.flashcard-progress span')[0] - 18) < .1, f'19: progress label 12 → 18 {fsz(".flashcard-progress span")}')
    ok(abs(fsz('.flashcard-front .term-en')[0] - 40.5) < .6, '19: front word not scaled again (stays 40.5)')
    p.click('.flashcard'); p.wait_for_timeout(600)
    ok(abs(fsz('.flashcard-usage')[0] - 14.175) < .1, f'19: usage 13.5 → 20.25 → (V6.4.7.23 ×0.7) 14.175 {fsz(".flashcard-usage")}')
    ok(abs(fsz('.flashcard-back .badge')[0] - 10.5) < .1, f'19: badge 10 → 15 → (V6.4.7.23 ×0.7) 10.5 {fsz(".flashcard-back .badge")}')
    ok(abs(fsz('.flashcard-back .term-fa')[0] - 23.1*1.35) < .6, '19: back meaning 33 → (V6.4.7.23 x0.7, then V6.5.4.9 item 2 x1.35) 23.1*1.35')
    ok(p.evaluate("()=>{const d=document.documentElement;return d.scrollWidth-d.clientWidth}") == 0, '19: no horizontal overflow on card back')
    # ۲۰) هم‌متن بودن مربع نمره در اصطلاحات
    g = [e.inner_text().strip() for e in p.query_selector_all('.grade-btn')]
    ok(g[-1] == 'فراموشی', f'20: terms grade square «فراموشی» {g}')
    # ۱۹) لیست
    p.click('[data-study-mode="list"]'); p.wait_for_timeout(600)
    p.click('[data-session="all"]'); p.wait_for_timeout(800)
    # V6.4.7 (بند ۱۰): متن‌های لیست −۴۰٪ از اندازه‌ی ×۱٫۵ (۲۲٫۵→۱۳٫۵، ۱۹٫۵→۱۱٫۷، ۱۵→۹)؛ «جلسه n» ۲۱ می‌ماند؛ «x از y باز شده / مطالعه‌شده» ۱۶٫۵→۹٫۹
    ok(abs(fsz('.term-row-en')[0] - 13.5) < .1 and abs(fsz('.term-row-fa')[0] - 11.7) < .1 and abs(fsz('.term-row .badge')[0] - 9) < .1, f'10: list row texts −40% {fsz(".term-row-en")} {fsz(".term-row-fa")}')
    ok(abs(fsz('.list-group')[0] - 21) < .1 and abs(fsz('.list-group small')[0] - 9.9) < .1, f'6 (V6.4.7.5): «جلسه n» 21px and «x از y باز شده» 9.9px exactly like the facts list {fsz(".list-group")} {fsz(".list-group small")}')
    ok(p.inner_text('.fact-count').split()[0].translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')).isdigit() and 'اصطلاح' in p.inner_text('.fact-count'), f'6 (V6.4.7.5): term count above the list {p.inner_text(".fact-count")!r}')
    ok(p.evaluate("()=>{const d=document.documentElement;return d.scrollWidth-d.clientWidth}") == 0, '19: no horizontal overflow in list')
    rows = p.evaluate("()=>[...document.querySelectorAll('.term-row')].slice(0,6).map(r=>{const R=r.getBoundingClientRect();const e=r.querySelector('.term-row-en').getBoundingClientRect();const f=r.querySelector('.term-row-fa').getBoundingClientRect();const b=r.querySelector('.badge').getBoundingClientRect();return [R.left<=e.left&&e.right<=R.right&&R.left<=f.left&&f.right<=R.right&&R.left<=b.left&&b.right<=R.right, e.bottom<=f.top+1, Math.round(e.left-R.left)]})")
    ok(all(r[0] for r in rows), f'19: every list part stays inside its row {rows}')
    ok(all(r[2] <= 16 for r in rows), '19: English word flush to the left edge (V6.5.4.14: row 1 left)')
    ok('باز شده' in p.inner_text('.list-group'), '18: book view keeps «x از y باز شده»')
    # همه‌ی ۱۰ مورد جلسه ۱ را باز کن ← جلسه مطالعه‌شده
    p.click('[data-session="0"]'); p.wait_for_timeout(600)
    for i in range(10):
        p.click(f'.term-row >> nth={i}'); p.wait_for_timeout(300); p.keyboard.press('Escape'); p.wait_for_timeout(200)
    p.wait_for_timeout(500)
    p.click('[data-session="all"]'); p.wait_for_timeout(800)
    h = p.query_selector('.list-group'); txt = h.inner_text()
    ok('·' not in txt and '۱۰ از ۱۰ باز شده' in txt and 'مطالعه‌شده' in txt and txt.strip().startswith('جلسه') and not txt.strip().endswith('✔'), f'6 (V6.4.7.10): book header «x از y باز شده  ✔ مطالعه‌شده» no dot, tick on the right {txt!r}')
    geo = p.evaluate("""()=>{const h=document.querySelector('.list-group');const c=h.querySelector('.lg-count').getBoundingClientRect();const d=h.querySelector('.lg-done').getBoundingClientRect();const t=h.querySelector('.lg-tick').getBoundingClientRect();return {tickRight:Math.round(d.right-t.right), gap:Math.round(c.left-d.right)}}""")
    ok(geo['tickRight'] <= 1 and 12 <= geo['gap'] <= 20, f'6 (V6.4.7.10): tick at the RIGHT of «مطالعه‌شده», ~16px between the two parts {geo}')
    # تاس: سرتیتر هر جلسه «جلسه n» با همان اندازه/ضخامت کتاب باز
    book = fsz('.list-group')
    heads = None
    for _ in range(20):
        p.click('[data-session="random"]'); p.wait_for_timeout(700)
        heads = [e.inner_text() for e in p.query_selector_all('.list-group')]
        if any('✔' in h2 or 'مطالعه‌شده' in h2 for h2 in heads): break
    ok(len(heads) >= 1 and all(h2.startswith('جلسه ') for h2 in heads), f'18: dice headings «جلسه n» {heads}')
    ok(all('باز شده' not in h2 and '·' not in h2 for h2 in heads), '18: dice headings have no «x از y باز شده» and no dot')
    ok(p.query_selector('.list-progress') is None, '18: old progress line removed in dice view')
    ok(fsz('.list-group') == book, f'18: dice heading same size/weight as book heading {fsz(".list-group")} vs {book}')
    d = p.evaluate("""()=>{const h=document.querySelector('.list-group:has(.lg-done)');if(!h)return null;const d=h.querySelector('.lg-done');const t=h.querySelector('.lg-tick').getBoundingClientRect();const r=d.getBoundingClientRect();return {text:d.innerText.replace(/\\s+/g,' ').trim(), tickRight:Math.round(r.right-t.right)}}""")
    ok(d is not None and 'جلسه مطالعه‌شده' in d['text'] and d['tickRight'] <= 1, f'18: dice «جلسه مطالعه‌شده» with tick on the right {d}')
    # به‌روزرسانی زنده در حالت تاس: باز کردن ردیف سرتیتر را خراب نمی‌کند
    p.click('.term-row >> nth=0'); p.wait_for_timeout(500); p.keyboard.press('Escape'); p.wait_for_timeout(300)
    heads2 = [e.inner_text() for e in p.query_selector_all('.list-group')]
    ok(all('باز شده' not in h2 and '·' not in h2 for h2 in heads2), f'18: dice headings stay clean after opening a row {heads2}')
    # ۲۰) چکیده‌ها
    p.goto(s.base + '/index.html#/course/physiology/facts'); p.wait_for_timeout(900)
    p.click('[data-cw-topic="physio1.s1"]'); p.wait_for_timeout(1200)
    p.keyboard.press('Space'); p.wait_for_timeout(500)
    gt = [e.inner_text().strip() for e in p.query_selector_all('.fact-grades .btn')]
    ok(gt[-1] == 'فراموشی' and 'دوباره' not in gt, f'20: fact grade square «فراموشی» {gt}')
    ok(g[-1] == gt[-1], '20: same text in terms and facts')
    print('errors', s.errors)

# ---------- بخش g (V6.4.7: بندهای ۸ تا ۱۲) ----------
with Session(mobile=True) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
    flipped = lambda: p.evaluate("()=>document.querySelector('.flashcard').classList.contains('flipped')")
    card = lambda: p.evaluate("()=>{const r=document.querySelector('.flashcard').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}")
    tools = lambda face: p.evaluate("(f)=>{const t=document.querySelector(f+' .fc-tools').getBoundingClientRect();const ic=[...document.querySelectorAll(f+' .fc-tool')].map(e=>e.getBoundingClientRect());return {right:Math.max(...ic.map(r=>r.right)),left:Math.min(...ic.map(r=>r.left)),bottom:Math.max(...ic.map(r=>r.bottom)),top:Math.min(...ic.map(r=>r.top)),n:ic.length}}", face)
    # ۸) سه آیکون پایین-راست کارت (روی کارت)
    c = card(); t = tools('.flashcard-front')
    ok(t['n'] == 4 and 0 < c[2] - t['right'] <= 42, f'8: front icons at the RIGHT edge of the card (gap {c[2] - t["right"]:.0f}px, card padding ≤ 40)')
    ok(0 < c[3] - t['bottom'] <= 42, f'8: front icons at the BOTTOM of the card (gap {c[3] - t["bottom"]:.0f}px)')
    wd = p.evaluate("()=>{const w=document.querySelector('.flashcard-front .term-en').getBoundingClientRect();const c=document.querySelector('.flashcard').getBoundingClientRect();return [Math.round((w.left+w.right)/2-(c.left+c.right)/2), w.bottom]}")
    ok(abs(wd[0]) <= 2 and wd[1] <= t['top'], f'8: English word stays horizontally centered and above the icons {wd}')
    # پشت کارت
    p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(800)
    ok(flipped(), 'card flips')
    c = card(); t = tools('.flashcard-back')
    ok(0 < c[2] - t['right'] <= 42 and 0 < c[3] - t['bottom'] <= 42, f'8: back icons also bottom-right ({c[2] - t["right"]:.0f}, {c[3] - t["bottom"]:.0f})')
    ok(p.evaluate("()=>{const u=document.querySelector('.flashcard-back .flashcard-usage').getBoundingClientRect();const t=document.querySelector('.flashcard-back .fc-tools').getBoundingClientRect();return u.bottom<=t.top+1}"), '8: back icons never overlap the sentence')
    # ۱۱) برچسب نوع پایین-چپ پشت کارت (هم‌ردیف سه آیکون پایین-راست)
    b = p.evaluate("()=>{const c=document.querySelector('.flashcard').getBoundingClientRect();const e=document.querySelector('.flashcard-back .badge');const b=e.getBoundingClientRect();const t=document.querySelector('.flashcard-back .fc-tools').getBoundingClientRect();const f=document.querySelector('.flashcard-back .term-fa').getBoundingClientRect();return {left:b.left-c.left,bottom:c.bottom-b.bottom,right:c.right-b.right,belowFa:b.top>=f.bottom-1,sameRow:Math.abs((b.top+b.bottom)/2-(t.top+t.bottom)/2)<=6,leftOfTools:b.right<=t.left,n:document.querySelectorAll('.flashcard-back .badge').length}}")
    ok(b['n'] == 1 and b['left'] < b['right'] and 0 < b['left'] <= 42 and 0 < b['bottom'] <= 60 and b['belowFa'], f'11: type badge bottom-LEFT of the card on the answer side {b}')
    ok(b['sameRow'] and b['leftOfTools'], '11: badge on the same row as the three icons, on their left')
    # ۹) کلیک روی کلمه‌های جمله‌ی انگلیسی: فقط معنی، بدون چرخش
    words = p.query_selector_all('.flashcard-back .flashcard-usage .plain-word, .flashcard-back .flashcard-usage .tooltip-target')
    ok(len(words) >= 2, f'9: sentence has clickable words ({len(words)})')
    for i, w in enumerate(words[:4]):
        w.click(); p.wait_for_timeout(350)
        shown = p.evaluate("()=>document.getElementById('tooltip')?.classList.contains('show')")
        ok(flipped() and shown, f'9: word #{i + 1} «{w.inner_text()}» shows its meaning and the card stays on the answer')
    p.click('.flashcard-back .flashcard-usage', position={'x': 3, 'y': 3}); p.wait_for_timeout(400)
    ok(not flipped(), '9: tapping the card elsewhere still flips it back')
    p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
    # سخت کردن کلمه‌ی اول (برای پرچم لیست)
    p.click('.flashcard-back .fc-hard'); p.wait_for_timeout(300); p.click('.flashcard-back .fc-hard'); p.wait_for_timeout(700)
    ok(p.evaluate("()=>document.querySelector('.flashcard-back .fc-hard').classList.contains('on')"), 'word 1 marked hard')
    # همه‌ی کارت‌ها را ببین ← مستطیل‌ها
    g2 = None; geo_js = None
    for i in range(10):
        if p.query_selector('.session-complete-card'): break
        if not flipped(): p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(500)
        p.wait_for_timeout(250)
        if p.query_selector('.session-complete-card'): break   # با دیده‌شدن آخرین کارت، مستطیل می‌آید و کارت را برمی‌دارد
        p.click('[data-flashcard-next]'); p.wait_for_timeout(450)
    p.wait_for_timeout(700)
    # V6.5.4.9 (۴): مستطیل «این جلسه آماده آزمون است» حذف شد؛ حلقه‌ی بالا مستقیم به صفحه‌ی «جلسه کامل شد» می‌رسد
    ok(p.query_selector('[data-go-back-study]') is None and 'آماده آزمون' not in p.inner_text('main'), '4 (V6.5.4.9): no «آماده آزمون» rectangle; the flow ends on the «جلسه کامل شد» screen')
    gap = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3'),ic=h.querySelector('.session-complete-icon svg').getBoundingClientRect(),n=[...h.childNodes].find(x=>x.nodeType===3),r=document.createRange();r.selectNodeContents(n);const t=r.getBoundingClientRect();const fs=parseFloat(getComputedStyle(h).fontSize);return {gapEm:(ic.left-t.right)/fs,mEm:parseFloat(getComputedStyle(h.querySelector('.session-complete-icon')).marginRight||getComputedStyle(h.querySelector('.session-complete-icon')).marginLeft)/fs,ml:getComputedStyle(h.querySelector('.session-complete-icon')).marginInlineEnd,fs}}""")
    ok(abs(float(gap['ml'][:-2]) / gap['fs'] - 0.16) < .005, f'4: icon→text margin 0.4em → 0.16em (-60%) {gap}')
    g2 = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3');const ic=h.querySelector('.session-complete-icon');const i=ic.getBoundingClientRect();const r=document.createRange();r.selectNodeContents(h);const tr=[...r.getClientRects()].filter(x=>x.width>30);return {txt:h.innerText.trim(),divIcons:document.querySelectorAll('.session-complete-card div.session-complete-icon').length,inH3:h.contains(ic),sameLine:tr.length>0,iconH:i.height,fs:parseFloat(getComputedStyle(h).fontSize)}}""")
    ok(g2['txt'] == 'جلسه کامل شد' and g2['divIcons'] == 0 and g2['inH3'] and g2['iconH'] <= g2['fs'] * 1.4, f'12: «جلسه کامل شد» — icon inline at the start {g2}')
    for i in range(10):
        if p.query_selector('[data-restart-study]'): break
        if not flipped(): p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(500)
        p.wait_for_timeout(250); p.click('[data-flashcard-next]'); p.wait_for_timeout(450)
    p.wait_for_timeout(700)
    # ۱۲) مستطیل «جلسه کامل شد»
    geo = lambda: p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3');const ic=h.querySelector('.session-complete-icon');const i=ic.getBoundingClientRect();const r=document.createRange();r.selectNodeContents(h);const tr=[...r.getClientRects()].filter(x=>x.width>30);const first=tr.reduce((a,x)=>x.top<a.top?x:a,tr[0]);const hr=h.getBoundingClientRect();return {divIcons:document.querySelectorAll('.session-complete-card div.session-complete-icon').length,inH3:h.contains(ic),iconH:Math.round(i.height),fs:parseFloat(getComputedStyle(h).fontSize),iconLeftOfRightEdge:Math.round(i.right-hr.right),iconRightOfText:i.left>=Math.min(...tr.map(x=>x.right))-2 || i.left>=first.left,sameLine:Math.abs((i.top+i.bottom)/2-(first.top+first.bottom)/2)<=first.height,txt:h.textContent.trim()}}""")
    g = geo()
    ok(g['divIcons'] == 0 and g['inH3'] and g['sameLine'] and g['iconH'] <= g['fs'] * 1.4, f'12: «جلسه کامل شد» — check icon inline at the start of the title, no standalone icon {g}')
    ok(p.query_selector('.flashcard') is None, '4: the «جلسه کامل شد» end screen has no flashcard under it')
    p.click('[data-restart-study]'); p.wait_for_timeout(900)
    ok(p.query_selector('.flashcard') is not None and p.query_selector('.session-complete-card') is None, '4: «شروع مرور» on the end screen goes straight to the flashcards')
    # ۱۰) لیست
    p.click('[data-study-mode="list"]'); p.wait_for_timeout(700)
    r = p.evaluate("""()=>{const ul=document.querySelector('.term-list .fact-rows').getBoundingClientRect();return [...document.querySelectorAll('.term-row')].map(x=>{const R=x.getBoundingClientRect();const b=x.querySelector('.badge').getBoundingClientRect();const f=x.querySelector('.term-row-fa').getBoundingClientRect();const e=x.querySelector('.term-row-en').getBoundingClientRect();const h=x.querySelector('.term-row-hard')?.getBoundingClientRect();return {ratio:R.width/ul.width,center:Math.abs((R.left+R.right)/2-(ul.left+ul.right)/2),badgeLeft:b.left-R.left,badgeTop:b.top-R.top,badgeAboveFa:b.bottom<=f.top+1,enRight:R.right-e.right,enLeft:e.left-R.left,hard:h?{flagRightOfBadge:h.left>=b.right-1,sameLine:Math.abs((h.top+h.bottom)/2-(b.top+b.bottom)/2)<=b.height}:null,inside:R.left<=b.left&&b.right<=R.right&&R.left<=e.left&&e.right<=R.right}})}""")
    ok(len(r) == 10 and all(abs(x['ratio'] - 1) < .01 and x['center'] < 2 for x in r), f'7 (V6.4.7.5): every row is 100% wide — same as facts rows, centered {[round(x["ratio"], 3) for x in r][:3]}')
    ok(all(7 <= x['badgeLeft'] < 10 and x['badgeTop'] >= 20 for x in r), f'7 (V6.4.7.5): badge 7px from the left edge (was 14) {[round(x["badgeLeft"],1) for x in r][:4]}')
    ok(all(x['enLeft'] <= 16 for x in r), '10: English word left-aligned (V6.5.4.14)')
    ok(all(x['inside'] for x in r), '10: every part stays inside its row')
    hd = [x['hard'] for x in r if x['hard']]
    ok(len(hd) == 1 and hd[0]['flagRightOfBadge'] and hd[0]['sameLine'], f'10: hard flag sits on the RIGHT of the badge, same line {hd}')
    pr = p.evaluate("()=>{const e=document.querySelector('.list-progress, .list-group small');return e?parseFloat(getComputedStyle(e).fontSize):null}")
    ok(pr is not None and abs(pr - (10.8 if p.query_selector('.list-progress') else 9.9)) < .1, f'10: «x از y باز شده / مطالعه‌شده» text −40% ({pr})')
    ok(p.evaluate("()=>{const d=document.documentElement;return d.scrollWidth-d.clientWidth}") == 0, '10: no horizontal overflow')
    print('errors', s.errors)

# دسکتاپ: لیست نیمه‌عرض، کارت پایین-راست
with Session(mobile=False) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
    c = p.evaluate("()=>{const r=document.querySelector('.flashcard').getBoundingClientRect();const t=[...document.querySelectorAll('.flashcard-front .fc-tool')].map(e=>e.getBoundingClientRect());return [r.right-Math.max(...t.map(x=>x.right)), r.bottom-Math.max(...t.map(x=>x.bottom))]}")
    ok(0 < c[0] <= 42 and 0 < c[1] <= 42, f'8 (desktop): icons bottom-right {c}')
    p.click('[data-study-mode="list"]'); p.wait_for_timeout(700)
    r = p.evaluate("()=>{const ul=document.querySelector('.term-list .fact-rows').getBoundingClientRect();return [...document.querySelectorAll('.term-row')].slice(0,5).map(x=>{const R=x.getBoundingClientRect();const b=x.querySelector('.badge').getBoundingClientRect();const e=x.querySelector('.term-row-en').getBoundingClientRect();return [R.width/ul.width, b.top-R.top, e.top-R.top]})}")
    ok(all(abs(x[0] - 1) < .01 and x[1] >= 20 for x in r), f'7 (desktop, V6.4.7.5): 100% rows, badge row 2 left {r}')
    print('errors', s.errors)

# ---------- بخش h (V6.4.7.1: بندهای ۱ تا ۵) ----------
def near(a, b, tol=.6): return abs(a - b) < tol
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        # ۳) کارت درس: دونات ۱٫۱× و ضخامت ۱٫۵×؛ دو خط وسط دونات؛ تیک‌های سبز
        p = s.open('#/all-courses'); p.wait_for_timeout(1200)
        g = p.evaluate("""()=>{const R=s=>document.querySelector(s).getBoundingClientRect();const d=R('.course-card.v64 .cc-ph-all .donut'),u=R('.course-card.v64 .cc-ph-all .cc-stats');
          const sv=document.querySelector('.course-card.v64 .cc-ph-all .donut');const vb=sv.viewBox.baseVal;const tr=sv.querySelector('.donut-track');
          const tick=document.querySelector('.course-card.v64 .tick-ic');
          return {dW:d.width,dMid:d.top+d.height/2,uMid:u.top+u.height/2,uTop:u.top-d.top,uBot:(d.top+d.height)-(u.top+u.height),
            scale:d.width/vb.width,stroke:parseFloat(tr.getAttribute('stroke-width')),size:vb.width,
            fs:parseFloat(getComputedStyle(sv.querySelector('.donut-text')).fontSize)*(d.width/vb.width),
            tickFill:tick.querySelector('circle').getAttribute('fill'),tickStroke:tick.querySelector('path').getAttribute('stroke'),nTicks:document.querySelectorAll('.course-card.v64 .cc-ph-all .tick-ic').length}}""")
        ok(near(g['size'], 108.68, .01) and near(g['stroke'], 15.6, .01), f'3 ({tag}): donut size 108.68 / ring 15.6 (×1.1 / ×1.5) {g["size"]} {g["stroke"]}')
        ok(near(g['dW'], 108.67 if not mobile else 85.8, .1), f'3 ({tag}): rendered donut width {g["dW"]:.1f}')
        ok(near(g['fs'] / g['scale'], 39.312, .05), f'3 ({tag}): center number font 39.312 (×1.2 ×1.4) in donut units {g["fs"] / g["scale"]:.2f}')
        ok(near(g['dMid'], g['uMid'], .6) and near(g['uTop'], g['uBot'], 1.2), f'3 ({tag}): the two rows are vertically centered on the donut (mid {g["dMid"]:.1f}/{g["uMid"]:.1f}, gaps {g["uTop"]:.1f}/{g["uBot"]:.1f})')
        ok(g['nTicks'] == 2 and g['tickFill'] == '#22c55e' and g['tickStroke'] == '#fff', f'3 ({tag}): two green verified-style checks')
        ok(p.evaluate("()=>getComputedStyle(document.querySelector('.course-card.v64 .cc-ph-all .donut')).overflow") == 'visible', f'3 ({tag}): donut svg not clipped')
        p.screenshot(path=SHOTS + f'/h_card_{tag}.png')
        # ۴) مربع‌های نمره و قبلی/بعدی (ابعاد قبلی: موبایل ۶۱٫۲۵×۶۴٫۸ و ۱۱۶٫۶۷×۶۴٫۸؛ دسکتاپ چکیده ۱۳۶٫۵×۷۰٫۱۹ و ۲۵۸٫۳۸×۶۴٫۸)
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(800)
        p.keyboard.press('Space'); p.wait_for_timeout(800)
        z = p.evaluate("""()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.width,b.height]};
          return {row:(e=>{const b=e.getBoundingClientRect();return [b.left,b.right]})(document.querySelector('.fact-grades')),nrow:(e=>{const b=e.getBoundingClientRect();return [b.left,b.right]})(document.querySelector('.flashcard-nav-row.two')),lr:[...document.querySelectorAll('.fact-grades .btn')].map(e=>{const b=e.getBoundingClientRect();return [b.left,b.right]}),nlr:[...document.querySelectorAll('.flashcard-nav-row.two .btn')].map(e=>{const b=e.getBoundingClientRect();return [b.left,b.right]}),g:[...document.querySelectorAll('.fact-grades .btn')].map(r),n:[...document.querySelectorAll('.flashcard-nav-row.two .btn')].map(r),
                  fs:[...document.querySelectorAll('.fact-grades .btn')].map(e=>parseFloat(getComputedStyle(e).fontSize))}}""")
        gw, gh = (61.25, 64.8) if mobile else (136.5, 70.19); nw, nh = (116.67, 64.8) if mobile else (258.38, 64.8)
        ok(len(z['g']) == 4 and all(near(h, gh * .7, .3) for w, h in z['g']) and all(near(w, z['g'][0][0], .3) for w, h in z['g']) and near(min(l for l, r in z['lr']), z['row'][0], .6) and near(max(r for l, r in z['lr']), z['row'][1], .6), f'4 ({tag}): 4 grade squares equal width, span = full row width (V6.4.7.4), height ×0.7 {z["g"][0]}')
        ok(len(z['n']) == 2 and all(near(h, nh * .65, .3) for w, h in z['n']) and near(z['n'][0][0], z['n'][1][0], .3) and near(min(l for l, r in z['nlr']), z['nrow'][0], .6) and near(max(r for l, r in z['nlr']), z['nrow'][1], .6), f'4 ({tag}): prev/next equal width, span = full row width (V6.4.7.4), height ×0.65 {z["n"][0]}')
        ok(all(near(f, 18.63 if mobile else 20.493, .05) for f in z['fs']), f'4 ({tag}): grade text ×1.2 (V6.4.7.4: 15.525→18.63 / 17.0775→20.493) {z["fs"][0]}')
        ok(p.evaluate("()=>{const d=document.documentElement;return d.scrollWidth-d.clientWidth}") == 0, f'4 ({tag}): no horizontal overflow')
        p.screenshot(path=SHOTS + f'/h_grades_{tag}.png')
        # ۵) کلمات جمله‌ی فلش‌کارت
        p = s.open('#/study/physio1/1'); p.wait_for_timeout(1000)
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(700)
        flipped = lambda: p.evaluate("()=>document.querySelector('.flashcard').getAttribute('aria-pressed')")
        ok(flipped() == 'true', '5: card flipped to show the sentence')
        words = p.query_selector_all('.flashcard-usage .plain-word, .flashcard-usage .tooltip-target')
        nom = [w for w in words if 'no-meaning' in (w.get_attribute('class') or '')]
        ok(len(words) >= 5, f'5 ({tag}): every sentence word is wrapped ({len(words)} words, {len(nom)} without meaning)')
        bad = []
        for w in words:
            fs0 = p.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)", w); w.click(); p.wait_for_timeout(120)
            fs1 = p.evaluate("e=>parseFloat(getComputedStyle(e).fontSize)", w)
            ul = p.evaluate("e=>getComputedStyle(e).borderBottomStyle", w); nm = 'no-meaning' in (w.get_attribute('class') or '')
            if flipped() != 'true' or not near(fs1 / fs0, 1.15, .005) or ul == 'dashed' or (not nm and ul != 'solid'): bad.append((w.inner_text(), flipped(), round(fs1 / fs0, 3), ul))
        ok(not bad, f'5 ({tag}): clicking ANY word never flips the card, grows ×1.15, solid underline for words with a meaning {bad}')
        ok(p.evaluate("()=>document.querySelectorAll('.word-active').length") == 1, '5: only the last clicked word stays enlarged')
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(600)
        ok(flipped() == 'false' and p.evaluate("()=>document.querySelectorAll('.word-active').length") == 0, '5: clicking elsewhere on the card still flips it back')
        ok(p.evaluate("()=>[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules]}catch(e){return[]}}).filter(r=>r.selectorText&&/tooltip-target|plain-word/.test(r.selectorText)&&/dashed/.test(r.cssText)).length") == 0, '5: no dashed underline rule left for sentence words')
        # ۱) برچسب‌ها: بدون سایه/درخشش و متن کامل‌شفاف
        p = s.open('#/study/physio1/7'); p.wait_for_timeout(1000)
        p.click('.flashcard-front .fc-related'); p.wait_for_timeout(700)
        r = p.evaluate("""()=>{const e=document.querySelector('.flashcard-front .fc-related'),l=e.querySelector('.fc-pill-label'),c=getComputedStyle(e);
          return {sh:c.boxShadow,bg:c.backgroundColor,op:getComputedStyle(l).opacity,ts:getComputedStyle(l).textShadow,open:e.classList.contains('open')}}""")
        ok(r['open'] and r['sh'] == 'none' and r['op'] == '1' and r['ts'] == 'none' and r['bg'].startswith('rgb(') and not r['bg'].startswith('rgba('), f'1 ({tag}): «چکیده‌های مرتبط» flat opaque pill, no glow, label opacity 1 {r}')
        print('errors', s.errors); ok(not s.errors, f'h ({tag}): no page errors')

# ---------- بخش i (V6.4.7.2: بندهای ۶ تا ۱۰) ----------
# ارتفاع ردیف لیست قبلاً: دسکتاپ ۷۶٫۵۵px، موبایل ۱۰۰٫۸۰px؛ چک پایان مرور ۶٫۲px پایین‌تر از متن؛ «شروع مرور» ۱۵۰px؛
# کلمه‌ی روی کارت ۴۲px بالاتر از مرکز؛ آیکون‌های چکیده‌ها ۵۴px/۳۰px
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        # ۶) لیست
        p.click('[data-study-mode="list"]'); p.wait_for_timeout(700)
        r = p.evaluate("""()=>{const ul=document.querySelector('.term-list .fact-rows').getBoundingClientRect();
          return [...document.querySelectorAll('.term-row')].map(x=>{const R=x.getBoundingClientRect();const c=x.querySelector.bind(x);const b=c('.badge').getBoundingClientRect();
            return {ratio:R.width/ul.width,h:R.height,mid:(R.left+R.right)/2-(ul.left+ul.right)/2,en:parseFloat(getComputedStyle(c('.term-row-en')).fontSize),fa:parseFloat(getComputedStyle(c('.term-row-fa')).fontSize),bd:parseFloat(getComputedStyle(c('.badge')).fontSize),
                    inside:b.top>=R.top&&b.bottom<=R.bottom&&c('.term-row-en').getBoundingClientRect().bottom<=R.bottom&&c('.term-row-fa').getBoundingClientRect().bottom<=R.bottom}})}""")
        th = 50.4 if mobile else 38.27
        ok(len(r) == 10 and all(near(x['ratio'], 1, .005) and abs(x['mid']) < 1.5 for x in r), f'7 ({tag}, V6.4.7.5): rows 100% wide (same as facts rows) and centered {[round(x["ratio"], 3) for x in r][:3]}')
        ok(all(20 < x['h'] < 90 for x in r), f'6 ({tag}): V6.5.4.14 rows are compact two-line {r[0]["h"]:.2f}')
        ok(all(near(x['en'], 13.5, .05) and near(x['fa'], 11.7, .05) and near(x['bd'], 9, .05) and x['inside'] for x in r), f'6 ({tag}): text sizes unchanged and everything inside the row {r[0]}')
        p.click('[data-session="all"]'); p.wait_for_timeout(800)
        g = p.evaluate("()=>[...document.querySelectorAll('.term-list .list-group')].map(e=>parseFloat(getComputedStyle(e).fontSize))")
        ok(len(g) >= 2 and all(near(x, 21, .05) for x in g), f'6 ({tag}, V6.4.7.5): «جلسه n» 15.75 → 21 (same as facts) {g[:3]}')
        ok(p.evaluate("()=>{const d=document.documentElement;return d.scrollWidth-d.clientWidth}") == 0, f'6 ({tag}): no horizontal overflow')
        p.screenshot(path=SHOTS + f'/i_list_{tag}.png')
        # ۸) کلمه‌ی روی کارت دقیقاً وسط کارت
        p = s.open('#/study/physio1/1'); p.wait_for_timeout(1000)
        p.click('[data-study-mode="flashcard"]'); p.wait_for_timeout(600)
        for sel in (None, 1, 2, 3):
            if sel: p.click('[data-flashcard-next]'); p.wait_for_timeout(300)
            c = p.evaluate("""()=>{const f=document.querySelector('.flashcard').getBoundingClientRect(),e=document.querySelector('.flashcard-front .term-en').getBoundingClientRect(),t=document.querySelector('.flashcard-front .fc-tools').getBoundingClientRect();
              return {dy:(e.top+e.height/2)-(f.top+f.height/2),dx:(e.left+e.width/2)-(f.left+f.width/2),clear:t.top-e.bottom,toolsIn:t.bottom<=f.bottom}}""")
            ok(abs(c['dy']) < .6 and abs(c['dx']) < .6 and c['clear'] > 0 and c['toolsIn'], f'8 ({tag}): front word exactly centered on both axes, tools below it {c}')
        p.screenshot(path=SHOTS + f'/i_front_{tag}.png')
        # ۷) پایان مرور: چک هم‌راستا با متن؛ «شروع مرور» عرض ۱۰۵
        for _ in range(14):
            if p.query_selector('.session-complete-card'): break
            nb = p.query_selector('[data-flashcard-next]')
            if nb: nb.click(); p.wait_for_timeout(250)
        c = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3'),ic=h.querySelector('.session-complete-icon svg').getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents([...h.childNodes].find(n=>n.nodeType===3));const t=rg.getBoundingClientRect();
          const b=document.querySelector('.session-complete-card .review-start'),B=b.getBoundingClientRect();return {d:(ic.top+ic.height/2)-(t.top+t.height/2),bw:B.width,bh:B.height,bf:parseFloat(getComputedStyle(b).fontSize),txt:b.scrollWidth<=b.clientWidth,btn:document.querySelector('.session-complete-card [data-start-gate]').getBoundingClientRect().width}}""")
        # V6.4.7.6: آیکون چک عمداً ≈۱٫۳px پایین‌تر آمد تا بصری با متن هم‌راست شود (۰٫۰۷ ← ≈۱٫۵۵px)؛ پس اختلاف مرکز باید در همین بازه بماند
        ok(.9 <= c['d'] <= 2.2, f'7 ({tag}): check icon sits at the intended small offset below the text centre (Δ {c["d"]:.2f}px; V6.4.7.6: +0.06em)')
        # V6.4.7.6: «شروع مرور» و «شروع گیت ۱» هم‌اندازه‌اند (۱۴۲px)؛ ارتفاع و متن بدون تغییر
        ok(near(c['bw'], 142, .1) and near(c['bw'], c['btn'], .1) and near(c['bh'], 52, .1) and near(c['bf'], 15, .05) and c['txt'], f'7 ({tag}): «شروع مرور» same size as «شروع گیت ۱» (142px), same height/text {c}')
        p.screenshot(path=SHOTS + f'/i_end_{tag}.png')
        # ۹) چکیده‌ها
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(800)
        p.keyboard.press('Space'); p.wait_for_timeout(800)
        z = p.evaluate("()=>[...document.querySelectorAll('.fact-foot .fc-tool')].map(e=>{const b=e.getBoundingClientRect(),v=e.querySelector('svg').getBoundingClientRect();return [b.width,b.height,v.width,v.height]})")
        ok(len(z) == 2 and all(near(w, 35.1, .3) and near(h, 35.1, .3) and near(sw, 19.5, .1) and near(sh, 19.5, .1) for w, h, sw, sh in z), f'9 ({tag}): «سخت»/«گزارش خطا» pill 54 → 35.1, icon 30 → 19.5 {z}')
        p.click('.fact-foot .fc-report'); p.wait_for_timeout(500)
        o = p.evaluate("()=>{const e=document.querySelector('.fact-foot .fc-report'),l=e.querySelector('.fc-pill-label');return {open:e.classList.contains('open'),h:e.offsetHeight,lw:l.scrollWidth,cw:l.clientWidth}}")
        ok(o['open'] and near(o['h'], 35.1, .6) and o['lw'] <= o['cw'] + 1, f'9 ({tag}): opened drawer keeps height and the label is fully visible {o}')
        p.screenshot(path=SHOTS + f'/i_fact_{tag}.png')
        p.goto(s.base + '/index.html#/study/physio1/2'); p.wait_for_timeout(900)   # جلسه‌ی دیده‌نشده (جلسه‌ی ۱ تا آخر مرور شد و صفحه‌ی پایان نشان می‌دهد)
        p.click('[data-study-mode="flashcard"]'); p.wait_for_timeout(600)
        t = p.evaluate("()=>[...document.querySelectorAll('.flashcard-front .fc-tool')].map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height]})")
        ok(len(t) >= 3 and all(near(w, 45.9, .3) and near(h, 45.9, .3) for w, h in t), f'9 ({tag}): term-flashcard icons ×0.85 (45.9px, V6.4.7.4) {t}')
        # ۱۰) نوار مایع در ۱۰۰٪ تا آخر
        p.evaluate("""async()=>{const m=await import('/core/liquid.js');const box=document.createElement('div');box.id='lbx';box.style.cssText='position:fixed;left:8px;right:8px;top:70px;z-index:99999;display:grid;gap:8px;padding:8px;background:#0b0b22';
          [1,0.996,0.99,0.5].forEach(p=>box.insertAdjacentHTML('beforeend',m.liquidBar({p,label:'x',cls:'cw-topic'})));box.insertAdjacentHTML('beforeend',m.liquidBar({p:1,showPct:false,cls:'gl-bar'}));document.body.appendChild(box)}""")
        p.wait_for_timeout(1500)
        l = p.evaluate("""()=>[...document.querySelectorAll('#lbx .liquid')].map(l=>{const f=l.querySelector('.liquid-fill').getBoundingClientRect(),R=l.getBoundingClientRect();return {p:l.style.getPropertyValue('--p'),gapL:f.left-(R.left+1),gapR:(R.right-1)-f.right,canvas:!!l.querySelector('canvas'),bg:getComputedStyle(l.querySelector('.liquid-fill')).backgroundSize}})""")
        full = [x for x in l if x['p'] == '1.0000']
        ok(len(full) == 3 and all(abs(x['gapL']) < .6 and abs(x['gapR']) < .6 and not x['canvas'] for x in full), f'10 ({tag}): at 100% (and ≥99.5%) the liquid reaches both edges of the rectangle {[(x["p"], round(x["gapL"], 2), round(x["gapR"], 2)) for x in l]}')
        ok(l[3]['canvas'] and l[3]['gapL'] > 20 and l[2]['canvas'], f'10 ({tag}): partial bars keep their wave {[(x["p"], round(x["gapL"], 1)) for x in l]}')
        p.screenshot(path=SHOTS + f'/i_liquid_{tag}.png')
        print('errors', s.errors); ok(not s.errors, f'i ({tag}): no page errors')

# ---------- بخش j (V6.4.7.3: طیف رنگ + کارت درس) ----------
# قبلاً: متن مبحث/جلسه دسکتاپ ۱۹٫۸px و موبایل ۱۷٫۳۲۵px، فاصله‌ی دو خط ۹/۷px، عدد دونات ۲۸٫۰۸، تیک ۲۴٫۷۵/۲۱٫۴۵
CARD_JS = """()=>{const c=document.querySelector('.course-card.v64'),st=c.querySelector('.cc-ph-all .cc-stats'),f=parseFloat(getComputedStyle(st).fontSize);
  const sp=[...st.querySelectorAll('span')].map(x=>x.getBoundingClientRect().height),li=[...st.querySelectorAll('li')].map(x=>x.getBoundingClientRect());
  const tk=st.querySelector('.tick-ic').getBoundingClientRect(),d=c.querySelector('.cc-ph-all .donut'),dr=d.getBoundingClientRect(),vb=d.viewBox.baseVal;
  const t=d.querySelector('.donut-text');const old=t.textContent;t.textContent='\u06f1\u06f0\u06f0\u066a';const bb=t.getBBox();t.textContent=old;
  return {f,oneLine:sp.every(h=>h<=f*1.6),gap:getComputedStyle(st).rowGap,rowGap:li[1].top-li[0].bottom,tick:tk.width,
    num:parseFloat(getComputedStyle(t).fontSize),donutW:dr.width,overflow:c.scrollWidth>c.clientWidth,docOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,bbw:bb.width}}"""
for mobile, vw in ((True, 390), (True, 430), (False, 1200)):
    tag = f'{"mobile" if mobile else "desktop"} {vw}'
    with Session(mobile=mobile) as s:
        s.page.set_viewport_size({'width': vw, 'height': 800})
        p = s.open('#/all-courses'); p.wait_for_timeout(1200)
        g = p.evaluate(CARD_JS)
        lo, hi, gp, tk = (17.325, 22.5225, 7.0125, 21.45) if mobile else (19.8, 25.74, 8.925, 24.75)   # V6.4.7.18: فاصله‌ی دو خط نمای «کلی» ۲۵٪ کمتر (۹٫۳۵←۷٫۰۱۲۵ و ۱۱٫۹←۸٫۹۲۵)
        ok(lo - .01 <= g['f'] <= hi + .01 and (g['f'] >= hi - .01 or not mobile or vw == 390), f'j ({tag}): stats text {g["f"]:.2f}px within [{lo}, {hi}] (x1.3 = {hi})')
        if vw != 390: ok(near(g['f'], hi, .01), f'j ({tag}): card is wide enough, so the text is exactly x1.3 = {hi}')
        ok(g['oneLine'], f'j ({tag}): «n مبحث» / «n جلسه» each stay on one line')
        ok(near(float(g['gap'][:-2]), gp, .01), f'j ({tag}): gap between the two lines {g["gap"]} (V6.4.7.18: 25% less than the V6.4.7.14 value)')
        ok(near(g['tick'], tk, .1), f'j ({tag}): check icon untouched {g["tick"]:.2f}px')
        ok(near(g['num'], 39.312, .01), f'j ({tag}): donut number 28.08 -> 39.312 (x1.4)')
        ok(not g['overflow'] and g['docOverflow'] == 0, f'j ({tag}): card and page do not overflow horizontally')
        p.screenshot(path=SHOTS + f'/j_card_{tag.replace(" ", "_")}.png')
        # طیف: لنگرها (سبز ۴۰٪ / آبی کم‌رنگ ۶۰٪ / بنفش ۱۰۰٪) روی دونات واقعی
        cols = p.evaluate("""async()=>{const m=await import('/core/liquid.js');return [0,0.4,0.5,0.6,0.8,1].map(t=>m.liquidColor(t))}""")
        ok(cols[1] == '#86c440' and cols[3] == '#79c9f8' and cols[5] == '#5430da' and cols[2] not in ('#86c440', '#79c9f8'), f'j ({tag}): spectrum anchors {cols}')
        print('errors', s.errors); ok(not s.errors, f'j ({tag}): no page errors')

# ---------- بخش k (V6.4.7.4: فلش‌کارت اصطلاحات — هم‌عرض شدن، متن، آیکون، فاصله‌ی ترجمه) ----------
near = globals().get('near') or (lambda a, b, t: abs(a - b) <= t)
for tag, mobile in (('mobile', True), ('desktop', False)):
    with Session(mobile=mobile) as s:
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(900)
        m = p.evaluate("""()=>{const E=e=>{const b=e.getBoundingClientRect();return {l:b.left,r:b.right,w:b.width,h:b.height}};
          return {card:E(document.querySelector('.flashcard')),g:[...document.querySelectorAll('.grade-group .btn')].map(E),n:[...document.querySelectorAll('.flashcard-nav-row.two .btn')].map(E),
                  gf:[...document.querySelectorAll('.grade-group .btn')].map(e=>parseFloat(getComputedStyle(e).fontSize)),nf:[...document.querySelectorAll('.flashcard-nav-row.two .btn')].map(e=>parseFloat(getComputedStyle(e).fontSize)),
                  ov:[...document.querySelectorAll('.grade-group .btn, .flashcard-nav-row.two .btn')].some(b=>b.scrollWidth>b.clientWidth+1)}}""")
        c = m['card']; g = m['g']; n = m['n']
        ok(len(g) == 4 and near(min(x['l'] for x in g), c['l'], .6) and near(max(x['r'] for x in g), c['r'], .6), f'k ({tag}): 4 grade rectangles span exactly the card width {c["l"]:.1f}–{c["r"]:.1f}')
        ok(all(near(x['w'], g[0]['w'], .3) and near(x['h'], g[0]['h'], .3) for x in g), f'k ({tag}): 4 grade rectangles identical size {g[0]["w"]:.1f}×{g[0]["h"]:.1f}')
        ok(len(n) == 2 and near(min(x['l'] for x in n), c['l'], .6) and near(max(x['r'] for x in n), c['r'], .6), f'k ({tag}): prev/next rectangles span exactly the card width')
        ok(near(n[0]['w'], n[1]['w'], .3) and near(n[0]['h'], n[1]['h'], .3), f'k ({tag}): prev and next identical size {n[0]["w"]:.1f}×{n[0]["h"]:.1f}')
        base_g, base_n = (10 if mobile else 12) * 1.35 * 1.15, (12 if mobile else 13.5) * 1.35 * 1.15
        ok(all(near(f, base_g * 1.2, .05) for f in m['gf']), f'k ({tag}): grade text +20% {m["gf"][0]:.3f} (was {base_g:.3f})')
        ok(all(near(f, base_n * 1.1, .05) for f in m['nf']), f'k ({tag}): prev/next text +10% {m["nf"][0]:.3f} (was {base_n:.3f})')
        ok(not m['ov'], f'k ({tag}): no label overflows its rectangle')
        t = p.evaluate("()=>[...document.querySelectorAll('.flashcard-back .fc-tool')].map(e=>{const b=e.getBoundingClientRect(),v=e.querySelector('svg').getBoundingClientRect();return [b.width,b.height,v.width]})")
        ok(len(t) >= 3 and all(near(w, 32.13, .3) and near(h, 32.13, .3) and near(sw, 17.85, .2) for w, h, sw in t), f'k ({tag}): 3 card icons on the answer side 45.9→(V6.4.7.23 x0.7) 32.13 exact squares, glyph 25.5→17.85 {t}')
        w = p.query_selector('.flashcard-back .plain-word[data-tip], .flashcard-back .tooltip-target')
        if w:
            w.click(); p.wait_for_timeout(500)
            gp = p.evaluate("()=>{const t=document.getElementById('tooltip').getBoundingClientRect(),w=document.querySelector('.word-active').getBoundingClientRect();return Math.min(Math.abs(w.top-t.bottom),Math.abs(t.top-w.bottom))}")
                        # V6.4.7.16: فاصله ۶۰٪ کمتر (۲٫۵ ← ۱px)؛ کلمه‌ی فعال ۱۵٪ بزرگ می‌شود پس اندازه‌گیری کمی بیشتر از ۱ است. متن ترجمه ۳۰٪ بزرگ‌تر (۱۳٫۵ ← ۱۷٫۵۵px)
            ok(0 <= gp <= 2.2, f'k ({tag}): word-translation gap to the English word cut by 60% (2.5→1px) {gp:.2f}')
            fs = p.evaluate("()=>parseFloat(getComputedStyle(document.querySelector('#tooltip .tooltip-section')).fontSize)")
            # V6.4.7.30: متن ترجمه ۱۰٪ کوچک‌تر (۱۷٫۵۵ ← ۱۵٫۷۹۵px)؛ پدینگ مستطیل ۶۰٪ کمتر (۸/۱۲ ← ۳٫۲/۴٫۸px)
            ok(near(fs, 15.795, .1), f'k ({tag}): translation text -10% (17.55→15.795px) {fs:.2f}')
            pad = p.evaluate("()=>{const c=getComputedStyle(document.querySelector('#tooltip .tooltip-section'));return [parseFloat(c.paddingTop),parseFloat(c.paddingBottom),parseFloat(c.paddingLeft),parseFloat(c.paddingRight)]}")
            ok(near(pad[0], 3.2, .05) and near(pad[1], 3.2, .05) and near(pad[2], 4.8, .05) and near(pad[3], 4.8, .05), f'k ({tag}): tooltip padding -60% (8/12→3.2/4.8px) {pad}')
        else: ok(False, f'k ({tag}): no translatable word found on back of card')
        p.screenshot(path=SHOTS + f'/k_card_{tag}.png')
        print('errors', s.errors); ok(not s.errors, f'k ({tag}): no page errors')

# ---------- بخش l (V6.4.7.23: بندهای ۱۰ تا ۱۲) ----------
near = globals().get('near') or (lambda a, b, t: abs(a - b) <= t)
FA2 = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
for tag, mobile in (('mobile', True), ('desktop', False)):
    with Session(mobile=mobile) as s:
        # --- ۱۰) فیلترهای «دارای اصطلاح مرتبط» و «وضعیت» در تب جلسه‌ها
        p = s.open('#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-mode'); p.wait_for_timeout(300)
        total = lambda: int(p.inner_text('.flashcard-progress span').translate(FA2).split()[-1]) if p.query_selector('.flashcard-progress span') else 0
        ok(total() == 10, f'l ({tag}) 10: session 1 has 10 cards without filter')
        p.check('[data-act=hasTerms]'); p.wait_for_timeout(400)
        ok(0 < total() < 10, f'l ({tag}) 10: «has related terms» now filters the sessions tab ({total()} of 10)')
        withT = total()
        kinds = p.evaluate("()=>[...document.querySelectorAll('.fact-card')].length")
        for _ in range(withT):
            if not p.query_selector('[data-act=next]'): break
            p.click('[data-act=next]'); p.wait_for_timeout(250)
        ok(p.query_selector('.session-complete-card') is not None, f'l ({tag}) 10: filtered queue ends with the end card')
        ok(not p.evaluate("()=>/مطالعه‌شده/.test(document.querySelector('.session-circle.active')?.getAttribute('aria-label')||'')"), f'l ({tag}) 10: partial (filtered) pass does NOT mark the whole session as studied')
        p.uncheck('[data-act=hasTerms]'); p.wait_for_timeout(400)
        ok(total() == 10, f'l ({tag}) 10: unchecking restores all 10 cards')
        p.click('[data-vdd-btn]'); p.click('.vdd-opt[data-value=due]'); p.wait_for_timeout(400)
        ok(total() == 0 and 'با این فیلتر نیست' in p.inner_text('.fact-body'), f'l ({tag}) 10: status filter «due» also applies to sessions (empty state)')
        p.click('[data-vdd-btn]'); p.click('.vdd-opt[data-value=new]'); p.wait_for_timeout(400)
        ok(total() == 10, f'l ({tag}) 10: status «new» keeps the 10 unseen cards')
        print('errors', s.errors); ok(not s.errors, f'l ({tag}): no page errors (facts filters)')

    with Session(mobile=mobile) as s:
        # --- ۱۱ و ۱۲) پشت فلش‌کارت اصطلاحات
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        p.evaluate("()=>{window.__spoken=[];speechSynthesis.cancel=()=>{};speechSynthesis.speak=u=>window.__spoken.push(u.text);}")
        en = p.inner_text('.flashcard-front .term-en').strip()
        p.click('.flashcard-front .fc-speak'); p.wait_for_timeout(150)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(900)
        usage = p.evaluate("()=>document.querySelector('.flashcard-back .flashcard-usage').textContent.replace(/\\s+/g,' ').trim()")
        p.click('.flashcard-back .fc-speak'); p.wait_for_timeout(150)
        sp = p.evaluate("()=>window.__spoken")
        ok(sp[0] == en, f'l ({tag}) 12: front speaker reads only the term {sp[:1]}')
        ok(len(sp) == 2 and sp[1] == usage and len(usage.split()) > len(en.split()), f'l ({tag}) 12: back speaker reads the WHOLE English phrase «{usage}»')
        ok(p.evaluate("()=>document.querySelector('.flashcard').classList.contains('flipped')"), f'l ({tag}) 12: speaker click does not flip the card')
        # V6.5.4.8: وقتی «تعریف» هست، ترجمه‌ی فارسیِ تکراریِ بالای خط‌چین پشت فلش‌کارت نمی‌آید (در کارت بازشده‌ی لیست می‌ماند)
        ctx = p.evaluate("()=>document.querySelector('.flashcard-back .fc-meaning-def')?.textContent.trim()")
        ok(bool(ctx) and ctx.startswith('تعریف:') and p.query_selector('.flashcard-back .fc-meaning-main') is None, f'l ({tag}) 11: back shows the definition without the duplicate Persian meaning «{ctx}»')
        pos = p.evaluate("()=>{const u=document.querySelector('.flashcard-back .flashcard-usage').getBoundingClientRect(),m=document.querySelector('.flashcard-back .fc-meaning').getBoundingClientRect();return [u.bottom<=m.top+.5, getComputedStyle(document.querySelector('.fc-meaning')).direction]}")
        ok(pos == [True, 'rtl'], f'l ({tag}) 11: meaning sits under the English sentence, RTL {pos}')
        p.mouse.move(1, 1); p.wait_for_timeout(400)   # hover روی بلندگو (scale 1.06) اندازه را کمی بزرگ می‌کند
        m = p.evaluate("""()=>{const q=s=>document.querySelector(s),cs=(e,k)=>parseFloat(getComputedStyle(e)[k]),r=e=>e.getBoundingClientRect();
          const fa=q('.flashcard-back .term-fa'),us=q('.flashcard-back .flashcard-usage');
          return {gap:r(us).top-r(fa).bottom, fa:cs(fa,'fontSize'), us:cs(us,'fontSize'), mean:cs(q('.fc-meaning'),'fontSize'), badge:cs(q('.flashcard-back .badge'),'fontSize'),
                  tools:[...document.querySelectorAll('.flashcard-back .fc-tool')].map(e=>[r(e).width,r(e).height]), over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(near(m['gap'], 14, .6), f'l ({tag}) 11: gap between translated word and English phrase halved 28→14 ({m["gap"]:.2f})')
        ok(near(m['fa'], 23.1*1.35 if mobile else 32.55*1.35, .6) and near(m['us'], 14.175, .1) and near(m['mean'], 14.175, .1) and near(m['badge'], 10.5, .1), f'l ({tag}) 11: answer texts 30% smaller (V6.4.7.23), then back meaning x1.35 (V6.5.4.9 item 2): fa 23.1*1.35 / 32.55*1.35, sentence/meaning/badge unchanged {m["fa"]:.2f}/{m["us"]:.2f}/{m["mean"]:.2f}/{m["badge"]:.2f}')
        ok(len(m['tools']) >= 3 and all(near(w, 32.13, .3) and near(h, 32.13, .3) for w, h in m['tools']), f'l ({tag}) 11: bottom icons 30% smaller and exact squares {m["tools"]}')
        ok(m['over'] == 0, f'l ({tag}) 11: no horizontal overflow')
        # کارت با اصطلاح مرتبط در جمله: «Reflection coefficient» (کارت پنجم جلسه‌ی ۰) → Tonicity
        for _ in range(4):
            p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
            p.click('[data-flashcard-next]'); p.wait_for_timeout(500)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(900)
        rel = p.evaluate("()=>[...document.querySelectorAll('.flashcard-back .fc-meaning-rel')].map(e=>e.textContent.replace(/\\s+/g,' ').trim())")
        ok(len(rel) == 1 and 'Tonicity' in rel[0] and 'تونسیته' in rel[0], f'l ({tag}) 11: related term in the sentence shown with its Persian meaning {rel}')
        dfn = p.evaluate("()=>{const e=document.querySelector('.flashcard-back .fc-meaning-def');return e?e.textContent.trim():''}")
        ok(dfn.startswith('تعریف:') and len(dfn) > 12, f'l ({tag}) V6.4.7.28: definition shown under the meaning {dfn!r}')
        ok(p.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth") == 0, f'l ({tag}) V6.4.7.28: definition causes no horizontal overflow')
        p.screenshot(path=SHOTS + f'/l_back_{tag}.png')
        # کارت بازشده‌ی لیست: معنی فارسی هم دارد و اندازه‌اش دست‌نخورده است
        p.click('text=لیست'); p.wait_for_timeout(600)
        p.query_selector_all('[data-term-open]')[0].click(); p.wait_for_timeout(700)
        ok(p.query_selector('[data-sheet=term-full] .fc-meaning-main') is None, f'l ({tag}) 11: V6.5.4.14 opened list card no longer repeats the Persian meaning above the definition')
        ok(p.query_selector('[data-sheet=term-full] .fc-meaning-def') is not None, f'l ({tag}) V6.4.7.28: opened list card also shows the definition')
        ok(near(p.evaluate("()=>parseFloat(getComputedStyle(document.querySelector('[data-sheet=term-full] .term-fa')).fontSize)"), 14, .1), f'l ({tag}) 11: opened list card keeps its size')
        print('errors', s.errors); ok(not s.errors, f'l ({tag}): no page errors (term card back)')

# ---------- بخش m (V6.4.7.24: بند ۱۳ — پنجره‌ی چکیده/اصطلاح مرتبط) ----------
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    for theme in ('dark', 'light'):
        with Session(mobile=mobile) as s:
            p = s.page
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
            p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
            p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
            p.click('.fact-row'); p.wait_for_selector('.term-chip'); chip_to_sheet(p)
            p.wait_for_selector('.sheet[role=dialog]'); p.wait_for_timeout(500)
            T = f'm ({tag}/{theme}) 13'
            g = lambda js: p.evaluate(js)
            # پنجره‌ی اصطلاح
            ok(g("()=>!document.querySelector('.sheet h3') && !document.querySelector('.sheet .term-fa') && !document.querySelector('.sheet .term-usage')"), f'{T}: term block (title..English sentence) removed')
            ok(g("()=>!document.querySelector('.sheet .sheet-actions') && !document.querySelector('.sheet [data-sheet-close]') && !document.querySelector('.sheet [data-sheet-full]')"), f'{T}: term window has no buttons')
            ok('چکیده‌های مرتبط' in p.inner_text('.sheet') and 'فکت‌های مرتبط' not in p.inner_text('.sheet'), f'{T}: related abstracts section kept, renamed «چکیده‌های مرتبط» (V6.4.7.33)')
            ok(g("()=>{const c=document.querySelector('.sheet-crumbs .crumb');return getComputedStyle(c).color===getComputedStyle(document.querySelector('.sheet')).color && getComputedStyle(c).textDecorationLine==='none'}"), f'{T}: crumb same colour as text, no underline')
            ok(g("()=>getComputedStyle(document.querySelector('.sheet-sec'),'::before').content")=='none', f'{T}: white line above «چکیده‌های مرتبط (n)» removed (V6.4.7.33)')
            # باز شدن چکیده مرتبط
            p.query_selector('.sheet .fact-row').click(); p.wait_for_timeout(600)
            m = g("""()=>{const q=s=>document.querySelector(s),cs=e=>getComputedStyle(e);const sh=q('.sheet');const crs=[...document.querySelectorAll('.sheet-crumbs .crumb')];const sep=q('.sheet-crumbs .crumb-sep');const b=q('[data-sheet-full]');const bigs=[q('.sheet .fact-a'),q('.sheet .fact-anchor')].filter(Boolean).map(e=>e.getBoundingClientRect().width);
              return {n:crs.length,tags:crs.map(c=>c.tagName),colors:crs.map(c=>cs(c).color),td:crs.map(c=>cs(c).textDecorationLine),shc:cs(sh).color,sepFs:parseFloat(cs(sep).fontSize),sepC:cs(sep).color,btns:document.querySelectorAll('.sheet-actions .btn').length,close:!!q('[data-sheet-close]'),txt:b.innerText.replace(/\s+/g,' ').trim(),bw:b.getBoundingClientRect().width,bigs,eyes:[...document.querySelectorAll('.sheet-full-btn .eyes')].map(e=>cs(e).animationName),src:parseFloat(getComputedStyle(q('.sheet .fact-src'),'::before').height),over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
            ok(m['n'] == 2 and m['tags'] == ['BUTTON', 'SPAN'], f'{T}: crumbs = back button + inert current {m["tags"]}')
            ok(all(c == m['shc'] for c in m['colors']) and m['sepC'] == m['shc'] and all(d == 'none' for d in m['td']), f'{T}: crumbs and arrow same colour as window text, no underline')
            ok(abs(m['sepFs'] - 22) < .1, f'{T}: arrow 11 → 22px ({m["sepFs"]})')
            ok(m['btns'] == 1 and not m['close'] and m['txt'] == 'مشاهده کامل چکیده', f'{T}: only one button "مشاهده کامل چکیده" {m["txt"]}')
            ok(len(m['eyes']) == 2 and g("()=>[...document.querySelectorAll('.sheet-full-btn .eye-pupil')].every(e=>getComputedStyle(e).animationName==='sheet-pupil-look-v')"), f'{T}: two SVG eyes, pupils animated {m["eyes"]}')
            ok(all(abs(m['bw'] - w) < 1 for w in m['bigs']), f'{T}: button as wide as other large rectangles {m["bw"]} vs {m["bigs"]}')
            ok(m['src'] == 2.5, f'{T}: source line 1 → 2.5px')
            ok(m['over'] == 0, f'{T}: no horizontal overflow')
            # کلیک روی بخش آخر مسیر: هیچ اتفاقی
            before = p.inner_html('.sheet'); p.click('.crumb-current', force=True); p.wait_for_timeout(300)
            ok(p.inner_html('.sheet') == before and len(p.query_selector_all('.crumb')) == 2, f'{T}: clicking current crumb does nothing (no reload)')
            # کلیک روی بخش قبلی (پشت فلش): برمی‌گردد
            p.click('button.crumb'); p.wait_for_timeout(400)
            ok(len(p.query_selector_all('.crumb')) == 1 and p.query_selector('.sheet [data-sheet-full]') is None, f'{T}: back crumb returns to the term window')
            # باز کردن دوباره‌ی چکیده و «مشاهده کامل چکیده»
            p.query_selector('.sheet .fact-row').click(); p.wait_for_timeout(400)
            p.click('[data-sheet-full]'); p.wait_for_timeout(900)
            ok(p.query_selector('.sheet-overlay[data-sheet="1"]') is None and p.query_selector('.sheet-overlay[data-sheet="full"]') is not None, f'{T}: full-abstract button closes window and opens the abstract popup from the list')
            p.keyboard.press('Escape'); p.wait_for_timeout(300)   # پنجره‌ی چکیده (باز شده از لیست) با Esc بسته می‌شود
            # کلیک بیرون و Esc می‌بندند
            p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot'); p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
            p.click('.fact-row'); p.wait_for_selector('.term-chip'); chip_to_sheet(p); p.wait_for_selector('.sheet'); p.wait_for_timeout(300)
            p.mouse.click(5, 5); p.wait_for_timeout(300)
            ok(p.query_selector('.sheet') is None, f'{T}: outside click closes the window')
            ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---------- بخش n (V6.4.7.25: پنجره‌ی کارت اصطلاح در لیست + مستطیل «آماده آزمون» در لیست) ----------
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    with Session(mobile=mobile) as s:
        p = s.page
        T = f'n ({tag}) V6.4.7.25'
        p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('.flashcard', timeout=8000); p.wait_for_timeout(600)
        p.click('text=لیست'); p.wait_for_selector('.term-row'); p.wait_for_timeout(400)
        p.query_selector_all('[data-term-open]')[0].click(); p.wait_for_selector('[data-sheet=term-full] .sheet'); p.wait_for_timeout(600)
        g = lambda js: p.evaluate(js)
        sh = '[data-sheet=term-full]'
        # ب) برچسب «زمینه منسجم» نیست؛ پ) دکمه‌ی «بستن» نیست
        ok('زمینه منسجم' not in p.inner_text(sh), f'{T}(ب): «زمینه منسجم» label removed')
        ok(g("()=>!document.querySelector('[data-sheet=term-full] [data-term-full-close]') && !document.querySelector('[data-sheet=term-full] .sheet-actions')") and 'بستن' not in p.inner_text(sh), f'{T}(پ): «بستن» rectangle removed')
        # الف) ردیف ابزار: بلندگو (راست‌ترین، گرد/مربع) ← چکیده‌های مرتبط ← سخت؛ پایین کارت؛ بلندگوی قدیمی بالا نیست
        m = g("""()=>{const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect();const card=q('[data-sheet=term-full] .term-card');
          const tools=[...card.querySelectorAll('.term-full-tools .fc-tool')];const rects=tools.map(r);
          return {n:tools.length,cls:tools.map(t=>t.className.split(' ').filter(c=>/fc-(speak|related|report|hard)/.test(c))[0]),
            xs:rects.map(x=>Math.round(x.right)),w:rects.map(x=>Math.round(x.width*10)/10),h:rects.map(x=>Math.round(x.height*10)/10),
            top:card.querySelectorAll('.card-header .term-pronounce').length,oldHard:card.querySelectorAll('[data-toggle-hard]').length,
            cardR:Math.round(r(card).right),cardB:Math.round(r(card).bottom),toolsB:Math.round(Math.max(...rects.map(x=>x.bottom))),
            dock:getComputedStyle(card.querySelector('.term-full-tools')).direction}}""")
        ok(m['n'] in (3, 4) and m['cls'][0] == 'fc-speak', f'{T}(الف): speaker first in the row {m["cls"]}')
        ok(m['cls'] == ['fc-speak', 'fc-related', 'fc-report', 'fc-hard'] or m['cls'] == ['fc-speak', 'fc-report', 'fc-hard'], f'{T}(الف): order speaker → related facts → report → hard {m["cls"]}')
        ok(m['xs'] == sorted(m['xs'], reverse=True), f'{T}(الف): right-to-left order on screen {m["xs"]}')
        ok(abs(m['w'][0] - m['h'][0]) < .6, f'{T}(الف): speaker is a square/round button {m["w"][0]}x{m["h"][0]}')
        ok(m['top'] == 0 and m['oldHard'] == 0, f'{T}(الف): old top speaker and old hard button gone')
        ok(m['cardR'] - m['xs'][0] < 40 and m['cardB'] - m['toolsB'] < 40, f'{T}(الف): row sits bottom-right inside the card')
        # اندازه‌ها = پشت فلش‌کارت
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ok(p.query_selector(sh) is None, f'{T}(پ): Esc closes the window')
        p.click('text=فلش‌کارت'); p.wait_for_selector('.flashcard'); p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(900)
        back = g("""()=>{const t=[...document.querySelectorAll('.flashcard-back .fc-tool')];return t.map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.width*10)/10,Math.round(b.height*10)/10]})}""")
        p.click('text=لیست'); p.wait_for_selector('.term-row')
        p.query_selector_all('[data-term-open]')[0].click(); p.wait_for_selector(sh + ' .sheet'); p.wait_for_timeout(500)
        full = g("""()=>[...document.querySelectorAll('[data-sheet=term-full] .fc-tool')].map(e=>{const b=e.getBoundingClientRect();return [Math.round(b.width*10)/10,Math.round(b.height*10)/10]})""")
        ok(back[0] == full[0], f'{T}(الف): speaker size equals flashcard-back speaker {back[0]} vs {full[0]}')
        ok(back == full, f'{T}(الف): all tool sizes equal flashcard back {back} vs {full}')
        # کشوی «چکیده‌های مرتبط»: کلیک اول باز، کلیک دوم پنجره‌ی چکیده‌ها
        if p.query_selector(sh + ' .fc-related'):
            p.click(sh + ' .fc-related'); p.wait_for_timeout(450)
            ok(p.get_attribute(sh + ' .fc-related', 'aria-expanded') == 'true', f'{T}(الف): first click opens the related-facts drawer')
            p.click(sh + ' .fc-related'); p.wait_for_timeout(600)
            ok(p.query_selector('.sheet-overlay[data-sheet="1"]') is not None, f'{T}(الف): second click opens related facts window')
            p.keyboard.press('Escape'); p.wait_for_timeout(300)
        # «سخت»: کلیک اول کشو، کلیک دوم ثبت؛ در لیست علامت می‌افتد
        if p.query_selector(sh + ' .fc-hard') is None:
            p.query_selector_all('[data-term-open]')[0].click(); p.wait_for_selector(sh + ' .sheet'); p.wait_for_timeout(400)
        p.click(sh + ' .fc-hard'); p.wait_for_timeout(450); p.click(sh + ' .fc-hard'); p.wait_for_timeout(700)
        ok(p.query_selector(sh + ' .fc-hard.on') is not None and p.get_attribute(sh + ' .fc-hard', 'aria-expanded') == 'true', f'{T}(الف): hard toggled from the window; drawer stays open')
        ok(p.query_selector('.term-row .term-row-hard') is not None, f'{T}(الف): hard flag shows on the list row')
        p.click(sh + ' .fc-hard'); p.wait_for_timeout(500)
        ok(p.query_selector(sh + ' .fc-hard.on') is None, f'{T}(الف): hard toggled back off')
        # بلندگو: اول اصطلاح، ۱ ثانیه بعد (V6.4.7.34؛ قبلاً ۲) عبارت انگلیسی
        p.evaluate("""()=>{window.__spoken=[];const real=window.speechSynthesis;
          const fake={cancel(){window.__spoken.push(['cancel',performance.now()])},speak(u){window.__spoken.push([u.text,performance.now()]);setTimeout(()=>u.onend&&u.onend({}),300)},getVoices(){return []},onvoiceschanged:null,addEventListener(){},removeEventListener(){}};
          Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true})}""")
        term_en = g("()=>document.querySelector('[data-sheet=term-full] .term-en').textContent.trim()")
        phrase = g("()=>document.querySelector('[data-sheet=term-full] .card-section-content.en').textContent.replace(/\\s+/g,' ').trim()")
        p.click(sh + ' .fc-speak'); p.wait_for_timeout(2400)
        sp = [x for x in g('()=>window.__spoken') if x[0] != 'cancel']
        ok(len(sp) == 2 and sp[0][0] == term_en, f'{T}(الف): speaker reads the term first {sp[:1]}')
        if phrase:
            ok(len(sp) == 2 and sp[1][0] == phrase, f'{T}(الف): then the English phrase {sp[1:]}')
            gap = sp[1][1] - sp[0][1] - 300
            ok(800 <= gap <= 1600, f'{T}(الف): ~1 s pause (half of the old 2 s) between term end and phrase ({gap:.0f} ms)')
        # بستن حین مکث: عبارت خوانده نمی‌شود
        p.evaluate("()=>{window.__spoken.length=0}")
        p.click(sh + ' .fc-speak'); p.wait_for_timeout(600); p.keyboard.press('Escape'); p.wait_for_timeout(2400)
        sp = [x for x in g('()=>window.__spoken') if x[0] != 'cancel']
        ok(len(sp) == 1, f'{T}(الف): closing during the pause cancels the phrase {sp}')
        ok(g("()=>document.documentElement.scrollWidth<=window.innerWidth+1"), f'{T}: no horizontal overflow')
        p.screenshot(path=SHOTS + f'/n_term_window_{tag}.png')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ۱۵) حالت «لیست»: مستطیل «این جلسه آماده آزمون است» نیست؛ حالت فلش‌کارت دست‌نخورده
with Session(mobile=True) as s:
    p = s.page; T = 'n (mobile) 15'
    p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('.flashcard', timeout=8000); p.wait_for_timeout(500)
    for i in range(12):
        if not p.query_selector('.flashcard'): break
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(200)
        nxt = p.query_selector('[data-flashcard-next]')
        if nxt: nxt.click(); p.wait_for_timeout(300)
    p.wait_for_timeout(700)
    ok(p.query_selector('.session-complete-card') is not None, f'{T}: card still shown in flashcard mode after finishing the session')
    p.click('text=لیست'); p.wait_for_selector('.term-row'); p.wait_for_timeout(500)
    ok(p.query_selector('.session-complete-card') is None and 'آماده آزمون' not in p.inner_text('main'), f'{T}: no «آماده آزمون» rectangle in list mode')
    ok(p.query_selector('[data-start-gate]') is None and p.query_selector('.review-start') is None, f'{T}: no «شروع گیت»/«شروع مرور» buttons in list mode')
    p.screenshot(path=SHOTS + '/n_list_no_cta.png')
    ok(not s.errors, f'{T}: no page errors {s.errors}')


# ---------- بخش o (V6.4.7.26: بند ۱۶ و ۱۷ — کادر جستجوی چکیده‌ها ثابت، بدون گم‌شدن حرف، جستجوی جامع) ----------
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    with Session(mobile=mobile) as s:
        p = s.page; T = f'o ({tag}) V6.4.7.26'
        p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
        # (۱۶) هرجای صفحه که باشی با تایپ نمی‌پرد؛ کادر همان عنصر می‌ماند
        p.evaluate("()=>{window.__inp=document.querySelector('.fact-search');const m=document.querySelector('main.content');(m||document.scrollingElement).scrollTop=0}")
        p.focus('.fact-search')
        p.evaluate("()=>{const m=document.querySelector('main.content');window.__m=m;if(m){m.scrollTop=m.scrollHeight}}")
        p.focus('.fact-search'); p.wait_for_timeout(200)
        before = p.evaluate("()=>{const m=window.__m;return {top:m?m.scrollTop:window.scrollY,y:document.querySelector('.fact-search').getBoundingClientRect().top}}")
        p.keyboard.type('ا', delay=40); p.wait_for_timeout(400)
        st = p.evaluate("()=>{const m=window.__m;const i=document.querySelector('.fact-search');return {same:i===window.__inp,focus:document.activeElement===i,top:m?m.scrollTop:window.scrollY,y:i.getBoundingClientRect().top}}")
        ok(st['same'] and st['focus'], f'{T}: search input is never re-created and keeps focus {st}')
        ok(abs(st['top'] - before['top']) < 2 and abs(st['y'] - before['y']) < 2, f'{T}: page does not jump while typing at the bottom {before} -> {st}')
        # وسط صفحه + عبارتی که لیست را خیلی کوتاه می‌کند
        p.fill('.fact-search', ''); p.wait_for_timeout(300)
        p.evaluate("()=>{const m=window.__m;m.scrollTop=3000}"); p.wait_for_timeout(200)
        b3 = p.evaluate("()=>window.__m.scrollTop")
        p.keyboard.type('پمپ', delay=40); p.wait_for_timeout(500)
        a3 = p.evaluate("()=>({top:window.__m.scrollTop,same:document.querySelector('.fact-search')===window.__inp})")
        ok(abs(a3['top'] - b3) < 2 and a3['same'], f'{T}: page stays put mid-list even when results shrink {b3} -> {a3}')
        p.fill('.fact-search', ''); p.wait_for_timeout(300)
        ok(p.evaluate("()=>document.querySelector('.fact-results').style.minHeight") == '', f'{T}: height lock released when search cleared')
        # (۱۷) هیچ حرفی گم نمی‌شود (تایپ سریع)
        p.fill('.fact-search', '')
        txt = 'پمپ سدیم پتاسیم آدنوزین'
        p.keyboard.type(txt, delay=0); p.wait_for_timeout(500)
        ok(p.input_value('.fact-search') == txt, f'{T}: every typed character is kept {p.input_value(".fact-search")!r}')
        p.fill('.fact-search', '')
        for ch in 'ATP پمپ':
            p.keyboard.type(ch, delay=15)
        p.wait_for_timeout(500)
        ok(p.input_value('.fact-search') == 'ATP پمپ', f'{T}: mixed Latin/Persian typed character by character {p.input_value(".fact-search")!r}')
        ok(p.evaluate("()=>document.querySelector('.fact-search')===window.__inp"), f'{T}: still the same input element after typing')
        # (۱۶) جستجوی جامع: معنی فارسی اصطلاح مرتبطی که در متن چکیده نیامده
        p.fill('.fact-search', 'آدنیلیل سیکلاز'); p.wait_for_timeout(500)
        ids = p.evaluate("()=>[...document.querySelectorAll('.fact-results .fact-id')].map(e=>e.textContent.trim())")
        ok('Phy-A015' in ids, f'{T}: related term Persian meaning finds the fact {ids[:6]}')
        p.fill('.fact-search', 'گیرنده‌ی تیروزین کیناز'); p.wait_for_timeout(500)
        ids = p.evaluate("()=>[...document.querySelectorAll('.fact-results .fact-id')].map(e=>e.textContent.trim())")
        ok('Phy-A017' in ids, f'{T}: second related-term meaning finds the fact {ids[:6]}')
        p.fill('.fact-search', 'Receptor tyrosine kinase'); p.wait_for_timeout(500)
        ids = p.evaluate("()=>[...document.querySelectorAll('.fact-results .fact-id')].map(e=>e.textContent.trim())")
        ok('Phy-A017' in ids, f'{T}: related term English word finds the fact')
        p.fill('.fact-search', 'پمپ سديم'); p.wait_for_timeout(500)   # ي عربی
        ok(len(p.query_selector_all('.fact-results .fact-row')) > 0, f'{T}: Arabic yeh still matches')
        p.fill('.fact-search', 'zzzqqq'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-results .fact-row') is None and 'نتیجه‌ای پیدا نشد' in p.inner_text('.fact-results'), f'{T}: empty state for no result')
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(500)
        p.click('.fact-results .fact-row'); p.wait_for_selector('.sheet-overlay'); p.wait_for_timeout(300)
        ok(p.query_selector('.sheet-overlay') is not None, f'{T}: results rows still open the full fact after in-place update')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---- V6.4.7.30: دونات بدون نئون + نوار سفید؛ پروفایل هدر ----
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        p = s.open('#/'); p.wait_for_timeout(1000); T = f'p ({tag}) V6.4.7.30'
        # دونات: نوار سفید داخل بخش چکیده‌ها، بدون هیچ فیلتر/هاله
        r = p.evaluate("""async()=>{
          const m=await import('/core/liquid.js'); const h=document.createElement('div'); h.id='dbx'; h.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#0b0b22';
          h.innerHTML=m.donut({parts:[{p:.3},{p:.4,neon:true}]})+m.donut({p:.4,neon:true}); document.body.appendChild(h);
          const out=[]; for(const svg of h.querySelectorAll('svg')){
            const bar=svg.querySelector('.donut-bar'), arcs=[...svg.querySelectorAll('.donut-arc')], arc=arcs[arcs.length-1];
            out.push({bars:svg.querySelectorAll('.donut-bar').length, barSW:+bar.getAttribute('stroke-width'), arcSW:+arc.getAttribute('stroke-width'), barStroke:getComputedStyle(bar).stroke,
              filterBar:getComputedStyle(bar).filter, filterArc:getComputedStyle(arc).filter, neon:svg.querySelectorAll('.donut-arc-neon').length, cap:bar.getAttribute('stroke-linecap')});}
          h.remove(); return out;}""")
        for i, d in enumerate(r):
            ok(d['bars'] == 1 and d['neon'] == 0, f'{T}: donut {i} has one white bar and no neon class')
            ok(near(d['barSW'], d['arcSW'] * 0.2, .01), f'{T}: donut {i} bar thickness = 20% of ring (V6.5.4: halved from 40%) ({d["barSW"]}/{d["arcSW"]})')
            ok(d['barStroke'] in ('rgb(255, 255, 255)', '#ffffff') and d['cap'] == 'round', f'{T}: donut {i} bar is white and round {d["barStroke"]}')
            ok(d['filterBar'] == 'none' and d['filterArc'] == 'none', f'{T}: donut {i} no glow filter')
        # پروفایل: فاصله‌ی آیکون تا لبه‌ی راست ۱۰٪ عرض مستطیل کمتر؛ مستطیل با نام عریض می‌شود
        g = p.evaluate("()=>{const b=document.querySelector('.hero-profile').getBoundingClientRect(),a=document.querySelector('.hero-avatar').getBoundingClientRect();return {w:b.width,gap:b.right-a.right}}")
        ok(near(g['gap'], (7.7 + 1) * 1.15 + 38 * 1.15 * .025, 1.0), f'{T}: V6.5.4.17 - avatar right gap ≈ 11.1px (8.7 × 1.15 + 1.09 centring margin) {g}')
        w2 = p.evaluate("()=>{const n=document.querySelector('.hero-name');n.textContent='دکتر محمدحسین عبدالرحیمی‌زاده';return document.querySelector('.hero-profile').getBoundingClientRect().width}")
        ok(w2 > g['w'] + 40, f'{T}: pill widens with a longer name ({g["w"]:.0f} → {w2:.0f})')
        ok(p.evaluate("()=>{const h=document.querySelector('.home-hero').getBoundingClientRect(),b=document.querySelector('.hero-profile').getBoundingClientRect();return b.left>=h.left-0.5&&b.right<=h.right+0.5}"), f'{T}: pill stays inside the hero')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---- V6.4.7.31: کارت هدف صفحه‌ی اصلی (متن/فلش ۲۰٪ کوچک‌تر، فاصله نصف، فلش ۲٪ عرض مستطیل به چپ) ----
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        p = s.open('#/'); p.wait_for_timeout(1000); T = f'q ({tag}) V6.4.7.31'
        m = p.evaluate("""()=>{
          const card=document.querySelector('.home-goal-card'), btn=card.querySelector('.home-goal-link'), svg=btn.querySelector('svg');
          const cs=getComputedStyle(btn), sv=svg.getBoundingClientRect(), cr=card.getBoundingClientRect();
          const withMove=sv.left; btn.style.translate='none'; const noMove=svg.getBoundingClientRect().left; btn.style.translate='';
          return {fs:parseFloat(cs.fontSize), gap:parseFloat(cs.columnGap), sw:sv.width, sh:sv.height, dx:noMove-withMove, cw:cr.width, cardLeft:cr.left, svgLeft:withMove, over:document.documentElement.scrollWidth-document.documentElement.clientWidth};}""")
        ok(near(m['fs'], 22 * 0.8, .01), f'{T}: link text 20% smaller {m["fs"]}')
        ok(near(m['sw'], 28 * 0.8, .01) and near(m['sh'], 28 * 0.8, .01), f'{T}: arrow icon 20% smaller {m["sw"]}x{m["sh"]}')
        ok(near(m['gap'], 3, .01), f'{T}: text-to-arrow gap halved (6 → {m["gap"]})')
        ok(near(m['dx'], 0.02 * m['cw'], .3), f'{T}: arrow moved left by 2% of rectangle width ({m["dx"]:.2f} vs {0.02*m["cw"]:.2f})')
        ok(m['svgLeft'] >= m['cardLeft'] and m['over'] <= 0, f'{T}: arrow stays inside the card, no overflow')
        p.screenshot(path=SHOTS + f'/home-goal-{tag}.png')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---- V6.4.7.32: دایره‌های جلسه با هاله‌ی زرد، ردیف لیست چکیده‌ها، پنجره‌ی چکیده بدون «بستن» ----
def vdd_pick(p, vdd, value):
    p.click(f'[data-vdd={vdd}] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd={vdd}] [data-value={value}]'); p.wait_for_timeout(600)
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        T = f'r ({tag}) V6.4.7.32'
        # --- ۷) ردیف‌های لیست
        p = s.open('#/facts/physio1/s1/basic/list'); p.wait_for_selector('.fact-row'); p.wait_for_timeout(900)
        p.click('[data-pick="all"]'); p.wait_for_timeout(700)
        d = p.evaluate("""()=>{const r=document.querySelector('.fact-results .fact-row'),R=r.getBoundingClientRect(),i=r.querySelector('.fact-id').getBoundingClientRect();return {left:i.left-R.left, ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(near(d['left'], 8, .6), f'{T}: fact-id label is 8px from the left edge (halved from 16) {d["left"]}')
        ok(d['ow'] <= 0, f'{T}: no horizontal overflow')
        rows = p.evaluate("""()=>[...document.querySelectorAll('.fact-results .fact-row')].map(r=>{const q=r.querySelector('.fact-row-q'),R=r.getBoundingClientRect(),Q=q.getBoundingClientRect();const base=14;
          return {fit:q.dataset.fit?+q.dataset.fit:1, fs:parseFloat(getComputedStyle(q).fontSize)/base, h:R.height, oneLine:q.offsetHeight<=parseFloat(getComputedStyle(q).lineHeight)*1.5, inside:Q.left>=R.left-.5&&Q.right<=R.right+.5, txtOut:q.scrollWidth>q.clientWidth+1}})""")
        ok(all(r['fs'] >= 0.7 - 1e-3 for r in rows), f'{T}: question text never shrinks below 70% of 14px (min {min(r["fs"] for r in rows):.3f})')
        ok(all(r['inside'] and not r['txtOut'] for r in rows), f'{T}: no question text sticks out of its rectangle')
        shr = [r for r in rows if r['fit'] < 1]
        ok((len(shr) > 0 or not mobile) and all(r['oneLine'] or r['fs'] <= 0.7 + 1e-3 for r in shr), f'{T}: every shrunk row is one line (or already at the 70% floor) [{len(shr)} shrunk]')
        ok(all(r['h'] <= 53 or (r['fs'] <= 0.7 + 1e-3) for r in rows), f'{T}: no row grew taller than the normal 52px unless at the 70% floor')
        ok(p.evaluate("()=>document.querySelector('.fact-row-hard')") is None, f'{T}: no hard flag when nothing is saved as hard')
        # --- ۹) پنجره‌ی چکیده
        p.click('.fact-results .fact-row >> nth=34'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(500)
        w = p.evaluate("""()=>{const o=document.querySelector('[data-sheet=full]'),sh=o.querySelector('.sheet'),m=o.querySelector('.fact-meta'),sec=m.querySelector('.fact-section').getBoundingClientRect(),lv=m.querySelector('.badge').getBoundingClientRect(),id=m.querySelector('.fact-id').getBoundingClientRect(),S=sh.getBoundingClientRect(),M=m.getBoundingClientRect();
          return {close:!!o.querySelector('[data-full-close]'), actions:!!o.querySelector('.sheet-actions'), btnText:[...o.querySelectorAll('button')].some(b=>b.textContent.trim()==='بستن'), secR:sec.right, lvL:lv.left, lvR:lv.right, idL:id.left, idR:id.right, mL:M.left, mR:M.right, sameRow:Math.abs((sec.top+sec.bottom)/2-(id.top+id.bottom)/2)<8 && Math.abs((sec.top+sec.bottom)/2-(lv.top+lv.bottom)/2)<8, secMid:(sec.left+sec.right)/2, mMid:(M.left+M.right)/2, scrollable:o.querySelector('.sheet-body').scrollHeight, bodyH:o.querySelector('.sheet-body').clientHeight, sheetBottom:S.bottom, vh:innerHeight}}""")
        ok(not w['close'] and not w['actions'] and not w['btnText'], f'{T}: «بستن» button removed from the fact window')
        ok(w['sameRow'], f'{T}: topic name, level badge and fact id share one row')
        ok(w['secR'] > w['lvR'] and w['lvL'] > w['idR'], f'{T}: order right→left = topic | level badge | fact id')
        ok(w['secMid'] > w['mMid'] and w['idL'] - w['mL'] < 3, f'{T}: topic at the right, fact id by the left edge ({w["idL"]-w["mL"]:.1f}px)')
        p.screenshot(path=SHOTS + f'/fact-window-{tag}.png')
        # علامت سخت از پنجره ← پرچم ردیف
        p.click('.sheet .fc-hard'); p.wait_for_timeout(250); p.click('.sheet .fc-hard'); p.wait_for_timeout(700)
        fl = p.evaluate("""()=>{const r=document.querySelectorAll('.fact-results .fact-row')[34],f=r.querySelector('.fact-row-hard'),id=r.querySelector('.fact-id').getBoundingClientRect();if(!f)return null;const F=f.getBoundingClientRect(),q=r.querySelector('.fact-row-q').getBoundingClientRect();
          return {gap:F.left-id.right, right:F.left>=id.right-.5, beforeText:F.right<=q.right+.5, svg:!!f.querySelector('svg'), color:getComputedStyle(f).color, h:r.getBoundingClientRect().height, qfs:parseFloat(getComputedStyle(r.querySelector('.fact-row-q')).fontSize), txtOut:r.querySelector('.fact-row-q').scrollWidth>r.querySelector('.fact-row-q').clientWidth+1}}""")
        ok(fl is not None, f'{T}: saving «hard» shows a flag on that row without rebuilding the list')
        if fl:
            ok(fl['right'] and near(fl['gap'], 4, 1.2), f'{T}: flag sits just right of the fact id (gap {fl["gap"]:.1f}px)')
            ok(fl['svg'] and not fl['txtOut'], f'{T}: flag is an icon and the row text still fits')
        p.keyboard.press('Escape'); p.wait_for_timeout(400)
        ok(p.query_selector('[data-sheet=full]') is None, f'{T}: Esc closes the fact window')
        p.click('.fact-results .fact-row >> nth=2'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(300)
        p.mouse.click(4, 4); p.wait_for_timeout(400)
        ok(p.query_selector('[data-sheet=full]') is None, f'{T}: clicking outside closes the fact window')
        # برداشتن علامت سخت ← پرچم محو می‌شود
        p.click('.fact-results .fact-row >> nth=34'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(300)
        p.click('.sheet .fc-hard'); p.wait_for_timeout(250); p.click('.sheet .fc-hard'); p.wait_for_timeout(600)
        ok(p.query_selector('.fact-results .fact-row-hard') is None, f'{T}: un-marking hard removes the flag')
        p.click('.sheet .fc-hard'); p.wait_for_timeout(600); p.keyboard.press('Escape'); p.wait_for_timeout(300)   # کشوی «سخت» بعد از ثبت باز می‌ماند؛ یک کلیک دوباره علامت می‌زند
        # پرچم بعد از بارگذاری دوباره‌ی لیست هم هست (ذخیره‌شده)
        p.reload(); p.wait_for_selector('.fact-results .fact-row'); p.wait_for_timeout(800)
        p.click('[data-pick="all"]'); p.wait_for_timeout(700)
        ok(p.query_selector('.fact-results .fact-row-hard') is not None, f'{T}: saved hard flag is shown after a reload')
        p.screenshot(path=SHOTS + f'/fact-list-hard-{tag}.png')
        # --- ۶) دایره‌های جلسه
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(700)
        marks = lambda: p.evaluate("()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>c.classList.contains('has-match'))")
        ok(not any(marks()), f'{T}: no yellow circle without a filter')
        vdd_pick(p, 'factStatus', 'hard')
        m = marks(); ok(m == [False, False, False, True], f'{T}: «hard» → only the session that holds the hard fact glows {m}')
        g = p.evaluate("""()=>{const c=document.querySelector('.session-circle.has-match'),a=getComputedStyle(c,'::after'),b=c.getBoundingClientRect();return {bc:a.borderTopColor,bw:parseFloat(a.borderTopWidth),sh:a.boxShadow,content:a.content,aria:c.getAttribute('aria-label'),cnt:c.dataset.match,inset:a.top, gap:(()=>{const cs=[...document.querySelectorAll('.session-circle')].map(x=>x.getBoundingClientRect());return cs[0].left-cs[1].right})(), ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(g['content'] in ('none', 'normal') and near(g['bw'], 0, .01) and '255, 204, 0' not in g['sh'], f'{T}: V6.5.4.1 — no outer neon ring/halo any more ({g["bc"]}, {g["bw"]}px)')
        yb = p.evaluate("()=>{const c=document.querySelector('.session-circle.has-match'),cs=[...c.querySelectorAll('circle')];return {n:cs.length,bar:!!c.querySelector('.ring-match'),strokes:cs.map(e=>getComputedStyle(e).stroke),widths:cs.map(e=>parseFloat(getComputedStyle(e).strokeWidth))}}"); ok(not yb['bar'] and yb['n'] == 2 and all(x == 'rgb(255, 214, 10)' for x in yb['strokes']) and all(near(w, 6, .01) for w in yb['widths']), f'{T}: V6.5.4.17 - no separate bar; the whole ring (track + arc) is solar yellow, thickness unchanged {yb}')
        ok('مطابق فیلتر' in g['aria'] and g['cnt'] == '1', f'{T}: aria-label reports matching facts: {g["aria"]}')
        ok(near(g['gap'], 14, .6) and g['ow'] <= 0, f'{T}: circles spaced 14px, no page overflow ({g["gap"]})')
        p.screenshot(path=SHOTS + f'/session-glow-hard-{tag}.png')
        vdd_pick(p, 'factStatus', 'new'); ok(all(marks()), f'{T}: «new» → every session holds new facts, all four glow')
        vdd_pick(p, 'factStatus', 'due'); ok(not any(marks()), f'{T}: «due» → nothing is due, no circle glows')
        vdd_pick(p, 'factStatus', 'all'); ok(not any(marks()), f'{T}: back to «all» → glow cleared')
        p.check('[data-act=hasTerms]'); p.wait_for_timeout(500)
        hm = p.evaluate("()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>+c.dataset.match)")
        ok(any(x > 0 for x in hm), f'{T}: «has related term» alone also lights the sessions that have such facts {hm}')
        p.uncheck('[data-act=hasTerms]'); p.wait_for_timeout(400)
        vdd_pick(p, 'factStatus', 'hard')
        # جلسه‌ی روشن واقعاً چکیده دارد، جلسه‌ی خاموش نه
        p.click('.session-circle >> nth=3'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is not None, f'{T}: opening the glowing session shows its hard fact')
        p.click('.session-circle >> nth=0'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is None and 'چکیده‌ای با این فیلتر نیست' in p.inner_text('.fact-body'), f'{T}: a dark session is really empty for this filter')
        p.evaluate("()=>document.documentElement.setAttribute('data-theme','light')"); p.wait_for_timeout(300)
        lc = p.evaluate("()=>[...document.querySelectorAll('.session-circle.has-match circle')].map(e=>getComputedStyle(e).stroke)")
        ok(lc and all(x == 'rgb(255, 214, 10)' for x in lc), f'{T}: V6.5.4.17 - light theme uses the same solar-yellow ring ({lc})')
        p.screenshot(path=SHOTS + f'/session-glow-light-{tag}.png')
        p.evaluate("()=>document.documentElement.setAttribute('data-motion','reduce')"); p.wait_for_timeout(200)
        ok(p.evaluate("()=>getComputedStyle(document.querySelector('.session-circle.has-match'),'::after').animationName") == 'none', f'{T}: reduced motion stops the pulse')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---------- V6.4.7.34: آیکون روابط، چیپ اصطلاح ← لیست، «سخت» زیر برچسب، مکث بلندگو ----------
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    for theme in ('dark', 'light'):
        with Session(mobile=mobile) as s:
            T = f'34 ({tag}/{theme})'; p = s.page; g = p.evaluate
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
            p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot'); p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
            p.click('.fact-row'); p.wait_for_selector('[data-sheet=full] .fact-rel')
            ok(g("()=>document.querySelectorAll('[data-sheet=full] .rel-label .rel-ico svg').length") >= 3, f'{T}: relation labels have SVG icons')
            ok(g("()=>!/🔄|🟰|⬇️|🔗|⚡/.test(document.querySelector('[data-sheet=full]').innerText)"), f'{T}: no emoji in relation labels')
            ok(g("()=>{const e=document.querySelector('[data-sheet=full] .rel-ico');return e.getBoundingClientRect().width>=28 && getComputedStyle(e).borderTopWidth!=='0px'}"), f'{T}: icon tile drawn')
            # V6.4.7.35: «استثنا» هم آیکون SVG دارد (چکیده‌های دارای استثنا)
            p.keyboard.press('Escape'); p.wait_for_timeout(150)
            for _i in range(12):
                p.query_selector_all('.fact-row')[_i].click(); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(100)
                if p.query_selector('[data-sheet=full] .rel-box-exception'): break
                p.keyboard.press('Escape'); p.wait_for_timeout(80)
            ok(g("()=>{const e=document.querySelector('[data-sheet=full] .rel-box-exception');return !!e && !!e.querySelector('.rel-ico svg') && !e.innerText.includes('⚡')}"), f'{T}: «استثنا» has SVG icon tile, no emoji')
            p.keyboard.press('Escape'); p.wait_for_timeout(150)
            p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400); p.click('.fact-row'); p.wait_for_selector('[data-sheet=full] .fact-rel')
            # چیپ ← لیست اصطلاحات + پنجره‌ی کارت همان اصطلاح
            en = p.inner_text('[data-sheet=full] .term-chip').strip()
            p.click('[data-sheet=full] .term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
            ok('#/facts/' in p.url, f'{T}: chip → page behind stays on facts ({p.url})')
            ok(p.inner_text('[data-sheet=term-full] .term-en').strip() == en, f'{T}: that term window opened ({en})')
            ok(g("()=>!!document.querySelector('[data-sheet=full]') && !document.querySelector('.term-row')"), f'{T}: fact window is still under the term window')
            # برچسب سخت: تکی ← زیر نوع
            p.click('[data-sheet=term-full] [data-fc-pill=hard]'); p.wait_for_timeout(250); p.click('[data-sheet=term-full] [data-fc-pill=hard]'); p.wait_for_timeout(500)
            geo = g("""()=>{const bs=document.querySelector('[data-sheet=term-full] .card-badges');const t=bs.querySelector('.badge:not(.card-hard-under)').getBoundingClientRect();const h=bs.querySelector('.card-hard-under').getBoundingClientRect();return {tl:t.left,tr:t.right,tb:t.bottom,hl:h.left,hr:h.right,ht:h.top}}""")
            ok(geo['ht'] < geo['tb'] and geo['hr'] <= geo['tl'] + 12, f'{T}: V6.5.4.14 hard badge shares the single badge row (left of the type badge) {geo}')
            # با مشکل‌دار: زیر مشکل‌دار
            rows = json.loads(g("()=>localStorage.getItem('dexieShim:VetLearningDB:states')"))
            for k, v in rows['rows']: v['isProblem'] = True
            g("(r)=>localStorage.setItem('dexieShim:VetLearningDB:states', r)", json.dumps(rows))
            p.keyboard.press('Escape'); p.wait_for_timeout(300)
            p.reload(); p.wait_for_selector('.fact-search', timeout=8000); p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
            p.click('.fact-row'); p.click('[data-sheet=full] .term-chip'); p.wait_for_selector('[data-sheet=term-full] .card-hard-under', timeout=6000); p.wait_for_timeout(400)
            geo = g("""()=>{const bs=document.querySelector('[data-sheet=term-full] .card-badges');const all=[...bs.querySelectorAll('.badge:not(.card-hard-under)')].map(e=>e.getBoundingClientRect());const pr=all[all.length-1];const h=bs.querySelector('.card-hard-under').getBoundingClientRect();return {n:all.length,pl:pr.left,pr:pr.right,pb:pr.bottom,hl:h.left,hr:h.right,ht:h.top,order:[...bs.children].map(c=>c.className)}}""")
            ok(geo['n'] >= 2 and geo['ht'] < geo['pb'] and geo['hr'] <= geo['pl'] + 12, f'{T}: V6.5.4.14 with «مشکل‌دار» the hard badge stays in the same row {geo}')
            ok(not g("()=>document.documentElement.scrollWidth>document.documentElement.clientWidth"), f'{T}: no horizontal overflow')
            ok(not s.errors, f'{T}: no console errors {s.errors}')

# ---------- V6.4.7.33: پنجره‌ی «چکیده‌های مرتبط» ----------
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    with Session(mobile=mobile) as s:
        p = s.page; T = f'p ({tag}) V6.4.7.33'
        p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
        p.click('.fact-row'); p.wait_for_selector('.term-chip'); chip_to_sheet(p); p.wait_for_selector('.sheet[role=dialog]'); p.wait_for_timeout(300)
        ok(p.evaluate("()=>getComputedStyle(document.querySelector('.sheet-sec'),'::before').content")=='none', f'{T}: no line above related abstracts')
        p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(120)
        gaps = p.evaluate("""()=>{const sep=document.querySelector('.sheet-crumbs .crumb-sep').getBoundingClientRect();const tr=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()};const c=[...document.querySelectorAll('.sheet-crumbs .crumb')];return [tr(c[0]).left-sep.right, sep.left-tr(c[1]).right]}""")
        ok(all(abs(g - 4) < .6 for g in gaps), f'{T}: V6.5.4.1 arrow box gap 2+2px (visible gap halved again via narrower arrow box) {gaps}')
        xs = []
        for i in range(34):
            xs.append(p.evaluate("""()=>{const e=document.querySelector('.sheet-full-btn .eyes');const b=e.querySelector('.eye-ball').getBoundingClientRect(),u=e.querySelector('.eye-iris').getBoundingClientRect();return [u.left+u.width/2-(b.left+b.width/2), getComputedStyle(e.querySelector('.eye-lid')).opacity]}"""))
            p.wait_for_timeout(100)
        dx = [x[0] for x in xs]
        li, ri = dx.index(min(dx)), dx.index(max(dx))
        ok(min(dx) < -1.2 and max(dx) > 1.2 and li < ri and abs(dx[-1]) < .3 and all(abs(d) < .3 for d in dx[-6:]), f'{T}: pupil goes left, then right, then centre and stays')
        ok(any(float(x[1]) > .9 for x in xs[ri:]), f'{T}: blink after the pupil returns to centre')
        ey = p.evaluate("""()=>{const bt=document.querySelector('[data-sheet-full]'),bb=bt.getBoundingClientRect(),es=[...bt.querySelectorAll('.eyes')].map(x=>x.querySelector('.eye-ball').getBoundingClientRect()),er=[...bt.querySelectorAll('.eyes')].map(x=>x.getBoundingClientRect()),r=document.createRange();r.selectNodeContents(bt.querySelector('.sheet-full-txt'));const t=r.getBoundingClientRect();return {tall:es.every(b=>b.height>b.width*1.4),w:es.map(b=>Math.round(b.width*10)/10),h:es.map(b=>Math.round(b.height*10)/10),g1:t.left-Math.max(...er.map(x=>x.right).filter(x=>x<=t.left+1)),g2:Math.min(...er.map(x=>x.left).filter(x=>x>=t.right-1))-t.right,cx:(bb.left+bb.right)/2,mid:(Math.min(...er.map(x=>x.left))+Math.max(...er.map(x=>x.right)))/2}}""")
        ok(ey['tall'], f'{T}: V6.5.4.4 (9) eyes are vertical ovals like 👀 (w×h {ey["w"]} × {ey["h"]})')
        ok(ey['g1'] <= 9 and ey['g2'] <= 9, f'{T}: V6.5.4.4 (9) eye-to-text gap small (≈6px) {ey["g1"]:.1f} / {ey["g2"]:.1f}')
        ok(abs(ey['cx'] - ey['mid']) < 1.5, f'{T}: V6.5.4.4 (9) eyes + text group centred in the button {ey["cx"]:.1f} vs {ey["mid"]:.1f}')
        # V6.5.4.4 (۸): چیپ اصطلاحِ پایین پنجره‌ی چکیده ← همان پنجره‌ی کارت اصطلاح در «لیست» (نه پنجره‌ی مسیر)
        ok(p.evaluate("()=>{const d=[...document.querySelectorAll('.sheet .term-chip[disabled]')],c=[...document.querySelectorAll('.sheet .term-chip.is-current')];return d.length===1&&c.length===1&&d[0]===c[0]}"), f'{T}: V6.5.4.18 (5) the only inert chip in the abstract window is the origin-term chip (is-current + disabled)')
        chip = p.query_selector('.sheet .term-chip:not(.is-current)'); tid = chip.get_attribute('data-term'); chip.click()
        # V6.5.4.15 (بند ۱۱): چیپ اول کارت اصطلاح را داخل پنجره باز می‌کند؛ «مشاهده کامل اصطلاح» ← لیست + پنجره‌ی کارت (مسیر قبلی)
        p.wait_for_selector('.sheet-overlay[data-kind="termcard"] [data-sheet-full]', timeout=6000); p.wait_for_timeout(300)
        p.click('.sheet-overlay[data-kind="termcard"] [data-sheet-full]'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
        ok(p.query_selector('.sheet-overlay[data-sheet="1"]') is None, f'{T}: V6.5.4.4 (8) path window closed after the chip click')
        via_chip = p.evaluate("()=>document.querySelector('[data-sheet=term-full]').innerText")
        ok(p.query_selector('[data-term-list]') is not None or p.query_selector('.term-row') is not None, f'{T}: V6.5.4.4 (8) terms page in list mode behind the card window')
        p.keyboard.press('Escape'); p.wait_for_timeout(400)
        p.click(f'.term-row[data-term-open="{tid}"]'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
        via_row = p.evaluate("()=>document.querySelector('[data-sheet=term-full]').innerText")
        ok(via_chip == via_row and len(via_row) > 3, f'{T}: V6.5.4.4 (8) chip opens exactly the same window as clicking the term in the list ({via_chip[:30]!r})')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        p.keyboard.press('Escape'); p.keyboard.press('Escape'); p.keyboard.press('Escape'); p.wait_for_timeout(300)
        # «مشاهده کامل چکیده» برای یک چکیده‌ی چالشی
        p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot'); p.fill('.fact-search', 'Phy-A041'); p.wait_for_timeout(400)
        p.click('.fact-row[data-id="Phy-A041"]'); p.wait_for_selector('.sheet-overlay[data-sheet=full] .term-chip'); chip_to_sheet(p, '.sheet-overlay[data-sheet=full] .term-chip'); p.wait_for_selector('.sheet[role=dialog]'); p.wait_for_timeout(300)
        p.query_selector('.sheet .fact-row[data-id="Phy-A041"]').click(); p.wait_for_timeout(300)
        p.click('[data-sheet-full]'); p.wait_for_timeout(1200)
        st = p.evaluate("""()=>({h:location.hash,full:document.querySelector('.sheet-overlay[data-sheet=full] .fact-id')?.textContent,lv:document.querySelector('.fact-level .primary')?.innerText,tab:document.querySelector('.fact-mode .primary')?.innerText,old:!!document.querySelector('[data-act=back]')})""")
        ok(st['h'].endswith('/s1/challenge/list') and st['full'] == 'Phy-A041' and st['lv'] == 'چالشی' and st['tab'] == 'لیست' and not st['old'], f'{T}: full-abstract → challenge tab, list, abstract popup opens {st}')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# ---------- V6.4.7.34: بندهای ۱۱ تا ۱۳ ----------
for mobile in (True, False):
    with Session(mobile=mobile) as s:
        p = s.page; T = ('mobile' if mobile else 'desktop') + ' V6.4.7.34'
        # بند ۱۱ و ۱۲: مستطیل معنی + برچسب مشکل‌دار سمت چپِ برچسب نوع
        p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('.flashcard'); p.wait_for_timeout(600)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
        m = p.evaluate("""()=>{const e=document.querySelector('.flashcard-back .fc-meaning'),c=getComputedStyle(e),u=getComputedStyle(document.querySelector('.flashcard-back .flashcard-usage'));
          return {bg:c.backgroundImage!=='none'||c.backgroundColor!=='rgba(0, 0, 0, 0)',border:parseFloat(c.borderTopWidth),radius:parseFloat(c.borderTopLeftRadius),pad:parseFloat(c.paddingTop),ur:parseFloat(u.borderTopLeftRadius),label:!!e.querySelector('.fc-meaning-def-label')}}""")
        ok(m['bg'] and m['border'] >= 1 and m['radius'] >= 8 and m['pad'] >= 4 and m['label'], f'{T}: meaning block is a bordered, filled rectangle (V6.5.4.8 item 1: top gap 6px x --mk 0.7 = 4.2 → pad >= 4) {m}')
        ok(p.evaluate("()=>document.querySelectorAll('.flashcard-back .fc-labels .badge.problem').length")==0, f'{T}: no problem label for a normal term')
        p.keyboard.press('3'); p.wait_for_timeout(500)
        import json as _j
        d = _j.loads(p.evaluate("()=>localStorage.getItem('dexieShim:VetLearningDB:states')"))
        for k, v in d['rows']: v['isProblem'] = True
        p.evaluate("(r)=>localStorage.setItem('dexieShim:VetLearningDB:states', r)", _j.dumps(d))
        p.reload(); p.wait_for_selector('.flashcard'); p.wait_for_timeout(700)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
        b = p.evaluate("""()=>{const l=[...document.querySelectorAll('.flashcard-back .fc-labels .badge')].map(x=>({c:x.className,l:x.getBoundingClientRect().left,r:x.getBoundingClientRect().right,t:x.getBoundingClientRect().top}));return l}""")
        ok(len(b) == 2 and 'problem' in b[1]['c'] and b[0]['r'] <= b[1]['l'] + 0.5 and abs(b[0]['t'] - b[1]['t']) < 4, f'{T}: V6.5.4.4 (10) «مشکل‌دار» sits RIGHT of the type label (قابل حدس / نیمه‌قابل حدس / حفظی) on the same row {b}')
        ok(not s.errors, f'{T}: no page errors (11/12) {s.errors}')

    with Session(mobile=mobile) as s:
        p = s.page
        p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
        p.fill('.fact-search', 'پمپ'); p.wait_for_timeout(500)
        rows = p.evaluate("""()=>[...document.querySelectorAll('.fact-results .fact-row')].map(r=>({q:r.querySelector('.fq-hit')?r.querySelector('.fq-hit').textContent:null,sub:!!r.querySelector('.fact-row-sub'),hit:r.querySelectorAll('.fact-row-sub .fs-hit').length,cls:r.classList.contains('has-sub')}))""")
        ok(any(r['q'] for r in rows), f'{T}: letters typed are underlined inside the fact question')
        ok(any(r['sub'] and r['hit'] and r['cls'] for r in rows), f'{T}: a row whose match is outside the question gets a 2nd line with colored letters')
        ok(all(not (r['q'] and r['sub']) for r in rows), f'{T}: no 2nd line when the question itself contains the query')
        ok(p.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1 && [...document.querySelectorAll('.fact-rows li')].every(l=>l.getBoundingClientRect().left>=0&&l.getBoundingClientRect().right<=innerWidth)"), f'{T}: 2nd line never widens the list beyond the screen')
        cs = p.evaluate("""()=>{const u=document.querySelector('.fq-hit'),h=document.querySelector('.fs-hit');return {ul:getComputedStyle(u).textDecorationLine,bg:getComputedStyle(h).backgroundColor}}""")
        ok('underline' in cs['ul'] and cs['bg'] != 'rgba(0, 0, 0, 0)', f'{T}: underline + colored background styles {cs}')
        p.fill('.fact-search', ''); p.wait_for_timeout(400)
        ok(p.evaluate("()=>document.querySelectorAll('.fq-hit,.fs-hit,.fact-row-sub').length")==0, f'{T}: highlights vanish when search is cleared')
        # باز کردن ردیف: V6.5.4.5 — از ۰٫۵ ثانیه خط کشیده می‌شود، بعد رنگی؛ ۴ ثانیه بعد قطع (جزئیات زمان‌بندی: tests/e2e/v6545.py)
        p.fill('.fact-search', 'پمپ'); p.wait_for_timeout(400)
        p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]')
        ev = "()=>{const m=[...document.querySelectorAll('.sheet-overlay[data-sheet=full] .q-hit')];return {n:m.length,on:m.filter(e=>e.classList.contains('on')).length}}"
        p.wait_for_timeout(120); a = p.evaluate(ev)
        ok(a['n'] > 0 and a['on'] == 0, f'{T}: not colored in the first 0.5s {a}')
        p.wait_for_timeout(1500); b2 = p.evaluate(ev)
        ok(b2['on'] > 0, f'{T}: colored after 0.5s + pen line {b2}')
        p.wait_for_timeout(4300); c2 = p.evaluate(ev)
        ok(c2['on'] == 0, f'{T}: coloring ends after 4s {c2}')
        # بخش پایین‌صفحه: از لحظه‌ی دیده‌شدن شروع می‌شود، نه از قبل
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        p.evaluate("()=>{window.__h=null}")
        p.fill('.fact-search', 'پمپ'); p.wait_for_timeout(400)
        p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]')
        p.evaluate("""()=>{const sc=document.querySelector('.sheet-overlay[data-sheet=full] .sheet-body')||document.querySelector('.sheet-overlay[data-sheet=full] .sheet');const m=[...document.querySelectorAll('.sheet-overlay[data-sheet=full] .q-hit')];const p=document.createElement('div');p.style.height='1600px';m[m.length-1].closest('section,.card-section,p,li,div').before(p);window.__last=m[m.length-1];}""")
        p.wait_for_timeout(800)
        off = p.evaluate("()=>{const r=window.__last.getBoundingClientRect();return {vis:r.top<innerHeight&&r.bottom>0,on:window.__last.classList.contains('on')}}")
        ok(not off['vis'], f'{T}: test setup pushed the last hit below the fold {off}')
        if not off['vis']:
            ok(not off['on'], f'{T}: off-screen hit is not pre-colored {off}')
            p.evaluate("()=>window.__last.scrollIntoView({block:'center'})"); p.wait_for_timeout(1500)
            ok(p.evaluate("()=>window.__last.classList.contains('on')"), f'{T}: hit colors once scrolled into view')
            p.wait_for_timeout(4200)
            ok(not p.evaluate("()=>window.__last.classList.contains('on')"), f'{T}: its own 4s ends')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ok(p.evaluate("()=>document.querySelectorAll('.q-hit.on').length")==0, f'{T}: closing the window leaves no colored hits')
        ok(not s.errors, f'{T}: no page errors (13) {s.errors}')

# ---- V6.5.4: آخرین کارت (جریان کامل)، دونات، کادر پروفایل ----
for mobile in (True, False):
    tag = 'mobile' if mobile else 'desktop'
    with Session(mobile=mobile) as s:
        p = s.page; T = f'q ({tag}) V6.5.4'
        # (۱) آخرین کارتِ یک جلسه‌ی تازه: چرخاندن ← کارت می‌ماند، مستطیل بالاست؛ «شروع مرور» مستطیل را برمی‌دارد؛ بدون پرش دوباره
        p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('.flashcard', timeout=8000); p.wait_for_timeout(500)
        for i in range(9):   # ۹ کارت اول: چرخاندن + بعدی
            p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(250)
            p.click('[data-flashcard-next]'); p.wait_for_timeout(350)
        ok(p.query_selector('.session-complete-card') is None and p.query_selector('.flashcard') is not None, f'{T}: reached the last card, no rectangle yet')
        word = p.inner_text('.flashcard-front .term-en').strip()
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(900)
        st = p.evaluate("""()=>{const c=document.querySelector('.session-complete-card'),f=document.querySelector('.flashcard');
          return {cta:!!c, text:c?c.querySelector('h3').innerText.trim():'', card:!!f, flipped:!!f&&f.dataset.flipped==='true', term:f?f.querySelector('.flashcard-front .term-en').textContent.trim():'',
                  above:!!c&&!!f&&c.getBoundingClientRect().bottom<=f.getBoundingClientRect().top+1, fa:f?f.querySelector('.flashcard-back .term-fa').textContent.trim():''}}""")
        # V6.5.4.9 (۴): مستطیل «آماده آزمون» حذف شد — آخرین کارت می‌ماند و چیزی بالایش نمی‌آید
        ok(not st['cta'] and 'آماده آزمون' not in p.inner_text('main'), f'{T}: NO «آماده آزمون» rectangle after flipping the last card')
        ok(st['card'] and st['flipped'] and st['term'] == word and len(st['fa']) > 0, f'{T}: SAME card stays flipped on its answer ({st["term"]} → {st["fa"]})')
        p.wait_for_timeout(1200)
        ok(p.query_selector('.session-complete-card') is None and p.evaluate("()=>document.querySelector('.flashcard').dataset.flipped==='true'"), f'{T}: nothing jumps afterwards — still flipped, still no rectangle')
        p.screenshot(path=SHOTS + f'/q_last_card_{tag}.png')
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(500)
        ok(p.query_selector('.flashcard') is not None and p.query_selector('.session-complete-card') is None, f'{T}: flipping back keeps the card')
        p.click('.flashcard', position={'x': 24, 'y': 24}); p.wait_for_timeout(500)
        # «بعدی» روی آخرین کارت ← صفحه‌ی پایان؛ «شروع مرور» ← فلش‌کارت‌ها بدون مستطیل
        p.click('[data-flashcard-next]'); p.wait_for_timeout(600)
        ok(p.query_selector('.flashcard') is None and p.query_selector('.session-complete-card') is not None, f'{T}: «بعدی» on the last card → end screen')
        p.click('[data-restart-study]'); p.wait_for_timeout(700)
        ok(p.query_selector('.flashcard') is not None and p.query_selector('.session-complete-card') is None, f'{T}: «شروع مرور» → cards, no rectangle')
        p.goto(s.base + '/index.html#/study/physio1/1'); p.wait_for_selector('.flashcard', timeout=8000); p.wait_for_timeout(500)
        ok(p.query_selector('.session-complete-card') is None, f'{T}: another session has no stray rectangle')
        ok(not s.errors, f'{T}: no page errors (1) {s.errors}')

        # (۲) دونات‌های کارت درس‌ها
        p.goto(s.base + '/index.html#/all-courses'); p.wait_for_selector('.course-card.v64', timeout=8000); p.wait_for_timeout(800)
        r = p.evaluate("""async()=>{const m=await import('/core/liquid.js'); const h=document.createElement('div'); h.innerHTML=m.donut({parts:[{p:.3},{p:.4,neon:true}]})+m.donut({p:.4,neon:true})+m.donut({p:.15,neon:true}); document.body.appendChild(h);
          const out=[...h.querySelectorAll('svg')].map(svg=>{const bar=svg.querySelector('.donut-bar'),arcs=[...svg.querySelectorAll('.donut-arc')];return {bar:+bar.getAttribute('stroke-width'),ring:+arcs[arcs.length-1].getAttribute('stroke-width')}}); h.remove(); return out}""")
        for i, d in enumerate(r): ok(near(d['bar'], d['ring'] * 0.2, .01), f'{T}: donut {i}: white bar = 20% of ring ({d["bar"]}/{d["ring"]})')
        ok(not s.errors, f'{T}: no page errors (2) {s.errors}')

        # (۳) کادر پروفایل
        p.goto(s.base + '/index.html#/'); p.wait_for_selector('.hero-profile', timeout=8000); p.wait_for_timeout(800)
        g = lambda js: p.evaluate(js)
        cs = g("""()=>{const b=document.querySelector('.hero-profile'),c=getComputedStyle(b),r=b.getBoundingClientRect(),a=document.querySelector('.hero-avatar').getBoundingClientRect(),h=document.querySelector('.home-hero').getBoundingClientRect();
          return {bw:c.borderTopWidth,bwR:c.borderRightWidth,bwL:c.borderLeftWidth,bwB:c.borderBottomWidth,bc:c.borderTopColor,bg:c.backgroundColor,w:r.width,h:r.height,gap:r.right-a.right,an:c.animationName,dur:c.animationDuration,
                  it:c.animationIterationCount,sh:c.boxShadow,topGap:r.top-h.top,rightGap:h.right-r.right}}""")
        # V6.5.4.9 (۶): نوار زرد حذف شد؛ نوار آبیِ ۴٫۸px (سایه‌ی درونی)، رنگ آبی می‌چرخد، هاله‌ی زرد هم‌زمان می‌آید و می‌رود
        ok(cs['bw'] == cs['bwR'] == cs['bwL'] == cs['bwB'] == '0px', f'{T}: no border any more — the blue bar is an inset band {cs["bw"]}')
        ok(cs['bg'] == 'rgba(14, 12, 40, 0.55)', f'{T}: rectangle background unchanged {cs["bg"]}')
        ok(near(cs['gap'], 8.7 * 1.15 + 38 * 1.15 * .025, 1.0), f'{T}: V6.5.4.17 - avatar gap scaled ×1.15 (gap {cs["gap"]:.1f}px)')
        ok(cs['an'] == 'heroBlueBlink' and cs['it'] == 'infinite' and cs['dur'] == '5.2s', f'{T}: slow blue/glow animation running {cs["an"]} {cs["dur"]}')
        samples = []
        for _ in range(7):
            samples.append(g("()=>getComputedStyle(document.querySelector('.hero-profile')).boxShadow")); p.wait_for_timeout(450)
        ok(len(set(samples)) >= 4, f'{T}: colour/glow really changes: {len(set(samples))} distinct frames in ~3s')
        alphas = []
        for sh in samples:
            m = re.match(r'rgb\((\d+), (\d+), (\d+)\) 0px 0px 0px ([\d.]+)px inset, rgba\(255, (\d+), (\d+), ([\d.]+)\)', sh)
            ok(m is not None and 1.92 - .01 <= float(m.group(4)) <= 4.8 + .01 and int(m.group(3)) >= 190 and int(m.group(3)) > int(m.group(1)), f'{T}: V6.5.4.17 - blue inset band 1.92…4.8px + yellow glow {sh[:70]}')
            if m: alphas.append(float(m.group(7)))
        ok(alphas and max(alphas) - min(alphas) > .2, f'{T}: yellow glow comes and goes ({min(alphas):.2f}…{max(alphas):.2f})')
        ok('0px 0px 0px' not in re.sub(r'^rgb\([^)]*\) 0px 0px 0px [\d.]+px inset', '', samples[0]), f'{T}: no yellow ring (only blurred glows)')
        ok(cs['topGap'] >= 12 and cs['rightGap'] >= 12, f'{T}: glow stays inside the hero {cs["topGap"]:.0f}/{cs["rightGap"]:.0f}px')
        clip = g("()=>{const r=document.querySelector('.hero-profile').getBoundingClientRect();return {x:Math.max(0,r.left-30),y:Math.max(0,r.top-30),width:r.width+60,height:r.height+60}}")
        p.screenshot(path=SHOTS + f'/q_profile_{tag}.png', clip=clip)
        # حرکت کاهش‌یافته: بدون انیمیشن، خط زرد ثابت
        p.emulate_media(reduced_motion='reduce'); p.wait_for_timeout(300)
        rm = g("()=>{const c=getComputedStyle(document.querySelector('.hero-profile'));return {an:c.animationName,sh:c.boxShadow}}")
        ok(rm['an'] == 'none' and '0px 0px 0px 1.92px inset' in rm['sh'], f'{T}: V6.5.4.17 - reduced motion → static 1.92px blue band + glow, no animation {rm}')
        # کلیک روی پروفایل هنوز کار می‌کند
        p.emulate_media(reduced_motion='no-preference')
        p.click('.hero-profile'); p.wait_for_timeout(600)
        ok('profile' in p.url, f'{T}: profile button still navigates ({p.url})')
        ok(not s.errors, f'{T}: no page errors (3) {s.errors}')

# ---- V6.5.4.1: هدف‌گذاری، دایره‌های جلسه، مسیر پنجره، «چکیده» به‌جای «فکت» ----
def vdd_pick2(p, vdd, value):
    p.click(f'[data-vdd={vdd}] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd={vdd}] [data-value={value}]'); p.wait_for_timeout(600)
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    with Session(mobile=mobile) as s:
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700); T = f'r ({tag}) V6.5.4.1'
        vdd_pick2(p, 'gfKind', 'terms'); vdd_pick2(p, 'gfMode', 'sessions'); vdd_pick2(p, 'gfPeriod', 'weekly'); p.wait_for_timeout(700)
        g = p.evaluate("""()=>{const px=(e,k)=>parseFloat(getComputedStyle(e)[k]);
          const btns=[...document.querySelectorAll('.gf .vdd-btn')], nb=document.querySelector('.gf-numbox'), inp=document.querySelector('.gf-input'), u=document.querySelector('[data-gf-unit]'), lab=document.querySelector('.gf .vdd-label');
          const ur=u.getBoundingClientRect(), ir=document.querySelector('.gf-grow').getBoundingClientRect();
          return {pads:btns.map(b=>[px(b,'paddingTop'),px(b,'paddingRight')]), npad:[px(nb,'paddingTop'),px(nb,'paddingRight')], lab:px(lab,'fontSize'), inp:px(inp,'fontSize'), unit:px(u,'fontSize'), dir:getComputedStyle(nb).flexDirection,
            sameRow:Math.abs((ur.top+ur.bottom)/2-(ir.top+ir.bottom)/2)<6, ph:inp.placeholder, aria:inp.getAttribute('aria-label')}}""")
        ok(all(abs(a-1.2)<.05 and abs(b-4)<.05 for a, b in g['pads']) and abs(g['npad'][0]-1.2)<.05 and abs(g['npad'][1]-4)<.05, f'{T}: goals rectangles vertical padding halved (V6.5.4.12: 1.2×4) {g["pads"]} {g["npad"]}')
        ok(abs(g['lab']-18.975)<.05 if not mobile else 17 <= g['lab'] <= 18.98, f'{T}: dropdown text +15% (V6.5.4.12: 18.975px; narrow phones shrink only to stay on one line) {g["lab"]}')
        ok(abs(g['inp']-28.8)<.05 and abs(g['unit']-12.94)<.05, f'{T}: number box text (V6.5.4.12: typed 28.8; V6.5.4.18: unit 25% smaller → 12.94) {g["inp"]} {g["unit"]}')
        ok(g['sameRow'] and g['ph'] == 'تعداد' and g['aria'] == 'تعداد هدف', f'{T}: «تعداد» + unit on the same line (V6.5.4.12: unit absolute at the left edge) {g}')
        p.fill('[data-gf-input]', '12'); p.wait_for_timeout(250)
        # حداکثر طول عدد ۴ رقم است (maxlength)؛ کادر باید با متن پهن شود و هر ۴ رقم کامل دیده شوند
        p.fill('[data-gf-input]', '8888'); p.wait_for_timeout(250)
        box = p.evaluate("""()=>{const i=document.querySelector('.gf-input'), c=getComputedStyle(i), x=document.createElement('canvas').getContext('2d');
          x.font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const r=document.querySelector('.gf-grow').getBoundingClientRect(), n=document.querySelector('.gf-numbox').getBoundingClientRect();
          return {len:i.value.length, text:x.measureText(i.value).width, input:i.clientWidth, scroll:i.scrollWidth, inside:r.left>=n.left && r.right<=n.right}}""")
        unit = p.inner_text('[data-gf-unit]').strip()
        ok(unit != '' and box['len'] == 4 and box['text'] <= box['input'] + 1 and box['scroll'] <= box['input'] + 1 and box['inside'], f'{T}: input box roomy (all 4 digits fully visible) unit={unit!r} {box}')
        p.fill('[data-gf-input]', '12'); p.wait_for_timeout(250)
        p.click('[data-gf-save]'); p.wait_for_timeout(2500)
        ok(p.query_selector('[data-gf-save].done') is not None, f'{T}: «هدف ذخیره شد» still shown at 2.5s')
        p.wait_for_timeout(1100)
        ok(p.query_selector('[data-gf-save].done') is None, f'{T}: back to «ذخیره هدف» after 3s (V6.5.4.12)')
        ok(s.errors == [], f'{T}: goals no console errors {s.errors}')
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    for theme in ('dark', 'light'):
        with Session(mobile=mobile) as s:
            p = s.open('#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(600)
            T = f'r ({tag}/{theme}) V6.5.4.1'
            vdd_pick2(p, 'factStatus', 'new'); p.evaluate(f"()=>document.documentElement.setAttribute('data-theme','{theme}')"); p.wait_for_timeout(300)
            c = p.evaluate("""()=>{const e=document.querySelector('.session-circle.has-match');const a=getComputedStyle(e,'::after');const cs=getComputedStyle(e);
              const track=e.querySelector('.ring-bg, .ring-track, circle');
              return {n:document.querySelectorAll('.session-circle.has-match').length, content:a.content, shadow:cs.boxShadow, anim:cs.animationName, track:track?getComputedStyle(track).stroke:null}}""")
            ok(c['n'] >= 1 and c['content'] in ('none', 'normal') and '255, 2' not in c['shadow'] and c['anim'] == 'none', f'{T}: no neon glow / outer ring {c}')
            ok(c['track'] == 'rgb(255, 214, 10)', f'{T}: V6.5.4.17 - the whole ring is solar yellow for matching sessions {c["track"]}')
for mobile, tag in ((True, 'mobile'), (False, 'desktop')):
    with Session(mobile=mobile) as s:
        p = s.page; T = f'r ({tag}) V6.5.4.1'
        p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
        p.click('.fact-row'); p.wait_for_selector('.term-chip'); chip_to_sheet(p); p.wait_for_selector('.sheet[role=dialog]'); p.wait_for_timeout(300)
        p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(200)
        r = p.evaluate("""()=>{const n=document.querySelector('.sheet-crumbs'),sp=n.querySelector('.crumb-sep'),cs=getComputedStyle(n);
          const tops=[...n.querySelectorAll('.crumb')].map(c=>{const r=document.createRange();r.selectNodeContents(c);return Math.round(r.getBoundingClientRect().top)});
          return {sepW:sp.getBoundingClientRect().width, col:cs.columnGap, row:cs.rowGap, tops, txt:n.innerText}}""")
        ok(r['sepW'] < 30 and r['col'] == '2px', f'{T}: arrow gap halved (sep box not 10vw wide) {r["sepW"]} {r["col"]}')
        ok('فکت' not in r['txt'] and 'چکیده' in r['txt'], f'{T}: crumb says «چکیده» not «فکت» {r["txt"]!r}')
        if len(set(r['tops'])) > 1: ok(max(r['tops']) - min(r['tops']) <= 26, f'{T}: two-line pitch ≈ 25px (was 36) {r["tops"]}')
        ok(s.errors == [], f'{T}: crumbs no console errors {s.errors}')
with Session(mobile=True) as s:
    p = s.open('#/'); p.wait_for_timeout(1200)
    for route in ('#/', '#/courses', '#/facts/physio1', '#/stats', '#/goals', '#/facts/physio1/list'):
        p.evaluate(f"()=>{{location.hash='{route}'}}"); p.wait_for_timeout(900)
        txt = p.evaluate("()=>document.body.innerText")
        ok(not __import__('re').search(r'(?<![\u0600-\u06FF])فکت', txt), f'r V6.5.4.1: no visible «فکت» on {route}')

# Firefox/WebKit (اگر نصب باشد) — فقط رفتار تایپ
for bn in ('firefox', 'webkit'):
    try:
        with Session(browser=bn, mobile=(bn == 'webkit')) as s:
            p = s.page; T = f'o ({bn}) V6.4.7.26'
            p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot .fact-search', timeout=8000)
            p.evaluate("()=>{window.__inp=document.querySelector('.fact-search')}")
            p.click('.fact-search'); p.keyboard.type('پمپ سدیم', delay=10); p.wait_for_timeout(500)
            ok(p.input_value('.fact-search') == 'پمپ سدیم' and p.evaluate("()=>document.querySelector('.fact-search')===window.__inp"), f'{T}: typing intact, input not re-created')
    except Exception as e:
        print('skip', bn, str(e).splitlines()[0][:80])

print(f'\n{len(_fails)} failure(s)'); sys.exit(1 if _fails else 0)
