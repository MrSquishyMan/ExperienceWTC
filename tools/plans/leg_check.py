"""python tools/plans/leg_check.py <level>: every plate and angle leg of a level's connections that no bolt passes through, by detail and part (v2.8.5).

bolt_check.ts looks at each bolt; a leg whose bolts were never made is only seen from the leg's side (B1: 23 framed ends on the second of two girders with one number on
one line, connections.py's girder_of).  Welded parts are listed too: a detail's bolted leg among them is the defect."""
import collections, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def bare(level):
    f = json.load(open(f'{ROOT}/data/tower_a/{level}_framing.json', encoding='utf-8')); M = f['members']; out = collections.defaultdict(list)
    for p in f['conn_parts']:
        ax = min(range(3), key=lambda i: p['hi'][i] - p['lo'][i]); o = [i for i in range(3) if i != ax]; hit = False
        for b in f['bolts']:
            if b.get('rot'): hit = b['g'] == p['g']                     # (a skewed web's bolts: its own angles)
            elif b['ax'] == ax:
                c0, c1 = sorted((b['c0'], b['c1']))
                hit = all(p['lo'][i] < v < p['hi'][i] for i, v in zip(o, b['p'])) and c0 <= p['lo'][ax] + .003 and c1 >= p['hi'][ax] - .003
            if hit: break
        if hit: continue
        q = re.match(r'm(\d+)([ab])', str(p['g'])); part = p['tag'].split(':')[-1]
        if not q: out[('-', re.sub(r'\d+', '', part))].append(str(p['g'])); continue
        i = int(q[1]); s = re.search(r'support (\S+?):', p.get('src', '')); out[(s[1] if s else '?', part)].append(f"{M[i]['no']}{'l' if q[2] == 'a' else 'r'}#{i}")
    return out


if __name__ == '__main__':
    for (det, part), ends in sorted(bare(sys.argv[1]).items()): print(f'{det:7} {part:10} {len(ends):4}  ' + ' '.join(dict.fromkeys(ends))[:300])
