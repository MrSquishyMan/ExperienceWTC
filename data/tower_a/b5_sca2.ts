// TOWER A — B5 (Sub-Level 4) slab areas and the framing the Revit sheet S-A-3 does not carry.
// Read off the original SCA-2 (concrete plan, Sub-Level 4, El 253) and the user's two marked-up crops of it (v2.0.2), registered to
// the tower's coordinates by its columns (feet, tower centre = PA N4800.00 W10063.00; +x east, +z south).
//
// SCA-2 notes: 1. slab 4 1/2" except as shown; 3. reference El 242'-0"; 4. slab +13'-6" unless otherwise shown.
// The user (v2.0.2): inside the tower there is no full B5 slab: the main part at +13'-6" (the core), roofs over the fresh-air plenums
// lower (+12'-6", +10'-6", +8'-6", +7'-6").  A beam under a slab has its top 4" below the slab's top (+13'-2" under +13'-6").
//
// Areas are rectangles [x0, z0, x1, z1] whose edges are beam centre lines (or the inner face of the exterior wall: x -102.46 / z -102.46).

export interface SlabArea { name: string; top: number; rects: [number, number, number, number][]; src: string }

/** slab tops are relative to El 242'-0" */
export const B5_AREAS: SlabArea[] = [
  { name: 'core', top: 13.5, rects: [[-66.08, -42.63, 39.0, 42.61]], src: 'SCA-2 note 4: +13\'-6"; the core between its outer beam lines, west of the east plenums' },
  { name: 'west bays', top: 13.5, rects: [[-91.08, -20.0, -66.08, 20.0]], src: 'SCA-2: 18WF50 bays between the pipe posts (x -91.08) and the core, between the two A.C. shafts' },
  { name: 'plenum roof N', top: 12.5, rects: [[39.0, -42.63, 67.42, -17.08]], src: 'SCA-2 "Roof over plenum, top of slab El (+12\'-6")"; user markup' },
  { name: 'plenum roof S', top: 12.5, rects: [[39.0, 17.58, 67.42, 42.61]], src: 'SCA-2 "Roof over plenum, top of slab El (+12\'-6")"; user markup' },
  { name: 'plenum roof NE', top: 10.5, rects: [[67.42, -42.54, 88.87, -27.33]], src: 'SCA-2 "Roof over plenum, top of slab El (+10\'-6")"; beams 10WF29 (+10\'-2"); user markup' },
  { name: 'plenum roof SE', top: 8.5, rects: [[67.42, 27.37, 80.67, 40.0]], src: 'SCA-2 "Slab el. 8\'-6""; beams 8WF17 (+8\'-2"); user markup' },
  { name: 'plenum roof W', top: 7.5, rects: [[-102.46, -42.63, -91.35, 40.0]], src: 'SCA-2 8B13 (+7\'-2") at every exterior column, "Slab el. (+7\'-6")"; user markup "Roof over plenum +7\'-6""' },
  { name: 'plenum roof NW', top: 8.5, rects: [[-102.46, -102.46, -91.35, -42.63]], src: 'SCA-2 8B13 (+8\'-2"), "Slab el. (+8\'-6")"; user markup' },
  { name: 'NE corner', top: 11.0, rects: [[70.33, -102.46, 90.0, -93.75], [63.75, -102.46, 70.33, -97.67]], src: 'SCA-2 "Conc. el. (+11\'-0")"; beams +10\'-8" (S-A-3)' },
];

/** areas inside the tower with no B5 slab (open to B6 below), for the record and the checks */
export const B5_OPEN: { name: string; rect: [number, number, number, number]; src: string }[] = [
  { name: 'A.C. shaft N', rect: [-91.08, -42.63, -66.08, -20.0], src: 'SCA-2 shaft (X), "El. (+9\'-4")"' },
  { name: 'A.C. shaft S', rect: [-91.08, 20.0, -66.08, 42.61], src: 'SCA-2 shaft (X), "El. (+9\'-4")"' },
  { name: 'between the east plenum roofs', rect: [39.0, -17.08, 66.6, 17.58], src: 'SCA-2: no slab (columns 707, 708, 806, 807 stand free)' },
];

/** framing on SCA-2 that S-A-3 (user Revit) lacks: [x0, z0, x1, z1, size, top rel. El 242] */
export const B5_EXTRA_BEAMS: { x0: number; z0: number; x1: number; z1: number; size: string; top_rel: number; src: string }[] = (() => {
  const out: { x0: number; z0: number; x1: number; z1: number; size: string; top_rel: number; src: string }[] = [];
  // west plenum roofs: an 8B13 from the exterior wall at every column (S-A-3 has the one at z 40) to the 14WF30 at x -91.35
  for (let z = -90; z <= 30; z += 10) {
    const t = z < -42.63 ? 8 + 2 / 12 : 7 + 2 / 12;
    out.push({ x0: -101.71, z0: z, x1: -91.35, z1: z, size: '8B13', top_rel: t, src: `SCA-2 8B13 (${z < -42.63 ? '+8\'-2"' : '+7\'-2"'}) at the exterior column` });
  }
  // the 14WF30 carrying them along x -91.35: NW part +8'-2" (north wall to the step), W part +7'-2" between the pipe posts
  out.push({ x0: -91.35, z0: -103.58, x1: -91.35, z1: -42.63, size: '14WF30', top_rel: 8 + 2 / 12, src: 'SCA-2 14WF30 5912 (+8\'-2")' });
  for (const [a, b] of [[-42.63, -20], [-20, -10], [-10, 0], [0, 10], [10, 20], [20, 40]]) out.push({ x0: -91.35, z0: a, x1: -91.35, z1: b, size: '14WF30', top_rel: 7 + 2 / 12, src: 'SCA-2 14WF30 5910 (+7\'-2"), between the pipe posts' });
  // west bays (+13'-2"): 18WF50 from the pipe posts to the core's west girder, the bays' edge beam on the post line
  for (const z of [-20, -10, 0, 10, 20]) out.push({ x0: -91.08, z0: z, x1: -66.04, z1: z, size: '18WF50', top_rel: 13 + 2 / 12, src: 'SCA-2 18WF50 5914/5915' });
  for (const [a, b] of [[-20, -10], [-10, 0], [0, 10], [10, 20]]) out.push({ x0: -91.08, z0: a, x1: -91.08, z1: b, size: '14WF30', top_rel: 13 + 2 / 12, src: 'SCA-2 edge beam on the post line (size ASSUMED 14WF30)' });
  return out;
})();
