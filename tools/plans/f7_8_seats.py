"""Floor 7: the exterior columns' seats, Book 2 (2-A1-2 .. -13, level D; the panel's columns 1, 2, 3 in the order of their numbers,
seen from inside) and Book D (damping units, D-AB1-2)."""
P = {
 103:(76,74,76),106:(70,76,71),109:(76,71,76),112:(71,76,71),115:(76,71,76),118:(71,76,71),121:(76,71,76),124:(71,76,71),127:(76,71,76),130:(71,76,70),
 133:(76,70,76),136:(71,76,70),139:(76,70,76),142:(71,76,71),145:(76,71,76),148:(71,76,71),151:(76,71,76),154:(71,76,70),157:(76,74,76),
 203:(73,76,73),206:(76,75,76),209:(73,76,73),212:(76,73,76),215:(73,76,73),218:(70,76,'72A'),221:(76,'72A',76),224:('72A',76,'72A'),227:(76,'72A',76),
 230:('72A',76,'72A'),233:(76,'72A',76),236:('72A',76,'72A'),239:(76,'72A',76),242:('72A',76,70),245:(73,76,73),248:(76,73,76),251:(73,76,73),254:(76,75,76),257:(73,76,73)}
for a, b in ((100, 300), (200, 400)):                    # walls 300 and 400 read the same, panel by panel (2-A1-8 .. -13)
    P.update({k - a + b: v for k, v in list(P.items()) if a < k < a + 100})
SEAT = {str(m + i - 1): str(P[m][i]) for m in P for i in range(3)}
# 2-AB2-31, inches: plate A (width x thickness), B its height, C the seat's top under the floor line, D half the bolts' gage, E the welds
DET = {'70': (12, 1, 19.5, 22.75, 2.75, .5), '71': (11, .875, 17, 22.75, 2.75, .375), '72A': (9, .625, 12, 24.25, 2.75, .3125), '73': (8, .5, 8, 24.25, 1.75, .3125),
       '74': (9, .625, 0, 21.25, 1.75, .3125), '75': (9, .625, 0, 17.5, 1.125, .3125), '76': (21, .5, 0, 21, 0, .375)}
DAMP = {c: ('B5' if s in ('70', '71') else 'B6') for c, s in SEAT.items() if s in ('70', '71', '72A', '73')}
if __name__ == '__main__':
    from collections import Counter
    print(len(SEAT), Counter(SEAT.values()), Counter(DAMP.values()), '(D-AB1-2: 56 B5, 52 B6)')
