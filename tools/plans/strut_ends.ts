// Strut / brace / spandrel web ends vs the perimeter columns (v2.2.8): bundle with esbuild and run in Node; F=<tag filter> lists the ends that miss.
// (A sloping plate built in its own plane reads up to ~1/2" into the column by its bounding box: Tower B braces show as far gaps here.)
// OFF=<inches>: the expected clearance (v2.2.9: 3, the typical plans; a sloping web reads its square end's nearest corner).
import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
const w = buildSite().world;
const RE = /^(strut:\d+:[DEHF]:(web|stem)|brace:\d+:G\d+A:web|spandrel:\d+:C:fl|towerB:wall\d+:.*:(web|stem)|towerB:wall\d+:C\d+B.*|strut:corner:.*|spandrel:corner:.*)/;
const cols = w.solids.filter(s => /^col:(perimeter|towerB:perimeter|upper)/.test(s.tag)).map(s => ({ s, b: solidAABB(s) }));
const mem = w.solids.filter(s => RE.test(s.tag));
const IN = 1 / 12, rows: string[] = []; const hist = new Map<string, number[]>();
for (const s of mem) {
  const b = solidAABB(s); const ax = (b.max[0] - b.min[0]) > (b.max[2] - b.min[2]) ? 0 : 2, dp = 2 - ax;
  for (const [end, dir] of [[b.max[ax], 1], [b.min[ax], -1]] as [number, number][]) {
    let best = Infinity;
    for (const { b: c } of cols) {
      if (c.max[1] < b.min[1] + 1e-3 || c.min[1] > b.max[1] - 1e-3) continue;
      if (c.max[dp] < b.min[dp] + 1e-3 || c.min[dp] > b.max[dp] - 1e-3) continue;
      const g = dir > 0 ? c.min[ax] - end : end - c.max[ax];
      if (g > -0.5 * IN && g < best) best = g;
    }
    const key = s.tag.replace(/:\d{3}:/, ':#:').replace(/wall\d+/, 'wall#').replace(/G\d+A/, 'G').replace(/C\d+B\S*/, 'C').split(':').slice(0, 4).join(':');
    const g = best === Infinity ? 99 : best * 12; const OFF = Number(process.env.OFF ?? 0);
    if (!hist.has(key)) hist.set(key, []); hist.get(key)!.push(g);
    if (Math.abs(g - OFF) > 1 / 16 && g < 99) rows.push(`${s.tag} end ${dir > 0 ? '+' : '-'} gap ${g.toFixed(3)}" at ${s.c.map(v => v.toFixed(2)).join(',')}`);
  }
}
for (const [k, v] of hist) {
  const OFF = Number(process.env.OFF ?? 0); const touch = v.filter(g => Math.abs(g - OFF) <= 1 / 16).length, gap = v.filter(g => Math.abs(g - OFF) > 1 / 16 && g < 99), none = v.filter(g => g >= 99).length;
  console.log(k.padEnd(34), 'ends', v.length, 'touch', touch, 'gap', gap.length, gap.length ? `(${Math.min(...gap).toFixed(2)}..${Math.max(...gap).toFixed(2)}")` : '', 'no column', none);
}
const F = process.env.F; console.log(rows.filter(r => !F || r.includes(F)).slice(0, 40).join('\n'));
