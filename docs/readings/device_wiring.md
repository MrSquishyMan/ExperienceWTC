# Every electrical thing below B1 and its line (v2.22.12)

The user: "you still have ... several electrical things like FA stations and LCal switches that are not wired to anything.. I know you don't have plans for everything yet but they at least need something."

**The count:** `tools/plans/fed_graph.ts` joins pieces that touch; a conduit joins only what its two ends go into, never what it passes. Each kind of thing must come to its own kind of source (its table `KIND`): lights, signs, switches, receptacles to a panel; lock-outs to their control centre; stations and speakers to the communication riser; disconnects and landing devices to what goes on through B1's floor or to the elevator's controller. `tools/plans/fed_check.ts` is the suite's section `wired` (argument `all`: the table by floor). Ends of conduits that meet nothing count too.

**The lines:** `tools/plans/device_ways.ts` finds what has none (it builds the site without its own work) and writes `data/tower_a/device_ways.json`; `src/building/device_ways.ts` draws it. `ONLY=b4,b3` lays those levels alone and leaves the others' lines; `ADD='<regex of names>'` with it lays only those lines and keeps all others to the letter. Run it after the other wires' generators and after anything that moves a light, a device, a duct or a wall.

| thing | from a sheet | ASSUMED |
|---|---|---|
| corridor, toilet, pit, closet lights; switches; receptacles | circuit and panel: E-A-2, E-A-4, E-A-5, E-A-6 | the way: cast in the slab over them, 4" boxes, whips |
| stair lights and exit signs | STAIR-3, STAIR-J4, STAIR-K1; "stair and exit lighting" ERPCSL2A-18, 20, 22 (E-A-115) | which of the three; the way |
| break-glass stations, speakers | "to C.P.B." (E-A-4 to E-A-6, E-A-98) | box, height of the line, the way |
| T-S3-1, T-S2-2, T-S2-1, T-S1-1 | units 6C, 6E, 6D, 7A of MCC-MN-S5 (M-A-150 rev 3) | the way: B4's slab, then up in the block |
| F-LCAL-9, -11, -12, F-LCAL | "load center LCAL in 294 substation SS-PA" (E-A-6) | size and way, up into B1's slab |
| fan casings' lights on B6, FD hoods | circuits RPC, LPC (E-A-2, E-A-3) | the way |
| smoke detectors 006-042, -043, -045 to -047 | the loop (WTC-861.082 E-3) | where each joins it |
| riser A's flow alarm | terminal strip cabinet (NIST NCSTAR 1-4C, 3.5) | by riser B's cabinet |
| NTC-X4's three conduits | "up" (WTC-861.082 E-3) | straight on through B2 |
| F.E. 50's and F.E. 5's buttons, lanterns, indicators | the devices (A-AB-240, the survey, the stills) | all their wiring: boxes, 1/2" and 3/4" conduits, F.E. 50's 3 x 4 trough, F.E. 5's pull box |

**What no line goes through** (`tools/plans/closed_space.ts`, and the router's own rules):
- steel, ducts, pipes, other lines: never, an elbow's own curve (4 1/2" radius) included; through a wall only square; no line meets itself
- the swing of every leaf (doors, access doors of fan casings and ducts, cabinets' and panels' doors) and every elevator's hoistway and pit up to B1's floor; only an elevator's own lines and its own pit light's are in its hoistway, along the wall
- a walker's way: under 6'-7" over a stair's tread or landing or B5's floor, unless along a wall

**Where a limit gives way** (so that it is known, and not taken for a sheet's reading):
- the search asks six times, each time farther and with more boxes to go to; only at the last does it take a stretch lower than that.  What is so at the end: on B2 the line of the pit light at 56, -24 comes out of the hoistway's wall 6'-6" over the floor, as high as the ducts beside it, and goes 4 ft along under them before it turns up; on B4 the same for 1 1/2 ft at the pit lights at -10, 24 and -14, -24; in B5's low rooms (floor El 255.5, 7'-1" high) the drops of 1/2 to 1 1/2 ft from the slab to a light or a pull box, and 2.8 ft at the light at 37, -35
- B6: the switches RPC-8 (87, -56) and RPC-7 (28, 62) have 1 to 1 3/4 ft at their own height (El 246.6) along the casing, past a rib or an access door; RPC-10 (21, -66) and RPC-13 (-26, -70) are laid by hand, up and over their casing's roof
- up to six lighting circuits share one conduit where a line goes to the next box and not to the panel (`<= 6`)
- a light's own box and its last 1 1/2 ft count as the light, not as a line in the way
- the ceiling's edge angle is notched for a conduit that goes up along the wall (qa/embed.ts)

**Left as it is:** the empty telephone conduit to telephone closet N.W. ends open in the closet, as E-A-6 says ("1-3" empty telephone conduit").
