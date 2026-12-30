#!/bin/bash
# sequential: base desktop, now desktop, base phone, now phone
cd /home/claude/shot
for m in desktop phone; do for d in before veyra-burning; do VB_BUDGET_PROFILE=$P ./run.sh /home/claude/$d/tests/zz-mini.cjs $m > mini-$d-$m.log 2>&1; done; done; echo done > mini.done
