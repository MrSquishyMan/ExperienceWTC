# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/wtc82_prototype (private)  ·  **Branch:** main
**Last round:** 000 (repo set up, legacy snapshot, restart plan)  ·  **Next round:** 001 (foundation)
Read this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Round protocol (one round = one conversation = one commit)

**User starts a round:** new conversation → "Round ###, repo MrSquishyMan/wtc82_prototype" + the request (+ any drawings/photos). If GitHub access fails, upload this file instead.

**Claude, start of round**
1. Attach and clone the repo; read HANDOFF.md and RULES.md fully.
2. Build, run the quick suite, render the reference views for the areas the round touches (BEFORE set). Once those exist (from round 001 on).
3. Restate the request in 2–3 lines: what changes, what doesn't, what "done" looks like. Ask every question in one message at the start; big requests get a one-page plan approved first.

**During:** one goal per round. New requests that arrive mid-round go to §7, unless they fix this round's work. Send screenshots as the work goes.

**End of round, in order**
1. Quick suite green; full suite green or failures explained.
2. AFTER renders of the same views; send the before/after sheet *before* committing.
3. Update this file: header, §6 status, §7 queue, §8 log (one paragraph). Update RULES.md if a rule changed.
4. Commit (attribution lines) and push to `main`.
5. Deliver: the built HTML (`wtc_r###.html`), the published page, the before/after sheet.

---

## 1. The project

A walkable reconstruction of **1 World Trade Center (North Tower)** as of **Tuesday, September 11, 2001, 8:00 AM**. The standard is the user's: *"hero level quality on everything."* This is a **restart on fresh foundations** (decided 2026-11-17). Everything learned in the first 74 rounds is kept as reference in `legacy/`, but none of the old code runs.

**Why restart:** the old build (`legacy/`) reached a lot: floors 77–83 inside, B1, the base, the carport, the crown, plus power, traced light, elevators, alarm and multiplayer. But it was built with hand-placed numbers and patches on a 2021 engine, and quality was drifting. The fresh build turns that knowledge into data and generators.

---

## 2. Stack (approved by the user 2026-11-17)

- **Language:** TypeScript (strict type checking).
- **Engine:** current three.js with the **WebGPU renderer**, falling back to WebGL2. Lighting traced on the graphics card with compute shaders.
- **Build:** a bundler (esbuild) → **one self-contained HTML file**, published as an artifact. Can be wrapped as a desktop app later (Tauri); heavy CPU code can go to Rust/WASM if ever needed.
- **QA:** Playwright headless Chromium. Claude's machine has no GPU: WebGPU is checked in software for screenshots; real speed is measured on the user's computer (round 001 includes a test page).
- **Not chosen, and why:** Unreal/Unity (desktop editors Claude can't drive); Godot and Rust/Bevy (lose the link, headless self-checks and fast iteration, for no visible gain).

---

## 3. Architecture (the fresh bones)

1. **Layouts are data, not code.** Every wall, door, room, fixture and ceiling is a data entry (JSON/TS) that names its **source**: the sheet, the dimension string or the user's answer. Code never holds a building number that isn't a constant of the structure.
2. **One generator per element type** (wall + openings, door, stair, elevator, escalator, ceiling grid, fixture, furniture, facade). Each is built once to hero level and used everywhere.
3. **Derived systems.** Physics, light occupancy, power circuits, sound zones and navigation all come from the same data automatically; there are no parallel lists.
4. **Plans pipeline.** Scans are registered once to model coordinates (corrected for skew and warp), and the registration is stored in the repo. Dimension strings read off a sheet are entered as **numbered checks** that the tests verify. Every layout round renders an overlay of the model on the sheet.
5. **Tests from day one:** type check, data validation (sources, closure, overlaps, gaps), dimension checks, reference views per area (real renderer), and a before/after sheet.

**Planned layout of the repo**
```
src/engine/    renderer, camera/player, physics, light, audio, UI
src/gen/       generators (one file per element type)
src/systems/   power, elevators, doors, fire alarm, multiplayer
data/          floor table, grid, per-area layout data (with sources)
plans/         registration data per sheet (images stay with the user)
qa/            tests, reference views, overlay and before/after scripts
tools/         plan registration and reading tools
legacy/        the old project, text only (read-only reference)
```

---

## 4. Build order (each stage to hero level before the next)

1. **Foundation (round 001):** repo, TS + bundler + one-HTML build, Playwright harness, WebGPU/WebGL2 test page, the floor table and grid ported from legacy, reference-view tooling, plan registration tool.
2. **Structure:** tower shell for all 110 floors from data: columns, slabs, core walls, facade, and the chamfered corners.
3. **Generators:** each element type at hero quality, tested on one floor.
4. **Floor 82 complete:** the proof that the system works.
5. **78, 77–83, the base, B1, the carport, the crown:** mostly data work by then.
6. **Systems:** power, light (GPU traced), elevators, alarm, sound, day/night, multiplayer.

The old build stays published at https://claude.ai/artifact/U9pc1iW5cwwV7dTEkCP6KG as the reference to match or beat. The new build publishes to its own page.

---

## 5. Coordinates and facts carried over (verify against legacy before relying on them)

- **Units:** feet. **y = elevation − 302** (El 294 → −8, B1; El 310 → 8, concourse level; El 332 → 30, plaza-level lobby).
- **Floors:** the floor table (slab elevations per floor) is in `legacy/src/01_core.js` (`EL_A`, `FY`, `SH`). Never assume a 12-ft module.
- **Axes:** +x east, +z south, yaw 0 looks north (−z). Tower centre (0,0).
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
| Foundation | not started | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |

---

## 7. Queue

1. **Round 001, foundation** (§4 step 1). Includes porting the floor table and grid from legacy, with the numbers checked against their sources.
2. Round 002 onward per §4.

---

## 8. Log

- **000 (2026-11-17):** The user decided to restart on fresh foundations with TypeScript + three.js WebGPU. Created the repo; `legacy/` holds the round-074b project, text only (code, data, docs, tools; no images or builds).
