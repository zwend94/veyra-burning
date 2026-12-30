#!/usr/bin/env bash
# Private workbench shell helpers. Never install dependencies or edit the game.
set -euo pipefail
HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
if [[ -n "${REPO:-}" ]]; then
  ROOT="$(cd -- "$REPO" && pwd -P)"
elif ROOT="$(git -C "$HERE" rev-parse --show-toplevel 2>/dev/null)"; then
  :
else
  ROOT="$(cd -- "$HERE/../.." && pwd -P)"
fi
cd -- "$ROOT"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/veyra-planet-dev.XXXXXXXX")"
RUN_TAG="planet-dev-${WORK##*.}"
PIDS=()
OVERLAP_FILE=
cleanup() {
  local pid
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  for pid in "${PIDS[@]}"; do
    wait "$pid" 2>/dev/null || true
  done
  [[ -z "$OVERLAP_FILE" ]] || rm -f -- "$OVERLAP_FILE"
  rm -rf -- "$WORK"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
run_child() {
  local log="$1"; shift
  "$@" > "$WORK/$log" 2>&1 &
  PIDS+=("$!")
}
wait_children() {
  local pid status=0 code
  for pid in "${PIDS[@]}"; do
    if wait "$pid"; then
      :
    else
      code=$?
      if (( status == 0 )); then status=$code; fi
    fi
  done
  PIDS=()
  return "$status"
}
