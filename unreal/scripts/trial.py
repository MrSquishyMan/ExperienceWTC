"""v2.21.11: what is new, tried alone in the game window (python unreal/run.py trial; WTC_ONLY=lift,bath,pit,plant,body,hand,mirror,board: these alone).  unreal/import/trial_log.txt, shots/trial."""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); FT = 30.48; ONLY = [s for s in os.environ.get('WTC_ONLY', '').split(',') if s]
SHOTS = os.path.join(IMPORT, 'shots', 'trial'); os.makedirs(SHOTS, exist_ok=True); LOG = open(os.path.join(IMPORT, 'trial_log.txt'), 'w', encoding='utf-8'); T0 = time.time(); R, shots = [], []
def log(*a): s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(what, ok, detail=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', what, detail)
INFO = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
all_of = lambda c: unreal.GameplayStatics.get_all_actors_of_class(world, c); con = lambda c: unreal.SystemLibrary.execute_console_command(world, c); V = lambda p: p if isinstance(p, unreal.Vector) else unreal.Vector(*p); look = lambda a, b: unreal.MathLibrary.find_look_at_rotation(V(a), V(b)); El = lambda e: (e - 302) * FT
D = {d.get_editor_property('index'): d for d in all_of(unreal.WTCDoor)}; byid = {str(d.get_editor_property('plant_id')): d for d in D.values() if str(d.get_editor_property('plant_id')) not in ('', 'None')}
P = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCPlant); W = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCWater)
def shot(n): con('HighResShot 1'); shots.append(n)
def view(p, q, fly=True): pawn.set_eye_at(V(p), look(p, q)); pawn.set_god(fly)
def until(f, most):
    t = 0.0
    while not f() and t < most: yield 0.25; t += 0.25
def free(g, far, up):      # places to look at g from, nothing between, one after another round it, well apart
    L = []
    for h in range(0, 360, 20):
        p = g + unreal.Vector(far * FT * math.cos(math.radians(h)), far * FT * math.sin(math.radians(h)), up * FT); q = g + unreal.Vector(0, 0, 0.7 * FT)
        if not unreal.SystemLibrary.line_trace_single(world, p, q, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, True, [pawn], unreal.DrawDebugTrace.NONE, True) and not unreal.SystemLibrary.line_trace_single(world, q, p, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, True, [pawn], unreal.DrawDebugTrace.NONE, True): L.append(p)
    return L[::max(1, len(L) // 3)] or [g + unreal.Vector(0, far * FT, up * FT)]
def pace(sec):      # how long a picture takes, ms
    n0, t0 = unreal.SystemLibrary.get_frame_count(), time.time(); yield sec; PACE.append(1000 * (time.time() - t0) / max(1, unreal.SystemLibrary.get_frame_count() - n0))
PACE = []

def lift5():
    L = INFO['lifts'][1]; C = {c['id']: c for c in reversed(L['controls'])}; A = min(all_of(unreal.WTCLift), key=lambda a: (a.get_editor_property('controls')[0].get_editor_property('at') - V(L['controls'][0]['at'])).length()); door = D[L['doors'][0]]; fl = El(274); eye = fl + 5.3 * FT
    log(L['name'], sorted(C)); check('F.E. 5: its controls have their pieces', len(A.get_editor_property('controls')) == len(L['controls']) and all(len(c.get_editor_property('pieces')) for c in A.get_editor_property('controls') if str(c.get_editor_property('id')).split('@')[0] not in ('hkey', 'hin', 'climb') and not str(c.get_editor_property('id'))[1:].lstrip('B').isdigit()))
    q = C['hall']['at']; o = C['hall']['out']; view([q[0] + o[0] * 2.2 * FT, q[1] + o[1] * 2.2 * FT, eye], q, False); yield 1.2; h = pawn.get_hint(); shot('fe5_hall'); yield 0.4; pawn.use(); yield from until(lambda: door.get_open() > 0.999, 14); check('called from the hall its doors part, up and down', door.get_open() > 0.999, f'{h!r}, {door.get_open():.2f}')
    mid = [sum(INFO['doors'][i]['movers'][0]['at'][0][k] for i in L['doors']) / len(L['doors']) for k in range(3)]; out = V(o); at = V(mid); at.z = eye; view(at + out * (7 * FT), at - out * (4 * FT)); yield 1.2; shot('fe5_open'); yield 0.4
    view(at + out * (3 * FT), at - out * (5 * FT), False); yield 0.4; pawn.drive(1.0, 0.0, False, False, False); yield 1.6; pawn.drive(0.0, 0.0, False, False, False); yield 0.4; p = pawn.get_actor_location(); check('one walks into its car', (p - at).dot(out) < -2 * FT, f'{-(p - at).dot(out) / FT:.1f} ft in')
    lum = A.get_lumens(); A.press('light'); yield 0.5; dark = A.get_lumens(); A.press('light'); yield 0.4; check('its lamps go out and on', lum > 1000 and dark == 0 and abs(A.get_lumens() - lum) < 1, f'{lum:.0f}, {dark:.0f}')
    view(at - out * (9 * FT), at + out * (2 * FT)); yield 1.2; shot('fe5_car_front'); yield 0.4; s = C['stop']['at']; so = C['stop']['out']; view([s[0] + so[0] * 3 * FT, s[1] + so[1] * 3 * FT, s[2] + 0.3 * FT], s); yield 1.0; shot('fe5_panel'); yield 0.4
    view(at - out * (5 * FT), at + out * (4 * FT), False); yield 0.6; z0 = pawn.get_actor_location().z; top = max(L['floors'], key=lambda f: f['y']); A.press('f' + top['n']); yield from until(lambda: abs(A.get_pos() - top['y']) < 0.02, 60); yield 1.0; up = (pawn.get_actor_location().z - z0) / FT
    check(f"it takes its rider up to {top['n']}", abs(A.get_pos() - top['y']) < 0.02 and abs(up - A.get_pos()) < 0.2, f"{A.get_pos():.2f} of {top['y']} ft, the feet {up:.2f}"); low = min(L['floors'], key=lambda f: f['y']); A.press(low['n'].lower() if low['n'].lower() in C else 'f' + low['n']); yield from until(lambda: A.get_pos() < 0.01, 60); check('and home again', A.get_pos() < 0.01, f'{A.get_pos():.2f} ft'); yield 4.0

def bath():
    for hb, el in (('CW-B3-JAN', 274), ('CW-B4-JAN', 264), (next(k for k in sorted(byid) if k.startswith('CW-B3-') and k.endswith('-TAP')), 274), (next(k for k in sorted(byid) if k.startswith('CW-B2-') and k.endswith('-TAP')), 284)):
        v = next(q for q in INFO['vents'] if q['unit'] == hb); d = V(v['drain']); hot = hb.replace('CW', 'HW'); byid[hb].toggle(); yield 12.0; a = W.get_bath(hb); jan = 'JAN' in hb
        side = unreal.Vector(0, -1, 0) if jan else (lambda s: s * (1 / max(1e-3, s.length())))(d - V(v['at']) - unreal.Vector(0, 0, d.z - v['at'][2])); view(d + (unreal.Vector(0.6 * FT, -1.5 * FT, 2.2 * FT) if jan else side * (1.3 * FT) + unreal.Vector(0.4 * FT, 0, 1.9 * FT)), d); yield 1.0; shot(f'bath_{hb}'); yield 0.4
        two = 0.0
        if hot in byid: byid[hot].toggle(); yield 8.0; two = W.get_bath(hb); byid[hot].toggle()
        byid[hb].toggle(); yield 14.0; check(f'{hb}: a pool round the strainer while it runs, gone after', 0.3 < a < 0.8 and (hot not in byid or two > a * 1.5) and W.get_bath(hb) < 0.1, f'{a:.2f}" with one, {two:.2f}" with both, {W.get_bath(hb):.2f}" after')

def pit():
    S = next(s for s in INFO['water']['sumps'] if 'FE50' in s['unit']); s = V(S['at']); src = {f['to']: f['from'] for f in INFO['feeds']}; up = src.get(S['unit'], ''); log('the pump', S['unit'], 'fed by', up)
    while up and up not in byid: up = src.get(up, '')
    if up: byid[up].toggle(); yield 0.6
    check('its pump has no current', up != '' and not P.is_fed(S['unit']), up); W.set_haste(0.0); L = lambda: W.get_places(); near = lambda c: abs(c.x - s.x) < 6 * FT and abs(c.y - s.y) < 9 * FT and c.z < El(238)
    def state(): Q = [c for c in L() if near(c)]; hole = [c for c in Q if c.z < s.z + 0.9 * FT]; rest = [c for c in Q if c.z >= s.z + 0.9 * FT]; f = lambda A: (len(A), max((c.w for c in A), default=0), max((c.z / FT + c.w for c in A), default=-99) + 302, min((c.z / FT + c.w for c in A), default=-99) + 302); return f(hole), f(rest)
    e = s + unreal.Vector(-1.0 * FT, 2.6 * FT, 6.0 * FT); tot = 0
    for n, (much, name) in enumerate(((3.0, 'hole'), (12.0, 'pit_1'), (60.0, 'pit_2'))):
        while tot < much: W.spill(s + unreal.Vector(0.3 * FT, 0.2 * FT, 1.0 * FT), 0.5); tot += 0.5; yield 0.2
        yield 6.0; h, r = state(); log(f'{tot:.0f} cu ft', 'the hole (places, deepest ft, highest surface, lowest)', [round(x, 2) for x in h], 'the pit', [round(x, 2) for x in r]); view(e, s + unreal.Vector(0, 0, 0.8 * FT)); yield 1.2; shot(f'pit_{name}'); yield 0.4
        if n == 0: check('the water stands in the little hole first', h[1] > 0.5 and r[1] < 0.15, f'{h[1]:.2f} ft; beside it {r[1]:.2f}')
        if n == 2: check('then the pit fills, one level', h[0] > 0 and r[1] > 0.3 and abs(h[2] - r[2]) < 0.15, f'{h[2]:.2f}, {r[2]:.2f}')
    if up: byid[up].toggle(); yield 6.0; check('the current back, the pump runs', W.is_pumping(S['unit'])); W.set_haste(1.0)

def plant():      # the panel's trip buttons, the smoke panel's ACK and SILENCE, a safety valve's steam: what is shut off is silent within a second
    for i in [k for k in byid if k.endswith('-TRIP')]: m = i[:-5]; on = byid[m].is_opening(); byid[i].toggle(); yield 1.5; off, back = not byid[m].is_opening(), not byid[i].is_opening(); byid[m].toggle(); yield 1.0; check(f'{i}: pushed, its main is off and the button back; the handle sets it again', on and off and back and byid[m].is_opening(), f'{on}, {off}, {back}')
    u = 'VS-S5-2'; q = max((q for q in INFO['lines'] if q['kind'] == 'duct' and q['unit'] == u), key=lambda q: len(q['pts'])); p = V(q['pts'][2]) + unreal.Vector(0, 0, -150); view(p, p + unreal.Vector(100, 0, 0)); yield 1.0; sw = 'LOS-' + u; n0 = P.count_pops()
    byid[sw].toggle(); yield 27.0; n1 = P.count_pops(); byid[sw].toggle(); yield 14.0; n2 = P.count_pops(); check('a duct gives along its length as its unit starts, not while it stands', n1 == n0 and n2 > n1 + 7, f'{n1 - n0}, {n2 - n1} of some 16')
    a = byid['FA-ACK'].get_editor_property('movers')[0].get_editor_property('at')[0]; view(a + unreal.Vector(0, 6 * FT, 0), a); yield 1.0; snd = lambda: (P.count_sounds('horn', True), P.count_sounds('panel', True)); s = [snd()]
    for i in ('FA-STATION-B6', 'FA-ACK', 'FA-SILENCE'): byid[i].toggle(); yield 1.2; s.append(snd())
    byid['FA-STATION-B6'].toggle(); yield 0.8; byid['FA-RESET'].toggle(); yield 1.8; s.append(snd()); check('ACK quiets the panel, SILENCE the horns', s[0] == (0, 0) and min(s[1]) > 0 and s[2][0] > 0 and s[2][1] == 0 and s[3] == (0, 0) == s[4], s)
    for sv in ('SV-N', 'SV-S'): q = V(next(v for v in INFO['vents'] if v['unit'] == sv)['at']); view(q + unreal.Vector(-9 * FT, 0, -1.5 * FT), q + unreal.Vector(0, 0, -2 * FT)); yield 0.8; byid[sv].toggle(); yield 2.6; n = P.count_sounds('blow', True); byid[sv].toggle(); yield 1.0; check(f'{sv}: heard while its lever is lifted, not after', n == 1 and P.count_sounds('blow', True) == 0, n)

def mirror():      # the restrooms' mirrors, shaded: what is seen in them, and what it costs beside the plain way (the picture not held to 60 a second)
    B_ = 'r.Lumen.Reflections.MaxBounces'; var = lambda: unreal.SystemLibrary.get_console_variable_int_value(B_)
    pc.set_option('view', 0); con('t.MaxFPS 0'); con('r.VSync 0'); view((0, 0, El(279)), (0, -20 * FT, El(279))); yield 4.0; far = var()
    for n, p, q in (('men', (58 * FT, -11.3 * FT, El(279.3)), (54.3 * FT, -11.3 * FT, El(278.5))), ('women', (50 * FT, -14.5 * FT, El(279.3)), (44.5 * FT, -14.5 * FT, El(277)))): view(p, q); yield 5.0; yield from pace(3.0); shot(f'mirror_{n}'); yield 1.0
    near = var(); con(B_ + ' 0'); yield 3.0; yield from pace(3.0); check('near a mirror what is bright mirrors again, at next to no cost', far == 0 and near == 3 and PACE[-2] < PACE[-1] * 1.2, f'{far}, {near}; ms a picture: the men\'s {PACE[-3]:.1f}, the women\'s {PACE[-2]:.1f}, there the plain way {PACE[-1]:.1f}')
    # v2.22.11 (the user: "cant see myself in mirrors when in first person"): on foot one's own body is in it (to be looked at: lit, its head on, nothing of it before the eyes), and gone again away from a mirror
    con(B_ + ' 3'); view((57 * FT, -12.2 * FT, El(279.4)), (54.3 * FT, -11.3 * FT, El(278.6)), False); yield 4.0; check("before the men's mirror on B3 one's own body stands there for it", pawn.in_mirror() and not pawn.is_figure_drawn()); shot('mirror_self'); yield 1.0; pawn.set_torch(True); yield 2.0; shot('mirror_self_torch'); yield 1.0; pawn.set_torch(False)
    view((0, 0, El(279.4)), (0, -20 * FT, El(279))); yield 2.0; check('and away from a mirror it is not', not pawn.in_mirror())
    con('t.MaxFPS 60'); pc.set_option('view', 0 if os.environ.get('WTC_LIT') else 1)

def body():
    pc.set_option('water3d', 1); yield 0.3; hb = 'CW-B3-JAN'; v = next(q for q in INFO['vents'] if q['unit'] == hb); d = V(v['drain']); e = d + unreal.Vector(0.7 * FT, -1.6 * FT, 2.4 * FT); view(e, d + unreal.Vector(0, 0, 0.5 * FT)); yield 1.0; yield from pace(2.0); byid[hb].toggle(); yield 7.0; yield from pace(3.0); n = W.count_parcels(); shot('body_basin'); yield 0.4; view(d + unreal.Vector(0.4 * FT, -1.4 * FT, 1.2 * FT), d + unreal.Vector(0, 0, 0.4 * FT)); yield 0.8; shot('body_basin_near'); yield 0.4
    check('the mop faucet runs as a body of water', n > 30, f'{n} parcels, the pool {W.get_bath(hb):.2f}"; a picture {PACE[-2]:.1f} then {PACE[-1]:.1f} ms'); byid[hb].toggle(); yield 1.0
    hb = 'HB-1102'; v = next(q for q in INFO['vents'] if q['unit'] == hb); a = V(v['at']); fl = El(242); view(unreal.Vector(a.x + 4 * FT, a.y + 3 * FT, fl + 4.5 * FT), unreal.Vector(a.x, a.y, fl + 0.6 * FT)); yield 1.0; byid[hb].toggle(); yield 9.0; yield from pace(3.0); n = W.count_parcels(); o = V(v['out']); g = W.get_fluid_at(); s = unreal.Vector(-o.y, o.x, 0) if abs(o.z) < 0.9 else unreal.Vector(1, 0, 0)
    for k, p in enumerate(free(g, 3.4, 3.0)[:3]): view(p, g + unreal.Vector(0, 0, 0.7 * FT)); yield 0.6; shot(f'body_bibb_{k}'); yield 0.3
    check('a hose bibb on the floor', n > 50 and W.get_volume() > 0, f'{n} parcels, {W.get_volume():.2f} cu ft lie still; {PACE[-1]:.1f} ms'); byid[hb].toggle(); yield 3.0
    # over an edge: into the deep end of F.E. 50's pit
    s = V(next(s for s in INFO['water']['sumps'] if 'FE50' in s['unit'])['at']); W.set_haste(0.0); view(s + unreal.Vector(-3 * FT, 5 * FT, 6 * FT), s + unreal.Vector(-5 * FT, 9 * FT, 0)); g0 = W.get_fluid_at(); most = 0
    for k in range(44):
        W.spill(s + unreal.Vector(0.3 * FT, 0.2 * FT, 1.0 * FT), 0.6); yield 0.25; g = W.get_fluid_at()
        if (g - g0).length() > 100 and W.count_parcels() > 300: most = max(most, W.count_parcels())
        if most and k in (26, 34, 42): p = free(g, 3.4, 2.4); view(p[k % len(p)], g + unreal.Vector(0, 0, 0.8 * FT)); yield 0.3; shot(f'body_fall_{(k - 26) // 8}'); yield 0.3
    yield from pace(2.0); check('into the hole and over its edge it falls as a body', most > 300, f'{most} parcels at the most, {W.count_falls()} falls, {PACE[-1]:.1f} ms; at {g}'); v0 = W.get_volume(); pc.set_option('water3d', 0); yield 1.0; check('switched off, nothing of it is left in the air', W.count_parcels() == 0 and W.get_volume() >= v0 - 0.3, f'{v0:.2f}, {W.get_volume():.2f} cu ft'); W.set_haste(1.0)

def hand():
    I = W.get_editor_property('items'); kind = [str(t.get_editor_property('kind')) for t in I]; fl = El(274); a = unreal.Vector(0 * FT, -30 * FT, fl); face = a + unreal.Vector(0, -10 * FT, 0)
    for what, n in (('mop', len(kind) - 1 - kind[::-1].index('mop')), ('broom', len(kind) - 1 - kind[::-1].index('broom'))):
        pawn.set_person(0); view(a + unreal.Vector(0, 0, 5.4 * FT), a + unreal.Vector(0, -4.2 * FT, 0), False); yield 0.8; W.take(n, pawn); yield 1.5; check(f'{what}: in the hand', W.held_by(pawn) == n, str(W.hand_hint(pawn))[:60]); shot(f'{what}_eyes'); yield 0.4; pawn.set_work(True)
        for k in range(4): yield 0.45; shot(f'{what}_eyes_{k}'); yield 0.15
        pawn.set_person(2); yield 1.2; shot(f'{what}_front'); yield 0.4; pawn.set_person(1); yield 1.0; shot(f'{what}_behind'); yield 0.4; pawn.set_work(False); pawn.set_person(0)
        if what == 'mop':
            view(a + unreal.Vector(0, 0, 5.4 * FT), a + unreal.Vector(0, 12 * FT, 0), False); yield 0.4; pawn.drive(1.0, 0.0, False, False, False); yield 3.0; pawn.drive(0.0, 0.0, False, False, False); yield 2.0; b, p = W.get_item_at(n), pawn.get_actor_location(); g = math.dist((b.x, b.y), (p.x, p.y)) / FT; check('its bucket comes after, five feet behind', 3.6 < g < 5.6, f'{g:.1f} ft'); pawn.set_person(1); yield 1.2; shot('mop_follow'); yield 0.4; pawn.set_person(0)
        W.put_down(pawn); yield 1.0; check(f'{what}: out of the hand again', W.held_by(pawn) < 0)

def board():      # v2.22.12: "Big Blue": its START and STOP work B6's fans, its lights follow them; dark without power; a purge key keeps a fan going in smoke; a leaf swings with its controls
    b = INFO['boards'][0]; B = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCBoard); I = b['items']; off = {p['role']: V(p['off']) for p in b['parts']}; out = V(b['out']); u = 'ACS-S5-1'; byname = lambda f: next(i for i, q in enumerate(I) if f(q))
    at = lambda i, r: V(INFO['doors'][b['leaves'][I[i]['leaf']]]['movers'][0]['at'][0]) + V(I[i]['at']) + off[r]; i = byname(lambda q: q['unit'] == u); light = lambda k: [round(B.get_light(k, p), 2) for p in range(3)]
    def push(k, r):
        p = at(k, r); e = p + out * (2.2 * FT); e.z = El(289.5); view(e, p, False); yield 1.2; want = dict(start='START', stop='STOP', key='key')[r]; cam = pc.get_editor_property('player_camera_manager'); aims = [0, -0.5, 0.5, -1, 1, -1.5, 1.5]      # (standing the eye moves by some mm: a button is 9 mm high)
        for dz in aims:
            c = cam.get_camera_location(); view(c, p + unreal.Vector(0, 0, dz), False); yield 0.4; push.hint = str(pawn.get_hint())
            if want in push.hint: break
        pawn.use(); yield 1.6
    pc.set_option('view', 0); mid = sum((at(byname(lambda q, n=n: q['leaf'] == n), 'status') for n in range(5)), V((0, 0, 0))) * 0.2; mid.z = El(287.6); view(mid + out * (9 * FT), mid); yield 5.0; shot('board'); yield 1.0; p = at(i, 'status'); view(p + out * (1.3 * FT), p); yield 4.0; shot('board_near'); yield 1.0
    l0, r0 = light(i), P.runs(u); yield from push(i, 'stop'); h1, l1, r1 = push.hint, light(i), P.runs(u); shot('board_stopped'); yield 0.6; yield from push(i, 'start'); h2, l2, r2 = push.hint, light(i), P.runs(u)
    check(f'"Big Blue": STOP stops {u}, its lights follow, START brings it back', r0 and l0[1] > 0.9 and l0[2] == 0 and not r1 and l1[1] == 0 and l1[2] > 0.5 and r2 and l2 == l0 and u in h1, f'{l0} > {l1} > {l2}; {h1!r}; {h2!r}')
    k = byname(lambda q: q['name'] == 'ACR-108-1'); s0 = B.is_on(k); yield from push(k, 'stop' if s0 else 'start'); s1 = B.is_on(k); yield from push(k, 'start' if s0 else 'stop'); check('a unit not built yet keeps its state on the panel', s0 != s1 and B.is_on(k) == s0, push.hint)
    cb = next(f['from'] for f in INFO['feeds'] if f['to'] == 'BIG-BLUE'); byid[cb].toggle(); yield 1.2; dark = light(i); on = B.is_powered(); yield from push(i, 'stop'); still = P.runs(u); byid[cb].toggle(); yield 1.0; check(f'{cb} off: all dark, its buttons dead', dark == [0, 0, 0] and not on and still and light(i) == l0 and B.is_powered(), f'{dark}, {push.hint!r}')
    q = next(q for q in INFO['alarms'] if q['unit'] == u); n = byname(lambda q: q['kind'] < 0 and u in q['purges']); w = byname(lambda q: q['unit'] == u and b['kinds'][q['kind']]['shows'] == 'detector'); calm = light(w); byid[q['id']].toggle(); yield 1.0; a = P.runs(u), light(i); alarm = light(w), P.get_smoke(u); yield from push(n, 'key'); c = P.runs(u), light(i), B.is_purging(u); yield 24.0; drawn = P.get_spill(u), P.get_smoke(u), P.runs('ACR-S5-1'); h = push.hint; yield from push(n, 'key'); e = P.runs(u)
    if byid[q['id']].is_opening(): byid[q['id']].toggle()
    yield 0.8; byid['FA-RESET'].toggle(); yield 2.0; check('smoke stops it, its key at PURGE keeps it going, back at AUTO it stands till the reset', not a[0] and a[1][2] > 0.5 and c[0] and c[2] and not e and P.runs(u) and not B.is_purging(u), f'{a} > {c} > {e}; {h!r}')
    check('its detector\'s indicator: white on line, red too in smoke, white again after the reset', calm[1] > 0.9 and calm[2] == 0 and alarm[0][2] > 0.9 and light(w) == calm, f'{calm} > {alarm[0]} > {light(w)}')
    check('the purge opens the spill, runs the return fan and draws the smoke off', alarm[1] == 1.0 and drawn[0] > 0.99 and drawn[1] < alarm[1] and drawn[2] and P.get_smoke(u) == -1.0, f'spill {drawn[0]:.2f}, smoke {alarm[1]:.2f} > {drawn[1]:.2f}')
    m = at(w, 'status'); e = m + out * (2.2 * FT); e.z = El(289.5); view(e, m, False); yield 1.6; hw = ''
    for dz in (0, -0.5, 0.5, -1, 1, -1.5, 1.5):      # (as `push`: a few mm beside it is the leaf itself, whose hint is its own)
        c = pc.get_editor_property('player_camera_manager').get_camera_location(); view(c, m + unreal.Vector(0, 0, dz), False); yield 0.4; hw = str(pawn.get_hint())
        if u in hw: break
    if u in hw: pawn.use(); yield 1.0
    check('an indicator cannot be pressed and says what it shows', u in hw and not hw.startswith('E ') and light(w) == calm, repr(hw))
    leaf = D[b['leaves'][1]]; p = V(INFO['doors'][b['leaves'][1]]['movers'][0]['at'][0]); view(p + out * (6 * FT) + unreal.Vector(0, 0, 4.5 * FT), p + unreal.Vector(0, 0, 3.6 * FT)); yield 0.5; leaf.toggle(); yield 3.0; shot('board_open'); yield 0.8; o = leaf.get_open(); leaf.toggle(); yield 3.0; check('its leaf swings open and shut', o > 0.99 and leaf.get_open() < 0.01, f'{o:.2f}')
    pc.set_option('view', 0 if os.environ.get('WTC_LIT') else 1)

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 0 if os.environ.get('WTC_LIT') else 1); pawn.drive(0.0, 0.0, False, False, False); yield 5.0
    for n, f in (('lift', lift5), ('bath', bath), ('pit', pit), ('plant', plant), ('body', body), ('hand', hand), ('mirror', mirror), ('board', board)):
        if not ONLY or n in ONLY: yield from f()
G = steps(); W_ = {'until': time.time()}
def tick(dt):
    if time.time() < W_['until']: return
    try: W_['until'] = time.time() + next(G)
    except StopIteration: unreal.unregister_slate_post_tick_callback(H); end()
    except Exception as e: import traceback; log('FAIL', repr(e), traceback.format_exc()[-600:]); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end():
    d = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir()); time.sleep(1); got = sorted((f for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, n in zip(got, shots): shutil.move(f, os.path.join(SHOTS, n + '.png'))
    log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60'); H = unreal.register_slate_post_tick_callback(tick)
