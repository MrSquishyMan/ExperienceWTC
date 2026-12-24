// The site's triangles near a point, for tools/plans/view.mjs, with a door's opening set (v2.15.1: to look at the doors close up without the page).
// usage: node door_tris.mjs <out folder> name:door:open:reach ...      door: its number in World.doors (a pair's two follow each other)
import { buildSite } from '../../src/scenes/site';
import { solidFace } from '../../src/world/cutgeom';
import { dirToWorld, solidAABB } from '../../src/world/world';
import { trueColor } from '../../src/render/plain_colour';
import { placeDoor } from '../../src/gen/door';
import fs from 'node:fs';
const w = buildSite({ faces: false }).world, [out, ...jobs] = process.argv.slice(2);
for (const j of jobs) {
  const [name, n, open, reach] = j.split(':'), d = w.doors[+n], R = +reach, c = d.hinge; for (const q of [d, d.mate]) if (q) { q.open = +open; placeDoor(q); }
  const F: number[] = [], I: number[] = [];
  for (const s of w.solids) {
    const b = solidAABB(s); if ([0, 1, 2].some(k => b.min[k] > c[k] + R + (k === 1 ? 5 : 0) || b.max[k] < c[k] - R)) continue;
    const col = trueColor(s.mat), srgb = [16, 8, 0].map(v => (col >> v) & 255);
    for (let k = 0; k < 6 + s.cuts.length; k++) { const f = solidFace(s.h, s.cuts, k); if (!f) continue; const P = f.poly.map(l => { const v = dirToWorld(s, l); return [v[0] + s.c[0], v[1] + s.c[1], v[2] + s.c[2]]; });
      for (let i = 1; i + 1 < P.length; i++) { F.push(...P[0], ...P[i], ...P[i + 1], ...srgb); I.push(s.id * 8 + (s.cuts.length ? 6 : k)); } }
  }
  const B = Buffer.alloc(4 + I.length * 52); B.writeInt32LE(I.length, 0); I.forEach((id, i) => { for (let k = 0; k < 12; k++) B.writeFloatLE(F[i * 12 + k], 4 + i * 52 + k * 4); B.writeInt32LE(id, 4 + i * 52 + 48); });
  fs.writeFileSync(`${out}/${name}.bin`, B); console.log(name, d.label, c.map(v => +v.toFixed(2)), 'yaw', d.closedYaw.toFixed(2), 'swing', d.swing, I.length, 'triangles'); for (const q of [d, d.mate]) if (q) { q.open = 0; placeDoor(q); }
}
