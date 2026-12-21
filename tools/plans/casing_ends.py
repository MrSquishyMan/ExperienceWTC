"""Casings that end exactly on a steel face (v2.8.8): the steel lay open in the concrete's own face there and the two flickered (RULES 125).

    python tools/plans/casing_ends.py scan b2 <zfight_scan output>     the spots the scan (VIS=18) lists -> data/tower_a/casing_ends.json
    python tools/plans/casing_ends.py apply b2 [b3 ...]                <level>_concrete.json with its spots closed

apply(level, out, members) is also the last step of b1 / b2 / b3 / b5_concrete.py, so a level read again keeps it.  At each spot:
  a beam's end in its casing's end:  the casing runs on, under a line of casings passing there to that line's far face (B1's rule, v2.8.6), else 2" over the steel;
  a seat or a post's cap as wide as the casing:  the casing's side 1/4" further out along its whole run ("if something had to be slightly thicker to line up its okay");
  a piece thinner than 1/8":  taken out (the raster's own sliver)."""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T_A = os.path.join(ROOT, 'data', 'tower_a'); SPOTS = os.path.join(T_A, 'casing_ends.json')
IN = 1 / 12; END, SIDE, EPS = 2 * IN, IN / 4, 0.0061          # (the scan prints its spots to 0.01 ft)
K0, K1 = ('x0', 'z0'), ('x1', 'z1')

def _less(b, c):
    """the box b (x0, x1, y0, y1, z0, z1) less c: up to six boxes"""
    if any(min(b[2 * k + 1], c[2 * k + 1]) - max(b[2 * k], c[2 * k]) <= 1e-4 for k in range(3)): return [b]
    out, b = [], list(b)
    for k in (1, 0, 2):
        if c[2 * k] - b[2 * k] > 1e-4: q = list(b); q[2 * k + 1] = c[2 * k]; out.append(q); b[2 * k] = c[2 * k]
        if b[2 * k + 1] - c[2 * k + 1] > 1e-4: q = list(b); q[2 * k] = c[2 * k + 1]; out.append(q); b[2 * k + 1] = c[2 * k + 1]
    return out
_b = lambda p: (p['x0'], p['x1'], p['bot'] if 'bot' in p else p['top'] - p.get('t', 0), p['top'], p['z0'], p['z1'])          # (a slab: its top and thickness)

def apply(level, out, members):
    spots = json.load(open(SPOTS, encoding='utf-8')).get(level, []) if os.path.exists(SPOTS) else []
    ax_of = {}
    for m in members: ax_of.setdefault(m['no'], []).append((0 if abs(m['b'][0] - m['a'][0]) > abs(m['b'][1] - m['a'][1]) else 1, m))
    log = dict(under=0, end=0, side=0, sliver=0, nothing=0); done = set(); box = [q for q in out.get('boxes', []) if 'poly' not in q]
    def pieces(k, s, p, c):
        for w in ('casings', 'boxes', 'slabs'):
            for q in out.get(w, []):
                if abs(q[(K1 if s > 0 else K0)[k]] - p) < EPS and q[K0[1 - k]] - .01 < c[2 * (1 - k)] < q[K1[1 - k]] + .01 and _b(q)[2] - .01 < c[1] < q['top'] + .01: yield w, q
    def add(w, q, b):
        """the new concrete b beside the piece q, less the concrete already there"""
        bits = [list(b)]
        for o in out.get('casings', []) + box + out.get('slabs', []) + out.get('walls', []):
            if o is not q and 'x0' in o and 'top' in o and 'poly' not in o: bits = [r for t in bits for r in _less(t, _b(o))]
        if len(bits) == 1 and all(abs(u - v) < 1e-4 for u, v in zip(bits[0], b)):          # (nothing in the way: the piece itself grows)
            o = _b(q); q.update({n: round(f(o[i], b[i]), 4) for i, (n, f) in enumerate(zip(('x0', 'x1', 'bot', 'top', 'z0', 'z1'), (min, max) * 3)) if n in q}); return
        for t in bits:
            if min(t[1] - t[0], t[3] - t[2], t[5] - t[4]) < IN / 16: continue
            n = dict(q); n.update({'x0': round(t[0], 4), 'x1': round(t[1], 4), 'top': round(t[3], 4), 'z0': round(t[4], 4), 'z1': round(t[5], 4), **({'t': round(t[3] - t[2], 5)} if 'bot' not in q else {'bot': round(t[2], 4)})}); out[w].append(n)
            if w == 'boxes': box.append(n)
    for sp in spots:
        k, s, p, c = sp['k'], sp['s'], sp['p'], sp['c']; hit = [(w, q) for w, q in pieces(k, s, p, c) if (w == 'slabs') == (':slab |' in sp['of'])]
        if not hit: log['nothing'] += 1; continue
        for w, q in hit:
            if min(q['x1'] - q['x0'], q['z1'] - q['z0']) < IN / 8:
                out[w].remove(q); log['sliver'] += 1; box[:] = [t for t in box if t is not q]; continue
            f0 = q[(K1 if s > 0 else K0)[k]]; key = (w, id(q), k, s)
            if key in done: continue
            done.add(key)
            own = [a for a, m in ax_of.get(q.get('no'), []) if min(m['a'][a], m['b'][a]) - 1 < c[2 * a] < max(m['a'][a], m['b'][a]) + 1 and abs(m['a'][1 - a] - (q[K0[1 - a]] + q[K1[1 - a]]) / 2) < 1.5]
            if w == 'casings' and own and k not in own:          # a side: the run of casings on this face, all of them 1/4" out
                run, grew = [q], True
                while grew:
                    grew = False
                    for o in out['casings']:
                        if any(o is r for r in run) or abs(o[(K1 if s > 0 else K0)[k]] - f0) > EPS or not any(min(o['top'], r['top']) - max(o['bot'], r['bot']) > IN for r in run): continue
                        if any(o[K0[1 - k]] - r[K1[1 - k]] < 2.0 and r[K0[1 - k]] - o[K1[1 - k]] < 2.0 for r in run): run.append(o); grew = True
                for r in list(run):
                    done.add((w, id(r), k, s)); b = list(_b(r)); i = 0 if k == 0 else 4
                    b[i], b[i + 1] = (f0, f0 + SIDE) if s > 0 else (f0 - SIDE, f0); add('casings', r, b)
                log['side'] += 1; continue
            far = [o[(K1 if s > 0 else K0)[k]] for o in out['casings'] if o is not q and o.get('no') != q.get('no') and o[K0[k]] < p + s * .02 < o[K1[k]] and o[K0[1 - k]] - .02 < c[2 * (1 - k)] < o[K1[1 - k]] + .02 and o['bot'] > _b(q)[2] + .02] if w != 'slabs' else []
            far = [v for v in far if .02 < (v - p) * s < 2.0]
            v = max(far, key=lambda t: t * s) if far else p + s * END; log['under' if far else 'end'] += 1
            b = list(_b(q)); i = 0 if k == 0 else 4; b[i], b[i + 1] = sorted((f0, v)); add(w, q, b)
    print(f'{level}: casing ends closed over the steel (RULES 125):', log); return log

if __name__ == '__main__':
    if sys.argv[1] == 'scan':
        import re
        D = json.load(open(SPOTS, encoding='utf-8')) if os.path.exists(SPOTS) else {}
        L_, S_ = sys.argv[2], []
        for l in open(sys.argv[3], encoding='utf-8'):
            m = re.match(r'zfight (\S+) \| (\S+) n (\S+) at (\S+) area (\S+)', l)
            if not m or float(m[5]) < .3 or not (m[1].endswith((':casing', ':wall', ':floor', ':slab'))): continue
            n, c = [float(v) for v in m[3].split(',')], [float(v) for v in m[4].split(',')]
            if abs(n[1]) > .01: continue
            k = 0 if abs(n[0]) > .5 else 1; S_.append(dict(k=k, s=1 if n[2 * k] > 0 else -1, p=c[2 * k], c=c, of=f'{m[1]} | {m[2]}'))
        old = D.get(L_, []); D[L_] = old + [q for q in S_ if not any(o['k'] == q['k'] and o['s'] == q['s'] and o['c'] == q['c'] for o in old)]
        open(SPOTS, 'w', encoding='utf-8', newline='\n').write('{\n' + ',\n'.join(f'"{l}": [\n' + ',\n'.join(json.dumps(q) for q in v) + '\n]' for l, v in D.items()) + '\n}\n'); print(L_, len(old), '->', len(D[L_]), 'spots')
    else:
        for l in sys.argv[2:]:
            p = os.path.join(T_A, f'{l}_concrete.json'); raw = open(p, encoding='utf-8', newline='').read(); o = json.loads(raw)
            apply(l, o, json.load(open(os.path.join(T_A, f'{l}_framing.json'), encoding='utf-8'))['members'])
            json.dump(o, open(p, 'w', encoding='utf-8', newline='\r\n' if '\r\n' in raw[:200] else '\n'), indent=0)
