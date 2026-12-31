"""E2E مخصوص V6.5.4.5 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط صفحه‌هایی که تغییر کرده‌اند (لیست چکیده‌ها + پنجره‌ی چکیده/اصطلاح):
۱۱) جستجوی لیست چکیده‌ها از اصطلاح فقط واژه و معنی فارسی را می‌گردد؛ ۱۲) Back پنجره‌ی باز را می‌بندد (چکیده و اصطلاح)؛
۱۳) ۰٫۵ ثانیه بعد از باز شدن پنجره خطِ دست‌نویس دورِ کلمه (و دورِ واژه‌ی انگلیسیِ چیپ اصطلاح) و بعد کلاس on؛ از V6.5.4.16 بدون مستطیل رنگی.
اجرا: python3 tests/e2e/v6545.py"""
import sys, os, json, tempfile, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
from playwright.sync_api import TimeoutError as PWTimeout
SHOTS = os.environ.get('V6545_SHOTS', tempfile.mkdtemp(prefix='v6545-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

TERM_ROW = "document.querySelectorAll('.fact-results .fact-row')"
def hash_of(p): return p.evaluate("()=>location.hash")
def back(p, ms=700):
    p.evaluate("()=>history.back()"); p.wait_for_timeout(ms)
def open_list(s, q):
    p = s.page
    p.goto(s.base + '/index.html#/facts/physio1/list'); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
    p.fill('.fact-search', q); p.wait_for_timeout(500)
    return p

for tag, mobile in (('mobile', True), ('desktop', False)):
  for theme in ('dark', 'light'):
    T = f'{tag}/{theme}'
    # ================= ۱۱: جستجو فقط در واژه و ترجمه‌ی اصطلاح =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = open_list(s, 'سلول')
        # نام‌ها از داده‌ی خود پروژه (V6.5.4.52)؛ اگر خالی باشد تست باید بشکند
        names = set(p.evaluate("async()=>{const b='/data/lessons/physio1/',g=u=>fetch(b+u).then(r=>r.json());const m=await g('lesson.json');return (await Promise.all(m.topics.map(t=>g(t.terms)))).flatMap(d=>d.terms.flatMap(t=>[t.en,t.fa]))}"))
        subs = p.evaluate("""()=>[...document.querySelectorAll('.fact-results .fact-row-sub')].map(e=>({label:e.querySelector('.fact-row-sub-label').innerText.trim(),text:[...e.childNodes].filter(n=>!(n.classList&&n.classList.contains('fact-row-sub-label'))).map(n=>n.textContent).join('').replace(/[…\\s]+/g,' ').trim()}))""")
        term_subs = [x for x in subs if x['label'].startswith('اصطلاح')]
        ok(len(subs) > 0, f'{T}: (11) search «سلول» shows rows with a 2nd line ({len(subs)})')
        bad = [x for x in term_subs if x['text'] not in names]
        ok(term_subs and not bad, f'{T}: (11) every «اصطلاح …» 2nd line is only the term word or its Persian meaning, never its definition/usage {bad[:3]}')
        ok(all(len(x['text']) <= 40 for x in term_subs), f'{T}: (11) term lines are short (word/meaning only) {[len(x["text"]) for x in term_subs][:8]}')
        # عبارتی که فقط در «تعریف» یک اصطلاح هست پیدا نمی‌شود
        p.fill('.fact-search', 'کروموزوم'); p.wait_for_timeout(500)
        ok(p.query_selector('.fact-results .fact-row') is None and 'نتیجه‌ای پیدا نشد' in p.inner_text('.fact-results'), f'{T}: (11) a word that exists only inside a term definition finds nothing')
        # واژه‌ی انگلیسی و ترجمه‌ی فارسیِ اصطلاح هنوز پیدا می‌شوند
        p.fill('.fact-search', 'Adenylyl cyclase'); p.wait_for_timeout(500)
        ids = p.evaluate("()=>[...document.querySelectorAll('.fact-results .fact-id')].map(e=>e.textContent.trim())")
        ok('PY1-015' in ids, f'{T}: (11) English term word still finds its fact {ids[:5]}')
        p.fill('.fact-search', 'آدنیلیل سیکلاز'); p.wait_for_timeout(500)
        ids = p.evaluate("()=>[...document.querySelectorAll('.fact-results .fact-id')].map(e=>e.textContent.trim())")
        ok('PY1-015' in ids, f'{T}: (11) Persian meaning of the term still finds its fact {ids[:5]}')
        p.fill('.fact-search', 'انتقال فعال اولیه'); p.wait_for_timeout(500)
        ok(len(p.query_selector_all('.fact-results .fact-row')) > 0, f'{T}: (11) «انتقال فعال اولیه» (Persian of primary active transport) finds rows')
        p.screenshot(path=f'{SHOTS}/search-{tag}-{theme}.png')
        ok(not s.errors, f'{T}: (11) no page errors {s.errors}')

    # ================= ۱۲: Back پنجره را می‌بندد =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.page
        p.goto(s.base + '/index.html#/'); p.wait_for_selector('main.content', timeout=8000)
        p.evaluate("()=>{location.hash='#/facts/physio1/list'}"); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
        list_hash = hash_of(p)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(500)
        p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]'); p.wait_for_timeout(300)
        back(p)
        ok(p.query_selector('.sheet-overlay') is None, f'{T}: (12) Back closes the abstract window')
        ok(hash_of(p) == list_hash and p.query_selector('.fact-search') is not None and p.input_value('.fact-search') == 'پمپ سدیم' and p.query_selector('.fact-results .fact-row') is not None,
           f'{T}: (12) the list (page + search text + results) stays exactly where it was, route {hash_of(p)}')
        back(p, 900)
        ok(hash_of(p) in ('#/', '') or p.query_selector('.fact-search') is None, f'{T}: (12) the NEXT Back leaves the list (one press, no leftover entry) → {hash_of(p)!r}')
        # بستن با روش دیگر (کلیک بیرون) ← ورودیِ اضافه برداشته می‌شود، یک Back از لیست خارج می‌کند
        p.evaluate("()=>history.forward()"); p.wait_for_timeout(700)
        if p.query_selector('.fact-search') is None:
            p.evaluate("()=>{location.hash='#/facts/physio1/list'}"); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(500)
        p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]'); p.wait_for_timeout(300)
        p.mouse.click(5, 5); p.wait_for_timeout(700)   # کلیک روی پس‌زمینه‌ی تیره
        ok(p.query_selector('.sheet-overlay') is None, f'{T}: (12) outside click still closes the window')
        back(p, 900)
        ok(p.query_selector('.fact-search') is None and hash_of(p) != list_hash, f'{T}: (12) after closing by outside click ONE Back leaves the list (no extra entry) → {hash_of(p)!r}')
        # Escape هم ورودیِ اضافه را برمی‌دارد
        p.evaluate("()=>history.forward()"); p.wait_for_timeout(700)
        p.fill('.fact-search', 'پمپ سدیم'); p.wait_for_timeout(500)
        p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]'); p.wait_for_timeout(300)
        p.keyboard.press('Escape'); p.wait_for_timeout(700)
        back(p, 900)
        ok(p.query_selector('.fact-search') is None, f'{T}: (12) after Esc ONE Back leaves the list')

        ok(not s.errors, f'{T}: (12) no page errors {s.errors}')

    # چیپ اصطلاح ← پنجره‌ی اصطلاح در «لیست»؛ Back آن پنجره را می‌بندد و روی صفحه‌ی اصطلاحات می‌ماند
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.page
        p.goto(s.base + '/index.html#/'); p.wait_for_selector('main.content', timeout=8000)
        p.evaluate("()=>{location.hash='#/facts/physio1/list'}"); p.wait_for_selector('#factsRoot .fact-search', timeout=8000); p.wait_for_timeout(500)
        p.fill('.fact-search', 'آدنیلیل سیکلاز'); p.wait_for_timeout(600)
        p.click('.fact-results .fact-row[data-id="PY1-015"]'); p.wait_for_selector('.sheet-overlay[data-sheet=full] .term-chip'); p.wait_for_timeout(300)
        p.click('.sheet-overlay[data-sheet=full] .term-chip >> nth=0'); p.wait_for_selector('[data-sheet=term-full]', timeout=6000); p.wait_for_timeout(700)
        terms_hash = hash_of(p)
        ok('study/' in terms_hash and p.query_selector('.sheet-overlay[data-sheet=full]') is None, f'{T}: (12) chip → terms page with the term window {terms_hash}')
        back(p)
        ok(p.query_selector('.sheet-overlay') is None and hash_of(p) == terms_hash and p.query_selector('.term-row') is not None, f'{T}: (12) Back closes the TERM window and stays on the terms list {hash_of(p)}')
        back(p, 1200)
        ok('/facts/' in hash_of(p) and p.query_selector('.sheet-overlay') is None, f'{T}: (12) next Back returns to the abstracts list in ONE press {hash_of(p)}')
        ok(not s.errors, f'{T}: (12) chip flow no page errors {s.errors}')

    # ================= ۱۳: ۰٫۵ ثانیه، اول خط، بعد هایلایت =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = open_list(s, 'آدنیلیل سیکلاز')
        row = '.fact-results .fact-row[data-id="PY1-015"]'
        # اسکرین‌شات‌ها در یک بازکردنِ جدا گرفته می‌شوند تا روی زمان‌بندی اثر نگذارند
        p.click(row); p.wait_for_selector('.sheet-overlay[data-sheet=full] .q-pen', state='attached'); p.wait_for_timeout(250)
        if p.query_selector('.sheet-overlay[data-sheet=full] .q-hit.on') is None: p.screenshot(path=f'{SHOTS}/pen-drawing-{tag}-{theme}.png')
        p.wait_for_selector('.sheet-overlay[data-sheet=full] .q-hit.on', state='attached'); p.wait_for_timeout(150)
        p.screenshot(path=f'{SHOTS}/pen-highlight-{tag}-{theme}.png')
        p.keyboard.press('Escape'); p.wait_for_selector('.sheet-overlay', state='detached'); p.wait_for_timeout(700)
        # سنجش داخل خودِ صفحه (performance.now): t0 = لحظه‌ی کلیک؛ pen و on = اولین ظهورشان
        p.evaluate("""()=>{const fx=window.__fx={t0:null,pen:null,on:null,off:null,dur:null};
          document.addEventListener('click',()=>{fx.t0=performance.now()},{capture:true,once:true});
          const sel='.sheet-overlay[data-sheet=full] ';
          const mo=new MutationObserver(()=>{if(fx.t0===null)return;const now=performance.now();
            const line=document.querySelector(sel+'.q-pen path');
            if(fx.pen===null&&line){fx.pen=(now-fx.t0)/1000;fx.dur=parseFloat(getComputedStyle(line).transitionDuration);}
            const hit=document.querySelector(sel+'.q-hit.on');
            if(hit){fx.on=(now-fx.t0)/1000;const path=hit.querySelector('.q-pen path');
              fx.off=path?parseFloat(getComputedStyle(path).strokeDashoffset):null;mo.disconnect();}});
          mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
          fx.c_pen=fx.c_on=null;
          const cmo=new MutationObserver(()=>{const c=document.querySelector(sel+'.term-chip .q-hit');if(fx.t0===null||!c)return;const now=(performance.now()-fx.t0)/1000;
            if(fx.c_pen===null&&c.querySelector('.q-pen'))fx.c_pen=now;
            if(c.classList.contains('on')){fx.c_on=now;cmo.disconnect();}});
          cmo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});}""")
        p.click(row)
        p.wait_for_selector('.sheet-overlay[data-sheet=full] .term-chip')
        try: p.wait_for_function("()=>window.__fx.on!==null", timeout=3800)
        except PWTimeout: pass
        fx = p.evaluate("()=>window.__fx")
        t_pen, t_on = fx['pen'], fx['on']
        dur = fx['dur']
        print(f'TIMING {T}: t_pen={t_pen and round(t_pen,3)} t_on={t_on and round(t_on,3)} dur={dur} off={fx["off"]}')
        ok(t_pen is not None and .45 <= t_pen <= 1.0, f'{T}: (13) the pen starts ≈0.5 s after the window opens (t={t_pen and round(t_pen,2)})')
        ok(t_on is not None and t_pen is not None and t_on - t_pen >= .45, f'{T}: (13) the highlight starts only AFTER the line has been drawn (pen {t_pen and round(t_pen,2)} s → highlight {t_on and round(t_on,2)} s)')
        # dashoffset در لحظه‌ی رنگ به زمان رسیدن فریم وابسته است؛ پس قراردادِ برنامه سنجیده می‌شود: رنگ بعد از کلِ مدتِ کشیدن، و خط در پایان کامل
        try: p.wait_for_function("()=>{const s=document.querySelector('.sheet-overlay[data-sheet=full] .q-hit .q-pen path');return !!s&&parseFloat(getComputedStyle(s).strokeDashoffset)<1.5}", timeout=1000); full = True
        except PWTimeout: full = False
        ok(full and dur is not None and dur >= .5 and t_on is not None and t_pen is not None and t_on - t_pen >= dur, f'{T}: (13) the highlight waits for the whole drawing time and the line completes (draw {dur} s, pen→highlight {t_on and t_pen and round(t_on-t_pen,3)} s, complete={full})')
        # چیپِ پایین (اگر زیر لبه‌ی پنجره باشد) از لحظه‌ی دیده‌شدن نوبتش می‌شود: اول خط، بعد رنگ
        p.evaluate("()=>{const c=document.querySelector('.sheet-overlay[data-sheet=full] .term-chip .q-hit');c.scrollIntoView({block:'center'})}")
        try: p.wait_for_function("()=>window.__fx.c_on!==null", timeout=3000)
        except PWTimeout: pass
        c_pen, c_on = p.evaluate("()=>[window.__fx.c_pen,window.__fx.c_on]")
        print(f'TIMING {T}: c_pen={c_pen and round(c_pen,3)} c_on={c_on and round(c_on,3)}')
        ok(c_pen is not None and c_on is not None and c_on - c_pen >= .45, f'{T}: (13) chip word «Adenylyl cyclase»: line first ({c_pen and round(c_pen,2)} s), highlight after the line ({c_on and round(c_on,2)} s)')
        p.wait_for_timeout(400)   # بعد از transition ۰٫۲۵ ثانیه‌ای، تا پس‌زمینه‌ی واقعی سنجیده شود
        g = p.evaluate("""()=>{const o=document.querySelector('.sheet-overlay[data-sheet=full]');return [...o.querySelectorAll('.q-hit')].map(m=>{const s=m.querySelector('.q-pen'),r=m.getBoundingClientRect(),q=s?s.getBoundingClientRect():null,pa=s?s.querySelector('path'):null;
          return {txt:m.textContent,chip:!!m.closest('.term-chip'),pen:!!s,around:q?(q.left<r.left-4&&q.right>r.right+4&&q.top<r.top-2&&q.bottom>r.bottom+2):false,stroke:pa?getComputedStyle(pa).stroke:null,w:pa?getComputedStyle(pa).strokeWidth:null,on:m.classList.contains('on'),bg:getComputedStyle(m).backgroundColor,shadow:getComputedStyle(m).boxShadow,
            vis:!!s&&getComputedStyle(s).display!=='none'&&+getComputedStyle(s).opacity>.5}})}""")
        chips = [x for x in g if x['chip']]
        ok(any(x['txt'] == 'Adenylyl cyclase' for x in chips), f'{T}: (13) the related-term chip whose PERSIAN meaning matches gets its English word marked ({[x["txt"] for x in chips]})')
        ok(all(x['pen'] and x['around'] for x in g) and len(g) > 0, f'{T}: (13) every searched word (text + chip) has the line drawn AROUND it {[(x["txt"][:14], x["around"]) for x in g]}')
        want = 'rgb(245, 183, 0)' if theme == 'dark' else 'rgb(217, 145, 0)'
        ok(all(x['stroke'] == want and x['w'] == '2.5px' for x in g), f'{T}: (13) same yellow pen colour as the list underline {set((x["stroke"],x["w"]) for x in g)}')
        ok(any(x['on'] for x in g) and all(x['bg'] == 'rgba(0, 0, 0, 0)' and x['shadow'] == 'none' and x['vis'] for x in g),
           f'{T}: (13) no highlight rectangle (V6.5.4.16), the hand-drawn line is visible {[(x["on"], x["bg"], x["shadow"], x["vis"]) for x in g]}')
        # پایان: ۴ ثانیه بعد از شروع رنگ همه چیز محو می‌شود
        p.wait_for_timeout(5200)
        e = p.evaluate("()=>({on:document.querySelectorAll('.q-hit.on').length,off:document.querySelectorAll('.q-hit.pen-off').length,op:[...document.querySelectorAll('.q-pen')].map(x=>getComputedStyle(x).opacity)})")
        ok(e['on'] == 0 and e['off'] > 0 and all(float(o) < .05 for o in e['op']), f'{T}: (13) colour and line fade after 4 s {e}')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        ok(not s.errors, f'{T}: (13) no page errors {s.errors}')

# کاهش حرکت: فقط هایلایت، بدون خط
with Session(mobile=True) as s:
    p = s.page; p.emulate_media(reduced_motion='reduce')
    p = open_list(s, 'پمپ سدیم'); p.click('.fact-results .fact-row >> nth=0'); p.wait_for_selector('.sheet-overlay[data-sheet=full]'); p.wait_for_timeout(1000)
    r = p.evaluate("()=>({pens:[...document.querySelectorAll('.q-pen')].filter(x=>getComputedStyle(x).display!=='none').length,on:document.querySelectorAll('.q-hit.on').length})")
    ok(r['pens'] == 0 and r['on'] > 0, f'reduced-motion: highlight only, no pen line {r}')
    ok(not s.errors, f'reduced-motion: no page errors {s.errors}')

print(f'\nscreenshots: {SHOTS}')
print('FAILED: ' + str(len(_fails)) if _fails else 'ALL PASS')
sys.exit(1 if _fails else 0)
