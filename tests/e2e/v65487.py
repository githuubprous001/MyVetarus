"""تسک ۱۳ — «مطالعه» به آخرین صفحه‌ی مطالعه می‌رود؛ کارت «جلسه‌ی بعدی» فقط بعد از تمام‌شدن جلسه (موبایل، شب)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
def go(p, sel): p.click(sel); p.wait_for_timeout(500)
def h(p): return '#' + p.url.split('#', 1)[1] if '#' in p.url else ''
TAB = '.bottom-tabs__item[data-tab="%s"]'
with Session(mobile=True) as s:
    s.ctx.add_init_script("localStorage.setItem('vet-study-mode','list')")
    p = s.open('#/'); p.wait_for_selector(TAB % 'study'); p.wait_for_timeout(700)
    ok('انتخاب اولین درس' in p.inner_text('.continue-card'), 'new user: first-lesson card')
    go(p, TAB % 'study')
    ok(h(p).endswith('all-courses') and p.locator('[data-course]').count() > 0, f'nothing studied: study tab opens courses ({h(p)})')
    ok('اول یک درس انتخاب کن' not in p.inner_text('body'), 'no toast')
    p.evaluate("location.hash='#/study/physio1/0'"); p.wait_for_selector('[data-term-open]'); p.wait_for_timeout(500)
    n = p.locator('[data-term-open]').count()
    go(p, '[data-term-open] >> nth=0'); p.keyboard.press('Escape'); p.wait_for_timeout(400)
    go(p, TAB % 'home')
    ok(p.locator('.continue-card').count() == 0, 'unfinished session: no next-session card')
    go(p, TAB % 'study')
    ok(h(p) == '#/study/physio1/0', f'study tab returns to last page ({h(p)})')
    for i in range(1, n):
        go(p, f'[data-term-open] >> nth={i}'); p.keyboard.press('Escape'); p.wait_for_timeout(300)
    go(p, TAB % 'home'); p.wait_for_timeout(500)
    card = p.inner_text('.continue-card') if p.locator('.continue-card').count() else ''
    ok('جلسه‌ی بعدی' in card, f'finished session: next-session card ({card!r})')
    go(p, '.continue-card')
    ok(h(p) == '#/study/physio1/1', f'card opens the next session ({h(p)})')
    p.reload(); p.wait_for_selector(TAB % 'home'); p.wait_for_timeout(700)
    p.evaluate("location.hash='#/'"); p.wait_for_timeout(700)
    go(p, TAB % 'study')
    ok(h(p) == '#/study/physio1/1', f'last page survives reload ({h(p)})')
    ok(not s.errors, f'no console errors {s.errors[:2]}')
print('FAILS:', len(_fails))
sys.exit(1 if _fails else 0)
