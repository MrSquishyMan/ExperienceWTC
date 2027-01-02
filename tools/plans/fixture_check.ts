// v2.22.12: every fixture of the restrooms and the pipes it needs (src/building/sanitary.ts: `jointsOf`, `unplumbed`): a waste or soil line, cold and hot water, each with its end on the plate at the wall.  None may be left out: qa/checks.ts asks the same.
//   npx esbuild tools/plans/fixture_check.ts --bundle --platform=node --format=esm --outfile=<tmp>/f.mjs --loader:.json=json && node --max-old-space-size=12000 <tmp>/f.mjs
import { buildSite } from '../../src/scenes/site';
import { jointsOf, unplumbed } from '../../src/building/sanitary';
const w = buildSite({ faces: false }).world, J = jointsOf(w), U = unplumbed(w), by: Record<string, number> = {}; for (const j of J) by[j.sys] = (by[j.sys] ?? 0) + 1;
console.log(J.length, 'joints of the fixtures', JSON.stringify(by), '; without a pipe:', U.length); for (const u of U) console.log('  ' + u);
