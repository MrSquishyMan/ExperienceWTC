"""v2.19.15: two players in F.E. 50 (the user: "in the elevators, sometimes visiting players will fall through the floor"): python unreal/run.py ride, 2 1/2 minutes.  Two games on this computer over its own loop, on a port of
their own; the visitor's line is made as a poor house network's (40 ms late, 30 more or less, 2 in a hundred lost).  Both stand in the car, it goes from floor to floor, the visitor stands, walks and jumps; each game writes how
far each body's feet come under the car's floor as that game shows it.  unreal/import/lan_host.txt, lan_visitor.txt
"""
import json, os, time
import unreal

HERE = os.path.dirname(os.path.abspath(__file__)); IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
PART = os.environ['WTC_PART']; HOST = PART == 'host'; T0 = time.time(); FT = 30.48
LOG = open(os.path.join(IMPORT, f'lan_{PART}.txt'), 'w', encoding='utf-8')
def log(*a): s = f'[{time.time() - T0:6.1f}s] {PART}: ' + ' '.join(str(x) for x in a); unreal.log(s); LOG.write(s + '\n'); LOG.flush()
R = []
def check(name, ok, got=''): R.append(bool(ok)); log('ok  ' if ok else 'FAIL', name, got)
def world(): return unreal.find_object(None, '/Game/Maps/Site.Site')
def pc(): return unreal.GameplayStatics.get_player_controller(world(), 0)
def pawn(): return pc().get_controlled_pawn()
def con(c): unreal.SystemLibrary.execute_console_command(world(), c)
def other(): b = [x for x in unreal.GameplayStatics.get_all_actors_of_class(world(), unreal.WTCCharacter) if x != pawn()]; return b[0] if len(b) == 1 else None
def say(name, what): p = os.path.join(IMPORT, f'lan_say_{name}.json'); json.dump(what, open(p + '.tmp', 'w')); os.replace(p + '.tmp', p)
def told(name):
    try: return json.load(open(os.path.join(IMPORT, f'lan_say_{name}.json')))
    except (OSError, ValueError): return None
I = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); L = I['lifts'][0]; PIV = I['doors'][L['doors'][0]]['movers'][0]['at'][0]; FLOOR = (242 - 302) * FT; F = {q['n']: q['y'] for q in L['floors']}
def lift(): return unreal.GameplayStatics.get_actor_of_class(world(), unreal.WTCLift)
def ref():   # a piece of the car's platform: where this game shows the car
    for p in lift().get_editor_property('car'):
        a = p.get_editor_property('piece')
        if a and p.get_editor_property('a') == 1 and p.get_editor_property('b') == 1: return a
def feet(b): return b.get_actor_location().z - b.get_component_by_class(unreal.CapsuleComponent).get_scaled_capsule_half_height()
def aboard(b): q = b.get_actor_location(); return abs(q.x - PIV[0]) < 5 * FT and -9 * FT < q.y - PIV[1] < 0
TRIP = ['9', 'B4', '15', 'B6']
Z = {}
def low(b): return feet(b) - FLOOR - (Z['ref'].get_actor_location().z - Z['z0'])
def stand(b, x, y, up=0.0): b.set_eye_at(unreal.Vector(x, y, FLOOR + 5.5 * FT + up), unreal.Rotator(roll=0, pitch=0, yaw=0)); b.set_god(False)   # (set_eye_at alone leaves the body flying)
def start(): Z['ref'] = ref(); Z['z0'] = ref().get_actor_location().z - lift().get_pos() * FT
def ride(who):
    """every frame until the host says the trip is over: the lowest each body was under the floor, and how often it fell"""
    W = {k: [0.0, 0, False] for k in who}; jumps = steps = 0; last = Z['ref'].get_actor_location().z; t = time.time(); most = 0.0
    while not told('trip_over'):
        z = Z['ref'].get_actor_location().z; most = max(most, abs(z - last)); steps += z != last; last = z
        for k, get in who.items():
            b = get()
            if not b: continue
            q = low(b); w = W[k]
            if not aboard(b) and q > -1.0 * FT:   # (gone out by the door on its own feet: no fall)
                if abs(q) < FT: W['out'] = W.get('out', 0) + 1
                continue
            w[0] = min(w[0], q)
            if q < -1.0 * FT and not w[2]: w[1] += 1; log(f'{k}: {q / FT:+.1f} ft from the floor, the car at {lift().get_pos():.1f} ft, {lift().get_vel():+.1f} ft/s')
            w[2] = q < -1.0 * FT
        if not HOST:
            s = (time.time() - t) % 9.0; p = pawn(); p.drive(0.5 if 3 < s < 6 and abs(lift().get_vel()) > 1 else 0.0, 0.0, False, s > 6 and s % 1.2 < 0.1, False); p.set_look(unreal.Rotator(roll=0, pitch=0, yaw=(time.time() - t) * 90 % 360 - 180))
            # (fallen out: put back in, as one would come again)
            if W['me'][2]: stand(p, PIV[0], PIV[1] - 4 * FT, z - Z['z0']); W['me'][2] = False; yield 0.3
        yield 0.0
    log(f"the car moved in {steps} pictures, {most / FT:.2f} ft at most in one; somebody outside the car in {W.get('out', 0)}"); Z['W'] = W

def steps_host():
    yield 6.0
    c = pc(); c.lan('name Host One'); c.explore(); yield 1.0; r = c.lan('host'); check('hosting, on a port of its own', r.startswith('hosting ') and ':' not in r.split(' ')[1], r.split(' ')[0]); say('open', r.split(' ')[1])
    yield lambda: other() is not None and told('in')
    start(); stand(pawn(), PIV[0] + 60, PIV[1] - 5 * FT); pawn().drive(0, 0, False, False, False); say('car', 1)
    yield lambda: told('aboard'); yield 1.0; check('both in the car', aboard(other()) and aboard(pawn()) and abs(low(other())) < 8, f'{low(other()):.1f} cm')
    g = ride({'me': pawn, 'the visitor': other}); l = lift()
    def trip():
        for n in TRIP:
            l.press('b6' if n == 'B6' else 'f' + n.lower() if n[0] == 'B' and ('f' + n.lower()) in {c['id'] for c in L['controls']} else 'f' + n)
            t = time.time()
            while time.time() - t < 45 and not (abs(l.get_pos() - F[n]) < 0.02 and l.get_vel() == 0): yield
            log(f'at {n}: {l.get_pos():.2f} ft'); t = time.time()
            while time.time() - t < 1.0: yield
            l.press('close')
        say('trip_over', 1)
    t = trip()
    for w in g:
        next(t, None); yield w
    W = Z['W']; check("the visitor stays on the floor, as the host sees it", W['the visitor'][1] == 0 and W['the visitor'][0] > -0.5 * FT, f"{W['the visitor'][1]} falls, {W['the visitor'][0] / FT:.2f} ft at the lowest"); check('so does the host', W['me'][1] == 0 and W['me'][0] > -0.5 * FT, f"{W['me'][0] / FT:.2f} ft")
    yield lambda: told('done')

def steps_visitor():
    yield 6.0
    pc().lan('name Visitor Two'); yield lambda: told('open'); pc().lan('join ' + told('open'))
    yield lambda: pc() and pawn() and pc().lan('').startswith('visiting') and pc().get_menu_state().startswith('play')
    yield 1.0; say('in', 1); yield lambda: told('car'); con('NetEmulation.PktLag 40'); con('NetEmulation.PktLagVariance 30'); con('NetEmulation.PktLoss 2'); start(); p = pawn()
    stand(p, PIV[0], PIV[1] - 4 * FT); p.drive(0, 0, False, False, False); yield 1.5; say('aboard', 1)
    yield from ride({'me': pawn, 'the host': other}); W = Z['W']
    check('the visitor stays on the floor, on its own screen', W['me'][1] == 0 and W['me'][0] > -0.5 * FT, f"{W['me'][1]} falls, {W['me'][0] / FT:.2f} ft at the lowest"); check('so does the host there', W['the host'][1] == 0, f"{W['the host'][1]} falls, {W['the host'][0] / FT:.2f} ft"); say('done', 1); yield 1.0

G = steps_host() if HOST else steps_visitor(); W0 = {'until': time.time(), 'for': None}
def tick(dt):
    W = W0
    if W['for']:
        ok = False
        try: ok = W['for']()
        except Exception: pass
        if not ok:
            if time.time() < W['until']: return
            check('waited 90 s for the other', False, f'step {len(R)}')
    elif time.time() < W['until']: return
    try: n = next(G); W.update(until=time.time() + (90.0 if callable(n) else n)); W['for'] = n if callable(n) else None
    except StopIteration: unreal.unregister_slate_post_tick_callback(H); end()
    except Exception as e: log('FAIL', repr(e)); R.append(False); unreal.unregister_slate_post_tick_callback(H); end()
def end(): log(f"{'ALL OK' if all(R) else 'SOME FAILED'}: {sum(R)} of {len(R)}"); LOG.close(); con('quit')
con('t.MaxFPS 60'); pc().set_option('view', 1)   # (two games at once: the True-Color view from the start, the user, v2.19.15: "both test windows with shaded graphics is not good for the machine")
H = unreal.register_slate_post_tick_callback(tick)
