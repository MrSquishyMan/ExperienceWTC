// v2.19.11 (the user: "can you add the newer layer menu to the git site too?"): the layers and systems as a menu of the walk's own, as in the game (V; SWTCMenu::SystemsPanel, v2.18.5): on the right over the
// view, the walk goes on.  A tab to each discipline; a switch to every layer, group and unit, each showing what is so; Function to a discipline alone.  Made of the loaded site's own list (systems.ts ownOf).
import { uiSound } from './sound';
import { settings, onSettings, placeShown, setPlace, setVisible, setWorking, setEquipment, showAll } from './settings';
import { layerOfSystem, type Layer, type System } from '../world/layers';
import { placeTree } from '../world/systems';

const CSS = `
#sys{position:fixed;z-index:4;right:14px;top:14px;bottom:14px;width:min(470px,calc(100vw - 28px));box-sizing:border-box;padding:14px 16px;display:none;flex-direction:column;background:rgba(14,15,18,.86);color:#ebe8e1;font:13px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;user-select:none;-webkit-user-select:none;touch-action:pan-y}
#sys.on{display:flex}
#sys button{all:unset;cursor:pointer;box-sizing:border-box}
#sys .hd,#sys .ln{display:flex;align-items:center;justify-content:space-between;gap:8px}
#sys .hd b{font-weight:400;font-size:14px;letter-spacing:.14em}
#sys .sm{color:#c9b98f;font-size:10.5px;letter-spacing:.06em;padding:2px 6px}#sys .sm:hover{color:#fff}
#sys .nt{color:#8d897f;font-size:11.5px;margin:4px 0 6px}
#sys .ln{padding:3px 10px 3px 0}
#sys .bar{display:flex;flex-wrap:wrap;margin:8px 0 4px;padding-bottom:4px;border-bottom:1px solid rgba(255,255,255,.12)}
#sys .bar button{padding:5px 8px;font-size:12px;letter-spacing:.04em;color:#a9a497}#sys .bar button.on,#sys .bar button:hover{color:#fff}
#sys .pg{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}
#sys .pg section{padding-bottom:16px}#sys .all{text-align:right;border-bottom:1px solid rgba(255,255,255,.12)}
#sys .nm{color:#d9d5cb;font-size:12.5px;padding:2px 0 2px 16px}
#sys .nm.g{color:#ebe8e1;font-size:13px;padding-left:0}#sys .nm.g::before{content:'+';display:inline-block;width:16px;color:#c9b98f}#sys .nm.g.open::before{content:'\\2212'}
#sys .off>.nm{color:#8d897f}
#sys .tg{flex:none;width:34px;height:18px;border-radius:9px;background:#3a3b40;position:relative}
#sys .tg::after{content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#ddd}
#sys .tg.on{background:#c9b98f}#sys .tg.on::after{left:18px;background:#111}#sys .tg:disabled{opacity:.35;cursor:default}
`;
const TABS: [string, [Layer, string, System?][]][] = [
  ['Site & Structure', [['site', 'SITE: the ground, the rock and the slurry wall'], ['structural', 'FRAMING'], ['concrete', 'STRUCTURAL CONCRETE: slabs, encasements, pits, foundations']]],
  ['Architectural', [['architectural', 'ARCHITECTURAL']]],
  ['Mechanical', [['mechanical', "MECHANICAL: a unit's switch takes its casing, fan and ductwork", 'mechanical']]],
  ['Plumbing', [['plumbing', 'PLUMBING', 'plumbing']]],
  ['Electrical', [['electrical', 'ELECTRICAL', 'electrical']]],
  ['Fire alarm', [['firealarm', 'FIRE ALARM', 'firealarm']]],
  ['Elevators', [['elevators', 'ELEVATORS', 'elevators']]],
];
const el = (tag: string, cls: string, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

export class SystemsPanel {
  readonly root = el('div', '');
  private tab = 0; private readonly opened = new Set<string>(); private readonly met = new Set<string>(); private page!: HTMLElement;
  /** what every switch and line shows, asked again at each change: a click never builds the list anew, so it stays where it was scrolled to */
  private shows: (() => void)[] = [];

  constructor(private readonly places: () => string[], private readonly close: () => void) {
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); this.root.id = 'sys'; document.body.append(this.root);
    // (a button here never takes the keyboard: Space still jumps)
    this.root.addEventListener('mousedown', e => { if ((e.target as HTMLElement).closest('button')) e.preventDefault(); });
    let over: Element | null = null; const target = (e: Event) => (e.target as HTMLElement).closest('button:not(:disabled)');
    this.root.addEventListener('mouseover', e => { const t = target(e); if (t && t !== over) uiSound.hover(); over = t; }); this.root.addEventListener('click', e => { if (target(e)) uiSound.select(); }, true);
    onSettings(() => { if (this.open) this.refresh(); });
  }
  get open() { return this.root.classList.contains('on'); }
  show(on: boolean) { if (on) this.build(); this.root.classList.toggle('on', on); }
  private refresh() { for (const f of this.shows) f(); }

  private toggle(label: string, id: string, on: () => boolean, set?: (v: boolean) => void): HTMLElement {
    const b = document.createElement('button'); b.disabled = !set; b.dataset.sw = id; b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label); b.onclick = () => set?.(!on());
    this.shows.push(() => { b.className = 'tg' + (on() ? ' on' : ''); b.setAttribute('aria-checked', String(on())); }); return b;
  }
  private line(label: string, t: HTMLElement) { const d = el('div', 'ln'); d.append(el('span', '', label), t); return d; }
  private button(text: string, cls: string, f: () => void) { const b = el('button', cls, text) as HTMLButtonElement; b.onclick = f; return b; }

  private build() {
    for (const p of this.places()) { const [l, path] = p.split('|'), k = path.indexOf('/'), g = `${l}|${path.slice(0, k)}`; if (k > 0 && !this.met.has(g)) { this.met.add(g); this.opened.add(g); } }   // (the towers open to begin with)
    this.shows = []; const head = el('div', 'hd'), bar = el('div', 'bar'); head.append(el('b', '', 'LAYERS & SYSTEMS'), this.button('CLOSE  (V)', 'sm close', this.close)); this.page = el('div', 'pg');
    TABS.forEach(([name], n) => { const b = this.button(name, '', () => { this.tab = n; this.fill(); }); b.dataset.tab = String(n); bar.append(b); this.shows.push(() => b.classList.toggle('on', this.tab === n)); });
    this.root.replaceChildren(head, el('div', 'nt', 'You can keep walking. Click the view to look round with this open, Tab for the mouse again.'), this.line('Working equipment', this.toggle('Working equipment', 'equipment', () => settings.equipment, v => setEquipment(v))), el('div', 'nt', 'Machines, power, water, fire alarm and elevators. The floor loads again with them.'), bar, this.page);
    this.frame = this.shows.length; this.fill();
  }
  private frame = 0;
  private fill() {
    this.shows.length = this.frame; this.page.replaceChildren(...TABS[this.tab][1].map(([layer, note, sys]) => this.layer(layer, note, sys))); this.page.scrollTop = 0; this.refresh();
  }
  private layer(layer: Layer, note: string, sys?: System): HTMLElement {
    const s = el('section', ''), all = this.places().filter(p => p.startsWith(`${layer}|`)); s.append(el('div', 'nt', note), this.line('Visibility', this.toggle(`${layer}: visibility`, layer, () => settings.visible[layer], v => setVisible(layer, v))));
    if (sys && settings.equipment) s.append(this.line('Function', this.toggle(`${sys}: function`, `work.${sys}`, () => settings.working[sys] && settings.visible[layerOfSystem(sys)], v => setWorking(sys, v))));
    if (!all.length) return s;
    const a = el('div', 'all'); a.append(this.button('SHOW ALL', 'sm', () => showAll(layer))); s.append(a);
    for (const q of placeTree(layer, all)) {
      const d = el('div', 'ln'), own = all.filter(p => p === q.id || p.startsWith(`${q.id}/`)), on = () => own.some(placeShown), over = q.over;
      const nm = q.group ? this.button(q.name, 'nm g', () => { if (!this.opened.delete(q.id)) this.opened.add(q.id); this.refresh(); }) : el('span', 'nm', q.name); if (q.group) nm.dataset.fold = q.id;
      d.style.paddingLeft = `${q.depth * 16}px`; d.append(nm, this.toggle(q.name, q.id, on, v => setPlace(q.id, v, all))); s.append(d);
      this.shows.push(() => { d.style.display = over.every(g => this.opened.has(g)) ? '' : 'none'; d.classList.toggle('off', !on()); if (q.group) nm.classList.toggle('open', this.opened.has(q.id)); });
    }
    return s;
  }
}
