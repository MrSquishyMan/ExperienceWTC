# Tower A, B5 framing (Sub-Level 4, El 253) — SA-3 rev 7 and what it points to (v2.2.1)

Data: `tools/plans/b5_framing.py` -> `data/tower_a/b5_framing.json` -> `src/building/framing.ts`.
Sources the user sent for v2.2 (session refs/v22): SA-2 rev 6, SA-3 rev 7, SA-4 rev 6, SA-L1 rev 2, SCA-1 .. 4 (scans, 199 dpi);
TowerA_Structural_Modernized.pdf (the user's Revit S-A-0 .. S-A-8, vector); a-a-8.pdf; WTCI-000710-L (Book 5 index, types, studs notes);
WTCI-000016-L (Book 5 schedules 5-AB1); WTCI-000020 .. 23-L (Book 6); WTCI-000038 / 39-L (Book 19); WTCI-000040-L, WTCI-001046-L (Book 20);
the AISC Manual 6th ed. (1966) and the user's shape database (WF only).

## How the sheet is read (the user, v2.2)

- Each plan line carries the beam number, the shape and, where not at the typical elevation, its offset (for the beam, or each end).
  SA-3 note 1: beams at +13'-2" above the reference floor line El 242 except as noted.  Top of steel = that elevation; it meets the
  underside of the slab over it (the B5 slab 4 1/2": the beams overlap it 1/2", a stability matter, the user).  A beam with two
  offsets slopes between them.
- Lines stop short of the columns and girders on the plan; the members still meet them: each end is carried to the column's face
  (as built plate by plate: a core box's end between its PL2s stops on PL1, 1 1/2" inside the outline; a rolled column's open side
  on its web) or the girder's web, coped where its flanges would meet the girder's.
- Book 5 (5-AB1) gives, per number: type, Fy, shape, plates, studs, and the support at each end: a Book 6 detail number, or a
  reaction in kips for a standard AISC connection.  Left end = the end nearer the sheet's left; on vertical lines the end nearer the
  bottom (5-AB1 convention, WTCI-000710-L).
- Book 6 has the connection details; the connections are v2.2.2's work (B5), before the B5 concrete.

## Registration

The SA-3 scan registered on four perimeter columns (101 (992, 333), 159 (3392, 326), 359 (999, 2905), 301 (3399, 2897) px; residual
under 0.25 px, 12.41 px/ft).  The user's Revit S-A-3 (p5 of the PDF) placed with the S-A-1 frame (k 9.00214 pt/ft): its 1.8 pt centre
lines fall on the scan's lines.  Every Revit line was cropped on the scan with its reading (the crops in the session's
verification sheets) and the number confirmed there.

## What the Revit has and has not

- Has: the core (500 .. 1000 rows) and its east wings, the NE stair group, the part framing plan (placed in the core, and once more
  as the detail at the sheet's right, left out).
- Has not: the west strip (built from SA-3 and its strings), the 10C15.3 outside walls 300 / 200, most offsets (its labels carry
  four: +7'-2", +10'-2", +8'-2", +12'-2" on single lines): every offset is taken from the scan.

## Offsets (scan)

| where | offset |
|---|---|
| main framing (note 1) | +13'-2" |
| east wings, both | +12'-2": 5919, 5924 (507-607), 5918, 5888, 5863, 5864; 5919, 5923, 5918, 5888, 5917, 5865 |
| north wing beyond | +10'-2": 5883, 5924 (508-608), 5841, 5842, 5884 |
| south wing beyond | +8'-2": 5868, 5925, 5866, 5867, 5869 |
| NE stair | +10'-8": 5355 .. 5359 |
| part plan | +8'-10": 5927, 5929, 5930, 5931 |
| west strip | 8B13 +8'-2" (457 .. 445), +7'-2" (442 .. 418); 14WF30 5912 / 5911 +8'-8", 5910 / 5907 +7'-8"; 16WF45 5913 / 5916 +9'-2"; 5898 / 5332 +8'-2"; 5908 +7'-2"; 5909, 18WF50 5914 / 5915 +13'-2" |

## The west strip (SA-3; not in the Revit)

- The line of the 14WF30s and the posts: "194'-8"" west of the east reference line (x -91.083).  The posts on it at z -20, -10, 0, 10,
  20 (550A, SA-2).  It runs beside 1100, 500 and 1000 (0.48 ft west of their faces): 5912 (103 -> 1100) and 5911 (1100 -> 500) butt at
  1100's centre line; 5911 / 5910 at 500's; 5907 ends at 1000's (side connections, detail 524A / 525A / 528A).
- Between the posts two beams on one line: 5908 (8B13, +7'-2") and 5909 (8B13, no offset: +13'-2").
- 8B13s from each wall-400 column to the line: 457 5900, 454 5901, 451 5902, 448 5901, 445 5902 (+8'-2"); 442 5903, 439 5902,
  436 5904, 433 5903, 430 5904, 427 5905, 424 5904, 421 5906, 418 5906 (+7'-2").  433 reads 5903 (its Book 5 right support 525A is the
  500 junction's detail, a post here: ASKED); 421's last digit is under a 20-A-73 leader (5906 by its 753 left support, ASSUMED).
- 18WF50s 5914 / 5915 from each post east to the 16WF40 line, sitting on the post (5-AB1: 503B).
- 16WF45 5913 (500 -> 501) and 5916 (1000 -> 1001), +9'-2".
- 5898 (8B13 +8'-2") from 101 south to 5900; 5332 (8B13 +8'-2", 5-AB1-160: 17.4K / 17.4K) from 5900 to 5901 on the same line.

## Revisions after fabrication

- **19-A-909** (5890, 5-AB1-177 remark 1): "43 (54)" from 703 to 704 at +13'-2": the detail trimmed flush with 703's face, 704's end
  trimmed: built 703's face to 704's flange.
- **19-A-908** (5931, 5-AB1-178 remark 6): at +8'-10" beam "166" from 803 east to post C-7 voided, the post removed; the beam running
  south from it ("165", 5931) cut and carried on the 6" block wall.  The part plan (rev 7) already omits 166.
- **20-A-73**: five 3" std pipe posts under the +7'-2" 8B13s at "199'-4"" (x -95.750), z -10, 0, 10, 20, 30 (SA-2 / SA-3 cloud,
  revision 5): PL 10 x 1/2 x 0'-10" on 2" grout at El 242.00, 4 - 3/4" A307 anchor bolts, a 2'-0" x 2'-0" pier to the rock; at the top
  PL 5 x 1/2 x 0'-5" under the beam's bottom flange (soffit clips: with the connections).
- **20-A-2**: a 6" x-strong pipe post at 120'-1" / 63'-2 1/2" (x -16.500, z 40.375) from El 242 up to S-2 (El 274, two 10WF21 (-5)):
  built with B3.  Its pier and plate stand since v2.1.2 (now 550A's, to be checked against its own detail then).
- **19-A-926** (south wall, "Section at south wall Tower A"): a 20I seat field-welded on the existing angle over the 10C15.3 and an 18C to
  El 256'-5" above, on the plaza side; its extent is not shown (ASKED, not built).

## The part framing plan by 803 (+8'-10")

- 5929 on "117'-11 1/2"" (x -14.375) from 803's south face to 5930; 5930 on "85'-7 1/2"" (z 17.958) sitting on the post at its left
  end (remark 4), its right end at 5931 (detail 178A, remark 3); 5931 on "106'-11"" (x -3.333), its north end on the block wall at
  803's centre line (19-A-908); 5927 "9'-1"" north of 5930 (z 8.875: the string's ends read as the two beams', ASSUMED; the Revit has
  12.5, no string gives it).  Posts (SA-2 550A) at (x -14.375) and "107'-10"" (x -4.250) on 5930's line.

## The NE stair (+10'-8")

5356 (12B14), 5357, 5358 (8B13) from the north wall's columns 151, 154, 157 south to 5359 (12B19), which runs between two hangers
(SA-3 circles, "508" both ends); 5355 (8B13) from a third hanger west to 5356.  Note 3: posts and hangers 3 1/2" std pipe.  The hangers
hang from the SA-4 framing and come with it (B4); until then 5355 / 5359 hang on their beams.

## The 10C15.3 outside walls 300 / 200

SA-3 "10[15.3 (+11'-0")" in the bays of walls 300 and 200 and across the SE corner.  6-AB2-25 (P02A - E): the channel "by others" on the
plaza side of the columns, top El 253'-0", its toes 3" off the column's face, L8 x 4 x 7/16 top and bottom (P02B at the corners: L7 x 4
x 3/8, shim, slotted holes; P02C adds an L4 x 3 x 3/8 x 1'-0"), 2 - 3/4" bolts each flange.  Built as 20-ft pieces spliced on every
second column (the labels stand once in two bays: ASSUMED), mitred round the SE corner.  Where a brace's face plate crosses a column at
the angles' height the angles stand on it (the generator tests what stands).

## Posts (SA-2 550A; 6-AB2-197)

3 1/2" std pipe (O.D. 4.000", wall 0.226"), base 550A (PL 10 x 1 x 0'-10", 2" grout, 4 - 3/4" A307 anchor bolts 6" apart, hex nut each
end; the user, v2.2: update the v2.1.2 bases, which had a 1'-2" plate flush with the slab and 5/8" bolts), cap detail 552 (PL 3/4,
12", bolts with the connections).  Ten: five at "194'-8"" under the 18WF50s; 14'-10" / 131'-0" (under 5884 / 5842); two "37'-2""
(5863 / 5864, 5917 / 5865); "23'-1"" (5868); two on 5930's line.

## Book 5 rows used (5-AB1-160, 161, 175, 176, 177, 178)

Transcribed in `tools/plans/b5_framing.py` (shape, type, Fy, left / right support, remark) for 5332, 5355 - 5359, 5834 - 5931.  All SA-3
beams are type 100 (rolled), Fy 36; none of them carries studs.  Shapes on the plan and in the schedule agree for every number read.

## Open (asked)

1. The two short 12B16.5s by 601 / 901 (x -51.74, between 5885 and 5844): no legible number (a "19'-3"" string crosses them).
2. 433's 8B13 reads 5903 (right support 525A, the 500 junction's) where the post line suggests 5905 (526A).
3. 421's 8B13: 5906 or 5908 (a leader crosses the last digit).
4. 5927's offset: the scan's label is smudged ("+8'-0"" or "+8'-10""); taken +8'-10" with the other three and the Revit.
5. 19-A-926: where along the south wall the 20I seats and the 18C stand, and how far.
