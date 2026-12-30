#!/usr/bin/env bash
source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)/common.sh"
# The test imports ../js, so its temporary copy must be adjacent to it.
# Never overwrite an existing tests/tmp-overlaps.mjs or change the actual test.
OVERLAP_FILE="$(mktemp "$ROOT/tests/.planet-overlaps.XXXXXXXX.mjs")"
sed 's#planet.load();$#planet.load(); G.player.pos.set(0,4,1330); for (let i=0;i<12;i++) planet.campaign.update(1/60, G.player.pos); // planet-dev streamed Sevenbridge#' tests/surface-overlaps.mjs > "$OVERLAP_FILE"
if [[ "$(grep -c 'planet-dev streamed Sevenbridge' "$OVERLAP_FILE" || true)" != 1 ]]; then
  echo "Expected exactly one Sevenbridge mount insertion; source changed, refusing misleading diagnostic." >&2
  exit 2
fi
status=0
TOP="${1:-60}" timeout 110 node "$OVERLAP_FILE" chandra > "$WORK/overlaps.log" 2>&1 || status=$?
# Preserve the real test result and its original failure/overlap report.
cat "$WORK/overlaps.log"
exit "$status"
