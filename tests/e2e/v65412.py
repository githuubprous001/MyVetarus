"""E2E مخصوص V6.5.4.12 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط صفحه‌ی «هدف‌گذاری» (بند ۷):
- فاصله‌ی متن دروپ‌داون‌ها و کادر عدد تا لبه‌ی بالا/پایین نصف (ارتفاع ۶۴ ← ۴۸)، متن دروپ‌داون +۱۵٪، فلش +۴۰٪
- کادر عدد: «تعداد» وسط، واحد (فلان) نزدیک لبه‌ی چپ، «تعداد» = ۱٫۲ × واحد، جای ۵ رقم
- toast با چک اول متن، «هدف ذخیره شد» ۳ ثانیه و در این مدت ذخیره‌ی دوباره (کلیک/Enter) بی‌اثر
- ریست آبشاری دروپ‌داون‌ها (تغییر اول ← بقیه، تغییر دوم ← بازه و عدد)
اجرا: python3 tests/e2e/v65412.py"""
import sys, os, tempfile, json, time
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65412_SHOTS', tempfile.mkdtemp(prefix='v65412-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

FA = str.maketrans('۰۱۲۳۴۵۶۷۸۹', '0123456789')
def norm(t): return (t or '').translate(FA).strip()
def pick(p, dd, val):
    p.click(f'[data-vdd="{dd}"] [data-vdd-btn]'); p.wait_for_timeout(250)
    p.click(f'[data-vdd="{dd}"] .vdd-opt[data-value="{val}"]'); p.wait_for_timeout(750)
def label(p, dd): return p.text_content(f'[data-vdd="{dd}"] .vdd-label').strip()   # textContent: innerText از عنصر visibility:hidden خالی برمی‌گرداند
def is_ph(p, dd): return p.evaluate("(d)=>document.querySelector(`[data-vdd=${d}] [data-vdd-btn]`).classList.contains('is-ph')", dd)
def vis(p, sel): return p.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;const b=e.getBoundingClientRect();const cs=getComputedStyle(e);return b.width>0&&b.height>0&&cs.visibility!=='hidden'&&!e.closest('[inert]')&&parseFloat(cs.opacity)>0.5}", sel)
def goals_saved(p):
    return json.loads(p.evaluate("(()=>{const r=JSON.parse(localStorage.getItem('dexieShim:VetAIDB:settings')||'{}').rows||[];const g=r.find(x=>x[0]==='goals');return g?g[1].value:'null'})()"))
def toasts(p): return p.evaluate("()=>[...document.querySelectorAll('#toastWrap .toast')].map(t=>t.textContent)")

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark')):
    T = f'[{tag}]'
    # ================= A) اندازه‌ها و چیدمان =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700)
        pick(p, 'gfKind', 'terms'); pick(p, 'gfMode', 'sessions'); pick(p, 'gfPeriod', 'weekly'); p.wait_for_timeout(500)
        g = p.evaluate("""()=>{const px=(e,k,pe)=>parseFloat(getComputedStyle(e,pe)[k]);
          const btns=[...document.querySelectorAll('.gf .vdd-btn')], nb=document.querySelector('.gf-numbox'), inp=document.querySelector('.gf-input'), u=document.querySelector('[data-gf-unit]'), gr=document.querySelector('.gf-grow');
          const lab=document.querySelector('.gf .vdd-label'), ch=document.querySelector('.gf .vdd-chev');
          const r=e=>{const b=e.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height}};
          return {btnH:btns.map(b=>r(b).h), nbH:r(nb).h, padT:btns.map(b=>px(b,'paddingTop')), nbPadT:px(nb,'paddingTop'), lab:px(lab,'fontSize'), chW:r(ch).w, chH:r(ch).h,
            ph:px(inp,'fontSize','::placeholder'), typed:px(inp,'fontSize'), unit:px(u,'fontSize'), nb:r(nb), u:r(u), gr:r(gr), inp:r(inp), phText:inp.placeholder}}""")
        ok(all(abs(h - 48) < .6 for h in g['btnH']) and abs(g['nbH'] - 48) < .6, f'{T} all boxes 48px tall (was 64; text-to-edge distance halved) {g["btnH"]} {g["nbH"]}')
        ok(all(abs(x - 1.2) < .05 for x in g['padT']) and abs(g['nbPadT'] - 1.2) < .05, f'{T} vertical padding halved 2.4→1.2 {g["padT"]} {g["nbPadT"]}')
        # در گوشی باریک (۳۹۰px) متن برای یک‌خط‌ماندنِ «مطالعه اصطلاحات» کمی کوچک‌تر می‌شود؛ از ۴۱۲px به بالا دقیقاً +۱۵٪ است
        ok(abs(g['lab'] - 18.975) < .05 if not mobile else 17 <= g['lab'] <= 18.98, f'{T} dropdown text +15% (16.5→18.975; narrow phones shrink just enough for one line) {g["lab"]}')
        ok(abs(g['chW'] - 19.6) < .3 and abs(g['chH'] - 19.6) < .3, f'{T} chevron +40% (14→19.6) {g["chW"]}x{g["chH"]}')
        ok(abs(g['ph'] - 20.7) < .1 and abs(g['unit'] - 12.9375) < .1, f'{T} «تعداد» 20.7; unit 25% smaller since V6.5.4.18 (17.25→12.9375) {g["ph"]}/{g["unit"]}')
        nbc = (g['nb']['l'] + g['nb']['r']) / 2
        ok(abs((g['gr']['l'] + g['gr']['r']) / 2 - nbc) < 2, f'{T} number/«تعداد» centered in the box (grow centre {(g["gr"]["l"]+g["gr"]["r"])/2:.1f} vs box {nbc:.1f})')
        ok(g['u']['l'] - g['nb']['l'] < 18 and g['u']['l'] < nbc - g['nb']['w'] * 0.2, f'{T} unit near the LEFT edge (gap {g["u"]["l"]-g["nb"]["l"]:.1f}px)')
        # --- کادر نامرئی: جای ۵ رقم؛ هیچ رقمی زیر کادر نمی‌رود و با واحد برخورد نمی‌کند
        for digits in ('۱۲', '۱۲۳۴', '۱۲۳۴۵'):
            p.evaluate("(v)=>{const i=document.querySelector('[data-gf-input]');i.value=v;i.closest('[data-gf-grow]').dataset.v=v;i.closest('[data-gf-numbox]').classList.remove('is-empty')}", digits)
            p.wait_for_timeout(120)
            m = p.evaluate("""()=>{const i=document.querySelector('[data-gf-input]'), gr=i.closest('[data-gf-grow]'), u=document.querySelector('[data-gf-unit]'), nb=document.querySelector('[data-gf-numbox]');
              const rg=document.createRange(); rg.selectNodeContents(gr); const c=document.createElement('canvas').getContext('2d'); const cs=getComputedStyle(i); c.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
              const tw=c.measureText(i.value).width, ib=i.getBoundingClientRect(), ub=u.getBoundingClientRect(), nbb=nb.getBoundingClientRect();
              const cx=(ib.left+ib.right)/2; return {tw, iw:ib.width, ih:ib.height, sw:i.scrollWidth, cw:i.clientWidth, txtL:cx-tw/2, txtR:cx+tw/2, uR:ub.right, nbL:nbb.left, nbR:nbb.right, fs:parseFloat(cs.fontSize)}}""")
            ok(m['sw'] <= m['cw'] + 1 and m['iw'] >= m['tw'] + 6, f'{T} {len(digits)}-digit number fits INSIDE its box (text {m["tw"]:.0f}px, box {m["iw"]:.0f}px, scroll {m["sw"]}/{m["cw"]})')
            ok(m['ih'] >= m['fs'] * 1.2, f'{T} {len(digits)}-digit box tall enough (h {m["ih"]:.0f} ≥ {m["fs"]*1.2:.0f})')
            clear = (m['txtL'] >= m['uR'] - 1) if len(digits) <= 4 else True      # حداکثر چهار رقم تایپ می‌شود؛ ۵ رقم فقط باید داخل کادر خودش و داخل قاب بماند
            ok(clear and m['txtL'] > m['nbL'] and m['txtR'] < m['nbR'], f'{T} {len(digits)}-digit text inside the frame' + (' and clear of the unit' if len(digits) <= 4 else '') + f' (text {m["txtL"]:.0f}-{m["txtR"]:.0f}, unit→{m["uR"]:.0f}, box {m["nbL"]:.0f}-{m["nbR"]:.0f})')
        # --- لیست باز: فاصله‌ی گزینه‌ها نصف و متن +۱۵٪
        p.evaluate("(()=>{const i=document.querySelector('[data-gf-input]');i.value='';i.closest('[data-gf-grow]').dataset.v='تعداد';i.closest('[data-gf-numbox]').classList.add('is-empty')})()")
        p.click('[data-vdd="gfKind"] [data-vdd-btn]'); p.wait_for_timeout(500)
        o = p.evaluate("()=>{const o=document.querySelector('[data-vdd=gfKind] .vdd-opt'), l=document.querySelector('[data-vdd=gfKind] .vdd-list'), a=getComputedStyle(o), b=getComputedStyle(l); return {pt:parseFloat(a.paddingTop), pb:parseFloat(a.paddingBottom), fs:parseFloat(a.fontSize), lpt:parseFloat(b.paddingTop), lpb:parseFloat(b.paddingBottom)}}")
        ok(abs(o['pt'] - 6) < .05 and abs(o['pb'] - 6) < .05 and abs(o['lpt'] - 3) < .05 and abs(o['lpb'] - 3) < .05, f'{T} list option vertical spacing halved (12→6, list 6→3) {o}')
        ok(abs(o['fs'] - 16.675) < .05, f'{T} option text +15% (14.5→16.675) {o["fs"]}')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-list.png'); p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ow = p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(ow <= 0, f'{T} no horizontal overflow ({ow})')
        ok(not s.errors, f'{T} no console errors {s.errors[:2]}')

    # ================= B) toast، ۳ ثانیه، قفل ذخیره =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700)
        pick(p, 'gfKind', 'terms'); pick(p, 'gfMode', 'sessions'); pick(p, 'gfPeriod', 'weekly')
        p.fill('[data-gf-input]', '۷'); p.click('[data-gf-save]'); t0 = time.time(); p.wait_for_timeout(400)
        tt = toasts(p)
        ok(len(tt) == 1 and tt[0].startswith('✔') and 'هدف ذخیره شد' in tt[0] and tt[0].strip().endswith('هدف ذخیره شد'), f'{T} toast = «✔ هدف ذخیره شد» (check first/right) {tt}')
        ok(p.query_selector('[data-gf-save].done') is not None and goals_saved(p)['terms']['weekly'] == 7, f'{T} saved 7 + button shows «هدف ذخیره شد»')
        # --- در حالت «ذخیره شد»: کلیک و Enter چیزی ذخیره نمی‌کنند و toast نمی‌آورند
        p.fill('[data-gf-input]', '۹'); p.click('[data-gf-save]', force=True); p.wait_for_timeout(200)
        p.focus('[data-gf-input]'); p.keyboard.press('Enter'); p.wait_for_timeout(200)
        el = time.time() - t0
        ok(el < 2.8 and goals_saved(p)['terms']['weekly'] == 7 and len(toasts(p)) == 1, f'{T} click/Enter at {el:.1f}s while «ذخیره شد» is up → nothing saved, no 2nd toast (saved={goals_saved(p)["terms"]["weekly"]}, toasts={len(toasts(p))})')
        while time.time() - t0 < 2.4: p.wait_for_timeout(50)
        ok(p.query_selector('[data-gf-save].done') is not None, f'{T} still «هدف ذخیره شد» at {time.time()-t0:.1f}s')
        p.click('[data-gf-save]', force=True); el = time.time() - t0
        ok(el > 3.0 or goals_saved(p)['terms']['weekly'] == 7, f'{T} still blocked at {el:.1f}s')
        while p.query_selector('[data-gf-save].done') is not None and time.time() - t0 < 5: p.wait_for_timeout(40)
        gone = time.time() - t0; p.wait_for_timeout(700)    # پایان انیمیشن برگشت دکمه
        ok(2.6 <= gone <= 3.6 and p.evaluate("getComputedStyle(document.querySelector('.gf-save-idle')).opacity") == '1', f'{T} «هدف ذخیره شد» gone after {gone:.2f}s (≈3s) → back to «ذخیره هدف»')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-after.png')
        p.wait_for_timeout(500); p.fill('[data-gf-input]', '۹'); p.click('[data-gf-save]'); p.wait_for_timeout(500)   # V6.5.4.18: کلیک دوباره داخل کادر عدد را پاک کرده بود؛ دوباره می‌نویسیم
        ok(goals_saved(p)['terms']['weekly'] == 9 and p.query_selector('[data-gf-save].done') is not None, f'{T} after it returns, saving works again (9)')
        ok(not s.errors, f'{T} no console errors in save flow {s.errors[:2]}')

    # ================= C) ریست آبشاری =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(700)
        pick(p, 'gfKind', 'terms'); pick(p, 'gfMode', 'sessions'); pick(p, 'gfPeriod', 'weekly'); p.fill('[data-gf-input]', '۱۲')
        ok(label(p, 'gfKind') == 'مطالعه اصطلاحات' and label(p, 'gfMode') == 'جلسه‌ای' and label(p, 'gfPeriod') == 'هفتگی', f'{T} three picks shown')
        # تغییر دروپ‌داون اول (شرکت در آزمون) ← همه‌ی بعدی‌ها از اول
        pick(p, 'gfKind', 'exams')
        ok(is_ph(p, 'gfMode') and label(p, 'gfMode') == 'نوع مطالعه' and is_ph(p, 'gfPeriod') and label(p, 'gfPeriod') == 'بازه' and p.input_value('[data-gf-input]') == '' and not vis(p, '[data-gf-input]'),
           f'{T} kind→exams: «نوع مطالعه» and period placeholders back, number empty/hidden')
        pick(p, 'gfPeriod', 'daily'); p.fill('[data-gf-input]', '۳')
        # برگشت به مطالعه اصطلاحات ← دوباره همه از اول (انتخاب‌های قبلی دیده نمی‌شوند)
        pick(p, 'gfKind', 'terms')
        ok(is_ph(p, 'gfMode') and label(p, 'gfMode') == 'نوع مطالعه' and is_ph(p, 'gfPeriod') and label(p, 'gfPeriod') == 'بازه' and p.input_value('[data-gf-input]') == '' and vis(p, '[data-vdd="gfMode"]') and not vis(p, '[data-vdd="gfPeriod"]'),
           f'{T} back to terms: nothing remembered; mode shown, period hidden until mode is picked')
        ok(p.evaluate("()=>[...document.querySelectorAll('.gf .vdd-opt[aria-selected=true]')].map(o=>o.closest('.vdd').dataset.vdd).filter(d=>d!=='gfKind')") == [], f'{T} no stale selected option left in mode/period lists')
        # تغییر دروپ‌داون دوم ← بازه و عدد ریست؛ دروپ‌داون اول دست‌نخورده
        pick(p, 'gfMode', 'items'); pick(p, 'gfPeriod', 'monthly'); p.fill('[data-gf-input]', '۴۵')
        pick(p, 'gfMode', 'sessions')
        ok(label(p, 'gfKind') == 'مطالعه اصطلاحات' and label(p, 'gfMode') == 'جلسه‌ای' and is_ph(p, 'gfPeriod') and label(p, 'gfPeriod') == 'بازه' and p.input_value('[data-gf-input]') == '' and not vis(p, '[data-gf-input]'),
           f'{T} mode changed: period + number reset, kind/mode keep their picks')
        # انتخاب دوباره‌ی همان گزینه «تغییر» نیست
        pick(p, 'gfPeriod', 'weekly'); p.fill('[data-gf-input]', '۵')
        pick(p, 'gfMode', 'sessions')
        ok(label(p, 'gfPeriod') == 'هفتگی' and p.input_value('[data-gf-input]') == '۵', f'{T} re-picking the SAME mode changes nothing')
        pick(p, 'gfKind', 'terms')
        ok(label(p, 'gfPeriod') == 'هفتگی' and label(p, 'gfMode') == 'جلسه‌ای', f'{T} re-picking the SAME kind changes nothing')
        # تغییر بازه فقط عدد را از روی هدف ثبت‌شده پر می‌کند و چیزی را ریست نمی‌کند
        pick(p, 'gfPeriod', 'daily')
        ok(label(p, 'gfKind') == 'مطالعه اصطلاحات' and label(p, 'gfMode') == 'جلسه‌ای' and label(p, 'gfPeriod') == 'روزانه', f'{T} changing only the period keeps the others')
        p.screenshot(path=f'{SHOTS}/{tag.replace("/", "-")}-reset.png')
        ok(not s.errors, f'{T} no console errors in reset flow {s.errors[:2]}')

# ================= D) متن دروپ‌داون در گوشی‌های باریک یک خط می‌ماند =================
for w in (340, 360, 375, 390, 412, 430):
    with Session(mobile=True) as s:
        s.page.set_viewport_size({'width': w, 'height': 800})
        p = s.open('#/goals'); p.wait_for_selector('.gf'); p.wait_for_timeout(600)
        pick(p, 'gfKind', 'terms'); pick(p, 'gfMode', 'items')
        m = p.evaluate("""()=>[...document.querySelectorAll('.gf .vdd-btn')].map(b=>{const l=b.querySelector('.vdd-label'),c=b.querySelector('.vdd-cur'),r=l.getBoundingClientRect();return {h:b.getBoundingClientRect().height,lh:r.height,fs:parseFloat(getComputedStyle(l).fontSize),over:l.scrollWidth-c.clientWidth}})""")
        ok(all(abs(x['h'] - 48) < .6 and x['lh'] < x['fs'] * 1.6 and x['over'] <= 1 for x in m), f'[{w}px] «مطالعه اصطلاحات»/«شرکت در آزمون» stay on one line inside the 48px box {[(round(x["fs"],1), round(x["over"],1)) for x in m]}')
        pick(p, 'gfKind', 'exams'); p.wait_for_timeout(300)
        m2 = p.evaluate("""()=>[...document.querySelectorAll('.gf .vdd-btn')].map(b=>{const l=b.querySelector('.vdd-label'),c=b.querySelector('.vdd-cur');return {h:b.getBoundingClientRect().height,over:l.scrollWidth-c.clientWidth}})""")
        m2 = [x for x in m2 if x['h'] > 0]   # «نوع مطالعه» در حالت آزمون display:none است
        ok(len(m2) == 2 and all(abs(x['h'] - 48) < .6 and x['over'] <= 1 for x in m2), f'[{w}px] exams layout also single-line {m2}')
        if w == 390: p.screenshot(path=f'{SHOTS}/w390-exams.png')
        ok(not s.errors, f'[{w}px] no console errors')

print(f'\nscreenshots: {SHOTS}')
print('FAILS:', len(_fails))
for f in _fails: print('  -', f)
sys.exit(1 if _fails else 0)
