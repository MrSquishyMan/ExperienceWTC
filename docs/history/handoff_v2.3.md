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

## Log entries v2.3.4 – v2.3.8 (moved from HANDOFF §8 at the v2.4 handoff, word for word)

- **v2.3.8 (2026-12-16): the queue (the user).**  v2.4 checks B6 and B5 again together, as v2.3 did B4; B3 moves to v2.5.  No change
  to the model.

- **v2.3.7 (2026-12-16): B4 finished: Book 5's studs, 719A's L 3 x 3.**  The studs from 5-AB1 (count, 3/4" x 3"), 5-AB2-24 ("on PL 1
  only"), 5-AB3-2 (one row to 9" wide, two rows at W/4 over), 5-AB3-3 placement A (evenly between the connections, the end studs 3"
  in from PL 1's ends; 9" from a plate-less beam's ends, ASSUMED): 11,630 built, 100 left out where something stands.  Site: 265,198
  solids, of which 23,656 are stud and anchor pieces (about 10%); the build 24.2 -> 26.9 MB.  719A's L 3 x 3 x 3/8 x 0'-8" as a clip on
  3984's top flange welded to 1006 (the user).  SA-4 X-X's two beams skipped (the user).  Next conversation: B3.

- **v2.3.6 (2026-12-16): 719 / 719A at 1006** (the user: B4 is finished in this conversation).  6-AB1-225 section b-b read at
  200 dpi: 3984 (24WF68, (+4)) comes over the row with its bottom coped 10" (not framed into the row's web, top-coped 20 1/2", as
  v2.2.21 had it), its web on PL 9 x 5/8 on PL 9"/7" x 5/8 x 1'-3" (tapered clear of 1006's W face) on the row's top, bolted through
  to the row's flange (2 lines drawn; 4 - 3/4" A325 ASSUMED), its end welded to 719A's L 4 x 3 1/2 x 7/16 x 1'-4" on 1006's W face.
  Tapered plates as `conn_parts.poly`.  The plan's L 3 x 3 x 3/8 x 0'-8" added in v2.3.7.

- **v2.3.5 (2026-12-16): the order of work (the user).**  Each discipline is carried up a band of floors before the next: structure
  B6 -> 9th floor, then architecture, then MEP (PROCESS §1, §7 here).  No change to the model.

- **v2.3.4 (2026-12-16): 715 at 605, Z-Z anchors, 5355 on its string; the conversation's handoff.**  715 read again in all its views:
  3936 into 3929's web as built (v2.3.1 had reported it backwards); 3929's own seat and top clip at 605 (section b-b) and 3936's seat
  and clip beside 605 (section a-a, the plan) added.  198 headed shear anchors on the (+4) members' webs (SA-4 Z-Z; studs are a kind
  of steel in `framing.ts`).  5355, its hanger and 5161 on "201'-3"" (z -97.67; B5's slab edge, casing and collar follow).  719A and
  X-X read but not built (§7).  CHANGES.md's v2.3 section; RULES 117 rewritten, 118 – 120 added.  **Browser QA (`qa/run.py`) on
  v2.3.4: all 42 checks ok** (offline 19, build, GPU light engine, menus, rest / wake, photo, GPU = CPU kernel); the site's reference
  views were still sweeping after 35 minutes (SwiftShader) and were not waited for.
