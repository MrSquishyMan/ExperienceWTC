// Material definitions (data): what each surface is, its texture and its real-world repeat size.
import type { V3 } from '../core/math';
import type { TexKind } from './texgen';

export interface MatDef {
  id: string;
  kind?: TexKind;
  /** feet covered by one repeat of the texture */
  scale: number;
  /** linear multiplier on the texture */
  tint?: V3;
  /** glass: transmission per channel (normal incidence) */
  glass?: V3;
  label: string;
}

export const MATS: MatDef[] = [
  { id: 'concrete', kind: 'concrete_cip', scale: 8, label: 'cast-in-place concrete (plywood forms)' },
  { id: 'slab', kind: 'concrete_slab', scale: 10, label: 'concrete slab, steel trowel finish' },
  { id: 'cmu', kind: 'cmu', scale: 4, label: 'concrete masonry units 8x8x16' },
  { id: 'paint', kind: 'paint', scale: 4, label: 'painted wall / ceiling' },
  { id: 'steel_primer', kind: 'steel_primer', scale: 4, label: 'structural steel, red oxide primer' },
  { id: 'steel', kind: 'steel_mill', scale: 4, label: 'structural steel, mill scale' },
  { id: 'rock', kind: 'rock_schist', scale: 12, label: 'Manhattan schist (bedrock)' },
  { id: 'fill', kind: 'soil_fill', scale: 6, label: 'fill / soil' },
  { id: 'plywood', kind: 'plywood', scale: 4, label: 'fir plywood' },
  { id: 'enamel', kind: 'enamel', scale: 2, label: 'white baked enamel (fixture housings)' },
  { id: 'hm_door', kind: 'hm_door', scale: 4, label: 'hollow metal door, grey' },
  { id: 'glass', scale: 1, glass: [0.84, 0.87, 0.85], label: 'clear float glass 1/4"' },
];

