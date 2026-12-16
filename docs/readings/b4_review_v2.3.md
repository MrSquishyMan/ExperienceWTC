# B4 review (conversation v2.3): what the sheets say against what was built

Working notes, v2.3 (2026-12-15).  Sources read this conversation: Book 6 (WTCI-000021-L pp178 - 229, 200 dpi), Book 5 (WTCI-000016-L,
5-AB1-118 = p123 .. 121 = p126), Book 19 (WTCI-000038-L, 19-AB-912 as sent by the user), Book 20 (WTCI-000040-L), Book 8 (Book8 FULL.pdf:
8-AB4-1 index p79, 8-AB4-9.1 .. 9.3 = pp339 - 341, 8-AB4-10.1 .. 10.9 = pp342 - 350), SA-4 rev 6, SA-3 rev 7, SCA-3 rev 1, SCA-4 rev 2,
A-A-10 rev 14, A-A-11 rev 9, the user's Revit set.  Not relevant to B4: Book 13 (1972-73 alterations, El 310 and up), SCA-142, SCA-143.

## Connections (tools/plans/conn7.py)

How a section is chosen: v2.2.20 picked, at each column end, the section whose A lay nearest the end's distance from the column centre.
The sheets' plans mark which section belongs to which beam (RULES 113).  Read sheet by sheet:

| detail (sheet) | plan says | built | to change |
| --- | --- | --- | --- |
| 701 (207) | X-X: beam beside the box's end face (N); Y-Y: into the long face (W); Y1-Y1: into the end face (S); X1-X1: beside the end face (S) | Y-Y / Y1-Y1 right; X-X / X1-X1 beside beams built with 705's plates | beside beams: 701's own X-X / X1-X1 |
| 702 (208) | X-X beside the end face; Y-Y into the long face; **section a-a: the beam into the end face** (seat PL 8 x 3/4 x 1'-10" on PL 4 x 3/4 x 0'-9", 8 - 1 1/8" A490, web PL 5/16 with 6 - 3/4" A325, shim, top plate) | 4018 / 4022 on X-X | 4018 / 4022 on section a-a; beside beams on 702's X-X |
| 704 (210) | Y-Y the W beam (flange), Y1-Y1 the E beam (flange), Y2-Y2 the N / S beam (web) | Y-Y on all six | 3953 / 3913 Y1-Y1; 3912 / 3979 Y2-Y2 |
| 708 (214) | Y-Y the heavy beam with the 3'-6" tapered plates (18WF85), Y2-Y2 the light one (16WF45), Y1-Y1 the side beam | Y-Y on 4017 / 4013 | 4017 (601), 4013 (901) Y2-Y2 |
| 709 (215) | Z-Z the beams into the end faces, Z1-Z1 into the side face; every beam 6" off the face | Z-Z everywhere, 1/2" off | side-face beams Z1-Z1; all ends 6" off |
| 710 (216) | Z-Z the N / S beams (A **1'-3 3/4"**, B 10"), Z1-Z1 the E / W beams (A 1'-3 1/4", B 1'-0") | Z1-Z1 everywhere; Z-Z's A entered as 1'-3 3/8" | N / S ends Z-Z at 1'-3 3/4" |
| 711A (217) | the S-side beam Z2-Z2 (P 5 1/2 x 3/8, Q 6 1/4 x 3/8, A 1'-8 3/4"?, B 8") | 4010 on Z-Z | 4010 at 606 / 607 Z2-Z2 |
| 712 / 713 / 716 / 718 X-X | the beam beside the face: P 2 PLs 7 x 5/8, Q 10 (10 1/2) x 5/8 x 1'-4" (1'-2"), R 6 1/2 (8) x 5/8, L 3 - 1" A325 | 705's plates | each sheet's X-X |
| 712 (218), col. 603 only | a beam passing the box: PL 14 1/2 x 1/2, L 3 x 3 x 5/16 both sides, 5 - 3/4" A325, PL 18 x 1/2; revision after fabrication, Tower A only: ST15WF54 | not built | **nothing at B4**: Book 5 gives 712 to 3921 (30WF108, 712 / 707, remark 3 "Det. 712 rev. after fabrication, Tower A only"), a beam not on SA-4; 3915 passes 603 6" clear with no connection |
| 713 (219) | section a-a: the 30WF108 beside the face (3985 at 903) on PL 10 x 5/8 seat, PL 5/8 stiffener 1'-2" x 7", clip 5/16 | 705's plates | a-a |
| 714 (220) | Y-Y the E beam; section c-c the S beam (3934): tapered PL 3/4 top & bottom with 4 - 1" A490, PL 4 x 3/4 x 0'-8", PL 8/15 x 3/4 x 0'-11 1/4", stiffener PL 3/4 x 8" x 12"; 3954's web on L 3 x 3 x 5/16 | 3934 on 220.1's Y-Y | 3934 c-c |
| 718 (224) | the S beam beside the W face (3984 at 906) on sections a-a / b-b (PL 3/4, 4 - 1" A490 top and seat, stiffener PL 3/4 1'-2" x 6") | Y-Y | a-a / b-b |
| 722 (228) | E beam Z2-Z2 (P 4 x 1/2, B 6") | 3947 Z-Z | Z2-Z2 |
| 723 (229) | N Z-Z (A 1'-5 1/4"), W Z1-Z1, E Z2-Z2 (P 6 x 5/8, B 1'-2"), S Z3-Z3 | 3937 Z3-Z3, 3960 Z1-Z1 | 3937 Z-Z (end 2" further off), 3960 Z2-Z2 |
| 724 (230) | the S beam (3968) on flange plates PL 9 x 3/4 (6 - 1" A490 each flange) bolted to PL 4 x 3/4 x 0'-10" welded top and bottom to the column, PL 7 x 1/2 stiffeners 10"; the W beam (3951) frames into 3968's web (section a-a: L 3 1/2 x 3 1/2 x 7/16, 3 - 1" each leg) | 3968 on Z-Z (Z-Z is the N beam's) | 3968 on the plan's flange plates.  (First read as the two reversed; at 200 dpi and against SA-4, where 3951's line stops on 3968's, the topology built was right.) |
| 719 / 719A (225) | Book 5 remarks 4 / 5: 3910 left and 3911 right take **719A** at Tower A El 264 (adds L 4 x 3 1/2 x 7/16 x 1'-4" and L 3 x 3 x 3/8 x 0'-8") | 719 | 719A |

Also missing: **19-AB-912** (10-7-68, "2 new L's 3 x 3 x 1/2" under the schedule's connection, 3/8 welds, 1" return T & B): 3988 0'-6",
3915 / 3977 0'-10", 3916 0'-9" (its sketch reads "@ 284'-0" level", but Book 5 remark 7 and SA-4's "19-AB-912 R" bubble on 3916 both put it
at El 264).  **SA-4 section Z-Z**: the (+4) members' top of steel 4" over the reference floor line (settles "(+4)"), with 3/4" x 7 5/16"
headed shear anchors @ 12" o.c. through the web, 7 1/2" below the top (WTC 230.00).

Book 6 "Ref. centre line of column" vs the plans' "6"" gaps: A governs (it is the dimension); where the two disagree it is noted.

## Concrete (Book 8, 8-AB4 "Sublevel 3, El 264", never read before)

- 8-AB4-9.1: section A-A through the typical slab: 15", top El 264'-0", "concrete encasement where shown in plan" (2" min. round the
  steel).  9.2 / 9.3: bar details (not modelled).
- 8-AB4-10.1 .. 10.3, 10.6 (sections A - F, M, cut across the exterior wall on SCA-4): the slab runs across the wall to 1'-9" outside
  the exterior column reference line, with a down-stand band 1'-1 1/2" each side of the line round the perimeter steel (#4 @ 11
  stirrups); B-B / D-D: openings beside the wall ("width of opening varies, see plan"); C-C / E-E: the bottom bars hooked at the
  tower's face; M-M: the elevator lobby on the outside of the wall 6" up (El 264'-6", "see JK dwg").  Built until v2.3.2: slab stopped at
  the braces' inner face (102.333).
- 10.4: G-G slab edge at an opening with a curb "where shown in plan"; J-J a 15" concrete strip on a beam at openings; **H-H the beam
  through the slab** (the (+4) members, marked H on SCA-3): top flange above the slab, the bottom flange encased in a down-stand.
- 10.9 (8-5-69): S-S / T-T / U-U / V-V, beams fully encased under the slab, two with pockets "see Arch. Dwgs" - not found on SCA-3 rev 1 /
  SCA-4 rev 2 (both earlier).
- 10.7: Tower B only.  10.8: Q-Q / R-R at a temporary expansion joint (8-JK5-14.1, outside the tower).

## Settled in v2.3.1 (built)

- Every column end's section is now listed in `conn7.PICK` from the plan's marks; an end with a multi-section detail and no entry stops the
  generator.  Where the sheet's A does not fit the column as built (704 Y2-Y2 3'-2 1/4", 708's 2'-2 1/2") the end stays 1/2" off the face
  and the generator says so.
- 709's ends 6" off the face (the plan's dimension); their top clips' flat leg spans the gap ("clip angle or plate (see plan)").
- 702 a-a (4018, 4022), 714 c-c (3934), 716 a-a (3981), 718 a-a / b-b (3984), 724's flange plates (3968) built as the sheets draw them.
- The rows beside the box columns on their own sheets' plates (`conn7.ROW` / `ROWSEC`: 701 X-X / X1-X1, 702 X-X and the plan's row,
  707, 712 / 713 / 716 / 718 X-X, 713 a-a, 719, 720); plates stop at the column's face; the 2 PLs P clear of the bolt rows.
- 19-AB-912's angles under 3988 (right), 3977 (both), 3916 (both).  Not built, and why: 3915's left end frames into 3954, an 18WF45,
  whose web ends above where the angles would go (nothing to weld them to); 3915's right end hangs from 707's PL 1 1/4, which draws no
  schedule angles to add under.
- 719A (Book 5 remarks 4 / 5, 3910 / 3911 at 1006): the extra angles (L 4 x 3 1/2 x 7/16 x 1'-4", L 3 x 3 x 3/8 x 0'-8") need a closer
  reading of where 3984 meets the box; left for v2.3.3.
- 715 at 605: the sheet's plan reads as 3929 framing into 3936's web, SA-4 as 3936 stopping on 3929 (as built, the user's v2.2.21 rule).
  Left as built; listed for the user.

## Settled in v2.3.2 (built: the concrete, `tools/plans/b4_concrete.py`)

- **The band over the wall** (10.1 A-A, B-B): the slab runs on over the wall to 1'-9" outside the reference line (|x|, |z| = 105.333)
  between the corner columns, cast through the braces' plates (the braces stay in it, as poured) and tight round the columns.  Under it,
  between the F strut's face plates (inner faces 102.45875 / 104.70825), the concrete from the stems' top (El 262'-1 3/8") up, and over
  the plates' tops (El 262'-7", 2" under the slab) from outer face to outer face.  A-A draws the plates' tops at the slab's underside: the
  2" between is the strut as built (its own sheet), filled.  B-B: an opening's outer edge 1'-7" from the line (102.0).
- **The corners** (the user, on v2.3.2, built v2.3.3: "i would imagine it does, and just meets at a 90deg angle"): the band goes on round each corner,
  its two outer edges meeting square at |x| = |z| = 105.333, over the chamfer; the corner channel (its top flange 1" up into the slab)
  cast in.  No sheet we have draws the corner's outer edge.
- **H-H** at all eight (+4) members (3915, 3916, 3922, 3977, 3981, 3984, 3985, 3988; "H" at each on SCA-3): the bottom flange encased
  2" round (ASSUMED: 8-AB4-8.1 / 8.2's casing rule; H-H draws no figure), the down-stand stopping on the crossing member's.  The slab
  stays round the web, the top flange 4" over the floor.
- **G-G curbs**: SCA-4's "6" Curb El +0'-8"" notes point at both A/C plenums (north and west edges read; the curb's two lines 6" apart
  drawn on all four sides): a 6" curb, top 8" over the floor, round each plenum, cast tight to the columns it meets.  No other curb
  is noted on SCA-3 / SCA-4.
- **The corridor's north end at El 264'-6"** (the user): a 6" topping (ASSUMED) on the ramp's lines, from its top to the band over the
  wall (1'-7" in from the line, where M-M draws the lobby's step).  The elevator lobby beyond the wall (M-M) is subgrade, not the Tower A
  contract (the user, on v2.3.2: skipped in v2.3.3; likely why M-M's mark is not on SCA-4).
- **J-J**: the strips between openings (1003 / 1004's 8" strip) are the slab, full depth.
- **The openings, read again**: every wall opening from its string (inner edge) and B-B (outer edge 102.0); three shafts that had been
  left out (east of 501, 502 and 1001, SCA-3: "164'-8"", "144'-1"", "146'-2""); the plenums from "194'-2"" and their curb lines; the
  small ones at 805, 1003 / 1004, 1005 and 508 measured off the columns drawn beside them (SCA-3 sits 3" - 6" off the fit locally, so
  each is read relative to its column, not to the fit).  Checked by overlaying the built openings on both scans.
- **Moved to v2.3.4 (steel)**: SA-4 Z-Z's headed anchors on the (+4) webs and Book 5's studs (both inside the slab).

## Settled in v2.3.4 (built)

- **715 at 605** (6-AB1-221, read again at 200 dpi in all its views): the plan frames 3936 (from the S) into 3929's web (section b-b's
  L 3 x 3 x 3/8, 4 - 3/4" A325), as SA-4 and the model have it; v2.3.1 reported it backwards.  What the sheet adds: 3929's end at 605's
  W face has no Z mark: b-b draws its seat PL 7 x 1/2 on a PL 7 x 1/2 stiffener 10" deep (3/8 welds), the plan its top clip
  L 6 x 3 1/2 x 3/8 x 0'-6" with 2 - 1" A325 (3" apart along the beam, 2" N of the web).  3936 passes beside 605's W face and is held
  by it: a-a's seat PL 8 1/2 x 1/2 (7" out) on a PL 1/2 stiffener 10" deep, and the plan's top clip with 2 - 1" A325 (drawn over the
  web's line: placed on the flange's E half, 3" from the face), both ending at 605's S face.
- **Z-Z anchors:** 198 of 3/4" x 7 5/16" headed shear anchors @ 12", one each side of the (+4) webs, 7 1/2" under the top of steel;
  stations centred on each member (ASSUMED); 7 left out where a connection, a beam or a column stands.
- **5355 / its hanger / 5161** on "201'-3"" (z -97.67), both plans' string (the user).

## 719A at 1006 (6-AB1-225, the clouded revision of 10-7-68): built in v2.3.6 but the L 3 x 3 (below the first reading, the built one)

- The plan is drawn turned 180 degrees (up = S, right = W): the box column above the row (3911 / 3910 along its N face), the beam from
  below = 3984 (24WF68, (+4)) coming from the N into the row by 1006's W plate.
- Section b-b (looking along x): 3984 in elevation over the row's cross-section (the BU 16 x 6 with PL 1/2 stiffeners), seated on
  PL 9" / 7" x 5/8 x 1'-3" on the row's top; **L 4 x 3 1/2 x 7/16 x 1'-4" "Dtl 719A only"**, standing on that plate against 1006's N face
  beside 3984's web, welded 3/8 with 2" returns top and bottom.
- Plan: **L 3 x 3 x 3/8 x 0'-8" "Use in detail 719A only"** at the corner between 1006's W plate and 3984's end.
- To do: place both against the model's 3984 end (z 37.98, coped 20 1/2" over the row) and the row's seat, and check how 3910's
  remark 4 (719A at its left support, east of the column) is drawn: the sheet shows one 719A arrangement.

## Skipped (the user, v2.3.7): SA-4 section X-X's two beams by 508

- Strings "41'-8"" / "40'-0"" (x 61.917 / 63.583), N-S between 4006 and 3920, each with an angle drawn on its W side; section X-X: two
  small WF beams, L 5 x 3 x 3/8 between their top flanges, 5/16 welds 3" long; no size and no reference on SA-4 (the user has seen
  similar details in the books).  Book 6's index (_Drawing Book Index) lists sheet numbers only; the next step is a page-by-page look
  through 6-AB2 (WTCI-000022-L) for the same detail.

### Built in v2.3.6 (b-b read again at 200 dpi)

- b-b looks E (N on the left): 3984 comes over the row (BU 16 x 6 with PL 1/2 stiffeners each side) with its **bottom coped**: the
  full section stops 10" back from its end; its web bears on **PL 9 x 5/8** (the "10"" plate) on **PL 9"/7" x 5/8 x 1'-3"** on the
  row's top flange, the bolts drawn through both plates and the flange in two lines.  Its end comes to 1" off 1006's N face line,
  2 1/2" W of the column's W face (the plan agrees: the beam's E flange tip 1.9" over the column's W plate).
- **719A's L 4 x 3 1/2 x 7/16 x 1'-4"** stands S of 3984's end on the plate: its 4" leg flat on 1006's W face (3/8 welds, 2" returns
  top and bottom), its 3 1/2" leg across the beam's end, the web welded to it (the 3/8 weld at the end).  The earlier reading (on the
  N face, beside the web) is replaced.
- The lower plate's taper (9" to 7") is on its E edge, clearing 1006's W face; its E edge 1/8" W of 719 a-a's top plate.
- **Held:** the plan's **L 3 x 3 x 3/8 x 0'-8" "Use in detail 719A only"**: in plan it runs 8" along z across 1006's N face line, from
  the column's W face 3 3/4" W past the web's line, so it cannot be at the web's height; the plan draws it solid (seen from above), so
  it may be a clip on 3984's top flange welded to the column, but no view gives its height: asked.
- Assumed: the bolts' count and size (4 - 3/4" A325).

## Settled in v2.3.7 (built)

- **719A's L 3 x 3 x 3/8 x 0'-8"** (the user: "that sounds good"): a clip on 3984's top flange, its flat leg from 1006's W face 3" W,
  its up leg welded to the column's W face, 8" along the beam as the plan draws it.
- **Book 5's studs:** 5-AB1's count and size per beam ("NO. SIZE": 3/4 X 3); 5-AB2-24 beam type 700: "All shear studs shall be
  installed on PL 1 only" (studs drawn two across the plate); 5-AB3-1 (index, notes: AISI C1015 / C1017 / C1020, ASTM A108; welded at
  2000 A min.; 6-AB8 for the perimeter core beams); 5-AB3-2 typical details: one row for W <= 9", two rows at W/4 from the edges for
  W > 9"; at a connection the first stud 3" max past its end; 5-AB3-3 placement A, "typical for all studs unless otherwise noted",
  evenly between the connections' clearances.  Built: 11,630 (100 left out where a connection, column, crossing beam or opening
  stands); a beam with studs and no PL 1 (3911's 48) carries them on its top flange, 9" in from its ends (ASSUMED).
- Not built: 5-AB2-24's PL 1 bolts ("3/4" A325 in 1 1/4" holes ... number of bolts = 1.75 times number of studs"), about 20,000 under
  the slab; their places are not drawn.

## v2.4.8: 715 at 605 read again (300 dpi)
- 6-AB1-221's plan draws 3929 (from the W) to 605's W face, its flanges dashed under the clip to the face; v2.3.4 had taken Z-Z's
  A 0'-9 1/4" for b-b (the plan gives none), which stopped the beam 2 1/4" off the face and left the clip's outer bolt 1/4" past the
  beam's end (the bolt grip check).  Now no A: the end 1/2" off the face (as every face connection without one).
- The plan's dimensions by the clip read "3"" and "2 3/4"", i.e. bolts 2 3/4" and 5 3/4" from the face; with the clip's 6" leg on the
  flange the outer bolt would stand 1/4" from the toe, and its head over PL 1's end.  Built at v2.3.4's 2" / 5"; ASKED (HANDOFF §7).
