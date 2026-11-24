#!/bin/bash
# the regression suite.  (round 078: in short pages -- with the site built a long page ran past its 30 minutes and its output was lost.)  Static checks first
# (the standing rules, the overlap audit, geometry, winding, door swings, the fire alarm, then power: it switches a breaker off), then the walking checks, the
# elevators, the base; the collapses on the real three.js last.  usage: ./reg.sh [page.html]
P=${1:-../wtc_v2.html}; cd "$(dirname "$0")"
for G in t_rules.js,t_zfight.js,t_f82.js,t_wind.js,t_sw.js t_fire.js,t_pow.js,t_mp.js,t_spr.js,t_furn.js t_clkbat.js,t_slab.js,t_roof.js,t_light.js t_lobby.js,t_keys.js,t_tower2.js t_day.js,t_077b.js,t_078.js \
         t_stair.js,t_walk.js t_elev.js,t_lobbyelev.js,t_f2.js t_fcc.js,t_elec71.js t_carport.js,t_base72b.js,t_b1.js; do
 timeout 1800 python3 run.py $P $G 2>&1 | grep -v ^shot
done
REAL=1 timeout 1800 python3 run.py $P t_collapse.js 2>&1 | grep -v ^shot
