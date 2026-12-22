# Floor 2 (the Plaza Level, El 332'-0") — sources and first readings (v2.10)

The user's sheets (2026-12-21), scans:

- **SA-10 rev 5** (4963 x 3615), "Framing Plan Floor 2", 9-12-66, revised to 7-17-68.  Note 1: beams at (-6 1/2") below the reference floor line except as noted (top of steel El 331'-5 1/2");
  note 2: Drawing Book 5; note 3: "[-x"]" is the anticipated dead-load deflection of the cantilevers' free ends (7/8" at the corners to 1/2" mid-wall): not modelled.
- **SCA-14 rev 2** (the core), **SCA-15 rev 3** (the floor): the concrete.  **SCA-16 rev 2**: Floors 3 - 6's core.
- **A-A-21 rev 10** "2nd Floor Plan - Plaza Level El. 332'-0"", **A-A-22 rev 18** "2nd Floor Core Plan".
- **SA-11 rev 5** (Floor 3): the trusses' upper ends.  **Book 5** (365 rows: `tools/plans/f2_book5.py`), **Book 6** (`f2_details.md`, `core_trusses.md`), **Book 8** (8-AB3-47, 8-AB4: with the concrete).
- Not in the folder: SB-10, SCB-15 (Tower B).  Not needed.

## The floor
A ring of floor on the west and east, the core, and a balcony along the north and south walls: 27WF / 30WF cantilevers from the exterior columns, tied by 16WF diagonals and an edge 30WF116 in facets
("184'-5"", "185'-6"", "186'-7"" on the north; "22'-9"", "21'-8"", "20'-7"" on the south).  Between the balcony and the core it is open: the lobby.  An escalator opening on the east.
The west and east floors are braced in plan by diagonals: about 200 of the beams are skewed.  Built-up girders: 48x14 (the "173'-2"" line, 7019, 7035, 7167, 7180), 42x14 (7099, 7120), 32x14 (7064, 7188),
24x8 (3010, 3011), 18x8 round the core.

## The core's trusses: they start here
Rows 500 and 1000 (the core's north and south faces), 600 and 900: `core_trusses.md`.

## Beam types new at this floor (5-AB2)
| Type | Sheet (TIFF) | Reading |
|---|---|---|
| 220 | -2 (269) | box: PL 1's flush with PL 2's ends (no recess), 5/16" welds |
| 307 (7064, 7188) | -9 (274) | 2'-8" deep to 9'-0" from the exterior column line, 1'-11" from there: the shallow part's bottom flange laps 2'-0" back into the web; PL 14 x 1, web 5/8" |
| 310 (7054, 7060, 7180) | -26, -27 (297, 298) | 48" deep; PL 14 x 1 3/8, web 7/8"; to the exterior wall 24" deep for 18'-7 1/2" (PL 14 x 2 1/4), the bottom sloped over 6'-0"; the thicker top plate stands 7/8" over the thinner; camber 1 1/2" (not modelled) |
| 311 (7019, 7035, 7167) | -26 | 48" for 5'-1" from the core column's centre, sloped over 5'-3", 23" on to the wall; PL 14 x 1 1/4, web 3/4" |
| 312 (7099) | -26 | 42"; 27" for the last 13'-7" to the wall line, sloped over 3'-9"; PL 14 x 1 1/4, web 3/4" |
| 313 (7120) | -26 | 42"; 27" for the last 20'-6" (from the end), sloped over 3'-9"; PL 14 x 1 3/4, web 3/4" |
| stiffeners at the bends | -27 | 1", 7/8", 3/4", 7/8" for 310 - 313, each side |
| 404 (1904, 1905, 1907, 1908) | -13 (285) | studs from 7'-9" to 18'-6" from the centre of 702 / 707 |
| 422, 423 (cantilevers) | -25 (296) | full depth to 13'-0" / 15'-0" from the exterior column line, then 1'-7" / 2'-3" deep with PL 1 as its bottom flange, lapping back 1'-3"; stiffeners per 840A |
| 424 (7088, 7090, 7210, 7213) | -25 | full depth all along |
| 436 (7056) | -32 (303) | web opening 2'-6" x 10", its top 4" under the beam's, from "82'-1""; PL 4 x 3/4 each side over and under, 10" / 1'-6" past it |
| 437 (7161) | -32 | web openings 2'-0" and 2'-4" x 10", 3'-2" apart, from "85'-4""; PL 4 x 5/8 each side, 1'-6" past |

Page map: Book 5's TIFF page = the PDF's + 36.  Book 6's TIFF pages: 6-AB1-263 = 540, -301 = 549, -305 = 553, -306.1 = 555, -309.1 = 561, -313 = 572; 6-AB2-160 = 744; 6-AB3-4 = 772; 6-AB4 = 805 - 825
(louver walls); 6-AB5-2 = 827, -6 = 832, -13 = 856, -28 = 862, -86 = 939, -90 = 944; 6-AB7-7 = 996.

## Open or doubtful readings
- SA-10's "145'-10 1/2"" line's 8B13s (504 - 505), 1858 / 1859's strings, 3030's "117'-3"", 1866's "117'-8 1/2"" / "117'-0 1/2"", 906's "78'-5"" / "79'-5"": the values taken are in `f2_framing.py`, each with its source.
- 593 on the 900 bay: SA-10 writes 8B13, Book 5's 593 is 12B16.5 and its 598 is 8B13: taken as 598 (ASSUMED).
- 7135 (24WF68, details 882 / 875): in Book 5, not found on SA-10; 7130 / 7131 stand there.  Not built.
- Tie plates of member A: 3/8" (6-AB5-5, 14.1) against 5/8" (13.1): 3/8" taken.
