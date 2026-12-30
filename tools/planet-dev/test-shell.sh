#!/usr/bin/env bash
# Deterministic shell behavior only; fake child processes never run the game.
set -euo pipefail
HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
TEST="$(mktemp -d "${TMPDIR:-/tmp}/veyra-planet-dev-test.XXXXXXXX")"
trap 'rm -rf -- "$TEST"' EXIT
mkdir -p "$TEST/fake-bin" "$TEST/temp" "$TEST/repo/tests/shots"
export REPO="$TEST/repo" TMPDIR="$TEST/temp" FAKE_CALLS="$TEST/calls"
export PATH="$TEST/fake-bin:$PATH"
printf '  planet.load();\n' > "$REPO/tests/surface-overlaps.mjs"
printf 'do not replace\n' > "$REPO/tests/tmp-overlaps.mjs"
cat > "$TEST/fake-bin/node" <<'NODE'
#!/usr/bin/env bash
set -euo pipefail
entry="${1##*/}"
printf 'node %s %s\n' "$entry" "${2:-}" >> "$FAKE_CALLS"
case "$entry" in
  .planet-overlaps.*.mjs)
    grep -q 'planet-dev streamed Sevenbridge' "$1"
    echo "${FAKE_OVERLAP_TEXT:-ok chandra: 0 m2 (limit 60)}"
    exit "${FAKE_OVERLAP_RC:-0}"
    ;;
  chandra-gfx.cjs|habes-gfx.cjs)
    tag="$2"
    if [[ "$tag" == *-a ]]; then code="${FAKE_A_RC:-0}"; else code="${FAKE_B_RC:-0}"; fi
    if (( code != 0 )); then echo "fake $tag failure" >&2; exit "$code"; fi
    if [[ "$entry" == habes-gfx.cjs ]]; then
      for view in mole landfall harbour street square town-aerial guildhall inn infirmary estate garden-aerial gallery maze baths pool vineyard lamp from-fell struck night-town; do
        : > "tests/shots/habes-gfx-$tag-isle-$view.png"
      done
    else
      : > "tests/shots/chandra-gfx-$tag-desktop-seven-avenue.png"
    fi
    echo "fake $tag success"
    ;;
  *) echo "unexpected fake node command: $entry" >&2; exit 90;;
esac
NODE
cat > "$TEST/fake-bin/python3" <<'PY'
#!/usr/bin/env bash
set -euo pipefail
printf 'sheet %s\n' "$2" >> "$FAKE_CALLS"
out="$2"
shift 3
for p in "$@"; do [[ -f "$p" ]]; done
if (( ${FAKE_SHEET_RC:-0} )); then exit "$FAKE_SHEET_RC"; fi
: > "$out"
PY
chmod +x "$TEST/fake-bin/node" "$TEST/fake-bin/python3"
tests=0
run_rc() {
  local expected="$1"; shift
  local rc=0
  "$@" > "$TEST/case.log" 2>&1 || rc=$?
  if [[ "$rc" != "$expected" ]]; then
    printf 'expected %s, got %s: %s\n' "$expected" "$rc" "$*" >&2
    cat "$TEST/case.log" >&2
    exit 1
  fi
  [[ -z "$(find "$TMPDIR" -mindepth 1 -print -quit)" ]]
  [[ -z "$(find "$REPO/tests" -maxdepth 1 -name '.planet-overlaps.*' -print -quit)" ]]
  [[ "$(cat "$REPO/tests/tmp-overlaps.mjs")" == 'do not replace' ]]
  tests=$((tests+1))
}
calls() { grep -c "^$1 " "$FAKE_CALLS" || true; }
clear_calls() { : > "$FAKE_CALLS"; }
clear_calls
run_rc 0 bash "$HERE/overlaps.sh" 3
[[ "$(calls node)" == 1 ]]
clear_calls
run_rc 42 env FAKE_OVERLAP_RC=42 FAKE_OVERLAP_TEXT='FAIL chandra: 266 m2 (limit 60)' bash "$HERE/overlaps.sh" 3
grep -q 'FAIL chandra: 266 m2 (limit 60)' "$TEST/case.log"
[[ "$(calls node)" == 1 ]]
printf 'changed entry point\n' > "$REPO/tests/surface-overlaps.mjs"
clear_calls
run_rc 2 bash "$HERE/overlaps.sh"
[[ "$(calls node)" == 0 ]]
printf '  planet.load();\n' > "$REPO/tests/surface-overlaps.mjs"
clear_calls
run_rc 0 bash "$HERE/sevenshots.sh" 'seven-avenue$'
[[ "$(calls node)" == 1 ]]
clear_calls
run_rc 0 bash "$HERE/sevenshots.sh"
[[ "$(calls node)" == 2 ]]
clear_calls
run_rc 23 env FAKE_A_RC=23 bash "$HERE/sevenshots.sh"
[[ "$(calls node)" == 2 ]]
clear_calls
run_rc 24 env FAKE_B_RC=24 bash "$HERE/sevenshots.sh"
[[ "$(calls node)" == 2 ]]
clear_calls
run_rc 0 bash "$HERE/isleshots.sh"
[[ "$(calls node)" == 2 && "$(calls sheet)" == 3 ]]
clear_calls
run_rc 31 env FAKE_A_RC=31 bash "$HERE/isleshots.sh"
[[ "$(calls node)" == 2 && "$(calls sheet)" == 0 ]]
clear_calls
run_rc 32 env FAKE_B_RC=32 bash "$HERE/isleshots.sh"
[[ "$(calls node)" == 2 && "$(calls sheet)" == 0 ]]
clear_calls
run_rc 33 env FAKE_SHEET_RC=33 bash "$HERE/isleshots.sh"
[[ "$(calls node)" == 2 && "$(calls sheet)" == 1 ]]
# Repeat a successful capture and require independent output names from prior run.
before="$(find "$REPO/tests/shots" -name '*-w1.jpg' | wc -l)"
clear_calls
run_rc 0 bash "$HERE/isleshots.sh"
after="$(find "$REPO/tests/shots" -name '*-w1.jpg' | wc -l)"
[[ "$after" -eq $((before+1)) ]]
# Relative REPO is evaluated against caller's cwd, not the script location.
clear_calls
(
  cd -- "$TEST"
  REPO=repo bash "$HERE/sevenshots.sh" 'seven-avenue$' >/dev/null
)
[[ "$(calls node)" == 1 && -z "$(find "$TMPDIR" -mindepth 1 -print -quit)" ]]
tests=$((tests+1))
printf 'PASS %s bounded workbench shell cases: success/failure propagation, unique outputs, temp cleanup and relative REPO\n' "$tests"
