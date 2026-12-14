"""Shared Playwright harness: serves an app directory under /m4t/ (GitHub Pages-like subpath)
and opens it in headless Chrome with Open-Meteo mocked. No real network access is used."""
import functools, http.server, json, os, socketserver, threading, time
from playwright.sync_api import sync_playwright

CHROME = os.environ.get("M4T_CHROME", "/usr/bin/google-chrome")  # Chrome/Chromium tee
_PW = None
_BR = None

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

def serve(root, port):
    srv_root = f"/tmp/srv_{port}"
    os.makedirs(srv_root, exist_ok=True)
    link = os.path.join(srv_root, "m4t")
    if os.path.islink(link): os.unlink(link)
    os.symlink(root, link)
    handler = functools.partial(_Quiet, directory=srv_root)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

def om_payload(hours=48, wind=3.0, gust=5.0, temp=8.0, vis=20000, code=1, start=None):
    import datetime as dt
    start = start or dt.datetime.now().strftime("%Y-%m-%dT00:00")
    t0 = dt.datetime.fromisoformat(start)
    times = [(t0 + dt.timedelta(hours=i)).strftime("%Y-%m-%dT%H:%M") for i in range(hours)]
    n = len(times)
    return {"utc_offset_seconds": 7200, "hourly": {"time": times,
        "temperature_2m": [temp]*n, "precipitation": [0]*n, "weather_code": [code]*n,
        "visibility": [vis]*n, "wind_speed_10m": [wind]*n, "wind_gusts_10m": [gust]*n,
        "wind_direction_10m": [200]*n}}

class App:
    def __init__(self, root, port=8765, width=1280, height=900, geo=True, mobile=False):
        self.root, self.port = root, port
        self.httpd = serve(root, port)
        global _PW, _BR
        if _PW is None:
            _PW = sync_playwright().start()
            _BR = _PW.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        self.browser = _BR
        opts = dict(viewport={"width": width, "height": height}, locale="et-EE", timezone_id="Europe/Tallinn")
        if mobile: opts.update(is_mobile=True, has_touch=True, device_scale_factor=2)
        if geo: opts.update(geolocation={"latitude": 58.3859, "longitude": 24.4971}, permissions=["geolocation"])
        self.ctx = self.browser.new_context(**opts)
        self.om = om_payload()
        self.om_mode = "ok"   # ok | 500 | badjson | html | timeout-ish
        self.om_calls = []
        self.external = []
        self.ctx.route("**/*", self._route)
        self.page = self.ctx.new_page()
        self.console, self.pageerrors = [], []
        self.page.on("console", lambda m: self.console.append((m.type, m.text)))
        self.page.on("pageerror", lambda e: self.pageerrors.append(str(e)))

    def _route(self, route):
        url = route.request.url
        if url.startswith(f"http://127.0.0.1:{self.port}/"):
            return route.continue_()
        if "api.open-meteo.com" in url:
            self.om_calls.append(url)
            if self.om_mode == "500":
                return route.fulfill(status=500, content_type="application/json", body='{"reason":"test"}')
            if self.om_mode == "badjson":
                return route.fulfill(status=200, content_type="application/json", body='{"hourly":{"time":[1]}}')
            if self.om_mode == "html":
                return route.fulfill(status=200, content_type="text/html", body="<b>x</b>")
            if self.om_mode == "abort":
                return route.abort()
            return route.fulfill(status=200, content_type="application/json", body=json.dumps(self.om))
        self.external.append(url)
        return route.abort()

    def open(self, hash_="", clear=True, intro_done=True):
        url = f"http://127.0.0.1:{self.port}/m4t/index.html" + (("#" + hash_) if hash_ else "")
        if clear:
            self.page.goto(f"http://127.0.0.1:{self.port}/m4t/manifest.webmanifest")
            self.page.evaluate("localStorage.clear()")
            if intro_done:
                self.page.evaluate("localStorage.setItem('m4t.neoon.v1', JSON.stringify({v:1,intro:true}))")
        self.page.goto(url)
        self.page.wait_for_timeout(900)
        return self.page

    def ev(self, js, arg=None):
        return self.page.evaluate(js, arg) if arg is not None else self.page.evaluate(js)

    def close(self):
        try: self.ctx.close()
        finally: self.httpd.shutdown(); self.httpd.server_close()
