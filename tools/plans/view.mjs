// view.c in Node (v2.11.1: Windows has no gcc): the same arguments, the same picture.   node view.mjs W H ex ey ez tx ty tz fov near < tris.bin > img.bgr
import fs from 'node:fs';
const v = process.argv.slice(2).map(Number), W = v[0] * 2, H = v[1] * 2, e = v.slice(2, 5), t = v.slice(5, 8), fov = v[8] * Math.PI / 180, nr = v[9];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => { const l = Math.sqrt(dot(a, a)) + 1e-15; return [a[0] / l, a[1] / l, a[2] / l]; };
const f = nrm([t[0] - e[0], t[1] - e[1], t[2] - e[2]]), up = Math.abs(f[1]) > .9995 ? [0, 0, -1] : [0, 1, 0], r = nrm(cross(f, up)), u = cross(r, f), foc = W / 2 / Math.tan(fov / 2);
const chunks = []; { const b = Buffer.allocUnsafe(1 << 24); for (;;) { let k; try { k = fs.readSync(0, b, 0, b.length); } catch (x) { if (x.code === 'EOF') break; throw x; } if (!k) break; chunks.push(Buffer.from(b.subarray(0, k))); } }
const B = Buffer.concat(chunks), n = B.readInt32LE(0), body = B.buffer.slice(B.byteOffset + 4, B.byteOffset + 4 + n * 52), F = new Float32Array(body), I32 = new Int32Array(body);
const z = new Float32Array(W * H), id = new Int32Array(W * H).fill(-1), im = new Uint8Array(3 * W * H); for (let i = 0; i < W * H; i++) { im[3 * i] = 235; im[3 * i + 1] = 225; im[3 * i + 2] = 215; }
const L = nrm([.35, .8, .48]), L2 = nrm([-.5, -.35, .3]);
for (let k = 0; k < n; k++) {
  const o = k * 13, w = [0, 1, 2].map(i => [F[o + 3 * i] - e[0], F[o + 3 * i + 1] - e[1], F[o + 3 * i + 2] - e[2]]);
  let N = cross([w[1][0] - w[0][0], w[1][1] - w[0][1], w[1][2] - w[0][2]], [w[2][0] - w[0][0], w[2][1] - w[0][1], w[2][2] - w[0][2]]); if (dot(N, N) < 1e-16) continue; N = nrm(N); if (dot(N, w[0]) > 0) N = N.map(q => -q);
  const s = Math.min(1, .34 + .5 * Math.max(0, dot(N, L)) + .28 * Math.max(0, dot(N, L2)) + .1 * Math.abs(N[0])), c = [F[o + 11] * s, F[o + 10] * s, F[o + 9] * s], ID = I32[o + 12];
  const cam = w.map(q => [dot(q, r), dot(q, u), dot(q, f)]), P = [];
  for (let i = 0; i < 3; i++) { const A = cam[i], C = cam[(i + 1) % 3], ia = A[2] >= nr, ib = C[2] >= nr; if (ia) P.push(A); if (ia !== ib) { const g = (nr - A[2]) / (C[2] - A[2]); P.push([A[0] + g * (C[0] - A[0]), A[1] + g * (C[1] - A[1]), nr]); } }
  for (let h = 1; h + 1 < P.length; h++) {
    const V = [P[0], P[h], P[h + 1]], iz = V.map(q => 1 / q[2]), x = V.map((q, i) => W / 2 + foc * q[0] * iz[i]), y = V.map((q, i) => H / 2 - foc * q[1] * iz[i]);
    const D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (Math.abs(D) < 1e-9) continue;
    const ya = Math.min(...y), yb = Math.max(...y), xa = Math.min(...x), xb = Math.max(...x); if (yb < 0 || ya > H || xb < 0 || xa > W) continue;
    const y0 = Math.max(0, Math.trunc(ya)), y1 = Math.min(H - 1, Math.trunc(yb)), x0 = Math.max(0, Math.trunc(xa)), x1 = Math.min(W - 1, Math.trunc(xb)), [X0, X1, X2] = x, [Y0, Y1, Y2] = y, [I0, I1, I2] = iz;
    for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
      const px = X + .5, py = Y + .5, w1 = ((px - X0) * (Y2 - Y0) - (X2 - X0) * (py - Y0)) / D, w2 = ((X1 - X0) * (py - Y0) - (px - X0) * (Y1 - Y0)) / D, w0 = 1 - w1 - w2;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue; const q = w0 * I0 + w1 * I1 + w2 * I2, p = Y * W + X; if (q > z[p] * 1.000001) { z[p] = q; id[p] = ID; im[3 * p] = c[0]; im[3 * p + 1] = c[1]; im[3 * p + 2] = c[2]; }
    }
  }
}
const out = Buffer.alloc(3 * (W / 2) * (H / 2));
for (let Y = 0; Y < H; Y += 2) for (let X = 0; X < W; X += 2) {
  const S = [0, 0, 0];
  for (let i = 0; i < 4; i++) { const xx = X + (i & 1), yy = Y + (i >> 1), p = yy * W + xx, ed = xx + 1 < W && yy + 1 < H && (id[p] !== id[p + 1] || id[p] !== id[p + W]); for (let j = 0; j < 3; j++) S[j] += ed ? Math.trunc(im[3 * p + j] * .45) : im[3 * p + j]; }
  for (let j = 0; j < 3; j++) out[3 * ((Y / 2) * (W / 2) + X / 2) + j] = S[j] / 4;
}
let off = 0; while (off < out.length) off += fs.writeSync(1, out, off);
