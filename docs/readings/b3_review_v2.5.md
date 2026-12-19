# B3 review (v2.5.12 –): every beam, connection and concrete section on its own

The user, on v2.5.11: "put eyes on each and every single beam, connection, and concrete section independently and review them
intricately", as B4 was reviewed in v2.3.  B3 is the first level placed mostly from the original sheets (SA-5 rev 5, SCA-5 / SCA-6
rev 2, Book 5's schedules, Book 6's details) rather than the user's modernized drawings.  Order: steel (v2.5.12), connections, concrete.

## Steel (v2.5.12)

**Method.**  Every one of B3's 335 members was measured on the SA-5 scan.  The scan was registered twice: the quadratic fit of v2.5.1
(`work/sa5reg.py`) and a local fit made for this review, which matches each column's drawn box (the union of the holes inside its
outline) to the column's true centre and spreads the remaining residual by inverse distance over the four nearest columns.  Each
member's drawn line was found at three stations along it and compared with the built line.  Even with the local fit the scan reads
about +-3 – 5" (drafting, scan warp, line weight), so a flag was judged by the member's strings and by its neighbours: if neighbours on
their own strings are displaced the same way, the offset is the drawing's, not the member's.

**Result (after the three fixes below).**  333 of 335 members measured (2 too faint to find); 297 within 2", 23 within 2 – 4",
13 within 4 – 6 1/2", none beyond.  Every member past 4" was checked string by string:

| member | built on | off | why it stays |
|---|---|---|---|
| 5332 at x 99.333 (two bays) | "4'-3"" | 5 – 6" | the string; the bay's other members are drawn the same way |
| 2687 "44'-10"", 2691 "41'-8"" | witnesses on 2714 / 2718 | 5 – 7" | both drawn 7" east by the same amount; their 3'-2" spacing matches the strings |
| the 10WF21 / 8CH8.5 at 503 / 1003 | Book 20 (20-A-1 channels, 20-A-2 frame) | 4 – 9" | Book 20 governs; SA-5 shows them as a cloud only |
| 2693 | "126'-11"" | 5" | the string; a witness "124'-11"" sits about 1'-1" away (open question below) |
| 2704 "54'-8"", 5693, 2665 "65'-5 3/4"", 2666, 2747, 2720, 2713 / 2714, 2746 | their strings | 4 – 6" | drafted off their own strings; the strings agree with SCA-5's casings |
| 2734, 2738, 2615 | two strings each (one at each end) | 4 – 5" | the strings fix both ends; the drawn line is a straightedge between the columns |
| 5332 at x -100.167 | "203'-9"" | 1'-0" on the first registration | drafted a foot east; SCA-6 writes "203'-8"" for the same edge, which supports the string |
| 2691 by the centre line | "165'-6"" / "41'-8"" | about 6" both sides | drafted about 6" out symmetrically on both sides of the centre line |

Book 5's shapes were checked against every member: all match (the built-up names differ only in notation).  Tops: 309 members at the
typical 273'-8", 20 at (+4) 274'-0", 3 at 273'-6" and 3 at 273'-7" (their notes).

**Fixed (three members were not where the sheets put them):**
- **5696 at the NE stair** (12WF72, 154 to N1100): on "24'-3"", the stair's west side, 8" west of 154's centre line (SA-5 draws the
  line off the column's centre here and writes the string; every other 5696 is on its column's centre line).  It had been put on
  154's line like the others.  The stair header 5332 that frames into it moved with it.
- **2689** (12WF40, 2641 to 2721): on **904's centre line** (x -4.2505).  SA-5 draws it there, SCA-5 cases it there, and Book 6's 310A
  (6-AB1-117, the detail scheduled at its 2721 end) is drawn as exactly this: a beam passing the column's face (2721) with another
  framing into it on the column's centre line.  v2.5.1 had read the "106'-7"" witness on 2641 as 2689's line; it is 2696's (the row to
  the north).  2699 stays on "106'-7"", seated beside 904's east face (235A).
- **2703** (2722 at 906): on **906's centre line** (x 24.1665).  SA-5's line and label run onto 2722's end over 906, and SCA-5 cases it
  there; the "84'-10"" tick under 2717 is not 2703's.

**310A rebuilt to its plan.**  With 2689 now on 904's centre line, its 310A plate R sat on 2721's plate P and its bolts M fell on
2721's fillet (21 clashes).  The detail's plan draws the two plates side by side: **P** (on the passing beam, from the column's face to
its web) and **R** (a trapezoid from just past the passing beam's web over the framing beam's flange), with **M 4 - 7/8" @ 3" in one
row** on the passing beam's gauge line and **N 4 - 7/8"** in the framing beam's flange.  Built so (`connections.py`, 310A).  The
clash check is clean again (`:b3:` 0 overlaps, 0 floating).

**Questions for the user (steel):**
- 2693: "126'-11"" (its string) or the "124'-11"" witness about 1'-1" away?  Built on the string.

## Connections

(next round)

## Concrete

(after the connections)


## v2.6.1: connections and concrete

- Connections: 654 scheduled ends, 70 details.  `tools/plans/end_check.py b3`: every end's parts touch the member and its support within
  1/16"; twelve listed ends (364A / 364B / 445A beside 503 - 507, 1003 - 1007) are carried by plates on the neighbouring piece, as drawn.
  `bolt_grip.ts` LEVEL=b3: 3,647 bolts, 0 flagged (its earlier b3 runs had read B5's data: the tool only knew b4 and b5).
- Openings: every edge on SCA-3 / SCA-5 / SCA-7 side by side (`b3_concrete.py` OPEN names each string).
- Casings: laid out by runs (RULES 127); looked at straight up, whole floor.
- 2693: "126'-1"".  SCA-5 draws an opening each side of its 8" casing by 903 ("128'-8"" | 8" | 8"), which only fits that line.
- Header 5332 by the corridor: "202'-3"" (SA-5, SCA-6), edge "202'-7"" as B4's.
