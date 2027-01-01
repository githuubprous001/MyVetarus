"""E2E تسک ۹ — دیالوگ شروع آزمون (موبایل و دسکتاپ، شب و روز): قفل جلسه‌ها، کادر قفل، «سفارشی»، دراپ‌داون دور."""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session, ROOT
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
def seed(key, rows): return "localStorage.setItem('dexieShim:VetLearningDB:%s',JSON.stringify({rows:%s,seq:100}))" % (key, json.dumps(rows))
PROG = [['physio1::0', {'key': 'physio1::0', 'subId': 'physio1', 'sessionNum': 0, 'viewed': True, 'gate1': False, 'gate2': False, 'gate3': False}]]
TERMS = [t['en'] for t in json.load(open(os.path.join(ROOT, 'data/lessons/physio1/terms/01-cell-physiology.json'), encoding='utf8'))['terms'][:20]]
ANSWERS = [[i + 1, {'id': i + 1, 'sessionId': 2, 'termEn': en, 'correct': i % 2 == 0}] for i, en in enumerate(TERMS)]
def pick(p, dd, i):
    p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(300)
    p.click(f'[data-vdd="{dd}"] .vdd-opt >> nth={i}'); p.wait_for_timeout(700)
def dialog(s):
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(800)   # آزمون بدون درس بارگذاری‌شده باز نمی‌شود
    p.evaluate("location.hash='#/'"); p.wait_for_timeout(500)   # تا انتخاب‌ها از صفحه‌ی مطالعه پر نشوند
    p.evaluate("location.hash='#/quiz/gate1'"); p.wait_for_selector('#qzRoot', timeout=6000); p.wait_for_timeout(700)
    pick(p, 'qzCourse', 0); pick(p, 'qzTopic', 0)
    return p
def rows(p): return p.evaluate("()=>JSON.parse(localStorage.getItem('dexieShim:VetLearningDB:sessions')||'{\\\"rows\\\":[]}').rows.map(r=>r[1])")
for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(seed('sessionProgress', PROG))
        p = dialog(s)
        p.click('[data-vdd="qzSession"] [data-vdd-btn]'); p.wait_for_timeout(450)
        o = p.evaluate("()=>[...document.querySelectorAll('[data-vdd=qzSession] .vdd-opt')].map(e=>{const i=e.querySelector('.qz-lock'),t=e.querySelector('span');return {c:e.className,a:i.getAttribute('aria-label'),l:i.getBoundingClientRect().left<t.getBoundingClientRect().left,col:getComputedStyle(e).color}})")
        ok('qz-open' in o[0]['c'] and o[0]['a'] == 'باز' and 'qz-locked' in o[1]['c'] and o[1]['a'] == 'قفل', f'{tag}: open/closed lock per session')
        ok(all(x['l'] for x in o) and o[0]['col'] != o[1]['col'], f'{tag}: lock at the left; locked row colour differs')
        p.keyboard.press('Escape'); p.wait_for_timeout(250)
        pick(p, 'qzSession', 1)
        t = p.inner_text('#quizSessionStatusBox')
        ok('اول فلش کارت این جلسه رو کامل ببین' in t and 'ابتدا باید کل آن را مطالعه کنید' in t, f'{tag}: new locked texts')
        ok(p.evaluate("()=>document.querySelector('.qz-lock-big').getBoundingClientRect().width") >= 90, f'{tag}: big lock icon')
        pick(p, 'qzSession', 0)
        ok(p.inner_text('#quizSessionStatusBox').strip() == '', f'{tag}: ready box removed')
        ok(p.evaluate("()=>document.querySelector('[data-opt=custom]').classList.contains('disabled')"), f'{tag}: custom disabled only without rounds')
        ok(not s.errors, f'{tag}: no console errors {s.errors[:2]}')
    with Session(mobile=mobile) as s:
        R = lambda i, r, c, w: [i, {'id': i, 'subId': 'physio1', 'mode': 'gate1', 'sessionNum': 0, 'round': r, 'endTime': 1, 'startTime': 1, 'correctCount': c, 'wrongCount': w}]
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(seed('sessionProgress', PROG))
        s.ctx.add_init_script(seed('sessions', [R(1, 1, 7, 3), R(2, 2, 9, 1)])); s.ctx.add_init_script(seed('answers', ANSWERS))
        p = dialog(s); pick(p, 'qzSession', 0)
        ok(not p.evaluate("()=>document.querySelector('[data-opt=custom]').classList.contains('disabled')"), f'{tag}: custom enabled with rounds')
        p.click('[data-opt="custom"] .option-label'); p.wait_for_timeout(300)
        g = p.evaluate("()=>{const r=document.querySelector('[data-opt=custom]').getBoundingClientRect(),b=document.querySelector('[data-vdd=customRoundSelect] .vdd-btn').getBoundingClientRect();return [b.left-r.left,r.right-b.right]}")
        ok(abs(g[0] - g[1]) < 1.5, f'{tag}: equal side gaps {g}')
        pick(p, 'customRoundSelect', 1)
        lab = p.inner_text('[data-vdd="customRoundSelect"] .vdd-label')
        ok(lab.startswith('دور') and 'درست' in lab and 'جلسه' not in lab, f'{tag}: round label «{lab}»')
        p.click('#startQuiz'); p.wait_for_selector('.quiz-question', timeout=6000); p.wait_for_timeout(500)
        last = rows(p)[-1]
        ok(last.get('filterMode') == 'custom' and last.get('sourceRoundId') == 2 and last.get('totalQuestions', 0) > 0, f'{tag}: custom quiz uses the chosen round ({last.get("sourceRoundId")}, {last.get("totalQuestions")})')
        ok(not s.errors, f'{tag}: no console errors in custom {s.errors[:2]}')
print('FAILS:', len(_fails))
sys.exit(1 if _fails else 0)
