import json,sys
w=json.load(open('/home/claude/qa/f82/x/cyan_segs.json'))
x0,x1,z0,z1=map(float,sys.argv[1:5])
print('H (z: x0..x1)')
for s in sorted(w['H'],key=lambda s:(round(s[2]),s[0])):
    if s[1]-s[0]>=.8 and z0<=s[2]<=z1 and s[1]>=x0 and s[0]<=x1:print('  z=%7.2f  x %7.2f .. %7.2f  (len %.1f)'%(s[2],s[0],s[1],s[1]-s[0]))
print('V (x: z0..z1)')
for s in sorted(w['V'],key=lambda s:(round(s[2]),s[0])):
    if s[1]-s[0]>=.8 and x0<=s[2]<=x1 and s[1]>=z0 and s[0]<=z1:print('  x=%7.2f  z %7.2f .. %7.2f  (len %.1f)'%(s[2],s[0],s[1],s[1]-s[0]))
d=json.load(open('/home/claude/qa/f82/doors2.json'))
print('DOORS (green)')
for i,o in enumerate(d):
    if x0<=o['x']<=x1 and z0<=o['z']<=z1:print('  D%d %s x=%.2f z=%.2f w=%.2f'%(i,o['o'],o['x'],o['z'],o['w']))
