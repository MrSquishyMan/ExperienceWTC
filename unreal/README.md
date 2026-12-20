# Unreal Engine: the engine (the trial v2.7.4; the user's choice v2.7.5)

The site, built by Unreal Engine 5.9 from the same world model the browser viewer draws (`src/`).  Nothing in the Unreal project is
made by hand and nothing Unreal generates is committed: git holds the text (`WTC1/WTC1.uproject`, `WTC1/Config/`), the scripts, and
this file.  A fresh checkout is rebuilt with

    python unreal/run.py all

which runs, in order:

| step | what | time (RTX 5080) |
|---|---|---|
| `export` | `tools/unreal/export.ts` builds the site from the world model and writes `unreal/import/site.glb` (every built face, metres, one mesh per layer, material and 96 ft block, as the viewer groups them) and `site.json` (materials, fixtures, the sun for 2001-09-11 08:00 EDT, the spawn, the benchmark's six stops); v2.7.5: texture coordinates (metres along each face's own axes), the terrain's surface on the continuous grade, the ground beyond the site to 60 km, and the scans (`assets/scans`) as PNG in `unreal/import/textures` | ~1 min |
| `build` | `scripts/build_site.py`, inside the editor: imports the GLB (Interchange glTF), turns Nanite on and per-triangle collision for walking, reads Unreal's axes from three probe cubes, v2.7.5: imports the scans and builds `M_Scan` (each scan read twice, the second layer turned and blended in patches so a short repeat never lines up; large-scale variation) with an instance per scanned material, places the sun (its illuminance in lux), sky atmosphere, real-time sky light, height fog and the player start, saves `/Game/Maps/Site` | ~2 min (10 the first time: the meshes' builds are cached after) |
| `bench` | `scripts/bench.py` in the game window, 1600 x 900: the browser benchmark's six stops, held 4 s and moved 3 s between, then the sun turned 60° over 6 s at the pit edge (the light changing every frame), all measured; then a second pass for the pictures (a picture stalls a frame), and one 0.25 s after turning the sun 40°; frame, thread and GPU times from Unreal's CSV profiler.  `--editor` measures the editor's viewport instead (numbers only; the editor's own work holds it at about 120 fps) | ~2 min |

`python unreal/run.py open` opens the editor on the site; `play` opens the game window (Unreal's default flying pawn: mouse and WASD should fly it, not yet tried by hand).

## How the scripts are run (found in v2.7.4)

* `-ExecutePythonScript=<file>` runs a script in the editor and **closes the editor when the script returns** (5.9).  Right for the
  build; not for anything measured over frames.
* `-run=pythonscript` (a commandlet) has no editor world: actors cannot be placed there.
* For the benchmark, `scripts/startup/init_unreal.py` is put on `UE_PYTHONPATH`; Unreal runs it at start-up (in the editor and in
  `-game`: Python is available wherever content is not cooked) and it starts the script named by `WTC_RUN` once the level is in.  It
  does nothing when `WTC_RUN` is not set.
* glTF comes in with x kept, glTF y up as Unreal z, glTF z as Unreal y, centimetres (the probes say so; the scripts read it from them
  rather than assume it).

## Gameplay needs C++ (v2.7.5)

Walking, doors, ladders, the menus and the layers are game code.  In Unreal that is C++ (text, in git, like the rest) or Blueprints
(binary and made by hand in the editor: not used here).  Compiling C++ needs Visual Studio on the desktop.  What Unreal 5.9 accepts
(`Engine/Config/Windows/Windows_SDK.json`): **Visual Studio 2026 (18.0 or later)** with the MSVC **14.50** toolset, or Visual Studio
2022 17.14 with MSVC 14.44.35211 or later; **MSVC 14.51 (VS 2026 18.10) is banned** (a miscompile), so with a current VS 2026 the
"MSVC v14.50 (18.0) LTSC" component must be added by hand.  Workloads: Game development with C++ (with its Unreal Engine
components), Desktop development with C++, .NET desktop development; the Windows 11 SDK 10.0.26100.

## What is not here yet

* Textures: the scanned materials only (11 of 20).  The others (paint, mill-scale steel, enamel, plywood, checker plate, the doors) are
  flat colours; v2.7.2's generated textures for them are at the tag `v2.7.2` (`src/render/texgen.ts`).  A faint cross-hatch is left
  on the soil under the low sun.
* The fixtures (`site.json` has them; the site has none built yet): RectLights in lumens, MegaLights on in the project.
* The player: the game's default flying pawn.  Walking (the viewer's body, stairs, ladders, doors), the menus and the layers: C++, above.
* A packaged (cooked) build: the benchmark runs the editor's build in `-game`, which carries the editor's memory.  (A project with no C++
  of its own can be packaged without Visual Studio.)
* The surroundings: the ground beyond the site is a plain ASSUMED ground; the city is not modelled.
