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
}

export const DEFAULTS: Settings = {
  fpsCap: 60, fov: 62, viewBob: 0.5, fullscreen: false, showInfo: true,
  vol: { master: 0.8, interface: 0.8, player: 0.8, environment: 0.8, building: 0.8, experience: 0.8 },
  walkSpeed: 5.3, sensitivity: 1, invertY: false,
  visible: { structural: true, concrete: true, architectural: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
  working: { elevators: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
};
const KEY = 'wtc.settings.v2';   // v2.0.24: new quality levels (the v1 values were the old, lower ones)

function load(): Settings {
  const s: Settings = JSON.parse(JSON.stringify(DEFAULTS));
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return s;
    const o = JSON.parse(raw);
    for (const k of Object.keys(s) as (keyof Settings)[]) if (o[k] !== undefined && typeof o[k] === typeof s[k]) {
      if (typeof s[k] === 'object') Object.assign(s[k] as object, o[k]); else (s as unknown as Record<string, unknown>)[k] = o[k];
    }
  } catch { /* storage unavailable or damaged: defaults */ }
  return enforce(s);
}
/** a system can be visible without working, never working without being visible; the framing (structural) is always shown */
export function enforce(s: Settings): Settings {
  s.visible.structural = true;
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
export function setVisible(l: Layer, on: boolean) { if (l === 'structural') return; settings.visible[l] = on; changed(); }
export function setWorking(sys: System, on: boolean) { settings.working[sys] = on; if (on) settings.visible[layerOfSystem(sys)] = true; changed(); }
export function resetSettings() { Object.assign(settings, JSON.parse(JSON.stringify(DEFAULTS))); changed(); }
void LAYERS;
