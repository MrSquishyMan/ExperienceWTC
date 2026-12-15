# B4 framing (SA-4 rev 6, "Framing Plan Sub Level 3", El 264): readings

Round 1 of 3 (the user, v2.2.17): **1. steel in place** (top of steel at -15" unless noted), 2. the connections, 3. the concrete (15"
slab unless noted; SCA-3 / SCA-4, Book 8).  Generator: `tools/plans/b4_framing.py` → `data/tower_a/b4_framing.json`, built by
`src/building/framing.ts` (`buildFraming(w, 'B4')`).

## Sources

- **SA-4 rev 6** (the user's scan, 199 dpi): beam numbers, sizes, offsets, dimension strings, note 1 "Beams at -15" below reference
  floor line except as noted".  Registered on 111 of its 155 columns with a quadratic fit (rms 1.3 px ≈ 1.3"); the linear fit used at
  first was 2 - 4 ft off in the south and gave wrong numbers on two lines (156, 173).  The south core is still about 1.2 ft off
  locally: there the positions come from the Revit lines or the dimension strings, never the scan's drawn place.
- **TowerA_Structural_Modernized.pdf p6** (the user's Revit S-A-4, vector): the plan position of every line it draws (the 1.8 pt
  centre lines, 240 of them long enough to be beams), with a shape label on most.  Its own notes, "ADD 30WF108 BEAMS / ADD OTHER BEAM
  TYPES": the core's heavy members and the NE stair's 12B16.5s are not drawn.  The tiny segments (≈1.2 ft) are column symbols.
- **Book 5 (WTCI-000016-L)**: 5-AB1-118 .. 121 (39xx, 40xx) and 153 .. 161 (51xx .. 53xx): type, Fy, shape, PL 1, supports, studs,
  remarks.  5-AB2-24 (type 700): PL 1 on the top flange, its top the "top of beam, see framing plan"; 3/4" A325 bolts in 1 1/4" holes,
  bolt count 1.75 x the studs, the studs on the plate.  5-AB2-6 (type 300): welded built-up I, PL1 the flanges, PL2 the web.
- **Book 19, 19-AB-912** ("Revision after fabrication, detail 912", 10-7-68): beams 3988 and 3915 / 3977 at the 264'-0" level get
  two new L3 x 3 x 1/2 under the standard connection (0'-6" on the 18WF, 0'-10" on the 30WF); the third sketch names "597 & 3916 @
  284'-0" level" although 3916's Book 5 row and SA-4 put it at El 264 (noted; for round 2).

## Elevations

- Typical top of steel El 262.75 (264 - 15").  For type 700 that is the top of PL 1: the beam's own top is the plate's thickness lower
  (1/2" on all but 5161's 3/8").  Types 100 / 300 / 425: the beam's top is El 262.75.
- **"(+4)"** on SA-4 by every heavy core member (3915, 3916, 3922 north; 3985, 3977, 3981, 3984, 3988 south): read as B5's "(-5)" was,
  inches from the reference floor line: top of steel El 264.333, 4" over the floor line.  **ASKED.**
- 3988 (18WF50, +4) ends on top of 3983 (18 x 4 BU, typical): its bottom stands 1" over 3983's top (Book 5: left support 487A, a
  Book 6 detail for round 2); carried to 3983's far flange edge.

## Positions (v2.2.18)

Every position now comes from SA-4's dimension strings, read beam by beam: `b4_b5_strings.md` (33 Revit lines were off their
strings, up to 3'-6 1/2"; moved).

## Every Revit line's number (read off SA-4 at its place)

The reading tiles (crops of SA-4 with the Revit lines overlaid and their ids boxed) are kept in the working notes; the numbers, by
line, are in `CORE` in the generator.  All 240 long lines carry a number; each number has a Book 5 row and the Revit's shape label
agrees with it except one: a 5272 line the Revit labels 16WF36, Book 5 16WF40 (Book 5 governs).  Readings with a doubt left on the
tile (all agree with Book 5's shape and supports): 3943, 3949, 3979, 3982, 3997, 4018, 5251 (the SE corner vertical), 5253.

## The members not in the Revit (from SA-4's strings)

East-west strings are measured west of the east reference line (x = 103.583 - d), north-south strings north of the south one
(z = 103.583 - d).

| member | shape | line | from - to |
| --- | --- | --- | --- |
| 3915 | 30WF108 (+4) | "127'-1 1/2"" x -23.54 | 503's south face → north; it passes 603's east face (6" clear) and frames into 3954 (18WF45) |
| 3922 | 30WF108 (+4) | "108'-5 1/2"" x -4.875 | 504 → 604 |
| 3916 | 30WF108 (+4) | "134'-5 1/2"" z -30.875 | 3915 → 3922 |
| 3985 | 30WF108 (+4) | "127'-1 1/2"" x -23.54 | 1003 → 903 (runs beside 903's east face to its centre line) |
| 3981 | 30WF108 (+4) | "108'-5 1/2"" x -4.875 (v2.2.18) | 1004 → 904 |
| 3977 | 30WF108 (+4) | "72'-8 1/2"" z 30.875 | 3985 → 3981 |
| 3984 | 24WF68 (+4) | "80'-0 1/2"" x 23.54 | 906 → 3911 (by 1006; 3984 left and 3911 right both name 719A) |
| 3988 | 18WF50 (+4) | "72'-8 1/2"" z 30.875 | on 3983 → 3984 |
| 3983 | 18 x 4 BU | "89'-6"" x 14.083 | 3992 → 3911 |
| 3911 | 16 x 6 BU | the 16WF36s' line "65'-6 1/2"" z 38.042 | 1005 → 1006 |
| 5161 | 12B16.5 | "201'-5"" z -97.83 | 5262 (x 20) → 5263 (x 30) |
| 5161 | 12B16.5 | "201'-3"" z -97.67 | 5262 (x 60) → 5263 (x 70), the "39'-10"" hanger (detail 551) |
| 5161 | 12B16.5 | "197'-4"" z -93.75 | 5263 (x 70) → 5160, the "32'-8"" hanger |
| 5161 | 12B16.5 | "197'-4"" z -93.75 | 5160 → 5168, the "13'-5"" hanger under 5168 |

The south-east 30WF108's number reads **3981 (+4)** on the close-up (Book 5: 3981 30WF108, 706 / 716); 3985 is the west one.
Book 5 rows not on SA-4 here: 3921 (30WF108, 712 / 707) and 3986 (10WF21, 17.4K): not placed.

## The NE stair's west hanger (ASKED)

SA-4 draws 5161 on the "201'-3"" string (z -97.67) with detail 551's hanger dot on it at "39'-10"".  SA-3 draws B5's 5355 and the
same hanger 2'-1" north of 5359 (z -95.9), where v2.2.14 put them.  A hanger is one straight pipe: one of the two is wrong.  Built as
each sheet draws it, so the west hanger's top stands 1'-9" south of 5161 until the user decides.  The other two hangers now end under
5161 and 5168's bottom flanges (B5's `UP`, lowered by the plates).

## How the ends are made (round 1)

As B5: each end is carried to the column face it meets (a core box: PL2's face along x; along z PL1 1 1/2" inside the outline where
the flange fits between the PL2s), or to the web of the girder it frames into, coped where its flanges would meet the girder's flanges
**or the girder's PL 1**.  A plate runs the beam's length, stopped 1/4" short of a girder's plate it butts, of a column face its own
width meets, and of another beam's plate its end reaches.  Bolts, angles, seats, studs: rounds 2 / 3.
