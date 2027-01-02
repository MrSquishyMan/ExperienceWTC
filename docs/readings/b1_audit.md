# B1's structure reviewed again before its walls (v2.23.0)

| What | How | Result |
|---|---|---|
| Steel against SA-7 rev 5 | registered anew on 141 columns (rms 1.7"); all 321 members drawn over the whole sheet and looked at | every heavy line has its member, every member its line; those off their drawn lines are the ones of `b1_framing.md`'s table, on their strings (RULES 111) |
| Ends | `ONLY=B1 end_check.py b1`: 584 | 12 listed, all hold: eight 364B ends on the column's stub (known since B3); 5617, 5619 (two) and 5606 by 348, 336, 324, 312 bear on the struts' 1 1/2" face plates, whose joint lies on the column's line |
| Bolts | `bolt_check`: 4,772 | no head, nut or ply in the air; the edges under 1.12 diameters are those of v2.8.5 (1" bolts at 1.03" to 1.09", as their details draw them) |
| Overlaps, floating steel | `ONLY=B1 CONC=1 RX=':b1:' steel_check` | none, none |
| Bare steel | `ONLY=B1 bare_check` | in the open shafts, the (+4) beams over the pits' zone, and connection plates standing out of the casings into B2's ceiling space (sprayed there, v2.22.12) |
| Concrete against SCA-9, SCA-10 rev 3 | registered anew (47 and 144 columns, rms 1.8" and 2.1"); openings, thickness and curbs drawn over both sheets and looked at | SCA-9: every opening and every step on its line.  SCA-10: the same but for the two places below |
| Openings against B2 and the architect's plans | `b1_architecture.md` H | the same shafts |

**Drawn otherwise than built, and why it stays:**
- *The shaft on the west wall between 436 and 439:* SA-7 and SCA-10 draw it 4'-6" wide, built 1'-6" (x -102.0 to -100.5), on the string "203'-9"".  SCA-6 writes "203'-8"" for the same edge on B3, M-A-12 draws it at 204'-2", A-A-16 within half a foot: the string is right.
- *The small opening by 1107 and the one south of 5597:* on their strings, a foot off where they are drawn.

**Found and put right:** two curbs 4" high left out till now (SS-PA's east doorway, electric closet C's shaft); the one in SS-PA's west doorway stood 11" south of its doorway; the two feeders of LPCSL1A and RPCSL1A came up before closet C's shaft instead of in it.

**For the next run of these checks:** `ONLY=B1` builds the columns and the level alone (seconds instead of minutes).  The fits written in `b1_concrete.py` belong to scans with a wider margin: `--check` with the sheets of the WTC folder wants them fitted anew.
