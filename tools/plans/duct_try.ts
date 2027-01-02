// v2.23.3: the ducts of B1 built alone in an empty world: every duct the kit refuses, told in seconds (bundle with esbuild and run with node, as the other .ts tools here)
import { World } from '../../src/world/world';
import { buildB1Ducts } from '../../src/building/b1_ducts';
const w = new World('try'); try { console.log(buildB1Ducts(w), 'ducts', w.solids.length, 'solids'); } catch (e) { console.log((e as Error).message, (e as Error).stack?.split('\n').slice(0, 3).join('\n')); }
