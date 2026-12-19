# B2 checked whole (v2.6.7; the user: "run a comprehensive check and analyze the entire level")

| What | How | Result |
|---|---|---|
| Steel against Book 5 | all 158 numbers: size, both supports, studs; the pages read by eye where their text layer fails (p9, 31, 60, 84 - 87, 123, 125, 152, 153, 165, 175 - 177, 184) | no difference |
| Steel against SA-6 | the 322 members drawn over the scan (core at 27 px/ft, the floor whole); heavy lines with no member looked for | none missing, none extra but the pipe-shaft steel of Book 20 and SCA-8's 2602; 597 x4, 110 stand 1'-4" - 1'-9" off their drawn lines, on their strings (RULES 111, reported in v2.6.3) |
| Connections | `end_check.py b2` (582 ends), `bolt_grip` (4,867 bolts) | all hold.  The 15 ends it lists: six ends of un-numbered 8B15s (their parts carry no number: 4 angles, 6 bolts each), eight 364B ends (on the column's stub, as B3's), 3120 on 372A's plate (known) |
| Overlaps, floating steel, faces in one plane | `steel_check`, `zfight_scan`, the offline suite | none |
| Bare steel | `bare_check`, outside the columns | only what is meant to be: the beams across open elevator shafts, the pits' 30WF108s, the pipe framing, the deep seats under the casings.  **Found: gaps, below** |
| Concrete against SCA-7 / SCA-8 | openings, thickness, pit walls drawn over both sheets | on their lines.  **Found: one shaft 2" long, below** |
| The floor whole | raster of slab + band against openings and columns, 1" cells | no hole that is not drawn, no slab in an opening |
| Shafts against B3's | each core opening beside its own below | **found: B3's errors, below** |
| Ways | `walk_check.ts`: the nine pit stairs, both ramps, the pump room's step, the 16 / 17 stair and grating, up and down | every way walks |

## Found and put right

1. **Gaps in the casings over the pits' hung beams** (B2): the uncased 30WF108s had claimed their own strips in the plan, cutting 1'-2" gaps in the 16WF casings (the 600 and 900 rows) above them.  Uncased members claim
   no strip now.
2. **The A.C. shaft by 1008** (B2): 4'-2" long; its north edge is "68'-1"" (4'-0" from the casing), as SCA-6 and A-A-13.
3. **B3, two A.C. shafts opened over their whole bays** (v2.5.9): by 608 3'-3" x 3'-1 1/2" ("130'-9"", as B2) and by 1008 4'-2" x 4'-0" ("36'-8"", "68'-1""), the slab (5" and 8") put back round them.
4. **B3, the shaft north of 5678** ran on to the next beam: it ends at "9'-8"".  **B3, 903 - 904's shaft:** its north edge is "79'-6 1/2"" (misread 79'-1 1/2").
5. **B3, sixteen casing faces** stood up to 3 1/4" back from the opening's edge over them: brought out flush (RULES 127).
6. **B3's curbs** (A-A-12, read on the user's full-size scan of v2.6.6): 8" high, 6" wide, round the NW and SW rows of A.C. shafts (north, south, east) and on the west and outer sides of the two beside 501 / 1001;
   v2.6.6 had only the outer sides, 8" wide.
7. **The 16 / 17 grating:** El 274'-0" (the user; the stair's 60 deg went back to the note's 70 in v2.6.8); the line at "117'-9"" is box beam 91 itself, not a third support beam.  The two beams now frame to the casings of 2660 / 2619, the grating's edges
   on ledger angles: nothing ends in the air.

## Left as assumed

The grating's two support beams (8WF17), their clips and the ledgers; the small A.C. shaft south of the NE stair (1'-5" deep); the NW corner's strip (6"); the four members above on their strings; 2629's and 2602's lines;
5645 built as 5647; detail 514 built as 510C; the dashed "178'-9"" by 1107.  Not built: the 8" high curbs under the plenum doors (A-A-12, A-A-14), which come with the block walls.
