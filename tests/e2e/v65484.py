"""E2E تسک ۷ (Chromium، موبایل): دایره‌های جلسه می‌شکنند و تاس/کتاب لبه‌ی چپ است؛ در چکیده‌ها دایره‌ها بالای تب سطح‌اند و فهرست همان جلسه است.
اجرا: python3 tests/e2e/v65484.py"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
GEO = """()=>{const b=document.querySelector('.session-bar').getBoundingClientRect(), a=document.querySelector('.session-actions').getBoundingClientRect(),
  s=document.querySelector('.session-bar'); return {over: s.scrollWidth - s.clientWidth, left: a.left - b.left,
  rows: new Set([...s.querySelectorAll('.session-circle')].map(e=>Math.round(e.getBoundingClientRect().top))).size}}"""
def n_groups(p): return len(p.query_selector_all('.fact-results .list-group'))

with Session(mobile=True) as s:
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
    g = p.evaluate(GEO)
    ok(g['over'] <= 1 and g['rows'] >= 2, f'terms: circles wrap, no horizontal scroll {g}')
    ok(g['left'] < 8, f'terms: dice/book at the left edge {g}')
    p.evaluate("location.hash='#/facts/physio1/s1/basic/list'"); p.wait_for_timeout(1200)
    g = p.evaluate(GEO)
    ok(g['over'] <= 1 and g['left'] < 8, f'facts: same bar geometry {g}')
    ok(p.evaluate("()=>document.querySelector('.fact-sessions').getBoundingClientRect().bottom <= document.querySelector('.fact-level').getBoundingClientRect().top"), 'facts: circles above level tabs')
    ok(n_groups(p) == 1, f'facts: list shows only the selected session ({n_groups(p)})')
    total = len(p.query_selector_all('.session-circle'))
    p.click('[data-pick="all"]'); p.wait_for_timeout(700)
    ok(n_groups(p) == total, f'facts: book shows every session ({n_groups(p)}/{total})')
    p.click('[data-pick="all"]'); p.wait_for_timeout(700)
    ok(n_groups(p) == 1, 'facts: second click on book returns to the session')
    p.click('[data-pick="random"]'); p.wait_for_timeout(700)
    ok(len(p.query_selector_all('.fact-results .fact-row')) == 10, 'facts: dice shows 10 random')
    ok('#/facts/physio1' in p.evaluate('location.hash'), 'facts: dice/book never leave the abstracts page')
    ok(not s.errors, f'no console errors {s.errors[:3]}')

sys.exit(1 if _fails else 0)
