"""QA harness: serves dist/ over http (WebGPU needs a secure context), opens the build in headless Chrome
(WebGPU in software via SwiftShader -- this machine has no graphics card), and gives tests the page and its __WTC hook."""
import asyncio, contextlib, functools, http.server, os, socketserver, threading, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
OUT = os.path.join(ROOT, 'qa', 'out')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
ARGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=swiftshader', '--use-webgpu-adapter=swiftshader',
        '--ignore-gpu-blocklist', '--headless=new']

class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

@contextlib.contextmanager
def serve():
    h = functools.partial(_Quiet, directory=DIST)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', 0), h) as s:
        t = threading.Thread(target=s.serve_forever, daemon=True); t.start()
        try: yield f'http://127.0.0.1:{s.server_address[1]}'
        finally: s.shutdown()

class Page:
    def __init__(self, page, logs): self.page, self.logs = page, logs
    async def js(self, expr, *a): return await self.page.evaluate(expr, *a)
    async def wait_ready(self, timeout=240):
        t0 = time.time()
        while time.time() - t0 < timeout:
            if await self.js('() => !!(window.__WTC && window.__WTC.ready)'): return
            err = [l for l in self.logs if l.startswith('[error]') or l.startswith('[pageerror]')]
            if err: raise RuntimeError('page error: ' + '\n'.join(err[:5]))
            await asyncio.sleep(0.5)
        raise TimeoutError('not ready; log:\n' + '\n'.join(self.logs[-20:]))
    async def sweeps(self, n, timeout=600):
        s0 = await self.js('() => __WTC.sweeps()'); t0 = time.time()
        while time.time() - t0 < timeout:
            if await self.js('() => __WTC.sweeps()') >= s0 + n: return
            await asyncio.sleep(0.25)
        raise TimeoutError(f'light did not complete {n} sweeps')
    async def shot(self, name):
        os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.png')
        await self.page.screenshot(path=p); return p

@contextlib.asynccontextmanager
async def open_build(query='', size=(1280, 720)):
    with serve() as base:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
            ctx = await b.new_context(viewport={'width': size[0], 'height': size[1]})
            page = await ctx.new_page(); logs = []
            page.on('console', lambda m: logs.append(f'[{m.type}] {m.text}'))
            page.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
            await page.goto(f'{base}/index.html{query}')
            try: yield Page(page, logs)
            finally: await b.close()

async def snapshot(P, name, w=1280, h=720):
    import base64
    os.makedirs(OUT, exist_ok=True)
    url = await P.js(f'() => __WTC.snapshot({w}, {h})')
    p = os.path.join(OUT, name + '.png')
    with open(p, 'wb') as f: f.write(base64.b64decode(url.split(',', 1)[1]))
    return p
