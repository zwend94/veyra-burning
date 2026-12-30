cd /home/claude/shot; rm -f qdone full-*.log
for m in desktop phone; do for d in joint main0; do timeout 600 ./run.sh /home/claude/$d/tests/budget.cjs $m > full-$d-$m.log 2>&1; done; done
timeout 250 ./run.sh /home/claude/veyra-burning/tests/veyra-reentry.cjs phone > re-phone.log 2>&1; echo QDONE > qdone
