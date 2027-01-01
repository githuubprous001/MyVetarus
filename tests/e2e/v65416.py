"""E2E مخصوص V6.5.4.16 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده (بندهای ۱۲ و ۱۳):
- لیست چکیده‌ها: متن مستطیل رنگی پررنگ (۹۰۰) و شفافیت ۱۰٪ کمتر
- پنجره‌ی چکیده بعد از جستجو: بدون مستطیل رنگی، خط دست‌نویس از پایین شروع می‌شود و کمی بزرگ‌تر از قبل است
- «مشاهده کامل چکیده/اصطلاح» و کلیک چیپ اصطلاح در پنجره‌ی چکیده: پنجره بلافاصله (بدون فریمِ بی‌پنجره) باز می‌شود و لیست در پس‌زمینه است
اجرا: python3 tests/e2e/v65416.py"""
import sys, os, tempfile, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V65416_SHOTS', tempfile.mkdtemp(prefix='v65416-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

def open_fact_sheet(p):
    """لیست چکیده‌ها ← چکیده ← چیپ ← پنجره‌ی اصطلاح ← «چکیده‌های مرتبط» ← ردیف چکیده (پنجره‌ی مسیر با چیپ‌ها)"""
    p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
    p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(400)
    p.click('.fact-row'); p.wait_for_selector('.term-chip'); p.wait_for_timeout(300)
    p.click('.term-chip'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(500)
    p.click('[data-sheet=term-full] .fc-related'); p.wait_for_timeout(450); p.click('[data-sheet=term-full] .fc-related')
    p.wait_for_selector('.sheet-overlay[data-sheet="1"]'); p.wait_for_timeout(300)
    p.evaluate("()=>document.querySelector('[data-sheet=term-full]')?.remove()")
    p.query_selector('.sheet .fact-row').click(); p.wait_for_selector('[data-sheet-full]'); p.wait_for_timeout(400)

# هر فریم ثبت می‌کند چند پنجره (.sheet-overlay) باز است؛ «فریمِ بی‌پنجره» یعنی لیست لحظه‌ای بی‌پوشش دیده شده
REC = """()=>{window.__rec={frames:[],start:performance.now()};const tick=()=>{window.__rec.frames.push(document.querySelectorAll('.sheet-overlay').length);if(performance.now()-window.__rec.start<1800)requestAnimationFrame(tick)};requestAnimationFrame(tick)}"""
def gaps(p):
    fr = p.evaluate("()=>window.__rec.frames")
    return fr, sum(1 for n in fr if n == 0)

for mobile, theme, tag in ((True, 'dark', 'mobile/dark'), (True, 'light', 'mobile/light'), (False, 'dark', 'desktop/dark'), (False, 'light', 'desktop/light')):
    T = f'[{tag}]'; fn = tag.replace('/', '-')
    # ================= بند ۱۲ — لیست و پنجره‌ی چکیده =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/')
        p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        found = None
        for q in ('پمپ سدیم', 'سدیم', 'پتاسیم', 'کلسیم', 'غشا', 'سلول', 'انرژی', 'فشار'):
            p.fill('.fact-search', q); p.wait_for_timeout(450)
            if p.query_selector('.fact-results .fs-hit'): found = q; break
        ok(found is not None, f'{T}: list search shows a coloured (fs-hit) fragment (query «{found}»)')
        if found:
            st = p.evaluate("()=>{const e=document.querySelector('.fact-results .fs-hit'),c=getComputedStyle(e);return {w:c.fontWeight,bg:c.backgroundColor,sh:c.boxShadow}}")
            m = re.match(r'rgba?\(([^)]+)\)', st['bg']); a = float(m.group(1).split(',')[3]) if m and len(m.group(1).split(',')) > 3 else 1.0
            ok(st['w'] == '900', f'{T}: text inside coloured fragment is boldest (900): {st["w"]}')
            ok(abs(a - (0.45 if theme == 'light' else 0.32)) < 0.011, f'{T}: fragment alpha 10 points lower ({a} vs old {0.55 if theme == "light" else 0.42})')
            p.screenshot(path=f'{SHOTS}/list-{fn}.png')
        # پنجره‌ی چکیده بعد از جستجو
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(450)
        p.click('.fact-row'); p.wait_for_selector('.sheet-overlay[data-sheet="full"] .q-hit', timeout=6000)
        p.wait_for_timeout(2600)   # ۰٫۵ تأخیر + کشیدن خط + رنگی‌شدن (قبلاً)
        info = p.evaluate("""()=>{const hs=[...document.querySelectorAll('.sheet-overlay[data-sheet="full"] .q-hit')];
          return hs.map(h=>{const sv=h.querySelector('.q-pen'),pa=sv&&sv.querySelector('path'),c=getComputedStyle(h);
            const d=pa?pa.getAttribute('d'):'';const m=d.match(/^M([\\d.\\-]+),([\\d.\\-]+)/);
            return {on:h.classList.contains('on'),pen:!!sv,bg:c.backgroundColor,sh:c.boxShadow,w:sv?+sv.getAttribute('width'):0,h:sv?+sv.getAttribute('height'):0,sy:m?+m[2]:null,left:sv?sv.style.left:'',top:sv?sv.style.top:'',lat:/[A-Za-z]/.test(h.textContent),tw:h.getBoundingClientRect().width,th:h.getBoundingClientRect().height}})}""")
        ok(len(info) >= 1, f'{T}: {len(info)} highlighted phrase(s) in the fact window')
        pens = [i for i in info if i['pen']]
        ok(len(pens) >= 1, f'{T}: hand-drawn line present on {len(pens)} phrase(s)')
        ok(all(i['on'] for i in pens), f'{T}: phrases reached the "on" phase (timing unchanged)')
        ok(all(i['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and (i['sh'] == 'none' or re.match(r'rgba\(\d+, \d+, \d+, 0\)', i['sh'])) for i in info), f'{T}: NO coloured rectangle (bg transparent, no box-shadow): {[(i["bg"], i["sh"], i["on"], i["pen"]) for i in info if i["bg"] not in ("rgba(0, 0, 0, 0)", "transparent") or not (i["sh"] == "none" or i["sh"].startswith("rgba(255, 214, 74, 0)"))]}')
        ok(all(i['sy'] > i['h'] / 2 for i in pens), f'{T}: line starts at the BOTTOM half (start y {[round(i["sy"],1) for i in pens[:3]]} of height {[round(i["h"],1) for i in pens[:3]]})')
        ok(all(abs(i['w'] - (i['tw'] + 2 * ((10 + i['tw'] * 0.12) if i['lat'] else 8))) < 1.5 and abs(i['h'] - (i['th'] + (32 if i['lat'] else 12))) < 1.5 for i in pens),   # V6.5.4.20: Latin words use a larger ring
            f'{T}: circle slightly larger — padding 8×6 (was 7×5): svg {pens[0]["w"]:.1f}×{pens[0]["h"]:.1f} for text {pens[0]["tw"]:.1f}×{pens[0]["th"]:.1f}')
        p.screenshot(path=f'{SHOTS}/fact-window-{fn}.png')
        ok(not s.errors, f'{T}: no console/page errors (item 12) {s.errors[:2]}')

    # ================= بند ۱۳ — باز شدن فوری =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        # (الف) پنجره‌ی مسیر ← «مشاهده کامل چکیده»
        fid = p.evaluate("()=>document.querySelector('.sheet-overlay[data-sheet=\"1\"] .sheet-crumbs .crumb-current').textContent.trim()").replace('چکیده', '').strip()
        p.evaluate(REC); p.click('.sheet-overlay[data-sheet="1"] [data-sheet-full]'); p.wait_for_timeout(1900)
        fr, g = gaps(p)
        ok(g == 0, f'{T}: «مشاهده کامل چکیده»: never a frame without a window (no list flash) — {len(fr)} frames, {g} empty')
        ok(p.evaluate("()=>document.querySelectorAll('.sheet-overlay').length") == 1 and p.query_selector('.sheet-overlay[data-sheet="full"]') is not None, f'{T}: exactly one window left: the full fact window')
        ok(p.evaluate("()=>document.querySelector('.sheet-overlay[data-sheet=\"full\"]').dataset.fid") == fid, f'{T}: full window is for fact {fid}')
        ok('#/facts/' in p.url and 'list' in p.url and p.query_selector('.fact-results .fact-row') is not None, f'{T}: list is behind it ({p.url.split("#")[1]})')
        ok(p.evaluate("()=>document.querySelector('.fact-results .fact-row.is-opened, .fact-results .fact-row[data-id=\"%s\"]')?.classList.contains('is-opened')" % fid), f'{T}: row of the fact marked opened (study record still done)')
        p.screenshot(path=f'{SHOTS}/full-fact-{fn}.png')
        p.keyboard.press('Escape'); p.wait_for_timeout(500)
        ok(p.query_selector('.sheet-overlay') is None and '#/facts/' in p.url, f'{T}: Esc closes the window and stays on the list')
        ok(not s.errors, f'{T}: no errors (fact full) {s.errors[:2]}')

    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); open_fact_sheet(p)
        # (ب) چیپ اصطلاح در پنجره‌ی مسیر ← کارت اصطلاح ← «مشاهده کامل اصطلاح»
        chip = p.query_selector('.sheet-overlay[data-sheet="1"] .sheet-body .term-chip:not(.is-current)'); tid = chip.get_attribute('data-term'); en = chip.inner_text().strip()
        chip.click(); p.wait_for_selector('.sheet-overlay[data-kind="termcard"] .term-card', timeout=6000); p.wait_for_timeout(400)
        p.evaluate(REC); p.click('.sheet-overlay[data-kind="termcard"] [data-sheet-full]'); p.wait_for_timeout(1900)
        fr, g = gaps(p)
        ok(g == 0, f'{T}: «مشاهده کامل اصطلاح»: never a frame without a window — {len(fr)} frames, {g} empty')
        ok(p.evaluate("()=>document.querySelectorAll('.sheet-overlay').length") == 1 and p.evaluate("()=>document.querySelector('.sheet-overlay').dataset.sheet") == 'term-full', f'{T}: exactly one window left: the term card')
        ok(p.evaluate("()=>document.querySelector('.sheet-overlay').dataset.tid") == tid and p.evaluate("()=>document.querySelector('.sheet-overlay .term-en')?.textContent.trim()") == en, f'{T}: card is for {en}')
        ok('study/physio1' in p.url.split('#')[1] and p.evaluate("()=>localStorage.getItem('vet-study-mode')") == 'list' and p.query_selector('.term-list .term-row') is not None, f'{T}: terms list is behind it ({p.url.split("#")[1]})')
        ok(p.evaluate("()=>!!document.querySelector('.term-row[data-term-open=\"%s\"]')?.classList.contains('is-opened')" % tid), f'{T}: term row marked opened (study record still done)')
        ok(p.query_selector('.sheet-overlay .fc-related, .sheet-overlay [data-tf-speak]') is not None, f'{T}: list-window card has its tools (speaker/related/flag)')
        p.screenshot(path=f'{SHOTS}/full-term-{fn}.png')
        # Back گوشی: فقط پنجره بسته می‌شود
        h = p.url.split('#')[1]
        p.go_back(); p.wait_for_timeout(700)
        ok(p.query_selector('.sheet-overlay') is None and p.url.split('#')[1] == h, f'{T}: Back closes only the window; list stays ({p.url.split("#")[1]})')
        ok(not s.errors, f'{T}: no errors (term full) {s.errors[:2]}')

    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/')
        # (پ) چیپ اصطلاح داخل پنجره‌ی کامل چکیده (از لیست چکیده‌ها) ← کارت اصطلاح فوری
        p.goto(p.url.split('#')[0] + '#/facts/physio1/list'); p.wait_for_selector('#factsRoot', timeout=8000)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(450)
        p.click('.fact-row'); p.wait_for_selector('.sheet-overlay[data-sheet="full"] .term-chip', timeout=6000); p.wait_for_timeout(400)
        chip = p.query_selector('.sheet-overlay[data-sheet="full"] .term-chip'); tid = chip.get_attribute('data-term')
        p.evaluate(REC); chip.click(); p.wait_for_timeout(1900)
        fr, g = gaps(p)
        ok(g == 0, f'{T}: chip in full fact window → term card: never a frame without a window — {len(fr)} frames, {g} empty')
        ok(p.evaluate("()=>[...document.querySelectorAll('.sheet-overlay')].map(o=>o.dataset.sheet).join()") == 'full,term-full' and p.evaluate("()=>document.querySelector('[data-sheet=term-full]').dataset.tid") == tid, f'{T}: term card of the chip opens over the fact window')
        ok('facts/physio1' in p.url.split('#')[1], f'{T}: the abstracts page stays behind it ({p.url.split("#")[1]})')
        ok(not s.errors, f'{T}: no errors (chip) {s.errors[:2]}')

print(f'\nscreenshots: {SHOTS}')
if _fails:
    print(f'\n{len(_fails)} FAILED'); sys.exit(1)
print('\nALL PASSED')
