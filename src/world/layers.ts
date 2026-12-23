// Building layers (v2.0.22).  Every solid belongs to one layer, read off the front of its tag; the menu's Gameplay tab turns
// layers' visibility and the building systems' functionality on and off.
//   structural   always shown (columns, plates, the slurry wall, the ground: every tag without a layer prefix)
//                (v2.12.8: and the steel gratings, though their tags say 'arch:')
//   architectural tags 'arch:' (walls, finishes, doors, lighting fixtures: lighting stays architectural) and 'elev:' (elevators:
//                 their visibility is the architectural layer's; they have a functionality switch of their own)
//   mechanical   'mech:'  fans, chillers, ducts, chilled water and steam piping and units
//   plumbing     'plumb:' fixtures, domestic water / sanitary piping, sprinkler / fire standpipe risers and equipment, pumps
//   electrical   'elec:'  panels, conduit, MCCs, switchgear, pull boxes
//   fire alarm   'fa:'    fire alarm devices and panels (its own row: ASSUMED, the user listed the FA system with the others)
// A system can be shown without working, never the other way round: switching a function on shows its layer, hiding a layer
// switches its function off.
export type Layer = 'structural' | 'architectural' | 'mechanical' | 'plumbing' | 'electrical' | 'firealarm';
export type System = 'elevators' | 'mechanical' | 'plumbing' | 'electrical' | 'firealarm';

export const LAYERS: { id: Layer; name: string; note: string; system?: System }[] = [
  { id: 'structural', name: 'Structural', note: 'columns, trees, spandrels, trusses, slurry wall: always on' },
  { id: 'architectural', name: 'Architectural', note: 'walls, finishes, doors, lighting fixtures, elevator cars and doors' },
  { id: 'mechanical', name: 'Mechanical', note: 'fans, chillers, ducts, chilled water and steam units and piping', system: 'mechanical' },
  { id: 'plumbing', name: 'Plumbing', note: 'fixtures, domestic water and sanitary piping, sprinkler / standpipe risers, pumps', system: 'plumbing' },
  { id: 'electrical', name: 'Electrical', note: 'panels, conduit, MCCs, switchgear, pull boxes', system: 'electrical' },
  { id: 'firealarm', name: 'Fire alarm', note: 'FA panels and devices', system: 'firealarm' },
];
/** elevators: shown with the architectural layer, working on their own switch */
export const ELEVATORS = { system: 'elevators' as System, name: 'Elevators', note: 'shown with the architectural layer', layer: 'architectural' as Layer };

const PREFIX: [string, Layer][] = [['arch:', 'architectural'], ['elev:', 'architectural'], ['mech:', 'mechanical'], ['plumb:', 'plumbing'], ['elec:', 'electrical'], ['fa:', 'firealarm']];
/** v2.12.8 (the user: "you may leave steel grating in when architectural mode is off"): the gratings one walks on, with their bands and ledgers: B1's pump
 *  platform, B3's shaft, Floor 7's pipe shaft and the catwalks */
const GRATING = /^arch:\w+:(grating|catwalk)\b/;
export function layerOf(tag: string): Layer {
  if (GRATING.test(tag)) return 'structural';
  for (const [p, l] of PREFIX) if (tag.startsWith(p)) return l;
  return 'structural';
}
/** the layer a system's visibility follows */
export function layerOfSystem(s: System): Layer { return s === 'elevators' ? 'architectural' : s; }
