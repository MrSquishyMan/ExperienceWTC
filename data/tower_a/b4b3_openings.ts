// TOWER A — B4 floor (Sub-Level 3, El 264) and B3 floor (Sub-Level 2, El 274): slabs and openings.
// B4: SCA-3 (core) and SCA-4 (floor): slab 15" stone concrete (note 1), beams 15" below the floor line (S-A-4 note 1).
//     Openings (shafts, pipe shafts, the elevator hoistway, the A.C. shafts, the slots along the exterior walls) scaled off the scans,
//     registered on the core columns (about +-6"); the elevator hoistway is the pit's clear opening (8-AB4-4.1).
// B3: S-A-5 only (framing outside the core, beams 4" below the floor line); slab ASSUMED 4 1/2" as B5; core and openings to come.
import type { R4 } from '../../src/gen/plan';

const L = (px0: number, py0: number, px1: number, py1: number): R4 => [-65.75 + (px0 - 38) / 18.3, -40.54 + (py0 - 85) / 18.3, -65.75 + (px1 - 38) / 18.3, -40.54 + (py1 - 85) / 18.3];
const R = (px0: number, py0: number, px1: number, py1: number): R4 => [4.42 + (px0 - 110) / 18.1, -40.54 + (py0 - 85) / 18.13, 4.42 + (px1 - 110) / 18.1, -40.54 + (py1 - 85) / 18.13];
const mirrorZ = (r: R4): R4 => [r[0], -r[3], r[2], -r[1]];
const SCA3 = 'SCA-3 (core, El 264): opening (X), scaled off the scan';
/** SCA-4: "6" curb El +0'-8"" round the A.C. shafts and the wall slots */
export const CURB = { w: 0.5, h: 8 / 12 };

export const B4 = {
  top: 264, slabT: 15 / 12, beamTopRel: -15 / 12, area: [-102.46, -102.46, 102.46, 102.46] as R4,
  src: 'SCA-3 / SCA-4 note 1: slab 15" stone concrete; S-A-4 note 1: beams 15" below the floor line except as noted',
  openings: [
    // core
    { r: L(55, 45, 125, 120), src: SCA3 }, { r: L(430, 45, 500, 120), src: SCA3 },
    { r: L(40, 130, 325, 335), src: SCA3 + ' (shaft by 501/601)' }, { r: L(40, 350, 325, 455), src: SCA3 + ' (by 601)' },
    { r: mirrorZ(L(40, 130, 325, 335)), src: SCA3 + ' (shaft by 901/1001)' }, { r: mirrorZ(L(40, 350, 325, 455)), src: SCA3 + ' (by 901)' },
    { r: mirrorZ(L(55, 45, 125, 120)), src: SCA3 }, { r: mirrorZ(L(430, 45, 500, 120)), src: SCA3 },
    { r: L(820, 1540, 940, 1600), src: SCA3 + ' (by 1003)' }, { r: L(960, 1540, 1140, 1600), src: SCA3 + ' (by 1004)' },
    { r: [-13.4, -3.4, -3.7, 6.2] as R4, src: 'elevator hoistway over the pit (8-AB4-4.1 detail A; SCA-3 X "116\'-9"", "107\'-5 1/2"")' },
    { r: [11.4, 2.6, 13.6, 6.8] as R4, src: SCA3 + ' (by 804, checked on the registered scan)' },
    { r: [2.1, 28.9, 11.7, 34.5] as R4, src: SCA3 + ' (by 905, checked)' },
    { r: [14.2, 37.8, 23.6, 42.0] as R4, src: 'SCA-4: opening (X) between 905 / 906 in the girder band' },
    { r: [-16.9, -42.6, -6.5, -38.4] as R4, src: 'SCA-4: opening (X) between 503 / 504 in the girder band ("4003")' },
    { r: R(370, 45, 455, 125), src: SCA3 + ' (by 505)' }, { r: R(690, 45, 830, 125), src: SCA3 + ' (by 507)' }, { r: R(1120, 45, 1200, 125), src: SCA3 + ' (by 508)' },
    { r: R(290, 360, 350, 520), src: SCA3 + ' (by 605)' }, { r: R(305, 730, 490, 1010), src: SCA3 + ' (shaft by 705 / 805)' }, { r: R(230, 860, 275, 960), src: SCA3 + ' (by 804)' },
    { r: R(90, 1400, 270, 1490), src: SCA3 + ' (by 905)' }, { r: R(750, 1520, 830, 1590), src: SCA3 + ' (by 1007)' }, { r: R(1120, 1515, 1185, 1590), src: SCA3 + ' (by 1008)' },
    // west A.C. shafts (SCA-4 "194'-7 1/2"", "143'-1"", "82'-11"", "63'-7"")
    { r: [-90.6, -39.5, -66.54, -20.7] as R4, src: 'SCA-4: A.C. shaft N (6" curb El +0\'-8")', curb: CURB },
    { r: [-90.6, 20.67, -66.54, 40.0] as R4, src: 'SCA-4: A.C. shaft S (6" curb El +0\'-8")', curb: CURB },
    { r: [77.03, -101.89, 89.33, -94.08] as R4, src: 'stair J-4 well (A-A-18)' },
  ] as { r: R4; src: string; curb?: { w: number; h: number } }[],
  /** slots along the exterior walls (SCA-4, X with 6" curbs), as [wall, bay start, bay end, depth]; the bay's ends are the columns' faces */
  slots: [
    ...[[-60, -50], [-50, -40], [-40, -30], [-20, -10], [20, 30], [40, 50], [50, 60], [80, 90]].map(([a, b]) => ({ wall: 100, a, b, depth: 5 + 2 / 12 })),
    ...[[-50, -40], [-40, -30], [-10, 0], [0, 10], [10, 20], [20, 30], [30, 40], [40, 50], [70, 80], [80, 90]].map(([a, b]) => ({ wall: 300, a, b, depth: 5 + 2 / 12 })),
    ...[[-80, -70], [-70, -60], [-60, -50], [-40, -30], [-30, -20], [-20, -10], [10, 20], [20, 30], [60, 70], [80, 90]].map(([a, b]) => ({ wall: 200, a, b, depth: 4.5 })),
  ],
};

// B3 (Sub-Level 2, El 274): SCA-5 (core, 5" slab) and SCA-6 (floor, 4 1/2" slab), registered on the core columns / the perimeter ring
// (+-1 ft); framing: S-A-5 (user Revit, outside the core) and SA-5 (original, the core, read off the scan: tools/plans/raster_lines.py)
const SCA6 = 'SCA-6 (floor, El 274): opening (X), registered scan';
const SCA5 = 'SCA-5 (core, El 274): opening (X), registered scan';
export const B3 = {
  top: 274, floorT: 4.5 / 12, coreT: 5 / 12, beamTopRel: -4 / 12, area: [-102.46, -102.46, 102.46, 102.46] as R4,
  core: [-66.08, -43.08, 66.08, 43.08] as R4,
  src: 'SCA-6 note 1: slab 4 1/2" unless noted; SCA-5 note 1: core slab 5"; S-A-5 / SA-5 note 1: beams 4" below the floor line except as noted',
  openings: [
    // floor
    { r: [-102.46, -90, -71, -80], src: SCA6 + ' (NW, three bays)' }, { r: [-102.46, 79.5, -70.5, 89.7], src: SCA6 + ' (SW, three bays)' },
    { r: [-84.7, -40.1, -66.5, -20.5], src: SCA6 + ' (A.C. shaft N)' }, { r: [-84.7, 20.7, -66.5, 40.1], src: SCA6 + ' (A.C. shaft S)' },
    ...[[-50.8, -40.1], [-39.3, -30.2], [-19.6, -10.1], [20.1, 29.2]].map(([a, b]) => ({ r: [a, -102.46, b, -96.5] as R4, src: SCA6 + ' (north wall)' })),
    { r: [79.7, -102.46, 90, -91], src: SCA6 + ' (NE)' }, { r: [90.8, -102.46, 97, -93.4], src: SCA6 + ' (NE corner)' },
    { r: [97, -80, 102.46, -60.2], src: SCA6 + ' (east wall)' }, { r: [97.5, -42.6, 102.46, -30.5], src: SCA6 + ' (east wall)' },
    { r: [97, -8, 102.46, 0], src: SCA6 + ' (east wall)' }, { r: [67.5, -27.8, 71.8, -23.1], src: SCA6 + ' (by 608)' },
    ...[[-50, -40.5], [-39.7, -30.2], [-10.1, 0], [0, 9.9], [30, 40.3], [40.3, 50.5], [70.6, 80.1], [80.1, 90]].map(([a, b]) => ({ r: [a, 94.5, b, 102.46] as R4, src: SCA6 + ' (south wall)' })),
    { r: [94.7, 79.9, 102.46, 89.3], src: SCA6 + ' (SE)' },
    // core
    { r: [-65.1, -37.2, -59, -20.9], src: SCA5 + ' (shaft by 501 / 601)' }, { r: [-64.3, -42.5, -60.5, -38.5], src: SCA5 }, { r: [-44.2, -42.5, -40.4, -38.7], src: SCA5 },
    { r: [-24.5, -37.5, -5, -24.5], src: SCA5 + ' (by 503 / 603)' }, { r: [3.6, -22.6, 14.0, -12.2], src: 'stair B well (A-A-13; SCA-5 box X by 605)' }, { r: [13.6, -24.3, 19, -18.2], src: SCA5 },
    { r: [18.5, -42.5, 22.7, -38.7], src: SCA5 }, { r: [62, -42.5, 64.5, -39], src: SCA5 + ' (pipe shaft by 508)' },
    { r: [-65.5, 26.8, -59.4, 37.4], src: SCA5 + ' (shaft by 901 / 1001)' }, { r: [-65.5, 20.3, -61.7, 24], src: SCA5 }, { r: [-44.2, 38.5, -40.8, 42.6], src: SCA5 }, { r: [-65.5, 38.8, -61.6, 42.6], src: SCA5 },
    { r: [-22, 23, -4.2, 37.7], src: SCA5 + ' (by 903 / 904)' }, { r: [3.8, 32.4, 13.6, 38], src: SCA5 }, { r: [14, 23.8, 23.5, 38.3], src: SCA5 + ' (by 905 / 906)' },
    { r: [-19.8, 37.7, -6.2, 43.08], src: SCA5 }, { r: [4.2, 37.6, 8.3, 43.08], src: SCA5 }, { r: [39.8, 38.5, 44, 43.08], src: SCA5 }, { r: [60.2, 38.5, 64.4, 43.08], src: SCA5 },
    { r: [-13.4, -3.4, -3.7, 6.2], src: 'elevator hoistway (the car from the B6 pit, 8-AB4-4.1) carried up: ASSUMED, not marked on SCA-5' },
    { r: [77.03, -101.89, 89.33, -94.08], src: 'stair J-4 well (A-A-18)' },
  ] as { r: R4; src: string }[],
};
