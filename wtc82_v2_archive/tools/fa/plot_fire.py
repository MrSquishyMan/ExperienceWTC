import json, sys, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
f = sys.argv[1]; x0, z0, x1, z1 = map(float, sys.argv[2:6]); out = sys.argv[6]
D = json.load(open('data/f%s.json' % f)); FI = json.load(open('data/fire.json'))[f]
fig, ax = plt.subplots(figsize=(16, 16 * (z1 - z0) / (x1 - x0)))
for w in D['walls']: ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], 'k-', lw=1.2)
for m in D['masses']: ax.add_patch(plt.Rectangle((m['x0'], m['z0']), m['x1'] - m['x0'], m['z1'] - m['z0'], color='gray', alpha=.4))
for c in D['ceilings']:
    for l in c.get('lights', []):
        x, z, o, k = l[:4]; w, h = (4, 2) if o == 'x' else (2, 4) if o == 'z' else (2, 2)
        if k == 'N': w, h = (4, 1) if o == 'x' else (1, 4)
        if k == 'R': w, h = .6, .6
        ax.add_patch(plt.Rectangle((x - w / 2, z - h / 2), w, h, color='orange', alpha=.6))
for x, z, y in FI['sprinklers']: ax.plot(x, z, 'o', ms=3, color='dodgerblue')
for x, z, nx, nz, cd in FI['strobes']: ax.plot(x, z, 's', ms=6, color='red'); ax.plot([x, x + nx * 1.2], [z, z + nz * 1.2], 'r-', lw=1); ax.text(x + .4, z - .4, str(cd), fontsize=6, color='red', clip_on=True)
for x, z, y, s, w in FI['speakers']: ax.plot(x, z, 'o', ms=7, color='magenta')
for x, z, y, s, k in FI['detectors']: ax.plot(x, z, 'p', ms=8, color='limegreen'); ax.text(x + .4, z + .8, k, fontsize=6, color='green', clip_on=True)
for x, z, nx, nz, lab in FI['pulls']: ax.plot(x, z, 'D', ms=7, color='blue'); ax.text(x + .5, z + .5, lab, fontsize=7, color='blue', clip_on=True)
for x, z, nx, nz in FI['warden']: ax.plot(x, z, '^', ms=9, color='cyan')
for x, z, nx, nz, lab in FI['panels']: ax.plot(x, z, 'k^', ms=8); ax.text(x + .5, z, lab, fontsize=7, clip_on=True)
if FI['riser']: ax.plot(FI['riser']['x'], FI['riser']['z'], 'X', ms=10, color='navy')
ax.set_xlim(x0, x1); ax.set_ylim(z1, z0); ax.set_aspect(1); ax.grid(lw=.2)
plt.savefig(out, dpi=70, bbox_inches='tight')
