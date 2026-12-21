# B3 (sub-level 2, El 274'-0") — the concrete (v2.5.9)

Generator: `tools/plans/b3_concrete.py` (-> `data/tower_a/b3_concrete.json`, built by `src/building/concrete.ts` 'B3').
Checks drawn over the scans with `--check` (work/b3c/chk_core.png, chk_floor.png): the built openings in red, the slab shaded by
thickness.

## Sheets read

- **SCA-5 rev 2** (the core, 1/4"; registered on 9 core columns, rms 2.1 px = 1"); **SCA-6 rev 2** (the floor, 1/8"; 106 columns,
  rms 1.4 px).  Notes: 5" core / 4 1/2" floor unless noted (note 1); "Beams are encased in concrete unless otherwise shown, for details
  see 8-AB1-5" (both sheets); sections 8-AB4-11 (SCA-6 note 6); A-A-12 note 5: the finish floor is the slab's top, El 274'-0".
- **Book 8:** 8-AB1-5.1 Detail A (casings: 2" round WF / box / channel, sides and soffit, "typ. unless noted"); 8-AB3-2.1 note 1 (3"
  soffit in Tower A's cores, floor 9 and below, as B5); **8-AB3-8.1 – 8.3** (p231 – 233, "Elevator pit sections & details": A-A – D-D,
  F-F, G-G draw the slab 8" with the beam's top flange in its top, the bottom flange cased 2" under it; J-J / H-H / K-K / M-M are the
  4'-0" pits of other levels); **8-AB4-11.1 – 11.3** (p351 – 353, the band over the wall at El 274: B-B / C-C 11", 1'-7" inside the
  exterior column reference line, 1'-9" outside it; D-D at openings; G-G); 8-AB1-6 (column fireproofing: not built, RULES 122).

## What is built

- **Slab**, top El 274'-0" everywhere, 37,700 sq ft in 673 pieces, its thickness as the sheets mark it:
  - SCA-5 (the core): 5" unless noted; **8" in every bay framed by a (+4) member** (2690 / 2691 / 2695 / 2601 / 2708 / 2736 / 2692 /
    2751; SCA-5's "8"" marks in those bays and 8-AB3-8's sections); 8" in the corridor through the core (x -3'-0" to 3'-2 1/2", SCA-5's
    "8"" marks along it) and in the bay north of 2645.
  - SCA-6 (the floor), each zone on the beam lines (the 10 ft grid): 8" along the north wall to the dashed line "193'-5""; 8" south of
    the NW shafts and between 5700 / 5701; the west wall 8" / 5" / 8" / 12" row by row ("8"" by the plenum shafts, "5"" either side of
    5709, "12"" south of 5568); **the whole south half 8"** (#6@10 / #5@10 / #4@10 T&B), with 16" between the west wall and the 12WF79
    line ("1'-4" slab see SCK-57", circled beams, note 8), 12" by the SW shafts, **18" along the south wall's west part** ("12-#11@5
    T&B") and in the SW corner; the SE corner 5" / 6" / 12" / 16"; the east wall 8" outside the 5331 / 5333 line ("14'-3"", its casing's
    face) north of z +10, 5" inside it; 4 1/2" elsewhere.
  - Areas: 4 1/2" 8,282 sq ft, 5" 10,685, 6" 419, 8" 15,480, 12" 1,778, 16" 654, 18" 421.
- **Casings** (872 pieces): every beam, 2" round the steel, 3" under it in the core, up to the slab's underside (a strip between two
  thicknesses takes the thicker); under the band to its underside.  Not cased: the steam shaft's channels at 503 and the 8I23.0 /
  10WF21 pipe frame by 1003 (inside their shafts' crossed boxes).  The two box beams across the big shafts (BX16x5.5 91 / 93) cased to 2"
  over the steel (no slab over them in the shaft).
- **The band over the wall** (8-AB4-11): 11" from 102.0 (1'-7" inside the reference line) to 105.333 (1'-9" outside), square round the
  corners; **18" along the south wall** between the corner columns (SCA-6 "G" "18" thick", "End of 40" x 18" conc. section"); cut round
  the wall columns and the braces' plates (the band dump, RULES 117).
- **70 openings** (list with each edge's source in the JSON's `openings`): the core's shafts on their strings ("164'-8"", "146'-2"",
  "61'-0"" (the casings' faces), "169'-2"" / "162'-9"", "127'-11"" / "107'-3"", "141'-3 1/2"" / "127'-7 1/2"", "79'-1 1/2"" / "65'-10 1/2"",
  "99'-11"" / "90'-0"" / "126'-8 1/2"" / "116'-3 1/2"" (read "90'-6"", without the last, until v2.9.4: Stair No. 3 found it), "89'-1"" / "87'-4"" / "121'-4 1/2"", "116'-9"" / "107'-0"" (the elevator pit), "84'-10"", "89'-7"",
  "63'-1"", "96'-10"", the chain at 508); the floor's shafts: the NW / SW triples, the four A/C plenum shafts west of the core, the two
  east of it, the NE stair, and every shaft behind a 5332 header along the walls, to the band's inner edge (D-D).
- **The corridor** (SCA-6 / A-A-12): the ramp "Ramp up" 6" over 12'-0" ("(+0)" to "(+6")" at "193'-5"", 6'-0" wide to "100'-5"");
  the "(+6")" floor from its top to the band; the passage east "(+6")" to "95'-4"", then its ramp down to "(+0)" at "73'-9"" (4'-6" wide
  from "193'-3"").

## The user's answers (v2.5.10)

1. The south band: "whatever you see drawn" — kept as SCA-6 draws it, 40" x 18" to 1'-9" outside the line.
2. B4's south face: "half way between 345 and 342 is where the slab stops. everything east is the ref. plant" (with M-R-3 rev 1, the
   refrigeration plant's operating level plan, El 257'-0": Power Centers 4 – 7 at "Fin. Fl. El. 264'-0"" west, the CHW pumps east).
   345 is at x -50, 342 at x -40 (the south face numbered from 301 at x +96.667 westward, 3'-4" apart): east of x -45 B4's slab now stops
   on the wall columns' outer plates (104.812); west of it the 1'-9" band stays (`tools/plans/b4_concrete.py`).
3. The "(+6")" rooms north of the passage: "you can, thats fine. same for b4" — built at B3 (x -0'-8" to 20'-8", the shafts' casing faces,
   from the passage's north side to the band).  B4's: SCA-4 / A-A-10 are not in this workspace; asked for again.
4. The SE bays: "see SS. i see both in different places" — set beside the sheet's own marks, the bays at z 50 – 70 carry the same
   two-loop "8" as the 8" by the east wall at z 46; the open-tailed "6" is only at the F shaft's edges.  Read 8" (they had been 6").

## Read, assumed or to confirm (v2.5.9; 1, 2, 5's SE bays and 6's rooms answered above)

1. **South face** (the user: no slab runs out past the south face, the refrigeration plant is several floors tall; "it does go in
   between the columns but I don't know how far past, if at all"): SCA-6 answers it with "End of 40" x 18" conc. section" — 40" = 1'-7"
   inside + 1'-9" outside the line, i.e. **6 1/4" past the wall columns' outer plates** (105.333 vs 104.812).  Built as drawn; trimming
   to the plates is one number.
2. **B4's south face** (the user: "264 is similar though the RP switchgear level is on 264 for part of the width"): B4's band still runs
   1'-9" out along the whole south wall (v2.3.3).  Not changed: which part of the width is the switchgear level (slab out) and which the
   plant (no slab out)?
3. The shafts by 601 / 901 (SCA-5 "7"" between each pair): the outer one to 2617 / 2719's casing, the inner one from 7" further, the
   beam's centre line — half its flange bare in the shaft, as drawn.
4. Strings that fall inside the casing of the beam an opening is drawn on were read to that casing's face, not left with the beam bare:
   the NE stair ("24'-3"" = 5696's far casing face; the drawn box is on 5696's line) and the shaft by 906 ("89'-10"" = 2731's far face).
5. Read from the scan, no string: the openings at 508 (z), the shaft by 901's north side, the small opening by 903, the one north of the
   (+4) bays' 4 1/2" strip (north side), the one at "50'-5"" on the north band; the SE "6"" bays (could be "8"").
6. The "(+6")" rooms north of the passage ("10'-5 1/2" (+6")", "10'-6" (+6")": closets on A-A-12) are not built (architecture?); the
   strip "4 1/2" slab" south of the (+4) bays left at the core's 5".
7. Steel left bare in shafts: the channels at 503, the pipe frame by 1003, the "yy" angles across the openings at 508.
8. "1'-4" slab see SCK-57" (the SW corner) — SCK-57 not in hand; built 16" / 18" as the bays are marked.

## v2.6.6 (the user's B2 review, where it reaches B3)

- Box beams 91 and 93 across the open elevator shafts (16 / 17, 6 / 7) bare: RULES 132.
- v2.6.7 (`docs/readings/b2_audit.md`): the two A.C. shafts east of the core at their drawn size; the shaft north of 5678 to "9'-8""; 903 - 904's north edge "79'-6 1/2""; sixteen casing faces out to their openings' edges;
  the curbs from A-A-12 / A-A-13, 8" high and 6" wide, with unpainted 3'-0" rails.
- The 16 / 17 shaft's grating floor (El 274'-0"), 70 deg iron stair and rail: `data/tower_a/shaft_16_17.json`.


## v2.6.9: tops at the floor, joints closed (the user)
The south band stops on the columns' outer faces (z 104.708) along the whole wall: the refrigeration plant is beyond.  Top clips level with the floor are 1/8" under it, the slab whole over them.
The pieces are in `tools/plans/joints.py` with the reason for each; found with `joint_check.py` (looking up) and `outline_check.py` (looking down).
