#!/bin/bash
# Runs tests/smoke.js in macOS's JavaScriptCore (no Node needed).
HERE="$(cd "$(dirname "$0")/.." && pwd)"
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
for f in "$HERE"/bioarcade/web/*.js "$HERE"/bioarcade/web/games/*.js; do  # every page script must at least parse
  "$JSC" -e "checkSyntax('$f')" >/dev/null 2>&1 || { echo "SYNTAX ERROR in $f"; "$JSC" -e "checkSyntax('$f')"; exit 1; }
done
OUT="$("$JSC" "$HERE/tests/smoke.js" -- "$HERE/bioarcade/web" "${1:-}" 2>&1)"; echo "$OUT"
echo "$OUT" | tail -1 | grep -q "^ALL OK"
