# Unreal Engine: the engine (the trial v2.7.4; the user's choice v2.7.5)

The site, built by Unreal Engine 5.9 from the same world model the browser viewer draws (`src/`).  Nothing in the Unreal project is
made by hand and nothing Unreal generates is committed: git holds the text (`WTC1/WTC1.uproject`, `WTC1/Config/`), the scripts, and
this file.  A fresh checkout is rebuilt with

    python unreal/run.py all

which runs, in order:

| step | what | time (RTX 5080) |
|---|---|---|
| `compile` | v2.7.6: the game code, `WTC1/Source`, with Unreal's build tool (the editor's module: the game window and the scripts run in the editor's build).  First, and after any change to `Source/`; the editor will not start unattended while the module is out of date | ~1 min (2 s when nothing changed) |
| `export` | `tools/unreal/export.ts` builds the site from the world model and writes `unreal/import/site.glb` (every built face, metres, one mesh per layer, material and 96 ft block, as the viewer groups them) and `site.json` (materials, fixtures, the sun for 2001-09-11 08:00 EDT, the spawn, the benchmark's six stops); v2.7.5: texture coordinates (metres along each face's own axes), the terrain's surface on the continuous grade, the ground beyond the site to 60 km, and the scans (`assets/scans`) as PNG in `unreal/import/textures` | ~1 min |
| `build` | `scripts/build_site.py`, inside the editor: imports the GLB (Interchange glTF), turns Nanite on and per-triangle collision for walking, reads Unreal's axes from three probe cubes, v2.7.5: imports the scans and builds `M_Scan` (each scan read twice, the second layer turned and blended in patches so a short repeat never lines up; large-scale variation) with an instance per scanned material, places the sun (its illuminance in lux), sky atmosphere, real-time sky light, height fog and the player start, saves `/Game/Maps/Site` | ~2 min (10 the first time: the meshes' builds are cached after) |
| `walk` | v2.7.6: `scripts/walk.py` in the game window: the walking body driven by a script (`Drive`) in place of the keys, over a 30 cm test step into a 45 cm test block on a clear stretch of the B6 floor, then a jump onto it, a run, a crouch, a flight, measured against the viewer's numbers; `unreal/import/walk_log.txt`, `walk.json`, two pictures | ~1 min |
| `bench` | `scripts/bench.py` in the game window, 1600 x 900: the browser benchmark's six stops, held 4 s and moved 3 s between, then the sun turned 60° over 6 s at the pit edge (the light changing every frame), all measured; then a second pass for the pictures (a picture stalls a frame), and one 0.25 s after turning the sun 40°; frame, thread and GPU times from Unreal's CSV profiler.  `--editor` measures the editor's viewport instead (numbers only; the editor's own work holds it at about 120 fps) | ~2 min |

`python unreal/run.py open` opens the editor on the site; `play` opens the game window, the walking body at the spawn (v2.7.6: tested by the walk script; by hand, the user's to try).

## How the scripts are run (found in v2.7.4)

* `-ExecutePythonScript=<file>` runs a script in the editor and **closes the editor when the script returns** (5.9).  Right for the
  build; not for anything measured over frames.
* `-run=pythonscript` (a commandlet) has no editor world: actors cannot be placed there.
* For the benchmark, `scripts/startup/init_unreal.py` is put on `UE_PYTHONPATH`; Unreal runs it at start-up (in the editor and in
  `-game`: Python is available wherever content is not cooked) and it starts the script named by `WTC_RUN` once the level is in.  It
  does nothing when `WTC_RUN` is not set.
* glTF comes in with x kept, glTF y up as Unreal z, glTF z as Unreal y, centimetres (the probes say so; the scripts read it from them
  rather than assume it).

## The game code: C++ (v2.7.5, compiled since v2.7.6)

Walking, doors, ladders, the menus and the layers are game code.  In Unreal that is C++ (text, in git, like the rest) or Blueprints
(binary and made by hand in the editor: not used here).  `WTC1/Source/WTC1`:
* `WTCGameMode`: the player is the walking body (`Config/DefaultEngine.ini`: `GlobalDefaultGameMode`).
* `WTCCharacter`: the viewer's body (`src/engine/player.ts`), its numbers in feet turned into centimetres: 0.9 ft radius (0.75 crouched),
  5.9 ft tall (3.85 crouched), the eyes 5.4 ft over the floor (3.4 crouched; Unreal's 2 cm floor gap taken out), steps up 1'-3",
  walk 5.3 ft/s (2.3 - 8.8), Shift runs 11, crouched 2.2, stays crouched under anything lower than standing; Space jumps 12 ft/s
  (again on landing while held, as the viewer); the mouse 0.0022 rad a count (its raw counts: no smoothing or scaling by Unreal);
  the view bob; G flies 22 ft/s (90 with Shift), no collisions, Space up, Ctrl or C down, switching stops the body; Esc quits.
  The keys and the mouse are read each frame, as the viewer does: no input assets.  The view keeps the viewer's 62° vertical on any
  window shape (`AspectRatio_MaintainYFOV`).  For the scripts: `SetEyeAt` (the benchmark), `Drive` / `StopDriving` (the keys' part:
  the keys and the mouse are left out meanwhile), `SetLook`, `SetGod`, `PlaceTestBox` (the walk test's step and block).

Compiling needs Visual Studio on the desktop.  What Unreal 5.9 accepts
(`Engine/Config/Windows/Windows_SDK.json`): **Visual Studio 2026 (18.0 or later)** with the MSVC **14.50** toolset, or Visual Studio
2022 17.14 with MSVC 14.44.35211 or later; **MSVC 14.51 (VS 2026 18.10) is banned** (a miscompile), so with a current VS 2026 the
"MSVC v14.50 (18.0) LTSC" component must be added by hand.  Workloads: Game development with C++ (with its Unreal Engine
components), Desktop development with C++, .NET desktop development; the Windows 11 SDK 10.0.26100.

## What is not here yet

* Textures: the scanned materials only (11 of 20).  The others (paint, mill-scale steel, enamel, plywood, checker plate, the doors) are
  flat colours; v2.7.2's generated textures for them are at the tag `v2.7.2` (`src/render/texgen.ts`).  A faint cross-hatch is left
  on the soil under the low sun.
* The fixtures (`site.json` has them; the site has none built yet): RectLights in lumens, MegaLights on in the project.
* The player walks (v2.7.6); still to come from the viewer: ladders and steep stairs (E), doors, footstep sounds, the menus and the
  layers, the walking-speed / sensitivity / view-bob settings (the body has them as properties; no menu sets them yet).
* A packaged (cooked) build: the benchmark runs the editor's build in `-game`, which carries the editor's memory.  (A project with no C++
  of its own can be packaged without Visual Studio; with Visual Studio installed, this one can be packaged now.)
* The surroundings: the ground beyond the site is a plain ASSUMED ground; the city is not modelled.
