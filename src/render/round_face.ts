// A face of a piece of something round (Solid.smooth: a fan's scroll, an elbow, a tap), as the plain view draws it: the tone its true normal gives each corner, and which of its sides are only joints, where the surface bends on and no
// line is drawn (v2.20.12).  v2.22.10: by itself, without three.js: the true normals are functions of the generators, which the page no longer has: it is worked out as the floors' files are written (tools/pack_floors.ts).
import { dirToWorld, type Solid } from '../world/world';
import { devTone } from './plain_colour';
import type { V3 } from '../core/math';

/** a corner's tone against its flat face's (0: the face is flat there); the sides without a line */
export interface RoundFace { tone: number[]; joint: boolean[] }
/** poly: the face's corners, n: its flat normal, both in the piece's own frame */
export function roundFace(s: Solid, poly: V3[], n: V3): RoundFace {
  const sn = dirToWorld(s, n), t = devTone(sn), W = poly.map(l => dirToWorld(s, l)), round = W.map(w => s.smooth!([w[0] + s.c[0], w[1] + s.c[1], w[2] + s.c[2]], sn)), mid = [0, 1, 2].map(j => poly.reduce((a, l) => a + l[j], 0) / poly.length);
  const joint = poly.map((p, i) => {
    const j = (i + 1) % poly.length, b = poly[j], u = round[i], v = round[j], o = dirToWorld(s, [0, 1, 2].map(x => (p[x] + b[x]) / 2 - mid[x]) as V3), l = Math.hypot(...o) || 1;
    if (u && v) { const q = [u, v].map(w => (w[0] * o[0] + w[1] * o[1] + w[2] * o[2]) / l); if (q.every(k => k > 0.01) || q.every(k => k < -0.01)) return true; }   // (v2.22.2: the hollow side of a curved wall too)
    // (on its flat cheeks: only the edge against the curved face is one; the others are joints)
    if (!u && !v) {
      const w0 = W[i], w1 = W[j], g = [0, 1, 2].map(x => w1[x] - w0[x]) as V3, m2 = g[0] * g[0] + g[1] * g[1] + g[2] * g[2] || 1, k1 = (o[0] * g[0] + o[1] * g[1] + o[2] * g[2]) / m2, a = o.map((x, y) => x - g[y] * k1) as V3, l1 = Math.hypot(...a) || 1, away = a.map(x => x / l1) as V3;
      if (![w0, w1].some(w => s.smooth!([w[0] + s.c[0], w[1] + s.c[1], w[2] + s.c[2]], away))) return true;
    }
    return false;
  });
  return { tone: round.map(r => r ? devTone(r) / t : 0), joint };
}
