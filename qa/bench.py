"""The benchmark (B) on this computer's graphics card, repeatable (v2.7.1).

    python qa/bench.py [label] [--warm S] [--size WxH] [--query "&a=b"]

Builds nothing: run `npm run build` first.  Opens dist/ in a visible Chrome window (a real, presented canvas: the frame times are the
ones a person sees; the window is not throttled when other windows cover it), loads the site with the default settings (a fresh
profile: nothing saved from earlier runs), holds the spawn view still for --warm seconds (default 5; it was 20 while the light engine
started, until v2.7.2), runs the six stops and writes the report to docs/bench/v<version>_<label>.txt and .json.  Compare runs on the same
machine and window size only.  (v2.7.3: the plain-colour viewer's figures; the lit renderer's are in the reports up to v2.7.2.)
"""
import asyncio, json, os, platform, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import ROOT, open_build

def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

async def main():
    rest = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i - 1].startswith('--')]
    label = rest[0] if rest else 'bench'
    warm, size, query = float(arg('--warm', 5)), [int(v) for v in arg('--size', '1600x900').split('x')], arg('--query', '')
    version = json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version']
    async with open_build('?nomenu' + query, size=(size[0], size[1]), headless=False) as P:
        t0 = time.time()
        await P.wait_ready(900)
        print(f'loaded in {time.time() - t0:.0f} s; holding still {warm:.0f} s', flush=True)
        await asyncio.sleep(warm)
        gpu = await P.js('''async () => { const a = navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
                                          const i = a && a.info; return i ? `${i.vendor} ${i.architecture} ${i.description || ''}`.trim() : 'no WebGPU'; }''')
        if not await P.js('() => __WTC.bench()'): raise RuntimeError('the benchmark did not start')
        t1 = time.time()
        while time.time() - t1 < 180:
            r = await P.js('() => window.__WTC_BENCH || null')
            if r: break
            await asyncio.sleep(1)
        else: raise TimeoutError('the benchmark did not finish')
        stats = await P.js('() => __WTC.stats()')
    machine = f'machine: {platform.platform()}, {os.cpu_count()} threads, adapter {gpu}; window {size[0]}x{size[1]}; held still {warm:.0f} s before the run'
    text = r['text'] + '\n' + machine
    os.makedirs(os.path.join(ROOT, 'docs', 'bench'), exist_ok=True)
    base = os.path.join(ROOT, 'docs', 'bench', f'v{version}_{label}')
    with open(base + '.txt', 'w', encoding='utf-8') as f: f.write(text + '\n')
    with open(base + '.json', 'w', encoding='utf-8') as f: json.dump({'head': r['head'], 'rows': r['rows'], 'machine': machine, 'stats': stats}, f, indent=1)
    print(text); print('\nwritten', base + '.txt')

if __name__ == '__main__': asyncio.run(main())
