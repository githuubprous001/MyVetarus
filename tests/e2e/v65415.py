"""E2E مخصوص V6.5.4.15 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده (بند ۱۱):
- پنجره‌ی «چکیده‌های مرتبط»: سرعت مردمک چشم‌های «مشاهده کامل چکیده» ×۳ (۱ ثانیه)
- کلیک روی مستطیل اصطلاح مرتبط ← کارت همان اصطلاح داخل همان پنجره (مثل پنجره‌ی لیست اصطلاحات، بدون کادر مرور/آخرین و بدون سه دکمه‌ی پایین)
- دکمه‌ی «مشاهده کامل اصطلاح» (هم‌شکل «مشاهده کامل چکیده») ← لیست اصطلاحات + پنجره‌ی همان اصطلاح
اجرا: python3 tests/e2e/v65415.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65415_SHOTS', tempfile.mkdtemp(prefix='v65415-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

def open_fact_sheet(p):
    """مثل v6544: لیست چکیده‌ها ← چکیده ← چیپ ← پنجره‌ی اصطلاح ← «چکیده‌های مرتبط» ← ردیف چکیده (پنجره‌ی چکیده با چیپ‌ها)"""
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelector('[data-sheet=term-full]')?.remove()")
    p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)

BTN = """()=>{const bt=document.querySelector('.sheet-overlay[data-sheet="1"] [data-sheet-full]'),b=bt.getBoundingClientRect(),eyes=[...bt.querySelectorAll('.eyes')];
  const pu=bt.querySelector('.eye-pupil'),cs=getComputedStyle(pu);
  return {txt:bt.querySelector('.sheet-full-txt').innerText.trim(), w:b.width, h:b.height, n:eyes.length, cls:bt.className, dur:cs.animationDuration, name:cs.animationName, lidDur:getComputedStyle(bt.querySelector('.eye-lid')).animationDuration,
          over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""
CARD = """(sel)=>{const ov=document.querySelector(sel), c=ov.querySelector('.term-card'); if(!c) return null;
  const q=s=>c.querySelector(s);
  return {en:q('.term-en')?.textContent.trim(), fa:q('.term-fa')?.textContent.trim(), usage:q('.card-section-content.en')?.textContent.replace(/\\s+/g,' ').trim(),
    badges:[...c.querySelectorAll('.card-badges .badge')].map(x=>x.textContent.trim()).join('|'), meaning:q('.fc-meaning')?.textContent.replace(/\\s+/g,' ').trim()||'',
    headFull:!!q('.card-header-full'), tools:!!c.querySelector('.fc-tools, .term-full-tools, .fc-pill, [data-tf-speak], .fc-speak'), reviewBox:/مرور:|آخرین:/.test(c.textContent),
    fcMeaningMain:!!q('.fc-meaning-main'), ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        # ---- مردمک ×۳ ----
        b = p.evaluate(BTN)
        ok(b['txt'] == 'مشاهده کامل چکیده' and b['n'] == 2, f'{T}: fact button text + two eyes intact')
        ok(b['dur'] == '1.25s' and b['name'] == 'sheet-pupil-look-v', f'{T}: pupil animation is 1.25s (V6.5.4.18: 20% slower than 1s): {b["dur"]} {b["name"]}')
        ok(b['lidDur'] == '1.4s', f'{T}: eyelid animation now follows the pupil (V6.5.4.18: 1.4s): {b["lidDur"]}')
        # مردمک در ~۱ ثانیه چپ و راست می‌رود و برمی‌گردد
        p.evaluate("()=>{const e=document.querySelector('.sheet-overlay[data-sheet=\"1\"] .eye-pupil'); e.style.animation='none'; void e.getBoundingClientRect(); e.style.animation=''}")
        xs = []
        for i in range(36):   # V6.5.4.18: مردمک ۱٫۲۵s (+۰٫۳۵s تأخیر) — نمونه‌گیری تا ≈۲ثانیه
            xs.append(p.evaluate("()=>{const e=document.querySelector('.sheet-overlay[data-sheet=\"1\"] .eyes'),b=e.querySelector('.eye-ball').getBoundingClientRect(),u=e.querySelector('.eye-iris').getBoundingClientRect();return u.left+u.width/2-(b.left+b.width/2)}"))
            p.wait_for_timeout(50)
        mn, mx = min(xs), max(xs)
        ok(mn < -1 and mx > 1 and abs(xs[-1]) < 0.6, f'{T}: pupil goes left and right and settles within ~1.7s (min {mn:.1f}, max {mx:.1f}, end {xs[-1]:.1f})')
        p.screenshot(path=f'{SHOTS}/fact-{fn}.png')

        # ---- کلیک چیپ ← کارت اصطلاح داخل پنجره ----
        chips = p.query_selector_all('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip:not(.is-current)')
        ok(len(chips) >= 1, f'{T}: fact window has related term chips ({len(chips)})')
        tid = chips[0].get_attribute('data-term'); chip_en = chips[0].inner_text().strip()
        chips[0].click(); p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card', timeout=6000); p.wait_for_timeout(500)
        ok(p.query_selector('[data-sheet="term-full"]') is None, f'{T}: no term-list window / no navigation — card opens inside the sheet')
        sc = p.evaluate(CARD, '.sheet-overlay[data-kind="termcard"]')
        ok(sc['en'] == chip_en and sc['headFull'], f'{T}: card is for the clicked term ({sc["en"]}) with the list-window header')
        ok(not sc['tools'] and not sc['reviewBox'], f'{T}: NO review/last box and NO 3 bottom buttons (speaker/related/flag)')
        ok(not sc['fcMeaningMain'] and sc['ow'] <= 0, f'{T}: no translation block above definition; no page overflow')
        bt = p.evaluate(BTN)
        ok(bt['txt'] == 'مشاهده کامل اصطلاح' and bt['n'] == 2, f'{T}: «مشاهده کامل اصطلاح» button with the same two eyes')
        ok(abs(bt['w'] - b['w']) < 1.5 and abs(bt['h'] - b['h']) < 1.5 and bt['cls'] == b['cls'], f'{T}: same size & classes as «مشاهده کامل چکیده» ({bt["w"]:.0f}×{bt["h"]:.0f} vs {b["w"]:.0f}×{b["h"]:.0f})')
        ok(bt['dur'] == '1.25s', f'{T}: new button eyes use the same 1.25s pupil animation')
        crumbs = p.evaluate("()=>[...document.querySelectorAll('.sheet-overlay[data-sheet=\"1\"] .sheet-crumbs .crumb')].map(x=>x.textContent.trim())")
        ok(len(crumbs) >= 2 and crumbs[-1].startswith('اصطلاح') and any(c.startswith('چکیده') for c in crumbs[:-1]), f'{T}: breadcrumb path {crumbs}')
        p.screenshot(path=f'{SHOTS}/termcard-{fn}.png')
        # مقایسه با پنجره‌ی لیست اصطلاحات: همان محتوا (بدون بخش‌های حذف‌شده)
        # برگشت با مسیر
        p.click('.sheet-overlay[data-sheet="1"] .sheet-crumbs button.crumb:last-of-type'); p.wait_for_timeout(300)
        # آخرین crumb-قابل‌کلیک ممکن است چکیده باشد؛ اطمینان: دوباره چیپ
        if not p.query_selector('.sheet-overlay[data-sheet="1"] [data-sheet-full]'): p.wait_for_timeout(300)
        # ---- کلیک «مشاهده کامل اصطلاح» ← لیست اصطلاحات + پنجره‌ی همان اصطلاح ----
        p.wait_for_selector('.sheet-overlay[data-sheet="1"]')
        top = p.evaluate("()=>document.querySelector('.sheet-overlay[data-sheet=\"1\"]').dataset.kind")
        if top != 'termcard':
            p.click(f'.sheet-overlay[data-sheet="1"] .sheet-body .term-chip[data-term="{tid}"]'); p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card'); p.wait_for_timeout(400)
        p.click('.sheet-overlay[data-kind="termcard"] [data-sheet-full]')
        p.wait_for_selector('[data-sheet="term-full"] .term-card', timeout=8000); p.wait_for_timeout(700)
        ok(p.query_selector('.sheet-overlay[data-sheet="1"]') is None, f'{T}: path windows closed after «مشاهده کامل اصطلاح»')
        ok('study/physio1' in p.url.split('#')[1], f'{T}: navigated to the study page of the term ({p.url.split("#")[1]})')
        ok(p.evaluate("()=>localStorage.getItem('vet-study-mode')") == 'list' and p.query_selector('.term-list .term-row') is not None, f'{T}: terms LIST mode (rows visible behind the window)')
        lc = p.evaluate(CARD, '[data-sheet="term-full"]')
        ok(lc['en'] == chip_en, f'{T}: list window opened for the same term ({lc["en"]})')
        ok(lc['fa'] == sc['fa'] and lc['usage'] == sc['usage'] and lc['badges'] == sc['badges'] and lc['meaning'] == sc['meaning'], f'{T}: sheet card content == list-window card content (fa/usage/badges/meaning)')
        ok(lc['tools'] and lc['reviewBox'], f'{T}: (unchanged) list-window card still has review box + 3 buttons')
        p.screenshot(path=f'{SHOTS}/list-window-{fn}.png')
        ok(not s.errors, f'{T}: no console/page errors {s.errors[:2]}')

    # ---- «مشاهده کامل چکیده» هنوز درست کار می‌کند (همان handler تغییر کرد) ----
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        p.click('.sheet-overlay[data-sheet="1"] [data-sheet-full]'); p.wait_for_timeout(1200)
        ok('#/facts/' in p.url and p.query_selector('.sheet-overlay[data-sheet="1"]') is None, f'{T}: «مشاهده کامل چکیده» still goes to the facts list ({p.url.split("#")[1]})')
        ok(not s.errors, f'{T}: no errors after fact full button {s.errors[:2]}')

print(f'\nscreenshots: {SHOTS}')
if _fails:
    print(f'\n{len(_fails)} FAILED'); sys.exit(1)
print('\nALL PASSED')
