"""B4's connections (v2.2.20): Book 6 details 701 - 740 (6-AB1-207 .. 247) and 487A (6-AB2-138), the standard framed connections for
the kip reactions, read sheet by sheet (docs/readings/b6_7xx.md).  Two steps, called by tools/plans/b4_framing.py:

  place(members, ...)  each end put where its detail puts it: A from the column's reference centre line (the box columns' X / Y / Z
                       sections), 1/2" off an H column's flange or web (728 - 732), 6" off a perimeter column's face (shear plates 734 -
                       738), 1/2" off a girder's web (739 / 740 / the kip connections); 487A: the post on the girder
  build(members, ...)  the plates, angles and bolts, in the format of tools/plans/connections.py (axis-aligned boxes; bolts by axis)

Section kinds (6-AB1-234): 'fp' = PL R on the top flange (bolts K), PL Q under the bottom flange (bolts L) on stiffener P (B deep);
'z' = seat PL Q on stiffener P (B deep), bolts L through the bottom flange, a top clip L 4 x 4 x 3/8 x 0'-4" (min.); 'h' = the H columns'
seat (728 - 732: Q on P, A deep at a flange, B at the web, 4 bolts @ 3"); 'sp' = shear plate P welded to the column face, bolts K @ 3"
in two lines 3" apart (734 - 738), the beam 6" off the face; 'seat733' = 733's seat Q on P (A deep), 4 bolts K."""
import math

IN = 1 / 12
F8 = lambda s: eval(s.replace(' ', '+')) if isinstance(s, str) else s

# ---------------------------------------------------------------- the details (inches); P / Q / R = (width, thickness); K / L = (n, d)
def S(kind, A=None, B=None, P=None, Q=None, R=None, K=None, L=None, name='', clip=None):
    """clip: a 'z' section's own top clip (flat leg, up leg, t, length, bolts n, d, their offsets from the face, the gage line's side) in
    place of 6-AB1-234's L 4 x 4 x 3/8; L = (0, d): no bolts through the seat"""
    return dict(kind=kind, A=A, B=B, P=P, Q=Q, R=R, K=K, L=L, name=name, clip=clip)
D7 = {
    '701': [S('fp', 28.25, 12, (8.25, .75), (8.75, 1), (8.75, 1), (9, 1.125), (9, 1.125), 'X-X'), S('fp', 13.75, 16, (8, .875), (8, 1), (8, 1), (8, 1), (8, 1), 'Y-Y'),
            S('fp', 28.25, 10, (8, .625), (8, .875), (8, .875), (6, 1), (6, 1), 'X1-X1'), S('fp', 27, 8, (6, .625), (6, .875), (6, .875), (6, 1.125), (6, 1.125), 'Y1-Y1')],
    '702': [S('fp', 28.75, 12, (8.25, .75), (8.75, 1), (8.75, 1), (9, 1.125), (9, 1.125), 'X-X'), S('fp', 13.75, 16, (8, .875), (8, 1), (8, 1), (8, 1), (8, 1), 'Y-Y')],
    '704': [S('fp', 10.25, 6, (5.5, .5), (6.25, .625), (6.25, .625), (4, .75), (4, .75), 'Y-Y'), S('fp', 11, 12, (6, .625), (9, .75), (9, .75), (4, 1.125), (4, 1.125), 'Y1-Y1'),
            S('fp', 38.25, 8, (5.5, .5), (6.25, .5), (6.25, .5), (4, .75), (4, .75), 'Y2-Y2')],
    '708': [S('fp', 26.5, 14, (8, .75), (8, .875), (8, .875), (8, 1.125), (8, 1.125), 'Y-Y'), S('fp', 10, 9, (5, .625), (7, .75), (7, .75), (4, 1.125), (4, 1.125), 'Y1-Y1'),
            S('fp', 26.5, 9, (5, .625), (7, .875), (7, .875), (6, 1.125), (6, 1.125), 'Y2-Y2')],
    '709': [S('z', None, 12, (6, .625), (7.75, .625), L=(4, .75), name='Z-Z'), S('z', None, 12, (6, .625), (6.25, .625), L=(4, .75), name='Z1-Z1')],
    '710': [S('z', 15.75, 10, (6, .625), (6.25, .625), L=(4, .75), name='Z-Z'),     # A 1'-3 3/4" (v2.3.1: read again at 200 dpi; was entered 1'-3 3/8")
            S('z', 15.25, 12, (6, .625), (6.25, .625), L=(4, .75), name='Z1-Z1')],
    '711': [S('z', 20.375, 11, (6, .375), (9.5, .375), L=(2, 1), name='Z-Z'), S('z', 10.25, 13, (8, .625), (8, .625), L=(4, .75), name='Z1-Z1')],
    '711A': [S('z', 20.375, 11, (6, .375), (9.5, .375), L=(2, 1), name='Z-Z'), S('z', 10.25, 13, (8, .625), (8, .625), L=(4, .75), name='Z1-Z1'),
             S('z', 20.75, 8, (5.5, .375), (6.25, .375), L=(4, .75), name='Z2-Z2')],      # A 1'-8 3/4" (v2.3.1; the fraction is smudged)
    '712': [S('fp', 26.25, 12, (7, .625), (10.5, .625), (8, .625), None, (3, 1), 'X-X'), S('fp', 10.75, 12, (6, .625), (7, .75), (7, .75), (6, 1), (6, 1), 'Y-Y')],
    '713': [S('fp', 25.75, 12, (7, .625), (10, .625), (6.5, .625), None, (3, 1), 'X-X'), S('fp', 10.75, 12, (6, .625), (7, .75), (7, .75), (6, 1), (6, 1), 'Y-Y')],
    '714': [S('fp', 9.75, 10, (7, .625), (7, .625), (7.875, .625), (4, 1), (4, 1), 'Y-Y'),
            # section c-c (the S beam, 3934): tapered PL 3/4 top and bottom (8" at the beam, 15" at the column; 0'-11 1/4" long) with
            # 4 - 1" A490 each, on PL 4 x 3/4 x 0'-8" at the face, stiffener PL 3/4 x 8" x 1'-0"
            S('fp', None, 12, (8, .75), (15, .75), (15, .75), (4, 1), (4, 1), 'c-c')],
    '715': [S('z', 9.25, 12, (5.5, .5), (6.25, .5), L=(4, .75), name='Z-Z'), S('z', 20.75, 10, (6, .375), (6, .5), L=(2, 1), name='Z1-Z1'),
            # v2.3.4 (the user: "do what the plan says"): 3929 into the W face has no Z mark; section b-b draws its seat PL 7 x 1/2 on
            # PL 7 x 1/2, 10" deep (3/8 welds), no bolts in it; the plan its top clip L 6 x 3 1/2 x 3/8 x 0'-6", 2 - 1" A325 along the
            # beam 3" apart on one gage line 2" north of the web (scaled).  v2.4.8 (300 dpi): the plan draws the beam to the face (no
            # A: the end 1/2" off it; A 9 1/4" had left the outer bolt off the beam's end).  The plan's "2 3/4"" / "3"" by the clip would
            # put the outer bolt 1/4" from a 6" leg's toe: the bolts kept at 2" / 5" (scaled, v2.3.4) until the user reads it (ASKED)
            S('z', None, 10, (7, .5), (7, .5), L=(0, 1.0), name='b-b', clip=(6, 3.5, .375, 6, 2, 1.0, (2.0, 5.0), -2.0))],
    '716': [S('fp', 25.75, 12, (7, .625), (10.5, .625), (6.5, .625), None, (3, 1), 'X-X'), S('fp', 9.75, 12, (6, .625), (7, .75), (7, .75), (6, 1), (6, 1), 'Y-Y'),
            # section a-a (Tower A only): the 30WF108 from the S beside the column's corner: PL 3/4 seat (4 - 1" A490) on PL 1" stiffener
            # 1'-2" deep (4" + 6"), a top plate with shim welded 7/16 to the column
            S('fp', None, 14, (10, 1.0), (11, .75), (11, .75), (4, 1), (4, 1), 'a-a')],
    '717': [S('z', None, 14, (6.5, .5), (9.5, .5), L=(4, .75), name='a-a / c-c')],
    '718': [S('fp', 10.75, 12, (7, .625), (7, .75), (7, .75), (6, 1), (6, 1), 'Y-Y'), S('fp', 25.75, 10, (7, .625), (10, .625), None, None, (3, 1), 'X-X'),
            # sections a-a / b-b: the S beam beside the column's W part (3984): PL 3/4 top (shim) and seat, 4 - 1" A490 each, stiffener
            # PL 3/4 1'-2" deep x 6"
            S('fp', None, 14, (6, .75), (9, .75), (9, .75), (4, 1), (4, 1), 'a-a / b-b')],
    '721': [S('fp', 10.25, 14, (6, .75), (7, .875), (7, .875), (6, 1), (6, 1), 'Y-Y'), S('z', 17.75, 10, (4, .5), (6.25, .5), L=(4, .75), name='Z-Z')],
    '722': [S('z', 10.25, 10, (6, .625), (6.25, .625), L=(4, .75), name='Z-Z'), S('z', 17.75, 9, (5, .5), (6.25, .5), L=(4, .75), name='Z1-Z1'),
            S('z', 10.25, 6, (4, .5), (6.25, .5), L=(4, .75), name='Z2-Z2')],
    '723': [S('z', 17.25, 11, (6, .625), (6.25, .625), L=(4, .75), name='Z-Z'), S('z', 10.75, 8, (4, .5), (6.25, .5), L=(4, .75), name='Z1-Z1'),
            S('z', 10.75, 14, (6, .625), (6.25, .625), L=(4, .75), name='Z2-Z2'), S('z', 15.25, 8, (4, .5), (6.25, .5), L=(4, .75), name='Z3-Z3')],
    '724': [S('z', 17.75, 8, (4.5, .5), (6.25, .5), L=(4, .75), name='Z-Z'),
            # the plan / section a-a: the S beam (3968) on flange plates PL 9 x 3/4 top and bottom, 6 - 1" A490 each flange, bolted to PL 4 x
            # 3/4 x 0'-10" welded top and bottom to the column (9/16); PL 7 x 1/2 stiffeners 10" deep
            S('fp', None, 10, (7, .5), (9, .75), (9, .75), (6, 1), (6, 1), 'plan / a-a')],
    '725': [S('z', 14.25, 10, (5, .5), (6.25, .5), L=(4, .75), name='Z-Z')],
    '726': [S('z', 14.25, 8, (5, .5), (6.25, .5), L=(4, .75), name='Z-Z'), S('z', 10.75, 8, (5, .5), (6.25, .5), L=(4, .75), name='Z1-Z1'),
            S('z', 12.75, 11, (7.5, .5), (7.5, .5), L=(3, 1), name='X-X')],
    '727': [S('fp', 12.625, 8, (7, .5), (6.5, .625), (6.5, .625), (4, .875), (4, .875), 'Y-Y'), S('fp', 4, 11, (7, .625), (6.5, .625), (6.5, .625), (4, 1), (4, 1), 'Y1-Y1')],
}
# the H columns (728 - 732): into a flange (a-a: P / Q, stiffener A deep, bolts K) / into the web (b-b: B deep, bolts L); weld 5/16
H7 = {'728': dict(f=(.75, .75, 15, (4, .875)), w=(.75, .75, 14, (4, .75))), '729': dict(f=(.75, .75, 14, (4, 1.125)), w=(.75, .5, 14, (4, .75))),
      '730': dict(f=(.75, .75, 15, (4, .875)), w=(.75, .75, 14, (4, .75))), '731': dict(f=(.875, .875, 17, (4, .875)), w=(.75, .75, 14, (4, .75))),
      '732': dict(f=(.75, .75, 15, (4, .875)), w=(.75, .75, 17, (4, .75)))}
H7A = {'12WF': (.5, .5, 12), '14WF': (.625, .625, 14), '16WF': (.75, .75, 14), '18WF45': (.75, .75, 14), '18WF': (.75, .75, 18)}   # 728A / 729A by beam
# the perimeter columns: 733 A / B / C seats; 734 - 738 shear plates (P t, K n, d)
P733 = {'733': (.625, .625, 16, (4, 1.125)), '733A': (.625, .625, 16, (4, 1.125)), '733B': (.75, .75, 16, (4, .875)), '733C': (.75, .75, 18, (4, 1.125))}
SP = {'734A': (.625, 8, 1.0), '734B': (.75, 8, 1.125), '735A': (.625, 8, 1.0), '735B': (.75, 8, 1.125), '735C': (.875, 10, 1.0), '736': (.75, 6, 1.0),
      '736B': (.75, 10, 1.125), '736C': (.75, 10, 1.125), '736D': (.75, 8, 1.0), '737': (.625, 6, .875), '737A': (.625, 6, 1.0), '738': (.75, 6, 1.0)}
# beam into girder: 739 (2L4 x 3 1/2 x 7/16 x 0'-8 1/2", 3 - 1"), 740 (4L4 x 3 1/2 x 3/8 x 0'-11 1/2", 4 - 7/8"); the kip reactions: the 1966
# Manual's framed connections, 2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3" (rows by depth, Book 20 note 5): 44.2K / 35.3K / 30.0K / 26.5K / 53.0K
WEB = {'739': (3, 7 / 16, 1.0, '6-AB1-246 detail 739: angles R 2 - 4 x 3 1/2 x 7/16 x 0\'-8 1/2", bolts K 3 - 1" (girder) / L 3 - 1" (beam) @ 3"'),
       '740': (4, 3 / 8, .875, '6-AB1-247 detail 740: angles R 4 - 4 x 3 1/2 x 3/8 x 0\'-11 1/2", bolts K 4 - 7/8" @ 3" each leg each angle')}
BESIDE = {'726': ('X-X', None), '715': ('Z1-Z1', None), '721': ('Z-Z', None), '725': ('Z-Z', None), '724': ('Z-Z', None),
          '714': ('Y-Y', None), '717': ('a-a / c-c', None)}
BESIDE = {}      # v2.2.21: no beam is seated beside a column instead of reaching its girder (the user at 704; sheets 715, 717, 721, 724 - 727)
# the beams Book 5 gives a column's detail but SA-4 runs past the column to a girder's web: framed into that web (flanges coped) on
# the angles the detail's own section draws (n rows, angle t, bolt, outstanding / web leg)
BWEB = {'726': (4, 7 / 16, .75, 3.0, '6-AB1-232 detail 726 section a-a: web angles L 3 x 3 x 7/16, 4 - 3/4" A325'),
        '715': (4, 3 / 8, .75, 3.0, '6-AB1-221 detail 715 section b-b: web angles L 3 x 3 x 3/8, 4 - 3/4" A325'),
        '721': (3, 3 / 8, .75, 3.0, '6-AB1-227 detail 721 section a-a: web angles L 3 x 3 x 3/8, 3 - 3/4" A325 each leg'),
        '725': (3, 5 / 16, .75, 3.0, '6-AB1-231 detail 725 section a-a: web angles L 3 x 3 x 5/16, 3 - 3/4" A325 each leg'),
        '724': (3, 7 / 16, 1.0, 3.5, '6-AB1-230 detail 724 section a-a: web angles L 3 1/2 x 3 1/2 x 7/16, 3 - 1" A325 each leg'),
        '717': (3, 3 / 8, .75, 3.0, '6-AB1-223 detail 717 sections b-b / c-c: web angles L 3 x 3 x 3/8, 3/4" A325'),
        '714': (3, 5 / 16, .75, 3.0, '6-AB1-220 detail 714 section c-c: 3/4" A325 web bolts (L 3 x 3 x 5/16 ASSUMED)')}
# a beam framing into a row / a 30WF's web at a box column's joint (705 b-b, 706, 707, 719, 720 sections: the beam's web on two angles,
# 3 - 3/4" A325; the flange plates of those joints are drawn with the girders' splices)
INTO = {'705': (3, 5 / 16, .75, '6-AB1-211 detail 705 section b-b: the beam framing into the row\'s web, 3 - 3/4" A325 (angles L 3 x 3 x 5/16)'),
        '705A': (3, 5 / 16, .75, '6-AB1-211 detail 705A section b-b: 3 - 3/4" A325'),
        '706': (8, 3 / 8, .75, '6-AB1-212 detail 706: PL 3/8 web plates, 8 - 3/4" A325'),
        '707': (6, 3 / 8, .75, '6-AB1-213 detail 707: 6 - 3/4" A325 on PL 5/8 / 3/4 (the row into the 30WF108)'),
        '719': (4, 5 / 16, .75, '6-AB1-225 detail 719: 4 - 3/4" A325 (the framing-in beam), shim'),
        '720': (3, 3 / 8, .75, '6-AB1-226 detail 720 section a-a: Ls 4 x 4 x 3/8, 3 - 3/4" A325 each leg'),
        '727': (3, 5 / 16, .75, '6-AB1-233 detail 727 plan: the beam from the south runs its web (flanges coped) to the east beam\'s web, one '
                'clip on its east side (L 3 x 3 x 5/16 as section a-a; 3 - 3/4" A325 ASSUMED, the plan too small to count)')}
SINGLE = {'727': 1}
AA = {('727', 'E'): dict(seat=(6.5, .5, .5, 10, 4, .75), angle_t=5 / 16,
                        src='6-AB1-233 detail 727 section a-a: seat PL 6 1/2 x 1/2 on stiffener PL 10 x 1/2 (4 - 3/4" A325), top clip L 4 x 4 x 3/8 x 0\'-5" (5/16 weld), web angles L 3 x 3 x 5/16 (4 - 3/4" A325, welded to the flange)'),
      ('726', 'W'): dict(seat=(7.0, .625, .625, 12, 3, 1.0), angle_t=7 / 16,
                        src='6-AB1-232 detail 726 section a-a: seat PL 7 x 5/8 on a 5/8 stiffener 1\'-0" deep (3 - 1" A325), web angles L 3 x 3 x 7/16 (4 - 3/4" A325, welded 5/16 to the column), top clip (5/16 weld)')}
FORCE = {('727', 'N'): 'Y1-Y1', ('727', 'W'): 'Y-Y', ('726', 'S'): 'Z-Z', ('726', 'E'): 'Z1-Z1'}
# v2.3.1: the section each beam takes at each column, read off the sheet's plan (its section marks: which beam each cut passes through
# and the side it comes from), never the section whose A happens to be nearest.  Every end at a column with a multi-section detail must
# be listed here (place() stops otherwise).  The sheets draw one orientation; the beam's shape and side decide where they are mirrored.
PICK = {
    # 701 (6-AB1-207): Y-Y the beam into the box's long face, Y1-Y1 the beam into its end face (X-X / X1-X1 are the rows beside it)
    (5269, '501'): 'Y-Y', (5269, '1001'): 'Y-Y', (4017, '501'): 'Y1-Y1', (4013, '1001'): 'Y1-Y1',
    # 702 (208): Y-Y into the long face; the beam into the end face sits on section a-a's seat (see SEAT702)
    (5270, '508'): 'Y-Y', (5285, '1008'): 'Y-Y', (4022, '508'): 'a-a', (4018, '1008'): 'a-a',
    # 704 (210): Y-Y the W beam, Y1-Y1 the E beam (the 16WF45s), Y2-Y2 the beam from the core's outer row (N at 602, S at 902)
    (3952, '602'): 'Y-Y', (3953, '602'): 'Y1-Y1', (3912, '602'): 'Y2-Y2', (3952, '902'): 'Y-Y', (3913, '902'): 'Y1-Y1', (3979, '902'): 'Y2-Y2',
    # 708 (214): Y-Y the 18WF85 (the 3'-6" tapered plates), Y2-Y2 the 16WF45, Y1-Y1 the side beam
    (4016, '601'): 'Y-Y', (4017, '601'): 'Y2-Y2', (3952, '601'): 'Y1-Y1', (4014, '901'): 'Y-Y', (4013, '901'): 'Y2-Y2', (3952, '901'): 'Y1-Y1',
    # 709 (215): Z-Z the beams into the end faces (along the core's edge), Z1-Z1 the beam into the side face
    **{(n, c): 'Z-Z' for n, c in ((4022, '608'), (4021, '608'), (4016, '701'), (4015, '701'), (4021, '708'), (4020, '708'), (4015, '801'), (4014, '801'),
                                (3946, '806'), (3970, '806'), (4020, '807'), (4019, '807'), (4019, '908'), (4018, '908'))},
    **{(n, c): 'Z1-Z1' for n, c in ((3957, '608'), (3958, '701'), (3961, '708'), (3958, '801'), (3975, '806'), (3975, '807'), (3994, '908'))},
    # 710 (216): Z-Z the N / S beams, Z1-Z1 the E / W beams
    **{(n, c): 'Z-Z' for n, c in ((3931, '702'), (3941, '702'), (3939, '707'), (3946, '707'), (3941, '802'), (3963, '802'))},
    **{(n, c): 'Z1-Z1' for n, c in ((3958, '702'), (3959, '702'), (3960, '707'), (3961, '707'), (3958, '802'), (3973, '802'))},
    # 711 / 711A (217): Z1-Z1 the side beams, Z-Z (711) / Z2-Z2 (711A) the beam into the end face
    (3993, '907'): 'Z1-Z1', (3994, '907'): 'Z1-Z1', (4011, '907'): 'Z-Z',
    (4010, '606'): 'Z2-Z2', (3955, '606'): 'Z1-Z1', (3956, '606'): 'Z1-Z1', (4010, '607'): 'Z2-Z2', (3956, '607'): 'Z1-Z1', (3957, '607'): 'Z1-Z1',
    # 712 / 713 (218 / 219): Y-Y the beam into the face (the X-X beam is the row beside it)
    (3953, '603'): 'Y-Y', (3913, '903'): 'Y-Y',
    # 714 (220): Y-Y the E beam, c-c the S beam
    (3929, '604'): 'Y-Y', (3934, '604'): 'c-c',
    # 715 (221): Z1-Z1 the beam into the end face, Z-Z the side beams
    (3922, '604'): 'Z1-Z1', (3972, '605'): 'Z1-Z1', (3929, '605'): 'b-b', (3955, '605'): 'Z-Z',
    # 716 (222): Y-Y the E beam, a-a (Tower A only) the 30WF108 from the S at the column's corner
    (3996, '904'): 'Y-Y', (3981, '904'): 'a-a',
    # 718 (224): Y-Y the E beam, a-a / b-b the S beam beside the column's W part
    (3993, '906'): 'Y-Y', (3984, '906'): 'a-a / b-b',
    # 721 (227): Z-Z the N / S beams, Y-Y the W beam
    (3942, '803'): 'Z-Z', (3965, '803'): 'Z-Z', (3973, '803'): 'Y-Y',
    # 722 (228): Z1-Z1 N / S, Z-Z the W beam, Z2-Z2 the E beam
    (3933, '703'): 'Z1-Z1', (3942, '703'): 'Z1-Z1', (3959, '703'): 'Z-Z', (3947, '703'): 'Z2-Z2',
    # 723 (229): Z-Z N, Z1-Z1 W, Z2-Z2 E, Z3-Z3 S
    (3937, '706'): 'Z-Z', (3949, '706'): 'Z1-Z1', (3960, '706'): 'Z2-Z2', (3945, '706'): 'Z3-Z3',
    # 724 (230): Z-Z the N beam; the S beam on the plan's flange plates (section a-a's beam framing into its web is 3951)
    (3945, '805'): 'Z-Z', (3968, '805'): 'plan / a-a',
    # 725 (231): Z-Z both
    (3944, '804'): 'Z-Z', (3967, '804'): 'Z-Z',
}
# v2.12.6: A on 6-AB1-234 runs from the column's reference line to the bolts' NEAREST row, never to the beam's end (that stands 1/2" off the
# face); the plans' 6" from the face is where PL 1 (the deck's studs) stops, 2" past the flange plate R where there is one.  Built until
# then with the ends at A and 6" off the face (709).
RECESS = 1.5                      # the box's end plate stands 1 1/2" in from its side plates' edges (3-A1)
FIRST = 1.75; PL1_END = 6.0; PL1_R = 2.0
# 19-AB-912 (revision after fabrication, 10-7-68; Book 5 remarks 6 / 7 / 4 and 3988's right support): two new L 3 x 3 x 1/2 under the
# connection the schedule shows, welded 3/8 to the web and the support (1" return T & B); length by beam (3916: the sketch that names it)
RAF912 = {(3988, 'right'): 6.0, (3915, 'left'): 10.0, (3915, 'right'): 10.0, (3977, 'left'): 10.0, (3977, 'right'): 10.0,
          (3916, 'left'): 9.0, (3916, 'right'): 9.0}
def raf912(fr, m, side, e0, gap, tw, lo, src0, tag, notes):
    L = RAF912.get((m['no'], side))
    if not L: return
    top = e0 - 0.25 / 12; bot = max(top - L / 12, lo)
    if top - bot < 3 / 12: notes.append(f'{m["no"]} {side}: no room for 19-AB-912\'s angles'); return
    src = f'{src0}: 19-AB-912 revision after fabrication: 2 new L 3 x 3 x 1/2 x 0\'-{L:g}" under the schedule\'s connection, 3/8 welds, 1" return T & B' + ('' if top - bot >= L / 12 - 1e-6 else f' (cut to {(top - bot) * 12:.2f}" by the web\'s fillet)')
    for sd in (-1, 1):
        s0, s1 = sorted([sd * tw / 2, sd * (tw / 2 + 3.0)]); w0, w1 = sorted([sd * tw / 2, sd * (tw / 2 + .5)])
        fr.box(-gap, .5 - gap, s0, s1, bot, top, src, tag + ':raf912')
        fr.box(.5 - gap, 3.0 - gap, w0, w1, bot, top, src, tag + ':raf912')     # sections with no A: the plan's dimension from the column face to the beam's end (709: "6"" each beam)
# 6-AB1-208 detail 702 section a-a: the beam into the box's end face on PL 8 x 3/4 x 1'-10" (on PL 4 x 3/4 x 0'-9" welded to the box) with
# two PL 5/8 stiffeners 1'-0" x 7 1/2", 8 - 1 1/8" A490 through the bottom flange; PL 2 5/16 on the web with 6 - 3/4" A325 (shim);
# a top plate welded 5/16 to the box; the beam 1" off the face
SEAT702 = dict(ql=22.0, qw=8.0, qt=.75, face=(4, .75, 9), stiff=(.625, 7.5, 12), nb=8, db=1.125, web=(.3125, 6, .75), gap=1.0,
               src='6-AB1-208 detail 702 section a-a: PL 8 x 3/4 x 1\'-10" seat on PL 4 x 3/4 x 0\'-9" and 2 - PL 5/8 stiffeners 1\'-0" x 7 1/2", 8 - 1 1/8" A490; PL 5/16 web plate with 6 - 3/4" A325; top plate (5/16, shim)')      # one clip only, on the world +lateral side (727: the east side of 3943's web)
WFCOL = {}               # the columns' rolled shapes (columns.json wf), for the web an end meets between an H column's flanges
KIP = {'44.2K': 5, '35.3K': 4, '30.0K': 3, '26.5K': 3, '17.4K': 2, '53.0K': 4, '39.8K': 4}
SRC = {**{d: f'6-AB1-{207 + i} detail {d}' for i, d in enumerate([])}}
SHEET = {'701': '207', '702': '208', '703': '209', '703A': '209', '704': '210', '705': '211', '705A': '211', '706': '212', '707': '213', '708': '214',
         '709': '215', '710': '216', '711': '217', '711A': '217', '712': '218', '713': '219', '714': '220 / 220.1', '715': '221', '716': '222',
         '717': '223', '718': '224', '719': '225', '720': '226', '721': '227', '722': '228', '723': '229', '724': '230', '725': '231', '726': '232',
         '727': '233', '728': '235', '729': '236', '730': '237', '731': '238', '732': '239', '733': '240', '733A': '240', '733B': '240',
         '734A': '241', '734B': '241', '735A': '242', '735B': '242', '736': '243', '737': '244', '738': '245', '739': '246', '740': '247'}
def ref(det): return f'6-AB1-{SHEET.get(det, "?")} detail {det}'


class Fr:
    """an end's frame (as connections.py): a = inches from the beam's end back into the beam, s = inches across (+ = +world lateral)"""
    def __init__(s, ax, sg, F, lat, g, parts, bolts):
        s.ax, s.sg, s.F, s.lat, s.g, s.P, s.B = ax, sg, F, lat, g, parts, bolts
    def w(s, a, sv):
        along, lat = s.F - s.sg * a * IN, s.lat + sv * IN
        return (along, lat) if s.ax == 0 else (lat, along)
    def box(s, a0, a1, s0, s1, e0, e1, src, tag):
        if a1 - a0 < 1e-4 or s1 - s0 < 1e-4 or e1 - e0 < 1e-5: return
        p, q = s.w(a0, s0), s.w(a1, s1)
        s.P.append(dict(lo=[round(min(p[0], q[0]), 5), round(e0, 5), round(min(p[1], q[1]), 5)],
                        hi=[round(max(p[0], q[0]), 5), round(e1, 5), round(max(p[1], q[1]), 5)], g=s.g, src=src, tag=tag))
    def vbolt(s, a, sv, c0, c1, d, src):
        x, z = s.w(a, sv); s.B.append(dict(ax=1, p=[round(x, 5), round(z, 5)], c0=round(c0, 5), c1=round(c1, 5), d=d, flat='z' if s.ax == 0 else 'x', g=s.g, src=src))
    def hbolt(s, a, e, s0, s1, d, src):
        """a bolt across the beam (through the web): head at s0, nut at s1 (inches across)"""
        ax = 2 if s.ax == 0 else 0
        x0, z0 = s.w(a, s0); x1, z1 = s.w(a, s1)
        if ax == 2: p, w0, w1 = [x0, e], z0, z1
        else: p, w0, w1 = [e, z0], x0, x1
        s.B.append(dict(ax=ax, p=[round(v, 5) for v in p], c0=round(w0, 5), c1=round(w1, 5), d=d, flat='y', g=s.g, src=src))
    def abolt(s, a0, a1, sv, e, d, src):
        """a bolt along the beam (through a girder's web or a column's plate): head at a0, nut at a1 (inches along)"""
        ax = 0 if s.ax == 0 else 2
        x0, z0 = s.w(a0, sv); x1, z1 = s.w(a1, sv)
        if ax == 0: p, w0, w1 = [e, z0], x0, x1
        else: p, w0, w1 = [x0, e], z0, z1
        s.B.append(dict(ax=ax, p=[round(v, 5) for v in p], c0=round(w0, 5), c1=round(w1, 5), d=d, flat='y', g=s.g, src=src))


def gage(bf):
    return 2.25 if bf < 4.5 else 2.75 if bf < 5.5 else 3.5 if bf < 6.8 else 4.0 if bf < 8.2 else 5.5


def col_kind(cid, CORE_P, INT_P):
    if cid in CORE_P:
        p = [q for q in CORE_P[cid]['pieces'] if q['el0'] < 262.5 < q['el1']][0]
        return 'box' if 'B' in p else 'rolled'
    if cid in INT_P: return 'H'
    return 'perim'


def place(members, sh, axis, CB, CORE_P, INT_P, notes):
    """move each end to where its detail puts it; returns {member index: {end: dict(gap=inches off the support's face, sec=...)}}"""
    info = {}
    for i, m in enumerate(members):
        ax = axis(m); S_ = sh(m['shape']); bf = S_['bf'] / IN
        for end, side in (('a', 'left'), ('b', 'right')):
            e = m['ends'].get(end); det = m['sched'][side]
            if not e: continue
            q = m['b' if end == 'a' else 'a']; sg = 1 if m[end][ax] > q[ax] else -1
            rec = dict(det=det)
            if e['to'] == 'col':
                c = CB[e['id']]; ctr = (c['x'], c['z'])[ax]; half = (c['sx'] if ax == 0 else c['sz']) / 2
                face = ctr - sg * half; dist = abs(m[end][ax] - ctr) / IN
                kind = col_kind(e['id'], CORE_P, INT_P)
                new = None
                # the beam each section of the sheet is drawn for, by the side it comes from (the A values alone pick the wrong one here)
                frm = ('W' if sg > 0 else 'E') if ax == 0 else ('N' if sg > 0 else 'S')
                if (det, frm) in AA:
                    # 727 / 726 section a-a: seat on a stiffener, top clip, web angles welded to the column; the end 1/2" off its face
                    new = face - sg * 0.5 * IN; rec['aa'] = AA[(det, frm)]
                elif (det, frm) in FORCE:
                    sec = [s_ for s_ in D7[det] if s_['name'] == FORCE[(det, frm)]][0]; rec['sec'] = sec; new = face - sg * 0.5 * IN; rec['a1'] = sec['A'] - abs(new - ctr) / IN
                    if not 1.0 <= rec['a1'] <= 4.0: rec['a1'] = FIRST
                    if (det, frm) == ('727', 'N'):
                        # Y1-Y1 (3934): into the H's web between the flanges (A 0'-4"). The 16WF36, 3 1/2" off the column's centre line, is
                        # 7" from it at its flange's edge and the flanges' fillets start 5 5/8" out, so the beam stops 1/2" off the flange
                        # tips; Q / R (the sheet's bent plate) run in from it to the web's face, narrowed inside to clear the fillets
                        p_ = [q_ for q_ in CORE_P[e['id']]['pieces'] if q_['el0'] < 262.5 < q_['el1']][0]; W_ = WFCOL[p_['shape']]
                        new = face - sg * 0.5 * IN
                        rec['webgap'] = half / IN - W_['tw'] / 2 + 0.5
                        off = ((m[end][1 - ax]) - (c['x'], c['z'])[1 - ax]) / IN; toe = W_['d'] / 2 - W_['k']
                        rec['inside'] = (0.5, toe - off - 0.125, -toe - off + 0.125)
                elif det in D7 and PICK.get((m['no'], e['id'])) == 'a-a' and det == '702':
                    new = face - sg * SEAT702['gap'] * IN; rec['seat702'] = True
                elif det in D7:
                    nm = PICK.get((m['no'], e['id']))
                    if nm is None:
                        if len(D7[det]) != 1: raise SystemExit(f'conn7: no PICK for {m["no"]} at {e["id"]} (detail {det}: {[s_["name"] for s_ in D7[det]]})')
                        nm = D7[det][0]['name']
                    sec = next(s_ for s_ in D7[det] if s_['name'] == nm); rec['sec'] = sec
                    if ax == 1 and kind == 'box' and e['id'] in BOXIN and abs(m[end][0] - c['x']) / IN + bf / 2 + 0.25 <= BOXIN[e['id']]:
                        face += sg * RECESS * IN                     # (710, 721, 722, 725: a flange narrower than the opening goes in between the side plates)
                    new = face - sg * 0.5 * IN; a1 = sec['A'] - abs(new - ctr) / IN if sec['A'] is not None else FIRST
                    if not 1.0 <= a1 <= 4.0:
                        notes.append(f'{m["no"]} at {e["id"]}: {det} {nm} A {sec["A"]}" does not fit the column ({dist:.2f}" to its face); the first bolts {FIRST}" from the end'); a1 = FIRST
                    rec['a1'] = a1
                elif det in H7: new = m[end][ax] - sg * 0.5 * IN; rec['h'] = True
                elif det in P733: new = m[end][ax] - sg * 0.5 * IN
                elif det in SP: new = face - sg * 6 * IN
                elif det in KIP or det == '706': new = face - sg * 0.5 * IN
                if new is not None:
                    rec['moved'] = round((new - m[end][ax]) * sg / IN, 3)
                    m[end][ax] = round(new, 4)
                # the end was at the face it meets (a box's plate, an H column's flange or web); moved back from it by 'moved'
                rec['face'] = face; rec['gap'] = rec.get('webgap', max(-rec.get('moved', 0.0), 0.0)); rec['kind'] = kind
            elif e['to'] == 'beam' and det in BESIDE:
                # Book 5 names a column's detail for an end the lines bring to a girder by the column: the beam runs beside the column
                # (about 6" off its face) and sits on the detail's seat from the column's side face, its end A from the column's centre
                # line (726 X-X, 715 Z1-Z1, 727 Y1-Y1, 721 Z-Z, 725 Z-Z, 724 Z-Z, 714 Y-Y, 717); it no longer touches the girder
                cands = [c for c in CB.values() if abs((c['x'], c['z'])[ax] - m[end][ax]) < 3.0 and abs((c['x'], c['z'])[1 - ax] - m[end][1 - ax]) < 3.0]
                if cands:
                    c = min(cands, key=lambda c: abs((c['x'], c['z'])[ax] - m[end][ax]) + abs((c['x'], c['z'])[1 - ax] - m[end][1 - ax]))
                    ctr = (c['x'], c['z'])[ax]; secname, A = BESIDE[det]
                    sec = next((s_ for s_ in D7.get(det, []) if s_['name'] == secname), None)
                    halfa = (c['sx'] if ax == 0 else c['sz']) / 2 / IN
                    if A is None: A = sec['A'] if sec and sec['A'] is not None else halfa      # 717: no A drawn - the end at the column's far face (ASSUMED)
                    sec = sec or S('z', A, 14, (6.5, .5), (9.5, .5), L=(4, .75), name=secname)
                    rec['halfa'] = halfa
                    new = ctr - sg * A * IN
                    rec.update(moved=round((new - m[end][ax]) * sg / IN, 3), sec=sec, beside=c['id'], gap=0.0)
                    m[end][ax] = round(new, 4); m['ends'][end] = dict(to='col', id=c['id'], beside=True, det=det)
            elif e['to'] == 'beam' and (det in WEB or det in KIP or det in INTO or det in BWEB):
                m[end][ax] = round(m[end][ax] - sg * 0.5 * IN, 4); rec['gap'] = 0.5
            elif e['to'] == 'over' and det == '487A':
                # 6-AB2-138: a 12WF27 post on the girder's line, its flanges square to this beam; the beam 1/2" off its flange
                g = next(o for o in members if o['no'] == e['id'] and axis(o) != ax)
                pc = (g['a'][ax], m[end][1 - ax]); half = 11.96 / 2 * IN
                m[end][ax] = round(pc[0] - sg * (half + 0.5 * IN), 4)
                rec['gap'] = 0.5; rec['post'] = dict(c=pc, ax=ax, bot=g['top'], top=m['top'], gno=g['no'])
            info.setdefault(i, {})[end] = rec
    return info


def build(members, sh, axis, CB, KIN, info, by_girder):
    parts, bolts, notes, cuts = [], [], [], {}
    JOINT = {}; GL = {}
    def dims(m): S_ = sh(m['shape']); return S_['d'] / IN, S_['bf'] / IN, S_['tf'] / IN, S_['tw'] / IN
    def web_band(m):
        d, bf, tf, tw = dims(m); T = m['top']; k = KIN.get(m['shape'], tf + 0.75)
        return T - d * IN + k * IN, T - k * IN
    def pl_t(m): return m['pl']['t'] / IN if m.get('pl') else 0.0
    def angband(m, end, e, det):
        g = by_girder(m, end); T = m['top']
        if det in WEB: n, t, db, nm = WEB[det]
        elif det in BWEB and e.get('to') == 'beam': n, t, db, _l, nm = BWEB[det]
        elif det in INTO: n, t, db, nm = INTO[det]
        else:
            n, t, db = KIP[det], 5 / 16, .75
            nm = f'the standard framed connection for {det} (1966 Manual; Book 20 note 5): 2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3"'
        lo, hi = web_band(m)
        if g: lo, hi = max(lo, g['lo']), min(hi, g['hi'])
        cope = max(e.get('cope_top', 0) or 0, 0); hi = min(hi, T - cope - 0.25 * IN) if cope else hi
        while n > 1 and ((n - 1) * 3 + 2.5) * IN > hi - lo + 1e-6: n -= 1
        return g, n, t, db, nm, lo, hi
    # beams from both sides of a girder a little apart along it (3983 / 3968 by 3992): their outstanding legs back to back on the
    # girder's web share bolts, so their rows go on one 3" grid that gives each beam its full count inside its own web
    EMF = {}; ENDS = []
    for i, m in enumerate(members):
        for end, side in (('a', 'left'), ('b', 'right')):
            e = m['ends'].get(end); det = m['sched'][side]
            if e and e['to'] == 'beam' and (det in WEB or det in KIP or det in INTO or det in BWEB):
                ax = axis(m); q = m['b' if end == 'a' else 'a']; sg = 1 if m[end][ax] > q[ax] else -1
                ENDS.append((i, end, e['id'], sg, m[end][ax], m[end][1 - ax], angband(m, end, e, det)))
    for u in range(len(ENDS)):
        for v in range(u + 1, len(ENDS)):
            A_, B_ = ENDS[u], ENDS[v]
            if A_[2] != B_[2] or A_[3] == B_[3] or abs(A_[4] - B_[4]) > 0.35: continue
            dl = abs(A_[5] - B_[5])
            if dl < 0.05 or dl > 8.5 * IN: continue          # collinear (JOINT below) or legs apart
            best = None
            for k in range(24):
                ph = k * 0.125 * IN; rr = []
                for (_, _, _, _, _, _, (g_b, n_b, *_r, lo_b, hi_b)) in (A_, B_):
                    y0 = lo_b + 1.25 * IN; base = math.floor((y0 - ph) / (3 * IN)) * 3 * IN + ph
                    cand = [base + j * 3 * IN for j in range(0, 12) if y0 - 1e-6 <= base + j * 3 * IN <= hi_b - 1.25 * IN + 1e-6]
                    rr.append(cand)
                if len(rr[0]) < A_[6][1] or len(rr[1]) < B_[6][1]: continue
                cost = 0; pick = []
                for cand, E_ in zip(rr, (A_, B_)):
                    nn = E_[6][1]; mid = (E_[6][5] + E_[6][6]) / 2
                    k0 = min(range(len(cand) - nn + 1), key=lambda k0: abs(sum(cand[k0:k0 + nn]) / nn - mid))
                    sel = cand[k0:k0 + nn]; pick.append(sum(sel) / nn); cost += abs(pick[-1] - mid)
                if best is None or cost < best[0]: best = (cost, pick)
            if best:
                EMF[(A_[0], A_[1])], EMF[(B_[0], B_[1])] = best[1]
    for i, m in enumerate(members):
        ax = axis(m); d, bf, tf, tw = dims(m); T = m['top']; Bt = T - d * IN; g_ = gage(bf)
        for end, side in (('a', 'left'), ('b', 'right')):
            e = m['ends'].get(end); det = m['sched'][side]
            if not e: continue
            q = m['b' if end == 'a' else 'a']; sg = 1 if m[end][ax] > q[ax] else -1
            fr = Fr(ax, sg, m[end][ax], m[end][1 - ax], f'm{i}{end}', parts, bolts)
            rec = info.get(i, {}).get(end, {}); gap = rec.get('gap', 0.5)
            src0 = f'{m["no"]} ({m["shape"]}) {side} end, Book 5 support {det}'; tag = f'conn:{m["no"]}{end}'
            if e['to'] == 'col' and rec.get('beside'):
                # the seat from the column's side face under the beam beside it: PL Q across from the face to past the far flange, its
                # stiffener(s) P under it square to the face (B deep), bolts L through the bottom flange; R / clip across the top
                s = rec['sec']; c = CB[rec['beside']]; cl = (c['x'], c['z'])[1 - ax]; halfl = (c['sz'] if ax == 0 else c['sx']) / 2
                sdir = 1 if cl > fr.lat else -1; gapl = (abs(cl - fr.lat) - halfl) / IN
                Pw, Pt = s['P']; Qw, Qt = s['Q']; Bd = s['B'] or 10; Ln = s['L'] or (2, 1.0)
                src = f'{src0}: {ref(det)} section {s["name"]} (the beam beside the column, {gapl - bf / 2:.1f}" off its face; P {s["P"]}, Q {s["Q"]}, B {Bd}", L {Ln[0]} - {Ln[1]}")'
                ql = max(Qw, 7.0); d_in = (rec['sec']['A'] or rec['halfa']) - rec['halfa']     # the end's distance past the column's extent
                a0 = min(-1.0, -d_in - 3.0); a1 = max(a0 + ql, 3.0)
                for o in members:
                    # a girder just beyond the end (3948 beyond 3943 by 704, 3996 beyond 3982 by 905): the seat stops 1/4" short of its flange
                    if o is m or axis(o) == ax: continue
                    So = sh(o['shape']); ol = o['a'][ax]; lo_, hi_ = sorted([o['a'][1 - ax], o['b'][1 - ax]])
                    if not (lo_ - 0.3 <= fr.lat <= hi_ + 0.3): continue
                    dist = (ol - fr.F) * sg                         # + : beyond the end
                    if 0 < dist < 1.5:
                        j = members.index(o); oq = So['bf'] / 2
                        for oe in ('a', 'b'):
                            sec_o = info.get(j, {}).get(oe, {}).get('sec')
                            if sec_o and (o['ends'].get(oe) or {}).get('id') == rec['beside'] and sec_o.get('Q'):
                                oq = max(oq, max(sec_o['Q'][0], So['bf'] * 12) / 2 / 12)
                        a0 = max(a0, -(dist - oq) / IN + 0.25)
                a1 = max(a1, a0 + ql)
                q0, q1 = sorted([sdir * gapl, -sdir * (bf / 2 + 0.75)])
                fr.box(a0, a1, q0, q1, Bt - Qt * IN, Bt, src, tag + ':Q')
                for ap in ((a0 + 1.5, a1 - 1.5) if ql >= 10 else ((a0 + a1) / 2,)):
                    p0, p1 = sorted([sdir * gapl, sdir * max(gapl - Pw, g_ / 2 + 0.9)])      # clear of the nearer bolt line
                    fr.box(ap - Pt / 2, ap + Pt / 2, p0, p1, Bt - Qt * IN - Bd * IN, Bt - Qt * IN, src, tag + ':P')
                nb = Ln[0]; ac = max((a0 + a1) / 2, 3.0 if nb > 2 else 1.5)          # the bolts under the beam's own flange
                rows_ = [ac] if nb <= 2 else [ac - 1.5, ac + 1.5]
                if rows_[-1] + 1.5 > a1:
                    fr.box(a1, rows_[-1] + 1.5, q0, q1, Bt - Qt * IN, Bt, src, tag + ':Q')
                for k, a in enumerate(rows_):
                    left = nb - 2 * k                                  # an odd count: the last bolt on one gage line, never in the web
                    for sv in ((-g_ / 2, g_ / 2) if left >= 2 else (g_ / 2,)): fr.vbolt(a, sv, Bt - Qt * IN, Bt + tf * IN, Ln[1], src)
                r0, r1 = sorted([sdir * gapl, sdir * (bf / 2 - 0.5)])
                fr.box(a0 + 1.0, a0 + 5.0, r0, r1, T + pl_t(m) * IN, T + pl_t(m) * IN + .375 * IN, src + '; top: PL across from the face (shim)', tag + ':R')
                continue
            if e['to'] == 'col' and rec.get('seat702'):
                S7 = SEAT702; src = f'{src0}: {S7["src"]}'; gp = S7['gap']
                fw, ft, fl = S7['face']; st, sw, sdp = S7['stiff']
                y_q = Bt - S7['qt'] * IN
                fr.box(-gp, S7['ql'] - gp, -S7['qw'] / 2, S7['qw'] / 2, y_q, Bt, src, tag + ':Q')                   # the seat, from the face
                fr.box(-gp, fw - gp, -fl / 2, fl / 2, y_q - ft * IN, y_q, src, tag + ':face')                      # PL 4 x 3/4 x 0'-9" on the box
                for sd in (-1, 1):                                                                                 # 2 - PL 5/8 stiffeners, welded to the box
                    s0, s1 = sorted([sd * S7['qw'] / 2, sd * (S7['qw'] / 2 - st)])
                    fr.box(-gp, fw - gp, s0, s1, y_q - sdp * IN, y_q - ft * IN, src, tag + ':P')
                    fr.box(fw - gp, sw - gp, s0, s1, y_q - sdp * IN, y_q, src, tag + ':P')
                for r in range(S7['nb'] // 2):                                                                     # 8 - 1 1/8" A490, 2 lines x 4 rows
                    for sv in (-g_ / 2, g_ / 2): fr.vbolt(S7['face'][0] - gp + 1.5 + r * 3.375, sv, y_q, Bt + tf * IN, S7['db'], src)
                wt, wn, wd = S7['web']; lo, hi = web_band(m); em = (lo + hi) / 2; nr = wn // 2
                H_ = (nr - 1) * 3 + 3.0
                fr.box(-gp, 7.0 - gp, tw / 2, tw / 2 + wt, em - H_ / 2 * IN, em + H_ / 2 * IN, src, tag + ':web')            # PL 2 (5/16) on the web
                for a in (2.0, 5.0):
                    for r in range(nr): fr.hbolt(a, em + (r - (nr - 1) / 2) * 3 * IN, -tw / 2, tw / 2 + wt, wd, src)
                fr.box(-gp, 4 - gp, -3.0, 3.0, T, T + .375 * IN, src + '; top plate (shim)', tag + ':R')
                cuts[(i, end)] = S7['ql'] - gp + 0.25
                continue
            if e['to'] == 'col' and rec.get('aa'):
                A_ = rec['aa']; src = f'{src0}: {A_["src"]}'
                ql, qt, pt, pdp, nsb, dsb = A_['seat']
                fr.box(-gap, ql - gap, -4.0, 4.0, Bt - qt * IN, Bt, src, tag + ':Q')
                fr.box(-gap, ql - 0.5 - gap, -pt / 2, pt / 2, Bt - qt * IN - pdp * IN, Bt - qt * IN, src, tag + ':P')
                k_ = 0
                for a in (1.75, 3.75):
                    for sv in (-g_ / 2, g_ / 2):
                        if k_ < nsb: fr.vbolt(a, sv, Bt - qt * IN, Bt + tf * IN, dsb, src)
                        k_ += 1
                fr.box(-gap, 4 - gap, -2.5, 2.5, T, T + .375 * IN, src, tag + ':clip')
                fr.box(-gap, .375 - gap, -2.5, 2.5, T + .375 * IN, T + 4 * IN, src, tag + ':clip')
                lo, hi = web_band(m); n = 4
                while n > 1 and ((n - 1) * 3 + 2.5) * IN > hi - lo: n -= 1
                em = (lo + hi) / 2; L_ = (n - 1) * 3 + 2.5; e0, e1 = em - L_ / 2 * IN, em + L_ / 2 * IN; t = A_['angle_t']
                for sd in (-1, 1):
                    s0, s1 = sorted([sd * tw / 2, sd * (tw / 2 + 3)]); w0, w1 = sorted([sd * tw / 2, sd * (tw / 2 + t)])
                    fr.box(-gap, t - gap, s0, s1, e0, e1, src, tag + ':angle'); fr.box(t - gap, 3 - gap, w0, w1, e0, e1, src, tag + ':angle')
                for r in range(n): fr.hbolt(1.75 - gap, em + (r - (n - 1) / 2) * 3 * IN, -tw / 2 - t, tw / 2 + t, .75, src)
                cuts[(i, end)] = 6.5 - gap + 0.25
                continue
            if e['to'] == 'col' and det in KIP and 'sec' not in rec and d >= 24:
                c = CB[e['id']]; clat = (c['x'], c['z'])[1 - ax]; chalf = (c['sz'] if ax == 0 else c['sx']) / 2
                if abs(fr.lat - clat) > chalf:
                    # 6-AB1-213 detail 707: the 30WF108's end beside the box (its web 2 1/2" past the box's side wall) hangs from PL 1 1/4 on
                    # its top flange: the plate's tab welded C.P. (7/8 fillet) to the wall's outer face for 1'-0" past the box's face, the
                    # plate over the flange bolted 8 - 1 1/8" A490 (2 lines at the flange's gage, 4 rows @ 3 3/8")
                    sdir = 1 if clat > fr.lat else -1
                    wall = (abs(fr.lat - clat) - chalf) / IN                  # web to the wall's outer face (in), 2 1/2" on the sheet
                    src = f'{src0}: 6-AB1-213 detail 707: PL 1 1/4 over the top flange (8 - 1 1/8" A490), its tab welded C.P. to the box\'s side wall 1\'-0" past the face'
                    t_ = 1.25; Lp = 1.5 + 3 * 3.375 + 2.0
                    s_in, s_out = sorted([sdir * 7.75, -sdir * 4.5])
                    fr.box(-gap, Lp, s_in, s_out, T, T + t_ * IN, src, tag + ':PL')
                    b0, b1 = sorted([sdir * wall, -sdir * 4.5])
                    fr.box(-gap - 12.0, -gap, b0, b1, T, T + t_ * IN, src, tag + ':PL')
                    for r in range(4):
                        for sv in (-g_ / 2, g_ / 2): fr.vbolt(1.5 + r * 3.375, sv, T + t_ * IN, T - tf * IN, 1.125, src)
                    cuts[(i, end)] = Lp + 0.25
                    if (m['no'], side) in RAF912: notes.append(f'{m["no"]} {side} at {e["id"]}: 19-AB-912 names this support, but detail 707 hangs the end from PL 1 1/4 and draws no schedule angles to add under: not built')
                    continue
            if e['to'] == 'col' and (det in KIP or det == '706') and 'sec' not in rec:
                # the 30WF108s at the box columns: two framed angles on the web, the outstanding legs on the column's face (44.2K: the
                # 1966 Manual's 5 rows of 3/4" A325; 706: 8 - 3/4" A325, PL 3/8; 706 adds PL 9 1/2 x 1 x 1'-6" over the top flange, PL 8 x 1
                # seat on PL 7/8 x 9" stiffener 1'-4" deep, 6 - 1 1/8" A490)
                n = KIP.get(det, 8); t = 5 / 16 if det in KIP else 3 / 8
                lo, hi = web_band(m)
                while n > 1 and ((n - 1) * 3 + 2.5) * IN > hi - lo: n -= 1
                L_ = (n - 1) * 3 + 2.5
                em = hi - L_ / 2 * IN if d >= 24 else (lo + hi) / 2        # a deep girder: the angles high on the web, clear of the rows framing in below
                e0, e1 = em - L_ / 2 * IN, em + L_ / 2 * IN
                src = f'{src0}: ' + (f'the standard framed connection {det} (2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3")' if det in KIP else '6-AB1-212 detail 706: web angles 8 - 3/4" A325, PL 9 1/2 x 1 x 1\'-6" top, PL 8 x 1 seat on PL 7/8 stiffener 1\'-4" x 9", 6 - 1 1/8" A490')
                # a beam framing into this web within a foot of the end (the row at the 30WF's end, 707 / 706): this end's connection on the
                # other face only (707: PL 1 1/4 on one side, 8 - 1 1/8" A490), the row's angles on its face
                busy = set()
                for o in members:
                    if axis(o) == ax: continue
                    for oe in ('a', 'b'):
                        oo = o['ends'].get(oe)
                        if oo and oo.get('to') == 'beam' and oo.get('id') == m['no'] and abs(o[oe][1 - axis(o)] - m[end][ax]) < 1.0:
                            busy.add(1 if (o[oe][axis(o)] - fr.lat) * 1 > 0 else -1)
                sides = [sd for sd in (-1, 1) if sd not in busy] or [-1, 1]
                if det == '706': sides = []      # 706: the 30WF's end on its plates (R over the top flange, the seat Q on stiffener P)
                for sd in sides:
                    if sd > 0: fr.box(-gap, t - gap, tw / 2, tw / 2 + 4, e0, e1, src, tag + ':angle'); fr.box(t - gap, 3.5 - gap, tw / 2, tw / 2 + t, e0, e1, src, tag + ':angle')
                    else: fr.box(-gap, t - gap, -tw / 2 - 4, -tw / 2, e0, e1, src, tag + ':angle'); fr.box(t - gap, 3.5 - gap, -tw / 2 - t, -tw / 2, e0, e1, src, tag + ':angle')
                for r in (range(n) if sides else []):
                    if len(sides) == 2: fr.hbolt(2.25 - gap, em + (r - (n - 1) / 2) * 3 * IN, -tw / 2 - t, tw / 2 + t, .75, src)
                    else: fr.hbolt(2.25 - gap, em + (r - (n - 1) / 2) * 3 * IN, -sides[0] * tw / 2, sides[0] * (tw / 2 + t), .75, src)
                if sides: raf912(fr, m, side, e0, gap, tw, lo, src0, tag, notes)
                if det == '706':
                    fr.box(-gap, 18 - gap, -4.75, 4.75, T, T + 1 * IN, src, tag + ':R')
                    fr.box(-gap, 8 - gap, -4, 4, Bt - 1 * IN, Bt, src, tag + ':Q')
                    fr.box(-gap, 9 - gap, -7 / 16, 7 / 16, Bt - 17 * IN, Bt - 1 * IN, src, tag + ':P')
                    for a in (3.0, 6.375, 9.75):
                        for sv in (-g_ / 2, g_ / 2): fr.vbolt(a - gap, sv, T + 1 * IN, T - tf * IN, 1.125, src)
                    cuts[(i, end)] = 18 - gap + 0.25
                continue
            if e['to'] == 'col' and ('sec' in rec or rec.get('h') or det in P733 or det in SP):
                p_ = 3.375 if det in D7 and (rec.get('sec') or {}).get('L') and (rec['sec']['L'][1] >= 1.125) else 3.0
                if 'sec' in rec:
                    s = rec['sec']; src = f'{src0}: {ref(det)} section {s["name"]} (P {s["P"]}, Q {s["Q"]}, R {s["R"]}, B {s["B"]}", K {s["K"]}, L {s["L"]})'
                    Pw, Pt = s['P']; Qw, Qt = s['Q']; Bd = s['B']; Ln = s['L'] or (4, .75)
                    nrow = max(1, math.ceil(Ln[0] / 2)); pit = 3.375 if Ln[1] >= 1.125 else 3.0
                    a1 = rec.get('a1', 2.0) if not rec.get('inside') else 2.0; z6 = s['kind'] == 'z' and det not in ('717',) and Ln[0]
                    qlen = a1 + (nrow - 1) * pit + (1.0 if z6 else 1.5)              # (a 'z' seat's first figure is its length from the face, 6 1/4"; the plans draw it 6" across)
                    if not Ln[0]: qlen = max(qlen, Pw - gap)          # no bolts in it (715 b-b): the seat out over its stiffener
                    qw = max(Qw, bf) if not z6 else 7.0 if det == '721' else 6.0; gq = min(g_, 3.5) if z6 else g_; inner = BOXIN.get(e['id']) if ax == 1 else None
                    if inner: qw = min(qw, 2 * inner - 0.125)          # between the box's PL2s (an end along z on PL1)
                    ins = rec.get('inside')
                    if ins:
                        # the part inside the H (from the web's face to its flange tips) narrowed between the fillets
                        fr.box(-gap, -ins[0], max(-qw / 2, ins[2]), min(qw / 2, ins[1]), Bt - Qt * IN, Bt, src, tag + ':Q')
                        fr.box(-ins[0], qlen, -qw / 2, qw / 2, Bt - Qt * IN, Bt, src, tag + ':Q')
                    else:
                        for o in members:
                            # a beam framing in at this end whose web passes under this one's bottom: the seat stops 1/4" short of it
                            if o is m or axis(o) == ax: continue
                            So = sh(o['shape']); ol = o['a'][ax]; lo_, hi_ = sorted([o['a'][1 - ax], o['b'][1 - ax]])
                            if not (lo_ - 0.05 <= fr.lat + qw / 2 * IN and fr.lat - qw / 2 * IN <= hi_ + 0.05): continue
                            if o['top'] - So['d'] >= Bt - Qt * IN: continue
                            dd = (fr.F - ol) * fr.sg / IN - So['tw'] / IN / 2       # inches from this end into the beam to the web's near face
                            if -gap < dd < qlen: qlen = dd - 0.25; notes.append(f'{m["no"]} {end}: seat stopped at {o["no"]}\'s web ({qlen:.2f}")')
                        fr.box(-gap, qlen, -qw / 2, qw / 2, Bt - Qt * IN, Bt, src, tag + ':Q')
                    fr.box(-gap, -gap + Pw, -Pt / 2, Pt / 2, Bt - Qt * IN - Bd * IN, Bt - Qt * IN, src, tag + ':P')
                    for r in range(nrow if Ln[0] else 0):
                        for sv in ((-gq / 2, gq / 2) if Ln[0] >= 2 * (r + 1) else (gq / 2,)):
                            fr.vbolt(a1 + r * pit, sv, Bt - Qt * IN, Bt + tf * IN, Ln[1], src)
                    if s['kind'] == 'fp' and s['R'] and s['K']:
                        Rw, Rt = s['R']; Kn = s['K']; nk = max(1, math.ceil(Kn[0] / 2)); pk = 3.375 if Kn[1] >= 1.125 else 3.0
                        rlen = a1 + (nk - 1) * pk + 1.5
                        rw = max(Rw, bf) if not inner else min(max(Rw, bf), 2 * inner - 0.125)
                        if ins:
                            fr.box(-gap, -ins[0], max(-rw / 2, ins[2]), min(rw / 2, ins[1]), T, T + Rt * IN, src, tag + ':R')
                            fr.box(-ins[0], rlen, -rw / 2, rw / 2, T, T + Rt * IN, src, tag + ':R')
                        else: fr.box(-gap, rlen, -rw / 2, rw / 2, T, T + Rt * IN, src, tag + ':R')
                        for r in range(nk):
                            for sv in ((-g_ / 2, g_ / 2) if Kn[0] >= 2 * (r + 1) else (g_ / 2,)): fr.vbolt(a1 + r * pk, sv, T + Rt * IN, T - tf * IN, Kn[1], src)
                        cuts[(i, end)] = rlen + PL1_R
                    elif s.get('clip'):
                        fl, ul, ct, cln, cn, cd, offs, side = s['clip']
                        cl = f'{src0}: {ref(det)} section {s["name"]}: top clip L {fl:g} x {ul:g} x {ct:g} x 0\'-{cln:g}", {cn} - {cd:g}" A325'
                        fr.box(-gap, fl - gap, -cln / 2, cln / 2, T, T + ct * IN, cl, tag + ':clip')
                        fr.box(-gap, ct - gap, -cln / 2, cln / 2, T + ct * IN, T + ul * IN, cl, tag + ':clip')
                        for o_ in offs[:cn]: fr.vbolt(o_ - gap, side, T + ct * IN, T - tf * IN, cd, cl)
                        cuts[(i, end)] = fl - gap + 0.25
                    else:
                        # the top clip L 4 x 4 x 3/8 x 0'-4" (6-AB1-234 Z-Z, min.): its horizontal leg on the flange, the other up the face
                        ce = max(4 - gap, 3.0)
                        cl = f'{src0}: {ref(det)} / 6-AB1-234 Z-Z: top clip L 4 x 4 x 3/8 (min. 0\'-4"), welded to the column and the flange'
                        fr.box(-gap, ce, -2, 2, T, T + .375 * IN, cl, tag + ':clip')
                        fr.box(-gap, .375 - gap, -2, 2, T + .375 * IN, T + 4 * IN, cl, tag + ':clip')
                        cuts[(i, end)] = PL1_END - gap
                elif rec.get('h') or det in P733:
                    if det in P733: Pt, Qt, A, Kn = P733[det]; nm = f'{ref(det)}: P {Pt}, Q {Qt}, A {A}", K {Kn[0]} - {Kn[1]}"'
                    else:
                        H = H7[det]; into_web = rec.get('kind') == 'H' and _into_web(m, end, e, CB, ax)
                        Pt, Qt, A, Kn = H['w'] if into_web else H['f']
                        nm = f'{ref(det)} section {"b-b (into the web)" if into_web else "a-a (into a flange)"}: P {Pt}, Q {Qt}, {"B" if into_web else "A"} {A}", {"L" if into_web else "K"} {Kn[0]} - {Kn[1]}"'
                    src = f'{src0}: {nm}; top clip L and shim'
                    qlen = 2.0 + 3.0 + 1.5; qw = bf + 1.0
                    fr.box(-gap, qlen, -qw / 2, qw / 2, Bt - Qt * IN, Bt, src, tag + ':Q')
                    fr.box(-gap, -gap + 5.0, -Pt / 2, Pt / 2, Bt - Qt * IN - A * IN, Bt - Qt * IN, src, tag + ':P')
                    for r in range(2):
                        for sv in (-g_ / 2, g_ / 2): fr.vbolt(2.0 + r * 3.0, sv, Bt - Qt * IN, Bt + tf * IN, Kn[1], src)
                    cl = f'{src0}: {ref(det)}: top clip L 4 x 4 x 3/8 x 0\'-4" and shim'
                    fr.box(-gap, 4 - gap, -2, 2, T, T + .375 * IN, cl, tag + ':clip')
                    fr.box(-gap, .375 - gap, -2, 2, T + .375 * IN, T + 4 * IN, cl, tag + ':clip')
                    [fr.vbolt(2.25 - gap, sv, T + .375 * IN, T - tf * IN, .75, cl) for sv in (-1.5, 1.5)]
                    cuts[(i, end)] = 4 - gap + 0.25
                elif det in SP:
                    Pt, Kn, db = SP[det]; nr = Kn // 2
                    src = f'{src0}: {ref(det)}: PL P {Pt}" welded C.P. to the column, {Kn} - {db}" bolts K @ 3" in two lines (1 1/2", 3", 1 1/2"), slotted top and bottom rows, the beam 6" off the face'
                    lo, hi = web_band(m); H_ = (nr - 1) * 3 + 3.0; em = (lo + hi) / 2
                    while nr > 1 and H_ * IN > hi - lo: nr -= 1; H_ = (nr - 1) * 3 + 3.0
                    sd = 1
                    fr.box(-gap, 6.0, tw / 2, tw / 2 + Pt, em - H_ / 2 * IN, em + H_ / 2 * IN, src, tag + ':P')
                    for a in (1.5, 4.5):
                        for r in range(nr): fr.hbolt(a, em + (r - (nr - 1) / 2) * 3 * IN, -tw / 2, tw / 2 + Pt, db, src)
            elif e['to'] == 'beam' and (det in WEB or det in KIP or det in INTO or det in BWEB):
                g, n, t, db, nm, lo, hi = angband(m, end, e, det)
                L_ = (n - 1) * 3 + 2.5; em = EMF.get((i, end), (lo + hi) / 2)
                jk = (e['id'], round(fr.lat, 1), round(fr.F + fr.sg * gap * IN, 1))
                if jk in JOINT:
                    # a beam from the other side at the same point: its angles on the same bolts through the girder's web (one bolt each)
                    em0, n0 = JOINT[jk]
                    if abs(em0 - em) < (hi - lo) / 2: em, n = em0, min(n, n0) if n0 <= n else n0 if ((n0 - 1) * 3 + 2.5) * IN <= hi - lo else n
                else: JOINT[jk] = (em, n)
                # the outstanding legs on the girder's web (world: along the girder), each 4" unless a column face stops it 1/4" short
                leg = {sd: 4.0 for sd in (-1, 1)}
                for c in CB.values():
                    clo, chi = (c['x'] - c['sx'] / 2, c['x'] + c['sx'] / 2) if ax == 0 else (c['z'] - c['sz'] / 2, c['z'] + c['sz'] / 2)
                    llo, lhi = (c['z'] - c['sz'] / 2, c['z'] + c['sz'] / 2) if ax == 0 else (c['x'] - c['sx'] / 2, c['x'] + c['sx'] / 2)
                    A_ = sorted([fr.F + fr.sg * gap * IN, fr.F - fr.sg * (t - gap) * IN])
                    if A_[1] < clo or A_[0] > chi: continue
                    for sd in (-1, 1):
                        face = (llo - fr.lat) / IN if sd > 0 else (fr.lat - lhi) / IN       # the column's near face from the beam's line (in)
                        if tw / 2 < face < tw / 2 + 4.25: leg[sd] = max(min(leg[sd], face - tw / 2 - 0.25), 3.0)
                # a beam from the girder's other side a little along it (3983 / 3968 by 3992): where the outstanding legs lie back to back
                # on the girder's web, one bolt line through both (and the same 3" rows), as the shop would punch it
                lines = {sd: fr.lat + sd * (tw / 2 + 2.5) * IN for sd in (-1, 1)}      # the 1966 Manual's 2 1/2" gage on the outstanding legs, from the heel      # the gage lines in world (along the girder)
                side_g = fr.sg
                rows0 = None
                nut = 0.94 * db                                      # half the nut across its corners (heavy hex)
                allow = {sd: sorted([fr.lat + sd * (tw / 2 + t + nut + 0.05) * IN, fr.lat + sd * (tw / 2 + leg[sd] - 1.0) * IN]) for sd in (-1, 1)}
                moved_ = []
                for q_ in GL.get(e['id'], []):
                    if q_['side'] == side_g or abs(q_['F'] - (fr.F + fr.sg * gap * IN)) > 0.2 or abs(q_['lat'] - fr.lat) < 0.05: continue
                    for sd in (-1, 1):
                        lo_, hi_ = sorted([fr.lat + sd * tw / 2 * IN, fr.lat + sd * (tw / 2 + leg[sd]) * IN])
                        for k_, (qlo, qhi, qline) in enumerate(q_['legs']):
                            if min(hi_, qhi) - max(lo_, qlo) <= 1.0 * IN: continue
                            qa = q_['allow'][k_]; w0, w1 = max(qa[0], allow[sd][0]), min(qa[1], allow[sd][1])
                            if w1 < w0: continue
                            ln = (w0 + w1) / 2; lines[sd] = ln; rows0 = q_['rows']
                            for bi in q_['bolts'][k_]:
                                bb = bolts[bi]; bb['p'][1 if bb['ax'] == 0 else 0] = round(ln, 5)
                            q_['legs'][k_] = (qlo, qhi, ln)
                L_ = (n - 1) * 3 + 2.5; e0, e1 = em - L_ / 2 * IN, em + L_ / 2 * IN
                src = f'{src0}: {nm}'
                sides_ = (SINGLE[det],) if det in SINGLE else (-1, 1)
                if det in BWEB:
                    # the beam beside a column: its clip on the side away from the column (the column's own connection on the girder's
                    # web takes the near side, as 727 / 726 draw it)
                    cn = min(CB.values(), key=lambda c: abs((c['x'], c['z'])[ax] - fr.F) + abs((c['x'], c['z'])[1 - ax] - fr.lat))
                    if abs((cn['x'], cn['z'])[ax] - fr.F) < 2.5 and abs((cn['x'], cn['z'])[1 - ax] - fr.lat) < 2.5:
                        sides_ = (1 if fr.lat > (cn['x'], cn['z'])[1 - ax] else -1,)
                if det in SINGLE: leg = {sd: min(leg[sd], 3.0) for sd in leg}       # L 3 x 3
                wl = 3.0 if det in SINGLE else 3.5; ha = 1.75 if det in SINGLE else 2.25
                if det in BWEB:
                    wl = BWEB[det][3]; ha = 1.75 if wl <= 3 else 2.0
                    leg = {sd: min(leg[sd], wl) for sd in leg}
                for sd in sides_:
                    s_in = tw / 2
                    if sd > 0:
                        fr.box(-gap, t - gap, s_in, s_in + leg[sd], e0, e1, src, tag + ':angle'); fr.box(t - gap, wl - gap, s_in, s_in + t, e0, e1, src, tag + ':angle')
                    else:
                        fr.box(-gap, t - gap, -s_in - leg[sd], -s_in, e0, e1, src, tag + ':angle'); fr.box(t - gap, wl - gap, -s_in - t, -s_in, e0, e1, src, tag + ':angle')
                rows = []; bi_ = {-1: [], 1: []}
                for r in range(n):
                    ee = em + (r - (n - 1) / 2) * 3 * IN; rows.append(ee)
                    if len(sides_) == 1: fr.hbolt(ha - gap, ee, -tw / 2, tw / 2 + t, db, src) if sides_[0] > 0 else fr.hbolt(ha - gap, ee, -tw / 2 - t, tw / 2, db, src)
                    else: fr.hbolt(2.25 - gap, ee, -tw / 2 - t, tw / 2 + t, db, src)
                    if g:
                        for sd in sides_:
                            sv_ = (lines[sd] - fr.lat) / IN
                            if abs(sv_) > tw / 2 + leg[sd] - 0.875: sv_ = sd * (tw / 2 + leg[sd] - 1.0)
                            fr.abolt(-gap + t, -gap - g['tw'], sv_, ee, db, src)     # through the outstanding legs and the girder's web
                            bi_[sd].append(len(bolts) - 1)
                raf912(fr, m, side, e0, gap, tw, lo, src0, tag, notes)
                if g:
                    GL.setdefault(e['id'], []).append(dict(side=side_g, F=fr.F + fr.sg * gap * IN, rows=rows, lat=fr.lat,
                        legs=[(*sorted([fr.lat + sd * tw / 2 * IN, fr.lat + sd * (tw / 2 + leg[sd]) * IN]), lines[sd]) for sd in (-1, 1)],
                        allow=[allow[sd] for sd in (-1, 1)], bolts=[bi_[sd] for sd in (-1, 1)]))
            elif e['to'] == 'over' and det == '487A':
                P_ = rec['post']; src = f'{src0}: 6-AB2-138 detail 487A: post PC 12WF27 on {P_["gno"]} (5/16, 1/4 welds), 3/8 PL stiffeners both sides of {P_["gno"]}\'s web under it; this beam on the standard connection 53.0K'
                # the post in this beam's frame: its far flange from a = -gap - 11.96 to -gap - 11.96 + 0.4, the web between
                pd, pbf, ptf, ptw = 11.96, 6.5, 0.4, 0.24
                a_n, a_f = -gap, -gap - pd
                fr.box(a_f, a_f + ptf, -pbf / 2, pbf / 2, P_['bot'], P_['top'], src, tag + ':post')
                fr.box(a_n - ptf, a_n, -pbf / 2, pbf / 2, P_['bot'], P_['top'], src, tag + ':post')
                fr.box(a_f + ptf, a_n - ptf, -ptw / 2, ptw / 2, P_['bot'], P_['top'], src, tag + ':post')
                n = 4; lo, hi = web_band(m); L_ = min((n - 1) * 3 + 2.5, (hi - lo) / IN)
                while n > 1 and ((n - 1) * 3 + 2.5) * IN > hi - lo: n -= 1
                L_ = (n - 1) * 3 + 2.5; em = (lo + hi) / 2; e0, e1 = em - L_ / 2 * IN, em + L_ / 2 * IN
                for sd in (-1, 1):
                    if sd > 0: fr.box(-gap, 5 / 16 - gap, tw / 2, tw / 2 + 4, e0, e1, src, tag + ':angle'); fr.box(5 / 16 - gap, 3.5 - gap, tw / 2, tw / 2 + 5 / 16, e0, e1, src, tag + ':angle')
                    else: fr.box(-gap, 5 / 16 - gap, -tw / 2 - 4, -tw / 2, e0, e1, src, tag + ':angle'); fr.box(5 / 16 - gap, 3.5 - gap, -tw / 2 - 5 / 16, -tw / 2, e0, e1, src, tag + ':angle')
                for r in range(n):
                    ee = em + (r - (n - 1) / 2) * 3 * IN
                    fr.hbolt(2.25 - gap, ee, -tw / 2 - 5 / 16, tw / 2 + 5 / 16, .75, src)
                    for sd in (-1, 1): fr.abolt(-gap + 5 / 16, -gap - ptf, sd * 2.5, ee, .75, src)
            elif e['to'] == 'seat719':
                pass   # built below (719 / 719A b-b at 1006)
            elif e['to'] == 'beside':
                pass   # the rows across the box columns: built by row() below
            else:
                notes.append(f'{m["no"]} {end} ({e["to"]}, {det}): not built')
    # 715 (6-AB1-221), v2.3.4 (the user: "do what the plan says"): 3936 passes beside 605's W face on its way into 3929's web (section
    # b-b) and is held by the column too: section a-a's seat PL 8 1/2 x 1/2 (7" out from the face; 8 1/2" along the beam) on a PL 1/2
    # stiffener 10" deep, 1" short of the seat's edge (3/8 welds), and the plan's top clip (L 6 x 3 1/2 x 3/8 x 0'-6" as the other clip
    # on the sheet) with 2 - 1" A325 through the flange, 3" apart along the beam.  Both end at the column's S end (the plan).  The plan
    # draws the clip's bolts over the web's line (scaled): they go on the flange's E half, 3" from the face, the nearest gage clear of it.
    for i, m in enumerate(members):
        if m['no'] != 3936: continue
        d, bf, tf, tw = dims(m); T = m['top']; Bt = T - d * IN; pt = pl_t(m)
        c5 = CB['605']; face = c5['x'] - c5['sx'] / 2      # 605's W face
        zs = c5['z'] + c5['sz'] / 2 - 4.25 * IN             # the seat's and the clip's S ends on 605's S face
        fr = Fr(0, 1, face, zs, f'm{i}b', parts, bolts)     # a: inches W from the face; s: inches along the beam (z)
        src = f'{m["no"]} ({m["shape"]}) beside column 605, {ref("715")} section a-a / plan: seat PL 8 1/2 x 1/2 (7" out) on PL 1/2 x 10" stiffener (3/8 welds); top clip L 6 x 3 1/2 x 3/8 x 0\'-6", 2 - 1" A325'
        tag = f'conn:{m["no"]}:605'
        fr.box(0, 7, -4.25, 4.25, Bt - .5 * IN, Bt, src, tag + ':Q')
        fr.box(0, 6, -.25, .25, Bt - .5 * IN - 10 * IN, Bt - .5 * IN, src, tag + ':P')
        top = T + pt * IN; zc = 4.25 - 3.0                  # the clip's 6" along the beam, its S end on the seat's
        fr.box(0, 6, zc - 3, zc + 3, top, top + .375 * IN, src, tag + ':clip')
        fr.box(0, .375, zc - 3, zc + 3, top + .375 * IN, top + 3.5 * IN, src, tag + ':clip')
        for sv in (zc - 1.5, zc + 1.5): fr.vbolt(3.0, sv, top + .375 * IN, T - tf * IN, 1.0, src)
        notes.append('3936 beside 605: 715 section a-a seat and the plan\'s top clip (v2.3.4)')
    # 719 / 719A at 1006 (6-AB1-225 section b-b; v2.3.6): 3984 over the row (BU 16 x 6 3911 / 16WF36 3910 along 1006's N face), its
    # bottom coped: PL 9 x 5/8 welded under the coped web (10", its end to the beam's end); PL 9"/7" x 5/8 x 1'-3" under it on the row's
    # top (3/8 welds), tapered on its E edge to clear 1006's W face; the bolts through both plates and the row's top flange (two lines
    # on the row's gage, drawn; 2 each, 3/4" A325 ASSUMED: count and size not given); 719A: L 4 x 3 1/2 x 7/16 x 1'-4", its 4" leg
    # welded to 1006's W face (3/8, 2" returns top and bottom), its 3 1/2" leg at the beam's end, the web welded to it (3/8)
    for i, m in enumerate(members):
        e = m['ends'].get('a')
        if not e or e.get('to') != 'seat719': continue
        d, bf, tf, tw = dims(m); c6 = CB[e['id']]; xW = c6['x'] - c6['sx'] / 2; zend = m['a'][1]; xw = m['a'][0]
        g = f'm{i}a'; src = f'{m["no"]} ({m["shape"]}) left end at {e["id"]}, Book 5 support 719 / remark 5 (719A): {ref("719")} section b-b'
        tag = f'conn:{m["no"]}a'
        # the row under it: 3911's top (El 262.750), its flange 6" on z 38.0413
        rz = 38.0413; rt = 262.75
        e1 = rt + .625 * IN; e2 = e1 + .625 * IN
        z0 = zend - 10 * IN; z1 = z0 + 15 * IN; xe = 23.80                 # E edge 1/8" W of 3910 / 3911's a-a top plate (x 23.812)
        xw0 = xe - 9 * IN
        pts = [[xw0, z0], [xe, z0], [xe - 2 * IN, z1], [xw0, z1]]
        parts.append(dict(lo=[round(xw0, 5), round(rt, 5), round(z0, 5)], hi=[round(xe, 5), round(e1, 5), round(z1, 5)], poly=[[round(a_, 5), round(b_, 5)] for a_, b_ in pts],
                          g=g, src=src + ': PL 9"/7" x 5/8 x 1\'-3" on the row\'s top (3/8 welds), tapered clear of 1006\'s W face', tag=tag + ':seat'))
        parts.append(dict(lo=[round(xw0, 5), round(e1, 5), round(z0, 5)], hi=[round(xe, 5), round(e2, 5), round(zend, 5)], g=g,
                          src=src + ': PL 9 x 5/8 under the coped web, 10" (3/8 welds)', tag=tag + ':bearing'))
        for zb in (rz - 1.75 * IN, rz + 1.75 * IN):
            for xb in (xw - 1.5 * IN, xw + 1.5 * IN):
                bolts.append(dict(ax=1, p=[round(xb, 5), round(zb, 5)], c0=round(e2, 5), c1=round(rt - 1.0 * IN, 5), d=.75, flat='z', g=g,
                                  src=src + ': bolts through both plates and the row\'s top flange (two lines drawn on the row\'s gage; 2 - 3/4" A325 each ASSUMED)'))
        t = 7 / 16 * IN; a0 = e1; a1 = e1 + 16 * IN
        parts.append(dict(lo=[round(xW - t, 5), round(a0, 5), round(zend, 5)], hi=[round(xW, 5), round(a1, 5), round(zend + 4 * IN, 5)], g=g,
                          src=src + ' / 719A: L 4 x 3 1/2 x 7/16 x 1\'-4", its 4" leg welded 3/8 to 1006\'s W face (2" returns top and bottom)', tag=tag + ':719A'))
        parts.append(dict(lo=[round(xW - 3.5 * IN, 5), round(a0, 5), round(zend, 5)], hi=[round(xW - t, 5), round(a1, 5), round(zend + t, 5)], g=g,
                          src=src + ' / 719A: L 4 x 3 1/2 x 7/16 x 1\'-4", the 3 1/2" leg at the beam\'s end, the web welded to it (3/8)', tag=tag + ':719A'))
        # the plan's L 3 x 3 x 3/8 x 0'-8" ("Use in detail 719A only"), v2.3.7 (the user: "that sounds good"): a clip on 3984's top
        # flange, its flat leg from 1006's W face 3" W across the web's line, its up leg welded to the column's W face; 8" along the
        # beam, as the plan draws it (from 4 3/4" N of 1006's N face line to 3 1/4" S of it, scaled)
        top = m['top']; tc = 3 / 8 * IN; za = c6['z'] - c6['sz'] / 2 - 4.75 * IN; zb = za + 8 * IN
        csrc = src + ' / 719A: L 3 x 3 x 3/8 x 0\'-8" (plan: "Use in detail 719A only"), a clip on the top flange welded to 1006\'s W face (its height read so, v2.3.7)'
        parts.append(dict(lo=[round(xW - 3 * IN, 5), round(top, 5), round(za, 5)], hi=[round(xW, 5), round(top + tc, 5), round(zb, 5)], g=g, src=csrc, tag=tag + ':719A'))
        parts.append(dict(lo=[round(xW - tc, 5), round(top + tc, 5), round(za, 5)], hi=[round(xW, 5), round(top + 3 * IN, 5), round(zb, 5)], g=g, src=csrc, tag=tag + ':719A'))
        notes.append(f'{m["no"]} at {e["id"]}: 719 b-b seat plates, 719A\'s L 4 x 3 1/2 and L 3 x 3 clip')
    return parts, bolts, notes, cuts


INT_FL = {}
BOXIN = {}        # box column id -> inside half-width between its PL2s (in), for ends along z on PL1
def _into_web(m, end, e, CB, ax):
    """at an H column (14WF; columns.json flangesAlong), a beam running in the flanges' plane meets the web between them"""
    fl = INT_FL.get(e['id'])
    return fl is not None and (fl == 'x') == (ax == 0)


ROW = {   # the rows across the box columns' faces, spliced on the column's centre line (seat PL on the face plate, flange splice on top)
    '703': dict(top=(8.75, 1.0), seat=(8.75, 1.0), face=(4, 1.0, 9), stiff=None, K=(16, 1.125), L=(16, 1.125), src='6-AB1-209 detail 703 (X-X): PL R 8 3/4 x 1 top, PL Q 8 3/4 x 1 seat on PL 4 x 1 x 0\'-9" (top & bottom, welded to the box), 16 - 1 1/8" A490 K and L, shim'),
    '703A': dict(top=(8.75, .375), seat=(8.75, .375), face=(4, 1.0, 9), stiff=None, K=(6, 1.0), L=(6, 1.0), src='6-AB1-209 detail 703A (X1-X1): PL R / Q 8 3/4 x 3/8, PL 4 x 1 x 0\'-9", 6 - 1" A325 K and L'),
    '705': dict(top=(8.0, .75), seat=(8.0, .75), face=(4, .75, 8), stiff=(.625, 7.5, 10), K=(12, 1.0), L=(12, 1.0), src='6-AB1-211 detail 705: PL 8 x 3/4 (top splice and seat), PL 4 x 3/4 x 0\'-8" on the face, PL 5/8 stiffener 10" x 7 1/2", 12 - 1" A490, clip L, shim'),
    '705A': dict(top=(8.0, .75), seat=(8.0, .75), face=(4, .75, 8), stiff=(.625, 7.5, 10), K=(6, 1.0), L=(6, 1.0), src='6-AB1-211 detail 705A: PL 8 x 3/4, PL 4 x 3/4 x 0\'-8", PL 5/8 stiffener, 6 - 1" A325'),
    # v2.3.1: each beside-the-column end on its own sheet's plates (until v2.2.21 every one took detail 705's).  X-X (6-AB1-234): PL R on the
    # top flange (bolts K, or welded where the schedule gives none), PL Q under the bottom flange (bolts L), PL P under Q welded to the face
    '701X': dict(top=(8.75, 1.0), seat=(8.75, 1.0), face=(4, 1.0, 9), stiff=(.75, 8.25, 12), nst=2, K=(9, 1.125), L=(9, 1.125),
                 src='6-AB1-207 detail 701 section X-X: P 2 PLs 8 1/4 x 3/4 (B 1\'-0"), Q / R 8 3/4 x 1, PL 4 x 1 x 0\'-9" top & bottom on the box, K / L 9 - 1 1/8" A490'),
    '701X1': dict(top=(8.0, .875), seat=(8.0, .875), face=(4, 1.0, 9), stiff=(.625, 8.0, 10), nst=1, K=(6, 1.0), L=(6, 1.0),
                  src='6-AB1-207 detail 701 section X1-X1: P 8 x 5/8 (B 0\'-10"), Q same as R, R 7/8 (8" wide ASSUMED), K / L 6 - 1" A490'),
    '702X': dict(top=(8.75, 1.0), seat=(8.75, 1.0), face=(4, 1.0, 9), stiff=(.75, 8.25, 12), nst=2, K=(9, 1.125), L=(9, 1.125),
                 src='6-AB1-208 detail 702 section X-X: P 2 PLs 8 1/4 x 3/4 (B 1\'-0"), Q / R 8 3/4 x 1, PL 4 x 1 x 0\'-9" top & bottom, K / L 9 - 1 1/8" A490'),
    '702S': dict(top=(8.0, .75), seat=(8.0, .75), face=(4, .75, 9), stiff=(.625, 7.5, 12), nst=1, K=(8, 1.0), L=(8, 1.0),
                 src='6-AB1-208 detail 702 plan (the row beside the end face): PL 8 x 3/4 top and seat, PL 4 x 3/4 x 0\'-9" on the box, 8 - 1" A490 (each plate ASSUMED), PL 5/8 stiffener (as section a-a)'),
    '707': dict(top=(8.25, .75), seat=(8.25, 1.0), face=(4, 1.0, 9), stiff=(.75, 7.5, 12), nst=2, K=(14, 1.125), L=(14, 1.125),
                src='6-AB1-213 detail 707 section a-a: PL 3/4 top & bottom splice plates, 7 - 1 1/8" A325 each beam each flange, the seat PL 8 1/4 x 1 on PL 4 x 1 x 0\'-9", 2 - PL 3/4 stiffeners C.P.'),
    '712X': dict(top=(8.0, .625), seat=(10.5, .625), face=None, stiff=(.625, 7.0, 12), qlen=16.0, nst=2, K=None, L=(3, 1.0),
                 src='6-AB1-218 detail 712 section X-X: P 2 PLs 7 x 5/8 (B 1\'-0"), Q 10 1/2 x 5/8 x 1\'-4", R 8 x 5/8 (welded 1/2), L 3 - 1" A325'),
    '713X': dict(top=(6.5, .625), seat=(10.0, .625), face=None, stiff=(.625, 7.0, 12), qlen=16.0, nst=2, K=None, L=(3, 1.0),
                 src='6-AB1-219 detail 713 section X-X: P 2 PLs 7 x 5/8 (B 1\'-0"), Q 10 x 5/8 x 1\'-4", R 6 1/2 x 5/8 (welded 1/2), L 3 - 1" A325'),
    '713a': dict(top=(4.0, .375), seat=(10.0, .625), face=None, stiff=(.625, 7.0, 14), nst=1, K=None, L=(4, .875),
                 src='6-AB1-219 detail 713 section a-a: the 30WF108 beside the face on PL 10 x 5/8 (bolts 4 - 7/8" ASSUMED), PL 5/8 stiffener 1\'-2" x 7", top clip welded 5/16'),
    '716X': dict(top=(6.5, .625), seat=(10.5, .625), face=None, stiff=(.625, 7.0, 12), qlen=14.0, nst=2, K=None, L=(3, 1.0),
                 src='6-AB1-222 detail 716 section X-X: P 2 PLs 7 x 5/8 (B 1\'-0"), Q 10 1/2 x 5/8 x 1\'-2", R 6 1/2 x 5/8 (welded 1/2), L 3 - 1" A325'),
    '718X': dict(top=(8.0, .4375), seat=(10.0, .625), face=None, stiff=(.625, 7.0, 10), qlen=16.0, nst=2, K=None, L=(3, 1.0),
                 src='6-AB1-224 detail 718 section X-X: P 2 PLs 7 x 5/8 (B 0\'-10"), Q 10 x 5/8 x 1\'-4", L 3 - 1" A325; top: L 8 x 4 x 7/16 (its 8" leg on the flange)'),
    '719': dict(top=(8.0, .875), seat=(8.0, .875), face=(4, .875, 11), stiff=(.625, 8.0, 12), nst=1, K=(12, 1.125), L=(12, 1.125),
                src='6-AB1-225 detail 719 section a-a: PL 8 x 7/8 top and bottom, 6 - 1 1/8" A490 each beam each plate, PL 4 x 7/8 x 0\'-11" on the box, PL 8 x 5/8 x 1\'-0" stiffener'),
    '720': dict(top=(8.0, .875), seat=(8.0, .875), face=(4, .875, 14), stiff=(.625, 7.5, 12), nst=2, K=(16, 1.125), L=(16, 1.125),
                src='6-AB1-226 detail 720: PL 7/8 top and bottom, 8 - 1 1/8" A490 each flange, PL 4 x 7/8 x 1\'-2" on the box, PL 7 1/2 x 5/8 stiffeners 1\'-0"'),
    '720N': dict(top=(7.0, .875), seat=(7.0, .875), face=None, stiff=None, nst=0, K=(6, 1.125), L=(6, 1.125),
                 src='6-AB1-226 detail 720: the beam framing in on the row\'s PL 7/8, 6 - 1 1/8" A490 each flange'),
}
ROWSEC = {(4001, '501'): '701X', (3924, '501'): '701X1', (4001, '1001'): '701X', (3924, '1001'): '701X1',
          (4006, '508'): '702X', (3920, '508'): '702S', (4006, '1008'): '702X', (3920, '1008'): '702S',
          (3925, '503'): '707', (3925, '1003'): '707', (3926, '1003'): '707',
          (3954, '603'): '712X', (3991, '903'): '713X', (3985, '903'): '713a', (3991, '904'): '716X', (3992, '906'): '718X',
          (3910, '1006'): '719', (3911, '1006'): '719', (3911, '1005'): '720', (3982, '1005'): '720N'}
def row(members, sh, axis, CB, parts, bolts):
    """one splice per pair of row beams butting beside a box column: the top splice plate R across the joint, the seat plate Q under both
    bottom flanges on the face plate welded to the column, a stiffener under it on the column's centre line"""
    done = set(); notes = []
    for i, m in enumerate(members):
        ax = axis(m)
        for end, side in (('a', 'left'), ('b', 'right')):
            e = m['ends'].get(end)
            if not e or e['to'] != 'beside' or (e['id'], round(m[end][1 - ax], 2)) in done: continue
            det = m['sched'][side]; key = ROWSEC.get((m['no'], e['id']), det)
            if key not in ROW: raise SystemExit(f'conn7.row: no plates for {m["no"]} beside {e["id"]} (Book 5 {det})')
            spec = ROW[key]
            done.add((e['id'], round(m[end][1 - ax], 2)))
            S_ = sh(m['shape']); d, bf, tf = S_['d'] / IN, S_['bf'] / IN, S_['tf'] / IN; T = m['top']; Bt = T - d * IN; g_ = gage(bf)
            for o in members:
                # the partner's top / bottom (a type 100 beside a type 700: the plates on the higher top and the lower bottom, shimmed)
                if o is m or axis(o) != ax: continue
                for oe in ('a', 'b'):
                    oo = o['ends'].get(oe)
                    if oo and oo.get('to') == 'beside' and oo.get('id') == e['id'] and abs(o[oe][ax] - m[end][ax]) < 1e-3 and abs(o[oe][1 - ax] - m[end][1 - ax]) < 0.05:
                        So = sh(o['shape']); T = max(T, o['top']); Bt = min(Bt, o['top'] - So['d'])
            q = m['b' if end == 'a' else 'a']; sg = 1 if m[end][ax] > q[ax] else -1
            fr = Fr(ax, sg, m[end][ax], m[end][1 - ax], f'm{i}{end}', parts, bolts)
            c = CB[e['id']]; ctr = (c['x'], c['z'])[1 - ax]; half = (c['sx'] if ax == 1 else c['sz']) / 2
            sdir = 1 if ctr > fr.lat else -1; gapf = (abs(ctr - fr.lat) - half) / IN     # beam centre to the column face (in)
            partner = any(o is not m and axis(o) == ax and any((o['ends'].get(oe) or {}).get('to') == 'beside' and o['ends'][oe].get('id') == e['id']
                          and abs(o[oe][ax] - m[end][ax]) < 1e-3 and abs(o[oe][1 - ax] - m[end][1 - ax]) < 0.05 for oe in ('a', 'b')) for o in members)
            KL = spec['K'] or spec['L']
            nk = max(1, math.ceil(KL[0] / (4 if partner else 2))); pk = 3.375 if KL[1] >= 1.125 else 3.0
            Lh = max(2.0 + (nk - 1) * pk + 1.5, spec.get('qlen', 0.0))      # each side of the joint (Q's length where the schedule gives it)
            src = f'{m["no"]} at {e["id"]} (Book 5 {det}): {spec["src"]}'; tag = f'conn:{m["no"]}{end}'
            Rw, Rt = spec['top']; Qw, Qt = spec['seat']
            A0 = -Lh if partner else 0.0          # a lone beam beside the column: the plates on its own side of the centre line only
            if not partner:
                # a beam square to this one framing end-on into the same column just past this end (4018 / 4022 / 4013 by the corner
                # boxes, detail 702 / 701): this end's plates start clear of that beam's seat and top plate
                for o in members:
                    if axis(o) == ax: continue
                    So = sh(o['shape']); ol = o['a'][ax]
                    for oe in ('a', 'b'):
                        oo = o['ends'].get(oe)
                        if not (oo and oo.get('to') == 'col' and oo.get('id') == e['id'] and abs(o[oe][1 - ax] - m[end][1 - ax]) < 1.5): continue
                        h = max(So['bf'] * 12, 8.75) / 2 + 0.25
                        need = sg * (m[end][ax] - ol) / IN + h
                        if -1.0 < need < Lh - 4: A0 = max(A0, need)
            Lh_ = max(Lh, A0 + Lh)
            A1 = Lh if A0 <= 0 else Lh_
            def lat(wd):     # a plate's width across the beam, stopped at the column's face on the column's side
                a_, b_ = -wd / 2, wd / 2
                if sdir > 0: b_ = min(b_, gapf)
                else: a_ = max(a_, -gapf)
                return a_, b_
            fr.box(A0, A1, *lat(Rw), T, T + Rt * IN, src, tag + ':R')
            fr.box(A0, A1, *lat(Qw), Bt - Qt * IN, Bt, src, tag + ':Q')
            fw, ft, fl = spec['face'] or (0, 0, 0); s0, s1 = sorted([sdir * Qw / 2, sdir * gapf])
            # a lone end moved clear of a corner seat: the face plate under its own plates, within the column's face; the stiffener at
            # the plates' end (the bolts' heads 2" on)
            a_edge = sg * (m[end][ax] - ((c['x'], c['z'])[ax] - sg * (c['sx'] if ax == 0 else c['sz']) / 2)) / IN
            f0, f1 = (A0, min(A0 + fl, a_edge - 0.25)) if A0 > 1e-6 else (-fl / 2, fl / 2)
            fc = A0 + 0.3125 if A0 > 1e-6 else 0.0
            has_face = spec['face'] is not None and s1 - s0 > 0.125 and f1 - f0 >= 3.0
            if has_face: fr.box(f0, f1, s0, s1, Bt - Qt * IN - ft * IN, Bt - Qt * IN, src, tag + ':face')
            if spec['stiff']:
                st, sw, sdp = spec['stiff']; s0, s1 = sorted([sdir * gapf, sdir * (gapf - sw)])
                top_ = Bt - Qt * IN - (ft * IN if has_face else 0.0)     # under the face plate, or the seat itself
                if A0 > 1e-6: fc = A0 + st / 2
                # 2 PLs (X-X): one each side of the column's centre (a spliced pair) or at each end of a lone beam's plates
                # the bolt rows under the seat (as laid out below): a stiffener stands clear of their heads (1 1/4" + half its thickness)
                KLr = spec['L'] or KL; prow = 3.375 if KLr[1] >= 1.125 else 3.0
                rws = [sd_ * ((A0 if (sd_ > 0 and A0 > 0) else 0.0) + 2.0 + r_ * pk) for sd_ in ((-1, 1) if partner else (1,)) for r_ in range(max(1, math.ceil(KLr[0] // (2 if partner else 1) / 2)))]
                lo_a, hi_a = (-Lh if partner else A0) + st / 2 + 0.25, min(A1, a_edge) - st / 2 - 0.25     # on the column's face
                cand = [lo_a + k_ * 0.125 for k_ in range(int((hi_a - lo_a) / 0.125) + 1)]
                cand = [a_ for a_ in cand if all(abs(a_ - r_) >= 1.25 + st / 2 for r_ in rws)] or [fc]
                if spec.get('nst', 1) == 1: fcs = [min(cand, key=lambda a_: abs(a_ - fc))]
                elif partner and any(a_ < 0 for a_ in cand) and any(a_ > 0 for a_ in cand):
                    fcs = [max(a_ for a_ in cand if a_ < 0), min(a_ for a_ in cand if a_ > 0)]
                else: fcs = [cand[0], cand[-1]]
                ssrc = src
                if spec.get('nst', 1) == 2 and (len(fcs) < 2 or fcs[1] - fcs[0] < st + 0.25):
                    fcs = fcs[:1]; ssrc = src + '; one stiffener: no room for the second clear of the bolt rows and the corner seat'
                for fc_ in fcs:
                    fr.box(fc_ - st / 2, fc_ + st / 2, s0, s1, Bt - Qt * IN - sdp * IN, top_, ssrc, tag + ':stiffener')
            own = (m['top'], m['top'] - sh(m['shape'])['d'], tf)
            oth = own
            for o in members:
                if o is m or axis(o) != ax: continue
                for oe in ('a', 'b'):
                    oo = o['ends'].get(oe)
                    if oo and oo.get('to') == 'beside' and oo.get('id') == e['id'] and abs(o[oe][ax] - m[end][ax]) < 1e-3 and abs(o[oe][1 - ax] - m[end][1 - ax]) < 0.05:
                        So = sh(o['shape']); oth = (o['top'], o['top'] - So['d'], So['tf'] / IN)
            # the shims (705, 707, 719: "Shim", "Shim PL"): under R and over Q at the shallower beam of the pair
            for sd in ((-1, 1) if partner else (1,)):
                bt_, bb_, _ = own if sd > 0 else oth; a0_, a1_ = sorted([0.25 * sd + (A0 if sd > 0 and A0 > 0 else 0.0), sd * (A1 if sd > 0 else Lh)])
                if T - bt_ > 0.03 * IN: fr.box(a0_, a1_, *lat(min(Rw, bf)), bt_, T, src + f'; the shim under R ({(T - bt_) / IN:.2f}")', tag + ':shim')
                if bb_ - Bt > 0.03 * IN: fr.box(a0_, a1_, *lat(min(Qw, bf)), Bt, bb_, src + f'; the shim over Q ({(bb_ - Bt) / IN:.2f}")', tag + ':shim')
            # the webs of beams framing into this row (or its partner) within the splice: no bolt where a web lands (705 section b-b)
            webs = []
            for o in members:
                if axis(o) == ax: continue
                for oe in ('a', 'b'):
                    oo = o['ends'].get(oe)
                    if oo and oo.get('to') == 'beam' and abs(o[oe][axis(o)] - m[end][1 - ax]) < 1.0:
                        far = o['b' if oe == 'a' else 'a']
                        aa = sg * (m[end][ax] - o['a'][ax]) / IN; side_ = 1 if far[1 - ax] > fr.lat else -1
                        webs.append((aa, side_, sh(o['shape'])['tw'] * 12))
            per = KL[0] // (2 if partner else 1); nr_ = math.ceil(per / 2)
            for sd in ((-1, 1) if partner else (1,)):
                bt_, bb_, btf = own if sd > 0 else oth           # a > 0: this beam; a < 0: its partner across the joint
                for r in range(nr_):
                    a = sd * (A0 + 2.0 + r * pk) if (sd > 0 and A0 > 0) else sd * (2.0 + r * pk)
                    for sv in ((-g_ / 2, g_ / 2) if per >= 2 * (r + 1) else (g_ / 2,)):
                        aa_ = a
                        for (wa, wside, wtw) in webs:
                            # a web over this bolt's side of the row (the framing beam's nut / head would land in it): the bolt moved along
                            # the row to clear the web by the nut (1 1/4" across corners / 2 + 1/4")
                            nd = KL[1] * 0.9 + 0.25 + wtw / 2
                            if (sv > 0) == (wside > 0) and abs(aa_ - wa) < nd:
                                aa_ = wa + (nd if aa_ >= wa else -nd)
                        if spec['K']: fr.vbolt(aa_, sv, T + Rt * IN, bt_ - btf * IN, spec['K'][1], src)
                        if spec['L'] and r < math.ceil((spec['L'][0] // (2 if partner else 1)) / 2):
                            fr.vbolt(aa_, sv, Bt - Qt * IN, bb_ + btf * IN, spec['L'][1], src)
            m.setdefault('_rowcut', {})[end] = A1 + 0.25
            # the partner's plate is cut the same
            for o in members:
                if o is m or axis(o) != ax: continue
                for oe in ('a', 'b'):
                    oo = o['ends'].get(oe)
                    if oo and oo.get('to') == 'beside' and oo.get('id') == e['id'] and abs(o[oe][ax] - m[end][ax]) < 1e-3 and abs(o[oe][1 - ax] - m[end][1 - ax]) < 0.05:
                        o.setdefault('_rowcut', {})[oe] = Lh + 0.25
    return notes


def clear_webs(bolts, members, sh, axis):
    """a seat's or a top plate's vertical bolt whose nut or head would land in the web of a beam framing in beside it (3950 into 3965
    by 803, 3982 into 3996 by 905) moves along its own beam, clear of that web by the nut"""
    def webs():
        for o in members:
            S = sh(o['shape']); a = axis(o); lo, hi = sorted([o['a'][a], o['b'][a]])
            yield a, o['a'][1 - a], S['tw'] / 2, lo, hi, o['top'] - S['d'] + S['tf'], o['top'] - S['tf']
    W = list(webs())
    for b in bolts:
        if b['ax'] != 1: continue
        mi = int(b['g'][1:-1]); m = members[mi]; a = axis(m)
        x, z = b['p']; r = 0.94 * b['d'] * IN; y0, y1 = sorted([b['c0'], b['c1']]); y0 -= b['d'] * IN; y1 += b['d'] * IN
        for (wa, wl, wt, lo, hi, wb, wt_) in W:
            if wa == a: continue
            pos = (x, z)[1 - wa]; along = (x, z)[wa]
            if not (lo - 0.01 <= along <= hi + 0.01) or y1 < wb or y0 > wt_: continue
            dd = pos - wl
            if abs(dd) < wt + r + 0.01:
                need = (wt + r + 0.02) * (1 if dd >= 0 else -1) - dd       # move along this beam's axis = the web's lateral direction
                if a == 1 - wa:
                    p = list(b['p']); p[1 - wa] = round(p[1 - wa] + need, 5); b['p'] = p
    return bolts


def merge_bolts(bolts):
    """bolts on one line whose grips touch or overlap become one (a girder's web with angles both sides: 740, beams from both sides)"""
    out = []; groups = {}
    keys = []
    for b in bolts:
        k = next((k for k in keys if k[0] == b['ax'] and abs(k[1] - b['p'][0]) < 0.03 and abs(k[2] - b['p'][1]) < 0.03), None)
        if k is None: k = (b['ax'], b['p'][0], b['p'][1]); keys.append(k)
        groups.setdefault(k, []).append(b)
    for k, G in groups.items():
        G = sorted(G, key=lambda b: min(b['c0'], b['c1']))
        cur = None
        for b in G:
            lo, hi = min(b['c0'], b['c1']), max(b['c0'], b['c1'])
            if cur and lo <= cur['hi'] + 1.5 / 12:
                cur['hi'] = max(cur['hi'], hi); cur['d'] = max(cur['d'], b['d']); continue
            if cur: out.append(cur)
            cur = dict(b, lo=lo, hi=hi)
        if cur: out.append(cur)
    for b in out:
        rev = b['c0'] > b['c1']
        b['c0'], b['c1'] = (b['hi'], b['lo']) if rev else (b['lo'], b['hi']); b.pop('lo'); b.pop('hi')
    return out
