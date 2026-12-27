/* Contenu long : recherche, clients à la demande, défis, terrains, championnat. Que des données et des calculs. */
const Plus = (() => {
  const pick = L => L[Math.random() * L.length | 0], rand = (a, b) => a + Math.random() * (b - a);
  /* chaque recherche ouvre un choix, jamais une amélioration gratuite. [branche, nom, savoir, secondes, avant, étape, ce que ça change] */
  const TREE = {
    av: ['mot', 'Avance à l\'allumage', 12, 40, [], 1, 'Tu règles le moment de l\'étincelle. Plus d\'avance : plus de force, et le cliquetis plus près.'],
    deux: ['mot', 'Deux temps', 24, 70, ['av'], 1, 'Un moteur sans soupape, léger et nerveux. Il boit, il fume, il s\'use vite, et ne pousse que dans une plage étroite.'],
    rota: ['mot', 'Moteur rotatif', 70, 170, ['deux'], 2, 'Un triangle qui tourne dans un huit. Presque aucune vibration, minuscule, assoiffé, et ses arêtes s\'usent.'],
    wtr: ['mot', 'Moteurs en W', 130, 220, ['vee'], 3, 'Trois rangées en éventail. Court et doux, difficile à refroidir.'],
    soup: ['mot', 'Culbuteurs', 32, 90, [], 2, 'Les soupapes passent au-dessus du piston. Respire mieux en haut, un peu plus lourd.'],
    act: ['mot', 'Arbre à cames en tête', 75, 150, ['soup'], 2, 'Encore plus d\'air à haut régime, moins de force en bas. La distribution fatigue plus.'],
    dact: ['mot', 'Double arbre à cames', 150, 240, ['act'], 3, 'Le plus puissant en haut, le plus creux en bas. Lourd, et il use sa chaîne.'],
    eau: ['mot', 'Refroidissement par eau', 60, 140, [], 2, 'Température stable en côte, mais radiateur, pompe et poids. Démarre froid plus longtemps.'],
    inj: ['mot', 'Injection', 95, 180, ['av'], 3, 'Sobre, démarre bien à froid, un peu plus large. Plus lourde et plus chère qu\'un carburateur.'],
    vee: ['mot', 'Moteurs en V', 60, 150, [], 2, 'Deux rangées de cylindres inclinées. Plus court et plus doux, mais plus lourd, et la rangée arrière chauffe.'],
    plat: ['mot', 'Moteurs à plat', 130, 220, ['vee'], 3, 'Cylindres couchés : très doux, bien refroidis, centre de gravité bas. Le plus lourd des trois.'],
    diesel: ['mot', 'Diesel', 90, 180, ['soup'], 3, 'Moitié moins de carburant et beaucoup de durée. Lourd, lent à monter, et il lui faut de la compression.'],
    etha: ['mot', 'Éthanol', 85, 160, ['diesel'], 3, 'Supporte une forte compression sans cliqueter. Consomme beaucoup, démarre mal à froid.'],
    forge: ['mat', 'Bielles forgées', 55, 130, [], 2, 'Bielles en aluminium : légères, bonnes à haut régime, mais elles fatiguent.'],
    tita: ['mat', 'Bielles en titane', 170, 260, ['forge'], 3, 'Légères et solides à haut régime. Très chères.'],
    gom: ['mat', 'Sculptures de pneus', 30, 80, [], 2, 'Pneus lisses pour le sec, crampons pour la boue et la neige. Aucun n\'est bon partout.'],
    vent: ['mat', 'Disques ventilés', 45, 110, [], 2, 'Refroidissent presque deux fois mieux, pèsent plus.'],
    ccer: ['mat', 'Disques en carbone', 160, 250, ['vent'], 3, 'Ne faiblissent jamais quand ils sont chauds. Froids, ils ne mordent presque pas.'],
    magn: ['mat', 'Bloc en magnésium', 105, 200, ['forge'], 3, 'Le bloc le plus léger. Le cylindre s\'use bien plus vite.'],
    liv: ['car', 'Livrées', 14, 40, [], 1, 'Bandes, deux tons, camouflage, damier, numéro de course, et une seconde couleur au choix.'],
    aile: ['car', 'Aileron', 90, 180, [], 3, 'Appuie sur la route à grande vitesse : plus d\'adhérence, plus de traînée.'],
    cab: ['car', 'Cabriolet', 100, 190, [], 4, 'Sans toit : plus léger, mais la caisse plie davantage et prend le vent.'],
    dia: ['usi', 'Diables', 30, 90, [], 3, 'Chaque porteur emmène trois pièces d\'un coup au lieu d\'une.'],
    agv: ['usi', 'Chariots autonomes', 170, 300, ['dia', 'rep'], 3, 'Ils portent six pièces sans salaire, mais ne roulent que sur les allées peintes.'],
    rep: ['usi', 'Répartiteur', 35, 90, [], 3, 'Une case qui partage un flux entre trois sorties.'],
    stock: ['usi', 'Entrepôt', 40, 100, ['rep'], 3, 'Un stock tampon de quarante pièces.'],
    vite: ['usi', 'Convoyeurs rapides', 85, 170, ['rep'], 3, 'Tous tes convoyeurs avancent bien plus vite.'],
    sola: ['usi', 'Énergie solaire', 75, 160, [], 3, 'Des panneaux sans carburant. La nuit et la pluie coupent tout.'],
    robo: ['usi', 'Robots', 190, 280, ['vite', 'sola'], 3, 'Remplacent des ouvriers sans salaire. Ils prennent de l\'énergie et fatiguent les machines.'],
    appr: ['ate', 'Un apprenti', 40, 100, [], 1, 'Il monte tes moteurs à ta place dès qu\'ils sont fabriqués.'],
    nego: ['ate', 'Négociation', 50, 120, [], 2, 'Tu peux tenter de faire monter le prix d\'une commande. Le client peut aussi partir.'],
    deux2: ['ate', 'Deuxième planche à dessin', 120, 200, ['appr'], 3, 'Les recherches avancent moitié plus vite.'],
  };
  for (const k in TREE) { if (TREE[k][0] == 'usi') TREE[k][5] = 1; if (TREE[k][2] > 30) TREE[k][2] = Math.round(TREE[k][2] * 2.1 / 5) * 5; TREE[k][3] = Math.round(TREE[k][3] * (TREE[k][3] > 60 ? 3 : 1)); }
  const BR = { mot: 'Moteur', mat: 'Matières', car: 'Carrosserie', usi: 'Usine', ate: 'Atelier' };
  /* rangs : profondeur dans l'arbre */
  const depth = id => 1 + Math.max(0, ...TREE[id][4].map(depth));
  /* terrains à acheter une fois le lieu visité */
  const BIZ = {
    casse: ['La casse', 11000, 'Pièces de rechange à moitié prix, et tes épaves valent plus.'], moulin: ['Le moulin', 16000, 'Sa roue fournit six unités d\'énergie à l\'usine, jour et nuit.'], refuge: ['Le refuge du col', 23500, 'Tu y loues des machines : un revenu qui suit ta réputation, pendant que tu joues.'],
    marche: ['L\'étal du marché', 29000, 'Une vitrine permanente : la demande pour ta série remonte 60 % plus vite.'], gare: ['Le quai de la gare', 36000, 'La matière arrive par le train : tout coûte 18 % de moins.'], carriere: ['La carrière', 49500, 'Minerai, charbon et bauxite à moitié prix pour tes fourneaux.'], ferme: ['La ferme', 19000, 'Du carburant maison : les livraisons et les essais rapportent un quart de plus.'],
  };
  const DIV = ['Amateur', 'Régionale', 'Nationale', 'Élite'], RN = { velo: ['Marcel', 'Odile', 'P\'tit Jean'], mob: ['Nico', 'Les Couty', 'Mlle Arnaud'], moto: ['Borel', 'Fournier', 'La Panthère'], auto: ['Delmas', 'Écurie Roche', 'Vauzelle Sport'] };
  const DX = [{}, { ds: 1, av: 6 }, { ds: 2, av: 6, bi: 1, al: 1 }, { ds: 3, av: 7, bi: 2, al: 1, tu: 0 }];
  const sr = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  /* une manche : piste, tours, météo et règlement, tirés de la saison */
  function event(ty, c) { const k = ['velo', 'mob', 'moto', 'auto'].indexOf(ty) * 1000 + c.sais * 10 + c.ev, a = sr(k), b = sr(k + .3), d = sr(k + .6), big = ty == 'moto' || ty == 'auto', tr = big ? c.ev % 2 ? 'village' : 'col' : 'village', wx = a < .42 ? 'sec' : a < .64 ? 'pluie' : a < .82 ? 'nuit' : 'neige', CC = { mob: 90, moto: 300, auto: 900 }[ty], rule = b < .45 || ty == 'velo' ? null : b < .7 ? 'cc' : b < .85 ? 'tu' : 'f'; return { tr, laps: tr == 'village' ? 1 + (d > .5) : 1, wx, rule: rule == 'tu' && !big ? 'cc' : rule, cc: CC }; }
  const RULE = { cc: e => 'cylindrée ' + e.cc + ' cm³ au plus', tu: () => 'sans turbo', f: () => 'refroidissement par air seulement' }, legal = (e, s) => e.rule == 'cc' ? s.cc <= e.cc : e.rule == 'tu' ? !s.tu : e.rule == 'f' ? !s.ro : true;
  /* clients : chaque demande est tirée d'une machine réellement faisable avec ce que tu sais faire */
  const GN = ['Nadia', 'Jules', 'Colette', 'Yanis', 'Bernard', 'Léa', 'Gaston', 'Aïcha', 'Rémi', 'Solène', 'Tonio', 'Mireille', 'Oscar', 'Fatou', 'Denis', 'Lucie', 'Marius', 'Élise', 'Kamel', 'Josiane', 'Hugo', 'Suzanne', 'Ibrahim', 'Clara', 'Étienne', 'Rosa', 'Paul', 'Manon', 'Victor', 'Inaya'], FN = 'Nadia Colette Léa Aïcha Solène Mireille Fatou Lucie Élise Josiane Suzanne Clara Rosa Manon Inaya'.split(' '), FJ = /apprentie|veilleuse|étudiante|infirmière|colporteuse|fille|coursière|bergère|sage-femme|commerçante|marchande|livreuse|collectionneuse|bûcheronne/, NJ = /^(famille|taxi|commune|auto-école)/, who = j => NJ.test(j) ? j.charAt(0).toUpperCase() + j.slice(1) : pick(GN.filter(g => FN.includes(g) == FJ.test(j))) + ', ' + j;
  const AR = [
    { ty: 'velo mob', r: 'plat', load: [0, 8], km: [200, 600], f: 'flat', j: ['apprentie coiffeuse', 'veilleur de nuit', 'étudiante', 'clerc de notaire'], t: ['Je pars au dernier moment, tous les jours. Il me faut de la vitesse, pas des promesses.', 'Dix kilomètres de ligne droite, vent de face. Je ne veux plus voir le bus me doubler.'] },
    { ty: 'velo mob', r: 'cote', load: [8, 24], km: [250, 700], f: 'hill', j: ['infirmière de campagne', 'porteur de pain', 'relieur', 'facteur remplaçant'], t: ['J\'habite en haut, je travaille en bas, et je remonte chargé. Faites le calcul.', 'La dernière est restée en travers de la côte. On m\'a poussé. Plus jamais.'] },
    { ty: 'velo mob moto', r: 'mixte', load: [10, 30], km: [500, 1400], f: 'both', j: ['photographe', 'apiculteur', 'arpenteur', 'colporteuse'], t: ['Je pars la semaine et je dors où ça s\'arrête. Mieux vaut que ça ne s\'arrête pas.', 'Un peu de tout : du plat, des bosses, des sacoches. Et surtout, pas de clé à molette.'] },
    { ty: 'mob moto', r: 'cote', load: [0, 5], km: [60, 160], f: 'hill', j: ['qui court le samedi', 'fille de coureur', 'pilote amateur', 'casse-cou'], t: ['Trois montées, trois chronos. Après, on démonte tout, alors ne la ménagez pas.', 'Je veux que ça grimpe à en perdre mon casque.'] },
    { ty: 'moto', r: 'nationale', load: [20, 60], km: [800, 1800], f: 'flat', j: ['coursière', 'représentant', 'reporter', 'huissier pressé'], t: ['Je traverse trois départements dans la journée. Le temps, c\'est tout ce que je vends.', 'De la nationale, encore de la nationale. Elle doit chanter, pas hurler.'] },
    { ty: 'moto auto', r: 'col', load: [40, 160], km: [500, 1100], f: 'hill', j: ['guide de montagne', 'moniteur de ski', 'gardien de barrage', 'bergère'], t: ['Le col, tous les matins, avec le matériel. La précédente bouillait au troisième lacet.', 'Là-haut il n\'y a personne pour dépanner. Vous voyez ce que je veux dire.'] },
    { ty: 'moto auto', r: 'cote', load: [20, 90], km: [300, 800], f: 'hill', wx: { sn: .75 }, need: 'gom', j: ['médecin de montagne', 'sage-femme', 'cantonnier'], t: ['L\'hiver, les gens tombent malades aussi. Je dois passer dans la neige, chargée ou non.', 'Quand la route est blanche, je suis le seul dehors. Il faut que ça accroche.'] },
    { ty: 'auto', r: 'nationale', load: [120, 260], km: [1200, 2400], f: 'flat', j: ['commerçante', 'famille Petit', 'musicien en tournée', 'marchande de tissus'], t: ['Quatre personnes, des valises jusqu\'au plafond, et la mer au bout. Sans arrêt garage.', 'Je roule deux heures par jour. Elle doit être plus fiable que moi.'] },
    { ty: 'auto', r: 'mixte', load: [250, 460], km: [900, 1600], f: 'hill', req: ['ar', 1, 'Et je charge où, sans benne ?'], j: ['maçon', 'pépiniériste', 'ferrailleur', 'tailleur de pierre'], t: ['Une benne, et de quoi la remplir. La vitesse, c\'est pour les autres.', 'Je charge jusqu\'à ce que ça touche. Prévoyez.'] },
    { ty: 'auto', r: 'plat', load: [60, 180], km: [1800, 3200], f: 'flat', eco: 1, j: ['taxi de nuit', 'commune voisine', 'auto-école', 'livreuse de journaux'], t: ['Je compte chaque litre. Chaque litre.', 'Elle tournera du matin au soir. C\'est la pompe qui décidera si je vous rappelle.'] },
    { ty: 'auto', r: 'col', load: [0, 20], km: [200, 500], f: 'hill', sport: 1, j: ['collectionneuse', 'fils de famille', 'ancien pilote', 'champion local'], t: ['Je veux entendre les gens se retourner avant de me voir passer.', 'Montrez-moi ce que vous savez faire quand personne ne vous demande d\'être raisonnable.'] },
    { ty: 'mob moto auto', r: 'chemin', load: [15, 90], km: [250, 700], f: 'hill', j: ['éleveur', 'garde forestier', 'bûcheronne', 'trufficulteur'], t: ['Chez moi, il n\'y a pas de route. Il y a l\'idée d\'une route.', 'De la boue six mois par an, des ornières le reste du temps.'] },
  ];
  const REF = { velo: [46, 15, 400, 225], mob: [60, 36, 800, 730], moto: [98, 72, 1200, 2050], auto: [104, 66, 1800, 9300] };
  function trial(ty, T, a) { const R = { velo: [49, 49], mob: [49, 125], moto: [150, 480], auto: [450, 1500] }[ty], hill = a.f == 'hill', o = { cc: Math.round(rand(...R)), c: +rand(6.6, 9.2).toFixed(1), r: Math.round(rand(44, 66)) * 100, f: Math.round(rand(3, 8)), g: +({ velo: [11, 18], mob: [8, 13], moto: [5.5, 9.5], auto: [4.4, 8.5] }[ty].map(x => x * (hill ? 1.12 : .9)).reduce((x, y) => rand(x, y))).toFixed(1), n: { velo: 1, mob: 3, moto: 4, auto: 4 }[ty], a: .45, q: 3, sp: 4 + rand(0, 3), ep: 1.9 }; if (ty == 'auto') { o.th = 1.1; if (a.req) o.ar = 1; if (a.r == 'chemin') { o.tw = 1; } } if (T.gom && (a.wx || a.r == 'chemin') && ty != 'velo') o.tr = 2; if (T.soup && Math.random() < .5) o.ds = 1; if (T.act && Math.random() < .4) o.ds = 2; if (T.eau && Math.random() < .3) o.ro = 1; if (a.eco && T.diesel) { o.ca = 1; o.c = 10; } return Sim.full(ty, o); }
  function* client(ty, T, rep) { const A = AR.filter(a => a.ty.split(' ').includes(ty) && (!a.need || T[a.need])); let best = null, a; for (let q = 0; q < 14 && !(best && q > 6); q++) { a = best ? best.a : pick(A); const load = best ? best.load : Math.round(rand(...a.load) * (ty == 'velo' ? .7 : 1)), km = best ? best.km : Math.round(rand(...a.km) / 50) * 50, s = trial(ty, T, a); s.d = Math.max(1, Math.min(10, Sim.hard(s.su, s.nc))); const o = yield* Sim.useG(ty, s, Sim.fresh(), Sim.ROUTE[a.r], load, km * .3, a.wx); yield; if (o.broken || Math.max(...Object.values(o.w)) > .27 || (a.f != 'flat' && o.hill < REF[ty][1] * (a.r == 'chemin' || a.req ? .3 : .55)) || (a.f != 'hill' && o.flat < REF[ty][0] * .72)) continue; const v = a.eco ? -o.conso : a.f == 'flat' ? o.flat : a.f == 'hill' ? o.hill : o.flat + o.hill * 1.4; if (!best || v > best.v) best = { v, a, load, km, o }; } if (!best) return null; a = best.a; const R = REF[ty], c = { ty, gen: 1, n: who(pick(a.j)), t: pick(a.t), route: a.r, load: best.load, km: best.km }; if (a.f != 'hill') c.flat = Math.floor(best.o.flat * .95); if (a.f != 'flat') c.hill = Math.floor(best.o.hill * .93); if (a.wx) c.wx = a.wx; if (a.req) c.req = a.req; if (a.eco) { c.conso = +(best.o.conso * 1.07).toFixed(1); c.flat = Math.floor(best.o.flat * .9); } const d = Math.max((c.flat || 0) / R[0], (c.hill || 0) / R[1]); c.pay = Math.round(R[3] * (.45 + .42 * d + .22 * c.km / R[2] + (a.wx ? .15 : 0) + (a.req ? .1 : 0) + (a.eco ? .12 : 0)) * (1 + Math.min(.35, rep * .0025)) / 5) * 5; return c; }
  const LIV = ['unie', 'bandes', 'deux tons', 'camouflage', 'damier', 'numéro'];
  return { TREE, BR, depth, BIZ, DIV, RN, DX, event, RULE, legal, client, LIV, sr };
})();
if (typeof module !== 'undefined') module.exports = Plus;
