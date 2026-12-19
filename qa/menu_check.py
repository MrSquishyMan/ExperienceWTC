"""The menus (v2.0.22), on the WebGL2 page so the canvas and the DOM draw together: main menu, options tabs, the layer rules,
Explore into the walk, the pause menu.  Called by qa/run.py (menu_checks); python3 qa/menu_check.py runs it alone."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import open_build

async def menu_checks(check):
    async with open_build('?scene=lab&gl&texel=1&menu', size=(1280, 720)) as P:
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
        check('menu: the main menu is up at start, its title over Explore / Experience / Options / Exit',
              m['state'] == 'menu' and m['mode'] == 'main' and names == ['Explore', 'Experience', 'Options', 'Exit'] and 'World Trade Center' in title, f'{m} {names}')
        await asyncio.sleep(1.5); print('      ', await P.shot('menu_main'))
        await pg.click('#menu nav button[data-m=options]')
        tabs = await pg.eval_on_selector_all('#menu .tabs button', 'b => b.map(x => x.textContent)')
        await pg.click('#menu .tabs button[data-tab=gameplay]')
        print('      ', await P.shot('menu_gameplay'))
        # working needs visible: switching mechanical's function on after hiding it shows it again; hiding a layer stops its system
        await pg.click('#menu .tg[data-layer=mechanical]')
        a = await P.js('() => __WTC.menu()')
        await pg.click('#menu .tg[data-system=mechanical]')
        b = await P.js('() => __WTC.menu()')
        await pg.click('#menu .tg[data-layer=architectural]')
        c = await P.js('() => __WTC.menu()')
        locked = await pg.eval_on_selector('#menu .tg[data-layer=structural]', 'b => b.disabled')
        check('menu: options tabs; a layer hidden stops its system, a system switched on shows its layer, structural always on',
              tabs == ['Graphics', 'Audio', 'Gameplay', 'Controls'] and not a['visible']['mechanical'] and not a['working']['mechanical']
              and b['visible']['mechanical'] and b['working']['mechanical'] and not c['visible']['architectural'] and not c['working']['elevators'] and locked,
              f'tabs {tabs}')
        for t in ('graphics', 'audio', 'controls'):
            await pg.click(f'#menu .tabs button[data-tab={t}]')
        print('      ', await P.shot('menu_controls'))
        await pg.click('#menu .tabs button[data-tab=graphics]'); print('      ', await P.shot('menu_graphics'))
        await pg.click('#menu [data-a=back]')
        await pg.click('#menu nav button[data-m=explore]')
        await P.wait_ready()
        d = await P.js('() => __WTC.menu()')
        loaded1 = await P.js('() => __WTC.scene')
        hud = await pg.eval_on_selector('#hud', 'e => getComputedStyle(e).display')
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3)
        e = await P.js('() => __WTC.menu()')
        check('menu: Explore starts the walk (menu away, info overlay shown); Esc brings up the pause menu',
              d['state'] == 'play' and d['mode'] == 'off' and hud != 'none' and e['state'] == 'pause' and e['mode'] == 'pause', f'{d["state"]}/{hud} -> {e["state"]}')
        # v2.0.40: Esc on the pause menu goes back into the walk (the user)
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3)
        r = await P.js('() => __WTC.menu()')
        check('menu: Esc on the pause menu goes back into the walk', r['state'] == 'play' and r['mode'] == 'off', f'{r["state"]}/{r["mode"]}')
        await asyncio.sleep(3)
        errs = [l for l in P.logs if 'error' in l.lower() and 'favicon' not in l.lower()]
        check('walk: frames drawn through the temporal AA without errors', not errs, '; '.join(errs)[:300])
        check('menu: no level is loaded until Explore; Explore loads it', loaded0 == '' and loaded1 == 'lab', f'{loaded0!r} -> {loaded1!r}')
        # v2.6.2: the dev view: chosen on the main menu only, loaded by Explore, locked on the pause menu, left alone by Defaults
        dv = '#menu [data-dev] button'
        async def seg(): return await pg.eval_on_selector_all(dv, 'b => b.map(x => [x.className === "on", x.disabled])')
        async def open_gameplay():
            await pg.click('#menu nav button[data-m=options]'); await pg.click('#menu .tabs button[data-tab=gameplay]')
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3); await open_gameplay(); lockedLive = await seg()
        await pg.click('#menu [data-a=back]'); await pg.click('#menu nav button[data-m=main-menu]'); await open_gameplay()
        free = await seg(); await pg.click(dv + ':nth-child(2)'); print('      ', await P.shot('menu_dev_toggle'))
        label = await pg.text_content('#menu nav button[data-m=explore]')
        await pg.click('#menu [data-a=back]'); await pg.click('#menu nav button[data-m=explore]'); await asyncio.sleep(1); await P.wait_ready()
        dev1 = await P.js('() => [__WTC.dev, __WTC.menu().state]'); await asyncio.sleep(2); print('      ', await P.shot('dev_lab'))
        await pg.keyboard.press('Escape'); await asyncio.sleep(0.3); await open_gameplay(); lockedDev = await seg()
        await pg.click('#menu .tg[data-layer=mechanical]'); lay = (await P.js('() => __WTC.menu()'))['visible']['mechanical']; await pg.click('#menu .tg[data-layer=mechanical]')
        lay2 = (await P.js('() => __WTC.menu()'))['visible']['mechanical']
        await pg.click('#menu [data-a=reset]'); await pg.click('#menu .tabs button[data-tab=gameplay]'); afterDefaults = await seg()
        await pg.click('#menu [data-a=back]'); await pg.click('#menu nav button[data-m=main-menu]'); await open_gameplay(); await pg.click(dv + ':nth-child(1)')
        await pg.click('#menu [data-a=back]'); await pg.click('#menu nav button[data-m=explore]'); await asyncio.sleep(1); await P.wait_ready()
        dev2 = await P.js('() => [__WTC.dev, __WTC.menu().state, __WTC.stats().backend]'); await asyncio.sleep(2); print('      ', await P.shot('dev_back_to_live'))
        check('dev view: chosen on the main menu, opened by Explore, locked while paused (Defaults too), its layers still switch; back to live from the main menu',
              all(d for _, d in lockedLive) and not any(d for _, d in free) and 'dev view' in label and dev1 == [True, 'play'] and lockedDev == [[False, True], [True, True]]
              and lay != lay2 and afterDefaults == lockedDev and dev2[0] is False and dev2[1] == 'play' and 'CPU' in dev2[2], f'{lockedLive} {free} {label!r} {dev1} {lockedDev} {lay}/{lay2} {afterDefaults} {dev2}')
        errs = [l for l in P.logs if 'pageerror' in l]
        check('menu: no page errors', not errs, '; '.join(errs)[:300])

if __name__ == '__main__':
    def check(n, ok, info=''): print(('ok    ' if ok else 'FAIL  ') + n + (f'   ({info})' if info else ''))
    asyncio.run(menu_checks(check))
