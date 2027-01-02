"""v2.14.11: the LAN's test (WTCLan): two games on this computer, over the computer's own loop (127.0.0.1: nothing reaches the network, and Windows
has nothing to ask).  One hosts, the other is told a wrong code, then a code nobody answers to, then the host's address; the visitor's clock and layers are the
host's from the start and after the host turns or changes them, and cannot be changed by the visitor; each sees the other where the other says it is, walking,
crouched, with its flashlight; a trench's cover lifted by the visitor is lifted in both games; the host stops: the visitor is home again, told so, with its own
layers; the host walks on.  Each part writes what it sees to unreal/import/lan_<part>.txt; the two speak through files there.  Pictures: unreal/import/shots/lan/
Run through the launcher: python unreal/run.py lan
"""
import glob, json, math, os, shutil, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
SHOTS = os.path.join(IMPORT, 'shots', 'lan'); os.makedirs(SHOTS, exist_ok=True)
PART = os.environ['WTC_PART']; HOST = PART == 'host'; T0 = time.time(); FT = 30.48
LOG = open(os.path.join(IMPORT, f'lan_{PART}.txt'), 'w', encoding='utf-8')
def log(*a):
    s = f'[{time.time() - T0:6.1f}s] {PART}: ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
R = []
def check(name, ok, got=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', name, got)
def world(): return unreal.find_object(None, '/Game/Maps/Site.Site')
def pc(): return unreal.GameplayStatics.get_player_controller(world(), 0)
def pawn(): return pc().get_controlled_pawn()
def con(c): unreal.SystemLibrary.execute_console_command(world(), c)
def bodies(): return unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.WTCCharacter)
def other(): b = [x for x in bodies() if x != pawn()]; return b[0] if len(b) == 1 else None
def xyz(v): return [round(v.x, 1), round(v.y, 1), round(v.z, 1)]
def dist(a, b): return math.dist(a, b)
def say(name, what): p = os.path.join(IMPORT, f'lan_say_{name}.json'); json.dump(what, open(p + '.tmp', 'w')); os.replace(p + '.tmp', p)
def told(name):
    try: return json.load(open(os.path.join(IMPORT, f'lan_say_{name}.json')))
    except (OSError, ValueError): return None
def clock(): return {'at': time.time(), 'clock': pc().get_time_of_day()}
def shot(name): shots.append(name); con('shot showui')
shots = []; S = {}
LAY = ['show.concrete', 'show.mechanical', 'work.mechanical']
layers = lambda: [pc().get_option(x) for x in LAY]
START = None

def door(i): return next(d for d in unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.WTCDoor) if d.get_editor_property('index') == i)

def steps_host():
    """yields: a number of seconds to wait, or a function to wait for (30 s at most)"""
    yield 6.0
    c = pc(); c.lan('name Host One'); c.explore(); yield 1.0
    c.set_option('day', 60); c.set_option('show.concrete', 0); c.set_time_of_day(14 * 3600); yield 3.0   # (the layer gone and the light turned first)
    a = clock(); yield 3.0; b = clock(); went = b['clock'] - a['clock']; real = b['at'] - a['at']
    check('the day runs in the walk, 60 seconds of it to the second', abs(went - 60 * real) < 8, f'{went} s in {real:.2f} s')
    r = c.lan('host'); check('hosting: a code of seven', r.startswith('hosting ') and len(r.split(' ')[1]) == 8, 'a code is shown' if r.startswith('hosting') else r)
    pawn().set_torch(True); say('open', r.split(' ')[1])
    yield lambda: other() is not None and told('in')
    check('both names', 'Host One, Visitor Two' in c.lan(''), c.lan('').split(' | ')[1])
    yield 2.0; say('clock1', clock() | {'speed': 60}); say('me', xyz(pawn().get_actor_location()))
    yield lambda: told('placed'); yield 1.0
    v = other(); p = told('placed'); check('the visitor where its own game has it', dist(xyz(v.get_actor_location()), p) < 5, f'{dist(xyz(v.get_actor_location()), p):.1f} cm off')
    pawn().set_eye_at(unreal.Vector(p[0] - 330, p[1] + 60, p[2] + 60), unreal.Rotator(roll=0, pitch=-6, yaw=-10)); say('host_eye', 1); yield 3.0
    shot('host_sees_visitor'); yield 1.0; a = v.shows_name()
    say('duck', 1); yield lambda: told('ducked'); yield 1.0; b = v.shows_name(); shot('host_sees_no_name'); yield 1.0; say('stand', 1); yield lambda: told('stood'); yield 1.0
    check("the visitor's name over its head, gone while it crouches, back when it stands", a and not b and v.shows_name(), f'{a}, {b}, {v.shows_name()}'); say('seen', 1)
    # v2.20.16: on hands and knees; then the host on its feet in the visitor's way: neither goes through the other
    yield lambda: told('crawled'); yield 1.0; w = told('crawled'); v = other(); o = v.get_actor_location(); check('the visitor on hands and knees here too, its floor the same', v.is_crawling() and dist(xyz(o), w) < 6, f'{v.is_crawling()}, {dist(xyz(o), w):.1f} cm off'); shot('host_sees_crawl'); yield 1.0; say('up', 1); yield lambda: told('risen'); yield 1.0
    w = told('risen'); me = pawn(); me.set_eye_at(unreal.Vector(w[0] + 4 * FT * w[3], w[1] + 4 * FT * w[4], w[2] + 80), unreal.Rotator(roll=0, pitch=0, yaw=math.degrees(math.atan2(-w[4], -w[3])))); me.set_god(False); yield 1.2; say('in_the_way', xyz(me.get_actor_location())); yield lambda: told('bumped'); q = me.get_actor_location(); o = other().get_actor_location(); check('two players do not go through one another', 40 < math.hypot(o.x - q.x, o.y - q.y) < 90, f'{math.hypot(o.x - q.x, o.y - q.y):.0f} cm apart'); shot('host_bumped'); yield 1.0
    me.set_eye_at(unreal.Vector(p[0] - 330, p[1] + 60, p[2] + 60), unreal.Rotator(roll=0, pitch=-6, yaw=-10)); say('clear', 1)
    yield lambda: told('walked'); yield 0.6
    w = told('walked'); check('... and after it has walked', dist(xyz(other().get_actor_location()), w) < 8, f"{dist(xyz(other().get_actor_location()), w):.1f} cm off, {dist(w, p) / FT:.1f} ft walked")
    check("the visitor's flashlight on here too", other().is_torch_on(), other().is_torch_on())
    c.set_option('show.concrete', 1); c.set_option('show.mechanical', 0); c.set_option('day', 0); c.set_time_of_day(9 * 3600); yield 0.5
    say('changed', layers())
    yield lambda: told('lifted'); yield 2.5
    A = {xyz(x.get_home()).__str__(): x for x in unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.WTCCover)}
    q = told('lifted'); check('the cover the visitor lifted is lifted here, at the same place', A[str(q['home'])].is_aside() and dist(xyz(A[str(q['home'])].get_actor_location()), q['at']) < 1, xyz(A[str(q['home'])].get_actor_location()))
    # v2.15.15: Stair 3's door at B6, opened by the visitor, shut by its closer on the host
    yield lambda: told('door'); yield 0.6; dr = door(10); check('the door the visitor opened is open here', dr.get_open() > 0.999, f'{dr.get_open():.2f}'); say('door_seen', 1)
    yield lambda: told('door_left'); yield 5.5; check('its closer has shut it here', dr.get_open() < 0.001, f'{dr.get_open():.2f}'); yield lambda: told('door_shut'); c.set_option('visitkeys', 1); say('keys', 1); yield lambda: told('turned') is not None; yield 0.6; check('the lock the visitor turned is turned here', dr.is_keyed() == told('turned'), dr.is_keyed()); c.set_option('visitkeys', 0)
    c.pause_walk(); yield 0.5; check('the host on its pause menu: the site goes on for the others', not unreal.GameplayStatics.is_game_paused(world())); c.open_menu_panel('lan'); yield 1.0; shot('host_menu'); yield 1.0
    c.resume(); c.lan('stop'); say('stopped', 1); yield 2.0
    check('hosting ended: alone again, walking', c.lan('').startswith('off') and other() is None and c.is_walking() if hasattr(c, 'is_walking') else c.lan('').startswith('off') and other() is None, c.lan(''))
    yield lambda: told('home')

def steps_visitor():
    yield 6.0
    c = pc(); c.lan('name Visitor Two'); own = layers()
    r = c.lan('join 123-4567'); check('a wrong code is told so at once', r.startswith('off') and 'no code' in r, r)
    c.open_menu_panel('lan'); yield 1.0; shot('visitor_menu'); yield 1.0
    c.lan('join 127.0.0.1:7999'); yield 1.0; r = c.lan(''); check('looking for the host', r.startswith('joining'), r); yield 0.5; shot('visitor_looking')
    yield 12.5; r = pc().lan(''); check('nobody there: told so after 12 s, still on the menu', r.startswith('off') and 'No host answered' in r and 'menu' in pc().get_menu_state(), r)
    yield lambda: told('open')
    pc().lan('join ' + told('open').lower().replace('-', ' ')); t = time.time()
    yield lambda: pc() and pawn() and pc().lan('').startswith('visiting') and pc().get_menu_state().startswith('play')
    log(f'in after {time.time() - t:.1f} s'); yield 1.0; say('in', 1)
    c = pc(); check('in the walk at the start, with the host', other() is not None and c.get_menu_state().startswith('play'), c.get_menu_state())
    check("the host's layers, not its own", layers() == [0.0, 1.0, 1.0] or layers()[0] == 0.0, f'{layers()}, its own {own}')
    check('they cannot be changed here', not c.set_option('show.concrete', 1) and layers()[0] == 0.0)
    yield lambda: told('clock1'); yield 1.0
    h = told('clock1'); m = clock(); should = h['clock'] + (m['at'] - h['at']) * h['speed']
    check("the clock is the host's, and runs with it", abs(m['clock'] - should) < 30, f"{c.get_clock_text()}, {m['clock'] - should:+.0f} s of the day off")
    c.set_time_of_day(3 * 3600); check('it cannot be turned here', abs(c.get_time_of_day() - m['clock']) < 30, c.get_clock_text())
    a = unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.PlayerStart)[0].get_actor_location(); y = unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.PlayerStart)[0].get_actor_rotation().yaw
    d = [math.cos(math.radians(y)), math.sin(math.radians(y))]
    p = pawn(); p.set_look(unreal.Rotator(roll=0, pitch=-5, yaw=y)); p.set_torch(True); p.drive(0, 0, False, False, False); yield 1.0; say('placed', xyz(p.get_actor_location()))
    yield lambda: told('duck'); p.drive(0.0, 0.0, False, False, True); yield 1.0; say('ducked', 1); yield lambda: told('stand'); p.drive(0.0, 0.0, False, False, False); yield 1.0; say('stood', 1)
    yield lambda: told('seen'); p.set_crawl(True); yield 1.5; say('crawled', xyz(p.get_actor_location())); yield lambda: told('up'); p.set_crawl(False); yield 1.0; say('risen', xyz(p.get_actor_location()) + d)
    yield lambda: told('in_the_way'); yield 0.8; b = p.get_actor_location(); p.drive(1.0, 0.0, False, False, False); yield 1.6; p.drive(0.0, 0.0, False, False, False); yield 0.6; o = other().get_actor_location(); e = p.get_actor_location(); check('the host stands in its way here too', 40 < math.hypot(o.x - e.x, o.y - e.y) < 90, f'{math.hypot(o.x - e.x, o.y - e.y):.0f} cm apart after {math.hypot(e.x - b.x, e.y - b.y) / FT:.1f} ft'); say('bumped', 1); yield lambda: told('clear'); yield 0.6
    p.drive(1.0, 0.0, False, False, False); yield 2.0; p.drive(0.0, 0.0, False, False, False); yield 1.0; say('walked', xyz(p.get_actor_location()))
    q = other().get_actor_location(); e = p.get_actor_location(); v = [q.x - e.x, q.y - e.y, q.z - e.z]; p.set_look(unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2] - 60, math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0])))); yield 2.0; shot('visitor_sees_host'); yield 1.0
    yield lambda: told('changed'); yield 2.5
    check("the host's changes are here", layers() == told('changed') and abs(c.get_time_of_day() - 9 * 3600) <= 1, f'{layers()} {c.get_clock_text()}')
    A = unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.WTCCover); it = sorted((a for a in A if a.get_actor_bounds(False)[1].x > 55 and a.get_actor_bounds(False)[1].y < 40), key=lambda a: math.hypot(a.get_home().x + 35 * FT, a.get_home().y - 77.2 * FT))[0]; h0 = it.get_home()
    side = 1 if it.find_place().y > h0.y else -1   # (as the walk's test stands: 2.2 ft from its middle, on the other side from where it will lie)
    p.set_eye_at(unreal.Vector(h0.x, h0.y - side * 2.2 * FT, h0.z + 5.4 * FT), unreal.Rotator(roll=0, pitch=-math.degrees(math.atan2(5.4, 2.2)), yaw=90 * side)); yield 1.5
    log('hint', p.get_hint()); u = p.use(); yield 2.5
    check('the cover lifted here through the host', u and it.is_aside(), xyz(it.get_actor_location())); say('lifted', {'home': xyz(h0), 'at': xyz(it.get_actor_location())})
    d = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors'][10]; m = d['movers'][0]; y0, y1, q = math.radians(m['yaw'][0]), math.radians(m['yaw'][-1]), m['at'][0]; r = d['reach'] / 2
    mid = [q[0] - math.sin(y0) * r, q[1] + math.cos(y0) * r, q[2] + 2.6 * FT]; eye = [mid[0] + math.sin(y1) * 2.9 * FT, mid[1] - math.cos(y1) * 2.9 * FT, q[2] + 5.3 * FT]; v = [mid[i] - eye[i] for i in range(3)]
    p.set_eye_at(unreal.Vector(*eye), unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0])))); yield 1.0
    dr = door(10); u = p.use(); yield 1.8; check('a door opened here through the host', u and dr.get_open() > 0.999, f'{dr.get_open():.2f}'); say('door', 1); yield lambda: told('door_seen')
    p.set_eye_at(unreal.Vector(h0.x, h0.y - side * 2.2 * FT, h0.z + 5.4 * FT), unreal.Rotator(roll=0, pitch=0, yaw=90 * side)); say('door_left', 1); yield 6.5
    check("the host's closer has shut it here too", dr.get_open() < 0.001, f'{dr.get_open():.2f}')
    # v2.21.11 (the user: "Visitor Permissions"): without the host's leave no key turns here; with it, it does, on both sides
    l = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors'][10]['lock']; k, o = l['at'], l['out']; e = [k[0] + o[0] * 1.9 * FT, k[1] + o[1] * 1.9 * FT, k[2] + 1.2 * FT]; v = [k[i] - e[i] for i in range(3)]; turn = unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0])))
    e[2] = q[2] + 5.45 * FT; v = [k[i] - e[i] for i in range(3)]; turn = unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0]))); p.set_eye_at(unreal.Vector(*e), turn); p.set_god(False); yield 1.0; was = dr.is_keyed(); h = p.get_hint(); p.use(); yield 1.5; check('without the host\'s leave the visitor has no key', 'only the host' in h and dr.is_keyed() == was, repr(h))
    # v2.22.11 (the user: "LAN visitors that do not have key permissions should still be able to use thumb turn locks but not key holes"; "toilet stalls should be lockable"): still without leave: a thumbturn turns, the cylinder of the same door does not; a stall is bolted from inside, and nobody opens it from outside
    D = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['doors']; T = next(i for i, x in enumerate(D) if x.get('lock') and any(x['lock']['back']) and not x['keyed'] and any(m.get('key') for m in x['movers'])); B = next(i for i, x in enumerate(D) if (x.get('lock') or {}).get('latch'))
    def before(i, side, far, k=None):   # (side 1: where the lock's `out` points)
        l = D[i]['lock']; o = l['out']; k = k or l['at']; f = D[i]['movers'][0]['at'][0][2] - (FT if l.get('latch') else 0); e = [k[0] + side * o[0] * far * FT, k[1] + side * o[1] * far * FT, f + 5.45 * FT]; v = [k[j] - e[j] for j in range(3)]
        p.set_god(True); p.set_eye_at(unreal.Vector(*e), unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0])))); p.set_god(False)
    def at_it(i):   # (v2.22.12: on its feet before a stall's bolt the eye is not quite where it was put: looked at anew from there)
        k = D[i]['lock']['at']; c = unreal.GameplayStatics.get_player_camera_manager(world(), 0).get_camera_location(); v = [k[0] - c.x, k[1] - c.y, k[2] - c.z]; p.set_look(unreal.Rotator(roll=0, pitch=math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))), yaw=math.degrees(math.atan2(v[1], v[0]))))
    t = door(T); before(T, 1, 1.9); yield 1.5; h = p.get_hint(); p.use(); yield 1.5; check(f"{D[T]['label']}: no key for its cylinder", 'only the host' in h and not t.is_keyed(), repr(h))
    before(T, -1, 1.9, D[T]['lock']['back']); yield 1.5; h = p.get_hint(); p.use(); yield 1.5; check('... but its thumbturn locks it', 'only the host' not in h and t.is_keyed(), repr(h)); p.use(); yield 1.5; check('... and unlocks it', not t.is_keyed(), repr(p.get_hint()))
    b = door(B); before(B, 1, 1.5); yield 1.2; at_it(B); yield 0.6; h = p.get_hint(); p.use(); yield 1.5; check('a toilet stall bolted from inside', 'bolt' in h and b.is_keyed(), repr(h)); before(B, -1, 2.2); yield 1.2; at_it(B); yield 0.6; h = p.get_hint(); p.use(); yield 1.5; check('from outside it is occupied and stays shut', h == 'occupied' and b.is_keyed() and b.get_open() < 0.001, repr(h))
    before(B, 1, 1.5); yield 1.2; at_it(B); yield 0.6; p.use(); yield 1.5; check('the bolt drawn back from inside', not b.is_keyed(), repr(p.get_hint())); say('door_shut', 1); p.set_god(True); p.set_eye_at(unreal.Vector(*e), turn); p.set_god(False)
    yield lambda: told('keys'); yield 1.5; h = p.get_hint(); p.use(); yield 1.5; check('with it the key turns', 'only the host' not in h and dr.is_keyed() != was, repr(h)); say('turned', dr.is_keyed())
    yield lambda: told('stopped'); yield lambda: pc() and pc().lan('').startswith('off') and pc().get_menu_state().startswith('menu')
    yield 2.0; c = pc(); check('the host has stopped: home, on the main menu, told why, its own layers back', c.get_menu_state() == 'menu/lan' and 'over' in c.lan('') and layers() == own, f"{c.get_menu_state()} {c.lan('')} {layers()}")
    shot('visitor_home'); yield 1.0; say('home', 1)

G = steps_host() if HOST else steps_visitor(); W = {'until': time.time(), 'for': None}
def tick(dt):
    if W['for']:
        ok = False
        try: ok = W['for']()
        except Exception: pass
        if not ok:
            if time.time() < W['until']: return
            check('waited 60 s for the other', False, f'step {len(R)}')
    elif time.time() < W['until']: return
    try:
        n = next(G); W.update(until=time.time() + (60.0 if callable(n) else n)); W['for'] = n if callable(n) else None
    except StopIteration: unreal.unregister_slate_post_tick_callback(H); end()
    except Exception as e: log('FAIL', repr(e)); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end():
    d = unreal.Paths.convert_relative_path_to_full(unreal.Paths.screen_shot_dir())
    got = sorted((f for f in glob.glob(os.path.join(d, '**', '*.png'), recursive=True) if os.path.getmtime(f) >= T0), key=os.path.getmtime)
    for f, n in zip(got, shots): shutil.move(f, os.path.join(SHOTS, n + '.png'))
    log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60'); pc().set_option('view', 1)   # (two games at once: the True-Color view from the start, the user, v2.19.15: "both test windows with shaded graphics is not good for the machine")
H = unreal.register_slate_post_tick_callback(tick)
