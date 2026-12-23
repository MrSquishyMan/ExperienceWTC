// Tower A's columns and the named levels' framing alone (v2.11.1): what a check or a view of a level's steel needs, in a few seconds (the whole site: over a minute).
//   levels: 'F4,F5'; concrete: theirs too, and with STAIRS=1 the building's stairs (v2.11.4)
import { World } from '../../src/world/world';
import { buildCoreColumns } from '../../src/building/tower_a_columns';
import { buildUpperWall } from '../../src/building/upper_wall';
import { buildFraming } from '../../src/building/framing';
import { buildConcrete } from '../../src/building/concrete';
import { buildCatwalk } from '../../src/building/catwalk';
import { buildTowerA_extWall } from '../../src/building/tower_a_ext_wall';
import { buildPerimeterColumns, buildInteriorColumns } from '../../src/building/tower_a_columns';
import { buildPanStairs } from '../../src/building/pan_stair';
export function lightWorld(levels: string, concrete = false): World {
  const w = new World('Steel'), ls = levels.split(',') as ('B5' | 'B4' | 'B3' | 'B2' | 'B1' | 'F1' | 'F1I' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9')[];
  w.skip = (tag: string) => !/^(col|str|arch)/.test(tag);
  const low = /B\d|F1/.test(levels);                                   // (v2.12.6: the levels below Floor 2 stand on the lower wall too)
  if (low) { w.skip = (tag: string) => !/^(col|str|arch|brace|strut|spandrel|truss|corner)/.test(tag); buildTowerA_extWall(w); buildPerimeterColumns(w); buildInteriorColumns(w); }
  buildCoreColumns(w); buildUpperWall(w, 'A');
  for (const l of ls) buildFraming(w, l);
  if (concrete) for (const l of ls) if (l !== 'F9') buildConcrete(w, l);
  if (ls.includes('F7')) buildCatwalk(w);                                // v2.12.5
  if (concrete && process.env.STAIRS) buildPanStairs(w);
  return w;
}
