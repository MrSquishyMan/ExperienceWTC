"""B5..B1 walls off the original architectural floor plans (registered on the perimeter ring with register_auto.py), the B6 walls
of the user's Revit A-A-8 taken as templates wherever the sheet draws them -> data/tower_a/arch_walls.json.
usage: python3 tools/plans/arch_levels.py <refs dir> [overlay dir]"""
import json, os, sys, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scan_walls import level_walls, close_ends, bridge
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REFS = sys.argv[1]; OV = sys.argv[2] if len(sys.argv) > 2 else None
SHEETS = {   # level: (scan, fit px = a*x + b, py = c*z + d, sheet title)
    'b5': ('aa9_half.png', [5.866994, 1093.115711, 5.951058, 823.659725], 'A-A-9 Upper Mech. Equip. Room Level, El 253'),
    'b4': ('v204/A-A-10.jpg', [5.834814, 1074.164262, 5.976639, 816.605506], 'A-A-10 Sub-Level 3, El 264'),
    'b3': ('v204/A-A-12.jpg', [6.238610, 1058.330986, 6.237900, 783.584935], 'A-A-12 Sub-Level 2, El 274'),
    'b2': ('v204/A-A-14.jpg', [5.850055, 1095.586199, 5.865049, 832.989717], 'A-A-14 Sub-Level 1, El 284'),
    'b1': ('v204/A-A-16.jpg', [5.807279, 1096.796423, 5.905821, 810.464531], 'A-A-16 Service Level, El 294'),
}
T = json.load(open(os.path.join(ROOT, 'data/tower_a/b6_walls.json')))
temps = [r + [min([3, 4, 6, 8, 12, 16], key=lambda s: abs(s - min(r[2] - r[0], r[3] - r[1]) * 12))] for r in T['wall']]
BOX = (-105.6, -105.6, 105.6, 105.6)
out = {'source': 'tools/plans/arch_levels.py: heavy strokes of the original plans (walls), thicknesses snapped to the A-A-8 set; rep = a B6 wall of the user Revit A-A-8 repeated where the sheet draws it', 'levels': {}}
for lv, (img, fit, title) in SHEETS.items():
    path = img if os.path.isabs(img) else (os.path.join('/tmp', img) if img.startswith('aa9') else os.path.join(REFS, img))
    K, O = level_walls(path, fit, BOX, temps)
    W = close_ends(bridge(K + O, path, fit))
    out['levels'][lv] = {'sheet': title, 'walls': W}
    print(lv, len(K), 'rep', len(O), 'scan')
    if OV:
        a, b, c, d = fit; g = cv2.cvtColor(cv2.imread(path, 0), cv2.COLOR_GRAY2BGR); g = (g * 0.45 + 140).astype('uint8')
        P = lambda x, z: (int(a * x + b), int(c * z + d))
        for r in W: cv2.rectangle(g, P(r[0], r[1]), P(r[2], r[3]), (0, 140, 0) if r[5] == 'rep' else (0, 0, 230) if r[4] >= 12 else (200, 0, 200) if r[4] >= 6 else (230, 0, 0), -1)
        x0, y0 = P(-108, -108); x1, y1 = P(108, 108); cv2.imwrite(os.path.join(OV, f'arch_{lv}.png'), cv2.resize(g[y0:y1, x0:x1], None, fx=1.2, fy=1.2))
json.dump(out, open(os.path.join(ROOT, 'data/tower_a/arch_walls.json'), 'w'), separators=(',', ':'))
