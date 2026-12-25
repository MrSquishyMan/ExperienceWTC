set -e
cd "$(git rev-parse --show-toplevel)"; P="${SITE:?a scratch folder}"
python - <<'E'
import json
w=json.load(open('data/tower_a/b6_walls.json')); json.dump(dict(src='empty',boxes='00'*len(w['boxes']),prisms='00'*len(w['prisms']),polys='00'*len(w['polys']),split={}),open('data/tower_a/b6_paint.json','w'))
E
b() { npx esbuild tools/plans/$1.ts --bundle --platform=node --format=esm --outfile=$P/$2.mjs --loader:.json=json --log-level=error; }
b b6_paint paint; b b6_spray spray
node --max-old-space-size=8192 $P/paint.mjs $P/paint_new.json $P/paint > $P/paint.log 2>&1 & A=$!
node --max-old-space-size=8192 $P/spray.mjs $P/spray_new.json > $P/spray.log 2>&1 & B=$!
wait $A; wait $B
cp $P/paint_new.json data/tower_a/b6_paint.json; cp $P/spray_new.json data/tower_a/b6_spray.json; grep "plenum and the shafts" $P/paint.log | cut -c1-200
b b6_light_place place; node --max-old-space-size=8192 $P/place.mjs $P/hung_new.json $P/signs_new.json > $P/place.log 2>&1; tail -1 $P/place.log
cmp $P/hung_new.json data/tower_a/b6_lights_hung.json; cmp $P/signs_new.json data/tower_a/b6_signs.json; echo lights and signs unchanged

