"""B3 review (v2.5.12): every member's line measured on SA-5 rev 5 (registered on 108 columns, quadratic fit, local correction at the
columns) against where it is built.  Prints one row per member: the built line, the drawn line at three places, the difference."""
import os, sys, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sa5reg as S
L = json.load(open('/home/claude/experiencewtc/data/tower_a/b3_framing.json'))
INK = S.INK
import reg2
def drawn_line(hz, ln, t0, t1, win=0.8, minfrac=0.55):
    """the drawn line nearest ln (true coordinates) across the band, measured over t0..t1 along (pixels by reg2's local fit)"""
    offs = np.linspace(-win, win, int(win * 2 * 12 * 2) + 1); cov = []
    for o in offs:
        if hz: (u0, v0), (u1, v1) = reg2.P(t0, ln + o), reg2.P(t1, ln + o)
        else: (u0, v0), (u1, v1) = reg2.P(ln + o, t0), reg2.P(ln + o, t1)
        n = int(max(abs(u1 - u0), abs(v1 - v0))) + 1
        us = np.linspace(u0, u1, n).round().astype(int); vs = np.linspace(v0, v1, n).round().astype(int)
        cov.append(INK[vs, us].mean())
    cov = np.array(cov); good = cov >= minfrac
    if not good.any(): return None, float(cov.max())
    idx = np.where(good)[0]; runs = np.split(idx, np.where(np.diff(idx) > 1)[0] + 1)
    r = min(runs, key=lambda q: abs(offs[q].mean()))
    return float(ln + (offs[r] * cov[r]).sum() / cov[r].sum()), float(cov[r].max())
rows = []
for k, m in enumerate(L['members']):
    (ax, az), (bx, bz) = m['a'], m['b']
    hz = abs(bx - ax) > abs(bz - az)
    t0, t1 = (sorted((ax, bx)) if hz else sorted((az, bz)))
    ln = (az + bz) / 2 if hz else (ax + bx) / 2
    Lm = t1 - t0
    if Lm < 1.5: rows.append((k, m, None, 'short')); continue
    meas = []
    for f in (0.3, 0.5, 0.7):
        c = t0 + f * Lm; h = min(1.25, 0.12 * Lm)
        v, cv = drawn_line(hz, ln, c - h, c + h)
        meas.append(v)
    ok = [v for v in meas if v is not None]
    d = (np.median(ok) - ln) * 12 if ok else None
    rows.append((k, m, d, meas))
json.dump([dict(k=k, no=m['no'], shape=m['shape'], a=m['a'], b=m['b'], d=d, meas=meas if not isinstance(meas, str) else None) for k, m, d, meas in rows], open('/tmp/b3_place.json', 'w'))
flag = [(k, m, d) for k, m, d, meas in rows if d is not None and abs(d) > 3]
none = [(k, m) for k, m, d, meas in rows if d is None]
print('members', len(rows), ' off > 3":', len(flag), ' not found:', len(none))
for k, m, d in sorted(flag, key=lambda q: -abs(q[2])): print(f"  {m['no']} {m['shape']} a {m['a']} b {m['b']}  drawn - built {d:+.1f}\"")
print('not found:', [(m['no'], m['shape']) for k, m in none])
