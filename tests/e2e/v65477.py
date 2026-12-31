"""V6.5.4.77 — مورد ۳۲: هدرهای امنیتی و CSP گزارشی. اجرا: python3 tests/e2e/v65477.py

سرور تست همان هدرهای `_headers` را می‌فرستد؛ Dexie واقعی (بدون شیم) و Service Worker روشن.
فهرست بخش‌ها: ۱) سرور با هدر  ۲) گشت صفحه‌ها بدون نقض CSP  ۳) نقض واقعی گزارش می‌شود و مسدود نمی‌شود
"""
import os, sys, re, threading, functools, http.server, socketserver, traceback
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

# ───────────── ۱) سرور با هدر ─────────────
HEADERS = [l.strip().split(': ', 1) for l in open(os.path.join(ROOT, '_headers'), encoding='utf8') if l.startswith('  ')]
REPORTS = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        for k, v in HEADERS: self.send_header(k, v)
        super().end_headers()
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('content-length', 0)))
        if self.path == '/api/csp-report': REPORTS.append(body.decode())
        self.send_response(204); self.end_headers()
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
WATCH = "window.__v=[];document.addEventListener('securitypolicyviolation',e=>__v.push(e.effectiveDirective+' '+e.blockedURI+' '+e.sourceFile+':'+e.lineNumber+' '+e.disposition))"
results = []
def case(name):
    def deco(fn):
        with sync_playwright() as pw:
            b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True)
            ctx.add_init_script(WATCH)
            p = ctx.new_page(); errors = []; p.on('pageerror', lambda e: errors.append(str(e)))
            try:
                fn(p); assert not errors, errors
                results.append(True); print('  ✓', name, flush=True)
            except Exception as e:
                results.append(False); print('  ✗', name, '\n    ', str(e)[:900], flush=True)
                if os.environ.get('TRACE'): traceback.print_exc()
            b.close()
    return deco

def clean(p, where):
    v = p.evaluate('window.__v'); assert v == [], f'{where}: {v[:5]}'

# ───────────── ۲) گشت صفحه‌ها ─────────────
@case('برنامه با Dexie واقعی و SW: صفحه‌ها، دو تم، چت، آزمون و بارگذاری دوباره بدون نقض CSP')
def _(p):
    r = p.goto(BASE + '/index.html'); h = r.headers
    assert h['x-frame-options'] == 'DENY' and h['x-content-type-options'] == 'nosniff' and 'content-security-policy' not in h
    assert "script-src 'self' 'sha256-" in h['content-security-policy-report-only']
    p.wait_for_selector('main.content', timeout=10000)
    p.evaluate("navigator.serviceWorker.ready")
    p.wait_for_timeout(800); clean(p, 'خوش‌آمد')
    p.evaluate("async()=>{const {aidb}=await import('/core/db.js');await aidb.settings.put({key:'onboarded',value:'true'})}")
    p.reload(); p.wait_for_selector('main.content', timeout=10000); p.wait_for_timeout(800)
    for theme in ('dark', 'light'):
        p.evaluate("t=>document.documentElement.dataset.theme=t", theme)
        for hash in ('#/', '#/courses', '#/facts/physio1/list', '#/facts/physio1/s1/basic/sessions', '#/study/physio1', '#/quiz/physio1', '#/stories/physio1', '#/progress', '#/charts', '#/search', '#/settings', '#/privacy', '#/developer'):
            p.evaluate("h=>location.hash=h", hash); p.wait_for_timeout(450); clean(p, f'{theme} {hash}')
    p.evaluate("location.hash='#/'"); p.wait_for_timeout(500)
    p.tap('#chatFab'); p.wait_for_timeout(700); clean(p, 'چت')
    p.reload(); p.wait_for_selector('main.content', timeout=10000); p.wait_for_timeout(1500)
    assert p.evaluate('!!navigator.serviceWorker.controller'); clean(p, 'بارگذاری از SW')

@case('admin.html بدون نقض CSP (اسکریپت‌های درون‌خطی هش دارند)')
def _(p):
    p.goto(BASE + '/admin.html'); p.wait_for_timeout(700); p.click('#themeBtn'); p.wait_for_timeout(300); clean(p, 'admin')
    assert p.inner_text('#themeBtn').strip(), 'اسکریپت صفحه اجرا نشد'

# ───────────── ۳) نقض واقعی ─────────────
@case('اسکریپت بدون هش: فقط گزارش می‌شود (مسدود نمی‌شود) و به /api/csp-report می‌رسد')
def _(p):
    p.goto(BASE + '/index.html'); p.wait_for_selector('main.content', timeout=10000); REPORTS.clear()
    p.evaluate("()=>{const s=document.createElement('script');s.textContent='window.__ran=1';document.body.appendChild(s)}"); p.wait_for_timeout(1500)
    assert p.evaluate('window.__ran') == 1, 'در حالت گزارشی نباید مسدود شود'
    assert any(v.startswith('script-src') and v.endswith('report') for v in p.evaluate('window.__v')), p.evaluate('window.__v')
    assert REPORTS and 'csp-report' in REPORTS[0], REPORTS

srv.shutdown()
print(f'\n{sum(results)} PASS · {len(results) - sum(results)} FAIL'); sys.exit(0 if all(results) else 1)
