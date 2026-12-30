"""v2.13.9: which blocks of the site changed since Unreal's last build, so that the build imports those alone (run.py build).

The export writes the whole site (unreal/import/site.glb: one mesh per layer, material and 96 ft block).  Each mesh's fingerprint is taken from the
very bytes Unreal imports (its vertices, its indices, its material, and a trench cover's place).  A build that ended well leaves them in
unreal/import/built.json with the recipe's own fingerprint (the build script, the materials, the scans, the engine): the next build compares.

  plan(full)   -> what to do: every block again (no built.json, another recipe, asked for, or most of the site changed), or the changed ones, which
                  it writes to unreal/import/part/site.glb.  unreal/import/plan.json is what scripts/build_site.py reads, and what
                  scripts/check_site.py holds the finished map against: every block, where it lies, its material
  done(p)      the build ended well: built.json
built.json is taken away when a build starts: one that is stopped half way is followed by a full one.
"""
import hashlib, json, os, struct

HERE = os.path.dirname(os.path.abspath(__file__))
IMPORT = os.path.join(HERE, 'import')
GLB, PART, PLAN, BUILT = (os.path.join(IMPORT, *p) for p in (('site.glb',), ('part', 'site.glb'), ('plan.json',), ('built.json',)))
MAP = os.path.join(HERE, 'WTC1', 'Content', 'Maps', 'Site.umap')
MESHES = os.path.join(HERE, 'WTC1', 'Content', 'Site', 'site', 'StaticMeshes')   # (what the build itself made: git holds none of it)
MOST = 0.6   # over this share of the triangles changed: every block again (as quick, and nothing old is left)

class Glb:
    """the export's own GLB (tools/unreal/export.ts `emit`): per mesh one view of vertices, one of indices, five accessors"""
    def __init__(self, path):
        self.f = open(path, 'rb'); magic, _, _ = struct.unpack('<III', self.f.read(12)); n, _ = struct.unpack('<II', self.f.read(8))
        assert magic == 0x46546C67, path
        self.j = json.loads(self.f.read(n)); self.bin = 20 + n + 8
        self.meshes = {m['name']: m['primitives'][0] for m in self.j['meshes']}
    def view(self, i):
        v = self.j['bufferViews'][i]; self.f.seek(self.bin + v['byteOffset']); return self.f.read(v['byteLength'])
    def parts(self, name):
        p = self.meshes[name]; a = self.j['accessors']; pos, idx = a[p['attributes']['POSITION']], a[p['indices']]
        return self.view(pos['bufferView']), self.view(idx['bufferView']), pos, idx, self.j['materials'][p['material']]

def blocks(glb, info):
    at = {c['mesh']: c['c'] for c in info.get('covers', [])}; turn = {d['mesh']: d['yaw'] for d in info.get('doorMeshes', [])}; at.update({d['mesh']: d['c'] for d in info.get('doorMeshes', [])}); out = {}
    for name in glb.meshes:
        vb, ib, pos, idx, mat = glb.parts(name); h = hashlib.sha1(vb); h.update(ib); h.update(json.dumps([mat, at.get(name), *([turn[name]] if name in turn else [])], sort_keys=True).encode())
        out[name] = {'hash': h.hexdigest(), 'min': pos['min'], 'max': pos['max'], 'tris': idx['count'] // 3, 'mat': mat['name'], **({'at': at[name]} if name in at else {}), **({'yaw': turn[name]} if name in turn else {})}
    return out

def recipe(info, engine):
    h = hashlib.sha1(open(os.path.join(HERE, 'scripts', 'build_site.py'), 'rb').read().replace(b'\r\n', b'\n'))
    h.update(json.dumps([engine, info['materials']], sort_keys=True).encode()); tex = os.path.join(IMPORT, 'textures')
    for f in sorted(os.listdir(tex)): h.update(f.encode()); h.update(hashlib.sha1(open(os.path.join(tex, f), 'rb').read()).digest())
    return h.hexdigest()

def parts_of(info, engine):
    """v2.20.6: the recipe in its parts, so that a material that is only added does not have every block made again (45 minutes for one pane of glass): what it is made of, each scan, each material"""
    sha = lambda b: hashlib.sha1(b).hexdigest(); tex = os.path.join(IMPORT, 'textures')
    return {'how': sha(open(os.path.join(HERE, 'scripts', 'build_site.py'), 'rb').read().replace(b'\r\n', b'\n') + str(engine).encode()), 'scans': {f: sha(open(os.path.join(tex, f), 'rb').read()) for f in sorted(os.listdir(tex))},
            'materials': {k: sha(json.dumps(v, sort_keys=True).encode()) for k, v in info['materials'].items()}, 'scanned': sorted(k for k, v in info['materials'].items() if v.get('scanned'))}
def additions(old, new):
    """the same script, scans and materials as before, but for new materials: then only what changed is built.  -> the scanned materials whose instance has to be made or set anew first (scripts/build_instances.py; v2.20.18: until then
    every block was made again for one new tile's color, 45 minutes), or None: every block again (a plain material changed: the import makes it with its meshes; one that was plain is scanned now, or the other way)"""
    if not old or old['how'] != new['how'] or old['scans'] != new['scans']: return None
    a, b, A, B = set(old['scanned']), set(new['scanned']), old['materials'], new['materials']
    if any(k in B and ((k in a) != (k in b) or (k not in b and B[k] != v)) for k, v in A.items()): return None
    return sorted(k for k in b if A.get(k) != B[k])

def write_part(glb, names, path):
    """a GLB with these meshes alone, their bytes as they are in the whole one"""
    mats = sorted({glb.meshes[n]['material'] for n in names}); J = {k: glb.j[k] for k in ('asset', 'scene')}
    J.update(scenes=[{'name': 'Site', 'nodes': list(range(len(names)))}], nodes=[{'name': n, 'mesh': i} for i, n in enumerate(names)], meshes=[],
             materials=[glb.j['materials'][m] for m in mats], accessors=[], bufferViews=[])
    chunks, off = [], 0
    for n in names:
        p = glb.meshes[n]; vb, ib = glb.parts(n)[:2]; v0, a0 = len(J['bufferViews']), len(J['accessors']); vmap = {}
        for i, b in ((glb.j['accessors'][p['attributes']['POSITION']]['bufferView'], vb), (glb.j['accessors'][p['indices']]['bufferView'], ib)):
            vmap[i] = len(J['bufferViews']); J['bufferViews'].append(dict(glb.j['bufferViews'][i], byteOffset=off)); pad = -len(b) % 4
            chunks += [b, b'\0' * pad]; off += len(b) + pad
        amap = {}
        for i in sorted({*p['attributes'].values(), p['indices']}):
            a = glb.j['accessors'][i]; amap[i] = len(J['accessors']); J['accessors'].append(dict(a, bufferView=vmap[a['bufferView']]))
        J['meshes'].append({'name': n, 'primitives': [{'attributes': {k: amap[i] for k, i in p['attributes'].items()}, 'indices': amap[p['indices']], 'material': mats.index(p['material'])}]})
    J['buffers'] = [{'byteLength': off}]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + off) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', off, 0x004E4942))
        for c in chunks: f.write(c)

def plan(engine, full=False):
    info = json.load(open(os.path.join(IMPORT, 'site.json'), encoding='utf-8')); glb = Glb(GLB); B = blocks(glb, info); r = recipe(info, engine); parts = parts_of(info, engine)
    old = json.load(open(BUILT, encoding='utf-8')) if os.path.exists(BUILT) else None
    easy = additions(old.get('parts'), parts) if old else None
    why = ('asked for' if full else 'no finished build to compare with' if not old or not os.path.exists(MAP) else 'the recipe changed (the build script, the materials, the scans or the engine)' if old['recipe'] != r and easy is None else '')
    p = {'full': bool(why), 'recipe': r, 'parts': parts, 'blocks': B}
    if not why:
        O = old['blocks']; new = [n for n in B if B[n]['hash'] != O.get(n)]; gone = [n for n in O if n not in B]
        share = sum(B[n]['tris'] for n in new) / sum(b['tris'] for b in B.values())
        if share > MOST: why = f'{100 * share:.0f}% of the site changed'; p['full'] = True
        else:
            probes = [n for n in B if n.startswith('axisprobe_')]; imp = sorted({*new, *probes}); write_part(glb, imp, PART)
            p.update(imported=imp, gone=gone, instances=easy or []); print(f'{len(new)} of {len(B)} blocks changed ({100 * share:.1f}% of the triangles), {len(gone)} gone: those alone')
            # v2.20.6: their old files are taken off the disk here, before the editor starts: inside it each is deleted by itself, 1.4 s apiece (3,200 of them: 75 minutes; the level's own pieces that hold them go first of all, build_site.py new_level)
            old = [f for f in (os.path.join(MESHES, n + '.uasset') for n in sorted({*imp, *gone})) if os.path.exists(f)]
            for f in old: os.remove(f)
            print(len(old), 'old pieces taken off the disk')
    if why:
        print(f'every block ({len(B)}): {why}')
        # v2.20.18: the same for a full one: Unreal took 31 of its 45 minutes to delete the old pieces one by one (all of them made by the build, none kept)
        old = [os.path.join(MESHES, f) for f in os.listdir(MESHES) if f.endswith('.uasset')] if os.path.isdir(MESHES) else []
        for f in old: os.remove(f)
        print(len(old), 'old pieces taken off the disk')
    json.dump(p, open(PLAN, 'w', encoding='utf-8'))
    if os.path.exists(BUILT): os.remove(BUILT)
    return p

def done(p):
    json.dump({'recipe': p['recipe'], 'parts': p['parts'], 'blocks': {n: b['hash'] for n, b in p['blocks'].items()}}, open(BUILT, 'w', encoding='utf-8'), indent=0)
