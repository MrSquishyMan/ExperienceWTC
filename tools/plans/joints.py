"""The casings' joints closed (v2.6.9; the user: "the joints are clean. they reach the ends of one another, corners aren't all jagged with random cuts and divits
because a beam technically doesnt extend that far").  Each level's generator calls close(out, level) last: the pieces below were found with
tools/plans/joint_check.py (looking up) and outline_check.py (looking down) and read one by one; every one is the short piece a form would have run straight
through.  Run those two checks again after any change to a level's casings.
  fill  (no, x0, x1, z0, z1, bot, top)   concrete added, taken as casing `no`'s
  soffit (no, x0, x1, z0, z1, bot)       the casing pieces of `no` inside the rectangle: their underside moved to their neighbour's
  slab  (no, face, t)                    the slab between the corridor casing's face and casing `no`'s end, left as thick as the corridor's: put back to its bay's
                                         thickness, and the casing run on to the face
"""
OPS = {
 'b5': [
  # the roofs' edges run straight across the columns' fronts (501 / 1001: the main roof's; 507 / 1007 and 508 / 1008: the lower roof's, whose casing starts there)
  ('fill', 5880, -66.6668, -65.0001, -43.1253, -42.7087, 253.9167, 255.5), ('fill', 5880, -66.6668, -65.0001, 42.7084, 43.1247, 253.9167, 255.5),
  ('fill', 5919, 44.9165, 46.4165, -43.042, -42.7087, 253.0767, 254.5), ('fill', 5919, 44.9165, 46.4165, 42.7084, 43.0413, 253.0767, 254.5),
  ('fill', 5919, 64.9999, 66.4999, -43.042, -42.7087, 253.0767, 254.5), ('fill', 5919, 64.9999, 66.6666, 42.7084, 43.0413, 253.0767, 254.5),
  # the south wing's east corner: 5917 runs 10" past 5865's line to its post: the edge casing as wide as the corner, as 5864's is at the north wing
  ('fill', 5865, 66.583, 67.083, 18.083, 24.0834, 253.25, 254.5),
  # 5893's and 5892's casings short of the north - south ones by 706 and 705
  ('fill', 5893, 14.4997, 15.0832, -7.042, -6.3335, 253.5959, 255.125), ('fill', 5892, 3.875, 4.25, -5.5833, -4.8334, 253.9167, 255.125),
 ],
 'b3': [
  ('fill', 2661, 3.6667, 5.1667, -38.375, -37.7087, 272.34, 273.5833),              # in front of 506, on to the corridor's casing
  ('fill', 2667, 3.6667, 5.5, 37.6663, 38.375, 272.07, 273.3333),                   # in front of 1006, the same
  # the box beams beside 801 / 808: their casings on to the row's, and the 1" lip at its corner brought level with them
  ('fill', 2708, -65.2969, -65.1254, 5.6249, 6.9476, 272.67, 273.3333), ('fill', 2708, 65.1247, 65.2963, 5.6249, 6.9476, 272.67, 273.3333),
  ('soffit', 2730, -65.42, -65.29, 5.45, 6.96, 272.67), ('soffit', 2735, 65.29, 65.42, 5.45, 6.96, 272.67),
 ],
 'b2': [
  # the core's west and east lines: the wider casing on to the crossing one, not 5" - 7" short of it
  ('fill', 2605, -67.8858, -67.7087, -21.0836, -20.6771, 282.4033, 283.5833), ('fill', 2606, -67.8858, -67.7087, -9.3229, -8.75, 282.4033, 283.5833),
  ('fill', 2637, -67.8858, -67.7087, 20.6771, 21.0835, 282.4033, 283.5833),
  ('fill', 2608, 67.708, 67.8851, -21.0836, -20.6771, 282.4033, 283.5833), ('fill', 2606, 67.708, 67.8851, -9.3229, -8.75, 282.4033, 283.5833),
  ('fill', 2635, 67.708, 67.8851, 20.6771, 21.0835, 282.4033, 283.5833),
  # the corridor's 18" slab ran 4" - 9" out along four casings' ends
  ('soffit', 4907, -1.55, 1.55, 23.1, 24.05, 282.07),                               # one straight soffit across the corridor (2671, 4907, 2672)
  # (these cells' 18" is the corridor slab's; the casing meeting it brought down to it would be 3" deeper than its beam needs, so the slab goes back)
  ('slab', 2646, -3.667, 284 - 283.3333), ('slab', 3121, 3.6663, 284 - 283.3333), ('slab', 2701, 4.8538, 0.375), ('slab', 2649, 3.6663, 0.375),
  # between the corridor's casing and 2645's, round 705's north side
  ('fill', 2645, 3.6663, 3.979, -5.0837, -4.8337, 282.74, 283.3333), ('fill', 2645, 4.8543, 5.125, -5.0837, -4.8337, 282.74, 283.3333),
  # the two divider casings meet the columns and the row, full width of the column
  ('fill', 2639, -41.4168, -40.667, 6.7916, 6.9476, 282.32, 284.0), ('fill', 2639, -40.0003, -39.2502, 6.7916, 6.9476, 282.32, 284.0),
  ('fill', 2644, 40.6663, 41.4166, 6.7916, 6.9476, 282.32, 284.0), ('fill', 2643, 39.25, 39.9997, 6.7916, 6.9476, 282.32, 284.0),
 ],
 'b1': [
  # 3101 / 3104 past 701's and 708's south faces, on to the core line's casing (the slab's 6" strip over it runs on)
  ('fill', 3101, -66.417, -65.4169, -3.2083, -2.6774, 292.32, 293.625), ('fill', 3104, 65.4167, 66.4163, -3.2083, -2.6774, 292.32, 293.625),
  # round 705's north side, between the corridor's casing and 3125's, one soffit
  ('fill', 3125, 3.6663, 3.9788, -5.0836, -4.8334, 292.74, 293.5), ('fill', 3125, 4.8538, 5.1249, -5.0836, -4.8334, 292.74, 293.5),
  ('soffit', 3108, 3.97, 4.86, -5.09, -4.83, 292.74),
  # 3110's strip along 803's east face, on to the row (between FE 50's hoistway and the column)
  ('fill', 3110, -13.3751, -13.0837, 5.6249, 6.9476, 292.32, 293.625),
  ('soffit', 4864, -2.56, 2.56, 23.1, 24.05, 292.07),                               # one straight soffit across the corridor (3149, 4864, 3150), as B2's
  # the two dividers meet the columns and the row, full width of the column
  ('fill', 4899, -41.4168, -40.667, 6.7916, 6.9476, 292.32, 294.0), ('fill', 4899, -40.0003, -39.2502, 6.7916, 6.9476, 292.32, 294.0),
  ('fill', 4905, 39.25, 39.9997, 6.7916, 6.9476, 292.32, 294.0), ('fill', 4905, 40.6663, 41.4166, 6.7916, 6.9476, 292.32, 294.0),
 ],
}
# v2.12.6 (the work order: "concrete encasements + joints (each individually for smoothness/alignment of edges"): the last steps of 1/8" - 1 1/4" between pieces that
# should run flush, found with tools/plans/concrete_joints.py: the narrower one made as wide as its neighbour ("if something had to be slightly thicker to line up its okay")
FLUSH = {
 'b5': [
  ('fill', 5912, -91.584, -91.531, -102.376, -90.334, 249.347, 250.833),
  ('fill', 5355, 63.187, 63.291, -102.376, -98.167, 252.625, 253.0),                                                      # the slab's west edge by the NE stair, on the casing's end
  ('fill', 5896, 15.5, 25.416, 10.916, 10.958, 253.596, 255.5), ('fill', 5893, 15.25, 25.416, -6.084, -6.042, 253.596, 255.5),   # the opening's edges, straight
  ('fill', 5871, -65.625, -65.584, -20.5, -20.334, 253.583, 255.5), ('fill', 5871, -65.625, -65.584, 20.334, 20.5, 253.583, 255.5),
  ('fill', 5894, -13.167, -3.667, 6.416, 6.521, 253.613, 255.5), ('fill', 5931, -13.167, -3.834, 6.5, 6.521, 250.5, 251.0),
  # under the three hangers' feet: the pipe stands on the beam, the casing under it is whole (the pipe's hole ran out of its underside)
  ('fill', 5355, 63.583, 63.9163, -97.8337, -97.5003, 251.8333, 252.6667), ('fill', 5359, 70.7497, 71.083, -93.917, -93.5837, 251.4867, 252.6667), ('fill', 5359, 89.9997, 90.333, -93.917, -93.5837, 251.4867, 252.6667),
 ],
 'b3': [
  ('fill', 2722, 4.997, 15.208, 24.041, 24.083, 271.9, 273.333), ('fill', 2666, -24.334, -4.042, 37.666, 37.708, 272.07, 274.0),
  ('fill', 2747, -23.584, -5.417, 42.573, 42.583, 272.34, 274.0), ('fill', 2744, -23.5, -14.667, -42.584, -42.573, 272.34, 274.0), ('fill', 2744, 61.083, 62.083, -42.584, -42.573, 272.34, 274.0),
  ('fill', 2698, 13.583, 13.604, -6.333, -5.167, 272.34, 273.333), ('fill', 2696, -3.677, -3.667, -3.229, 6.5, 272.34, 273.333),
  ('fill', 2702, 3.646, 3.667, -38.375, -37.709, 272.34, 273.583), ('fill', 2685, 3.666, 3.75, -5.084, -4.833, 272.34, 273.333),
 ],
 'b2': [
  # the box beams between two hoistways: as wide along their run as at their ends
  *[('fill', n, x0, x1, -2.667, 4.292, 282.07, 284.0) for n, x0, x1 in ((2630, -40.771, -40.667), (2630, -40.0, -39.896), (0, 39.896, 40.0), (0, 40.667, 40.771))],
  ('fill', 4907, -1.542, 1.541, 23.123, 23.145, 282.07, 282.5), ('fill', 2633, 4.854, 4.9, -2.5, -1.917, 283.333, 283.625),
 ],
 'b1': [('fill', 5712, 70.677, 71.083, 39.406, 39.5, 292.513, 293.625)],
 'f1': [('fill', 0, x0, x1, -3.8335, 4.2916, 307.515, 309.2917) for x0, x1 in ((-40.7086, -40.6878), (-39.9795, -39.9587), (39.9581, 39.9789), (40.6871, 40.7079))],
}
def flush(out, lv):
    """FLUSH's pieces, each less the concrete already there"""
    C, S, n = out['casings'], out['slabs'], 0
    X, Z = [sorted({p[k + e] for p in C + S for e in '01'}) for k in 'xz']; Y = sorted({v for p in C + S for v in (p['top'], p['bot'] if 'bot' in p else p['top'] - p['t'])})
    snap = lambda G, v: min(G, key=lambda g: abs(g - v)) if min(abs(g - v) for g in G) < 1.5e-3 else v          # (on the neighbours' own edges: no hairline between)
    for _, no, *q in FLUSH.get(lv, []):
        x0, x1, z0, z1, b, t = (snap(G, v) for G, v in zip((X, X, Z, Z, Y, Y), q))
        ref = next((c for c in C if c['no'] == no), None) if no else min(C, key=lambda c: abs(c['x0'] - x1) + abs(c['x1'] - x1) + abs(c['z0'] - z0) + 9 * abs(c['bot'] - b)); assert ref, (lv, no)
        P = [dict(x0=x0, x1=x1, z0=z0, z1=z1, bot=b, top=t)]
        for q in [(c['x0'], c['x1'], c['z0'], c['z1'], c['bot'], c['top']) for c in C] + [(s['x0'], s['x1'], s['z0'], s['z1'], s['top'] - s['t'], s['top']) for s in S]:
            N = []
            for p in P:
                if min(p['x1'], q[1]) - max(p['x0'], q[0]) < E_ or min(p['z1'], q[3]) - max(p['z0'], q[2]) < E_ or min(p['top'], q[5]) - max(p['bot'], q[4]) < E_: N.append(p); continue
                lo, hi = max(p['bot'], q[4]), min(p['top'], q[5])
                if lo - p['bot'] > E_: N.append({**p, 'top': lo})
                if p['top'] - hi > E_: N.append({**p, 'bot': hi})
                N += cut({**p, 'bot': lo, 'top': hi}, q[:4])
            P = N
        for p in P: C.append({**ref, **{k: round(v, 4) for k, v in p.items()}, 'fill': True, 'flush': True})
        n += len(P)
    print(f'{lv}: {n} pieces made flush (tools/plans/joints.py)')
E_ = 2e-3
def cut(p, r):
    """piece p less rectangle r: up to four pieces (p's other fields kept)"""
    x0, x1, z0, z1 = max(p['x0'], r[0]), min(p['x1'], r[1]), max(p['z0'], r[2]), min(p['z1'], r[3])
    if x1 - x0 < E_ or z1 - z0 < E_: return [p]
    out = []
    for a in ((p['x0'], p['x1'], p['z0'], z0), (p['x0'], p['x1'], z1, p['z1']), (p['x0'], x0, z0, z1), (x1, p['x1'], z0, z1)):
        if a[1] - a[0] > E_ and a[3] - a[2] > E_: out.append({**p, 'x0': round(a[0], 4), 'x1': round(a[1], 4), 'z0': round(a[2], 4), 'z1': round(a[3], 4)})
    return out
def close(out, lv):
    C, S, n = out['casings'], out['slabs'], 0
    for op in OPS.get(lv, []):
        if op[0] == 'soffit':
            _, no, x0, x1, z0, z1, b = op
            hit = [c for c in C if c['no'] == no and c['x0'] > x0 - E_ and c['x1'] < x1 + E_ and c['z0'] > z0 - E_ and c['z1'] < z1 + E_]
            assert hit, op
            for c in hit: c['bot'] = b
        elif op[0] == 'slab':
            _, no, face, t = op
            ref = min((c for c in C if c['no'] == no), key=lambda c: min(abs(c['x0'] - face), abs(c['x1'] - face)))
            x0, x1 = (ref['x1'], face) if ref['x1'] <= face + E_ else (face, ref['x0']); z0, z1, b = ref['z0'], ref['z1'], ref['bot']
            r = (x0, x1, z0, z1); old = [s for s in S if s['x0'] < x1 - E_ and s['x1'] > x0 + E_ and s['z0'] < z1 - E_ and s['z1'] > z0 + E_]; assert old, op
            S[:] = [q for s in S for q in (cut(s, r) if s in old else [s])]
            top = old[0]['top']; S.append({**old[0], 'x0': round(x0, 4), 'x1': round(x1, 4), 'z0': round(z0, 4), 'z1': round(z1, 4), 't': round(t, 5)})
            C.append({**ref, 'x0': round(x0, 4), 'x1': round(x1, 4), 'z0': round(z0, 4), 'z1': round(z1, 4), 'bot': b, 'top': round(top - t, 4), 'fill': True})
        else:
            _, no, x0, x1, z0, z1, b, t = op
            ref = next((c for c in C if c['no'] == no), None) if no else min((c for c in C if abs(c['bot'] - b) < .02), key=lambda c: abs(c['x0'] - x1) + abs(c['z0'] - z0))
            assert ref, op
            C.append({**ref, 'x0': round(x0, 4), 'x1': round(x1, 4), 'z0': round(z0, 4), 'z1': round(z1, 4), 'bot': b, 'top': t, 'fill': True})
        n += 1
    print(f'{lv}: {n} joints closed (tools/plans/joints.py)')
    flush(out, lv)
if __name__ == '__main__':          # python tools/plans/joints.py b5 b3 ...: the FLUSH pieces alone, into the data as it stands
    import json, os, sys
    T = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'data', 'tower_a')
    for lv in sys.argv[1:]:
        p = os.path.join(T, f'{lv}_concrete.json'); raw = open(p, 'rb').read(); out = json.loads(raw); out['casings'] = [c for c in out['casings'] if not c.get('flush')]
        flush(out, lv); open(p, 'w', newline='\r\n' if b'\r\n' in raw else '\n').write(json.dumps(out, indent=0) + ('\n' if raw.endswith(b'\n') else ''))
