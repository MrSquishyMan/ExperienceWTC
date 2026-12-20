"""v2.7.10: the ways the walking body climbs, and where the metal underfoot is a grating or a stair, put in the map (/Game/Maps/Site) as one
actor, AWTCWays (Source/WTC1/WTCWays.h), from site.json's `ways` (tools/unreal/export.ts: the viewer's world.ladders and world.climbs, and the
boxes round the gratings' and the stairs' pieces; Unreal's centimetres and axes).  Run by build_site.py after the import, or alone (python
unreal/run.py ways: a minute; after an export, when only the ways changed).  Writes its log to unreal/import/build_ways_log.txt.
"""
import json, os, time, traceback
import unreal

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.normpath(os.path.join(HERE, '..', 'import'))
LOGF = open(os.path.join(IMPORT, 'build_ways_log.txt'), 'w', encoding='utf-8'); T0 = time.time()
def log(*a):
    s = f'[{time.time() - T0:7.1f}s] ' + ' '.join(str(x) for x in a); unreal.log(s); LOGF.write(s + '\n'); LOGF.flush()

MAP = '/Game/Maps/Site'
eas = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
les = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
ues = unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)

def struct(cls, **values):
    s = cls()
    for k, v in values.items(): s.set_editor_property(k, v)
    return s
v2 = lambda p: unreal.Vector2D(float(p[0]), float(p[1]))
v3 = lambda p: unreal.Vector(float(p[0]), float(p[1]), float(p[2]))

def build():
    world = ues.get_editor_world()
    if not world or world.get_name() != 'Site': log('level', MAP, 'loaded', les.load_level(MAP))
    ways = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8'))['ways']
    old = [a for a in eas.get_all_level_actors() if isinstance(a, unreal.WTCWays)]
    for a in old: eas.destroy_actor(a)
    a = eas.spawn_actor_from_class(unreal.WTCWays, unreal.Vector(0, 0, 0))
    a.set_actor_label('Ways (ladders, steep stairs, the sounding metal)')
    a.set_editor_property('ladders', [struct(unreal.WTCLadder, name=l['name'], layer=l['layer'], hang=v2(l['hang']), wall=v2(l['wall']), bottom=float(l['bottom']),
                                             top=float(l['top']), foot=v2(l['foot']), head=v2(l['head']), rung=float(l['rung'])) for l in ways['ladders']])
    a.set_editor_property('climbs', [struct(unreal.WTCClimb, layer=c['layer'], min=v2(c['min']), max=v2(c['max']), axis=int(c['axis']), a=v2(c['a']), b=v2(c['b']),
                                            pace=float(c['pace'])) for c in ways['climbs']])
    a.set_editor_property('surfaces', [struct(unreal.WTCSurface, kind=s['kind'], layer=s['layer'], min=v3(s['min']), max=v3(s['max'])) for s in ways['surfaces']])
    got = [len(a.get_editor_property(k)) for k in ('ladders', 'climbs', 'surfaces')]
    log(f'old ways removed {len(old)}; placed: {got[0]} ladders, {got[1]} steep stairs, {got[2]} boxes round gratings and stairs')
    for l in a.get_editor_property('ladders'): log('  ladder', l.get_editor_property('name'), round(l.get_editor_property('bottom')), '->', round(l.get_editor_property('top')), 'cm')
    if got != [len(ways['ladders']), len(ways['climbs']), len(ways['surfaces'])]: raise RuntimeError(f'placed {got}, site.json has more')
    les.save_current_level()
    log('saved')

try: build()
except Exception: log('FAILED', traceback.format_exc()); raise
finally: LOGF.close()
