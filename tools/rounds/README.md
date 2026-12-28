# The working scripts of a round (v2.18.0)

Set two folders first: `SITE` a scratch folder (nothing in it is committed), `WTC` the user's WTC folder in Dropbox (read only).  Run from the repository.

- `mep.sh [alone] [zf] [sum] [hang] [ends] [closed] [hollow]`: the machine room's work held against itself and the building (`tools/plans/mep_check.ts`); `sum hang zf` = the whole site, 45 s; `alone zf sum`, 25 s; `ends`: every end of a duct, pipe or conduit that joins nothing (RULES 159); `closed`, `hollow`: ducts and pipes seen into. After pipes moved also `python tools/plans/b6_net.py` (what hangs on each valve).
- `finish.sh`: paint, fireproofing, lights and signs placed again after walls or ducts moved.  If it says the lights differ: copy `$SITE/hung_new.json` over `data/tower_a/b6_lights_hung.json` and run it again.
- `fire.sh`: the alarm's conduits routed again (first `mep.sh sum`, which lists what they must keep clear of).
- **Conduits (v2.19.13, RULES 164), in this order, `mep.sh sum` before each** (it writes the boxes they read, `$SITE/all.tsv`): `b6_firewire.py` (the alarm's loops on the slab, once after `fire.sh`: it starts from that result, not from its own), `b6_lightpower.py` (the lights, 5 min), `b6_straighten.py` (the power).  The option `clips` of `mep_check.ts` lists what still hangs on a rod.  A few runs alone: `REDO='regex of names'` before `b6_lightpower.py` (the others stay), `ONLY='regex'` before `b6_power.py`.
- `suite.sh`: the 14 offline checks, 8 min.  `round.sh`: the page built and tried.  Not while a test runs in the game.
- `all_ue.sh [tests]`: those, then compile, export, full build and the tests in the game, one after another (they share a settings file).
- `sheet.sh views.json tag`: pictures from the game on one sheet.  `zipit.py`: the packaged game zipped into the Builds folder (`zipit.py <version>`).
- `grid.py x0 z0 x1 z1 out.png [scale]`: M-A-2 with the model's feet on it (`UP=1`: M-A-3).  `sections_el.py`: the sections of M-A-4 and M-A-5 with a line at each foot of elevation.
- `scan_pdf.py file.pdf folder`: the page pictures of a scan without text; `contact_sheet.py folder first last across width out.png`.
