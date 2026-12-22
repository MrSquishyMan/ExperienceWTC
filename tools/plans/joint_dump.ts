// The built site's faces round given joints, for contact sheets of every joint (RULES 115): tools/plans/joint_sheet.py draws them.
// usage: npx esbuild tools/plans/joint_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/joint_dump.mjs --loader:.json=json
//        J='[[x, y, z, r, "name"], ...]' OUT=/tmp/joints.json node /tmp/joint_dump.mjs        (y is the model's y = El - 302)
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import { solidFaces } from '../../src/world/cutgeom';
import fs from 'node:fs';
const w = buildSite({ faces: false }).world;
const J = JSON.parse(process.env.J!) as [number, number, number, number, string][];
const out: Record<string, { c: number[]; r: number; items: { tag: string; polys: number[][][] }[] }> = {};
for (const [x, y, z, r, name] of J) {
  const list: { tag: string; polys: number[][][] }[] = [];
  for (const s of w.solids) {
    const b = solidAABB(s);
    if (b.max[0] < x - r || b.min[0] > x + r || b.max[1] < y - r || b.min[1] > y + r || b.max[2] < z - r || b.min[2] > z + r) continue;
    const polys: number[][][] = [];
    for (const f of solidFaces(s.h, s.cuts)) {
      if (!f) continue;
      polys.push(f.poly.map(p => [0, 1, 2].map(k => s.c[k] + s.basis[0][k] * p[0] + s.basis[1][k] * p[1] + s.basis[2][k] * p[2])));
    }
    list.push({ tag: s.tag, polys });
  }
  out[name] = { c: [x, y, z], r, items: list };
}
fs.writeFileSync(process.env.OUT ?? '/tmp/joints.json', JSON.stringify(out));
