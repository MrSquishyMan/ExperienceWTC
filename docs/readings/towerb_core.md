# Tower B — core columns, core trusses over the PATH tube, interior columns to Floor 1 (v2.0.18)

All transcribed in `tools/plans/towerb_core.py` (-> `data/tower_b/core.json`), built by `src/building/tower_b_core.ts` with the same
plate-by-plate code as Tower A's columns.

## Core column schedule, Drawing Book 3 section 3-B1 (page = sheet + 53; OCR'd, then every row checked by eye)
Rows "274 242" (El 241 - 277) and "1 274" (277 - 313) for every column; each row's PL1 + 2 x PL2 = B (the tool asserts it).
- No pits in Tower B: 703B, 803B are boxes from El 241; 704B rolled 14WF500 / 14WF455.
- 507B and 1007B stop at Floor 1 ("3 1", det A1): carried by PT507 / PT1007. 707B and 806B stop at El 296 ("1 296", det A3): PT707 /
  PT806. 607B and 907B run to the base, split at 286 / 290 ("286 242" + "1 286", "290 242" + "1 290", dets D / C): TT607 / TT907
  run through them.
- 705B is a normal column (types 328 below story 7). (The values themselves: see the tool.)

## Trusses (3-B3-1 index; 2 PT507, 3 TT607, 4 PT707, 5 PT806, 6 TT907, 7 PT1007; 8 notes; 9 .. 14 details A1, A2, A3, B, C, D;
15 section 1-1, 16 section 2-2) and their members (3-B1-49)
Dimension strings on the elevations are taken from the north exterior column reference line (x_A = 103.583 - d), which also checks
the frame: 506 78'-10", 508 37'-10", 606 78'-5", 608 37'-6", 906 79'-5", 1006 78'-11" all fall on Tower A's positions.
| truss | column (d) | posts S / N (d) | apex El | tie El |
|---|---|---|---|---|
| PT507 | 507 57'-11" | 70'-0" / 48'-9" | 310 | 286'-6" |
| TT607 | 607 57'-5" (on the apex since v2.0.20) | 70'-3" / 48'-9" | 310 | 286'-6" |
| PT707 | 707 63'-3" | 70'-6" / 50'-0" | 296 | 286'-6" |
| PT806 | 806 63'-3" | 70'-6" / 50'-0" | 296 | 286'-6" (the sheet reads 285'-6", taken as 286'-6") |
| TT907 | 907 58'-5" (on the apex since v2.0.20) | 71'-3" / 49'-9" | 310 | 290 |
| PT1007 | 1007 57'-11" | 71'-6" / 50'-3" | 310 | 290 |
The truss sheets also put 706 at 89'-10 1/2" and 805 at 89'-0 1/2" (Tower A: 89'-2"): taken.
Members (3-B1-49), B x D, PL1 T1 x W1, PL2 T2: e.g. PT5152B 17 3/4 x 52, 2 5/8 x 11 3/4, 3; the ties 15C50 (15C40 for TT607 / TT907) with
a plate (PT5253B 3 1/16 x 52 ...); posts 20 x D. TT9192B is printed B 17 with W1 13 3/4 and T2 2: the box closes only with W1 13
(taken, ASSUMED). Section 1-1: PL2 the full D at the B ends, PL1 between, 1/2" in. Section 2-2: the plate at mid depth between the
channels' webs; the webs ground for full bearing of the column above and below.
ASSUMED: the joints (details A1 .. D not dimensioned here): diagonals on the column centre line under the column (PT) or at its faces
(TT), on the tie's top, to the posts' outer faces; a 1" bearing plate on each post; the tie from post face to post face, its plate
stopped at the through column's faces.
3-B3-3 / 6 mark the TT posts "temporary column": kept (the user, v2.0.19: not convinced they were removed).
v2.0.20 (the user): the architectural drawings still show the core trusses, so although the structural books call them temporary
they remained, and the "permanent" column the schedule puts through TT607 / TT907 under the apex (rows "286 242" / "290 242",
splices 289 / 293) was never added: the truss takes the column above and carries it to the N / S posts. 607B / 907B now start on
the apex (El 310) with their "1 286" / "1 290" plates; the TT diagonals meet on the centre line and the tie runs through whole,
as on the PT trusses.

## Interior columns to Floor 1, Drawing Book 6 (WTCI-000023-L pp. 149 .. 151)
500B, 509B, 1000B, 1100B .. 1108B, 1200B .. 1208B, 1300B, 1301B (no 1009B, 1209B). 1000B and 1200B .. 1208B, 1300B, 1301B stand on
base 602B with the lower splice "274 243": they start at El 243. 1206B 14WF246, 1207B 14WF314 (AISC 1966 p. 1-12). Positions: Tower
A's turned; 1300B (14WF87 / 61) and 1301B (12WF99 / 65) have no Tower A counterpart: not built until their positions are known.

## Positions
Tower A's (the user's Revit B6 plan) turned with Tower B's frame; on A-B-13 (Sub-level 2 core plan, El 274) rows 500 / 600 agree to
the inch along the long axis, and 708, 807, N707, N806 on both axes. The rotated (east - west) dimension strings on the scans are too
faint to read for every column: the user is asked for the ones still unconfirmed.

## v2.0.18 follow-up (the user's dimension crops of A-B-13)
The user's readings agree with the build: 607 57'-5" / 129'-2", 608 37'-6" / 129'-5 1/2", 606 78'-5", S507 70'-0", N507 48'-9",
508 37'-10" (and 146'-3 1/2" to its face). 506: the plan crop reads 78'-0", 3-B3-2 prints 78'-10" clearly (Tower A's position):
78'-10" kept (the "1" lost in the scan, most likely).
Book 6 p. 152 adds 1308B, 1405B .. 1408B to 1300B / 1301B (rows 1300 / 1400 are Tower B's only): transcribed in the tool (PENDING),
waiting for positions. 1405B stops at B2 ("284 274"); 1308B and 1407B splice at 284 / 264; 1406B's lowest piece is type 216, a 12WF36
with plates 1-3/16" x 16". 14WF193 / 228 from AISC 1966 p. 1-12.

## v2.0.20: interior column positions off the architectural sub-level plans
The user: Tower B's intermediate columns are in a different pattern from Tower A's; sent A-B-12 (rev. 13) and A-B-10 (rev. 7) and
asked for every column's ordinate strings. (A-B-10 arrived four times, byte-identical; no other sheet came.) Read only the columns
and their strings. Long = from the north exterior column reference line (Tower A's x_A = 103.583 - long); E = from the east exterior
column reference line (world x = CX + 103.583 - E). Checks: 500, 509, 1000, 1100, 1109 land on Tower A's positions turned, to 0.01'.
| column | long | E | note |
|---|---|---|---|
| 500 | 193'-7" | 143'-7" | |
| 509 | 13'-7" | 143'-7" | confirmed by the user (v2.0.33) |
| 1000 | 193'-7" | 63'-7" | confirmed by the user (v2.0.33) |
| 1100 .. 1104 | 193'-7", 173'-7", 153'-7", 133'-7", 113'-7" | 176'-2" | |
| 1105 .. 1108 | 93'-7", 73'-7", 43'-7", 33'-7" | 179'-0" | |
| 1109 | 13'-7" | 176'-2" | |
| 1200 | 193'-7" | 43'-7" | |
| 1201 | 173'-9" | 43'-7" | |
| 1202 .. 1205 | 153'-7", 133'-7", 113'-7", 93'-7" | 36'-0" | |
| 1206 | 77'-6" | 38'-6" | confirmed by the user (v2.0.33) |
| 1207 | 44'-6" | 47'-0" | |
| 1208 | 23'-7" | 55'-1" | |
| 1300 | 193'-7" | 19'-6" | |
| 1301 | 173'-9" | 19'-6" | |
| 1308 | 23'-7" | 36'-6" | confirmed by the user (v2.0.33) |
| 1405 | 93'-7" | 9'-8" | the user (v2.0.33): 9'-8" (read 9'-6" before) |
| 1406 | 77'-6" | 9'-6" | |
| 1407 | 44'-6" | 12'-6" | |
| 1408 | 23'-7" | 12'-6" | confirmed by the user (v2.0.33) |
No 1009B or 1209B. The curved ramp ("L", PATH) on A-B-12 runs near 1207 / 1208 / 1308 / 1407.
Rows 1300 / 1400 built from Book 6 p. 152 (base El 243, 602B). 1406B's lowest piece, type 216 (243 - 267): 12WF36 with one
PL 1-3/16" x 16" on each flange, centred (the plates' place ASSUMED). Shapes: 12WF99 (12 3/4, 12 1/4, 15/16, 5/8, k 1 1/2),
12WF65 (12 1/8, 12, 5/8, 3/8, k 1 3/16), 12WF36 (12 1/4, 6 5/8, 9/16, 5/16, k 15/16): AISC 1966 p. 1-14. The flanges' direction
(depth east - west) is Tower A's turned (ASSUMED: the plans don't show it at this scale).

## v2.0.32: the truss joints from their details (final steel pass)

The floating-steel check (qa/checks.ts, new) found TT607 / TT907 and the columns over them touching nothing that stands: the posts
(36" across) are narrower than the gap between the tie's channels (39"), and 607B / 907B touched their diagonals along an edge only.
Read 3-B3-9 .. 16 again:
- **Detail A1 (PT507, PT1007; 3-B3-9):** the column stands on a cap PL 24" x 4" x 4'-6" (top El 310; 24" along the truss, 4'-6"
  across, just past the 22" x 52" column); under it the diagonals butt a PL 3" (PT507) / 2" (PT1007) on the centre line, full
  penetration. Built (v2.0.18 – 31 had neither).
- **Detail A2 (TT607, TT907; 3-B3-10):** the column above runs down through the apex: the diagonals frame into its faces (full
  penetration) and it ends under them ("finish"), a PL 1/2" inside it at El 310. Built: the column carried down to where the
  diagonals' lower faces meet its faces, its foot closed by a 1/2" plate (ASSUMED). The "PL 2"" note on the sheet is not placed.
- **Detail A3 (PT707, PT806; 3-B3-11):** cap PL 28" x 6" x 2'-8" (top El 296); stiffeners inside the diagonals (section 4-4) not built.
- **Section 2-2 (3-B3-16):** the column above and below bear on the tie (its webs ground). A post or diagonal narrower than the gap
  between the channels (the TT trusses) now goes into the gap to the plate at mid depth (ASSUMED: detail B draws the diagonal "full
  penetration" to the tie).

## v2.14.5: the splices of the core and interior columns, type 216, the bases
- **Core columns** (3-B1-2 .. 48, "lower splice det. no.", rows "3 1", "5 3", "7 5", "9 7"): as Tower A's but for 505 (G at the top), 602 (G), 708 (J), 507 and 1007 (A1 on their trusses, then L L J / L L K).  704B: 101K at
  El 277, 313, 347, 370, 101E at 393.
- **Interior columns** (6-B6-5 .. 8; the Windows reader shows pp. 147 - 151 of the scan black, Edge's shows them): 101H all, 101J on 500B, 509B, 1000B.  3'-0" over the reference floor; **1207B's 4'-6"** (6-B6-7, "*").
- **102A** (3-AB2-3.1, 1308B) and **216A** (3-AB2-7.1, 1406B): the splice line 7 1/2" under El 264, the upper piece on a butt plate 2" / 3 1/2" thick, fillets 3/8" / 1/2" all round above and below.  102A draws the lower
  piece turned some 17 degrees against the clock: 1308B stands among the PATH's tracks, its pier on A-P-87 runs at 15.6 degrees the same way: the pier's taken.  The plates' sizes scaled off the sheets (22" and 16 1/2" square).
- **Type 216** (3-AB2-6): the 12WF36 with a plate 1-3/16" x 16" across its flanges' tips on either side, 1/2" fillets; its web square to the 14WF150's above (216A).  Before: the plates on the flanges' faces, ASSUMED.
- **Base detail 602B** (3-AB2-21): top of the base plate **El 243.50**, not 243.0 (1000B and the rows 1200 - 1400; their footings and anchors raised with them, 6").
