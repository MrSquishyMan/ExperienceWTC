// Faces of the built site inside a box, for plan views from above / below (v2.4.4: the B5 concrete review, bare steel and notches).
// usage: npx esbuild tools/plans/region_dump.ts --bundle --platform=node --format=esm --outfile=/tmp/region_dump.mjs --loader:.json=json
//        BOX='[x0,y0,z0,x1,y1,z1]' RX='^(arch:b5|str:b5|col:)' SKIP='bolt' OUT=/tmp/region.json node /tmp/region_dump.mjs   (y = El - 302)
import { buildSite } from '../../src/scenes/site';
import { lightWorld } from './light_world';
import { solidAABB } from '../../src/world/world';
import { solidFaces } from '../../src/world/cutgeom';
import fs from 'node:fs';
const w = process.env.ONLY ? lightWorld(process.env.ONLY, !!process.env.CONC) : buildSite().world;   // (v2.11.1: ONLY=F4,F5: the columns and those levels alone, light_world.ts)
const B = JSON.parse(process.env.BOX!) as number[]; const RX = new RegExp(process.env.RX ?? '.'); const SK = process.env.SKIP ? new RegExp(process.env.SKIP) : null;
const out: { tag: string; polys: number[][][] }[] = [];
for (const s of w.solids) {
  if (!RX.test(s.tag) || (SK && SK.test(s.tag))) continue;
  const b = solidAABB(s);
  if (b.max[0] < B[0] || b.min[0] > B[3] || b.max[1] < B[1] || b.min[1] > B[4] || b.max[2] < B[2] || b.min[2] > B[5]) continue;
  const polys: number[][][] = [];
  for (const f of solidFaces(s.h, s.cuts)) {
    if (!f) continue;
    polys.push(f.poly.map(p => [0, 1, 2].map(k => +(s.c[k] + s.basis[0][k] * p[0] + s.basis[1][k] * p[1] + s.basis[2][k] * p[2]).toFixed(4))));
  }
  out.push({ tag: s.tag, polys });
}
fs.writeFileSync(process.env.OUT ?? '/tmp/region.json', JSON.stringify(out));
console.log(out.length, 'solids');
