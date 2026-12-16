"""Contact sheets of joints (RULES 115): each joint from above, from below and from the side, architecture (slab) left out.
usage: python3 tools/plans/joint_sheet.py /tmp/joints.json OUTDIR [per_sheet]   (from tools/plans/joint_dump.ts)
ARCH=1 keeps the concrete (drawn see-through), for the concrete's own sheets (v2.3.2)"""
import json, os, sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection

J = json.load(open(sys.argv[1])); OUT = sys.argv[2]; PER = int(sys.argv[3]) if len(sys.argv) > 3 else 4
os.makedirs(OUT, exist_ok=True)
ARCH = os.environ.get('ARCH') == '1'
COL = [('arch:b4:curb', '#1f77b4'), ('arch:b4:pad', '#9467bd'), ('arch:b4:downstand', '#2ca02c'), ('arch:b4:band', '#e3a857'), ('arch:', '#d9d4c7'), ('raf912', '#d62728'), ('conn', '#ff9f1c'), ('bolt', '#222222'), ('beam', '#9aa5b1'), ('col:', '#4a6fa5'), ('hanger', '#2ca02c')]
VIEWS = [('above', 35, -60), ('below', -35, 120), ('side', 2, -90)]

def color(tag):
    for k, c in COL:
        if k in tag: return c
    return '#cccccc'

names = list(J)
for si in range(0, len(names), PER):
    grp = names[si:si + PER]
    fig = plt.figure(figsize=(15, 5 * len(grp)), dpi=80)
    for gi, nm in enumerate(grp):
        items = [it for it in J[nm]['items'] if not it['tag'].startswith(('slurry', 'terrain', 'ground') if ARCH else ('arch', 'slurry', 'terrain', 'ground'))]
        cx, cy, cz = J[nm]['c']; R = J[nm]['r']
        for vi, (vn, el, az) in enumerate(VIEWS):
            ax = fig.add_subplot(len(grp), 3, gi * 3 + vi + 1, projection='3d')
            polys, cols = [], []
            for it in items:
                c = color(it['tag'])
                for poly in it['polys']:
                    q = [(min(max(p[0], cx - R), cx + R), min(max(p[2], cz - R), cz + R), min(max(p[1], cy - R), cy + R)) for p in poly]
                    polys.append(q); cols.append(matplotlib.colors.to_rgba(c, 0.4 if it['tag'].startswith('arch') else 1.0))
            pc = Poly3DCollection(polys, facecolors=cols, edgecolors='k', linewidths=0.15)
            ax.add_collection3d(pc)
            ax.set_xlim(cx - R, cx + R); ax.set_ylim(cz - R, cz + R); ax.set_zlim(cy - R, cy + R)
            ax.view_init(elev=el, azim=az); ax.set_box_aspect((1, 1, 1)); ax.set_axis_off()
            ax.set_title(f'{nm}  ({vn})', fontsize=9)
    fig.tight_layout()
    p = os.path.join(OUT, f'joints_{si // PER:02d}.png'); fig.savefig(p); plt.close(fig); print(p)
