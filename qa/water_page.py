"""v2.20.15: the sprinklers and the water on the floor in the page: python qa/water_page.py (a minute or two; a build must be there).  A head is found by the eye and set off with E, its water spreads, stays in its room, and dries;
nothing comes while its riser's valve is shut; a hose bibb's water spreads too.  Pictures: qa/out/water_*.png."""
import asyncio, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import open_build, snapshot
R = []
def check(what, ok, d=''): R.append(bool(ok)); print('ok  ' if ok else 'FAIL', what, str(d)[:600], flush=True)
async def go():
    async with open_build('?offscreen', size=(320, 180)) as P:
        await P.wait_ready(200); W = lambda: P.js('() => __WTC.water()'); S = lambda n=1, dt=0.05: P.js(f'() => {{ for (let i = 0; i < {n}; i++) __WTC.step({dt}); }}'); area = lambda n: P.js(f'() => __WTC.water().area({json.dumps(n)})'); hint = lambda: P.js('() => __WTC.hint()')
        async def eye(e, t): d = [t[i] - e[i] for i in range(3)]; await P.js(f'() => __WTC.view({json.dumps(e)}, {math.atan2(-d[0], -d[2])}, {math.atan2(d[1], math.hypot(d[0], d[2]))})'); await S()
        async def key(): await P.js("() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true }))"); await S(); await P.js("() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e', bubbles: true }))")
        H = await P.js('() => __WTC.heads()'); check('the heads are there', len(H) == 370, len(H)); check('each has its valves', all(h['needs'] for h in H), {tuple(h['needs']) for h in H}.__len__())
        lost, pick = [], list(range(0, len(H), 12))
        for k in pick:
            a, got = H[k]['at'], ''
            for n in range(8):
                w = n * math.pi / 4; await eye([a[0] + 2.5 * math.cos(w), a[1] - 2.6, a[2] + 2.5 * math.sin(w)], a); h = await hint()
                if 'sprinkler head' in h:
                    await key(); await S(2)
                    if k in (await W())['open']: got = h; await P.js(f'() => __WTC.sprinkle({k})'); break
                    for o in (await W())['open']: await P.js(f'() => __WTC.sprinkle({o})')
            if not got: lost.append((k, [round(v, 1) for v in a]))
        check('looked at from the floor they are found and E sets them off', len(lost) <= 2, f'{len(pick) - len(lost)} of {len(pick)}; not: {lost}'); await S(1400, 0.1)
        k = min(range(len(H)), key=lambda k: abs(H[k]['at'][0] + 60) + abs(H[k]['at'][2] - 45)); a = H[k]['at']; v = H[k]['needs'][0]; n = f'head {k}'
        await P.js(f'() => __WTC.use({json.dumps(v)})'); await P.js(f'() => __WTC.sprinkle({k})'); await S(20); dry = await area(n); await eye([a[0] + 9, a[1] - 3, a[2] + 6], [a[0], a[1] - 4, a[2]]); check('its valve shut: no water', dry == 0, dry)
        await P.js(f'() => __WTC.use({json.dumps(v)})'); await S(100); a1 = await area(n); await S(300); a2 = await area(n); heard = [q['kind'] for q in await P.js('() => __WTC.heard()')]; await snapshot(P, 'water_head', 1280, 720); check('water runs and spreads', 20 < a1 < a2, [a1, a2]); check('it is heard', 'spray' in heard, heard)
        await P.js(f'() => __WTC.sprinkle({k})'); await S(1000, 0.1); check('shut off, the floor dries', await area(n) == 0)
        # a small room: the janitor's closet or whichever head has the fewest square feet about it: its water stays there
        small = []
        for q in [h for h in range(len(H)) if abs(H[h]['at'][0]) < 45 and abs(H[h]['at'][2]) < 65][::4]:
            await P.js(f'() => __WTC.sprinkle({q})')
        await S(1400, 0.1); o = (await W())['open']; A = {q: await area(f'head {q}') for q in o}; small = sorted(A.items(), key=lambda t: t[1])[:6]; big = max(A.values()); check('walls and shut doors hold it', small[0][1] < 200 and small[0][1] > 0 and big <= 48 * 48, [small, big])
        q = small[0][0]; b = H[q]['at']; print('smallest', q, H[q])
        for q in o: await P.js(f'() => __WTC.sprinkle({q})')
        I = {q['id']: q for q in (await P.js('() => __WTC.plant()'))['items']}; b = next(i for i in I if i.startswith('HB-')); p = I[b]['at']; await P.js(f'() => __WTC.use({json.dumps(b)})'); await S(300); s = await area(b); await eye([p[0] + 5, p[1] + 1, p[2] + 5], [p[0], p[1] - 2, p[2]]); await S(4); await snapshot(P, 'water_bibb', 1280, 720); check("a hose bibb's water spreads", s > 10, [b, s])
        print(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); return 0 if all(R) else 1
sys.exit(asyncio.run(go()))
