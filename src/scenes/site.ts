// THE SITE: the ground the tower stands in, under the sun and sky of 8:00 AM, September 11, 2001.
// v2.0.1 builds the world only: terrain strata, sun and sky.  Excavation, foundations and every structure come with v2.0.2 onward,
// from the user's sheets.  Values marked ASSUMED are placeholders until a sheet gives them.
import { World } from '../world/world';
import { Terrain } from '../world/terrain';
import { makeSky } from '../world/sky';
import { yOf } from '../core/units';

export const SITE_GRADE_EL = 313;   // SOURCE: legacy/docs/base_1-9_notes.md ("...to grade (313)"); to be checked against the site / plaza sheets
export const ROCK_TOP_EL = 236;     // ASSUMED: top of rock a little under B6 (El 242); the foundation sheets will give the real profile
export const MODEL_BOTTOM_EL = 200; // ASSUMED: nothing is seen below this

export function buildSite(): World {
  const w = new World('Site');
  const src = `ASSUMED: grade El ${SITE_GRADE_EL} (legacy base notes), rock El ${ROCK_TOP_EL}; terrain only, no excavation yet`;
  const ter = new Terrain({ min: [-400, -400], max: [400, 400], cell: 8, bottom: yOf(MODEL_BOTTOM_EL), grade: () => yOf(SITE_GRADE_EL), rockTop: () => yOf(ROCK_TOP_EL), src, texel: 2 });
  ter.build(w, { fill: 'fill', rock: 'rock' });
  w.sky = makeSky();
  w.exposure = 0.0004;
  w.spawn = { p: [0, yOf(SITE_GRADE_EL) + 5.5, 160], yaw: 0, pitch: 0.02 };
  return w;
}
