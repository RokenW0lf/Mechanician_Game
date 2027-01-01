#!/bin/bash
# construit jeu9 depuis les sources du dépôt
set -e; rm -rf /home/claude/jeu9; python3 /home/claude/mechanician_game/source/fabrique.py /home/claude/jeu9 /home/claude/npm9/node_modules/.bin/esbuild
