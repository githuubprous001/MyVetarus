"""E2E مخصوص V6.5.4.9 (Chromium، موبایل و دسکتاپ، شب و روز) — فقط بخش‌های تغییرکرده:
۴) مستطیل «این جلسه آماده آزمون است» دیگر هیچ‌جا نمی‌آید (فلش‌کارت می‌ماند)؛ مستطیل «جلسه کامل شد» پس از «بعدی» روی آخرین کارت دست‌نخورده است.
۵) ترجمه‌ی فارسیِ بالای پشت فلش‌کارت (.term-fa) دقیقاً ۳۵٪ بزرگ‌تر؛ بقیه‌ی متن‌ها بدون تغییر.
۶) کادر پروفایل صفحه‌ی اصلی: نوار زرد نیست؛ نوار آبی ۴٫۸px؛ رنگ آبی می‌چرخد و هاله‌ی زرد هم‌زمان می‌آید و می‌رود؛ اندازه‌ی مستطیل و جای آیکون ثابت.
اجرا: python3 tests/e2e/v6549.py"""
import sys, os, tempfile, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
SHOTS = os.environ.get('V6549_SHOTS', tempfile.mkdtemp(prefix='v6549-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)
def near(a, b, tol=.05): return abs(a - b) < tol

for theme in ('dark', 'light'):
  for mobile in (True, False):
    tag = f"{'mobile' if mobile else 'desktop'}/{theme}"
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        # ================= ۴ و ۵: صفحه‌ی مطالعه =================
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(1200)
        flipped = lambda: p.evaluate("()=>document.querySelector('.flashcard')?.classList.contains('flipped')")
        ok(p.query_selector('.session-complete-card') is None and p.query_selector('.flashcard') is not None, f'{tag} 4: first card shown, no rectangle')
        p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(800)
        # ۵) اندازه‌ی .term-fa پشت کارت: ۱٫۳۵ برابر حالت بدون ضریب
        m = p.evaluate("""()=>{const r=document.documentElement,e=document.querySelector('.flashcard-back .term-fa'),u=document.querySelector('.flashcard-back .flashcard-usage'),
          m=document.querySelector('.flashcard-back .fc-meaning'),en=document.querySelector('.flashcard-front .term-en');
          const f=x=>x?parseFloat(getComputedStyle(x).fontSize):null;
          const a={fa:f(e),us:f(u),me:f(m),en:f(en)};
          r.style.setProperty('--k-term-fa','1'); const b={fa:f(e),us:f(u),me:f(m),en:f(en)}; r.style.removeProperty('--k-term-fa');
          const card=document.querySelector('.flashcard-back').getBoundingClientRect();const er=e.getBoundingClientRect();
          return {a,b,k:getComputedStyle(r).getPropertyValue('--k-term-fa').trim(),over:document.documentElement.scrollWidth-document.documentElement.clientWidth,inside:er.left>=card.left-1&&er.right<=card.right+1,txt:e.textContent.trim()}}""")
        ok(m['k'] == '1.35' and near(m['a']['fa'] / m['b']['fa'], 1.35, .001), f"{tag} 5: Persian translation font {m['b']['fa']:.2f} → {m['a']['fa']:.2f}px (×1.35) «{m['txt']}»")
        ok(m['a']['us'] == m['b']['us'] and m['a']['me'] == m['b']['me'] and m['a']['en'] == m['b']['en'], f"{tag} 5: usage sentence / definition / front English word untouched {m['a']}")
        ok(m['over'] == 0 and m['inside'], f"{tag} 5: no horizontal overflow, text inside the card {m['over']}")
        p.screenshot(path=SHOTS + f'/back_{tag.replace("/", "_")}.png')
        # ۴) تا آخرین کارت: مستطیل «آماده آزمون» هیچ‌وقت نمی‌آید
        seen_cta = False; reached_last = False
        for i in range(14):
            seen_cta = seen_cta or bool(p.query_selector('.session-complete-card')) or 'آماده آزمون' in p.inner_text('main')
            if not flipped(): p.click('.flashcard', position={'x': 100, 'y': 100}); p.wait_for_timeout(450)
            p.wait_for_timeout(200)
            seen_cta = seen_cta or bool(p.query_selector('.session-complete-card')) or 'آماده آزمون' in p.inner_text('main')
            txt = p.inner_text('.flashcard-progress span')
            if re.match(r'^(\d+) از \1$', txt.strip()): reached_last = True; break
            p.click('[data-flashcard-next]'); p.wait_for_timeout(420)
        p.wait_for_timeout(500)
        ok(reached_last, f'{tag} 4: reached the last card of the session')
        ok(not seen_cta and p.query_selector('.flashcard') is not None and p.query_selector('[data-start-gate]') is None and p.query_selector('[data-go-back-study]') is None,
           f'{tag} 4: the last card stays (flipped) with NO «آماده آزمون» rectangle and no «شروع گیت»/«شروع مرور» buttons above it')
        ok(p.evaluate("()=>document.querySelector('.flashcard').dataset.flipped==='true'") and p.query_selector('[data-grade]') is not None, f'{tag} 4: card still on its answer with grade buttons')
        p.screenshot(path=SHOTS + f'/last_{tag.replace("/", "_")}.png')
        # مستطیل «جلسه کامل شد» (نسخه‌ی پایان) دست‌نخورده
        p.click('[data-flashcard-next]'); p.wait_for_timeout(700)
        e = p.evaluate("""()=>{const h=document.querySelector('.session-complete-card h3');return h?{t:h.textContent.trim(),fs:parseFloat(getComputedStyle(h).fontSize),
          gate:!!document.querySelector('.session-complete-card [data-start-gate]'),rs:!!document.querySelector('.session-complete-card [data-restart-study]'),fc:!!document.querySelector('.flashcard')}:null}""")
        ok(e is not None and e['t'] == 'جلسه کامل شد' and near(e['fs'], 28.6) and e['gate'] and e['rs'] and not e['fc'], f'{tag} 4: end screen «جلسه کامل شد» intact {e}')
        p.click('[data-restart-study]'); p.wait_for_timeout(800)
        ok(p.query_selector('.flashcard') is not None and p.query_selector('.session-complete-card') is None, f'{tag} 4: «شروع مرور» on the end screen still restarts the cards')
        ok(not s.errors, f'{tag} study: no page errors {s.errors}')
    # ================= ۶: صفحه‌ی اصلی =================
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/'); p.wait_for_selector('.hero-profile', timeout=8000); p.wait_for_timeout(600)
        g = lambda js: p.evaluate(js)
        cs = g("""()=>{const b=document.querySelector('.hero-profile'),c=getComputedStyle(b),r=b.getBoundingClientRect(),a=document.querySelector('.hero-avatar').getBoundingClientRect();
          return {inset:(c.boxShadow.match(/(?:^|, )rgb\\([^)]*\\) 0px 0px 0px ([0-9.]+)px inset/)||[])[1]+'px',bw:[c.borderTopWidth,c.borderRightWidth,c.borderBottomWidth,c.borderLeftWidth],an:c.animationName,dur:c.animationDuration,it:c.animationIterationCount,w:r.width,h:r.height,gapR:r.right-a.right,gapL:a.left-r.left,pad:c.padding,
                  clipped:(()=>{const hh=document.querySelector('.home-hero').getBoundingClientRect();return r.left<hh.left-.5||r.right>hh.right+.5})()}}""")
        ok(all(x == '0px' for x in cs['bw']) and 1.92 - .01 <= float(cs['inset'][:-2]) <= 4.8 + .01, f"{tag} 6 (V6.5.4.17): no border; blue bar = inset band between 1.92 and 4.8px (now {cs['inset']}; border {cs['bw']})")
        ok(cs['an'] == 'heroBlueBlink' and cs['it'] == 'infinite' and cs['dur'] == '5.2s', f"{tag} 6: slow colour animation running {cs['an']} {cs['dur']}")
        # اندازه‌ی مستطیل = حالت V6.5.4.16 با مرجع کامل (همه‌ی بخش‌های مقیاس‌شده با --k-prof:1: گپ، پدینگ، آواتار، آیکون، اندازه‌ی نام؛ همان مرجع v65417.py)
        old = g("""()=>{const b=document.querySelector('.hero-profile'),av=b.querySelector('.hero-avatar'),ic=b.querySelector('.hero-avatar-ic'),nm=b.querySelector('.hero-name');
          const keep=[b,av,ic,nm].map(e=>e.getAttribute('style')||'');
          b.style.cssText+=';animation:none;gap:4px;padding:6px 8.7px 6px 21.9px';av.style.cssText+=';width:38px;height:38px;margin:0';ic.style.cssText+=';width:22px;height:22px';nm.style.cssText+=';font-size:14px';
          const r=b.getBoundingClientRect(),a=av.getBoundingClientRect(),i=ic.getBoundingClientRect(),n=nm.getBoundingClientRect();
          const o={w:r.width,h:r.height,av:a.width,ic:i.width,nm:parseFloat(getComputedStyle(nm).fontSize),nw:n.width};
          [b,av,ic,nm].forEach((e,k)=>{keep[k]?e.setAttribute('style',keep[k]):e.removeAttribute('style')});return o}""")
        ok(near(cs['w'], old['w'] * 1.15, .6) and near(cs['h'], old['h'] * 1.15, .6),
           f"{tag} 6 (V6.5.4.17): rectangle is 15% bigger (new {cs['w']:.1f}×{cs['h']:.1f} vs old {old['w']:.1f}×{old['h']:.1f} ×1.15)")
        ok(not cs['clipped'], f'{tag} 6: rectangle inside the hero')
        # نمونه‌برداری از رنگ و هاله در طول یک چرخه
        samples = []
        for i in range(14):
            samples.append(g("()=>{const c=getComputedStyle(document.querySelector('.hero-profile'));return {c:(c.boxShadow.match(/^(rgb\\([^)]*\\)) 0px 0px 0px [0-9.]+px inset/)||[])[1]||'none',s:c.boxShadow.replace(/^rgb\\([^)]*\\) 0px 0px 0px [0-9.]+px inset,? ?/,'')}}")); p.wait_for_timeout(400)
        cols = {x['c'] for x in samples}
        def rgb(c): return [float(v) for v in re.findall(r'[0-9.]+', c)[:3]]
        blue = all(rgb(c)[2] >= 200 and rgb(c)[2] > rgb(c)[0] for c in cols)
        ok(len(cols) >= 6 and blue, f'{tag} 6: border colour keeps changing between blues ({len(cols)} distinct, all blue-dominant)')
        # هاله‌ی زرد: هر سایه رنگ زرد دارد، بدون حلقه‌ی بی‌محو (blur=0 با spread>0)
        def shadows(sh): return re.findall(r'rgba?\(([^)]*)\)\s+(-?[0-9.]+)px\s+(-?[0-9.]+)px\s+([0-9.]+)px\s*(-?[0-9.]+)?px?', sh)
        ring = False; yel = True; alphas = []
        for x in samples:
            for (col, ox, oy, blur, spread) in shadows(x['s']):
                v = [float(t) for t in col.split(',')]
                if float(blur) == 0 and spread and float(spread) > 0: ring = True
                if not (v[0] >= 250 and v[1] >= 140 and v[2] <= 60): yel = False
            if shadows(x['s']): alphas.append(float(shadows(x['s'])[0][0].split(',')[3]) if len(shadows(x['s'])[0][0].split(',')) > 3 else 1.0)
        ok(not ring, f'{tag} 6: no hard yellow ring (every shadow is a blurred glow)')
        ok(yel and len(shadows(samples[0]['s'])) == 2, f"{tag} 6: glow is yellow, two layers {samples[0]['s']}")
        ok(len(alphas) >= 12 and max(alphas) - min(alphas) > .2, f'{tag} 6: yellow glow comes and goes with the colour change (alpha {min(alphas):.2f} → {max(alphas):.2f})')
        clip = g("()=>{const r=document.querySelector('.hero-profile').getBoundingClientRect();return {x:Math.max(0,r.left-30),y:Math.max(0,r.top-30),width:r.width+60,height:r.height+60}}")
        p.screenshot(path=SHOTS + f'/profile_{tag.replace("/", "_")}.png', clip=clip)
        # حرکت کاهش‌یافته
        p.emulate_media(reduced_motion='reduce'); p.wait_for_timeout(400)
        rm = g("()=>{const c=getComputedStyle(document.querySelector('.hero-profile'));return {an:c.animationName,sh:c.boxShadow}}")
        ok(rm['an'] == 'none' and rm['sh'].startswith('rgb(79, 139, 255) 0px 0px 0px 1.92px inset') and 'rgba(255, 200, 30' in rm['sh'], f'{tag} 6 (V6.5.4.17): reduced motion → static thin blue border + static glow {rm}')
        p.emulate_media(reduced_motion='no-preference')
        p.click('.hero-profile'); p.wait_for_timeout(700)
        ok('profile' in p.url or p.query_selector('.profile-page, .profile-body') is not None, f'{tag} 6: tapping the profile card still opens the profile page')
        ok(not s.errors, f'{tag} home: no page errors {s.errors}')
print('shots:', SHOTS)
print(f'\n{len(_fails)} FAIL')
sys.exit(1 if _fails else 0)
