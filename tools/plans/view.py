"""Views of the built site for review (v2.6; a fast C z-buffer, tools/plans/view.c): whole areas from any eye, not one joint at a time.
  dump(box, rx, skip) -> faces of the built site in a box (tools/plans/region_dump.ts; y = El - 302)
  shot(faces, eye, target, out, fov, size, hide)        eye / target in model feet, with y given as an ELEVATION (El)
Lines are drawn where one solid's plane meets another's (coplanar faces of one material join without a line, as in the model)."""
import json, os, subprocess, re, shutil, struct, sys, tempfile
import numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); TMP = '/tmp' if sys.platform != 'win32' else tempfile.gettempdir().replace('\\', '/')      # (Windows has no /tmp, v2.8.6)
VIEW = [f'{TMP}/view'] if shutil.which('gcc') else ['node', f'{ROOT}/tools/plans/view.mjs']                       # (no gcc: the same in Node, v2.11.1)
def build():
    subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-o', f'{TMP}/view', f'{ROOT}/tools/plans/view.c', '-lm'], check=True)
def bundle():
    subprocess.run([shutil.which('npx') or 'npx', 'esbuild', 'tools/plans/region_dump.ts', '--bundle', '--platform=node', '--format=esm', f'--outfile={TMP}/region_dump.mjs', '--loader:.json=json', '--log-level=error'], cwd=ROOT, check=True)
def dump(box, rx='.', skip=None, out=f'{TMP}/region.json'):
    x0, e0, z0, x1, e1, z1 = box
    env = dict(os.environ, BOX=json.dumps([x0, e0 - 302, z0, x1, e1 - 302, z1]), RX=rx, OUT=out, NODE_OPTIONS='--max-old-space-size=8000')
    if skip: env['SKIP'] = skip
    print(subprocess.run(['node', f'{TMP}/region_dump.mjs'], env=env, capture_output=True, text=True, check=True).stdout.strip())
    return json.load(open(out))
def color(tag):
    if tag.startswith('arch:'):
        return (176, 178, 176) if 'casing' in tag or 'downstand' in tag else (205, 203, 196)
    if 'bolt' in tag: return (70, 60, 58)
    if tag.startswith('col:'): return (196, 106, 84)
    if tag.startswith(('brace', 'strut', 'spandrel')): return (206, 116, 92)
    return (172, 84, 68) if ':conn:' in tag else (186, 92, 74)
def tris(items, hide=None, paint=None):
    P, C, I, ids = [], [], [], {}
    for it in items:
        if hide and re.search(hide, it['tag']): continue
        col = (paint and paint(it['tag'])) or color(it['tag'])
        for poly in it['polys']:
            q = np.array(poly, float)
            if len(q) < 3: continue
            n = np.cross(q, np.roll(q, -1, 0)).sum(0); l = np.linalg.norm(n)      # (all its corners: a doubled first corner had dropped 1" bolt heads)
            if l < 1e-12: continue
            n /= l; key = (col, tuple(np.round(n, 3) + 0.0), round(float(n @ q[0]), 3)); k = ids.setdefault(key, len(ids))
            for i in range(1, len(q) - 1): P.append(np.concatenate([q[0], q[i], q[i + 1]])); C.append(col); I.append(k)
    a = np.zeros(len(P), dtype=[('p', '<f4', 9), ('c', '<f4', 3), ('id', '<i4')]); a['p'] = np.array(P); a['c'] = np.array(C); a['id'] = np.array(I)
    return struct.pack('<i', len(a)) + a.tobytes()
def shot(T, eye, target, out=None, fov=60, size=(1200, 900), label=None, near=0.3):
    if isinstance(T, list): T = tris(T)
    W, H = size; e = (eye[0], eye[1] - 302, eye[2]); t = (target[0], target[1] - 302, target[2])
    r = subprocess.run([*VIEW, str(W), str(H), *map(str, e), *map(str, t), str(fov), str(near)], input=T, capture_output=True, check=True).stdout
    im = np.frombuffer(r, np.uint8).reshape(H, W, 3).copy()
    if label: cv2.putText(im, label, (12, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (255, 255, 255), 5); cv2.putText(im, label, (12, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (20, 20, 20), 2)
    if out: cv2.imwrite(out, im)
    return im
