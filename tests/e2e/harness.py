"""E2E harness: static server + Playwright Chromium. Dexie همیشه با شیم تست جایگزین می‌شود (تست‌ها داده را در کلیدهای dexieShim می‌کارند و می‌خوانند).
Dexie واقعی و Service Worker واقعی در v65453.py آزموده می‌شوند."""
import http.server, socketserver, threading, os, functools, json
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHIM = open(os.path.join(ROOT, 'tests/e2e/dexie-shim.js'), encoding='utf8').read()
CHART_STUB = "window.Chart=function(){return{destroy(){},update(){}}};window.Chart.getChart=()=>null;window.Chart.defaults={};"

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()

def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def install_stubs(ctx):
    # V6.5.4.53: vendor/dexie.min.js حالا جزء بسته است؛ این هارنس همچنان شیم می‌گذارد تا مبنای e2e همان بماند
    ctx.route('**/vendor/dexie.min.js', lambda r: r.fulfill(body=SHIM, content_type='application/javascript'))
    if not os.path.exists(os.path.join(ROOT, 'vendor/chart.umd.min.js')):
        ctx.route('**/vendor/chart.umd.min.js', lambda r: r.fulfill(body=CHART_STUB, content_type='application/javascript'))

class Session:
    def __init__(self, browser='chromium', mobile=False, onboarded=True):
        self.browser_name, self.mobile, self.onboarded = browser, mobile, onboarded
    def __enter__(self):
        self.srv, self.base = serve()
        self.pw = sync_playwright().start()
        b = getattr(self.pw, self.browser_name).launch()
        opts = dict(viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True) if self.mobile else dict(viewport={'width': 1200, 'height': 800})
        opts['service_workers'] = 'block'
        self.ctx = b.new_context(**opts); self.b = b
        self.ctx.add_init_script("localStorage.setItem('vet-theme','dark')")
        if self.onboarded:   # onboarding قبلاً دیده شده (مگر تست خودش onboarded=False بخواهد)
            self.ctx.add_init_script("if(!localStorage.getItem('dexieShim:VetAIDB:settings'))localStorage.setItem('dexieShim:VetAIDB:settings',JSON.stringify({rows:[['onboarded',{key:'onboarded',value:'true'}]],seq:0}))")
        install_stubs(self.ctx)
        self.errors = []
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.page.on('console', lambda m: self.errors.append('console: ' + m.text) if m.type == 'error' and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None)
        return self
    def open(self, hash='#/'):
        self.page.goto(self.base + '/index.html' + hash)
        self.page.wait_for_selector('main.content', timeout=8000)   # V6.4: عنوان خانه خالی است؛ منتظر محتوای اصلی می‌مانیم
        return self.page
    def __exit__(self, *a):
        self.b.close(); self.pw.stop(); self.srv.shutdown()
