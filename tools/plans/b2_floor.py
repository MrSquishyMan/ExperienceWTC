"""v2.22.5: the conduits in B2's slab -> data/tower_a/b2_floor.json (src/building/b2_elec.ts draws them): E-A-6 rev 1's long dashes, the receptacles' circuits RPCSL1A-1 to -4 and -5, -7 (cleaning); how they run: floor_kit.py (ASSUMED).
  python tools/plans/b2_floor.py <site.tsv>      (site_dump.ts ... 282 284.4); better: BEST=<file> SEED=1 (2, 3 ...) at once, then BEST=<file> python tools/plans/b2_floor.py pick"""
import json, os, sys
import floor_kit as K
D = json.load(open(os.path.join(K.ROOT, 'data/tower_a/b2_elec.json'), encoding='utf-8'))['wall']
def of(c, *kinds): return [n for n, w in enumerate(D) if w['circuit'] == c and w['kind'] in kinds]
LO, HI = 283.767, 283.891      # (as B3's: over the beams' flanges, 0.85" of concrete over the upper ones)
RPC = lambda k: (6.95 + .2 * k, 2.17)      # (under the receptacle panel, E 96.8 - 95.2, along closet C's north wall)
CIRC = [(str(c), lv, of(f'RPCSL1A-{c}', 'duplex', 'clean'), RPC(k), 287, *(['low'] if c in (5, 7) else [])) for k, (c, lv) in enumerate(((4, HI), (7, LO), (2, HI), (5, LO), (3, LO), (1, HI)))]      # (the cleaning receptacles' boxes: their conduits turn up to the slab's top, which the upper level has no room for)
O = dict(floor=284, elec='b2_elec.json', out='b2_floor.json', src='tools/plans/b2_floor.py (E-A-6 rev 1: the circuits, "concealed in floor"; order and ways ASSUMED)', site=sys.argv[1], slab=r'^arch:b2:(slab|band)$', skip=r'^arch:b2:(slab|band|edge)$|^arch:(paint|b2p)|^slurry|:hanger|^elec:b2:|^arch:(b3c|light)', levels=[LO, HI], circ=CIRC)
if __name__ == '__main__': sys.exit((K.pick(O, os.environ['BEST']) if sys.argv[1] == 'pick' else K.lay(O, int(os.environ.get('SECONDS_', 50)))) and 0)
