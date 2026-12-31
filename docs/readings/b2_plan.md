# B2 (Sub-level 1, El 284'-0"): the plan of v2.22

Readings: `b2_architecture.md` (walls, doors, finishes), `b2_concrete.md`, `b2_framing.md`, `b2_audit.md` (made with v2.21), `b2_sources.md` (every sheet of the level); `b2_mep.md` grows with its rounds.

## What is built and what is not
- **Built:** the base building of A-A-14 rev 18 / A-A-15 rev 12; corridors #1 - #5 of T-A-A-284 rev 15 with every wall that makes them; the restrooms with their fixtures; WTC-499.18's control panel ("Big Blue"); the 1993 memorial by 333 / 330 / 327; what the later contracts changed (WTC-510 sprinklers "as installed" 1975).
- **Not built:** tenants' rooms (corridors #6 and #7, offices, shops, showers, kitchen unit, lockers, furniture); everything of the sub-grade contract outside the tower's walls but the lobby of J-1 - J-3, Stair J-4's vestibule door and the plenums' west parts as far as they stand on B3; "HOLD" piping of P-A-7 rev 6; the iron stair by 1109.
- **The user's words read:** "the pump room in the NW corner" is the northeast pump room (no sheet has one in the northwest); "419.18" is WTC-499.18.

## "Big Blue"
WTC-499.18's E-1 (functional diagram, 1990): "Remote Central Control Panel (CXL)" with video display terminal, printer and modem, drawn between level B-1 and level B-2; 1 - 1 1/2" conduit "in A.C. pipe shaft (Floors B2 thru 7)", one on to the Tower B side.  The room: B2-105, the electrical shop (the user's own memory: "in the north half at the electrical shop");
the plan of 2002 draws a long narrow box "CONTROL PANEL" there by column 507: E 54'-7" to 45'-5", N 147'-9" to 149'-3", its back to the core's north wall.  The film of 1996 (B. Levin's tour) and a photograph after the bombing show it: blue-gray sheet-metal cabinets, floor to about 7'-0", five or six leaves with lever handles, rows of square
lamps in red bezels (green, green, white, blue), black engraved labels ("1 WTC & SUBGRADE NORTH", "1 WTC 7 MECH ROOM", "75 MECH ROOM", "2 WTC & SUBGRADE SOUTH", "SUBGRADE SOUTH B1 THRU B6"), "SMOKE PURGE" with five key switches on a brass plate, the notice "RUN LOBBY FANS 24 HRS A DAY".  Place, length and depth after the plan of 2002, the rest after the pictures (ASSUMED).

## The rounds
| Round | Work | Sheets | Traps |
|---|---|---|---|
| 22.1 | walls, doors, floors, ceilings, finishes | A-A-14, -15, -18, -4, -6; T-A-A-284; the slab's openings | height limits in `src/gen/mep.ts`, `src/gen/openings.ts`, `src/building/ribs.ts`; ramps +0'-6"; pump room 2" down; depressed corridor slabs; no wall between a beam's flanges; plenum guard rails; yellow tile |
| 22.2 | fireproofing, signs, railings, gratings, curbs, memorial | B3's makers; `reentry.json`; figures 43 - 45 | the placard's text is unknown: no invented words |
| 22.3 | ducts, grilles, chilled and condenser piping | M-A-11 rev 7 | the ceiling is full: 35 x 12 kitchen exhaust in magnesia block, telephone and power banks; T-S2-2's belt guard under B2's slab; PATH's exhaust |
| 22.4 | plumbing, standpipes, sprinklers | P-A-7 rev 7 with details 2 - 4; **SP-5 rev 7 and SP-6 rev 8 (PA437723 / 24, "as installed" 2-12-75)**, SP-J-14 rev 2 | B3's risers must meet the fixtures; Detail 1: the 3" main goes over the plumbers' lines by 501 |
| 22.5 | power, light, fire alarm, "Big Blue" | E-A-6 rev 1, E-A-9 (lines), WTC-499.18 | conduit banks under B1's slab in their envelope; "no inserts in depressed slabs" |
| 22.6 | elevators | L-A sheets, A-AB-240, A-J-28, L-J-1 / 2 | F.E. 50: opening 4'-6" x 7'-6", sill J, jamb A 11 1/4", head G; F.E. 5 at El 284 (open to the south); J-1 - J-3's lobby; the shuttles' counterweights and buffers up to B2; F.E. 48 - 49 |
| 22.7 | everything looked at | | over 90 standpoints and every shaft |
| 22.8 | every wall, string, material, light, loose end checked | | thin skins, gaps, conduits, closers and locks |
| 22.9 | Unreal, photographs, tests, package | | Lumen store under 60 M of 64 M; page under 65 MB |

## Taken over from the user's 61 corrections of B3
Closers only at stairs, restrooms, plenums and the first door from a corridor; pits, plenums, shaft doors and single mechanical rooms start locked; louvers in every restroom door; black elevator doors; mop, bucket and broom in every janitor's closet; path signs and floor numbers at F.E. 50's and J-1 - J-3's lobbies; pipes clear of columns; every hanger, conduit and pipe from
something to something; extinguishers at every stair landing; storage and work rooms bare block; no board or stand-in at an opening to what is not built.
