#!/bin/bash
# par.sh tag views.json...  (two at a time)
tag=$1; shift; i=0
for v in "$@"; do VB_VIEWS=$v timeout 280 /home/claude/shot/run.sh /home/claude/veyra-burning/tests/veyra-gfx.cjs $tag > /home/claude/shot/log-$(basename $v .json) 2>&1 & i=$((i+1)); [ $((i%2)) = 0 ] && wait; done; wait
