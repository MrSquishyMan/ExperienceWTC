# The traced light engine, v2.0.1 – v2.7.2 (moved out of HANDOFF.md in v2.7.3)

v2.7.3 turned the browser build into the plain-colour viewer and the engine moved to the Unreal trial (HANDOFF §7 item 0).  The traced light engine,
its materials and its lit view are in git at the tag **`v2.7.2`** (`git checkout v2.7.2 -- src/light src/render ...` brings them back).  Below, word for word:
HANDOFF §3's notes on the engine and §7 item 0's measurements as they stood at v2.7.2.

### The light engine (what to know before touching it)
- **Sources:** only emitters (fixtures' luminous faces, in lumens, on circuits), the **sun** (NOAA position for 2001-09-11 08:00 EDT, clear-sky extinction) and the **sky** (Preetham, turbidity 2). Nothing else adds light: no ambient, no fill, no emissive "glow" except a lens showing the very luminance it emits.
- **Where light is stored:** a lightmap atlas. Every built face of every opaque solid has a chart (default texel 3" on the GPU, 6" on the CPU; terrain coarser), plus a dominant-direction map that lets the normal maps respond to the traced light. Moving solids (doors) have charts too, re-traced where they stand.
- **Per texel, per sweep:** the fixtures' direct light (v2.2.11: each fixture's **unshadowed irradiance exact** (Lambert's polygon formula over its rectangle, clipped to the surface's hemisphere), only the shadows sampled: up to 8 fixtures in reach one shadow ray each, more: one drawn by its exact share; over 64: the old RIS), one sample through the **portals**, one sun sample (shadow ray through the sun's disk), one bounce ray (cosine; reads the hit texel's last irradiance, so every sweep adds one more bounce).
- **Sweep order:** linear over the atlas, as before (v2.2.11 tried coarse to fine in 16 steps, nearest block first: on the user's GPU the first sweep showed a lattice of single samples, worse than the rows; reverted in v2.2.12, the code in git at 66fef80).
- **Portals:** every pane of glass is sampled like a light for whatever lies beyond it (sky, sunlit ground, a lit room); bounce rays that pass through glass add nothing (no double count).
- **Plane groups (v2.1.15):** coplanar faces on a world axis that touch share one chart (a virtual box per group; members point at it): the floor or wall made of many pieces is lit, filtered and interpolated as one surface (§6an).
- **Resolve:** direct light kept sharp; bounce light smoothed over its chart (5×5 Gaussian, wider while samples are few, edge-stopped) — it varies slowly and this removes its noise; texels inside other solids take a Gaussian-weighted fill from every valid texel within 3 (v2.1.15); chart gutters filled.
- **Live changes** (`World.setCircuit`, `moveSolid`): every texel's history is dropped at its next visit, newest-sample-only while the bounce settles, then the window doubles each sweep to 2,048 samples (`CapSchedule`).
  v2.7.2: "settled" is measured: the resolve sums each texel's signed relative change since its last sweep (per 64-texel block, kept in `irr`'s tail); the long average opens when the mean
  is under 0.2% a sweep or turns sign (only noise left), 2 - 48 sweeps (it had been a fixed 6: the dying bounce then faded only as 1 / samples).
- **Batches** (v2.7.2): sized by their GPU time (timestamp queries) to the light's budget a frame (`lightBudget`: 3/4 of the cap's frame interval less the render's GPU time, 1 - 8 ms;
  14 ms when nothing is drawn); 3 in flight, none waiting on the frames; sent after the frame's drawing, never before it.
- **Units:** feet, lumens, foot-candles (irradiance), cd/ft² (radiance). Auto exposure (the eye adapting) meters the view.
- **Checked:** a closed room receives its fixture's lumens (5,002 of 5,000); with ρ = .5 everywhere it receives Φ/(1−ρ) (9,803 of 10,000); every texel exactly 0 with no source; GPU = CPU within noise.
- **Known limits (to do):** RIS draws candidates uniformly from a cell's list (fine for tens of fixtures in reach; a floor with hundreds wants per-cell weighted tables); one lens mesh per fixture (merge per circuit when floors fill up); glass is drawn as reflection + transparency without its tint on what is behind it; specular highlights are not traced (all surfaces so far are matte); beyond the model's terrain edge the sky's below-horizon colour shows as a flat grey band (the earth past the model) — to be replaced by distant ground when the site is built out.

## v2.7's queue item 0 as it stood at v2.7.2

0. **v2.7 first: optimization, lighting fixes, engine updates** (the user, 2026-12-19: "2.7 will need to be some optimization work and lighting fixes / engine updates"); B1 after it.  Ask him at the start which lighting
   faults he sees (screenshots) and for his benchmark (B, the six stops) on v2.6.9.  His computer: §2 (96 GB, RTX 5080); **run v2.7 there, in a local session** (recommended to him 2026-12-19).  Read `docs/rendering_standard.md`, `docs/rendering_plan.md` and Standing items 4 and 5 below.  Measured in v2.6.9:
   - **Memory while the light is prepared.**  The lit view no longer loads in the workspace (8 GB, software rendering): v2.6.8 and v2.6.9 both crash (v2.6.6 still loaded).  `prepareLight` alone, in node: 4.3 - 4.4 GB resident after a
     run at texel 1, 5.4 - 5.7 GB after a second at texel 2 (both runs in one process); world 373,159 solids, 0.77 GB of heap.
   - **The charts are mostly small faces.**  3.12 million chart records, 3.98 million texels (v2.6.8: 3.03 and 3.87 million).  With the atlas capped (2048 wide) the texel grew 1.3x a try to over 20 ft and still did not shrink it: the least
     size of a chart and its 1-texel gutter set the height, not the texel.  So: fewer faces charted (bolts, welds, fillets, grillage webs: share a chart, sample probes, or cull), and no chart record for faces not built.
   - `cullHidden` (site.ts) covers col, str, fdn, arch:fdn, arch:path only: not strut, brace, spandrel, nor arch:b2 - b5.  The weld beads' two legs are already left out (v2.6.9, not measured after).
   - Biggest families of solids: grillages 68 K, B4 steel 45 K, Tower B's columns 33 K, the upper wall 28 K, B5 concrete 27 K.
   - Not seen lit by anyone yet: the checkered plates, the welds, B6's one floor.
   **v2.7 so far** (baseline `docs/bench/v2.6.9_rtx5080.txt`, then `v2.7.1_rtx5080.txt`, `v2.7.2_rtx5080.txt` (the light working) and `v2.7.2_rtx5080_settled.txt` (resting); the user's
   answers to v2.7's questions 1 - 3 (which lighting faults, "engine updates" = three.js and / or ours, the lowest machine to plan for) still to come):
   - **The light settles now (v2.7.2).**  Until v2.7.1 a batch was sized on its latency (submit -> done, waiting on the frames: 9 - 100 ms) for 0.3 - 0.95 ms of GPU time, so it sat at
     its floor (3,435 texels): 0.02 - 0.4 M texels/s, the first sweep of the site's 7.29 M texels after 124 s, never settled.  v2.7.2: 10 - 53 M texels/s with frames drawn (94 M offscreen),
     the first sweep within ~2 s of the level being ready, **settled (asleep) 44 s after loading**.  While it works it costs some frames on the heaviest stops (aerial held: 41 fps, 48
     settled; v2.7.1 43).  What it shows settled is the next fault: the B6 floor and the slab over it in soft blotches (the 18.8" atlas, below; then the noise: denoise, Standing item 4).
   - **The atlas is 18.8", not the 3" asked**: 7.29 M texels in a 4096 x 7292 atlas (about a quarter used; small faces' minimum size + gutter).  Light memory on the GPU 973 MB.
   - **The frame is the CPU's drawing**: about 16 us a draw call in the big views (aerial: 21 ms of 23 ms); the exposure meter's own render of the scene costs 7 - 9.5 ms a frame while moving; the
     render's GPU time is 0.3 - 1.5 ms.
   - **Memory**: JS heap 0.9 GB after the world, 2.5 - 3.5 GB after light prep, 4.6 - 4.8 GB after geometry; GPU: light 973 MB, geometry 635 MB, textures 790 MB.
   - **QA**: the residual-light check (every circuit off: what had bounced dies away) had been unreliable on the real card (0.0045 fc on v2.6.9, 0.0001 on v2.7.1, limit 0.002): with
     one bounce a sweep the long average opened after a fixed 6 sweeps while the bounce was still dying.  v2.7.2 (settled measured): 0.0000012 fc.
   - **Also seen (for the lighting rounds):** a view in the core under B5's slab (`qa/compare.py` core_from_sw) reads as a bright white veil over everything at the eye's exposure.
