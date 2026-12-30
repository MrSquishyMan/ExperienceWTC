"""v2.20.16 (the user: the figure "cannot phase through itself"): every movement gone through, picture by picture: how deep an arm or a hand is in the body or a leg, a leg in the other one, the chin in the chest.
    python tools/figure/touch.py [clip ...]      reads parts.npz, clips.json, MH_Body_bones.json; ends with 1 when something is deeper than DEEP
"""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
D = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'unreal', 'import', 'figure'); DEEP = 1.6
C = json.load(open(os.path.join(D, 'clips.json'))); H = {b['name']: b for b in json.load(open(os.path.join(D, 'MH_Body_bones.json')))}; by = {b['index']: b['name'] for b in H.values()}; N = C['bones']; ix = {n: k for k, n in enumerate(N)}; par = [-1 if n == 'root' else ix[by[H[n]['parent_index']]] for n in N]
def mats(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float); x, y, z, w = np.moveaxis(q, -1, 0); M = np.zeros(q.shape[:-1] + (4, 4)); M[..., 3, 3] = 1; M[..., :3, 3] = p
    M[..., :3, :3] = np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2); return M
rest = np.linalg.inv(mats([H[n]['world_transform'][:3] for n in N], [H[n]['world_transform'][3:7] for n in N]))
def posed(clip, k):
    L = C['clips'][clip]; m = mats(L['pos'][k], L['rot'][k]); G = []
    for i in range(len(N)): G.append(m[i] if par[i] < 0 else G[par[i]] @ m[i])
    return np.array(G) @ rest
class Body:
    def __init__(s, at=None):
        Z = np.load(at or os.path.join(D, 'parts.npz')); names = json.load(open(os.path.join(D, 'parts.json')))['bones']; o = [ix[b] for b in names]; w = {k: Z[k + '_W'] for k in ('skin', 'hands', 'shirt', 'trousers', 'leather', 'sole')}
        some = lambda k, *b: w[k][:, [i for i, n in enumerate(names) if n.startswith(b)]].sum(1); L = lambda k: w[k][:, [i for i, n in enumerate(names) if n.endswith('_l')]].sum(1); arm = lambda k: some(k, 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')
        s.P, s.N, s.W, s.o = Z, None, w, o; s.of = {}; hand = np.abs(Z['hands_P'][:, 0]) > 26
        for g, q in (('left', 1), ('right', 0)): s.of[g + ' arm'] = [('hands', hand & ((L('hands') > 0.5) == q)), ('shirt', (arm('shirt') > 0.75) & ((L('shirt') > 0.5) == q))]
        s.of['trunk'] = [('shirt', some('shirt', 'upperarm', 'lowerarm', 'hand', 'clavicle') < 0.15), ('trousers', some('trousers', 'pelvis', 'spine') > 0.5)]
        for g, q in (('left', 1), ('right', 0)): s.of[g + ' leg'] = [('trousers', (some('trousers', 'pelvis', 'spine') < 0.35) & ((L('trousers') > 0.5) == q))]; s.of[g + ' shin'] = [('trousers', (some('trousers', 'calf', 'foot') > 0.6) & ((L('trousers') > 0.5) == q)), ('leather', (some('leather', 'foot', 'ball') > 0.9) & ((L('leather') > 0.5) == q))]
        s.of['chin'] = [('skin', (Z['skin_P'][:, 2] < 158) & (Z['skin_P'][:, 1] > 6) & (some('skin', 'head') > 0.8))]
    def at(s, A):
        out = {}
        for k in s.W: M = np.einsum('nb,bij->nij', s.W[k], A[s.o]); n = np.einsum('nij,nj->ni', M[:, :3, :3], s.P[k + '_N']); out[k] = np.einsum('nij,nj->ni', M[:, :3, :3], s.P[k + '_P']) + M[:, :3, 3], n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        return {g: (np.vstack([out[k][0][on] for k, on in v]), np.vstack([out[k][1][on] for k, on in v]), np.vstack([out[k][0][s.P[k + '_T'][on[s.P[k + '_T']].any(1)]] for k, on in v])) for g, v in s.of.items()}
PAIRS = [('left arm', 'trunk'), ('right arm', 'trunk'), ('left arm', 'left leg'), ('right arm', 'right leg'), ('left arm', 'right leg'), ('right arm', 'left leg'), ('left shin', 'right shin'), ('left arm', 'right arm'), ('chin', 'trunk')]
def inside(P, V):
    """how often the surface goes round each point (1 inside a closed one, about that inside a sleeve): V its triangles' corners"""
    out = np.zeros(len(P))
    for c in range(0, len(P), 64):
        a = V[None] - P[c:c + 64, None, None]; l = np.linalg.norm(a, axis=3); d = np.einsum('ntk,ntk->nt', a[:, :, 0], np.cross(a[:, :, 1], a[:, :, 2])); s = l.prod(2) + (a[:, :, 0] * a[:, :, 1]).sum(2) * l[:, :, 2] + (a[:, :, 1] * a[:, :, 2]).sum(2) * l[:, :, 0] + (a[:, :, 2] * a[:, :, 0]).sum(2) * l[:, :, 1]; out[c:c + 64] = np.arctan2(d, s).sum(1) / (2 * np.pi)
    return np.abs(out)
def deep(G):
    """for each pair how deep (cm) the first's points lie inside the second"""
    out = {}
    for a, b in PAIRS:
        P, Q, V = G[a][0], G[b][0], G[b][2]; P = P[::3]; d, _ = cKDTree(Q).query(P); near = np.all((P > Q.min(0)) & (P < Q.max(0)), 1); P, d = P[near], d[near]; o = np.argsort(-d)[:400]; P, d = P[o], d[o]; e = np.sort(d[inside(P, V) > 0.5]) if len(P) else []; out[a, b] = float(e[-3]) if len(e) > 3 else 0.0
    return out
if __name__ == '__main__':
    B = Body(); bad = 0
    for clip in sys.argv[1:] or C['clips']:
        n = len(C['clips'][clip]['pos']); worst = {}
        for k in sorted({int(x) for x in np.linspace(0, n - 1, 5 if clip in ('Idle', 'Crouch', 'Fall', 'Crawl') else 9)}):
            for p, d in deep(B.at(posed(clip, k))).items():
                if d > worst.get(p, (0.3, 0))[0]: worst[p] = (d, k)
        hit = {f'{a} in {b}': f'{d:.1f} ({k})' for (a, b), (d, k) in worst.items() if d > DEEP}; bad += len(hit); print(f'{clip:8s}', 'ok' if not hit else hit)
    sys.exit(bad > 0)
