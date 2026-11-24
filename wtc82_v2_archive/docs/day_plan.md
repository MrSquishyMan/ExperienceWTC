# THE DAY — the stages after 8:00 A.M. (the user, 2026-11-20) and the plan to build them

The user's words are quoted; what is not quoted is how it was read.  The round-by-round log is in `docs/phase3_plan.md`; this file is the
reference for every round that builds a stage.

## The stages (the user, 09:10)

"alright, going back to 74b, i want to finish this prototype.  to do that we need to flesh out the stages of the day:

1. North Tower impacted at 8:46:40 by AA11, a Boeing 767-223ER (should be modeled fairly accurately and to scale) (floors 93-97)
2. the fire alarms on floors below the impact zone started sometime between 8:46 and 8:59. The communications risers were all damaged so
   above impact nothing sounded. the alarm can be heard in the lobby during naudet, and the FCC panels showed floors 1-84 had lights on for
   the alarms to have supposedly been sounding.
3. South Tower impacted at 9:03:11 by United 175, a Boeing 767-222 (floors 77-82)
4. South Tower collapsed at 9:59:03. By the time the first bits of debris crashed through the plaza the lights flickered for a second or
   two and then all power was cut. (Tower 2 took out the PDC)
5. North Tower collapsed at 10:28:22.

both towers took a total of 9 to 11 seconds to collapse.

no good photos for 1s collapse initiation, but the southern side began to slip first and the whole thing fell in somewhat more of a
pancake fashion.

2s upper block buckled on the west / south-west side and you can see how it tilted before also just pancaking down"

## His answers (09:27) to the questions asked

1. The clock: "same clock as current, with normal second-by-second and the scrub feature and no i dont need buttons."
2. The player: "fade to black if you are 'killed' and just have a button that says Reset or something. back to 8am"
3. Alarm on 85-92: "i don't know. its hardly confirmed they even sounded at mass scale. the risers were damaged so no PA announcements went
   through and idk if the alarms did either. the FCC just showed that the audio was being sent or supposedly playing. most people didnt
   confirm hearing anything only a few did."
4. After the 9:59 power cut: "yeah i mean battery powered stuff would've stayed on until it ran out."
5. 8:46 inside the North Tower: "yes. On 78, banks b thru d would have erupted out on to the level causing mass destruction and chaos. the
   entire area would have cracked and fallen panels of marble/travertine, damaged lights, blown out elevators, hanging wires and ducts,
   MAYBE firealarms or strobes? FE50 and CE6 and 7 would have erupted at their openings on floors below the impact zone all the way down to
   the lobby. You should have seen before in the walk-in photos from naudet that even at the lobby glass was shattered everywhere on the
   main windows, marble was falling off the wall, some can lights were hanging down from the ceiling, etc. conditions were smokey."
6. Surroundings: "2 can be a copy of tower 1s shell, (just note that 43 and 67 are normal 12ft floors in 2 unlike 1wtc). Also no antenna on
   2. bare roof is fine. – we will go over other building shells after 1 and 2 are present."  And: "for 3-7wtc you can just make GOOD
   QUALITY, but generalized models. 3d but they can just be basic forms. those will come after 1 and 2."
7. Impact floors (he wrote 93-97; the NIST drawing's hole runs 93 to the wing tip at 99): "follow what it says- i mistyped"
8. The drawing captioned "south face of WTC 1" with columns 100-159: "good- 1 was hit on the north face. it did go all the way through and
   blow out 1 of the 3 floor tall wall panels on the south face. fell to the ground. - then 2 was hit on the south face but was visible all
   across the east face."

Also (09:27): "Actually keep this one in this chat like we had been doing. don't touch the github repo."

## Decisions that stand

- TIMES are the user's: 8:46:40, 9:03:11, 9:59:03, 10:28:22 (published sources differ by seconds).  Each collapse 9 - 11 s.
- AIRCRAFT: one Boeing 767-200 to scale (159'-2" long, 156'-1" span), American and United liveries; approach, speed and bank from the NIST
  reports.
- NO PEOPLE are shown: the building, the aircraft, fire, smoke, debris.
- THE COLLAPSES are choreographed from the record (timing, tilt, the panels peeling outward, the dust) -- not a structural simulation.
- KILLED: fade to black, a "Reset" button, back to 8:00.
- ALARM: per the FCC, floors 1 - 84 show the alarm sounding; what was heard on the floors is uncertain -- to be settled in the alarm round.
- POWER after 9:59:03: a flicker of a second or two, then all power off; battery units stay on until they run out (the batteries already
  run on the game clock).

## The rounds (re-ordered by the user, 13:21: "go ahead and do the planes and impacts now. we will add collapses in r78 after we do the plaza + other buildings in r77.")

| round | what | status |
|---|---|---|
| 075 | 2 WTC's shell at its surveyed place; the plain plaza out to it | done |
| 076 | the two aircraft and the two impacts: holes, fireballs, fire, smoke; the flicker; the automatic alarm; killed + Reset | done |
| 077 | (re-ordered by the user, 18:27) the notes on 076b and THE COLLAPSES: 9:59:03 (the flicker, then all power off; dust) and 10:28:22 (the core left standing) | done |
| 077b | the user's fifteen notes on 077: the lamps in the smoke, the clock's steps, the damage placed and timed, 1 WTC's floors from outside, the fire by bays and its smoke, the FCC, the glass, escalators, jams, cars, pull stations | done |
| 078 | the plaza from the plans (the 1998 granite, the fountain, the court, planters, poles, pylons, the stage; plain stand-ins for the works of art); 4, 5 and 6 WTC outside from their curtain wall sheets; 3 WTC outside with its awning and plaza porch; the North Bridge; 2 WTC's stairs; the site's walls and plain walks | done |
| 078A | 4 WTC rebuilt alone, element by element from its own sheets (A-F-25 / 94 / 95 / 102 - 110, the stair tower set) and ~40 photographs: the arcade's truss covers and plaster vaults, the 3rd floor under the overhang, the curtain wall held between the 4th floor spandrel and the parapet, the 9th floor's louvers, the roof (gravel, hip, washer track, penthouse in louvers, stairs #3 / #4, drains, vents), the entrances (lobby, the Mall, Xando Cosi, Gemelli, PATH), the stair tower, the 2 / 4 WTC stair's side rails; the old project archived in the GitHub repository | done |
| 079 | (the user, 11-23) the plaza buildings' lobbies ("we will do their lobbies only in the next round"); 7 WTC ("7 will be next round") with the Vesey Street bridge; the South Bridge if he decides for it | next |
| 080 | the debris field (the user, 18:27: "that will come after the plaza and 3-7wtc"); the streets ("the entire wtc site to its sidewalk edges and some roads later") | after |
| 076b | the sound reworked (structure-borne in the struck tower; impact then explosion); the alarm at 8:47:10 / 9:03:41; both towers' fire command station switches (alarm floors lit, warden / fireman phones flashing); the damage inside 1 WTC; the elevators stopped | done |

## The impacts as built (round 076)

- Alarm (the user, 13:21): "for simplicity, we will say the alarm DID sound on floors below impact but no FCC announcements were made just the automated alarm." -- every floor's automatic alarm 5 s after 8:46:40.
- Flicker (13:21): "when the planes hit, the building does have a quick power flicker (couple sec max) and the FA system monitors all blink a little too." -- 2.2 s at both impacts.
- NIST NCSTAR 1-2 impact conditions used: AA 11 443 mph, 10.6 deg down, normal to the north wall, roll 25 +- 2; UA 175 542 mph, 6 deg down, 13 deg east of north, roll 38 +- 2.  The rolls as solved from the drawings: 24.1 / 37.7.
- The holes: data/impact.json from tools/day/holes.py (the two drawings in plans/day).  1 WTC's south panel: floors 94 - 96 (NIST), columns 329 - 331 ASSUMED.
- Paint: colours and stripes only; no airline's name or emblem.

## Sources in the project

- `plans/site/`: the circa-2000 concourse CAD plan (DXF, inches), SKA-55/84 (plaza level, El 332, 1" = 40', the scan at half size), A-E-5 /
  A-E-6 (NE plaza building drainage & planter plans -- the site grid, the pool and sculpture, benches, light poles), A-C-9 (Custom House
  plaza level), Waterproofing & Paving (26 sheets, A-WP-1 the master plan), the 1998 granite pavers set (7 sheets).
- `plans/day/`: the NIST drawings the user sent -- WTC 1 north face damage (Fig. 2-3; its caption says "south", the columns 100 - 159 are
  the north face), WTC 2 south face damage (Fig. 3-2), WTC 1 floor damage plan.  His photographs of the day are in the conversation, not in
  the project.

## The site grid (01_core.js: SITE)

N / W in feet.  Tower A: faces N 4698.91 / N 4906.08, east face W 9961.91 (207'-2") -- centre N 4802.495, W 10065.495 = the model's origin;
model x = 10065.495 - W, z = 4802.495 - N.  Tower B: north face N 4569.08, faces W 9952.08 / W 9744.91 -- centre 217'-0" east, 337'-0" south.
The pool and sculpture: N 4792.00, W 9746.00 (x 319.50, z 10.50); the pool's radius 41'-2"; the benches' circle 61'-0" about N 4788.44,
W 9748.72; light poles 1 - 9 by coordinates (A-E-5 / 6).
