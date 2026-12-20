"""Light before / after (v2.7.2; RULES 105: a change to how light fills in is shown in the site, at the same sweep counts, before and after).

    python qa/compare.py <before page> <after page> [--timeout S]      (pages in dist/: e.g. before.html index.html)

Loads each build in a visible Chrome window on this computer's graphics card, drawing its frames as a person sees them (offscreen, with
nothing drawn, v2.7.1's light ran as fast as v2.7.2's: its fault was the drawn frames' latency), stands at four site views and takes them
(__WTC.snapshot) at the same moments of the light: after its first sweep, 20 s and 60 s after the level was ready, and (a build that
reports its phase, v2.7.2 on) 16 sweeps into the long average.  The light is held still while the four are taken (where the build has the hold;
v2.7.1 has not, but needs a minute a sweep).  Each view keeps one exposure in every picture (the first build's eye, adapted at its first
moment), so the builds compare in absolute terms.  Writes qa/out/compare/<page>_<moment>_<view>.png, a side by side sheet per moment
(compare_<moment>.png) and log.json (each moment's time, sweeps, phase, rate).
"""
import asyncio, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import OUT, open_build, snapshot

VIEWS = [('b6_spawn', [-85, -54.6, 88], -0.76, -0.05), ('core_from_sw', [-60, -38, 45], -0.785, -0.42),
         ('columns_from_sw', [-150, -50.6, 170], -0.7, 0.12), ('aerial', [260, 140, 260], 0.78, -0.45)]
W, H = 960, 540

async def run(page, exposures, timeout):
    taken, log = {}, []
    async with open_build('?nomenu', size=(1280, 720), headless=False, page=page) as P:
        await P.wait_ready(900)
        t0 = time.time(); hold = await P.js('() => typeof __WTC.hold === "function"')
        moments = [('sweep1', lambda s, t: s['sweeps'] >= 1), ('t20', lambda s, t: t >= 20), ('t60', lambda s, t: t >= 60),
                   ('avg16', lambda s, t: str(s.get('phase', '')).startswith('averaging') and int(str(s['phase']).split()[-1]) >= 16)]
        while time.time() - t0 < timeout and len(taken) < len(moments):
            s = await P.js('() => __WTC.stats()'); t = time.time() - t0
            for name, due in moments:
                if name in taken or not due(s, t): continue
                if hold: await P.js('() => __WTC.hold(true)')
                for v, p, yaw, pitch in VIEWS:
                    await P.js(f'() => __WTC.view({json.dumps(p)}, {yaw}, {pitch})')
                    if v not in exposures:   # this view's eye: adapted once, then kept for every picture of both builds
                        await P.js('() => __WTC.exposure(null)'); await asyncio.sleep(4); await P.js('() => __WTC.step(0.05)')
                        exposures[v] = (await P.js('() => __WTC.stats()'))['exposure']
                    await P.js(f'() => __WTC.exposure({exposures[v]})'); await asyncio.sleep(0.6); await P.js('() => __WTC.step(0.05)'); await asyncio.sleep(0.6)
                    os.makedirs(os.path.join(OUT, 'compare'), exist_ok=True)
                    await snapshot(P, os.path.join('compare', f'{page.split(".")[0]}_{name}_{v}'), W, H)
                s2 = await P.js('() => __WTC.stats()')
                if hold: await P.js('() => __WTC.hold(false)')
                taken[name] = True
                log.append({'page': page, 'moment': name, 't': round(t, 1), 'sweeps': s['sweeps'], 'sweepsAfter': s2['sweeps'], 'phase': s.get('phase'), 'change': s.get('change'),
                            'perSec': s.get('perSec'), 'batch': s['batch'], 'gpuMs': s.get('gpuMs'), 'firstSweepSec': s.get('firstSweepSec'), 'texels': s['texels'], 'atlas': s['atlas']})
                print(f'  {page} {name}: {t:.0f} s, sweep {s["sweeps"]}, {s.get("phase", "-")}', flush=True)
            await asyncio.sleep(0.5)
    return log

def sheets(pages, moments):
    from PIL import Image, ImageDraw
    for m in moments:
        rows = [[os.path.join(OUT, 'compare', f'{p.split(".")[0]}_{m}_{v[0]}.png') for p in pages] for v in VIEWS]
        if not any(os.path.exists(f) for r in rows for f in r): continue
        w, h = W // 2, H // 2; sheet = Image.new('RGB', (w * len(pages), (h + 18) * len(VIEWS) + 18), (20, 20, 20)); d = ImageDraw.Draw(sheet)
        for j, p in enumerate(pages): d.text((j * w + 6, 3), f'{p}  ({m})', fill=(230, 230, 230))
        for i, r in enumerate(rows):
            for j, f in enumerate(r):
                y = 18 + i * (h + 18)
                d.text((j * w + 6, y + 2), VIEWS[i][0], fill=(200, 200, 200))
                if os.path.exists(f): sheet.paste(Image.open(f).convert('RGB').resize((w, h)), (j * w, y + 16))
                else: d.text((j * w + 6, y + 40), 'not reached', fill=(220, 120, 120))
        sheet.save(os.path.join(OUT, 'compare', f'compare_{m}.png'))

async def main():
    pages = [a for a in sys.argv[1:3]]; timeout = float(sys.argv[sys.argv.index('--timeout') + 1]) if '--timeout' in sys.argv else 420
    exposures, log = {}, []
    for p in reversed(pages): log += await run(p, exposures, timeout)   # the after build first: its eye sets each view's exposure
    os.makedirs(os.path.join(OUT, 'compare'), exist_ok=True)
    with open(os.path.join(OUT, 'compare', 'log.json'), 'w', encoding='utf-8') as f: json.dump({'exposures': exposures, 'log': log}, f, indent=1)
    sheets(pages, ['sweep1', 't20', 't60', 'avg16'])
    print(json.dumps(log, indent=1))

if __name__ == '__main__': asyncio.run(main())
