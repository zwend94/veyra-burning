#!/bin/sh
# Installs the free asset tools outside the repository, at the versions the
# builders were written against. Nothing here is a game dependency.
#   sh tools/setup/install.sh /path/outside/the/repo
#   . /path/outside/the/repo/env.sh
# Needs Linux on x64, Node 22, npm, and Python 3.11 with venv (Blender 4.2's own version).
set -eu
[ $# -eq 1 ] || { echo "usage: sh tools/setup/install.sh DIR" >&2; exit 2; }
here=$(cd "$(dirname "$0")" && pwd -P)
repo=$(cd "$here/../.." && pwd -P)
outside() { case "$1/" in "$repo/"*) echo "choose a folder outside the repository" >&2; exit 2;; esac; }
# `..` after a folder that does not exist yet could climb back in once it does.
case "/$1/" in */../*) echo "give a path without .." >&2; exit 2;; esac
# Look through links at the nearest folder that exists, before making anything.
near=$1
while [ ! -d "$near" ]; do near=$(dirname -- "$near"); done
outside "$(cd -- "$near" && pwd -P)"
mkdir -p -- "$1"
dir=$(cd -- "$1" && pwd -P)
outside "$dir"
# A value as one shell word, whatever is in it (a path may hold an apostrophe).
word() { printf "'%s'" "$(printf %s "$1" | sed "s/'/'\\\\''/g")"; }

npm install --prefix "$dir" --ignore-scripts --no-audit --no-fund \
  meshoptimizer@0.23.0 gltf-validator@2.0.0-dev.3.10 @sparticuz/chromium@158.0.1

# Blender as the Blender Foundation publishes it on PyPI: the same program,
# loaded from Python. download.blender.org is not reachable from every session.
python3.11 -m venv "$dir/blender"
"$dir/blender/bin/pip" install --quiet --disable-pip-version-check --only-binary=:all: bpy==4.2.23

cat > "$dir/env.sh" <<EOF
export VEYRA_ASSET_TOOLS=$(word "$dir")
export BLENDER=$(word "$here/blender")
export BLENDER_PYTHON=$(word "$dir/blender/bin/python")
export VB_CHROMIUM_EXECUTABLE="\$(node $(word "$here/chromium.mjs"))"
EOF
echo "Ready. Run:  . $(word "$dir/env.sh")"
