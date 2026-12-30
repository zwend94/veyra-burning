#!/bin/bash
# usage: run.sh script args (in repo)
export VB_CHROMIUM_EXECUTABLE=$(node /home/claude/shot/exe.mjs)
export NODE_PATH=/home/claude/shot/node_modules
exec node "$@"
