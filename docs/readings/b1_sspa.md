# SS-PA, the main substation of Tower A (B1, El 294'-0"), and B1's electrical work: plan for v2.23

> **Filed with v2.23.0.**  Decisions and rounds: `b1_plan.md`, which goes before this file.  The two corrections of 0.4 are made (v2.23.0): F-LCAL-6 on B2, B3, B4 and B6, and the five conduits' names.

Written 2027-01-01 for the one who builds the room (v2.23.5 and 23.6).  Data to check, not decisions.  Ventilation, plumbing and sprinklers: `b1_mep.md` (1.3, 1.6, 2.5); walls, doors, slab: `b1_architecture.md` (J, schedule of doors).

**Marks.**  Unmarked = READ on the sheet named, important figures at two enlargements.  (S) = SCALED off the sheet.  INFERRED = concluded, the reason beside it.  FORM = the usual shape of such equipment, on no sheet.  UNREAD = could not be read.
**Measures.**  x = 103.583 - E, z = 103.583 - N, feet (x + east, z + south); heights over B1's floor.  E-A-72 registered on eleven columns, worst error 0.036 ft; E-A-7 0.084 ft round the room, 0.33 ft over the floor; E-J-12 and WTC-861.089 +-0.3 ft.
**The sheets.**  E-A-72 rev 1 (12-18-67, 3/8") is the room.  E-X-8 rev 1 its one-line, E-X-3 rev 1 its remote control, E-A-99 rev 1 the emergency power center, E-A-7 rev 1 the floor, E-A-86 / 89 rev 1 closet C and riser, E-A-120 orig. / E-X-6 rev 1 / E-JK-P-44 rev 2 grounding, E-A-126 orig. / 127 rev 1 / 128 orig. the chambers.  Contract 602.00 finished the room: E-J-12 rev 17 (7-13-73), E-JK-16 rev 15, E-JK-19 rev 20 (12-27-73), E-X-10A rev 2, E-X-11A rev 3.  Its twin: E-B-72 rev 5 (SS-PB).  Last change found: WTC-861.089 E-2, E-3, E-5 (5-24-96).
**Camera files** (`18 - Archive Photos/Archives_of_Michigan/July_2025/`, read by their embedded previews): **E-X-3 rev 5** (6-24-70, MC401 D22 F2, IMG_7212), E-X-11A rev 3 (MC401 D21 F2, IMG_6882), E-J-12 rev 12 (3-17-70, IMG_6933), REOA 2002 Level B1 (MC400 D24 F4, IMG_6244, IMG_8731).  The seven sheets WTC-130.028 "Electrical Substation Structural Steel" (MC304 D8 F4) are **not** this room: they are the substation building between Vesey, Barclay and Washington Streets; no steel, rail or pad of SS-PA is on them.

## 0. Read first
1. **The room stood in 2001 with its first equipment.**  PACO / Flack & Kurtz, General Description of All Building Systems, pp. 17-18: the substations under grade "were the original substations with 4-1500 KVA transformers"; Merritt & Harris, Tower One, 12-6-2000, p. 21: one substation on B-1, four 13.8 kV feeders, two switchboards with 4,000 A mains.  WTC-802.071, -802.072a (1995) and -804.041 (1993) touch floors 32 and up only.
2. **The maker is named: Federal Pacific Electric (FPE)**, dry type, 150 C rise (PACO p. 17).  O&M Manual No. 5 (contents pages in WTCI-5-P) describes two makes in the complex, Federal Pacific and Westinghouse; which substations had Westinghouse is not on the pages we have.  The PA's own name of the room in Manuals No. 5 and 11: "Substation 294A".
3. **E-A-72's "FUTURE" and "N.I.C." places were filled** by contract 602.00 (1969-73): both transfer switches, EL-ASL, LCAR, the snow melting panel, a 300 kVA transformer in place of the 150 kVA, panel EDP-SLA (1.2).  In 1996 two panels more stood at column 1103.
4. **Two corrections for what is built:** (a) LPCSL1A to LPCSL5A are fed by **F-LCAL-6**, not F-LCAL-5 (E-A-72 schedule; E-A-86 rev 1, "F-LCAL-6", sub-levels 2 and 4; E-A-89 rev 1): `b2_elec.ts`, `b3_elec.ts`, `b4_elec.ts`, `b6_elec.ts` say -5.  F-LCAL-5 feeds LPCSLA (B1) and up.  (b) The five 13.8 kV stubs by 1105 are named the wrong way round: E-A-72 has **PF-P9 (spare) in the west bay, then P4, P3, P2, P1 eastward**; `primary_feeders.json` has P1 west (x 4.92) and P9 east (x 8.25).
5. **High voltage is purple.**  Merritt & Harris, Subgrade, p. 14: the high voltage duct banks are labelled and safety colored purple; its photographs SG-M12, CP-17, CP-18 show magenta-pink housings and conduits, median sRGB (200,108,159) lit, (187,93,141) in shade, white stencil DANGER HIGH VOLTAGE, red / white / black DANGER labels.

6. **A later sheet changes two things** (E-X-3 rev 5 against rev 1): a **heat detector in the substation room** is now standard (4.5), and the **break glass switch's diagram "typical for network substations" is gone** (7.1 o, question 2).

## 1. The room's arrangement
Room inside: x -50.51 (west) to 11.15 (east, with its 2" glazed face 11.77), z -72.04 (south wall) to the north perimeter; the chilled water shaft stands into it from the north, x -21.6 to -3.5, its south face z ~-97.2 (S).  Under the slab 15'-0", under the beams ~13'-4" (S, E-A-72 elevations).  West door z -79.61 to -76.62, east door z -79.69 to -76.66.
**In 2001** (REOA Level B1, shapes only): one undivided room, the two single doors as built, and a **pair of doors more in the east wall**, north of the single one, opening into the corridor (about N 192 - 187: `b1_architecture.md` J); no equipment drawn; the labels beside the three doors UNREAD.
Strings of E-A-72: west wall to T-PA4 3'-0"; transformer to transformer 3'-0"; T-PA2 to SPAR 3'-0" (rev 1); aisle between the boards' fronts 7'-0"; protectors to the shaft's wall 3'-6"; SPAL 12'-4", SPAR 11'-3" (rev 1), LCAL 12'-10" long; all boards 7'-6" high on a 6" channel.

### 1.1 What contract E-A set (places (S) on E-A-72 unless a string is named)
| item | x | z | size and height | stands |
|---|---|---|---|---|
| T-PA4, 1500 kVA | -47.53 .. -43.21 | -91.77 .. -84.80 | 4'-4" x 7'-0", top 9'-4 3/4", on skids 2 1/4" | protector north, primary switch south |
| T-PA3 | -40.19 .. -35.87 | same | same | same |
| T-PA2 | -12.86 .. -8.55 | -91.80 .. -84.84 | same | same |
| T-PA1 | -5.56 .. -1.25 | same | same | same |
| their 400 A, 15 kV primary disconnect and grounding (D&G) switches | each transformer's x | -84.80 .. -81.81 (T-PA2, 1: -84.84 .. -81.85) | 4'-4" x 3'-0", top edge rounded at 9'-4 1/2" | front south; operating handle on the EAST side (z -84.7 .. -82.6) |
| their 2500 A network protectors | T-PA4 -47.38 .. -43.40, the others alike | -93.76 .. -92.05 | 3'-11 1/4" x 1'-8"; door 0'-10 3/4" to 5'-11", over it the instrument transformer compartment to 7'-5 1/4"; throat of 3 1/2" to the transformer | front NORTH |
| **SPAL**, main switchboard, WEST one | -32.87 .. -27.88 | -94.47 .. -82.14 | 12'-4" x 5'-0"; 8'-0" with channel; pullbox on it 8'-0" to 9'-4 1/2", z -91.28 .. -82.14 | front EAST |
| **SPAR**, main switchboard, EAST one | -20.87 .. -15.88 | -94.46 .. -83.20 | 11'-3" x 5'-0"; the same; pullbox from 3'-2 3/4" off its north end to its south end | front WEST |
| **LCAL**, load center | -23.86 .. -11.02 | -75.04 .. -72.04 | 12'-10" x 3'-0", 8'-0" with channel | back on the south wall, front NORTH |
| **EPC-SLA**, emergency power center | on the west wall, from -50.51 | -99.05 .. -94.53 | 38" x 14" x 7'-6" (E-A-99's string; conflict 7.1) | front EAST |
| 2500 A bus, T-PA4 to T-PA3; T-PA2 to T-PA1 | between their risers | -93.43 .. -92.31 | 9'-11 1/2" to 10'-5 1/4"; risers 2'-5" wide from the protectors 7'-7 3/4" up: x -46.67 .. -44.15, -39.27 .. -36.78, -11.95 .. -9.44, -4.63 .. -2.12 | |
| 4000 A bus, T-PA3 to T-PA2 over both boards | -37 .. -11 | -93.82 .. -92.02 | 10'-0 1/4" to 10'-6 1/4"; drops into both boards' instrument sections | |
| 2 WAY - 90 DEG PULL CABINET (13.8 kV) | 3.50 .. 9.36 | -75.39 .. -73.60, hood out to -76.60 | 5 bays of 14"; body to ~10'-6", hood 10'-11" to 11'-9" | front NORTH |
| PULL BOX (480 V and below) | -2.68 .. 3.05 | -77.19 .. -71.53, through the south wall | height not given; INFERRED 11'-4" to 12'-10" from what enters it | hung |
| CONTROL TERMINAL STRIP CABINET | -8.68 .. -6.72 | on the south wall, -72.3 | | front NORTH |
| SPARE FUSE CABINET | -22.59 .. -21.58 | -99.53 .. -97.55 | 2'-4 1/2" to 6'-4 1/2" | on the shaft's west wall by 124 |
| wiring trough 18" x 12" | from SPAR's pullbox south, then east | -77.0 .. -75.4 at its end | 11'-9" to 12'-9 1/2" | to the pull box |
| wiring trough 20" x 12" | drop -28.3 .. -26.6 | from SPAL's pullbox south | same height | to the next |
| wiring trough 20" x 16" | along LCAL | -75.28 .. -73.63 | 11'-5 3/4" to 12'-10" | to the pull box; >30 current-carrying conductors: barriers inside (note 7) |
| BREAK GLASS SWITCH | 12.0 .. 12.6 | -83.5 .. -84.1 | corridor side, by the east door | "FOR DISCONNECTING OF MAIN SERVICE PROTECTORS"; doubtful, 7.1 o |
Housekeeping pads: none drawn; boards on 6" channel, transformers on skids (E-A-73 rev 1, SS-7N, the same drawing type: "MOUNTING CHANNEL", "VIBRATION ISOLATOR (TYPICAL)" under the transformers: FORM for SS-PA).  Trenches: none.  Floor openings: one, 4'-0" x 1'-10", under the pull cabinet, closed over the conduits; sleeves for F-LCAL-9, -11, -12 out of LCAL's bottom (x ~-23.1, -21.2, -23.4 (S)).

### 1.2 What later contracts set in the "future" places (+-0.3 ft)
| item | x | z | size | sheet |
|---|---|---|---|---|
| 300 kVA transformer, in the 150 kVA's place | -43.75 .. -39.30 | -101.15 .. -98.20 | 4'-5" x 3'-0"; height not given (the 150's 4'-4 1/4"); "60 cycle, ventilated dry type, 480 V delta primary, 208/120 V Y" | E-J-12, E-X-10A |
| its 400 A, 3P, 600 V unfused disconnect | -45.15 .. -43.80 | by it, west | | E-J-12 |
| panel EDP-SLA (E-JK-19: EDP-SG-SLA) | ~-48 .. -46 | -104.3 .. -102.9 | north wall by 115 | E-J-12 |
| 60 A, 3P, 250 V disconnect, fused 60 A, for the telephone vault's panel | -43.4 .. -41.5 | north wall | | E-J-12 |
| ATS-SLLA | -37.9 .. -35.8 | -104.3 .. -103.2 | separate wall cabinets, 200 A | E-J-12, E-JK-19 |
| ATS-SLRA | -34.8 .. -32.5 | same | same | same |
| EL-ASL, elevator distribution panel | -28.5 .. -25.9 | -102.2 .. -100.8 | **29" x 14" x 7'-6"** (string) | E-JK-19, E-J-12 |
| LCAR, load center | -0.2 .. 10.1 | -102.3 .. -99.9 | 10'-4" x 2'-6" (S); 7'-6" on 6" channel INFERRED | E-J-12 |
| DP-SMELA section A, snow melting and exterior lighting | -41.65 .. -38.7 | -73.4 .. -72.0 | south wall, 400 A main lugs | E-J-12, E-JK-19 |
| pull box OUTSIDE the north wall | -25.7 .. -21.7 | -109.5 .. -105.7 | eight conduits and more through the wall x -25.5 .. -22 | E-J-12 |
| EMERGENCY POWER PANELBOARD #2 | -32.35 .. -30.3 | -74.87 .. -73.55 | on column 1103's north face; "existing" in 1996 | WTC-861.089 E-2 P4, E-3 R3 |
| SUBPANELBOARD 'A' (1996) | -30.3 .. -27.9 | same | 120/208 V, 100 A mains, 50 A main breaker, 12 poles, surface, NEMA 1; over both a 6" x 6" x 36" trough and four FCO (fused cutouts, 30 A); all on 1 1/2" x 1 1/2" x 12 ga. galvanized Unistrut | the same, schedule on E-5 |
The concourse tenants' distribution panel (E-A-72: x -37.43 .. -31.04 on the south wall, N.I.C.) is on no later sheet: leave it out (question 5).

### 1.3 As measured elsewhere
WTC-804.041 E-2, "existing room layout" of SS-41N (1993, the same first equipment): protector + transformer + switch 157.5" long and 104" high; board 137.5" long, 122" high with its pullbox; aisle 7'-0", 36" between units, 36" and 34" to walls.  E-A-72 draws 143.4" and 112 3/4": the real sets were 14" longer and 9" lower.  Decided: E-A-72 is followed.  Nothing of the clearances in SS-PA would fail either way.

## 2. The one-line
```
 PDC sections 1-4 (B3, El 274'; E-X-7 rev 1)         PF-P9 spare conduit, empty
 PF-P1      PF-P2      PF-P3      PF-P4              1-3/C 3/0 AWG, 15 kV, in 4" conduit each (also serve SS-PCA, SS-PE)
   |          |          |          |
 D&G 400 A  D&G 400 A  D&G 400 A  D&G 400 A          15 kV; GRD - OFF - ON; K key interlock with tap changer, E with the secondary
 T-PA1      T-PA2      T-PA3      T-PA4              1500 kVA, 7% Z, 13.8 kV delta - 480/277 V grounded wye, dry
 A SS 3 CT 2500/5 on each secondary                  ammeter 0-2500 A through a selector switch
 N/P 2500A  N/P 2500A  N/P 2500A  N/P 2500A          network protector
   +-- 2500 A bus --+---- 4000 A bus ----+-- 2500 A bus --+      one collector bus, neutral 1/2, NO tie breaker
                    |                    |
   ahead of main: R-BT1, R-BT2       L-BT   :ahead of main
                 R-MS 4000           L-MS 4000       service protectors, remote trip, anti-single phase
                 SPAR bus 4000       SPAL bus 4000
```
GDU (ground detection unit; "GDR SIG." on E-X-8) on each board's neutral-to-ground bond.  E-X-8 note 1: the D&G switch is interlocked also with the feeder's breaker at the Primary Distribution Center.
**kVA:** two transformers carry the room (3000 kVA) with two feeders lost (PACO p. 17: second contingency).

### 2.1 Main switchboards, 480/277 V, 3 phase (E-A-72 rev 1; S/P = fused service protector, QMQB = quick-make quick-break switch and fuse; * = S/P with anti-single phase device)
| unit | feeder | frame / fuse, type | wire and conduit | load (schedule's words) | found built? |
|---|---|---|---|---|---|
| L-MS | | 4000 / 4000 S/P * | bus | SWBD. BRANCH UNITS L-1 THRU L-12, remote trip | |
| L-BT | F-SPAL-BT | 2500 / 2500 S/P | 3 sets 3-500 MCM & 1-#2, 3-3 1/2"C | 300 HP FIRE PUMP via auto. transfer switch (TS-SLA) | pump room, v2.23 |
| L-1 | F-SPAL-1 | 1200 / 1000 QMQB | E-J-12 | snow melting & ext. ltg. pnl. A (future) = DP-SMELA | 1973 |
| L-2 | F-SPAL-2 | 200 / 150 QMQB | 3-#3/0 & 1-#6, 2 1/2"C (E-J-12) | elev. dist. pnl. EL-ASL A via ATS-SLLA | 1973 |
| L-3 | F-SPAL-3 | 1200 / 1000 S/P * | 2 sets 3-500 MCM & 1-#2, 2-3 1/2"C | MOTOR CONTROL CENTER "MSS5" | B6: yes |
| L-4 | F-SPAL-4 | 1600 / 1600 S/P | 5 sets 4-350 MCM & 1-#4, 5-3 1/2"C | LOAD CENTER "LCAL" | |
| L-5 | F-SPAL-5 | 600 / 600 QMQB | - | concourse tenants dist. pnl. A (fut.); E-X-8: SPARE | |
| L-6 | F-SPAL-6 | 800 / 800 S/P * | 3-500 MCM & 1-#2, 3 1/2"C | WATER SUPPLY PUMPS (1-100 & 1-60 HP) | pump room |
| L-7 | F-SPAL-7 | 800 / 450 S/P * | 2 sets 3-350 MCM & 1-#4, 2-3"C (E-J-12), through the west wall z -93.8 .. -91.6 | NORTH PROJECTION FAN RM. (fut.) | 1973 |
| L-8 .. L-11 | (E-X-8: F-SPAL-8) | 400 / 400 QMQB | - | SPARE | |
| R-MS | | 4000 / 4000 S/P * | bus | SWBD. BRANCH UNITS R-1 THRU R-12, remote trip | |
| R-BT1 | F-SPAR-BT1 | 400 / 200 QMQB; later 400 | 3-#3/0 & 1-#6, 2 1/2"C; later 3-500 MCM & 1-#2, 3 1/2"C | emerg. ltg. pnls. ERPCSL5A - ERPC4A & 100 A, 3P disc., via ATS & 150 (300) kVA transformer | ERPCSL5A, SL2A: yes |
| R-BT2 | F-SPAR-BT2 | 400 / 200 QMQB; later 400 | 3-#4/0 & 1-#6, 2 1/2"C; later as above | the same for Tower B (ERPCSL5B - ERPC4B) | runs on south |
| R-1 | F-SPAR-1 | 1200 / 1000 S/P * | 2 sets 3-500 MCM & 1-#2, 2-3 1/2"C | MOTOR CONTROL CENTER "MNS5" | B6: yes |
| R-2 | F-SPAR-2 | 1600 / 1200 | E-J-12: from LCAR's south side x 4.6 S to z -91.2, W to SPAR | LOAD CENTER "LCAR" (future) | 1973 |
| R-3 | F-SPAR-3 | 600 / 600 QMQB | - | concourse tenants dist. pnl. B (fut.) | |
| R-4 | F-SPAR-4 | 800 / 800 S/P * | 6-250 MCM & 1-#2, 3 1/2"C | WATER SUPPLY PUMPS (2-100 HP) | pump room |
| R-5 | F-SPAR-5 | 1200 / 1200 QMQB | - | snow melting & ext. ltg. pnl. B (future) | section B on no later sheet |
| R-6 | | 400 / 400 QMQB | - | SPARE | |
| R-7 | F-SPAR-7 | 200 / 150 QMQB | 3-#3/0 & 1-#6, 2 1/2"C (E-J-12) | EL-ASL B via ATS-SLRA | 1973 |
| R-8 | F-SPAR-8 | 800 / 300 S/P * | 3-#1/0 & 1-#8, 2"C | SPRINKLER & JOCKEY PUMPS (1-75 & 1-25 HP) via ATS-SLA | pump room |
| R-9 .. R-11 | (E-X-8: F-SPAR-9) | 400 / 400 QMQB | - | SPARE | |
"Later" at R-BT1, R-BT2 INFERRED: E-B-72 rev 5 (SS-PB) has both at 400 A fuses, 3-500 MCM & 1-#2, 3 1/2"C "VIA AUTO XFER SW & 300 KVA XFMER", and R-BT2 there feeds EDP-SLA here; SS-PA's own later sheet is not on file.

### 2.2 Load center LCAL (E-A-72 rev 1), all QMQB
| unit | frame / fuse | wire and conduit | load | goes to |
|---|---|---|---|---|
| **480 V** L-1, L-2 | 200 / 200 | - | SPARE | L-2 proposed for F.E. 5 (question 3) |
| L-3 | 400 / 300 | 4-350 MCM & 1-#4, 3 1/2"C | UNDERSIDE OF BALCONY LTG., via 400 A disc. | up in closet C, 2nd floor |
| L-4 | 400 / 400 | 400 A bus | BRANCH UNITS L-8 THRU L-16 via 300 KVA TRANSFORMER | inside LCAL |
| L-5 | 400 / 300 | 4-350 MCM & 1-#4, 3 1/2"C | LTG. PNLS. LPCSLA THRU LPC6A | B1 and up |
| **L-6** | 400 / 300 | the same | LTG. PNLS. LPCSL5A THRU LPCSL1A | **B6 to B2: built** |
| L-7 | 400 | | SPACE | |
| **120/208 V** L-8 | 60 / 60 | 3-#6 & 1-#12, 1 1/4"C | EL 294' POWER via 60 A disc. | disc. at (53.1, -54.2) north of unassigned #3 |
| L-9 | 60 / 60 | the same | EL 284' POWER via 60 A disc. | **B2-DISC-9: built** |
| L-10 | 60 / 60 | | SPARE | |
| L-11 | 100 / 100 | 3-#2 & 1-#10, 1 1/2"C | EL 284' POWER via 100 A disc. | **B2-DISC-11: built** |
| L-12 | 100 / 100 | the same | the same | **B2-DISC-12: built** |
| L-13 | 100 / 100 | | SPARE | |
| L-14 | 200 / 200 | | SPARE | |
| **L-15** | 400 / 250 | 4-250 MCM & 1-#6, 3"C | REC. PNLS. RPCSL5A THRU RPC6A | **B6 to B2, B1: built below** |
| L-16 | 600 / 600 | 2 sets 4-350 MCM & 1-#4, 2-3 1/2"C | UNDERSIDE OF BALCONY LTG., via 600 A disc. | closet C, 2nd floor |
B2's fourth disconnect, B2-DISC-1008 (60 A, the air lock doors' compressor), says only "F-LCAL" on E-A-6: no unit named; E-A-115 gives ERPC1A-17, 3P, 15 A, to an "AIR LOCK COMPRESSOR 3 HP".

### 2.3 Emergency side (E-X-10 rev 1, E-A-99 rev 1)
```
 Emergency switchboard, B6:  E-13 400/300 --F-ESB-13, 3-350 MCM & 1-#4, 3"C--> EPC-SLA
   EPC-SLA  A1 CB-SLA1 225/200 --> A3 (ATS-SLA3) emergency side ; normal side: F-SPBR-BT2, from SS-PB
            A3 --> A4 (ATS-SLA4) emergency side ;                 normal side: F-SPAR-BT1
            A4 --> F-EPCSLA-4 --> disconnect --> 300 kVA --> EDP-SLA --> ERPCSL5A, SL2A, 1A, 4A ...
            A2 CB-SLA2 225/125 --> F-EPCSLA-2 --> emergency side of ATS-SLLA and ATS-SLRA
 E-3 800/600  F-ESB-3, 2 sets 3-250 MCM & 1-#6, 2-3"C  --> TS-SLA (fire pump), with TS-BSL of Tower B
 E-14 225/200 F-ESB-14, 3-#1/0 & 1-#8, 2"C              --> ATS-SLA (sprinkler, jockey)
```
So the emergency lights take SPAR first, then Tower B's substation, then the generators.  F-EPCSLA-2: 3-#1 & 1-#10, 2"C (E-A-99), 3-#2 & 1-#10, 1 1/2"C (E-J-12).  F-EPCSLA-4: 3-#3/0 & 1-#6, 2 1/2"C, then 3-500 MCM & 1-#2, 3 1/2"C (E-J-12).  300 kVA to EDP-SLA: 3 sets 4-350 MCM & 1-#4, 3-3 1/2"C (so on the twin, E-B-72 rev 5; E-J-12 rev 12 letters 3-350, on rev 17 a column hides the figure; a 120/208 V panel needs the fourth wire).  E-X-10A rev 2: fire pump 300 HP, sprinkler pump 100 HP, jockey 5 HP (E-A-72: 75 and 25).

### 2.4 The panels of contract 602.00 (E-JK-19 rev 20)
- **LCAR**, 277/480 V, no transformer and no 120/208 V section (E-JK-16 note 10): R-1 100/50 F-LCAR-1, 4-#4 & 1-#12, 1 1/2"C, LP-SG3JN thru 1JN; R-2 200/110, 4-#1/0 & 1-#8, 2"C, LP-SG1JE, SLJS, SLJN; R-3 100/100, 3-#2 & 1-#10, 1 1/2"C, TRASH COMPACTION EQUIPMENT; R-4 400/250, 3-#4/0 & 1-#6, 2 1/2"C, DP-SG5JA; R-5 600/600, 2 sets 3-350 MCM & 1-#4, 2-3"C, EMERG. DIST. PNL. EDP-N; R-6 400/250, 4-#4/0 & 1-#6, 2 1/2"C, LP-SG5J thru 1JS & 1JSW; R-7 600/600, 2 sets 3-350 MCM, 2-3"C, DP-SG5J; R-8 400 spare; R-9 200/125, 4-#2/0, 2"C, PPSG-1JTD & LRSG-1JTD; R-10 100 spare.
- **EL-ASL**, 480 V: section A (top, its lugs at the top) A-1 100/70 ELEV. J-3 28 HP, 3-#4 & 1-#12, 1 1/4"C; A-2 100/100 J-1 42 HP, 3-#2 & 1-#10, 1 1/2"C; A-3 100 2P/50 PATH TUNNEL LTG.; removable bus links; section B (its lugs at the bottom) B-1 100/100 (UNREAD, one figure doubtful) J-2 28 HP; B-2 100/60 J-4 23 HP, 3-#6 & 1-#12, 1 1/4"C; B-3 100/60 K-1 23 HP.  **Lifts J-1 to J-3 stand in this model's B1 lobby: their power is here.**
- **DP-SMELA**, 480 V, 3 W, 400 A main lugs: 1 600/500 PPSG-SLJN; 2 600/500 PPSG-1J; 3 400/300 spare.
- **EDP-SLA**, 120/208 V, moulded case breakers: telephone vault's panel (4-#2 & 1-#10 AL, 2"C); 1 225/150 ERPSG-1J thru 5J; 2 225/125 ERPSG-SLJ & 1JE; 3 600/350, 4-500 MCM & 1-#2, 4"C, ERPC-SL5A, SL2A, 1A, 4A & 100 A disc. sw. balcony lts.; 4, 5 100 spare.
- **SUBPANELBOARD 'A'** (1996), 15 A breakers: 1 BASE RADIO, 2 CCTV, 3 and 5 GP RECEPTACLES, 4 and 6 ELEVATOR CONSOLE, 7 FAX, 9 LASER PRINTER, 11 BATT. CHG., CONSOLE LTG., HTG., VENT.; 8, 10, 12 SPARE.

### 2.5 Which of B6 to B2's feeders end here
| built | begins at |
|---|---|
| F-LCAL-5 on LPCSL1A - 5A (to be renamed **F-LCAL-6**) | LCAL L-6 |
| F-LCAL-15 on RPCSL1A - 5A | LCAL L-15 |
| F-LCAL-9, -11, -12 | LCAL L-9, L-11, L-12, out of its bottom into the slab |
| F-LCAL (B2-DISC-1008) | no unit on any sheet (2.2) |
| F-SPAR-1 (MNS5), F-SPAL-3 (MSS5) | SPAR R-1, SPAL L-3, through the troughs, the pull box, closet C |
| ERPCSL5A, ERPCSL2A | SPAR R-BT1, EPC-SLA A4, 300 kVA, EDP-SLA 3 |
| F-ESB-13 | passes: B6 to EPC-SLA |
| F-ESB-3, -14 | to the pump room's TS-SLA, ATS-SLA |
| F-ESB-6, -10, -11 | pass up closet C, not in this room |
| F-SSPA-FE5, 480 V, 50 HP, ends x 73.83, z -15.4, El 293.8 | no sheet: question 3 |
| PF-P1 - P4, P9 | the pull cabinet |
Cargo elevator no. 5 on the sheets ("C.E. # 5", 370 HP, EL-A41 unit EB-3, E-A-100 rev 1) is the 41-storey service car, not the model's Freight Elevator 5.

## 3. The fronts, as one stands before them
E-A-72's elevations A-A, B-B, C-C, D-D draw each front with its units' outlines, numbers and a **single-line symbol in each (the mimic)**; distances below from the left end, heights over the floor.

### 3.1 SPAL (stand in the aisle, look WEST; left = south)
| bay | from left | units, top to bottom | divisions at |
|---|---|---|---|
| 1 | 0 - 1'-6" | L-8, L-9, L-10, L-11 | 6'-2 1/4", 4'-3 3/4", 2'-4 1/2" |
| 2 | 1'-6" - 3'-11" | blank 7'-4 1/4" - 8'-0"; L-5; L-6 S/P; L-7 S/P | 5'-5 1/2", 2'-11 1/2" |
| 3 | 3'-11" - 6'-0" | blank; L-2; L-3 S/P; L-4 S/P | the same |
| 4 | 6'-0" - 9'-1 1/2" | L-BT S/P; L-1 | 4'-3 1/2" |
| 5 | 9'-1 1/2" - 12'-4" | instrument section; L-MS S/P | |
Instrument section: two ammeters ~7" square at 9'-10 3/4" and 11'-6 1/4", 7'-3 1/2" up; under each its selector switch "SS", 6'-0" up; the GDU, 5" x 8 3/4", under the RIGHT one, 5'-0" up.

### 3.2 SPAR (stand in the aisle, look EAST; left = north)
| bay | from left | units, top to bottom | divisions at |
|---|---|---|---|
| 1 | 0 - 3'-2 3/4" | instrument section; R-MS S/P | 4'-2 1/4" |
| 2 | 3'-2 3/4" - 5'-4" | blank; R-BT1; R-1 S/P; R-2 S/P | 5'-6", 3'-0" |
| 3 | 5'-4" - 7'-9 3/4" | blank strip; R-3; R-4 S/P; R-5 | 5'-7", 3'-0 3/4" |
| 4 | 7'-9 3/4" - 9'-10 1/2" | R-BT2; R-7; R-8 S/P | ~6'-8 1/2", 2'-11 3/4" |
| 5 | 9'-10 1/2" - 11'-3" | R-6, R-9, R-10, R-11 | 5'-11 3/4", 4'-1 3/4", 2'-3 3/4" |
Instrument section: ammeters at 0'-9" and 2'-5 1/4", 7'-1 3/4" up; selector switches 5'-8 3/4" up; the GDU under the LEFT one, 4'-10 1/4" up.
**Which ammeter is which:** E-A-72 gives no captions.  Its twin E-B-72 rev 5, with the GDUs in the same places, letters SPBR T-PB5 (left), T-PB6 (right) and SPBL T-PB7 (left), T-PB8 (right).  So SPAR: **T-PA1 left, T-PA2 right**; SPAL: **T-PA3 left, T-PA4 right** (INFERRED; SS-7N's E-A-73 orders them the other way).  E-A-73 letters the section "INST. SECT.".
**Mimic:** from the bus at the top down through L-BT / R-BT1, R-BT2 tapped AHEAD of the main, then the main S/P, then the bottom bus from which all other units rise: READ as drawn symbols; that it was a painted or applied strip on the steel is INFERRED (the complex's later gear has one: blue on the 5 WTC primary switchgear, black on the 1996 ABB substation, CP-19).

### 3.3 LCAL (stand in the room, look SOUTH; left = east)
| section | from left | units | window and divisions |
|---|---|---|---|
| 1 | 0 - 3'-1 3/4" | L-7 (space), L-6, L-5 | 0'-8 1/4" - 2'-4 3/4", 2'-6 3/4" - 5'-11"; 4'-9 3/4", 3'-7 3/4" |
| 2 | - 6'-4 1/4" | L-1, L-2, L-3, L-4 | 3'-10 1/2" - 5'-6 3/4", 2'-3 1/2" - 6'-2"; 5'-4 1/2", 4'-7", 3'-5" |
| 3 | - 9'-8" | 300 KVA TRANSFORMER, 480 - 208Y/120 V: louvred panels top and bottom (FORM) | transformer symbol on the front |
| 4 | - 12'-10" | L-8 / L-9, L-10 / L-11, L-12 / L-13 in pairs, L-14, L-15, L-16 | 10'-4 3/4" - 12'-0 1/2", 1'-7 3/4" - 6'-9 1/4"; 6'-1 1/4", 5'-6 1/2", 4'-11 1/2", 4'-1 3/4", 3'-0" |
LCAR's front is on no sheet: LCAL's form without the transformer, ten units in three sections (INFERRED).

### 3.4 Transformer, protector, primary switch
- **Protector front** (stand in the 3'-6" north of them, look SOUTH; elevation D-D): above, a fixed panel "INSTRUMENT TRANSFORMER COMPARTMENT" 5'-11" - 7'-5 1/4"; below, the "2500 A NETWORK PROTECTOR" door, catches at ~5'-2" and 4'-7", hinges at ~4'-11" and 1'-11".  J.B. on its side for the 1" control conduit.  The maker of the protectors is not named.  FORM: an external handle with CLOSED - AUTOMATIC - OPEN, a position window green OPEN / red CLOSED, a counter of operations, inside a master and a phasing relay.
- **Transformer:** sheet steel housing, grilles low and high (FORM for dry type), on its side "TRANSF. ALARM WIRING & J.B. PNL."; "hottest spot indicator" and cooling fans on the FPE make (Manual No. 5, contents): a dial thermometer with contacts.  E-X-3: three temperature contacts, M (medium: alarm), N (normal), H (high: trips the protector).  On top the plate 3'-4" x 1'-0" with the flexible conduit.
- **Primary switch:** positions **GRD - OFF - ON** (E-A-120); operating handle on the east side; its front south.  FORM: a window to see the blades, a Kirk key lock (Manual No. 5 names Kirk locks at the PDC), a DANGER label.  Manual No. 5 figure "Operating handle, typical Federal Pacific primary disconnect switch": the figure itself is not on file.

### 3.5 EPC-SLA (E-A-99 rev 1; stand in the room, look WEST)
38" wide.  Top: MAIN SECTION, A1 and A2 side by side.  Middle: TRANSFER SECTION, A3 over A4.  Bottom: blank.  Lights: WHITE source available, GREEN normal position, RED emergency position; a test switch to each transfer switch.  Delay 3 s before transfer.
**At the far end** the TRANSFER SWITCH CONTROL PANEL (E-X-11A rev 3, front elevation; B6's emergency generator room, N.I.C.) shows for "LIGHTING - SL5 TO 5 FLOORS", that is EPC-SLA: SWITCH POSITION green, amber, red; SOURCE AVAILABILITY No. 1 white, No. 2 white.  INFERRED: green SPAR, amber Tower B, red generators.  "PLAZA BUILDING ELEVATORS" (INFERRED: ATS-SLLA, -SLRA): green / red twice, AUTO - OFF; "SPRINKLER AND JOCKEY PUMP" and "FIRE PUMPS SUB-LEVEL 1": green / red, white NORMAL, white EMERG.  E-X-11A: wires black pilot lights, orange auto-off, blue engine shutdown, red engine start, yellow fire pump interlock.
ATS-SLLA, ATS-SLRA (E-JK-19): wall cabinets; green / red position lights and the OFF - AUTO switch are at the main transfer switch control panel in B6's emergency generator room, not on the cabinet.

### 3.6 Nameplates
**No sheet gives an engraved plate's text.**  The names of boards, units, feeders and loads are READ (2.1 - 2.4).  Proposed: engraved, black with white letters, Gorton (RULES 238); words composed (INFERRED) from the schedule's own, abbreviations written as there:
| on | line 1 | line 2 | line 3 |
|---|---|---|---|
| boards, at the top | SUBSTATION SWITCHBOARD "SPAL" | 480Y/277 V 3 PH 4 W 60 CY 4000 A | |
| | SUBSTATION SWITCHBOARD "SPAR" | the same | |
| LCAL | LOAD CENTER "LCAL" | 480Y/277 V - 208Y/120 V | |
| transformers | SUBSTATION TRANSFORMER "T-PA4" | 1500 KVA 13800 V - 480Y/277 V | FEEDER PF-P4 |
| primary switches | PF-P4 | 400 A 15 KV DISCONNECT & GROUNDING SWITCH | GRD OFF ON |
| protectors | NETWORK PROTECTOR T-PA4 | 2500 A | |
| mains | L-MS | MAIN SERVICE PROTECTOR | 4000 A REMOTE TRIP |
| units | L-BT | F-SPAL-BT | FIRE PUMP 300 HP |
| | L-3 | F-SPAL-3 | MOTOR CONTROL CENTER MSS5 |
| | L-4 | F-SPAL-4 | LOAD CENTER LCAL |
| | L-6 | F-SPAL-6 | WATER SUPPLY PUMPS |
| | L-7 | F-SPAL-7 | NORTH PROJECTION FAN ROOM |
| | R-BT1 | F-SPAR-BT1 | EMERGENCY LIGHTING VIA EPC-SLA |
| | R-BT2 | F-SPAR-BT2 | EMERGENCY LIGHTING VIA EPC-SLB |
| | R-1, R-2, R-4, R-7, R-8 | F-SPAR-.. | MNS5; LCAR; WATER SUPPLY PUMPS; EL-ASL; SPRINKLER & JOCKEY PUMPS |
| spares | L-8 | SPARE | |
| meters | T-PA3 | 0 - 2500 (scale), A C AMPERES | |
| selector switches | AMMETER | OFF 1 2 3 (or A B C: FORM) | |
| break glass | BREAK GLASS SWITCH | MAIN SERVICE PROTECTORS L-MS & R-MS (wording INFERRED) | |
Signs: "HV" on E-A-7 rev 1 is E-A-1's symbol for **DANGER HIGH VOLTAGE**: one on each door of SS-PA (x -52.1, z -78.5; x 12.4, z -78.4) and one on each chamber's door (12.4, -46.2; -12.6, 47.3).
Voltage labels as photographed in an electric closet of 1 WTC in 2000 (1WTC-M5): yellow with black letters, "480 VOLTS", "208 VOLTS", "OFF", "ON"; a few red.

### 3.7 Colours
- Housings: on no sheet.  The 1970 board in the emergency generator plant (Inspection Pictures 8MVC-003X, -004X) is a dark blue gray with black instruments and white dials: the nearest of the same age.  Gray for SS-PA INFERRED.
- Fused switches on bus ducts in 1 WTC: light blue, median sRGB (82,166,205) in flash light (1WTC-M5).
- 13.8 kV: purple (0.5).
- Floor: dustproof concrete; walls painted block (architecture's J).

### 3.8 READ, and only usual
READ: the boards' sizes, bays, unit places, meters, selector switches, GDUs, interlocks, terminal cabinet's layout, temperature contacts, EPC lights and delay, D&G positions.  FORM only: handles of QMQB units (an external OFF / ON handle, padlock eyes), the service protectors' faces (push buttons or a charging handle, a flag OPEN / CLOSED, a blown fuse light for the anti-single phase device), louvres, hinges beyond those drawn, door catches, data plates.  "QMQB" and "service protector" were, as far as I know, FPE's own trade words: a maker's catalogue would settle the faces; none is on file.
**Not in the room on any sheet:** batteries, charger, d.c. panel, watthour meters, kW or volt meters, protective relay panel: these are at the Primary Distribution Center (Manual No. 5, contents: 120 V d.c. supply, metering).  Control power here is 480/120 V control transformers in the boards (E-X-3).

## 4. Cable ways, chambers, grounding, the room's own systems
### 4.1 13.8 kV
- **Pull cabinet by 1105:** west bay PF-P9 spare (empty conduit, ends there), then P4, P3, P2, P1 eastward; conduit centres in the floor x 4.09, 5.26, 6.43, 7.60, 8.77 at 14", z ~-74.8 (S).  The built stubs: x 4.92 .. 8.25 at 10", z -74.83, in the 4'-0" opening.  Keep the stubs (the opening is the structural sheet's) and let the cables spread inside the cabinet.
- **Out of its hood:** four 4" conduits, centre ~11'-4 1/2": P1 north at x 8.73, west at z -83.30; P2 x 7.59, z -81.06; P3 x 6.43, z -80.56; P4 x 5.29, z -80.01; each to "FLEXIBLE ARMORED CABLE TO RIGID CONDUIT CONNECTOR" and "WATER TIGHT FLEXIBLE CONDUIT" into its switch's top plate, flexible ends x -3.39 (P1), -10.71 (P2), -38.08 (P3), -45.39 (P4), all z -83.3.
- **Chambers by 505 and 1004** (E-A-126 orig., -127 rev 1, -128 orig.): block rooms with a door each; "2 WAY 180 DEG PULL AND SPLICE CABINET", 1'-10" deep, 11 ga. steel on 1 1/2" x 1 1/2" x 1/4" angles, removable front plates with captive screws, 10" bays, leaning 22 degrees; five 4" conduits 10" o.c. from the floor; bottom plate 0'-10 1/2" to 2'-3 1/4" up, axis ~11'-7" long, 3'-9" wide, top ends 11'-6 3/4" to 13'-0 1/4", then 5" conduits cast in the column's concrete; back at |x| 5.38, front at |x| 7.21.  Inside: cable supports with chains, splices, terminators, ground clamps, colour tapes, fireproofing tape.  505: PF-A1 to A4, A9 spare; 1004: PF-A5 to A8, A10 spare.  The built stubs (x +-6.17, leaning) agree.  Each: one FD-E lamp and its switch, DANGER HIGH VOLTAGE on the door.
- They hold no cable way to SS-PA: the three only share the bank under the floor.
### 4.2 480 V and below
- Bus ducts: 1.1.  Hangers on no sheet (E-A-131 orig. shows supports on gypsum walls only): rods from the steel at the risers and at most 10'-0" apart (FORM).
- **SPAR's** way: pullbox, 18x12 trough, pull box.  **SPAL's**: pullbox, 20x12 trough down to the 20x16 over LCAL, pull box.
- **Over the protectors' aisle, ~11'-5" up, W - E:** the transformer's secondary, 4-500 MCM & 1-#2, 4"C, at z -96.30, south at x -19.54 into the 18x12 trough, out of the pull box to closet C; F-SPAR-BT1 z -95.80 to SPAR's pullbox; F-SPBR-BT2 z -95.29, south at x -29.63 into the 20x12 trough; F-ESB-13 z -94.81, south at x -31.32 through the south wall to a box (-31.8, -70.1), then to the pull box.  F-EPCSLA-4 from EPC-SLA (-49.69, -98.21) to the disconnect (-42.90, -99.95).
- **Out of the pull box north, then east through the wall:** F-SPAR-4 z -82.89, F-SPAL-6 -82.39, F-SPAR-8 -81.98, F-SPAL-BT three at -81.56, -81.10, -80.57, F-LCAL-8 -80.18; on to the pump room's west wall (F-SPAR-4, F-SPAL-6 arrive z -82.9, -82.4).
- **Out of it south,** two rows 12'-1 3/4" and 11'-8 1/2" up, x -1.75, -1.32, -0.93, -0.54, 0.87, 1.30, 1.74, 2.16: F-SPAR-BT2, F-SPBR-BT2, F-LCAL-16 (2) over F-SPAL-3 (2), F-LCAL-5, -6 and -15 over F-SPAR-1 (2), 4-500 MCM over F-LCAL-3; eight conduits down the corridor at x 0 in the hung ceiling to the pull box south of Stair 3 (x -1.9 .. 2.3, z 7.1 .. 10.3) and closet C (E-A-7 part plan).
- **LCAL's top**, from its east end: F-LCAL-5, -6 ~0'-4"; -3 3'-7"; F-SPAL-4 five conduits 4'-3" to 6'-0"; -16, -15, -8 10'-0" to 10'-6".  Bottom: F-LCAL-12 x ~-21.2, -9 and -11 ~-23.1, -23.4.
- **Control:** 1" conduits ~10'-10" up from each protector's J.B. (z -93.5) and alarm J.B. (z -90.9); the west pair into the trough, the east four at x -8.40, -8.03, -7.68, -7.30 down to the terminal cabinet (5-#14, 6-#14, 3-#14).  Terminal cabinet, 40 terminals: 1-6, 7-12, 13-18, 19-24 a transformer each (medium temp., normal temp., common; N/P open, common, closed); 25-27 L-MS open, common, closed; 28-30 R-MS; **31, 32 the heat detector, "AMBIENT TEMP. ALARM"**; 33-40 spare (E-X-3 rev 5; rev 1: 31-40 spare).  In rev 5 jumpers join the four transformers' "medium temp." and "protector open" contacts to **one common alarm** on terminal 1, "MEDIUM TEMP. AND/OR NETWORK PROT. OPEN ALARM"; the wires on to the Project Control Center are "future, by others".
- **Break glass:** from the switch by the east door to a J box over the aisle (-23.1, -83.8), from it to both boards (E-A-7 rev 1; doubtful, 7.1 o).
- **1973:** feeders west through the west wall z -93.8 .. -91.6, east z -94.4 .. -92.4 (F-LCAR-2, F-DPSMELA-1, F-EDPSLA-2, EL-ASL's B-2), north through the wall x -25.5 .. -22 into the outside pull box.
- **1996:** 1 1/2" and 1 1/4" from the panels at 1103 west along z ~-76.5 through the west wall to a 12x12x6 box, north on the plenum side of that wall "below ex. conduits", to the Fire Command Center over columns 103 - 109; 3/4" with #8 to column 1103's steel.
### 4.3 Grounding
Copper bus 1/4" x 2", 2" off the south wall on copper spacers 2'-0" o.c., from 1102 to 1105, thermal weld to the steel, two at each of the four columns; ~9'-8" up behind LCAL, "DROP GROUND BUS TO 2'-0" A.F.F. AT THIS POINT" x ~-28 and 2'-0" up west of it.  #3/0 green insulated from every board and transformer, #3/0 15 kV insulated to the D&G switches (E-A-120).  **Under the floor** (E-X-6 rev 1, notes 1, 6, 7): two #2/0 in 1 1/4" conduit from the counterpoise outside the north wall, south at x ~4 and ~24 to columns 505 and 506, with branches west at z ~-80 and ~-77 to the bus at x ~-44 and ~-14 (S, +-1 ft).  The counterpoise is nowhere in the model; these would show on B2's ceiling.
### 4.4 Lighting, receptacles (E-A-7 rev 1)
Twenty fluorescents type FD, 4'-0", N - S, 10'-0" over the floor (note 2).  FD on **LPCSLA-7**, switch S; FD-E on ERPC1A-10 (circuit INFERRED from the home run "10, 12"), switch with pilot light S_P; both on the corridor side north of the east door (x 12.4, z -80.2 and -81.3).
| z | FD at x | FD-E at x |
|---|---|---|
| -99.6 | -46.2, -24.9 | -35.1 |
| -94.7 | -14.8, 8.3 | -0.6 |
| -88.4 | -49.2, -34.9, -14.8, -0.5 | -41.9, -24.7, -7.6, 8.3 |
| -78.4 | -49.0, -24.7, -14.8, 8.4 | -34.8, -4.2 |
**One does not fit:** (-14.8, -94.7) stands in the 4000 A bus (9'-11 1/2" up); note 11 lets lamps move: turn it E - W at z ~-95.5.
Two receptacles ERPC1A-12 ("SUBSTATION RM. RECEPTS.", E-A-115): on 118's casing (-30.2, -100.8) and on the south wall (-4.2, -72.3).
### 4.5 Ventilation, fire protection, telephone
- Supply 11,000 cfm of ACS-S5-2, return 13,800: `b1_mep.md` 1.3.  Its 34x18 supply on z -87.0, tight to the steel (bottom ~11'-10", INFERRED), crosses over both boards: **check it against SPAL's pullbox conduits and the north end of the 20x12 trough.**
- No sprinkler, no standpipe, no smoke detector of SS-PA on any sheet.
- **One heat detector: build it.**  "HEAT DETECTOR IN SUB. STATION RM.", 2-#14, 1/2"C, to terminals 31 and 32 (E-X-3 rev 5, typical for all network substations).  Type and place from the twin: "125 DEG FIXED TEMP. HEAT DETECTOR" over the aisle between the boards, a little south of its middle (E-B-72 rev 5): here x ~-24.4, z ~-87.5 (INFERRED), at the ceiling beside the supply duct; its conduit south and east to the terminal cabinet.
- The fire alarm of 1995-2001 in the sub-grade (WTC-861.474B) is not on file.
- No telephone in the room.  Nearest: speaker (14.3, -97.4) and station (19.9, -100.4), both in the corridor outside.

## 5. What could work, as with "Big Blue"
`WTCBoard` (one actor, many instances) carries handles, lamps and meters as it does the 960 controls.
### 5.1 The chain
1. **A feeder lost** (its breaker at the PDC, or its D&G switch OFF): that transformer dies, its protector opens by itself on reverse power, its ammeter falls to 0, the other three rise by a third.  **Nothing goes dark.**  Two lost: the same.  All four: the collector bus is dead.
2. **Primary switch:** E interlock: it cannot be moved while the protector is closed.  K interlock: the tap changer's key.  E-X-3 rev 5 note 10: key interlocks between every active breaker of the PDC and its D&G switches, feeders P-1 to P-8 four keys each: GRD only with the key that the open breaker sets free.  In the game: protector to OPEN first, then OFF; GRD refuses, its key is at the PDC on B3.
3. **Protector:** OPEN - AUTOMATIC - CLOSED; in AUTOMATIC it closes again when its transformer is live.  High temperature trips it.
4. **The mains' trip** (at each main; from the break glass too, if it is built): L-MS and R-MS open, all units of both boards dead, LCAL and LCAR with them.  **L-BT, R-BT1 and R-BT2 stay alive**: ahead of the mains: fire pump and emergency lights go on.  The mains are closed again by hand.  The high temperature alarm and a protector's opening give the one common alarm of 4.2.
5. **R-BT1 opened** (steps INFERRED from the diagram, the 3 s READ): after 3 s A4 turns to A3: Tower B's feeder.  That lost too: the generators start, A3 turns to F-ESB-13.  Lights on EPC-SLA: white both sources, green normal, red emergency.
### 5.2 What goes dark
| opened | dead in what is built |
|---|---|
| LCAL L-6 | LPCSL1A, 2A, 3A, 5A: the normal lights of B2, B3, B4, B6 (and B5); emergency lights FC1-E, FD-E, FI-E stay |
| LCAL L-5 | LPCSLA: B1's lights, SS-PA's own FD |
| LCAL L-15 (or L-4, or SPAL L-4) | RPCSL1A - 5A and RPCSLA: receptacles, plenum lights, and **RPCSL1A-8, "Big Blue"'s circuit** |
| LCAL L-9, L-11, L-12 | B2's three disconnects: shop, corridor no. 4, janitor |
| SPAR R-1 / SPAL L-3 | MNS5 / MSS5: B6's fans and pumps, north / south; "Big Blue"'s lamps follow |
| LCAL L-2 (proposed) | Freight Elevator 5: it stops where it is |
| SPAL L-6, SPAR R-4 | the four house pumps in the pump room |
| SPAL L-BT, SPAR R-8 | nothing to see: TS-SLA, ATS-SLA turn to F-ESB-3, -14 |
| SPAL L-2, SPAR R-7 | ATS-SLLA, -SLRA turn to EPC-SLA A2; lifts J-1 to J-3 go on |
| R-BT1 and the emergency source | ERPC panels: emergency lights out |
Not fed from here: F.E. 50 (EPC-110A, E-X-10), cars 5, 6, 7, 17 and the express lifts (EL-A panels, E-A-100).
### 5.3 Meters that follow
Each ammeter = the load on the bus / number of closed protectors.  Full-load amperes at 480 V for the sum (table values, INFERRED): 300 HP 361, 100 HP 124, 75 HP 96, 60 HP 77, 50 HP 65, 25 HP 34, 5 HP 8; a motor control center ~40% of its fuse; lighting ~60% of its panel's.  At rest some 250 to 400 A a transformer on the 0 - 2500 scale.  The selector switch OFF = 0, 1, 2, 3 = a little apart.
### 5.4 Interlocks worth keeping
Unit doors open only with the handle OFF (FORM); service protector: one pole's fuse blown trips all three (the * units); TS-SLA: red push button TRANSFER TO EMERGENCY POWER, two white lights NORMAL, EMERGENCY (E-X-11 rev 1, drawn for floor 41; E-A-99 rev 1 for TS-SLA).

## 6. B1's other electrical things
### 6.1 Panels and closet C (E-A-115 rev 1, E-A-86 rev 1, E-A-7 rev 1)
Closet C's south room, panels on its north wall (z 2.5), surface mounted: RPC x 5.0 .. 6.6, LPC x 6.8 .. 8.5; tap boxes at the ceiling on F-LCAL-15 and F-LCAL-5; F-LCAL-6 goes down between them; tap box of the 4-500 MCM by 804; cable support and pull box with 4 x 8 sleeves (F-ESB-10 (4), -11 (4), -6 (2), F-LCAL-3, -16, three 3" fire communication); C.P.B. (10.5, 6.1); red lamp R, receptacle.
- **LPCSLA**, 480/277 V, 225 A, 200 A switch, 150 A fuses: 1, 3, 5 corridor & lobby; 2, 4, 6, 7 general lighting, 20 A 1P; 8 - 24 spare; 25, 26 3P 15 A H.W.C. pumps 1/2 HP; 27 3P 30 A spare; 28 3P 30 A MAIL RM. DISC. SW.
- **RPCSLA**, 120/208 V, 100 A, 70 A fuses: 1, 2, 3, 5, 7 receptacles & lighting 15 A; 4, 6, 8, 10, 14 cleaning receptacles 20 A; 9 H.W. heater controls; 11, 13, 15, 17, 19 A.C. plenum lighting; 20 3P 50 A spare; 12, 16, 18, 21, 23 spare.
- **ERPC1A** (on the Concourse): 3, 13 - 16 core lighting & receptacles; 7 - 9, 11 lighting; 12 SS-PA's receptacles; 18 water supply pump panel's controls; 5 air lock control; 17 3P 15 A air lock compressor.  ERPCSL2A-15, -16 the pump room's two battery chargers.
### 6.2 Lights (E-A-7 rev 1; S +-0.3 ft; "8'" = two 4' in line; a = LPC-1, b = LPC-3, c = LPC-5; notes: FC1 in corridors, loading vestibule, air locks, mail room; FD at 10'-0" in pump room and SS-PA; B incandescent at 7'-6" in plenums)
- N elevator lobby (x -1..31, z -115..-106): FC1-E singles N-S at x 3.0, 10.9, 19.1, 27.1, z -110; J at (4.6,-112.4) (12.6,-112.3) (28.6,-112.4) (17.3,-108.1); "DN" at (-1.1,-113.3) to sub level; LPC-8 2-wire; SK (key switch) at ~(10.8,-106.3)
- N corridor (z -100.3, E-W singles): b ckt 3 at x 14.9, 25.0, 35.0; FC1-E x 45.0 ; b ckt 3 x 54.9, 64.8 ; J below each
- corridor x 15 (E of SS-PA): b ckt 3 (14.8,-90.2), FC1-E (15.0,-80.2) ERPC1A-10,12, b ckt 3 (15.0,-69.2), (14.9,-58.2)
- speaker at (14.3,-97.4); station "to C.P.B." (19.9,-100.4) box with dot; J (15.3,-94.9)
- cleaning receptacle (half black) at (17.0,-71.2) ; RPC-14 at (42.1,-98.6)
- "b" z -51.3 E-W: x -0.2; FC1-E (7.9,-51.5); J (1.8,-49.8)
- corridor S of unassigned #3: doubles N-S z -48.2 at x 20.0, 33.2, 46.3 (b, ckt 3); FC1-E double x 59; c ckt 5 at x 71, 84.6, 97 (z -48.2)
- corridor x 0 (single E-W): b ckt 3 z -51.3, -40.4, -29.5, FC1-E -18.9, (b at x -8.2 -19), b -8.0, +2.9 ; S part: a ckt 1 z 26.3, 36.3(FC1-E), 46.2
- E area doubles N-S, c ckt 5: x 71.3, 84.8, 97.2 at z -48, -32, -16, 0 , 15 ; FC1-E doubles at (84.8,-32), (84.8,0), (59,15)
- lifts' lobbies: c ckt 5 (27.6,0.5) , (53.5,0.5) ; b ckt 3 (-53.5,0.5) (-27,0.5)
- S cross corridor doubles N-S z ~15: b ckt 3 x -58.8 (FC1-E), -46, -33, -20 (FC1-E), -7.3 ; a ckt 1 x 7.2, FC1-E 20, a 33, a 46 ; FC1-E 59, c 71.3, 84.8, 97.2
- W vest z 15: a ckt 1 x -99.6, -89.5, FC1-E -79.6, a -69.5 ; W corridor x -99.5: a z 25, FC1-E 35, a 45, a 55 ; vest at z 65
- E corridor x 75.3: a ckt 1 z 27, 38, FC1-E 49, a 60, 71, 82, 93 ; SE vest x 65.5, 75.5 z 99 ; x 55 z 99.7
- mail room: doubles E-W x 11, 24, 37.5, 51, 64.5 ; z 45.5, 53.5, 61, 68.5 ; switches SSS at W door (LPC-2,4,6) ; FC1-E at z 53.5(x 11) and 61 (x 51)
- loading dock vest: doubles N-S x 84.8, 96.5 z 55, 70.5 ; x 84.8 z 84.8 ; single 94 ; air locks doubles FC1-E x 84.8, 96.5 z 37.5; S_P at z 48

### 6.3 Pump room, electrical (part plan 1/8", E-A-7 rev 1; E-A-98 rev 1)
| item | x | z | fed by |
|---|---|---|---|
| WATER SUPPLY PUMP CONTROL PANEL (F.B.O.) | 60.8 .. 71.1 | -96.9 .. -95.9 | F-SPAR-4, F-SPAL-6, control ERPC1A-18 |
| pumps no. 4 (60 HP), 3, 2, 1 (100 HP), each J box and disconnect at x 63.6 | 65.5 | -91.6, -86.5, -81.6, -76.7 | 60 HP 6-#1/0 & 1-#8 & 2-#14, 3"C; 100 HP 6-250 MCM & 1-#6 & 2-#14, 4"C (note 7) |
| fire pump 300 HP, its starter | 75.4; 73.3 .. 77.2 | -66.2; -60.6 .. -57.6 | TS-SLA |
| sprinkler pump, jockey pump, their starters | 80.6 .. 83.5; 87.1 .. 90.8; 80.7 .. 84.6 | -70.5 and south; starters -60.6 .. -57.6 | ATS-SLA |
| ATS-SLA (150 A), east wall | 96.2 .. 97.2 | -66.6 .. -64.5 | F-SPAR-8, F-ESB-14 |
| TS-SLA (1200 A floor cabinet; also lettered TS-ASL), east wall | 96.2 .. 97.2 | -63.9 .. -59.6 | F-SPAL-BT, F-ESB-3 |
| south wall, z -54.8, west to east: two H.W.C. pump starters 65, 67; charger 70.2; battery 72.6; MANUAL TRANSFER SWITCH 75; battery 77.5; charger 79.8; FIRELINE TELEPHONE COMM. SYSTEM INTERCONNECTING BOX 81.6 .. 84.5; telephone with bell 85.6; master station 87.6; speaker 89.4 | | | LPC-25, -26; ERPCSL2A-15, -16 |
| hot water heater's controls and recording thermometer | 61.8 | -65.1 | RPC-9 |
### 6.4 Receptacles, stations, speakers, signs (E-A-7 rev 1, (S))
- Cleaning receptacles (20 A, hinged flap): (2.0, -23.5) RPC-4; (40.4, 8.7), (68.5, -17.1) RPC-6, -8; (-99.6, 39.9) RPC-8; (-36.4, 22.3) RPC-10; (42, -99) RPC-14; (17.0, -71.2); (1.7, 40.4); (72.9, 56.9).
- Duplex: (-42.5, -44.2), (-64.4, -89), (-100.7, -70) RPC-7, (-7 or -9: UNREAD); (-44, 39.3), (-8, 51) RPC-1, -3; (-85, 19.5), (-96, 53), (-84, 77), (-58.5, 89), (-10, 100.7), (33.5, 75); mail room (35, 38.7), (54.5, 38.9), (17.4, 43) RPC-3, (70.1, 57.9), (39.4, 72.5), (61.7, 72.5), (4.4, 60.6) RPC-5; loading dock (80.1, 54.4), (79.8, 70.4), (80, 89.2) RPC-5.
- Emergency stations, home to the C.P.B.: (19.9, -100.4), (2.3, -12.0), (-65.8, 11.4), (101.2, 19.8), (77.8, 93.9).  Speakers: (14.3, -97.4), (89.6, -16.6), (-0.1, 15.0), the pump room's.  E-JK-29 rev 4 adds a station at column 430, El 294.
- Exit lights X-2: (69.9, -99.6), (82, -111.5), Stair K-1 (-123.3, 71), (-119, 74.5), (-120, 84.5); X (1.5, -10).
- Disconnects: 60 A 3P 250 V unfused (53.1, -54.2), F-LCAL-8 dropping along x 53 from z -80; mail room 60 A 3P 600 V unfused (14.2, 43.3), 4-#10, 1"C from LPC-28.
- Empty 1" conduits with J boxes for tenants' panels: (28.1, -72.3), (-66.1, -44.2) to ERPC1A, (-25, -44.4), (-69.5, 22.6), (-69, 72.5), (-10.2, 70.4) to ERPC1A, (-8.1, 72.5).
- Fan room VS-SL-1: motor 15 HP with disconnect (-95, -77) from MCC MNS5-7B; AUTO-ROLL FILTER 1/6 HP with starter (-82, -79.8) from LP-MNS5-7; start-stop station (-85, -79.8); smoke detector SS-23 to B6's panel (E-A-107 rev 1).
- Telephone: closets NW (-13, -41) and SE (x 9 .. 13, z 38 .. 43; three 3" sleeves, capped); risers E (69, 31) and W (-69, -34) ten 4" each.
- Plenums: vapour-tight lamps on RPC-15, -17 (NW), -11, -13 (SW), -19 (SE), switches with pilot lights at their doors.
### 6.5 The police desk
It is **outside Tower A**: "SECURITY CENTER ELEV. 294'-0"", E-JK-50 rev 6 (4-4-74), zone K, columns K-35/9 to K-41/10, by a loading platform; Manual No. 11: "Security Control Room (Police Desk)" among B1's rooms.  Security desk, control areas no. 1 and 2 on a raised floor, captain's, lieutenants' and clerical offices, lockers, key control, lost and found, locksmith, first aid; panels RPSL-SC, ERPSL-SC; desk equipment "items 1 to 14", multi-outlet strips 6" o.c., radio receptacles: the items' list is on AK-76-A.  Its voice reaches Tower A by the three 3" fire communication conduits in closet C and the C.P.B.s (E-A-98).  For v2.23: the speakers may speak; the room itself waits for zone K.

## 7. Conflicts, and questions
### 7.1 Conflicts, with what I would do
| no. | conflict | do |
|---|---|---|
| a | EPC-SLA: 38" (E-A-99 string), 4'-6" drawn (E-A-72), ~3'-10" drawn (E-J-12) | 38" |
| b | ATS-SLLA / -SLRA: E-A-72 letters SLRA west, SLLA east; E-J-12 rev 12 and rev 17 the other way, with the feeders | E-J-12 |
| c | EL-ASL 6'-4" (E-A-72) or 29" (E-JK-19 string); LCAR 12'-10" (E-A-72) or 10'-4" (E-J-12) | the later ones |
| d | transformer 150 kVA (E-A-72, E-X-10) or 300 kVA (E-X-10A, E-J-12); BT fuses 200 or 400 A | 300 kVA, 400 A |
| e | sprinkler and jockey pumps 75 and 25 HP (E-A-72, E-X-10) or 100 and 5 HP (E-X-10A rev 2) | 100 and 5; ask `b1_mep.md` 2.5 first |
| f | E-X-8: L-5 SPARE, feeders F-SPAL-8, F-SPAR-9 on spares; E-A-72: units "thru L-12 / R-12", eleven drawn (rev 1 clouds an empty row under R-11) | E-A-72's drawn eleven |
| g | wrong references: E-A-72 note 1 "E-X-9" (it is E-X-8), E-A-7 note 5 "E-A-107" (it is E-X-3) | - |
| h | pull cabinet 5'-10" with 14" bays (E-A-72), floor opening 4'-0", stubs at 10" | keep the stubs, 4.1 |
| i | order of PF-P1 to P9 in the model | rename, 0.4 |
| j | F-LCAL-5 or -6 for the sub-levels; E-A-86's plan "sub-level #3, 3rd & 5th floors" shows -5, all others -6 | -6 |
| k | LPCSLA-8 lights the north lift lobby (E-A-7), "spare" (E-A-115) | E-A-7 |
| l | a lamp in the 4000 A bus | 4.4 |
| m | Emergency panelboard #2 at 1103 (1996) is on no earlier sheet; in 2 WTC the same place has EDPSG-SLB/A (E-5) | build it as a panel of EDP-SLA's kind, its circuits INFERRED |
| n | B2-DISC-1008 "F-LCAL" without a unit | leave "F-LCAL"; or ERPC1A-17 (2.2) |
| o | **Break glass switch:** on E-A-72 rev 1, E-A-7 rev 1 and E-X-3 rev 1 (all 12-18-67).  E-X-3 rev 5 (6-24-70) has dropped the diagram "typical for network substations" and kept only the PDC's; the twin has no switch on E-B-72 rev 5 nor on E-B-7 rev 3, whose notes drop E-A-7's note 5.  No later sheet of SS-PA itself says it was left out; "REMOTE TRIP" stays at the mains | question 2 |
| p | Heat detector: none on E-A-72 and E-A-7 (1967), standard on E-X-3 rev 5 (1970) | build it |
### 7.2 Only the user can answer
1. **The state of the room:** as in 2001, that is E-A-72 with contract 602.00's equipment (1973) and the two panels of 1996?  *I recommend yes.*
2. **The break glass switch by the east door:** drawn in 1967, gone from the later general sheet and from the twin (7.1 o).  *I recommend leaving it out, and tripping L-MS and R-MS at their own fronts.*
3. **Freight Elevator 5's unit:** no sheet has one.  LCAL has two spare 480 V units.  *I recommend LCAL L-2, 200 A frame, 125 A fuses for 50 HP / 65 A, plate "L-2 / F-LCAL-2 / FREIGHT ELEVATOR 5", and the feeder renamed from F-SSPA-FE5.*
4. **Purple conduits** for the 13.8 kV in SS-PA and the chambers, with DANGER HIGH VOLTAGE in white?  The report says it of the duct banks, the photographs show conduits too.  *I recommend yes.*
5. **The concourse tenants' panel** (only on E-A-72, N.I.C.) left out?  *I recommend yes; L-5 and R-3 stay as units without a load.*
6. **Does the engineer who knew "Big Blue" remember Substation 294A?**  Its colour, the faces of the service protectors, the plates: on no sheet, no photograph found.  *I recommend asking; without an answer, FPE gear in medium gray, black plates with white letters.*
7. **The later pair of doors in the east wall** (plans of 1998 and 2001, no sheet of its making, no size)?  *I recommend building it: it is the state of 2001; size after the corridor's other pairs.*
8. **May a visitor darken B6 to B2** by a handle, in a game of several players?  *I recommend yes, with emergency lights left on and everything reversible at the same place.*
### 7.3 Not found or not read
Height of the pull box, of the 300 kVA transformer, of LCAR; LCAR's and the transfer switches' fronts; EL-ASL B-1's fuse; feeder of R-2 (size); the D&G switches' and protectors' faces; any photograph of SS-PA; Manuals No. 5, 6, 8, 11 beyond their opening pages (Manual No. 11 ch. 3 is this room).  Looked at and without anything for the room: E-A-118, -119, -131, E-AB-1 to 4 rev 4, E-X-2, -5, -9, -9A, EUM-25 and E-P-35 (camera files), E-A-107 and E-B-107 (fans and pumps; no break glass), WTC-176 SP-7, WTC-749.00 SP-2 and -3, WTC-802.071 A-27, -802.072a, -804.041, -861.082 (B6, 7, 41, 75, 108 only), -881.073 (garage), SCA-143 rev 3.  Not opened: E-A-74 to -80, E-B-99, E-B-115, E-C-26 / -27, E-P-38 to -47, WTC-945.083, -861.571.
**Photographs worth a look** (under `3 - Photos & Videos/1 - Pictures & Home Video`, never into the repository): `17 - Specific Collections/Merritt & Harris ...` CP-17 to CP-20, SG-M12, 1WTC-M5; `.../World Trade Center Inspection Pictures [Pre 9-11]` 1MVC-009X, -010X, 2MVC-004X, 7MVC-006X, 8MVC-003X, -004X; `RE-SORT/5 - Northeast Plaza Building/Standby Generator Penthouse/Primary Switchgear.JPG`.
