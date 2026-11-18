// ENGINE TEST LAB — not part of the building.  A small block-walled building on open ground, used to prove and calibrate the
// renderer and the traced light: fixtures on two circuits, a door between two rooms, a window to the sun, objects that cast shadows.
import { World, FACE, boxMinMax } from '../world/world';
import type { V3 } from '../core/math';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { FIXTURES, surfaceFixture } from '../gen/fixture';
import { swingDoor, type Door } from '../gen/door';

export interface Lab { world: World; doors: Door[] }

const SRC = 'TEST: engine lab';
export function buildLab(opts: { sky: boolean }): Lab {
  const w = new World('Engine test lab');
  const T = 8 / 12, H = 10;          // 8" block, 10'-0" clear
  const X0 = 0, X1 = 24, X2 = X1 + T, X3 = X2 + 16, Z0 = 0, Z1 = 24;
  const box = (mn: V3, mx: V3, mat: string, faces?: number, tag?: string) => { const b = boxMinMax(mn, mx); return w.solid({ ...b, mat, faces, src: SRC, tag }); };
  // ground: fill over rock, excavated under the slab
  const ter = new Terrain({ min: [-140, -140], max: [160, 160], cell: 4, bottom: -40, grade: () => 0, rockTop: () => -24, src: SRC });
  ter.excavate(X0 - T, Z0 - T, X3 + T, Z1 + T, -T, SRC);
  ter.build(w, { fill: 'fill', rock: 'rock' });
  // slab on grade and roof slab
  box([X0 - T, -T, Z0 - T], [X3 + T, 0, Z1 + T], 'slab', FACE.PY, 'floor');
  box([X0 - T, H, Z0 - T], [X3 + T, H + T, Z1 + T], 'concrete', FACE.ALL, 'roof');
  // exterior walls (CMU), the south one with a window 6'-0" wide x 4'-0" high, sill at 3'-0"
  const wx0 = 6, wx1 = 12, sill = 3, head = 7;
  box([X0 - T, 0, Z0 - T], [wx0, H, Z0], 'cmu', FACE.PZ | FACE.NZ | FACE.NX | FACE.PX, 'wall:S');
  box([wx1, 0, Z0 - T], [X3 + T, H, Z0], 'cmu', FACE.PZ | FACE.NZ | FACE.NX | FACE.PX, 'wall:S');
  box([wx0, 0, Z0 - T], [wx1, sill, Z0], 'cmu', FACE.PZ | FACE.NZ | FACE.PY, 'wall:S');
  box([wx0, head, Z0 - T], [wx1, H, Z0], 'cmu', FACE.PZ | FACE.NZ | FACE.NY, 'wall:S');
  w.solid({ ...boxMinMax([wx0, sill, Z0 - T / 2 - 0.0104], [wx1, head, Z0 - T / 2 + 0.0104]), mat: 'glass', glass: true, src: SRC, tag: 'window' });
  box([X0 - T, 0, Z1], [X3 + T, H, Z1 + T], 'cmu', FACE.PZ | FACE.NZ | FACE.NX | FACE.PX, 'wall:N');
  box([X0 - T, 0, Z0], [X0, H, Z1], 'cmu', FACE.PX | FACE.NX, 'wall:W');
  box([X3, 0, Z0], [X3 + T, H, Z1], 'cmu', FACE.PX | FACE.NX, 'wall:E');
  // partition with a 3'-0" x 7'-0" door opening
  const dz0 = 10.5, dz1 = 13.5, dh = 7;
  box([X1, 0, Z0], [X2, H, dz0], 'paint', FACE.PX | FACE.NX | FACE.PZ, 'partition');
  box([X1, 0, dz1], [X2, H, Z1], 'paint', FACE.PX | FACE.NX | FACE.NZ, 'partition');
  box([X1, dh, dz0], [X2, H, dz1], 'paint', FACE.PX | FACE.NX | FACE.NY, 'partition');
  const door = swingDoor(w, { hinge: [X2, 0, dz0 + 1 / 96], closedYaw: 0, swing: 1, width: 3 - 2 / 96, height: dh - 0.5 / 12 - 1 / 96, thick: 1.75 / 12, undercut: 0.5 / 12, mat: 'hm_door', src: SRC, label: 'lab door' });
  // things that cast shadows
  box([6, 0, 14], [9, 3, 17], 'plywood', FACE.ALL & ~FACE.NY, 'crate');
  box([10, 0, 15], [12, 2, 17], 'plywood', FACE.ALL & ~FACE.NY, 'crate');
  box([16 - 0.58, 0, 7 - 0.58], [16 + 0.58, H, 7 + 0.58], 'steel_primer', FACE.SIDES, 'column');
  box([30, 0, 4], [34, 4, 6], 'plywood', FACE.ALL & ~FACE.NY, 'crate');
  // fixtures: room A on LAB-A (4), room B on LAB-B (2, off at start)
  for (const fx of [6, 18]) for (const fz of [6, 18]) surfaceFixture(w, FIXTURES.strip2, fx, H, fz, Math.PI / 2, 'LAB-A', SRC);
  for (const fz of [7, 17]) surfaceFixture(w, FIXTURES.strip2, 32.7, H, fz, Math.PI / 2, 'LAB-B', SRC, false);
  if (opts.sky) w.sky = makeSky();
  w.exposure = 0.03;
  w.spawn = { p: [4, 5.5, 21], yaw: -2.25, pitch: -0.12 };
  return { world: w, doors: [door] };
}
