# WTC 1 rebuild — standing rules

Read this file at the start of every round, and again before any new floor, system or fix.  
Each rule applies everywhere it can apply: every floor, every instance, every future addition. It does not apply only where it was first reported.

Tags:
- **[T]** marks a rule the regression suite (`qa/reg.sh`) checks automatically: `qa/t_rules.js` prints one pass/fail line per rule, and `qa/t_zfight.js` is the overlap audit. A new rule that can be checked gets a line there in the same round.
- Rules with no tag are checked by eye (screenshots) each round.

---

## A. How the work is done

### Fixing
1. **Fix at the source, then sweep.** A reported problem is fixed in the code that generates it, not at the one spot shown. Then search for every other place the same code or pattern applies, and say which places were checked.
2. **Something fixed once must not come back.** When new code builds something that already exists elsewhere (a lobby, an entrance, a stair, a device), reuse the shared builder. Don't write a second copy that skips the earlier fixes.

### Code
3. **Rewrite, don't override.** Change or remove the original code. Never add later code that hides, moves, recolours or undoes what earlier code built. That includes:
   - building something and then removing it;
   - setting a global and resetting it;
   - laying one surface over another to cover a mistake.
4. **No superseded leftovers.** When the way something is done changes, delete the old way in the same round. One builder per kind of thing, one source of truth per number.
5. **Data drives floors.** A floor is its plan data file (`tools/fN_plan.py` → `data/fN.json`). Shared code reads `FLOOR_DATA`. No hand-kept floor lists, and no per-floor copies of shared logic.
6. **Optimise as you go.** Keep in mind that the project will grow to many more floors:
   - Merge static geometry.
   - Don't build faces nobody can see.
   - Share geometries and materials.
   - Keep draw calls and file size in mind.

### Verifying
7. **Check before delivering.**
   - Run `qa/reg.sh` (it includes the rule checks and the overlap audit). Every line must read `ok`.
   - Look at screenshots of everything changed, taken from several angles and close up, not only the one expected view.
   - Look for problems rather than for confirmation.
8. **Share screenshots as the work goes**, not only at the end.

### Instructions and questions
9. **Read precise instructions back.** When the user gives exact geometry, restate it in a line or two before building it. Don't fill gaps with "typical" construction where the user has said something specific.
10. **Ask when unsure.** Put all questions at the start of a round. When the user is away, take the most reasonable reading, say so, and continue.
11. **Don't add unrequested things, but do due diligence.** If something unrequested seems needed, propose it; don't just build it. Flag anything filled in from general knowledge or outside sources instead of the user's references.

### Delivering and safety
12. **Delivery each round:**
    - update `CHECKLIST.md`;
    - make a git commit with the attribution lines;
    - copy to `/mnt/user-data/outputs/wtc82_rebuild_commit-###.html` (next number in sequence);
    - send it.
13. **Privacy:** the user's email address is private and is never put into anything external.

## B. Sources

14. **The user's drawings and answers come first.** Measure from them; don't eyeball.
15. **Where plans disagree, the plan dated closest to 9/11/2001 wins.**
    - Plans beat photos for structure.
    - A photo that post-dates the plan wins for finishes.
16. **Tower B sheets are usable for Tower A** when they are the better copy. Ignore Tower B's labels and orientation (for example, A-AB-227's bank labels).
17. **Electrical and structural sheets need extra care.** Read them twice.
18. **The user's "Minecraft" builds show location and premise only, not exact geometry or finishes.**
19. **Floor elevations come from the floor table** (`wtc_floors.xlsx`, `EL_A` in `01_core.js`). Never assume a 12' module.

## C. Geometry and visual quality

20. **Real 3D only.** No flat sprites or 2D cut-outs. Printed faces (signs, screens, directories, labels) go on 3D plates.
21. **Detail standard:**
    - Does it fit the measurements?
    - Does it have real depth?
    - Are the textures good quality and at true scale?
22. **[T] No z-fighting.**
    - Two surfaces never share a plane: not two materials, and not two pieces of one patterned material (two layers of verde or travertine fight as visibly as two materials).
    - A finish laid over another is raised clear of it or replaces it.
    - Floors are laid once (no overlapping rectangles).
    - Ceiling areas never overlap their neighbours.
    - Trim, seams and lenses sit visibly proud.
23. **[T] No gaps or cracks.**
    - Nothing to see through at door frames, wall ends, corners, elevator entrances or cab seams.
    - Walls meet; frames close on the wall.
24. **[T] No overlapping walls.** Two walls never occupy the same space. Where a wall meets another it stops at that wall's face; an end that stands against a wall or a shaft has no end face, cap or base.
25. **Nothing passes through anything else.** Examples:
    - columns through marble;
    - furniture through walls;
    - framing through wells, stairwells or shafts;
    - devices into openings.
26. **[T] Lighting:**
    - No black faces. Every visible surface finds its room's light, including recessed entrances and faces next to thick walls.
    - Every stair landing is lit by its own fixtures. A sunken floor (machine rooms) only reaches lower inside its own rooms.
    - No light passes through walls or closed doors.
    - Everything beyond the glass line is outdoors: daylight only, never a room's light.
    - Light is real (the user, 2026-11-14): traced from every fixture and from the windows against the actual solids -- walls, partitions, furniture, columns, shut doors throw shadows; an open door lets light through; bounce fills the room. No zone guessing, no lit-ceiling or glow tricks, nothing baked into the vertices.
    - Glass is glass: tinted, reflecting the sky (Fresnel), letting part of the light through; from outside the tower reads solid, never see-through.
    - The crown's ribs are strips of cladding (2 1/4" aluminium bars on the face), never surfaces (the user, 2026-11-14: "they are strips of cladding not surfaces on the facade"). The 108 / 110 spandrels stay where they are; only the gap behind each rib past the band's edge (between the rib and its odd column) is filled, with spandrel panel in the spandrel's own plane -- the band does not rise, the arches stay open (the user: "it fills the gaps ONLY behind the gaps").
    - Read every label and dimension on a detail before building it: each leader names a part and where it stops (the user, 2026-11-14: "read the information pointing to the drawn specs"). What a plan shows crossing a line crosses it; nothing else does.
    - A dimension is read with its witness lines: where it starts and which way it runs (2026-11-15: the 7th floor column's 4'-4" runs DOWN from the top of the stool to the bottom of the window washer track, not up from the floor; the user: "they don't suddenly stop angling and go straight, they begin to angle sharper").
    - The base (floors 1-9): inside, every face of the perimeter -- trees, bowties, corners -- is Carrara marble (the user, 2026-11-15); the lobby's glass is clearer than the tower's, with a green hue; plaza edges carry black railings, never raised walls. The plaza level (the balcony) is carpeted; the local elevator lobbies' floors match the 78th floor sky lobby's; every other lobby floor is Sardinian gray granite except the marble borders that remained -- not all did, and most differ from the 1967 plans: a border is built only where a 2001 photograph or the user shows it, never from A-AB-251 alone; the one carpet is the concourse level's (the core's width, out to just under the balcony's front edge) (the user, 2026-11-15).
    - The lobby (2026-11-15): under the mezzanine the lights are two rings only and the ribs are where A-AB-257 draws them; the express elevator alcoves' backs are one flush stainless wall (A-AB-266 C) -- doors, fixed panels and transoms parted by joints, never framed doors; the centre bay of the core's north and south faces is closed.
    - Where the user's impression and a sheet's dimension disagree, the sheet's number is kept and the user is told which sheet and number (2026-11-15: the express alcoves' 4'-7 1/2" on A-AB-266 C) -- and what round it was wrong is fixed.
    - Screenshots are sent to the user with every build (2026-11-15: "you didn't post any screenshots") -- saving them to a folder is not sending them.
    - Counted things on a plan (fixtures between ribs, doors in a wall) are counted off the sheet bay by bay, never spread evenly along a line (the user, 2026-11-15).
    - Elevator entrances and typical doors are always built by the upper floors' builders (04_walls.js wall(): 'elev' / 'door') -- never drawn by hand (the user, 2026-11-15: "elevator doors do need to match the above floors"); an entrance stands on its car's hoistway front as the model's own shaft data has it.
    - The main lobby's express doors (the user's photograph, 2026-11-15): no jamb, head or lantern over the door -- the normal sliding panels in a stainless wall (fixed panels each side, transom over), the lanterns on the columns' sides. Doors opening onto the core's main corridor are stainless-clad. A never-closed line comment after a replaced string swallows code: use /* */.
    - One system, one module: the lobby's escalators run on the sky lobby's escalator module -- no second, lesser copy of a thing the model already builds at hero level.
    - Collisions (the user, 2026-11-15): ALL geometry you could walk into stops you unless the user specifies otherwise -- cladding, column covers, corner panels, walls, glass, railings, furniture, desks, planters, stanchions. Nothing solid is walk-through; a thin decorative skin flat on a solid that already stops you needs no collider of its own.
    - Anything not traced yet is said to be interim in the delivery note (the main lobby's light, 2026-11-15) -- never passed off as done.
    - A plan or photograph the user sends is opened again and measured before the thing is built AND before it is delivered (2026-11-15, round 064: "totally didn't read the plan i sent", "I gave you a photo man"). The user's attachments stay on disk (docs/phase2_wrap_plan.md lists them by name); the build is compared with them side by side, not with my memory of them.
    - The main lobby's doors (the user, 2026-11-15): every swinging glass door carries the stainless panel band across the leaf (3'-4" to 4'-9") with the push bar along its foot, both faces; they are pairs; they open on use and close themselves. Revolving doors turn while somebody is in them. Automatic sliding doors (every ADA door) are ONE leaf beside one fixed light -- never bi-parting -- and all slide right as you come in; they open as you come near and close behind you. Only the elevator doors wait for phase 3. Door metal is the elevator doors' stainless (M.steel), not the near-white buffed one.
    - The base's perimeter wall inside is FLAT (A-AB-257); a column is cased (A-AB-310's concave-sided casing) only where it stands beside an opening.
    - PHASE 3 (the user, 2026-11-15 19:32 / 20:49): a running car's lobby doors stand on ITS hoistway's line (the upper floors' plans govern where the lobby's dimension string differs); a car may have a REAR entrance (the shuttles, CE 17, CE 6 at the lobby) -- buttons, lanterns and tests count both. Fireman keys at the lobby only on the local banks' stations (the rest is in the FCC).
    - The 2nd floor core (A-A-22) is NOT marble: 82's finishes (painted walls, cove base, vinyl tile, 2 x 4 lay-in ceilings, tile toilets); only the two exit doors onto the balcony are marble-clad (TA-AB-MD-1). Its lights and the lobby's are on circuits with a working panel each (LP-2C / LP-1C in Elec. Cl. 'C').
    - The fire command centre: SIZES from the WTC-861.089 sheets, what is SEEN (colours, cabinet faces, the console's face) from the 2001 photographs; loose things in the photographs (hoses, hats, papers on desks) are not built; pinned sheets are plain stand-ins. Its elevator panel reads the model's cars live.
    - (round 068) A car's line is its DRAWN car / door centre (the lobby's dimension string A-AB-251, which agrees with A-B-137's car boxes), not its hoistway's centre: the shuttles' cars sit off-centre in their shafts toward the pair's shared wall (side counterweights). Every entrance of a car on every floor stands on that one line (qa: all entrances on their cars).
    - (round 068) Z-fighting is checked TWICE: qa/t_zfight.js (the builder's face log, now the base's storeys too, with each face's source line under window.__SRC) and qa/t_zgpu.js (the screen: every mesh drawn with its own id and depth, then peeled -- run it with REAL=1, the real three.js r128 the user supplied, for what the browser actually shows). Two surfaces never share a plane; a face that would (a slab edge on a wall face, a lining in a cut, a casing inside a casing) is tucked 1/4" inside the solid it meets or not built.
    - (round 068a) A car with doors at both ends is as long as from its front door line to its rear door line, and every one of its entrances closes on its car (no gap between cab doors and hoistway doors) -- checked by qa: the door line of each entrance against the car's face.
    - (round 068a) Every recessed elevator entrance is built ONE way: its frame face 2" back from the wall, the wall above it recessed 2" over exactly the frame's width up to the ceiling, the returns running up with it -- no soffit, no ledge.
    - (round 068a) The base's walls line up storey to storey: the concourse level's perimeter wall has its lobby face on the plaza casings' face (DG - 1'-1 7/16"); what is placed from that face (the fire command centre, the visitor desk's step, the barrier, the ring rib and outer ring of lights) moves with it.
    - (round 069) Whatever the base's view rule draws, it draws every band under floor 10 too -- a moving part tagged to a band (escalator steps) must be visible from the floors it serves; a test checks it from the floor.
    - (round 069) A scan is measured at its own scale, taken from two structural points on the sheet (columns), never from a scale assumed earlier; the scale and the points are written in the code's comment.
    - (round 069a) The lobby's corners (A-AB-267 B): marble on the diagonal from window jamb to window jamb, the corner columns behind it; never a flat casing between the last window and the diagonal.
    - (round 070) The fire command centre: P1's chain of dimensions places everything (from the corner diagonal's line and the north wall); the fire alarm cabinets are four groups -- WTC 1 PRIMARY (the model's head end), CONCOURSE / SUB-GRADE / WTC 2 BACK-UP (not wired: their buildings are not in the model); the elevator readouts and the cars' keys belong to the STARTER console's south run (zone I banks + the shuttles only), never to the fire command console.
    - (round 070) A panel is read from the photographs module by module before it is built (what each window is labelled, how many cars, what sits under it); what cannot be read is built blank and asked, not invented.
    - (round 070a) ONE fire alarm system: what any panel does (the fire command station's switches, a regional panel's keys, an NCC's function keys) shows at every other panel in reach of it; nothing is a local picture.
    - (round 070a) A control is solid, labelled and behind what really covers it (a cabinet's door, a keyboard's slide); a car the model cannot run still reads and answers at the starter's console (readout-only).
    - (round 070a) The tower's swinging entrance doors swing OUT only: push bar inside, pull handle outside.
    - (round 071) A panel is the sheets' panel: its name, its circuits and what feeds it come from the riser and the schedules (E-AB-1 / 3 / 4 for the base) -- no made-up panel stands where a drawn one belongs; a light hangs on the breaker the plan numbers for it.
    - (round 071) A rewrite of a block is checked against what the block built before (round 070a lost round 070's wall between the starter console and the counter): list the old block's pieces, tick each in the new one.
    - (round 071a) A new local never takes the name of a constant its block already uses (070a's OUT hid the outward normal and culled every curved spandrel's face); after touching a builder its faces are LOOKED AT from both sides. The perimeter's narrow openings (beside the corners) carry rectangular spandrels as high as a bowtie's ends, not bowties.
    - (round 072a) A joint or reveal is a strip ON a face, never a slab through the body (072's capped every skylight well); anything built over an opening is LOOKED THROUGH from below before it is sent. A row of objects the user laid out (his Minecraft views count) follows HIS line -- here the curb -- not a line of mine.
    - (round 072b) A stair is never drawn bare: flights, landings, guards and wall rails, the nosing stripes, the standpipe with its valve / rack / cabinet, the STAIRWAY / FLOOR sign, re-entry sign and plaque, EXIT over a discharge door, a pull station beside the door on the floor side, a light under every landing (the user: "missing important details. (signage, exit signs, pull station, THE STAIRS, etc)"). An opening is looked at from both of its faces and through it (072a's tel closet door had the corridor's wall inside its jamb; FE 50's 2nd floor entrance had the hoistway's lining across it); a lining or block cut for one entrance is cut for every entrance the car has.
    - (round 072b) Nothing runs into what it stands on or against unless the two are one material: a riser behind its nosing's line, a stringer up to the treads' ends, a decal a plane on its plate, an entrance wall flush with the room's finish (the screen audit reads each such T as one surface). A group handed to KIT keeps no static parts of its own (they were drawn twice).
    - (round 072c) Exit signs and stair lighting are life safety: on an emergency panel (unswitched) or their own batteries, never on a normal lighting panel (the user: "aren't stairs and exit signs on emergency panels").
    - (round 073) A floor laid out from a plan is not done until the model's walls and doors have been drawn over the registered plan and every area read against it at full zoom (doors: where, which way, which end hinged). A plan that is not registered (a photograph with perspective) is read for its labels only.
    - (round 073) A door on the plans whose room is not built is a door kept locked that says what it is ("locked - ELEV. PIT") -- never a blank wall, never a made-up room. A sheet's thin lines whose meaning is not known (cages, shelving) are left out and asked about.
    - (round 073) Tile (or any finish laid on a solid as its own layer) turns an outside corner: one face's layer runs on by its own thickness, so the solid's edge never shows between the two.
    - (round 073) The screen audit's views are never square-on at eye level (yaw a multiple of 90 degrees with no pitch): every contact line then falls on one row of pixels and reads as a fight.
    - (round 073b) Two partitions that END at one point (an L corner, a bend) are built together: each runs on to the line where their outer faces meet and neither has an end face there, so the outside of the corner is whole and each face keeps its own finish. Never each to the other's centreline (round 073: a 4" notch stood open at every outside corner of the service level). The square inside the corner is the one place two walls share (rule 24).
    - (round 073b) A plan's diagonal is built as a diagonal ("should just follow what the plan says. if it's diagonal in some spots then that's what it is"). When two versions of a plan differ, the newer is followed and the difference is said.
    - (round 073b) The service level's hoistway entrances are matte black -- doors, jambs, head -- with white stickers on the jamb for the floor and the car's number; the lantern as everywhere (the user).
    - (round 073b) A hung ceiling that ends where a corridor opens into a room without one is closed by the wall over its end -- the space over a ceiling is never seen from the room.
    - (round 074) Light is never given to a place by hand. Every place that can be walked lies in a traced layer of light (11_light.js); its light comes from its fixtures, its windows or the sky, followed until it is too faint to see (1% of the display's range, then a smooth taper) and stopped only by what is built -- every opaque box and slab, shut doors. No region with a level of its own, no fixed reach (the user: "if a light is shining then it goes until it realistically dissipates or hits an object").
    - (round 074) Whatever glows is on a circuit and is a source of light: a lamp's lens, a chandelier's prisms, a sign's lamp. A new built area registers a layer of light and its fixtures before it is sent.
    - (round 072) concourse_circ2000.dxf is used for the driveway's curbs ONLY (the user: "there are parts that just aren't right"). The experience starts under the carport at 8:00 A.M., Tuesday, September 11, 2001; the date under the clock follows it both ways.
    - (round 071) Many small circuits are drawn as ONE mesh coloured per circuit (POWER.hooks), a panel's handles as one mesh; a room's equipment is drawn only from near by on its own floor -- detail must not cost the lobby its frame rate (draw calls are measured before / after).
    - Vestibules are glass in stainless mullions with a stainless roof, mapped from the CAD plan corner by corner; the floor runs through every opening (no gap between the slab's edge and the room beyond).
    - Artworks are not reproduced: where an artist's piece hung (the black relief on the lobby's east wall) the model carries a plain stand-in of its own at the same size and place, said to be one. Inscriptions and signs (the dedication tablet, floor numbers, "Restaurant") are lettered from the photographs.
    - Where a wall is set back for an entrance, the wall over it is set back with it up to the ceiling (the user, 2026-11-15).
    - A mesh built from loose quads in a textured material is given texture coordinates (BASE.geo(B, scale)): marble never renders as a flat colour.
    - The sloped roof is built as it is built: inclined WF columns and channel girts on the slab at the fascia, panels mounted on the steel, the concrete curb under the coping -- never solid blocks.
    - The exterior is 100% hero: every visible exterior piece built to the drawings and photos, nothing stray.
27. **Floors and borders:** the marble borders in lobbies, alcoves and corridors sit flush with the carpet, which is laid inside them.

## D. Building elements

### Doors and entrances
28. **[T] Door leaves fill their frames.** Pairs meet at a hairline.
29. **[T] Exit doors swing toward the stair** and have a push bar on the push side.
30. **[T] Elevator entrances in lobbies** (stone or marble faces) are set back per detail J/233:
    - the door line 11¾" behind the stone face;
    - stone returns at the jambs and soffit;
    - a stainless-clad frame;
    - the doors and frame lit from the lobby;
    - the sill (door tread) between the frame's jambs, under the doors;
    - the recess floor in front of it in the border's stone (white marble at locals, verde at the shuttles), joining the corridor border;
    - the floor plates wholly on the jamb reveals, readable from the car.

### Local lobbies (every floor)
31. **[T] Winglets at both ends.** At the mouth and at the back, the walls run out to the diffuser edge.
32. **Finishes:**
    - travertine side walls and winglets, with **no base**;
    - a thin marble border along each side wall, the carpet between;
    - a diamond under each car (not on 78);
    - a drywall ceiling with luminous side panels.
33. **Back wall:** wood panelling with the vinyl base, except on 78, which has three bead-studded mirror stainless panels in stainless trim with a stainless base.

### Wall devices (fire alarm, call stations, signs, panels)
34. **[T] Every wall device sits on a real wall face**, clear of every door, elevator opening and frame, and clear of other devices.
35. **[T] Every ceiling device sits in its own free tile**, never on a light fixture.
36. **[T] Call stations:** UP only at the bottom of a bank's run, DOWN only at the top. A floor the cars run both up and down from has both buttons -- the concourse's stations of the core's cars that go on down to the service level (the user, round 073b: "remember elevators at concourse that go down and up (in 1s core) need the down button too").
37. **[T] Firemen's recall key:** only at a bank's designated level (1, 44, 78).

### Sky lobby (78)
- **Floor:** no carpet diamonds in the main corridor or the local lobbies; two in each end window bay, on the axis. The alcove's side borders run across the main corridor to the north cross corridor; no band across a mouth; a band at each pair of doors.
- **Ends:** light green only on the two walls carrying the main corridor's sides out to the windows, and on the convector shelf between them. Every wall running north or south off that strip is the typical cream. The perimeter columns in that width are verde, face and sides. A backless wooden bench and plants in each bay; downlights centred in each area.
- **Shuttles** are walk-through cars: doors at both ends. Each side's bank (PE 12-16, PE 18-23) answers only its own call stations. Their recess runs up to the lens band, the verde over the head flush with its face.
- **Alcoves:** the north alcove is the south alcove mirrored (depth, doors, finishes); both built by one builder.
- **Bank signs:** a polished stainless prism, top at 8'-0", the glowing floors centred on its faces, the black numerals just under it and on the pier (condensed, never shorter, if a number would run past its end).
- **Hall stations:** the floor sign only over local banks' stations; the shuttles' stations at each end of each bank between its last two cars (at CE 17's end, one pier over).
- **No warden station on 78.**
- **The window head trim** sits at the window head, which on 78 is higher than the typical ceiling.
- **The west escalator well** has no guard rail.

### Escalators
- The handrail, glass and newels at the upper landing are at the landing's own height.
- The steps have risers.
- The floor stops at the landing plates' outer ends; the plates run the pair's full width. The slab is cut under the steps at every landing (a shallow pan under), never a strip of floor between the cut and a well.

### MER band (75 / 76)
- The washer-track projections slope from flush (bottom of 75's spandrel, top of 77's) to 7" at the band.
- Three column-cover seams above the band. The louver wall is louvers its full height (no exterior panels), mullions at 3'-4", vapour-tight lights on every 6th column.

### Exit signs
38. **Placement:**
    - Flush on the wall over the door they mark, or end-mounted on a wall where the user said so.
    - Never floating in space.
    - Mounted over a taller door's head, not inside the opening.

### Ceilings
39. **Over wells:** a ceiling stops at a well with a plaster fascia up to the slab, except along a wall.
40. **Plenums and rooms open to the structure** have no lay-in ceiling.

### Stairs
41. **[T] Flights meet their landings at every storey height**, including the 14' storeys. Slab openings are cut lane by lane.

## E. Floors and systems

42. **Base building only on the floors being built.** Tenant fit-outs (partitions, furniture) are done separately, later. Every built floor still gets the baseline systems:
    - fire alarm devices, sprinklers and riser;
    - power panels;
    - emergency lighting and exit signs.
43. **Systems follow the floor's own data.** A floor added later gets its fire alarm, power and exits from the shared code, without being hand-added to lists.
43a. **[T] Systems are whole networks, built to grow.** A building system (fire alarm, power, elevators, HVAC) is set up as its full topology in data: every panel, controller and link is a node with its parent, location and the floors it serves, including the ones not built yet (the fire alarm's head end at the fire command station, the regional MXL-VRs, every PSR). A new panel or floor plugs into that network and works without rewiring. Logic routes through it: a command acts on the panel's reach, outputs go through the node that really drives them, a node down or cut off behaves as the real one did (degrade modes), and other systems hang off its event bus instead of being called directly. (User, 2026-11-13.)
43b. **The fire alarm comes first among the systems.** On every floor, hero or not, its look, its logic (what is where and why, per the sheets: E-0xx floor sheets, E-1 legend, E-2 mounting details, E-3 wiring, E-14-17 / E-42 / E-55) and its function get the most care. Controls only where the real system had them: the floors' ATCs and TSCs are terminal cabinets; the keys are at the regional panel (75 MER, standing in on 78's freight lobby until the MER is built) and the fire command station. (User, 2026-11-13.)
43c. **Fire alarm equipment is finished work.** Every cabinet and box (PSR, amplifier, NTC, TSC, ATC, battery cabinet, the MER lineups, the tenant panel and TD, the warden / FD phones) is modelled in detail -- eased edges, hollow back box, door on its gasket with hinge and key lock, framed windows with the modules behind them -- opens onto real insides, and shows the system's live state on its LEDs / LCDs (alarm, alert, signals, power, battery, network, troubles). Anything the real equipment did that the model can do, it does. Photos (2 WTC 7th floor, the PSR closet) set the look; take them with a grain of salt where they are partial or mid-work. (User, 2026-11-13, 05:55.)
44. **[T] Elevators:** only built floors move. A car opens only where its hoistway has an entrance; a button for a floor it doesn't serve is a blank plate. Specifically:
    - On 77 and 79 only PE 78 and PE 79 have entrances, so the other bank A cars have blank plates for 77 and 79.
    - Shuttles PE 12–23 serve floors 1 and 78. CE 17 serves B1, 1, 44–74 and 78.
    - Bank D serves 101–107.
    - All zone III cars except FE 99 are present.
45. **Escalators:** each pair has one up and one down unit; the west pair runs 78↔77, the east pair 78↔79. They stop with the STOP button and restart with the key.
45a. **[T] Furniture (82 only, for now) is placed with extreme care.** Room by room as the plan labels the rooms (office, conference, computer room, model shop, files, storage, reception, open office); never in a doorway or a door's swing, never in a corridor or an aisle, never against the glass or in front of a wall device; chairs face their desks / tables; every chair can be sat in (use; Shift stands) and every door and chair can still be reached on foot. tools/furnish82.py checks all of it before it writes the layout. (User, 2026-11-13.)

## F. Controls and visibility

46. **Keep god mode and the touch controls.**
47. **Controls:** use is left click; Shift sprints (seated: stands up); Ctrl crouches. Hot keys (user, 2026-11-15): 1 outside Tower 1's main doors, 2 inside the plaza level's entry doors, 3 the fire command center, 7 the 78th floor sky lobby, 8 the 82nd floor elevator lobby, 9 the roof stair; G god mode; V the fixed aerial view from the north-east at the 78th floor's level.
48. **[T] Three storeys drawn inside, all of them from outside.** Inside, always the player's storey and the ones under and over it (four on a double-height MER storey), so whatever reaches into the next storey stays. Outside the tower in god mode, every built storey stays drawn at low detail (walls, slabs, columns; no fixtures) so the tower never reads as hollow; within 80' of the glass the three at eye level in full. (User, 2026-11-13.) Elevator cars are drawn only when they can be seen, and every car drawn with its doors open is lit.

## G. The site and the day (round 075 on)

49. **The site grid places everything outside 1 WTC.** The Port Authority's plans give points as N / W in feet; Tower A's centre (N 4802.495, W 10065.495) is the model's origin, `SITE.x(W)` / `SITE.z(N)` in 01_core.js turn a grid point into model x / z. Where a sheet gives coordinates they are used as written — nothing on the site is placed by scaling a scan when the grid gives it. (A-E-5 / A-E-6 / A-C-9; Tower B's centre 217'-0" east, 337'-0" south.)
50. **2 WTC is a copy of 1 WTC's outside** (user, 2026-11-20: "2 can be a copy of tower 1s shell, (just note that 43 and 67 are normal 12ft floors in 2 unlike 1wtc). Also no antenna on 2. bare roof is fine."). It is made from 1 WTC's skin as built (33_tower2.js), turned a quarter turn (1 WTC's east face is its north face): a change to 1 WTC's outside shows on 2 WTC without being built twice. What only 1 WTC has (its mast, what stands on its roof) is built with `ONLY1` set and is left out of the copy. 2 WTC is not built inside and cannot be entered.
51. **The day's facts are the user's; `docs/day_plan.md` holds them.** Times: 8:46:40, 9:03:11, 9:59:03, 10:28:22; each collapse 9–11 s. Every round that builds a stage of the day starts from that file. No people are shown — the building, the aircraft, fire, smoke and debris only. The collapses are choreographed from the record, not simulated.
52. **3–7 WTC are good generalized forms** (user, 2026-11-20: "GOOD QUALITY, but generalized models. 3d but they can just be basic forms"); they come after the two towers and the plaza.
53. **[T] The day is a function of the clock.** What an event of the day changes (a hole, fire, smoke, an aircraft's place, the flicker) is worked out from the clock's time every frame, so dragging the clock back puts it all back; only what a system does itself (the alarm it latched, a sound) happens as the clock passes the time, and is taken back when the clock is dragged back across it. (34_day.js; qa/t_day.js.)
54. **The impacts follow the drawings.** The holes are the NIST damage drawings read into masks (tools/day/holes.py -> data/impact.json); what is traced by hand is listed in the tool with its coordinates. Each aircraft's place and roll are solved from the drawing's wing tips, its speed, heading and descent are NIST's. Fire and smoke are generalized and said to be.
55. **No airline's name or emblem is drawn**; the two aircraft carry their schemes' colours and stripes only.
56. **The flicker and the alarm (user, 2026-11-20):** "when the planes hit, the building does have a quick power flicker (couple sec max) and the FA system monitors all blink a little too"; "the alarm DID sound on floors below impact but no FCC announcements were made just the automated alarm."
57. **The fire command station shows both towers (user, 2026-11-20):** "floors where alarms are tripped should have their button lightup and then floors where warden phones or FD phones are picked up should have those respective buttons flashing. (can be a few randomized except for floors that are built. those should have to be picked up for it to flash in the FCC)"; "two wtc should have the same FCC effects and alarms showing as 1 just for its respective info." The day's added floors and calls go through FA.EXT (30_fire.js), never around the panels' own logic.
58. **What an event breaks is hidden, not deleted.** The day's damage (35_damage.js) hides what was there (door leaves, their colliders) and shows what it became, both from the clock; nothing built before the event is removed from the world.
59. **The cars after 8:46:40 (user, 2026-11-20 16:07):** "random elevators should get stuck ... They all flicker and freeze or briefly fall but some will stop after breaks engage and then not restart. THEN theres a low random chance that if you switch the elevator on and off (either at FCC or the generator switch in the cab) that you can get it to start up again"; "the elevators with shafts damaged by the impact zone will not be usable"; "Some elevators won't have working breaks and also fall. I know PE8 was one of those." Their states (c.out / c.stuck / c.drop) show on every starter panel (16:10: "stopped or damaged elevators should be reflected at the starter panels").
60. **A tower's events touch only its own systems** (16:07: "only tower 2s backup panels in tower 1 flicker in the south tower impact. building 1s lights and own systems weren't affected").
61. **Nothing hangs from a surface that is not there** (user, 2026-11-20 17:14: "the ceiling damage elements are appearing as floating outside CE6 and 7"). Anything placed against the model -- hung from a ceiling, fixed to a wall, set on a floor -- is placed from the surface actually found there (`DMG.ceilAt`, `DMG.hitWall`); where none is found within reach, it is not placed.  No made-up heights. [T: t_day]
62. **The collapses are choreographed, not simulated, and cut the real model** (user, 2026-11-20 18:27: "just make sure its animated, lots of debris falling. thick smoke trailing the massive debris segments"). Each tower is drawn as built until its time; then the shaders cut it at the crush front and carry the upper block on its hinge (36_collapse.js; 02_mats.js COL_VS / COL_FS) -- no stand-in tower.  Every material that can be in a tower's footprint takes the cut: the lit and glass shaders by their code, the built-in materials patched at build.  The footprint reaches 5' beyond the glass line (the column covers stand 3'-10" out).  Debris, dust and the cloud are functions of the clock (RULES 53).  [T: t_collapse]
63. **What the record says and what the user says are both kept, and the difference asked** (2 WTC's tilt: NIST east / south, his "west / south-west").  Until he answers, the record is built and the choice is one named setting (COL.TILT2, COL.SPIRE).
64. **What glows shines through smoke** (user, 2026-11-23: "all of the lights and exit signs ... display as off after the 1st impact"). The smoke's fog takes lit surfaces, not emission: a lamp, a sign, a screen stays bright in the haze (02_mats.js: the fog mixes L x base, the emission added after it).  A light is out only when it is broken (LIGHT.dead + the shader's tDead) or its power is gone.  [T: t_077b]
65. **Damage appears when its cause reaches it, and where its cause was** (user, 2026-11-23: "it just spawns in before the explosions even happen" / "it was localized"). Every damage area has its own time (the blast's arrival down the shafts); broken lights are picked by distance from the blown entrances, nothing far away.  [T: t_077b]
66. **One fire, one map** (user, 2026-11-23: "no broken windows, no expanding fire" / the smoke "from the impact sides initially, but as fire spread ... from all sides"). Each tower's fire is a map of bays (20' x a floor) with the time each catches and burns out; the flames, the windows breaking, the soot up the face and the smoke all read that one map, so they spread together on the clock.  [T: t_077b]
67. **The site is placed by the grid and the registered sheets** (round 078). What stands outside the towers is placed from the site grid (RULES 49), from the user's marked concourse plan registered on both towers' column rings (the plaza buildings' overhangs and 30' grids, West Street's wall lines, the hotel) and from the paving sheets (the 1998 granite set is the plaza's paving: the user, 2026-11-23: "all good"). Readings are written down as they are read (`plans/site/r078/ANSWERS.md`): a sheet is not read twice from memory. [T: t_078]
68. **The site's works of art are plain stand-ins** (RULES C, "Artworks are not reproduced", applied out of doors): the bronze in the fountain, the stainless piece in the square's south-west, the black granite piece at the Church Street court and the 1993 memorial are forms of the model's own -- a ball on a drum, a slab, a block, a round pool -- of the right bulk where each stood, and said to be. An emblem is likewise not reproduced (6 WTC's pylon: a plain roundel with the house's name). [T: t_078]
69. **4, 5 and 6 WTC are one builder** (`PB.build(spec)`, 38_pb.js): a spec is the overhang's outline, the grid, the levels and the kind of wall. Every column of the grid stands from the plaza up (the user: "the columns all need to be present ... the normal grid resumes at plaza level and up"); the overhang is 15' beyond the outer row (6 WTC's west and south: 12'-6"); the arcade's ribs and vault spring from the outer row; on a street side the outer row and the shop front come down to the walk. They are not built inside. [T: t_078]
70. **One builder per kind of thing, across the site** (RULES 2, out of doors): the plaza's pylons are the West Street sign's builder (`CARPORT.pylon`), its railings the base's (`BASE.rail`), 2 WTC's stairs are 1 WTC's copied with its skin (33_tower2.js: RULES 50). A thing on the site that the model already builds is never drawn a second way.
71. **Ground that is not a box's top is a function** (`SITEG`, 03_world.js; `PLAZA.ground` / `PLAZA.level`): the square's pitch to the fountain, the court's ramps and steps, the streets' sloping walks. Whatever stands on the site asks `PLAZA.level(x, z)` for what it stands on -- no height is typed in twice. [T: t_078]
72. **The fountain runs by the clock** (the user, 2026-11-23: "it was running before the first impact and trickled out for a while in a reduced capacity and then stopped after about 10 mins or so"): `PLAZA.flow(t)`, RULES 53. [T: t_078]
73. **The player's `P` is never shadowed** (round 078: a module's own `P` made its `P.y` undefined and hid the whole site). A module's registry takes another name; likewise `g`, `M`, `E` keep their meanings inside a module.
74. **Where the user's 2001 recollection and an earlier sheet differ on what stood on the plaza, the 2001 state is built and the sheet's difference told** (the pylons: the 1998 sheets draw the earlier signs 22' - 23' out and 8' - 10' off the faces' middles; he places the 2001 ones on the middles, 10' - 15' out). For structure and dimensions the sheet still governs (RULES 15, 26).
75. **Out of doors is lit by the sky, also at the towers' feet** (user, 2026-11-23: "the tower lobbies went black it seems?"). The base's trees and bays over the plaza are outdoors (RULES 26): a layer of light whose probes lie inside solid covers is never used for them (02_mats.js).
76. **A building's roof is read from its roof plan and checked against an aerial photograph** (user, 2026-11-23: "be sure to check the roof plans and check them against real photos"): penthouses and bulkheads have the plan's sizes and stand over the cores they serve; what the plans do not give is said to be assumed.
77. **What a photograph shows of a later change wins over the original plans** (user, 2026-11-23: the Vesey escalator "was originally entirely stairs which is why the plans show that but an escalator was added -- also the stairs north of 6wtc were removed when 7 was built"). The plans place things; the 2001 state is built (RULES 15, 74).
78. **A site building is built in its own module from its own sheets, one element at a time, with its readings on disk first** (round 078A; the user, 2026-11-24 00:22 / 00:40: low-poly results, things "in a completely different spot than was mentioned", two-hour rounds). Before code: every sheet's numbers into `READINGS.md` and every photograph read one by one into `PHOTOS.md` beside them (`plans/site/r078a/4wtc/`); then the module (4 WTC: `40_wtc4.js`, `WTC4`), its parts checked in the real renderer at eye height against the photographs (cameras asked for `PLAZA.level` -- not guessed) and over the plan. A later sheet or photograph that moves something is written into the readings with the move (the PATH entrance: the 1993-95 plaza plan). The detail of the twins is the bar. [T: t_078]
