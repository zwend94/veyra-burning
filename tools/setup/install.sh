#!/bin/sh
# Installs the free asset tools outside the repository, at the versions the
# builders were written against. Nothing here is a game dependency.
#   sh tools/setup/install.sh /path/outside/the/repo
#   . /path/outside/the/repo/env.sh
# Needs Node 22, npm, and Python 3.11 with venv (Blender 4.2's own version).
set -eu
[ $# -eq 1 ] || { echo "usage: sh tools/setup/install.sh DIR" >&2; exit 2; }
mkdir -p "$1"
dir=$(cd "$1" && pwd)
here=$(cd "$(dirname "$0")" && pwd)
case "$dir/" in "$(cd "$here/../.." && pwd)/"*) echo "choose a folder outside the repository" >&2; exit 2;; esac

npm install --prefix "$dir" --ignore-scripts --no-audit --no-fund \
  meshoptimizer@0.23.0 gltf-validator@2.0.0-dev.3.10 @sparticuz/chromium@158.0.1

# Blender as the Blender Foundation publishes it on PyPI: the same program,
# loaded from Python. download.blender.org is not reachable from every session.
python3.11 -m venv "$dir/blender"
"$dir/blender/bin/pip" install --quiet --disable-pip-version-check --only-binary=:all: bpy==4.2.23

cat > "$dir/env.sh" <<EOF
export VEYRA_ASSET_TOOLS='$dir'
export BLENDER='$here/blender'
export BLENDER_PYTHON='$dir/blender/bin/python'
export VB_CHROMIUM_EXECUTABLE="\$(node '$here/chromium.mjs')"
EOF
echo "Ready. Run:  . $dir/env.sh"
