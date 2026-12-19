# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.6.8 (2026-12-19; conversation v2.6 — B3 / B4's review fixes finished (v2.6.1), the dev view (v2.6.2), B2's steel (v2.6.3), its connections (v2.6.4), its concrete and the nine elevator pits (v2.6.5), the user's B2 review (v2.6.6), B2 checked whole (v2.6.7), **the rails, curbs, stairs and ladders of B6 - B2 and the handoff (v2.6.8)**)  ·  **Next:** v2.7: anything left of the B2 review, then **B1**, in the same order (steel, connections, concrete)
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit, version in its title, pushed to `main`.

**Keeping this file short** (v2.2, after the user's "why does this fill up so fast"): every new conversation reads this file in full (and only what `CLAUDE.md` lists), so it holds only the current state, the queue, the open questions and the log of the current conversation.  Round-by-round status sections (§6 letters) may be added during a conversation; at its end they and the log move word for word into `docs/history/` and `CHANGES.md` gets the conversation's summary.  Detailed readings belong in `docs/readings/`.

**User starts a session:** new conversation → "v2.x, repo MrSquishyMan/ExperienceWTC" + the work load. If GitHub access fails, upload this file and `PROCESS.md` instead.

---

## 1. The project

A walkable reconstruction of **1 World Trade Center (North Tower)** as of **Tuesday, September 11, 2001, 8:00 AM**. The standard is the user's: *"hero level quality on everything."* This is a **restart on fresh foundations** (decided 2026-11-17). Everything learned in the first 74 rounds is kept as reference in `legacy/`, but none of the old code runs.

**Why restart:** the old build (`legacy/`) reached a lot: floors 77–83 inside, B1, the base, the carport, the crown, plus power, traced light, elevators, alarm and multiplayer. But it was built with hand-placed numbers and patches on a 2021 engine, and quality was drifting. The fresh build turns that knowledge into data and generators.

---

## 2. Stack (approved by the user 2026-11-17; built in v2.0.1)

- **Language:** TypeScript, strict (`npm run check`).
- **Renderer:** three.js r187 `WebGPURenderer` (TSL node materials); falls back to WebGL2 by itself where WebGPU is missing.
- **Light:** traced, our own engine (`src/light/`): WebGPU compute on the renderer's own device; the same algorithm on worker threads for WebGL2.
- **Build:** esbuild → **one self-contained HTML file** (`npm run build` → `dist/wtc_v<version>.html`, 7.8 MB with the scanned materials and the cover). Workers, the scans (`assets/scans`) and the cover (`assets/cover`) are inlined.
- **QA:** `python3 qa/run.py` (Playwright + headless Chrome; WebGPU in software via SwiftShader). Claude's machine has no graphics card:
  - headless Chrome **cannot present a WebGPU canvas** there (the GPU process dies on the swap chain). QA therefore runs WebGPU with `?offscreen`
    and takes its pictures with `__WTC.snapshot()`: the view rendered into a target and passed through three's own output transform (AgX, sRGB).
    The real canvas is checked through the WebGL2 path (`?gl`), which presents normally.
  - real speed can only be measured on the user's computer: the HUD shows fps, the light engine's ms per batch and its sweeps.
- **Not chosen, and why:** Unreal/Unity (desktop editors Claude can't drive); Godot and Rust/Bevy (lose the link, headless self-checks and fast iteration, for no visible gain).

---

## 3. Architecture

1. **Layouts are data, not code.** Every solid and emitter is a data entry that names its **source** (`src`): the sheet, the dimension string, the user's answer, or `ASSUMED: …` / `TEST` / `CATALOG: …`. The offline checks fail on an entry without one.
2. **One generator per element type** (`src/gen/`): so far `fixture.ts` (housing + luminous face) and `door.ts` (hinged leaf). Each is built once to hero level and used everywhere.
3. **One world model, every system derived from it.** `World` (`src/world/world.ts`) holds **solids** (oriented boxes: what is drawn, what light is traced against, what stops the player) and **emitters** (luminous faces on circuits). The mesher, the light engine and the player's collisions all read the same list; nothing is kept twice.
4. **Plans pipeline** (from v2.0.2 on, as sheets arrive): scans registered once to model coordinates; dimension strings entered as numbered checks.
5. **Tests from day one** (`qa/`): type check, data (sources, no overlapping solids), BVH vs brute force, light physics (energy conservation, no light without a source, a shut door stops light), GPU tracer vs CPU tracer, live changes, reference views.

**Repo**
```
data/floors.ts         floor table (from legacy EL_A), floor names, zones
src/main.ts            boot, scene loading, frame loop, HUD, auto exposure, QA hook (window.__WTC)
src/core/              units (y = El - 302, feet-inches), small vector maths, colour temperature
src/world/             world.ts (solids, emitters, live changes), cutgeom.ts (cut solids), cull.ts (hidden faces), terrain.ts (strata +
                       excavations), sky.ts (sun + sky)
src/gen/               generators: fixture.ts, door.ts
src/light/             prepare.ts (atlas, BVH, light grid, portals, packing), kernel.wgsl.ts (GPU), kernel_cpu.ts (CPU),
                       engine.ts (GpuLight / CpuLight), engine_shared.ts (uniforms, history schedule), cpu_worker.ts
src/render/            dev_view.ts (the dev view, v2.6.2), mat_defs.ts (materials as data), texgen.ts + tex_worker.ts (procedural textures), materials.ts (TSL), mesher.ts
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/ui/                menu.ts (main / pause menus, options), settings.ts (saved settings, the layer rules)
src/scenes/            site.ts (the WTC site), lab.ts (ENGINE TEST LAB, not part of the building)
qa/                    checks.ts (offline), harness.py, run.py (browser), out/ (pictures, not committed)
tools/                 build.mjs, test.mjs
legacy/                the old project, text only (read-only reference)
```

### The light engine (what to know before touching it)
- **Sources:** only emitters (fixtures' luminous faces, in lumens, on circuits), the **sun** (NOAA position for 2001-09-11 08:00 EDT, clear-sky extinction) and the **sky** (Preetham, turbidity 2). Nothing else adds light: no ambient, no fill, no emissive "glow" except a lens showing the very luminance it emits.
- **Where light is stored:** a lightmap atlas. Every built face of every opaque solid has a chart (default texel 3" on the GPU, 6" on the CPU; terrain coarser), plus a dominant-direction map that lets the normal maps respond to the traced light. Moving solids (doors) have charts too, re-traced where they stand.
- **Per texel, per sweep:** the fixtures' direct light (v2.2.11: each fixture's **unshadowed irradiance exact** (Lambert's polygon formula over its rectangle, clipped to the surface's hemisphere), only the shadows sampled: up to 8 fixtures in reach one shadow ray each, more: one drawn by its exact share; over 64: the old RIS), one sample through the **portals**, one sun sample (shadow ray through the sun's disk), one bounce ray (cosine; reads the hit texel's last irradiance, so every sweep adds one more bounce).
- **Sweep order:** linear over the atlas, as before (v2.2.11 tried coarse to fine in 16 steps, nearest block first: on the user's GPU the first sweep showed a lattice of single samples, worse than the rows; reverted in v2.2.12, the code in git at 66fef80).
- **Portals:** every pane of glass is sampled like a light for whatever lies beyond it (sky, sunlit ground, a lit room); bounce rays that pass through glass add nothing (no double count).
- **Plane groups (v2.1.15):** coplanar faces on a world axis that touch share one chart (a virtual box per group; members point at it): the floor or wall made of many pieces is lit, filtered and interpolated as one surface (§6an).
- **Resolve:** direct light kept sharp; bounce light smoothed over its chart (5×5 Gaussian, wider while samples are few, edge-stopped) — it varies slowly and this removes its noise; texels inside other solids take a Gaussian-weighted fill from every valid texel within 3 (v2.1.15); chart gutters filled.
- **Live changes** (`World.setCircuit`, `moveSolid`): every texel's history is dropped at its next visit, newest-sample-only for 6 sweeps while the bounce settles, then the window doubles each sweep to 2,048 samples (`CapSchedule`).
- **Units:** feet, lumens, foot-candles (irradiance), cd/ft² (radiance). Auto exposure (the eye adapting) meters the view.
- **Checked:** a closed room receives its fixture's lumens (5,002 of 5,000); with ρ = .5 everywhere it receives Φ/(1−ρ) (9,803 of 10,000); every texel exactly 0 with no source; GPU = CPU within noise.
- **Known limits (to do):** RIS draws candidates uniformly from a cell's list (fine for tens of fixtures in reach; a floor with hundreds wants per-cell weighted tables); one lens mesh per fixture (merge per circuit when floors fill up); glass is drawn as reflection + transparency without its tint on what is behind it; specular highlights are not traced (all surfaces so far are matte); beyond the model's terrain edge the sky's below-horizon colour shows as a flat grey band (the earth past the model) — to be replaced by distant ground when the site is built out.

---

## 4. Build order

Bottom-up (`PROCESS.md` §1–2). First zone: **Sub-thru-7** (B6 → 7th floor), starting at **B6, El. 242'-0"**, then B5, B4 … Each floor goes Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical and is 100% finalized before the next floor up. Then Zone I, Zone II, Zone III. Floors 77–83 and the other areas the legacy build reached are rebuilt when the climb reaches them, from the legacy knowledge plus the user's references.

The engine foundation was laid in v2.0.1. Plan registration tooling comes with the first sheets (v2.0.2).

The old build stays published at https://claude.ai/artifact/U9pc1iW5cwwV7dTEkCP6KG as the reference to match or beat. The new build publishes to its own page.

---

## 5. Coordinates and facts carried over (verify against legacy before relying on them)

- **Units:** feet. **y = elevation − 302** (El 294 → −8, B1; El 310 → 8, concourse level; El 332 → 30, plaza-level lobby).
- **Floors:** the floor table is `data/floors.ts` (ported from `legacy/src/01_core.js` `EL_A`). Never assume a 12-ft module.
- **Axes:** +x east, +z south, yaw 0 looks north (−z). Tower centre (0,0) = **Port Authority N4800.00 W10063.00** (R-64): x = 10063 − W, z = 4800 − N (decimal feet, the foundation drawings' system: the user, v2.0.2: "use the coordinate system on those foundation drawings"). Plan north is the PA grid (Church St line); true north ASSUMED N 29° E.
- **Streets (the user, v2.0.2):** Vesey St north of Tower A, West St west, Church St east, Liberty St south.
- **Grade (the user, v2.0.2):** site ground level El 310'-0" (concourse); west grade about El 304–310 rising to about El 320–326 on the east; the fore-plaza steps up to the plaza at El 332 (2nd floor). Everything outside the tower footprint is **Subgrade** (PATH station and tracks on B6/B5 there; the old PATH tubes were removed). The slurry wall is optional.
- **Tower geometry:** perimeter column line ±103.7, glass line 102.03, chamfered corners (K 198.33). Facade columns and pitch are in `legacy/src/03_world.js` and `25_tower*.js`.
- **Where the knowledge lives in `legacy/`:**
  - `docs/phase3_plan.md` (and the earlier phase docs): every user message verbatim, and how it was read
  - `RULES.md`: the rulebook
  - `HANDOFF.md`: round-074b state, systems and the light engine design
  - `CHECKLIST.md`: per-round history
  - `docs/b1_notes.md` and the base notes
  - `data/*.json`: floor layouts 77–83, escalators, fire, alarm
  - `tools/`: plan readers and registration scripts, including sheet homographies
  - `src/`: every settled position and dimension (e.g. `29_ylobby.js` for the lobby, `29_yservice.js` for B1, `18–21` for floors 77–83, `26_*` for the crown)
- **Plan sources:** the user's own drawings first; among Port Authority sheets, the one dated closest to 9/11 wins. Drawings come as scans (Port Authority FOIL), so ask for 400–600 dpi lossless when filing.

---

## 6. Status

| Area | New build | Legacy had |
|---|---|---|
| Process (`PROCESS.md`) | set v2.0.1 | — |
| Foundation (renderer, light engine, builders, world, QA) | **built v2.0.1** — see §3 | WebGL r128, light by layers |
| Site world | terrain sloping El 307 → 323 west to east; the slurry wall from the user's 242.dxf and the bathtub dug to El 241 inside it; Tower A and Tower B as columns (§6a, §6g); rock top ASSUMED El 252 | — |
| Engine test lab | built (not part of the building) | — |
| Terrain | blocks split where their sides are hidden (no lightmap below the neighbours' surface); charts at least 2 texels across | — |
| Tower A | (**v2.4: B6 and B5 checked again and finished, not yet reviewed:** B5's steel and connections, B5's concrete (v2.5.2 / v2.5.3: its column wraps, the part plan's block walls, the channels' casing and the concrete in the columns' lips taken out, RULES 122), openings on their strings, cavity walls, bands and channel casing, B6's footings against SA-1, 706 / 805 on "89'-0 1/2"", the grillage encasements filled) the foundations from the rock up, the elevator pit, pits and trenches, the B6 slab (v2.1, archive §6ab – §6ah); the exterior wall below the trees and every column below Floor 1 (§6h, §6i); **B5**: framing (SA-3), posts, hangers, connections, slab, casings, step walls, iron stairs (v2.2.1 – v2.2.16, reviewed by the user); **B4**: framing (SA-4), every connection from Book 6, the 15" slab and the ramp (v2.2.17 – v2.2.21); v2.3: checked again sheet by sheet (`docs/readings/b4_review_v2.3.md`), connections corrected in v2.3.1, the concrete in v2.3.2 / v2.3.3 (the band over the wall, square at the corners, H-H, curbs, the corridor at 264'-6", every opening read again), 715 at 605 and SA-4 Z-Z's anchors in v2.3.4, 719 / 719A at 1006 in v2.3.6, Book 5's studs (11,630) in v2.3.7; X-X's two beams skipped (the user); **finished, not yet reviewed**; **B3 (v2.5)**: framing in place from SA-5's strings and Book 5 (v2.5.1, 335 members, 20-A-1 / 20-A-2 / Y-Y; `docs/readings/b3_framing.md`), every connection (v2.5.4 – v2.5.8), no studs (Book 5), the concrete (v2.5.9: slab by SCA-5 / SCA-6's marks, casings, the band, 70 openings, the corridor's ramps; `docs/readings/b3_concrete.md`), the user's answers (v2.5.10: the (+6") rooms, the SE bays 8"; B4's south slab stops at the refrigeration plant), the webless skewed beams and the slab's flicker on the floor-top steel fixed (v2.5.11); **the review (`docs/readings/b3_review_v2.5.md`): steel done (v2.5.12: 5696 at the NE stair, 2689 / 2703 on 904 / 906's centre lines, 310A to its plan), finished in v2.6.1**; **B2 (v2.6)**: framing in place (v2.6.3, 322 members; `docs/readings/b2_framing.md`), connections and concrete next | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the foundations (v2.1, archive §6ad – §6ag); the PATH side: filter stone, ballast, tracks 3 / 4 / 5, piers, walls, Stair K-7 (v2.1.9 – v2.1.15); the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |


The round-by-round sections §6a – §6at (v2.0.2 – v2.2.21) are in **`docs/history/handoff_v2.0-v2.2.md`**, word for word under the same letters; `CHANGES.md` is the user's summary of each conversation (not startup reading).

---

## 7. Queue (the user, 2026-12-15; v2.3's answers 2026-12-16)

1. **B4 is finished (v2.3)** pending the user's review of the v2.3 builds.  Skipped by the user: SA-4 section X-X's two small beams
   by 508 (no size found; `docs/readings/b4_review_v2.3.md`).
2. **v2.4 — B6 and B5 checked again: done** (v2.4.1 – v2.4.8; `CHANGES.md` v2.4; its queue and the user's answers word for word in
   `docs/history/handoff_v2.4.md`).  Since then (v2.5.2 / v2.5.3): B5's column wraps, block walls, the channels' casings and the concrete
   in the columns' lips taken out (RULES 122).
3. **v2.5 — B3 (SA-5 rev 5): steel, connections and concrete built (v2.5.1 – v2.5.11); the review begun (v2.5.12).**
   **The rest of the B3 review: done in v2.6.1** (`docs/readings/b3_review_v2.5.md` §v2.6.1), with B4's shafts and its (+6") floor.
   **B2 now, in this order (the user, v2.6): steel -> connections -> concrete**, each checked before the next; sources and first
   readings in `docs/readings/b2_sources.md`.  **The user's answers (v2.6.0):** (+4) = 4" above the finished floor; 8B13 at 1003 is
   "110", top at (-6); the 6" pipe post stops where it was built (S-2), but build B2's steel that is called for and shown (SCA-7: 20-A-1's channels
   at 503, 20-A-2's beams at 1003); SCA-8 is later than SA-6: 2602 (-3'-4") at 1001 stays; the nine elevator pits' concrete built
   with the structure (no block walls).
   **Steel: done (v2.6.3); connections: done (v2.6.4, `docs/readings/b2_framing.md`); concrete and the nine pits: done (v2.6.5, `docs/readings/b2_concrete.md`).
   The user's review: done (v2.6.6); the whole level checked (v2.6.7, `docs/readings/b2_audit.md`).  Next: B1 (v2.7): ask the user for its sheets (framing SA-7, its concrete plans, the architectural plan A-A-15: rev 12 is in hand from this conversation, ask again if it is gone); the iron stair up from B2's pump room goes in with it (`docs/readings/rails_ladders.md`); Book 8's sections for its level are in hand.**
   The order as the user set it (2026-12-16, "order looks good"): v2.5.1 steel from the strings and Book 5,
   20-A-1 and 20-A-2 (**done**) -> **connections v2.5.4 / v2.5.6 – v2.5.8 (every end); studs: none (Book 5); concrete v2.5.9 (done)** -> v2.5.2 the user's review fixes (**first: B5's column wraps and block walls out, done**; B3's steel review pending) -> v2.5.3 every connection from Book 6 (index WTCI-20 pp9 – 12) and
   20-AB-16 Det. A / B -> v2.5.4 concrete (SCA-5's 5" core, SCA-6's 4 1/2" floor and its 8" / 12" / 18" / 11" bays, Book 8 8-AB4-11.1 –
   11.5, the core pits' slabs 8-AB3-8, **no concrete round any column and no walls but the step walls** (RULES 122, v2.5.2), **the corridor's ramp again at its north end** (as B4's
   A-A-10), the curbs / sills SCA-6 sends to A-A-12) -> v2.5.5 studs (Book 5: none on SA-5's members so far), checks, handoff.
   **The user's answers (2026-12-16):** (1) members with no detail by the pipe shafts: best guess, read whichever copy is clearer;
   (2) a channel's flat side goes against what it is mounted to, trust the Manual; (3) "(+4)" = top of steel at El 274 (the typical
   -4" plus 4": **corrected by the user in v2.6: 4" above the floor, El 274'-4"**); (4) 20-A-1 / Y-Y: other pipe shafts, do what we can; (5) **no concrete wraps the columns**: CMU on all columns
   (architecture); the plenums' insides are parged (with the architecture); (6) the subgrade members drawn for reference (Book 8
   8-AB4-11.6 / 11.7, Tower B, SCB-144, 1308 / 1407): ignored.  Defaults accepted: the core elevator pits' slabs now, their CMU walls with
   the architecture; curbs / sills SCA-6 sends to A-A-12 built as structure.
4. **Next: the structure up to the 9th floor** (the user, 2026-12-16; PROCESS §1): the columns are built to that height; framing and
   concrete floor by floor, each 100% before the next: **B3 (v2.5, above)** -> B2 -> B1 -> concourse / Floor 1 -> ... -> 9.
   Every beam's shape from Book 5 and the 1966 Manual; every member placed from its sheet's dimension strings (RULES 111); ask where
   a type, purpose or elevation is uncertain.
5. **Then the architecture, B6 to the 9th floor**, floor by floor (held until then: walls, doors, ceilings, lights, railings; every
   column wrapped in CMU, the user, v2.4.5;
   concrete tied directly to the structure, such as curbs, pads, ramps, is built with the structure, RULES 120).
6. **Then MEP, B6 to the 9th floor:** mechanical equipment system by system; plumbing lines (FSP, sprinkler, domestic water /
   sanitary); electrical equipment (panels, conduits, transformers, MCCs).  Each its own timeline and process when reached.
7. **Then the next band** in the same order; Tower B after.

### Open questions (asked, not yet answered)

- **Asked again in full in v2.5.1's report** (the user, 2026-12-16: "remind me when we start up again after the first push"):
- **715's top clip on 3929 (B4, 6-AB1-221 plan, v2.4.8):** the plan writes "3"" and "2 3/4"" by the clip's 2 - 1" bolts, read as 2 3/4" and
  5 3/4" from 605's W face; but the clip is L 6 x 3 1/2 x 3/8 with its 6" leg on the flange, which would leave the outer bolt 1/4" from
  the toe (a 1" bolt wants 1 1/4").  Built at 2" / 5" (v2.3.4's scaled reading) until the user reads the dimension.


- **B5:** settled in v2.4 (above); still open: the stair by 608's angle (40 as the user reads it; drawn steeper).
- **B4 framing:** settled in v2.3: the NE stair's west hanger on "201'-3""; X-X's beams skipped; Book 5's studs built;
  "(+4)" is the top of steel 4" over the floor line (SA-4 section Z-Z); 3916 is at El 264 (Book 5 remark 7, SA-4's 19-AB-912 bubble).
- **B4 connections:** 3915's two
  19-AB-912 supports (nothing to weld to on 3954; 707 draws no schedule angles).  727's 3943 clip and 707's PL 1 1/4 outline as v2.2.20.
- **B4 concrete:** settled in v2.3.3 (the band square round the corners; the elevator lobby beyond the wall is subgrade, not the Tower A
  contract: skipped).
- **B3 concrete (answered v2.5.10):** the south band as drawn; B4's south face stops on the plates east of half way between 345 and 342
  (the refrigeration plant, M-R-3); the (+6") rooms built at B3; the SE bays 8".  B4's (+6") floor built in v2.6.1 (A-A-10); the 601 / 901 shafts stop 7" each side of 2617 / 2719's centre lines (SCA-5's chain "7" | 7"").
- **B3 connections (v2.5.8, answered):** 310A / 436A built after the user's reading (the 900 row: 2721 / 2707 / 2722 on one line,
  `docs/readings/b3_framing.md` §v2.5.8).  Still assumed: 2661 / 2667 (220A, too wide to pass beside 505 / 1005) built with 220's plates
  on the face; the two splices' places (8" past the north-south lines).  The other assumptions of v2.5.6 / v2.5.7 are listed in
  `docs/readings/b3_framing.md` §v2.5.6 / §v2.5.7.
- **B3 review:** 2693 settled in v2.6.1 on "126'-1"" (SCA-5's two openings stand each side of its 8" casing; SA-6 has the same string).
  The deeper connection seats hang below the casings at columns and are left bare (no sheet cases them).
- **B3 (v2.5.1, for the user's review):** 2629's number (not written); "118'-4""'s number (read "3084", no such row: built 2690); 2609 on
  "81'-7 1/2"" (no string); three pit members placed by symmetry and 2690's two unlabelled lines; Y-Y's 3" leg up; 3121's back north;
  5343's cover plate centred (no A).  `docs/readings/b3_framing.md` §Assumed.
- **Others:** the erection lugs' size.  513A, 19-A-926 and 5910 / 5911 were settled by our own reading
  in v2.2.6 (docs/readings/b5_framing.md): change them if a photo or sheet says otherwise.

- **B2 steel (v2.6.3, for the user's review):** four members SA-6 draws 1' - 1'-9" off their own strings (597, 110, an 8B15, a 5332: built on
  the strings); "5645" on 327's line built as 5647; 2629 north of 2643 and 2602's line assumed; the dashed "178'-9"" by 1107 unexplained.
  `docs/readings/b2_framing.md`.
- **B2 connections (v2.6.4, for the user's review):** 2602's hanger is detail 514, which Book 6 does not have (built as 510C); 111E's seat is scheduled only 4" wide
  under a 12WF72; 3120 meets 372A's plate on 703.
- **B2 / B3, left as assumed (v2.6.7):** `docs/readings/b2_audit.md` §Left as assumed (the 16 / 17 grating's beam size, the small A.C. shaft's south edge, the NW corner's 6" strip, four members on
  their strings though drawn off).  No better scans of A-A-12 exist (the user); the one in hand reads.

### Standing items

4. **The light, toward "instant" (the user, v2.2.11: no baking):** after v2.2.11 take the user's benchmark (B) at the six stops and
   time-to-settle; then, in order of what B shows: (a) blocks in the view's frustum before those behind (not only nearest); (b) the
   sky / bounce term denoised edge-aware with its measured variance (a-trous in chart space) so the first sweeps read smooth;
   (c) settle on measured variance, not a sweep count; (d) if switching fixtures must be exact in the very frame: the fixtures' direct
   light drawn by the renderer (analytic, with cached shadow maps per fixture) and the tracer left with the bounce only.
5. **Standing items carried from v2.1:** rendering plan (settle by variance, a-trous pass, cached light prep, contact shadows); the
   user's benchmark on the current build; browser QA (`python3 qa/run.py`; checks all ok on v2.3.4, the site views too slow here);
   the build size (20.9 MB); the slurry wall's raised parts; the cover photo.

---

## 8. Log

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`; v2.4.1 – v2.4.8 in
`docs/history/handoff_v2.4.md`.

- **v2.6.8 (2026-12-19): the rails, curbs, stairs and ladders of B6 - B2** (the user, on new full-size sheets): `docs/readings/rails_ladders.md`.  B6: curb, yellow rail and black ladder at both
  condensate pits.  B5: the unpainted rail round every plenum roof, two black gooseneck ladders, the stairs at 60 / 60 / 40 deg, 3'-0" wide, unpainted.  B4: rails on the A.C. shafts' curbs.  The 16 / 17
  shaft's stair back at 70 deg (the user).  New: `src/building/ladder.ts`, `guard_rail.ts` takes closed loops and lower floors, `world.climbs` a `pace`; `walk_check.ts` walks all of them (ONLY=regex).
  Checks: 0 overlaps, 0 floating, offline QA 19 / 19; browser QA not run.

- **v2.6.7 (2026-12-19): B2 checked whole** (the user: "run a comprehensive check and analyze the entire level").  `docs/readings/b2_audit.md`: what was checked, how, and what was found.  On B2: gaps in
  the casings over the pits' hung beams (an uncased member no longer claims a strip), the A.C. shaft by 1008 2" long.  On B3: two A.C. shafts opened over whole bays, the shaft north of 5678 and 903 - 904's
  north edge, sixteen casing faces brought flush to their openings, the curbs complete from A-A-12 (6" wide).  The user's notes: **the 16 / 17 grating at El 274'-0"** (its stair 60 deg, taken back in v2.6.8); railings at openings are
  built now (yellow; black in elevator shafts; unpainted in the plenums).  New: `tools/plans/walk_check.ts` (every way of B2 walked by the player's code).  `qa/checks.ts` takes 8 min here.  Checks: 0 overlaps,
  0 floating, bolts 0 flagged, offline QA 19 / 19; browser QA not run.

- **v2.6.6 (2026-12-19): the user's B2 review, and the handoff.**  (1) The beams across the open elevator shafts bare: 91, 93, 2651 along FE 48's opening; B3's 91 / 93 too.  (2) 3120's
  6" wall out, its casing in.  (3) The 16 / 17 shaft: grating floor, the iron stair from the pit and the rail (El 276, put right in v2.6.7), painted black (`shaft_grating.ts`,
  `guard_rail.ts`, `data/tower_a/shaft_16_17.json`; new material `black_paint`, shape of `iron_stair.ts` by options).  (4) The A.C. plenums' 8" curbs (B2 NW / SW, B3 west of the core).  (5) `world.climbs`: a ship ladder the body climbs along its nosing line (player.ts).
  A generator slip found: an uncased strip wholly inside an opening was skipped before its own rule was read (93 had been bare by accident).  Checks: 0 overlaps, 0 floating; offline QA
  19 / 19; the stair walked up and down in a simulation; browser QA not run.  Live view loaded and looked at: light engine set-up 364 s here in software (v2.6.5: 326 s, the same way).

- **v2.6.5 (2026-12-19): B2's concrete and the nine elevator pits** (SCA-7 / SCA-8, Book 8 8-AB4-12.1 - 12.7; the user: "you may continue").  `tools/plans/b2_concrete.py` (B3's
  method): the slab bay by bay, the corridor's 18 / 16 / 12 / 8 / 6" steps, the pump room 2" down, 58 openings, casings, the band seated on the wall's struts with their trough filled, the
  two ramps and the "(+6")" floor; the pits' floors, 8" walls, dividers, landings and stairs; the 6" wall round 3120.  `concrete.ts`: `prisms` (outlines in the x - elevation plane).
  `qa/checks.ts` pairs solids by plan cells, as steel_check.  Checks: 0 overlaps, 0 floating, no two concrete faces in one plane; offline QA 19 / 19; browser QA not run (dev-view pictures
  looked at).  Regenerate: band_dump (the query is in the script's header), then the script.  `polyPlate` takes convex outlines only: split the others.

- **v2.6.4 (2026-12-19): B2's connections** (the user: "keep'er goin buddy"; "don't forget to slightly shrink the small rectangular shaft on b5 next to the stair").
  Every end from Book 6 (`tools/plans/conn_b2.py`, a hook of `connections.py`), V-V, Y-Y, type 469.  Found on the way and put right on B5 / B4 / B3: 283I's angle 7/8", 370's seat at
  the column's other end, 5 1/2" top clips without bolts on wide flanges (296 bolts on B3), 16B26's depth.  The small shaft by 805 on one set of strings on B5 / B4 / B3 (2'-2" x 4'-4").
  `steel_check.ts` by plan cells (its sweep had grown to minutes; RX=':b[2345]:' covers all four levels); Offline QA 19 / 19; 0 overlaps, 0 floating, 14,535 bolts 0 flagged (B5 - B2); browser QA not run.  `bolt_grip.ts` takes b2; `end_check.py` skips splices.  Regenerate with
  `b5_framing.py` / `b4_framing.py` <TowerA_Structural_Modernized.pdf>, `b3_framing.py`, `b2_framing.py`.

- **v2.6.3 (2026-12-19): B2's steel** (SA-6 rev 5; the user: "go").  322 members, 158 numbers, each on its string with Book 5's shape; the nine pits'
  30WF108s at (-2'-8"), their flanges cut where they pass the columns (325A); SCA-7's 20-A-1 channels and 20-A-2 beams; 2602 (SCA-8).  In
  `b2_framing.py` the ends 'pass' (325A), 'under' (312A), 'side' (265A) and splices are new.  Each member measured against its drawn line; no
  overlaps.  3919 ×4, 2628, 3986 and what they carry touch nothing until v2.6.4.  **No B2 clips, bolts or seats yet.**  Offline QA 18 of 19: "no floating steel" fails
  on those pieces (157) and is left failing on purpose: v2.6.4's seats and hangers must clear it.  Browser QA not run.

- **v2.6.2 (2026-12-19): the dev view** (the user: "what if we add a dev mode where there's no shading? ... simple colors and a universal
  light level ... a toggle switch in the gameplay tab ... only from the menu").  Options > Gameplay > View: Live / Dev view, changeable
  on the main menu only (`settings.devMode`; locked while paused, left alone by Defaults; `?dev` for QA).  `src/render/dev_view.ts`: every solid
  in one flat colour by what it is (`devColor`; the key under H), a fixed tone by the way its face looks, steel edges in the shader, the
  concrete's only where its boxes make a real corner (`boxEdges`: no lines between pieces of one slab); no textures, light prep, light
  engine, sun or shadows (`NoLight` stands in).  The layers work as in the live view.  **Load time, both views:** the hidden-face pass was 47 of
  the site's 60 s here; it is now worked out by the build (`tools/bake_cull.ts`, 20 KB in the file, kept in dist/ by a hash of its sources;
  `src/world/cull_baked.ts` applies it when the solids' signature fits, else works it out as before).  The first build after a model change
  takes a minute longer.  Here, without a graphics card: dev view 11 s; live 157 s (195 s in v2.6.1), same texels, triangles and meshes.
  QA: `qa/menu_check.py` walks the toggle there and back.  To look at the model: `?scene=site&offscreen&dev` and `__WTC.snapshot()`.

- **v2.6.1 (2026-12-18): B3 finished, B4's shafts** (the user: "FE50 opening on b4 isn't fully open yet"; "on b3 you made openings that
  weren't there for the diagonal bracing"; "most of the slab openings are not perfectly consistent across each level, and all beam
  encasements need cleaning up"; "yes 4" a.f.f.").  (1) The twenty (+4) members raised 4" (El 274'-4"), their ends rebuilt as 472A - 472E
  (the top flange cut back, its 1/2" plate under the girder's flange) and 472F (type 445's right end).  (2) B3's casings laid out again:
  runs of members share faces and soffits, ends on the girder casing's far face, a partner, a closed corner or the column (RULES 127);
  thickness slivers beside casings taken into their bay.  (3) The band cut round the columns only; the braces cast in.  (4) Every core
  shaft read again on SCA-3 / SCA-5 / SCA-7 side by side and one string used on B4 and B3 (RULES 128): FE 50 whole from "116'-9"" to
  "107'-3"" on both, with its 8" sill at (-2"); three shafts B3 had left out (507, 805, the 8" one at 903).  (5) The header by the corridor on
  "202'-3"" (was misread 200'-3"), 2693 on "126'-1"".  (6) B4's (+6") floor widened to A-A-10's room.  (7) The connection review: all 654
  scheduled ends touch what they hold and what holds them (`tools/plans/end_check.py`; 364 / 445 ends by plates on the neighbouring
  piece), all 3,647 bolts grip (`bolt_grip.ts` now takes b3: until now it silently read B5's data for b3), each of the 70 details rendered
  and looked at.  Checks: steel_check 0 / 0; no steel face shares B3's or B4's floor plane; offline QA 19 / 19.  New: `view.c` / `view.py`.

- **v2.5.13 (2026-12-18): the conversation's handoff** (the user: "is the hand off and everything written").  `CHANGES.md` v2.5 written;
  `RULES.md` 123 – 126 (Book 6's details are the connection's picture; a drawn offset judged by its strings and neighbours; no steel face
  in a concrete face; every part of every member there) and the reading guide's J range; this file: §7 item 3 now starts v2.6 with the
  rest of the B3 review, v2.4's log and queue item moved word for word to `docs/history/handoff_v2.4.md`.  The review's SA-5 tools kept
  in `tools/plans/review_b3/` (v2.5.12).  No model change; build and offline checks as v2.5.12.

- **v2.5.12 (2026-12-17): the B3 review, steel** (`docs/readings/b3_review_v2.5.md`).  Every member measured on SA-5 with a new local
  registration (each column's drawn box matched to its centre, residuals spread over the four nearest): 333 of 335 found, 297 within
  2", none beyond 6 1/2"; each one past 4" checked against its strings and neighbours (kept, table in the review).  Three members were
  not where the sheets put them: **5696 at the NE stair** on "24'-3"" (8" west of 154's centre line, the stair's west side; the header
  5332 with it), **2689 on 904's centre line** (SA-5's line, SCA-5's casing and Book 6's 310A all put it there; the "106'-7"" witness
  is 2696's) and **2703 on 906's centre line** (SA-5, SCA-5).  **310A rebuilt to its plan** (6-AB1-117): with 2689 on the centre
  line its plate R had landed on 2721's plate P; now P covers the column side to 2721's web and R is the plan's trapezoid beyond it,
  M 4 - 7/8" @ 3" in one row on 2721's gauge line, N 4 - 7/8" in 2689's flange.  Book 5's shapes all match.  Checks: steel_check
  `:b3:` 0 overlaps / 0 floating; offline 19/19.  Asked: 2693's line.

- **v2.5.11 (2026-12-17): the user's review notes** ("between columns 902 and 1002 / 907 and 1007 the beams have no web"; "at col.905
  the beam on the NE corner has poor connection to the tower").  Both were one bug in `wideFlange` (src/gen/steel.ts): the web's cut
  list rounded the beam's length to 1e-6 and then dropped any cut past L, so a skewed beam whose length rounded up lost its whole web.
  Three B3 members had it: 2615 (x2, 902 – 1002, 907 – 1007) and 2655 (the beam onto 2722 at 905's NE corner, whose 307A angles had
  nothing to bolt to).  No B4 / B5 member was affected (checked).  Also from the user's view down the pit: the (+4) members' top flanges
  and the 101B / 102B clips' legs that stand up to the floor's top shared the slab's top face (flicker); the slab and the band now stop on
  their undersides round them (`tools/plans/b3_concrete.py` TOPC / FOOT).  New tools: `tools/plans/joint_render.py` (joint views with a
  real depth buffer, labels per member: the review's eyes), `tools/plans/zfight_scan.ts` (steel faces lying in concrete faces, which
  the site check's EMBED skips).

- **v2.5.10 (2026-12-17): the user's answers on B3's concrete** (with M-R-3 rev 1 and an SCA-6 crop).  (1) The south band "whatever you
  see drawn": kept, 40" x 18".  (2) **B4's south face**: "half way between 345 and 342 is where the slab stops. everything east is the ref.
  plant" — east of x -45 B4's slab stops on the wall columns' outer plates (104.812), west of it the 1'-9" band stays (the RP switchgear
  level, Power Centers 4 – 7 at El 264 on M-R-3).  (3) The "(+6")" rooms north of B3's passage built ("10'-5 1/2" (+6")", "10'-6" (+6")",
  between the shafts, to the band); B4's asked for again (sheets not in hand).  (4) The SE bays at z 50 – 70: 8" (their marks the same
  two-loop 8 as the 8" by the east wall; the "6"" marks belong to the F shaft's edges).  B4 regenerated identical before the change.

- **v2.5.9 (2026-12-17): B3's concrete** (the user: "you may continue. remember the southern face of the tower doesn't have a slab
  extend out ... It does go in between the columns but i don't know how far past, if at all. 264 is similar though the RP switchgear
  level is on 264 for part of the width").  Read: SCA-5 / SCA-6 bay by bay over gridded, framed crops; Book 8 8-AB3-8.1 – 8.3 (the
  pit sections: 8" round the (+4) members), 8-AB4-11.1 – 11.3 (the band), 8-AB1-5.1.  Built (`tools/plans/b3_concrete.py`, `docs/readings/b3_concrete.md`):
  the slab at El 274'-0" (5" core / 4 1/2" floor unless marked; 8" round the (+4) members and in the core's corridor; SCA-6's 5" / 6" /
  8" / 12" / 16" / 18" zones on the beam lines), every beam cased (2", 3" under it in the core) to the slab's underside, the band 11"
  (18" along the south wall, SCA-6's "40" x 18"") from 1'-7" inside to 1'-9" outside the line, 70 openings on their strings or the
  casing face, the corridor's ramp and "(+6")" floor, the passage and its ramp (SCA-6 "Ramp up", "73'-9"").  No concrete round any
  column, no walls (RULES 122).  Questions in §7 (the south band's last 6 1/4", B4's south face, the (+6") rooms).  steel_check ':b3:'
  0 / 0; offline 19 / 19 (B3's EMBED added to qa/checks.ts and steel_check).

- **v2.5.8 (2026-12-17): the 900 row re-read** (the user: "the drawing books ARE the visual of that connection ... replicate that";
  "it has 2721 and 2722 at each end ... their ends hold up 2707").  2721, 2707 and 2722 moved onto SA-5's one line "80'-2 1/2"" (v2.5.1
  had 2707 on 905's centre-line witness "78'-7"" and 2722 on 906's centre line); 2721 passes 904 on 310A, 2722 passes 905 on 307A and
  906 on 220B, 2707 hangs between their ends on two 436A web splices; 2689 frames into 2721 (310A's angles and PL R), 2699 / 2706 end on
  the line seated on 904 / 905 (235A / B) with the minimum angle, 2655 comes down onto 2722 over 905 (307A's angles); 2703, 2727, 2731
  shorten to it.  Every scheduled end built.  B5 identical; steel_check ':b3:' 0 / 0.

- **v2.5.7 (2026-12-17): B3's connections, third part; studs** (the user: "continue. does this level have studs?").  **No studs on B3:**
  Book 5's studs column is "-" on all 163 of SA-5's numbered members (read again on the page images; most of the core's rows clouded,
  still "-"); the six stud entries in the 2600 – 2766 range are members not on SA-5.  Read and built: 338C (the outer lines at the
  corner columns), 334A / B (the corner columns: the north-south beams' seats, top plates and angles, the inner beams' flange plates),
  364A / B (the 14WF61 piece on 504 / 505 / 1004 / 1005's faces, the beams' ends held 1/2" off its web), 370A / C (2683 / 2684 / 2699 /
  2706 seated on the column they pass), 235A / B, 170A, 220A / B on a column's face (2661 / 2667 / 2722).  654 of 658 ends (2,563 plates
  and angle legs, 3,606 bolts); 310A / 436A asked (§7 open questions).  Angle legs on skewed webs now stand clear over their length and on
  the column's face.  B5 regenerated: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.6 (2026-12-17): B3's connections, second part** (the user: "did good: continue with 5.6").  Read and built (sheets and pages
  in `docs/readings/b3_framing.md` §v2.5.6): 111B / C / D, 283A – F, 353B – G, 348A / B and 349A (seats for the beams into the box columns,
  web angles for the beams along their faces), 329A, 445A (read again: 3" plates top and bottom on each gauge line), 472A – G, 450 (the box
  beams' angles reach past their ends to the girder's web), 287A – D, 222A / B, 208A, 307A; 220A at 504 / 1004 (2660 / 2666 now pass the
  column's face to its centre line, as 220A draws, 1/32" off the plate) and where 2619 passes 604.  623 of 658 ends built (2,432 plates and
  angle legs, 3,357 bolts); 35 ends of 14 details left bare for v2.5.7 (338C, 334A / B, 364A / B, 370A / C, 170A, 310A, 436A, 220B,
  235A / B, 220A on a face).  `connections.py`: seats with 5 + bolts a flange, twin stiffeners, top plates (also wide, across the beams
  beside), seats hung from the lowest flange where beams frame in over them and their bolt rows clear of those beams; framed angles with
  two bolt lines; one angle where a member runs alongside; a back-to-back neighbour's bolts (another detail) staggered or shared on its
  line beside a 472; angle legs off a skewed web.  B5 regenerated with it: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.5 (2026-12-17): the user's two answers.**  (1) The 12WF50 (+4) between 703 and 704 (SA-5 "2893(+4)"; the user: "try
  2695, 2893, 2895 — if none match, then just use what the sheet with the more updated revisions say"): Book 5's 2893 is a 16 x 8 BU,
  2895 a 16WF58, **2695 the 12WF50** (p86, 111A / 357A): built as 2695 from 703's east face (111A) to 704's west face (357A, read on
  6-AB1-164 / 164.1, WTCI-21 p93 / 94, added to `connections.py`).  Its string read again: **"108'-2 1/4""**, not "106'-2 1/4"" (the
  scan's 8 / 6; 106'-2 1/4" put it off both its columns, 108'-2 1/4" is where SA-5 draws it).  (2) **20-A-2's member over the post:
  8I23.0 (-5)** (the user's read of 20-A-2), 8.00 x 4.171 (Manual), 3/8 stiffeners over the post; B5's post top set back to the 8"
  member (`b5_framing.py` S2_BOT) and B5 regenerated: it now carries v2.5.4's `connections.py` (13 of its 26.5K ends re-planned back
  to back, the same details everywhere; 1,626 bolts).  steel_check ':b[35]:' 0 / 0; offline 19 / 19.

- **v2.5.4 (2026-12-16): B3's connections, first part** (the user: "next up is connections").  `b3_framing.py` now calls
  `connections.build` (as B5) with Book 5's left / right ends (members turned so 'a' is the left end: west, or south).  Read and built:
  the kip reactions (the 1966 Manual's Table I: rows / bolt size per kips, `KIPN`), 101B / 101D / 102B (6-AB2-2.1 / 3.1: stiffened
  seats by the beam's size), 750A / B, 751A / B (6-AB1-248 / 249), 752A / B (6-AB1-250), 761B (6-AB1-257); 111A, 111H, 220A, 260C,
  283I, 353A, 753 as before.  About 490 of 658 ends built (1,824 plates and angle legs, 2,293 bolts); the other 40 detail families (about 170 ends) are listed in
  `docs/readings/b3_framing.md` §v2.5.4 and left bare until read (no stand-ins: v2.2's 220A fallback for an unread beside-the-column
  detail removed).  `connections.py` changes (they reach B5 only when it is regenerated: check it then): back-to-back framed
  connections on one girder web share one row plan (their bolts merge; B5 regenerated with it in v2.5.5); bolts through a skewed web take its skew; channels take one
  angle on their back and are coped like beams (framing.ts); the clash check sees the beams' flanges; seats shorter than two rows put
  them @ 3" centred; an angle leg crowding another connection's angle is cut short.  2609 put on 2687's line "81'-8"" (no string: ASSUMED).  No bolt left out.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.3 (2026-12-16): B3 review fixes; B5's channel casings and the concrete in the columns' lips taken out.**  The user, on v2.5.2:
  screenshots of the core (Y-Y, 20-A-2, the pit band), "double check your dim strings and locations"; then "you've encased the [
  channels around the outside of the tower. this was NOT on the SCA plans ... random bits of concrete on columns between 242 and 253".
  (1) SA-5's core read again tile by tile at full resolution against the built members (overlay `/home/claude/work/tiles.py`); 20-A-2
  read again on Book 20 p4 (its strings 64'-10" / 63'-2 1/4" / 61'-7" from the south line: as built; the N-S member's size still not
  legible).  Fixed: **Y-Y** (the user's section): L 5 x 3 x 3/8 with the 3" leg flat across both top flanges and the 5" leg down between
  the beams, cut short of the flanges (v2.5.1 had the 5" leg flat and the 3" up); **2690's pair at 702 / 802**: SA-5 draws the two
  lines on the column's two faces, so the unlabelled west line is the mirror of "142'-8"" about 702's centre line (145'-2"), not 2'-0"
  from it.  (2) **K-K / L-L's channel casing removed** (B5, outside walls 200 / 300 and the SE corner, with its thickenings round the
  P02 angles): SCA-2 draws none.  (3) **No concrete inside an interior column's outline**: v2.4.4 cut the slab and casings round each
  column's own plates, so concrete filled the boxes' lips and the wide flanges' sides (the "bits" at El 248 – 253); now each column's
  whole outline is kept clear.  Left at the columns: 8-AB4-2.2's base casings at 501 / 508 / 1001 / 1008 (El 242'-0" – 245'-2").
  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.2 (2026-12-16): B5's column wraps and the part plan's block walls taken out** (the user, on v2.5.1's build: "I told you
  this was not a thing ... take all of these encased column things out and fix what you broke by adding it ... I told you no walls.
  you were only supposed to do that at the little short walls in the slab changes"; unless a drawing and note say so).  No sheet draws
  them: v2.4.4 had read 8-AB3-2.4 detail Q ("conc. cover over steel members and conns 2" min.") as wrapping the columns, and SCA-2's
  "For block wall see Arch. Dwgs." as walls to build.  `b5_concrete.py`: the 76 wraps (874 pieces) and their opening rule gone, the
  part plan's six block walls (25 pieces, El 242'-0" up to the +9'-0" pieces) gone; the 48 step-wall pieces (8-AB4-8.1 B-B) kept; the
  slab and casings regenerated without the wraps' grid lines (no gaps left where wraps stood: they were only ever added in free space;
  the openings' sides unchanged).  The two part-plan slab pieces stay (SCA-2 draws them) with nothing under them until the
  architecture's walls.  Kept, because a sheet draws each: 8-AB4-2.2's casings round 501 / 508 / 1001 / 1008 at the base (El 242'-0" –
  245'-2"), 8-AB4-4.1 / 8-AB1-6's casings round 703 / 803 in the elevator pit's wall, 8-AB4-2.1's base plate / grillage encasements,
  8-AB4-10.4 H-H's down-stand under 3915.  RULES 122 rewritten.  `b5_concrete.py` runs without the SCA-2 scan (it only logged each
  bay's X; the last run's reading kept).  Offline suite 19 / 19.

- **v2.5.1 (2026-12-16): B3's steel in place (SA-5 rev 5, Book 5, Book 20).**  `tools/plans/b3_framing.py` (new) places 335 members
  (162 numbers, 20 at "(+4)" = El 274) on their strings: SA-5 registered on 108 columns (quadratic fit + local correction) only to tie
  each string to its line.  Two-string members built skewed centre to centre.  New kinds in `framing.ts`: type 200 boxes 91 / 93 with
  their top plates, channels (20-A-1's three 8[8.5 at (-6), 3121 9[13.4), type 400's cover plate (5343), type 467's web holes (5335,
  5339 at 245, 5705 at 239: `wideFlange` takes `holes`), web stiffeners (20-A-2), Y-Y's two angles.  Ends: girders' flanges held back
  clear of rolled columns' fillets (37 ends); a box / channel stops at a girder's flange tip.  20-A-2: the member over the post 8WF20
  (ASSUMED), the post moved 1/4" north to "63'-2 1/4"" (`b5_framing.py`, `foundations.py`).  Shapes added: 12WF40, 10WF45, 8WF20.
  steel_check ':b3:' 0 overlaps / 0 floating; offline suite 19 / 19; browser QA (quick) all 18 ok.  Readings: `docs/readings/b3_framing.md`; sources
  `docs/readings/b3_sources.md`.
