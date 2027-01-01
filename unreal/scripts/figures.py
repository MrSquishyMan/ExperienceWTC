"""v2.20.16: the player's figure looked at (WTCFigure): a row of them on B4, each doing something else, from before and behind, close by; oneself on the LAN page, its shirt changed there.
Run through the launcher: python unreal/run.py figures        unreal/import/figures_log.txt, pictures in unreal/import/shots/figures/
"""
import glob, math, os, shutil, time
import unreal
HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import')); SHOTS = os.path.join(IMPORT, 'shots', 'figures'); os.makedirs(SHOTS, exist_ok=True); T0 = time.time(); FT = 30.48; LOG = open(os.path.join(IMPORT, 'figures_log.txt'), 'w', encoding='utf-8'); R, shots = [], []
def log(*a): s = f'[{time.time() - T0:6.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
def check(n, ok, got=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', n, got)
world = unreal.find_object(None, '/Game/Maps/Site.Site'); pc = lambda: unreal.GameplayStatics.get_player_controller(world, 0); pawn = lambda: pc().get_controlled_pawn(); con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
def shot(n, ui=False): shots.append(n); con('shot showui' if ui else 'HighResShot 1')
def look(e, t): return unreal.MathLibrary.find_look_at_rotation(e, t)
ONLY, PART = os.environ.get('WTC_ONLY', ''), os.environ.get('WTC_HOLD', '')   # (WTC_HOLD: of 'hold' one part alone: hands, steps, use, crawl)
def hold():
    """the user: "make sure the model has full collisions and cannot phase through itself or other objects"; "make sure the hands dont invert"; "you can include crawling": empty-handed, with the flashlight, an extinguisher, the mop: before, beside and with its back to a wall; on steps; a switch, a knob; on hands and knees"""
    c = pc(); p = pawn(); p.drive(0.0, 0.0, False, False, False); c.set_option('view', 0); fl = -38 * FT; here = unreal.Vector(56 * FT, 0, fl + 5.4 * FT); W = unreal.GameplayStatics.get_actor_of_class(world, unreal.WTCWater); I = W.get_editor_property('items'); kinds = [str(q.get_editor_property('kind')) for q in I]; m = kinds.index('mop'); x = kinds.index('extinguisher'); cam = unreal.GameplayStatics.get_player_camera_manager(world, 0)
    ray = lambda e, q: unreal.SystemLibrary.line_trace_single(world, e, q, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [p], unreal.DrawDebugTrace.NONE, True); d3 = lambda a: unreal.Vector(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
    w = [(h.to_tuple()[3], a) for a in range(0, 360, 5) for h in [ray(here, here + d3(a) * (90 * FT))] if h]; w = [(d, a) for d, a in w if d > 5 * FT and all(abs((h.to_tuple()[3] if h else 1e9) - d) < 6 for h in [ray(here + d3(a + 90) * s, here + d3(a + 90) * s + d3(a) * (d + 40)) for s in (-50, 50)])]; d, a = min(w)      # (a wall square to the ray, flat for a yard)
    bones = lambda n: next(q for q in p.get_components_by_class(unreal.SkeletalMeshComponent) if q.get_class().get_name() == 'WTCFigure').get_socket_location(n)
    def state(): g, h = p.deepest_in_world(), p.palm_side(); return round(g[0], 1), g[1], round(W.held_in_world(p), 1), round(h[0], 1), h[1]
    # looked at from outside, all round: a camera of the test's own
    eye = p.place_test_box(here + unreal.Vector(0, 0, 3 * FT), unreal.Vector(0.5, 0.5, 0.5), 0.0); eye.set_actor_enable_collision(False)      # (a grain to look out of: a script cannot put a camera into the game)
    def round_it(name, yaw, up=0.45, far=3.7):
        c.set_view_target_with_blend(eye)
        for tag, b in (('front', 20), ('left', -70), ('right', 80), ('back', 160)):
            m = p.get_actor_location() + unreal.Vector(0, 0, up * FT); e = m + d3(yaw + b) * (far * FT) + unreal.Vector(0, 0, 0.5 * FT); eye.set_actor_location_and_rotation(e, look(e, m), False, False); yield 0.35; shot(f'{name}_{tag}'); yield 0.3
        c.set_view_target_with_blend(p); yield 0.2
    torch = next(q for q in p.get_components_by_class(unreal.SpotLightComponent)); strain = lambda: (lambda g: (round(g[0], 2), g[1]))(p.wrist_strain())
    p.set_god(True)
    if PART in ('', 'hands'):
        for name in ('nothing', 'flashlight', 'extinguisher', 'mop'):
            if name == 'extinguisher': W.take(x, p)
            if name == 'mop': p.set_eye_at(here + d3(a + 180) * (9 * FT), unreal.Rotator(0, -10, a)); yield 0.3; W.put_down(p); W.take(m, p)      # (the extinguisher out of the way)
            p.set_torch(name == 'flashlight'); worst = []
            p.set_eye_at(here, unreal.Rotator(0, -8, a + 90)); p.set_god(False); p.set_person(2); yield 1.6; s = state(); check(f'{name} in hand, in the open: whole, its hands bent as hands bend', s[0] < 2.5 and s[2] < 1.5 and s[3] > 0.5, s); shot('hold_' + name); yield 0.5; g = strain(); check(f'{name} in hand: forearms and wrists turned as they can be', g[0] < 0.95, g)
            if name == 'flashlight': f = torch.get_forward_vector(); w_ = d3(a + 90); check('the flashlight shines where one looks, seen from the front too', f.x * w_.x + f.y * w_.y > 0.97, f'{f.x * w_.x + f.y * w_.y:.2f}')
            if name != 'nothing': yield from round_it('all_' + name, a + 90)
            for pitch in (-50, 35): p.set_look(unreal.Rotator(0, pitch, a + 90)); yield 0.9; g = strain(); s = state(); check(f'{name} in hand, looking {pitch}: the same', g[0] < 1.0 and s[3] > 0.0, (g, s))
            for side, person, yaw, drive in (('before', 1, 0, (1, 0)), ('beside', 1, 90, (0, -1)), ('with its back to', 2, 180, (-1, 0))):
                p.set_eye_at(here + d3(a) * (d - 1.7 * FT), unreal.Rotator(0, -12, a + yaw)); p.set_god(False); p.set_person(person); yield 0.3; p.drive(float(drive[0]), float(drive[1]), False, False, False); yield 0.7; p.drive(0.0, 0.0, False, False, False); yield 0.8; s = state(); worst.append((side, *s))
                if side == 'before': shot('wall_' + name); yield 0.4
            check(f'{name} in hand, {", ".join(q[0] for q in worst)} a wall: nothing of it in the wall', all(q[1] < 2.5 and q[3] < 2.5 and q[4] > 0.5 for q in worst), [q for q in worst if q[1] >= 2.5 or q[3] >= 2.5 or q[4] <= 0.5] or max(q[1] for q in worst))
        W.put_down(p); p.set_torch(False)
    if PART in ('', 'steps'):
        # (v2.22.9: its pose goes on though it is not drawn: with the picture up against its head, under the beam over the steps, the game hides it and its pose would stand still, and the feet of a moment ago be measured)
        p.set_person(1); yield 0.3; fig = next(q for q in p.get_components_by_class(unreal.SkeletalMeshComponent) if q.get_class().get_name() == 'WTCFigure'); tick = fig.get_editor_property('visibility_based_anim_tick_option'); fig.set_editor_property('visibility_based_anim_tick_option', unreal.VisibilityBasedAnimTickOption.ALWAYS_TICK_POSE_AND_REFRESH_BONES)
        # up five steps and down again
        B = [p.place_test_box(here + d3(a + 90) * ((4 + 0.92 * k + 2) * FT) - unreal.Vector(0, 0, 5.4 * FT), unreal.Vector((4 - 0.0) * FT, 4 * FT, 0.625 * (k + 1) * FT), a + 90) for k in range(4)]; p.set_eye_at(here, unreal.Rotator(0, -10, a + 90)); p.set_god(False); p.set_person(1); yield 0.8; G = []; p.drive(0.55, 0.0, False, False, False)
        for k in range(9): yield 0.3; G.append(state()[:2]); (shot('steps_up') if k == 5 else None)
        p.drive(0.0, 0.0, False, False, False); yield 0.8; s = state(); up = (p.get_actor_location().z - fl) / FT; check('up the steps: its feet on them', up > 3.5 and s[0] < 2.5 and sorted(g[0] for g in G)[-2] < 7, f'{up:.1f} ft up; standing {s[:2]}, on the way {G}, drawn {fig.is_visible()}'); [q.destroy_actor() for q in B]; fig.set_editor_property('visibility_based_anim_tick_option', tick); yield 0.6
    if PART in ('', 'use'):
        # a switch and a knob
        S = __import__('json').load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors']; D = {q.get_editor_property('index'): q for q in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor)}
        # every switch, button, station: seen by E from straight before it, as one stands before it
        simple = lambda e, q: unreal.SystemLibrary.line_trace_single(world, e, q, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [p], unreal.DrawDebugTrace.NONE, True); fine = lambda e, q: unreal.SystemLibrary.line_trace_single(world, e, q, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, True, [p], unreal.DrawDebugTrace.NONE, True); blind = []; seen = 0; nm = lambda h: h.to_tuple()[9].get_name() if h and h.to_tuple()[9] else None
        for i, q in enumerate(S):
            k = (q.get('plant') or {}).get('kind')
            if k not in ('switch', 'station', 'start', 'stop', 'key', 'ack', 'silence', 'reset', 'set', 'phone') or i not in D: continue
            mine = {z.get_name() for m in D[i].get_editor_property('movers') for z in m.get_editor_property('pieces')}; at = D[i].get_editor_property('movers')[0].get_editor_property('pieces')[0].get_actor_bounds(False)[0]; got = []; bad = []
            for b in range(0, 360, 90):
                for up in (0.6, 1.5):
                    e = at + d3(b) * (2.0 * FT) + unreal.Vector(0, 0, up * FT); h = fine(e, at + (at - e) * 0.05)
                    if nm(h) in mine: n = nm(simple(e, at + (at - e) * 0.05)); (got if n in mine else bad).append(n)
            if got and not bad: seen += 1
            if bad: blind.append((q['plant']['id'], bad[0]))
        check('every switch, button and station is found by E from straight before it', not blind, f'{seen} are, {len(blind)} not: {blind[:12]}')
        for what, i in (('a switch', next(i for i, q in enumerate(S) if (q.get('plant') or {}).get('id') == 'B4-SW-33')), ('a knob', next(i for i, q in enumerate(S) if q['label'] == "Janitor's Closet"))):
            at = unreal.Vector(*S[i]['lock']['at']) if what == 'a knob' else D[i].get_editor_property('movers')[0].get_editor_property('pieces')[0].get_actor_bounds(False)[0]
            # (square before it: where there is the most room, for the knob on its keyhole's side)
            if what == 'a knob': o = S[i]['lock']['out']; b = math.degrees(math.atan2(o[1], o[0]))
            else: room = [(min((h.to_tuple()[3] if h else 200) for h in [ray(unreal.Vector(at.x, at.y, at.z) + d3(b + k) * 4, at + d3(b + k) * 200) for k in (-60, -30, 0, 30, 60)]), b) for b in range(0, 360, 90)]; b = max(room)[1]
            e = at + d3(b) * (1.9 * FT); e.z = fl + 5.4 * FT; p.set_eye_at(e, look(e, at)); p.set_god(False); p.set_person(0); yield 1.2; p.set_look(look(p.get_actor_location() + unreal.Vector(0, 0, 2.45 * FT), at)); yield 0.3; p.set_person(1)
            side = max((1, -1), key=lambda s: (lambda h: h.to_tuple()[3] if h else 999)(ray(at + d3(b) * 40, at + d3(b) * 40 + d3(b + 90 * s) * 150))); m = at + d3(b) * 25; v = m + d3(b + 62 * side) * (2.9 * FT) + unreal.Vector(0, 0, 25); eye.set_actor_location_and_rotation(v, look(v, m), False, False); p.set_person(0); yield 0.2; p.set_look(look(p.get_actor_location() + unreal.Vector(0, 0, 2.45 * FT), at)); yield 0.3; q = p.get_actor_location() + unreal.Vector(0, 0, 2.45 * FT); h = ray(q, at + (at - q) * 0.1); log(what, 'E meets', nm(simple(q, at + (at - q) * 0.1)), 'at', [round(v / FT, 2) for v in (at.x, at.y, at.z)], 'eye', [round(v / FT, 2) for v in (q.x, q.y, q.z)], 'the ray meets', h.to_tuple()[9].get_name() if h else None, 'its hint', p.get_hint(), 'the eyes', [round(k, 2) for k in p.get_component_by_class(unreal.CameraComponent).get_forward_vector().to_tuple()], 'should', [round(k / 60, 2) for k in (at - q).to_tuple()]); cam_ = p.get_component_by_class(unreal.CameraComponent); o_ = cam_.get_world_location(); f_ = cam_.get_forward_vector(); h_ = simple(o_, o_ + f_ * (7 * FT)); log('from its eyes', [round(k / FT, 2) for k in o_.to_tuple()], nm(h_), 'god', p.get_editor_property('god') if 0 else '', 'feet', round((p.get_actor_location().z - fl) / FT, 2)); v0 = {n: q.get_open() for n, q in D.items()}; did = p.use(); p.set_person(1); c.set_view_target_with_blend(eye); yield 0.42
            log('moved', [(n, S[n]['label'], round(q.get_open(), 2)) for n, q in D.items() if abs(q.get_open() - v0[n]) > 0.01], 'should be', i, 'its piece', D[i].get_editor_property('movers')[0].get_editor_property('pieces')[0].get_name()); tip = bones('index_03_r' if what == 'a switch' else 'middle_02_r'); off = math.dist((tip.x, tip.y, tip.z), (at.x, at.y, at.z)); s = state(); g = strain(); shot('use_' + what.split()[1]); check(f'{what}: the hand goes there, palm down', did and off < 14 and s[3] > 0.0 and g[0] < 1.0, f'{off:.0f} cm from it; {s}; {g}'); yield 1.0; c.set_view_target_with_blend(p); p.set_person(0); yield 0.2; p.use(); yield 0.8
    if PART in ('', 'crawl'):
        # on hands and knees
        p.set_eye_at(here, unreal.Rotator(0, -5, a + 90)); p.set_god(False); p.set_person(2); yield 0.6; f0 = p.get_actor_location(); ok = p.set_crawl(True); yield 1.5; s = state(); half = (p.get_actor_location().z - fl) / FT; shot('crawl_front'); check('C: on hands and knees', ok and p.is_crawling() and half < 1.5 and s[0] < 3.0 and s[3] > -1.5, f'its middle {half:.2f} ft up; {s}'); yield 0.5
        b0 = p.place_test_box(here + d3(a + 90) * (4 * FT) + unreal.Vector(0, 0, (-5.4 + 2.9) * FT), unreal.Vector(3 * FT, 6 * FT, 1 * FT), a + 90); p.set_person(1); yield 0.3; q0 = p.get_actor_location(); p.drive(1.0, 0.0, False, False, False); yield 1.0; shot('crawl_go'); yield 1.1; p.drive(0.0, 0.0, False, False, False); yield 0.2; no = p.set_crawl(False); yield 0.5; q = p.get_actor_location(); went = math.dist((q.x, q.y), (q0.x, q0.y)) / FT; check('it crawls, under a beam 2.9 ft up, and cannot get up there', 2.6 < went < 5.2 and not no and p.is_crawling(), f'{went:.1f} ft, up: {no}'); b0.destroy_actor(); yield 0.3; up = p.set_crawl(False); yield 1.0; check('and stands up in the open', up and not p.is_crawling() and p.get_actor_location().z > fl + 2.8 * FT, f'{(p.get_actor_location().z - fl) / FT:.2f}')
        p.set_eye_at(here + d3(a) * (d - 1.7 * FT), unreal.Rotator(0, 0, a)); p.set_god(False); p.set_crawl(True); p.set_person(1); yield 0.6; p.drive(1.0, 0.0, False, False, False); yield 0.9; p.drive(0.0, 0.0, False, False, False); yield 1.0; s = state(); check('on hands and knees before a wall: nothing in it', s[0] < 3.0, s); shot('crawl_wall'); yield 0.5; p.set_crawl(False); p.set_person(0); p.set_god(True); yield 0.4
def steps():
    yield 6.0; c = pc(); c.explore(); yield 1.0; c.set_option('view', 0); c.set_option('info', 0); p = pawn(); p.set_god(True); z = (264 - 302) * FT; X, Y = 60 * FT, 0.0; col = [(157, 184, 214), (122, 31, 34), (61, 94, 60), (230, 229, 223), (47, 74, 122), (210, 168, 60)]
    if ONLY in ('', 'hold'): yield from hold()
    if ONLY == 'hold': return
    if ONLY == 'f5': sets = []
    else: sets = [('stand', 'walk', 'run', 'back', 'left', 'torch'), ('crouch', 'sneak', 'climb', 'fall', 'hold', 'right')]
    for n, S in enumerate(sets):
        F = [p.place_test_figure(unreal.Vector(X, Y + (k - 2.5) * 3.2 * FT, z), 180.0 if n == 0 else 200.0, w, unreal.Color(r=col[k][0], g=col[k][1], b=col[k][2], a=255)) for k, w in enumerate(S)]; check('the figures are in the game: ' + ', '.join(S), all(F), sum(f is not None for f in F))
        for tag, e, t in (('front', unreal.Vector(X - 15 * FT, Y, z + 4.6 * FT), unreal.Vector(X, Y, z + 3.0 * FT)), ('side', unreal.Vector(X - 7 * FT, Y - 13 * FT, z + 5.5 * FT), unreal.Vector(X, Y - 1 * FT, z + 3.0 * FT)), ('back', unreal.Vector(X + 13 * FT, Y + 4 * FT, z + 5 * FT), unreal.Vector(X, Y, z + 3.0 * FT))): p.set_eye_at(e, look(e, t)); yield 6.0 if tag == 'front' else 3.0; shot(f'row{n + 1}_{tag}'); yield 0.6
        if n == 0:
            [f.set_actor_location(f.get_actor_location() + unreal.Vector(0, 0, -9000), False, False) for f in F[1:]]
            a = unreal.Vector(X, Y - 2.5 * 3.2 * FT, z)
            for tag, d, h, to, o in (('face', 1.7, 5.6, 5.45, 0.3), ('bust', 3.0, 5.2, 4.6, 0.15), ('whole', 6.5, 4.6, 2.95, -0.3), ('legs', 4.0, 2.2, 0.8, 0.5)): e = a + unreal.Vector(-d * FT, o * d * FT, h * FT); p.set_eye_at(e, look(e, a + unreal.Vector(0, 0, to * FT))); yield 4.0; shot('close_' + tag); yield 0.6
        [f.destroy_actor() for f in F if f]
    # F5: from its own eyes, from behind, from the front; on its feet, walking, at a wall
    c = pc(); p = pawn(); c.set_option('view', 0); here = unreal.Vector(60 * FT, 0, z + 5.4 * FT)
    p.set_eye_at(here, unreal.Rotator(0, -6, 180)); p.set_god(False); yield 1.0; check('F5: from its own eyes there is no figure', p.get_person() == 0 and not p.is_figure_drawn() and p.get_view_arm() < 0.01, p.get_view_arm())
    p.set_person(1); yield 1.2; cam = unreal.GameplayStatics.get_player_camera_manager(world, 0); e = cam.get_camera_location(); check('from behind, over its shoulder', p.is_figure_drawn() and 6.0 < p.get_view_arm() < 7.2 and e.x > here.x + 5 * FT, f'{p.get_view_arm():.1f} ft'); shot('f5_behind'); yield 0.6
    p.set_torch(True); p.drive(1.0, 0.0, False, False, False); yield 1.3; shot('f5_walking'); yield 0.6; p.drive(0.0, 0.0, False, False, False); p.set_torch(False)
    p.set_person(2); yield 1.0; e, q = cam.get_camera_location(), p.get_actor_location(); check('from the front, looking back at it', p.is_figure_drawn() and e.x < q.x - 5 * FT and math.cos(math.radians(cam.get_camera_rotation().yaw)) > 0.98, f'{p.get_view_arm():.1f} ft'); shot('f5_front'); yield 0.6
    # its back against a wall: the picture stays on its side of it
    k = [unreal.SystemLibrary.line_trace_single(world, here, here + unreal.Vector(math.cos(math.radians(a)), math.sin(math.radians(a)), 0) * (60 * FT), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [p], unreal.DrawDebugTrace.NONE, True) for a in range(0, 360, 10)]; k = [(h.to_tuple()[3], a * 10) for a, h in enumerate(k) if h]; d, a = min(k); u = unreal.Vector(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
    p.set_person(1); w = here + u * (d - 1.3 * FT); p.set_eye_at(w, unreal.Rotator(0, 0, a + 180)); p.set_god(False); yield 1.0; e, q = cam.get_camera_location(), p.get_actor_location() + unreal.Vector(0, 0, 2.4 * FT); h = unreal.SystemLibrary.sphere_trace_single(world, q + unreal.Vector(0, 0, 0.3 * FT), e, 6.0, unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [p], unreal.DrawDebugTrace.NONE, True); check('its back to a wall: nothing stands between it and the picture', h is None and p.get_view_arm() < 6.0, f'the wall {d / FT:.1f} ft off; {p.get_view_arm():.1f} ft back'); shot('f5_wall'); yield 0.6
    p.set_person(0); yield 0.5; check('and back to its own eyes', not p.is_figure_drawn() and p.get_view_arm() < 0.01); p.set_god(True)
    c = pc(); c.open_lan() if hasattr(c, 'open_lan') else None; yield 4.0; shot('lan_first', True); yield 0.6; c.lan('shirt 4'); yield 1.5; shot('lan_red', True); yield 0.6; m = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCMirror); check('oneself on the LAN page', len(m) == 1, len(m)); c.resume(); yield 1.0; m = unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCMirror); check('... and gone when it is shut', len(m) == 0, len(m))
G = steps(); W = {'until': time.time()}
def tick(dt):
    if time.time() < W['until']: return
    try: W['until'] = time.time() + next(G)
    except StopIteration: unreal.unregister_slate_post_tick_callback(H); end()
    except Exception as e: log('FAIL', repr(e)); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end():
    d = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir()); time.sleep(1); got = sorted((f for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, n in zip(got, shots): shutil.move(f, os.path.join(SHOTS, n + '.png'))
    log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60'); H = unreal.register_slate_post_tick_callback(tick)
