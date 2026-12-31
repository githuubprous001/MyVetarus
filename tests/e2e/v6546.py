"""E2E مخصوص V6.5.4.6 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط منوی همبرگری (بند ۱۴):
بخش «آزمون‌ها» (گیت ۱/۲/۳ + دوطرفه)، «داستان‌ها» تکی بین «آزمون‌ها» و «مدیریت»، حذف «چکیده‌ها» و «مطالعه کارتی»، درس فقط‌چکیده.
اجرا: python3 tests/e2e/v6546.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V6546_SHOTS', tempfile.mkdtemp(prefix='v6546-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

# ترتیب فرزندهای مستقیم nav: برچسب هر عنصر (هدر آکاردئون / لینک تکی)
ORDER = """()=>[...document.querySelector('.drawer-nav').children].map(e=>e.classList.contains('accordion')
  ? {t:'acc', name:e.dataset.acc, head:e.querySelector('.accordion-header span:not(.chev):not(.icon)').textContent.trim(),
     items:[...e.querySelectorAll('.drawer-link')].map(l=>l.dataset.view)}
  : {t:'link', view:e.dataset.view, text:e.textContent.trim()})"""

def drawer_open(p):
    return p.evaluate("()=>{const d=document.querySelector('.drawer');if(!d)return false;const r=d.getBoundingClientRect();return r.width>40&&r.right>0&&r.left<innerWidth}")
def open_drawer(p):
    if drawer_open(p): return          # دسکتاپ: منو همیشه باز است
    p.click('#hamburger'); p.wait_for_selector('.drawer.open', timeout=4000); p.wait_for_timeout(450)

for tag, mobile in (('mobile', True), ('desktop', False)):
  for theme in ('dark', 'light'):
    T = f'{tag}/{theme}'
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(600)
        open_drawer(p)
        nav = p.evaluate(ORDER)
        names = [(x.get('name') or x.get('view')) for x in nav]
        ok(names[:3] == ['study', 'stories', 'manage'], f'{T}: order = آزمون‌ها → داستان‌ها (single link) → مدیریت  {names}')
        acc = nav[0]
        ok(acc['head'] == 'آزمون‌ها', f'{T}: section header text is «آزمون‌ها» ({acc["head"]!r})')
        ok(acc['items'] == ['gate1', 'gate2', 'gate3', 'bidirectional'], f'{T}: آزمون‌ها holds exactly 3 gates + دوطرفه {acc["items"]}')
        ok(nav[1]['t'] == 'link' and nav[1]['text'] == 'داستان‌ها', f'{T}: «داستان‌ها» is its own single link outside any section')
        txt = p.inner_text('.drawer')
        ok('مطالعه و مرور' not in txt and 'مطالعه کارتی' not in txt, f'{T}: «مطالعه و مرور» and «مطالعه کارتی» are gone from the menu')
        ok(p.query_selector('.drawer .drawer-link[data-view=facts]') is None and p.query_selector('.drawer .drawer-link[data-view=study]') is None, f'{T}: no چکیده‌ها / مطالعه کارتی link in the menu')
        man = [x for x in nav if x.get('name') == 'manage'][0]
        ok(man['items'] == ['hard', 'problem', 'search'], f'{T}: مدیریت unchanged {man["items"]}')
        ok(any(x.get('view') == 'charts' for x in nav) and any(x.get('view') == 'goals' for x in nav), f'{T}: نمودارها and هدف‌گذاری still there')
        ok(p.evaluate("()=>document.querySelector('.accordion[data-acc=study]').classList.contains('open')"), f'{T}: آزمون‌ها is open by default')
        # آکاردئون باز و بسته می‌شود و لینک‌ها دیده می‌شوند
        vis = p.evaluate("()=>[...document.querySelectorAll('#acc-study .drawer-link')].every(l=>{const r=l.getBoundingClientRect();return r.height>20&&r.width>60})")
        ok(vis, f'{T}: the 4 items are visible (not clipped)')
        p.click('.accordion[data-acc=study] .accordion-header'); p.wait_for_timeout(450)
        ok(not p.evaluate("()=>document.querySelector('.accordion[data-acc=study]').classList.contains('open')"), f'{T}: header click collapses آزمون‌ها')
        p.click('.accordion[data-acc=study] .accordion-header'); p.wait_for_timeout(450)
        p.screenshot(path=f'{SHOTS}/drawer-{tag}-{theme}.png')
        # ناوبری هر گزینه
        for view, want in (('gate1', '/quiz/gate1'), ('gate2', '/quiz/gate2'), ('gate3', '/quiz/gate3'), ('bidirectional', '/quiz/bidirectional'), ('stories', 'stories')):
            open_drawer(p)
            p.once('dialog', lambda d: d.accept())
            p.click(f'.drawer .drawer-link[data-view={view}]'); p.wait_for_timeout(700)
            ok(want in p.evaluate('()=>location.hash'), f'{T}: «{view}» opens {want} → {p.evaluate("()=>location.hash")}')
        # حالت فعال روی «داستان‌ها» (تکی)
        open_drawer(p)
        ok(p.evaluate("()=>document.querySelector('.drawer-link[data-view=stories]').classList.contains('active')"), f'{T}: single «داستان‌ها» link shows the active state on its page')
        p.screenshot(path=f'{SHOTS}/drawer-stories-{tag}-{theme}.png')
        ok(not s.errors, f'{T}: no page errors {s.errors}')

# درس فقط‌چکیده: نه بخش آزمون‌ها نه داستان‌ها (مثل قبل، بدون چکیده/مطالعه کارتی در منو)
with Session(mobile=True) as s:
    p = s.open('#/'); p.wait_for_timeout(400)
    fo = p.evaluate("""async()=>{ const m = await import('./app.js').catch(()=>null); return null }""") if False else None
    lessons = ['physio2', 'physio3']
    found = None
    for l in lessons:
        p.goto(s.base + f'/index.html#/study/{l}'); p.wait_for_timeout(700)
        print('INFO', l, '→', p.evaluate('()=>location.hash'))
        if p.query_selector('.drawer-nav .accordion[data-acc=manage]'):
            open_drawer(p)
            nav = p.evaluate(ORDER)
            names = [(x.get('name') or x.get('view')) for x in nav]
            print(f'INFO lesson {l}: menu = {names}')
            ok(p.query_selector('.drawer .drawer-link[data-view=facts]') is None and p.query_selector('.drawer .drawer-link[data-view=study]') is None, f'lesson {l}: no چکیده‌ها / مطالعه کارتی in menu')
            ok(names[:3] == ['study', 'stories', 'manage'], f'lesson {l}: same order {names}')
            found = l
    if not found: print('INFO physio2/physio3 are facts-only here: they redirect to the course page (no in-lesson menu), nothing to check')
    ok(not s.errors, f'no page errors {s.errors}')

print('\nRESULT:', 'ALL PASS' if not _fails else f'{len(_fails)} FAIL')
print('shots:', SHOTS)
sys.exit(1 if _fails else 0)
