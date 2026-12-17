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
  2694 12B22, 2696, 2697, 2698 12B19, 2601 (+4), 2701; 2751 18WF45 (+4) "111'-7"", 2752, 2753 (to 703, 6" east of its centre line).
- **Special members**: 5343 type 400, PL 10 x 1/2 x 20'-0" under the bottom flange, centred on the beam (no dimension A: ASSUMED);
  type 467 (5-AB2-38, "revision after fabrication"): 5 – 6" holes in the web, centred 6" down, @ 12", the last 9'-3" from the right
  (wall) support's centre line, on 5335, 5339 at 245, 5705 at 239 (Book 5's remarks); 2691's type 445 end plates (5-AB2-33) come with the
  connections (v2.5.3).
- **20-A-1** (pipe shaft east of 503, Book 20 rev 10-9-68): three 8 x 1 7/8 [8.5 at (-6): N-S on "118'-5"" from 2741 to 2660; E-W on
  "145'-6"" and "142'-0"" from 503's E face to it.  Backs (flat sides) toward the shaft between them (the user: "the flat side is what's
  against whatever it's mounted to").
- **20-A-2** (pipe shaft at 1003): the member over the post on "120'-1"" (-5) from 2666 to 2747, **8WF20 (ASSUMED: size not legible; the
  user: best guess)**, 3/8" web stiffeners both sides over the post; two 10WF21 (-5) on "64'-10"" and "61'-7"" from 1003's E face into it.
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
