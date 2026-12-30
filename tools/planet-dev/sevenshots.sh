#!/usr/bin/env bash
source "$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)/common.sh"
A='seven-(avenue|station|tram-hall|long-canal|lantern-bridge|market|ward-hall|ward-chamber|playhouse|auditorium|kilns|tileworks)$'
B='seven-(letters|tea-house|canal-flat|kiln-canal|garden|glasswood|glass-tree|clay-pits|aerial|aerial-south|landing)$'
if (( $# > 2 )); then echo 'Usage: sevenshots.sh [first regex [second regex]]' >&2; exit 2; fi
if (( $# > 0 )); then A="$1"; B="${2:-}"; fi
if [[ -z "$A" ]]; then echo 'First view regex must not be empty.' >&2; exit 2; fi
run_child a.log timeout 285 node tests/chandra-gfx.cjs "$RUN_TAG-a" "only=$A"
if [[ -n "$B" ]]; then
  run_child b.log timeout 285 node tests/chandra-gfx.cjs "$RUN_TAG-b" "only=$B"
fi
status=0
wait_children || status=$?
cat "$WORK/a.log"
if [[ -n "$B" ]]; then cat "$WORK/b.log"; fi
if (( status == 0 )); then
  printf 'Captures: %s/tests/shots/chandra-gfx-%s-*-desktop-*.png\n' "$ROOT" "$RUN_TAG"
fi
exit "$status"
