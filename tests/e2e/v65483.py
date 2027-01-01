"""E2E مخصوص V6.5.4.83 (Chromium، موبایل).
تسک ۱۱: «خروج»، تغییر صفحه و بستن برنامه هیچ چیزی از دور ذخیره نمی‌کنند؛ «پایان» کامل ذخیره می‌کند؛ آیکون دراپ‌داون آزمون بعد از بسته‌شدن صاف است.
اجرا: python3 tests/e2e/v65483.py"""
import sys, os, tempfile, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65483_SHOTS', tempfile.mkdtemp(prefix='v65483-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

def seed(**rows):   # فقط بار اول کاشته می‌شود تا بعد از بارگذاری دوباره داده‌ی آزمون پاک نشود
    js = ''
    for store, items in rows.items():
        val = json.dumps({'rows': items, 'seq': 100}, ensure_ascii=False)
        js += f"if(!localStorage.getItem('dexieShim:VetLearningDB:{store}'))localStorage.setItem('dexieShim:VetLearningDB:{store}',{json.dumps(val)});"
    return js
VIEWED = [['physio1::0', {'key': 'physio1::0', 'subId': 'physio1', 'sessionNum': 0, 'viewed': True, 'gate1': False, 'gate2': False, 'gate3': False}]]

def rows(p, store):
    return p.evaluate(f"()=>(JSON.parse(localStorage.getItem('dexieShim:VetLearningDB:{store}')||'{{\"rows\":[]}}').rows||[]).map(r=>r[1])")
def pick(p, dd, idx):
    p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.click(f'[data-vdd="{dd}"] .vdd-opt >> nth={idx}'); p.wait_for_timeout(450)
def start(s, gate):
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(900)
    p.evaluate(f"location.hash='#/quiz/{gate}'"); p.wait_for_timeout(800)
    for dd in ('qzCourse', 'qzTopic', 'qzSession'): pick(p, dd, 0)
    p.click('#startQuiz'); p.wait_for_timeout(700)
    return p

# ---------------- تسک ۱۱ ----------------
with Session(mobile=True) as s:
    s.ctx.add_init_script(seed(sessionProgress=VIEWED))
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(900)
    p.evaluate("location.hash='#/quiz/gate1'"); p.wait_for_timeout(800)
    for dd in ('qzCourse', 'qzTopic', 'qzSession'):
        pick(p, dd, 0)
        tr = p.evaluate(f"()=>getComputedStyle(document.querySelector('[data-vdd=\"{dd}\"]').closest('.qz-field').querySelector('.qz-ico')).transform")
        ok(tr.startswith('matrix(1, 0, 0, 1,'), f'۱۱: آیکون «{dd}» بعد از بسته‌شدن دراپ‌داون صاف است ({tr})')
    p.click('#startQuiz'); p.wait_for_timeout(700)
    p.click('.quiz-option >> nth=0'); p.wait_for_timeout(600)
    ok(len(rows(p, 'mastery')) == 0, '۱۱: پیش از «پایان» چیزی در SRS نوشته نمی‌شود')
    p.once('dialog', lambda d: d.accept()); p.click('#exitQuiz'); p.wait_for_timeout(900)
    ok(not rows(p, 'sessions') and not rows(p, 'answers') and not rows(p, 'mastery'), '۱۱: «خروج» دور، پاسخ و SRS ذخیره نمی‌کند')
    ok(not [a for a in rows(p, 'activity') if a['type'] in ('session_start', 'session_end')], '۱۱: «خروج» در زنجیره‌ی روزها هم ثبت نمی‌شود')

    p = start(s, 'gate1')
    p.click('.quiz-option >> nth=0'); p.wait_for_timeout(600)
    p.once('dialog', lambda d: d.accept()); p.evaluate("location.hash='#/'"); p.wait_for_timeout(900)
    ok(not rows(p, 'sessions') and not rows(p, 'answers'), '۱۱: ترک آزمون با تغییر صفحه هم ذخیره نمی‌کند')

    p = start(s, 'gate1')
    p.click('.quiz-option >> nth=0'); p.wait_for_timeout(600)
    p.reload(); p.wait_for_selector('main.content'); p.wait_for_timeout(1500)
    ok(not rows(p, 'sessions') and not rows(p, 'answers'), '۱۱: دور نیمه‌کاره بعد از بستن برنامه پاک می‌شود')

    p = start(s, 'gate1')
    ok('دور ۱' in p.inner_text('.round-info') or 'دور 1' in p.inner_text('.round-info'), '۱۱: دورهای رهاشده شمرده نمی‌شوند')
    p.click('.quiz-option >> nth=0'); p.wait_for_timeout(600)
    p.once('dialog', lambda d: d.accept()); p.click('#endQuiz'); p.wait_for_timeout(1200)
    ses = rows(p, 'sessions')
    ok(len(ses) == 1 and ses[0].get('endTime') and ses[0].get('draft') is False, '۱۱: «پایان» دور را ثبت می‌کند')
    ok(len(rows(p, 'answers')) == 1 and len(rows(p, 'mastery')) == 1, '۱۱: «پایان» پاسخ و SRS را ذخیره می‌کند')
    p.reload(); p.wait_for_selector('main.content'); p.wait_for_timeout(1500)
    ok(len(rows(p, 'sessions')) == 1, '۱۱: دور ثبت‌شده بعد از بارگذاری دوباره می‌ماند')
    ok(not s.errors, f'۱۱: بدون خطای کنسول {s.errors[:2]}')

print('\nFAILS:', len(_fails)); [print(' -', f) for f in _fails]
print('shots:', SHOTS)
sys.exit(1 if _fails else 0)
