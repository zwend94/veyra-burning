#!/bin/bash
# Build and look at characters. Set CHAR_PY, MPFB_DATA, VEYRA_ASSET_TOOLS and CHAR_WORK; see docs/CHARACTER_PIPELINE.md.
#   preview.sh build ID... | tiers WHO | shoot WHO NAME QUALITY   named figures (ID is a recipe, WHO a name in capture.cjs LOOK)
#   preview.sh town [TIERS] | crowd [street]                      the townsfolk kit: build (tiers 0,1,2,3), then one contact sheet
#   preview.sh worlds [WORLD...]                                   clothes of one world or all four, built and on contact sheets
#   preview.sh all | check                                        rebuild everything; the quick browserless checks, about 15 s
set -e
here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); work=${CHAR_WORK:-/tmp/characters}; py=${CHAR_PY:-python3}; mkdir -p "$work/shots"; cd "$root"
join() { for p in "$@"; do wait "$p" || { echo "a background step failed" >&2; exit 1; }; done; }
figure() { "$py" "$here/build.py" "$1" --data "${MPFB_DATA:?}" --out "$work" && node "$here/compile.mjs" "$1" "$work"; }
town() { "$py" "$here/townsfolk.py" --data "${MPFB_DATA:?}" --out "$work/town" --tiers "${1:-0,1,2,3}" && node "$here/compile-townsfolk.mjs" "$work/town" assets/characters; }
case $1 in
  build) shift; pids=(); for id in "$@"; do figure "$id" > "$work/build-$id.log" 2>&1 & pids+=($!); [ ${#pids[@]} -lt 4 ] || { join "${pids[@]}"; pids=(); }; done; join "${pids[@]}"; node tools/update-asset-manifest.mjs ;;
  town) town "$2"; node tools/update-asset-manifest.mjs ;;
  worlds) shift; list=("$@"); [ ${#list[@]} -gt 0 ] || list=(kharuun elyndra chandra habes); pids=()
    for w in "${list[@]}"; do ("$py" "$here/townsfolk.py" --data "${MPFB_DATA:?}" --out "$work/town" --pack "$w" && node "$here/compile-townsfolk.mjs" "$work/town" assets/characters "$w") > "$work/world-$w.log" 2>&1 & pids+=($!); done; join "${pids[@]}"; node tools/update-asset-manifest.mjs
    for w in "${list[@]}"; do shots=(); pids=(); for v in "front high" "back high" "walk medium" "fold high" "walk low" "face medium"; do set -- $v; o="$work/shots/$w-$1-$2.png"; shots+=("$o"); node "$here/crowd-look.cjs" parade "$o" "$1" "$2" "$w" "$w" > /dev/null & pids+=($!); [ ${#pids[@]} -lt 3 ] || { join "${pids[@]}"; pids=(); }; done; "$py" "$here/sheet.py" "$work/$w.jpg" 2 300 "${shots[@]}"; echo "$work/$w.jpg"; done ;;
  all) for r in "$here"/recipes/*.json; do id=$(basename "$r" .json); [ "$id" = townsfolk ] || figure "$id"; done; town; "$here/preview.sh" worlds ;;
  tiers) for q in 0 1 2 3; do node "$here/capture.cjs" "$2" "$work/shots/$2-q$q" $q face profile front guard > "$work/$2-q$q.log" 2>&1 & done; wait
    "$py" "$here/sheet.py" "$work/$2-tiers.jpg" 4 420 $(for q in 0 1 2 3; do for v in face profile front guard; do echo "$work/shots/$2-q$q/$v.png"; done; done) ;;
  shoot) node "$here/capture.cjs" "$2" "$work/shots/$3" "$4" face profile blink speak bust front back talk > "$work/$3-1.log" 2>&1 &
    node "$here/capture.cjs" "$2" "$work/shots/$3" "$4" smile walk run guard block swing heavy stagger dead > "$work/$3-2.log" 2>&1; wait ;;
  crowd) shots=(); look() { pids=(); while [ $# -gt 0 ]; do node "$here/crowd-look.cjs" parade "$work/shots/town-$1-$2.png" "$1" "$2" "$3" & pids+=($!); shots+=("$work/shots/town-$1-$2.png"); shift 3; done; join "${pids[@]}"; }
    look face low folds face medium folds face high folds; look fold medium folds fold high folds foldback high folds; look walk low all walk high all front ultra all
    "$py" "$here/sheet.py" "$work/town.jpg" 3 300 "${shots[@]}"; echo "$work/town.jpg"
    if [ "$2" = street ]; then node "$here/crowd-look.cjs" street "$work/shots/street-0" 0 & a=$!; node "$here/crowd-look.cjs" street "$work/shots/street-2" 2 & join $a $!; fi ;;
  check) for f in js/crowd.js js/crowd-figure.js js/people.js js/character-models.js js/character-shard.js js/asset-quality.js; do node --check --input-type=module < "$f" || { echo "broken: $f"; exit 1; }; done
    pids=(); for t in asset-shard galactic-resources asset-library crowd-outfits civilian-depth character-lifetime native-figure-buffers; do node "tests/$t.mjs" > "$work/check-$t.log" 2>&1 || { echo "FAIL $t: $work/check-$t.log"; exit 1; } & pids+=($!); done; join "${pids[@]}"; echo "ok: syntax and ${#pids[@]} tests" ;;
  *) sed -n 2,6p "$0"; exit 1 ;;
esac
