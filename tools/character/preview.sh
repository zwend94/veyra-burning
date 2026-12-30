#!/bin/bash
# Build and look at one figure. Set CHAR_PY, MPFB_DATA, VEYRA_ASSET_TOOLS and CHAR_WORK; see docs/CHARACTER_PIPELINE.md.
#   preview.sh build ID | tiers WHO | shoot WHO NAME QUALITY      (ID is a recipe, WHO a name in capture.cjs LOOK)
set -e
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); work=${CHAR_WORK:?}; py=${CHAR_PY:-python3}; mkdir -p "$work/shots"; cd "$root"
case $1 in
  build) "$py" "$here/build.py" "$2" --data "${MPFB_DATA:?}" --out "$work"; node "$here/compile.mjs" "$2" "$work"; node tools/update-asset-manifest.mjs ;;
  tiers) for q in 0 1 2 3; do node "$here/capture.cjs" "$2" "$work/shots/$2-q$q" $q face profile front guard > "$work/$2-q$q.log" 2>&1 & done; wait
    "$py" "$here/sheet.py" "$work/$2-tiers.jpg" 4 420 $(for q in 0 1 2 3; do for v in face profile front guard; do echo "$work/shots/$2-q$q/$v.png"; done; done) ;;
  shoot) node "$here/capture.cjs" "$2" "$work/shots/$3" "$4" face profile blink speak bust front back talk > "$work/$3-1.log" 2>&1 &
    node "$here/capture.cjs" "$2" "$work/shots/$3" "$4" smile walk run guard block swing heavy stagger dead > "$work/$3-2.log" 2>&1; wait ;;
  *) sed -n 2,3p "$0"; exit 1 ;;
esac
