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
guard rails round the roofs (not built: the user, "nothing more"); "STEP UP" at each wing's west wall; iron stairs by 445, 608, 908.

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
Each stair as fabricated (`src/building/iron_stair.ts`, ASSUMED make: A-A-9 draws outlines and treads only), painted safety yellow:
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
