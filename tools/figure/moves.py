"""v2.20.16: the mannequin's movements put on the man: each cut to one stride that begins with the weight on the left foot, kept in place, looped without a jump, its bones turned to the man's own.
    python tools/figure/moves.py       reads unreal/import/figure/moves.json and MH_Body_bones.json, writes clips.json; prints how far a stride goes (WTCFigure.cpp: WALK_STRIDE ...)
"""
import json, os
import numpy as np
D = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'unreal', 'import', 'figure')
def mul(a, b): ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0); return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def inv(a): return a * [-1, -1, -1, 1]
def rot(q, v): u = q[..., :3]; t = 2 * np.cross(u, v); return v + q[..., 3:] * t + np.cross(u, t)
def unit(q): return q / np.linalg.norm(q, axis=-1, keepdims=True)
def mix(a, b, w): b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b); return unit(a * (1 - w) + b * w)
M = json.load(open(os.path.join(D, 'moves.json'))); names = M['bones']; ref = np.array(M['ref']); H = {b['name']: b for b in json.load(open(os.path.join(D, 'MH_Body_bones.json')))}; ix = {n: k for k, n in enumerate(names)}
byi = {b['index']: b['name'] for b in H.values()}; par = [-1 if n == 'root' else ix[byi[H[n]['parent_index']]] for n in names]; mine = np.array([H[n]['world_transform'][:7] for n in names]); loc = np.array([H[n]['local_transform'][:7] for n in names]); TRUNK = {n for n in names if n.startswith(('root', 'pelvis', 'spine', 'neck', 'head'))}; FINGERS = {n for n in names if n.startswith(('thumb', 'index', 'middle', 'ring', 'pinky'))}
hip = mine[ix['pelvis'], 2] / ref[ix['pelvis'], 2]; out = {}
for clip, c in M['clips'].items():
    F = np.array(c['frames']); root, R = F[:, 0, :3].copy(), F[:, 0, 3:]; P = np.stack([rot(inv(R), F[:, k, :3] - root) for k in range(len(names))], 1); Q = np.stack([mul(inv(R), F[:, k, 3:]) for k in range(len(names))], 1); Q = mul(np.broadcast_to(ref[0, 3:], R.shape)[:, None], Q) if not np.allclose(ref[0, 3:], [0, 0, 0, 1], atol=1e-3) else Q; T = c['length']; n = len(F); note = ''
    if clip[-2] == '_':
        # one stride: how long till the left foot does the same again, and when the weight is on it
        X = np.concatenate([P[:, ix[b]] - P[:, ix['pelvis']] for b in ('foot_l', 'foot_r', 'hand_l', 'calf_r')], 1); s = np.arange(n - 1); err = {}
        for c_ in range(1, 7): u = (s + (n - 1) / c_) % (n - 1); k = np.floor(u).astype(int); f = (u - k)[:, None]; err[c_] = float(np.sqrt((((X[k] * (1 - f) + X[k + 1] * f) - X[:-1]) ** 2).mean()))
        turns = max(k for k, v in err.items() if k == 1 or v < 7); lag = (n - 1) / turns
        go = np.linalg.norm(root[-1] - root[0]) * lag / (n - 1); z = P[:, ix['foot_l'], 2]; zr = P[:, ix['foot_r'], 2]; ph = np.exp(2j * np.pi * np.arange(n) / lag); w = np.clip(zr - z, 0, None); start = (np.angle((ph * w).sum()) / (2 * np.pi) % 1) * lag; m = max(8, int(round(lag))); at = start + np.arange(m + 1) * lag / m; at = np.where(at > n - 1, at - lag * np.ceil((at - (n - 1)) / lag), at); T = lag / 30; note = f'stride {go * hip:.0f} cm in {T:.2f} s, {turns} in the clip ' + ' '.join(f'{v:.1f}' for v in err.values())
        k = np.floor(at).astype(int).clip(0, n - 2); f = (at - k)[:, None, None]; P = P[k] * (1 - f) + P[k + 1] * f; Q = mix(Q[k], Q[k + 1], f)
    m = len(P) - 1; w = (np.arange(m + 1) / m)[:, None, None]; dP = P[0] - P[-1]; P = P + dP * w * (1 if clip[-2] == '_' else np.abs(dP).max() < 8); Q = np.stack([mix(Q[j], Q[0], np.full((len(names), 1), max(0.0, (j / m - 0.85) / 0.15) if m > 8 else 0.0)) for j in range(m + 1)]) if clip[-2] != '_' else Q; Q[-1] = Q[0]
    # at ease: the mannequin stands ready to spring, feet wide, arms out, its eyes on the ground
    F_ = np.array([0, 1.0, 0]); face_ = lambda k: rot(mul(Q[:, k], np.broadcast_to(inv(ref[k, 3:]), Q[:, k].shape)), np.broadcast_to(F_, (len(Q), 3))); tilt = lambda k: np.degrees(np.arcsin(np.clip(face_(k)[:, 2], -1, 1))).mean(); about = lambda axis, deg: np.r_[np.array(axis, float) * np.sin(np.radians(deg) / 2), np.cos(np.radians(deg) / 2)]; note += f'  looks {tilt(ix["head"]):.0f}, feet {abs(P[:, ix["foot_l"], 0] - P[:, ix["foot_r"], 0]).mean():.0f} apart'
    def swing(root_, deg, axis=(0, 1.0, 0)):      # (a limb turned whole about its upper joint)
        o = P[:, ix[root_]].copy(); under = [k for k in range(len(names)) if k == ix[root_] or root_ in chain(k)]; q = np.broadcast_to(about(axis, deg), (len(Q), 4))
        for k in under: P[:, k] = o + rot(q, P[:, k] - o); Q[:, k] = mul(q, Q[:, k])
    def chain(k): L_ = []; k = par[k]; L_ += [names[k]] if k >= 0 else []; return L_ + chain(k) if k >= 0 else L_
    h = tilt(ix['head']); [swing(b, ({'Fall': -15, 'Crouch': -6}.get(clip, -3) - h) * w, (1.0, 0, 0)) for b, w in (('neck_01', 0.45), ('head', 0.55))]
    if clip in ('Idle', 'Walk_F', 'Walk_B'):
        m_ = {'Idle': 0.9, 'Walk_F': -0.62, 'Walk_B': -0.35}[clip]      # (tools/figure/touch.py: no shin through the other, no hand in a thigh)
        for s, g in (('l', 1), ('r', -1)): swing('thigh_' + s, 4.2 * g * m_); swing('foot_' + s, -4.2 * g * m_); swing('upperarm_' + s, {'Idle': 1.0, 'Walk_F': 4.0, 'Walk_B': 3.0}[clip] * g)
        low = P[:, [ix['ball_l'], ix['ball_r']], 2].min() - ref[ix['ball_l'], 2]; P[..., 2] -= low if clip == 'Idle' else 0; note += f' -> looks {tilt(ix["head"]):.0f}, feet {abs(P[:, ix["foot_l"], 0] - P[:, ix["foot_r"], 0]).mean():.0f} apart'
    # onto the man: his trunk turned as much as the mannequin's from its rest, his limbs pointing as its do
    G = Q.copy()
    for k, b in enumerate(names):
        if b in TRUNK: G[:, k] = mul(mul(Q[:, k], np.broadcast_to(inv(ref[k, 3:]), Q[:, k].shape)), np.broadcast_to(mine[k, 3:], Q[:, k].shape))
    LQ, LP = np.zeros_like(G), np.zeros_like(P)
    for k, b in enumerate(names):
        if par[k] < 0: LQ[:, k] = [0, 0, 0, 1]; continue
        LQ[:, k] = mul(inv(Q[:, par[k]]), Q[:, k]) if b in FINGERS else mul(inv(G[:, par[k]] if par[k] else np.broadcast_to(np.array([0, 0, 0, 1.0]), G[:, k].shape)), G[:, k]); LP[:, k] = loc[k, :3] if b != 'pelvis' else mine[k, :3] + (P[:, k] - ref[k, :3]) * hip
    out[clip] = {'length': float(T), 'pos': np.round(LP, 4).tolist(), 'rot': np.round(unit(LQ), 6).tolist()}; print(f'{clip:9s} {T:5.2f} s {m + 1:4d} frames  {note}  hips {LP[:, ix["pelvis"], 2].min():.0f}-{LP[:, ix["pelvis"], 2].max():.0f}')

# ---------------------------------------------------------------- on hands and knees (the user: "since we have a real model you can include crawling"): the mannequin has no such movement; worked out here from the man's own bones
CRAWL = 57.0      # cm a cycle goes: each hand and knee is down for six tenths of it
def crawl(way, n):
    """one cycle in n pictures: hand and the other side's knee together; way: (to his left, ahead), (0, 0): at rest"""
    I = np.eye(3); X0 = lambda b: mine[ix[b], :3]; norm = lambda v: v / np.linalg.norm(v); Rx = lambda d: np.array([[1, 0, 0], [0, np.cos(np.radians(d)), -np.sin(np.radians(d))], [0, np.sin(np.radians(d)), np.cos(np.radians(d))]])
    def frame(a, h): a = norm(a); h = norm(h - a * (h @ a)); return np.stack([a, h, np.cross(a, h)], 1)
    turn = lambda a0, h0, a1, h1: frame(a1, h1) @ frame(a0, h0).T
    def onto(a, b): a, b = norm(a), norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return I + K + K @ K / (1 + c)
    def about(ax, deg): ax = norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); r = np.radians(deg); return I + np.sin(r) * K + (1 - np.cos(r)) * K @ K
    def quat(R): w = np.sqrt(max(0, 1 + np.trace(R))) / 2; q = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) / (4 * w) if w > 0.05 else None; return np.r_[q, w] if q is not None else from_big(R)
    def from_big(R): k = int(np.argmax(np.diag(R))); a, b, c = k, (k + 1) % 3, (k + 2) % 3; s = np.sqrt(max(1e-12, 1 + R[a, a] - R[b, b] - R[c, c])) * 2; q = np.zeros(4); q[a] = s / 4; q[b] = (R[b, a] + R[a, b]) / s; q[c] = (R[c, a] + R[a, c]) / s; q[3] = (R[c, b] - R[b, c]) / s; return q
    side, ahead = way; moving = abs(side) + abs(ahead) > 0; A = np.array([side, ahead]) * CRAWL * 0.3; LT = np.linalg.norm(X0('calf_l') - X0('thigh_l')); P_, Q_ = [], []
    def step(u): u %= 1; return (1 - 2 * u / 0.6, 0.0) if u < 0.6 else (-1 + 2 * (lambda w: w * w * (3 - 2 * w))((u - 0.6) / 0.4), np.sin(np.pi * (u - 0.6) / 0.4))      # (where between front and back of its way, how much lifted)
    for f in range(n + 1):
        u = f / n if moving else 0.0; breath = 0.35 * np.sin(2 * np.pi * f / n) if not moving else 0.0; legs = {'l': step(u + 0.5), 'r': step(u)}; hands = {'l': step(u), 'r': step(u + 0.5)}
        if not moving: legs = {'l': (0.35, 0), 'r': (-0.25, 0)}; hands = {'l': (0.1, 0), 'r': (-0.1, 0)}
        off = {q: A * [0.45, 1.0] * legs[q][0] if moving else np.array([0, 9.0]) * legs[q][0] for q in 'lr'}; hz = lambda q: 7.6 + np.sqrt(max(1.0, LT ** 2 - off[q] @ off[q])) - (0.8 if legs[q][1] > 0 else 0); top = max(hz('l'), hz('r'))
        sway = (legs['r'][1] - legs['l'][1]) * 1.2 if moving else 0.0; hip = np.array([sway, -31.0, top + 0.2]); D = {'pelvis': Rx(-88) @ about([0, 1, 0], sway * 1.5)}      # (a delta: how a bone is turned from the man's stance)
        for b, d in (('spine_01', -89), ('spine_02', -91), ('spine_03', -92 + breath), ('spine_04', -91), ('spine_05', -89 + breath), ('neck_01', -62), ('neck_02', -42), ('head', -16)): D[b] = Rx(d)
        W = {'root': (np.zeros(3), I)}
        def put(b, R=None): up = names[par[ix[b]]]; p, Rp = W[up]; W[b] = ((p + Rp @ (X0(b) - X0(up))) if b != 'pelvis' else hip + Rx(-88) @ (X0('pelvis') - (X0('thigh_l') + X0('thigh_r')) / 2), Rp if R is None else R)
        for b in names:
            if b != 'root' and b.startswith(('pelvis', 'spine', 'neck', 'head', 'clavicle')): put(b, D.get(b))
        for q, g in (('l', 1), ('r', -1)):
            # the leg: the thigh down to its knee, the shin along the floor behind, the foot stretched, its toes on the floor
            h = W['pelvis'][0] + W['pelvis'][1] @ (X0('thigh_' + q) - X0('pelvis')); xy = np.array([g * (10.5 + 3 * abs(side)), h[1]]) + off[q]; flat = xy - h[:2]; knee = np.r_[xy, h[2] - np.sqrt(max(1.0, LT ** 2 - flat @ flat))]; hx = np.array([1.0, 0, 0])
            put('thigh_' + q, turn(X0('calf_' + q) - X0('thigh_' + q), hx, knee - h, hx)); LS = np.linalg.norm(X0('foot_' + q) - X0('calf_' + q)); rise = 3.7 + 3.5 * legs[q][1]; shin = np.array([g * 1.5, -np.sqrt(LS ** 2 - rise ** 2 - 2.25), rise]); put('calf_' + q, turn(X0('foot_' + q) - X0('calf_' + q), hx, shin, hx)); put('foot_' + q, Rx(-143)); put('ball_' + q, Rx(-118))
            # the arm: from the shoulder to the hand flat on the floor, its fingers ahead, the elbow back and a little out
            s = W['clavicle_' + q][0] + W['clavicle_' + q][1] @ (X0('upperarm_' + q) - X0('clavicle_' + q)); o = A * hands[q][0] if moving else np.array([0, 6.0]) * hands[q][0]; wrist = np.r_[np.array([g * 19.5, s[1] - 1.5]) + o, 4.6 + 6.5 * hands[q][1]]
            a0, e0, w0 = X0('upperarm_' + q), X0('lowerarm_' + q), X0('hand_' + q); l1, l2 = np.linalg.norm(e0 - a0), np.linalg.norm(w0 - e0); d = wrist - s; L = min(np.linalg.norm(d), (l1 + l2) * 0.996); d = norm(d); wrist = s + d * L; c = (l1 ** 2 + L ** 2 - l2 ** 2) / (2 * L); pole = np.array([g * 0.45, -1.0, 0.1]); pole = norm(pole - d * (pole @ d)); e = s + d * c + pole * np.sqrt(max(0.0, l1 ** 2 - c ** 2))
            hinge0 = np.cross(e0 - a0, w0 - e0); hinge1 = np.cross(e - s, wrist - e); put('upperarm_' + q, turn(e0 - a0, hinge0, e - s, hinge1)); fore = turn(w0 - e0, hinge0, wrist - e, hinge1)
            kn = X0('middle_01_' + q) - w0; ax = X0('index_01_' + q) - X0('pinky_01_' + q); up = 0.10 + 0.5 * hands[q][1]; Rh = turn(kn, ax, np.array([g * 0.10, 1.0, -0.22 - up * 0.3]), np.array([-g * 1.0, 0.1, 0.0]))
            dr = norm(wrist - e); rel = Rh @ fore.T; v = np.array([1.0, 0, 0]) if abs(dr[0]) < 0.8 else np.array([0, 1.0, 0]); v = norm(v - dr * (v @ dr)); m = rel @ v; m = norm(m - dr * (m @ dr)); roll = np.degrees(np.arctan2(np.cross(v, m) @ dr, v @ m)); put('lowerarm_' + q, about(dr, roll * 0.35) @ fore); put('hand_' + q, Rh)
            for b in names:
                if not b.endswith('_' + q) or b in W: continue
                up_ = names[par[ix[b]]]
                if 'lowerarm_twist' in b: share = np.clip((X0(b) - e0) @ (w0 - e0) / l2 ** 2, 0, 1); put(b, about(dr, roll * (0.35 + 0.65 * share)) @ fore)
                elif b in FINGERS and not b.startswith('thumb') and 'metacarpal' not in b: way_ = Rh @ (X0(b.replace('_03', '_02').replace('_01', '_02') if '_02' not in b else b) - X0(b.replace('_02', '_01') if '_02' in b else b.replace('_03', '_01'))); put(b, onto(way_, np.array([way_[0], way_[1], -0.5 if '_01' in b else 0.0])) @ Rh)
                elif b.startswith('thumb'): nx = {'thumb_01_': 'thumb_02_', 'thumb_02_': 'thumb_03_', 'thumb_03_': 'thumb_03_'}[b[:9]] + q; pv = 'thumb_02_' + q if b.startswith('thumb_03') else b; put(b, onto(Rh @ (X0(nx) - X0(pv)), np.array([-g * 0.75, 0.66, -0.16 if '_01' in b else 0.0])) @ Rh)
                else: put(b)
        P_.append([W[b][0] for b in names]); Q_.append([mul(quat(W[b][1]), mine[ix[b], 3:]) for b in names])
    P_, Q_ = np.array(P_), np.array(Q_); LQ, LP = np.zeros_like(Q_), np.zeros_like(P_); LQ[:, 0] = [0, 0, 0, 1]
    for k in range(1, len(names)):
        a = par[k]; ga = Q_[:, a] if a else np.broadcast_to([0, 0, 0, 1.0], Q_[:, k].shape); LQ[:, k] = mul(inv(ga), Q_[:, k]); LP[:, k] = loc[k, :3] if names[k] != 'pelvis' else P_[:, k]
    s = np.where((LQ[1:] * LQ[:-1]).sum(-1, keepdims=True) < 0, -1.0, 1.0); LQ[1:] *= np.cumprod(s, 0); return np.round(LP, 4).tolist(), np.round(unit(LQ), 6).tolist()
for clip, way, n in (('Crawl', (0, 0), 90), ('Crawl_F', (0, 1), 30), ('Crawl_B', (0, -1), 30), ('Crawl_L', (0.75, 0), 30), ('Crawl_R', (-0.75, 0), 30)):
    p, q = crawl(way, n); out[clip] = {'length': n / 30, 'pos': p, 'rot': q}; print(f'{clip:9s} {n / 30:5.2f} s {n + 1:4d} frames  on hands and knees, {CRAWL * np.hypot(*way):.0f} cm a cycle')
json.dump({'bones': names, 'clips': out}, open(os.path.join(D, 'clips.json'), 'w'))
