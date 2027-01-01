"""QA suite.  python3 qa/run.py [--quick] [--shots]
  1. offline checks (type check, data, overlaps, collisions, faces, the sun)            tools/test.mjs
  2. build (the plain-colour viewer and the floors it loads, one at a time)              tools/build.mjs
  3. the viewer: every floor loads (WebGPU, offscreen) and draws; the next one follows the body; what was opened stays so; the
     equipment's switch; layers hide in place; the photo (P); the WebGL2 fallback
  4. the menus (main, options, layer rules, Explore, pause)                              qa/menu_check.py
  5. reference views (screenshots) -> qa/out/
(v2.7.3: the light engine's checks went with the lit renderer, tag v2.7.2.)
"""
import asyncio, base64, io, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import ROOT, OUT, open_build, snapshot
from menu_check import menu_checks

QUICK = '--quick' in sys.argv
SHOTS = '--shots' in sys.argv or not QUICK
results = []
def check(name, ok, info=''):
    results.append((name, ok, info)); print(f"{'ok  ' if ok else 'FAIL'}  {name}" + (f'   ({info})' if info else ''), flush=True)

def picture(url):
    from PIL import Image, ImageStat
    im = Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1])))
    return im, ImageStat.Stat(im.convert('L')).stddev[0]

VIEWS = [('site_aerial', [260, 140, 260], 0.78, -0.45), ('site_aerial_bathtub', [520, 420, 900], 0.55, -0.42),
         ('bathtub_west_wall', [-120, -55.6, 120], 1.9, 0.12), ('bathtub_sw_boxes', [-150, -55.6, 230], 1.2, 0.08),
         ('towerA_columns_from_sw', [-150, -50.6, 170], -0.7, 0.12), ('towerB_from_towerA', [60, -55.6, 150], 2.6, 0.08),
         ('towerB_w100_ext_wall', [165, -20, 295], 1.5708, 0.12), ('towerB_w200_ext_wall', [245, -25, 300], 0.0, 0.1),
         ('towerB_core_trusses', [140, -18, 293], -1.5708, 0.1),
         # v2.1.1: Tower A's foundations
         ('fdn_towerA_core_from_sw', [-60, -38, 45], -0.785, -0.42), ('fdn_grillage_501', [-78, -55.5, -26], -0.6, -0.3),
         ('fdn_elevator_pit', [-28, -54, 18], -0.95, -0.55), ('fdn_sw_corner_strip', [-86, -54, 86], 2.356, -0.4),
         ('b6_walk', [-85, -54.6, 88], -0.76, -0.05)]

async def viewer_checks():
    async with open_build('?offscreen&floor=B6', size=(320, 180)) as P:
        t0 = time.time(); await P.wait_ready(120); t = time.time() - t0
        st = await P.js('() => __WTC.stats()'); ms = await P.js('() => __WTC.loadMs'); heap = await P.js('() => __WTC.loadHeap') or {}
        check('viewer: a floor loads on WebGPU in its own colours', st['backend'] == 'WebGPU' and st['draw'] > 100 and st['tris'] > 1e5,
              f"{t:.0f} s ({', '.join(f'{k} {v / 1000:.1f}' for k, v in ms.items())} s), {st['solids']} solids, {st['draw']} meshes, {st['tris'] / 1e6:.2f} M tris, "
              f"geometry {st['geoBytes'] / 1048576:.0f} MB, JS heap {max(heap.values()) if heap else 0:.0f} MB")
        await P.js('() => __WTC.view([-85, -54.6, 88], -0.76, -0.05)'); await P.js('() => __WTC.step(0.05)')
        im, sd = picture(await P.js('() => __WTC.snapshot(640, 360)'))
        check('viewer: a view of B6 is drawn (not blank)', sd > 10, f'sd {sd:.1f}')
        # v2.22.10: one floor at a time: each is seen from where its walk begins, standing on its slab
        seen = []; ready = lambda: P.wait_ready(120)
        for f, el in (('B4', 264), ('B3', 274), ('B2', 284), ('B1', 294), ('1', 310), ('7', 390)):
            g = await P.js(f'() => __WTC.goTo("{f}")'); await P.js('() => { for (let i = 0; i < 20; i++) __WTC.step(0.05); }'); y = (await P.js('() => __WTC.feet()'))[1] + 302; _, q = picture(await P.js('() => __WTC.snapshot(320, 180)')); z = await P.js('() => __WTC.stats()')
            seen.append((g == f == await P.js('() => __WTC.floor') and q > 4 and z['tris'] > 1e5 and abs(y - el) < 1.1, f, round(sum((await P.js('() => __WTC.loadMs')).values()) / 1000, 1), round(q), round(y, 2)))
        check('viewer: every floor loads by itself, its walk begins on its slab with something to see (s, sd, El)', all(q[0] for q in seen), [q[1:] for q in seen])
        # without its equipment: doors a hand opens, nothing else that moves; what is opened stays so when one goes and comes back; the next floor follows the body, which stays where it is
        await P.js('() => __WTC.goTo("B2")'); D = await P.js('() => __WTC.doors()'); await P.js('() => __WTC.door(0, 1)'); still = await P.js('() => [__WTC.equipment, __WTC.plant() === null, __WTC.scene]')
        await P.js('() => { __WTC.stand([-9.6, -27, 14]); __WTC.step(0.05); }'); await ready(); a = await P.js('() => [__WTC.floor, __WTC.feet()]')
        await P.js('() => { __WTC.stand([-9.6, -17.9, 14]); __WTC.step(0.05); }'); await ready(); b = await P.js('() => [__WTC.floor, __WTC.opened(0)]')
        check('viewer: down through a floor the next one comes, the body where it was; back again the door stands open as it was left', a[0] == 'B3' and abs(a[1][0] + 9.6) < 0.01 and a[1][1] > -28.5 and b == ['B2', 1], f'{a} {b}')
        check('viewer: without equipment the doors alone move', still[0] is False and still[1] is True and 20 < len(D) < 200, f'{still}, {len(D)} doors')
        t0 = time.time(); await P.js('() => __WTC.equip(true)'); t = time.time() - t0; n = await P.js('() => [__WTC.equipment, __WTC.plant().items.length, __WTC.doors().length]'); await P.js('() => __WTC.equip(false)'); m = await P.js('() => [__WTC.equipment, __WTC.doors().length]')
        check('viewer: the equipment switched on comes with its floor, and goes again', n[0] and n[1] > 400 and n[2] > len(D) and m == [False, len(D)], f'{t:.0f} s: {n} > {m}')
        await P.js('() => __WTC.goTo("B6")')
        # v2.1.16: a layer hidden in place: its meshes hidden, nothing reloaded
        s0 = st['shown']
        n1 = (await P.js('() => __WTC.menu()'))['visible']['architectural']   # shown in the settings: only the query hides it
        await P.page.goto(P.page.url.split('?')[0] + '?offscreen&floor=B6&hide=architectural'); await P.wait_ready(120)
        s1 = (await P.js('() => __WTC.stats()'))['shown']
        check('viewer: a hidden layer is left out of the view (?hide=architectural)', n1 and s1 < s0, f'meshes shown {s0} -> {s1}')
        await P.page.goto(P.page.url.split('?')[0] + '?offscreen&floor=B6&hide=concrete'); await P.wait_ready(120)   # v2.14.1: the structure's concrete by itself
        # (v2.18: the steel and the pipes the concrete covers show then: the layers' own meshes are counted, not all of them)
        a, b = st['by'], (await P.js('() => __WTC.stats()'))['by']
        check('viewer: the concrete layer is left out by itself (?hide=concrete)', a.get('concrete', 0) > 0 and not b.get('concrete') and all(b.get(k, 0) >= n for k, n in a.items() if k != 'concrete'), f"concrete {a.get('concrete', 0)} -> {b.get('concrete', 0)}, all {s0} -> {sum(b.values())}")
        # v2.0.38: the raw screenshot (P): the view alone at the asked size, a PNG with an image in it, the walk going again after
        await P.page.goto(P.page.url.split('?')[0] + '?offscreen&floor=B6&photo=640&photosamples=4'); await P.wait_ready(120)
        await P.js('() => __WTC.view([-85, -54.6, 88], -0.76, -0.05)')
        r = await P.js('() => __WTC.photo()')
        im, sd = picture(r['url']); os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, 'photo_b6.png'))
        check('photo (P): a 640 x 360 PNG of the view, not blank, the walk released after', im.size == (640, 360) and sd > 5 and not r['busy'], f'{im.size}, {r["bytes"]} bytes, sd {sd:.1f}')
    # the WebGL2 fallback, through the real canvas (HUD included)
    async with open_build('?gl&nomenu&floor=B6', size=(1280, 720)) as P:
        await P.wait_ready(120); await P.js('() => __WTC.view([-85, -54.6, 88], -0.76, -0.05)')
        for _ in range(8): await P.js('() => __WTC.step(0.05)')
        await asyncio.sleep(2); print('      ', await P.shot('b6_webgl_fallback'))
        st = await P.js('() => __WTC.stats()')
        im, sd = picture(await P.js('() => __WTC.snapshot(640, 360)'))
        check('WebGL2 fallback: a floor loads and draws', st['backend'] == 'WebGL2' and sd > 10, f"{st['draw']} meshes, sd {sd:.1f}")

async def shots():
    async with open_build('?offscreen&floor=all', size=(320, 180)) as P:
        await P.wait_ready(900)
        for name, p, yaw, pitch in VIEWS:
            await P.js(f'() => __WTC.view({json.dumps(p)}, {yaw}, {pitch})'); await P.js('() => __WTC.step(0.05)')
            print('      ', await snapshot(P, name, 1280, 720))

def main():
    t0 = time.time()
    r = subprocess.run(['node', 'tools/test.mjs'], cwd=ROOT, capture_output=True, text=True)
    print(r.stdout.strip()); check('offline checks (tools/test.mjs)', r.returncode == 0, r.stderr.strip()[-300:])
    r = subprocess.run(['node', 'tools/build.mjs'], cwd=ROOT, capture_output=True, text=True)
    check('build: the page and its floors', r.returncode == 0, r.stdout.strip())
    asyncio.run(viewer_checks())
    asyncio.run(menu_checks(check))
    if SHOTS: asyncio.run(shots())
    bad = [r for r in results if not r[1]]
    print(f"\n{'ALL OK' if not bad else str(len(bad)) + ' FAILED'}  ({len(results)} checks, {time.time() - t0:.0f} s)")
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
