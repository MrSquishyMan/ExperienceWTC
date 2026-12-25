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
# Each grillage: the base plate 'A' on the upper tier (its beams run east-west, x: length L3, spread over z), the upper tier on the
# lower (its beams run north-south, z: length L2, spread over x).  Base PL: x-width x T x z-length (the schedule's 'A' = L6 wide x T
# x L5 long).  Section A-A is the x section, B-B the z section (SA-151 / 152).
# v2.1.2 (the user: bolts and spacers missing, some spacing off): the sections dimension the LOWER tier out to out ("beams eq.
# spaced", the dimension to the flange tips: SA-151 A-A 11'-2", the 502 group's L1 ...) and the UPPER tier centre to centre of its
# outer beams (SA-151 B-B 8'-6", the 502 group's 7'-6", the 503 / 601 groups' L4, 504's 6'-1", 702's 3'-11"): checked by the pipe
# spacers, whose lengths are the clear distances between webs (501 lower: 8 x (1'-2 1/2" + 3/4") = 10'-2" = 11'-2" - bf; upper
# 7 x (1'-1 3/4" + 13/16") = 8'-6").  v2.1.1 had taken the upper dimension as out to out (and the 502 group's L4, the lower bolts'
# length, for the upper tier's spread).
# Bolts: 1" A307 through the webs of a whole tier, hex head and nut, a washer each side, 1 1/4" standard pipe spacers between the
# webs; rows (inches from the beam's bottom) and positions along the beam (inches from the grillage's centre) from the sections.
G = {}
def rows(d, n=2):
    return [6.25, 18.25, 30.25] if n == 3 else [6.0, d - 6.0]
def ends(L, n, e=6.0):
    """n bolt positions along a beam of length L (ft): 6" from each end, equal spaces between (inches from the centre)"""
    a = L * 12 / 2 - e
    return [-a + 2 * a * i / (n - 1) for i in range(n)]
def grill(cols, lower, n_lo, L1, L2, upper, n_up, L3, C4, plate, H, src, lo_bolt, up_bolt, stiff=0):
    """L1 the lower tier out to out, C4 the upper tier's outer beams centre to centre; *_bolt = (length ft, spacer ft listed, cols in, rows in)"""
    pw, pt, pl = plate
    lo, up = SHAPES[lower], SHAPES[upper]
    lo_pitch = (L1 * 12 - lo['bf']) / (n_lo - 1); up_pitch = C4 * 12 / (n_up - 1)
    for c in cols:
        G[c] = dict(lower=dict(shape=lower, n=n_lo, span=L1, len=L2, pitch=lo_pitch / 12,
                               bolt=dict(L=lo_bolt[0], spacer_listed=lo_bolt[1], spacer=(lo_pitch - lo['tw']) / 12, cols=lo_bolt[2], rows=lo_bolt[3])),
                    upper=dict(shape=upper, n=n_up, span=(C4 * 12 + up['bf']) / 12, len=L3, pitch=up_pitch / 12,
                               bolt=dict(L=up_bolt[0], spacer_listed=up_bolt[1], spacer=(up_pitch - up['tw']) / 12, cols=up_bolt[2], rows=up_bolt[3])),
                    plate=dict(sx=pw / 12, t=pt, sz=pl), H=H, stiff=stiff, src=src)
F = lambda s: fi(s + '"')   # F("7'-6") = 7.5

# SA-151: 501, 508, 1001, 1008 (plan, sections A-A / B-B, detail B).  Bolts: lower 10'-4 1/2" with 8 spacers 1'-2 1/2", 6" from the
# ends and 3 spaces @ 4'-9"; upper 8'-8 1/2" (v2.1.1 read 8'-6 1/2": too short for 8'-6" + a web + washers + nut) with 7 spacers
# 1'-1 3/4", at 2'-6 1/2", 3'-9 3/4", 2'-6 1/2" (between the stiffeners); three rows 6 1/4", 1'-0", 1'-0" in both tiers.
grill(['501', '508', '1001', '1008'], '36WF182', 9, F("11'-2"), F("15'-3"), '36WF194', 8, F("10'-10"), F("8'-6"),
      (66, 11, F("8'-10")), F("7'-1"), 'SA-151 grillage for columns 501, 508, 1001 & 1008',
      (F("10'-4 1/2"), F("1'-2 1/2"), ends(F("15'-3"), 4), rows(36, 3)),
      (F("8'-8 1/2"), F("1'-1 3/4"), [-53.375, -22.875, 22.875, 53.375], rows(36, 3)), stiff=9)
# SA-151: 502, 1003, 1006, 1007 (schedule L1 .. L6: L1 the lower tier out to out, L2 its length, L3 the upper tier's length, L4 / L5
# the lower bolts' length and spacers (section B-B's note); L6 not identified on the sections).  Upper 10-24I120, 7'-6" centre to
# centre (B-B), bolts 7'-8 1/2", spacers 0'-9 3/16"; lower 11-24I105.9, 1003: 12-24I120.  Rows 6", 1'-0"; upper bolts at the centre
# and 6" from the ends, lower 6" from the ends and 3 equal spaces.
for c, L1, L2, L3, L4, L5 in [('1003', "9'-11", "13'-1", "9'-7", "9'-5 1/2", "0'-9 5/16"), ('1006', "9'-11", "12'-5", "9'-7", "9'-5 1/2", "0'-10 1/2"),
                              ('1007', "9'-10", "12'-4", "9'-6", "9'-4 1/2", "0'-10 3/8"), ('502', "9'-10", "12'-4", "9'-6", "9'-4 1/2", "0'-10 3/8")]:
    lo, n = ('24I120', 12) if c == '1003' else ('24I105.9', 11)
    grill([c], lo, n, F(L1), F(L2), '24I120', 10, F(L3), F("7'-6"), (66, 10.5, F("7'-9")), F("4'-10 1/2"),
          f'SA-151 grillage for columns 502, 1003, 1006 & 1007 (schedule, {c})',
          (F(L4), F(L5), ends(F(L2), 4), rows(24)), (F("7'-8 1/2"), F("0'-9 3/16"), ends(F(L3), 3), rows(24)))
# SA-151: 503, 505, 506, 507, 1002, 1004, 1005 (schedule L1 .. L12; upper 9-Beam B, L4 centre to centre; lower 10-Beam E in L1;
# L7 / L8 the second bolt row below the first (6" from the top) in the lower / upper tier; L9 / L10 the upper bolts and spacers,
# L11 / L12 the lower).  Upper bolts at the centre and 6" from the ends; lower 6" from the ends and 3 equal spaces.
for c, L1, L2, L3, L4, H, A, B, E, L9, L10, L11, L12 in [
        ('505', "7'-8", "10'-7", "7'-5", "6'-3", "3'-11 3/4", (49, 7.75, "6'-6"), '20I85', '20I85', "6'-5 1/2", "0'-8 1/2", "7'-2 1/2", "0'-8 3/4"),
        ('503', "9'-6", "11'-11", "9'-2", "7'-0", "4'-9 7/8", (62, 9.5, "7'-3"), '24I120', '24I120', "7'-2 1/2", "0'-9 9/16", "9'-0 1/2", "0'-10 9/16"),
        ('506', "9'-7", "12'-2", "9'-3", "7'-0", "4'-10", (62, 10, "7'-3"), '24I120', '24I120', "7'-2 1/2", "0'-9 9/16", "9'-1 1/2", "0'-11 1/16"),
        ('507', "9'-7", "12'-2", "9'-3", "7'-0", "4'-10", (62, 10, "7'-3"), '24I120', '24I120', "7'-2 1/2", "0'-9 9/16", "9'-1 1/2", "0'-11 1/16"),
        ('1002', "9'-7", "12'-2", "9'-3", "7'-0", "4'-10", (62, 10, "7'-3"), '24I120', '24I120', "7'-2 1/2", "0'-9 9/16", "9'-1 1/2", "0'-11 1/16"),
        ('1004', "7'-8", "10'-3", "7'-5", "6'-3", "3'-11 3/4", (49, 7.75, "6'-6"), '20I85', '20I85', "6'-5 1/2", "0'-8 1/2", "7'-2 1/2", "0'-8 3/4"),
        ('1005', "7'-8", "10'-3", "7'-5", "6'-3", "3'-11 3/4", (49, 7.75, "6'-6"), '20I85', '20I85', "6'-5 1/2", "0'-8 1/2", "7'-2 1/2", "0'-8 3/4")]:
    grill([c], E, 10, F(L1), F(L2), B, 9, F(L3), F(L4), (A[0], A[1], F(A[2])), F(H),
          f'SA-151 grillage for columns 503, 505, 506, 507, 1002, 1004 & 1005 (schedule, {c})',
          (F(L11), F(L12), ends(F(L2), 4), rows(SHAPES[E]['d'])), (F(L9), F(L10), ends(F(L3), 3), rows(SHAPES[B]['d'])))
# SA-152: 504 (plan, sections).  Upper 9-20I75 6'-1" centre to centre, bolts 6'-3 1/2" with 8 spacers 0'-8 1/2"; lower 9-20I85
# 7'-4" out to out, bolts 7'-0" with 8 spacers 0'-9 7/16"; three bolts per row (6" from the ends and the centre), rows 6", 8".
grill(['504'], '20I85', 9, F("7'-4"), F("9'-8"), '20I75', 9, F("7'-4"), F("6'-1"), (48, 7, F("6'-4")), F("3'-11"),
      'SA-152 grillage for column 504 (upper tier 7\'-4" long, ASSUMED = L1, as the 601 group\'s L3 ~ L1)',
      (F("7'-0"), F("0'-9 7/16"), ends(F("9'-8"), 3), rows(20)), (F("6'-3 1/2"), F("0'-8 1/2"), ends(F("7'-4"), 3), rows(20)))
# SA-152: 601, 608, 701, 708, 801, 807, 901, 908 (schedule; upper 7-20I95, L4 centre to centre; lower 9-Beam E in L1; L7 / L8 the
# upper bolts and spacers, L9 / L10 the lower; three bolts per row, 6" from the ends and the centre)
#   H - T = 3'-4" on every row that can be read (601 3'-10 3/4" - 6 3/4", 701 3'-11 1/4" - 7 1/4", 801 3'-11 3/4" - 7 3/4" ...):
#   807's plate thickness (unreadable) = H 3'-11 1/2" - 3'-4" = 7 1/2"; 908's H (unreadable) = 3'-4" + its 5" plate = 3'-9" (derived, v2.1)
for c, L1, L2, L3, L4, L5, L6, L7, L8, L9, L10, H, A, E in [
        ('601', "6'-9", "9'-4", "6'-6", "4'-8", "4'-11", "3'-1", "4'-10 1/2", "0'-8 1/2", "6'-4 1/2", "0'-8 9/16", "3'-10 3/4", (37, 6.75, "4'-11"), '20I85'),
        ('608', "7'-0", "8'-8", "6'-9", "4'-8", "4'-11", "3'-1", "4'-10 1/2", "0'-8 1/2", "6'-8", "0'-9 1/16", "3'-10 1/2", (37, 6.5, "4'-11"), '20I75'),
        ('701', "7'-3", "9'-0", "7'-0", "4'-9", "5'-0", "3'-6", "4'-11 1/2", "0'-8 11/16", "6'-10 1/2", "0'-9 5/16", "3'-11 1/4", (42, 7.25, "5'-0"), '20I85'),
        ('708', "7'-2", "9'-4", "6'-11", "4'-8", "4'-11", "3'-6", "4'-10 1/2", "0'-8 1/2", "6'-9 1/2", "0'-9 3/16", "3'-11 1/2", (42, 7.5, "4'-11"), '20I85'),
        # 801's lower beam: the schedule reads 24I90, but its H (3'-11 3/4" - T 7 3/4" = 3'-4" = 20" + 20") and its lower bolts and spacers
        # (6'-9 1/2", 0'-9 3/16": 708's, a 20I85) are a 20" beam's: 20I85 taken (the user v2.1.5: make it work)
        ('801', "7'-2", "9'-5", "6'-11", "4'-9", "5'-0", "3'-7", "4'-11 1/2", "0'-8 11/16", "6'-9 1/2", "0'-9 3/16", "3'-11 3/4", (43, 7.75, "5'-0"), '20I85'),
        ('807', "7'-3", "9'-2", "7'-0", "4'-9", "5'-0", "3'-7", "4'-11 1/2", "0'-8 11/16", "6'-10 1/2", "0'-9 5/16", "3'-11 1/2", (43, 7.5, "5'-0"), '20I85'),
        ('901', "7'-0", "8'-2", "6'-9", "4'-8", "4'-11", "3'-0", "4'-10 1/2", "0'-8 1/2", "6'-8", "0'-9 3/16", "3'-10 1/4", (36, 6.25, "4'-11"), '20I65.4'),
        ('908', "7'-0", "7'-0", "6'-9", "4'-8", "4'-11", "2'-8", "4'-10 1/2", "0'-8 1/2", "6'-8", "0'-9 3/16", "3'-9", (32, 5, "4'-11"), '20I65.4')]:
    # the base plate 'A' is L6 wide (x) x T x L5 long (z) (section A-A: L6 across, B-B: L5 along)
    grill([c], E, 9, F(L1), F(L2), '20I95', 7, F(L3), F(L4), (F(L6) * 12, A[1], F(L5)), F(H),
          f'SA-152 grillage for columns 601, 608, 701, 708, 801, 807, 901 & 908 (schedule, {c})'
          + ('; base PL thickness 7 1/2" derived (H - 3\'-4")' if c == '807' else '') + ('; H 3\'-9" derived (3\'-4" + T)' if c == '908' else ''),
          (F(L9), F(L10), ends(F(L2), 3), rows(SHAPES[E]['d'])), (F(L7), F(L8), ends(F(L3), 3), rows(20)))
# SA-152: 702, 707, 802, 806 (plan, sections; the upper tier 6-20I95 as section B-B's revision, the plan's 6-24I superseded).
# Upper 3'-11" centre to centre, bolts 4'-1 1/2" with 5 spacers 0'-8 9/16" (the note's "3 9/16" is 8 9/16": 5 x (8 9/16" + 13/16")
# = 3'-10 7/8"); lower 7'-3" out to out, bolts 6'-10 1/2" with 8 spacers 0'-9 5/16"; three bolts per row.
grill(['702', '707', '802', '806'], '20I85', 9, F("7'-3"), F("8'-6"), '20I95', 6, F("7'-0"), F("3'-11"),
      (48, 6.75, F("4'-2")), F("3'-10 1/2"), 'SA-152 grillage for columns 702, 707, 802 & 806 (upper tier 6-20I95, section B-B revision)',
      (F("6'-10 1/2"), F("0'-9 5/16"), ends(F("8'-6"), 3), rows(20)), (F("4'-1 1/2"), F("0'-8 9/16"), ends(F("7'-0"), 3), rows(20)))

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



# ------------------------------------------------------------------ v2.1.3: pits, trenches, rock anchors, pipe-post piers
# Frame of the Book 8 / SCA-1 plan dimensions: "H" measured west from the east column line, "V" north from the south one
# (x = 103'-7" - H, z = 103'-7" - V).  v2.15.18: from the columns' own line, as the trenches and the walls, not from REF (it stood 1.4" south-east; the user: "if you are
# sure the plans say it then sure you may"): 703's casing 110'-2" .. 106'-10" (8-AB4-4.1) is then centred on the column (z -4.917) and 803's 99'-8 1/2" stands 1'-8" from its
# column's middle, as 703's; A-A-11's plan below 242'-0" has 703 at 117'-6 1/2" and the pit's wall at 116'-9" on one string: x -13.958, as columns.json.
HV = lambda H, V: (103 + 7 / 12 - fi(H + '"'), 103 + 7 / 12 - fi(V + '"'))

# 8-AB4-4.1 Detail A, section C-C: the elevator pit for 703 / 704 / 803 (freight car 50): 8" walls, inside faces 116'-9" (west),
# 107'-3" (east), 106'-4" (north), 97'-1" (south); floor top El 227'-0", its bottom El 225'-5 1/2" on the footing's concrete
# (225'-5"); walls to the B6 slab, El 242'-0"; sump 1'-6" diameter to El 225'-10".
(ex0, ez0) = HV("116'-9", "107'-0"); (ex1, ez1) = HV("107'-3", "97'-1")
# v2.1.3 (detail A re-read): the north wall is 1'-2" (section F-F, 8-AB4-4.3; 107'-0" to 108'-2"), stepped in to 106'-4" from 109'-3" to the
# east wall round 704 (its beam pocket); the south wall 1'-0" (section H-H, 97'-1" to 96'-1"); west and east 8"; the sump 1'-6"
# diameter to El 225'-10", its centre scaled off detail A at 108'-5 3/4" / 103'-9 1/2".
nx0, nz1 = HV("109'-3", "106'-4")
sx, sz = HV("108'-5 3/4", "103'-9 1/2")
ELEVPIT = dict(inner=[ex0, ez0, ex1, ez1], wall=8 / 12, walls=dict(N=fi("1'-2\""), S=1.0, W=8 / 12, E=8 / 12),
               notch=[nx0, ez0, ex1, nz1], floor_top=227.0, floor_bottom=fi("225'-5 1/2\""), top=242.0,
               sump=dict(x=sx, z=sz, r=0.75, bottom=fi("225'-10\"")),
               # v2.1.8 (the user, with A-AB sheet 11, "Plan below 242'-0"" / sections A, B: "I should be able to see into the main
               # area"): the pit stands in a box of its own - the foundation wall ("Fdn. walls & W.P. by others"; arch: "conc. wall &
               # hydrolithic waterproofing by Port Authority Engineers"), 12" (the user), its inside faces 121'-4 1/2" / 105'-3 1/2"+-
               # and 112'-4"+- / 93'-6" (detail A; the arch's clearances 2'-7" S, 1'-3 1/2" E agree), from the footings (El 224'-5")
               # to the slab's underside; the floor of the space between it and the pit at El 225'-5" (C-C, "top of waterproofing"),
               # at El 227'-0" round 703 / 803 (west of 114'-5 1/2") and 704 (north of 108'-2" east of 110'-2 1/2", to 109'-5"; and the
               # strip east of the pit to 105'-1"); the space itself open up to the slab
               fdnwall=dict(r=[*HV("121'-4 1/2", "112'-4"), *HV("105'-3 1/2", "93'-6")], t=1.0, bottom=fi("224'-5\""), floor=fi("225'-5\""),
                            zones=[[*HV("121'-4 1/2", "112'-4"), *HV("114'-5 1/2", "93'-6")], [*HV("110'-2 1/2", "109'-5"), *HV("105'-3 1/2", "108'-2")],
                                   [*HV("106'-7", "108'-2"), *HV("105'-3 1/2", "105'-1")]], zone_top=227.0,
                            src='8-AB4-4.1 detail A ("Fdn. walls & W.P. by others", Elev. 225\'-5"+- / 227\'-0"), C-C ("See Foundation Dwgs"); '
                                'A-AB sheet 11 plan below 242\'-0" and sections A, B ("conc. wall & hydrolithic waterproofing by Port Authority '
                                'Engineers"): the foundation wall round the elevator pit, Tower A, 12" (the user)'),
               # detail A: 703's and 803's casings in the west wall (W.W.F. all round, 8-AB1-6), the wall 8" between them; the north
               # wall from 703's casing (116'-8 1/2"); the inside NW corner 4" x 4" (its "4"" dimensions); the beam pockets 5'-6" to
               # 109'-9" (arch B: centre 112'-6"), 7 1/2" deep (scaled), 1'-6" high (arch B); the access opening in the west wall ("see
               # Arch."; arch A: 4'-0" high), 3'-0" wide, centred on 103'-0" (the user, v2.8.7; to then 2'-0" ASSUMED, centred between the casings), its sill the floor
               casings={'703': [*HV("118'-5 1/2", "110'-2"), *HV("116'-8 1/2", "106'-10")], '803': [*HV("118'-5 1/2", "99'-8 1/2"), *HV("116'-8 1/2", "96'-1")]},
               chamfer=fi("0'-4\""),
               pockets=[dict(r=[HV("115'-3", "0'-0")[0], ez0 - fi("0'-7 1/2\""), HV("109'-9", "0'-0")[0], ez0], top=227.0 + 1.5),
                        dict(r=[HV("115'-3", "0'-0")[0], ez1, HV("109'-9", "0'-0")[0], ez1 + fi("0'-7 1/2\"")], top=227.0 + 1.5)],
               access=dict(zc=HV("0'-0", "103'-0")[1], w=3.0, h=4.0),
               src='8-AB4-4.1 detail A and section C-C, 8-AB4-4.3 sections D-D .. H-H: the elevator pit, Tower A (703 / 704 / 803)')

# 8-AB4-3.1 / 3.2: the condensate pits: inside 12'-9" x 8'-10", walls 1'-0" (min.), floor 1'-0" (min.), 5'-7" deep from the slab's top
# (floor El 236'-5"; R-72's pit bottom El 236'-4" is the rock's: the floor's bottom taken 1'-0" lower, El 235'-5"); trenches
# 2'-2" inside, 2'-1" deep, 6" walls and floor (C-C) on the filter stone.  Positions: SCA-1's strings (below).
def cpit(x0, z0, trench_x, side, src):
    # the sump (detail A): 2'-2" square, 1'-2" deep, in the corner away from the trench at the west face ("for location see Arch.
    # Dwgs.": not on A-A-8 / A-AB-238; ASSUMED as detail A draws it); its floor 6" (ASSUMED)
    return dict(inner=[x0, z0, x0 + fi("12'-9\""), z0 + fi("8'-10\"")], wall=1.0, floor_top=242 - fi("5'-7\""), floor_t=1.0,
                trench_x=trench_x, side=side, sump=dict(a=fi("2'-2\""), depth=fi("1'-2\""), floor=0.5), src=src)
# v2.15.1: placed from SCA-1's strings (rev 2, read at full size; A-A-8 rev 6 draws the same T-shaped ends).  They had been scaled: the south run stood 7" too far south, its legs' ends
# had one arm of two, the north ends were up to 2 1/2 ft out.  x = 103.583 - E, z = 103.583 - N; a path runs between the ends' middles (the channel goes half its width on)
_X = lambda e: 103.5833 - fi(e)
MOUTH = fi("2'-8\"")                                               # the branch from the pit to the run: 1'-4" + 1'-4"
_NR, _SR, _NP, _SP = _X("181'-2\""), _X("27'-0\""), _X("91'-4\""), _X("113'-4\"")   # the runs' and the branches' middles
_H = fi("1'-1\"")
_nz, _sz = _NR - _H - fi("5'-1\""), _SR + _H + fi("3'-4\"")          # the pits' faces toward the runs
_px = lambda c: c - MOUTH / 2 - fi("3'-11\"")
CONDPITS = [cpit(_px(_NP), _nz - fi("8'-10\""), _NP, 'S', 'SCA-1 detail 8-AB4-3A (north condensate pit), 8-AB4-3.1, 3.2'),
            cpit(_px(_SP), _sz, _SP, 'N', 'SCA-1 detail 8-AB4-3A (south condensate pit), 8-AB4-3.1, 3.2')]
for _c in CONDPITS: _c['mouth_w'] = MOUTH
_NW, _NE, _SW, _SE = _X("124'-7\""), _X("79'-7\""), _X("167'-7\""), _X("83'-3\"")   # the legs' middles
_a1, _a2, _a3 = _X("165'-4\""), _X("168'-0\""), _X("48'-0\"")                      # their arms' middles
TRENCHES = [
    dict(path=[(_NP, _nz), (_NP, _NR)], w=MOUTH, src='SCA-1: from the north condensate pit to the trench (91\'-4", 1\'-4" each side)'),
    dict(path=[(_NW, _NR), (_NE, _NR)], src='SCA-1: the north trench (181\'-2")'),
    dict(path=[(_NW, _NR), (_NW, _a1 + fi("1'-0\""))], src='SCA-1: its west leg (124\'-7"), 1\'-0" past the arm'),
    dict(path=[(_NW, _a1), (_NW - fi("3'-0\""), _a1)], src='SCA-1: the west leg\'s arm (165\'-4", 3\'-0")'),
    dict(path=[(_NE, _NR), (_NE, _a2)], src='SCA-1: its east leg (79\'-7")'),
    dict(path=[(_NE, _a2), (_NE - fi("1'-7\""), _a2)], src='SCA-1: the east leg\'s arm (168\'-0", 1\'-7")'),
    dict(path=[(_SP, _sz), (_SP, _SR)], w=MOUTH, src='SCA-1: from the south condensate pit to the trench (113\'-4", 1\'-4" each side)'),
    dict(path=[(_SW, _SR), (_SE, _SR)], src='SCA-1: the south trench (27\'-0")'),
    dict(path=[(_SW, _SR), (_SW, _a3)], src='SCA-1: its west leg (167\'-7")'),
    dict(path=[(_SW - fi("2'-0\""), _a3), (_SW + fi("2'-4\""), _a3)], src='SCA-1: the west leg\'s two arms (48\'-0", 2\'-0" and 2\'-4")'),
    dict(path=[(_SE, _SR), (_SE, _a3)], src='SCA-1: its east leg (83\'-3")'),
    dict(path=[(_SE - fi("5'-6\""), _a3), (_SE + fi("6'-0\""), _a3)], src='SCA-1: the east leg\'s two arms (48\'-0", 5\'-6" and 6\'-0")'),
]
TRENCH = dict(inner_w=fi("2'-2\""), depth=fi("2'-1\""), wall=0.5, floor=0.5)

# R-73: rock anchors, two per column (A outside, B inside the wall), battered across the wall by beta from vertical; holes grouted
# round 3 bars, a 6 x 6 x 1 1/4 cap per bar at El 238'-6" (section A-A).  Offsets of A / B from the column line (plan; low-resolution
# reading of the plan dimensions, ASSUMED where marked ?).
ROCK = [  # col, offset (in), bars, hole (in), L (ft), beta (deg)
    ('101', 23.5, '#14S', 8, 51, 0), ('103', 38, '#18S', 8, 47, 12), ('106', 41.5, '#18S', 8, 31, 30), ('109', 42.5, '#11', 6, 20, 30),
    ('459', 22.5, '#14S', 8, 51, 0), ('457', 30.5, '#18S', 8, 43, 12), ('454', 30.5, '#18S', 8, 31, 30), ('451', 27.5, '#11', 6, 26, 30),
    ('448', 32, '#11', 6, 20, 30), ('159', 25, '#11', 6, 31, 0), ('157', 39.5, '#11', 6, 30, 18), ('201', 21.5, '#11', 6, 41, 0),
    ('203', 30, '#11', 6, 30, 18)]

# 8-AB4-2.3 section E-E, SA-1: the pipe posts' bases: a 14 x 14 pier (by others) from the rock (R-72: 239'-0") to 2" of grout under a
# 1'-2" square plate (SA-1: "7" + 7"") whose top is the slab's, El 242'-0"; 4 - 5/8" A307 anchor bolts (SA-151), 4" of thread.
# Plate thickness 1" and the bolts 4 1/2" off the centre ASSUMED.  Posts: the user's Revit S-A-1 (12; 19-A-908's removed, 20-A-2's
# added post at 120'-1" / 63'-2 1/2" in).
# the pipe posts' bases: 6-AB2-197 detail 550A (SA-2 marks every post 550A; the user, v2.2: update them): PL 10 x 1 x 0'-10" on 2" grout
# over the pier, 4 - 3/4" A307 anchor bolts 6" apart each way, 4" thread, a hex nut each end; the pier
# 14 x 14 (8-AB4-2.3 E-E).  v2.1.2 had a 1'-2" plate flush with the slab and 5/8" bolts (ASSUMED then).
# v2.10.8 (the user): the 2" of grout lies in the floor, its top level with it (550A: "El. - See Plan" is the slab's and the grout's top line,
# E-E the same), the pier 2" lower; only the plate stands on El 242.  bolt_up: the bolt's end over the pier (550A 7", 20-A-73 5"); 8" in it
PP = dict(pier=14 / 12, plate=10 / 12, plate_t=1 / 12, grout=2 / 12, top=round(242.0 + 1 / 12, 4), bolt_d=3 / 4, bolt_off=3 / 12, bolt_up=7 / 12, bottom=239.0,
          src='6-AB2-197 detail 550A')
# 20-A-73 (revision 5 on SA-2 / SA-3): five 3" std pipe posts under the +7'-2" 8B13s at "199'-4"", each on a 2'-0" x 2'-0" pier to the rock,
# PL 10 x 1/2 x 0'-10", 4 - 3/4" A307 anchor bolts (hex nut each end), 2" grout, El 242.00 the slab's top
# 20-A-2 Det. A (Book 20): the 6" x-strong post's PL 10 x 3/4 x 0'-10" at El 242.00, its anchor bolts 3 1/2" each way of the centre (sec. c-c)
PP2 = dict(x=-16.5001, z=40.3955, plate_t=0.75 / 12, top=round(242.0 + 0.75 / 12, 4), bolt_off=3.5 / 12, src='20-A-2')
PP73 = [dict(x=round(103.583 - (199 + 4 / 12), 4), z=z, pier=2.0, plate_t=0.5 / 12, top=round(242.0 + 0.5 / 12, 4), bolt_up=5 / 12, src='20-A-73') for z in (-10.0, 0.0, 10.0, 20.0, 30.0)]

# v2.4.5 (B6 checked again): every core and interior footing read off SA-1 at 3x against the Revit tracing: the 39 core footings' sizes
# agree with their strings but 607 ("7'-4"" wide, the Revit 7'-2"), each centred on its column, the columns on their strings
# (501 "169'-4"", 502 "149'-3"" ... to the inch; 706 / 805's "89'-0 1/2"" is 1 1/2" east of their columns: asked).  (x, z) sizes, ft.
SA1_SIZE = {'607': (7 + 4 / 12, 8 + 9 / 12)}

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
        sx, sz = SA1_SIZE.get(best, (f['sx'], f['sz']))
        feet[best] = dict(x0=f['x'] - sx / 2, z0=f['z'] - sz / 2, x1=f['x'] + sx / 2, z1=f['z'] + sz / 2, top=round(f['top'] * 12) / 12)   # SA-1 gives El to 0.01: the whole inch it means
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
        for tier, sh in (('lower', lo), ('upper', up)):
            t = g[tier]; b = t['bolt']
            ds = (b['spacer'] - b['spacer_listed']) * 12
            grip = (t['pitch'] * (t['n'] - 1)) * 12 + sh['tw'] + 2 * 0.165 + 63 / 64
            if abs(ds) > 0.2: print(f'  grillage {c} {tier}: spacer built {b["spacer"] * 12:.3f}" (the geometry) vs listed {b["spacer_listed"] * 12:.3f}"')
            if b['L'] * 12 < grip - 0.05: print(f'  grillage {c} {tier}: bolt {b["L"] * 12:.2f}" shorter than grip + nut {grip:.2f}"')
        for a in anchors:
            if a['col'] == c: raise SystemExit('anchor on a grillage ' + c)
    perim = {c['id']: (c['x'], c['z']) for c in COLS['perimeter']}
    out = dict(source='tools/plans/foundations.py (SA-1 rev 5, SA-151 rev 7, SA-152 rev 4, R-72 rev 6, R-73 rev 2; docs/readings/foundations.md)',
               frame='feet; origin tower centre = PA N4800.00 W10063.00; +x east, +z south; El feet', shapes=SHAPES,
               ref=REF, half=HALF, webs={c['id']: COLS['wf'][c['pieces'][0]['shape']]['tw'] for c in COLS['interior']}, chamfer=CHAMFER, excavation=239.0, pits=pits, strip=strip, plates=plates, grillages=grills, anchors=anchors,
               elevpit=ELEVPIT, condpits=CONDPITS, trenches=TRENCHES, trench=TRENCH, pp=PP,
               pipeposts=[dict(x=q['x'], z=q['z']) if abs(q['x'] + 16.5) > 0.05 or abs(q['z'] - 40.375) > 0.05 else PP2 for q in RVT['pipe_posts']] + PP73,
               rock=[dict(col=c, x=perim[c][0], z=perim[c][1], wall=int(c) // 100, off=o / 12, bars=b, hole=h / 12, L=L, beta=be,
                          src=f'R-73: rock anchors A / B for {c}: {b}, {h}" hole, {L}\' long, {be} deg from vertical, A / B {o}" each side of the column line (scaled)')
                     for c, o, b, h, L, be in ROCK])
    json.dump(out, open(os.path.join(ROOT, 'data/tower_a/foundations.json'), 'w', newline='\n'), indent=1)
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
