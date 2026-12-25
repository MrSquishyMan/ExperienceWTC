"""v2.15.15: every door of the site tried in the game window (python unreal/run.py doors): the body before it, on the side it opens away from, looks at the leaf: the
hint, E, a quarter turn in 1.1 s (a pair's other leaf with it); it waits, open, while the body is where the leaf comes by; the body gone, it shuts by its closer after
3 s and comes back to its place; one without a closer stays open until E closes it.  Pictures of the first few, shut, half way and open.  unreal/import/doors_log.txt, shots/doors.
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); FT = 30.48
SHOTS = os.path.join(IMPORT, 'shots', 'doors'); os.makedirs(SHOTS, exist_ok=True)
LOG = open(os.path.join(IMPORT, 'doors_log.txt'), 'w', encoding='utf-8'); T0 = time.time(); R, shots = [], []
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(what, ok, detail=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', what, detail)
info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors']
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
def shot(n): con('HighResShot 1'); shots.append(n)
def stand(p, at):
    d = [at[i] - p[i] for i in range(3)]
    pawn.set_eye_at(unreal.Vector(*p), unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), yaw=math.degrees(math.atan2(d[1], d[0]))))
    pawn.set_god(False)   # on its feet
AWAY = ([-60 * FT, 60 * FT, (247.4 - 302) * FT], [0, 40 * FT, (247 - 302) * FT])

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.drive(0.0, 0.0, False, False, False); yield 6.0
    D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    check('every door is in the game', sorted(D) == list(range(len(info))), f'{len(D)} of {len(info)}')
    for i, d in enumerate(info):
        a, m = D[i], d['movers'][0]; name = f"door {i:02d}, {d['label']}"; y0, y1 = (math.radians(y) for y in (m['yaw'][0], m['yaw'][-1]))
        along, out, piv = (-math.sin(y0), math.cos(y0)), (-math.sin(y1), math.cos(y1)), m['at'][0]   # the leaf from its hinge, shut and open
        mid = [piv[0] + along[0] * d['reach'] / 2, piv[1] + along[1] * d['reach'] / 2, piv[2] + 2.6 * FT]; eye = [mid[0] - out[0] * 2.9 * FT, mid[1] - out[1] * 2.9 * FT, piv[2] + 5.3 * FT]
        lead = m['meshes'][0]; piece = next(p for p in a.get_editor_property('movers')[0].get_editor_property('pieces') if p.static_mesh_component.static_mesh.get_name() == lead); home = piece.get_actor_transform()
        stand(eye, mid); air = i == 14   # (the slab outside the tower at El 253 is not built: there the body flies, and has no hint)
        if air: pawn.set_god(True)
        yield 0.6
        pic = i in (0, 2, 10, 12, 16); hint = pawn.get_hint(); seen = pc.get_looked_at()
        if pic: shot(f'{i:02d}_shut'); yield 0.4
        used = pawn.use(); yield 0.55
        half = a.get_open()
        if pic: shot(f'{i:02d}_half')
        yield 0.9; full = a.get_open(); mate = D[d['mate']].get_open() if d['mate'] >= 0 else 1.0
        turned = abs((piece.get_actor_rotation().yaw - home.rotation.rotator().yaw + 180) % 360 - 180)
        check(f'{name}: E opens it', used and (air or hint.endswith('open the door')) and 0.3 < half < 0.95 and full > 0.999 and mate > 0.999 and abs(turned - 90) < 0.1, f'hint {hint!r}, {half:.2f} half way, {full:.2f}, turned {turned:.1f}, mate {mate:.2f}, looks at {seen}')
        if pic: shot(f'{i:02d}_open'); yield 0.4
        if i in (0, 9, 10): yield 4.0; check(f'{name}: it waits while the body stands there', a.get_open() > 0.999, f'{a.get_open():.2f}')
        if d['closer']:
            stand(*AWAY); yield 2.0 if i not in (0, 9, 10) else 0.4
            if i not in (0, 9, 10): yield 0.2
            yield 2.6; o = a.get_open(); p = piece.get_actor_location(); off = max(abs(p.x - home.translation.x), abs(p.y - home.translation.y), abs(p.z - home.translation.z))
            check(f'{name}: its closer shuts it', o < 0.001 and off < 0.01, f'{o:.2f}, {off:.3f} cm from its place')
        else:
            stand(eye, [mid[0], mid[1], mid[2]]); yield 0.5; a.toggle(); yield 1.5; check(f'{name}: no closer: shut by hand', a.get_open() < 0.001, f'{a.get_open():.2f}')

G = steps(); W = {'until': time.time()}
def tick(dt):
    if time.time() < W['until']: return
    try: W['until'] = time.time() + next(G)
    except StopIteration: unreal.unregister_slate_post_tick_callback(H); end()
    except Exception as e: log('FAIL', repr(e)); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end():
    d = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir()); time.sleep(1)
    got = sorted((f for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, n in zip(got, shots): shutil.move(f, os.path.join(SHOTS, n + '.png'))
    log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60')
H = unreal.register_slate_post_tick_callback(tick)
