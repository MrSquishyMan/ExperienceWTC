# Rendering plan (against docs/rendering_standard.md)

Written 2026-12-10 (v2.0.27) after the user's brief. The brief's order of work: profiling, eliminating needless work, architecture,
lighting correctness, materials, shadows, image reconstruction, environment. Each step is validated (measured on the user's
machine with the benchmark, compared by screenshots from the same camera stops) before the next is built on it.

## Where the engine stands (v2.0.27)

Done in v2.0.26–27 (measured only in headless QA so far; the user's M5 Pro numbers are the baseline still to take):
- measurement: frame-time distribution, CPU per frame, GPU per drawn frame (timestamp queries), draw calls, triangles, idle
  share, shadow cascades redrawn per second, load phases (cold / cached), light settle time; the benchmark (B): six fixed stops,
  held (stationary) and travelled (moving), reported as text and JSON;
- needless work removed: the light engine rests once settled and wakes on a change; frame cap (default 60); no frame drawn when
  nothing changed; nothing while hidden or unfocused; shadow cascades kept until the view moves or turns enough; textures cached
  in the browser;
- architecture, first part: 48 ft blocks per layer and material (culling for the view and for each shadow cascade), small plates
  drawn within a distance; temporal AA with upscaling (TAAU).

## Causes of what still looks wrong (from the code, to be confirmed by measurement)

Lighting blotches. (1) The traced light is a per-texel running mean of one sample per sweep; after any change each texel keeps
only its newest sample for 6 sweeps (`CapSchedule`), so the first seconds are single-sample noise; (2) there is no spatial
denoising of the direct sky term or the first bounce, only a small Gaussian on the bounce gather; (3) settling is decided by a
sweep count, not by the measured variance of the result, so "settled" can still be grainy (the brief: a converged solution is not
necessarily a good one); (4) charts are capped at 1024 texels, so long faces (slurry wall, ground) get coarser texels than the
setting; (5) light can cross chart edges through the dilation.

Synthetic materials. The procedural generators add variation at every scale (fbm noise, worley cells, streaks, blooms) without
physical measurement of the real surface's statistics; the base colours are estimates; every surface is a dielectric with F0 0.04
and a roughness that wanders; there is no anisotropy, no clear-coat for paint, no metal (aluminium facade, galvanising) yet.

Reflections. The only environment a surface reflects is the sky (occluded by a lightmap ratio): steel and concrete never reflect
their surroundings, which is a large part of why they read as plastic.

Shadows. Cascaded maps with a fixed PCF radius: no penumbra that widens with distance from the caster (the sun's 0.53 degree
disc), no contact shadows for the small gaps between plates; cascade fitting is stable for still views (kept), but the bias is a
single value.

Environment. A physical sky model for the sun and sky radiance, AgX tone mapping, an averaging auto-exposure; no aerial perspective
(the distant city and far tower faces are as contrasty as near ones), exposure not expressed as a camera (EV100).

## The plan, in the brief's order

1. Baseline (the user): run B on the M5 Pro at High and at Battery; keep the report. Every later step is compared to it.
2. Needless work (remaining): the light engine's GPU time per batch measured with timestamp queries; a power budget mode that
   lowers the batch size when the frame budget is tight; shader warm-up cached by the browser's pipeline cache (already per page).
3. Architecture: a hierarchy over the 48 ft blocks (a BVH of blocks) with per-block simplified representations chosen by
   screen-space error (far blocks: plates merged into their envelopes, small members dropped; the source geometry untouched);
   GPU instancing for repeated members (bolts, splice plates, the typical floor panels when they come); occlusion culling from
   the previous frame's depth for the core and floor plates; GPU-compressed textures (KTX2 / Basis) if the delivery format allows
   (see the questions); a memory budget with mip residency.
4. Lighting correctness (v2.0.32 did the first part: a filter that widens to 9 x 9 while a texel has few samples, edge-stopped by
   the expected noise; the sun's direction kept out of the drawn dominant direction at the source; covered texel centres resampled
   at a free point): settle on measured variance (per chart region) rather than a sweep count; an edge-aware denoiser on the
   lightmap in chart space guided by position and normal (a-trous, a few passes, run once when settled, not per frame); charts
   split so no face is coarser than the setting; chart padding that stops leaks; the cached lightmap kept between visits
   (versioned by the level's geometry hash) if the size allows.
5. Materials (v2.0.37 did the first part: the site's four surfaces from Poly Haven scans, at real size and calibrated albedo,
   HANDOFF §6x): re-authored one by one from measured values (base colour in linear reflectance, roughness, F0 / metalness),
   variation limited to what the real surface shows at each scale; photographic or scanned references where procedural noise
   cannot reproduce the surface (see the questions); metals (aluminium facade, galvanised steel) and paint with a clear-coat lobe.
6. Shadows: penumbra from the sun's angular size (PCSS-style blocker search on the near cascades), screen-space contact shadows
   for the small gaps, per-cascade bias scaled to texel size, cascade blending kept.
7. Reconstruction: the TAAU's history rejection checked on thin plates in motion (the benchmark's moving phases); specular
   anti-aliasing (roughness widened by normal-map variance); anisotropic filtering at 16x (set); mip generation for every texture.
8. Environment: local reflection probes (cube maps baked from the settled scene at a grid of points, re-baked only when the light
   changes) so steel and concrete reflect their surroundings; aerial perspective from the sky model; exposure as a camera (EV100)
   with a histogram meter.

Each step ends with: the benchmark on the same stops, before/after screenshots at those stops, QA green, HANDOFF updated.

## The user's decisions (2026-12-10)

1. **Scanned / photographic CC0 materials may be used** (Poly Haven, ambientCG). The sandbox reaches them once the user allows the
   hosts in claude.ai (Settings > Capabilities > allowed domains): api.polyhaven.com, dl.polyhaven.org, ambientcg.com and its
   download CDN (acg-download.struffelproductions.com; the proxy names the exact host if another is needed). Files are fetched once,
   reduced to what each material needs, committed under `assets/` with their source and licence noted (CC0; Poly Haven's API terms
   ask a "Powered by Poly Haven" credit for software built on the live API: credited in the docs and the Options).
2. **The single HTML file goes** when the work needs it (streaming, GPU-compressed textures, persistent caches): the build becomes a
   folder (index.html + assets) served from GitHub Pages (the user enables Pages on the repo, or it is set from here if allowed); a
   folder cannot load its assets from a downloaded file (file:// blocks them), so it is opened by its URL.

## v2.2.11: the light toward "instant" (the user: no baking)
Done: the fixtures' unshadowed direct light exact per texel (Lambert's polygon formula; shadows sampled, Heitz et al. 2018 ratio
estimator), sweeps coarse to fine (16 steps, 4 x 4 then 2 x 2 tiles filled from their traced texel), each step's 48 ft blocks nearest
the viewer first, a change clears the sums and restarts coarse.  GPU = CPU kernels agree (QA), the closed room's energy exact.
Next, by the benchmark: frustum before distance, an edge-aware variance-guided denoiser for sky / bounce, settling on variance,
and (if fixture switching must land in the very frame) fixtures drawn by the renderer with cached shadow maps (HANDOFF §7 item 4).
v2.2.12: the coarse-to-fine, nearest-first order reverted (worse on the user's GPU: the first sweep's lattice); the exact fixture light
kept.  The next attempt at "instant" starts from the user's measurements (B, time to settle), and is checked on site views first.

## v2.7 (2026-12-19): the user's goals, and the engine moves to an Unreal trial
The user's goal for v2.7: the look and feel of a modern engine ("as if I were running Unreal engine": Minecraft with shaders, Satisfactory, Ark, named as examples of a
quality bar, not as the look), light and shadows that update in real time like real life (the traced light's ~45 s to fill in was "just so disconnecting"), culling and occlusion,
high-poly geometry and smooth textures, **120 fps as the baseline**, and hardware and memory kept to what each preset needs.  Agreed: real photographs stay the yardstick for how it
looks (this standard), the games for how it responds and runs; 120 fps on the user's RTX 5080 at High, the lower presets 60 on the MacBook.
Measured first (v2.7.1 – v2.7.2, `docs/bench/`): the GPU idled 90% of each frame; the frame was the CPU's draw calls (about 16 us each through three.js) and a 7 - 9 ms exposure
meter; the traced light, once made to fill in (v2.7.2: first sweep 124 s -> 2 s, settled in 44 s), showed the 18.8" atlas's blotches; light preparation and geometry held 4.8 GB of the
page's memory.  The plan to fix it in the browser (batched and GPU-driven drawing, fixtures as real-time lights with cached shadow maps, probe GI replacing the lightmap) was a
hand-built copy of what Unreal Engine 5 ships (Lumen, Nanite, virtual shadow maps, MegaLights, World Partition).  So: **v2.7.3** turned the browser build into the plain-colour viewer
(for checking the structure from anywhere; the lit renderer at the tag `v2.7.2`), and **v2.7.4 is the Unreal trial**: the world model exported and imported by script, the six
stops measured and pictured beside v2.7.2.  If the user takes Unreal, this plan's steps 3 - 8 are redone there, against the same standard and the same benchmark discipline.

## v2.7.4 (2026-12-19): the Unreal trial, measured
Unreal Engine 5.9 on the RTX 5080, the site from the world model with nothing done by hand (`unreal/README.md`): 4.00 M triangles, Nanite on all of them; the sun of
2001-09-11 08:00 in lux, sky atmosphere, a real-time sky light, fog; Lumen with hardware ray tracing, virtual shadow maps; no baked light.  The six stops in the game window at
1600 x 900 (`docs/bench/v2.7.4_unreal_rtx5080.txt`): 183 - 199 fps, p99 7.4 - 8.2 ms; the sun turning every frame for 6 s: 187 fps, p99 8.0 ms; the shadows moved within 0.25 s of
turning the sun 40 deg.  The GPU needs ~3 ms of each frame; the limit is the render thread of the editor's build run as a game (~5.3 ms).  Memory in that uncooked build: 4.1 GB in
use, 3.6 GB on the GPU.  Against this standard: the sun, sky and shadows are physical and immediate (the user's "instant"); what is not there yet is the surfaces (flat colours,
the scans not applied), the fixtures, the surroundings at the horizon (Unreal's planet shows as a blue "sea" past the site), and the steel's shaded sides read dark (to be checked
against photographs, with the exposure).  If the user takes Unreal, steps 3 - 8 continue there: materials from the scans (world-aligned, their measured albedo), fixtures as
RectLights in lumens, then the presets and memory with a packaged build, each measured before and after.

## v2.7.5 (2026-12-19): Unreal is the engine; the scans
The user chose Unreal ("Move to Unreal").  The scans are on every scanned material with their real repeat sizes, measured albedo, relief and roughness (v2.7.2's values),
at no measurable cost (GPU +0.1 ms; 178 - 199 fps; memory unchanged).  Two faults the light showed at once: a 1.3 m repeat reads as a grid under a low sun (now: a turned
second layer blended in patches, and large-scale variation), and the terrain's 0.145 ft steps every 10 ft each cast a shadow line (now: the surface on the continuous
grade in the export).  Next by this plan: the materials still flat (paint, mill scale, enamel, plywood, checker plate, doors) from v2.7.2's generators or scans; the
exposure and the steel's shaded sides against photographs; fixtures as RectLights when the site has them; presets and memory with a packaged build.

## v2.7.8 (2026-12-20): the presets, and Lumen's surface cache measured
The Graphics settings are Unreal's quality groups, with the standard's §9 applied where Unreal's own Low breaks it: Low turned off the bounced light (the sky's light at 80%
everywhere instead, so the basements lit as if open) and every shadow; here Low keeps both (`unreal/WTC1/Config/DefaultScalability.ini`), and the presets' pictures at the
benchmark's stops show the same place at each level.  Lumen's surface cache (the store of lit surfaces it traces against) was measured at every stop and at the walk's spawn:
the spawn on B6 among the columns wants 16.7 M texels, more than Epic's 4096 atlas holds (26 resolution levels dropped) or High's 3584 (225); Epic now has 5120 (+235 MB, no
measurable time), High 4096 at 80% density; Low and Medium hold it at half density.  Presets at 1600 x 900 (`docs/bench/v2.7.8_presets_rtx5080.txt`): GPU 1.3 – 1.5 ms and
2.1 GB at Low to 2.8 – 3.4 ms and 3.9 GB at Epic; the frame there is the render thread's (~4 ms in the editor's build), so the presets' frame rates differ less than their GPU
times.  Default frame-rate limit 60 (§8).  Next by this plan: the presets on a lower machine and in a packaged build (v2.7.11), the materials still flat, the fixtures.

## v2.7.9 (2026-12-20): the plain-colour view in Unreal, measured
The browser viewer's plain-colour view (flat colours by what each piece is, outlines drawn, no light) is a View setting in Unreal: the colours come with the meshes
(each vertex carries its face's plain colour from the export), the view swaps every piece's material for an unlit one, draws the outlines in post-processing before TSR
and holds the exposure; no light is computed meanwhile (sun, sky light, sky, fog and Lumen off).  At Epic, 1600 x 900: 335 – 420 fps, GPU 1.2 – 1.4 ms, 2.8 GB (lit:
218 – 242 fps, 2.8 – 3.5 ms, 3.9 GB); the colours on the meshes cost nothing measurable in the lit view (rebuilt without them: the same).  The lit frame measured ~0.15 ms
of CPU more than in v2.7.8's runs with or without this round's changes: the machine's state between sessions (`docs/bench/v2.7.9_cpu_check_rtx5080.txt`).

## v2.7.10 (2026-12-20): nothing drawn changed; the benchmark again
The round added the walk's interactions (ladders, steep stairs, doors, footsteps); nothing drawn changed.  At Epic, 1600 x 900: 227 – 251 fps, GPU 2.8 – 3.4 ms,
3.9 GB (`docs/bench/v2.7.10_unreal_rtx5080.txt`): v2.7.8's numbers again, which bears out v2.7.9's finding that its ~4% lower frame was the machine's state.  Seen in
the walk test's pictures: a black-painted ladder in direct light reads pale grey against a shaded ceiling; its material is right (base 0.039, rough 0.85), so it is
the light, not a fault; worth a look with the user when the light is reviewed (HANDOFF §7: which lighting faults the user sees).

## v2.7.11 (2026-12-20): the packaged game measured; v2.7's goal met
Nothing drawn changed.  The standalone (packaged, Shipping) game with its own benchmark, the same plan as before, at 1600 x 900
(`docs/bench/v2.7.11_standalone_rtx5080.txt`): at Epic 275 – 320 fps, the worst 1% of frames under 4.6 ms, GPU 2.6 – 3.1 ms, the render thread 2.0 ms (the
editor's build: 4.1 ms, which held every earlier benchmark to about 230 – 250 fps); 1.8 GB of RAM (the editor's build 4.1), 3.8 GB of GPU memory.  The frame is
now set by the GPU, so the presets change it: High 351 – 390 fps (2.9 GB of GPU memory), Medium 426 – 446 (2.3), Low 428 – 450 (2.1; Low and Medium meet at the
frame's fixed cost).  The sun turning every frame: 277 fps.  The rendering standard's 120 fps at High is met with room at every stop and in every move.  The
same pictures as the editor's build: the packaged game draws the same.  Open for the light (HANDOFF §7 item 0): the fixtures as lights in lumens, the user's own
list of lighting faults, the lowest machine.

## v2.7.12: the fog in closed spaces, the eye, the exact fallback meshes (measured)

- Unreal lights the exponential height fog with the whole sky, unshaded.  In the foundation pit off FE50 the scene's average luminance was 0.03 – 0.09 cd/m2 with it and
  0.001 – 0.005 without; at the B6 spawn 7.0 – 7.2 and 4.2.  The fog begins 100 m from the eye now (`wtc.FogStartM`): in that length the morning's air (a visual range of
  tens of miles) is too thin to see.  When haze inside a space is wanted, volumetric fog (shadowed) is the way, not this.
- The eye adapts no darker than EV100 0 (`wtc.ExposureMinEV100`): the pupil and the fast adaptation of seconds; dark adaptation (minutes) is not modelled.  Every level
  built so far sits above it (0.75 – 6.9); only the closed pits lie below.
- Nanite's fallback meshes exact (3.83 M triangles): what Lumen's hardware rays hit is the steel itself.  +360 MB of GPU memory, +230 MB of RAM, no frame time.

## v2.8.9: the time of day (measured)

- **The clock** (`WTCClock`): the sun by NOAA's formula, as the viewer has it (within 0.0005 deg at ten hours); 11 September 2001: up at 6:35, 53.6 deg at 12:50, down at 7:10 PM EDT.
- **The sun's strength and colour.**  Unreal's sky atmosphere takes the sun as it is *outside* the air and dims and reddens it itself.  Since v2.7.5 it had been given the light at the ground at 8:00
  (59,151 lux: the air taken off twice), and in pale blue instead of pale orange (`unreal.Color` takes blue first): 205 227 255.  Now 127,500 lux at 5,800 K at every hour.  At 8:00 the pit
  edge's average went from 370 to 906 cd/m2 (the exposure follows), the sunlit ground a little warmer.
- **Ozone.**  Unreal's own absorbs red as it is at 680 nm; a screen's red is about 612 nm, by the peak (602 nm): its dusk was violet and pink.  With the measured absorption at 612 / 549 / 464 nm
  (4.5 / 3.3 / 0.35 x 10^-21 cm2, the same 320 Dobson units) it is blue.
- **The night** (ASSUMED, `wtc.NightGlow` 0.06 cd/m2 at the horizon, a third overhead; `wtc.NightCity` 8: what the city around, not built, adds): the city's glow in the air, as the fog's
  second layer (it halves every 10 km up).  The site's average at 11 PM 0.027 cd/m2, a hundred-thousandth of noon's 3,530.  No moon, stars or lamps: closed spaces are black.
- **The eye by night:** 1.5 stops dimmer than its adaptation alone (`wtc.DuskEV`; dim light is seen as dim), reaching 1.5 stops further down (`wtc.NightAdaptEV`); both come on from sunset to 8 deg under.
- **Turning the time:** Lumen keeps lit surfaces for seconds; after a jump from day to night the day's light, a hundred thousand times the night's, stayed in patches for over 10 s.  While the time is
  turned and 3 s after, all of it is renewed every frame (`r.LumenScene.Lighting.ForceLightingUpdate`) and the exposure is put in place at once; on the pause menu the renderer is told the view may
  change (paused, it keeps nothing it gathers).  3 s after a jump from noon to 11 PM the light is within 0.1% of its value at 12 s.

## v2.10.7: the glare in the basements (measured)

- Pictures at 1600 x 900 from deep inside, before and after: share of pure white and the picture's mean (0 - 255).  B3 at 8:30: 5.5 % and 196 -> 1.1 % and 131;
  B4 at 8:30: 3.1 % and 174 -> 1.7 % and 135; B2 at 13:00: 4.6 % and 165 -> 0.6 % and 141; B5 at 17:00: 0.4 % and 149 -> 0.3 % and 132.
- Two causes.  *Bloom*: Unreal spreads the light of the picture by its intensity, 0.675; an opening a thousand times brighter than the room then covers it.  The light scattered in the eye is a few hundredths: `wtc.Glow` 0.07.
  *One exposure for the whole picture*: the eye adapts locally; Unreal's local exposure keeps half the contrast of the large bright areas (`wtc.LocalBright` 0.5) and three quarters of the dark ones' (`wtc.LocalDark` 0.75), fading to none by night.
- Lens flares are held at 0: an eye has none.  The meter, its limits and the night are as they were (`wtc.ExposureMinEV100`, `wtc.DuskEV`).  From the air and on the open floor the exposure is the same to 0.01 EV.  The values are chosen by eye: ASSUMED.  Cost: GPU time a frame the same within 0.1 ms at the six stops (docs/bench/v2.10.7_glare.txt).

## v2.10.9: the concrete and the red steel, from the user's textures

- **The steel's red is shop primer, not rust.**  The steel's median colour in six photographs of the towers going up: green 0.30 - 0.51 and blue 0.18 - 0.41 of the red (linear).  The primer up to v2.10.8 was 0.18 and 0.11: too saturated.
  Now 0.29 and 0.17 (0.125, 0.036, 0.021), the photographs' haze making theirs paler.  At 0.155, 0.048, 0.034 it turned pink under the open sky: the hue was right, the paint too bright.
- 0.6 % of the surface rusted through, 6 % in the worn patches; paint, rust and mill scale are dielectrics, so no metalness.  Bare and rusted bands at the splices, as some photographs have them, are not built.
- The concrete's reflectance 0.33 (grey concrete some years old: 0.25 - 0.4).  The shader takes as many samples as before; only the second layer may now be another texture.

## v2.10.11: the blotches in the bounced light (measured)

- The user: "im beginning to notice some splotching around me".  `python unreal/run.py steady` (new) puts it in numbers, over squares of 20 pixels (95th percentile): how much the light swims with nothing moving, and how far it is
  off the settled light 0 - 128 frames after a walk with a quarter turn.  All the figures: `docs/bench/v2.10.11_steady_rtx5080.txt`.
- Two causes.  *Whole shaded beams pulsed on Floor 2, standing still:* Lumen keeps the light of a mesh on at most 12 flat cards; ours are merged blocks of steel 96 ft wide, which 12 cards cannot hold.  Now the light is worked out where the ray lands
  (`LightingMode 1`, hard-edged shadow rays).  *Wide patches after a turn, in the basements:* the store of distant light was renewed too slowly: 600 probes a frame instead of 150 (High 300 instead of 100); and a probe every 8 pixels instead of 16 at Epic.
- Epic, before -> now: standing, Floor 2's core 3.2 % -> 0.4 %, B2's 0.8 -> 0.5, B6 1.9 -> 0.7; a quarter of a second after a walk (32 frames), Floor 2 2.9 -> 1.2, B2 5.2 -> 3.5, B6 5.6 -> 2.6.  The mean level of the light is the same: nothing looks brighter or darker.
  High: Floor 2 1.2 -> 1.0 standing, 3.9 -> 2.0 after a walk.  Low and Medium as they were.
- Tried and left: more frames averaged (30: steadier standing, trails longer after a turn), the scene's light renewed faster (no gain), probes of 16 x 16 rays (a little steadier, 6 ms more a frame).
- Cost: 7.9 -> 10.6 ms a frame at Epic and 6.3 -> 6.8 at High, 1600 x 900, **with the user's own game running on the same card**: only the difference counts.  By itself on the card (docs/bench/v2.10.11_unreal_rtx5080.txt), the six stops: 220 - 244 -> 168 - 213 fps at
  1600 x 900; 143 - 186 -> 101 - 125 at 2560 x 1440 (109 - 124 on the ground and inside, 101 from the air).  So at 1440p Epic is a little under the 120 fps goal in places; High takes about 4 ms of the card's time a frame there (87 % resolution; read under a 60 fps limit).
- The red text on the screen (RAY TRACING GEOMETRY - ALWAYS RESIDENT MEMORY EXCEEDS 20% OF THE BUDGET) was no fault in the picture: every mesh here is kept in memory on purpose, 234 MB.  Its limit is 75 % of a pool of 1600 MB now; going over the pool still warns.

## v2.14.10: the eye in the dark

- The user: "the dark areas are able to get far brighter than human eyes would naturally adjust to".  Unreal's automatic exposure brings the average of every picture to the same grey, as a camera does; an eye sees a dim place dim even when it has adapted.
- The grey a scene's average is shown as now follows its luminance L (cd/m2): 1.03 - 2 / (2 + log10(L + 1)) (Krawczyk, Myszkowski, Seidel 2005, "Perceptual effects in real-time tone mapping"), taken against its value at 1,000 cd/m2, so that the open day stays as it was.
  In stops: 170 cd/m2 -0.2; 3 cd/m2 -1.3; 0.6 cd/m2 -2.4; 0.03 cd/m2 -4.1.  `wtc.Dimness` (1; 0 is the old way), put into `AutoExposureBiasCurve` in code (`WTCSite`).
- With it the constant for the night (`wtc.DuskEV`, 1.5) is not needed: 0.  The night's floor is 3 stops under the day's (`wtc.NightAdaptEV`; 1.5 before).  By 23:00 the site is 1.4 stops darker than it was, its outline still told from the sky.
- The large dark areas keep all their contrast (`wtc.LocalDark` 1; 0.75 before).  Speeds: 3 stops a second into the light, 0.6 into the dark (`wtc.EyeToLight`, `wtc.EyeToDark`; ASSUMED: some fifteen seconds from the street into a basement).  The half hour of true dark adaptation is not modelled.
- Seen side by side at 8:00: B6, B2, B3, B5, under Floor 7, the pit under FE 50 (0.005 cd/m2: black, the flashlight shows it), outside at 8:00, 19:30 and 23:00.

## v2.19.9: the blotches again, and the "leak" (measured)

- The user (item 7): "light leakage through the perimeter wall of Tower 1 into the mechanical room AND some of the randomized blotchy flickers are returning".  All the figures: `docs/bench/v2.19.9_steady_rtx5080.txt` (three places on B4, one on B6; Epic, 1600 x 900).
- *The blotches:* the store Lumen keeps the lit surfaces in was full, the site having grown: 30.5 M texels wanted on B4 and 27.4 M on B6, room for 26 M.  Walking about, it dropped 556 - 887 levels of detail and took them up again.
  Now 6144 at Epic (5120 at High, not measured by itself): none dropped; what comes into view is drawn into it four times as fast.  B4 by the north wall, off the settled light a second and a bit after a walk (64 frames): 4.1 - 5.1 % -> 3.5 - 3.6 %; standing 1.0 - 1.55 -> 0.96 - 0.98 %.
  B4's other place and B6: no worse, within what two runs of the same setting differ by.  Cost: 0 - 0.3 ms a frame.
- **Not cured:** the first moments after a quick turn (9 - 11 % off, 5 - 7 % after 16 frames) are as they were.
- Tried and left: lights worked out at the ray's end (no steadier, twice the time a frame), a longer mean (worse after a turn), 8192 (slower to settle), the distant light renewed faster still (no gain).
- *The light through the wall:* the perimeter wall itself is shut but for hairlines (`tools/plans/leak_check.ts` sends rays through the built site).  The daylight comes down through B4's floor openings along the perimeter, B4 having no shaft walls yet: open for the user (A-A-8's shaft walls now, or with B4's architecture).
