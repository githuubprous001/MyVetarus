"""E2E تسک ۱۰ قدم ۱ — بخش مشترک صفحه‌ی آزمون (موبایل و دسکتاپ، شب و روز):
نوار از ۱، ثانیه‌شمار چپ و ظاهر مکث، «قبلی/بعدی» و رد کردن سؤال، «پایان/خروج» زیر آن‌ها، کادر بررسی در جای جواب.
قدم ۲: پرسش کوتاه هر بخش، ظاهر گزینه‌ی درست/غلط/آشکارشده، ورودی انگلیسی از چپ، راهنمای حروف ردیف‌به‌ردیف."""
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
FA = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
def bar(p): return p.inner_text('.quiz-progress-text').translate(FA)
def paused(p): return 'paused' in p.get_attribute('#timer', 'class')
def box(p, sel): return p.evaluate(f"()=>{{const b=document.querySelector('{sel}').getBoundingClientRect();return [b.left,b.top,b.width,b.height,b.bottom]}}")

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = start(s, 'gate1')
        n = rows(p, 'sessions')[-1]['totalQuestions']
        ok(bar(p) == f'1/{n}', f'{tag}: progress starts at 1 ({bar(p)})')
        t, top = box(p, '#timer'), box(p, '.quiz-top')
        ok(t[0] - top[0] < 2, f'{tag}: timer at the left edge')
        ok(p.evaluate("()=>{const c=getComputedStyle(document.querySelector('#timer'));return c.paddingLeft===c.paddingRight && parseFloat(c.fontSize)>16}"), f'{tag}: timer bigger, equal padding')
        ok(box(p, '#endQuiz')[1] >= box(p, '#quizNext')[4] and box(p, '#exitQuiz')[1] >= box(p, '#quizPrev')[4], f'{tag}: finish/exit below prev/next')
        ok(abs(box(p, '#quizNext')[3] - 43) < 2, f'{tag}: lower nav buttons')
        running = p.evaluate("()=>getComputedStyle(document.querySelector('#timer')).borderTopStyle")
        q1 = p.inner_text('.quiz-question'); opts = p.locator('.quiz-option').all_inner_texts()
        go(p, '#quizNext')                                   # سؤال ۱ رد می‌شود
        ok(bar(p) == f'2/{n}' and not rows(p, 'answers'), f'{tag}: next without answering records nothing')
        go(p, '.quiz-option >> nth=0')
        ok(paused(p) and p.evaluate("()=>getComputedStyle(document.querySelector('#timer')).borderTopStyle") != running, f'{tag}: paused timer looks different')
        go(p, '#quizPrev')
        ok(p.inner_text('.quiz-question') == q1 and p.locator('.quiz-option').all_inner_texts() == opts and not paused(p), f'{tag}: prev returns to the skipped question with the same options')
        go(p, '#quizNext')
        ok(paused(p) and p.query_selector('.quiz-option.correct') and p.evaluate("()=>document.querySelector('.quiz-option').disabled"), f'{tag}: answered question is read-only')
        ok(len(rows(p, 'answers')) == 1, f'{tag}: no duplicate answer')
        for i in range(2, n): go(p, '#quizNext')
        ok(bar(p) == f'{n}/{n}', f'{tag}: progress ends at {n}')
        seen = []
        p.once('dialog', lambda d: (seen.append(d.message), d.dismiss())); go(p, '#quizNext')
        ok(seen and p.query_selector('#quizNext'), f'{tag}: unanswered questions ask before finishing')
        p.once('dialog', lambda d: d.accept()); go(p, '#quizNext'); p.wait_for_timeout(700)
        r = rows(p, 'sessions')[-1]
        ok(r.get('completed') is True and r.get('totalQuestions') == n and r['correctCount'] + r['wrongCount'] == 1 and r['scorePct'] <= 100 / n + 0.1, f'{tag}: skipped questions stay in the denominator')
        ok(f'{n - 1}/{n}' in p.inner_text('.qr-row:has-text("بی‌پاسخ")').translate(FA), f'{tag}: summary shows unanswered')
        ok(not s.errors, f'{tag}: no console errors {s.errors[:2]}')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = start(s, 'gate2')
        c, i = box(p, '#quizCheck'), box(p, '#quizInput')
        ok(c[1] >= i[4] and abs(c[2] - i[2]) < 2 and c[4] <= box(p, '#quizNext')[1], f'{tag}: check button between input and nav, full width')
        p.fill('#quizInput', 'zzzz'); go(p, '#quizCheck'); p.wait_for_timeout(600)
        a = box(p, '#quizCheck')
        ok(p.get_attribute('#quizCheck', 'data-state') == 'wrong' and 'پاسخ:' in p.inner_text('#quizCheck') and abs(a[1] - c[1]) < 2, f'{tag}: result appears in place of the button')
        go(p, '#quizNext'); go(p, '#quizPrev'); p.wait_for_timeout(600)
        ok(p.get_attribute('#quizCheck', 'data-state') == 'wrong' and p.input_value('#quizInput') == 'zzzz', f'{tag}: typed answer restored on prev')
        p.once('dialog', lambda d: d.accept()); go(p, '#exitQuiz'); p.wait_for_timeout(500)
        ok(not rows(p, 'sessions') and not rows(p, 'answers'), f'{tag}: exit saves nothing')
        ok(not s.errors, f'{tag}: no console errors typed {s.errors[:2]}')
# ---------------- قدم ۲ ----------------
import glob
TERMS = []
for f in glob.glob(os.path.join(os.path.dirname(__file__), '..', '..', 'data/lessons/physio1/terms/*.json')):
    d = json.load(open(f, encoding='utf-8')); TERMS += d if isinstance(d, list) else d.get('terms', [])
EN_OF = {t['fa']: t['en'] for t in TERMS}
def expected_rows(en):
    out = []
    for w in en.split():
        shown = 2 if sum(c.isalpha() for c in w) >= 4 else 0
        row = []
        for c in w:
            if c.isalnum(): row.append(c if shown > 0 else '_'); shown -= 1
            else: row.append(c)
        out.append(' '.join(row))
    return out
def left(p, sel): return p.evaluate(f"()=>{{const c=getComputedStyle(document.querySelector('{sel}'));return c.direction==='ltr' && c.textAlign==='left'}}")
PROMPT = {'gate1': 'کدام گزینه، معادل انگلیسی صحیح است؟', 'gate2': 'معادل انگلیسی را با کمک حروف راهنما بنویس.', 'gate3': 'معادل انگلیسی را از حفظ بنویس.', 'bidirectional': None}

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = start(s, 'gate1')
        ok(p.inner_text('.quiz-step').strip() == PROMPT['gate1'] and not p.query_selector('.quiz-sub'), f'{tag}: gate1 question text')
        right = EN_OF[p.inner_text('.quiz-question').strip()]
        wrong = [a for a in (o.get_attribute('data-answer') for o in p.query_selector_all('.quiz-option')) if a != right][0]
        p.click(f'.quiz-option[data-answer="{wrong}"]'); p.wait_for_timeout(1100)
        cls = lambda a: p.get_attribute(f'.quiz-option[data-answer="{a}"]', 'class')
        ok('wrong' in cls(wrong) and 'picked' in cls(wrong) and 'correct' in cls(right) and 'reveal' in cls(right), f'{tag}: wrong pick and revealed answer are marked differently')
        ok(p.locator('.quiz-option.dim').count() == 2 and p.locator('.qz-tag .qc-svg').count() == 2, f'{tag}: others dimmed, two icons')
        st = p.evaluate("()=>['.quiz-option.picked','.quiz-option.reveal'].map(q=>{const c=getComputedStyle(document.querySelector(q));return c.borderTopStyle+'|'+c.backgroundImage})")
        ok(st[0].startswith('solid|linear-gradient') and st[1].startswith('dashed|'), f'{tag}: solid red vs dashed green {st}')
        go(p, '#quizNext')
        right = EN_OF[p.inner_text('.quiz-question').strip()]
        go(p, f'.quiz-option[data-answer="{right}"]'); p.wait_for_timeout(700)
        ok('correct picked' in p.get_attribute(f'.quiz-option[data-answer="{right}"]', 'class') and not p.query_selector('.quiz-option.wrong'), f'{tag}: correct pick')
        ok(not s.errors, f'{tag}: no console errors step2 {s.errors[:2]}')
    for gate in ('gate2', 'gate3', 'bidirectional'):
        with Session(mobile=mobile) as s:
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
            p = start(s, gate)
            if gate == 'bidirectional':
                ok(p.inner_text('.quiz-step').strip() == 'معنی فارسی را بنویس.' and left(p, '.quiz-question'), f'{tag}: en→fa prompt, English question from the left')
                go(p, '#quizNext')
                ok(p.inner_text('.quiz-step').strip() == 'معادل انگلیسی را بنویس.' and left(p, '#quizInput'), f'{tag}: fa→en prompt, English input from the left')
            else:
                ok(p.inner_text('.quiz-step').strip() == PROMPT[gate] and left(p, '#quizInput'), f'{tag} {gate}: prompt and LTR input')
            if gate == 'gate2':
                for i in range(5):
                    en = EN_OF[p.inner_text('.quiz-question').strip()]
                    got = [' '.join(x.split()) for x in p.locator('.qz-hint-row').all_text_contents()]
                    ok(got == expected_rows(en) and left(p, '.hint-text'), f'{tag}: hint rows for «{en}» {got}')
                    go(p, '#quizNext')
            ok(not s.errors, f'{tag} {gate}: no console errors step2 {s.errors[:2]}')
print('FAILS:', len(_fails))
sys.exit(1 if _fails else 0)
