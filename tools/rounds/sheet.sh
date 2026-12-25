cd "$(git rev-parse --show-toplevel)"; python unreal/run.py look "$1" --tag $2 2>&1 | grep "view\|FAIL\|pictures" | cut -c1-260; python - "$1" $2 <<'P'
import sys,json
from PIL import Image
import os; S=os.environ['SITE']+'/'; N=[v['name'] for v in json.load(open(sys.argv[1]))['views']]; r=(len(N)+2)//3
o=Image.new('RGB',(2400,450*r))
for k,n in enumerate(N): o.paste(Image.open(f'unreal/import/shots/look_{sys.argv[2]}/{n}.png').convert('RGB').resize((800,450)),(800*(k%3),450*(k//3)))
o.save(S+'ue.png')
P
