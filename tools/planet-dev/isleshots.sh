#!/usr/bin/env bash
source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)/common.sh"
run_child a.log timeout 280 node tests/habes-gfx.cjs "$RUN_TAG-a" "" 'isle-(mole|landfall|harbour|street|square|town-aerial|guildhall|inn|infirmary|estate|garden)'
run_child b.log timeout 280 node tests/habes-gfx.cjs "$RUN_TAG-b" "" 'isle-(gallery|maze|baths|pool|vineyard|lamp|from|struck|night|approach)'
status=0
wait_children || status=$?
cat "$WORK/a.log" "$WORK/b.log"
# Never manufacture a contact sheet or a success result from a failed picture run.
if (( status != 0 )); then exit "$status"; fi
cd -- "$ROOT/tests/shots"
python3 "$HERE/sheet.py" "$RUN_TAG-w1.jpg" 2 "habes-gfx-$RUN_TAG-a-isle-"{mole,landfall,harbour,street,square,town-aerial}.png
python3 "$HERE/sheet.py" "$RUN_TAG-w2.jpg" 2 "habes-gfx-$RUN_TAG-a-isle-"{guildhall,inn,infirmary,estate,garden-aerial}.png "habes-gfx-$RUN_TAG-b-isle-gallery.png"
python3 "$HERE/sheet.py" "$RUN_TAG-w3.jpg" 2 "habes-gfx-$RUN_TAG-b-isle-"{maze,baths,pool,vineyard,lamp,from-fell,struck,night-town}.png
printf 'Contact sheets: %s/tests/shots/%s-w[1-3].jpg\n' "$ROOT" "$RUN_TAG"
