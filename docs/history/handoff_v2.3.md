# HANDOFF log, conversation v2.3 (moved word for word from HANDOFF.md §8 at the v2.3.4 handoff)

- **v2.3.3 (2026-12-16): the user's answers on v2.3.2.**  The band over the wall now goes on round each corner, its edges meeting
  square (it had stopped at the corner channel); the 264'-6" topping stops at the tower's side of the wall (the elevator lobby beyond is
  subgrade, not the Tower A contract).

- **v2.3.2 (2026-12-16): B4's concrete, from Book 8's sublevel-3 sections.**  The slab over the perimeter wall to 1'-9" outside the
  reference line (10.1 A-A), filled between the F strut's face plates down to the stems and over their tops, the corners inside the
  corner channels (square round them since v2.3.3); H-H down-stands under the eight (+4) members; the plenums' 6" curbs (El +0'-8"); the corridor's north end and the lobby over the wall at
  El 264'-6" (the lobby dropped in v2.3.3); every opening read again (three shafts east of 501 / 502 / 1001 had been left out; the
  wall openings from their strings, outer edges 1'-7" from the line, B-B).  The slab is now cut round each column's own footprint in
  the band (`tools/plans/band_dump.ts`, exact, not diagonal boxes) and cast through the braces and corner channels (embedded).
  `joint_sheet.py` ARCH=1 draws the concrete too.

- **v2.3.1 (2026-12-16): B4's connections, sheet by sheet.**  Book 6 read again at 200 dpi against `conn7.py`: the section at each column
  is now taken from the plan's marks (`PICK`, every end listed) instead of the nearest A (wrong at 704, 708, 709, 710, 711A, 722, 723,
  702); 710 Z-Z's A 1'-3 3/4"; 709's beams 6" off the face, the clips spanning the gap; 702 a-a's seat for 4018 / 4022; 714 c-c, 716 a-a,
  718 a-a / b-b, 724's flange plates; the rows beside the boxes on their own sheets' plates (24 ends were on 705's); 19-AB-912's angles.
  Tools: `tools/plans/joint_dump.ts` + `joint_sheet.py` (contact sheets of every joint, RULES 115), `steel_check.ts` (the overlap and
  floating checks on the site, every pair listed, in 4 minutes).  Book 8's sublevel-3 sheets found (for v2.3.2).

- **v2.2.21 handoff (2026-12-15):** CHANGES.md's v2.2 section; this file cut from 153 KB to its current state, queue and open questions,
  the round-by-round sections and log moved word for word to `docs/history/`; a reading guide at the top of RULES.md.  The user set
  v2.3 (B4 checked again) and v2.4 (MEP for B5 / B6).
