// Generator: light fixtures.  A fixture is a housing (a solid: it casts shadow and is lit) and a luminous face (an emitter: the only
// thing that gives light).  Photometry is per type; values marked CATALOG are general manufacturer data, to be replaced by the
// fixture schedule when the user's sheets give one.
import type { V3 } from '../core/math';
import { cctRGB } from '../core/math';
import type { World } from '../world/world';

export interface FixtureType { id: string; len: number; wid: number; depth: number; lensWid: number; lumens: number; cct: number; mat: string; src: string }

export const FIXTURES: Record<string, FixtureType> = {
  // 4 ft, 2-lamp strip / wrap: 2 x F40T12 cool white 3,150 lm, ballast factor 0.88, fixture efficiency 0.80
  strip2: { id: 'strip2', len: 4, wid: 0.75, depth: 4 / 12, lensWid: 0.58, lumens: 2 * 3150 * 0.88 * 0.8, cct: 4100, mat: 'enamel', src: 'CATALOG: 2xF40T12 CW 3150 lm, BF .88, eff .80' },
};

/** A surface-mounted fixture: housing top against the ceiling at y = top, centred at (x, z), long axis along +x rotated by yaw. */
export function surfaceFixture(world: World, type: FixtureType, x: number, top: number, z: number, yaw: number, circuit: string, src: string, on = true) {
  const body = world.solid({ c: [x, top - type.depth / 2, z], h: [type.len / 2, type.depth / 2, type.wid / 2], yaw, mat: type.mat, faces: 63 & ~4, src, tag: 'fixture:' + type.id });
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const u: V3 = [c * (type.len / 2 - 0.05), 0, -s * (type.len / 2 - 0.05)], v: V3 = [s * (type.lensWid / 2), 0, c * (type.lensWid / 2)];
  const em = world.emitter({ c: [x, top - type.depth - 0.02, z], u, v, n: [0, -1, 0], lumens: type.lumens, color: cctRGB(type.cct), circuit, src: type.src, on, host: body.id });
  return { body, em };
}
