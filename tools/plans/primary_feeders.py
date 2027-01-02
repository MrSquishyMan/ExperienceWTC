"""Tower A: the 13.8 kV primary service feeders' conduits under B1's floor (v2.22.11; the user: "B2 is missing ALL high-voltage conduits from the PDC through the slab to the pull/splice chambers
on B1 and to SS-PA").  E-A-6 rev 1: fifteen 4" conduits in the "reinforced concrete envelope", "center line of conduits at 10 1/2" below ref. fl. 294'", "routed thru sleeves provided in beams"; the envelope is
SCA-10's 14 1/2" bank (b1_concrete.py), the sleeves are the steel book's 6" holes (5-AB2-23 types 415, 416, 417 and 470, b1_framing.json): each conduit goes from hole to hole, so nothing here is traced.
  * which is which: E-X-1 and E-A-7 rev 1 (PF-P1 - P4, P9 spare up into SS-PA; PF-A1 - A4, A9 spare up at column 505; PF-A5 - A8, A10 spare up at column 1004).  E-A-6's leaders name the north side's two
    groups the other way round: E-A-7 names the risers at 505 "PF-A1 - A4, A9" and has the substation on the other.  (v2.23.0) Into SS-PA's cabinet from west to east: the spare PF-P9, then P4, P3, P2, P1: E-A-72 rev 1, each
    conduit followed out of its bay to its transformer's switch; till then named the other way round.
  * the east wall: 8-AB4-13.7 R-R, the bank drops 1'-1 1/2" under the struts; the north ten between columns 215 and 218 at E-A-6's 7", the south five between 245 and 242 at 10"
  * up: E-A-127 rev 1 ("7" slot", 6" off the column's wall), E-A-128 section A-A (leaning 23 deg. toward the risers, 10" on centres, ends square to them) and B-B (a 3 ft sweep); SS-PA's through SCA-10's opening
    "99'-0"" to "95'-0"" by column 1105
Out of: python tools/plans/primary_feeders.py [<site.tsv>]   ->  data/tower_a/primary_feeders.json  (x, El, z; r the bend's radius at each corner)"""
import json, math, os, re, sys
import numpy as np
R_ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F = json.load(open(f'{R_}/data/tower_a/b1_framing.json', encoding='utf-8'))
def holes(no, x):
    m = next(m for m in F['members'] if m['no'] == no and abs(m['a'][0] - x) < .1); s = 1 if m['b'][1] > m['a'][1] else -1
    return sorted((m['a'][1] + s * h['t'], h.get('s', 0)) for h in m['holes'])
m = next(m for m in F['members'] if m['no'] == 5820 and m['a'][0] < 0 and abs(m['a'][1] + 72.58) < .1); X5820 = [m['a'][0] + h['t'] for h in m['holes']]; Z5820 = m['a'][1]
EL, LOW, FACE, D = 293.125, 291.9375, 105.667, 4.5 / 12
N = {x: [z for z, s in sorted(holes(no, x), reverse=True)] for no, x in ((7268, 20), (5782, 30), (5786, 40), (5782, 50), (5786, 60), (5783, 70), (5785, 80), (5784, 90))}
seven = sorted(holes(7267, 10), reverse=True); ROUND, SLOT = [z for z, s in seven if not s], [z for z, s in seven if s]
S = {x: [z for z, s in holes(no, x)] for no, x in ((5827, 0), (5826, 10), (5827, 20), (5826, 30), (7269, 40), (7270, 50), (7271, 60), (5825, 70), (5828, 80), (5833, 93))}
runs = []
def lane(P):
    """(corners where the way does not turn are left out)"""
    out = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):
        u, v = np.subtract(b[:3], a[:3]), np.subtract(c[:3], b[:3])
        if np.dot(u, v) / np.linalg.norm(u) / np.linalg.norm(v) < 1 - 1e-7: out.append(b)
    return out + [P[-1]]
def east(zw):   # (from the last beam's hole to the wall, then down with the bank under the struts and through it)
    return [(98.9, EL, zw, 2.5), (101.9, LOW, zw, 2), (FACE, LOW, zw, 0)]
LEAN = math.radians(22.9)
def up(x, z, s, k):      # (E-A-128 A-A: the ends on a line square to the conduits; the one nearest the riser the shortest)
    l = 2.1 + k * 10 / 12 * math.sin(LEAN); return [(x, EL + l * math.cos(LEAN), z + s * l * math.sin(LEAN), 0), (x, EL, z, round(min(3, l - .1), 3))]
for k in range(10):
    zw = -42.25 - 7 / 12 * k; body = [(x, EL, N[x][k], 8) for x in range(20, 100, 10)]
    if k < 5: name = ('PF-A1', 'PF-A2', 'PF-A3', 'PF-A4', 'PF-A9, a spare')[k]; head = up(6.17, ROUND[k], 1, k) + [(10, EL, ROUND[k], 8)]; to = "the pull and splice chamber at column 505"
    else:
        j = k - 5; name = ('PF-P9, a spare', 'PF-P4', 'PF-P3', 'PF-P2', 'PF-P1')[j]; xs, zs, zl = X5820[j], SLOT[j], N[20][k]; x1 = 59 / 12 + j * 10 / 12; to = "substation SS-PA's pull and splice cabinet"
        g = 1 / math.tan(math.radians(61.9))      # (the slant of the bank's edge, SCA-10: "98'-11"" at "167'-2"" to "157'-2"" at 5782)
        za = zs - (10 - xs) / g; xb = 10 + (zl - zs) * g
        # (the slots are 2 1/2" lower than the holes, an angle over them: down to El 293'-0" there, in the casing)
        head = [(x1, EL + 2.1, Z5820 - 2.25, 0), (x1, EL, Z5820 - 2.25, 1.5 if j == 4 else 1.8), (xs, EL, Z5820 - (.3 if j == 4 else 0), 2.5), (xs, EL if xs < 8.5 else 293.0, za, 6), *([(9.25, 293.0, zs - .75 / g, 6)] if xs < 8.5 else []), (10.75, 293.0, zs + .75 / g, 6), (xb, EL, zl, 6.5 if j else 5)]
    runs.append(dict(name=name, to=to, pts=lane(head + [p for p in body if p[0] > head[-1][0] + .5] + east(zw))))
for k in range(5):
    zw = 53.0 + 10 / 12 * k
    runs.append(dict(name=('PF-A5', 'PF-A6', 'PF-A7', 'PF-A8', 'PF-A10, a spare')[k], to="the pull and splice chamber at column 1004", pts=lane(up(-6.17, S[0][0] + k * 10 / 12, -1, k) + [(x, EL, S[x][k], 8) for x in S] + east(zw))))
for r in runs: r['pts'] = [[round(v, 4) for v in p] for p in r['pts']]
json.dump({'src': "tools/plans/primary_feeders.py: E-A-6 rev 1, E-X-1 rev 1, E-A-7, E-A-127, E-A-128; the beams' sleeves 5-AB2-23", 'size': '4', 'el': EL, 'runs': runs}, open(f'{R_}/data/tower_a/primary_feeders.json', 'w', encoding='utf-8', newline='\n'), indent=0)

def fine(r, step=.1):
    """the way with its corners rounded, as points"""
    P = [np.array(q[:3], float) for q in r['pts']]; n = len(P); out = [P[0]]; last = 0.
    for k in range(1, n - 1):
        u, v = P[k - 1] - P[k], P[k + 1] - P[k]; a, b = np.linalg.norm(u), np.linalg.norm(v); u, v = u / a, v / b; th = math.acos(max(-1, min(1, -np.dot(u, v)))); R = r['pts'][k][3]; t = R * math.tan(th / 2)
        if last + t > a - .05: print('!!', r['name'], 'no room before corner', k, r['pts'][k], round(a, 2), round(last, 2), round(t, 2))
        last = t; A, C = P[k] + u * t, P[k] + v * t; O = P[k] + (u + v) / np.linalg.norm(u + v) * R / math.cos(th / 2); m = max(2, int(R * th / .15)); e1, e2 = (A - O) / R, (C - O) / R
        out += [O + R * (math.sin(th * (1 - q)) * e1 + math.sin(th * q) * e2) / math.sin(th) for q in np.linspace(0, 1, m + 1)]
    out.append(P[-1]); Q = [out[0]]
    for a, b in zip(out, out[1:]): m = max(1, int(np.linalg.norm(b - a) / step)); Q += [a + (b - a) * q / m for q in range(1, m + 1)]
    return np.array(Q)
W = [fine(r) for r in runs]; near = []
for i in range(len(W)):
    for j in range(i): d = np.sqrt(((W[i][:, None] - W[j][None]) ** 2).sum(2)).min(); near.append((round(float(d) * 12, 2), runs[i]['name'], runs[j]['name']))
print('closest together, inches on centres:', sorted(near)[:5])
if len(sys.argv) > 1:
    T, B = [], []
    for l in open(sys.argv[1], encoding='utf-8'):
        q = l.rstrip('\n').split('\t'); b = [float(v) + (302 if k in (1, 4) else 0) for k, v in enumerate(q[1:7])]
        if b[4] > 291 and b[1] < 297 and b[3] > -12 and (b[5] > 38 or b[2] < -38): T.append(q[0]); B.append(b)
    B = np.array(B); r_ = D / 2; C = {}
    for i, b in enumerate(B):
        for cx in range(int(max(b[0], -12) // 2) - 1, int(min(b[3], 110) // 2) + 2):
            for cz in range(int(max(b[2], -80) // 2) - 1, int(min(b[5], 62) // 2) + 2): C.setdefault((cx, cz), []).append(i)
    C = {k: np.array(v) for k, v in C.items()}
    for r, P in zip(runs, W):
        hit, bare = {}, []
        for p in P:
            I = C.get((int(p[0] // 2), int(p[2] // 2)), np.zeros(0, int)); g = np.maximum(np.maximum(B[I, :3] - p, p - B[I, 3:]), 0); i = I[(g ** 2).sum(1) < (r_ - .004) ** 2]
            for k in i:
                if re.match(r'arch:b1:(slab|band|bank|casing)|arch:b5:edge', T[k]): continue
                hit.setdefault(T[k], p.round(2).tolist())
            if p[1] < 293.2:      # (is there concrete round it on both sides and under it?)
                for d in ((0, -r_ - .03, 0), (r_ * .8, 0, r_ * .8), (-r_ * .8, 0, r_ * .8), (r_ * .8, 0, -r_ * .8), (-r_ * .8, 0, -r_ * .8)):
                    q = p + d; c = I[((B[I, :3] <= q) & (B[I, 3:] >= q)).all(1)]
                    if not any(re.match('arch:b1:|str:b1', T[k]) for k in c): bare.append([round(float(v), 2) for v in q]); break
        hit = {t: p for t, p in hit.items() if not re.match('str:b1:beam:[0-9]+:web', t)}
        print(r['name'], len(r['pts']), 'corners;', 'touches:', hit or '-', '; out of the concrete:', len(bare), bare[:1], bare[-1:])
