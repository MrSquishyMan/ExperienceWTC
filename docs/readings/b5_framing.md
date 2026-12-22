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
- **5355's line (v2.2.14, the user: "make sure those are sitting IN THEIR PLACE"):** SA-3 draws 5355 and its hanger 2'-1" north of
  5359's line (z -95.9), and SA-4's hanger dot sits about 2'-6" north of it; built as SA-3 draws it.  The "201'-3"" string (and the
  Revit) would put them on z -97.67, 1'-9" further north: that string is taken as reading to another point (ASKED).  The hanger
  over it (B4, detail 551) must land on the same point.

## The 10C15.3 outside walls 300 / 200

SA-3 "10[15.3 (+11'-0")" in the bays of walls 300 and 200 and across the SE corner.  6-AB2-25 (P02A - E): the channel "by others" on the
plaza side of the columns, top El 253'-0", its web 3" off the column's face and the toes out to the plaza (v2.2.4; v2.2.1-3 had it turned round), L8 x 4 x 7/16 top and bottom (P02B at the corners: L7 x 4
x 3/8, shim, slotted holes; P02C adds an L4 x 3 x 3/8 x 1'-0"), 2 - 3/4" bolts each flange.  **v2.2.8 (the user): the P02 angles stand only where SA-3's P02
tags point ("Typ." is typical to those points): wall 300 P02D at 359, P02B at 315, P02A at 306, P02E at 301; wall 200 P02C at 201,
P02A at 236, P02B at 251 (its leader runs toward 251 from the text beside 248 / 251).  19-A-926's section draws the "Exist. L" under each
tee, so 342 / 330 / 318 / 312 keep a pair (L8 x 4 x 7/16, as P02A).**  (v2.1 - v2.2.7 had a pair at every column: wrong.)  Built as 20-ft pieces spliced on every
second column (the labels stand once in two bays: ASSUMED), mitred round the SE corner.  Where a brace's face plate crosses a column at
the angles' height the angles stand on it (the generator tests what stands).

## Posts (SA-2 550A; 6-AB2-197)

3 1/2" std pipe (O.D. 4.000", wall 0.226"), base 550A (PL 10 x 1 x 0'-10" standing on El 242, its 2" of grout in the floor under it, **v2.10.8**; before, the grout stood on the floor; 4 - 3/4" A307 anchor bolts 6" apart, hex nut each
end; the user, v2.2: update the v2.1.2 bases, which had a 1'-2" plate flush with the slab and 5/8" bolts), cap detail 552 (PL 3/4,
12", bolts with the connections).  Ten: five at "194'-8"" under the 18WF50s; 14'-10" / 131'-0" (under 5884 / 5842); two "37'-2""
(5863 / 5864, 5917 / 5865); "23'-1"" (5868); two on 5930's line.

## Book 5 rows used (5-AB1-160, 161, 175, 176, 177, 178)

Transcribed in `tools/plans/b5_framing.py` (shape, type, Fy, left / right support, remark) for 5332, 5355 - 5359, 5834 - 5931.  All SA-3
beams are type 100 (rolled), Fy 36; none of them carries studs.  Shapes on the plan and in the schedule agree for every number read.

## Connections (v2.2.2)

`tools/plans/connections.py` (called by `b5_framing.py`) builds, at every beam end, the detail its Book 5 row names, as plates, angle
legs and bolts (heavy hex head, heavy hex nut, 1/4" of shank past the nut; the shank inside the grip is not built).  Sheets read
(the user's Book 6 scans; page = PDF page):

| detail | sheet (WTCI page) | what is built |
|---|---|---|
| 111A / H | 6-AB2-13, 13.1, 13.2 (WTCI-22 p32 – 34) | 111A: PL P 5 x 5/8 under PL Q 7 x 5/8, B 0'-10", top L4 x 3 x 5/16 x 0'-6"; 111H: seat L8 x 4 x 1 (0'-5" for 8B / 12B / 8WF17-20, 0'-8" for the WFs), top L5 x 3 1/2 x 5/16 x 0'-5 1/2"; 4 - 3/4" A325 in the seat, 2 in the top angle |
| 260A / B / C | 6-AB1-65, 65.1, 65.3 (WTCI-20 p167 – 169) | A / B: P 5 x 3/8, Q 3/8, A 1'-0" / 0'-9", top L4 x 3 x 5/16; C: seat L8 x 6 x 1 x 0'-6" (8" out), top L4 x 3 x 5/16 |
| 283I / J | 6-AB1-90.6 (WTCI-20 p223) | I: seat L7 x 4 x 3/8 x 0'-6", top L4 x 3 1/2 x 5/16 x 0'-5 1/2"; J: one L8 x 4 x 1 (0'-6" / 7" / 9" for 8 / 10 / 12") welded 5/8 to the column, 4 - 1 1/8" through the web |
| 238A / B | 6-AB1-45, 45.1 (p123 – 124) | ST5WF27 under PL Q 3/8, A 0'-10", B 0'-6 1/2", top L5 x 3 x 5/16 |
| 213B, 217A | 6-AB1-20.2, 24.1 (p64, p71) | the seated beam: L8 x 4 x 1 x 0'-8", top L4 x 4 x 1/4 x 0'-4"; the beam framing into it: 26.5K standard |
| 350A / B | 6-AB1-157.1 – .3 (WTCI-21 p79 – 81) | the 12WF27s run on beside 806 / 707 to the columns' centre lines (their flange on the column's side cut 1/4" off the face, "cut not chip"), spliced to 5861 with PL P 3/8 (3 - 3/4" each side); each beam's L7 x 4 x 1/2 x 0'-9" welded to the column, 3 - 3/4" through its web; 5893 into 5862 on 2L4 x 3 1/2 x 5/16 x 0'-8 1/2" (R) |
| 353A | 6-AB1-160, 160.1 (p86 – 87) | P 5 x 1/2, Q 8 x 3/8, A 1'-1", B 9", top L4 x 4 x 5/16 x 0'-4 1/2" |
| 753, 755, 756A | 6-AB1-251, 253, 254 (p234, 236, 237) | 753: seat L8 x 8 x 3/4 x 0'-8"; 755: PL P 7/8 to the column, 4 - 1" (3" x 3"); 756A: P 1/2, Q 1/2, A 0'-10", B 0'-5 1/2" |
| 170G | 6-AB2-73 (WTCI-22 p74) | a shear plate on the girder's web, bolts K @ 3" (schedule not read: PL 3/8, 2 - 3/4", ASSUMED) |
| 457A | 6-AB2-108 (p117) | the 12WF27 on the 10WF33's end: 4 - 3/4" through both flanges, stiffeners 3/8 both sides of both webs; the 10WF33 runs on to the girder's far flange edge |
| 503A / B, 504, 507, 508 | 6-AB2-153, 153.1, 155, 156 (p161 – 165) | the beam on the post's cap: 4 - 3/4" (552), 8" apart; the other beam on one L4 x 4 x 7/16 (503A: 3 - 1", 503B: 2 - 7/8" @ 3") through the deeper beam's web; 507: 4 - 3/4" through the plate, 3" each way; 508: the hanger's PL 3/4 on the top flange, 4 - 7/8" A325 3 1/2" each way, the beam 4 3/4" past the pipe |
| 513A, 524A – 529A | 6-AB2-160, 169 – 174 (p169, 177 – 182) | 513A: PL 5/8, 2 - 7/8" @ 5"; 526A / 527A: PL 3/8 on the pipe, 7/8" @ 4"; 524A / 525A: PL 1/2, 3 - 3/4" @ 4"; 525A (c-c) 2L4 x 3 1/2 x 3/8; 528A: 2L4 x 3 1/2 x 5/16, seat PL 6 x 1/2 x 0'-8" on PL 6 x 1/2 x 0'-9", top L4 x 3 1/2 x 5/16 x 0'-6"; 529A: L6 x 4 x 3/4 x 0'-9" (8B: 5/8 x 0'-8"), top L4 x 3 1/2 x 5/16 x 0'-7 1/2" (0'-5") |
| kip reactions | Book 20 note 5 (20-AB-0.1); the 1966 Manual | 2L4 x 3 1/2 x 5/16, two rows of 3/4" A325 @ 3" (0'-5 1/2"), three for the 14 – 18" WF girders' 26.5K ends |

Read after the user's v2.2.2 answers (the same books; the user sent 6-AB1-1): 105A / H (6-AB2-7.3, WTCI-22 p16: seat L7 x 4 x 7/8 x
0'-6", top L4 x 4 x 5/16), 106C (6-AB2-8.3, p25: seat L7 x 4 x 7/8 x 0'-6", top L4 x 4 x 5/16 x 0'-4"), 343A (6-AB1-150, WTCI-21 p62:
seat PL 1/2 on a 1'-0" PL 1/2, top L6 x 4 x 3/8 x 0'-6", 3 - 3/4" bottom), 283G / H (6-AB1-90.4 / 90.5, WTCI-20 p221 - 222: P 5 x 7/16,
Q 3/4, A 0'-9", top L4 x 3 1/2 x 5/16 x 0'-5 1/2"), 220A (6-AB1-27.1, p78: P / Q / R 3/8, PL S 3 x 5/16 x 0'-7", A 1'-0", 4 - 3/4" M),
6-AB1-1 (general notes; note 6, the standard top clip: 5/16" min., 3" min. up the column, 2 - 3/4", 1/4 weld).
A seat on a face narrower than the seat (a beam mostly past the column's edge: 5893 at 706, 5894 at 803 / 804) slides along the face to
stay on it; 17 bolts whose head or nut would stand in a plate or web beside them are left out (listed in the build's notes).

Two ends resolved anew: a column's detail on an end the plan's lines take to a girder goes to the column (5891 onto 704's flange, 213B;
5891 / 5887 onto 705 / 605, 217A); a girder whose drawn end stops short of the beam's line no longer takes it where a column face lies
just beyond (5834 / 5835 into 502 / 1002, 5856 into 804).

**The NE stair's hangers** (SA-3 and SA-4 both dimension them): "32'-8"", "13'-5"", "39'-10"" west of the east reference line,
"197'-4"" / "201'-3"" north of the south one (x 70.917 / 90.167 / 63.750; v2.2.1 had them on the Revit's 5356 / 5358 lines, 2" off).
3 1/2" std pipe from 508's plate on 5359 / 5355 up to SA-4 (El 264, note 1: beams 15" below the reference floor): 12B16.5 5161 (Book
5: type 700, supports 739 / 739) over the two west ones, 18WF55 5168 (the Revit S-A-4's line at x 90.169) over the east one; detail 551:
PL 3/4 under the beam's bottom flange (12" along it, its width ASSUMED 6"); its 4 - 3/4" bolts come with B4's framing.

**20-A-2** (Book 20, WTCI-000040-L p5): the 6" x-strong post at "120'-1"" / "63'-2 1/2"": PL 10 x 3/4 x 0'-10" at El 242.00 (anchor
bolts 3 1/2" each way, sec. c-c), PL 7 x 3/4 x 0'-7" at its top under the S-2 (El 274) member the two 10WF21 (-5) frame into; 3/8 web
stiffeners both sides in that member.  The member's size is not legible on the sheet: taken 8" deep at (-5) (ASKED); the stiffeners
come with B3.

**20-A-73's "soffit clips"** (WTCI-000040-L p41): clips each side of the post under the beam, put in after the encasement is cut away
to weld the cap and before it is patched: they belong to the encasement (with B5's concrete).

## The audit before the concrete (v2.2.5)

The user asked for every piece of steel and every connection checked again before B5's concrete. `tools/plans/audit_b5.py` runs the
generator and checks each member against its Book 5 row (number, shape), each end against what it meets (web face, column face,
girder extent, the depth the two webs share), each detail against the kind of support (column details at columns), that every end has
hardware, every bolt's grip, collinear overlaps.  Then every member was laid over the SA-3 scan (registered at 101 / 159 / 359 / 301)
and the overlay read tile by tile.
- **5913** (16WF45 +9'-2") was on 500 / 501's centre line (z -40); the scan has it on "146'-0"" (z -42.417), the core's north face line
  as 5880, from the 14WF30 5911 on the west line (26.5K) to 501 (260A).  Moved.  Everything else lies on its scan line.
- **5929**'s north end (fixed at 803's face) had no connection: a fixed end now still names what it meets (283J at 803 built).
- **Seats on flush faces** (5893 at 706, 343A; 5837 at 501 / 502 / 1001 / 1002, 238B; 5867 at 1009, 529A) had been held to the
  face's width and lost their bolts; only a face recessed between plates (a box's PL1, a rolled column's web) holds a seat now, a flush
  face lets it pass the column's corner as 343A / 238 draw it.
- **170G** (6-AB2-73.2, read): PL P 3/8, 4 - 3/4" in two rows @ 3" (was ASSUMED 2 - 3/4").  **528A** at 1000: its PL 1/2 to the column,
  3 - 7/8" @ 4" through the web, added.
- Left as they are (the audit names them): 5851 / 5874's column details at beam ends (217A / 213B: they are the beams framing into the
  seated one); 5930's right end (507, its post bolts); 5883 / 5842 meeting each other at 513A (asked below).

**Erection lugs** (the user: present after they were cut off): **two L-shaped stubs on each side of each piece (v2.10.8**; one centred plate
before): `columns_below_floor1.md`, "What held the columns until they were welded".

## Open (asked)

Answered (the user, v2.2.2 -> v2.2.3):
- The two short 12B16.5s by 601 / 901 are **1939** (the user's crops of SA-3; 5-AB1: type 100, Fy 36, 26.5K / 26.5K).
- 433's 8B13 is **5905** (753 / 526A).  421's is **5906** (no 5908 in that area: a reused number).
- 5927: the part framing plan's inset (SA-3's right side, under the 19-A-908 tag) reads "(+8'-0")", the others "(+8'-10")". At +8'-0"
  its top would stand only 2" over 5929 / 5931's bottoms, no web for its 26.5K / 26.5K: kept at +8'-10" (the "1" taken as faded).
- 20-A-2's post is continuous from El 242 to S-2 (the user: the books and the framing sheets show it): it passes the B5 and B4 slabs
  (sleeves / openings with those slabs).
- 19-A-926: along the whole south wall (its tags on SA-3 point along wall 300 and round the SE corner).  The sheet (WTCI-38 p46):
  on the existing top angle over the 10C (El 253'-0") a 20I field welded, its seat field cut at the angle (Detail A, 3/8" radius, 2 1/4");
  a 3/8" PL added on it, 2 - 3/4" bolts (4" gage) to an 18C whose top is El 256'-5".  20" + 3/8" + 18" over the angle's 7/16" leaves
  2 1/4" short of 256'-5": asked how the stack closes before building it.

Settled by our own reading (the user, v2.2.6: "I don't know the answer to any of those. correct them the best you can"):
- **513A** (6-AB2-160): the H in the sheet's plan is interior column **509** (x 90.0, z -40.0), between 5884's line and 5883's.  5842
  (10WF21) runs south past 509's west flange tips and on 6" past 5883's line; at 509 a PL 5/8 welded 5/16 to the column's flange takes
  it, 2 - 7/8" A325 @ 5" through its web.  5883 (10WF29) frames into 5842's web on the standard connection the sheet also draws
  (17.4K: 2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3").  So neither carries the other on a cantilever: 5842 sits on 509 and carries 5883.
- **19-A-926** (corrected by the user, v2.2.7): the five tags on SA-3 point at columns **342, 330, 318, 312 and 301**, where I beams
  tee off the perimeter columns outward to the plaza; they do not run along the wall (v2.2.6 had a 20I along the whole wall, wrong).
  At each: a 20I (S20 x 65.4) on the column's existing P02 top angle, standing 1/2" off the column face (clear of the angle's
  upstanding leg), its bottom flange field cut round the channel's two bolt heads (Det. A), 2'-0" out from the face and stopped there
  (outside the tower: no specs; the user: "extend a beam out by like a foot or two and leave it"); a 3/8" PL on its top flange; the 18C
  (MC18 x 42.7) drawn in cross section, so along the wall, web 2" off the faces (clear of the braces' face plates), toes out, from 1'-0"
  west of 342 to 301, bolted to each tee with 2 - 3/4" bolts at 4" gage.  The stack (angle + 20" + 3/8" + 18") puts the 18C's top
  2 3/16" under the sheet's 256'-5": left so (Manual depths).  The P02 angles stay at every column (SA-3 marks P02A / P02B "Typ.").
- **5910 / 5911 at 500**: both name 525A and their tops differ 12", so no splice: each keeps its own 525A plate on 500.  5903 frames
  into the line exactly at 500's centre line, so 5910 (the lower) runs on 6" past it (5903's angles whole on its web); 5911's end
  there is coped 2 1/2" from its bottom and its bottom flange stops 6 1/2" short, clear of 5910's top.  ASSUMED.

Open:
1. 20-A-2: the size of the S-2 (El 274) member the post carries (the label reads like "8?23.0 (-5)"); taken 8" deep (with B3).
2. The erection lugs' size: answered as far as photographs can (v2.10.8, `columns_below_floor1.md`).

## v2.4.1 (conversation v2.4): B5's steel checked again, as B4 was in v2.3

**Strings (RULES 111, 118).**  Every member now takes its line's place from its string (`STRINGS` in `tools/plans/b5_framing.py`) or,
for a line with no string of its own, from the centre line of the columns it runs between; the Revit gave each to about 0.1".  Read again
at 8 - 10x: three of v2.2.18's logged strings were misread there (the built place was right): 5849 by 1103's bay "135'-1"" (logged
135'-1 1/2"), the south row 5885 / 5886 / 5897 / 5922 / 5888 "78'-0"" (logged 78'-0 1/2"), 5890 "107'-4"" (19-A-909 dimensions it; logged
107'-4 1/2").  Read for the first time: 5847 "143'-11"", 5917 "86'-0"", 5919 (south) "61'-0 1/2"", 5837 (south) "65'-3"", 1939 "155'-4""
(5836's line), the NE stair 5356 "32'-6"", 5357 "24'-8 1/2"", 5358 "13'-7"", 5359 "197'-4"", 5355 "201'-3"".  Largest move 0.25" (5870 /
5835 onto 701's line).  Left on the Revit's place: 5844 (south, z 20.0002; no string found).

**Book 5 (5-AB1-160, 161, 176 - 178, WTCI-000016-L pp165 - 166, 181 - 183, 200 dpi):** every row the generator uses agrees with its
transcription (shape, type 100, Fy 36, both supports, remarks 19-A-909 / 178A / 19-A-908); no SA-3 beam carries studs or plates.  5877
(12CH20.7) and 5899 / 5932 / 5933 are in the schedule but not on SA-3 (Tower B's).

**Book 6, read again sheet by sheet at 200 dpi (all views):**

| detail | sheet | read | changed |
| --- | --- | --- | --- |
| 111A | 6-AB2-13 / 13.1 | Q 7 x 5/8 is 7" out from the face; across, C "the minimum required for bolt edge distance" (section a-a) | Q 7" out (was 6", ASSUMED), its width the gage + 2 x 1 1/4" (was the flange + 1") |
| 111H | 6-AB2-13.2 | the table: 8B / 8WF17-20 / 12B L8 x 4 x 1 x 0'-5"; 8WF24-28, 10 / 12 / 14WF, 16WF36-50 L8 x 4 x 1 x 0'-8"; **14B L8 x 6 x 1 x 0'-5"** | 5856's 14B22 ends: L8 x 6 x 0'-5" (were L8 x 4 x 0'-8") |
| 105H, 106C | 6-AB2-7.3, 8.3 | as built | - |
| 260A / B | 6-AB1-65, 65.1 | plan: PL Q tapered from C 0'-4" past the beam's centre line on the column's side at the face to the flange's edge past the bolts; bolts K @ 3", the first row 3" off the face | Q tapered (`poly`), 7 1/2" out |
| 260C, 213B, 217A, 283H / I / J, 343A, 353A, 753, 756A, 170G, 457A, 507, 508, 513A, 524A - 529A | their sheets | as built | - |
| 220A | 6-AB1-27, 27.1 | plan b-b: Q under the beam the column's width along, a P stiffener (A 1'-0") under each of the box's side plates, bolts M @ 3" symmetrical on the centre line; section c-c / d-d: **PL R 3/8** on the top flange the column's width along, C.P. to the column, PL S 3 x 5/16 x 0'-7" on it | 5892's end rebuilt so (v2.2 had a 7" seat, one stiffener, no R) |
| 755 | 6-AB1-253 | PL P 7/8, 6" out (1 1/2" + 3" + 1 1/2"), 4 - 1" K 3" x 3" | bolt lines 1 1/2" / 4 1/2" off the face (were 1 3/4" / 4 3/4") |
| 350A | 6-AB1-157.2 / .3 | section b-b: the beam taking 5893 (5862) has **PL N 1/2 seat on PL O 1/2 (A 1'-0") with 2 - 3/4" N**, **angle S 5 x 3 1/2 x 5/16 x 0'-6"** with 2 - 3/4", **PL M 1/2** in its web opposite 5893 (Detail 1); angle Q is the other beam's (5861) | 5862's end: N / O / S / M (v2.2 gave it 5861's angle Q) |
| 503A / B, 504A | 6-AB2-153, 153.1 | section a-a: the deeper beam on the post's **PL P 1/2 (503A) / 5/8 (503B)**, **2 - 3/4"** bolts; 504A PL 1/2, 2 - 3/4" | the posts' caps (v2.2: 552's PL 3/4 and 4 bolts under every one); the pair 4" from the post's centre toward the span, clear of the pipe |
| 552 | 6-AB2-197 (WTCI-22 p192) | PL 3/4, 12" along, 4 - 3/4" 8" apart: the plan the caps keep | - |
| 238A / B | 6-AB1-45, 45.1 | R L5 x 3 x 5/16, ST5WF27, A 0'-10", B 0'-6 1/2" (the beam's centre line to the column's edge) | - |

**No bolt left out (RULES 114).**  v2.2 dropped 9 bolts whose head or nut stood in a neighbour.  Now: two beams framing into one web from
its two sides a few inches apart share one bolt through both legs (5860 / 5878 into 5893); a bolt that still clashes slides along its own
plate by the least that clears (5891 217A's seat bolt off 5851's web, 5892's off 220A's stiffener, 5907 / 5910's beside plates off 5906 /
5903's angles), listed in the build's notes.

**Checks:** `tools/plans/steel_check.ts` (RX ':b5:'): 0 overlaps, 0 floating; contact sheets of all 268 B5 joints (`/home/claude/tools/
jsheet2.py`, two views each) and the changed ones at three views (RULES 115).

## v2.4.2: the user's review of v2.4.1

- **20-A-73's soffit clips** ("after welding provide soffit clip each side of post before patching", WTCI-000040-L p41; no size given:
  L 2 x 2 x 1/4 x 0'-5" ASSUMED): against the cap plate's side, the up leg from the soffit to the bottom flange, inside the casing.
- **238A / 238B where the beam runs past the column's corner** (5894 at 803 / 804, its centre line on "96'-8"", 1" past 804's south face):
  6-AB1-45's plan reaches PL Q B = 0'-6 1/2" from the beam's centre line toward the column; the ST5WF27's flange is welded to the face, so
  it is slid along the face to stand on it, its stem under Q (RULES 121).  The other details' angles slide onto their faces the same way.

## v2.4.5: studs (the user: "don't forget B5 studs")
Book 5 read again for the studs columns: 5-AB1-160 (53xx: 5332 "-"), 161 (5355 - 5359 "-"), 175 (5800 - 5833: none on SA-3), 176 (5834
- 5866 "-", bracketed), 177 (5867 - 5899 "-"; 5899's "3/4X3" with no count is not SA-3's), 178 (5900 - 5933 "-" but 5921 / 5933, not
SA-3's), and 1939 (WTCI-16 p64, "-").  SA-3's notes say nothing of studs.  B5 has none to build.

## v2.4.8: the conversation's work checked again
- **529A at 1009 (5867, 8B13):** 6-AB2-174's plan (150 dpi) draws the 8B on the column's flange face near its tip, the seat L6 x 4 x 5/8
  x 0'-8" and its bolts centred on the beam, partly past the tip (section a-a: welded to the flange's face and end).  5867's centre line
  ("22'-11"", x 80.666) lies 0.7" past 1009's flange tip (x 80.607): v2.4.1's "slide onto the face" had put the seat beside the beam and
  dropped its 2 bolts (the audit's "E no bolts" 5867a).  Now centred on the beam: 2 seat bolts, 2 top-angle bolts.
- **260C seats at a face's end** (6-AB1-65.3 plan: the seat whole and centred on the beam, its edge past the plate's end): 5880, 5881,
  5882, 5920 (at 501 / 502 / 1001 / 1002's corners, the beam 1" inside the box's edge), 5864 and 5852 had their 6" seats clipped to
  3 3/4" at the corner and half their bolts dropped.  A seat with half or more on the face now keeps its length (connections.seat_angle);
  56 bolts restored.
- The audit's remaining items as before: 5910 / 5911 at 500 (each its own 525A), 5851 / 5874's column details at beam ends, 5930's 507,
  5909's back-to-back 503B angles (their bolts listed with the neighbour's end, through both).
- Bolt grip (`tools/plans/bolt_grip.ts`): all 1,614 bolts' heads and nuts on steel, each grip through two pieces or more.

## The girder an end stands on (v2.8.7)

As B2 (`b2_framing.md` §v2.8.7): **17 ends of 26.5K** on the second of two girders of one number on one line (5889, 5886, 5881) had no bolts through its web: 5849, 5853, 5847, 5854, 5857, 5852, 5838.  60 bolts at 13 places;
nothing else moved.  5854 and 5838 meet 5886 from its two sides 2 1/2" apart, each one's bolt line in the other's web: one bolt through both legs, half way (RULES 114; the reach is 2 3/4" for that case).
Four of the 60 (5852 / 5838, 2" apart) stand 0.53" from a leg's edge, as 107 older bolts of this level do.
- **283J was right as it stood** (its listed leg is welded to the column).  5931's one leg reaches past 5930's end: no bolt there.
- Made without the Revit sheet the generator reads first (it needs poppler's `pdftocairo`, not on the desktop): the connection step alone was run on the committed members; the old rule gave the committed parts and
  bolts back exactly, then the new rule wrote these.

## The beams beside a column, read again, and B1's finer rules (v2.8.8)

- **350A / B** (6-AB1-157.1 / .2 / .3): Q / R are L 7 x 4 x 1/2 x 0'-9" with the heel at the column's edge: the 7" leg across the end of the column's side plate, welded 3/8", the 4" leg on the web away from the column, 3 - 3/4" @ 3".  They had been built as a T
  in front of the column's face.
- **513A, 524A, 525A, 528A** (6-AB2-160, 169, 170, 173): the plate lies on the outer face of the column's flange, welded 5/16", and a second plate 1/2" stands across its end on the beam's web, bolted in **two** lines 2 1/4" each side of the first: 4, 6, 6
  and 6 bolts (one line was built).  The end plate's width, 7 1/2", is scaled.  524A and 525A draw no splice between the two beams at a column: the one between 5911 and 5912 is taken out.
- **508** (6-AB2-156): PL 3/4 as wide as the beam, the bolts on the beam's own gauge (they stood 1/2" further out, on the edge of 5355's and 5359's 4" flanges).
- 41 other bolts moved off their edges, none lost; 64 are told near one (107 before): 260C's 24 (the 4" flange's own gauge), 26.5K's 16 on narrow laps, 508's.
- 33 pairs of steel and concrete faces in the open, now none: 5914's ends 2" covered, the casings over the posts' 12" caps 1/4" wider a side along their run.
- `python tools/plans/b5_joints.py` makes this level's connections again on the committed members, without the Revit sheet.
