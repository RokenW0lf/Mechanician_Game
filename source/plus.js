/* Contenu long : recherche, clients à la demande, défis, terrains, championnat. Que des données et des calculs. */
const Plus = (() => {
  const pick = (L) => L[(Math.random() * L.length) | 0],
    rand = (a, b) => a + Math.random() * (b - a);
  /* chaque recherche ouvre un choix, jamais une amélioration gratuite. [branche, nom, savoir, secondes, avant, étape, ce que ça change] */
  const N9 = (o) => Object.keys(o || {}).length,
    vuT = (k, S) => !TREE[k][7] || !!S.libre || !!S.tech?.[k] || !!S.piste?.[k];
  const TREE = {
    av: [
      'mot',
      "Avance à l'allumage",
      12,
      40,
      [],
      1,
      "Tu règles le moment de l'étincelle. Plus d'avance : plus de force, et le cliquetis plus près.",
    ],
    deux: [
      'mot',
      'Deux temps',
      24,
      70,
      ['av'],
      1,
      "Un moteur sans soupape, léger et nerveux. Il boit, il fume, il s'use vite, et ne pousse que dans une plage étroite.",
    ],
    rota: [
      'mot',
      'Moteur rotatif',
      70,
      170,
      ['deux'],
      2,
      "Un triangle qui tourne dans un huit. Presque aucune vibration, minuscule, assoiffé, et ses arêtes s'usent.",
    ],
    wtr: ['mot', 'Moteurs en W', 130, 220, ['vee'], 3, 'Trois rangées en éventail. Court et doux, difficile à refroidir.'],
    soup: ['mot', 'Culbuteurs', 32, 90, [], 2, 'Les soupapes passent au-dessus du piston. Respire mieux en haut, un peu plus lourd.'],
    act: [
      'mot',
      'Arbre à cames en tête',
      75,
      150,
      ['soup'],
      2,
      "Encore plus d'air à haut régime, moins de force en bas. La distribution fatigue plus.",
    ],
    dact: ['mot', 'Double arbre à cames', 150, 240, ['act'], 3, 'Le plus puissant en haut, le plus creux en bas. Lourd, et il use sa chaîne.'],
    alur: [
      'fro',
      'Radiateurs en aluminium',
      55,
      130,
      ['eau'],
      2,
      'Légers, ou à double passage pour les cols. Et une pompe à gros débit pour les nourrir.',
    ],
    liqu: [
      'fro',
      'Liquides de refroidissement',
      45,
      110,
      ['eau'],
      2,
      "Antigel, haute pression, ou un liquide sans eau qui ne bout jamais. Aucun ne porte la chaleur aussi bien que l'eau claire.",
    ],
    turs: [
      'fro',
      'Soufflante',
      50,
      120,
      [],
      2,
      "Une turbine, une brume d'eau ou des conduits : de l'air sur le moteur même quand on roule au pas. Ça prend de la force ou de la place.",
    ],
    jets: [
      'fro',
      "Jets d'huile",
      60,
      130,
      ['pres'],
      2,
      "L'huile arrose le dessous des pistons. Ils durent bien plus longtemps, la pompe force un peu.",
    ],
    vtel: [
      'fro',
      'Ventilation pilotée',
      85,
      170,
      ['alur', 'turs'],
      3,
      "Des hélices qui ne tournent qu'au besoin et des volets qui se ferment à froid. Du courant et du poids.",
    ],
    bcir: [
      'fro',
      'Circuits séparés',
      120,
      210,
      ['alur', 'liqu'],
      3,
      'La culasse a son eau froide, le bloc son eau chaude. La pompe électrique attend que le moteur soit chaud.',
    ],
    sodi: [
      'fro',
      'Soupapes au sodium',
      130,
      220,
      ['jets'],
      3,
      'Du métal fondu dans la queue des soupapes. On comprime plus sans cliqueter, elles sont fragiles.',
    ],
    vapo: [
      'fro',
      'Refroidissement par évaporation',
      150,
      240,
      ['bcir'],
      4,
      "L'eau bout exprès, la vapeur emporte la chaleur. Un moteur sobre et chaud, qui cliquette plus tôt.",
    ],
    calo: [
      'fro',
      'Caloducs et nanofluides',
      210,
      300,
      ['bcir', 'sodi'],
      4,
      "Des tubes scellés et des poudres dans l'eau. La chaleur s'en va comme jamais, et l'argent aussi.",
      ["Pousse un moteur jusqu'à la surchauffe pour comprendre où la chaleur se bloque.", (S) => (S.st?.chau || 0) > 0],
    ],
    eau: [
      'fro',
      'Refroidissement par eau',
      60,
      140,
      [],
      2,
      'Température stable en côte, mais radiateur, pompe et poids. Démarre froid plus longtemps.',
    ],
    inj: ['mot', 'Injection', 95, 180, ['av'], 3, "Sobre, démarre bien à froid, un peu plus large. Plus lourde et plus chère qu'un carburateur."],
    vee: [
      'mot',
      'Moteurs en V',
      60,
      150,
      ['cyl2'],
      2,
      'Deux rangées de cylindres inclinées. Plus court et plus doux, mais plus lourd, et la rangée arrière chauffe.',
    ],
    plat: [
      'mot',
      'Moteurs à plat',
      130,
      220,
      ['vee'],
      3,
      'Cylindres couchés : très doux, bien refroidis, centre de gravité bas. Le plus lourd des trois.',
    ],
    diesel: [
      'mot',
      'Diesel',
      90,
      180,
      ['soup'],
      3,
      'Moitié moins de carburant et beaucoup de durée. Lourd, lent à monter, et il lui faut de la compression.',
    ],
    etha: ['mot', 'Éthanol', 85, 160, ['diesel'], 3, 'Supporte une forte compression sans cliqueter. Consomme beaucoup, démarre mal à froid.'],
    gpl: [
      'ene',
      'GPL',
      65,
      140,
      ['etha'],
      3,
      'Moitié prix à la pompe et un piston qui reste propre. Une bonbonne à loger, un peu moins de force, des bougies qui souffrent.',
    ],
    hcom: [
      'ene',
      'Hydrogène brûlé',
      160,
      260,
      ['gpl', 'inj'],
      4,
      'Un moteur à pistons qui ne rejette que de la vapeur. Moins puissant, des bouteilles à haute pression, un plein ruineux, et rien pour graisser le haut du cylindre.',
    ],
    elct: [
      'ene',
      'Moteur électrique',
      75,
      160,
      [],
      3,
      "Un rotor à la place des pistons : toute la force dès l'arrêt. Au début, avec des batteries au plomb, c'est lourd et ça chauffe.",
    ],
    asyn: ['ene', 'Moteur asynchrone', 50, 120, ['elct'], 3, "Plus de charbons à changer. Lourd, mais il ne s'use presque pas."],
    lith: [
      'ene',
      'Batterie au lithium',
      120,
      210,
      ['elct'],
      3,
      "Quatre fois plus légère que le plomb. Chère, et elle n'aime ni le gel ni la chaleur.",
    ],
    lfp: [
      'ene',
      'Batterie fer-phosphate',
      100,
      190,
      ['lith'],
      3,
      "Elle vit deux fois plus longtemps que le lithium. Plus lourde, et l'hiver la coupe en deux.",
    ],
    epin: [
      'ene',
      'Bobinages de course',
      60,
      130,
      ['elct'],
      3,
      "Des barres carrées pour la force, ou des brins torsadés pour la vitesse. Chacun est mauvais là où l'autre est bon.",
    ],
    gbat: [
      'ene',
      'Soins de la batterie',
      70,
      140,
      ['elct'],
      3,
      "Égaliser les cellules, les chauffer l'hiver ou les refroidir à l'eau. Une seule place, il faut choisir.",
    ],
    hten: [
      'ene',
      'Haute tension',
      90,
      180,
      ['lith'],
      3,
      "400 puis 800 volts : des câbles fins et une batterie qui donne plus fort. L'isolant du moteur vieillit.",
    ],
    redu: [
      'ene',
      'Réducteurs',
      85,
      170,
      ['asyn'],
      3,
      'Un train épicycloïdal pour partir plus fort, ou deux rapports pour tout avoir, avec le poids.',
    ],
    sicc: [
      'ene',
      'Onduleurs',
      140,
      230,
      ['asyn', 'lith'],
      4,
      "En carbure de silicium pour l'autonomie, ou à surpuissance pour la force. Pas les deux.",
    ],
    aima: ['ene', 'Aimants permanents', 130, 220, ['asyn'], 4, 'Petit, vif, très efficace. Les aimants perdent leur force quand il fait trop chaud.'],
    plch: [
      'ene',
      'Châssis plancher',
      150,
      250,
      ['lith'],
      4,
      'La batterie devient le fond de la voiture : une autre structure, basse et rigide. Un châssis lourd, et une batterie bien plus chère à remplacer.',
    ],
    axia: [
      'ene',
      'Flux axial',
      210,
      300,
      ['aima'],
      4,
      'Un moteur en galette : un couple énorme pour presque aucun poids. Il plafonne tôt.',
      ['Fais rouler un véhicule électrique sans aucune vitesse à passer.', (S) => (S.st?.elr || 0) > 0],
    ],
    soli: [
      'ene',
      'Batterie solide',
      260,
      330,
      ['lfp', 'plch'],
      4,
      'La plus légère et la plus vive, le froid ne lui fait rien. Un prix de bijou.',
      ["Use une batterie jusqu'à la moitié pour comprendre ce qui la fatigue.", (S) => (S.st?.batu || 0) > 0],
    ],
    pile: [
      'ene',
      'Pile à hydrogène',
      240,
      320,
      ['hcom', 'aima'],
      4,
      "Une pile fabrique le courant en route. Autonomie énorme, moteur électrique, prix énorme, et elle s'encrasse.",
    ],
    hybp: [
      'hyb',
      'Hybride parallèle',
      80,
      170,
      ['elct'],
      3,
      'Un petit moteur électrique aide le moteur à pistons au démarrage et en côte. Sur tous tes véhicules. Du poids, et un prix.',
    ],
    hser: [
      'hyb',
      'Hybride en série',
      110,
      200,
      ['hybp'],
      3,
      'Le moteur à pistons ne fait plus que du courant, un moteur électrique tire seul. Aucune vitesse à passer, mais il se paie sur la nationale.',
    ],
    hrec: [
      'hyb',
      'Hybride rechargeable',
      120,
      210,
      ['hybp', 'lith'],
      3,
      "Une grosse batterie qu'on branche la nuit. Sobre en ville, un boulet sur les longs trajets.",
    ],
    atki: [
      'hyb',
      'Cycle Atkinson',
      95,
      180,
      ['act', 'hybp'],
      3,
      'Des soupapes qui se ferment en retard : très sobre et mou. Le moteur idéal pour un hybride, une déception seul.',
    ],
    hder: [
      'hyb',
      'Dérivation de puissance',
      210,
      300,
      ['hser', 'atki'],
      4,
      "Un train d'engrenages mélange les deux moteurs en permanence. Le plus sobre de tous, le plus compliqué aussi.",
    ],
    vape: [
      'alt',
      'Moteur à vapeur',
      40,
      100,
      [],
      2,
      "Du feu, de l'eau, un piston. Toute la force dès l'arrêt, un plein presque gratuit, et un poids de chaudière.",
    ],
    vape2: [
      'alt',
      'Vapeur moderne',
      85,
      170,
      ['vape'],
      2,
      'Double effet pour la force, compound pour la sobriété, ou un brûleur à fioul pour partir en dix secondes.',
    ],
    airc: [
      'alt',
      'Air comprimé',
      55,
      130,
      [],
      2,
      "Des bouteilles gonflées poussent les pistons. Rien ne brûle, presque rien ne s'use, et il va peu loin.",
    ],
    airc2: [
      'alt',
      'Détente étagée',
      90,
      180,
      ['airc'],
      3,
      "Deux étages, des palettes, un réchauffeur : de quoi doubler l'autonomie, ou monter dans les tours.",
    ],
    turg: [
      'alt',
      'Turbine à gaz',
      160,
      260,
      ['comp'],
      3,
      'Un réacteur qui tourne à quarante mille tours. Minuscule et puissant. Il met du temps à répondre et boit même arrêté.',
    ],
    turb2: [
      'alt',
      'Turbine à deux arbres',
      190,
      290,
      ['turg'],
      4,
      'La turbine des roues tourne seule, elle répond enfin. Ou des aubes en céramique, ou un échangeur pour boire moins.',
    ],
    deto: [
      'alt',
      'Détonation tournante',
      440,
      480,
      ['turb2', 'prec'],
      4,
      'Au lieu de brûler, le kérosène explose en continu, en rond. La turbine la plus forte et la plus sobre, et la plus bruyante.',
    ],
    prec: [
      'mot',
      'Préchambre',
      115,
      200,
      ['inj'],
      3,
      "Des jets de feu allument toute la chambre d'un coup. Sobre et sans cliquetis, mais les bougies y laissent leur peau.",
    ],
    ale1: [
      'mot',
      'Gros alésage',
      18,
      60,
      [],
      2,
      'Des cylindres un cran plus larges. Un gros piston cogne plus fort : le vilebrequin et la boîte devront suivre.',
    ],
    ale2: ['mot', 'Alésage de précision', 60, 150, ['ale1'], 3, 'Encore un cran. À cette taille, le cylindre doit être rond au centième.'],
    ale3: ['mot', 'Alésage géant', 130, 230, ['ale2'], 3, 'Les plus gros cylindres que la flamme sait encore traverser.'],
    cyl2: [
      'mot',
      'Deux cylindres',
      25,
      70,
      [],
      2,
      'Deux pistons qui se relaient : plus doux, et de la place pour plus de cylindrée. Plus lourd et plus cher.',
    ],
    cyl4: [
      'mot',
      'Quatre cylindres',
      80,
      170,
      ['cyl2'],
      3,
      "Trois ou quatre cylindres sur le même vilebrequin. Un moteur rond, qui prend de la place et de l'argent.",
    ],
    cyl6: ['mot', 'Six cylindres et plus', 160, 260, ['cyl4'], 4, 'Six, puis huit. Une douceur de turbine et une soif du même genre.'],
    opos: [
      'mot',
      'Pistons opposés',
      260,
      340,
      ['prec', 'cart'],
      4,
      'Deux pistons dans le même cylindre, qui se foncent dessus. Pas de culasse : la chaleur reste dans la chambre et devient de la force. Deux vilebrequins à entretenir.',
    ],
    bari: [
      'mot',
      'Moteur en barillet',
      330,
      400,
      ['opos', 'lev'],
      4,
      "Les cylindres se rangent en cercle autour de l'arbre, comme dans un revolver. Six cylindres dans la place d'un seul, sans une vibration. Le plateau qui les pousse fatigue vite.",
    ],
    roti: [
      'mot',
      'Rotatif inversé',
      420,
      470,
      ['rota', 'bari'],
      4,
      'Un ovale tourne dans un trèfle : les arêtes restent fixes et on peut enfin les graisser. Le plus petit et le plus puissant de tous. Il chauffe comme un four.',
      ["Pousse un moteur jusqu'à la surchauffe : c'est le mur que celui-ci devra passer.", (S) => (S.st?.chau || 0) > 0],
    ],
    sole: [
      'mot',
      'Soupapes à aimants',
      230,
      310,
      ['lev', 'cart'],
      4,
      "Plus d'arbre à cames : chaque soupape a son aimant. Une plage immense, et des bobines qui claquent.",
    ],
    etur: [
      'ali',
      'Turbo électrique',
      190,
      280,
      ['geo', 'elct'],
      4,
      'Un petit moteur lance le turbo avant les gaz. Plus aucune attente, moins de souffle en haut.',
    ],
    forge: ['mat', 'Bielles forgées', 55, 130, [], 2, 'Bielles en aluminium : légères, bonnes à haut régime, mais elles fatiguent.'],
    tita: ['mat', 'Bielles en titane', 170, 260, ['forge'], 3, 'Légères et solides à haut régime. Très chères.'],
    gom: ['mat', 'Sculptures de pneus', 30, 80, [], 2, "Pneus lisses pour le sec, crampons pour la boue et la neige. Aucun n'est bon partout."],
    vent: ['mat', 'Disques ventilés', 45, 110, [], 2, 'Refroidissent presque deux fois mieux, pèsent plus.'],
    ccer: ['mat', 'Disques en carbone', 160, 250, ['vent'], 3, 'Ne faiblissent jamais quand ils sont chauds. Froids, ils ne mordent presque pas.'],
    magn: ['mat', 'Bloc en magnésium', 105, 200, ['forge'], 3, "Le bloc le plus léger. Le cylindre s'use bien plus vite."],
    liv: ['car', 'Livrées', 14, 40, [], 1, 'Bandes, deux tons, camouflage, damier, numéro de course, et une seconde couleur au choix.'],
    aile: ['car', 'Aileron', 90, 180, [], 3, "Appuie sur la route à grande vitesse : plus d'adhérence, plus de traînée."],
    cab: ['car', 'Cabriolet', 100, 190, [], 4, 'Sans toit : plus léger, mais la caisse plie davantage et prend le vent.'],
    dia: ['usi', 'Diables', 30, 90, [], 3, "Chaque porteur emmène trois pièces d'un coup au lieu d'une."],
    agv: [
      'usi',
      'Chariots autonomes',
      170,
      300,
      ['dia', 'rep'],
      3,
      'Ils portent six pièces sans salaire, mais ne roulent que sur les allées peintes.',
    ],
    rep: ['usi', 'Répartiteur', 35, 90, [], 3, 'Une case qui partage un flux entre trois sorties.'],
    stock: ['usi', 'Entrepôt', 40, 100, ['rep'], 3, 'Un stock tampon de quarante pièces.'],
    vite: ['usi', 'Convoyeurs rapides', 85, 170, ['rep'], 3, 'Tous tes convoyeurs avancent bien plus vite.'],
    sola: [
      'usi',
      'Énergie solaire',
      75,
      160,
      [],
      3,
      'Un champ de panneaux à construire dehors, sur ton terrain. Tous tes ateliers partagent le courant. La nuit et la pluie coupent tout.',
    ],
    robo: [
      'usi',
      'Robots',
      190,
      280,
      ['vite', 'sola'],
      3,
      "Remplacent des ouvriers sans salaire. Ils prennent de l'énergie et fatiguent les machines.",
    ],
    appr: ['ate', 'Un apprenti', 40, 100, [], 1, "Il monte tes moteurs à ta place dès qu'ils sont fabriqués."],
    nego: ['ate', 'Négociation', 50, 120, [], 2, "Tu peux tenter de faire monter le prix d'une commande. Le client peut aussi partir."],
    deux2: ['ate', 'Deuxième planche à dessin', 120, 200, ['appr'], 3, 'Les recherches avancent moitié plus vite.'],
    pres: [
      'mot',
      'Graissage sous pression',
      30,
      90,
      [],
      2,
      "Une pompe pousse l'huile jusqu'aux paliers. Tout dure plus longtemps, elle mange un peu de force.",
    ],
    huil: ['fro', "Radiateur d'huile", 50, 120, ['pres'], 2, "L'huile refroidit dehors. Précieux dans les cols, pénible les matins d'hiver."],
    synt: [
      'mot',
      'Huile de synthèse',
      110,
      200,
      ['huil'],
      3,
      'Glisse mieux, protège mieux, coûte cher. Le moteur évacue un peu moins sa chaleur.',
      ["Casse deux pièces différentes, puis regarde l'huile de près.", (S) => N9(S.brk) > 1],
    ],
    vvt: ['mot', 'Calage variable', 100, 190, ['act'], 3, "L'arbre à cames se décale en roulant : la plage utile s'élargit."],
    lev: ['mot', 'Levée variable', 190, 280, ['vvt', 'dact'], 4, 'Deux moteurs en un : calme en bas, enragé en haut. La distribution en souffre.'],
    comp: [
      'ali',
      'Compresseur',
      90,
      170,
      [],
      3,
      "Un souffleur à courroie. Aucune attente, mais il prend de la force en permanence. Il faut l'atelier de suralimentation.",
    ],
    ech: ['ali', 'Échangeur à air', 75, 150, ['comp'], 3, "Refroidit l'air comprimé : tu peux souffler plus fort sans cliqueter."],
    ech2: ['ali', 'Échangeur à eau', 130, 210, ['ech', 'eau'], 4, 'Plus petit, plus efficace, et il charge le radiateur.'],
    geo: ['ali', 'Géométrie variable', 160, 250, ['comp'], 4, 'Un turbo qui souffle presque dès le ralenti. Fragile à la chaleur.'],
    bit: [
      'ali',
      'Double turbo',
      210,
      300,
      ['geo', 'ech'],
      4,
      'Deux turbos. Beaucoup de force, beaucoup de chaleur.',
      ['Fabrique un moteur qui monte à 7 000 tours.', (S) => (S.book || []).some((b) => b.set?.r >= 7000)],
    ],
    cart: ['ali', 'Calculateur', 110, 200, ['inj'], 3, 'Une petite boîte qui corrige le mélange à chaque tour.'],
    stop: ['ali', "Coupure à l'arrêt", 80, 160, ['cart'], 3, "Le moteur s'éteint quand tu t'arrêtes. Moins de carburant, plus de bougies."],
    cyld: ['ali', 'Arrêt de cylindres', 150, 240, ['cart'], 4, 'Un huit cylindres qui roule sur quatre. Sobre, et moins doux.'],
    cata: ['ali', 'Pot catalytique', 70, 150, ['inj'], 3, 'Les acheteurs le demandent. Le moteur respire un peu moins.'],
    etit: ['ali', 'Échappement en titane', 180, 260, ['tita'], 4, "Deux fois plus léger que l'acier. Très cher."],
    nos: [
      'ali',
      'Protoxyde',
      120,
      200,
      [],
      2,
      "Une bouteille et un bouton. Neuf secondes par sortie, et la mécanique s'en souvient.",
      ['Gagne trois courses : un adversaire finira par parler.', (S) => Object.values(S.wins || {}).reduce((a, b) => a + b, 0) > 2],
    ],
    nitr: ['mat', 'Nitruration', 45, 110, [], 2, "Le vilebrequin chauffé dans l'ammoniac durcit en surface."],
    chro: ['mat', 'Chrome dur', 70, 150, ['nitr'], 2, "Un piston qui ne s'use presque plus, tant qu'il ne cliquette pas."],
    cera: ['mat', 'Barrière céramique', 120, 210, ['chro'], 3, 'Le piston renvoie la chaleur au lieu de la garder.'],
    dlc: [
      'mat',
      'Carbone noir',
      220,
      300,
      ['cera'],
      4,
      "Une peau plus dure que l'acier et plus glissante que l'huile.",
      ['Répare douze véhicules de clients.', (S) => (S.st?.repa || 0) > 11],
    ],
    jalu: ['mat', 'Jantes en aluminium', 50, 120, [], 3, 'Moins de poids dans les roues, donc partout.'],
    jmag: ['mat', 'Jantes en magnésium', 130, 210, ['jalu', 'magn'], 4, 'Encore plus légères, et cassantes.'],
    jcar: ['mat', 'Jantes en carbone', 230, 320, ['jmag', 'ccer'], 4, 'Le sommet. Une seule bordure suffit à les tuer.'],
    ind: ['cha', 'Roues indépendantes', 80, 160, [], 3, "Chaque roue suit sa bosse. Meilleure tenue, plus d'articulations à surveiller."],
    pneu: ['cha', "Coussins d'air", 120, 210, ['ind'], 4, 'La voiture garde sa hauteur, vide ou chargée.'],
    pilo: ['cha', 'Suspension pilotée', 200, 290, ['pneu', 'cart'], 4, "L'amortisseur se règle tout seul en roulant."],
    lsd: ['cha', 'Autobloquant', 90, 180, [], 4, 'Les deux roues tirent ensemble. Les pneus frottent dans les virages serrés.'],
    tvec: [
      'cha',
      'Différentiel piloté',
      210,
      300,
      ['lsd', 'asr'],
      4,
      'La force va à la roue qui accroche.',
      ['Conduis 150 km toi-même.', (S) => (S.st?.km || 0) >= 150],
    ],
    etri: ['cha', 'Étriers fixes', 80, 170, ['vent'], 3, 'Des pistons des deux côtés du disque, et une cloche à vide pour pousser avec ton pied.'],
    fref: ['cha', 'Écopes de frein', 65, 140, ['vent'], 3, "De l'air frais soufflé sur les disques : ils tiennent dans les longues descentes."],
    mono6: [
      'cha',
      'Étriers monobloc',
      170,
      270,
      ['etri', 'fref'],
      4,
      "Six pistons taillés dans un seul bloc, et de vrais conduits d'air dans les roues. Du matériel de circuit.",
    ],
    ccar: ['mat', 'Carbone-céramique', 200, 290, ['ccer'], 4, 'Le carbone qui freine aussi à froid. Le disque des supercars.'],
    cacc: [
      'mat',
      'Carbone de course',
      235,
      320,
      ['ccar'],
      4,
      'Le disque des monoplaces : il lui faut quatre cents degrés, et là plus rien ne freine comme lui.',
    ],
    fpil: ['cha', 'Freinage piloté', 225, 310, ['abs', 'mono6'], 4, 'Un calculateur dose le freinage roue par roue, à la limite exacte du pneu.'],
    dupl: ['cha', 'Chaîne double', 60, 140, [], 2, 'Deux rangées de maillons : la chaîne tient trois fois plus longtemps.'],
    ceme: ['mat', 'Cémentation', 85, 170, ['nitr'], 3, 'Du carbone cuit dans la surface des dents : dures dehors, tenaces dedans.'],
    heli: ['mat', 'Taille hélicoïdale', 150, 240, ['ceme'], 3, "Des dents en biais. La boîte se tait et ne s'use presque plus."],
    arami: [
      'mat',
      "Fibres d'aramide",
      175,
      260,
      ['radi'],
      4,
      "Cinq fois plus résistant que l'acier au même poids : des courroies et des carcasses de pneu.",
    ],
    cfor: ['cha', 'Cardan forgé', 190, 280, ['dupl', 'forge'], 4, 'Un arbre qui survit à la machine.'],
    radi: ['mat', 'Pneu radial', 75, 160, ['gom'], 3, "Une ceinture d'acier sous la bande de roulement."],
    bigo: ['mat', 'Deux gommes', 140, 230, ['radi'], 4, 'Deux mélanges cuits ensemble dans le même pneu.'],
    incr: ['mat', 'Pneu increvable', 165, 250, ['radi'], 4, "Des flancs porteurs : crever n'arrête plus personne."],
    recu: ['cha', 'Recuit des soudures', 50, 130, [], 2, 'Une soudure réchauffée ne casse plus net.'],
    berc: ['cha', 'Double berceau', 80, 170, ['recu'], 3, 'Un second tube sous le premier.'],
    trei: ['cha', 'Treillis tubulaire', 180, 270, ['berc'], 4, "Des triangles partout : raide, et plus léger qu'un gros tube."],
    cais: ['cha', 'Caisson riveté', 230, 310, ['trei'], 4, 'Le châssis des avions : collé, riveté, creux.'],
    abs: ['cha', 'Antiblocage', 90, 180, ['vent'], 3, "Freiner fort sous la pluie sans bloquer. Sur la terre, c'est l'inverse."],
    asr: ['cha', 'Antipatinage', 130, 210, ['abs'], 3, 'La roue ne patine plus au démarrage. Le moteur est un peu bridé.'],
    esp: ['cha', 'Correcteur de trajectoire', 220, 300, ['asr', 'pilo'], 4, 'Il rattrape la voiture avant toi. Lourd, et sans surprise.'],
    halo: ['car', 'Phares halogènes', 25, 70, [], 2, 'Deux fois plus de lumière la nuit.'],
    xen: ['car', 'Phares au xénon', 80, 160, ['halo'], 3, 'Blanc, puissant, très loin devant.'],
    led: ['car', 'Phares à diodes', 140, 220, ['xen'], 4, 'Toute la largeur de la route, sans courant ou presque.'],
    pmet: ['car', 'Peinture métallisée', 35, 90, ['liv'], 2, 'Des paillettes sous le vernis.'],
    pmat: ['car', 'Peinture mate', 45, 110, ['pmet'], 2, 'Aucun reflet, et chaque éclaboussure se voit.'],
    pnac: ['car', 'Peinture nacrée', 110, 200, ['pmet'], 3, "La teinte change selon l'angle."],
    pchr: [
      'car',
      'Chrome intégral',
      200,
      280,
      ['pnac', 'chro'],
      4,
      'Une caisse miroir. Personne ne la rate.',
      ['Quelque chose brille à la casse. Va voir sur place.', (S) => !!S.vis?.casse],
    ],
    scul: [
      'des',
      'Sculpture de caisse',
      45,
      110,
      [],
      2,
      "Tu tires cinq points pour changer la hauteur de n'importe quel véhicule, du vélo au semi. Plus haut : plus lourd et plus de vent.",
    ],
    scla: [
      'des',
      'Largeur et inclinaison',
      80,
      160,
      ['scul'],
      3,
      "Taille fine, hanches larges, ligne penchée vers l'avant ou l'arrière. Une caisse large freine un peu, mais elle tient mieux.",
    ],
    sty1: [
      'des',
      'Carrosseries de caractère',
      60,
      130,
      [],
      2,
      'Deux nouvelles formes pour tous tes véhicules : anguleuse, toute en pans coupés, ou rétro, avec ses ailes rondes et ses chromes.',
    ],
    sty2: [
      'des',
      'Carrosseries extrêmes',
      120,
      210,
      ['sty1'],
      3,
      "Fuselée pour la vitesse, ou blindée pour durer. Deux formes qui n'ont rien à voir.",
    ],
    acce: ['des', 'Accessoires', 35, 90, [], 2, 'Pare-buffle, galerie, marchepieds, sacoches, paniers : chacun a son poids et son utilité.'],
    acc2: [
      'des',
      'Accessoires de salon',
      95,
      180,
      ['acce'],
      3,
      'Calandre chromée, ailerons de requin, arches boulonnées, valises. Ça se voit de loin, et ça se paie.',
    ],
    souf: [
      'car',
      'Soufflerie',
      70,
      150,
      [],
      4,
      "Quand tu dessines la silhouette, tu vois l'air passer dessus, et où il se décolle.",
      ['Le meunier connaît le vent. Passe au moulin.', (S) => !!S.vis?.moulin],
    ],
    maint: ['usi', 'Entretien préventif', 60, 140, [], 3, 'Deux pannes sur trois disparaissent. Les machines tournent 5 % moins vite.'],
    opti: ['usi', 'Contrôle par caméra', 110, 200, ['maint'], 3, 'Presque moitié moins de pièces ratées. Chaque machine prend plus de courant.'],
    moul: [
      'usi',
      'Moules doubles',
      95,
      180,
      ['rep'],
      3,
      "La fonderie et la presse sortent souvent deux pièces d'un coup, avec un peu plus de défauts.",
    ],
    recy: ['usi', 'Four à chutes', 85, 170, [], 3, 'Les chutes repartent au four : matière 10 % moins chère, qualité un peu moins sûre.'],
    batt: ['usi', "Batteries d'atelier", 120, 210, ['sola'], 3, 'Le solaire tient la nuit. Le jour, une partie du courant sert à les remplir.'],
    psol: [
      'ate',
      'Piste chauffante',
      90,
      170,
      [],
      3,
      "Des tuyaux d'eau chaude sous l'enrobé de ton circuit : sec toute l'année, même sous la neige.",
    ],
    peau: [
      'ate',
      'Arrosage de piste',
      60,
      130,
      [],
      3,
      'Ton circuit se mouille à la demande, par tous les temps. Pour apprendre à rouler sous la pluie.',
    ],
    pnei: ['ate', 'Canons à neige', 120, 210, ['peau'], 4, 'De la neige sur ton circuit en plein été.'],
    pter: ['ate', 'Piste en terre', 70, 150, [], 3, "Une niveleuse et un rouleau : ton circuit passe de l'enrobé à la terre battue, et inversement."],
    diag: [
      'ate',
      'Valise de diagnostic',
      65,
      150,
      [],
      3,
      "Elle se branche sur le banc d'endurance. Après les 500 km, le rapport ajoute la durée de vie de chaque pièce les réglages qui la prolongent, et la cylindrée exacte que tiennent le vilebrequin, la transmission et le châssis.",
    ],
    pneum: [
      'ate',
      'Outils pneumatiques',
      45,
      110,
      [],
      2,
      'Tes mécaniciens travaillent un tiers plus vite. Le compresseur prend place dans le garage.',
    ],
    fich: ['ate', 'Fichier clients', 55, 130, ['nego'], 2, 'Une commande et une réparation de plus en attente.'],
    cours: ['ate', 'Cours du soir', 80, 170, ['appr'], 3, 'Tes mécaniciens apprennent deux fois plus vite. Leur salaire suit : 15 % de plus.'],
    tole: [
      'ele',
      'Tôles fines',
      0,
      0,
      ['asyn'],
      3,
      'Le fer du moteur se découpe en feuilles de plus en plus minces : moins de courants perdus, donc moins de chaleur à haute vitesse.',
    ],
    isol: [
      'ele',
      'Isolants et carters',
      0,
      0,
      ['asyn'],
      3,
      "Résine, mica, magnésium : ce qui protège les bobines décide de la chaleur qu'elles supportent.",
    ],
    vect: [
      'ele',
      'Pilotage du courant',
      0,
      0,
      ['redu'],
      3,
      "Une onde douce, un champ qu'on affaiblit en roulant, un branchement qui bascule. Le même moteur, trois caractères.",
    ],
    roum: ['ele', 'Roulements sans frottement', 0, 0, ['tole'], 4, 'Des billes en céramique, puis un arbre qui flotte entre des aimants.'],
    cel: ['bat', 'Formats de cellules', 0, 0, ['lith'], 3, 'En sachets pour la place, prismatiques pour la durée. La chimie ne fait pas tout.'],
    souh: [
      'pil',
      'Air et humidité',
      0,
      0,
      ['pile'],
      4,
      'Une pile respire et boit. Un compresseur lui donne du souffle, un humidificateur garde sa membrane souple.',
    ],
    memb: [
      'pil',
      'Membranes et plaques',
      0,
      0,
      ['pile'],
      4,
      'Plus fine, le courant passe mieux et elle se perce. Plus chaude, elle se refroidit seule. Et des plaques en acier ou en titane.',
    ],
    stoh: ['pil', "Stockage d'hydrogène", 0, 0, ['souh'], 4, "Sept cents bars, une éponge de métal, ou un liquide à −253 °C. Aucun n'est simple."],
    tamp: [
      'pil',
      'Réserve tampon',
      0,
      0,
      ['memb', 'gbat'],
      4,
      'Une petite batterie ou des supercondensateurs prennent les à-coups à la place de la pile.',
    ],
    comt: [
      'tur',
      'Compresseurs mixtes',
      0,
      0,
      ['turg'],
      3,
      "Des étages d'aubes puis une roue, une chambre en anneau, un vrai filtre. La turbine boit moins et avale mieux.",
    ],
    sort: ['tur', 'Sorties de turbine', 0, 0, ['turg'], 3, 'Un silencieux pour les voisins, ou une postcombustion pour les réveiller.'],
    refa: [
      'tur',
      'Aubes refroidies',
      0,
      0,
      ['comt'],
      4,
      "Un film d'air sur chaque aube, ou un seul cristal de métal. La turbine tourne plus chaud sans fondre.",
    ],
    palt: [
      'tur',
      'Paliers sans huile',
      0,
      0,
      ['turb2'],
      4,
      "L'arbre flotte sur l'air, ou entre des aimants. Plus rien à graisser à quarante mille tours.",
    ],
    trai: [
      'vap',
      'Conduite du feu',
      0,
      0,
      ['vape'],
      2,
      "Ventilateur, injecteur, laine de roche, eau traitée : tout ce qui entoure la chaudière compte autant qu'elle.",
    ],
    dist: ['vap', 'Distribution à soupapes', 0, 0, ['vape2'], 3, 'La vapeur entre et sort au bon moment, sans frotter. Sobre et vif.'],
    surc: [
      'vap',
      'Surchauffe',
      0,
      0,
      ['vape2', 'trai'],
      3,
      "La vapeur repasse dans le feu avant le cylindre. Plus une goutte d'eau, bien plus de kilomètres, des tubes qui souffrent.",
    ],
    jume: [
      'vap',
      'Machines jumelées',
      0,
      0,
      ['dist'],
      3,
      'Deux machines sur le même arbre : elle part toujours, même en côte. Et elle vide sa chaudière deux fois plus vite.',
    ],
    sech: ['air', 'Air sec', 0, 0, ['airc'], 2, 'Sans humidité, plus de givre. Et des joints qui supportent le froid.'],
    bout: ['air', 'Bouteilles composites', 0, 0, ['airc'], 3, 'Aluminium et verre, puis carbone : la même pression pour trois fois moins de poids.'],
    dair: [
      'air',
      'Distribution pilotée',
      0,
      0,
      ['airc2', 'sech'],
      3,
      'Des soupapes à la place des lumières, cinq cylindres, un détendeur qui écoute la pédale.',
    ],
    recp: ['air', "Récupération d'air", 0, 0, ['dair'], 4, 'Au freinage, le moteur se retourne et regonfle ses propres bouteilles.'],
    retro: [
      'ate',
      'Rétro-ingénierie',
      90,
      180,
      [],
      3,
      "Chaque occasion démontée t'apprend à coup sûr une pièce inconnue, si elle en cache une.",
      ['Achète une occasion et regarde comment elle est faite.', (S) => (S.park || []).some((p) => p.frame.occ) || !!S.frame?.occ],
    ],
  };
  /* le classement : sept familles, chacune en quelques branches. Dans une branche, chaque recherche coûte plus cher que celles dont elle dépend */
  const FAM = {
    mo: ['Moteur', ['arc', 'hau', 'fro']],
    ca: ['Carburant', ['ali', 'sur']],
    en: ['Énergies', ['ele', 'bat', 'pil', 'hyb']],
    ra: ['Rares', ['vap', 'air', 'tur']],
    ve: ['Véhicule', ['tra', 'pne', 'fre', 'cha']],
    ca2: ['Carrosserie', ['car', 'pei']],
    at: ['Atelier', ['ate', 'usi', 'pis']],
  };
  const BR = {
    arc: 'Bloc et cylindres',
    hau: 'Soupapes et pistons',
    fro: 'Huile et froid',
    ali: 'Carburant et allumage',
    sur: 'Suralimentation',
    ele: 'Moteur électrique',
    bat: 'Batterie',
    pil: 'Pile à hydrogène',
    hyb: 'Hybride',
    vap: 'Vapeur',
    air: 'Air comprimé',
    tur: 'Turbine',
    tra: 'Transmission',
    pne: 'Roues et pneus',
    fre: 'Freins et aides',
    cha: 'Châssis',
    car: 'Formes',
    pei: 'Peinture',
    ate: 'Atelier',
    usi: 'Usine',
    pis: "Circuit d'essai",
  };
  const FB = {};
  for (const f in FAM) for (const b of FAM[f][1]) FB[b] = f;
  /* anciennes branches, pour les bureaux d'études déjà réglés */ const FA = {
      mot: 'mo',
      fro: 'mo',
      mat: 'mo',
      ali: 'ca',
      ene: 'en',
      hyb: 'en',
      alt: 'ra',
      cha: 've',
      car: 'ca2',
      des: 'ca2',
      usi: 'at',
      ate: 'at',
    },
    famA = (a) => (FAM[a] ? a : FA[a] || 'mo');
  /* branche, puis recherches dans l'ordre : nom, savoir, étape (et prérequis quand il change) */
  const RANGS = {
    arc: 'ale1 18 2; cyl2 25 2; deux 25 1 av; vee 110 2 cyl2; rota 150 2 deux; ale2 130 3 ale1; cyl4 170 3 cyl2; magn 200 3 ale2; plat 240 3 vee; wtr 270 3 plat; ale3 290 3 ale2; cyl6 340 4 cyl4,vee; opos 540 4 rota,prec,cart; bari 680 4 opos,cyl6; roti 860 4 rota,bari',
    hau: 'soup 65 2; nitr 70 2; forge 110 2; act 150 2 soup; chro 120 2 nitr; vvt 170 3 act; dact 240 3 act; cera 190 3 chro; tita 320 3 forge; lev 340 4 vvt,dact; dlc 360 4 cera; sole 500 4 lev,cart',
    fro: 'pres 20 2; huil 75 2 pres; eau 95 2; turs 100 2; liqu 115 2 eau; alur 125 2 eau; jets 130 2 pres; synt 170 3 huil; vtel 190 3 alur,turs; bcir 240 3 alur,liqu; sodi 270 3 jets,soup; vapo 340 4 bcir; calo 460 4 vapo,sodi',
    ali: 'av 12 1; inj 150 3 av; diesel 170 3 inj; etha 185 3 diesel; cata 160 3 inj; cart 200 3 inj; gpl 200 3 etha; stop 215 3 cart; prec 250 3 inj; cyld 280 4 cart; hcom 300 4 gpl,cart; etit 380 4 tita,cata',
    sur: 'nos 90 2; comp 130 3; ech 165 3 comp; geo 240 4 comp; ech2 250 4 ech,eau; bit 330 4 geo,ech; etur 420 4 geo,elct',
    ele: 'elct 110 3; asyn 130 3 elct; epin 140 3 elct; tole 150 3 asyn; isol 160 3 asyn; redu 180 3 asyn; vect 210 3 redu; aima 230 4 asyn; roum 280 4 tole; sicc 310 4 vect,hten; axia 400 4 aima',
    bat: 'gbat 130 3 elct; lith 160 3 elct; lfp 175 3 lith; cel 185 3 lith; hten 200 3 lith; plch 260 4 lith; soli 420 4 lfp,plch',
    pil: 'pile 340 4 hcom,aima; souh 350 4 pile; memb 370 4 pile; tamp 400 4 memb,gbat; stoh 440 4 souh',
    hyb: 'hybp 170 3 elct; atki 200 3 act,hybp; hser 230 3 hybp; hrec 250 3 hybp,lith; hder 440 4 hser,atki',
    vap: 'vape 80 2; trai 110 2 vape; vape2 150 2 trai; dist 200 3 vape2; surc 230 3 vape2; jume 290 3 dist',
    air: 'airc 90 2; sech 105 2 airc; airc2 170 3 sech; bout 210 3 airc; dair 240 3 airc2; recp 320 4 dair,bout',
    tur: 'turg 300 3 comp; sort 310 3 turg; comt 320 3 turg; turb2 380 4 turg; refa 410 4 comt; palt 450 4 turb2; deto 860 4 refa,turb2,prec',
    tra: 'dupl 95 2; ceme 150 3 dupl; heli 240 3 ceme; lsd 250 4 dupl; cfor 340 4 heli,forge; tvec 400 4 lsd,asr',
    pne: 'gom 30 2; jalu 90 3; radi 150 3 gom; jmag 220 4 jalu,magn; bigo 280 4 radi; incr 320 4 radi; arami 350 4 radi; jcar 380 4 jmag',
    fre: 'vent 90 2; abs 130 3 vent; fref 140 3 vent; etri 165 3 vent; asr 190 3 abs; ccer 300 3 vent; mono6 350 4 etri,fref; ccar 400 4 ccer; esp 410 4 asr,pilo; fpil 460 4 abs,mono6; cacc 480 4 ccar',
    cha: 'recu 95 2; ind 120 3; berc 170 3 recu; pneu 190 4 ind; pilo 300 4 pneu,cart; trei 360 4 berc; cais 480 4 trei',
    car: 'halo 20 2; acce 70 2; scul 95 2; sty1 120 2; xen 130 3 halo; scla 170 3 scul; aile 190 3; acc2 200 3 acce; sty2 240 3 sty1; souf 130 4; cab 210 4; led 220 4 xen',
    pei: 'liv 14 1; pmet 30 2 liv; pmat 65 2 pmet; pnac 160 3 pmet; pchr 290 4 pnac,chro',
    ate: 'appr 80 1; pneum 65 2; fich 90 2; nego 110 2 fich; diag 110 3; cours 140 3 appr; retro 150 3; deux2 240 3 cours',
    usi: 'dia 30 1; rep 60 1; maint 90 1; stock 95 1 rep; recy 130 1; moul 145 1 rep; sola 160 1; opti 170 1 maint; batt 180 1 sola; vite 185 1 rep; agv 340 1 dia,vite; robo 400 1 agv,sola',
    pis: 'peau 120 3; pter 145 3; psol 190 3; pnei 240 4 peau',
  };
  for (const b in RANGS)
    for (const l of RANGS[b].split('; ')) {
      const [k, c, e, p] = l.split(' '),
        t = TREE[k];
      if (!t) throw Error('recherche ' + k);
      t[0] = b;
      t[2] = +c;
      t[5] = +e;
      t[4] = p ? p.split(',') : [];
      /* la durée suit le savoir demandé */ t[3] = c < 40 ? Math.max(40, Math.round((c * 4.5) / 5) * 5) : Math.round((60 + 7.4 * c ** 0.77) / 5) * 5;
    }
  /* rangs : profondeur dans l'arbre */
  const depth = (id) => 1 + Math.max(0, ...TREE[id][4].map(depth));
  /* terrains à acheter une fois le lieu visité */
  const BIZ = {
    casse: ['La casse', 11000, 'Pièces de rechange à moitié prix, et tes épaves valent plus.'],
    moulin: ['Le moulin', 16000, "Sa roue fournit six unités d'énergie à l'usine, jour et nuit."],
    refuge: ['Le refuge du col', 23500, 'Tu y loues des machines : un revenu qui suit ta réputation, pendant que tu joues.'],
    marche: ["L'étal du marché", 29000, 'Une vitrine permanente : la demande pour ta série remonte 60 % plus vite.'],
    gare: ['Le quai de la gare', 36000, 'La matière arrive par le train : tout coûte 18 % de moins.'],
    carriere: ['La carrière', 49500, 'Minerai, charbon et bauxite à moitié prix pour tes fourneaux.'],
    ferme: ['La ferme', 19000, 'Du carburant maison : les livraisons et les essais rapportent un quart de plus.'],
  };
  const DIV = ['Amateur', 'Régionale', 'Nationale', 'Élite'],
    RN = Sim.TT(
      {
        velo: ['Marcel', 'Odile', "P'tit Jean"],
        mob: ['Nico', 'Les Couty', 'Mlle Arnaud'],
        moto: ['Borel', 'Fournier', 'La Panthère'],
        auto: ['Delmas', 'Écurie Roche', 'Vauzelle Sport'],
      },
      '1',
    );
  const DX = [{}, { ds: 1, av: 6 }, { ds: 2, av: 6, bi: 1, al: 1 }, { ds: 3, av: 7, bi: 2, al: 1, tu: 0 }];
  const sr = (n) => {
    const x = Math.sin(n * 127.1 + 3.7) * 43758.5;
    return x - Math.floor(x);
  };
  /* une manche : piste, tours, météo et règlement, tirés de la saison */
  function event(ty, c) {
    const k = Object.keys(Sim.TYPES).indexOf(ty) * 1000 + c.sais * 10 + c.ev,
      a = sr(k),
      b = sr(k + 0.3),
      d = sr(k + 0.6),
      big = ty == 'moto' || Sim.car(ty),
      L9 =
        ty == 'velo'
          ? ['village', 'pistek', 'bois']
          : ['mob', 'scoot', 'trip'].includes(ty)
            ? ['pistek', 'village', 'bois', 'corniche']
            : ty == 'tond'
              ? ['pistek', 'pisteq', 'village']
              : ty == 'quad' || ty == 'bug'
                ? ['pisteq', 'pistek', 'pisteq', 'bois']
                : ['trac', 'cam', 'bus', 'camp', 'semi'].includes(ty)
                  ? ['pisteo', ty == 'trac' ? 'pisteq' : 'pistev', 'pisteo']
                  : ty == 'mono' || ty == 'sup' || ty == 'crea'
                    ? ['pistev', 'pistet', 'pistew', 'pistel', 'pisteo']
                    : ty == 'util'
                      ? ['pisteo', 'col', 'pistet', 'plaine']
                      : c.sais % 2
                        ? ['col', 'pistet', 'plaine', 'pistev', 'corniche']
                        : ['pistet', 'bois', 'pistel', 'col', 'pistew'],
      tr = L9[(c.ev + c.sais) % L9.length],
      wx = a < 0.42 ? 'sec' : a < 0.64 ? 'pluie' : a < 0.82 ? 'nuit' : 'neige',
      CC =
        { mob: 90, moto: 300, auto: 900 }[ty] ??
        ((x) => {
          const p = x > 2000 ? 500 : x > 600 ? 100 : x > 150 ? 20 : 10;
          return Math.round((x * 1.4) / p) * p;
        })(Sim.TYPES[ty].def.cc),
      rule = b < 0.45 || ty == 'velo' ? null : b < 0.7 ? 'cc' : b < 0.85 ? 'tu' : 'f';
    return { tr, laps: tr == 'village' || (tr == 'bois' && big) ? 1 + (d > 0.5) : 1, wx, rule: rule == 'tu' && !big ? 'cc' : rule, cc: CC };
  }
  const RULE = { cc: (e) => 'cylindrée ' + e.cc + ' cm³ au plus', tu: () => 'sans turbo', f: () => 'refroidissement par air seulement' },
    legal = (e, s) => (e.rule == 'cc' ? s.cc <= e.cc : e.rule == 'tu' ? !s.tu : e.rule == 'f' ? !s.ro : true);
  /* clients : chaque demande est tirée d'une machine réellement faisable avec ce que tu sais faire */
  const GN = [
      'Nadia',
      'Jules',
      'Colette',
      'Yanis',
      'Bernard',
      'Léa',
      'Gaston',
      'Aïcha',
      'Rémi',
      'Solène',
      'Tonio',
      'Mireille',
      'Oscar',
      'Fatou',
      'Denis',
      'Lucie',
      'Marius',
      'Élise',
      'Kamel',
      'Josiane',
      'Hugo',
      'Suzanne',
      'Ibrahim',
      'Clara',
      'Étienne',
      'Rosa',
      'Paul',
      'Manon',
      'Victor',
      'Inaya',
    ],
    FN = 'Nadia Colette Léa Aïcha Solène Mireille Fatou Lucie Élise Josiane Suzanne Clara Rosa Manon Inaya'.split(' '),
    FJ =
      /apprentie|veilleuse|étudiante|infirmière|colporteuse|fille|coursière|bergère|sage-femme|commerçante|marchande|livreuse|collectionneuse|bûcheronne/,
    NJ = /^(famille|taxi|commune|auto-école)/,
    who = (j) => (NJ.test(j) ? j.charAt(0).toUpperCase() + j.slice(1) : pick(GN.filter((g) => FN.includes(g) == FJ.test(j))) + ', ' + j);
  const AR = [
    {
      ty: 'velo mob',
      r: 'plat',
      load: [0, 8],
      km: [200, 600],
      f: 'flat',
      j: ['apprentie coiffeuse', 'veilleur de nuit', 'étudiante', 'clerc de notaire'],
      t: [
        'Je pars au dernier moment, tous les jours. Il me faut de la vitesse, pas des promesses.',
        'Dix kilomètres de ligne droite, vent de face. Je ne veux plus voir le bus me doubler.',
      ],
    },
    {
      ty: 'velo mob',
      r: 'cote',
      load: [8, 24],
      km: [250, 700],
      f: 'hill',
      j: ['infirmière de campagne', 'porteur de pain', 'relieur', 'facteur remplaçant'],
      t: [
        "J'habite en haut, je travaille en bas, et je remonte chargé. Faites le calcul.",
        "La dernière est restée en travers de la côte. On m'a poussé. Plus jamais.",
      ],
    },
    {
      ty: 'velo mob moto',
      r: 'mixte',
      load: [10, 30],
      km: [500, 1400],
      f: 'both',
      j: ['photographe', 'apiculteur', 'arpenteur', 'colporteuse'],
      t: [
        "Je pars la semaine et je dors où ça s'arrête. Mieux vaut que ça ne s'arrête pas.",
        'Un peu de tout : du plat, des bosses, des sacoches. Et surtout, pas de clé à molette.',
      ],
    },
    {
      ty: 'mob moto',
      r: 'cote',
      load: [0, 5],
      km: [60, 160],
      f: 'hill',
      j: ['qui court le samedi', 'fille de coureur', 'pilote amateur', 'casse-cou'],
      t: ['Trois montées, trois chronos. Après, on démonte tout, alors ne la ménagez pas.', 'Je veux que ça grimpe à en perdre mon casque.'],
    },
    {
      ty: 'moto',
      r: 'nationale',
      load: [20, 60],
      km: [800, 1800],
      f: 'flat',
      j: ['coursière', 'représentant', 'reporter', 'huissier pressé'],
      t: [
        "Je traverse trois départements dans la journée. Le temps, c'est tout ce que je vends.",
        'De la nationale, encore de la nationale. Elle doit chanter, pas hurler.',
      ],
    },
    {
      ty: 'moto auto',
      r: 'col',
      load: [40, 160],
      km: [500, 1100],
      f: 'hill',
      j: ['guide de montagne', 'moniteur de ski', 'gardien de barrage', 'bergère'],
      t: [
        'Le col, tous les matins, avec le matériel. La précédente bouillait au troisième lacet.',
        "Là-haut il n'y a personne pour dépanner. Vous voyez ce que je veux dire.",
      ],
    },
    {
      ty: 'moto auto',
      r: 'cote',
      load: [20, 90],
      km: [300, 800],
      f: 'hill',
      wx: { sn: 0.75 },
      need: 'gom',
      j: ['médecin de montagne', 'sage-femme', 'cantonnier'],
      t: [
        "L'hiver, les gens tombent malades aussi. Je dois passer dans la neige, chargée ou non.",
        'Quand la route est blanche, je suis le seul dehors. Il faut que ça accroche.',
      ],
    },
    {
      ty: 'auto',
      r: 'nationale',
      load: [120, 260],
      km: [1200, 2400],
      f: 'flat',
      j: ['commerçante', 'famille Petit', 'musicien en tournée', 'marchande de tissus'],
      t: [
        "Quatre personnes, des valises jusqu'au plafond, et la mer au bout. Sans arrêt garage.",
        'Je roule deux heures par jour. Elle doit être plus fiable que moi.',
      ],
    },
    {
      ty: 'auto',
      r: 'mixte',
      load: [250, 460],
      km: [900, 1600],
      f: 'hill',
      req: ['ar', 1, 'Et je charge où, sans benne ?'],
      j: ['maçon', 'pépiniériste', 'ferrailleur', 'tailleur de pierre'],
      t: ["Une benne, et de quoi la remplir. La vitesse, c'est pour les autres.", "Je charge jusqu'à ce que ça touche. Prévoyez."],
    },
    {
      ty: 'auto',
      r: 'plat',
      load: [60, 180],
      km: [1800, 3200],
      f: 'flat',
      eco: 1,
      j: ['taxi de nuit', 'commune voisine', 'auto-école', 'livreuse de journaux'],
      t: ['Je compte chaque litre. Chaque litre.', "Elle tournera du matin au soir. C'est la pompe qui décidera si je vous rappelle."],
    },
    {
      ty: 'auto',
      r: 'col',
      load: [0, 20],
      km: [200, 500],
      f: 'hill',
      sport: 1,
      j: ['collectionneuse', 'fils de famille', 'ancien pilote', 'champion local'],
      t: [
        'Je veux entendre les gens se retourner avant de me voir passer.',
        "Montrez-moi ce que vous savez faire quand personne ne vous demande d'être raisonnable.",
      ],
    },
    {
      ty: 'trip',
      r: 'plat',
      load: [40, 100],
      km: [300, 900],
      f: 'flat',
      j: ['glacier ambulant', 'fleuriste', 'marchand de journaux'],
      t: [
        "Je fais les places et les sorties d'école. Il me faut de la caisse, et que ça roule rond.",
        'Le vélo ne suffit plus, la camionnette coûte trop cher. Entre les deux, il y a vous.',
      ],
    },
    {
      ty: 'trip',
      r: 'mixte',
      load: [30, 70],
      km: [300, 700],
      f: 'hill',
      req: ['eq', 3, 'Et mon café, je le sers où ?'],
      j: ['torréfacteur', 'patronne de café'],
      t: ["Un comptoir à café qui vient à vous. Avec un toit, sinon je sers de l'eau de pluie."],
    },
    {
      ty: 'scoot',
      r: 'ville',
      load: [0, 20],
      km: [500, 1400],
      f: 'flat',
      j: ['architecte', 'étudiante', 'coiffeur', 'journaliste'],
      t: ["Je me gare partout et j'arrive sans pli à la veste. C'est tout ce que je demande.", 'Rapide entre deux feux, et joli devant la terrasse.'],
    },
    {
      ty: 'scoot',
      r: 'cote',
      load: [20, 55],
      km: [400, 1000],
      f: 'hill',
      req: ['eq', 2, 'Sans coffre, je mets les colis sur la tête ?'],
      j: ['livreuse', 'coursier'],
      t: ["Des colis toute la journée dans la vieille ville, qui n'est faite que de montées."],
    },
    {
      ty: 'side',
      r: 'mixte',
      load: [60, 130],
      km: [500, 1300],
      f: 'both',
      j: ['couple de retraités', 'photographe', 'vétérinaire'],
      t: ['Mon chien refuse de monter derrière. Lui, il veut un panier.', "À deux, sans se crier dans l'oreille, et sur toutes les routes."],
    },
    {
      ty: 'side',
      r: 'col',
      load: [60, 90],
      km: [100, 300],
      f: 'hill',
      req: ['eq', 3, 'Mon passager doit pouvoir se pencher !'],
      j: ['pilote amateur', 'casse-cou'],
      t: ["Mon passager pèse soixante-dix kilos et n'a peur de rien. Faites une machine pour nous deux."],
    },
    {
      ty: 'tond',
      r: 'chemin',
      load: [0, 30],
      km: [80, 250],
      f: 'hill',
      j: ['jardinier du château', 'gardien de stade', 'retraité pressé'],
      t: ["Trois hectares en pente. À pied, j'y suis encore dimanche.", 'Le voisin finit avant moi. Ça ne peut pas durer.'],
    },
    {
      ty: 'tond',
      r: 'plat',
      load: [0, 5],
      km: [60, 160],
      f: 'flat',
      req: ['eq', 3, 'Avec des lames dessous, le règlement refuse.'],
      j: ['champion local', 'casse-cou'],
      t: ['Course de tondeuses, le quinze août. Ne riez pas, il y a un trophée.'],
    },
    {
      ty: 'quad',
      r: 'chemin',
      load: [20, 70],
      km: [200, 600],
      f: 'hill',
      j: ['éleveur', 'garde forestier', 'vigneron'],
      t: ['Je fais le tour des clôtures avant le jour, dans la boue, avec les outils.', "Il doit passer là où le tracteur s'enfonce."],
    },
    {
      ty: 'quad',
      r: 'mixte',
      load: [10, 40],
      km: [200, 500],
      f: 'hill',
      wx: { sn: 0.75 },
      need: 'gom',
      req: ['eq', 2, 'Et la neige, je la pousse avec les mains ?'],
      j: ['cantonnier', 'gardien de refuge'],
      t: ["L'hiver, je dégage la route du refuge. Avec une lame, et sans rester planté."],
    },
    {
      ty: 'bug',
      r: 'chemin',
      load: [0, 40],
      km: [120, 400],
      f: 'hill',
      j: ['pilote amateur', 'loueuse de la plage', 'casse-cou'],
      t: ['Du sable, des bosses, et personne pour me dire de ralentir.', 'Je veux voir les ressorts travailler.'],
    },
    {
      ty: 'util',
      r: 'mixte',
      load: [250, 600],
      km: [1200, 2600],
      f: 'both',
      j: ['plombier', 'électricien', 'boulangère', 'menuisier'],
      t: ['Mon atelier tient dedans. Il doit démarrer tous les matins, chargé.', 'Des tournées, des rampes, des trottoirs. La routine.'],
    },
    {
      ty: 'util',
      r: 'nationale',
      load: [180, 360],
      km: [1600, 3000],
      f: 'flat',
      req: ['eq', 3, 'Et on dort où ?'],
      j: ['famille Petit', 'surfeuse', 'jeune retraité'],
      t: ['On part six mois, sans hôtel. Un lit, un réchaud, et la mer au bout.'],
    },
    {
      ty: 'trac',
      r: 'chemin',
      load: [300, 800],
      km: [500, 1400],
      f: 'hill',
      j: ['céréalier', 'maraîchère', 'éleveur'],
      t: [
        "Il ne va jamais vite et il ne s'arrête jamais. C'est ça, un bon tracteur.",
        "La parcelle du haut, personne ne veut y monter. Moi, j'y sème.",
      ],
    },
    {
      ty: 'trac',
      r: 'cote',
      load: [200, 600],
      km: [600, 1500],
      f: 'hill',
      req: ['eq', 2, 'Sans chargeur, je lève les bottes comment ?'],
      j: ['entrepreneur', 'éleveuse'],
      t: ["Des bottes de foin à empiler tout l'été, et le fumier tout l'hiver."],
    },
    {
      ty: 'cam',
      r: 'nationale',
      load: [1500, 3400],
      km: [1400, 2800],
      f: 'flat',
      j: ['transporteur', 'grossiste', 'déménageur'],
      t: ["Quatre livraisons par jour. Arrêté, il me coûte plus cher qu'en route.", 'Du lourd, loin, souvent. Et que le chauffeur entende sa radio.'],
    },
    {
      ty: 'cam',
      r: 'cote',
      load: [1800, 3400],
      km: [1000, 2200],
      f: 'hill',
      req: ['eq', 1, 'Je vide trois tonnes à la pelle, peut-être ?'],
      j: ['terrassier', 'carrier'],
      t: ["Du gravier, du haut de la carrière jusqu'en bas, et on remonte à vide. Enfin, presque."],
    },
    {
      ty: 'bus',
      r: 'ville',
      load: [1000, 2200],
      km: [1400, 2800],
      f: 'flat',
      j: ['régie des transports', 'commune voisine'],
      t: ['Un arrêt toutes les trois minutes, seize heures par jour. Les gens ont des montres.'],
    },
    {
      ty: 'bus',
      r: 'col',
      load: [900, 1800],
      km: [1200, 2400],
      f: 'hill',
      req: ['eq', 1, 'Et les valises, sur les genoux ?'],
      j: ['agence de voyages', 'club de ski'],
      t: ["Quarante touristes et leurs valises, jusqu'en haut du col. Sans fumée dans la vitre arrière."],
    },
    {
      ty: 'camp',
      r: 'nationale',
      load: [200, 700],
      km: [900, 2600],
      f: 'flat',
      j: ['couple de retraités', 'famille nombreuse', 'photographe'],
      t: ['Trois mois devant nous, et personne ne nous attend nulle part.', "Cinq à bord, le chien, et une nationale jusqu'à la mer."],
    },
    {
      ty: 'camp',
      r: 'col',
      load: [200, 600],
      km: [700, 2000],
      f: 'hill',
      req: ['eq', 3, 'Avec ces petites roues ? Je vais plus loin que la route.'],
      j: ['géologue', 'grimpeuse'],
      t: ['Dormir au pied des parois, et repartir sans personne pour me pousser.'],
    },
    {
      ty: 'camp',
      r: 'mixte',
      load: [300, 800],
      km: [900, 2200],
      f: 'flat',
      req: ['eq', 2, 'Et les vélos, je les mets où ?'],
      j: ['loueur de vacances', 'club de cyclistes'],
      t: ["Les vélos derrière, la table dehors. Le reste, je m'en arrange."],
    },
    {
      ty: 'semi',
      r: 'nationale',
      load: [6000, 12000],
      km: [2600, 6000],
      f: 'flat',
      j: ['transporteur international', 'papeterie'],
      t: [
        "Mille kilomètres par nuit. À l'arrêt, elle me coûte plus cher que mon loyer.",
        'Vingt palettes, cinq pays, un chauffeur qui aime dormir bien.',
      ],
    },
    {
      ty: 'semi',
      r: 'cote',
      load: [5000, 11000],
      km: [2000, 4500],
      f: 'hill',
      req: ['eq', 1, 'Des fraises, au soleil, sous une bâche ?'],
      j: ['centrale de primeurs', 'laiterie'],
      t: ["Du froid de la vallée jusqu'à la ville, par le col, avant six heures."],
    },
    {
      ty: 'semi',
      r: 'nationale',
      load: [3500, 8000],
      km: [2000, 4800],
      f: 'flat',
      req: ['eq', 3, 'Mes voitures ne vont pas y aller par la route, tout de même.'],
      j: ['concessionnaire', 'écurie de course'],
      t: ['Des voitures neuves, sans une rayure, chez douze concessionnaires.'],
    },
    {
      ty: 'sup',
      r: 'nationale',
      load: [0, 20],
      km: [250, 700],
      f: 'flat',
      sport: 1,
      j: ['héritier', 'chirurgienne', 'joueur de tennis'],
      t: ['Je ne regarde pas le prix. Je regarde si on se retourne.', 'Mon associé a la sienne. La vôtre doit être devant.'],
    },
    {
      ty: 'sup',
      r: 'col',
      load: [0, 10],
      km: [150, 450],
      f: 'hill',
      sport: 1,
      j: ['collectionneuse', 'ancien pilote'],
      t: ['Quatorze lacets avant le petit déjeuner. Donnez-moi envie de me lever.'],
    },
    {
      ty: 'crea',
      r: 'nationale',
      load: [0, 30],
      km: [200, 700],
      f: 'flat',
      sport: 1,
      j: ['galeriste', 'couturière', 'armateur'],
      t: ["Je ne veux pas la même que mon voisin. Je veux celle qui n'existe pas.", 'On m’a dit que vous dessiniez. Montrez-moi.'],
    },
    {
      ty: 'crea',
      r: 'col',
      load: [0, 20],
      km: [150, 500],
      f: 'hill',
      sport: 1,
      j: ['cinéaste', 'collectionneur'],
      t: ['Elle sera dans mon prochain film. Elle doit être belle de dos, et monter le col pour de vrai.'],
    },
    {
      ty: 'crem',
      r: 'col',
      load: [0, 10],
      km: [150, 500],
      f: 'hill',
      sport: 1,
      j: ['photographe', 'chirurgien', 'ancienne championne'],
      t: ["J'en ai eu douze. Aucune n'était à moi. Faites-m'en une.", 'Je la garderai toute ma vie, alors prenez votre temps.'],
    },
    {
      ty: 'mono',
      r: 'col',
      load: [0, 0],
      km: [60, 160],
      f: 'hill',
      sport: 1,
      j: ['écurie privée', 'pilote pressée'],
      t: ['Une saison de courses de côte. Après chaque montée, on ouvre tout. Alors poussez.'],
    },
    {
      ty: 'mono',
      r: 'nationale',
      load: [0, 0],
      km: [60, 150],
      f: 'flat',
      sport: 1,
      j: ['écurie privée', 'ingénieur anglais'],
      t: ['La ligne droite fait un kilomètre. Je veux arriver au bout le premier.'],
    },
    {
      ty: 'mob moto auto',
      r: 'chemin',
      load: [15, 90],
      km: [250, 700],
      f: 'hill',
      j: ['éleveur', 'garde forestier', 'bûcheronne', 'trufficulteur'],
      t: ["Chez moi, il n'y a pas de route. Il y a l'idée d'une route.", 'De la boue six mois par an, des ornières le reste du temps.'],
    },
  ];
  /* ---- le moteur que les gens acceptent. s : 1 il refuse les autres, 0 il préfère et paie mieux ---- */
  const NRK = {
      th: () => 1,
      hy: (T) => T.hybp,
      el: (T) => T.elct,
      h2: (T) => T.pile || T.hcom,
      tu: (T) => T.turg,
      va: (T) => T.vape,
      ai: (T) => T.airc,
    },
    NRM = { th: 0, hy: 0.16, el: 0.22, h2: 0.5, tu: 0.28, va: 0.14, ai: 0.16 };
  const NRR = {
    th: { chemin: 2, col: 2, nationale: 2, cote: 1.4, mixte: 1, plat: 0.7, ville: 0.3 },
    hy: { chemin: 0.5, col: 1, nationale: 1.2, cote: 1.2, mixte: 1.8, plat: 1.5, ville: 2 },
    el: { chemin: 0.4, col: 0.5, nationale: 0.3, cote: 1, mixte: 1, plat: 1.8, ville: 3 },
    h2: { chemin: 0.2, col: 0.6, nationale: 1.6, cote: 0.5, mixte: 0.7, plat: 0.6, ville: 0.8 },
    tu: { chemin: 0.1, col: 0.3, nationale: 1, cote: 0.2, mixte: 0.2, plat: 0.4, ville: 0 },
    va: { chemin: 0.5, col: 0.1, nationale: 0.1, cote: 0.3, mixte: 0.5, plat: 0.5, ville: 0.2 },
    ai: { chemin: 0.1, col: 0.1, nationale: 0, cote: 0.3, mixte: 0.4, plat: 0.8, ville: 1 },
  };
  const NRT = {
    th: [
      "Un vrai moteur, qui sent l'essence. Le reste, je laisse ça aux grille-pain.",
      "Pas de prise, pas de pile : là où je vais, il n'y a qu'une pompe.",
      'Si ça tombe en panne, je veux pouvoir le réparer moi-même. Donc à essence ou diesel.',
    ],
    hy: [
      'Hybride, sinon rien : je veux la pompe pour partir loin et le courant pour les bouchons.',
      'Mon voisin a une hybride. Je veux la même, en mieux.',
      'Du thermique qui sait se taire dans le village, ça existe ?',
    ],
    el: [
      'Électrique. Je branche en rentrant et je ne veux plus voir une pompe.',
      "Le quartier interdit les fumées. Il me faut de l'électrique.",
      "Je pars à cinq heures. Que personne ne m'entende.",
    ],
    h2: [
      "À hydrogène, avec un plein en trois minutes. Je n'attends pas devant une prise.",
      "Zéro fumée et de l'autonomie. Vous voyez où je veux en venir.",
    ],
    tu: [
      'Une turbine. Je veux que les gens lèvent la tête en croyant voir un avion.',
      "On m'a dit que vous mettiez un réacteur là-dedans. Prouvez-le.",
    ],
    va: ['À vapeur, comme mon arrière-grand-père. Les touristes paient pour ça.', "Du bois, j'en ai plein la grange. Faites-la marcher au bois."],
    ai: [
      "À air comprimé : j'ai un compresseur, et rien ne doit brûler dans mon hangar.",
      "Dans la serre, pas une étincelle, pas une fumée. De l'air, juste de l'air.",
    ],
  };
  const NRG = {
    essence: { hy: 1.6, el: 1.5, th: 0.6 },
    propre: { el: 1.6, h2: 1.6, ai: 1.4, hy: 1.2, th: 0.5, tu: 0.3 },
    courant: { el: 0.4, th: 1.4, va: 1.3 },
    bruit: { th: 1.8, tu: 2, va: 1.6, el: 0.4 },
    vitesse: { th: 1.2, tu: 1.6 },
  };
  /* des essais avant l'heure : le client doit rester faisable avec ce que tu sais fabriquer */
  function wish(a, T, tr) {
    const K = Object.keys(NRK).filter((k) => NRK[k](T));
    if (K.length < 2 || a.eco || Math.random() < 0.42) return null;
    const G = NRG[tr] || {},
      W = K.map((k) => (NRR[k][a.r] ?? 0.5) * (G[k] ?? 1) * (a.sport ? ({ th: 2.5, tu: 1.5, el: 0.8 }[k] ?? 0.4) : 1));
    let x = Math.random() * W.reduce((p, q) => p + q, 0),
      i = 0;
    while (i < K.length - 1 && (x -= W[i]) > 0) i++;
    const k = K[i],
      st = Math.random() < (k == 'th' ? 0.45 : 0.6) ? 1 : 0,
      A =
        k == 'th'
          ? Math.random() < 0.35
            ? ['th', 'hy']
            : ['th']
          : k == 'hy'
            ? a.r == 'ville'
              ? ['hy', 'el']
              : ['hy']
            : k == 'el' && Math.random() < 0.35
              ? ['el', 'h2', 'ai']
              : [k];
    return { k, a: A, s: st, t: pick(NRT[k]) };
  }
  function moteur(o, T, k) {
    const un = (L) => pick(L.filter((q) => !q[1] || T[q[1]]))[0];
    if (k == 'hy') {
      o.hy = Math.round(rand(3, 7));
      o.hm = un([[0], [1, 'hser'], [2, 'hder'], [3, 'hrec']]);
    }
    if (k == 'el') {
      o.en = 1;
      o.em = un([[0], [1, 'asyn'], [1, 'asyn'], [2, 'aima'], [3, 'axia']]);
      o.eb = un([[0], [1, 'lith'], [1, 'lith'], [2, 'lfp'], [3, 'soli']]);
      o.es = 0;
    }
    if (k == 'h2') {
      if (T.pile) {
        o.en = 2;
        o.em = 1;
      } else {
        o.ca = 4;
        o.c = 9.5;
      }
    }
    const u = { tu: 3, va: 4, ai: 5 }[k];
    if (u) o.en = u;
    if (o.en) {
      o.pe = Math.round(rand(4, 8));
      o.be = Math.round(rand(3, 6));
    }
    return o;
  }
  const REF = Sim.TT({ velo: [46, 15, 400, 225], mob: [60, 36, 800, 730], moto: [98, 72, 1200, 2050], auto: [104, 66, 1800, 9300] }, 'vhkp');
  function trial(ty, T, a, nk) {
    const R = Sim.tt({ velo: [49, 49], mob: [49, 125], moto: [150, 480], auto: [450, 1500] }, ty, 'qq'),
      hill = a.f == 'hill',
      o = {
        cc: Math.round(rand(...R)),
        c: +rand(6.6, 9.2).toFixed(1),
        r: Math.round(rand(44, 66)) * 100,
        f: Math.round(rand(3, 8)),
        g: +Sim.tt({ velo: [11, 18], mob: [8, 13], moto: [5.5, 9.5], auto: [4.4, 8.5] }, ty, 'gg')
          .map((x) => x * (hill ? 1.12 : 0.9))
          .reduce((x, y) => rand(x, y))
          .toFixed(1),
        n: Sim.tt({ velo: 1, mob: 3, moto: 4, auto: 4 }, ty, '1'),
        a: 0.45,
        q: 3,
        sp: 4 + rand(0, 3),
        ep: 1.9,
      };
    if (Sim.TYPES[ty].b) {
      const d = Sim.TYPES[ty].def;
      o.r = Math.round((d.r * rand(0.88, 1.15)) / 50) * 50;
      o.n = d.n;
      o.e = d.e;
      o.cy = d.cy || 1;
      o.cf = d.cf || 0;
      o.sp = d.sp || 4;
      o.ep = d.ep || 1.9;
      o.tr = d.tr ?? 1;
      if (d.ds) o.ds = Math.min(d.ds, T.dact ? 3 : T.act ? 2 : T.soup ? 1 : 0);
      o.c = +(d.c * rand(0.94, 1.08)).toFixed(1);
    }
    o.cc = Math.min(o.cc, Sim.ccLim(ty, { cy: o.cy || 1 }, T).hi);
    if (a.req) o[a.req[0]] = a.req[1];
    if (Sim.car(ty)) {
      if (!Sim.TYPES[ty].b) {
        o.th = 1.1;
        if (a.r == 'chemin') o.tw = 1;
      }
    }
    if (T.gom && (a.wx || a.r == 'chemin') && ty != 'velo') o.tr = 2;
    if (T.soup && Math.random() < 0.5) o.ds = 1;
    if (T.act && Math.random() < 0.4) o.ds = 2;
    if (T.eau && Math.random() < 0.3) o.ro = 1;
    if (a.eco && T.diesel) {
      o.ca = 1;
      o.c = 10;
    }
    if (!nk || nk == 'th') return Sim.full(ty, o);
    const G = o.g;
    moteur(o, T, nk);
    const f = Sim.norme(Sim.full(ty, o));
    if (f.en) f.g = Sim.tt({ velo: 14, mob: 10, moto: 7.5, auto: 6.5 }, ty, 'g') * (a.f == 'hill' ? 1.15 : 0.95);
    return f;
  }
  /* ---- ce qui compte vraiment pour celui qui passe la porte. Les profils se contredisent : aucune machine ne plaît à tous ----
     pq : combien il paie, kq : la distance, vq : la part de vitesse qu'il garde, l : poids dans le tirage */
  const LEG = ['velo', 'mob', 'moto', 'auto', 'sup', 'mono', 'bug', 'quad', 'scoot', 'side', 'trip', 'crea', 'crem'];
  const PRO = {
    presse: {
      n: 'Pressé',
      l: 1.3,
      pq: 1.12,
      kq: 0.6,
      vq: 1.04,
      ok: () => 1,
      t: [
        'Le reste, je ne regarde même pas. La vitesse, oui.',
        "J'ai un pari à gagner avec mon beau-frère. Il roule vite, mon beau-frère.",
        'Si on me double, je vous la ramène.',
        'Elle peut être bruyante, raide et laide. Pas lente.',
        'Je paie pour arriver avant les autres, pas pour le voyage.',
        "J'ai chronométré la précédente. Je ne dirai pas le temps, j'ai honte.",
      ],
    },
    leger: {
      n: 'Léger',
      l: 1,
      pq: 1.08,
      kq: 0.8,
      vq: 0.9,
      ok: (ty) => LEG.includes(ty),
      t: [
        ['Le soir, je la porte sur mon dos, deux étages. Chaque kilo compte.', 'velo'],
        'Je la charge seule sur une remorque. Plus elle est légère, mieux je me porte.',
        ['Je la pousse à la main dans une cour pavée. Enlevez tout ce qui ne sert à rien.', 'velo mob moto scoot trip side quad'],
        'Je prends le bac, et le passeur pèse tout. Il fait payer au kilo.',
        "Un pont de bois, un vieux pont. Je préfère ne pas faire l'expérience.",
        'Mon ancienne était une enclume. Faites-moi une plume.',
      ],
    },
    calme: {
      n: 'Silencieux',
      l: 1,
      pq: 1.1,
      kq: 1,
      vq: 0.92,
      ok: () => 1,
      t: [
        'Je pars à quatre heures du matin et les voisins ont déjà signé une pétition.',
        'Je photographie des chevreuils. Ils ont de bonnes oreilles.',
        "Le petit dort enfin. Si vous le réveillez, c'est vous qui venez le bercer.",
        "J'habite en face du cimetière. Un peu de respect.",
        'Je veux entendre les oiseaux, et la radio. Dans cet ordre.',
        'Dans ma rue, le maire a mis un micro. Il note tout.',
      ],
    },
    doux: {
      n: 'Confort',
      l: 1,
      pq: 1.1,
      kq: 1,
      vq: 0.9,
      ok: (ty) => ty != 'mono',
      t: [
        'Le médecin a dit : plus de secousses. Je vous transmets.',
        'Je transporte des œufs. Vous voyez le problème.',
        "La dernière m'a fait tomber un plombage.",
        ['Ma mère monte avec moi. Elle a quatre-vingt-deux ans et elle donne son avis.', 'moto auto side util camp bus sup crea'],
        'Après une heure, je veux encore sentir mes mains.',
        "Je livre des gâteaux de mariage. À l'arrivée, il faut qu'ils aient encore trois étages.",
      ],
    },
    costaud: {
      n: 'Increvable',
      l: 1.1,
      pq: 1.16,
      kq: 1.9,
      vq: 0.9,
      ok: () => 1,
      t: [
        "Je n'ai pas de garage, pas d'outils, et aucune envie d'apprendre.",
        'Je la veux pour dix ans. Après, on verra pour la suivante.',
        "Mon père a gardé la sienne trente ans. J'ai une réputation à tenir.",
        'Peu importe sa vitesse. Le jour où elle me laisse en plan, je change de crèmerie.',
        'Là où je vais, le premier mécanicien est à deux jours de marche.',
        "Je ne fais pas l'entretien. Je vous le dis tout de suite, comme ça c'est dit.",
      ],
    },
    sobre: {
      n: 'Économe',
      l: 0.9,
      pq: 1.08,
      kq: 1.2,
      vq: 0.88,
      ok: () => 1,
      t: [
        "J'ai fait le compte : la précédente a bu le prix d'une vache.",
        "La pompe est à vingt kilomètres. J'aimerais y aller moins souvent.",
        'Je note chaque plein dans un cahier depuis 1971.',
        "Une goutte, c'est une goutte. Et mille gouttes, c'est un plein.",
        'Le pompiste connaît mon prénom. Ça doit cesser.',
      ],
    },
    budget: {
      n: 'Petit budget',
      l: 1.1,
      pq: 0.6,
      kq: 0.7,
      vq: 0.78,
      ok: (ty) => !['sup', 'mono'].includes(ty),
      t: [
        "J'ai cassé la tirelire. Il y avait surtout des boutons.",
        "Je n'ai pas beaucoup, mais je paie tout de suite.",
        'Du simple, du solide, du pas cher. Deux sur trois, ça me va.',
        "Elle n'a pas besoin d'être belle. Elle a besoin d'être dans mes moyens.",
        "C'est mon premier salaire. Il est petit.",
        'Gardez le chrome pour les autres.',
      ],
    },
    neige: {
      n: 'Hiver',
      l: 0.7,
      pq: 1.14,
      kq: 0.9,
      vq: 0.88,
      ok: (ty, T) => !!T.gom && ty != 'velo' && ty != 'mono' && ty != 'sup',
      t: [
        'Chez moi, la neige reste cinq mois. Le facteur, lui, ne reste pas.',
        "L'an dernier, on m'a retrouvé au printemps. Presque.",
        "Le chasse-neige passe après moi. C'est tout le problème.",
        'De la glace le matin, de la neige le soir, et du travail entre les deux.',
      ],
    },
  };
  /* ---- les habitués : chaque visite est un chapitre. q : ce qui compte ce jour-là ---- */
  const HIS = [
    {
      t: 'Le petit grandit',
      c: [
        ['doux', "Mon fils a neuf ans et il monte derrière moi. Sa mère m'a dit une seule chose : doucement."],
        ['budget', 'Le petit a seize ans. Il veut la sienne. Son compte en banque a seize ans aussi.'],
        ['presse', "Il s'est inscrit à une course sans me le dire. Je suis furieux. Faites-la rapide."],
        ['costaud', "Il part faire le tour du pays. Je dors mieux si je sais qu'elle ne s'arrête pas."],
      ],
      f: 'est rentré de son tour du pays, sans une panne. Son père raconte ça à tout le marché.',
    },
    {
      t: 'La boutique',
      c: [
        ['budget', "J'ouvre ma boutique lundi. J'ai trois clients et un emprunt."],
        ['calme', 'Ça marche ! Je livre avant le lever du jour maintenant, et la rue dort encore.'],
        ['sobre', "Je fais quatre tournées par jour. L'essence mange mon bénéfice."],
        ['costaud', "J'embauche. Celle-là, ce sera pour mon employé, et il n'est pas tendre."],
      ],
      f: 'ouvre une deuxième boutique. Sur la devanture, il y a une de tes machines.',
    },
    {
      t: 'Le vieux rival',
      c: [
        ['presse', "Gérard m'a battu dimanche. Devant tout le monde. Devant ma sœur."],
        ['leger', "J'ai regagné trois secondes. Il en manque deux. Enlevez du poids."],
        ['neige', "Il me défie sur la neige, maintenant. Il croit que j'ai peur."],
        ['presse', 'Dernière manche. Après ça, on se serre la main. Ou pas.'],
      ],
      f: 'a battu Gérard. Ils mangent ensemble tous les dimanches, maintenant.',
    },
    {
      t: 'Le grand voyage',
      c: [
        ['costaud', "J'ai tracé une ligne sur la carte. Elle traverse quatre pays. Il me faut du sérieux."],
        ['leger', 'Le prochain départ se fait en bateau, puis en barque. On la portera à deux.'],
        ['doux', "J'ai le dos cassé par les pistes, mais j'y retourne. Avec des ressorts, cette fois."],
        ['sobre', 'Le désert. Deux stations en mille kilomètres, et une des deux ment.'],
      ],
      f: 'a envoyé une carte postale du bout du monde. Ta machine est dessus, avec un chameau.',
    },
    {
      t: 'Les oiseaux',
      c: [
        ['calme', 'Je compte les oiseaux du marais. À chaque fois que je démarre, il y en a moins.'],
        ['leger', "Le marais est mou. Ce qui est lourd y reste. J'y ai déjà laissé une botte."],
        ['calme', "La grue cendrée est revenue. Une seule. Encore moins de bruit, s'il vous plaît."],
        ['neige', "Je les suis l'hiver, maintenant. Dans la neige, et sur la pointe des roues."],
      ],
      f: 'a compté deux cents grues cet hiver. La réserve porte le nom de ton garage sur un petit panneau.',
    },
    {
      t: 'La retraite',
      c: [
        ['doux', 'Je prends ma retraite vendredi. Je ne veux plus jamais être secoué.'],
        ['sobre', 'La pension est petite. Le réservoir aussi, du coup.'],
        ['calme', 'Je vais à la pêche. Les poissons ne supportaient pas la précédente.'],
        ['presse', "Je m'ennuie. Voilà, c'est dit. Refaites-moi quelque chose de dangereux."],
      ],
      f: "a pris un contrôle de vitesse, à soixante-dix ans. Il l'a fait encadrer.",
    },
  ];
  const COUL = [
    ['rouge', [0, 6]],
    ['bleue', [1, 7]],
    ['verte', [2, 9]],
    ['jaune ou orange', [3, 8]],
    ['noire', [4]],
    ['blanche', [5]],
  ];
  const tirePro = (ty, T) => {
    if (Math.random() < 0.1) return null;
    const L = Object.keys(PRO).filter((k) => PRO[k].ok(ty, T));
    let x = Math.random() * L.reduce((q, k) => q + PRO[k].l, 0);
    for (const k of L) if ((x -= PRO[k].l) <= 0) return k;
    return L[0];
  };
  /* ce qu'il refuse : la mesure, la limite et le sens. 'kg', 'db' au plus, 'cf' au moins */
  const MES = {
    kg: (ty, s) => Sim.poids(ty, s),
    db: (ty, s) => Sim.bruit(ty, s),
    cf: (ty, s) => Sim.confort(ty, s),
  };
  const manque = (c, s) =>
    Object.keys(MES).filter((k) => c[k] != null && (k == 'cf' ? MES.cf(c.ty, s) < c.cf - 0.001 : MES[k](c.ty, s) > c[k] + 0.001));
  function* client(ty, T, rep, tr, his) {
    let pr = his ? his.q : tirePro(ty, T);
    if (pr && !PRO[pr].ok(ty, T)) pr = 'costaud';
    const Q9 = pr ? PRO[pr] : { pq: 1, kq: 1, vq: 0.95 };
    let A = AR.filter(
      (a) =>
        a.ty.split(' ').includes(ty) &&
        (!a.need || T[a.need]) &&
        (!pr || ((a.sport || a.km[1] < 200) && !['tond', 'bug'].includes(ty) ? pr == 'presse' || pr == 'leger' : !a.eco && !a.wx)),
    );
    if (!A.length) A = AR.filter((a) => a.ty.split(' ').includes(ty) && (!a.need || T[a.need]));
    let best = null,
      a,
      w9;
    for (let q = 0; q < 14 && !(best && q > 6); q++) {
      a = best ? best.a : pick(A);
      if (!best) w9 = wish(a, T, tr);
      const load = best ? best.load : Math.round(rand(...a.load) * (ty == 'velo' ? 0.7 : 1)),
        km = best ? best.km : Math.max(50, Math.round((rand(...a.km) * Q9.kq) / 50) * 50),
        wx = a.wx || (pr == 'neige' ? { sn: 0.75 } : null),
        s = trial(ty, T, wx == a.wx ? a : { ...a, wx }, w9?.k);
      if (!s.en) {
        /* la machine d'essai va dans son sens : la demande reste faisable, mais serrée */
        if (pr == 'calme') {
          s.ke = 2;
          s.r = Math.round((s.r * rand(0.78, 0.95)) / 50) * 50;
        }
        if (pr == 'doux' || pr == 'sobre') s.r = Math.round((s.r * rand(0.74, 0.92)) / 50) * 50;
        if (pr == 'presse') s.r = Math.round((s.r * rand(1, 1.14)) / 50) * 50;
        if (pr == 'leger') {
          s.f = Math.max(1, s.f - Math.round(rand(0, 3)));
          s.cc = Math.round(s.cc * rand(0.55, 0.85));
        }
      }
      if (pr == 'doux') s.sp = rand(2, 4) | 0;
      s.d = Math.max(1, Math.min(10, Sim.hard(s.su, s.nc)));
      const o = yield* Sim.useG(ty, s, Sim.fresh(), Sim.ROUTE[a.r], load, km * 0.3, wx);
      yield;
      if (
        o.broken ||
        Math.max(...Object.values(o.w)) > 0.27 ||
        (a.f != 'flat' &&
          o.hill < REF[ty][1] * Math.min(1, Q9.vq) * (Sim.TYPES[ty].b ? (a.r == 'chemin' ? 0.05 : 0.3) : a.r == 'chemin' || a.req ? 0.3 : 0.55)) ||
        (a.f != 'hill' && o.flat < REF[ty][0] * Math.min(1, Q9.vq) * (Sim.TYPES[ty].b ? 0.5 : 0.72))
      )
        continue;
      const v =
        pr == 'leger'
          ? -Sim.poids(ty, s)
          : pr == 'calme'
            ? -Sim.bruit(ty, s)
            : pr == 'doux'
              ? Sim.confort(ty, s)
              : a.eco || pr == 'sobre'
                ? -o.conso
                : a.f == 'flat'
                  ? o.flat
                  : a.f == 'hill'
                    ? o.hill
                    : o.flat + o.hill * 1.4;
      if (!best || v > best.v) best = { v, a, load, km, o, w: w9, s, wx };
    }
    if (!best) return null;
    a = best.a;
    const R = REF[ty],
      c = {
        ty,
        gen: 1,
        n: his ? his.n : who(pick(a.j)),
        t: his
          ? his.t
          : (pr && Math.random() < 0.45 ? '' : pick(a.t) + ' ') +
            (pr ? pick(Q9.t.filter((x) => !x.pop || x[1].split(' ').includes(ty)).map((x) => (x.pop ? x[0] : x))) : ''),
        route: a.r,
        load: best.load,
        km: best.km,
      };
    c.t = c.t.trim();
    if (pr) c.pr = pr;
    if (a.f != 'hill') c.flat = Math.floor(best.o.flat * 0.95 * Q9.vq);
    if (a.f != 'flat') c.hill = Math.floor(best.o.hill * 0.93 * Q9.vq);
    if (pr == 'leger') c.kg = +(Sim.poids(ty, best.s) * 1.015).toFixed(Sim.poids(ty, best.s) < 100 ? 1 : 0);
    if (pr == 'calme') c.db = Math.ceil(Sim.bruit(ty, best.s) + 1);
    if (pr == 'doux') c.cf = Math.max(2, Math.floor((Sim.confort(ty, best.s) - 0.25) * 2) / 2);
    if (Math.random() < 0.22) c.co = (Math.random() * COUL.length) | 0;
    if (best.w) {
      c.nr = best.w;
      if ('el ai va'.includes(best.w.k) && best.w.s && Math.random() < 0.6) c.ray = Math.max(20, Math.floor((best.o.ray * 0.85) / 5) * 5);
    }
    if (best.wx) c.wx = best.wx;
    if (a.req) c.req = a.req;
    if (a.eco || pr == 'sobre') {
      c.conso = +(best.o.conso * 1.045).toFixed(1);
      if (a.eco) c.flat = Math.floor(best.o.flat * 0.9);
    }
    const d = Math.max((c.flat || 0) / R[0], (c.hill || 0) / R[1]) / Math.min(1, Q9.vq);
    c.pay =
      Math.round(
        (R[3] *
          (0.45 + 0.42 * Math.min(1.7, d) + (0.22 * c.km) / R[2] + (a.wx ? 0.15 : 0) + (a.req ? 0.1 : 0) + (a.eco ? 0.12 : 0)) *
          Q9.pq *
          (1 + (c.nr?.s ? NRM[c.nr.k] : 0)) *
          (1 + Math.min(0.35, rep * 0.0025))) /
          5,
      ) * 5;
    return c;
  }
  const LIV = ['Unie', 'Bandes', 'Deux tons', 'Camouflage', 'Damier', 'Numéro', 'Flammes', 'Dégradé', 'Éclair', 'Liserés', 'Rallye'];
  return { vuT, TREE, BR, FAM, FB, famA, depth, BIZ, DIV, RN, DX, event, RULE, legal, client, PRO, HIS, COUL, manque, MES, NRK, NRM, NRT, LIV, sr };
})();
if (typeof module !== 'undefined') module.exports = Plus;
