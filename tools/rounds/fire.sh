cd "$(git rev-parse --show-toplevel)"; S="${SITE:?a scratch folder}"
SITE=$S timeout 580 python tools/plans/b6_fire.py > $S/fire.log 2>&1; grep "NO \|no way\|IN THE\|bends\|rror" $S/fire.log | awk '/bends/{n++; for(i=1;i<=NF;i++) if($(i+1)=="bends") b+=$i; next} {print} END{print n" runs, "b" bends"}' | cut -c1-260
bash tools/rounds/mep.sh alone zf sum 2>&1 | cut -c1-200 | tail -n +3 | head -${1:-30}
