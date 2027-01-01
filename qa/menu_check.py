"""The menus (v2.0.22), on the WebGL2 page so the canvas and the DOM draw together: main menu, options tabs, the layer rules,
Explore into the walk, the pause menu, a layer switched in place during the walk.  Called by qa/run.py (menu_checks);
python3 qa/menu_check.py runs it alone.  (v2.7.3: the plain-colour viewer: Options are Layers, Audio, Controls.)"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import open_build

async def menu_checks(check):
    async with open_build('?gl&floor=B6', size=(1280, 720)) as P:
        # v2.0.24: the page starts the engines and the menu only; the level loads on Explore
        for _ in range(240):
            if await P.js('() => !!(window.__WTC && window.__WTC.booted)'): break
            await asyncio.sleep(0.5)
        pg = P.page
        loaded0 = await P.js('() => __WTC.scene')
        await pg.evaluate('() => localStorage.clear()')
        m = await P.js('() => __WTC.menu()')
        names = await pg.eval_on_selector_all('#menu nav button', 'b => b.map(x => x.textContent)')
        title = await pg.text_content('#menu h1')
        check('menu: the main menu is up at start, its title over Explore / Floors / Experience / Options / Exit',
              m['state'] == 'menu' and m['mode'] == 'main' and names == ['Explore', 'Floors', 'Experience', 'Options', 'Exit'] and 'World Trade Center' in title, f'{m} {names}')
        await asyncio.sleep(1.5); print('      ', await P.shot('menu_main'))
        await pg.click('#menu nav button[data-m=options]')
        tabs = await pg.eval_on_selector_all('#menu .tabs button', 'b => b.map(x => x.textContent)')
        print('      ', await P.shot('menu_layers'))
        # v2.22.10: the equipment is off at first and its functions are not offered; the switch brings them
        e0 = await pg.locator('#menu .tg[data-system]').count(), await P.js("() => document.querySelector('#menu .tg[data-equipment]').classList.contains('on')"); await pg.click('#menu .tg[data-equipment]')
        e1 = await pg.locator('#menu .tg[data-system]').count(), await P.js("() => document.querySelector('#menu .tg[data-equipment]').classList.contains('on')"); check('menu: Working equipment is off at first; on, each system has its switch', e0 == (0, False) and e1[0] >= 4 and e1[1], f'{e0} {e1}')
        # working needs visible: switching mechanical's function on after hiding it shows it again; hiding a layer stops its system
        await pg.click('#menu .tg[data-layer=mechanical]')
        a = await P.js('() => __WTC.menu()')
        await pg.click('#menu .tg[data-system=mechanical]')
        b = await P.js('() => __WTC.menu()')
        await pg.click('#menu .tg[data-layer=architectural]')
        c = await P.js('() => __WTC.menu()')
        await pg.click('#menu .tg[data-layer=concrete]'); k = await P.js('() => __WTC.menu()'); await pg.click('#menu .tg[data-layer=concrete]')
        await pg.click('#menu .tg[data-layer=structural]'); f = await P.js('() => __WTC.menu()'); await pg.click('#menu .tg[data-layer=structural]')
        await pg.click('#menu .tg[data-layer=elevators]'); g = await P.js('() => __WTC.menu()'); await pg.click('#menu .tg[data-system=elevators]')
        check('menu: options tabs Layers / Audio / Controls; a layer hidden stops its system, a system switched on shows its layer, every layer by itself (concrete, framing, elevators)',
              tabs == ['Layers', 'Audio', 'Controls'] and not a['visible']['mechanical'] and not a['working']['mechanical']
              and b['visible']['mechanical'] and b['working']['mechanical'] and not c['visible']['architectural'] and c['visible']['elevators'] and c['working']['elevators'] and not f['visible']['structural'] and f['visible']['concrete'] and not g['visible']['elevators'] and not g['working']['elevators'] and c['visible']['concrete'] and not k['visible']['concrete'],
              f'tabs {tabs}')
        await pg.click('#menu .tg[data-layer=architectural]')   # shown again for the walk below
        await pg.click('#menu .tg[data-equipment]'); check('menu: switched off again, nothing of it is left to load', await pg.locator('#menu .tg[data-system]').count() == 0 and not await P.js('() => __WTC.menu().working === undefined'))
        await pg.click('#menu .tabs button[data-tab=audio]'); print('      ', await P.shot('menu_audio'))
        await pg.click('#menu .tabs button[data-tab=controls]'); print('      ', await P.shot('menu_controls'))
        rows = await pg.eval_on_selector_all('#menu .row .lab', 'b => b.map(x => x.textContent)')
        check('menu: Controls holds the display (frame rate, display, field of view, bobbing, overlay) and the movement',
              all(r in rows for r in ['Frame rate limit', 'Display', 'Field of view', 'View bobbing', 'Info overlay', 'Walking speed', 'Mouse sensitivity', 'Invert look']), str(rows))
        await pg.click('#menu [data-a=back]')
        await pg.click('#menu nav button[data-m=explore]')
        await P.wait_ready(120)
        d = await P.js('() => __WTC.menu()')
        loaded1 = await P.js('() => __WTC.scene')
        hud = await pg.eval_on_selector('#hud', 'e => getComputedStyle(e).display')
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3)
        e = await P.js('() => __WTC.menu()')
        check('menu: Explore starts the walk (menu away, info overlay shown); Esc brings up the pause menu',
              d['state'] == 'play' and d['mode'] == 'off' and hud != 'none' and e['state'] == 'pause' and e['mode'] == 'pause', f'{d["state"]}/{hud} -> {e["state"]}')
        check('menu: no level is loaded until Explore; Explore loads one floor', loaded0 == '' and loaded1 == 'site' and await P.js('() => __WTC.floor') == 'B6', f'{loaded0!r} -> {loaded1!r}')
        # v2.1.16: a layer switched during the walk changes the view in place (no reload)
        s0 = (await P.js('() => __WTC.stats()'))['shown']
        await pg.click('#menu nav button[data-m=options]'); await pg.click('#menu .tabs button[data-tab=layers]'); await pg.click('#menu .tg[data-layer=architectural]')
        s1 = (await P.js('() => __WTC.stats()'))['shown']; loading = await P.js('() => __WTC.loading')
        await pg.click('#menu .tg[data-layer=architectural]'); s2 = (await P.js('() => __WTC.stats()'))['shown']
        await pg.click('#menu [data-a=back]')
        check('menu: a layer hidden from the pause menu leaves the view in place, and comes back', s1 < s0 and s2 == s0 and not loading, f'meshes shown {s0} -> {s1} -> {s2}')
        # v2.0.40: Esc on the pause menu goes back into the walk (the user)
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3)
        r = await P.js('() => __WTC.menu()')
        check('menu: Esc on the pause menu goes back into the walk', r['state'] == 'play' and r['mode'] == 'off', f'{r["state"]}/{r["mode"]}')
        await P.js('() => __WTC.view([-85, -54.6, 88], -0.76, -0.05)')
        await asyncio.sleep(3); print('      ', await P.shot('walk_b6'))
        # v2.8.8 (the user: the view froze when they stood still and stayed frozen while they walked, until a click): still, then W with no click
        await pg.bring_to_front(); d0 = await P.js('() => __WTC.drawn'); await asyncio.sleep(2)
        d1 = await P.js('() => __WTC.drawn'); await pg.keyboard.down('w'); await asyncio.sleep(2); d2 = await P.js('() => __WTC.drawn'); await pg.keyboard.up('w')
        await asyncio.sleep(1); d3 = await P.js('() => __WTC.drawn'); await asyncio.sleep(2); d4 = await P.js('() => __WTC.drawn')
        still, moving, after = (d1 - d0) / 2, (d2 - d1) / 2, (d4 - d3) / 2
        check('walk: the view stays live standing still, and follows a step with no click', still >= 1 and moving >= 20 and after >= 1,   # (v2.19.10: machines in view keep it drawing while one stands; under 20 a second walking something costs too much: it was 9 once)
              f'frames a second: still {still:.1f}, walking {moving:.1f}, still again {after:.1f}')
        # v2.22.10: another floor from the pause menu: it loads and the walk begins there
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3); await pg.click('#menu nav button:has-text("Floors")'); print('      ', await P.shot('menu_floors')); lit = await pg.eval_on_selector_all('#menu .seg button', 'b => b.map(x => [x.dataset.floor, x.className])')
        await pg.click('#menu .seg button[data-floor=B4]'); await asyncio.sleep(0.3); await P.wait_ready(120); z = await P.js('() => [__WTC.floor, __WTC.menu().state]')
        check('menu: Floors lists them, the one loaded marked; another is loaded and walked', ['B6', 'on'] in lit and len(lit) == 8 and z == ['B4', 'play'], f'{lit} {z}')
        errs = [l for l in P.logs if ('error' in l.lower() or 'pageerror' in l) and 'favicon' not in l.lower()]
        check('walk: frames drawn without errors; no page errors', not errs, '; '.join(errs)[:300])

if __name__ == '__main__':
    def check(n, ok, info=''): print(('ok    ' if ok else 'FAIL  ') + n + (f'   ({info})' if info else ''))
    asyncio.run(menu_checks(check))
