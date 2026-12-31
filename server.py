#!/usr/bin/env python3
"""سرور محلی برای نصب PWA — پورت 8008"""
import http.server, socketserver, os, sys, socket

PORT = 8008
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# اجازه استفاده مجدد از آدرس (رفع Address already in use)
socketserver.TCPServer.allow_reuse_address = True

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Service-Worker-Allowed', '/')
        super().end_headers()
    def log_message(self, fmt, *args):
        print(f"[{self.log_date_time_string()}] {fmt % args}")

class ReusableServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

print(f"🚀 سرور روی http://localhost:{PORT} اجرا شد")
print("برای نصب PWA روی گوشی، از IP کامپیوتر استفاده کن:")
try:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.connect(("8.8.8.8", 80)); ip = s.getsockname()[0]; s.close()
    print(f"   http://{ip}:{PORT}")
except Exception:
    pass
print("Ctrl+C برای توقف\n")

with ReusableServer(("", PORT), Handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n⏹ متوقف شد")