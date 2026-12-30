#!/usr/bin/env bash
cd "${REPO:-$(git -C "$(dirname "$0")" rev-parse --show-toplevel)}" || exit 1
sed "s#planet.load();\$#planet.load(); G.player.pos.set(0,4,1330); for (let i=0;i<12;i++) planet.campaign.update(1/60, G.player.pos);#" tests/surface-overlaps.mjs > tests/tmp-overlaps.mjs; grep -c "1330" tests/tmp-overlaps.mjs; TOP=${1:-60} timeout 110 node tests/tmp-overlaps.mjs chandra 2>&1 | grep "m2" | cut -c1-190; rm tests/tmp-overlaps.mjs
