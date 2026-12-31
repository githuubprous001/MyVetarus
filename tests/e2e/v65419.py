"""E2E مخصوص V6.5.4.19 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده:
بند ۴) پنجره‌ی کارت اصطلاح: هدر — اصطلاح و ترجمه اگر در یک ردیف جا نشوند دو ردیف (اصطلاح بالا، ترجمه پایین)؛ اگر جا شوند یک ردیف.
        مستطیل «تعریف/معنی» (.fc-meaning): نوار رنگی سمت راست تمام‌قد، یک‌رنگ و تمیز (پشت فلش‌کارت، پنجره‌ی اصطلاح، کارت اصطلاحِ داخل پنجره‌ی چکیده)
اجرا: python3 tests/e2e/v65419.py"""
import sys, os, tempfile, io
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
from PIL import Image
SHOTS = os.environ.get('V65419_SHOTS', tempfile.mkdtemp(prefix='v65419-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

HEAD = """()=>{const h=document.querySelector('[data-sheet=term-full] .card-header-full'); const R=e=>e.getBoundingClientRect();
 const en=R(h.querySelector('.term-en-row')), fa=R(h.querySelector('.term-fa')), bd=R(h.querySelector('.card-badges')), hr=R(h);
 return {sameRow:fa.top < en.bottom - 2, stacked:fa.top >= en.bottom - 1, enL:en.left-hr.left, faR:hr.right-fa.right, faAlign:getComputedStyle(h.querySelector('.term-fa')).textAlign,
   badgesBelow:bd.top >= Math.max(en.bottom, fa.bottom) - 1, bdL:bd.left-hr.left, faRowsH:fa.height, over:document.documentElement.scrollWidth-document.documentElement.clientWidth,
   faFitsOneLine: fa.height < 30}}"""
SET = "([t,e])=>{const h=document.querySelector('[data-sheet=term-full] .card-header-full'); h.querySelector('.term-fa').textContent=t; if(e) h.querySelector('.term-en').textContent=e}"
BAR = """(sel)=>{const m=document.querySelector(sel); const c=getComputedStyle(m,'::before'), r=m.getBoundingClientRect(), cs=getComputedStyle(m);
 return {top:c.top, bottom:c.bottom, h:parseFloat(c.height), inner:m.clientHeight, w:parseFloat(c.width), bg:c.backgroundColor, bgi:c.backgroundImage, br:c.borderRadius, left:c.left, right:c.right, dir:m.dir, ov:cs.overflow}}"""

def bar_pixels(p, sel, tag, fn):
    """از اسکرین‌شات خودِ مستطیل: ستون نوار (۲px از لبه‌ی راست داخل کادر) در بالا/وسط/پایین باید همه رنگ تأکیدِ یکسان باشد (کامل و بدون محوشدگی)"""
    loc = p.locator(sel).first; loc.scroll_into_view_if_needed(); p.wait_for_timeout(200)
    png = loc.screenshot(); im = Image.open(io.BytesIO(png)).convert('RGB'); W, H = im.size; sc = W / loc.bounding_box()['width']
    x = int(W - (1 + 1.5) * sc)                       # ۱px کادر + وسطِ نوار ۳٫۵px
    ys = [int(H * .22), int(H * .5), int(H * .78), int(17 * sc), int(H - 17 * sc)]   # بالا/وسط/پایین و درست بعد از انحنای گوشه‌ها (شعاع ≈۱۵px)
    px = [im.getpixel((x, y)) for y in ys]
    im.save(f'{SHOTS}/bar-{fn}.png')
    d = max(max(abs(a - b) for a, b in zip(px[0], q)) for q in px)
    return px, d

def open_term_full(p):
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full] .card-header-full', timeout=6000); p.wait_for_timeout(600)

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_term_full(p)

        # ---------------- هدر: یک ردیف / دو ردیف ----------------
        orig = p.evaluate(HEAD)
        ok(orig['over'] <= 0, f'{T} header: no horizontal overflow')
        p.evaluate(SET, ['پمپ', 'Pump']); p.wait_for_timeout(120); a = p.evaluate(HEAD)
        ok(a['sameRow'] and not a['stacked'] and a['enL'] < 1 and a['faR'] < 1, f'{T} short term + short translation fit → ONE row (term left, translation right) {a}')
        p.evaluate(SET, ['کانال دریچه‌دار مکانیکی', 'Mechanically gated channel']); p.wait_for_timeout(120); b = p.evaluate(HEAD)
        if mobile:
            ok(b['stacked'] and not b['sameRow'], f'{T} "Mechanically gated channel" + «کانال دریچه‌دار مکانیکی» do not fit one row → TWO rows (term above, translation below)')
        else:
            ok(b['sameRow'] or b['stacked'], f'{T} wide screen: fits in one row or stacks cleanly')
        ok(b['enL'] < 1 and b['faR'] < 1 and b['faAlign'] == 'right', f'{T} term at the left edge, translation at the right edge, right-aligned: {b["enL"]:.1f}/{b["faR"]:.1f}/{b["faAlign"]}')
        ok(b['badgesBelow'] and b['bdL'] < 1, f'{T} badges are always their own last row, at the left')
        ok(b['over'] <= 0, f'{T} no horizontal overflow when stacked')
        p.evaluate(SET, ['کانال دریچه‌دار مکانیکی که با کشیده شدن غشا باز می‌شود و پایه‌ی حس لمس و فشار است ' * 2, 'Mechanically gated channel']); p.wait_for_timeout(120); c = p.evaluate(HEAD)
        ok(c['stacked'] and c['faRowsH'] > 30 and c['over'] <= 0 and c['badgesBelow'], f'{T} very long translation: stacked, wraps inside its own row, no overflow')
        # ترجمه‌ی بلند + اصطلاح خیلی بلند: اصطلاح خودش داخل ردیفش می‌شکند و بیرون نمی‌زند
        p.evaluate(SET, ['ترجمه', 'Voltage-gated sodium-potassium exchanging transmembrane glycoprotein channel complex subunit']); p.wait_for_timeout(120); d = p.evaluate(HEAD)
        ok(d['over'] <= 0 and d['badgesBelow'], f'{T} very long English term wraps inside its row, no overflow')
        p.evaluate(SET, ['کانال دریچه‌دار مکانیکی', 'Mechanically gated channel']); p.wait_for_timeout(100)
        p.locator('[data-sheet=term-full] .card-header-full').screenshot(path=f'{SHOTS}/header-{fn}.png')

        # ---------------- نوار تعریف: پنجره‌ی اصطلاح ----------------
        sel = '[data-sheet=term-full] .fc-meaning'
        g = p.evaluate(BAR, sel)
        ok(g['top'] == '0px' and g['bottom'] == '0px' and abs(g['h'] - g['inner']) < 1.1, f'{T} term window: bar spans the whole inner height ({g["h"]} of {g["inner"]})')
        ok(g['bgi'] == 'none' and g['br'] == '0px' and g['ov'] == 'hidden', f'{T} term window: solid bar (no fade), clipped by the rounded box')
        px, dd = bar_pixels(p, sel, T, f'termfull-{fn}')
        ok(dd <= 6, f'{T} term window: bar colour identical at top/middle/bottom/edges (max channel diff {dd}; {px[0]} … {px[1]} … {px[4]})')
        ok(px[1][0] != px[1][2] or px[1] != (0, 0, 0), f'{T} bar pixel is the accent colour {px[1]}')

        # ---------------- نوار تعریف: کارت اصطلاحِ داخل پنجره‌ی چکیده ----------------
        p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
        p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
        p.evaluate("()=>document.querySelector('[data-sheet=term-full]')?.remove()")
        p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)
        chip = p.query_selector('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip:not(.is-current)'); chip.click()
        p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card', timeout=6000); p.wait_for_timeout(400)
        sel2 = '.sheet-overlay[data-kind="termcard"] .fc-meaning'
        if p.query_selector(sel2):
            g2 = p.evaluate(BAR, sel2)
            ok(g2['top'] == '0px' and g2['bottom'] == '0px' and abs(g2['h'] - g2['inner']) < 1.1, f'{T} term card in the abstract window: bar spans the whole height ({g2["h"]} of {g2["inner"]})')
            px2, dd2 = bar_pixels(p, sel2, T, f'termcard-{fn}')
            ok(dd2 <= 6, f'{T} term card: bar colour identical top→bottom (diff {dd2})')
        else:
            ok(False, f'{T} term card has no .fc-meaning to check')
        ok(not s.errors, f'{T} no console errors {s.errors[:2]}')

    # ---------------- نوار تعریف: پشت فلش‌کارت ----------------
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(900)
        sel3 = '.flashcard-back .fc-meaning'
        if p.query_selector(sel3):
            g3 = p.evaluate(BAR, sel3)
            ok(g3['top'] == '0px' and g3['bottom'] == '0px' and abs(g3['h'] - g3['inner']) < 1.1 and g3['bgi'] == 'none', f'{T} flashcard back: bar spans the whole height, solid ({g3["h"]} of {g3["inner"]})')
            px3, dd3 = bar_pixels(p, sel3, T, f'back-{fn}')
            ok(dd3 <= 6, f'{T} flashcard back: bar colour identical top→bottom (diff {dd3})')
        else:
            ok(False, f'{T} flashcard back has no .fc-meaning')
        ok(not s.errors, f'{T} no console errors on the study page {s.errors[:2]}')

print('screenshots:', SHOTS)
if _fails:
    print(f'\n{len(_fails)} FAILED'); [print(' -', f) for f in _fails]; sys.exit(1)
print('\nALL PASSED')
