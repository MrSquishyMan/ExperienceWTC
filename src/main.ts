// 1 WTC rebuild — entry point.  Boots the renderer (WebGPU, falling back to WebGL2), the material library, the world, the traced
// light engine (GPU compute, or worker threads on the processor), the player and the HUD.
import * as THREE from 'three/webgpu';
import { texture, renderOutput } from 'three/tsl';
import { MaterialLib } from './render/materials';
import { buildMeshes, placeMesh, type Built } from './render/mesher';
import { prepareLight, chartTexelAt, type LightScene } from './light/prepare';
import { GpuLight, CpuLight, type LightEngine } from './light/engine';
import { setFlagMask, makeUni, dynFloats, writeDyn } from './light/engine_shared';
import { CpuKernel, resolveCpu } from './light/kernel_cpu';
import { Player } from './engine/player';
import { Input } from './engine/input';
import { buildLab } from './scenes/lab';
import { buildSite } from './scenes/site';
import { placeDoor, type Door } from './gen/door';
import type { World } from './world/world';
import { elOf, fmtFt } from './core/units';
import { FLOORS, FLOOR_EL, floorName } from '../data/floors';
import type { V3 } from './core/math';
import { Menu } from './ui/menu';
import { settings, onSettings, changed as changedSettings } from './ui/settings';
import type { Layer } from './world/layers';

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
  const renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: forceGL, powerPreference: 'high-performance', requiredLimits } as ConstructorParameters<typeof THREE.WebGPURenderer>[0]);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * settings.renderScale); renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.prepend(renderer.domElement);
  await renderer.init();
  const backend = renderer.backend as unknown as { isWebGPUBackend?: boolean; device?: GPUDevice };
  const gpu = !!backend.isWebGPUBackend;
  if (gpu && backend.device) void backend.device.lost.then(i => console.error('GPU device lost: ' + i.reason + ' ' + i.message));
  if (gpu && backend.device) backend.device.addEventListener('uncapturederror', (e: Event) => console.error('GPU error: ' + (e as GPUUncapturedErrorEvent).error.message));
  const cam = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.1, 6000);
  const scene = new THREE.Scene();
  const lib = new MaterialLib();
  const texSize = Number(Q.get('tex') || (gpu ? settings.texSize : Math.min(512, settings.texSize)));
  say(0.05, 'generating surface textures');
  await lib.load(texSize, Math.max(1, (navigator.hardwareConcurrency || 2) - 1), (f, l) => say(0.05 + f * 0.45, 'texture: ' + l));
  const app: App = {
    renderer, gpu, lib, scene, cam, input: new Input(renderer.domElement), doors: [], sceneName: '',
    offscreen: Q.has('offscreen'),
    autoExp: !Q.has('fixedexp') && settings.autoExposure, expBias: settings.exposureBias, expTarget: 0.05, state: 'play', orbit: 0, freeMouse: false, meterRT: new THREE.RenderTarget(48, 27, { type: THREE.HalfFloatType, depthBuffer: true }), metering: false, frames: 0, fps: 0,
  };
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  await loadScene(app, Q.get('scene') === 'lab' ? 'lab' : 'site');
  loadEl.style.display = 'none';
  // the menus (not in the offscreen QA runs; ?nomenu skips them, ?menu shows them over the lab too)
  if (!app.offscreen && !Q.has('nomenu') && (app.sceneName === 'site' || Q.has('menu'))) {
    app.menu = new Menu({
      gpu: app.gpu,
      explore: () => { app.player = new Player(app.world!, app.cam); play(app); },
      resume: () => play(app),
      mainMenu: () => { app.state = 'menu'; app.menu!.showMain(); applyUi(app); },
      reloadWorld: () => { void loadScene(app, app.sceneName as 'lab' | 'site').then(() => applyUi(app)); },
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
  let last = performance.now(), fpsT = last, fpsN = 0;
  renderer.setAnimationLoop(() => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    fpsN++; if (now - fpsT > 500) { app.fps = (fpsN * 1000) / (now - fpsT); fpsT = now; fpsN = 0; }
    frame(app, dt);
  });
  (window as unknown as { __WTC: unknown }).__WTC = qaHook(app);
}

async function loadScene(app: App, name: 'lab' | 'site') {
  loadEl.style.display = 'flex';
  if (app.light) app.light.dispose();
  if (app.built) app.scene.remove(app.built.group);
  app.scene.clear();
  say(0.55, `building the world: ${name}`);
  let world: World; let doors: Door[] = [];
  if (name === 'lab') { const L = buildLab({ sky: !Q.has('nosky') }); world = L.world; doors = L.doors; } else { const S = buildSite(); world = S.world; console.log('Site:', JSON.stringify(S.report)); }
  app.world = world; app.doors = doors; app.sceneName = name;
  say(0.62, 'preparing the light: charts, BVH, light grid');
  await new Promise(r => setTimeout(r, 0));
  const ls = prepareLight(world, app.lib.lightProps(), app.gpu
    ? { texel: Number(Q.get('texel') || settings.lightTexel), atlasW: 4096, maxChart: 1024, maxAtlasH: atlasRowsFor(app) }
    : { texel: Number(Q.get('texel') || Math.max(0.5, settings.lightTexel)), atlasW: 2048, maxChart: 512, maxAtlasH: 4096 });
  app.ls = ls;
  say(0.72, `starting the light engine (${app.gpu ? 'GPU compute' : 'processor threads'})`);
  let light: LightEngine;
  if (app.gpu && !Q.has('cpulight')) {
    const dev = (app.renderer.backend as unknown as { device: GPUDevice }).device;
    const g = new GpuLight(dev, ls, world); await g.init(); light = g;
  } else {
    const c = new CpuLight(ls, world, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)); await c.init(); light = c;
  }
  app.light = light;
  app.lib.lightTex = light.lightTex; app.lib.dirTex = light.dirTex;
  app.lib.skyTex = world.sky ? skyTexture(world) : null;
  say(0.85, 'building geometry');
  const built = buildMeshes(world, ls, app.lib);
  app.built = built; app.scene.add(built.group); applyLayers(app);
  if (world.sky) { const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), app.lib.skyMaterial()); dome.name = 'sky'; dome.frustumCulled = false; app.scene.add(dome); }
  world.listeners.add(e => {
    if (e.kind === 'emitter' || e.kind === 'circuit') for (const em of world.emitters) { const l = built.lenses.get(em.id); if (l) l.state.value = em.on ? 1 : 0; }
    if (e.kind === 'solid') { const s = world.solids[e.id], m = built.dynamic.get(e.id); if (m) placeMesh(m, s); }
  });
  app.player = new Player(world, app.cam);
  app.expTarget = world.exposure; app.lib.exposure.value = world.exposure;
  say(0.92, 'compiling shaders');
  app.player.update(0, app.input);
  await app.renderer.compileAsync(app.scene, app.cam);
  if (!app.offscreen) app.renderer.render(app.scene, app.cam);
  say(0.97, 'first light');
  light.update();
  loadEl.style.display = 'none';
}

function skyTexture(world: World): THREE.DataTexture {
  const s = world.sky!, W = s.skyW, H = s.skyH, d = new Float32Array(W * H * 4);
  // the tracer's rows run zenith -> nadir; three's equirect v runs nadir -> zenith
  for (let y = 0; y < H; y++) d.set(s.sky.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = THREE.DataUtils.toHalfFloat(Math.min(d[i], 65000));
  const t = new THREE.DataTexture(h, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
  return t;
}

/** into the walk: the menus away, the pointer taken (the click that got here is the gesture the browser wants) */
function play(app: App) {
  app.state = 'play'; app.menu?.hide(); applyUi(app);
  if (!app.input.touch) app.input.lock();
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
  app.built?.group.traverse(o => { const l = o.userData.layer as Layer | undefined; if (l) o.visible = settings.visible[l] ?? true; });
}
function applySettings(app: App) {
  app.renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * settings.renderScale); app.renderer.setSize(innerWidth, innerHeight);
  if (app.cam.fov !== settings.fov) { app.cam.fov = settings.fov; app.cam.updateProjectionMatrix(); }
  if (!Q.has('fixedexp')) app.autoExp = settings.autoExposure;
  app.expBias = settings.exposureBias;
  applyLayers(app); applyUi(app);
}
/** the main menu's panorama: the camera circles the site (once in about five minutes), looking in at the two towers */
function orbit(app: App, dt: number) {
  app.orbit += dt * 0.021;
  const lab = app.sceneName === 'lab', c: V3 = lab ? [20, 6, 20] : [108, 30, 168], R = lab ? 60 : 560, h = lab ? 30 : 150;
  app.cam.position.set(c[0] + Math.sin(app.orbit) * R, h, c[2] + Math.cos(app.orbit) * R);
  app.cam.lookAt(c[0], c[1], c[2]);
}

function frame(app: App, dt: number) {
  const { input, player, light, world } = app; if (!player || !light || !world) return;
  if (app.state !== 'play') {   // a menu is up: the view circles (main) or holds (pause); the light keeps settling
    if (app.state === 'menu') orbit(app, dt);
    light.update(); app.frames++;
    if (app.autoExp && app.frames % 8 === 0 && !app.metering) void meter(app);
    const target = app.expTarget * Math.pow(2, app.expBias), cur = app.lib.exposure.value as number;
    app.lib.exposure.value = cur * Math.pow(target / cur, Math.min(1, dt * 2.5));
    if (!app.offscreen) app.renderer.render(app.scene, app.cam);
    input.endFrame(); return;
  }
  const k = input.pressed;
  if (k.has('Escape') && app.menu) {   // touch (its MENU button) or a walk without the pointer taken
    if (document.pointerLockElement) document.exitPointerLock(); app.state = 'pause'; app.menu.showPause(); applyUi(app); input.endFrame(); return;
  }
  if (k.has('Tab') && !input.touch) {   // free the mouse (or take it back) without pausing
    if (document.pointerLockElement) { app.freeMouse = true; document.exitPointerLock(); } else { app.freeMouse = false; input.lock(); }
  }
  if (k.has('KeyH')) help.style.display = help.style.display === 'block' ? 'none' : 'block';
  if (k.has('KeyT')) { input.endFrame(); void loadScene(app, app.sceneName === 'lab' ? 'site' : 'lab'); return; }
  if (k.has('BracketRight')) { settings.exposureBias += 0.5; changedSettings(); } if (k.has('BracketLeft')) { settings.exposureBias -= 0.5; changedSettings(); }
  if (k.has('KeyO')) { settings.autoExposure = !app.autoExp; changedSettings(); }
  if (k.has('KeyL')) toggleCircuit(world, 'LAB-A');
  if (k.has('KeyK')) toggleCircuit(world, 'LAB-B');
  if (k.has('KeyE') || k.has('Use')) {
    const hit = player.pick(); const d = hit && app.doors.find(x => x.leaf.id === hit.solid.id);
    if (d) d.target = d.target > 0.5 ? 0 : 1;
  }
  player.update(dt, input);
  for (const d of app.doors) if (d.open !== d.target) {
    d.open += Math.sign(d.target - d.open) * Math.min(Math.abs(d.target - d.open), dt * 0.9);
    placeDoor(d); world.moveSolid(d.leaf.id, d.leaf.c, d.leaf.yaw);
  }
  light.update();
  app.frames++;
  if (app.autoExp && app.frames % 8 === 0 && !app.metering) void meter(app);
  const target = app.expTarget * Math.pow(2, app.expBias), cur = app.lib.exposure.value as number;
  app.lib.exposure.value = cur * Math.pow(target / cur, Math.min(1, dt * 2.5));
  if (!app.offscreen) app.renderer.render(app.scene, app.cam);
  input.endFrame();
  if (app.frames % 6 === 0 && settings.showInfo) drawHud(app);
}

/** Auto exposure (the eye adapting): meter the scene at exposure 1 in a tiny target, aim the log-average luminance at mid grey. */
async function meter(app: App) {
  app.metering = true;
  try {
    const r = app.renderer, ex = app.lib.exposure, keep = ex.value as number;
    ex.value = 1; r.setRenderTarget(app.meterRT); r.render(app.scene, app.cam); r.setRenderTarget(null); ex.value = keep;
    const px = await r.readRenderTargetPixelsAsync(app.meterRT, 0, 0, 48, 27) as Uint16Array;
    let s = 0, n = 0;
    for (let i = 0; i < px.length; i += 4) {
      const L = 0.2126 * THREE.DataUtils.fromHalfFloat(px[i]) + 0.7152 * THREE.DataUtils.fromHalfFloat(px[i + 1]) + 0.0722 * THREE.DataUtils.fromHalfFloat(px[i + 2]);
      if (L > 0) { s += Math.log(Math.max(L, 1e-4)); n++; }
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
    `light   ${st.backend} · ${(st.texels / 1000).toFixed(0)}k texels ${st.atlas} · sweep ${st.sweeps} · ${st.ms.toFixed(1)} ms/batch\n` +
    `        ${circ || 'no fixtures'}${app.world!.sky ? ' · sun + sky' : ''}\n` +
    `at      x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}  El ${fmtFt(el)}  (${floorName(fl)} level)${app.player!.god ? '  · GOD' : ''}\n` +
    `exposure ${(Math.log2(app.lib.exposure.value as number)).toFixed(1)} EV${app.autoExp ? ' auto' : ' fixed'}${app.expBias ? ` ${app.expBias > 0 ? '+' : ''}${app.expBias}` : ''}  ·  H help`;
}

help.textContent = [
  'click        look (pointer lock)', 'W A S D      walk     Shift sprint   Ctrl crouch   Space jump',
  'G            god mode (fly: Space up, Ctrl down, Shift fast)', 'E / click    use (doors)',
  'L / K        lab circuits LAB-A / LAB-B', 'T            switch lab <-> site', 'Tab          free the mouse / take it back (no pause)', 'Esc          pause menu', '[ ]          exposure bias   O auto exposure on/off', 'H            this help',
].join('\n');

/** QA: render the view into a target, through three's own output transform (AgX, sRGB), and return it as a PNG data URL.
 *  (Headless Chrome on a machine without a graphics card cannot present a WebGPU canvas; this checks the same pixels without it.) */
let snapRT: THREE.RenderTarget | null = null, snapOut: THREE.RenderTarget | null = null, snapQuad: THREE.QuadMesh | null = null;
async function snapshot(app: App, W: number, H: number): Promise<string> {
  const r = app.renderer;
  if (!snapRT || snapRT.width !== W || snapRT.height !== H) {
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
    get ready() { return !!app.light?.ready; },
    get scene() { return app.sceneName; },
    get gpu() { return app.gpu; },
    stats: () => ({ ...app.light!.stats, draw: app.built!.drawCalls, tris: app.built!.tris, exposure: app.lib.exposure.value, fps: app.fps, texel: app.ls!.atlas.texel, solids: app.world!.solids.length, emitters: app.world!.emitters.length }),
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
      const s = app.world!.solids.filter(x => x.tag === tag)[nth], ls = app.ls!, ch = ls.charts[ls.faceBase[s.id] + face];
      const irr = await app.light!.readIrr(); let sum = 0, n = 0;
      for (let i = 0; i < ch.w * ch.h; i++) { const t = ch.texBase + i; if (irr[t * 4 + 3] < 0.5) continue; sum += 0.2126 * irr[t * 4] + 0.7152 * irr[t * 4 + 1] + 0.0722 * irr[t * 4 + 2]; n++; }
      return sum / Math.max(1, n);
    },
    async irradianceAll() { const irr = await app.light!.readIrr(); let mx = 0, s = 0, n = 0; for (let i = 0; i < irr.length; i += 4) { const L = irr[i] * 0.2126 + irr[i + 1] * 0.7152 + irr[i + 2] * 0.0722; mx = Math.max(mx, L); s += L; n++; } return { max: mx, mean: s / n, n }; },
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
  };
}

boot().catch(e => { console.error(e); msgEl.textContent = 'error: ' + (e?.message || e); msgEl.style.color = '#e88'; });
