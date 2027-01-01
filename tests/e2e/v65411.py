"""E2E مخصوص V6.5.4.11 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط صفحه‌ی «شروع آزمون» در گیت ۱/۲/۳ و دوطرفه:
۳) عنوان نوار بالا «آزمون‌ها» است؛ در کادر شروع فقط نام آزمون (دو برابر، بالا-راست) مانده؛ زیرعنوان/برچسب/«انصراف» حذف.
۴) سه Dropdown اختصاصیِ زنجیره‌ای (درس ← مبحث ← «جلسه n») با تعداد گزینه‌های برابر داده‌ی واقعی؛ هر مرحله پس از قبلی می‌آید؛
   پس از جلسه: حالت اجرا و «شروع آزمون» (پایین-چپ)؛ انیمیشن‌ها؛ شروع آزمون با جلسه‌ی مبحثی از زیردرس دیگر درست کار می‌کند.
اجرا: python3 tests/e2e/v65411.py   (مرجع داده: node tests/e2e/quiz-model.mjs)"""
import sys, os, tempfile, json, subprocess
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session, ROOT
SHOTS = os.environ.get('V65411_SHOTS', tempfile.mkdtemp(prefix='v65411-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

MODEL = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tests/e2e/quiz-model.mjs')], cwd=ROOT).decode())
COURSE = MODEL[0]; TOPICS = COURSE['topics']
FA = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
LABELS = {'gate1': 'گیت ۱', 'gate2': 'گیت ۲', 'gate3': 'گیت ۳', 'bidirectional': 'دوطرفه'}
# همه‌ی جلسه‌ها «دیده‌شده» (آماده‌ی آزمون) به‌جز physio1::7 (اولین جلسه‌ی مبحث «عضله») که قفل می‌ماند
rows = [[f'{sub}::{n}', {'key': f'{sub}::{n}', 'subId': sub, 'sessionNum': n, 'viewed': True, 'gate1': False, 'gate2': False, 'gate3': False}]
        for sub in ('physio1', 'physio2', 'physio3') for n in range(0, 25) if not (sub == 'physio1' and n == 7)]
SEED = "localStorage.setItem('dexieShim:VetLearningDB:sessionProgress',JSON.stringify({rows:%s,seq:0}))" % json.dumps(rows)

def norm(t): return (t or '').translate(FA).strip()
def vis(p, sel): return p.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]')}", sel)
def rect(p, sel): return p.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height}}", sel)
def over(p): return p.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth")
def fields(p): return p.evaluate("()=>[...document.querySelectorAll('.qz-field')].map(f=>f.dataset.qzField)")
def label(p, dd): return norm(p.inner_text(f'[data-vdd="{dd}"] .vdd-label'))
def opts(p, dd): return [norm(x) for x in p.evaluate("(d)=>[...document.querySelectorAll(`[data-vdd=${d}] .vdd-opt`)].map(o=>o.textContent)", dd)]
def pick(p, dd, i):
    p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd="{dd}"] .vdd-opt >> nth={i}'); p.wait_for_timeout(600)
def goto_quiz(s, mode):
    p = s.open('#/study/physio1/0'); p.wait_for_timeout(800)
    p.evaluate("location.hash='#/'"); p.wait_for_timeout(500)   # تسک ۸: ورود مستقیم از مطالعه انتخاب‌ها را از قبل پر می‌کند؛ اینجا جریان دستی سنجیده می‌شود
    p.evaluate(f"location.hash='#/quiz/{mode}'"); p.wait_for_selector('#qzRoot', timeout=6000); p.wait_for_timeout(700)
    return p
def sessions_rows(p): return p.evaluate("()=>JSON.parse(localStorage.getItem('dexieShim:VetLearningDB:sessions')||'{\"rows\":[]}').rows.map(r=>r[1])")

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    # ================= A) هر چهار آزمون: عنوان نوار بالا، محتوای کادر، مرحله‌ی اول =================
    for mode, name in LABELS.items():
        with Session(mobile=mobile) as s:
            s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
            p = goto_quiz(s, mode)
            ok(norm(p.inner_text('.topbar-title')) == 'آزمون‌ها', f'{tag} {mode}: topbar title is «آزمون‌ها»')
            ok(p.inner_text('#qzTitle').strip() == name, f'{tag} {mode}: card title is only «{name}»')
            fs = p.evaluate("()=>parseFloat(getComputedStyle(document.querySelector('#qzTitle')).fontSize)")
            ok(abs(fs - 42) < 0.6, f'{tag} {mode}: title font 2x (21px → 42px): {fs}')
            ok(not p.query_selector('.modal-sub') and not p.query_selector('#cancelQuiz') and not p.query_selector('#quizSessionSelect') and not p.query_selector('select.modal-select#quizSessionSelect'), f'{tag} {mode}: subtitle, «انصراف» and old select removed')
            ok('شروع آزمون —' not in p.inner_text('#qzRoot') and 'یک جلسه انتخاب کن' not in p.inner_text('#qzRoot') and 'جلسه مورد نظر' not in p.inner_text('#qzRoot'), f'{tag} {mode}: old texts gone from card')
            card, ti = rect(p, '#qzRoot'), rect(p, '#qzTitle'); f1 = rect(p, '[data-vdd="qzCourse"]')
            ok(card['r'] - ti['r'] < 60 and ti['b'] <= f1['t'] and ti['t'] - card['t'] < 60, f'{tag} {mode}: title at the card top-right (gap R {card["r"]-ti["r"]:.0f}, top {ti["t"]-card["t"]:.0f})')
            ok(fields(p) == ['course'], f'{tag} {mode}: only first dropdown at start {fields(p)}')
            ok(label(p, 'qzCourse') == 'درس مورد نظر را انتخاب کنید', f'{tag} {mode}: first placeholder text')
            ok(not vis(p, '#qzRest') and not vis(p, '#startQuiz') and not vis(p, '#quizStartOptions'), f'{tag} {mode}: mode area + start hidden before 3rd pick')
            ok(over(p) <= 0, f'{tag} {mode}: no horizontal overflow')
            ok(not s.errors, f'{tag} {mode}: no console errors {s.errors[:2]}')
    # ================= B) جریان کامل گیت ۱ =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = goto_quiz(s, 'gate1')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-1-start.png')
        # --- دروپ‌داون ۱: تعداد و نام درس‌ها
        p.click('[data-vdd="qzCourse"] [data-vdd-btn]'); p.wait_for_timeout(450)
        ok(opts(p, 'qzCourse') == [norm(c['name']) for c in MODEL], f'{tag}: course options == real courses {opts(p, "qzCourse")}')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-2-courses.png')
        p.click('[data-vdd="qzCourse"] .vdd-opt >> nth=0'); p.wait_for_timeout(80)
        anim = p.evaluate("()=>getComputedStyle(document.querySelector('[data-qz-field=topic]')).animationName")
        ok('qzFieldIn' in anim, f'{tag}: topic dropdown arrives with animation ({anim})')
        p.wait_for_timeout(700)
        ok(fields(p) == ['course', 'topic'] and label(p, 'qzCourse') == norm(COURSE['name']), f'{tag}: topic dropdown appears after course pick; course label shown')
        ok(label(p, 'qzTopic') == 'مبحث مورد نظر را انتخاب کنید', f'{tag}: topic placeholder text')
        # --- دروپ‌داون ۲: فقط نام مبحث‌ها
        p.click('[data-vdd="qzTopic"] [data-vdd-btn]'); p.wait_for_timeout(450)
        ok(opts(p, 'qzTopic') == [norm(t['name']) for t in TOPICS], f'{tag}: topic options == real topics ({len(TOPICS)}), names only')
        ok(all('جلسه' not in o for o in opts(p, 'qzTopic')), f'{tag}: topic options hold no session text')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-3-topics.png')
        p.keyboard.press('Escape'); p.wait_for_timeout(250)
        ok(over(p) <= 0, f'{tag}: no horizontal overflow (topics)')
        # --- انتخاب مبحث «تنفس» (از زیردرس physio2) ← دروپ‌داون ۳
        ti = next(i for i, t in enumerate(TOPICS) if t['subId'] != 'physio1' and len(t['sessions']) != len(TOPICS[0]['sessions']))
        T = TOPICS[ti]
        pick(p, 'qzTopic', ti)
        ok(fields(p) == ['course', 'topic', 'session'] and label(p, 'qzTopic') == norm(T['name']), f'{tag}: session dropdown appears after topic «{T["name"]}»')
        ok(label(p, 'qzSession') == 'جلسه مورد نظر را انتخاب کنید' and not vis(p, '#qzRest'), f'{tag}: session placeholder; mode area still hidden')
        p.click('[data-vdd="qzSession"] [data-vdd-btn]'); p.wait_for_timeout(450)
        ok(opts(p, 'qzSession') == [f'جلسه {i + 1}' for i in range(len(T['sessions']))], f'{tag}: session options == «جلسه n» × {len(T["sessions"])} {opts(p, "qzSession")[:3]}')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-4-sessions.png')
        p.keyboard.press('Escape'); p.wait_for_timeout(250)
        # --- سه ردیف زیر هم، هم‌عرض
        a, b, c = rect(p, '[data-vdd="qzCourse"]'), rect(p, '[data-vdd="qzTopic"]'), rect(p, '[data-vdd="qzSession"]')
        ok(a['b'] <= b['t'] and b['b'] <= c['t'], f'{tag}: three dropdowns in three rows')
        ok(abs(a['w'] - b['w']) < 1.5 and abs(b['w'] - c['w']) < 1.5 and abs(a['l'] - c['l']) < 1.5, f'{tag}: equal widths and aligned')
        # --- لیست باز دروپ‌داون ۱ روی دروپ‌داون‌های پایین می‌نشیند (z-index)
        p.click('[data-vdd="qzCourse"] [data-vdd-btn]'); p.wait_for_timeout(450)
        hit = p.evaluate("()=>{const o=document.querySelector('[data-vdd=qzCourse] .vdd-opt');const b=o.getBoundingClientRect();const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return !!e&&!!e.closest('[data-vdd=qzCourse] .vdd-opt')}")
        ok(hit, f'{tag}: open list overlays the dropdowns below it'); p.keyboard.press('Escape'); p.wait_for_timeout(250)
        # --- انتخاب جلسه ۱ ← حالت اجرا + شروع
        pick(p, 'qzSession', 0); p.wait_for_timeout(500)
        ok(label(p, 'qzSession') == 'جلسه 1', f'{tag}: session label shown')
        ok(vis(p, '#qzRest') and vis(p, '#quizStartOptions') and vis(p, '#startQuiz'), f'{tag}: mode area + start appear after session pick')
        ok(not p.evaluate("()=>document.querySelector('#startQuiz').disabled") and 'آماده آزمون' in p.inner_text('#quizSessionStatusBox'), f'{tag}: ready status, start enabled')
        ok(p.evaluate("()=>document.querySelectorAll('#quizStartOptions .option-row').length") == 3, f'{tag}: three run-mode rows kept')
        card, sb = rect(p, '#qzRoot'), rect(p, '#startQuiz')
        last_b = p.evaluate("()=>Math.max(...[...document.querySelectorAll('#qzRest .option-row, #qzRest .session-ready, #qzRest label')].map(e=>e.getBoundingClientRect().bottom))")
        ok(sb['l'] - card['l'] < 50 and card['r'] - sb['r'] > card['w'] * 0.35, f'{tag}: start button at the LEFT (gap L {sb["l"]-card["l"]:.0f}, R {card["r"]-sb["r"]:.0f})')
        ok(sb['t'] >= last_b - 1 and card['b'] - sb['b'] < 50, f'{tag}: start button at the BOTTOM of the card')
        ok(not p.query_selector('#cancelQuiz'), f'{tag}: «انصراف» absent')
        ok(over(p) <= 0, f'{tag}: no horizontal overflow (full)')
        p.evaluate("document.querySelector('#startQuiz').scrollIntoView({block:'center'})"); p.wait_for_timeout(300)
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-5-ready.png')
        # --- عوض‌کردن مرحله‌ی بالاتر مرحله‌های پایین را پاک می‌کند
        p.evaluate("window.scrollTo(0,0);document.querySelector('main.content').scrollTop=0")
        pick(p, 'qzTopic', 0)
        ok(label(p, 'qzSession') == 'جلسه مورد نظر را انتخاب کنید' and not vis(p, '#qzRest') and not vis(p, '#startQuiz'), f'{tag}: changing topic resets session + hides mode area/start')
        before = (fields(p), label(p, 'qzTopic'))
        pick(p, 'qzCourse', 0)   # داده‌ی پروژه فقط یک درس دارد؛ انتخاب دوباره‌ی همان درس چیزی را عوض نمی‌کند (مثل select بومی)
        ok((fields(p), label(p, 'qzTopic')) == before, f'{tag}: re-picking the same course changes nothing {before}')
        # --- جلسه‌ی قفل (physio1::7 = جلسه‌ی ۱ مبحث «عضله»)
        pick(p, 'qzTopic', 1); pick(p, 'qzSession', 0); p.wait_for_timeout(300)
        ok('اول کارت‌های این جلسه' in p.inner_text('#quizSessionStatusBox') and p.evaluate("()=>document.querySelector('#startQuiz').disabled"), f'{tag}: unviewed session → locked message, start disabled')
        # --- تغییر تم: انتخاب‌ها می‌مانند
        pick(p, 'qzTopic', ti); pick(p, 'qzSession', 1); p.wait_for_timeout(300)
        p.evaluate("document.querySelector('#themeBtn').click()"); p.wait_for_timeout(1200)
        ok(fields(p) == ['course', 'topic', 'session'] and label(p, 'qzTopic') == norm(T['name']) and label(p, 'qzSession') == 'جلسه 2' and vis(p, '#startQuiz'), f'{tag}: re-render (theme toggle) keeps the three picks + mode area')
        p.evaluate("document.querySelector('#themeBtn').click()"); p.wait_for_timeout(900)
        # --- شروع آزمون با جلسه‌ی مبحثی از زیردرس دیگر
        p.click('#startQuiz'); p.wait_for_selector('.quiz-question', timeout=6000); p.wait_for_timeout(400)
        rws = sessions_rows(p); last = rws[-1] if rws else {}
        ok(last.get('subId') == T['subId'] and last.get('sessionNum') == T['sessions'][1] and last.get('mode') == 'gate1', f'{tag}: quiz started on {T["subId"]} session {T["sessions"][1]} ({last.get("subId")}/{last.get("sessionNum")})')
        ok(0 < last.get('totalQuestions', 0) <= 10, f'{tag}: questions of that session only ({last.get("totalQuestions")})')
        ok(not s.errors, f'{tag}: no console errors in flow {s.errors[:2]}')
    # ================= C) رفتن به آزمون دیگر انتخاب را پاک می‌کند =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = goto_quiz(s, 'gate1'); pick(p, 'qzCourse', 0); pick(p, 'qzTopic', 0)
        p.evaluate("location.hash='#/quiz/gate2'"); p.wait_for_timeout(900)
        ok(fields(p) == ['course'] and label(p, 'qzCourse') == 'درس مورد نظر را انتخاب کنید' and p.inner_text('#qzTitle').strip() == 'گیت ۲', f'{tag}: moving to another quiz clears picks')
    # ================= D) حرکت کاهش‌یافته =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')"); s.ctx.add_init_script(SEED)
        p = goto_quiz(s, 'bidirectional'); p.emulate_media(reduced_motion='reduce'); pick(p, 'qzCourse', 0)
        anim = p.evaluate("()=>getComputedStyle(document.querySelector('[data-qz-field=topic]')).animationName")
        ok(anim == 'none', f'{tag}: reduced-motion → no field animation ({anim})')

print(f'\nscreenshots: {SHOTS}')
print('FAILS:', len(_fails))
for f in _fails: print('  -', f)
sys.exit(1 if _fails else 0)
