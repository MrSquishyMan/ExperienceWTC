"""Tower A, the seats on the perimeter columns' plaza side ("PLZ"), column by column: 1-A2-2 (wall 100), 3 (200), 4 (300), 5 (400) and, at El 332, 1-A2-7 and 8.
Each column: {reference elevation: detail}.  Read v2.14.5; circled entries are the sheets' own revisions."""
S = {}
def w(no, **k): S[no] = {int(e[1:]): 'P' + d for e, d in k.items()}
A, B, C, D = '01A', '01B', '03C', '03D'
w(101, e253='01F', e274='05C', e284='07A', e294='07B', e310='10A'); w(103, e253=B, e274=D, e294='08A', e310='20A')
w(106, e253=A, e274=C, e294='08A', e311='40A'); w(109, e253=B, e274=D, e294='08A', e313='40B'); w(112, e253=A, e274=C, e294='08A', e317='40C')
w(115, e253=B, e274=D, e294='08A', e332='40D'); w(118, e253=A, e274=C, e294='08A', e310='11A', e332='40E'); w(121, e253=B, e274=D, e294='08A', e332='40F')
w(124, e253=A, e274=C, e294='08A', e332='41B'); w(127, e253=B, e274=D, e294='08A', e310='11A', e332='40K'); w(130, e253=A, e274=C, e294='08A', e332='40K')
w(133, e253=B, e274=D, e294='08A', e332='40K'); w(136, e253=A, e274=C, e294='08A', e310='35A', e332='40K'); w(139, e253=B, e274=D, e294='08A', e332='40K')
w(142, e253=A, e274=C, e294='08A', e310='11C', e332='40K'); w(145, e253=B, e274=D, e294='08A', e310='11A', e332='40K'); w(148, e253='01C', e274=C, e294='08A', e332='40K')
w(151, e253='01D', e274=D, e294='08A', e310='11B', e332='40K'); w(154, e253='01E', e274='03A', e294='08A', e310='12A', e332='40K')
w(157, e253='01D', e274='03G', e310='12B', e332='40K'); w(159, e253='01F', e274='03F', e310='13A', e332='42D')
w(201, e253='02C', e274='03F', e332='42A'); w(203, e253='02B', e274='03G', e310='14D', e332='40J'); w(206, e253='02A', e274='03A', e310='14D', e332='40J')
for k, no in enumerate(range(209, 255, 3)):                # 209 .. 254: by turns; the bracing's columns (212, 224, 236, 248) have P14B
    b = k % 2 == 0; w(no, e253='02B' if b else '02A', e274='03B' if b else '03A', e310='14B' if no in (212, 224, 236, 248) else '14A', e332='40J')
w(257, e253='02B', e274='03G', e310='14A', e332='40J'); w(259, e253='02F', e274='03F', e310='14C', e332='42B')
w(301, e253='02E', e274='03F', e284='06D', e294='09A', e310='30A', e332='42C'); w(303, e253='02B', e274='03G', e284='06E', e332='40H'); w(306, e253='02A', e274='03A', e284='06F', e332='40H')
P310 = {312: '31A', 321: '31B', 330: '31C', 339: '31D', 351: '31E'}
P332 = {333: '41A', 336: '40G', 339: '40F', 342: '40E', 345: '40D', 348: None, 351: None, 354: None}
for k, no in enumerate(range(309, 355, 3)):
    b = k % 2 == 0; d = dict(e253='02B' if b else '02A', e274='03B' if b else '03A')
    if no == 312: d['e294'] = '09B'
    elif no > 312: d['e294'] = '08A'
    if no in P310: d['e310'] = P310[no]
    u = P332.get(no, '40H')
    if u: d['e332'] = u
    if no in (348, 351, 354): e, v = {348: ('e317', '40C'), 351: ('e313', '40B'), 354: ('e311', '40A')}[no]; d[e] = v
    w(no, **d)
w(357, e253='02B', e274='03D', e294='08A', e310='16A'); w(359, e253='02D', e274='03E', e294='08B', e310='15A')
w(401, e253='01H', e274='03F', e294='08B'); w(403, e253=B, e274=D, e294='08A', e310='21A')
P4 = {412: '22A', 421: '22B', 430: '23A', 436: '24A', 445: '25A'}
for k, no in enumerate(range(406, 452, 3)):
    d = dict(e253=B if k % 2 else A, e274=D if k % 2 else C, e294='08A')
    if no in P4: d['e310'] = P4[no]
    w(no, **d)
w(454, e253=A, e274='05D', e284='06A', e294='04E', e310='26A'); w(457, e253=B, e274=D, e294='08A'); w(459, e253='01F', e274='03F', e294='08B', e310='17A')
if __name__ == '__main__':
    import json, os
    from collections import Counter
    print(len(S), 'columns', sum(map(len, S.values())), 'seats'); print(sorted(Counter(d for v in S.values() for d in v.values()).items()))
    json.dump(dict(src='1-A2-2 .. 5, 7, 8 ("SEAT DETAILS", PLZ)', seats={str(k): {str(e): d for e, d in v.items()} for k, v in S.items()}),
              open(os.path.join(os.path.dirname(__file__), '../../data/tower_a/plaza_seats.json'), 'w', newline='\n'), separators=(',', ':'))
