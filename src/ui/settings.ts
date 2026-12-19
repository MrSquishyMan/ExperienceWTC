// The player's settings (v2.0.22): kept in the browser (localStorage; a fresh set when it is unavailable), applied live where
// they can be, the rest on the next start.
import { LAYERS, layerOfSystem, type Layer, type System } from '../world/layers';

export interface Settings {
  // graphics
  preset: Preset;             // v2.0.24: the quality preset these values came from ('custom' once one is changed by hand)
  renderScale: number;        // fraction of the device's pixel ratio (live)
  shadows: number;            // the sun's shadow maps: 0 off (the sun from the traced lightmap), 1 low .. 4 ultra (live)
  lightTexel: number;         // ft per light texel: the traced light (applies when the level reloads: Apply)
  texSize: number;            // generated surface textures, px (applies when the level reloads: Apply)
  fpsCap: number;             // v2.0.26: frames a second at most (0: the display's own rate); live
  lightSettle: number;        // sweeps of the long average before the light engine sleeps (0: never); live
  taa: boolean;               // temporal anti-aliasing (smooths thin edges; lets resolution below 100% stay sharp); live
  detailDist: number;         // ft: small plates (under 1 ft) drawn within this distance (0: always); live
  fov: number;                // degrees, vertical (live)
  viewBob: number;            // v2.1.16: view bobbing while walking, 0 (off) .. 1 (live)
  walkSpeed: number;          // v2.1.17: ft/s walking, 2.3 (half the old 4.6) .. 8.8 (80% of the 11 ft/s run); default 5.3 (old + 15%) (live)
  fullscreen: boolean;        // live (needs a click)
  autoExposure: boolean; exposureBias: number;   // live
  showInfo: boolean;          // the info overlay (live)
  // audio (0..1); v2.0.40: the interface's clicks, the first sounds
  vol: { master: number; interface: number; player: number; environment: number; building: number; experience: number };
  // controls
  sensitivity: number; invertY: boolean;
  // gameplay: layers shown, systems working
  devMode: boolean;           // v2.6.2: the dev view (flat colours, no light) instead of the live one; chosen on the main menu only, used when the level loads
  visible: Record<Layer, boolean>;
  working: Record<System, boolean>;
}

export type Preset = 'battery' | 'low' | 'medium' | 'high' | 'ultra' | 'custom';
/** the quality presets (v2.0.24): every level above the old ones (the old High: 1024 px textures, light only from the lightmap) */
export const PRESETS: Record<Exclude<Preset, 'custom'>, Pick<Settings, 'renderScale' | 'shadows' | 'lightTexel' | 'texSize' | 'fpsCap' | 'lightSettle' | 'taa' | 'detailDist'>> = {
  // v2.0.26 Battery: High's look at lower cost for a laptop on its battery (30 fps, 75% resolution made up by the temporal AA)
  battery: { renderScale: 0.75, shadows: 2, lightTexel: 0.5, texSize: 2048, fpsCap: 30, lightSettle: 128, taa: true, detailDist: 150 },
  low: { renderScale: 0.75, shadows: 1, lightTexel: 0.5, texSize: 1024, fpsCap: 60, lightSettle: 64, taa: true, detailDist: 150 },
  medium: { renderScale: 1, shadows: 2, lightTexel: 0.5, texSize: 2048, fpsCap: 60, lightSettle: 128, taa: true, detailDist: 250 },
  high: { renderScale: 1, shadows: 3, lightTexel: 0.25, texSize: 2048, fpsCap: 60, lightSettle: 256, taa: true, detailDist: 400 },
  ultra: { renderScale: 1, shadows: 4, lightTexel: 0.125, texSize: 4096, fpsCap: 0, lightSettle: 1024, taa: true, detailDist: 0 },
};
/** shadow map size and cascades per level */
export const SHADOWS = [null, { size: 1024, cascades: 2 }, { size: 2048, cascades: 3 }, { size: 2048, cascades: 4 }, { size: 4096, cascades: 4 }] as const;
export function applyPreset(p: Exclude<Preset, 'custom'>) { Object.assign(settings, PRESETS[p]); settings.preset = p; changed(); }

export const DEFAULTS: Settings = {
  preset: 'high', renderScale: 1, shadows: 3, lightTexel: 0.25, texSize: 2048, fpsCap: 60, lightSettle: 256, taa: true, detailDist: 400, fov: 62, viewBob: 0.5, walkSpeed: 5.3, fullscreen: false, autoExposure: true, exposureBias: 0, showInfo: true,
  vol: { master: 0.8, interface: 0.8, player: 0.8, environment: 0.8, building: 0.8, experience: 0.8 },
  sensitivity: 1, invertY: false,
  devMode: false,
  visible: { structural: true, architectural: true, mechanical: true, plumbing: true, electrical: true, firealarm: true },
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
/** (the dev view is no preference: Defaults leaves it as it is, so it cannot change during a walk) */
export function resetSettings() { const d = JSON.parse(JSON.stringify(DEFAULTS)); d.devMode = settings.devMode; Object.assign(settings, d); changed(); }
void LAYERS;
