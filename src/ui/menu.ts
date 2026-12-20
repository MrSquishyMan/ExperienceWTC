// The main menu, the pause menu and the options (v2.0.22).  Plain DOM over the 3D view: while the main menu shows, the camera
// circles the site (main.ts).  Title over a column of buttons on the left: Explore, Experience, Options, Exit.
import { MENU_STILL } from './menu_still';
import { uiSound } from './sound';
import { settings, changed, setVisible, setWorking, resetSettings, applyPreset, type Settings, type Preset } from './settings';
import { LAYERS, ELEVATORS, layerOfSystem } from '../world/layers';

export interface MenuHandlers {
  explore(): void;          // start walking the site from the spawn
  resume(): void;           // back into the walk (pause menu)
  mainMenu(): void;         // leave the walk for the main menu
  reloadWorld(): void;      // reload the level in place (Apply: textures and the traced light rebuilt; the page stays)
  /** the settings that need a level reload differ from those the loaded level was built with (null: no level loaded) */
  pending(): string[] | null;
  gpu: boolean;
}

const CSS = `
#menu .credits{display:none;position:absolute;right:22px;bottom:16px;color:#c9c4b8;font:13px/1 system-ui,sans-serif;text-decoration:none;opacity:.75;letter-spacing:.04em}
#menu.main .credits{display:block}#menu .credits:hover{opacity:1;text-decoration:underline}
#menu nav button.dim{opacity:.45}
#menu{position:fixed;inset:0;z-index:6;display:none;pointer-events:none;font:14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#ebe8e1}
#menu.on{display:block}
#menu.main{background:#0d0f12 center/cover no-repeat;background-image:var(--still)}
#menu .shade{position:absolute;inset:0 auto 0 0;width:min(560px,92vw);background:linear-gradient(90deg,rgba(6,7,9,.86) 0,rgba(6,7,9,.66) 62%,rgba(6,7,9,0) 100%);pointer-events:none}
#menu.pause .shade{width:100vw;background:rgba(6,7,9,.55)}
#menu .col{position:absolute;left:clamp(20px,6vw,90px);top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:34px;pointer-events:auto;width:300px}
#menu h1{margin:0;font-weight:300;font-size:30px;letter-spacing:.22em;line-height:1.15;text-transform:uppercase}
#menu h1 small{display:block;margin-top:10px;font-size:11px;letter-spacing:.18em;color:#a9a497;font-weight:400}
#menu nav{display:flex;flex-direction:column;gap:4px}
#menu nav button{all:unset;cursor:pointer;padding:9px 0 9px 16px;font-size:19px;letter-spacing:.14em;text-transform:uppercase;color:#d9d5cb;border-left:2px solid transparent;transition:color .12s,border-color .12s,padding .12s}
#menu nav button:hover,#menu nav button:focus-visible{color:#fff;border-left-color:#c9b98f;padding-left:22px}
#menu .panel{position:absolute;left:calc(clamp(20px,6vw,90px) + 330px);top:50%;transform:translateY(-50%);width:min(640px,calc(100vw - clamp(20px,6vw,90px) - 360px));max-height:82vh;overflow:auto;
  background:rgba(14,15,18,.9);border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:18px 22px;pointer-events:auto;display:none}
#menu .panel.on{display:block}
@media (max-width:900px){#menu .panel{left:12px;right:12px;width:auto;top:auto;bottom:12px;transform:none;max-height:60vh}}
#menu .tabs{display:flex;gap:2px;margin:-4px 0 14px;border-bottom:1px solid rgba(255,255,255,.1)}
#menu .tabs button{all:unset;cursor:pointer;padding:8px 14px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#a9a497;border-bottom:2px solid transparent;margin-bottom:-1px}
#menu .tabs button.on{color:#fff;border-bottom-color:#c9b98f}
#menu h2{margin:0 0 12px;font-size:13px;letter-spacing:.16em;text-transform:uppercase;font-weight:500}
#menu .row{display:grid;grid-template-columns:170px 1fr;align-items:center;gap:6px 14px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)}
#menu .row .lab{color:#d9d5cb}
#menu .row .note{grid-column:2;font-size:11.5px;color:#8d897f}
#menu .seg{display:flex;flex-wrap:wrap;gap:4px}
#menu .seg button{all:unset;cursor:pointer;padding:4px 10px;border:1px solid rgba(255,255,255,.16);border-radius:3px;font-size:12px;color:#cfcabe}
#menu .seg button.on{background:#c9b98f;color:#111;border-color:#c9b98f}
#menu .seg button:disabled{opacity:.35;cursor:default}
#menu input[type=range]{width:100%;accent-color:#c9b98f}
#menu .rng{display:grid;grid-template-columns:1fr 44px;gap:8px;align-items:center}
#menu .rng span{font:12px ui-monospace,Menlo,monospace;color:#bdb8ac;text-align:right}
#menu table{width:100%;border-collapse:collapse;font-size:13px}
#menu th{font-weight:500;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a9a497;text-align:center;padding:4px 6px 8px}
#menu th:first-child{text-align:left}
#menu td{padding:8px 6px;border-top:1px solid rgba(255,255,255,.06);vertical-align:top}
#menu td.c{text-align:center;width:96px}
#menu td small{display:block;color:#8d897f;font-size:11.5px}
#menu .tg{all:unset;cursor:pointer;display:inline-block;width:34px;height:18px;border-radius:9px;background:#3a3b40;position:relative;transition:background .12s}
#menu .tg::after{content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#ddd;transition:left .12s}
#menu .tg.on{background:#c9b98f}#menu .tg.on::after{left:18px;background:#111}
#menu .tg:disabled{opacity:.35;cursor:default}
#menu .foot{display:flex;gap:10px;justify-content:space-between;margin-top:16px}
#menu .btn{all:unset;cursor:pointer;padding:7px 14px;border:1px solid rgba(255,255,255,.2);border-radius:3px;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
#menu .btn:hover{border-color:#c9b98f;color:#fff}
#menu p{margin:0 0 10px;color:#cfcabe}
#menu .keys{font:12px/1.7 ui-monospace,Menlo,monospace;color:#bdb8ac;white-space:pre}
#menu .ver{position:absolute;left:22px;bottom:16px;font-size:11px;color:#9d998f;letter-spacing:.06em}
`;

type Tab = 'graphics' | 'audio' | 'gameplay' | 'controls';

export class Menu {
  readonly root: HTMLElement;
  private nav: HTMLElement; private panel: HTMLElement;
  mode: 'main' | 'pause' | 'off' = 'off';
  private tab: Tab = 'graphics';

  constructor(private h: MenuHandlers) {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.root = document.createElement('div'); this.root.id = 'menu';
    this.root.innerHTML = `<div class="shade"></div><div class="col"><h1>World <br>Trade <br>Center<small>a walkable reconstruction · v${__VERSION__}</small></h1><nav></nav></div><div class="panel"></div><div class="ver">the structure as drawn · plates, columns and trees from the original drawing books</div>`;
    this.root.style.setProperty('--still', `url(${MENU_STILL})`);
    // v2.0.27: credits, a text link at the bottom right of the main menu
    const cr = document.createElement('a'); cr.className = 'credits'; cr.textContent = 'Credits'; cr.href = '#'; cr.dataset.a = 'credits';
    cr.onclick = e => { e.preventDefault(); this.credits(); }; this.root.appendChild(cr);   // v2.0.25: a still of the site, not the live view
    document.body.appendChild(this.root);
    this.nav = this.root.querySelector('nav')!; this.panel = this.root.querySelector('.panel')!;
    document.addEventListener('fullscreenchange', () => { const f = !!document.fullscreenElement; if (f !== settings.fullscreen) { settings.fullscreen = f; changed(); if (this.panel.classList.contains('on') && this.tab === 'graphics') this.options(); } });
    // v2.0.40: interface sounds: a tick when the pointer comes onto a button, a click when one is chosen
    const target = (e: Event) => (e.target as HTMLElement | null)?.closest?.('button, .btn, .tg, .seg button, input[type=range], a') as HTMLElement | null;
    let over: HTMLElement | null = null;
    this.root.addEventListener('mouseover', e => { const t = target(e); if (t && t !== over && !t.classList.contains('dim')) uiSound.hover(); over = t; });
    this.root.addEventListener('click', e => { if (target(e)) uiSound.select(); }, true);
    // Esc: closes an open panel; v2.0.40: on the pause menu itself, back into the walk (the user)
    addEventListener('keydown', e => {
      if (e.code !== 'Escape' || e.repeat) return;
      if (this.panel.classList.contains('on')) { this.closePanel(); e.preventDefault(); }
      else if (this.mode === 'pause' && performance.now() - this.pausedAt > 250) { e.preventDefault(); this.h.resume(); }   // not the Esc that paused
    });
  }
  get visible() { return this.mode !== 'off'; }

  showMain() {
    this.mode = 'main'; this.root.className = 'on main'; this.closePanel();
    this.buttons([['Explore', () => this.h.explore()], ['Experience', () => this.experience()], ['Options', () => this.options()], ['Exit', () => this.exit()]]);
    this.devTag();
    this.nav.querySelector<HTMLElement>('[data-m=experience]')!.classList.add('dim');   // nothing of September 11 is built yet
  }
  /** Explore says so when it will open the dev view */
  private devTag() { const b = this.nav.querySelector<HTMLElement>('[data-m=explore]'); if (b) b.textContent = settings.devMode ? 'Explore (dev view)' : 'Explore'; }
  private pausedAt = 0;
  showPause() {
    this.pausedAt = performance.now();
    this.mode = 'pause'; this.root.className = 'on pause'; this.closePanel();
    this.buttons([['Resume', () => this.h.resume()], ['Options', () => this.options()], ['Main menu', () => this.h.mainMenu()]]);
  }
  hide() { this.mode = 'off'; this.root.className = ''; this.closePanel(); }

  private buttons(list: [string, () => void][]) {
    this.nav.replaceChildren(...list.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.dataset.m = t.toLowerCase().replace(' ', '-'); b.onclick = f; return b; }));
  }
  private openPanel(html: string) { this.panel.innerHTML = html; this.panel.classList.add('on'); }
  closePanel() { this.panel.classList.remove('on'); this.panel.innerHTML = ''; }

  private experience() {
    this.openPanel(`<h2>Experience</h2><p>The Experience mode is not built yet: none of its September 11 features exist. It will be a level of its own, loaded when chosen, as Explore is.</p><p style="color:#8d897f">Its sounds already have their own volume under Options → Audio.</p><div class="foot"><span></span><button class="btn" data-a="back">Back</button></div>`);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
  }
  private credits() {
    this.openPanel(`<h2>Credits</h2>
<p><b>1 World Trade Center</b> — a walkable reconstruction modelled plate by plate from the original construction drawings (the drawing books in the project's references).</p>
<p><b>Rendering</b>: <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> (MIT licence), WebGPU; the light engine, sky and materials are this project's own.</p>
<p><b>Materials</b>: scanned surfaces from <a href="https://polyhaven.com" target="_blank" rel="noopener">Poly Haven</a> (Powered by Poly Haven), CC0 (public domain): the steel's paint (Green Metal Rust by Rob Tuytel, recoloured to the red-oxide primer), the bedrock (Rock Face 04 by Dimitrios Savva), the fill (Brown Mud Dry by Rob Tuytel), the filter stone and the track ballast (Gravel Floor 02 by Jenelle van Heerden and Dimitrios Savva), the slurry wall (Concrete Wall 006 by Charlotte Baglioni and Dario Barresi), the rough concrete: footings, encasements (Rough Concrete by Dimitrios Savva), the smooth concrete: slabs and walls (Brushed Concrete by Dimitrios Savva and Dario Barresi), and the concrete block walls (Concrete Block Wall by Charlotte Baglioni). The other surfaces are generated here.</p>
<p style="color:#8d897f">Version ${__VERSION__}.</p>
<div class="foot"><span></span><button class="btn" data-a="back">Back</button></div>`);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
  }
  private exit() {
    try { window.close(); } catch { /* not allowed */ }
    // a page a person opened cannot close itself: say so
    this.openPanel(`<h2>Exit</h2><p>The browser keeps a page you opened yourself open: close this tab or window to leave.</p><p style="color:#8d897f">Your settings are kept for next time.</p><div class="foot"><span></span><button class="btn" data-a="back">Back</button></div>`);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
  }

  // ------------------------------------------------------------------ options
  options(tab: Tab = this.tab) {
    this.tab = tab;
    const tabs: [Tab, string][] = [['graphics', 'Graphics'], ['audio', 'Audio'], ['gameplay', 'Gameplay'], ['controls', 'Controls']];
    this.openPanel(`<div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="body"></div>
      <div class="foot"><button class="btn" data-a="reset">Defaults</button><button class="btn" data-a="back">Back</button></div>`);
    for (const b of Array.from(this.panel.querySelectorAll<HTMLElement>('[data-tab]'))) b.onclick = () => this.options(b.dataset.tab as Tab);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
    this.panel.querySelector<HTMLElement>('[data-a=reset]')!.onclick = () => { resetSettings(); this.options(); };
    const body = this.panel.querySelector<HTMLElement>('.body')!;
    ({ graphics: () => this.graphics(body), audio: () => this.audio(body), gameplay: () => this.gameplay(body), controls: () => this.controls(body) })[tab]();
  }

  private row(body: HTMLElement, label: string, ctl: HTMLElement, note = '') {
    const r = document.createElement('div'); r.className = 'row';
    const l = document.createElement('div'); l.className = 'lab'; l.textContent = label;
    r.append(l, ctl); if (note) { const n = document.createElement('div'); n.className = 'note'; n.textContent = note; r.append(n); }
    body.append(r);
  }
  private seg<T>(opts: [T, string, boolean?][], cur: T, set: (v: T) => void): HTMLElement {
    const d = document.createElement('div'); d.className = 'seg';
    for (const [v, t, dis] of opts) {
      const b = document.createElement('button'); b.textContent = t; if (v === cur) b.className = 'on'; b.disabled = !!dis;
      b.onclick = () => { set(v); for (const x of Array.from(d.children)) x.classList.remove('on'); b.classList.add('on'); };
      d.append(b);
    }
    return d;
  }
  private range(v: number, min: number, max: number, step: number, fmt: (v: number) => string, set: (v: number) => void): HTMLElement {
    const d = document.createElement('div'); d.className = 'rng';
    const i = document.createElement('input'); i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(v);
    const s = document.createElement('span'); s.textContent = fmt(v);
    i.oninput = () => { const x = Number(i.value); s.textContent = fmt(x); set(x); };
    d.append(i, s); return d;
  }
  private toggle(on: boolean, set: (v: boolean) => void, disabled = false): HTMLButtonElement {
    const b = document.createElement('button'); b.className = 'tg' + (on ? ' on' : ''); b.disabled = disabled; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on));
    b.onclick = () => set(!b.classList.contains('on')); return b;
  }

  private graphics(body: HTMLElement) {
    const S = settings, redraw = () => this.options('graphics');
    const ch = (f: (s: Settings) => void, custom = true) => { f(S); if (custom) S.preset = 'custom'; changed(); redraw(); };
    this.row(body, 'Quality preset', this.seg<Preset>([['battery', 'Battery'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra', !this.h.gpu], ['custom', 'Custom', true]], S.preset,
      v => { if (v !== 'custom') { applyPreset(v); redraw(); } }), 'sets everything below but display and field of view. Battery: High\'s look for a laptop on battery (30 fps, 75% upscaled). Ultra needs WebGPU');
    this.row(body, 'Frame rate limit', this.seg([[30, '30'], [60, '60'], [120, '120'], [0, 'Display']], S.fpsCap, v => ch(s => { s.fpsCap = v; })),
      'frames a second at most (live). A still view draws nothing at all: the GPU rests until something moves or changes');
    this.row(body, 'Temporal AA', this.seg([[true, 'On'], [false, 'Off']], S.taa, v => ch(s => { s.taa = v; })),
      'smooths the edges of thin plates over several frames and rebuilds full resolution from the resolution below (live)');
    this.row(body, 'Display', this.seg([[false, 'Windowed'], [true, 'Fullscreen']], S.fullscreen, v => {
      if (v && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => undefined);
      if (!v && document.fullscreenElement) void document.exitFullscreen?.();
      ch(s => { s.fullscreen = v; }, false);
    }));
    this.row(body, 'Resolution', this.seg([[0.5, '50%'], [0.67, '67%'], [0.75, '75%'], [1, '100%']], S.renderScale, v => ch(s => { s.renderScale = v; })), 'the scene\'s resolution, of the screen\'s own (live); with temporal AA it is upscaled to full');
    this.row(body, 'Field of view', this.range(S.fov, 45, 95, 1, v => `${v}°`, v => { S.fov = v; changed(); }));
    this.row(body, 'View bobbing', this.range(S.viewBob ?? 0.5, 0, 1, 0.05, v => (v === 0 ? 'off' : `${Math.round(v * 100)}%`), v => { S.viewBob = v; changed(); }), 'the head\'s rise and sway as you walk');
    this.row(body, 'Sun shadows', this.seg([[0, 'Off'], [1, 'Low'], [2, 'Medium'], [3, 'High'], [4, 'Ultra']], S.shadows, v => ch(s => { s.shadows = v; })),
      'the sun\'s direct light drawn with cascaded shadow maps: 1024 px x 2, 2048 x 3, 2048 x 4, 4096 x 4 (live). Off: the sun as the traced light has it, at its detail');
    this.row(body, 'Light detail', this.seg([[1, 'Low'], [0.5, 'Medium'], [0.25, 'High', !this.h.gpu], [0.125, 'Ultra', !this.h.gpu]], S.lightTexel, v => ch(s => { s.lightTexel = v; })),
      'the traced light (fixtures, sky, every bounce): a sample every 1 ft, 6", 3", 1 1/2". Applies with Apply. Higher takes longer to settle.' + (this.h.gpu ? '' : ' Without WebGPU the light runs on the processor: Medium at most.'));
    this.row(body, 'Texture quality', this.seg([[1024, 'Medium'], [2048, 'High'], [4096, 'Ultra']], S.texSize, v => ch(s => { s.texSize = v; })),
      'surface textures (colour, relief, roughness, cavity) generated at 1024, 2048 or 4096 px a tile. Applies with Apply; Ultra takes a while to generate');
    this.row(body, 'Small plates', this.seg([[150, '150 ft'], [250, '250 ft'], [400, '400 ft'], [0, 'Always']], S.detailDist, v => ch(s => { s.detailDist = v; })),
      'plates under 1 1/2 ft (stiffeners, splice plates, small pieces) drawn within this distance; beyond it they are under a pixel (live)');
    this.row(body, 'Light settling', this.seg([[64, 'Fast'], [128, 'Medium'], [256, 'Fine'], [1024, 'Finest'], [0, 'Never stop']], S.lightSettle, v => ch(s => { s.lightSettle = v; })),
      'how long the traced light refines before the engine stops and the GPU rests (it wakes when a door, a lamp or a setting changes). Finer: less grain, longer at work');
    const pend = this.h.pending();
    const ap = document.createElement('div');
    const b = document.createElement('button'); b.className = 'btn'; b.dataset.a = 'apply'; b.textContent = pend && pend.length ? 'Apply: reload the level' : 'Reload the level';
    b.disabled = pend === null; b.onclick = () => this.h.reloadWorld(); ap.append(b);
    this.row(body, 'Apply', ap, pend === null ? 'no level is loaded: these are used when one loads' : pend.length ? `changed: ${pend.join(', ')}. The level reloads where you are; the page stays` : 'the level is up to date');
    this.row(body, 'Exposure', this.seg([[true, 'Auto'], [false, 'Fixed']], S.autoExposure, v => ch(s => { s.autoExposure = v; }, false)), 'auto: the eye adapting to the light');
    this.row(body, 'Exposure bias', this.range(S.exposureBias, -3, 3, 0.5, v => `${v > 0 ? '+' : ''}${v} EV`, v => { S.exposureBias = v; changed(); }));
    this.row(body, 'Info overlay', this.seg([[true, 'Shown'], [false, 'Hidden']], S.showInfo, v => ch(s => { s.showInfo = v; }, false)), 'renderer, light, position and elevation, top left');
  }
  private audio(body: HTMLElement) {
    const n = document.createElement('p'); n.style.color = '#8d897f'; n.textContent = 'The interface and the steps on metal (ladders, iron stairs, grating, plates) have sounds so far: the other levels are kept for when theirs arrive.'; body.append(n);
    const V = settings.vol;
    const rows: [keyof typeof V, string, string][] = [['master', 'Master', ''], ['interface', 'Interface', 'menu clicks'], ['player', 'Player', 'steps on metal, ladders, landing'], ['environment', 'Environment', 'wind, the plaza fountain, traffic'],
      ['building', 'Building', 'doors, alarms, panels, machinery'], ['experience', 'Experience', 'aircraft and the Experience mode\'s other sounds']];
    for (const [k, t, note] of rows) this.row(body, t, this.range(V[k], 0, 1, 0.05, v => `${Math.round(v * 100)}`, v => { V[k] = v; changed(); }), note);
  }
  private gameplay(body: HTMLElement) {
    const S = settings;
    // v2.6.2 (the user): the dev view, chosen on the main menu only
    const main = this.mode === 'main';
    const dv = this.seg<boolean>([[false, 'Live', !main], [true, 'Dev view', !main]], S.devMode, v => { S.devMode = v; changed(); this.devTag(); }); dv.dataset.dev = '1';
    this.row(body, 'View', dv, main ? 'Dev view: flat colours and drawn edges, no textures, light or shadows, so it loads much faster. For quick checks; the layers below still work. Used when you choose Explore'
      : 'changes only from the main menu');
    // v2.1.17 (the user): walking speed, half the old walk (4.6 ft/s) to 80% of the run (11 ft/s); default the old walk + 15%
    this.row(body, 'Walking speed', this.range(S.walkSpeed ?? 5.3, 2.3, 8.8, 0.1, v => `${v.toFixed(1)} ft/s · ${(v * 0.6818).toFixed(1)} mph`, v => { S.walkSpeed = v; changed(); }), 'running (Shift) stays 11 ft/s');
    const head = document.createElement('p'); head.style.color = '#8d897f';
    head.textContent = 'Layers to show, and the building systems that work. A system can be shown without working, but not work unseen. Only the structure is built so far: the other layers are empty until their parts arrive.';
    body.append(head);
    const t = document.createElement('table'); t.innerHTML = '<tr><th>Layer</th><th>Visible</th><th>Working</th></tr>'; body.append(t);
    const redraw = () => this.options('gameplay');
    const add = (name: string, note: string, vis: HTMLElement | null, work: HTMLElement | null) => {
      const tr = document.createElement('tr');
      const a = document.createElement('td'); a.innerHTML = `${name}<small>${note}</small>`;
      const b = document.createElement('td'); b.className = 'c'; if (vis) b.append(vis); else b.innerHTML = '<small>—</small>';
      const c = document.createElement('td'); c.className = 'c'; if (work) c.append(work); else c.innerHTML = '<small>—</small>';
      tr.append(a, b, c); t.append(tr);
    };
    for (const L of LAYERS) {
      const vis = L.id === 'structural' ? this.toggle(true, () => undefined, true) : this.toggle(settings.visible[L.id], v => { setVisible(L.id, v); redraw(); });
      const work = L.system ? this.toggle(settings.working[L.system], v => { setWorking(L.system!, v); redraw(); }) : null;
      vis.dataset.layer = L.id; if (work) work.dataset.system = L.system!;
      add(L.name, L.note, vis, work);
      if (L.id === 'architectural') {
        const w = this.toggle(settings.working.elevators, v => { setWorking('elevators', v); redraw(); }); w.dataset.system = 'elevators';
        add('&nbsp;&nbsp;↳ ' + ELEVATORS.name, ELEVATORS.note + (settings.visible[layerOfSystem('elevators')] ? '' : ' (hidden)'), null, w);
      }
    }
  }
  private controls(body: HTMLElement) {
    const S = settings;
    this.row(body, 'Mouse sensitivity', this.range(S.sensitivity, 0.2, 3, 0.05, v => v.toFixed(2), v => { S.sensitivity = v; changed(); }));
    this.row(body, 'Invert look', this.seg([[false, 'Normal'], [true, 'Inverted']], S.invertY, v => { S.invertY = v; changed(); }));
    const k = document.createElement('div'); k.className = 'keys';
    k.textContent = ['click        look (pointer lock)     Esc  pause', 'Tab          free the mouse without pausing (click or Tab again to look)', 'W A S D      walk   Shift sprint   Ctrl crouch   Space jump', 'G            fly (Space up, Ctrl down, Shift fast)',
      'E / click    use (doors)', '[ ]          exposure bias          O  auto exposure', 'P            photo: the view alone at 4K, saved as a PNG (waits for the light to settle; P again: now)', 'H            key help               T  engine test lab'].join('\n');
    this.row(body, 'Keys', k);
  }
}
