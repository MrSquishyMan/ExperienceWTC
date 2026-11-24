# WTC 1 REBUILD — HANDOFF (the one document carried from round to round)

**Current round just finished: 078** (2026-11-23).  **Next round: 079 (the plaza buildings' lobbies; 7 WTC and the Vesey Street bridge), then the debris field and the streets.**
The user chose (2026-11-20) to FINISH THIS PROTOTYPE in the running conversation with the usual round workflow, by building the day (`docs/day_plan.md`: the stages, his answers, the rounds 075–083). The restart on fresh foundations (GitHub MrSquishyMan/wtc82_prototype, round 000) is parked: **do not touch that repository** until he says so.
This file is updated at the end of every round. Read it, `docs/day_plan.md` and the appended RULES before doing anything.

---

## 0. The round protocol (one round = one commit = one conversation)

**What the user uploads to start a round**
1. `HANDOFF.md` (this file, latest version)
2. `wtc_src_r###.zip`, the source bundle from the last round (code, data, docs, tests, QA renderer, reference images)
3. The round's request, plus any plans, photos or marked-up screenshots

**Start of round (Claude)**
1. Read this file end to end, including the appended RULES.
2. Unzip the bundle into `/home/claude/v2`, then run `git init && git add -A && git commit -m "r### baseline"` (if the bundle has no `.git`) so the round's diff is clean.
3. `python3 build.py`, then run the **quick suite** (§3) to confirm the baseline is green.
4. Render the **reference views** for the areas the round touches (§3) as the BEFORE set.
5. Restate the request in two or three lines: what will change, what won't, and what "done" looks like. Put every question in one message at the start. If the request is big, write a one-page plan first and wait for approval.

**During the round**
- One goal. Requests that arrive mid-round go into §8 for the next round, unless they are fixes to this round's own work.
- Send screenshots as the work goes (RULES 8). Take every check render with the **real** renderer (`REAL=1`).

**End of round (Claude), in this order**
1. Quick suite green; full suite green (or failures listed and explained).
2. AFTER renders of the same reference views, with a before/after sheet sent to the user **before** committing.
3. Update this file: §1 header, §6 area status, §7 assumptions and questions, §8 queue, §9 log (one paragraph). Update RULES (appended) if a rule changed.
4. Commit with the attribution lines.
5. Deliver:
   - `wtc82_rebuild_commit-###.html`
   - the published page (Artifact, same URL)
   - `HANDOFF.md`
   - `wtc_src_r###.zip`
   - the before/after sheet

---

## 1. The project in one page

A walkable, single-HTML reconstruction of **1 World Trade Center (North Tower)** as of the morning of **Tuesday, September 11, 2001, 8:00 AM**. Three.js **r128**, everything procedural from code and data. Standard set by the user: *"hero level quality on everything just like 82 and 78."*

- **Built inside:** 77–83 (82 and 78 the reference floors), 84 shell, B1 (service level, El 294), the base (concourse level El 310 / Y1 = 8; plaza-level lobby El 332 / Y2 = 30, to the 7th floor slab), the carport on West Street, the crown and roof (106–110). Floors 9–76 and 85–105 are shells (slabs, columns, glass).
- **Systems:**
  - power, with working panels and breakers
  - the traced light engine
  - elevators: the lobby, sky lobby and service cars
  - escalators
  - doors: swing, revolving, sliding and locked
  - fire alarm and fire command center
  - sprinklers, multiplayer, sound and day/night
- **Deliverable:** one HTML file. Published page: https://claude.ai/artifact/U9pc1iW5cwwV7dTEkCP6KG (publish to this same URL every round). A duplicate page from round 072b exists at …/QD6CXwJeJwoenm73KV5KL5; leave it.
- **Start position:** under the carport facing the west entrance (x −109, y 8, z −5). Hot keys: 1 outside the main doors, 2 inside the plaza level, 3 fire command center, 7 sky lobby 78, 8 the 82 elevator lobby, 9 roof stair, G god mode, V aerial view.

---

## 2. Coordinates and conventions (memorize)

- **Units:** feet. **y = elevation − 302** (El 294 → y −8; El 310 → 8; El 332 → 30). `FY(f)` gives a floor's slab top (from the floor table, `EL_A` in `01_core.js`), `SH(f)` its storey height, `storeyAt(y)` the reverse. Never assume a 12' module.
- **Axes:** +x east, +z south, yaw 0 looks −z (north). Tower centre (0,0). Perimeter column line ±103.7 (`PL`), glass line `WH` = 102.03, chamfered corners (`K` = 198.33, `QC`, `CLAD`). Perimeter box columns at 10'-0" on the B1 line; facade columns at `PITCH`.
- **Building helpers** (`03_world.js`):
  - `W.box(x0,z0,x1,z1,y0,y1,mats,{tag,phys,sub,light})` and `W.obox(cx,cz,w,d,ry,…)` (turned boxes, `ry = atan2(-uz,ux)`), plus `W.prism(pts,y0,y1,mats,{holes})`.
  - Every opaque box and prism also blocks light (see `W.OCCB` / `OCCP`); pass `light:false` to opt out.
  - Physics comes from the same boxes.
- **Walls:** `wall({a,b,t,y0,y1,mp,mm,ops})` (`04_walls.js`). Openings are `{type:'door'|'pair'|'open'|'elev', c, w, h, hinge, swing, style, panic, car, face, blk}`. B1 uses `HW` / `VW` / `DW` (`29_yservice.js`). Partitions are noted first and built together, so outside corners close.
- **Fixtures:** every light source is a `FIX` entry `{x,y,z,P,len,o,en,b,m,omni,cid}` on a POWER circuit (`cid`). A glowing material is always `POWER.lens(cid[,colour,variant])`.
- **Plan registration:** sheets are registered to model coordinates with homographies. The tools are `reg.py` (`rectify`, `grid`, `H_c3`, `H_ea7`) and the overlay script (model walls and doors drawn over the rectified sheet). They were under `/tmp/claude-0/b1` in round 073; copy them into `tools/plans/` (§8).
- **Text in code:** comments say what and why, with the round and the user's words in quotes. Use `/* */` after a replaced string, never `//`.

---

## 3. Repo map, build and test

```
build.py            src/NN_*.js (filename order) → wtc_v2.html (one file)
src/00–06           shell, core (floor table, constants), materials + the surface shader, world (boxes/physics), walls/doors, player, audio
src/10–21           the typical floor kit, light (11), power (12), kit merge (13), toilets, stairs, floors 77–83 (18–21)
src/24–29           electric, tower shell, crown, base (29_ybase/ylobby/ylobbyelec/ycarport), B1 (29_yservice, 29_ystairs)
src/30–33, 90       fire alarm, elevators, starter, multiplayer; main loop + QA hook
data/               floor plan data (f77…f83.json, esc, fire, alarm)
tools/              floor planners (fN_plan.py → data/fN.json), sheet readers
docs/               phase3_plan.md (every user message verbatim + how it was read), b1_notes.md, base notes
qa/                 run.py (playwright), reg.sh (full suite), t_*.js tests, lib/ (mock three + real r128)
RULES.md CHECKLIST.md   rules (also appended below); per-round checklist (history)
```

- **Build:** `python3 build.py`
- **One test:** `cd qa && python3 run.py ../wtc_v2.html t_b1.js`. Several at once share a page: `t_a.js,t_b.js`.
- **Shots:** `python3 run.py ../wtc_v2.html pre.js|- shots.json outdir`. Each view is `{"name","frames","set":{x,y,z,yaw,pit,god}}`.
- **Real renderer:** prefix `REAL=1` (slow; never run two pages at once). Extra page flags: `HASHX='&wk'` turns on the light's worker threads.
- **Quick suite** (about 8 min): `t_light, t_pow, t_rules, t_zfight, t_b1, t_lobby`
- **Full suite:** `bash qa/reg.sh`. About 60 min in ten short pages (round 078: a page past 30 min loses its output) + the collapses on the real renderer. Run it in the background and read its output after. Known noise: "start blocked at door 208".
- **Screen audit:** `REAL=1 … t_zgpu.js` over the base's 1,756 views. Baseline: 38 pairs / 45,926 px; it must not grow. Custom views come from a pre-script setting `window.__ZV`.
- **Facade check:** `geo75c.js` vs `g054.txt`, kept from earlier rounds in /tmp. **Not yet in the repo (§8).**
- **Reference views (to create in 075, §8):** about 10 fixed cameras per area (82, 78, B1, concourse, plaza lobby, carport, crown) rendered `REAL=1` every round.

---

## 4. Systems: what to know before touching them

- **Light** (`11_light.js`, rewritten 074 / 074b):
  - Layers of probes over every walkable place (15 layers; `LIGHT.floorsInfo()`). Occupancy comes from all opaque boxes and prisms and is built lazily per layer.
  - Each light's shadow map is traced across layers. Reach runs to 1% of the display range; there is no fixed radius.
  - Sky rays cover the sky layers; the bounce is 3-D.
  - The arithmetic is the self-contained kernel `LKERN`. **Worker threads are built but OFF** (enable with `#wk`): a stall in the hand-out is unsolved.
  - Load: the start layer takes about 4.8 s before the first frame; the rest runs in the background (about 25 s of work, nearest first).
  - Doors re-trace only the lights that reach them, plus the tiles within 40 ft. A breaker re-lights its fixtures' tiles.
  - The shader (`02_mats.js`) selects the first layer whose box holds the point. A floor on a layer boundary belongs to the layer above it.
- **Power:** `POWER.add(id,label,parent)`, `POWER.live(id)`, `POWER.toggle`, `POWER.lens(cid)`. The lobby push buttons throw remote-control switches (`29_ylobbyelec.js`).
- **Elevators** (`31_elev.js`, `29_ylobby.js`): cars, entrances (`HWD`) and hall stations (`HALL`). Only built floors move.
- **Doors:** `DOORS[]`, `doorAct(d,yaw)`. Locked doors only click. Panic doors self-close.

---

## 5. Biggest risks to quality (read every round)

1. **Context loss:** don't rely on memory of earlier rounds. If a fact isn't in this file, the code or the docs, ask or re-derive it from source.
2. **Self-grading:** tests check logic, not looks. Judge by real-renderer reference views, before and after, and send them before committing.
3. **Scope creep in a round:** finish one goal fully rather than several partly.
4. **Plan reading:** register a sheet before reading it, measure from dimension strings where they exist, and always overlay the model on the sheet before calling a layout done (RULES, round 073).
5. **Patches on patches:** fix at the source (RULES 1–4). If a fix needs a special case, stop and ask whether the generator is wrong.

---

## 6. Area status

| Area | Status | Known gaps |
|---|---|---|
| 82, 78 (reference) | complete, hero level | haven't had a quality pass since the 074 lighting; recheck with reference views |
| 77, 79, 80, 81, 83 | core + base building; 77/83 tenant layouts | furniture only on 77 / 82 / 83 |
| Base: concourse, lobby, mezzanine | built; FCC detailed | lighting calibration unverified by the user (chandelier P 90, can P ≤ 12 are guesses) |
| Carport, plaza | built (072a final pass) | — |
| B1 service level | built (073 / 073b): K-1, pump room, cages, SW diagonals | J-4 flights down; sprinklers / FA devices on B1; tile size unknown |
| Crown / roof 106–110 | built (rounds 041–054) | on the traced light since 074b; not reviewed since |
| Shell floors | slabs, columns, glass | lit by a formula, seen from outside only |
| The day (34_day.js, 35_damage.js) | 076: both aircraft and impacts on the clock (holes from the NIST drawings, fire, smoke, flicker, killed + Reset). 076b: the sound (impact then explosion, through the steel inside), the alarm at 8:47:10 / 9:03:41, both towers' fire command station switches and calls (`FA.EXT`), the damage inside 1 WTC (78, the shafts' entrances down to B1, the lobby's glass / marble / cans, haze, water, jammed doors), the cars' fates (stuck, dropped, fell, OUT / STP on the starter panels) | the sounds unheard here (no audio in the test browser); collapses: 078 |
| 2 WTC | shell built (075): a copy of 1 WTC's skin at the surveyed place; its plaza stairs (1 WTC's, copied with the skin, 078) | not built inside |
| Plaza / site (37_site.js) | 078: the 1998 granite square pitched to the fountain, the fountain + planters + poles, the Church Street court, the deck and its walls / railings, the planters, stage + chairs, benches, tubs, kiosk, cart, pylons, plain stand-ins for the works of art, plain walks | the streets (later); the stand-ins are plain on purpose |
| 4 / 5 / 6 WTC (38_pb.js) | 078: outside from A-F-106 / 110 (4, 5) and A-C-107 (6): every column, arcades, curtain walls, penthouses, roof lamps; empty lit floors | lobbies: 079; 6 WTC's glass heights ASSUMED |
| 3 WTC + North Bridge (39_hotel.js) | 078: the tower, its low north wing, the extension, the plaza porch, the West Street awning; the bridge | the lobby: 079; the band heights GENERALIZED; the hotel's name high on its north face not lettered |
| 7 WTC, the Vesey and South bridges, the streets | not built | 079 / later (the South Bridge: the user undecided); the Vesey escalators by 5 WTC drawn standing -- put them on ESC in 079 |
| Light engine | rewritten 074 / 074b | worker threads off (stall); shadow maps coarse (32×32) for far lights; calibration pass needed |

---

## 7. Open assumptions and questions

- Lobby visitors desk sign lamp on LP-2MLB 1; revolving-door drum lights on LP-C1A 5; chandelier power; can power by ceiling height.
- B1: the user said to leave the round-073b questions (the unknown marks, tile size, the duplicate page).
- 32 `ASSUMED` notes in `src/`: `grep -n ASSUMED src/*.js`

---

## 8. Queue (in order unless the user says otherwise) -- the table in `docs/day_plan.md`

1. **079:** the plaza buildings' lobbies (the user: "we will do their lobbies only in the next round"); 7 WTC ("7 will be next round") with the Vesey Street bridge; the South Bridge only if he decides for it.
2. **080:** the debris field ("that will come after the plaza and 3-7wtc"); the streets ("the entire wtc site to its sidewalk edges and some roads later").
3. Asked in 076b, not yet answered: the lobby's "7" was read as the car beside CE 6 (the model's PE 7) -- or did he mean CE 17?  2 WTC's alarm floors 1 - 76 ASSUMED; the water's extents and times ASSUMED.
4. Parked: the worker threads' stall; B1 leftovers; far-view shimmer of thin facade pairs; the restart on fresh foundations (the repository on GitHub).

## 9. Log (latest first, one paragraph each)

- **078A pass 2 (01:48, "full flatten and start over"):** 40_wtc4.js rewritten whole from `plans/site/r078a/4wtc/SPEC_PASS2.md` (A-F-106/107 truss covers as tables `BT`/`TT`, the soffit `cH`; the wall planes `GO` glass / 0 panel / +.75 fascia & parapet; bay types `TY` keyed by bay centre from A-F-102 - 105, drawn by `bay(e, s, type)` after A-F-114 / 115; tenants `ENT` -> `tenant()`; `signFace(m, A, B)` with A at the bay's start). The old pass-1 module is not kept.
- **078A (4 WTC alone):** `40_wtc4.js` (`WTC4`, built after `PB` in 90_main.js; `PB` skips its 4 WTC spec, 5 / 6 WTC stay placeholders there). Readings first: `plans/site/r078a/4wtc/READINGS.md` (A-F-25 / 94 / 95 / 102 - 110, the stair tower set A-1 - A-8) and `PHOTOS.md` (q01 - q39 read one by one; the 1993-95 plaza-level plan). The outline `O` (cladding line), `I` its 15' inset (the column line); `ED(P, j).at(s, o)`: o > 0 OUTWARD. The arcade: the ceiling a 1' mesh under `CEILY = H + RB` (H: the truss covers' soffit, two arcs from El 348'-11" at the column to the fascia, lowest El 352'-11" in front of a column), covers 1'-11" wide hanging `RB` = 1'-6" (q26), the fascia down to H with its back and soffit; the window wall: plaza glass to El 343'-5", spandrel to 347'-7", the 3rd floor's glass up into the arch; on Liberty Street (16' below the plaza) the dark grilled band at the plaza's slab over the street-level shops. The wall 4th - 9th: glass set back, majors (tapered, flared feet) every 5', minors between (hidden on the 9th), the 4th floor ledge and the parapet panel proud of the mullions; the 9th floor's louvers face by face (`louvered`). The roof: gravel, the hip (ridge El 442), the washer track + turntable, the penthouse in 5' louver panels with metal corners, stairs #3 / #4, drains, vents. `ENT`: the lobby, the Mall, Xando Cosi, Gemelli (+ its door), PATH (two bays of the east block's SOUTH face onto the court, one lettered front -- the 1993-95 plan and 9/11's photograph). The stair tower between 2 and 4 WTC; the side rails on 2 WTC's stair to Liberty Street. RULE 78. The old project (`v2`) and all its plans and photographs archived in the GitHub repository's `wtc82_v2_archive/`, apart from the new project's files.
- **078 (pass 2, the user's notes of 23:01 / 23:10):** penthouses from the roof plans (PB specs' `pent`; louvered); 6 WTC's open bay (`open` in its spec: shop fronts skipped on the outer row there, glass on the next row, the grey elevator box), `name6` lettering, one black (`DK6`) on 6, `DKL` washed black below 4 / 5's 4th floor; the hotel rewritten (39_hotel.js): full-height north part, `extension()` stepped and solid with `rnd()` corners, `awning()` with two sloped runs, the entrance box and the street canopy; the bridge (`BR`: 20 windows a side, one pier); 37_site.js: the Vesey diagonal (`VA`/`VB`), RD cuts by `CUT` keys, stair PL-7 + static escalators (`vesey_`, `PLAZA.ground` via `vesey()`), `hV` from the sheets' levels; 02_mats.js: the base's outdoor faces over the plaza lit by the sky. RULES 75-77.
- **078:** The plaza and the buildings round it, from the user's marked concourse plan (registered on both towers' column rings), the 1998 granite set (A-1 - A-3), the 1971 A-WP sheets, 4 WTC's curtain wall sheets, 6 WTC's A-C-107, the Vista Hotel set and its phase 2 drawings, and ~120 photographs (`plans/site/r078/`; every reading in `ANSWERS.md`). `37_site.js`: `SB`, the site's mesh builder (faces straight into one buffer per material; no occluders, no storey bins); `PLAZA` -- the square (border, 36 rays, fields), pitched to the drain and walked on through `SITEG` (03_world.js: ground that is not a box's top), the fountain's platform and nine planters, poles, the court, the deck and walls, furniture, the pylons on `CARPORT.pylon` (29_ycarport.js: the West Street sign made a builder), the fountain's water by the clock (`PLAZA.flow`). The works of art are plain stand-ins. `29_ybase.js` lost its plain plaza and street floors (A-WP-1 draws the plaza there); `BASE.rail` takes a level. `33_tower2.js` copies 1 WTC's stairs with the skin. `38_pb.js`: `PB.build(spec)` for 4 / 5 / 6 WTC. `39_hotel.js`: `HOTEL` (3 WTC, its wing, extension, porch, awning) and the North Bridge. Location line names the site. RULES 67-74. qa/t_078.js (in reg.sh's first page).
- **077b:** The user's fifteen notes on 077 (11-23). Fog takes lit surfaces only, emission added after (lamps shine through smoke). `LU.tDead/uDeadN`: broken lenses by position; broken lights picked by distance from `BLOWN` (b.hc = the ceiling there). Damage areas have `t0`. Marble by every floor-1/2 hoistway entrance (`bigPanel` options w/ylo/hmax); none on outer walls or the plaza level. 1 WTC's unbuilt floors get a core block; `VIS` shows the low-detail model whenever outside. THE FIRE BY BAYS (`fire()` BAYS -> `LU.tFireA/B`, `fireAt()` in `FIRE_GL`): flames (with burnout), windows breaking (glass shader), soot (lit shader), smoke (`smokeFX`: hug then wind, `uDk` darkening). Cladding stripped round the holes (mask ring samples). Lobby glass `uShat` 1 / 2, outer wall only. Escalators stop at TA+60 and at the mains cut. Jams by height. Cars `holdT`. Exit pull stations (29_ystairs.js EXITPULL). Clock 10 s steps. CALLS 26 / 20. RULES 64-66.
- **077:** Notes on 076b + the collapses (`36_collapse.js`, COL). The real model is cut in the shaders (`COL_VS` / `COL_FS` in `02_mats.js`; uniforms `uCA/uCB/uCR/uCM/uCE`): above the split the upper block turns on its hinge and drops, below it nothing is drawn above the crush front; the long skin pieces are split at the split's height once at build (`splitAt`); built-in materials patched (`onBeforeCompile`). Footprint = WH+5 (the column covers reach 105.8). Debris: instanced panels (`PANV`), dust billows (`DV`), trails, the cloud; fog only inside the cloud; `LIGHT.dust`, `POWER.mains`, `DAY.quake`, `AUD.collapse`. 2 WTC's tilt (TILT2) and the core remnant's side (SPIRE) ASKED. Also: `LIGHT.dead` (single fixtures out), the depth fog (`uFogC/uFogD`), sparks (`AUD.zap`), whole stone panels with bonding dabs, the impact's sound without swells, 2 WTC's alarm at 9:03:13. The full reg.sh was not run at release (the user asked for the file); run it first next round.
- **076b:** The user's notes on 076 plus everything 076 had left (15:21 / 15:26 / 16:07 / 16:10 / 17:14). `AUD.impact` (impact, then the explosion 0.26 s on; through the steel inside the struck tower). Alarm 30 s after each impact. `FA.EXT`: virtual alarm floors and seeded phone calls per tower driving the speaker / phone switch LEDs, 2 WTC's cabinet and NCC; the 9:03:11 flicker only on 2 WTC's panels. `35_damage.js` (DMG): blown entrances (banks B–D on 78, FE 50 / CE 6 on 1, 2, 77–83 and B1, PE 7), stone, cracks, torn ceilings (only where `ceilAt` finds a real ceiling -- 17:14 fix), soot, the lobby's glass (`SHAT`: facet net), cans, haze profiles, flash-bang, water sheets and streams, jammed doors (`d.jamAt`). Elevators: out / stuck / drop / fell (PE 8 at 23–24), `ELEV_OUT` in the flicker, restart 1 in 7 by power cycling; OUT / STP on the starter panels. All a function of the clock (RULES 53).
- **076:** The aircraft and the impacts (`34_day.js`): one 767-200 to scale in two paint schemes (no names or emblems), flown on NIST's speeds / headings / descents with place and roll solved from the damage drawings' wing tips (24.1° / 37.7°); the holes as masks read off the drawings (`tools/day/holes.py` → `data/impact.json`) applied in the surface and glass shaders (`uHole*`, `HD` / `HU` defines; the T2 variant uses 2 WTC's face); fireballs, patchy flames behind the glass, smoke plumes and paper as stateless particle meshes (functions of the clock); blast / jet sounds, eye shake, a 2.2 s supply flicker (`POWER.flicker`, `LU.uPow`, `FA.blink`, `LOBBY.fcc.screens`), the automatic alarm 5 s after 8:46:40 (`FA.trip` / `FA.untrip`), killed + Reset. Everything is recomputed from the clock each frame (RULES 53).
- **075:** The user set out the day's stages (impacts 8:46:40 / 9:03:11, collapses 9:59:03 / 10:28:22) and chose to finish this prototype; `docs/day_plan.md` holds them. 2 WTC's shell: a copy of 1 WTC's skin (`33_tower2.js`, 1.14 M triangles in 78 meshes, T2 material variants) at the site grid's place (217' E, 337' S; `SITE` in `01_core.js`), a quarter turn, 43 / 67 at 12'-0", no mast (`ONLY1`), solid; the plain plaza out to it, Liberty Street's level south. Roof tops out of doors again (074b's crown layer had made them black). Plans kept in `plans/`.
- **074b:** Every walkable place is on the traced light: layers for the MER walkways at 41/75/108 (perimeter band), the crown's 110 and 84. Lazy occupancy cut load from 6.8 to 4.8 s. Light kernel `LKERN` for worker threads, which are off pending a stall. `qa/run.py` takes `HASHX`; the QA libraries now ship in `qa/lib`.
- **074:** Light rewritten as one traced field: layers instead of 8 slots and hand-drawn regions; occupancy from every opaque box; no fixed reach; sky on the base; 3-D bounce. The lobby's fixtures are real sources on their circuits, and the push buttons darken it. Chandelier prisms on no circuit fixed. Carpet layer-boundary flicker fixed.
- **073b:** B1 per the user's answers: junction pair, ceilings 9'-0"/9'-6"/open, K-1 per the marked-up plan, SW diagonals, stock-room cages, pump room from the plumbing plan, black entrances with stickers, concourse DOWN buttons, partition corners closed.
- **073:** B1 built from E-A-7 and the 2001 CAD plans (overlay-checked), with the J cars, the cellar stair, K-1, J-4 and substation SS-PA power.

---

# APPENDIX — RULES (authoritative; RULES.md in the bundle is the same text)

# WTC 1 rebuild — standing rules

Read this file at the start of every round, and again before any new floor, system or fix.  
Each rule applies everywhere it can apply: every floor, every instance, every future addition. It does not apply only where it was first reported.

Tags:
- **[T]** marks a rule the regression suite (`qa/reg.sh`) checks automatically: `qa/t_rules.js` prints one pass/fail line per rule, and `qa/t_zfight.js` is the overlap audit. A new rule that can be checked gets a line there in the same round.
- Rules with no tag are checked by eye (screenshots) each round.

---

## A. How the work is done

### Fixing
1. **Fix at the source, then sweep.** A reported problem is fixed in the code that generates it, not at the one spot shown. Then search for every other place the same code or pattern applies, and say which places were checked.
2. **Something fixed once must not come back.** When new code builds something that already exists elsewhere (a lobby, an entrance, a stair, a device), reuse the shared builder. Don't write a second copy that skips the earlier fixes.

### Code
3. **Rewrite, don't override.** Change or remove the original code. Never add later code that hides, moves, recolours or undoes what earlier code built. That includes:
   - building something and then removing it;
   - setting a global and resetting it;
   - laying one surface over another to cover a mistake.
4. **No superseded leftovers.** When the way something is done changes, delete the old way in the same round. One builder per kind of thing, one source of truth per number.
5. **Data drives floors.** A floor is its plan data file (`tools/fN_plan.py` → `data/fN.json`). Shared code reads `FLOOR_DATA`. No hand-kept floor lists, and no per-floor copies of shared logic.
6. **Optimise as you go.** Keep in mind that the project will grow to many more floors:
   - Merge static geometry.
   - Don't build faces nobody can see.
   - Share geometries and materials.
   - Keep draw calls and file size in mind.

### Verifying
7. **Check before delivering.**
   - Run `qa/reg.sh` (it includes the rule checks and the overlap audit). Every line must read `ok`.
   - Look at screenshots of everything changed, taken from several angles and close up, not only the one expected view.
   - Look for problems rather than for confirmation.
8. **Share screenshots as the work goes**, not only at the end.

### Instructions and questions
9. **Read precise instructions back.** When the user gives exact geometry, restate it in a line or two before building it. Don't fill gaps with "typical" construction where the user has said something specific.
10. **Ask when unsure.** Put all questions at the start of a round. When the user is away, take the most reasonable reading, say so, and continue.
11. **Don't add unrequested things, but do due diligence.** If something unrequested seems needed, propose it; don't just build it. Flag anything filled in from general knowledge or outside sources instead of the user's references.

### Delivering and safety
12. **Delivery each round:**
    - update `CHECKLIST.md`;
    - make a git commit with the attribution lines;
    - copy to `/mnt/user-data/outputs/wtc82_rebuild_commit-###.html` (next number in sequence);
    - send it.
13. **Privacy:** the user's email address is private and is never put into anything external.

## B. Sources

14. **The user's drawings and answers come first.** Measure from them; don't eyeball.
15. **Where plans disagree, the plan dated closest to 9/11/2001 wins.**
    - Plans beat photos for structure.
    - A photo that post-dates the plan wins for finishes.
16. **Tower B sheets are usable for Tower A** when they are the better copy. Ignore Tower B's labels and orientation (for example, A-AB-227's bank labels).
17. **Electrical and structural sheets need extra care.** Read them twice.
18. **The user's "Minecraft" builds show location and premise only, not exact geometry or finishes.**
19. **Floor elevations come from the floor table** (`wtc_floors.xlsx`, `EL_A` in `01_core.js`). Never assume a 12' module.

## C. Geometry and visual quality

20. **Real 3D only.** No flat sprites or 2D cut-outs. Printed faces (signs, screens, directories, labels) go on 3D plates.
21. **Detail standard:**
    - Does it fit the measurements?
    - Does it have real depth?
    - Are the textures good quality and at true scale?
22. **[T] No z-fighting.**
    - Two surfaces never share a plane: not two materials, and not two pieces of one patterned material (two layers of verde or travertine fight as visibly as two materials).
    - A finish laid over another is raised clear of it or replaces it.
    - Floors are laid once (no overlapping rectangles).
    - Ceiling areas never overlap their neighbours.
    - Trim, seams and lenses sit visibly proud.
23. **[T] No gaps or cracks.**
    - Nothing to see through at door frames, wall ends, corners, elevator entrances or cab seams.
    - Walls meet; frames close on the wall.
24. **[T] No overlapping walls.** Two walls never occupy the same space. Where a wall meets another it stops at that wall's face; an end that stands against a wall or a shaft has no end face, cap or base.
25. **Nothing passes through anything else.** Examples:
    - columns through marble;
    - furniture through walls;
    - framing through wells, stairwells or shafts;
    - devices into openings.
26. **[T] Lighting:**
    - No black faces. Every visible surface finds its room's light, including recessed entrances and faces next to thick walls.
    - Every stair landing is lit by its own fixtures. A sunken floor (machine rooms) only reaches lower inside its own rooms.
    - No light passes through walls or closed doors.
    - Everything beyond the glass line is outdoors: daylight only, never a room's light.
    - Light is real (the user, 2026-11-14): traced from every fixture and from the windows against the actual solids -- walls, partitions, furniture, columns, shut doors throw shadows; an open door lets light through; bounce fills the room. No zone guessing, no lit-ceiling or glow tricks, nothing baked into the vertices.
    - Glass is glass: tinted, reflecting the sky (Fresnel), letting part of the light through; from outside the tower reads solid, never see-through.
    - The crown's ribs are strips of cladding (2 1/4" aluminium bars on the face), never surfaces (the user, 2026-11-14: "they are strips of cladding not surfaces on the facade"). The 108 / 110 spandrels stay where they are; only the gap behind each rib past the band's edge (between the rib and its odd column) is filled, with spandrel panel in the spandrel's own plane -- the band does not rise, the arches stay open (the user: "it fills the gaps ONLY behind the gaps").
    - Read every label and dimension on a detail before building it: each leader names a part and where it stops (the user, 2026-11-14: "read the information pointing to the drawn specs"). What a plan shows crossing a line crosses it; nothing else does.
    - A dimension is read with its witness lines: where it starts and which way it runs (2026-11-15: the 7th floor column's 4'-4" runs DOWN from the top of the stool to the bottom of the window washer track, not up from the floor; the user: "they don't suddenly stop angling and go straight, they begin to angle sharper").
    - The base (floors 1-9): inside, every face of the perimeter -- trees, bowties, corners -- is Carrara marble (the user, 2026-11-15); the lobby's glass is clearer than the tower's, with a green hue; plaza edges carry black railings, never raised walls. The plaza level (the balcony) is carpeted; the local elevator lobbies' floors match the 78th floor sky lobby's; every other lobby floor is Sardinian gray granite except the marble borders that remained -- not all did, and most differ from the 1967 plans: a border is built only where a 2001 photograph or the user shows it, never from A-AB-251 alone; the one carpet is the concourse level's (the core's width, out to just under the balcony's front edge) (the user, 2026-11-15).
    - The lobby (2026-11-15): under the mezzanine the lights are two rings only and the ribs are where A-AB-257 draws them; the express elevator alcoves' backs are one flush stainless wall (A-AB-266 C) -- doors, fixed panels and transoms parted by joints, never framed doors; the centre bay of the core's north and south faces is closed.
    - Where the user's impression and a sheet's dimension disagree, the sheet's number is kept and the user is told which sheet and number (2026-11-15: the express alcoves' 4'-7 1/2" on A-AB-266 C) -- and what round it was wrong is fixed.
    - Screenshots are sent to the user with every build (2026-11-15: "you didn't post any screenshots") -- saving them to a folder is not sending them.
    - Counted things on a plan (fixtures between ribs, doors in a wall) are counted off the sheet bay by bay, never spread evenly along a line (the user, 2026-11-15).
    - Elevator entrances and typical doors are always built by the upper floors' builders (04_walls.js wall(): 'elev' / 'door') -- never drawn by hand (the user, 2026-11-15: "elevator doors do need to match the above floors"); an entrance stands on its car's hoistway front as the model's own shaft data has it.
    - The main lobby's express doors (the user's photograph, 2026-11-15): no jamb, head or lantern over the door -- the normal sliding panels in a stainless wall (fixed panels each side, transom over), the lanterns on the columns' sides. Doors opening onto the core's main corridor are stainless-clad. A never-closed line comment after a replaced string swallows code: use /* */.
    - One system, one module: the lobby's escalators run on the sky lobby's escalator module -- no second, lesser copy of a thing the model already builds at hero level.
    - Collisions (the user, 2026-11-15): ALL geometry you could walk into stops you unless the user specifies otherwise -- cladding, column covers, corner panels, walls, glass, railings, furniture, desks, planters, stanchions. Nothing solid is walk-through; a thin decorative skin flat on a solid that already stops you needs no collider of its own.
    - Anything not traced yet is said to be interim in the delivery note (the main lobby's light, 2026-11-15) -- never passed off as done.
    - A plan or photograph the user sends is opened again and measured before the thing is built AND before it is delivered (2026-11-15, round 064: "totally didn't read the plan i sent", "I gave you a photo man"). The user's attachments stay on disk (docs/phase2_wrap_plan.md lists them by name); the build is compared with them side by side, not with my memory of them.
    - The main lobby's doors (the user, 2026-11-15): every swinging glass door carries the stainless panel band across the leaf (3'-4" to 4'-9") with the push bar along its foot, both faces; they are pairs; they open on use and close themselves. Revolving doors turn while somebody is in them. Automatic sliding doors (every ADA door) are ONE leaf beside one fixed light -- never bi-parting -- and all slide right as you come in; they open as you come near and close behind you. Only the elevator doors wait for phase 3. Door metal is the elevator doors' stainless (M.steel), not the near-white buffed one.
    - The base's perimeter wall inside is FLAT (A-AB-257); a column is cased (A-AB-310's concave-sided casing) only where it stands beside an opening.
    - PHASE 3 (the user, 2026-11-15 19:32 / 20:49): a running car's lobby doors stand on ITS hoistway's line (the upper floors' plans govern where the lobby's dimension string differs); a car may have a REAR entrance (the shuttles, CE 17, CE 6 at the lobby) -- buttons, lanterns and tests count both. Fireman keys at the lobby only on the local banks' stations (the rest is in the FCC).
    - The 2nd floor core (A-A-22) is NOT marble: 82's finishes (painted walls, cove base, vinyl tile, 2 x 4 lay-in ceilings, tile toilets); only the two exit doors onto the balcony are marble-clad (TA-AB-MD-1). Its lights and the lobby's are on circuits with a working panel each (LP-2C / LP-1C in Elec. Cl. 'C').
    - The fire command centre: SIZES from the WTC-861.089 sheets, what is SEEN (colours, cabinet faces, the console's face) from the 2001 photographs; loose things in the photographs (hoses, hats, papers on desks) are not built; pinned sheets are plain stand-ins. Its elevator panel reads the model's cars live.
    - (round 068) A car's line is its DRAWN car / door centre (the lobby's dimension string A-AB-251, which agrees with A-B-137's car boxes), not its hoistway's centre: the shuttles' cars sit off-centre in their shafts toward the pair's shared wall (side counterweights). Every entrance of a car on every floor stands on that one line (qa: all entrances on their cars).
    - (round 068) Z-fighting is checked TWICE: qa/t_zfight.js (the builder's face log, now the base's storeys too, with each face's source line under window.__SRC) and qa/t_zgpu.js (the screen: every mesh drawn with its own id and depth, then peeled -- run it with REAL=1, the real three.js r128 the user supplied, for what the browser actually shows). Two surfaces never share a plane; a face that would (a slab edge on a wall face, a lining in a cut, a casing inside a casing) is tucked 1/4" inside the solid it meets or not built.
    - (round 068a) A car with doors at both ends is as long as from its front door line to its rear door line, and every one of its entrances closes on its car (no gap between cab doors and hoistway doors) -- checked by qa: the door line of each entrance against the car's face.
    - (round 068a) Every recessed elevator entrance is built ONE way: its frame face 2" back from the wall, the wall above it recessed 2" over exactly the frame's width up to the ceiling, the returns running up with it -- no soffit, no ledge.
    - (round 068a) The base's walls line up storey to storey: the concourse level's perimeter wall has its lobby face on the plaza casings' face (DG - 1'-1 7/16"); what is placed from that face (the fire command centre, the visitor desk's step, the barrier, the ring rib and outer ring of lights) moves with it.
    - (round 069) Whatever the base's view rule draws, it draws every band under floor 10 too -- a moving part tagged to a band (escalator steps) must be visible from the floors it serves; a test checks it from the floor.
    - (round 069) A scan is measured at its own scale, taken from two structural points on the sheet (columns), never from a scale assumed earlier; the scale and the points are written in the code's comment.
    - (round 069a) The lobby's corners (A-AB-267 B): marble on the diagonal from window jamb to window jamb, the corner columns behind it; never a flat casing between the last window and the diagonal.
    - (round 070) The fire command centre: P1's chain of dimensions places everything (from the corner diagonal's line and the north wall); the fire alarm cabinets are four groups -- WTC 1 PRIMARY (the model's head end), CONCOURSE / SUB-GRADE / WTC 2 BACK-UP (not wired: their buildings are not in the model); the elevator readouts and the cars' keys belong to the STARTER console's south run (zone I banks + the shuttles only), never to the fire command console.
    - (round 070) A panel is read from the photographs module by module before it is built (what each window is labelled, how many cars, what sits under it); what cannot be read is built blank and asked, not invented.
    - (round 070a) ONE fire alarm system: what any panel does (the fire command station's switches, a regional panel's keys, an NCC's function keys) shows at every other panel in reach of it; nothing is a local picture.
    - (round 070a) A control is solid, labelled and behind what really covers it (a cabinet's door, a keyboard's slide); a car the model cannot run still reads and answers at the starter's console (readout-only).
    - (round 070a) The tower's swinging entrance doors swing OUT only: push bar inside, pull handle outside.
    - (round 071) A panel is the sheets' panel: its name, its circuits and what feeds it come from the riser and the schedules (E-AB-1 / 3 / 4 for the base) -- no made-up panel stands where a drawn one belongs; a light hangs on the breaker the plan numbers for it.
    - (round 071) A rewrite of a block is checked against what the block built before (round 070a lost round 070's wall between the starter console and the counter): list the old block's pieces, tick each in the new one.
    - (round 071a) A new local never takes the name of a constant its block already uses (070a's OUT hid the outward normal and culled every curved spandrel's face); after touching a builder its faces are LOOKED AT from both sides. The perimeter's narrow openings (beside the corners) carry rectangular spandrels as high as a bowtie's ends, not bowties.
    - (round 072a) A joint or reveal is a strip ON a face, never a slab through the body (072's capped every skylight well); anything built over an opening is LOOKED THROUGH from below before it is sent. A row of objects the user laid out (his Minecraft views count) follows HIS line -- here the curb -- not a line of mine.
    - (round 072b) A stair is never drawn bare: flights, landings, guards and wall rails, the nosing stripes, the standpipe with its valve / rack / cabinet, the STAIRWAY / FLOOR sign, re-entry sign and plaque, EXIT over a discharge door, a pull station beside the door on the floor side, a light under every landing (the user: "missing important details. (signage, exit signs, pull station, THE STAIRS, etc)"). An opening is looked at from both of its faces and through it (072a's tel closet door had the corridor's wall inside its jamb; FE 50's 2nd floor entrance had the hoistway's lining across it); a lining or block cut for one entrance is cut for every entrance the car has.
    - (round 072b) Nothing runs into what it stands on or against unless the two are one material: a riser behind its nosing's line, a stringer up to the treads' ends, a decal a plane on its plate, an entrance wall flush with the room's finish (the screen audit reads each such T as one surface). A group handed to KIT keeps no static parts of its own (they were drawn twice).
    - (round 072c) Exit signs and stair lighting are life safety: on an emergency panel (unswitched) or their own batteries, never on a normal lighting panel (the user: "aren't stairs and exit signs on emergency panels").
    - (round 073) A floor laid out from a plan is not done until the model's walls and doors have been drawn over the registered plan and every area read against it at full zoom (doors: where, which way, which end hinged). A plan that is not registered (a photograph with perspective) is read for its labels only.
    - (round 073) A door on the plans whose room is not built is a door kept locked that says what it is ("locked - ELEV. PIT") -- never a blank wall, never a made-up room. A sheet's thin lines whose meaning is not known (cages, shelving) are left out and asked about.
    - (round 073) Tile (or any finish laid on a solid as its own layer) turns an outside corner: one face's layer runs on by its own thickness, so the solid's edge never shows between the two.
    - (round 073) The screen audit's views are never square-on at eye level (yaw a multiple of 90 degrees with no pitch): every contact line then falls on one row of pixels and reads as a fight.
    - (round 073b) Two partitions that END at one point (an L corner, a bend) are built together: each runs on to the line where their outer faces meet and neither has an end face there, so the outside of the corner is whole and each face keeps its own finish. Never each to the other's centreline (round 073: a 4" notch stood open at every outside corner of the service level). The square inside the corner is the one place two walls share (rule 24).
    - (round 073b) A plan's diagonal is built as a diagonal ("should just follow what the plan says. if it's diagonal in some spots then that's what it is"). When two versions of a plan differ, the newer is followed and the difference is said.
    - (round 073b) The service level's hoistway entrances are matte black -- doors, jambs, head -- with white stickers on the jamb for the floor and the car's number; the lantern as everywhere (the user).
    - (round 073b) A hung ceiling that ends where a corridor opens into a room without one is closed by the wall over its end -- the space over a ceiling is never seen from the room.
    - (round 074) Light is never given to a place by hand. Every place that can be walked lies in a traced layer of light (11_light.js); its light comes from its fixtures, its windows or the sky, followed until it is too faint to see (1% of the display's range, then a smooth taper) and stopped only by what is built -- every opaque box and slab, shut doors. No region with a level of its own, no fixed reach (the user: "if a light is shining then it goes until it realistically dissipates or hits an object").
    - (round 074) Whatever glows is on a circuit and is a source of light: a lamp's lens, a chandelier's prisms, a sign's lamp. A new built area registers a layer of light and its fixtures before it is sent.
    - (round 072) concourse_circ2000.dxf is used for the driveway's curbs ONLY (the user: "there are parts that just aren't right"). The experience starts under the carport at 8:00 A.M., Tuesday, September 11, 2001; the date under the clock follows it both ways.
    - (round 071) Many small circuits are drawn as ONE mesh coloured per circuit (POWER.hooks), a panel's handles as one mesh; a room's equipment is drawn only from near by on its own floor -- detail must not cost the lobby its frame rate (draw calls are measured before / after).
    - Vestibules are glass in stainless mullions with a stainless roof, mapped from the CAD plan corner by corner; the floor runs through every opening (no gap between the slab's edge and the room beyond).
    - Artworks are not reproduced: where an artist's piece hung (the black relief on the lobby's east wall) the model carries a plain stand-in of its own at the same size and place, said to be one. Inscriptions and signs (the dedication tablet, floor numbers, "Restaurant") are lettered from the photographs.
    - Where a wall is set back for an entrance, the wall over it is set back with it up to the ceiling (the user, 2026-11-15).
    - A mesh built from loose quads in a textured material is given texture coordinates (BASE.geo(B, scale)): marble never renders as a flat colour.
    - The sloped roof is built as it is built: inclined WF columns and channel girts on the slab at the fascia, panels mounted on the steel, the concrete curb under the coping -- never solid blocks.
    - The exterior is 100% hero: every visible exterior piece built to the drawings and photos, nothing stray.
27. **Floors and borders:** the marble borders in lobbies, alcoves and corridors sit flush with the carpet, which is laid inside them.

## D. Building elements

### Doors and entrances
28. **[T] Door leaves fill their frames.** Pairs meet at a hairline.
29. **[T] Exit doors swing toward the stair** and have a push bar on the push side.
30. **[T] Elevator entrances in lobbies** (stone or marble faces) are set back per detail J/233:
    - the door line 11¾" behind the stone face;
    - stone returns at the jambs and soffit;
    - a stainless-clad frame;
    - the doors and frame lit from the lobby;
    - the sill (door tread) between the frame's jambs, under the doors;
    - the recess floor in front of it in the border's stone (white marble at locals, verde at the shuttles), joining the corridor border;
    - the floor plates wholly on the jamb reveals, readable from the car.

### Local lobbies (every floor)
31. **[T] Winglets at both ends.** At the mouth and at the back, the walls run out to the diffuser edge.
32. **Finishes:**
    - travertine side walls and winglets, with **no base**;
    - a thin marble border along each side wall, the carpet between;
    - a diamond under each car (not on 78);
    - a drywall ceiling with luminous side panels.
33. **Back wall:** wood panelling with the vinyl base, except on 78, which has three bead-studded mirror stainless panels in stainless trim with a stainless base.

### Wall devices (fire alarm, call stations, signs, panels)
34. **[T] Every wall device sits on a real wall face**, clear of every door, elevator opening and frame, and clear of other devices.
35. **[T] Every ceiling device sits in its own free tile**, never on a light fixture.
36. **[T] Call stations:** UP only at the bottom of a bank's run, DOWN only at the top. A floor the cars run both up and down from has both buttons -- the concourse's stations of the core's cars that go on down to the service level (the user, round 073b: "remember elevators at concourse that go down and up (in 1s core) need the down button too").
37. **[T] Firemen's recall key:** only at a bank's designated level (1, 44, 78).

### Sky lobby (78)
- **Floor:** no carpet diamonds in the main corridor or the local lobbies; two in each end window bay, on the axis. The alcove's side borders run across the main corridor to the north cross corridor; no band across a mouth; a band at each pair of doors.
- **Ends:** light green only on the two walls carrying the main corridor's sides out to the windows, and on the convector shelf between them. Every wall running north or south off that strip is the typical cream. The perimeter columns in that width are verde, face and sides. A backless wooden bench and plants in each bay; downlights centred in each area.
- **Shuttles** are walk-through cars: doors at both ends. Each side's bank (PE 12-16, PE 18-23) answers only its own call stations. Their recess runs up to the lens band, the verde over the head flush with its face.
- **Alcoves:** the north alcove is the south alcove mirrored (depth, doors, finishes); both built by one builder.
- **Bank signs:** a polished stainless prism, top at 8'-0", the glowing floors centred on its faces, the black numerals just under it and on the pier (condensed, never shorter, if a number would run past its end).
- **Hall stations:** the floor sign only over local banks' stations; the shuttles' stations at each end of each bank between its last two cars (at CE 17's end, one pier over).
- **No warden station on 78.**
- **The window head trim** sits at the window head, which on 78 is higher than the typical ceiling.
- **The west escalator well** has no guard rail.

### Escalators
- The handrail, glass and newels at the upper landing are at the landing's own height.
- The steps have risers.
- The floor stops at the landing plates' outer ends; the plates run the pair's full width. The slab is cut under the steps at every landing (a shallow pan under), never a strip of floor between the cut and a well.

### MER band (75 / 76)
- The washer-track projections slope from flush (bottom of 75's spandrel, top of 77's) to 7" at the band.
- Three column-cover seams above the band. The louver wall is louvers its full height (no exterior panels), mullions at 3'-4", vapour-tight lights on every 6th column.

### Exit signs
38. **Placement:**
    - Flush on the wall over the door they mark, or end-mounted on a wall where the user said so.
    - Never floating in space.
    - Mounted over a taller door's head, not inside the opening.

### Ceilings
39. **Over wells:** a ceiling stops at a well with a plaster fascia up to the slab, except along a wall.
40. **Plenums and rooms open to the structure** have no lay-in ceiling.

### Stairs
41. **[T] Flights meet their landings at every storey height**, including the 14' storeys. Slab openings are cut lane by lane.

## E. Floors and systems

42. **Base building only on the floors being built.** Tenant fit-outs (partitions, furniture) are done separately, later. Every built floor still gets the baseline systems:
    - fire alarm devices, sprinklers and riser;
    - power panels;
    - emergency lighting and exit signs.
43. **Systems follow the floor's own data.** A floor added later gets its fire alarm, power and exits from the shared code, without being hand-added to lists.
43a. **[T] Systems are whole networks, built to grow.** A building system (fire alarm, power, elevators, HVAC) is set up as its full topology in data: every panel, controller and link is a node with its parent, location and the floors it serves, including the ones not built yet (the fire alarm's head end at the fire command station, the regional MXL-VRs, every PSR). A new panel or floor plugs into that network and works without rewiring. Logic routes through it: a command acts on the panel's reach, outputs go through the node that really drives them, a node down or cut off behaves as the real one did (degrade modes), and other systems hang off its event bus instead of being called directly. (User, 2026-11-13.)
43b. **The fire alarm comes first among the systems.** On every floor, hero or not, its look, its logic (what is where and why, per the sheets: E-0xx floor sheets, E-1 legend, E-2 mounting details, E-3 wiring, E-14-17 / E-42 / E-55) and its function get the most care. Controls only where the real system had them: the floors' ATCs and TSCs are terminal cabinets; the keys are at the regional panel (75 MER, standing in on 78's freight lobby until the MER is built) and the fire command station. (User, 2026-11-13.)
43c. **Fire alarm equipment is finished work.** Every cabinet and box (PSR, amplifier, NTC, TSC, ATC, battery cabinet, the MER lineups, the tenant panel and TD, the warden / FD phones) is modelled in detail -- eased edges, hollow back box, door on its gasket with hinge and key lock, framed windows with the modules behind them -- opens onto real insides, and shows the system's live state on its LEDs / LCDs (alarm, alert, signals, power, battery, network, troubles). Anything the real equipment did that the model can do, it does. Photos (2 WTC 7th floor, the PSR closet) set the look; take them with a grain of salt where they are partial or mid-work. (User, 2026-11-13, 05:55.)
44. **[T] Elevators:** only built floors move. A car opens only where its hoistway has an entrance; a button for a floor it doesn't serve is a blank plate. Specifically:
    - On 77 and 79 only PE 78 and PE 79 have entrances, so the other bank A cars have blank plates for 77 and 79.
    - Shuttles PE 12–23 serve floors 1 and 78. CE 17 serves B1, 1, 44–74 and 78.
    - Bank D serves 101–107.
    - All zone III cars except FE 99 are present.
45. **Escalators:** each pair has one up and one down unit; the west pair runs 78↔77, the east pair 78↔79. They stop with the STOP button and restart with the key.
45a. **[T] Furniture (82 only, for now) is placed with extreme care.** Room by room as the plan labels the rooms (office, conference, computer room, model shop, files, storage, reception, open office); never in a doorway or a door's swing, never in a corridor or an aisle, never against the glass or in front of a wall device; chairs face their desks / tables; every chair can be sat in (use; Shift stands) and every door and chair can still be reached on foot. tools/furnish82.py checks all of it before it writes the layout. (User, 2026-11-13.)

## F. Controls and visibility

46. **Keep god mode and the touch controls.**
47. **Controls:** use is left click; Shift sprints (seated: stands up); Ctrl crouches. Hot keys (user, 2026-11-15): 1 outside Tower 1's main doors, 2 inside the plaza level's entry doors, 3 the fire command center, 7 the 78th floor sky lobby, 8 the 82nd floor elevator lobby, 9 the roof stair; G god mode; V the fixed aerial view from the north-east at the 78th floor's level.
48. **[T] Three storeys drawn inside, all of them from outside.** Inside, always the player's storey and the ones under and over it (four on a double-height MER storey), so whatever reaches into the next storey stays. Outside the tower in god mode, every built storey stays drawn at low detail (walls, slabs, columns; no fixtures) so the tower never reads as hollow; within 80' of the glass the three at eye level in full. (User, 2026-11-13.) Elevator cars are drawn only when they can be seen, and every car drawn with its doors open is lit.

## G. The site and the day (round 075 on)

49. **The site grid places everything outside 1 WTC.** The Port Authority's plans give points as N / W in feet; Tower A's centre (N 4802.495, W 10065.495) is the model's origin, `SITE.x(W)` / `SITE.z(N)` in 01_core.js turn a grid point into model x / z. Where a sheet gives coordinates they are used as written — nothing on the site is placed by scaling a scan when the grid gives it. (A-E-5 / A-E-6 / A-C-9; Tower B's centre 217'-0" east, 337'-0" south.)
50. **2 WTC is a copy of 1 WTC's outside** (user, 2026-11-20: "2 can be a copy of tower 1s shell, (just note that 43 and 67 are normal 12ft floors in 2 unlike 1wtc). Also no antenna on 2. bare roof is fine."). It is made from 1 WTC's skin as built (33_tower2.js), turned a quarter turn (1 WTC's east face is its north face): a change to 1 WTC's outside shows on 2 WTC without being built twice. What only 1 WTC has (its mast, what stands on its roof) is built with `ONLY1` set and is left out of the copy. 2 WTC is not built inside and cannot be entered.
51. **The day's facts are the user's; `docs/day_plan.md` holds them.** Times: 8:46:40, 9:03:11, 9:59:03, 10:28:22; each collapse 9–11 s. Every round that builds a stage of the day starts from that file. No people are shown — the building, the aircraft, fire, smoke and debris only. The collapses are choreographed from the record, not simulated.
52. **3–7 WTC are good generalized forms** (user, 2026-11-20: "GOOD QUALITY, but generalized models. 3d but they can just be basic forms"); they come after the two towers and the plaza.
53. **[T] The day is a function of the clock.** What an event of the day changes (a hole, fire, smoke, an aircraft's place, the flicker) is worked out from the clock's time every frame, so dragging the clock back puts it all back; only what a system does itself (the alarm it latched, a sound) happens as the clock passes the time, and is taken back when the clock is dragged back across it. (34_day.js; qa/t_day.js.)
54. **The impacts follow the drawings.** The holes are the NIST damage drawings read into masks (tools/day/holes.py -> data/impact.json); what is traced by hand is listed in the tool with its coordinates. Each aircraft's place and roll are solved from the drawing's wing tips, its speed, heading and descent are NIST's. Fire and smoke are generalized and said to be.
55. **No airline's name or emblem is drawn**; the two aircraft carry their schemes' colours and stripes only.
56. **The flicker and the alarm (user, 2026-11-20):** "when the planes hit, the building does have a quick power flicker (couple sec max) and the FA system monitors all blink a little too"; "the alarm DID sound on floors below impact but no FCC announcements were made just the automated alarm."
57. **The fire command station shows both towers (user, 2026-11-20):** "floors where alarms are tripped should have their button lightup and then floors where warden phones or FD phones are picked up should have those respective buttons flashing. (can be a few randomized except for floors that are built. those should have to be picked up for it to flash in the FCC)"; "two wtc should have the same FCC effects and alarms showing as 1 just for its respective info." The day's added floors and calls go through FA.EXT (30_fire.js), never around the panels' own logic.
58. **What an event breaks is hidden, not deleted.** The day's damage (35_damage.js) hides what was there (door leaves, their colliders) and shows what it became, both from the clock; nothing built before the event is removed from the world.
59. **The cars after 8:46:40 (user, 2026-11-20 16:07):** "random elevators should get stuck ... They all flicker and freeze or briefly fall but some will stop after breaks engage and then not restart. THEN theres a low random chance that if you switch the elevator on and off (either at FCC or the generator switch in the cab) that you can get it to start up again"; "the elevators with shafts damaged by the impact zone will not be usable"; "Some elevators won't have working breaks and also fall. I know PE8 was one of those." Their states (c.out / c.stuck / c.drop) show on every starter panel (16:10: "stopped or damaged elevators should be reflected at the starter panels").
60. **A tower's events touch only its own systems** (16:07: "only tower 2s backup panels in tower 1 flicker in the south tower impact. building 1s lights and own systems weren't affected").
61. **Nothing hangs from a surface that is not there** (user, 2026-11-20 17:14: "the ceiling damage elements are appearing as floating outside CE6 and 7"). Anything placed against the model -- hung from a ceiling, fixed to a wall, set on a floor -- is placed from the surface actually found there (`DMG.ceilAt`, `DMG.hitWall`); where none is found within reach, it is not placed.  No made-up heights. [T: t_day]
62. **The collapses are choreographed, not simulated, and cut the real model** (user, 2026-11-20 18:27: "just make sure its animated, lots of debris falling. thick smoke trailing the massive debris segments"). Each tower is drawn as built until its time; then the shaders cut it at the crush front and carry the upper block on its hinge (36_collapse.js; 02_mats.js COL_VS / COL_FS) -- no stand-in tower.  Every material that can be in a tower's footprint takes the cut: the lit and glass shaders by their code, the built-in materials patched at build.  The footprint reaches 5' beyond the glass line (the column covers stand 3'-10" out).  Debris, dust and the cloud are functions of the clock (RULES 53).  [T: t_collapse]
63. **What the record says and what the user says are both kept, and the difference asked** (2 WTC's tilt: NIST east / south, his "west / south-west").  Until he answers, the record is built and the choice is one named setting (COL.TILT2, COL.SPIRE).
64. **What glows shines through smoke** (user, 2026-11-23: "all of the lights and exit signs ... display as off after the 1st impact"). The smoke's fog takes lit surfaces, not emission: a lamp, a sign, a screen stays bright in the haze (02_mats.js: the fog mixes L x base, the emission added after it).  A light is out only when it is broken (LIGHT.dead + the shader's tDead) or its power is gone.  [T: t_077b]
65. **Damage appears when its cause reaches it, and where its cause was** (user, 2026-11-23: "it just spawns in before the explosions even happen" / "it was localized"). Every damage area has its own time (the blast's arrival down the shafts); broken lights are picked by distance from the blown entrances, nothing far away.  [T: t_077b]
66. **One fire, one map** (user, 2026-11-23: "no broken windows, no expanding fire" / the smoke "from the impact sides initially, but as fire spread ... from all sides"). Each tower's fire is a map of bays (20' x a floor) with the time each catches and burns out; the flames, the windows breaking, the soot up the face and the smoke all read that one map, so they spread together on the clock.  [T: t_077b]
67. **The site is placed by the grid and the registered sheets** (round 078). What stands outside the towers is placed from the site grid (RULES 49), from the user's marked concourse plan registered on both towers' column rings (the plaza buildings' overhangs and 30' grids, West Street's wall lines, the hotel) and from the paving sheets (the 1998 granite set is the plaza's paving: the user, 2026-11-23: "all good"). Readings are written down as they are read (`plans/site/r078/ANSWERS.md`): a sheet is not read twice from memory. [T: t_078]
68. **The site's works of art are plain stand-ins** (RULES C, "Artworks are not reproduced", applied out of doors): the bronze in the fountain, the stainless piece in the square's south-west, the black granite piece at the Church Street court and the 1993 memorial are forms of the model's own -- a ball on a drum, a slab, a block, a round pool -- of the right bulk where each stood, and said to be. An emblem is likewise not reproduced (6 WTC's pylon: a plain roundel with the house's name). [T: t_078]
69. **4, 5 and 6 WTC are one builder** (`PB.build(spec)`, 38_pb.js): a spec is the overhang's outline, the grid, the levels and the kind of wall. Every column of the grid stands from the plaza up (the user: "the columns all need to be present ... the normal grid resumes at plaza level and up"); the overhang is 15' beyond the outer row (6 WTC's west and south: 12'-6"); the arcade's ribs and vault spring from the outer row; on a street side the outer row and the shop front come down to the walk. They are not built inside. [T: t_078]
70. **One builder per kind of thing, across the site** (RULES 2, out of doors): the plaza's pylons are the West Street sign's builder (`CARPORT.pylon`), its railings the base's (`BASE.rail`), 2 WTC's stairs are 1 WTC's copied with its skin (33_tower2.js: RULES 50). A thing on the site that the model already builds is never drawn a second way.
71. **Ground that is not a box's top is a function** (`SITEG`, 03_world.js; `PLAZA.ground` / `PLAZA.level`): the square's pitch to the fountain, the court's ramps and steps, the streets' sloping walks. Whatever stands on the site asks `PLAZA.level(x, z)` for what it stands on -- no height is typed in twice. [T: t_078]
72. **The fountain runs by the clock** (the user, 2026-11-23: "it was running before the first impact and trickled out for a while in a reduced capacity and then stopped after about 10 mins or so"): `PLAZA.flow(t)`, RULES 53. [T: t_078]
73. **The player's `P` is never shadowed** (round 078: a module's own `P` made its `P.y` undefined and hid the whole site). A module's registry takes another name; likewise `g`, `M`, `E` keep their meanings inside a module.
74. **Where the user's 2001 recollection and an earlier sheet differ on what stood on the plaza, the 2001 state is built and the sheet's difference told** (the pylons: the 1998 sheets draw the earlier signs 22' - 23' out and 8' - 10' off the faces' middles; he places the 2001 ones on the middles, 10' - 15' out). For structure and dimensions the sheet still governs (RULES 15, 26).
75. **Out of doors is lit by the sky, also at the towers' feet** (user, 2026-11-23: "the tower lobbies went black it seems?"). The base's trees and bays over the plaza are outdoors (RULES 26): a layer of light whose probes lie inside solid covers is never used for them (02_mats.js).
76. **A building's roof is read from its roof plan and checked against an aerial photograph** (user, 2026-11-23: "be sure to check the roof plans and check them against real photos"): penthouses and bulkheads have the plan's sizes and stand over the cores they serve; what the plans do not give is said to be assumed.
77. **What a photograph shows of a later change wins over the original plans** (user, 2026-11-23: the Vesey escalator "was originally entirely stairs which is why the plans show that but an escalator was added -- also the stairs north of 6wtc were removed when 7 was built"). The plans place things; the 2001 state is built (RULES 15, 74).
78. **A site building is built in its own module from its own sheets, one element at a time, with its readings on disk first** (round 078A; the user, 2026-11-24 00:22 / 00:40: low-poly results, things "in a completely different spot than was mentioned", two-hour rounds). Before code: every sheet's numbers into `READINGS.md` and every photograph read one by one into `PHOTOS.md` beside them (`plans/site/r078a/4wtc/`); then the module (4 WTC: `40_wtc4.js`, `WTC4`), its parts checked in the real renderer at eye height against the photographs (cameras asked for `PLAZA.level` -- not guessed) and over the plan. A later sheet or photograph that moves something is written into the readings with the move (the PATH entrance: the 1993-95 plaza plan). The detail of the twins is the bar. [T: t_078]

