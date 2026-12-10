# Rendering standard (the user's brief, 2026-12-10)

The user's own document (Improve_Rendering_Prompt.pdf), kept as the long-term standard for the renderer: every rendering
change is judged against it. Text as given (layout from the PDF; its figures are not reproduced).

```text
The problem is that Claude understands what you want on a technical level, but it doesn't have a sufficiently defined visual standard or
engineering standard to work toward. It's identifying individual improvements rather than approaching the rendering engine as a cohesive system
that needs to be both photorealistic and scalable.

Its seven suggestions are generally sensible, but there are a few things I'd challenge:

    Lighting: A converged lighting solution isn't necessarily a good lighting solution. Caching blotchy lighting just preserves the blotchiness.
    Shadows: Increasing shadow resolution alone won't produce realistic shadows. Shadow softness, contact shadows, filtering, bias, stability
    and indirect illumination all matter.
    Textures: Higher resolution doesn't inherently mean more realism. Incorrect roughness, reflectivity, material scale and procedural noise can
    make an 8K texture look worse than a well-made 2K texture.
    Upscaling: Temporal upscaling needs to be implemented properly to avoid ghosting, smearing and flickering on thin geometry.
    Performance: Optimizing the current scene isn't enough. The rendering architecture needs to accommodate significant growth without a
    proportional increase in GPU and CPU load.

You essentially want Claude to think like a senior graphics engineer and a photorealistic environment artist simultaneously, rather than a
developer simply adding graphical features.


Prompt to give Claude
I'd send the following as a single prompt. It's deliberately written to establish a long-term development standard rather than request another
incremental graphical update.


  Rendering Engine, Photorealism & Performance Overhaul
  I want to fundamentally improve the graphical quality, material realism, lighting accuracy, performance, and scalability of this project. Treat
  this as a comprehensive rendering engine and visual fidelity overhaul, rather than another incremental texture or lighting update.

  The ultimate visual objective is to reproduce the appearance of the real-world environment as closely as reasonably possible. I do not want
  the project to merely look like a high-quality video game. I want screenshots taken within the environment to approach the appearance of
  actual photographs.

  At the same time, this needs to be accomplished efficiently. The current environment represents a very small fraction of the eventual project,
  yet it already places considerable strain on my computer. This is unacceptable as a long-term foundation.

  Approach this project from the combined perspectives of a senior graphics engineer, rendering engine architect, architectural visualization
  specialist, and photorealistic environment artist.

  1. Visual philosophy

  The objective is physical realism, not artificial graphical enhancement.

  Do not equate realism with:

      Increased texture resolution alone.
      Excessive surface noise or grain.
      Exaggerated bump and normal maps.
      Excessive ambient occlusion.
      Oversaturated colors.
      Artificially sharp textures.
      Excessively reflective materials.
      Dramatic or cinematic lighting.
      Excessive bloom, contrast, or post-processing.
      Randomly generated surface imperfections without physical justification.

  The current materials possess many of the individual attributes of realistic materials, but collectively they still appear synthetic. Identify why
  this is happening rather than simply intensifying existing effects.

  Every visual characteristic should have a physical justification. Subtlety, consistency, scale, and the interaction between light and material
  are more important than the number of graphical features implemented.

  Use real architectural photography as the visual benchmark, rather than screenshots of other games.
2. Material and texture realism

Conduct a comprehensive review of the existing material system, shaders, texture generation methods, and physically based rendering
implementation.

Materials should be evaluated as complete physical surfaces rather than individual textures.

Where appropriate, account for:

   Physically accurate base color.
   Metallic and dielectric behavior.
   Surface roughness and microscopic roughness variation.
   Physically plausible reflectance.
   Normal and bump information.
   Anisotropic reflections.
   Surface oxidation, weathering, and manufacturing characteristics.
   Appropriate variation at microscopic, intermediate, and large scales.
   Real-world texture dimensions and texel density.
   Correct color-space handling.

Steel should behave visually like steel, concrete like concrete, aluminum like aluminum, and glass like glass. These distinctions should
remain apparent under different lighting and viewing conditions, rather than depending primarily on their base color.

Avoid making every surface appear excessively dirty, damaged, corroded, or weathered. Clean, relatively uniform manufactured surfaces
are just as important to reproduce accurately as visibly aged surfaces.

Procedural textures should not exhibit obvious mathematical patterns, uniform noise distributions, visible repetition, or artificial-looking
randomness.

Use a combination of physically based material properties and high-quality reference imagery wherever appropriate. Do not rely exclusively
on procedural noise if it cannot reproduce the characteristics of the actual material.

Distinguish surface characteristics that belong in the base color from those that belong in roughness, normals, or geometry. Do not bake
artificial illumination or shadows into textures unnecessarily.

3. Lighting and global illumination

The existing lighting system produces noticeable blotchiness, unevenness, and artificial-looking transitions. Investigate and correct the
underlying causes.

Evaluate:

   Direct and indirect illumination.
   Diffuse light propagation.
   Specular illumination.
   Environmental and atmospheric lighting.
   Surface light leakage.
   Sampling noise and convergence.
   Denoising and interpolation.
   Color bleeding.
   Energy conservation.
   Exposure and tone mapping.
   Lightmap or probe resolution, where applicable.
   Temporal stability.

Lighting should be spatially consistent, physically plausible, and stable.

Indirect illumination should not produce visible patches, unnatural gradients, excessive color bleeding, or inconsistent brightness between
neighboring surfaces.

Investigate whether a hybrid lighting architecture would be more appropriate, combining precomputed or cached indirect illumination with
real-time direct lighting and selectively updated dynamic illumination.

Do not continuously recalculate lighting information that has already converged and remains valid.
Implement appropriate lighting invalidation and update mechanisms so that static lighting can remain cached while genuine environmental
changes are handled correctly.

The lighting system should support realistic environments without requiring continuous, computationally expensive global recalculation.

4. Shadows

Reevaluate the existing shadow rendering system.

Shadows should exhibit:

   Stable edges without flickering or crawling.
   Physically plausible softness.
   Appropriate contact hardening.
   Accurate grounding of objects against adjacent surfaces.
   Consistent behavior across viewing distances.
   Minimal shadow acne, light leakage, and detached shadows.
   Smooth transitions between shadow cascades or resolution levels.

Avoid using excessive ambient occlusion to compensate for inadequate shadow rendering.

Investigate shadow caching, selective updates, stable cascade projections, appropriate filtering, and improved contact shadow techniques.

Do not unnecessarily regenerate static shadow information. Camera-dependent shadow regions should only be updated when necessary to
maintain accuracy.

The result should look naturally illuminated rather than artificially outlined or shaded.

5. Image reconstruction and stability

Improve the overall image stability and clarity.

The scene should remain visually convincing both when stationary and when the camera is moving.

Investigate appropriate implementations of:

   Temporal anti-aliasing.
   Temporal upscaling.
   Dynamic rendering resolution.
   Anisotropic texture filtering.
   Mipmap generation.
   Specular anti-aliasing.
   Subpixel geometry stability.
   Motion-vector accuracy.
   Temporal history rejection.

Thin geometry, high-frequency textures, reflective materials, and distant architectural details should not visibly shimmer, flicker, disappear, or
smear during movement.

Do not introduce excessive image softness or sharpening to compensate for an inadequate reconstruction algorithm.

Temporal accumulation should correctly account for camera movement and newly visible surfaces.

6. Environmental realism

Treat the environment as a coherent optical system.

Evaluate the implementation of:

   Physically plausible sunlight and sky illumination.
   Atmospheric scattering.
   Environmental reflections.
   Color temperature.
   Exposure adaptation.
   High dynamic range illumination.
   Tone mapping.
   Correct linear and sRGB color-space conversions.

Daylight should resemble actual daylight, not simply a brightly colored directional light.

The final image should possess the natural tonal relationships, subtle material variation, and dynamic range associated with real-world
photography.

Do not use cinematic filters or artificial post-processing effects to conceal deficiencies in the underlying rendering system.

7. Rendering architecture and scalability

The current scene represents only a small portion of the eventual environment. The engine must be designed with substantial future
expansion in mind.

Do not optimize solely for the geometry that presently exists.

Investigate and implement appropriate combinations of:

   Hierarchical spatial partitioning.
   Frustum and occlusion culling.
   Hierarchical levels of detail.
   Screen-space-error-based LOD selection.
   GPU instancing.
   Geometry and material batching.
   Asset streaming.
   Asynchronous resource loading.
   GPU-native texture compression.
   Texture streaming and mip residency.
   Efficient memory allocation.
   Shader compilation and resource caching.
   Lighting and shadow caching.
   Background processing where supported.

Avoid both extremes of combining everything into enormous meshes and separating every individual object into an independent draw call.

The architecture should intelligently determine what needs to be rendered, at what level of detail, and when.

Rendering optimizations should not modify the underlying source geometry or permanently discard information. Representational
simplification should be handled by the rendering system where appropriate.

Increasing the total size of the environment should not produce a proportional increase in the computational cost of rendering the currently
visible area.

8. Performance and thermal efficiency

Performance should not be measured solely in frames per second.

Also consider:

   GPU frame time.
   CPU frame time.
   GPU and CPU utilization.
   Memory consumption.
   Texture memory.
   Draw calls.
   Visible triangle counts.
   Shader execution costs.
   Frame-time consistency.
   Asset loading times.
   Lighting convergence times.
   Sustained computational load.

Implement configurable frame-rate limits of 30, 60, 120, and unlimited FPS, with 60 FPS as the default.
When the camera and environment are stationary, and no meaningful visual changes are occurring, unnecessary rendering and lighting
work should be suspended or substantially reduced.

The engine should not perform computationally expensive operations simply because computational resources are available.

Cache generated assets and lighting data persistently where practical, with appropriate versioning, invalidation, and storage management.

Make efficient resource usage a fundamental characteristic of the engine, not merely a lower-quality graphics preset.

9. Graphics quality settings

Establish coherent, independently configurable graphics quality settings.

Presets should control meaningful rendering parameters rather than arbitrarily enabling and disabling effects.

Allow independent configuration of:

   Rendering resolution.
   Frame-rate limit.
   Texture quality.
   Shadow quality.
   Indirect lighting quality.
   Reflection quality.
   Anti-aliasing and reconstruction.
   Anisotropic filtering.
   Geometry detail.
   Atmospheric effects.
   Dynamic resolution.
   Asset streaming and memory budgets.

Lower settings should primarily reduce computational precision, sampling density, or distant detail without fundamentally changing the
appearance of the environment.

Higher settings should provide meaningful increases in accuracy and fidelity, rather than merely increasing numerical values without a
corresponding visual benefit.

10. Diagnostics and benchmarking

Before making major modifications, establish a measurable baseline of the current engine.

Implement or improve a diagnostic interface that displays relevant rendering statistics.

Where supported, break down GPU and CPU frame time by individual rendering pass, including lighting, shadows, geometry, reflections,
and post-processing.

Establish repeatable test scenes and camera positions so that changes can be objectively compared.

Compare:

   Before and after screenshots under identical conditions.
   Stationary and moving-camera performance.
   Cold and cached loading performance.
   Frame-time distributions.
   Memory usage.
   Visual artifacts.
   Performance as scene complexity increases.

Do not claim performance improvements based solely on theoretical estimates. Measure them wherever possible and clearly distinguish
measured results from projections.

11. Implementation requirements

Before implementing these changes, thoroughly examine the existing codebase and identify the actual causes of the current visual and
performance deficiencies.
  Do not blindly implement every technique mentioned above. Determine which techniques are appropriate for the current rendering
  technology, hardware, and application architecture.

  Where a fundamental architectural deficiency exists, address it rather than layering additional features or temporary workarounds on top of it.

  Preserve existing project functionality, source assets, and established visual work. Avoid unrelated modifications.

  Prioritize improvements in the following general order, adjusting based on measured results:

   1. Profiling and diagnostics.
   2. Elimination of unnecessary computational work.
   3. Rendering architecture and scalability.
   4. Lighting correctness and stability.
   5. Material and texture realism.
   6. Shadow quality.
   7. Image reconstruction.
   8. Environmental realism and final refinement.

  Develop a technically justified implementation plan, then proceed with its execution. Validate each major change before building additional
  systems on top of it.

  The ultimate goal is not simply to make the current scene look better or run faster. It is to establish a mature, scalable rendering foundation
  capable of delivering near-photorealistic architectural visualization without unnecessarily exhausting the available hardware.

  Treat visual realism, computational efficiency, and long-term scalability as equally fundamental requirements.




What you're actually trying to achieve visually
There are several important distinctions between something that looks graphically impressive and something that looks real.

                     Material response
                     Notice how the appearance of steel is largely determined by how it responds to surrounding light, rather than the texture
                     itself. Roughness and reflectance are critical.




                     Indirect illumination
                     Light naturally fills spaces, including areas that aren't directly illuminated. There are subtle gradients instead of isolated
                     patches of brightness and darkness.




                     Surface subtlety
                     Real manufactured materials are often surprisingly uniform. Procedural texture generators tend to exaggerate imperfections
                     because they mistake visible complexity for realism.




                     Environmental reflections
                     Materials take on characteristics of their surroundings. Even relatively rough surfaces reflect environmental light, which
                     contributes significantly to their perceived realism.



Where I'd like your rendering engine to end up
Conceptually, I'd want Claude to move toward an architecture resembling this:
                                             Source assets & scene data



                 Asset management                                                                   Scene management
                 Streaming & caching                                                                     Culling & visibility
                  Spatial partitioning                                                                   LOD & instancing




                                                                Visible scene



                 Geometry                                        Static lighting                                   Dynamic lighting
            PBR materials                                        Cached GI                                               Direct light
            Visible meshes                                     Cached shadows                                           Local updates




                                     Temporal reconstruction & tone mapping


                                                      Final rendered image
  Conceptual rendering architecture. Static information is reused, while real-time computation is concentrated on what is visible and changing.



Performance standards I'd establish
Considering you're running this on an M5 Pro MacBook Pro with 24 GB of unified memory, I'd establish some initial engineering targets.

Metric                                                                                                             Target

Standard frame rate                                                                                               60 FPS

Total frame-time budget                                                                                          16.67 ms

Preferred GPU frame time                                                                                         8–12 ms

Preferred CPU frame time                                                                                          4–8 ms

Lighting workload once converged                                                                Near zero where possible

Idle rendering                                                                                On demand or reduced rate

Background rendering                                                                           Suspended where practical
Texture regeneration on repeat visits                                                                           Minimal

Frame-time spikes                                                                                            Infrequent

Thermal load when stationary                                                                       Significantly reduced


These are proposed targets, not guarantees. CPU and GPU workloads can overlap, and I haven't inspected Claude's actual codebase or
independently profiled the existing renderer.

For perspective, this is how much of your frame-time budget the reported 6 ms lighting calculation occupies:


  Frame-time budget consumed by lighting alone

  30 FPS                                                                                                                          33.33 ms budget
                18%


  60 FPS                                                                                                                          16.67 ms budget
                                36%


  120 FPS                                                                                                                          8.33 ms budget
                                                          72%

       Lighting (6 ms)     Remaining frame budget


That's a considerable amount of work being performed repeatedly for information that may not have changed. It doesn't necessarily equate to
actual GPU utilization, but it illustrates the problem well.


The terminology that will help you most
When you make subsequent requests to Claude, these are the concepts I'd emphasize:

Term                                       What it means for your project

Physically based rendering (PBR)           Materials responding realistically to light

Photometric accuracy                       Realistic lighting intensity and distribution

Global illumination (GI)                   Light bouncing between surfaces

Microfacet BRDF                            Physically based surface reflection behavior

Multiscale material variation              Detail that looks natural at multiple distances

Temporal coherence                         Visual consistency between consecutive frames

Radiometric accuracy                       Physically consistent light calculations

Texel density                              Consistent texture detail relative to physical size

Deferred computation                       Performing expensive calculations only when needed

Out-of-core rendering                      Handling assets larger than available memory through streaming

Perceptual fidelity                        Preserving apparent quality while reducing computational cost

Frame pacing                               Consistency of rendering times rather than just average FPS


The biggest thing I'd push Claude toward is physical correctness rather than graphical complexity. Photorealism is not necessarily
computationally expensive in every respect. An accurately configured material under well-designed, cached lighting can look substantially more
realistic than a complicated procedural shader under a continuously running lighting engine.

The fact that your relatively small environment is already generating substantial heat is a good reason to address the rendering architecture now,
before investing hundreds of hours into expanding the environment. Otherwise, you'll eventually be forced to overhaul the engine while
simultaneously maintaining an enormous collection of assets.
```
