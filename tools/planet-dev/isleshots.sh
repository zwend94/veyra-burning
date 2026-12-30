#!/usr/bin/env bash
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "${REPO:-$(git -C "$(dirname "$0")" rev-parse --show-toplevel)}" || exit 1
timeout 280 node tests/habes-gfx.cjs wipa "" 'isle-(mole|landfall|harbour|street|square|town-aerial|guildhall|inn|infirmary|estate|garden)' > /tmp/a.log 2>&1 &
timeout 280 node tests/habes-gfx.cjs wipb "" 'isle-(gallery|maze|baths|pool|vineyard|lamp|from|struck|night|approach)' > /tmp/b.log 2>&1 &
wait; cat /tmp/a.log /tmp/b.log; cd tests/shots; S="python3 $HERE/sheet.py"
$S /tmp/w1.jpg 2 habes-gfx-wipa-isle-{mole,landfall,harbour,street,square,town-aerial}.png; $S /tmp/w2.jpg 2 habes-gfx-wipa-isle-{guildhall,inn,infirmary,estate,garden-aerial}.png habes-gfx-wipb-isle-gallery.png; $S /tmp/w3.jpg 2 habes-gfx-wipb-isle-{maze,baths,pool,vineyard,lamp,from-fell,struck,night-town}.png
