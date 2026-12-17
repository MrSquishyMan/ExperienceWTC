# B4 (sub-level 3) concrete, v2.2.21 (round 3 of 3)

The user (v2.2.21): *"the plans don't have the same stuff around each beam so i assume B4 didn't have encasements, just the 15" slab
(t.o.s at el. 264'-0) -- notice the ramp from 264 to 264'-6" at the north end of the core hallway. its concrete so include the ramp.
no other arch stuff though."*  And on the ramp: *"a 6" rise over 12 ft ... the width of the corridor between the 6" CMU walls. there's
also 2" tiling on the CMU wall but that wouldn't affect the concrete ramp."*

Built by `tools/plans/b4_concrete.py` -> `data/tower_a/b4_concrete.json` -> `src/building/concrete.ts` (`buildConcrete(w, 'B4')`).

- **Slab:** 15", top El 264'-0" (SCA-4 note 1: 15" stone concrete, f'c 4000 psi), its underside on the beams' tops (SA-4 note 1: 15"
  under the reference floor line; RULES 62).  No casings (none drawn).  It runs to the perimeter wall's braces (|x|, |z| = 102.333)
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
