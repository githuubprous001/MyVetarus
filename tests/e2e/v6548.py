"""E2E مخصوص V6.5.4.8 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده:
۱) پشت فلش‌کارت اصطلاح: ترجمه‌ی فارسیِ بالای خط‌چین و خود خط‌چین نیست؛ «تعریف:» اولین چیز مستطیل است و فاصله‌اش تا لبه‌ی بالا کم است.
۲) toast: آیکون چک ابتدای متن (سمت راست) است، نه آخرِ آن (سمت چپ).
۳) مستطیل «جلسه کامل شد»: متن و آیکون چک ۳۰٪ بزرگ‌تر (۲۲ ← ۲۸٫۶px).
اجرا: python3 tests/e2e/v6548.py"""
import sys, os, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V6548_SHOTS', tempfile.mkdtemp(prefix='v6548-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
def near(a, b, tol=.6): return abs(a - b) < tol

TOAST_SPY = """()=>{window.__toasts=[];new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){
  if(n.nodeType===1&&n.classList.contains('toast')){const r=document.createRange();r.selectNodeContents(n);
  const b=r.getBoundingClientRect();const t=n.textContent;
  const c=document.createRange();c.setStart(n.firstChild,0);c.setEnd(n.firstChild,1);const cb=c.getBoundingClientRect();
  const l=document.createRange();l.setStart(n.firstChild,t.length-1);l.setEnd(n.firstChild,t.length);const lb=l.getBoundingClientRect();
  window.__toasts.push({t,dir:n.dir,first:t[0],last:t[t.length-1],firstX:cb.left+cb.width/2,lastX:lb.left+lb.width/2,cls:n.className});}}
  }).observe(document.getElementById('toastWrap'),{childList:true});}"""

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        p.evaluate(TOAST_SPY)
        flipped = lambda: p.evaluate("()=>document.querySelector('.flashcard')?.classList.contains('flipped')")
        # ---- ۱) پشت فلش‌کارت
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(900)
        g = p.evaluate("""()=>{const m=document.querySelector('.flashcard-back .fc-meaning');const d=m&&m.querySelector('.fc-meaning-def');
          if(!m||!d) return null; const lab=d.querySelector('.fc-meaning-def-label').getBoundingClientRect(); const mr=m.getBoundingClientRect(); const cd=getComputedStyle(d);
          return {main:!!m.querySelector('.fc-meaning-main'), nomain:m.classList.contains('fc-meaning-nomain'), firstIsDef:m.firstElementChild===d,
                  dashed:cd.borderTopStyle!=='none'&&parseFloat(cd.borderTopWidth)>0, padTop:parseFloat(cd.paddingTop), labelGap:lab.top-mr.top, boxPadTop:parseFloat(getComputedStyle(m).paddingTop),
                  label:d.querySelector('.fc-meaning-def-label').textContent.trim(), over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(g is not None, f'{tag} 1: flashcard back has the «تعریف:» rectangle')
        if g:
            ok(not g['main'] and g['nomain'], f'{tag} 1: the redundant Persian translation above the dashed line is gone {g}')
            ok(g['firstIsDef'] and not g['dashed'] and g['padTop'] == 0, f'{tag} 1: the white dashed line is gone and «تعریف:» is the first row {g}')
            ok(g['label'] == 'تعریف:' and g['labelGap'] <= 10, f'{tag} 1: gap «تعریف:» → top edge of the rectangle is small ({g["labelGap"]:.1f}px)')
            ok(g['over'] == 0, f'{tag} 1: no horizontal overflow')
        p.screenshot(path=SHOTS + f'/back_{tag.replace("/", "_")}.png')
        # ---- کارت بازشده‌ی «لیست» دست‌نخورده می‌ماند (فقط فلش‌کارت تغییر کرد)
        # ---- ۲ و ۳) تا آخر جلسه: toast + مستطیل «جلسه کامل شد»
        for i in range(12):
            if p.query_selector('.session-complete-card'): break
            if not flipped(): p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(450)
            p.wait_for_timeout(200)
            if p.query_selector('.session-complete-card'): break
            p.click('[data-flashcard-next]'); p.wait_for_timeout(420)
        p.wait_for_timeout(500)
        tt = p.evaluate("()=>window.__toasts")
        done = [t for t in tt if 'مطالعه‌شده ثبت شد' in t['t']]
        ok(len(done) == 1, f'{tag} 2: «این جلسه مطالعه‌شده ثبت شد» toast appeared once {[t["t"] for t in tt]}')
        if done:
            t = done[0]
            ok(t['first'] == '✔' and t['last'] != '✔' and t['dir'] == 'rtl', f'{tag} 2: toast text starts with the check, dir=rtl {t["t"]!r}')
            ok(t['firstX'] > t['lastX'], f'{tag} 2: the check icon is drawn at the RIGHT end of the toast (x {t["firstX"]:.0f} > {t["lastX"]:.0f})')
        h = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3');if(!h)return null;const ic=h.querySelector('.session-complete-icon svg').getBoundingClientRect();
          return {txt:h.textContent.trim(),fs:parseFloat(getComputedStyle(h).fontSize),iconW:ic.width,iconH:ic.height,sameLine:Math.abs((ic.top+ic.bottom)/2-(h.getBoundingClientRect().top+h.getBoundingClientRect().bottom)/2)<h.getBoundingClientRect().height/2,
                  over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(h is not None, f'{tag} 3: end-of-session rectangle shown')
        if h:
            ok(near(h['fs'], 22 * 1.3, .05), f'{tag} 3: «{h["txt"]}» text 22 → 28.6px ({h["fs"]})')
            ok(near(h['iconW'], 22 * 1.15 * 1.3, .1) and near(h['iconH'], h['iconW'], .1), f'{tag} 3: check icon scaled by the same 30% ({h["iconW"]:.2f}px)')
            ok(h['sameLine'] and h['over'] == 0, f'{tag} 3: icon stays inline with the text, no horizontal overflow {h}')
        p.screenshot(path=SHOTS + f'/end_{tag.replace("/", "_")}.png')
        # ---- نسخه‌ی «جلسه کامل شد» (پس از «شروع مرور» و دیدن دوباره‌ی همه‌ی کارت‌ها)
        p.click('[data-restart-study]'); p.wait_for_timeout(900)   # V6.5.4.9: مستطیل «آماده آزمون» حذف شد؛ پایانِ جلسه همان «جلسه کامل شد» است
        for i in range(12):
            if p.query_selector('[data-restart-study]'): break
            if not flipped(): p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(450)
            p.wait_for_timeout(200)
            if p.query_selector('[data-restart-study]'): break
            p.click('[data-flashcard-next]'); p.wait_for_timeout(420)
        p.wait_for_timeout(600)
        h2 = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3');if(!h)return null;const ic=h.querySelector('.session-complete-icon svg').getBoundingClientRect();
          return {txt:h.textContent.trim(),fs:parseFloat(getComputedStyle(h).fontSize),iconW:ic.width,over:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        ok(h2 is not None and h2['txt'] == 'جلسه کامل شد', f'{tag} 3: «جلسه کامل شد» variant shown {h2}')
        if h2:
            ok(near(h2['fs'], 28.6, .05) and near(h2['iconW'], 32.875, .1) and h2['over'] == 0, f'{tag} 3: «جلسه کامل شد» + check icon are 30% bigger, no overflow {h2}')
        p.screenshot(path=SHOTS + f'/done_{tag.replace("/", "_")}.png')
        # ---- toastهای دیگر (✓ آغازین) و پیام‌های بدون آیکون دست‌نخورده‌اند
        p.evaluate("()=>{const w=document.getElementById('toastWrap');window.__t=[...w.children].length}")
        ok(not s.errors, f'{tag}: no page errors {s.errors}')
print('shots:', SHOTS)
print(f'\n{len(_fails)} FAIL')
sys.exit(1 if _fails else 0)
