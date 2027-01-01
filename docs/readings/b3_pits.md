# Elevator pits on B3, the shuttles above them, Freight Elevator 5 (v2.21.6)

## Sheets
**L-A-2 rev 2** (pit plans: "part plan sub level no 2", 100 dots to the foot), **L-A-5 rev 2** (composite elevation of PE 24 – 47, 25 dots to the foot), **L-A-14 rev 3** (F.E. 48, 49, 50: sections 17-17, 18-18, 19-19), **L-A-22 rev 2** (the shuttles' sections), L-A-3 rev 2 (the cars), **A-AB-240 rev 6** (entrances), SA-5 rev 5 (the support steel), A-A-12 and A-A-13 (the pits' walls: `b3_architecture.md`).
What is laid out from them, figure by figure: `data/tower_a/b3_pits.json`, `shuttle_pits.json`, `fe50.ts`.

## The ten pits (pit floor El 274'-0"; `src/building/b3_pits.ts`)
| Elevator | car's line of buffers | counterweight's |
|---|---|---|
| PE 36, 41, 42, 47 | E 165'-6", 148'-7", 139'-3", 121'-9" | E 169'-2", 145'-2", 142'-8", 118'-4" |
| PE 35, 30, 29, 24 | E 85'-5", 67'-11", 58'-7", 41'-8" | E 88'-6", 64'-3", 62'-3", 38'-0" |
| F.E. 48 | N 76'-2 1/2", middle E 94'-2 1/2" | N 72'-0 1/2" |
| F.E. 49 | **N 112'-7"**, middle E 111'-11 1/2" | N 108'-2 1/4" |

- The lines are SA-5's support beams (their tops 4" over the floor).  One buffer under the car, one under the counterweight, on one pair of 18" channels: straight for the freight cars, **aslant** for the passenger cars, whose counterweight's buffer stands 1'-4 1/2" farther north.
- Heights off L-A-5: channels El 274.4 – 275.9; the pipes under the buffers to El 279.6, the cylinders to 286.3, the plungers to 292.2; the wheel 2'-5" at its ropes, its axle El 278.1 (v2.21.10: that size at all eight, banks A to D alike: the sheet is one elevation for all of them; at 35, whose buffers stand closest, its plane is turned 18 degrees out of their line instead of the wheel made smaller; F.E. 48's and 49's are on no sheet but as "RR", the up-pull: ASSUMED as wide as from the car's line to the counterweight's, 4'-2" and 4'-5", their planes turned 29 and 27 degrees to stand clear of the buffers, as F.E. 50's).  Everything ends under B2's floor (El 283.3); B2's round takes it on.
- L-A-2 has the passenger pits 4" farther south than A-A-12 (N 106'-3" against 106'-7").  Until v2.22.5 the machinery was set out from the pit's north wall; since v2.22.6 it stands on L-A-2's own line, for the shaft needs it higher up (below: "on up through B2").  The pit's walls stay A-A-12's.
- **Beam 2751 corrected (`b3_framing.py`):** SA-5's string reads **112'-7"**, not 111'-7": L-A-2 has 107'-3" + 5'-4".  The beam, its casing and one sprinkler head of B4 (a foot north) moved with it.
- **The ladders** as L-A-5's composite elevation draws them: the foot 2'-2" from the car's line, some 14" behind the pit's door, the head on the buffer: one steps from the door onto the ladder, nobody walks past it (the game's body neither).  L-A-2's plan has the ladder's face 1'-3" from the car's line (v2.21.9).
- **ASSUMED:** sections and thicknesses, the rails' sizes, the governor's weight and the selector's tape beside the car's rails, the ladders' iron.

## The shuttles through B3 (5, 6, 7, 16, 17; `shuttle_pits.ts`)
L-A-22, scaled: the counterweight's two buffers on the upper row of channels (a collar 1'-1" wide at El 273.7, a cylinder 11" thick to 279.4, a head 1'-6" wide to 280.4, a plunger 6" thick to 284.1); the car's buffer pipes on to 284.4; the ladder on to their head; rails, ropes, tape.
**Their counterweights** never come down to B3: their buffers' plungers end at El 284.1, over B2's floor (283.6), and the weight stops above them.  They are not on B2 either (v2.22.6): with the cars at the lowest floors they serve they hang at the top of their shafts.  On B3 only the ropes under them are to be seen.
The grating at El 274 in 16 / 17's shaft is cut round each, 1/2" clear, banded.  17's ladder stands 2 1/2" west of the car's middle, clear of the grating's east beam.

## Freight elevator 50 at B3 (`fe50.ts`, the table `AT`)
A-AB-240's schedule, "sub-level # 1 & 2 & service level": 4'-6" x 7'-6", **sill J, jamb A** (11 1/4"), **head G**.  Its wall's face N 95'-11 1/2" (`b3_architecture.md`).  Call buttons, lantern, keyhole as at B4; the car stops there.  Rails, ropes, brackets up to B2's floor (v2.22.6: B1's).

## The Freight Elevator 5, by column 708 (the user, 2026-12-30; `fe5.ts`, `fe5_data.py`, section 10b of `b4_walls.py` and `b3_walls.py`)
**Made anew in v2.22.11 (the user's corrections 22 and 33); where the table below differs, this holds:** the hoistway after the survey S-002, fitted to the columns (median 0.7"): clear E 28'-10" - 15'-8", west wall to E 29'-6", opening E 27'-3" - 17'-3", the car (12'-4" wide) in the middle of it with equal returns.  The gate inside is in the film's stills: one leaf, yellow tubes, five uprights, mesh.
Landing doors in two planes, the lower panel next the sill.  One telescoping jack of three stages in the middle of the pit in place of the two beside the car; power unit, valves and gauge `fe5_unit.ts`; its feeder `F-SSPA-FE5` ends inside B1's slab at El 293.8 (x 73.83, z -15.4) for SS-PA.  Machinery, jack, gate's measures and feeder's name ASSUMED.

**On no construction sheet.**  Its places are read off photographs of later plans, fitted to the columns: right within half a foot.
| | read | built |
|---|---|---|
| hoistway, over all | E 15' – 29', N 114' – 124' (lease exhibit El 274, REOA, WTC-581 M-3; B2's sheets the same) | clear E 28'-4" – 15'-8", N 122'-10 7/8" – 114'-3 1/8": between the concrete of beams 5348 and 5705, which stand where its walls do; 8" block |
| B4: its pit | E 15' – 28', N 113' – 122 1/2'; a door to the south at E 23 1/2', one to the north at E 25 1/2' | under the hoistway, both doors |
| B4: machine room | right west of it, E 28' – 41', N 113' – 125'; a door in its south wall by 708 | E 40'-8" – 29'-0", N 123'-9" – 114'-3" (v2.21.10, the user: its north wall under beam 5348, flush with its concrete, 3'-2" from the shaft by 608, on the plan about 2'; before it had stood 4" from it. VS-S5-4's duct passes outside, one register through the wall) |
| B3: lobby | south of it, to N 103 1/2'; a wall on the east with a pair of doors; open to the west | walls E 15'-6" / 15'-0", N 104'-0" / 103'-6"; the pair at N 107'-6" |
| B3: its doors | to the south, about 9' wide | 9'-0" x 8'-0", two panels that part up and down |

- **All its machinery is ASSUMED:** two telescoping jacks standing in the pit beside the car (no plan of B5 or B6 has a casing for a jack under it), rails, two spring buffers, the power unit, controller and switch in the machine room, the oil line.  Its car stands at a floor over B3: it comes with that level, and with it the call button works.
- **What had stood there** (design sheets of 1967 – 68): four lights, sprinklers of B4 and B3, conduits: moved clear or ended at its walls (ASSUMED).
- **Not built (the user):** the lunch room, the lockers, the mail room, the closet west of the lobby.
- **B2 (v2.22.6):** the lease exhibit of El 284 and the REOA plan `IMG_6234`: the same shaft, open to the south: doors as B3's, 9'-0" x 8'-0" clear; two buttons and two lamps, up and down (B3, the lowest floor, has one of each: ASSUMED).  The guides of B3's panels end where B2's begin.

## The ten elevators of B3 on up through B2 (v2.22.6)
L-A-14 / L-A-15 rev 2 and the sections of L-A-22: 24, 29, 30, 35, 36, 41, 42, 47 (passenger), 48, 49 (freight): their pits are B3's; on B2 only the shaft with what passes: the buffers' cylinders (PE to El 286.3 with their head, F.E. 48 to 287.75, F.E. 49 to 286.1), their plungers (292.1; 291.8), rails, brackets, ropes, the ladders to the cylinders' ends.
- **Corrected on B3:** the passenger cars' line stands 4" farther south, on L-A-2's string (N 106'-3" to their north rail): there the concrete of B1's beams 3101 - 3104 ends (N 106'-3 1/8"); until now it was laid out from the pit's north wall (N 106'-7", A-A-12), and the rails would have run into that concrete.
- **Corrected on B3:** F.E. 49's car buffer: its joint at El 278.64 instead of 282.3 (L-A-14, section 18-18).
- **ASSUMED:** the passenger cars' rails a 5 1/2" x 4 1/4" T: a deeper one has no room before the south wall.

## Freight Elevator 50 at B2 (v2.22.6)
As at B3 (A-AB-240, "sub-level # 1 & 2 & service level": sill J, jamb A, head G), its wall's face the same; it stops there: call buttons, lantern, keyhole, "B2" on both jambs, the way-out sign beside it (Stair B, Stair J-4).
