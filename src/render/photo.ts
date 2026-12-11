// The raw screenshot (v2.0.38, key P): the environment only, none of the page's overlays (HUD, crosshair, menus are HTML over the
// canvas and never part of it).  The view is drawn again into its own target at a high resolution, many times with the camera
// moved by a fraction of a pixel each time (Halton 2,3), each with 4x MSAA, through the same output transform as the screen
// (AgX, sRGB); the frames are averaged and saved as a PNG.  The scene is drawn straight, not through the temporal AA.
import * as THREE from 'three/webgpu';
import { texture, renderOutput } from 'three/tsl';

const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

/** the size of a photo: its long side `long` px (within the device's limit), the window's proportions */
export function photoSize(renderer: THREE.WebGPURenderer, long: number): [number, number] {
  const dev = (renderer.backend as unknown as { device?: GPUDevice }).device;
  const lim = dev ? dev.limits.maxTextureDimension2D : 8192;
  long = Math.min(long, lim);
  const a = innerWidth / innerHeight;
  const W = a >= 1 ? long : Math.round(long * a), H = a >= 1 ? Math.round(long / a) : long;
  return [W & ~1, H & ~1];
}

export async function shoot(r: THREE.WebGPURenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, W: number, H: number, n: number,
  progress: (f: number) => void): Promise<Blob> {
  const rt = new THREE.RenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const out = new THREE.RenderTarget(W, H, { type: THREE.UnsignedByteType });
  const mat = new THREE.MeshBasicNodeMaterial(); mat.colorNode = renderOutput(texture(rt.texture), r.toneMapping, r.outputColorSpace);
  const quad = new THREE.QuadMesh(mat);
  const sum = new Uint16Array(W * H * 3);   // 255 x n fits for n <= 257
  const aspect = cam.aspect;
  // the WebGL fallback reads rows from the bottom
  const flip = !!(r.backend as unknown as { isWebGLBackend?: boolean }).isWebGLBackend;
  try {
    cam.aspect = W / H;
    for (let i = 0; i < n; i++) {
      const jx = halton(i + 1, 2) - 0.5, jy = halton(i + 1, 3) - 0.5;
      cam.setViewOffset(W, H, jx, jy, W, H); cam.updateProjectionMatrix();
      r.setRenderTarget(rt); r.render(scene, cam);
      r.setRenderTarget(out); quad.render(r); r.setRenderTarget(null);
      const px = await r.readRenderTargetPixelsAsync(out, 0, 0, W, H) as Uint8Array;
      for (let y = 0; y < H; y++) {
        const src = y * W * 4, dst = (flip ? H - 1 - y : y) * W * 3;
        for (let x = 0; x < W; x++) { const s = src + x * 4, d = dst + x * 3; sum[d] += px[s]; sum[d + 1] += px[s + 1]; sum[d + 2] += px[s + 2]; }
      }
      progress((i + 1) / n);
    }
  } finally {
    cam.clearViewOffset(); cam.aspect = aspect; cam.updateProjectionMatrix();
    rt.dispose(); out.dispose(); mat.dispose();
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!, img = g.createImageData(W, H), d = img.data;
  for (let i = 0, j = 0; i < W * H; i++, j += 3) { const k = i * 4; d[k] = sum[j] / n; d[k + 1] = sum[j + 1] / n; d[k + 2] = sum[j + 2] / n; d[k + 3] = 255; }   // the clamped array rounds
  g.putImageData(img, 0, 0);
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('PNG encoding failed'))), 'image/png'));
}
