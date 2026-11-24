# wtc82_v2_archive -- the running prototype (rounds 001 - 078A) and its references

INDEPENDENT of the rest of this repository: nothing here is imported or built by the new project, and nothing outside this folder is touched by work in here
(the user, 2026-11-24: "create a dedicated file in the github repository for this older project and its references ... make sure this is independent").

- The project as it stands: `src/`, `data/`, `tools/`, `qa/` (tests, the runner, the mock and real three.js), `docs/`, `build.py`, `HANDOFF.md`, `RULES.md`,
  `CHECKLIST.md`.  `python3 build.py` (edit its `D=` to this folder) builds `wtc_v2.html`.
- Its references: `plans/` -- every sheet, scan and photograph the user has sent.  Drawing sets over GitHub's file limit are split one PDF per sheet
  (`plans/site/r078/WTC_4___Architectural_1_sheets/sheet-NNN.pdf` ...).  Per-round folders hold the user's photographs with a written reading of each
  (`plans/site/r078a/4wtc/PHOTOS.md`).
- Left out: render folders (`qa/out*`) and `tools/base_blk.npy` (a cache the tools rebuild).
