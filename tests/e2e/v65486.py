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
        go(p, '[data-qr-tab=answers]'); ok(p.is_visible('#qrPane-answers') and not p.is_visible('#qrPane-summary'), f'{theme}: answers tab')
        go(p, '[data-qr-tab=progress]'); ok(p.is_visible('#qrPane-progress'), f'{theme}: progress tab')
        ok(p.evaluate("()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth"), f'{theme}: no overflow')
        ok(not s.errors, f'{theme}: no console errors {s.errors[:2]}')
print('FAILS:', len(_fails))
sys.exit(1 if _fails else 0)
