"""Tower A foundations (v2.1.1): footings, the perimeter strip footing, grillages, base plates and anchor bolts.
Every number is transcribed here from the originals, with its sheet; readings in docs/readings/foundations.md.
  SA-1 rev 5     footing plan sizes and tops of concrete (the positions and sizes as the user's Revit S-A-1 has them,
                 data/tower_a/b6b5_rvt.json 'footings', checked against the scan: the Revit is a tracing of SA-1)
  R-72 rev 6     the pits as excavated: each footing fills its pit (the user, v2.1); bottoms are the "highest elevation for the
                 bottom of footing" in ( ); footings joined in one pit; the continuous strip under the exterior walls and its stretches
  R-73 rev 2     the strip footing at the NW / NE corners: 9'-8" wide, 3'-0" min deep, tops El 239'-8" / 239'-10"
  SA-151, SA-152 grillages (schedules), base plates (exterior, core, intermediate), anchor bolts
Writes data/tower_a/foundations.json.   usage: python3 tools/plans/foundations.py
Frame: feet, the tower centre (0, 0) = PA N4800.00 W10063.00; +x east, +z south.  Elevations El (feet)."""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RVT = json.load(open(os.path.join(ROOT, 'data/tower_a/b6b5_rvt.json')))
COLS = json.load(open(os.path.join(ROOT, 'data/tower_a/columns.json')))


def fi(s):
    """feet-inches '7\'-1"', '0\'-9 5/16"' or plain inches '9 1/4' -> feet (the first), inches (the second via inch())"""
    m = re.fullmatch(r"\s*(\d+)'-(\d+)(?:\s+(\d+)/(\d+))?\"?\s*", s)
    if not m: raise ValueError(s)
    f, i, n, d = m.groups()
    return int(f) + (int(i) + (int(n) / int(d) if n else 0)) / 12


def inch(s):
    s = str(s).strip(); m = re.fullmatch(r'(\d+)(?:\s+(\d+)/(\d+))?', s)
    if not m: raise ValueError(s)
    a, n, d = m.groups(); return int(a) + (int(n) / int(d) if n else 0)


# ------------------------------------------------------------------ steel shapes: AISC 1966 (6th edition)
# d, bf, tf (average for I), tw, k (inches).  36WF: the user's AISC 6th edition shape database (WF Shapes); I: the 1966 Manual,
# "American Standard Beams, dimensions for detailing" (p. 1-24): flanges sloped 16 2/3 % on the inside, tf their average thickness.
SHAPES = {
    '36WF194': dict(d=36.5, bf=12.125, tf=1.25, tw=0.8125, k=2.125, kind='WF', src='AISC 6th ed. shape database, 36WF194'),
    '36WF182': dict(d=36.375, bf=12.125, tf=1.1875, tw=0.75, k=2.0625, kind='WF', src='AISC 6th ed. shape database, 36WF182'),
    '24I120': dict(d=24.0, bf=8.0, tf=1.125, tw=0.8125, k=1.9375, kind='I', src='AISC Manual 1966 p. 1-24, 24 x 7 7/8 I 120.0'),
    '24I105.9': dict(d=24.0, bf=7.875, tf=1.125, tw=0.625, k=1.9375, kind='I', src='AISC Manual 1966 p. 1-24, 24 x 7 7/8 I 105.9'),
    '24I90': dict(d=24.0, bf=7.125, tf=0.875, tw=0.625, k=1.625, kind='I', src='AISC Manual 1966 p. 1-24, 24 x 7 I 90.0'),
    '20I95': dict(d=20.0, bf=7.25, tf=0.9375, tw=0.8125, k=1.75, kind='I', src='AISC Manual 1966 p. 1-24, 20 x 7 I 95.0'),
    '20I85': dict(d=20.0, bf=7.0, tf=0.9375, tw=0.6875, k=1.75, kind='I', src='AISC Manual 1966 p. 1-24, 20 x 7 I 85.0'),
    '20I75': dict(d=20.0, bf=6.375, tf=0.8125, tw=0.625, k=1.5625, kind='I', src='AISC Manual 1966 p. 1-24, 20 x 6 1/4 I 75.0'),
    '20I65.4': dict(d=20.0, bf=6.25, tf=0.8125, tw=0.5, k=1.5625, kind='I', src='AISC Manual 1966 p. 1-24, 20 x 6 1/4 I 65.4'),
}

# ------------------------------------------------------------------ grillages (SA-151, SA-152)
# Each grillage: the base plate 'A' on the upper tier (its beams run east-west, x: length L3, spread out-to-out over L4 in z), the
# upper tier on the lower (its beams run north-south, z: length L2, spread over L1 in x).  Base PL: x-width x T x z-length (the
# schedule's 'A' = L6 wide x T x L5 long).  Section A-A is the x section, B-B the z section (SA-151 / 152).
G = {}
def grill(cols, lower, n_lo, L1, L2, upper, n_up, L3, L4, plate, H, src, stiff=0):
    pw, pt, pl = plate
    for c in cols:
        G[c] = dict(lower=dict(shape=lower, n=n_lo, span=L1, len=L2), upper=dict(shape=upper, n=n_up, span=L4, len=L3),
                    plate=dict(sx=pw / 12, t=pt, sz=pl), H=H, stiff=stiff, src=src)

# SA-151: 501, 508, 1001, 1008 (plan, sections A-A / B-B, detail B)
grill(['501', '508', '1001', '1008'], '36WF182', 9, fi("11'-2\""), fi("15'-3\""), '36WF194', 8, fi("10'-10\""), fi("8'-6\""),
      (66, 11, fi("8'-10\"")), fi("7'-1\""), 'SA-151 grillage for columns 501, 508, 1001 & 1008', stiff=9)
# SA-151: 502, 1003, 1006, 1007 (schedule L1 .. L6; upper 10-24I120 in L4; lower 11-24I105.9, 1003: 12-24I120)
for c, L1, L2, L3, L4 in [('1003', "9'-11\"", "13'-1\"", "9'-7\"", "9'-5 1/2\""), ('1006', "9'-11\"", "12'-5\"", "9'-7\"", "9'-5 1/2\""),
                          ('1007', "9'-10\"", "12'-4\"", "9'-6\"", "9'-4 1/2\""), ('502', "9'-10\"", "12'-4\"", "9'-6\"", "9'-4 1/2\"")]:
    lo, n = ('24I120', 12) if c == '1003' else ('24I105.9', 11)
    grill([c], lo, n, fi(L1), fi(L2), '24I120', 10, fi(L3), fi(L4), (66, 10.5, fi("7'-9\"")), fi("4'-10 1/2\""),
          f'SA-151 grillage for columns 502, 1003, 1006 & 1007 (schedule, {c})')
# SA-151: 503, 505, 506, 507, 1002, 1004, 1005 (schedule; upper 9-Beam B in L4, lower 10-Beam E in L1)
for c, L1, L2, L3, L4, H, A, B, E in [
        ('505', "7'-8\"", "10'-7\"", "7'-5\"", "6'-3\"", "3'-11 3/4\"", (49, 7.75, "6'-6\""), '20I85', '20I85'),
        ('503', "9'-6\"", "11'-11\"", "9'-2\"", "7'-0\"", "4'-9 7/8\"", (62, 9.5, "7'-3\""), '24I120', '24I120'),
        ('506', "9'-7\"", "12'-2\"", "9'-3\"", "7'-0\"", "4'-10\"", (62, 10, "7'-3\""), '24I120', '24I120'),
        ('507', "9'-7\"", "12'-2\"", "9'-3\"", "7'-0\"", "4'-10\"", (62, 10, "7'-3\""), '24I120', '24I120'),
        ('1002', "9'-7\"", "12'-2\"", "9'-3\"", "7'-0\"", "4'-10\"", (62, 10, "7'-3\""), '24I120', '24I120'),
        ('1004', "7'-8\"", "10'-3\"", "7'-5\"", "6'-3\"", "3'-11 3/4\"", (49, 7.75, "6'-6\""), '20I85', '20I85'),
        ('1005', "7'-8\"", "10'-3\"", "7'-5\"", "6'-3\"", "3'-11 3/4\"", (49, 7.75, "6'-6\""), '20I85', '20I85')]:
    grill([c], E, 10, fi(L1), fi(L2), B, 9, fi(L3), fi(L4), (A[0], A[1], fi(A[2])), fi(H),
          f'SA-151 grillage for columns 503, 505, 506, 507, 1002, 1004 & 1005 (schedule, {c})')
# SA-152: 504 (plan, sections)
grill(['504'], '20I85', 9, fi("7'-4\""), fi("9'-8\""), '20I75', 9, fi("7'-4\""), fi("6'-1\""), (48, 7, fi("6'-4\"")), fi("3'-11\""),
      'SA-152 grillage for column 504 (upper tier 7\'-4" long, ASSUMED = L1, as the 601 group\'s L3 ~ L1)')
# SA-152: 601, 608, 701, 708, 801, 807, 901, 908 (schedule; upper 7-20I95 in L4, lower 9-Beam E in L1)
#   H - T = 3'-4" on every row that can be read (601 3'-10 3/4" - 6 3/4", 701 3'-11 1/4" - 7 1/4", 801 3'-11 3/4" - 7 3/4" ...):
#   807's plate thickness (unreadable) = H 3'-11 1/2" - 3'-4" = 7 1/2"; 908's H (unreadable) = 3'-4" + its 5" plate = 3'-9" (derived, v2.1)
for c, L1, L2, L3, L4, L5, L6, H, A, E in [
        ('601', "6'-9\"", "9'-4\"", "6'-6\"", "4'-8\"", "4'-11\"", "3'-1\"", "3'-10 3/4\"", (37, 6.75, "4'-11\""), '20I85'),
        ('608', "7'-0\"", "8'-8\"", "6'-9\"", "4'-8\"", "4'-11\"", "3'-1\"", "3'-10 1/2\"", (37, 6.5, "4'-11\""), '20I75'),
        ('701', "7'-3\"", "9'-0\"", "7'-0\"", "4'-9\"", "5'-0\"", "3'-6\"", "3'-11 1/4\"", (42, 7.25, "5'-0\""), '20I85'),
        ('708', "7'-2\"", "9'-4\"", "6'-11\"", "4'-8\"", "4'-11\"", "3'-6\"", "3'-11 1/2\"", (42, 7.5, "4'-11\""), '20I85'),
        ('801', "7'-2\"", "9'-5\"", "6'-11\"", "4'-9\"", "5'-0\"", "3'-7\"", "3'-11 3/4\"", (43, 7.75, "5'-0\""), '24I90'),
        ('807', "7'-3\"", "9'-2\"", "7'-0\"", "4'-9\"", "5'-0\"", "3'-7\"", "3'-11 1/2\"", (43, 7.5, "5'-0\""), '20I85'),
        ('901', "7'-0\"", "8'-2\"", "6'-9\"", "4'-8\"", "4'-11\"", "3'-0\"", "3'-10 1/4\"", (36, 6.25, "4'-11\""), '20I65.4'),
        ('908', "7'-0\"", "7'-0\"", "6'-9\"", "4'-8\"", "4'-11\"", "2'-8\"", "3'-9\"", (32, 5, "4'-11\""), '20I65.4')]:
    # the base plate 'A' is L6 wide (x) x T x L5 long (z) (section A-A: L6 across, B-B: L5 along)
    grill([c], E, 9, fi(L1), fi(L2), '20I95', 7, fi(L3), fi(L4), (fi(L6) * 12, A[1], fi(L5)), fi(H),
          f'SA-152 grillage for columns 601, 608, 701, 708, 801, 807, 901 & 908 (schedule, {c})'
          + ('; base PL thickness 7 1/2" derived (H - 3\'-4")' if c == '807' else '') + ('; H 3\'-9" derived (3\'-4" + T)' if c == '908' else ''))
# SA-152: 702, 707, 802, 806 (plan, sections; the upper tier 6-20I95 as section B-B's revision, the plan's 6-24I superseded)
grill(['702', '707', '802', '806'], '20I85', 9, fi("7'-3\""), fi("8'-6\""), '20I95', 6, fi("7'-0\""), fi("3'-11\""),
      (48, 6.75, fi("4'-2\"")), fi("3'-10 1/2\""), 'SA-152 grillage for columns 702, 707, 802 & 806 (upper tier 6-20I95, section B-B revision)')

# ------------------------------------------------------------------ base plates (SA-152), inches: T, A, B
# Exterior: A across the wall (the plan's 'Exterior columns reference line' runs along B), B along it; holes 4" in from the edges.
EXT_BP = '''101,401 5 3/4 63 55; 103 7 3/4 79 84; 106,115,145 8 1/2 86 91; 109,154,321,336,339 8 3/4 88 93; 112,148,315 9 1/4 91 96;
118 8 1/2 85 90; 121,124,136,142,357 8 1/2 84 89; 127,130,133,157 8 1/4 81 87; 139,327,330,333 8 1/4 83 88; 151 9 89 94;
159,259 6 65 53; 201 5 1/4 59 51; 203,454 5 3/4 62 68; 206,451 5 1/2 62 67; 209 5 1/4 61 66; 212,215,227,230,233,254 6 1/2 63 74;
218,224,421,424 6 3/4 71 76; 221,257,412,442 6 1/2 70 75; 236,239,248 7 73 79; 242 7 1/4 75 80; 245,418 7 72 73;
251,403,427,430,433,445 6 1/4 66 72; 301 6 1/2 69 61; 303 8 3/4 87 92; 306 9 1/2 93 98; 309,348 9 3/4 95 100; 312 10 97 102;
318,345 9 1/4 89 95; 324,342 9 88 94; 351 9 1/2 92 97; 354 9 1/4 90 95; 359 6 66 58; 406 6 65 70; 409,457 5 3/4 64 69;
415,436,439 6 1/2 69 74; 448 6 1/4 67 72; 459 5 1/4 60 52'''
# Core: A along x, B along z (the plan, north up); plate X t x X (x) x Y (z) on 703, 704, 803
CORE_BP = '''602 8 3/4 76 92; 603 8 1/2 72 92; 604 7 1/4 63 82; 605 8 66 89; 606 8 1/2 74 94; 607 8 3/4 76 93; 703 7 1/2 66 82;
704 4 3/4 44 46; 705 4 1/2 45 55; 706 8 1/4 73 86; 803 8 67 87; 804 6 1/4 57 69; 805 7 1/2 63 85; 902 8 1/2 75 94; 903 8 1/2 74 94;
904 6 3/4 58 80; 905 8 1/2 72 80; 906 8 1/4 73 92; 907 9 78 98'''
PLATE_X = {'703': (8, 18, 36), '704': (8, 19, 22), '803': (8, 17, 36)}
# Intermediate: T, A (x), B (z), t (the clip angles' weld); faint on the scan: ASSUMED values marked
INT_BP = [(['500', '509', '1000', '1009'], 2, 23, 26, 3 / 8, 'T 2" and A 23" ASSUMED (faint on SA-152)'),
          (['1100', '1109', '1200', '1209'], 2.375, 28, 32, 0.5, 'A 28" and B 32" ASSUMED (faint on SA-152)'),
          (['1101', '1108', '1201', '1208'], 2.625, 30, 32, 0.5, ''),
          (['1102', '1103', '1104', '1105', '1106', '1107', '1202', '1203', '1204', '1205', '1206', '1207'], 2.625, 30, 32, 0.5, '')]


def parse(table):
    out = {}
    for row in table.replace('\n', ' ').split(';'):
        row = row.strip()
        ids, rest = row.split(' ', 1)
        nums = rest.split()
        # T may be 'a b/c' (two tokens): A and B are the last two
        T = inch(' '.join(nums[:-2])); A, B = int(nums[-2]), int(nums[-1])
        for c in ids.split(','): out[c] = (T, A, B)
    return out


# ------------------------------------------------------------------ anchor bolts (SA-151): A, B (in), D, T (projection), U, L
AB = '''112,148,315 41 1/2 44 15 1'-8" 2'-11" 2; 115,145 39 41 1/2 14 1'-8" 2'-10" 2; 118 38 1/2 41 14 1'-8" 2'-10" 2;
121,124,136,142,357 38 40 1/2 14 1'-8" 2'-10" 2; 127,130,133 36 1/2 39 1/2 14 1'-8" 2'-10" 2; 139,327,330,333 37 1/2 40 14 1'-8" 2'-10" 2;
151 40 1/2 43 15 1'-8" 2'-11" 2; 154 40 42 1/2 15 1'-8" 2'-11" 2; 209 26 1/2 29 13 1'-6" 2'-7" 1;
212,215,227,230,233,254 30 33 12 1'-8" 2'-8" 1; 218,224,421,424 31 1/2 34 13 1'-8" 2'-9" 1; 221,257,412,442 31 33 1/2 12 1'-8" 2'-8" 1;
236,239,248 32 1/2 35 1/2 13 1'-8" 2'-9" 1; 242 33 1/2 36 13 1'-8" 2'-9" 1; 245,418 32 35 13 1'-8" 2'-9" 1;
251,403,427,430,433,445 29 32 12 1'-8" 2'-8" 1; 259 25 28 1/2 12 1'-8" 2'-8" 2; 301 26 1/2 30 1/2 12 1'-8" 2'-8" 1;
303 39 1/2 42 15 1'-8" 2'-11" 2; 306 42 1/2 45 15 1'-8" 2'-11" 2; 309,348 43 1/2 46 16 1'-8" 3'-0" 2; 312 44 1/2 47 16 1'-8" 3'-0" 2;
318,345 40 1/2 43 1/2 15 1'-8" 2'-11" 2; 321,336,339 40 42 1/2 15 1'-8" 2'-11" 2; 324,342 40 43 15 1'-8" 2'-11" 2;
351 42 44 1/2 15 1'-8" 2'-11" 2; 354 41 43 1/2 15 1'-8" 2'-11" 2; 359 25 29 12 1'-8" 2'-8" 1; 401 23 1/2 27 1/2 12 1'-8" 2'-8" 2;
406 28 1/2 31 12 1'-8" 2'-8" 1; 409 28 30 1/2 12 1'-8" 2'-8" 1; 415,436,439 30 1/2 33 12 1'-8" 2'-8" 1;
602 34 42 15 1'-8" 2'-11" 1; 603 32 42 14 1'-8" 2'-10" 1; 604 27 1/2 37 13 1'-8" 2'-9" 1; 605 29 40 1/2 13 1'-8" 2'-9" 1;
606,903 33 43 14 1'-8" 2'-10" 1; 607 34 42 1/2 15 1'-8" 2'-11" 1; 703 29 37 13 1'-8" 2'-9" 1; 704 18 19 13 1'-6" 2'-7" 2;
705 18 1/2 23 1/2 11 1'-8" 2'-7" 1; 706 32 1/2 39 14 1'-8" 2'-10" 1; 803 30 1/2 39 1/2 14 1'-8" 2'-10" 1; 804 24 1/2 30 1/2 12 1'-8" 2'-8" 1;
805 30 38 1/2 13 1'-8" 2'-9" 1; 902 33 1/2 43 14 1'-8" 2'-10" 1; 904 25 36 13 1'-8" 2'-9" 1; 905 32 36 14 1'-8" 2'-10" 1;
906 32 1/2 42 14 1'-8" 2'-10" 1; 907 35 45 15 1'-8" 2'-11" 1'''
AB_CORNERS = ['101', '103', '106', '109', '157', '159', '201', '203', '206', '448', '451', '454', '457', '459']   # "See SA-151.2"
AB_INT = {**{c: 7.5 for c in ['500', '509', '1000', '1009']}, **{c: 10 for c in ['1100', '1109', '1200', '1209']},
          **{c: 11 for c in ['1101', '1108', '1201', '1208', '1102', '1103', '1104', '1105', '1106', '1107', '1202', '1203', '1204', '1205', '1206', '1207']}}


def parse_ab():
    out = {}
    for row in AB.replace('\n', ' ').split(';'):
        m = re.fullmatch(r"\s*([\d,]+)\s+(.+?)\s+(\d+)\s+(\d+'-\d+\")\s+(\d+'-\d+\")\s+(\d)\s*", row)
        if not m: raise ValueError(row)
        ids, ab, T, U, L, loc = m.groups()
        t = ab.split(); k = 2 if (len(t) > 1 and '/' in t[1]) else 1
        A = inch(' '.join(t[:k])); B = inch(' '.join(t[k:]))
        for c in ids.split(','): out[c] = dict(A=A, B=B, T=int(T), U=fi(U), L=fi(L), loc=int(loc))
    return out


# ------------------------------------------------------------------ the pits (R-72): bottoms, joined footings
BOTTOM = {}
for ids, el in [(['501', '508', '1001', '601', '608', '901'], "232'-7\""), (['1008', '908'], "232'-9\""),
                (['502', '503', '506', '507', '1002', '1003', '1006', '1007'], "234'-9\""), (['504', '505'], "235'-9\""),
                (['1004', '1005'], "235'-8\""), (['602', '603', '606', '607', '902', '903', '906', '907'], "237'-9\""),
                (['604', '605'], "239'-0\""), (['904', '905'], "238'-0\""), (['701', '801'], "235'-4\""), (['702', '802', '707', '806'], "235'-9\""),
                (['708', '807'], "235'-8\""), (['703', '704', '803'], "224'-5\""), (['705', '804', '706', '805'], "227'-0\""),
                (['1000'], "238'-6\""), (['500', '509', '1009'] + [f'11{i:02d}' for i in range(10)] + [f'12{i:02d}' for i in range(10)], "239'-0\"")]:
    for c in ids: BOTTOM[c] = fi(el)
JOINED = [['504', '505'], ['604', '605'], ['904', '905'], ['1004', '1005'], ['701', '801'], ['702', '802'], ['707', '806'], ['708', '807'],
          ['705', '804'], ['706', '805'], ['703', '704', '803']]

# The strip under the exterior walls (R-72, R-73): 9'-8" wide about the column reference line (R-73 9'-8"; R-72 scales 9.5 - 9.9);
# its stretches' bottoms change 5'-0" from a column line (R-72's dimensions), at the dashed lines.  Tops SA-1 / R-73.
REF = 103.7                     # the exterior column reference line (HANDOFF §5; SA-1 207'-2" = 2 x 103.58 + the columns' depth)
HALF = fi("9'-8\"") / 2
O, I = REF + HALF, REF - HALF
STRIP = [  # x0, z0, x1, z1, bottom, src
    # north (wall 100): R-72 stretches from the NW corner
    (-O, -O, -45, -I, "236'-8\"", 'R-72 north: to 5\'-0" past 115'), (-45, -O, -5, -I, "235'-4\"", 'R-72 north: 115 + 5\' to 127 + 5\''),
    (-5, -O, 35, -I, "234'-0\"", 'R-72 north: 127 + 5\' to 139 + 5\''), (35, -O, 45, -I, "235'-3\"", 'R-72 north: 139 + 5\' to 142 + 5\''),
    (45, -O, 55, -I, "236'-6\"", 'R-72 north: 142 + 5\' to 145 + 5\''), (55, -O, 75, -I, "237'-8\"", 'R-72 north: 145 + 5\' to 151 + 5\''),
    (75, -O, O, -I, "236'-8\"", 'R-72 north: 151 + 5\' to the NE corner'),
    # east (wall 200)
    (I, -I, O, -65, "236'-8\"", 'R-72 east: the NE corner to 5\'-0" south of 209'), (I, -65, O, I, "237'-10\"", 'R-72 east: 209 + 5\' to the SE corner'),
    # south (wall 300): the corners take the side walls' bottom; the 4'-0" stretches from 357 / 303
    (-O, I, -94, O, "237'-10\"", 'R-72 south: the SW corner to 4\'-0" west of 357'), (-94, I, 94, O, "237'-7\"", 'R-72 south'),
    (94, I, O, O, "237'-10\"", 'R-72 south: 4\'-0" east of 303 to the SE corner'),
    # west (wall 400)
    (-O, -I, -I, -45, "236'-8\"", 'R-72 west: the NW corner to 5\'-0" south of 445'), (-O, -45, -I, 45, "237'-10\"", 'R-72 west: 445 + 5\' to 418 + 5\''),
    (-O, 45, -I, 55, "236'-9\"", 'R-72 west: 418 + 5\' to 415 + 5\''), (-O, 55, -I, 85, "235'-0\"", 'R-72 west: 415 + 5\' to 406 + 5\''),
    (-O, 85, -I, 92.667, "236'-9\"", 'R-72 west: 406 + 5\' to 4\'-0" north of 401'), (-O, 92.667, -I, I, "237'-10\"", 'R-72 west: 401 - 4\' to the SW corner'),
]
# outer corners chamfered at 45 degrees (R-72 draws the NW, SW and SE corners cut; the NE square): legs to the side wall's reference line
CHAMFER = {'NW': (-1, -1), 'SW': (-1, 1), 'SE': (1, 1)}


def top_strip(x0, z0, x1, z1):
    """SA-1: walls 100 / 300 El 239.67, walls 200 / 400 and the corners El 239.83 (R-73: 239'-8" north, 239'-10" west)"""
    side = abs(x0) > I - 1e-6 or abs(x1) > I - 1e-6
    ns = (z1 <= -I + 1e-6) or (z0 >= I - 1e-6)
    corner = ns and (x1 <= -I + 1e-6 or x0 >= I - 1e-6)
    if corner or (side and not ns): return 239 + 10 / 12
    return 239 + 8 / 12


def main():
    # every column, with its position (columns.json)
    pos = {}
    for c in COLS['perimeter']: pos[c['id']] = (c['x'], c['z'], 'perimeter', c['wall'])
    for c in COLS['core']: pos[c['id']] = (c['x'], c['z'], 'core', None)
    for c in COLS['interior']: pos[c['id']] = (c['x'], c['z'], 'interior', None)
    # SA-1's footings (the Revit tracing) under the core and interior columns, each to its column
    feet = {}
    for f in RVT['footings']:
        if abs(f['x']) > 98 or abs(f['z']) > 98: continue   # the perimeter's: the strip (R-72)
        best = min((k for k, v in pos.items() if v[2] != 'perimeter'),
                   key=lambda k: (pos[k][0] - f['x']) ** 2 + (pos[k][1] - f['z']) ** 2)
        d = ((pos[best][0] - f['x']) ** 2 + (pos[best][1] - f['z']) ** 2) ** 0.5
        if d > 6: raise SystemExit(f'footing at {f["x"]:.1f}, {f["z"]:.1f}: no column within 6 ft ({best} {d:.1f})')
        if best in feet: raise SystemExit(f'two footings for {best}')
        feet[best] = dict(x0=f['x'] - f['sx'] / 2, z0=f['z'] - f['sz'] / 2, x1=f['x'] + f['sx'] / 2, z1=f['z'] + f['sz'] / 2, top=round(f['top'] * 12) / 12)   # SA-1 gives El to 0.01: the whole inch it means
    missing = [c for c, v in pos.items() if v[2] != 'perimeter' and c not in feet]
    if missing: raise SystemExit('no footing for ' + ', '.join(missing))
    joined = {c: g for g in JOINED for c in g}
    pits = []
    done = set()
    for c in sorted(feet, key=lambda k: (len(k), k)):
        if c in done: continue
        g = joined.get(c, [c]); done.update(g)
        parts = [dict(col=k, **feet[k]) for k in g]
        bot = {BOTTOM[k] for k in g}
        if len(bot) != 1: raise SystemExit(f'pit {g}: bottoms differ {bot}')
        b = bot.pop()
        pit = dict(cols=g, x0=min(p['x0'] for p in parts), z0=min(p['z0'] for p in parts), x1=max(p['x1'] for p in parts),
                   z1=max(p['z1'] for p in parts), bottom=b, parts=parts,
                   src=f"SA-1 rev 5 footing{'s' if len(g) > 1 else ''} {', '.join(g)} (tops, plan sizes; the user's Revit S-A-1); R-72 rev 6: "
                       f"bottom El {b:.2f} (the highest bottom of footing), {'one pit for ' + ', '.join(g) if len(g) > 1 else 'its pit'}")
        tmin = min(p['top'] for p in parts)
        if tmin - b < 1.0 - 1e-6:
            # SA-1's typical details: 1'-0" min concrete under the base plate / grillage; R-72's ( ) is only the HIGHEST bottom
            print(f"  pit {', '.join(g)}: R-72 bottom El {b:.3f} leaves {(tmin - b) * 12:.0f}\" under SA-1's top {tmin:.3f}: taken 1'-0\" down (SA-1 1'-0\" min)")
            pit['bottom'] = tmin - 1.0
            pit['src'] += f"; deepened to 1'-0\" under the top (SA-1 typical details, 1'-0\" min concrete; R-72 gives El {b:.2f})"
        pits.append(pit)
    strip = []
    for x0, z0, x1, z1, el, src in STRIP:
        # the corner squares on walls 100 / 300: their own top (239.83) apart from the rest of the stretch (239.67)
        xs = [x0, x1]
        if z1 <= -I + 1e-6 or z0 >= I - 1e-6:
            for e in (-I, I):
                if x0 < e < x1: xs.insert(-1, e)
        xs = sorted(xs)
        for a, b in zip(xs, xs[1:]):
            t = top_strip(a, z0, b, z1)
            strip.append(dict(x0=a, z0=z0, x1=b, z1=z1, bottom=fi(el), top=t,
                              src=f"{src}; 9'-8\" wide about the column reference line (R-73), top El {t} (SA-1; R-73 239'-8\" / 239'-10\")"))
    # the perimeter base plates
    ext = parse(EXT_BP); core = parse(CORE_BP); ab = parse_ab()
    plates = []
    for cid, (x, z, kind, wall) in sorted(pos.items(), key=lambda kv: int(kv[0])):
        if kind == 'perimeter':
            T, A, B = ext[cid]
            across = 'z' if wall in (100, 300) else 'x'
            sx, sz = (B, A) if across == 'z' else (A, B)
            plates.append(dict(col=cid, x=x, z=z, sx=sx / 12, sz=sz / 12, t=T / 12, top=240 + 8 / 12, kind='exterior',
                               src=f'SA-152 base plates for exterior columns: {cid} T {T}" x A {A}" (across the wall) x B {B}" (along it); top El 240\'-8" (SA-1)'))
        elif kind == 'core' and cid not in G:
            T, A, B = core[cid]
            top = 241.0
            px = PLATE_X.get(cid)
            if px: top = 227.0 - px[0] / 12
            p = dict(col=cid, x=x, z=z, sx=A / 12, sz=B / 12, t=T / 12, top=top, kind='core',
                     src=f'SA-152 base plates for core columns: {cid} T {T}" x A {A}" (x) x B {B}" (z); top El {top:.3f} (SA-1: 241.00; 703 / 704 / 803 under plate X, top El 227.00)')
            if px: p['X'] = dict(t=px[0] / 12, sx=px[1] / 12, sz=px[2] / 12, top=227.0, src=f'SA-152 plate X for {cid}: t {px[0]}" x X {px[1]}" x Y {px[2]}", top El 227.00 (SA-1, the column\'s bottom)')
            plates.append(p)
        elif kind == 'interior':
            for ids, T, A, B, t, note in INT_BP:
                if cid in ids:
                    plates.append(dict(col=cid, x=x, z=z, sx=A / 12, sz=B / 12, t=T / 12, top=241.0, kind='interior', weld=t,
                                       src=f'SA-152 base plates for intermediate columns: {cid} T {T}" x A {A}" x B {B}"' + (f'; {note}' if note else '')))
    # anchor bolts
    anchors = []
    for p in plates:
        c = p['col']; x, z = p['x'], p['z']
        if p['kind'] == 'interior':
            a = AB_INT[c] / 12
            anchors.append(dict(col=c, pts=[[x - a, z], [x + a, z]], d=1, proj=None, L=fi("2'-4\""), embed=fi("1'-6\"") - 0, top=p['top'],
                                src=f'SA-151 anchor bolts for intermediate columns, detail Y: {c} A {AB_INT[c]}", plan location #3; 1" A307 2\'-4" long, 5" thread, hex head'))
            continue
        if c in ab:
            r = ab[c]
            # location #1: A horizontal (x), B vertical (z); #2: A vertical, B horizontal (SA-151 plan locations)
            ax, az = (r['A'], r['B']) if r['loc'] == 1 else (r['B'], r['A'])
            src = f'SA-151 anchor bolt schedule: {c} A {r["A"]}" B {r["B"]}" D 1" T {r["T"]}" U {r["U"] * 12:.0f}" L {r["L"] * 12:.0f}", plan location #{r["loc"]}'
            T, L = r['T'], r['L']
        else:
            # the corners: "See SA-151.2" (not among the sheets): 4" in from the plate's edges, T and L as their neighbours'
            ax, az = p['sx'] * 12 / 2 - 4, p['sz'] * 12 / 2 - 4
            T, L = 12, fi("2'-8\"")
            src = f'ASSUMED: {c}\'s anchor bolts are on SA-151.2 (not among the sheets): 4" in from the plate\'s edges (SA-152), T 12", L 2\'-8" as the neighbours\''
        ax, az = ax / 12, az / 12
        anchors.append(dict(col=c, pts=[[x - ax, z - az], [x + ax, z - az], [x - ax, z + az], [x + ax, z + az]], d=1, T=T / 12, L=L, top=p['top'], src=src))
    grills = []
    for c, g in sorted(G.items(), key=lambda kv: int(kv[0])):
        x, z = pos[c][0], pos[c][1]
        lo, up = SHAPES[g['lower']['shape']], SHAPES[g['upper']['shape']]
        Hc = (lo['d'] + up['d'] + g['plate']['t']) / 12
        grills.append(dict(col=c, x=x, z=z, top=241.0, H=g['H'], H_built=Hc, lower=g['lower'], upper=g['upper'], plate=g['plate'], stiff=g['stiff'], src=g['src']))
        for a in anchors:
            if a['col'] == c: raise SystemExit('anchor on a grillage ' + c)
    out = dict(source='tools/plans/foundations.py (SA-1 rev 5, SA-151 rev 7, SA-152 rev 4, R-72 rev 6, R-73 rev 2; docs/readings/foundations.md)',
               frame='feet; origin tower centre = PA N4800.00 W10063.00; +x east, +z south; El feet', shapes=SHAPES,
               ref=REF, half=HALF, webs={c['id']: COLS['wf'][c['pieces'][0]['shape']]['tw'] for c in COLS['interior']}, chamfer=CHAMFER, excavation=239.0, pits=pits, strip=strip, plates=plates, grillages=grills, anchors=anchors)
    json.dump(out, open(os.path.join(ROOT, 'data/tower_a/foundations.json'), 'w'), indent=1)
    # checks
    for g in grills:
        if abs(g['H'] - g['H_built']) > 1.2 / 12: print(f"  grillage {g['col']}: H {g['H'] * 12:.2f}\" vs d + d + T {g['H_built'] * 12:.2f}\"")
    pit = {c: p for p in pits for c in p['cols']}
    for g in grills:
        p = pit[g['col']]; part = next(q for q in p['parts'] if q['col'] == g['col'])
        grout = g['top'] - g['H_built'] - part['top']
        if not 0 < grout < 0.75: print(f"  grillage {g['col']}: grout {grout * 12:.1f}\"")
    for pl in plates:
        if pl['kind'] == 'exterior': continue
        p = pit[pl['col']]; part = next(q for q in p['parts'] if q['col'] == pl['col'])
        grout = pl['top'] - pl['t'] - part['top']
        if not 0 < grout < 0.75: print(f"  base plate {pl['col']}: grout {grout * 12:.1f}\"")
    print(f'{len(pits)} pits ({sum(len(p["cols"]) for p in pits)} footings), {len(strip)} strip pieces, {len(plates)} base plates, '
          f'{len(grills)} grillages, {len(anchors)} anchor groups')


if __name__ == '__main__':
    main()
