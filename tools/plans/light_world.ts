// Tower A's columns and the named levels' framing alone (v2.11.1): what a check or a view of a level's steel needs, in a few seconds (the whole site: over a minute).
//   levels: 'F4,F5'; concrete: theirs too, and with STAIRS=1 the building's stairs (v2.11.4)
import { World } from '../../src/world/world';
import { buildCoreColumns } from '../../src/building/tower_a_columns';
import { buildUpperWall } from '../../src/building/upper_wall';
import { buildFraming } from '../../src/building/framing';
import { buildConcrete } from '../../src/building/concrete';
import { buildCatwalk } from '../../src/building/catwalk';
import { buildPanStairs } from '../../src/building/pan_stair';
export function lightWorld(levels: string, concrete = false): World {
  const w = new World('Steel'), ls = levels.split(',') as ('F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8')[];
  w.skip = (tag: string) => !/^(col|str|arch)/.test(tag);
  buildCoreColumns(w); buildUpperWall(w, 'A');
  for (const l of ls) buildFraming(w, l);
  if (concrete) for (const l of ls) buildConcrete(w, l);
  if (ls.includes('F7')) buildCatwalk(w);                                // v2.12.5
  if (concrete && process.env.STAIRS) buildPanStairs(w);
  return w;
}
