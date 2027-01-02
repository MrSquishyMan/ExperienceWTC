# WTC 1 rebuild — standing rules

Read the sections the reading guide below marks **Always** at the start of a conversation, and the others when the work reaches what they cover.  
Each rule applies everywhere it can apply: every floor, every instance, every future addition. It does not apply only where it was first reported.

**Reading guide** (v2.2 handoff): every rule stands; this says where to look first.
- **Always:** A (how the work is done), B (sources), H (structure), I (foundations, materials, light), J (framing: 110 – 152 are the
  latest.  110 – 120 from the B4 rounds: strings, connections, every joint looked at, every end touching its support, concrete cut round
  what passes, edges as close as the sheets allow, every view of a sheet read before it is reported.  121 – 126 from B5 and B3: what is
  welded to a face stands on it, no concrete round the columns and no walls, a Book 6 detail is the connection's picture, an offset
  judged by its strings and neighbours, no steel face in a concrete face, every part of every member there.  127 – 129: casings run whole, the same
  shaft on every level, (+4) over the floor.  130 – 137: every scheduled bolt, every view of a detail,
  beams in open elevator shafts bare, the arch. plan decides a wall, a walkable way is walked, a smudged string judged by its neighbours,
  a finished level checked whole.  138 – 146: one finish floor, casings to the floor and joined clean, curbs where the note points,
  ladders taken with E, a wall's joints by its own schedule, a slab cast round a bare flange, mirrored joints compared,
  floors of one generator looked at side by side.  148 – 152: the disciplines read against each other, a connector where it is held, concrete
  cast on to the column, a detail's figures checked against each other).
- **For rendering, light, materials and performance:** C and G, with `docs/rendering_standard.md`.
- **When those elements are built:** D (doors, lobbies, devices, escalators, stairs ...), E (floors and systems), F (controls).

Tags:
- **[T]** marks a rule the QA suite checks automatically (`python3 qa/run.py`: offline checks in `qa/checks.ts`, browser checks in `qa/run.py`). In v2 the [T] checks are rebuilt with the floors they apply to: a rule gets its automatic check in the round its first instance is built. A new rule that can be checked gets a line there in the same round.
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
5. **Data drives floors.** A floor is its data (solids and emitters, each naming its source) built by the shared generators. No hand-kept floor lists, and no per-floor copies of shared logic.
6. **Optimise as you go.** Keep in mind that the project will grow to many more floors:
   - Merge static geometry.
   - Don't build faces nobody can see.
   - Share geometries and materials.
   - Keep draw calls and file size in mind.
   - do not sacrifice quality for performance, but optimize to boost quality. 

### Verifying
7. **Check before delivering.**
   - Run `python3 qa/run.py` (offline checks, browser checks, reference views). Every line must read `ok`.
   - Look at screenshots of everything changed, taken from several angles and close up, not only the one expected view.
   - Look for problems rather than for confirmation.
8. **Share screenshots as the work goes**, not only at the end- Routine progress shots help identify bugs, visual disconnects, and errors before they are even committed.

### Instructions and questions
9. **Read precise instructions back.** When the user gives exact geometry, restate it in a line or two before building it. Don't fill gaps with "typical" construction where the user has said something specific.
10. **Ask when unsure.** Put all questions at the start of a round. When the user is away, take the most reasonable reading, say so, and continue.
11. **Don't add unrequested things, but do due diligence.** If something unrequested seems needed, propose it; don't just build it. Flag anything filled in from general knowledge or outside sources instead of the user's references.

### Delivering and safety
12. **Delivery each round** (`PROCESS.md` §3): update `HANDOFF.md`; one commit with the attribution lines, titled with the round's version (v2.x.y) and pushed to `main`; send the build and the screenshots.
13. **Privacy:** the user's email address is private and is never put into anything external.
143. **No file of the user's is opened except under `Dropbox/WTC/`. Absolute, no exceptions** (2026-12-19, the user: "you absolutely unequivocally may not
    open any file other then dropbox/wtc/").  It holds in every place the work happens (desktop, Remote Control, cloud) and through every tool (file reading,
    the shell, the Dropbox connector, the browser, scripts):
    - **In Dropbox:** only `/WTC` and what is inside it, only read: no other folder or file is opened, listed or searched, through the connector or on the disk
      (a search is scoped to `/WTC`), and nothing anywhere in Dropbox is moved, written, shared or deleted.
      **One exception (the user, 2026-12-23: "Yes, add it"):** new builds of the packaged game are written into `/WTC/10 - ExperienceWTC/Builds`.  Nothing else
      is written there, no older build is deleted without asking, and the rest of Dropbox stays only read.
    - **On the computer:** only the project itself (this repository) and `D:\Users\<user>\Dropbox\WTC`.  The programs the work runs (Unreal Engine, Visual
      Studio and its compilers, Python, Node, the browser QA drives) are run, and only their own install folders are looked in, to see how they work.  Nothing
      else is opened or listed: no Documents, Desktop, Downloads or Pictures, no other drive, folder or repository, no other program's own files or settings
      (on 2026-12-19 the Dropbox app's account file was read to see which account syncs: never again), no browser data, no mail.
    - **If a task seems to need anything outside,** it stops and asks the user, naming the exact file and why; it does not look first.

## B. Sources

14. **The user's drawings and answers come first.** Measure from them; don't eyeball.
15. **Where plans disagree, the plan (and its revisions) dated closest to 9/11/2001 wins.**
    - Photos generally will override a plan, provided its not something from a completely different time period or project. For example a photo from the construction wouldn't override a plan from a renovation project in 2000, BUT a photo from 1970 during construction WOULD override a plan from 1969 during construction of the same area/location.  
    - A photo that post-dates the plan wins for finishes (same applies regarding relation of references and project times).
16. **Tower B sheets are usable for Tower A** when they are the better copy. Ignore Tower B's labels and orientation (for example, A-AB-227's bank labels) When using Tower B drawings in place of Tower A's, always verify against the elements of Tower A's plans that are readable.
17. **Most sheets, especially lower quality scans, need extra care and attention** Read them twice, and where you find confusion, try different variations until something works and has the highest probability of being the case.
18. **The user's "Minecraft" builds show location and premise only, not exact geometry or finishes. Minecraft is a 1m^3 voxel sandbox game. So angles will appear as staggered when in reality they are flat lines. Some corners will be accurate, others maybe not in that regard.**
19. **Floor elevations come from the floor table** (`data/floors.ts`, from the user's `wtc_floors.xlsx` via legacy `EL_A`). Never assume a 12' module.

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
    - The crown's ribs are strips of cladding (2 1/4" aluminum bars on the face), never surfaces (the user, 2026-11-14: "they are strips of cladding not surfaces on the facade"). The 108 / 110 spandrels stay where they are; only the gap behind each rib past the band's edge (between the rib and its odd column) is filled, with spandrel panel in the spandrel's own plane -- the band does not rise, the arches stay open (the user: "it fills the gaps ONLY behind the gaps").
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
    - The fire command center: SIZES from the WTC-861.089 sheets, what is SEEN (colors, cabinet faces, the console's face) from the 2001 photographs; loose things in the photographs (hoses, hats, papers on desks) are not built; pinned sheets are plain stand-ins. Its elevator panel reads the model's cars live.
    - (round 068) A car's line is its DRAWN car / door center (the lobby's dimension string A-AB-251, which agrees with A-B-137's car boxes), not its hoistway's center: the shuttles' cars sit off-centre in their shafts toward the pair's shared wall (side counterweights). Every entrance of a car on every floor stands on that one line (qa: all entrances on their cars).
    - (round 068) Z-fighting is checked TWICE: qa/t_zfight.js (the builder's face log, now the base's storeys too, with each face's source line under window.__SRC) and qa/t_zgpu.js (the screen: every mesh drawn with its own id and depth, then peeled -- run it with REAL=1, the real three.js r128 the user supplied, for what the browser actually shows). Two surfaces never share a plane; a face that would (a slab edge on a wall face, a lining in a cut, a casing inside a casing) is tucked 1/4" inside the solid it meets or not built.
    - (round 068a) A car with doors at both ends is as long as from its front door line to its rear door line, and every one of its entrances closes on its car (no gap between cab doors and hoistway doors) -- checked by qa: the door line of each entrance against the car's face.
    - (round 068a) Every recessed elevator entrance is built ONE way: its frame face 2" back from the wall, the wall above it recessed 2" over exactly the frame's width up to the ceiling, the returns running up with it -- no soffit, no ledge.
    - (round 068a) The base's walls line up story to story: the concourse level's perimeter wall has its lobby face on the plaza casings' face (DG - 1'-1 7/16"); what is placed from that face (the fire command centre, the visitor desk's step, the barrier, the ring rib and outer ring of lights) moves with it.
    - (round 069) Whatever the base's view rule draws, it draws every band under floor 10 too -- a moving part tagged to a band (escalator steps) must be visible from the floors it serves; a test checks it from the floor.
    - (round 069) A scan is measured at its own scale, taken from two structural points on the sheet (columns), never from a scale assumed earlier; the scale and the points are written in the code's comment.
    - (round 069a) The lobby's corners (A-AB-267 B): marble on the diagonal from window jamb to window jamb, the corner columns behind it; never a flat casing between the last window and the diagonal.
    - (round 070) The fire command center: P1's chain of dimensions places everything (from the corner diagonal's line and the north wall); the fire alarm cabinets are four groups -- WTC 1 PRIMARY (the model's head end), CONCOURSE / SUB-GRADE / WTC 2 BACK-UP (not wired: their buildings are not in the model); the elevator readouts and the cars' keys belong to the STARTER console's south run (zone I banks + the shuttles only), never to the fire command console.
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

## G. The v2 engine (v2.0.1)

49. **Light has three sources only:** emitters (a fixture's luminous face, in lumens, on its circuit), the sun, and the sky through openings and glass. No material, shader or setting adds light (no ambient, no fill, no glow); a lens shows the luminance it emits and nothing more. Until Electrical gives circuits their switching, fixtures are simply on.
50. **Everything built is a solid or an emitter in the world model, with its source.** The same entry is what is drawn, what light is traced against and what stops the player. A solid's faces that cannot be seen are not built.
51. **The ENGINE TEST LAB is not the building.** It proves and calibrates the engine; nothing in it is evidence for anything at the WTC.  (v2.7.3: the lab went with the traced light engine; both are at the tag `v2.7.2`.)
52. **QA pictures of the WebGPU path are taken offscreen** (`?offscreen`, `__WTC.snapshot()`): headless Chrome on Claude's machine cannot present a WebGPU canvas. The WebGL2 path is checked on the real canvas.


## H. Structure (v2.0.2)

53. **[T] Joints that are meant to be inside.** Only a joint the drawings show as embedded may overlap, and each kind is listed with its reason in `EMBED` (`qa/checks.ts`). Members that meet are cut to their joint details (cut solids, rule 74), not overlapped. Steel cast in concrete is built hidden and is not checked against the concrete around it. Everything else stops at the face it meets (beam ends at column faces; ends on girders coped clear of the girder's flanges). The overlap check is exact for leaning members.
54. **Steel at its true section.** Rolled shapes from `SHAPES` (`src/gen/steel.ts`, AISC dimensions), built-up members from their detail (type G: Book 1, 1-A2-57). A size not yet read is marked ASSUMED in the solid's source and listed in HANDOFF §6a.
55. **The originals govern** (the user, v2.0.2). The user's Revit sheets are the working positions; where an original differs, the original wins and the difference is listed for the user (HANDOFF §6a). Positions are in the foundation drawings' coordinates (PA N/W, decimal feet).
56. **What is buried is still built** (footings, grillages, base plates, column stubs below the slab), at a coarse lightmap texel (2 ft), and every footing sits in its own pit in the rock.
57. **Reading framing plans (the user, v2.0.3).** A beam line stopping short of a column or girder is a connection: carry it to the face / girder. A line running past, or meeting another against a face, is not connected. An element with no elevation takes the standard in the notes, the title or the working area. Read dimension lines and notes before tracing a scan.
58. **Encased steel (the user, v2.0.3).** Structural framing members are encased in concrete (columns only where a detail says so). The steel is still built, hidden (no faces, not traced, not walked into); what is seen and traced is its casing, sized from the details.
59. **[T] Concrete laid in plan layers** (slab, grade beam, trench walls and floors, pit walls and floors) is cut into non-overlapping cells (`planCells`), and a cell's side is built only where it looks onto something lower.
60. **Cover what is worked on (the user, v2.0.4).** Structural work on a level includes the floor above it (its ceiling): B4 brings B3's floor. Every slab carries its openings (stairs, elevators, plenums, shafts, slots) from the concrete plans.
61. **Scans are registered, not eyeballed.** A scanned plan is fitted to the tower frame on its columns (`tools/plans/register_ring.py`, `register_core.py`) before anything is read off it, and the fit's error is noted with what was read.
62. **Beam tops meet the slab's underside** (the user, v2.0.6). A beam's casing stops at the slab's underside; nothing of the framing is cast into the slab except a member the drawings set up into it.
63. **Vertical members run unbroken** from where they start to where they stop (the user, v2.0.6): slabs, casings and curbs are cut round them, never the column round a slab.
64. **[T] No z-fighting**: no two built faces may be coplanar, face the same way and share area (checked in `qa/checks.ts`).
65. **Scans: repetition before tracing** (the user, v2.0.6). A level drawn only as a scan takes the framing of the clean sheets above / below where the scan confirms it, and in doubt; members only the scan shows are taken only when unmistakably drawn. Annotation (dimension, leader, grid) lines are never members.
66. **Level of detail** (the user, v2.0.6): aim at 50–60% of real (geometry and texture) through each zone's passes and 80% at its final structural pass.
67. **The user's Revit sheets come as vector PDF (DXF = the same geometry).** Read them by line class: 1.296 pt cut outlines, 0.864 pt steel, 0.24 pt hatches (dark = masonry, mid-grey = concrete), 0.36 pt overhead / hidden. Register on the steel columns (`rvt_plan.py`); a hatched enclosed region is solid, an unhatched one is a void.
68. **Walls rise to the structure over them**: from the floor to the underside of the slab or beam casing above each piece, never through it.
69. **Delivery: `release/WTC1.html`** is rebuilt and committed every round, and sent to the user as a file in the chat at the end of the round (the user, v2.0.9).  (Since v2.22.10 it loads its floors: opened as a file it has them from the page's own web address, so it needs a connection.) Artifacts are not published any more.
70. **Walls off a scan:** heavy strokes only (a wall is ≥ ~5" of ink and ≥ 3 ft long once the columns are cleared). Thickness snaps to the set the user dimensioned (A-A-8: 3", 4", 6", 8", 12", 16"). A gap the sheet inks is wall; an un-inked gap is a door or opening and stays open. A wall the user's Revit already gives is repeated, not re-read.
71. **Sloped plan geometry:** straight runs are solids along their centre lines, mitred where two meet (cut through the meeting points of their inner faces and of their outer faces) and cut at the face of a run they stop against; no overlap, no offset tops. The terrain follows a non-rectilinear outline exactly: `excavatePoly(…, exact)` digs the cells the outline crosses and builds the ground outside it back as cut solids.
72. **Read every sheet to the last dimension, and keep the reading.** Each sheet set used gets a reading file under `docs/readings/` listing every dimension, piece, type and note taken off it, with its sheet number. Nothing is built that the sheets don't show (no assumed web or plate); what a sheet leaves unclear is marked ASSUMED there and in the solid's source (the user, v2.0.12).
73. **Geometry is never economized** (the user, v2.0.13: "I care more about how it looks than performance"). Round things are round (a pipe ring is 96 sectors, a hole's plate is closed on it by chords), tapers are exact, not stepped, and no member is simplified to save triangles or solids.
74. **Joints are cut as the details draw them.** A solid may carry up to 4 cut planes (`cuts` on `SolidDef`, built from a 2-D outline by `polyPlate`, `src/gen/plate.ts`); the engine traces and lights the cut faces exactly. Ends are cut horizontally, vertically, on a mitre or on the edge of the member running through, per the joint details (1-A2-60 .. 66 for the exterior wall); members never poke through each other or past a corner.
75. **Build each plate whole, then hide what can't be seen** (the user, v2.0.15). Generators build members plate by plate at their true sections. After the area is built, `cullHidden` (`src/world/cull.ts`) turns off every face that lies against another solid all over, or looks into a cavity the generator declares sealed (ground below, a cap or butt plate above). A face with any part open to view stays. Never hide a face by guessing: an open end (the 8000 corner columns' outside strip) is not a sealed cavity.
76. **A solid's lightmap texel** (`texel`) may be finer or coarser than the default; it scales with the atlas. Small parts get fine texels so they light cleanly: pipe sleeves 1", fillets 3", base wings 2".

## I. Foundations, materials and light (v2.1)

77. **Structural vs architectural concrete** (the user, v2.14; it was split otherwise from v2.1.1): **structural** = the floor slabs and what
    is cast with them (bands, downstands, ledges), the encasements of steel (casings, collars, base plate encasements, the grade beam), certain
    walls (the elevator and escalator pits, foundation walls) and the foundations, the PATH side's slabs too; **architectural** = concrete walls,
    curbs, finish floor ramps, raised finish floors, equipment pads, the stairs' fill.  The structure has two switches: its framing (steel, deck,
    gratings; with the slurry wall and the ground) is always shown, its concrete is a layer by itself (`src/world/layers.ts` `CONCRETE`: by the
    piece's tag; a new kind of cast piece is added there).
78. **No column, no footing** (the user, v2.1.15). A footing, pit, plate, grillage or anchor is built only under a column that reaches
    it. Old sheets draw footings for columns that never reached the rock (R-74's 607 / 907, from the time the N/S posts were to be
    temporary): left out. The N/S posts stayed and keep theirs.
79. **Assume Tower B from Tower A where no sheet exists** (the user, v2.1.3), and say so in the source. Most of Tower B's structural
    set and the foundation set are not in hand (SCB-1, R-75 among them): don't ask for sheets the missing lists already name.
80. **Plans are not always right** (the user, v2.1.3): check a sheet against its neighbours, the photos and the other tower; where
    they disagree, say which was followed and why.
81. **Two concretes** (the user, v2.1.13): smooth (`slab_trowel`: every slab, floor and cast wall) and rough (`concrete_rough`:
    footings, encasements, casings, the grade beam, piers, track slabs, sidewalks, raw concrete). No third. The slurry wall keeps its
    own tan, aged scan (deliberate, the user, v2.1.14). Concrete, block and brick are matte: they do not reflect (MatDef `rough` /
    `spec`); give every new surface its real relief (`bump`) and check its sheen at grazing angles.
82. **A wall that turns to block stays block** (the user, v2.1.15): on the PATH side concrete to El 249'-6", then concrete block to
    the underside of the slab over it; no concrete cap. Column cases follow the walls.
83. **Surfaces continue across pieces** (the user, v2.1.15: "as if they were the same"; "real life in a computer"). A floor or wall
    built of many solids must read as one surface: textures run in world coordinates (mesher), coplanar pieces share their light
    (plane groups, `src/light/prepare.ts`), touching sides are culled (`cullHidden` on every builder's tags in `site.ts`). Build
    pieces of one surface coplanar and touching; a new builder's tag family is added to the cull.
84. **Light falls evenly unless something blocks it** (the user, v2.1.15). No black texels, seams or blotches where pieces meet;
    a dark spot must have a cause in the geometry. Lighting work keeps the rendering standard (`docs/rendering_standard.md`):
    measure before and after, physical causes over added effects, not costly at run time.
85. **Everything is solid** (the user, v2.1.15): nothing can be walked through; an opening admits the body only as the real one would
    (a 2'-0" x 4'-0" access opening only crouched). Check new openings with the walk harness.
86. **Members meet what they connect to** (the user, v2.1.15). Where a drawing's fabrication detail leaves a member visibly short
    of the column or plate it is welded to (the exterior wall's webs, 3" short with a 9 1/4" taper), it is run to the face; note
    the drawing's detail in the source.
87. **Hold the architecture** (the user, v2.1.15): build no more architectural components (stairs, rooms, finishes) beyond what
    the structural work needs until the user says. Existing ones stay.
88. **The playable build goes into the chat every round** as `release/WTC1.html` (the user's standing preference), besides GitHub
    and Pages; check the Pages deploy after each push and re-dispatch it if GitHub's side failed.
89. **Light does not pass through what is solid** (the user, v2.1.16): no filter, fill or interpolation may carry light across a wall
    or any occluder standing on a surface (the light engine's reach masks); an enclosed space is dark unless a real opening lights it.
90. **Members meet the plate they butt** (v2.1.16): where a column carries cover plates, a member's face plate stops on the cover
    plate's edge, over the column's face, never at the column's side with a gap.
91. **Layers switch in place** (the user, v2.1.16): showing or hiding a layer never rebuilds the level or recompiles shaders; every
    layer is built, a hidden one is switched off for drawing, collision and light. The hidden-face cull counts only structural
    solids or the face's own layer as covering it.
92. **A plate is whole unless the drawings splice it** (the user, v2.1.19): a member drawn as one plate is built as one solid (or
    one plate and the detail at its edge); never cut it into pieces whose ends show as splices to fit a detail.
93. **Covered texels never show** (v2.1.20): the drawn lightmap is filtered over valid texels only; a texel inside what covers it
    only fills the chart, and no fix may rely on its value reaching a visible surface.
94. **Dimension strings over scaling** (the user, v2.1.20): where a sheet dimensions a wall, its pilasters or an opening, build from
    the strings (and the wall's drawn thickness), not from positions scaled off the registered plan.
95. **The user's photo of a detail is read literally** (the user, v2.1.19): when he sends a photo or a weld detail with a correction,
    build what the picture shows and what his words say ("extends past" = stands proud of; a stated slope is built to its numbers);
    if a re-reading of the sheet disagrees, ask before building the sheet's version. A correction from the user's friend is the
    user's when he passes it on.

## J. Framing (v2.2)

96. **Framing goes level by level** (the user, v2.2): a level's framing, then its encasements and slab (the SCA sheets; concrete in the
    architectural layer), then the next level. Tower A to the 9th floor's slab, then Tower B (its own sheets and construction photos,
    Tower A where none).
97. **Every beam from its number** (the user, v2.2): the plan gives the number, the shape and any offset (for the beam or each end); Book 5
    (5-AB1) gives the shape, type, Fy, plates, studs and the support at each end; the shape is checked against the 1966 Manual. Read the
    number on the original (registered scan), not the redraft; where the number, type, purpose or elevation is uncertain, ask. A beam
    with two offsets slopes between them.
98. **Top of steel meets the slab above** (the user, v2.2): the plan's elevation is the top of steel (note 1 of each sheet for the
    typical); a 4 1/2" slab over a +13'-2" beam under a +13'-6" floor overlaps it 1/2" (stability): keep the sheet's numbers.
99. **Members meet what they frame into** (the user, v2.2): plan lines stop short of columns and girders, the members do not. Carry each
    end to the column's face as built (plate by plate) or the girder's web, cope where flanges meet; a line running beside a column
    butts its neighbour on the column's centre line (a side connection, detail 350 family). Nothing frames into a plate that stands in
    the way (a brace's face plate on a column): stop on it.
100. **Connections are built** (the user, v2.2): every support Book 5 names, from its Book 6 detail (or the standard framed connection
    for a reaction in kips: the 1966 Manual, 3/4" A325, Book 20 general notes); studs where they could be seen with the architecture
    off. Revisions after fabrication (Book 19) and Book 20's details govern the members they name.
101. **A connection's parts touch what they join and nothing else** (v2.2.2): a bolt passes every plate and web on its line (one bolt
    where two ends meet a girder back to back), its head and nut stand clear; a seat stays on the face it is welded to; an end's
    detail that names a column goes to that column. Where a sheet is missing, build the family's nearest scheduled size, say so in
    the part's source and ask.
102. **Audit a level before its concrete** (v2.2.5): run `tools/plans/audit_b5.py` (or the level's own) and lay every member over the
    registered framing scan; read the overlay tile by tile. A member off its scan line is wrong however well it connects.
103. **A tag stands only where its leader points** (v2.2.8, the user): a detail tag on a plan ("P02A 6-AB2-25 Typ.", "19-A-926")
    applies to the members or columns its leader lines touch; "Typ." means typical *to those points*, never "every similar place".
    Trace each leader to its end before building a detail, and build nothing at points no leader reaches.
104. **The typical plans' corners** (v2.2.9, the user): every strut / brace web half, F stem and spandrel PL2 flange, both towers,
    stands 3" off the column face at its face plate with its corner cut back as the typical plans draw it (1-A2-46 / 48 / 50 / 53 /
    55 / 57 and 1-B2-58 .. 68: webs 9 1/4" to the lap, F stems 4", spandrel flanges 5"); a sloping brace's end is square to it, its
    nearest corner 3" off. v2.1.15 - v2.2.8 ran them square to the faces: wrong. Check with `tools/plans/strut_ends.ts` (OFF=3).
    The lap carries its bolts (v2.2.10): 3/4" A325 in slots on the centre line, the first 1'-3 1/4" from each column face; struts
    5 equal spaces for 10'-0" columns, 3 for 6'-8"; braces 8 and 6 (`src/gen/bolt.ts` boltAlong for any axis).
105. **Light-engine changes are proven in the site, then on the user's GPU** (v2.2.12): the lab on SwiftShader shows only that the
    kernels agree. Render the site's views at the same sweep counts before and after (the first sweep as well as a settled one),
    show them, and ask the user for the benchmark (B) before calling a change to how light fills in an improvement.  (v2.7.3: the browser build has no light engine; the same
    standard holds for the lighting in Unreal, the engine since v2.7.5: the same site views before and after, at the same moments, and the benchmark before calling it better.)
106. **Encasing never moves or lengthens the steel** (v2.2.15, the user): a casing runs 2" (its cover) past its steel's end and no
    further; where that end lands on another beam's casing strip it stops flush with that strip's far face. A shallower casing meeting
    a deeper one whose soffit is higher runs on under it to that soffit; a casing another beam ends at is widened on that side by the
    cover, flush along its length (no steel left bare). Concrete is cast tight round pipes through it. Check with a bare-steel audit.
107. **A slab edge over a wall runs straight across the columns' fronts** (v2.2.15, the user): where an edge passes a column's face,
    the slab and its edge casing are filled out in front of the column to the straight edge (it was cast on the wall below), never
    notched round it.
108. **Stairs are built as fabricated** (v2.2.15, the user's reference photo): stringers, grating treads with nosings, handrails both
    sides, the clips, bolts and anchors that hold them; B5's iron stairs unpainted (the user, v2.6.8); a stair climbs square to the face it rises to.
109. **A type-700 beam's plan elevation is its plate's top** (v2.2.17, Book 5 5-AB2-24): PL 1 rides the top flange and its top is the
    "top of beam" on the framing plan, so the beam itself stands the plate's thickness lower; a beam framing into a type-700 girder is
    coped across the girder's plate as well as its flanges, and the plate stops short of what its own width meets (a girder's plate,
    a column face, another plate).
110. **A Revit line gives the place, the scan gives the number, Book 5 gives the member** (v2.2.17): where the user's Revit and Book 5
    disagree on a shape, Book 5 governs; members the Revit leaves out are placed from the sheet's dimension strings, never from the
    scan's drawn position (the registration is good to about a foot, not an inch).
111. **Every member's position comes from its dimension string** (v2.2.18, the user: "following the dimension lines and EXACT specs"):
    each beam is placed from the ordinate string the sheet gives it (from the east / south reference lines), read beam by beam and
    logged; a line with no string of its own lies on a column line whose string or schedule fixes it.  A Revit line, the scan's drawn
    place or a registration is never the source of a position, only a guide to which line a string belongs to.
112. **A girder is not framed into a beam that ends on it** (v2.2.19, the user's screenshot at 1100 / 1109 / 1200 / 1209): where a
    beam from a perimeter column ends on a girder's line away from any column, it frames into the girder; the girder runs on to its
    own support.  A beam end left hanging on a column side or in the air is never accepted: every end is checked against its sheet
    and its Book 5 / Book 6 support.
113. **A connection is the one its sheet draws for that beam** (v2.2.20, the user at 704): where a Book 6 sheet names several
    sections, the section is the one drawn for the beam on the side it comes from (the plan's section marks), not the one whose A
    happens to be nearest; a beam the plan runs to a girder's web is framed into that web (its flanges coped), never seated beside
    a column instead.  Sheets are read at 200 dpi where a detail is unclear.
114. **Two connections never collide:** beams from both sides of a girder share bolts where their outstanding legs lie back to back
    (one bolt line, one 3" row grid, each beam its full count); a bolt is never placed in a web (an odd count puts the last bolt on
    one gage line); a splice's bolts step clear of a web landing on them; plates stop clear of a neighbour's seat.
115. **Every joint is looked at** before a commit that touches connections: contact sheets of every joint (from above, from below,
    and a section past the web), plus the offline overlap / z-fight / floating checks.
116. **Every end touches what carries it** (v2.2.21, the user: "make sure each beam actually connects to something at both ends"):
    each beam end's connection pieces must touch its column (for a column end) or its girder; a seat or plate that touches only its
    own beam is a hanging connection and is never shipped.  A beam whose line runs past a column to a girder frames into the girder's
    web; it is not stopped short on a seat beside the column.
117. **Concrete is cut round what passes through it, read off the built site** (v2.2.21; v2.3.2): the slab's holes come from each
    solid's own footprint inside the slab's band (`tools/plans/band_dump.ts`): a box column's whole outline (never concrete inside it),
    a wide flange's flanges and web (concrete between them); steel the concrete is poured round (braces, corner channels, the (+4)
    members, studs, connections) is cast in, listed in the checks' EMBED.  Every edge on a 1/16" grid, except where it meets a steel
    face exactly (then the face's own value), so no sliver is left between two faces a hair apart.
118. **An edge is as close as the sheets allow** (v2.3, the user: "3" is far too much. even 1" is too much"): an opening's edge from
    its string; else from the beam flange or column face it is drawn on; else measured off the scan relative to the column or beam
    drawn beside it (a scan's fit can be several inches off locally), never off the fit alone.  The method is noted per edge, and the
    built openings are drawn over the scans to check them before a commit.
119. **A sheet is read in all its views before it is reported** (v2.3.4): a detail's plan, its sections and its table are read
    together at 200 dpi (which beam each section cuts, which way it looks) before telling the user what the sheet says; v2.3.1 reported
    715's framing backwards from the plan alone.
120. **Structure now, architecture later** (the user, v2.3): walls, doors, ceilings and lights wait for the architecture; railings at openings
    go in with the structure (the user, v2.6.7: "not as intrusive as walls"): yellow as a rule, black in elevator shafts, unpainted inside the plenums and on B5's
    plenum roofs; iron ladders black (v2.6.8); a rail stands only on the sides its sheet draws open (the others get block walls);
    concrete tied directly to the structure (curbs, pads, ramps, encasements, down-stands) is built with the structure.

121. **What is welded to a face stands on that face** (v2.4.2, the user at 804: "physically impossible"): a seat angle, top clip,
    stiffener or tee welded to a column stays within the column's outline across the beam, sliding along the face if the beam runs past
    the column's edge; only a plate resting on such a stiffener may bridge out under the beam.  A clip or angle built for a casing touches
    the steel it belongs to, so it never floats when the architecture is hidden.  Exception, where the detail draws it so (v2.4.8:
    6-AB1-65.3 260C, 6-AB2-174 529A): a seat under a beam at the face's end keeps its full length centred on the beam, past the corner,
    with half or more of it welded on the face (529A's 8B: welded to the flange's face and its tip).  Every bolt clamps steel: its head
    and nut on steel, its grip through two pieces (`tools/plans/bolt_grip.ts`).

122. **No concrete round the columns; no walls with the structure** (v2.5.2, the user: "take all of these encased column things
    out ... I told you no walls"; replaces v2.4.4's column wraps).  Concrete is built only where a sheet draws it: the slabs, the beams'
    casings (2" cover, 3" bottom cover in Tower A's cores floor 9 and below, 8-AB3-2.1 note 1), the step walls in the slab changes
    (8-AB4-8.1 B-B), bands, curbs, ramps, down-stands and encasements a section draws.  Nothing wraps a column unless a sheet draws that
    column's encasement and its note can be named (8-AB4-2.2's casing round 501 at its base is one); the columns get CMU with the
    architecture.  Block walls a concrete plan only points to ("For block wall see Arch. Dwgs.") wait for the architecture.  An
    opening's sides come from its strings or the beam rule (118), never moved to a column.  A level's concrete comes from that level's
    SC- plan: nothing is cased because another level or detail did it (v2.5.3: the channels outside the wall were cased from a Book 8
    section SCA-2 does not call).  No concrete inside a column's outline (its lips, between its flanges).

123. **A Book 6 detail is the connection's picture** (v2.5.8, the user at 2707: "the drawing books ARE the visual of that connection, so
    as long as you can understand what it's conveying then you should replicate that"): read what the detail conveys (which member
    passes and which frames in, where each plate, angle and bolt row sits) and build that on the members as the plan places them, even
    where the standard detail is drawn schematically or names its members only by role.  Where two members carry the same mark at one
    joint (310A on 2721 and on 2689), it is one connection built from both sides to the detail's one drawing, each plate where its plan
    draws it (v2.5.12: PL P on the passing beam from the column's face to its web, PL R beyond the web over the beam framing in).

124. **A drawn offset is judged by its strings and its neighbours** (v2.5.12, the B3 review): every member is measured on the scan with
    a local registration (each column's drawn box matched to its centre, `tools/plans/review_b3/`), which still reads +-3 – 5".  A flag
    past about 3" is checked against the member's strings, its casing on the SC- plan and its detail; neighbours displaced the same way
    mean the drawing is off, not the member.  A witness string belongs to the line its tick touches, which can be the next row's
    (v2.5.12: "106'-7"" was 2696's, not 2689's).  A member moves only where its line, its casing and its detail agree on the new place.

125. **No steel face lies in a concrete face** (v2.5.11, the user's view down B3's pit: flicker): where steel reaches a slab's top or a
    band's face (a (+4) member's top flange, a clip's leg), the concrete stops on the steel's underside round it.
    `tools/plans/zfight_scan.ts` lists the shared faces (the site check's EMBED skips them; `VIS=18`: only those that can be seen, v2.8.6); run it after any concrete or steel change.

126. **Every part of every member is there** (v2.5.11, the user: "between columns 902 and 1002 / 907 and 1007 the beams have no web"):
    a change to a shape generator is checked on members of every kind, skewed ones included (a length rounded past the end dropped three
    skewed beams' whole webs, and 2655's angles had nothing to bolt to).  The joint views a round looks at (115) are drawn with a real
    depth buffer (`tools/plans/joint_render.py`; matplotlib's sort misdrew joints), from above, below and both sides.

127. **Beam casings run whole** (v2.6.1, the user: "most stopping at centered points on joints or being limited to a finite dimension
    around the beam which just isn't accurate. the ends were generally flush with one another, if something had to be slightly thicker
    to line up its okay"): a run of members in line has one pair of faces and one soffit class (the wider's / the deeper's); a casing ends
    on the far face of the casing it meets, on its partner's end, on a closed corner or on the column's face, never at a centre line or
    2" past the steel.  Checked by looking straight up at the whole soffit (`tools/plans/view.py`).

128. **The same shaft has the same edges on every level** (v2.6.1, the user: "most of the slab openings are not perfectly consistent
    across each level"): an edge is read on every level's SC- sheet side by side and the one string is used on all of them; beside a core
    column the edge stands 3" off its face (the sheets' "3"", 8-AB1-6 / 8-AB1-7).  No opening follows a diagonal brace: the braces are
    cast into the band (the column only is cut round).

129. **"(+4)" is 4" over the finished floor** (v2.6.1, the user: "yes 4" a.f.f."; 8-AB3-8.1 A-A, SA-4 Z-Z, 6-AB1's 472 series): the
    member's top stands 4" above the slab's top, its web through the slab.  A suffix is read from the floor line, not from the
    typical -4".
130. **Every clip, seat and plate has its scheduled bolts** (v2.6.4: 145 top clips on B3 had none, skipped without a word because the beam's gage is wider than the clip):
     a generator that cannot place a scheduled bolt moves it to where it fits or says so in its notes; it never drops it in silence.
131. **Read a detail in all its views before building it** (v2.6.4: 370's seat had been built at the wrong end of the column, its elevation not read against its plan), and a
     size that looks odd for its job (a 3/8" unstiffened seat) at 400 dpi.
132. **A beam across an open elevator shaft is bare** (v2.6.6, the user, on 6 / 7, 16 / 17, FE 48 / CE 5), on every level the shaft passes; only the length along the opening: round a pipe or
     A.C. shaft, or with slab on it, it keeps its casing.
133. **Where a structural section and the architectural plan differ on a wall, the plan decides** (v2.6.6, the user at FE 49 / 50: T-T's concrete wall is a CMU wall on the plan): the beam
     there takes the typical casing and the wall waits for the architecture.
134. **A way people walk is walked before it is delivered** (v2.6.6): every new stair, ladder, ramp and grating is climbed up and down by the player's own code; a stair steeper than the
     body can step gets a `world.climbs` line.  `tools/plans/walk_check.ts`.  Colours: 120.
135. **A smudged string is judged by what it must touch** (v2.6.6: "197'-8"" south of a beam at "197'-4"" cannot be; v2.6.7: "130'-9"" on three sheets settled a fourth); an opening over a steep stair needs only headroom, not the stair's whole run: check its
     direction (strings run from the east and south lines) and the geometry, and tell the user where the result differs from his reading.
136. **A finished level is checked whole before it is handed on** (v2.6.7, `docs/readings/b2_audit.md` is the pattern): steel against its schedule and its sheet, every end and bolt, bare steel, the
     concrete over both its sheets, the floor for holes, its shafts beside the level below (this found B3's two over-opened shafts), every way walked.
137. **An architectural sheet is measured near the spot** (v2.6.8): off two columns beside the thing, on the scan's own pixels (not a preview scaled down), since A-A sheets are out 1 - 7 ft as a whole.  A
     number read for the user is checked so before it goes to him (v2.6.8: 2'-6" given for a stair drawn 1'-6 1/2").
138. **The finish floor is one surface** (v2.6.9, the user: "the finish floor should be consistent everywhere"): nothing structural comes up to it: footing encasements, pit and trench walls, piers and
     grade beams stop under the slab, which runs over them to the real openings' faces.  A clip or plate ending level with the floor stops 1/8" under it.  (Tower B's PATH side, El 245, stays as built.)
139. **A casing's top is the finish floor's level, and its joints are clean** (v2.6.9, the user: "they reach the ends of one another, corners aren't all jagged with random cuts and divits"): round and across an opening a
     casing comes up to the floor, not to 2" over its steel, unless the sheet writes another elevation; casings run on to each other; an opening is a plain rectangle.  After any concrete change:
     `top_map.ts`, then `outline_check.py` (looking down) and `joint_check.py` (looking up); what they find goes in `tools/plans/joints.py`.
140. **A curb goes only where its note's leader points** (v2.6.9, the user, at B4's plenum shafts: the line 6" off the beam on the other sides was the slab's edge), and stops where a trench or a ladder's way crosses it; the rail goes
     on over a trench and opens at a ladder.
141. **A ladder is taken, not walked into** (v2.6.9, the user): `world.ladders`: E or a click, W / S straight up and down, off at the end it is going to.  Steep stairs stay `world.climbs`.  What the feet are on (`Player.surface`): a new
     metal floor's material goes in the `METAL` list (silent since v2.7.15).
142. **Walls drawn "alike" are read one by one** (v2.6.9: wall 200's braces and the X's of walls 200 - 400 had been copied from wall 100 since v2.0): each wall, tower and level by its own schedule and elevation; "ASSUMED as" is a
     debt to pay when the sheet is in hand.
144. **A slab is cast round a bare beam's top flange** (v2.10.0, the user: "the z-fighting between the tops of the concourse framing members and the concourse floor slab"): where the flange's underside comes within 1/10" of the slab's
     soffit, the soffit is cut round the flange (`slabPiece`, `concrete.ts`).  After a floor's concrete: `zfight_scan.ts` with GAP=0.06, which also finds faces a hair apart; the QA's own check only finds those in one plane.
145. **Joints of one kind are compared with each other across the floor** (v2.10.5: 847A's web plate stood on the wrong beam at two of its four places): the mirrored ones must be mirror images, unless the sheet says otherwise.

146. **Floors built by one generator are still read one by one and looked at side by side** (v2.11, the user: never one floor blindly copied to the next): what differs stands in a table a floor; a joint or a tile is one picture only where its geometry is the same, the floors named on it (`joint_tiles.py`, `concrete_tiles.py`).
     A fault found on one floor is looked for on the others and on the floors below (v2.11.5: 1893 on Floor 2).  The face of a box girder is its web, set in from the flanges' edges: what frames to it goes on to the web.
147. **A plate's outline has no corner turned in, and every new kind of joint is looked at once** (v2.12.2): a plate is drawn by cutting its box along the outline's edges, so an inward corner cuts away what should stay (48 brackets on
     Floors 7 and 8 were slivers under their seats, and 812B's four web plates on Floor 5 were 1" low): `convex` in `f2_joints.py` splits such an outline.  No check sees a missing piece: `tools/plans/joint_kinds.py` draws one picture of each kind of joint.
     **A check that finds nothing is asked what it looked at**: `zfight_scan.ts` holds A only against what is not A, so a floor's steel against itself needs SELF=1 and its own A / B patterns (it had said "0 pairs" of 11); `bolt_check.ts` needs its RX.

148. **The disciplines are read against each other before a level is built** (v2.12.4a, the user, after pads, ramps, curbs and roofs were missed on Floors 7 and 8): every "see dwg" on a sheet is followed; the structural, architectural (A-A and A-AB), mechanical and
     electrical sheets of a level are laid over what is built; the user is never told "it isn't on the drawings" before the others have been searched; where sheets conflict, they are asked.  MER levels and the catwalk need it most.
149. **A connector goes where it is held, not where a line ends** (v2.12.6, the user, at 268A on the intermediate level: "just because they are made correctly, and technically in the right spot, you do still need to be sure its on the right side of the beam"):
     at a box column the plate set back between the side plates' edges is the face, not the edges; a clip stays off a web's holes; the gauge line is the member's own.  `tools/plans/connector_check.ts` after any change to a level's joints.
150. **Concrete is cast on to the column** (v2.12.6): a slab, casing or curb that ends at a column fills its recess (`castToColumns`, `concrete.ts`), and casings that meet end in one plane or by a step the strings give (`concrete_joints.py`, `FLUSH` in `joints.py`).
151. **A figure on a detail is read with its arrows, and its result is checked against the sheet's other figures** (v2.12.7: 2-AB2-12's 1'-0" is a weld's length, not a straight edge, and dim A goes to the sides' top, not to the diaphragm: the trees' forks stood wrong for
     eleven versions; the check was there: the diaphragm must come under the slot).  The same for B4's A (6-AB1-234).
152. **An edge or a hole is measured against the whole plate** (v2.12.6a): a plate built in pieces has seams, which are not edges: the union of the pieces with one tag and source.  A curve built in strips says so (`seams`, `world.ts`), and the plain view draws no line there.
153. **A faint line is measured, not only looked for** (v2.12.8, the user: "one last check over 271 for the faint dotted lines"): the ink beside every line of the sheet, bay by bay, against the bays that surely have it; 31 braced bays had been passed over by eye.  And a second sheet of the same thing is looked for before a shape is guessed (A-AB-258A had the catwalk's
     corners and the opening by 905 plain to see).  A detail a reading notes as "not modelled" (the bowties' bends) is told to the user at the hand-off.
154. **A size the structural sheets leave to "others" is looked for on the others' detail sheets** (v2.13.5: the wall's "sleeves by mech." are on M-A-155, at 1 1/2" to the foot, their columns on the riser diagrams M-A-127 - 130): a title sheet of a whole discipline
     (its title blocks in one picture) finds the detail sheet in a minute.  Then the lists are compared: here the riser diagrams, the floor plan, the concrete plan and the beams cut for the sleeves name the same columns.
155. **What is built is drawn over the sheet, registered on the columns** (v2.13.5): the openings, curbs and levels over the architect's core plan and the concrete plan, the scan fitted on all 47 columns; a foot's error by 804 showed at once that no check had seen.
156. **Architecture stands on its strings, and a string is proved by its chain** (v2.15.3, the user: "I don't want you tracing ANYTHING"; "critical levels of attention on dimension lines, ordinate strings, and wall thicknesses"): no place is scaled off a scan; a worn figure counts as read
     only when the chain it stands in closes; what does not close is listed and asked.  Order: the columns' 3" block, tight on the steel, then the walls up to it.  A wall is laid over its sheet when it is built (`tools/plans/b6_overlay.py`): where the ink and the string part by more than 3", the figure is read again (v2.15.6: 11'-1" had been read 11'-11").  **Block never stands in steel**; an exemption in `qa/embed.ts` is never written to make a check pass.  A wall is looked at from inside before it is called checked.
157. **When a wall is moved, what bears on it and what it stands on move with it** (v2.15.4, the user's eight pictures of v2.15.3: slabs short of the walls, block hanging over a ledge, a roof with a hole): after every change of walls `tools/plans/b6_bare.py` lists the tops with nothing over them and the feet with nothing under them, `tools/plans/b6_slots.py` the corners and slots left open between two walls.
     Block stands on a slab or a curb and goes up to concrete or steel; a gap in the structure is filled with concrete, never with block.
     The block meets the top of the concrete; a sliver left beside a beam is filled with concrete, never faced with a skin of block (`tools/plans/b6_skins.py`: none).  Concrete that stands is not moved to fit a wall: ask.
     *Discipline by discipline* (the user): the steel, its encasements and connections are confirmed by the books and the plans; the architecture is fitted in behind them.  At every place ask: how thick is the wall against the space it has, could it be built so, is it properly enclosed.
     *Walls do not step by an inch or two* (the user, v2.15.5, "a firm note": "there are generally not going to be random minor jut-outs of walls where they suddenly are seated an inch or two further proud than the rest"; not impossible, in the cores and on their perimeter where the steel or an elevator's doors change, unlikely anywhere else): `tools/plans/b6_proud.py` lists every step of 1/4" to 3 1/4"; each one left standing has a sheet for it.
     *The concrete at the end of an encased beam is one plane:* what stands back is brought out to what stands out, a little more rather than too little (the user).
     *Where steel goes through block the joint is grouted* (the user): nothing to see through; no block in the hollow of a channel.
158. **A door with a closer shuts by itself 3 seconds after it stands open** (the user, v2.15.4), in the page and in Unreal; it waits for a body in its way.
159. **Every duct, pipe and conduit has a beginning, an end and a means of travel** (the user, 2026-12-25, "a big rule"): it starts at a machine, panel, main or riser, ends at what it serves (a grille, a coil, a device) or goes on through a floor or wall by an opening made for it, and hangs or stands on something all the way; all three as near to the sheets as can be.  What leaves the built part stops 1 - 2 ft beyond the floor or the perimeter wall.
     The only one that may fail this is one still being made.  A check lists every end that joins nothing; the list is empty before a round is called done.
160. **What a pipe or a duct stands on is chosen for each one** (the user, 2026-12-25, "general advice"): a concrete base or a metal post where it runs low, comes down, or is heavy; a hanger only where it runs high under a slab or steel.  The big headers on the west side sit on concrete bases, those of the architecture's layer.  A base is a block of concrete with its saddle.  `ends` and `hang` in `tools/rounds/mep.sh` list what has nothing under or over it.
     *A pipe, duct or conduit goes on through a slab or wall* by an opening of its own, sleeve and all (the layers' switches lay the gaps open): it never stops at one face and starts again at the other.
     *A valve turns a couple of times*, quickly (the user), not as often as its real screw.
161. **A locked door opens from neither side** (the user, 2026-12-25: "the door absolutely cannot open unless its unlocked"): not by its knob, not by its crossbar, until its key cylinder unlocks it.
162. **Text is flat** (the user, 2026-12-25: "aside from like metal plate signs or other 3d type signs all text can be 2D text boxes. that is the only case using 2d is okay"): a pipe's marker, a unit's stencilled name, the words on panels, cards and stickers are painted (`letter(..., plain)`: a front face, no shadow); metal plates' and raised signs' letters stay solid.  Nothing else is ever flat.
163. **An electrical closet's floor opening is slabbed back over once its conduits are through** (the user, 2026-12-27: "the shafts in electrical closets were slabbed back over after conduits were in place ... leave the curbs in place though"): the hole is cast shut flush with the slab, its curb stays.
164. **Conduits run straight and hold on to the building** (the user, 2026-12-27: "lighting conduits needs to be run along the underside of the floor slab above the fixture, and hit a junction box in or near the fixture which has a separate connection to the light. not all the jumping around or floating with pipe hangers. conduits in general are a little different than normal pipes. its not often you see them straying on their own in some crazy zig zag pattern"): **corrected in v2.19.14** (the user: "hug the walls meant hug the walls, not create a jungle gym against them ... dipping the conduit in and out of the depressions to the main slab between the beams"; "ALL conduits are bends not sharp corners"): they do not follow the slab up between the beams: all run in one plane right under the beams, straight on, each light's box in that plane; a plan's path is followed as a contractor would, corners are true bends, never square bodies; over a floor one walks on nothing crosses below the beams (`tools/plans/b6_lay.py`); clipped to slab, beam or wall every 8 ft, a rod hanger only where nothing is near; a bend is dear (`tools/plans/straight.mjs`), and none crosses a stair's open well: the lighting inside the stairs' enclosures is concealed (E-A-2 note 5 has it exposed in the machine room alone).
165. **What turns within reach is guarded** (the user, 2026-12-27: "fans with open sides like this need technically a grating type cover to allow air in but prevent a person from getting hurt"): an open fan inlet has a wire guard over it, cut out round the shaft; belts have theirs.
166. **A part that works is looked at where it stands, not only tried**: a safety valve's lever stood twice as far as its place, outside the building, and every test passed, for the test looked for the lever itself (v2.19.6 to .12).  `mep_check.ts` holds every moving part against its hinge.
167. **A conduit stays in the room it serves and on its surfaces** (the user, 2026-12-27: "you should be hugging surfaces and ceilings; if the beginning and end are in the corridor you shouldn't be taking it out of the corridor floating through the plenum ... The lights can act as a junction box as well, in one end and out the other. junction boxes are for multi-way splits"): a light with one way in and one out has no box of its own; a box stands where three or more ways meet.
168. **A sound has a source** (the user, 2026-12-27: "The fans, pumps, and pipes are what make noise in the room"): no bed of sound for a room of its own: it is the sum of what runs, by how near it is; nothing that stands or is cut off is heard; no sound through a slab.
169. **What a sheet says is held against what it shows, and against its date** (the user, 2026-12-27: "make sure you compare things you read against what you can see. if they misalign for sure, check the dates and see if one may have been revised to change what the other has from before"): a written measure is checked by the drawing's own scale and by the other plans (M-JK-42 writes 4'-8" and draws 6'-8"); a thing drawn faint or on one sheet only is looked for on the earlier and later ones before it is built or taken away; nothing goes out on one reading.
170. **A light stays where the plan has it** (the user, 2026-12-27: "you shouldn't have to move any lights to run conduit correctly"): the conduit goes to the light, never the light to the conduit.
171. **What is found out of true is told when it is found** (the user, 2026-12-28, on PATH's fans and coils: "you never mentioned the units needing resized. so now if i say yes im forced to push back b4 even longer"): a thing that needs their word is put to them while the work on it is open, never only in the report that closes the round.
172. **A sound ends where nothing is left of it** (the user, 2026-12-28: "it should fade until the player hears less than 1db then cut to 0"): every sound of a place is made by the one fade (`UWTCAudio::MakeFade`, `plant_sound.ts` `SILENT`), none is stopped at a distance or a room's edge of its own; none is without a fade.
173. **B4 is blue tile, with a gray slate band at its foot** (the user, 2026-12-28: "B4 is blue tiles"; the band as in the photograph of the orange elevator lobby, "thats just in the zone j elevator lobby and tower footprint"; "more of a gray-blue slate than true blue-slate. thats the camera flash affecting the colors"): B4's corridor and its lobbies, and the Zone J elevator lobby when it is built; no other room; the band four rows high ("bring the gray tile up one more row too").  Besides them only the stairs are painted and the plenums parged; the vacant areas and the shafts are bare block till their layouts come.  A colour off a flash photograph is taken with its flash in mind.
174. **Concrete in a shaft or a stair is flush with the walls** (the user, 2026-12-28: "in shafts and stairs, make sure the encasements are flush with the walls. if they sit proud into the shaft slightly thats fine too, but they dont need to be inset at all"): a floor's edge and a beam's casing stand on the face of the block over and under them, or a little before it, never behind it (`tools/plans/shaft_flush.ts` measures it).  Where the walls over and under stand on different strings, the slab goes with the upper one, the casing with the lower.
175. **Nothing is put into an opening that no sheet has there** (the user, 2026-12-28, on plywood boards at B4's openings to the unbuilt sub-grade: "not sure what this is that youre doing at wall openings but do not"): an opening to what is not built yet stays open.
176. **Seats' plates that would stand out of a finished room's wall were cut off** (the user, 2026-12-28: "those giant connection tab things were removed because this would not have been sticking out in the room. likely just cut down / knocked off like the ones on the main columns"): their stub stays inside the block (`src/building/b4_tabs.ts`).
177. **No block between a beam's flanges, and every level's cased beams are read off its concrete plan before its walls are laid** (the user, 2026-12-28, with SCA-3 and SCA-4: "you definitely missed some of the encasements on B4 ... around the plenums / FAI shafts, stairs in the core, and maybe a couple others ... and its caused you to put walls in the webbing of tons of beams which is not allowed"): a dashed line beside a beam, a section mark into 8-AB1-5 or 8-AB3-2, a shaft or a stair at its side: it is cased, and the wall ends at the casing.  Under a bare beam the wall ends at the flange or goes up beside it; where it crosses one, the opening round the steel is closed with grout.  `tools/plans/web_block.py` lists every beam with block in its web: none may be left.
178. **A small opening left beside the steel in a wall is closed with grout, and the facing tile runs over it** (the user, 2026-12-28: "fix these little openings at the bottoms of steel beams with grout or whatever and then let the facing tile cover it"): `Walls.seal()` in `tools/plans/wall_kit.py`, after a level's walls are laid.
179. **An elevator's lights tell what the manual says they tell** (the user, 2026-12-28: "the up arrow above the b6 button illuminated instead of the down one.  did you confirm this process from reading manual 20?"): `docs/readings/manual20_elevators.md` is opened before an elevator's button, lantern, sign or run is built, and what a lamp means is cited, never taken from how it looks.  STOP's name stands on the button, in white.
180. **Time is saved where it is safe** (the user, 2026-12-28: "all for the rigorous testing ... BUT I must admit I am also interested in this moving faster than a snails pace"): only what changed is rebuilt ("why not just rebuild what was messed up"), related pieces go into one round, checks are scoped while the work goes on, the whole suite runs once at a round's end; what stands before a push stays as strict.
181. **Where the floor's finish changes in a doorway, a small strip covers the edge** (the user, 2026-12-28: "normal doors where the floor changes should have a small one or something right? just to cover the change between floor types?"): an aluminum strip 2" x 3/16" under the leaf, the tile run up to it (ASSUMED: no sheet draws one); none where a gasketed sill or a curb stands (pits, plenums), none where the floor is one and the same.
182. **What comes through a hung ceiling gets the ceiling's metal edge round it** (the user, 2026-12-28: "you didnt add the seams around the pieces of concrete poking through").
183. **A core column inside a shaft is sprayed, its web too, up to the slab; the shaft's wall ends at it** (the user, 2026-12-28: "in the FE50 shaft the column has cmu in the webbing and not fireproofing").
184. **A door's size is held against the ceiling and the other sheets that carry its mark** (the user, 2026-12-28, on the janitor's closet's 7'-10 1/4": "its too tall, esp for a type c door").
185. **What hangs, hangs from strut** (the user, 2026-12-28: "hanging things should be done with strut, not angle iron.  or if you do have to use angle iron, why on earth would you have a narrow side facing up instead of on a flat side"): slotted channel 1 5/8" x 1 5/8", what it carries on its flat back, a washer and nut under it at each rod (`src/gen/mep.ts`).
186. **A lock can be worked from both sides** (the user, 2026-12-28): a thumbturn inside a room that is enclosed (closets, storage, plenums, pits, fan rooms), a second key cylinder where both sides are open to many (stairs, vestibules, lobbies).  ASSUMED: the door schedule gives hardware as set numbers only, and the specification is not at hand.
187. **A wall goes up to whatever concrete is over it, and the joints round what passes through it are grouted** (the user, 2026-12-28, on B4's cut corners and on the bracing's openings): its head is taken from the concrete above it, piece by piece, never from one height.
188. **Bracing is sprayed where a room or a shaft can see it; block on both sides takes its place** (the user, 2026-12-28): found by looking out from each brace (`tools/plans/b6_spray.ts`), not by a list.
189. **A conduit that goes a strange way is judged by itself** (the user, 2026-12-28: "I don't want you to assign a generator to do it that applies a blanket fix"): never outside the tower, no dive to the floor and back, no loop hanging in a room; its way is written down by hand with its reason (`tools/plans/b6_hand_ways.py`) and checked against everything built, the other conduits too.
190. **Painted and printed words are pictures, raised ones are solid** (the user, 2026-12-28: "2D text shouldn't be mesh based"): one flat piece to a line, drawn from one sheet of letters (`src/gen/lettering.ts` `letter(.., plain)` / `printed`; `tools/plans/letter_sheet.py`), sharp from any distance; the letters are Roboto Bold's, the nearest free ones to the Port Authority's Helvetica.
191. **A hose cabinet is a cabinet** (the user, 2026-12-28): a closed steel box in the wall with the rack, the hose and the valve in it; the riser stands outside, behind it or beside it, and its tee's branch comes in through the box.
192. **Stair 3 of the sheets is Stairway B on its signs** (the user, 2026-12-28: "stair 3 is Stairway B not 3 on the signs"), on every level; the sheets' names stay in the notes and labels.  Before another stair gets signs, its name as the public read it is asked for or found on a photograph.
193. **What a stair's signs say comes from the user's list** (2026-12-29: "my confirmed text for each sign in the stairs and what i believe to be the most likely arrangement of re-entry floors"): `data/tower_a/reentry.json` through `reentrySays`; a stair that is not on it (J-4, K-1) promises no re-entry.  The wording and the small print after the 106th floor's photograph.
194. **A metal floor is diamond plate** (the user, 2026-12-29; A-AB-238: "checkered stl. pl."): covers, trenches, pits.
195. **Hardware is one kit** (the user, 2026-12-29: "key holes, buttons, switches, etc all over the project could be improved"): `src/gen/hardware.ts`: a round thing is round, a keyhole is a keyway in a plug, a handle has a hub; what turns or is pressed moves.  Nothing drawn as a dark patch that is a hole.
196. **An outer wall stops where the sheet stops it**, not where its string would carry it: round a cut corner of the tower look at both sheets (A-A-10 and A-A-12) before running a wall through.
197. **A bell rings when a car arrives**, not whenever its doors open; the plant's sound goes up the shafts it is open to (the user, 2026-12-29).
198. **The safety stripes run from flight to flight; to a door only where the floor is an actual exit** (the user, 2026-12-29: "the stair stripes don't go to the doors unless its an actual exit floor").
199. **A stair's door is locked from inside the stair where there is no re-entry** (the user, 2026-12-29: "stair doors should be locked on non re-entry floors, but panic bars go around that obviously.  they don't need a keyhole on the panic bar side only interior side with the knob"): the list of `data/tower_a/reentry.json` decides; the panic bar always opens; one cylinder, on the knob's side.
200. **Whether a conduit shows is read off its line** (E-A-1: solid "concealed in ceiling or wall", long dashes "concealed in floor", short dashes "exposed"), sheet by sheet; what is concealed is not drawn on a wall.
201. **A check that says "0" is asked what it looked at** (v2.20.8: the scoped overlap check named no new tag and found nothing; with them it found 365): a new kind of work adds its tags to the check first.
202. **A contractor's "as installed" sheet goes before a design sheet for where a thing really ran** (v2.20.9: SP-2 has the 12" condensate main 22 ft from M-A-9's place); the design sheet still says what it is.
203. **After a run of the generator, its "places left without" list is read for the level in work** (v2.20.8's ducts on B4 hung on nothing, and no check said so).
204. **Before a level's first round its later plans are read** (v2.20.10: the REOA set of 2002, the lease exhibit, the fire safety plans, SKA; `docs/readings/later_plans_subgrade.md`): they say what stood there about 2001; dimensions still come from strings.
205. **The first fire alarm stands on the sub-grade levels, B6 to B1; above them the one made after 1993** (NIST NCSTAR 1-4C: the new work there was at 0 percent, the old not yet taken out; the user, 2026-12-29: "you can restore the B4 alarm stuff"; until v2.20.15 the rule was the opposite).  Forms after NIST's photographs, places after the electrical sheets, else ASSUMED and told.
206. **Photographs from just after the bombing of 1993 give shapes, not surfaces** (Roger Morse's shaft photographs): no soot, no dirt, no fresh patches of wall; the tower is as it stood on September 11, 2001.
207. **Two sheets of different age are laid on one another before a duct or pipe is run along a wall** (v2.20.15: the return through J-4's vestibule): what a mechanical sheet draws beside a wall goes beside the wall that is built, not to its place on the older plan.
208. **Free water wets the floor of its own room** (the user): a new head or bibb goes into `World.heads` or `vents`, with the valves before it.
209. **A report is read whole before anything is built or taken out on its word** (the user, 2026-12-29: "read them in their entirety"): the round before had removed the old alarm on a likely story that the report denies.
210. **Every stair landing has its fire extinguishers** in a cabinet beside the door, with the sign, to be taken and used (the user, 2026-12-29, after the 106th floor's photograph), but for a level without a door (B5 in Stairway B).
211. **Water is one field for a level** (the user, 2026-12-29: "can we just implement real life?"): depth on the floor, running downhill, joining, through a door only while it is open, down a shaft to its pit and its pump: `src/world/water.ts` and `WTCField.cpp` are the same rules twice: change both, and try `qa/water_field.ts` first.
212. **A lamp in a switch is a pilot light, not an LED**: neon or incandescent, red, only where the sheet writes it (E-A-4 "SP": a light switched from outside its room).
213. **A receptacle standing free in a room is fed from under it**, in the slab, where the sheet has long dashes; no conduit comes down to the floor in the open to go nowhere (the user, 2026-12-29).
214. **What one is asked to put right is put right, not taken away** (the user, 2026-12-29, of the run to B4's southeast corner: "that should have remained. i just wanted you to fix that TSC panel").
215. **The page is a light viewer; what moves by its own physics is the game's** (the user, 2026-12-29: "the webpage doesnt need those physics. its starting to get very bogged down"): water, spray, things in the hand, drifting dust are not built for the page.  **It is a static model with doors** (the user, 2027-01-01: "just take the site version down to its studs"): one floor at a time; machines, power, water, alarm and elevators only behind the switch Working equipment, which is off whenever the page is opened.
216. **The player's figure is dressed as people are** (the user, 2026-12-29, with photographs of a shirt, trousers and hems): a collar even all round and of one piece with the button strips, a normal rise, a flat front, hems resting on the shoe and never under it.
217. **The figure goes through nothing: not itself, not a wall, not what it holds** (the user, 2026-12-29); hands bend toward the palm, close round what they hold with the thumb toward its working end, and no wrist or forearm is turned farther than a man's goes (`WristStrain`); looked at from the front, both sides and behind before the user sees it: a new movement or thing to hold is run through `tools/figure/touch.py` and `WTC_ONLY=hold python unreal/run.py figures`.
218. **Conduit in a slab is laid as an electrician lays it** (the user, 2026-12-30: "the runs in the slab are atrocious ... As easy as it would have been, I do not forsee the shortest possible route like that being used each time.  it would've largely been done right"): square to the building, wide bends (9" radius and up), four quarter bends to a run at the most, never the slanting shortest line; `tools/plans/b4_floor.py` `Way` is the pattern for the floors above.
219. **The new fire alarm had not come below grade** (the user, 2026-12-30, on the pull stations: "thought we said since subgrade was 0% it did not?"; NIST NCSTAR 1-4C, 1.3): no new manual station, horn or strobe on B6 to B1; the first system's break-glass stations, cabinets and telephones stand.
220. **No crossbar, no clamp, no wire where no sheet gives a reason** (the user, 2026-12-30: "has a panic bar - why?", "floating pipe clamps that are not necessary", "why? did you confirm this?"): a door's hardware is its set's in A-A-6; a clamp holds onto something; a device is wired to what the sheet or a report says, and if none does the assumption is told to the user with the round.
221. **An elevator's pit comes from its own sheets, part by part** (the user, 2026-12-30, on F.E. 50: "All of that hardware needs to be confirmed against the plans"): L-A-2 and the elevator's own L-A sheet say how many channels and buffers, on which lines, and where the counterweight hangs; a machine for more load is never smaller than its neighbours'.
222. **The elevators' layers:** Combination (C.E.), Passenger (P.E.), Freight (F.E.), each by its number (the user, 2026-12-30).  Every button of an elevator gives a quiet, low click.
223. **What is printed or stuck on stands at least 0.055" off what it is on** (the user, 2026-12-30: "Z-fighting at the extinguisher cabinets and older pull station / emergency button designs"): thinner layers flicker in the game; `tools/plans/thin_scan.ts` finds them, the doors' and cabinets' own parts too.
224. **A floor is searched for gaps as it is built, not as its sheet has it** (the user, 2026-12-30, by column 608: "the opening extends out from under the wall"): the gap was a second cut for a duct, left at the duct's older place, which no comparison of the sheet's openings with the walls could show; `tools/plans/floor_voids.py` finds every place in the rooms where one can look down; each has its stair, grating, pipe or conduit, or it is closed.  A cut made by hand (`openLater`) is taken along when what goes through it moves.
225. **Nothing stands between a beam's or a column's flanges** (the user, 2027-01-01: "no walls or anything else may extend into the webs of steel beams or columns"): a wall under a beam ends at its bottom flange, the wall over it begins on its top flange, the beam itself is the gap; a column's web that is open to a shaft stays open, unless the slab encloses the column on all sides.  `tools/plans/webs.py` and `src/building/webs.ts` look at every web by itself.
226. **A beam that is sprayed is sprayed on every bare side**, in elevator shafts above all (the same list).  Only exception: the elevators' own beams that stand partly over the slab: their underside below the slab may be sprayed, never what stands in the pit.
227. **A level's walls end at the underside of the slab over them**: none goes up through it, none fills a depression of the level over it (the same list).
228. **Every run has its beginning and its end, and the right ones** (the user, 2027-01-01: "Everything NEEDS to have a beginning and end point ... We can't just link a sanitary line to a pull box just because it's the closest connection point"): power goes home to the panel whose circuit it is, signals to the cabinet the sheet names, water to its riser, air to its fan; what comes from a level not built yet ends in that level's slab under its place, is listed in the hand-over and taken on there.  A way no sheet draws is ASSUMED, its two ends are not.
229. **Riser clamps stand only where a pipe or duct rises or falls through an open shaft of several floors**, at the slab's level, in the opening; none at a fitted sleeve (the same list).
230. **A door has a closer where its type in the door schedule has one** (A-A-6's F.P.S.C.; F.P. has none): "the plans take precedence on what actually applies" (the user, 2027-01-01).  Takes the place of the list of places of 2026-12-31.
231. **A hung ceiling's grid is balanced**: laid from the room's middle, its cut tiles alike on opposite sides, no slivers (the same list); steps, lights and registers fall on its lines where the sheets leave room.
232. **Studs and erection plates on steel never open a wall** (the same list): they are cut short behind the block; no oversized hole, no large patch of grout unless nothing else is possible.
233. **Bare floors below grade are dustproof concrete** (the user, 2027-01-01): smooth, a little polished, easy to sweep; the top 1" of the slab.  Pits, trenches and walls stay rough.
234. **A start-stop control is two buttons about a status light with its unit's name on it** (the user, 2027-01-01, on "Big Blue"): running lights the two green ones, stopped the red one below; where the real machine stands in the plant, the button works it and the light follows it.
235. **A duct and its registers stand in the layers under the fan they belong to**, also when that fan is not built yet (the user, 2027-01-01: "they should be prepared for them with their appropriate layer"): the riser diagrams M-A-116 and M-A-117 and the schedules M-A-139 to 149 say which.
236. **A correction is done when a count over every level says so**, not when the place on the picture is right (the user, 2027-01-01, on v2.22.12: "like half the work is still missing").  Each has its counter: fixtures without a pipe `fixture_check.ts`, electrical devices without a line `fed_check.ts`, bare steel in view `seen_steel.ts`, ends in the air `ends_check.ts`, the ceilings' gaps `ceil_dump.ts`; what stays open is named with its reason.
237. **Every fixture stands on its own pipes**: a drain and vent, cold water, hot water where it has a tap, each ending at the fixture's own inlet or outlet (the same review: "inlets to the right spot, and outlets to the right spot").  Sizes and heights from P-A-1's schedule; a chase is as deep as its plumbing sheet draws it.
238. **Engraved plates on electrical equipment are lettered in Gorton** (the user, 2027-01-01): our own strokes (`tools/plans/letter_sheet.py`), no font file.
239. **"Big Blue"'s green controls are momentary buttons, its white ones indicators** (the user and their friend, 2027-01-01): white a detector on line, red smoke (ASSUMED until its engineer has been asked); SMOKE PURGE runs the fans to throw the smoke out.  What each colour means stands in one table, `MEANING` in `src/building/big_blue.ts`.
240. **A test tries what is new or changed, and one of each kind** (the user, 2027-01-01: "why do you test EVERY door so many times? ... This comes across as a waste, especially as the complex continues to grow by day"): what has passed and stands as it stood is not tried again.  The doors' test remembers its passes (`unreal/scripts/door_memory.py`; `WTC_ALL=1` for every one); any other test in the game that grows with the building gets the same memory.  What a script works out for the whole model in minutes (overlaps, leaves against what is round them, lines, pipes) stays whole.
241. **The North Tower's own sheets go before the zone sheets** (the user, 2027-01-01: "the North Tower is its own contract, so it's own B1 plan takes presidence"): A-A-16 and A-A-17 decide inside the tower; A-J-30 and the other sub-grade sheets only fill what they do not show or cannot be read for.
242. **Otherwise the later dated sheet decides** (the user, 2027-01-01: "whichever sheet is later dated should be what you do"): the date of the revision in the title block, looked up, not guessed; an "as installed" date does not make the architect's plan under it newer.
