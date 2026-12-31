"""V6.5.4.54 — ایمنی دیتابیس در آپدیت؛ دو تب با Dexie و Service Worker واقعی. اجرا: python3 tests/e2e/v65454.py

فهرست بخش‌ها:
  ۱) کمک‌ها (نسخه‌ی تازه با دیتابیس بالاتر، مقایسه‌ی داده)  ۲) ارتقا با تبِ اولین بازدید
  ۳) کد قدیمی روی دیتابیس جدیدتر (VersionError)  ۴) بدون حلقه‌ی reload

کمک‌های سرور و کاشت داده از v65453.py می‌آیند.
"""
import os, sys, time, shutil, tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
from v65453 import (World, SEED, DUMP, read, write, build, copy_tree, booted, check, poll, waiting, case, results)

# ───────────── ۱) کمک‌ها ─────────────
AI_V2 = "chat: '++id, role, content, timestamp, tool_calls, tool_name, tool_call_id'\n});\n"

def make_versions(tmp):
    old, new = os.path.join(tmp, 'old'), os.path.join(tmp, 'new')
    copy_tree(old); build(old)
    copy_tree(new)
    src = read(new, 'core/db.js')
    check(src.count('export const aidb') == 1 and src.count(AI_V2) == 1, 'نشانگرهای db.js پیدا نشد')
    src = src.replace('export const aidb', "db.version(8).stores({ e2eNew: 'key' });\n\nexport const aidb")
    src = src.replace(AI_V2, AI_V2 + "aidb.version(3).stores({ e2eNew: 'key' });\n")
    write(new, 'core/db.js', src)
    write(new, 'app.js', "document.documentElement.dataset.e2eBuild = 'new';\n" + read(new, 'app.js'))
    build(new)
    return old, new

def same_data(before, after):
    lost = [f'{s}[{k}]' for s, rows in before.items() if '(version)' not in s
            for k, v in rows.items() if after.get(s, {}).get(k) != v]
    check(not lost, f'{len(lost)} مورد عوض یا پاک شد: {lost[:5]}')
    return sum(len(v) for s, v in before.items() if '(version)' not in s)

def seeded(w):
    p = w.page; p.goto(w.srv.url); check(booted(p), 'بالا نیامد')
    p.evaluate("navigator.serviceWorker.ready.then(()=>1)")
    p.evaluate(SEED); time.sleep(1.5)
    return p

def loads(p):
    n = []
    p.on('load', lambda _: n.append(1))
    return n

def alert_text(p):
    el = p.query_selector('#dbAlert')
    return el.inner_text() if el else ''

# ───────────── ۲) ارتقا با تبِ اولین بازدید ─────────────
def s_upgrade(br, old, new):
    w = World(br, old)
    try:
        a = seeded(w)          # تب A: اولین بازدید نصب؛ هرگز دستی reload نمی‌شود
        before = a.evaluate(DUMP)
        b = w.new_page(); b.goto(w.srv.url); check(booted(b), 'تب دوم بالا نیامد')
        n = loads(a)
        w.srv.root = new; b.reload(); check(booted(b), 'تب دوم بعد از انتشار بالا نیامد')
        check(poll(lambda: waiting(b)), 'SW تازه waiting نشد')
        with b.expect_navigation(): b.evaluate("document.querySelector('#updateNow').click()")
        check(booted(b), 'تب دوم بعد از بروزرسانی بالا نیامد (ارتقا مسدود شد؟)')
        ok = poll(lambda: a.evaluate("document.documentElement.dataset.e2eBuild") == 'new', 8)
        check(ok, f'تب اولین بازدید reload نشد و روی کد قدیمی با اتصال بسته ماند (load={len(n)})')
        check(booted(a), 'تب اول بعد از reload بالا نیامد')
        a.wait_for_timeout(4000)
        check(len(n) == 1, f'تب اول {len(n)} بار reload شد، باید ۱ بار')
        after = a.evaluate(DUMP)
        check(after['VetLearningDB (version)'] != before['VetLearningDB (version)'], 'نسخه‌ی دیتابیس بالا نرفت')
        total = same_data(before, after)
        print(f'      داده: {total} مورد قبل و بعد یکسان')
    finally: w.close()

# ───────────── ۳) کد قدیمی روی دیتابیس جدیدتر ─────────────
BUMP = """([name, v]) => new Promise((res, rej) => { const r = indexedDB.open(name, v);
  r.onsuccess = () => { r.result.close(); res(); }; r.onerror = () => rej(r.error); })"""

def s_version_error(br, old, new, name, v):
    w = World(br, old)
    try:
        a = seeded(w)
        a.reload(); check(booted(a), 'رفرش بالا نیامد'); time.sleep(1.5)
        before = a.evaluate(DUMP)
        b = w.new_page(); b.goto(w.srv.url + 'manifest.json')
        n = loads(a)
        b.evaluate(BUMP, [name, v])
        ok = poll(lambda: 'داده‌های تو پاک نشده' in alert_text(a), 8)
        check(ok, f'پیام فارسی نیامد (load={len(n)})')
        a.wait_for_timeout(4000)
        check(len(n) == 1, f'{len(n)} بار reload شد، باید ۱ بار')
        a.reload(); check(poll(lambda: 'داده‌های تو پاک نشده' in alert_text(a), 8), 'بعد از رفرش دستی پیام نیامد')
        time.sleep(1.5)
        after = a.evaluate(DUMP)
        check(after[f'{name} (version)'] == {'v': str(v)}, 'نسخه‌ی دیتابیس تغییر کرد')
        total = same_data(before, after)
        print(f'      داده: {total} مورد قبل و بعد یکسان')
    finally: w.close()

# ───────────── ۴) بدون حلقه‌ی reload ─────────────
DELETE = """(name) => new Promise((res, rej) => { const r = indexedDB.deleteDatabase(name);
  r.onsuccess = () => res(); r.onerror = () => rej(r.error); })"""

def s_no_loop(br, old, new):
    w = World(br, old)
    try:
        a = seeded(w)
        b = w.new_page(); b.goto(w.srv.url + 'manifest.json')
        n = loads(a)
        b.evaluate(DELETE, 'VetLearningDB')
        check(poll(lambda: a.evaluate('1') and len(n) == 1, 8), f'بعد از پاک‌شدن در تب دیگر reload نشد (load={len(n)})')
        check(booted(a), 'بعد از reload بالا نیامد'); time.sleep(1)
        b.evaluate(DELETE, 'VetLearningDB')
        check(poll(lambda: alert_text(a), 8), 'درخواست تکراری: پیام نیامد')
        a.wait_for_timeout(3000)
        check(len(n) == 1, f'حلقه‌ی reload: {len(n)} بار')
    finally: w.close()

def main():
    tmp = tempfile.mkdtemp(prefix='vet-dbsafe-')
    try:
        old, new = make_versions(tmp)
        with sync_playwright() as pw:
            br = pw.chromium.launch()
            case('ارتقا: تبِ اولین بازدید یک بار reload و داده ثابت', lambda: s_upgrade(br, old, new))
            case('VersionError روی VetLearningDB', lambda: s_version_error(br, old, new, 'VetLearningDB', 80))
            case('VersionError روی VetAIDB', lambda: s_version_error(br, old, new, 'VetAIDB', 30))
            case('درخواست تکراری versionchange ← بدون حلقه', lambda: s_no_loop(br, old, new))
            br.close()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'\n{sum(results)} PASS / {len(results) - sum(results)} FAIL')
    sys.exit(0 if all(results) else 1)

if __name__ == '__main__':
    main()
