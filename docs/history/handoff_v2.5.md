# HANDOFF's log of conversation v2.5 (rounds v2.5.1 - v2.5.13), word for word

- **v2.5.13 (2026-12-18): the conversation's handoff** (the user: "is the hand off and everything written").  `CHANGES.md` v2.5 written;
  `RULES.md` 123 – 126 (Book 6's details are the connection's picture; a drawn offset judged by its strings and neighbours; no steel face
  in a concrete face; every part of every member there) and the reading guide's J range; this file: §7 item 3 now starts v2.6 with the
  rest of the B3 review, v2.4's log and queue item moved word for word to `docs/history/handoff_v2.4.md`.  The review's SA-5 tools kept
  in `tools/plans/review_b3/` (v2.5.12).  No model change; build and offline checks as v2.5.12.

- **v2.5.12 (2026-12-17): the B3 review, steel** (`docs/readings/b3_review_v2.5.md`).  Every member measured on SA-5 with a new local
  registration (each column's drawn box matched to its centre, residuals spread over the four nearest): 333 of 335 found, 297 within
  2", none beyond 6 1/2"; each one past 4" checked against its strings and neighbours (kept, table in the review).  Three members were
  not where the sheets put them: **5696 at the NE stair** on "24'-3"" (8" west of 154's centre line, the stair's west side; the header
  5332 with it), **2689 on 904's centre line** (SA-5's line, SCA-5's casing and Book 6's 310A all put it there; the "106'-7"" witness
  is 2696's) and **2703 on 906's centre line** (SA-5, SCA-5).  **310A rebuilt to its plan** (6-AB1-117): with 2689 on the centre
  line its plate R had landed on 2721's plate P; now P covers the column side to 2721's web and R is the plan's trapezoid beyond it,
  M 4 - 7/8" @ 3" in one row on 2721's gauge line, N 4 - 7/8" in 2689's flange.  Book 5's shapes all match.  Checks: steel_check
  `:b3:` 0 overlaps / 0 floating; offline 19/19.  Asked: 2693's line.

- **v2.5.11 (2026-12-17): the user's review notes** ("between columns 902 and 1002 / 907 and 1007 the beams have no web"; "at col.905
  the beam on the NE corner has poor connection to the tower").  Both were one bug in `wideFlange` (src/gen/steel.ts): the web's cut
  list rounded the beam's length to 1e-6 and then dropped any cut past L, so a skewed beam whose length rounded up lost its whole web.
  Three B3 members had it: 2615 (x2, 902 – 1002, 907 – 1007) and 2655 (the beam onto 2722 at 905's NE corner, whose 307A angles had
  nothing to bolt to).  No B4 / B5 member was affected (checked).  Also from the user's view down the pit: the (+4) members' top flanges
  and the 101B / 102B clips' legs that stand up to the floor's top shared the slab's top face (flicker); the slab and the band now stop on
  their undersides round them (`tools/plans/b3_concrete.py` TOPC / FOOT).  New tools: `tools/plans/joint_render.py` (joint views with a
  real depth buffer, labels per member: the review's eyes), `tools/plans/zfight_scan.ts` (steel faces lying in concrete faces, which
  the site check's EMBED skips).

- **v2.5.10 (2026-12-17): the user's answers on B3's concrete** (with M-R-3 rev 1 and an SCA-6 crop).  (1) The south band "whatever you
  see drawn": kept, 40" x 18".  (2) **B4's south face**: "half way between 345 and 342 is where the slab stops. everything east is the ref.
  plant" — east of x -45 B4's slab stops on the wall columns' outer plates (104.812), west of it the 1'-9" band stays (the RP switchgear
  level, Power Centers 4 – 7 at El 264 on M-R-3).  (3) The "(+6")" rooms north of B3's passage built ("10'-5 1/2" (+6")", "10'-6" (+6")",
  between the shafts, to the band); B4's asked for again (sheets not in hand).  (4) The SE bays at z 50 – 70: 8" (their marks the same
  two-loop 8 as the 8" by the east wall; the "6"" marks belong to the F shaft's edges).  B4 regenerated identical before the change.

- **v2.5.9 (2026-12-17): B3's concrete** (the user: "you may continue. remember the southern face of the tower doesn't have a slab
  extend out ... It does go in between the columns but i don't know how far past, if at all. 264 is similar though the RP switchgear
  level is on 264 for part of the width").  Read: SCA-5 / SCA-6 bay by bay over gridded, framed crops; Book 8 8-AB3-8.1 – 8.3 (the
  pit sections: 8" round the (+4) members), 8-AB4-11.1 – 11.3 (the band), 8-AB1-5.1.  Built (`tools/plans/b3_concrete.py`, `docs/readings/b3_concrete.md`):
  the slab at El 274'-0" (5" core / 4 1/2" floor unless marked; 8" round the (+4) members and in the core's corridor; SCA-6's 5" / 6" /
  8" / 12" / 16" / 18" zones on the beam lines), every beam cased (2", 3" under it in the core) to the slab's underside, the band 11"
  (18" along the south wall, SCA-6's "40" x 18"") from 1'-7" inside to 1'-9" outside the line, 70 openings on their strings or the
  casing face, the corridor's ramp and "(+6")" floor, the passage and its ramp (SCA-6 "Ramp up", "73'-9"").  No concrete round any
  column, no walls (RULES 122).  Questions in §7 (the south band's last 6 1/4", B4's south face, the (+6") rooms).  steel_check ':b3:'
  0 / 0; offline 19 / 19 (B3's EMBED added to qa/checks.ts and steel_check).

- **v2.5.8 (2026-12-17): the 900 row re-read** (the user: "the drawing books ARE the visual of that connection ... replicate that";
  "it has 2721 and 2722 at each end ... their ends hold up 2707").  2721, 2707 and 2722 moved onto SA-5's one line "80'-2 1/2"" (v2.5.1
  had 2707 on 905's centre-line witness "78'-7"" and 2722 on 906's centre line); 2721 passes 904 on 310A, 2722 passes 905 on 307A and
  906 on 220B, 2707 hangs between their ends on two 436A web splices; 2689 frames into 2721 (310A's angles and PL R), 2699 / 2706 end on
  the line seated on 904 / 905 (235A / B) with the minimum angle, 2655 comes down onto 2722 over 905 (307A's angles); 2703, 2727, 2731
  shorten to it.  Every scheduled end built.  B5 identical; steel_check ':b3:' 0 / 0.

- **v2.5.7 (2026-12-17): B3's connections, third part; studs** (the user: "continue. does this level have studs?").  **No studs on B3:**
  Book 5's studs column is "-" on all 163 of SA-5's numbered members (read again on the page images; most of the core's rows clouded,
  still "-"); the six stud entries in the 2600 – 2766 range are members not on SA-5.  Read and built: 338C (the outer lines at the
  corner columns), 334A / B (the corner columns: the north-south beams' seats, top plates and angles, the inner beams' flange plates),
  364A / B (the 14WF61 piece on 504 / 505 / 1004 / 1005's faces, the beams' ends held 1/2" off its web), 370A / C (2683 / 2684 / 2699 /
  2706 seated on the column they pass), 235A / B, 170A, 220A / B on a column's face (2661 / 2667 / 2722).  654 of 658 ends (2,563 plates
  and angle legs, 3,606 bolts); 310A / 436A asked (§7 open questions).  Angle legs on skewed webs now stand clear over their length and on
  the column's face.  B5 regenerated: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.6 (2026-12-17): B3's connections, second part** (the user: "did good: continue with 5.6").  Read and built (sheets and pages
  in `docs/readings/b3_framing.md` §v2.5.6): 111B / C / D, 283A – F, 353B – G, 348A / B and 349A (seats for the beams into the box columns,
  web angles for the beams along their faces), 329A, 445A (read again: 3" plates top and bottom on each gauge line), 472A – G, 450 (the box
  beams' angles reach past their ends to the girder's web), 287A – D, 222A / B, 208A, 307A; 220A at 504 / 1004 (2660 / 2666 now pass the
  column's face to its centre line, as 220A draws, 1/32" off the plate) and where 2619 passes 604.  623 of 658 ends built (2,432 plates and
  angle legs, 3,357 bolts); 35 ends of 14 details left bare for v2.5.7 (338C, 334A / B, 364A / B, 370A / C, 170A, 310A, 436A, 220B,
  235A / B, 220A on a face).  `connections.py`: seats with 5 + bolts a flange, twin stiffeners, top plates (also wide, across the beams
  beside), seats hung from the lowest flange where beams frame in over them and their bolt rows clear of those beams; framed angles with
  two bolt lines; one angle where a member runs alongside; a back-to-back neighbour's bolts (another detail) staggered or shared on its
  line beside a 472; angle legs off a skewed web.  B5 regenerated with it: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.5 (2026-12-17): the user's two answers.**  (1) The 12WF50 (+4) between 703 and 704 (SA-5 "2893(+4)"; the user: "try
  2695, 2893, 2895 — if none match, then just use what the sheet with the more updated revisions say"): Book 5's 2893 is a 16 x 8 BU,
  2895 a 16WF58, **2695 the 12WF50** (p86, 111A / 357A): built as 2695 from 703's east face (111A) to 704's west face (357A, read on
  6-AB1-164 / 164.1, WTCI-21 p93 / 94, added to `connections.py`).  Its string read again: **"108'-2 1/4""**, not "106'-2 1/4"" (the
  scan's 8 / 6; 106'-2 1/4" put it off both its columns, 108'-2 1/4" is where SA-5 draws it).  (2) **20-A-2's member over the post:
  8I23.0 (-5)** (the user's read of 20-A-2), 8.00 x 4.171 (Manual), 3/8 stiffeners over the post; B5's post top set back to the 8"
  member (`b5_framing.py` S2_BOT) and B5 regenerated: it now carries v2.5.4's `connections.py` (13 of its 26.5K ends re-planned back
  to back, the same details everywhere; 1,626 bolts).  steel_check ':b[35]:' 0 / 0; offline 19 / 19.

- **v2.5.4 (2026-12-16): B3's connections, first part** (the user: "next up is connections").  `b3_framing.py` now calls
  `connections.build` (as B5) with Book 5's left / right ends (members turned so 'a' is the left end: west, or south).  Read and built:
  the kip reactions (the 1966 Manual's Table I: rows / bolt size per kips, `KIPN`), 101B / 101D / 102B (6-AB2-2.1 / 3.1: stiffened
  seats by the beam's size), 750A / B, 751A / B (6-AB1-248 / 249), 752A / B (6-AB1-250), 761B (6-AB1-257); 111A, 111H, 220A, 260C,
  283I, 353A, 753 as before.  About 490 of 658 ends built (1,824 plates and angle legs, 2,293 bolts); the other 40 detail families (about 170 ends) are listed in
  `docs/readings/b3_framing.md` §v2.5.4 and left bare until read (no stand-ins: v2.2's 220A fallback for an unread beside-the-column
  detail removed).  `connections.py` changes (they reach B5 only when it is regenerated: check it then): back-to-back framed
  connections on one girder web share one row plan (their bolts merge; B5 regenerated with it in v2.5.5); bolts through a skewed web take its skew; channels take one
  angle on their back and are coped like beams (framing.ts); the clash check sees the beams' flanges; seats shorter than two rows put
  them @ 3" centred; an angle leg crowding another connection's angle is cut short.  2609 put on 2687's line "81'-8"" (no string: ASSUMED).  No bolt left out.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.3 (2026-12-16): B3 review fixes; B5's channel casings and the concrete in the columns' lips taken out.**  The user, on v2.5.2:
  screenshots of the core (Y-Y, 20-A-2, the pit band), "double check your dim strings and locations"; then "you've encased the [
  channels around the outside of the tower. this was NOT on the SCA plans ... random bits of concrete on columns between 242 and 253".
  (1) SA-5's core read again tile by tile at full resolution against the built members (overlay `/home/claude/work/tiles.py`); 20-A-2
  read again on Book 20 p4 (its strings 64'-10" / 63'-2 1/4" / 61'-7" from the south line: as built; the N-S member's size still not
  legible).  Fixed: **Y-Y** (the user's section): L 5 x 3 x 3/8 with the 3" leg flat across both top flanges and the 5" leg down between
  the beams, cut short of the flanges (v2.5.1 had the 5" leg flat and the 3" up); **2690's pair at 702 / 802**: SA-5 draws the two
  lines on the column's two faces, so the unlabelled west line is the mirror of "142'-8"" about 702's centre line (145'-2"), not 2'-0"
  from it.  (2) **K-K / L-L's channel casing removed** (B5, outside walls 200 / 300 and the SE corner, with its thickenings round the
  P02 angles): SCA-2 draws none.  (3) **No concrete inside an interior column's outline**: v2.4.4 cut the slab and casings round each
  column's own plates, so concrete filled the boxes' lips and the wide flanges' sides (the "bits" at El 248 – 253); now each column's
  whole outline is kept clear.  Left at the columns: 8-AB4-2.2's base casings at 501 / 508 / 1001 / 1008 (El 242'-0" – 245'-2").
  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.2 (2026-12-16): B5's column wraps and the part plan's block walls taken out** (the user, on v2.5.1's build: "I told you
  this was not a thing ... take all of these encased column things out and fix what you broke by adding it ... I told you no walls.
  you were only supposed to do that at the little short walls in the slab changes"; unless a drawing and note say so).  No sheet draws
  them: v2.4.4 had read 8-AB3-2.4 detail Q ("conc. cover over steel members and conns 2" min.") as wrapping the columns, and SCA-2's
  "For block wall see Arch. Dwgs." as walls to build.  `b5_concrete.py`: the 76 wraps (874 pieces) and their opening rule gone, the
  part plan's six block walls (25 pieces, El 242'-0" up to the +9'-0" pieces) gone; the 48 step-wall pieces (8-AB4-8.1 B-B) kept; the
  slab and casings regenerated without the wraps' grid lines (no gaps left where wraps stood: they were only ever added in free space;
  the openings' sides unchanged).  The two part-plan slab pieces stay (SCA-2 draws them) with nothing under them until the
  architecture's walls.  Kept, because a sheet draws each: 8-AB4-2.2's casings round 501 / 508 / 1001 / 1008 at the base (El 242'-0" –
  245'-2"), 8-AB4-4.1 / 8-AB1-6's casings round 703 / 803 in the elevator pit's wall, 8-AB4-2.1's base plate / grillage encasements,
  8-AB4-10.4 H-H's down-stand under 3915.  RULES 122 rewritten.  `b5_concrete.py` runs without the SCA-2 scan (it only logged each
  bay's X; the last run's reading kept).  Offline suite 19 / 19.

- **v2.5.1 (2026-12-16): B3's steel in place (SA-5 rev 5, Book 5, Book 20).**  `tools/plans/b3_framing.py` (new) places 335 members
  (162 numbers, 20 at "(+4)" = El 274) on their strings: SA-5 registered on 108 columns (quadratic fit + local correction) only to tie
  each string to its line.  Two-string members built skewed centre to centre.  New kinds in `framing.ts`: type 200 boxes 91 / 93 with
  their top plates, channels (20-A-1's three 8[8.5 at (-6), 3121 9[13.4), type 400's cover plate (5343), type 467's web holes (5335,
  5339 at 245, 5705 at 239: `wideFlange` takes `holes`), web stiffeners (20-A-2), Y-Y's two angles.  Ends: girders' flanges held back
  clear of rolled columns' fillets (37 ends); a box / channel stops at a girder's flange tip.  20-A-2: the member over the post 8WF20
  (ASSUMED), the post moved 1/4" north to "63'-2 1/4"" (`b5_framing.py`, `foundations.py`).  Shapes added: 12WF40, 10WF45, 8WF20.
  steel_check ':b3:' 0 overlaps / 0 floating; offline suite 19 / 19; browser QA (quick) all 18 ok.  Readings: `docs/readings/b3_framing.md`; sources
  `docs/readings/b3_sources.md`.
