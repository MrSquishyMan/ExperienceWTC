// The main menu's background: a still of the site, not the live view.
// v2.0.39: the user's own photo (key P, v2.0.38) taken on his desktop on v2.0.38: 3840 x 2026, 32 sub-pixel samples, the light
// settled; looking north-east over both towers from above the south-west of the site.  Kept as WebP q80 (assets/cover/cover.webp,
// 0.75 MB, inlined by the build).  Replace it the same way when the site changes enough to matter.
// (v2.0.25 - v2.0.38: a 1600 x 900 JPEG from the QA renderer, 4 sweeps, generated textures.)
import cover from '../../assets/cover/cover.webp';
export const MENU_STILL: string = cover;
