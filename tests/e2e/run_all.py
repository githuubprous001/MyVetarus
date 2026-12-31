#!/usr/bin/env python3
"""اجراکننده‌ی جداگانه‌ی همه‌ی فایل‌های e2e — «make e2e-all»

فهرست بخش‌ها:
  ۱) هدف و رفتار
  ۲) تنظیمات و فهرست فایل‌ها (خوانده‌شده از target `e2e:` در Makefile)
  ۳) اجرای یک فایل و استخراج نتیجه
  ۴) گزارش نهایی
  ۵) ورودی برنامه (آرگومان‌ها)

──────────── ۱) هدف و رفتار ────────────
- هر فایل e2e در یک پردازش جدا اجرا می‌شود (مثل «python3 tests/e2e/<نام>.py»).
- بعد از شکست یا crash یک فایل، فایل‌های بعدی هم اجرا می‌شوند (برخلاف «make e2e» که با && بسته است).
- در پایان نام فایل‌ها و عنوان تست‌های FAIL (و crash/timeout) چاپ می‌شود.
- کد خروج: ۰ فقط اگر همه‌ی فایل‌ها نتیجه داشته باشند و بدون شکست، crash و timeout تمام شوند؛ وگرنه ۱.
- فایلی که هیچ خط PASS/✓ یا FAIL/✗ ندارد (NORESULT) حتی با کد خروج ۰ شکست است؛ خط جمع‌بندیِ تنها («PASS 0») نتیجه نیست.
- خروجی هر فایل همان لحظه و بدون بافر در لاگش نوشته می‌شود؛ هنگام timeout یا توقف اجرا لاگ می‌ماند و گروه پردازش تست (با مرورگرش) بسته می‌شود.
- «make e2e» و بقیه‌ی دستورهای Makefile تغییر نکرده‌اند؛ این فقط یک دستور تازه است.
- به رفتار برنامه دست نمی‌زند و فقط تست‌های موجود را اجرا می‌کند.

فایل‌هایی که اجرا می‌شوند همان فایل‌های target `e2e:` در Makefile‌اند (منبع واحد).
هر فایل تست تازه باید هم در target ‏`e2e:` و هم در docs/TEST-MAP.md بیاید (در make test بررسی می‌شود).
اگر ‎--only داده شود ولی هیچ فایلی انتخاب نشود (خالی، فاصله، ویرگول) اجرا با خطا تمام می‌شود.
در GitHub Actions خلاصه و انتهای لاگ شکست‌ها به‌صورت annotation هم چاپ می‌شود.
خروجی کامل هر فایل در پوشه‌ی لاگ ذخیره می‌شود (پیش‌فرض: پوشه‌ی موقت سیستم، نه داخل پروژه).
"""
import argparse, os, re, signal, subprocess, sys, tempfile, time

# ───────────── ۲) تنظیمات و فهرست فایل‌ها ─────────────
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
DEFAULT_TIMEOUT = 1800   # ثانیه برای هر فایل (کندترین، v64.py، حدود ۱۰ دقیقه است)
LINE_PASS = re.compile(r'^\s*(PASS\b|✓)')
LINE_FAIL = re.compile(r'^\s*(FAIL\b|✗)\s*(.*)$')
LINE_SUMMARY = re.compile(r'^\s*(PASS|FAIL)\s+\d+\s*$')   # جمع‌بندی پایانی (v65480) نتیجه‌ی تست نیست


def e2e_files():
    """فهرست فایل‌ها به ترتیب Makefile (target e2e:)."""
    names, inside = [], False
    for line in open(os.path.join(ROOT, 'Makefile'), encoding='utf-8'):
        if re.match(r'^e2e:', line): inside = True; continue
        if inside:
            if not line.startswith('\t'): break
            names += re.findall(r'tests/e2e/(\w+)\.py', line)
    return names


# ───────────── ۳) اجرای یک فایل و استخراج نتیجه ─────────────
def kill_group(p):
    """تست و فرزندانش (node و مرورگر) را می‌بندد."""
    try:
        if os.name == 'posix': os.killpg(p.pid, signal.SIGKILL)
        else: p.kill()
    except ProcessLookupError: pass
    p.wait()


def run_one(name, timeout, logdir):
    path = os.path.join(HERE, name + '.py')
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1', PYTHONUNBUFFERED='1')   # __pycache__ ساخته نشود؛ خروجی بی‌بافر
    log = os.path.join(logdir, name + '.log')
    t0, status, rc = time.time(), 'OK', None
    with open(log, 'wb') as f:   # پردازش تست مستقیم در فایل می‌نویسد
        p = subprocess.Popen([sys.executable, path], cwd=ROOT, env=env, stdout=f, stderr=subprocess.STDOUT, start_new_session=True)
        try: rc = p.wait(timeout=timeout)
        except subprocess.TimeoutExpired: status = 'TIMEOUT'
        finally:
            if p.poll() is None: kill_group(p)
    secs = time.time() - t0
    with open(log, 'rb') as f: out = f.read().decode('utf-8', 'replace')
    lines = [l for l in out.splitlines() if not LINE_SUMMARY.match(l)]
    passed = sum(1 for l in lines if LINE_PASS.match(l))
    fails = [m.group(2).strip() for m in map(LINE_FAIL.match, lines) if m]
    crash = None
    if 'Traceback (most recent call last)' in out:
        tb = out[out.rindex('Traceback (most recent call last)'):].splitlines()
        where = [l.strip() for l in tb if l.strip().startswith('File ') and name + '.py' in l]
        exc = [l for l in tb if re.match(r'^[\w.]+(Error|Exception|Exit|Interrupt)\b', l)]   # خط استثنا (ستون اول)، نه لاگ‌های بعدش
        last = (exc[0] if exc else [l for l in tb if l.strip()][-1]).strip()
        crash = (where[-1].split(', in ')[0] + ' ← ' if where else '') + last
    if status == 'OK':
        if crash: status = 'CRASH'
        elif fails or rc != 0: status = 'FAIL'
        elif not passed: status = 'NORESULT'
    return dict(name=name, status=status, rc=rc, passed=passed, fails=fails, crash=crash, secs=secs)


# ───────────── ۴) گزارش نهایی ─────────────
def report(results, logdir):
    bad = [r for r in results if r['status'] != 'OK' or r['fails']]
    print('\n' + '=' * 60 + '\nخلاصه‌ی e2e-all\n' + '=' * 60)
    for r in results:
        print(f"{r['name']+'.py':<14} {r['status']:<8} PASS {r['passed']:<4} FAIL {len(r['fails']):<3} {r['secs']:.0f}s")
    tp, tf = sum(r['passed'] for r in results), sum(len(r['fails']) for r in results)
    print(f"\nجمع: {tp} PASS / {tf} FAIL در {len(results)} فایل؛ crash: {sum(r['status']=='CRASH' for r in results)}، timeout: {sum(r['status']=='TIMEOUT' for r in results)}")
    if bad:
        print('\n── فایل‌ها و تست‌های ناموفق ──')
        for r in bad:
            print(f"\n{r['name']}.py  [{r['status']}]")
            for f in r['fails']: print('  FAIL ' + f)
            if r['crash']: print('  CRASH ' + r['crash'])
            if r['status'] == 'TIMEOUT': print('  TIMEOUT (بیش از سقف زمان؛ خروجی ناقص است)')
            if r['status'] == 'NORESULT': print(f"  (کد خروج {r['rc']} ولی هیچ نتیجه‌ی PASS یا FAIL ندارد؛ لاگ را ببین)")
            if r['status'] == 'FAIL' and not r['fails']: print(f"  (کد خروج {r['rc']} بدون خط FAIL؛ لاگ را ببین)")
    print(f'\nلاگ کامل هر فایل: {logdir}')
    return 1 if bad else 0


def annotate(results, logdir):
    """فقط در GitHub Actions: خلاصه و انتهای لاگ شکست‌ها به‌صورت annotation (خواندنی بدون دانلود لاگ؛ سقف GitHub ده خطا در هر step)."""
    esc = lambda s: s.replace('%', '%25').replace('\r', '%0D').replace('\n', '%0A')
    table = [f"{r['name']} {r['status']} PASS {r['passed']} FAIL {len(r['fails'])} {r['secs']:.0f}s" for r in results]
    print('::notice title=e2e::' + esc('\n'.join(table)))
    for r in [r for r in results if r['status'] != 'OK' or r['fails']][:10]:
        with open(os.path.join(logdir, r['name'] + '.log'), 'rb') as f: tail = f.read().decode('utf-8', 'replace')[-2500:]
        head = '\n'.join(r['fails'] + ([r['crash']] if r['crash'] else []))[:2500]
        print(f"::error title={r['name']}.py {r['status']}::" + esc(head + '\n── انتهای لاگ ──\n' + tail))


# ───────────── ۵) ورودی برنامه ─────────────
def main():
    ap = argparse.ArgumentParser(description='اجرای جداگانه‌ی هر فایل e2e و ادامه بعد از شکست')
    ap.add_argument('--only', help='فقط این فایل‌ها (نام بدون .py، جداشده با ویرگول)، مثل v6549,v65414')
    ap.add_argument('--timeout', type=int, default=DEFAULT_TIMEOUT, help='سقف زمان هر فایل (ثانیه)')
    ap.add_argument('--logdir', default=os.path.join(tempfile.gettempdir(), 'vet-e2e-all'), help='پوشه‌ی لاگ‌ها')
    ap.add_argument('--list', action='store_true', help='فقط فهرست فایل‌ها را چاپ کن')
    a = ap.parse_args()
    names = e2e_files()
    if a.only is not None:
        want = [n.strip().removesuffix('.py') for n in a.only.split(',') if n.strip()]
        if not want: sys.exit('هیچ فایلی انتخاب نشده است (‎--only خالی است)')
        unknown = [n for n in want if n not in names]
        if unknown: sys.exit('فایل ناشناخته (در target e2e نیست): ' + ', '.join(unknown))
        names = [n for n in names if n in want]
    if not names: sys.exit('فهرست تست‌ها خالی است (target e2e: در Makefile)')
    if a.list: print('\n'.join(n + '.py' for n in names)); return 0
    os.makedirs(a.logdir, exist_ok=True)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))   # توقف Job: پیش از خروج، گروه پردازش تست بسته شود
    results = []
    for i, n in enumerate(names, 1):
        print(f'[{i}/{len(names)}] {n}.py …', flush=True)
        r = run_one(n, a.timeout, a.logdir); results.append(r)
        print(f"    ← {r['status']}  PASS {r['passed']}  FAIL {len(r['fails'])}  ({r['secs']:.0f}s)", flush=True)
    code = report(results, a.logdir)
    if os.environ.get('GITHUB_ACTIONS') == 'true': annotate(results, a.logdir)
    return code


if __name__ == '__main__':
    sys.exit(main())
