// The page's textures (v2.15.2, the user: the page's true colour "like the unlit version on the exe": flat, the block, the concrete and the doors were one grey).
// assets/page/*.webp (tools/materials/page_textures.py): each material's finished colour without light; one texture array, laid on by the world's own axes.
import * as THREE from 'three/webgpu';
import cmu from '../../assets/page/cmu.webp';
import concrete from '../../assets/page/concrete.webp';
import primer from '../../assets/page/primer.webp';
import steel from '../../assets/page/steel.webp';
import deck from '../../assets/page/deck.webp';
import slurry from '../../assets/page/slurry.webp';
import rock from '../../assets/page/rock.webp';
import fill from '../../assets/page/fill.webp';
import filter_stone from '../../assets/page/filter_stone.webp';
import ballast from '../../assets/page/ballast.webp';
import cmu_paint from '../../assets/page/cmu_paint.webp';
import sfrm from '../../assets/page/sfrm.webp';
import cmu_glazed from '../../assets/page/cmu_glazed.webp';
import vinyl from '../../assets/page/vinyl.webp';
import acoustic from '../../assets/page/acoustic.webp';
import letters from '../../assets/page/letters.webp';

const M = 1 / 0.3048;
/** layer i: the picture, one repeat across and up (ft), as Unreal lays it (tools/unreal/export.ts SCANS); the block at its true size, 8" x 16" */
export const LAYERS: { url: string; w: number; h: number }[] = [
  { url: cmu, w: 80 / 12, h: 64 / 12 }, { url: concrete, w: 2.5 * M, h: 2.5 * M }, { url: primer, w: 2 * M, h: 2 * M }, { url: steel, w: 1.2 * M, h: 1.2 * M }, { url: deck, w: 1.5 * M, h: 1.5 * M },
  { url: slurry, w: 2.5 * M, h: 2.5 * M }, { url: rock, w: 2 * M, h: 2 * M }, { url: fill, w: 1.3 * M, h: 1.3 * M }, { url: filter_stone, w: 2 * M, h: 2 * M }, { url: ballast, w: 3 * M, h: 3 * M }, { url: cmu_paint, w: 80 / 12, h: 64 / 12 }, { url: sfrm, w: 3, h: 3 }, { url: cmu_glazed, w: 80 / 12, h: 64 / 12 }, { url: vinyl, w: 4, h: 4 }, { url: acoustic, w: 3, h: 3 },
];
/** a material's layer + 1; 0: none, its flat colour (four bits of a vertex: 15 at most) */
export const TEX_OF: Record<string, number> = { cmu: 1, concrete: 2, slab: 2, slab_trowel: 2, dustproof: 2, concrete_rough: 2, steel_primer: 3, steel: 4, galv_deck: 5, slurry: 6, rock: 7, fill: 8, filter_stone: 9, ballast: 10, cmu_yellow: 11, cmu_cream: 11, spray_glaze: 11, sfrm: 12, glazed_blue: 13, glazed_orange: 13, glazed_yellow: 13, glazed_slate: 13, glazed_white: 13, vinyl_tile: 14, acoustic_tile: 15 };
/** painted: the texture is the relief alone, near white, the face has the paint's own colour (v2.15.9) */
export const TINTED = new Set(['cmu_yellow', 'cmu_cream', 'spray_glaze', 'glazed_blue', 'glazed_orange', 'glazed_yellow', 'glazed_slate', 'glazed_white']);
const SIZE = 1024;
let array: THREE.DataArrayTexture | undefined, ready: Promise<void> | undefined;
export function pageTexture(): THREE.DataArrayTexture {
  if (array) return array;
  const t = array = new THREE.DataArrayTexture(new Uint8Array(SIZE * SIZE * 4 * LAYERS.length), SIZE, SIZE, LAYERS.length);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  return t;
}
/** v2.20.6: the sheet of letters the painted words are drawn from (tools/plans/letter_sheet.py) */
let sheet: THREE.Texture | undefined;
export function letterSheet(): THREE.Texture {
  if (!sheet) { sheet = new THREE.Texture(); sheet.colorSpace = THREE.NoColorSpace; sheet.flipY = false; sheet.generateMipmaps = true; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.anisotropy = 8; }
  return sheet;
}
/** the pictures into the array, once, before a level is drawn (row 0 of a picture is its bottom) */
export const loadPageTextures = (): Promise<void> => (ready ??= (async () => {
  { const im = new Image(), t = letterSheet(); im.src = letters; await im.decode(); t.image = im; t.needsUpdate = true; }
  const t = pageTexture(), data = t.image.data as Uint8Array, c = document.createElement('canvas'); c.width = c.height = SIZE;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high';
  const ims = await Promise.all(LAYERS.map(async l => { const im = new Image(); im.src = l.url; await im.decode(); return im; }));
  ims.forEach((im, i) => { g.drawImage(im, 0, 0, SIZE, SIZE); data.set(g.getImageData(0, 0, SIZE, SIZE).data, i * SIZE * SIZE * 4); });
  t.needsUpdate = true;
})());
