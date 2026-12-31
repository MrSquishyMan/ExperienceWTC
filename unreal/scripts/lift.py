"""v2.16.0: Freight Elevator 50's controls tried in the game window (python unreal/run.py lift, 1 1/2 minutes): the body looks at each, reads the hint, uses it as E does; what follows is held
against Manual No. 20's rules (src/gen/lift.ts; tools/plans/lift_check.ts tries those alone).  Pictures of the call, the door, the car and its panels.  unreal/import/lift_log.txt, shots/lift.
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); FT = 30.48
SHOTS = os.path.join(IMPORT, 'shots', 'lift'); os.makedirs(SHOTS, exist_ok=True)
LOG = open(os.path.join(IMPORT, 'lift_log.txt'), 'w', encoding='utf-8'); T0 = time.time(); R, shots = [], []
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(what, ok, detail=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', what, detail)
INFO = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); L = INFO['lifts'][0]; ALL = L['controls']; C = {c['id']: c for c in reversed(ALL)}; DOOR = INFO['doors'][L['doors'][0]]
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
lift = min(unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCLift), key=lambda a: (a.get_editor_property('controls')[0].get_editor_property('at') - unreal.Vector(*ALL[0]['at'])).length())   # (v2.21.11: there are two)
D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}; door, mate = (D[i] for i in L['doors'])
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c); V = lambda p: unreal.Vector(*p)
def shot(n): con('HighResShot 1'); shots.append(n)
piv = DOOR['movers'][0]['at'][0]; floor = (242 - 302) * FT; EYE = floor + 5.3 * FT; X0 = sum(INFO['doors'][i]['movers'][0]['at'][0][0] for i in L['doors']) / 2   # the doors' middle
def view(p, q, fly=True):
    pawn.set_eye_at(V(p), unreal.MathLibrary.find_look_at_rotation(V(p), V(q)))
    pawn.set_god(fly)
def before(c, off=2.0):   # an arm's length before a control, on its feet, at the eyes' height
    a, o = c['at'], c['out']; return [a[0] + o[0] * off * FT, a[1] + o[1] * off * FT, EYE], a
on = lift.is_on; lit = lift.is_lit; o = lambda: door.get_open()

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.drive(0.0, 0.0, False, False, False); yield 5.0
    check('the elevator is there with all its controls', lift and len(lift.get_editor_property('controls')) == len(ALL), f"{len(ALL)} controls, {len(lift.get_editor_property('glows'))} kinds of lamps")
    check('each control has its pieces in the map', all(len(c.get_editor_property('pieces')) > 0 for c in lift.get_editor_property('controls') if str(c.get_editor_property('id')).split('@')[0] not in ('hkey', 'hin', 'climb') and not str(c.get_editor_property('id'))[1:].lstrip('B').isdigit()))   # (the floors' buttons stay where they are)
    lum = lift.get_lumens(); check("the car's lamps are lit", lum > 10000, f'{lum:.0f} lm')
    # from the lobby: the doors by hand: nothing; the button: bell, lantern, both leaves and the car's with them
    view([X0, piv[1] + 4.6 * FT, EYE], [X0 - 25, piv[1], floor + 4 * FT], False); yield 1.0; h = pawn.get_hint(); u = pawn.use(); yield 0.3
    check('the hoistway doors do not open by hand', h == '' and o() == 0, f'hint {h!r}'); shot('1_lobby'); yield 0.4
    p, q = before(C['hall']); view(p, q, False); yield 0.9; h = pawn.get_hint(); n = lift.get_chimes(); pawn.use(); yield 0.35
    check('the hall button calls it', h.endswith('call the elevator') and lift.get_chimes() == n and lit('lantern') and lit('b6') and 0 < o() < 1, f'hint {h!r}, {o():.2f}'); view([X0 + 20, piv[1] + 7 * FT, EYE], [X0, piv[1], floor + 5.2 * FT]); yield 0.15; shot('2_opening'); yield 1.2
    check('both leaves stand open, the call answered', o() > 0.999 and mate.get_open() > 0.999 and not lit('b6') and lit('lantern')); shot('3_open'); yield 0.4
    # in through the door on its feet
    view([X0, piv[1] + 3.2 * FT, EYE], [X0, piv[1] - 6 * FT, EYE - 20], False); yield 0.3; pawn.drive(1.0, 0.0, False, False, False); yield 1.5; pawn.drive(0.0, 0.0, False, False, False); yield 0.4; e = pawn.get_actor_location()
    check('the body walks into the car and stands on its floor', e.y < piv[1] - 2.5 * FT and abs(e.z - 5.9 / 2 * FT - floor) < 6, f'{(piv[1] - e.y) / FT:.1f} ft in, its feet {(e.z - 5.9 / 2 * FT - floor) / 2.54:+.1f}" from the lobby\'s floor')
    yield 6.0; check('the door shuts by itself', o() < 1); yield 1.4; check('and the lantern goes out', o() == 0 and not lit('lantern'), f'{o():.2f}')
    cx = X0; back = piv[1] - 7.6 * FT; view([cx, back, EYE], [cx - 40, piv[1], floor + 4.4 * FT]); yield 1.2; shot('4_front'); yield 0.4
    view([cx + 2.2 * FT, piv[1] - 2.2 * FT, EYE], [cx - 2 * FT, back - 2 * FT, floor + 4 * FT]); yield 1.0; shot('5_back'); yield 0.4; view([cx, piv[1] - 4 * FT, floor + 4 * FT], [cx + 30, piv[1] - 4.6 * FT, floor + 9 * FT]); yield 1.0; shot('6_ceiling'); yield 0.4
    p, q = before(C['stop'], 2.4); m = [q[0], q[1], floor + 4.5 * FT]; view([p[0], p[1], floor + 4.5 * FT], m); yield 1.0; shot('7_panel'); yield 0.4
    p, q = before(C['fan'], 2.2); view([p[0], p[1], q[2]], q); yield 1.0; shot('8_service'); yield 0.4
    def look(i):   # stand before it, settle, stand again right there and aim from where the eyes are (the line under the cross-hair is only for a body on its feet; the knobs are 1/2" wide)
        p, q = before(C[i], 1.8); view(p, q, False); yield 0.3
        for _ in range(2): e = pc.get_editor_property('player_camera_manager').get_camera_location(); view([e.x, e.y, e.z], q, False); yield 0.12
    # each switch: looked at, its own hint, turned, turned back
    for i in ('light', 'fan', 'insp', 'ind', 'att', 'gen', 'ann', 'recall', 'fire', 'limit', 'phone', 'fpanel'):
        yield from look(i); yield 0.35; h = pawn.get_hint(); was = on(i); pawn.use(); yield 0.45; now = on(i); extra = ''
        if i == 'light': extra = f', {lift.get_lumens():.0f} lm'; shot('9_dark'); yield 0.3
        h2 = pawn.get_hint(); ok = h.startswith('E   ') and h != h2 and now != was
        if i == 'light': ok = ok and lift.get_lumens() == 0
        if i in ('phone', 'fpanel'): yield 0.8; shot(f'16_{i}'); yield 0.3
        if i == 'fpanel':   # (it has swung out from its hinge: looked at where it hangs now, from behind it)
            c = C[i]; q = [c['pivot'][0] + 2.3, c['pivot'][1] - 13.0, c['at'][2]]; view([q[0] - 18, q[1] - 46, EYE], q, False); yield 0.3
            for _ in range(2): e = pc.get_editor_property('player_camera_manager').get_camera_location(); view([e.x, e.y, e.z], q, False); yield 0.12
            h2 = pawn.get_hint()
        pawn.use(); yield 0.3 if i not in ('gen', 'fpanel') else 1.4; check(f"{C[i]['label']}: turned and turned back", ok and on(i) == was, f'{h!r} then {h2!r}{extra}')
    check('its lamps are lit again', abs(lift.get_lumens() - lum) < 1)
    yield from look('speed'); yield 0.35; s = [lift.get_speed()]
    for _ in range(3): pawn.use(); yield 0.15; s.append(lift.get_speed())
    check("the fan's speed goes round", s == [2, 3, 1, 2], s)
    # the buttons that act while they are held
    yield from look('call'); yield 0.35; pawn.use(); yield 0.4; a = lift.is_ringing(); lift.release(); yield 0.1; check('EMERG CALL rings while it is held', a and not lift.is_ringing())
    yield from look('b6'); yield 0.35; h = pawn.get_hint(); pawn.use(); yield 0.1; a = lit('b6'); yield 1.4; check('B6 lights and opens the door', h == 'E   B6' and a and o() > 0.999, f'hint {h!r}, {o():.2f}')
    c = C['stop']['at']; e = [c[0] + 1.3 * FT, c[1] + 0.45 * FT, c[2] + 0.35 * FT]; view(e, c); yield 0.8; shot('10_stop_out'); lift.press('stop'); yield 0.5; shot('10_stop_in'); yield 0.3; lift.press('stop'); yield 0.4   # (v2.19.15: a mushroom head on its stem, as the roof's)
    yield from look('close'); yield 0.3; pawn.use(); yield from look('stop'); pawn.use(); yield 0.1; at = o(); yield 1.0; hold = o(); a = lift.is_ringing(); shot('10_stopped'); yield 0.3
    check('STOP: the door stays where it is, the bell rings', a and 0 < at < 1 and hold == at, f'{at:.2f}, {hold:.2f}'); pawn.use(); lift.release(); yield 1.3; check('pulled out it goes on, the bell is quiet', o() == 0 and not lift.is_ringing(), f'{o():.2f}')
    yield from look('open'); yield 0.3; pawn.use(); yield 8.5; check('OPEN held keeps it open', o() > 0.999); lift.release(); yield 7.6; check('let go, it shuts by itself', o() == 0, f'{o():.2f}')
    # firemen's service: the door opens only while OPEN is held, and stays when it is open
    yield from look('fire'); yield 0.3; pawn.use(); yield 0.2; yield from look('open'); yield 0.3; pawn.use(); yield 0.4; lift.release(); yield 1.5; a = o(); pawn.use(); yield 1.5; lift.release(); yield 7.0; b = o(); yield from look('close'); yield 0.3; pawn.use(); lift.release(); yield 1.5
    check("firemen's service: let go early the door shuts again, held until open it stays, CLOSE shuts it", a == 0 and b > 0.999 and o() == 0, f'{a:.2f}, {b:.2f}, {o():.2f}'); yield from look('fire'); yield 0.3; pawn.use(); yield 0.2
    # attendant's: it stands open; UP let go opens it again
    yield from look('att'); yield 0.3; pawn.use(); yield from look('open'); yield 0.3; pawn.use(); yield 1.4; lift.release(); yield 7.0; a = o(); yield from look('up'); yield 0.3; pawn.use(); yield 0.2; u = lit('up'); yield 1.3; b = o(); lift.release(); yield 1.4
    check("attendant's service: it stands open, UP held shuts it, let go it opens again", a > 0.999 and u and b == 0 and o() > 0.999, f'{a:.2f}, {b:.2f}, {o():.2f}'); yield from look('att'); yield 0.3; pawn.use(); yield 0.2
    # v2.18.4: inspection: UP held shuts the door and takes the car up, the body with it; let go it stands; the doors stay locked; switched off it comes home by itself
    pos = lift.get_pos; feet = lambda: pawn.get_actor_location().z - 5.9 / 2 * FT - floor
    yield from look('insp'); yield 0.3; pawn.use(); yield 0.2; yield from look('up'); yield 0.3; f0 = feet(); pawn.use(); yield 1.0; m0 = lift.get_vel(); yield 3.6; m1 = lift.get_vel(); u = lit('up') and lit('readup'); lift.release(); yield 1.4; p1, f1 = pos(), feet(); yield 0.8
    check('on inspection UP takes the car up, whoever rides stands on its floor', on('insp') and m1 > 1.2 and u and p1 > 2.0 and pos() == p1 and abs((f1 - f0) / FT - p1) < 0.12, f'{p1:.2f} ft up, the feet {(f1 - f0) / FT:.2f}; {m0:.2f}, {m1:.2f} ft/s'); shot('13_under_way'); yield 0.4
    def look2(i):   # (as look, the car standing elsewhere)
        p, q = before(C[i], 1.8); k = pos() * FT; p, q = [p[0], p[1], p[2] + k], [q[0], q[1], q[2] + k]; view(p, q, False); yield 0.3
        was = None
        for n in range(12):      # (v2.20.17: until the body stands still: beside the panel the wall moves it a little, and a button is an inch and a half wide)
            e = pc.get_editor_property('player_camera_manager').get_camera_location()
            if n > 1 and was and (e - was).length() < 0.05: break
            was = e; view([e.x, e.y, e.z], q, False); yield 0.12
    yield from look2('open'); yield 0.3; h = pawn.get_hint(); at = lambda: [V_(m) for m in door.get_editor_property('movers')]; V_ = lambda m: m.get_editor_property('pieces')[0].get_actor_location(); a0 = at(); pawn.use(); yield 1.6; lift.release(); a1 = at(); gone = [(q - p).length() / FT > 0.5 for p, q in zip(a0, a1)]
    check("on inspection the car's own door opens anywhere, the hoistway's stays (v2.19.13), its controls went with it", o() > 0.999 and 'open the door' in h and True in gone and False in gone and not lit('lantern'), f'{h!r}, {gone}')
    view([X0 + 2.0 * FT, piv[1] - 5.5 * FT, floor + 1.0 * FT], [X0 - 1 * FT, piv[1] - 3 * FT, floor + 4 * FT]); yield 1.2; shot('14_below_it'); yield 0.4; view([X0 + 1.6 * FT, piv[1] - 6.8 * FT, floor + 15.4 * FT], [X0 - 1 * FT, piv[1] - 4 * FT, floor + 13 * FT]); yield 1.2; shot('15_its_roof'); yield 0.4
    yield from look2('up'); yield 0.3; pawn.use(); yield 2.4; lift.release(); yield 1.5; p2 = pos(); check('UP shuts the door and goes on', o() == 0 and p1 < p2 < 9.5, f'{p2:.3f} ft')
    yield from look2('insp'); yield 0.3; pawn.use(); yield 9.0; e = feet(); check('off inspection it comes back to B6 by itself', pos() == 0 and not on('insp') and abs(e - f0) < 4, f'{pos():.3f} ft, the feet {(e - f0) / 2.54:+.1f}"')
    yield from look('open'); yield 0.3; pawn.use(); yield 1.4; lift.release()
    # v2.19.13 (the user: "just allow me to use all the floor buttons now"; "it should tick up/down at every floor it passes. only chime at the destination"): two floors called, the higher first: it goes to the lower first; whoever rides goes with it
    if L.get('floors') and 'f9' in C:
        yield 8.0; F = {q['n']: q['y'] for q in L['floors']}; names = [q['n'] for q in L['floors']]; yield from look('f9'); yield 0.35; h = pawn.get_hint(); f0, c0 = feet(), lift.get_chimes(); pawn.use(); lift.press('f2'); yield 0.3; two = lift.count_calls(); seen, stops, worst, top, t0 = [], [], 0.0, 0.0, time.time()
        while time.time() - t0 < 70:
            n = str(lift.get_floor()); worst = max(worst, abs((feet() - f0) / FT - pos())); top = max(top, abs(lift.get_vel()))
            if not seen or seen[-1] != n: seen.append(n)
            if lift.get_vel() == 0 and pos() > 1 and (not stops or stops[-1] != n): stops.append(n); shot(f'24_at_{n}')
            if stops and stops[-1] == '9' and o() > 0.999: break
            yield 0.05
        between = names[names.index('B6'):names.index('9') + 1]; check('two floors called: it stops at the lower first, then the higher, its bell at those two alone; the read-outs show every floor it passes', h.startswith('E   ') and two == 2 and stops == ['2', '9'] and lift.get_chimes() - c0 == 2 and seen == between and abs(pos() - F['9']) < 0.02, f'{h!r}, {two} called, stops {stops}, {lift.get_chimes() - c0} strokes, read {seen}'); check('whoever rides stands on its floor all the way', worst < 1.0 and top > 12, f'{worst:.2f} ft at most, {top:.1f} ft/s')
        # v2.19.15 (the user: "elevator cab sounds are global"): its sounds are where the car is: heard in it, not at B6
        z = lambda h: V([X0, piv[1] - 4 * FT, floor + 5.4 * FT + h * FT]); a, b, near = lift.get_heard_at(z(pos())), lift.get_heard_at(V([X0, piv[1] + 20 * FT, floor + 5.4 * FT])), lift.get_heard_at(z(pos() - 20)); check('its sounds are heard in the car, lower a floor or two off, not at all at B6', a > 0.7 and 0 < near < 0.6 * a and b == 0, f'{a:.2f} in the car, {near:.2f} 20 ft under it, {b:.4f} at B6')
        # v2.19.14 (the user: "the elevator is not interactable at all above b4"): up here every control answers to the eye, as at B6; no cable in the cab
        said = {}
        for i in [q for q in ('f2', 'f12', 'f107', 'open', 'stop', 'light', 'call', 'close') if q in C]: yield from look2(i); yield 0.35; said[i] = pawn.get_hint() or f"none: looks at {pc.get_looked_at()}, from {[round(v / FT, 2) for v in (lambda e: (e.x, e.y, e.z))(pc.get_editor_property('player_camera_manager').get_camera_location())]}, the button at {[round(v / FT, 2) for v in C[i]['at']]}, the car at {pos():.2f}, the look misses it by {(lambda e, d, q: ((q - e) - d * (q - e).dot(d)).length() / FT)(pc.get_editor_property('player_camera_manager').get_camera_location(), pc.get_editor_property('player_camera_manager').get_camera_rotation().get_forward_vector(), V([C[i]['at'][0], C[i]['at'][1], C[i]['at'][2] + pos() * FT])):.3f} ft"
        check('at Floor 9 the controls still answer to the eye', len(said) >= 5 and all(h.startswith('E ') for h in said.values()), str(said)); yield from look2('light'); yield 0.3; w0 = on('light'); pawn.use(); yield 0.5; w1 = on('light'); pawn.use(); yield 0.5; check('and E works them', w0 != w1 and on('light') == w0)
        up = []   # (what ends at the car's underside ends there: not one of the travelling cables reaches the cab)
        for q in lift.get_editor_property('car'):
            if q.get_editor_property('a') == 0.5 and q.get_editor_property('piece'): c, e = q.get_editor_property('piece').get_actor_bounds(False); up.append((q.get_editor_property('b'), round((c.z + e.z - feet()) / FT, 2), round(2 * e.z / FT, 1)))
        check('the travelling cables: the car side ends under the floor, the loop keeps its form', all(t < 0 for b, t, _ in up if b > 0) and any(b == 0.5 and h < 3 for b, _, h in up), str(up)); shot('24_cab_at_9')
        yield 9.0; lift.press('b6'); lift.press('fB4'); yield 0.3; check('from Floor 9 the arrow down burns over B6 and B4, not the one up (v2.20.4; the manual, p. 2-23)', lit('b6') and lit('b6dn') and not lit('b6up') and lit('dB4') and not lit('uB4')); shot('24b_down_to_b6'); t0 = time.time()
        while time.time() - t0 < 60 and not (pos() == 0 and o() > 0.999): yield 0.1
        check('B6 brings it back down', pos() == 0 and o() > 0.999 and str(lift.get_floor()) == 'B6', f'{pos():.2f} ft')
    # v2.20.3: B4's entrance: ridden to, stepped out of, called from its own hall station, ridden home; v2.21.6: B3's too; v2.22.6: B2's
    for NO, BN, SH in ((2, 'B4', '2'), (3, 'B3', '3'), (4, 'B2', '4')):
        if f'hall@{NO}' not in C: continue
        up = [q['y'] for q in L['floors'] if q['n'] == BN][0]; land = lambda: lift.get_landing_open(NO); leaf = lambda: [q for q in door.get_editor_property('movers')]; k4 = up * FT
        def until(f, s):
            t = time.time()
            while time.time() - t < s and not f(): yield 0.1
        def four(i, off=2.0):   # before a control of the landing's hall, on its feet
            c = C[i]; p, q = before(c, off); p[2] += k4; view(p, q, False); yield 0.3
            for _ in range(2): e = pc.get_editor_property('player_camera_manager').get_camera_location(); view([e.x, e.y, e.z], q, False); yield 0.12
        yield from until(lambda: o() == 0, 14); c0 = lift.get_chimes(); check(f"at B6 {BN}'s doors stand shut", land() == 0, f'{land():.2f}'); yield from look(f'f{BN}'); yield 0.35; h = pawn.get_hint(); pawn.use(); yield from until(lambda: abs(pos() - up) < 0.02 and land() > 0.999, 40)
        check(f'{BN}: the car goes there, the bell strikes once, {BN}\'s hoistway doors open with the car\'s', h == f'E   {BN}' and abs(pos() - up) < 0.02 and land() > 0.999 and o() > 0.999 and lift.get_chimes() - c0 == 1, f'{h!r}, {pos():.2f} ft, {land():.2f}, {lift.get_chimes() - c0}')
        view([X0, piv[1] - 4 * FT, EYE + k4], [X0, piv[1] + 9 * FT, EYE + k4], False); yield 0.4; shot(f'{SH}5_out_at_{BN.lower()}'); yield 0.4; pawn.drive(1.0, 0.0, False, False, False); yield 1.5; pawn.drive(0.0, 0.0, False, False, False); yield 0.5; e = pawn.get_actor_location()
        check(f'the body walks out onto {BN}\'s floor', e.y > piv[1] + 1.2 * FT and abs(feet() - k4) < 8, f'{(e.y - piv[1]) / FT:.1f} ft out, the feet {(feet() - k4) / 2.54:+.1f}" from it'); lift.press('b6'); yield from until(lambda: pos() == 0, 40)
        check(f'sent off, it goes, {BN}\'s doors shut behind it', pos() == 0 and land() == 0, f'{pos():.2f} ft, {land():.2f}'); yield from until(lambda: o() == 0, 14); yield from four(f'hall@{NO}'); yield 0.35; shot(f'{SH}6_{BN.lower()}_hall'); yield 0.3; h = pawn.get_hint(); pawn.use(); yield from until(lambda: abs(pos() - up) < 0.02 and land() > 0.999, 40)
        check(f'called from {BN}\'s own hall it comes and opens there', h.startswith('E   call the elevator') and abs(pos() - up) < 0.02 and land() > 0.999, f'{h!r}, {pos():.2f} ft, {land():.2f}'); view([X0 + 20, piv[1] + 5 * FT, EYE + k4], [X0, piv[1], floor + k4 + 5 * FT]); yield 0.6; shot(f'{SH}7_open_at_{BN.lower()}'); yield 0.3
        view([X0, piv[1] - 4 * FT, EYE + k4], [X0, piv[1] + 9 * FT, EYE + k4], False); yield 0.5; lift.press('b6'); yield from until(lambda: pos() == 0 and o() > 0.999, 40); check('and home to B6 with its rider', pos() == 0 and o() > 0.999 and land() == 0 and abs(feet()) < 8, f'{pos():.2f} ft, the feet {feet() / 2.54:+.1f}"')
    # somebody in the doorway
    view([X0, piv[1] + 0.3 * FT, EYE], [X0, piv[1] + 9 * FT, EYE], False); yield 8.5; check('it waits while somebody stands in the doorway', o() > 0.999, f'{o():.2f}')
    pawn.drive(1.0, 0.0, False, False, False); yield 0.9; pawn.drive(0.0, 0.0, False, False, False); yield 7.6; e = pawn.get_actor_location(); check('and shuts behind who has walked out', o() == 0 and e.y > piv[1] + 2 * FT, f'{o():.2f}, {(e.y - piv[1]) / FT:.1f} ft out')
    view([X0 - 2.0 * FT, piv[1] - 4.5 * FT, floor + 12.2 * FT], [X0 + 2.5 * FT, piv[1] - 5 * FT, floor + 10.2 * FT]); yield 1.5; shot('11_roof'); yield 0.4; view([X0 + 2.0 * FT, piv[1] - 1.0 * FT, floor - 9 * FT], [X0 - 1 * FT, piv[1] - 6 * FT, floor - 2 * FT]); yield 1.5; shot('12_under'); yield 0.4

    if 'hatch' not in C: return
    # v2.19.1: the hoistway door with its key, from the lobby: its two leaves alone; the car does not answer; shut with it again
    yield from look('hkey'); yield 0.35; h = pawn.get_hint(); pawn.use(); yield 1.5; a = o(); shot('17_key'); yield 0.4; pawn.use(); lift.press('hall'); yield 0.5; k = lift.get_chimes()
    check("the key opens the hoistway door, not all the way", h == 'E   open the hoistway door with its key' and abs(a - 0.88) < 0.01, f'{h!r}, {a:.2f}'); yield 0.3
    if o() > 0.5: lift.press('hkey')
    yield 1.6; check('shut with the key again', o() == 0, f'{o():.2f}'); n = lift.get_chimes(); lift.press('hall'); yield 1.4; check('and in service again', lift.get_chimes() == n and o() > 0.999, f'{o():.2f}'); yield 8.0
    # the emergency exit: from the cab, looked up at; through it onto the roof
    ceil, roof = floor + 102.125 / 12 * FT, floor + 104.625 / 12 * FT; H = C['hatch']['at']; e0 = [H[0], H[1] + 1.6 * FT, EYE]; view(e0, H, False); yield 0.4; view(e0, H, False); yield 0.35; h = pawn.get_hint(); pawn.use(); yield 1.8
    check('the emergency exit opens from the cab', h == 'E   open the emergency exit' and on('hatch'), repr(h)); view(e0, [H[0], H[1], roof], False); shot('18_hatch'); yield 0.4
    q = C['climb']['at']; e1 = [q[0], q[1] + 1.2 * FT, EYE]; view(e1, q, False); yield 0.35; h = pawn.get_hint(); pawn.use(); yield 2.4; f = feet()
    check('through it onto the roof', h == 'E   climb through the emergency exit' and abs(f - (roof - floor)) < 8, f'{h!r}; the feet {f / FT:.2f} ft over the floor, the roof {(roof - floor) / FT:.2f}')
    def roofed(i, dx=0.0):   # on the roof, before the station, as the car stands
        c = C[i]['at']; k = pos() * FT; p = [c[0] + dx, c[1] - 1.8 * FT, roof + k + 5.4 * FT + 2]; view(p, [c[0], c[1], c[2] + k], False); yield 0.35
        for _ in range(2): e = pc.get_editor_property('player_camera_manager').get_camera_location(); view([e.x, e.y, e.z], [c[0], c[1], c[2] + pos() * FT], False); yield 0.12
    yield from roofed('tup'); yield 0.3; shot('19_station'); yield 0.3; h = pawn.get_hint(); pawn.use(); yield 1.0; lift.release(); check('UP does nothing in normal service', pos() == 0 and 'INSPECTION first' in h, repr(h))
    yield from roofed('tinsp'); yield 0.3; pawn.use(); yield 0.3; s0 = lift.get_spin(); f0 = feet(); yield from roofed('tup'); yield 0.3; pawn.use(); yield 7.0; lift.release(); yield 1.5; p1, f1 = pos(), feet(); shot('20_up'); yield 0.3
    check('INSPECTION: the roof takes the car up, whoever stands on it with it', on('tinsp') and lit('tlamp') and p1 > 5.4 and abs((f1 - f0) / FT - p1) < 0.15, f'{p1:.2f} ft, the feet {(f1 - f0) / FT:.2f}')
    check('the compensating sheave turns with it', abs(lift.get_spin() - s0) > 90, f'{lift.get_spin():.0f} degrees'); yield from roofed('tstop'); yield 0.3; pawn.use(); yield 0.3; lift.press('tdown'); yield 0.8; a = pos(); lift.release(); lift.press('tstop'); yield 0.2; check('its STOP holds it', a == p1, f'{a:.2f}')
    yield from roofed('tdown'); yield 0.3; pawn.use(); yield 10.0; lift.release(); yield 0.3; check('DOWN brings it back', abs(pos()) < 1e-3, f'{pos():.3f}'); lift.press('tinsp'); yield 0.4
    q = C['climb']['at']; e1 = [q[0] + 2.6 * FT, q[1] - 0.2 * FT, roof + 5.4 * FT + 2]; view(e1, q, False); yield 0.35; view(e1, [q[0] + 10, q[1], q[2]], False); yield 0.35; h = pawn.get_hint(); shot('21_down'); pawn.use(); yield 2.4; f = feet(); check('and down again into the cab', h == 'E   climb through the emergency exit' and abs(f) < 8, f'{h!r}; {f / FT:.2f} ft')
    if on('hatch'): lift.press('hatch')
    # v2.20.18 (the user: "elevator buttons (ALL) need very subtle pressing sounds"): a click for a button, none for a switch or a key
    n = lift.get_clicks(); pushes = [i for i in ('light', 'fan') if i in C]; [lift.press(i) for i in pushes * 2]; a = lift.get_clicks(); lift.press('open'); yield 0.3; lift.release(); lift.press('hall'); yield 0.3; b = lift.get_clicks()
    check('a button clicks, a switch does not', a == n and b == n + 2 and unreal.load_asset('/Game/Audio/S_Lift_Button') is not None, f'{n}, {a}, {b}')
    # v2.20.18 (the user: "FE50s counterweight should also be behind the cab not next to it per the plans"): it hangs behind the car, comes down as the car goes up, and with the car at its highest floor stands just over its buffer
    BUF = 239.6 - 242   # (the head of its buffer over B6's floor, ft: src/building/fe50.ts, `shaft`, 'buffer')
    w = lift.get_editor_property('weight'); body = [q for q in w.get_editor_property('body')]; seen = lambda: [q for q in body if q.root_component.is_visible()]; h0, hid = lift.get_weight_at(), not seen(); top = max((f for f in L['floors'] if f['stop']), key=lambda f: f['y']); yield 9.0
    lift.press('f' + top['n']); t = 0
    while abs(pos() - top['y']) > 0.02 and t < 130: yield 1.0; t += 1
    c = seen(); b = [q.get_actor_bounds(False) for q in c]; lo = min((o.z - e.z for o, e in b), default=0); y0, y1 = max((o.y + e.y for o, e in b), default=0), min((o.y - e.y for o, e in b), default=0); rear = piv[1] - (107.25 - 97.27) * FT
    check('the counterweight: by the 108th floor with the car at B6, just over its buffer with the car at 108', hid and h0 > 1300 and abs(lift.get_weight_at()) < 0.05 and len(c) == len(body) > 0 and floor + BUF * FT < lo < floor + (BUF + 2) * FT, f"{h0:.0f} ft up at B6; at {top['n']} ({t} s): its foot {(lo - floor) / FT - BUF:.2f} ft over its buffer, north to south {(y0 - y1) / FT:.2f} ft")
    e = [X0 + 3.4 * FT, piv[1] - 4.0 * FT, floor - 2.5 * FT]; view(e, [X0, piv[1] - 9.4 * FT, floor - 8.5 * FT]); yield 1.6; shot('23_counterweight'); yield 0.5; e = [X0 + 0.5 * FT, piv[1] - 1.6 * FT, floor + 4 * FT]; view(e, [X0, piv[1] - 9.4 * FT, floor - 5 * FT]); yield 1.6; shot('24_counterweight'); yield 0.5
    check('nobody had to be put back on the floor', lift.get_kept() == 0, lift.get_kept())
    yield 1.6; view([X0 + 1.7 * FT, piv[1] - 10.5 * FT, floor - 8.5 * FT], [X0 - 0.8 * FT, piv[1] - 9.5 * FT, floor - 11.5 * FT]); yield 1.4; shot('22_sheave'); yield 0.4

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
