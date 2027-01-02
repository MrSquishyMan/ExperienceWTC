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
| `build` | `scripts/build_site.py`, inside the editor: imports the GLB (Interchange glTF), turns Nanite on and per-triangle collision for walking, reads Unreal's axes from three probe cubes, v2.7.5: imports the scans and builds `M_Scan` (each scan read twice, the second layer turned and blended in patches so a short repeat never lines up; large-scale variation) with an instance per scanned material, places the sun (its illuminance in lux), sky atmosphere, real-time sky light, height fog and the player start, saves `/Game/Maps/Site`; v2.7.12: Nanite's fallback mesh exact (Unreal's collision and Lumen's rays use it; its default keeps about 1% of the steel's triangles: the grating was holes and slopes to walk on) | v2.13.9: only the blocks that changed since the last build (`blocks.py`); every one, ~25 min, after a change of `build_site.py`, the materials or the scans, after a build that did not end well, or with `--full` |
| `check` | v2.13.9: `scripts/check_site.py`, inside the editor: the map held against the export, block by block (each once, in its place, with its material, its Nanite mesh and its collision); every build ends with it; what it finds of each block in `unreal/import/check.json`, to compare two builds | ~20 s |
| `plain`, `audio`, `ways` | v2.7.9: the build's last two steps alone (the site not imported again): `scripts/build_plain.py`, the True-Color view's materials in `/Game/Plain` (v2.14.1; the plain colours before it: `PP_PlainEdges`: post-processing before TSR, each surface's own base colour in place of the lit scene, a thin dark line where the depth jumps or the surface turns, fading out far off, the sky flat; `PP_PlainOut`: in place of the tone curve, the colours evenly bright, `trueTone` in `src/render/plain_colour.ts`); `scripts/build_audio.py`, the sounds in `/Game/Audio` (the viewer's interface sounds, made in code, `src/ui/synth.ts`, written as wave files by `tools/unreal/sounds.ts`; a sound class for each of the Audio tab's categories under `SC_Master`; the sound mix `SM_Options` the game sets their volumes in); v2.7.10 `scripts/build_ways.py`: the ladders, steep stairs and the boxes round the gratings and stairs put in the map as one `AWTCWays` actor, from `site.json`'s `ways`.  `audio` keeps the assets it finds (sets them again; a deleted asset stays in memory for the session and one made again under its name fails) | about 1 min each |
| `menu` | v2.7.7: `scripts/menu.py` in the game window: the main menu over the live panorama, measured (frame times, how fast and how far out the camera circles), then every state the buttons and keys lead to, by their own calls (the panels, Explore, the pause menu, Resume, Tab's free mouse, Main menu, Exit last: the game closes itself); pictures with the menus on them; `unreal/import/menu_log.txt`, `menu.json`.  v2.7.8: the Options by the panel's own calls: a first run's defaults, the frame-rate limits measured, each preset in the renderer, the field of view and walking speed in the body, the info overlay; then a second start of the game that must find the first one's choices, and Defaults; 45 checks  v2.7.9: the Layers (a hidden layer's pieces neither drawn nor stopping the body; a system shown without working, never working unseen), the True-Color view (the light off; the colours read off pictures: a floor against its material's mean, the sky), and the sounds, recorded from the audio device's own output in the second start (`-DeterministicAudio`): each at its wave's peak x Master x Interface, also on the pause menu | ~3 min |
| `walk` | v2.7.6: `scripts/walk.py` in the game window: the walking body driven by a script (`Drive`) in place of the keys, over a 30 cm test step into a 45 cm test block on a clear stretch of the B6 floor, then a jump onto it, a run, a crouch, a flight, measured against the viewer's numbers; `unreal/import/walk_log.txt`, `walk.json`, two pictures.  v2.7.10, each checked ok / FAIL: a test door across the lane stops the body, E opens it, the body walks through; two of the site's ladders, each up and down (taken with E after its hint, 5.2 ft/s, off on its step-off point); each steep stair up and down on its nosing line at 0.4 of the pace, off on the floor at the other end, the feet told to be on it; the architectural layer hidden, its ladder not offered; four more pictures with the interface (the hint, on the ladder, on a stair, through the door).  v2.7.12: the grating (standing still on its bars, walking across); v2.7.13: the trench covers (lifted, the trench walked into and jumped out of, put back, all 66 aside at once) | ~2.5 min |
| `doors` | v2.15.15: `scripts/doors.py` in the game window (v2.22.12: the doors, locks and valves that are new or changed since they last passed, and one of each kind: `door_memory.py`; `WTC_ALL=1` every one, 50 min): a door opened by the body with E, half way and open measured, a pair's leaves together, the closer waiting while the body stands there and shutting it after 3 s, its pieces back in their places; the crossbars pushed in first (v2.15.17); F.E. 50's hoistway doors sliding, and the pit's ladder out through them (v2.15.19); every ladder offered from its foot and head and not through a wall; pictures in `import/shots/doors` | ~3 min |
| `clock` | v2.8.9: `scripts/clock.py` in the game window: the clock (top left; `WTCClock`, `SWTCClock`) dragged by a pointer on the main menu, in the walk with the mouse freed and on the pause menu, the sun's place against the viewer's own formula, the night's light, no day left on the surfaces after a jump into it, frame times with the day turned end to end in 10 s, seven pictures (32 checks) |
| `lan` | v2.14.11: `scripts/lan.py`: two games on this computer over 127.0.0.1 (nothing reaches the network), a host and its visitor: a wrong code, a code nobody answers to, the visit by the host's code, the host's clock and layers in the visitor's game, each where the other says it is, a trench's cover lifted by the visitor, the visit's end.  Any build of the game can also be started with `-wtclan=host` or `-wtclan=<code>` |
| `look <views.json>` | v2.7.12: `scripts/look.py` in the game window: pictures from given points (the model's feet: x, El, z; each held until the eye has adapted), the eye's exposure at each (`GetExposure`: EV100 and the scene's average luminance), traces straight down through the collision on a grid, and each piece's Nanite and fallback triangles; `--tag NAME` keeps runs apart (before / after) | ~1 – 2 min |
| `steady [spec.json]` | v2.10.11: `scripts/steady.py` in the game window: the blotches of the bounced light, in numbers: at four places, pictures by the frame standing still and 0 – 128 frames after a 2 s walk with a quarter turn, against the settled light, over squares of 20 pixels; a set of console commands each to compare; its settings in a folder of its own; `unreal/build/runs/steady[_tag]/` | ~1 min a set |
| `bench` | `scripts/bench.py` in the game window, 1600 x 900: the browser benchmark's six stops, held 4 s and moved 3 s between, then the sun turned 60° over 6 s at the pit edge (the light changing every frame), all measured; then a second pass for the pictures (a picture stalls a frame), and one 0.25 s after turning the sun 40°; frame, thread and GPU times from Unreal's CSV profiler.  v2.7.8: in the picture pass, at each stop and at the walk's spawn (B6, where Lumen's surface cache is fullest), the atlas in use and the resolution levels it dropped (`r.LumenScene.DumpStats`), and the game's GPU memory (Windows' counter); `--cvars "scalability 2"` measures a preset (at its own resolution).  `--editor` measures the editor's viewport instead (numbers only; the editor's own work holds it at about 120 fps) | ~3 min |
| `package` | v2.7.11: the standalone game, as a player gets it: Unreal's BuildCookRun builds the game code for the game alone (no editor), cooks the site and what the code loads by name (`/Game/Plain`, `/Game/Audio`), packs them and copies the lot to `unreal/build/Shipping/Windows` (`WTC1.exe`; 650 MB, the debugger's symbol file left out).  `--development` the same with Unreal's log and console (1.26 GB) | 2 – 5 min |
| `figure` (`figure clips`) | v2.20.16: the player's figure: `scripts/figure_out.py` takes a MetaHuman body and head and the mannequin's movements out of the engine's install into `unreal/import/figure`, `tools/figure/moves.py` turns the movements to its bones (and works out the crawl), `dress.py` cuts and drapes its clothes, `paint.py` its skin and hair, `scripts/build_figure.py` builds `/Game/Figure`; `clips`: only the movements again |
| `figures` | v2.20.16: `scripts/figures.py` in the game window: the figure in every movement, close by, on the LAN page; F5's three views; `WTC_ONLY=hold`: with empty hands, the flashlight, an extinguisher and the mop in the open and at a wall, on steps, at a switch and a knob, crawling: nothing of it deeper in anything than 2.5 cm, no hand bent backward |
| `sound` | v2.7.14: what the speakers are given: the packaged game (or `--editor`) plays the menus' tick and click, by call and with a real pointer on a menu button, then a walk, a sprint and a jump on B6, which must be silent (v2.7.15), while Windows' own level meter of its audio session is read from outside (`scripts/meter.ps1`); each one's peak in dB, and two checks; `unreal/build/runs/sound_<config>/` | ~1.5 min |
| `standalone` | (`--smoke` since v2.20.17 also stands the figure on B4, the mop in hand, before a running sprinkler: what the code loads by name is in the package) v2.7.11: the packaged game started by itself with its own benchmark (`Source/WTC1/WTCBench`, in C++: a packaged game has no Python; the same plan as `bench.py`: the warm-up, the six stops, the moves, the sun's sweep, the pictures; frame, thread and GPU times as `stat unit` reads them), its RAM read by itself and its GPU memory from outside (Windows' counter); results in `unreal/build/runs/bench_<config>[tag]/`.  `--smoke`: the main menu, Explore, a walk, the plain view, and what the cooked game found (the pieces, the ways, the sounds).  `--editor` runs the same in the editor's build; `--options "preset=1"` a preset.  Each run is a new player's first run: what the game saves goes in a fresh `unreal/build/user/<config>` | ~2.5 min |

`python unreal/run.py open` opens the editor on the site; `play` opens the game window on the main menu (v2.7.7; Explore walks from the spawn; v2.7.8: in the window the player's settings keep, 1600 x 900 at first).  Tested by the menu and walk scripts; by hand, the user's to try.
v2.7.11: the packaged game is started on its own, with no editor: `unreal\build\Shipping\Windows\WTC1.exe` (after `run.py package`); the folder can be
copied to another Windows computer with a DirectX 12 card (Shader Model 6; the light is set for hardware ray tracing; tried only on the RTX 5080
so far).  It keeps its Options in
`%LOCALAPPDATA%\WTC1\Saved` (Unreal's place for an installed game).
The scripted runs (`menu`, `walk`, `clock`, `bench`) start from the default settings, as a new player's first run: the player's settings file
(`WTC1/Saved/Config/WindowsEditor/GameUserSettings.ini`) is set aside while they run and put back after (v2.7.8).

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
* `WTCGameMode`: the player is the walking body (`Config/DefaultEngine.ini`: `GlobalDefaultGameMode`), its controller `WTCPlayerController`.
* `WTCPlayerController` (v2.7.7): the viewer's states (`src/main.ts`): the main menu, the walk, the pause menu over the frozen walk (Esc; Esc
  again or Resume goes back); Tab frees the mouse without pausing (Tab again or a click takes it back); Explore starts a walk at the spawn.
  Behind the main menu the camera circles the site live (v2.0.22's panorama: 560 ft out, 150 ft up, looking in at ft 108, 30, 168 between
  the towers, once in about five minutes; the browser froze it into a still in v2.0.25).  For the scripts: `Explore`, `PauseWalk`, `Resume`,
  `SetMouseFree`, `ShowMainMenu`, `OpenMenuPanel`, `GetMenuState`, `ExitGame` (the buttons call the same).
* `WTCMenu` (v2.7.7): the menus in Slate, from the viewer's (`src/ui/menu.ts`): the title over Explore, Experience (dim: not built),
  Options, Exit; paused, Resume, Options, Main menu; the panel beside them (Experience, Options, Credits); the viewer's colours, sizes and
  letter spacing; the version from `package.json` (`run.py compile` writes it into `Config/DefaultGame.ini`).  v2.7.8: Options has the
  viewer's tabs and rows (Graphics, Controls), choices as buttons, sliders, Defaults and Back; the info overlay top left over the walk
  (version, preset, frame and GPU times, position, elevation and level).  v2.7.9: the viewer's other two tabs, Layers (its table: each
  layer's switch for shown, each building system's for working) and Audio (Master and five categories), and Graphics' View row (Lit or
  True-Color); every button and switch ticks when the pointer comes onto it and clicks when chosen (Slate's button sounds: they
  play on the pause menu too).
* `WTCSettings` (v2.7.8): the player's settings, kept between sessions in one file (`Saved/Config/<platform>/GameUserSettings.ini`,
  written at each change): Unreal's user settings (the window, the frame-rate limit, vertical sync, the scalability groups) and the
  viewer's (field of view, view bobbing, the info overlay, walking speed, mouse sensitivity, invert look).  Set by name (`SetOption`:
  the panel's buttons and the scripts call the same).  Defaults: Epic at 100%, 60 fps (the rendering standard's), windowed 1600 x 900,
  the viewer's 62° and 5.3 ft/s (`Config/DefaultGameUserSettings.ini`, `SetToDefaults`).  v2.7.9: the view, the layers shown and the
  systems working (a system can be shown without working, never work unseen), the six volumes (80 each).
* `WTCSite` (v2.7.9, a world subsystem): the site's pieces found by their meshes' names (`<layer>__<material>__<block>`); a hidden layer's
  pieces are neither drawn nor stop the body (as the viewer); the True-Color view (v2.14.1) turns on
  a post-process volume over everything (the two materials of `/Game/Plain`; Lumen off), and turns the sun, the sky light, the sky and
  the fog off.  For the scripts (through the controller): `CountSitePieces`, `IsPlainView`, `GetViewSwapMs`, `GetLookedAt`.
  v2.7.12, the lit view's air and eye: the morning haze (the height fog) begins 100 m from the eye (`wtc.FogStartM`; Unreal lights the fog with
  the whole sky, unshaded, so a closed pit glowed blue) and (v2.14.10) a dim place is shown dim (`wtc.Dimness`, `docs/rendering_plan.md`); the eye adapts no darker than EV100 0 (`wtc.ExposureMinEV100`: its quick adaptation, not
  the minutes of dark adaptation; a darker space is seen dark); `GetExposure` reads the view's exposure.
* `WTCAudio` (v2.7.9, a world subsystem): the sounds and their volumes: Master is the audio device's own volume, each category its sound
  class's in `SM_Options` (pushed once).  For the scripts: `PlayInterfaceSound`, `GetPlayedVolume`; the menu test records what the device
  plays (`-DeterministicAudio`: rendered a fixed amount a frame, nothing to the speakers).  The two are made in code (`src/ui/synth.ts`;
  `node tools/unreal/export.mjs sounds` writes them and their list, `sounds.json`, which `run.py audio` imports).  The steps', covers' and atmosphere's (v2.7.10 –
  v2.7.14) are out since v2.7.15: the user found them wrong; recorded ones go through the same list.
  Every sound is two equal channels: Unreal plays a mono sound at half level in each ear (the browser at full level in both).
* `Config/DefaultScalability.ini` (v2.7.8): the presets are Unreal's quality levels, but Low keeps the bounced light (Lumen, as at Medium)
  and the shadows (hard-edged), which Unreal's Low turns off: the rendering standard's lower settings reduce precision, not what the place
  looks like.  v2.10.11: at High and Epic the light a bounced ray brings back is worked out where it lands (`DefaultEngine.ini`,
  `r.Lumen.HardwareRayTracing.LightingMode`), against the blotches (`docs/rendering_plan.md`).
* `WTCCharacter`: the viewer's body (`src/engine/player.ts`), its numbers in feet turned into centimetres: 0.9 ft radius (0.75 crouched),
  5.9 ft tall (3.85 crouched), the eyes 5.4 ft over the floor (3.4 crouched; Unreal's 2 cm floor gap taken out), steps up 1'-3",
  walk 5.3 ft/s (the setting: 2.3 - 8.8), Shift runs 11, crouched 2.2, stays crouched under anything lower than standing; Space jumps 12 ft/s
  (again on landing while held, as the viewer); the mouse 0.0022 rad a count (its raw counts: no smoothing or scaling by Unreal);
  the view bob; G flies 22 ft/s (90 with Shift), no collisions, Space up, Ctrl or C down, switching stops the body.  The keys only while
  walking, the mouse only while held (v2.7.7).
  The keys and the mouse are read each frame, as the viewer does: no input assets.  The view keeps the viewer's 62° vertical on any
  window shape (`AspectRatio_MaintainYFOV`).  For the scripts: `SetEyeAt` (the benchmark), `Drive` / `StopDriving` (the keys' part:
  the keys and the mouse are left out meanwhile), `SetLook`, `SetGod`, `PlaceTestBox` (the walk test's step and block).
  v2.7.10: E (or a click) uses what is in reach, as the viewer's: a door looked at within 7 ft opens or closes (`WTCDoor`: one leaf, a
  quarter turn in 1.1 s); a ladder within 4.5 ft and turned to is taken hold of, climbed straight up and down with W and S at 5.2 ft/s
  (8.5 with Shift), left at either end with a short move and a hop to its step-off point (crouched where there is no room to stand), or
  let go with E (Space drops); a steep stair is climbed along its nosing line at 0.4 of the pace, past its own pieces (the next treads
  are in a body's way on a 60 - 70° stair), between its stringers, off at either end on the floor there.  On a ladder or a steep stair
  the body is moved by this code (movement mode Custom), not by Unreal.  A line under the middle of the view says what E does there.
  What the feet are on is told by the mesh's material (`WTCWays::UnderfootAt`, `GetUnderfoot`): grate, stair, plate, steel, rung, concrete, stone,
  gravel, soil, wood, tile; silent since v2.7.15.
* `WTCCover` (v2.7.13): a trench's cover plate, each a piece by itself (`site.json` `covers`): E or a click lifts it and lays it on the first
  clear, level floor beside the trench, again puts it back; the reason under the crosshair when it cannot be (stood on, the body in the opening).
  For the scripts: `FindPlace`, `Lift(at once)`.
* `WTCBench` (v2.7.11): the standalone game's own benchmark and smoke check, started by `-wtcbench` / `-wtcsmoke` on its command line (no
  effect otherwise); `AWTCStops`, the benchmark's six stops and the spawn in the map (`scripts/build_ways.py`, from `site.json`).
* `WTCWays` (v2.7.10): the ladders, steep stairs and the boxes round the gratings' and stairs' pieces, in one actor in the map
  (`scripts/build_ways.py` from `site.json`'s `ways`; the viewer's `world.ladders` and `world.climbs`).

Compiling needs Visual Studio on the desktop.  What Unreal 5.9 accepts
(`Engine/Config/Windows/Windows_SDK.json`): **Visual Studio 2026 (18.0 or later)** with the MSVC **14.50** toolset, or Visual Studio
2022 17.14 with MSVC 14.44.35211 or later; **MSVC 14.51 (VS 2026 18.10) is banned** (a miscompile), so with a current VS 2026 the
"MSVC v14.50 (18.0) LTSC" component must be added by hand.  Workloads: Game development with C++ (with its Unreal Engine
components), Desktop development with C++, .NET desktop development; the Windows 11 SDK 10.0.26100.

## What is not here yet

* Textures: the scanned materials only (11 of 20; since v2.10.9 the concrete and the red steel are the user's own textures, `unreal/user_scans/`, not in git:
  `python tools/materials/user_textures.py --src <the folder with the four>` makes them again).  The others (paint, mill-scale steel, enamel, plywood, checker plate, the doors) are
  flat colours; v2.7.2's generated textures for them are at the tag `v2.7.2` (`src/render/texgen.ts`).  A faint cross-hatch is left
  on the soil under the low sun.
* The fixtures (`site.json` has them; the site has none built yet): RectLights in lumens, MegaLights on in the project.
* The player walks (v2.7.6), the menus are there (v2.7.7) with all the viewer's Options (v2.7.8 – v2.7.9) and its True-Color view and
  menu sounds (v2.7.9), the ladders, steep stairs and doors (v2.7.10): the viewer's walk is all here.  No door is on the site
  yet (the doors come with the architecture); the test door is the engine's cube.
* (v2.7.11) The standalone game is packaged (`run.py package`) and measured (`run.py standalone`): at Epic 275 – 320 fps, 1.8 GB of RAM, 3.8 GB of
  GPU memory, the menu up 2.2 s after the start (`docs/bench/v2.7.11_standalone_rtx5080.txt`).  Not yet: an installer, an icon of its own, the plugins
  the project does not use left out (DirectML, ONNX runtime: 34 MB of the 650).
* The surroundings: the ground beyond the site is a plain ASSUMED ground; the city is not modelled.
