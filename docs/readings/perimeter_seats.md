# Tower A, the perimeter columns' shop-welded pieces (v2.14.5, the user's items 3 and 22)

**Read, sheet by sheet:** the column schedules 1-A2-2 .. 5 (El 242 - 332), 7 and 8 (El 332): every column names a detail on its tower side ("TWR") and one on its plaza side
("PLZ") at each level; the details 1-AB3-51 .. 66 (Book 1) and 6-AB1 / 6-AB2 (Book 6).  The core columns (Book 3) and the interior columns were read in full earlier.

## Tower side: 523 details named, held against the model
- 499 as the schedule has them.  **459 at El 253 (753A) was missing**: SA-3 rev 7 has no beam on 459, the schedule has the seat: built empty, at the height of 457's (ASSUMED).
- **23 where the column schedule and the beam schedule (Book 5) name different variants** (the model follows the beam's; schedule -> built):
  103@253 756C -> 756A; 148@284 756B -> 757B; 151@284 757B -> 756B; 154@264 734A -> 734B; 201@294 771A -> 771B; 215@294 760C -> 760A; 221@274 752A -> 752B;
  227, 233@310 767B -> 767E; 242@332 855B -> 855A; 254@264 734A -> 734B; 303@274 750B -> 750A; 312, 324, 336, 348@264 733A -> 734B; 354@264 734A -> 734B; 403@264 736A -> 738;
  424, 436@274 751B -> 761B; 427@310 767A -> 767B; 439@310 766A -> 767B; 451@253 763A -> 753.  **ASKED** (recommendation: the beam schedule stays).

## Plaza side: 337 details named (`tools/plans/plaza_seats.py` -> `data/tower_a/plaza_seats.json`), built by `src/building/plaza_seats.ts`
What was welded to the column in the shop is built.  The beams of the plaza (contracts 220, 230), their bolts and the loose top clips are not: that steel is not modelled.
- **P02** (El 253, walls 200 and 300) stands at the 11 columns the user ruled in v2.2.8 (RULES 103), though the schedule names one at every column of the two walls.
- **Sheets nobody has:** 1-AB3-50, 52, 53, 58, 58.1, 60.3.  ASSUMED after the nearest one:
  P01, P03 the L 4 x 3 x 3/8 x 1'-0" that 51 and 54 take from them, 11" under the floor line, at the slab's underside (P08's place, 1-AB3-57; 8-AB4-11.1);
  P04E, P09A, P09B the pair of angles of P06A; P14 - P17 with P11's sizes.
- Where a brace or strut crosses the column, the seat stands on its plate.
- **P08**: L 2 x 2 x 5/16 along the D struts on walls 100, 300 and 400, 2" off the struts' field splices, broken where a beam's angles stand.
- The sizes of the fillets at P01, P03 and 459's seat are not given: 5/16" ASSUMED.

## Item 22, the slit at the corner columns
PL1 of x01 / x59 had the 0.4" notch for the El 350 spandrel on both sides; there is no spandrel on the corner's side: the plate is whole there (`src/building/upper_wall.ts`), both towers.

## Not modelled
Lifting holes, and backing bars inside the closed boxes.  Hand holes: Books 1 and 2 have them only at the trees' splices (built).
