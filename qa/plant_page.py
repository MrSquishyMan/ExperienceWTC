"""v2.19.10: the plant in the page itself: valves, switches, breakers, buttons looked at and pressed with E, and what follows: python qa/plant_page.py (some minutes; a build must be there: npm run build).
The rules are the game's (unreal/scripts/plant.py tries them there); here: that the page finds each thing, that it moves, and that the machines, the gauges, the lamps, the alarm, the water and the sounds follow.
Pictures: qa/out/plant_*.png."""
import asyncio, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import open_build, snapshot
R = []
def check(what, ok, d=''): R.append(bool(ok)); print('ok  ' if ok else 'FAIL', what, str(d)[:900], flush=True)
async def go():
    async with open_build('?offscreen&floor=all&equipment', size=(320, 180)) as P:
        await P.wait_ready(300); st = lambda: P.js('() => __WTC.plant()'); S = lambda n=1, dt=0.05: P.js(f'() => {{ for (let i = 0; i < {n}; i++) __WTC.step({dt}); }}')
        use = lambda i: P.js(f'() => __WTC.use({json.dumps(i)})'); hint = lambda: P.js('() => __WTC.hint()'); heard = lambda: P.js('() => __WTC.heard()')
        async def eye(e, t): d = [t[i] - e[i] for i in range(3)]; await P.js(f'() => __WTC.view({json.dumps(e)}, {math.atan2(-d[0], -d[2])}, {math.atan2(d[1], math.hypot(d[0], d[2]))})'); await S()
        SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'unreal', 'import', 'site.json')
        if os.path.exists(SITE):   # v2.22.10: the whole site's list of systems is the game's (here, as the only test that loads all of it)
            game = {f"{q['layer']}|{q['path']}" for q in json.load(open(SITE, encoding='utf-8'))['systems']}; page = set(await P.js('() => __WTC.places()')); check("the whole site: its systems are the game's", page == game, f'{len(page)} of {len(game)}; here alone {sorted(page - game)[:4]}, there alone {sorted(game - page)[:4]}')
        s = await st(); I = {q['id']: q for q in s['items']}; check('valves and switches are there', len(I) > 400, len(I)); check('every machine runs at the start', all(v == 1 for v in s['speed'].values()), len(s['speed']))
        # every ninth of them, and one at least of each kind: looked at from round about until its line is read, pressed as a key
        seen, pick = set(), []
        for k, q in enumerate(q for q in s['items'] if q['kind'] != 'key'):   # (v2.19.13: the panel's keys, behind its door, are tried below by their display)
            if k % 9 == 0 or q['kind'] not in seen: seen.add(q['kind']); pick.append(q)
        lost = []
        for q in pick:
            a, got = q['at'], ''
            for off in (2.0, 3.5, 1.2):
                for k in range(16):
                    for up in (0.0, 0.8, -1.2):
                        w = k * math.pi / 8; await eye([a[0] + off * math.cos(w), a[1] + up, a[2] + off * math.sin(w)], a); h = await hint()
                        if h and any(x in h for x in ('E   ', 'in alarm', 'pressed in')) and 'the door' not in h.split('\n')[0][:20]:
                            await P.js("() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true }))"); await S(); await P.js("() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e', bubbles: true }))")
                            n = {x['id']: x['on'] for x in (await st())['items']}; hit = n[q['id']] != q['on']
                            for x in s['items']:
                                if n[x['id']] != x['on'] and x['kind'] not in ('reset', 'start', 'set', 'ack', 'silence', 'key'): await use(x['id'].replace('-STOP', '-START') if x['kind'] == 'stop' else x['id'])
                            await S(6); await use('FA-RESET'); await S(8)
                            if hit: got = h; break
                    if got: break
                if got: break
            if not got: lost.append(q['id'])
        check('they are found by the eye and E turns them', len(lost) <= len(pick) * 0.06, f'{len(pick) - len(lost)} of {len(pick)}; not: {lost}')
        await S(200, 0.1); s = await st(); check('all as at the start again', {q['id']: q['on'] for q in s['items']} == {k: q['on'] for k, q in I.items()}, [q['id'] for q in s['items'] if q['on'] != I[q['id']]['on']])
        # what follows
        u = 'VS-S5-1'; stop = next(q for q in I if q.endswith('-STOP') and u + ' ' in I[q]['says'] + ' '); await use(stop); await S(40, 0.1); a = await st(); await S(260, 0.1); b = await st(); says = next(q['says'] for q in b['items'] if q['id'] == stop)
        check(f'STOP: {u} runs down and stands', 0 < a['speed'][u] < 1 and b['speed'][u] == 0 and 'stands' in says, says); await use(stop.replace('-STOP', '-START')); await S(130, 0.1); check('START: it runs again', (await st())['speed'][u] == 1)
        lit = lambda s, c: next((q[1] for q in s['lamps'] if q[0] == c), None); br = 'LPC-9'; a = lit(await st(), br); await use(br); await S(8); b = lit(await st(), br); await use(br); await S(8); check('a breaker darkens its lamps', a and b is False and lit(await st(), br), [a, b])
        s0 = (await st())['shown']; await use('CHWS-L-ACS5'); await S(300, 0.1); s1 = await st(); await use('CHWS-L-ACS5'); check('a chilled water valve shut: gauges fall', sum(abs(x - y) > 0.05 for x, y in zip(s0, s1['shown'])) >= 2, next(q['says'] for q in s1['items'] if q['id'] == 'CHWS-L-ACS5'))
        det = next(q for q in I if I[q]['kind'] == 'detector'); await use(det); await S(8); s = await st(); on = lit(s, 'FA-ALARM'); zone = [q[0] for q in s['lamps'] if q[0].startswith('FA-Z-') and q[1]]; check('a detector: the alarm lamp and one zone lamp of the smoke detection panel', on and len(zone) == 1, zone)
        horn = next(q for q in I if I[q]['kind'] == 'silence'); at = I[horn]['at']; await eye([at[0], at[1], at[2]], [at[0] + 1, at[1], at[2]]); await S(4); h1 = [q for q in await heard() if q['kind'] == 'horn']; await use(horn); await S(10); h2 = [q for q in await heard() if q['kind'] == 'horn']; check('the horns sound, and are quiet after SILENCE', h1 and not h2, h1); await use('FA-RESET'); await S(8); check('RESET clears it', not lit(await st(), 'FA-ALARM'))
        # v2.19.14 (the user: "the alert remains present even if you put the pull handle back. you have to reset it at the panel"); v2.20.18: the newer stations are gone below grade: tried on the break-glass station
        check('no newer pull station below grade', not [q for q in I if 'PULL' in q])
        a = I['HB-1108']['at']; await use('HB-1108'); await eye([a[0] + 4, a[1], a[2] + 4], a); await S(10); w = [q for q in await heard() if q['kind'] == 'water']; await snapshot(P, 'plant_bibb', 1280, 720); await use('HB-1108'); check('a hose bibb runs and is heard', w, w)
        a = I['HW-B4-JAN']['at']; await use('HW-B4-JAN'); await eye([a[0], a[1] + 1.5, a[2] - 3], a); await S(10); w = [q for q in await heard() if q['kind'] == 'water']; await snapshot(P, 'plant_basin', 1280, 720); await use('HW-B4-JAN'); await S(10); check('the mop basin on B4 runs and is heard, and stops', w and not [q for q in await heard() if q['kind'] == 'water'], w)
        s = await P.js("() => { const w = __WTC.plant(); return w.items.find(q => q.id === 'MCC-MN-S5-MAIN' || /-MAIN$/.test(q.id)); }"); await use(s['id']); await S(4); r = sum(v < 1 for v in (await st())['speed'].values()); await use(s['id']); await S(100, 0.1); check('a main off: its machines run down', r > 5, [s['id'], r])
        # v2.19.12: the air: the room's and the plenum's go with the machines, the plenum's is not heard outside it
        Z = json.load(open('data/tower_a/b6_zones.json'))['zones']; big = lambda k: max((z for z in Z if z['kind'] == k and z['y0'] < 250), key=lambda z: (z['x1'] - z['x0']) * (z['z1'] - z['z0'])); mid = lambda z: [(z['x0'] + z['x1']) / 2, 247.4 - 302, (z['z0'] + z['z1']) / 2]
        async def air(k): m = mid(big(k)); await eye(m, [m[0] + 1, m[1], m[2]]); await S(4); return sorted({q['kind'] for q in await heard()} & {'room', 'plenum'})
        a = [await air('room'), await air('plenum')]; await P.js("() => { __WTC.works('mechanical', false); }"); await S(270, 0.1); b = [await air('room'), await air('plenum')]; await P.js("() => { __WTC.works('mechanical', true); }"); await S(130, 0.1); c = [await air('room'), await air('plenum')]
        check('the air goes with the machines, the plenum\'s stays in it', a == c == [['room'], ['plenum']] and b == [[], []], [a, b, c])
        # v2.19.15 (the user: "make sure ... there isnt a cut-off point where there is still a large amount of volume"): away from a machine a foot at a time, and out of the room and the plenum: what is last heard of each is next to nothing
        async def leave(kind, at, way, far):
            last = {}
            for k in range(0, far, 3): await eye([at[0] + way[0] * k, at[1], at[2] + way[1] * k], [at[0], at[1], at[2] + 0.1]); await S(1); now = {(q['kind'], q['of']): q['loud'] for q in await heard() if q['kind'] in kind}; gone = [v for q, v in last.items() if q not in now]; worst.extend(gone); last = now
        await P.js('() => __WTC.noWalls(true)')   # (v2.22.9: the fading with the distance alone: since v2.21.11 a wall takes its part at once as it comes between, and this listener is carried through walls)
        worst = []; m = mid(big('room')); await leave(('fan', 'hum', 'room', 'plenum', 'blow', 'flow', 'steam'), m, (0, 1), 300); m = mid(big('plenum')); await leave(('room', 'plenum', 'intake'), m, (0, 1), 120)
        check('walking away nothing is cut off while it can be heard', worst and max(worst) < 0.003, [len(worst), max(worst, default=None)]); await P.js('() => __WTC.noWalls(false)')
        # v2.19.13: the plenum's air by how many draw from it and how near; what a shut valve cuts off flows no more; the panel's keys and display
        async def loud(x): z = big('plenum'); m = mid(z); m[0 if z['x1'] - z['x0'] > z['z1'] - z['z0'] else 2] = x; await eye(m, [m[0] + 1, m[1], m[2]]); await S(4); return next((q['loud'] for q in await heard() if q['kind'] == 'plenum'), 0)
        z = big('plenum'); A = ('x0', 'x1') if z['x1'] - z['x0'] > z['z1'] - z['z0'] else ('z0', 'z1'); full = await loud((z[A[0]] + z[A[1]]) / 2); P1 = [q for q in I if q.endswith('-STOP')]; await P.js(f'() => {{ for (const i of {json.dumps(P1[:len(P1) // 2])}) __WTC.use(i); }}'); await S(270, 0.1); half = await loud((z[A[0]] + z[A[1]]) / 2); await P.js(f"() => {{ for (const i of {json.dumps(P1[:len(P1) // 2])}) __WTC.use(i.replace('-STOP', '-START')); }}"); await S(140, 0.1)
        check('half the machines stopped: the plenum is quieter, not silent', 0 < half < full, [full, half])
        N = json.load(open('data/tower_a/b6_net.json')); f0 = await P.js('() => __WTC.flows()'); await use('CHWS-L-ACS5'); await S(8); f1 = await P.js('() => __WTC.flows()'); await use('CHWS-L-ACS5'); await S(8); f2 = await P.js('() => __WTC.flows()'); own = [l[0] for l in N['lines'] if 'CHWS-L to ACS-S5-5' in l[3]]; others = [l[0] for l in N['lines'] if 'ACS-S5-5' not in l[3] and f0[l[0]]]
        check('a chilled water valve shut: its pipe is quiet, the others flow on', own and all(f0[k] and not f1[k] for k in own) and all(f1[k] for k in others) and f0 == f2, [own, len(others), sum(f0), sum(f1)])
        sc = lambda: P.js('() => __WTC.screen()'); say = [await sc()]
        for ks in (['5', '0', '3', '9'], ['ENTER'], ['CLEAR']):
            for k in ks: await use('FA-KEY-' + k); await S(12)
            say.append(await sc())
        await use(det); await S(10); say.append(await sc()); await use('FA-RESET'); await S(10); say.append(await sc())
        check("the panel's keys and display", say[0][1] == 'SYSTEM NORMAL' and '5039' in say[1][1] and 'SD-005-039' in say[2][0] and say[3] == say[0] == say[5] and say[4][0].startswith('ALARM 1 OF 1'), say)
        # the trench covers, lifted aside and put back; a lever, pressed before its door swings
        press = lambda: P.js("() => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code: 'KeyE', key: 'e', bubbles: true })); }"); cov = lambda: P.js('() => __WTC.covers()'); C = await cov(); done = None
        for n, c in enumerate(C):
            h = c['home']; await eye([h[0] + 3.5, h[1] + 5.4, h[2] + 0.5], h); await press(); await S(8); mid = (await cov())[n]; await S(30); a = (await cov())[n]
            if a['aside']: await eye([a['at'][0] + 0.1, h[1] + 5.4, a['at'][2] + 3.5], a['at']); await press(); await S(40); done = (h, mid['moving'], a['at'], (await cov())[n]['at']); break
        check('a trench cover is lifted aside and put back', done and done[1] and math.dist(done[0], done[2]) > 1.5 and math.dist(done[0], done[3]) < 0.01, [len(C), done])
        H = await P.js('() => __WTC.hands()'); lev, bars = None, []
        for n, d in enumerate(H):
            if not d['lever'] and not d['bar']: continue   # (v2.20.11: a thumbturn alone)
            y = d['yaw']; m = [d['at'][0] + math.sin(y) * d['reach'] / 2, d['at'][1] + 3, d['at'][2] + math.cos(y) * d['reach'] / 2]; two = []
            for s in (1, -1):
                await eye([m[0] + s * 3 * math.cos(y), m[1] + 2, m[2] - s * 3 * math.sin(y)], m)
                if (await P.js('() => __WTC.hands()'))[n]['open'] > 0: await press(); await S(100)   # (left open before)
                w = await P.js(f"() => {{ for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, {{ code: 'KeyE', key: 'e', bubbles: true }})); const o = []; for (let i = 0; i < 24; i++) {{ __WTC.step(0.03); const q = __WTC.hands()[{n}]; o.push([+q.pressed.toFixed(2), +q.open.toFixed(2)]); }} return o; }}")
                if not d['lever'] and max(p for p, _ in w) > 0.99: await snapshot(P, f'plant_bar_{n}', 960, 540)
                two.append(w); await press(); await S(80); await eye([m[0] + 60, m[1], m[2]], m); await S(160)
            if d['lever']: lev = two[0]
            else: bars.append((d['label'], [max(p for p, _ in w) for w in two], [w[-1][1] > 0.3 for w in two], [max((p for p, o in w if o == 0), default=0) for w in two]))
        check('a lever goes down first, then its door swings', lev and max((p for p, o in lev if o == 0), default=0) > 0.8 and lev[-1][1] > 0.3, lev and lev[:12])
        check("the exit devices' bars go in before the leaf, from their own side alone", bars and all(sorted(p) == [0, 1] and max(f) > 0.8 for _, p, _, f in bars), bars)
        for n, e, t in (('plant_mcc', [-20, -55, -86], [-20, -56, -97]),): await eye(e, t); await snapshot(P, n, 1280, 720)
        check('no errors', not [l for l in P.logs if 'error' in l.lower()], [l for l in P.logs if 'error' in l.lower()][:3])
    print(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); sys.exit(0 if all(R) else 1)
asyncio.run(go())
