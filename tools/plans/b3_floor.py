"""v2.21.5: the conduits in B3's slab -> data/tower_a/b3_floor.json (src/building/b3_elec.ts draws them): E-A-5 rev 1's long dashes, the receptacles' circuits RPCSL2A-1 to -6 and -8 (cleaning) and the pits' own, ERPCSL2A-2 and -4; how they run: floor_kit.py (ASSUMED).
  python tools/plans/b3_floor.py <site.tsv>      (site_dump.ts ... 272.2 274.3); better: BEST=<file> SEED=1 (2, 3 ...) at once, then BEST=<file> python tools/plans/b3_floor.py pick"""
import json, os, sys
import floor_kit as K
D = json.load(open(os.path.join(K.ROOT, 'data/tower_a/b3_elec.json'), encoding='utf-8'))['wall']
def of(c, *kinds): return [n for n, w in enumerate(D) if w['circuit'] == c and w['kind'] in kinds]
LO, HI = 273.767, 273.891      # (over the beams' flanges, all but a few; 0.85" of concrete over the upper ones)
RPC = lambda k: (5.18 + .2 * k, 2.17)      # (under the receptacle panel, along closet C's north wall)
CIRC = [(str(c), lv, of(f'RPCSL2A-{c}', 'duplex', 'clean'), RPC(k), 277) for k, (c, lv) in enumerate(((4, HI), (2, LO), (6, LO), (8, HI), (5, LO), (3, HI), (1, LO)))]
CIRC += [('ERPCSL2A-2', HI, of('ERPCSL2A-2', 'swrec'), (5.6, 4.62), 277), ('ERPCSL2A-4', LO, of('ERPCSL2A-4', 'swrec'), (5.6, 5.02), 277)]
O = dict(floor=274, elec='b3_elec.json', out='b3_floor.json', src='tools/plans/b3_floor.py (E-A-5 rev 1: the circuits, "concealed in floor"; order and ways ASSUMED)', site=sys.argv[1], slab=r'^arch:b3:(slab|band)$', skip=r'^arch:b3:(slab|band|edge)$|^arch:(paint|b3p)|^slurry|:hanger|^elec:b3:|^arch:(b4c|light)', levels=[LO, HI], circ=CIRC)
sys.exit((K.pick(O, os.environ['BEST']) if sys.argv[1] == 'pick' else K.lay(O, int(os.environ.get('SECONDS_', 50)))) and 0)
