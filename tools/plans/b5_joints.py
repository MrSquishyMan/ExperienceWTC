"""python tools/plans/b5_joints.py: B5's connections alone, made again on the members in data/tower_a/b5_framing.json (v2.8.8).

b5_framing.py reads the user's Revit sheet first (poppler's pdftocairo, not on the desktop); when only connections.py has changed, that step is not needed: the
members are the same.  Runs b5_framing.py's own lines (its shapes, columns, the call of connections.build and the fills), so there is nothing here to keep in step."""
import copy, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); HERE = os.path.join(ROOT, 'tools', 'plans')
OUT = os.path.join(ROOT, 'data', 'tower_a', 'b5_framing.json')
sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'b5_framing.py'), encoding='utf-8').read().split('\n')
line = lambda head: next(i for i, l in enumerate(src) if l.startswith(head))
D = json.load(open(OUT, encoding='utf-8'))
argv, sys.argv = sys.argv, ['b5_framing.py', '-']
ns = {'__file__': os.path.join(HERE, 'b5_framing.py'), '__name__': 'b5'}
exec('\n'.join(src[:line('P5 = list(paths')]), ns)                                      # shapes, Book 5's rows, the columns
exec('\n'.join((src[line('def axis(m)')], src[line('X73 = ')])), ns)
ns['members'], ns['posts'] = copy.deepcopy(D['members']), copy.deepcopy(D['posts'])
exec('\n'.join(src[line('import connections'):line('# the hangers')]), ns)               # KIN, connections.build, the fills
c = json.loads(json.dumps(ns['conns']))
assert ns['members'] == D['members'], 'the connection step moved a member'
base = [{k: h[k] for k in ('x', 'z', 'e0', 'carries')} for h in D['hangers']]
assert [{k: h[k] for k in ('x', 'z', 'e0', 'carries')} for h in c['pipes']] == base, 'the hangers moved'
old = [n for n in D['notes'] if n.startswith(('connections:', 'every scheduled end')) or ' bolts ' in n[:14] or 'fills between' in n or 'bolts through the angles' in n]
k = min(D['notes'].index(n) for n in old); D['notes'] = [n for n in D['notes'] if n not in old]; D['notes'][k:k] = c['notes']
print('parts', len(D['conn_parts']), '->', len(c['parts']), '; bolts', len(D['bolts']), '->', len(c['bolts']))
D['conn_parts'], D['bolts'] = c['parts'], c['bolts']
json.dump(D, open(OUT, 'w', newline='\n'), indent=1); print('\n'.join(c['notes']))
