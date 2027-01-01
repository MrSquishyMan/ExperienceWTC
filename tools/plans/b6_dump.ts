// v2.15.1: Tower A's solids between El 240 and 266 with their own axes, but the walls and doors of B6 and B5 themselves (tags arch:b6w: and arch:door), for
// tools/plans/b6_walls.py, which cuts the masonry round what is built.
// usage: npx esbuild tools/plans/b6_dump.ts --bundle --platform=node --format=esm --outfile=<tmp>/b6_dump.mjs --loader:.json=json
//        (v2.20.3: ALL=1: the walls and what fills them too, without the stairs' small parts: for shaft_fill.py)
//        node --max-old-space-size=12000 <tmp>/b6_dump.mjs <tmp>/b6_solids.json          (v2.20.1: and for B4, tools/plans/b4_walls.py: ... <tmp>/b4_solids.json 262 276)
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
import fs from 'node:fs';
(globalThis as { NO_HOMES?: boolean }).NO_HOMES = true;      // (v2.22.11: the conduits home in the slabs are fitted to the walls, not the walls to them)
const LO = +(process.argv[3] ?? 240), HI = +(process.argv[4] ?? 266), w = buildSite({ faces: false, raw: !!process.env.RAW }).world, r = (v: number) => +v.toFixed(5), o: unknown[] = [], LV = +(process.env.LV ?? 0) /* (v2.22.11: LV=3, for B3's walls: the walls and floors of the levels over it stay, for B3's end at them) */;
for (const s of w.solids) {
  if (process.env.ALL ? /^arch:(flush|door|light|sign|b4c|stair:[^:]+:(rail|wallrail|sign|mark|bolt|tread|bracket))|^(plumb|mech|elec|fa|elev):/.test(s.tag) : /^arch:(flush|door|b5:edge|light|sign|b6f|stair:[^:]+:(wallrail|sign|mark|coat))|^(plumb|mech|elec|fa):|^elev:(fe50|fe2|b3pit|fe5:oil)/.test(s.tag) || (LV ? +(/^arch:b(\d)[wc]/.exec(s.tag)?.[1] ?? 0) >= LV : /^arch:b\d[wc]/.test(s.tag))) continue;   // (v2.21.6: nor the ceilings, the stairs' paint and the elevators' hardware, all fitted to the walls) (v2.15.12: nor what hangs on them or was fitted to them; v2.19.0: the stairs' handrails on the walls had cut pockets into Stair J-4's block)
  const b = solidAABB(s); if (b.max[1] < LO - 302 || b.min[1] > HI - 302 || b.min[0] > 110 || b.max[0] < -110 || b.min[2] > 110 || b.max[2] < -110) continue;
  const ax = s.basis.every(v => Math.max(...v.map(Math.abs)) > 0.99999) && !s.cuts.length;
  o.push([...b.min.map((v, i) => r(i === 1 ? v + 302 : v)), ...b.max.map((v, i) => r(i === 1 ? v + 302 : v)), s.tag, s.mat, ax ? 0 : [s.c[0], s.c[1] + 302, s.c[2]].map(r).concat(s.h.map(r), s.basis.flat().map(r)), ...(s.cuts.length ? [s.cuts.map(c => c.map(r))] : [])]);
}
fs.writeFileSync(process.argv[2], JSON.stringify(o)); console.log(`${o.length} solids`);
