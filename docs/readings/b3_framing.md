# B3 framing (Sub-Level 2, El 274) — readings (v2.5.1)

Generator `tools/plans/b3_framing.py` → `data/tower_a/b3_framing.json` (built by `src/building/framing.ts`, `buildFraming(w, 'B3')`).
Book 5 rows as read on the page images: `tools/plans/b3_book5.py`.  Page map of every source: `docs/readings/b3_sources.md`.

## Sources and conventions

- **SA-5 rev 5** (scan, 199 dpi), "Framing Plan Sub-Level 2 (Elev. 274)": numbers, sizes, offsets, dimension strings; note 1 "Beams at
  -4" below reference floor line except as noted" → typical top of steel **El 273'-8"**.  **"(+4)" = top at El 274'-0"** (the user,
  2026-12-16: "if the typical beam tops are -4" then +4" just means it's at 274").  Book 20's "(-5)" / "(-6)" from El 274 (as on B5).
- Registration (for associating strings with lines only; the strings govern, RULES 111): linear fit on 56 columns (rms 1.5 px), then a
  quadratic fit over 108 matched columns (rms 2.8 px, max 5.9) and a local per-column correction.  Lines measured near the walls can be
  12 – 19" off; the core's N-S lines measure 3 – 4" small in E-string.  `/home/claude/work/sa5reg.py` (scratch, not in the repo).
- Strings: x = 103.583 − (E-string), z = 103.583 − (S-string).  Many strings by the core are column centre-line witnesses ("℄ col");
  where a member carries one string at each of its columns (2733, 2729, 2738, 2734, 2655, 2615 ×2), it is built **skewed**, centre line
  to centre line (each end on the line between the two strings, held back so its flange's corner meets the face).
- Shapes from Book 5 (5-AB1) and the 1966 Manual; 12WF40, 10WF45, 8WF20, 9[13.4, 8[8.5 added (k for the three new WF: catalogue
  values, ASSUMED to 1/16").  Built-ups (type 300, 5-AB2-6): 2731 18 x 4 (PL1 4 x 1 1/4, PL2 15 1/2 x 3/8), 2667 16 x 6 1/2 (PL1 6 1/2 x
  1 1/8, PL2 13 3/4 x 3/8).  Boxes (type 200, 5-AB2-2): 91 (type 204) and 93 (type 201), 16 x 5 1/2: PL2 16 x 3/4 sides, PL1 4 x 3/8 between
  them 1/2" down / 1 1/4" up; the top PL 4 3/4 x 1/4 x 2'-0" at "134'-5 1/2"" (204) / "72'-8 1/2"" (201).
- Ends: to the column's face (a core box's PL2 ends, or 1 1/2" into the slot between its PL2s where the flange fits; a rolled column's
  flange or web), to the girder's web with copes (as B4), or **beside** a column (the web on its centre line, a side connection).
  New in v2.5.1: a beam into a rolled column's web whose flanges are wider than the space between its fillets has its flanges held back
  k − tf + 1/16" (the 1100 / 1200 girders 5690, 5691, 5692, 5693, 5694, 5703: 37 ends).  A box or channel meeting a girder's flanges stops
  at the flange's tip (no cope possible); a channel's back is flat (no setback there).

## Members (335; 162 numbers; 20 at "(+4)")

- **North band** (wall → the 1100 girders "176'-2""): joists 5695 / 5696 / 5697 on the wall columns' lines, 5333 on "13'-5""; girders
  5690, 5703 ×7, 5691 (12WF85); the west and north-east corners (5673, 5674, 5675, 5677, 5332 ×4; 5340, 5678 "199'-11"", 5349, 5679,
  5710, 5332 on "6'-1"" ×2); the headers by the north wall (8B13 5332 on "201'-7"", "202'-11"", "200'-9"", "200'-3"", "201'-5"",
  "198'-5"", "201'-11"", "197'-2"").
- **North middle**: 5698 / 5331 (1100 → 500, 1109 → 509), 5699 / 5700 / 5701 / 5702 into the core's outer north line or 5692 / 5694
  (12WF106, 500 → 501, 508 → 509); the west wall's E-W beams into 5698, the east wall's from 5331.
- **West / east bands** (z ±30): 5580 / 5568 / 5704 / 5709 (12WF92 – 99) wall → the core's west line; 5337 on "187'-7"" between them;
  5332 on "203'-9"", "203'-3"" ×3; east 5705 / 5348 core → wall; 5332 on "4'-3"" ×2, "33'-1"", "32'-2"".
- **South middle and band**: mirror of the north; 5345 / 5335 (z 40, 1008 → 1009 → 242), 5334 12WF92 (1009 → 1209), 5339 / 5336 (z 50 –
  80), 5341, 5342, 5672, 5674 (x 90); girders "31'-0"" 5690, 5693 ×6, 5346; joists 5682 / 5683 / 5684, 5343 (type 400); headers on
  "7'-11"" ×9 and "4'-7"" ×2; 5332 "8'-7"" (SA-5 writes "8B92": Book 5's 5332 is 8B13).
- **Core**: outer lines "146'-10"" / "60'-4"", inner "141'-8 3/4"" / "65'-5 3/4"" (circled; SA-5's "2654" on the inner south line read as
  2664, 12WF27 as 2658); the west / east lines (2733, 2732, 2708 (+4), 2730, 2729; 2738, 2737, 2708 (+4), 2735, 2734); the 600 row
  ("129'-2""; 2619 beside 603 on "126'-11 1/2""; 2688 604 → 605 "129'-2 1/2""), the 700 row "108'-8"" (2711 – 2714), 2645 "108'-4"",
  2616 "107'-3"", the 800 line "95'-11 1/2"" beside the 800 columns (framed into 2725, 2726, 2655, 2727, 2728 and the west / east
  lines), the 900 row "78'-0"" (2721 beside 903 on "80'-2 1/2"", 2707 "78'-7""); every interior member on its string (see the generator,
  one line each).
- **The elevator pits** (between the 700 row and the 800 line): 2691 18WF45 (+4) type 445 ×8, 2687 8B13 ×8, 2690 12WF50 (+4) ×5,
  2694 12B22, 2696, 2697, 2698 12B19, 2601 (+4), 2701; 2751 18WF45 (+4) "112'-7"" (read 111'-7" until v2.21.6), 2752, 2753 (to 703, 6" east of its centre line).
- **Special members**: 5343 type 400, PL 10 x 1/2 x 20'-0" under the bottom flange, centred on the beam (no dimension A: ASSUMED);
  type 467 (5-AB2-38, "revision after fabrication"): 5 – 6" holes in the web, centred 6" down, @ 12", the last 9'-3" from the right
  (wall) support's centre line, on 5335, 5339 at 245, 5705 at 239 (Book 5's remarks); 2691's type 445 end plates (5-AB2-33) come with the
  connections (v2.5.3).
- **20-A-1** (pipe shaft east of 503, Book 20 rev 10-9-68): three 8 x 1 7/8 [8.5 at (-6): N-S on "118'-5"" from 2741 to 2660; E-W on
  "145'-6"" and "142'-0"" from 503's E face to it.  Backs (flat sides) toward the shaft between them (the user: "the flat side is what's
  against whatever it's mounted to").
- **20-A-2** (pipe shaft at 1003): the member over the post on "120'-1"" (-5) from 2666 to 2747, **8I23.0 (v2.5.5, the user's read)**, 3/8" web stiffeners both sides over the post; two 10WF21 (-5) on "64'-10"" and "61'-7"" from 1003's E face into it.
  The post (B5 data) moved 1/4" north to "63'-2 1/4"" (read again on 20-A-2) and its cap set under the 8WF20's bottom flange.
- **Y-Y**: L 5 x 3 x 3/8 on the tops of 2744 and 2663 at "41'-8"" and "40'-0""; the 3" leg up (ASSUMED: it cannot stand down between the
  beams' flanges); 3/4" bolts with the connections.

## Assumed / to review (v2.5.2)

- 2629: the 8B13 on "127'-0 1/2"" has no number written (Book 5's 8B13 2629, 17.4K both ends).
- 2609 on "81'-7 1/2"": no string; measured off 606's centre line.
- Pit band: three members with no string placed as their mirror across the centre line (2687 "151'-9"", 2691 "85'-5"", 2691
  "67'-11""); 2690 west of 702 / east of 707 2'-0" from the legible string; "118'-4"" read as 2690 (the plan's number unclear).
- 2690 "106'-2 1/4"" (+4): passes 1" south of 704; framed into 2694 and 2696.
- 2753 runs to 703 (6" east of its centre line); 2699 to the outer south line (2968), 2702 between 2699 and 2706.
- 3121 9[13.4 back to the north; 20-A-2's member 8WF20.

## Checks (v2.5.1)

steel_check ':b3:' 0 overlaps / 0 floating; offline suite 19 / 19; the overlay of every member on the registered SA-5 (by area).

## v2.5.3: the user's review (screenshots of the core; "double check your dim strings and locations")

- SA-5's core read again tile by tile at full resolution (the built members drawn on the registered scan; the drawn lines sit within the
  registration's error, about 8", of their strings).  Book 20's 20-A-2 read again: its strings (64'-10", 63'-2 1/4", 61'-7" from the south
  line) are as built; the plan is not to scale; the N-S member's size still not legible (built 8WF20, ASSUMED).
- **Y-Y** (the user's section): L 5 x 3 x 3/8, the 3" leg flat on the top flanges of 2744 and 2663 (to their outer edges), the 5" leg down
  between the beams, cut 1/2" short of their flanges' tips; each angle's 5" leg on its outer side (ASSUMED).
- **2690 at 702 / 802**: SA-5 draws the pair on the column's two faces (a rectangle the column's width between 702 and 802), so the
  unlabelled west line is the mirror of "142'-8"" about 702's centre line ("145'-2""), not 2'-0" west of it.
- (v2.5.5, answered: the 12WF50 (+4) at 703 – 704 is 2695 on "108'-2 1/4"", 111A at 703, 357A at 704; see below.)  Still open: "118'-4""'s number (read "3084"/"3086", no such B3 row: built 2690).

## v2.5.4: connections, first part (Book 6, the 1966 Manual)

- **Kip reactions** (Book 20 note 5: standard framed connections): the 1966 Manual's Table I (bolted framed beam connections):
  26.5K = 2 rows of 3/4" A325 friction; 47.1K = 2 rows of 1"; 54.1K = 3 rows of 7/8"; 17.4K / 17.7K = the 2-row 3/4" connection held by
  the web's bearing; 29.7K / 31.9K 3 rows 3/4"; 60.0K / 70.0K 3 rows 1".  2L4 x 3 1/2, t 5/16 (3/4"), 3/8 (7/8"), 7/16 (1") ASSUMED from
  Table I-A.  Back to back on one girder web the two ends share their rows (one bolt through both, RULES 114).
- **101B / 101D** (6-AB2-2.1, WTCI-22 p5, into a wide-flange column's web) and **102B** (6-AB2-3.1, p8, into its flange): stiffened
  seat, PL 1/2 (10WF21-72, 12WF27-72) or 5/8 (10WF77-100, 12WF79-106), 4" out (101D 6"), A 0'-6" / 0'-9" / 0'-8" / 0'-10" / 1'-2" by the
  beam (101D 1'-4"); the seat PL the same; 2 - 3/4" bolts top and bottom.
- **750A / B** (6-AB1-248, WTCI-21 p230): P 1/2, Q 1/2, A 0'-10" / 1'-0", B 0'-6", K 4 - 3/4" / 7/8" (read as 2 in the seat, 3" off the
  face, and 2 in the top clip); **751A / B** (6-AB1-249, p231): P / Q 1/2, A 0'-10" / 1'-0", B 0'-4 1/2", K 4 - 7/8" / 1 1/8" @ 3";
  **752A / B** (6-AB1-250, p233): PL P 3/4 welded C.P. to the column, 4 - 1" / 6 - 1 1/8" in two lines 3" apart, slotted;
  **761B** (6-AB1-257, p240): a piece of 12I50 welded to the column, 6 - 1 1/8" (built as its web; its flanges not built, ASSUMED).
  The top clips L4 x 3 1/2 x 5/16 x 0'-5 1/2" (6-AB1-1, ASSUMED: the sheets draw "top clip L" without a size).
- Channels (3121, 20-A-1's three): one angle on the flat back; coped where they meet a girder's flanges.  Box beams 91 / 93: 450 not read
  yet (they stop at the girders' flange tips).
- A beside-the-column detail not read yet is left without hardware (v2.2's 220A stand-in no longer used for unknown details).
- **Not read yet (next round), ends left bare:** 349A (15), 283F (12), 111B (11), 283A (10), 329A (8), 445A (8), 472E / F (8 each),
  348A (6), 353B (6), 287A (6), 220A beside (5), 338C, 334A / B, 364A / B, 283C, 450, 111C (4 each), 348B, 222A / B, 370A, 111D, 208A,
  287B / C / D (3 each), 170A, 307A, 310A, 436A, 472C / D (2 each), 353C / E / F / G, 283B, 472A / B, 220B, 235A / B, 370C (1 each).

## v2.5.5: the user's answers

- **2695** (12WF50, Book 5 p86: 111A / 357A), the (+4) member from 703 to 704: SA-5 writes "2893(+4)" (Book 5's 2893 is a 16 x 8 BU, 2895 a
  16WF58; the user: "try 2695, 2893, 2895"); its string is **"108'-2 1/4""** (read "106'-2 1/4"" before: the scan's 8 / 6), the line SA-5
  draws across 703's south part to 704's north edge.  703's end: 111A (the core box column's seat); 704's: **357A** (6-AB1-164 / 164.1,
  WTCI-21 p93 / 94: the beam into the column's flange face with its centre line off the column's, "cut not chip top & bottom flange if
  beam interferes with column"; P 7 1/2 x 1/2, Q 7 1/2 x 1/2, A 1'-0", angle S L4 x 4 x 1/4 x 0'-6", K 3 - 7/8" A325).
- **20-A-2's member over the post: 8I23.0 (-5)** (the user's read of the sheet): 8.00 x 4.171, tf 0.426, tw 0.441 (1966 Manual), k 7/8
  (ASSUMED); B5's post now stops under an 8" member again.

## v2.5.6: connections, second part

Read and built (sheet → PDF page in brackets):

- **111B / C / D** (6-AB2-13 / 13.1, WTCI-22 p32 / 33): 111B P 6 x 3/4, Q 7 x 3/4 (as wide as the bolts' edge distance needs), B 1'-2",
  top clip L4 x 3 x 5/16 x 0'-6"; 111C P 6 x 5/8, Q 18 x 5/8, **PL R 18 x 5/8 on the top flange** (shimmed, in place of the clip), B 1'-0",
  K 10 - 1 1/8" A325 (5 each flange @ 3"); 111D P 6 x 1, Q / R 24 x 1 1/2, B 1'-4", K 14 - 1 1/8" A490 (7 each flange).  Seats with 5 or
  more bolts per flange take ceil(n / 2) rows @ 3" (the last row one bolt when n is odd).
- **283A – F** (6-AB1-90 – 90.5, WTCI-20 p217 – 222): 283A P 5 x 7/16, Q / R 7/16, A 0'-9", 4 - 3/4" (2 each flange); 283B P 7 x 7/16, A
  1'-6"; 283C P / Q 11 x 3/4, A 1'-4 1/2", K 6 - 1 1/8", angle S L4 x 3 1/2 x 5/16 x 0'-5 1/2"; 283D / E two P 4 1/2 x 7/16 under Q 1/2
  (section b-b), R 1/2, A 1'-0", K 4 - 3/4" / L 4 - 1"; 283F two P 5 x 7/16, Q 11/16, A 0'-9", K / L 4 - 3/4", S as 283C.  Q's length is
  not scheduled: 1" past P (as 283H, v2.2).
- **353B / C / E / F / G** (6-AB1-160 / 160.1, WTCI-21 p86 / 87), built as 353A (P, Q, A, B, the top L4 x 4 x 5/16, L bolts).
- **348A / B, 349A** (6-AB1-155 – 156.1, WTCI-21 p71 – 75): the beam framing into the box column (N-S) on P / Q (348A: P 7 x 3/4, Q 9 x
  1/2, PL S 9 x 1/2 on top, K / M 6 - 1"; 348B / 349A: P / Q 8 x 3/4, angle U L4 x 4 x 5/16 x 0'-5", M 4 - 3/4" / 6 - 3/4"; A 1'-1"); the
  beams along the column's face (E-W, the inner lines) on angles T 2L4 x 4 x 3/8 x 0'-9" with L 3 - 3/4" / 7/8" through the web.  PL R 2
  1/2 x 7/8 at the column's lips is not built (its place is not drawn clearly).  **2660 at 503:** 20-A-1's channel runs alongside 3 1/4"
  off, so only the angle on the far side is built (ASSUMED).
- **329A** (6-AB1-136 / 136.1, WTCI-21 p30 / 31): the 220A kind of seat beside the box column, P 7/8, Q / R 1 1/4, A 1'-0"; its PL S
  (3 x 5/16) is not built (no length; the 445A plates lie on R).
- **445A** (6-AB2-92, WTCI-22 p105, read again): web PL 7 x 1/2 x 0'-9" each side, 3 - 1" each side of the butt @ 3"; **PL 3 x 3/4 x 2'-2"
  top and bottom on each gauge line**, 6 - 1 1/8" each side of the butt (3 on each line @ 3", ASSUMED).  Every 445A butt is beside a
  column where the other beam sits on 329A: the top plates lie over 329A's R (the other beam filled up to it), the bottom plates inside
  on the flanges (329A's Q and its stiffeners are under them, ASSUMED), and their bolts pass through Q / R (329A's own 4 - 3/4" are those).
- **472A – G** (6-AB2-123 / 123.1, WTCI-22 p132 / 133): 2L8 x 8 x 1/2 x 0'-6", bolts K 7/8" (472G 1"), two lines on each leg; 472F (2691's
  type 445 end): 2L4 x 3 1/2 x 3/8 x 0'-5 1/2", 2 - 7/8" each leg.  The 1/2" top plate and 472F's 2 - 7/8" through the top not built
  (their place not dimensioned).
- **450** (6-AB2-101, WTCI-22 p106), box beams 91 / 93: L6 x 3 1/2 x 3/8 each side, the 6" leg welded to the box's side plate and reaching
  past its end (the box stops at the girder's flange edges) to the girder's web, the 3 1/2" leg on the web, 3 - 3/4" A325 @ 5" each side,
  4 3/4" off the beam's centre line; the angle 12 1/2" long (10" + 1 1/4" each end, ASSUMED).
- **287A – D** (6-AB1-94 – 94.3, WTCI-20 p236 – 239), the core's 800 row: the girder's end on the column on Q / P (287A P / Q 7 1/2 x 15/16,
  287B P 7 x 11/16, Q 8 x 3/4; A 1'-3") with angle T on top (287A / B) or PL R (287C 5/8, 287D 1/2), bolts L (bottom) and F (top); the two
  beams beside the column into the girder's web on 4L-4 x 3 1/2 x 0'-8 1/2" (7/16; 287D 5/16) with K 3 - 1" (287D 3/4") @ 3", back to
  back.  Q / R are drawn wider (out under the beams' flanges, bolts G / H there) without a dimensioned outline: built the girder's flange
  wide, hung from the lowest of the three bottom flanges (fills not drawn); the web plates S (2 PL 1'-9" / 1'-6") not built.
- **222A / B** (6-AB1-29 / 29.1, WTCI-20 p88 / 89), 2688 at 604 / 605: PL R on the top flange (13 1/2 / 14 1/2 x 5/8, A 1'-0 3/4" /
  0'-9 3/4") across the beams beside, PL S under the bottom flange (6 1/2 / 7 x 5/8), PL T 15 x 1/2 a stiffener under S (D / E 10"; C 10"
  read as its depth, S's length E + 1": ASSUMED), M 3 bolts (top), P / Q 4 - 1" (bottom); the beams on angles U 2L4 x 4 x 7/16 / 3/8 x
  0'-9", N / O 3 bolts.
- **208A** (6-AB1-13 / 13.1, WTCI-20 p48 / 47), 2616 at 704: P 7 x 1 1/4 (B 1'-4"), R 17 x 1 1/4 x 3'-4" across the top flanges of the
  girder and the two beams (centred, ASSUMED), Q under the girder (built its flange wide: the beams' bottoms differ), M 4 - 1 1/8" each
  flange; the beams on 2L3 1/2 x 3 1/2 x 3/8 x 0'-8 1/2", J 3 - 7/8".  Their flange bolts K / L through Q / R not built.
- **307A** (6-AB1-114 / 114.1, WTCI-20 p275 / 276), 2655 / 2722 at 905: Q 3/4 on P 3/4 (A 1'-0"), PL R 5/16 on top welded to the column,
  K 4 - 3/4" in the bottom flange; angles V 2L4 x 3 1/2 x 5/16 x 0'-9" on the column's face, N 3 - 3/4" through the web.  P / Q's plan
  sizes not scheduled: 6" / 7" (ASSUMED).
- **220A, 2660 / 2666 at 504 / 1004:** the 16B31 passes the box column's face (its 5 1/2" flange's edge on the face) to the column's centre
  line, as 220A draws; 2619 passes 604 on its way to 2754: the seat on 604, its end bearing on 2754's web.  **2661 / 2667 at 505 / 1005**
  are 6 1/2" wide: beside the column the flange would cut 1/2" into it, so they stay on its face, bare (asked).
- Angle legs on a skewed web (2655) stand off by its run over their length.

**Still to read (v2.5.7), 35 ends bare:** 338C, 334A / B, 364A / B (4 each), 370A (3), 220A on a face (2661 / 2667), 170A, 310A,
436A (2 each), 220B, 235A / B, 370C (1 each).

## v2.5.7: connections, third part; studs

- **Studs: none on B3.**  Book 5's studs column is "-" on every one of SA-5's 163 numbered members (pp8, 82, 84 – 88, 95, 99, 165,
  166, 173, 176, 177 read again on the images); on pp85 / 88 most of the core's rows have a revision cloud round the studs column,
  still "-".  The only stud entries in the 2600 – 2766 range (2603 47, 2636 20, 2757 / 2758 12, 2761 / 2762 34, all 3/4 x 3) belong to
  members not drawn on SA-5 rev 5.
- **338C** (6-AB1-145 – 145.2, WTCI-21 p54 – 56), the outer core lines at the corner columns (2739 / 2744 / 2745 / 2750, their ends at the
  column's far face): the beam passing the box's face on PL Q 1" the column's width along, PL P 3/4 stiffeners (A 1'-0") under the side
  plates (as 220A), K 6 - 1" @ 3" symmetrical on the column's centre line (3 on each gauge line); on top L4 x 3 x 5/16 welded to the face,
  2 - 3/4" (its length not given: 0'-6", ASSUMED).
- **334A / B** (6-AB1-141 / 141.1, WTCI-21 p36 / 37), the corner columns 501 / 508 / 1001 / 1008: the north-south beam (2733, 2729, 2738,
  2734, skewed) onto the face on PL Q 3/4 over two PL P 6 x 1/2 (A 1'-0"), PL Q 3/4 on top, K @ 3" each flange (334A 4 - 1", 334B 2 -
  3/4"), angles R 2L3 1/2 x 3 x 3/8 (0'-6" / 0'-8 1/2") welded to the face, M 2 - 3/4"; the inner-line beam (2658, 2664, 2663, 2709) along
  the face: PL Q 3/4 top and bottom, L 6 - 7/8" @ 3" each flange.  The plates are drawn as one trapezoid from one beam to the other
  without dimensions: built per beam (Q 8" along the north-south beam, 9 1/2" along the other, ASSUMED).
- **364A / B** (6-AB1-171 / 171.1, WTCI-21 p105 / 106), 2741 / 2554 / 2742 at 504 / 505 and 2747 / 2968 / 2748 at 1004 / 1005: a piece of
  14WF61 welded to the column's face on its centre line, its top flange cut and chipped (built to the beams' top), the two beams' ends
  1/2" off its web (ASSUMED clearance); angle P 6 x 6 x 3/8 x 0'-8 1/2" (two lines in the web) on the left beam, Q (364A: 6 x 4 x 7/16, one
  line of 1"; 364B: as P) on the right, on the column's side; M 6 - 7/8" through both outstanding legs and the piece's web; 364B's PL R
  3/4 over the butt (its size not given: the flange wide, 4 1/2" past the butt each side, ASSUMED), N 2 - 7/8".
- **370A / C** (6-AB1-177 / 177.1, WTCI-21 p119 / 120), 2683 / 2684 / 2699 / 2706 passing the faces of 504 / 505 / 1004 / 1005 by their
  ends: PL R (1/2, 5/8) under the bottom flange at the column's near side plate on PL S (3/8, 5/8; A 0'-10" / 1'-0"), K 4 - 7/8"; angles P
  / Q 6 x 4 x 5/16 x 0'-6" on the top flange at the near and far side plates, welded to the face, L 2 - 3/4" (one each).  The seat 7"
  along from the column's near face (not given, ASSUMED).
- **235A / B** (6-AB1-42 / 42.1, WTCI-20 p110 – 112): 2699 by 904 (into 2707) and 2706 beside 905: PL Q on PL P (B 1'-0" / 1'-2"), PL R
  on top, all 3/8 (A) / 7/16 (B), K 6 - 3/4" (v2.13.8: six in EACH flange, PL P 4 1/2" in from the column's far edge: `f1_details.md`); 235A's minimum connection L4 x 4 x 5/16, 2 - 3/4" to
  2707's web (on the side away from the column); 2706's end is free beside 905 (no member to take one).
- **170A** (6-AB2-73 / 73.1, WTCI-22 p74 / 75), 2753 into 2619 and 2726 into 2721 (box beams 91 / 93 on the girders' other sides, on
  450): PL P 3/8 welded to the girder's web, K 6 - 7/8" @ 3" c-c in two lines 3" apart.
- **220A / B on a column's face** (2661 / 2667 at 505 / 1005: 6 1/2" wide, too wide to pass beside; 2722 at 906, centred on it): 220's
  plates as section b-b draws them, PL Q 3/8 on PL P 3/8 (A 1'-0" / 1'-7"), PL R 3/8 on top shimmed, M 4 - 3/4" through Q; the plates 6"
  / 7" along (ASSUMED).
- Angle legs on a skewed web each stand clear of it over their length, and at a column's face they stand on the face (beyond the end
  by the flange's half width times the skew, the end being held back so the flange's corner meets it).
- **Not built (asked): 310A** (2689 into 2707, 2721 into 2689, by 904's north-east corner) and **436A** (2707 at 904 and at 2706).
  6-AB1-117 draws 310A as a beam passing a column's face with another framing into it at the column's centre line, which is not how
  SA-5 places 2689 / 2721 (2689 runs 8" off 904's east face, 2721 8 1/2" off its north face, meeting 15" off its centre line); 436A
  (6-AB2-90 / 90.1, WTCI-22 p100 / 101) is a web splice (PL 5 1/2 x 3/8 x 0'-6" each side, 2 - 3/4" each side of the joint), and
  neither of 2707's ends meets a member in line with it.

## v2.5.8: the 900 row re-read (the user's review of v2.5.7)

The user: "the drawing books ARE the visual of that connection ... replicate that" (310A) and, on 436A, "it has 2721 and 2722 at each
end respectively ... those two are mounted to the column and then their ends hold up 2707", "the two (2699, 2706) are mounted to those
columns and intersect at the beams on each side of 2707".  SA-5 read again by 904 / 905:
- **2721, 2707 and 2722 are one line**, "80'-2 1/2"", 8 1/2" north of 903 – 906's faces (their labels straddle it).  "78'-7"" is 905's
  centre line (its witness), not 2707's: v2.5.1 had put 2707 there, and 2722 on 906's centre line.
- 2721 (16WF45) passes 903 (220A) and 904 (**310A**: PL S 12 1/2 x 3/4 x 1'-2" under it on two PL T 12 1/2 x 5/8, A 1'-0", 8" clear
  between them (C), P 6 - 3/4" @ 3" on both gauge lines; PL P 8 x 3/4 x 1'-2" on its top flange at the face, shimmed) and runs on 8"
  past 2689 / 2699's line to a break in the drawn line; 2722 (18WF50) passes 905 (**307A**: PL Q 3/4 on PL P 3/4, A 1'-0", PL R
  5/16, K 4 - 3/4" symmetrical on the column's centre line) and 906 (**220B**, beside its centre line) and runs west 8" past 2706's
  line; **2707** (10WF21) hangs between their ends on **436A** web splices (PL 5 1/2 x 3/8 x 0'-6" each side, 2 - 3/4" each side of the
  joint).  The breaks measure about 8" east of 2689 / 2699 and 2" west of 2706 (+-4"): 2722's set 8" west to keep the splice off 2706's
  angle (ASSUMED).
- **2689** frames into 2721 (310A: angles V 2L4 x 3 1/2 x 5/16 x 0'-8 1/2", K / L 2 - 3/4"; PL R 1/2 over both top flanges, M / N 4 -
  7/8"); **2699** and **2706** end on the line, seated on 904's / 905's faces (235A / 235B: Q / P / R, K 6 - 3/4") with the minimum
  connection L4 x 4 x 5/16, 2 - 3/4" to 2721's / 2722's web (back to back with 2689's angles: one row plan); **2655** comes down onto 2722
  over 905 (its Book 5 left end 307A: angles V 2L4 x 3 1/2 x 5/16 x 0'-9", N 3 - 3/4"), no longer onto 905's face; 2703, 2727, 2731 now
  end on 2722 where SA-5 draws them.
- 220B on 906 is now the beside seat it is drawn as (v2.5.7's "220B on the face" withdrawn).  Every scheduled end on B3 has its
  connection.

## The girder an end stands on (v2.8.7)

As B2 (`b2_framing.md` §v2.8.7): **18 ends of 54.1K and 6 of 47.1K** (5696 / 5701 and 5688 / 5683, back to back) got their 7/8" bolts: 72 at 12 places.  Nothing else of B3 moved; all looked at, nothing told by `bolt_check.ts`.
- **349A was right as it stood:** the listed legs are the ones welded to the column's lips; so are 334A / B's and 348A / B's.  2703's one leg over 2722 reaches past that girder's end: no bolt there.
- Left as reviewed, told by `bolt_check.ts` of the older bolts: 5580's 47.1K on the skewed 2729 stands 1/4" off its web (16 bolts); the seats 208A / 222A / 222B / 287B / 287C are 3/16" - 7/16" under the
  shallower beam without a fill (B1 has fills there, v2.8.5); 341 bolts nearer an edge than the 1966 Manual's least (B1's rule, `FINE`, is on for B1 only).

## The outer lines' splices, and B1's finer rules on this level (v2.8.8)

- **The splices 445A on "146'-10"" and "60'-4"" stand 3'-0" from the columns, in the 12WF65's bay** (the user: they "were actually merged when they should match the beams above them").  SA-5 breaks the line there: measured at 502, 503, 506, 507, 1003, 1006,
  1007, each 3'-0" within 1/2", and written "3'-0" Typ." at 1007.  2739 ends at -42.667 (it was -45.667, 502's centre), 2740 runs from there to -27.667, and so on round: B2's and B1's own points.
  2740, 2743, 2746 and 2749 are 15'-0" long (21'-0" before).
- **329A** (6-AB1-136): the beam *passes* the column (it is drawn running on both ways).  Its own bolts K, 4 - 3/4" @ 3" in **each** flange on the gauge line away from the column, and PL S 3 x 5/16 on R (7" long, as 220A's: ASSUMED), are built now;
  before, the splice's bolts had stood for them.  So v2.5.6's "every 445A butt is beside a column where the other beam sits on 329A" is withdrawn.
- **Skewed webs:** 5580 on 2729 / 2733 and 5705 on 2734 / 2738: the outstanding legs lie on the girder's web (up to 1/4" off it before); 334A / B's angles on 2729, 2733, 2734, 2738 and 307A's on 2655 along their beam's.
- The 1966 Manual's least edges: 351 bolts moved, none lost; 21 told near an edge (341 before): 370A .66", 283F, 283I, as their details give them.  21 fills (208A, 222A, 222B, 287B, 287C and the splices).
- 82 pairs of steel and concrete faces in the open, now none: beams' ends in their casing's end (2739 / 2744 / 2745 / 2750 at the corners, 2690, 2601, 2694, 2698, 2645, 2695, 2721, 2722), and the casings of 5673 / 5349 / 5677 1/4" wider past their seats.
