# v2.12.6: every steel joint, every casing's joints, every curb

The work order: "Comprehensive check of ALL steel joints (check individually) and then concrete encasements + joints (each individually for smoothness/alignment of edges where applicable)"; the user, 2026-12-22: "make sure connectors are on the correct side of the beams and columns" (all levels) and "add a comprehensive curb review".

## Connectors, all levels (`tools/plans/connector_check.ts`, `connector_sheet.py`)
Each leg and bolt of a joint must lie on steel of both members.  What it found, by its detail sheet:
- **268A, the intermediate level (the user's picture):** 6-AB1-73 a-a: the outer channels stand with their backs flush with the cross piece's end, their angles INSIDE, back along the piece's web; built until then outside, in the air.
- **A column's recess, all levels:** a core column's plate stands 1 1/2" in between its two side plates (3-A1).  Angles and plates of the ends on that face stopped at the side plates' edges; they now go in to the plate behind (`recess()` in `src/building/framing.ts`), each leg cut to the longest stretch that goes all the way in.
- **6-AB1-234 (B4's columns 709 ...):** its A runs to the bolts' NEAREST row, not to the beam's end; B4's beams at the box columns stood 2" - 7 1/2" short.
- **348A / B, 349A on B3 (6-AB1-155 / 156):** the beams along the column's face run on before its side plates to the web of the beam between, on one angle T, plates V and R: 15 ends.
- **343A, 357A, 323A, 528A, 283J:** single corrections by their sections.  **430A on Floor 7:** one flange bolt 1/2" along, off the floor beam's angles.
- Left as drawn: 370A's four top angles on B3 reach about 1.2" of the flange (as its dimensions give); 372A's erection bolts.

## Floors 7 and 8, joint by joint
About 1,880 beam ends in their distinct kinds, and every joint not at a beam's end (wall seats, dampers, trusses, shear plates, louvre posts, pipe posts, hangers), looked at in contact sheets.  No fault but 430A's bolt.

## Concrete, all levels (`tools/plans/concrete_joints.py`)
Finds jogs under 1.6", slots, and tops / undersides a little apart between pieces that touch.
- **On to the columns:** slabs, casings and curbs stopped at a column's outline, its recess (or up to 2" beside a flange) open behind; an interior column's flanges the same, 8" deep to the web.  Now filled on every level by `castToColumns` in `src/building/concrete.ts`, as wide and high as the concrete before it; a side in the plane of a plate's edge stands 1/32" back (RULES 125).
- **Flush:** 32 pieces on B5, B3, B2, B1 and F1 (`FLUSH` in `tools/plans/joints.py`): the narrower of two casings as wide as its neighbour.  Under B5's three hangers the pipe's hole ran out of the casing's underside: closed.
- **Floor 8:** the 500 / 600 / 900 / 1000 lines' casings run on under the ring's to its outer face (their beams end 1/2" inside the column's side, bare before); the nine 12WF31 and 4396 on the 800 line cased to 2" past their ends (detail 516 puts the end 5 1/2" past the post, 1 7/8" outside SCA-19's 95'-10 1/2"); undersides less than 3/4" apart level at the deeper one.
- Left: Floor 8 (E 116'-8 1/2", S 99'-11"): a 1" step where the 9" casing C meets the 8" casing D (by the strings); casings that cross at different depths.

## Curbs, Floors 7 and 8
Every curb's width, height and both ends listed, and the curbs laid over SCA-17 (core, registered on the columns).  All lie on their lines; every end meets a curb, a column, a pad or a wall, or stops where the sheet stops it (the corridor's lines past the girders).  By the sheets the corner curbs are 8" lower than the wall's curb (+1'-1" against +1'-9", 8-AB2-10.5 / 10.1): a step, not a fault.  The curbs of A-A-32 and A-A-34 were laid over and read in v2.12.4b and are unchanged.
