// v2.19.13 (the user: "FA panel buttons have some disabled, and the "screen" currently is not a screen ... the keypad is fully disabled"): the fire alarm panel's display and keys: what XNET 1's two lines say, and what each key
// does.  The keys are the MXL's MKB-4's own (its photograph); what the display says word for word, and what F1 - F4 answer, is ASSUMED.  The game's: WTCPlant.cpp `KeyIn`, `Screen`, line by line.
export interface Alarmed { id: string; unit: string; casing: boolean; label: string; on: boolean; station: boolean; stops: number }
export interface PanelNow { list: Alarmed[]; acked: number; silenced: number; power: boolean; stopped: number }
const digits = (id: string) => id.replace(/\D/g, ''), NOTE = 6, NEXT = 3;
export class Panel {
  typed = ''; pick = -1; note = ''; hold = false; private left = 0; private show = 0; private since = 0;
  constructor(private readonly now: () => PanelNow) {}
  private say(t: string) { this.note = t; this.left = NOTE; }
  key(k: string) {
    const P = this.now(), D = P.list.filter(q => !q.station), n = P.list.filter(q => q.on).length; this.note = '';
    if (/^\d$/.test(k)) { this.typed = (this.typed + k).slice(-6); return; }
    switch (k) {
      case 'CLEAR': this.typed = ''; this.pick = -1; this.hold = false; break;
      case 'ENTER': { const t = this.typed; this.typed = ''; if (!t) break; const at = D.findIndex(q => +digits(q.id) === +t || digits(q.id).endsWith(t)); if (at < 0) this.say(`NO DEVICE ${t}`); else this.pick = at; break; }
      case 'RIGHT': this.pick = (this.pick + 1) % Math.max(1, D.length); break; case 'LEFT': this.pick = (Math.max(0, this.pick) - 1 + D.length) % Math.max(1, D.length); break; case 'UP': this.pick = -1; break;
      case 'NEXT': if (n) { this.show++; this.since = 0; this.pick = -1; } else this.pick = (this.pick + 1) % Math.max(1, D.length); break;
      case 'HOLD': this.hold = !this.hold; this.say(this.hold ? 'DISPLAY HELD' : 'DISPLAY RUNS ON'); break;
      case 'HELP': this.say('TYPE A DEVICE NO (5039), THEN ENTER'); break; case 'PRINT': case 'FF': this.say('NO PRINTER CONNECTED'); break;
      case 'F1': this.say(`${D.length} DETECTORS, ${n} IN ALARM`); break; case 'F2': this.say(`${P.stopped} MACHINES STOPPED BY THE ALARM`); break;
      case 'F3': this.say(!n ? 'NO ALARM' : P.silenced >= n ? 'HORNS SILENCED' : 'HORNS SOUND'); break; case 'F4': this.say(P.power ? 'AC POWER NORMAL' : 'AC POWER FAILED, ON BATTERY'); break;
      case 'SUPV': this.say('NO SUPERVISORY SIGNAL'); break; case 'SEC': this.say('NO SECURITY SIGNAL'); break; case 'TRBL': this.say(P.power ? 'NO TROUBLE' : 'TROUBLE ACKNOWLEDGED'); break;
      default: this.say('NO FUNCTION SET');
    }
  }
  step(dt: number) { if (this.note && (this.left -= dt) <= 0) this.note = ''; if (!this.hold && (this.since += dt) > NEXT) { this.since = 0; this.show++; } }
  /** the display's two lines, 40 signs each */
  lines(): [string, string] {
    const P = this.now(), top = '1 WTC B6 LEVEL MER', A = P.list.filter(q => q.on), D = P.list.filter(q => !q.station), where = (q: Alarmed) => `${q.unit} ${q.casing ? 'CASING' : 'DUCT'}`;
    if (this.typed) return ['DEVICE NO, THEN ENTER', `${this.typed}_`]; if (this.note) return [top, this.note];
    if (this.pick >= 0 && this.pick < D.length) { const q = D[this.pick]; return [`${q.id}  ${where(q)}`, `${q.on ? 'IN ALARM' : 'NORMAL'}, STOPS ${q.stops} MACHINE${q.stops === 1 ? '' : 'S'}`]; }
    if (A.length) { const k = this.show % A.length, q = A[k]; return [`ALARM ${k + 1} OF ${A.length}${P.acked >= A.length ? '' : ', NOT ACKNOWLEDGED'}`, q.station ? q.label.replace(/^the /, '').toUpperCase().slice(0, 40) : `${q.id}  ${where(q)}`]; }
    return [top, P.power ? 'SYSTEM NORMAL' : 'TROUBLE: AC POWER FAILED, ON BATTERY'];
  }
  /** a one-line display (the XL3's): its own words, or how many alarms */
  line(own: string): string { const n = this.now().list.filter(q => q.on).length; return n ? `${n} ALARM${n > 1 ? 'S' : ''}` : own; }
}
