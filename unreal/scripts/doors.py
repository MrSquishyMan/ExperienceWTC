"""v2.15.15: every door of the site tried in the game window (python unreal/run.py doors): the body before it, on the side it opens away from, looks at the leaf: the
hint, E, a quarter turn in 1.1 s (a pair's other leaf with it); it waits, open, while the body is where the leaf comes by; the body gone, it shuts by its closer after
3 s and comes back to its place; one without a closer stays open until E closes it.  Pictures of the first few, shut, half way and open.  unreal/import/doors_log.txt, shots/doors.
"""
import glob, json, math, os, re, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); FT = 30.48
SHOTS = os.path.join(IMPORT, 'shots', 'doors'); os.makedirs(SHOTS, exist_ok=True)
LOG = open(os.path.join(IMPORT, 'doors_log.txt'), 'w', encoding='utf-8'); T0 = time.time(); R, shots = [], []
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(what, ok, detail=''):
    R.append(bool(ok)); log('ok  ' if ok else 'FAIL', what, detail)
    if not ok: BAD.update(CUR)
info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors']
WAYS = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['ways']
ONLY = os.environ.get('WTC_ONLY', '')
# v2.22.12 (the user: "why do you test EVERY door so many times?"): what has passed is remembered: door_memory.py
import sys; sys.path.insert(0, HERE); import door_memory
PASSED = os.path.join(IMPORT, 'doors_passed.json'); CUR, BAD, TRIED = set(), set(), set()
DUE, SOME = door_memory.due(info, PASSED, re.search(r'ProjectVersion=(\S+)', open(os.path.join(HERE, '..', 'WTC1', 'Config', 'DefaultGame.ini'), encoding='utf-8').read()).group(1), ONLY, bool(os.environ.get('WTC_ALL')))
log(f'{len(DUE)} of {sum(map(door_memory.mine, info))} doors, locks and valves to try' + ('' if ONLY else f': {len(DUE) - SOME} new or changed, {SOME} as samples of their kinds'))
def now(i): CUR.clear(); CUR.add(i); TRIED.add(i)
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
def shot(n): con('HighResShot 1'); shots.append(n)
def stand(p, at, bent=False):   # (bent, v2.19.10: under the feeders before closet C the body crouches: placed by its upright eye, 5.3 ft, it looks from its crouched one, 3.4)
    pawn.drive(0.0, 0.0, False, False, bent)
    d = [at[i] - p[i] + (1.9 * FT if bent and i == 2 else 0) for i in range(3)]
    pawn.set_eye_at(unreal.Vector(*p), unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), yaw=math.degrees(math.atan2(d[1], d[0]))))
    pawn.set_god(False)   # on its feet
AWAY = ([-60 * FT, 60 * FT, (247.4 - 302) * FT], [0, 40 * FT, (247 - 302) * FT])

BENT = set()   # the doors a body must bend before
def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.drive(0.0, 0.0, False, False, False); yield 6.0
    D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    check('every door is in the game', sorted(D) == list(range(len(info))), f'{len(D)} of {len(info)}')
    for i, d in enumerate(info):
        if d.get('lift') or d.get('valve'): continue
        if i not in DUE: continue   # (WTC_ONLY=<words of the label>: those alone, to try a mended one; WTC_ALL=1: every one)
        now(i)
        a, m = D[i], d['movers'][0]; name = f"door {i:02d}, {d['label']}"; y0, y1 = (math.radians(y) for y in (m['yaw'][0], m['yaw'][-1])); lead_ = 'panel door' if ' door of ' in d['label'] and d['label'].endswith("'s controller") else 'access door A-28' if d['label'] == 'the kitchen exhaust shaft' else d['label']   # (v2.21.11: a controller's cabinet opens toward the body as a panel does; v2.22.9: A-28, 2'-0" square, has PATH's steam riser before it: reached from beside the pipe)
        along, out, piv = (-math.sin(y0), math.cos(y0)), (-math.sin(y1), math.cos(y1)), m['at'][0]   # the leaf from its hinge, shut and open
        mid = [piv[0] + along[0] * d['reach'] / 2, piv[1] + along[1] * d['reach'] / 2, piv[2] + 2.6 * FT]; eye = [mid[0] - out[0] * 2.9 * FT, mid[1] - out[1] * 2.9 * FT, piv[2] + 5.3 * FT]
        # (v2.21.11: pits, shafts, plenums begin locked now: turned open at the cylinder first, locked again after)
        def turn():
            k, o = d['lock']['at'], d['lock']['out']; p = unreal.Vector(*[k[n] + o[n] * 2.0 * FT for n in range(3)]); pawn.set_god(True); pawn.set_eye_at(p, unreal.MathLibrary.find_look_at_rotation(p, unreal.Vector(*k))); yield 0.3; pawn.use(); yield 0.2
        shut_up = bool(d.get('lock')) and a.is_keyed() and not d['lock'].get('bar')
        if shut_up: yield from turn(); check(f'{name}: it begins locked, its key opens it', not a.is_keyed())
        lead = m['meshes'][0]; piece = next(p for p in a.get_editor_property('movers')[0].get_editor_property('pieces') if p.static_mesh_component.static_mesh.get_name() == lead); home = piece.get_actor_transform()
        floor = unreal.SystemLibrary.line_trace_single(world, unreal.Vector(*eye), unreal.Vector(eye[0], eye[1], eye[2] - 8 * FT), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [pawn], unreal.DrawDebugTrace.NONE, True); stand(eye, mid); air = not floor and d['label'] in ('the space north of Stair J-4', 'the vestibule', 'the parking')   # (the slab outside the tower at El 253, 264 and 284 is not built: there the body flies, and has no hint)
        if air: pawn.set_god(True)
        yield 0.6
        if not air and not pawn.get_hint() and not lead_.startswith(('access door', 'panel door')): BENT.add(i); stand(eye, mid, True); yield 0.8
        # (v2.17: an access door of a machine may have something before it: nearer, lower or from the side, as a body would)
        panel = lead_.startswith('panel door')   # (it opens toward the body, who stands before it, beyond the leaf's reach)
        # (v2.18.0: the leaf may hang on its hinge's other hand: its own middle tells)
        c = piece.get_actor_bounds(False)[0]
        stall = d['label'] == 'the stall'   # (v2.21.9: a stall's leaf lies either way too)
        if panel or stall:   # (v2.18.5: and which way it lies: a panel may face any way; it opens toward `out`)
            ex, ey, dy = c.x - piv[0], c.y - piv[1], math.radians(m['yaw'][-1] - m['yaw'][0]); along = (math.copysign(1, ex), 0) if abs(ex) > abs(ey) else (0, math.copysign(1, ey))
            out = (along[0] * math.cos(dy) - along[1] * math.sin(dy), along[0] * math.sin(dy) + along[1] * math.cos(dy))
        if panel: out = (-out[0], -out[1])
        if stall: mid = [piv[0] + along[0] * d['reach'] / 2, piv[1] + along[1] * d['reach'] / 2, piv[2] + 2.6 * FT]; eye = [mid[0] - out[0] * 2.4 * FT, mid[1] - out[1] * 2.4 * FT, piv[2] + 4.4 * FT]; stand(eye, mid); yield 0.6
        # (v2.20.16: a small cabinet's door, on a wall at the height of a chest: from before it, at the eyes' own height, on whichever side that is)
        small = any(k in d['label'] for k in ('hose cabinet', 'break-glass', "extinguishers' cabinet", 'access door to the pipes'))   # (the last since v2.22.12: 1'-0 3/4" square, near the floor: looked down at)
        if small:      # (where a body can stand and see it: a floor under the feet, room for the body, nothing between; the nearest to straight before it)
            T_ = unreal.TraceTypeQuery.TRACE_TYPE_QUERY1; ray = lambda e, q: unreal.SystemLibrary.line_trace_single(world, e, q, T_, False, [pawn], unreal.DrawDebugTrace.NONE, True); own = {p.get_name() for k in a.get_editor_property('movers') for p in k.get_editor_property('pieces')}; found = []
            for h in range(0, 360, 15):
                for far in (1.4, 1.8, 2.3, 2.9):
                    e = unreal.Vector(c.x + far * FT * math.cos(math.radians(h)), c.y + far * FT * math.sin(math.radians(h)), c.z); g = ray(e + unreal.Vector(0, 0, 20), e - unreal.Vector(0, 0, 7 * FT))
                    if not g: continue
                    z = c.z + 20 - g.to_tuple()[3]; e.z = z + 5.4 * FT; f = ray(e, c + (c - e) * 0.05)
                    if not 1.5 * FT < c.z - z < 6.5 * FT or not f or f.to_tuple()[9].get_name() not in own: continue
                    if all(not (w := ray(unreal.Vector(e.x, e.y, z + k * FT), unreal.Vector(e.x + 0.95 * FT * math.cos(math.radians(b)), e.y + 0.95 * FT * math.sin(math.radians(b)), z + k * FT))) for k in (1.6, 4.0) for b in range(0, 360, 45)): found.append((-abs(sum(x * y for x, y in zip((math.cos(math.radians(h)), math.sin(math.radians(h))), out))), far, (e.x, e.y, e.z)))
            if i in BENT: BENT.discard(i); pawn.set_god(True); pawn.drive(0.0, 0.0, False, False, False); yield 0.6      # (upright again)
            for _, _, eye in sorted(found)[:6]:
                mid = [c.x, c.y, c.z]; pawn.set_god(True); pawn.set_eye_at(unreal.Vector(*eye), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*eye), c)); yield 0.2; pawn.set_god(False); yield 0.08; eye = list(eye)
                if pawn.get_hint().endswith('open the door') and f'__door_{i}_' in pc.get_looked_at(): break
            if not found: log(name, 'no place to stand before it')
        for far, side, up in ((3.0, 0, 5.1), (2.4, 0, 5.1), (3.0, 0.8, 5.1), (3.0, -0.8, 5.1), (3.3, 0, 2.4), (3.3, 0.7, 2.4), (2.9, 1.2, 2.4), (3.3, -0.7, 2.4), (2.9, -1.2, 2.4), (2.2, 1.4, 2.4), (2.2, -1.4, 2.4), (1.6, 1.5, 2.4), (1.6, -1.5, 2.4)) if panel else ((2.2, 0, 1.3), (1.6, 0, 1.3), (2.0, 0, 4.6), (2.0, 0.8, 4.6), (2.0, -0.8, 4.6), (1.5, 0, 3.4), (2.4, 1.2, 3.4), (2.4, -1.2, 3.4), (-2.6, 0, 4.6), (-2.6, 0.8, 4.6), (-2.6, -0.8, 4.6), (-2.2, 0, 1.3)) if lead_.startswith(('access door', 'panel door')) else ():
            if pawn.get_hint().endswith('open the door') and (lead_.startswith('access door') or f'__door_{i}_' in pc.get_looked_at()): break   # (v2.17.3: a panel door hangs at its own height, with others beside it; v2.18.5: first from full height, looking down at it: an eye set lower is raised with the body and looks past it)
            c = a.get_editor_property('movers')[0].get_editor_property('pieces')[0].get_actor_bounds(False)[0]; mid = [c.x, c.y, c.z]   # (a low door's own middle)
            eye = [mid[0] - out[0] * far * FT + along[0] * side * FT, mid[1] - out[1] * far * FT + along[1] * side * FT, piv[2] + up * FT]; pawn.set_god(True); pawn.set_eye_at(unreal.Vector(*eye), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*eye), unreal.Vector(*mid))); yield 0.2; pawn.set_god(False); yield 0.08
        pic = i in (0, 2, 10, 12, 16); hint = pawn.get_hint(); seen = pc.get_looked_at()
        if pic: shot(f'{i:02d}_shut'); yield 0.4
        t0 = unreal.GameplayStatics.get_time_seconds(world); used = pawn.use(); bar = [k for k in d['movers'] if k.get('press')]; lever = [k for k in d['movers'] if k.get('roll')]; went = []
        # v2.15.17: the crossbar goes in before the leaf moves
        for _ in range(8): went.append((a.get_press(), a.get_open())); yield 0.05
        yield 0.15; half = a.get_open(); held = a.get_press(); took = unreal.GameplayStatics.get_time_seconds(world) - t0; due = min(1.0, 0.9 * (took - (0.16 if bar or lever else 0)))   # (the game's own clock: a stall of the picture is no fault of the door)
        if pic: shot(f'{i:02d}_half')
        yield 0.9 if not bar else 1.3; full = a.get_open(); mate = D[d['mate']].get_open() if d['mate'] >= 0 else 1.0
        turned = abs((piece.get_actor_rotation().yaw - home.rotation.rotator().yaw + 180) % 360 - 180)
        check(f'{name}: E opens it', used and (air or hint.endswith('open the door')) and abs(half - due) < 0.06 and full > 0.999 and mate > 0.999 and abs(turned - abs(d['movers'][0]['yaw'][-1] - d['movers'][0]['yaw'][0])) < 0.1, f'hint {hint!r}, {half:.2f} open after {took:.2f} s ({due:.2f} due), {full:.2f}, turned {turned:.1f}, mate {mate:.2f}, looks at {seen}')
        if pic: shot(f'{i:02d}_open'); yield 0.4
        if bar: check(f'{name}: its crossbar is pushed in first, held in while the door swings, let go when it stands open', max(b for b, _ in went) > 0.99 and all(b > 0.99 for b, o in went if 0 < o < 1) and half < 1 and held > 0.99 and a.get_press() < 0.001, f'{held:.2f}/{half:.2f} '.join(f'{b:.2f}/{o:.2f}' for b, o in went))
        if lever: check(f'{name}: its lever goes down first and comes up again', max(b for b, _ in went) > 0.99 and all(b > 0.9 for b, o in went if 0 < o < 0.3) and a.get_press() < 0.001, ' '.join(f'{b:.2f}/{o:.2f}' for b, o in went))
        if i in (0, 9, 10): yield 4.0; check(f'{name}: it waits while the body stands there', a.get_open() > 0.999, f'{a.get_open():.2f}')
        if d['closer']:
            stand(*AWAY); yield 2.0 if i not in (0, 9, 10) else 0.4
            if i not in (0, 9, 10): yield 0.2
            yield 2.6; o = a.get_open(); p = piece.get_actor_location(); off = max(abs(p.x - home.translation.x), abs(p.y - home.translation.y), abs(p.z - home.translation.z))
            check(f'{name}: its closer shuts it', o < 0.001 and off < 0.01, f'{o:.2f}, {off:.3f} cm from its place')
        else:
            stand(eye, [mid[0], mid[1], mid[2]]); yield 0.5; a.toggle(); yield 1.5; check(f'{name}: no closer: shut by hand', a.get_open() < 0.001, f'{a.get_open():.2f}')
        if shut_up and not a.is_keyed(): yield from turn()

    if ONLY and os.environ.get('WTC_FIRST'): return
    # v2.15.23: the locks: E on the key cylinder locks; then it opens from neither side (v2.18.4, the user), by hand or by a script's Toggle; E on the cylinder again unlocks it
    for i, d in enumerate(info):
        if not d.get('lock') or i not in DUE: continue
        now(i)
        a = D[i]; k, o, piv = d['lock']['at'], d['lock']['out'], d['movers'][0]['at'][0]; z = piv[2] + 5.3 * FT if d['reach'] > 2 * FT else k[2]; name = f"door {i:02d}, {d['label']}"
        bent = i in BENT; at = lambda s, low_=False: [k[0] + o[0] * s * 2.6 * FT, k[1] + o[1] * s * 2.6 * FT, z - (1.9 * FT if low_ else 0)]; low = [k[0], k[1], k[2] - 1.2 * FT]
        look = lambda p, q: (stand(p, q, bent), pawn.set_god(True)); aim = lambda p: pawn.set_eye_at(unreal.Vector(*p), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*p), unreal.Vector(*k)))
        # (v2.20.8, the user: "stair doors should be locked on non re-entry floors, but panic bars go around that": such a door begins locked, and by its bar one goes out whether it is locked or not)
        first = a.is_keyed(); bar = bool(d['lock'].get('bar'))
        if first: aim(at(1, bent)); yield 0.3; pawn.use(); yield 0.2
        aim(at(1, bent)); yield 0.3; used = pawn.use(); keyed = a.is_keyed(); look(at(1), low); yield 0.3; no = pawn.use(); shut = a.get_open(); there = a.is_locked_shut(); a.toggle(); yield 0.4; forced = a.get_open()
        q_ = unreal.Vector(*at(-1)); void = d['label'] == 'the kitchen exhaust shaft' or not unreal.SystemLibrary.line_trace_single(world, q_, q_ - unreal.Vector(0, 0, 9 * FT), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [pawn], unreal.DrawDebugTrace.NONE, True)   # (v2.22.9: an open shaft behind it: nobody stands there, and a body that falls has no hint)
        look(at(-1), low); pawn.set_god(False); yield 0.8 if bent else 0.3; hint = pawn.get_hint()
        # (v2.21.9: in a narrow pit the body is set aside by what stands there, and may look at the cylinder or past the door: the leaf itself, lower, from where it stands)
        for dz in (0.8, 1.6, 2.4, 3.0):
            if bar or hint in ('locked', 'occupied'): break
            e = pawn.get_eye_at() if hasattr(pawn, 'get_eye_at') else pc.player_camera_manager.get_camera_location(); c = a.get_editor_property('movers')[0].get_editor_property('pieces')[0].get_actor_bounds(False)[0]; t = unreal.Vector(c.x, c.y, k[2] - dz * FT); pawn.set_god(True); pawn.set_eye_at(e, unreal.MathLibrary.find_look_at_rotation(e, t)); yield 0.1; pawn.set_god(False); yield 0.15; hint = pawn.get_hint()
        # (v2.22.11: a toilet stall bolted from inside reads `occupied` from outside)
        # (v2.22.9: or from another place on that side: the machines in a pit may push the body aside from the first)
        for far, side in ((3.2, 0), (2.0, -2.0), (2.0, 2.0), (2.6, -4.0), (1.5, 0)):
            if bar or void or hint in ('locked', 'occupied'): break
            e = unreal.Vector(k[0] - o[0] * far * FT - o[1] * side * FT, k[1] - o[1] * far * FT + o[0] * side * FT, z); pawn.set_god(True); pawn.set_eye_at(e, unreal.MathLibrary.find_look_at_rotation(e, unreal.Vector(*low))); yield 0.1; pawn.set_god(False); yield 0.3; hint = pawn.get_hint()
        pawn.set_god(True); out = pawn.use();   # (flying it offers no hint)
        yield 0.4; opened = a.get_open()
        check(f"{name}: locked at its cylinder it opens from {'the side of its bar alone' if bar else 'neither side'}", used and keyed and not no and shut == 0 and there and forced == 0 and ((out and opened > 0.1 and hint == 'E   open the door') if bar else (not out and opened == 0 and (hint in ('locked', 'occupied') or void))), f'{hint!r}; on the cylinder {used}, keyed {keyed}; from its side {no}, {shut:.2f}; from the other {out}, {opened:.2f}; {"no floor there" if void else ""} looks at {pc.get_looked_at()}')
        stand(*AWAY); yield 1.2
        if a.is_opening(): a.toggle()
        kb = d['lock'].get('back') or [0, 0, 0]; two = any(kb); p = at(-1 if two else 1, bent); yield 1.4; pawn.set_eye_at(unreal.Vector(*p), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*p), unreal.Vector(*(kb if two else k)))); yield 0.3; pawn.use(); check(f'{name}: and unlocked again' + (' from its other side' if two else ''), not a.is_keyed() and a.get_open() == 0, f'keyed {a.is_keyed()}, {a.get_open():.2f}')
        if first: pawn.use(); yield 0.2; check(f'{name}: locked again, as it began', a.is_keyed())
    # the standpipes' valves: the wheel turns, and turns back
    for i, d in enumerate(info):
        if not d.get('valve') or d.get('start') or (d.get('plant') or {}).get('kind', 'valve') != 'valve' or i not in DUE: continue   # (the plant's, open to begin with: scripts/plant.py)
        now(i); a, p, x = D[i], d['movers'][0]['at'][0], d['valve']['axis']; w = a.get_editor_property('movers')[0].get_editor_property('pieces')[0]; q = [p[0] + x[0] * 2.5 * FT, p[1] + x[1] * 2.5 * FT, p[2]]; r0 = w.get_actor_rotation()
        if (d.get('plant') or {}).get('id', '').endswith('-TAP'): pawn.set_god(True); q[2] += 2.5 * FT   # (v2.22.9: a tap's axis stands upright: from over it; from the tap itself it looked along the wall and turned the next basin's)
        pawn.set_eye_at(unreal.Vector(*q), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(*q), unreal.Vector(*p))); yield 0.3
        lever = 'test lever' in d['label']
        box = next((D[k] for k, q in enumerate(info) if d['label'].startswith('the hose valve by column') and q['label'] == 'the hose cabinet by column ' + d['label'].split('column ')[1].split(',')[0] and abs(q['movers'][0]['at'][0][2] - p[2]) < 5 * FT), None)      # (the valve stands in the hose cabinet: its door first)
        # (v2.22.12: a drain valve behind a little access door near the floor: that one first)
        box = box or next((D[k] for k, q in enumerate(info) if 'access door to the pipes' in q['label'] and math.dist(q['movers'][0]['at'][0], p) < 2.5 * FT), None)
        if box and not box.is_opening(): box.toggle(); yield 1.2
        def seek():   # (v2.19.10: a safety valve's lever stands beside its pipe: along the axis its flange is in the way; from wherever it is seen)
            c = w.get_actor_bounds(False)[0]; own = w.static_mesh_component.static_mesh.get_name()
            for h, far in ((h, far) for far in (2.5, 1.4) for h in range(0, 360, 30)):
                e = unreal.Vector(c.x + far * FT * math.cos(math.radians(h)), c.y + far * FT * math.sin(math.radians(h)), c.z + 0.6 * FT); pawn.set_eye_at(e, unreal.MathLibrary.find_look_at_rotation(e, c)); yield 0.15
                if own in pc.get_looked_at(): break
        if lever: yield from seek()
        if pawn.use() is False: pawn.set_eye_at(unreal.Vector(q[0], q[1], q[2] + 10), unreal.MathLibrary.find_look_at_rotation(unreal.Vector(q[0], q[1], q[2] + 10), unreal.Vector(p[0], p[1], p[2] + 4.5))); yield 0.3; sought = pawn.use() is False
        else: sought = False
        if sought: yield from seek(); pawn.use()   # (v2.21.9: its wheel toward a wall: from wherever it is seen)
        yield 0.4; mid = a.get_open(); turned = w.get_actor_rotation() != r0; yield 1.6; full = a.get_open()
        if lever or sought: yield from seek()   # (lifted, it stands elsewhere)
        pawn.use(); yield 2.0
        check(f"{d['label']}: its wheel turns open and shut", 0.1 < mid < (1.01 if lever or abs(d['valve']['turns']) < 1 or (d.get('plant') or {}).get('id', '').endswith(('-TAP', '-FLUSH')) else 0.6) and turned and full > 0.999 and a.get_open() < 0.001, f'{mid:.2f}, {full:.2f}, {a.get_open():.2f}')
    CUR.clear()
    if ONLY: return
    # (v2.16.0: F.E. 50's doors are opened by its controls, no hand: scripts/lift.py)
    # from the other side it opens by its knob: the bar stays out
    for i in (10, 39):      # (13, a stair's, is locked from that side: above)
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
    except Exception as e: BAD.update(CUR); CUR.add(-1); log('FAIL', repr(e)); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end():
    d = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir()); time.sleep(1)
    got = sorted((f for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, n in zip(got, shots): shutil.move(f, os.path.join(SHOTS, n + '.png'))
    if not any(c == -1 for c in CUR): n, same = door_memory.keep(info, PASSED, TRIED, BAD); log(f'{same} of {sum(map(door_memory.mine, info))} have passed as they stand now')
    log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60')
H = unreal.register_slate_post_tick_callback(tick)
