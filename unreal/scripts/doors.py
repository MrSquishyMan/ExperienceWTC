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
WAYS = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['ways']
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
def shot(n): con('HighResShot 1'); shots.append(n)
def stand(p, at):
    d = [at[i] - p[i] for i in range(3)]
    pawn.set_eye_at(unreal.Vector(*p), unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), yaw=math.degrees(math.atan2(d[1], d[0]))))
    pawn.set_god(False)   # on its feet
AWAY = ([-60 * FT, 60 * FT, (247.4 - 302) * FT], [0, 40 * FT, (247 - 302) * FT])

# v2.15.19: a leaf that slides (F.E. 50's hoistway doors): its place goes, its turn does not
def slides(d): m = d['movers'][0]; return not d.get('valve') and abs(m['yaw'][-1] - m['yaw'][0]) < 0.01

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.drive(0.0, 0.0, False, False, False); yield 6.0
    D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    check('every door is in the game', sorted(D) == list(range(len(info))), f'{len(D)} of {len(info)}')
    for i, d in enumerate(info):
        if slides(d) or d.get('valve'): continue
        a, m = D[i], d['movers'][0]; name = f"door {i:02d}, {d['label']}"; y0, y1 = (math.radians(y) for y in (m['yaw'][0], m['yaw'][-1]))
        along, out, piv = (-math.sin(y0), math.cos(y0)), (-math.sin(y1), math.cos(y1)), m['at'][0]   # the leaf from its hinge, shut and open
        mid = [piv[0] + along[0] * d['reach'] / 2, piv[1] + along[1] * d['reach'] / 2, piv[2] + 2.6 * FT]; eye = [mid[0] - out[0] * 2.9 * FT, mid[1] - out[1] * 2.9 * FT, piv[2] + 5.3 * FT]
        lead = m['meshes'][0]; piece = next(p for p in a.get_editor_property('movers')[0].get_editor_property('pieces') if p.static_mesh_component.static_mesh.get_name() == lead); home = piece.get_actor_transform()
        stand(eye, mid); air = i == 14   # (the slab outside the tower at El 253 is not built: there the body flies, and has no hint)
        if air: pawn.set_god(True)
        yield 0.6
        pic = i in (0, 2, 10, 12, 16); hint = pawn.get_hint(); seen = pc.get_looked_at()
        if pic: shot(f'{i:02d}_shut'); yield 0.4
        t0 = unreal.GameplayStatics.get_time_seconds(world); used = pawn.use(); bar = [k for k in d['movers'] if k.get('press')]; went = []
        # v2.15.17: the crossbar goes in before the leaf moves
        for _ in range(8): went.append((a.get_press(), a.get_open())); yield 0.05
        yield 0.15; half = a.get_open(); held = a.get_press(); took = unreal.GameplayStatics.get_time_seconds(world) - t0; due = min(1.0, 0.9 * (took - (0.16 if bar else 0)))   # (the game's own clock: a stall of the picture is no fault of the door)
        if pic: shot(f'{i:02d}_half')
        yield 0.9 if not bar else 1.3; full = a.get_open(); mate = D[d['mate']].get_open() if d['mate'] >= 0 else 1.0
        turned = abs((piece.get_actor_rotation().yaw - home.rotation.rotator().yaw + 180) % 360 - 180)
        check(f'{name}: E opens it', used and (air or hint.endswith('open the door')) and abs(half - due) < 0.06 and full > 0.999 and mate > 0.999 and abs(turned - 90) < 0.1, f'hint {hint!r}, {half:.2f} open after {took:.2f} s ({due:.2f} due), {full:.2f}, turned {turned:.1f}, mate {mate:.2f}, looks at {seen}')
        if pic: shot(f'{i:02d}_open'); yield 0.4
        if bar: check(f'{name}: its crossbar is pushed in first, held in while the door swings, let go when it stands open', max(b for b, _ in went) > 0.99 and all(b > 0.99 for b, o in went if 0 < o < 1) and half < 1 and held > 0.99 and a.get_press() < 0.001, f'{held:.2f}/{half:.2f} '.join(f'{b:.2f}/{o:.2f}' for b, o in went))
        if i in (0, 9, 10): yield 4.0; check(f'{name}: it waits while the body stands there', a.get_open() > 0.999, f'{a.get_open():.2f}')
        if d['closer']:
            stand(*AWAY); yield 2.0 if i not in (0, 9, 10) else 0.4
            if i not in (0, 9, 10): yield 0.2
            yield 2.6; o = a.get_open(); p = piece.get_actor_location(); off = max(abs(p.x - home.translation.x), abs(p.y - home.translation.y), abs(p.z - home.translation.z))
            check(f'{name}: its closer shuts it', o < 0.001 and off < 0.01, f'{o:.2f}, {off:.3f} cm from its place')
        else:
            stand(eye, [mid[0], mid[1], mid[2]]); yield 0.5; a.toggle(); yield 1.5; check(f'{name}: no closer: shut by hand', a.get_open() < 0.001, f'{a.get_open():.2f}')

    # v2.15.23: the locks: E on the key cylinder locks; then the door is shut to its side, and still lets out from the other; E on the cylinder again unlocks it
    for i, d in enumerate(info):
        if not d.get('lock'): continue
        a = D[i]; k, o, piv = d['lock']['at'], d['lock']['out'], d['movers'][0]['at'][0]; z = piv[2] + 5.3 * FT if d['reach'] > 2 * FT else k[2]; name = f"door {i:02d}, {d['label']}"
        at = lambda s: [k[0] + o[0] * s * 2.6 * FT, k[1] + o[1] * s * 2.6 * FT, z]; low = [k[0], k[1], k[2] - 1.2 * FT]
        look = lambda p, q: (stand(p, q), pawn.set_god(True)); aim = lambda p: pawn.set_eye_at(unreal.Vector(*p), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*p), unreal.Vector(*k)))
        aim(at(1)); yield 0.3; used = pawn.use(); keyed = a.is_keyed(); aim(at(1)); look(at(1), low); yield 0.3; no = pawn.use(); shut = a.get_open(); there = a.locked_for(unreal.Vector(*at(1))); back = a.locked_for(unreal.Vector(*at(-1)))
        look(at(-1), low); yield 0.3; out = pawn.use(); yield 0.4; opened = a.get_open()
        check(f'{name}: locked at its cylinder it is shut to that side, and lets out from the other', used and keyed and not no and shut == 0 and there and not back and out and opened > 0.1, f'on the cylinder {used}, keyed {keyed}; from its side {no}, {shut:.2f}; from the other {out}, {opened:.2f}')
        stand(*AWAY); yield 1.2
        if a.is_opening(): a.toggle()
        yield 1.4; aim(at(1)); yield 0.3; pawn.use(); check(f'{name}: and unlocked again', not a.is_keyed() and a.get_open() == 0, f'keyed {a.is_keyed()}, {a.get_open():.2f}')
    # the standpipes' valves: the wheel turns, and turns back
    for i, d in enumerate(info):
        if not d.get('valve'): continue
        a, p, x = D[i], d['movers'][0]['at'][0], d['valve']['axis']; w = a.get_editor_property('movers')[0].get_editor_property('pieces')[0]; q = [p[0] + x[0] * 2.5 * FT, p[1] + x[1] * 2.5 * FT, p[2]]; r0 = w.get_actor_rotation()
        pawn.set_eye_at(unreal.Vector(*q), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*q), unreal.Vector(*p))); yield 0.3
        if pawn.use() is False: pawn.set_eye_at(unreal.Vector(q[0], q[1], q[2] + 10), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(q[0], q[1], q[2] + 10), unreal.Vector(p[0], p[1], p[2] + 4.5))); yield 0.3; pawn.use()
        yield 1.0; mid = a.get_open(); turned = w.get_actor_rotation() != r0; yield 3.6; full = a.get_open(); pawn.use(); yield 4.6
        check(f"{d['label']}: its wheel turns open and shut", 0.15 < mid < 0.4 and turned and full > 0.999 and a.get_open() < 0.001, f'{mid:.2f}, {full:.2f}, {a.get_open():.2f}')
    # v2.15.19: the hoistway doors: from the corridor, and from the pit's ladder: its way out
    S = [i for i, d in enumerate(info) if slides(d)]
    if S:
        i = S[0]; a, d, piv = D[i], info[i], info[i]['movers'][0]['at'][0]; b = D[d['mate']]; lead = a.get_editor_property('movers')[0].get_editor_property('pieces')[0]; home = lead.get_actor_location(); l = WAYS['ladders'][2]
        gone = lambda: math.hypot(lead.get_actor_location().x - home.x, lead.get_actor_location().y - home.y); m = d['movers'][0]; far = math.hypot(m['at'][-1][0] - m['at'][0][0], m['at'][-1][1] - m['at'][0][1])
        look = [piv[0] - 25, piv[1], piv[2] + 4 * FT]; stand([piv[0] - 25, piv[1] + 3.4 * FT, piv[2] + 5.3 * FT], look); yield 0.6; shot('lift_shut'); h = pawn.get_hint(); used = pawn.use(); yield 0.5; shot('lift_half'); yield 0.9
        check(f"door {i:02d}, {d['label']}: E slides both leaves aside", used and h.endswith('open the door') and a.get_open() > 0.999 and b.get_open() > 0.999 and abs(gone() - far) < 0.1, f'hint {h!r}, {gone():.1f} cm of {far:.1f}'); shot('lift_open'); yield 0.4
        stand(*AWAY); yield 5.0; check(f"door {i:02d}: its closer shuts it", a.get_open() < 0.001 and gone() < 0.01, f'{a.get_open():.2f}, {gone():.3f} cm')
        # on the pit's ladder, at its top: shut, there is no way off; E opens the doors from there, W then steps out on to the corridor's floor
        stand([l['foot'][0], l['foot'][1], l['bottom'] + 5.4 * FT], [l['hang'][0] + l['wall'][0] * 35, l['hang'][1] + l['wall'][1] * 35, l['bottom'] + 4.5 * FT]); yield 0.5; took = pawn.use(); yield 0.4; pawn.drive(1.0, 0.0, False, False, False); yield (l['top'] - l['bottom']) / 158.5 + 1.0
        z = pawn.get_actor_location().z; held = pawn.get_hold(); check("F.E. 50's ladder: with the doors shut the body stops at its top", took and held == 'ladder 2', f'hold {held!r}')
        pawn.drive(0.0, 0.0, False, False, False); e = pawn.get_actor_location(); yaw = math.degrees(math.atan2(piv[1] - e.y, piv[0] - 25 - e.x)); pawn.set_look(unreal.Rotator(roll=0.0, pitch=-5.0, yaw=yaw)); yield 0.4; shot('lift_from_ladder'); h = pawn.get_hint(); used = pawn.use(); yield 1.4
        check('E from the ladder opens the doors', used and h.endswith('open the door') and a.get_open() > 0.999 and pawn.get_hold() == 'ladder 2', f'hint {h!r}, {a.get_open():.2f}, hold {pawn.get_hold()!r}'); shot('lift_way_out'); yield 0.4
        pawn.drive(1.0, 0.0, False, False, False); yield 0.35; pawn.drive(0.0, 0.0, False, False, False); yield 0.7; e = pawn.get_actor_location(); off = math.hypot(e.x - l['head'][0], e.y - l['head'][1])
        check('and W steps off on to the floor outside them', pawn.get_hold() == '' and off < 40 and abs(e.z - z) < 25, f'{off:.0f} cm from the step-off point, {e.z - z:+.0f} cm, hold {pawn.get_hold()!r}')
        stand(*AWAY); yield 5.0
    # from the other side it opens by its knob: the bar stays out
    for i in (10, 13):
        d, a = info[i], D[i]; m = d['movers'][0]; y0, y1 = (math.radians(y) for y in (m['yaw'][0], m['yaw'][-1])); piv = m['at'][0]
        mid = [piv[0] - math.sin(y0) * d['reach'] / 2, piv[1] + math.cos(y0) * d['reach'] / 2, piv[2] + 2.6 * FT]; stand([mid[0] - math.sin(y1) * 2.9 * FT, mid[1] + math.cos(y1) * 2.9 * FT, piv[2] + 5.3 * FT], mid); pawn.set_god(True); yield 0.4
        a.toggle(); g = []
        for _ in range(8): g.append(a.get_press()); yield 0.08
        check(f'door {i:02d}, from its other side: the bar stays out', max(g) == 0 and a.get_open() > 0.3, f'{max(g):.2f}, {a.get_open():.2f}'); stand(*AWAY); yield 0.3
    # v2.15.17: the ladders: offered from their feet and heads, and not through a wall
    pc.set_option('view', 1)
    for i, l in enumerate(WAYS['ladders']):
        for end, z in (('foot', l['bottom']), ('head', l['top'])):
            q = l[end]; to = [l['hang'][0] + l['wall'][0] * 35, l['hang'][1] + l['wall'][1] * 35]
            if end == 'head' and l['head'] == l['hang']: continue
            stand([q[0], q[1], z + 5.4 * FT], [to[0], to[1], z + 4.5 * FT]); yield 0.35; h = pawn.get_hint(); want = '' if (i, end) == (2, 'head') else 'E   climb the ladder'
            check(f"ladder {i} ({l['name']}), its {end}: {'not offered through the wall' if not want else 'offered'}", h == want, repr(h))
    # round the outside of Freight Elevator 50's shaft, at arm's length from its walls
    l = WAYS['ladders'][2]; seen = []
    for dx, dy in ((2.6, 0), (3.2, 1.2), (3.2, -1.5), (0.6, 3.2), (-1.0, 3.4)):
        e = [l['hang'][0] + dx * FT, l['hang'][1] + dy * FT, l['top'] + 5.4 * FT]; stand(e, [l['hang'][0], l['hang'][1], e[2] - 20]); yield 0.35; seen.append(pawn.get_hint())
    check("Freight Elevator 50's ladder is not offered from round its shaft", all('ladder' not in h for h in seen), repr(seen))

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
