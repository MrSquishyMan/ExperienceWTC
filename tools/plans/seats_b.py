"""TOWER B: the brackets and the spandrel splices its column schedules name (v2.14.7, the user's item 4).

1-B2-2 .. 5 (El 240'-8" - 318, walls 100 .. 400; revisions to 12-18-68) "SEAT DETAILS": at each level the detail on the tower side (TWR) and on the
plaza side (PLZ); 1-B2-7, 8 (El 318 - 363): the spandrels' splices left and right (SCL, SCR) at El 350 (A..) and 332 (B..), the detail of the
Floor 2 beam's seat (SDT) and the plaza side's (PLZ).  Read off the scans, line by line.
  T   column: 253 twr plz | 264 twr | 274 twr plz | 284 twr | 294 twr plz | 310 twr plz [| plaza at 311, 313, 317]
  U   column: El 350 left right | El 332 left right | 332 twr plz
Writes data/tower_b/seats.json.
"""
import json, os
T = """
101 783A - | 738A | 778A P03H | 771C | 759A P08B | 765A P30B
103 783A - | 780A | 751M P03C | 774G | 760H P08A | 767A P11T
106 - - | 733A | 752C P03D | 756H | 760B P08A | 767A - | 311 P40A
109 - - | 735A | 751B P03C | 756B | 760B P08A | 767A - | 313 P40B
112 - - | 733A | 752B P03D | 756B | 760B P08A | 767F P11E | 317 P40C
115 771F P01E | 733A | 751B P03C | 757B | 761B P08A | 767A P11F
118 - P01D | 733A | 752B P03D | 756B | 760B P08A | 767A P11G
121 - P01E | 735A | 751B P03C | 756B | 760B P08A | 767A P11S
124 - P01D | 733A | 752B P03D | 756B | 760B P08A | 767F P11H
127 - P01E | 733A | 751B P03C | 757B | 761B P08A | 767A P11T
130 - P01D | 733A | 752B P03D | 756B | 760X P08A | 767C P31G
133 - P01E | 735A | 751B P03C | 756B | 760B P08A | 767C P11T
136 - P01D | 733A | 752B P03D | 756B | 760K P08B | 767G P11H
139 - P01E | 781B | 751G P03C | 757B | 751C - | 767C P11R
142 - - | - | - - | 757B | - - | 767C P11N
145 - - | - | - - | 757B | - - | 767C P11P
148 771E P01E | 781B | 751H P03C | 757B | 751C - | 766A P11Q
151 - P01D | 733A | 752B P03D | 756B | 760M P08B | 767C P11J
154 - P01E | 734A | 751B P03C | 756B | 760B P08A | 767C P11K
157 783B - | 733A | 750B P03D | 756B | 760B P08A | 767A P11M
159 783B - | 738A | 753D - | 758B | 759A P08B | 765A P10B
201 778B - | 738A | 778A P03K | 771C | 771D - | 765A P30C
203 771G - | 736E | 751N P03A | 774B | 760G - | 770A P11R
206 752F - | 736I | 779A P03B | 773A | 760E - | 770A P11R
209 - - | 735A | 751R P03A | 756A | 760A - | 770A P11R
212 - - | 736A | 752A P03B | 756A | 760A - | 770B P11N
215 - - | 736A | 751A P03A | 757A | 760P - | 770A P11R
218 - - | 736A | 752A P03B | 756A | 760A - | 770A P11R
221 - - | 735B | 751B P03A | 756B | 760B - | 767B P11R
224 - - | 733B | 752B P03B | 756B | 760D - | 772A P11X
227 - - | 736B | 751E P03A | 774A | 761B - | 767B P11R
230 - - | 736C | - - | 757B | 760B - | 770A P11R
233 - - | - | - - | 757B | 760B - | 767B P11R
236 - - | 736B | 751E P03A | 774A | 760D - | 772A P11N
239 - - | 733B | 752B P03M | 756B | 760B - | 767B P11R
242 - - | 780B | 751B P03A | 774C | 751D - | 772B P11N
245 - - | - | 752B - | - | - - | 772C P11N
248 - - | 736D | 751B P03A | 774D | 760F - | 767C P11V
251 - - | - | - - | 757C | 760B - | 768C P11R
254 - - | 736D | 751B P03A | 773B | 760B - | 768D P11R
257 - - | 733A | 752E P03B | 756D | 760Y - | 767H P11R
259 - - | 736A | 753D P03F | 758B | 771B - | 765A P10C
301 - - | 738A | 753D P03F | 758A | 760S P08B | 770B P11V
303 - - | 736H | 750C P03G | 756F | 760Q P08A | 770D P31H
306 - - | 737A | 751A P03A | 756A | 760A P08A | 770A P11R
309 - - | 736A | 752A P03B | 756A | 760P P08A | 770A P11R
312 - - | 781A | 751A P03A | 751K | 760R P08A | 770C P11W
315 - - | - | - - | - | - P08A | 770A P11Y
318 - - | - | - - | - | - P08A | 770A P11R
321 - - | 781A | - P03C | 777A | 760T P08A | 770E P11V
324 - - | 736A | 752A P03D | 756A | 761B P08A | 767M P11V
327 - - | 735A | 751A P03C | 756A | 760B P08A | 767D P11R
330 - - | 733C | 752B P03D | 756B | 760G P08A | 767D P11R
333 - - | 733C | 751B P03C | 757B | 761B P08A | 767C P11R
336 - - | 733C | 752B P03D | 756B | 760B P08A | 767K P11V
339 - - | 735C | 751B P03C | 756B | 760B P08A | 767D P11R
342 - - | 733C | 752B P03D | 756B | 760B P08A | 767D P11R
345 - - | 733C | 751B P03C | 757B | 761B P08A | 767D P11R
348 - - | 733C | 752B P03D | 756B | 760B P08A | 767K P11N | 317 P40C
351 - - | 735A | 751B P03C | 756B | 760B P08A | 767C P11R | 313 P40B
354 - - | 733D | 752D P03D | 756G | 760N P08A | 767C P11R | 311 P40A
357 - - | 780A | 751B P03C | 774F | 761B P08A | 767C P11T
359 - - | 738A | 778A P03H | 771B | 759A P08B | 765A P10D
401 - - | 736A | 753D P03E | 758A | 759A P08B | 765A P20D
403 - - | 736A | 752A P03D | 756A | 760A P08A | 770A P18A
406 - - | 736D | 751F P03C | 774E | 760A P08A | 770A -
409 - - | - | - - | 757D | 760A P08A | 770A -
412 - - | 736D | 751F P03C | 774E | 761A P08A | 769A P18B
415 - - | 736A | 752A P03D | 756A | 760A P08A | 770A -
418 - - | 735A | 751A P03C | 756A | 760A - | 770A P18E
421 - - | 733B | 752B P03D | 756B | 760B - | 767B -
424 - - | 736B | 751E P03C | 774A | 760W P08A | 767E -
427 - - | 736F | - - | 757B | 760B P08A | 767B P18F
430 - - | - | - - | 757B | 760B P08A | 772A -
433 - P01E | 736B | 751E P03C | 774A | 760W P08A | 767A -
436 - P01D | 733B | 752B P03D | 756B | 760B P08A | 772A P18C
439 - P01E | 735B | 751B P03C | 756B | 760B P08A | 767B -
442 752G P01D | 733A | 752A P03D | 756A | 760A P08A | 770A -
445 751P P01E | 736A | 751A P03C | 757A | 760Y P08A | 770A P18D
448 752H P01D | 736A | 752A P03D | 756A | 760A P08A | 770C -
451 751Q P01E | 735A | 751A P03C | 756A | 760A P08A | 770A P18G
454 752H P01D | 736G | 752A P03D | 756E | 760A P08A | 770A -
457 771H P01E | 736A | 751A P03C | 774E | 760Y P08A | 770A -
459 - P01K | 738A | 778A P03H | 771B | 759A P08B | 765A P20E
"""
U = """
101 - A15 | - B11 | 850A -
103 A15 A12 | B11 B13 | 844A -
106 A12 A12 | B13 B12 | 843A -
109 A12 A11 | B12 B11 | 842A -
112 A11 A11 | B11 B12 | 841B -
115 A11 A11 | B12 B11 | 840D P40D
118 A11 A11 | B11 B14 | 840C P40E
121 A11 A11 | B14 B14 | 840A P40F
124 A11 A11 | B14 B11 | 840A P41C
127 A11 A11 | B11 B11 | 840A P41C
130 A11 A11 | B11 B14 | 839A P41C
133 A11 A11 | B14 B14 | 840A P41C
136 A11 A11 | B14 B14 | 840A P41C
139 A11 A11 | B14 B14 | 840A P41C
142 A11 A11 | B14 B16 | 840B P41C
145 A11 A11 | B16 B14 | 840D P41C
148 A11 A11 | B14 B11 | 841A P41C
151 A11 A12 | B11 B11 | 842B P41C
154 A12 A11 | B11 B11 | 843A P41C
157 A11 A15 | B11 B14 | 844A P41C
159 A15 - | B14 - | 850A P42E
201 - A15 | - B14 | 850A P42F
203 A15 A12 | B14 B12 | 848A P41D
206 A12 A13 | B12 B12 | 851A P41D
209 A13 A12 | B12 B12 | 861A P41D
212 A12 A12 | B12 B12 | 851F P41D
215 A12 A12 | B12 B12 | 867A P41D
218 A12 A11 | B12 B11 | 851E P41D
221 A11 A11 | B11 B11 | 851E P41D
224 A11 A11 | B11 B12 | 852C P41D
227 A11 A11 | B12 B11 | 870A P41D
230 A11 A11 | B11 B14 | 851B P41D
233 A11 A11 | B14 B11 | 851D P41D
236 A11 A12 | B11 B12 | 872A P41D
239 A12 A12 | B12 B12 | 851B P41D
242 A12 A12 | B12 B11 | 855B P41D
245 A12 A12 | B11 B14 | 851A P41D
248 A12 A13 | B14 B13 | 854A P41D
251 A13 A13 | B13 B13 | 852A P41D
254 A13 A12 | B13 B13 | 851A P41D
257 A12 A15 | B13 B11 | 848A P41D
259 A15 - | B11 - | 850A P42F
301 - A15 | - B14 | 850A P42E
303 A15 A11 | B14 B11 | 844A P41C
306 A11 A12 | B11 B11 | 843A P41C
309 A12 A12 | B11 B12 | 842A P41C
312 A12 A11 | B12 B16 | 841B P41C
315 A11 A16 | B16 B15 | 840D P41C
318 A16 A11 | B15 B14 | 840C P41C
321 A11 A11 | B14 B11 | 840A P41C
324 A11 A11 | B11 B14 | 840A P41C
327 A11 A11 | B14 B14 | 840A P41C
330 A11 A11 | B14 B11 | 839A P41C
333 A11 A11 | B11 B11 | 840A P41C
336 A11 A11 | B11 B14 | 840A P41C
339 A11 A11 | B14 B14 | 840A P40F
342 A11 A11 | B14 B11 | 840B P40E
345 A11 A11 | B11 B11 | 840D P40D
348 A11 A11 | B11 B11 | 841A -
351 A11 A12 | B11 B11 | 842A -
354 A12 A11 | B11 B11 | 843A -
357 A11 A15 | B11 B14 | 844A -
359 A15 - | B14 - | 850A -
401 - A14 | - B14 | 850A -
403 A14 A11 | B14 B12 | 848A -
406 A11 A13 | B12 B12 | 851A -
409 A13 A12 | B12 B13 | 852A -
412 A12 A12 | B13 B12 | 854A -
415 A12 A12 | B12 B12 | 851A -
418 A12 A12 | B12 B11 | 855A -
421 A12 A12 | B11 B11 | 851B -
424 A12 A13 | B11 B11 | 858A -
427 A13 A13 | B11 B11 | 851C -
430 A13 A13 | B11 B11 | 852B -
433 A13 A13 | B11 B11 | 851A -
436 A13 A13 | B11 B11 | 858A -
439 A13 A13 | B11 B11 | 851B -
442 A13 A12 | B11 B12 | 855A -
445 A12 A12 | B12 B12 | 851A -
448 A12 A13 | B12 B13 | 854A -
451 A13 A13 | B13 B13 | 852A -
454 A13 A13 | B13 B12 | 851A -
457 A13 A14 | B12 B11 | 848A -
459 A14 - | B11 - | 850A -
"""
def rows(t):
    for l in t.strip().split('\n'):
        c, r = l.split(' ', 1); yield c, [x.split() for x in r.split('|')]
twr, plz, spl = {}, {}, {}
for c, (a, b, d, e, f, g, *x) in rows(T):
    twr[c] = {k: v for k, v in (('253', a[0]), ('264', b[0]), ('274', d[0]), ('284', e[0]), ('294', f[0]), ('310', g[0])) if v != '-'}
    plz[c] = {k: v for k, v in (('253', a[1]), ('274', d[1]), ('294', f[1]), ('310', g[1]), *map(tuple, x)) if v != '-'}
for c, (a, b, d) in rows(U):
    twr[c]['332'] = d[0]; spl[c] = {'e350': a, 'e332': b}
    if d[1] != '-': plz[c]['332'] = d[1]
ids = [f'{w}{k:02d}' for w in (1, 2, 3, 4) for k in (1, *range(3, 58, 3), 59)]
assert list(twr) == ids and list(spl) == ids, 'a column is missing or out of order'
for a, b in zip(ids, ids[1:]):   # the two columns of a splice name the same detail
    if a[0] == b[0]:
        for k in ('e350', 'e332'): assert spl[a][k][1] == spl[b][k][0], (a, b, k, spl[a][k], spl[b][k])
if __name__ == '__main__':
    from collections import Counter
    print(sum(map(len, twr.values())), 'tower side,', sum(map(len, plz.values())), 'plaza side')
    print(sorted(Counter(d for v in twr.values() for d in v.values()).items())); print(sorted(Counter(d for v in plz.values() for d in v.values()).items()))
    json.dump(dict(src='1-B2-2 .. 5, 7, 8', twr=twr, plz=plz, splices=spl), open(os.path.join(os.path.dirname(__file__), '../../data/tower_b/seats.json'), 'w', newline='\n'), separators=(',', ':'))
