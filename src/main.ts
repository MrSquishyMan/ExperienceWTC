// 1 WTC rebuild — entry point.  Boots the renderer (WebGPU, falling back to WebGL2), the material library, the world, the traced
// light engine (GPU compute, or worker threads on the processor), the player and the HUD.
import * as THREE from 'three/webgpu';
import { texture, renderOutput, pass, mrt, output, velocity, fog, positionWorld, cameraPosition, normalize, vec3, exp, sub, equirectUV } from 'three/tsl';
import { taau } from 'three/examples/jsm/tsl/display/TAAUNode.js';
import { shoot, photoSize } from './render/photo';
import { MaterialLib } from './render/materials';
import { buildMeshes, placeMesh, type Built } from './render/mesher';
import { prepareLight, chartTexelAt, type LightScene } from './light/prepare';
import { GpuLight, CpuLight, setSettleSweeps, type LightEngine } from './light/engine';
import { setFlagMask, makeUni, dynFloats, writeDyn } from './light/engine_shared';
import { CpuKernel, resolveCpu } from './light/kernel_cpu';
import { Player } from './engine/player';
import { Input } from './engine/input';
import { buildLab } from './scenes/lab';
import { buildSite, SITE_EXTENT, gradeEl } from './scenes/site';
import { yOf } from './core/units';
import { placeDoor, type Door } from './gen/door';
import type { World } from './world/world';
import { elOf, fmtFt } from './core/units';
import { FLOORS, FLOOR_EL, floorName } from '../data/floors';
import type { V3 } from './core/math';
import { Menu } from './ui/menu';
import { footstep } from './ui/sound';
import { settings, onSettings, changed as changedSettings, SHADOWS } from './ui/settings';
import { CachedCSMShadowNode } from './render/csm_cached';
import { Diag, Series, BENCH_STOPS, BENCH_HOLD, BENCH_MOVE, benchText, newParts, PARTS, type BenchRow, type Parts } from './ui/diag';
import { setSunDrawn } from './light/engine_shared';
import { layerOf, type Layer } from './world/layers';
import { buildDevMeshes, NoLight, DEV_SKY, DEV_KEY } from './render/dev_view';
import { decodeBaked } from './world/cull_baked';
import bakedCullTxt from 'baked:cull';

const Q = new URLSearchParams(location.search);
const loadEl = document.getElementById('load')!, barEl = loadEl.querySelector('i') as HTMLElement, msgEl = loadEl.querySelector('.s') as HTMLElement;
const hud = document.getElementById('hud')!, help = document.getElementById('help')!, cross = document.getElementById('cross')!;
const say = (f: number, s: string) => { barEl.style.width = `${Math.round(f * 100)}%`; msgEl.textContent = s; };

interface App {
  renderer: THREE.WebGPURenderer; gpu: boolean; lib: MaterialLib; scene: THREE.Scene; cam: THREE.PerspectiveCamera; input: Input;
  world?: World; ls?: LightScene; light?: LightEngine; built?: Built; player?: Player; doors: Door[]; sceneName: string;
  offscreen: boolean;
  autoExp: boolean; expBias: number; expTarget: number; meterRT: THREE.RenderTarget; metering: boolean; frames: number; fps: number;
  /** v2.0.22: 'menu' (the main menu, the camera circling the site), 'play' (walking), 'pause' (the pause menu over the frozen walk) */
  state: 'menu' | 'play' | 'pause'; menu?: Menu; orbit: number;
  /** v2.0.23: Tab frees the mouse without pausing (the walk goes on; a click on the view takes the pointer back) */
  freeMouse: boolean;
  /** v2.0.24: the level to load when Explore is chosen; what the loaded one was built with; loading now */
  want: 'lab' | 'site'; builtWith?: { lightTexel: number; texSize: number; layers: string; dev: boolean }; /** v2.6.2: the loaded level is the dev view */ dev: boolean; layersPresent?: Set<Layer>; loading: boolean;
  /** v2.0.26: the temporal AA / upscaling pipeline (null: plain rendering); the render scale it was built at */
  post?: THREE.RenderPipeline; postScale?: number; taa?: boolean;
  /** v2.0.27: measurements (frame times, GPU time, counts) and the benchmark run, when one is going */
  diag: Diag; bench?: { i: number; t: number; ts?: number; rows: BenchRow[]; phase: 'still' | 'moving'; cpu: Series; iv: Series; gpu: number[]; drawn: number; loops: number; t0: number;
    /** v2.7.1: the CPU's parts, the light's GPU time per batch (sampled per frame), the texels traced when the phase began */
    parts: Parts; lgpu: number[]; traced0: number; sweeps0: number };
  loadMs?: Record<string, number>; settleT0?: number;
  /** v2.7.1: the JS heap (MB) after each loading step; the drawn geometry's and the surface textures' memory (bytes) */
  loadHeap?: Record<string, number>; geoBytes?: number; texBytes?: number;
  /** v2.0.38: the raw screenshot (P): waiting for the light to settle, or being taken (the walk holds) */
  photo?: { phase: 'wait' | 'shoot'; t0: number };
  /** the sun as a light (drawn with shadow maps): its irradiance per unit exposure (luminance) and colour */
  sun?: THREE.DirectionalLight; sunLum: number; shadowsAt: number;
}

/** atlas rows the GPU can hold: every per-texel buffer (rgba32f, 16 bytes a texel) must fit one storage binding */
function atlasRowsFor(app: App): number {
  const dev = (app.renderer.backend as unknown as { device?: GPUDevice }).device;
  const lim = dev ? dev.limits.maxStorageBufferBindingSize : 134217728;
  return Math.max(512, Math.min(8192, Math.floor(lim / 16 / 4096 / 4) * 4));
}

async function boot() {
  if (Q.has('lf')) setFlagMask(Number(Q.get('lf')));
  say(0.02, 'starting the renderer');
  const forceGL = Q.has('gl');
  // ask for the adapter's larger storage-buffer limits (the light atlas of a whole level outgrows the 128 MB default)
  let requiredLimits: Record<string, number> | undefined;
  if (!forceGL && navigator.gpu) {
    const ad = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (ad) requiredLimits = { maxStorageBufferBindingSize: Math.min(ad.limits.maxStorageBufferBindingSize, 1 << 30), maxBufferSize: Math.min(ad.limits.maxBufferSize, 1 << 30) };
  }
  const renderer = new THREE.WebGPURenderer({ antialias: !settings.taa, trackTimestamp: true, forceWebGL: forceGL, powerPreference: 'high-performance', requiredLimits } as ConstructorParameters<typeof THREE.WebGPURenderer>[0]);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * settings.renderScale); renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;   // the sun (v2.0.24)
  document.body.prepend(renderer.domElement);
  await renderer.init();
  const backend = renderer.backend as unknown as { isWebGPUBackend?: boolean; device?: GPUDevice };
  const gpu = !!backend.isWebGPUBackend;
  if (gpu && backend.device) void backend.device.lost.then(i => console.error('GPU device lost: ' + i.reason + ' ' + i.message));
  if (gpu && backend.device) backend.device.addEventListener('uncapturederror', (e: Event) => console.error('GPU error: ' + (e as GPUUncapturedErrorEvent).error.message));
  const cam = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.1, 260000);   // v2.0.41: far ground to the horizon (was 6000)
  const scene = new THREE.Scene();
  const lib = new MaterialLib();
  const app: App = {
    renderer, gpu, lib, scene, cam, input: new Input(renderer.domElement), doors: [], sceneName: '',
    offscreen: Q.has('offscreen'),
    autoExp: !Q.has('fixedexp') && settings.autoExposure, expBias: settings.exposureBias, expTarget: 0.05, state: 'play', orbit: 0, freeMouse: false, meterRT: new THREE.RenderTarget(48, 27, { type: THREE.HalfFloatType, depthBuffer: true }), metering: false, frames: 0, fps: 0,
    want: Q.get('scene') === 'lab' ? 'lab' : 'site', loading: false, dev: false, sunLum: 0, shadowsAt: -1, diag: new Diag(),
  };
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  // v2.0.24: opening the page starts the engines only (renderer, input, menus); a level loads when it is chosen (Explore). QA runs
  // (?offscreen), ?nomenu and the lab without ?menu load their level at once, as before.
  const menus = !app.offscreen && !Q.has('nomenu') && (app.want === 'site' || Q.has('menu'));
  if (!menus) { await loadScene(app, app.want); loadEl.style.display = 'none'; }
  else {
    loadEl.style.display = 'none';
    app.menu = new Menu({
      gpu: app.gpu,
      explore: () => { void explore(app); },
      resume: () => play(app),
      mainMenu: () => { app.state = 'menu'; app.menu!.showMain(); applyUi(app); },
      reloadWorld: () => { void reloadLevel(app); },
      pending: () => pendingReload(app),
    });
    app.state = 'menu'; app.menu.showMain();
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) { app.freeMouse = false; return; }
      if (app.freeMouse) return;   // let go on purpose (Tab): keep walking
      if (app.state === 'play' && !app.input.touch) { app.state = 'pause'; app.menu!.showPause(); applyUi(app); }
    });
  }
  onSettings(() => applySettings(app));
  applySettings(app);
  let last = performance.now(), fpsT = last, fpsN = 0, rafLast = last, vsync = 1000 / 60, nextAt = 0;
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    vsync += (Math.min(50, now - rafLast) - vsync) * 0.05; rafLast = now;   // the display's refresh interval, measured
    // v2.0.26: nothing at all while the page is hidden, or unfocused outside the walk; the frame cap (the display's rate otherwise)
    if (!app.offscreen && (document.hidden || (!document.hasFocus() && app.state !== 'play'))) return;
    const cap = Q.has('fps') ? Number(Q.get('fps')) : settings.fpsCap;
    // v2.0.36: the cap keeps its average rate on any display: frames are due on a fixed beat and one is drawn at the refresh nearest
    // its due time (half a refresh early at most).  The old rule (2 ms early at most) drew every third refresh on a 165 Hz display:
    // 55 fps for a cap of 60, 27.5 for 30 (the user's v2.0.35 benchmark)
    if (cap > 0 && !app.offscreen) {
      const P = 1000 / cap;
      if (now < nextAt - vsync / 2) return;
      nextAt = now - nextAt > P ? now + P : nextAt + P;
    }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    fpsN++; if (now - fpsT > 500) { app.fps = (fpsN * 1000) / (now - fpsT); fpsT = now; fpsN = 0; }
    app.diag.loops++;
    frame(app, dt);
    app.diag.cpu.add(performance.now() - now); app.bench?.cpu.add(performance.now() - now); app.diag.commit(app.bench?.parts);
    diagTick(app);
  });
  (window as unknown as { __WTC: unknown }).__WTC = qaHook(app);
}

/** the dev view asked for: the menu's setting, or ?dev */
const devWanted = () => Q.has('dev') || settings.devMode;
async function loadScene(app: App, name: 'lab' | 'site', keepView = false) {
  app.loading = true; app.dev = devWanted(); const dev = app.dev;
  app.renderer.toneMapping = dev ? THREE.NoToneMapping : THREE.AgXToneMapping; app.scene.background = dev ? new THREE.Color(DEV_SKY) : null;
  app.cam.near = dev ? 0.25 : 0.1; app.cam.far = dev ? 8000 : 260000; app.cam.updateProjectionMatrix();   // (the live view's ground runs to the horizon) loadEl.style.display = 'flex';
  const was = keepView && app.player && app.sceneName === name ? { p: [...app.player.p] as V3, yaw: app.player.yaw, pitch: app.player.pitch, god: app.player.god } : null;
  if (app.light) app.light.dispose();
  if (app.built) { app.scene.remove(app.built.group); app.built.group.traverse(o => { (o as THREE.Mesh).geometry?.dispose(); }); app.built = undefined; }
  if (app.sun) { app.sun.shadow?.dispose(); app.sun = undefined; }
  app.scene.clear(); app.scene.fogNode = null;
  app.lib.clearMaterials();
  const ms: Record<string, number> = {}, heap: Record<string, number> = {}; let tp = performance.now();
  const lap = (k: string) => {
    const t = performance.now(); ms[k] = t - tp; tp = t;
    const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory; if (m) heap[k.split(' ')[0]] = m.usedJSHeapSize / 1048576;   // v2.7.1
  };
  // the surface textures: generated for this quality (kept while it stays the same)
  const texSize = Number(Q.get('tex') || (app.gpu ? settings.texSize : Math.min(1024, settings.texSize)));
  const texNow = !dev && app.lib.size !== texSize;
  if (texNow) {
    say(0.02, 'generating surface textures');
    await app.lib.load(texSize, Math.max(1, (navigator.hardwareConcurrency || 2) - 1), (f, l) => say(0.02 + f * 0.5, `texture (${texSize} px): ${l}`));
  }
  lap(dev ? 'textures (none)' : !texNow ? 'textures (kept)' : app.lib.hits ? `textures (${app.lib.hits} cached)` : 'textures'); say(0.55, `building the world: ${name}`);
  await new Promise(r => setTimeout(r, 0));
  let world: World; let doors: Door[] = [];
  if (name === 'lab') { const L = buildLab({ sky: !Q.has('nosky') }); world = L.world; doors = L.doors; } else { const S = buildSite({ hide: new Set(), baked: Q.has('nobake') ? null : await decodeBaked(bakedCullTxt) }); /* v2.1.16: every layer built; a hidden one is switched off in place */ world = S.world; app.layersPresent = S.layers; console.log('Site:', JSON.stringify(S.report)); }
  app.world = world; app.doors = doors; app.sceneName = name; lap('world');
  let light: LightEngine, built: Built;
  if (dev) {
    say(0.7, 'building the dev view');
    await new Promise(r => setTimeout(r, 0));
    light = app.light = new NoLight(); app.ls = undefined;
    built = app.built = buildDevMeshes(world); app.scene.add(built.group); applyLayers(app); lap('geometry');
  } else {
  say(0.62, 'preparing the light: charts, BVH, light grid');
  await new Promise(r => setTimeout(r, 0));
  const texel = Number(Q.get('texel') || (app.gpu ? settings.lightTexel : Math.max(0.5, settings.lightTexel)));
  const ls = prepareLight(world, app.lib.lightProps(), app.gpu
    ? { texel, atlasW: 4096, maxChart: 1024, maxAtlasH: atlasRowsFor(app) }
    : { texel, atlasW: 2048, maxChart: 512, maxAtlasH: 4096 });
  app.ls = ls; lap('light prep');
  // the direct sun: drawn by the renderer with shadow maps unless shadows are off (then the lightmap carries it, as before)
  setSunDrawn(sunDrawn(app));
  say(0.72, `starting the light engine (${app.gpu ? 'GPU compute' : 'processor threads'})`);
  if (app.gpu && !Q.has('cpulight')) {
    const dev = (app.renderer.backend as unknown as { device: GPUDevice }).device;
    const g = new GpuLight(dev, ls, world); await g.init(); light = g;
  } else {
    const c = new CpuLight(ls, world, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); await c.init(); light = c;
  }
  app.light = light; lap('light engine');
  app.lib.lightTex = light.lightTex; app.lib.dirTex = light.dirTex;
  app.lib.skyTex = world.sky ? skyTexture(world, app) : null;
  say(0.85, 'building geometry');
  built = buildMeshes(world, ls, app.lib);
  built.group.traverse(o => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const glass = /glass/.test(m.name), lens = m.name.startsWith('lens');
    m.castShadow = !glass && !lens; m.receiveShadow = !lens && !glass;
  });
  app.built = built; app.scene.add(built.group); applyLayers(app); lap('geometry');
  if (world.sky) { const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), app.lib.skyMaterial()); dome.name = 'sky'; dome.frustumCulled = false; dome.renderOrder = -1; app.scene.add(dome); }
  if (world.sky && name === 'site') { app.scene.add(farGround(app)); app.scene.fogNode = haze(app); }
  }
  setupSun(app);
  world.listeners.add(e => {
    if (e.kind === 'emitter' || e.kind === 'circuit') for (const em of world.emitters) { const l = built.lenses.get(em.id); if (l) l.state.value = em.on ? 1 : 0; }
    if (e.kind === 'solid') { const s = world.solids[e.id], m = built.dynamic.get(e.id); if (m) placeMesh(m, s); }
  });
  setDetailDist(app);
  app.player = new Player(world, app.cam); app.player.onStep = footstep;
  if (was) { app.player.p = was.p; app.player.yaw = was.yaw; app.player.pitch = was.pitch; app.player.god = was.god; }
  app.expTarget = world.exposure; app.lib.exposure.value = world.exposure;
  app.builtWith = { lightTexel: settings.lightTexel, texSize: settings.texSize, layers: '', dev };
  await softLayers(app);
  say(0.92, 'compiling shaders');
  app.player.update(0, app.input);
  syncSun(app);
  await warmPipelines(app);
  lap('shaders'); app.loadMs = ms; app.loadHeap = heap; app.settleT0 = performance.now(); say(0.97, 'first light');
  app.geoBytes = geometryBytes(built.group); app.texBytes = app.lib.textureBytes();
  light.update();
  loadEl.style.display = 'none'; app.loading = false;
}

/** v2.7.1: the vertex and index data of the drawn geometry (each geometry once), bytes */
function geometryBytes(g: THREE.Object3D): number {
  const seen = new Set<THREE.BufferGeometry>(); let n = 0;
  g.traverse(o => {
    const geo = (o as THREE.Mesh).geometry; if (!geo || seen.has(geo)) return; seen.add(geo);
    for (const a of Object.values(geo.attributes)) n += (a as THREE.BufferAttribute).array.byteLength;
    if (geo.index) n += geo.index.array.byteLength;
  });
  return n;
}

/** the shadow level in force: the settings', or ?shadows=N (QA renders on a software rasteriser) */
const shadowLevel = () => (Q.has('shadows') ? Number(Q.get('shadows')) : settings.shadows);
/** the sun is a light of its own when there is a sun, the level has a sky and shadows are on */
function sunDrawn(app: App): boolean { return !app.dev && shadowLevel() > 0 && !Q.has('lmsun') && !!app.world?.sky; }

/** the sun as a directional light with cascaded shadow maps, at the quality the settings ask for (rebuilt when they change) */
function setupSun(app: App) {
  if (app.sun) { app.scene.remove(app.sun, app.sun.target); app.sun.shadow?.dispose(); app.sun = undefined; }
  app.shadowsAt = shadowLevel();
  const sky = app.world?.sky; if (!sky || !sunDrawn(app) || sky.sunDir[1] <= -0.05) return;
  const q = SHADOWS[shadowLevel()]!;
  const E = sky.sunE, lum = 0.2126 * E[0] + 0.7152 * E[1] + 0.0722 * E[2];
  const L = new THREE.DirectionalLight(new THREE.Color(E[0] / lum, E[1] / lum, E[2] / lum), 0);
  L.position.set(sky.sunDir[0] * 2000, sky.sunDir[1] * 2000, sky.sunDir[2] * 2000); L.target.position.set(0, 0, 0);
  L.castShadow = true; L.shadow.mapSize.set(q.size, q.size);
  L.shadow.bias = -0.00015; L.shadow.normalBias = 0.025; L.shadow.radius = 1.5;   // the sun is 1/2 degree across: soft at the edge
  L.shadow.camera.near = 1; L.shadow.camera.far = 6000;
  const csm = new CachedCSMShadowNode(L, { cascades: q.cascades, maxFar: 1600, mode: 'practical', lightMargin: 600 });
  csm.fade = true;
  L.shadow.shadowNode = csm;
  app.scene.add(L, L.target); app.sun = L; app.sunLum = lum;
}
/** the exposure meter renders the whole view again (shadow maps included): four times a second is enough for the eye's adaptation
 *  (once a second on the QA's software rasteriser) */
let meterAt = 0;
function meterDue(app: App): boolean { const t = performance.now(); if (t - meterAt < (app.offscreen ? 1000 : 250)) return false; meterAt = t; return true; }
/** the sun light follows the exposure (everything else carries it in its material) */
function syncSun(app: App, ex = app.lib.exposure.value as number) { if (app.sun) app.sun.intensity = app.sunLum * ex; }

/** the settings a level reload would change, against what the loaded level was built with */
/** v2.1.2: the layers hidden in the menu are left out of the level (light and collision), so a change reloads it */
function hiddenLayers(): Set<Layer> {
  const q = (Q.get('hide') ?? '').split(',');   // ?hide=architectural (QA's views of the structure alone)
  return new Set((Object.keys(settings.visible) as Layer[]).filter(l => l !== 'structural' && (!settings.visible[l] || q.includes(l))));
}
/** v2.1.16: the hidden layers switched off in place (meshes, collision, light) */
async function softLayers(app: App) {
  const w = app.world; if (!w) return;
  const hid = app.sceneName === 'site' ? hiddenLayers() : new Set<Layer>(), key = layersKey(app);
  if (app.builtWith) app.builtWith.layers = key;
  const off = (s: { tag: string }) => hid.has(layerOf(s.tag));
  app.player?.setSkip(hid.size ? off : null);
  applyLayers(app);
  await app.light?.setHidden(id => off(w.solids[id]));
}
function layersKey(app: App): string { return [...hiddenLayers()].filter(l => app.sceneName === 'site' && (app.layersPresent?.has(l) ?? false)).sort().join(','); }
function pendingReload(app: App): string[] | null {
  if (!app.world || !app.builtWith) return null;
  const p: string[] = [];
  if (app.builtWith.dev !== devWanted()) p.push(devWanted() ? 'dev view' : 'live view');
  if (app.dev && devWanted()) return p;   // the light's and the textures' settings wait for the live view
  if (app.builtWith.lightTexel !== settings.lightTexel) p.push('light detail');
  if (app.builtWith.texSize !== settings.texSize) p.push('texture quality');
  // (v2.1.16: layers switch in place: no reload)
  return p;
}
/** Apply: reload the loaded level in place (the page and the engines stay), keeping the view */
async function reloadLevel(app: App) {
  if (!app.world || app.loading) return;
  const st = app.state; app.menu?.hide();
  await loadScene(app, app.sceneName as 'lab' | 'site', true);
  if (st === 'play') play(app); else if (st === 'pause') { app.state = 'pause'; app.menu?.showPause(); applyUi(app); } else { app.state = 'menu'; app.menu?.showMain(); applyUi(app); }
}
/** Explore: load the site if it is not loaded (or was built with other settings), then walk from the spawn */
async function explore(app: App) {
  if (app.loading) return;
  if (!app.world || app.sceneName !== app.want || (pendingReload(app) ?? []).length) { app.menu?.hide(); await loadScene(app, app.want); }
  else { app.player = new Player(app.world, app.cam); app.player.onStep = footstep; }
  play(app);
}

/**
 * v2.0.41: the ground beyond the model to the horizon (the user: a grey band where the model's ground ended).  Render only: four
 * strips round the modelled ground out to 47 miles (past the horizon from any height in the model), at the site's grade (El 307 on
 * the west side rising to El 323 east of x 800, as the terrain), 0.02 ft under it so the two never fight; the fill's texture in
 * world space, lit by the sun and the open sky.  Its shadows: the towers' within the cascades' reach.
 */
const FAR_R = 250000;
function farGround(app: App): THREE.Mesh {
  const [x0, z0] = SITE_EXTENT.min, [x1, z1] = SITE_EXTENT.max, R = FAR_R;
  const y = (x: number) => yOf(gradeEl(x)) - 0.02;
  const pos: number[] = [], idx: number[] = [];
  // a strip as a grid over the given x breaks (the grade bends at x -300 and 800) and z breaks
  const strip = (xs: number[], zs: number[]) => {
    const b = pos.length / 3;
    for (const z of zs) for (const x of xs) pos.push(x, y(x), z);
    const nx = xs.length;
    for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < nx; i++) {
      const a = b + j * nx + i; idx.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1);
    }
  };
  const mid = [x0, -300, 800, x1];
  strip([-R, x0], [-R, R]); strip([x1, R], [-R, R]);
  strip(mid, [-R, z0]); strip(mid, [z1, R]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, app.lib.farGround('fill'));
  m.name = 'farGround'; m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false;
  return m;
}
/**
 * v2.0.41: aerial perspective.  Everything is seen through the air: its light falls off as exp(-d / L) and the air's own light
 * (the sky at the horizon in that direction) makes up the rest.  L 41,700 ft: a visual range of about 30 miles (Koschmieder,
 * 3.912 L) for the "severe clear" morning (ASSUMED: the record gives "clear", visibility 10+ miles, its upper limit).  Within the
 * site it is a few percent; it carries the far ground into the horizon.
 */
function haze(app: App) {
  const L = 41700, sky = app.lib.skyTex!;
  const d = positionWorld.sub(cameraPosition), dir = normalize(d);
  const hz = normalize(vec3(dir.x, 0.035, dir.z));
  const air = texture(sky, equirectUV(hz)).rgb.mul(app.lib.exposure);
  if (Q.has('fogtest')) return fog(vec3(1, 0, 0), sub(1, exp(d.length().negate().div(200))));   // QA: the haze at 200 ft, red
  return fog(air, sub(1, exp(d.length().negate().div(L))));
}

function skyTexture(world: World, app: App): THREE.DataTexture {
  const s = world.sky!, W = s.skyW, H = s.skyH, d = new Float32Array(W * H * 4);
  // the tracer's rows run zenith -> nadir; three's equirect v runs nadir -> zenith
  for (let y = 0; y < H; y++) d.set(s.sky.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = THREE.DataUtils.toHalfFloat(Math.min(d[i], 65000));
  const t = new THREE.DataTexture(h, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  app.lib.skyLod.value = Math.log2(W);
  // the sky's irradiance on open level ground (the zenith half: rows run zenith -> nadir), the reference for sky-reflection occlusion
  let Eh = 0;
  for (let y = 0; y < H / 2; y++) {
    const th = (y + 0.5) / H * Math.PI, dw = (Math.PI / H) * (2 * Math.PI / W) * Math.sin(th), c = Math.cos(th);
    for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; Eh += (0.2126 * s.sky[i] + 0.7152 * s.sky[i + 1] + 0.0722 * s.sky[i + 2]) * c * dw; }
  }
  app.lib.skyRef.value = Math.max(1e-3, Eh);
  return t;
}

/** into the walk: the menus away, the pointer taken (the click that got here is the gesture the browser wants) */
function play(app: App) {
  app.state = 'play'; app.menu?.hide(); applyUi(app);
  app.input.pressed.delete('Escape');   // the Esc that resumed (v2.0.40) must not pause again in the next frame
  if (!app.input.touch) {
    app.input.lock();
    // the browser does not give the pointer on an Esc key press (it is not a user gesture for pointer lock): the walk goes on and a
    // click on the view takes the pointer (v2.0.40)
    setTimeout(() => { if (app.state === 'play' && !document.pointerLockElement && !app.input.touch) toast('click the view to look around'); }, 400);
  }
}
/** what shows over the view: the info overlay and the crosshair only while walking */
function applyUi(app: App) {
  const walking = app.state === 'play';
  app.input.enabled = walking;
  hud.style.display = walking && settings.showInfo ? '' : 'none';
  cross.style.display = walking ? '' : 'none';
  if (!walking) help.style.display = 'none';
}
function applyLayers(app: App) {
  app.built?.group.traverse(o => { const l = o.userData.layer as Layer | undefined; if (l) { o.userData.layerOn = settings.visible[l] ?? true; o.visible = o.userData.layerOn; } });
  detailAt = null;
}
/** v2.0.26: the small plates (under 1 1/2 ft) are drawn only within the detail distance: checked when the view has moved 4 ft */
let detailAt: THREE.Vector3 | null = null;
function setDetailDist(_app: App) { detailAt = null; }
function updateDetail(app: App) {
  const D = settings.detailDist, p = app.cam.position;
  if (detailAt && detailAt.distanceTo(p) < 4) return;
  detailAt = p.clone();
  const sph = new THREE.Sphere();
  for (const o of app.built?.group.children ?? []) {
    if (!o.userData.detail) continue;
    const m = o as THREE.Mesh; sph.copy(m.geometry.boundingSphere!);
    o.visible = !!o.userData.layerOn && (D <= 0 || sph.center.distanceTo(p) - sph.radius < D);
  }
}
function applySettings(app: App) {
  // with the temporal AA the canvas stays at full resolution and the scene renders at the scale, upsampled by TAAU; without it
  // the canvas itself is scaled, as before
  const taa = settings.taa && !Q.has('notaa');
  app.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * (taa ? 1 : settings.renderScale)); app.renderer.setSize(innerWidth, innerHeight);
  if (taa !== !!app.post || (app.post && app.postScale !== settings.renderScale)) setupPost(app, taa);
  setSettleSweeps(Q.has('settle') ? Number(Q.get('settle')) : app.offscreen ? 0 : settings.lightSettle);
  setDetailDist(app);
  if (app.cam.fov !== settings.fov) { app.cam.fov = settings.fov; app.cam.updateProjectionMatrix(); }
  if (!Q.has('fixedexp')) app.autoExp = settings.autoExposure;
  app.expBias = settings.exposureBias;
  applyLayers(app); applyUi(app); settingsStamp++;
  // a layer shown or hidden (v2.1.16, the user: no full restart): its meshes hidden, the body passes its solids, the light engine
  // stops tracing against them and starts the light over; nothing rebuilt, no shaders compiled
  if (app.world && !app.loading && app.builtWith && app.builtWith.layers !== layersKey(app)) void softLayers(app);
  // the sun's shadows change live; switching them off or on moves the sun between the renderer and the lightmap: a level reload
  if (app.world && !app.loading && !app.dev && shadowLevel() !== app.shadowsAt) {
    if ((shadowLevel() > 0) !== (app.shadowsAt > 0)) void reloadLevel(app);
    else { setupSun(app); void warmPipelines(app); }   // new cascades = new shaders: compile them all now (a lazy compile stalled frames for seconds, v2.0.27 benchmark)
  }
}
/** QA (v2.7.2, qa/compare.py): the light engine held (no batches sent) while views are taken at one sweep count */
let lightHold = false;
function frame(app: App, dt: number) {
  if (app.loading) return;   // the loading screen is up
  // v2.0.25: the main menu is a still picture of the site; nothing 3D is drawn behind it (the loaded level waits, its light too)
  if (app.state === 'menu') { hint(''); app.input.endFrame(); return; }
  const { input, player, light, world } = app; if (!player || !light || !world) return;
  if (app.photo?.phase === 'shoot') { input.endFrame(); return; }   // the photo is being taken: everything holds
  if (app.photo && (light.stats.asleep || (app.state === 'play' && input.pressed.has('KeyP')) || performance.now() - app.photo.t0 > PHOTO_WAIT_MS)) {
    input.endFrame(); void takePhoto(app); return;
  }
  syncSun(app);
  if (app.state !== 'play') { hint('');   // the pause menu: the view holds; the light keeps settling
    app.frames++;
    present(app, dt);
    app.diag.time('light', () => { if (!lightHold) light.update(); });   // (after the frame: see below)
    input.endFrame(); return;
  }
  const k = input.pressed;
  if (k.has('Escape') && app.menu) {   // touch (its MENU button) or a walk without the pointer taken
    if (app.photo) { app.photo = undefined; toast('photo cancelled'); }
    if (document.pointerLockElement) document.exitPointerLock(); app.state = 'pause'; app.menu.showPause(); applyUi(app); input.endFrame(); return;
  }
  if (k.has('Tab') && !input.touch) {   // free the mouse (or take it back) without pausing
    if (document.pointerLockElement) { app.freeMouse = true; document.exitPointerLock(); } else { app.freeMouse = false; input.lock(); }
  }
  if (k.has('KeyP') && !app.photo) { app.photo = { phase: 'wait', t0: performance.now() }; toast('photo: waiting for the light to settle (P again: take it now)', 0); }
  if (k.has('KeyH')) { help.textContent = app.dev ? HELP + '\n\nDEV VIEW COLOURS\n' + DEV_KEY : HELP; help.style.display = help.style.display === 'block' ? 'none' : 'block'; }
  if (k.has('KeyT')) { input.endFrame(); void loadScene(app, app.sceneName === 'lab' ? 'site' : 'lab'); return; }
  if (k.has('BracketRight')) { settings.exposureBias += 0.5; changedSettings(); } if (k.has('BracketLeft')) { settings.exposureBias -= 0.5; changedSettings(); }
  if (k.has('KeyO')) { settings.autoExposure = !app.autoExp; changedSettings(); }
  if (k.has('KeyL')) toggleCircuit(world, 'LAB-A');
  if (k.has('KeyK')) toggleCircuit(world, 'LAB-B');
  if (k.has('KeyE') || k.has('Use')) {
    const hit = player.pick(); const d = hit && app.doors.find(x => x.leaf.id === hit.solid.id);
    if (d) d.target = d.target > 0.5 ? 0 : 1;
    else if (!app.bench && (!player.ladder || k.has('KeyE'))) player.useLadder();   // v2.6.9: take hold of a ladder (E or a click); E lets go
  }
  if (k.has('KeyB') && app.diag) { if (app.bench) benchEnd(app); else benchStart(app); }
  app.diag.time('walk', () => {
    if (app.bench) benchStep(app, dt); else player.update(dt, input);
    hint(app.bench ? '' : player.ladder ? `${input.touch ? 'stick up / down' : 'W up   ·   S down   ·   E let go'}` : player.ladderAt() ? `${input.touch ? 'USE' : 'E'}   climb the ladder` : '');
    for (const d of app.doors) if (d.open !== d.target) {
      d.open += Math.sign(d.target - d.open) * Math.min(Math.abs(d.target - d.open), dt * 0.9);
      placeDoor(d); world.moveSolid(d.leaf.id, d.leaf.c, d.leaf.yaw);
    }
  });
  app.frames++;
  present(app, dt);
  // v2.7.2: the light's batch goes to the GPU after the frame's own drawing, so the frame is not queued behind it (sent before, a batch
  // of the light's budget delayed every frame by its length: the aerial stop's drawing took 24 ms of CPU instead of 17 while the light worked)
  app.diag.time('light', () => { if (!lightHold) light.update(); });
  input.endFrame();
  if (app.frames % 6 === 0 && settings.showInfo) drawHud(app);
}

/**
 * Draw the frame, but only when something on screen can have changed (v2.0.26): the view moved, the light textures changed, a door
 * or lamp changed, the exposure is still adapting, or a setting changed. A still view with settled light draws nothing: the last
 * frame stays on the screen and the GPU rests.
 */
let lastKey = '', lastLight = -1, quietFrames = 0;
function present(app: App, dt: number) {
  const light = app.light!, m = app.cam.matrixWorld.elements, P = app.cam.projectionMatrix.elements;
  updateDetail(app);
  const key = `${m.map(x => x.toFixed(4)).join(',')}|${P[0].toFixed(4)},${P[5].toFixed(4)}|${app.doors.map(d => d.open.toFixed(3)).join(',')}|${settingsStamp}`;
  const cur = app.lib.exposure.value as number, target = app.expTarget * Math.pow(2, app.expBias);
  const adapting = Math.abs(target / cur - 1) > 0.002;
  const busy = key !== lastKey || light.version !== lastLight || adapting;
  if (busy) quietFrames = 0; else quietFrames++;
  if (quietFrames > (app.post ? 12 : 1) && !app.offscreen && !app.bench) { app.diag.skipped++; light.budgetMs = lightBudget(app, false); return; }   // nothing drawn: the light may use the frame   // still: draw nothing (a few frames more first: the temporal AA settles)
  lastKey = key; lastLight = light.version;
  if (app.autoExp && !app.dev && !app.metering && meterDue(app)) app.diag.time('meter', () => void meter(app));   // (its render is synchronous; the read back is not)
  app.lib.exposure.value = cur * Math.pow(target / cur, Math.min(1, dt * 2.5));
  if (!app.offscreen) {
    app.renderer.info.autoReset = false; app.renderer.info.reset();   // count the whole frame: shadow maps, scene, temporal AA
    app.light!.budgetMs = lightBudget(app, true);
    app.diag.time('draw', () => draw(app));
    const t = performance.now(), inf = app.renderer.info.render;
    app.diag.presented(t, inf.drawCalls, inf.triangles);
    if (app.bench) { if (app.bench.t0) app.bench.iv.add(t - app.bench.t0); app.bench.t0 = t; app.bench.drawn++; }
  }
}

/** v2.7.2: the light's GPU time a frame (ms).  While frames are drawn: what is left of the frame interval the cap aims at (three
 *  quarters of it, for headroom) after the render's own GPU time (timestamps; 4 ms where there are none), 1 - 8 ms; with nothing drawn,
 *  14 ms.  (v2.0.27 - v2.7.1: 6 and 14, but measured on the latency, so the batches sat at their floor.) */
function lightBudget(app: App, drawn: boolean): number {
  if (!drawn) return 14;
  const cap = Q.has('fps') ? Number(Q.get('fps')) : settings.fpsCap, frameMs = 1000 / (cap > 0 ? cap : 60);
  return Math.max(1, Math.min(8, 0.75 * frameMs - (app.diag.gpuMs ?? 4)));
}
function diagLine(app: App): string {
  const d = app.diag, f = (x: number, k = 1) => (isFinite(x) ? x.toFixed(k) : '-');
  if (app.light?.stats.asleep && app.settleT0 && app.loadMs && app.loadMs.settle === undefined) app.loadMs.settle = performance.now() - app.settleT0;
  const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  return `${f(d.drawnFps, 0)} drawn/s (loop ${f(d.loopFps, 0)}, ${f(d.skippedPct, 0)}% idle) · ${f(d.interval.pct(0.5))}/${f(d.interval.pct(0.95))}/${f(d.interval.pct(0.99))} ms p50/95/99 · ` +
    `GPU ${d.gpuMs === null ? 'n/a' : f(d.gpuMs, 2) + ' ms'} · CPU ${f(d.cpu.pct(0.5), 2)} ms · ${d.calls} calls ${(d.tris / 1000).toFixed(0)}k tris · ` +
    `${app.built?.drawCalls ?? 0} meshes · shadow cascades ${f(d.cascadesPerSec, 1)}/s\n        ` +
    `CPU means: draw ${f(d.part.draw.mean(), 2)} · light ${f(d.part.light.mean(), 2)} · walk ${f(d.part.walk.mean(), 2)} · meter ${f(d.part.meter.mean(), 2)} ms (all ${f(d.cpu.mean(), 2)})\n        ` +
    `load ${app.loadMs ? Object.entries(app.loadMs).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}s`).join(' · ') : '-'}  ·  B benchmark\n` +
    `memory  ${mem ? `JS heap ${(mem.usedJSHeapSize / 1048576).toFixed(0)} MB` : 'JS heap n/a'} · GPU: light ${mb(app.light?.stats.gpuBytes)}, geometry ${mb(app.geoBytes)}, textures ${mb(app.texBytes)}` +
    (app.loadHeap ? `  (heap after ${Object.entries(app.loadHeap).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' · ')} MB)` : '');
}
const mb = (b?: number) => (b === undefined ? '-' : `${(b / 1048576).toFixed(0)} MB`);
/** twice a second: GPU time from the timestamp queries (when the device has them), the cascades redrawn, the rates */
let gpuAt = 0, gpuDrawn = 0, gpuBusy = false;
function diagTick(app: App) {
  const t = performance.now(), d = app.diag;
  const csm = app.sun?.shadow?.shadowNode as unknown as { redrawn?: number } | undefined;
  if (csm?.redrawn) { d.cascades += csm.redrawn; csm.redrawn = 0; }
  if (t - gpuAt > 500 && !gpuBusy && app.gpu) {
    gpuAt = t; gpuBusy = true; const frames = d.drawnTotal - gpuDrawn; gpuDrawn = d.drawnTotal;
    // three returns the GPU time of the last frame resolved (v2.0.26 divided it by the frames in the window: wrong by that factor)
    app.renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER).then(ms => { if (typeof ms === 'number' && ms > 0 && frames > 0) { d.gpu(ms, 1); app.bench?.gpu.push(ms); } }).catch(() => undefined).finally(() => { gpuBusy = false; });
  }
  d.tick();
}

/** the benchmark: hold each stop still, then move to the next; each phase measured (B starts it, Esc ends it) */
function benchStart(app: App) {
  if (!app.player || app.sceneName !== 'site') return;
  const st = app.light!.stats;
  app.bench = { i: 0, t: 0, rows: [], phase: 'still', cpu: new Series(100000), iv: new Series(100000), gpu: [], drawn: 0, loops: 0, t0: 0,
    parts: newParts(100000), lgpu: [], traced0: st.traced, sweeps0: st.sweeps };
}
function benchStep(app: App, dt: number) {
  void dt; const b = app.bench!, now = performance.now(); if (!b.ts) b.ts = now; b.t = (now - b.ts) / 1000; b.loops++;   // real time (v2.0.28)
  const S = BENCH_STOPS[b.i], N = BENCH_STOPS[(b.i + 1) % BENCH_STOPS.length];
  let pos = S[1], yaw = S[2], pitch = S[3];
  if (b.phase === 'moving') {
    const f = Math.min(1, b.t / BENCH_MOVE), e = f * f * (3 - 2 * f);
    pos = [S[1][0] + (N[1][0] - S[1][0]) * e, S[1][1] + (N[1][1] - S[1][1]) * e, S[1][2] + (N[1][2] - S[1][2]) * e];
    let dy = N[2] - S[2]; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw = S[2] + dy * e; pitch = S[3] + (N[3] - S[3]) * e;
  }
  app.cam.position.set(pos[0], pos[1], pos[2]); app.cam.rotation.set(pitch, yaw, 0, 'YXZ'); app.cam.updateMatrixWorld();
  const st = app.light!.stats; if (st.gpuMs !== null && !st.asleep) b.lgpu.push(st.gpuMs);
  if (b.t >= (b.phase === 'still' ? BENCH_HOLD : BENCH_MOVE)) {
    const mean = (a: number[]) => (a.length ? a.reduce((x, c) => x + c, 0) / a.length : null), inf = { calls: app.diag.calls, triangles: app.diag.tris };
    b.rows.push({ stop: b.phase === 'still' ? S[0] : `-> ${N[0]}`, phase: b.phase, fps: b.drawn / b.t, p50: b.iv.pct(0.5), p95: b.iv.pct(0.95), p99: b.iv.pct(0.99), max: b.iv.max(), gpu: mean(b.gpu), cpu: b.cpu.mean(), calls: inf.calls, tris: inf.triangles, drawnPct: b.loops ? (100 * b.drawn) / b.loops : 0,
      draw: b.parts.draw.mean(), light: b.parts.light.mean(), meter: b.parts.meter.mean(), lgpu: mean(b.lgpu), mtex: (st.traced - b.traced0) / 1e6 / b.t });
    b.cpu.clear(); b.iv.clear(); b.gpu = []; b.drawn = 0; b.loops = 0; b.t = 0; b.t0 = 0; b.ts = 0;
    for (const k of PARTS) b.parts[k].clear(); b.lgpu = []; b.traced0 = st.traced;
    if (b.phase === 'still') b.phase = 'moving';
    else { b.phase = 'still'; b.i++; if (b.i >= BENCH_STOPS.length) benchEnd(app); }
  }
}
function benchEnd(app: App) {
  const b = app.bench; app.bench = undefined; if (!b || !b.rows.length) return;
  const head = `1 WTC v${__VERSION__} benchmark · ${app.gpu ? 'WebGPU' : 'WebGL2'} · ${innerWidth}x${innerHeight} @${devicePixelRatio} · preset ${settings.preset} (scale ${settings.renderScale}, shadows ${settings.shadows}, light ${settings.lightTexel} ft, tex ${settings.texSize}, cap ${settings.fpsCap || 'display'}, TAA ${settings.taa ? 'on' : 'off'})` +
    (app.loadMs ? `\nload ms: ${Object.entries(app.loadMs).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' · ')}` : '') + benchLight(app, b) + benchMemory(app);
  const txt = benchText(b.rows, head);
  console.log(txt); console.log(JSON.stringify({ head, rows: b.rows }));
  benchEl.textContent = txt + '\n\n(copied to the clipboard when allowed; also in the console as JSON) — click to close';
  benchEl.style.display = 'block';
  void navigator.clipboard?.writeText(txt).catch(() => undefined);
  (window as unknown as { __WTC_BENCH?: unknown }).__WTC_BENCH = { head, rows: b.rows, text: txt };
}
/** v2.7.1: the benchmark's header lines for the light (its size and how far it got) and the memory */
function benchLight(app: App, b: NonNullable<App['bench']>): string {
  const st = app.light!.stats, f = (x: number | null, d = 2) => (x === null ? 'n/a' : x.toFixed(d));
  return `\nlight: ${st.backend} · ${st.texels} texels · atlas ${st.atlas} · sweeps ${b.sweeps0} -> ${st.sweeps} during the run` +
    ` (first sweep done ${st.firstSweepSec ? st.firstSweepSec.toFixed(1) + ' s' : 'not yet'} after the start; last sweep ${st.sweepSec ? st.sweepSec.toFixed(1) + ' s' : '-'})` +
    ` · batch ${st.batch} texels: GPU ${f(st.gpuMs)} ms (trace ${f(st.traceMs)}, resolve ${f(st.resolveMs)}), latency ${st.ms.toFixed(1)} ms · ${st.asleep ? 'settled' : st.phase}`;
}
function benchMemory(app: App): string {
  const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  return `\nmemory: JS heap ${m ? (m.usedJSHeapSize / 1048576).toFixed(0) + ' MB' : 'n/a'}` +
    (app.loadHeap ? ` (after ${Object.entries(app.loadHeap).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' · ')} MB)` : '') +
    ` · GPU: light ${mb(app.light?.stats.gpuBytes)}, geometry ${mb(app.geoBytes)}, textures ${mb(app.texBytes)}`;
}
const benchEl = document.createElement('pre');
benchEl.style.cssText = 'position:fixed;left:2%;top:6%;right:2%;max-height:86%;overflow:auto;margin:0;padding:14px;background:rgba(10,12,15,.92);color:#cfe3c0;font:12px/1.35 ui-monospace,monospace;z-index:30;display:none;white-space:pre';
benchEl.onclick = () => { benchEl.style.display = 'none'; };
document.body.appendChild(benchEl);
/** draw a frame: through the temporal AA pipeline, or straight */
/**
 * v2.0.36: build every pipeline the level will need before the first frame: compileAsync compiles only what is visible and inside
 * the view, for the plain canvas target; the temporal AA draws the scene into its own targets (colour + motion) and the shadow
 * cascades draw depth, so each object met those variants for the first time when it first came into view: whole-second stalls
 * on the way to a new part of the site (3.5 s on the way to the El 350 spandrels, the user's v2.0.35 Battery run).  Here every mesh
 * is made visible and un-culled for one full frame through the real pipeline (shadows included), then put back.
 */
async function warmPipelines(app: App) {
  const kept: [THREE.Object3D, boolean, boolean][] = [];
  app.scene.traverse(o => { if ((o as THREE.Mesh).isMesh) { kept.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; } });
  const csm = app.sun?.shadow?.shadowNode as unknown as { invalidate?: () => void } | undefined;
  try {
    await app.renderer.compileAsync(app.scene, app.cam);
    if (!app.offscreen) { csm?.invalidate?.(); draw(app); }
  } finally {
    for (const [o, v, f] of kept) { o.visible = v; o.frustumCulled = f; }
    csm?.invalidate?.();
    detailAt = null;   // the small plates' draw distance is applied again at the next frame
  }
}
/** v2.0.38: the raw screenshot.  Long side 4K (?photo=<px> to change it), 32 sub-pixel samples (?photosamples=<n>), every detail
 *  plate drawn whatever the draw distance, the shadow cascades redrawn for it; saved as a download. */
const PHOTO_WAIT_MS = 180000;
const toastEl = document.createElement('div');
toastEl.style.cssText = 'position:fixed;left:50%;bottom:8%;transform:translateX(-50%);padding:8px 14px;background:rgba(10,12,15,.85);color:#e8e4d8;font:13px/1.3 system-ui,sans-serif;border-radius:5px;z-index:40;display:none;pointer-events:none';
document.body.appendChild(toastEl);
let toastTimer = 0;
function toast(s: string, ms = 3500) { toastEl.textContent = s; toastEl.style.display = 'block'; clearTimeout(toastTimer); if (ms) toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, ms) as unknown as number; }
// v2.6.9: what E would do here, under the middle of the view (the ladders)
const hintEl = document.createElement('div');
hintEl.style.cssText = 'position:fixed;left:50%;top:58%;transform:translateX(-50%);padding:6px 12px;background:rgba(10,12,15,.6);color:#e8e4d8;font:13px/1.3 system-ui,sans-serif;border-radius:5px;z-index:30;display:none;pointer-events:none;white-space:pre';
document.body.appendChild(hintEl);
let hintNow = '';
function hint(s: string) { if (s === hintNow) return; hintNow = s; hintEl.textContent = s; hintEl.style.display = s ? 'block' : 'none'; }
async function takePhoto(app: App) {
  app.photo = { phase: 'shoot', t0: performance.now() };
  const [W, H] = photoSize(app.renderer, Number(Q.get('photo')) || 3840), n = Math.max(1, Math.min(256, Number(Q.get('photosamples')) || 32));
  const kept: [THREE.Object3D, boolean][] = [];
  for (const o of app.built?.group.children ?? []) if (o.userData.detail) { kept.push([o, o.visible]); o.visible = !!o.userData.layerOn; }
  const csm = app.sun?.shadow?.shadowNode as unknown as { invalidate?: () => void } | undefined;
  csm?.invalidate?.();
  try {
    toast(`photo: ${W} x ${H}, 0 / ${n}`, 0);
    const blob = await shoot(app.renderer, app.scene, app.cam, W, H, n, f => toast(`photo: ${W} x ${H}, ${Math.round(f * n)} / ${n}`, 0));
    const name = `WTC1_v${__VERSION__}_${new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_')}.png`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast(`photo saved: ${name} (${(blob.size / 1048576).toFixed(1)} MB)`, 6000);
    lastPhoto = blob;
  } catch (e) {
    console.error(e); toast(`photo failed: ${(e as Error)?.message || e}`, 8000);
  } finally {
    for (const [o, v] of kept) o.visible = v;
    detailAt = null; csm?.invalidate?.(); settingsStamp++;   // draw the screen again
    app.photo = undefined;
  }
}
/** QA: the last photo */
let lastPhoto: Blob | null = null;
function draw(app: App) { if (app.post) app.post.render(); else app.renderer.render(app.scene, app.cam); }
/** the temporal anti-aliasing and upscaling pipeline (TAAU, three's): the scene at the render scale with its depth and motion,
 *  jittered, accumulated over frames into a full-resolution image; it smooths the edges of thin plates and lets 75% look like 100% */
function setupPost(app: App, on: boolean) {
  if (app.post) { app.post.dispose(); app.post = undefined; }
  if (!on) return;
  const sp = pass(app.scene, app.cam);
  sp.setMRT(mrt({ output, velocity }));
  sp.setResolutionScale(settings.renderScale);
  const rp = new THREE.RenderPipeline(app.renderer);
  rp.outputNode = taau(sp.getTextureNode('output'), sp.getTextureNode('depth'), sp.getTextureNode('velocity'), app.cam);
  app.post = rp; app.postScale = settings.renderScale;
}
/** bumped when a setting changes (anything may look different) */
let settingsStamp = 0;

/** Auto exposure (the eye adapting): meter the scene at exposure 1 in a tiny target, aim the log-average luminance at mid grey. */
async function meter(app: App) {
  app.metering = true;
  try {
    // v2.0.25: rendered as it stands (exposure and sun untouched) and divided by the exposure after. Changing them for this render
    // flashed the screen white: three updates a light's uniforms once per frame, so the next real render kept the sun at exposure 1
    const r = app.renderer, keep = app.lib.exposure.value as number;
    r.setRenderTarget(app.meterRT); r.render(app.scene, app.cam); r.setRenderTarget(null);
    const px = await r.readRenderTargetPixelsAsync(app.meterRT, 0, 0, 48, 27) as Uint16Array;
    let s = 0, n = 0;
    for (let i = 0; i < px.length; i += 4) {
      const L = 0.2126 * THREE.DataUtils.fromHalfFloat(px[i]) + 0.7152 * THREE.DataUtils.fromHalfFloat(px[i + 1]) + 0.0722 * THREE.DataUtils.fromHalfFloat(px[i + 2]);
      if (L > 0) { s += Math.log(Math.max(L / keep, 1e-4)); n++; }
    }
    if (n > 20) app.expTarget = Math.min(10, Math.max(1e-5, 0.16 / Math.exp(s / n)));
  } finally { app.metering = false; }
}

function toggleCircuit(world: World, c: string) {
  const any = world.emitters.find(e => e.circuit === c); if (!any) return;
  world.setCircuit(c, !any.on);
}

function drawHud(app: App) {
  const p = app.cam.position, st = app.light!.stats, el = elOf(p.y - 5.4);
  let fl = FLOORS[0]; for (const f of FLOORS) if (FLOOR_EL[f] <= el + 0.5) fl = f;
  const circ = [...new Set(app.world!.emitters.map(e => e.circuit))].map(c => `${c} ${app.world!.emitters.find(e => e.circuit === c)!.on ? 'ON' : 'off'}`).join('  ');
  hud.textContent =
    `1 WTC · v${__VERSION__} · ${app.sceneName === 'lab' ? 'ENGINE TEST LAB (not part of the building)' : 'SITE'}\n` +
    `render  ${app.gpu ? 'WebGPU' : 'WebGL2'} · ${app.fps.toFixed(0)} fps · ${app.built!.drawCalls} meshes, ${(app.built!.tris / 1000).toFixed(1)}k tris\n` +
    (app.dev ? `view    DEV: flat colours, no light or textures (main menu > Options > Gameplay)\n` : `light   ${st.backend} · ${(st.texels / 1000).toFixed(0)}k texels ${st.atlas} · sweep ${st.sweeps}${st.phase ? ` · ${st.phase}` : ''}${isFinite(st.change) ? ` (changed ${(st.change * 100).toFixed(2)}%)` : ''}` +
    `${st.firstSweepSec ? ` (the last took ${st.sweepSec.toFixed(1)} s; the first was done ${st.firstSweepSec.toFixed(1)} s after the start)` : ''}${app.post ? ' · TAAU' : ''}\n` +
    `        ${st.asleep ? 'settled: resting' : `${(st.perSec / 1e6).toFixed(2)} M texels/s · batch ${(st.batch / 1000).toFixed(1)}k texels: ` +
      `${st.gpuMs !== null ? `GPU ${st.gpuMs.toFixed(2)} ms (trace ${st.traceMs!.toFixed(2)} · resolve ${st.resolveMs!.toFixed(2)}) · ` : ''}${st.gpuMs !== null ? 'latency' : 'took'} ${st.ms.toFixed(1)} ms`}\n` +
    `        ${circ || 'no fixtures'}${app.world!.sky ? ' · sun + sky' : ''}\n`) +
    `at      x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}  El ${fmtFt(el)}  (${floorName(fl)} level)${app.player!.god ? '  · GOD' : ''}\n` +
    `frame   ${diagLine(app)}\n` +
    (app.dev ? 'H help and colour key' : `exposure ${(Math.log2(app.lib.exposure.value as number)).toFixed(1)} EV${app.autoExp ? ' auto' : ' fixed'}${app.expBias ? ` ${app.expBias > 0 ? '+' : ''}${app.expBias}` : ''}  ·  H help`);
}

const HELP = [
  'click        look (pointer lock)', 'W A S D      walk     Shift sprint   Ctrl crouch   Space jump',
  'G            god mode (fly: Space up, Ctrl down, Shift fast)', 'E / click    use (doors, ladders: W up, S down)',
  'L / K        lab circuits LAB-A / LAB-B', 'T            switch lab <-> site', 'Tab          free the mouse / take it back (no pause)', 'Esc          pause menu', '[ ]          exposure bias   O auto exposure on/off', 'B            benchmark (fixed camera stops; the report is copied)', 'P            photo: the view alone, 4K, saved as a PNG (waits for the light to settle)', 'H            this help',
].join('\n');
help.textContent = HELP;

/** QA: render the view into a target, through three's own output transform (AgX, sRGB), and return it as a PNG data URL.
 *  (Headless Chrome on a machine without a graphics card cannot present a WebGPU canvas; this checks the same pixels without it.) */
let snapTM = -1 as THREE.ToneMapping, snapRT: THREE.RenderTarget | null = null, snapOut: THREE.RenderTarget | null = null, snapQuad: THREE.QuadMesh | null = null;
async function snapshot(app: App, W: number, H: number): Promise<string> {
  const r = app.renderer;
  if (!snapRT || snapRT.width !== W || snapRT.height !== H || snapTM !== r.toneMapping) {
    snapTM = r.toneMapping;
    snapRT = new THREE.RenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    snapOut = new THREE.RenderTarget(W, H, { type: THREE.UnsignedByteType });
    const m = new THREE.MeshBasicNodeMaterial(); m.colorNode = renderOutput(texture(snapRT.texture), app.renderer.toneMapping, app.renderer.outputColorSpace);
    snapQuad = new THREE.QuadMesh(m);
  }
  const aspect = app.cam.aspect; app.cam.aspect = W / H; app.cam.updateProjectionMatrix();
  r.setRenderTarget(snapRT); r.render(app.scene, app.cam);
  r.setRenderTarget(snapOut); snapQuad!.render(r); r.setRenderTarget(null);
  app.cam.aspect = aspect; app.cam.updateProjectionMatrix();
  const px = await r.readRenderTargetPixelsAsync(snapOut!, 0, 0, W, H) as Uint8Array;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) img.data.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * W * 4);
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function qaHook(app: App) {
  return {
    get ready() { return !!app.light?.ready && !app.loading; },
    get booted() { return true; },
    get loading() { return app.loading; },
    get scene() { return app.sceneName; },
    get dev() { return app.dev; },
    get loadMs() { return app.loadMs; },
    /** v2.7.1: start the benchmark (B) from a script (qa/bench.py); its report is __WTC_BENCH when done */
    bench: () => { app.state = 'play'; app.menu?.hide(); benchStart(app); return !!app.bench; },
    get benching() { return !!app.bench; },
    hold: (on: boolean) => { lightHold = on; },
    get gpu() { return app.gpu; },
    stats: () => ({ sun: app.sun ? { I: app.sun.intensity, lum: app.sunLum, cast: app.sun.castShadow, map: app.sun.shadow.mapSize.x } : null, shadowsSetting: settings.shadows, ...app.light!.stats, draw: app.built!.drawCalls, tris: app.built!.tris, exposure: app.lib.exposure.value, fps: app.fps, texel: app.ls?.atlas.texel ?? 0, solids: app.world!.solids.length, emitters: app.world!.emitters.length }),
    sweeps: () => app.light!.sweeps(),
    setCircuit: (c: string, on: boolean) => app.world!.setCircuit(c, on),
    door: (i: number, open: number) => { const d = app.doors[i]; d.open = d.target = open; placeDoor(d); app.world!.moveSolid(d.leaf.id, d.leaf.c, d.leaf.yaw); },
    menu: () => ({ state: app.state, mode: app.menu?.mode ?? 'none', visible: { ...settings.visible }, working: { ...settings.working } }),
    view: (p: V3, yaw: number, pitch: number) => { app.state = 'play'; app.menu?.hide(); const pl = app.player!; pl.god = true; pl.p = [p[0], p[1] - 5.4, p[2]]; pl.yaw = yaw; pl.pitch = pitch; },
    exposure: (v: number | null) => { if (v === null) app.autoExp = true; else { app.autoExp = false; app.expTarget = v; app.lib.exposure.value = v; } },
    /** irradiance (fc) at the texel of the face of the solid tagged `tag` (k-th such) nearest p */
    async irradiance(tag: string, nth: number, face: number, p: V3) {
      const s = app.world!.solids.filter(x => x.tag === tag)[nth]; if (!s) throw new Error('no solid ' + tag);
      const t = chartTexelAt(app.ls!, s, face, p); if (t < 0) throw new Error('no chart');
      const irr = await app.light!.readIrr(); return [irr[t * 4], irr[t * 4 + 1], irr[t * 4 + 2], irr[t * 4 + 3]];
    },
    /** mean irradiance (luminance, fc) over the valid texels of one face of the k-th solid tagged `tag` */
    async faceMean(tag: string, nth: number, face: number) {
      const s = app.world!.solids.filter(x => x.tag === tag)[nth], ls = app.ls!, ch0 = ls.charts[ls.faceBase[s.id] + face];
      const ch = ch0.grp !== undefined ? ls.charts[ch0.grp] : ch0;   // (v2.1.15: a plane group's member: the group's texels)
      const irr = await app.light!.readIrr(); let sum = 0, n = 0;
      for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (irr[t * 4 + 3] < 0.5) continue; sum += 0.2126 * irr[t * 4] + 0.7152 * irr[t * 4 + 1] + 0.0722 * irr[t * 4 + 2]; n++; }
      return sum / Math.max(1, n);
    },
    async irradianceAll() { const irr = await app.light!.readIrr(); let mx = 0, s = 0, n = 0; for (let i = 0; i < irr.length; i += 4) { const L = irr[i] * 0.2126 + irr[i + 1] * 0.7152 + irr[i + 2] * 0.0722; mx = Math.max(mx, L); s += L; n++; } return { max: mx, mean: s / n, n }; },
    /** QA (v2.2.11): the brightest texels: index, irradiance (lum), sample count, chart or probe */
    async irrTop(k = 8) {
      const L = app.light as GpuLight, irr = await L.readRaw('irr'), acc = await L.readRaw('acc'), C = app.ls!.counts.chartTex, out: number[][] = [];
      for (let i = 0; i < irr.length / 4; i++) { const v = irr[i * 4] * 0.2126 + irr[i * 4 + 1] * 0.7152 + irr[i * 4 + 2] * 0.0722; if (v > 0) out.push([i, v, acc[i * 4 + 3], i < C ? 1 : 0, irr[i * 4 + 3]]); }
      out.sort((a, b) => b[1] - a[1]); return { n: out.length, top: out.slice(0, k) };
    },
    solids: (tag: string) => app.world!.solids.filter(x => x.tag === tag).map(s => ({ id: s.id, c: s.c, h: s.h, yaw: s.yaw })),
    async load(name: 'lab' | 'site') { await loadScene(app, name); },
    snapshot: (w = 1280, h = 720) => snapshot(app, w, h),
    /** QA: the GPU and CPU kernels, same frame, same seeds, one pass from zero: per-texel agreement */
    async kernelDiff(frame: number, passes = 1) {
      const ls = app.ls!, w = app.world!, T = ls.counts.tex;
      const G = await (app.light as GpuLight).debugTrace(frame, passes);
      const dyn = new Float32Array(dynFloats(ls)); writeDyn(ls, w, dyn);
      const K = new CpuKernel(makeUni(ls, frame, 1e9), ls.buf, dyn, ls.texFace.slice(), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4), new Float32Array(T * 4));
      for (let t = 0; t < T; t++) K.validate(t);
      const oL = new Float32Array(ls.atlas.w * ls.atlas.h * 4), oD = new Uint8Array(ls.atlas.w * ls.atlas.h * 4);
      for (let i = 0; i < passes; i++) { K.U.frame = frame + i; for (let t = 0; t < T; t++) K.trace(t); resolveCpu(K, 0, T, oL, oD); }
      const cmp = (A: Float32Array, B: Float32Array) => {
        let n = 0, nd = 0, worst = 0; const ex: number[][] = [];
        for (let t = 0; t < T; t++) {
          if (K.texFace[t] >>> 31) continue;
          const a = A[t * 4 + 1], b = B[t * 4 + 1], d = Math.abs(a - b) / Math.max(1e-3, Math.abs(a) + Math.abs(b));
          n++; if (d > 1e-3) { nd++; if (ex.length < 6) ex.push([t, a, b]); } if (d > worst) worst = d;
        }
        return { n, differ: nd, worst, ex };
      };
      const r = cmp(K.acc, G.acc), ri = cmp(K.iacc, G.iacc), rr = cmp(K.irr, G.irr);
      return { n: r.n, differ: r.differ, worst: r.worst, ex: r.ex, bounce: ri, resolved: rr };
    },
    step: (dt = 1 / 60) => frame(app, dt),
    /** QA: take a photo now (as P does when the light has settled) and return it as a data URL with its size */
    async photo(): Promise<{ url: string; bytes: number; busy: boolean }> {
      await takePhoto(app);
      const b = lastPhoto!; const url = await new Promise<string>(res => { const fr = new FileReader(); fr.onload = () => res(fr.result as string); fr.readAsDataURL(b); });
      return { url, bytes: b.size, busy: !!app.photo };
    },
  };
}

boot().catch(e => { console.error(e); msgEl.textContent = 'error: ' + (e?.message || e); msgEl.style.color = '#e88'; });
