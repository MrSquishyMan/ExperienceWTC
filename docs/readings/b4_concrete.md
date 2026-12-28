# B4 (sub-level 3) concrete, v2.2.21 (round 3 of 3)

The user (v2.2.21): *"the plans don't have the same stuff around each beam so i assume B4 didn't have encasements, just the 15" slab
(t.o.s at el. 264'-0) -- notice the ramp from 264 to 264'-6" at the north end of the core hallway. its concrete so include the ramp.
no other arch stuff though."*  And on the ramp: *"a 6" rise over 12 ft ... the width of the corridor between the 6" CMU walls. there's
also 2" tiling on the CMU wall but that wouldn't affect the concrete ramp."*

Built by `tools/plans/b4_concrete.py` -> `data/tower_a/b4_concrete.json` -> `src/building/concrete.ts` (`buildConcrete(w, 'B4')`).

- **Slab:** 15", top El 264'-0" (SCA-4 note 1: 15" stone concrete, f'c 4000 psi), its underside on the beams' tops (SA-4 note 1: 15"
  under the reference floor line; RULES 62).  ~~No casings (none drawn)~~ (wrong, see v2.20.3 below).  It runs to the perimeter wall's braces (|x|, |z| = 102.333)
  and is cut tight round every column, brace and corner strut that passes through it (read off the built site:
  `tools/plans/dump_solids.ts`).  The heavy core members marked "(+4)" (the elevator pit's buffer steel, A-A-11: "top of buffer
  support steel") stand 4" over the floor; the slab is cast round them, as round the connections over the top flanges.
- **SCA-3's 13" slab, 2" down** ("13" sl., #5 @ 11" T&B", "(-2)"): "128'-8"" to 3965, "85'-6 3/8"" to 3991 (south core).
- **Openings:** every crossed box on SCA-3 (core) and SCA-4 (the floor), 47 in all, each listed with its source in
  `b4_concrete.json` `openings`: the steam / pipe / A/C shafts in the core's north and south rows and its four corners, elevator FE #20's
  pit by 704 (A-A-11), the shaft between 3945 and 3990, stair J-4 (the north-east stair), the two plenum openings west of the core,
  the openings along the four walls.  Edges from the dimension strings where the sheet gives them; the rest scaled off the
  registered scans (about +-3"), noted "scaled".  The pipe shaft west of 504 is slabbed over (A-A-11: "slab over after pipes are in
  place").
- **Ramp (A-A-10, the user's crops A / B):** in the corridor north of the core, between its 6" CMU walls (x -3.21 .. 2.58, scaled),
  6" over 12'-0", El 264'-0" at z -82.33 rising north to El 264'-6" at the corridor's north end (z -94.33) where the sheet writes
  "EL 264'-6"".  A concrete wedge on the slab.

**Open / ASK:** the floor beyond the ramp's top (the elevator lobby band A-A-10 marks El 264'-6") is left at the slab (no other
architecture, per the user); the 6" curbs SCA-4 draws round the plenum openings ("6" curb El 10'-8"") are not built; the two
unsized members of SA-4's section X-X (two small beams with an L 5 x 3 x 3/8 between them, between 4006 and 3920 west of 508, under
the pipe shaft's narrow concrete strips) are not built: their size is not on SA-4.

**v2.5.10 (the user, with M-R-3 rev 1, "Refrigeration plant operating level plan, El 257'-0""):** "half way between 345 and 342 is
where the slab stops. everything east is the ref. plant."  The plant, several floors tall, stands against Tower A's south wall east of
x -45 (345 at x -50, 342 at x -40); west of it the RP switchgear level (Power Centers 4 – 7, "Fin. Fl. El. 264'-0"").  East of x -45 the
slab now stops on the wall columns' outer plates (104.812) instead of 1'-9" past the line; west of it unchanged.  The user also asked
for the "(+6")" rooms by the corridor's north end ("same for b4"): SCA-4 / A-A-10 needed again to place them.

## v2.20.3: the casings (the user, 2026-12-28, with SCA-3 rev 1 and SCA-4 rev 2)

*"you definitely missed some of the encasements on B4.... a large majority of the framign was not, but around the plenums / FAI shafts, stairs in the core, and maybe a couple others are not encased as they should be, and
its caused you to put walls in the webbing of tons of beams which is not allowed."*  Missed since v2.2.21: 8-AB4-9.1's section A-A says "concrete encasement **where shown in plan**", and the plan was never searched for it.

| where | beams | on what |
| --- | --- | --- |
| Stair 3 | 3945, 3968 (806 to 3974), 3960, 3990, 3974 | SCA-3: a dashed line round the stair, sections "A 8-AB1-5" and "J 8-AB3-2" |
| Stair J-4 | 5160, 5161, 5168 | SCA-4: the same dashed line and marks |
| both A.C. shafts by the plenums | 5353, 5269, 5338, 5365, 3999, 3924, 3952, 4017 / 4013, 4016 / 4014 to the shaft's south / north wall | the user; 8-AB4-10.9 (8-5-69) S-S: the beam at an opening's edge encased; A-A-9 A/9 - C/9: the edge beam's casing as wide as the 1'-0" wall under it (5338 and 5365 stand in the middle of theirs) |

**Two sheets disagree there:** SCA-3 / SCA-4 as we have them (last revision 1-17-69) mark the shafts' beams G and J, and 8-AB4-10.4 draws G-G and J-J on *bare* beams; 8-AB4-10.9 is dated 8-5-69 and its marks S, T, U, V stand on neither plan: a later
revision of the plans must have had them.  The user's word and the later sheet are followed.

- **Size:** 2" round the steel ("2" unless noted", "2" min."), out to the wall's face or the opening's edge where that is within some inches (RULES 174); up to the slab.
- **Stair openings on their strings:** Stair 3 "88'-1"", "108'-1 1/2"", "92'-11"", its east side the wall's face (E 78'-2"); Stair J-4's east side "14'-1"" (they had been scaled, up to 5" back of the walls).
- **Not cased:** 3950 (F.E. 50's south), 3998 (the closet by 804), 3942 / 3943 / 3947 (F.E. 50's other sides): no dashed line and no mark on SCA-3.  The block along 3950 and 3998 now goes up beside the flange.  **ASK**, if the user knows them cased.
- **B5's walls** under all this were cut anew by `tools/plans/web_clear.py`: 843 pieces of block taken out from between flanges, 971 where a wall or a column's block crosses a beam now grout.
