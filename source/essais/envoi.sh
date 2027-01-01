#!/bin/bash
# construit, vérifie que la version a sa fiche de nouveautés, puis envoie sur GitHub
set -e; cd /home/claude/tools; bash fab.sh; cp ../jeu9/*.js ../pwa/; python3 pack.py
python3 - <<'P'
import json
M=json.load(open('/home/claude/mechanician_game/source/maj.json'));open('/home/claude/tools/maj.json','w').write(json.dumps(M,ensure_ascii=False,indent=1))
open('/home/claude/tools/CHANGELOG.md','w').write('# Nouveautés\n\n'+'\n'.join(f"## {m['v']} : {m['t']}\n\n*{m['d']}*\n\n"+''.join(f'- {q}\n' for q in m['n']) for m in M))
P
D=/home/claude/mechanician_game; cd $D; git fetch -q; git merge -q --ff-only origin/main
OLD=$(git show HEAD:maj.js 2>/dev/null | grep -m1 -o '"v": "[^"]*"' || true); NEW=$(grep -m1 -o '"v": "[^"]*"' ../pwa/maj.js)
[ "$OLD" != "$NEW" ] || { echo "STOP : ajoute la fiche de cette version dans maj.json (version actuelle $NEW)"; exit 1; }
cp ../pwa/* .; cp ../tools/CHANGELOG.md .; mkdir -p source/essais; for f in pg.py masse.js thall.js full9g.py soak9g.py fin9g.py gate.sh off.py pack.py envoi.sh fab.sh; do cp ../tools/$f source/essais/; done; git add -A
python3 - <<'P' > /tmp/msg
import json;m=json.load(open('/home/claude/tools/maj.json'))[0];print(f"{m['v']} : {m['t']}\n");[print('- '+q) for q in m['n']]
P
git commit -qF /tmp/msg; git push origin main 2>&1 | tail -1
