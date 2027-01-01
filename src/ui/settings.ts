// The player's settings (v2.0.22): kept in the browser (localStorage; a fresh set when it is unavailable), applied live.
// v2.7.3: the browser build is the plain-colour viewer: the graphics settings (preset, resolution, shadows, light detail, textures, temporal
// AA, exposure, the dev-view switch) went with the lit renderer (tag v2.7.2); what is left: the display, audio, controls and the layers.
// Saved values of the removed settings are ignored when read.
import { LAYERS, layerOfSystem, type Layer, type System } from '../world/layers';

export interface Settings {
  // display
  fpsCap: number;             // v2.0.26: frames a second at most (0: the display's own rate); live
  fov: number;                // degrees, vertical (live)
  viewBob: number;            // v2.1.16: view bobbing while walking, 0 (off) .. 1 (live)
  fullscreen: boolean;        // live (needs a click)
  showInfo: boolean;          // the info overlay (live)
  // audio (0..1); v2.0.40: the interface's clicks, the first sounds
  vol: { master: number; interface: number; player: number; environment: number; building: number; experience: number };
  // controls
  walkSpeed: number;          // v2.1.17: ft/s walking, 2.3 (half the old 4.6) .. 8.8 (80% of the 11 ft/s run); default 5.3 (old + 15%) (live)
  sensitivity: number; invertY: boolean;
  // layers shown, systems working
  visible: Record<Layer, boolean>;
  working: Record<System, boolean>;
  /** v2.19.10: the places switched off under their layers (systems.ts: 'mechanical|Tower A/.../VS-S5-9'), as in the game; one takes all under it */
  hidden: string[];
  /** v2.22.10 (the user: "make functionality a toggle so i can briefly turn it on when needed"): the working equipment loaded with the floor; off whenever the page is opened */
  equipment: boolean;
}

export const DEFAULTS: Settings = {
  fpsCap: 60, fov: 62, viewBob: 0.5, fullscreen: false, showInfo: true,
  vol: { master: 0.8, interface: 0.8, player: 0.8, environment: 0.8, building: 0.8, experience: 0.8 },
  walkSpeed: 5.3, sensitivity: 1, invertY: false,
  visible: { site: true, structural: true, concrete: true, architectural: true, elevators: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
  working: { elevators: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
  hidden: [], equipment: false,
};
const KEY = 'wtc.settings.v2';   // v2.0.24: new quality levels (the v1 values were the old, lower ones)

function load(): Settings {
  const s: Settings = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return s;
    const o = JSON.parse(raw);
    for (const k of Object.keys(s) as (keyof Settings)[]) if (o[k] !== undefined && typeof o[k] === typeof s[k]) {
      if (typeof s[k] === 'object' && !Array.isArray(s[k])) Object.assign(s[k] as object, o[k]); else (s as unknown as Record<string, unknown>)[k] = o[k];
    }
  } catch { /* storage unavailable or damaged: defaults */ }
  s.equipment = false; return enforce(s);
}
/** a system can be visible without working, never working without being visible */
export function enforce(s: Settings): Settings {
  for (const sys of Object.keys(s.working) as System[]) if (!s.visible[layerOfSystem(sys)]) s.working[sys] = false;
  return s;
}
export const settings = load();
const subs = new Set<(s: Settings) => void>();
export function onSettings(f: (s: Settings) => void) { subs.add(f); }
export function changed() {
  enforce(settings);
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* not kept */ }
  for (const f of subs) f(settings);
}
/** (a layer switched on again: all of it, as in the game) */
export function setVisible(l: Layer, on: boolean) { if (on && !settings.visible[l]) unhide(l); settings.visible[l] = on; changed(); }
const unhide = (l: Layer) => { settings.hidden = settings.hidden.filter(h => !h.startsWith(`${l}|`)); };
/** v2.19.11: a layer and everything under it */
export function showAll(l: Layer) { unhide(l); settings.visible[l] = true; changed(); }
export function setEquipment(on: boolean) { settings.equipment = on; changed(); }
export function setWorking(sys: System, on: boolean) { settings.working[sys] = on; if (on) settings.visible[layerOfSystem(sys)] = true; changed(); }
const under = (own: string, h: string) => own === h || own.startsWith(h + '/');
/** v2.19.10: is what stands at this place (systems.ts ownOf) shown: its layer, and nothing over it switched off */
export function placeShown(own: string): boolean { const k = own.indexOf('|'); return settings.visible[(k < 0 ? own : own.slice(0, k)) as Layer] && !settings.hidden.some(h => under(own, h)); }
/** a place's own switch; on again out of a group that is off: the group comes on, all else under it stays off by its own switch (`all`: every place there is) */
export function setPlace(id: string, on: boolean, all: string[]) {
  const S = settings; if (!on) { S.hidden = [...S.hidden.filter(h => !under(h, id)), id]; return changed(); }
  const layer = id.slice(0, id.indexOf('|')) as Layer, whole = !S.visible[layer]; S.visible[layer] = true;
  const over = whole ? [`${layer}|`] : S.hidden.filter(h => under(id, h) && h !== id);
  if (over.length) for (const p of all) if (p.startsWith(`${layer}|`) && (whole || over.some(h => under(p, h))) && !under(p, id) && !S.hidden.some(h => h !== id && !over.includes(h) && under(p, h))) S.hidden.push(p);
  S.hidden = S.hidden.filter(h => !under(h, id) && !over.includes(h)); changed();
}
export function resetSettings() { Object.assign(settings, JSON.parse(JSON.stringify(DEFAULTS))); changed(); }
void LAYERS;
