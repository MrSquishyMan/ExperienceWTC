# B1 (Service Level, El 294'-0"): the plan of v2.23

Readings: `b1_architecture.md` (walls, doors, finishes, ceilings), `b1_mep.md`, `b1_sspa.md` (the main substation and B1's electrical work), `b1_concrete.md`, `b1_framing.md`, `b1_sources.md`, `b1_audit.md` (the structure looked at again before the walls).

## Which sheet decides (RULES 241, 242)
The North Tower's own sheets go before the zone sheets (A-J-30 only fills what A-A-16 and A-A-17 do not show); otherwise the later dated sheet decides.

## What is built and what is not (decided by the user, 2027-01-01, or told to them as ASSUMED)
- **State:** September 11, 2001, without the tenants' partitions of 1998 - 2001 (they come with the later plans, after B1).
- **Finishes:** white facing tile in the corridors, freight lobbies and vestibules with a dark base; a solid black board along the walls at waist height (about 12" high, its middle about 3'-0" up, 1" proud: ASSUMED after the user's picture); dustproof concrete floors everywhere (the user's word stands above A-A-4's vinyl asbestos tile); elevator doors black; the janitors' rooms white spray glaze; SS-PA "finishes match any other substation": painted masonry.
- **Ceilings:** inside the core 9'-0", outside it 9'-6"; the exceptions in the table at the end of `b1_architecture.md`.  Acoustic tile; smooth white only before Freight Elevator 5.
- **Doors:** the cross corridor's three pairs left out (its west end closed by a wall); seven doors into hoistways, type A-3 (ASSUMED); the west air lock keeps its north pair, the east one its south pair; SS-PA's second pair in its east wall at about N 193 - 187, 5'-0" (size ASSUMED).
- **SS-PA:** E-A-72 with the equipment of contract 602.00 (1973) and of 1996.  The break glass switch left out (E-X-3 rev 5 no longer has it), the heat detector built (the same sheet).  A visitor in a LAN game may open the breakers.  13.8 kV conduits purple with DANGER HIGH VOLTAGE where they are not in concrete.
- **With it:** contract WTC-749's riser "C"; SP-8's 85 uprights and seven 2" drains; the lobby of J-1 to J-3 after the level itself; F.E. 50 goes home to B1; F.E. 5 from LCAL L-2 (200 A frame, 125 A fuses: ASSUMED).
- **Not built:** tenants' equipment in the commissary and the mail room (only A-A-16 rev 24's walls); the police desk (it stood outside the tower); the concourse tenants' panel of E-A-72.

## The order (the user: "Structural review and confirmation, Architectural, Mechanical, Plumbing, Electrical, Elevator")
| Round | Work | Traps |
|---|---|---|
| 23.0 | the structure reviewed (`b1_audit.md`), the readings filed, corrections | `b1_concrete.py` wants `fe5_data.py` after it |
| 23.1 | walls, doors, floors, ceilings, finishes | height limits in `src/gen/mep.ts`, `src/gen/openings.ts`, `src/building/ribs.ts`; Floor 1's steel has other tags (`f1`, `f1i`) than `b\d`; walls outside the core partly SCALED: told as ASSUMED |
| 23.2 | fireproofing, signs, railings, gratings | the plenums' railings when their walls come |
| 23.3 | ducts, chilled water, steam | the east side: 2.85 ft between the 9'-6" ceiling and the 33WF beams |
| 23.4 | plumbing, the pump room, standpipe, sprinklers | as installed: SP-7, SP-8, SP-9; with it B2's and B3's corrections of `b1_mep.md` 7.7 |
| 23.5 | electrical, lights, fire alarm, telephone | one lamp of E-A-7 stands in the 4,000 A bus |
| 23.6 | SS-PA | controls as instances of one actor, as "Big Blue" |
| 23.7 | elevators | eight hoistways of cars 24 to 47, F.E. 48, 49, 50, 5, the shuttles |
| 23.8 | looked at and checked | every counter of RULES 236 with B1 in its table |
| 23.9 | the game: built, lit, tested, packaged | only what is new or changed is tried (RULES 240) |
