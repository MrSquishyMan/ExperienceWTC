# Additions & changes

One section per conversation (major version), newest first. Each lists what the conversation added, what it changed or
corrected, the decisions made with the user, and what it hands on. The round-by-round detail is in `HANDOFF.md` §8 (log) and
§6 (status); the readings behind every piece of steel are in `docs/readings/`.

---

## v2.0 — 2026-11-17 to 2026-12-11 (rounds v2.0.1 – v2.0.41)

The first conversation on the new project. It started from nothing but `legacy/` (the old round-074b project, kept as text for
reference) and ends with both towers' structure standing from the foundations' level to Floor 9, the trees included, in a new
engine with a menu, settings, diagnostics and a benchmark.

### Where it stands at the end

- **Site:** the slurry wall (the bathtub) from the user's `242.dxf`, the excavation cut to its inside face, mitred at its corners;
  the ground carried to the horizon through the morning's haze; steel, slurry wall, bedrock and fill in scanned materials.
- **Both towers, El 240'-8" – 418'-11½" (the Floor 9 splice):** every perimeter column, core column and interior column plate
  by plate; the exterior wall below the trees (struts, cross bracing, spandrels, corners; Tower B's PATH trusses); the El 318 – 363
  wall with the Floor 2 and El 350 spandrels; the steel trees (bow ties, columns, tridents, the Floor 7 band, the Floor 9 band and
  stubs, the corner panels); the core to El 417.
- **Not yet built:** floors (slabs, floor trusses and their seats), foundations under the column bases, Tower A's B6 – Floor 1 floors
  and walls (built in v2.0.2 – 8, then removed by the user's call to redo them), everything above Floor 9.
- **Playable build:** `release/WTC1.html`, committed every round and sent in the chat; opens from disk in Chrome / Edge, and is
  published at https://mrsquishyman.github.io/ExperienceWTC/ on every push. Menus with the user's own cover photo, settings,
  sounds, a 4K screenshot key (P), full collision, diagnostics and a benchmark.

### Added

**Engine and infrastructure (v2.0.1)**
- TypeScript + three.js r187 on WebGPU (WebGL2 fallback), built into one HTML file.
- Our own traced light engine (GPU compute and CPU workers running the same algorithm): lightmaps with direction, light fixtures,
  the sun and sky of 8:00 AM on 9/11/2001, portals for glass, live switching and moving doors.
- Procedural textures at true scale (concrete, CMU, steel, schist, fill …), the world model (solids, emitters, terrain with
  excavations), the player (walk, god mode, touch), the engine test lab, and QA (offline checks plus offscreen browser renders).
- Builds that open from the chat's file preview (workers fall back to the page thread when the preview blocks them).

**Engine features added along the way**
- Solids in any 3D orientation (v2.0.2); cut solids — a box with up to 4 cut planes, traced and lit exactly — so every joint is cut
  to its detail instead of overlapping (v2.0.13); convex plates of any outline (`polyPlate`).
- Hidden-face culling: faces that can never be seen (inside closed boxes, against other plates) are dropped (v2.0.15), made 4x
  faster on load with a cavity grid (v2.0.28).
- Offline checks that nothing overlaps or z-fights and that cut faces are drawn right (v2.0.13, v2.0.20), and that no steel floats:
  every piece reaches the ground through pieces it touches (v2.0.32).

**Tower A, first pass (v2.0.2 – v2.0.8; removed in v2.0.9, kept in git at `0634a84`)**
- B6 + B5 structure (foundations, grillages, framing, casings, pits and trenches), B4 – Floor 1 floors and stairs B and J-4,
  and the B6 – B1 walls off the user's Revit A-A-8 and the original floor plans. The lessons from these rounds stay in `RULES.md`
  (60 – 71) for the redo.

**Site (v2.0.9)**
- The slurry wall and the bathtub from `242.dxf`; Tower B's footprint.

**Exterior wall below the trees, both towers (v2.0.10 – v2.0.14, v2.0.16 – v2.0.17)**
- Tower A: 84 perimeter columns, struts at H / F / E / D, 104 type-G braces, corner channels and the Floor 1 spandrels with their
  pipe sleeves, from 1-A2-42 .. 67, every joint cut to details 4 – 23.
- Tower B: the same system from 1-B2-9 .. 17 and 51 .. 102, with the seven PATH trusses (33 members) carrying 11 columns on
  bearing plates.

**Columns plate by plate (v2.0.15 – v2.0.20)**
- Tower A: 84 perimeter, 47 core and 24 interior columns (Books 1, 3, 6), checked plate by plate against the Revit B6 plan.
- Tower B: 84 perimeter columns (1-B2-2 .. 5), 47 core columns and the six core trusses over the PATH tube (3-B1, 3-B3), and the
  interior columns placed off A-B-12 / A-B-10 (rows 1300 / 1400 included).

**To Floor 9, both towers (v2.0.21 – v2.0.23, v2.0.29 – v2.0.30)**
- The El 318 – 363 wall (1-A2 / 1-B2 -7, 8, 23 .. 41, 58, 59) with the Floor 2 and El 350 spandrels.
- The steel trees from Book 2: Levels F, E (trident), D (Floor 7 band), C, B (Floor 9 band) and the stubs to the splice; the
  corner panels with their chamfer plates and corner posts; spandrel splice plates; column splice butt plates and hand holes.
- The core columns raised to El 417.

**Menus and interface (v2.0.22 – v2.0.27)**
- Main menu (a still of the site), Explore / Experience / Options / Exit, a pause menu and a controls tab.
- Options: graphics presets (Battery, Low, Medium, High, Ultra, Custom), audio channels, gameplay layers (Visible / Working per
  discipline; structural always on). Apply reloads the level in place; levels load only when chosen.
- Tab frees the mouse without pausing; a credits link on the main menu.
- P takes a photo: the view alone (no HUD or menus), 4K, many sub-pixel samples, once the light has settled, saved as a PNG
  (v2.0.38); the cover screen is the user's own 4K photo taken with it (v2.0.39).

**Rendering and performance (v2.0.24 – v2.0.28)**
- The sun drawn with cascaded shadow maps (cached between frames), the traced light kept for the bounce; physically based steel,
  concrete and soil (roughness, cavity, reflections); rounded edges on plates; richer textures, cached between loads.
- Lighter on the hardware: the light engine rests once settled, frame cap, drawing only when something changes, meshes in
  blocks with a draw distance for small plates, temporal upscaling (TAAU).
- Scanned materials (v2.0.37): the steel's primer, the slurry wall, the bedrock and the fill from Poly Haven scans (CC0), at real
  size, calibrated to measured reflectances (`tools/materials/scan_import.py`).
- The ground carried to the horizon, seen through the morning's haze (v2.0.41).
- Diagnostics overlay and the benchmark (B), with the user's baselines kept in `docs/benchmarks/`.
- The user's rendering standard and the plan built from it (`docs/rendering_standard.md`, `docs/rendering_plan.md`).

**Delivery**
- `release/WTC1.html` in the repo every round (artifacts retired when the project outgrew them, v2.0.7).
- A GitHub Pages workflow (v2.0.27), switched on by the user (v2.0.35): every push publishes the build at
  https://mrsquishyman.github.io/ExperienceWTC/.

### Changed or corrected (after the user's reviews)

- **Tower A reduced to its columns (v2.0.9):** the first-pass floors and walls removed, to be redone.
- **Exterior wall:** brace and strut flanges moved outside the columns as one unit with webs only in the gaps; spandrel flange
  width and thickness had been swapped; webs and plates added per sheet; the F strut kept as two tees (1-A2-53); spandrel top and
  flanges corrected; the Floor 1 corner spandrels 5'-0" deep at NW / SE / SW, 1'-0" only at NE (v2.0.11 – v2.0.14).
- **No economizing (v2.0.13):** exact tapers, 96-sector pipe sleeves, mitred slurry-wall corners, the soil cut exactly to the wall.
- **Tower B interior columns (v2.0.33):** the user confirmed the six unclear readings; 1405B moved 2" (9'-8" from the east line).
- **Tower B:** truss flanges outside the perimeter columns like Tower A's (v2.0.17); stray geometry around cut solids was a renderer
  bug, fixed everywhere (v2.0.20); the TT607 / TT907 temporary posts kept at the user's call (v2.0.19).
- **Core cap at El 313:** 1" thick, not 1 ft (v2.0.21).
- **Trees and upper wall (v2.0.23):** tridents flipped (the spandrel B4 on the inside face); El 350 spandrels per their own sheets
  (plain at the corners, PL6 between the PL5s, stiffeners, splices); corner post narrowed and made 6" deep.
- **Floor 9 corners (v2.0.29):** the band now runs past the corner columns to the drawn work point and mitres to the chamfer
  plate; corner posts per 2-AB2-17 / 22 (100 / 300 from Floor 7 to the band, no stub; 200 / 400 the band and the stub).
- **The user's fixes (v2.0.40):** collision on every solid whatever its orientation or cuts (the slurry wall's top, struts and
  braces had let the player through); Tower B's north Floor 1 corner plates 1'-0" (SB-125 / 126); every core-truss diagonal and post
  on the tie's plate with the channels stopped short (3-B3-12); bow tie arcs smoother; Esc unpauses; menu sounds.
- **Final steel pass (v2.0.32):** the core trusses' joints built from their details (caps and apex plate under the PT columns,
  607B / 907B carried down through the TT apex, posts and diagonals seated on the tie's plate); every column type's plate
  arrangement re-read (core, Tower B 3000 / 4000 / 7000, El 350 spandrels); the El 350 spandrel's PL6 1" in.
- **Plate arrangement (v2.0.30):** stubs and Floor 9 band with the sides full depth, the outside face recessed between them and
  the inside face wider; Level C sides full depth; diaphragms and flanges 1" in from the ends; flanges only between the boxes;
  the trident's web inside the outer prongs.
- **Rendering:** the white flicker (the exposure meter changed the sun mid-frame, v2.0.25); benchmark readings corrected (GPU
  time, draw calls, triangles, aimed stops, timing, v2.0.27 – 28); shader stalls after a shadow change (v2.0.28); the "hammered"
  primer calmed (v2.0.29); the light's early noise filtered wide, white glints from a direction residue, black narrow faces where a
  texel's centre was covered (v2.0.32); the frame cap's rate on high-refresh displays, first-view shader stalls, the light engine's
  start (v2.0.36).

### Decided with the user

- The working process (`PROCESS.md`): bottom-up from B6, floor by floor, by zone; Structural → Architectural & Elevator →
  Mechanical & Plumbing → Electrical; conversations are major versions, rounds minor versions, one commit per round.
- Originals govern over redrawn sheets; plans govern over photos; anything not drawn is marked ASSUMED; every element follows its
  own sheet ("no generalizing"); build plates whole and cull what can't be seen; looks before performance.
- North: Vesey N / West W / Church E / Liberty S. PATH tubes not modelled. Structural = framing, concrete and foundations.
- Rendering follows the user's standard: measure before and after, physical justification over added effects.
- CC0 scanned materials allowed once the hosts are allowed; the build moves to a hosted page when the work needs it.
- The user's email stays out of everything external.

### Handed on to the next conversation

- **The user's next work load (said in v2.0.26):** the foundations, then the rest of the towers' structure.
- **With the floors:** the floor-truss seats on the tree columns (2-AB2-31 .. 36); the corner posts above Floor 9 alternate by
  diagonal pair (200 / 400 on Floor 10, 100 / 300 on 11 …, SA-140 .. 143); the typical panels' splice types from the 2-A1 / 2-B1
  schedules.
- **Benchmark:** taken on v2.0.35 and acted on in v2.0.36; its GPU column needs checking. GitHub Pages is on (https://mrsquishyman.github.io/ExperienceWTC/); the material
  hosts are reachable; the test lab stays as QA's engine room.
- **With the foundations:** what is under the El 243 column bases.
- **Rendering, next step of the plan:** settle by measured variance, the final denoise when settled, caching the light prep;
  materials (step 5) started with the four site scans: non-repeating sampling if their tiling shows, then each new material
  scanned or measured as it is built.
- **To check with the user:** the bow ties once the light settles, the far ground's seam, the slurry wall's dirt, the collision's
  feel; the cover may be retaken with P now that the horizon is in (HANDOFF §7, 7 - 8).

### Open assumptions

Every dimension not given by a sheet is marked `ASSUMED` in the code and data, with its reason (`grep -rn ASSUMED src data`; about
90 marks). The larger ones:
- Rock top El 252 under the site (no rock profile); sun direction and sky from the weather record.
- Book 2: flange thicknesses D7 3/4", D8 1"; the typical panels' Floor 7 splice plates 5/8"; which end of a corner panel is SCL;
  the hand holes on the inside face; corner post's butt plate overhang; B5 3/8"; the corner Floor 9 band narrowing.
- Tower B exterior wall: corner plate and flange thicknesses taken as Tower A's; insert plates.
- Core: some heavy 14WF sizes taken at Bethlehem's published sizes; a few Tower B core ordinates; truss tie sizes; column caps;
  the TT column foot plate and the diagonals / posts seated in the tie's channel gap.
- Stairs (stringers, landings) and generic column caps in the shared generators.

### Rounds

| Version | Date | Round |
|---|---|---|
| v2.0.1 | 11-17 – 18 | The process (`PROCESS.md`) and the infrastructure: engine, light engine, builders, world, QA |
| v2.0.2 | 11-18 | Tower A B6 + B5 structural |
| v2.0.3 | 11-18 | B6 + B5 review fixes: encasement, connections, pits and trenches, NW corner |
| v2.0.4 | 11-18 | B4 + B3 floors |
| v2.0.5 | 11-18 | B2, B1, Floor 1; stairs B and J-4 |
| v2.0.6 | 11-18 | Review fixes and a detail pass |
| v2.0.7 | 11-19 | B6 + B5 walls off the user's Revit; the build delivered in the repo |
| v2.0.8 | 11-19 | B5 – B1 walls off the original plans |
| v2.0.9 | 12-07 | Slurry wall and footprints; Tower A reduced to its columns |
| v2.0.10 | 12-08 | Tower A exterior wall below the trees |
| v2.0.11 | 12-08 | Exterior wall: face plates outside the columns, spandrel flanges and webs |
| v2.0.12 | 12-08 | Exterior wall from a close reading of 1-A2-42 .. 67 |
| v2.0.13 | 12-08 | Joints cut to the details, nothing economized, slurry wall mitred |
| v2.0.14 | 12-08 | Floor 1 spandrel at the corners |
| v2.0.15 | 12-08 | Tower A columns plate by plate; hidden faces culled |
| v2.0.16 | 12-09 | Tower B perimeter columns and PATH trusses |
| v2.0.17 | 12-09 | Tower B exterior wall |
| v2.0.18 | 12-09 | Tower B core, core trusses, interior columns |
| v2.0.19 | 12-09 | Core dimensions confirmed; TT607 / TT907 posts kept; Book 6 rows |
| v2.0.20 | 12-09 | Stray geometry fixed; Tower B interior columns off A-B-12 / A-B-10 |
| v2.0.21 | 12-09 | Both towers to Floor 9: the trees, the El 318 – 363 wall, the core to El 417 |
| v2.0.22 | 12-09 | Main menu, options, layers |
| v2.0.23 | 12-09 | Upper wall per its sheets (B4 inside, El 350 spandrels, corner post); Tab |
| v2.0.24 | 12-10 | Quality: shadows, physically based surfaces, textures, rounded edges; levels on demand |
| v2.0.25 | 12-10 | White flicker fixed; menu still |
| v2.0.26 | 12-10 | Lighter on the hardware; diagnostics and benchmark; rendering standard and plan |
| v2.0.27 | 12-10 | Benchmark corrected; credits; Pages workflow |
| v2.0.28 | 12-10 | Faster cold load; benchmark aimed and timed; shader compile |
| v2.0.29 | 12-10 | Floor 9 corners, corner posts, splices; primer texture |
| v2.0.30 | 12-10 | Every tree plate in its drawn place |
| v2.0.31 | 12-11 | This list; the hand-on tidied |
| v2.0.32 | 12-11 | Final steel pass (floating-steel check, core truss joints, plate arrangements); the light's early noise, glints, dark seams |
| v2.0.33 | 12-11 | Tower B interior column readings confirmed by the user; 1405B moved to 9'-8" |
| v2.0.34 | 12-11 | The repository renamed MrSquishyMan/ExperienceWTC |
| v2.0.35 | 12-11 | GitHub Pages on: the build published on every push |
| v2.0.36 | 12-11 | Benchmark read: frame cap keeps its beat on any display, pipelines built while loading (no first-view stalls), light start back down |
| v2.0.37 | 12-11 | Scanned materials (Poly Haven, CC0): steel primer, slurry wall, bedrock, fill |
| v2.0.38 | 12-11 | P: the raw 4K screenshot (for a new cover screen) |
| v2.0.39 | 12-11 | The cover: the user's 4K photo |
| v2.0.40 | 12-11 | Esc unpauses, menu sounds, collision on everything, Tower B north corners, core truss joints, bow ties |
| v2.0.41 | 12-11 | The ground to the horizon with haze; the slurry wall tan with dirt spots |
