"""v2.22.12 (the user: "why do you test EVERY door so many times? ... This comes across as a waste, especially as the complex continues to grow by day"): what doors.py
has seen pass, door by door: unreal/import/doors_passed.json.  A door, lock or valve is tried again only when it is new or its own record in site.json has changed (its
place, leaves, swing, lock, closer), and one of each kind every time, another one each version: the game's code for doors is one for all of a kind.  That no leaf
touches what is built round it is worked out for all of them without the game (tools/plans/door_check.ts, in every offline suite).
WTC_ALL=1: every one; WTC_ONLY=<words of the label>: those."""
import hashlib, json, os, random, re

def key(d): a = d['movers'][0]['at'][0]; return f"{d['label']} @ " + ', '.join(f'{x:.1f}' for x in a)
def sign(d):   # (its number in the list, in its pieces' names and its mate's, is not its own: a door built before it moves it)
    q = {k: v for k, v in d.items() if k != 'mate'}; q['pair'] = d.get('mate', -1) >= 0
    return hashlib.md5(re.sub(r'__door_\d+_', '__door_', json.dumps(q, sort_keys=True)).encode()).hexdigest()[:12]
def mine(d): return not d.get('lift') and not (d.get('valve') and (d.get('start') or (d.get('plant') or {}).get('kind', 'valve') != 'valve'))   # (the elevators' are lift.py's, the plant's plant.py's)
def kind(d):
    w = next((w for w in ('hose cabinet', 'break-glass', "extinguishers' cabinet", 'access door to the pipes', 'access door', "'s controller", 'the stall', 'hose valve', 'test lever', 'drain valve') if w in d['label']), '')
    if d.get('valve'): return ('valve', w, next((e for e in ('-TAP', '-FLUSH') if (d.get('plant') or {}).get('id', '').endswith(e)), ''))
    k = d.get('lock') or {}; return ('door', w, bool(d['closer']), bool(k), bool(k.get('bar')), d.get('mate', -1) >= 0, *sorted({p for m in d['movers'] for p in ('press', 'roll') if m.get(p)}))
def load(f): return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
def due(info, f, version, only='', everything=False):
    """the numbers to try, and how many of them are samples"""
    L = [i for i, d in enumerate(info) if mine(d)]
    if only: return {i for i in L if re.search(only, info[i]['label'])}, 0
    was = load(f); new = {i for i in L if everything or was.get(key(info[i])) != sign(info[i])}; of = {}
    for i in L: of.setdefault(kind(info[i]), []).append(i)
    r = random.Random(version); some = {r.choice(v) for k, v in sorted(of.items(), key=str) if not new & set(v)}
    return new | some, len(some)
def keep(info, f, tried, bad):
    """what passed is remembered, what failed or is not there any more forgotten"""
    was = load(f); now = {key(d): sign(d) for d in info if mine(d)}; was = {k: s for k, s in was.items() if k in now}
    for i in tried: was.pop(key(info[i]), None) if i in bad else was.__setitem__(key(info[i]), sign(info[i]))
    json.dump(was, open(f, 'w', encoding='utf-8'), indent=0, sort_keys=True); return len(was), sum(now[k] == s for k, s in was.items())
