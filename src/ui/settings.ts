// The player's settings (v2.0.22): kept in the browser (localStorage; a fresh set when it is unavailable), applied live where
// they can be, the rest on the next start.
import { LAYERS, layerOfSystem, type Layer, type System } from '../world/layers';

export interface Settings {
  // graphics
  renderScale: number;        // fraction of the device's pixel ratio (live)
  lightTexel: number;         // ft per light texel: the traced light and its shadows (applies when the world reloads)
  texSize: number;            // generated surface textures, px (applies on restart)
  fov: number;                // degrees, vertical (live)
  fullscreen: boolean;        // live (needs a click)
  autoExposure: boolean; exposureBias: number;   // live
  showInfo: boolean;          // the info overlay (live)
  // audio (0..1): kept for when sound arrives
  vol: { master: number; player: number; environment: number; building: number; experience: number };
  // controls
  sensitivity: number; invertY: boolean;
  // gameplay: layers shown, systems working
  visible: Record<Layer, boolean>;
  working: Record<System, boolean>;
}

export const DEFAULTS: Settings = {
  renderScale: 1, lightTexel: 0.25, texSize: 1024, fov: 62, fullscreen: false, autoExposure: true, exposureBias: 0, showInfo: true,
  vol: { master: 0.8, player: 0.8, environment: 0.8, building: 0.8, experience: 0.8 },
  sensitivity: 1, invertY: false,
  visible: { structural: true, architectural: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
  working: { elevators: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
};
const KEY = 'wtc.settings.v1';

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
/** a system can be visible without working, never working without being visible; structural is always shown */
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
export function resetSettings() { const d = JSON.parse(JSON.stringify(DEFAULTS)); Object.assign(settings, d); changed(); }
void LAYERS;
