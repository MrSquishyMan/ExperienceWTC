// Generator: a column, one unbroken member from its start to its stop (the user, v2.0.6: vertical members meet start to stop),
// built from its plates at true size.
//   box columns (core, perimeter): two flange plates across the long sides, overhanging the two web plates by 3/4" at each corner
//     (the fillet welds' seat), plates 2" ASSUMED (the column schedules give 1 1/2" .. 5"); a cap plate where it stops
//   rolled columns (14WF intermediates, ~1'-2" square on S-A-1): flanges 1", web 5/8" ASSUMED; flanges across x (ASSUMED)
//   pipe posts: 4.0" OD, drawn as an octagon of plates (3 1/2" std pipe)
import { yOf } from '../core/units';
import { FACE, boxMinMax, type World } from '../world/world';

export interface ColDef { id: string; x: number; z: number; sx: number; sz: number; kind: string }
const LIP = 0.75 / 12, T = 2 / 12;

export function buildColumn(w: World, c: ColDef, y0: number, y1: number, src: string, tag: string, cap = true) {
  const Y = yOf;
  if (y1 - y0 < 0.01) return;
  const hx = c.sx / 2, hz = c.sz / 2;
  const B = (x0: number, z0: number, x1: number, z1: number, faces: number, part: string) =>
    w.solid({ ...boxMinMax([c.x + x0, Y(y0), c.z + z0], [c.x + x1, Y(y1), c.z + z1]), mat: 'steel_primer', faces, src, tag: tag + ':' + part });
  if (c.kind === 'intermediate') {
    // H section: flanges normal to x
    const tf = 1 / 12, tw = 0.625 / 12;
    B(-hx, -hz, -hx + tf, hz, FACE.ALL & ~(FACE.NY | FACE.PY), 'fl');
    B(hx - tf, -hz, hx, hz, FACE.ALL & ~(FACE.NY | FACE.PY), 'fl');
    B(-hx + tf, -tw / 2, hx - tf, tw / 2, FACE.PZ | FACE.NZ, 'web');
    if (cap) w.solid({ ...boxMinMax([c.x - hx, Y(y1), c.z - hz], [c.x + hx, Y(y1 + 0.5 / 12), c.z + hz]), mat: 'steel', faces: FACE.ALL & ~FACE.NY, src: src + '; cap plate 1/2" ASSUMED', tag: tag + ':cap' });
    return;
  }
  // box: flanges across the long sides
  const fx = c.sz >= c.sx;   // true: flanges normal to x (the long sides run along z)
  if (fx) {
    B(-hx, -hz, -hx + T, hz, FACE.NX | FACE.PZ | FACE.NZ, 'fl');
    B(hx - T, -hz, hx, hz, FACE.PX | FACE.PZ | FACE.NZ, 'fl');
    B(-hx + T, -hz + LIP, hx - T, -hz + LIP + T, FACE.NZ, 'web');
    B(-hx + T, hz - LIP - T, hx - T, hz - LIP, FACE.PZ, 'web');
  } else {
    B(-hx, -hz, hx, -hz + T, FACE.NZ | FACE.PX | FACE.NX, 'fl');
    B(-hx, hz - T, hx, hz, FACE.PZ | FACE.PX | FACE.NX, 'fl');
    B(-hx + LIP, -hz + T, -hx + LIP + T, hz - T, FACE.NX, 'web');
    B(hx - LIP - T, -hz + T, hx - LIP, hz - T, FACE.PX, 'web');
  }
  if (cap) w.solid({ ...boxMinMax([c.x - hx, Y(y1), c.z - hz], [c.x + hx, Y(y1 + 1 / 12), c.z + hz]), mat: 'steel', faces: FACE.ALL & ~FACE.NY, src: src + '; cap plate 1" ASSUMED (the column continues above: next zone)', tag: tag + ':cap' });
}
