"""E2E for V6.5.4.21 (Chromium, mobile + desktop, dark + light) - ONLY the changed part (item 7: floating «بازگشت به پیوندها» button on the
«مشاهده کامل چکیده / اصطلاح» windows):
 - not there at the moment of the click; then enters (right side, bottom edge at 25% of the viewport height), icon in a circle on the RIGHT, text on the LEFT
 - the text stays open for 3 s (after the entrance), then collapses like a drawer: only the circle remains
 - click (open or collapsed) goes back to EXACTLY the links window (same path, same page) - fact path, term path, and with the full window that was under it
 - it disappears with its window (Esc), and never shows for a normal fact open from the list
run: python3 tests/e2e/v65421.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65421_SHOTS', tempfile.mkdtemp(prefix='v65421-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

# records every data-state change of the button with timestamps (performance.now)
REC = """()=>{window.__fab={log:[],t0:performance.now()}; const note=()=>{const f=document.querySelector('.back-links-fab'); const st=f?f.dataset.state:null; const L=window.__fab.log; if(!L.length||L[L.length-1].s!==st) L.push({s:st,t:performance.now()-window.__fab.t0});};
  new MutationObserver(note).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-state']}); note();}"""
# زمان‌ها داخل خود صفحه ثبت می‌شوند (کلیک، آمدن پنجره‌ی کامل، آمدن دکمه) تا کندی رفت‌وبرگشت Playwright اثر نگذارد
ARM = """(win)=>{const T=window.__arm={click:null,win:null,fab:null};
  addEventListener('click',e=>{if(T.click===null&&e.target.closest('[data-sheet-full]'))T.click=performance.now()},true);
  const see=()=>{if(T.win===null&&document.querySelector(win))T.win=performance.now(); if(T.fab===null&&document.querySelector('.back-links-fab'))T.fab=performance.now();};
  new MutationObserver(see).observe(document.documentElement,{childList:true,subtree:true}); see();}"""
def came_after(t):
    """دکمه دست‌کم ۶۰ms بعد از کلیک (ادعای قبلی) و ۲۵۰ms بعد از خود پنجره (ENTER_DELAY_MS=260) آمده باشد"""
    return None not in t.values() and t['fab'] - t['click'] >= 60 and t['fab'] - t['win'] >= 250
def gaps(t):
    return 'missing %s' % t if None in t.values() else 'click→button %.0fms, window→button %.0fms' % (t['fab'] - t['click'], t['fab'] - t['win'])
GEOM = """()=>{const f=document.querySelector('.back-links-fab'); if(!f) return null; const R=e=>e.getBoundingClientRect(), fr=R(f), o=R(f.querySelector('.blf-orb')), l=R(f.querySelector('.blf-label')), cs=getComputedStyle(f), os=getComputedStyle(f.querySelector('.blf-orb'));
  return {state:f.dataset.state, vw:innerWidth, vh:innerHeight, fr:{l:fr.left,r:fr.right,t:fr.top,b:fr.bottom,w:fr.width,h:fr.height}, orb:{l:o.left,r:o.right,w:o.width,h:o.height,rad:os.borderRadius, bg:os.backgroundImage.slice(0,40)}, label:{l:l.left,r:l.right,w:l.width},
   rad:parseFloat(cs.borderTopLeftRadius), bg:cs.backgroundColor, text:f.textContent.trim(), aria:f.getAttribute('aria-label'), z:cs.zIndex, hasPath:!!f.querySelector('.blf-ico path'), pos:cs.position}}"""
SHEET = """()=>{const o=document.querySelector('.sheet-overlay[data-sheet="1"]'); return o?{kind:o.dataset.kind, crumbs:[...o.querySelectorAll('.sheet-crumbs .crumb')].map(c=>c.textContent.trim()).join('>')}:null}"""
WINS = """()=>[...document.querySelectorAll('.sheet-overlay')].map(o=>o.dataset.sheet+(o.dataset.fid?':'+o.dataset.fid:'')+(o.dataset.tid?':'+o.dataset.tid:''))"""

def open_fact_sheet(p):
    """facts list → fact → term chip → term window → «related facts» → fact row (links window with crumbs)"""
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelectorAll('[data-sheet=term-full],[data-sheet=full]').forEach(e=>e.remove())")
    p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')

    # ===== A) fact path: «مشاهده کامل چکیده» =====
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        ok(p.query_selector('.back-links-fab') is None, f'{T} before the click there is no button')
        h0 = p.url.split('#')[1]; sh0 = p.evaluate(SHEET)
        p.evaluate(REC)
        p.evaluate(ARM, '.sheet-overlay[data-sheet="full"]')
        p.click('.sheet-overlay[data-sheet="1"] [data-sheet-full]')
        p.wait_for_selector('.back-links-fab', timeout=3000)
        t_arm = p.evaluate("()=>window.__arm")
        ok(came_after(t_arm), f'{T} right after the click the button is NOT there yet (it comes in after the window) [{gaps(t_arm)}]')
        p.wait_for_timeout(1000)   # entrance finished, open
        g = p.evaluate(GEOM)
        ok(g['state'] == 'open', f'{T} state after entrance = open ({g["state"]})')
        ok(g['pos'] == 'fixed' and int(g['z']) > 3500, f'{T} fixed and above the windows (z {g["z"]})')
        ok(abs(g['vw'] - g['fr']['r'] - 17) < 6 or abs(g['vw'] - g['fr']['r'] - 12) < 6, f'{T} on the RIGHT side of the page (gap {g["vw"] - g["fr"]["r"]:.1f}px)')
        ok(abs((g['vh'] - g['fr']['b']) - g['vh'] * 0.25) < 1.5, f'{T} bottom edge is 25% of the page height above the bottom ({g["vh"] - g["fr"]["b"]:.1f} vs {g["vh"] * .25:.1f})')
        ok(g['rad'] >= g['fr']['h'] / 2 - 0.5, f'{T} rectangle is 100% rounded (radius {g["rad"]:.0f} >= h/2 {g["fr"]["h"] / 2:.0f})')
        ok(abs(g['orb']['w'] - g['orb']['h']) < 0.5 and '50%' in g['orb']['rad'] and g['hasPath'], f'{T} icon sits inside a circle ({g["orb"]["w"]:.0f}x{g["orb"]["h"]:.0f})')
        ok(g['orb']['l'] > g['label']['l'] and g['label']['w'] > 80, f'{T} icon circle on the RIGHT of the text, text open ({g["label"]["w"]:.0f}px)')
        ok(g['text'] == 'بازگشت به پیوندها' and g['aria'] == 'بازگشت به پیوندها', f'{T} text «بازگشت به پیوندها»')
        ok(g['fr']['l'] > 0 and g['vw'] >= g['fr']['r'], f'{T} fully inside the screen')
        p.screenshot(path=f'{SHOTS}/open-{fn}.png')
        p.wait_for_timeout(3100)
        log = p.evaluate("()=>window.__fab.log")
        t = {x['s']: x['t'] for x in log if x['s']}
        ok('enter' in t and 'open' in t and 'closed' in t, f'{T} state sequence enter→open→closed: {[x["s"] for x in log]}')
        if 'open' in t and 'closed' in t:
            ok(2950 <= t['closed'] - t['open'] <= 3300, f'{T} the text stays open 3 s before collapsing ({t["closed"] - t["open"]:.0f}ms)')
        p.wait_for_timeout(900)
        g2 = p.evaluate(GEOM)
        ok(g2['label']['w'] < 1 and g2['state'] == 'closed', f'{T} collapsed: text width 0 ({g2["label"]["w"]:.1f})')
        ok(abs(g2['fr']['w'] - g2['orb']['w']) <= 12 and g2['bg'] in ('rgba(0, 0, 0, 0)', 'transparent'), f'{T} only the circle remains (width {g2["fr"]["w"]:.0f} vs orb {g2["orb"]["w"]:.0f}, bg {g2["bg"]})')
        ok(abs((g2['vh'] - g2['fr']['b']) - g2['vh'] * 0.25) < 1.5 and g2['vw'] - g2['fr']['r'] < 25, f'{T} collapsed one keeps its place (right, 25% above bottom)')
        p.screenshot(path=f'{SHOTS}/closed-{fn}.png')
        ok('#/facts/' in p.url and 'study' not in p.url.split('#')[1], f'{T} cross-page: the full fact window is on the FACTS page ({p.url.split("#")[1]}), links window was on the terms page ({h0})')
        ok(p.evaluate(WINS) == ['full:' + p.evaluate("()=>document.querySelector('.sheet-overlay[data-sheet=full]').dataset.fid")], f'{T} only the full fact window is open behind it')
        # back (click on the collapsed circle)
        p.click('.back-links-fab'); p.wait_for_timeout(900)
        sh1 = p.evaluate(SHEET)
        ok(sh1 == sh0, f'{T} click returns to the links window with the same path ({sh1} vs {sh0})')
        ok(p.url.split('#')[1] == h0, f'{T} same page as before the click ({p.url.split("#")[1]})')
        ok(p.query_selector('.back-links-fab') is None and p.evaluate(WINS) == ['1'], f'{T} button gone, only the links window ({p.evaluate(WINS)})')
        ok(p.query_selector('.sheet-overlay[data-sheet="1"] [data-sheet-full]') is not None, f'{T} the «مشاهده کامل» button is there again')
        ok(p.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, f'{T} no horizontal overflow')
        # again: full → Esc removes the button with its window
        p.click('.sheet-overlay[data-sheet="1"] [data-sheet-full]'); p.wait_for_selector('.back-links-fab', timeout=3000); p.wait_for_timeout(900)
        p.keyboard.press('Escape'); p.wait_for_timeout(900)
        ok(p.query_selector('.back-links-fab') is None and p.query_selector('.sheet-overlay') is None, f'{T} Esc closes the window and the button goes with it')
        ok(not s.errors, f'{T} no console errors (fact path) {s.errors[:2]}')

    # ===== B) term path: chip → term card in links window → «مشاهده کامل اصطلاح» =====
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        chip = p.query_selector('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip:not(.is-current)'); tid = chip.get_attribute('data-term')
        chip.click(); p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card', timeout=6000); p.wait_for_timeout(400)
        h0 = p.url.split('#')[1]; sh0 = p.evaluate(SHEET)
        p.evaluate(ARM, '.sheet-overlay[data-sheet="term-full"]')
        p.click('.sheet-overlay[data-kind="termcard"] [data-sheet-full]')
        p.wait_for_selector('.back-links-fab', timeout=4000)
        t_arm = p.evaluate("()=>window.__arm")
        ok(came_after(t_arm), f'{T} term path: not there at the click [{gaps(t_arm)}]')
        p.wait_for_timeout(900)
        ok(p.evaluate(WINS) == ['term-full:' + tid] and 'study/physio1' in p.url.split('#')[1], f'{T} term path: the term card window is open on the terms list')
        ok(p.evaluate(GEOM)['state'] == 'open', f'{T} term path: button open')
        p.screenshot(path=f'{SHOTS}/term-open-{fn}.png')
        p.click('.back-links-fab'); p.wait_for_selector('.sheet-overlay[data-sheet="1"]', timeout=5000); p.wait_for_timeout(900)
        ok(p.evaluate(SHEET) == sh0, f'{T} term path: back to the same links window path ({p.evaluate(SHEET)} vs {sh0})')
        ok(p.url.split('#')[1] == h0, f'{T} term path: back on the facts list page as before ({p.url.split("#")[1]} vs {h0})')
        ok(p.evaluate(WINS) == ['1'] and p.query_selector('.back-links-fab') is None, f'{T} term path: only the links window, button gone ({p.evaluate(WINS)})')
        ok(not s.errors, f'{T} no console errors (term path) {s.errors[:2]}')

    # ===== C) the full window that was UNDER the links window comes back too (fact window → term chip → ... → full) =====
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/')
        p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
        p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
        fid0 = p.evaluate("()=>document.querySelector('.sheet-overlay[data-sheet=full]').dataset.fid")
        p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
        p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
        p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
        wins0 = sorted(p.evaluate(WINS)); sh0 = p.evaluate(SHEET)
        p.query_selector('.sheet-overlay[data-sheet="1"] .fact-row:not(.is-current)') and p.query_selector('.sheet-overlay[data-sheet="1"] .fact-row:not(.is-current)').click()
        p.wait_for_selector('.sheet-overlay[data-sheet="1"] [data-sheet-full]', timeout=4000); p.wait_for_timeout(300)
        sh1 = p.evaluate(SHEET); wins1 = sorted(p.evaluate(WINS)); h1 = p.url.split('#')[1]
        p.click('.sheet-overlay[data-sheet="1"] [data-sheet-full]'); p.wait_for_selector('.back-links-fab', timeout=4000); p.wait_for_timeout(900)
        p.click('.back-links-fab'); p.wait_for_selector('.sheet-overlay[data-sheet="1"]', timeout=5000); p.wait_for_timeout(1000)
        ok(p.evaluate(SHEET) == sh1, f'{T} nested: same links window path ({p.evaluate(SHEET)} vs {sh1})')
        ok(sorted(p.evaluate(WINS)) == wins1, f'{T} nested: same stack of windows as before the click ({sorted(p.evaluate(WINS))} vs {wins1})')
        ok(p.url.split('#')[1] == h1 and p.query_selector('.back-links-fab') is None, f'{T} nested: same page, button gone')
        ok(not s.errors, f'{T} no console errors (nested) {s.errors[:2]}')

    # ===== D) never for a normal open of a fact from the list =====
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/')
        p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.click('.fact-row'); p.wait_for_selector('.sheet-overlay[data-sheet=full]'); p.wait_for_timeout(1500)
        ok(p.query_selector('.back-links-fab') is None, f'{T} normal fact window from the list: no button')
        ok(not s.errors, f'{T} no console errors (normal open) {s.errors[:2]}')

print(f'\nscreenshots: {SHOTS}')
if _fails:
    print(f'\n{len(_fails)} FAILED'); sys.exit(1)
print('\nALL PASS')
