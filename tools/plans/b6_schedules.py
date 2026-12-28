"""v2.17: the schedules of B6's mechanical room, typed off the sheets: M-A-139 rev 6 (supply units), M-A-141 rev 12 (return and exhaust fans), M-A-150 rev 3 (motor control centres).
-> data/tower_a/b6_schedules.json.  Column by column as the sheets have them; what a later revision's pen has struck through is noted, not left out."""
import json
def coil(n, h, l, area, rows=1): return dict(sections=n, casing_in=h, tube_ft=l, face_sqft=area, rows=rows)
def fan(cfm, sp, rpm, disch, cls, rot, width, wheel, size, door, bhp, hp, motor_rpm, motor_at, **k): return dict(cfm=cfm, sp_in=sp, rpm=rpm, discharge=disch, cls=cls, rotation=rot, width=width, wheel_in=wheel, size=size, access_door=door, bhp=bhp, hp=hp, motor_rpm=motor_rpm, motor_at=motor_at, **k)
H37, H33 = 37 + 7 / 16, 33.25
S = {
 'VS-S5-1': dict(service='SUB-GRADE TENANT STORAGE, EL 242, 253', preheat=coil(4, H37, 6.5, 71.0), fan=fan(51320, 3, 581, 'UB', 'I', 'CCW', 'DWDI', 54, '8054', 8, 28.7, 40, 1750, 'Y')),
 'VS-S5-2': dict(service='GARAGE MAKE-UP, EL 264', preheat=coil(1, H37, 7.5, 20.5), fan=fan(14855, 2.5, 631, 'UB', 'I', 'CCW', 'SWSI', 45, '8045', 8, 6.87, 10, 1750, 'Y')),
 'VS-S5-3': dict(service='MER BLDG. SERVICES VENTILATION, EL 242', preheat=coil(2, H37, 7, 38.0), fan=fan(30830, 2, 445, 'UB', 'I', 'CCW', 'SWSI', 60, '8060', 8, 12.9, 15, 1750, 'Y')),
 'VS-S5-4': dict(service='TOWER "A" TENANT STORAGE, EL 264, 274, 284', preheat=coil(4, H37, 6, 66.0), fan=fan(49720, 3, 575, 'UB', 'I', 'CCW', 'DWDI', 54, '8054', 8, 27.7, 40, 1750, 'Y')),
 'VS-S5-5': dict(service='SUB-GRADE TENANT STORAGE, EL 242, 253', preheat=coil(4, H37, 7, 76.0), fan=fan(55030, 3, 545, 'UB', 'I', 'CW', 'DWDI', 54, '8054', 8, 31.3, 40, 1750, 'X')),
 'VS-S5-6': dict(service='SUB-GRADE TRUCK DOCK, EL 290', preheat=coil(6, H33, 7, 97.5), fan=fan(73500, 3, 358, 'TH', 'I', 'CCW', 'SWSI', 89, '8089', 4, 41.3, 50, 1750, 'Z')),
 'VS-S5-7': dict(service='MER BUILDING SERVICES VENTILATION, EL 242', preheat=coil(2, H37, 6, 33.0), fan=fan(28200, 2, 430, 'UB', 'I', 'CCW', 'SWSI', 60, '8060', 8, 12.0, 15, 1750, 'Y'), note='28,200 by M-A-2 (7,020 + 21,180) and the coils; the first digit in the fan\'s column is unclear'),
 'VS-S5-8': dict(service='SUB-GRADE TRUCK DOCK, EL 290', preheat=coil(6, H33, 7.5, 105.0), fan=fan(73500, 3, 473, 'TAU 30', 'I', 'CW', 'DWDI', 66, '8066', 8, 41.0, 50, 1750, 'Y')),
 'VS-S5-9A': dict(service='REFRIGERATION ROOM', preheat=coil(8, H33, 9.5, 176.0), fan=fan(133330, 2.5, 393, 'TAU 30', 'I', 'CCW', 'DWDI', 81, '8081', 4, 67.4, 75, 1150, 'Y', vanes=True)),
 'VS-S5-9B': dict(service='REFRIGERATION ROOM', preheat=coil(8, H33, 9.5, 176.0), fan=fan(133330, 2.5, 393, 'TH', 'I', 'CCW', 'DWDI', 81, '8081', 4, 67.4, 75, 1150, 'Y', vanes=True)),
 'VS-S5-9C': dict(service='REFRIGERATION ROOM', preheat=coil(8, H33, 9.5, 176.0), fan=fan(133330, 2.5, 393, 'TAU 30', 'I', 'CCW', 'DWDI', 81, '8081', 4, 67.4, 75, 1150, 'Y', vanes=True)),
 'VS-S5-10': dict(service='SUB-GRADE TENANT STORAGE, EL 242, 253, 264, 274', preheat=coil(4, H37, 7.5, 82.0), fan=fan(60320, 3, 519, 'UB', 'I', 'CW', 'DWDI', 60, '8060', 4, 33.6, 40, 1750, 'W')),
 'VS-S5-11': dict(service='GENERATOR ROOM', preheat=coil(3, 20 + 9 / 16, 7.5, 30.75), fan=fan(25000, 2.5, 846, 'TAU 45', 'I', 'CCW', 'DWDI', 37, '8037', 3, 13.0, 20, 1750, 'W')),
 'ACS-S5-1': dict(service='TOWER "A" BLDG. SERVICES, EL 284, 294', preheat=coil(2, 29, 6, 25.0), cooling=dict(sections=2, tubes=24, tube_ft=7, face_sqft=38.6, rows=6, gpm=104), fan=fan(19340, 3.75, 931, 'UB', 'II', 'CCW', 'SWSI', 40, '8040', 4, 14.2, 20, 1750, 'Z')),
 'ACS-S5-2': dict(service='TOWER "A" UTILITIES, SUB-STATION & PUMP RMS., EL 294', preheat=coil(2, H33, 4.5, 21.0), cooling=dict(sections=1, tubes=24, tube_ft=9.5, face_sqft=26.3, rows=4, gpm=75), fan=fan(13800, 3, 850, 'UB', 'I', 'CCW', '2 WHEELS DWDI', 20, 'A16128', None, 9.5, 15, 1750, '2LU', cabinet=True)),
 'ACS-S5-3': dict(service='TOWER "A" LOADING DOCK, EL 294', preheat=coil(2, H33, 4, 19.0), cooling=dict(sections=1, tubes=24, tube_ft=9.5, face_sqft=26.3, rows=6, gpm=70), reheat=coil(2, H33, 4, 19.0), fan=fan(12940, 3.75, 771, 'UB', 'II', 'CW', '1 WHEEL DWDI', 24.5, 'A17228A', None, 11.2, 20, 1750, '3RU', cabinet=True)),
 'ACS-S5-5': dict(service='PLAZA & TOWER "A" BLDG. SERV., EL 242, 284, 294', preheat=coil(3, 29, 8.5, 52.5), cooling=dict(sections=3, tubes=24, tube_ft=9, face_sqft=74.7, rows=6, gpm=202), fan=fan(37625, 3.75, 594, 'UB', 'II', 'CW', 'SWSI', 60, '8060', 4, 26.2, 40, 1750, 'Z')),
}
R = {
 'ACR-S5-1': dict(service='TOWER "A" BLDG. SERVICES, EL 284, 294', fan=fan(13615, 1.5, 642, None, 'I', None, 'INLINE', 40.25, '240', 'opp. motor', 4.36, 7.5, 1750, '1R', platform=True)),
 'ACR-S5-2': dict(service='TOWER "A" UTILITIES, SUB-STATION & PUMP ROOMS, EL 294', fan=fan(13800, 2, 675, 'TH', 'I', 'CCW', 'SWSI', 40, '8040', 3, 5.33, 7.5, 1750, 'Y')),
 'ACR-S5-3': dict(service='TOWER "A" LOADING DOCK, EL 294', fan=fan(3500, 2, 971, 'UB', 'I', 'CW', 'SWSI', 27, '8027', 9, 2.07, 3, 1750, 'W')),
 'ACR-S5-5': dict(service='PLAZA & TOWER "A" BLDG. SERV., EL 242, 284, 294', fan=fan(26185, 2, 511, 'UB', 'I', 'CW', 'SWSI', 54, '8054', 4, 10.2, 15, 1750, 'X')),
 'E-S5-7': dict(service='TOWER "A" M.E.R. EXHAUST', fan=fan(24000, 1.25, 468, 'UB', 'I', 'CCW', 'DWDI', 45, '8045', 8, 5.6, 7.5, 1750, 'Z')),
 'E-S5-8': dict(service='TOWER "A" M.E.R. EXHAUST', fan=fan(44000, 1.25, 348, 'UB', 'I', 'CCW', 'DWDI', 60, '8060', 8, 10.5, 15, 1750, 'Z')),
}
def u(no, name, eq='', hp='', nema='', starter='', switch='', note=''): return dict(unit=no, nameplate=name, equipment=eq, hp=hp, nema=nema, starter=starter, switch=switch, note=note)
A, MO, HOA = 'ATL', 'MO', 'HOA'
IN = [u('1A', 'INCOMING SERVICE'), u('1B', 'LIGHTING PANEL DISCONNECT SWITCH', note='high interrupting capacity type'), u('1C', 'LIGHTING PANEL BOARD'), u('1D', 'LIGHTING PANEL TRANSFORMER', note='10 kVA, 480 V, 3 ph, 3 W to 120/208 V, 3 ph, 4 W')]
M = {
 'MCC-MN-S5': dict(bus='800 AMP MAIN BUS', width_ft=11 + 8 / 12, height_ft=9.0, pullbox_in=18, sections=7,
  # the panel sketch: each section's units from the top; the numbers: how many of its five equal spaces each takes
  sketch=[[('1A', 1), ('1B', 1), ('1C', 1), ('1D', 2)], [('2A', 2), ('2B', 1), ('2C', 1), ('2D', 1)], [('3A', 1), ('3B', 2), ('3C', 1), ('3D', 1)], [('4A', 2), ('4B', 1), ('4C', 1), ('4D', 1)], [('5A', 1), ('5B', 1), ('5C', 2), ('5D', 1)], [(f'6{c}', 1) for c in 'ABCDE'], [(f'7{c}', 1) for c in 'ABCDE']],
  units=IN + [u('2A', 'SUB GRADE TENANT STORAGE SUPPLY FAN', 'VS-S5-1', 40, 3, A, MO), u('2B', 'GARAGE MAKE UP AIR FAN', 'VS-S5-2', 10, 1, A, MO), u('2C', 'TOWER "A" BUILDING SERVICE SUPPLY FAN', 'ACS-S5-1', 20, 2, A, MO), u('2D', 'TOWER "A" BUILDING SERVICE RETURN FAN', 'ACR-S5-1', 7.5, 1, A, MO),
   u('3A', 'MECHANICAL EQUIPMENT ROOM SUPPLY FAN', 'VS-S5-3', 15, 2, A, MO), u('3B', 'TOWER "A" TENANT STORAGE SUPPLY FAN', 'VS-S5-4', 40, 3, A, MO), u('3C', 'TOWER "A" UTILITIES, SUB-STATION & PUMP ROOMS SUPPLY FAN', 'ACS-S5-2', 15, 2, A, MO), u('3D', 'TOWER "A" UTILITIES, SUB-STATION & PUMP ROOMS RETURN FAN', 'ACR-S5-2', 7.5, 1, A, MO),
   u('4A', 'SUB-GRADE TENANT STORAGE SUPPLY FAN', 'VS-S5-5', 40, 3, A, MO), u('4B', 'TOWER "A" LOADING DOCK SUPPLY FAN', 'ACS-S5-3', 20, 2, A, MO), u('4C', 'TOWER "A" LOADING DOCK RETURN FAN', 'ACR-S5-3', 3, 1, A, MO), u('4D', 'TOWER "A" MECHANICAL EQUIPMENT ROOM EXHAUST FAN', 'E-S5-7', 7.5, 1, A, MO),
   u('5A', 'SPARE'), u('5B', 'SPARE'), u('5C', 'SUBGRADE TRUCK DOCK SUPPLY FAN', 'VS-S5-6', 50, 3, A, MO), u('5D', 'TOWER "A" MECHANICAL EQUIPMENT ROOM EXHAUST FAN', 'E-S5-8', 15, 2, A, MO),
   u('6A', 'CONDENSATE PUMP DISCONNECT SWITCH', 'CP-S5-1', 5, 1, note='remote starter'), u('6B', 'CONDENSATE PUMP DISCONNECT SWITCH', 'CP-S5-1', 5, 1, note='remote starter; the sheet has CP-S5-2 here and twice more in MCC-MS-S5: the duplex pump CP-S5-1 has two motors'), u('6C', 'TRANSFER FAN ELEV. 264', 'T-S3-1', 10, 1, A, MO), u('6D', 'TRANSFER FAN ELEV. 274', 'T-S2-1', 2, 1, A, MO), u('6E', 'TRANSFER FAN ELEV. 274', 'T-S2-2', 7.5, 1, A, MO),
   u('7A', 'TRANSFER FAN ELEV. 284', 'T-S1-1', 0.75, 1, A, MO, 'the sheet has T-S2-1; M-A-141: T-S1-1'), u('7B', "GARAGE FRESH AIR MAKE-UP 294'", 'VS-SL-1', 10, 1, A, MO), u('7C', 'COIL FREEZE PUMP - ACS-S5-1', 'FP-S5-1', 3, 1, A, HOA), u('7D', 'COIL FREEZE PUMP - ACS-S5-2', 'FP-S5-2', 2, 1, A, HOA), u('7E', 'COIL FREEZE PUMP - ACS-S5-3', 'FP-S5-2', 2, 1, A, HOA)],
  panel=[(n, 15 if n < 11 else 20, s) for n, s in enumerate(['VS-S5-1 FILTER', 'VS-S5-2 FILTER', 'VS-S5-3 FILTER', 'VS-S5-4 FILTER', 'VS-S5-5 FILTER', 'VS-S5-6 FILTER', 'VS-SL-1 FILTER', 'TCP LIGHTING', 'SPARE', 'SPARE', 'SPARE', 'SPARE'], 1)]),
 'MCC-MS-S5': dict(bus='800 AMP MAIN BREAKER', width_ft=11 + 8 / 12, height_ft=9.0, pullbox_in=18, sections=7,
  sketch=[[('1A', 1), ('1B', 1), ('1C', 1), ('1D', 2)], [(f'2{c}', 1) for c in 'ABCDE'], [('3A', 1), ('3B', 2), ('3C', 1), ('3D', 1)], [('4A', 2), ('4B', 2), ('4C', 1)], [('5A', 3), ('5B', 2)], [('6A', 3), ('6B', 1), ('6C', 1)], [('7A', 3), ('7B', 1), ('7C', 1)]],
  units=IN + [u('2A', 'SPARE', nema=1), u('2B', 'COIL FREEZE PUMP - ACS-S5-5', 'FP-S5-3', 3, 1, A, HOA), u('2C', 'SPARE'), u('2D', 'SPARE'), u('2E', 'SPARE'), u('3A', 'MECHANICAL EQUIPMENT ROOM SUPPLY FAN', 'VS-S5-7', 15, 2, A, MO), u('3B', 'SPARE'), u('3C', 'BLANK'), u('3D', 'BLANK'),
   u('4A', 'SUB-GRADE TRUCK DOCK SUPPLY FAN', 'VS-S5-8', 50, 3, A, MO), u('4B', 'PLAZA & TOWER "A" BUILDING SERVICE SUPPLY FAN', 'ACS-S5-5', 40, 3, A, MO), u('4C', 'PLAZA & TOWER "A" BUILDING SERVICE RETURN FAN', 'ACR-S5-5', 15, 2, A, MO), u('5A', 'REFRIGERATION ROOM SUPPLY FAN', 'VS-S5-9A', 75, 4, A, MO), u('5B', 'SUB GRADE TENANT STORAGE SUPPLY FAN', 'VS-S5-10', 40, 3, A, MO),
   u('6A', 'REFRIGERATION ROOM SUPPLY FAN', 'VS-S5-9B', 75, 4, A, MO), u('6B', 'GENERATOR ROOM SUPPLY FAN', 'VS-S5-11', 20, 2, A, MO, 'see note 1'), u('6C', 'CONDENSATE PUMP DISCONNECT SWITCH', 'CP-S5-2', 5, 1, note='remote starter'), u('7A', 'REFRIGERATION ROOM SUPPLY FAN', 'VS-S5-9C', 75, 4, A, MO), u('7B', 'SPARE'), u('7C', 'CONDENSATE PUMP DISCONNECT SWITCH', 'CP-S5-2', 5, 1, note='remote starter')],
  panel=[(n, 15 if n < 11 else 20, s) for n, s in enumerate(['VS-S5-7 FILTER', 'VS-S5-8 FILTER', 'VS-S5-9A FILTER', 'VS-S5-9B FILTER', 'VS-S5-9C FILTER', 'VS-S5-10 FILTER', 'VS-S5-11 FILTER', 'TCP LIGHTING', 'SPARE', 'SPARE', 'SPARE', 'SPARE'], 1)]),
}
# v2.19.13 (the user's sheet, E-A-104 rev 1, 12-18-67): the same units one by one, and what M-A-150 leaves out: the fuses in each unit's switch (A).  M-A-150 rev 3 (7-19-72) is the later: it drops E-A-104's ACS-S5-4 (S 2A, 3C, 3D), and has VS-S5-11 at 20 HP (E-A-104: 15).
#   Neither draws a main switch in 1A ("incoming service"): the two feeders' switches, service protectors with 1000 A fuses, are upstairs in substation SS-PA, El 294 (E-A-72 rev 1, E-A-89)
FUSE = {'MCC-MN-S5': {'1B': 20, '2A': 60, '2B': 20, '2C': 30, '2D': 15, '3A': 25, '3B': 60, '3C': 25, '3D': 15, '4A': 60, '4B': 25, '4C': 15, '4D': 15, '5C': 80, '5D': 25, '6A': 15, '6B': 15, '6C': 20, '6D': 15, '6E': 15, '7A': 15, '7B': 20, '7C': 15, '7D': 15, '7E': 15},
        'MCC-MS-S5': {'1B': 20, '2B': 15, '3A': 25, '4A': 80, '4B': 60, '4C': 25, '5A': 110, '5B': 60, '6A': 110, '6B': 25, '6C': 15, '7A': 110, '7C': 15}}
for n, c in M.items():
    for x in c['units']: x.update({'fuse': FUSE[n][x['unit']]} if x['unit'] in FUSE[n] else {})
for n, c in M.items():   # the sketch and the list tell of the same units, and each section is five spaces high
    a, b = [x for s in c['sketch'] for x, _ in s], [x['unit'] for x in c['units']]; assert sorted(a) == sorted(b), (n, set(a) ^ set(b)); assert all(sum(k for _, k in s) == 5 for s in c['sketch']), n
for n, q in {**S, **R}.items():   # each fan here is on one of the two, with its horsepower
    x = [y for c in M.values() for y in c['units'] if y['equipment'] == n]; assert len(x) == 1 and x[0]['hp'] == q['fan']['hp'], (n, x)
# v2.18.3: PATH's five machines ("not in contract" on M-A-2 rev 4): on none of the schedules.  Their names: Manual 15, the log sheet of the room.  Air: M-A-2's figures by their dampers; wheels by the size of their housings,
# outlets and ducts on M-A-2, M-A-3 rev 7 and the sections S5-7, S5-11; speeds, motors and coils after the scheduled units most like them: ASSUMED
def pf(cfm, rpm, width, wheel, hp, **k): return dict(cfm=cfm, sp_in=None, rpm=rpm, width=width, wheel_in=wheel, hp=hp, motor_rpm=1750, **k)
def pc(sections, tube, rows=1): return dict(sections=sections, tube_ft=tube, rows=rows)
PATH = {
 # v2.19.13: VS-S5-S11 after M-J-35 rev 1 and M-J-36 (S5-2): four tiers of two sections, a preheat coil 27 1/2" a tier and a cooling coil; one inlet, its housing 5'-8" wide, its outlet 7'-5" high: a wheel of 84"
 'VS-S5-S11': dict(service='PATH TRACK SUPPLY', preheat=dict(pc(8, 9), tier_in=27.5), cooling=pc(8, 9, 6), fan=pf(95000, 480, 'SWSI', 84, 75)),
 'ACS-S5-S6': dict(service='PATH MEZZANINE SUPPLY', preheat=pc(6, 8), cooling=pc(6, 8, 6), reheat=pc(6, 8), fan=pf(66700, 480, 'SWSI', 72, 60)),
 'ACS-S5-S7': dict(service='PATH OFFICES & LOCKERS SUPPLY', preheat=pc(2, 8.5), cooling=pc(2, 9, 6), reheat=pc(2, 8.5), fan=pf(26620, 846, 'DWDI', 37, 25)),
 'ACR-S5-S6': dict(service='PATH MEZZANINE RETURN', fan=pf(60000, 460, 'DWDI', 54, 25)),
 'ACR-S5-S7': dict(service='PATH OFFICES & LOCKERS RETURN', fan=pf(24000, 540, 'SWSI', 48, 10))}
json.dump(dict(supply=S, other=R, path=PATH, mcc=M, src='M-A-139 rev 6, M-A-141 rev 12, M-A-150 rev 3'), open('data/tower_a/b6_schedules.json', 'w'), indent=1)
print(len(S), 'supply units,', len(R), 'return and exhaust fans,', sum(len(c['units']) for c in M.values()), 'units in the two motor control centres: they agree with one another')
