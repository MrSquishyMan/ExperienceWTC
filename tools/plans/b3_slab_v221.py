"""v2.21.0: three openings and the corridor's raised floor of B3's slab put right on data/tower_a/b3_concrete.json (b3_concrete.py's file has been worked over by hand and by casing_ends.py since; so it is edited, not made
again; b3_concrete.py has the same strings).  Run once; a second run finds nothing to do.
  1. the A.C. shaft by 1107 (I.S. S7-2): SCA-6 "52'-5"" to "49'-9"" would run 6" under the shaft's east wall (A-A-12, M-A-10: E 50'-3" / 49'-9"): from 5697's casing (E 52'-11") to E 50'-3"
  2. the A.C. shaft south of Stair J-4 (R.A. S7-2): SCA-6 E 22'-11" - 19'-11", N 196'-10" - 195'-8": had been left out
  3. the A.C. fan room by 224 - 230: SCA-6 and A-A-12 cross only 3'-6" of the bay (N 108'-11" - 105'-5"; 4'-0", 3'-6", 2'-11" close on the room's 10'-5"): the rest is 8" slab
  4. the ramps and the (+6") floors from tile to tile (A-A-12: E 106'-7" - 100'-7", N 197'-7" - 193'-5"), the closet's floor between its own walls: SCA-6's figures are the block's, 2" behind the tile"""
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'data', 'tower_a', 'b3_concrete.json')
D = json.load(open(P)); R = 103.583
def s(ft, i=0.): return round(R - ft - i / 12, 4)
def cut(x0, x1, z0, z1):
    out = []
    for q in D['slabs']:
        a0, a1, b0, b1 = max(q['x0'], x0), min(q['x1'], x1), max(q['z0'], z0), min(q['z1'], z1)
        if a1 - a0 < 1e-4 or b1 - b0 < 1e-4: out.append(q); continue
        for v in ((q['x0'], q['x1'], q['z0'], b0), (q['x0'], q['x1'], b1, q['z1']), (q['x0'], a0, b0, b1), (a1, q['x1'], b0, b1)):
            if v[1] - v[0] > 1e-3 and v[3] - v[2] > 1e-3: out.append({**q, 'x0': v[0], 'x1': v[1], 'z0': v[2], 'z1': v[3]})
    D['slabs'] = out
def fill(x0, x1, z0, z1, t): D['slabs'].append(dict(x0=x0, z0=z0, x1=x1, z1=z1, top=274.0, t=t))
def opening(at, box, what, strings):
    o = next((o for o in D['openings'] if o['x0'] < at[0] < o['x1'] and o['z0'] < at[1] < o['z1']), None)
    if o and abs(o['x0'] - box[0]) + abs(o['x1'] - box[1]) + abs(o['z0'] - box[2]) + abs(o['z1'] - box[3]) < 1e-3: return
    if o: fill(o['x0'], o['x1'], o['z0'], o['z1'], 8 / 12)
    cut(*box); new = dict(what=what, x0=box[0], x1=box[1], z0=box[2], z1=box[3], bay=(o or {}).get('bay'), strings=strings)
    if o: D['openings'][D['openings'].index(o)] = new
    else: D['openings'].append(new)
    print(what)
opening((52.5, -92.4), (50.6771, s(50, 3), s(196, 8), s(195, 3)), 'SCA-6 / A-A-12: the A.C. shaft by 1107, from 5697\'s casing (E 52\'-11") to its east wall\'s inner face, "50\'-3"", "196\'-8"" to "195\'-3""', dict(E=s(50, 3), N=s(196, 8), S=s(195, 3)))
opening((82.2, -92.7), (s(22, 11), s(19, 11), s(196, 10), s(195, 8)), 'SCA-6: the A.C. shaft south of Stair J-4, "22\'-11"" to "19\'-11"", "196\'-10"" to "195\'-8"" (v2.21.0: it had been left out)', dict(W=s(22, 11), E=s(19, 11), N=s(196, 10), S=s(195, 8)))
opening((101., -3.6), (99.6663, 101.9997, s(108, 11), s(105, 5)), 'SCA-6 / A-A-12: the opening of the A.C. fan room by 224 - 230, 3\'-6" long, N 108\'-11" - 105\'-5", from 5332\'s casing to the band', dict(N=s(108, 11), S=s(105, 5)))
r, p = D['ramps']; r.update(x0=s(106, 7), x1=s(100, 7), src='SCA-6 (A-A-12): "Ramp up" 6" over 12\'-0" from "(+0)" to "(+6")" at "193\'-5"", from tile to tile (E 106\'-7" - 100\'-7")')
p.update(z0=s(197, 7), z1=s(193, 5), src='SCA-6: "Ramp up" in the passage north of the core, from tile to tile (N 197\'-7" - 193\'-5"), from "(+0)" at "73\'-9"" to "(+6")" at "95\'-4""')
D['boxes'] = [b for b in D['boxes'] if b.get('tag') != 'pad']
for (x0, x1, z0, z1), what in (((s(106, 7), s(100, 7), -101.9997, s(193, 5)), 'SCA-6: the corridor\'s "(+6")" floor from the ramp\'s top to the band (as B4: the user, v2.3), a 6" topping'),
                               ((s(100, 7), s(95, 4), -101.9997, s(193, 5)), 'SCA-6: the north lobby\'s and the passage\'s "(+6")" floor, "10\'-5 1/2" (+6")", to the ramp\'s top at "95\'-4"", a 6" topping (the user, v2.5.10)'),
                               ((s(94, 8), s(83, 7), -101.9997, s(198, 3)), 'SCA-6: the closet by 133 - 136, "10\'-6" (+6")", between its walls (A-A-12), a 6" topping (the user, v2.5.10)')):
    D['boxes'].append(dict(x0=x0, z0=z0, x1=x1, z1=z1, bot=274.0, top=274.5, tag='pad', mat='slab', src=what))
# (v2.21.4) SCA-5's 8" opening east of 2693's casing, in the janitor's closet's floor: no pipe, duct or conduit of M-A-10, P-A-6, E-A-5 or E-A-4 goes through it: closed with concrete, flush (ASSUMED)
for o in [o for o in D['openings'] if abs(o['x0'] - s(125, 9)) < .01 and abs(o['z0'] - s(82, .5)) < .01]: fill(o['x0'], o['x1'], o['z0'], o['z1'], 5 / 12); D['openings'].remove(o); print('the closet floor\'s 8" opening closed')
for o in [o for o in D['openings'] if abs(o['x0'] - 11.4163) < .01 and abs(o['z0'] - 2.2913) < .01]: fill(o['x0'], o['x1'], o['z0'], o['z1'], 5 / 12)      # (v2.21.10, the user: Electric Closet C's floor is cast shut round its conduits, as B4's; b2_concrete.json has the same, 4 1/2")
json.dump(D, open(P, 'w', newline='\n'), indent=0)
