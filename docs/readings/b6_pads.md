# The concrete pads of the lower mechanical rooms, El 242 (v2.14.9, the user's item 20: "Similar to 7th Floor"; both towers)

Sheets: A-A-8 rev 6 and A-B-8 rev 6 (every pad's outline, "conc. pad, for details see mech. dwg"; "for final size and location see HVAC and plumbing contractors' approved shop drawings": not on file); M-A-2 rev 4, M-B-2 rev 1 (the machines on them);
M-A-4 rev 4, M-A-5 rev 5 (sections: heights); A-AB-238 rev 9 (X: pump bases).  Tool: `tools/plans/b6_pads.py` -> `data/tower_[ab]/b6_pads.json`; code: `src/building/b6_pads.ts`.  Tag `arch:fdn:pad`.

- Outlines traced on the scans registered on their columns (Tower A 117 columns, Tower B 84; within about 3").  23 pads in Tower A, 19 in Tower B, cast round the columns and casings standing in them.
- Heights scaled off the sections (4 px an inch): 10" under the units' casings, 4" under a fan standing open (its spring base over it), 8" under ACS-S5-2's and -3's angle iron frames.  The plan M-A-2 tells which part of a pad is which.
  Tower B's sections were not measured: Tower A's heights (ASSUMED).
- **Left out:** the two pads by 908 and 1009 in Tower A.  A-A-8 (1970) draws them; M-A-2 rev 2 / 3 and M-A-4 rev 2 (1972) took their unit out ("provide temporary sheet metal in exist. opening").
- **Only on the mechanical sheets, not built** (they come with their machines): the coil pumps' bases, ACR-S5-2's and ACR-S5-5's, Tower B's open fans' (its architect's pads stop at the casings).
- The two sheets do not agree on every outline (up to 2 ft at VS-S5-1, -7, -11, ACS-S5-3; Tower B's ACR and E pads up to 6 ft): the architect's kept, as at Floor 7.
- **v2.15.1 (the user: "check that the pads aren't covering the trenches"):** VS-S5-4 and VS-S5-10 covered a trench's end by 8" and 11".  The pads were right, **the trenches were wrong**: they had been scaled in v2.1.2; now on SCA-1's strings (`foundations.md`).  No pad touches a cover or its edge angle in either tower; `b6_pads.py` stops on one that does.
- **v2.14.13:** VS-S5-10 and -11 had been cut away whole and VS-S5-9A-C by a quarter (the slanted slurry wall's upright box); every pad's built area is now checked against its outline while the site is built.
