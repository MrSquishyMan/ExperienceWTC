# Floor 2's framing (SA-10 rev 5) — how it is laid out (v2.10)

Coordinates: x = 103.583 - the string from the east line, z = 103.583 - the string from the south line.  WL = the "173'-2"" line (x -69.583), EL = the "34'-0"" line (x 69.583), CW / CE = the core's
edge girders "170'-4 1/2"" / "36'-9 1/2"" (x -66.79 / 66.79).  The numbers and their ends are the plan table of `tools/plans/f2_outer.py` (outside the core) and `tools/plans/f2_framing.py` (the core).

## The skewed beams' nodes
SA-10 gives no strings for the nodes of the west and east floors: they are **where straight diagonals cross the column lines**, which the sheet shows (checked on the scan at 3x, each within 0.5 ft) and
Book 5's details bear out (a diagonal's two halves carry the two hands of one detail).  The straight lines:

| Line | Numbers (west; the others are its mirrors) |
|---|---|
| 103 - WL at 451's line | 7006, 7004, 7235 |
| 457 - the same point | 7236, 7008 |
| 442 - the same point | 7018, 7016, 7013 |
| 436 - WL at 7019 | 7022, 7020 |
| 430 - WL at 7023; 430 - WL at 7031 | 7026, 7024; 7028, 7030 |
| 424 - WL at 7035 | 7032, 7034 |
| 227 - EL at 7162 (its crossing with 7158 is the node of five) | 7152, 7157, 7159 |
| EL at 7149 - that node | 7151, 7155 |
| 7099 at 209's line - 215 (its crossing with 7120 is "162'-2"") | 7119, 7123 |
| 215 - 7140 at 221's line | 7142, 7144 |

Checks: 7120 through 209's centre and 7 1/2" south of 508's (879A) passes the "30'-3"" line at 149'-6 1/2", the sheet's own string, within 0.1 ft; its crossing with 7119 - 7123 falls on "162'-2"" within 0.2 ft.
The balconies' edge girders: strings at 115, 121, 130 (145, 139 the same), straight between them.
7019, 7035, 7167 (48 x 14) run on 442's, 418's, 242's line: 6 1/2" from the centre of 501, 1001, 1008, as 886A draws it.  The 48 x 14s of the WL / EL stand 5" off the centre of 109, 351, 309 (842A).
The "10B15 / 12B16.5 / 5WF16 (-22 1/2")" beams pass under the 16WF diagonals and land between the cantilevers' flanges.
