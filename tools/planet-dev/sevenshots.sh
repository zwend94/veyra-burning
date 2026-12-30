#!/usr/bin/env bash
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "${REPO:-$(git -C "$(dirname "$0")" rev-parse --show-toplevel)}" || exit 1
A='seven-(avenue|station|tram-hall|long-canal|lantern-bridge|market|ward-hall|ward-chamber|playhouse|auditorium|kilns|tileworks)$'; B='seven-(letters|tea-house|canal-flat|kiln-canal|garden|glasswood|glass-tree|clay-pits|aerial|aerial-south|landing)$'
[ -n "$1" ] && A="$1" && B="$2"
timeout 285 node tests/chandra-gfx.cjs wa "only=$A" > /tmp/a.log 2>&1 &
[ -n "$B" ] && timeout 285 node tests/chandra-gfx.cjs wb "only=$B" > /tmp/b.log 2>&1 &
wait; cut -c1-150 /tmp/a.log; [ -n "$B" ] && cut -c1-150 /tmp/b.log
