import glob,os,sys,json
D='/home/claude/v2'
parts=[open(D+'/src/00_shell_head.html').read()]
# data files are inlined as JS constants
# floors' data: compact, coordinates to 1/1000 ft, and every key that repeats an earlier floor's exactly (77 / 79 / 80 share most of
# theirs) a reference to it rather than a second copy
def rnd(v):
    if isinstance(v,float):return round(v,3)
    if isinstance(v,list):return [rnd(x) for x in v]
    if isinstance(v,dict):return {k:rnd(x) for k,x in v.items()}
    return v
seen={}
for f in sorted(glob.glob(D+'/data/*.json')):
    name=os.path.basename(f)[:-5].upper();d=rnd(json.load(open(f)))
    if not (name.startswith('F') and isinstance(d,dict)):parts.append('const DATA_%s=%s;\n'%(name,json.dumps(d,separators=(',',':'))));continue
    items=[]
    for k,v in d.items():
        j=json.dumps(v,separators=(',',':'))
        if len(j)>200 and (k,j) in seen:items.append('%s:%s.%s'%(json.dumps(k),seen[(k,j)],k))
        else:items.append('%s:%s'%(json.dumps(k),j));seen.setdefault((k,j),'DATA_'+name)
    parts.append('const DATA_%s={%s};\n'%(name,','.join(items)))
floors=sorted(int(os.path.basename(f)[1:-5]) for f in glob.glob(D+'/data/f[0-9]*.json'))
parts.append('const FLOOR_DATA={%s};\n'%','.join('%d:DATA_F%d'%(f,f) for f in floors))   # every built floor's plan data by floor number
TEST=len(sys.argv)>1 and sys.argv[1]=='test'
srcs=sorted(glob.glob(D+'/src/[0-9][0-9]_*.js'))
if TEST:srcs=[f for f in srcs if os.path.basename(f)<'20']+[D+'/tests/t_scene.js']+[f for f in srcs if os.path.basename(f)>='90']   # engine + shared modules, the test room instead of the floors
for f in srcs:
    parts.append('// ===== %s\n'%os.path.basename(f)+open(f).read()+'\n')
parts.append(open(D+'/src/99_shell_tail.html').read())
out=D+('/wtc_v2_test.html' if TEST else '/wtc_v2.html');open(out,'w').write(''.join(parts));print(out,sum(len(p) for p in parts))
