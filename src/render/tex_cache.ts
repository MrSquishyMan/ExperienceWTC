// v2.0.26: the generated surface textures kept in the browser (IndexedDB), so a level loads them instead of generating them again.
// Keyed by material, size, seed and a hash of the generator's source (__TEXGEN__, set by the build): a change to texgen.ts makes new
// keys, and the old entries are deleted when the first new one is written. Any failure (private mode, no room) just means generating.
import type { TexOut } from './texgen';

const DB = 'wtc.textures', STORE = 'tex';

function open(): Promise<IDBDatabase | null> {
  return new Promise(res => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
}
let db: Promise<IDBDatabase | null> | null = null;
const getDb = () => (db ??= open());
export const texKey = (kind: string, size: number, seed: number) => `${__TEXGEN__}|${kind}|${size}|${seed}`;

export async function texGet(key: string): Promise<TexOut | null> {
  const d = await getDb(); if (!d) return null;
  return new Promise(res => {
    try { const r = d.transaction(STORE, 'readonly').objectStore(STORE).get(key); r.onsuccess = () => res((r.result as TexOut) ?? null); r.onerror = () => res(null); }
    catch { res(null); }
  });
}
let pruned = false;
export async function texPut(key: string, t: TexOut): Promise<void> {
  const d = await getDb(); if (!d) return;
  try {
    const est = await navigator.storage?.estimate?.();
    if (est && est.quota !== undefined && est.usage !== undefined && est.quota - est.usage < t.albedo.length * 3) return;   // no room: skip
    const st = d.transaction(STORE, 'readwrite').objectStore(STORE);
    if (!pruned) {   // drop entries from older generators
      pruned = true;
      const c = st.openKeyCursor();
      c.onsuccess = () => { const k = c.result; if (!k) return; if (!String(k.key).startsWith(__TEXGEN__ + '|')) st.delete(k.key); k.continue(); };
    }
    st.put(t, key);
  } catch { /* generating next time is fine */ }
}
