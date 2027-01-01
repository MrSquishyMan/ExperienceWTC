# The stairs' signs: the user's confirmed words and the re-entry floors
From the user's `wtc_re-entry.xlsx` (2026-12-29; WTC folder, "Technical Specfifications Documents") and their hand drawing of the same night: "my confirmed text for each sign in the stairs and what i believe to be the most likely arrangement of re-entry floors in the tower based on confirmed floors and the rule that at minimum every 4th floor has to be one".  ("(--)" in the file is the no-smoking mark.)

| Sign | Words |
|---|---|
| By the door, in the stair | **STAIRWAY B** (bold) / FLOOR (not bold) / **67** (bold); no braille |
| Re-entry floor | head RE-ENTRY; "RE-ENTRY ON / THIS FLOOR"; No Smoking. (mark); STAIRWELLS ARE FOR EMERGENCY USE ONLY |
| No re-entry | head NO RE-ENTRY; "NEAREST RE-ENTRY / ON THE / 4 AND 2 FLOORS" (the upper floor first); No Smoking. (mark); STAIRWELLS ARE FOR EMERGENCY USE ONLY |
| Concourse, Plaza | head EXIT; "CONCOURSE / LEVEL", "PLAZA / LEVEL"; the same two lines under it |
| Outside a stair's door | Emergency (white on red) / EXIT / No Trespassing-Authorized Personnel Only / Fire door up-to / street level only / No Re-Entry / Floor B3, Stairway B, Level 274 / Use only during emergency / Violators will be prosecuted / Keep this door closed (mark) |
| Outside a stair's door, a floor of re-entry (v2.22.11: below grade B6 and B2, Stairway B) | the same, its line No Re-Entry reads "Re-Entry on this floor" (the user asked that the plate say so; the words ASSUMED after the inner sign's) |
| Extinguisher | FIRE / EXTINGUISHER (head); IN CASE OF FIRE / BREAK GLASS / AND PULL LATCH, an arrow down |

- **The floors:** `data/tower_a/reentry.json`, Stairways A, B and C, Tower A; 0 in the second place: the user's assumption ("~").  Confirmed: B5, B3 (none), 2 - 4, 8, 47 - 51, 74 - 110.  `reentrySays()` in `src/building/exit_sign.ts` gives each sign its words; a stair not on the list (J-4, K-1) says NO RE-ENTRY ON THIS FLOOR.
- Not on the list: Stairway B on 108 - 110 (it ends below), the roof's door ("Locked").
- The small print is in small letters, as the photograph of the 106th floor's sign has it (the list writes it in capitals).
- The clean picture of the emergency plate has "up to", the list "up-to": the list is built.
