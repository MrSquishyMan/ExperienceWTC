// Material definitions (data): what each surface is, its texture and its real-world repeat size.
import type { V3 } from '../core/math';
import type { TexKind } from './texgen';
import type { ScanId } from './scans';

export interface MatDef {
  id: string;
  kind?: TexKind;
  /** v2.0.37: a scanned material (assets/scans) instead of a generated one; scale is then the scan's real size */
  scan?: ScanId;
  /** feet covered by one repeat of the texture */
  scale: number;
  /** v2.0.41: dirt spots laid on in world space (not repeating with the texture): amount 0..1 and the dirt's colour as a linear
   *  multiplier on the surface */
  dirt?: { amount: number; color: V3 };
  /** linear multiplier on the texture */
  tint?: V3;
  /** v2.1.13 (the user: concrete and block don't reflect, and they look flat): the texture's roughness remapped into [lo, hi]; the
   *  specular (sun highlight and sky reflection) scaled by `spec` (1 = a plain dielectric, F0 0.04); the normal map's relief by `bump` */
  rough?: [number, number];
  spec?: number;
  bump?: number;
  /** glass: transmission per channel (normal incidence) */
  glass?: V3;
  label: string;
}

/** matte masonry and concrete (v2.1.13): no sheen, the relief brought out */
const MATTE = { rough: [0.9, 1.0] as [number, number], spec: 0.15 };

export const MATS: MatDef[] = [
  // v2.1.13 (the user: too many concrete textures; floors and walls are the same smoothed concrete; only raw concrete, sidewalks,
  // encasements rough): two concrete surfaces in all, smooth (slab_trowel) and rough (concrete_rough); none of them reflects
  { id: 'concrete', scan: 'slab_trowel', scale: 2.5 / 0.3048, ...MATTE, bump: 1.4, label: 'cast-in-place concrete, smooth finish (walls; the floors\' concrete)' },
  { id: 'slab', scan: 'slab_trowel', scale: 2.5 / 0.3048, ...MATTE, bump: 1.4, label: 'concrete slab, smooth (steel trowel) finish' },
  { id: 'cmu', scan: 'cmu', scale: 2 / 0.3048, ...MATTE, bump: 2.2, label: 'concrete masonry units 8x8x16, running bond' },
  { id: 'paint', kind: 'paint', scale: 4, label: 'painted wall / ceiling' },
  // v2.0.37: scanned (Poly Haven, CC0; tools/materials/scan_import.py), each at its real size
  { id: 'steel_primer', scan: 'steel_primer', scale: 1 / 0.3048, label: 'structural steel, red oxide primer' },
  // (v2.1.13 restored, the user: the slurry wall keeps its own tan, aged scan; matte like the rest)
  { id: 'slurry', scan: 'concrete', scale: 2 / 0.3048, ...MATTE, label: 'slurry wall concrete (cast in slurry against the soil)',
    dirt: { amount: 0.9, color: [0.46, 0.37, 0.26] } },   // soil and bentonite stains (the user, v2.0.41: tan with dirty spots)
  { id: 'steel', kind: 'steel_mill', scale: 4, label: 'structural steel, mill scale' },
  { id: 'rock', scan: 'rock', scale: 2 / 0.3048, ...MATTE, bump: 1.6, label: 'Manhattan schist (bedrock)' },
  { id: 'fill', scan: 'fill', scale: 1.3 / 0.3048, ...MATTE, bump: 1.4, label: 'fill / soil' },
  { id: 'filter_stone', scan: 'filter_stone', scale: 2 / 0.3048, ...MATTE, bump: 1.6, label: 'filter stone (crushed stone under the slab on grade)' },
  // v2.1.2: the foundations' concrete (the user: more detail than the generated texture)
  { id: 'concrete_rough', scan: 'concrete_rough', scale: 1.23 / 0.3048, ...MATTE, bump: 1.8, label: 'cast-in-place concrete, unformed / screeded (footings, grout, encasements)' },
  { id: 'slab_trowel', scan: 'slab_trowel', scale: 2.5 / 0.3048, ...MATTE, bump: 1.4, label: 'slab on grade, steel trowel finish (B6)' },
  { id: 'plywood', kind: 'plywood', scale: 4, label: 'fir plywood' },
  { id: 'enamel', kind: 'enamel', scale: 2, label: 'white baked enamel (fixture housings)' },
  // v2.2.15: the iron stairs (the user: "typically painted yellow")
  { id: 'safety_yellow', kind: 'paint', scale: 2, ...MATTE, tint: [1.0, 0.80, 0.12], label: 'steel painted safety yellow, matte (iron stairs; the user, v2.2.16)' },
  { id: 'black_paint', kind: 'paint', scale: 2, ...MATTE, tint: [0.055, 0.055, 0.06], label: 'steel painted black, matte (iron stairs and rails in the elevator shafts; the user, v2.6.6)' },
  // v2.6.9: the condensate trenches' covers (A-AB-238 "checkered stl. pl."; the user: "diamond plated steel sheets")
  { id: 'checker_plate', kind: 'checker_plate', scale: 1, rough: [0.42, 0.8], spec: 0.8, bump: 1.3, label: 'checkered (diamond) steel floor plate, worn' },
  { id: 'hm_door', kind: 'hm_door', scale: 4, label: 'hollow metal door, grey' },
  // v2.4.4: the cavity walls' insulation (8-AB4-8.1 B-B "12" cavity wall"; the user: "4" CMU, 2" rigid insul, 6" CMU"): seen only at a wall's ends
  { id: 'rigid_insul', kind: 'paint', scale: 2, ...MATTE, tint: [0.72, 0.82, 0.92], label: 'rigid insulation board, 2" (extruded polystyrene, pale blue)' },
  // v2.1.9: the PATH tracks under Tower B (the user's photos)
  // (v2.1.15, the user: a little darker and greyer than the filter stone, not black, not a true grey)
  { id: 'ballast', scan: 'filter_stone', scale: 3 / 0.3048, ...MATTE, bump: 1.8, tint: [0.80, 0.80, 0.82], dirt: { amount: 0.4, color: [0.82, 0.82, 0.84] }, label: 'dustproof gravel fill (track ballast)' },
  { id: 'rail', kind: 'steel_mill', scale: 4, tint: [0.78, 0.52, 0.36], label: 'running rail, rusted' },
  { id: 'timber', kind: 'plywood', scale: 4, rough: [0.75, 0.95], spec: 0.4, tint: [0.42, 0.34, 0.27], label: 'creosoted timber (ties, cover boards)' },
  { id: 'porcelain', kind: 'enamel', scale: 2, tint: [0.55, 0.45, 0.36], label: 'porcelain insulator, brown glaze' },
  { id: 'glass', scale: 1, glass: [0.84, 0.87, 0.85], label: 'clear float glass 1/4"' },
];

