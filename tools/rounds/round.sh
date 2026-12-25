cd "$(git rev-parse --show-toplevel)"; S="${SITE:?a scratch folder}"
rm -f "$S/build.log"; npm run build > "$S/build.log" 2>&1; echo "exit $?" >> "$S/build.log"; tail -n 2 "$S/build.log"
for p in viewer menu shots; do (PART=$p python "tools/rounds/qa_part.py" > "$S/qa_$p.log" 2>&1; echo "$p exit $?") & done; wait; for p in viewer menu shots; do grep "checks" "$S/qa_$p.log" | tail -n 1 | cut -c1-200; done
