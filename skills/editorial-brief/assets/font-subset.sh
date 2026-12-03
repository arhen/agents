#!/usr/bin/env bash
# Embed a display font into a self-contained HTML file.
# Usage: font-subset.sh <family-name> <css2-query> <weights,comma-separated> <out.css>
# Example: font-subset.sh Jakarta "Plus+Jakarta+Sans" 400,600,800 /tmp/jakarta-faces.css
set -euo pipefail

family="$1"; query="$2"; weights="$3"; out="$4"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

python3 -c "import brotli" 2>/dev/null || python3 -m pip install --quiet brotli

printf '' > "$out"
for w in ${weights//,/ }; do
  url=$(curl -s -A "$UA" "https://fonts.googleapis.com/css2?family=${query}:wght@${w}" \
        | grep -oE "https://[^)]*\.woff2" | tail -1)
  [ -n "$url" ] || { echo "no woff2 for weight $w" >&2; exit 1; }
  curl -s -o "$tmp/$w.woff2" "$url"
  echo "weight $w: $(stat -c%s "$tmp/$w.woff2" 2>/dev/null || stat -f%z "$tmp/$w.woff2") bytes"
done

# Subset to latin + the punctuation/arrows a brief actually uses, then base64 it.
UNI=$(python3 - <<'PY'
chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?'\"()[]%/&+-*=#@_|<>·–—…↑↓−→≈"
print(",".join(f"U+{ord(c):04X}" for c in sorted(set(chars))))
PY
)
for w in ${weights//,/ }; do
  pyftsubset "$tmp/$w.woff2" --output-file="$tmp/$w-sub.woff2" --flavor=woff2 \
    --layout-features=kern,liga,calt,tnum,lnum --unicodes="$UNI"
  b64=$(base64 < "$tmp/$w-sub.woff2" | tr -d '\n')
  printf "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" \
    "$family" "$w" "$b64" >> "$out"
done

echo "wrote $out ($(wc -c < "$out") bytes) — paste it at the top of the <style> block."
