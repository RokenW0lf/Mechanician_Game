# Garage (Mechanician_Game)

Jeu de gestion 3D pour téléphone, en solo : on part d'un vieux garage, on règle et on monte ses moteurs, on roule, on répare, on vend, puis on construit son usine de vélos, mobylettes, motos et voitures.

## Jouer

https://rokenw0lf.github.io/Mechanician_Game/

Pour l'installer sur Android : ouvrir l'adresse dans Chrome, puis **⋮ → Ajouter à l'écran d'accueil → Installer**. Le jeu marche ensuite sans réseau.

L'adresse fonctionne une fois GitHub Pages activé : **Settings → Pages → Branch : `main`, dossier `/ (root)` → Save**.

## Reprendre sa partie ailleurs

La partie est gardée dans le navigateur. Pour la déplacer : **Bureau**, onglet des réglages, **Copier mon code**, puis **Charger le code** sur l'autre appareil.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | page et styles |
| `charge.js` | écran de chargement (moteur en coupe) |
| `game.js` | déroulement du jeu, interface, conduite |
| `sim.js`, `plus.js`, `data.js` | moteurs, usure, recherche, événements |
| `world.js`, `fx.js` | modèles 3D, matières, lumière |
| `roads.js`, `valley.js`, `terrain.js` | routes, vallée, terrain à bâtir |
| `hall.js`, `factory.js`, `remise.js`, `interieur.js` | usine, entrepôt, bâtiments |
| `threads.js`, `sound.js` | calculs en parallèle, sons |
| `sw.js`, `manifest.webmanifest` | installation et jeu hors réseau |

Ces fichiers sont fabriqués : on ne les modifie pas à la main. La source lisible est dans `source/`, et `python3 source/fabrique.py <dossier>` construit le jeu (il faut `esbuild`). Les contrôles faits avant chaque version sont dans `source/essais/`.

Bibliothèque 3D : [three.js](https://threejs.org) (licence MIT). Polices : Barlow Semi Condensed et Caveat (licence SIL OFL).
