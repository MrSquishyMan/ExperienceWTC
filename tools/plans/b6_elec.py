"""B6's electrical work off E-A-2 rev 1 ("Lighting and power, sub-level no. 5, elev. 242' M.E.R."): each symbol's place, picked off tiles of the sheet (the tile's name, the pixel in it) and
turned into feet by the sheet's calibration (12 columns' centres, 1" rms).  Writes data/tower_a/b6_elec.json.  Run: python tools/plans/b6_elec.py
The tiles: 1500 px at most, cut between the feet named here."""
import json, numpy as np
W, E = 103.583, 96.667
# the columns' centres on the sheet (px of E-A-2_revision-1.png, 7559 x 5396) and in the model
CAL = [((1584, 442), (-E, -W)), ((5212, 446), (E, -W)), ((1444, 4211), (-W, E)), ((5203, 4346), (E, W)), ((1452, 569), (-W, -E)), ((5343, 576), (W, -E)), ((5337, 4213), (W, E)), ((1572, 4342), (-E, W)),
       ((2160, 1623), (-65.75, -40.5)), ((4628, 1630), (65.75, -40.5)), ((2155, 3153), (-65.75, 40.5)), ((4626, 3159), (65.75, 40.5))]
F = lambda b: np.stack([np.ones(len(b)), b[:, 0] / 100, b[:, 1] / 100, b[:, 0] * b[:, 1] / 1e4], 1)
A = np.array([p for p, _ in CAL], float); B = np.array([t for _, t in CAL], float); Q = np.linalg.lstsq(F(B), A, rcond=None)[0]; Qi = np.linalg.lstsq(np.stack([np.ones(len(A)), A[:, 0] / 1e4, A[:, 1] / 1e4, A[:, 0] * A[:, 1] / 1e8], 1), B, rcond=None)[0]
px = lambda x, z: (F(np.array([[x, z]], float)) @ Q)[0]
TILES = dict(n1=(-104, -104, -50, -40), n2=(-52, -104, 2, -40), n3=(0, -104, 54, -40), n4=(50, -104, 104, -40), s1=(-104, 38, -50, 104), s2=(-52, 38, 2, 104), s3=(0, 38, 54, 104), s4=(50, 38, 104, 104), e1=(50, -42, 104, 40), c1=(-10, -42, 52, 40), w1=(-104, -42, -8, 40))
def at(t, u, v):
    x0, z0, x1, z1 = TILES[t]; p = np.array([px(x0, z0), px(x1, z0), px(x0, z1), px(x1, z1)]); lo, hi = p.min(0).astype(int), p.max(0).astype(int); q = 1500 / max(hi - lo); X, Y = lo + np.array([u, v]) / q
    r = np.array([1, X / 1e4, Y / 1e4, X * Y / 1e8]) @ Qi; return [round(float(r[0]), 2), round(float(r[1]), 2)]
# ---- the motors: unit, hp, the motor, its junction box, its disconnect switch (half-black square) or starter (crossed box), where its conduit goes up to the wireway, its feeder
MOTORS = [
 ('VS-S5-1', 40, 'n1', (713, 510), (751, 550), (810, 552), (751, 597), 'F-MNS5-2A'), ('VS-S5-2', 10, 'n1', (803, 960), (803, 903), (803, 852), (836, 903), 'F-MNS5-2B'), ('ACS-S5-1', 20, 'n1', (892, 1300), (892, 1356), (835, 1356), (925, 1356), 'F-MNS5-2C'),
 ('FP-S5-1', 3, 'n1', (619, 1387), (571, 1387), (520, 1387), (573, 1335), 'F-MNS5-7C'), ('E-S5-7', 7.5, 'n2', (231, 267), (229, 319), (229, 374), (263, 319), 'F-MNS5-4D'), ('VS-S5-3', 15, 'n2', (83, 908), (84, 860), (84, 818), (120, 862), 'F-MNS5-3A'),
 ('VS-S5-4', 40, 'n2', (527, 1024), (528, 964), (527, 911), (562, 964), 'F-MNS5-3B'), ('ACS-S5-2', 15, 'n2', (957, 1037), (896, 1037), (850, 1037), (896, 972), 'F-MNS5-3C'), ('FP-S5-2', 2, 'n2', (964, 948), (916, 948), (870, 948), (918, 896), 'F-MNS5-7D'),
 ('ACR-S5-2', 7.5, 'n2', (1144, 263), (1145, 314), (1146, 353), None, 'F-MNS5-3D'), ('CP-S5-1A', 5, 'n3', (365, 354), (440, 373), (498, 350), (522, 350), 'F-MNS5-6A'), ('CP-S5-1B', 5, 'n3', (367, 417), (440, 406), (498, 428), (522, 428), 'F-MNS5-6B'),
 ('VS-S5-5', 40, 'n3', (435, 838), (480, 815), (479, 868), (508, 816), 'F-MNS5-4A'), ('FP-S5-3', 2, 'n3', (628, 933), (669, 933), (718, 935), (669, 878), 'F-MNS5-7B'), ('ACS-S5-3', 20, 'n3', (845, 925), (795, 936), (761, 935), (803, 900), 'F-MNS5-4B'),
 ('ACR-S5-3', 3, 'n3', (850, 809), (850, 754), (850, 701), (884, 754), 'F-MNS5-4C'), ('E-S5-8', 15, 'n3', (1238, 319), (1238, 377), (1238, 430), (1205, 379), 'F-MNS5-5B'), ('VS-S5-6', 50, 'n4', (880, 846), (952, 848), (952, 901), (984, 848), 'F-MNS5-5C'),
 ('VS-S5-11', 15, 's1', (110, 530), (171, 530), (225, 530), (168, 570), 'F-MSS5-6B'), ('VS-S5-10', 40, 's1', (714, 418), (711, 483), (711, 532), (812, 482), 'F-MSS5-5B'), ('VS-S5-9A', 75, 's2', (356, 748), (356, 686), (356, 638), (395, 688), 'F-MSS5-5A'),
 ('VS-S5-9B', 75, 's2', (871, 748), (871, 686), (870, 640), (903, 687), 'F-MSS5-6A'), ('CP-S5-2A', 5, 's2', (1023, 1052), (1099, 1065), (1161, 1049), (1187, 1049), 'F-MSS5-6C'), ('CP-S5-2B', 5, 's2', (1023, 1102), (1099, 1102), (1163, 1115), (1187, 1115), 'F-MSS5-7C'),
 ('VS-S5-9C', 75, 's3', (177, 748), (177, 684), (177, 638), (123, 683), 'F-MSS5-7A'), ('ACR-S5-5', 15, 's3', (164, 1045), (164, 1108), (163, 1157), (126, 1108), 'F-MSS5-4C'), ('FP-S5-5', 3, 's3', (867, 538), (870, 580), (871, 620), None, 'F-MSS5-2B'),
 ('ACS-S5-5', 40, 's3', (870, 734), (929, 734), (970, 734), None, 'F-MSS5-4B'), ('VS-S5-8', 50, 's3', (1118, 719), (1086, 782), (1086, 832), None, 'F-MSS5-4A'), ('VS-S5-7', 15, 's4', (488, 552), (545, 552), (600, 553), (547, 590), 'F-MSS5-3A')]
# ---- the roll filters' 1/6 hp motors and their thermal switches (S with a T), their feeders up to the wireway
FILTERS = [('VS-S5-1', 'n1', (458, 196), (505, 200), 'LP-MNS5-1'), ('VS-S5-2', 'n1', (462, 752), (505, 752), 'LP-MNS5-2'), ('VS-S5-3', 'n1', (1068, 1277), (1068, 1230), 'LP-MNS5-3'), ('VS-S5-4', 'n2', (566, 1268), (566, 1212), 'LP-MNS5-4'), ('VS-S5-5', 'n3', (496, 1268), (496, 1207), 'LP-MNS5-5'),
 ('VS-S5-6', 'n4', (905, 1275), (905, 1235), 'LP-MNS5-6'), ('VS-S5-11', 's1', (284, 200), (284, 243), 'LP-MSS5-7'), ('VS-S5-10', 's1', (452, 200), (452, 243), 'LP-MSS5-6'), ('VS-S5-9A', 's1', (1026, 248), (1027, 300), 'LP-MSS5-5'), ('VS-S5-9B', 's2', (368, 258), (362, 305), 'LP-MSS5-4'),
 ('VS-S5-9C', 's3', (267, 258), (267, 300), 'LP-MSS5-3'), ('VS-S5-8', 's3', (1048, 255), (1050, 297), 'LP-MSS5-2'), ('VS-S5-7', 's4', (676, 189), (680, 232), 'LP-MSS5-1')]
# ---- the lights inside the casings: vapour-tight, incandescent, type "B" where noted (7'-6" up on the wall); their circuit of the receptacle panel RPC; the switch with a pilot light and a receptacle at the door
CASING = [('VS-S5-1', 'RPC-11', 'n1', [(387, 380), (525, 380), (655, 380)], (924, 603), 'RPC-15'), ('VS-S5-2', 'RPC-11', 'n1', [(355, 800, 'B'), (519, 864), (620, 864)], (643, 990), 'RPC-15'), ('ACS-S5-1', 'RPC-11', 'n1', [(337, 1250, 'B'), (537, 1198), (625, 1198), (757, 1198)], (787, 1088), 'RPC-15'),
 ('VS-S5-3', 'RPC-13', 'n1', [(1181, 1127), (1181, 1220), (1181, 1334)], (1067, 1106), 'RPC-15'), ('VS-S5-4', 'RPC-13', 'n2', [(393, 1087), (391, 1200), (391, 1330)], (621, 810), 'RPC-15'), ('ACS-S5-2', 'RPC-13', 'n2', [(869, 1182), (926, 1360, 'B')], (727, 1015), 'RPC-15'),
 ('VS-S5-5', 'RPC-10', 'n3', [(306, 1074), (305, 1211), (305, 1330)], (524, 891), 'RPC-12'), ('ACS-S5-3', 'RPC-10', 'n3', [(748, 1325)], (601, 978), 'RPC-12'), ('VS-S5-6', 'RPC-8', 'n4', [(678, 1078), (677, 1221), (515, 1334), (834, 1334)], (935, 1115), 'RPC-12'),
 ('VS-S5-11', 'RPC-3', 's1', [(199, 138), (199, 267), (197, 361)], (296, 382), 'RPC-1'), ('VS-S5-10', 'RPC-3', 's1', [(653, 137), (653, 267), (653, 401)], (423, 673), 'RPC-1'), ('VS-S5-9A', 'RPC-5', 's1', [(1112, 189), (1110, 312), (1109, 504)], None, ''),
 ('VS-S5-9A', 'RPC-5', 's2', [(205, 189), (207, 311), (437, 505)], None, ''), ('VS-S5-9B', 'RPC-5', 's2', [(516, 187), (515, 311), (787, 187), (787, 311), (938, 505)], None, ''), ('VS-S5-9C', 'RPC-3', 's2', [(1065, 187), (1064, 311)], None, ''), ('VS-S5-9C', 'RPC-3', 's3', [(160, 186), (157, 311), (199, 505)], (281, 735), 'RPC-3'),
 ('ACS-S5-5', 'RPC-7', 's3', [(823, 167, 'B'), (732, 314), (732, 398), (732, 531)], (600, 547), 'RPC-9'), ('VS-S5-8', 'RPC-7', 's3', [(1110, 186)], (1016, 689), 'RPC-9'), ('VS-S5-8', 'RPC-7', 's4', [(297, 186), (138, 311), (138, 432)], None, ''), ('VS-S5-7', 'RPC-7', 's4', [(511, 104, 'B'), (568, 243), (568, 338)], (686, 363), 'RPC-9')]
# ---- smoke detectors (S in a hexagon), their numbers; receptacles; the sump pumps
SMOKE = [('S5-12', 'n1', 543, 193), ('S5-11', 'n1', 539, 748), ('S5-10', 'n1', 540, 1092), ('S5-15', 'n2', 266, 108), ('S5-13', 'n2', 84, 1215), ('S5-14', 'n2', 218, 1215), ('S5-16', 'n2', 996, 1205), ('S5-18', 'n3', 107, 96), ('S5-17', 'n3', 103, 1210), ('S5-19', 'n3', 875, 1198), ('S5-20', 'n3', 778, 702),
 ('S5-21', 'n4', 112, 125), ('S5-22A', 'n4', 436, 1203), ('S5-22B', 'n4', 444, 1240), ('S5-1', 's1', 104, 274), ('S5-2B', 's1', 866, 254), ('S5-2A', 's1', 866, 296), ('S5-3A', 's1', 1156, 310), ('S5-3B', 's2', 106, 311), ('S5-3C', 's2', 280, 311), ('S5-3D', 's2', 441, 311), ('S5-3E', 's2', 638, 311),
 ('S5-3F', 's2', 833, 311), ('S5-3G', 's2', 1002, 311), ('S5-3H', 's2', 1183, 311), ('S5-3I', 's3', 191, 312), ('S5-4', 's3', 351, 847), ('S5-5', 's3', 866, 317), ('S5-6A', 's4', 365, 285), ('S5-6B', 's4', 378, 322), ('S5-7', 's4', 458, 243)]
RECEPT = [('by 1105', 'ERPCSL5A-7', 'n3', 236, 692), ('by 1202', 'RPC-1', 's1', 1214, 835), ('by 1203', 'RPC-1', 's2', 553, 835), ('corridor, by the stair', 'ERPCSL5A-7', 'c1', 462, 1137), ('corridor, south end', 'ERPCSL5A-7', 's3', 350, 62)]      # (F.E. 50's pit: the sump pump's own, in fe50.ts with note 11's figures)
SUMP = [dict(n='north', circuit='LPC-19', motor=at('n3', 206, 320), boxes=[at('n3', 237, 300), at('n3', 275, 300)], floats=[at('n3', 245, 355), at('n3', 294, 355)], starter=at('n3', 254, 243)),
 dict(n='south', circuit='LPC-20', motor=at('s2', 863, 1018), boxes=[at('s2', 900, 998), at('s2', 935, 998)], floats=[at('s2', 911, 1048), at('s2', 964, 1048)], starter=at('s2', 914, 940)),
 dict(n="F.E. 50's pit", circuit='RPC-14', motor=at('c1', 76, 753), boxes=[], floats=[], starter=at('c1', 105, 740))]
# ---- the fire communication work on the sheet: horns on the walls with their junction boxes, the station and the telephone in the corridor, the smoke detection control panel, all "to C.P.B." (the communication pull box in the closet)
FIRE = dict(horns=[dict(n='north, by 504', box=at('n2', 1067, 1397), horn=at('n2', 1102, 1397)), dict(n='south, by 1005', box=at('s3', 281, 136), horn=at('s3', 322, 130)), dict(n='corridor', box=at('c1', 442, 1072), horn=at('c1', 462, 1104))],
 station=at('c1', 442, 1038), phone=at('c1', 395, 1074), smoke_panel=[at('s3', 530, 122), at('s3', 611, 122)], terminal_cabinet=[at('s3', 482, 121), at('s3', 512, 121)], smoke_feed='ERPCSL5A-16')
CLOSET = dict(rpc=at('c1', 303, 812), lpc=at('c1', 343, 812), tsc=at('c1', 392, 812), erpcsl5a=at('c1', 289, 872), cpb=at('c1', 430, 957), closet_light=at('c1', 184, 827), closet_switch=at('c1', 196, 960))
MCC_LIGHTS = [dict(n='MCC-MNS5', circuit='ERPCSL5A-10', at=at('n2', 1047, 470)), dict(n='MCC-MSS5', circuit='ERPCSL5A-9', at=at('s3', 632, 788))]
out = dict(src='E-A-2 rev 1', motors=[dict(unit=u, hp=h, motor=at(t, *m), box=at(t, *j), switch=at(t, *d), up=at(t, *p) if p else None, feeder=f) for u, h, t, m, j, d, p, f in MOTORS],
 filters=[dict(unit=u, motor=at(t, *m), switch=at(t, *s), feeder=f) for u, t, m, s, f in FILTERS], casing=[dict(unit=u, circuit=c, lights=[dict(at=at(t, q[0], q[1]), wall=len(q) > 2) for q in L], switch=at(t, *s) if s else None, receptacle=r) for u, c, t, L, s, r in CASING],
 smoke=[dict(n=n, at=at(t, u, v)) for n, t, u, v in SMOKE], receptacles=[dict(n=n, circuit=c, at=at(t, u, v)) for n, c, t, u, v in RECEPT], sump=SUMP, fire=FIRE, closet=CLOSET, mcc_lights=MCC_LIGHTS)
json.dump(out, open('data/tower_a/b6_elec.json', 'w', encoding='utf-8'), separators=(',', ':')); print({k: len(v) for k, v in out.items() if k != 'src'}, 'fit', abs(F(B) @ Q - A).max().round(1), 'px')
if __name__ == '__main__':
    for m in out['motors']: print(m['unit'], m['motor'], m['box'], m['switch'], m['up'])
    print(out['closet'], out['fire'])
