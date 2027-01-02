"""v2.23.1: B1's finishes (A-A-4 rev 19, the rows "Service Level El 294'-0"") -> data/tower_a/b1_paint.json.  How: level_paint.py.
usage: python tools/plans/b1_paint.py [picture.png]
Glazed face block (code 1; white: the user) in the corridors, freight lobbies, passenger lobbies, vestibules, air locks, the loading dock vestibule and the hall before Freight Elevator 5; painted masonry (2) in Stair 3, Stair J-4, the sub-station, the
pump room, the compressor room, the mail room, the office; the janitorial office area and the janitor's closet have the spray glazed coating there (b1_walls.ts); code 3 is cement parging in the two west plenums, ceramic tile in the two toilets and face
brick on the loading platform's side (b1_walls.ts).  Closets, chambers, storages, shafts, pits, the fan room: bare (A-A-4 "unfinished"; the closets after the user's word on B4); the commissary and the maintenance storage: bare, their tenants' sheets are not in the archive.
Besides: the glazed block's outside corners (`round`), found in the plan: b1_walls.ts rounds them, as the photograph of 1 WTC's elevator lobby has them."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from level_paint import BARE, CORR, E_, PAINTED, PARGE, ROOT, paint
SEEDS = [('N - S corridor, freight lobby, main corridor, passenger lobbies', CORR, [(103.6, 140), (110, 122), (103.6, 65), (140, 88), (157, 100), (130, 100), (76, 100), (50, 100)]), ('cross corridor, corridor by the sub-station, northeast and east corridor, the hall before F.E. 5', CORR, [(100, 156), (88, 180), (60, 152), (12, 110), (28, 50)]),
         ('passage to Stair J-4', CORR, [(60, 203)]), ('south vestibule', CORR, [(35, 5)]), ('air locks', CORR, [(18, 66), (7, 66)]), ('loading dock vestibule', CORR, [(12, 40)]), ('vestibule by 215', CORR, [(3, 159)]),
         ('vestibule 1, corridor 2', CORR, [(175, 92), (190, 92)]), ('west corridor', CORR, [(203.5, 60)]),
         ('Stair 3', PAINTED, [(95, 112)]), ('Stair J-4', PAINTED, [(24, 200.5), (5, 203.5)]), ('sub-station', PAINTED, [(120, 185)]), ('pump room', PAINTED, [(25, 180)]), ('compressor room', PAINTED, [(18, 12)]), ('mail room', PAINTED, [(70, 45)]), ('office', PAINTED, [(175, 100)]),
         ('janitorial office area', PAINTED, [(70, 180)]), ('janitor\'s closet', PAINTED, [(130, 118)]), ('vestibule of the women\'s toilet', PAINTED, [(47, 113.5)]),
         ('the two toilets (code 3 is ceramic tile there)', PARGE, [(76, 122), (79, 113), (51, 118.5), (50, 124)]), ('air plenums', PARGE, [(180, 197), (190, 10)]),
         ('the loading platform (code 3 is face brick there)', PARGE, [(-2.7, 100), (-.5, 138.6), (-.5, 118.6), (-.5, 88.6)]),
         ('maintenance storage', BARE, [(130, 165)]), ('commissary', BARE, [(150, 50), (60, 15)]), ('fan room', BARE, [(190, 185)]), ('duct transfer space', BARE, [(5, 6)]), ('closet north of F.E. 5', BARE, [(24, 130)])]
J = 1 / 12
ent = lambda ax, f, sg, m, w: (E_(m + w / 2 + .1), E_(f) - (J if sg < 0 else 0), E_(m - w / 2 - .1), E_(f) + (J if sg > 0 else 0)) if ax == 'x' else (E_(f) - (J if sg < 0 else 0), E_(m + w / 2 + .1), E_(f) + (J if sg > 0 else 0), E_(m - w / 2 - .1))      # an entrance, shut flush with the wall's face (its plane f, the room lies toward sg)
EN = 101 + 11 / 12
SHUT = [ent('z', 161 + 8 / 12, -1, EN, 4), ent('z', 152 + 5 / 12, 1, EN, 4), ent('z', 135 + 5 / 12, -1, EN, 4), ent('z', 125 + 7 / 12, 1, EN, 4), ent('z', 81, -1, EN, 4), ent('z', 71 + 9 / 12, 1, EN, 4), ent('z', 54.75, -1, EN, 4), ent('z', 45.5, 1, EN, 4),      # the eight passenger lobbies' entrances
        ent('x', 126.5, -1, 113.25, 5.2), ent('x', 117 + 2 / 12, 1, 112, 4.5), ent('x', 95 + 11.5 / 12, -1, 112, 4.5),                                                                                                                                    # C.E. 17, F.E. 49, 50
        ent('x', 80 + 8 / 12, 1, 122 + 7 / 12, 5.2), ent('x', 80 + 8 / 12, 1, 113 + 1 / 12, 5.2), ent('x', 80 + 8 / 12, 1, 93 + 7 / 12, 4.5), ent('x', 80 + 8 / 12, 1, 85, 5.2),                                                                            # elevators 7, 6, 48, 5
        (E_(27, 4), E_(114.26) + 7 * J, E_(17, 2), E_(114.26) + 8 * J),                                                                                                                                                                                    # Freight Elevator 5's door
        (E_(200, 10) - J, E_(52), E_(200, 10), E_(46, 6)),                                                                                                                                                                                                  # the commissary's open way
        (E_(203, 10), E_(102, 6), E_(194, 5), E_(102)),                                                                                                                                                                                                    # corridor no. 2's metal partition
        (E_(0, 9) - J, E_(121), E_(0, 9), E_(116)),                                                                                                                                                                                                         # the revolving door
        (E_(14, 1), E_(205, 8), E_(13, 7), E_(201, 6)),                                                                                                                                                                                                    # Stair J-4's partition under the platform
        (E_(205, 7), E_(41, 11), E_(205, 5), E_(35, 1)), (E_(201, 6) - J, E_(35, 10), E_(201, 6), E_(35, 1)) ]
paint('data/tower_a/b1_walls.json', 'data/tower_a/b1_paint.json', 294., SEEDS, SHUT, 'A-A-4 rev 19, El 294 (tools/plans/b1_paint.py)')
# ---- the outside corners: where two glazed faces of one piece of block, or of two that meet, turn about it
out = ROOT + 'data/tower_a/b1_paint.json' if len(sys.argv) < 3 else sys.argv[2]; P = json.load(open(out, encoding='utf-8')); W = json.load(open(ROOT + 'data/tower_a/b1_walls.json', encoding='utf-8')); H = 296.
code = [int(P['boxes'][2 * i:2 * i + 2], 16) for i in range(len(W['boxes']))]; NEAR = [(b, c, i) for i, (b, c) in enumerate(zip(W['boxes'], code)) if b[1] < H < b[4] and b[6] in ('cmu', 'edge', 'grout')]
A = np.array([b[:6] for b, _, _ in NEAR]); D = [((d['m'] - d['w'] / 2 - .35, d['n'][0] - .1, d['m'] + d['w'] / 2 + .35, d['n'][1] + .1) if d['axis'] == 'x' else (d['n'][0] - .1, d['m'] - d['w'] / 2 - .35, d['n'][1] + .1, d['m'] + d['w'] / 2 + .35)) for d in W['doors']]
solid = lambda x, z: bool(((A[:, 0] < x) & (A[:, 3] > x) & (A[:, 2] < z) & (A[:, 5] > z)).any()) or any(a < x < c and b < z < d for a, b, c, d in D + [tuple(q) for q in SHUT])
white = lambda ax, sg, f, x, z: any((c >> (2 * (ax + (0 if sg > 0 else 1))) & 3) == CORR and abs(b[(3 if sg > 0 else 0) + ax] - f) < 2e-3 and b[0] - 1e-3 <= x <= b[3] + 1e-3 and b[2] - 1e-3 <= z <= b[5] + 1e-3 for b, c, _ in NEAR) or any(s['ax'] == 2 - ax for s in ())
for k, s in P['split'].items():      # (a wall cut where it passes from one room into another: its parts stand for it)
    b = W['boxes'][int(k)]
    if b[1] < H < b[4]:
        e = [b[s['ax']], *s['at'], b[3 + s['ax']]]
        for j in range(len(e) - 1): q = list(b); q[s['ax']], q[3 + s['ax']] = e[j], e[j + 1]; NEAR.append((q, int(s['code'][2 * j:2 * j + 2], 16), -1))
R = set()
for x in sorted({round(v, 4) for b, _, _ in NEAR for v in (b[0], b[3])}):
    Z = sorted({round(v, 4) for b, _, _ in NEAR if abs(b[0] - x) < 2e-3 or abs(b[3] - x) < 2e-3 for v in (b[2], b[5])}); h = .06
    for z in Z:
        for sx in (1, -1):
            for sz in (1, -1):      # (sx, sz: the way out)
                if solid(x + sx * h, z - sz * h) or solid(x - sx * h, z + sz * h) or solid(x + sx * h, z + sz * h) or not solid(x - sx * .02, z - sz * .02) or not solid(x - sx * .25, z - sz * .02) or not solid(x - sx * .02, z - sz * .25): continue
                if white(0, sx, x, x, z - sz * .02) and white(2, sz, z, x - sx * .02, z): R.add((x, z, sx, sz))
L = []
for c in sorted(R):
    if not any(abs(c[0] - q[0]) < .004 and abs(c[1] - q[1]) < .004 and c[2:] == q[2:] for q in L): L.append(c)
P['round'] = [list(c) for c in L]; json.dump(P, open(out, 'w', encoding='utf-8', newline='\n')); print(len(L), 'rounded corners:', ' '.join(f"E{103.583 - x:.2f},N{103.583 - z:.2f}" for x, z, *_ in L))
