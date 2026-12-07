#!/bin/bash
# Runs tests/smoke.js in macOS's JavaScriptCore (no Node needed).
HERE="$(cd "$(dirname "$0")/.." && pwd)"
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
OUT="$("$JSC" "$HERE/tests/smoke.js" -- "$HERE/bioarcade/web" "${1:-}" 2>&1)"; echo "$OUT"
echo "$OUT" | tail -1 | grep -q "^ALL OK"
