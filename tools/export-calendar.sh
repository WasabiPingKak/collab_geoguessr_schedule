#!/usr/bin/env bash
# 把 data/calendar.js 的聯動月曆輸出成 1920×1080 PNG，存到 exports/YYYY-MM-collab-calendar.png
# 用法（Git Bash，repo 根目錄）：bash tools/export-calendar.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA="$ROOT/data/calendar.js"

YEAR="$(grep -oE 'year: *[0-9]+' "$DATA" | grep -oE '[0-9]+')"
MONTH="$(printf '%02d' "$(grep -oE 'month: *[0-9]+' "$DATA" | grep -oE '[0-9]+')")"
OUT_DIR="$ROOT/exports"
OUT="$OUT_DIR/$YEAR-$MONTH-collab-calendar.png"

BROWSER=""
for c in \
  "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" \
  "/c/Program Files/Microsoft/Edge/Application/msedge.exe" \
  "/c/Program Files/Google/Chrome/Application/chrome.exe"; do
  if [ -x "$c" ]; then BROWSER="$c"; break; fi
done
if [ -z "$BROWSER" ]; then
  echo "找不到 Edge 或 Chrome，無法輸出" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
rm -f "$OUT"
PAGE="file:///$(cygpath -m "$ROOT/tools/export-calendar.html")"

# virtual-time-budget：等網路字型載入完再截圖
"$BROWSER" --headless=new --disable-gpu --hide-scrollbars \
  --allow-file-access-from-files --virtual-time-budget=10000 \
  --window-size=1920,1080 --screenshot="$(cygpath -m "$OUT")" "$PAGE" 2>/dev/null || true

if [ ! -s "$OUT" ]; then
  echo "輸出失敗：沒有產生 $OUT" >&2
  exit 1
fi
echo "已輸出：$OUT"
