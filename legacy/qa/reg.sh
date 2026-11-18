#!/bin/bash
# the regression suite in two page loads: static checks (the standing rules, the overlap audit, geometry, winding, door swings, the fire alarm, then power
# last: it switches a breaker off), then the walking checks (stairs, every doorway, the elevators).  usage: ./reg.sh [page.html]
P=${1:-../wtc_v2.html}; cd "$(dirname "$0")"
timeout 1800 python3 run.py $P t_rules.js,t_zfight.js,t_f82.js,t_wind.js,t_sw.js,t_fire.js,t_pow.js,t_mp.js,t_spr.js,t_furn.js,t_clkbat.js,t_slab.js,t_roof.js,t_light.js,t_lobby.js,t_keys.js 2>&1 | grep -v ^shot
# (round 074: the walk in a page of its own -- every door it opens re-traces the lights round it)
timeout 1800 python3 run.py $P t_stair.js,t_walk.js 2>&1 | grep -v ^shot
timeout 1800 python3 run.py $P t_elev.js,t_lobbyelev.js,t_f2.js,t_fcc.js,t_elec71.js,t_carport.js,t_base72b.js,t_b1.js 2>&1 | grep -v ^shot
