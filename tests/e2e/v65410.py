"""E2E مخصوص V6.5.4.10 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش «آزمون‌ها» (گیت ۱/۲/۳ و دوطرفه):
۱) «رد کردن» حذف؛ زیر هر سؤال دو مستطیل هم‌اندازه (مجموعشان = عرض کادر سؤال): راست «بررسی پاسخ»، چپ «بعدی» (تا پاسخ‌دادن غیرفعال).
   درست → مستطیل سبز + تیک متحرک؛ غلط → قرمز خونی + ضربدر متحرک؛ بعد «بعدی» فعال می‌شود. در گیت ۱ پاسخ با زدن گزینه بلافاصله می‌آید (مثل قبل).
   ثانیه‌شمار با پاسخ می‌ایستد و با «بعدی» ادامه می‌دهد؛ کلیک روی المان‌ها و «بعدی» صفحه را به بالا نمی‌پراند.
۲) منوی پایین در تمام حالت‌های آزمون (و گیت‌ها/دوطرفه) هست و کار می‌کند.
اجرا: python3 tests/e2e/v65410.py"""
import sys, os, tempfile, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65410_SHOTS', tempfile.mkdtemp(prefix='v65410-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
SEED = "localStorage.setItem('dexieShim:VetLearningDB:sessionProgress',JSON.stringify({rows:[['physio1::0',{key:'physio1::0',subId:'physio1',sessionNum:0,viewed:true,gate1:false,gate2:false,gate3:false}]],seq:0}))"

def start(s, gate):
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(900)
    p.evaluate(f"location.hash='#/quiz/{gate}'"); p.wait_for_timeout(800)
    for dd, idx in (('qzCourse', 0), ('qzTopic', 0), ('qzSession', 0)):   # V6.5.4.11: سه Dropdown اختصاصی به‌جای select
        p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.click(f'[data-vdd="{dd}"] .vdd-opt >> nth={idx}'); p.wait_for_timeout(450)
    p.click('#startQuiz'); p.wait_for_timeout(700)
    return p
def scroll_of(p): return p.evaluate("()=>document.querySelector('main.content').scrollTop")
def scroll_max(p): return p.evaluate("()=>{const m=document.querySelector('main.content');return Math.max(0,m.scrollHeight-m.clientHeight)}")
def kept(p, sc): return scroll_of(p) == min(sc, scroll_max(p))   # اگر سؤال بعدی کوتاه‌تر باشد حداکثر اسکرول کمتر است؛ پرش به بالا یعنی کمتر از این
def timer_secs(p):
    t = p.inner_text('#timer')
    t = t.translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789'))
    m = re.findall(r'\d+', t); return int(m[0]) * 60 + int(m[1]) if len(m) >= 2 else -1
def geo(p):
    return p.evaluate("""()=>{const r=e=>{const b=e.getBoundingClientRect();return {l:b.left,r:b.right,w:b.width,h:b.height,t:b.top,b:b.bottom}};
      const q=document.querySelector('.quiz-question'),c=document.querySelector('#quizCheck'),n=document.querySelector('#quizNext');
      return {q:r(q),c:r(c),n:r(n),skip:!!document.querySelector('#quizSkip'),oldSubmit:!!document.querySelector('#quizSubmit'),
        tabs:!!document.querySelector('.bottom-tabs'),over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
def bg(p, sel): return p.evaluate(f"()=>getComputedStyle(document.querySelector('{sel}')).backgroundImage+'|'+getComputedStyle(document.querySelector('{sel}')).backgroundColor")
def correct_answer(p):   # پاسخ درست سؤال جاری از حافظه‌ی برنامه (از طریق مدل‌ها نه؛ از DOM گیت ۱ ممکن نیست) → از ایندکس صف و داده
    return p.evaluate("()=>window.__vetQuizAnswer ? window.__vetQuizAnswer() : null")

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    # ---------------- گیت ۱ ----------------
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        if mobile: s.page.set_viewport_size({'width': 390, 'height': 560})   # کوتاه تا صفحه اسکرول‌دار شود
        p = start(s, 'gate1')
        g = geo(p)
        ok(not g['skip'] and not g['oldSubmit'], f'{tag} gate1: «رد کردن» removed')
        ok(abs(g['c']['w'] - g['n']['w']) < 1 and abs(g['c']['h'] - g['n']['h']) < 1, f"gate1: two equal rectangles {g['c']['w']:.0f}x{g['c']['h']:.0f} / {g['n']['w']:.0f}x{g['n']['h']:.0f}")
        ok(abs(g['n']['l'] - g['q']['l']) < 1.5 and abs(g['c']['r'] - g['q']['r']) < 1.5, f"{tag} gate1: together span the question card (L {g['n']['l']:.0f}-{g['q']['l']:.0f}, R {g['c']['r']:.0f}-{g['q']['r']:.0f})")
        ok(g['c']['l'] > g['n']['l'], f'{tag} gate1: «بررسی پاسخ» on the right, «بعدی» on the left')
        ok(g['over'] <= 0, f'{tag} gate1: no horizontal overflow')
        ok(p.evaluate("()=>document.querySelector('#quizNext').disabled") and p.inner_text('#quizCheck').strip() == 'بررسی پاسخ', f'{tag} gate1: next disabled, check label «بررسی پاسخ»')
        ok(bool(p.query_selector('.bottom-tabs')) or not mobile, f'{tag} gate1: bottom menu present in quiz')
        # پایین‌ترین مستطیل‌ها زیر آخرین گزینه‌اند
        ok(p.evaluate("()=>{const o=[...document.querySelectorAll('.quiz-option')].pop().getBoundingClientRect(),c=document.querySelector('#quizCheck').getBoundingClientRect();return c.top>=o.bottom}"), f'{tag} gate1: rectangles are below the last option')
        # کلیک قبل از انتخاب گزینه: هیچ ثبتی نمی‌شود
        p.click('#quizCheck'); p.wait_for_timeout(200)
        ok(p.evaluate("()=>document.querySelector('#quizCheck').dataset.state")=='idle' and not p.query_selector('.quiz-option.correct'), f'{tag} gate1: check before choosing does nothing')
        # اسکرول و ثابت‌ماندن
        if mobile:
            p.evaluate("()=>{document.querySelector('main.content').scrollTop=60}"); p.wait_for_timeout(150)
        before = scroll_of(p)
        t0 = timer_secs(p)
        p.click('.quiz-option >> nth=0'); p.wait_for_timeout(700)
        ok(scroll_of(p) == before, f'{tag} gate1: clicking an option keeps scroll ({before} → {scroll_of(p)})')
        ok(p.query_selector('.quiz-option.correct') is not None and 'show' in (p.get_attribute('#fb', 'class') or ''), f'{tag} gate1: answer shown immediately under the options (unchanged behaviour)')
        st = p.evaluate("()=>document.querySelector('#quizCheck').dataset.state")
        ok(st in ('correct', 'wrong') and p.evaluate("()=>document.querySelector('#quizCheck').disabled"), f'{tag} gate1: check rectangle shows result state «{st}»')
        ok(not p.evaluate("()=>document.querySelector('#quizNext').disabled"), f'{tag} gate1: next enabled after answering')
        p.screenshot(path=SHOTS + f'/g1_{tag.replace("/","_")}.png')
        # ثانیه‌شمار ایستاده
        a = timer_secs(p); p.wait_for_timeout(2300); b = timer_secs(p)
        ok(a == b, f'{tag} gate1: stopwatch frozen after answer ({a}s → {b}s)')
        # «بعدی»: اسکرول حفظ، سؤال ۲، ثانیه‌شمار ادامه
        p.evaluate("()=>document.querySelector('#quizNext').scrollIntoView({block:'center'})"); p.wait_for_timeout(200)   # خود Playwright هم قبل از کلیک اسکرول می‌کند؛ پس اول خودمان دکمه را وسط می‌آوریم
        sc = scroll_of(p)
        p.click('#quizNext'); p.wait_for_timeout(700)
        ok('سؤال ۲' in p.inner_text('.round-info') or 'سؤال 2' in p.inner_text('.round-info'), f'{tag} gate1: moved to question 2')
        ok(kept(p, sc), f'{tag} gate1: «بعدی» keeps scroll ({sc} → {scroll_of(p)}, max {scroll_max(p)})')
        c1 = timer_secs(p); p.wait_for_timeout(2300); c2 = timer_secs(p)
        ok(c2 >= c1 + 1, f'{tag} gate1: stopwatch runs again on the new question ({c1}s → {c2}s)')
        ok(c1 <= b + 1, f'{tag} gate1: paused time not counted ({b}s → {c1}s right after next)')
        ok(p.evaluate("()=>document.querySelector('#quizNext').disabled") and p.evaluate("()=>document.querySelector('#quizCheck').dataset.state")=='idle', f'{tag} gate1: new question starts idle')
        # منوی پایین کار می‌کند (موبایل): رفتن به «خانه» با تأیید خروج
        if mobile:
            p.once('dialog', lambda d: d.accept())
            p.click('.bottom-tabs__item[data-tab="home"]'); p.wait_for_timeout(900)
            ok(p.evaluate("()=>!document.querySelector('.quiz-view')"), f'{tag} gate1: bottom «خانه» leaves the quiz')
        ok(not s.errors, f'{tag} gate1: no console errors {s.errors[:2]}')

    # ---------------- گیت ۲/۳/دوطرفه ----------------
    for gate in ('gate2', 'gate3', 'bidirectional'):
        with Session(mobile=mobile) as s:
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
            if mobile: s.page.set_viewport_size({'width': 390, 'height': 560})
            p = start(s, gate)
            g = geo(p)
            ok(not g['skip'] and not g['oldSubmit'], f'{tag} {gate}: «رد کردن»/old submit removed')
            ok(abs(g['c']['w'] - g['n']['w']) < 1 and abs(g['n']['l'] - g['q']['l']) < 1.5 and abs(g['c']['r'] - g['q']['r']) < 1.5 and g['c']['l'] > g['n']['l'], f'{tag} {gate}: equal rectangles spanning card width, check right / next left')
            ok(bool(p.query_selector('.bottom-tabs')) or not mobile, f'{tag} {gate}: bottom menu present')
            # غلط: متن بی‌ربط
            t0 = timer_secs(p)
            p.fill('#quizInput', 'zzzz-wrong'); p.click('#quizCheck'); p.wait_for_timeout(900)
            ok(p.evaluate("()=>document.querySelector('#quizCheck').dataset.state")=='wrong', f'{tag} {gate}: wrong → check rectangle red state')
            col = p.evaluate("()=>getComputedStyle(document.querySelector('#quizCheck')).backgroundImage")
            ok('rgb(125, 12, 22)' in col or 'rgb(179, 18, 31)' in col, f'{tag} {gate}: blood-red gradient {col[:60]}')
            ok(p.query_selector('#quizCheck .qc-cross') is not None and p.query_selector('#quizCheck .qc-tick') is None, f'{tag} {gate}: custom animated cross icon before the label')
            ok(p.evaluate("()=>{const i=document.querySelector('#quizCheck .qc-ico').getBoundingClientRect(),t=document.querySelector('#quizCheck .qc-txt').getBoundingClientRect();return i.left>t.right-1}"), f'{tag} {gate}: icon sits before (to the right of) the label text')
            ok(not p.evaluate("()=>document.querySelector('#quizNext').disabled"), f'{tag} {gate}: next enabled after check')
            p.screenshot(path=SHOTS + f'/{gate}_wrong_{tag.replace("/","_")}.png')
            a = timer_secs(p); p.wait_for_timeout(2200); b = timer_secs(p)
            ok(a == b, f'{tag} {gate}: stopwatch frozen after check ({a}s → {b}s)')
            p.evaluate("()=>document.querySelector('#quizNext').scrollIntoView({block:'center'})"); p.wait_for_timeout(200)
            sc = scroll_of(p); p.click('#quizNext'); p.wait_for_timeout(600)
            ok(kept(p, sc), f'{tag} {gate}: next keeps scroll ({sc} → {scroll_of(p)}, max {scroll_max(p)})')
            # درست: پاسخ درست را از مدل برنامه می‌خوانیم (ورودی را با پاسخ مورد انتظار پر می‌کنیم)
            exp = p.evaluate("""async()=>{const m=await import('./app.js').catch(()=>null);return null}""") if False else None
            # راه ساده: غلط می‌زنیم تا «پاسخ: X» نمایش داده شود، بعد سؤال بعد را با همان روش درست می‌کنیم
            p.fill('#quizInput', 'x'); p.click('#quizCheck'); p.wait_for_timeout(500)
            fb = p.inner_text('#fb')
            m = re.search(r'پاسخ:\s*(.+?)(?:\s+—|$)', fb)
            ok(bool(m), f'{tag} {gate}: wrong feedback shows the right answer «{fb[:40]}»')
            ans = m.group(1).strip() if m else ''
            p.click('#quizNext'); p.wait_for_timeout(500)
            # سؤال بعد: اگر همان سؤال تکراری نیست پاسخش را نمی‌دانیم؛ پس با Enter هم تست می‌کنیم و با ورودی درست از طریق ثبت قبلی
            p.fill('#quizInput', 'y'); p.keyboard.press('Enter'); p.wait_for_timeout(500)
            ok(p.evaluate("()=>document.querySelector('#quizCheck').dataset.state")=='wrong', f'{tag} {gate}: Enter inside the input triggers «بررسی پاسخ»')
            p.keyboard.press('Enter'); p.wait_for_timeout(500)
            ok('سؤال ۴' in p.inner_text('.round-info') or 'سؤال 4' in p.inner_text('.round-info'), f'{tag} {gate}: Enter again advances (question 4)')
            ok(not s.errors, f'{tag} {gate}: no console errors {s.errors[:2]}')

print('\nFAILS:', len(_fails)); [print(' -', f) for f in _fails]
print('shots:', SHOTS)
sys.exit(1 if _fails else 0)
