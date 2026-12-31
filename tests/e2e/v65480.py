"""V6.5.4.80 — فاز ۵، موردهای ۳۹ تا ۴۱ در مرورگر. اجرا: python3 tests/e2e/v65480.py
فهرست بخش‌ها: ۱) پروفایل (هر دو تم، موبایل و دسکتاپ)  ۲) کارت علمی «4-MP»
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session

fails = []
def ok(c, m):
    print(('  ✓ ' if c else '  ✗ ') + m, flush=True)
    if not c: fails.append(m)

SHOTS = os.environ.get('SHOTS', '/tmp/shots-v65480'); os.makedirs(SHOTS, exist_ok=True)
for mobile in (True, False):
    for theme in ('dark', 'light'):
        tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
        with Session(mobile=mobile) as s:
            # ───── ۱) پروفایل ─────
            p = s.open('#/'); p.wait_for_selector('.hero-profile', timeout=8000)
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")   # هارنس هر بار «تیره» می‌گذارد
            p.reload(); p.wait_for_selector('.hero-profile', timeout=8000)
            p.click('.hero-profile'); p.wait_for_selector('#pfName', timeout=8000)
            ok(p.locator('.pf-link').count() == 3, f'{tag}: سه پیوند پروفایل')
            over = p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            ok(over <= 0, f'{tag}: بدون سرریز افقی ({over})')
            ok(p.evaluate("document.documentElement.getAttribute('data-theme')||'dark'") == theme, f'{tag}: تم اعمال شده')
            p.screenshot(path=f"{SHOTS}/profile-{tag.replace('/', '-')}.png")
            p.fill('#pfName', 'سارا'); p.press('#pfName', 'Enter'); p.wait_for_timeout(600)
            p.reload(); p.wait_for_selector('#pfName', timeout=8000)
            ok(p.input_value('#pfName') == 'سارا', f'{tag}: نام بعد از بارگذاری دوباره می‌ماند')
            p.evaluate("location.hash='#/'"); p.wait_for_selector('.hero-name', timeout=8000)
            ok(p.inner_text('.hero-name') == 'سارا', f'{tag}: نام در خانه دیده می‌شود')
            # ───── ۲) کارت علمی ─────
            ok('4-MP' in p.locator('.dk-slide bdi.ltr-run').all_text_contents(), f'{tag}: «4-MP» یک تکه‌ی چپ‌به‌راست است')
            x = p.evaluate("""()=>{const b=[...document.querySelectorAll('.dk-slide bdi')].find(e=>e.textContent==='4-MP'),n=b.firstChild,
              g=i=>{const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);return r.getBoundingClientRect().left};return [g(0),g(2)]}""")
            ok(x[0] < x[1], f'{tag}: «4» سمت چپِ «MP» است')
            ok(not s.errors, f'{tag}: بدون خطای صفحه {s.errors}')
print('FAIL' if fails else 'PASS', len(fails))
sys.exit(1 if fails else 0)
