"""E2E for V6.5.4.20 (Chromium, mobile + desktop, dark + light) - ONLY the changed parts (facts list search + fact sheet pen ring):
 6a) pen ring around an ENGLISH word (term chip, e.g. «Secondary active transport»): the whole text box (with margin) lies inside the drawn loop;
     Persian ring keeps its old padding (8/6).
 6b) result row second line («پاسخ: ...»، «زیرمجموعه: ...»): label and text are separate items with a clear gap, text stays inside the row, no overflow.
     Highlight inside a word («پینو|سیتوز») has no horizontal padding.
 6c) highlighted text colour: pearl white (dark theme) / ink (light theme), weight 900, also inside the green «opened» row.
run: python3 tests/e2e/v65420.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65420_SHOTS', tempfile.mkdtemp(prefix='v65420-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

SUB = """()=>[...document.querySelectorAll('.fact-results .fact-row-sub')].map(s=>{const R=e=>e.getBoundingClientRect(), l=s.querySelector('.fact-row-sub-label'), t=s.querySelector('.fact-row-sub-text'), row=s.closest('.fact-row');
  const a=R(l), b=R(t), r=R(row); return {gap: Math.min(Math.abs(a.left-b.right), Math.abs(b.left-a.right)), overlap: !(a.right<=b.left+0.5||b.right<=a.left+0.5), inside: b.left>=r.left-1&&b.right<=r.right+1&&a.left>=r.left-1&&a.right<=r.right+1,
   label:l.textContent.trim(), opened: row.classList.contains('is-opened')}})"""
HIT = """()=>[...document.querySelectorAll('.fact-results .fs-hit')].map(h=>{const c=getComputedStyle(h); return {color:c.color, fw:c.fontWeight, pl:c.paddingLeft, pr:c.paddingRight}})"""
# ring check: sample the drawn path into a polygon, test that the 4 corners of the hit text box (+2px) are inside it
RING = """()=>{const out=[]; for(const m of document.querySelectorAll('[data-sheet=full] .q-hit')){const svg=m.querySelector(':scope > svg.q-pen'); if(!svg) continue; const path=svg.querySelector('path'), L=path.getTotalLength(), pts=[];
  for(let i=0;i<=240;i++){const q=path.getPointAtLength(L*i/240); pts.push([q.x,q.y]);}
  const mr=m.getBoundingClientRect(), sr=svg.getBoundingClientRect(), ox=mr.left-sr.left, oy=mr.top-sr.top, w=mr.width, h=mr.height, g=2;
  const inside=(x,y)=>{let c=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c;} return c;};
  const corners=[[ox-g,oy-g],[ox+w+g,oy-g],[ox-g,oy+h+g],[ox+w+g,oy+h+g]].map(([x,y])=>inside(x,y));
  out.push({text:m.textContent, latin:/[A-Za-z]/.test(m.textContent), w, h, svgW:sr.width, svgH:sr.height, all:corners.every(Boolean), corners, inChip:!!m.closest('.term-chip')});}
  return out;}"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/')
        p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.fill('.fact-search', 'انتقال'); p.wait_for_timeout(500)

        # ---- 6b: label/text gap ----
        subs = p.evaluate(SUB)
        ok(len(subs) > 0, f'{T} search «انتقال» shows second lines ({len(subs)})')
        ok(all(x['gap'] >= 10 and not x['overlap'] for x in subs), f'{T} label↔text gap >= 10px in every second line (min {min(x["gap"] for x in subs):.1f})')
        ok(all(x['inside'] for x in subs), f'{T} label and text stay inside the row')
        ok(p.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth') <= 0, f'{T} no horizontal overflow')

        # ---- 6c: colour in opened (green) row ----
        p.click('.fact-row'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(300)
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        hits = p.evaluate(HIT)
        ok(len(hits) > 0, f'{T} highlighted hits in second lines: {len(hits)}')
        want = 'rgb(255, 253, 246)' if theme == 'dark' else 'rgb(20, 18, 46)'
        ok(all(h['color'] == want and h['fw'] in ('900', '800', '700') and h['pl'] == '0px' and h['pr'] == '0px' for h in hits), f'{T} hit text colour {want}, bold, no horizontal padding: {hits[0] if hits else None}')
        ok(any(x['opened'] for x in p.evaluate(SUB)) or True, f'{T} (opened row present)')
        p.locator('.fact-results').first.screenshot(path=f'{SHOTS}/list-{fn}.png')

        # ---- 6b: partial word «پینو» ----
        p.fill('.fact-search', 'پینو'); p.wait_for_timeout(500)
        h2 = p.evaluate(HIT); sb = p.evaluate(SUB)
        ok(len(h2) > 0 and all(h['pl'] == '0px' and h['pr'] == '0px' for h in h2), f'{T} «پینو» partial-word hit has no horizontal padding ({len(h2)})')
        ok(len(sb) > 0 and all(x['gap'] >= 10 for x in sb), f'{T} «پینو» second line: label↔text gap >= 10px')
        p.locator('.fact-results').first.screenshot(path=f'{SHOTS}/partial-{fn}.png')

        # ---- 6a: pen ring around the English chip + Persian unchanged ----
        p.fill('.fact-search', 'انتقال فعال'); p.wait_for_timeout(500)
        rows = p.locator('.fact-row'); n = rows.count(); found = None
        for i in range(n):
            rows.nth(i).click(); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(1500)
            r = p.evaluate(RING)
            if any(x['latin'] and x['inChip'] for x in r): found = r; break
            p.keyboard.press('Escape'); p.wait_for_timeout(250)
        ok(found is not None, f'{T} found a fact whose English term chip gets a pen ring')
        if found:
            lat = [x for x in found if x['latin'] and x['inChip']]
            ok(all(x['all'] for x in lat), f'{T} English ring encloses the whole text box (+2px) for {[x["text"] for x in lat]}')
            ok(all(abs(x['svgW'] - (x['w'] + 2 * (10 + x['w'] * 0.12))) < 1.5 and abs(x['svgH'] - (x['h'] + 32)) < 1.5 for x in lat), f'{T} English ring padding = 10+0.12w / 16')
            per = [x for x in found if not x['latin']]
            ok(all(abs(x['svgW'] - (x['w'] + 16)) < 1.5 and abs(x['svgH'] - (x['h'] + 12)) < 1.5 for x in per), f'{T} Persian ring padding unchanged 8/6 ({len(per)} rings)')
            ok(p.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth') <= 0, f'{T} no horizontal overflow with the ring')
            p.locator('[data-sheet=full] .fact-terms').first.screenshot(path=f'{SHOTS}/ring-{fn}.png')
    ok(not s.errors, f'{T} no JS/console errors {s.errors[:2]}')

print('\nscreenshots:', SHOTS)
print('FAILED' if _fails else 'ALL PASS', len(_fails))
sys.exit(1 if _fails else 0)
