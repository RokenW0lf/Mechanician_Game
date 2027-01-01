cd /home/claude/tools; rm -f /tmp/gate.done /tmp/full.rc
timeout 1100 python3 full9g.py > /tmp/full.log 2>&1; echo exit $? > /tmp/full.rc; timeout 700 python3 soak9g.py > /tmp/soak.log 2>&1; timeout 300 python3 fin9g.py > /tmp/fin.log 2>&1; echo fini > /tmp/gate.done
