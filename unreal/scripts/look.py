"""v2.7.12: pictures from given points in the game window, each with the eye's exposure there (how far Unreal's eye adaptation went), and
what the walking body stands on there (traces down through the collision).  For looking at a fault the user found, before and after its fix.

    python unreal/run.py look <views.json> [--tag NAME]

views.json:
  {"views":  [{"name": "pit", "eye": [x, El, z], "at": [x, El, z], "settle": 10, "cvars": ["showflag.fog 0"], "time": "21:30"}, ...],
                                                                                            the model's feet (x east, z south, El as the
                                                                                            overlay shows it): the eye, and a point it looks
                                                                                            at; console commands given as it is placed; "at": "sun" looks at it, "post": {} camera settings tried (v2.10.7); "options": {"show.architectural": 0} the Options' (v2.10.8; they stay for the next views); "time": the
                                                                                            clock put at that hour (it stays for the next views)
   "traces": [{"name": "grating", "x": [x0, x1], "z": [z0, z1], "step": 0.05, "from": El, "to": El}, ...],
                                                                                            straight down on a grid (ft), as the body's
                                                                                            collision has the site (its simple collision)
   "meshes": true}                                                                          each piece's triangles: Nanite's and the
                                                                                            fallback's (what collision and ray tracing use)
Each view is held `settle` seconds (default 8: the eye adapts at 1 - 3 EV a second) and the exposure read over its last half second.
Writes unreal/import/look[_tag].json and look_log.txt; the pictures to unreal/import/shots/look[_tag]/<name>.png.
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
TAG = os.environ.get('WTC_TAG', '')
SHOTS = os.path.join(IMPORT, 'shots', 'look' + (f'_{TAG}' if TAG else '')); os.makedirs(SHOTS, exist_ok=True)
SPEC = json.load(open(os.environ['WTC_LOOK'], encoding='utf-8'))
FT = 30.48
LOG = open(os.path.join(IMPORT, 'look_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()

def ue(p):   # the model's feet (x, El, z) -> Unreal cm (X = x, Y = z, Z = El - 302)
    return [p[0] * FT, p[2] * FT, (p[1] - 302) * FT]
def rot_to(a, b):
    d = [b[i] - a[i] for i in range(3)]
    return unreal.Rotator(roll=0.0, pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), yaw=math.degrees(math.atan2(d[1], d[0])))

world = unreal.find_object(None, '/Game/Maps/Site.Site')
pc = unreal.GameplayStatics.get_player_controller(world, 0); pawn = pc.get_controlled_pawn()
con = lambda c: unreal.SystemLibrary.execute_console_command(world, c)
pc.explore(); pc.set_mouse_free(True); pawn.drive(0.0, 0.0, False, False, False)
con('t.MaxFPS 0'); con('r.VSync 0')
R = {'tag': TAG, 'views': [], 'traces': [], 'meshes': None}

# ---- the traces: what the body's collision has under each point
def trace(t):
    xs = [t['x'][0] + i * t['step'] for i in range(int(round((t['x'][1] - t['x'][0]) / t['step'])) + 1)]
    zs = [t['z'][0] + i * t['step'] for i in range(int(round((t['z'][1] - t['z'][0]) / t['step'])) + 1)]
    els, slanted, miss, comps = [], 0, 0, {}
    for x in xs:
        for z in zs:
            a, b = ue([x, t['from'], z]), ue([x, t['to'], z])
            r = unreal.SystemLibrary.line_trace_single(world, unreal.Vector(*a), unreal.Vector(*b), unreal.TraceTypeQuery.TRACE_TYPE_QUERY1, False, [pawn],
                                                       unreal.DrawDebugTrace.NONE, True)
            hit = r[1] if isinstance(r, tuple) else r
            tt = hit.to_tuple() if hit is not None else None
            if not tt or not tt[0]: miss += 1; continue
            p, n, comp = tt[5], tt[7], tt[10]
            els.append(p.z / FT + 302)
            if n.z < math.cos(math.radians(5)): slanted += 1
            name = comp.get_owner().get_actor_label() if comp else '?'
            comps[name] = comps.get(name, 0) + 1
    n = len(xs) * len(zs)
    s = sorted(els); q = lambda f: s[min(len(s) - 1, int(f * len(s)))] if s else None
    out = {'name': t['name'], 'points': n, 'missed': miss, 'slanted_over_5deg': slanted, 'el_min': s[0] if s else None, 'el_p05': q(0.05),
           'el_p50': q(0.5), 'el_max': s[-1] if s else None, 'by': dict(sorted(comps.items(), key=lambda kv: -kv[1])[:6])}
    log('trace', json.dumps(out)); return out
for t in SPEC.get('traces', []): R['traces'].append(trace(t))

if SPEC.get('meshes'):
    rows = []
    for a in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.StaticMeshActor):
        m = a.static_mesh_component.static_mesh
        if not m: continue
        row = {'mesh': m.get_name(), 'fallback': m.get_num_triangles(0)}
        try: row['nanite'] = m.get_num_nanite_triangles()
        except Exception: pass
        rows.append(row)
    fb = sum(r['fallback'] for r in rows); nn = sum(r.get('nanite', 0) for r in rows)
    R['meshes'] = {'pieces': len(rows), 'fallback_triangles': fb, 'nanite_triangles': nn or None,
                   'smallest_share': sorted(rows, key=lambda r: r['fallback'] / max(1, r.get('nanite', r['fallback'])))[:8]}
    log('meshes', json.dumps(R['meshes']))

# ---- the views, one after another over the frames
SCREENS = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir())
views = SPEC.get('views', []); asked = []
st = {'i': 0, 't': 0.0, 'ev': [], 'placed': False, 'shot': False}
def post(d):
    """v2.10.7: the camera's settings tried on a view without building the game: {'bloom_intensity': 0.1, ...}, by Unreal's Python names (FPostProcessSettings); {} takes them off again"""
    if 'vol' not in st:      # (the site's own volume: priority 0, the plain view's is 1000)
        st['vol'] = next(v for v in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.PostProcessVolume) if v.get_editor_property('priority') < 1); st['own'] = st['vol'].get_editor_property('settings').copy()
    p = st['own'].copy()
    for k, x in d.items(): p.set_editor_property('override_' + k, True); p.set_editor_property(k, x)
    st['vol'].set_editor_property('settings', p)
def tick(dt):
    try: step(dt)
    except Exception as e:   # (a view that fails ends the run: it hung until it was stopped, v2.10.7)
        log('FAILED', views[min(st['i'], len(views) - 1)]['name'], repr(e)); unreal.unregister_slate_post_tick_callback(H); finish()
def step(dt):
    if st['i'] >= len(views):
        if st['t'] < 3.0: st['t'] += dt; return   # (the last picture written)
        unreal.unregister_slate_post_tick_callback(H); finish(); return
    v = views[st['i']]
    if not st['placed']:
        for c in v.get('cvars', []): con(c)
        for k, x in v.get('options', {}).items(): pc.set_option(k, x)   # (v2.19.9: the Options' own: 'work.electrical': 0 puts the lamps out)
        if 'post' in v: post(v['post'])
        if 'lamp_reach' in v:   # v2.15.16: how far the fixtures' light is reckoned (cm), tried without building the map
            for l in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.RectLight): l.get_component_by_class(unreal.RectLightComponent).set_attenuation_radius(v['lamp_reach'])
        for k, x in v.get('options', {}).items(): pc.set_option(k, x)   # v2.10.8: a layer hidden, as in the Options
        if 'systems' in v: pc.open_systems_at(v['systems'][0], v['systems'][1])   # v2.18.5: the systems' menu at a tab, these groups open
        for q in v.get('toggle', []):   # v2.18.2: doors, valves and switches turned, by a part of their label
            for a in unreal.GameplayStatics.get_all_actors_of_class(world, unreal.WTCDoor):
                if q in str(a.get_editor_property('label')): a.toggle()
        if 'time' in v: h, m, *s = [int(x) for x in v['time'].split(':')]; pc.set_time_of_day(h * 3600 + m * 60 + (s[0] if s else 0))   # v2.8.9: the clock
        if 'torch' in v: pawn.set_torch(bool(v['torch']))   # v2.14.10: the flashlight
        if v['at'] == 'sun': az, up = math.radians(pc.get_sun_angles().x - 29), math.radians(pc.get_sun_angles().y); v['at'] = [v['eye'][0] + 50 * math.sin(az) * math.cos(up), v['eye'][1] + 50 * math.sin(up), v['eye'][2] - 50 * math.cos(az) * math.cos(up)]   # (WTCClock: plan north 29 degrees)
        a, b = ue(v['eye']), ue(v['at']); pawn.set_eye_at(unreal.Vector(*a), rot_to(a, b)); st.update(placed=True, t=0.0, ev=[], shot=False)
        try: unreal.AutomationLibrary.finish_loading_before_screenshot()
        except Exception: pass
        return
    st['t'] += dt; settle = v.get('settle', 8.0)
    if st['t'] >= settle - 0.5: e = pc.get_exposure(); st['ev'].append((e.x, e.y))
    if st['t'] >= settle and not st['shot']:
        con('shot showui' if 'systems' in v else 'HighResShot 1'); asked.append(os.path.join(SHOTS, v['name'] + '.png')); st['shot'] = True
        ev = sum(e[0] for e in st['ev']) / max(1, len(st['ev'])); lum = sum(e[1] for e in st['ev']) / max(1, len(st['ev']))
        R['views'].append({'name': v['name'], 'eye': v['eye'], 'at': v['at'], 'cvars': v.get('cvars', []), 'clock': pc.get_clock_text(), 'sun': [round(pc.get_sun_angles().x, 2), round(pc.get_sun_angles().y, 2)], 'ev100': round(ev, 2), 'luminance': round(lum, 4)})
        log(f"view {v['name']}: {' | '.join(pc.get_info_text().split(chr(10))[:3])}; {pc.get_clock_text()}, EV100 {ev:.2f}, the scene's average {lum:.4g} cd/m2")
    if st['shot'] and st['t'] >= settle + 1.0: st.update(i=st['i'] + 1, placed=False, t=0.0)

def finish():
    got = sorted((f for f in glob.glob(os.path.join(SCREENS, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for src, dst in zip(got, asked): shutil.move(src, dst)
    log(f'pictures: {len(asked)} asked, {len(got)} found')
    json.dump(R, open(os.path.join(IMPORT, f"look{'_' + TAG if TAG else ''}.json"), 'w', encoding='utf-8'), indent=1)
    log('done'); LOG.close()
    if os.environ.get('WTC_QUIT') == '1': con('quit')
H = unreal.register_slate_post_tick_callback(tick)
