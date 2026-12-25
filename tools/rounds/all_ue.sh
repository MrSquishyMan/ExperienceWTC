cd "$(git rev-parse --show-toplevel)"; S="${SITE:?a scratch folder}"
bash tools/rounds/suite.sh; bash tools/rounds/round.sh
for t in compile export "build --full"; do echo "== $t"; python unreal/run.py $t 2>&1 | grep -a "error\|FAIL\|ALL OK\|SOME\|blocks in\|Result\|the plant\|lamps:" | cut -c1-300 | tail -8; done
for t in ${@:-check plant doors walk}; do echo "== $t"; python unreal/run.py $t 2>&1 | grep -a "FAIL\|ALL OK\|SOME\|blocks in\|ways:" | cut -c1-300; done
