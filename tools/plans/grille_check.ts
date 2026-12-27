// v2.19.12 (the user: "check all the grilles and make sure they match the duct theyre attaching to"): every grille of the machine rooms laid against the duct behind it: its frame is to lie within the outline of the duct's sheet it sits on
//   (one that closes a duct's end is its end's size by itself: Duct.grille).    npx esbuild tools/plans/grille_check.ts --bundle --platform=node --format=esm --outfile=$SITE/grille.mjs --loader:.json=json && node $SITE/grille.mjs   (seconds)
import { World, solidAABB, type Solid } from '../../src/world/world';
import { buildB6Mech } from '../../src/building/b6_mech';
const w = new World('mep'); buildB6Mech(w); const by = new Map<string, Solid[]>(), box = (s: Solid) => { const b = solidAABB(s); return [...b.min, ...b.max]; };
for (const s of w.solids) if (/:grille$/.test(s.tag) && /frame/.test(s.src)) { const k = `${s.tag}|${s.src}`; by.set(k, [...(by.get(k) ?? []), s]); }
let n = 0, ends = 0, bad = 0; const seen: string[] = [];
for (const [k, L] of by) for (let i = 0; i + 3 < L.length; i += 4) {   // (four pieces to a frame)
  const F = L.slice(i, i + 4).map(box), f = [0, 1, 2].map(a => Math.min(...F.map(b => b[a]))).concat([3, 4, 5].map(a => Math.max(...F.map(b => b[a])))), ax = [0, 1, 2].reduce((m, a) => (f[a + 3] - f[a] < f[m + 3] - f[m] ? a : m), 0), tag = k.split('|')[0].replace(/grille$/, ''); n++;
  if (!/: register (\d+ x|[^:]*)[^:]*: its frame/.test(k) && !/_register/.test(tag)) { ends++; continue; }
  // the duct's own sheets behind it: the pieces of its name that its middle looks on to within 9" and that are longer than the register is deep
  const o = [0, 1, 2].filter(a => a !== ax), c = f.slice(0, 3).map((v, a) => (v + f[a + 3]) / 2), own = tag.replace(/_register.*:$/, ':').replace('ACR-S5-1:', 'ACR-S5-1_north:'), D = w.solids.filter(s => (s.tag === `${own}duct` || s.tag === `${own}taper`) && !s.src.includes('register ')).map(box).filter(b => o.every(a => b[a] < c[a] && b[a + 3] > c[a] || b[a] < f[a + 3] && b[a + 3] > f[a]) && b[ax] < f[ax + 3] + 0.75 && b[ax + 3] > f[ax] - 0.75);
  if (!D.length) { bad++; console.log('NOTHING BEHIND', k, c.map(v => v.toFixed(2))); continue; }
  const d = [0, 1, 2].map(a => Math.min(...D.map(b => b[a]))).concat([3, 4, 5].map(a => Math.max(...D.map(b => b[a])))), over = Math.max(...o.flatMap(a => [d[a] - f[a], f[a + 3] - d[a + 3]]));
  if (over > 1e-3) { bad++; console.log(`OVER by ${(over * 12).toFixed(1)} in`, k.slice(0, 200)); } seen.push(`${tag} ${ax === 1 ? 'under it' : 'on its side'}: frame ${o.map(a => ((f[a + 3] - f[a]) * 12).toFixed(1)).join(' x ')} on ${o.map(a => ((d[a + 3] - d[a]) * 12).toFixed(1)).join(' x ')} in`);
}
if (process.argv.includes('list')) console.log(seen.join('\n')); console.log(`${bad || n < 50 ? 'FAIL' : 'ok  '}  every grille lies within the duct it sits on   (${n} grilles: ${ends} close a duct's end, ${n - ends} sit on a duct; ${bad} do not match it)`); process.exitCode = bad ? 1 : 0;
