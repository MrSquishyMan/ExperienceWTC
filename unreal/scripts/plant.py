"""v2.17.0: the plant tried in the game window (python unreal/run.py plant): valves standing open to begin with, every seventh and the first of each system: the body looks at the
wheel, the hint names what it is and how it stands, E shuts it, Saved/Plant/log.csv and state.json say so, E opens it again; every fan's wheel turns, is off while the
mechanical system is off in the Options, and comes back; the dust at the grilles near the body is drawn, far off not.  unreal/import/plant_log.txt, shots/plant.
"""
import glob, json, math, os, re, shutil, time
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

ONLY = os.environ.get('WTC_ONLY', '')
def stand(a, x, dist=(2.4, 1.7, 3.2)):
    """places before a wheel or a lever from which E reaches it (the ray of AWTCCharacter::InView: 'visibility', simple shapes), those nearest to its axis first; beyond the hand's 7 ft with the pole (a detector: nothing nearer in the way)"""
    mine = {q for m in a.get_editor_property('movers') for q in m.get_editor_property('pieces')}; way = []
    for h in range(0, 360, 30):
        for e in (-50, -25, 0, 25, 50): c = math.cos(math.radians(e)); way.append((c * math.cos(math.radians(h)), c * math.sin(math.radians(h)), math.sin(math.radians(e))))
    way += [(0, 0, 1), (0, 0, -1), tuple(x), tuple(-c for c in x)]; way.sort(key=lambda w: -(abs(sum(w[k] * x[k] for k in range(3))) - 0.15 * abs(w[2])))
    for to in [(c.x, c.y, c.z) for c in (q.get_actor_bounds(False)[0] for q in list(mine)[:3])]:
        for far in dist:
            for w in way:
                q = [to[k] + w[k] * far * FT for k in range(3)]
                def hit(dz):
                    r = unreal.SystemLibrary.line_trace_single(world, unreal.Vector(q[0], q[1], q[2] + dz), unreal.Vector(*[q[k] - w[k] * (min(far + 1.0, 14.5)) * FT + (dz if k == 2 else 0) for k in range(3)]), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [pawn], unreal.DrawDebugTrace.NONE, True)
                    return r is not None and r.to_tuple()[9] in mine
                if hit(0) and (hit(-2.0) or far == dist[-1]): yield q, to

def aim(q, to, n=3):
    """the eye at q, looking at `to`, held until the game has drawn n pictures of it (E and its hint go by the last picture's view)"""
    pawn.set_god(True); pawn.set_eye_at(V3(q), look(V3(q), V3(to))); f0 = unreal.SystemLibrary.get_frame_count()
    while unreal.SystemLibrary.get_frame_count() - f0 < n: yield 0.01
def hint_at(q, to):
    """flying the body is offered nothing: on its feet for one picture, in which the hint is worked out, before it has sunk; then back at its place (v2.19.13: up to three times over while it says nothing, each from
    its place anew: one picture was now and then too early, and waiting longer on its feet the body sank and was offered what E, from the place itself, then missed)"""
    for _ in range(3):
        yield from aim(q, to); pawn.set_god(False); f0 = unreal.SystemLibrary.get_frame_count()
        while unreal.SystemLibrary.get_frame_count() - f0 < 1: yield 0.0
        h = pawn.get_hint(); yield from aim(q, to)
        if h: break
    return h

def panel(P, D):   # v2.19.13: its keys and its display
    byid = {d['plant']['id']: D[i] for i, d in enumerate(S['doors']) if d.get('plant')}
    sc = lambda: [str(q) for q in P.get_screen('')]; press_ = lambda k: byid['FA-KEY-' + k].toggle(); s0 = sc(); q = next(q['id'] for q in S['alarms']); num = ''.join(c for c in q if c.isdigit()).lstrip('0')
    for c in num: press_(c); yield 1.0
    s1 = sc(); press_('ENTER'); yield 1.0; s2 = sc(); press_('CLEAR'); yield 1.0; byid[q].toggle(); yield 1.0; s3 = sc(); byid['FA-RESET'].toggle(); yield 1.6; s4 = sc()
    check("the panel's keys and display: a device is typed and looked up, an alarm shown, RESET clears it", s0[1] == 'SYSTEM NORMAL' and num in s1[1] and q in s2[0] and s3[0].startswith('ALARM 1 OF 1') and q in s3[1] and s4 == s0, f'{s0} > {s1} > {s2} > {s3}')

def rundown(P, u):
    pc.set_option('work.mechanical', 0); yield 6.0; v = P.get_speed(u); runs = P.runs(u); yield 21.0; v1 = P.get_speed(u); pc.set_option('work.mechanical', 1); yield 12.0
    check('the mechanical system off: they run down, and on: they come back', not runs and 0.4 < v < 0.9 and v1 < 0.001 and P.get_speed(u) > 0.99, f'{v:.2f}, {v1:.2f}, {P.get_speed(u):.2f}')

def water(P):
    """v2.20.15: a sprinkler head looked at from the floor and set off with E: water while its riser's valve is open, on the floor of its own room; shut off, it dries; a hose bibb's water (WTC_ONLY=water: this alone)"""
    W = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCWater); H = W.get_editor_property('heads'); D = {d['plant']['id']: i for i, d in enumerate(info) if d.get('plant')}; doors = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    check('the sprinkler heads are in the game', len(H) == len(S['heads']) > 300, len(H)); at = [h.get_editor_property('at') for h in H]; lost, tried = [], list(range(0, len(H), 25))
    for k in tried:
        a, got = at[k], False
        for n in range(8):
            q = (a.x + 2.5 * FT * math.cos(n * math.pi / 4), a.y + 2.5 * FT * math.sin(n * math.pi / 4), a.z - 2.6 * FT); h = yield from hint_at(q, (a.x, a.y, a.z))
            if 'sprinkler head' in h:
                pawn.use(); yield 0.15
                if W.is_set_off(k): got = True; pawn.use(); yield 0.15; break
        if not got:   # (v2.22.9: a pit's heads are on its wall, 2 ft over its floor: from 2.6 ft under them one looked through that floor; so from where one stands: on the floor beside it, the eye 5.4 ft up)
            o = H[k].get_editor_property('out'); side = abs(o.z) < 0.5; s = unreal.Vector(-o.y, o.x, 0)
            for n in range(8):
                f = unreal.Vector(a.x, a.y, a.z) + (o * (1.9 * FT) + s * ((n - 3.5) * 0.35 * FT) if side else unreal.Vector(2.5 * FT * math.cos(n * math.pi / 4), 2.5 * FT * math.sin(n * math.pi / 4), -0.5 * FT))
                g = unreal.SystemLibrary.line_trace_single(world, f, f - unreal.Vector(0, 0, 12 * FT), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, True, [pawn], unreal.DrawDebugTrace.NONE, True)
                if not g: continue
                e = g.to_tuple()[4]; q = (f.x, f.y, e.z + 5.4 * FT); yield from aim(q, (a.x, a.y, a.z)); pawn.set_god(False); yield 0.35; h = pawn.get_hint()
                if 'sprinkler head' in h:
                    pawn.use(); yield 0.15
                    if W.is_set_off(k): got = True; pawn.use(); yield 0.15; break
        for o in range(len(H)):
            if W.is_set_off(o): W.use(o)
        if not got: lost.append(k)
    check('they are found from the floor and E sets them off', len(lost) <= 2, f'{len(tried) - len(lost)} of {len(tried)}; not: {lost}')
    # v2.20.18 (the user: "drop ceiling type of sprinkler head should have the cover that falls in heat and then the head that pops out when hot enough"): the concealed ones
    C = [k for k in range(len(H)) if len(H[k].get_editor_property('pieces'))]; k = min(C, key=lambda k: abs(at[k].y)); part = lambda n: W.get_part_at(k, n); lying = lambda: H[k].get_editor_property('land').z
    check('the ceilings\' heads are concealed ones, each with its cover, link and deflector', len(C) == sum(1 for h in S['heads'] if h['roles']) > 0 and all({str(r) for r in H[k].get_editor_property('roles')} == {'cover', 'link', 'drop'} for k in C), len(C)); c0, d0 = part('cover'), part('drop'); e = at[k] + unreal.Vector(2.2 * FT, 1.6 * FT, -1.9 * FT); pc.set_option('view', 0); pawn.set_eye_at(e, look(e, at[k])); yield 1.5; shot('lid_shut'); yield 0.6
    W.use(k); yield 0.3; c1, r1 = part('cover'), W.runs(k); shot('lid_falls'); yield 1.5; c2, d2, r2 = part('cover'), part('drop'), W.runs(k); shot('lid_runs'); yield 0.6; fl = W.get_editor_property('heads')[k].get_editor_property('land').z; W.use(k); yield 0.4; c3, d3 = part('cover'), part('drop'); shot('lid_new'); yield 0.6; pc.set_option('view', 1)
    check('set off: its cover falls to the floor, the deflector drops, then water comes; a new head is whole', c1.z < c0.z - 5 and not r1 and r2 and abs(c2.z - fl) < 0.5 * FT and c2.z < c0.z - 6 * FT and abs(d0.z - d2.z - 2.25) < 0.05 and (c3 - c0).length() < 0.01 and (d3 - d0).length() < 0.01, f'cover {c0.z / FT + 302:.2f} > {c1.z / FT + 302:.2f} > {c2.z / FT + 302:.2f}; deflector down {d0.z - d2.z:.2f} cm; water {r1}, {r2}')
    k = min(range(len(H)), key=lambda k: abs(at[k].x / FT + 60) + abs(at[k].y / FT - 45)); n, a = f'head {k}', at[k]; v = doors[D[str(H[k].get_editor_property('needs')[0])]]
    v.toggle(); yield 7.0; w0 = W.get_volume(); W.use(k); yield 2.0; check("its riser's valve shut: no water", not W.runs(k) and W.get_volume() <= w0, f'{w0:.3f}, {W.get_volume():.3f} cu ft');   # (the heads tried before have left their drops)
    v.toggle(); pc.set_option('view', 0); e = a + unreal.Vector(11 * FT, 7 * FT, -3.4 * FT); pawn.set_eye_at(e, look(e, a + unreal.Vector(0, 0, -7 * FT))); yield 7.0; a1 = W.get_area(n); shot('water_first'); yield 8.0; a2 = W.get_area(n); check('water runs and spreads over the floor', W.runs(k) and 0 < a1 < a2, f'{a1:.0f}, {a2:.0f} sq ft')
    pc.set_option('view', 0); e = a + unreal.Vector(11 * FT, 7 * FT, -3.4 * FT); pawn.set_eye_at(e, look(e, a + unreal.Vector(0, 0, -6 * FT))); yield 12.0; shot('water_head'); yield 1.0; e = a + unreal.Vector(16 * FT, 10 * FT, -5 * FT); pawn.set_eye_at(e, look(e, a + unreal.Vector(0, 0, -9 * FT))); yield 5.0; shot('water_floor'); yield 1.0
    # walking through it: rings and a splash at every step
    r0 = W.count_rings(); land = H[k].get_editor_property('land'); p = [q for q in W.get_places() if math.hypot(q.x - a.x, q.y - a.y) < 8 * FT]; q = min(p, key=lambda c: math.hypot(c.x - land.x, c.y - land.y)); pawn.set_eye_at(unreal.Vector(q.x, q.y, q.z + 5.6 * FT), unreal.Rotator(0, -35, 0)); pawn.set_god(False); yield 0.8
    for s in range(6): pawn.drive(0.8 if s % 2 else -0.8, 0.25, False, False, False); yield 1.1
    pawn.drive(0, 0, False, False, False); yield 0.2; shot('water_wade'); check('a foot in it makes rings', W.count_rings() > r0 + 3, f'{r0}, {W.count_rings()}'); pawn.set_god(True); W.use(k); v1 = W.get_volume()
    # the raised end of the corridor: it pools up there and runs down the ramp; the door shut holds it
    q = min((n for n in range(len(H)) if abs(at[n].x) < 3 * FT and -106 * FT < at[n].y < -95 * FT and -38 * FT < at[n].z < -26 * FT), key=lambda n: at[n].y); W.use(q); yield 20.0; C = [c for c in W.get_places() if abs(c.x) < 6 * FT and c.y < -60 * FT]; up = [c for c in C if c.z > -37.7 * FT]; check('it pools on the raised corridor', len(up) > 40, f'{len(up)} of {len(C)}')
    e = unreal.Vector(1 * FT, -84 * FT, -32.6 * FT); pawn.set_eye_at(e, look(e, unreal.Vector(0, -99 * FT, -37.6 * FT))); yield 45.0; shot('water_ramp'); yield 1.0; C = [c for c in W.get_places() if abs(c.x) < 6 * FT and c.y < -60 * FT]; low = [c for c in C if c.y > -81 * FT]; check('and runs down the ramp to its foot', len(low) > 10, f'{len(low)}'); W.use(q)
    # F.E. 50's shaft: its own head: the water falls to the pit, stands there and the sump pump starts by its float
    q = next(n for n in range(len(H)) if 'F.E. 50' in str(H[n].get_editor_property('label'))); W.use(q); e = at[q] + unreal.Vector(-1 * FT, 4 * FT, 1 * FT); ran = False
    for s in range(60):
        yield 1.0; ran = ran or W.is_pumping('RUN-SUMP-FE50')
        if s == 20: z = H[q].get_editor_property('land').z; e = unreal.Vector(at[q].x - 1 * FT, at[q].y + 5 * FT, -302 * FT + 234 * FT); pawn.set_eye_at(e, look(e, unreal.Vector(at[q].x - 3 * FT, at[q].y + 1 * FT, -75 * FT)))
        if s == 26: shot('water_pit')
        if s == 30: W.spill(unreal.Vector(at[q].x - 3 * FT, at[q].y + 1 * FT, H[q].get_editor_property('land').z + 3), 3.0)      # (its head alone, 25 gpm, takes 95 s to bring the pit up to the float, 1 1/4": the rest poured in)
        if ran and s > 28: break
    low = [c for c in W.get_places() if abs(c.x - at[q].x) < 9 * FT and abs(c.y - at[q].y) < 12 * FT and c.z < -66 * FT]; check("in F.E. 50's shaft the water falls into the pit", len(low) > 20, len(low)); near = [(round(math.dist((c.x, c.y), (-149.2, -6.3)) / FT, 1), round((c.z + 2321.56) / FT, 2), round(c.w, 3)) for c in low]; check('and its sump pump starts by itself', ran, f"after {s} s; fed: {P.is_fed('RUN-SUMP-FE50')}; how far from it, how much over it and how deep: nearest {sorted(near)[:4]}, deepest {sorted(near, key=lambda c: -c[2])[:3]}, {sum(c[2] for c in near) * 0.25:.1f} cu ft there"); W.use(q)
    b = next(i for i in D if i.startswith('HB-')); vt = next(x for x in P.get_editor_property('vents') if str(x.get_editor_property('unit')) == b).get_editor_property('at'); doors[D[b]].toggle(); yield 15.0; e = vt + unreal.Vector(5 * FT, 5 * FT, 1 * FT); pawn.set_eye_at(e, look(e, vt + unreal.Vector(0, 0, -2 * FT))); yield 4.0
    check("a hose bibb's water spreads", W.get_area(b) > 5, f'{b} {W.get_area(b):.0f} sq ft'); shot('water_bibb'); yield 1.0; doors[D[b]].toggle(); yield 2.0; v3 = W.get_volume(); yield 12.0; v4 = W.get_volume(); check('shut off, the water stays: indoors a puddle takes its time', v4 > 0.93 * v3, f'{v3:.2f}, {v4:.2f} cu ft'); W.set_haste(9000.0); yield 25.0; W.set_haste(1.0); check('and dries in the end (two days and a half of it in 25 seconds: half a foot in a pit is the last)', W.get_area('') == 0, f"{W.get_area('')}, {W.get_volume():.4f}"); pc.set_option('view', 1)

def hand():
    """v2.20.16: what one takes in hand (WTC_ONLY=hand: this alone, a minute): the extinguisher's nozzle goes where one looks and its water lands there; the mop takes up what it can hold, must be wrung out in its bucket, which follows"""
    W = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCWater); I = W.get_editor_property('items'); kinds = [str(t.get_editor_property('kind')) for t in I]; m = kinds.index('mop'); x = next(n for n, t in enumerate(I) if kinds[n] == 'extinguisher' and 'Stairway B, B4' in str(t.get_editor_property('name'))); check('extinguishers and the mop are there', kinds.count('extinguisher') == 18 and kinds.count('mop') == kinds.count('broom') == 3 and len(I) == 24, kinds); pc.set_option('view', 0)
    e = unreal.Vector(58 * FT, 0, -32.6 * FT); fl = -38 * FT; W.take(x, pawn); pawn.set_eye_at(e, unreal.Rotator(0, -30, 180)); yield 2.5; shot('hand_ext'); yield 0.6; off = []
    for yaw, pitch in ((180, -30), (166, -24), (196, -38)):
        pawn.set_eye_at(e, unreal.Rotator(0, pitch, yaw)); pawn.set_work(True); yield 1.2; j = W.get_jet_end(); r = math.radians(yaw); far = (e.z - fl) / math.tan(math.radians(-pitch)); off.append(round(math.dist((j.x, j.y), (e.x + far * math.cos(r), e.y + far * math.sin(r))) / FT, 2))
    shot('hand_spray'); yield 1.6; pawn.set_work(False); check('its water lands where one looks (ft off, three ways)', max(off) < 1.2, off); check('and it is used up as it runs', W.held_by(pawn) == x and W.get_left(x) < 2.4, f'{W.get_left(x):.2f} gal left')
    pawn.set_eye_at(unreal.Vector(58 * FT, 9 * FT, -32.6 * FT), unreal.Rotator(0, -30, 90)); yield 0.3; pawn.use(); yield 0.4; g = W.get_item_at(x); check('E sets it down on the floor', W.held_by(pawn) < 0 and abs(g.z - fl) < 6, f'{g.z / FT:.2f}')
    # the mop: a puddle of six gallons
    c = unreal.Vector(52 * FT, 0, fl + 3); e = unreal.Vector(56 * FT, 0, -32.6 * FT); W.spill(c, 0.85); yield 2.5; a0, v0 = W.get_area(''), W.get_volume(); W.take(m, pawn); pawn.set_eye_at(e, look(e, unreal.Vector(52.6 * FT, 0, fl))); yield 1.5; shot('hand_mop'); yield 0.6; pawn.set_work(True); n = 0
    while W.get_soak(m) < 1.34 and n < 50: yield 0.5; n += 1; pawn.set_eye_at(e, look(e, unreal.Vector((52.2 + 1.7 * math.sin(n * 0.6)) * FT, 2.2 * math.cos(n * 0.4) * FT, fl)))
    s1, v1 = W.get_soak(m), W.get_volume(); yield 2.0; v2 = W.get_volume(); check('the mop takes water up until it is full', s1 > 1.34 and v1 < v0 - 0.14 and v2 > v1 - 0.02, f'{n / 2:.0f} s, {s1:.2f} gal; {v0:.2f}, {v1:.2f}, {v2:.2f} cu ft'); pawn.set_work(False); h = str(W.hand_hint(pawn)); check('and says so', 'wring' in h.lower(), h)
    l0 = W.get_bucket(m); b0 = W.get_item_at(m); u = b0 + unreal.Vector(0, 0, 1.4 * FT); pawn.set_eye_at(unreal.Vector(b0.x + 3.2 * FT, b0.y + 1.2 * FT, -32.6 * FT), look(unreal.Vector(b0.x + 3.2 * FT, b0.y + 1.2 * FT, -32.6 * FT), u)); yield 0.4; W.take(m, pawn); yield 0.75; shot('hand_wring'); yield 2.2; check('wrung out over its bucket: the water is in it', W.get_soak(m) < 0.1 and W.get_bucket(m) > l0 + 1.2, f'{W.get_soak(m):.2f}, {l0:.2f} -> {W.get_bucket(m):.2f} gal')
    # it follows: twenty feet on foot
    pawn.set_eye_at(unreal.Vector(58 * FT, 0, -32.6 * FT), unreal.Rotator(0, -10, 180)); yield 1.0; pawn.set_god(False); p0 = pawn.get_actor_location(); far = []
    for _ in range(8): pawn.drive(1.0, 0.0, False, False, False); yield 0.5; p, q = pawn.get_actor_location(), W.get_item_at(m); far.append(round(math.dist((p.x, p.y), (q.x, q.y)) / FT, 1))
    pawn.drive(0, 0, False, False, False); yield 0.6; p = pawn.get_actor_location(); went = math.dist((p.x, p.y), (p0.x, p0.y)) / FT; pawn.set_god(True); q = W.get_item_at(m); check('the bucket rolls after one', went > 14 and max(far[2:]) < 7.0 and abs(q.z - fl) < 3, f'{went:.0f} ft gone; behind by {far}')
    e = unreal.Vector(p.x, p.y, -32.6 * FT); pawn.set_eye_at(e, look(e, unreal.Vector(q.x, q.y, fl + 1.2 * FT))); yield 0.3; shot('hand_bucket'); yield 0.6
    # v2.20.18 (the user: "it would be nice if the player had to actually dump the mop bucket instead of just placing it back"): put back it stays as full as it is; at the mop basin E pours it out
    hm = I[m].get_editor_property('home'); e = hm + unreal.Vector(0.5 * FT, -3.6 * FT, 5.4 * FT); l1 = W.get_bucket(m); pawn.set_eye_at(e, look(e, hm + unreal.Vector(0, 0, 1.6 * FT))); yield 0.6; W.put_down(pawn); yield 1.0; shot('hand_home'); yield 0.6; check('put back in the closet, the bucket is as full as it was', (W.get_item_at(m) - hm).length() < 1 and abs(W.get_bucket(m) - l1) < 0.01, f'{l1:.2f}, {W.get_bucket(m):.2f} gal')
    W.take(m, pawn); bs = hm + I[m].get_editor_property('marks')['basin']; e = unreal.Vector(bs.x + 2.7 * FT, bs.y + 0.5 * FT, hm.z + 5.4 * FT); pawn.set_eye_at(e, look(e, bs)); yield 1.2; pawn.set_god(False); yield 0.2; h = str(pawn.get_hint()); pawn.set_god(True); pawn.set_eye_at(e, look(e, bs)); yield 0.1; pawn.use(); yield 0.7; go = W.is_pouring(m); yield 1.2; shot('hand_pour'); yield 0.1; half = W.get_bucket(m); yield 0.6; pc.set_option('view', 0); yield 2.2
    check('at the mop basin E pours it out: lifted, tilted, empty, down again', 'pour the bucket out' in h and go and 0 < half < l1 and W.get_bucket(m) == 0 and not W.is_pouring(m) and W.held_by(pawn) == m, f'{h!r}; {l1:.2f} > {half:.2f} > {W.get_bucket(m):.2f} gal')
    e = hm + unreal.Vector(0.5 * FT, -3.6 * FT, 5.4 * FT); pawn.set_eye_at(e, look(e, hm + unreal.Vector(0, 0, 1.6 * FT))); yield 0.6; W.put_down(pawn); yield 0.5; check('and home it stands empty', W.held_by(pawn) < 0 and (W.get_item_at(m) - hm).length() < 1 and W.get_bucket(m) == 0, f'{W.get_bucket(m):.2f} gal')
    # footsteps: one outline and one ring from each
    W.spill(unreal.Vector(52 * FT, 0, fl + 3), 6.0); yield 5.0; pawn.set_eye_at(unreal.Vector(56 * FT, 0, -32.6 * FT), unreal.Rotator(0, -42, 180)); pawn.set_god(False); yield 0.4; r0 = W.count_rings(); p0 = pawn.get_actor_location()
    for k in range(5): pawn.drive(0.8, 0.0, False, False, False); yield 0.5; (shot('hand_step') if k == 1 else None)
    shot('hand_wade'); yield 0.2; pawn.drive(0, 0, False, False, False); p = pawn.get_actor_location(); went = math.dist((p.x, p.y), (p0.x, p0.y)) / FT; n = W.count_rings() - r0; pawn.set_god(True); check('one ring from each footstep, no more', 0.55 < n / max(went / 2.4, 1) < 1.6, f'{n} in {went:.1f} ft'); yield 0.4
    W.set_haste(3000.0); yield 15.0; W.set_haste(1.0); pc.set_option('view', 1)

def steps():
    pc.explore(); pc.set_mouse_free(True); pc.set_option('view', 1); pawn.drive(0.0, 0.0, False, False, False); pawn.set_god(True); yield 6.0   # (v2.20.16: driven from the start: a key pressed while the test window has the keyboard once set a sprinkler off)
    P = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCPlant); D = {d.get_editor_property('index'): d for d in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
    if ONLY in ('', 'hand'): yield from hand()
    if ONLY in ('', 'water'): yield from water(P)
    bad = sorted({l.split('[AssetLog] ')[-1][:90] for l in open(os.path.join(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_log_dir()), 'WTC1.log'), encoding='utf-8', errors='replace') if 'Failed to compile Material' in l}); check('every material the game shows compiles', not bad, bad[:5])
    if ONLY in ('water', 'hand'): return
    items = [(i, d) for i, d in enumerate(info) if d.get('plant')]; ids = [d['plant']['id'] for _, d in items]
    check('every valve has a name of its own', len(set(ids)) == len(ids), f'{len(ids)}')
    st = dict(q.rsplit('=', 1) for q in P.get_states()); wrong = [d['plant']['id'] for _, d in items if st.get(d['plant']['id']) != ('open' if d['plant']['normal'] else 'shut')]
    check('all stand as they should to begin with', not wrong and len(st) == len(ids), f'{len(st)}; {wrong[:6]}')
    seen, pick = set(), []
    items_all, items = items, [(i, d) for i, d in items if d['plant']['system'] not in ('FA', 'SET')]   # (the fire alarm's own have their own trial, below)
    leaves = [D[i] for i, d in enumerate(info) if d['label'].startswith('panel door')]
    for a in leaves: a.toggle()
    yield 2.0
    for k, (i, d) in enumerate(items):
        if d['plant']['kind'] in ('start', 'stop', 'trip'): continue   # (theirs is below)
        if re.search(ONLY, d['plant']['id']) if ONLY else k % 7 == 0 or d['plant']['system'] not in seen: pick.append((i, d))   # (WTC_ONLY=<words of the name>: those alone; the full run counts)
        seen.add(d['plant']['system'])
    unreached = []
    for n, (i, d) in enumerate(pick):
        a, p, x, pid = D[i], d['movers'][0]['at'][0], d['valve']['axis'], d['plant']['id']; w = a.get_editor_property('movers')[0].get_editor_property('pieces')[0]; first = d['plant']['normal']
        # (v2.17.3: a place to stand is found with the game's own line of sight, the nearest to its axis first, and held by an inch: the body sinks a little while the hint is read)
        hint = ''; found = 0
        for q, to in stand(a, x):
            found += 1; hint = yield from hint_at(q, to)   # (flying it offers no hint)
            if d['label'] in hint or found == (90 if ONLY else 12): break
        # (v2.22.12: a switch's lever is 1 cm wide: seen on its edge while the body sank, missed by E from the place itself: then from the next place, as one steps aside)
        def press():
            if pawn.use() or a.get_open() not in (0.0, 1.0): return
            for k3, (q, to) in enumerate(stand(a, x)):
                h = yield from hint_at(q, to)
                if (d['label'] in h and pawn.use()) or k3 > 60: return
        if d['label'] not in hint: unreached.append(pid); log('     ', pid, 'not looked at:', repr(hint), f'({found} places tried)'); continue
        if n < 6: shot(f'valve_{n}'); yield 0.4
        # (v2.17.3: waited by the game's own clock: a stall of the picture is no fault of the valve)
        now = lambda: unreal.GameplayStatics.get_time_seconds(world); sw = d['plant']['kind'] != 'valve' or pid.startswith('SV-'); r0, l0 = w.get_actor_rotation(), len(lines()); yield from press(); t_ = now(); yield 0.09 if sw else 0.05 if pid.endswith(('-TAP', '-FLUSH')) else 0.4; mid = a.get_open(); over = pid.endswith(('-TAP', '-FLUSH')) and now() - t_ > 0.15; spun = w.get_actor_rotation() != r0
        while now() - t_ < (1.0 if sw else 6.0) and (sw or abs(a.get_open() - (0.0 if first else 1.0)) > 1e-3): yield 0.1
        yield 0.4
        turned = spun or w.get_actor_rotation() != r0; o1, s1, l1 = a.get_open(), state(pid), lines()
        if sw:   # (a lever stands elsewhere once it is over: looked at again)
            back = 'no place found'
            for k2, (q, to) in enumerate(stand(a, x)):
                back = yield from hint_at(q, to)
                if d['label'] in back or k2 > 40: break
            if d['label'] not in back: log('     ', pid, 'turned, then not looked at again:', repr(back))
        yield from press(); t_ = now()
        while now() - t_ < (1.0 if sw else 6.0) and (sw or abs(a.get_open() - (1.0 if first else 0.0)) > 1e-3): yield 0.1
        yield 0.4
        o2, s2, l2 = a.get_open(), state(pid), lines()
        e = 1.0 if first else 0.0
        check(f'{pid}: E turns it, it is written down, E turns it back', turned and (sw or over or (0.005 if pid.endswith(('-TAP', '-FLUSH')) else 0.05) < mid < 0.95) and abs(o1 - (1 - e)) < 1e-3 and abs(o2 - e) < 1e-3 and s1 == (not first) and s2 == first and len(l1) == l0 + 1 and len(l2) == l0 + 2 and pid in l1[-1], f'{hint!r} {e:.0f} > {mid:.2f} > {o1:.2f} > {o2:.2f}, state {s1}/{s2}, log {l0} > {len(l1)} > {len(l2)}: {l2[-1] if l2 else ""}')
        if pid.endswith('-FLUSH'):   # (v2.21.9: and left alone it shuts by itself, some three seconds on)
            pawn.use(); yield 1.5; up = a.get_open(); t_ = now()
            while now() - t_ < 6.0 and a.get_open() > 1e-3: yield 0.1
            check(f'{pid}: left alone it shuts by itself', up > 0.95 and a.get_open() < 1e-3 and state(pid) == first, f'{up:.2f} > {a.get_open():.2f}, {now() - t_ + 1.5:.1f} s after E')
        if a.is_opening() != first: a.toggle(); yield 1.0 if sw else 6.0   # (a fault here is not carried into what comes after)
    check('the wheels can be looked at from beside them', len(unreached) <= len(pick) // 5, f'{len(pick) - len(unreached)} of {len(pick)}; not: {unreached}')
    if ONLY:   # (those alone; and what v2.19.13 changed: the panel's display, seen too, the fans' run-down)
        cab = next(D[i] for i, d in enumerate(info) if d['label'].endswith('cabinet XNET-1')); e = unreal.Vector(37.45 * FT, -98.6 * FT, (247.5 - 302) * FT); t = unreal.Vector(37.45 * FT, -101.6 * FT, (247.25 - 302) * FT); pawn.set_eye_at(e, unreal.MathLibrary.find_look_at_rotation(e, t)); yield 1.0; cab.toggle() if not cab.is_opening() else None; yield 3.0; con('fov 40')
        for v in (1, 0): pc.set_option('view', v); yield 5.0; shot(f'panel_display_{v}'); yield 1.0
        con('fov 90'); worst = []   # (the user, 20: Unreal's warning outside, its stored light good for EV -6 to 14 now: DefaultEngine.ini)
        for x, y, z, tx, ty in ((-300, 100, 330, 0, 0), (-300, 100, 330, -900, 700), (0, 400, 420, 600, 1200)):
            e = unreal.Vector(x * FT, y * FT, (z - 302) * FT); pawn.set_eye_at(e, unreal.MathLibrary.find_look_at_rotation(e, unreal.Vector(tx * FT, ty * FT, e.z))); yield 5.0; worst.append(round(pc.get_exposure().x, 2))
        cv = unreal.SystemLibrary.get_console_variable_float_value('r.EyeAdaptation.CachedLightingPreExposure'); check('outside the exposure stays in what the stored light is good for', cv == 6 and max(worst) < cv + 8 and min(worst) > cv - 12, f'EV100 {worst}, good for {cv - 12:.0f} to {cv + 8:.0f}')
        pc.set_option('view', 1); yield from panel(P, D); yield from rundown(P, 'VS-S5-1'); return

    for a in leaves: a.toggle()
    items = items_all
    # v2.17.2: what feeds what: a motor's lock-out, its unit of the control centre, the centre's main, a lighting circuit's breaker, a panel's main, a casing's own switch
    byid = {d['plant']['id']: D[i] for i, d in items}; feeds = {f['to']: f['from'] for f in S.get('feeds', [])}; units_ = sorted({str(r.get_editor_property('unit')) for r in P.get_editor_property('rotors')})
    def chain(u):
        L = []
        while u in feeds and len(L) < 20: u = feeds[u]; L.append(u)
        return L
    # (v2.19.14: PATH's hang on PATH's own control center, MCC-ME-S5, that one on F-SNA-1)
    PATH = {'VS-S5-S11', 'ACS-S5-S6', 'ACS-S5-S7', 'ACR-S5-S6', 'ACR-S5-S7', 'FP-S5-S1W', 'FP-S5-S1E', 'FP-S5-S2', 'FP-S5-S3'}; lone = [u for u in units_ if len(chain(u)) < 3 or ('MCC-ME-S5' in ' '.join(chain(u))) != (u in PATH)]
    check("every machine is fed through its lock-out, its unit and its bus, PATH's from PATH's own center", not lone and PATH <= set(units_) and all(chain(u)[-1] == 'F-SNA-1' for u in PATH), f'{len(units_)} machines; not: {lone}; {chain("VS-S5-S11")}')
    kind = {d['plant']['id']: d['plant']['kind'] for _, d in items}
    def switch(i): byid[i[:-4] + 'START' if kind[i] == 'stop' and not byid[i].is_opening() else i].toggle()   # (a STOP pressed in comes out by its START)
    for u in ('VS-S5-1', 'ACS-S5-5', 'FP-S5-2', 'ACS-S5-S6'):
        c = chain(u)
        for i in [q for q in c if q in byid]: switch(i); yield 0.6; off = P.runs(u); others = sum(P.runs(o) for o in units_); switch(i); yield 0.6; check(f'{i} off: {u} stands, and on again', not off and P.runs(u), f'{others} of {len(units_)} others run meanwhile')
    # v2.21.11 (the user: "push to trip in the electrical panels does not work"): the button throws its main and springs back; the main's own handle sets it again
    trips = [i for i in kind if kind[i] == 'trip']
    for i in trips: m = i[:-5]; on = byid[m].is_opening(); byid[i].toggle(); yield 1.5; off, back = not byid[m].is_opening(), not byid[i].is_opening(); byid[m].toggle(); yield 1.0; check(f'{i}: pushed, its main is off and the button back; the handle sets it again', on and off and back and byid[m].is_opening(), f'{on}, {off}, {back}')
    check('there are buttons to trip', len(trips) > 0, len(trips))
    for i, lit in (('LPC-9', 'LPC-9'), ('LPC-MAIN', 'LPC-2'), ('ERPCSL5A-6', 'ERPCSL5A-6'), ('MCC-MN-S5-LP-8', 'MCC-MN-S5-LP-8'), ('MCC-MS-S5-LP', 'MCC-MS-S5-LP-8'), ('MCC-ME-S5-LP', 'MCC-ME-S5-LP-2')):
        a0 = P.count_lamps(lit, True); switch(i); yield 0.6; dark = P.count_lamps(lit, True); shot(f'dark_{i}'); yield 0.4; switch(i); yield 0.6; check(f'{i} off: the lamps of {lit} are dark, and on again', a0 > 0 and dark == 0 and P.count_lamps(lit, True) == a0, f'{a0} > {dark} > {P.count_lamps(lit, True)}')
    for i in ('SW-CL-VS-S5-1', 'SW-CL-ACS-S5-5', 'SW-CL-ACS-S5-S7'):
        c = i[3:]; a0 = P.count_lamps(c, True); switch(i); yield 0.6; off = P.count_lamps(c, True); switch(i); yield 0.6; check(f"{i}: the casing's lights burn from the start, go out and burn again", a0 > 0 and off == 0 and P.count_lamps(c, True) == a0, f'{a0} > {off}')
    # v2.19.0 (the user, 17: "this double flip when switching something for the first time"): what starts off stands off: on and off again it is where it was
    was = [i for i, d in items if d['valve'].get('rest') and not d['start'] and D[i].get_editor_property('plant_kind') not in ('detector', 'station', 'reset') and not d['plant']['id'].startswith('SET-')]; twice = []   # (not what would put the room in alarm; a set point's press is the next of five, tried below)
    turn = lambda a: (lambda p: (p.get_actor_location(), p.get_actor_rotation().quaternion()))(a.get_editor_property('movers')[0].get_editor_property('pieces')[0])
    same = lambda a, b: (a[0] - b[0]).length() < 0.05 and abs(a[1].x * b[1].x + a[1].y * b[1].y + a[1].z * b[1].z + a[1].w * b[1].w) > 0.9999
    for i in was[::max(1, len(was) // 10)]:
        a0 = turn(D[i]); D[i].toggle(); yield 1.0; a1 = turn(D[i]); D[i].toggle(); yield 1.0
        if same(a0, a1) or not same(a0, turn(D[i])): twice.append(S['doors'][i]['plant']['id'])
    check('what starts off stands in its off position', not twice, f'{len(was)} start off; twice to flip: {twice}')
    # (30: a coil with more than one steam valve: one shut, it is fed by the other; both shut, both valves say it is cut off)
    for v, o in (('LPS-VS1-N', 'LPS-VS1-S'), ('LPS-VS4-W', 'LPS-VS4-E')):
        t0 = P.says(byid[v]); switch(v); yield 1.0; t1 = P.says(byid[v]); switch(o); yield 1.0; t2, t3 = P.says(byid[v]), P.says(byid[o]); switch(v); yield 1.0; t4 = P.says(byid[o]); switch(o); yield 1.0
        check(f'{v} and {o}: one shut, the other feeds the coil; both shut, it is cut off', 'has steam' in t0 and 'other valve' in t1 and 'cut off' in t2 and 'cut off' in t3 and 'has steam' in t4, f'{t0!r} > {t1!r} > {t2!r} > {t4!r}')

    # v2.18.2: what the user missed: every control has an effect that can be seen, read or heard.  STOP and START at the control centre, the motor's own light with them, the hint that tells
    stops = [d['plant']['id'] for _, d in items if d['plant']['kind'] == 'stop']; pair = [q for q in stops if q[:-4] + 'START' not in byid]; check('every STOP has its START', stops and not pair, f'{len(stops)}; {pair}')
    U = next(u for u in units_ if u == 'VS-S5-1'); stop = next(q for q in chain(U) if q in stops); lamp = 'RUN-' + U; a0 = P.is_lit(lamp); s0 = P.says(byid[stop]); switch(stop); yield 1.2; s1 = P.says(byid[stop]); off = not P.runs(U) and not P.is_lit(lamp); byid[stop].toggle(); yield 0.6; still = not byid[stop].is_opening(); switch(stop); yield 1.2
    check(f'{stop}: {U} runs down, its light goes out, STOP again does nothing, START brings it back', a0 and off and still and P.runs(U) and P.is_lit(lamp) and not byid[stop[:-4] + 'START'].is_opening() and s0 != s1, f'{s0!r} > {s1!r} > {P.says(byid[stop])!r}'); yield 6.0
    # the valves: what hangs on each by the pipes' own net; the gauges of the temperature panels
    def gauges(u): return {r: round(P.get_reading(u, r), 2) for r in ('temp', 'air', 'chw', 'stm')}
    for v, u, r in (('CHWS-L-ACS5', 'ACS-S5-5', 'chw'), ('CHWR-L-8', 'ACS-S5-1', 'chw'), ('LPS-VS3-E', 'VS-S5-3', 'stm'), ('LPS-VS9B', 'VS-S5-9B', 'stm')):
        g0, t0, s0 = gauges(u), P.get_temp(u), P.says(byid[v]); switch(v); yield 14.0; g1, t1, s1 = gauges(u), P.get_temp(u), P.says(byid[v]); switch(v); yield 1.0; g2 = gauges(u)
        check(f'{v} shut: {u} loses it, its gauge falls, its air changes', g0[r] > 0.4 and g1[r] == 0 and g2[r] == g0[r] and abs(t1 - t0) > 4 and s0 != s1, f'{s0!r} > {s1!r}; {t0:.0f} > {t1:.0f} F; {g0} > {g1}')
    dead = [d['plant']['id'] for _, d in items if d['plant']['kind'] == 'valve' and d['plant']['normal'] and not P.says(byid[d['plant']['id']])]; log('      valves that say nothing of what hangs on them:', dead)
    n_ = P.get_editor_property('needles'); check('the gauges have their pointers', len(n_) == len(S['needles']) > 30, f'{len(n_)}')
    k = next(k for k, q in enumerate(n_) if str(q.get_editor_property('reads')) == 'temp' and str(q.get_editor_property('unit')) == 'ACS-S5-1'); nd = n_[k].get_editor_property('pieces')[0]; r0 = nd.get_actor_rotation(); air = 'TCP-2-AIR'; s0 = P.says(byid[air]); switch(air); yield 14.0; t1 = P.get_temp('ACS-S5-1'); r1 = nd.get_actor_rotation(); switch(air); yield 1.0
    check("a panel's control air shut: the springs open the steam, the air grows hot, the pointer goes round", t1 > 80 and r0 != r1, f'{s0!r}; {t1:.0f} F'); yield 12.0
    hb = 'HB-1108'; w0 = P.runs_water(hb); switch(hb); yield 1.0; w1 = P.runs_water(hb); switch('CW-SL2'); yield 1.0; w2, s2 = P.runs_water(hb), P.says(byid[hb]); switch('CW-SL2'); switch(hb); yield 1.0; check('a hose bibb runs, and is dry when the valve before it is shut', not w0 and w1 and not w2 and not P.runs_water(hb), repr(s2))
    for hb in ('HW-B4-JAN', 'CW-B4-JAN'): w0 = P.runs_water(hb); switch(hb); yield 1.0; w1, s1 = P.runs_water(hb), P.says(byid[hb]); switch(hb); yield 0.5; check(f'the mop basin on B4 runs: {hb}', not w0 and w1 and not P.runs_water(hb), repr(s1))
    # the sounds: the machines near the body, the horns with an alarm
    q = next(r for r in P.get_editor_property('rotors') if str(r.get_editor_property('unit')) == U).get_editor_property('at'); pawn.set_eye_at(unreal.Vector(q.x + 150, q.y, q.z), unreal.Rotator()); yield 1.5
    f1 = P.count_sounds('fan', True); byid['FA-STATION-B6'].toggle(); yield 1.0; h1, b1 = P.count_sounds('horn', True), P.count_sounds('panel', True); byid['FA-STATION-B6'].toggle(); yield 1.0; back = P.count_sounds('horn', True); byid['FA-RESET'].toggle(); yield 1.6; h2 = P.count_sounds('horn', True); check('the station set back: the horns go on until RESET at the panel', back > 0 and h2 == 0, f'{back}, then {h2}')
    check('machines are heard from beside them, the horns with an alarm and not after', 0 < f1 <= P.count_sounds('fan', False) and h1 > 0 and h2 == 0, f"{f1} of {P.count_sounds('fan', False)} machines, {h1} of {P.count_sounds('horn', False)} horns, the panel {b1}")

    cut = P.get_worst_cut(); check('no sound is cut off while it can still be heard: each has faded to nothing where it ends', cut < -80, f'{cut:.1f} dB under full at the most')   # v2.19.15

    if hasattr(P, 'get_loudness'):   # v2.19.1: the air of the room, of the plenum, the pipes' flow, a duct giving as its unit starts, the telephone; what is hidden is not heard
        A_ = lambda k: P.get_loudness(k); Z = S['zones']; mid = lambda z: unreal.Vector(*[(z['min'][k] + z['max'][k]) / 2 for k in range(3)]); big = lambda k, top: max((z for z in Z if z['kind'] == k and z['min'][2] < top), key=lambda z: (z['max'][0] - z['min'][0]) * (z['max'][1] - z['min'][1]))
        at = lambda v: pawn.set_eye_at(v, unreal.Rotator()); at(mid(big('room', -1700))); yield 1.6; r1, p1 = A_('room'), A_('plenum'); at(mid(big('plenum', -1700))); yield 2.0; r2, p2 = A_('room'), A_('plenum')
        check('the room has its own air, the plenum a wind of its own', r1 > 0.2 and p1 == 0 and r2 == 0 and p2 > 0.5, f'room {r1:.2f} and {r2:.2f}, plenum {p1:.2f} and {p2:.2f}')
        # v2.19.12 (the user: "i turned off all the machines and was able to hear the sound from the plenum out in the room"): every machine off: no air in either; the plenum's own is not heard outside it
        pc.set_option('work.mechanical', 0); yield 27.0; p3 = A_('plenum'); at(mid(big('room', -1700))); yield 1.6; r3, q3 = A_('room'), A_('plenum'); pc.set_option('work.mechanical', 1); yield 12.0; r4 = A_('room'); at(mid(big('plenum', -1700))); yield 1.6; p4 = A_('plenum'); at(mid(big('room', -1700))); yield 0.5; q4 = A_('plenum')
        check('with the machines off no air is heard, in the plenum or the room; on again it comes back, and stays in the plenum', max(p3, r3, q3) == 0 and r4 > 0.2 and p4 > 0.5 and q4 == 0, f'off: plenum {p3:.2f}, room {r3:.2f}; on: room {r4:.2f}, plenum {p4:.2f}, half a second out of it {q4:.2f}')
        got = {}
        for k, voice in (('water', 'flow'), ('steam', 'steam')):
            q = max((q for q in S['lines'] if q['kind'] == k), key=lambda q: q['size']); a, b = max(zip(q['pts'], q['pts'][1:]), key=lambda ab: sum((ab[0][j] - ab[1][j]) ** 2 for j in range(3))); at(unreal.Vector(*[(a[j] + b[j]) / 2 + (0, 0, -q['size'] * 1.27 - 60)[j] for j in range(3)])); yield 1.6; v = A_(voice); pc.set_option('show.' + q['layer'], 0); yield 1.6; got[k] = (round(v, 2), round(A_(voice), 2)); pc.set_option('show.' + q['layer'], 1); yield 0.3
        check('what flows is heard beside a large pipe', all(v[0] > 0.25 for v in got.values()) , got)
        far = [q['unit'] for q in S['lines'] if any(not 238 < z[2] / FT + 302 < 268 for z in q['pts'])]; check('the sounds of pipes and ducts are where they are: between the floor of B6 and that of B4', not far, far[:4])   # (v2.19.3: 302 ft too high they had passed, the ear going to where they were)
        u = 'VS-S5-2'; q = max((q for q in S['lines'] if q['kind'] == 'duct' and q['unit'] == u), key=lambda q: len(q['pts'])); at(unreal.Vector(*[q['pts'][2][j] + (0, 0, -150)[j] for j in range(3)])); yield 0.5; hold = P.get_break(u); sw = next((d for d in chain(u) if d in byid), None); n0 = P.count_pops()
        log('      the switch of', u, sw)
        if sw: switch(sw); yield 27.0; n1 = P.count_pops(); switch(sw); yield 12.0; n2 = P.count_pops(); check('its duct gives as the unit starts, and not while it runs', n1 == n0 and n2 > n1 + 2, f'{n0}, {n1}, {n2}')
        ph = byid['FA-PHONE-B6'].get_editor_property('movers')[0].get_editor_property('at')[0]; at(ph + unreal.Vector(-4 * FT, 0, 0)); yield 0.5; byid['FA-PHONE-B6'].toggle(); yield 1.0; a = P.count_sounds('phone', True); shot('phone_off_its_hook'); byid['FA-PHONE-B6'].toggle(); yield 1.0; check('the emergency telephone has a tone while it is off its hook', a == 1 and P.count_sounds('phone', True) == 0)
        q = next(r for r in P.get_editor_property('rotors') if str(r.get_editor_property('unit')) == U); c = q.get_editor_property('at'); at(unreal.Vector(c.x + 150, c.y, c.z)); yield 1.5; f1 = P.count_sounds('fan', True); pc.set_option('show.mechanical', 0); yield 1.5; f2, r2 = P.count_sounds('fan', True), A_('room'); pc.set_option('show.mechanical', 1); pc.set_option('work.mechanical', 1); yield 9.0; check('hidden machines are not heard', f1 > 0 and f2 == 0 and r2 == 0, f'{f1}, {f2}')

    if hasattr(P, 'get_screen'):   # v2.19.13: the plenum's wind by how many draw from it, and how near; the pipes past a shut valve quiet; the control centres hum; the panel's keys and display
        at(mid(big('plenum', -1700))); yield 1.6; full = A_('plenum')
        half = []
        for i in stops:
            switch(i); half.append(i)
            if len(half) * 2 > len(stops): break
        yield 27.0; some = A_('plenum')
        for i in half: switch(i)
        yield 12.0; check('with half the machines stopped the plenum is quieter, not silent', 0 < some < full, f'{full:.2f} > {some:.2f}')
        yield from panel(P, D)

    # v2.17.3: the fire alarm: a detector is looked at and tried with E, stays in alarm, stops its machines by E-5's circuits and is out of it only by the panel's RESET; its lamps
    al = P.get_editor_property('alarms'); A = [dict(id=str(q.get_editor_property('id')), unit=str(q.get_editor_property('unit')), casing=q.get_editor_property('casing'), stops=[str(v) for v in q.get_editor_property('stops')], cross=[str(v) for v in q.get_editor_property('cross')]) for q in al]
    check('the detectors know their machines', len(A) == len(S['alarms']) > 0 and all(q['id'] in byid and q['unit'] in units_ for q in A) and all(v in units_ for q in A for v in q['stops'] + q['cross']), f"{len(A)}; {[q['id'] for q in A if q['unit'] not in units_]}")
    place = {d['plant']['id']: (d['movers'][0]['at'][0], d['valve']['axis']) for _, d in items}; seen_, missed = 0, []
    def reset(): byid['FA-RESET'].toggle()
    for q in A:
        p, x = place[q['id']]; hint = ''; lab = next(d['label'] for _, d in items if d['plant']['id'] == q['id'])
        found = 0
        for e, to in stand(byid[q['id']], x, (3.0, 5.0, 6.5, 9.0, 12.0, 2.0)):
            found += 1; hint = yield from hint_at(e, to)
            if lab in hint or found == 6: break
        if lab not in hint: missed.append(q['id']); continue
        seen_ += 1; pawn.use(); yield 0.9; still = byid[q['id']].is_opening(); pawn.use(); yield 0.4; held = byid[q['id']].is_opening(); stands = [v for v in units_ if not P.runs(v)]; lit = P.is_lit('FA-ALARM') and P.is_lit(q['id']); n = P.count_alarms()
        if seen_ in (1, 9): shot(f'alarm_{seen_}'); yield 0.4
        reset(); yield 1.6
        check(f"{q['id']} ({'casing' if q['casing'] else 'duct'} of {q['unit']}): in alarm, its machines stand, reset at the panel", still and held and sorted(stands) == sorted(q['stops']) and lit and n == 1 and P.count_alarms() == 0 and not P.is_lit('FA-ALARM') and not byid['FA-RESET'].is_opening() and all(P.runs(v) for v in q['stops']), f'{hint!r}; stood: {stands}')
    check('the detectors can be reached with the pole', len(missed) <= 4, f'{seen_} of {len(A)}; not: {missed}')
    for u in sorted({q['unit'] for q in A if q['cross']}):
        two = [next((q for q in A if q['unit'] == u and q['casing'] == c), None) for c in (False, True)]
        if None in two: log('     ', u, 'has not both a duct and a casing detector'); continue
        for q in two: byid[q['id']].toggle(); yield 0.5
        stands = {v for v in units_ if not P.runs(v)}; reset(); yield 1.6; want = set(two[0]['stops']) | set(two[0]['cross']); check(f'{u}: smoke in its duct and its casing: its return fan stands too', stands == want, f'{sorted(stands)}')
    byid['FA-STATION-B6'].toggle(); yield 0.6; on = P.is_lit('FA-ALARM'); allrun = all(P.runs(v) for v in units_); reset(); yield 1.4; stay = P.is_lit('FA-ALARM'); byid['FA-STATION-B6'].toggle(); yield 1.0; held = P.is_lit('FA-ALARM') and P.count_alarms() == 1; reset(); yield 1.4; check('the emergency station (v2.19.14): an alarm, no fan stops; RESET does not clear it while it is pulled, setting it back does not either: both, in that order, do', on and allrun and stay and held and not P.is_lit('FA-ALARM'), f'{on}, {stay}, {held}')
    byid['ERPCSL5A-16'].toggle(); yield 0.6; t = P.is_lit('FA-TROUBLE') and not P.is_lit('FA-POWER'); byid['ERPCSL5A-16'].toggle(); yield 0.6; check("the panel's breaker off: its power lamp dark, the trouble lamp lit, and back", t and P.is_lit('FA-POWER') and not P.is_lit('FA-TROUBLE'))
    pc.set_option('work.firealarm', 0); q = A[0]; byid[q['id']].toggle(); yield 0.6; free = P.runs(q['unit']); pc.set_option('work.firealarm', 1); yield 0.3; held = not P.runs(q['unit']); reset(); yield 1.4; check('the fire alarm off in the Options: nothing stops', free and held and P.runs(q['unit']))
    # v2.19.8 (the user's 29, 86, 88, 89): the set points, the panel's keys, the zone lamps, the cabinets' doors, the pull stations
    if 'SET-ACS-S5-1' in byid:
        for i, u, want in (('SET-ACS-S5-1', 'ACS-S5-1', 60.0), ('SET-VS-S5-1', 'VS-S5-1', 75.0)):
            t0, g0, w0 = P.get_temp(u), P.get_reading(u, 'set'), P.get_set(u); byid[i].toggle(); yield 1.2; w1, back = P.get_set(u), not byid[i].is_opening(); yield 26.0; t1, g1, s1 = P.get_temp(u), P.get_reading(u, 'set'), P.says(byid[i])
            for _ in range(4): byid[i].toggle(); yield 1.2
            check(f'{i}: a press is the next of five, its air and its dial follow, and round again', w1 == want and back and abs(t1 - want) < 1.5 and g1 > g0 and P.get_set(u) == w0, f'{w0:.0f} > {w1:.0f}, its air {t0:.0f} > {t1:.0f}; {s1!r}')
        sets = [i for i in byid if i.startswith('SET-')]; check('every set point is that of a machine', all(i[4:] in units_ for i in sets), f'{len(sets)}')
        q = next(q for q in A if q['unit'] == 'VS-S5-2'); zones = lambda: [u for u in units_ if P.is_lit('FA-Z-' + u)]; a0 = zones(); byid[q['id']].toggle(); yield 0.8; a1 = zones(); shot('smoke_panel_zone'); yield 0.4
        v = byid['FA-ACK']; at = v.get_editor_property('movers')[0].get_editor_property('at')[0]; pawn.set_eye_at(at + unreal.Vector(0, 6 * FT, 0), unreal.Rotator()); yield 1.0; snd = lambda: (P.count_sounds('horn', True), P.count_sounds('panel', True)); s0 = snd(); byid['FA-ACK'].toggle(); yield 1.2; s1 = snd(); byid['FA-SILENCE'].toggle(); yield 1.2; s2 = snd(); l2 = P.is_lit('FA-SILENCED') and P.is_lit('FA-ALARM')
        two = next(w for w in A if w['unit'] != q['unit']); byid[two['id']].toggle(); yield 1.2; s3 = snd(); reset(); yield 1.8; s4 = snd()
        check('a detector lights the lamp of its zone on the smoke detection panel, and no other', not a0 and a1 == ['VS-S5-2'] and not zones(), f'{a0} > {a1}')
        check("ACK quiets the panel's sounder, SILENCE the horns; the next alarm sounds them again; RESET ends it", s0[0] > 0 and s0[1] > 0 and s1[0] > 0 and s1[1] == 0 and s2 == (0, 0) and l2 and s3[0] > 0 and s4 == (0, 0) and not P.is_lit('FA-SILENCED'), f'(horns, panel): {s0} > ACK {s1} > SILENCE {s2} > the next {s3} > RESET {s4}')
        # v2.20.18 (the user: "thought we said since subgrade was 0% it did not?"): none of the new alarm's manual stations below grade; the two of 1967 stand
        check('no newer pull station below grade, the two break-glass stations stand', not [i for i in byid if i.startswith('FA-PULL-')] and all(i in byid for i in ('FA-STATION-B6', 'FA-STATION-B4')), [i for i in byid if i.startswith(('FA-PULL-', 'FA-STATION-'))])
        # v2.19.12 (the user: "doors open inverted. make sure they gently swing open like the electric panel doors"): each cabinet's door: hinged at its left, its free edge comes out toward one, in about a second, and home again; its lamps stay in their places
        fa = [(D[i], d) for i, d in enumerate(info) if d['label'].startswith("panel door, the fire alarm's cabinet")]; box = lambda a: a.get_editor_property('movers')[0].get_editor_property('pieces')
        for a, d in fa:
            leaf = max(box(a), key=lambda p: p.get_actor_bounds(False)[1].z); at = lambda: (lambda c, e: (c.x - e.x, c.x + e.x, c.y - e.y, c.y + e.y))(*leaf.get_actor_bounds(False)); c = leaf.get_actor_bounds(False)[0]; pawn.set_eye_at(c + unreal.Vector(-60, 170, 40), unreal.Rotator(0, -12, -70)); yield 0.6
            b0 = at(); a.toggle(); yield 0.45; half = a.get_open(); yield 1.6; b1, full = at(), a.get_open(); shot('open_' + re.sub(r'\W+', '_', d['label'].split()[-1])); yield 0.4; a.toggle(); yield 1.9; b2 = at(); w = b0[1] - b0[0]
            check(f"{d['label']}: swings out from its left, gently, and home", 0.1 < half < 0.9 and full == 1 and b1[3] - b0[3] > 0.9 * w and b1[1] < b0[0] + 0.3 * w and max(abs(p - q) for p, q in zip(b0, b2)) < 0.5, f'{w:.0f} cm wide; after 0.45 s {half:.2f}; out by {b1[3] - b0[3]:.0f} cm, its free edge {b0[1] - b1[1]:.0f} cm to the left')
        check('every cabinet of the fire alarm has its door', len(fa) == 7, f'{len(fa)}')
        # v2.19.12: a red lamp that does not burn is dark red, not white; an alarm's lights up
        glass = [g for g in unreal.GameplayStatics.get_all_actors_with_tag(world, 'FA-ALARM') if g.actor_has_tag('glass')]; mats = lambda: {g.static_mesh_component.get_material(0).get_name() for g in glass}
        c = glass[0].get_actor_bounds(False)[0]; pawn.set_eye_at(unreal.Vector(c.x, c.y + 170, c.z + 10), unreal.Rotator(0, 0, -90)); yield 1.0; g0 = mats(); shot('cabinet_lamps_quiet'); yield 0.5; byid['FA-STATION-B6'].toggle(); yield 1.0; g1 = mats(); shot('cabinet_lamps_alarm'); yield 0.5; byid['FA-STATION-B6'].toggle(); yield 0.6; byid['FA-RESET'].toggle(); yield 1.4
        check('a red lamp is dark red until it burns', bool(glass) and g0 == {'M_ExitOff'} and g1 == {'M_Exit'} and mats() == g0, f'{len(glass)} lamps: {g0} > {g1}')
    yield 8.0

    rot = P.get_editor_property('rotors'); units = sorted({str(r.get_editor_property('unit')) for r in rot}); still = []
    for k, r in enumerate(rot):
        q = r.get_editor_property('at'); x = r.get_editor_property('axis'); g = r.get_editor_property('pieces'); u = str(r.get_editor_property('unit'))
        pawn.set_eye_at(unreal.Vector(q.x + 60, q.y + 60, q.z + 20), unreal.Rotator()); yield 0.12
        a0 = g[0].get_actor_quat() if hasattr(g[0], 'get_actor_quat') else g[0].get_actor_rotation().quaternion(); at0 = g[0].get_actor_location(); yield 0.07; a1 = g[0].get_actor_rotation().quaternion()
        d = abs(a0.x * a1.x + a0.y * a1.y + a0.z * a1.z + a0.w * a1.w); moved = (g[0].get_actor_location() - at0).length()
        if d > 0.99999 or moved > 0.01 or not P.runs(u) or P.get_speed(u) < 0.99: still.append(f'{u} {d:.4f} {moved:.2f} {P.get_speed(u):.2f}')
    check('every machine turns about its own shaft', not still and len(rot) == len(S['rotors']), f'{len(rot)} turning parts of {len(units)} machines; {still[:5]}')
    yield from rundown(P, units[0])
    pc.set_option('view', 0)
    vents = P.get_editor_property('vents'); air = P.get_components_by_class(unreal.InstancedStaticMeshComponent); check('dust at every grille', len(air) == len(vents) == len(S['vents']), f'{len(air)} of {len(vents)}'); own = [k for k, v in enumerate(vents) if not str(v.get_editor_property('unit')).startswith(('HB-', 'SV-')) and not str(v.get_editor_property('unit')).endswith(('-TAP', '-FLUSH', '-JAN'))]   # (what runs with water has no dust)
    for n, k in enumerate(own[::max(1, len(own) // 6)]):
        v = vents[k]; q, o = v.get_editor_property('at'), v.get_editor_property('out'); e = q + o * (5 * FT) + unreal.Vector(0, 0, -FT); pawn.set_eye_at(e, look(e, q)); yield 0.8
        near = [c for c in air if c.is_visible()]; check(f'dust at grille {k} of {v.get_editor_property("unit")}', air[k].is_visible(), f'{len(near)} drawn'); shot(f'air_{n}'); yield 0.5
    # (v2.19.6: a flash tank's safety valve: its lever lifted, steam blows out in the plenum, seen and heard; let go, none)
    for sv in [q for q in ('SV-N', 'SV-S') if q in byid]:
        k = next(k for k, v in enumerate(vents) if str(v.get_editor_property('unit')) == sv); q = vents[k].get_editor_property('at'); e = q + unreal.Vector(-9 * FT, 0, -1.5 * FT); pawn.set_eye_at(e, look(e, q + unreal.Vector(0, 0, -2 * FT))); yield 0.8; a0 = air[k].is_visible()
        switch(sv); yield 2.6; a1, n1, s1 = air[k].is_visible(), P.count_sounds('blow', True), P.says(byid[sv]); shot(f'steam_{sv}'); yield 0.5; switch(sv); yield 1.0; check(f'{sv}: steam into the plenum while its lever is lifted', not a0 and a1 and n1 == 1 and not air[k].is_visible() and not P.count_sounds('blow', True), repr(s1))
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
