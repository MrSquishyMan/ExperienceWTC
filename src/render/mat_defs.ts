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
  /** glass: transmission per channel (normal incidence) */
  glass?: V3;
  label: string;
}

export const MATS: MatDef[] = [
  // v2.1.12 (the user: the walls' textures need drastic improvement): scanned formed concrete and concrete block
  { id: 'concrete', scan: 'concrete_formed', scale: 1.805 / 0.3048, label: 'cast-in-place concrete (formed: form joints, tie holes)' },
  { id: 'slab', kind: 'concrete_slab', scale: 10, label: 'concrete slab, steel trowel finish' },
  { id: 'cmu', scan: 'cmu', scale: 2 / 0.3048, label: 'concrete masonry units 8x8x16, running bond' },
  { id: 'paint', kind: 'paint', scale: 4, label: 'painted wall / ceiling' },
  // v2.0.37: scanned (Poly Haven, CC0; tools/materials/scan_import.py), each at its real size
  { id: 'steel_primer', scan: 'steel_primer', scale: 1 / 0.3048, label: 'structural steel, red oxide primer' },
  { id: 'slurry', scan: 'concrete', scale: 2 / 0.3048, label: 'slurry wall concrete (cast in slurry against the soil)',
    dirt: { amount: 0.9, color: [0.46, 0.37, 0.26] } },   // soil and bentonite stains (the user, v2.0.41: tan with dirty spots)
  { id: 'steel', kind: 'steel_mill', scale: 4, label: 'structural steel, mill scale' },
  { id: 'rock', scan: 'rock', scale: 2 / 0.3048, label: 'Manhattan schist (bedrock)' },
  { id: 'fill', scan: 'fill', scale: 1.3 / 0.3048, label: 'fill / soil' },
  { id: 'filter_stone', scan: 'filter_stone', scale: 2 / 0.3048, label: 'filter stone (crushed stone under the slab on grade)' },
  // v2.1.2: the foundations' concrete (the user: more detail than the generated texture)
  { id: 'concrete_rough', scan: 'concrete_rough', scale: 1.23 / 0.3048, label: 'cast-in-place concrete, unformed / screeded (footings, grout, encasements)' },
  { id: 'slab_trowel', scan: 'slab_trowel', scale: 2.5 / 0.3048, label: 'slab on grade, steel trowel finish (B6)' },
  { id: 'plywood', kind: 'plywood', scale: 4, label: 'fir plywood' },
  { id: 'enamel', kind: 'enamel', scale: 2, label: 'white baked enamel (fixture housings)' },
  { id: 'hm_door', kind: 'hm_door', scale: 4, label: 'hollow metal door, grey' },
  // v2.1.9: the PATH tracks under Tower B (the user's photos)
  { id: 'ballast', scan: 'filter_stone', scale: 3 / 0.3048, tint: [1.08, 1.06, 1.02], dirt: { amount: 0.5, color: [0.8, 0.78, 0.74] }, label: 'dustproof gravel fill (track ballast)' },
  { id: 'rail', kind: 'steel_mill', scale: 4, tint: [0.78, 0.52, 0.36], label: 'running rail, rusted' },
  { id: 'timber', kind: 'plywood', scale: 4, tint: [0.42, 0.34, 0.27], label: 'creosoted timber (ties, cover boards)' },
  { id: 'porcelain', kind: 'enamel', scale: 2, tint: [0.55, 0.45, 0.36], label: 'porcelain insulator, brown glaze' },
  { id: 'glass', scale: 1, glass: [0.84, 0.87, 0.85], label: 'clear float glass 1/4"' },
];

