"""v2.20.6: B6's and B5's conduits whose way was laid by hand, each looked at by itself (the user, 2026-12-28: "There are only a handful of conduit runs on B6 that still need reworked. I don't want you to
assign a generator to do it that applies a blanket fix. I want you to independently evaluate each of these ... and route them in the clearly simpler paths that are available").
Run after b6_lightpower.py and b6_fire.py: it puts these ways in place of theirs.   python tools/plans/b6_hand_ways.py        Points as the files have them: x, El, z (ft)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace('\\', '/') + '/data/tower_a/'
LIGHT = {
    # outside the north wall between N 197'-11" and back, 25 ft of it: now straight on inside, 3" up over ACS-S5-2's and ACR-S5-2's ducts and under the beams
    'ERPCSL5A-4, FD-E at 27, -94 to ERPCSL5A-4, FD-E at -27, -94': [[19.5417, 260.9, -94.33], [-6.72, 260.9, -94.33], [-8.92, 261.15, -94.33], [-20.92, 261.15, -94.33], [-23.42, 260.9, -94.33], [-27.0117, 260.9, -94.33]],
    # outside the west wall for 48 ft: now inside, beside the lights' line, between ACR-S5-1's duct and their stems
    'LPC-9, FD at -96, -8 to LPC-9, FD at -97, -54': [[-96.22, 261.105, -9.3117], [-96.22, 261.105, -8.8667], [-96.585, 261.105, -8.8667], [-96.585, 261.105, -21], [-96.98, 261.105, -23.5], [-96.98, 261.105, -56.0817], [-97.38, 261.105, -56.0817], [-97.38, 261.105, -56.5817]],
    # the three receptacles by 1105, 1203, 1202: each went down to the floor, across it on posts, up to the steel and down again: now along the steel (under the lights' line where it crosses one) and down the column once
    'ERPCSL5A-4, FD-E at -3, -67 to the receptacle by 1105': [[-0.5717, 260.9, -68.8467], [0.6833, 260.9, -68.8467], [0.6833, 260.9, -73.0], [0.6833, 261.04, -73.5188], [9.5, 261.04, -73.5188], [9.5, 243.6917, -73.5188]],
    'LPC-7, FD at -42, 81 to the receptacle by 1203': [[-37.5817, 261.08, 80.8], [-29.229, 261.08, 80.8], [-29.229, 261.08, 78.4], [-29.229, 260.92, 77], [-29.229, 260.92, 73.5188], [-29.229, 243.6917, 73.5188]],
    'LPC-7, FD at -62, 66 to the receptacle by 1202': [[-62.1183, 261.08, 65.6], [-63.1183, 261.08, 65.6], [-63.1183, 261.08, 67], [-63.1183, 260.92, 69], [-63.1183, 260.92, 73.5188], [-50.5, 260.92, 73.5188], [-50.5, 243.6917, 73.5188]],
    # 60 ft through the open air of the fresh air shaft: now under B5's floor, then up the west side
    'ERPCSL5A-2, FD-E at -32, 10 to ERPCSL5A-2, FD-E at -92, -33': [[-31.0517, 253.21, 9.77], [-30.5517, 253.21, 9.77], [-30.5517, 252.75, 9.77], [-30.5517, 252.75, 9.2], [-90.4622, 252.75, 9.2], [-90.4622, 252.75, -32.85], [-90.4622, 248.12, -32.85], [-93.1629, 248.12, -32.85], [-93.1629, 248.9, -32.85], [-92.5171, 248.9, -32.85]],
    # round the casing at half height and back: now along its wall, up at the light and in through its roof
    "the switch of VS-S5-6 to the casing's light at 86, -47": [[86.88, 246.8, -55.951], [86.88, 250.6333, -55.951], [87.63, 250.6333, -55.951], [87.63, 250.6333, -46.97], [87.63, 253.287, -46.97], [85.8, 253.287, -46.97], [85.8, 252.7, -46.97]],
    # v2.20.7, F.E. 50's shaft (the user: "you are stuck on the bends being a certain size ... bend from that vertical to the wall without cocking it out 10 miles"): it went 3'-2" out into the shaft and back for its bends' sake: now the
    # (v2.20.16, the user: "the sump controller is unreachable": it hung over the pit's far end; now over the ladder's head, by the landing's door, its conduit straight down to it)
    # same bend begins at the wall's face, the conduit goes down right beside it (4 1/2" off) and kicks in to the starter's box at its foot; the other one along the wall and down past the rail's bracket, one easy offset for its two square steps
    "RPC-13, R at -0, 3 to the sump starter F.E. 50's pit": [[-0.04, 255.057, 3.4], [-0.04, 255.057, 4.9], [-0.04, 253.8143, 4.9], [-4.04, 253.8143, 4.9], [-4.04, 248.0, 4.9], [-3.8503, 247.35, 4.9], [-3.8503, 246.7, 4.9]],
    "ERPCSL5A-2, FD-E at -9, 12 to the receptacle F.E. 50's pit": [[-9.1, 250.557, 11.52], [-9.74, 250.557, 11.52], [-9.74, 250.557, 9.7], [-9.74, 249.5, 9.7], [-2.8, 249.5, 9.7], [-2.8, 249.5, 1.775], [-2.8, 243.0, 1.775], [-3.655, 243.0, 1.775]],
    "ERPCSL5A-2, FD-E at 18, 25 to the receptacle corridor, by the stair": [[17.5, 250.557, 25.33], [14.57, 250.557, 25.33], [14.57, 250.557, 20.17], [14.57, 243.694, 20.17]],
    "ERPCSL5A-2, FD-E at 18, 25 to the receptacle corridor, south end": [[17.68, 250.557, 27.35], [17.68, 250.557, 28.2], [14.57, 250.557, 28.2], [14.57, 250.557, 40.67], [14.57, 243.694, 40.67]],
}
FIRE = {
    # the U hanging 11'-8" down between two ducts, in the room's middle: now across under the 8" steam main, nine inches lower than the rest
    'loops 6 and 7': [[39.404, 249.059, -101.69], [39.404, 259.95, -101.69], [39.404, 259.95, -85.28], [31.625, 259.95, -85.28], [31.625, 260.72, -85.28], [31.625, 260.72, -85.6783]],
    # two dives of 3'-11" on the way: now straight along beside ACS-S5-2's duct to the detector
    '5a-005-040': [[-19.375, 260.72, -87.5717], [-19.375, 260.72, -88.1], [-19.6783, 260.72, -88.1], [-19.6783, 260.2, -88.1], [-19.6783, 260.2, -74.283], [-19.6783, 256.84, -74.283], [-20.087, 256.84, -74.283]],
    # down to 252'-0" and up again before it came down for good: now six inches down, under the other run
    '5f-005-046': [[-55.875, 260.72, -48.6783], [-55.875, 260.72, -48.1783], [-51.577, 260.72, -48.1783], [-51.577, 260.2, -48.1783], [-51.577, 260.2, -51.726], [-51.577, 251.957, -51.726]],
}
# v2.20.16, F.E. 50's pit (the user: "3 outlets (one with a non-functioning switch), and a light with no power supply"): from the pump's receptacle down to the light, and over to the switch with its receptacle
# (the third one, at El 239, was the pump's receptacle read a second time); names of the runs that go, runs that come
DROP = ["ERPCSL5A-2, FD-E at -9, 12 to the receptacle F.E. 50's pit, on from the box over it"]
MORE = {"F.E. 50's pit: from the pump's receptacle down to the light": [[-3.7378, 242.825, 1.775], [-3.7378, 237.0, 1.775], [-3.7378, 237.0, 2.99]],
        "F.E. 50's pit: from the pump's receptacle over to the switch": [[-3.7378, 243.175, 1.775], [-3.7378, 245.35, 1.775], [-3.7378, 245.35, 5.75], [-3.7378, 245.8083, 5.75]]}
for f, T in (('b6_lightpower.json', LIGHT), ('b6_fire.json', FIRE)):
    raw = open(ROOT + f, encoding='utf-8').read(); J = json.loads(raw)
    for n, P in T.items():
        r = [r for r in J['runs'] if r['name'] == n]; assert len(r) == 1, (n, len(r)); r[0]['pts'] = P
    if T is LIGHT: J['runs'] = [r for r in J['runs'] if r['name'] not in DROP and r['name'] not in MORE] + [dict(name=n, size='0.75', pts=P) for n, P in MORE.items()]
    ind = 1 if raw.startswith('{\n ') else None
    open(ROOT + f, 'w', encoding='utf-8', newline='\n').write(json.dumps(J, indent=ind) if ind else json.dumps(J)); print(f, len(T), 'ways laid by hand')
