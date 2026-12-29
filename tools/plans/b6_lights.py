"""B6's and B5's light fixtures (v2.15.2) -> data/tower_a/b6_lights.json.   python tools/plans/b6_lights.py
Read off E-A-2 (B6) and E-A-3 (B5), rev 1, 12-18-67, each laid on the built walls and columns (18.8 px to the foot both ways), the symbols found by matching and
gone through one by one by eye.  E-A-2 note 1: "number, approximate location and general arrangement"; the circuits as written beside them.
(x, z, along, type, circuit): the fixture's middle in feet.  FD pendant, 10'-0" over the floor; FD-E the same on the emergency panel; FE in the stairs; the drawn
symbol is 4'-1" long: 4 ft lamps.  Their number is not on the sheets (E-A-1: "as specified"): the user, 2026-12-24: single or double tube.
Left out: the elevator lobby (FC1) and Stair K-1, outside the footprint; B-1, the vapour-tight ones inside the machines' casings (with the machines)."""
import json
B6 = [
  (73.88, -102.4, 'z', 'FE', 'STAIR-J4'), (-82.58, -98.98, 'x', 'FD', 'LPC-2'), (-68.71, -98.93, 'x', 'FD', 'LPC-2'), (-54.51, -94.44, 'z', 'FD', 'LPC-2'),
  (-38.78, -94.39, 'z', 'FD', 'LPC-2'), (-26.68, -94.39, 'z', 'FD-E', 'ERPCSL5A-4'), (-15.69, -94.33, 'z', 'FD', 'LPC-2'), (12.94, -94.33, 'z', 'FD', 'LPC-2'),
  (26.96, -94.33, 'z', 'FD-E', 'ERPCSL5A-4'), (40.98, -94.28, 'z', 'FD', 'LPC-4'), (57.03, -94.23, 'z', 'FD', 'LPC-4'), (68.97, -94.17, 'z', 'FD', 'LPC-4'),
  (78.3, -97.78, 'z', 'FE', 'STAIR-J4'), (88.7, -97.94, 'z', 'FE', 'STAIR-J4'), (95.92, -97.86, 'x', 'FD', 'LPC-4'), (-96.3, -88.76, 'z', 'FD', 'LPC-3'),
  (0.09, -90.94, 'z', 'FD', 'LPC-2'), (-54.51, -81.06, 'z', 'FD-E', 'ERPCSL5A-4'), (-40.64, -81.06, 'z', 'FD', 'LPC-2'), (-26.62, -81.01, 'z', 'FD', 'LPC-2'),
  (-12.71, -81.01, 'z', 'FD', 'LPC-2'), (93.18, -82.02, 'z', 'FD-E', 'ERPCSL5A-4'), (-82.58, -76.31, 'x', 'FD', 'LPC-2'), (13.04, -80.96, 'z', 'FD', 'LPC-2'),
  (26.91, -80.9, 'z', 'FD', 'LPC-4'), (40.93, -80.9, 'z', 'FD', 'LPC-4'), (54.95, -80.9, 'z', 'FD-E', 'ERPCSL5A-4'), (78.14, -75.49, 'z', 'FD', 'LPC-4'),
  (-96.3, -68.9, 'z', 'FD', 'LPC-3'), (-64.58, -66.99, 'z', 'FD', 'LPC-2'), (-50.61, -66.94, 'z', 'FD', 'LPC-2'), (-16.6, -66.89, 'z', 'FD', 'LPC-2'),
  (-2.74, -66.83, 'z', 'FD-E', 'ERPCSL5A-4'), (31.78, -66.86, 'x', 'FD', 'LPC-4'), (68.12, -66.67, 'z', 'FD', 'LPC-4'), (-82.47, -60.22, 'x', 'FD', 'LPC-2'),
  (-61.49, -52.71, 'z', 'FD', 'LPC-2'), (-45.5, -52.66, 'z', 'FD', 'LPC-2'), (-2.68, -52.61, 'z', 'FD', 'LPC-2'), (24.35, -52.55, 'z', 'FD', 'LPC-4'),
  (40.55, -52.5, 'z', 'FD', 'LPC-4'), (66.57, -52.5, 'z', 'FD', 'LPC-4'), (97.28, -55.58, 'z', 'FD', 'LPC-4'), (-96.36, -49.31, 'z', 'FD', 'LPC-3'),
  (-82.52, -46.63, 'x', 'FD', 'LPC-2'), (77.71, -35.51, 'z', 'FD', 'LPC-1'), (97.23, -35.46, 'z', 'FD-E', 'ERPCSL5A-4'), (-92.09, -30.1, 'z', 'FD-E', 'ERPCSL5A-2'),
  (-50.83, -30.04, 'z', 'FD', 'LPC-3'), (-32.11, -30.04, 'z', 'FD', 'LPC-3'), (-12.28, -29.99, 'z', 'FD', 'LPC-1'), (7.71, -29.99, 'z', 'FD-E', 'ERPCSL5A-2'),
  (28.02, -29.99, 'z', 'FD', 'LPC-1'), (45.67, -31.8, 'z', 'FD', 'LPC-1'), (59.43, -29.83, 'z', 'FD', 'LPC-1'), (85.44, -18.05, 'z', 'FD', 'LPC-4'),
  (97.17, -18.05, 'z', 'FD', 'LPC-4'), (-92.15, -9.98, 'z', 'FD', 'LPC-3'), (-72.15, -9.92, 'z', 'FD', 'LPC-3'), (-52.27, -9.87, 'z', 'FD', 'LPC-3'),
  (-32.17, -9.87, 'z', 'FD', 'LPC-3'), (7.71, -9.82, 'z', 'FD', 'LPC-1'), (32.4, -9.76, 'z', 'FD', 'LPC-1'), (42.74, -12.15, 'z', 'FD', 'LPC-4'),
  (66.14, -12.1, 'z', 'FD', 'LPC-4'), (20.48, -5.33, 'x', 'FE', 'STAIR-3'), (85.39, -4.3, 'z', 'FD', 'LPC-4'), (20.75, 8.52, 'x', 'FE', 'STAIR-3'),
  (75.71, 4.22, 'x', 'FD', 'LPC-4'), (-92.25, 9.72, 'z', 'FD', 'LPC-3'), (-72.26, 9.72, 'z', 'FD', 'LPC-3'), (-52.32, 9.72, 'z', 'FD', 'LPC-3'),
  (-32.22, 9.77, 'z', 'FD-E', 'ERPCSL5A-2'), (-8.92, 9.77, 'z', 'FD-E', 'ERPCSL5A-2'), (-0.23, 14.34, 'z', 'FD', 'LPC-1'), (8.83, 14.39, 'z', 'FD', 'LPC-1'),
  (17.68, 14.34, 'z', 'FD', 'LPC-1'), (42.21, 11.9, 'z', 'FD', 'LPC-4'), (66.14, 11.9, 'z', 'FD', 'LPC-4'), (85.39, 9.45, 'z', 'FD-E', 'ERPCSL5A-4'),
  (-8.92, 15.03, 'z', 'FD-E', 'ERPCSL5A-2'), (17.68, 25.33, 'z', 'FD-E', 'ERPCSL5A-2'), (85.39, 23.47, 'z', 'FD', 'LPC-6'), (97.12, 23.52, 'z', 'FD', 'LPC-6'),
  (-92.31, 29.26, 'z', 'FD', 'LPC-3'), (-50.83, 29.36, 'z', 'FD', 'LPC-3'), (-32.38, 29.36, 'z', 'FD', 'LPC-3'), (-12.23, 29.41, 'z', 'FD', 'LPC-3'),
  (7.61, 29.41, 'z', 'FD', 'LPC-3'), (32.29, 29.52, 'z', 'FD', 'LPC-1'), (45.57, 31.96, 'z', 'FD', 'LPC-1'), (60.44, 29.68, 'z', 'FD', 'LPC-1'),
  (-66.21, 36.66, 'x', 'FD', 'LPC-3'), (17.58, 36.21, 'z', 'FD', 'LPC-1'), (73.45, 33.71, 'z', 'FD', 'LPC-1'), (97.23, 37.38, 'z', 'FD', 'LPC-6'),
  (-100.62, 51.07, 'z', 'FD', 'LPC-7'), (-88.36, 51.02, 'z', 'FD', 'LPC-7'), (-62.45, 51.13, 'z', 'FD', 'LPC-7'), (19.23, 51.23, 'z', 'FD-E', 'ERPCSL5A-6'),
  (41.62, 51.29, 'z', 'FD', 'LPC-6'), (68.44, 51.29, 'z', 'FD', 'LPC-6'), (85.39, 51.34, 'z', 'FD', 'LPC-6'), (97.23, 51.39, 'z', 'FD', 'LPC-6'),
  (-93.64, 66.05, 'z', 'FD', 'LPC-7'), (-62.45, 66.1, 'z', 'FD', 'LPC-7'), (19.23, 66.2, 'z', 'FD', 'LPC-6'), (41.57, 66.26, 'z', 'FD', 'LPC-6'),
  (68.38, 66.36, 'z', 'FD', 'LPC-6'), (85.34, 66.36, 'z', 'FD-E', 'ERPCSL5A-6'), (97.17, 66.42, 'z', 'FD', 'LPC-6'), (75.71, 74.62, 'x', 'FD', 'LPC-6'),
  (-96.73, 80.75, 'z', 'FD', 'LPC-7'), (-82.92, 80.8, 'z', 'FD', 'LPC-7'), (-68.79, 80.8, 'z', 'FD-E', 'ERPCSL5A-6'), (-54.88, 80.8, 'z', 'FD', 'LPC-7'),
  (-40.75, 80.8, 'z', 'FD', 'LPC-7'), (-9.22, 76.0, 'x', 'FD', 'LPC-7'), (6.97, 76.4, 'z', 'FD', 'LPC-7'), (50.07, 80.94, 'x', 'FD', 'LPC-6'),
  (93.6, 75.02, 'z', 'FD', 'LPC-6'), (-17.59, 91.39, 'x', 'FD-E', 'ERPCSL5A-6'), (-0.47, 91.45, 'x', 'FD', 'LPC-7'), (12.22, 91.45, 'x', 'FD-E', 'ERPCSL5A-6'),
  (26.11, 91.53, 'z', 'FD', 'LPC-6'), (40.07, 91.58, 'z', 'FD', 'LPC-6'), (54.15, 91.58, 'z', 'FD', 'LPC-6'), (68.22, 91.63, 'z', 'FD-E', 'ERPCSL5A-6'),
  (81.66, 91.63, 'z', 'FD', 'LPC-6'), (95.65, 91.66, 'x', 'FD', 'LPC-6'), (-96.78, 94.61, 'z', 'FD-E', 'ERPCSL5A-6'), (-80.63, 94.5, 'z', 'FD', 'LPC-7'),
  (-68.79, 94.61, 'z', 'FD', 'LPC-7'), (-54.88, 94.66, 'z', 'FD', 'LPC-7'), (-40.75, 94.66, 'z', 'FD-E', 'ERPCSL5A-6'), (-23.58, -52.61, 'z', 'FD', 'LPC-2'),
  (-72.13, -41.54, 'x', 'FD', 'LPC-3'), (-12.28, -9.82, 'z', 'FD', 'LPC-1'), (32.34, 9.88, 'z', 'FD', 'LPC-1'), (74.2, -96.62, 'z', 'FE', 'STAIR-J4'),
]
B5 = [
  (67.41, -99.62, 'x', 'FE', 'STAIR-J4'), (75.85, -97.84, 'z', 'FE', 'STAIR-J4'), (88.95, -97.95, 'z', 'FE', 'STAIR-J4'), (-97.71, -76.52, 'z', 'FD', 'LPC-9'),
  (-98.88, -55.2, 'z', 'FD', 'LPC-9'), (-99.15, -35.05, 'z', 'FD-E', 'ERPCSL5A-4'), (37.46, -34.68, 'z', 'FD', 'LPC-11'), (46.83, -34.62, 'z', 'FD', 'LPC-11'),
  (-45.03, -30.03, 'x', 'FD', 'LPC-9'), (-25.12, -29.97, 'x', 'FD', 'LPC-9'), (-4.25, -29.92, 'x', 'FD', 'LPC-11'), (11.08, -29.87, 'x', 'FD-E', 'ERPCSL5A-6'),
  (83.97, -30.08, 'x', 'FD', 'LPC-11'), (60.94, -23.03, 'z', 'FD', 'LPC-11'), (-84.85, -10.67, 'x', 'FD', 'LPC-9'), (-64.94, -10.46, 'x', 'FD', 'LPC-9'),
  (-45.03, -10.19, 'x', 'FD-E', 'ERPCSL5A-4'), (-27.35, -10.14, 'x', 'FD', 'LPC-9'), (-5.31, -10.09, 'x', 'FD', 'LPC-11'), (14.28, -12.37, 'x', 'FD', 'LPC-11'),
  (33.58, -10.01, 'z', 'FD', 'LPC-11'), (-96.22, -8.73, 'z', 'FD', 'LPC-9'), (-96.32, 5.62, 'z', 'FD', 'LPC-9'), (2.43, 8.71, 'z', 'FD', 'LPC-11'),
  (-85.06, 10.12, 'x', 'FD', 'LPC-9'), (-64.94, 10.17, 'x', 'FD', 'LPC-9'), (-45.14, 9.8, 'x', 'FD', 'LPC-9'), (-26.5, 10.12, 'x', 'FD', 'LPC-9'),
  (17.69, 11.87, 'x', 'FD', 'LPC-11'), (33.58, 10.04, 'z', 'FD-E', 'ERPCSL5A-6'), (38.69, 25.77, 'z', 'FD', 'LPC-11'), (-96.38, 28.75, 'z', 'FD', 'LPC-9'),
  (-47.05, 29.68, 'x', 'FD', 'LPC-9'), (-5.53, 29.63, 'x', 'FD', 'LPC-11'), (11.19, 32.13, 'x', 'FD', 'LPC-11'), (69.59, 29.95, 'x', 'FD', 'LPC-11'),
  (-25.33, 34.09, 'x', 'FD', 'LPC-9'), (32.09, 37.52, 'z', 'FD', 'LPC-11'),
]
# v2.15.22, the ones at doors to the outside of the tower's wall, and Stair K-1's on the room's side (E-A-2 rev 1's own cloud): (x, z, circuit, level)
MORE = [(-101.2, 84.3, 'STAIR-K1', 'B6'), (76.2, -106.3, 'STAIR-J4', 'B6'), (69.5, -106.5, 'STAIR-J4', 'B5')]
# exit lights at the stairs' doors (X-2), porcelain lampholders (R): elevator pit, closet, electric closet C
OTHER = [(15.45, 12.39, 'X-2', 'STAIR-3'), (70.20, -94.24, 'X-2', 'STAIR-J4'), (75.17, -97.68, 'X-2', 'STAIR-J4'),
         (-7.54, 3.16, 'R', 'ERPCSL5A-8'), (-0.04, 3.23, 'R', 'RPC-13'), (9.59, 8.00, 'R', 'RPC-C')]
# v2.19.0 (the user, item 93: "B5 elec closet missing light"): electric closet C goes on through B5: a lampholder over the one below (E-A-2's; on B5 no sheet shows one: ASSUMED), on the same circuit
OTHER5 = [(9.59, 8.00, 'R', 'RPC-C')]
# drawn with E-A-1's wall bracket mark, a T from the circle to what it is fixed to (type FH, 7'-6" up; in the stairs FE): the side the wall is on
WALL = {('B6', 88.7, -97.94): '+x', ('B6', -96.3, -88.76): '-x', ('B6', 20.48, -5.33): '-z', ('B6', -66.21, 36.66): '+z', ('B6', -72.13, -41.54): '-z', ('B5', 88.95, -97.95): '+x', ('B5', 2.43, 8.71): '+x', ('B5', 17.69, 11.87): '-z'}
def fx(R, level): return [dict(level=level, x=x, z=z, along=a, type=t, circuit=c) for x, z, a, t, c in R]
out = fx(B6, 'B6') + fx(B5, 'B5') + [dict(level='B6', x=x, z=z, along='', type=t, circuit=c) for x, z, t, c in OTHER] + [dict(level='B5', x=x, z=z, along='', type=t, circuit=c) for x, z, t, c in OTHER5] + [dict(level=l, x=x, z=z, along='', type='X-2', circuit=c) for x, z, c, l in MORE]
boxes = json.load(open('data/tower_a/b6_walls.json'))['boxes']
for p in out:
    d = WALL.pop((p['level'], p['x'], p['z']), None)
    if not d: continue
    k, sg, y, best = 'xz'.index(d[1]), 1 if d[0] == '+' else -1, (242 if p['level'] == 'B6' else 253) + 7.5, None
    c, o = (p['x'], p['z']) if k == 0 else (p['z'], p['x']), None
    for q in boxes:                                        # the face of the wall or the column's block it is fixed to, all along its 4 ft
        a0, a1, b0, b1 = (q[0], q[3], q[2], q[5]) if k == 0 else (q[2], q[5], q[0], q[3])
        if not (q[1] < y < q[4] and b0 < c[1] + 0.3 and b1 > c[1] - 0.3): continue
        f = a0 if sg > 0 else a1
        if -0.5 < sg * (f - c[0]) < 3 and (best is None or sg * f < sg * best): best = f
    assert best is not None, ('no wall there', p, d)
    p['wall'], p['face'] = d, round(best, 4)
    if p['type'] == 'FD': p['type'] = 'FH'
    print(p['level'], p['type'], p['x'], p['z'], 'on the wall', d, 'its face', p['face'], 'drawn', round(abs(best - c[0]), 2), 'ft off it')
assert not WALL, WALL
for i, p in enumerate(out):
    assert p['type'] == 'X-2' or abs(p['x']) < 104 and abs(p['z']) < 104, ('outside the footprint', p)
    for q in out[:i]: assert p['level'] != q['level'] or (p['type'][0] == 'F') != (q['type'][0] == 'F') or max(abs(p['x'] - q['x']), abs(p['z'] - q['z'])) > 1.5, ('twice', p, q)
json.dump(dict(src='E-A-2, E-A-3 rev 1', fixtures=out), open('data/tower_a/b6_lights.json', 'w'), indent=0)
n = {}
for p in out: n[p['level'], p['type']] = n.get((p['level'], p['type']), 0) + 1
print(len(out), 'fixtures', n)
