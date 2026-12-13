// Scanned materials (v2.0.37): CC0 photogrammetry from Poly Haven, made into the renderer's packed form by
// tools/materials/scan_import.py (assets/scans: albedo, OpenGL normal, AO + roughness; rows bottom-up, as the textures are uploaded).
// They are decoded here into the same TexOut the generator makes: albedo RGB + AO in alpha, normal RGB + roughness in alpha.
import type { TexOut } from './texgen';
import steelA from '../../assets/scans/steel_primer_a.webp'; import steelN from '../../assets/scans/steel_primer_n.webp'; import steelD from '../../assets/scans/steel_primer_d.webp';
import concA from '../../assets/scans/concrete_a.webp'; import concN from '../../assets/scans/concrete_n.webp'; import concD from '../../assets/scans/concrete_d.webp';
import rockA from '../../assets/scans/rock_a.webp'; import rockN from '../../assets/scans/rock_n.webp'; import rockD from '../../assets/scans/rock_d.webp';
import fillA from '../../assets/scans/fill_a.webp'; import fillN from '../../assets/scans/fill_n.webp'; import fillD from '../../assets/scans/fill_d.webp';
import crA from '../../assets/scans/concrete_rough_a.webp'; import crN from '../../assets/scans/concrete_rough_n.webp'; import crD from '../../assets/scans/concrete_rough_d.webp';
import stA from '../../assets/scans/slab_trowel_a.webp'; import stN from '../../assets/scans/slab_trowel_n.webp'; import stD from '../../assets/scans/slab_trowel_d.webp';
import fstA from '../../assets/scans/filter_stone_a.webp'; import fstN from '../../assets/scans/filter_stone_n.webp'; import fstD from '../../assets/scans/filter_stone_d.webp';
import cmuA from '../../assets/scans/cmu_a.webp'; import cmuN from '../../assets/scans/cmu_n.webp'; import cmuD from '../../assets/scans/cmu_d.webp';
import cfA from '../../assets/scans/concrete_formed_a.webp'; import cfN from '../../assets/scans/concrete_formed_n.webp'; import cfD from '../../assets/scans/concrete_formed_d.webp';

export type ScanId = 'steel_primer' | 'concrete' | 'rock' | 'fill' | 'filter_stone' | 'concrete_rough' | 'slab_trowel' | 'cmu' | 'concrete_formed';
const SRC: Record<ScanId, [string, string, string]> = {
  steel_primer: [steelA, steelN, steelD], concrete: [concA, concN, concD], rock: [rockA, rockN, rockD], fill: [fillA, fillN, fillD],
  filter_stone: [fstA, fstN, fstD], concrete_rough: [crA, crN, crD], slab_trowel: [stA, stN, stD],
  cmu: [cmuA, cmuN, cmuD], concrete_formed: [cfA, cfN, cfD],
};

/** the pixels of an image (a data URL), at most `max` px wide (halved with the browser's filter until it fits) */
async function pixels(url: string, max: number): Promise<{ d: Uint8ClampedArray; n: number }> {
  const blob = await (await fetch(url)).blob();
  const probe = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  let n = probe.width; while (n > max) n >>= 1;
  const bmp = n === probe.width ? probe : await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: n, resizeHeight: n, resizeQuality: 'high' });
  const cv = new OffscreenCanvas(n, n), cx = cv.getContext('2d', { willReadFrequently: true })!;
  cx.drawImage(bmp, 0, 0); probe.close(); if (bmp !== probe) bmp.close();
  return { d: cx.getImageData(0, 0, n, n).data, n };
}
const toL = (s: number) => { s /= 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };

/** a scan as the renderer's texture pair, at most `max` px (the texture quality setting) */
export async function loadScan(id: ScanId, max: number): Promise<TexOut> {
  const [ua, un, ud] = SRC[id];
  const [A, N, D] = await Promise.all([pixels(ua, max), pixels(un, max), pixels(ud, max)]);
  const n = A.n, albedo = new Uint8Array(n * n * 4), normal = new Uint8Array(n * n * 4);
  let sr = 0, sg = 0, sb = 0;
  for (let i = 0; i < n * n * 4; i += 4) {
    albedo[i] = A.d[i]; albedo[i + 1] = A.d[i + 1]; albedo[i + 2] = A.d[i + 2]; albedo[i + 3] = D.d[i];
    normal[i] = N.d[i]; normal[i + 1] = N.d[i + 1]; normal[i + 2] = N.d[i + 2]; normal[i + 3] = D.d[i + 1];
    const ao = D.d[i] / 255; sr += toL(A.d[i]) * ao; sg += toL(A.d[i + 1]) * ao; sb += toL(A.d[i + 2]) * ao;
  }
  const c = n * n;
  return { name: id, size: n, albedo, normal, avgLinear: [sr / c, sg / c, sb / c] };
}
