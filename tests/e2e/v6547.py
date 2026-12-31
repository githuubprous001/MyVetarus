"""E2E مخصوص V6.5.4.7 (Chromium، موبایل و دسکتاپ، شب و روز) — جهت فلش‌ها (بند ۱۱).
۱) همه‌ی چکیده‌های فیزیولوژی ۱/۲/۳ با bidiHtml واقعیِ برنامه در Chromium رندر می‌شوند و جهت دیداریِ تک‌تک فلش‌ها (نوک فلش) با جهت خواندن (قبلی ← بعدی) مقایسه می‌شود.
۲) صفحه‌های واقعی (فلش‌کارت چکیده‌ها پس از برگرداندن، لیستِ بازشده، درس‌های ۲ و ۳): هر فلشِ زنجیره‌ای در DOM درست است.
۳) فلش‌های رابط: «→ بازگشت»، متن راهنما، کلیدهای ← → در فلش‌کارت (راست = قبلی، چپ = بعدی)، و شورون‌های SVG «قبلی/بعدی» بدون تغییر.
اجرا: python3 tests/e2e/v6547.py"""
import sys, os, json, glob, re, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHOTS = os.environ.get('V6547_SHOTS', tempfile.mkdtemp(prefix='v6547-'))
_fails = []
def ok(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: _fails.append(m)

# ---- داده: همه‌ی متن‌های چکیده (سؤال/پاسخ/لنگر/فهرست‌ها)
def load_items():
    items = []
    def add(f):
        for k in ('q', 'a', 'anchor'):
            if f.get(k): items.append((f['id'], k, f[k]))
        for k in ('contrast', 'similar', 'children', 'clinical', 'exception'):
            for i, s in enumerate(f.get(k) or []): items.append((f['id'], f'{k}[{i}]', s))
    for p in sorted(glob.glob(os.path.join(ROOT, 'data/lessons/*/facts/*.json'))):
        for f in json.load(open(p, encoding='utf8')).get('facts', []): add(f)
    return items

MEASURE = r"""(root)=>{
  const out=[]; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest('svg,script,style,[hidden]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const chars=[]; while(w.nextNode()){const n=w.currentNode; for(let i=0;i<n.data.length;i++) chars.push({n,i,ch:n.data[i]});}
  const box=c=>{const r=document.createRange();r.setStart(c.n,c.i);r.setEnd(c.n,c.i+1);const b=r.getBoundingClientRect();return b.width||b.height?b:null};
  const cx=c=>{const b=box(c);return b?b.left+b.width/2:null};
  const skip=/[\s\u200c\u200f\u200e]/;
  chars.forEach((c,k)=>{ if(c.ch!=='←'&&c.ch!=='→') return;
    let a=k-1; while(a>=0&&skip.test(chars[a].ch)) a--; let b=k+1; while(b<chars.length&&skip.test(chars[b].ch)) b++;
    if(a<0||b>=chars.length){out.push({ch:c.ch,status:'edge'});return}
    const xa=cx(chars[a]), xb=cx(chars[b]); if(xa===null||xb===null){out.push({ch:c.ch,status:'hidden'});return}
    const ba=box(chars[a]), bb=box(chars[b]); if(Math.abs(ba.top-bb.top)>ba.height*0.6){out.push({ch:c.ch,status:'wrap'});return}   // سطر شکسته: مقایسه‌ی x بی‌معنی است (آزمون ۱ با nowrap همه را می‌سنجد)
    out.push({ch:c.ch,status:((c.ch==='←')===(xb<xa))?'ok':'WRONG',ctx:c.n.data.slice(Math.max(0,c.i-18),c.i+18)}); });
  return out; }"""

def summarize(res):
    return {s: sum(1 for r in res if r['status'] == s) for s in ('ok', 'WRONG', 'edge', 'hidden', 'wrap')}

# ======= ۱) همه‌ی چکیده‌ها با bidiHtml واقعی
items = [i for i in load_items() if '←' in i[2] or '→' in i[2]]
BULK = r"""async (items)=>{
  const mod=await import('/features/facts-view.js'); const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const host=document.createElement('div'); host.className='fact-a'; host.setAttribute('dir','rtl'); host.style.cssText='position:fixed;top:0;left:0;width:3000px;white-space:nowrap;direction:rtl'; document.body.appendChild(host);
  const out=[]; for(const [id,field,text] of items){ host.innerHTML=mod.bidiHtml(text,esc); const r=(%s)(host); r.forEach(x=>out.push({...x,id,field})); } host.remove(); return out; }""" % MEASURE
with Session(mobile=False) as s:
    p = s.open('#/'); p.wait_for_timeout(500)
    res = p.evaluate(BULK, [list(i) for i in items])
sm = summarize(res)
print('bulk:', len(items), 'متن |', sm)
ok(sm['WRONG'] == 0 and sm['edge'] == 0 and sm['hidden'] == 0 and sm['wrap'] == 0, f'همه‌ی چکیده‌ها (فیزیولوژی ۱/۲/۳): هیچ فلش برعکس/لبه‌ای نیست {sm}')
ok(sm['ok'] >= 570, f'تعداد فلش‌های سنجیده‌شده ≥ ۵۷۰ ({sm["ok"]})')
ok(all(r['ch'] == '←' for r in res), 'همه‌ی فلش‌های چکیده‌ها «←» اند (مطابق جریان راست‌به‌چپ)')

# ======= ۲) و ۳) صفحه‌های واقعی
def scan(p, label, expect_any=False):
    r = p.evaluate(f"()=>({MEASURE})(document.body)")
    sm = summarize(r); bad = [x for x in r if x['status'] == 'WRONG']
    ok(not bad, f'{label}: فلش برعکس ندارد {sm} {bad[:2]}')
    if expect_any: ok(sm['ok'] > 0, f'{label}: دست‌کم یک فلش سنجیده شد ({sm["ok"]})')
    return sm

for tag, mobile in (('mobile', True), ('desktop', False)):
  for theme in ('dark', 'light'):
    T = f'{tag}/{theme}'
    with Session(mobile=mobile) as s:
        s.ctx.add_init_script(f"localStorage.setItem('vet-theme','{theme}')")
        p = s.open('#/facts/physio1/s1/basic/sessions'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(700)
        total = 0
        for i in range(10):                       # ۱۰ چکیده‌ی جلسه‌ی اول: برگرداندن و ثبت نمره
            p.keyboard.press('Space'); p.wait_for_timeout(260)
            total += scan(p, f'{T} فلش‌کارت چکیده #{i+1}')['ok']
            p.keyboard.press('3'); p.wait_for_timeout(300)
        ok(total > 0, f'{T}: در ۱۰ فلش‌کارت چکیده فلش‌های واقعی دیده و سنجیده شد ({total})')
        if i == 9: p.screenshot(path=SHOTS + f'/facts_{tag}_{theme}.png')
        # لیست: چند ردیف را باز کن
        p = s.open('#/facts/physio1/s1/basic/list'); p.wait_for_selector('#factsRoot'); p.wait_for_timeout(700)
        rows = p.query_selector_all('.fact-row, [data-fact-row], .fact-list-item')
        n = 0
        for r in rows[:12]:
            try: r.click(timeout=1500); p.wait_for_timeout(220)
            except Exception: pass
        ls = scan(p, f'{T} لیست چکیده‌ها (ردیف‌های بازشده)')
        # درس‌های ۲ و ۳
        for les in ('physio2', 'physio3'):
            p = s.open(f'#/facts/{les}/s1/basic/sessions'); p.wait_for_timeout(900)
            has = p.query_selector('.fact-card') is not None
            ok(has, f'{T} {les}: صفحه‌ی فلش‌کارت چکیده‌ها باز می‌شود')
            if has:
                for i in range(6):
                    p.keyboard.press('Space'); p.wait_for_timeout(240); scan(p, f'{T} {les} چکیده #{i+1}'); p.keyboard.press('3'); p.wait_for_timeout(260)

        # --- لینک «→ بازگشت به تنظیمات»
        p = s.open('#privacy'); p.wait_for_timeout(700)
        info = p.evaluate("""()=>{const a=[...document.querySelectorAll('a.btn')].find(x=>x.textContent.includes('بازگشت به تنظیمات')); if(!a) return null;
          const tn=[...a.childNodes].find(n=>n.nodeType===3); const t=tn.data; const iA=t.indexOf('→'); const iW=t.indexOf('بازگشت');
          const cx=i=>{const r=document.createRange();r.setStart(tn,i);r.setEnd(tn,i+1);const b=r.getBoundingClientRect();return b.left+b.width/2};
          return {text:t.trim(), arrowX:cx(iA), wordX:cx(iW), hasLeft:t.includes('←')}}""")
        ok(info is not None and info['text'].startswith('→') and not info['hasLeft'], f'{T}: لینک «→ بازگشت به تنظیمات» ({info and info["text"]})')
        ok(info is not None and info['arrowX'] > info['wordX'], f'{T}: فلش «بازگشت» در سمت راستِ متن و رو به راست است (راست‌به‌چپ)')

        # --- متن راهنمای کلیدها
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(700)
        if mobile or True:
            try: p.click('#helpBtn'); p.wait_for_timeout(500)
            except Exception as e: print('help click failed', e)
        h = p.evaluate("""()=>{const m=document.querySelector('.modal'); if(!m) return null; const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT); let tn; while(w.nextNode()){ if(w.currentNode.data.includes('قبلی،')) {tn=w.currentNode;break} }
          if(!tn) return null; tn.parentElement.style.whiteSpace='nowrap'; const t=tn.data; const cx=i=>{const r=document.createRange();r.setStart(tn,i);r.setEnd(tn,i+1);const b=r.getBoundingClientRect();return b.left+b.width/2};
          return {seg:t.slice(t.indexOf('→')-2,t.indexOf('بعدی')+4), rightArrow:cx(t.indexOf('→')), leftArrow:cx(t.indexOf('←')), prev:cx(t.indexOf('قبلی')), next:cx(t.indexOf('بعدی'))}}""")
        ok(h is not None and '→ قبلی، ← بعدی' in h['seg'], f'{T}: راهنما «→ قبلی، ← بعدی» ({h and h["seg"]})')
        ok(h is not None and h['rightArrow'] > h['leftArrow'] and h['prev'] > h['next'], f'{T}: در راهنما فلش راست و «قبلی» سمت راست‌اند، فلش چپ و «بعدی» سمت چپ')
        if h: p.keyboard.press('Escape'); p.wait_for_timeout(300)

        # --- کلیدهای ← → روی فلش‌کارت اصطلاحات: هم‌جهت دکمه‌ها
        p = s.open('#/study/physio1/0'); p.wait_for_timeout(800)
        pos = lambda: p.evaluate("()=>{const m=document.body.innerText.match(/([۰-۹]+)\\s*از\\s*([۰-۹]+)/); return m?m[1]:null}")
        pb = p.evaluate("()=>{const r=e=>e.getBoundingClientRect(); return [r(document.querySelector('[data-flashcard-prev]')).left, r(document.querySelector('[data-flashcard-next]')).left]}")
        ok(pb[0] > pb[1], f'{T}: دکمه‌ی «قبلی» سمت راست و «بعدی» سمت چپ است {pb}')
        p.keyboard.press('Space'); p.wait_for_timeout(350); a0 = pos()
        p.keyboard.press('ArrowLeft'); p.wait_for_timeout(500); a1 = pos()
        ok(a0 == '۱' and a1 == '۲', f'{T}: کلید ← = بعدی (از {a0} به {a1})')
        p.keyboard.press('ArrowRight'); p.wait_for_timeout(500); a2 = pos()
        ok(a2 == '۱', f'{T}: کلید → = قبلی (برگشت به {a2})')

        # --- شورون‌های SVG: نوک «بعدی» به چپ و نوک «قبلی» به راست
        g = p.evaluate("""()=>['[data-flashcard-prev]','[data-flashcard-next]'].map(sel=>{const b=document.querySelector(sel); const poly=b.querySelector('svg polyline'); const m=poly.ownerSVGElement.getScreenCTM();
          const pts=[...poly.points].map(q=>new DOMPoint(q.x,q.y).matrixTransform(m).x); return pts[1]-pts[0]})""")
        ok(g[0] > 0 and g[1] < 0, f'{T}: شورون «قبلی» رو به راست و «بعدی» رو به چپ (بدون تغییر) {g}')
        scan(p, f'{T} فلش‌کارت اصطلاحات')
print('shots:', SHOTS)
print(f'\n{len(_fails)} FAIL')
sys.exit(1 if _fails else 0)
