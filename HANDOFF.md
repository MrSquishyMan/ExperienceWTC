# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/wtc82_prototype (private)  ·  **Branch:** main
**Last version:** v2.0.1 (working process set: `PROCESS.md`)  ·  **Current session:** v2.0 — North Tower B6 & B5 (Zone Sub-thru-7)
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit tagged with its version and pushed to `main`.

**User starts a session:** new conversation → "v2.x, repo MrSquishyMan/wtc82_prototype" + the work load. If GitHub access fails, upload this file and `PROCESS.md` instead.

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

## 4. Build order

Bottom-up (`PROCESS.md` §1–2). First zone: **Sub-thru-7** (B6 → 7th floor), starting at **B6, El. 242'-0"**, then B5, B4 … Each floor goes Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical and is 100% finalized before the next floor up. Then Zone I, Zone II, Zone III. Floors 77–83 and the other areas the legacy build reached are rebuilt when the climb reaches them, from the legacy knowledge plus the user's references.

The engine foundation (TS + bundler + one-HTML build, Playwright harness, floor table and grid, plan registration) is laid as needed by the first floors, not as a separate stage.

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
| Process (`PROCESS.md`) | set v2.0.1 | — |
| Foundation (engine, build, QA) | not started | — |
| B6 (El 242) | not started | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| B5 (El 253) | not started | not built |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |

---

## 7. Queue

1. **v2.0 — North Tower B6, then B5:** Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical, each floor finalized before the next. References and answers first (`PROCESS.md` §3).
2. B4 → 7th floor (rest of Zone Sub-thru-7), then Zone I, II, III.

---

## 8. Log

- **000 (2026-11-17):** The user decided to restart on fresh foundations with TypeScript + three.js WebGPU. Created the repo; `legacy/` holds the round-074b project, text only (code, data, docs, tools; no images or builds).
- **v2.0.1 (2026-11-17):** The user set the new working process (`PROCESS.md`): build bottom-up from B6 (El 242), one floor at a time, by zone (Sub-thru-7, I, II, III), disciplines in order Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; conversations are major versions, rounds minor versions. The old "round ###" numbering and the floor-82-first build order are retired. Session v2.0 covers North Tower B6 and B5.
