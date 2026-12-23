"""The connection hardware at a framing level (v2.2.2): for every beam end, the Book 6 detail its Book 5 row names (or the standard framed
connection for a kip reaction), built at the end as plates, angles and bolts.  Called by tools/plans/<level>_framing.py with the
resolved members; returns {'parts': [...], 'bolts': [...], 'pipes': [...], 'notes': [...]} for data/tower_a/<level>_framing.json.

Every part is an axis-aligned box (the framing runs along x or z), in world feet / El: {lo, hi, g, src, tag}.  Bolts: {ax (0 x, 1 El,
2 z), p (the two other coordinates), c0 (the head's bearing face), c1 (the nut's), d (inches), flat (the world axis the hex flats
face), g, src}; bolts on one line whose grips touch are merged into one (a girder's web carrying an end from each side).

Sources (the user's Book 6, WTCI-000020 / 21 / 22-L; Book 20 WTCI-000040-L):
  111 (6-AB2-13 .. 13.2): 111A stiffened seat (PL P 5 x 5/8, PL Q 7 x 5/8, B 0'-10", top L4 x 3 x 5/16 x 0'-6"); 111H seat L8 x 4 x 1
      x 0'-5" (8B / 8WF17-20 / 12B; 0'-8" 8WF24-28, 10 / 12 / 14WF, 16WF36-50), top L5 x 3 1/2 x 5/16 x 0'-5 1/2", 4 + 2 - 3/4" A325
  260 (6-AB1-65 .. 65.3): 260A / B stiffened (P 5 x 3/8, Q 3/8, S L4 x 3 x 5/16, A 1'-0" / 0'-9", 4 - 3/4"); 260C seat L8 x 6 x 1 x 0'-6",
      top L4 x 3 x 5/16, 4 + 2 - 3/4"
  283 (6-AB1-90.6): 283I seat L7 x 4 x 7/8 x 0'-6", top L4 x 3 1/2 x 5/16 x 0'-5 1/2"; 283J one L8 x 4 x 1 (0'-6" / 7" / 9" for 8 / 10
      / 12" beams) welded to the column, 4 - 1 1/8" A325 through the web
  238 (6-AB1-45 / 45.1): 238A / B ST5WF27 under PL Q 3/8, A 0'-10", B 0'-6 1/2", top L5 x 3 x 5/16; 4 + 2 - 3/4"
  350 (6-AB1-157.1 / .2 / .3): the beam beside the column: L7 x 4 x 1/2 x 0'-9" (Q / R) welded to the column, 3 - 3/4" through the web;
      the web splice PL P 3/8, 3 - 3/4" each side (K); 350A's angles R 4 x 3 1/2 x 5/16 x 0'-8 1/2" for the beam framing in (5893)
  353 (6-AB1-160 / 160.1): 353A P 5 x 1/2, Q 8 x 3/8, A 1'-1", B 9", S L4 x 4 x 5/16 x 0'-4 1/2", 4 - 3/4"
  753 / 755 / 756 (6-AB1-251, 253, 254): 753 seat L8 x 8 x 3/4 x 0'-8", 4 - 3/4"; 755 PL P 7/8 to the column, 4 - 1" (3" x 3");
      756A P 1/2, Q 1/2, A 0'-10", B 0'-5 1/2", 4 - 3/4"
  170 (6-AB2-73): a shear PL P on the girder's web, bolts K @ 3"; 503 / 504 / 507 / 508 (6-AB2-153 .. 156): the deeper beam on the
      post's cap, 2 - 3/4" (here the cap's 4, 552), the other beam on one L4 x 4 x 7/16 (503A 3 - 1", 503B 2 - 7/8" @ 3"); 507 PL 1/2 on
      the post, 4 - 3/4"; 508 the hanger's PL 3/4 on the top flange, 4 - 7/8" A325 3 1/2" each way of the pipe, the beam 4 3/4" past it
  457A (6-AB2-108): the beam on the beam: 4 - 3/4", stiffeners P / Q 3/8 both sides of both webs
  513A (6-AB2-160): PL 5/8 on the girder, 2 - 7/8" A325 @ 5"; 524A - 529A (6-AB2-169 .. 174): PL 3/8 on the pipe, 7/8" A325 @ 4"
      (526A / 527A); 524A / 525A PL 1/2, 3 - 3/4" @ 4"; 528A 2L4 x 3 1/2 x 5/16, 2 - 3/4", PL 6 x 1/2 x 0'-8" seat on PL 6 x 1/2 x
      0'-9", top L4 x 3 1/2 x 5/16 x 0'-6"; 529A L6 x 4 x 3/4 x 0'-9" (L6 x 4 x 5/8 x 0'-8") seat, top L4 x 3 1/2 x 5/16 x 0'-7 1/2"
      (0'-5"), 2 - 3/4"
  213B / 217A (6-AB1-20.2 / 24.1): seat L8 x 4 x 1 x 0'-8", top L4 x 4 x 1/4 x 0'-4", 4 + 2 - 3/4"; the beam framing in: 26.5K
  kip reactions (Book 20 general note 5, 20-AB-0.1): standard AISC framed connections (the 1966 Manual's tables), at least two 3/4"
      A325 (friction): 2L4 x 3 1/2 x 5/16, two rows @ 3" (0'-5 1/2") where the beam takes them, three where it is deep enough and
      the reaction asks it
Read after the user's v2.2.2 answers (the same books): 105A / H (6-AB2-7.3: seat L7 x 4 x 7/8 x 0'-6", top L4 x 4 x 5/16), 106C (6-AB2-8.3:
seat L7 x 4 x 7/8 x 0'-6", top L4 x 4 x 5/16 x 0'-4"), 343A (6-AB1-150: seat PL 1/2 on PL 1/2 1'-0" deep, top L6 x 4 x 3/8 x 0'-6", 3 - 3/4"
bottom), 283G / H (6-AB1-90.4 / 90.5: P 5 x 7/16, Q 3/4, A 0'-9", top L4 x 3 1/2 x 5/16 x 0'-5 1/2"), 220A (6-AB1-27 / 27.1: P, Q, R 3/8,
PL S 3 x 5/16 x 0'-7", A 1'-0", 4 - 3/4" M), 6-AB1-1 (general notes: the standard top clip, 5/16" min., 3" min. on the column, 2 - 3/4").
"""
import math

IN = 1 / 12
# heavy hex structural bolts (A325; the 1966 Manual): diameter -> (head / nut across flats, head height, nut height), inches
HEX = {0.625: (1.0625, 25 / 64, 39 / 64), 1.25: (2.0, 25 / 32, 1 + 7 / 32), 0.75: (1.25, 15 / 32, 47 / 64), 0.875: (1.4375, 35 / 64, 55 / 64), 1.0: (1.625, 39 / 64, 63 / 64), 1.125: (1.8125, 11 / 16, 1 + 7 / 64)}
class Near:
    """what lies near a place in plan, by 2 ft cells (v2.13.2: Floor 9 has too many bolts to hold each against every plate); near() gives the numbers in the order they were put in, so a search ends where a whole one would"""
    C = 2.
    def __init__(s, boxes=()):
        s.g = {}; s.n = 0
        for b in boxes: s.add(*b)
    def _cells(s, x0, z0, x1, z1): f = lambda v: int(v // s.C); return ((i, j) for i in range(f(x0), f(x1) + 1) for j in range(f(z0), f(z1) + 1))
    def add(s, x0, z0, x1, z1):
        for c in s._cells(x0, z0, x1, z1): s.g.setdefault(c, []).append(s.n)
        s.n += 1
    def near(s, x0, z0, x1, z1, m=0.): return sorted({k for c in s._cells(x0 - m, z0 - m, x1 + m, z1 + m) for k in s.g.get(c, ())})
def plan_of(b):
    """a bolt's extent in plan"""
    lo, hi = sorted((b['c0'], b['c1'])); return (lo, b['p'][1], hi, b['p'][1]) if b['ax'] == 0 else (b['p'][0], lo, b['p'][0], hi) if b['ax'] == 2 else (b['p'][0], b['p'][1], b['p'][0], b['p'][1])
def gage(bf_in):
    """the usual gage across a flange (inches)"""
    return 2.25 if bf_in < 4.5 else 2.75 if bf_in < 5.5 else 3.5 if bf_in < 6.8 else 4.0 if bf_in < 8.2 else 5.5

SEAT_L = {   # unstiffened seats: outstanding leg h, leg on the column v, t, length (or by shape), top angle (v, h, t, length), bolts in the seat
    '111H': dict(h=8, v=4, t=1, L=None, top=(5, 3.5, 5 / 16, 5.5), nb=4, src='6-AB2-13.2 detail 111H: seat L8 x 4 x 1 (0\'-5" / 0\'-8" by the beam), top L5 x 3 1/2 x 5/16 x 0\'-5 1/2", 4 + 2 - 3/4" A325'),
    '260C': dict(h=8, v=6, t=1, L=6, top=(4, 3, 5 / 16, 5.5), nb=4, src='6-AB1-65.3 detail 260C: seat L8 x 6 x 1 x 0\'-6" (the 8" leg out), top L4 x 3 x 5/16 (its length ASSUMED 5 1/2"), 4 + 2 - 3/4" A325'),
    '283I': dict(h=7, v=4, t=7 / 8, L=6, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-90.6 detail 283I (v2.6.4: the seat 7/8", read again at 400 dpi; built 3/8" before): seat L7 x 4 x 7/8 x 0\'-6", top L4 x 3 1/2 x 5/16 x 0\'-5 1/2", 4 + 2 - 3/4" A325'),
    '105H': dict(h=7, v=4, t=7 / 8, L=6, top=(4, 4, 5 / 16, 5.5), nb=4, src='6-AB2-7.3 detail 105 A / H: seat L7 x 4 x 7/8 x 0\'-6" welded 1/2 to the column, 4 - 3/4" (3" / 3"), top L4 x 4 x 5/16 (its length per 6-AB1-1, 5 1/2"), 2 - 3/4"'),
    '106C': dict(h=7, v=4, t=7 / 8, L=6, top=(4, 4, 5 / 16, 4), nb=4, src='6-AB2-8.3 detail 106C: seat L7 x 4 x 7/8 x 0\'-6" welded 3/8 to the column, 4 - 3/4", top L4 x 4 x 5/16 x 0\'-4", 2 - 3/4"'),
    '753': dict(h=8, v=8, t=0.75, L=8, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-251 detail 753: seat L8 x 8 x 3/4 x 0\'-8", 4 - 3/4"; the top clip per 6-AB1-1 note 6 (5/16" min., leg on the column 3" min., 2 - 3/4", 1/4 weld): L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '217A': dict(h=8, v=4, t=1, L=8, top=(4, 4, 0.25, 4), nb=4, src='6-AB1-24.1 detail 217A: seat L8 x 4 x 1 x 0\'-8", top L4 x 4 x 1/4 x 0\'-4", 4 + 2 - 3/4"'),
    '213B': dict(h=8, v=4, t=1, L=8, top=(4, 4, 0.25, 4), nb=4, src='6-AB1-20.2 detail 213B: seat L8 x 4 x 1 x 0\'-8", top L4 x 4 x 1/4 x 0\'-4", 4 - 3/4" A325'),
    '758': dict(h=4, v=6, t=0.75, L=6, top=(4, 3.5, 5 / 16, 5.5), nb=2, src='6-AB1-255 detail 758: seat L6 x 4 x 3/4 x 0\'-6" (the 6" leg on the column), 2 - 3/4" (slotted in it); the top clip per 6-AB1-1 (ASSUMED L4 x 3 1/2 x 5/16 x 0\'-5 1/2")'),
    '529A': dict(h=4, v=6, t=0.75, L=9, top=(4, 3.5, 5 / 16, 7.5), nb=2, src='6-AB2-174 detail 529A: seat L6 x 4 x 3/4 x 0\'-9" (the 6" leg on the column), top L4 x 3 1/2 x 5/16 x 0\'-7 1/2", 2 - 3/4" A325'),
    '529A/B': dict(h=4, v=6, t=5 / 8, L=8, top=(4, 3.5, 5 / 16, 5), nb=2, src='6-AB2-174 detail 529A (section b-b, the 8B): seat L6 x 4 x 5/8 x 0\'-8", top L4 x 3 1/2 x 5/16 x 0\'-5", 2 - 3/4" A325'),
}
STIFF = {    # stiffened seats: stiffener P (out Pa, t tp), seat Q (across Qw (None: the flange + 1"), along Qa, t tq), height A under the beam
    '111A': dict(Pa=5, tp=5 / 8, Qw='edge', Qa=7, tq=5 / 8, A=10, top=(4, 3, 5 / 16, 6), nb=4, src='6-AB2-13 / 13.1 detail 111A (v2.4.1, read again at 200 dpi): PL P 5 x 5/8 (5" out, B 0\'-10" deep), PL Q 7 x 5/8 (7" out from the face; across, C "the minimum required for bolt edge distance": the gage + 2 x 1 1/4"), 4 - 3/4" A325 in two rows 3" apart, top clip S L4 x 3 x 5/16 x 0\'-6" with 2 - 3/4"'),
    '343A': dict(Pa=4, tp=0.5, Qw=None, Qa=6, tq=0.5, A=12, top=(6, 4, 3 / 8, 6), nb=3, src='6-AB1-150 detail 343A: seat PL 1/2 on a PL 1/2 stiffener 1\'-0" deep (4" out), 3 - 3/4" bottom, top L6 x 4 x 3/8 x 0\'-6", 2 - 3/4"; the beam\'s flange cut 5" by the column ("cut not chip")'),
    '283H': dict(Pa=5, tp=7 / 16, Qw=None, Qa=6, tq=0.75, A=9, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-90.4 / 90.5 detail 283H: PL P 5 x 7/16, PL Q 3/4, A 0\'-9", 4 - 3/4" A325 @ 3", top L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '260A': dict(Pa=5, tp=3 / 8, Qw=None, Qa=7.5, tq=3 / 8, A=12, C=4, top=(4, 3, 5 / 16, 5.5), nb=4, src='6-AB1-65 / 65.1 detail 260A (v2.4.1, all views read): PL P 5 x 3/8 (A 1\'-0" deep), PL Q 3/8 tapered in plan from C 0\'-4" past the beam\'s centre line on the column\'s side at the face to the flange\'s edge past the bolts, 4 - 3/4" K @ 3" (the first row 3" off the face), top angle S L4 x 3 x 5/16 (its length per 6-AB1-1, 5 1/2") with 2 - 3/4"'),
    '260B': dict(Pa=5, tp=3 / 8, Qw=None, Qa=7.5, tq=3 / 8, A=9, C=4, top=(4, 3, 5 / 16, 5.5), nb=4, src='6-AB1-65 / 65.1 detail 260B (v2.4.1, all views read): PL P 5 x 3/8 (A 0\'-9" deep), PL Q 3/8 tapered in plan from C 0\'-4" past the beam\'s centre line on the column\'s side at the face to the flange\'s edge past the bolts, 4 - 3/4" K @ 3" (the first row 3" off the face), top angle S L4 x 3 x 5/16 (its length per 6-AB1-1, 5 1/2") with 2 - 3/4"'),
    '353A': dict(Pa=5, tp=0.5, Qw=8, Qa=9, tq=3 / 8, A=13, top=(4, 4, 5 / 16, 4.5), nb=4, src='6-AB1-160 / 160.1 detail 353A: PL P 5 x 1/2, PL Q 8 x 3/8, A 1\'-1", B 9", top L4 x 4 x 5/16 x 0\'-4 1/2", 4 + 2 - 3/4" A325'),
    # v2.5.4 (B3): 6-AB1-248 (WTCI-21 p230) 750A / B and 6-AB1-249 (p231) 751A / B: the wall column's stiffened seat, P (stiffener) and Q
    # (seat) welded C.P. to the column, A deep, B out, bolts K through Q and the flange @ 3"; top clip L with a shim, slotted holes
    # v2.5.5 (B3 2695 at 704): 6-AB1-164 / 164.1 (WTCI-21 p93 / 94) detail 357A: the beam into a wide-flange column's flange face, its
    # centre line off the column's ("cut not chip top & bottom flange if beam interferes with column"); P 7 1/2 x 1/2, Q 7 1/2 x 1/2, A 1'-0",
    # angle S (top) L4 x 4 x 1/4 x 0'-6", K 3 - 7/8" (A325) @ 3" in the bottom flange; welds 1 C.P., 3 1/2, 4 1/4
    '357A': dict(Pa=7.5, tp=0.5, Qw=7.5, Qa=7.5, tq=0.5, A=12, top=(4, 4, 0.25, 6), nb=3, db=0.875, src='6-AB1-164 / 164.1 detail 357A: P 7 1/2" x 1/2", Q 7 1/2" x 1/2", A 1\'-0", angle S L4 x 4 x 1/4 x 0\'-6" on the top flange, K 3 - 7/8" A325 @ 3" through Q and the bottom flange'),
    # v2.5.6 (B3): 6-AB2-13 / 13.1 (WTCI-22 p32 / 33) 111B / C / D: P (stiffener) and Q (seat) welded C.P., Q across "the minimum
    # required for bolt edge distance"; 111C / D: PL R on the top flange in place of the clip, bolts K @ 3" each flange
    '111B': dict(Pa=6, tp=0.75, Qw='edge', Qa=7, tq=0.75, A=14, top=(4, 3, 5 / 16, 6), nb=4, src='6-AB2-13.1 detail 111B: P 6" x 3/4", Q 7" x 3/4", B 1\'-2", top clip S L4 x 3 x 5/16 x 0\'-6", 4 + 2 - 3/4" A325'),
    '111C': dict(Pa=6, tp=5 / 8, Qw='edge', Qa=18, tq=5 / 8, A=12, top=None, nb=5, db=1.125, R=(18, 5 / 8, 5, 1.125), src='6-AB2-13.1 detail 111C: P 6" x 5/8", Q 18" x 5/8", R 18" x 5/8" (top, shimmed), B 1\'-0", K 10 - 1 1/8" A325 @ 3" (5 each flange)'),
    '111D': dict(Pa=6, tp=1.0, Qw='edge', Qa=24, tq=1.5, A=16, top=None, nb=7, db=1.125, R=(24, 1.5, 7, 1.125), src='6-AB2-13.1 detail 111D: P 6" x 1", Q 24" x 1 1/2", R 24" x 1 1/2" (top), B 1\'-4", K 14 - 1 1/8" A490 @ 3" (7 each flange)'),
    # 6-AB1-90 – 90.5 (WTCI-20 p217 – 222) 283A – H: the beam into the box column's face, P under Q, R or angle S on top; Q's length not
    # scheduled: 1" past P (as 283H, v2.2)
    '283A': dict(Pa=5, tp=7 / 16, Qw=None, Qa=6, tq=7 / 16, A=9, top=None, nb=2, R=(6, 7 / 16, 2, 0.75), src='6-AB1-90 / 90.5 detail 283A: P 5" x 7/16, Q 7/16, R 7/16 (top, shimmed), A 0\'-9", K 4 - 3/4" A325 @ 3" (2 each flange)'),
    '283B': dict(Pa=7, tp=7 / 16, Qw=None, Qa=8, tq=7 / 16, A=18, top=None, nb=2, R=(8, 7 / 16, 2, 0.75), src='6-AB1-90 / 90.5 detail 283B: P 7" x 7/16, Q 7/16, R 7/16 (top), A 1\'-6", K 4 - 3/4" A325 (2 each flange)'),
    '283C': dict(Pa=11, tp=0.75, Qw=None, Qa=11, tq=0.75, A=16.5, top=(4, 3.5, 5 / 16, 5.5), nb=6, db=1.125, src='6-AB1-90.1 / 90.5 detail 283C: P 11" x 3/4", Q 11" x 3/4", A 1\'-4 1/2", K 6 - 1 1/8" A325 @ 3" in the bottom flange, angle S L4 x 3 1/2 x 5/16 x 0\'-5 1/2" with 2 - 3/4"'),
    '283D': dict(Pa=4.5, tp=7 / 16, Qw=None, Qa=5.5, tq=0.5, A=12, top=None, nb=2, twinP=True, R=(5.5, 0.5, 2, 1.0), src='6-AB1-90.2 / 90.5 detail 283D: two P 4 1/2" x 7/16 under Q 1/2, R 1/2 (top), A 1\'-0", K 4 - 3/4" (bottom), L 4 - 1" (top) @ 3"'),
    '283E': dict(Pa=4.5, tp=7 / 16, Qw=None, Qa=5.5, tq=0.5, A=12, top=None, nb=2, twinP=True, R=(5.5, 0.5, 2, 1.0), src='6-AB1-90.2 / 90.5 detail 283E (as 283D): two P 4 1/2" x 7/16 under Q 1/2, R 1/2, A 1\'-0", K 4 - 3/4", L 4 - 1"'),
    '283F': dict(Pa=5, tp=7 / 16, Qw=None, Qa=6, tq=11 / 16, A=9, top=(4, 3.5, 5 / 16, 5.5), nb=4, twinP=True, src='6-AB1-90.3 / 90.5 detail 283F: two P 5" x 7/16 under Q 11/16, A 0\'-9", K 4 - 3/4" and L 4 - 3/4" A325 in the bottom flange, angle S L4 x 3 1/2 x 5/16 (0\'-5 1/2") with 2 - 3/4"'),
    # 6-AB1-160 / 160.1 (WTCI-21 p86 / 87) 353B – G: as 353A
    '353B': dict(Pa=5, tp=5 / 8, Qw=9, Qa=9, tq=7 / 8, A=13, top=(4, 4, 5 / 16, 4.5), nb=4, db=1.125, src='6-AB1-160 / 160.1 detail 353B: P 5 x 5/8, Q 9 x 7/8, A 1\'-1", B 9", top L4 x 4 x 5/16 x 0\'-4 1/2", L 4 - 1 1/8" A325 + 2 - 3/4"'),
    '353C': dict(Pa=9.5, tp=7 / 8, Qw=8.5, Qa=9.5, tq=7 / 8, A=20, top=(4, 4, 5 / 16, 4), nb=4, db=0.875, src='6-AB1-160 / 160.1 detail 353C: P 9 1/2 x 7/8, Q 8 1/2 x 7/8, A 1\'-8", B 9 1/2", top L4 x 4 x 5/16 x 0\'-4", L 4 - 7/8" A325 + 2 - 3/4"'),
    '353E': dict(Pa=5, tp=0.5, Qw=8, Qa=9, tq=3 / 8, A=13, top=(4, 4, 5 / 16, 4.5), nb=4, src='6-AB1-160 / 160.1 detail 353E: P 5 x 1/2, Q 8 x 3/8, A 1\'-1", B 9", top L4 x 4 x 5/16 x 0\'-4 1/2", L 4 - 3/4" A325 + 2 - 3/4"'),
    '353F': dict(Pa=5, tp=5 / 8, Qw=8.5, Qa=9, tq=3 / 8, A=13, top=(4, 4, 5 / 16, 4.5), nb=4, db=0.875, src='6-AB1-160 / 160.1 detail 353F: P 5 x 5/8, Q 8 1/2 x 3/8, A 1\'-1", B 9", top L4 x 4 x 5/16 x 0\'-4 1/2", L 4 - 7/8" A325 + 2 - 3/4"'),
    '353G': dict(Pa=11.5, tp=5 / 8, Qw=8, Qa=11.5, tq=3 / 8, A=22, top=(4, 4, 5 / 16, 4.5), nb=4, src='6-AB1-160 / 160.1 detail 353G: P 11 1/2 x 5/8, Q 8 x 3/8, A 1\'-10", B 11 1/2", top L4 x 4 x 5/16 x 0\'-4 1/2", L 4 - 3/4" A325 + 2 - 3/4"'),
    # 6-AB1-155 / 155.1 / 156 / 156.1 (WTCI-21 p71 – 75) 348A / B, 349A: the beam framing into the box column across the line its two
    # neighbours butt beside it on: its seat P / Q, angle U on top (348A: PL S 9 x 1/2 on top), bolts M (bottom), K (top)
    '349A': dict(Pa=8, tp=0.75, Qw=None, Qa=8, tq=0.75, A=13, top=(4, 4, 5 / 16, 5), nb=6, src='6-AB1-156 / 156.1 detail 349A (the beam into the column): P 8 x 3/4, Q 8 x 3/4, A 1\'-1", angle U L4 x 4 x 5/16 x 0\'-5" on top, M 6 - 3/4" A325 @ 3" in the bottom flange'),
    '348A': dict(Pa=7, tp=0.75, Qw=None, Qa=9, tq=0.5, A=13, top=None, nb=6, db=1.0, R=(9, 0.5, 6, 1.0), src='6-AB1-155 / 155.1 detail 348A (the beam into the column): P 7 x 3/4, Q 9 x 1/2, S 9 x 1/2 (top), A 1\'-1", K 6 - 1" A325 (top), M 6 - 1" A325 (bottom)'),
    '348B': dict(Pa=8, tp=0.75, Qw=None, Qa=8, tq=0.75, A=13, top=(4, 4, 5 / 16, 5), nb=4, src='6-AB1-155 / 155.1 detail 348B (the beam into the column): P 8 x 3/4, Q 8 x 3/4, A 1\'-1", angle U L4 x 4 x 5/16 x 0\'-5", M 4 - 3/4" A325'),
    # 6-AB1-94 – 94.3 (WTCI-20 p236 – 239) 287A – D, the girder's end on the column (section a-a): PL Q under the bottom flange on PL P
    # (A deep), C.P. to the column; 287A / B: angle T on the top flange (shimmed), 287C / D: PL R; bolts L (bottom), F (top).  Q / R are
    # drawn wider (a trapezoid out under the two beams' flanges, bolts G / H there): their outline is not dimensioned, so Q / R are built
    # the girder's flange wide; the web plates S (2 PL 1'-9" / 1'-6") not built
    '287A': dict(Pa=7.5, tp=15 / 16, Qw=None, Qa=8.5, tq=15 / 16, A=15, top=(4, 4, 0.25, 8), nb=4, src='6-AB1-94 / 94.1 detail 287A: P 7 1/2 x 15/16, Q 7 1/2 x 15/16, A 1\'-3", angle T L4 x 4 x 1/4 x 0\'-8", L 4 - 3/4" A325 @ 3" in the bottom flange'),
    '287B': dict(Pa=7, tp=11 / 16, Qw=None, Qa=8, tq=0.75, A=15, top=(4, 4, 0.25, 6), nb=4, src='6-AB1-94 / 94.1 detail 287B: P 7 x 11/16, Q 8 x 3/4, A 1\'-3", angle T L4 x 4 x 1/4 x 0\'-6", L 4 - 3/4" A325 in the bottom flange'),
    '287C': dict(Pa=8, tp=7 / 8, Qw=None, Qa=9, tq=7 / 8, A=15, top=None, nb=4, db=1.125, R=(9, 5 / 8, 4, 1.125), src='6-AB1-94.2 / 94.3 detail 287C: P 8 x 7/8, Q 7/8, R 5/8 (top, shimmed), A 1\'-3", F 4 - 1 1/8" A325 (top), L 4 - 1 1/8" A325 @ 3 1/2" (bottom)'),
    '287D': dict(Pa=7, tp=0.5, Qw=None, Qa=9.5, tq=0.5, A=15, top=None, nb=6, db=1.125, R=(9.5, 0.5, 6, 1.125), src='6-AB1-94.2 / 94.3 detail 287D: P 7 x 1/2, Q 1/2, R 1/2 (top), A 1\'-3", F 6 - 1 1/8" A325 @ 3" (top), L 6 - 1 1/8" A325 @ 3" (bottom)'),
    # 6-AB1-29 / 29.1 (WTCI-20 p88 / 89) 222A / B, the girder's end on the column (section a-a): PL R on the top flange (A along, wide
    # across the two beams beside: bolts M through the girder's flange, K / L through theirs), PL S under the bottom flange, PL T a
    # stiffener under S (D / E 10"); C (10") read as T's depth (ASSUMED); S's length not given: E + 1" (ASSUMED)
    '222A': dict(Pa=10, tp=0.5, Qw=6.5, Qa=11, tq=5 / 8, A=10, top=None, nb=4, db=1.0, R=(12.75, 5 / 8, 3, 1.0, 13.5), src='6-AB1-29 / 29.1 detail 222A: R 13 1/2 x 5/8 (A 1\'-0 3/4"), S 6 1/2 x 5/8, T 15 x 1/2 (D / E 10"), M 3 - 1" A325 @ 3" (top), P 4 - 1" A325 @ 3" (bottom)'),
    '222B': dict(Pa=10, tp=0.5, Qw=7, Qa=11, tq=5 / 8, A=10, top=None, nb=4, db=1.0, R=(9.75, 5 / 8, 3, 0.875, 14.5), src='6-AB1-29 / 29.1 detail 222B: R 14 1/2 x 5/8 (A 0\'-9 3/4"), S 7 x 5/8, T 15 x 1/2 (D 7 1/2", E 10"), M 3 - 7/8" A325 @ 3" (top), Q 4 - 1" A325 (bottom)'),
    # 6-AB1-13 / 13.1 (WTCI-20 p48 / 47) 208A: the girder's end on the column, PL R 17 x 1 1/4 x 3'-4" across the top flanges of the
    # girder and the two beams beside it, PL Q (as R) under, PL P 7 x 1 1/4 (B 1'-4"); Q built the girder's flange wide (the beams' bottoms
    # are lower / higher than the girder's: their fills not drawn), R across (centred, ASSUMED); M 4 - 1 1/8" through the girder's flanges
    '208A': dict(Pa=7, tp=1.25, Qw=None, Qa=17, tq=1.25, A=16, top=None, nb=4, db=1.125, R=(17, 1.25, 4, 1.125, 40), src='6-AB1-13 / 13.1 detail 208A: P 7 x 1 1/4, Q / R 17 x 1 1/4 x 3\'-4", B 1\'-4", M 4 - 1 1/8" A325 each flange'),
    # 6-AB1-114 / 114.1 (WTCI-20 p275 / 276) 307A: the beam on the column's face, PL Q 3/4 on PL P 3/4 (A 1'-0"), PL R 5/16 on the top
    # flange welded to the column (no bolts scheduled through it), K 4 - 3/4" A325 @ 3" in the bottom flange symmetrical on the column's
    # centre line; P's / Q's / R's plan sizes not scheduled: P 6" and Q 7" along (ASSUMED, as 111B)
    # v2.5.7: 6-AB1-141 / 141.1 334A / B, the north-south beam onto the corner column's face: PL Q 3/4 under it on two PL P 6 x 1/2 (B
    # 0'-2" in, A 1'-0" deep), PL Q 3/4 on top, K @ 3" c-c each flange (334A 4 - 1", 334B 2 - 3/4"); Q's length along not given: 8" (ASSUMED)
    '334A': dict(Pa=6, tp=0.5, Qw=None, Qa=8, tq=0.75, A=12, top=None, nb=4, db=1.0, twinP=True, R=(8, 0.75, 4, 1.0), src='6-AB1-141 / 141.1 detail 334A: P 6 x 1/2 (two), Q 3/4 top and bottom, A 1\'-0", B 0\'-2", K 4 - 1" A325 @ 3" each flange'),
    '334B': dict(Pa=6, tp=0.5, Qw=None, Qa=8, tq=0.75, A=12, top=None, nb=2, db=0.75, twinP=True, R=(8, 0.75, 2, 0.75), src='6-AB1-141 / 141.1 detail 334B: P 6 x 1/2 (two), Q 3/4 top and bottom, A 1\'-0", B 0\'-2", K 2 - 3/4" A325 each flange'),
    # v2.5.7: 220A / B on a column's face (2661 / 2667 at 505 / 1005, 2722 at 906: too wide to pass beside, or centred on the column): 220's
    # plates as drawn in its section b-b (PL Q on PL P, A deep, PL R on top shimmed, C.P. to the column, M 4 - 3/4" through Q); P / Q / R
    # 6" / 7" along (ASSUMED)
    '220A': dict(Pa=6, tp=3 / 8, Qw=None, Qa=7, tq=3 / 8, A=12, top=None, nb=4, R=(7, 3 / 8, 0, 0.75), src='6-AB1-27 / 27.1 detail 220A on the face: P / Q / R 3/8, A 1\'-0", M 4 - 3/4" A325 (the plates 6" / 7" along, ASSUMED)'),
    '307A': dict(Pa=6, tp=0.75, Qw=None, Qa=7, tq=0.75, A=12, top=None, nb=4, R=(7, 5 / 16, 0, 0.75), src='6-AB1-114 / 114.1 detail 307A: P 3/4, Q 3/4, R 5/16 (top), A 1\'-0", K 4 - 3/4" A325 @ 3" (bottom flange)'),
    '750A': dict(Pa=6, tp=0.5, Qw=None, Qa=6, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.75, src='6-AB1-248 detail 750A: P 1/2, Q 1/2, A 0\'-10", B 0\'-6", K 4 - 3/4" (2 through Q and the flange 3" off the face, 2 in the top clip); top clip L (slotted, shimmed; its size per 6-AB1-1 L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '750B': dict(Pa=6, tp=0.5, Qw=None, Qa=6, tq=0.5, A=12, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.875, src='6-AB1-248 detail 750B: P 1/2, Q 1/2, A 1\'-0", B 0\'-6", K 4 - 7/8" (2 in the seat, 2 in the top clip); top clip L (slotted, shimmed; L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '751A': dict(Pa=4.5, tp=0.5, Qw=None, Qa=4.5, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.875, src='6-AB1-249 detail 751A: P 1/2, Q 1/2, A 0\'-10", B 0\'-4 1/2", K 4 - 7/8" (2 through Q and the flange, 3" apart, 2 in the top clip); top clip L with a shim (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '751B': dict(Pa=4.5, tp=0.5, Qw=None, Qa=4.5, tq=0.5, A=12, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=1.125, src='6-AB1-249 detail 751B: P 1/2, Q 1/2, A 1\'-0", B 0\'-4 1/2", K 4 - 1 1/8" (2 through Q and the flange, 3" apart, 2 in the top clip); top clip L with a shim (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '756A': dict(Pa=5.5, tp=0.5, Qw=None, Qa=5.5, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-254 detail 756A: PL P 1/2, PL Q 1/2, A 0\'-10", B 0\'-5 1/2", 4 - 3/4" (slotted in Q); top clip L ASSUMED L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '756B': dict(Pa=5.5, tp=0.625, Qw=None, Qa=5.5, tq=0.625, A=13, top=(4, 3.5, 5 / 16, 5.5), nb=4, db=1.125, src='6-AB1-254 detail 756B: PL P 5/8, PL Q 5/8, A 1\'-1", B 0\'-5 1/2", K 4 - 1 1/8" @ 3" (slotted in Q); top clip L ASSUMED L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '283L': dict(Pa=6.5, tp=9 / 16, Qw=None, Qa=7.5, tq=9 / 16, A=12, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-90.1 / 90.7 detail 283L: PL P 6 1/2 x 9/16, PL Q 9/16, A 1\'-0", K 4 - 3/4" @ 3" in the bottom flange, top L4 x 3 1/2 x 5/16 x 0\'-5 1/2", 2 - 3/4"'),
    '528A': dict(Pa=6, tp=0.5, Qw=6, Qa=8, tq=0.5, A=9.5, top=(4, 3.5, 5 / 16, 6), nb=2, src='6-AB2-173 detail 528A: seat PL 6 x 1/2 x 0\'-8" on PL 6 x 1/2 x 0\'-9", top L4 x 3 1/2 x 5/16 x 0\'-6", 2 - 3/4" A325'),
    '238A': dict(tee=(10.03, 0.615, 5.0, 0.37), Qw=None, Qa=6.5, tq=3 / 8, A=10, B=6.5, top=(5, 3, 5 / 16, 5.5), nb=4, src='6-AB1-45 / 45.1 detail 238A: ST5WF27 under PL Q 3/8, A 0\'-10", B 0\'-6 1/2", top L5 x 3 x 5/16 (length ASSUMED 5 1/2"), 4 + 2 - 3/4"'),
    # v2.8.2 (B1): 238C, no dimension B (Q the flange wide); Q's length out as the tee's stem (ASSUMED)
    '238C': dict(tee=(12.32, 1.106, 6.56, .71), Qw=None, Qa=7.5, tq=1., A=16, B=6.66, top=(5, 3, 5 / 16, 5.5), nb=4, src='6-AB1-45 / 45.1 detail 238C: ST6WF60 under PL Q 1, A 1\'-4", top L5 x 3 x 5/16 (length ASSUMED 5 1/2"), 4 + 2 - 3/4"'),
    '238B': dict(tee=(10.03, 0.615, 5.0, 0.37), Qw=None, Qa=6.5, tq=3 / 8, A=10, B=6.5, top=(5, 3, 5 / 16, 5.5), nb=4, src='6-AB1-45 / 45.1 detail 238B: ST5WF27 under PL Q 3/8, A 0\'-10", B 0\'-6 1/2", top L5 x 3 x 5/16 (length ASSUMED 5 1/2"), 4 + 2 - 3/4"'),
}
KIPS = ('17.4K', '26.5K', '27.0K', '18.0K', '30K', '17.7K', '29.7K', '31.9K', '47.1K', '54.1K', '60.0K', '70.0K', '70.7K', '28.4K', '28.9K')
# v2.5.4 (B3): the kip reactions as the 1966 Manual's Table I (framed beam connections, bolted) gives them: rows of bolts, bolt
# diameter, angle thickness.  26.5K = 2 rows 3/4" A325 friction (13.25 k a bolt in double shear), 47.1K = 2 rows 1", 54.1K = 3 rows
# 7/8"; 17.4K / 17.7K the 2-row 3/4" connection held by the web's bearing (72.8 k/in x 0.24"); 29.7K / 31.9K 3 rows 3/4" (bearing on the
# web); 60.0K / 70.0K 3 rows 1" (70.7 k); the angle 5/16 for 3/4" bolts, 3/8 for 7/8", 7/16 for 1" (Table I-A's t, ASSUMED)
KIPN = {'17.4K': (2, 0.75, 5 / 16), '26.5K': (2, 0.75, 5 / 16), '27.0K': (2, 0.75, 5 / 16), '18.0K': (2, 0.75, 5 / 16), '30K': (2, 0.75, 5 / 16),
        '17.7K': (2, 0.75, 5 / 16), '29.7K': (3, 0.75, 5 / 16), '31.9K': (3, 0.75, 5 / 16), '47.1K': (2, 1.0, 7 / 16), '54.1K': (3, 0.875, 3 / 8),
        '60.0K': (3, 1.0, 7 / 16), '70.0K': (3, 1.0, 7 / 16), '70.7K': (3, 1.0, 7 / 16), '28.4K': (2, 0.875, 3 / 8), '28.9K': (2, 0.875, 3 / 8)}
def kip_name(det):
    n, db, t = KIPN[det]; ds = {0.75: '3/4', 0.875: '7/8', 1.0: '1'}[db]; ts = {5 / 16: '5/16', 3 / 8: '3/8', 7 / 16: '7/16'}[t]
    return f'the standard framed connection for {det} (the 1966 Manual\'s Table I: {n} rows of {ds}" A325 @ 3", 2L4 x 3 1/2 x {ts}; Book 20 note 5)'
# 101B / 101D (6-AB2-2.1, WTCI-22 p5: the beam into a wide-flange column's web) and 102B (6-AB2-3.1, p8: into its flange): a stiffened
# seat, PL (the stiffener) 4" out (101D 6"), A deep by the beam, the seat PL the same thickness across the flange, 2 - 3/4" bolts top and
# bottom (the top clip per 6-AB1-1); the welds 5/16 (C.P. to the column)
# v2.5.6: 6-AB2-123 / 123.1 (WTCI-22 p132 / 133) 472A – G: 2L8 x 8 x 1/2 x 0'-6" on the web, bolts K all rows (A – E 7/8", G 1"), two lines on
# each 8" leg; 472F (the type 445 end of 2691, 5-AB2-33): 2L4 x 3 1/2 x 3/8 x 0'-5 1/2", 2 - 7/8" each leg; the 1/2" PL on top and 472F's
# 2 - 7/8" through the top not built (their place not dimensioned)
BIG472 = {k: (2, 0.5, 8, 8, 1.0 if k in ('472G', '472L') else 0.875, 6, 2, f'6-AB2-123{".1" if k == "472L" else ""} detail {k}: 2L8 x 8 x 1/2 x 0\'-6", bolts K {"1" if k in ("472G", "472L") else "7/8"}" all rows (2 lines on each leg)')
          for k in ('472A', '472B', '472C', '472D', '472E', '472G', '472L')}
BIG472['472F'] = (2, 3 / 8, 4, 3.5, 0.875, 5.5, 1, '6-AB2-123 detail 472F: 2L4 x 3 1/2 x 3/8 x 0\'-5 1/2" (the beam\'s type 445 end, Book 5), 2 - 7/8" each leg')
ANG287 = {'287A': (3, 1.0, 7 / 16), '287B': (3, 1.0, 7 / 16), '287C': (3, 1.0, 7 / 16), '287D': (3, 0.75, 5 / 16),
          '287F': (3, 0.75, 5 / 16), '208E': (3, 0.75, 5 / 16), '222A': (3, 1.0, 7 / 16), '222B': (3, 0.875, 3 / 8), '208A': (3, 0.875, 3 / 8)}
ANG287_TXT = {'222A': '6-AB1-29 / 29.1 detail 222A (section b-b): angles U 2L4 x 4 x 7/16 x 0\'-9", bolts N / O 3 - 1" A325 @ 3"',
              '222B': '6-AB1-29 / 29.1 detail 222B (section b-b): angles U 2L4 x 4 x 3/8 x 0\'-9", bolts N 3 - 7/8" / O 3 - 3/4" A325 @ 3" (built 7/8")',
              '287F': '6-AB1-94.2 / 94.3 detail 287F: angles Q 4L4 x 3 1/2 x 5/16 x 0\'-8 1/2", K 3 - 3/4" @ 3" each leg',
              '208E': '6-AB1-13.2 / 13.1 detail 208E (section a-a): angles T 2L4 x 3 1/2 x 5/16 x 0\'-8 1/2", J 3 - 3/4" @ 3" each leg',
              '208A': '6-AB1-13 / 13.1 detail 208A (section a-a): angles T 2L3 1/2 x 3 1/2 x 3/8 x 0\'-8 1/2", bolts J 3 - 7/8" A325 @ 3" each leg (the beam\'s flange bolts K / L through Q / R not built)'}
TXT370 = {k: f'6-AB1-177 / 177.1 detail {k}: {v}, angles P / Q 6 x 4 x 5/16 x 0\'-6" on top at both ends of the column, 2 - 3/4" each; the seat at the end of the column the beam comes from (v2.6.4)'
          for k, v in {'370A': 'R 1/2, S 3/8, A 0\'-10", K 4 - 7/8"', '370C': 'R 5/8, S 5/8, A 1\'-0", K 4 - 7/8"', '370D': 'R 5/8, S 5/8, A 1\'-0", K 4 - 3/4"',
                       '370F': 'R / S 3/4 and U / V 3/4 (a seat at each end), A 1\'-4", K / M 4 - 3/4"'}.items()}
PLANX = {'310A': (2, 0.75), '235A': (2, 0.75), '235B': (2, 0.75)}      # v2.5.8: back-to-back on 2721 / 2722's webs (one row plan)
WIDE_SEATS = ('287A', '287B', '287C', '287D', '222A', '222B', '208A')
ANG34 = {'349A': (3, 0.75, '6-AB1-156 / 156.1 detail 349A (a beam butting beside the column): 2 angles T L4 x 4 x 3/8 x 0\'-9", L 3 - 3/4" A325 through the web'),
         '348A': (3, 0.875, '6-AB1-155 / 155.1 detail 348A (a beam butting beside the column): 2 angles T L4 x 4 x 3/8 x 0\'-9", L 3 - 7/8" A325 through the web'),
         '348B': (3, 0.875, '6-AB1-155 / 155.1 detail 348B (a beam butting beside the column): 2 angles T L4 x 4 x 3/8 x 0\'-9", L 3 - 7/8" A325 through the web')}
def sched101(det, shape):
    d_ = int(shape.split('WF')[0]) if 'WF' in shape else 12; w_ = float(shape.split('WF')[1]) if 'WF' in shape else 30
    if det == '101D': t, A = 5 / 8, 16
    elif d_ <= 10: t, A = (0.5, 6) if w_ <= 72 else (5 / 8, 9)
    elif w_ <= 50: t, A = 0.5, 8
    elif w_ <= 72: t, A = 0.5, 10
    elif w_ <= 106: t, A = 5 / 8, 14
    else: t, A = 0.75, 18
    out = 6 if det == '101D' else 4
    sht = {'101B': '6-AB2-2.1 detail 101B (into the column\'s web)', '101D': '6-AB2-2.1 detail 101D', '102B': '6-AB2-3.1 detail 102B (into the column\'s flange)'}[det]
    ts = {0.5: '1/2', 5 / 8: '5/8', 0.75: '3/4'}[t]
    return dict(Pa=out, tp=t, Qw=None, Qa=out, tq=t, A=A, top=(4, 3.5, 5 / 16, 5.5), nb=2,
                src=f'{sht}: stiffener PL {ts} {out}" out, A {A // 12}\'-{A % 12}" for the {shape}, the seat PL {ts} under the flange, 2 - 3/4" bolts top and bottom; top clip per 6-AB1-1 (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)')
SIDE = {     # the beam beside the column: the plate / angle on the web, welded to the column's face (t, bolts, pitch, d)
    '350A': dict(ell=True, t=0.5, n=3, p=3, d=0.75, src='6-AB1-157.3 detail 350A: L7 x 4 x 1/2 x 0\'-9" (Q), its 7" leg across the end of the column\'s side plate, welded 3/8 to it, its 4" leg on the web away from the column, 3 - 3/4" A325 @ 3" (L) through the web'),
    '350B': dict(ell=True, t=0.5, n=3, p=3, d=0.75, src='6-AB1-157.1 detail 350B: L7 x 4 x 1/2 x 0\'-9" (Q / R), its 7" leg across the end of the column\'s side plate, welded 3/8 to it, its 4" leg on the web away from the column, 3 - 3/4" @ 3" (L / M) through the web'),
    '524A': dict(tee=True, t=0.5, n=3, p=4, d=0.75, src='6-AB2-169 detail 524A: PL 1/2 on the column flange\'s outer face, welded 5/16 to it, PL 1/2 across its end on the web, 3 - 3/4" A325 @ 4" in each of two lines 2 1/4" each side (the end plate 7 1/2" wide: scaled)'),
    '525A': dict(tee=True, t=0.5, n=3, p=4, d=0.75, src='6-AB2-170 detail 525A: PL 1/2 on the column flange\'s outer face, welded 5/16 to it, PL 1/2 across its end on the web, 3 - 3/4" A325 @ 4" in each of two lines 2 1/4" each side (the end plate 7 1/2" wide: scaled)'),
    '528A': dict(tee=True, t=0.5, n=3, p=4, d=0.875, src='6-AB2-173 detail 528A: PL 1/2 on the column flange\'s outer face, welded 5/16 to it, PL 1/2 across its end on the web, 3 - 7/8" A325 @ 4" in each of two lines 2 1/4" each side (the end plate 7 1/2" wide: scaled)'),
    '513A': dict(tee=True, t=5 / 8, n=2, p=5, d=0.875, src='6-AB2-160 detail 513A: PL 5/8 on the outer face of column 509\'s flange, welded 5/16 to it, PL 1/2 across its end on the web, 2 - 7/8" A325 @ 5" in each of two lines 2 1/4" each side (the end plate 7 1/2" wide: scaled)'),
    '220B': dict(seat=True, tp=3 / 8, tq=3 / 8, tr=3 / 8, A=19, bar=(3, 5 / 16, 7), src='6-AB1-27 / 27.1 detail 220B: as 220A (P / Q / R 3/8, S 3 x 5/16 x 0\'-7", M 4 - 3/4" A325), A 1\'-7"'),
    '307A': dict(seat=True, tp=0.75, tq=0.75, tr=5 / 16, A=12, bar=None, src='6-AB1-114 / 114.1 (WTCI-20 p275 / 276) detail 307A: the beam passing the column\'s face, its end beyond ("end of beam where discontinuous"): PL Q 3/4 on PL P 3/4 (A 1\'-0"), PL R 5/16 on top, C.P. to the column, K 4 - 3/4" A325 @ 3" symmetrical on the column\'s centre line (Q / R the column\'s width along: their sizes not scheduled; angles V not built: the beam\'s end meets 2707\'s splice, not the face)'),
    '310A': dict(src='6-AB1-117 / 117.1 (WTCI-20 p284 / 285) detail 310A: the beam passing the column\'s face on PL S 12 1/2 x 3/4 x 1\'-2" (C.P. to the column) over two PL T 12 1/2 x 5/8 (A 1\'-0", C 8" between them), P 6 - 3/4" A325 @ 3" in the bottom flange; PL P 8 x 3/4 x 1\'-2" (D 8") on the top flange at the face, shimmed; the beam framing in: angles V 2L4 x 3 1/2 x 5/16 x 0\'-8 1/2", K 2 - 3/4" (its web), L 2 - 3/4" (this web), PL R 1/2 (the plan\'s trapezoid, from past the passing beam\'s web over this flange), M 4 - 7/8" @ 3" in one row on the passing beam\'s gauge line, N 4 - 7/8" in this flange (PL Q / U 4 x 1/2 x 0\'-8" not built: their place not clear)'),
    '338C': dict(seat=True, tp=0.75, tq=1.0, tr=0, A=12, bar=None, bolts2=((-3.0, 0.0, 3.0), 1.0), top_angle=(4, 3, 5 / 16, 6, 0.75, 2),
                 src='6-AB1-145 / 145.1 / 145.2 (WTCI-21 p54 – 56) detail 338C: the beam passing the box\'s face to its far side, PL Q 1" under the bottom flange the column\'s width along, PL P 3/4 stiffeners A 1\'-0" deep (under the side plates, as 220A), K 6 - 1" A325 @ 3" c-c symmetrical on the column\'s centre line (3 on each gauge line); on top L4 x 3 x 5/16 welded to the face, shimmed, 2 - 3/4" (its length not given: 0\'-6", ASSUMED; the bolts on the flange, 3" from the beam\'s centre line as drawn where the leg reaches)'),
    '364A': dict(stub=True, ang_of=None, src='6-AB1-171 / 171.1 detail 364A: Pc 14WF61 welded to the column, angle P 6 x 6 x 3/8 x 0\'-8 1/2" (L 6 - 7/8" in the web) / Q 6 x 4 x 7/16 x 0\'-8 1/2" (K 3 - 1"), M 6 - 7/8" through the piece\'s web'),
    '364B': dict(stub=True, ang_of=None, topPL=True, src='6-AB1-171 / 171.1 detail 364B: Pc 14WF61 welded to the column, angles P / Q 6 x 6 x 3/8 x 0\'-8 1/2" (K / L 6 - 7/8" in the webs), M 6 - 7/8" through the piece\'s web, PL R 3/4 on the top flanges, N 2 - 7/8"'),
    '329A': dict(seat=True, tp=7 / 8, tq=1.25, tr=1.25, A=12, bar=(3, 5 / 16, 7), top_bolts=True, src='6-AB1-136 / 136.1 (WTCI-21 p30 / 31) detail 329A: the beam passing the box\'s face, on past it both ways, on PL Q 1 1/4 (the column\'s width along), PL P 7/8 stiffeners A 1\'-0" deep under the side plates, PL R 1 1/4 on the top flange, PL S 3 x 5/16 on R (0\'-7" long, as 220A: ASSUMED), K 4 - 3/4" A325 @ 3" symmetrical on the centre line in each flange, on the gauge line away from the column'),
    '445A': dict(splice_only=True, src='6-AB2-92 detail 445A: the splice to the neighbour butting at the column (see SPLICE)'),
    '220A': dict(seat=True, tp=3 / 8, tq=3 / 8, tr=3 / 8, A=12, bar=(3, 5 / 16, 7), src='6-AB1-27 / 27.1 detail 220A (v2.4.1, all views read): the beam passing the box\'s face on PL Q 3/8 the column\'s width along (plan b-b), PL P 3/8 stiffeners A 1\'-0" deep under each side plate, 4 - 3/4" A325 (M) @ 3" symmetrical on the centre line; PL R 3/8 on the top flange the column\'s width along, C.P. to the column, PL S 3 x 5/16 x 0\'-7" on it'),
}
SPLICE = {   # the web splice of two beams butting at a column's centre line beside it
    '436A': dict(t=3 / 8, n=2, p=3, d=0.75, both=True, L=6.0, H=5.5, ab=1.75, src='6-AB2-90 / 90.1 (WTCI-22 p100 / 101) detail 436A: PL P 5 1/2 x 3/8 x 0\'-6" each side of the web, K 2 - 3/4" A325 @ 3" each side of the joint, 1 3/4" off it (the joint\'s 1/2" gap not built: the ends meet)'),
    '445A': dict(t=0.5, n=3, p=3, d=1.0, both=True, flange=(3, 0.75, 26, 3, 1.125), src='6-AB2-92 (WTCI-22 p105) detail 445A: PL 7 x 1/2 x 0\'-9" each side of the web, 3 - 1" bolts each side @ 3"; PL 3 x 3/4 x 2\'-2" top and bottom on each gauge line (over the top flanges, under the bottom ones, as drawn), 6 - 1 1/8" bolts top and bottom each side of the butt (3 on each line, 2 1/2" off the butt then @ 3", ASSUMED)'),
    '350A': dict(t=3 / 8, n=3, p=3, d=0.75, src='6-AB1-157.2 / .3 detail 350A: web splice PL P 3/8, 3 - 3/4" A325 @ 3" each side (K)'),
    '350B': dict(t=3 / 8, n=3, p=3, d=0.75, src='6-AB1-157.1 / .2 detail 350B: web splice PL P 3/8, 3 - 3/4" A325 @ 3" each side (K)'),
    '524A': None, '525A': None,          # (v2.8.8: the sheets draw none, 6-AB2-169 / 170: each beam's own plate from the column carries it)
}
TAB = {      # a shear plate welded to the support, bolted through the web: t, bolts, pitch, d, distance of the bolt line from the support
    '526A': dict(t=3 / 8, n=2, p=4, d=0.875, a=2.5, src='6-AB2-171 detail 526A: PL 3/8 welded 1/4 to the pipe both sides, 7/8" A325 @ 4"'),
    '527A': dict(t=3 / 8, n=2, p=4, d=0.875, a=2.5, src='6-AB2-172 detail 527A: PL 3/8 welded 1/4 to the pipe both sides, 7/8" A325 @ 4"'),
    '525A': dict(t=0.5, n=2, p=3, d=0.75, a=2.5, src='6-AB2-170 detail 525A at the pipe: PL 1/2, 2 - 3/4" A325 (ASSUMED as section b-b)'),
    '513A': dict(t=5 / 8, n=2, p=5, d=0.875, a=2.5, src='6-AB2-160 detail 513A: PL 5/8 welded 5/16 to the girder, 2 - 7/8" A325 @ 5"'),
    '170G': dict(t=3 / 8, n=2, p=3, d=0.75, a=1.75, cols=2, src='6-AB2-73 / 73.2 detail 170G: PL P 3/8 welded 1/4 to the girder\'s web, 4 - 3/4" bolts K @ 3" (two rows of two), the beam coped'),
    '528A-col': dict(t=0.5, n=3, p=4, d=0.875, a=2.5, src='6-AB2-173 detail 528A: PL 1/2 welded to the column, 3 - 7/8" A325 @ 4" through the web'),
    # v2.5.4 (B3): 6-AB1-250 (WTCI-21 p233) 752A / B: PL P 3/4 welded C.P. to the wall column, bolts K in two lines 3" apart (1 1/2" off
    # the face, 1 1/2" edge), slotted in P; 6-AB1-257 (p240) 761B: a piece of 12I50 welded to the column, 6 - 1 1/8" through its web
    '752A': dict(t=0.75, n=2, p=3, d=1.0, a=1.5, cols=2, src='6-AB1-250 detail 752A: PL P 3/4 welded C.P. to the column, K 4 - 1" (two lines 3" apart, 1 1/2" off the face), slotted holes in P'),
    '752B': dict(t=0.75, n=3, p=3.375, d=1.125, a=1.5, cols=2, src='6-AB1-250 detail 752B: PL P 3/4 welded C.P. to the column, K 6 - 1 1/8" (two lines 3" apart, 1 1/2" off the face), slotted holes in P'),
    '761B': dict(t=0.687, n=3, p=3.375, d=1.125, a=1.5, cols=2, src='6-AB1-257 detail 761B: a piece of 12I50 welded 3/8 to the column, K 6 - 1 1/8" through its web (slotted); built as its web (0.687"), the piece\'s flanges not built (ASSUMED)'),
    '757A': dict(t=0.75, n=2, p=3, d=1.0, a=2.0, cols=2, src='6-AB1-250 detail 757A: PL P 3/4 welded C.P. to the column, K 4 - 1" (two lines 3" apart, 1 1/2" in from the beam\'s end), slotted holes in P'),
    '757B': dict(t=0.75, n=3, p=3.375, d=1.125, a=2.0, cols=2, src='6-AB1-250 detail 757B: PL P 3/4 welded C.P. to the column, K 6 - 1 1/8" (two lines 3" apart, 1 1/2" in from the beam\'s end), slotted holes in P'),
    '755': dict(t=7 / 8, n=2, p=3, d=1.0, a=1.5, cols=2, src='6-AB1-253 detail 755 (v2.4.1): PL P 7/8 welded C.P. to the column, 6" out (1 1/2" + 3" + 1 1/2"), 4 - 1" bolts K 3" x 3" (slotted in P)'),
}


# v2.8.5 (the bolt check, tools/plans/bolt_check.ts): how near a bolt may stand to its angle's end and toe (inches), 364B's second line from its first, and a
# skewed beam's angles bent to lie along its web, their bolts square to it.  Set on B1 in v2.8.5, on every level since v2.8.8 (the user; to then .7, .75, 3.0 and no bent angles on B2, B3, B5)
FINE = dict(end=1.0, toe=1.0, g364=2.5, skew=True)

def fills(members, parts, bolts, sh, axis):
    """v2.8.5 (B1), every level since v2.8.8: a seat or a flange splice level with the deeper of two beams leaves the shallower one's flange over 1/16" off it: a fill between them, as wide
    as they lap.  Under a bottom flange; over a top one; on a bottom one's inside (445A's and 401B's strips, one fill each).  Returns the fills, to be added to the level's parts"""
    low, top, ins = [], [], []
    for m in members:
        if not m.get('shape') or m.get('kind') == 'box' or m['shape'].startswith('BX'): continue
        S_ = sh(m['shape']); ax_ = axis(m); lat_ = m['a'][1 - ax_]; ends = sorted((m['a'][ax_], m['b'][ax_])); B_ = m['top'] - S_['d']
        if abs(m['b'][1 - ax_] - lat_) > .01: continue
        ea_, eb_ = (m['ends'].get('a') or {}), (m['ends'].get('b') or {}); lo_, hi_ = (ea_, eb_) if m['a'][ax_] <= m['b'][ax_] else (eb_, ea_)
        f0, f1 = (lat_ - S_['bf'] / 2, lat_ + S_['bf'] / 2) if S_.get('kind') != 'chan' and m.get('kind') != 'chan' else (lat_, lat_)
        def plan(k): u0, u1 = ends[0] + (lo_.get(k) or 0), ends[1] - (hi_.get(k) or 0); return (u0, u1, f0, f1) if ax_ == 0 else (f0, f1, u0, u1)          # (the flange as it is cut back at its ends)
        low.append((m, B_, plan('bf'))); top.append((m, m['top'], plan('tf'))); ins.append((m, B_ + S_['tf'], plan('bf')))
    out, seen = [], {}
    def lay(ps, e_, m, F_, r, up, one):
        """ps: the plates whose face e_ looks at the flange's face F_ (up: from below), r the flange in plan"""
        gap = F_ - e_ if up else e_ - F_
        if not IN / 16 < gap < 1.5 * IN: return
        own = [b for b in bolts if b['ax'] == 1 and min(b['c0'], b['c1']) < min(e_, F_) + .001 and max(b['c0'], b['c1']) > min(e_, F_) + .003 and any(p['lo'][0] < b['p'][0] < p['hi'][0] and p['lo'][2] < b['p'][1] < p['hi'][2] for p in ps)]
        laps = []
        for p in ps:
            x0, x1, z0, z1 = max(r[0], p['lo'][0]), min(r[1], p['hi'][0]), max(r[2], p['lo'][2]), min(r[3], p['hi'][2])
            if x1 - x0 > .1 * IN and z1 - z0 > .1 * IN: laps.append((x0, z0, x1, z1))
        if laps and one: laps = [tuple(f([v[k] for v in laps]) for k, f in enumerate((min, min, max, max)))]          # (a seat built in pieces: one fill over them)
        for x0, z0, x1, z1 in laps:
            E0 = min(e_, F_)
            if any(q['tag'].endswith(':fill') and abs(q['lo'][1] - E0) < .1 * IN and min(q['hi'][0], x1) - max(q['lo'][0], x0) > 1e-3 and min(q['hi'][2], z1) - max(q['lo'][2], z0) > 1e-3 for q in parts + (out if not one else [])): continue          # (its detail lays its own)
            E1 = max(e_, F_)
            for q in ps[:1] and [q for q in parts if not any(q is t for t in ps) and 'poly' not in q and q['lo'][1] < E1 - .002 and q['hi'][1] > E0 + .002]:          # (329A's PL R under 445A's strip: the fill beside it only)
                if min(q['hi'][0], x1) - max(q['lo'][0], x0) < 1e-3 or min(q['hi'][2], z1) - max(q['lo'][2], z0) < 1e-3: continue
                cut = [(q['hi'][0], z0, x1, z1), (x0, z0, q['lo'][0], z1), (x0, q['hi'][2], x1, z1), (x0, z0, x1, q['lo'][2])]
                x0, z0, x1, z1 = max(cut, key=lambda t: max(0, t[2] - t[0]) * max(0, t[3] - t[1]))
            if not any(x0 < b['p'][0] < x1 and z0 < b['p'][1] < z1 for b in own): continue
            out.append(dict(lo=[round(x0, 5), round(E0, 5), round(z0, 5)], hi=[round(x1, 5), round(max(e_, F_), 5), round(z1, 5)], g=ps[0]['g'], tag=ps[0]['tag'].rsplit(':', 1)[0] + ':fill',
                            src=ps[0]['src'] + (f"; a fill {gap / IN:.2f}\" under {m['no']}'s flange (the plate stands level under the deeper beam beside it; ASSUMED)" if up else f"; a fill {gap / IN:.2f}\" between it and {m['no']}'s flange (the plate lies level on the higher one beside it; ASSUMED)")))
    for p in parts:
        if p['tag'].endswith((':seatPL', ':flangePL')): seen.setdefault((p['g'], p['hi'][1]), []).append(p)
    for (_, e_), ps in seen.items():
        strips = all(min(p['hi'][0] - p['lo'][0], p['hi'][2] - p['lo'][2]) < .3 for p in ps)          # (445A's 3" plates: a fill to each)
        for m, F_, r in low: lay(ps, e_, m, F_, r, True, not strips)
    for p in parts:
        if p['tag'].endswith((':topPL', ':flangePL')) and 'poly' not in p:
            for m, F_, r in top + ins: lay([p], p['lo'][1], m, F_, r, False, False)
    return out
def build(members, posts, sh, axis, CB, col_face, extra=None):
    parts, bolts, pipes, notes = [], [], [], []
    skewb = []                      # bolts square to a skewed web: set for it, outside the passes for the square ones
    by_no = {}
    for i, m in enumerate(members): by_no.setdefault(m['no'], []).append(i)

    class Fr:
        """an end's frame: a = distance from the support face back into the beam (>= 0 toward the beam), s = across (+ = +world lateral),
        e = El.  ax: the beam's world axis (0 x, 1 z); sg: +1 when the support lies toward +ax"""
        def __init__(s, ax, sg, F, lat, g):
            s.ax, s.sg, s.F, s.lat, s.g = ax, sg, F, lat, g
        def w(s, a, sv):
            along, lat = s.F - s.sg * a, s.lat + sv
            return (along, lat) if s.ax == 0 else (lat, along)
        def box(s, a0, a1, s0, s1, e0, e1, src, tag):
            if a1 - a0 < 1e-5 or s1 - s0 < 1e-5 or e1 - e0 < 1e-5: return
            p, q = s.w(a0 * IN, s0 * IN), s.w(a1 * IN, s1 * IN)
            parts.append(dict(lo=[round(min(p[0], q[0]), 5), round(e0, 5), round(min(p[1], q[1]), 5)],
                              hi=[round(max(p[0], q[0]), 5), round(e1, 5), round(max(p[1], q[1]), 5)], g=s.g, src=src, tag=tag))
        def poly(s, pts, e0, e1, src, tag):
            """a flat plate of its own outline, pts (a, s) in inches, laid level between e0 and e1 (a tapered plate, 260A / 260B)"""
            w_ = [s.w(a * IN, v * IN) for a, v in pts]
            xs, zs = [q[0] for q in w_], [q[1] for q in w_]
            parts.append(dict(lo=[round(min(xs), 5), round(e0, 5), round(min(zs), 5)], hi=[round(max(xs), 5), round(e1, 5), round(max(zs), 5)],
                              poly=[[round(q[0], 5), round(q[1], 5)] for q in w_], g=s.g, src=src, tag=tag))
        def skew_bolt(s, a, ls, e, c0, c1, d, src):
            """a bolt square to a skewed web: the web's middle runs s = ls * a; c0 / c1 the head's / nut's faces off it, square to it (inches).  Kept as the bolt square to
            the frame through that point with `rot` = [the point along its axis, the turn about the vertical, radians]"""
            x, z = s.w(a * IN, ls * a * IN); ax = 2 if s.ax == 0 else 0; c = z if ax == 2 else x; sl = -ls * s.sg          # (the web's slope, across / along, in the world)
            skewb.append(dict(ax=ax, p=[round(x, 5), round(e, 5)] if ax == 2 else [round(e, 5), round(z, 5)], c0=round(c + c0 * IN, 5), c1=round(c + c1 * IN, 5), d=d, flat='y', g=s.g, src=src,
                              rot=[round(c, 5), round(math.atan(sl), 6)]))
        def bolt(s, a, sv, e, along, c0, c1, d, src, flat=None):
            """a bolt at (a, s) inches / El e, its axis along 'a' | 's' | 'e'; c0 / c1: the head's / the nut's bearing faces in that
            coordinate (a, s: inches; e: El).  p: the two other world coordinates in axis order (x, El, z)"""
            if along == 'e':
                x, z = s.w(a * IN, sv * IN); ax, p, w0, w1 = 1, [x, z], c0, c1
                fl = flat or ('z' if s.ax == 0 else 'x')     # the flats face across the beam (clear of the web's fillets)
            elif along == 's':
                ax = 2 if s.ax == 0 else 0
                x0, z0 = s.w(a * IN, c0 * IN); x1, z1 = s.w(a * IN, c1 * IN)
                if ax == 2: p, w0, w1 = [x0, e], z0, z1
                else: p, w0, w1 = [e, z0], x0, x1
                fl = flat or 'y'
            else:
                ax = 0 if s.ax == 0 else 2
                x0, z0 = s.w(c0 * IN, sv * IN); x1, z1 = s.w(c1 * IN, sv * IN)
                if ax == 0: p, w0, w1 = [e, z0], x0, x1
                else: p, w0, w1 = [x0, e], z0, z1
                fl = flat or 'y'
            bolts.append(dict(ax=ax, p=[round(v, 5) for v in p], c0=round(w0, 5), c1=round(w1, 5), d=d, flat=fl, g=s.g, src=src))

    def frame(i, end):
        m = members[i]; ax = axis(m); q = m['b' if end == 'a' else 'a']
        sg = 1 if m[end][ax] > q[ax] else -1
        return Fr(ax, sg, m[end][ax], m[end][1 - ax], f'm{i}{end}')

    def dims(m):
        S = sh(m['shape']); return S['d'] / IN, S['bf'] / IN, S['tf'] / IN, S['tw'] / IN
    K = extra['k']      # k (inches) by shape

    def rows(n, p, e_mid):
        return [e_mid + (k - (n - 1) / 2) * p * IN for k in range(n)]

    def web_zone(m, end):
        """the El band on the web clear of the fillets and any cope: (lo, hi)"""
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; k = K.get(m['shape'], tf + 0.5) * IN
        e = m['ends'].get(end, {})
        lo, hi = B + max(k, e.get('cope_bot', 0) or 0), T - max(k, e.get('cope_top', 0) or 0)
        return lo, hi

    # ---------------------------------------------------------------- recipes
    def span_of(L, wmax, need):
        """a seat / angle L wide on the column's face: centred on the beam, else slid along the face to stay on it (s0, s1 inches)"""
        lo, hi = wmax
        s0, s1 = max(-L / 2, lo), min(L / 2, hi)
        if s1 - s0 < need:
            s0, s1 = (hi - L, hi) if hi < L / 2 else (lo, lo + L)
            s0, s1 = max(s0, lo), min(s1, hi)
        return s0, s1
    def top_angle(fr, m, spec, src, tag, wmax=(-99, 99), room=None):
        v, h, t, L = spec; d, bf, tf, tw = dims(m); T = m['top']
        # v2.4.4 (the bare-steel audit): the leg up the column stays under the slab's top, 4" over the beam (6-AB2-13.2's elevation draws
        # it short, welded 1/4 to the column, the bolts in the leg on the flange): the shorter leg up, the longer on the flange
        if v > 4 and h < v: v, h = h, v
        s0, s1 = span_of(L, wmax, 3.5)
        if room and room[0] <= -L / 2 and L / 2 <= room[1] and min(L / 2, wmax[1]) - max(-L / 2, wmax[0]) >= L / 2:
            s0, s1 = -L / 2, L / 2                      # v2.9.5: like the seat under it (v2.4.8): whole and centred past the face's end; cut there it had room for one of its two bolts
        fr.box(0, h, s0, s1, T, T + t * IN, src, tag + ':top')
        fr.box(0, t, s0, s1, T + t * IN, T + v * IN, src, tag + ':top')
        g = gage(bf)
        def place(fe):
            """the clip's two bolts across the flange, at least fe from its ends"""
            ss = (-g / 2, g / 2)
            if all(s0 + fe - 0.1 <= sv <= s1 - fe + 0.1 and abs(sv) <= bf / 2 - 0.5 for sv in ss): return ss
            # v2.6.4: a clip shorter than the flange's own gage (5 1/2" on a 10" or 12" flange), or slid along the face past the beam's
            # centre, had been left with one bolt or none: its 2 bolts go where the clip lies on the flange, clear of the web and the clip's ends
            wc = tw / 2 + max(0.9, K.get(m['shape'], tf + 0.5) - tf + 0.65); fb = fe if bf / 2 - fe >= wc else 0.7
            lo_, hi_ = max(s0 + fe, -bf / 2 + fb), min(s1 - fe, bf / 2 - fb)
            neg, pos = (lo_, min(hi_, -wc)), (max(lo_, wc), hi_)
            if neg[1] >= neg[0] and pos[1] >= pos[0]: return (-min(g / 2, -neg[0]), min(g / 2, pos[1]))
            r_ = neg if neg[1] - neg[0] > pos[1] - pos[0] else pos; c_, w_ = (r_[0] + r_[1]) / 2, r_[1] - r_[0]
            return () if w_ < 0 else (c_ - min(w_, 3) / 2, c_ + min(w_, 3) / 2) if w_ >= 2.0 else (c_,)
        # (v2.8.8) a 4" - 5 1/2" clip on a wide web's fillet has no 1" to give at both ends: the most that leaves it its two bolts
        ss = place(FINE['end'])
        for fe in (.95, .9, .85, .8, .75, .7):
            if len(ss) == 2: break
            q_ = place(fe); ss = q_ if len(q_) > len(ss) else ss
        for sv in ss:
            fr.bolt(h - 1.75 if h >= 3.5 else h / 2 + t / 2, sv, None, 'e', T + t * IN, T - tf * IN, 0.75, src)

    def seat_bolts(fr, m, along_len, nb, c0, src, a0=0.0, s0=-99, s1=99, db=0.75, top=None, avoid=()):
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN; g = gage(bf)
        nr = (nb + 1) // 2
        if nb >= 5:      # v2.5.6: 111C / D, 348A, 349A: ceil(nb / 2) rows @ 3" from 3" off the face, or centred on a shorter seat
            rws = [a0 + 3.0 * (k + 1) for k in range(nr)] if along_len >= 3 * nr + 1.5 else [a0 + along_len / 2 + 3.0 * (k - (nr - 1) / 2) for k in range(nr)]
        else:
            rws = [a0 + 3.0, a0 + 6.0] if (nb >= 3 and along_len >= 7) else [a0 + 2.5, a0 + 5.5] if (nb >= 3 and along_len >= 6.75) else \
                [a0 + along_len / 2 - 1.5, a0 + along_len / 2 + 1.5] if nb >= 3 else [a0 + (2.5 if along_len >= 4 else along_len / 2 + 0.25)]
        # (v2.5.4: a seat shorter than the two rows 3" apart from 2 1/2" (751A / B's 4 1/2"): the rows @ 3" centred on it)
        # v2.5.6 (222 / 287 / 208: a beam framing into the girder's web over the seat): a row on that beam's web and angles moves past them
        for lo_, hi_ in avoid:
            rws = [(hi_ if hi_ <= a0 + along_len - 1.25 else lo_) if lo_ < a < hi_ else a for a in rws]
        for k, a in enumerate(rws):
            for sv in (-g / 2, g / 2):
                if nb % 2 == 1 and k == len(rws) - 1 and sv < 0: continue      # an odd count: the last row one bolt
                if s0 + 0.6 <= sv <= s1 - 0.6:
                    if top: fr.bolt(a, sv, None, 'e', top, m['top'] - tf * IN, db, src)
                    else: fr.bolt(a, sv, None, 'e', c0, B + tf * IN, db, src)

    def seat_angle(fr, m, sp, src, tag, wmax=(-99, 99), wface=None):
        d, bf, tf, tw = dims(m); B = min(m['top'] - d * IN, sp.get('Blow', 9e9))
        L = sp['L'] or (5 if (m['shape'].startswith('8B') or m['shape'].startswith('12B') or m['shape'].startswith('14B') or m['shape'] in ('8WF17', '8WF20')) else 8)
        h, v, t = sp['h'], sp['v'], sp['t']
        if sp is SEAT_L['111H'] and m['shape'].startswith('14B'):
            v = 6; src = src.replace('seat L8 x 4 x 1', 'seat L8 x 6 x 1 x 0\'-5" for the 14B (the table\'s third column)')
        s0, s1 = span_of(L, wface or wmax, 3.5)        # v2.4.1: an angle welded to the face stays on the face (it slides to it)
        if wface and wmax[0] <= -L / 2 and L / 2 <= wmax[1] and min(L / 2, wface[1]) - max(-L / 2, wface[0]) >= L / 2:
            s0, s1 = -L / 2, L / 2                      # v2.4.8: 260C / 529A draw the seat whole and centred on the beam where the beam sits at
                                                        # the face's end, past the corner, half or more of it welded on the face
        fr.box(0, h, s0, s1, B - t * IN, B, src, tag + ':seat')
        fr.box(0, t, s0, s1, B - v * IN, B - t * IN, src, tag + ':seat')
        seat_bolts(fr, m, h, sp['nb'], B - t * IN, src, s0=max(s0, -bf / 2), s1=min(s1, bf / 2))
        if sp.get('top'): top_angle(fr, m, sp['top'], src, tag, wface or wmax, wmax if wface else None)

    def stiff_seat(fr, m, sp, src, tag, wmax=(-99, 99), cside=0, wface=None):
        d, bf, tf, tw = dims(m); B = min(m['top'] - d * IN, sp.get('Blow', 9e9))
        Qa, tq, A = sp['Qa'], sp['tq'], sp['A']
        Qw = sp['Qw']
        if Qw == 'edge': Qw = gage(bf) + 2.5          # C: "the minimum required for bolt edge distance" (111A)
        s0, s1 = span_of(Qw or bf + 1, wmax, 3.5); sc = (s0 + s1) / 2
        if 'tee' in sp and cside:
            # 238A / 238B (6-AB1-45 plan): Q reaches B (0'-6 1/2") from the beam's centre line toward the column at the face, out to the
            # far flange's edge; the tee under it is centred on the part of Q that lies against the face (v2.4.1)
            far, near = -cside * (bf / 2 + 0.5), cside * sp['B']
            s0, s1 = sorted([far, near]); fr.box(0, Qa, s0, s1, B - tq * IN, B, src, tag + ':seatPL')
            wf_ = wface or wmax; o0, o1 = max(s0, wf_[0]), min(s1, wf_[1])
            sc = (o0 + o1) / 2 if o1 > o0 else sc
        elif sp.get('C') and cside:
            # 260A / 260B: Q tapered in plan, C past the beam's centre line toward the column at the face, the flange's edge past the bolts
            far, near = -cside * bf / 2, cside * sp['C']
            fr.poly([(0, far), (0, near), (Qa, cside * bf / 2), (Qa, far)], B - tq * IN, B, src, tag + ':seatPL')
            s0, s1 = sorted([far, cside * bf / 2]); sc = 0.0
        else:
            fr.box(0, Qa, s0, s1, B - tq * IN, B, src, tag + ':seatPL')
        # v2.4.1 (the user's review at 804: "physically impossible"): what is welded to the face (the stiffener P, the tee's flange and stem)
        # stands on the face; where the beam runs past the face's edge (5894 at 803 / 804, 238A: the beam's centre 1" past the column's
        # corner) the stiffener moves in under the flange to the face and the tee's flange slides along the face, Q bridging out over them
        wf = wface or wmax
        st_w = sp['tee'][3] if 'tee' in sp else sp['tp']
        sc_st = min(max(sc, wf[0] + st_w / 2), wf[1] - st_w / 2)
        if 'tee' in sp:
            tbf, ttf, tdd, ttw = sp['tee']
            t0, t1 = sc_st - tbf / 2, sc_st + tbf / 2           # the tee's whole flange, slid along the face to stay on it
            if t1 > wf[1] or t0 < wf[0]:
                sc_st = min(max(sc_st, wf[0] + tbf / 2), wf[1] - tbf / 2); t0, t1 = sc_st - tbf / 2, sc_st + tbf / 2
            if t1 > wf[1]: t0, t1 = t0 - (t1 - wf[1]), wf[1]
            if t0 < wf[0]: t0, t1 = wf[0], min(wf[1], wf[0] + tbf)
            fr.box(0, ttf, t0, t1, B - A * IN, B - tq * IN, src, tag + ':tee')
            fr.box(ttf, min(tdd, Qa), sc_st - ttw / 2, sc_st + ttw / 2, B - A * IN, B - tq * IN, src, tag + ':tee')
        elif sp.get('twinP'):
            # v2.5.6 (283D / E / F): a stiffener under each edge of Q (section b-b)
            for sx_ in (s0 + sp['tp'] / 2, s1 - sp['tp'] / 2):
                fr.box(0, sp['Pa'], sx_ - sp['tp'] / 2, sx_ + sp['tp'] / 2, B - A * IN, B - tq * IN, src, tag + ':stiffener')
        else:
            fr.box(0, sp['Pa'], sc_st - sp['tp'] / 2, sc_st + sp['tp'] / 2, B - A * IN, B - tq * IN, src, tag + ':stiffener')
        seat_bolts(fr, m, Qa, sp['nb'], B - tq * IN, src, s0=s0, s1=s1, db=sp.get('db', 0.75), avoid=sp.get('avoid', ()))
        if sp.get('R'):
            # v2.5.6 (111C / D, 283A / B / D / E, 348A): PL R on the top flange (with a shim), welded to the column, its bolts through the flange
            Ra, tr, nbt, dbt = sp['R'][:4]; T = m['top']
            r0, r1 = (s0, s1) if len(sp['R']) < 5 else (-sp['R'][4] / 2, sp['R'][4] / 2)   # 208A / 222A / B: R across the beams beside
            fr.box(0, Ra, r0, r1, T, T + tr * IN, src, tag + ':topPL')
            if nbt: seat_bolts(fr, m, Ra, nbt, None, src, s0=s0, s1=s1, db=dbt, top=T + tr * IN, avoid=sp.get('avoid', ()))
        if sp.get('top'): top_angle(fr, m, sp['top'], src, tag, wf)

    def web_angles(fr, m, end, n, t, L_b, L_o, d_b, src, tag, gird=None, one=False, Lmax=None, plan=None, cols=1, single=None):
        """framed connection: two angles (or one) on the beam's web, their outstanding legs on the support's face (a = 0); bolts through
        the web, and through the support (gird: its web thickness, inches) when it is a beam"""
        d, bf, tf, tw = dims(m); lo, hi = web_zone(m, end)
        if gird: lo, hi = max(lo, gird['lo']), min(hi, gird['hi'])
        if plan:      # v2.5.4: back to back on a girder's web, both ends take the same rows, so their bolts are one (RULES 114)
            lo, hi, n, d_b = max(lo, plan['lo']), min(hi, plan['hi']), max(n, plan['n']), max(d_b, plan['d'])
        while n > 1 and (3 * (n - 1) + 2.5) * IN > hi - lo + 1e-6: n -= 1
        L = 3 * (n - 1) + 2.5 if Lmax is None else min(Lmax, (hi - lo) / IN)
        em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
        if gird and (not plan or plan.get('k', 1) == 1):
            # v2.5.6 (2703 / 2691 on 2717): another connection's bolts on the far side of the girder's web 1 - 2" off ours (no shared
            # row plan: a different detail): our rows move half a pitch, so head and nut clear
            wax = 0 if fr.ax == 0 else 2
            lats = [fr.lat + sd_ * (tw / 2 + min(2.5, L_o - 1.25)) * IN for sd_ in (-1, 1)]
            def crowd(em_):
                for b_ in bolts:
                    if b_['ax'] != wax: continue
                    bl, be = (b_['p'][1], b_['p'][0]) if wax == 0 else (b_['p'][0], b_['p'][1])
                    if abs(b_['c0'] - fr.F) > 1.0 and abs(b_['c1'] - fr.F) > 1.0: continue
                    for e_ in rows(n, 3, em_):
                        for la in lats:
                            if 0.05 * IN < abs(bl - la) and ((bl - la) ** 2 + (be - e_) ** 2) ** 0.5 < 1.8 * IN: return True
                return False
            if crowd(em):
                for sh_ in (1.5, -1.5):
                    em2 = em + sh_ * IN
                    if em2 - L / 2 * IN >= lo - 1e-6 and em2 + L / 2 * IN <= hi + 1e-6 and not crowd(em2):
                        em = em2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN; break
        sides = (int(one),) if one else (-1, 1)          # (v2.12.2: one = -1, the other side)
        chan = m.get('kind') == 'chan'
        if chan: sides = (m.get('back', 1),)          # v2.5.4: a channel takes one angle, on its flat back (its flanges on the other side)
        if single: sides = (single,); chan = True     # v2.5.6: one angle, on the side clear of a member alongside (bolted as a channel's)
        dl_ = m['b'][axis(m)] - m['a'][axis(m)]
        sk_ = abs((m['b'][1 - axis(m)] - m['a'][1 - axis(m)]) / dl_) if abs(dl_) > 1e-6 else 0.0
        # v2.5.7: a skewed web (2655, 2733 ...): the web's face in this end's frame runs s = +-tw/2 + ls * a; each leg stands clear of it
        # over its length (touching it where it comes nearest), and at a column's face the outstanding legs stand on the face, which is
        # beyond the end by the flange's half width times the skew (+ 1/32": the end is held back so the flange's corner meets the face)
        oth_ = m['b' if end == 'a' else 'a']
        ls_ = (-fr.sg * (oth_[1 - fr.ax] - m[end][1 - fr.ax]) / (oth_[fr.ax] - m[end][fr.ax])) if abs(oth_[fr.ax] - m[end][fr.ax]) > 1e-6 else 0.0
        af_ = -(bf / 2 * abs(ls_) + 1 / 32) if (gird is None and abs(ls_) > 1e-4 and (m['ends'].get(end) or {}).get('to') == 'col') else 0.0
        face_ = None
        if gird:          # the girder's web where the line s (inches) off this beam's meets it: a of its near face
            gm = gird['m']; gax = axis(gm); gsl = gird.get('slope', 0.0)
            face_ = lambda s_: fr.sg * (fr.F - (gm['a'][1 - gax] + (fr.lat + s_ * IN - gm['a'][gax]) * gsl - fr.sg * gird['tw'] / 2 * IN)) / IN
        if FINE['skew'] and abs(ls_) > 1e-4 and not chan and not one and (gird or af_):
            # (v2.8.5) the two angles bent to the skew: the leg on the web lies along it, the outstanding leg on the girder (v2.8.8: or on the column's face); the web's bolts square to the web
            # (the end stands off the girder by its flange's half width times the skew: the angles start on the girder's web, af_ back from it)
            if gird: af_ = min(0.0, face_(0))
            k_ = math.hypot(1, ls_); h_ = tw / 2 * k_; a1 = af_ + t; a2 = af_ + L_b      # (the web's faces: s = ls * a +- h_)
            for sd in (-1, 1):
                q0 = sd * h_ + ls_ * a1; q1 = sd * h_ + ls_ * a2; tk = sd * t * k_
                in_ = sd * h_ + sd * max(sd * ls_ * af_, sd * ls_ * a1); s0, s1 = sorted((in_, in_ + sd * L_o))
                fr.box(af_, a1, s0, s1, e0, e1, src, tag + ':angle')
                fr.poly([(a1, q0), (a2, q1), (a2, q1 + tk), (a1, q0 + tk)], e0, e1, src + '; bent to the skew, the leg along the web', tag + ':angle'); parts[-1]['skewed'] = 1
            for e in rows(n, 3, em):
                fr.skew_bolt(af_ + min(L_b - 1.25, 2.25), ls_, e, -tw / 2 - t, tw / 2 + t, d_b, src)
                if gird:
                    for sd in (-1, 1): fr.bolt(af_, sd * (tw / 2 + min(2.5, L_o - 1.25)) + ls_ * af_, e, 'a', a1, af_ - gird['tw'], d_b, src)
            return n
        if FINE['skew'] and gird and abs(gird.get('slope', 0.0)) > 5e-3 and abs(ls_) <= 1e-4 and not chan and not one and gird['m'].get('kind') != 'chan':
            # (v2.8.8: 5580 / 5705 on 2729, 2733, 2734, 2738) this beam square, the girder's web skewed: the outstanding legs bent to lie on it, the bolts along this beam
            a0_ = min(0.0, face_(0)); tl = abs(gird['slope']) * 0.7
            for sd in (-1, 1):
                i_, o_ = sd * tw / 2, sd * (tw / 2 + L_o)
                fr.poly([(face_(i_), i_), (face_(o_), o_), (face_(o_) + t, o_), (face_(i_) + t, i_)], e0, e1, src + '; the leg bent to lie on the skewed web', tag + ':angle'); parts[-1]['skewed'] = 1
                fr.box(max(face_(i_), face_(i_ + sd * t)) + t, a0_ + L_b, *sorted((i_, i_ + sd * t)), e0, e1, src, tag + ':angle')
            for e in rows(n, 3, em):
                fr.bolt(a0_ + min(L_b - 1.25, 2.25), 0, e, 's', -tw / 2 - t, tw / 2 + t, d_b, src)
                for sd in (-1, 1):
                    sv = sd * (tw / 2 + min(2.5, L_o - 1.25)); fr.bolt(0, sv, e, 'a', face_(sv) + t + tl, face_(sv) - gird['tw'] - tl, d_b, src)
            return n
        for sd in sides:
            s_in = tw / 2 + max(0.0, sd * ls_) * L_b; s_out = s_in + t
            if sd > 0: fr.box(af_, af_ + t, s_in, s_in + L_o, e0, e1, src, tag + ':angle'); fr.box(af_ + t, L_b, s_in, s_out, e0, e1, src, tag + ':angle')
            else: fr.box(af_, af_ + t, -s_in - L_o, -s_in, e0, e1, src, tag + ':angle'); fr.box(af_ + t, L_b, -s_out, -s_in, e0, e1, src, tag + ':angle')
        ab = min(L_b - 1.25, 2.25)
        abs_ = [ab] + ([ab + 3.0] if cols > 1 and ab + 3.0 <= L_b - 1.25 else [])      # v2.5.6 (472's L8 x 8): two bolt lines on a wide leg
        for e in rows(n, 3, em):
            for ab_ in abs_:
                sop_ = tw / 2 + max(0.0, ls_) * L_b + t; som_ = tw / 2 + max(0.0, -ls_) * L_b + t
                if chan: fr.bolt(ab_, 0, e, 's', -sides[0] * tw / 2, sides[0] * (sop_ if sides[0] > 0 else som_), d_b, src)
                elif not one: fr.bolt(ab_, 0, e, 's', -som_, sop_, d_b, src)
            if gird:
                svs = [(sd, sd * (tw / 2 + min(2.5, L_o - 1.25))) for sd in sides]
                if cols > 1: svs += [(sd, sd * (tw / 2 + min(2.5, L_o - 1.25) + 3.0)) for sd in sides if tw / 2 + 5.5 + 1.25 <= tw / 2 + L_o]
                for sd, sv in svs:
                    wl = fr.lat + sv * IN
                    if plan and plan.get('lines') and L_o <= 4.5:       # (the narrow connection moves onto the wide one's line)
                        # v2.5.6 (2703 beside 2691's 8" legs on 2717): a back-to-back neighbour's line 1 - 2" off: one bolt on its line, if
                        # that stays on our leg and clear of our web's angle back (an extra hole in the neighbour's leg)
                        for ln in plan['lines']:
                            off = (ln - fr.lat) / IN * sd
                            if 0.05 < abs(ln - wl) / IN < 1.8 and tw / 2 + t + 0.85 <= off <= tw / 2 + L_o - 1.0:
                                sv = sd * off; wl = ln; break
                    if not (gird['span'][0] + 0.75 * IN <= wl <= gird['span'][1] - 0.75 * IN): continue   # past the girder's end: no bolt
                    # v2.5.4: the girder's web where this bolt crosses it (a skewed girder's web is off the end's face there)
                    gm = gird['m']; gax = axis(gm); gl = gm['a'][1 - gax] + (wl - gm['a'][gax]) * gird.get('slope', 0.0)
                    if gm.get('kind') == 'chan': _d, gbf, _t, gtw = dims(gm); gl += gm.get('back', 1) * (gbf / 2 - gtw / 2) * IN
                    a_near = fr.sg * (fr.F - (gl - fr.sg * gird['tw'] / 2 * IN)) / IN
                    # (across the nut's width a skewed web moves on: the nut stands that much further off)
                    fr.bolt(0, sv, e, 'a', t, min(0.0, a_near) - gird['tw'] - abs(gird.get('slope', 0.0)) * 1.2, d_b, src)
        return n

    def tab(fr, m, end, sp, src, tag, a_from=0.0, n=None):
        d, bf, tf, tw = dims(m); lo, hi = web_zone(m, end)
        n = n or sp['n']; p = sp['p']
        while n > 1 and ((n - 1) * p + 2.5) * IN > hi - lo + 1e-6: n -= 1
        H = (n - 1) * p + 2.5; em = (lo + hi) / 2
        cols = sp.get('cols', 1); a1 = sp['a'] + (cols - 1) * 3 + 1.5
        fr.box(a_from, a1, tw / 2, tw / 2 + sp['t'], em - H / 2 * IN, em + H / 2 * IN, src, tag + ':plate')
        for c in range(cols):
            for e in rows(n, p, em): fr.bolt(sp['a'] + 3 * c, 0, e, 's', -tw / 2, tw / 2 + sp['t'], sp['d'], src)
        return n

    stubs_done = set()
    def stub364(fr, m, end, sp, cid, src, tag):
        """v2.5.7: 6-AB1-171 / 171.1 (WTCI-21 p105 / 106) 364A / B: a piece of 14WF61 welded to the box column's face on its centre line
        (its web square to the face, the top flange cut and chipped: built to the beams' top), the two beams butting on its web 1/2" off,
        a single angle on each beam's web (on the column's side), their outstanding legs back to back through the piece's web (bolts M)"""
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN
        c = CB[cid]; ctr = (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
        sdir = 1 if ctr > fr.lat else -1; gap = (abs(ctr - fr.lat) - half) / IN
        cl_, tws = 0.5, 0.375                      # the clearance, the piece's web (14WF61: d 13.89, bf 9.995, tf 0.645, tw 0.375)
        far = -sdir * (bf / 2 + 0.75)
        if cid not in stubs_done:
            stubs_done.add(cid)
            s0_, s1_ = sorted([sdir * gap, far])
            fr.box(-cl_ - tws, -cl_, s0_, s1_, T - (13.89 - 0.645) * IN, T, src, tag + ':stub')
            fr.box(-cl_ - tws / 2 - 5.0, -cl_ - tws / 2 + 5.0, s0_, s1_, T - 13.89 * IN, T - (13.89 - 0.645) * IN, src, tag + ':stub')
        # the left beam (its right end here) takes angle P (6 x 6, two lines in the web), the right beam Q (364A: 6 x 4 x 7/16, its 4" leg on
        # the web, one line of 1"; 364B: 6 x 6 x 3/8 as P)
        if end == 'b' or sp.get('topPL'): Lb, Lo, t, n_web, db = 6.0, 6.0, 3 / 8, 2, 0.875
        else: Lb, Lo, t, n_web, db = 4.0, 6.0, 7 / 16, 1, 1.0
        lo, hi = web_zone(m, end); L = min(8.5, (hi - lo) / IN); em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
        si0, si1 = sorted([sdir * tw / 2, sdir * (tw / 2 + Lo)]); bi0, bi1 = sorted([sdir * tw / 2, sdir * (tw / 2 + t)])
        fr.box(-cl_, -cl_ + t, si0, si1, e0, e1, src, tag + ':angle')
        fr.box(-cl_ + t, -cl_ + Lb, bi0, bi1, e0, e1, src, tag + ':angle')
        for e_ in rows(3, 3, em):
            for k_ in range(n_web):
                fr.bolt(-cl_ + 2.25 + FINE['g364'] * k_, 0, e_, 's', -sdir * tw / 2, sdir * (tw / 2 + t), db, src)
            # bolts M (6 - 7/8"): through this leg, the piece's web and the other beam's leg (one bolt, merged with the other end's)
            for sv in (tw / 2 + t + 1.75, tw / 2 + t + 4.25):
                if sv + 1.0 <= tw / 2 + Lo: fr.bolt(-cl_, sdir * sv, e_, 'a', -cl_ + t, -cl_ - tws, 0.875, src)
        if sp.get('topPL'):
            # 364B: PL R 3/4 on the top flanges across the butt ("when scheduled": Book 5 schedules R 3/4), N 2 - 7/8": one each side
            g = gage(bf)       # (its size not given: across the flange, 4 1/2" past the butt each side, ASSUMED)
            fr.box(-cl_ - tws / 2, 4.5, -bf / 2 + 0.5, bf / 2 - 0.5, T, T + 0.75 * IN, src, tag + ':topPL')
            fr.bolt(2.25, sdir * g / 2, None, 'e', T + 0.75 * IN, T - tf * IN, 0.875, src)
        return sdir

    def top_face_angle(fr, m, sdir, gap, a_c, Lh, Lv, t, L, db, nb, src, tag, s_bolt=None):
        """v2.5.7 (338C, 370): an angle welded to the column's face on the beam's top flange (shimmed): its Lh leg on the flange from the
        face, its Lv leg up the face; L long, centred a_c along the beam; nb bolts @ 3" through the flange"""
        d, bf, tf, tw = dims(m); T = m['top']
        h0, h1 = sorted([sdir * gap, sdir * (gap - Lh)]); v0, v1 = sorted([sdir * gap, sdir * (gap - t)])
        fr.box(a_c - L / 2, a_c + L / 2, h0, h1, T, T + t * IN, src, tag + ':topL')
        fr.box(a_c - L / 2, a_c + L / 2, v0, v1, T + t * IN, T + Lv * IN, src, tag + ':topL')
        lo_, hi_ = max(gap - Lh + FINE['toe'], 1.5), min(gap - t - 0.9, bf / 2 - 0.75)       # on the flange, clear of the toe and the web's fillet
        sb = s_bolt if s_bolt is not None else (lo_ + hi_) / 2
        sb = min(max(sb, lo_), max(lo_, hi_)) if lo_ <= hi_ or FINE['toe'] < 1 else (gap - Lh + bf / 2) / 2          # (v2.8.5: as far from the leg's toe as from the flange's edge)
        for k_ in range(nb):
            fr.bolt(a_c + (k_ - (nb - 1) / 2) * 3.0, sdir * sb, None, 'e', T + t * IN, T - tf * IN, db, src)

    def passed_column(fr, m, end, reach=3.0):
        """v2.5.7: the box column a beam passes beside near this end (its web within 1 ft of the column's face, the column within
        reach ft of the end): (cid, gap in, sdir, a range of the column's face along the beam, in inches from the end)"""
        pa = m[end][fr.ax]; best = None
        for cid_, c_ in CB.items():
            ca_, cl_ = (c_['x'], c_['z'])[fr.ax], (c_['x'], c_['z'])[1 - fr.ax]
            half_ = (c_['sx'] if fr.ax == 1 else c_['sz']) / 2; hal_ = (c_['sx'] if fr.ax == 0 else c_['sz']) / 2
            dl = abs(cl_ - fr.lat) - half_
            if not (0 <= dl < 1.0): continue
            lo_, hi_ = ca_ - hal_, ca_ + hal_
            dist = 0.0 if lo_ <= pa <= hi_ else min(abs(pa - lo_), abs(pa - hi_))
            if dist > reach: continue
            if best is None or dist < best[0]:
                a_lo, a_hi = sorted([(fr.F - lo_) * fr.sg / IN, (fr.F - hi_) * fr.sg / IN])
                best = (dist, cid_, dl / IN, 1 if cl_ > fr.lat else -1, a_lo, a_hi)
        return best[1:] if best else None

    def seat370(fr, m, end, det, src, tag):
        """6-AB1-177 / 177.1 (WTCI-21 p119 / 120) 370A / C / D / F: the beam along the box column's side, its end at the column's end.  v2.6.4, the
        elevation read again: PL R (C long) on PL S (A deep, 5" in from the column's edge) stands at the end of the column the beam comes
        from, K 4 bolts 3" each way of S; at the beam's own end only angle Q on top (370F: PL U on PL V there too, M 4 - 3/4"); angles P / Q
        6 x 4 x 5/16 x 0'-6" on the top flange at both ends of the column, 2 - 3/4" @ 3" each.  (Before v2.6.4 the seat was built at the beam's end.)"""
        pc = passed_column(fr, m, end)
        if not pc: return False
        cid_, gap_, sdir_, alo, ahi = pc
        tq_, tp_, A_, C_, dk, two = {'370A': (0.5, 3 / 8, 10, 13, 0.875, 0), '370C': (5 / 8, 5 / 8, 12, 13, 0.875, 0), '370D': (5 / 8, 5 / 8, 12, 9, 0.75, 0), '370F': (0.75, 0.75, 16, 9, 0.75, 1)}[det]
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN; g = gage(bf); a0_ = max(alo, 0.0)
        for a0s, a1s, ast in [(ahi - C_, ahi, ahi - 5)] + ([(a0_, a0_ + 9, a0_ + 5)] if two else []):
            face_seat(fr, m, sdir_, gap_, a0s, a1s, tq_, ast, tp_, A_, f'{src} (at {cid_})', tag)
            for a_ in (ast - 3.0, ast + 3.0):
                for sv in (-g / 2, g / 2): fr.bolt(a_, sv, None, 'e', B - tq_ * IN, B + tf * IN, dk, src)
        for a_c in (a0_ + 3.0, ahi - 3.0):
            top_face_angle(fr, m, sdir_, gap_, a_c, 6, 4, 5 / 16, 6, 0.75, 2, src, tag)
        return True

    i_cur = [0]
    def seat235(fr, m, end, det, src, tag, gd=None):
        """6-AB1-42 / 42.1 (WTCI-20 p110 - 112) 235A - E, read again in v2.13.8 (plan a-a, sections c-c, d-d): the beam passes beside the box column on PL Q (on PL P, B deep), PL R on
        the top flange (shimmed), both welded to the column's face.  PL P stands 4 1/2" in from the column's edge FARTHEST from the beam's end; K bolts in EACH flange, two rows: the first 2" outside
        PL P, the next 4" on, then @ 3" (6 - 3/4": three a row; E 10 - 7/8": five).  At the end L 4 x 4 x 5/16, 2 - 3/4" to the member it meets (the minimum connection).
        (v2.5.7 had the seat at the edge nearest the end, with three bolts a flange)"""
        pc = passed_column(fr, m, end)
        if not pc: return False
        cid_, gap_, sdir_, alo, ahi = pc
        t_, tp_, Bd, nk, dk = {'235A': (3 / 8, 3 / 8, 12, 3, 0.75), '235B': (7 / 16, 7 / 16, 14, 3, 0.75), '235C': (5 / 8, .5, 12, 3, 0.75), '235E': (0.75, 0.625, 14, 5, 0.875)}[det]
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; g = gage(bf); e_ = m['ends'][end]
        K = [ahi - 2.5] + [ahi - 6.5 - 3. * k_ for k_ in range(nk - 1)]; q1 = ahi - 1.; q0 = max(K[-1] - 1.5, alo)
        face_seat(fr, m, sdir_, gap_, q0, q1, t_, ahi - 4.5, tp_, Bd, f'{src} (at {cid_})', tag)
        l0, l1 = sorted([sdir_ * gap_, -sdir_ * (bf / 2 + 0.75)])
        fr.box(q0, q1, l0, l1, T, T + t_ * IN, src, tag + ':topPL')
        lim = max((e_.get('bf') or 0), (e_.get('tf') or 0)) / IN + .9
        if q0 < K[-1] - 1.6 or K[-1] < max(lim, q0 + .9): print(f'    235 CHECK {tag} at {cid_}: column {alo:.2f} - {ahi:.2f}, bolts {K}, the flange from {lim:.2f}')
        for a_ in K:
            for sv in (-g / 2, g / 2):
                fr.bolt(a_, sv, None, 'e', B - t_ * IN, B + tf * IN, dk, src); fr.bolt(a_, sv, None, 'e', T + t_ * IN, T - tf * IN, dk, src)
        if gd:
            pl_ = PLANOF.get((i_cur[0], end)); pl_ = pl_ if pl_ and pl_['k'] >= 2 else None
            web_angles(fr, m, end, 2, 5 / 16, 4, 4, 0.75, src + '; L4 x 4 x 5/16, 2 - 3/4" (the minimum connection, on the side away from the column)', tag, gird=gd, single=-sdir_, plan=pl_)
        return True

    def seat310(fr, m, end, src, tag):
        """v2.5.8: 310A on the beam passing the column (2721 passing 904): PL S 3/4 under the bottom flange from the face across, 14"
        along centred on the column's centre line, on two PL T 5/8 (A 1'-0", 8" clear between them); P 6 - 3/4" @ 3" on both gauge lines;
        PL P 3/4 on the top flange at the face, 8" out, 14" along, shimmed"""
        pc = passed_column(fr, m, end)
        if not pc: return False
        cid_, gap_, sdir_, alo, ahi = pc
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; g = gage(bf)
        ac = (alo + ahi) / 2
        l0, l1 = sorted([sdir_ * gap_, sdir_ * (gap_ - 12.5)])
        fr.box(ac - 7, ac + 7, l0, l1, B - 0.75 * IN, B, f'{src} (at {cid_})', tag + ':seatPL')
        for st in (-4.3125, 4.3125):
            fr.box(ac + st - 5 / 16, ac + st + 5 / 16, l0, l1, B - 12 * IN, B - 0.75 * IN, src, tag + ':stiffener')
        for da in (-3.0, 0.0, 3.0):
            for sv in (-g / 2, g / 2): fr.bolt(ac + da, sv, None, 'e', B - 0.75 * IN, B + tf * IN, 0.75, src)
        t0, t1 = sorted([sdir_ * gap_, sdir_ * (gap_ - 8.0)])
        fr.box(ac - 7, ac + 7, t0, t1, T, T + 0.75 * IN, src, tag + ':topPL')
        return True

    def face_seat(fr, m, sdir, gap, q0, q1, tq, st_a, tp, A, src, tag):
        """v2.5.7 (370 / 235): PL Q under the bottom flange from the column's face across the flange (q0 .. q1 along), a stiffener tp at
        st_a under it, A deep, from the face across"""
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN
        l0, l1 = sorted([sdir * gap, -sdir * (bf / 2 + 0.75)])
        fr.box(q0, q1, l0, l1, B - tq * IN, B, src, tag + ':seatPL')
        p0_, p1_ = sorted([sdir * gap, -sdir * (bf / 2)])
        fr.box(st_a - tp / 2, st_a + tp / 2, p0_, p1_, B - A * IN, B - tq * IN, src, tag + ':stiffener')

    def side_seat(fr, m, end, sp, cid, src, tag, a_c):
        """220A (6-AB1-27 / 27.1, v2.4.1 read in all its views): the beam passing the box column's face, its end at the column's centre
        line.  Plan b-b: PL Q under the bottom flange the column's width along, from the face across the flange; a PL P stiffener
        (A deep) under it at each of the box's side plates; bolts M through Q and the bottom flange @ 3" symmetrical on the centre line.
        Section c-c / d-d: PL R on the top flange the column's width along, from the face across, C.P. to the column; PL S on R at the
        centre line (3 x 5/16 x 0'-7")"""
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN
        c = CB[cid]; ctr = (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
        sdir = 1 if ctr > fr.lat else -1; gap = (abs(ctr - fr.lat) - half) / IN
        ca = (c['x'], c['z'])[fr.ax]; a_ctr = abs(ca - fr.F) / IN; hal = (c['sx'] if fr.ax == 0 else c['sz']) / 2 / IN
        q0, q1 = sorted([sdir * gap, -sdir * (bf / 2 + 0.75)])
        a0, a1 = max(0.0, a_ctr - hal), a_ctr + hal
        fr.box(a0, a1, q0, q1, B - sp['tq'] * IN, B, src, tag + ':seatPL')
        for ap in (a0 + 1.0, a1 - 1.0):              # under the box's side plates (PL2 about 2" thick, their centres ~1" in)
            fr.box(ap - sp['tp'] / 2, ap + sp['tp'] / 2, q0, q1, B - sp['A'] * IN, B - sp['tq'] * IN, src, tag + ':stiffener')
        g = gage(bf)
        if sp.get('bolts2'):
            # v2.5.7 (338C): K @ 3" c-c symmetrical on the column's centre line, on both gauge lines
            das, dbk = sp['bolts2']
            for da in das:
                for sv in (-g / 2, g / 2):
                    if a0 + 1.0 < a_ctr + da < a1 - 1.0: fr.bolt(a_ctr + da, sv, None, 'e', B - sp['tq'] * IN, B + tf * IN, dbk, src)
        else:
            for da in (-4.5, -1.5, 1.5, 4.5):
                sv = -sdir * g / 2
                if a0 + 1.0 < a_ctr + da < a1 - 1.0:
                    fr.bolt(a_ctr + da, sv, None, 'e', B - sp['tq'] * IN, B + tf * IN, 0.75, src)
                    if sp.get('top_bolts'): fr.bolt(a_ctr + da, sv, None, 'e', T + sp['tr'] * IN, T - tf * IN, 0.75, src)          # (329A: "each flange")
        if sp.get('top_angle'):
            top_face_angle(fr, m, sdir, gap, a_ctr, *sp['top_angle'], src, tag)
            return sdir
        r0, r1 = sorted([sdir * gap, -sdir * (bf / 2 + 0.75)])
        fr.box(a0, a1, r0, r1, T, T + sp['tr'] * IN, src, tag + ':topPL')
        if sp.get('bar'):
            w_, t_, L_ = sp['bar']; b0, b1 = sorted([sdir * gap, sdir * gap - sdir * w_])
            fr.box(a_ctr - L_ / 2, a_ctr + L_ / 2, b0, b1, T + sp['tr'] * IN, T + (sp['tr'] + t_) * IN, src, tag + ':bar')
        return sdir

    def seat350(fr, m, end, cid, src, tag, a_c, into, fside):
        """350A (6-AB1-157.2 / .3, v2.4.1 read in all its views) on the beam that takes the beam framing in beside the column (section b-b's
        left side): PL N 1/2 seat on PL O 1/2 (A 1'-0") welded to the column's face, bolts N 2 - 3/4"; angle S 5 x 3 1/2 x 5/16 x 0'-6" on the
        top flange, its 5" leg on the face, 2 - 3/4"; PL M 1/2 in the web opposite the beam framing in (Detail 1, C.P. to the flanges).
        The beam beyond the splice takes angle Q (the usual 350 angle)."""
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; k = K.get(m['shape'], tf + 0.5)
        c = CB[cid]; ctr = (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
        sdir = 1 if ctr > fr.lat else -1; gap = (abs(ctr - fr.lat) - half) / IN
        q0, q1 = sorted([sdir * gap, -sdir * (bf / 2 + 0.5)])
        fr.box(a_c - 3, a_c + 3, q0, q1, B - 0.5 * IN, B, src, tag + ':seatPL')
        fr.box(a_c - 0.25, a_c + 0.25, q0, q1, B - 12 * IN, B - 0.5 * IN, src, tag + ':stiffener')
        g = gage(bf)
        for da in (-1.5, 1.5): fr.bolt(a_c + da, -sdir * g / 2, None, 'e', B - 0.5 * IN, B + tf * IN, 0.75, src)
        # angle S: (v2.4.4) its 5" leg on the top flange from the face, the 3 1/2" leg up the face: the sheet's 5" up the face would stand
        # 1" out of the slab's top, 4" over the beam (the bare-steel audit; as 111H's top angle)
        t = 5 / 16; s_face = sdir * gap
        h0, h1 = sorted([s_face, s_face - sdir * 5.0]); v0, v1 = sorted([s_face, s_face - sdir * t])
        fr.box(a_c - 3, a_c + 3, h0, h1, T, T + t * IN, src, tag + ':top')
        fr.box(a_c - 3, a_c + 3, v0, v1, T + t * IN, T + 3.5 * IN, src, tag + ':top')
        sv = sdir * gage(bf) / 2             # the gage line on the column's side, between the web's fillet and the face
        for da in (-1.5, 1.5): fr.bolt(a_c + da, sv, None, 'e', T + t * IN, T - tf * IN, 0.75, src)
        # PL M in the web opposite the beam framing in (its far side), between the flanges, clipped at the fillets
        a_in = abs(into - fr.F) / IN; r = k - tf
        far = -fside                          # the side away from the beam framing in
        s0_, s1_ = sorted([far * (tw / 2 + r), far * bf / 2])
        fr.box(a_in - 0.25, a_in + 0.25, s0_, s1_, B + tf * IN, T - tf * IN, src, tag + ':stiffenerM')
        s0_, s1_ = sorted([far * tw / 2, far * (tw / 2 + r)])
        fr.box(a_in - 0.25, a_in + 0.25, s0_, s1_, B + k * IN, T - k * IN, src, tag + ':stiffenerM')
        return sdir

    def side(fr, m, end, sp, cid, src, tag, a_c):
        if sp.get('seat'): return side_seat(fr, m, end, sp, cid, src, tag, a_c)
        if sp.get('stub'): return stub364(fr, m, end, sp, cid, src, tag)
        if sp.get('splice_only'):
            c = CB[cid]; return 1 if (c['x'], c['z'])[1 - fr.ax] > fr.lat else -1
        """the beam beside column cid: on the web's column side, a leg on the web (4" along the beam, centred a_c in from the butt) and
        a leg from the web to the column's face (at a_c, cut to the gap)"""
        d, bf, tf, tw = dims(m); lo, hi = web_zone(m, end)
        c = CB[cid]; ctr = (c['x'], c['z'])[1 - fr.ax]; half = (c['sx'] if fr.ax == 1 else c['sz']) / 2
        sdir = 1 if ctr > fr.lat else -1
        gap = (abs(ctr - fr.lat) - half) / IN            # web centre to the column's face (inches)
        n, p = sp['n'], sp['p']
        while n > 1 and ((n - 1) * p + 3) * IN > hi - lo + 1e-6: n -= 1
        H = (n - 1) * p + 3; em = (lo + hi) / 2; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
        t = sp['t']
        ca = (fr.F - (c['x'], c['z'])[fr.ax]) * fr.sg / IN; ha = (c['sx'] if fr.ax == 0 else c['sz']) / 2 / IN          # the column's middle along the beam, its half depth
        both_ = lambda s0_, s1_: sorted((sdir * s0_, sdir * s1_))
        if sp.get('ell'):          # v2.8.8 (6-AB1-157.1 / .3 read again): the angle's heel at the column's edge
            af = ca + ha
            fr.box(af, af + 4, *both_(tw / 2, tw / 2 + t), e0, e1, src, tag + ':web'); fr.box(af, af + t, *both_(tw / 2 + t, tw / 2 + 7), e0, e1, src, tag + ':out')
            for e in rows(n, p, em): fr.bolt(af + 2.5, 0, e, 's', -sdir * tw / 2, sdir * (tw / 2 + t), sp['d'], src)
            return sdir
        if sp.get('tee'):          # v2.8.8 (6-AB2-160, 169, 170, 173 read again): the plate on the flange's outer face, to the column's middle; a plate across its end on the web
            ac = ca + (ha + t / 2) * (1 if abs(ca) < ha + 6 else -1)          # (513A: 5842 runs past 509; the plate on the face towards its end)
            fr.box(ac - 3.75, ac + 3.75, *both_(tw / 2, tw / 2 + .5), e0, e1, src, tag + ':web'); fr.box(ac - t / 2, ac + t / 2, *both_(tw / 2 + .5, abs(ctr - fr.lat) / IN), e0, e1, src, tag + ':out')
            for e in rows(n, p, em):
                for da in (-2.25, 2.25): fr.bolt(ac + da, 0, e, 's', -sdir * tw / 2, sdir * (tw / 2 + .5), sp['d'], src)
            return sdir
        if sdir > 0:
            fr.box(a_c - 2, a_c + 2, tw / 2, tw / 2 + t, e0, e1, src, tag + ':web')
            fr.box(a_c - t / 2, a_c + t / 2, tw / 2 + t, gap, e0, e1, src, tag + ':out')
            for e in rows(n, p, em): fr.bolt(a_c - 1.25, 0, e, 's', -tw / 2, tw / 2 + t, sp['d'], src)
        else:
            fr.box(a_c - 2, a_c + 2, -tw / 2 - t, -tw / 2, e0, e1, src, tag + ':web')
            fr.box(a_c - t / 2, a_c + t / 2, -gap, -tw / 2 - t, e0, e1, src, tag + ':out')
            for e in rows(n, p, em): fr.bolt(a_c - 1.25, 0, e, 's', tw / 2, -tw / 2 - t, sp['d'], src)
        return sdir

    def splice(fr, m, end, other, oe, sp, sdir, src, tag):
        """the web splice PL on the side away from the column, across the butt (a = 0); n bolts each side"""
        d, bf, tf, tw = dims(m); lo, hi = web_zone(m, end)
        d2, _, _, tw2 = dims(other); lo2, hi2 = web_zone(other, oe)
        lo, hi = max(lo, lo2), min(hi, hi2)
        n, p = sp['n'], sp['p']
        while n > 1 and ((n - 1) * p + 3) * IN > hi - lo + 1e-6: n -= 1
        H = sp.get('H') or (n - 1) * p + 3; em = (lo + hi) / 2; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
        tww = max(tw, tw2); t = sp['t']; s0 = -sdir * tww / 2
        a0, a1 = -sp.get('L', 7.0) / 2, sp.get('L', 7.0) / 2
        if sdir > 0: fr.box(a0, a1, s0 - t, s0, e0, e1, src, tag + ':splice')
        else: fr.box(a0, a1, s0, s0 + t, e0, e1, src, tag + ':splice')
        both = sp.get('both')
        if both:      # v2.5.6 (445A): a plate on each side of the web
            if sdir > 0: fr.box(a0, a1, -s0, -s0 + t, e0, e1, src, tag + ':splice')
            else: fr.box(a0, a1, -s0 - t, -s0, e0, e1, src, tag + ':splice')
        ab_ = sp.get('ab', 2.0)
        for a, wt in ((ab_, tw), (-ab_, tw2)):
            for e in rows(n, p, em):
                fr.bolt(a, 0, e, 's', s0 - sdir * t, (-s0 + sdir * t) if both else sdir * wt / 2, sp['d'], src)
        if sp.get('flange'):
            # 445A (6-AB2-92): PL 3 x 3/4 x 2'-2" on each gauge line, over the top flanges and under the bottom ones, across the butt; the shallower beam filled to it.
            # v2.8.8: under the bottom flanges, as the sheet draws them (inside before, B3's splices having been taken as standing on 329A's seats)
            w_, tf_p, L_, nb_, db_ = sp['flange']
            d2_, bf2_, tf2_, tw2_ = dims(other)
            side_ = {1: (m['top'], m['top'] - d * IN, tf), -1: (other['top'], other['top'] - d2_ * IN, tf2_)}   # a > 0: this beam
            yt0 = max(side_[1][0], side_[-1][0]); yb0 = min(side_[1][1], side_[-1][1]); tp_ = tf_p * IN
            g = sp['g8'] if sp.get('g8') and 8 <= min(bf, bf2_) < 8.2 else gage(min(bf, bf2_))      # (B2's 12WF50s: 5", clear of the web's 1" bolts)
            for sd in (-1, 1):
                lc = sd * g / 2; l0, l1 = lc - w_ / 2, lc + w_ / 2
                fr.box(-L_ / 2, L_ / 2, l0, l1, yt0, yt0 + tp_, src, tag + ':flangePL')
                fr.box(-L_ / 2, L_ / 2, l0, l1, yb0 - tp_, yb0, src, tag + ':flangePL')
                for k_ in range(nb_):
                    for sg_ in (-1, 1):
                        T_, B_, tf_ = side_[sg_]          # 2 1/2" each side of the butt, then @ 3"
                        fr.bolt(sg_ * (2.5 + 3.0 * k_), lc, None, 'e', yt0 + tp_, T_ - tf_ * IN, db_, src)
                        fr.bolt(sg_ * (2.5 + 3.0 * k_), lc, None, 'e', yb0 - tp_, B_ + tf_ * IN, db_, src)

    def post_bolts(fr, m, at, cap_t, n_side, spacing, src, tag):
        """bolts through the cap / plate on the post and the bottom flange, `spacing` (inches) each way of the post's centre"""
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN; g = gage(bf)
        ac = abs((at[0], at[1])[fr.ax] - fr.F) / IN
        # one pair (503A / 503B / 504: 2 - 3/4"): on the gage lines 4" from the post's centre toward the span, clear of the pipe (O.D. 4");
        # 552's plan puts its bolts 4" each way of the centre
        for da in ((-spacing, spacing) if n_side == 2 else (4.0,)):
            for sv in (-g / 2, g / 2): fr.bolt(ac + da, sv, None, 'e', B - cap_t * IN, B + tf * IN, 0.75, src)

    def stiffeners(fr, m, a, t, src, tag):
        """a pair of stiffeners in beam m at a (inches from the end), both sides of the web, clipped at the fillets"""
        d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; k = K.get(m['shape'], tf + 0.5); r = k - tf
        for sd in (-1, 1):
            s0, s1 = sorted([sd * (tw / 2 + r), sd * bf / 2]); fr.box(a - t / 2, a + t / 2, s0, s1, B + tf * IN, T - tf * IN, src, tag + ':stiffener')
            s0, s1 = sorted([sd * tw / 2, sd * (tw / 2 + r)]); fr.box(a - t / 2, a + t / 2, s0, s1, B + k * IN, T - k * IN, src, tag + ':stiffener')

    def girder_of(m, end):
        e = m['ends'][end]
        cand = [members[j] for j in by_no.get(e['id'], []) if axis(members[j]) != axis(m)]
        ax = axis(m)
        # (v2.8.5 on B1, v2.8.7 everywhere) two girders of one number on one line (5621 x4, 5889 x2): the one this end stands on, not the first (its bolts were taken as past the girder's end)
        off = lambda g: max(min(g['a'][1 - ax], g['b'][1 - ax]) - m[end][1 - ax], m[end][1 - ax] - max(g['a'][1 - ax], g['b'][1 - ax]), 0.0)
        cand.sort(key=lambda g: (round(abs(g['a'][ax] - m[end][ax]), 1), off(g)))
        g = members[e['gi']] if e.get('gi') is not None else cand[0]; d, bf, tf, tw = dims(g); T = g['top']; k = K.get(g['shape'], tf + 0.5)
        gax = axis(g); dl = g['b'][gax] - g['a'][gax]
        slope = (g['b'][1 - gax] - g['a'][1 - gax]) / dl if abs(dl) > 1e-6 else 0.0
        return dict(m=g, tw=tw, lo=T - d * IN + k * IN, hi=T - k * IN, span=sorted([g['a'][1 - ax], g['b'][1 - ax]]), slope=slope)

    # v2.5.4: back-to-back framed connections on one girder web (ends from both sides within 7" of each other along it): one row plan,
    # so their bolts line up (shared or side by side) instead of a head beside a nut
    PLAN, PLANOF = {}, {}
    def plan_key(i, end):
        m = members[i]; e = m['ends'].get(end) or {}
        if e.get('to') != 'beam': return None
        det = (m.get('sched') or {}).get('left' if end == 'a' else 'right')
        if det not in KIPN and det not in ANG287 and det not in BIG472 and det not in PLANX: return None
        fr_ = frame(i, end); gd_ = girder_of(m, end)
        return (gd_['m']['no'], round(gd_['m']['a'][1 - axis(gd_['m'])], 2)), fr_.lat, gd_
    ends_on = {}
    for i, m in enumerate(members):
        if not m.get('sched') or not m.get('shape'): continue
        for end in ('a', 'b'):
            r_ = plan_key(i, end)
            if r_: ends_on.setdefault(r_[0], []).append((r_[1], i, end, r_[2]))
    for gk, L_ in ends_on.items():
        L_.sort(key=lambda t: t[0]); grp = []
        for item in L_:
            wide_ = any(members[t_[1]]['sched']['left' if t_[2] == 'a' else 'right'] in BIG472 for t_ in grp + [item])
            if grp and item[0] - grp[-1][0] > (8 if wide_ else 7) * IN:      # (v2.5.6: 8" beside a 472's 8" legs: 2691 / 2703 are 7.0" apart)
                PLAN[(gk, len(PLAN))] = grp; grp = []
            grp.append(item)
        if grp: PLAN[(gk, len(PLAN))] = grp
    for key, grp in list(PLAN.items()):
        P_ = dict(lo=-1e9, hi=1e9, n=0, d=0, k=len(grp), lines=[])
        for lat_, i, end, gd_ in grp:
            m = members[i]; det = m['sched']['left' if end == 'a' else 'right']
            if det in BIG472: n_, db_ = BIG472[det][0], BIG472[det][4]
            elif det in PLANX: n_, db_ = PLANX[det]
            else: n_, db_, _ = KIPN.get(det) or ANG287[det]
            # v2.5.6: the bolt lines each end puts on the web (so a neighbour's line 1 - 2" off can take the same bolt)
            Lo_, c_ = (BIG472[det][3], BIG472[det][6]) if det in BIG472 else ({'208A': 3.5}.get(det, 4), 1)
            tw_ = dims(m)[3]
            if any(members[t_[1]]['sched']['left' if t_[2] == 'a' else 'right'] in BIG472 for t_ in grp):     # (only beside a 472)
                for sd_ in (-1, 1):
                    for k_ in range(c_): P_['lines'].append(lat_ + sd_ * (tw_ / 2 + min(2.5, Lo_ - 1.25) + 3.0 * k_) * IN)
            lo_, hi_ = web_zone(m, end); lo_, hi_ = max(lo_, gd_['lo']), min(hi_, gd_['hi'])
            P_['lo'], P_['hi'], P_['n'], P_['d'] = max(P_['lo'], lo_), min(P_['hi'], hi_), max(P_['n'], n_), max(P_['d'], db_)
            PLANOF[(i, end)] = P_
        PLAN[key] = P_
    done_splices = set()
    import types
    hook = extra.get('hook')                 # v2.6.4: a level's own details (tools/plans/conn_b2.py)
    ns = types.SimpleNamespace(**{k_: v_ for k_, v_ in list(locals().items()) if not k_.startswith('_')}, gage=gage, SPLICE=SPLICE, SEAT_L=SEAT_L, TXT370=TXT370, TAB=TAB, IN=IN) if hook else None
    counts = {}
    for i, m in enumerate(members):
        if not m.get('sched') or not m.get('shape'): continue
        for end in ('a', 'b'):
            det = m['sched']['left' if end == 'a' else 'right']; e = m['ends'].get(end)
            if not e or det in ('-', None): continue
            fr = frame(i, end); kind = e['to']; tag = f'conn:{m["no"]}{end}'
            d, bf, tf, tw = dims(m)
            chan = m.get('kind') == 'chan'
            if chan: fr.lat += m.get('back', 1) * (bf / 2 - tw / 2) * IN      # v2.5.4: a channel's web is at its back, not its centre
            src0 = f'{m["no"]} ({m["shape"]}) {"left" if end == "a" else "right"} end, Book 5 support {det}'
            built = True
            if hook:
                hb = hook(ns, i, m, end, det, e, fr, tag, src0)
                if hb: counts[det] = counts.get(det, 0) + 1; continue
            if kind == 'col':
                lo_, hi_ = extra['span'](e['id'], fr.ax, fr.sg, fr.lat, bf / 2 * IN, m['top'] - d / 2 * IN)
                wmax = ((lo_ - fr.lat) / IN + 1 / 16, (hi_ - fr.lat) / IN - 1 / 16)
                dd = det
                if det == '529A' and m['shape'].startswith('8B'): dd = '529A/B'
                # the face's own extent across the beam (the column's outline), 1/4" in from its edges for the welds
                c_ = CB[e['id']]; half_ = (c_['sz'] if fr.ax == 0 else c_['sx']) / 2; ctr_ = (c_['x'], c_['z'])[1 - fr.ax]
                wface = (max(wmax[0], (ctr_ - half_ - fr.lat) / IN + 0.25), min(wmax[1], (ctr_ + half_ - fr.lat) / IN - 0.25))
                if dd == '529A/B' and not (wface[0] + 1 <= 0 <= wface[1] - 1):
                    # v2.4.8: 6-AB2-174's plan draws the 8B's seat (and its 2 bolts) past the flange's tip, welded to the flange's face and
                    # its end: the beam's centre line lies just past the tip (5867 at 1009, "22'-11"").  Centred on the beam, not slid onto the face.
                    wface = None
                if dd in ('334A', '334B') and fr.ax == 0:
                    # v2.5.7: 6-AB1-141 / 141.1 (WTCI-21 p36 / 37) 334A / B, the beam along the corner column's face: PL Q 3/4 on the top
                    # flange and under the bottom one (drawn running on to the north-south beam's end: built the flange wide), C.P. to the
                    # column, L 6 - 7/8" @ 3" c-c each flange
                    T = m['top']; B = T - d * IN; g = gage(bf); src = f'{src0}: 6-AB1-141 / 141.1 detail {dd}: PL Q 3/4 top and bottom, L 6 - 7/8" @ 3" c-c each flange (the plates the flange wide and 9 1/2" along, their trapezoid out to the other beam not dimensioned: ASSUMED)'
                    fr.box(0, 9.5, -bf / 2, bf / 2, T, T + 0.75 * IN, src, tag + ':topPL'); fr.box(0, 9.5, -bf / 2, bf / 2, B - 0.75 * IN, B, src, tag + ':seatPL')
                    for a_ in (2.0, 5.0, 8.0):
                        for sv in (-g / 2, g / 2):
                            fr.bolt(a_, sv, None, 'e', T + 0.75 * IN, T - tf * IN, 0.875, src); fr.bolt(a_, sv, None, 'e', B - 0.75 * IN, B + tf * IN, 0.875, src)
                elif dd in ANG34 and fr.ax == 0:
                    # v2.5.6: 348A / B, 349A for the beams along the column's face (the inner lines, butting beside it): angles T on the web,
                    # welded to the column's lips (PL R 2 1/2 x 7/8 there not built: its place not drawn clearly), bolts L through the web
                    n_, db_, txt = ANG34[dd]
                    # v2.5.6: 2660 at 503: 20-A-1's channel runs alongside 3 1/4" off (to 503's face): the angle on that side is left off
                    sgl = None
                    for o_ in members:
                        if o_ is m or not o_.get('shape') or axis(o_) != fr.ax: continue
                        ol = o_['a'][1 - fr.ax]
                        if abs(ol - fr.lat) < 0.5 and min(o_['a'][fr.ax], o_['b'][fr.ax]) - 0.1 <= m[end][fr.ax] <= max(o_['a'][fr.ax], o_['b'][fr.ax]) + 0.1:
                            sgl = -1 if ol > fr.lat else 1; txt += f'; one angle only (the side away from the member alongside {round(abs(ol - fr.lat) * 12, 2)}" off: ASSUMED)'
                    web_angles(fr, m, end, n_, 3 / 8, 4, 4, db_, f'{src0}: {txt}', tag, Lmax=9, single=sgl)
                elif dd in ('101B', '101D', '102B'):
                    sp_ = sched101(dd, m['shape']); c_ = CB[e['id']]; cside = 1 if (c_['x'], c_['z'])[1 - fr.ax] > fr.lat else -1
                    stiff_seat(fr, m, sp_, f'{src0}: {sp_["src"]}', tag, wmax, cside=cside, wface=wface)
                elif dd in SEAT_L: seat_angle(fr, m, SEAT_L[dd], f'{src0}: {SEAT_L[dd]["src"]}', tag, wmax, wface)
                elif dd in STIFF:
                    c_ = CB[e['id']]; cside = 1 if (c_['x'], c_['z'])[1 - fr.ax] > fr.lat else -1
                    sp_ = STIFF[dd]
                    if dd in WIDE_SEATS:
                        # v2.5.6: 287 / 222 / 208: the seat reaches out under the two beams framing in beside the column, so it hangs from
                        # the lowest bottom flange of the three (the girder's flange filled down to it)
                        low = m['top'] - d * IN; avoid = []
                        for o_ in members:
                            if not o_.get('shape'): continue
                            for oe_ in ('a', 'b'):
                                en_ = o_['ends'].get(oe_) or {}
                                if en_.get('to') == 'beam' and en_.get('id') == m['no'] and abs(o_[oe_][fr.ax] - m[end][fr.ax]) < (sp_['Qa'] + 3) * IN:
                                    low = min(low, o_['top'] - dims(o_)[0] * IN)
                                    aw = abs(o_[oe_][fr.ax] - fr.F) / IN; tw_o = dims(o_)[3]; ta = ANG287.get(det_o := o_['sched']['left' if oe_ == 'a' else 'right'], (0, 0, 0.5))[2] if o_.get('sched') else 0.5
                                    avoid.append((aw - tw_o / 2 - ta - 0.9, aw + tw_o / 2 + ta + 0.9))
                        sp_ = dict(sp_, Blow=low, avoid=tuple(avoid))
                    stiff_seat(fr, m, sp_, f'{src0}: {sp_["src"]}', tag, wmax, cside=cside, wface=wface)
                    if dd == '528A': tab(fr, m, end, TAB['528A-col'], f'{src0}: {TAB["528A-col"]["src"]}', tag)
                    if dd in ('334A', '334B'):     # angles R each side of the web, welded to the face, M 2 - 3/4" through the web
                        web_angles(fr, m, end, 2, 3 / 8, 3, 3.5, 0.75, f'{src0}: 6-AB1-141 / 141.1 detail {dd} (section a-a): angles R 2L3 1/2 x 3 x 3/8 x 0\'-{"6" if dd == "334A" else "8 1/2"}" welded to the column, M 2 - 3/4"', tag, Lmax=6 if dd == '334A' else 8.5)
                    if dd == '307A':      # angles V each side of the web on the column's face, N 3 - 3/4" A325 through the web
                        web_angles(fr, m, end, 3, 5 / 16, 3.5, 4, 0.75, f'{src0}: 6-AB1-114 / 114.1 detail 307A (section b-b): angles V 2L4 x 3 1/2 x 5/16 x 0\'-9" welded to the column, N 3 - 3/4" A325', tag, Lmax=9)
                elif det == '283J':
                    L = {8: 6, 10: 7, 12: 9}.get(int(round(d)), 9); t = 1.0
                    lo, hi = web_zone(m, end); em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
                    src = f'{src0}: 6-AB1-90.6 detail 283J: L8 x 4 x 1 x 0\'-{L}" welded 5/8 to the column, 4 - 1 1/8" A325 through the web'
                    c_ = CB[e['id']]; sd = 1 if fr.lat >= (c_['x'], c_['z'])[1 - fr.ax] else -1      # (v2.12.6: section b-b: the 4" leg on the edge of the side plate nearer the web, not over the opening)
                    fr.box(0, t, *sorted((sd * tw / 2, sd * (tw / 2 + 4))), e0, e1, src, tag + ':angle'); fr.box(t, 8, *sorted((sd * tw / 2, sd * (tw / 2 + t))), e0, e1, src, tag + ':angle')
                    for a in (3.0, 6.5):
                        for ee in rows(2, 3.5 if L >= 7 else 3, em): fr.bolt(a, 0, ee, 's', -sd * tw / 2, sd * (tw / 2 + t), 1.125, src)
                elif det == '755':
                    tab(fr, m, end, TAB['755'], f'{src0}: {TAB["755"]["src"]}', tag)
                elif det in KIPS:
                    n_, db_, t_ = KIPN[det]
                    web_angles(fr, m, end, n_, t_, 3.5, 4, db_, f'{src0}: {kip_name(det)}; welded to the column', tag)
                elif det in TAB:
                    tab(fr, m, end, TAB[det], f'{src0}: {TAB[det]["src"]}', tag)
                else: built = False
            elif kind == 'beam':
                gd = girder_of(m, end)
                if det in ('370A', '370C', '370D', '370F'):
                    built = seat370(fr, m, end, det, f'{src0}: {TXT370[det]}', tag)
                elif det in ('235A', '235B', '235C', '235E'):
                    i_cur[0] = i
                    built = seat235(fr, m, end, det, f'{src0}: 6-AB1-42 / 42.1 detail {det}: ' + {'235A': 'P / Q / R 3/8, B 1\'-0", K 6 - 3/4"', '235B': 'P / Q / R 7/16, B 1\'-2", K 6 - 3/4"', '235C': 'P 1/2, Q / R 5/8, B 1\'-0", K 6 - 3/4"', '235E': 'P 5/8, Q 3/4, R 3/4, B 1\'-2", K 10 - 7/8" @ 3"'}[det], tag, gd=gd)
                elif det == '307A':
                    # v2.5.8: 6-AB1-114 / 114.1 307A, the beam framing onto the one passing the column (2655 onto 2722 over 905): angles V
                    # 2L4 x 3 1/2 x 5/16 x 0'-9", N 3 - 3/4" A325 (the passing beam's seat on the column: see its own end)
                    pl_ = PLANOF.get((i, end)); pl_ = pl_ if pl_ and pl_['k'] >= 2 else None
                    web_angles(fr, m, end, 3, 5 / 16, 3.5, 4, 0.75, f'{src0}: 6-AB1-114 / 114.1 detail 307A (section b-b): angles V 2L4 x 3 1/2 x 5/16 x 0\'-9", N 3 - 3/4" A325, onto the beam passing the column', tag, gird=gd, Lmax=9, plan=pl_)
                elif det == '310A':
                    # v2.5.8: 6-AB1-117 / 117.1 (section a-a / b-b) 310A, the beam framing into the one passing the column (2689 into 2721):
                    # angles V 2L4 x 3 1/2 x 5/16 x 0'-8 1/2", K 2 - 3/4" through this web, L 2 - 3/4" through the other's; PL R 1/2, M / N
                    src = f'{src0}: {SIDE["310A"]["src"]}'
                    pl_ = PLANOF.get((i, end)); pl_ = pl_ if pl_ and pl_['k'] >= 2 else None
                    web_angles(fr, m, end, 2, 5 / 16, 3.5, 4, 0.75, src, tag, gird=gd, Lmax=8.5, plan=pl_)
                    if gd:
                        # v2.5.12 (the B3 review, 2689 now on 904's centre line as 6-AB1-117 draws the beam framing in): PL R as the plan
                        # draws it, a trapezoid from just past the passing beam's web (PL P, the passing beam's own plate, covers the column
                        # side from the face to its web) over the framing beam's flange; M 4 - 7/8" @ 3" c-c in one row on the passing
                        # beam's gauge line on this side, N 4 - 7/8" in this flange on its gauge lines (rows about 6 1/4" and 9 1/4" off the
                        # passing beam's centre line, read off the plan at its scale)
                        gm = gd['m']; gdd, gbf, gtf, gtw = dims(gm); T = m['top']; g = gage(bf); gg = gage(gbf)
                        a_c = -gtw / 2                               # the passing beam's centre line
                        r0, r1 = a_c + 0.75, a_c + 10.5
                        fr.poly([(r0, -6.0), (r0, 6.0), (r1, bf / 2), (r1, -bf / 2)], T, T + 0.5 * IN, src, tag + ':topPL')
                        for sv in (-4.5, -1.5, 1.5, 4.5): fr.bolt(a_c + gg / 2, sv, None, 'e', T + 0.5 * IN, T - gtf * IN, 0.875, src)
                        for a_ in (a_c + 6.25, a_c + 9.25):
                            for sv in (-g / 2, g / 2): fr.bolt(a_, sv, None, 'e', T + 0.5 * IN, T - tf * IN, 0.875, src)
                elif det == '170A':
                    # v2.5.7: 6-AB2-73 / 73.1 (WTCI-22 p74 / 75) 170A: PL P 3/8 welded (1/4) to the girder's web, on the beam's web, K 6 - 7/8"
                    # A325 @ 3" c-c, two lines 3" apart (the box beam on the girder's other side on 450)
                    a_w = 0.0
                    if gd:
                        gm = gd['m']; gax = axis(gm); gl = gm['a'][1 - gax] + (fr.lat - gm['a'][gax]) * gd.get('slope', 0.0)
                        a_w = 0.0 if gm.get('back') else min(0.0, fr.sg * (fr.F - (gl - fr.sg * gd['tw'] / 2 * IN)) / IN)      # (a channel's back is where the box ends: v2.10.2)
                    tab(fr, m, end, dict(n=3, p=3, t=3 / 8, d=0.875, a=a_w + 2.5, cols=2), f'{src0}: 6-AB2-73 / 73.1 detail 170A: PL P 3/8 welded to the girder\'s web, K 6 - 7/8" A325 @ 3" c-c in two lines 3" apart', tag, a_from=a_w)
                elif det == '220A' and SIDE.get('220A'):
                    # v2.5.6: 2619's right end (Book 5 220A): the beam passes 604's face on its way to 2754's web; the seat on the
                    # column it passes (6-AB1-27), its end bearing against the girder's web (no other hardware scheduled)
                    pa_ = m[end][fr.ax]; best = None
                    for cid_, c_ in CB.items():
                        ca_, cl_ = (c_['x'], c_['z'])[fr.ax], (c_['x'], c_['z'])[1 - fr.ax]
                        half_ = (c_['sx'] if fr.ax == 1 else c_['sz']) / 2; hal_ = (c_['sx'] if fr.ax == 0 else c_['sz']) / 2
                        if abs(ca_ - pa_) < 3.0 and 0 <= abs(cl_ - fr.lat) - half_ < 1.0 and (best is None or abs(ca_ - pa_) < best[0]): best = (abs(ca_ - pa_), cid_)
                    if best: side(fr, m, end, SIDE['220A'], best[1], f'{src0}: {SIDE["220A"]["src"]} (at {best[1]}, the column the beam passes)', tag, 0.0)
                elif det in ('450', '464'):
                    # v2.5.6: 6-AB2-101 (WTCI-22 p106) detail 450, the box beam's ends: L6 x 3 1/2 x 3/8 each side, the 6" leg welded on the
                    # box's side plate, the 3 1/2" leg on the girder's web; 3 - 3/4" A325 @ 5" each side, 4 3/4" each side of the beam's
                    # centre line.  The angle's length not scheduled: 10" + 1 1/4" each end (ASSUMED)
                    d, bf, tf, tw = dims(m); T = m['top']; B = T - d * IN; t = 3 / 8; L = 12.5
                    lo, hi = B + 0.5 * IN, T - 0.5 * IN
                    if gd: lo, hi = max(lo, gd['lo']), min(hi, gd['hi'])
                    L = min(L, (hi - lo) / IN); em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
                    src = f'{src0}: 6-AB2-101 detail 450: L6 x 3 1/2 x 3/8 each side (6" leg welded to the box), 3 - 3/4" A325 @ 5" each side, 4 3/4" off the beam\'s centre line (the angle 12 1/2" long, ASSUMED)' + (' (detail 464 has no sheet in Book 6: built as 450, ASSUMED)' if det == '464' else '')
                    # the box stops short of the girder's web (it is not coped: at the flanges' edges); the 6" legs reach past its end to
                    # the web, the 3 1/2" legs on the web
                    a_w = 0.0
                    if gd:
                        gm = gd['m']; gax = axis(gm); gl = gm['a'][1 - gax] + (fr.lat - gm['a'][gax]) * gd.get('slope', 0.0)
                        a_w = 0.0 if gm.get('back') else min(0.0, fr.sg * (fr.F - (gl - fr.sg * gd['tw'] / 2 * IN)) / IN)      # (a channel's back is where the box ends: v2.10.2)
                    for sd in (-1, 1):
                        s0_, s1_ = sorted([sd * bf / 2, sd * (bf / 2 + 3.5)]); w0_, w1_ = sorted([sd * bf / 2, sd * (bf / 2 + t)])
                        fr.box(a_w, a_w + t, s0_, s1_, e0, e1, src, tag + ':angle'); fr.box(a_w + t, a_w + 6, w0_, w1_, e0, e1, src, tag + ':angle')
                        for e_ in rows(3 if L >= 12 else 2, 5, em):
                            if gd:
                                wl = fr.lat + sd * 4.75 * IN
                                if not (gd['span'][0] + 0.75 * IN <= wl <= gd['span'][1] - 0.75 * IN): continue
                                fr.bolt(a_w, sd * 4.75, e_, 'a', a_w + t, a_w - gd['tw'], 0.75, src)
                elif det in ANG287:
                    # v2.5.6: 6-AB1-94 – 94.3 (WTCI-20 p236 – 239) 287A – D, the two beams framing into the girder beside the column (plan):
                    # 4L-4 x 3 1/2 x 0'-8 1/2", bolts K @ 3" each leg back to back through the girder's web
                    n_, db_, t_ = ANG287[det]
                    Lb_, Lo_, Lm_ = {'222A': (4, 4, 9), '222B': (4, 4, 9), '208A': (3.5, 3.5, 8.5)}.get(det, (3.5, 4, 8.5))
                    txt = ANG287_TXT.get(det) or f'6-AB1-94 / 94.3 detail {det}: angles {"U" if det in ("287A", "287B") else "Q"} 4L-4 x 3 1/2 x {"5/16" if det == "287D" else "7/16"} x 0\'-8 1/2", bolts K 3 - {"3/4" if det == "287D" else "1"}" A325 @ 3" each leg'
                    web_angles(fr, m, end, n_, t_, Lb_, Lo_, db_, f'{src0}: {txt}', tag, gird=gd, Lmax=Lm_, plan=PLANOF.get((i, end)))
                elif det in BIG472:
                    n_, t_, Lb_, Lo_, db_, Lm_, c_, txt = BIG472[det]
                    pl_ = PLANOF.get((i, end))
                    if pl_ and pl_['k'] < 2: pl_ = None
                    web_angles(fr, m, end, n_, t_, Lb_, Lo_, db_, f'{src0}: {txt}' + (' (rows matched to the beam back to back on this web)' if pl_ else ''), tag, gird=gd, Lmax=Lm_, cols=c_, plan=pl_)
                elif det in KIPS or det in ('217A', '213B', '525A', '528A', '350A', '513A'):
                    t, Lb, n, db, nm = 5 / 16, 3.5, 2, 0.75, f'the standard framed connection for {det} (2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3", Book 20 note 5)'
                    if det in ('217A', '213B'): nm = f'detail {det}: this beam on the 26.5K standard connection (2L4 x 3 1/2 x 5/16, 2 rows 3/4" A325)'
                    if det == '525A': t, n, db, nm = 3 / 8, 3, 0.875, '6-AB2-170 detail 525A (section c-c): 2L4 x 3 1/2 x 3/8, 3 - 7/8" A325 @ 3" each leg'
                    if det == '528A': nm = '6-AB2-173 detail 528A: 2L4 x 3 1/2 x 5/16, 2 - 3/4" A325 @ 3"'
                    if det == '513A': nm = '6-AB2-160 detail 513A: the standard connection drawn (17.4K: 2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3") into 5842\'s web'
                    if det == '350A': n, nm = 3, '6-AB1-157.3 detail 350A: angles R 2L4 x 3 1/2 x 5/16 x 0\'-8 1/2", 3 - 3/4" A325 each leg (M)'
                    if det in KIPS and m['shape'] in ('16WF36', '16WF40', '16WF45', '18WF50', '14WF30', '16B26') and det != '17.4K': n = 3
                    if det in KIPN and det not in ('17.4K', '26.5K', '27.0K', '18.0K', '30K'):
                        n, db, t = KIPN[det]; nm = kip_name(det)
                    pl_ = PLANOF.get((i, end))
                    if pl_ and pl_['k'] < 2: pl_ = None
                    web_angles(fr, m, end, n, t, Lb, 4, db, f'{src0}: {nm}' + (' (rows matched to the beam back to back on this web)' if pl_ else ''), tag, gird=gd, plan=pl_)
                elif det in ('503A', '503B'):
                    n, db = (3, 1.0) if det == '503A' else (2, 0.875)
                    web_angles(fr, m, end, n, 7 / 16, 4, 4, db, f'{src0}: 6-AB2-153 / 153.1 detail {det}: L4 x 4 x 7/16 on this beam (welded), {n} - {"1" if db == 1 else "7/8"}" bolts @ 3" through the deeper beam\'s web', tag, gird=gd, one=True)
                elif det in ('170G',):
                    sp = TAB[det]
                    # the plate's bolts are this beam's; the plate is welded to the girder's web (a = 0)
                    tab(fr, m, end, sp, f'{src0}: {sp["src"]}', tag)
                else: built = False
            elif kind == 'pipe':
                if det in TAB:
                    R = 1.75 if abs(e['at'][0] - extra['x73']) < 0.1 else 2.0
                    a0 = -(R - math.sqrt(R * R - (tw / 2) ** 2))
                    tab(fr, m, end, TAB[det], f'{src0}: {TAB[det]["src"]}', tag, a_from=a0)
                else: built = False
            elif kind == 'post':
                at = e['at']
                if det in ('503A', '503B', '504'):
                    # v2.4.1: 6-AB2-153 (503A / 503B, section a-a; 504A, section b-b) govern the post the deeper beam sits on: PL P 1/2 (503A, 504)
                    # or 5/8 (503B) on the pipe, 2 - 3/4" bolts through it and the bottom flange (v2.2: 552's PL 3/4 and 4 bolts)
                    tP = {'503A': 0.5, '503B': 0.625, '504': 0.5}[det]
                    post_bolts(fr, m, at, tP, 1, 0.0, f'{src0}: 6-AB2-153 / 153.1 detail {det}: the beam on the post\'s PL P {"5/8" if tP > 0.6 else "1/2"}, 2 - 3/4" A325 through it and the bottom flange (section {"b-b" if det == "504" else "a-a"})', tag)
                elif det == '508':
                    T = m['top']; g = gage(bf); src = f'{src0}: 6-AB2-156 detail 508: the hanger\'s PL 3/4 on the top flange (the beam 4 3/4" past the pipe), 4 - 7/8" A325 3 1/2" each way'
                    ac = abs((at[0], at[1])[fr.ax] - fr.F) / IN
                    fr.box(0, 2 * ac, -bf / 2, bf / 2, T, T + 0.75 * IN, src, tag + ':plate')          # (v2.8.8: as wide as the beam, the bolts on its gage, as drawn)
                    for da in (-3.5, 3.5):
                        for sv in (-g / 2, g / 2): fr.bolt(ac + da, sv, None, 'e', T + 0.75 * IN, T - tf * IN, 0.875, src)
                    pipes.append(dict(x=at[0], z=at[1], e0=round(T + 0.75 * IN, 5), hang=True, carries=m['no'], g=fr.g))
                else: built = False
            elif kind == 'beside' and det not in SIDE and det != '350A':
                built = False       # v2.5.4: a beside-the-column detail not read yet is left out (no 220A stand-in)
            elif kind == 'beside':
                sp = SIDE.get(det) or SIDE['220A']
                c = CB[e['id']]; half_along = (c['sx'] if fr.ax == 0 else c['sz']) / 2 / IN
                a_c = max(min(half_along / 2, half_along - 1.0), 6.0) if half_along > 7.5 else max(half_along - 1.0, 3.0)
                a_c += e.get('past', 0.0)          # an end run on past the column's centre line (5910 at 500, v2.2.6)
                into = None
                if det == '350A':
                    for o in members:
                        for oe in ('a', 'b'):
                            oen = o['ends'].get(oe)
                            if oen and oen.get('to') == 'beam' and oen.get('id') == m['no'] and abs(o[oe][fr.ax] - m[end][fr.ax]) < 2.5 \
                                    and axis(o) != axis(m):
                                into = o[oe][fr.ax]; oth = o['b' if oe == 'a' else 'a']; fside = 1 if oth[1 - fr.ax] > fr.lat else -1
                if into is not None:
                    sdir = seat350(fr, m, end, e['id'], f'{src0}: 6-AB1-157.2 / .3 detail 350A (section b-b, the beam taking 5893): PL N 1/2 seat on PL O 1/2, A 1\'-0", bolts N 2 - 3/4"; angle S 5 x 3 1/2 x 5/16 x 0\'-6", 2 - 3/4"; PL M 1/2 in the web (Detail 1)', tag, a_c, into, fside)
                else:
                    sdir = side(fr, m, end, sp, e['id'], f'{src0}: {sp["src"]}', tag, a_c)
                # its partner butting at the same centre line: one splice
                for j, o in enumerate(members):
                    if j == i or axis(o) != axis(m): continue
                    for oe in ('a', 'b'):
                        oen = o['ends'].get(oe)
                        if oen and oen.get('to') == 'beside' and oen.get('id') == e['id'] and abs(o[oe][fr.ax] - m[end][fr.ax]) < 1e-3 \
                                and abs(o[oe][1 - fr.ax] - m[end][1 - fr.ax]) < 0.05 and abs(o['top'] - m['top']) < 0.01 and (min(i, j), e['id']) not in done_splices:
                            done_splices.add((min(i, j), e['id']))
                            if det in SPLICE and SPLICE[det] is None: continue
                            spd = SPLICE.get(det) or SPLICE.get(o['sched']['left' if oe == 'a' else 'right']) or SPLICE['350B']
                            splice(fr, m, end, o, oe, spd, sdir, f'{m["no"]} / {o["no"]} at {e["id"]}: {spd["src"]}', f'conn:{m["no"]}{end}')
            elif kind == 'free':
                # a beam end running past the beam framing into it; a column it passes on the way (513A: 509)
                if det == '310A':
                    seat310(fr, m, end, f'{src0}: {SIDE["310A"]["src"]}', tag)
                elif det == '307A':
                    pc = passed_column(fr, m, end)
                    if pc: side(fr, m, end, SIDE['307A'], pc[0], f'{src0}: {SIDE["307A"]["src"]} (at {pc[0]}, the column it passes)', tag, 0.0)
                elif det == '329A':
                    pc = passed_column(fr, m, end)          # (v2.8.8: at the column it passes, 3'-0" back from its splice)
                    if pc: side(fr, m, end, SIDE['329A'], pc[0], f'{src0}: {SIDE["329A"]["src"]} (at {pc[0]}, the column it passes)', tag, 0.0)
                elif det in ('436A', '445A'):
                    # v2.5.8: 6-AB2-90 / 90.1 (WTCI-22 p100 / 101) 436A: the web splice to the member in line whose end meets this one
                    for j, o in enumerate(members):
                        if j == i or axis(o) != axis(m) or not o.get('shape'): continue
                        for oe in ('a', 'b'):
                            if abs(o[oe][fr.ax] - m[end][fr.ax]) < 0.02 and abs(o[oe][1 - fr.ax] - m[end][1 - fr.ax]) < 0.02 and (min(i, j), 'x' + str(round(m[end][fr.ax], 2))) not in done_splices:
                                done_splices.add((min(i, j), 'x' + str(round(m[end][fr.ax], 2))))
                                splice(fr, m, end, o, oe, SPLICE[det], 1, f'{m["no"]} / {o["no"]}: {SPLICE[det]["src"]}', f'conn:{m["no"]}{end}')
                elif e.get('side'):
                    a_c = abs(e['at'] - fr.F) / IN
                    side(fr, m, end, SIDE['513A'], e['side'], f'{src0}: {SIDE["513A"]["src"]}', tag, a_c)
            elif kind == 'under':
                g = next(members[j] for j in by_no[e['girder']] if axis(members[j]) != axis(m) and abs(members[j]['a'][fr.ax] - e['at']) < 1e-3)
                src = f'{src0}: 6-AB2-108 detail 457A: {g["no"]} on this beam, 4 - 3/4" bolts through both flanges, stiffeners P / Q 3/8 both sides of both webs'
                ac = abs(e['at'] - fr.F) / IN
                stiffeners(fr, m, ac, 3 / 8, src, tag)
                gi = members.index(g); gax = axis(g)
                # the girder's stiffeners over this beam's web: in the girder's frame, at this beam's line
                gfr = Fr(gax, 1, fr.lat, (g['a'][1 - gax]), f'm{i}{end}')
                gd, gbf, gtf, gtw = dims(g)
                for sd in (-1, 1):
                    kk = K.get(g['shape'], gtf + 0.5); r = kk - gtf; GT = g['top']; GB = GT - gd * IN
                    s0, s1 = sorted([sd * (gtw / 2 + r), sd * gbf / 2]); gfr.box(-3 / 16, 3 / 16, s0, s1, GB + gtf * IN, GT - gtf * IN, src, tag + ':stiffener')
                    s0, s1 = sorted([sd * gtw / 2, sd * (gtw / 2 + r)]); gfr.box(-3 / 16, 3 / 16, s0, s1, GB + kk * IN, GT - kk * IN, src, tag + ':stiffener')
                T = m['top']; gB = g['top'] - gd * IN
                gg = gage(min(bf, gbf))
                for da in (-gbf / 4 - 0.3, gbf / 4 + 0.3):
                    for sv in (-gg / 2, gg / 2): fr.bolt(ac + da, sv, None, 'e', T - tf * IN, gB + gtf * IN, 0.75, src)
            else: built = False
            counts[det] = counts.get(det, 0) + (1 if built else 0)
            if not built: notes.append(f'{m["no"]} {end} ({kind}, {det}): no connection built')
    # 507: 5930 over its east post (6-AB2-155): the post's plate, 4 - 3/4" bolts 3" each way
    for p in posts:
        for i, m in enumerate(members):
            if m.get('sched') and m['sched'].get('right') == '507' and p['carries'] == [m['no']] and abs(p['x'] - m['b'][0]) < 2 and abs(p['z'] - m['b'][1]) < 0.1:
                fr = frame(i, 'b')
                post_bolts(fr, m, (p['x'], p['z']), 0.5, 2, 3.0, f'{m["no"]} right end over its post: 6-AB2-155 detail 507, the beam on the post\'s 1/2" plate, 4 - 3/4" A325 3" each way', f'conn:{m["no"]}b')
                counts['507'] = counts.get('507', 0) + 1

    # RULES 114 (v2.4.1): two beams framing into one girder's web from its two sides a few inches apart (5860 / 5878 into 5893) have
    # their outstanding legs back to back over part of their width: where a bolt of one and a bolt of the other through the web lie
    # within 2 1/2" of each other at one height, the two are one bolt through both legs, set between them (v2.8.7: 2 3/4" where each stands on the other beam's web and could only be left out: 5854 / 5838 on B5's 5886).
    def axis_lat(b): return 0 if b['ax'] == 2 else 1      # the index in p of the across-the-web coordinate (x for z bolts, z for x bolts)
    def in_web(b, q, k):
        g = str(q['g']); return g[1:-1].isdigit() and g[-1] in 'ab' and abs(b['p'][k] - members[int(g[1:-1])][g[-1]][k]) < 1.2 * IN
    used = set()
    # v2.8.2: a 472G's 1" bolts and a 450's 3/4" ones from the two sides of one 24I's web, closer than their heads allow: one 1" bolt, on the 450's
    # line (its leg is 3 1/2" wide, the 472's 8") at the 472's height (its angle is 6" high, the 450's 12 1/2")
    for i_, b1 in enumerate(bolts):
        if b1['ax'] == 1 or 'detail 472G' not in b1['src']: continue
        k_ = axis_lat(b1); near = [(j_, b2) for j_, b2 in enumerate(bolts) if j_ not in used and b2['ax'] == b1['ax'] and 'detail 450' in b2['src'] and abs(b2['c0'] - b1['c0']) < 4 * IN
                                   and ((b1['p'][0] - b2['p'][0]) ** 2 + (b1['p'][1] - b2['p'][1]) ** 2) ** .5 < 2.4 * IN]
        if not near: continue
        j_, b2 = min(near, key=lambda q: abs(q[1]['p'][0] - b1['p'][0]) + abs(q[1]['p'][1] - b1['p'][1])); used.add(j_); b1['p'][k_] = b2['p'][k_]
        lo1, hi1 = sorted((b1['c0'], b1['c1'])); lo2, hi2 = sorted((b2['c0'], b2['c1']))
        b1['c0'], b1['c1'] = (min(lo1, lo2), max(hi1, hi2)) if b1['c0'] < b1['c1'] else (max(hi1, hi2), min(lo1, lo2))
        b1['src'] += ' + ' + b2['src'].split(':')[0] + ' (one bolt through both legs, back to back, RULES 114)'
    # ... and a 26.5K's 3/4" ones whose 4" leg laps a 450's (3141 beside 91 on 3151): on one line in the middle of the lap, through both legs
    legs = {}
    for p in parts:
        if p['tag'].endswith(':angle') and ('detail 450' in p['src'] or 'support 26.5K' in p['src']):
            for ax_ in (0, 2):
                if p['hi'][ax_] - p['lo'][ax_] < .7 * IN: legs.setdefault(ax_, []).append(p)
    for ax_, L_ in legs.items() if (extra or {}).get('lap') else ():          # (B1 on: B2's one such place, 2612 into 4889, keeps its slid bolts)
        o = 2 - ax_
        for p in L_:
            for q in L_:
                if 'support 26.5K' not in p['src'] or 'detail 450' not in q['src'] or abs(p['lo'][ax_] - q['lo'][ax_]) > 2 * IN or min(p['hi'][1], q['hi'][1]) - max(p['lo'][1], q['lo'][1]) < IN: continue
                l0, l1 = max(p['lo'][o], q['lo'][o]), min(p['hi'][o], q['hi'][o])
                if l1 - l0 < IN: continue
                ins = lambda b, r: b['ax'] == ax_ and b['g'] == r['g'] and r['lo'][o] < b['p'][0 if ax_ == 2 else 1] < r['hi'][o] and r['lo'][1] < b['p'][1 if ax_ == 2 else 0] < r['hi'][1] and min(abs(b['c0'] - r['lo'][ax_]), abs(b['c0'] - r['hi'][ax_])) < .1 * IN
                k_, h_ = (0, 1) if ax_ == 2 else (1, 0); mine = [b for b in bolts if ins(b, p)]
                for b in mine: b['p'][k_] = round((l0 + l1) / 2, 5); b['src'] += '; on the middle of its leg\'s lap with the 450\'s behind the web, through both'
                for j_, b2 in enumerate(bolts):
                    if j_ not in used and ins(b2, q) and any(abs(b2['p'][h_] - b['p'][h_]) < 2 * IN for b in mine): used.add(j_)
    NB = Near(plan_of(b) for b in bolts)
    for i_, b1 in enumerate(bolts):
        if i_ in used or b1['ax'] == 1: continue
        for j_ in [j for j in NB.near(*plan_of(b1), 1.) if j > i_]:
            b2 = bolts[j_]
            if j_ in used or b2['ax'] != b1['ax'] or b2['g'] == b1['g'] or abs(b2['d'] - b1['d']) > 1e-6: continue
            k_ = axis_lat(b1); o_ = 1 - k_
            if abs(b1['p'][o_] - b2['p'][o_]) > 0.05 * IN or abs(b1['p'][k_] - b2['p'][k_]) > (2.75 if in_web(b1, b2, k_) and in_web(b2, b1, k_) else 2.5) * IN or abs(b1['p'][k_] - b2['p'][k_]) < 1.0 * IN: continue
            lo1, hi1 = sorted((b1['c0'], b1['c1'])); lo2, hi2 = sorted((b2['c0'], b2['c1']))
            if lo2 > hi1 + 0.6 * IN or lo1 > hi2 + 0.6 * IN: continue
            # (v2.8.2: not where either already has its own partner on the same line: 364B's two rows 2 1/2" apart)
            if any(b3['ax'] == b1['ax'] and b3['g'] != q_['g'] and abs(b3['p'][o_] - q_['p'][o_]) < .05 * IN and abs(b3['p'][k_] - q_['p'][k_]) < .2 * IN and abs(b3['c0'] - q_['c0']) < 4 * IN for q_ in (b1, b2) for b3 in (bolts[k3] for k3 in NB.near(*plan_of(q_), 1.5))): continue
            mid = round((b1['p'][k_] + b2['p'][k_]) / 2, 5)
            b1['p'][k_] = mid; b1['c0'], b1['c1'] = (min(lo1, lo2), max(hi1, hi2)) if b1['c0'] < b1['c1'] else (max(hi1, hi2), min(lo1, lo2))
            b1['src'] += ' + ' + b2['src'].split(':')[0] + ' (one bolt through both legs, back to back, RULES 114)'
            used.add(j_); break
    bolts[:] = [b for i_, b in enumerate(bolts) if i_ not in used]
    # a bolt whose nut (or head) would stand in a plate or web on its line goes through it (a girder's web taking ends from both sides,
    # angles back to back): its grip runs on to that part's far face.  Then bolts on one line (1/8") whose grips meet are one bolt.
    obst = [(p['lo'], p['hi']) for p in parts if not p.pop('skewed', 0)]          # (a skewed plate's box is not its shape: its own bolts are set for it)
    for m in members:
        if not m.get('shape'): continue
        d, bf, tf, tw = dims(m); ax = axis(m); T = m['top']
        a0, a1 = sorted([m['a'][ax], m['b'][ax]]); lat = m['a'][1 - ax]
        if m.get('kind') == 'chan': lat += m.get('back', 1) * (bf / 2 - tw / 2) * IN      # (a channel's web: at its back)
        if m.get('kind') == 'box': continue                                                 # (a box: its two side plates, not a web on its line)
        if abs(m['b'][1 - ax] - m['a'][1 - ax]) > 0.01: continue                            # (a skewed web: its bolts' grips take its skew, v2.5.4)
        lo3 = [0, T - (d - tf) * IN, 0]; hi3 = [0, T - tf * IN, 0]
        if ax == 0: lo3[0], hi3[0], lo3[2], hi3[2] = a0, a1, lat - tw / 2 * IN, lat + tw / 2 * IN
        else: lo3[2], hi3[2], lo3[0], hi3[0] = a0, a1, lat - tw / 2 * IN, lat + tw / 2 * IN
        obst.append((lo3, hi3))
    def coord(b):
        o = [i for i in range(3) if i != b['ax']]; v = [0, 0, 0]; v[o[0]], v[o[1]] = b['p']; return v
    NO = Near((lo[0], lo[2], hi[0], hi[2]) for lo, hi in obst)
    for b in bolts:
        v = coord(b); o = [i for i in range(3) if i != b['ax']]
        af, hh, nh = (x * IN for x in HEX[b['d']])
        for which, reach in (('c1', nh + 0.3 * IN), ('c0', hh + 0.05 * IN)):
            for _ in range(4):
                c, other = b[which], b['c0' if which == 'c1' else 'c1']; dr = 1 if c > other else -1
                ext = None
                for lo, hi in (obst[k3] for k3 in NO.near(*plan_of(b), .5)):
                    if not all(lo[k] + 1e-4 < v[k] < hi[k] - 1e-4 for k in o): continue
                    near, far = (lo[b['ax']], hi[b['ax']]) if dr > 0 else (hi[b['ax']], lo[b['ax']])
                    if (near - c) * dr > -1e-4 and (near - c) * dr < reach and (far - c) * dr > 1e-4:
                        ext = far if ext is None or (far - ext) * dr > 0 else ext
                if ext is None: break
                b[which] = round(ext, 5)
    merged = []; NM = Near()
    for b in bolts:
        lo, hi = sorted((b['c0'], b['c1'])); head_lo = b['c0'] < b['c1']
        for q in (merged[k3] for k3 in NM.near(*plan_of(b), .5)):
            if q['ax'] == b['ax'] and abs(q['d'] - b['d']) < 1e-6 and abs(q['p'][0] - b['p'][0]) < 1.0 * IN and abs(q['p'][1] - b['p'][1]) < 1.0 * IN \
                    and lo <= q['hi'] + 1e-4 and hi >= q['lo'] - 1e-4:
                q['lo'], q['hi'] = min(q['lo'], lo), max(q['hi'], hi)
                if b['src'].split(':')[0] not in q['src']: q['src'] += ' + ' + b['src'].split(':')[0]
                k3 = merged.index(q); [NM.g.setdefault(c_, []).append(k3) for c_ in NM._cells(*plan_of(b)) if k3 not in NM.g.get(c_, ())]
                break
        else: merged.append(dict(b, lo=lo, hi=hi, head_lo=head_lo)); NM.add(*plan_of(b))
    # a head or nut that would still stand in a plate or a beam beside its line (not one it passes through): that bolt is left out
    CORNER = [1.05]                 # (how far a head reaches, of half its width across flats; its corners 1.155)
    def hw(q):
        o = [i for i in range(3) if i != q['ax']]; v = [0, 0, 0]; v[o[0]], v[o[1]] = q['p']
        af, hh, nh = (x * IN for x in HEX[q['d']]); r = af / 2 * CORNER[0]
        c0, c1 = (q['lo'], q['hi']) if q['head_lo'] else (q['hi'], q['lo']); dr = 1 if c1 > c0 else -1
        out = []
        for a, b2 in ((c0 - dr * hh, c0), (c1, c1 + dr * (nh + 0.25 * IN))):
            lo3, hi3 = list(v), list(v)
            for k in o: lo3[k] -= r; hi3[k] += r
            lo3[q['ax']], hi3[q['ax']] = min(a, b2), max(a, b2)
            out.append((lo3, hi3))
        return out
    dropped = []
    keep = []
    # v2.5.4: the beams' flanges too (a nut on a girder's far side standing in the bottom flange of a shallow beam framing in there)
    FLG = []
    for m in members:
        if not m.get('shape') or m.get('kind') == 'box': continue
        d, bf, tf, tw = dims(m); ax = axis(m); T = m['top']; lat = m['a'][1 - ax]
        if abs(m['b'][1 - ax] - lat) > 0.01: continue
        lo_a, hi_a = sorted([m['a'][ax], m['b'][ax]])
        ea_, eb_ = (m['ends'].get('a') or {}), (m['ends'].get('b') or {})
        e_lo, e_hi = (ea_, eb_) if m['a'][ax] <= m['b'][ax] else (eb_, ea_)
        if m.get('kind') == 'chan':
            sgb = m.get('back', 1); wb = lat + sgb * bf / 2 * IN; l0, l1 = sorted([wb, wb - sgb * bf * IN])
        else: l0, l1 = lat - bf / 2 * IN, lat + bf / 2 * IN
        for el0, el1, key in ((T - tf * IN, T, 'tf'), (T - d * IN, T - (d - tf) * IN, 'bf')):
            a0_, a1_ = lo_a + (e_lo.get(key) or 0), hi_a - (e_hi.get(key) or 0)
            if a1_ - a0_ < 1e-4: continue
            lo3 = [0, el0, 0]; hi3 = [0, el1, 0]
            if ax == 0: lo3[0], hi3[0], lo3[2], hi3[2] = a0_, a1_, l0, l1
            else: lo3[2], hi3[2], lo3[0], hi3[0] = a0_, a1_, l0, l1
            FLG.append((lo3, hi3))
    ALL = obst + FLG; NA = Near((lo[0], lo[2], hi[0], hi[2]) for lo, hi in ALL); BYG = {}
    for pt in parts: BYG.setdefault(pt['g'], []).append(pt)
    def clash(q):
        for lo3, hi3 in hw(q):
            for lo, hi in (ALL[k3] for k3 in NA.near(lo3[0], lo3[2], hi3[0], hi3[2], .01)):
                if all(lo3[k] < hi[k] - 2e-4 and hi3[k] > lo[k] + 2e-4 for k in range(3)): return True
        return False
    def held(q):
        """the bolt still passes through a plate or angle leg of its own connection"""
        o = [i for i in range(3) if i != q['ax']]; v = [0, 0, 0]; v[o[0]], v[o[1]] = q['p']
        for pt in BYG.get(q['g'], ()):
            if all(pt['lo'][k] + 0.5 * IN <= v[k] <= pt['hi'][k] - 0.5 * IN for k in o) and min(pt['hi'][q['ax']], q['hi']) > max(pt['lo'][q['ax']], q['lo']) - 1e-4: return True
        return False
    slid = []
    for q in merged:
        bad = clash(q)
        if bad:
            # v2.4.1 (RULES 114, a bolt never left out): slide it along its plate by up to 2 1/2", the least that clears what stands beside it
            # (a framing beam's web over a seat, a neighbour's angle leg, a stiffener) and keeps it in its own plate
            p0 = list(q['p']); fix = None
            for step in range(1, 11):
                for k in (0, 1):
                    for sg in (1, -1):
                        q['p'] = list(p0); q['p'][k] = round(p0[k] + sg * step * 0.25 * IN, 5)
                        if not clash(q) and held(q): fix = (k, sg * step * 0.25); break
                    if fix: break
                if fix: break
            if fix: bad = False; slid.append(f'{q["src"].split(":")[0]} ({fix[1]:+.2f}")'); q['src'] += f'; slid {fix[1]:+.2f}" along its plate clear of what stands beside it (v2.4.1)'
            else: q['p'] = p0
        if bad: dropped.append(q['src'].split(':')[0])
        else: keep.append(q)
    if FINE['toe'] >= 1:
        # v2.8.5: a bolt through the legs of two ends' angles, back to back on a girder's web, stands 1" from the nearest edge of either where their lap is
        # wide enough, in the middle of the lap where it is not
        CORNER[0] = 1.16; moved = 0; legs2 = [p_ for p_ in parts if p_['tag'].endswith(':angle')]; NL = Near((p_['lo'][0], p_['lo'][2], p_['hi'][0], p_['hi'][2]) for p_ in legs2)
        for q in keep:
            if q['ax'] == 1: continue
            o_ = 2 - q['ax']; k_ = 0 if q['ax'] == 2 else 1; c = q['p'][k_]; h = q['p'][1 - k_]
            on = [p_ for p_ in (legs2[k3] for k3 in NL.near(*plan_of(dict(q, c0=q['lo'], c1=q['hi'])), .1)) if p_['hi'][q['ax']] - p_['lo'][q['ax']] < 1.1 * IN and p_['lo'][o_] < c < p_['hi'][o_] and p_['lo'][1] < h < p_['hi'][1] and p_['lo'][q['ax']] < q['hi'] + 1e-3 and p_['hi'][q['ax']] > q['lo'] - 1e-3]
            if len({p_['g'] for p_ in on}) < 2: continue
            l0, l1 = max(p_['lo'][o_] for p_ in on), min(p_['hi'][o_] for p_ in on)
            if min(c - l0, l1 - c) > .95 * IN: continue
            to = min(max(c, l0 + IN), l1 - IN) if l1 - l0 >= 2 * IN else (l0 + l1) / 2; best = c
            for f_ in range(1, 17):
                q['p'][k_] = round(c + (to - c) * f_ / 16, 5)
                if clash(q): break
                best = q['p'][k_]
            q['p'][k_] = best; moved += abs(best - c) > 1e-6
        CORNER[0] = 1.05
        if moved: notes.append(f'{moved} bolts through the angles of two ends moved on the lap of their legs, 1" from its edges or on its middle (v2.8.5)')
    if slid: notes.append(f'{len(slid)} bolts slid along their plates clear of a web, leg or stiffener beside them: ' + '; '.join(slid)[:700])
    merged = keep
    if dropped: notes.append(f'{len(dropped)} bolts left out (their head or nut would stand in a plate or web beside them): ' + '; '.join(sorted(set(dropped)))[:600])
    out_b = []
    for q in merged:
        c0, c1 = (q['lo'], q['hi']) if q['head_lo'] else (q['hi'], q['lo'])
        out_b.append(dict(ax=q['ax'], p=q['p'], c0=round(c0, 5), c1=round(c1, 5), d=q['d'], flat=q['flat'], g=q['g'], src=q['src']))
    out_b += skewb
    notes.append('connections: ' + ', '.join(f'{k} x{v}' for k, v in sorted(counts.items())) + f'; {len(parts)} plates / angle legs, {len(out_b)} bolts')
    # v2.5.4: two connections' angles crowding one web (an end framing in a few inches from another member's own end connection, 20-A-2):
    # the later angle's leg trimmed back 1/16" clear of the earlier one along the leg's length (the angle cut short, as fitted in the shop)
    trimmed = 0
    ang = [k for k, p_ in enumerate(parts) if p_['tag'].endswith(':angle') and 'poly' not in p_]
    NG = Near((parts[k]['lo'][0], parts[k]['lo'][2], parts[k]['hi'][0], parts[k]['hi'][2]) for k in ang)
    for x_, k1 in enumerate(ang):
        p1 = parts[k1]
        for k2 in (ang[y_] for y_ in NG.near(p1['lo'][0], p1['lo'][2], p1['hi'][0], p1['hi'][2], .01) if y_ > x_):
            p2 = parts[k2]
            if p1['g'] == p2['g']: continue
            ov = [min(p1['hi'][c], p2['hi'][c]) - max(p1['lo'][c], p2['lo'][c]) for c in range(3)]
            if min(ov) < -1e-6 or sorted(ov)[1] < 1e-4: continue          # apart, or only an edge / corner in common
            c = max((0, 2), key=lambda c: p2['hi'][c] - p2['lo'][c])        # the leg's long horizontal extent
            if p2['lo'][c] < p1['lo'][c]: p2['hi'][c] = round(min(p2['hi'][c], p1['lo'][c] - IN / 16), 5)
            else: p2['lo'][c] = round(max(p2['lo'][c], p1['hi'][c] + IN / 16), 5)
            p2['src'] += '; cut short 1/16" clear of the angle beside it'; trimmed += 1
    parts[:] = [p_ for p_ in parts if all(p_['hi'][c] - p_['lo'][c] > 1e-5 for c in range(3))]
    if trimmed: notes.append(f'{trimmed} angle legs cut short clear of another connection\'s angle on the same web')
    return dict(parts=parts, bolts=out_b, pipes=pipes, notes=notes)
