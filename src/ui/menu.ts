// The main menu, the pause menu and the options (v2.0.22).  Plain DOM over the 3D view.  Title over a column of buttons on the left:
// Explore, Experience, Options, Exit.  v2.7.3 (the plain-colour viewer): Options are the layers, audio and controls (with the display);
// the graphics tab went with the lit renderer (tag v2.7.2).
import { MENU_STILL } from './menu_still';
import { uiSound } from './sound';
import { settings, placeShown, setPlace, changed, setVisible, setWorking, setEquipment, resetSettings, type Settings } from './settings';
import { PAGE_FLOORS, WHOLE } from '../page/floors';
import { LAYERS } from '../world/layers';
import { placeTree } from '../world/systems';

export interface MenuHandlers {
  explore(): void;          // start walking the site from the spawn
  resume(): void;           // back into the walk (pause menu)
  mainMenu(): void;         // leave the walk for the main menu
  floor(): string; goTo(id: string): void;   // v2.22.10: the floor one is on (WHOLE: all of them); to another
  places(): string[];       // v2.19.10: every system's place under its layer (systems.ts ownOf), once the site is loaded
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
#menu .rng{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}
#menu .rng span{font:12px ui-monospace,Menlo,monospace;color:#bdb8ac;text-align:right;min-width:44px;white-space:nowrap}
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
#menu .fold{cursor:pointer}#menu .fold::before{content:'\\25B8';display:inline-block;width:14px;color:#c9b98f}#menu .fold.open::before{content:'\\25BE'}
#menu tr.sub td{padding-top:2px;padding-bottom:2px}#menu tr.sub td:first-child{color:#bdb8ac;font-size:12.5px}
#menu .keys{font:12px/1.7 ui-monospace,Menlo,monospace;color:#bdb8ac;white-space:pre}
#menu .ver{position:absolute;left:22px;bottom:16px;font-size:11px;color:#9d998f;letter-spacing:.06em}
`;

type Tab = 'layers' | 'audio' | 'controls';

export class Menu {
  readonly root: HTMLElement;
  private nav: HTMLElement; private panel: HTMLElement;
  mode: 'main' | 'pause' | 'off' = 'off';
  private tab: Tab = 'layers';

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
    document.addEventListener('fullscreenchange', () => { const f = !!document.fullscreenElement; if (f !== settings.fullscreen) { settings.fullscreen = f; changed(); if (this.panel.classList.contains('on') && this.tab === 'controls') this.options(); } });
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
    this.buttons([['Explore', () => this.h.explore()], ['Floors', () => this.floors()], ['Experience', () => this.experience()], ['Options', () => this.options()], ['Exit', () => this.exit()]]);
    this.nav.querySelector<HTMLElement>('[data-m=experience]')!.classList.add('dim');   // nothing of September 11 is built yet
  }
  private pausedAt = 0;
  showPause() {
    this.pausedAt = performance.now();
    this.mode = 'pause'; this.root.className = 'on pause'; this.closePanel();
    this.buttons([['Resume', () => this.h.resume()], ['Floors', () => this.floors()], ['Options', () => this.options()], ['Main menu', () => this.h.mainMenu()]]);
  }
  hide() { this.mode = 'off'; this.root.className = ''; this.closePanel(); }

  private buttons(list: [string, () => void][]) {
    this.nav.replaceChildren(...list.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.dataset.m = t.toLowerCase().replace(' ', '-'); b.onclick = f; return b; }));
  }
  private openPanel(html: string) { this.panel.innerHTML = html; this.panel.classList.add('on'); }
  closePanel() { this.panel.classList.remove('on'); this.panel.innerHTML = ''; }

  /** v2.22.10: the page holds one floor at a time: which one (walking, it follows by itself) */
  private floors() {
    this.openPanel('<h2>Floors</h2><p style="color:#8d897f">One floor is loaded at a time. Walk up or down a stair and the next one follows.</p><div class="seg"></div><div class="foot"><span></span><button class="btn" data-a="back">Back</button></div>');
    const d = this.panel.querySelector('.seg')!; for (const [id, name] of [...PAGE_FLOORS.map(f => [f.id, f.name]), [WHOLE, 'The whole site (slow)']]) { const b = document.createElement('button'); b.textContent = name; b.dataset.floor = id; if (id === this.h.floor()) b.className = 'on'; b.onclick = () => this.h.goTo(id); d.append(b); }
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
  }
  private experience() {
    this.openPanel(`<h2>Experience</h2><p>The Experience mode is not built yet: none of its September 11 features exist. It will be a level of its own, loaded when chosen, as Explore is.</p><p style="color:#8d897f">Its sounds already have their own volume under Options → Audio.</p><div class="foot"><span></span><button class="btn" data-a="back">Back</button></div>`);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
  }
  private credits() {
    this.openPanel(`<h2>Credits</h2>
<p><b>1 World Trade Center</b> — a walkable reconstruction modelled plate by plate from the original construction drawings (the drawing books in the project's references).</p>
<p><b>Rendering</b>: <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> (MIT licence), WebGPU or WebGL2. This browser build is the true-colour viewer: every piece in its material\'s own colour, without light, for checking the structure.</p>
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
    const tabs: [Tab, string][] = [['layers', 'Layers'], ['audio', 'Audio'], ['controls', 'Controls']];
    this.openPanel(`<div class="tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="body"></div>
      <div class="foot"><button class="btn" data-a="reset">Defaults</button><button class="btn" data-a="back">Back</button></div>`);
    for (const b of Array.from(this.panel.querySelectorAll<HTMLElement>('[data-tab]'))) b.onclick = () => this.options(b.dataset.tab as Tab);
    this.panel.querySelector<HTMLElement>('[data-a=back]')!.onclick = () => this.closePanel();
    this.panel.querySelector<HTMLElement>('[data-a=reset]')!.onclick = () => { resetSettings(); this.options(); };
    const body = this.panel.querySelector<HTMLElement>('.body')!;
    ({ layers: () => this.layers(body), audio: () => this.audio(body), controls: () => this.controls(body) })[tab]();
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

  private audio(body: HTMLElement) {
    const n = document.createElement('p'); n.style.color = '#8d897f'; n.textContent = 'Nothing sounds of the environment or the Experience yet: their levels are kept for when it does.'; body.append(n);
    const V = settings.vol;
    const rows: [keyof typeof V, string, string][] = [['master', 'Master', ''], ['interface', 'Interface', 'menu clicks'], ['player', 'Player', 'steps, ladders, landing'], ['environment', 'Environment', 'wind, the plaza fountain, traffic'],
      ['building', 'Building', 'doors, alarms, panels, machinery'], ['experience', 'Experience', 'aircraft and the Experience mode\'s other sounds']];
    for (const [k, t, note] of rows) this.row(body, t, this.range(V[k], 0, 1, 0.05, v => `${Math.round(v * 100)}`, v => { V[k] = v; changed(); }), note);
  }
  private readonly unfolded = new Set<string>();
  private layers(body: HTMLElement) {
    const head = document.createElement('p'); head.style.color = '#8d897f';
    head.textContent = 'Layers to show. A hidden layer does not stop you: hide the concrete and you pass through its slabs.';
    const v = document.createElement('p'); v.textContent = "All of these, with every system under them, are in the walk's own menu: press V while walking."; body.append(v, head);
    const redraw = () => this.options('layers'), eq = this.toggle(settings.equipment, v => { setEquipment(v); if (this.visible) redraw(); }); eq.dataset.equipment = ''; this.row(body, 'Working equipment', eq, 'machines, power, water, fire alarm and elevators; the floor loads again with them');
    const t = document.createElement('table'); t.innerHTML = `<tr><th>Layer</th><th>Visible</th>${settings.equipment ? '<th>Working</th>' : ''}</tr>`; body.append(t);
    const add = (name: string, note: string, vis: HTMLElement | null, work: HTMLElement | null) => {
      const tr = document.createElement('tr');
      const a = document.createElement('td'); a.innerHTML = `${name}<small>${note}</small>`;
      const b = document.createElement('td'); b.className = 'c'; if (vis) b.append(vis); else b.innerHTML = '<small>—</small>';
      const c = document.createElement('td'); c.className = 'c'; if (work) c.append(work); else c.innerHTML = '<small>—</small>';
      tr.append(a, b); if (settings.equipment) tr.append(c); t.append(tr);
    };
    for (const L of LAYERS) {
      const vis = this.toggle(settings.visible[L.id], v => { setVisible(L.id, v); redraw(); });
      const work = settings.equipment && L.system ? this.toggle(settings.working[L.system], v => { setWorking(L.system!, v); redraw(); }) : null;
      vis.dataset.layer = L.id; if (work) work.dataset.system = L.system!;
      add(L.name, L.note, vis, work); const row = t.lastElementChild!, all = this.h.places().filter(p => p.startsWith(`${L.id}|`)); if (all.length < 2) continue;
      // v2.19.10: its systems, unfolded by its name, as in the game: a switch each, that shows what is so
      const name = row.querySelector('td')!, title = document.createElement('span'); title.className = 'fold' + (this.unfolded.has(L.id) ? ' open' : ''); title.textContent = L.name; name.firstChild!.replaceWith(title);
      title.onclick = () => { if (!this.unfolded.delete(L.id)) this.unfolded.add(L.id); redraw(); }; if (!this.unfolded.has(L.id)) continue;
      for (const { id, name, depth } of placeTree(L.id, all)) {
        const tr = document.createElement('tr'); tr.className = 'sub'; const on = all.some(p => (p === id || p.startsWith(`${id}/`)) && placeShown(p));
        const a = document.createElement('td'), b = document.createElement('td'); a.style.paddingLeft = `${30 + 16 * depth}px`; a.textContent = name; b.className = 'c'; const g = this.toggle(on, v => { setPlace(id, v, all); redraw(); }); g.dataset.place = id; b.append(g); tr.append(a, b, document.createElement('td')); t.append(tr);
      }
    }
  }
  private controls(body: HTMLElement) {
    const S = settings, ch = (f: (s: Settings) => void) => { f(S); changed(); this.options('controls'); };
    this.row(body, 'Frame rate limit', this.seg([[30, '30'], [60, '60'], [120, '120'], [0, 'Display']], S.fpsCap, v => ch(s => { s.fpsCap = v; })),
      'frames a second at most. A still view is drawn only four times a second: the GPU rests until something moves or changes');
    this.row(body, 'Display', this.seg([[false, 'Windowed'], [true, 'Fullscreen']], S.fullscreen, v => {
      if (v && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => undefined);
      if (!v && document.fullscreenElement) void document.exitFullscreen?.();
      ch(s => { s.fullscreen = v; });
    }));
    this.row(body, 'Field of view', this.range(S.fov, 45, 95, 1, v => `${v}°`, v => { S.fov = v; changed(); }));
    this.row(body, 'View bobbing', this.range(S.viewBob ?? 0.5, 0, 1, 0.05, v => (v === 0 ? 'off' : `${Math.round(v * 100)}%`), v => { S.viewBob = v; changed(); }), 'the head\'s rise and sway as you walk');
    this.row(body, 'Info overlay', this.seg([[true, 'Shown'], [false, 'Hidden']], S.showInfo, v => ch(s => { s.showInfo = v; })), 'version, position and elevation, frame rate, top left');
    // v2.1.17 (the user): walking speed, half the old walk (4.6 ft/s) to 80% of the run (11 ft/s); default the old walk + 15%
    this.row(body, 'Walking speed', this.range(S.walkSpeed ?? 5.3, 2.3, 8.8, 0.1, v => `${v.toFixed(1)} ft/s · ${(v * 0.6818).toFixed(1)} mph`, v => { S.walkSpeed = v; changed(); }), 'running (Shift) stays 11 ft/s');
    this.row(body, 'Mouse sensitivity', this.range(S.sensitivity, 0.2, 3, 0.05, v => v.toFixed(2), v => { S.sensitivity = v; changed(); }));
    this.row(body, 'Invert look', this.seg([[false, 'Normal'], [true, 'Inverted']], S.invertY, v => { S.invertY = v; changed(); }));
    const k = document.createElement('div'); k.className = 'keys';
    k.textContent = ['click        look (pointer lock)     Esc  pause', 'Tab          free the mouse without pausing (click or Tab again to look)', 'W A S D      walk   Shift sprint   Ctrl crouch   Space jump', 'G            fly (Space up, Ctrl down, Shift fast)',
      'E / click    use (doors, ladders: W up, S down, E let go)', 'V            layers and systems, without pausing', 'P            photo: the view alone at 4K, saved as a PNG', 'H            key help and the colour key'].join('\n');
    this.row(body, 'Keys', k);
  }
}
