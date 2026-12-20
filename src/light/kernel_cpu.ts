// The light tracer on the processor: the same algorithm as kernel.wgsl.ts, function for function.
// Used where WebGPU is missing (WebGL2 fallback, in worker threads) and by QA to check the GPU against it.
export interface Uni {
  frame: number; texCount: number; chartTex: number;
  nodeOff: number; primW: number; solidOff: number; faceOff: number; matOff: number; emOff: number; cellW: number; listW: number; skyOff: number;
  dynCount: number; stateW: number; gridDim: number[]; flags: number; probeDim: number[]; probeAtlasY: number;
  atlasW: number; atlasH: number; skyW: number; skyH: number; gridMin: number[]; gridCell: number; probeMin: number[]; probeSpacing: number;
  sunDir: number[]; sunCosHalf: number; sunE: number[]; cap: number; eps: number; cutOff: number;
  /** v2.7.2: the irradiance below which a texel's change between sweeps counts as none (the resolve's measure of change) */
  delta: number;
}

const INF = 1e30, NOF = 0xffffffff, PI = Math.PI;

/** v2.2.11 (as the GPU kernel): fixtures in reach that each get their own shadow ray / the most that are summed exactly */
const FIX_EACH = 8, FIX_EXACT = 64;
export class CpuKernel {
  rs = 0;
  readonly f: Float32Array;
  readonly df: Float32Array;
  readonly du: Uint32Array;
  constructor(public U: Uni, readonly su: Uint32Array, readonly dyn: Float32Array, readonly texFace: Uint32Array,
    readonly acc: Float32Array, readonly dacc: Float32Array, public irr: Float32Array, readonly iacc: Float32Array,
    /** v2.1.16: per chart texel, its unobstructed reach over its surface (+u, -u, +v, -v; 3 bits each), as the GPU's texNb */
    readonly texNb: Uint32Array = new Uint32Array(texFace.length)) {
    this.f = new Float32Array(su.buffer, su.byteOffset, su.length);
    this.df = dyn; this.du = new Uint32Array(dyn.buffer, dyn.byteOffset, dyn.length);
  }
  rnd(): number {
    this.rs = (Math.imul(this.rs, 747796405) + 2891336453) >>> 0;
    const rs = this.rs;
    let w = Math.imul(((rs >>> ((rs >>> 28) + 4)) ^ rs) >>> 0, 277803737) >>> 0;
    w = ((w >>> 22) ^ w) >>> 0;
    return (w >>> 8) * (1 / 16777216);
  }
  static hash(x: number): number {
    let v = x >>> 0; v ^= v >>> 16; v = Math.imul(v, 0x7feb352d) >>> 0; v ^= v >>> 15; v = Math.imul(v, 0x846ca68b) >>> 0; v ^= v >>> 16; return v >>> 0;
  }
  // solids are read into scratch arrays: S = [c(3), h(3), ax(3), ay(3), az(3), mat, flags, face0]  (5 vec4 per solid)
  solid(i: number, S: Float64Array) {
    const b = (this.U.solidOff + i * 5) * 4, f = this.f, u = this.su;
    S[0] = f[b]; S[1] = f[b + 1]; S[2] = f[b + 2]; S[3] = f[b + 4]; S[4] = f[b + 5]; S[5] = f[b + 6];
    S[6] = f[b + 8]; S[7] = f[b + 9]; S[8] = f[b + 10]; S[9] = f[b + 12]; S[10] = f[b + 13]; S[11] = f[b + 14]; S[12] = f[b + 16]; S[13] = f[b + 17]; S[14] = f[b + 18];
    S[15] = u[b + 3]; S[16] = u[b + 7]; S[17] = u[b + 11]; S[18] = u[b + 15]; S[19] = u[b + 19];
  }
  /** cut j of solid S: record r (0: n, d; 1: u, u0; 2: u1, v0, v1) as 4 floats at this.f[return] */
  cutB(S: Float64Array, j: number, r: number): number { return (this.U.cutOff + (S[19] + j) * 3 + r) * 4; }
  dsolid(i: number, S: Float64Array) {
    const b = i * 20, f = this.df, u = this.du;
    S[0] = f[b]; S[1] = f[b + 1]; S[2] = f[b + 2]; S[3] = f[b + 4]; S[4] = f[b + 5]; S[5] = f[b + 6];
    S[6] = f[b + 8]; S[7] = f[b + 9]; S[8] = f[b + 10]; S[9] = f[b + 12]; S[10] = f[b + 13]; S[11] = f[b + 14]; S[12] = f[b + 16]; S[13] = f[b + 17]; S[14] = f[b + 18];
    S[15] = u[b + 3]; S[16] = u[b + 7]; S[17] = u[b + 11]; S[18] = 0; S[19] = 0;
  }
  private S0 = new Float64Array(20); private S1 = new Float64Array(20); private S2 = new Float64Array(20);
  private st = new Uint32Array(64);
  hit = { t: INF, id: NOF, face: 0, dyn: false };

  /** ray vs oriented box; returns t (INF if no entering hit) and sets this.bf */
  bf = 0;
  boxHit(S: Float64Array, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, tmax: number): number {
    const px = ox - S[0], py = oy - S[1], pz = oz - S[2];
    const lx = px * S[6] + py * S[7] + pz * S[8], ly = px * S[9] + py * S[10] + pz * S[11], lz = px * S[12] + py * S[13] + pz * S[14];
    const e0x = dx * S[6] + dy * S[7] + dz * S[8], e0y = dx * S[9] + dy * S[10] + dz * S[11], e0z = dx * S[12] + dy * S[13] + dz * S[14];
    let ex = e0x, ey = e0y, ez = e0z;
    if (Math.abs(ex) < 1e-9) ex = 1e-9; if (Math.abs(ey) < 1e-9) ey = 1e-9; if (Math.abs(ez) < 1e-9) ez = 1e-9;
    const ix = 1 / ex, iy = 1 / ey, iz = 1 / ez;
    const ax1 = (-S[3] - lx) * ix, ax2 = (S[3] - lx) * ix, ay1 = (-S[4] - ly) * iy, ay2 = (S[4] - ly) * iy, az1 = (-S[5] - lz) * iz, az2 = (S[5] - lz) * iz;
    const nx = Math.min(ax1, ax2), ny = Math.min(ay1, ay2), nz = Math.min(az1, az2);
    let tn = Math.max(nx, ny, nz), tf = Math.min(Math.max(ax1, ax2), Math.max(ay1, ay2), Math.max(az1, az2));
    let ax = 2, ed = ez; if (tn === nx) { ax = 0; ed = ex; } else if (tn === ny) { ax = 1; ed = ey; }
    let face = ax * 2 + (ed < 0 ? 0 : 1);
    for (let j = 0; j < S[18]; j++) {
      const q = this.cutB(S, j, 0), f = this.f;
      const den = f[q] * e0x + f[q + 1] * e0y + f[q + 2] * e0z, num = f[q + 3] - (f[q] * lx + f[q + 1] * ly + f[q + 2] * lz);
      if (Math.abs(den) < 1e-12) { if (num < 0) return INF; continue; }
      const t = num / den;
      if (den < 0) { if (t > tn) { tn = t; face = 6 + j; } } else tf = Math.min(tf, t);
    }
    if (tn > tf || tn < this.U.eps * 0.25 || tn > tmax) return INF;
    this.bf = face;
    return tn;
  }
  /** local -> world direction / point helpers */
  static toW(S: Float64Array, l: number[], out: number[]) { for (let k = 0; k < 3; k++) out[k] = S[6 + k] * l[0] + S[9 + k] * l[1] + S[12 + k] * l[2]; }
  static toL(S: Float64Array, v: number[], out: number[]) { out[0] = v[0] * S[6] + v[1] * S[7] + v[2] * S[8]; out[1] = v[0] * S[9] + v[1] * S[10] + v[2] * S[11]; out[2] = v[0] * S[12] + v[1] * S[13] + v[2] * S[14]; }
  closest(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, tmax: number) {
    const U = this.U, u = this.su, f = this.f, H = this.hit, S = this.S0;
    H.t = tmax; H.id = NOF; H.face = 0; H.dyn = false;
    const ix = 1 / (Math.abs(dx) < 1e-9 ? 1e-9 : dx), iy = 1 / (Math.abs(dy) < 1e-9 ? 1e-9 : dy), iz = 1 / (Math.abs(dz) < 1e-9 ? 1e-9 : dz);
    const st = this.st; let sp = 1; st[0] = 0;
    while (sp > 0) {
      const ni = st[--sp], b = (U.nodeOff + ni * 2) * 4;
      const t1x = (f[b] - ox) * ix, t2x = (f[b + 4] - ox) * ix, t1y = (f[b + 1] - oy) * iy, t2y = (f[b + 5] - oy) * iy, t1z = (f[b + 2] - oz) * iz, t2z = (f[b + 6] - oz) * iz;
      const tn = Math.max(Math.min(t1x, t2x), Math.min(t1y, t2y), Math.min(t1z, t2z));
      const tf = Math.min(Math.max(t1x, t2x), Math.max(t1y, t2y), Math.max(t1z, t2z));
      if (tn > tf || tf < 0 || tn > H.t) continue;
      const a = u[b + 3], cnt = u[b + 7];
      if (cnt > 0) {
        for (let k = 0; k < cnt; k++) {
          const si = u[U.primW + a + k]; this.solid(si, S); if (((S[16] as number) & 3) === 0) continue;   // (v2.1.16: hidden layer)
          const t = this.boxHit(S, ox, oy, oz, dx, dy, dz, H.t);
          if (t < H.t) { H.t = t; H.id = si; H.face = this.bf; H.dyn = false; }
        }
      } else if (sp < 62) { st[sp] = a; st[sp + 1] = a + 1; sp += 2; }
    }
    for (let k = 0; k < U.dynCount; k++) {
      this.dsolid(k, S); if (((S[16] as number) & 3) === 0) continue;
      const t = this.boxHit(S, ox, oy, oz, dx, dy, dz, H.t);
      if (t < H.t) { H.t = t; H.id = k; H.face = this.bf; H.dyn = true; }
    }
    return H;
  }
  hitSolid(S: Float64Array) { const H = this.hit; if (H.dyn) this.dsolid(H.id, S); else this.solid(H.id, S); }
  matV(m: number, k: number, out: number[]) { const b = (this.U.matOff + m * 2 + k) * 4; out[0] = this.f[b]; out[1] = this.f[b + 1]; out[2] = this.f[b + 2]; }
  private tmp = [0, 0, 0];
  shadow(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, tmax: number, T: number[]): void {
    T[0] = 1; T[1] = 1; T[2] = 1;
    for (let i = 0; i < 6; i++) {
      const H = this.closest(ox, oy, oz, dx, dy, dz, tmax);
      if (H.id === NOF) return;
      const t = H.t; this.hitSolid(this.S1);
      if (((this.S1[16] as number) & 2) === 0) { T[0] = T[1] = T[2] = 0; return; }
      this.matV(this.S1[15], 1, this.tmp); T[0] *= this.tmp[0]; T[1] *= this.tmp[1]; T[2] *= this.tmp[2];
      if (0.2126 * T[0] + 0.7152 * T[1] + 0.0722 * T[2] < 1e-4) { T[0] = T[1] = T[2] = 0; return; }
      const e = this.U.eps; ox += dx * (t + e); oy += dy * (t + e); oz += dz * (t + e); tmax -= t + e;
    }
    T[0] = T[1] = T[2] = 0;
  }
  /** texel position, normal, validity, atlas coord.  Returns false if invalid. */
  tx = { p: [0, 0, 0], n: [0, 0, 0], ok: true, cx: 0, cy: 0, cw: 1, ch: 1, iu: 0, iv: 0, chart: false };
  static JX = [0, -0.35, 0.35, -0.35, 0.35, -0.45, 0.45, 0];
  static JY = [0, -0.35, -0.35, 0.35, 0.35, 0, 0, -0.45];
  /** as the GPU kernel (v2.0.32): bits 28 - 30 of texFace pick the texel's sample point (validation moves a covered centre) */
  texel(t: number, jc = (this.texFace[t] >>> 28) & 7) {
    const U = this.U, X = this.tx, jxx = CpuKernel.JX[jc], jyy = CpuKernel.JY[jc];
    if (t < U.chartTex) {
      const tf = this.texFace[t], fid = tf & 0x0fffffff, b = (U.faceOff + fid) * 4, u = this.su;
      const w = u[b + 1] & 0xffff, h = u[b + 1] >>> 16, i = t - u[b], iu = i % w, iv = (i / w) | 0;
      const S = this.S2, fw = u[b + 3]; if (fw >>> 31) this.dsolid((fw >>> 4) & 0x7ffffff, S); else this.solid(fw >>> 4, S); const k = fw & 15, ax = k >> 1;
      if (k >= 6) {   // a cut face
        const f = this.f, P = this.cutB(S, k - 6, 0), A = this.cutB(S, k - 6, 1), Bq = this.cutB(S, k - 6, 2);
        const n = [f[P], f[P + 1], f[P + 2]], uu = [f[A], f[A + 1], f[A + 2]], vv = [n[1] * uu[2] - n[2] * uu[1], n[2] * uu[0] - n[0] * uu[2], n[0] * uu[1] - n[1] * uu[0]];
        const a = f[A + 3] + ((iu + 0.5 + jxx) * (f[Bq] - f[A + 3])) / w, c = f[Bq + 1] + ((iv + 0.5 + jyy) * (f[Bq + 2] - f[Bq + 1])) / h;
        const lp = [0, 1, 2].map(m => n[m] * f[P + 3] + uu[m] * a + vv[m] * c);
        const wp = [0, 0, 0]; CpuKernel.toW(S, lp, wp);
        X.p[0] = S[0] + wp[0]; X.p[1] = S[1] + wp[1]; X.p[2] = S[2] + wp[2]; CpuKernel.toW(S, n, X.n);
        X.ok = tf >>> 31 === 0; X.cx = (u[b + 2] & 0xffff) + iu; X.cy = (u[b + 2] >>> 16) + iv; X.cw = w; X.ch = h; X.iu = iu; X.iv = iv; X.chart = true;
        return X;
      }
      const ua = ax === 0 ? 2 : 0, va = ax === 1 ? 2 : 1;
      const lp = [0, 0, 0];
      lp[ax] = k & 1 ? -S[3 + ax] : S[3 + ax];
      lp[ua] = -S[3 + ua] + ((iu + 0.5 + jxx) * 2 * S[3 + ua]) / w;
      lp[va] = -S[3 + va] + ((iv + 0.5 + jyy) * 2 * S[3 + va]) / h;
      const wp = [0, 0, 0]; CpuKernel.toW(S, lp, wp);
      X.p[0] = S[0] + wp[0]; X.p[1] = S[1] + wp[1]; X.p[2] = S[2] + wp[2];
      const n = [0, 0, 0]; n[ax] = k & 1 ? -1 : 1; CpuKernel.toW(S, n, X.n);
      X.ok = tf >>> 31 === 0; X.cx = (u[b + 2] & 0xffff) + iu; X.cy = (u[b + 2] >>> 16) + iv; X.cw = w; X.ch = h; X.iu = iu; X.iv = iv; X.chart = true;
      return X;
    }
    const q = t - U.chartTex, pi = (q / 6) | 0, di = q % 6, dm = U.probeDim;
    const px = pi % dm[0], py = ((pi / dm[0]) | 0) % dm[1], pz = (pi / (dm[0] * dm[1])) | 0;
    X.p[0] = U.probeMin[0] + px * U.probeSpacing; X.p[1] = U.probeMin[1] + py * U.probeSpacing; X.p[2] = U.probeMin[2] + pz * U.probeSpacing;
    X.n[0] = X.n[1] = X.n[2] = 0; X.n[di >> 1] = di & 1 ? -1 : 1;
    X.ok = this.texFace[t] >>> 31 === 0; X.cx = q % U.atlasW; X.cy = U.probeAtlasY + ((q / U.atlasW) | 0); X.cw = 1; X.ch = 1; X.iu = 0; X.iv = 0; X.chart = false;
    return X;
  }
  hitTexel(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): number {
    const H = this.hit, S = this.S1; this.hitSolid(S);
    if (S[17] === NOF) return NOF;
    const b = (this.U.faceOff + S[17] + H.face) * 4, u = this.su;
    if (u[b] === NOF) return NOF;
    if (u[b + 2] >>> 31) {   // v2.1.15: a plane group's member: the group's texel under the hit (its box: identity basis)
      const gb = (this.U.faceOff + (u[b + 2] & 0x7fffffff)) * 4, G = this.S2; this.solid(u[gb + 3] >>> 4, G);
      const gax = (u[gb + 3] & 15) >> 1, gu = gax === 0 ? 2 : 0, gv = gax === 1 ? 2 : 1, gw = u[gb + 1] & 0xffff, gh = u[gb + 1] >>> 16;
      const q = [ox + dx * H.t - G[0], oy + dy * H.t - G[1], oz + dz * H.t - G[2]];
      const iu = Math.min(gw - 1, Math.max(0, Math.floor(((q[gu] + G[3 + gu]) / (2 * G[3 + gu])) * gw)));
      const iv = Math.min(gh - 1, Math.max(0, Math.floor(((q[gv] + G[3 + gv]) / (2 * G[3 + gv])) * gh)));
      return u[gb] + iv * gw + iu;
    }
    const w = u[b + 1] & 0xffff, h = u[b + 1] >>> 16;
    const lp = [0, 0, 0]; CpuKernel.toL(S, [ox + dx * H.t - S[0], oy + dy * H.t - S[1], oz + dz * H.t - S[2]], lp);
    if (H.face >= 6) {
      const f = this.f, P = this.cutB(S, H.face - 6, 0), A = this.cutB(S, H.face - 6, 1), Bq = this.cutB(S, H.face - 6, 2);
      const n = [f[P], f[P + 1], f[P + 2]], uu = [f[A], f[A + 1], f[A + 2]], vv = [n[1] * uu[2] - n[2] * uu[1], n[2] * uu[0] - n[0] * uu[2], n[0] * uu[1] - n[1] * uu[0]];
      const a = lp[0] * uu[0] + lp[1] * uu[1] + lp[2] * uu[2], c = lp[0] * vv[0] + lp[1] * vv[1] + lp[2] * vv[2];
      const cu = Math.min(w - 1, Math.max(0, Math.floor(((a - f[A + 3]) / Math.max(f[Bq] - f[A + 3], 1e-6)) * w)));
      const cv = Math.min(h - 1, Math.max(0, Math.floor(((c - f[Bq + 1]) / Math.max(f[Bq + 2] - f[Bq + 1], 1e-6)) * h)));
      return u[b] + cv * w + cu;
    }
    const ax = H.face >> 1, ua = ax === 0 ? 2 : 0, va = ax === 1 ? 2 : 1;
    const iu = Math.min(w - 1, Math.max(0, Math.floor(((lp[ua] + S[3 + ua]) / (2 * S[3 + ua])) * w)));
    const iv = Math.min(h - 1, Math.max(0, Math.floor(((lp[va] + S[3 + va]) / (2 * S[3 + va])) * h)));
    return u[b] + iv * w + iu;
  }
  probeE(p: number[], n: number[], out: number[]) {
    const U = this.U, dm = U.probeDim; out[0] = out[1] = out[2] = 0;
    if (dm[0] === 0) return;
    const g = [0, 1, 2].map(k => Math.min(dm[k] - 1, Math.max(0, (p[k] - U.probeMin[k]) / U.probeSpacing)));
    const g0 = g.map(Math.floor), fr = g.map((v, k) => v - g0[k]);
    let ws = 0; const n2 = [n[0] * n[0], n[1] * n[1], n[2] * n[2]];
    for (let c = 0; c < 8; c++) {
      const o = [c & 1, (c >> 1) & 1, (c >> 2) & 1], q = [0, 1, 2].map(k => Math.min(g0[k] + o[k], dm[k] - 1));
      const base = U.chartTex + (q[0] + dm[0] * (q[1] + dm[1] * q[2])) * 6;
      if (this.texFace[base] >>> 31) continue;
      const wt = (o[0] ? fr[0] : 1 - fr[0]) * (o[1] ? fr[1] : 1 - fr[1]) * (o[2] ? fr[2] : 1 - fr[2]);
      const ix = base + (n[0] < 0 ? 1 : 0), iy = base + (n[1] < 0 ? 3 : 2), iz = base + (n[2] < 0 ? 5 : 4);
      for (let k = 0; k < 3; k++) out[k] += wt * (n2[0] * this.irr[ix * 4 + k] + n2[1] * this.irr[iy * 4 + k] + n2[2] * this.irr[iz * 4 + k]);
      ws += wt;
    }
    if (ws > 1e-5) { out[0] /= ws; out[1] /= ws; out[2] /= ws; } else out[0] = out[1] = out[2] = 0;
  }
  skyL(dx: number, dy: number, dz: number, out: number[]) {
    const U = this.U, u = Math.atan2(dz, dx) / (2 * PI) + 0.5, v = Math.acos(Math.max(-1, Math.min(1, dy))) / PI;
    const x = Math.min(Math.floor(u * U.skyW), U.skyW - 1), y = Math.min(Math.floor(v * U.skyH), U.skyH - 1), b = (U.skyOff + y * U.skyW + x) * 4;
    out[0] = this.f[b]; out[1] = this.f[b + 1]; out[2] = this.f[b + 2];
  }
  static basis(n: number[]): number[][] {
    const a = Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0];
    let t = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]];
    const l = Math.hypot(t[0], t[1], t[2]); t = t.map(v => v / l);
    const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    return [t, b, n];
  }
  private T = [0, 0, 0];
  private hr = [0, 0, 0];
  /** surface radiance seen along the ray of this.hit (lightmap / probes) */
  hitRadiance(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, out: number[]) {
    const H = this.hit, S = this.S1; this.hitSolid(S); this.matV(S[15], 0, this.alb);
    out[0] = out[1] = out[2] = 0;
    if (H.dyn && S[17] === NOF) {
      const ax = H.face >> 1, sg = H.face & 1 ? -1 : 1, l = [0, 0, 0]; l[ax] = sg;
      const hn = [0, 0, 0]; CpuKernel.toW(S, l, hn);
      this.probeE([ox + dx * H.t + hn[0] * 0.05, oy + dy * H.t + hn[1] * 0.05, oz + dz * H.t + hn[2] * 0.05], hn, this.pe);
      for (let k = 0; k < 3; k++) out[k] = this.alb[k] * this.pe[k] / PI;
      return;
    }
    const ti = this.hitTexel(ox, oy, oz, dx, dy, dz);
    if (ti === NOF) return;
    for (let k = 0; k < 3; k++) out[k] = this.alb[k] * this.irr[ti * 4 + k] / PI;
  }
  /** radiance arriving at o from d through a portal (glass) at distance dist */
  portalL(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, dist: number, out: number[]) {
    let T0 = 1, T1 = 1, T2 = 1; const e = this.U.eps;
    out[0] = out[1] = out[2] = 0;
    for (let i = 0; i < 8; i++) {
      const H = this.closest(ox, oy, oz, dx, dy, dz, 1e6);
      if (H.id === NOF) { if (this.U.flags & 2) { this.skyL(dx, dy, dz, out); out[0] *= T0; out[1] *= T1; out[2] *= T2; } return; }
      const t = H.t; this.hitSolid(this.S1);
      if ((this.S1[16] as number) & 2) { this.matV(this.S1[15], 1, this.tmp); T0 *= this.tmp[0]; T1 *= this.tmp[1]; T2 *= this.tmp[2]; ox += dx * (t + e); oy += dy * (t + e); oz += dz * (t + e); dist -= t + e; continue; }
      if (t < dist - 0.05) return;
      this.hitRadiance(ox, oy, oz, dx, dy, dz, out); out[0] *= T0; out[1] *= T1; out[2] *= T2;
      return;
    }
  }
  /** one resampled sample from a list of sources (fixtures, or portals) -> this.pk */
  pk = { ok: false, f0: 0, f1: 0, f2: 0, fl: 0, dx: 0, dy: 0, dz: 0, dist: 0, g: 0, k: 0 };
  pick(p: number[], n: number[], start: number, cnt: number, portals: boolean) {
    const U = this.U, u = this.su, f = this.f, r = this.pk; r.ok = false; r.fl = 0;
    if (cnt === 0) return r;
    const M = Math.min(cnt, portals ? 4 : 8);
    let wsum = 0;
    for (let k = 0; k < M; k++) {
      const ei = u[U.listW + start + Math.min(Math.floor(this.rnd() * cnt), cnt - 1)];
      const b = (U.emOff + ei * 5) * 4;
      const st = portals ? 1 : this.df[U.stateW + ei];
      if (st <= 0) continue;
      const r1 = 2 * this.rnd() - 1, r2 = 2 * this.rnd() - 1;
      const yx = f[b] + f[b + 4] * r1 + f[b + 8] * r2, yy = f[b + 1] + f[b + 5] * r1 + f[b + 9] * r2, yz = f[b + 2] + f[b + 6] * r1 + f[b + 10] * r2;
      const vx = yx - p[0], vy = yy - p[1], vz = yz - p[2], d2 = vx * vx + vy * vy + vz * vz, dist = Math.sqrt(d2);
      const wx = vx / dist, wy = vy / dist, wz = vz / dist;
      const cr = n[0] * wx + n[1] * wy + n[2] * wz; let ce = -(f[b + 12] * wx + f[b + 13] * wy + f[b + 14] * wz); if (portals) ce = Math.abs(ce);
      if (cr <= 0 || ce <= 0) continue;
      const g = (f[b + 3] * cr * ce) / Math.max(d2, 1e-4) * st;
      const fl = f[b + 19] * g, w = fl * cnt;
      wsum += w;
      if (this.rnd() * wsum < w) { r.f0 = f[b + 16] * g; r.f1 = f[b + 17] * g; r.f2 = f[b + 18] * g; r.fl = fl; r.dx = wx; r.dy = wy; r.dz = wz; r.dist = dist; r.g = g; }
    }
    r.ok = wsum > 0 && r.fl > 0;
    r.k = wsum / M / Math.max(r.fl, 1e-30);
    return r;
  }
  /** the integral of cos(theta) over emitter ei's solid angle from p (normal n), clipped to p's hemisphere; 0 behind it (as the GPU's rectI) */
  rectI(p: number[], n: number[], ei: number): number {
    const f = this.f, b = (this.U.emOff + ei * 5) * 4;
    const c = [f[b], f[b + 1], f[b + 2]], a = [f[b + 4], f[b + 5], f[b + 6]], bb = [f[b + 8], f[b + 9], f[b + 10]], en = [f[b + 12], f[b + 13], f[b + 14]];
    if (en[0] * (p[0] - c[0]) + en[1] * (p[1] - c[1]) + en[2] * (p[2] - c[2]) <= 0) return 0;
    const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [0, 1, 2].map(i => c[i] + s * a[i] + t * bb[i] - p[i]));
    const Q: number[][] = [], dn = (v: number[]) => n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    for (let i = 0; i < 4; i++) {
      const A = V[i], B = V[(i + 1) % 4], da = dn(A), db = dn(B);
      if (da >= 0) Q.push(A);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); Q.push([0, 1, 2].map(j => A[j] + (B[j] - A[j]) * t)); }
    }
    if (Q.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < Q.length; i++) {
      const A = Q[i], B = Q[(i + 1) % Q.length], la = Math.hypot(A[0], A[1], A[2]), lb = Math.hypot(B[0], B[1], B[2]);
      const ax = A[0] / la, ay = A[1] / la, az = A[2] / la, bx = B[0] / lb, by = B[1] / lb, bz = B[2] / lb;
      const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, l = Math.hypot(cx, cy, cz);
      if (l > 1e-9) sum += Math.atan2(l, ax * bx + ay * by + az * bz) * (n[0] * cx + n[1] * cy + n[2] * cz) / l;
    }
    return Math.abs(sum) * 0.5;
  }
  /** direct light: one sample from the fixtures that reach this cell, one from its portals.  out: rgb, dir*lum, lum (accumulating) */
  direct(p: number[], n: number[], out: number[]) {
    const U = this.U, u = this.su;
    const gx = (p[0] - U.gridMin[0]) / U.gridCell, gy = (p[1] - U.gridMin[1]) / U.gridCell, gz = (p[2] - U.gridMin[2]) / U.gridCell;
    if (gx < 0 || gy < 0 || gz < 0 || gx >= U.gridDim[0] || gy >= U.gridDim[1] || gz >= U.gridDim[2]) return;
    const cb = U.cellW + (Math.floor(gx) + U.gridDim[0] * (Math.floor(gy) + U.gridDim[1] * Math.floor(gz))) * 4;
    const e = U.eps, T = this.T, qx = p[0] + n[0] * e, qy = p[1] + n[1] * e, qz = p[2] + n[2] * e;
    const s0 = u[cb], cnt = u[cb + 1], f = this.f;
    if (cnt > 0 && cnt <= FIX_EXACT) {
      // v2.2.11 (as the GPU kernel): every fixture's unshadowed irradiance exact, only its shadow sampled
      const em = (k: number) => u[U.listW + s0 + k], st = (ei: number) => this.df[U.stateW + ei], eb = (ei: number) => (U.emOff + ei * 5) * 4;
      let tot = 0;
      for (let k = 0; k < cnt; k++) { const ei = em(k), s = st(ei); if (s <= 0) continue; tot += s * f[eb(ei) + 19] * this.rectI(p, n, ei); }
      if (tot > 0) {
        const one = (ei: number, Er: number, Eg: number, Eb: number) => {
          const b = eb(ei), r1 = 2 * this.rnd() - 1, r2 = 2 * this.rnd() - 1;
          const vx = f[b] + f[b + 4] * r1 + f[b + 8] * r2 - p[0], vy = f[b + 1] + f[b + 5] * r1 + f[b + 9] * r2 - p[1], vz = f[b + 2] + f[b + 6] * r1 + f[b + 10] * r2 - p[2];
          const dist = Math.hypot(vx, vy, vz), wx = vx / dist, wy = vy / dist, wz = vz / dist;
          this.shadow(qx, qy, qz, wx, wy, wz, dist - 2 * e, T);
          const E0 = Er * T[0], E1 = Eg * T[1], E2 = Eb * T[2], L = 0.2126 * E0 + 0.7152 * E1 + 0.0722 * E2;
          out[0] += E0; out[1] += E1; out[2] += E2; out[3] += wx * L; out[4] += wy * L; out[5] += wz * L; out[6] += L;
        };
        if (cnt <= FIX_EACH) {
          for (let k = 0; k < cnt; k++) {
            const ei = em(k), s = st(ei); if (s <= 0) continue;
            const I = this.rectI(p, n, ei); if (I <= 0) continue;
            const b = eb(ei); one(ei, s * f[b + 16] * I, s * f[b + 17] * I, s * f[b + 18] * I);
          }
        } else {
          const r = this.rnd() * tot; let a0 = 0, pk = -1;
          for (let k = 0; k < cnt; k++) {
            const ei = em(k), s = st(ei); if (s <= 0) continue;
            const w = s * f[eb(ei) + 19] * this.rectI(p, n, ei); if (w <= 0) continue;
            a0 += w; pk = ei; if (r < a0) break;
          }
          if (pk >= 0) {
            let Er = 0, Eg = 0, Eb = 0;
            for (let k = 0; k < cnt; k++) { const ei = em(k), s = st(ei); if (s <= 0) continue; const I = s * this.rectI(p, n, ei), b = eb(ei); Er += f[b + 16] * I; Eg += f[b + 17] * I; Eb += f[b + 18] * I; }
            one(pk, Er, Eg, Eb);
          }
        }
      }
    } else {
      const A = this.pick(p, n, s0, cnt, false);
      if (A.ok) {
        this.shadow(qx, qy, qz, A.dx, A.dy, A.dz, A.dist - 2 * e, T);
        const E0 = A.f0 * A.k * T[0], E1 = A.f1 * A.k * T[1], E2 = A.f2 * A.k * T[2], L = 0.2126 * E0 + 0.7152 * E1 + 0.0722 * E2;
        out[0] += E0; out[1] += E1; out[2] += E2; out[3] += A.dx * L; out[4] += A.dy * L; out[5] += A.dz * L; out[6] += L;
      }
    }
    const B = this.pick(p, n, u[cb + 2], u[cb + 3], true);
    if (B.ok) {
      this.portalL(qx, qy, qz, B.dx, B.dy, B.dz, B.dist, this.hr); const k = B.g * B.k;
      const E0 = this.hr[0] * k, E1 = this.hr[1] * k, E2 = this.hr[2] * k, L = 0.2126 * E0 + 0.7152 * E1 + 0.0722 * E2;
      out[0] += E0; out[1] += E1; out[2] += E2; out[3] += B.dx * L; out[4] += B.dy * L; out[5] += B.dz * L; out[6] += L;
    }
  }
  sun(p: number[], n: number[], out: number[]) {
    const U = this.U; if ((U.flags & 1) === 0) return;
    const B = CpuKernel.basis(U.sunDir);
    const ct = 1 - this.rnd() * (1 - U.sunCosHalf), stt = Math.sqrt(Math.max(0, 1 - ct * ct)), ph = 2 * PI * this.rnd();
    const a = Math.cos(ph) * stt, bb = Math.sin(ph) * stt;
    const d = [B[0][0] * a + B[1][0] * bb + B[2][0] * ct, B[0][1] * a + B[1][1] * bb + B[2][1] * ct, B[0][2] * a + B[1][2] * bb + B[2][2] * ct];
    const c = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (c <= 0) return;
    const e = U.eps, T = this.T;
    this.shadow(p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e, d[0], d[1], d[2], 1e6, T);
    const E0 = U.sunE[0] * c * T[0], E1 = U.sunE[1] * c * T[1], E2 = U.sunE[2] * c * T[2], L = 0.2126 * E0 + 0.7152 * E1 + 0.0722 * E2;
    out[0] += E0; out[1] += E1; out[2] += E2; out[3] += d[0] * L; out[4] += d[1] * L; out[5] += d[2] * L; out[6] += L;
  }
  private alb = [0, 0, 0]; private pe = [0, 0, 0];
  /** one cosine-weighted ray; light through glass is the portals' (direct) share, so a ray through glass adds nothing here */
  bounce(p: number[], n: number[], out: number[]) {
    const U = this.U; if ((U.flags & 4) === 0) return;
    const r1 = this.rnd(), r2 = this.rnd(), ph = 2 * PI * r1, sr = Math.sqrt(r2), B = CpuKernel.basis(n);
    const a = Math.cos(ph) * sr, bb = Math.sin(ph) * sr, cz = Math.sqrt(Math.max(0, 1 - r2));
    const dx = B[0][0] * a + B[1][0] * bb + B[2][0] * cz, dy = B[0][1] * a + B[1][1] * bb + B[2][1] * cz, dz = B[0][2] * a + B[1][2] * bb + B[2][2] * cz;
    const e = U.eps, ox = p[0] + n[0] * e, oy = p[1] + n[1] * e, oz = p[2] + n[2] * e;
    const H = this.closest(ox, oy, oz, dx, dy, dz, 1e6);
    if (H.id === NOF) { if (U.flags & 2) { this.skyL(dx, dy, dz, this.alb); out[0] += PI * this.alb[0]; out[1] += PI * this.alb[1]; out[2] += PI * this.alb[2]; } return; }
    this.hitSolid(this.S1); if ((this.S1[16] as number) & 2) return;
    this.hitRadiance(ox, oy, oz, dx, dy, dz, this.hr);
    out[0] += PI * this.hr[0]; out[1] += PI * this.hr[1]; out[2] += PI * this.hr[2];
  }
  private o7 = [0, 0, 0, 0, 0, 0, 0];
  trace(t: number) {
    const X = this.texel(t); if (!X.ok) return;
    this.rs = CpuKernel.hash((Math.imul(t, 9781) + Math.imul(this.U.frame, 6271) + 1) >>> 0);
    const o = this.o7; o.fill(0);
    const p = X.p.slice(), n = X.n.slice();
    this.direct(p, n, o); const L0 = o[6], dX = o[3], dY = o[4], dZ = o[5]; this.sun(p, n, o);
    const U = this.U, sl = 0.2126 * U.sunE[0] + 0.7152 * U.sunE[1] + 0.0722 * U.sunE[2], S = (o[6] - L0) / Math.max(sl, 1e-9);
    const D = o.slice(); o[0] = o[1] = o[2] = 0;
    this.bounce(p, n, o);
    const a = this.acc, da = this.dacc, ia = this.iacc, b = t * 4, cap = this.U.cap;
    if (a[b + 3] > cap) { const k = cap / a[b + 3]; for (let i = 0; i < 4; i++) { a[b + i] *= k; da[b + i] *= k; ia[b + i] *= k; } }
    a[b] += D[0]; a[b + 1] += D[1]; a[b + 2] += D[2]; a[b + 3] += 1;
    ia[b] += o[0]; ia[b + 1] += o[1]; ia[b + 2] += o[2]; ia[b + 3] += S;   // .w: the direct sun's share (count: acc's)
    // v2.0.32: with the sun drawn by the renderer (flag 8) its direction stays out of the drawn lightmap's dominant direction (GPU: trace)
    if (U.flags & 8) { da[b] += dX; da[b + 1] += dY; da[b + 2] += dZ; da[b + 3] += L0; }
    else { da[b] += D[3]; da[b + 1] += D[4]; da[b + 2] += D[5]; da[b + 3] += D[6]; }
  }
  validate(t: number): boolean {
    let X = this.texel(t, 0); const e = X.chart ? this.U.eps * 2 : 0;
    const out = () => !this.inside([X.p[0] + X.n[0] * e, X.p[1] + X.n[1] * e, X.p[2] + X.n[2] * e]);
    let code = 0, ok = out();
    if (!ok && X.chart && Math.min(X.cw, X.ch) <= 2) for (let c = 1; c < 8 && !ok; c++) { X = this.texel(t, c); if (out()) { ok = true; code = c; } }
    this.texFace[t] = ((this.texFace[t] & 0x0fffffff) | (code << 28) | (ok ? 0 : 0x80000000)) >>> 0;
    let nb = 0;
    if (X.chart && ok) {   // (as the GPU's validate)
      const p0 = [X.p[0] + X.n[0] * e, X.p[1] + X.n[1] * e, X.p[2] + X.n[2] * e];
      const iu = X.iu, iv = X.iv, cw = X.cw, ch = X.ch, c0 = this.texel(t, 0), p00 = [c0.p[0], c0.p[1], c0.p[2]];
      const at = (q: number) => { const Y = this.texel(q, 0); return [Y.p[0], Y.p[1], Y.p[2]]; };
      const diff = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const su = iu + 1 < cw ? diff(at(t + 1), p00) : iu > 0 ? diff(p00, at(t - 1)) : [0, 0, 0];
      const sv = iv + 1 < ch ? diff(at(t + cw), p00) : iv > 0 ? diff(p00, at(t - cw)) : [0, 0, 0];
      const room = [cw - 1 - iu, iu, ch - 1 - iv, iv];
      for (let k = 0; k < 4; k++) {
        const b = k < 2 ? su : sv, sg = k & 1 ? -1 : 1, L = Math.hypot(b[0], b[1], b[2]), n = Math.min(room[k], 4);
        let r = 0;
        if (L > 1e-6 && n > 0) {
          const H = this.closest(p0[0], p0[1], p0[2], (sg * b[0]) / L, (sg * b[1]) / L, (sg * b[2]) / L, L * n + 1e-4);
          r = H.id === NOF ? n : Math.min(n, Math.floor(H.t / L + 1e-3));
        }
        nb |= r << (3 * k);
      }
    }
    this.texNb[t] = nb;
    return ok;
  }
  inside(q: number[]): boolean {
    const U = this.U, u = this.su, f = this.f, S = this.S0, st = this.st; let sp = 1; st[0] = 0;
    while (sp > 0) {
      const ni = st[--sp], b = (U.nodeOff + ni * 2) * 4;
      if (q[0] < f[b] || q[1] < f[b + 1] || q[2] < f[b + 2] || q[0] > f[b + 4] || q[1] > f[b + 5] || q[2] > f[b + 6]) continue;
      const a = u[b + 3], cnt = u[b + 7];
      if (cnt > 0) {
        for (let k = 0; k < cnt; k++) {
          this.solid(u[U.primW + a + k], S); if (((S[16] as number) & 1) === 0) continue;
          const px = q[0] - S[0], py = q[1] - S[1], pz = q[2] - S[2];
          const lx = px * S[6] + py * S[7] + pz * S[8], ly = px * S[9] + py * S[10] + pz * S[11], lz = px * S[12] + py * S[13] + pz * S[14];
          if (Math.abs(lx) < S[3] && Math.abs(ly) < S[4] && Math.abs(lz) < S[5]) {
            let inC = true;
            for (let j = 0; j < S[18]; j++) { const c = this.cutB(S, j, 0); if (f[c] * lx + f[c + 1] * ly + f[c + 2] * lz >= f[c + 3]) inC = false; }
            if (inC) return true;
          }
        }
      } else if (sp < 62) { st[sp] = a; st[sp + 1] = a + 1; sp += 2; }
    }
    return false;
  }
}

/** Resolve on the processor: irradiance, dilation of invalid texels, gutters. Writes rgba into outL (f32) and outD (u8). */
/** `meas` (v2.7.2), if given, gathers [sum of each valid texel's relative change since its last resolve, sum of luminance, valid texels]
 *  (as the GPU resolve's block sums; CapSchedule.sweep) */
export function resolveCpu(K: CpuKernel, t0: number, t1: number, outL: Float32Array, outD: Uint8Array, meas?: Float64Array): void {
  const U = K.U, acc = K.acc, ia = K.iacc, dacc = K.dacc, irr = K.irr, tf = K.texFace, W = U.atlasW;
  const E = [0, 0, 0];
  for (let t = t0; t < t1; t++) {
    const X = K.texel(t); E[0] = E[1] = E[2] = 0; let valid = X.ok ? 1 : 0, S = 0;
    if (X.chart && X.ok) {
      // as the GPU resolve: taps spread while the texel has few samples, stopped at changes beyond the expected noise (v2.0.32), and
      // only within the texel's unobstructed reach (v2.1.16)
      let b0 = 0, b1 = 0, b2 = 0, bw = 0;
      const tb = t * 4, nT = Math.max(acc[tb + 3], 1), R = Math.max(2, Math.min(4, Math.ceil(6 / Math.sqrt(nT)))), s2 = 2 * (0.6 * R) ** 2;
      const lt = (0.2126 * ia[tb] + 0.7152 * ia[tb + 1] + 0.0722 * ia[tb + 2]) / nT, sg = 1.5 / Math.sqrt(nT), nb = K.texNb[t];
      const rpu = nb & 7, rmu = (nb >> 3) & 7, rpv = (nb >> 6) & 7, rmv = (nb >> 9) & 7;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        if (dx > rpu || -dx > rmu || dy > rpv || -dy > rmv) continue;
        const u = X.iu + dx, v = X.iv + dy; if (u < 0 || v < 0 || u >= X.cw || v >= X.ch) continue;
        const q = t + dy * X.cw + dx; if (tf[q] >>> 31) continue;
        const qb = q * 4, ni = Math.max(acc[qb + 3], 1), lq = (0.2126 * ia[qb] + 0.7152 * ia[qb + 1] + 0.0722 * ia[qb + 2]) / ni;
        const w = Math.exp(-(dx * dx + dy * dy) / s2) * Math.exp(-Math.abs(lq - lt) / (sg * Math.max(lq, lt, 1e-3) + 1e-6));
        b0 += (ia[qb] / ni) * w; b1 += (ia[qb + 1] / ni) * w; b2 += (ia[qb + 2] / ni) * w; bw += w;
      }
      if (bw > 0) { E[0] = b0 / bw; E[1] = b1 / bw; E[2] = b2 / bw; } else { E[0] = ia[tb] / nT; E[1] = ia[tb + 1] / nT; E[2] = ia[tb + 2] / nT; }
      E[0] += acc[tb] / nT; E[1] += acc[tb + 1] / nT; E[2] += acc[tb + 2] / nT; S = ia[tb + 3] / nT;
    } else if (X.chart) {
      // as the GPU's: an invalid texel takes the darker side's light within 3 (no light through walls)
      let mn = Infinity;
      const tot = (q: number, o: number[]) => { const qb = q * 4, n = Math.max(acc[qb + 3], 1); o[0] = (acc[qb] + ia[qb]) / n; o[1] = (acc[qb + 1] + ia[qb + 1]) / n; o[2] = (acc[qb + 2] + ia[qb + 2]) / n; return 0.2126 * o[0] + 0.7152 * o[1] + 0.0722 * o[2]; };
      const o = [0, 0, 0];
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const u = X.iu + dx, v = X.iv + dy; if (u < 0 || v < 0 || u >= X.cw || v >= X.ch) continue;
        const q = t + dy * X.cw + dx; if (tf[q] >>> 31) continue;
        mn = Math.min(mn, tot(q, o));
      }
      let d0 = 0, d1 = 0, d2 = 0, dw = 0, sn = 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const u = X.iu + dx, v = X.iv + dy; if (u < 0 || v < 0 || u >= X.cw || v >= X.ch) continue;
        const q = t + dy * X.cw + dx; if (tf[q] >>> 31) continue;
        if (tot(q, o) > mn * 1.3 + 1e-4) continue;
        const w = Math.exp(-(dx * dx + dy * dy) / 4.5), qb = q * 4, n = Math.max(acc[qb + 3], 1);
        d0 += o[0] * w; d1 += o[1] * w; d2 += o[2] * w; dw += w; sn += (ia[qb + 3] / n) * w;
      }
      if (dw > 0) { E[0] = d0 / dw; E[1] = d1 / dw; E[2] = d2 / dw; S = sn / dw; }
    } else if (X.ok) {
      const b = t * 4, n = Math.max(acc[b + 3], 1);
      E[0] = acc[b] / n + ia[b] / n; E[1] = acc[b + 1] / n + ia[b + 1] / n; E[2] = acc[b + 2] / n + ia[b + 2] / n; S = ia[b + 3] / n;
    }
    const b = t * 4;
    if (meas) {   // v2.7.2: how much this texel's light changed since its last resolve (as the GPU's resolveTexel)
      const Ln = (0.2126 * E[0] + 0.7152 * E[1] + 0.0722 * E[2]) * valid, Lo = (0.2126 * irr[b] + 0.7152 * irr[b + 1] + 0.0722 * irr[b + 2]) * irr[b + 3];
      meas[0] += (Ln - Lo) / (Math.max(Ln, Lo) + U.delta) * valid; meas[1] += Ln; meas[2] += valid;
    }
    irr[b] = E[0]; irr[b + 1] = E[1]; irr[b + 2] = E[2]; irr[b + 3] = valid;
    let dx0 = dacc[b], dy0 = dacc[b + 1], dz0 = dacc[b + 2], dw0 = dacc[b + 3];
    if (U.flags & 8) {   // the drawn lightmap without the direct sun (bounce keeps it: irr above is whole)
      for (let i = 0; i < 3; i++) E[i] = Math.max(E[i] - U.sunE[i] * S, 0);   // (the sun's direction never went into dacc: trace)
    }
    let e0 = 128, e1 = 128, e2 = 128, e3 = 0;
    if (dw0 > 1e-9) {
      const mx = dx0 / dw0, my = dy0 / dw0, mz = dz0 / dw0, l = Math.hypot(mx, my, mz);
      if (l > 1e-5) { e0 = Math.round((mx / l * 0.5 + 0.5) * 255); e1 = Math.round((my / l * 0.5 + 0.5) * 255); e2 = Math.round((mz / l * 0.5 + 0.5) * 255); e3 = Math.round(Math.min(1, l) * 255); }
    }
    const put = (x: number, y: number) => { const i = (y * W + x) * 4; outL[i] = E[0]; outL[i + 1] = E[1]; outL[i + 2] = E[2]; outL[i + 3] = valid; outD[i] = e0; outD[i + 1] = e1; outD[i + 2] = e2; outD[i + 3] = e3; };
    put(X.cx, X.cy);
    if (X.chart) {
      const lu = X.iu === 0, hu = X.iu === X.cw - 1, lv = X.iv === 0, hv = X.iv === X.ch - 1;
      if (lu) put(X.cx - 1, X.cy); if (hu) put(X.cx + 1, X.cy); if (lv) put(X.cx, X.cy - 1); if (hv) put(X.cx, X.cy + 1);
      if (lu && lv) put(X.cx - 1, X.cy - 1); if (hu && lv) put(X.cx + 1, X.cy - 1); if (lu && hv) put(X.cx - 1, X.cy + 1); if (hu && hv) put(X.cx + 1, X.cy + 1);
    }
  }
}
