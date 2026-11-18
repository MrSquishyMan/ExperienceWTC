// Sun and sky for Tuesday, September 11, 2001, 8:00 AM EDT at the World Trade Center.
//   Sun position: NOAA solar position algorithm (general astronomy, not a project source).
//   Sky: Preetham et al. 1999 analytic daylight, turbidity for a very clear morning.
//   Plan north: the model's -z is PLAN north. Its bearing from true north is an ASSUMPTION until the site plan is read (see SITE below).
import type { V3 } from '../core/math';
import { cctRGB } from '../core/math';
import type { SkyDef } from './world';

export const SITE = {
  lat: 40.7115, lon: -74.0134,
  /** ASSUMED: plan north points N 29° E (Manhattan grid). To be confirmed against a site plan. */
  planNorthBearingDeg: 29,
  /** 2001-09-11 08:00 EDT = 12:00 UTC */
  utc: Date.UTC(2001, 8, 11, 12, 0, 0),
  /** Linke-like turbidity for an exceptionally clear morning (ASSUMED from the weather record's "clear") */
  turbidity: 2.0,
};

/** NOAA: returns azimuth (deg clockwise from true north) and elevation (deg), refraction included. */
export function solarPosition(utcMs: number, lat: number, lon: number): { az: number; el: number } {
  const jd = utcMs / 86400000 + 2440587.5, T = (jd - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const r = Math.PI / 180;
  const C = Math.sin(M * r) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M * r) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * r) * 0.000289;
  const trueLong = L0 + C, omega = 125.04 - 1934.136 * T, lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * r);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60, eps = eps0 + 0.00256 * Math.cos(omega * r);
  const decl = Math.asin(Math.sin(eps * r) * Math.sin(lambda * r)) / r;
  const y = Math.tan((eps / 2) * r) ** 2;
  const eqt = 4 / r * (y * Math.sin(2 * L0 * r) - 2 * e * Math.sin(M * r) + 4 * e * y * Math.sin(M * r) * Math.cos(2 * L0 * r) - 0.5 * y * y * Math.sin(4 * L0 * r) - 1.25 * e * e * Math.sin(2 * M * r));
  const d = new Date(utcMs), minutes = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
  let tst = (minutes + eqt + 4 * lon) % 1440; if (tst < 0) tst += 1440;
  let ha = tst / 4 - 180; if (ha < -180) ha += 360;
  const zen = Math.acos(Math.sin(lat * r) * Math.sin(decl * r) + Math.cos(lat * r) * Math.cos(decl * r) * Math.cos(ha * r)) / r;
  let az = (Math.acos(((Math.sin(lat * r) * Math.cos(zen * r)) - Math.sin(decl * r)) / (Math.cos(lat * r) * Math.sin(zen * r))) / r);
  az = ha > 0 ? (az + 180) % 360 : (540 - az) % 360;
  let el = 90 - zen;
  // refraction (Saemundsson-like NOAA approximation)
  const te = Math.tan(el * r);
  const refr = el > 85 ? 0 : el > 5 ? 58.1 / te - 0.07 / te ** 3 + 0.000086 / te ** 5 : el > -0.575 ? 1735 + el * (-518.2 + el * (103.4 + el * (-12.79 + el * 0.711))) : -20.774 / te;
  el += refr / 3600;
  return { az, el };
}

/** true bearing (deg) + elevation -> model direction */
export function bearingToModel(bearingDeg: number, elDeg: number): V3 {
  const phi = (bearingDeg - SITE.planNorthBearingDeg) * Math.PI / 180, el = elDeg * Math.PI / 180;
  return [Math.sin(phi) * Math.cos(el), Math.sin(el), -Math.cos(phi) * Math.cos(el)];
}

// ---------------------------------------------------------------- Preetham
function perez(theta: number, gamma: number, A: number, B: number, C: number, D: number, E: number): number {
  return (1 + A * Math.exp(B / Math.max(Math.cos(theta), 0.01))) * (1 + C * Math.exp(D * gamma) + E * Math.cos(gamma) ** 2);
}

/** equirect sky radiance (cd/ft², linear sRGB).  Row 0 = zenith (v = acos(dir.y)/π), u = atan2(z, x)/2π + 0.5. */
export function makeSky(W = 256, H = 128, when = SITE.utc): SkyDef {
  const { az, el } = solarPosition(when, SITE.lat, SITE.lon);
  const sunDir = bearingToModel(az, el);
  const T = SITE.turbidity, ts = Math.PI / 2 - el * Math.PI / 180;
  const cY = [0.1787 * T - 1.463, -0.3554 * T + 0.4275, -0.0227 * T + 5.3251, 0.1206 * T - 2.5771, -0.067 * T + 0.3703];
  const cx = [-0.0193 * T - 0.2592, -0.0665 * T + 0.0008, -0.0004 * T + 0.2125, -0.0641 * T - 0.8989, -0.0033 * T + 0.0452];
  const cy = [-0.0167 * T - 0.2608, -0.095 * T + 0.0092, -0.0079 * T + 0.2102, -0.0441 * T - 1.6537, -0.0109 * T + 0.0529];
  const chi = (4 / 9 - T / 120) * (Math.PI - 2 * ts);
  const Yz = ((4.0453 * T - 4.971) * Math.tan(chi) - 0.2155 * T + 2.4192) * 1000 * 0.092903;   // kcd/m² -> cd/ft²
  const t2 = ts * ts, t3 = t2 * ts, T2 = T * T;
  const xz = (0.00166 * t3 - 0.00375 * t2 + 0.00209 * ts) * T2 + (-0.02903 * t3 + 0.06377 * t2 - 0.03202 * ts + 0.00394) * T + (0.11693 * t3 - 0.21196 * t2 + 0.06052 * ts + 0.25886);
  const yz = (0.00275 * t3 - 0.0061 * t2 + 0.00317 * ts) * T2 + (-0.04214 * t3 + 0.0897 * t2 - 0.04153 * ts + 0.00516) * T + (0.15346 * t3 - 0.26756 * t2 + 0.0667 * ts + 0.26688);
  const F = (c: number[], th: number, g: number) => perez(th, g, c[0], c[1], c[2], c[3], c[4]);
  const nY = F(cY, 0, ts), nx = F(cx, 0, ts), ny = F(cy, 0, ts);
  const sky = new Float32Array(W * H * 4);
  // sun: direct normal illuminance from a simple clear-sky extinction (127.5 klux extraterrestrial)
  const m = 1 / (Math.sin(Math.max(el, 0.5) * Math.PI / 180) + 0.50572 * Math.pow(Math.max(el, 0.5) + 6.07995, -1.6364));
  const Edn = 127500 * Math.exp(-0.105 * T * m) * 0.092903;   // lux -> fc
  const sunC = cctRGB(Math.max(2500, Math.min(5800, 2500 + 160 * el)));
  let Eh = Edn * Math.max(0, Math.sin(el * Math.PI / 180));
  const rows: number[] = [];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H) * Math.PI, dy = Math.cos(th);
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI, dx = Math.sin(th) * Math.cos(ph), dz = Math.sin(th) * Math.sin(ph);
      const b = (j * W + i) * 4;
      if (dy <= 0) { rows.push(b); continue; }
      const g = Math.acos(Math.max(-1, Math.min(1, dx * sunDir[0] + dy * sunDir[1] + dz * sunDir[2])));
      const th2 = Math.min(th, Math.PI / 2 - 0.01);
      const Y = Yz * F(cY, th2, g) / nY, x = xz * F(cx, th2, g) / nx, y = yz * F(cy, th2, g) / ny;
      const X = (x / y) * Y, Z = ((1 - x - y) / y) * Y;
      sky[b] = Math.max(0, 3.2406 * X - 1.5372 * Y - 0.4986 * Z); sky[b + 1] = Math.max(0, -0.9689 * X + 1.8758 * Y + 0.0415 * Z); sky[b + 2] = Math.max(0, 0.0557 * X - 0.204 * Y + 1.057 * Z);
      Eh += (sky[b] * 0.2126 + sky[b + 1] * 0.7152 + sky[b + 2] * 0.0722) * dy * Math.sin(th) * (Math.PI / H) * (2 * Math.PI / W);
    }
  }
  // below the horizon: the earth beyond the model, lit by this same sun and sky (albedo 0.12)
  const Lg = (0.12 * Eh) / Math.PI;
  for (const b of rows) { sky[b] = Lg * 0.95; sky[b + 1] = Lg; sky[b + 2] = Lg * 1.02; }
  return {
    sunDir, sunRadius: 0.00465, sunE: [Edn * sunC[0], Edn * sunC[1], Edn * sunC[2]], sky, skyW: W, skyH: H,
    label: `sun az ${az.toFixed(1)}° el ${el.toFixed(1)}° · ${(Edn).toFixed(0)} fc normal`,
  };
}
