// Workers from inlined source, with a fallback for pages that may not start workers (sandboxed previews such as the chat's file
// preview block blob: workers): the same worker code then runs on the page's own thread behind a Worker-shaped object.
// Messages are passed by reference there (no copy, no transfer), asynchronously, in order.
export interface WorkerLike {
  onmessage: ((e: MessageEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  postMessage(m: unknown, transfer?: Transferable[]): void;
  terminate(): void;
}

let blocked = false;   // once a worker failed to start, don't try again
const urls = new Map<string, string>();

export function startWorker(src: string): WorkerLike {
  if (!blocked) {
    try {
      let url = urls.get(src);
      if (!url) { url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); urls.set(src, url); }
      return new Worker(url) as unknown as WorkerLike;
    } catch (e) {
      blocked = true;
      console.warn('workers unavailable here (' + (e as Error).message + '): running worker code on the page thread');
    }
  }
  return inPage(src);
}

export const workersBlocked = () => blocked;

function inPage(src: string): WorkerLike {
  let dead = false;
  const inner: { onmessage: ((e: { data: unknown }) => void) | null; postMessage: (m: unknown) => void } = {
    onmessage: null,
    postMessage: (m: unknown) => { if (!dead) queueMicrotask(() => host.onmessage?.({ data: m } as MessageEvent)); },
  };
  const host: WorkerLike = {
    onmessage: null, onerror: null,
    postMessage: (m: unknown) => {
      // a macrotask per message, so the page keeps drawing between pieces of work
      setTimeout(() => {
        if (dead) return;
        try { inner.onmessage?.({ data: m }); }
        catch (err) { host.onerror?.({ message: (err as Error).message } as ErrorEvent); }
      }, 0);
    },
    terminate: () => { dead = true; },
  };
  // the bundled worker is an IIFE that talks to `self` (self.onmessage = ..., self.postMessage(...))
  new Function('self', 'postMessage', src)(inner, inner.postMessage);
  return host;
}
