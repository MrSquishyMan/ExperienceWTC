// TOWER A — B2 floor (Sub-Level 1, El 284), B1 floor (Service Level, El 294), Floor 1 (El 310: the ceiling of the service level).
// Slabs and openings read off the registered concrete scans (SCA-7 / SCA-8 El 284, SCA-9 / SCA-10 El 294, SCA-12 El 310), +-2 ft,
// APPROXIMATE: only openings drawn as a box with an X are taken (long single diagonals across bays are the diagonal bars, 8-AB1-7).
// Stairs: B (core, "Cellar Stair B", A-A-13) and J-4 (north-east, A-A-18): their wells are cut on every floor they pass through.
import type { R4 } from '../../src/gen/plan';

/** stair wells (flights + intermediate landing; the floor landing stays slab) */
export const STAIR_B_WELL: R4 = [3.6, -22.6, 14.0, -12.2];
/** the stair enclosure's inner faces on A-A-8 (the user's Revit, v2.0.7) */
export const STAIR_J4_WELL: R4 = [77.03, -101.89, 89.33, -94.08];

const HOIST = 'core hoistway (elevator pits PE / CE in these bays on A-A-13 at El 274), box X on the concrete plan';
const COMMON_CORE: { r: R4; src: string }[] = [
  { r: [-24.5, -37.5, -5.0, -26.5], src: HOIST }, { r: [5.0, -37.5, 24.5, -26.5], src: HOIST },
  { r: [-24.5, 26.5, -5.0, 37.5], src: HOIST }, { r: [5.0, 26.5, 24.5, 37.5], src: HOIST },
  { r: [-13.4, -3.4, -3.7, 6.2], src: 'FE 50 hoistway (8-AB4-4.1; carried up, ASSUMED)' },
  { r: [-65.4, -3.4, -58.2, 7.0], src: 'shaft by 701 / 801 (box X), APPROXIMATE' }, { r: [58.0, -3.4, 65.4, 7.0], src: 'shaft by 708 / 807 (box X), APPROXIMATE' },
];

export const LEVELS = {
  b2: {
    top: 284, floorT: 4.5 / 12, coreT: 5 / 12, src: 'SCA-7 (core) / SCA-8 (floor): slab 4 1/2", core 5" ASSUMED as SCA-5 / SCA-6 (notes not legible on the scans)',
    openings: [
      ...COMMON_CORE,
      { r: [-66.0, -42.5, -61.5, -38.5], src: 'SCA-7: box X by 501' }, { r: [-49.0, -42.5, -45.0, -38.5], src: 'SCA-7: box X by 502' },
      { r: [-100.5, -100.5, -84.0, -86.0], src: 'SCA-8: NW corner opening ("Curb 8-AB3-2")' }, { r: [-100.5, 86.0, -84.0, 100.5], src: 'SCA-8: SW corner opening ("Curb 8-AB3-2")' },
      { r: [91.0, 79.0, 100.5, 90.0], src: 'SCA-8: SE opening, APPROXIMATE' },
    ] as { r: R4; src: string }[],
  },
  b1: {
    top: 294, floorT: 4.5 / 12, coreT: 4.5 / 12, src: 'SCA-9 note 1: slab 4 1/2" except as shown, stone concrete; SCA-10 (floor)',
    openings: [
      ...COMMON_CORE,
      { r: [-66.0, -42.5, -62.0, -38.5], src: 'SCA-9: box X by 501' }, { r: [62.0, -42.5, 66.0, -38.5], src: 'SCA-9: box X by 508' },
      { r: [-66.0, 38.5, -62.0, 42.5], src: 'SCA-9: box X by 1001' }, { r: [62.0, 38.5, 66.0, 42.5], src: 'SCA-9: box X by 1008' },
    ] as { r: R4; src: string }[],
  },
  f1: {
    top: 310, floorT: 5 / 12, coreT: 5 / 12, src: 'SCA-12 note 1: slab 5" stone concrete; core plan (SCA-11) not in hand: core slab ASSUMED the same',
    openings: [
      { r: [-13.4, -3.4, -3.7, 6.2], src: 'FE 50 hoistway (carried up, ASSUMED)' },
    ] as { r: R4; src: string }[],
  },
};

/** stairs: flights side by side in the well, switchback; storeys they climb (floor elevations) */
export const STAIRS = [
  {
    name: 'B', axis: 'z' as const, room: [3.6, -22.6, 14.0, -5.5] as R4, floorEnd: 'max' as const, upFlight: 'lo' as const,
    landingDepth: 4.0, floors: [264, 274, 284, 294],
    src: 'A-A-13 "Cellar Stair B" (core, between 605 / 705 and 606 / 706), registered; SCA-5 / SCA-7 / SCA-9 openings; 10\'-0" storeys, 16 risers. The flight from El 294 to Floor 1 (16\'-0") is laid out differently: with the Floor 1 work',
  },
  {
    name: 'J-4', axis: 'x' as const, room: [77.03, -101.89, 89.33, -94.08] as R4, floorEnd: 'min' as const, upFlight: 'lo' as const,
    landingDepth: 4.2, floors: [242, 253, 264, 274, 284, 294],
    src: 'A-A-18 Stair J-4: plans El 242..294 and section A-A (11\'-0" storeys 17 risers below El 264, 10\'-0" storeys 16 risers above); the run from El 294 to Floor 1 (landing El 300\'-5") with the Floor 1 work',
  },
];
