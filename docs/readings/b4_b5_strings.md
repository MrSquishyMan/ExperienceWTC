# SA-4 / SA-3: every dimension string, beam by beam (v2.2.18)

The user, v2.2.17: *"You should have been following the dimension lines and EXACT specs."*  v2.2.1 – v2.2.17 placed each line where the
user's Revit (S-A-3 / S-A-4) drew it and checked the scan only for numbers.  Both sheets were read again string by string: every
ordinate string (east-west from the east reference line, x = 103.583 - d; north-south from the south one, z = 103.583 - d) was found
on the scan at 2 - 5x zoom, the beam its dot sits on identified, and its value compared with what was built.  The raw logs:
`b4_strings_log.txt` (SA-4) and `b5_strings_log.txt` (SA-3): member, string, where it was read, result.

Method: the sheets are registered to the columns (quadratic fit, about 1" rms; the drafting itself is not to scale, so the drawn place
of a line is never used for its position).  Each tile carries 5-ft ticks and the built members' ids; rotated strings were read on
rotated crops.  A string's dot on a column's centre line (most of the core's strings) is the column's place and is checked against
`columns.json`.

## B4 (SA-4): lines moved to their strings

| member | string | was (Revit) | now | moved |
| --- | --- | --- | --- | --- |
| 3990 14WF30 | 77'-8 1/2" | x 22.336 | x 25.875 | 3'-6 1/2" |
| 3989 12WF27 | 71'-4" | z 34.088 | z 32.250 | 1'-10" |
| 3950, 3951 | 96'-2 1/2" | z 8.547 | z 7.375 | 1'-2" |
| 3998 12WF27 | 101'-8" | z 1.089 | z 1.917 | 10" |
| 3974 16WF45 | 92'-5 1/2" | z 11.713 | z 11.125 | 7" |
| 3945 12WF27 | 88'-7" | x 14.419 | x 15.000 | 7" |
| 3954 / 3991 / 3992 | 127'-1 1/2" / 80'-0 1/2" | z -24.078 / 24.088 | z -23.542 / 23.542 | 6 1/2" |
| 3936 / 3982 16WF36 | 100'-4 1/2" | x 3.669 / 3.502 | x 3.208 | 5 1/2" / 3 1/2" |
| 3981 30WF108 (+4) | 108'-5 1/2" | x -4.417 | x -4.875 | 5 1/2" (v2.2.17 took 1004's centre string) |
| 16WF36 rows by the 500 / 1000 columns (3920 - 3927, 3995, 3997, 3910; 3911) | 141'-7 1/2" / 65'-6 1/2" | z -38.37 / 38.38 | z -38.042 / 38.042 | 4" |
| 3999 12WF27 (both) | 155'-3" | x -51.331 / -51.901 | x -51.667 | 4" / 2 3/4" |
| 3943 16B26 | 106'-10" | x -2.956 | x -3.250 | 3 1/2" |
| 5257 / 5253 (SW corner) | 23'-9" / 13'-5" | on 406 / 403's lines | z 79.833 / 90.167 | 2" |
| 3937 16WF36 | 89'-8 1/2" | x 13.711 | x 13.875 | 2" |
| 4011, 3947, 3979 | 58'-2", 107'-5 1/2", 149'-6" | | | 1" or less |

Agreeing with their strings (no change): 3972, 3922, 3915 / 3985, 3977, 3988, 3983, 3984, 3933, 3942, 3965, 3949, 3948 (107'-3"),
4004 / 4003 and the 18WF45 rows (146'-8" / 60'-6"), 3953 / 3955 / 3993 rows, 4010, 4019 - 4022, 5160, 5168, the 5161s and hangers,
5265 / 5264 (23'-7" / 13'-7").  The office framing elsewhere is on the column lines (the columns' strings along the sheet's edges).

Joints that changed with the moves: the 16WF36 rows now pass 4" off the 500 / 1000 columns' faces, so the verticals from the
600 / 900 rows (3912, 3972, 4010, 3979, 4011, 3999, 3982) end on the row's web and the rows run on beside the columns to their centre
lines; the rows' 9" plates are notched round the columns 1/4" off their faces.  3954 / 3991 / 3992 pass the 600 / 900 columns 2.8" off
their faces (beside, to the centre lines); 3915 now runs on to 3954's web.

## B5 (SA-3): checked, one line moved

All of SA-3's strings agree with what was built (5834 - 5849, 5851, 5852, 5862, 5874, 5876, 5878, 5879, 5881, 5883, 5884, 5863,
5864, 5866 - 5868, 5890, 5893 - 5896, 5918, 5924, 5837, 5843; the west strip and the part plan were built from their strings in v2.2.1 /
v2.2.5) except **5919 (north)**: "146'-1 1/2"" (z -42.542, the same as 5883 beside it); the Revit line was 1" south.  Moved; its casing
and the bay slabs by it regenerated.  5895 / 5896 are drawn about 2 ft north of their "92'-2"" string on the scan: the string is
right and is what was built.

## Settled with the user (v2.2.19)

1. **No beam has two strings.** Where a beam between two columns seemed to carry one at each end (5835, 5839, 5923, 5925, 5834 on
   SA-3; 3979 on SA-4), those are the columns' own centre-line strings (a column's string need not be its centre in our data); a
   beam's string touches the beam itself.  Those beams keep the user's Revit place (unchanged); 3979 keeps "149'-6"" on its line.
2. Column 706's "89'-0 1/2"": a column string, columns not moved.
3. The 20-A-2 post: the drawing book (20-A-2, "120'-1"") governs; the post was moved after SA-4 was drawn.
4. **The four corner joints (1100, 1109, 1200, 1209; the user's screenshot):** the 18WF45 / 18WF70 girders from the core toward the
   corner columns (5264 x2, 5274, 5287) stopped on the 12WF27 / 14WF30 that comes in from the perimeter column 2'-7" short of the
   column, a beam end in the air.  The girder runs on to its column (Book 5: 5264 / 5274 right support 732 / 728 at the column) and
   the perimeter beam frames into the girder's web.  Rule: a line does not frame into a beam that itself ends on that line away
   from a column (RULES 112).

## v2.2.21: B4 read again, string by string, on SCA-3 (the core at 1/4", twice SA-4's scale)

SCA-3 draws the core's beams and their strings at twice SA-4's size.  It was registered on the core columns and read tile by tile
with the built members' lines and their strings over it (30 tiles); SA-4's core tiles again (42).  Every beam string agrees with what
is built (3912 149'-3", 3999 155'-3", 4017 169'-8", 3931 / 3941 / 3963 143'-11", 3933 / 3942 117'-6 1/2", 3965 117'-7", 3934
107'-10", 3936 / 3982 100'-4 1/2", 3937 89'-8 1/2", 3983 89'-6", 3945 88'-7", 3990 77'-8 1/2", 3984 80'-0 1/2", 4010 78'-10" /
57'-11", 4011 58'-2", 4021 / 4022 37'-6"; the rows 146'-8" / 141'-7 1/2" / 65'-6 1/2" / 60'-6"; 3953 - 3957 129'-2", 3954 / 3991
127'-1 1/2" / 80'-0 1/2", 3958 - 3961 108'-8", 3973 / 3975 98'-0 1/2", 3974 92'-5 1/2", 3950 / 3951 96'-2 1/2", 3947 107'-5 1/2",
3977 / 3988 72'-8 1/2", 3989 71'-4", 3992 80'-0 1/2", 3913 / 3993 / 3994 78'-0").  The other strings are columns' centre lines or the
openings' edges (used for the concrete, docs/readings/b4_concrete.md).

Found and not built: SA-4's section X-X, two small beams with an L 5 x 3 x 3/8 between their top flanges, between 4006 and 3920
west of 508 ("40'-0"" to the east one), framing the pipe shaft's narrow concrete strips (SCA-3's notes to the openings at col 508).
SA-4 gives no size: **ASKED**.
