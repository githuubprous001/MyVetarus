"""E2E مخصوص V6.5.4.17 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده:
بند ۱) کادر پروفایل صفحه‌ی اصلی: مستطیل ۱۵٪ بزرگ‌تر؛ فقط گردیِ آیکون ۵٪ کوچک‌تر؛ نوار آبی ۶۰٪ نازک‌تر (۴٫۸ ← ۱٫۹۲px) که در چرخه‌ی ۵٫۲ثانیه‌ای
        در لحظه‌ی نوار روشن دوباره به ۴٫۸px می‌رسد؛ رنگ نوار روشن کمی زردتر؛ حرکت کاهش‌یافته؛ کلیک
بند ۳) تب «جلسه‌ها»ی چکیده‌ها: نوار زردِ جدا حذف شد؛ با گزینه‌ی دروپ‌داون «وضعیت» کل حلقه‌ی جلسه‌ی مطابق زرد می‌شود
اجرا: python3 tests/e2e/v65417.py"""
import sys, os, tempfile, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65417_SHOTS', tempfile.mkdtemp(prefix='v65417-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
def near(a, b, tol=.6): return abs(a - b) < tol

YELLOW = 'rgb(255, 214, 10)'
# مستطیل را با استایل‌های V6.5.4.16 (قبل از این نسخه) می‌سنجد تا «۱۵٪ بزرگ‌تر» نسبت به همان حالت اندازه‌گیری شود
OLD = """()=>{const b=document.querySelector('.hero-profile'),av=b.querySelector('.hero-avatar'),ic=b.querySelector('.hero-avatar-ic'),nm=b.querySelector('.hero-name');
  const keep=[b,av,ic,nm].map(e=>e.getAttribute('style')||'');
  b.style.cssText+=';animation:none;gap:4px;padding:6px 8.7px 6px 21.9px';av.style.cssText+=';width:38px;height:38px;margin:0';ic.style.cssText+=';width:22px;height:22px';nm.style.cssText+=';font-size:14px';
  const r=b.getBoundingClientRect(),a=av.getBoundingClientRect(),i=ic.getBoundingClientRect(),n=nm.getBoundingClientRect();
  const o={w:r.width,h:r.height,av:a.width,ic:i.width,nm:parseFloat(getComputedStyle(nm).fontSize),nw:n.width};
  [b,av,ic,nm].forEach((e,k)=>{keep[k]?e.setAttribute('style',keep[k]):e.removeAttribute('style')});return o}"""
NEW = """()=>{const b=document.querySelector('.hero-profile'),av=b.querySelector('.hero-avatar'),ic=b.querySelector('.hero-avatar-ic'),nm=b.querySelector('.hero-name'),h=document.querySelector('.home-hero').getBoundingClientRect();
  const r=b.getBoundingClientRect(),a=av.getBoundingClientRect(),i=ic.getBoundingClientRect(),c=getComputedStyle(b);
  return {w:r.width,h:r.height,av:a.width,avh:a.height,ic:i.width,nm:parseFloat(getComputedStyle(nm).fontSize),
    cy:(a.top+a.bottom)/2-(r.top+r.bottom)/2,icd:Math.hypot((i.left+i.right)/2-(a.left+a.right)/2,(i.top+i.bottom)/2-(a.top+a.bottom)/2),
    bw:[c.borderTopWidth,c.borderRightWidth,c.borderBottomWidth,c.borderLeftWidth],an:c.animationName,dur:c.animationDuration,it:c.animationIterationCount,
    inside:!(r.left<h.left-.5||r.right>h.right+.5),ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}"""
SH = "()=>getComputedStyle(document.querySelector('.hero-profile')).boxShadow"

def pick(p, val):
    p.click('[data-vdd="factStatus"] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd="factStatus"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(700)
MARKS = "()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>c.classList.contains('has-match'))"
GEOM = """()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>{const cs=[...c.querySelectorAll('circle')],g=e=>getComputedStyle(e);
  return {match:c.classList.contains('has-match'),n:cs.length,bar:!!c.querySelector('.ring-match'),strokes:cs.map(e=>g(e).stroke),widths:cs.map(e=>parseFloat(g(e).strokeWidth)),shadow:getComputedStyle(c).boxShadow,
    ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    # ================= بند ۱ — کادر پروفایل =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); p.wait_for_selector('.hero-profile', timeout=8000); p.wait_for_timeout(700)
        old = p.evaluate(OLD); new = p.evaluate(NEW)
        ok(near(new['w'], old['w'] * 1.15, .6) and near(new['h'], old['h'] * 1.15, .6), f'{T}: rectangle is 15% bigger — {new["w"]:.1f}×{new["h"]:.1f} vs old {old["w"]:.1f}×{old["h"]:.1f} ×1.15')
        ok(near(new['av'], old['av'] * 1.15 * .95, .05) and near(new['avh'], old['av'] * 1.15 * .95, .05), f'{T}: only the avatar circle is 5% smaller than its enlarged size: {new["av"]:.2f}px (= 38 × 1.15 × 0.95 = 41.5)')
        ok(near(new['ic'], 22 * 1.15, .1), f'{T}: person glyph itself is simply 15% bigger ({new["ic"]:.2f}px = 25.3) — not shrunk with the circle')
        ok(near(new['nm'], 14 * 1.15, .05), f'{T}: name text 15% bigger ({new["nm"]}px)')
        ok(abs(new['cy']) < .6 and new['icd'] < .6, f'{T}: circle vertically centred in the rectangle (Δ{new["cy"]:.2f}) and glyph centred in the circle (Δ{new["icd"]:.2f})')
        ok(all(x == '0px' for x in new['bw']) and new['inside'] and new['ow'] <= 0, f'{T}: no border, rectangle inside the hero, no page overflow')
        ok(new['an'] == 'heroBlueBlink' and new['it'] == 'infinite' and new['dur'] == '5.2s', f'{T}: same 5.2s colour/glow animation still running ({new["an"]} {new["dur"]})')
        # نمونه‌برداری در طول یک چرخه‌ی کامل (۵٫۲ثانیه)
        samples = []
        for _ in range(26):
            samples.append(p.evaluate(SH)); p.wait_for_timeout(210)
        rows = []
        for sh in samples:
            m = re.match(r'rgb\((\d+), (\d+), (\d+)\) 0px 0px 0px ([\d.]+)px inset, rgba\(255, (\d+), (\d+), ([\d.]+)\)', sh)
            ok(m is not None, f'{T}: sample parses as blue/teal inset band + yellow glow {sh[:60]}') if m is None else rows.append((tuple(int(m.group(i)) for i in (1, 2, 3)), float(m.group(4)), float(m.group(7))))
        th = [r[1] for r in rows]
        ok(min(th) < 2.3, f'{T}: band is thin most of the time — min {min(th):.2f}px (target 1.92)')
        ok(max(th) > 4.5, f'{T}: during the cycle it thickens up to the old thickness — max {max(th):.2f}px (target 4.8)')
        ok(max(th) <= 4.8 + .01 and min(th) >= 1.92 - .01, f'{T}: never thicker than 4.8px nor thinner than 1.92px ({min(th):.2f}…{max(th):.2f})')
        thick = [r for r in rows if r[1] > 4.3]
        # در نزدیکی اوج ضخامت، رنگ همان نوار روشن (فیروزه‌ای-سبز) است: سبز > قرمز و آبی ≈ سبز
        ok(thick and all(r[0][1] >= 200 and r[0][2] >= 195 and r[0][0] < 110 for r in thick), f'{T}: bright thick band is teal/green-shifted, not the old sky blue (#38c6ff): {thick[0][0] if thick else None}')
        g_old = 0xc6; ok(thick and max(r[0][1] for r in thick) > g_old + 20, f'{T}: bright band green channel above old #38c6ff ({max(r[0][1] for r in thick) if thick else None} > {g_old}) → moved toward yellow')
        thin = [r for r in rows if r[1] < 2.6]
        ok(thin and all(r[0][2] >= 200 and r[0][2] > r[0][0] for r in thin), f'{T}: thin phases are still blue/violet-blue')
        ok(max(r[2] for r in rows) - min(r[2] for r in rows) > .2, f'{T}: yellow glow still comes and goes ({min(r[2] for r in rows):.2f}…{max(r[2] for r in rows):.2f})')
        ok(len({r[0] for r in rows}) >= 8, f'{T}: colour keeps changing ({len({r[0] for r in rows})} distinct)')
        clip = p.evaluate("()=>{const r=document.querySelector('.hero-profile').getBoundingClientRect();return {x:Math.max(0,r.left-30),y:Math.max(0,r.top-30),width:r.width+60,height:r.height+60}}")
        p.screenshot(path=f'{SHOTS}/profile-{fn}.png', clip=clip)
        # نام بلند: مستطیل کش می‌آید و در هدر می‌ماند
        w1 = new['w']; w2 = p.evaluate("()=>{document.querySelector('.hero-name').textContent='دکتر محمدحسین عبدالرحیمی‌زاده';return document.querySelector('.hero-profile').getBoundingClientRect().width}")
        ok(w2 > w1 + 40 and p.evaluate(NEW)['inside'], f'{T}: pill still widens with a long name and stays inside the hero ({w1:.0f} → {w2:.0f})')
        # حرکت کاهش‌یافته
        p.emulate_media(reduced_motion='reduce'); p.wait_for_timeout(400)
        rm = p.evaluate("()=>{const c=getComputedStyle(document.querySelector('.hero-profile'));return {an:c.animationName,sh:c.boxShadow}}")
        ok(rm['an'] == 'none' and rm['sh'].startswith('rgb(79, 139, 255) 0px 0px 0px 1.92px inset') and 'rgba(255, 200, 30' in rm['sh'], f'{T}: reduced motion → static thin (1.92px) blue band + glow {rm["sh"][:70]}')
        p.emulate_media(reduced_motion='no-preference')
        # صفحه‌ی پروفایل (آواتار بزرگ) دست‌نخورده
        p.click('.hero-profile'); p.wait_for_timeout(700)
        ok('profile' in p.url or p.query_selector('.profile-page, .profile-body') is not None, f'{T}: tapping the profile card still opens the profile page')
        ok(not s.errors, f'{T}: no page errors (profile) {s.errors}')
    # ================= بند ۳ — حلقه‌ی جلسه‌های چکیده‌ها =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(700)
        base = p.evaluate(GEOM)
        ok(not any(g['match'] for g in base) and all(YELLOW not in g['strokes'] for g in base), f'{T}: no yellow without a filter ({len(base)} circles)')
        base_w = base[0]['widths']
        # یک چکیده «سخت» ← فقط یک جلسه مطابق
        # از تسک ۷ فهرست فقط همان جلسه را نشان می‌دهد: همان چکیده‌ی ۳۵ام = ردیف ۵ام جلسه‌ی ۴
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions/3'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(500)
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/list'); p.wait_for_selector('.fact-results .fact-row'); p.wait_for_timeout(500)
        p.click('.fact-results .fact-row >> nth=4'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(400)
        p.click('.sheet .fc-hard'); p.wait_for_timeout(250); p.click('.sheet .fc-hard'); p.wait_for_timeout(700)
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(700)
        pick(p, 'hard')
        g = p.evaluate(GEOM); mk = [x['match'] for x in g]
        ok(sum(mk) == 1 and len(mk) == len(base), f'{T}: «hard» → exactly one session is yellow {mk}')
        on = [x for x in g if x['match']][0]
        ok(not any(x['bar'] for x in g), f'{T}: the separate yellow bar element is gone from every circle')
        ok(on['n'] == 2 and all(x == YELLOW for x in on['strokes']), f'{T}: whole ring (track + arc) is solar yellow {on["strokes"]}')
        ok(all(near(a, b, .01) for a, b in zip(on['widths'], base_w)), f'{T}: ring thickness unchanged {on["widths"]} vs {base_w}')
        ok(all(YELLOW not in x['strokes'] for x in g if not x['match']), f'{T}: other sessions keep their normal ring colour')
        ok('255, 214' not in on['shadow'] and '255, 204' not in on['shadow'] and on['ow'] <= 0, f'{T}: no halo, no page overflow')
        p.screenshot(path=f'{SHOTS}/sessions-hard-{fn}.png')
        li = mk.index(True); dk = mk.index(False)
        p.click(f'.session-circle >> nth={li}'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is not None, f'{T}: the yellow session really holds a hard fact')
        p.click(f'.session-circle >> nth={dk}'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is None, f'{T}: a non-yellow session is empty for this filter')
        pick(p, 'new'); m = p.evaluate(MARKS); ok(all(m), f'{T}: «new» → every session ring yellow {m}')
        pick(p, 'due'); m = p.evaluate(MARKS); ok(not any(m), f'{T}: «due» → no yellow ring {m}')
        pick(p, 'all'); m = p.evaluate(MARKS); ok(not any(m) and all(YELLOW not in x['strokes'] for x in p.evaluate(GEOM)), f'{T}: «all» → every ring back to normal')
        p.check('[data-act=hasTerms]'); p.wait_for_timeout(500)
        ok(any(p.evaluate(MARKS)), f'{T}: «has related term» also turns matching rings yellow')
        p.uncheck('[data-act=hasTerms]'); p.wait_for_timeout(400)
        pick(p, 'new')
        other = 'light' if theme == 'dark' else 'dark'
        p.evaluate(f"()=>document.documentElement.setAttribute('data-theme','{other}')"); p.wait_for_timeout(300)
        c2 = p.evaluate(GEOM)[0]
        ok(all(x == YELLOW for x in c2['strokes']), f'{T}: same solar yellow after switching to {other} ({c2["strokes"]})')
        p.screenshot(path=f'{SHOTS}/sessions-new-{other}-{fn}.png')
        # بقیه‌ی حلقه‌ها (اصطلاح/دونات) دست‌نخورده: ringSvg بدون نوار
        ok(not s.errors, f'{T}: no page errors (sessions) {s.errors}')

print('shots:', SHOTS)
print('\nFAILS:', len(_fails)); sys.exit(1 if _fails else 0)
