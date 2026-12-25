"""v2.17.0: the plant tried in the game window (python unreal/run.py plant): valves standing open to begin with, every seventh and the first of each system: the body looks at the
wheel, the hint names what it is and how it stands, E shuts it, Saved/Plant/log.csv and state.json say so, E opens it again; every fan's wheel turns, is off while the
mechanical system is off in the Options, and comes back; the dust at the grilles near the body is drawn, far off not.  unreal/import/plant_log.txt, shots/plant.
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); FT = 30.48
SHOTS = os.path.join(IMPORT, 'shots', 'plant'); os.makedirs(SHOTS, exist_ok=True)
LOG = open(os.path.join(IMPORT, 'plant_log.txt'), 'w', encoding='utf-8'); T0 = time.time(); R, shots = [], []
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(what, ok, detail=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', what, detail)
S = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); info = S['doors']
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
def shot(n): con('HighResShot 1'); shots.append(n)
V3, look = (lambda p: unreal.Vector(*p)), unreal.MathLibrary.find_look_at_rotation
SAVED = os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir()), 'Plant')
state = lambda i: json.load(open(os.path.join(SAVED, 'state.json'), encoding='utf-8'))[i]['open']
def lines():
    try: return open(os.path.join(SAVED, 'log.csv'), encoding='utf-8').read().splitlines()
    except FileNotFoundError: return []

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.set_god(True); yield 6.0
    P = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCPlant); D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    items = [(i, d) for i, d in enumerate(info) if d.get('plant')]; ids = [d['plant']['id'] for _, d in items]
    check('every valve has a name of its own', len(set(ids)) == len(ids), f'{len(ids)}')
    st = dict(q.rsplit('=', 1) for q in P.get_states()); wrong = [d['plant']['id'] for _, d in items if st.get(d['plant']['id']) != ('open' if d['plant']['normal'] else 'shut')]
    check('all stand as they should to begin with', not wrong and len(st) == len(ids), f'{len(st)}; {wrong[:6]}')
    seen, pick = set(), []
    for k, (i, d) in enumerate(items):
        if k % 7 == 0 or d['plant']['system'] not in seen: pick.append((i, d))
        seen.add(d['plant']['system'])
    unreached = []
    for n, (i, d) in enumerate(pick):
        a, p, x, pid = D[i], d['movers'][0]['at'][0], d['valve']['axis'], d['plant']['id']; w = a.get_editor_property('movers')[0].get_editor_property('pieces')[0]; first = d['plant']['normal']
        # (the eye on the wheel's axis, else a little beside it: something else may hang before it)
        hint = ''; s = [[1, 0, 0], [0, 1, 0]] if abs(x[2]) > 0.7 else [[-x[1], x[0], 0], [0, 0, 1]]
        for far, u, v in ((2.4, 0, 0), (1.6, 0, 0), (2.0, 0.6, 0), (2.0, -0.6, 0), (2.0, 0, 0.6), (2.0, 0, -0.6), (1.2, 0.5, 0.5), (1.2, -0.5, -0.5)):
            q = [p[c] + (x[c] * far + s[0][c] * u + s[1][c] * v) * FT for c in range(3)]; pawn.set_god(True); pawn.set_eye_at(V3(q), look(V3(q), V3(p))); yield 0.25; pawn.set_god(False); yield 0.06; hint = pawn.get_hint(); pawn.set_god(True); pawn.set_eye_at(V3(q), look(V3(q), V3(p)))   # (flying it offers no hint)
            if d['label'] in hint: break
        if d['label'] not in hint: unreached.append(pid); log('     ', pid, 'not looked at:', repr(hint)); continue
        if n < 6: shot(f'valve_{n}'); yield 0.4
        r0, l0 = w.get_actor_rotation(), len(lines()); pawn.use(); yield 1.0; mid = a.get_open(); turned = w.get_actor_rotation() != r0; yield 3.8; o1, s1, l1 = a.get_open(), state(pid), lines(); pawn.use(); yield 4.8; o2, s2, l2 = a.get_open(), state(pid), lines()
        e = 1.0 if first else 0.0
        check(f'{pid}: E turns it, it is written down, E turns it back', turned and 0.05 < mid < 0.95 and abs(o1 - (1 - e)) < 1e-3 and abs(o2 - e) < 1e-3 and s1 == (not first) and s2 == first and len(l1) == l0 + 1 and len(l2) == l0 + 2 and pid in l1[-1], f'{hint!r} {e:.0f} > {mid:.2f} > {o1:.2f} > {o2:.2f}, state {s1}/{s2}, log {l0} > {len(l1)} > {len(l2)}: {l2[-1] if l2 else ""}')
    check('the wheels can be looked at from beside them', len(unreached) <= len(pick) // 5, f'{len(pick) - len(unreached)} of {len(pick)}; not: {unreached}')

    rot = P.get_editor_property('rotors'); units = sorted({str(r.get_editor_property('unit')) for r in rot}); still = []
    for k, r in enumerate(rot):
        q = r.get_editor_property('at'); x = r.get_editor_property('axis'); g = r.get_editor_property('pieces'); u = str(r.get_editor_property('unit'))
        pawn.set_eye_at(unreal.Vector(q.x + 60, q.y + 60, q.z + 20), unreal.Rotator()); yield 0.12
        a0 = g[0].get_actor_quat() if hasattr(g[0], 'get_actor_quat') else g[0].get_actor_rotation().quaternion(); at0 = g[0].get_actor_location(); yield 0.07; a1 = g[0].get_actor_rotation().quaternion()
        d = abs(a0.x * a1.x + a0.y * a1.y + a0.z * a1.z + a0.w * a1.w); moved = (g[0].get_actor_location() - at0).length()
        if d > 0.99999 or moved > 0.01 or not P.runs(u) or P.get_speed(u) < 0.99: still.append(f'{u} {d:.4f} {moved:.2f} {P.get_speed(u):.2f}')
    check('every machine turns about its own shaft', not still and len(rot) == len(S['rotors']), f'{len(rot)} turning parts of {len(units)} machines; {still[:5]}')
    u = units[0]; pc.set_option('work.mechanical', 0); yield 6.0; v = P.get_speed(u); runs = P.runs(u); yield 14.0; v1 = P.get_speed(u); pc.set_option('work.mechanical', 1); yield 9.0
    check('the mechanical system off: they run down, and on: they come back', not runs and 0.4 < v < 0.9 and v1 < 0.001 and P.get_speed(u) > 0.99, f'{v:.2f}, {v1:.2f}, {P.get_speed(u):.2f}')
    pc.set_option('view', 0)
    vents = P.get_editor_property('vents'); air = P.get_components_by_class(unreal.InstancedStaticMeshComponent); check('dust at every grille', len(air) == len(vents) == len(S['vents']), f'{len(air)} of {len(vents)}')
    for n, k in enumerate(range(0, len(vents), max(1, len(vents) // 6))):
        v = vents[k]; q, o = v.get_editor_property('at'), v.get_editor_property('out'); e = q + o * (5 * FT) + unreal.Vector(0, 0, -FT); pawn.set_eye_at(e, look(e, q)); yield 0.8
        near = [c for c in air if c.is_visible()]; check(f'dust at grille {k} of {v.get_editor_property("unit")}', air[k].is_visible(), f'{len(near)} drawn'); shot(f'air_{n}'); yield 0.5
    e = unreal.Vector(0, 0, 40 * FT); pawn.set_eye_at(e, unreal.Rotator()); yield 0.8; check('none drawn far off', not [c for c in air if c.is_visible()], '')
    pc.set_option('view', 1)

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
