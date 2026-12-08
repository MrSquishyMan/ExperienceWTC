// THE SLURRY WALL (the bathtub) and TOWER B's perimeter columns.
// Source: the user's site plan 242.dxf (Revit, "Elevation 242'-0" Sub-Level No.5 (B6 Level)"), read by tools/plans/slurry_wall.py
// -> data/site/slurry_wall.json.  Registered on Tower A: its perimeter columns' centre in the DXF is (0, 0); Tower B's columns land
// on Tower A's column pattern exactly (73 of 73 positions), a check on the registration.
//   the wall: drawn as its two faces (3'-0" apart); built as one run per straight length along its centre line, El 241'-0" to
//             El 305'-0" (the user, v2.0.9: "generally, other spots we will raise later").  Runs meeting at a corner are both carried
//             to their mitre (they overlap inside the corner, listed in EMBED); a run stopping against another (the boxes on the
//             west side) runs to that one's centre line.  Faces against the soil are not built.  Each run's top is set down by
//             1/32" per run (at most 7/8") so two runs' tops never share a plane where they overlap at a corner (no z-fighting).
//   inside the wall: dug out to El 241 (the general excavation grade; the terrain takes the inside regions as polygons).
//   Tower B: its perimeter columns only (the user, v2.0.9), box columns at the drawn sizes from El 241 (the bathtub floor;
//             foundations not drawn yet, ASSUMED) to El 310 (Floor 1, as Tower A's).
import data from '../../data/site/slurry_wall.json';
import { yOf } from '../core/units';
import { FACE, type World } from '../world/world';
import { buildColumn } from '../gen/column';

export const SLURRY = { bottomEl: 241, topEl: 305, inside: data.inside as [number, number][][] };
const SRC = "the user's site plan 242.dxf (El 242'-0\" B6 level): slurry wall, faces 3'-0\" apart";

export function buildSlurryWall(w: World) {
  const notes: string[] = [];
  const Y = yOf;
  data.wall.forEach((r, k) => {
    const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const a = [r.a[0] - ux * r.ea, r.a[1] - uz * r.ea], b = [r.b[0] + ux * r.eb, r.b[1] + uz * r.eb];
    const len = L + r.ea + r.eb, top = Y(SLURRY.topEl) - k / 384, bot = Y(SLURRY.bottomEl);
    // local x along the run, local z = (-uz, ux): the +z face looks to the run's left
    let faces = FACE.PY | FACE.PX | FACE.NX;
    if (r.inPos) faces |= FACE.PZ;
    if (r.inNeg) faces |= FACE.NZ;
    w.solid({
      c: [(a[0] + b[0]) / 2, (top + bot) / 2, (a[1] + b[1]) / 2], h: [len / 2, (top - bot) / 2, r.t / 2], yaw: Math.atan2(-uz, ux),
      mat: 'concrete', faces, texel: 2, src: `${SRC}; El ${SLURRY.bottomEl} to ${SLURRY.topEl} (the user)`, tag: `slurry:wall:${k}`,
    });
  });
  notes.push(`slurry wall: ${data.wall.length} runs, El ${SLURRY.bottomEl}-${SLURRY.topEl}, 3'-0" thick (242.dxf)`);
  for (const [i, c] of data.towerB_perimeter_columns.entries()) {
    buildColumn(w, { id: `B${i}`, x: c.x, z: c.z, sx: c.sx, sz: c.sz, kind: 'perimeter' }, SLURRY.bottomEl, 310,
      `${SRC.replace('slurry wall, faces 3\'-0" apart', 'Tower B perimeter column at its drawn size')}; El 241 (bathtub floor, ASSUMED: no foundations yet) to El 310`, 'col:towerB:perimeter');
  }
  notes.push(`Tower B: ${data.towerB_perimeter_columns.length} perimeter columns (centre ${data.towerB_centre.join(', ')} ft from Tower A's)`);
  return { notes };
}
