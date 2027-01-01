"""Fabrique le jeu à partir des sources lisibles de ce dossier.

    python3 fabrique.py <dossier de sortie> [chemin d'esbuild]

Seuls les espaces et les commentaires sont retirés : aucun nom n'est changé, le jeu se comporte exactement comme la source.
"""
import json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.abspath(sys.argv[1])
ESBUILD = sys.argv[2] if len(sys.argv) > 2 else 'esbuild'
TELS_QUELS = {'three.min.js', 'charge.js'}

os.makedirs(SORTIE, exist_ok=True)

# les nouveautés : le jeu les affiche après chaque mise à jour
maj = json.load(open(f'{ICI}/maj.json'))
with open(f'{SORTIE}/maj.js', 'w') as f:
    f.write("/* ce que contient chaque version, la plus récente d'abord */\nconst MAJ = " + json.dumps(maj, ensure_ascii=False, indent=1) + ';\n')

for nom in sorted(os.listdir(ICI)):
    if not nom.endswith('.js'):
        continue
    if nom in TELS_QUELS:
        shutil.copy(f'{ICI}/{nom}', f'{SORTIE}/{nom}')
    else:
        subprocess.run([ESBUILD, f'{ICI}/{nom}', '--minify-whitespace', '--charset=utf8', '--log-level=error', f'--outfile={SORTIE}/{nom}', '--allow-overwrite'], check=True)

# l'écran de chargement avance selon le poids réel de chaque fichier
page = open(f'{ICI}/index.html').read()
debut = page.index('Charge.lance(') + len('Charge.lance(')
fin = page.index(')', debut)
liste = [[n, max(1, round(os.path.getsize(f"{SORTIE}/{n}") / 9000))] for n, _ in json.loads(page[debut:fin])]
open(f'{SORTIE}/index.html', 'w').write(page[:debut] + json.dumps(liste) + page[fin:])
print('OK', sum(os.path.getsize(f'{SORTIE}/{f}') for f in os.listdir(SORTIE)) // 1024, 'Ko')
