#!/bin/zsh
# Brock Institute identity presentation (/brockidentity): turn an export folder into web images.
#
#   scripts/brockidentity-import.sh "<export folder>" [NN ...]
#
# The export folder holds three PNGs per mark, named <anything>-NN_main.png, -NN_bw.png and
# -NN_chevron.png (the v9 exports: brock-v9-01_main.png ...). For each NN this writes
#
#   brockidentity/img/NN-a.jpg   A  primary tile        (JPEG, 1500 px tall)
#   brockidentity/img/NN-b.png   B  inspiration mark    (PNG, 900 px max, transparency kept)
#   brockidentity/img/NN-c.png   C  mark on the hex     (PNG, 900 px max, transparency kept)
#   brockidentity/img/NN-t.jpg   the A tile, 220 px tall (a spare small copy; the page does not load it)
#
# and prints a line to paste into brockidentity/logos.js. Name the NNs to import only those;
# with none it imports every *_main.png it finds. A mark with no _main.png is skipped.
# Uses sips (built into macOS), plus Swift for PAINT below. Never touches the export folder.
#
# A mark whose B and C come from another export goes in PAIR below: 06's are the "extra-ab22"
# bubble B (brock-v9-extra-ab22_bw.png / _chevron.png), not 06's own _bw/_chevron, which are the
# plain wordmark that 16 grew from.
typeset -A PAIR=( 06 extra-ab22 )
#
# A mark whose A tile is some other file goes in MAIN, by the file's name without .png:
# 01's tile is brock-v9-17_main (the glossy 3D profile B, artboard 34, Dec 17 2026), which replaced
# 01's own _main, so 17 is not imported as a mark of its own; 18's is brock-v9-19_main (Dec 18 2026,
# Philip: "it should b" that one: the glossy blue B and wordmark), so 19 is not a mark either.
typeset -A MAIN=( 01 brock-v9-17_main 18 brock-v9-19_main )
#
# A tile whose export carries stray artwork goes in PAINT: the left N pixel columns of its A file
# are filled with the artboard's background grey (brockidentity-paint.swift) before it is sized.
# brock-v9-19_main has a cut-off glossy B from the pasteboard in columns 0-438, and nothing but the
# flat grey from there to the black tile at 1745 (Philip, Dec 18 2026: "Paint it out").
typeset -A PAINT=( 18 1400 )

set -e
src="$1"; shift || true
[[ -d "$src" ]] || { echo "usage: $0 <export folder> [NN ...]" >&2; exit 1; }
out="${0:A:h}/../brockidentity/img"
tiles=( ${(v)MAIN} )            # a real array: (Ie) on a nested ${(v)...} would match substrings
mkdir -p "$out"

for main in "$src"/*_main.png(N); do
  base="${main:t:r}"            # brock-v9-01_main
  stem="${base%_main}"          # brock-v9-01
  nn="${stem##*-}"              # 01
  if (( ${tiles[(Ie)$base]} )); then continue; fi          # 17 is 01's tile, not a mark
  if (( $# )) && (( ! ${@[(Ie)$nn]} )); then continue; fi
  [[ -n "${MAIN[$nn]}" ]] && main="$src/${MAIN[$nn]}.png"
  pair="$stem"; [[ -n "${PAIR[$nn]}" ]] && pair="${stem%-*}-${PAIR[$nn]}"   # brock-v9-extra-ab22
  bw="$src/${pair}_bw.png"; hex="$src/${pair}_chevron.png"
  tmp=""
  if [[ -n "${PAINT[$nn]}" ]]; then
    tmp=$(mktemp -t brockpaint)
    swift "${0:A:h}/brockidentity-paint.swift" "$main" "$tmp" "${PAINT[$nn]}"
    main="$tmp"
  fi
  sips -s format jpeg -s formatOptions 84 --resampleHeight 1500 "$main" --out "$out/$nn-a.jpg" >/dev/null
  sips -s format jpeg -s formatOptions 80 --resampleHeight 220  "$main" --out "$out/$nn-t.jpg" >/dev/null
  [[ -n "$tmp" ]] && rm -f "$tmp"
  [[ -f "$bw"  ]] && sips -Z 900 "$bw"  --out "$out/$nn-b.png" >/dev/null || echo "  $nn: no _bw.png" >&2
  [[ -f "$hex" ]] && sips -Z 900 "$hex" --out "$out/$nn-c.png" >/dev/null || echo "  $nn: no _chevron.png" >&2
  w=$(sips -g pixelWidth  "$out/$nn-a.jpg" | awk '/pixelWidth/{print $2}')
  h=$(sips -g pixelHeight "$out/$nn-a.jpg" | awk '/pixelHeight/{print $2}')
  echo "  { no: \"$nn\", name: \"\", size: [$w, $h] },"
done
