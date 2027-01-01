"""v2.16.0: F.E. 50's controls in the page itself: the view put before each, the line under it read, E pressed as a key: python qa/lift_page.py (about a minute).  What each does by the
manual is tried by tools/plans/lift_check.ts; here: that the page finds each control and passes the key on.  Pictures: qa/out/lift_*.png."""
import asyncio, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import open_build, snapshot
R = []
def check(what, ok, d=''): R.append(bool(ok)); print('ok  ' if ok else 'FAIL', what, d)
async def go():
    async with open_build('?offscreen&floor=B6&equipment', size=(320, 180)) as P:
        await P.wait_ready(200); L = lambda: P.js('() => __WTC.lift()'); 
        async def S(n=1, dt=0.05): await P.js(f'() => {{ for (let i = 0; i < {n}; i++) __WTC.step({dt}); }}'); await P.wait_ready(120)   # (v2.22.10: another floor may come)
        key = lambda t: P.js(f"() => window.dispatchEvent(new KeyboardEvent('{t}', {{ code: 'KeyE', key: 'e', bubbles: true }}))")
        async def look(c, off=1.7):
            a, o = c['at'], c['out']; e = [a[0] + o[0] * off, a[1] + 0.05, a[2] + o[2] * off] if o[1] > -0.9 else [a[0], a[1] - off, a[2] + 0.9]; d = [a[i] - e[i] for i in range(3)]
            await P.js(f'() => __WTC.view({json.dumps(e)}, {math.atan2(-d[0], -d[2])}, {math.atan2(d[1], math.hypot(d[0], d[2]))})'); await S()
        async def press(hold=1): await key('keydown'); await S(hold); await key('keyup'); await S()
        l = await L(); C = {c['id']: c for c in reversed(l['controls'])};   # (the first of each name: since v2.20.16 the hoistway door may be pushed at six places of its inner face too, behind the car's shut door from here)
        check('its controls are there', len(C) >= 135 and sum(k[0] == 'f' and k[1:].lstrip('B').isdigit() for k in C) >= 105, len(C)); [C.pop(k) for k in ('climb',)]   # (only where the exit stands open)
        for i, c in C.items():
            if i[0] == 'f' and i[1:].lstrip('B').isdigit() and i not in ('fB1', 'f1', 'f9', 'f44', 'f78', 'f107'): continue   # (v2.19.13: the floors' buttons, some of them)
            await look(c); h = (await L())['hint']; check(f'{i}: found, and says what it does', h.startswith('E   '), repr(h))
        await look(C['hall']); await press(); await S(30); l = await L(); check('the hall button opens the doors', l['open'] == 1 and l['state']['lantern'], l['open'])
        for n, e, t in (('lift_open', [-9.6, -54.6, 17], [-9.7, -54.9, 5]), ('lift_front', [-10.6, -54.7, -2.0], [-9.2, -55.2, 8.4]), ('lift_panel', [-11.9, -55.2, 2.5], [-12.1, -55.4, 5.1])):
            d = [t[i] - e[i] for i in range(3)]; await P.js(f'() => __WTC.view({json.dumps(e)}, {math.atan2(-d[0], -d[2])}, {math.atan2(d[1], math.hypot(d[0], d[2]))})'); await S(); await snapshot(P, n, 1280, 800)
        await S(180); check('they shut by themselves', (await L())['open'] == 0)
        await look(C['light']); a = (await L())['state']['light']; await press(); b = (await L())['state']['light']; await press(); check('the light switch turns, and back', a and not b and (await L())['state']['light'])
        await look(C['open']); await key('keydown'); await S(200); a = (await L())['open']; await key('keyup'); await S(170); check('OPEN held keeps the door open; let go, it shuts', a == 1 and (await L())['open'] == 0)
        await look(C['b6']); await press(); await S(30); await look(C['close']); await press(8); await look(C['stop']); await press(); a = (await L())['open']; await S(20); b = await L(); check('STOP holds the door where it is', 0 < a < 1 and b['open'] == a and b['state']['stop'], a); await press(); await S(40); check('pulled out it goes on', (await L())['open'] == 0)
        # v2.19.13: to two floors called and back: the read-outs' floor at every one it passes, the bell at the two alone; the firemen's panel
        await S(200); q = {c['id']: c for c in (await L())['controls']}; c0 = (await L())['state']['chimes']; await look(q['f9']); await press(); q = {c['id']: c for c in (await L())['controls']}; await look(q['f4']); await press(); stops = []
        for _ in range(900):
            await S(1); l = (await L())['state']
            if l['pos'] > 1 and l['vel'] == 0 and (not stops or abs(stops[-1] - l['pos']) > 1): stops.append(l['pos'])
            if len(stops) == 2: break
        check('two floors called: the lower first, a stroke of the bell at each', len(stops) == 2 and stops[0] < stops[1] and (await L())['state']['chimes'] - c0 == 2, stops)
        await S(400); q = {c['id']: c for c in (await L())['controls']}; await look(q['b6']); await press(); await S(700); l = await L(); check('B6 brings it back', l['state']['pos'] == 0, l['state']['pos']); await S(200)
        q = {c['id']: c for c in (await L())['controls']}; await look(q['fpanel']); await press(); await S(40); await snapshot(P, 'lift_fpanel', 1280, 800); a = (await L())['state']['fpanel']; await press(); await S(40); check("the firemen's panel swings open and shut", a)
        # v2.19.10: out through the ceiling's exit and back
        q = {c['id']: c for c in (await L())['controls']}; await look(q['hatch'], 2.5); await press(); await S(60); f0 = await P.js('() => __WTC.feet()'); await look(q['climb'], 2.2); await P.js('() => __WTC.stand()'); await press(); await S(80); f1 = await P.js('() => __WTC.feet()'); check('up through the exit in its ceiling', f1[1] - q['hatch']['at'][1] > -0.5, [f0, f1, q['hatch']['at']])
        check('no errors', not [l for l in P.logs if 'error' in l.lower()], [l for l in P.logs if 'error' in l.lower()][:3])
    print(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); sys.exit(0 if all(R) else 1)
asyncio.run(go())
