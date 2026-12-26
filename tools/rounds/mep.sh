cd "$(git rev-parse --show-toplevel)"; S="${SITE:?a scratch folder}"
npx tsc --noEmit -p . | head -8; npx esbuild tools/plans/mep_check.ts --bundle --platform=node --format=esm --outfile=$S/mechchk.mjs --loader:.json=json --log-level=error && node $S/mechchk.mjs "$@" 2>&1 | cut -c1-${WIDE:-210}
