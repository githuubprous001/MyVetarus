# v65479.py — متن و دونات کارت «همه درس‌ها» در هیچ عرضی از کارت بیرون نزند
import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8766'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (320,360,390,412,430,480,600,1200):
        g=b.new_page(viewport={'width':w,'height':800},reduced_motion='reduce',service_workers='block'); g.goto('http://localhost:8766/#/all-courses'); g.wait_for_timeout(3500); g.keyboard.press('Escape'); g.wait_for_selector('.course-card.v64 .cc-stats', state='attached', timeout=15000); g.wait_for_timeout(1500); g.wait_for_selector('.course-card.v64 .cc-stats', state='attached')
        res=g.evaluate("""()=>{const c=document.querySelector('.course-card.v64'),R=c.getBoundingClientRect();
        const run=(n,s)=>{let o=0;c.querySelectorAll('.cc-phase').forEach(ph=>{const li=[...ph.querySelectorAll('li:not(.cc-kind)')];li.forEach((l,i)=>{const d=i?s:n;l.querySelector('span').textContent=d;const k=ph.querySelector('.cc-stats-kind');if(k){const v=parseInt(d.replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)));l.className=v>=100?'cc-d3':v>=10?'cc-d2':''}
        for(const e of l.children){const r=e.getBoundingClientRect();o=Math.max(o,R.left-r.left,r.right-R.right)}})
        const dn=ph.firstElementChild.getBoundingClientRect();o=Math.max(o,R.left-dn.left,dn.right-R.right)});return Math.round(o)};
        const f=c.querySelector('.cc-ph-all .cc-stats');return {card:Math.round(R.width),font:getComputedStyle(f).fontSize,donut:Math.round(c.querySelector('.cc-top').firstElementChild.getBoundingClientRect().width),over:[run('0 مبحث','0 جلسه'),run('9 مبحث','25 جلسه'),run('12 مبحث','120 جلسه')]}}""")
        ok=max(res["over"])<=0; bad+=not ok; print("PASS" if ok else "FAIL",w,res)
    b.close()
srv.kill()
print('FAILS:',bad); raise SystemExit(1 if bad else 0)
