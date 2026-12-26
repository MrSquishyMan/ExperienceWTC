// The site's hidden faces, worked out once when the file is built (v2.6.2).  cullHidden (cull.ts) takes most of the site's load time,
// and its answer is the same on every load: tools/build.mjs runs it and stores each solid's faces mask; the page applies it.  The
// stored masks belong to one exact list of solids: `sig` (their number, and every tag, material and cut count in order) must match, or the
// page works them out itself as before.
import type { World } from './world';

export function solidsSig(w: World): string {
  let h = 2166136261;
  const eat = (n: number) => { h = Math.imul(h ^ (n & 0xffff), 16777619); };
  for (const s of w.solids) { for (let i = 0; i < s.tag.length; i++) eat(s.tag.charCodeAt(i)); eat(s.mat.length * 64 + s.cuts.length); }
  return `${w.solids.length}:${(h >>> 0).toString(16)}`;
}
/** faces: each solid's mask, then (v2.14.2) each solid's `inner`, then (v2.18.0) its `base` */
export interface BakedCull { sig: string; faces: Uint32Array }
export function applyBaked(w: World, b: BakedCull | null | undefined): boolean {
  if (!b || b.faces.length !== 3 * w.solids.length || b.sig !== solidsSig(w)) return false;
  const n = w.solids.length;
  for (let i = 0; i < n; i++) { w.solids[i].faces = b.faces[i]; w.solids[i].inner = b.faces[n + i]; w.solids[i].base = b.faces[2 * n + i]; }
  return true;
}
/** "sig|base64 of the deflated masks" -> the masks (null when the browser cannot, or the build stored none) */
export async function decodeBaked(txt: string): Promise<BakedCull | null> {
  try {
    const k = txt.indexOf('|'); if (k < 0) return null;
    const bin = atob(txt.slice(k + 1)), z = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) z[i] = bin.charCodeAt(i);
    const buf = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    return { sig: txt.slice(0, k), faces: new Uint32Array(buf) };
  } catch { return null; }
}
