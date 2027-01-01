# WTC 1 rebuild — working process (v2)

Set by the user on 2026-11-17 (commit v2.0.1). This file governs **how** the model is built: the order of work, what a session and a round are, and how versions are numbered. `HANDOFF.md` holds the current state; `RULES.md` holds the standing quality rules. Where an older document describes a different order or numbering (legacy "round ###", "start at floor 82"), this file wins.

---

## 1. Build from the ground up

The model is built **from the lowest level upward**, starting at **B6 (Sub-Level No. 5, El. 242'-0")**. We no longer start at the 82nd floor and work out from it.

- **One floor at a time.** A floor is finished in a discipline before the next floor up is started in that discipline.
- **100% finalized before moving up.** We move from a level to the one above it only when the lower level is complete and **the user has reviewed and approved its final committed release**. The user approves or disapproves; Claude never marks a floor final on its own.
- **Shared infrastructure.** Where levels share continuing infrastructure, the user may hand over more than one floor at once and weigh which floors go together. **B6 and B5 are built together** (one double-height mechanical level) and go through each discipline together.
- **Extent beyond the tower.** We are not bound by the Tower A contract limits; the plans show how far past the perimeter walls to build at first.
- **Dirtwork** is the terrain the foundations are set into, made as realistic as practical; how much of it is modelled is Claude's call, since little of it is seen.
- **By zone.** Floors are worked in zone order, each zone floor by floor, bottom to top:

| Order | Zone | Levels |
|---|---|---|
| 1 | **Zone Sub-thru-7** | B6 – 7th floor |
| 2 | **Zone I** | 7th – 40th floors |
| 3 | **Zone II** | 41st – 74th floors |
| 4 | **Zone III** | 75th – 110th floors |

(The 7th floor is listed in both zones. The user, v2.0.2: **the 7th & 8th floor mechanical level is mechanically separate from the lower zone, but architecturally and by elevator system it is part of the base of the building**: it is built with Sub-thru-7, and its mechanical systems are worked with Zone I.)

**By discipline across a band of floors (the user, 2026-12-16; this replaces "a level's architecture and MEP one level behind its
structure", v2.2.21).**  The disciplines are deep enough that switching between them is as costly as moving up a level, so each
discipline is carried up a whole band of floors before the next starts.  The first band is **B6 to the 9th floor**:

1. **Structural to the 9th floor:** the perimeter and core columns are built to that height; framing and concrete follow, floor by
   floor (B4 -> B3 -> B2 -> B1 -> concourse / Floor 1 -> ... -> 9), each floor 100% before the next.
2. **Architectural, B6 to the 8th floor:** floor by floor, the same process as the structure; the elevators' shafts and entrances with
   the walls they stand in.
3. **Elevators,** B6 to the 8th floor: cars, doors, machinery.
4. **MEP, B6 to the 8th floor:** mechanical equipment system by system; plumbing lines (FSP, sprinkler, domestic water / sanitary);
   electrical equipment (panels, conduits, transformers, MCCs ...).  Each gets its own timeline and process when it is reached.  Floors 7
   and 8's equipment stands with this band; what it serves above (to Floor 40) is finished with that band.
5. **Fire alarm,** last: its devices sit on finished walls and ceilings.
6. **Then structure from Floor 10 to 46** (the next mechanical floors and the 44th floor's sky lobby whole), and the same order again.

(2 - 6: the user, 2026-12-23, end of v2.13: back to B6 rather than on up with the structure; v2.14's list of fixes comes first.)

Within a discipline the rules above hold (one floor at a time, the user's approval before moving up).  Each later band repeats the order.

Floor elevations always come from the floor table (B6 El. 242, B5 253, B4 264, B3 274, B2 284, B1 294, concourse 310 …), never from an assumed module.

Sub-level naming: **B2 = Sub-Level 1 (El. 284) … B6 = Sub-Level 5 (El. 242)**; B1 (El. 294) is the service level.

## 2. Discipline order

The disciplines come in this order, each carried up the band before the next (§1).  A discipline starts on a floor only after the
one before it is finished on that floor.

1. **Structural** — *Framing, Concrete and Foundations* (the user, v2.0.2): foundations, dirtwork / excavation and rock, concrete (footings, slabs, walls, slurry / foundation walls, piers), structural steel (columns, grillages, beams, bracing).
2. **Architectural & Elevator** — walls, doors, additional concrete pads (housekeeping pads), MEP fixtures and rough-ins *as objects only* (no control or function yet), stairs, louvers / windows, railings, elevators (hoistways, pits, entrances, cars), finishes, etc.
3. **Mechanical & Plumbing** — HVAC units and their casing plenums, piping, ductwork, risers, controllers, pumps, sprinklers, standpipes, tanks and other equipment.
4. **Electrical** — feeder cables, substations and transformers, conduits and risers, panels, disconnect switches, fuse boxes, and fixture control (this is where fixtures placed in step 2 get their function).

**Lights before Electrical:** fixtures placed in step 2 are real light sources and simply stay **on**. Electrical adds circuits, switching and failure, so they can then be turned off or lose power.

## 3. Sessions and rounds

**A conversation (session) = a major version: v2.0, v2.1, v2.2, …**
At the start, the user states the work load for the session (which zone, which levels, which disciplines).

**Each round inside a conversation = a minor version: v2.0.1, v2.0.2, v2.0.3, …**
Every round ends in one commit pushed to `main`, its message beginning with the version: `v2.x.y – <title>`. (The commit title is the version marker. Tags can be pushed from a session on the user's computer: `v2.7.2` marks the last browser build with the lit renderer.)

**From one round to the next without asking (the user, v2.8):** "unless you have questions or actually need something answered, you may skip my approval for moving on between minor versions
inside conversations."  Each round is still finished whole (built, checked, committed, pushed, delivered) before the next starts; only a real question stops the work.  Moving up to the next
floor still waits for the user's approval (§1).
**And again (the user, v2.14):** never ask "shall I go on?" at a round's end; a general or non-critical question waits 1 minute (v2.19; it was 5), then the work goes on with the recommended answer (said so in the report); only a complete critical failure stops it.

**The rounds of a structural floor (the user, v2.8: "This will serve as our general template for structural floor rounds.  (if more runs are necessary they can fit in-between)"):**
1. **Raw steel:** the beams in place, steel posts, beam openings, etc.
2. **Connections:** steel joints, plates, welds, bolts, etc.
3. **Concrete:** the main slab, openings, encasements, concrete walls, etc.
4. **Platforms, railings and gratings** (an iron stair of the floor's structure with them).
5. **Comprehensive check of ALL steel joints**, each one individually, and then of the concrete encasements, each one individually for the smoothness and alignment of its edges where that applies.
6. **The final full QA run**, and the other last needs.
(The user's v2.10 put a round x.0 before them, the drawings read and the information gathered, and one between, 2.10.2a, every column splice up to Floor 9; the fourth round there: "building stairs, platforms / gratings, railings & ladders where applicable".)

**Sources:** the originals govern over anything redrawn today (the user, v2.0.2: "technically you should follow the originals before something made today"); the user's Revit sheets are trusted but cross-checked, and differences are listed for the user.

**The stairs follow the floors upward (the user, v2.9: "The stairs look great too.  If you think it's worth it, they can follow us upward now."):** with each floor's structure, its fourth round builds the
flights that reach it, wherever their stair sheets are at hand (`tools/plans/stairs.py`; no walls yet).

**End of a conversation:** the last round writes the conversation's section at the top of `CHANGES.md`: what was added, what was
changed or corrected, what was decided with the user, what is handed on, the open assumptions, and a one-line list of the rounds
(the user, v2.0.31). The queue in `HANDOFF.md` §7 is left as the next conversation's starting list.

### 3a. Where the work happens (the user, 2026-12-19, v2.7.3)

1. **At the desktop:** a local Claude Code session on the user's computer (the repository, the graphics card and Unreal Engine, **the engine since v2.7.5** (the user, 2026-12-19), are there).  What v2.7 does.
2. **Away, the desktop on:** the same local session, driven from a phone or laptop through Remote Control (Settings → Code → "Connect new sessions to Remote Control"; the computer
   set not to sleep when plugged in).  Claude sends pictures of the work into the chat.  To check something live, the user opens the **browser build** by its address
   (https://mrsquishyman.github.io/ExperienceWTC/, `?floor=B3` for a floor; also what they send to the few people kept in the loop): the plain-colour viewer, one floor at a time, doors and layers, no graphics; for looking the geometry over.
   **During long desktop sessions the game is what the user checks** (v2.22.10): the page is built and pushed with each round, its own tests run once per level, pictures for Claude's own checks come from it (`?floor=`, some 7 s to load).
3. **Away, the desktop off:** a cloud conversation in Claude (as before v2.7) works on what is text: the structure (readings, generators, the world model), the browser viewer, the
   docs and their checks; it pushes to `main`.  It cannot run Unreal: Unreal work waits in HANDOFF's queue for the desktop.  Back at the desktop, a new conversation pulls everything and
   goes on.
- **The sources** (drawings, photos, reports; only read, never changed) are in the user's Dropbox under `/WTC` (`2 - Drawings`, `3 - Photos & Videos`, `4 - Reports & Articles`, …).
  At the desktop they are read from the synced folder (`D:\Users\<user>\Dropbox\WTC`).  In the cloud the Dropbox connector reaches `/WTC` (checked 2026-12-19, once the user
  connected the account that holds it): folders list and files are found by name, and text files and PDFs up to 5 MB open as text.  It cannot show Claude a scanned sheet (the
  drawings are TIFF pictures: no text, and its preview is shown to the user only), and larger files give only a link.  So in the cloud the drawings are read from what the
  repo already holds (`docs/readings/`, HANDOFF), or from a sheet the user attaches to the chat; new readings of the sheets wait for the desktop.
  The connector's permission covers the whole Dropbox account, not one folder: RULES 143 holds it to `/WTC`, only read (nothing moved, written or deleted).
- **One place at a time.**  A round on the desktop is committed and pushed before the user leaves; a cloud conversation pulls at its start and pushes at its end; the desktop pulls
  before starting.  Never a cloud conversation while a desktop round is in flight (through Remote Control too): the two would collide.
- **Versions stay in order:** each new conversation, wherever it runs, takes the next major version (the cloud's v2.8, then the desktop's v2.9 …); a conversation is not continued after
  another has worked in between.
- **Nothing hand-made in Unreal goes into git:** the Unreal project is generated from the world model and scripts, so git holds only text and every place can work on it.
  Gameplay (walking, doors, ladders, menus) goes into Unreal as C++, which is text too (Blueprints are binary and hand-made); a cloud conversation can write it but not
  compile it, so it is compiled and checked at the desktop.

**Version 2.0's first round, v2.0.1, is preparation:** the process (this file) and the project's infrastructure: the renderer, the traced light engine, the builders and the world the site sits in. **v2.0.2 is the first true release** (B6 / B5).

### Start of a session, in order
1. **Claude:** attach / clone the repo, read what `CLAUDE.md` lists (this file, `HANDOFF.md` in full, `RULES.md`'s always-sections); nothing else until a task needs it.
2. **User:** explains the work load for the session.
3. **Claude:** says what it already knows about those levels (from the repo, `legacy/`, earlier sessions) and lists what it thinks it will need (sheets, photos, details, schedules), discipline by discipline.
4. **User:** attaches the references (drawings, photos, documents) based on that list, plus anything else.
5. **Claude:** reads every reference, then asks **all** its questions in one message: how to apply each reference, what unclear items are, uncertain conditions, finishes, conflicts between sources.
6. **User:** answers.
7. **Claude:** works the version (round by round), committing each release.

### End of each round
- Tests green (or failures explained); screenshots of what changed sent to the user.
- `HANDOFF.md` updated (header, status, queue, log); `RULES.md` if a rule changed.
- Commit (version in the title), push. Deliver the build and screenshots.
- **The benchmark: once per conversation, at its end** (the user, v2.9: "change benchmarks to once per conversation at the end"), against the record of the conversation before (`docs/bench/`), not at every round: in the 14 structural rounds
  v2.8.1 – v2.9.5 it found no slowdown, and four runs had to be repeated because something else was using the computer.  If the end run is clearly slower with nothing else on the card (over about 5 %), both versions are run again in one sitting to find the cause.
  Unchanged: a round that works on the light, the materials or performance is still measured before and after (`docs/rendering_standard.md`, RULES' lighting entry).

## 4. What this process is meant to prevent

Confusion, repeated / duplicate work, and cycles of corrections. In practice:
- Nothing is built on a floor above one unfinished in the same discipline; nothing in a later discipline is built over an unfinished earlier one.
- References for a floor are gathered and questions answered **before** building, not discovered mid-way.
- A thing built once (a stair, a door, an elevator entrance) is built by its shared generator and reused on every floor above (RULES 2, 4).
