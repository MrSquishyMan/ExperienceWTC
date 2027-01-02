// The building's systems under its layers (v2.18.5, the user's outline, HANDOFF §7): every solid's place in the visibility menu, read off its tag as its layer is (layers.ts).  A place is a path of
// names, 'Tower A/Ventilation & Air Conditioning/VS-S5-9/VS-S5-9A'; its layer is over it.  A layer's own switches stay as they were; only a discipline has a Function switch, none of these has.
import { layerOf, type Layer } from './layers';

const seen = new Map<string, string>();
const VAC = 'Ventilation & Air Conditioning', WET = 'Steam & Cooling Water', A = 'Tower A', B = 'Tower B', SUB = 'Subgrade';
/** a unit's name in a tag, its three-fold ones under one */
const unit = (t: string): string | null => { const m = /(?:^|[:_ ])((?:VS|ACS|ACR|E)-S5-(?:S?\d+)[A-C]?|T-S\d-\d+)(?![0-9])/.exec(t); if (!m) return null; const g = /^(.*\d)[A-C]$/.exec(m[1]); return g ? `${g[1]}/${m[1]}` : m[1]; };
const PIPES: [RegExp, string][] = [[/CHW[SR]-H/, 'High Zone Cooling Water'], [/CHW/, 'Low Zone Cooling Water'], [/HP[SR]|medium_pressure/, 'High Pressure Steam'], [/coil_pump/, 'Coil Pumps'], [/ACW[SR]|auxiliary_cooling/, 'Auxiliary Cooling Water'], [/LP[SR]|PRV|PD_of|steam|supply|return|trap|flash|drain|condensate|vent/i, 'Low Pressure Steam']];
/** which fan is on a riser of M-A-116 / M-A-117 (supply, return and ventilation "S7-n") */
const RISER: Record<string, string> = { 'IS 1': 'ACS-S5-2', 'IS 2': 'ACS-S5-2', 'IS 3': 'ACS-S5-5', 'IS 7': 'ACS-S5-5', 'IS 8': 'ACS-S5-1', 'IS 9': 'ACS-S5-1', 'IS 10': 'ACS-S5-1', 'IS 11': 'ACS-S5-5', 'IS 12': 'ACS-S5-5', 'IS 13': 'ACS-S5-3', 'IS 14': 'ACS-S5-5', 'IS 15': 'ACS-S5-5', 'IS 16': 'ACS-S5-1',
  /* (v2.23.4: down from the 7th floor's machine room: M-A-12, M-A-117) */ 'IS 20': 'Concourse West Windows (Floor 7)', 'IS 25': 'Concourse West Windows (Floor 7)',
  'RA 1': 'ACR-S5-2', 'RA 2': 'ACR-S5-2', 'RA 6': 'ACR-S5-5', 'RA 7': 'ACR-S5-1', 'RA 8': 'ACR-S5-5', 'RA 9': 'ACR-S5-5', 'RA 10': 'ACR-S5-3', 'RA 11': 'ACR-S5-1', 'VS 3': 'VS-S5-4', 'VS 5': 'VS-S5-4', 'VS 23': 'VS-S5-4', 'VS 24': 'VS-S5-4', 'VS 4': 'ACR-S5-2', 'VS 8': 'VS-S5-6', 'VS 9': 'VS-S5-6', 'VS 10': 'VS-S5-8' };
function mechanical(t: string): string {
  const kind = t.split(':')[1];
  if (kind === 'pipe') return `${A}/${WET}/${PIPES.find(([r]) => r.test(t.split(':')[2]))?.[1] ?? 'Other Piping'}`;
  if (kind === 'tank' || kind === 'condensate') return `${A}/${WET}/Low Pressure Steam`;
  // (v2.19.0, the user: PATH's units, S5-S#, under Subgrade; VS-S5-9's casing by itself, beside its three fans)
  if (/^mech:ahu:VS-S5-9A:/.test(t)) return `${A}/${VAC}/VS-S5-9/Casing`;
  if (/VS[-_ ]SL-1/.test(t)) return `${A}/${VAC}/VS-SL-1`;   // (v2.23.4: the garage's fresh air unit in B1's fan room)
  const u = unit(t); if (u) return `${/-S5-S\d/.test(u) ? SUB : A}/${VAC}/${u}`;
  // v2.22.11 (the user: "Find out what the Toilet Exhaust ducts and Other Equipment ducts connect to and properly label those labels. It's okay if the units themselves are not present yet, but they should be prepared for them"):
  //   M-A-117 rev 6, the riser diagram: TX S7-1 (shaft S7-27) and TX S7-1A (S7-28) come together over the concourse and go up shaft S7-51 to floor 7; M-A-20 rev 5, M-A-141 rev 12: there fan E-7-16, "toilet exhaust below 1st fl.", 10,195 cfm
  if (/^mech:duct:(TX_|toilet_exhaust)/.test(t)) return `${A}/${VAC}/E-7-16 (Toilet Exhaust, Floor 7)`;
  //   M-A-11 rev 7 names B2's own ducts by the riser they leave ("IS S7-10"): each goes under the fan on B6 that blows into or draws from that riser (M-A-116, M-A-117; b6_ducts.json, b2_ducts.json)
  { const m = /^mech:duct:(VS|IS|RA)_S7-(\d+)(?!\d)/.exec(t), f = m && RISER[`${m[1]} ${m[2]}`]; if (f) return `${A}/${VAC}/${f}`; if (m) throw new Error(`${t}: which fan is on this riser?`); }
  if (/^mech:duct:PATH_/.test(t)) return `${SUB}/${VAC}/PATH Exhaust`;   // (M-A-11 rev 7, section 284-1: from PATH's side up by column 239, out between 312 and 315: on no fan of the tower's)
  // (v2.20.15; and the transfer fans, T-S3-1 and B3's two, are units of their own: the user)
  if (/^mech:duct:(ceiling_)?transfer/.test(t)) return `${A}/${VAC}/Transfer Air`;   // (v2.21.3: from garage to garage, on no fan of the tower's)
  if (kind === 'ald') return `${A}/${VAC}/Dampers & Louvers`;
  if (kind === 'pump') return `${A}/${WET}/${/CP-S5/.test(t) ? 'Low Pressure Steam' : 'Coil Pumps'}`;
  return `${A}/Other Equipment`;
}
const ELEC: [RegExp, string][] = [[/^arch:light:exit/, 'Exit Signs'], [/^arch:light|:light\b/, 'Lighting'], [/:(mcc|sump)\b/, 'Motor Control Centres'], [/:(stand|filter|disconnect)\b/, 'Motor Disconnects'], [/:panel\b/, 'Panelboards'],
  [/:tcp\b/, 'Temperature Control Panels'], [/:feeder:PF-/, '13.8 kV Primary Feeders'], [/:(conduit|wireway|gutter|wire|bank|splice|pullbox|pull_p)\b/, 'Conduit & Wireways'], [/:(receptacle|switch)\b/, 'Switches & Receptacles']];
const FA: [RegExp, string][] = [[/:(detector|td)\b/, 'Detectors'], [/:(station|phone|pull)\b/, 'Stations & Phones'], [/:horn\b/, 'Horns'], [/:(conduit|wire|box)\b/, 'Conduit']];
const first = (L: [RegExp, string][], t: string, other: string) => L.find(([r]) => r.test(t))?.[1] ?? other;
const JOINT = /:(bolt|conn|clip|angle|stud|weld|fillet|splice|lug|butt|cover|head|nut|end|washer|anchor|shank)(:|$)/;
/** where a solid stands under its layer ('' : under the layer itself) */
export function systemOf(tag: string): string {
  switch (layerOf(tag) as Layer) {
    case 'structural': return /^arch:/.test(tag) ? 'Beams' : JOINT.test(tag) ? 'Connections' : /^(col|towerB)(:|$)|^str:(plz|wls)B?:|^fdn:(grillage|plate|anchor)/.test(tag) ? 'Columns' : 'Beams';
    case 'architectural': return /^arch:(door|sign)(:|$)|:gate(:|$)/.test(tag) ? 'Doors & Signs' : /:(stair|ladder|guard|rail|catwalk)(:|$)|^arch:stair(:|$)|^fdn:(guard|ladder)/.test(tag) ? 'Stairs, Ladders, Railings & Catwalks' : /louver|window|glass/.test(tag) ? 'Windows & Louvers' : 'Walls, Floors & Finishes';
    case 'mechanical': return mechanical(tag);
    case 'plumbing': return `${A}/${/:fsp:|standpipe/i.test(tag) ? 'Fire Standpipe' : /sprinkler/i.test(tag) ? 'Sprinklers' : /drain|sump|sanitary|waste|discharge|:buried:/i.test(tag) ? 'Drainage & Sump Pumps' : 'Domestic Water'}`;
    case 'electrical': return `${A}/${first(ELEC, tag, 'Other')}`;
    case 'firealarm': return `${A}/${first(FA, tag, 'Panels & Cabinets')}`;
    case 'elevators': { // (v2.20.18, the user: "CE = combination, PE = passenger, FE = freight")
      const m = /^elev:(?:fe|pit|b3pit)(\d+)/.exec(tag), n = m ? +m[1] : 0; if (!n) return A; const kind = /^elev:fe/.test(tag) ? 'F' : ({ 1: 'P', 2: 'P', 3: 'P', 4: 'P', 5: 'C', 6: 'C', 7: 'P', 8: 'P', 9: 'P', 10: 'P', 11: 'P', 12: 'P', 13: 'P', 14: 'P', 15: 'P', 16: 'P', 17: 'C', 18: 'P', 19: 'P', 20: 'P', 21: 'P', 22: 'P', 23: 'P', 24: 'P', 29: 'P', 30: 'P', 35: 'P', 36: 'P', 41: 'P', 42: 'P', 47: 'P', 48: 'F', 49: 'F', 50: 'F' } as Record<number, string>)[n]; if (!kind) throw new Error(`elevator ${n}: freight, combination or passenger?`);
      return `${A}/${{ C: 'Combination', P: 'Passenger', F: 'Freight' }[kind]}/${kind}.E. ${n}`; }
    default: return '';
  }
}
void B;
/** the name of the meshes (and of all else the game asks a switch for) of what has this tag: its layer, and a dash and its place's short name where it has one */
const codes = new Map<string, string>();
export const nameOf = (tag: string): string => {
  const own = ownOf(tag), [layer, path] = own.split('|'); if (!path) return layer;
  const code = path.split('/').map((p, i, a) => i === a.length - 1 ? p.replace(/[^A-Za-z0-9]/g, '') : p.replace(/[^A-Z0-9]/g, '')).join('_'), was = codes.get(`${layer}-${code}`);
  if (was !== undefined && was !== own) throw new Error(`two systems of one short name: ${was}, ${own}`); codes.set(`${layer}-${code}`, own); return `${layer}-${code}`;
};
/** the places met so far: the game's menu is made of them */
export const systemsMet = (): { name: string; layer: string; path: string }[] => [...codes].map(([name, own]) => { const [layer, path] = own.split('|'); return { name, layer, path }; }).sort((a, b) => a.layer.localeCompare(b.layer) || a.path.localeCompare(b.path, 'en', { numeric: true }));
/** v2.19.11: a layer's places as a list that unfolds: a group before what is under it, numbers in their order; `over`: the groups it stands under */
export function placeTree(layer: Layer, all: string[]): { id: string; name: string; depth: number; group: boolean; over: string[] }[] {
  const nodes = new Map<string, string[]>(), groups = new Set<string>(); for (const p of all) if (p.startsWith(`${layer}|`)) { const W = p.slice(layer.length + 1).split('/'); W.forEach((_, k) => { const id = `${layer}|${W.slice(0, k + 1).join('/')}`; nodes.set(id, W.slice(0, k + 1)); if (k + 1 < W.length) groups.add(id); }); }
  return [...nodes].sort(([, a], [, b]) => { for (let k = 0; k < Math.min(a.length, b.length); k++) { const c = a[k].localeCompare(b[k], 'en', { numeric: true }); if (c) return c; } return a.length - b.length; })
    .map(([id, W]) => ({ id, name: W[W.length - 1], depth: W.length - 1, group: groups.has(id), over: W.slice(0, -1).map((_, k) => `${layer}|${W.slice(0, k + 1).join('/')}`) }));
}
/** its layer and its place under it, as one word: two solids with the same one are shown and hidden together */
export const ownOf = (tag: string): string => { let v = seen.get(tag); if (v === undefined) seen.set(tag, (v = `${layerOf(tag)}|${systemOf(tag)}`)); return v; };
