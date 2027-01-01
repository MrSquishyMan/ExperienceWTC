"""v2.19.11: the layers and systems over the walk (V) in the browser (src/ui/systems_panel.ts), by keys and clicks: it opens without pausing, lists what the game's lists (unreal/import/site.json, where it is
there), a switch shows what is so, the walk goes on, Esc and V shut it.  python3 qa/systems_page.py"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import open_build
R = []
def check(n, ok, info=''): R.append(bool(ok)); print(('ok   ' if ok else 'FAIL ') + n, str(info)[:300], flush=True)
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'unreal', 'import', 'site.json')

async def go():
    async with open_build('?gl&floor=B6', size=(1280, 720)) as P:
        pg = P.page
        for _ in range(240):
            if await P.js('() => !!(window.__WTC && window.__WTC.booted)'): break
            await asyncio.sleep(0.5)
        await pg.evaluate('() => localStorage.clear()'); await pg.keyboard.press('v'); await asyncio.sleep(0.3)
        up = lambda: P.js("() => document.getElementById('sys').classList.contains('on')"); check('in the main menu V does nothing', not await up())
        await pg.click('#menu nav button[data-m=explore]'); await P.wait_ready(900); await asyncio.sleep(1); await pg.bring_to_front()
        shown = lambda: P.js('() => __WTC.stats().shown'); state = lambda: P.js('() => __WTC.menu().state'); key = lambda k: pg.keyboard.press(k)
        sw = lambda i: pg.click(f'#sys [data-sw="{i}"]'); on = lambda i: P.js(f"() => document.querySelector('#sys [data-sw=\"{i}\"]').classList.contains('on')")
        await key('v'); await asyncio.sleep(0.4); check('V opens it over the walk, the mouse free, nothing paused', await up() and await state() == 'play' and not await P.js('() => !!document.pointerLockElement'), await state())
        tabs = await pg.eval_on_selector_all('#sys .bar button', 'b => b.map(x => x.textContent)'); check("the game's seven tabs", tabs == ['Site & Structure', 'Architectural', 'Mechanical', 'Plumbing', 'Electrical', 'Fire alarm', 'Elevators'], tabs)
        # v2.22.10: the page opens as a model to look at: no system's function is offered till its equipment is switched on; then the floor comes again with it
        await pg.click('#sys .bar [data-tab="2"]'); fn = lambda: P.js("() => !!document.querySelector('#sys [data-sw=\"work.mechanical\"]')"); a = await fn(), await on('equipment'), await P.js('() => __WTC.equipment')
        await sw('equipment'); await asyncio.sleep(0.5); await P.wait_ready(300); await asyncio.sleep(0.5); b = await fn(), await on('equipment'), await P.js('() => __WTC.equipment'); check('equipment off at first, its functions not offered; switched on it is loaded, the panel still up', a == (False, False, False) and b == (True, True, True) and await up(), f'{a} {b}')
        # every place the game has, under its layer
        ids = []
        for n in range(7): await pg.click(f'#sys .bar [data-tab="{n}"]'); ids += await pg.eval_on_selector_all('#sys section [data-sw]', 'b => b.map(x => x.dataset.sw)')
        if os.path.exists(SITE):
            game = set()
            for q in json.load(open(SITE, encoding='utf-8'))['systems']:
                W = q['path'].split('/'); game |= {f"{q['layer']}|{'/'.join(W[:k + 1])}" for k in range(len(W))}
            page = {i for i in ids if '|' in i}; check("its groups and systems are the game's, each once (this floor's; all of them: qa/plant_page.py)", len(page) > 60 and page <= game and len(ids) == len(set(ids)), f'{len(page)} of {len(game)}; here alone {sorted(page - game)[:4]}, there alone {sorted(game - page)[:4]}')
        await pg.click('#sys .bar [data-tab="2"]'); await asyncio.sleep(0.2); print('      ', await P.shot('systems_mechanical'))
        VAC = 'mechanical|Tower A/Ventilation & Air Conditioning'; U = f'{VAC}/VS-S5-9'; s0 = await shown()
        vis = lambda i: P.js(f"() => document.querySelector('#sys [data-sw=\"{i}\"]').offsetParent !== null"); a = await vis(VAC), await vis(U); await pg.click(f'#sys [data-fold="{VAC}"]'); b = await vis(U); await pg.click(f'#sys [data-fold="{U}"]')
        check('Tower A stands open, its groups unfold by their names', a == (True, False) and b and await vis(f'{U}/VS-S5-9A'), f'{a} {b}')
        await P.js("() => { document.querySelector('#sys .pg').scrollTop = 120; }"); t0 = await P.js("() => document.querySelector('#sys .pg').scrollTop"); await P.js(f"() => document.querySelector('#sys [data-sw=\"{U}\"]').click()"); s1 = await shown(); c = [await on(i) for i in (U, f'{U}/VS-S5-9A', VAC, 'mechanical')]; t1 = await P.js("() => document.querySelector('#sys .pg').scrollTop")
        check('a unit off: it and what is under it, the rest stays; the list stays where it was', s1 < s0 and c == [False, False, True, True] and t0 == t1 and await state() == 'play', f'{s0} > {s1} {c} {t0} {t1}')
        await pg.keyboard.press('Space'); await asyncio.sleep(0.3); check('Space after a click jumps, it does not press the switch again', not await on(U))
        await sw(f'{U}/VS-S5-9B'); c = [await on(i) for i in (f'{U}/VS-S5-9B', f'{U}/VS-S5-9A', U)]; check('one on again out of a group that is off: it alone, the group shows on', c == [True, False, True] and s1 < await shown() < s0, c)
        await pg.click('#sys .all button'); check('SHOW ALL: everything under the layer again', await shown() == s0 and await on(f'{U}/VS-S5-9A'))
        await sw('mechanical'); c = [await on('mechanical'), await on('work.mechanical'), await on(U)]; await sw('work.mechanical'); d = [await on('mechanical'), await on('work.mechanical')]
        check('a layer hidden stops its system; its function on again shows it', c == [False, False, False] and d == [True, True] and await shown() == s0, f'{c} {d}')
        await sw(U); await sw('mechanical'); await sw('mechanical'); check('a layer switched off and on again: all of it', await shown() == s0 and await on(U))
        # the walk goes on under it
        at = lambda: P.js('() => __WTC.drawn'); p0 = await P.js("() => document.getElementById('hud').textContent.split('\\n')[2]"); d0 = await at(); await pg.keyboard.down('w'); await asyncio.sleep(1.2); await pg.keyboard.up('w'); await asyncio.sleep(0.3)
        p1 = await P.js("() => document.getElementById('hud').textContent.split('\\n')[2]"); check('one walks with it open', p0 != p1 and await at() - d0 > 15, f'{p0} > {p1}')
        await key('Escape'); await asyncio.sleep(0.4); a = await up(), await state(); await key('Escape'); await asyncio.sleep(0.4); b = await state(); check('Esc shuts it and the walk goes on; Esc again pauses', a == (False, 'play') and b == 'pause', f'{a} {b}')
        await key('v'); await asyncio.sleep(0.2); check('on the pause menu V does nothing', not await up()); await pg.click('#menu nav button[data-m=options]'); print('      ', await P.shot('systems_options')); await pg.click('#menu [data-a=back]'); await asyncio.sleep(0.3); await key('Escape'); await asyncio.sleep(0.5)
        await key('v'); await asyncio.sleep(0.3); a = await up(); await key('v'); await asyncio.sleep(0.5); b = await up(); check('V opens it and shuts it', a and not b and await state() == 'play', f'{a} {b} {await state()}')
        await key('v'); await asyncio.sleep(0.3); await pg.click('#sys .close'); await asyncio.sleep(0.3); check('CLOSE shuts it', not await up())
        # looked round with it open (a click on the view), then Esc: the browser lets the pointer go; the panel goes, the walk stays
        await key('v'); await asyncio.sleep(1.6); await pg.mouse.click(300, 360); await asyncio.sleep(0.5); L = await P.js('() => !!document.pointerLockElement'); o = await up(); await P.js('() => document.exitPointerLock()'); await asyncio.sleep(0.4)
        check('a click on the view looks round with it open; Esc then shuts it, no pause', L and o and not await up() and await state() == 'play', f'locked {L}, open {o} > {await up()}, {await state()}')
        await pg.set_viewport_size({'width': 390, 'height': 780}); await key('v'); await asyncio.sleep(0.3); w = await P.js("() => { const r = document.getElementById('sys').getBoundingClientRect(); return [r.left, r.right, r.bottom]; }"); check("it fits a telephone's screen", await up() and w[0] >= 0 and w[1] <= 390 and w[2] <= 780, w); print('      ', await P.shot('systems_phone'))
        errs = [l for l in P.logs if 'error' in l.lower() and 'favicon' not in l.lower()]; check('no errors', not errs, errs[:3])
    print(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); sys.exit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(go())
