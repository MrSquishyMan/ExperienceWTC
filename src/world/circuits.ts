// v2.17.2: a lamp's glass by its circuit: its own word in its tag (`:glow:<circuit>`), else the circuit of the nearest light of the list (a tube, a bulb, an EXIT sign's letters),
// so that its breaker can darken it: in the game (tools/unreal/export.ts, WTCPlant) and, v2.19.10, in the browser (src/render/plant_view.ts).
import type { Solid, World } from './world';
export const circuitsOf = (w: World) => (s: Solid): string => {
  if (s.circuit !== undefined) return s.circuit;   // (v2.22.10: the page: told with the piece)
  const own = /:glow:([^:]+)$/.exec(s.tag); if (own) return own[1]; if (s.mat !== 'lamp' && !s.mat.startsWith('lamp_lens') && s.mat !== 'exit_red') return '';
  let best = 9, c = ''; for (const e of w.emitters) { const d = (e.c[0] - s.c[0]) ** 2 + (e.c[1] - s.c[1]) ** 2 + (e.c[2] - s.c[2]) ** 2; if (d < best) { best = d; c = e.circuit; } } return c;
};
