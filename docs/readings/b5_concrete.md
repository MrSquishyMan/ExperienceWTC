# B5 concrete (SCA-2 rev. 1, "Concrete plan sub-level #4, El. 253'"; A-A-9 rev. 9), v2.2.13 – v2.2.16

Registered on 83 of Tower A's columns (px = 12.4485 x + 3006.90, py = 12.4468 z + 1607.00; rms 2.1 px = 2"), with the B5 framing
overlaid: the members fall on the sheet's beam lines throughout.  A-A-9 (architectural, rev. 9) registered on the columns too
(px = 12.2423 x + 2223.81, py = 11.7236 z + 1620.77; rms 3.6 px, but out 1 - 7 ft locally in the east: read there relative to its own
columns and its dimension strings, which run from the east reference line, x 103.583).  Generator `tools/plans/b5_concrete.py` ->
`data/tower_a/b5_concrete.json`, builder `src/building/concrete.ts` (layer Architectural; the steel stays built inside).

## The sheets' notes
SCA-2: 1. Slab 4 1/2" except as shown.  3. Reference El 242'-0".  4. Slab El (+13'-6") unless shown.  5. Sections: 8-AB4-8.
The bays carry their reinforcing (#4 @ 12 bottom, #4 @ 8 T / #4 @ 12 T over the beams; 2 - #5 x 5'-0" at openings' corners: those
"2-#5x5'-0"" notes are bars, not openings).
A-A-9: "Roof over plenum, top of slab El (+12'-6")" over both east wings; the lower roofs beyond them; "Sections thru plenum"; 3'-6"
guard rails round the roofs (built in v2.6.8: `rails_ladders.md`); "STEP UP" at each wing's west wall; iron stairs by 445, 608, 908.

## How the slab is read (v2.2.14)
- The plan is drawn into a raster whose lines include every true face (columns' and sleeves' faces, every casing strip's sides and
  ends, the step walls' faces, the wall's inner plates, the holes, the part slab): every piece's edge is exactly the face it stops at.
  (v2.2.13's 1" uniform raster left steps and slits where faces fell inside cells, and its diagonal growth over the strips made the
  stair-stepped edges the user saw: replaced by the strip reading below.)
- **A bay's level:** the top of the beams round it weighted by how much of its edge each carries, + 4"; a tie takes the lower
  (v2.2.13 took the lowest beam round it: two main-floor bays by 707 / 907 fell to +12'-6" off a corner contact, and the two wing bays
  by 508 / 908 fell to the roofs beyond them).  A-A-9 overrides two bays: the wings' bays next to 5840 (x 39.5 – 45.7), framed on three
  sides at +13'-2", lie inside the roofs' outlines (the west wall dimensioned 64'-3" from the east reference line, on 5840's line) at
  +12'-6".  Levels: main +13'-6"; the wings +12'-6" from 5840's line (x 39.0) to the 508 / 608 and 908 / 1008 line (x 66.1); north of
  that +10'-6" (509 – 609), south +8'-6"; the NE stair +11'-0"; the west strip +8'-6" by 457 – 448 and +7'-6" from 445 south.
- **The strips** (each beam line's casing strip) are read along their axis: at each position the nearest bay out from each edge gives
  the slab on that side (positions blind on a side, crossings and column faces, take their neighbours').  One slab: over the strip if
  every beam in it is under the slab's underside (+1/2").  A step (higher hi, lower lo): hi over the whole strip if a beam carries it,
  else to the step wall's far face; lo over the whole strip if a beam carries it, to the wall's far face if every casing passes over
  or under it, else it stops at the strip (the casing's face is the step: so at 5840, +12'-6" against the +13'-2" casing).  A casing
  standing through a slab it does not carry keeps the slab off its strip.
- Not carrying: 5908 for the bays (under 5909 on the 14WF30 line: it carries the west strip's roof at the line) and the part framing
  by 803 (+8'-10"), which stands under the main slab.
- Edges: the wall's inner plates (wall 400 for the west strip, wall 100 for the NE stair); the NE stair's west edge on the line of
  5355's west end, to 5355 (now on SA-3's line, z -95.9).  Cut round every column.  Round each hanger to B4 and 20-A-2's post the concrete is cast tight to the
  pipe (the user, v2.2.15 review: "the concrete floor should surround it"; v2.2.13 – 15 left a 1'-0" square sleeve): a square cut to
  the pipe's O.D., closed by a collar on the pipe's 96 facets.
- **No slab:** the NW corner bay by 101 west of 5898 (the user, v2.2.13 review: "an extra slab in the NW corner").

## The part plan's slab (SCA-2 "PART PLAN, slab El (+9'-0")")
Over the +8'-10" part framing by 803 (5927, 5929, 5930, 5931), under the main slab: the user (v2.2.13 review) "the top of the concrete
slab over that 8'-10 steel in the plenum is 9ft".  Extent off the part plan (from walls 200 / 300): 118'-5 1/2" .. 106'-7" x
97'-1" .. 85'-1 1/2" (x -14.875 .. -3.0, z 6.5 .. 18.458).  Underside 1/2" under the steel (RULES 62), so 2 1/2" thick: the sheet's
4 1/2" cannot sit at +9'-0" over +8'-10" steel (ASKED).  The part plan's two other pieces, on block walls (x -3.0 .. 21.5,
z 10.958 .. 18.458; x 13.5 .. 21.5, z 18.458 .. 42.958), are not built: ASKED.  The part framing's casings rise to its underside.

## Step walls (the user, v2.2.13 review: "the walls that fill the gap between the upper and lower parts of slab")
Block (8" past the beam line on the upper side, ASSUMED: A-A-9 draws them heavy), its face on the lower side flush with the casing
over it (v2.2.16, the user: "keeping it flush"; 12" – 14" thick in all), from the lower slab's top to the upper's underside, less what
fills that height (casings, slabs):
- the 14WF30 line (x -91.08), z -20 .. +20: the west strip's +7'-6" roof (on 5908) to 5909's casing (+12'-4"), and under 5914 / 5915's
  casings (+11'-6") where they cross;
- 5924 (x 66.09, 508 – 608): the +10'-6" roof up to the +12'-6" roof's underside;
- 5925 (x 66.09, 908 – 1008): the +8'-6" roof up to the +12'-6" roof's underside.
At 5840 (the wings' west side) and on the west strip's +8'-6" / +7'-6" step (5902) the casing of the beam carrying the higher slab is
the step itself: no wall.

## Stairs (the user: "the stairs to access them, but nothing more"; made up v2.2.15 after the user's reference photo)
Each stair as fabricated (`src/building/iron_stair.ts`, ASSUMED make: A-A-9 draws outlines and treads only); v2.6.8: 60 / 60 / 40 deg, unpainted, `rails_ladders.md` (the sizes and paint below are v2.2's):
C8 x 11.5 channel stringers toes out (cut level on the floor, square at the face they climb to); bar-grating treads (1" x 3/16" bars
at 1 3/16" between 1/4" carrier plates, 1/4" cross rods every 4", a 1 1/4" nosing angle); 1 1/2" std pipe handrails both sides, posts at
each end on the top flanges, top rail 2'-10" and mid rail 1'-5" over the nosings; at the foot and the top a clip angle L3 x 3 x 1/4
inside each stringer, one 3/4" bolt to the web and one 3/4" anchor into the slab / the wall.  The NE stair rises east to west, square to the
wall (the user; v2.2.15 changed the reading but its data was not regenerated, v2.2.16 does): 2'-6" run, 3'-0" wide, 3 risers of 8".
Paint matte (the user, v2.2.16: "a matte, but bright yellow").

- Where A-A-9 draws them (outline and treads, "UP"; the notes "_'-_" wide iron stair" illegible): by 445 / 442 from the west strip's
  +7'-6" roof up to the main floor over the 14WF30 line (3'-0" x 3'-5", 8 risers of 9"); by 908 from the +8'-6" roof up to the
  +12'-6" roof (3'-0" x 3'-0", 6 of 8"); by 608 from the +10'-6" roof up to the +12'-6" roof (3'-0" x 2'-6", 3 of 8").
- "STEP UP" (both wings, at 5840): the note marks the step itself, the 1'-0" from the +12'-6" roof up to the main floor; the 6" step
  built in v2.2.14 removed (the user, v2.2.15 review).

## Openings (the bays crossed corner to corner)
NW corner bay by 101; the west strip bay under 5900 ("205'-8""); the west strip's two big bays by 501 ("146'-0"") and by 1000
("194'-8""), whose 16WF45 edges have their casings closed at +9'-4" (the sheet's "el. (+9'-4")"); by 601, the bay "169'-8"" / "141'-1""
and the narrow one under 5885; by 901, the bay "169'-4"" and the narrow one over 5885; the stair by 704 / 705; by 803; the NE stair's
east bay.  Plus a small crossed rectangle in the bay by 705 / 805, about 2'-2" x 6'-7" (size read off the scan: ASSUMED).

## Casings (8-AB4-8.1 / 8.2)
2" round the steel, 1'-0" wide at least, from 2" under the beam up to the slab's underside where the beam carries it, else 2" over the
steel (never into a slab over it); each stops at the face of a deeper casing it meets at its own height (5908 and 5909 both keep
theirs, one over the other), or, where the deeper one's soffit is higher than its own, runs on under it to that soffit (5917 under
5840, 5911 under 5913).  **Ends (v2.2.15, the user):** 2" past the steel's end, never further (v2.2.13 / 14 ran them half the casing's
width past, so beams looked lengthened: 5914 / 5915 stood 6" out of the 14WF30 line's wall); an end landing on another beam's strip
stops flush with its far face.  **Sides (v2.2.16, the user):** where another beam's steel ends at a casing's face (5914 / 5915 on
the 14WF30 line: their ends and the 550A posts' cap plates came out in 5909's face), that casing is widened on that side by the cover
(5909: 2" to the west, x -91.750, kept flush its whole length; the same rule widens 5854, 5851, 5874, 5883, 5842, 5903 by 1 - 2").
A bare-steel audit (samples on every flange edge and soffit) finds no steel outside the concrete but
the west strip's and the NE stair's ends in the perimeter wall's plane (into the wall's columns, between its plates).

## The slab's edge across the columns' fronts (v2.2.15, the user: "they filled those in since the edge sat on the wall below")
Where a slab edge runs past a column's face it is filled out in front of the column to the straight edge, slab and edge casing (down
to the casing's soffit beside it): the main floor's north and south edges (row 500 / 1000, 5881: in front of 502 – 506, 1002 – 1006),
and the few notches by 705 / 805 / 803 and 1000.  The wall under the edge is not built yet (B6 architectural).  20-A-73's note: the posts' 5 x 5 cap plates sit in the soffit with a clip each side (L 2 x 2 x 1/4 x
0'-5": ASSUMED).  The 12WF36 5922 (+13'-2") crossing the wings' roofs (x 39.5 – 45.5) stands through them: its casing shows 10" over
the +12'-6" roof, as the framing gives.

## Open
- The part slab's thickness and its two other pieces; the step walls' thickness; the iron stairs' widths and make (after the photo); the soffit clips' size; the small opening by 805.

## v2.4.4: the full review (the user: "janky encasements, not matching the concrete plan ... some of it should fully wrap columns to make smooth openings")

### Read this round
- **Book 8 8-AB3-2.1 – 2.4, "Concrete fireproofing"** (FULL pp205 – 208; found by OCR of the title blocks, SCA-2 cites "8-AB3-2"):
  2.1 sections A-A – E-E and the table for the bottom cover b: line 500 / 1000 (16B or channel) 2 1/2", line 600 / 900 (16WF) 3",
  beams connected to columns 3", others 2"; note 1 (circled): **"b = 3" in Tower A cores, floor 9 & below"** -> every core casing 3"
  under the steel.  2.2 G-G – L-L (casings with slabs and pockets; J-J the slab's edge on a beam's casing, SCA-2's "J" at the NE stair:
  as built).  2.3 M-M, N-N, X-X, Y-Y (box beams encased).  2.4 details P / Q: "Conc. F.P." up the columns, **"conc. cover over steel
  members and conns 2" min."**, "break in surf. or soffit of conc. f.p. where req'd".
- **8-AB4-8.1 – 8.4** read again in all views (HANDOFF §7): A-A, B-B ("12" cavity wall, see Archt. Dwgs."), C-C – G-G, **H-H** (the part
  slab 4 1/2" at +9'-0", its north edge on "97'-1"" thickened 1'-0" for 1'-0" from 803's face and 6" in front of it, 1'-5 1/2" in all),
  **K-K / L-L** (the 10C15.3 outside the columns, its casing 7 1/2" x 1'-2", top El 253'-2"), **M-M** (the slab across wall 400 to 1'-3"
  past the reference line, between the columns; SCA-2's "M" at z -3.9, between 430 and 433), N-N (not located), **P-P / R-R** (11" bands
  across wall 100; SCA-2's "R" between 148 / 151, "P" between 154 / 157), Q-Q (not located).
- **SCA-2's part plan** at 3x: the three pieces' strings (above), the block walls drawn dashed 1'-0" inside the pieces' edges ("For block
  wall see Arch. Dwgs."), 803 at the first piece's NW corner, H-H cut looking west at its north edge.
- **The openings' strings** at 3x off the registered scan (each edge, x or z = 103.583 - d):
  - by 601: W "169'-4"" (5834 on "169'-8""), N "141'-1"" (5837 on "141'-11""), S "129'-6 1/2"" (5885 on 129'-2"), E 4" off 5836 ("155'-4"").
  - by 901: W "169'-4"", E "4"" off 5836.  The narrow bays by 601 / 901: no strings (the flange rule).
  - west strip by 501: W "6"" off the 14WF30 line ("194'-8""), N "5 1/2"" off 5913 ("146'-0""; "6 1/2"" on its other side), S "8"" off 5914.
  - west strip by 1000: W as by 501, N "8"" off 5914, S "5 1/2"" off 5916 ("63'-7"").
  - the stair by 704 / 705: W "88'-1"" (5876 on "88'-7""), E "78'-2"" (5878 on "77'-10""), N "109'-8"", S "92'-7 1/2"".
  - by 803: W "116'-9"" (2 1/2" off 803's face: the column wrapped), N "107'-0"", E "107'-3"" (4" off 5874 on "106'-11"").
  - the NW corner bay, the NE stair's east bay, the west strip bay under 5900: no strings read (the flange rule; the wall's face).
  The scan sits up to a foot off locally (the drawn lines), so the strings place the edges (drawn over the scan for the user in v2.4.4).

### Built (tools/plans/b5_concrete.py; the inputs read off the built site with band_dump.ts)
- **The columns' own sections** cut out of the concrete, not their outlines: a box column's plates and its inside, its web plates' lips
  open to the concrete (804's 1 1/2" lips held 5856's seat bare); a wide flange's flanges and web.  The slab and casings run to the wall
  columns' inner plates (102.458), the braces' plates 1 1/2" inside them cast in (checks' EMBED; 8-AB4-8.4's note on bars round the
  diagonals); v2.2.13 – v2.4.3 stopped on the plates' line, the west strip's and the NE stair's beam ends bare between.
- **Casings:** 2" round the steel, 1'-0" wide at least, 3" under it in the core (8-AB3-2.1 note 1), 2" elsewhere.
- **Wraps (8-AB3-2.4 Q):** at every column with beams framing in (core, interior, the wall's), one wrap per height of its connections
  (501: 5913's at +9'-2" and the core beams' at +13'-2" apart): 2" round the column's section and every part and bolt of those
  connections, from 2" under the lowest part (never above the casings' soffits) up to the casings' ceilings (2" over the highest part
  where no slab is over it, never into a slab), only where nothing else is cast.  76 wraps.
- **Openings:** each to its strings, else 2" past the flange of the beam its side is drawn on (RULES 118; v2.2.13 – v2.4.3 took the 1'-0"
  casings' faces, 2" - 10" off); the bay's cells outside the edges cast as that side's casing (its soffit and ceiling); the cut only at
  the opening's own level (5913's +9'-4" casing under the 501 opening untouched).  A column's wrap along most of a side moves the side
  to its face; in a corner it notches the opening, rising to the slab's top there.
- **The part plan:** 4 1/2" at +9'-0" (the +8'-10" steel's tops 2 1/2" up into it), H-H's edge, the middle piece and the L on 12"
  cavity walls (outer faces flush with the slab's edges, El 242'-0" up to the slab; the 4" wythe inside: ASSUMED, asked).
- **Step walls:** 12" cavity walls (the user: "4" CMU, 2" rigid insul, 6" CMU"), flush with the casing's face on the lower side, the 4"
  wythe there (ASSUMED, asked); material `rigid_insul` for the board (seen only at a wall's ends).
- **Bands:** M-M (the +7'-6" slab across wall 400 between 430 and 433 to 1'-3" past the line); P-P (11", top El 253'-0", between 154 and
  157 to the columns' outer faces, cut round G126A's web pieces; "El 250'-0" or 253'-0", see plan": 253'-0" ASSUMED); R-R (the same
  between 148 and 151, and on 1'-7" into the tower under the NE stair's slab).
- **K-K / L-L:** the channel's casing outside walls 300 / 200 (2" past its ends at 359 / 201), square across the SE chamfer, thickened
  round each pair of P02 angles (their legs 2" over and under the casing; 2" over all of them).  19-A-926's 20Is bear on it (cast in).
- **Framing:** 111H's top angle (L5 x 3 1/2) and 350A's angle S turned short leg up: their 5" leg up the column stood 1" out of the
  slab's top (4" over the beams); 6-AB2-13.2's elevation draws it short.
- **Audit:** `tools/plans/bare_check.ts` (samples on every steel face; covered = inside concrete or against other steel): v2.4.3 12,016
  bare samples on B5's beams and connections, v2.4.4 37 (the NE stair's 5358 / 5356 ends at 5359's web, a hair; 19-A-926's 20Is outside
  the tower, not counted).

## v2.5.2: the column wraps and the part plan's block walls taken out (the user: "I told you this was not a thing ... I told you no walls")

- v2.4.4's column wraps had no drawing behind them: 8-AB3-2.4 detail Q ("conc. cover over steel members and conns 2" min.") is the
  cover on the members and their connections inside a casing; no Book 8 sheet or SCA-2 note encases a column at B5.  All 76 wraps
  (874 pieces) removed, with the rule that moved an opening's side onto a wrap's face (no opening had moved: the sides are as before).
  The columns get CMU with the architecture (the user, v2.4.5).
- SCA-2's part plan says "For block wall see Arch. Dwgs.": the six 12" cavity walls under its middle piece and its L (El 242'-0" to the
  pieces' underside) were architecture, not structure: removed.  The two slab pieces stay (SCA-2 draws them); they sit on those walls
  once the architecture builds them.
- Kept: the step walls in the slab changes (8-AB4-8.1 B-B, 48 pieces); every other piece regenerated unchanged but for fewer splits.


## v2.6.9: tops at the floor, joints closed (the user)
Casings with no slab over them are cast up to their own roof's level (255.5, 254.5, 252.5, 253.0), not 2" over the steel.  Off it still: 5913 / 5916 at "(+9'-4")" (SCA-2) and the west strip's edge beams 5907 / 5910 - 5912, whose steel stands 2" over the strip's roof.
The pieces are in `tools/plans/joints.py` with the reason for each; found with `joint_check.py` (looking up) and `outline_check.py` (looking down).
