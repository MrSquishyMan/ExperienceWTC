import numpy as np, cv2
FIT = [12.398359046491311, 2195.812824356974, 12.41242437777547, 1624.0520199799832]
G = cv2.imread('/tmp/sa5.png', 0)
INK = (G < 140)
def px(x, z): a, b, c, d = FIT; return a * x + b, c * z + d
def mod(u, v): a, b, c, d = FIT; return (u - b) / a, (v - d) / c
def measure_h(x0, x1, z0, win=1.5, minfrac=0.5):
    """a horizontal line near z0 spanning x0..x1: the z of the darkest row band (weighted centre of rows with coverage > minfrac)"""
    u0, _ = px(min(x0, x1), z0); u1, _ = px(max(x0, x1), z0); _, v0 = px(x0, z0 - win); _, v1 = px(x0, z0 + win)
    u0, u1, v0, v1 = int(u0), int(u1), int(v0), int(v1)
    cov = INK[v0:v1, u0:u1].mean(axis=1)
    rows = np.where(cov > minfrac)[0]
    if not len(rows): return None, float(cov.max())
    # the longest run of consecutive rows
    runs = np.split(rows, np.where(np.diff(rows) > 1)[0] + 1); r = max(runs, key=lambda q: cov[q].sum())
    v = v0 + (r * cov[r]).sum() / cov[r].sum() + 0.5
    return mod(0, v)[1], float(cov[r].max())
def measure_v(z0, z1, x0, win=1.5, minfrac=0.5):
    _, v0 = px(x0, min(z0, z1)); _, v1 = px(x0, max(z0, z1)); u0, _ = px(x0 - win, z0); u1, _ = px(x0 + win, z0)
    u0, u1, v0, v1 = int(u0), int(u1), int(v0), int(v1)
    cov = INK[v0:v1, u0:u1].mean(axis=0)
    cols = np.where(cov > minfrac)[0]
    if not len(cols): return None, float(cov.max())
    runs = np.split(cols, np.where(np.diff(cols) > 1)[0] + 1); r = max(runs, key=lambda q: cov[q].sum())
    u = u0 + (r * cov[r]).sum() / cov[r].sum() + 0.5
    return mod(u, 0)[0], float(cov[r].max())
def fi(v):  # feet -> ft-in string
    s = '-' if v < 0 else ''; v = abs(v); f = int(v); i = (v - f) * 12
    return f"{s}{f}'-{i:.1f}\""
def S(d): return 103.583 - d   # string -> coordinate

# ---- quadratic refinement on every matched column box
import json, sys
sys.path.insert(0, '/home/claude/experiencewtc/tools/plans')
from register_auto import boxes, columns
from scipy.spatial import cKDTree
_B = boxes(G); _T = cKDTree(_B)
_C = np.array(columns('all'))
_lin = np.c_[FIT[0] * _C[:, 0] + FIT[1], FIT[2] * _C[:, 1] + FIT[3]]
_d, _k = _T.query(_lin); _m = _d < 6
_X = _C[_m]; _U = _B[_k[_m]]
def _feat(x, z): x = np.asarray(x, float); z = np.asarray(z, float); return np.stack([np.ones_like(x), x, z, x * x, x * z, z * z], -1)
_cu = np.linalg.lstsq(_feat(_X[:, 0], _X[:, 1]), _U[:, 0], rcond=None)[0]
_cv = np.linalg.lstsq(_feat(_X[:, 0], _X[:, 1]), _U[:, 1], rcond=None)[0]
_res = np.hypot(_feat(_X[:, 0], _X[:, 1]) @ _cu - _U[:, 0], _feat(_X[:, 0], _X[:, 1]) @ _cv - _U[:, 1])
QFIT = dict(n=int(_m.sum()), rms=float(np.sqrt((_res ** 2).mean())), max=float(_res.max()))
def px(x, z):
    f = _feat(x, z); return float(f @ _cu), float(f @ _cv)
def mod(u, v):
    # invert by Newton from the linear guess
    a, b, c, d = FIT; x, z = (u - b) / a, (v - d) / c
    for _ in range(8):
        pu, pv = px(x, z); e = 1e-3
        J = np.array([[(px(x + e, z)[0] - pu) / e, (px(x, z + e)[0] - pu) / e], [(px(x + e, z)[1] - pv) / e, (px(x, z + e)[1] - pv) / e]])
        dx, dz = np.linalg.solve(J, [u - pu, v - pv]); x += dx; z += dz
    return x, z

# ---- local correction: each matched column box's drawn centre vs its true centre
_D = json.load(open('/home/claude/experiencewtc/data/tower_a/b6b5_rvt.json'))
_ALL = _D['core_columns'] + _D['perimeter_columns']
_OFF = []
for c in _ALL:
    u, v = px(c['x'], c['z']); d, k = _T.query([u, v])
    if d < 8:
        mx, mz = mod(*_B[k]); _OFF.append((c['x'], c['z'], c['x'] - mx, c['z'] - mz, c['id']))
_OFF = np.array([o[:4] for o in _OFF])
def corr(x, z, n=3):
    d = np.hypot(_OFF[:, 0] - x, _OFF[:, 1] - z); i = np.argsort(d)[:n]; w = 1 / (d[i] + 2)
    return x + (w * _OFF[i, 2]).sum() / w.sum(), z + (w * _OFF[i, 3]).sum() / w.sum()
def lines_x(z0, z1, x0, x1, thr=0.85):
    """N-S lines crossing the band z0..z1: corrected x of each"""
    _, v0 = px(x0, z0); _, v1 = px(x0, z1); u0, _ = px(x0, (z0 + z1) / 2); u1, _ = px(x1, (z0 + z1) / 2)
    p = INK[int(v0):int(v1), int(u0):int(u1)].mean(axis=0); out = []; i = 0
    while i < len(p):
        if p[i] > thr:
            j = i
            while j < len(p) and p[j] > thr: j += 1
            mx = mod(u0 + (i + j) / 2, (v0 + v1) / 2)[0]; out.append(round(corr(mx, (z0 + z1) / 2)[0], 3)); i = j
        else: i += 1
    return out
def lines_z(x0, x1, z0, z1, thr=0.85):
    u0, _ = px(x0, z0); u1, _ = px(x1, z0); _, v0 = px((x0 + x1) / 2, z0); _, v1 = px((x0 + x1) / 2, z1)
    p = INK[int(v0):int(v1), int(u0):int(u1)].mean(axis=1); out = []; i = 0
    while i < len(p):
        if p[i] > thr:
            j = i
            while j < len(p) and p[j] > thr: j += 1
            mz = mod((u0 + u1) / 2, v0 + (i + j) / 2)[1]; out.append(round(corr((x0 + x1) / 2, mz)[1], 3)); i = j
        else: i += 1
    return out
def ES(x): return fi(103.583 - x)
