"""E2E مخصوص V6.5.4.18 (Chromium، موبایل ۳۹۰ و ۳۶۰ و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده:
بند ۲) صفحه‌ی هدف‌گذاری: واحد کادر عدد ۲۵٪ کوچک‌تر و نزدیک‌تر به لبه‌ی چپ؛ هم‌خط‌بودن «تعداد»/عدد و واحد؛
        پاک‌شدن عدد با کلیک دوباره داخل کادر (بیرون‌رفتن از کادر ← کلیک دوباره)؛ وسط‌چین بودن متن دروپ‌داون‌های «نوع مطالعه» و «بازه»
بند ۵) پنجره‌ی چکیده/اصطلاح مرتبط: مردمک ۲۰٪ کندتر؛ پلک بلافاصله بعد از وسط‌رسیدن مردمک؛
        اصطلاحِ مبدأ (که از آن به چکیده رسیده‌ایم) در ردیف اصطلاح‌های مرتبط غیرقابل‌کلیک و متمایز است؛ بقیه‌ی چیپ‌ها کار می‌کنند
اجرا: python3 tests/e2e/v65418.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65418_SHOTS', tempfile.mkdtemp(prefix='v65418-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

FA = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
def pick(p, dd, val):
    p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd="{dd}"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(750)
def opts(p, dd): return p.evaluate("(d)=>[...document.querySelectorAll(`[data-vdd=${d}] .vdd-opt`)].map(o=>o.dataset.value)", dd)
def val(p): return p.input_value('[data-gf-input]')

# ---------------------------------------------------------------- بند ۲: هدف‌گذاری
GEO = """(id)=>{const d=document.querySelector(`[data-vdd=${id}]`), b=d.querySelector('.vdd-btn').getBoundingClientRect(), l=d.querySelector('.vdd-label'),
  r=document.createRange(); r.selectNodeContents(l); const t=r.getBoundingClientRect(), c=d.querySelector('.vdd-chev').getBoundingClientRect();
  const overlap=!(t.right<=c.left||t.left>=c.right||t.bottom<=c.top||t.top>=c.bottom);
  return {boxC:(b.left+b.right)/2, textC:(t.left+t.right)/2, overlap, label:l.textContent.trim(), over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""
NUM = """()=>{const nb=document.querySelector('[data-gf-numbox]'), w=nb.querySelector('.gf-unit-w'), u=nb.querySelector('[data-gf-unit]'), g=nb.querySelector('[data-gf-grow]'),
  nbr=nb.getBoundingClientRect(), ur=u.getBoundingClientRect(), wr=w.getBoundingClientRect(), gr=g.getBoundingClientRect();
  const gs=getComputedStyle(g,'::after'), ws=getComputedStyle(w), us=getComputedStyle(u);
  return {unitFs:parseFloat(us.fontSize), gap:ur.left-nbr.left, wFs:parseFloat(ws.fontSize), wLh:ws.lineHeight, gFs:parseFloat(gs.fontSize), gLh:gs.lineHeight,
    dy:(wr.top+wr.bottom)/2-(gr.top+gr.bottom)/2, inline:us.display, pos:us.position, ur:ur.right, over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""

VIEWS = ((True, 390, 'dark', 'mobile390/dark'), (True, 390, 'light', 'mobile390/light'), (True, 360, 'dark', 'mobile360/dark'), (False, 1200, 'dark', 'desktop/dark'), (False, 1200, 'light', 'desktop/light'))
for mobile, vw, theme, tag in VIEWS:
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        s.page.set_viewport_size({'width': vw, 'height': 800})
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700)
        pick(p, 'gfKind', 'terms'); pick(p, 'gfMode', 'items'); pick(p, 'gfPeriod', 'daily'); p.wait_for_timeout(400)
        p.fill('[data-gf-input]', ''); p.wait_for_timeout(100)

        # ---- واحد: ۲۵٪ کوچک‌تر، نزدیک‌تر به لبه‌ی چپ، هم‌خط (حالت «تعداد») ----
        n = p.evaluate(NUM)
        ok(abs(n['unitFs'] - 12.9375) < .05, f'{T} unit font 25% smaller (17.25 → 12.9375): {n["unitFs"]}')
        ok(abs(n['gap'] - 6) < 1.5, f'{T} unit closer to the left edge (was 12px): {n["gap"]:.1f}px')
        ok(abs(n['wFs'] - n['gFs']) < .05 and n['wLh'] == n['gLh'] and abs(n['wFs'] - 20.7) < .1, f'{T} unit sits in a line box of the SAME size/line-height as «تعداد» ({n["wFs"]}/{n["gFs"]}, {n["wLh"]}) → one baseline')
        ok(abs(n['dy']) < .6, f'{T} that line box is vertically centred with the «تعداد» box (dy {n["dy"]:.2f}px)')
        ok(n['inline'] == 'inline' and n['pos'] == 'relative', f'{T} unit is an inline run inside the line box (baseline-aligned): {n["inline"]}/{n["pos"]}')
        # ---- حالت عدد ----
        p.fill('[data-gf-input]', '۱۲۳'); p.wait_for_timeout(150)
        n2 = p.evaluate(NUM)
        ok(abs(n2['wFs'] - 28.8) < .1 and abs(n2['gFs'] - 28.8) < .1 and abs(n2['dy']) < .6, f'{T} with a number: unit line box 28.8px like the digits, centred (dy {n2["dy"]:.2f})')
        ok(n2['over'] <= 0, f'{T} no horizontal overflow')
        # پیکسل: «تعداد» و واحد روی یک خط پایه — پایین‌ترین ردیف جوهرِ بدنه‌ی حروف («تعداد» ← بدنه‌ی «د»، «اصطلاح» ← بدنه‌ی «ا/ص») تفاوت چشمگیر نداشته باشد
        p.fill('[data-gf-input]', ''); p.wait_for_timeout(100)
        p.screenshot(path=f'{SHOTS}/num-empty-{fn}.png', clip=p.locator('[data-gf-numbox]').bounding_box())
        p.fill('[data-gf-input]', '۱۲'); p.wait_for_timeout(100)
        p.screenshot(path=f'{SHOTS}/num-filled-{fn}.png', clip=p.locator('[data-gf-numbox]').bounding_box())

        # ---- متن دروپ‌داون‌های «نوع مطالعه» و «بازه» وسط‌چین (و روی فلش نمی‌افتد) ----
        for dd in ('gfMode', 'gfPeriod'):
            for v in opts(p, dd):
                pick(p, dd, v)
                g = p.evaluate(GEO, dd)
                ok(abs(g['boxC'] - g['textC']) < 1.2 and not g['overlap'], f'{T} {dd}={g["label"]}: text centred in its rectangle ({g["textC"]:.1f} vs {g["boxC"]:.1f}) and clear of the chevron')
        pick(p, 'gfMode', 'items'); pick(p, 'gfPeriod', 'daily')
        p.screenshot(path=f'{SHOTS}/goals-{fn}.png')

        # ---- کلیک دوباره داخل کادر عدد ← عدد پاک می‌شود ----
        p.fill('[data-gf-input]', '۴۵'); p.wait_for_timeout(100)
        ok(val(p) == '۴۵', f'{T} typed 45')
        p.click('.goals-page .page-title'); p.wait_for_timeout(150)           # بیرون از کادر: چشمک‌زن می‌رود
        ok(p.evaluate("()=>document.activeElement?.matches?.('[data-gf-input]')") is False, f'{T} caret left the box')
        ok(val(p) == '۴۵', f'{T} number stays while the box is not focused')
        p.click('[data-gf-input]'); p.wait_for_timeout(150)
        ok(val(p) == '', f'{T} clicking inside again erases the old number (got «{val(p)}»)')
        ok(p.evaluate("()=>document.querySelector('[data-gf-numbox]').classList.contains('is-empty') && document.querySelector('[data-gf-grow]').dataset.v === 'تعداد'"), f'{T} placeholder «تعداد» is back, box width recomputed')
        p.keyboard.type('۶'); p.wait_for_timeout(100)
        ok(val(p) == '۶', f'{T} user can type the new number straight away ({val(p)})')
        # کلیک دوم در همان فوکوس (بدون ترک کادر) چیزی پاک نمی‌کند
        p.click('[data-gf-input]'); p.wait_for_timeout(100)
        ok(val(p) == '۶', f'{T} clicking again while still focused does NOT erase')
        # ترک با Tab و برگشتن
        p.keyboard.press('Tab'); p.wait_for_timeout(100); p.focus('[data-gf-input]'); p.wait_for_timeout(100)
        ok(val(p) == '', f'{T} Tab away and back also clears')
        # ترک فوکوس فقط به‌خاطر پنجره/تب پس‌زمینه ← عدد می‌ماند
        p.fill('[data-gf-input]', '۸'); p.wait_for_timeout(80)
        p.evaluate("()=>{const i=document.querySelector('[data-gf-input]'); const hf=document.hasFocus; document.hasFocus=()=>false; i.blur(); document.hasFocus=hf}")
        p.wait_for_timeout(80); p.focus('[data-gf-input]'); p.wait_for_timeout(100)
        ok(val(p) == '۸', f'{T} focus lost only because the window went to background → number kept')
        # ذخیره هنوز کار می‌کند
        p.fill('[data-gf-input]', '۹'); p.click('[data-gf-save]'); p.wait_for_timeout(500)
        ok(p.query_selector('[data-gf-save].done') is not None, f'{T} saving still works after the new behaviour')
        # عدد ثبت‌شده با بازه‌ی همان شیوه prefill می‌شود و با اولین کلیک پاک می‌شود
        pick(p, 'gfPeriod', 'weekly'); pick(p, 'gfPeriod', 'daily')
        ok(val(p) == '۹', f'{T} stored goal is prefilled when the same period/mode is picked ({val(p)})')
        p.click('[data-gf-input]'); p.wait_for_timeout(120)
        ok(val(p) == '', f'{T} the prefilled stored number is erased by the first click (fast change)')
        ok(not s.errors, f'{T} no console errors {s.errors[:2]}')

# ---------------------------------------------------------------- بند ۵: چشم‌ها و اصطلاح مبدأ
def open_fact_sheet(p):
    """لیست چکیده‌ها ← چکیده ← چیپ ← پنجره‌ی اصطلاح ← «چکیده‌های مرتبط» ← ردیف چکیده (پنجره‌ی چکیده با چیپ‌ها)؛ اصطلاح مبدأ = همان اصطلاحِ کلیک‌شده"""
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelector('[data-sheet=term-full]')?.remove()")
    p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)

EYES = """()=>new Promise(res=>{
  const ov=document.querySelector('.sheet-overlay[data-sheet="1"]'), pu=ov.querySelector('.eye-pupil'), lid=ov.querySelector('.eye-lid');
  const an=document.getAnimations().filter(a=>a.effect&&a.effect.target&&(a.effect.target===pu||a.effect.target===lid)).map(a=>({name:a.animationName,dur:a.effect.getComputedTiming().duration,delay:a.effect.getComputedTiming().delay}));
  pu.style.animation='none'; lid.style.animation='none'; void pu.getBoundingClientRect(); pu.style.animation=''; lid.style.animation='';
  const t0=performance.now(); let lastMove=0, blink=null, blinkEnd=null, minX=0, maxX=0;
  (function f(){ const t=performance.now()-t0; const x=new DOMMatrix(getComputedStyle(pu).transform).m41; minX=Math.min(minX,x); maxX=Math.max(maxX,x);
    if(Math.abs(x)>0.08) lastMove=t; const o=parseFloat(getComputedStyle(lid).opacity); if(blink===null&&o>0.5) blink=t; if(blink!==null&&blinkEnd===null&&o<0.5) blinkEnd=t;
    if(t<2600) requestAnimationFrame(f); else res({an,lastMove,blink,blinkEnd,minX,maxX}); })()})"""
CHIP = """(c)=>{const cs=getComputedStyle(c); return {cls:c.className, dis:c.disabled, aria:c.getAttribute('aria-disabled'), bs:cs.borderTopStyle, pe:cs.pointerEvents, cur:cs.cursor, color:cs.color, bg:cs.backgroundColor, op:cs.opacity, txt:c.textContent.trim()}}"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)

        # ---- چشم‌ها ----
        e = p.evaluate(EYES)
        names = {a['name']: a for a in e['an']}
        ok(len(e['an']) >= 2 and any('pupil' in k for k in names) and all(abs(a['dur'] - 1250) < 1 for k, a in names.items() if 'pupil' in k), f'{T} pupil animation 1.25s (20% slower than 1s): {[(a["name"], a["dur"]) for a in e["an"]]}')
        ok(all(abs(a['dur'] - 1400) < 1 for k, a in names.items() if 'blink' in k) and any('blink' in k for k in names), f'{T} eyelid animation 1.4s, own keyframes (not the old 3s one)')
        ok(e['minX'] < -1 and e['maxX'] > 1, f'{T} pupil still goes left and right (min {e["minX"]:.1f}, max {e["maxX"]:.1f})')
        gap = (e['blink'] - e['lastMove']) / 1000 if e['blink'] and e['lastMove'] else None
        ok(gap is not None and -0.05 <= gap <= 0.25 and e['blink'] < 1800, f'{T} blink starts right after the pupil is back in the middle (pupil done {e["lastMove"]:.0f}ms, blink {e["blink"]:.0f}ms; gap {gap}s; old gap ≈1.8s)')
        ok(e['blinkEnd'] and e['blinkEnd'] - e['blink'] < 450, f'{T} blink itself is short ({e["blinkEnd"]-e["blink"]:.0f}ms)')

        # ---- اصطلاح مبدأ ----
        crumbs = p.evaluate("()=>[...document.querySelectorAll('.sheet-overlay[data-sheet=\"1\"] .sheet-crumbs .crumb')].map(x=>x.textContent.trim())")
        ok(len(crumbs) == 2 and crumbs[0].startswith('اصطلاح') and crumbs[1].startswith('چکیده'), f'{T} path = term → fact {crumbs}')
        origin_en = crumbs[0].replace('اصطلاح', '', 1).strip()
        cur = p.query_selector_all('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip.is-current')
        oth = p.query_selector_all('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip:not(.is-current)')
        ok(len(cur) == 1 and len(oth) >= 1, f'{T} exactly one inert chip (the origin) + {len(oth)} normal chips')
        c = p.evaluate(CHIP, cur[0]); o = p.evaluate(CHIP, oth[0])
        ok(c['txt'] == origin_en, f'{T} the inert chip IS the origin term ({c["txt"]} = {origin_en})')
        ok(c['dis'] and c['aria'] == 'true' and c['pe'] == 'none' and c['cur'] == 'not-allowed', f'{T} origin chip is disabled/aria-disabled, no pointer events, not-allowed cursor')
        ok(c['bs'] == 'dashed' and o['bs'] != 'dashed', f'{T} visually different: dashed border vs {o["bs"]}')
        ok(c['color'] != o['color'] and c['bg'] != o['bg'] and not o['dis'], f'{T} different colour/background from normal chips (light & dark): {c["color"]} / {o["color"]}')
        p.screenshot(path=f'{SHOTS}/origin-chip-{fn}.png')
        # کلیک روی آن هیچ پنجره‌ای باز نمی‌کند
        n0 = p.evaluate("()=>document.querySelectorAll('.sheet-overlay').length")
        cur[0].click(force=True); p.wait_for_timeout(500)
        st = p.evaluate("()=>({n:document.querySelectorAll('.sheet-overlay').length, term:!!document.querySelector('[data-sheet=term-full]'), card:!!document.querySelector('.sheet-overlay[data-kind=termcard]'), cr:[...document.querySelectorAll('.sheet-overlay[data-sheet=\"1\"] .sheet-crumbs .crumb')].map(x=>x.textContent.trim())})")
        ok(st['n'] == n0 and not st['term'] and not st['card'] and st['cr'] == crumbs, f'{T} clicking the origin chip opens nothing (windows {st["n"]}, path unchanged)')
        # Enter/Space روی آن (با Tab نمی‌رسد) و دوبار کلیک
        p.keyboard.press('Enter'); cur[0].dblclick(force=True); p.wait_for_timeout(300)
        ok(p.evaluate("()=>!document.querySelector('.sheet-overlay[data-kind=termcard]') && !document.querySelector('[data-sheet=term-full]')"), f'{T} double-click / Enter also open nothing')
        # چیپ‌های دیگر هنوز کار می‌کنند
        tid = oth[0].get_attribute('data-term'); oth[0].click()
        p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card', timeout=6000); p.wait_for_timeout(300)
        ok(p.query_selector('.sheet-overlay[data-kind="termcard"]') is not None, f'{T} another chip ({tid}) still opens its term card')
        # پنجره‌ی کارت: چیپی از مبدأ در آن نیست؛ برگشت با مسیر ← پنجره‌ی چکیده؛ چیپ مبدأ هنوز بی‌اثر
        cr2 = p.evaluate("()=>[...document.querySelectorAll('.sheet-overlay[data-sheet=\"1\"] .sheet-crumbs .crumb')].map(x=>x.textContent.trim())")
        ok(len(cr2) == 3 and cr2[2].startswith('اصطلاح'), f'{T} path now term → fact → term card {cr2}')
        p.click('.sheet-overlay[data-sheet="1"] .sheet-crumbs [data-sheet-jump="1"]'); p.wait_for_timeout(400)
        ok(p.evaluate("()=>document.querySelectorAll('.sheet-overlay[data-sheet=\"1\"] .term-chip.is-current').length") == 1, f'{T} back to the fact window: origin chip is still the only inert one')
        ok(not s.errors, f'{T} no console errors {s.errors[:2]}')

print('screenshots:', SHOTS)
if _fails:
    print(f'\n{len(_fails)} FAILED'); [print(' -', f) for f in _fails]; sys.exit(1)
print('\nALL PASSED')
