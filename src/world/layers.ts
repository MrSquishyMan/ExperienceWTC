// Building layers (v2.0.22).  Every solid belongs to one layer, read off the front of its tag; the menu's Gameplay tab turns
// layers' visibility and the building systems' functionality on and off.
//   structural   the framing, always shown (steel, deck, gratings, the slurry wall, the ground: every tag without a layer prefix)
//                (v2.12.8: and the steel gratings, though their tags say 'arch:')
//   concrete     (v2.14.1, the user: "split structural layer into two visibility toggles: framing (always on) & concrete (togglable)"): the slabs, the
//                encasements, the pits and the foundations (RULES 77), told by CONCRETE below whatever their tags begin with
//   architectural tags 'arch:' (walls, curbs, ramps, raised floors, stairs, rails, finishes, doors, lighting fixtures) and 'elev:' (elevators:
//                 their visibility is the architectural layer's; they have a functionality switch of their own)
//   mechanical   'mech:'  fans, chillers, ducts, chilled water and steam piping and units
//   plumbing     'plumb:' fixtures, domestic water / sanitary piping, sprinkler / fire standpipe risers and equipment, pumps
//   electrical   'elec:'  panels, conduit, MCCs, switchgear, pull boxes
//   fire alarm   'fa:'    fire alarm devices and panels (its own row: ASSUMED, the user listed the FA system with the others)
// A system can be shown without working, never the other way round: switching a function on shows its layer, hiding a layer
// switches its function off.
export type Layer = 'structural' | 'concrete' | 'architectural' | 'mechanical' | 'plumbing' | 'electrical' | 'firealarm';
export type System = 'elevators' | 'mechanical' | 'plumbing' | 'electrical' | 'firealarm';

export const LAYERS: { id: Layer; name: string; note: string; system?: System }[] = [
  { id: 'structural', name: 'Structural: framing', note: 'the steel, the deck and gratings, the slurry wall and the ground: always on' },
  { id: 'concrete', name: 'Structural: concrete', note: 'floor slabs, encasements, elevator pits, foundations' },
  { id: 'architectural', name: 'Architectural', note: 'walls, curbs, ramps, stairs, railings, finishes, doors, lighting fixtures, elevator cars and doors' },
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
/** v2.14.1 (the user, RULES 77): structural concrete, whatever its tag begins with: slabs and what is cast with them, casings and encasements, the pits, the
 *  foundations.  Walls, curbs, ramps, raised finish floors (pad, fill) and stairs stay architectural */
const CONCRETE = /^arch:\w+:(band|bandweb|bank|beam|casing|colcase|collar|corner|downstand|edge|hh|ledge|over|slab|strip|wallbeam)(:|$)|^arch:\w+:pit(:(casing|floor|wall))?$|^arch:fdn:(casing|enc|gradebeam|pier|slab)(:|$)|^arch:path:(floor|slab)|^fdn:(condpit|elevpit|footing|grout|pp:(grout|pier)|retwall|rockanchor|strip|trench)(:|$)/;
/** the condensate pit's curb, rail and ladder, as every other floor's */
const FITTINGS = /^fdn:(curb|guard|ladder)(:|$)/;
export function layerOf(tag: string): Layer {
  if (GRATING.test(tag)) return 'structural';
  if (CONCRETE.test(tag)) return 'concrete';
  if (FITTINGS.test(tag)) return 'architectural';
  for (const [p, l] of PREFIX) if (tag.startsWith(p)) return l;
  return 'structural';
}
/** the layer a system's visibility follows */
export function layerOfSystem(s: System): Layer { return s === 'elevators' ? 'architectural' : s; }
