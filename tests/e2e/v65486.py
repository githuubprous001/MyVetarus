"""تسک ۱۲ — صفحه‌ی نتیجه‌ی آزمون با سه تب (موبایل، شب و روز)."""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
SEED = "localStorage.setItem('dexieShim:VetLearningDB:sessionProgress',JSON.stringify({rows:[['physio1::0',{key:'physio1::0',subId:'physio1',sessionNum:0,viewed:true,gate1:false,gate2:false,gate3:false}]],seq:0}))"
def start(s, gate):
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(900)
    p.evaluate(f"location.hash='#/quiz/{gate}'"); p.wait_for_timeout(800)
    for dd in ('qzCourse', 'qzTopic', 'qzSession'):
        p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.click(f'[data-vdd="{dd}"] .vdd-opt >> nth=0'); p.wait_for_timeout(450)
    p.click('#startQuiz'); p.wait_for_selector('#quizNext'); p.wait_for_timeout(400)
    return p
def rows(p, t): return p.evaluate("t=>(JSON.parse(localStorage.getItem('dexieShim:VetLearningDB:'+t)||'null')||{rows:[]}).rows.map(r=>r[1])", t)
def go(p, sel): p.click(sel); p.wait_for_timeout(450)
for theme in ('dark', 'light'):
    with Session(mobile=True) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = start(s, 'gate1')
        p.on('dialog', lambda d: d.accept()); go(p, '#endQuiz')
        p.wait_for_selector('.qr')
        tabs = p.locator('[data-qr-tab]').all_inner_texts()
        ok(tabs == ['خلاصه', 'پاسخ‌نامه', 'پیشرفت'], f'{theme}: tabs {tabs}')
        ok(p.is_visible('#qrPane-summary') and not p.is_visible('#qrPane-answers'), f'{theme}: summary first')
        w = p.evaluate("()=>{const d=document.querySelector('.qr-donut').getBoundingClientRect(),h=document.querySelector('.qr-hero').getBoundingClientRect();return [d.width/h.width, d.left-h.left]}")
        ok(0.52 < w[0] < 0.62 and abs(w[1]) < 2, f'{theme}: donut 60% at left {w}')
        ok(p.locator('#qrPane-summary .qr-row').count() == 5, f'{theme}: five rows')
        ok(p.locator('.qr-arc').count() == 0, f'{theme}: no arc for zero score')
        go(p, '[data-qr-tab=answers]'); ok(p.is_visible('#qrPane-answers') and not p.is_visible('#qrPane-summary'), f'{theme}: answers tab')
        go(p, '[data-qr-tab=progress]'); ok(p.is_visible('#qrPane-progress'), f'{theme}: progress tab')
        ok(p.evaluate("()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth"), f'{theme}: no overflow')
        ok(not s.errors, f'{theme}: no console errors {s.errors[:2]}')
# پاسخ‌نامه: یک درست و یک غلط، پنجره‌ی اصطلاح، فیلتر و «دوباره از غلط‌ها»
for theme in ('dark', 'light'):
    with Session(mobile=True) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = start(s, 'gate1')
        qs = rows(p, 'sessions')[-1]['questions']
        p.click(f'.quiz-option[data-answer="{qs[0]}"]'); p.wait_for_timeout(450); go(p, '#quizNext')
        other = [o for o in p.eval_on_selector_all('.quiz-option', 'els => els.map(e => e.dataset.answer)') if o != qs[1]][0]
        p.click(f'.quiz-option[data-answer="{other}"]'); p.wait_for_timeout(450)
        p.on('dialog', lambda d: d.accept()); go(p, '#endQuiz'); p.wait_for_selector('.qr'); go(p, '[data-qr-tab=answers]')
        ok(p.locator('.qr-ans.good').count() == 1 and p.locator('.qr-ans.bad').count() == 1, f'{theme}: one correct and one wrong card')
        ok(qs[0] in p.inner_text('.qr-ans.good'), f'{theme}: correct card shows the english term')
        bad = p.inner_text('.qr-ans.bad')
        ok(all(x in bad for x in ('صورت سؤال', 'پاسخ تو', 'پاسخ درست', other, qs[1])), f'{theme}: wrong card has three lines')
        num, en = p.locator('.qr-ans.good .qr-num').bounding_box(), p.locator('.qr-ans.good .qr-en').bounding_box()
        card = p.locator('.qr-ans.good').bounding_box()
        ok(en['x'] - card['x'] < 24 and en['x'] < num['x'], f'{theme}: english at the left edge, number right')
        url = p.url
        go(p, '.qr-ans.bad')
        ok(p.is_visible('.sheet-overlay[data-sheet="term-full"]') and p.url == url, f'{theme}: term window opens on the same page')
        p.keyboard.press('Escape'); p.wait_for_timeout(450)
        ok(not p.query_selector('.sheet-overlay') and p.is_visible('#qrPane-answers'), f'{theme}: still on answers tab')
        go(p, '[data-qr-filter=wrong]')
        ok(not p.is_visible('.qr-ans.good') and p.is_visible('.qr-ans.bad'), f'{theme}: wrong-only filter')
        ok(p.evaluate("()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth"), f'{theme}: answers no overflow')
        go(p, '[data-qr-retry]'); p.wait_for_selector('#quizNext')
        last = rows(p, 'sessions')[-1]
        ok(last['questions'] == [qs[1]] and last['filterMode'] == 'wrong', f'{theme}: retry asks only the wrong term {last["questions"]}')
        ok(not s.errors, f'{theme}: no console errors {s.errors[:2]}')
# دور قدیمی (بدون فیلد completed) وارد مقایسه نمی‌شود؛ نتیجه بدون اینترنت هم ساخته می‌شود
OLD = "localStorage.setItem('dexieShim:VetLearningDB:sessions',JSON.stringify({rows:[[1,{id:1,subId:'physio1',mode:'gate1',sessionNum:0,round:1,startTime:1,endTime:1000,scorePct:90}]],seq:1}))"
with Session(mobile=True) as s:
    s.ctx.add_init_script(SEED); s.ctx.add_init_script(OLD)
    p = start(s, 'gate1')
    n = rows(p, 'sessions')[-1]['totalQuestions']
    s.ctx.set_offline(True)
    for i in range(1, n): go(p, '#quizNext')
    p.on('dialog', lambda d: d.accept()); go(p, '#quizNext'); p.wait_for_selector('.qr')
    ok('اولین دور' in p.inner_text('.qr-side'), 'old round without completed is not compared')
    go(p, '[data-qr-tab=progress]'); ok(p.locator('.qr-chart circle').count() == 1, 'offline: chart has only the new round')
    ok(not s.errors, f'offline: no console errors {s.errors[:2]}')
# نمودار: نقطه‌ی اول و آخر سر و ته خط‌ها، درصد روی هر نقطه، عددهای ۰ و ۵۰ و ۱۰۰ در چپ
TWO = "localStorage.setItem('dexieShim:VetLearningDB:sessions',JSON.stringify({rows:[[1,{id:1,subId:'physio1',mode:'gate1',sessionNum:0,round:1,startTime:1,endTime:1000,scorePct:90,completed:true}]],seq:1}))"
with Session(mobile=True) as s:
    s.ctx.add_init_script(SEED); s.ctx.add_init_script(TWO)
    p = start(s, 'gate1')
    n = rows(p, 'sessions')[-1]['totalQuestions']
    for i in range(1, n): go(p, '#quizNext')
    p.on('dialog', lambda d: d.accept()); go(p, '#quizNext'); p.wait_for_selector('.qr'); go(p, '[data-qr-tab=progress]')
    g = p.evaluate("()=>{const q=s=>[...document.querySelectorAll('.qr-chart '+s)];return {x1:q('line')[0].getAttribute('x1'),x2:q('line')[0].getAttribute('x2'),cx:q('circle').map(c=>c.getAttribute('cx')),points:q('.qr-point').length,axis:q('.qr-axis').map(t=>t.textContent.replace(/[\u2066\u2069]/g,''))}}")
    ok(g['cx'] == [g['x1'], g['x2']], f'chart: points on both line ends {g}')
    ok(g['points'] == 2 and g['axis'] == ['۰', '٪۵۰', '٪۱۰۰'], f'chart: labels {g}')
    inside = p.evaluate("()=>{const b=document.querySelector('.qr-chart').getBoundingClientRect();return [...document.querySelectorAll('.qr-chart text')].every(t=>{const r=t.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1})}")
    ok(inside, 'chart: labels not clipped')
print('FAILS:', len(_fails))
sys.exit(1 if _fails else 0)
