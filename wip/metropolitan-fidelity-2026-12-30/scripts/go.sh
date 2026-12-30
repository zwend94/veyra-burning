#!/bin/bash
# go.sh dir tag q filter : one browser, optional two dirs are run by the caller
cd /home/claude/shot; VB_Q=$3 VB_VIEWS=${VV:-/home/claude/shot/views.json} timeout 200 ./run.sh $1/tests/veyra-gfx.cjs $2 0 "$4"
