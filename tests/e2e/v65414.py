"""E2E مخصوص V6.5.4.14 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده (بند ۱۰):
- پنجره‌ی کارت اصطلاحِ لیست: بدون ترجمه‌ی بالای «تعریف» و بدون خط‌چین؛ فاصله‌ی بالای مستطیل خیلی کم؛
  ردیف اول: اصطلاح انگلیسی (چپ) + ترجمه‌ی فارسی (راست)؛ ردیف دوم: همه‌ی برچسب‌ها (چپ)
- ردیف‌های لیست اصطلاحات: ردیف اول ترجمه (راست) + انگلیسی (چپ)، ردیف دوم برچسب‌ها (چپ)
اجرا: python3 tests/e2e/v65414.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65414_SHOTS', tempfile.mkdtemp(prefix='v65414-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

ROW = """()=>[...document.querySelectorAll('.term-list .term-row')].map(r=>{
  const b=e=>e.getBoundingClientRect(), R=b(r), en=b(r.querySelector('.term-row-en')), fa=b(r.querySelector('.term-row-fa')), tg=b(r.querySelector('.term-row-tags'));
  return {en_l:en.left-R.left, en_r:R.right-en.right, fa_r:R.right-fa.right, fa_l:fa.left-R.left, en_top:en.top, fa_top:fa.top, en_bot:en.bottom, fa_bot:fa.bottom, tg_top:tg.top, tg_l:tg.left-R.left, tg_r:R.right-tg.right, h:R.height, W:R.width, sw:r.scrollWidth, cw:r.clientWidth, enx:en.left, fax:fa.left}})"""
CARD = """()=>{const c=document.querySelector('[data-sheet=term-full] .term-card'), hd=c.querySelector('.card-header'), en=c.querySelector('.term-en').getBoundingClientRect(), fa=c.querySelector('.term-fa').getBoundingClientRect(),
  bg=c.querySelector('.card-badges').getBoundingClientRect(), H=hd.getBoundingClientRect(), m=c.querySelector('.fc-meaning'), cs=m?getComputedStyle(m):null, mr=m?m.getBoundingClientRect():null,
  d=c.querySelector('.fc-meaning-def'), dr=d?d.getBoundingClientRect():null, ds=d?getComputedStyle(d):null;
  const bd=[...c.querySelectorAll('.card-badges .badge')].map(x=>x.getBoundingClientRect());
  return {en_l:en.left-H.left, fa_r:H.right-fa.right, en_cx:en.left+en.width/2, fa_cx:fa.left+fa.width/2, en_top:en.top, fa_top:fa.top, en_bot:en.bottom, fa_bot:fa.bottom, bg_top:bg.top, bg_l:bg.left-H.left, bg_r:H.right-bg.right,
   bd_min_l:Math.min(...bd.map(x=>x.left))-H.left, bd_tops:bd.map(x=>x.top), has_meaning:!!m, main:!!c.querySelector('.fc-meaning-main'), dash:ds?ds.borderTopStyle+' '+ds.borderTopWidth:null, def_gap:(dr&&mr)?dr.top-mr.top:null, pt:cs?cs.paddingTop:null,
   defs_text:d?d.textContent:null, label:!!c.querySelector('.fc-meaning-def-label'), ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1000)
        p.click('[data-study-mode="list"]'); p.wait_for_selector('.term-list .term-row'); p.wait_for_timeout(600)
        rows = p.evaluate(ROW)
        ok(len(rows) == 10, f'{T}: 10 list rows ({len(rows)})')
        ok(all(r['fax'] > r['enx'] and r['fa_r'] < r['en_r'] + 400 and r['en_l'] < 40 for r in rows), f'{T}: row 1 — English on the left, Persian translation on the right')
        ok(all(r['fa_r'] < 40 and r['en_l'] < 40 for r in rows), f'{T}: English hugs the left edge, translation hugs the right edge')
        ok(all(r['tg_top'] >= max(r['en_bot'], r['fa_bot']) - 1 for r in rows), f'{T}: badges are on row 2 (below both texts)')
        ok(all(r['tg_l'] < 20 and r['tg_l'] < r['W'] / 3 for r in rows), f'{T}: badges at the left of row 2 ({[round(r["tg_l"]) for r in rows[:3]]})')
        ok(all(r['sw'] <= r['cw'] + 1 for r in rows), f'{T}: no horizontal overflow in rows')
        p.screenshot(path=f'{SHOTS}/list-{tag.replace("/", "-")}.png')
        # hard flag stays inside the badge group on row 2 (left)
        # --- card window ---
        for idx in (0, 3):
            p.click(f'.term-row >> nth={idx}'); p.wait_for_selector('[data-sheet="term-full"] .term-card'); p.wait_for_timeout(500)
            c = p.evaluate(CARD)
            ok(c['en_cx'] < c['fa_cx'] and c['en_l'] < 30 and c['fa_r'] < 30, f'{T} #{idx}: window row 1 — English left, Persian right')
            ok(abs(c['en_top'] - c['fa_top']) < 30 and c['bg_top'] >= max(c['en_bot'], c['fa_bot']) - 1, f'{T} #{idx}: badges on row 2')
            ok(c['bd_min_l'] < 30 and c['bg_l'] < 30, f'{T} #{idx}: all badges at the left ({c["bd_min_l"]:.0f})')
            if c['has_meaning']:
                ok(not c['main'], f'{T} #{idx}: Persian translation block above «تعریف» is gone')
                ok(c['label'] and c['dash'] in ('none 0px',), f'{T} #{idx}: no dashed line under the top ({c["dash"]})')
                ok(c['def_gap'] is not None and c['def_gap'] <= 8, f'{T} #{idx}: definition is very close to the box top edge ({c["def_gap"]}px, padding {c["pt"]})')
            ok(c['ow'] <= 0, f'{T} #{idx}: no page overflow')
            if idx == 0: p.screenshot(path=f'{SHOTS}/card-{tag.replace("/", "-")}.png')
            p.keyboard.press('Escape'); p.wait_for_timeout(300)
        # hard badge: toggling keeps the layout (row 2 left)
        p.click('.term-row >> nth=1'); p.wait_for_selector('[data-sheet="term-full"] .term-card'); p.wait_for_timeout(400)
        p.click('[data-sheet="term-full"] [data-fc-pill="hard"]'); p.wait_for_timeout(300)
        p.click('[data-sheet="term-full"] [data-fc-pill="hard"]'); p.wait_for_timeout(700)
        c = p.evaluate(CARD)
        ok(p.query_selector('[data-sheet="term-full"] .card-badges-stack .card-hard-under') is not None or p.query_selector('[data-sheet="term-full"] .badge.hard') is not None, f'{T}: hard badge present after marking')
        ok(c['bd_min_l'] < 30 and c['bg_top'] >= max(c['en_bot'], c['fa_bot']) - 1, f'{T}: with the hard badge, badges still on row 2 left')
        ok(len(set(round(x) for x in c['bd_tops'])) == 1 and len(c['bd_tops']) >= 2, f'{T}: all badges incl. hard share the single row 2 ({c["bd_tops"]})')
        p.screenshot(path=f'{SHOTS}/card-hard-{tag.replace("/", "-")}.png')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        rows = p.evaluate(ROW)
        ok(all(r['tg_top'] >= max(r['en_bot'], r['fa_bot']) - 1 for r in rows), f'{T}: after marking hard, row badges (incl. flag) still on row 2')
        ok(not s.errors, f'{T}: no console/page errors {s.errors[:2]}')
print('SHOTS', SHOTS)
print('FAILED' if _fails else 'ALL PASS', len(_fails))
sys.exit(1 if _fails else 0)
