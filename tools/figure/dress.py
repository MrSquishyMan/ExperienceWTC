"""v2.20.16 (the user: "It may be time to drastically overhaul the playermodel too ... try to develop that into something more realistic"): the player's figure: Epic's body and head (unreal/scripts/figure_out.py reads them
out of the engine's own MetaHuman tool, shaped as an ordinary man) dressed here: a shirt and trousers cut larger than the body and let fall on it (a small cloth simulation: gravity, the threads' lengths, the body
under them), so that their folds are true ones; a collar, a placket with its buttons, cuffs, a pocket, a belt; shoes built over the feet; short hair in shells; skin, eyes, cloth painted as textures.
    python tools/figure/dress.py            reads unreal/import/figure/*.f32 ..., writes unreal/import/figure/parts.npz and the textures; unreal/scripts/build_figure.py makes the game's mesh of them
Centimetres; x to the figure's left, y before it, z up.  Its look is ASSUMED (nobody's likeness).  Nothing of Epic's goes into the repository: all of it is made again from the engine's install.
"""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
from scipy import sparse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = os.path.join(ROOT, 'unreal', 'import', 'figure')
rng = np.random.default_rng(20)

# ---------------------------------------------------------------- what the engine gave
class Mesh:
    def __init__(s, P, T, U=None, W=None, name=''): s.P, s.T, s.U, s.W, s.name = np.asarray(P, float), np.asarray(T, int), U, W, name
def bones_of_mannequin():
    """the bones the walk has: the body's many small ones are given to the nearest of these above them"""
    L = ['root', 'pelvis'] + [f'spine_0{k}' for k in range(1, 6)] + ['neck_01', 'neck_02', 'head']
    for s in 'lr':
        L += [f'{b}_{s}' for b in ('clavicle', 'upperarm', 'upperarm_twist_01', 'upperarm_twist_02', 'lowerarm', 'lowerarm_twist_01', 'lowerarm_twist_02', 'hand', 'thigh', 'thigh_twist_01', 'thigh_twist_02', 'calf', 'calf_twist_01', 'calf_twist_02', 'foot', 'ball')]
        L += [f'thumb_0{k}_{s}' for k in (1, 2, 3)] + [f'{f}_{k}_{s}' for f in ('index', 'middle', 'ring', 'pinky') for k in ('metacarpal', '01', '02', '03')]
    return L
BONES = bones_of_mannequin()
def load(n):
    f = lambda k, t: np.fromfile(os.path.join(D, f'{n}_{k}'), t)
    P, T, U, M = f('pos.f32', 'f4').reshape(-1, 3).astype(float), f('tri.i32', 'i4').reshape(-1, 3), f('uv.f32', 'f4').reshape(-1, 3, 2), f('mat.i32', 'i4'); B = json.load(open(os.path.join(D, f'{n}_bones.json')))
    up = {b['index']: b['parent_index'] for b in B}; nm = {b['index']: b['name'] for b in B}; to = {}
    for k in up:
        q = k
        while nm[q] not in BONES: q = up[q]
        to[k] = BONES.index(nm[q])
    W = np.zeros((len(P), len(BONES)))
    for v, l in enumerate(open(os.path.join(D, f'{n}_weights.txt'))):
        for q in l.split(): b, w = q.split(':'); W[v, to[int(b)]] += float(w)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); return P, T, U, M, W, {b['name']: np.array(b['world_transform']) for b in B}

def weld(P, tol=0.004):
    """the vertices that lie on one another as one: the first of each"""
    t = cKDTree(P); r = np.arange(len(P)); pairs = t.query_pairs(tol, output_type='ndarray')
    g = sparse.coo_matrix((np.ones(len(pairs)), (pairs[:, 0], pairs[:, 1])), shape=(len(P), len(P))); _, c = sparse.csgraph.connected_components(g, False); first = np.full(c.max() + 1, len(P)); np.minimum.at(first, c, r); return first[c]
def normals(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P); [np.add.at(N, T[:, k], n) for k in range(3)]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def keep(P, T, *per):
    """only the vertices the triangles use"""
    u, i = np.unique(T, return_inverse=True); return (P[u], i.reshape(-1, 3), *[None if a is None else a[u] for a in per], u)
def edges(T): e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); return np.unique(e, axis=0)
def smooth(P, E, n, hold=None, k=0.5):
    N = len(P); A = sparse.coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(N, N)).tocsr(); d = np.asarray(A.sum(1)).ravel(); P = P.copy()
    for _ in range(n): Q = P + k * (A @ P / np.maximum(d, 1)[:, None] - P); P = Q if hold is None else np.where(hold[:, None], P, Q)
    return P
def rims(T):
    """the open edges, as loops of vertices in order"""
    e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); s = {(a, b) for a, b in e.tolist()}; nx = {a: b for a, b in e.tolist() if (b, a) not in s}; L = []
    while nx:
        a = next(iter(nx)); l = [a]; b = nx.pop(a)
        while b != l[0] and b in nx: l.append(b); b = nx.pop(b)
        L.append(np.array(l))
    return sorted(L, key=len, reverse=True)

# ---------------------------------------------------------------- cutting a surface along a line, and letting cloth fall
class Skin:
    """a surface with what belongs to its points (their weights) and to its corners (their place in the texture)"""
    def __init__(s, P, T, U, W): s.P, s.T, s.U, s.W = P, T, U, W
    def cut(s, f):
        """what lies where f > 0, its edge exactly on f = 0"""
        P, T, U, W, f = s.P, s.T, s.U, s.W, np.where(np.abs(f) < 1e-6, 1e-6, f); on = f[T] > 0; n = on.sum(1); keepT, keepU, new, NP, NW = [T[n == 3]], [U[n == 3]], {}, [P], [W]
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in new: t = f[k[0]] / (f[k[0]] - f[k[1]]); new[k] = len(P) + len(new); NP.append((P[k[0]] * (1 - t) + P[k[1]] * t)[None]); NW.append((W[k[0]] * (1 - t) + W[k[1]] * t)[None])
            return new[k]
        t2, u2 = [], []
        for i in np.nonzero((n == 1) | (n == 2))[0]:
            r = int(np.nonzero(on[i])[0][0]) if n[i] == 1 else int(np.nonzero(~on[i])[0][0]); a, b, c = np.roll(T[i], -r); ua, ub, uc = np.roll(U[i], -r, 0); p, q = mid(a, b), mid(a, c); tp, tq = f[a] / (f[a] - f[b]), f[a] / (f[a] - f[c]); up, uq = ua + (ub - ua) * tp, ua + (uc - ua) * tq
            if n[i] == 1: t2.append((a, p, q)); u2.append((ua, up, uq))
            else: t2 += [(p, b, c), (p, c, q)]; u2 += [(up, ub, uc), (up, uc, uq)]
        T = np.vstack([keepT[0], np.array(t2, int).reshape(-1, 3)]); U = np.concatenate([keepU[0], np.array(u2, float).reshape(-1, 3, 2)]); P, W = np.vstack(NP), np.vstack(NW); P, T, W, _ = keep(P, T, W); return Skin(P, T, U, W)
    def largest(s):
        e = edges(s.T); _, c = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(s.P),) * 2), False); m = np.bincount(c).argmax(); on = c[s.T[:, 0]] == m; P, T, W, _ = keep(s.P, s.T[on], s.W); return Skin(P, T, s.U[on], W)

def drape(X, T, L, solid, pins, steps, gap=0.35, g=0.012, stiff=0.12, clamp=None, inner=5):
    """the cloth's points let go: each thread drawn back to its length, two triangles kept from folding flat on one another, no point within `gap` of the body"""
    E = edges(T); N = len(X); B, Bn = solid; tree = cKDTree(B); move = ~pins
    # (what bends: the two points across an edge)
    h = {}; [h.setdefault((min(a, b), max(a, b)), []).append(c) for a, b, c in np.vstack([T, T[:, [1, 2, 0]], T[:, [2, 0, 1]]]).tolist()]; F = np.array([v for v in h.values() if len(v) == 2 and v[0] != v[1]]); LF = L(F); LE = L(E)
    A = np.vstack([E, F]); R = np.r_[LE, LF]; S = np.r_[np.full(len(E), 1.0), np.full(len(F), stiff)]; i, j = A[:, 0], A[:, 1]; wi, wj = move[i].astype(float), move[j].astype(float); ws = np.maximum(wi + wj, 1e-9); cnt = np.maximum(np.bincount(i, S, N) + np.bincount(j, S, N), 1e-9); old = X.copy()
    for it in range(steps):
        v = (X - old) * (0.93 if it < steps * 0.7 else 0.8); old = X.copy(); v[:, 2] -= g; X = X + np.where(move[:, None], np.clip(v, -0.6, 0.6), 0)
        for _ in range(inner):
            d = X[i] - X[j]; l = np.linalg.norm(d, axis=1); e = l - R; e[len(E):] = np.minimum(e[len(E):], 0)      # (the bending ones only hold apart)
            c = (e / np.maximum(l, 1e-9) * S / ws)[:, None] * d; X = X + 1.6 * np.stack([(-np.bincount(i, c[:, k] * wi, N) + np.bincount(j, c[:, k] * wj, N)) / cnt for k in range(3)], 1)
        q, k = tree.query(X, workers=-1); n = ((X - B[k]) * Bn[k]).sum(1); p = (n < gap) & (q < 6) & move; X[p] += Bn[k][p] * (gap - n[p])[:, None]; old[p] += (X[p] - old[p]) * 0.35      # (it rubs on what it lies on)
        if clamp is not None: X = clamp(X)
    return X

def ring_sheet(rows, closed=True):
    """rows of points (each as many) to a surface"""
    m, n = len(rows), len(rows[0]); P = np.vstack(rows); T = []
    for a in range(m - 1):
        for b in range(n if closed else n - 1): c = (b + 1) % n; T += [(a * n + b, a * n + c, (a + 1) * n + b), (a * n + c, (a + 1) * n + c, (a + 1) * n + b)]
    u = np.array([[[t % n / n, t // n / m] for t in q] for q in T], float); return P, np.array(T), u
def resample(L, n):
    """a closed line, n points as far from one another"""
    Q = np.vstack([L, L[:1]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; t = np.linspace(0, s[-1], n, endpoint=False); return np.stack([np.interp(t, s, Q[:, k]) for k in range(3)], 1)
def outward(P, T, c):
    """turned so that its faces look away from the points c"""
    m = P[T].mean(1); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); q = c[cKDTree(c).query(m)[1]]; return T if ((m - q) * n).sum() > 0 else T[:, ::-1]
def box(c, h, X, Y, Z): V = np.array([[a, b, d] for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)], float) * h; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; return c + V @ np.array([X, Y, Z]), np.array([t for a, b, d, e in F for t in ((a, b, d), (a, d, e))])
def button(c, n, r, t=0.16, m=14):
    n = n / np.linalg.norm(n); a = np.cross(n, [0, 0, 1.0]); a /= np.linalg.norm(a); b = np.cross(n, a); W = [2 * np.pi * k / m for k in range(m)]; ring = lambda r, h: np.array([c + a * r * np.cos(w) + b * r * np.sin(w) + n * h for w in W])
    P, T, u = ring_sheet([ring(r, 0), ring(r, t * 0.7), ring(r * 0.86, t), ring(r * 0.72, t), ring(r * 0.62, t * 0.6), ring(0.02, t * 0.6)]); return P, outward(P, T, c[None] - n * 0.3)

# ---------------------------------------------------------------- the man
def whole():
    """body and head as one surface (they meet point for point), and the head's own parts apart"""
    P, T, U, M, W, B = load('MH_Body'); H, HT, HU, HM, HW, _ = load('MH_Head'); on = HM == 0; Q = np.vstack([P, H]); r = weld(Q); t = r[np.vstack([T, HT[on] + len(P)])]; u = np.concatenate([U, HU[on]]); w = np.vstack([W, HW])
    good = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0]); q, t, w, _ = keep(Q, t[good], w); s = Skin(q, t, u[good], w)
    if ((s.P[s.T].mean(1) - [0, 0, 110]) * np.cross(s.P[s.T[:, 1]] - s.P[s.T[:, 0]], s.P[s.T[:, 2]] - s.P[s.T[:, 0]])).sum() < 0: s.T = s.T[:, ::-1]; s.U = s.U[:, ::-1]
    global WAIST; WAIST = B['thigh_l'][2] + 5.0      # (the belt: a hand's breadth over the hips' joints)
    return s, (H, HT, HU, HM, HW), {k: v[:3] for k, v in B.items()}
def give(P, src, k=4):
    """each point the weights of the nearest points of src"""
    d, i = cKDTree(src.P).query(P, k=k); w = 1 / (d + 0.05) ** 2; w /= w.sum(1, keepdims=True); return np.einsum('nk,nkb->nb', w, src.W[i])
def ramp(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

WAIST = 99.0; EDGE = -1.7      # (EDGE: his left front's edge, over the right one)
def arm_t(P, B):
    """how far along the forearm (0 the elbow, 1 the wrist), for what is out there"""
    t = np.full(len(P), -1.0)
    for s, g in (('l', 1), ('r', -1)): a, b = B['lowerarm_' + s], B['hand_' + s]; d = b - a; on = P[:, 0] * g > 26; t[on] = ((P[on] - a) @ d) / (d @ d)
    return t

NECK = np.array([0, 0.5, 0.866])
def neckline(man, B):
    """the plane of the collar: as low as the neck is still a neck (7.4 cm each way)"""
    for h in np.arange(-1, 6, 0.1):
        c = B['neck_01'] + [0, 0, h]; q = man.P[(np.abs((man.P - c) @ NECK) < 0.3) & (np.abs(man.P[:, 0]) < 25)]
        if np.abs(q[:, 0]).max() < 7.4: return c
    return c
def bone_w(W, *names): return W[:, [k for k, b in enumerate(BONES) if b.startswith(names)]].sum(1)
def lengths(X0, a, more, slack=1.004):
    """how long each thread is: as the cut lies, and longer by `more` along the limb"""
    def f(p): d = X0[p[:, 0]] - X0[p[:, 1]]; m = (a[p[:, 0]] + a[p[:, 1]]) / 2; k = (more[p[:, 0]] + more[p[:, 1]]) / 2; return np.linalg.norm(d + (k * (d * m).sum(1))[:, None] * m, axis=1) * slack
    return f
def shirt(man, B):
    P = man.P; far = np.abs(P[:, 0]) > 26; t = arm_t(P, B); reach = np.linalg.norm(B['hand_l'] - B['lowerarm_l']); low = WAIST - 1.0
    neck = -((P - neckline(man, B)) @ NECK); zv = B['clavicle_l'][2] - 6.0; u = np.clip((P[:, 2] - zv) / 7.5, 0, 1.25); vee = np.where(P[:, 1] > 0, np.maximum(np.maximum(P[:, 0] - (EDGE + (2.5 - EDGE) * u), (EDGE + (-2.8 - EDGE) * u) - P[:, 0]), zv - P[:, 2]), 9.0)      # (the top button is open)
    f = np.minimum(np.where(far, reach * (0.93 - t), 9.0), np.where(far, 9.0, P[:, 2] - low)); f = np.minimum(np.minimum(f, neck), vee); s = man.cut(f).largest(); P0 = s.P; E = edges(s.T); far = np.abs(P0[:, 0]) > 26; t = arm_t(P0, B)
    rim = np.zeros(len(P0), bool); [rim.__setitem__(l, True) for l in rims(s.T)]; X = smooth(P0, E, 45, rim); N = normals(X, s.T); arm = bone_w(s.W, 'upperarm', 'lowerarm', 'hand'); z = P0[:, 2]
    ease = 0.95 * ramp(z, low + 1, low + 12) + 0.25; ease = ease * (1 - arm) + 1.15 * arm; ease *= 1 - 0.8 * ramp(z, 141, 148) * (1 - arm); cuffs = far & (t > 0.72); ease[cuffs] = 1.15 - 0.75 * ramp(t[cuffs], 0.76, 0.90); X = X + N * (ease + 0.25)[:, None]; X = smooth(X, E, 6, rim)
    a = np.zeros_like(X); a[:, 2] = 1.0
    for q, g in (('l', 1), ('r', -1)):
        for u, v in (('upperarm_', 'lowerarm_'), ('lowerarm_', 'hand_')): d = B[v + q] - B[u + q]; on = (P0[:, 0] * g > 14) & (arm > 0.5) & ((np.abs(P0[:, 0]) > abs(B['lowerarm_l'][0])) == (u == 'lowerarm_')); a[on] = d / np.linalg.norm(d)
    more = 0.004 + 0.036 * arm + 0.03 * (far & (t > 0.3) & (t < 0.8)); pins = rim | (cuffs & (t > 0.88)); X0 = X.copy(); X += rng.normal(0, 0.04, X.shape) * ~pins[:, None]; tuck = ~pins & ~far
    def clamp(Q): Q[tuck, 2] = np.maximum(Q[tuck, 2], np.minimum(X0[tuck, 2], WAIST + 1.6)); return Q
    X = drape(X, s.T, lengths(X0, a, more), (man.P, normals(man.P, man.T)), pins, 260, gap=0.4, g=0.007, clamp=clamp, inner=9); Y = smooth(X, E, 14, pins | (X[:, 2] > low + 11)); w = (1 - ramp(X[:, 2], low + 5, low + 11))[:, None] * ~far[:, None]; X = X * (1 - w) + Y * w
    # let hang: a shirt cut with the arms held out swells over the shoulders when they come down.  The arms let down, the shoulders' round given its slope, the cloth let settle there, then all turned back up
    A = hanging(B, 9.0); Mc, Mb = (np.einsum('nb,bij->nij', w_, A) for w_ in (s.W, man.W)); go = lambda M, Q: np.einsum('nij,nj->ni', M[:, :3, :3], Q) + M[:, :3, 3]; H, Hb = go(Mc, X), slope(go(Mb, man.P), man, B)
    H = H + (slope(H, s, B) - H); keep_ = rim | (cuffs & (t > 0.84)) | (X[:, 2] < low + 14); more = 0.002 + 0.012 * arm + 0.03 * (far & (t > -0.25) & (t < 0.75)); H += rng.normal(0, 0.05, X.shape) * ~keep_[:, None]; H1 = H.copy(); sag = 0.35 + 1.3 * arm
    def hold(Q): Q[:, 2] = np.maximum(Q[:, 2], H1[:, 2] - sag); return Q
    H = drape(H, s.T, lengths(X, np.tile([0, 0, 1.0], (len(X), 1)), more), (Hb, normals(Hb, man.T)), keep_, 150, gap=0.4, g=0.004, stiff=0.2, clamp=hold, inner=9); H = smooth(H, E, 2, rim, 0.4)
    X = np.einsum('nij,nj->ni', np.linalg.inv(Mc[:, :3, :3]), H - Mc[:, :3, 3]); return Skin(X, s.T, s.U, s.W)
def hanging(B, off):
    """the bones' turns that let the arms down to `off` degrees from the plumb line"""
    A = np.tile(np.eye(4), (len(BONES), 1, 1))
    for q, g in (('l', 1), ('r', -1)):
        o = B['upperarm_' + q]; d = B['hand_' + q] - o; now = np.degrees(np.arctan2(d[0] * g, -d[2])); a = np.radians(now - off) * g; c, s = np.cos(a), np.sin(a); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); m = np.eye(4); m[:3, :3] = R; m[:3, 3] = o - R @ o
        for k, b in enumerate(BONES):
            if b.endswith('_' + q) and not b.startswith(('clavicle', 'thigh', 'calf', 'foot', 'ball')): A[k] = m
    return A
def slope(P, s, B):
    """the arms hanging, the shoulders' caps: no farther out than a man's of his build (47 cm across), and falling away from the neck instead of standing up round"""
    P = P.copy()
    for q, g in (('l', 1), ('r', -1)):
        o = B['upperarm_' + q]; x = P[:, 0] * g; z = P[:, 2]; near = ramp(x, abs(o[0]) - 7, abs(o[0]) - 1) * ramp(z, o[2] - 24, o[2] - 9); wide = 23.2 - 0.05 * np.maximum(z - o[2] + 4, 0) ** 2; over = np.maximum(x - wide, 0); P[:, 0] -= g * over * 0.85 * near
        top = o[2] + 7.2 - 0.42 * np.maximum(x - abs(o[0]) + 9, 0) - 0.035 * np.maximum(x - abs(o[0]) + 1, 0) ** 2; P[:, 2] -= np.maximum(P[:, 2] - top, 0) * 0.85 * ramp(x, abs(o[0]) - 10, abs(o[0]) - 1) * (z > o[2] - 6)
    return P

def on_cloth(cl, g=0.0):
    """points put on the cloth: from (x, z) the front of it; and pushed out of it"""
    from scipy.interpolate import LinearNDInterpolator
    N = normals(cl.P, cl.T); fr = (N[:, 1] > 0.15) & (np.abs(cl.P[:, 0]) < 22); f = LinearNDInterpolator(cl.P[fr][:, [0, 2]], cl.P[fr][:, 1]); return (lambda x, z, h: np.array([float(x), float(np.ravel(f([[float(x), float(z)]]))[0]) + h, float(z)])), (cKDTree(cl.P), cl.P, N)
def out_of(Q, solid, gap):
    t, P, N = solid; d, k = t.query(Q); n = ((Q - P[k]) * N[k]).sum(1); p = (n < gap) & (d < 5); Q = Q.copy(); Q[p] += N[k][p] * (gap - n[p])[:, None]; return Q
def grid(f, us, vs):
    P = np.array([f(u, v) for v in vs for u in us]); n = len(us); T = np.array([t for a in range(len(vs) - 1) for b in range(n - 1) for t in ((a * n + b, a * n + b + 1, (a + 1) * n + b), (a * n + b + 1, (a + 1) * n + b + 1, (a + 1) * n + b))]); return P, T

def neck_edge(cl, B):
    """the shirt's open edge at the neck, cut at the two corners where the collar ends: the part round the neck (left corner to right), the left front's edge down, the right front's"""
    L = max((l for l in rims(cl.T) if cl.P[l][:, 2].min() > WAIST + 15 and np.abs(cl.P[l][:, 0]).max() < 20), key=len); q = cl.P[L]; fr = q[:, 1] > B['neck_01'][1] + 2; cor = {}
    for g in (1, -1): on = np.nonzero(fr & (q[:, 0] * g > 0.4))[0]; cor[g] = int(on[np.argmax(q[on][:, 2] * 1.0 - np.abs(q[on][:, 0]) * 0.9)])      # (the corner: high, and near the middle)
    n = len(L); a, b = cor[1], cor[-1]; go = lambda s, e, d: [(s + d * k) % n for k in range((((e - s) * d) % n) + 1)]; one, two = go(a, b, 1), go(a, b, -1); back = one if q[one][:, 1].min() < q[two][:, 1].min() else two; front = two if back is one else one; low = int(np.argmin(q[front][:, 2])); return q[back], q[front][:low + 1], q[front][low:][::-1]
def even(Q, n): s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; w = np.linspace(0, s[-1], n); return np.stack([np.interp(w, s, Q[:, k]) for k in range(3)], 1)
def even_out(R, n, hold):
    """a sheet of rows made even: each point toward the middle of those round it"""
    for _ in range(n): M = R.copy(); M[1:-1, 1:-1] = (R[:-2, 1:-1] + R[2:, 1:-1] + R[1:-1, :-2] + R[1:-1, 2:]) / 4; M[-1, 1:-1] = (R[-1, :-2] + R[-1, 2:]) / 2; M[1:-1, 0] = (R[:-2, 0] + R[2:, 0]) / 2; M[1:-1, -1] = (R[:-2, -1] + R[2:, -1]) / 2; M[:hold] = R[:hold]; R = M
    return R

def shirt_parts(man, cl, B):
    """what is sewn on the shirt: the collar on its band, the strip with the buttons, open above the second one, a pocket, the cuffs"""
    front, solid = on_cloth(cl); out = []; btn = []; back, left, right = neck_edge(cl, B); n = 97; Q = smooth(even(back, n), np.array([(k, k + 1) for k in range(n - 1)]), 6, np.isin(np.arange(n), (0, n - 1))); c = Q.mean(0); e = np.abs(np.linspace(-1, 1, n))[:, None]; g = np.sign(Q[:, :1]); o = Q - c; o -= (o @ NECK)[:, None] * NECK; o /= np.linalg.norm(o, axis=1, keepdims=True)
    # the band stands on the shirt's edge, the same height all the way round, leaning with the neck; at its ends it opens a little
    tall = 3.3 - 0.5 * ramp(e, 0.6, 1); open_ = ramp(e, 0.86, 1.0); band = [Q - NECK * 0.35 + o * 0.05] + [Q + NECK * tall * u + o * (0.10 + 0.22 * u) + (g * [1, 0, 0] * 0.9 - NECK * 0.2) * open_ * u for u in (0.0, 0.35, 0.7, 1.0)]; Pb, Tb, _ = ring_sheet(band, False); out.append((Pb, Tb))
    # his left front's edge in one piece from the belt to the collar, the strip with the buttonholes along it; the right front's goes in under it
    zv = min(left[-1][2], right[-1][2]); down = np.array([front(EDGE, z, 0.0) for z in np.linspace(WAIST + 2.4, zv - 1.0, 40)]); up_ = even(left[::-1], 24)[2:]; E0 = even(np.vstack([down, up_]), 90); E0 = smooth(E0, np.array([(k, k + 1) for k in range(89)]), 4, np.isin(np.arange(90), (0, 89)))
    for E, g_, wide in ((E0, 1, 3.4), (even(right[::-1], 30), -1, 2.6)):
        d = np.gradient(E, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); Nn = solid[2][solid[0].query(E)[1]]; Nn = smooth(Nn, np.array([(k, k + 1) for k in range(len(E) - 1)]), 12); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True); s = np.cross(d, Nn); s *= np.sign((s * [g_, 0, 0]).sum(1).mean()); W_ = np.array([-0.16, 0.0, 0.25, 0.8, 1.4, 2.0, 2.6, 3.0, 3.4]) * wide / 3.4; F = np.array([E + s * w for w in W_])
        flat = lambda F: F + (lambda k: solid[2][k] * (0.10 - ((F.reshape(-1, 3) - solid[1][k]) * solid[2][k]).sum(1))[:, None])(solid[0].query(F.reshape(-1, 3))[1]).reshape(F.shape)
        for _ in range(3): F[3:] = flat(F[3:]); F = np.stack([smooth(q, np.array([(k, k + 1) for k in range(len(E) - 1)]), 4, np.isin(np.arange(len(E)), (0, len(E) - 1))) for q in F])
        F = np.stack([q + Nn * h for q, h in zip(F, (0.06, 0.15, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.17))]) if g_ > 0 else F + Nn * 0.10; rows = [F[0] - Nn * 0.3] + list(F) + [F[-1] - Nn * 0.25 + s * 0.02]; P, T, _ = ring_sheet(rows, False); out.append((P, T))
        if g_ < 0: q = E[-6] + s[-6] * 1.3; btn.append(button(out_of(q[None], solid, 0.16)[0], Nn[-6], 0.58))
    # the fall folds over it and lies on the shirt: 4.6 cm at the back, 7 cm to the points, which spread
    top = band[-1]; pt = ramp(e, 0.55, 1.0) ** 1.6; fr = ramp(Q[:, 1:2] - c[1], -1, 6); way = -NECK * (1 - fr) + np.array([0, 0.36, -0.933]) * fr; way = way + g * [1, 0, 0] * 0.50 * pt; way /= np.linalg.norm(way, axis=1, keepdims=True); long_ = 4.4 + 1.9 * pt; K = 14
    Ns = [normals(p_, t_) for p_, t_ in out]; Ns = [q if (q * (p_ - (c - [0, 6, 6]))).sum() > 0 else -q for q, (p_, t_) in zip(Ns, out)]; So = (np.vstack([cl.P] + [p_ for p_, t_ in out]), np.vstack([solid[2]] + Ns)); So = (cKDTree(So[0]), *So); fall = np.array([top + o * 0.10 + NECK * 0.16, top + o * 0.34 + NECK * 0.14] + [top + o * (0.42 + 0.35 * k / K) + way * long_ * k / K for k in range(1, K + 1)])
    for _ in range(5): s = fall.shape; fall[2:] = out_of(fall[2:].reshape(-1, 3), So, 0.42).reshape(fall[2:].shape); fall = even_out(fall, 3, 2)
    lay = lambda F: F + So[2][So[0].query(F.reshape(-1, 3))[1]].reshape(F.shape) * (((0.42 + 0.28 * np.repeat(np.linspace(0, 1, len(F)), F.shape[1])) - ((F.reshape(-1, 3) - So[1][So[0].query(F.reshape(-1, 3))[1]]) * So[2][So[0].query(F.reshape(-1, 3))[1]]).sum(1)).reshape(F.shape[:2]) * ramp(np.arange(len(F)), 3, 10)[:, None] * 0.6)[..., None]
    for _ in range(4): fall = lay(fall); fall = even_out(fall, 2, 2)
    fall[2:] = out_of(fall[2:].reshape(-1, 3), So, 0.40).reshape(fall[2:].shape); rows = [top] + list(fall); rows += [rows[-1] - o * 0.12 + NECK * 0.05] + [r - o * 0.13 for r in rows[-2:3:-1]]; P, T, _ = ring_sheet(rows, False); out.append((P, T))      # (and its underside)
    for z in np.arange(zv - 0.6, WAIST + 6, -8.8): p = front(np.array(0.0), np.array(z), 0.32); btn.append(button(p, np.array([0, 1.0, 0.12]), 0.58))
    pk = lambda u, v: front(np.array(u), np.array(v - (1.5 * (1 - abs(u - 10.6) / 5.1) if v < 126.5 else 0)), 0.34 if 5.5 < u < 15.7 and v < 137.7 else -0.05)
    P, T = grid(pk, [5.4, 5.6, 7, 8.5, 10.6, 12.5, 14, 15.6, 15.8], [137.8, 137.6, 135.6, 135.5, 132, 129, 126.4]); ok = ~np.isnan(P[:, 1]); T = T[ok[T].all(1)]; P[~ok] = 0; out.append((P, T))
    for q in 'lr':
        a, b = B['lowerarm_' + q], B['hand_' + q]; d = (b - a) / np.linalg.norm(b - a); R = np.linalg.norm(b - a); X = np.cross(d, [0, 0, 1.0]); X /= np.linalg.norm(X); Y = np.cross(d, X); tt = arm_t(man.P, B); rows = []
        for t, ex in ((0.70, 0.35), (0.705, 0.85), (0.76, 0.95), (0.86, 0.95), (0.925, 0.98), (0.932, 0.9), (0.925, 0.55), (0.86, 0.45)):
            m = man.P[(np.abs(tt - t) < 0.03) & ((man.P[:, 0] > 0) == (q == 'l'))]; m = m - a; u, v = m @ X, m @ Y; cu, cv = (u.max() + u.min()) / 2, (v.max() + v.min()) / 2; ru, rv = max((u.max() - u.min()) / 2, 2.9) + ex, max((v.max() - v.min()) / 2, 2.6) + ex; w = np.linspace(0, 2 * np.pi, 40, endpoint=False); rows.append(a + d * R * t + np.outer(cu + ru * np.cos(w), X) + np.outer(cv + rv * np.sin(w), Y))
        P, T, _ = ring_sheet(rows); T = outward(P, T, np.array([a + d * R * t for t in (0.7, 0.8, 0.93)])); out.append((P, T)); n = -X if (-X)[0] * (1 if q == 'l' else -1) > 0 else X; i = np.argmax(rows[3] @ n); btn.append(button(rows[3][i] + n * 0.02, n, 0.5))
    return out, btn

def shoe(man, B, q):
    g = 1 if q == 'l' else -1; f = man.P[(man.P[:, 0] * g > 4) & (man.P[:, 2] < 8)]; A, C = B['foot_' + q], B['ball_' + q]; d = (C - A) * [1, 1, 0]; d /= np.linalg.norm(d); s = np.array([d[1], -d[0], 0]) * g; al = (f - A) @ d; k = (al.max() - al.min()) / 27.3; o = A * [1, 1, 0] + d * (al.min() + 7.0 * k)
    tab = np.array([(-8.0, -3.0, 3.8, 7.0), (-5, -3.1, 4.2, 7.8), (-2, -3.5, 4.8, 8.3), (1, -3.8, 5.1, 9.2), (4, -3.9, 5.5, 9.2), (7, -4.1, 5.9, 8.1), (10, -4.6, 6.2, 6.8), (13, -4.9, 6.2, 5.7), (16, -4.9, 5.9, 5.0), (19, -4.5, 5.2, 4.7), (22.4, -3.9, 4.2, 4.4)])
    u = np.linspace(-1, 1, 46); al = 7.05 + 15.35 * np.sign(u) * (1 - (1 - np.abs(u)) ** 1.7); lo, hi, top = (np.interp(al, tab[:, 0], tab[:, j]) for j in (1, 2, 3)); mid = np.interp(al, [-8.3, 0, 10, 22.4], [0.55, 0.65, 0.75, 0.2]); round_ = np.where(al > 15.4, np.sqrt(np.clip(1 - (np.maximum(al - 15.4, 0) / 7.02) ** 2.3, 0, 1)), np.where(al < -4.3, np.sqrt(np.clip(1 - (np.maximum(-4.3 - al, 0) / 4.02) ** 2.2, 0, 1)), 1)); lo, hi = mid + (lo - mid) * round_, mid + (hi - mid) * round_; heel = 0
    base = 1.05 + 0.75 * (1 - ramp(al, -3, 6)) + 0.35 * ramp(al, 16, 22); top = base + (top - base) * np.where(al > 15.4, np.clip(1 - (np.maximum(al - 15.4, 0) / 7.02) ** 3.2, 0, 1) ** 0.5, np.where(al < -5, 0.93 + 0.07 * round_, 1)); at = lambda a, u, z: o + d * a * k + s * u * k + np.array([0, 0, z])
    w = np.linspace(0, np.pi, 25); pw = 2.7 - 1.0 * ramp(al, -4, 1) * (1 - ramp(al, 9, 15)); up = [np.array([at(a, (l + h) / 2 + (h - l) / 2 * np.sign(np.cos(x)) * abs(np.cos(x)) ** (2 / p), b + (t - b) * np.sin(x) ** (2 / p)) for x in w]) for a, l, h, t, b, p in zip(al, lo, hi, top, base, pw)]; P, T, _ = ring_sheet(up, False); T = outward(P, T, np.array([at(a, 0.6, 2.5) for a in al])); up_ = (P, T)
    ex = 0.38; ring = np.array([(a, h + ex) for a, h in zip(al, hi)] + [(a, l - ex) for a, l in zip(al[::-1], lo[::-1])]); ring[:, 0] = 7.05 + (ring[:, 0] - 7.05) * 1.024; J = np.r_[np.arange(46), np.arange(45, -1, -1)]; under = np.where(al < -0.9, 0, 0.35 * ramp(al, 15, 22) + 0.75 * ramp(al, -1, -0.6) * (1 - ramp(al, 0, 7)))[J]
    rows = [np.array([at(a, u * f, z) for (a, u), z in zip(ring, zz)]) for zz, f in ((base[J] + 0.05, 0.86), (base[J] + 0.05, 1.0), (base[J] - 0.25, 1.012), (under + 0.05, 1.0), (under, 0.97), (under, 0.05))]; P, T, _ = ring_sheet(rows); T = outward(P, T, np.array([at(a, 0.6, 0.6) for a in al])); sole = (P, T); lace = []
    for a in (3.2, 4.9, 6.6, 8.3):
        j = np.interp(a, al, np.arange(46)); r = up[int(round(j))]; m = np.array([r[i] for i in range(9, 16)]); u = np.array([0, 0, 1.0]); L = [np.array([p + d * 0.27 * c + u * (0.12 + 0.2 * e) for p in m]) for c, e in ((-1, 0), (-0.6, 1), (0.6, 1), (1, 0))]; P, T, _ = ring_sheet(L, False); lace.append((P, outward(P, T, m - [0, 0, 1.0])))
    return up_, sole, lace

def trousers(man, shoes, B):
    P = man.P; far = np.abs(P[:, 0]) > 26; crotch = P[(np.abs(P[:, 0]) < 0.6) & (P[:, 2] > 40)][:, 2].min(); hem = 14.0; s = man.cut(np.where(far, -9.0, np.minimum(WAIST + 1.1 - P[:, 2], P[:, 2] - hem))).largest(); P0, T, W = s.P, s.T, s.W; add = []
    for l in rims(T):      # the legs go on down over the shoes
        if P0[l][:, 2].max() > 20: continue
        # the hem: a tube wide enough for the shoe, resting on its instep before, a finger over the ground behind
        g = np.sign(P0[l][:, 0].mean()); q = 'l' if g > 0 else 'r'; A = B['foot_' + q]; d = (B['ball_' + q] - A) * [1, 1, 0]; d /= np.linalg.norm(d); s_ = np.array([d[1], -d[0], 0]); c = A * [1, 1, 0] + d * 0.4; r0 = P0[l]; th = np.arctan2((r0 - r0.mean(0)) @ s_, (r0 - r0.mean(0)) @ d); goal = c + np.outer(8.6 * np.cos(th) + 0.3, d) + np.outer(6.4 * np.sin(th), s_); prev = l; K = 9
        for k in range(1, K + 1): u = k / K; r = r0 * (1 - u) + goal * u; r[:, 2] = hem - (hem - (2.4 + 5.6 * ramp(np.cos(th), -0.7, 1.0))) * u; n_ = len(P0) + sum(len(x[0]) for x in add); new = np.arange(n_, n_ + len(l)); nx, nw = np.roll(prev, -1), np.roll(new, -1); add.append((r, np.vstack([np.stack([nx, prev, new], 1), np.stack([nx, new, nw], 1)]), W[l])); prev = new
    P0 = np.vstack([P0] + [a[0] for a in add]); T = np.vstack([T] + [a[1] for a in add]); W = np.vstack([W] + [a[2] for a in add]); foot = bone_w(W, 'foot', 'ball')
    for q in 'lr': on = (P0[:, 0] > 0) == (q == 'l'); lo = np.where(on & (P0[:, 2] < 16), foot, 0); W[:, BONES.index('calf_twist_01_' + q)] += lo; W[:, [k for k, b in enumerate(BONES) if b in (f'foot_{q}', f'ball_{q}')]] *= (1 - (on & (P0[:, 2] < 16)))[:, None]
    E = edges(T); L = rims(T); waist = L[int(np.argmax([P0[l][:, 2].mean() for l in L]))]; pins = np.zeros(len(P0), bool); pins[waist] = True; ends = np.zeros(len(P0), bool); [ends.__setitem__(l, True) for l in L if l is not waist]; X = smooth(P0, E, 30, pins | ends | (P0[:, 2] < hem - 0.01)); z = P0[:, 2]
    # between the legs it stays where the body ends, and no lower: a tailor's rise
    N = normals(X, T); ease = np.interp(z, [hem, 22, 36, 50, 66, crotch - 6, crotch + 2, 92, 97, 101], [1.6, 1.7, 1.6, 1.9, 1.6, 1.1, 0.7, 0.8, 0.6, 0.35]); inner = np.exp(-(P0[:, 0] / 3.0) ** 2) * ramp(z, crotch - 9, crotch - 1) * (1 - ramp(z, crotch + 6, crotch + 12)); ease *= 1 - 0.8 * inner; X = X + N * (ease * (z >= hem - 0.01) + 0.2 * (z >= hem - 0.01))[:, None]
    # below the knee it falls straight to the hem
    for g in (1, -1):
        on = (z < 46) & (P0[:, 0] * g > 0); hm = np.concatenate([P0[l] for l in L if l is not waist and P0[l][:, 0].mean() * g > 0]); kn = X[(np.abs(z - 46) < 1.2) & (P0[:, 0] * g > 0)]; c1, c0 = hm.mean(0), kn.mean(0); u = np.clip((46 - z[on]) / (46 - 5), 0, 1)[:, None]; ax = c0 * (1 - u) + c1 * u; r = (X[on] - ax) * [1, 1, 0]; ang = np.arctan2(r[:, 1], r[:, 0]); prof = lambda R, c: (lambda a, l: (lambda s: (a[s], l[s]))(np.argsort(a)))(np.arctan2(R[:, 1] - c[1], R[:, 0] - c[0]), np.hypot(R[:, 0] - c[0], R[:, 1] - c[1])); wide = [np.interp(ang, *prof(R, c), period=2 * np.pi) for R, c in ((kn, c0), (hm, c1))]; want = wide[0] * (1 - u[:, 0]) + wide[1] * u[:, 0]; X[on, :2] = (ax + r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-6) * want[:, None])[:, :2]
    X = smooth(X, E, 5, pins | ends); leg = (z < crotch + 1) & (np.abs(P0[:, 0]) > 0.05); g = np.sign(P0[:, 0]); floor_ = crotch - 1.2 - 0.02 * X[:, 0] ** 2; mid = (np.abs(P0[:, 0]) < 5) & (z > crotch - 1.5)
    def clamp(Q): Q[leg, 0] = np.where(Q[leg, 0] * g[leg] < 0.12, 0.12 * g[leg], Q[leg, 0]); Q[mid, 2] = np.maximum(Q[mid, 2], floor_[mid]); return Q
    a = np.zeros_like(X); a[:, 2] = 1.0; more = np.interp(z, [0, 8, 20, 40, 60, 80, 97], [0.0, 0.03, 0.03, 0.014, 0.012, 0.004, 0.0]); X0 = X.copy(); fix = pins | ends; X += rng.normal(0, 0.03, X.shape) * ~fix[:, None]; S = [(man.P, normals(man.P, man.T))] + [(p, normals(p, t)) for p, t in shoes]; solid = (np.vstack([x[0] for x in S]), np.vstack([x[1] for x in S])); X = drape(X, T, lengths(X0, a, more), solid, fix, 160, gap=0.4, g=0.0022, clamp=clamp, inner=9); w = ramp(z, 24, 44)[:, None]; X = X0 * (1 - w) + X * w
    # nothing shows in front: flat from the belt to between the legs
    film = (X[:, 1] > 0.5) & (np.abs(X[:, 0]) < 9.5) & (X[:, 2] < WAIST - 1.5) & (X[:, 2] > crotch - 0.6); X[:, 1] = smooth(X, E, 260, ~film)[:, 1]; near = (X[:, 1] > -3) & (np.abs(X[:, 0]) < 12) & (X[:, 2] < WAIST - 1) & (X[:, 2] > crotch - 6); X[:, 1] = smooth(X, E, 8, ~near | pins)[:, 1]; X[leg, 0] = np.where(X[leg, 0] * g[leg] < 0.12, 0.12 * g[leg], X[leg, 0])
    X = np.where((X[:, 2] < 30)[:, None], out_of(X, (cKDTree(solid[0]), *solid), 0.3), X)
    # a soft break over the shoe
    X[:, 1] += np.where(z < 24, 0.8 * np.exp(-((z - 13.5) / 1.8) ** 2) - 0.45 * np.exp(-((z - 10.5) / 1.4) ** 2), 0) * np.where(X[:, 1] > 3, 1, 0)
    # pressed: a crease down the front and the back of each leg
    for g in (1, -1):
        q = 'l' if g > 0 else 'r'; on = (X[:, 0] * g > 0) & (X[:, 2] < crotch + 8); k = [np.interp(X[on, 2], [0, B['calf_' + q][2], B['thigh_' + q][2]], [B[b][m] for b in ('foot_' + q, 'calf_' + q, 'thigh_' + q)]) for m in (0, 1)]; w = np.exp(-((X[on, 0] - k[0]) / 0.75) ** 2) * (1 - ramp(X[on, 2], crotch - 4, crotch + 8)); X[on, 1] += 0.75 * w * np.sign(X[on, 1] - k[1])
    # the hem turned up inside: it has a thickness
    for l in [l for l in rims(T) if X[l][:, 2].max() < 20]: c = X[l].mean(0); n0 = len(X); m = len(l); r1 = X[l] + (c - X[l]) * [0.045, 0.045, 0] - [0, 0, 0.05]; r2 = r1 + [0, 0, 3.5]; i0, i1, i2 = l, np.arange(n0, n0 + m), np.arange(n0 + m, n0 + 2 * m); T = np.vstack([T] + [np.vstack([np.stack([np.roll(a, -1), a, b], 1), np.stack([np.roll(a, -1), b, np.roll(b, -1)], 1)]) for a, b in ((i0, i1), (i1, i2))]); X = np.vstack([X, r1, r2]); W = np.vstack([W, W[l], W[l]])
    return Skin(X, T, np.zeros((len(T), 3, 2)), W)

def trouser_parts(tr, B):
    """the fly, the slanted pockets, the turned hem"""
    N = normals(tr.P, tr.T); solid = (cKDTree(tr.P), tr.P, N); out = []; top = WAIST - 2.4; low = B['thigh_l'][2] - 11
    def strip(line, wide, h=0.12):
        E = even(np.array(line, float), 40); k = solid[0].query(E)[1]; E = out_of(smooth(E, np.array([(k, k + 1) for k in range(39)]), 30, np.isin(np.arange(40), (0, 39))), solid, 0.02); n = N[solid[0].query(E)[1]]; d = np.gradient(E, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); s = np.cross(d, n); rows = [out_of(E + s * w, solid, v) for w, v in ((-wide / 2 - 0.05, 0.0), (-wide / 2, h), (0, h), (wide / 2, h), (wide / 2 + 0.05, 0.0))]; P, T, _ = ring_sheet(rows, False); return P, T
    on = lambda x, z: tr.P[np.argmin((tr.P[:, 0] - x) ** 2 + (tr.P[:, 2] - z) ** 2 + np.where(N[:, 1] > 0.1, 0, 1e6))]; out.append(strip([on(0.6, z) * [0, 1, 1] + [0.6 + 1.2 * ramp(top - 9 - z, 0, top - 9 - low) * -0.4, 0, 0] for z in np.linspace(top, low, 14)], 2.6, 0.13))
    for g in (1, -1): out.append(strip([on(g * (12.2 + 3.4 * u), top - 0.4 - 15.5 * u) for u in np.linspace(0, 1, 10)], 0.7, 0.16))
    return out

def belt(tr):
    from scipy.spatial import ConvexHull
    q = tr.P[np.abs(tr.P[:, 2] - (WAIST - 0.9)) < 2.0]; h = q[ConvexHull(q[:, :2]).vertices]; r = resample(np.c_[h[:, :2], np.full(len(h), WAIST - 0.9)], 72); c = r.mean(0); r = smooth(r, np.array([(k, (k + 1) % 72) for k in range(72)]), 3); o = (r - c) * [1, 1, 0]; o /= np.linalg.norm(o, axis=1, keepdims=True)
    band = lambda sel, zs, off, cl: ring_sheet([r[sel] + o[sel] * f + [0, 0, z] for z, f in zip(zs, off)], cl)[:2]; P, T = band(slice(None), (-1.75, -1.7, -1.5, 1.5, 1.7, 1.75), (0.1, 0.42, 0.52, 0.52, 0.42, 0.1), True); T = outward(P, T, c[None]); loops = []
    i0 = int(np.argmax(r[:, 1])); f = r[i0] + [0, 0.55, 0]; f[0] = 0; X, Y, Z = np.eye(3); steel = [box(f + [x, 0.12, z], h, X, Y, Z) for x, z, h in ((-2.3, 0, (0.28, 0.22, 2.25)), (2.3, 0, (0.28, 0.22, 2.25)), (0, 2.0, (2.5, 0.22, 0.26)), (0, -2.0, (2.5, 0.22, 0.26)), (0.9, 0, (1.6, 0.28, 0.2)))]
    for deg in (55, 125, 180, 235, 305): j = int(np.argmin(np.abs((np.degrees(np.arctan2(o[:, 0], o[:, 1])) - deg + 180) % 360 - 180))); sel = [(j - 1) % 72, j, (j + 1) % 72]; m = r[j] + o[j] * 0.62; t = np.cross(Z, o[j]); loops.append(box(m, (0.55, 0.1, 2.5), t, o[j], Z))
    return (P, T), steel, loops

def turned(P, T, cloth):
    """a sewn-on sheet's faces turned as the cloth's under it (told by its outer half: the first of its points)"""
    N, Nc = normals(P, T), normals(cloth.P, cloth.T); h = slice(0, max(3, len(P) // 2)); return T if (N[h] * Nc[cKDTree(cloth.P).query(P[h])[1]]).sum() > 0 else T[:, ::-1]
def body(man, head, B):
    shoes = {q: shoe(man, B, q) for q in 'lr'}; tr = trousers(man, [x for q in 'lr' for x in shoes[q][:2]], B); sh = shirt(man, B); parts, btn = shirt_parts(man, sh, B); bl, steel, loops = belt(tr); O = {}
    def put(slot, P, T, W, col): O.setdefault(slot, []).append((P, T, W, col))
    put('shirt', sh.P, sh.T, sh.W, None); [put('shirt', P, turned(P, T, sh), give(P, sh), None) for P, T in parts]; [put('button', P, T, np.repeat(give(P.mean(0)[None], sh), len(P), 0), None) for P, T in btn]; put('trousers', tr.P, tr.T, tr.W, None); [put('trousers', P, T, give(P, tr), None) for P, T in loops]; [put('trousers', P, turned(P, T, tr), give(P, tr), None) for P, T in trouser_parts(tr, B)]
    put('leather', *bl, give(bl[0], tr), None); [put('metal', P, T, np.repeat(give(P.mean(0)[None], tr), len(P), 0), None) for P, T in steel]
    for q in 'lr':
        A, C = B['foot_' + q], B['ball_' + q]; d = (C - A) * [1, 1, 0]; d /= np.linalg.norm(d); up, so, la = shoes[q]
        for slot, (P, T) in (('leather', up), ('sole', so), *(('sole', x) for x in la)): W = np.zeros((len(P), len(BONES))); b = ramp((P - C) @ d, -2.5, 2.5); W[:, BONES.index('ball_' + q)] = b; W[:, BONES.index('foot_' + q)] = 1 - b; put(slot, P, T, W, None)
    neck = man.P @ NECK; c = (neckline(man, B) - [0, 0, 3.0]) @ NECK; z = man.P[:, 2]; front = (man.P[:, 1] > 0) & (np.abs(man.P[:, 0]) < 5) & (z > B['clavicle_l'][2] - 9) ; f = np.maximum(np.maximum(neck - c, np.where(front, z - (B['clavicle_l'][2] - 8.5), -9)), np.where(np.abs(man.P[:, 0]) > 26, 20 * (arm_t(man.P, B) - 0.80), -9)); sk = man.cut(f)
    # (the skin under the shirt let down as the shirt's shoulders are)
    M = np.einsum('nb,bij->nij', sk.W, hanging(B, 9.0)); H = np.einsum('nij,nj->ni', M[:, :3, :3], sk.P) + M[:, :3, 3]; low_ = slope(H, sk, B) - H; up = (np.abs(sk.P[:, 0]) < 26)[:, None]; sk.P = sk.P + np.einsum('nij,nj->ni', np.linalg.inv(M[:, :3, :3]), low_ * 1.0 - [0, 0, 0.35] * (np.abs(low_).sum(1, keepdims=True) > 0.02)) * up; return O, sk

def box_uv(P, T, cm=10.0):
    """the weave's place: each triangle seen along its flattest side"""
    n = np.abs(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])); k = n.argmax(1); ax = np.array([(1, 2), (0, 2), (0, 1)])[k]; return np.stack([np.take_along_axis(P[T[:, c]], ax, 1) for c in range(3)], 1) / cm
SLOTS = ['skin', 'hands', 'eye', 'lash', 'hair', 'shirt', 'button', 'trousers', 'leather', 'sole', 'metal']
if __name__ == '__main__':
    import time; t0 = time.time(); os.makedirs(os.path.join(D, 'tex'), exist_ok=True); man, head, B = whole(); lm = np.array(json.load(open(os.path.join(D, 'landmarks.json')))); O, sk = body(man, head, B)
    if '--quick' not in sys.argv: import paint; paint.face(lm); paint.hands(); paint.eye(); paint.strands(); paint.weave(); np.savez(os.path.join(D, 'hair.npz'), **dict(zip('PTUNW', paint.hair(man, lm, B))))
    h = np.load(os.path.join(D, 'hair.npz')); Z = {}; side = sk.U[:, :, 0].mean(1) > 1; put = lambda n, P, T, U, W, N: Z.update({n + '_P': P.astype('f4'), n + '_T': T.astype('i4'), n + '_U': U.astype('f4'), n + '_W': W.astype('f4'), n + '_N': N.astype('f4')})
    n = normals(sk.P, sk.T)
    for k, on, d in (('skin', ~side, 0), ('hands', side, 1)): P, T, W, Nn, _ = keep(sk.P, sk.T[on], sk.W, n); put(k, P, T, sk.U[on] - [d, 0], W, Nn)
    H, HT, HU, HM, HW = head
    for k, ms in (('eye', (3, 4)), ('lash', (6,))): on = np.isin(HM, ms); P, T, W, _ = keep(H, HT[on], HW); f = normals(P, T); f = -f if k == 'eye' and (f * (P - P[P[:, 0] > 0].mean(0) * np.sign(P[:, :1]) ** [[1, 0, 0]])).sum() < 0 else f; put(k, P, T, HU[on], W, f)
    put('hair', h['P'], h['T'], h['U'], h['W'], h['N'])
    for k, v in O.items():
        P, T, U, W, NN, n0 = [], [], [], [], [], 0
        for p, t, w, _ in v: P.append(p); T.append(t + n0); U.append(box_uv(p, t)); W.append(w); NN.append(normals(p, t)); n0 += len(p)
        put(k, *map(np.vstack, (P, T)), np.concatenate(U), np.vstack(W), np.vstack(NN))
    E_ = {}
    for k in SLOTS: T, U = Z[k + '_T'], np.round(Z[k + '_U'], 5); key = np.concatenate([T.reshape(-1, 1).astype(float), U.reshape(-1, 2)], 1); u, i = np.unique(key, axis=0, return_inverse=True); v = u[:, 0].astype(int); E_.update({k + '_V': Z[k + '_P'][v], k + '_N': Z[k + '_N'][v], k + '_U': u[:, 1:].astype('f4'), k + '_T': i.reshape(-1, 3).astype('i4'), k + '_W': Z[k + '_W'][v]})
    for k in SLOTS: V, N, T = E_[k + '_V'], E_[k + '_N'], E_[k + '_T']; out_ = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T].sum(1)).sum(1) > 0; T[out_] = T[out_][:, [0, 2, 1]]      # (the engine's space is left-handed: a face is seen from where its points go round clockwise)
    (lambda f: [E_[k + x].astype('i4' if x == '_T' else 'f4').tofile(f) for k in SLOTS for x in ('_V', '_N', '_U', '_T')])(open(os.path.join(D, 'engine.bin'), 'wb'))
    json.dump({'slots': [{'name': k, 'points': len(E_[k + '_V']), 'triangles': len(E_[k + '_T'])} for k in SLOTS], 'bones': BONES, 'weights': {k: [[[int(b), round(float(w[b]), 4)] for b in np.argsort(-w)[:6] if w[b] > 0.004] for w in E_[k + '_W']] for k in SLOTS}}, open(os.path.join(D, 'engine.json'), 'w')); np.savez(os.path.join(D, 'parts.npz'), **Z); json.dump({'bones': BONES}, open(os.path.join(D, 'parts.json'), 'w')); print({k: len(Z[k + '_T']) for k in SLOTS}, 'triangles', sum(len(Z[k + '_T']) for k in SLOTS), round(time.time() - t0, 1), 's')
