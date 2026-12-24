"""Tower B: the core columns, the core trusses over the PATH tube and the interior columns below Floor 1 -> data/tower_b/core.json
(v2.0.18)

Sources (read off the originals; OCR'd, then every value checked by eye against the scans):
  Drawing Book 3, 3-B1-2 .. 48  core column schedule, one sheet per column (page = sheet + 53): rows "274 242" (El 241 - 277),
                                 "1 274" (277 - 313); 607B / 907B split at 286 / 290 (rows "286 242", "1 286"; "290 242", "1 290");
                                 707B / 806B start on their trusses at 296 ("1 296", det A3), 507B / 1007B at Floor 1 ("3 1", det A1).
                                 No pits in Tower B: 703B / 803B are ordinary boxes from El 241, 704B a rolled 14WF455 / 500.
  Drawing Book 3, 3-B1-49       the truss members and the posts: PT5152B .. S1007B (box B x D, PL1 T1 x W1, PL2 T2 x D; ties a
                                 plate T1 x W1 between two channels 15C50 / 15C40)
  Drawing Book 3, 3-B3-1 .. 16  trusses PT507, TT607, PT707, PT806, TT907, PT1007 (elevations, the dimension strings to each
                                 column from the north exterior column reference line), details A1 .. D, sections 1-1 (the boxes:
                                 PL2 the full D at the B ends, PL1 between, 1/2" in), 2-2 (the tie: channels at its edges, the plate
                                 between them at mid depth)
  Drawing Book 6 (WTCI-000023-L pp. 149 .. 151)  interior columns to Floor 1, Tower B: 500B, 509B, 1000B, 1100B .. 1108B,
                                 1200B .. 1208B, 1300B, 1301B (14WF / 12WF, rows "1 274" and "274 242" or "274 243")
  A-B-13 (Sub-level 2 core plan, El 274): the dimension strings checked against Tower A's positions (rows 500 / 600 all agree to the
                                 inch; 708, 807, N707, N806 agree on both axes)
Positions: Tower A's (the user's Revit B6 plan, v2.0.15) turned with Tower B's frame (Tower A's turned a quarter: (x, z) -> (z, -x)
about the tower's centre), except the columns the trusses move, whose distances from the north reference line come off 3-B3-2 .. 7.
"""
import json, math, os, re

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
A = json.load(open(os.path.join(ROOT, 'data/tower_a/columns.json')))
CB = json.load(open(os.path.join(ROOT, 'data/tower_b/columns.json')))
CX, CZ = CB['centre']
IN = 1 / 12


def fr(v):
    v = str(v).strip()
    m = re.match(r'^(\d+)-(\d+)/(\d+)$', v)
    if m: return int(m.group(1)) + int(m.group(2)) / int(m.group(3))
    m = re.match(r'^(\d+)/(\d+)$', v)
    if m: return int(m.group(1)) / int(m.group(2))
    return float(v)


def toB(xa, za): return (CX + za, CZ - xa)          # Tower A's frame turned a quarter (as the perimeter: B100 = A400 ...)


# ------------------------------------------------------------------ 3-B1-2 .. 48: (type, B, D, T1, W1, T2, T3, W3, det) per row
S = lambda t, B, D, T1, W1, T2, det, T3=None, W3=None: (t, B, D, T1, W1, T2, T3, W3, det)
CORE = {
 '501': {'274': S('567', 22, 52, '5', '12', '5', '601A', '3-1/2', 39), '1': S('567', 22, 52, '5', '12', '5', '501A', '3-3/4', 39)},
 '502': {'274': S('354', 22, 52, '4-3/4', '12-1/2', '4-3/4', '602A'), '1': S('354', 22, 52, '4-5/8', '13', '4-1/2', '301L')},
 '503': {'274': S('354', 22, 52, '4-3/8', '13-1/2', '4-1/4', '602A'), '1': S('354', 22, 52, '4-1/4', '13-3/4', '4-1/8', '301K')},
 '504': {'274': S('354', 22, 52, '2-15/16', '16-1/4', '2-7/8', '602A'), '1': S('354', 22, 52, '2-7/8', '16-3/8', '2-13/16', '301H')},
 '505': {'274': S('342', 18, 52, '3-3/8', '11-1/4', '3-3/8', '602A'), '1': S('342', 18, 52, '3-1/4', '11-1/2', '3-1/4', '301H')},
 '506': {'274': S('354', 22, 52, '5', '12', '5', '602A'), '1': S('354', 22, 52, '4-5/8', '12-3/4', '4-5/8', '301L')},
 '507': {'3': S('354', 22, 52, '4-3/4', '12-1/2', '4-3/4', 'A1')},
 '508': {'274': S('567', 22, 52, '5', '12', '5', '601A', '3-1/2', 39), '1': S('567', 22, 52, '5', '12', '5', '501A', '3-5/8', 39)},
 '601': {'274': S('375', 14, 43, '3-5/8', '6-3/4', '3-5/8', '602A'), '1': S('375', 14, 43, '3-1/2', '7-1/4', '3-3/8', '301H')},
 '602': {'274': S('327', 16, 36, '3-3/8', '9-1/2', '3-1/4', '602A'), '1': S('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', '301H')},
 '603': {'274': S('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', '602A'), '1': S('327', 16, 36, '3', '10', '3', '301H')},
 '604': {'274': S('373', 14, 36, '2-3/8', '9-3/8', '2-5/16', '602A'), '1': S('373', 14, 36, '2-1/4', '9-1/2', '2-1/4', '301F')},
 '605': {'274': S('373', 14, 36, '2-1/2', '9', '2-1/2', '602A'), '1': S('373', 14, 36, '2-7/16', '9-1/8', '2-7/16', '301G')},
 '606': {'274': S('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', '602A'), '1': S('327', 16, 36, '3-1/8', '10', '3', '301H')},
 '607': {'286': S('327', 16, 36, '3-1/8', '9-3/4', '3-1/8', 'D'), '1x': S('327', 16, 36, '3', '10', '3', 'C')},
 '608': {'274': S('375', 14, 43, '3-1/8', '8', '3', '602A'), '1': S('375', 14, 43, '2-7/8', '8-1/4', '2-7/8', '301H')},
 '701': {'274': S('381', 15, 37, '4-1/8', '6-3/4', '4-1/8', '602A'), '1': S('381', 15, 37, '3-7/8', '7-1/4', '3-7/8', '301J')},
 '702': {'274': S('356', 26, 30, '3-1/2', '19-1/4', '3-3/8', '602A'), '1': S('356', 26, 30, '3-1/4', '19-1/2', '3-1/4', '301H')},
 '703': {'274': S('382', 16, 34, '2-9/16', '11', '2-1/2', '602A'), '1': S('382', 16, 34, '2-7/16', '11-1/8', '2-7/16', '301G')},
 '704': {'274': '14WF500', '1': '14WF455'},
 '705': {'274': S('328', 17, 28, '1-1/4', '14-5/8', '1-3/16', '602A'), '1': S('328', 17, 28, '1-1/8', '14-3/4', '1-1/8', '301C')},
 '706': {'274': S('329', 17, 30, '3', '11-1/8', '2-15/16', '602A'), '1': S('329', 17, 30, '2-13/16', '11-3/8', '2-13/16', '301J')},
 '707': {'296': S('356', 26, 30, '3-1/8', '19-3/4', '3-1/8', 'A3')},
 '708': {'274': S('381', 15, 37, '4-1/8', '6-3/4', '4-1/8', '602A'), '1': S('381', 15, 37, '3-7/8', '7-1/2', '3-3/4', '301J')},
 '801': {'274': S('380', 15, 34, '4-3/8', '6-1/4', '4-3/8', '602A'), '1': S('380', 15, 34, '4-1/8', '6-3/4', '4-1/8', '301K')},
 '802': {'274': S('356', 26, 30, '3-3/8', '19-1/4', '3-3/8', '602A'), '1': S('356', 26, 30, '3-1/8', '19-3/4', '3-1/8', '301H')},
 '803': {'274': S('380', 15, 34, '2-11/16', '9-5/8', '2-11/16', '602A'), '1': S('380', 15, 34, '2-9/16', '9-7/8', '2-9/16', '301G')},
 '804': {'274': S('328', 17, 28, '1-7/8', '13-1/4', '1-7/8', '602A'), '1': S('328', 17, 28, '1-13/16', '13-1/2', '1-3/4', '301E')},
 '805': {'274': S('330', 17, 34, '2-5/16', '12-3/8', '2-5/16', '602A'), '1': S('330', 17, 34, '2-3/16', '12-3/4', '2-1/8', '301F')},
 '806': {'296': S('356', 26, 30, '3', '20', '3', 'A3')},
 '807': {'274': S('380', 15, 34, '4-1/4', '6-3/4', '4-1/8', '602A'), '1': S('380', 15, 34, '3-7/8', '7-1/4', '3-7/8', '301J')},
 '901': {'274': S('375', 14, 43, '2-5/8', '8-3/4', '2-5/8', '602A'), '1': S('375', 14, 43, '2-1/2', '9', '2-1/2', '301G')},
 '902': {'274': S('327', 16, 36, '3-1/8', '10', '3', '602A'), '1': S('327', 16, 36, '2-15/16', '10-1/8', '2-15/16', '301H')},
 '903': {'274': S('327', 16, 36, '2-15/16', '10-1/8', '2-15/16', '602A'), '1': S('327', 16, 36, '2-7/8', '10-1/4', '2-7/8', '301H')},
 '904': {'274': S('373', 14, 36, '1-15/16', '10-1/8', '1-15/16', '602A'), '1': S('373', 14, 36, '1-7/8', '10-1/4', '1-7/8', '301E')},
 '905': {'274': S('371', 14, 22, '3-5/8', '6-3/4', '3-5/8', '602A'), '1': S('371', 14, 22, '3-3/8', '7-1/2', '3-1/4', '301H')},
 '906': {'274': S('327', 16, 36, '2-3/4', '10-1/2', '2-3/4', '602A'), '1': S('327', 16, 36, '2-5/8', '10-3/4', '2-5/8', '301G')},
 '907': {'290': S('327', 16, 36, '3-1/4', '9-1/2', '3-1/4', 'D'), '1x': S('327', 16, 36, '3', '10', '3', 'C')},
 '908': {'274': S('375', 14, 43, '2-11/16', '8-5/8', '2-11/16', '602A'), '1': S('375', 14, 43, '2-9/16', '9', '2-1/2', '301G')},
 '1001': {'274': S('567', 22, 52, '5', '12', '5', '601A', '2-7/8', 39), '1': S('567', 22, 52, '5', '12', '5', '501A', '3-1/2', 39)},
 '1002': {'274': S('354', 22, 52, '4-5/8', '12-3/4', '4-5/8', '602A'), '1': S('354', 22, 52, '4-1/2', '13', '4-1/2', '301K')},
 '1003': {'274': S('463', 22, 52, '5', '12', '5', '602A', '15/16', 39), '1': S('463', 22, 52, '5', '12', '5', '401B', '15/16', 39)},
 '1004': {'274': S('342', 18, 52, '3-1/4', '11-3/4', '3-1/8', '602A'), '1': S('342', 18, 52, '3-1/8', '11-3/4', '3-1/8', '301H')},
 '1005': {'274': S('354', 22, 52, '2-15/16', '16-1/8', '2-15/16', '602A'), '1': S('354', 22, 52, '2-7/8', '16-3/8', '2-13/16', '301H')},
 '1006': {'274': S('463', 22, 52, '5', '12-3/4', '4-5/8', '602A', '15/16', 39), '1': S('463', 22, 52, '5', '12-1/2', '4-3/4', '401B', '15/16', 39)},
 '1007': {'3': S('354', 22, 52, '5', '12', '5', 'A1')},
 '1008': {'274': S('567', 22, 52, '5', '12', '5', '601A', '2-7/8', 39), '1': S('567', 22, 52, '5', '12', '5', '501A', '3-1/2', 39)},
}
# the rows' elevations: '274' El 241 - 277 (base plate top 241, splice 3'-0" over 274), '1' 277 - 313; 607: 241 - 289 - 313;
# 907: 241 - 293 - 313; 707 / 806 from the truss at 296; 507 / 1007 from the truss at Floor 1 (310); all to 313 (1" cap, as Tower A)
# where the truss sheets dimension a neighbouring column differently from Tower A's position (the originals govern)
OVERRIDE = {'706': "89'-10 1/2", '805': "89'-0 1/2"}   # 3-B3-4 (PT707), 3-B3-5 (PT806)
ROWS = {'274': (241, 277), '1': (277, 313), '296': (296, 313), '3': (310, 313)}

# ------------------------------------------------------------------ the trusses (3-B3-2 .. 7, 3-B1-49); distances from the north ref line
NREF = 103.5833   # Tower A's frame: the dimension d puts the column at x_A = 103.583 - d
def dft(s):
    m = re.match(r"^(\d+)'-(\d+)(?: (\d+)/(\d+))?\"?$", s); f, i = int(m.group(1)), int(m.group(2)); fr_ = int(m.group(3)) / int(m.group(4)) if m.group(3) else 0
    return f + (i + fr_) / 12
BOX = lambda B, D, T1, W1, T2: {'B': fr(B), 'D': D, 'T1': fr(T1), 'W1': fr(W1), 'T2': fr(T2)}
TIE = lambda ch, T1, W1: {'ch': ch, 'T1': fr(T1), 'W1': fr(W1)}
TRUSSES = [
    # name, row, z_A of the row, column, its d, apex El, through (the column runs on below the apex: none, v2.0.20 - TT607 / TT907's
    # "permanent" columns were never added, the trusses stayed), post S d, post N d, tie El, members
    ('PT507', '500', '507', "57'-11", 310, False, "70'-0", "48'-9", 286.5, {'S': BOX('17-3/4', 52, '2-5/8', '11-3/4', '3'), 'N': BOX('18-3/4', 52, '3', '11', '3-7/8'),
      'tie': TIE('15C50', '3-1/16', 52), 'postS': BOX(20, 52, '1-3/4', '16-1/4', '1-7/8'), 'postN': BOX(20, 52, '2', '15', '2-1/2')}, ('PT5152B', 'PT5153B', 'PT5253B', 'S507B', 'N507B')),
    ('TT607', '600', '607', "57'-5", 310, False, "70'-3", "48'-9", 286.5, {'S': BOX('17-1/2', 36, '1-7/8', '13-3/4', '1-7/8'), 'N': BOX('18-3/4', 36, '2-1/2', '13-1/2', '2-5/8'),
      'tie': TIE('15C40', '1-3/8', 39), 'postS': BOX(20, 36, '1', '18', '1'), 'postN': BOX(20, 36, '1-1/2', '16-3/4', '1-5/8')}, ('TT6162B', 'TT6164B', 'TT6264B', 'S607B', 'N607B')),
    ('PT707', '700', '707', "63'-3", 296, False, "70'-6", "50'-0", 286.5, {'S': BOX('16-1/4', 30, '4', '8-1/4', '4'), 'N': BOX(12, 30, '3', '5-1/2', '3-1/4'),
      'tie': TIE('15C50', '4', 30), 'postS': BOX(20, 30, '3-5/8', '12', '4'), 'postN': BOX(20, 30, '1-13/16', '16', '2')}, ('PT7172B', 'PT7173B', 'PT7273B', 'S707B', 'N707B')),
    ('PT806', '800', '806', "63'-3", 296, False, "70'-6", "50'-0", 286.5, {'S': BOX('16-1/4', 30, '3-7/8', '8-1/4', '4'), 'N': BOX(12, 30, '2-7/8', '5-3/4', '3-1/8'),
      'tie': TIE('15C50', '4', 30), 'postS': BOX(20, 30, '3-1/2', '12-1/2', '3-3/4'), 'postN': BOX(20, 30, '1-13/16', '16-1/4', '1-7/8')}, ('PT8182B', 'PT8183B', 'PT8283B', 'S806B', 'N806B')),
    ('TT907', '900', '907', "58'-5", 310, False, "71'-3", "49'-9", 290, {'S': BOX(17, 36, '2', '13', '2'),   # 3-B1-49 prints W1 13-3/4 with B 17: the box closes only with 13 (ASSUMED)
      'N': BOX('18-1/4', 36, '2-5/8', '12-3/4', '2-3/4'),
      'tie': TIE('15C40', '2-1/4', 39), 'postS': BOX(20, 36, '1', '18', '1'), 'postN': BOX(20, 36, '1-3/8', '16-3/4', '1-5/8')}, ('TT9192B', 'TT9194B', 'TT9294B', 'S907B', 'N907B')),
    ('PT1007', '1000', '1007', "57'-11", 310, False, "71'-6", "50'-3", 290, {'S': BOX('16-1/2', 52, '2-3/8', '12-1/2', '2'), 'N': BOX('18-3/4', 52, '3-1/4', '12-1/4', '3-1/4'),
      'tie': TIE('15C50', '2-1/2', 52), 'postS': BOX(20, 52, '1-3/4', '16', '2'), 'postN': BOX(20, 52, '3-1/2', '12-3/4', '3-5/8')}, ('PT10112B', 'PT10113B', 'PT10203B', 'S1007B', 'N1007B')),
]
CHANNEL = {'15C50': (15, 3.716, 0.650, 0.716), '15C40': (15, 3.520, 0.650, 0.520)}   # d, bf, tf (average), tw: AISC 1966 pp. 1-36 .. 1-37

# ------------------------------------------------------------------ Book 6 (Tower B): interior columns to Floor 1 (lower, upper; base El)
B602 = 243.5   # v2.14.7: base detail 602B, top of the base plate El 243.50 (3-AB2-21, 6-B6-5 .. 8's "274 243" its story line; 243.0 before)
INTERIOR = {'500': ('14WF87', '14WF53', 241), '509': ('14WF87', '14WF53', 241), '1000': ('14WF87', '14WF53', B602),
            '1100': ('14WF103', '14WF61', 241), '1101': ('14WF127', '14WF74', 241), '1102': ('14WF136', '14WF78', 241), '1103': ('14WF136', '14WF78', 241),
            '1104': ('14WF136', '14WF78', 241), '1105': ('14WF136', '14WF78', 241), '1106': ('14WF167', '14WF87', 241), '1107': ('14WF158', '14WF84', 241),
            '1108': ('14WF103', '14WF61', 241), '1109': ('14WF103', '14WF61', 241),
            '1200': ('14WF87', '14WF61', B602), '1201': ('14WF111', '14WF61', B602), '1202': ('14WF158', '14WF78', B602), '1203': ('14WF158', '14WF78', B602),
            '1204': ('14WF158', '14WF78', B602), '1205': ('14WF167', '14WF95', B602), '1206': ('14WF246', '14WF119', B602), '1207': ('14WF314', '14WF119', B602),
            '1208': ('14WF111', '14WF74', B602)}
# Rows 1300 and 1400 exist in Tower B only (the user: Tower 1 had none).  Book 6 pp. 151, 152 (pieces: El from - to, shape; a row
# "1 284" runs 287 - 310, "284 264" 267 - 287, "264 243" 243 - 267, "284 274" 277 - 284 (the column stops at B2), "274 264" 267 - 277):
MORE = {'1300': [(B602, 277, '14WF87'), (277, 310, '14WF61')], '1301': [(B602, 277, '12WF99'), (277, 310, '12WF65')],
        '1308': [(B602, 267, '14WF228'), (267, 287, '14WF228'), (287, 310, '14WF95')],
        '1405': [(B602, 277, '14WF150'), (277, 284, '14WF84')],
        '1406': [(B602, 267, '12WF36'), (267, 277, '14WF150'), (277, 310, '14WF84')],   # 243.5 - 264: type 216, 12WF36 + PL 1-3/16 x 16
        '1407': [(B602, 287, '14WF193'), (287, 310, '14WF84')], '1408': [(B602, 277, '14WF193'), (277, 310, '14WF95')]}
# type 216 (1406B's lowest piece, 3-AB2-6, v2.14.7): the 12WF36's web level on the sheet, the two plates 1-3/16" x 16" across its flanges' tips
COVER = {('1406', B602): (1 + 3 / 16, 16)}
# v2.14.7: the splices of the interior columns, "lower splice det. no." (6-B6-5 .. 8): 101H all, 101J on 500B, 509B, 1000B (14WF53); 3'-0" over the reference floor but 1207B's, 4'-6" (6-B6-7,
# "*"); 102A (3-AB2-3.1) and 216A (3-AB2-7.1) 7 1/2" under El 264, the upper piece on a butt plate 2" and 3 1/2" thick: about 1'-10" square and 1'-4 1/2" (scaled off the sheets).
# 102A draws 1308B's lower piece turned about 17 degrees against the clock seen from above: as its pier among the PATH's tracks (A-P-87, 15.6 degrees), the pier's taken
INT_J = {'500', '509', '1000'}; SPL_1207 = 278.5; SPL_264 = 264 - 7.5 / 12
BUTT = {'1308': ('102A', 2, 22, 22, 3 / 8), '1406': ('216A', 3.5, 16.5, 16.5, 1 / 2)}; ROT_1308 = 15.6
# ------------------------------------------------------------------ the positions (v2.0.20): the ordinate strings of the architectural
# sub-level plans A-B-12 (rev. 13) and A-B-10 (rev. 7), read column by column.  Tower B's intermediate columns are not Tower A's
# pattern.  (long, E): long = the dimension from the north exterior column reference line along the tower's long axis (Tower A's
# x_A = 103.583 - long, world z = CZ - x_A); E = the dimension from the east exterior column reference line (world x = CX + 103.583 - E).
# Readings the user confirmed (v2.0.33, from the sheets): 509 E 143'-7"; 1000 193'-7" n/s, 63'-7" e/w; 1206 E 38'-6"; 1308 E 36'-6";
# 1405 E 9'-8" (was read 9'-6"); 1408 23'-7" n/s, 12'-6" e/w.
POS = {'500': ("193'-7", "143'-7"), '509': ("13'-7", "143'-7"), '1000': ("193'-7", "63'-7"),
       '1100': ("193'-7", "176'-2"), '1101': ("173'-7", "176'-2"), '1102': ("153'-7", "176'-2"), '1103': ("133'-7", "176'-2"),
       '1104': ("113'-7", "176'-2"), '1105': ("93'-7", "179'-0"), '1106': ("73'-7", "179'-0"), '1107': ("43'-7", "179'-0"),
       '1108': ("33'-7", "179'-0"), '1109': ("13'-7", "176'-2"),
       '1200': ("193'-7", "43'-7"), '1201': ("173'-9", "43'-7"), '1202': ("153'-7", "36'-0"), '1203': ("133'-7", "36'-0"),
       '1204': ("113'-7", "36'-0"), '1205': ("93'-7", "36'-0"), '1206': ("77'-6", "38'-6"), '1207': ("44'-6", "47'-0"),
       '1208': ("23'-7", "55'-1"),
       '1300': ("193'-7", "19'-6"), '1301': ("173'-9", "19'-6"), '1308': ("23'-7", "36'-6"),
       '1405': ("93'-7", "9'-8"), '1406': ("77'-6", "9'-6"), '1407': ("44'-6", "12'-6"), '1408': ("23'-7", "12'-6")}
# the user confirmed all six (v2.0.33): 509 E 143'-7"; 1000 193'-7" / 63'-7"; 1206 E 38'-6"; 1308 E 36'-6"; 1405 E 9'-8"; 1408 23'-7" / 12'-6"
UNSURE: set[str] = set()
WF_EXTRA = {   # AISC Manual 6th ed. (1966) p. 1-12 (detailing): d, bf, tf, tw, k
    '14WF193': (15.5, 15.75, 1 + 7 / 16, 0.875, 2 + 1 / 16), '14WF228': (16.0, 15.875, 1 + 11 / 16, 1 + 1 / 16, 2 + 5 / 16),
    '14WF246': (16.25, 16.0, 1 + 13 / 16, 1.125, 2 + 7 / 16), '14WF314': (17.25, 16.25, 2 + 5 / 16, 1 + 7 / 16, 2 + 7 / 8),
    # p. 1-14 (detailing): 12 x 12 and 12 x 6 1/2
    '12WF99': (12.75, 12.25, 15 / 16, 5 / 8, 1.5), '12WF65': (12.125, 12.0, 5 / 8, 3 / 8, 1 + 3 / 16), '12WF36': (12.25, 6.625, 9 / 16, 5 / 16, 15 / 16)}

if __name__ == '__main__':
    acore = {c['id']: c for c in A['core']}; aint = {c['id']: c for c in A['interior']}
    core, notes = [], []
    moved = {t[2]: t for t in TRUSSES}
    for cid, rows in CORE.items():
        ac = acore[cid]; xa, za = ac['x'], ac['z']
        if cid in moved: xa = NREF - dft(moved[cid][3])
        if cid in OVERRIDE: notes.append(f"{cid}B at {OVERRIDE[cid]}\" off the north reference line (3-B3), Tower A's {NREF - xa:.3f}' moved {(NREF - dft(OVERRIDE[cid]) - xa) * 12:+.1f}\""); xa = NREF - dft(OVERRIDE[cid])
        pieces = []
        for key, v in rows.items():
            if cid in ('607', '907'):
                # the truss stayed (the architectural sheets A-B-10 / A-B-12 still show it, v2.0.20): the "permanent" column the
                # schedule gives below the apex (rows "286 242" / "290 242", splice 289 / 293) was never put in.  The truss carries
                # the column above to the posts; the column starts on the apex (Floor 1, El 310), with the upper row's plates
                if key in ('286', '290'): notes.append(f"{cid}B row \"{key} 242\" (3-B1) not built: the truss was never taken out"); continue
                el0, el1 = 310, 313
            else: el0, el1 = ROWS[key]
            if isinstance(v, str): pieces.append({'el0': el0, 'el1': el1, 'shape': v, 'row': key}); continue
            typ, B, D, T1, W1, T2, T3, W3, det = v
            t1, w1, t2 = fr(T1), fr(W1), fr(T2)
            assert abs(w1 + 2 * t2 - B) < 1e-6, (cid, key, v)   # PL1 fits between the PL2s: a check on the reading
            p = {'el0': el0, 'el1': el1, 'type': typ, 'B': B, 'D': D, 'T1': t1, 'W1': w1, 'T2': t2, 'W2': D, 'det': det, 'row': key}
            if T3: p.update({'T3': fr(T3), 'W3': W3, 'n3': 2 if typ == '567' else 1})
            pieces.append(p)
        pieces.sort(key=lambda p: p['el0'])
        x, z = toB(xa, za)
        core.append({'id': cid, 'x': round(x, 4), 'z': round(z, 4), 'xa': xa, 'za': za, 'pieces': pieces})
    # the trusses: in the vertical plane of their row, along Tower A's x (Tower B's z)
    trusses = []
    for (nm, row, col, d, apex, through, dS, dN, tieEl, mem, names) in TRUSSES:
        za = acore[col]['z']
        xs = {'col': NREF - dft(d), 'S': NREF - dft(dS), 'N': NREF - dft(dN)}
        for k, v in mem.items():
            if 'B' in v: assert abs(v['W1'] + 2 * v['T2'] - v['B']) < 1e-6, (nm, k, v)
        trusses.append({'name': nm, 'row': row, 'col': col, 'za': za, 'xa': xs, 'apex': apex, 'through': through, 'tieEl': tieEl,
                        'members': mem, 'names': names, 'channel': CHANNEL[mem['tie']['ch']]})
        notes.append(f"{nm}: {col}B at {d}\" ({xs['col']:.3f}), posts S {dS}\" / N {dN}\", apex El {apex}, tie El {tieEl}" + (' (the column runs through)' if through else ''))
    interior = []
    def pos(cid):
        L, E = POS[cid]; xa = NREF - dft(L)
        return CX + NREF - dft(E), CZ - xa
    for cid, (lo, up, base) in INTERIOR.items():
        x, z = pos(cid); ac = aint[cid]; xo, zo = toB(ac['x'], ac['z'])
        if math.hypot(x - xo, z - zo) > 0.01: notes.append(f"{cid}B: A-B-12 puts it {math.hypot(x - xo, z - zo):.2f}' from Tower A's {cid} turned")
        interior.append({'id': cid, 'x': round(x, 4), 'z': round(z, 4), 'unsure': cid in UNSURE, 'pieces': [{'el0': base, 'el1': 277, 'shape': lo}, {'el0': 277, 'el1': 310, 'shape': up}]})
    for cid, ps in MORE.items():
        x, z = pos(cid)
        pieces = []
        for (e0, e1, sh) in ps:
            p = {'el0': e0, 'el1': e1, 'shape': sh}
            if (cid, e0) in COVER: t, wd = COVER[(cid, e0)]; p['cover'] = {'t': t, 'w': wd, 'type': '216'}
            pieces.append(p)
        interior.append({'id': cid, 'x': round(x, 4), 'z': round(z, 4), 'unsure': cid in UNSURE, 'pieces': pieces})
    for c in interior:
        P, id_ = c['pieces'], c['id']
        if id_ == '1207': P[0]['el1'] = P[1]['el0'] = SPL_1207
        for lo, up in zip(P, P[1:]):
            if id_ in BUTT and up['el0'] == 267:
                d, t, a, b, wl = BUTT[id_]; up['el0'] = SPL_264; lo['el1'] = round(SPL_264 - t / 12, 5); up['det'] = d; up['butt'] = {'t': t, 'a': a, 'b': b, 'weld': wl}
                if id_ == '1308': lo['rot'] = ROT_1308
            else: up['det'] = '101J' if id_ in INT_J else '101H'
    for c in interior:
        if c['unsure']: notes.append(f"{c['id']}B: its position partly ASSUMED (an unclear or missing ordinate string, see the readings)")
    wf = dict(A['wf'])
    for k, v in WF_EXTRA.items(): wf[k] = {'d': v[0], 'bf': v[1], 'tf': v[2], 'tw': v[3], 'k': v[4], 'src': 'AISC Manual 6th ed. (1966) p. 1-12'}
    for c in interior:
        for p in c['pieces']: assert p['shape'] in wf, p['shape']
    json.dump({'source': __doc__.strip().split('\n')[0], 'notes': notes, 'wf': wf, 'core': core, 'trusses': trusses, 'interior': interior},
              open(os.path.join(ROOT, 'data/tower_b/core.json'), 'w'), indent=1)
    print('\n'.join(notes)); print(len(core), 'core columns,', len(interior), 'interior')
