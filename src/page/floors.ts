// v2.22.10 (the user: "just take the site version down to its studs", the page for looking the work over, from away too): the page loads one floor at a time, the one the body is on.  Each floor's pieces are in a file of their own beside
// the page (floors/<id>.bin, tools/pack_floors.ts; src/page/pack.ts reads them), worked out when the page is built: the page itself builds nothing.
import { FLOOR_EL } from '../../data/floors';

/** a file: one floor, or floors that are one space (v2.22.10): B5 has hardly a slab of its own, it is the upper half of B6's machine room; the lobby stands open from Floor 1 to the catwalks; the machine rooms of 7 and 8 too */
export interface PageFloor { id: string; /** the floors in it, as the signs say them */ has: readonly string[]; /** in the menu */ name: string; /** its slab's top, and the next one's (El, ft) */ el: number; top: number }
const SETS: [string, string[]][] = [['B6 and B5', ['B6', 'B5']], ['B4', ['B4']], ['B3', ['B3']], ['B2', ['B2']], ['B1', ['B1']], ['Floors 1 to 6', ['1', '2', '3', '4', '5', '6']], ['Floors 7 to 9', ['7', '8', '9']]], elOfFloor = (id: string) => FLOOR_EL[id[0] === 'B' ? -Number(id[1]) : Number(id)];
export const PAGE_FLOORS: readonly PageFloor[] = SETS.map(([name, has], k) => ({ id: has[0], has, name, el: elOfFloor(has[0]), top: k + 1 < SETS.length ? elOfFloor(SETS[k + 1][1][0]) : Infinity }));
/** everything at once: the floors, Tower B, the slurry wall: only when asked for */
export const WHOLE = 'all';
/** what stands outside Tower A: in the whole site alone */
export const OUTSIDE = 'outside';
/** the floor looked at first: the newest (the user's checks begin there) */
export const NEWEST = 'B2';
export const floorOf = (id: string) => PAGE_FLOORS.find(f => f.has.includes(id.toUpperCase()));
/** the floor a body with its feet (or, flying, its eyes) at this elevation is on */
export const floorAt = (el: number): PageFloor => { let f = PAGE_FLOORS[0]; for (const q of PAGE_FLOORS) if (q.el <= el + 0.3) f = q; return f; };
