# compare two t_zgpu reports (the screen audit): pairs and pixels, old -> new.   python3 zgdiff.py old.txt new.txt
import re, sys
def load(p):
    d = {}
    for l in open(p, errors='replace'):
        m = re.match(r'\s+(.*?) px(\d+) views(\d+) ::', l)
        if m: d[m.group(1)] = (int(m.group(2)), int(m.group(3)))
    return d
a, b = load(sys.argv[1]), load(sys.argv[2])
t2 = lambda k: '~t2' in k
print('old: %d pairs, %d px | new: %d pairs, %d px (of them the copy\'s: %d pairs, %d px; the rest: %d pairs, %d px)' % (
    len(a), sum(v[0] for v in a.values()), len(b), sum(v[0] for v in b.values()),
    sum(1 for k in b if t2(k)), sum(v[0] for k, v in b.items() if t2(k)), sum(1 for k in b if not t2(k)), sum(v[0] for k, v in b.items() if not t2(k))))
for k in sorted(set(a) | set(b)):
    if t2(k): continue
    x, y = a.get(k, (0, 0)), b.get(k, (0, 0))
    if x[0] != y[0]: print('  %-40s %6d -> %6d px (%+d), views %d -> %d' % (k.replace('\n', ' '), x[0], y[0], y[0] - x[0], x[1], y[1]))
