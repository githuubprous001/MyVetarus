"""E2E مخصوص V6.5.4.22 (بند ۸): «بدون پرش به بالا» در تمام صفحه‌های پروژه (Chromium، موبایل و دسکتاپ).
دو بخش:
 A) ممیزیِ خودکار: برای هر مسیر، صفحه را وسط اسکرول می‌کند و هر کنترلِ درون‌صفحه‌ای (دکمه، چک‌باکس، toggle، select، دروپ‌داون سفارشی، گزینه‌ی دروپ‌داون، تب‌ها و ...)
    را که ناوبری نیست یکی‌یکی می‌زند؛ بعد از هر کلیک جای اسکرول باید همان بماند. کنترل‌های تازه‌ای که در آینده اضافه شوند خودکار در همین ممیزی می‌آیند.
 B) ناوبریِ واقعی (رفتن به صفحه‌ی دیگر) هنوز به بالای صفحه می‌رود.
اجرا: python3 tests/e2e/v654522.py           (همه‌ی مسیرها)      |   V654513_ROUTES=goals,settings python3 tests/e2e/v654522.py   (فقط چند مسیر)"""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session

_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

ROUTES = {
    'home': '#/', 'all-courses': '#/all-courses', 'course-terms': '#/course/physiology/terms', 'course-facts': '#/course/physiology/facts',
    'profile': '#/profile', 'goals': '#/goals', 'progress': '#/progress', 'settings': '#/settings', 'privacy': '#/privacy', 'developer': '#/developer',
    'study': '#/study/physio1/0', 'facts-sessions': '#/facts/physio1/s1/basic/sessions', 'facts-list': '#/facts/physio1/s1/basic/list',
    'facts-review': '#/facts/physio1/s1/basic/review', 'gate1': '#/quiz/gate1', 'gate2': '#/quiz/gate2', 'gate3': '#/quiz/gate3', 'bidirectional': '#/quiz/bidirectional',
    'stories': '#stories', 'hard': '#hard', 'problem': '#problem', 'search': '#search', 'charts': '#charts', 'results': '#/results/cell',
}
ONLY = [x for x in os.environ.get('V654513_ROUTES', '').split(',') if x]

def scroller(p):
    return p.evaluate("""() => { const m = document.querySelector('main.content'); return m ? {top: m.scrollTop, max: m.scrollHeight - m.clientHeight, win: window.scrollY, view: m.dataset.view} : null }""")

def settle(p, ms=450):
    p.wait_for_timeout(ms)

SEL = "button, input[type=checkbox], input[type=radio], select, [role=switch], [role=tab], [role=option], [data-vdd-btn], .vdd-opt, summary, .toggle, [data-toggle], [data-act], label.switch, .chip, .seg-btn, .tab-btn"
VISIBLE = """([sel, bad]) => {
  const main = document.querySelector('main.content'); const vr = main.getBoundingClientRect(); const rx = new RegExp(bad, 'i'); const out = [];
  [...main.querySelectorAll(sel)].forEach((e, i) => {
    const b = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    if (b.width < 4 || b.height < 4 || cs.visibility === 'hidden' || cs.pointerEvents === 'none' || e.disabled) return;
    if (b.top < vr.top + 4 || b.bottom > vr.bottom - 4) return;            // فقط کنترل‌هایی که همین حالا روی صفحه دیده می‌شوند
    const t = (e.innerText || e.getAttribute('aria-label') || e.title || '').trim();
    if (rx.test(t) || rx.test(e.id || '') || rx.test(String(e.className))) return;
    if (e.closest('a[href]') && e.tagName !== 'INPUT') return;
    out.push({ i, tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 50), t: t.slice(0, 25) });
  });
  return out;
}"""
BAD = 'reload|پاک|حذف|ریست|بازنشانی|خروج|بازیابی|import|restore|delete|clear|reset|logout|دانلود|export|پشتیبان|ارسال|گزارش|تست اتصال|ورود|توکن|کلید|شروع آزمون'

def prep(s, hash_, frac):
    p = s.page
    p.goto(s.base + '/index.html' + hash_); p.wait_for_selector('main.content'); p.wait_for_timeout(700)
    info = scroller(p)
    if not info or info['max'] < 150: return None
    p.evaluate("(t)=>{const m=document.querySelector('main.content'); m.style.scrollBehavior='auto'; m.scrollTop=t;}", int(info['max'] * frac))
    p.wait_for_timeout(200)
    return scroller(p)['top']

def audit(mobile, route, hash_):
    tag = f"[{'mobile' if mobile else 'desktop'}] {route}"
    with Session(mobile=mobile) as s:
        p = s.page
        p.set_viewport_size({'width': 390, 'height': 340} if mobile else {'width': 1200, 'height': 300})   # کوتاه، تا همه‌ی صفحه‌ها اسکرول‌پذیر شوند
        tested = 0; jumps = []; scrollable = False
        for frac in (0.5, 1.0):
            top0 = prep(s, hash_, frac)
            if top0 is None: continue
            scrollable = True
            ctrls = p.evaluate(VISIBLE, [SEL, BAD])
            for c in ctrls[:14]:
                before = prep(s, hash_, frac)
                if before is None or before < 60: continue
                h0 = p.evaluate('location.hash')
                try:
                    el = p.evaluate_handle("([sel, i]) => [...document.querySelector('main.content').querySelectorAll(sel)][i]", [SEL, c['i']]).as_element()
                    if c['tag'] == 'SELECT':
                        el.evaluate("e=>{ if(e.options.length>1){ e.selectedIndex=(e.selectedIndex+1)%e.options.length; e.dispatchEvent(new Event('change',{bubbles:true})); } }")
                    else:
                        # کلیک واقعیِ لمسی/ماوس روی مرکز عنصر، بدون اسکرولِ خودکارِ Playwright (که خودش جای صفحه را عوض می‌کند)
                        pt = el.evaluate("e=>{const b=e.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const t=document.elementFromPoint(x,y);return (t&&(e===t||e.contains(t)||t.contains(e)))?{x,y}:null}")
                        if not pt: continue                   # زیر نوار بالا/پایین پنهان است؛ کاربر هم نمی‌تواند بزند
                        p.mouse.click(pt['x'], pt['y'])
                except Exception:
                    continue
                p.wait_for_timeout(550)
                if p.evaluate('location.hash') != h0: continue   # ناوبریِ واقعی به صفحه‌ی دیگر — مجاز است
                after = scroller(p); tested += 1
                if after and after['top'] < before - 40:
                    jumps.append(f"{c['tag']}#{c['id']}.{c['cls']} «{c['t']}» {before}→{after['top']}")
        ok(not jumps, f'{tag}: {tested} in-page controls clicked' + ('' if scrollable else ' (page not scrollable even at short viewport)') + (' — scroll stayed' if not jumps else ' | JUMPS: ' + '; '.join(jumps[:8])))
        errs = [e for e in s.errors if 'favicon' not in e]
        ok(not errs, f'{tag}: no console errors' + ('' if not errs else ' ' + str(errs[:2])))

# ================= B) سناریوهای مشخص: ذخیره، دروپ‌داون، toggle، چک — جای اسکرول ثابت؛ ناوبری واقعی به بالا =================
def top(p): return p.evaluate("()=>document.querySelector('main.content').scrollTop")
def go_bottom(p, frac=1.0):
    p.evaluate("(f)=>{const m=document.querySelector('main.content'); m.style.scrollBehavior='auto'; m.scrollTop=(m.scrollHeight-m.clientHeight)*f}", frac); p.wait_for_timeout(250); return top(p)
def mclick_(p, sel):
    pt = p.evaluate("(s)=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}}", sel)
    assert pt, 'missing ' + sel
    p.mouse.click(pt['x'], pt['y'])
def reveal_(p, sel, at=70):
    p.evaluate("([s,a])=>{const e=document.querySelector(s); const m=document.querySelector('main.content'); const b=e.getBoundingClientRect(), mb=m.getBoundingClientRect(); m.style.scrollBehavior='auto'; m.scrollTop+= (b.top-mb.top)-a}", [sel, at]); p.wait_for_timeout(250); return top(p)
def stay(p, before, tol=3): return abs(top(p) - before) <= tol

def targeted(mobile):
    tag = 'mobile' if mobile else 'desktop'
    small = {'width': 390, 'height': 330} if mobile else {'width': 1200, 'height': 300}
    # --- هدف‌گذاری: دروپ‌داون‌ها، عدد، ذخیره (صفحه‌ی کوتاه است؛ بالا و پایینش جای خالی می‌گذاریم تا مثل صفحه‌ی اسکرول‌شده باشد)
    with Session(mobile=mobile) as s:
        p = s.page; p.set_viewport_size({'width': 390, 'height': 640} if mobile else {'width': 1200, 'height': 700}); p.goto(s.base + '/index.html#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700)
        p.add_style_tag(content='.gf{margin-top:260px !important;margin-bottom:700px !important}')
        def mclick(sel):   # کلیک واقعی با ماوس/لمس روی مرکز عنصر (بدون اسکرولِ خودکارِ Playwright که خودش صفحه را جابه‌جا می‌کند)
            pt = p.evaluate("(s)=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}}", sel)
            assert pt, 'missing ' + sel
            p.mouse.click(pt['x'], pt['y'])
        def reveal(sel):    # مثل کاربر: عنصر را زیر نوار بالا می‌آورد؛ جای اسکرول «قبل از کلیک» برگردانده می‌شود
            p.evaluate("(s)=>{const e=document.querySelector(s); const m=document.querySelector('main.content'); const b=e.getBoundingClientRect(), mb=m.getBoundingClientRect(); m.style.scrollBehavior='auto'; m.scrollTop+= (b.top-mb.top)-70}", sel); p.wait_for_timeout(250); return top(p)
        def pick(dd, val, check=True, tol=3):
            t = reveal(f'[data-vdd="{dd}"] [data-vdd-btn]')
            mclick(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(300)
            if check: ok(stay(p, t, tol), f'[{tag}] goals: opening «{dd}» keeps scroll ({t} → {top(p)})')
            mclick(f'[data-vdd="{dd}"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(750)
            if check: ok(stay(p, t, tol), f'[{tag}] goals: choosing «{dd}={val}» keeps scroll ({t} → {top(p)})')
            return t
        t0 = pick('gfKind', 'terms'); ok(t0 > 100, f'[{tag}] goals: the form is really scrolled down (scrollTop={t0})')
        pick('gfMode', 'sessions'); pick('gfPeriod', 'weekly')
        pick('gfPeriod', 'monthly')
        pick('gfMode', 'sessions')    # انتخاب دوباره‌ی همان گزینه
        lab = p.evaluate("()=>[...document.querySelectorAll('.gf .vdd-label')].map(e=>e.textContent.trim())")
        ok(all(l not in ('نوع هدف', 'نوع مطالعه', 'بازه') for l in lab), f'[{tag}] goals: all three dropdowns have a value {lab}')
        t = reveal('[data-gf-input]')
        p.focus('[data-gf-input]'); p.keyboard.type('5'); p.wait_for_timeout(250)
        ok(stay(p, t, 3), f'[{tag}] goals: typing the number keeps scroll ({t} → {top(p)})')
        t = reveal('[data-gf-save]')
        mclick('[data-gf-save]'); p.wait_for_timeout(700)
        ok(p.query_selector('[data-gf-save].done') is not None, f'[{tag}] goals: save really happened (button shows «saved»)')
        ok(stay(p, t, 3), f'[{tag}] goals: save keeps scroll ({t} → {top(p)})')
        p.wait_for_timeout(3300); ok(stay(p, t, 3), f'[{tag}] goals: after the «saved» state ends scroll is still unchanged ({top(p)})')
        pick('gfKind', 'facts')       # تغییر دروپ‌داون اول = ریست آبشاری
        ok(not s.errors, f'[{tag}] goals: no console errors {s.errors[:2]}')
    # --- مطالعه: دکمه‌ی «لیست/فلش‌کارت»، «سخت»، بعدی/قبلی
    with Session(mobile=mobile) as s:
        p = s.page; p.set_viewport_size({'width': 390, 'height': 640} if mobile else {'width': 1200, 'height': 700}); p.goto(s.base + '/index.html#/study/physio1/0'); p.wait_for_selector('main.content'); p.wait_for_timeout(1000)
        p.add_style_tag(content='main.content > *:first-child{margin-top:240px !important}')   # مثل صفحه‌ی اسکرول‌شده
        t = reveal_(p, '[data-study-mode="list"]'); ok(t > 100, f'[{tag}] study: scrolled down before the toggle (scrollTop={t})')
        mclick_(p, '[data-study-mode="list"]'); p.wait_for_timeout(800)
        ok(p.evaluate("document.querySelector('[data-study-mode=list]').classList.contains('active')"), f'[{tag}] study: list mode really applied')
        ok(stay(p, t), f'[{tag}] study: flashcard→list toggle keeps scroll ({t} → {top(p)})')
        t = reveal_(p, '[data-study-mode="flashcard"]')
        mclick_(p, '[data-study-mode="flashcard"]'); p.wait_for_timeout(800)
        ok(p.evaluate("document.querySelector('[data-study-mode=flashcard]').classList.contains('active')"), f'[{tag}] study: flashcard mode really applied')
        ok(stay(p, t), f'[{tag}] study: list→flashcard toggle keeps scroll ({t} → {top(p)})')
        if p.query_selector('[data-toggle-hard]'):
            t = reveal_(p, '[data-toggle-hard]'); mclick_(p, '[data-toggle-hard]'); p.wait_for_timeout(800)
            ok(stay(p, t), f'[{tag}] study: «hard» toggle keeps scroll ({t} → {top(p)})')
        ok(not s.errors, f'[{tag}] study: no console errors {s.errors[:2]}')
    # --- چکیده‌ها: چک‌باکس «دارای اصطلاح»، تغییر سطح/وضعیت، جستجو
    with Session(mobile=mobile) as s:
        p = s.page; p.set_viewport_size(small); p.goto(s.base + '/index.html#/facts/physio1/s1/basic/list'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(900)
        t = go_bottom(p, 0.5)
        cb = p.query_selector('[data-act="hasTerms"]')
        if cb and t > 20:
            cb.evaluate("e=>e.scrollIntoView({block:'center'})"); p.wait_for_timeout(200); t = top(p)
            cb.evaluate("e=>e.click()"); p.wait_for_timeout(800)
            ok(stay(p, t, 40), f'[{tag}] facts: «has terms» check keeps scroll ({t} → {top(p)})')   # لیست کوتاه‌تر می‌شود؛ فقط محدودیت طبیعیِ ارتفاع
        ok(not s.errors, f'[{tag}] facts: no console errors {s.errors[:2]}')
    # --- ناوبری واقعی هنوز به بالا می‌رود
    with Session(mobile=mobile) as s:
        p = s.page; p.set_viewport_size(small); p.goto(s.base + '/index.html#/settings'); p.wait_for_selector('main.content'); p.wait_for_timeout(700)
        t = go_bottom(p); ok(t > 20, f'[{tag}] nav: settings scrolled down ({t})')
        p.evaluate("location.hash='#/privacy'"); p.wait_for_timeout(900)
        ok(top(p) == 0 and p.evaluate("document.querySelector('main.content').dataset.view") == 'privacy', f'[{tag}] nav: going to another page starts at the top ({top(p)})')
        p.evaluate("location.hash='#/all-courses'"); p.wait_for_timeout(500); go_bottom(p)
        p.evaluate("location.hash='#/settings'"); p.wait_for_timeout(900)
        ok(top(p) == 0, f'[{tag}] nav: returning to a page starts at the top ({top(p)})')

def main():
    for mobile in (True, False):
        if not ONLY or 'targeted' in ONLY: targeted(mobile)
        for route, h in ROUTES.items():
            if ONLY and route not in ONLY: continue
            audit(mobile, route, h)
    print('\nFAILS:', len(_fails))
    sys.exit(1 if _fails else 0)

if __name__ == '__main__':
    main()
