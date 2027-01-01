"""E2E تب «جلسه‌ها»ی چکیده‌ها (V6.5.4.13، به‌روز شده در V6.5.4.17 بند ۳؛ Chromium، موبایل و دسکتاپ، شب و روز):
- نوار زردِ جدا دور حلقه (V6.5.4.13) حذف شد؛ با انتخاب گزینه‌ی دروپ‌داون «وضعیت»، کل حلقه‌ی جلسه‌های مطابق (پس‌زمینه + قوس) زرد خورشیدی می‌شود
- ضخامت حلقه و قوس تغییر نمی‌کند؛ همان زرد در شب و روز؛ هر گزینه‌ی وضعیت جلسه‌های خودش را زرد می‌کند
اجرا: python3 tests/e2e/v65413.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65413_SHOTS', tempfile.mkdtemp(prefix='v65413-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

YELLOW = 'rgb(255, 214, 10)'
def pick(p, val):
    p.click('[data-vdd="factStatus"] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd="factStatus"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(700)
MARKS = "()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>c.classList.contains('has-match'))"
GEOM = """()=>[...document.querySelectorAll('.fact-sessions .session-circle')].map(c=>{
  const cs=[...c.querySelectorAll('circle')], tr=cs[0], q=c.querySelector('.ring-q'), m=c.querySelector('.ring-match');
  const g=e=>getComputedStyle(e), svg=c.querySelector('svg').getBoundingClientRect(), k=svg.width/48;
  return {match:c.classList.contains('has-match'), track:g(tr).stroke, tw:parseFloat(g(tr).strokeWidth), qw:parseFloat(g(q).strokeWidth), qd:q.getAttribute('stroke'),
    bar:m?'present':null, n:cs.length, qs:g(q).stroke,
    shadow:getComputedStyle(c).boxShadow, ow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})"""

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(700)
        ok(p.evaluate("()=>document.documentElement.getAttribute('data-theme')") == theme, f'{T}: theme applied')
        base = p.evaluate(GEOM)
        ok(not any(g['match'] for g in base) and all(g['track'] != YELLOW and g['qd'] != YELLOW for g in base), f'{T}: nothing is yellow without a filter (all {len(base)} circles)')
        base_track, base_tw, base_qw = base[0]['track'], base[0]['tw'], base[0]['qw']

        # یک چکیده را «سخت» علامت می‌زنیم تا فقط یک جلسه مطابق فیلتر «دشوار» باشد
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/list'); p.wait_for_selector('.fact-results .fact-row'); p.wait_for_timeout(500)
        p.click('[data-pick="all"]'); p.wait_for_timeout(700)
        p.click('.fact-results .fact-row >> nth=34'); p.wait_for_selector('[data-sheet=full]'); p.wait_for_timeout(400)
        p.click('.sheet .fc-hard'); p.wait_for_timeout(250); p.click('.sheet .fc-hard'); p.wait_for_timeout(700)
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ok(p.query_selector('.fact-results .fact-row-hard') is not None, f'{T}: one fact saved as hard (setup)')
        p.goto(s.base + '/index.html#/facts/physio1/s1/basic/sessions/0'); p.wait_for_selector('.fact-sessions .session-circle'); p.wait_for_timeout(700)
        pick(p, 'hard')
        g = p.evaluate(GEOM)
        mk = [x['match'] for x in g]
        ok(sum(mk) == 1 and len(mk) == len(base), f'{T}: «hard» → exactly one session is yellow {mk}')
        on = [x for x in g if x['match']][0]
        ok(on['bar'] is None, f'{T}: no separate yellow bar element any more')
        ok(on['n'] == 2, f'{T}: ring is just track + arc ({on["n"]} circles)')
        ok(on['track'] == YELLOW and on['qs'] == YELLOW, f'{T}: whole ring is solar yellow — track {on["track"]}, arc {on["qs"]}')
        ok(abs(on['tw'] - base_tw) < .01 and abs(on['qw'] - base_qw) < .01, f'{T}: ring thickness unchanged ({on["tw"]}/{on["qw"]} vs {base_tw}/{base_qw})')
        ok(all(x['track'] != YELLOW for x in g if not x['match']), f'{T}: non-matching sessions keep the normal ring colour')
        ok('255, 214' not in on['shadow'] and '255, 204' not in on['shadow'], f'{T}: no yellow halo/neon ({on["shadow"]})')
        ok(on['ow'] <= 0, f'{T}: no horizontal page overflow ({on["ow"]})')
        p.screenshot(path=f'{SHOTS}/hard-{tag.replace("/", "-")}.png')

        li = mk.index(True); dk = mk.index(False)
        p.click(f'.session-circle >> nth={li}'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is not None, f'{T}: the yellow session really holds a hard fact')
        p.click(f'.session-circle >> nth={dk}'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-card') is None, f'{T}: a non-yellow session is empty for this filter')

        # بقیه‌ی گزینه‌ها
        pick(p, 'new'); m = p.evaluate(MARKS); ok(all(m), f'{T}: «new» → bar on all sessions {m}')
        pick(p, 'due'); m = p.evaluate(MARKS); ok(not any(m), f'{T}: «due» → no bars {m}')
        pick(p, 'all'); m = p.evaluate(MARKS); ok(not any(m), f'{T}: «all» → bars cleared {m}')
        p.check('[data-act=hasTerms]'); p.wait_for_timeout(500)
        ok(any(p.evaluate(MARKS)), f'{T}: «has related term» also gets the bar')
        p.uncheck('[data-act=hasTerms]'); p.wait_for_timeout(400)

        # با تم عوض‌شده همان زرد
        pick(p, 'new')
        other = 'light' if theme == 'dark' else 'dark'
        p.evaluate(f"()=>document.documentElement.setAttribute('data-theme','{other}')"); p.wait_for_timeout(300)
        c2 = p.evaluate(GEOM)[0]
        ok(c2['track'] == YELLOW and c2['qs'] == YELLOW, f'{T}: same yellow ring after switching to {other} ({c2["track"]})')
        p.screenshot(path=f'{SHOTS}/new-{other}-{tag.replace("/", "-")}.png')

        # مطالعه‌شدن جلسه: قوس مطالعه + نوار با هم
        ok(not s.errors, f'{T}: no page errors {s.errors}')

print('\nFAILS:', len(_fails)); sys.exit(1 if _fails else 0)
