// Generator: a switchback steel stair (two flights a storey, side by side in one well, intermediate landing at the far end).
// Steel pan treads filled with concrete (built as one block per step), two channel stringers per flight (C12, outside the treads),
// intermediate landing slab 4".  The floor landing is the floor slab itself; the well opening in each slab is cut by the floors.
// Geometry per storey: risers as close to 7 1/2" as the storey allows, the first flight takes the extra riser; treads 11".
import { yOf } from '../core/units';
import type { V3 } from '../core/math';
import { boxMinMax, type World } from '../world/world';
import type { R4 } from './plan';

export interface StairDef {
  name: string; axis: 'x' | 'z'; room: R4; floorEnd: 'min' | 'max'; upFlight: 'lo' | 'hi'; landingDepth: number; floors: number[]; src: string;
}
const TREAD = 11 / 12, STR_W = 0.25, STR_D = 1.0, LANDING_T = 4 / 12, GAP = 0.02;

export function buildStair(w: World, s: StairDef, wellStart: number): { flights: number; risers: number[] } {
  const Y = yOf;
  const [rx0, rz0, rx1, rz1] = s.room;
  const along = s.axis === 'z' ? [rz0, rz1] : [rx0, rx1], cross = s.axis === 'z' ? [rx0, rx1] : [rz0, rz1];
  const sgn = s.floorEnd === 'max' ? -1 : 1;                 // direction from the floor landing toward the far wall
  const far = s.floorEnd === 'max' ? along[0] : along[1];
  const u0 = wellStart;
  const cm = (cross[0] + cross[1]) / 2;
  const halves: [number, number][] = s.upFlight === 'lo' ? [[cross[0], cm], [cm, cross[1]]] : [[cm, cross[1]], [cross[0], cm]];
  // plan box from (along a..b, cross c..d) and heights
  const box = (ua: number, ub: number, ca: number, cb: number, h0: number, h1: number) => {
    const [u1, u2] = [Math.min(ua, ub), Math.max(ua, ub)], [c1, c2] = [Math.min(ca, cb), Math.max(ca, cb)];
    return s.axis === 'z' ? boxMinMax([c1, Y(h0), u1], [c2, Y(h1), u2]) : boxMinMax([u1, Y(h0), c1], [u2, Y(h1), c2]);
  };
  const P = (u: number, c: number, h: number): V3 => s.axis === 'z' ? [c, Y(h), u] : [u, Y(h), c];
  const risers: number[] = [];
  let flights = 0;
  for (let k = 0; k + 1 < s.floors.length; k++) {
    const F0 = s.floors[k], F1 = s.floors[k + 1], H = F1 - F0;
    const n = Math.round(H / (7.5 / 12)), r = H / n, n1 = Math.ceil(n / 2), n2 = n - n1;
    risers.push(n);
    const Le = u0 + sgn * (n1 - 1) * TREAD, Fl = F0 + n1 * r;
    const flight = (start: number, dir: number, base: number, nr: number, half: [number, number], tag: string) => {
      const ca = half[0] + STR_W + GAP, cb = half[1] - STR_W - GAP;
      for (let i = 1; i < nr; i++) {
        const ua = start + dir * (i - 1) * TREAD, ub = start + dir * i * TREAD;
        w.solid({ ...box(ua, ub, ca, cb, base + (i - 1) * r, base + i * r), mat: 'concrete', src: `${s.src}; pan tread filled with concrete, riser ${(r * 12).toFixed(2)}"`, tag: `stair:${s.name}:step` });
      }
      // stringers: along the nosing line, 1'-0" deep, from the flight's foot to its head
      const uEnd = start + dir * (nr - 1) * TREAD;
      for (const c of [half[0] + GAP + STR_W / 2, half[1] - GAP - STR_W / 2]) {
        const a = P(start, c, base + r - STR_D / 2 - 1 / 12), b = P(uEnd, c, base + nr * r - STR_D / 2 - 1 / 12);
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
        const ax: V3 = [dx / L, dy / L, dz / L], az: V3 = s.axis === 'z' ? [1, 0, 0] : [0, 0, 1];
        const ay: V3 = [az[1] * ax[2] - az[2] * ax[1], az[2] * ax[0] - az[0] * ax[2], az[0] * ax[1] - az[1] * ax[0]];
        w.solid({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], h: [L / 2, STR_D / 2, STR_W / 2], axes: [ax, ay, az], mat: 'steel_primer', src: `${s.src}; stringer C12 (ASSUMED)`, tag: `stair:${s.name}:stringer${tag}` });
      }
      flights++;
    };
    flight(u0, sgn, F0, n1, halves[0], 'up');
    w.solid({ ...box(Le, far, cross[0], cross[1], Fl - LANDING_T, Fl), mat: 'slab', src: `${s.src}; intermediate landing El ${Fl.toFixed(2)}, 4" (ASSUMED)`, tag: `stair:${s.name}:landing` });
    flight(Le, -sgn, Fl, n2, halves[1], 'dn');
  }
  return { flights, risers };
}
