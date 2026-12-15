# B5 concrete (SCA-2 rev. 1, "Concrete plan sub-level #4, El. 253'"), v2.2.13

Registered on 83 of Tower A's columns (px = 12.4485 x + 3006.90, py = 12.4468 z + 1607.00; rms 2.1 px = 2"), with the B5 framing
overlaid: the members fall on the sheet's beam lines throughout.  Generator `tools/plans/b5_concrete.py` -> `data/tower_a/b5_concrete.json`,
builder `src/building/concrete.ts` (layer Architectural; the steel stays built inside).

## The sheet's notes
1. Slab 4 1/2" except as shown.  3. Reference El 242'-0".  4. Slab El (+13'-6") unless shown.  5. Sections: 8-AB4-8.
The bays carry their reinforcing (#4 @ 12 bottom, #4 @ 8 T / #4 @ 12 T over the beams; 2 - #5 x 5'-0" at openings' corners: those
"2-#5x5'-0"" notes are bars, not openings).

## How the slab is read
- A bay's slab top is the lowest top of the beams round it + 4"; underside 1/2" under them (the top flanges in the slab).  That gives
  every level the sheet notes: main +13'-6" (58 bays), +12'-6" over the 10WF33s by 507 / 508 (8), +10'-6" over the 10WF29s by 509 (3),
  +11'-0" the NE stair's landing ("conc. el. (+11'-0")"), +8'-6" the west strip by 457 - 448 and the SE bays over the 8WF17s (8),
  +7'-6" the west strip from 445 south (9).  (The user's plenum roofs, v2.0.2.)
- Not carrying: 5908 (+7'-2", under 5909 on the 14WF30 line) and the part framing by 803 (+8'-10": 5927 / 5929 / 5930 / 5931), which
  stands under the main slab (the sheet runs #4 @ 12 across it with no "slab el." note).
- A lower roof stops against a higher beam's casing; where two slabs meet over a beam the higher rides over it.
- Edges: the wall's inner plates (wall 400 for the west strip, wall 100 for the NE stair); the NE stair's west edge on the line of
  5355's west end.  Cut round every column, and a 1'-0" square sleeve (ASSUMED) round each hanger to B4 and 20-A-2's post.

## Openings (the bays crossed corner to corner)
NW corner bay by 101; the west strip bay under 5900 ("205'-8""); the west strip's two big bays by 501 ("146'-0"") and by 1000
("194'-8""), whose 16WF45 edges have their casings closed at +9'-4" (the sheet's "el. (+9'-4")"); by 601, the bay "169'-8"" / "141'-1""
and the narrow one under 5885; by 901, the bay "169'-4"" and the narrow one over 5885; the stair by 704 / 705; by 803; the NE stair's
east bay.  Plus a small crossed rectangle in the bay by 705 / 805, about 2'-2" x 6'-7" (size read off the scan: ASSUMED).

## Casings (8-AB4-8.1 / 8.2)
2" round the steel, 1'-0" wide at least, from 2" under the beam up to the slab's underside where the beam carries it, else 2" over the
steel; each stops at the face of a deeper casing it meets at its own height (5908 and 5909 both keep theirs, one over the other).
20-A-73's note: the posts' 5 x 5 cap plates sit in the soffit with a clip each side (L 2 x 2 x 1/4 x 0'-5": ASSUMED).

## Open
- The steps between the roofs and the main slab (the plenums' sides) are not drawn on SCA-2 (block walls, architectural): left open.
- The sleeve size round the hangers and 20-A-2's post; the soffit clips' size; the small opening by 805.
