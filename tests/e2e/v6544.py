"""E2E مخصوص V6.5.4.4 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط صفحه‌هایی که تغییر کرده‌اند:
۸) چیپ اصطلاحِ پایین پنجره‌ی چکیده ← همان پنجره‌ی اصطلاح در «لیست»؛ ۹) چشم‌های عمودی 👀 نزدیک متن؛ ۱۰) «مشکل‌دار» سمت راست برچسب نوع (پشت فلش‌کارت).
اجرا: python3 tests/e2e/v6544.py"""
import sys, os, json, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V6544_SHOTS', tempfile.mkdtemp(prefix='v6544-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

def open_fact_sheet(p):
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelectorAll('[data-sheet=term-full],[data-sheet=full]').forEach(e=>e.remove())")
    p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)

for tag, mobile in (('mobile', True), ('desktop', False)):
  for theme in ('dark', 'light'):
    T = f'{tag}/{theme}'
    with Session(mobile=mobile) as s:
        p = s.page
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p.goto(s.base + '/index.html#/'); p.wait_for_selector('main.content', timeout=8000)
        open_fact_sheet(p)
        # ---- ۹: چشم‌ها ----
        ey = p.evaluate("""()=>{const bt=document.querySelector('[data-sheet-full]'),bb=bt.getBoundingClientRect(),eyes=[...bt.querySelectorAll('.eyes')],bl=eyes.map(x=>x.querySelector('.eye-ball').getBoundingClientRect()),er=eyes.map(x=>x.getBoundingClientRect()),r=document.createRange();r.selectNodeContents(bt.querySelector('.sheet-full-txt'));const t=r.getBoundingClientRect();
          const left=er.filter(x=>x.right<=t.left+2),right=er.filter(x=>x.left>=t.right-2);
          return {n:eyes.length,w:bl.map(b=>+b.width.toFixed(1)),h:bl.map(b=>+b.height.toFixed(1)),gl:left.length?t.left-Math.max(...left.map(x=>x.right)):null,gr:right.length?Math.min(...right.map(x=>x.left))-t.right:null,cx:(bb.left+bb.right)/2,mid:(Math.min(...er.map(x=>x.left))+Math.max(...er.map(x=>x.right)))/2,btnW:bb.width,txt:bt.querySelector('.sheet-full-txt').innerText,over:document.documentElement.scrollWidth-document.documentElement.clientWidth,
          pupil:getComputedStyle(bt.querySelector('.eye-pupil')).animationName}}""")
        ok(ey['n'] == 2 and all(h > w * 1.4 for w, h in zip(ey['w'], ey['h'])), f'{T}: (9) two vertical oval eyes like 👀, w×h {ey["w"]} × {ey["h"]}')
        ok(ey['gl'] is not None and ey['gr'] is not None and 3 <= ey['gl'] <= 9 and 3 <= ey['gr'] <= 9, f'{T}: (9) small gap eye↔text on both sides: {ey["gl"]} / {ey["gr"]}')
        ok(abs(ey['cx'] - ey['mid']) < 1.5, f'{T}: (9) eyes+text centred in the button')
        ok(ey['txt'].strip() == 'مشاهده کامل چکیده' and ey['over'] <= 0, f'{T}: (9) text intact, no horizontal overflow')
        ok(ey['pupil'] == 'sheet-pupil-look-v', f'{T}: (9) pupil animation present')
        xs = []
        for i in range(34):
            xs.append(p.evaluate("""()=>{const e=document.querySelector('.sheet-full-btn .eyes');const b=e.querySelector('.eye-ball').getBoundingClientRect(),u=e.querySelector('.eye-iris').getBoundingClientRect();return [u.left+u.width/2-(b.left+b.width/2),u.left>=b.left-0.2&&u.right<=b.right+0.2]}"""))
            p.wait_for_timeout(100)
        ok(all(x[1] for x in xs), f'{T}: (9) iris never leaves the eye white while moving')
        dx = [x[0] for x in xs]; ok(min(dx) < -1 and max(dx) > 1 and abs(dx[-1]) < .3, f'{T}: (9) pupil looks left/right then centres')
        p.screenshot(path=f'{SHOTS}/eyes-{tag}-{theme}.png')
        # ---- ۸: چیپ ← همان پنجره‌ی لیست ----
        ok(p.evaluate("()=>document.querySelectorAll('.sheet .term-chip[disabled]').length") == 1, f'{T}: (8) only the origin term chip is inert (V6.5.4.18)')
        chip = p.query_selector('.sheet .term-chip:not(.is-current)'); tid = chip.get_attribute('data-term'); chip.click()
        # V6.5.4.15 (بند ۱۱): چیپ اول کارت اصطلاح را داخل همین پنجره باز می‌کند؛ «مشاهده کامل اصطلاح» همان مسیر قبلی (لیست + پنجره‌ی کارت) را می‌رود
        p.wait_for_selector('.sheet-overlay[data-kind="termcard"] [data-sheet-full]', timeout=6000); p.wait_for_timeout(400)
        p.click('.sheet-overlay[data-kind="termcard"] [data-sheet-full]')
        p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(600)
        ok(p.query_selector('.sheet-overlay[data-sheet="1"]') is None, f'{T}: (8) path window closed')
        ok('/terms/' in p.url or 'terms' in p.url or p.query_selector('[data-term-list]') is not None, f'{T}: (8) terms page, route {p.url.split("#")[1]}')
        ok(p.query_selector('[data-term-list]') is not None, f'{T}: (8) terms list mode behind the card window')
        a = p.evaluate("()=>document.querySelector('[data-sheet=term-full]').innerText")
        p.screenshot(path=f'{SHOTS}/chip-window-{tag}-{theme}.png')
        p.keyboard.press('Escape'); p.wait_for_timeout(500)
        p.click(f'.term-row[data-term-open="{tid}"]'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(600)
        b = p.evaluate("()=>document.querySelector('[data-sheet=term-full]').innerText")
        ok(a == b and len(a) > 3, f'{T}: (8) identical window to clicking the term in the list ({a[:25]!r})')
        ok(not s.errors, f'{T}: no page errors {s.errors}')
    # ---- ۱۰: برچسب مشکل‌دار ----
    with Session(mobile=mobile) as s:
        p = s.page
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('.flashcard', timeout=8000); p.wait_for_timeout(700)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
        ok(p.evaluate("()=>document.querySelectorAll('.flashcard-back .fc-labels .badge.problem').length") == 0, f'{T}: (10) normal term has no problem label')
        p.keyboard.press('3'); p.wait_for_timeout(500)
        d = json.loads(p.evaluate("()=>localStorage.getItem('dexieShim:VetLearningDB:states')"))
        for k, v in d['rows']: v['isProblem'] = True
        p.evaluate("(r)=>localStorage.setItem('dexieShim:VetLearningDB:states', r)", json.dumps(d))
        p.reload(); p.wait_for_selector('.flashcard'); p.wait_for_timeout(700)
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(700)
        bd = p.evaluate("""()=>[...document.querySelectorAll('.flashcard-back .fc-labels .badge')].map(x=>{const r=x.getBoundingClientRect();return {c:x.className,t:x.innerText.trim(),l:r.left,r:r.right,top:r.top}})""")
        ok(len(bd) == 2 and 'problem' in bd[1]['c'] and 'problem' not in bd[0]['c'] and bd[0]['r'] <= bd[1]['l'] + .5 and abs(bd[0]['top'] - bd[1]['top']) < 4,
           f'{T}: (10) «مشکل‌دار» is to the RIGHT of the type label on one row {[(x["t"], round(x["l"]), round(x["r"])) for x in bd]}')
        tools = p.evaluate("()=>{const t=document.querySelector('.flashcard-back .fc-tools');const l=document.querySelector('.flashcard-back .fc-labels').getBoundingClientRect();const r=t?t.getBoundingClientRect():null;return r?[(l.right<=r.left+.5||l.bottom<=r.top+.5)?0:l.right-r.left,document.documentElement.scrollWidth-document.documentElement.clientWidth]:null}")
        ok(tools is not None and tools[0] == 0 and tools[1] <= 0, f'{T}: (10) labels do not collide with the icon drawer, no overflow {tools}')
        p.screenshot(path=f'{SHOTS}/problem-{tag}-{theme}.png')
        ok(not s.errors, f'{T}: no page errors (10) {s.errors}')
print('screens:', SHOTS)
print('FAILED' if _fails else 'ALL PASS', len(_fails))
sys.exit(1 if _fails else 0)
