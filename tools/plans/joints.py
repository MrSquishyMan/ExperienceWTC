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
  # the core's west and east lines, as B2's: the wider casing on to the crossing one, not 5" - 7" short of it
  ('fill', 3106, -67.8858, -67.7087, -21.0836, -20.6771, 292.4033, 293.625), ('fill', 3153, -67.8858, -67.7087, -9.3229, -8.75, 292.4033, 293.625),
  ('fill', 3158, 67.708, 67.8851, -21.0836, -20.6771, 292.4033, 293.625), ('fill', 3156, 67.708, 67.8851, -9.3229, -8.75, 292.4033, 293.625),
  # 3101 / 3104 past 701's and 708's south faces, on to the core line's casing (the slab's 6" strip over it runs on)
  ('fill', 3101, -66.417, -65.4169, -3.2083, -2.6774, 292.32, 293.625), ('fill', 3104, 65.4167, 66.4163, -3.2083, -2.6774, 292.32, 293.625),
  # round 705's north side, between the corridor's casing and 3125's, one soffit
  ('fill', 3125, 3.6663, 3.9788, -5.0836, -4.8334, 292.74, 293.5), ('fill', 3125, 4.8538, 5.1249, -5.0836, -4.8334, 292.74, 293.5),
  ('soffit', 3108, 3.97, 4.86, -5.09, -4.83, 292.74),
  # 3110's strip along 803's east face, on to the row (between FE 50's hoistway and the column)
  ('fill', 3110, -13.3751, -13.0837, 5.6249, 6.9476, 292.43, 293.625),
  ('soffit', 4864, -1.55, 1.55, 23.1, 24.05, 292.07),                               # one straight soffit across the corridor (3149, 4864, 3150), as B2's
  # the two dividers meet the columns and the row, full width of the column
  ('fill', 4899, -41.4168, -40.667, 6.7916, 6.9476, 292.32, 294.0), ('fill', 4899, -40.0003, -39.2502, 6.7916, 6.9476, 292.32, 294.0),
  ('fill', 4905, 39.25, 39.9997, 6.7916, 6.9476, 292.32, 294.0), ('fill', 4905, 40.6663, 41.4166, 6.7916, 6.9476, 292.32, 294.0),
 ],
}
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
