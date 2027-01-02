// Everything electrical has its line (v2.22.12, the user: "several electrical things like FA stations and LCal switches ... are not wired to anything"): every lamp, sign, switch, receptacle, station, speaker, detector, lock-out, call button and lantern
// of Tower A below B1, followed from box to conduit to box to where its current or its signal comes from (fed_graph.ts says how).  In the suite (tools/test.mjs); alone: npx esbuild this --bundle --platform=node --format=esm --outfile=<tmp>/fed_check.mjs; node --max-old-space-size=8192 <tmp>/fed_check.mjs [all]
//   all: the table by floor, every thing without a line, the conduits' ends that meet nothing
import { buildSite } from '../../src/scenes/site';
import { RUN_ENDS } from '../../src/gen/mep';
import { fedGraph, KIND, LEVELS } from './fed_graph';
const w = buildSite({ faces: false }).world, G = fedGraph(w.solids, RUN_ENDS), BAD = G.things.filter(t => !t.ok).map(t => `${t.lv}  ${t.kind}  ${((t.lo[0] + t.hi[0]) / 2).toFixed(2)} ${(302 + t.lo[1]).toFixed(2)}-${(302 + t.hi[1]).toFixed(2)} ${((t.lo[2] + t.hi[2]) / 2).toFixed(2)}  ${[...new Set(t.g.map(k => G.S[k].tag))].slice(0, 2).join(', ')}  comes to: ${t.comes.slice(0, 3).join(', ') || 'nothing'}`).sort();
if (process.argv.includes('all')) {
  console.log(`${'without a line / all'.padEnd(28)}${LEVELS.map(l => l.padStart(10)).join('')}`); for (const [n] of KIND) console.log(n.padEnd(28) + LEVELS.map(l => { const t = G.things.filter(t => t.kind === n && t.lv === l); return (t.length ? `${t.filter(t => !t.ok).length}/${t.length}` : '').padStart(10); }).join(''));
  for (const b of BAD) console.log('  ', b); console.log(G.LOOSE.length, 'loose ends'); for (const l of G.LOOSE) console.log('  ', l.say);
}
/** ends that are right as they are */
const OPEN: [RegExp, string][] = [[/^elec:b2:bank:telephone_conduit_to_telephone_closet/, 'E-A-6 rev 1: "1-3\" empty telephone conduit": bushed, in the telephone closet, the company\'s cables to come']], AIR = G.LOOSE.filter(l => !OPEN.some(o => o[0].test(l.tag))); for (const l of AIR) BAD.push(`a conduit's end that meets nothing: ${l.say}`);
console.log(`${BAD.length ? 'FAIL' : 'ok  '}  everything electrical below B1 is wired to where its current or signal comes from: ${G.things.length} things${BAD.length ? `, ${BAD.length} are not:\n  ${BAD.slice(0, 30).join('\n  ')}` : ''}`);
process.exitCode = BAD.length ? 1 : 0;
