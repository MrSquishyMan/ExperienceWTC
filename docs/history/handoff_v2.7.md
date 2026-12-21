# HANDOFF's §7 item 0 and log of conversation v2.7 (rounds v2.7.1 - v2.7.15), word for word

## §7 item 0, as it stood after v2.7.10

0. **v2.7: the engine (the user, 2026-12-19).**  The user's goal for v2.7, in their words: the look and feel of a modern engine ("as if I were running Unreal engine": Minecraft with
   shaders, Satisfactory, Ark), light and shadows that update in real time like real life (waiting ~45 s for the traced light to fill in was "just so disconnecting"), culling and
   occlusion where needed, high-poly geometry and smooth textures, **120 fps as the baseline**, and hardware and memory kept to what each quality preset needs.  Agreed with the user:
   photographs stay the yardstick for how it looks, the games for how it responds and runs; 120 fps is the target on their RTX 5080 at High, the lower presets 60 on the MacBook.
   **The engine moved to Unreal Engine 5 (5.9), after a trial (v2.7.4); the user chose it on 2026-12-19 ("Move to Unreal").**  WebGPU was not yet the limit (v2.7.1 – v2.7.2: the GPU idled 90% of each frame; the cost was our lightmap and
   three.js's per-draw overhead), but the rest of v2.7's plan was building Unreal's own systems by hand (Lumen, Nanite, virtual shadow maps, MegaLights, streaming).  Unity was weighed
   (lighter, text assets, a browser build) and set aside: its real-time GI (6.7 LTS) was ten days old, HDRP no longer gets features, nothing like Nanite.
   - **v2.7.3 (done):** the browser build is the plain-colour viewer (the user's plan for working away from the desktop: `PROCESS.md` §3a); the full lit build is at the tag `v2.7.2`.
   - **v2.7.4: the Unreal trial (done; the user decides).**  Unreal 5.9 (not 5.7: what the user installed).  The site exported from the world model (4.00 M triangles, 498 meshes by
     layer, material and block; 19 materials as flat PBR colours, the scans' mean colour), imported, Nanite on every mesh (3.81 M Nanite triangles), the sun for 2001-09-11 08:00 (59,151 lux,
     az 97.7°, el 15.7°), sky atmosphere, a real-time sky light, height fog; Lumen with hardware ray tracing, virtual shadow maps, MegaLights on; no baked light anywhere.  **Driven
     entirely by scripts, no hand work in the editor** (`unreal/README.md`).  The benchmark in the game window at 1600 x 900 (`docs/bench/v2.7.4_unreal_rtx5080.txt`): **183 – 199 fps
     at every stop and between them, p99 7.4 – 8.2 ms, worst frame 11.7 ms** (four runs: 166 – 207 fps, p99 never above 9.0 ms; one frame of 30 ms once, during a sun sweep); the sun turning 60° over 6 s (the light changing every frame): 187 fps, p99 8.0 ms, the same as still;
     a picture 0.25 s after turning the sun 40° shows the shadows already moved.  GPU 2.8 – 3.2 ms a frame; the limit is the render thread (~5.3 ms, the editor's Development build
     run with `-game`; a packaged build is lighter).  Memory (that same uncooked build): 4.1 GB in use, 7.7 GB committed, 3.6 GB of GPU memory (v2.7.2's browser: 4.8 GB heap, 2.4 GB GPU;
     the v2.7.3 viewer 1.2 GB / 0.27 GB).  Before / after pictures of the six stops (viewer, v2.7.2 traced after 400 s, Unreal) sent to the user, not committed (`unreal/scripts/sheet.py`
     remakes them).  Seen, not yet fixed: beyond the site Unreal's planet shows as a blue "sea" at the horizon (nothing around the site is modelled); the steel's shaded sides read dark;
     the fixtures: the site has none built yet (the export carries them when it has).
   - **The user chose Unreal (2026-12-19, "Move to Unreal").**
   - **v2.7.5 (done): the scans, the ground to the horizon.**  Texture coordinates exported (metres along each face's own axes: a member's texture runs along it, a slab's blocks line
     up), full precision in Unreal; `M_Scan` and an instance per scanned material (11 of 20; 442 of 496 meshes; v2.7.2's repeat sizes, relief, roughness ranges, specular, tints); each scan
     read twice, the second layer turned 37° and blended in soft patches, plus large-scale variation, because a 1.3 m repeat read as a grid under the low sun.  The terrain's surface laid on
     the continuous grade in the export (its 10 ft cells step 0.145 ft, and each step's shadow drew a line every 3 m; the world model keeps its cells).  The ground beyond the site out to
     60 km (ASSUMED plain ground: the blue "sea" is gone).  Measured (`docs/bench/v2.7.5_unreal_rtx5080.txt`): 178 – 199 fps, p99 7.0 – 8.8 ms, GPU 3.0 – 3.3 ms (+0.1 ms); memory unchanged
     (3.9 GB in use, 3.6 GB GPU).  Left: a faint cross-hatch on the soil at grazing light; the 9 materials without scans stay flat (v2.7.2's generated textures are at its tag).
   - **v2.7.6 (done): the player walks.**  Visual Studio Community 2026 installed by the user (MSVC 14.50.35741 in the 14.50.35717 folder: past Unreal's banned 14.50.0 – 35722; 14.52 also
     there).  `unreal/WTC1/Source/WTC1`: `WTCGameMode` (the default game mode) and `WTCCharacter`, the viewer's body (`src/engine/player.ts`) in centimetres: capsule 0.9 ft radius
     (0.75 crouched) and 5.9 ft tall (3.85 crouched), the eyes 5.4 ft over the floor (3.4 crouched; Unreal's 2 cm floor gap taken out), steps 1'-3", walk 5.3 ft/s, Shift 11, crouched
     2.2, jump 12 ft/s, the mouse's raw counts at 0.0022 rad, the view bob, G flies 22 / 90 ft/s without collisions (switching stops the body), Esc quits; the keys read each frame, no
     input assets; the vertical 62° kept on any window shape.  Hooks for the scripts: `SetEyeAt`, `Drive` (the keys' part; the keys and mouse left out meanwhile), `SetLook`,
     `SetGod`, `PlaceTestBox`.  `run.py compile` and `walk` (the walk test, `scripts/walk.py`).  **Walk test** (`docs/bench/v2.7.6_walk_rtx5080.txt`), every number the viewer's:
     eyes 164.6 cm over the floor (5.4 ft), walk 161.5 cm/s, up a 30 cm step, stopped 27.4 cm from a 45 cm block's face, jump 68.2 cm and onto the block, run 335.3, crouch 67.1 cm/s
     with the eyes 103.5 cm and the radius 22.86, fly 670.6 cm/s; 220 fps while walking (p99 6.0 ms, max 11.3).  **Benchmark** (`docs/bench/v2.7.6_unreal_rtx5080.txt`, the body
     holding the camera): 193 – 249 fps, p99 5.2 – 7.4 ms, GPU 2.8 – 3.2 ms.  Found: v2.7.4 – v2.7.5's pictures (Unreal's stand-in DefaultPawn) showed the stops wider and from
     further back than the browser viewer; the body's camera matches the viewer's framing (checked at the pit edge against v2.7.2's picture), so v2.7.5's frame rates were from
     slightly different views and are not compared with these.  Not tried by hand yet: walking it with the keyboard and mouse (`python unreal/run.py play`) is the user's.
   - **The rest of v2.7 (the user, 2026-12-20):** "rest of 2.7 getting the unreal engine side back up to snuff with the menus, player interactions, etc. (maybe you can bring back
     the live panorama for the menu now)"; "2.8 will pick right back up with B1" (in Claude Code at the desktop, steered through Remote Control when away: the sheets are read from
     disk, and the Dropbox connector cannot show their pictures).
   - **v2.7.7 (done): the menus over a live panorama.**  `WTCPlayerController` (the viewer's states: main menu, walk, pause menu over the frozen walk; Esc; Tab frees the mouse,
     Tab or a click takes it back; Explore starts at the spawn) and `WTCMenu` (Slate in C++, the viewer's layout, colours and type: the title over Explore, Experience (dim),
     Options, Exit; paused Resume, Options, Main menu; the panels; the credits; the version from `package.json`).  Behind the main menu the camera circles the site live, as
     v2.0.22's panorama (560 ft out, 150 ft up, once in about five minutes; v2.0.25 had to freeze it in the browser).  The body takes keys only while walking.  `run.py menu`
     (`scripts/menu.py`): 22 checks through every state by the buttons' own calls, Exit last (the game closes itself): all ok; the panorama 228 fps (p99 6.3 ms), the walk 242.
     Benchmark (`docs/bench/v2.7.7_unreal_rtx5080.txt`): 240 – 252 fps, p99 5.2 – 6.0 ms, GPU 2.8 – 3.2 ms; the walk test unchanged.  Found: Lumen's surface cache
     "oversubscribed by 4.30%" on B6 among the columns (shown on screen by the development build): a larger atlas costs graphics memory: measured with the Graphics settings
     (v2.7.8).  Options shows the keys until the settings come over.
   - **v2.7.8 (done): Options, kept between sessions.**  `WTCSettings` (Unreal's user settings with the viewer's added: one file, `Saved/Config/<platform>/GameUserSettings.ini`,
     written at each change; set by name, `SetOption`, by the panel and the scripts alike) and the Options panel in `WTCMenu`: **Graphics** (a preset Low / Medium / High / Epic,
     Custom when the groups differ; resolution 50 / 71 / 87 / 100%; indirect light, reflections, shadows, textures, view distance, anti-aliasing, effects, post-processing, each
     Low – Epic) and **Controls** (frame-rate limit 30 / 60 / 120 / Display / None, windowed or borderless fullscreen, field of view, view bobbing, the info overlay, walking speed,
     mouse sensitivity, invert look, the keys); Defaults and Back.  The info overlay top left over the walk (version, preset, frame and GPU times, x / z, elevation and level).
     Defaults: Epic at 100%, 60 fps (the standard's §8), windowed 1600 x 900, 62°, 5.3 ft/s.  `Config/DefaultScalability.ini`: Low keeps Lumen (as Medium) and the shadows
     (hard-edged), which Unreal's Low turns off (the standard's §9: lower settings reduce precision, not what the place looks like; the presets' pictures show the same place).
     **Lumen's surface cache measured** (`docs/bench/v2.7.8_presets_rtx5080.txt`; the bench now reads it at every stop and at the walk's spawn, with the GPU's memory): the
     warning came from the spawn on B6 among the columns (16.7 M texels wanted; Epic's 4096 atlas full, 26 resolution levels dropped; High's 3584, 225); everywhere else 7 – 26%.
     Now Epic 5120 (67% at the spawn, +235 MB, no measurable time; 6144 was +600 MB) and High 4096 at 80% texel density (93%: the tightest, to watch as B1 and the tower add to
     that view); Low and Medium unchanged (57%).  Presets at 1600 x 900 (CPU-bound there: the render thread ~4 ms): Low 254 – 290 fps, GPU 1.3 – 1.5 ms, 2.1 GB; Medium 249 – 283,
     1.5 – 1.8 ms, 2.4 GB; High 231 – 252, 2.0 – 2.4 ms, 3.0 GB; Epic 223 – 250, 2.8 – 3.4 ms, 3.9 GB.  `run.py`: the scripted runs start from the defaults, the player's file set
     aside and put back; `play` opens in the player's own window.  Menu test 45 / 45 (`docs/bench/v2.7.8_menu_rtx5080.txt`: the limits measured at 60.0 and 120.0 fps; a second
     start finds the first one's choices); walk test unchanged.  Found on the way: Unreal calls the settings' defaults before loading them, so a "first run" marker set there
     hid every first run (the marker is now set when they are written).
   - **v2.7.9 (done): Layers, Audio, the plain-colour view, the menu's sounds.**  Options has all the viewer's tabs: Graphics (its first row the View: lit, or the
     plain colours), **Layers** (the viewer's table: a switch for each layer shown, one for each building system working; a system can be shown without working,
     never work unseen; Structural always shown; a hidden layer's pieces neither drawn nor stopping the body, as the viewer), **Audio** (Master and Interface,
     Player, Environment, Building, Experience, 80 each), Controls; all kept between sessions (`WTCSettings`).  `WTCSite` finds the site's pieces by their meshes'
     names (352 structural, 143 architectural, the ground beyond); `WTCAudio` sets the volumes (Master the device's own, each category a sound class in one sound
     mix).  **The plain-colour view in Unreal** (the browser viewer's, for checking the structure): the export gives every vertex its face's plain colour
     (`src/render/plain_colour.ts`, now shared by the viewer and the export: the piece's colour by what it is, toned by the way the face looks); in the view every
     piece's material is swapped for `M_Plain` (unlit, those colours), a post-process volume over everything draws the outlines and creases (`PP_PlainEdges`,
     before TSR: where the depth jumps or the colour changes, fading out far off) and the sky flat, and shows the colours as they are (`PP_PlainOut`, in place of the
     tone curve; the exposure held); the sun, sky light, sky and fog are off and Lumen with them.  The swap takes 2 – 6 ms.  **The menu's sounds**: the viewer's
     tick and click (made in code, `src/ui/synth.ts`, written as wave files by `tools/unreal/sounds.ts`, imported by `build_audio.py`) on every button, switch and
     slider, as Slate's own button sounds (they play on the pause menu too).  Measured: the plain view **335 – 420 fps, GPU 1.2 – 1.4 ms, 2.8 GB** at Epic
     (`docs/bench/v2.7.9_plain_rtx5080.txt`; lit 218 – 242 fps, GPU 2.8 – 3.5 ms, 3.9 GB: `v2.7.9_unreal_rtx5080.txt`).  The lit frame read ~4% under v2.7.8's
     (~0.15 ms of CPU); with the new code switched off, and with the site rebuilt without the colours (v2.7.8's meshes), the same: the machine's state between the
     sessions, not this round (`v2.7.9_cpu_check_rtx5080.txt`).  Menu test **71 / 71** (`v2.7.9_menu_rtx5080.txt`): the layers' rule and their pieces; the plain
     colours read off pictures (a floor (200, 199, 190) for (201, 199, 190), the sky (214, 224, 233) for (214, 224, 234)); the kept view, layers and volumes from a
     second start; the sounds recorded from the audio device's output (`-DeterministicAudio`): each at its wave's peak x Master x Interface to 0.005, also paused.
     Walk test unchanged.  Found on the way: a post-process material before the tone curve gets the scene's colours with the exposure taken off and has it put back
     on what it returns (`MaterialTemplate.ush`): taking it off twice made the view follow the exposure (black for seconds after the sunlit view).  Left: the ground
     beyond the site has no plain colour of its own (grey at the horizon); the Unreal build took 340 s once for Nanite with the colours (cached after: 80 s).
   - **v2.7.10 (done): ladders, steep stairs, doors, footsteps: the viewer's walk is all in Unreal.**  E (or a click) uses what is in reach, as the viewer's
     (`src/engine/player.ts`, `src/main.ts`): a door looked at within 7 ft opens or closes (`WTCDoor`: one leaf, a quarter turn in 1.1 s; no door is on the
     site yet, the walk test puts up one); a ladder within 4.5 ft and turned to is taken hold of, climbed with W / S at 5.2 ft/s (8.5 with Shift), left at
     either end with a short move and a hop to its step-off point, or let go with E (Space drops); a steep stair (60 – 70°) is climbed on its nosing line at
     0.4 of the pace, past its own pieces, between its stringers, off on the floor at either end.  On those the body is moved by our code (movement mode
     Custom), not Unreal's.  A line under the middle of the view says what E does ("E   climb the ladder", "W up · S down · E let go", "E   open the door").
     The ladders and steep stairs come from the viewer's world (`world.ladders`, `world.climbs`) through the export (`site.json` `ways`, in Unreal's cm) into
     one actor in the map (`WTCWays`, `unreal/scripts/build_ways.py`, `run.py ways`): 4 ladders, 3 steep stairs.  **The feet sound on metal**, as the
     viewer's: a step every stride, one on landing, a rung every other rung; grate, stair, plate, steel, rung, four takes each with the basement's echo baked
     in (`tools/unreal/sounds.ts`; the echo and the surface rule moved into `src/ui/synth.ts`, shared with the viewer); which sound by the floor's material
     and the 9 boxes round the gratings and stairs; concrete silent; on the Player volume.  **Found and fixed:** Unreal plays a mono sound at half level in
     each ear (the browser at full level in both): the menu's tick and click were 6 dB under the feet against the viewer's balance; every sound is now two
     equal channels (the recordings: click 0.708, step 0.719 of their waves).  `run.py audio` alone failed after v2.7.9 (a deleted asset stays in memory
     for the session; one made again under its name fails): it now keeps and sets the assets it finds.  Checks: walk test **41 / 41** for the ways
     (`docs/bench/v2.7.10_walk_rtx5080.txt`): the test door stops the body 27.4 cm from its face (its radius), E opens it, the body walks through; two ladders
     each way, 158.5 cm/s, off on the step-off point, 7 rungs' sounds for 7 pairs; the three steep stairs each way at 64.6 cm/s, off on the floor; none on
     concrete; the architectural layer hidden, its ladder not offered; the v2.7.6 numbers unchanged; walking 225 fps.  Menu test **73 / 73**
     (`v2.7.10_menu_rtx5080.txt`): a recorded step at Player 50 half of 100, at Master 0 silent; the click and the step at the same output gain.  Benchmark
     at Epic (`v2.7.10_unreal_rtx5080.txt`): 227 – 251 fps, GPU 2.8 – 3.4 ms, 3.9 GB: v2.7.8's again (v2.7.9's dip was the machine's state, as isolated).
     Found on the way: the 16 / 17 shaft's 70° stair arrives at the grating's edge; beyond its line's end the body steps down 13 cm on to the steel by the
     opening (the viewer's the same).  A black ladder in the sun reads pale grey in the lit view: its material is right (0.039, rough 0.85), the light is
     direct on it against a shaded ceiling.
   - Next: v2.7.11 a standalone build, its memory and the presets measured; the fixtures as RectLights in lumens (MegaLights) when the site has fixtures; 120 fps checked at every stop.  B1 after v2.7.
   - Still unanswered from v2.7's start: which lighting faults the user sees; the lowest machine to plan for (the M5 Pro MacBook of `docs/rendering_standard.md`?).

## §8, the log of v2.7.1 - v2.7.10

- **v2.7.10 (2026-12-20): ladders, steep stairs, doors, footsteps** (the user: "yep").  `unreal/WTC1/Source/WTC1`: `WTCWays`, `WTCDoor` (new), `WTCCharacter`
  (E, ladders, steep stairs, the feet's sounds, the hint; for the scripts `Use`, `GetHint`, `GetHold`, `GetUnderfoot`, `TakeStepCounts`, `CountWays`,
  `PlaceTestDoor`), `WTCAudio` (the steps, `PlayStepTake`), `WTCPlayerController` (`GetHintText`, `PlayStepSound`), `WTCMenu` (the hint line; E in the
  Controls' keys).  `src/ui/synth.ts` (the surface rule, the echo, the step mix; `player.ts` and `sound.ts` use them, the viewer unchanged);
  `tools/unreal/export.ts` (`ways`), `tools/unreal/sounds.ts` (the steps; every sound two equal channels); `unreal/scripts/build_ways.py` (new),
  `build_audio.py` (the steps; keeps its assets), `build_site.py`, `run.py ways`; `walk.py` (the ways' 41 checks), `menu.py` (the steps recorded, the
  balance).  Checks: compiled clean; walk 41 / 41 and unchanged; menu 73 / 73; the benchmark; browser QA.
- **v2.7.9 (2026-12-20): Layers, Audio, the plain-colour view, the menu's sounds** (the user: "you may begin").  `unreal/WTC1/Source/WTC1`: `WTCSite`, `WTCAudio`
  (new world subsystems), `WTCSettings` (view, layers, volumes), `WTCMenu` (Layers and Audio tabs, the View row, the switches, the sounds; the sliders' bars brighter),
  `WTCPlayerController` (`ApplyToWorld`; for the scripts `CountSitePieces`, `IsPlainView`, `GetViewSwapMs`, `GetLookedAt`, `PlayInterfaceSound`, `GetPlayedVolume`);
  `Config/DefaultGame.ini` (/Game/Plain and /Game/Audio cooked, for v2.7.11).  `src/render/plain_colour.ts` and `src/ui/synth.ts` (out of `dev_view.ts` and `sound.ts`,
  shared with the export; the viewer unchanged); `tools/unreal/export.ts` (COLOR_0; the plain colours in `site.json`), `tools/unreal/sounds.ts`, `export.mjs`;
  `unreal/scripts/build_plain.py`, `build_audio.py` (run by `build_site.py`; `run.py plain`, `run.py audio`); `bench.py` / `run.py bench --options`; `menu.py`
  (layers, plain view with picture colours, sounds recorded; part 2 with `-DeterministicAudio`).  Checks: compiled clean; menu test 71 / 71; walk test unchanged; the
  benchmark lit (twice) and plain, the CPU difference isolated; browser QA.
- **v2.7.8 (2026-12-20): Options, kept between sessions** (the user: "Start v2.7.8").  `unreal/WTC1/Source/WTC1`: `WTCSettings` (new), the Options panel and the info overlay in
  `WTCMenu`, the options API in `WTCPlayerController` (`SetOption`, `GetOption`, `ResetOptions`, `GetInfoText`), the body reads its settings (`ApplySettings`, `GetEyesFov`);
  `WTC1.Build.cs` (RHI); `Config`: `GameUserSettingsClassName`, `DefaultGameUserSettings.ini`, `DefaultScalability.ini` (Low's light and shadows, the atlas sizes); `run.py`
  (`defaults()`: the player's settings set aside in scripted runs; `menu` in two starts; `bench --cvars`; `play` without a forced window); `bench.py` (Lumen's atlas and GPU
  memory per stop and at the spawn, its picture); `menu.py` (Options, two parts); `sheet.py` (any numbered pictures).  Checks: compiled clean; menu test 45 / 45; walk test
  unchanged; the benchmark before and after, and at each preset; browser QA (viewer unchanged but the version).
- **v2.7.7 (2026-12-20): the menus over a live panorama** (the user: "Start v2.7.7"; the plan for the rest of v2.7 and v2.8 is theirs, §7 item 0).
  `unreal/WTC1/Source/WTC1`: `WTCPlayerController`, `WTCMenu` (Slate), the game mode's controller, the body's keys gated, `Respawn`; `WTC1.Build.cs` (Slate, SlateCore,
  EngineSettings); `run.py compile` writes the version into `DefaultGame.ini`, `run.py menu`, `scripts/menu.py`; `bench.py` / `walk.py` choose Explore first and free the mouse.
  Checks: compiled clean; the menu test 22 / 22; the walk test unchanged; the benchmark; browser QA (viewer unchanged but the version).
- **v2.7.6 (2026-12-20): the player walks** (the user installed Visual Studio: "I'll install it").  `unreal/WTC1/Source` (targets, module, `WTCGameMode`, `WTCCharacter`; in
  `WTC1.uproject` and `GlobalDefaultGameMode`; `AspectRatio_MaintainYFOV`), `run.py compile` / `walk`, `scripts/walk.py`, `bench.py` (the body holds the camera, keys left out),
  `build_site.py` (the player start at the body's centre).  Also this round: RULES 143 (pushed ahead: no file of the user's opened except under `Dropbox/WTC/`), PROCESS §3a (the
  sources from the cloud: the Dropbox connector reaches `/WTC`, not the scanned sheets' pictures), Remote Control on for this conversation.  Found on the way: Unreal's mouse value is
  scaled by the project's axis sensitivity, the field of view and smoothing (the raw counts are used); a walking body floats 2 cm over the floor (taken out of the eyes); v2.7.4 –
  v2.7.5's benchmark pictures were wider than the viewer's.  Checks: compiled clean (no warnings from the project's code); the walk test, every number the viewer's; the benchmark;
  browser QA (viewer unchanged but the version).
- **v2.7.5 (2026-12-19): Unreal is the engine; the scans, the ground to the horizon** (the user: "Move to Unreal").  `tools/unreal/export.ts`: texture coordinates (32-byte
  vertices), the scan table (`SCANS`, from v2.7.2's mat_defs), the terrain's surface on the continuous grade (1,242 solids), the ground ring to 60 km.  `unreal/run.py export` converts
  the scans to PNG.  `build_site.py`: the scans imported (normals as stored: OpenGL bottom-up rows = Unreal's convention), `M_Scan` (33 nodes, custom HLSL for the turned layer, the
  patches' mask, the variation, the relief) and its instances, full-precision UVs and MikkTSpace tangents.  `bench.py`: shaders compiled before the warm-up; the profile's first row
  and its trailing header skipped (a 22 s compile had shifted the phases' matching).  The engine decision in PROCESS §3a (gameplay in C++), RULES 105, CLAUDE.md, this file, the
  memory.  Found on the way: the soil's 1.3 m repeat and the terrain's 10 ft steps drew grids under the low sun (fixed as above; a faint cross-hatch remains).
  Checks: browser QA 15 / 15 (viewer unchanged but the version); Unreal: build clean (no material errors), the benchmark (`docs/bench/v2.7.5_unreal_rtx5080.txt`), memory sampled.
- **v2.7.4 (2026-12-19): the Unreal trial** (the user: "Unreal is installed").  Unreal 5.9.  `tools/unreal/export.ts` (the world model -> `site.glb`, metres, glTF axes, by layer,
  material and 96 ft block like the viewer, plus three axis probes; `site.json`: materials, fixtures, sun, spawn, stops); `unreal/WTC1` (the project as text: DX12 SM6, Lumen with hardware
  ray tracing, Nanite, virtual shadow maps, MegaLights, no static lighting, TSR); `unreal/scripts/build_site.py` (import, Nanite, complex collision, the axes read from the probes, sun / sky /
  fog / player start, saved); `bench.py` (the six stops measured, then a pass for pictures; the sun turning; frame, thread and GPU times from the CSV profiler, matched to the phases by time);
  `startup/init_unreal.py` (runs a script over frames: `-ExecutePythonScript` closes the editor when it returns); `run.py`; `sheet.py`; `unreal/README.md`.  Results in §7 item 0: 183 – 199 fps
  at every stop, p99 <= 8.2 ms; the sun moving every frame at 187 fps; GPU ~3 ms.  Found on the way: the editor's viewport is held near 115 fps by the editor's own work (game thread
  ~8.8 ms; its GPU 3.6 – 4.0 ms), so the benchmark runs the game window; a picture stalls a frame (125 ms), so pictures come after the measured pass.  The viewer unchanged (version only).
  Checks: offline 10 / 10; browser QA 15 / 15; the Unreal benchmark (`docs/bench/v2.7.4_unreal_rtx5080.txt`).
- **v2.7.3 (2026-12-19): the browser build becomes the plain-colour viewer; the engine goes to an Unreal trial** (the user: v2.7's goal is a modern engine's real-time light at
  120 fps, §7 item 0; "Start v2.7.3").  Tag `v2.7.2` pushed first (the full lit build).  Removed: `src/light/`, the materials, textures, scans loader, lit mesher, the sun's cascades,
  TAA, exposure, the lab, `qa/compare.py`, the light checks.  The menu: Options = Layers / Audio / Controls (with the display rows); Explore opens the plain-colour view; the loading
  screen shows again while the site loads (a comment had swallowed it).  `?hide=` hides the meshes too.  Measured on the RTX 5080: file 32.0 -> 14.1 MB; load ~27 s -> 7 s; JS heap 4.8 GB
  -> 1.2 GB; GPU memory 2.4 GB -> 0.27 GB (geometry only); every benchmark stop 165 fps uncapped (the display's rate), 1.1 - 3.0 ms of CPU and 0.05 - 0.28 ms of GPU a frame (v2.7.2, capped at 60: 23 - 41
  fps at the heaviest stops).  `PROCESS.md` §3a (the three places work happens), `docs/rendering_plan.md` (v2.7's goals), CLAUDE.md, RULES 51 / 105 noted.
  Checks: offline 10 / 10; browser QA 15 / 15 on the card (WebGPU and WebGL2); the benchmark capped and uncapped (`docs/bench/v2.7.3_rtx5080*.txt`).
- **v2.7.2 (2026-12-19): the light fills in and settles** (the user: "go on with v2.7.2").  `GpuLight`: batches sized by their measured GPU time to `lightBudget`, 3 in flight (slots with
  their own timestamp queries), never past the atlas's end; sent after the frame's drawing.  `CapSchedule`: the long average opens on the measured change (the resolve's per-block sums of each
  texel's relative change, `resolveTexel` + a workgroup reduction; `resolveCpu` the same), not after 6 sweeps; its phase and change in the HUD.  QA: `__WTC.hold` (the light held while
  views are taken), `qa/compare.py` (before / after, drawn frames), `open_build(page=)`.  Measured: first sweep 124 s -> ~2 s after ready, settled in 44 s (never before); 10 - 53 M
  texels/s; the residual-light check 0.0000012 fc.  A bug of the round's own, found before delivery: a 9th storage buffer passed WebGPU's default 8 (the block sums went into `irr`'s tail).
  Checks: offline 19 / 19; quick QA 19 / 19 on the card; the benchmark with the light working and settled; the before / after sheets (`qa/out/compare/`, not committed).
- **v2.7.1 (2026-12-19): the engine measures itself** (rendering standard §10; the user's computer, RTX 5080).  The light's trace and resolve passes timed on the GPU (timestamp
  queries, `GpuLight.ts`); `LightRate` (texels / s, the last sweep's length, the first sweep's time); the frame's CPU split into draw / light / walk / meter (`Diag.time`, `Diag.part`); a
  memory line (JS heap after each loading step, the GPU's light / geometry / texture bytes); all of it in the HUD and the benchmark (new columns; light and memory in its header);
  `qa/bench.py` (the benchmark in a visible Chrome window, reports to `docs/bench/`), `tools/serve.mjs` + `.claude/launch.json`.  Nothing drawn or traced changed.  Checks: offline
  19 / 19; quick QA 19 / 19 on the card (233 s; v2.6.9's run had failed the residual-light check: unreliable, §7 item 0); the benchmark run on the card.

## §8, the log of v2.7.11 - v2.7.15

- **v2.7.15 (2026-12-20): the menus' sounds alone.**  The user, having heard v2.7.14: "the sounds are all terrible lol... you can scrap player sounds for now, just leave the gui
  stuff."  Out: the steps, jumps and landings on every ground, the ladders' rungs, the trench covers, the wind, streets, birds and echo (228 of 230 files; `WTCAmbience`, `foley.ts`),
  and the viewer's metal steps (v2.6.9), the same takes.  Kept: the menus' tick and click, the volumes for sounds to come, what the feet are on (`GetUnderfoot`, which the walk test reads
  now in place of the steps heard).  `build_audio.py` now removes a dropped
  sound's file itself (Unreal's `delete_asset` said yes and left it on disk, to be cooked).  Checks: the speakers' 2 / 2 in the packaged game (the click -10 dB, the tick -17; the menu, B6, walking,
  sprinting, a jump: digital silence), walk 62 / 62, menu 71 / 71, browser QA 15 / 15; 721 MB; **257 – 303 fps** at Epic, v2.7.13's code the same evening 258 – 304
  (`docs/bench/v2.7.15_standalone_rtx5080.txt`: 9% under v2.7.13's own record, the desktop's doing; compare runs of one sitting).
- **v2.7.14 (2026-12-20): the user's walk, part 3: the sound (all but the menus' out in v2.7.15).**  *The silent menu:* `run.py sound` (new: the packaged game plays every sound in turn, `-wtcsound` in `WTCBench`, and
  Windows' own level meter of its audio session is read from outside, `scripts/meter.ps1`) found the sounds coming out when called and nothing when the pointer itself moved on to a
  button and pressed it: Unreal 5.9's `SButton` applies its style again at the end of its construction and the sounds given to it go; `SVoicedButton` (`WTCMenu.cpp`) sets them after.
  The tick and the click also louder (peaks 0.18 -> 0.32, 0.45 -> 0.68).  *The sounds* (`tools/unreal/foley.ts`, `sounds.ts`; 230 files listed in `sounds.json`, which
  `build_audio.py` now reads; `node tools/unreal/export.mjs sounds` makes them alone, 7 s): concrete, stone, gravel, soil, wood, tile, and the metal's five (`metalStep`, its walk
  the viewer's own takes, unchanged), each walking (4 takes), running (4), crouched (3), jumping (2), landing (2), left foot and right in turn; matched by loudness as the ear weighs it
  (A-weighted, the loudest 1/8 s: concrete -29 dBA, tile -27.5, gravel -26.5, soil -33, the grating -20; running +5, crouched -8, the jump -3, a landing +8.5); the echo apart from
  the step (a fixed one was baked in, outdoors too); a cover lifted, set down, back on its gaskets.  *The atmosphere* (`WTCAmbience`, new): the wind (47 s), the streets (61 s) and a
  closed space's air (37 s) as loops without a seam, car horns, a truck, a ship on the river, sparrows and gulls now and then from their own directions; 48 rays from the ears, 4 a
  frame, tell how open the place is (1.00 over the site, 0.05 on B6, 0.00 in the foundation pit), which sets how loud and bright the outside is and how much echo a step has: no
  marking by hand, the levels to come are heard at once.  `wtc.Atmosphere 0` turns it off.  Checks: the walk test 70 / 70, menu 73 / 73, the speakers' check 6 / 6 in the packaged game (peaks at 80 x 80: the click -10 dB, the tick -17, concrete -15, sprinting -11, the air -24 at the menu, -30 on B6),
  browser QA 15 / 15; the packaged game 729 MB (721).  Its benchmark was not clean (another game on the card); v2.7.15's is
  (`docs/bench/v2.7.14_standalone_rtx5080.txt`).
- **v2.7.13 (2026-12-20): the user's walk, part 2: the trench covers.**  `tools/unreal/export.ts`: each of the 66 cover plates (tag `arch:fdn:cover:plate`) a mesh by itself, centred
  on the plate (`architectural__checker_plate__cover_NN`; `site.json` `covers`), so the layers, the plain view and the steps' sound take it as any other piece; `build_site.py`
  places them as `AWTCCover` (new: `WTCCover.h/.cpp`): looked at within 7 ft, E or a click lifts it (1.5 s: up 1.1 ft, across, down); its place is found then: beside the
  trench, the side away from the body first, a level floor under nine points of it, the way over and the place clear of every post, curb, other cover and the body; refused with
  the reason under the crosshair (stood on; the body in the opening; no clear floor).  `WTCCharacter`: the body stands on an edge only with its middle within 0.4 ft of it
  (`PerchRadiusThreshold`; Unreal's default held it by its rim, so it walked across the open trench, 1'-11" clear, as if it were shut).  `DefaultEngine.ini`: the ray-tracing
  geometry pool 800 MB (Unreal's 400 warned on screen in the developer builds since the exact meshes; no difference in five benchmark runs).  Checks: the walk test 62 / 62 (new: every
  cover has a place; lifted, open, walked into, not shut over the body, jumped out of, put back exactly, not lifted from under the body, walked across; all 66 aside at once),
  menu 73 / 73, browser QA 15 / 15, the packaged game 274 – 335 fps at Epic at 1600 x 900 (as v2.7.12 within the runs' noise), 164 – 204 fps maximised at 2560 x 1417
  (`docs/bench/v2.7.13_standalone_rtx5080.txt`).
- **v2.7.12 (2026-12-20): the user's walk, part 1: the grating, the pits, the railing.**  The user walked the packaged game and sent six things to do before B1 (their words in §7
  item 0) and five pictures.  *The grating:* `scripts/build_site.py`: Nanite's fallback mesh exact (`fallback_relative_error` 0); before, traces under the grating found no floor at
  81% of 10,201 points and every hit tilted; now each hit on a bar level at El 274.0 (80% fall between the bars, as they should).  The build 2 – 8 min (the first with the exact
  meshes 8, the engine's cache after).  *The pits:* the new `look` command (`scripts/look.py`; `GetExposure` on the controller, read off the view by a scene view
  extension in `WTCSite`): the pit measured 0.03 – 0.09 cd/m2 with the fog, 0.001 – 0.005 without it, B6 7.0 and 4.2: the haze is given a start 100 m from the eye and the eye a
  floor, EV100 0 (`WTCSite::ApplyAirAndEye`); the levels, the grating and outdoors above the floor, unchanged.  *The model (both towers' builders, the browser viewer too):*
  `foundations.ts` the B6 slab over Tower A's pit walls and 703's casing to the inside faces, the 4" x 4" corner whole in it; `data/tower_a/b5_concrete.json` the west strip's rail
  round its north end (A-A-9 at 11.7 px/ft: across the end, the notch, back to the west wall; posts on the slab at El 250.5).  Checks: the walk test 50 / 50 (new: standing still
  on the bars at three spots, walking across them, beyond each steep stair's head), the menu test 73 / 73, browser QA 15 / 15, the packaged game's smoke check and benchmark:
  279 – 327 fps at Epic (v2.7.11: 275 – 320), GPU 2.6 – 3.1 ms, GPU memory 4.11 – 4.14 GB (3.75 – 3.78), RAM 2.00 – 2.06 GB, peak 2.7 (1.77 – 1.82, 1.9), 721 MB on disk (647)
  (`docs/bench/v2.7.12_standalone_rtx5080.txt`).
- **v2.7.11 (2026-12-20): the standalone game, measured; v2.7 closed** (the user: "go ahead").  `unreal/WTC1/Source/WTC1`: `WTCBench` (new: the packaged game's own
  benchmark and smoke check, `-wtcbench` / `-wtcsmoke`; `AWTCStops`, the stops in the map), `WTCAudio` (`CountSounds`, `CountClasses`), `WTC1.Build.cs` (RenderCore);
  `unreal/run.py` (`package`: BuildCookRun, Shipping without its symbol file, or `--development`; `standalone`: the packaged game or the editor's build run with its own
  benchmark, GPU memory from Windows' counter, the same table as `bench`); `scripts/build_ways.py` (the stops and the spawn as `AWTCStops`); `unreal/README.md`;
  `.gitignore` (`unreal/build/`).  `docs/bench/v2.7.11_standalone_rtx5080.txt` / `.json`.  The wrap-up: `CHANGES.md` v2.7; §7 item 0 and v2.7.1 – v2.7.10's log moved word for
  word to `docs/history/handoff_v2.7.md`, v2.6.9's to `handoff_v2.6.md`.  Found on the way: the editor's build in `-game` carries 2.3 GB of RAM and 2 ms of render
  thread a frame that the packaged Shipping game does not (the packaged Development build keeps the render thread's cost: Unreal's checks and stats); the in-game
  benchmark in the editor's build gives bench.py's numbers (229 – 238 fps, the atlas 65.9% at the spawn), so the two agree.  Checks: compiled clean; the Shipping smoke
  check (the menu, Explore, a walk, the plain view; 496 pieces, the ways, 22 sounds cooked); six benchmark runs; the walk test 41 / 41 and the menu test 73 / 73 (the editor's build, after the change); browser QA.
