// TOWER A — B6 (Sub-Level 5, El 242'-0") concrete in the slab on grade: condensate pits, trenches, the elevator pit, the grade beam
// at the foot of the exterior columns.  Positions from the dimensions on SCA-1 (concrete plan, Sub-Level 5), sizes and depths from
// Drawing Book WTCI-1064-L (8-AB4-2.x encasement, 8-AB4-3.x condensate pit & trenches, 8-AB4-4.x elevator pits).
//
// SCA-1 / 8-AB4 dimension the plan from the exterior column reference lines: east-west figures are measured west from the EAST line,
// north-south figures north from the SOUTH line (both lines at 103.583 ft from the tower centre: col 705 at "99'-2"" = x 4.42,
// col 703 at "108'-6"" = z -4.92).  So x = 103.583 - dE, z = 103.583 - dS.
import type { R4 } from '../../src/gen/plan';

const REF = 103.583;
export const xE = (ft: number, inch = 0) => REF - (ft + inch / 12);
export const zS = (ft: number, inch = 0) => REF - (ft + inch / 12);

/** trench: 2'-2" clear (1'-1" each side of its centre line), 6" walls, 6" floor, 2'-1" deep below El 242 (8-AB4-3.2 sect. C-C) */
export const TRENCH = { half: 13 / 12, wall: 0.5, depth: 25 / 12, floor: 0.5 };
/** stub into a pit: the pit's opening is 2'-8" clear (8-AB4-3.1 detail A) */
const STUB_HALF = 16 / 12;

/** trench voids (clear inside), each as [x0, z0, x1, z1]; ends at a junction run on to the far side of the trench they meet */
const h = TRENCH.half;
export const TRENCH_VOIDS: { r: R4; src: string }[] = [
  // north system, to the north condensate pit
  { r: [xE(124, 7) - h, zS(181) - h, xE(79, 1) + h, zS(181) + h], src: 'SCA-1: trench on "181\'-0"", from "124\'-7"" to "79\'-1""' },
  { r: [xE(124, 7) - h, zS(181), xE(124, 7) + h, zS(165, 4) + h], src: 'SCA-1: trench on "124\'-7"" south to the branch on "165\'-4""' },
  { r: [xE(124, 7) - h - 3, zS(165, 4) - h, xE(124, 7), zS(165, 4) + h], src: 'SCA-1: branch on "165\'-4"", 3\'-0" west of the trench' },
  { r: [xE(79, 1) - h, zS(181), xE(79, 1) + h, zS(168) + h], src: 'SCA-1: trench on "79\'-1"" south to the branch on "168\'-0""' },
  { r: [xE(79, 1) - h - 19 / 12, zS(168) - h, xE(79, 1), zS(168) + h], src: 'SCA-1: branch on "168\'-0"", 1\'-7" west of the trench' },
  { r: [xE(91, 4) - STUB_HALF, zS(181) - 5 - 1 / 12, xE(91, 4) + STUB_HALF, zS(181)], src: 'SCA-1: stub on "91\'-4"" into the north pit (5\'-1" from the trench centre line to the pit, 8-AB4-3.1)' },
  // south system, to the south condensate pit
  { r: [xE(167, 7) - h, zS(27) - h, xE(83, 3) + h, zS(27) + h], src: 'SCA-1: trench on "27\'-0"", from "167\'-7"" to "83\'-3""' },
  { r: [xE(167, 7) - h, zS(48) - h, xE(167, 7) + h, zS(27)], src: 'SCA-1: trench on "167\'-7"" north to the head on "48\'-0""' },
  { r: [xE(167, 7) - h - 2, zS(48) - h, xE(167, 7) + h + 28 / 12, zS(48) + h], src: 'SCA-1: head on "48\'-0"", 2\'-0" west and 2\'-4" east of the trench' },
  { r: [xE(83, 3) - h, zS(48) - h, xE(83, 3) + h, zS(27)], src: 'SCA-1: trench on "83\'-3"" north to its head (head ASSUMED on "48\'-0"" as the west one)' },
  { r: [xE(83, 3) - h - 5.5, zS(48) - h, xE(83, 3) + h + 6, zS(48) + h], src: 'SCA-1: head, 5\'-6" west and 6\'-0" east of the trench' },
  { r: [xE(110, 4) - STUB_HALF, zS(27), xE(110, 4) + STUB_HALF, zS(27) + 40 / 12], src: 'SCA-1: stub on "110\'-4"" into the south pit (3\'-4")' },
];

/** condensate pits (8-AB4-3.1/3.2): 12'-9" x 8'-10" clear, 5'-7" deep, 1'-0" walls and floor, sump 1'-0" sq. x 1'-2" deep 2'-2" from two walls */
export const COND_PIT = { depth: 5 + 7 / 12, wall: 1, floor: 1, sumpDepth: 14 / 12 };
export const COND_PITS: { name: string; inner: R4; sump: R4; src: string }[] = [
  {
    name: 'N', inner: [xE(91, 4) - 16 / 12 - (3 + 11 / 12), zS(181) - 5 - 1 / 12 - (8 + 10 / 12), xE(91, 4) + 16 / 12 + (6 + 2 / 12), zS(181) - 5 - 1 / 12],
    sump: [0, 0, 0, 0], src: 'SCA-1: north pit, stub on "91\'-4"" (3\'-11" | 2\'-8" | 6\'-2"), 8\'-10" clear, 5\'-1" from the trench (mirror of 8-AB4-3.1 detail A)',
  },
  {
    name: 'S', inner: [xE(110, 4) - 16 / 12 - (3 + 11 / 12), zS(27) + 40 / 12, xE(110, 4) + 16 / 12 + (6 + 2 / 12), zS(27) + 40 / 12 + 8 + 10 / 12],
    sump: [0, 0, 0, 0], src: 'SCA-1: south pit, stub on "110\'-4"" (3\'-11" | 2\'-8" | 6\'-2"), 8\'-10" clear, 3\'-4" from the trench (8-AB4-3.1 detail A)',
  },
];
// sumps: 2'-2" from the west wall and from the wall away from the trench
for (const p of COND_PITS) {
  const [x0, z0, , z1] = p.inner, s = 26 / 12;
  p.sump = p.name === 'N' ? [x0 + s, z0 + s, x0 + s + 1, z0 + s + 1] : [x0 + s, z1 - s - 1, x0 + s + 1, z1 - s];
}

/** the elevator pit by columns 703 / 704 / 803 (8-AB4-4.1 detail A), floor El 227'-0" on a slab to El 225'-5" */
export const ELEV_PIT = {
  inner: [xE(116, 9), zS(107), xE(107, 3), zS(98, 1)] as R4,
  outer: [xE(116, 9) - 8 / 12, zS(107) - 14 / 12, xE(107, 3) + 8 / 12, zS(97, 1)] as R4,
  floorTop: 227, floorBot: 225.42,   // "225'-5\"±": the footings' top under it (S-A-1 225.42)
  sump: { c: [-4.85, -0.45] as [number, number], half: 0.75, top: 225 + 10 / 12 },   // 1'-6" dia. to El 225'-10" (position scaled off detail A)
  colEncase: ['703', '803'],   // "W.W.F. all around columns" in the pit's west wall
  colInPit: ['704'],           // stands in the pit's north-east corner, from the pit floor
  src: '8-AB4-4.1 detail A: walls 8" (W, E), 1\'-2" (N), 1\'-0" (S); clear 116\'-9" to 107\'-3" by 107\'-0" to 98\'-1"; floor El 227\'-0", slab bottom El 225\'-5"',
};

/** grade beam at the foot of the exterior columns (8-AB4-2.3 sect. D-D): 4'-0" each side of the column line, El 240'-8" to the slab top */
export const GRADE_BEAM = { half: 4, bot: 240 + 8 / 12, src: '8-AB4-2.3 sect. D-D: encasement to bracing at foot of exterior tower cols, 4\'-0" min. each side, bottom El 240\'-8"' };
