/* Contenu long : recherche, clients à la demande, défis, terrains, championnat. Que des données et des calculs. */
const Plus = (() => {
  const pick = L => L[Math.random() * L.length | 0], rand = (a, b) => a + Math.random() * (b - a);
  /* chaque recherche ouvre un choix, jamais une amélioration gratuite. [branche, nom, savoir, secondes, avant, étape, ce que ça change] */
  const N9 = o => Object.keys(o || {}).length, vuT = (k, S) => !TREE[k][7] || !!S.libre || !!S.tech?.[k] || !!S.piste?.[k];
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
    gpl: ['ene', 'GPL', 65, 140, ['etha'], 3, 'Moitié prix à la pompe et un piston qui reste propre. Une bonbonne à loger, un peu moins de force, des bougies qui souffrent.'],
    hcom: ['ene', 'Hydrogène brûlé', 160, 260, ['gpl', 'inj'], 4, 'Un moteur à pistons qui ne rejette que de la vapeur. Moins puissant, des bouteilles à haute pression, un plein ruineux, et rien pour graisser le haut du cylindre.'],
    elct: ['ene', 'Moteur électrique', 75, 160, [], 3, 'Un rotor à la place des pistons : toute la force dès l\'arrêt. Au début, avec des batteries au plomb, c\'est lourd et ça chauffe.'],
    asyn: ['ene', 'Moteur asynchrone', 50, 120, ['elct'], 3, 'Plus de charbons à changer. Lourd, mais il ne s\'use presque pas.'],
    lith: ['ene', 'Batterie au lithium', 120, 210, ['elct'], 3, 'Quatre fois plus légère que le plomb. Chère, et elle n\'aime ni le gel ni la chaleur.'],
    lfp: ['ene', 'Batterie fer-phosphate', 100, 190, ['lith'], 3, 'Elle vit deux fois plus longtemps que le lithium. Plus lourde, et l\'hiver la coupe en deux.'],
    aima: ['ene', 'Aimants permanents', 130, 220, ['asyn'], 4, 'Petit, vif, très efficace. Les aimants perdent leur force quand il fait trop chaud.'],
    plch: ['ene', 'Châssis plancher', 150, 250, ['lith'], 4, 'La batterie devient le fond de la voiture : une autre structure, basse et rigide. Un châssis lourd, et une batterie bien plus chère à remplacer.'],
    axia: ['ene', 'Flux axial', 210, 300, ['aima'], 4, 'Un moteur en galette : un couple énorme pour presque aucun poids. Il plafonne tôt.', ['Fais rouler un véhicule électrique sans aucune vitesse à passer.', S => (S.st?.elr || 0) > 0]],
    soli: ['ene', 'Batterie solide', 260, 330, ['lfp', 'plch'], 4, 'La plus légère et la plus vive, le froid ne lui fait rien. Un prix de bijou.', ['Use une batterie jusqu\'à la moitié pour comprendre ce qui la fatigue.', S => (S.st?.batu || 0) > 0]],
    pile: ['ene', 'Pile à hydrogène', 240, 320, ['hcom', 'aima'], 4, 'Une pile fabrique le courant en route. Autonomie énorme, moteur électrique, prix énorme, et elle s\'encrasse.'],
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
    sola: ['usi', 'Énergie solaire', 75, 160, [], 3, 'Un champ de panneaux à construire dehors, sur ton terrain. Tous tes ateliers partagent le courant. La nuit et la pluie coupent tout.'],
    robo: ['usi', 'Robots', 190, 280, ['vite', 'sola'], 3, 'Remplacent des ouvriers sans salaire. Ils prennent de l\'énergie et fatiguent les machines.'],
    appr: ['ate', 'Un apprenti', 40, 100, [], 1, 'Il monte tes moteurs à ta place dès qu\'ils sont fabriqués.'],
    nego: ['ate', 'Négociation', 50, 120, [], 2, 'Tu peux tenter de faire monter le prix d\'une commande. Le client peut aussi partir.'],
    deux2: ['ate', 'Deuxième planche à dessin', 120, 200, ['appr'], 3, 'Les recherches avancent moitié plus vite.'],
    pres: ['mot', 'Graissage sous pression', 30, 90, [], 2, 'Une pompe pousse l\'huile jusqu\'aux paliers. Tout dure plus longtemps, elle mange un peu de force.'],
    huil: ['mot', 'Radiateur d\'huile', 50, 120, ['pres'], 2, 'L\'huile refroidit dehors. Précieux dans les cols, pénible les matins d\'hiver.'],
    synt: ['mot', 'Huile de synthèse', 110, 200, ['huil'], 3, 'Glisse mieux, protège mieux, coûte cher. Le moteur évacue un peu moins sa chaleur.', ['Casse deux pièces différentes, puis regarde l\'huile de près.', S => N9(S.brk) > 1]],
    vvt: ['mot', 'Calage variable', 100, 190, ['act'], 3, 'L\'arbre à cames se décale en roulant : la plage utile s\'élargit.'],
    lev: ['mot', 'Levée variable', 190, 280, ['vvt', 'dact'], 4, 'Deux moteurs en un : calme en bas, enragé en haut. La distribution en souffre.'],
    comp: ['ali', 'Compresseur', 90, 170, [], 3, 'Un souffleur à courroie. Aucune attente, mais il prend de la force en permanence. Il faut l\'atelier de suralimentation.'],
    ech: ['ali', 'Échangeur à air', 75, 150, ['comp'], 3, 'Refroidit l\'air comprimé : tu peux souffler plus fort sans cliqueter.'],
    ech2: ['ali', 'Échangeur à eau', 130, 210, ['ech', 'eau'], 4, 'Plus petit, plus efficace, et il charge le radiateur.'],
    geo: ['ali', 'Géométrie variable', 160, 250, ['comp'], 4, 'Un turbo qui souffle presque dès le ralenti. Fragile à la chaleur.'],
    bit: ['ali', 'Double turbo', 210, 300, ['geo', 'ech'], 4, 'Deux turbos. Beaucoup de force, beaucoup de chaleur.', ['Fabrique un moteur qui monte à 7 000 tours.', S => (S.book || []).some(b => b.set?.r >= 7000)]],
    cart: ['ali', 'Calculateur', 110, 200, ['inj'], 3, 'Une petite boîte qui corrige le mélange à chaque tour.'],
    stop: ['ali', 'Coupure à l\'arrêt', 80, 160, ['cart'], 3, 'Le moteur s\'éteint quand tu t\'arrêtes. Moins de carburant, plus de bougies.'],
    cyld: ['ali', 'Arrêt de cylindres', 150, 240, ['cart'], 4, 'Un huit cylindres qui roule sur quatre. Sobre, et moins doux.'],
    cata: ['ali', 'Pot catalytique', 70, 150, ['inj'], 3, 'Les acheteurs le demandent. Le moteur respire un peu moins.'],
    etit: ['ali', 'Échappement en titane', 180, 260, ['tita'], 4, 'Deux fois plus léger que l\'acier. Très cher.'],
    nos: ['ali', 'Protoxyde', 120, 200, [], 2, 'Une bouteille et un bouton. Neuf secondes par sortie, et la mécanique s\'en souvient.', ['Gagne trois courses : un adversaire finira par parler.', S => Object.values(S.wins || {}).reduce((a, b) => a + b, 0) > 2]],
    nitr: ['mat', 'Nitruration', 45, 110, [], 2, 'Le vilebrequin chauffé dans l\'ammoniac durcit en surface.'],
    chro: ['mat', 'Chrome dur', 70, 150, ['nitr'], 2, 'Un piston qui ne s\'use presque plus, tant qu\'il ne cliquette pas.'],
    cera: ['mat', 'Barrière céramique', 120, 210, ['chro'], 3, 'Le piston renvoie la chaleur au lieu de la garder.'],
    dlc: ['mat', 'Carbone noir', 220, 300, ['cera'], 4, 'Une peau plus dure que l\'acier et plus glissante que l\'huile.', ['Répare douze véhicules de clients.', S => (S.st?.repa || 0) > 11]],
    jalu: ['mat', 'Jantes en aluminium', 50, 120, [], 3, 'Moins de poids dans les roues, donc partout.'],
    jmag: ['mat', 'Jantes en magnésium', 130, 210, ['jalu', 'magn'], 4, 'Encore plus légères, et cassantes.'],
    jcar: ['mat', 'Jantes en carbone', 230, 320, ['jmag', 'ccer'], 4, 'Le sommet. Une seule bordure suffit à les tuer.'],
    ind: ['cha', 'Roues indépendantes', 80, 160, [], 3, 'Chaque roue suit sa bosse. Meilleure tenue, plus d\'articulations à surveiller.'],
    pneu: ['cha', 'Coussins d\'air', 120, 210, ['ind'], 4, 'La voiture garde sa hauteur, vide ou chargée.'],
    pilo: ['cha', 'Suspension pilotée', 200, 290, ['pneu', 'cart'], 4, 'L\'amortisseur se règle tout seul en roulant.'],
    lsd: ['cha', 'Autobloquant', 90, 180, [], 4, 'Les deux roues tirent ensemble. Les pneus frottent dans les virages serrés.'],
    tvec: ['cha', 'Différentiel piloté', 210, 300, ['lsd', 'asr'], 4, 'La force va à la roue qui accroche.', ['Conduis 150 km toi-même.', S => (S.st?.km || 0) >= 150]],
    abs: ['cha', 'Antiblocage', 90, 180, ['vent'], 3, 'Freiner fort sous la pluie sans bloquer. Sur la terre, c\'est l\'inverse.'],
    asr: ['cha', 'Antipatinage', 130, 210, ['abs'], 3, 'La roue ne patine plus au démarrage. Le moteur est un peu bridé.'],
    esp: ['cha', 'Correcteur de trajectoire', 220, 300, ['asr', 'pilo'], 4, 'Il rattrape la voiture avant toi. Lourd, et sans surprise.'],
    halo: ['car', 'Phares halogènes', 25, 70, [], 2, 'Deux fois plus de lumière la nuit.'],
    xen: ['car', 'Phares au xénon', 80, 160, ['halo'], 3, 'Blanc, puissant, très loin devant.'],
    led: ['car', 'Phares à diodes', 140, 220, ['xen'], 4, 'Toute la largeur de la route, sans courant ou presque.'],
    pmet: ['car', 'Peinture métallisée', 35, 90, ['liv'], 2, 'Des paillettes sous le vernis.'],
    pmat: ['car', 'Peinture mate', 45, 110, ['pmet'], 2, 'Aucun reflet, et chaque éclaboussure se voit.'],
    pnac: ['car', 'Peinture nacrée', 110, 200, ['pmet'], 3, 'La teinte change selon l\'angle.'],
    pchr: ['car', 'Chrome intégral', 200, 280, ['pnac', 'chro'], 4, 'Une caisse miroir. Personne ne la rate.', ['Quelque chose brille à la casse. Va voir sur place.', S => !!S.vis?.casse]],
    souf: ['car', 'Soufflerie', 70, 150, [], 4, 'Quand tu dessines la silhouette, tu vois l\'air passer dessus, et où il se décolle.', ['Le meunier connaît le vent. Passe au moulin.', S => !!S.vis?.moulin]],
    maint: ['usi', 'Entretien préventif', 60, 140, [], 3, 'Deux pannes sur trois disparaissent. Les machines tournent 5 % moins vite.'],
    opti: ['usi', 'Contrôle par caméra', 110, 200, ['maint'], 3, 'Presque moitié moins de pièces ratées. Chaque machine prend plus de courant.'],
    moul: ['usi', 'Moules doubles', 95, 180, ['rep'], 3, 'La fonderie et la presse sortent souvent deux pièces d\'un coup, avec un peu plus de défauts.'],
    recy: ['usi', 'Four à chutes', 85, 170, [], 3, 'Les chutes repartent au four : matière 10 % moins chère, qualité un peu moins sûre.'],
    batt: ['usi', 'Batteries d\'atelier', 120, 210, ['sola'], 3, 'Le solaire tient la nuit. Le jour, une partie du courant sert à les remplir.'],
    diag: ['ate', 'Valise de diagnostic', 65, 150, [], 3, 'Elle se branche sur le banc d\'endurance. Après les 500 km, le rapport ajoute la durée de vie de chaque pièce et les réglages qui la prolongent, avec ce qu\'ils coûtent.'],
    pneum: ['ate', 'Outils pneumatiques', 45, 110, [], 2, 'Tes mécaniciens travaillent un tiers plus vite. Le compresseur prend place dans le garage.'],
    fich: ['ate', 'Fichier clients', 55, 130, ['nego'], 2, 'Une commande et une réparation de plus en attente.'],
    cours: ['ate', 'Cours du soir', 80, 170, ['appr'], 3, 'Tes mécaniciens apprennent deux fois plus vite. Leur salaire suit : 15 % de plus.'],
    retro: ['ate', 'Rétro-ingénierie', 90, 180, [], 3, 'Chaque occasion démontée t\'apprend à coup sûr une pièce inconnue, si elle en cache une.', ['Achète une occasion et regarde comment elle est faite.', S => (S.park || []).some(p => p.frame.occ) || !!S.frame?.occ]],
  };
  for (const k of 'gpl hcom elct asyn lith lfp aima plch axia soli pile pres huil synt vvt lev comp ech ech2 geo bit cart stop cyld cata etit nos nitr chro cera dlc jalu jmag jcar ind pneu pilo lsd tvec abs asr esp halo xen led pmet pmat pnac pchr souf maint opti moul recy batt diag pneum fich cours retro'.split(' ')) { TREE[k][2] = Math.round(TREE[k][2] * .7); TREE[k][3] = Math.round(TREE[k][3] * .7); }
  for (const k of ['av', 'inj', 'diesel', 'etha']) TREE[k][0] = 'ali'; for (const k of ['gom', 'vent', 'ccer']) TREE[k][0] = 'cha';
  for (const k in TREE) { if (TREE[k][0] == 'usi') TREE[k][5] = 1; if (TREE[k][2] > 30) TREE[k][2] = Math.round(TREE[k][2] * 2.1 / 5) * 5; TREE[k][3] = Math.round(TREE[k][3] * (TREE[k][3] > 60 ? 3 : 1)); }
  const BR = { mot: 'Moteur', ali: 'Air et feu', ene: 'Énergies', mat: 'Pièces', cha: 'Châssis', car: 'Carrosserie', usi: 'Usine', ate: 'Atelier' };
  /* rangs : profondeur dans l'arbre */
  const depth = id => 1 + Math.max(0, ...TREE[id][4].map(depth));
  /* terrains à acheter une fois le lieu visité */
  const BIZ = {
    casse: ['La casse', 11000, 'Pièces de rechange à moitié prix, et tes épaves valent plus.'], moulin: ['Le moulin', 16000, 'Sa roue fournit six unités d\'énergie à l\'usine, jour et nuit.'], refuge: ['Le refuge du col', 23500, 'Tu y loues des machines : un revenu qui suit ta réputation, pendant que tu joues.'],
    marche: ['L\'étal du marché', 29000, 'Une vitrine permanente : la demande pour ta série remonte 60 % plus vite.'], gare: ['Le quai de la gare', 36000, 'La matière arrive par le train : tout coûte 18 % de moins.'], carriere: ['La carrière', 49500, 'Minerai, charbon et bauxite à moitié prix pour tes fourneaux.'], ferme: ['La ferme', 19000, 'Du carburant maison : les livraisons et les essais rapportent un quart de plus.'],
  };
  const DIV = ['Amateur', 'Régionale', 'Nationale', 'Élite'], RN = Sim.TT({ velo: ['Marcel', 'Odile', 'P\'tit Jean'], mob: ['Nico', 'Les Couty', 'Mlle Arnaud'], moto: ['Borel', 'Fournier', 'La Panthère'], auto: ['Delmas', 'Écurie Roche', 'Vauzelle Sport'] }, '1');
  const DX = [{}, { ds: 1, av: 6 }, { ds: 2, av: 6, bi: 1, al: 1 }, { ds: 3, av: 7, bi: 2, al: 1, tu: 0 }];
  const sr = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
  /* une manche : piste, tours, météo et règlement, tirés de la saison */
  function event(ty, c) { const k = Object.keys(Sim.TYPES).indexOf(ty) * 1000 + c.sais * 10 + c.ev, a = sr(k), b = sr(k + .3), d = sr(k + .6), big = ty == 'moto' || Sim.car(ty), L9 = ty == 'velo' ? ['village', 'bois'] : big ? ['col', 'bois', 'plaine', 'village', 'corniche'] : ['village', 'bois', 'corniche'], tr = L9[(c.ev + c.sais) % L9.length], wx = a < .42 ? 'sec' : a < .64 ? 'pluie' : a < .82 ? 'nuit' : 'neige', CC = { mob: 90, moto: 300, auto: 900 }[ty] ?? (x => { const p = x > 2000 ? 500 : x > 600 ? 100 : x > 150 ? 20 : 10; return Math.round(x * 1.4 / p) * p; })(Sim.TYPES[ty].def.cc), rule = b < .45 || ty == 'velo' ? null : b < .7 ? 'cc' : b < .85 ? 'tu' : 'f'; return { tr, laps: tr == 'village' || tr == 'bois' && big ? 1 + (d > .5) : 1, wx, rule: rule == 'tu' && !big ? 'cc' : rule, cc: CC }; }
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
    { ty: 'trip', r: 'plat', load: [40, 100], km: [300, 900], f: 'flat', j: ['glacier ambulant', 'fleuriste', 'marchand de journaux'], t: ['Je fais les places et les sorties d\'école. Il me faut de la caisse, et que ça roule rond.', 'Le vélo ne suffit plus, la camionnette coûte trop cher. Entre les deux, il y a vous.'] },
    { ty: 'trip', r: 'mixte', load: [30, 70], km: [300, 700], f: 'hill', req: ['eq', 3, 'Et mon café, je le sers où ?'], j: ['torréfacteur', 'patronne de café'], t: ['Un comptoir à café qui vient à vous. Avec un toit, sinon je sers de l\'eau de pluie.'] },
    { ty: 'scoot', r: 'ville', load: [0, 20], km: [500, 1400], f: 'flat', j: ['architecte', 'étudiante', 'coiffeur', 'journaliste'], t: ['Je me gare partout et j\'arrive sans pli à la veste. C\'est tout ce que je demande.', 'Rapide entre deux feux, et joli devant la terrasse.'] },
    { ty: 'scoot', r: 'cote', load: [20, 55], km: [400, 1000], f: 'hill', req: ['eq', 2, 'Sans coffre, je mets les colis sur la tête ?'], j: ['livreuse', 'coursier'], t: ['Des colis toute la journée dans la vieille ville, qui n\'est faite que de montées.'] },
    { ty: 'side', r: 'mixte', load: [60, 130], km: [500, 1300], f: 'both', j: ['couple de retraités', 'photographe', 'vétérinaire'], t: ['Mon chien refuse de monter derrière. Lui, il veut un panier.', 'À deux, sans se crier dans l\'oreille, et sur toutes les routes.'] },
    { ty: 'side', r: 'col', load: [60, 90], km: [100, 300], f: 'hill', req: ['eq', 3, 'Mon passager doit pouvoir se pencher !'], j: ['pilote amateur', 'casse-cou'], t: ['Mon passager pèse soixante-dix kilos et n\'a peur de rien. Faites une machine pour nous deux.'] },
    { ty: 'tond', r: 'chemin', load: [0, 30], km: [80, 250], f: 'hill', j: ['jardinier du château', 'gardien de stade', 'retraité pressé'], t: ['Trois hectares en pente. À pied, j\'y suis encore dimanche.', 'Le voisin finit avant moi. Ça ne peut pas durer.'] },
    { ty: 'tond', r: 'plat', load: [0, 5], km: [60, 160], f: 'flat', req: ['eq', 3, 'Avec des lames dessous, le règlement refuse.'], j: ['champion local', 'casse-cou'], t: ['Course de tondeuses, le quinze août. Ne riez pas, il y a un trophée.'] },
    { ty: 'quad', r: 'chemin', load: [20, 70], km: [200, 600], f: 'hill', j: ['éleveur', 'garde forestier', 'vigneron'], t: ['Je fais le tour des clôtures avant le jour, dans la boue, avec les outils.', 'Il doit passer là où le tracteur s\'enfonce.'] },
    { ty: 'quad', r: 'mixte', load: [10, 40], km: [200, 500], f: 'hill', wx: { sn: .75 }, need: 'gom', req: ['eq', 2, 'Et la neige, je la pousse avec les mains ?'], j: ['cantonnier', 'gardien de refuge'], t: ['L\'hiver, je dégage la route du refuge. Avec une lame, et sans rester planté.'] },
    { ty: 'bug', r: 'chemin', load: [0, 40], km: [120, 400], f: 'hill', j: ['pilote amateur', 'loueuse de la plage', 'casse-cou'], t: ['Du sable, des bosses, et personne pour me dire de ralentir.', 'Je veux voir les ressorts travailler.'] },
    { ty: 'util', r: 'mixte', load: [250, 600], km: [1200, 2600], f: 'both', j: ['plombier', 'électricien', 'boulangère', 'menuisier'], t: ['Mon atelier tient dedans. Il doit démarrer tous les matins, chargé.', 'Des tournées, des rampes, des trottoirs. La routine.'] },
    { ty: 'util', r: 'nationale', load: [180, 360], km: [1600, 3000], f: 'flat', req: ['eq', 3, 'Et on dort où ?'], j: ['famille Petit', 'surfeuse', 'jeune retraité'], t: ['On part six mois, sans hôtel. Un lit, un réchaud, et la mer au bout.'] },
    { ty: 'trac', r: 'chemin', load: [300, 800], km: [500, 1400], f: 'hill', j: ['céréalier', 'maraîchère', 'éleveur'], t: ['Il ne va jamais vite et il ne s\'arrête jamais. C\'est ça, un bon tracteur.', 'La parcelle du haut, personne ne veut y monter. Moi, j\'y sème.'] },
    { ty: 'trac', r: 'cote', load: [200, 600], km: [600, 1500], f: 'hill', req: ['eq', 2, 'Sans chargeur, je lève les bottes comment ?'], j: ['entrepreneur', 'éleveuse'], t: ['Des bottes de foin à empiler tout l\'été, et le fumier tout l\'hiver.'] },
    { ty: 'cam', r: 'nationale', load: [1500, 3400], km: [1400, 2800], f: 'flat', j: ['transporteur', 'grossiste', 'déménageur'], t: ['Quatre livraisons par jour. Arrêté, il me coûte plus cher qu\'en route.', 'Du lourd, loin, souvent. Et que le chauffeur entende sa radio.'] },
    { ty: 'cam', r: 'cote', load: [1800, 3400], km: [1000, 2200], f: 'hill', req: ['eq', 1, 'Je vide trois tonnes à la pelle, peut-être ?'], j: ['terrassier', 'carrier'], t: ['Du gravier, du haut de la carrière jusqu\'en bas, et on remonte à vide. Enfin, presque.'] },
    { ty: 'bus', r: 'ville', load: [1000, 2200], km: [1400, 2800], f: 'flat', j: ['régie des transports', 'commune voisine'], t: ['Un arrêt toutes les trois minutes, seize heures par jour. Les gens ont des montres.'] },
    { ty: 'bus', r: 'col', load: [900, 1800], km: [1200, 2400], f: 'hill', req: ['eq', 1, 'Et les valises, sur les genoux ?'], j: ['agence de voyages', 'club de ski'], t: ['Quarante touristes et leurs valises, jusqu\'en haut du col. Sans fumée dans la vitre arrière.'] },
    { ty: 'camp', r: 'nationale', load: [200, 700], km: [900, 2600], f: 'flat', j: ['couple de retraités', 'famille nombreuse', 'photographe'], t: ['Trois mois devant nous, et personne ne nous attend nulle part.', 'Cinq à bord, le chien, et une nationale jusqu\'à la mer.'] },
    { ty: 'camp', r: 'col', load: [200, 600], km: [700, 2000], f: 'hill', req: ['eq', 3, 'Avec ces petites roues ? Je vais plus loin que la route.'], j: ['géologue', 'grimpeuse'], t: ['Dormir au pied des parois, et repartir sans personne pour me pousser.'] },
    { ty: 'camp', r: 'mixte', load: [300, 800], km: [900, 2200], f: 'flat', req: ['eq', 2, 'Et les vélos, je les mets où ?'], j: ['loueur de vacances', 'club de cyclistes'], t: ['Les vélos derrière, la table dehors. Le reste, je m\'en arrange.'] },
    { ty: 'semi', r: 'nationale', load: [6000, 12000], km: [2600, 6000], f: 'flat', j: ['transporteur international', 'papeterie'], t: ['Mille kilomètres par nuit. À l\'arrêt, elle me coûte plus cher que mon loyer.', 'Vingt palettes, cinq pays, un chauffeur qui aime dormir bien.'] },
    { ty: 'semi', r: 'cote', load: [5000, 11000], km: [2000, 4500], f: 'hill', req: ['eq', 1, 'Des fraises, au soleil, sous une bâche ?'], j: ['centrale de primeurs', 'laiterie'], t: ['Du froid de la vallée jusqu\'à la ville, par le col, avant six heures.'] },
    { ty: 'semi', r: 'nationale', load: [3500, 8000], km: [2000, 4800], f: 'flat', req: ['eq', 3, 'Mes voitures ne vont pas y aller par la route, tout de même.'], j: ['concessionnaire', 'écurie de course'], t: ['Des voitures neuves, sans une rayure, chez douze concessionnaires.'] },
    { ty: 'sup', r: 'nationale', load: [0, 20], km: [250, 700], f: 'flat', sport: 1, j: ['héritier', 'chirurgienne', 'joueur de tennis'], t: ['Je ne regarde pas le prix. Je regarde si on se retourne.', 'Mon associé a la sienne. La vôtre doit être devant.'] },
    { ty: 'sup', r: 'col', load: [0, 10], km: [150, 450], f: 'hill', sport: 1, j: ['collectionneuse', 'ancien pilote'], t: ['Quatorze lacets avant le petit déjeuner. Donnez-moi envie de me lever.'] },
    { ty: 'mono', r: 'col', load: [0, 0], km: [60, 160], f: 'hill', sport: 1, j: ['écurie privée', 'pilote pressée'], t: ['Une saison de courses de côte. Après chaque montée, on ouvre tout. Alors poussez.'] },
    { ty: 'mono', r: 'nationale', load: [0, 0], km: [60, 150], f: 'flat', sport: 1, j: ['écurie privée', 'ingénieur anglais'], t: ['La ligne droite fait un kilomètre. Je veux arriver au bout le premier.'] },
    { ty: 'mob moto auto', r: 'chemin', load: [15, 90], km: [250, 700], f: 'hill', j: ['éleveur', 'garde forestier', 'bûcheronne', 'trufficulteur'], t: ['Chez moi, il n\'y a pas de route. Il y a l\'idée d\'une route.', 'De la boue six mois par an, des ornières le reste du temps.'] },
  ];
  const REF = Sim.TT({ velo: [46, 15, 400, 225], mob: [60, 36, 800, 730], moto: [98, 72, 1200, 2050], auto: [104, 66, 1800, 9300] }, 'vhkp');
  function trial(ty, T, a) { const R = Sim.tt({ velo: [49, 49], mob: [49, 125], moto: [150, 480], auto: [450, 1500] }, ty, 'qq'), hill = a.f == 'hill', o = { cc: Math.round(rand(...R)), c: +rand(6.6, 9.2).toFixed(1), r: Math.round(rand(44, 66)) * 100, f: Math.round(rand(3, 8)), g: +(Sim.tt({ velo: [11, 18], mob: [8, 13], moto: [5.5, 9.5], auto: [4.4, 8.5] }, ty, 'gg').map(x => x * (hill ? 1.12 : .9)).reduce((x, y) => rand(x, y))).toFixed(1), n: Sim.tt({ velo: 1, mob: 3, moto: 4, auto: 4 }, ty, '1'), a: .45, q: 3, sp: 4 + rand(0, 3), ep: 1.9 }; if (Sim.TYPES[ty].b) { const d = Sim.TYPES[ty].def; o.r = Math.round(d.r * rand(.88, 1.15) / 50) * 50; o.n = d.n; o.e = d.e; o.cy = d.cy || 1; o.cf = d.cf || 0; o.sp = d.sp || 4; o.ep = d.ep || 1.9; o.tr = d.tr ?? 1; if (d.ds) o.ds = Math.min(d.ds, T.dact ? 3 : T.act ? 2 : T.soup ? 1 : 0); o.c = +(d.c * rand(.94, 1.08)).toFixed(1); } if (a.req) o[a.req[0]] = a.req[1]; if (Sim.car(ty)) { if (!Sim.TYPES[ty].b) { o.th = 1.1; if (a.r == 'chemin') o.tw = 1; } } if (T.gom && (a.wx || a.r == 'chemin') && ty != 'velo') o.tr = 2; if (T.soup && Math.random() < .5) o.ds = 1; if (T.act && Math.random() < .4) o.ds = 2; if (T.eau && Math.random() < .3) o.ro = 1; if (a.eco && T.diesel) { o.ca = 1; o.c = 10; } return Sim.full(ty, o); }
  function* client(ty, T, rep) { const A = AR.filter(a => a.ty.split(' ').includes(ty) && (!a.need || T[a.need])); let best = null, a; for (let q = 0; q < 14 && !(best && q > 6); q++) { a = best ? best.a : pick(A); const load = best ? best.load : Math.round(rand(...a.load) * (ty == 'velo' ? .7 : 1)), km = best ? best.km : Math.round(rand(...a.km) / 50) * 50, s = trial(ty, T, a); s.d = Math.max(1, Math.min(10, Sim.hard(s.su, s.nc))); const o = yield* Sim.useG(ty, s, Sim.fresh(), Sim.ROUTE[a.r], load, km * .3, a.wx); yield; if (o.broken || Math.max(...Object.values(o.w)) > .27 || (a.f != 'flat' && o.hill < REF[ty][1] * (Sim.TYPES[ty].b ? a.r == 'chemin' ? .05 : .3 : a.r == 'chemin' || a.req ? .3 : .55)) || (a.f != 'hill' && o.flat < REF[ty][0] * (Sim.TYPES[ty].b ? .5 : .72))) continue; const v = a.eco ? -o.conso : a.f == 'flat' ? o.flat : a.f == 'hill' ? o.hill : o.flat + o.hill * 1.4; if (!best || v > best.v) best = { v, a, load, km, o }; } if (!best) return null; a = best.a; const R = REF[ty], c = { ty, gen: 1, n: who(pick(a.j)), t: pick(a.t), route: a.r, load: best.load, km: best.km }; if (a.f != 'hill') c.flat = Math.floor(best.o.flat * .95); if (a.f != 'flat') c.hill = Math.floor(best.o.hill * .93); if (a.wx) c.wx = a.wx; if (a.req) c.req = a.req; if (a.eco) { c.conso = +(best.o.conso * 1.07).toFixed(1); c.flat = Math.floor(best.o.flat * .9); } const d = Math.max((c.flat || 0) / R[0], (c.hill || 0) / R[1]); c.pay = Math.round(R[3] * (.45 + .42 * d + .22 * c.km / R[2] + (a.wx ? .15 : 0) + (a.req ? .1 : 0) + (a.eco ? .12 : 0)) * (1 + Math.min(.35, rep * .0025)) / 5) * 5; return c; }
  const LIV = ['Unie', 'Bandes', 'Deux tons', 'Camouflage', 'Damier', 'Numéro', 'Flammes', 'Dégradé', 'Éclair', 'Liserés', 'Rallye'];
  return { vuT, TREE, BR, depth, BIZ, DIV, RN, DX, event, RULE, legal, client, LIV, sr };
})();
if (typeof module !== 'undefined') module.exports = Plus;
