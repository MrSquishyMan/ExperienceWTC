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
  283 (6-AB1-90.6): 283I seat L7 x 4 x 3/8 x 0'-6", top L4 x 3 1/2 x 5/16 x 0'-5 1/2"; 283J one L8 x 4 x 1 (0'-6" / 7" / 9" for 8 / 10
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
HEX = {0.75: (1.25, 15 / 32, 47 / 64), 0.875: (1.4375, 35 / 64, 55 / 64), 1.0: (1.625, 39 / 64, 63 / 64), 1.125: (1.8125, 11 / 16, 1 + 7 / 64)}
def gage(bf_in):
    """the usual gage across a flange (inches)"""
    return 2.25 if bf_in < 4.5 else 2.75 if bf_in < 5.5 else 3.5 if bf_in < 6.8 else 4.0 if bf_in < 8.2 else 5.5

SEAT_L = {   # unstiffened seats: outstanding leg h, leg on the column v, t, length (or by shape), top angle (v, h, t, length), bolts in the seat
    '111H': dict(h=8, v=4, t=1, L=None, top=(5, 3.5, 5 / 16, 5.5), nb=4, src='6-AB2-13.2 detail 111H: seat L8 x 4 x 1 (0\'-5" / 0\'-8" by the beam), top L5 x 3 1/2 x 5/16 x 0\'-5 1/2", 4 + 2 - 3/4" A325'),
    '260C': dict(h=8, v=6, t=1, L=6, top=(4, 3, 5 / 16, 5.5), nb=4, src='6-AB1-65.3 detail 260C: seat L8 x 6 x 1 x 0\'-6" (the 8" leg out), top L4 x 3 x 5/16 (its length ASSUMED 5 1/2"), 4 + 2 - 3/4" A325'),
    '283I': dict(h=7, v=4, t=3 / 8, L=6, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-90.6 detail 283I: seat L7 x 4 x 3/8 x 0\'-6", top L4 x 3 1/2 x 5/16 x 0\'-5 1/2", 4 + 2 - 3/4" A325'),
    '105H': dict(h=7, v=4, t=7 / 8, L=6, top=(4, 4, 5 / 16, 5.5), nb=4, src='6-AB2-7.3 detail 105 A / H: seat L7 x 4 x 7/8 x 0\'-6" welded 1/2 to the column, 4 - 3/4" (3" / 3"), top L4 x 4 x 5/16 (its length per 6-AB1-1, 5 1/2"), 2 - 3/4"'),
    '106C': dict(h=7, v=4, t=7 / 8, L=6, top=(4, 4, 5 / 16, 4), nb=4, src='6-AB2-8.3 detail 106C: seat L7 x 4 x 7/8 x 0\'-6" welded 3/8 to the column, 4 - 3/4", top L4 x 4 x 5/16 x 0\'-4", 2 - 3/4"'),
    '753': dict(h=8, v=8, t=0.75, L=8, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-251 detail 753: seat L8 x 8 x 3/4 x 0\'-8", 4 - 3/4"; the top clip per 6-AB1-1 note 6 (5/16" min., leg on the column 3" min., 2 - 3/4", 1/4 weld): L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '217A': dict(h=8, v=4, t=1, L=8, top=(4, 4, 0.25, 4), nb=4, src='6-AB1-24.1 detail 217A: seat L8 x 4 x 1 x 0\'-8", top L4 x 4 x 1/4 x 0\'-4", 4 + 2 - 3/4"'),
    '213B': dict(h=8, v=4, t=1, L=8, top=(4, 4, 0.25, 4), nb=4, src='6-AB1-20.2 detail 213B: seat L8 x 4 x 1 x 0\'-8", top L4 x 4 x 1/4 x 0\'-4", 4 - 3/4" A325'),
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
    '750A': dict(Pa=6, tp=0.5, Qw=None, Qa=6, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.75, src='6-AB1-248 detail 750A: P 1/2, Q 1/2, A 0\'-10", B 0\'-6", K 4 - 3/4" (2 through Q and the flange 3" off the face, 2 in the top clip); top clip L (slotted, shimmed; its size per 6-AB1-1 L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '750B': dict(Pa=6, tp=0.5, Qw=None, Qa=6, tq=0.5, A=12, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.875, src='6-AB1-248 detail 750B: P 1/2, Q 1/2, A 1\'-0", B 0\'-6", K 4 - 7/8" (2 in the seat, 2 in the top clip); top clip L (slotted, shimmed; L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '751A': dict(Pa=4.5, tp=0.5, Qw=None, Qa=4.5, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=0.875, src='6-AB1-249 detail 751A: P 1/2, Q 1/2, A 0\'-10", B 0\'-4 1/2", K 4 - 7/8" (2 through Q and the flange, 3" apart, 2 in the top clip); top clip L with a shim (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '751B': dict(Pa=4.5, tp=0.5, Qw=None, Qa=4.5, tq=0.5, A=12, top=(4, 3.5, 5 / 16, 5.5), nb=2, db=1.125, src='6-AB1-249 detail 751B: P 1/2, Q 1/2, A 1\'-0", B 0\'-4 1/2", K 4 - 1 1/8" (2 through Q and the flange, 3" apart, 2 in the top clip); top clip L with a shim (L4 x 3 1/2 x 5/16 x 0\'-5 1/2", ASSUMED)'),
    '756A': dict(Pa=5.5, tp=0.5, Qw=None, Qa=5.5, tq=0.5, A=10, top=(4, 3.5, 5 / 16, 5.5), nb=4, src='6-AB1-254 detail 756A: PL P 1/2, PL Q 1/2, A 0\'-10", B 0\'-5 1/2", 4 - 3/4" (slotted in Q); top clip L ASSUMED L4 x 3 1/2 x 5/16 x 0\'-5 1/2"'),
    '528A': dict(Pa=6, tp=0.5, Qw=6, Qa=8, tq=0.5, A=9.5, top=(4, 3.5, 5 / 16, 6), nb=2, src='6-AB2-173 detail 528A: seat PL 6 x 1/2 x 0\'-8" on PL 6 x 1/2 x 0\'-9", top L4 x 3 1/2 x 5/16 x 0\'-6", 2 - 3/4" A325'),
    '238A': dict(tee=(10.03, 0.615, 5.0, 0.37), Qw=None, Qa=6.5, tq=3 / 8, A=10, B=6.5, top=(5, 3, 5 / 16, 5.5), nb=4, src='6-AB1-45 / 45.1 detail 238A: ST5WF27 under PL Q 3/8, A 0\'-10", B 0\'-6 1/2", top L5 x 3 x 5/16 (length ASSUMED 5 1/2"), 4 + 2 - 3/4"'),
    '238B': dict(tee=(10.03, 0.615, 5.0, 0.37), Qw=None, Qa=6.5, tq=3 / 8, A=10, B=6.5, top=(5, 3, 5 / 16, 5.5), nb=4, src='6-AB1-45 / 45.1 detail 238B: ST5WF27 under PL Q 3/8, A 0\'-10", B 0\'-6 1/2", top L5 x 3 x 5/16 (length ASSUMED 5 1/2"), 4 + 2 - 3/4"'),
}
KIPS = ('17.4K', '26.5K', '27.0K', '18.0K', '30K', '17.7K', '29.7K', '31.9K', '47.1K', '54.1K', '60.0K', '70.0K')
# v2.5.4 (B3): the kip reactions as the 1966 Manual's Table I (framed beam connections, bolted) gives them: rows of bolts, bolt
# diameter, angle thickness.  26.5K = 2 rows 3/4" A325 friction (13.25 k a bolt in double shear), 47.1K = 2 rows 1", 54.1K = 3 rows
# 7/8"; 17.4K / 17.7K the 2-row 3/4" connection held by the web's bearing (72.8 k/in x 0.24"); 29.7K / 31.9K 3 rows 3/4" (bearing on the
# web); 60.0K / 70.0K 3 rows 1" (70.7 k); the angle 5/16 for 3/4" bolts, 3/8 for 7/8", 7/16 for 1" (Table I-A's t, ASSUMED)
KIPN = {'17.4K': (2, 0.75, 5 / 16), '26.5K': (2, 0.75, 5 / 16), '27.0K': (2, 0.75, 5 / 16), '18.0K': (2, 0.75, 5 / 16), '30K': (2, 0.75, 5 / 16),
        '17.7K': (2, 0.75, 5 / 16), '29.7K': (3, 0.75, 5 / 16), '31.9K': (3, 0.75, 5 / 16), '47.1K': (2, 1.0, 7 / 16), '54.1K': (3, 0.875, 3 / 8),
        '60.0K': (3, 1.0, 7 / 16), '70.0K': (3, 1.0, 7 / 16)}
def kip_name(det):
    n, db, t = KIPN[det]; ds = {0.75: '3/4', 0.875: '7/8', 1.0: '1'}[db]; ts = {5 / 16: '5/16', 3 / 8: '3/8', 7 / 16: '7/16'}[t]
    return f'the standard framed connection for {det} (the 1966 Manual\'s Table I: {n} rows of {ds}" A325 @ 3", 2L4 x 3 1/2 x {ts}; Book 20 note 5)'
# 101B / 101D (6-AB2-2.1, WTCI-22 p5: the beam into a wide-flange column's web) and 102B (6-AB2-3.1, p8: into its flange): a stiffened
# seat, PL (the stiffener) 4" out (101D 6"), A deep by the beam, the seat PL the same thickness across the flange, 2 - 3/4" bolts top and
# bottom (the top clip per 6-AB1-1); the welds 5/16 (C.P. to the column)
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
    '350A': dict(t=0.5, n=3, p=3, d=0.75, src='6-AB1-157.3 detail 350A: L7 x 4 x 1/2 x 0\'-9" (Q) welded 3/8 to the column, 3 - 3/4" A325 @ 3" (L) through the web; its leg to the column cut to the gap here (ASSUMED)'),
    '350B': dict(t=0.5, n=3, p=3, d=0.75, src='6-AB1-157.1 detail 350B: L7 x 4 x 1/2 x 0\'-9" (Q / R) welded 3/8 to the column, 3 - 3/4" @ 3" (L / M) through the web; its leg to the column cut to the gap here (ASSUMED)'),
    '524A': dict(t=0.5, n=3, p=4, d=0.75, src='6-AB2-169 detail 524A: PL 1/2 welded to the column, 3 - 3/4" A325 @ 4"'),
    '525A': dict(t=0.5, n=3, p=4, d=0.75, src='6-AB2-170 detail 525A: PL 1/2 welded to the column, 3 - 3/4" A325 @ 4"'),
    '528A': dict(t=0.5, n=3, p=4, d=0.875, src='6-AB2-173 detail 528A: PL 1/2 welded to the column, 3 - 7/8" A325 @ 4"'),
    '513A': dict(t=5 / 8, n=2, p=5, d=0.875, src='6-AB2-160 detail 513A: PL 5/8 welded 5/16 to column 509\'s flange, 2 - 7/8" A325 @ 5" through the web (the reading ASSUMED, v2.2.6)'),
    '220A': dict(seat=True, tp=3 / 8, tq=3 / 8, tr=3 / 8, A=12, bar=(3, 5 / 16, 7), src='6-AB1-27 / 27.1 detail 220A (v2.4.1, all views read): the beam passing the box\'s face on PL Q 3/8 the column\'s width along (plan b-b), PL P 3/8 stiffeners A 1\'-0" deep under each side plate, 4 - 3/4" A325 (M) @ 3" symmetrical on the centre line; PL R 3/8 on the top flange the column\'s width along, C.P. to the column, PL S 3 x 5/16 x 0\'-7" on it'),
}
SPLICE = {   # the web splice of two beams butting at a column's centre line beside it
    '350A': dict(t=3 / 8, n=3, p=3, d=0.75, src='6-AB1-157.2 / .3 detail 350A: web splice PL P 3/8, 3 - 3/4" A325 @ 3" each side (K)'),
    '350B': dict(t=3 / 8, n=3, p=3, d=0.75, src='6-AB1-157.1 / .2 detail 350B: web splice PL P 3/8, 3 - 3/4" A325 @ 3" each side (K)'),
    '525A': dict(t=0.5, n=3, p=4, d=0.75, src='6-AB2-170 detail 525A (section a-a): splice PL 1/2, 3 - 3/4" A325 @ 4" each side'),
    '524A': dict(t=0.5, n=3, p=4, d=0.75, src='6-AB2-169 detail 524A: splice PL 1/2, 3 - 3/4" A325 @ 4" each side (ASSUMED as 525A)'),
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
    '755': dict(t=7 / 8, n=2, p=3, d=1.0, a=1.5, cols=2, src='6-AB1-253 detail 755 (v2.4.1): PL P 7/8 welded C.P. to the column, 6" out (1 1/2" + 3" + 1 1/2"), 4 - 1" bolts K 3" x 3" (slotted in P)'),
}


def build(members, posts, sh, axis, CB, col_face, extra=None):
    parts, bolts, pipes, notes = [], [], [], []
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
    def top_angle(fr, m, spec, src, tag, wmax=(-99, 99)):
        v, h, t, L = spec; d, bf, tf, tw = dims(m); T = m['top']
        # v2.4.4 (the bare-steel audit): the leg up the column stays under the slab's top, 4" over the beam (6-AB2-13.2's elevation draws
        # it short, welded 1/4 to the column, the bolts in the leg on the flange): the shorter leg up, the longer on the flange
        if v > 4 and h < v: v, h = h, v
        s0, s1 = span_of(L, wmax, 3.5)
        fr.box(0, h, s0, s1, T, T + t * IN, src, tag + ':top')
        fr.box(0, t, s0, s1, T + t * IN, T + v * IN, src, tag + ':top')
        g = gage(bf)
        for sv in (-g / 2, g / 2):
            if not (s0 + 0.6 <= sv <= s1 - 0.6) or abs(sv) > bf / 2 - 0.5: continue
            fr.bolt(h - 1.75 if h >= 3.5 else h / 2 + t / 2, sv, None, 'e', T + t * IN, T - tf * IN, 0.75, src)

    def seat_bolts(fr, m, along_len, nb, c0, src, a0=0.0, s0=-99, s1=99, db=0.75):
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN; g = gage(bf)
        rws = [a0 + 3.0, a0 + 6.0] if (nb >= 3 and along_len >= 7) else [a0 + 2.5, a0 + 5.5] if (nb >= 3 and along_len >= 6.75) else \
            [a0 + along_len / 2 - 1.5, a0 + along_len / 2 + 1.5] if nb >= 3 else [a0 + (2.5 if along_len >= 4 else along_len / 2 + 0.25)]
        # (v2.5.4: a seat shorter than the two rows 3" apart from 2 1/2" (751A / B's 4 1/2"): the rows @ 3" centred on it)
        for k, a in enumerate(rws):
            for sv in (-g / 2, g / 2):
                if nb == 3 and k == 1 and sv < 0: continue
                if s0 + 0.6 <= sv <= s1 - 0.6: fr.bolt(a, sv, None, 'e', c0, B + tf * IN, db, src)

    def seat_angle(fr, m, sp, src, tag, wmax=(-99, 99), wface=None):
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN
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
        top_angle(fr, m, sp['top'], src, tag, wface or wmax)

    def stiff_seat(fr, m, sp, src, tag, wmax=(-99, 99), cside=0, wface=None):
        d, bf, tf, tw = dims(m); B = m['top'] - d * IN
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
        else:
            fr.box(0, sp['Pa'], sc_st - sp['tp'] / 2, sc_st + sp['tp'] / 2, B - A * IN, B - tq * IN, src, tag + ':stiffener')
        seat_bolts(fr, m, Qa, sp['nb'], B - tq * IN, src, s0=s0, s1=s1, db=sp.get('db', 0.75))
        top_angle(fr, m, sp['top'], src, tag, wf)

    def web_angles(fr, m, end, n, t, L_b, L_o, d_b, src, tag, gird=None, one=False, Lmax=None, plan=None):
        """framed connection: two angles (or one) on the beam's web, their outstanding legs on the support's face (a = 0); bolts through
        the web, and through the support (gird: its web thickness, inches) when it is a beam"""
        d, bf, tf, tw = dims(m); lo, hi = web_zone(m, end)
        if gird: lo, hi = max(lo, gird['lo']), min(hi, gird['hi'])
        if plan:      # v2.5.4: back to back on a girder's web, both ends take the same rows, so their bolts are one (RULES 114)
            lo, hi, n, d_b = max(lo, plan['lo']), min(hi, plan['hi']), max(n, plan['n']), max(d_b, plan['d'])
        while n > 1 and (3 * (n - 1) + 2.5) * IN > hi - lo + 1e-6: n -= 1
        L = 3 * (n - 1) + 2.5 if Lmax is None else min(Lmax, (hi - lo) / IN)
        em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
        sides = (1,) if one else (-1, 1)
        chan = m.get('kind') == 'chan'
        if chan: sides = (m.get('back', 1),)          # v2.5.4: a channel takes one angle, on its flat back (its flanges on the other side)
        for sd in sides:
            s_in, s_out = tw / 2, tw / 2 + t
            if sd > 0: fr.box(0, t, s_in, tw / 2 + L_o, e0, e1, src, tag + ':angle'); fr.box(t, L_b, s_in, s_out, e0, e1, src, tag + ':angle')
            else: fr.box(0, t, -tw / 2 - L_o, -s_in, e0, e1, src, tag + ':angle'); fr.box(t, L_b, -s_out, -s_in, e0, e1, src, tag + ':angle')
        ab = min(L_b - 1.25, 2.25)
        for e in rows(n, 3, em):
            if chan: fr.bolt(ab, 0, e, 's', -sides[0] * tw / 2, sides[0] * (tw / 2 + t), d_b, src)
            elif not one: fr.bolt(ab, 0, e, 's', -tw / 2 - t, tw / 2 + t, d_b, src)
            if gird:
                for sd in sides:
                    sv = sd * (tw / 2 + min(2.5, L_o - 1.25)); wl = fr.lat + sv * IN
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
        for da in (-4.5, -1.5, 1.5, 4.5):
            sv = -sdir * g / 2
            if a0 + 1.0 < a_ctr + da < a1 - 1.0: fr.bolt(a_ctr + da, sv, None, 'e', B - sp['tq'] * IN, B + tf * IN, 0.75, src)
        r0, r1 = sorted([sdir * gap, -sdir * (bf / 2 + 0.75)])
        fr.box(a0, a1, r0, r1, T, T + sp['tr'] * IN, src, tag + ':topPL')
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
        H = (n - 1) * p + 3; em = (lo + hi) / 2; e0, e1 = em - H / 2 * IN, em + H / 2 * IN
        tww = max(tw, tw2); t = sp['t']; s0 = -sdir * tww / 2
        a0, a1 = -3.5, 3.5
        if sdir > 0: fr.box(a0, a1, s0 - t, s0, e0, e1, src, tag + ':splice')
        else: fr.box(a0, a1, s0, s0 + t, e0, e1, src, tag + ':splice')
        for a, wt in ((2.0, tw), (-2.0, tw2)):
            for e in rows(n, p, em):
                fr.bolt(a, 0, e, 's', s0 - sdir * t, sdir * wt / 2, sp['d'], src)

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
        cand.sort(key=lambda g: abs(g['a'][ax] - m[end][ax]))
        g = cand[0]; d, bf, tf, tw = dims(g); T = g['top']; k = K.get(g['shape'], tf + 0.5)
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
        if det not in KIPN: return None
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
            if grp and item[0] - grp[-1][0] > 7 * IN:
                PLAN[(gk, len(PLAN))] = grp; grp = []
            grp.append(item)
        if grp: PLAN[(gk, len(PLAN))] = grp
    for key, grp in list(PLAN.items()):
        P_ = dict(lo=-1e9, hi=1e9, n=0, d=0, k=len(grp))
        for lat_, i, end, gd_ in grp:
            m = members[i]; det = m['sched']['left' if end == 'a' else 'right']; n_, db_, _ = KIPN[det]
            lo_, hi_ = web_zone(m, end); lo_, hi_ = max(lo_, gd_['lo']), min(hi_, gd_['hi'])
            P_['lo'], P_['hi'], P_['n'], P_['d'] = max(P_['lo'], lo_), min(P_['hi'], hi_), max(P_['n'], n_), max(P_['d'], db_)
            PLANOF[(i, end)] = P_
        PLAN[key] = P_
    done_splices = set()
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
                if dd in ('101B', '101D', '102B'):
                    sp_ = sched101(dd, m['shape']); c_ = CB[e['id']]; cside = 1 if (c_['x'], c_['z'])[1 - fr.ax] > fr.lat else -1
                    stiff_seat(fr, m, sp_, f'{src0}: {sp_["src"]}', tag, wmax, cside=cside, wface=wface)
                elif dd in SEAT_L: seat_angle(fr, m, SEAT_L[dd], f'{src0}: {SEAT_L[dd]["src"]}', tag, wmax, wface)
                elif dd in STIFF:
                    c_ = CB[e['id']]; cside = 1 if (c_['x'], c_['z'])[1 - fr.ax] > fr.lat else -1
                    stiff_seat(fr, m, STIFF[dd], f'{src0}: {STIFF[dd]["src"]}', tag, wmax, cside=cside, wface=wface)
                    if dd == '528A': tab(fr, m, end, TAB['528A-col'], f'{src0}: {TAB["528A-col"]["src"]}', tag)
                elif det == '283J':
                    L = {8: 6, 10: 7, 12: 9}.get(int(round(d)), 9); t = 1.0
                    lo, hi = web_zone(m, end); em = (lo + hi) / 2; e0, e1 = em - L / 2 * IN, em + L / 2 * IN
                    src = f'{src0}: 6-AB1-90.6 detail 283J: L8 x 4 x 1 x 0\'-{L}" welded 5/8 to the column, 4 - 1 1/8" A325 through the web'
                    fr.box(0, t, tw / 2, tw / 2 + 4, e0, e1, src, tag + ':angle'); fr.box(t, 8, tw / 2, tw / 2 + t, e0, e1, src, tag + ':angle')
                    for a in (3.0, 6.5):
                        for ee in rows(2, 3.5 if L >= 7 else 3, em): fr.bolt(a, 0, ee, 's', -tw / 2, tw / 2 + t, 1.125, src)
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
                if det in KIPS or det in ('217A', '213B', '525A', '528A', '350A', '513A'):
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
                    fr.box(0, 2 * ac, -bf / 2 - 1, bf / 2 + 1, T, T + 0.75 * IN, src, tag + ':plate')
                    for da in (-3.5, 3.5):
                        for sv in (-g / 2 - 0.5, g / 2 + 0.5): fr.bolt(ac + da, sv, None, 'e', T + 0.75 * IN, T - tf * IN, 0.875, src)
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
                            spd = SPLICE.get(det) or SPLICE.get(o['sched']['left' if oe == 'a' else 'right']) or SPLICE['350B']
                            splice(fr, m, end, o, oe, spd, sdir, f'{m["no"]} / {o["no"]} at {e["id"]}: {spd["src"]}', f'conn:{m["no"]}{end}')
            elif kind == 'free':
                # a beam end running past the beam framing into it; a column it passes on the way (513A: 509)
                if e.get('side'):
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
    # within 2 1/2" of each other at one height, the two are one bolt through both legs, set between them.
    def axis_lat(b): return 0 if b['ax'] == 2 else 1      # the index in p of the across-the-web coordinate (x for z bolts, z for x bolts)
    used = set()
    for i_, b1 in enumerate(bolts):
        if i_ in used or b1['ax'] == 1: continue
        for j_ in range(i_ + 1, len(bolts)):
            b2 = bolts[j_]
            if j_ in used or b2['ax'] != b1['ax'] or b2['g'] == b1['g'] or abs(b2['d'] - b1['d']) > 1e-6: continue
            k_ = axis_lat(b1); o_ = 1 - k_
            if abs(b1['p'][o_] - b2['p'][o_]) > 0.05 * IN or abs(b1['p'][k_] - b2['p'][k_]) > 2.5 * IN or abs(b1['p'][k_] - b2['p'][k_]) < 1.0 * IN: continue
            lo1, hi1 = sorted((b1['c0'], b1['c1'])); lo2, hi2 = sorted((b2['c0'], b2['c1']))
            if lo2 > hi1 + 0.6 * IN or lo1 > hi2 + 0.6 * IN: continue
            mid = round((b1['p'][k_] + b2['p'][k_]) / 2, 5)
            b1['p'][k_] = mid; b1['c0'], b1['c1'] = (min(lo1, lo2), max(hi1, hi2)) if b1['c0'] < b1['c1'] else (max(hi1, hi2), min(lo1, lo2))
            b1['src'] += ' + ' + b2['src'].split(':')[0] + ' (one bolt through both legs, back to back, RULES 114)'
            used.add(j_); break
    bolts[:] = [b for i_, b in enumerate(bolts) if i_ not in used]
    # a bolt whose nut (or head) would stand in a plate or web on its line goes through it (a girder's web taking ends from both sides,
    # angles back to back): its grip runs on to that part's far face.  Then bolts on one line (1/8") whose grips meet are one bolt.
    obst = [(p['lo'], p['hi']) for p in parts]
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
    for b in bolts:
        v = coord(b); o = [i for i in range(3) if i != b['ax']]
        af, hh, nh = (x * IN for x in HEX[b['d']])
        for which, reach in (('c1', nh + 0.3 * IN), ('c0', hh + 0.05 * IN)):
            for _ in range(4):
                c, other = b[which], b['c0' if which == 'c1' else 'c1']; dr = 1 if c > other else -1
                ext = None
                for lo, hi in obst:
                    if not all(lo[k] + 1e-4 < v[k] < hi[k] - 1e-4 for k in o): continue
                    near, far = (lo[b['ax']], hi[b['ax']]) if dr > 0 else (hi[b['ax']], lo[b['ax']])
                    if (near - c) * dr > -1e-4 and (near - c) * dr < reach and (far - c) * dr > 1e-4:
                        ext = far if ext is None or (far - ext) * dr > 0 else ext
                if ext is None: break
                b[which] = round(ext, 5)
    merged = []
    for b in bolts:
        lo, hi = sorted((b['c0'], b['c1'])); head_lo = b['c0'] < b['c1']
        for q in merged:
            if q['ax'] == b['ax'] and abs(q['d'] - b['d']) < 1e-6 and abs(q['p'][0] - b['p'][0]) < 1.0 * IN and abs(q['p'][1] - b['p'][1]) < 1.0 * IN \
                    and lo <= q['hi'] + 1e-4 and hi >= q['lo'] - 1e-4:
                q['lo'], q['hi'] = min(q['lo'], lo), max(q['hi'], hi)
                if b['src'].split(':')[0] not in q['src']: q['src'] += ' + ' + b['src'].split(':')[0]
                break
        else: merged.append(dict(b, lo=lo, hi=hi, head_lo=head_lo))
    # a head or nut that would still stand in a plate or a beam beside its line (not one it passes through): that bolt is left out
    def hw(q):
        o = [i for i in range(3) if i != q['ax']]; v = [0, 0, 0]; v[o[0]], v[o[1]] = q['p']
        af, hh, nh = (x * IN for x in HEX[q['d']]); r = af / 2 * 1.05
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
    def clash(q):
        for lo3, hi3 in hw(q):
            for lo, hi in obst + FLG:
                if all(lo3[k] < hi[k] - 2e-4 and hi3[k] > lo[k] + 2e-4 for k in range(3)): return True
        return False
    def held(q):
        """the bolt still passes through a plate or angle leg of its own connection"""
        o = [i for i in range(3) if i != q['ax']]; v = [0, 0, 0]; v[o[0]], v[o[1]] = q['p']
        for pt in parts:
            if pt['g'] != q['g']: continue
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
    if slid: notes.append(f'{len(slid)} bolts slid along their plates clear of a web, leg or stiffener beside them: ' + '; '.join(slid)[:700])
    merged = keep
    if dropped: notes.append(f'{len(dropped)} bolts left out (their head or nut would stand in a plate or web beside them): ' + '; '.join(sorted(set(dropped)))[:600])
    out_b = []
    for q in merged:
        c0, c1 = (q['lo'], q['hi']) if q['head_lo'] else (q['hi'], q['lo'])
        out_b.append(dict(ax=q['ax'], p=q['p'], c0=round(c0, 5), c1=round(c1, 5), d=q['d'], flat=q['flat'], g=q['g'], src=q['src']))
    notes.append('connections: ' + ', '.join(f'{k} x{v}' for k, v in sorted(counts.items())) + f'; {len(parts)} plates / angle legs, {len(out_b)} bolts')
    # v2.5.4: two connections' angles crowding one web (an end framing in a few inches from another member's own end connection, 20-A-2):
    # the later angle's leg trimmed back 1/16" clear of the earlier one along the leg's length (the angle cut short, as fitted in the shop)
    trimmed = 0
    ang = [k for k, p_ in enumerate(parts) if p_['tag'].endswith(':angle') and 'poly' not in p_]
    for x_, k1 in enumerate(ang):
        p1 = parts[k1]
        for k2 in ang[x_ + 1:]:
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
