#!/bin/sh
# Checks where install.sh will and will not write, with stand-ins for npm and
# Python and a made-up repository. Installs and downloads nothing.
#   sh tools/setup/test-install.sh
set -eu
here=$(cd "$(dirname "$0")" && pwd -P)
work=$(mktemp -d)
mkdir -p "$work/bin" "$work/repo/tools/setup" "$work/out"
cp "$here/install.sh" "$work/repo/tools/setup/"
ln -s "$work/repo" "$work/alias"
printf '#!/bin/sh\nexit 0\n' > "$work/bin/npm"
printf '#!/bin/sh\nmkdir -p "$3/bin"; cp "%s" "$3/bin/pip"\n' "$work/bin/npm" > "$work/bin/python3.11"
chmod +x "$work/bin/npm" "$work/bin/python3.11"
PATH="$work/bin:$PATH"; export PATH
run() { (cd "$work" && sh repo/tools/setup/install.sh "$1") > "$work/log" 2>&1; }
list() { find "$work" ! -name log | sort; }
before=$(list)
for bad in "$work/repo" "$work/repo/new/kit" "$work/alias" "$work/alias/new/kit" repo/kit \
  "$work/out/new/../../repo/inside" out/new/../../repo/inside "$work/out/.."; do
  if run "$bad"; then echo "FAIL accepted $bad" >&2; exit 1; fi
  [ "$(list)" = "$before" ] || { echo "FAIL wrote something for $bad" >&2; exit 1; }
done
for good in "$work/out/kit" "$work/out/owner's kit" "$work/out/two words" out/rel..ative; do
  run "$good" || { echo "FAIL refused $good" >&2; cat "$work/log" >&2; exit 1; }
  (cd "$work" && sh -n "$good/env.sh" && node() { :; } && . "$(cd "$good" && pwd -P)/env.sh" && [ "$VEYRA_ASSET_TOOLS" = "$(cd "$good" && pwd -P)" ]) || { echo "FAIL env.sh for $good" >&2; exit 1; }
done
echo "install.sh: 8 places refused with nothing written, 4 accepted"
