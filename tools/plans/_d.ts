import { buildSite } from '../../src/scenes/site';
import { solidAABB } from '../../src/world/world';
const w = buildSite().world; const RX = new RegExp(process.env.RX!);
const seen = new Set<string>();
for (const s of w.solids) if (RX.test(s.tag)) { const b = solidAABB(s); const k = s.src.slice(0, 260);
  console.log(s.tag, b.min.map(v=>v.toFixed(2)).join(','), b.max.map(v=>v.toFixed(2)).join(','), seen.has(k) ? '' : '| ' + k); seen.add(k); }
