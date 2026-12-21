# Stair No. 3 and stair J-4, Floor 1 down to B6, and Floor 1's rail and ladder (v2.9.4)

Built from A-AB-204 rev 1, A-AB-205 rev 1 (typical stair details), A-AB-212 rev 2, the cellar plans A-A-8 / 9 / 11 / 13 / 15 / 17, the sections A-A-18, and A-A-20 rev 14 at Floor 1.
Generator `tools/plans/stairs.py` -> `data/tower_a/stairs.json` (every string closes, asserted); builder `src/building/pan_stair.ts`.

## The stairs
| stair | from - to | flights / risers | where |
|---|---|---|---|
| No. 3 | El 310 - 264 | 10 / 73 | the core, E 90'-0" - 99'-11"; slab edge S 116'-3 1/2" at 294 / 284 / 274 |
| No. 3, lower | El 264 - 242 | 3 / 35 | slab edge S 108'-1 1/2" |
| J-4 | El 294 - 242 | 10 / 82 | the north-east corner; slab edge E 23'-6 7/8" (294 - 274), 23'-7" (264), 24'-4 1/2" (253) |

- **Make (A-AB-204 / 205):** channel stringers bent along the platforms, 1 1/2" cement treads in steel pans, risers, angle brackets bolted 3/8", a rounded first tread, square newels, 1/2" balusters at most
  5" apart, a pipe handrail on the well side, platforms 2 1/2" cement on ribbed pan.
- **Landings:** the arriving nosing stands 1" before the departing one's; the up flight starts at the slab's edge, the down nosing is 1" past it.
- **ASSUMED / scaled:** stringers 10[8.4, brackets, pan ribs, clips and anchors, corner angles; steel in shop primer; 25 risers between 294 and 310 by geometry; the notch in the slab for the nosing piece is not cut.
- **Not built:** the wall handrails and the block partitions, with the architecture (they also carry the platforms, A-A-18: no hangers in the cellar); the top flight to El 310 has no rail on the well side (a partition stands
  there on A-A-20); Stair 3's flight up from Floor 1 and J-4's up from El 294: not in this round, so those halves of the openings stay open.
- **B3 corrected:** its Stair 3 opening had been read E 90'-6"; SCA-5 has 90'-0" (and S 116'-3 1/2").  `b3_concrete.json` corrected by hand (the generator's inputs are not on this computer), the string corrected in `b3_concrete.py`.

## Floor 1's rail and ladder (A-A-20, the steam shaft between 504 / 604 and 505 / 605)
A-A-19, A-A-20 and A-A-20a searched for platforms, railings, ladders and gratings: these two are all they draw.  No grating, no platform.
- **"3'-0" high guard rail":** wall to wall south of the opening, S 138'-0 1/4" (drawn 3" from the opening's edge, scaled); 1 1/2" pipe, yellow (the user's rule).  End posts 3 3/4" in from the walls' faces (E 107'-1", 100'-1"),
  so that every plate and anchor is on concrete.
- **"Iron ladder":** on the west wall, 1'-3" wide (scaled), middle at S 136'-10 1/2", black.  Its foot is on the floor at El 309'-10".  **ASSUMED: its top,** level with the intermediate level's narrow slab, El 324'-6", held to that slab's
  edge: neither A-A-20a nor the second floor's A-A-22 draws it, and no note says what it serves.  Nothing is up there to step off on to, so the body stops at El 321 and climbs down again.  Its brackets to the wall wait for the wall.
