"""v2.21.10 (the user's list of 2026-12-31, items 20, 21, 24, 25): B3's walls where a lower slab of B2 lies over them: run after b3_walls.py, on its own output (run twice it changes nothing more).
  - the intake plenums' double walls (A-A-12 rev 17: "1'-0" double wall") end under the floor of B2's pits, which lies over the plenums whole (8-AB4-12.3): they came up through it to El 284; the pipe shafts by columns 501 and 1001 beside them, which
    go on up, keep a wall of 6" block towards the pit, flush with the block of their column as the other shafts' is;
  - the south band's shafts by 1002, 1007 and 1008: above the pits' floor their walls towards the pit stand flush with their columns' block, as the north band's do (B3's strings put them 6" nearer to the core below it; B2's own sheets have the last word: v2.22);
  - the northeast pump room's drained floor lies 2" low (El 283'-10"): the walls under it end under it;
  - F.E. 50's shaft: the concrete of the beam between 703 and 803 goes on across 803, as it does across 703.
  python tools/plans/b3_over_pits.py"""
import json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tower_a', 'b3_walls.json'); raw = open(P, encoding='utf-8').read(); D = json.loads(raw); B, S = D['boxes'], D['srcs']; n0 = len(B)
PIT, FLOOR = 281., 280.9      # (the pits' floor: El 281'-0")
def src(t):
    if t not in S: S.append(t)
    return S.index(t)
def box(x0, y0, z0, x1, y1, z1, kind, t): B.append([*map(float, (x0, y0, z0, x1, y1, z1)), kind, src(t)])
def drop(f):
    """without the boxes f says; the prisms and corners in the same places too"""
    k = len(B); B[:] = [b for b in B if not f(b)]; return k - len(B)
inside = lambda b, x0, x1, z0, z1, e=.02: b[0] > x0 - e and b[3] < x1 + e and b[2] > z0 - e and b[5] < z1 + e
# 1. the plenums' walls over the pits' floor (their grout round the base plates too: all of it between their two outer faces)
pl = lambda b: b[1] > FLOOR and re.search(r'west plenum, wall', S[b[7]]); print('plenums:', drop(pl), 'boxes')
print('   their grout:', sum(drop(lambda b, s=s: b[1] > FLOOR and b[6] == 'grout' and inside(b, -66.45, -65.0, *sorted((s * 37.4, s * 38.0)))) for s in (1, -1)))
for c, s in (('501', -1), ('1001', 1)):
    t = f'Pipe shaft by {c}, wall towards B2\'s pit: 6" block, flush with the block of column {c} (the shaft goes on up; under the pit\'s floor the plenum\'s double wall is its wall; ASSUMED until B2\'s sheets)'
    if t not in S: z0, z1 = sorted((s * 38.0, s * 38.5)); box(-64.583, PIT, z0, -60.584, 284, z1, 'cmu', t)
# 2. the south band's shafts: the north band's pieces at the same column, mirrored
MARK = 'v2.21.10: over B2\'s pit floor flush with the column\'s block, as in the north band'
if MARK not in S:
    src(MARK)
    for x0, x1, a, b_ in ((-44.5, -44.04, 37.5, 38.0), (44.04, 44.5, 37.5, 38.0), (64.583, 66.417, 38.2, 38.375)):      # (by 1002, 1007, 1008)
        k = drop(lambda b: b[1] > FLOOR and inside(b, x0, x1, a, b_, .003)); zn = (-38.5, -38.0) if a == 37.5 else (-38.375, -38.0); m = [b for b in B if b[1] > FLOOR and inside(b, x0, x1, *zn, .003)]
        for b in m: B.append([b[0], b[1], -b[5], b[3], b[4], -b[2], b[6], src(re.sub(r'by 50(\d), south', r'by 100\1, north', S[b[7]]).replace('column 508', 'column 1008'))])
        print('   by', round(x0, 1), k, '->', len(m))
    for b in B:
        if b[1] < FLOOR or b[6] != 'cmu': continue
        if re.search(r'by 100[78]|by 1002', S[b[7]]):
            if abs(b[2] - 37.5) < .02 and abs(b[5] - 38) < .02: b[2], b[5] = 38.0, 38.5; print('   moved', b[:6])
            elif abs(b[2] - 37.708) < .02: b[2], b[5] = 38.0, 38.5; print('   moved', b[:6])
            elif b[5] > 42 and b[2] < 38.4: b[2] = 38.5; print('   its side wall from there', b[:6])
# 3. the northeast pump room's floor
print('northeast:', drop(lambda b: abs(b[1] - 283.833) < .01 and b[4] < 284.01 and b[6] in ('cmu', 'grout') and b[0] > 60 and b[2] < -72 and b[5] < -72))
# 4. across column 803
CX = 'A-A-13 rev 9, S-A-13: the concrete of the beam between columns 703 and 803 goes on across 803 to the south wall\'s (the user, 2026-12-31: "as elsewhere")'
if CX not in S:
    for b in list(B):
        if inside(b, -13.376, -13.166, 4.124, 6.95, .001) and b[4] > 282.07:
            if b[1] >= 282.07 - 1e-6: B.remove(b)
            else: b[4] = 282.07
    box(-13.375, 282.07, 4.125, -13.084, 283.625, 6.948, 'edge', CX)
# 5. (v2.22.6) grout round the flanges of the pits' beams, in B3's wall under the pits of 12 / 13 and 10 / 11: it ends at their floor; the strip under Freight Elevator 50's sill at B2: its saddle and grout stand there now
FREE = lambda b: b[6] == 'grout' and any(inside(b, -59.17, -58.17, *sorted((s * 30.3, s * 31.4)), .01) for s in (1, -1))
print("grout on the pits' floor:", drop(lambda b: FREE(b) and b[1] > PIT - 1e-3), 'boxes')
for b in B:
    if FREE(b) and b[1] < PIT < b[4]: b[4] = PIT
print("F.E. 50's sill:", drop(lambda b: b[6] == 'edge' and b[1] > 283.8 and inside(b, -13.17, -3.66, 6.95, 7.17)))
put = lambda d: json.dumps(d, separators=(',', ':'), ensure_ascii=True).replace('],[', '],\n[')      # (as wall_kit.py writes it)
print(n0, '->', len(B)); assert put(json.loads(raw)) == raw.rstrip('\n'), 'format'; open(P, 'w', encoding='utf-8', newline='\n').write(put(D) + raw[len(raw.rstrip('\n')):])
