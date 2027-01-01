// 1 WTC rebuild — entry point.  v2.7.3: the browser build is the plain-colour viewer (the user: the browser version stays up to date for
// checking the geometry from anywhere; the lit renderer moves to the Unreal trial and stays at the tag v2.7.2).  Boots the renderer
// (WebGPU, falling back to WebGL2), the menus, the world in its plain colours, the player and the HUD.
// v2.22.10 (the user: "just take the site version down to its studs. it just needs to be a static model with the only functionality being more critical things like doors"): the page builds nothing: it loads the floor one is on, as a
// file (src/page/floors.ts, pack.ts), and the next as one comes to it.  What works (the machines, power, water, the fire alarm, the elevators) is there only while the switch Working equipment is on.
import * as THREE from 'three/webgpu';
import { texture, renderOutput } from 'three/tsl';
import { shoot, photoSize } from './render/photo';
import { loadPageTextures } from './render/page_textures';
import { buildDevMeshes, placeMesh, CODED, DEV_SKY, DEV_KEY, TRUE_KEY, type Built } from './render/dev_view';
import { Player } from './engine/player';
import { Input } from './engine/input';
import { openPacks, readPack, PACK, type Columns, type PackHead, type Works } from './page/pack';
import { floorAt, floorOf, NEWEST, OUTSIDE, PAGE_FLOORS, WHOLE } from './page/floors';
import { lockedShut, lockOf, lockWorks, placeDoor, stepDoor, useDoor, type Door } from './gen/door';
import { HELD, hintOf, landingOf, moveOf, offered, pairAt, press, release, stepLift, type Control, type Lift } from './gen/lift';
import type { World } from './world/world';
import { elOf, fmtFt } from './core/units';
import { FLOORS, FLOOR_EL, floorName } from '../data/floors';
import type { V3 } from './core/math';
import { Menu } from './ui/menu';
import { settings, onSettings, placeShown } from './ui/settings';
import { Diag } from './ui/diag';
import { layerOf, type Layer } from './world/layers';
import { ownOf } from './world/systems';
import { Plant } from './world/plant';
import { PlantView } from './render/plant_view';
import { SystemsPanel } from './ui/systems_panel';
import { LiftView } from './render/lift_view';
import { DoorView } from './render/door_view';
import { CoverView } from './render/cover_view';
import { PlantSound } from './ui/plant_sound';

const Q = new URLSearchParams(location.search);
const loadEl = document.getElementById('load')!, barEl = loadEl.querySelector('i') as HTMLElement, msgEl = loadEl.querySelector('.s') as HTMLElement;
const hud = document.getElementById('hud')!, help = document.getElementById('help')!, cross = document.getElementById('cross')!;
const say = (f: number, s: string) => { barEl.style.width = `${Math.round(f * 100)}%`; msgEl.textContent = s; };

interface App {
  renderer: THREE.WebGPURenderer; gpu: boolean; scene: THREE.Scene; cam: THREE.PerspectiveCamera; input: Input;
  world?: World; built?: Built; player?: Player; doors: Door[];
  /** v2.19.10: the valves, switches and machines: how they stand, are seen and are heard */
  plant?: Plant; view?: PlantView; sound?: PlantSound; cars?: LiftView[]; hands?: DoorView; covers?: CoverView;
  offscreen: boolean; frames: number; fps: number;
  /** v2.0.22: 'menu' (the main menu), 'play' (walking), 'pause' (the pause menu over the frozen walk) */
  state: 'menu' | 'play' | 'pause'; menu?: Menu;
  /** v2.19.11: V: the layers and systems over the walk */
  systems?: SystemsPanel;
  /** v2.0.23: Tab frees the mouse without pausing (the walk goes on; a click on the view takes the pointer back) */
  freeMouse: boolean;
  /** v2.0.24: loading now; v2.1.16: the hidden layers the loaded level was last switched to; the layers it has */
  loading: boolean; layersNow?: string; layersPresent?: Set<Layer>;
  /** v2.0.27: measurements (frame times, GPU time, counts) */
  diag: Diag;
  /** v2.22.10: the floor that is loaded (WHOLE: all), and is it with its equipment */
  floor: string; works: boolean;
  /** load times (ms) and the JS heap (MB) after each loading step; the drawn geometry's memory (bytes) */
  loadMs?: Record<string, number>; loadHeap?: Record<string, number>; geoBytes?: number;
  /** v2.0.38: the raw screenshot (P) being taken (the walk holds) */
  photo?: boolean;
}

async function boot() {
  say(0.02, 'starting the renderer');
  // v2.7.3: no raised limits (the light atlas needed them); MSAA for the edges (the temporal AA went with the lit renderer)
  const renderer = new THREE.WebGPURenderer({ antialias: true, trackTimestamp: true, forceWebGL: Q.has('gl'), powerPreference: 'high-performance' } as ConstructorParameters<typeof THREE.WebGPURenderer>[0]);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.prepend(renderer.domElement);
  await renderer.init();
  const backend = renderer.backend as unknown as { isWebGPUBackend?: boolean; device?: GPUDevice };
  const gpu = !!backend.isWebGPUBackend;
  if (gpu && backend.device) void backend.device.lost.then(i => console.error('GPU device lost: ' + i.reason + ' ' + i.message));
  if (gpu && backend.device) backend.device.addEventListener('uncapturederror', (e: Event) => console.error('GPU error: ' + (e as GPUUncapturedErrorEvent).error.message));
  const cam = new THREE.PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.25, 8000);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(DEV_SKY);
  const app: App = {
    renderer, gpu, scene, cam, input: new Input(renderer.domElement), doors: [],
    offscreen: Q.has('offscreen'), state: 'play', freeMouse: false, frames: 0, fps: 0, loading: false, diag: new Diag(), floor: asked(), works: false,
  };
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  // v2.0.24: opening the page starts the engines only (renderer, input, menus); the site loads when Explore is chosen.  QA runs
  // (?offscreen) and ?nomenu load it at once.
  const menus = !app.offscreen && !Q.has('nomenu');
  if (Q.has('equipment')) settings.equipment = true;
  if (!menus) { await loadScene(app); loadEl.style.display = 'none'; }
  else {
    loadEl.style.display = 'none';
    app.menu = new Menu({
      explore: () => { void explore(app); },
      resume: () => play(app),
      mainMenu: () => { app.state = 'menu'; app.menu!.showMain(); applyUi(app); },
      places: () => sitePlaces(app),
      floor: () => app.floor, goTo: id => { void goTo(app, id); },
    });
    app.state = 'menu'; app.menu.showMain(); app.systems = new SystemsPanel(() => sitePlaces(app), () => showSystems(app, false));
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) { app.freeMouse = false; return; }
      if (app.state === 'play' && app.systems?.open && !app.freeMouse) { app.freeMouse = true; showSystems(app, false); return; }   // Esc while looking round with the panel open: the panel goes, not the walk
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
    // its due time (half a refresh early at most)
    if (cap > 0 && !app.offscreen) {
      const P = 1000 / cap;
      if (now < nextAt - vsync / 2) return;
      nextAt = now - nextAt > P ? now + P : nextAt + P;
    }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    fpsN++; if (now - fpsT > 500) { app.fps = (fpsN * 1000) / (now - fpsT); fpsT = now; fpsN = 0; }
    app.diag.loops++;
    frame(app, dt);
    app.diag.cpu.add(performance.now() - now); app.diag.commit();
    diagTick(app);
  });
  (window as unknown as { __WTC: unknown }).__WTC = qaHook(app);
}

/** the floor the page's address asks for (?floor=B2, ?floor=all), else the newest */
const asked = (): string => { const q = Q.get('floor') ?? ''; return q.toLowerCase() === WHOLE ? WHOLE : floorOf(q)?.id ?? NEWEST; };
const floorTitle = (id: string) => id === WHOLE ? 'the whole site' : floorOf(id)!.name;
/** the floors lie beside the page; opened as a downloaded file (a browser lets that read nothing beside it) it has them from its own place on the web */
const HOME = location.protocol === 'file:' ? 'https://mrsquishyman.github.io/ExperienceWTC/' : '';
/** the floors' files as they came (small: some megabytes in all), so that a floor is fetched once */
const files = new Map<string, Promise<ArrayBuffer>>();
function file(name: string): Promise<ArrayBuffer> {
  let f = files.get(name); if (f) return f;
  f = fetch(`${HOME}floors/${name}?${__FLOORS__}`).then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer(); }).catch(e => { files.delete(name); throw location.protocol === 'file:' ? new Error(`the floors come from ${HOME}: they could not be had from there`) : e; });
  files.set(name, f); return f;
}
async function fetchWorld(id: string, works: boolean): Promise<World> {
  const all = id === WHOLE ? [...PAGE_FLOORS.map(f => f.id), OUTSIDE] : [id]; let done = 0; for (const q of all) void file(`${q}.bin`).catch(() => undefined);
  const packs: { head: PackHead; col: Columns }[] = []; for (const q of all) { packs.push(await readPack(await file(`${q}.bin`))); say(0.05 + 0.35 * ++done / all.length, `loading ${floorTitle(id)}`); await new Promise(r => setTimeout(r, 0)); }
  const W = works ? JSON.parse(new TextDecoder().decode(await file('works.json'))) as Works : null;
  if (packs.some(q => q.head.v !== PACK || q.head.build !== __FLOORS__) || W && W.build !== __FLOORS__) throw new Error('a newer version of the page is out: load it again');
  burning = W?.burn ?? {}; const w = openPacks('Site', packs, W); if (id === WHOLE) w.spawn = packs[PAGE_FLOORS.findIndex(f => f.id === '1')].head.spawn; return w;
}
let burning: Record<string, number> = {};
/** how things stood, by their names, for the next floor: what was opened, switched, locked; where the elevators are */
interface Kept { doors: Map<string, Partial<Door>>; lifts: Map<string, { state: Lift['state']; doors: Partial<Door>[] }>; plant?: Plant }
const nameOfDoor = (d: Door) => d.plant?.id ?? `${d.label}|${d.hinge.map(v => v.toFixed(2)).join()}`, doorsOf = (l: Lift) => [...l.doors, ...l.landings.flatMap(q => q.doors)];
let kept: Kept = { doors: new Map(), lifts: new Map() };
function keep(app: App) {
  for (const d of app.doors) if (!d.lift) kept.doors.set(nameOfDoor(d), { open: d.open, target: d.target, keyed: d.keyed, thrown: d.thrown, held: d.held }); for (const l of app.world?.lifts ?? []) kept.lifts.set(l.tag, { state: l.state, doors: doorsOf(l).map(({ open, target, hold, only, cab }) => ({ open, target, hold, only, cab })) }); kept.plant = app.plant ?? kept.plant;
}
function restore(w: World) {
  for (const d of w.doors) { const k = d.lift ? undefined : kept.doors.get(nameOfDoor(d)); if (!k) continue; Object.assign(d, k); if (!d.valve && d.open) placeDoor(d); }
  for (const l of w.lifts) { const k = kept.lifts.get(l.tag); if (!k) continue; l.state = k.state; doorsOf(l).forEach((d, i) => { Object.assign(d, k.doors[i]); if (d.open) placeDoor(d); }); }
}

/** load app.floor and make it ready; keepView: the body stays where it is */
async function loadScene(app: App, keepView = false) {
  app.loading = true; loadEl.style.display = 'flex'; say(0.02, `loading ${floorTitle(app.floor)}`); const equipment = settings.equipment;
  const was = keepView && app.player ? app.player : null; if (app.world) keep(app);
  if (app.built) { app.scene.remove(app.built.group); app.built.group.traverse(o => { (o as THREE.Mesh).geometry?.dispose(); }); app.built = undefined; }
  app.world = undefined; app.doors = []; app.plant = undefined; app.view = undefined; app.cars = undefined; app.hands = undefined; app.covers = undefined; app.sound?.stop(); app.sound = undefined; places = null;
  const ms: Record<string, number> = {}, heap: Record<string, number> = {}; let tp = performance.now();
  const lap = (k: string) => {
    const t = performance.now(); ms[k] = t - tp; tp = t;
    const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory; if (m) heap[k] = m.usedJSHeapSize / 1048576;   // v2.7.1
  };
  await new Promise(r => setTimeout(r, 0));
  const world = await fetchWorld(app.floor, equipment); restore(world); app.layersPresent = new Set(world.solids.map(s => layerOf(s.tag)));
  app.world = world; app.doors = world.doors; app.works = equipment; lap('world');
  say(0.45, `drawing ${floorTitle(app.floor)}`); await new Promise(r => setTimeout(r, 0));
  if (!CODED) await loadPageTextures();   // v2.15.2
  const built = app.built = buildDevMeshes(world); app.scene.add(built.group); applyLayers(app); lap('geometry');
  world.listeners.add(e => { if (e.kind === 'solid') { const s = world.solids[e.id], m = built.dynamic.get(e.id); if (m) placeMesh(m, s); } });
  detailAt = null;
  if (equipment) { app.plant = new Plant(world, sys => settings.working[sys], c => burning[c] ?? 0, kept.plant); app.view = new PlantView(world, built, app.plant, t => !shownTag(t)); app.cars = world.lifts.map(l => new LiftView(world, built, l)); }
  app.hands = new DoorView(app.doors, built); app.covers = new CoverView(world, built); app.sound = new PlantSound(world, app.plant ?? null, shownTag, at => !!app.player?.blocked(at), at => app.player?.walls(at) ?? 0);
  bodyIn(app, world); const body = app.player!;
  if (was) { body.p = [...was.p] as V3; body.yaw = was.yaw; body.pitch = was.pitch; body.god = was.god; body.vy = was.vy; body.crouch = was.crouch; }
  app.layersNow = undefined; softLayers(app);
  app.sound.prepare(); say(0.92, 'compiling shaders');
  body.update(0, app.input);
  await warmPipelines(app);
  lap('shaders'); app.loadMs = ms; app.loadHeap = heap; app.geoBytes = geometryBytes(built.group);
  loadEl.style.display = 'none'; app.loading = false; settingsStamp++; lastKey = ''; if (app.systems?.open) app.systems.show(true);   // (its list is the floor's own)
}
/** load another floor, or the same one again; a fault is said on the loading screen, which a click leaves */
async function load(app: App, keepView: boolean): Promise<boolean> {
  try { await loadScene(app, keepView); return true; } catch (e) {
    console.error(e); msgEl.textContent = String((e as Error)?.message || e); msgEl.style.color = '#e88'; app.world = undefined; app.built = undefined; app.player = undefined;
    loadEl.onclick = () => { loadEl.onclick = null; msgEl.style.color = ''; loadEl.style.display = 'none'; app.loading = false; if (app.menu) { app.state = 'menu'; app.menu.showMain(); applyUi(app); } }; return false;
  }
}
/** to a floor chosen in the menu */
async function goTo(app: App, id: string) {
  if (app.loading) return; const same = app.world && app.floor === id; app.floor = id; app.menu?.hide(); if (same) bodyIn(app, app.world!); else if (!await load(app, false)) return; play(app);
}
/** the floor one comes to: down a stair or a shaft, up a stair, in an elevator, flying (then only once one stays there) */
let awayFor = 0;
function follow(app: App, dt: number): boolean {
  const f = floorOf(app.floor), p = app.player; if (!f || !p || app.loading) return false;
  if (app.cars?.some((v, k) => app.world!.lifts[k].state.vel !== 0 && v.carries(p.p))) return false;   // (in a car: the floor it stops at, not each it passes)
  const el = elOf(p.p[1]), to = p.god ? floorAt(el + 5.4) : el < f.el - 3 || el > f.top - 0.3 ? floorAt(el) : f;
  awayFor = to === f ? 0 : awayFor + dt; if (to === f || p.god && awayFor < 0.4) return false; awayFor = 0; app.floor = to.id; void load(app, true); return true;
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

/** v2.19.10: the systems' places the loaded site has */
let places: string[] | null = null;
const sitePlaces = (app: App) => (places ??= app.world ? [...new Set(app.world.solids.map(s => ownOf(s.tag)))].filter(p => !p.endsWith('|')).sort() : null) ?? [];
/** v2.19.11: V: the layers and systems over the walk, which goes on: the mouse is free for it, and looks round again when it is shut */
function showSystems(app: App, on: boolean) {
  if (!app.systems || (on && app.state !== 'play')) return; app.systems.show(on); if (on) help.style.display = 'none'; if (app.input.touch) return;
  if (on) { app.freeMouse = true; if (document.pointerLockElement) document.exitPointerLock(); return; }
  app.input.lock(); setTimeout(() => { if (app.state === 'play' && !document.pointerLockElement && !app.systems!.open) toast('click the view to look around'); }, 400);   // (not given on an Esc: see play)
}
/** the layers hidden in the menu (or by ?hide=architectural,..., QA's views of the structure alone) */
function hiddenLayers(): Set<Layer> {
  const q = (Q.get('hide') ?? '').split(',');
  return new Set((Object.keys(settings.visible) as Layer[]).filter(l => !settings.visible[l] || q.includes(l)));
}
/** is what has this tag shown: its layer, and its own place under it (v2.19.10) */
const shownTag = (tag: string) => !hiddenLayers().has(layerOf(tag)) && placeShown(ownOf(tag));
/** v2.1.16: the hidden layers switched off in place: their meshes hidden, the body passes their solids (no reload) */
function softLayers(app: App) {
  const w = app.world; if (!w) return;
  const hid = hiddenLayers(), key = [...hid].filter(l => app.layersPresent?.has(l) ?? false).sort().join(',') + '|' + settings.hidden.join(',');
  if (key === app.layersNow) return;
  app.layersNow = key;
  const off = (s: { tag: string }) => !shownTag(s.tag);
  app.player?.setSkip(hid.size || settings.hidden.length ? off : null);
  applyLayers(app);
}
/** Explore: the floor as it was left, or its load, then the walk from its beginning */
const explore = (app: App) => goTo(app, app.floor);

/** the body at the start: its steps are heard, what is hidden is not there for it */
function bodyIn(app: App, w: World) {
  const p = app.player = new Player(w, app.cam); p.onStep = (on, gait, gain) => app.sound?.step(on, gait, gain); app.layersNow = undefined; softLayers(app);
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
  if (!walking) { help.style.display = 'none'; app.systems?.show(false); }
}
function applyLayers(app: App) {
  const hid = hiddenLayers();   // (v2.7.3: ?hide= hides the meshes too; it had reached only the body and the light)
  app.built?.group.traverse(o => { const l = o.userData.layer as Layer | undefined; if (l) { o.userData.layerOn = !hid.has(l) && (!settings.hidden.length || placeShown(o.userData.own ?? l)) && (!o.userData.inner || hid.has('structural') || hid.has('site') || (o.userData.inner === 'i' && hid.has('concrete'))) && (!o.userData.coated || hid.has('architectural')); o.visible = o.userData.layerOn; } });
  detailAt = null; updateDetail(app);   // (the far small plates of a layer shown again stay hidden from this moment, not from the next frame)
}
/** v2.0.26: the small plates (under 1 1/2 ft) are drawn only within so many ft (?detail=<ft>, 0: always); checked when the view has moved 4 ft.  (v2.7.3: no longer a setting: it went with the graphics options;
 *  v2.20.16, the user: "its starting to get very bogged down": 100 ft, it was 400, which on a level is all of them) */
const DETAIL_DIST = Q.has('detail') ? Number(Q.get('detail')) : 100;
let detailAt: THREE.Vector3 | null = null;
function updateDetail(app: App) {
  const p = app.cam.position;
  if (detailAt && detailAt.distanceTo(p) < 4) return;
  detailAt = p.clone();
  const sph = new THREE.Sphere();
  for (const o of app.built?.group.children ?? []) {
    if (!o.userData.detail) continue;
    const m = o as THREE.Mesh; sph.copy(m.geometry.boundingSphere!);
    o.visible = !!o.userData.layerOn && (DETAIL_DIST <= 0 || sph.center.distanceTo(p) - sph.radius < DETAIL_DIST);
  }
}
function applySettings(app: App) {
  if (app.cam.fov !== settings.fov) { app.cam.fov = settings.fov; app.cam.updateProjectionMatrix(); }
  applyUi(app); settingsStamp++;
  // a layer shown or hidden (v2.1.16, the user: no full restart): its meshes hidden, the body passes its solids
  if (app.world && !app.loading) { softLayers(app); if (settings.equipment !== app.works) void load(app, true); }   // (v2.22.10: the equipment switched on or off: the floor again, with what works or without it)
}
function frame(app: App, dt: number) {
  if (app.loading) return;   // the loading screen is up
  // v2.0.25: the main menu is a still picture of the site; nothing 3D is drawn behind it
  if (app.state !== 'play' && app.built) app.sound?.frame(dt, app.cam, false);
  if (app.state === 'menu') { hint(''); app.input.endFrame(); return; }
  const { input, player, world } = app; if (!player || !world) return;
  if (app.photo) { input.endFrame(); return; }   // the photo is being taken: everything holds
  if (app.state === 'play' && follow(app, dt)) { input.endFrame(); return; }
  if (app.state !== 'play') { hint(''); app.frames++; present(app); input.endFrame(); return; }   // the pause menu: the view holds
  const k = input.pressed;
  if (k.has('KeyV')) showSystems(app, !app.systems?.open);   // v2.19.11
  if (k.has('Escape') && app.systems?.open) { app.freeMouse = true; showSystems(app, false); input.endFrame(); return; }
  if (k.has('Escape') && app.menu) {   // touch (its MENU button) or a walk without the pointer taken
    if (document.pointerLockElement) document.exitPointerLock(); app.state = 'pause'; app.menu.showPause(); applyUi(app); input.endFrame(); return;
  }
  if (k.has('Tab') && !input.touch) {   // free the mouse (or take it back) without pausing
    if (document.pointerLockElement) { app.freeMouse = true; document.exitPointerLock(); } else { app.freeMouse = false; input.lock(); }
  }
  if (k.has('KeyP')) { input.endFrame(); void takePhoto(app); return; }
  if (k.has('KeyH')) { help.style.display = help.style.display === 'block' ? 'none' : 'block'; if (help.style.display === 'block' && app.systems?.open) showSystems(app, false); }
  if (k.has('KeyE') || k.has('Use')) {
    const d = doorAt(app), c = controlAt(app), it = c ? null : plantAt(app);
    if (c?.control.id === 'climb') { const w = c.control.way3!.map(q => [q[0], q[1] + c.lift.state.pos, q[2]] as V3); player.through = [w[1], player.p[1] > (w[0][1] + w[2][1]) / 2 ? w[0] : w[2]]; }
    else if (c) { press(c.lift, c.control.id); if (moveOf(c.control.id) === 'push') { const at = c.control.at; app.sound?.button([at[0], at[1] + (landingOf(c.control.id) ? 0 : c.lift.state.pos), at[2]]); } lastPress = k.has('KeyE') ? 'KeyE' : 'Use'; if (!HELD.has(c.control.id)) toast(hintOf(c.lift, c.control), 1200); }
    else if (it) { app.plant!.use(it); doorT = 0; }
    else if (d && !d.valve && !d.lift) { const k = lockAt(app, d); if (k) { k.keyed = !k.keyed; app.sound?.lock(lockOf(k)!.at, !!k.keyed); toast(k.lock!.latch ? (k.keyed ? 'bolted' : 'the bolt is drawn back') : k.keyed ? 'locked' : 'unlocked', 1500); } else if (d.locked) toast(`locked: ${d.locked}`); else if (lockedShut(d, player.p)) toast(shutWord(d, player.p)); else useDoor(d, player.p); }
    else if (coverAt(app) && !player.ladder) app.covers!.use(coverAt(app)!, player.p);
    else if (!player.ladder || k.has('KeyE')) player.useLadder();   // v2.6.9: take hold of a ladder (E or a click); E lets go
  }
  app.diag.time('walk', () => {
    player.update(dt, input);
    hint(player.ladder ? `${input.touch ? 'stick up / down' : 'W up   ·   S down   ·   E let go'}` : player.ladderAt() ? `${input.touch ? 'USE' : 'E'}   climb the ladder` : doorHint(app));
    // v2.16.0: the elevator: a button held as long as E is down (a click or a tap: for a second and a half)
    if (!(app.world?.lifts ?? []).some(l => l.state.held)) heldFor = 0;
    for (const l of app.world?.lifts ?? []) {
      l.dead = !!l.power && !!app.plant && !app.plant.isFed(l.power); l.dark = !!l.lights && !!app.plant && !app.plant.isFed(l.lights); l.shutoff = !!l.oil && !!app.plant && !app.plant.isOpen(l.oil); l.sinks = !!l.lower && !!app.plant?.by.has(l.lower) && app.plant.isOpen(l.lower); if (l.state.held) { heldFor += dt; if (lastPress === 'KeyE' ? !input.keys.has('KeyE') : heldFor > 1.5) release(l); }
      const q = l.doors[0].hinge, p = player.p; stepLift(l, dt, Math.abs(p[0] - q[0]) < (l.doors[0].reach ?? 2.25) + 0.35 && Math.abs(p[2] - q[2] - 0.4) < 1.3 && Math.abs(p[1] - q[1] - (l.state.key ? l.floors[l.state.keyAt].y : l.state.cab ? l.state.pos : 0)) < 3, true);
    }
    // (v2.20.3, the user: "the elevator cab doors stay at the floor it starts at on any trip, then when the bell rings they quickly zap back into place": the car's own leaves go with it, not only when they open or shut)
    app.cars?.forEach((v, k) => { const on = v.carries(player.p), by = v.step(dt); if (by && on) player.p[1] += by; if (by) for (const d of world.lifts[k].doors) placeDoor(d, (id, c, yaw) => world.moveSolid(id, c, yaw)); });
    app.covers?.step(dt);
    for (const d of app.doors) {
      if (d.valve) continue; const was = d.open, hand = app.hands?.step(d, dt, player.p), went = !hand?.wait && stepDoor(d, dt, player.p); if (!went && !hand?.moved) continue; settingsStamp++;
      if (went) placeDoor(d, (id, c, yaw) => world.moveSolid(id, c, yaw)); app.hands?.place(d); if (!went) continue; if (!d.lift) { if (was === 0) app.sound?.door(d, false); else if (d.open === 0) app.sound?.door(d, true); }
    }
    app.plant?.step(dt); app.cam.updateMatrixWorld(); app.view?.step(dt, app.cam); app.sound?.frame(dt, app.cam, true);
  });
  app.frames++;
  present(app);
  input.endFrame();
  if (app.frames % 6 === 0 && settings.showInfo) drawHud(app);
}

/**
 * Draw the frame, but only when something on screen can have changed (v2.0.26): the view moved, a door moved, or a setting changed.
 * A still view rests: the last frame stays on the screen, drawn afresh four times a second during the walk (nothing under the pause menu).
 * v2.8.8 (the user: "if I go still, the entire thing freezes ... i have to left click once for it to wake back up"): three brings the camera's
 * matrix up to date only while it draws, so a view that rested never saw itself move; the matrix is made here, every frame.
 */
let lastKey = '', quietFrames = 0, drawnAt = 0;
const STILL_BEAT = 250;   // ms
let drawnFrames = 0;      // (QA: the frames put on the screen)
function present(app: App) {
  app.cam.updateMatrixWorld();
  const m = app.cam.matrixWorld.elements, P = app.cam.projectionMatrix.elements;
  updateDetail(app);
  const key = `${m.map(x => x.toFixed(4)).join(',')}|${P[0].toFixed(4)},${P[5].toFixed(4)}|${app.doors.map(d => d.open.toFixed(3)).join(',')}|${settingsStamp}`;
  if (key !== lastKey || app.view?.moving || app.covers?.moving || app.cars?.some(v => v.moving)) quietFrames = 0; else quietFrames++;
  const beat = app.state === 'play' && performance.now() - drawnAt > STILL_BEAT;
  if (quietFrames > 1 && !beat && !app.offscreen) { app.diag.skipped++; return; }
  lastKey = key; drawnAt = performance.now();
  if (app.offscreen) return;   // QA: pictures through snapshot() only
  app.renderer.info.autoReset = false; app.renderer.info.reset();
  app.diag.time('draw', () => app.renderer.render(app.scene, app.cam)); drawnFrames++;
  const t = performance.now(), inf = app.renderer.info.render;
  app.diag.presented(t, inf.drawCalls, inf.triangles);
}

function diagLine(app: App): string {
  const d = app.diag, f = (x: number, k = 1) => (isFinite(x) ? x.toFixed(k) : '-');
  const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  return `${f(d.drawnFps, 0)} drawn/s (loop ${f(d.loopFps, 0)}, ${f(d.skippedPct, 0)}% idle) · ${f(d.interval.pct(0.5))}/${f(d.interval.pct(0.95))}/${f(d.interval.pct(0.99))} ms p50/95/99 · ` +
    `GPU ${d.gpuMs === null ? 'n/a' : f(d.gpuMs, 2) + ' ms'} · CPU ${f(d.cpu.pct(0.5), 2)} ms (draw ${f(d.part.draw.mean(), 2)}) · ${d.calls} calls ${(d.tris / 1000).toFixed(0)}k tris\n        ` +
    `load ${app.loadMs ? Object.entries(app.loadMs).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}s`).join(' · ') : '-'}  ·  ` +
    `memory: JS heap ${mem ? (mem.usedJSHeapSize / 1048576).toFixed(0) + ' MB' : 'n/a'}, geometry ${mb(app.geoBytes)}`;
}
const mb = (b?: number) => (b === undefined ? '-' : `${(b / 1048576).toFixed(0)} MB`);
/** twice a second: GPU time from the timestamp queries (when the device has them), the rates */
let gpuAt = 0, gpuDrawn = 0, gpuBusy = false;
function diagTick(app: App) {
  const t = performance.now(), d = app.diag;
  if (t - gpuAt > 500 && !gpuBusy && app.gpu) {
    gpuAt = t; gpuBusy = true; const frames = d.drawnTotal - gpuDrawn; gpuDrawn = d.drawnTotal;
    app.renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER).then(ms => { if (typeof ms === 'number' && ms > 0 && frames > 0) d.gpu(ms, 1); }).catch(() => undefined).finally(() => { gpuBusy = false; });
  }
  d.tick();
}

/**
 * v2.0.36: build every pipeline the level will need before the first frame: compileAsync compiles only what is visible and inside the
 * view, so every mesh is made visible and un-culled for one compile and one frame, then put back (no stall on the way to a new part).
 */
async function warmPipelines(app: App) {
  const kept: [THREE.Object3D, boolean, boolean][] = [];
  app.scene.traverse(o => { if ((o as THREE.Mesh).isMesh || (o as THREE.LineSegments).isLineSegments) { kept.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; } });
  try {
    await app.renderer.compileAsync(app.scene, app.cam);
    if (!app.offscreen) app.renderer.render(app.scene, app.cam);
  } finally {
    for (const [o, v, f] of kept) { o.visible = v; o.frustumCulled = f; }
    detailAt = null;   // the small plates' draw distance is applied again at the next frame
  }
}
const toastEl = document.createElement('div');
toastEl.style.cssText = 'position:fixed;left:50%;bottom:8%;transform:translateX(-50%);padding:8px 14px;background:rgba(10,12,15,.85);color:#e8e4d8;font:13px/1.3 system-ui,sans-serif;border-radius:5px;z-index:40;display:none;pointer-events:none';
document.body.appendChild(toastEl);
let toastTimer = 0;
function toast(s: string, ms = 3500) { toastEl.textContent = s; toastEl.style.display = 'block'; clearTimeout(toastTimer); if (ms) toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, ms) as unknown as number; }
// v2.6.9: what E would do here, under the middle of the view (the ladders)
const hintEl = document.createElement('div');
hintEl.style.cssText = 'position:fixed;left:50%;top:58%;transform:translateX(-50%);padding:6px 12px;background:rgba(10,12,15,.6);color:#e8e4d8;font:13px/1.3 system-ui,sans-serif;border-radius:5px;z-index:30;display:none;pointer-events:none;white-space:pre;text-align:center';
document.body.appendChild(hintEl);
let hintNow = '';
function hint(s: string) { if (s === hintNow) return; hintNow = s; hintEl.textContent = s; hintEl.style.display = s ? 'block' : 'none'; }
/** v2.15.1: the door under the middle of the view, within reach (its leaf, or what is fixed to it) */
function doorAt(app: App): Door | undefined {
  const hit = app.doors.length && app.player ? app.player.pick() : null; return hit ? app.doors.find(d => d.parts.some(p => p.s.id === hit.solid.id)) : undefined;
}
const eyeOf = (app: App): V3 => { const p = app.player!.cam.position; return [p.x, p.y, p.z]; };
/** v2.15.23: the door whose key cylinder is under the middle of the view (within 2 1/2") */
function lockAt(app: App, d: Door): Door | null {
  const hit = app.player?.pick(), k = lockOf(d); if (!hit || !k || !lockWorks(d, app.player!.p)) return null; const e = eyeOf(app), v = app.player!.cam.getWorldDirection(new THREE.Vector3());
  return [k.at, k.back].some(a => a && Math.hypot(e[0] + v.x * hit.t - a[0], e[1] + v.y * hit.t - a[1], e[2] + v.z * hit.t - a[2]) < 2.5 / 12) ? k.door : null;
}
/** v2.22.11: why a locked door does not open, in a word: a toilet stall is occupied, or bolted by oneself */
const shutWord = (d: Door, p: V3) => !lockOf(d)?.door.lock!.latch ? 'locked' : lockWorks(d, p) ? 'bolted' : 'occupied';
/** v2.19.10: the trench cover under the middle of the view */
function coverAt(app: App) { const h = app.player?.pick(); return h && app.covers?.of(h.solid); }
/** v2.19.10: the valve, the switch, the button under the middle of the view */
function plantAt(app: App): Door | null {
  if (!app.view || !app.player) return null; const v = app.player.cam.getWorldDirection(new THREE.Vector3()); return app.view.look(app.player.cam.position, v, app.player.pick(14)?.t ?? Infinity);
}
/** v2.16.0: the elevator's control under the middle of the view, within 5 ft: the nearest to the line of sight, no farther off it than its size */
let lastPress = 'KeyE', heldFor = 0;
function controlAt(app: App): { lift: Lift; control: Control } | null {
  const L = app.world?.lifts ?? []; if (!L.length || !app.player) return null; const e = eyeOf(app), v = app.player.cam.getWorldDirection(new THREE.Vector3()), hit = app.player.pick(); let best: { lift: Lift; control: Control } | null = null, off = 1;
  for (const lift of L) for (const control of lift.controls) {
    if (!offered(lift, control)) continue;
    const q = control.at.map((x, k) => x + (control.slide?.[k] ?? 0) * pairAt(lift, landingOf(control.id)?.at ?? 0)[0].open - e[k]), t = q[0] * v.x + q[1] * v.y + q[2] * v.z; if (t < 0.2 || t > (control.far ?? 5) || !control.both && q[0] * control.out[0] + q[2] * control.out[2] > 0 || (hit && hit.t < t - 0.35)) continue;
    const d = Math.hypot(q[0] - v.x * t, q[1] - v.y * t, q[2] - v.z * t) / control.r; if (d < off) { off = d; best = { lift, control }; }
  }
  return best;
}
let doorSaid = '', doorT = 0;
function doorHint(app: App): string {   // (looked for eight times a second)
  const t = performance.now(); if (t - doorT < 125) return doorSaid; doorT = t;
  const cv = app.player && !app.player.god ? coverAt(app) : null; if (cv) return (doorSaid = app.covers!.hint(cv, app.player!.p, app.input.touch ? 'USE' : 'E'));
  const p = app.player?.p; if (!p || !app.doors.some(d => Math.hypot(d.hinge[0] - p[0], d.hinge[1] - p[1], d.hinge[2] - p[2]) < 20)) return (doorSaid = '');
  const c = controlAt(app); if (c) return (doorSaid = `${app.input.touch ? 'USE' : 'E'}   ${hintOf(c.lift, c.control)}`);
  const it = plantAt(app); if (it) return (doorSaid = app.plant!.hint(it, app.input.touch ? 'USE' : 'E'));
  const d = doorAt(app), q = d && lockAt(app, d); if (d?.valve || d?.lift) return (doorSaid = ''); if (q) return (doorSaid = `${app.input.touch ? 'USE' : 'E'}   ${q.lock!.latch ? (q.keyed ? 'draw the bolt back' : 'bolt the stall') : q.keyed ? 'unlock the door' : 'lock the door'}`);
  if (d && lockedShut(d, p)) return (doorSaid = shutWord(d, p)); return (doorSaid = !d ? '' : d.locked ? `locked: ${d.locked}` : `${app.input.touch ? 'USE' : 'E'}   ${d.target > 0.5 ? 'close' : 'open'} the door`);
}
/** v2.0.38: the raw screenshot (P).  Long side 4K (?photo=<px> to change it), 32 sub-pixel samples (?photosamples=<n>), every small plate
 *  drawn whatever the distance; saved as a download */
async function takePhoto(app: App) {
  app.photo = true;
  const [W, H] = photoSize(app.renderer, Number(Q.get('photo')) || 3840), n = Math.max(1, Math.min(256, Number(Q.get('photosamples')) || 32));
  const kept: [THREE.Object3D, boolean][] = [];
  for (const o of app.built?.group.children ?? []) if (o.userData.detail) { kept.push([o, o.visible]); o.visible = !!o.userData.layerOn; }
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
    detailAt = null; settingsStamp++;   // draw the screen again
    app.photo = false;
  }
}
/** QA: the last photo */
let lastPhoto: Blob | null = null;
/** bumped when a setting changes (anything may look different) */
let settingsStamp = 0;

function drawHud(app: App) {
  const p = app.cam.position, el = elOf(p.y - 5.4);
  let fl = FLOORS[0]; for (const f of FLOORS) if (FLOOR_EL[f] <= el + 0.5) fl = f;
  hud.textContent =
    `1 WTC · v${__VERSION__} · ${floorTitle(app.floor)}${app.works ? ' · equipment working' : ''}\n` +
    `render  ${app.gpu ? 'WebGPU' : 'WebGL2'} · ${app.fps.toFixed(0)} fps · ${app.built!.drawCalls} meshes, ${(app.built!.tris / 1000).toFixed(1)}k tris\n` +
    `at      x ${p.x.toFixed(1)}  z ${p.z.toFixed(1)}  El ${fmtFt(el)}  (${floorName(fl)} level)${app.player!.god ? '  · GOD' : ''}\n` +
    `frame   ${diagLine(app)}\n` +
    'V layers and systems   H help and colour key';
}

const HELP = [
  'click        look (pointer lock)', 'W A S D      walk     Shift sprint   Ctrl crouch   Space jump',
  'G            god mode (fly: Space up, Ctrl down, Shift fast)', 'E / click    use (doors, ladders: W up, S down, E let go)',
  'V            layers and systems, without pausing', 'Tab          free the mouse / take it back (no pause)', 'Esc          pause menu (Options: layers, audio, controls)',
  'P            photo: the view alone, 4K, saved as a PNG', 'H            this help',
  '', 'COLOURS', CODED ? DEV_KEY : TRUE_KEY,
].join('\n');
help.textContent = HELP;

/** QA: render the view into a target, through the output transform (sRGB), and return it as a PNG data URL.
 *  (Headless Chrome on a machine without a graphics card cannot present a WebGPU canvas; this checks the same pixels without it.) */
let snapRT: THREE.RenderTarget | null = null, snapOut: THREE.RenderTarget | null = null, snapQuad: THREE.QuadMesh | null = null;
async function snapshot(app: App, W: number, H: number): Promise<string> {
  const r = app.renderer;
  if (!snapRT || snapRT.width !== W || snapRT.height !== H) {
    snapRT = new THREE.RenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    snapOut = new THREE.RenderTarget(W, H, { type: THREE.UnsignedByteType });
    const m = new THREE.MeshBasicNodeMaterial(); m.colorNode = renderOutput(texture(snapRT.texture), r.toneMapping, r.outputColorSpace);
    snapQuad = new THREE.QuadMesh(m);
  }
  updateDetail(app);
  const aspect = app.cam.aspect; app.cam.aspect = W / H; app.cam.updateProjectionMatrix();
  r.setRenderTarget(snapRT); r.render(app.scene, app.cam);
  r.setRenderTarget(snapOut); snapQuad!.render(r); r.setRenderTarget(null);
  app.cam.aspect = aspect; app.cam.updateProjectionMatrix();
  const px = await r.readRenderTargetPixelsAsync(snapOut!, 0, 0, W, H) as Uint8Array;
  const flip = !app.gpu;   // the WebGL fallback reads rows from the bottom
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) img.data.set(px.subarray(y * W * 4, (y + 1) * W * 4), (flip ? H - 1 - y : y) * W * 4);
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function qaHook(app: App) {
  return {
    get ready() { return !!app.built && !app.loading; },
    get booted() { return true; },
    get loading() { return app.loading; },
    get scene() { return app.world ? 'site' : ''; },
    get loadMs() { return app.loadMs; },
    get loadHeap() { return app.loadHeap; },
    /** v2.22.10: the floor that is loaded; another one; its equipment on or off (the caller waits for them) */
    places: () => sitePlaces(app), get floor() { return app.floor; }, get equipment() { return app.works; },
    goTo: async (id: string) => { if (app.floor !== id) { app.floor = id; await load(app, false); } return app.floor; }, equip: async (on: boolean) => { settings.equipment = on; if (app.works !== on) await load(app, true); },
    get gpu() { return app.gpu; },
    get drawn() { return drawnFrames; },
    stats: () => {
      let shown = 0; const by: Record<string, number> = {}; app.built?.group.traverse(o => { if (o !== app.built!.group && o.visible && o.userData.layer) { shown++; by[o.userData.layer] = (by[o.userData.layer] ?? 0) + 1; } });
      return { backend: app.gpu ? 'WebGPU' : 'WebGL2', draw: app.built!.drawCalls, shown, by, tris: app.built!.tris, fps: app.fps, solids: app.world!.solids.length, emitters: app.world!.emitters.length, geoBytes: app.geoBytes ?? 0 };
    },
    menu: () => ({ state: app.state, mode: app.menu?.mode ?? 'none', visible: { ...settings.visible }, working: { ...settings.working } }),
    /** the eye put at a place: its floor is loaded first where it is another (a promise) */
    view: async (p: V3, yaw: number, pitch: number) => { app.state = 'play'; app.menu?.hide(); const f = floorAt(elOf(p[1])).id; if (app.floor !== WHOLE && app.floor !== f) { app.floor = f; await load(app, false); } const pl = app.player!; pl.god = true; pl.p = [p[0], p[1] - 5.4, p[2]]; pl.yaw = yaw; pl.pitch = pitch; },
    heads: () => app.world!.heads,
    doors: () => app.doors.map(d => d.label), screen: (own = '') => app.plant!.screen(own), flows: () => [...app.plant!.flows],
    opened: (i: number) => app.doors[i].open,
    door: (i: number, open: number) => { const d = app.doors[i]; d.open = d.target = open; placeDoor(d, (id, c, yaw) => app.world!.moveSolid(id, c, yaw)); },
    /** v2.16.0: the elevator's controls and state (qa/lift_page.py) */
    lift: () => { const l = app.world!.lifts[0]; return { state: { ...l.state }, open: l.doors[0].open, hint: (doorT = 0, doorHint(app)), controls: l.controls.map(c => ({ id: c.id, at: c.at, out: c.out })) }; },
    /** v2.19.10: the plant (qa/plant_page.py): what is there and how it stands; E on one of them; the hint; what is heard */
    plant: () => !app.plant ? null : ({ items: app.plant!.items.map(d => ({ id: d.plant!.id, kind: d.plant!.kind, on: app.plant!.isOn(d), open: d.open, at: d.hinge, says: app.plant!.says(d) })), speed: Object.fromEntries(app.plant!.speed), shown: [...app.plant!.shown], lamps: [...app.built!.lamps].map(([c, L]) => [c, app.plant!.isLit(c), L.length]) }),
    /** v2.19.10: the body's feet; the trench covers; the doors that have a bar or a lever, and how far it is pressed */
    feet: () => [...app.player!.p], stand: (p?: V3) => { const b = app.player!; b.god = false; b.vy = 0; if (p) b.p = [...p] as V3; }, covers: () => app.covers!.list(), hands: () => app.hands!.list(),
    works: (k: 'mechanical' | 'electrical' | 'firealarm', on: boolean) => { settings.working[k] = on; }, use: (id: string) => { const d = app.plant!.by.get(id)!; app.plant!.use(d); }, hint: () => (doorT = 0, doorHint(app)), heard: () => app.sound!.playing(), noWalls: (on: boolean) => { app.sound!.open = on; }, listen: () => app.sound!.prepare(),
    solids: (tag: string) => app.world!.solids.filter(x => x.tag === tag).map(s => ({ id: s.id, c: s.c, h: s.h, yaw: s.yaw })),
    snapshot: (w = 1280, h = 720) => snapshot(app, w, h),
    step: (dt = 1 / 60) => frame(app, dt),
    /** QA: take a photo now (as P does) and return it as a data URL with its size */
    async photo(): Promise<{ url: string; bytes: number; busy: boolean }> {
      await takePhoto(app);
      const b = lastPhoto!; const url = await new Promise<string>(res => { const fr = new FileReader(); fr.onload = () => res(fr.result as string); fr.readAsDataURL(b); });
      return { url, bytes: b.size, busy: !!app.photo };
    },
  };
}

boot().catch(e => { console.error(e); msgEl.textContent = 'error: ' + (e?.message || e); msgEl.style.color = '#e88'; });
