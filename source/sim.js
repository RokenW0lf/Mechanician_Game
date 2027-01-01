/* Simulation commune à tous les véhicules. Aucune « bonne valeur » n'est écrite :
   couple, chaleur, adhérence, traînée et usure sont calculés, et l'usage décide. */
const Sim = (() => {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  /* m = masse à vide avec pilote, cx = traînée (N par (m/s)²), R = rayon de roue, vd = vitesse prudente en descente */
  /* modèles de pièces : [nom, ce que ça change, savoir à dépenser pour le mettre au point (0 : acquis), effets].
     g force, pk régime du pic, wd largeur de plage, m kilos, ht refroidissement, kn marge avant cliquetis, wp wk wb wh usure piston, vilebrequin, bougie, transmission, fr rendement, vib vibrations, co consommation, cold gêne à froid, cut coupure de boîte */
  const MOD = {
    mi: [
      ['Alu moulé au silicium', 'Le piston de série. Il tient bien la chaleur et supporte un peu de cliquetis.', 0, {}],
      ['Alu forgé', 'Dense et souple : il encaisse les coups. Mais il gonfle vite à chaud, donne-lui du jeu.', 0, { wp: 0.86, pk: 0.02 }, , 5],
      ['Fonte', 'Presque inusable, et lourde : le moteur vibre et monte lentement en régime.', 0, { m: 0.8, pk: -0.07, wp: 0.6, vib: 1.12 }, , 1],
      [
        'Alu très chargé en silicium',
        'Gonfle très peu, il aime les moteurs qui chauffent. Un seul gros cliquetis peut le fendre.',
        10,
        { wp: 0.92 },
        ,
        4,
      ],
      ['Acier', 'Solide et très tenace, un peu lourd. Il garde la chaleur dans le moteur.', 28, { wp: 0.7, pk: -0.03, m: 0.35, ht: 0.95 }, , 9],
      ['Magnésium', "Le plus léger : le moteur bondit. Il s'use vite et serre tôt.", 0, { m: -0.4, pk: 0.06, wp: 1.5 }, 'magn', 12],
    ],
    ml: [
      ['Acier mi-dur', 'Le vilebrequin de tout le monde. Ni fragile, ni increvable.', 0, {}],
      ['Acier doux', "Il plie sans casser, mais ses portées s'usent vite. Le moins cher.", 0, {}],
      ['Acier trempé dur', 'Excellent tant que ça tourne lentement. À haut régime, il casse net.', 0, { wk: 0.52 }, , 2],
      ['Fonte à graphite', 'Avale les vibrations. Lourde, et un peu moins endurante.', 0, { vib: 0.9, m: 1.3, pk: -0.03, wk: 1.12 }],
      ['Acier au chrome-molybdène', 'Dur dehors, tenace dedans : il dure. Il coûte cher.', 16, { wk: 0.7 }, , 9],
      ['Titane', "Très léger, le moteur prend ses tours d'un coup. Ses portées fatiguent vite.", 0, { m: -1.8, pk: 0.05, wk: 1.25 }, 'tita', 16],
    ],
    mg: [
      ["Gomme d'origine", 'Celle du constructeur, un compromis en tout.', 0, {}],
      ['Caoutchouc naturel', "Tendre, il colle à la route et fond à vue d'œil.", 0, { mu: 0.02 }],
      ['Gomme longue distance', 'Dure très longtemps. Glisse plus tôt, surtout sous la pluie.', 0, { mu: -0.02, wt: 0.85 }, , 1],
      ['Gomme à la silice', 'La meilleure sous la pluie, et elle roule sans effort. Chère.', 22, { wt: 0.85, co: 0.985 }, , 6],
      ['Gomme de course', "Énorme accroche au sec. Elle s'use très vite et n'aime pas l'eau.", 26, { mu: 0.06, wt: 1.45 }, , 8],
      [
        "Nappes d'acier",
        "Une ceinture d'acier sous la gomme : le pneu garde sa forme et dure. Plus lourd, il cogne sur les trous.",
        0,
        { wt: 0.6, mu: 0.012, mv: 0.012, co: 0.975, sw: 1.05 },
        'radi',
        12,
      ],
      [
        "Carcasse d'aramide",
        "La même tenue que l'acier, sans le poids. Le prix fait mal.",
        0,
        { wt: 0.56, mu: 0.02, mv: -0.004, co: 0.98 },
        'arami',
        34,
      ],
      ['Deux gommes', 'Dure au milieu, tendre sur les bords. Elle colle en virage et dure en ligne droite.', 0, { wt: 0.74, mu: 0.045 }, 'bigo', 30],
      [
        'Increvable',
        "Des flancs si raides qu'elle roule à plat. Lourde, dure, et elle ne s'use presque pas.",
        0,
        { wt: 0.38, mu: -0.035, mv: 0.03, co: 1.03, sw: 1.12 },
        'incr',
        26,
      ],
    ],
    kh: [
      ['À chambre plate', 'La plus simple. Aucun défaut marqué, aucun talent non plus.', 0, {}],
      ['Hémisphérique', 'Respire fort à haut régime. Plus lourde, et elle garde la chaleur.', 0, { g: 1.05, pk: 0.03, m: 0.9, ht: 0.95 }],
      [
        'Haute à ailettes',
        'Reste fraîche dans les cols. Du poids en hauteur, et des démarrages froids plus longs.',
        0,
        { ht: 1.13, m: 1.3, cold: 1.25 },
      ],
      ['En toit', 'Très vive en haut, creuse en bas.', 12, { g: 1.06, pk: 0.05, wd: 0.92 }],
      ['À chasse', 'Repousse le cliquetis : tu peux comprimer davantage. Le piston chauffe plus.', 18, { kn: 0.75, ht: 0.95, wp: 1.15 }],
    ],
    kc: [
      ['Ailettes carrées', 'Le cylindre de tout le monde.', 0, {}],
      ['Ailettes rondes', 'Plus léger, un peu moins bien refroidi.', 0, { m: -0.8, ht: 0.94 }],
      ['En soleil', 'De grandes ailettes debout. Très frais, plus lourd, long à chauffer.', 0, { ht: 1.14, m: 1.4, cold: 1.2 }],
      ['À chemise acier', 'Le piston dure longtemps. Lourd, et la chaleur sort mal.', 10, { wp: 0.72, ht: 0.93, m: 1 }],
      ['Revêtu', 'Léger et glissant. Déteste le cliquetis.', 22, { wp: 0.85, g: 1.015, m: -0.5, kn: -0.35 }],
    ],
    kp: [
      ['Plat', 'Neutre et solide.', 0, {}],
      ['Bombé', 'Pousse plus, mais cliquette plus tôt.', 0, { g: 1.035, kn: -0.4 }],
      ['Creux', "Tolère un mauvais réglage, au prix d'un peu de force.", 0, { g: 0.975, kn: 0.5 }],
      ['À jupe courte', "Glisse mieux et monte plus haut. Il bat dans le cylindre et s'use.", 14, { fr: 1.02, pk: 0.03, wp: 1.3 }],
      ['À segments larges', 'Étanche et endurant, il frotte davantage.', 9, { wp: 0.72, fr: 0.98 }],
    ],
    kk: [
      ['Assemblé', 'Trois morceaux emmanchés. Ça fait le travail.', 0, {}],
      ['À volants pleins', 'Tourne rond et tire à bas régime. Lourd, monte lentement.', 0, { wd: 1.1, pk: -0.05, m: 2, vib: 0.88 }],
      ['Ajouré', 'Léger et vif. Il vibre plus et fatigue.', 0, { pk: 0.05, wd: 0.94, m: -1.1, wk: 1.25, vib: 1.05 }],
      ["Forgé d'un bloc", 'Très solide, plus lourd, plus dur à lancer à froid.', 20, { wk: 0.68, m: 1.1, cold: 1.15 }],
      ['Équilibré', 'Des masses rapportées avalent les vibrations. Perd un peu de nervosité.', 26, { vib: 0.76, m: 0.7, g: 0.985 }],
    ],
    ki: [
      ['À filtre rond', 'Simple et propre.', 0, {}],
      ['Cornet ouvert', "Aucun filtre : plus d'air en haut, et la poussière use le piston.", 0, { g: 1.035, pk: 0.05, wd: 0.95, wp: 1.3 }],
      ['Pipe longue', "Remplit bien à bas régime, s'essouffle en haut.", 0, { g: 1.02, pk: -0.07 }],
      ['Double corps', "Beaucoup d'air partout. Boit et pèse.", 16, { g: 1.06, co: 1.12, m: 0.8 }],
      ['Boîte à air', "Protège le moteur, l'étouffe un peu.", 8, { wp: 0.74, g: 0.975, m: 0.6 }],
    ],
    ke: [
      ['Petit silencieux', 'Discret, sans surprise.', 0, {}],
      ['Tube droit', 'Léger et bruyant. Un peu plus de force, un peu plus de soif.', 0, { g: 1.025, pk: 0.03, m: -0.9, co: 1.04 }],
      ['Grand silencieux', 'Coupleux et sobre. Il est lourd et bride le haut.', 0, { pk: -0.05, wd: 1.05, g: 0.985, co: 0.95, m: 1.4 }],
      ['Mégaphone', 'Une vraie claque en haut du compte-tours, rien en dessous.', 14, { g: 1.06, pk: 0.07, wd: 0.88 }],
      ['Relevé', "Passe loin de la boue et de l'eau, dégage la chaleur. Du poids en hauteur.", 9, { ht: 1.05, m: 0.7, g: 0.99 }],
    ],
    ko: [
      ['Moyenne', 'Un indice passe-partout.', 0, {}],
      ['Froide', "Évacue la chaleur et retarde le cliquetis. S'encrasse si le moteur ne chauffe pas.", 0, { kn: 0.4, wb: 1.35, cold: 1.2 }],
      ['Chaude', 'Démarre bien et reste propre. Cliquette plus tôt.', 0, { kn: -0.4, wb: 0.7, cold: 0.75 }],
      ['À pointe fine', 'Dure très longtemps. Fragile au cliquetis.', 12, { wb: 0.4, kn: -0.15 }],
    ],
    ka: [
      ['Volant magnétique', 'Sans batterie, léger. Étincelle faible à froid.', 0, {}],
      ['Batterie et bobine', 'Démarre au quart de tour. Du poids en plus.', 0, { cold: 0.65, m: 1.6 }],
      [
        'Double allumage',
        'Deux bougies par cylindre : brûle mieux, cliquette moins. Deux fois plus de bougies à user.',
        15,
        { kn: 0.55, g: 1.015, wb: 1.5, m: 0.6 },
      ],
      ['À masselottes', "L'avance suit le régime : plage plus large. Mécanique délicate.", 12, { wd: 1.07, wk: 1.08 }],
      ['Électronique', 'Précis et sobre. Il craint la chaleur, et il est grognon par grand froid.', 28, { co: 0.94, wb: 0.7, ht: 0.94, cold: 1.1 }],
      [
        'Préchambre',
        'Une petite chambre crache des jets de feu dans la grande : tout brûle, même un mélange pauvre. Démarrages à froid pénibles, bougies vite cuites.',
        0,
        { co: 0.9, kn: 0.45, wb: 1.6, cold: 1.4 },
        'prec',
        24,
      ],
    ],
    cr: [
      ['Aucun', "Le châssis tel qu'il sort du gabarit.", 0, {}],
      ['Goussets', 'Des triangles de tôle soudés dans chaque angle. Simple, lourd, efficace.', 8, { sw: 0.82, mv: 0.008 }, , 6],
      [
        'Soudures recuites',
        "On réchauffe chaque soudure pour qu'elle ne casse plus net. Aucun poids en plus, des heures de travail.",
        0,
        { sw: 0.7 },
        'recu',
        18,
      ],
      ['Double berceau', 'Un second tube sous le premier. Très solide, et lourd.', 0, { sw: 0.54, mv: 0.022 }, 'berc', 24],
      [
        'Treillis',
        'Beaucoup de petits tubes au chrome-molybdène, tous tirés ou poussés, jamais pliés. Léger et raide.',
        0,
        { sw: 0.5, mv: -0.004, mu: 0.008 },
        'trei',
        48,
      ],
      [
        'Caisson riveté',
        "Des plaques d'aluminium collées et rivetées. Le plus raide, le plus durable. Une bosse se répare mal.",
        0,
        { sw: 0.4, mv: 0.004, mu: 0.014 },
        'cais',
        66,
      ],
    ],
    kg: [
      ['Chaîne', 'Bon rendement, à surveiller.', 0, {}],
      ['Courroie', 'Silencieuse et légère. Elle patine un peu.', 0, { fr: 0.98, wh: 0.7, m: -0.5 }],
      ['Chaîne fine', "De course : presque aucune perte, elle s'use vite.", 0, { fr: 1.018, wh: 1.7, m: -0.4 }],
      ['Chaîne à joints', 'Graissée à vie, un peu plus dure à entraîner.', 10, { fr: 0.988, wh: 0.5, m: 0.3 }],
      ['Arbre et cardan', 'Presque inusable. Lourd, et il mange de la force.', 24, { fr: 0.945, wh: 0.2, m: 3.5 }],
      [
        'Chaîne double',
        'Deux rangées de maillons côte à côte. Elle encaisse tout, et elle frotte deux fois.',
        0,
        { fr: 0.978, wh: 0.32, m: 1.3 },
        'dupl',
        14,
      ],
      [
        "Courroie d'aramide",
        "Des fibres plus solides que l'acier dans du caoutchouc. Silencieuse, propre, chère. Un gravillon l'entaille.",
        0,
        { fr: 0.99, wh: 0.3, m: 0.1, ch: 0.008 },
        'arami',
        30,
      ],
      [
        'Cardan forgé',
        "L'arbre d'un tracteur, usiné comme une montre. Il dure plus que la machine. Il pèse.",
        0,
        { fr: 0.955, wh: 0.11, m: 5 },
        'cfor',
        46,
      ],
    ],
    kl: [
      ['Lisse', 'Un carter simple.', 0, {}],
      ['Nervuré', "Refroidit l'huile, pèse un peu.", 0, { ht: 1.05, m: 0.8 }],
      ['Ajouré', 'Allégé au maximum. Il plie, et le vilebrequin le sent.', 0, { m: -1.5, wk: 1.18 }],
      ["Grande réserve d'huile", 'Tout baigne, tout dure. Lourd et long à chauffer.', 9, { wp: 0.88, wk: 0.86, m: 1.9, cold: 1.2 }],
      ['Carter sec', "L'huile est dans un bidon à part : frais et sûr en haut régime. Lourd.", 24, { ht: 1.06, wk: 0.84, m: 1.5 }],
    ],
    kx: [
      ['À baladeurs', 'Les pignons glissent. Une petite coupure à chaque passage.', 0, {}],
      ['À crabots', 'Passe en un éclair, et casse ses dents.', 0, { cut: 0.14, wh: 1.35 }],
      ['Synchronisée', 'Douce avec la mécanique, plus lente.', 0, { cut: 0.38, wh: 0.72, m: 0.9 }],
      ['À poulies', 'Ne coupe jamais la force. La courroie en perd en route.', 18, { cut: 0, fr: 0.94, m: 1.2 }],
      [
        'Pignons cémentés',
        "Durs dehors, tenaces dedans. Ils s'usent bien moins, et la boîte pèse un peu plus.",
        0,
        { cut: 0.3, wh: 0.55, m: 0.6 },
        'ceme',
        20,
      ],
      [
        'Taille hélicoïdale',
        'Des dents en biais, toujours deux en prise : douce et presque inusable. Elles poussent de côté et en perdent un peu.',
        0,
        { cut: 0.34, wh: 0.36, fr: 0.983, m: 1.6 },
        'heli',
        38,
      ],
    ],
    /* pièces nouvelles : [nom, texte, prix en savoir, effets, recherche, prix de fabrication, condition] */
    en: [
      ['Moteur à pistons', 'Un réservoir, des explosions, un pot. Des centaines de réglages.', 0, {}],
      [
        'Électrique',
        "Un rotor, une batterie, aucune vitesse à passer. Toute la force dès l'arrêt, presque pas de bruit. Le poids et l'autonomie dépendent de la batterie.",
        0,
        {},
        'elct',
        40,
      ],
      [
        'Pile à hydrogène',
        "Une pile fabrique le courant en route : léger, plein fait en trois minutes, autonomie énorme. Moins de force, hors de prix, et la pile s'encrasse.",
        0,
        {},
        'pile',
        130,
      ],
      [
        'Turbine à gaz',
        "Un réacteur sur roues : presque aucun poids, aucune vibration, et elle brûle n'importe quoi. Elle met deux secondes à répondre et boit même à l'arrêt.",
        0,
        {},
        'turg',
        95,
      ],
      [
        'À vapeur',
        "Une chaudière, de l'eau, du feu. Toute la force dès l'arrêt, et le plein ne coûte presque rien. Lourd, lent à chauffer, vite essoufflé dans les longues côtes.",
        0,
        {},
        'vape',
        26,
      ],
      [
        'Air comprimé',
        "Des bouteilles gonflées à trois cents bars. Rien ne chauffe, presque rien ne s'use, le plein est donné. Il va peu loin, et il givre.",
        0,
        {},
        'airc',
        18,
      ],
    ],
    hm: [
      [
        'Parallèle',
        'Le moteur électrique aide le moteur à pistons au démarrage et en côte. Tu gardes ta boîte de vitesses. Simple, léger, un peu plus sobre.',
        0,
        {},
      ],
      [
        'En série',
        "Le moteur à pistons ne touche plus les roues : il tourne rond et fait du courant. Donc plus de boîte de vitesses : il s'use peu. Tout ce courant transformé se paie à grande vitesse.",
        0,
        { mv: 0.05, wk: 0.8, wp: 0.85, wh: 1.5 },
        'hser',
        24,
      ],
      [
        'À dérivation',
        "Un train de pignons mélange les deux forces en permanence et remplace la boîte de vitesses : le plus sobre sur la route. Compliqué, cher, et le train d'engrenages souffre.",
        0,
        { mv: 0.026, wh: 1.3 },
        'hder',
        48,
      ],
      [
        'Rechargeable',
        'Une grosse batterie branchée la nuit : les premiers kilomètres sans une goutte. Le reste du temps, tu la traînes.',
        0,
        { mv: 0.012, ch: 0.015 },
        'hrec',
        36,
      ],
    ],
    um: [
      ['Un seul arbre', "Simple et solide. Il faut attendre qu'elle monte en régime.", 0, {}],
      [
        'Deux arbres',
        "La turbine des roues tourne seule : elle pousse dès l'arrêt et répond deux fois plus vite. Plus lourde.",
        0,
        { mv: 0.008 },
        'turb2',
        30,
      ],
      ['Aubes en céramique', "Elle tourne plus chaud, donc elle boit moins. Un gravillon avalé, et c'est fini.", 0, {}, 'turb2', 44],
      [
        'À détonation tournante',
        'Une onde de choc fait le tour de la chambre vingt mille fois par seconde. Un tiers de force en plus, moins de kérosène, elle répond vite. Elle use sa chambre et réveille tout le quartier.',
        0,
        {},
        'deto',
        120,
      ],
    ],
    ut: [
      ['Échappement direct', 'Toute la chaleur part derrière.', 0, {}],
      [
        'Échangeur tournant',
        "Les gaz réchauffent l'air qui entre : un tiers de carburant en moins. Lourd, et elle répond encore plus lentement.",
        0,
        { mv: 0.02 },
        'turb2',
        26,
      ],
    ],
    uv: [
      ['Simple effet', "La vapeur pousse d'un seul côté du piston. Rustique.", 0, {}],
      ['Double effet', "Elle pousse à l'aller et au retour : bien plus de force, et la chaudière se vide plus vite.", 0, {}, 'vape2', 8],
      ['Compound', 'La vapeur travaille deux fois, dans un petit cylindre puis dans un grand. Sobre, long et lourd.', 0, { mv: 0.02 }, 'vape2', 18],
    ],
    vz: [
      ['À tubes de fumée', "Une grosse réserve d'eau bouillante : elle encaisse les côtes. Une demi-heure de chauffe, et du poids.", 0, {}],
      ["À tubes d'eau", "L'eau court dans les tubes, le feu autour. Elle monte plus vite et pèse moins, avec moins de réserve.", 0, {}, 'vape2', 14],
      [
        'Éclair',
        "Un seul long serpentin. Prête en quarante secondes, très légère. Aucune réserve : la pression tombe dès que tu forces, et le tube s'entartre.",
        0,
        {},
        'vape2',
        28,
      ],
    ],
    vy: [
      ["À l'air libre", "La vapeur sort par la cheminée et tire sur le feu. Bruyant, et l'eau s'en va avec.", 0, {}],
      ["Réchauffeur d'eau", "La vapeur usée réchauffe l'eau avant la chaudière : un peu moins de combustible.", 0, { mv: 0.008 }, 'vape2', 12],
      [
        'Condenseur',
        'Un radiateur retransforme la vapeur en eau. Presque silencieux, il va presque deux fois plus loin. Lourd, il prend le vent et freine le piston.',
        0,
        { mv: 0.03, cx: 1.02 },
        'vape2',
        26,
      ],
    ],
    uf: [
      ['Bois', 'Gratuit ou presque. Il chauffe doucement et prend de la place.', 0, {}],
      ['Charbon', 'Il chauffe fort. La suie encrasse le foyer.', 0, {}],
      ['Fioul', 'Prêt en dix secondes, propre. Il faut le payer.', 0, {}, 'vape2', 6],
    ],
    ua: [
      ['À pistons', "Un vieux moteur retourné : l'air entre, le piston descend.", 0, {}],
      ['À palettes', "Minuscule, il tourne vite. Les palettes frottent et l'air fuit.", 0, { mv: -0.006 }, 'airc2', 10],
      ['À deux étages', "L'air se détend deux fois : bien plus de kilomètres, et du poids.", 0, { mv: 0.014 }, 'airc2', 22],
    ],
    uh: [
      ['Air froid', "En se détendant, l'air gèle tout. À pleine charge, le moteur givre.", 0, {}],
      ['Air ambiant', "Un radiateur réchauffe l'air entre deux étages. L'hiver, il ne sert à rien.", 0, { mv: 0.005, cx: 1.012 }, 'airc2', 6],
      [
        'Brûleur',
        "Une petite flamme réchauffe l'air : un quart d'autonomie en plus, jamais de givre. Ce n'est plus tout à fait propre.",
        0,
        { mv: 0.006 },
        'airc2',
        14,
      ],
    ],
    em: [
      ['À charbons', 'Le plus simple. Il chauffe, gaspille un cinquième du courant, et ses charbons fondent.', 0, {}],
      ['Asynchrone', "Du cuivre et du fer, rien d'autre. Increvable, lourd, correct en rendement.", 0, {}, 'asyn', 14],
      ['Aimants permanents', 'Petit et très efficace, il tourne haut. Les aimants coûtent cher et craignent la chaleur.', 0, {}, 'aima', 38],
      ['Flux axial', 'Une galette : un couple énorme pour presque aucun poids. Il plafonne tôt en vitesse.', 0, {}, 'axia', 70],
    ],
    eb: [
      ['Plomb', 'Celle de ton grand-père. Presque donnée, très lourde, morte après peu de recharges.', 0, {}],
      ['Lithium', "Quatre fois plus légère. Elle n'aime ni le gel ni la chaleur.", 0, {}, 'lith', 0],
      ['Fer-phosphate', 'Moins dense, mais elle encaisse des années de recharges. Le froid la coupe en deux.', 0, {}, 'lfp', 0],
      ['Solide', 'La plus légère, la plus puissante, et le froid ne lui fait rien. Un prix de bijou.', 0, {}, 'soli', 0],
    ],
    es: [
      [
        'Dans le coffre',
        "Aucune structure à changer. Le poids est haut et à l'arrière, et il mange la place : six crans de batterie au plus.",
        0,
        {},
      ],
      [
        'Châssis plancher',
        'La batterie devient le fond du véhicule : poids au ras du sol, coffre libre, caisse plus rigide. Le châssis est lourd, et une batterie fatiguée coûte bien plus cher à sortir.',
        0,
        {},
        'plch',
        42,
      ],
    ],
    ew: [
      ['Fil rond', 'Des spires enroulées à la main. Du vide entre les fils, donc un peu de chaleur perdue.', 0, {}],
      [
        'Épingles carrées',
        'Des barres de cuivre bien serrées : plus de force et moins de chaleur. À haute vitesse, le courant se tasse au bord et il gaspille.',
        0,
        { mv: 0.002 },
        'epin',
        16,
      ],
      [
        'Fil torsadé',
        'Des centaines de brins isolés : il reste sobre à fond de compteur. Moins de cuivre, donc un peu moins de force.',
        0,
        {},
        'epin',
        22,
      ],
    ],
    eo: [
      ['À transistors', 'Il hache le courant cinq mille fois par seconde. Il chauffe, ses radiateurs sont gros.', 0, {}],
      ['Carbure de silicium', 'Presque aucune perte : quelques kilomètres de plus par charge. Très cher.', 0, { mv: -0.002 }, 'sicc', 34],
      [
        'À surpuissance',
        'Il pousse un cinquième de courant en plus, tout le temps. Le moteur chauffe et la batterie vieillit plus vite.',
        0,
        { mv: 0.004 },
        'sicc',
        20,
      ],
    ],
    eu: [
      ['96 volts', "Gros câbles, petites étincelles. La batterie ne peut pas tout donner d'un coup.", 0, {}],
      [
        '400 volts',
        "Des câbles deux fois plus fins, et la batterie donne plus fort. L'isolant du bobinage vieillit un peu.",
        0,
        { mv: -0.004 },
        'hten',
        14,
      ],
      [
        '800 volts',
        "La batterie donne tout ce qu'elle a. L'isolant souffre, et cent cellules en file : la plus faible fatigue les autres.",
        0,
        { mv: -0.007 },
        'hten',
        36,
      ],
    ],
    ey: [
      ['Un fusible', 'Rien ne surveille les cellules.', 0, {}],
      [
        'Équilibrage',
        'Une carte égalise les cellules : elles durent bien plus longtemps. Elle consomme un filet de courant.',
        0,
        { mv: 0.001 },
        'gbat',
        10,
      ],
      [
        'Chauffage',
        "Des nappes chauffantes : l'hiver ne coupe presque plus l'autonomie. Elles vident un peu la batterie par temps froid.",
        0,
        { mv: 0.003 },
        'gbat',
        14,
      ],
      ["Plaque d'eau froide", "De l'eau sous les cellules : elles encaissent les gros courants. Du poids, une pompe.", 0, { mv: 0.009 }, 'gbat', 24],
    ],
    e1: [
      ['Tôles épaisses', "Un empilage de tôles d'un millimètre. Donné, mais le champ magnétique y tourne en rond et chauffe à haute vitesse.", 0, {}],
      [
        'Tôles fines',
        'Cinq fois plus de feuilles, trois fois moins de courants perdus. Il reste sobre à fond de compteur. Un peu moins de fer, donc un peu moins de force.',
        0,
        {},
        'tole',
        12,
      ],
      [
        'Ruban amorphe',
        "Un métal figé avant d'avoir pu cristalliser : presque aucune perte, à toutes les vitesses. Fragile, il supporte mal les vibrations.",
        0,
        {},
        'tole',
        34,
      ],
    ],
    e2: [
      ["Billes d'acier", 'Des roulements de catalogue. Ils tiennent, sans plus.', 0, {}],
      [
        'Billes en céramique',
        "Elles ne chauffent pas et ne laissent pas passer le courant : l'arbre dure bien plus longtemps. Un choc les fêle, la transmission encaisse à leur place.",
        0,
        { wh: 1.12 },
        'roum',
        16,
      ],
      [
        'Paliers magnétiques',
        "L'arbre flotte, rien ne se touche. Il faut du courant en permanence pour le tenir, même à l'arrêt, et des bobines en plus.",
        0,
        { mv: 0.007 },
        'roum',
        44,
      ],
    ],
    e3: [
      ['En créneaux', "Le courant passe d'une bobine à l'autre, sec. Un peu plus de force en bas, un grognement, et des pertes partout.", 0, {}],
      ['En sinus', 'Une onde douce dans chaque bobine : silencieux et sobre. Un peu de force en moins.', 0, {}, 'vect', 10],
      [
        'Défluxage',
        "Le calculateur affaiblit le champ à haute vitesse : il continue de pousser là où les autres s'essoufflent. En bas, il est ordinaire, et il chauffe.",
        0,
        {},
        'vect',
        24,
      ],
    ],
    e4: [
      ['Cylindriques', 'Des milliers de petites piles rondes. Solides et faciles à refroidir, avec du vide entre elles.', 0, {}],
      [
        'En sachets',
        "Souples et empilées sans perdre de place : plus d'énergie au même endroit. Elles gonflent et vieillissent plus vite.",
        0,
        { mv: -0.003 },
        'cel',
        14,
      ],
      ['Prismatiques', "De gros blocs à coque d'aluminium. Ils durent, mais ils pèsent et donnent moins fort.", 0, { mv: 0.006 }, 'cel', 10],
    ],
    e5: [
      ['Aluminium', 'Léger, il évacue bien la chaleur.', 0, {}],
      ['Fonte', "Lourde et presque donnée. Elle ne bouge pas : l'arbre reste droit et dure plus longtemps. La chaleur sort mal.", 0, { mv: 0.012 }],
      ['Magnésium', "Le plus léger. Il plie un peu, et il ne supporte pas d'être très chaud.", 0, { mv: -0.006 }, 'isol', 20],
    ],
    e6: [
      ['Vernis', 'Une couche de vernis sur le fil. Le moteur doit rester sous sa limite.', 0, {}],
      ['Résine coulée', 'Les bobines sont noyées dans la résine : plus rien ne vibre, tout dure. La chaleur, elle, reste dedans.', 0, {}, 'isol', 9],
      [
        'Mica',
        "L'isolant des locomotives : il encaisse trente-cinq degrés de plus. Il prend la place du cuivre, donc moins de force.",
        0,
        {},
        'isol',
        18,
      ],
    ],
    e7: [
      ['En étoile', "Les trois bobines se rejoignent au centre. Du couple dès l'arrêt, il s'essouffle un peu plus tôt.", 0, {}],
      ['En triangle', 'Bouclées entre elles : il pousse longtemps en haut, il démarre plus mollement.', 0, {}, null, 4],
      [
        'Bascule',
        "Un contacteur passe de l'étoile au triangle en roulant. Le meilleur des deux, un claquement au passage, et une pièce qui grille.",
        0,
        { mv: 0.004, wh: 1.15 },
        'vect',
        26,
      ],
    ],
    p1: [
      ['Membrane épaisse', 'Solide, elle dure des années. Les protons la traversent lentement.', 0, {}],
      ['Membrane fine', 'Le courant passe bien mieux : plus de force, plus de kilomètres. Elle se perce plus vite.', 0, {}, 'memb', 30],
      [
        'Haute température',
        'Elle travaille à cent soixante degrés et se refroidit toute seule. Le démarrage à froid lui coûte cher.',
        0,
        {},
        'memb',
        36,
      ],
    ],
    p2: [
      ['Air libre', "La pile respire toute seule. Rien à nourrir, mais elle s'étouffe quand tu demandes tout.", 0, {}],
      ['Souffleur', "Un ventilateur pousse l'air dedans. Il consomme un peu en permanence.", 0, { mv: 0.003 }, 'souh', 12],
      [
        'Compresseur centrifuge',
        "Deux fois plus d'oxygène dans la pile : une force d'avance. Il siffle, il avale du courant et il pèse.",
        0,
        { mv: 0.008 },
        'souh',
        38,
      ],
    ],
    p3: [
      ['Composite 350 bar', "Le réservoir ordinaire de l'hydrogène.", 0, {}],
      [
        'Carbone 700 bar',
        'Presque deux fois plus de gaz dans la même bouteille. Très cher, et la vanne travaille dur.',
        0,
        { mv: 0.006 },
        'stoh',
        46,
      ],
      [
        'Hydrures en acier',
        'Une poudre de métal boit le gaz comme une éponge, à basse pression. Increvable et très lourde.',
        0,
        { mv: 0.055 },
        'stoh',
        22,
      ],
      ['Liquide à −253 °C', "Le plus de kilomètres pour le moins de poids. Il s'évapore, même à l'arrêt.", 0, { mv: -0.01 }, 'stoh', 60],
    ],
    p4: [
      ['Rien', 'La pile fait tout. Elle répond à chaque coup de pédale, et ça la fatigue.', 0, {}],
      [
        'Petite batterie',
        "Elle donne le coup de pouce au démarrage et garde l'énergie du freinage. La pile, elle, travaille tranquille.",
        0,
        { mv: 0.018 },
        'tamp',
        22,
      ],
      [
        'Supercondensateurs',
        'Une décharge énorme pendant quelques secondes, sans jamais vieillir. Ils se vident tout seuls.',
        0,
        { mv: 0.011 },
        'tamp',
        40,
      ],
    ],
    p5: [
      ['Aucun', "La membrane s'assèche quand il fait chaud : elle vieillit.", 0, {}],
      [
        'Barboteur',
        "L'air passe dans un peu d'eau. La membrane reste souple et dure plus longtemps. L'hiver, l'eau gèle.",
        0,
        { mv: 0.005 },
        'souh',
        8,
      ],
      [
        'Échangeur à fibres',
        "Il reprend l'humidité de sa propre vapeur. Rien à remplir, un peu d'air perdu au passage.",
        0,
        { mv: 0.002 },
        'souh',
        24,
      ],
    ],
    p6: [
      ['Graphite', 'Épaisses et cassantes, elles ne rouillent jamais.', 0, {}],
      ['Acier embouti', "Fines et légères. L'acide les ronge peu à peu.", 0, { mv: -0.009 }, 'memb', 10],
      ['Titane', 'Fines et inusables. Le titane conduit mal, et il coûte une fortune.', 0, { mv: -0.009 }, 'memb', 48],
    ],
    t1: [
      ['Axial', "Des étages d'aubes l'un derrière l'autre. Il comprime bien, et le moindre gravier l'abîme.", 0, {}],
      ['Centrifuge', 'Une seule roue massive. Court, robuste, il répond vite. Il comprime moins bien.', 0, { mv: -0.003 }],
      ['Mixte', "Trois étages d'aubes, puis une roue. Le meilleur rendement, plus lourd et plus lent à lancer.", 0, { mv: 0.008 }, 'comt', 34],
    ],
    t2: [
      ['Tubes séparés', "Huit petits foyers autour de l'arbre. Faciles à réparer, ils chauffent les aubes par paquets.", 0, {}],
      [
        'Annulaire',
        'Un seul anneau de feu : plus court, plus léger, une chaleur régulière. Une fissure, et tout est à changer.',
        0,
        { mv: -0.004 },
        'comt',
        22,
      ],
      [
        'Prémélange',
        "L'air et le kérosène se mélangent avant de brûler : sobre et propre. La flamme s'éteint facilement, l'injection travaille dur.",
        0,
        {},
        'refa',
        30,
      ],
    ],
    t3: [
      ['Métal nu', 'Rien ne protège les aubes. Garde-les au-dessous de leur limite.', 0, {}],
      [
        "Film d'air",
        "Des trous minuscules soufflent de l'air frais sur chaque aube : soixante-dix degrés de marge. Cet air ne pousse plus.",
        0,
        {},
        'refa',
        36,
      ],
      ['Monocristal', "Chaque aube pousse d'un seul cristal. Elle dure deux fois plus longtemps, au prix d'un bijou.", 0, {}, 'refa', 70],
    ],
    t4: [
      ['Kérosène', 'Le carburant des avions. Propre, à un prix correct.', 0, {}],
      ['Gazole', 'On en trouve partout, et il porte un peu plus loin. Il encrasse les injecteurs.', 0, {}],
      ['Bioéthanol', 'Presque pas de suie et un feu plus froid : les aubes durent. Il faut en brûler bien plus.', 0, {}, null, 4],
    ],
    t6: [
      ['Roulements et huile', 'Une pompe à huile, un réservoir. Ça marche depuis toujours.', 0, {}],
      [
        'Paliers à air',
        "L'arbre flotte sur un film d'air. Rien ne s'use une fois lancé, mais il frotte à chaque démarrage.",
        0,
        { mv: -0.004 },
        'palt',
        26,
      ],
      [
        'Paliers magnétiques',
        "Des aimants tiennent l'arbre. Aucune usure, un filet de courant permanent, et du poids.",
        0,
        { mv: 0.006 },
        'palt',
        48,
      ],
    ],
    t7: [
      ['Sortie courte', 'Les gaz partent tout droit.', 0, {}],
      ['Silencieux', 'Un gros pot garni de laine. On peut se parler à côté. Il freine les gaz.', 0, { mv: 0.009 }, 'sort', 12],
      [
        'Postcombustion',
        'On rallume du kérosène dans la sortie. Une flamme bleue, une poussée énorme, et le réservoir qui fond.',
        0,
        { mv: 0.008 },
        'sort',
        52,
      ],
    ],
    tf: [
      ['Grille', 'Elle arrête les oiseaux, pas la poussière.', 0, {}],
      ['Cyclones', "L'air tourne et la poussière tombe. Les aubes durent, la turbine respire moins bien.", 0, { mv: 0.003 }, null, 7],
      ['Filtre plissé', 'Rien ne passe. Les aubes sont tranquilles, et la turbine tire sur sa paille.', 0, { mv: 0.002 }, 'comt', 10],
    ],
    v1: [
      ['Tiroir plat', 'Une plaque glisse sur les lumières. Increvable, elle frotte et freine la vapeur.', 0, {}],
      ['Tiroir cylindrique', "La vapeur l'équilibre : bien moins de frottement. Ses segments s'usent.", 0, {}, 'dist', 12],
      [
        'Soupapes',
        "Quatre soupapes s'ouvrent d'un coup, au bon moment. Sobre et vif. Beaucoup de pièces, et le régulateur souffre.",
        0,
        { mv: 0.004 },
        'dist',
        30,
      ],
    ],
    v2: [
      ['Vapeur humide', 'Droit de la chaudière au cylindre, avec ses gouttelettes. Elles graissent un peu.', 0, {}],
      [
        'Surchauffée',
        'La vapeur repasse dans le feu : plus une goutte, elle pousse mieux et va plus loin. Les tubes et les joints chauffent.',
        0,
        { mv: 0.006 },
        'surc',
        18,
      ],
      ['Très surchauffée', 'Quatre cents degrés. Le meilleur rendement possible, et des tubes qui partent en morceaux.', 0, { mv: 0.01 }, 'surc', 38],
    ],
    v3: [
      ['Une machine', 'Un seul groupe de cylindres. Simple et léger. Il pousse par à-coups.', 0, {}],
      [
        'Machines jumelées',
        "Deux groupes sur le même arbre, décalés d'un quart de tour. Un couple plein, sans point mort. Lourd, et la chaudière se vide.",
        0,
        { mv: 0.02, vib: 0.8 },
        'jume',
        26,
      ],
    ],
    v4: [
      ['Naturel', 'La cheminée tire toute seule. Le feu est calme.', 0, {}],
      ['Souffleur', 'Un jet de vapeur dans la cheminée réveille le feu : elle remonte vite en pression. Cette vapeur est perdue.', 0, {}, 'trai', 6],
      [
        'Ventilateur',
        'Un ventilateur attise le foyer : la chaudière suit même en côte. Il brûle plus, et les tubes souffrent.',
        0,
        { mv: 0.004 },
        'trai',
        16,
      ],
    ],
    v5: [
      ['Eau du puits', 'Gratuite. Le calcaire se dépose dans les tubes.', 0, {}],
      ['Eau de pluie', 'Presque pas de calcaire. Il faut la récolter, et la cuve prend de la place.', 0, { mv: 0.008 }, null, 3],
      [
        'Eau traitée',
        'Un produit garde les tubes propres : ils durent deux fois plus. La vapeur mousse un peu et pousse moins bien.',
        0,
        {},
        'trai',
        9,
      ],
    ],
    v6: [
      ['Tôle nue', "La chaudière chauffe le garage autant que l'eau.", 0, {}],
      ['Lattes de bois', "L'habit des vieilles locomotives. Elle garde sa chaleur, et le bois finit par roussir.", 0, { mv: 0.006 }, null, 5],
      [
        'Laine de roche',
        "Presque plus rien ne se perd. Épaisse et lourde, et l'humidité s'y cache pour ronger la tôle.",
        0,
        { mv: 0.013 },
        'trai',
        12,
      ],
    ],
    v7: [
      ["Pompe sur l'arbre", "Elle suit le moteur : à l'arrêt, plus d'eau qui entre. Elle prend un peu de force.", 0, {}],
      [
        'Injecteur',
        "Un jet de vapeur pousse l'eau dans la chaudière, sans aucune pièce mobile. Capricieux à chaud, il fatigue le régulateur.",
        0,
        { mv: -0.002 },
        'trai',
        10,
      ],
      [
        'Petit cheval',
        "Une petite machine à vapeur ne s'occupe que de l'eau. La pression ne bouge plus. Du poids, et de la vapeur en moins.",
        0,
        { mv: 0.011 },
        'trai',
        20,
      ],
    ],
    a2: [
      ['Acier', 'Lourdes et sûres.', 0, {}],
      ['Aluminium et verre', "Moitié moins lourdes. Elles n'aiment pas être vidées et regonflées tous les jours.", 0, {}, 'bout', 18],
      ['Carbone', 'Presque rien sur la balance. Un choc les condamne, et leur prix fait mal.', 0, {}, 'bout', 44],
    ],
    a3: [
      ['Trois cylindres', 'Une étoile à trois branches. Simple, il pousse par saccades.', 0, {}],
      ['Cinq cylindres', "Une poussée régulière et plus forte. Plus de joints, donc plus d'air perdu.", 0, { mv: 0.008, vib: 0.85 }, 'dair', 16],
    ],
    a4: [
      ['Simple', 'Un ressort, une membrane. La pression baisse quand la bouteille se vide.', 0, {}],
      [
        'À deux étages',
        "Deux détentes à la suite : la pression reste droite jusqu'au bout. Plus de pièces à dérégler.",
        0,
        { mv: 0.003 },
        'sech',
        12,
      ],
      ['Électronique', 'Il donne juste ce que la pédale demande : rien de gaspillé. Il gèle plus vite que les autres.', 0, {}, 'dair', 28],
    ],
    a5: [
      ['Aucune', 'Au freinage, rien ne revient.', 0, {}],
      [
        'Au freinage',
        "Le moteur se retourne et regonfle les bouteilles quand tu ralentis. Il s'use en marche arrière.",
        0,
        { mv: 0.007 },
        'recp',
        24,
      ],
    ],
    a6: [
      ['Lumières', 'Des trous que le piston découvre. Rien à régler, rien de précis.', 0, {}],
      ['Soupapes à cames', "Elles coupent l'air net : bien plus sobre. Elles limitent un peu la force.", 0, { mv: 0.003 }, 'dair', 18],
      ['Électrovannes', "Chaque cylindre s'ouvre à la demande. Vif et sobre, et les bobines lâchent.", 0, { mv: 0.002 }, 'dair', 36],
    ],
    a8: [
      ['Cuir', "Il se graisse à la main et se fait à tout. L'air passe un peu à côté.", 0, {}],
      ['Caoutchouc', "Étanche tant qu'il ne gèle pas. Il frotte.", 0, {}, null, 4],
      ['Téflon', "Il glisse et tient bien le froid. Il s'use plus vite que les autres.", 0, {}, 'sech', 11],
    ],
    a9: [
      ['Air humide', "L'eau de l'air gèle dans le moteur.", 0, {}],
      [
        'Billes de silice',
        "Une cartouche boit l'humidité avant le moteur : moitié moins de givre. Il faut l'air pour la régénérer.",
        0,
        { mv: 0.002 },
        'sech',
        7,
      ],
      [
        'Sécheur froid',
        "L'air est séché au remplissage : presque jamais de givre. Encombrant, et il mange une part du plein.",
        0,
        { mv: 0.009 },
        'sech',
        18,
      ],
    ],
    ez: [
      ['Prise directe', 'Un seul rapport, rien à casser.', 0, {}],
      [
        'Train épicycloïdal',
        "Trois satellites autour d'un pignon : il démarre bien plus fort. Il chante et il en perd un peu.",
        0,
        { mv: 0.004 },
        'redu',
        18,
      ],
      [
        'Deux rapports',
        'Un court pour partir, un long pour rouler. Lourd, et la transmission souffre au passage.',
        0,
        { mv: 0.009, wh: 1.35 },
        'redu',
        32,
      ],
    ],
    kv: [
      ['Calage fixe', "L'arbre à cames est calé une fois pour toutes.", 0, {}],
      [
        'Calage variable',
        "Un déphaseur tourne l'arbre selon le régime : il pousse sur une plage plus large. La chaîne s'use un peu plus.",
        0,
        { wd: 1.1, co: 0.96, m: 0.9, wh: 1.12 },
        'vvt',
        14,
      ],
      [
        'Levée variable',
        'Deux profils de came : sage en bas, furieux en haut. Lourd, cher, et la chaîne souffre.',
        0,
        { wd: 1.17, pk: 0.02, g: 1.02, m: 1.6, wh: 1.35 },
        'lev',
        34,
        'ds3',
      ],
      [
        'Cycle Atkinson',
        "La soupape se ferme en retard : la détente est plus longue que l'aspiration. Très sobre, et mou. Fait pour un hybride.",
        0,
        { co: 0.84, g: 0.9, kn: 0.3 },
        'atki',
        12,
        'ds3',
      ],
      [
        'Soupapes électromagnétiques',
        "Plus d'arbre à cames : un aimant par soupape. Plage immense. Elles mangent du courant et claquent leurs bobines.",
        0,
        { wd: 1.24, g: 1.01, co: 0.95, m: 2.2, wb: 1.7, wh: 0.9 },
        'sole',
        46,
      ],
    ],
    kb: [
      ['Turbo simple', "Il attend que les gaz arrivent, puis il pousse d'un coup.", 0, {}],
      ['Compresseur', 'Entraîné par courroie : la force est là tout de suite. Il en mange une partie en permanence.', 0, { m: 1.6 }, 'comp', 16],
      [
        'Géométrie variable',
        'Des ailettes orientables : il souffle très tôt. Délicat, il craint la chaleur et fatigue le vilebrequin.',
        0,
        { m: 0.6, ht: 0.96, wk: 1.08 },
        'geo',
        30,
      ],
      ['Double turbo', 'Deux petits turbos : le plus de force, tard, et deux fois plus de chaleur.', 0, { m: 2.6, ht: 0.9 }, 'bit', 44],
      [
        'Turbo électrique',
        'Un petit moteur lance la turbine avant les gaz : il souffle dès le ralenti. Il souffle moins fort en haut, et il tire sur la batterie.',
        0,
        { m: 2.2, wb: 1.35, co: 1.03 },
        'etur',
        50,
      ],
    ],
    wq: [
      ['En laiton', "Des tubes de cuivre soudés à l'étain. Il se répare au chalumeau, mais il pèse.", 0, {}],
      [
        'En aluminium',
        'Bien plus léger, avec des ailettes serrées. Un caillou le perce, et il se refait à neuf.',
        0,
        { m: -1.3, ht: 1.05, wp: 1.04 },
        'alur',
        14,
      ],
      [
        'Double passage',
        "L'eau le traverse deux fois. Il tient les longues côtes, il est épais et l'air le contourne mal.",
        0,
        { m: 1.5, ht: 1.24, cx: 1.014, cold: 1.05 },
        'alur',
        24,
      ],
      [
        'Deux circuits',
        'Un pour le bloc, un plus froid pour la culasse : il cliquette moins, on peut comprimer plus. Deux radiateurs à porter.',
        0,
        { m: 2.6, ht: 1.12, kn: 0.42 },
        'bcir',
        38,
      ],
      [
        'À évaporation',
        "L'eau bout dans le bloc et la vapeur se condense dans des tubes. Peu d'eau, une chaleur très régulière et moins de carburant, mais il cliquette plus tôt et il se bouche.",
        0,
        { m: -0.6, ht: 1.16, kn: -0.3, co: 0.972, wp: 1.1 },
        'vapo',
        30,
      ],
    ],
    wu: [
      ['Sur la courroie', 'Une hélice en tôle que le moteur entraîne sans arrêt.', 0, {}],
      ['Sans hélice', "Rien ne tourne : un peu de force et de poids gagnés. À l'arrêt et en côte, plus d'air du tout.", 0, { m: -0.8, fr: 1.014 }],
      ['À embrayage visqueux', "Elle ne tourne vite que quand l'eau est chaude. Un moyeu plus lourd.", 0, { m: 0.7, fr: 1.004 }, 'vtel', 14],
      [
        'Deux électriques',
        "Elles soufflent même quand le moteur peine à bas régime. Du courant, du poids, et c'est cher.",
        0,
        { m: 1.9, co: 1.012 },
        'vtel',
        28,
      ],
    ],
    wo: [
      ['Entraînée', 'Une pompe à eau sur la courroie. Elle fait le travail.', 0, {}],
      [
        'Par thermosiphon',
        "Pas de pompe : l'eau chaude monte toute seule. Rien ne casse, mais elle circule mollement.",
        0,
        { m: -0.7, fr: 1.01, ht: 0.82, wb: 0.95 },
      ],
      [
        'Électrique pilotée',
        "Elle s'arrête quand le moteur est froid : il chauffe deux fois plus vite. Elle consomme du courant.",
        0,
        { m: 0.6, co: 1.006, cold: 0.8 },
        'bcir',
        26,
      ],
      [
        'À gros débit',
        "Une turbine en bronze qui pousse beaucoup d'eau. Elle prend de la force en permanence.",
        0,
        { m: 0.9, ht: 1.17, fr: 0.984 },
        'alur',
        16,
      ],
    ],
    wj: [
      ["De l'eau", "Rien ne refroidit mieux, et c'est gratuit. Elle rouille le bloc de l'intérieur.", 0, {}],
      [
        'Avec antigel',
        'Ni gel ni rouille : le moteur dure. Le mélange porte un peu moins bien la chaleur.',
        0,
        { ht: 0.93, wp: 0.9, cold: 0.92 },
        'liqu',
        4,
      ],
      [
        'Sous haute pression',
        "Un bouchon à deux bars : l'eau bout bien plus tard. Les durites et les joints souffrent.",
        0,
        { ht: 1.12, wp: 1.07, m: 0.3 },
        'liqu',
        9,
      ],
      [
        'Sans eau',
        'Un glycol pur qui ne bout jamais et ne rouille rien. Il évacue mal, le moteur vit plus chaud.',
        0,
        { ht: 0.84, wp: 0.78, wb: 0.9, cold: 0.85 },
        'liqu',
        18,
      ],
      [
        'À nanoparticules',
        "Une poudre d'alumine dans l'eau : elle emporte plus de chaleur. Elle use la pompe et coûte une fortune.",
        0,
        { ht: 1.18, wb: 1.12, fr: 0.996 },
        'calo',
        44,
      ],
    ],
    wv: [
      ['Grande ouverte', "L'air entre comme il veut, tout le temps.", 0, {}],
      [
        'Volets mobiles',
        "Des lames qui se ferment tant que le moteur est froid : il chauffe plus vite et l'air glisse mieux. Un moteur de plus, et moins d'air en côte.",
        0,
        { m: 0.9, cx: 0.978, cold: 0.82, ht: 0.95 },
        'vtel',
        20,
      ],
      [
        'Conduits carénés',
        "L'air est guidé jusqu'au faisceau, rien ne se perd autour. De la tôle, du poids, et une entrée plus grande.",
        0,
        { m: 2.1, ht: 1.13, cx: 1.006 },
        'turs',
        18,
      ],
    ],
    zu: [
      ['Le vent de la route', 'Les ailettes attendent la vitesse. Rien à porter.', 0, {}],
      ['Tôles de guidage', "Elles forcent l'air entre les ailettes. Elles prennent un peu le vent.", 0, { m: 0.9, ht: 1.17, cx: 1.008 }, , 6],
      [
        'Turbine à courroie',
        "Une soufflante plaquée au moteur : il est refroidi pareil à dix ou à cent à l'heure. Elle hurle et mange de la force.",
        0,
        { m: 2.2, fr: 0.968 },
        'turs',
        24,
      ],
      [
        'Souffleurs électriques',
        'Deux petites hélices qui aident en côte, sans rien prendre au moteur. Du poids et du courant.',
        0,
        { m: 1.7, co: 1.01 },
        'vtel',
        18,
      ],
      ["Brume d'eau", 'Des gicleurs mouillent les ailettes dès que ça chauffe trop. Un bidon à porter et à remplir.', 0, { m: 3.4 }, 'turs', 15],
    ],
    wn: [
      ['Rien de spécial', 'La chaleur sort par la culasse et le cylindre.', 0, {}],
      [
        "Jets d'huile",
        'Des gicleurs arrosent le dessous des pistons : ils durent. La pompe à huile travaille plus.',
        0,
        { wp: 0.8, ht: 1.04, fr: 0.991, m: 0.2 },
        'jets',
        10,
        'huile',
      ],
      [
        'Soupapes au sodium',
        "Creuses, remplies d'un métal qui fond et emporte la chaleur : il cliquette bien plus tard. Fragiles et chères.",
        0,
        { kn: 0.5, wb: 1.09 },
        'sodi',
        32,
        'soupa',
      ],
      [
        'Caloducs',
        'Des tubes de cuivre scellés où un liquide bout et retombe, cent fois mieux que le métal. Encombrants, et le moteur chauffe moins vite.',
        0,
        { ht: 1.2, m: 1.7, cold: 1.14 },
        'calo',
        36,
      ],
    ],
    kr: [
      ['Sans échangeur', "L'air arrive chaud : il cliquette vite.", 0, {}],
      ['Échangeur à air', "L'air comprimé refroidit avant d'entrer. Encombrant, et il prend le vent.", 0, { m: 1.8, cx: 1.015 }, 'ech', 12],
      ['Échangeur à eau', "Petit et très efficace. Il réchauffe l'eau du moteur.", 0, { m: 2.6, ht: 0.94 }, 'ech2', 24, 'eau'],
    ],
    ku: [
      ['Par barbotage', 'Le vilebrequin éclabousse. Simple, et rien à casser.', 0, {}],
      [
        'Sous pression',
        "Une pompe envoie l'huile partout : tout dure plus longtemps. Elle prend un peu de force.",
        0,
        { wk: 0.78, wp: 0.9, fr: 0.99, m: 0.5 },
        'pres',
        8,
      ],
      ["Radiateur d'huile", 'Frais en côte, long à chauffer le matin.', 0, { ht: 1.1, wp: 0.92, wk: 0.88, m: 1.8, cold: 1.18 }, 'huil', 12],
      [
        'Huile de synthèse',
        'Glisse mieux et protège mieux. Chère, et si fine que le moteur garde sa chaleur.',
        0,
        { fr: 1.012, wp: 0.84, wk: 0.84, cold: 0.88, ht: 0.91 },
        'synt',
        26,
      ],
    ],
    kt: [
      ['Brut', 'Le métal tel quel.', 0, {}],
      ['Nitruré', 'Le vilebrequin durcit en surface. Plus raide, il transmet mieux les vibrations.', 0, { wk: 0.66, vib: 1.07 }, 'nitr', 10],
      ['Chrome dur', "Le piston glisse sans s'user. Il s'écaille au premier cliquetis.", 0, { wp: 0.7, kn: -0.25 }, 'chro', 14],
      ['Céramique', 'Le dessus du piston renvoie la chaleur. Démarrages froids plus pénibles.', 0, { ht: 1.1, kn: 0.25, cold: 1.25 }, 'cera', 22],
      ['Carbone noir', 'Presque aucun frottement, et tout dure. Hors de prix.', 0, { fr: 1.022, wp: 0.84, wk: 0.84 }, 'dlc', 48],
    ],
    kw: [
      ['Aucun', 'Des vis, des ressorts et ton oreille.', 0, {}],
      [
        'Calculateur',
        "Il corrige le mélange à chaque tour : un peu plus de force, un peu moins de soif. Ses capteurs n'aiment ni les vibrations ni la crasse.",
        0,
        { g: 1.02, kn: 0.2, co: 0.97, m: 0.3, wb: 1.22, wp: 1.05 },
        'cart',
        14,
      ],
      ["Coupure à l'arrêt", "Le moteur s'éteint au feu rouge. Les bougies s'usent à redémarrer.", 0, { co: 0.92, wb: 1.3, m: 0.5 }, 'stop', 16],
      [
        'Arrêt de cylindres',
        'La moitié des cylindres dort quand tu roules tranquille. Il vibre alors comme un petit moteur.',
        0,
        { co: 0.84, vib: 1.14, m: 0.8 },
        'cyld',
        24,
        'cy4',
      ],
    ],
    ks: [
      ['Acier', "Une ligne d'acier ordinaire.", 0, {}],
      [
        'Pot catalytique',
        'Les acheteurs y tiennent. Il étouffe un peu le moteur et garde la chaleur.',
        0,
        { g: 0.965, ht: 0.97, m: 1.5, ch: 0.045 },
        'cata',
        12,
      ],
      ['Titane', 'Très légère, elle bleuit avec le temps. Elle coûte une fortune.', 0, { m: -2.4, g: 1.012, ch: 0.02 }, 'etit', 40],
    ],
    kq: [
      ['Rien', "Que de l'air et de l'essence.", 0, {}],
      [
        'Protoxyde',
        'Un bouton de plus à côté des gaz : neuf secondes de folie par sortie. Le piston et le vilebrequin le paient.',
        0,
        { m: 3 },
        'nos',
        18,
      ],
    ],
    va: [
      ['Aucune', 'Tes mains, tes pieds.', 0, {}],
      ['Antiblocage', 'La roue ne se bloque plus sous la pluie. Sur la terre, il allonge le freinage.', 0, { ab: 0.5, m: 2.5, ch: 0.02 }, 'abs', 14],
      [
        'Antipatinage',
        'Il coupe la force quand la roue glisse : pneus préservés, départs sûrs sur le mouillé, moteur un peu bridé.',
        0,
        { gw: 0.16, g: 0.985, m: 3, ch: 0.03 },
        'asr',
        20,
      ],
      [
        'Correcteur de trajectoire',
        'Il freine chaque roue séparément pour te garder sur la route. Lourd, et il te prive des glissades.',
        0,
        { gw: 0.3, mu: 0.03, g: 0.975, mv: 0.014, ch: 0.05 },
        'esp',
        32,
      ],
    ],
    fa: [
      ['Flottant', 'Un seul piston, et une chape qui coulisse. Simple, léger, il suffit tant que tu ne vas pas vite.', 0, {}],
      [
        'Quatre pistons',
        'Il pince le disque des deux côtés à la fois : un tiers de force en plus. Plus lourd, et les pneus travaillent davantage.',
        0,
        { bf: 1.32, m: 2.4, wt: 1.05 },
        'etri',
        22,
      ],
      [
        'Six pistons monobloc',
        'Taillé dans un seul bloc, il ne plie pas. Énorme, cher, et il faut des pneus et des disques à la hauteur.',
        0,
        { bf: 1.6, m: 3.4, wt: 1.11 },
        'mono6',
        48,
      ],
    ],
    fb: [
      ['Aucun', "Les disques se débrouillent avec l'air qui passe.", 0, {}],
      ['Écopes', "L'air de la route est soufflé sur les disques. Elles freinent un peu dans l'air.", 0, { bc: 1.6, m: 0.8, cx: 1.014 }, 'fref', 10],
      [
        'Conduits et tambours',
        "Comme sur les monoplaces : l'air entre, traverse le disque et ressort par la roue. Des disques en carbone restent trop froids si tu roules doucement.",
        0,
        { bc: 2.5, m: 2, cx: 1.03 },
        'mono6',
        34,
      ],
    ],
    fc: [
      ['Hydraulique', "Ton pied, un piston, de l'huile.", 0, {}],
      [
        'Assistance',
        "Une cloche à vide pousse avec toi. Plus fort sans effort, plus lourd, et on use les pneus sans s'en rendre compte.",
        0,
        { bf: 1.18, m: 4, wt: 1.05 },
        'etri',
        14,
      ],
      [
        'Piloté',
        'Un calculateur dose chaque roue des centaines de fois par seconde : tu freines à la limite exacte du pneu. Il tire sur la batterie.',
        0,
        { bf: 1.15, bu: 0.11, m: 3, wb: 1.22, ch: 0.02 },
        'fpil',
        62,
      ],
    ],
    dv: [
      ['Libre', 'La roue qui glisse prend toute la force.', 0, {}],
      [
        'Autobloquant',
        'Les deux roues tirent ensemble : meilleur départ, pneus qui frottent en virage.',
        0,
        { tl: 0.11, wt: 1.14, mv: 0.007 },
        'lsd',
        18,
      ],
      ['Piloté', 'Il envoie la force à la roue qui accroche. Compliqué, lourd et cher.', 0, { tl: 0.16, mu: 0.035, wt: 1.04, mv: 0.013 }, 'tvec', 38],
    ],
    ts: [
      ['Essieu rigide', 'Une barre et deux roues. Increvable.', 0, {}],
      [
        'Roues indépendantes',
        'Chaque roue suit sa bosse. Mieux tenue, plus de pièces qui fatiguent.',
        0,
        { mu: 0.035, sw: 1.06, mv: 0.008 },
        'ind',
        16,
      ],
      [
        "Coussins d'air",
        'Elle garde sa hauteur, chargée ou vide. Lourd, et les coussins percent.',
        0,
        { ada: 0.7, sw: 1.12, mv: 0.016, ch: 0.02 },
        'pneu',
        26,
      ],
      [
        'Pilotée',
        "L'amortisseur change d'avis cent fois par seconde. Cher et lourd.",
        0,
        { ada: 0.55, osc: 0.6, mu: 0.045, mv: 0.013, ch: 0.02 },
        'pilo',
        42,
      ],
    ],
    jm: [
      ['Acier', 'Lourde, elle se redresse au marteau.', 0, {}],
      ['Aluminium', 'Plus légère, un peu plus fragile.', 0, { mv: -0.013, sw: 1.05, ch: 0.01 }, 'jalu', 12],
      ['Magnésium', 'Très légère. Elle se fend sur les trous.', 0, { mv: -0.022, sw: 1.16, ch: 0.02 }, 'jmag', 26],
      ['Carbone', "La plus légère et la plus raide. Un trottoir, et c'est fini.", 0, { mv: -0.034, sw: 1.22, mu: 0.01, ch: 0.04 }, 'jcar', 50],
    ],
    /* deux-roues : comment la jante tient au moyeu */
    /* deux-roues : la forme du pneu vu de face. C'est elle qui dit comment la machine se couche */
    tp: [
      ['De série', 'Rond, comme il faut pour se coucher dans un virage.', 0, {}],
      [
        'Rond large',
        'Un demi-cercle bien plein : la même gomme au sol, droit ou couché. Sûr et prévisible, un peu lourd à lancer.',
        0,
        { mu: 0.01, mv: 0.005, cx: 1.006 },
        'gom',
        6,
      ],
      [
        'Pointu de course',
        "Étroit au milieu, large sur les flancs. Il bascule d'un coup et s'accroche couché. Le milieu s'use vite en ligne droite.",
        0,
        { mu: 0.026, wt: 1.16, mv: -0.002 },
        'radi',
        14,
      ],
      [
        'Carré',
        'Plat comme un pneu de voiture. Il tient des années et tire droit, mais il faut le forcer pour tourner.',
        0,
        { mu: -0.022, wt: 0.8, tl: 0.05 },
        'gom',
        5,
      ],
      [
        'Ballon',
        "Haut et gonflé, à l'ancienne. Il avale les pavés et ménage le cadre. Il roule lourd et flotte un peu.",
        0,
        { sw: 0.86, mu: -0.008, mv: 0.01, cx: 1.014, ch: 0.012 },
        'gom',
        7,
      ],
      ['Étroit', 'Une lame : peu de vent, peu de poids, peu de gomme par terre.', 0, { cx: 0.984, mv: -0.007, mu: -0.016, wt: 1.06 }, 'gom', 4],
    ],
    jr: [
      ['À rayons', 'Légères et souples : elles boivent les trous.', 0, {}],
      [
        'À bâtons',
        'Cinq branches moulées, toujours droites. Plus raides et plus lourdes : chaque trou remonte dans le guidon.',
        0,
        { mu: 0.012, mv: 0.012, sw: 1.04, ch: 0.012 },
        'berc',
        9,
      ],
      [
        'Pleines',
        "Un disque lisse que l'air contourne. Par vent de côté, la machine se dandine.",
        0,
        { cx: 0.968, mu: -0.012, mv: 0.02, ch: 0.016 },
        'acc2',
        14,
      ],
      [
        'Rayons croisés',
        'Deux fois plus de rayons, entrelacés. Presque increvables, et le vent y siffle.',
        0,
        { sw: 0.88, mv: 0.009, cx: 1.01 },
        'acce',
        7,
      ],
      [
        'Trois branches',
        'Trois bras épais et un évidement. Raides, et lourdes au bord.',
        0,
        { mu: 0.014, mv: 0.014, sw: 1.05, ch: 0.018 },
        'berc',
        12,
      ],
      [
        'Turbine',
        "Quatorze pales qui brassent l'air sur les freins. Elles sifflent et prennent le vent.",
        0,
        { cx: 1.008, mv: 0.01, wt: 0.97, ch: 0.02 },
        'acc2',
        16,
      ],
      ['Étoile', 'Cinq bras qui se dédoublent vers le bord. Solides sans peser.', 0, { mv: 0.006, sw: 0.98, ch: 0.022 }, 'acc2', 18],
      [
        'Grille',
        'Un treillis serré, comme sur une berline de course. Solide, et un enfer à nettoyer.',
        0,
        { mv: 0.008, sw: 0.93, ch: 0.024, cx: 1.004 },
        'acc2',
        20,
      ],
      ['Bois', 'Douze rayons de frêne et un moyeu de laiton. Superbes, et elles craquent.', 0, { mv: 0.016, sw: 1.1, ch: 0.04 }, 'acc2', 15],
      ['Pétales', 'Sept pétales pleins. Douces au regard, moyennes partout.', 0, { mv: 0.009, ch: 0.018, cx: 0.996 }, 'acce', 9],
      [
        'Néon',
        'Un disque noir et un cercle de lumière. Lisses, lourdes, et on ne voit que toi la nuit.',
        0,
        { cx: 0.975, mu: -0.008, mv: 0.022, ch: 0.034 },
        'led',
        24,
      ],
    ],
    gf: [
      ["D'origine", 'Un tube cintré, ni haut ni bas.', 0, {}],
      [
        'Bracelets',
        "Deux poignées basses, serrées sur la fourche. On se couche dessus : l'air passe mieux, les demi-tours sont pénibles.",
        0,
        { cx: 0.962, mu: -0.006, ch: 0.01 },
        'acce',
        7,
      ],
      ['Cornes', 'Les mains à hauteur des épaules. Confortable, et face au vent.', 0, { cx: 1.036, sw: 0.97, mv: 0.004, ch: 0.018 }, 'acce', 6],
      [
        'Renforcé',
        'Large, avec une barre et sa mousse. Du levier pour se rattraper, un peu de prise au vent.',
        0,
        { mu: 0.012, cx: 1.014, mv: 0.004 },
        'acce',
        8,
      ],
    ],
    fi: [
      ['Brillante', 'Une laque simple.', 0, {}],
      ['Métallisée', "Des paillettes d'aluminium sous le vernis. Une couche de plus.", 0, { m: 0.4, ch: 0.02 }, 'pmet', 8],
      ['Mate', 'Aucun reflet. Elle garde la moindre trace de boue.', 0, { ch: 0.025 }, 'pmat', 10],
      ['Nacrée', 'La couleur change quand tu tournes autour. Quatre couches.', 0, { m: 0.9, ch: 0.045 }, 'pnac', 20],
      ['Miroir', 'Du chrome sur toute la caisse. Lourd, voyant, et tout le monde se retourne.', 0, { mv: 0.01, ch: 0.06, cx: 1.005 }, 'pchr', 44],
    ],
    fe: [
      ['Ampoules', 'Un rond jaune, vingt mètres devant.', 0, {}],
      ['Halogène', 'Deux fois plus de lumière.', 0, { m: 0.2 }, 'halo', 6],
      ['Xénon', 'Blanc bleuté, très loin. Un boîtier lourd derrière chaque phare.', 0, { m: 1.4, ch: 0.015 }, 'xen', 16],
      ['Diodes', 'Large et blanc, presque sans courant. La glace givre dessus.', 0, { m: -0.2, co: 0.995, ch: 0.03 }, 'led', 28],
    ],
  };
  /* calage : [nom, ce que ça change, effets, angle de chaque maneton]. Sans choix possible, le type de moteur décide seul */
  const C2 = [
      ['à 180°', "Un piston monte quand l'autre descend. Il vibre peu, mais les explosions boitent.", {}, [0, 180]],
      [
        'à 270°',
        "Trois quarts de tour d'écart : le pneu a le temps de raccrocher, et ça sonne comme un V. Un peu moins de force.",
        { mu: 0.025, vib: 0.95, g: 0.98 },
        [0, 90],
      ],
      [
        'à 360°',
        'Les deux pistons montent ensemble et explosent chacun leur tour. Régulier et coupleux en bas, il secoue comme un mono.',
        { vib: 1.3, wd: 1.05, pk: -0.02 },
        [0, 0],
      ],
    ],
    C4 = [
      ['à plat, 180°', 'Deux pistons en haut, deux en bas. Une explosion tous les demi-tours : régulier, et il aime tourner.', {}, [0, 180, 180, 0]],
      [
        'en croix, 90°',
        'Un maneton par quart de tour. Les explosions sont irrégulières : il accroche mieux en sortie de virage, vibre un peu plus et pousse un peu moins.',
        { mu: 0.03, vib: 1.14, g: 0.98 },
        [0, 90, 270, 180],
      ],
    ],
    C8 = [
      ['en croix, 90°', 'Quatre manetons en croix, deux bielles sur chacun. Rond et coupleux, il grogne.', {}, [0, 90, 270, 180]],
      [
        'à plat, 180°',
        'Un vilebrequin plus léger, qui monte plus haut et crie. Il vibre et se creuse en bas.',
        { g: 1.02, pk: 0.03, wd: 0.95, vib: 1.3 },
        [0, 180, 180, 0],
      ],
    ];
  const cals = (s) => (s.dt || (s.cy | 0) < 2 ? [] : !s.cf ? (s.cy == 2 ? C2 : s.cy == 4 ? C4 : []) : s.cf == 1 && s.cy == 8 ? C8 : []),
    RIEN = {},
    cale = (s) => {
      const L = cals(s);
      return (L[s.vq | 0] || L[0])?.[2] || RIEN;
    };
  const RG9 = { 1: [0], 2: [0, 180], 3: [0, 120, 240], 4: [0, 90, 270, 180], 6: [0, 120, 240, 240, 120, 0] },
    VC = new Map();
  /* place chaque maneton, puis cherche l'ordre d'allumage le plus régulier que ce vilebrequin permet */
  const pin4 = (n) => Array.from({ length: n }, (_, i) => (i * 360) / n);
  const crank = (s) => {
    const n = Math.max(1, s.cy | 0 || 1),
      dt = s.dt | 0,
      cf = n > 1 && dt < 2 ? s.cf | 0 : 0,
      L = cals(s),
      o = L[s.vq | 0] || L[0],
      key = [n, dt, cf, o ? L.indexOf(o) : 0].join();
    let q = VC.get(key);
    if (q) return q;
    const cyc = dt && dt != 4 ? 360 : 720,
      D = Math.PI / 180,
      B = !cf
        ? [[0, n]]
        : cf == 3
          ? [0, 1.02, -1.02].map((a, i) => [a / D, Math.floor((n + 2 - i) / 3)])
          : [1, -1].map((g, i) => [g * (cf == 1 ? 0.46 / D : 90), i ? n >> 1 : (n + 1) >> 1]),
      rows = B[0][1],
      md = (x, m) => ((x % m) + m) % m,
      a = [],
      pin = [],
      row = [];
    const P =
      o?.[3] ||
      (!cf
        ? dt == 4
          ? pin4(n)
          : dt
            ? { 1: [0], 2: [0, 180], 3: [0, 120, 240], 4: [0, 180, 90, 270] }[n]
            : { 1: [0], 3: [0, 240, 120] }[n]
        : RG9[rows]) ||
      Array.from({ length: Math.max(n, rows) }, (_, i) => md((i * 720) / n, 360));
    B.forEach(([x, m], b) => {
      for (let i = 0; i < m; i++) {
        a.push(x);
        row.push(i);
        pin.push(P[i] + (cf == 2 && b ? 180 : 0));
      }
    });
    const f0 = a.map((x, i) => md(x - pin[i], 360));
    let best = f0,
      bs = 1e18;
    if (!dt)
      for (let k = 0; k < 1 << (n - 1); k++) {
        const f = f0.map((x, i) => (i ? x + ((k >> (i - 1)) & 1) * 360 : x)),
          t = [...f].sort((x, y) => x - y);
        let e = 0;
        for (let i = 0; i < n; i++) e += ((i + 1 < n ? t[i + 1] : t[0] + 720) - t[i]) ** 2;
        if (e < bs - 0.01) {
          bs = e;
          best = f;
        }
      }
    q = { n, cf, cyc: cyc * D, row, fire: best.map((x) => x * D), pin: pin.map((x) => md(x, 360) * D) };
    VC.set(key, q);
    return q;
  };
  const A1 = 'acce',
    A2 = 'acc2';
  Object.assign(MOD, {
    bs: [
      ["D'origine", 'La forme de base de ce véhicule.', 0, {}],
      [
        'Anguleuse',
        "Des pans plats et des arêtes. Facile à plier, donc légère ; l'air se cogne dedans.",
        0,
        { cx: 1.035, mv: -0.012, ch: 0.02 },
        'sty1',
        16,
      ],
      [
        'Rétro',
        'Des ailes rondes, du chrome, des phares en obus. Tout le monde se retourne, le vent aussi.',
        0,
        { cx: 1.07, mv: 0.02, ch: 0.05 },
        'sty1',
        26,
      ],
      [
        'Fuselée',
        "Une goutte d'eau, avec les roues à moitié cachées. Elle file, mais elle est lourde et le moteur a plus chaud.",
        0,
        { cx: 0.9, mv: 0.024, ht: 0.95, ch: 0.02 },
        'sty2',
        34,
      ],
      [
        'Blindée',
        "Des plaques boulonnées et du caoutchouc. La structure fatigue moitié moins ; elle pèse, et c'est un mur face au vent.",
        0,
        { cx: 1.1, mv: 0.034, sw: 0.72, ch: 0.005 },
        'sty2',
        20,
      ],
    ],
  });
  Object.assign(MOD, {
    wa: [
      ['Du modèle', 'Celles que le style de carrosserie dessine.', 0, {}],
      ['À jonc', "Un bourrelet rond posé autour de la roue, à l'ancienne.", 0, { cx: 1.003 }],
      ['Fondues', 'La tôle se gonfle en douceur et se referme sur la roue, sans une arête.', 14, { m: 0.6, ch: 0.02 }],
      ['Épaulées', 'De vraies hanches qui débordent sur les portes. Plus de tôle, plus de vent.', 26, { m: 2.4, cx: 1.012, ch: 0.045 }],
      ['Creusées', 'Un creux court tout autour, et la lumière y tourne.', 22, { m: 1, cx: 1.005, ch: 0.035 }],
      ['Ovales', "Le passage s'étire et s'aplatit. L'air glisse mieux, la roue a moins de place.", 20, { m: 0.7, cx: 0.994, ch: 0.025 }],
      [
        'Taillées',
        'Une arête nette au milieu du bombé, comme un coup de ciseau dans la tôle. Elle accroche la lumière, et un peu le vent.',
        30,
        { m: 2, cx: 1.01, ch: 0.05 },
      ],
    ],
    oe: [
      ['Du modèle', 'Ceux que le style de carrosserie dessine.', 0, {}],
      [
        'Goutte sous verre',
        "Une grande glace bombée dans l'angle de l'aile, deux projecteurs ronds et un trait de lumière dessous.",
        22,
        { m: 0.9, ch: 0.035 },
      ],
      [
        'Amande',
        "Fine et tirée vers l'arrière, elle ouvre un peu mieux l'air. Étroite, elle éclaire moins large.",
        30,
        { m: 0.4, cx: 0.994, ch: 0.025 },
      ],
      ['Rond cerclé', 'Un seul gros projecteur, avec son anneau de lumière.', 18, { m: 0.7, cx: 1.004, ch: 0.025 }],
      ['Bandeau', "Une ligne de lumière d'une aile à l'autre et quatre petits yeux.", 46, { m: 1.4, co: 1.004, ch: 0.045 }],
      ['Escamotables', "Ils sortent du capot. Leur mécanisme pèse et ils accrochent l'air.", 38, { m: 5, cx: 1.014, ch: 0.05 }],
      [
        'Facette',
        'Une glace taillée à angles vifs, des lames de lumière verticales et un trait qui souligne le bord.',
        40,
        { m: 0.8, cx: 0.998, ch: 0.042 },
      ],
    ],
    of: [
      ['Du modèle', 'Ceux que le style de carrosserie dessine.', 0, {}],
      ['Goutte sous verre', 'Une glace rouge bombée, deux feux ronds derrière.', 16, { m: 0.7, ch: 0.025 }],
      ['Quatre ronds', 'Deux de chaque côté, cerclés de chrome.', 12, { m: 0.5, ch: 0.02 }],
      ['Bandeau rouge', 'Une seule ligne sur toute la largeur.', 28, { m: 1.1, co: 1.002, ch: 0.035 }],
      ['Lames', 'Trois traits en biais.', 18, { m: 0.4, ch: 0.022 }],
      ['Équerres', "Un crochet de lumière qui suit l'angle de la caisse.", 22, { m: 0.6, ch: 0.028 }],
      ['Facette', 'Une glace rouge à angles vifs, barrée de cinq lames verticales.', 30, { m: 0.6, ch: 0.034 }],
    ],
    oa: [
      ['Aucun', "L'avant d'origine.", 0, {}],
      [
        'Bavette',
        "Elle rase la route et plaque un peu l'avant. Elle racle le premier trottoir.",
        0,
        { cx: 0.985, mu: 0.008, mv: 0.002, ch: 0.012 },
        A1,
        6,
      ],
      ['Pare-buffle', 'Quatre tubes devant la tôle : les chocs de face abîment presque moitié moins.', 0, { cx: 1.025, mv: 0.02, ch: 0.01 }, A1, 9],
      ['Longue portée', 'Des phares de rallye. Ils prennent le vent.', 0, { cx: 1.012, mv: 0.004, ch: 0.014 }, A1, 8],
      ['Calandre chromée', "Large, brillante, bien aérée. Lourde pour ce que c'est.", 0, { cx: 1.012, ht: 1.03, mv: 0.007, ch: 0.024 }, A2, 14],
      ['Écope', "Elle avale de l'air frais pour le moteur, et du vent aussi.", 0, { cx: 1.022, ht: 1.06, mv: 0.003, ch: 0.012 }, A2, 12],
    ],
    ot: [
      ['Aucun', 'Le toit nu.', 0, {}],
      ['Galerie', 'Des barres et trois malles : on emporte plus, plus haut.', 0, { cx: 1.05, mv: 0.016, ch: 0.01 }, A1, 8],
      ['Rampe de phares', 'Cinq projecteurs au-dessus du pare-brise.', 0, { cx: 1.03, mv: 0.007, ch: 0.018 }, A1, 10],
      ['Antennes et fanions', "Rien d'utile. Tout le monde sourit.", 0, { cx: 1.004, ch: 0.01 }, A1, 3],
      ['Aileron de toit', "Il décolle l'air proprement et appuie l'arrière.", 0, { cx: 1.008, mu: 0.012, mv: 0.004, ch: 0.014 }, A2, 12],
      ['Gyrophares', 'Deux feux orange. Ça fait sérieux.', 0, { cx: 1.012, mv: 0.003, ch: 0.008 }, A2, 7],
    ],
    oc: [
      ['Aucun', "Les flancs d'origine.", 0, {}],
      ['Marchepieds', 'Un tube chromé de chaque côté.', 0, { cx: 1.01, mv: 0.011, ch: 0.012 }, A1, 6],
      ['Bas de caisse', "Des jupes peintes : l'air ne passe plus dessous.", 0, { cx: 0.975, mv: 0.009, ch: 0.016 }, A1, 9],
      ['Arches boulonnées', 'Des arches larges autour des roues, comme en course.', 0, { cx: 1.018, mu: 0.008, mv: 0.006, ch: 0.018 }, A2, 12],
      ['Joncs chromés', 'De longues baguettes brillantes sur les flancs.', 0, { mv: 0.003, ch: 0.016 }, A2, 9],
    ],
    oq: [
      ['Aucun', "L'arrière d'origine.", 0, {}],
      ['Becquet', "Une lame à l'arrière : de l'appui, un peu de vent.", 0, { cx: 1.012, mu: 0.014, mv: 0.003, ch: 0.012 }, A1, 7],
      ['Roue de secours', 'Accrochée dehors, prête à servir.', 0, { cx: 1.006, mv: 0.014, ch: 0.01 }, A1, 5],
      ['Malle', 'Du cuir et du bois sur un porte-bagages. Elle charge un peu plus.', 0, { cx: 1.012, mv: 0.012, ch: 0.014 }, A1, 7],
      ['Ailerons de requin', "Deux dérives et deux feux en obus. Purement pour l'allure.", 0, { cx: 1.006, mv: 0.006, ch: 0.03 }, A2, 16],
    ],
    da: [
      ['Aucun', "L'avant d'origine.", 0, {}],
      ['Pare-brise', 'Le vent passe au-dessus du pilote.', 0, { cx: 0.955, mv: 0.012, ch: 0.012 }, A1, 6],
      ['Panier', "De l'osier devant le guidon. Pratique, et lourd dans les virages serrés.", 0, { cx: 1.03, mv: 0.012, ch: 0.01 }, A1, 4],
      ['Phares additionnels', 'Deux projecteurs sur une barre.', 0, { cx: 1.015, mv: 0.006, ch: 0.014 }, A2, 8],
      ['Fanion et trompe', 'Une trompe à poire et un drapeau.', 0, { cx: 1.004, ch: 0.01 }, A1, 3],
    ],
    dc: [
      ['Aucun', "Les flancs d'origine.", 0, {}],
      ['Sacoches en cuir', 'Une de chaque côté : elle emporte plus.', 0, { cx: 1.04, mv: 0.014, ch: 0.014 }, A1, 6],
      ['Valises en alu', 'Rigides, étanches, larges.', 0, { cx: 1.06, mv: 0.024, ch: 0.014 }, A2, 11],
      ['Pare-jambes', 'Des arceaux chromés : une chute abîme moins.', 0, { cx: 1.012, mv: 0.012, ch: 0.012 }, A1, 6],
    ],
    dq: [
      ['Aucun', "L'arrière d'origine.", 0, {}],
      ['Malle en bois', 'Sanglée sur un porte-bagages.', 0, { cx: 1.03, mv: 0.016, ch: 0.01 }, A1, 5],
      ['Top-case', 'Un coffre rond à la couleur de la machine.', 0, { cx: 1.02, mv: 0.014, ch: 0.012 }, A2, 9],
      ['Dosseret', 'Un grand arceau chromé et un coussin.', 0, { cx: 1.008, mv: 0.008, ch: 0.016 }, A1, 6],
      ['Antenne et fanion', 'On te voit de loin.', 0, { cx: 1.003, ch: 0.008 }, A1, 3],
    ],
  });
  const MK = Object.keys(MOD),
    VAB = [0, 1, 2, 4, 3, 5, 6, 7],
    VAI = [0, 1, 2, 4, 3, 5, 6, 7],
    XC = new Map(),
    XS = ['bu', 'pk', 'm', 'kn', 'mu', 'gw', 'ab', 'tl', 'ada', 'ch', 'mv'];
  /* aides montées ensemble : chacune couvre une partie de ce que l'autre laisse passer, mais le moteur est bridé deux fois et tout s'ajoute sur la balance. VAB : quelles aides (1 antiblocage, 2 antipatinage, 4 correcteur) */
  for (const [i, n] of [
    [4, 'Antiblocage et antipatinage'],
    [5, 'Antiblocage et correcteur'],
    [6, 'Antipatinage et correcteur'],
    [7, 'Les trois aides'],
  ]) {
    const L = [1, 2, 3].filter((j) => VAB[i] & VAB[j]).map((j) => MOD.va[j]),
      f = (q) => L.map((m) => m[3][q]).filter((v) => v != null),
      reste = (q) => +(1 - f(q).reduce((a, v) => a * (1 - v), 1)).toFixed(3),
      som = (q) =>
        +f(q)
          .reduce((a, v) => a + v, 0)
          .toFixed(3);
    MOD.va[i] = [
      n,
      'Un même calculateur relie les aides entre elles.',
      0,
      {
        ab: reste('ab'),
        gw: reste('gw'),
        g: +f('g')
          .reduce((a, v) => a * v, 1)
          .toFixed(3),
        mu: som('mu'),
        mv: som('mv'),
        m: som('m') + 1,
        ch: som('ch'),
      },
      null,
      L.reduce((a, m) => a + m[5], 0) + (L.length > 2 ? 18 : 9),
    ];
  }
  /* chaque matière fixe la composition que la simulation utilise */
  const MATN = { mi: ['si'], ml: ['a', 'q'], mg: ['su', 'nc', 'd'] },
    MATV = {
      mi: [[8], [4], [10], [16], [14], [5]],
      ml: [
        [0.4, 3],
        [0.15, 2],
        [0.75, 5],
        [0.5, 3],
        [0.45, 3.5],
        [0.3, 3],
      ],
      mg: [null, [1.5, 20], [6, 70], [3, 40], [2, 30], [3.5, 50], [3, 45], [2.5, 38], [6.5, 80]],
    };
  const matiere = (s, k, i, t) => {
    if (!MATN[k]) return s;
    let v = MATV[k][i];
    if (k == 'mg') {
      if (!v) {
        const d = TYPES[t || 'moto'].def.d,
          su = clamp(d * 0.75, 1, 8);
        v = [su, black(d, su), d];
      } else v = [...v, clamp(hard(...v), 1, 10)];
    }
    s[k] = i;
    MATN[k].forEach((q, j) => {
      s[q] = v[j];
    });
    return s;
  };
  const matOld = (s, k, t) => {
    if (!MATN[k] || s[k] | 0) return false;
    const o = matiere({}, k, 0, t);
    return MATN[k].some((q) => q != 'd' && Math.abs((s[q] ?? o[q]) - o[q]) > 0.06);
  };
  const fx = (s) => {
    const z9 = GEL.get(s);
    if (z9?.x) return z9.x;
    let h = 0,
      h2 = '';
    for (let i = 0; i < MK.length; i += 13) {
      let q = 0;
      for (let j = i; j < i + 13 && j < MK.length; j++) q = q * 9 + (s[MK[j]] | 0);
      if (i) h2 += '.' + q;
      else h = q;
    }
    let XM = XC.get(h);
    if (!XM) XC.set(h, (XM = new Map()));
    let x = XM.get(h2);
    if (!x) {
      x = {
        g: 1,
        pk: 0,
        wd: 1,
        m: 0,
        ht: 1,
        kn: 0,
        wp: 1,
        wk: 1,
        wb: 1,
        wh: 1,
        fr: 1,
        vib: 1,
        co: 1,
        cold: 1,
        cut: 0.28,
        mu: 0,
        gw: 0,
        ab: 0,
        tl: 0,
        ada: 0,
        ch: 0,
        mv: 0,
        cx: 1,
        sw: 1,
        wt: 1,
        osc: 1,
        bf: 1,
        bc: 1,
        bu: 0,
      };
      for (const k of MK) {
        const q = (MOD[k][s[k] | 0] || MOD[k][0])[3];
        for (const i in q) i == 'cut' ? (x.cut = q.cut) : XS.includes(i) ? (x[i] += q[i]) : (x[i] *= q[i]);
      }
      if (XC.size > 200) XC.clear();
      if (XM.size > 200) XM.clear();
      XM.set(h2, x);
    }
    if (z9) z9.x = x;
    return x;
  };
  /* pendant une longue simulation la machine ne change pas : ses constantes ne sont calculées qu'une fois */
  const GEL = new WeakMap();
  const TYPES = {
    velo: {
      n: 'Vélo à moteur',
      m: 116,
      cx: 0.33,
      R: 0.33,
      vd: 11,
      wl: 1,
      va: 10,
      rng: { cy: [1, 2, 1], g: [8, 24, 0.5] },
      def: { cc: 49, c: 7, r: 4500, f: 4, n: 1, e: 1.5, g: 13, d: 4, z: 3, y: 0 },
    },
    mob: {
      n: 'Mobylette',
      m: 134,
      cx: 0.34,
      R: 0.28,
      vd: 14,
      wl: 0.8,
      va: 12,
      rng: { cy: [1, 2, 1], cc: [49, 200, 1], n: [1, 4, 1], g: [6, 24, 0.5] },
      def: { cc: 65, c: 7, r: 5000, f: 4, n: 2, e: 1.5, g: 11, d: 4, z: 4, y: 0 },
    },
    moto: {
      n: 'Moto',
      m: 182,
      cx: 0.37,
      R: 0.31,
      vd: 21,
      wl: 0.55,
      va: 17,
      rng: { cy: [1, 6, 1], cc: [125, 1600, 5], n: [2, 5, 1], g: [4, 14, 0.25] },
      def: { cc: 200, c: 7.5, r: 5500, f: 5, n: 4, e: 1.4, g: 8, d: 4, z: 5, y: 2 },
    },
    auto: {
      n: 'Voiture',
      m: 470,
      cx: 0.5,
      R: 0.29,
      vd: 25,
      wl: 0.36,
      va: 22,
      rng: { cc: [350, 2600, 10], n: [3, 5, 1], g: [3.5, 14, 0.25] },
      def: {
        cc: 650,
        c: 7.5,
        r: 5000,
        f: 5,
        n: 4,
        e: 1.45,
        g: 6.5,
        d: 5,
        z: 5,
        y: 0,
        gr: 0.5,
        th: 0.9,
        p: [0.72, 0.86, 1.32, 1.36, 0.9, 0.84, 0.62],
      },
    },
  };
  /* genres dérivés : b = famille, ch = charge utile, f = facteurs par rapport à la famille
     (p prix, v vitesse, h côte, k distance, l charge, c consommation, w marché) */
  const R2 = { cy: [1, 2, 1], n: [1, 4, 1], g: [5, 22, 0.5] };
  Object.assign(TYPES, {
    trip: {
      b: 'mob',
      n: 'Triporteur',
      m: 176,
      cx: 0.44,
      R: 0.28,
      vd: 11,
      wl: 0.8,
      va: 10,
      ch: 110,
      f: { p: 1.3, v: 0.78, h: 0.8, k: 1, l: 5, c: 1.25, w: 0.8 },
      rng: { ...R2, cc: [49, 350, 1], g: [6, 26, 0.5] },
      def: { cc: 90, c: 7, r: 4800, f: 5, n: 3, e: 1.5, g: 14, d: 5, z: 5, y: 0, ep: 1.9 },
    },
    scoot: {
      b: 'mob',
      n: 'Scooter',
      m: 142,
      cx: 0.345,
      R: 0.23,
      vd: 16,
      wl: 0.7,
      va: 12,
      ch: 60,
      ped: 0,
      f: { p: 1.45, v: 1.14, h: 1.15, k: 1.1, l: 1.1, c: 1.15, w: 0.95 },
      rng: { ...R2, cc: [49, 450, 1] },
      def: { cc: 110, c: 7.5, r: 5400, f: 4, n: 3, e: 1.42, g: 8.5, d: 4, z: 4, y: 0 },
    },
    side: {
      b: 'moto',
      n: 'Side-car',
      m: 262,
      cx: 0.5,
      R: 0.31,
      vd: 18,
      wl: 0.55,
      va: 15,
      ch: 170,
      f: { p: 1.4, v: 0.88, h: 0.85, k: 1, l: 2.6, c: 1.35, w: 0.55 },
      rng: { cy: [1, 6, 1], cc: [200, 1800, 5], n: [2, 5, 1], g: [4, 14, 0.25] },
      def: { cc: 420, c: 7.5, r: 5000, f: 5, n: 4, e: 1.42, g: 6.8, d: 5, z: 6, y: 0, cy: 2, ep: 1.9 },
    },
    tond: {
      b: 'auto',
      tl: 0.68,
      hl: 0.6,
      n: 'Tondeuse autoportée',
      m: 205,
      cx: 0.4,
      R: 0.23,
      vd: 9,
      wl: 0.5,
      va: 8,
      ch: 60,
      f: { p: 0.17, v: 0.5, h: 0.5, k: 0.35, l: 0.22, c: 0.55, w: 2 },
      rng: { cy: [1, 4, 1], cc: [125, 1100, 5], n: [2, 5, 1], g: [4, 24, 0.25], r: [2500, 7000, 100] },
      def: { cc: 260, c: 7, r: 4200, f: 5, n: 3, e: 1.5, g: 9, d: 5, z: 4, y: 0, tr: 2 },
    },
    quad: {
      b: 'auto',
      tl: 0.72,
      n: 'Quad',
      m: 262,
      cx: 0.46,
      R: 0.28,
      vd: 14,
      wl: 0.5,
      va: 13,
      ch: 90,
      f: { p: 0.42, v: 0.8, h: 1.02, k: 0.6, l: 0.35, c: 0.75, w: 1.4 },
      rng: { cy: [1, 4, 1], cc: [125, 1400, 5], n: [2, 5, 1], g: [4, 18, 0.25] },
      def: { cc: 320, c: 7.5, r: 5600, f: 5, n: 4, e: 1.45, g: 8, d: 4, z: 5, y: 0, tr: 2 },
    },
    bug: {
      b: 'auto',
      tl: 0.7,
      hl: 0.85,
      n: 'Buggy',
      m: 420,
      cx: 0.5,
      R: 0.33,
      vd: 20,
      wl: 0.42,
      va: 18,
      ch: 120,
      f: { p: 0.75, v: 1.02, h: 1.15, k: 0.7, l: 0.4, c: 1.1, w: 0.9 },
      rng: { cy: [1, 6, 1], cc: [400, 3400, 10], n: [3, 5, 1], g: [3.5, 14, 0.25] },
      def: { cc: 800, c: 7.8, r: 5400, f: 6, n: 4, e: 1.42, g: 6.6, d: 4, z: 6, y: 0, tr: 2, cy: 2 },
    },
    util: {
      b: 'auto',
      hl: 0.68,
      n: 'Fourgon',
      m: 760,
      cx: 0.7,
      R: 0.35,
      vd: 20,
      wl: 0.28,
      va: 18,
      ch: 750,
      vs: 1.24,
      f: { p: 1.5, v: 0.92, h: 0.85, k: 1.25, l: 3.2, c: 1.6, w: 0.8 },
      rng: { cy: [1, 6, 1], cc: [700, 4200, 10], n: [3, 6, 1], g: [3, 14, 0.25] },
      def: {
        cc: 1500,
        c: 7.5,
        r: 4400,
        f: 6,
        n: 4,
        e: 1.65,
        g: 6.2,
        d: 6,
        z: 7,
        y: 0,
        cy: 4,
        gr: 0.6,
        th: 1,
        lg: 1.56,
        po: 2,
        sp: 6,
        ep: 1.9,
        p: [1.66, 1.74, 1.8, 1.76, 0.98, 0.88, 0.66],
      },
    },
    trac: {
      b: 'auto',
      tl: 0.84,
      mu: 0.16,
      hl: 0.42,
      n: 'Tracteur',
      m: 1500,
      cx: 1.1,
      R: 0.6,
      vd: 8,
      wl: 0.3,
      va: 7,
      ch: 900,
      f: { p: 1.8, v: 0.42, h: 0.55, k: 0.9, l: 3.5, c: 2.2, w: 0.7 },
      rng: { cy: [1, 6, 1], cc: [1000, 8000, 20], n: [3, 8, 1], g: [6, 40, 0.5], r: [1400, 4000, 50] },
      def: { cc: 2600, c: 8, r: 2400, f: 7, n: 6, e: 1.55, g: 17, d: 4, z: 6, y: 0, cy: 3, tr: 2, sp: 6, ep: 2.2 },
    },
    cam: {
      b: 'auto',
      tl: 0.7,
      hl: 0.42,
      n: 'Camion',
      m: 3400,
      cx: 2.7,
      R: 0.44,
      vd: 17,
      wl: 0.2,
      va: 15,
      ch: 4200,
      f: { p: 4, v: 0.74, h: 0.6, k: 1.6, l: 16, c: 4.6, w: 0.5 },
      rng: { cy: [2, 8, 1], cc: [3000, 14000, 50], n: [4, 8, 1], g: [2.5, 14, 0.25], r: [1400, 4500, 50] },
      def: { cc: 6800, c: 8.5, r: 2700, f: 8, n: 6, e: 1.6, g: 6, d: 5.5, z: 9, y: 0, cy: 6, sp: 7, ep: 2.4 },
    },
    bus: {
      b: 'auto',
      tl: 0.68,
      hl: 0.42,
      n: 'Autobus',
      m: 4200,
      cx: 3,
      R: 0.45,
      vd: 17,
      wl: 0.2,
      va: 15,
      ch: 3200,
      f: { p: 4.8, v: 0.74, h: 0.55, k: 1.8, l: 12, c: 4.9, w: 0.42 },
      rng: { cy: [2, 8, 1], cc: [3000, 14000, 50], n: [3, 8, 1], g: [2.5, 14, 0.25], r: [1400, 4500, 50] },
      def: { cc: 7200, c: 8.5, r: 2700, f: 8, n: 5, e: 1.68, g: 6.2, d: 5.5, z: 9, y: 0, cy: 6, sp: 6, ep: 2.4 },
    },
    camp: {
      b: 'auto',
      tl: 0.66,
      hl: 0.44,
      n: 'Camping-car',
      m: 3000,
      cx: 2.15,
      R: 0.38,
      vd: 19,
      wl: 0.24,
      va: 17,
      ch: 1100,
      L9: 5.1,
      f: { p: 7.2, v: 0.82, h: 0.64, k: 1.9, l: 3.8, c: 3.3, w: 0.3 },
      rng: { cy: [2, 8, 1], cc: [2000, 11000, 20], n: [4, 7, 1], g: [2.5, 14, 0.25], r: [1800, 5200, 50] },
      def: { cc: 4200, c: 8.2, r: 3300, f: 7, n: 5, e: 1.56, g: 6, d: 5, z: 8, y: 0, cy: 6, sp: 6, ep: 2.2 },
    },
    semi: {
      b: 'auto',
      tl: 0.62,
      hl: 0.4,
      n: 'Semi-remorque',
      m: 7600,
      cx: 3.5,
      R: 0.48,
      vd: 17,
      wl: 0.15,
      va: 15,
      ch: 13000,
      L9: 7.7,
      f: { p: 11, v: 0.74, h: 0.46, k: 2.3, l: 46, c: 7.8, w: 0.24 },
      rng: { cy: [4, 8, 1], cc: [7000, 22000, 100], n: [5, 8, 1], g: [2.5, 16, 0.25], r: [1200, 3600, 50] },
      def: { cc: 13500, c: 8.8, r: 2300, f: 9, n: 8, e: 1.52, g: 6.6, d: 6, z: 10, y: 0, cy: 6, sp: 8, ep: 2.8 },
    },
    sup: {
      b: 'auto',
      tl: 0.7,
      n: 'Supercar',
      m: 560,
      cx: 0.5,
      R: 0.33,
      vd: 42,
      wl: 0.3,
      va: 34,
      ch: 90,
      vs: 1.16,
      f: { p: 7, v: 1.9, h: 2, k: 0.6, l: 0.25, c: 2.1, w: 0.22 },
      rng: { cy: [2, 8, 1], cc: [1600, 6500, 20], n: [4, 7, 1], g: [2, 9, 0.05], r: [4000, 9000, 100] },
      def: {
        cc: 3000,
        c: 8.8,
        r: 6400,
        f: 6,
        n: 5,
        e: 1.36,
        g: 3.4,
        d: 3,
        z: 9,
        y: 0,
        cy: 8,
        cf: 1,
        gr: 0.4,
        th: 0.9,
        lg: 1.66,
        po: 2,
        wf: 6,
        wr: 8,
        lw: 9,
        ds: 2,
        sp: 6,
        am: 7,
        p: [0.74, 0.84, 1.0, 1.04, 0.72, 0.62, 0.48],
        nz: 7,
        nr: 6,
      },
    },
    mono: {
      b: 'auto',
      tl: 0.74,
      n: 'Monoplace',
      m: 410,
      cx: 0.44,
      R: 0.3,
      vd: 44,
      wl: 0.4,
      va: 34,
      ch: 10,
      f: { p: 9, v: 2.1, h: 2.5, k: 0.35, l: 0.05, c: 2, w: 0.12 },
      rng: { cy: [2, 8, 1], cc: [1000, 4500, 20], n: [4, 7, 1], g: [2, 9, 0.05], r: [4500, 10500, 100] },
      def: {
        cc: 2400,
        c: 9.5,
        r: 8000,
        f: 6,
        n: 5,
        e: 1.32,
        g: 3.9,
        d: 2,
        z: 9,
        y: 0,
        cy: 8,
        cf: 1,
        ds: 3,
        lw: 8,
        sp: 7,
        am: 8,
        ro: 1,
        tr: 0,
        bi: 1,
      },
    },
  });
  /* les créations du joueur : la carrosserie est un texte (atl) fait par creation.js, avec ses mesures */
  Object.assign(TYPES, {
    crea: {
      b: 'auto',
      tl: 0.66,
      n: 'Voiture sur mesure',
      m: 470,
      cx: 0.44,
      R: 0.275,
      vd: 40,
      wl: 0.34,
      va: 32,
      ch: 110,
      f: { p: 18, v: 1.7, h: 1.8, k: 0.7, l: 0.3, c: 2, w: 0.14 },
      rng: { cy: [2, 8, 1], cc: [900, 6500, 20], n: [4, 7, 1], g: [2, 9, 0.05], r: [4000, 9500, 100] },
      def: {
        atl: '',
        cc: 2400,
        c: 9,
        r: 6600,
        f: 6,
        n: 5,
        e: 1.36,
        g: 3.7,
        d: 3,
        z: 8,
        y: 0,
        cy: 6,
        cf: 1,
        ds: 2,
        lw: 7,
        sp: 5,
        am: 6,
        ro: 1,
      },
    },
    crem: {
      b: 'moto',
      n: 'Moto sur mesure',
      m: 178,
      cx: 0.36,
      R: 0.31,
      vd: 34,
      wl: 0.5,
      va: 26,
      ch: 30,
      f: { p: 10, v: 1.45, h: 1.5, k: 0.8, l: 0.5, c: 1.3, w: 0.2 },
      rng: { cy: [1, 6, 1], cc: [200, 1600, 10], n: [3, 7, 1], g: [3, 14, 0.05], r: [3500, 11500, 100] },
      def: { atl: '', cc: 650, c: 7.8, r: 6800, f: 6, d: 4, n: 5, e: 1.34, g: 5.2, cy: 2, cf: 0, ds: 1, z: 7, lw: 6, sp: 5, am: 6, y: 0 },
    },
  });
  /* ce que mesure une création ; sans texte, la forme de départ */
  const AT0 = { crea: [0.649, 15.776, 0.119, 0.612, 2, 400, 0, 4.25, 0.335], crem: [1.057, 2.652, 0, 0.5, 2, 0, 0, 2.6, 0.585, 0, 0] },
    ATM = new Map(),
    atlM = (t, s) => {
      if (!AT0[t]) return null;
      const k = t + (s.atl || '');
      let q = ATM.get(k);
      if (!q) {
        let o = {};
        try {
          o = s.atl ? JSON.parse(s.atl) : {};
        } catch {}
        q = { m: Array.isArray(o.m) && o.m.every(isFinite) ? o.m : AT0[t], p: o.p || {} };
        if (ATM.size > 300) ATM.clear();
        ATM.set(k, q);
      }
      return q;
    };
  /* deuxième moteur, options : tout ce que la création change à la conduite */
  const atlK = (t, s, k) => {
    const A = atlM(t, s);
    if (!A) return;
    const [cxa, aire, app, av, , , mot] = A.m,
      V = TYPES[t],
      mc = [1, 0.74, 0.55][s.mc | 0] ?? 1,
      p = A.p;
    if (t == 'crem') {
      k.cx *= cxa / 1.057;
      k.m0 += (aire - 2.652) * 2.3 * mc + (p.ail ? 1.6 : 0) + (p.pou ? 4.5 : 0);
      k.dn += p.ail ? 0.05 : 0;
      k.sw *= 1 + (p.pou ? 0.1 : 0);
      k.ag = (k.ag || 1) * (1 - Math.max(0, aire - 5) * 0.008 - (p.pou ? 0.06 : 0));
      k.hf *= 1 - (A.m[9] || 0) * 0.07 + (p.oun > 0 && p.car ? 0.02 * p.oun : 0);
      return;
    }
    k.cx *= cxa / 0.6;
    k.m0 += (aire / 15.776 - 1) * V.m * 0.16 * mc + (A.m[7] - 4.25) * 22 + (p.esc ? 7 : 0) + (p.mob ? 9 : 0) + (p.asp ? 16 : 0);
    k.dn += Math.max(-0.12, -app * 1.15);
    k.R *= A.m[8] / 0.335;
    k.tl = clamp(k.tl + [-0.06, 0.05 + (0.5 - av) * 0.4][Math.min(1, mot)], 0.45, 0.97);
    /* moteur devant : elle pousse du nez ; derrière : elle tourne vite et prévient moins */
    k.ag = (k.ag || 1) * (1 + (0.5 - av) * 0.45 + (2.55 - (p.e ?? 2.55)) * 0.12);
    k.lt *= (1 - Math.abs(av - 0.47) * 0.25) * (1 + ((p.W ?? 1.86) - 1.86) * 0.35 - ((p.gs ?? 0.13) - 0.13) * 0.55);
    k.hf *= 1 + (p.cal === 0 ? -0.07 : 0) + (p.oui && mot ? 0.05 : 0) + (p.ouc ? 0.03 : 0) - (mot == 1 ? 0.03 : 0);
    if (p.asp) k.du = 1.06;
    if (mot == 2) {
      k.m0 += 34 + (s.en ? 45 : s.cc * 0.016 + (s.cy - 1) * 2);
      k.du = 1.9 * (k.du || 1);
      k.tl = 0.97;
      k.sw *= 1.12;
    }
  };
  for (const k in TYPES)
    if (TYPES[k].b == 'auto') {
      TYPES[k].def.gr ??= 0.5;
      TYPES[k].def.th ??= 0.9;
    }
  const EQ = {
    trip: [
      ['Caisse en bois', 'Ouverte, légère, elle prend tout.', {}],
      ['Glacière', 'Fermée et isolée. Plus lourde, et le parasol prend le vent.', { m: 16, cx: 1.1 }],
      ['Plateau', 'Le plus léger. Il porte lourd, mais rien ne tient les bords.', { m: -12, cx: 0.93, ch: 1.15 }],
      ['Comptoir à café', 'Le toit et la machine : lourd, haut, et très demandé en ville.', { m: 34, cx: 1.22, ch: 0.7 }],
    ],
    scoot: [
      ['Nu', 'Léger et sans prise au vent.', {}],
      ['Grand tablier', "Une coque plus large devant les jambes : au sec, et l'air glisse mieux. Du poids sur la direction.", { m: 5, cx: 0.95 }],
      ['Caisson de livraison', 'Un cube fermé à clé derrière la selle. Le vent le sent passer.', { m: 6, cx: 1.05, ch: 1.35 }],
      ['Plancher cargo', 'Une caisse entre les pieds et un plateau derrière : le plus de place, le plus de poids.', { m: 9, cx: 1.03, ch: 1.55 }],
    ],
    side: [
      ['Baquet', 'Ouvert, un passager, les cheveux au vent.', {}],
      ['Baquet fermé', 'Passager au sec, plus lourd.', { m: 18, cx: 1.04 }],
      ['Caisse de livraison', 'De la place, et un vrai mur face au vent.', { m: 14, cx: 1.16, ch: 1.6 }],
      ['Plateforme de course', 'Le passager fait contrepoids. Rien pour les bagages.', { m: -30, cx: 0.86, ch: 0.4, mu: 0.05 }],
    ],
    tond: [
      ['Plateau de coupe', 'Pour tondre.', {}],
      ['Bac à herbe', 'Il ramasse, il pèse.', { m: 26, cx: 1.1, ch: 1.4 }],
      ['Remorque', 'Elle tire du bois, du foin, des enfants.', { m: 32, cx: 1.12, ch: 3 }],
      ['Course', 'Sans lames, avec un arceau. On ne tond plus, on gagne.', { m: -34, cx: 0.9, ch: 0.3, mu: 0.04 }],
    ],
    quad: [
      ['Nu', 'Vif et léger.', {}],
      ['Porte-bagages', 'Devant et derrière, pour la ferme.', { m: 14, cx: 1.05, ch: 1.8 }],
      ['Lame', 'Elle pousse la neige et la terre. Du poids tout devant.', { m: 46, cx: 1.14, w: 1.15 }],
      ['Treuil et plaques de protection', "Un câble devant, de l'acier dessous : il sort des ornières tout seul.", { m: 24, cx: 1.03, mu: 0.03 }],
    ],
    bug: [
      ['Arceau simple', 'Le minimum.', {}],
      ['Toit en tôle', "À l'ombre et au sec. Les tubes travaillent moins, la tôle prend le vent.", { m: 16, cx: 1.06, w: 0.85 }],
      ['Cage de course', 'La caisse ne plie plus.', { m: 24, w: 0.6 }],
      ['Pneus à pelles', 'Imbattable dans le mou, inconfortable ailleurs.', { m: 10, cx: 1.03, mu: 0.04, w: 1.1 }],
    ],
    util: [
      ['Tôlé', 'De la place pour travailler.', {}],
      ['Vitré', 'Huit places. Les vitres pèsent.', { m: 46 }],
      ['Toit rehaussé', 'On y tient debout. Il attrape le vent.', { m: 40, cx: 1.14, ch: 1.25 }],
      ['Couchette', 'Un lit et un réchaud, pour une nuit ou deux. Lourd et haut.', { m: 190, cx: 1.18, ch: 0.6 }],
    ],
    trac: [
      ['Arceau', 'Simple, le chapeau suffit.', {}],
      ['Cabine', "À l'abri toute l'année.", { m: 150, cx: 1.12 }],
      ['Chargeur', 'Un godet devant : il lève tout.', { m: 260, cx: 1.1, ch: 1.35, w: 1.15 }],
      ['Charrue', 'Trois socs qui tirent sur le châssis.', { m: 210, ch: 1.1, w: 1.2, mu: 0.03 }],
    ],
    cam: [
      ['Plateau', 'Ridelles en bois, le plus léger.', {}],
      ['Benne', 'Elle lève et vide toute seule.', { m: 420, ch: 1.05, cx: 1.03 }],
      ['Citerne', 'Le chargement bouge : la tenue de route en souffre.', { m: 380, cx: 0.98, mu: -0.04 }],
      ['Frigorifique', 'Une grosse boîte isolée, face au vent.', { m: 520, cx: 1.18, ch: 0.9 }],
    ],
    bus: [
      ['Ligne', 'Des arrêts toutes les trois minutes.', {}],
      ['Grand tourisme', 'Les valises sur le toit.', { m: 160, cx: 1.05, ch: 1.1 }],
      ['Scolaire', 'Renforcé, visible de loin.', { m: 220, w: 0.8 }],
      ['À étage', 'Deux fois plus de monde, et beaucoup de vent.', { m: 1300, cx: 1.35, ch: 1.8, w: 1.25 }],
    ],
    camp: [
      ['Capucine', 'Un lit au-dessus de la cabine. Il prend le vent de face.', {}],
      ['Intégral', 'Un seul volume et un pare-brise immense. Plus fin, plus lourd.', { m: 210, cx: 0.9 }],
      ['Grandes vacances', "Vélos à l'arrière, auvent, coffre de toit. Tout le monde en veut.", { m: 160, cx: 1.07, ch: 1.15 }],
      ['Expédition', "Surélevé, roues à crampons, galerie. Il va où la route s'arrête.", { m: 480, cx: 1.14, mu: 0.05, w: 1.15 }],
    ],
    semi: [
      ['Bâchée', 'Des rideaux qui coulissent : ça charge vite, par les côtés.', {}],
      ['Frigorifique', 'Isolée, avec son groupe froid. Les fraises paient bien.', { m: 900, cx: 1.05, ch: 0.94 }],
      ['Citerne', "Trente mille litres qui bougent. Fine dans l'air, délicate en virage.", { m: 400, cx: 0.9, mu: -0.05 }],
      ['Porte-autos', 'Cinq voitures sur deux étages. Haute, bruyante, spectaculaire.', { m: 1300, cx: 1.24, ch: 0.72, w: 1.1 }],
    ],
    sup: [
      ['Lisse', 'Rien ne dépasse.', {}],
      ["Prises d'air", 'Le moteur respire. Elles freinent un peu.', { m: 6, cx: 1.03, ht: 1.12 }],
      ['Diffuseur', "L'air passe dessous et colle la voiture au sol.", { m: 9, cx: 1.02, dn: 0.35 }],
      ['Kit complet', "Prises d'air et diffuseur.", { m: 15, cx: 1.05, ht: 1.12, dn: 0.35 }],
    ],
    mono: [
      ['Cigare', "Le plus fin dans l'air. Rien ne la colle au sol.", {}],
      ['Ailerons', "Elle s'écrase dans les virages, elle traîne en ligne droite.", { m: 14, cx: 1.24, dn: 0.95 }],
      ['Pontons', "Un carénage de chaque côté : un peu d'appui, mieux refroidie.", { m: 20, cx: 1.06, dn: 0.3, ht: 1.12 }],
      ['Effet de sol', 'Le plancher aspire la route. Rigide, il secoue tout.', { m: 32, cx: 1.1, dn: 1.2, w: 1.4 }],
    ],
  };
  const BT = (t) => TYPES[t]?.b || t,
    car1 = (t) => BT(t) == 'auto';
  /* lit un tableau par genre ; un genre dérivé reprend la valeur de sa famille multipliée par ses facteurs */
  const fac = (t, k) => {
    const V = TYPES[t],
      B = TYPES[V.b];
    return k == 'q'
      ? V.def.cc / B.def.cc
      : k == 'r'
        ? V.def.r / B.def.r
        : k == 'g'
          ? V.def.g / B.def.g
          : k == 'j'
            ? Math.max(0.4, V.f.l ** 0.55)
            : k == 'm'
              ? V.f.p ** 0.22
              : k == 's'
                ? V.f.p ** 0.13
                : k == 'S'
                  ? V.f.p ** 0.75
                  : (V.f[k] ?? 1);
  };
  const tt = (o, t, k = '1') => {
    if (o[t] !== undefined || !TYPES[t]?.b) return o[t];
    const v = o[TYPES[t].b];
    return typeof v == 'number' ? v * fac(t, k[0]) : Array.isArray(v) ? v.map((x, i) => (typeof x == 'number' ? x * fac(t, k[i] || '1') : x)) : v;
  };
  const TT = (o, k) => {
    for (const t in TYPES) if (o[t] === undefined) o[t] = tt(o, t, k);
    return o;
  };
  const RANGE = {
    cc: [49, 49, 1],
    c: [5, 11, 0.1],
    r: [3000, 8000, 100],
    f: [1, 10, 1],
    n: [1, 5, 1],
    e: [1.2, 1.9, 0.05],
    g: [8, 24, 0.5],
    d: [1, 10, 0.5],
    z: [1, 10, 1],
    a: [0.1, 1.4, 0.05],
    q: [0, 8, 0.5],
    si: [2, 20, 0.5],
    y: [0, 10, 1],
    mb: [0, 2, 1],
    mf: [0, 2, 1],
    mc: [0, 2, 1],
    ep: [0.8, 3, 0.1],
    su: [1, 8, 0.5],
    nc: [10, 90, 5],
    re: [22, 62, 2],
    rez: [22, 62, 2],
    sp: [1, 10, 0.5],
    am: [1, 10, 0.5],
    lw: [1, 10, 1],
    jp: [0.02, 0.12, 0.005],
    tw: [0, 1, 1],
    hy: [0, 10, 1],
    ar: [0, 1, 1],
    po: [2, 4, 2],
    cy: [1, 8, 1],
    tu: [0, 1.2, 0.1],
    lg: [1.3, 1.74, 0.02],
    wf: [0, 10, 1],
    wr: [0, 10, 1],
    mt: [0, 2, 1],
    ph: [0, 2, 1],
    ja: [0, 2, 1],
    ds: [0, 3, 1],
    dt: [0, 5, 1],
    ca: [0, 4, 1],
    pe: [1, 10, 1],
    be: [1, 10, 1],
    rg: [0, 10, 1],
    ea: [1, 10, 1],
    ec: [1, 10, 1],
    ro: [0, 1, 1],
    vw: [0, 10, 1],
    al: [0, 1, 1],
    cf: [0, 3, 1],
    av: [0, 10, 1],
    bi: [0, 2, 1],
    zm: [0, 4, 1],
    tr: [0, 2, 1],
    wi: [0, 10, 1],
    cb: [0, 1, 1],
    lt: [0, 10, 1],
    hc: [0, 10, 1],
    hp: [0, 10, 1],
    dr: [0, 10, 1],
    hq: [0, 10, 1],
    nz: [0, 10, 1],
    nr: [0, 10, 1],
    vj: [0, 10, 1],
    vx: [0, 10, 1],
    t5: [0, 10, 1],
    t8: [0, 10, 1],
    t9: [0, 10, 1],
    v8: [0, 10, 1],
    a1: [0, 10, 1],
    a7: [0, 10, 1],
    hr: [0, 10, 1],
    hj: [0, 2, 1],
    hb: [0, 3, 1],
    gd: [0, 10, 1],
    rv: [0, 10, 1],
    se: [0, 10, 1],
    fo: [0, 10, 1],
    qu: [0, 10, 1],
    dl: [0, 10, 1],
    df: [0, 2, 1],
    il: [0, 8, 1],
    vq: [0, 2, 1],
    ...Object.fromEntries(MK.map((k) => [k, [0, MOD[k].length - 1, 1]])),
    ln: [0, 10, 1],
    ha: [0, 10, 1],
    eq: [0, 3, 1],
    ...Object.fromEntries('xh0 xh1 xh2 xh3 xh4 xw0 xw1 xw2 xw3 xw4 xi'.split(' ').map((k) => [k, [0, 10, 1]])),
    gr: [0.1, 1, 0.05],
    th: [0.5, 1.8, 0.1],
    pt: [0, 20, 1],
    pr: [0, 15, 1],
    ps: [0, 15, 1],
    pf: [0, 15, 1],
    pq: [0, 15, 1],
    pa: [0, 15, 1],
    pb: [0, 15, 1],
    pm: [0, 13, 1],
    d1: [0, 10, 1],
    d2: [0, 9, 1],
    d3: [0, 9, 1],
    d4: [0, 8, 1],
    d5: [0, 8, 1],
    d6: [0, 14, 1],
    d7: [0, 9, 1],
    n1: [0, 9, 1],
    n2: [0, 9, 1],
    n3: [0, 10, 1],
    n4: [0, 8, 1],
    n5: [0, 7, 1],
    n6: [0, 8, 1],
    ws: [0, 7, 1],
  };
  /* matières et pièces : les valeurs de départ sont neutres, un ancien véhicule garde son comportement */
  const MAT = {
    a: 0.4,
    q: 3,
    si: 8,
    mb: 1,
    mf: 0,
    mc: 0,
    ep: 1.6,
    re: 40,
    sp: 4,
    am: 4,
    lw: 4,
    jp: 0.05,
    tw: 0,
    hy: 0,
    ar: 0,
    po: 2,
    cy: 1,
    tu: 0,
    lg: 1.48,
    wf: 3,
    wr: 3,
    mt: 1,
    ph: 0,
    ja: 0,
    ds: 0,
    dt: 0,
    ca: 0,
    ro: 0,
    vw: 5,
    al: 0,
    cf: 0,
    av: 5,
    bi: 0,
    zm: 0,
    tr: 1,
    wi: 0,
    cb: 0,
    lt: 5,
    hc: 5,
    hp: 5,
    dr: 5,
    hq: 5,
    nz: 0,
    nr: 0,
    vj: 5,
    vx: 5,
    e1: 0,
    e2: 0,
    e3: 0,
    e4: 0,
    e5: 0,
    e6: 0,
    e7: 0,
    p1: 0,
    p2: 0,
    p3: 0,
    p4: 0,
    p5: 0,
    p6: 0,
    t1: 0,
    t2: 0,
    t3: 0,
    t4: 0,
    t6: 0,
    t7: 0,
    tf: 0,
    v1: 0,
    v2: 0,
    v3: 0,
    v4: 0,
    v5: 0,
    v6: 0,
    v7: 0,
    a2: 0,
    a3: 0,
    a4: 0,
    a5: 0,
    a6: 0,
    a8: 0,
    a9: 0,
    t5: 5,
    t8: 5,
    t9: 5,
    v8: 5,
    a1: 5,
    a7: 5,
    hr: 5,
    hj: 0,
    hb: 1,
    dl: 5,
    df: 0,
    gd: 5,
    rv: 5,
    se: 5,
    fo: 5,
    qu: 5,
    il: 0,
    vq: 0,
    kh: 0,
    kc: 0,
    kp: 0,
    kk: 0,
    ki: 0,
    ke: 0,
    ko: 0,
    ka: 0,
    kg: 0,
    kl: 0,
    kx: 0,
    kv: 0,
    kb: 0,
    kr: 0,
    ku: 0,
    kt: 0,
    kw: 0,
    ks: 0,
    kq: 0,
    va: 0,
    fa: 0,
    fb: 0,
    fc: 0,
    dv: 0,
    ts: 0,
    jm: 0,
    jr: 0,
    tp: 0,
    gf: 0,
    fi: 0,
    fe: 0,
    en: 0,
    em: 0,
    eb: 0,
    es: 0,
    ew: 0,
    eo: 0,
    eu: 0,
    ey: 0,
    ez: 0,
    hm: 0,
    um: 0,
    ut: 0,
    uv: 0,
    uf: 0,
    ua: 0,
    uh: 0,
    ea: 5,
    ec: 5,
    pe: 5,
    be: 3,
    rg: 4,
    ln: 5,
    ha: 5,
    eq: 0,
    xh0: 5,
    xh1: 5,
    xh2: 5,
    xh3: 5,
    xh4: 5,
    xw0: 5,
    xw1: 5,
    xw2: 5,
    xw3: 5,
    xw4: 5,
    xi: 5,
    bs: 0,
    oa: 0,
    ot: 0,
    oc: 0,
    oq: 0,
    da: 0,
    dc: 0,
    dq: 0,
    pt: 0,
    pr: 0,
    ps: 0,
    pf: 0,
    pq: 0,
    pa: 0,
    pb: 0,
    pm: 0,
    ws: 0,
    cr: 0,
    oe: 0,
    of: 0,
  };
  /* chaque technique déplace le caractère du moteur : pic de couple, largeur, force, frottements */
  const DS = [
      [0.62, 0.42, 1],
      [0.655, 0.43, 1.06],
      [0.7, 0.42, 1.12],
      [0.75, 0.4, 1.19],
    ],
    WL = [0.5, 0.3, 0.2],
    SL = [0.72, 0.55, 0.3],
    GL = [0.42, 0.55, 0.74];
  const char = (s) => {
      const z9 = GEL.get(s);
      return z9 ? (z9.c ??= char0(s)) : char0(s);
    },
    char0 = (s) => {
      const t2 = s.dt | 0,
        X = fx(s),
        d = DS[t2 ? 0 : s.ds | 0],
        di = s.ca == 1;
      const Y = cale(s);
      return {
        pk: d[0] + [0, 0.1, 0.17, 0.02, 0.09, 0.16][t2] - (di ? 0.19 : 0) + X.pk + (Y.pk || 0),
        wd: d[1] * [1, 0.7, 0.92, 1.16, 1.1, 1.02][t2] * (s.al ? 1.05 : 1) * (di ? 0.92 : 1) * X.wd * (Y.wd || 1),
        g:
          X.g *
          (Y.g || 1) *
          d[2] *
          [1, 1.38, 1.26, 1.46, 1.58, 1.8][t2] *
          (di
            ? 0.98 * clamp(0.64 + (s.c - 5) * 0.098, 0.4, 1.13)
            : [1, 1, 1.03, 0.955, 0.85 * (1 + ((s.hr ?? 5) - 5) * 0.022) * [1, 1.04, 1.12][s.hj | 0]][s.ca]) *
          (1 + 0.013 * ((s.av ?? 5) - 5)),
      };
    };
  /* adhérence restante sous la pluie et sur la neige, selon la sculpture du pneu */
  const TL = [0.46, 0.33, 0.1],
    grip = (s, wet, sn = 0, te = 0) => {
      const g = Math.min(
        1,
        (1 - TL[s.tr ?? 1] * te) * (1 - WL[s.tr ?? 1] * wet) * (1 - SL[s.tr ?? 1] * sn) +
          [0, 0.03, -0.05, 0.1, -0.08, 0.02, 0.03, 0.05, -0.06][s.mg | 0] * wet,
      );
      return s.va ? g + (1 - g) * fx(s).gw * (1 - 0.5 * Math.min(1, sn)) : g;
    };
  const hard = (su, nc) => +(0.6 * su + 0.049 * nc).toFixed(2),
    black = (d, su) => clamp(Math.round((d - 0.6 * su) / 0.049), 10, 100); // dureté du caoutchouc selon soufre et noir de carbone
  const FM = TT({ velo: 14, mob: 26, moto: 48, auto: 150 }, '1'),
    FM1 = (() => {
      for (const t in TYPES) if (TYPES[t].b) FM[t] = TYPES[t].m * 0.24;
    })(),
    RHO = [1, 0.68, 0.5],
    comp = (re) => ({ m: 1 + (re - 40) * 0.013, k: clamp(1.05 - ((re - 44) / 20) ** 2 * 0.75, 0.25, 1.05) });
  /* ce qu'un seul cylindre peut avaler, en cm³ : au-delà, la flamme n'a plus le temps de traverser et le piston pèse trop */
  const CYU = {
    velo: [24, 49],
    mob: [24, 125],
    moto: [42, 500],
    auto: [70, 800],
    trip: [24, 200],
    scoot: [24, 250],
    side: [60, 650],
    tond: [60, 650],
    quad: [60, 700],
    bug: [100, 750],
    util: [150, 800],
    trac: [350, 1600],
    cam: [500, 2100],
    bus: [500, 2100],
    camp: [350, 1500],
    semi: [900, 2750],
    sup: [180, 820],
    crea: [110, 820],
    crem: [42, 500],
    mono: [120, 640],
  };
  /* place dans le châssis : ce que tient le bloc avec un cylindre, puis ce que chaque cylindre de plus permet de loger */
  const CYA = {
    mob: 125,
    moto: 600,
    auto: 1250,
    trip: 200,
    scoot: 250,
    side: 750,
    tond: 650,
    quad: 700,
    bug: 1500,
    util: 2000,
    trac: 3000,
    camp: 4000,
  };
  const ccB = (t, s) => {
    const u = CYU[t] || [20, 9e4],
      R = TYPES[t].rng.cc || RANGE.cc,
      n = Math.max(1, s.cy | 0),
      q = R[2];
    return [
      Math.min(R[1], Math.max(R[0], Math.ceil((u[0] * n) / q) * q)),
      Math.max(
        R[0],
        Math.min(
          R[1],
          Math.floor(Math.min(u[1] * n, CYA[t] ? CYA[t] + ((R[1] - CYA[t]) * (n - 1)) / (Math.max(2, range(t, 'cy')[1]) - 1) : 9e9) / q) * q,
        ),
      ),
      q,
    ];
  };
  /* ce que tu sais faire : l'alésage par cylindre (0 à 3 recherches), le nombre de cylindres, et le plus gros bloc que ta machine avale. Le modèle de base passe toujours */
  const cylMax = (t, T) => Math.max(TYPES[t].def.cy || 1, T.cyl6 ? 12 : T.cyl4 ? 4 : T.cyl2 ? 2 : 1);
  const ccLim = (t, s, T) => {
    const d = TYPES[t].def,
      R = ccB(t, s),
      q = (TYPES[t].rng.cc || RANGE.cc)[2],
      n = Math.max(1, s.cy | 0),
      U = CYU[t]?.[1] || 9e4,
      L = T.ale3 ? 3 : T.ale2 ? 2 : T.ale1 ? 1 : 0,
      u0 = Math.max((d.cc || 49) / (d.cy || 1), U * 0.4),
      u = u0 + ((U - u0) * L) / 3,
      M = T.alz2 ? 9e9 : (d.cc || 49) * (T.alz1 ? 3.2 : 1.5);
    return {
      lo: R[0],
      hi: Math.max(R[0], Math.floor(Math.min(R[1], u * n, M) / q) * q),
      pas: q,
      plein: R[1],
      u: Math.floor(u),
      L,
      bloc: M < Math.min(R[1], u * n) ? Math.floor(M) : 0,
    };
  };
  /* la cylindrée que chaque pièce encaisse. Au-delà rien n'est interdit, mais elle fatigue de plus en plus vite */
  const tient = (t, s) => {
    const d = TYPES[t].def,
      D = d.cc || 49,
      e9 = 1 + 0.5 * (s.tu || 0),
      cy = Math.max(1, s.cy | 0) / (d.cy || 1);
    return {
      k: (D * 1.7 * [1, 1.25, 0.8, 1.9, 1.35][s.kk | 0] * [1, 0.8, 1.35, 0.9, 1.5, 1.1][s.ml | 0] * cy ** 0.35) / e9,
      h: (D * 1.7 * (s.n > 1 ? [1, 0.85, 1.3, 1.1, 1.7, 1.9][s.kx | 0] : 1.2) * [1, 0.8, 0.9, 1.25, 1.5, 1.7, 1.45, 2.2][s.kg | 0]) / e9,
      s: (D * 1.9 * [1, 1.25, 1.3, 1.7, 1.9, 2.2][s.cr | 0] * ((s.ep || 1.6) / (d.ep || 1.6)) ** 0.8) / e9,
    };
  };
  const range = (t, k) => (k == 'ws' && BT(t) != 'auto' && t != 'auto' ? [0, 3, 1] : TYPES[t].rng[k] || RANGE[k]);
  /* électrique. rendement, régime maxi, début du plateau de puissance, kg par kW, usure, chaleur supportée */
  const EM = [
      [0.82, 4500, 0.34, 4.4, 1.3, 172],
      [0.87, 8000, 0.3, 2.4, 0.35, 150],
      [0.94, 10000, 0.3, 1.3, 0.3, 118],
      [0.95, 6200, 0.46, 0.85, 0.4, 124],
    ],
    EB = [
      [21, 4.2, 28, 0.72, 1],
      [6.2, 5.5, 95, 0.66, 3.4],
      [8.8, 4, 230, 0.5, 2.9],
      [3.5, 9, 160, 0.96, 10.5],
    ],
    EP0 = {};
  /* ce que valent ensemble le type de moteur, son bobinage, son entrefer, ses pôles, l'onduleur, la tension, les soins de la batterie et le réducteur :
     [rendement, régime maxi, début du plateau, kg par kW, usure, chaleur supportée, force, pertes à haut régime, chaleur, usure de la batterie, courant permis, part du froid évitée, consommation des accessoires, rapport court] */
  /* chaque énergie a ses propres organes. XE : quels réglages existent pour quel moteur. AX : ce que chacun change, toujours un bien contre un mal */
  const XE = {
      1: 'e1 e2 e3 e4 e5 e6 e7'.split(' '),
      2: 'e1 e2 e3 e5 e6 e7 p1 p2 p3 p4 p5 p6'.split(' '),
      3: 't1 t2 t3 t4 t5 t6 t7 t8 t9 tf'.split(' '),
      4: 'v1 v2 v3 v4 v5 v6 v7 v8'.split(' '),
      5: 'a1 a2 a3 a4 a5 a6 a7 a8 a9'.split(' '),
    },
    XD = { t5: 1, t8: 1, t9: 1, v8: 1, a1: 1, a7: 1 },
    XEA = [...new Set(Object.values(XE).flat())];
  const AX = {
    e1: [{ V: 0.012 }, { R: 1.012, V: -0.025, P: 0.975 }, { R: 1.022, V: -0.04, W: 1.3, P: 0.97 }],
    e2: [{}, { W: 0.66 }, { W: 0.45, V: -0.012, I: 0.0055 }],
    e3: [
      { P: 1.03, R: 0.985, W: 1.12 },
      { R: 1.008, P: 0.985 },
      { V: -0.05, H: 1.1, X: 1.08 },
    ],
    e4: [{}, { C: 1.1, U: 1.32 }, { C: 0.97, U: 0.78, A: 0.9 }],
    e5: [{}, { W: 0.78, H: 1.13 }, { W: 1.2, T: -14 }],
    e6: [{}, { W: 0.76, H: 1.12 }, { T: 35, P: 0.955 }],
    e7: [{}, { X: 1.22, V: -0.035, P: 1.03 }, { V: -0.03, P: 1.02, B: 1.8 }],
    p1: [{}, { P: 1.09, C: 1.06, U: 1.45 }, { P: 1.02, C: 0.93, U: 0.95, T: 45 }],
    p2: [{ P: 0.93 }, { I: 0.004 }, { P: 1.16, I: 0.014, B: 1.25 }],
    p3: [{}, { C: 1.55, B: 1.3 }, { C: 1.12, U: 0.85, B: 0.7 }, { C: 1.62, I: 0.02 }],
    p4: [{ U: 1.15 }, { P: 1.07, U: 0.72, C: 1.05 }, { P: 1.15, U: 0.85, I: 0.004 }],
    p5: [
      { U: 1.18, T: -6 },
      { U: 0.84, S: -0.12 },
      { U: 0.9, P: 0.985 },
    ],
    p6: [{ P: 1.01 }, { U: 1.2, P: 1.03 }, { U: 0.86, P: 0.97 }],
    t1: [{}, { R: 0.95, U: 0.78, L: 0.72 }, { R: 1.06, L: 1.22, K: 1.12 }],
    t2: [{}, { K: 0.9, H: 0.88, U: 1.12, R: 1.01 }, { R: 1.05, B: 1.7, P: 0.97 }],
    t3: [{}, { T: 70, P: 0.965 }, { U: 0.5, T: 25 }],
    t4: [{}, { C: 1.05, B: 1.6, F: 0.92 }, { C: 0.72, U: 0.72, H: 0.9, F: 0.8 }],
    t6: [{}, { W: 0.62, L: 1.12, U: 1.05 }, { W: 0.35, I: 0.012 }],
    t7: [{}, { P: 0.94, R: 0.985 }, { P: 1.24, R: 0.8, U: 1.25 }],
    tf: [{ U: 1.12 }, { U: 0.84, P: 0.975 }, { U: 0.7, P: 0.945, R: 0.99 }],
    v1: [{ P: 0.97 }, { R: 1.04, W: 1.2 }, { R: 1.1, P: 1.03, B: 2 }],
    v2: [{}, { R: 1.12, U: 1.35, W: 1.1 }, { R: 1.2, U: 2, W: 1.35 }],
    v3: [{}, { P: 1.3, R: 0.95, K: 1.35 }],
    v4: [{}, { Z: 1.2, R: 0.95 }, { Z: 1.4, R: 0.95, U: 1.3 }],
    v5: [{ U: 1.25 }, { U: 0.9 }, { U: 0.62, P: 0.97, F: 1.12 }],
    v6: [{ R: 0.95 }, { R: 1.02, B: 1.1 }, { R: 1.06, U: 1.18 }],
    v7: [{ P: 0.98 }, { B: 1.6, P: 1.01 }, { Z: 1.12, R: 0.97, U: 0.92 }],
    a2: [{}, { N: 0.55, U: 1.4 }, { N: 0.32, U: 1.75 }],
    a3: [{}, { P: 1.16, R: 0.95, K: 1.2 }],
    a4: [{ B: 1 }, { P: 1.04, B: 1.5, D: 1 }, { R: 1.06, G: 1.25 }],
    a5: [{}, { W: 1.35, C: 1.07 }],
    a6: [{}, { R: 1.09, P: 0.96 }, { R: 1.08, P: 1.04, B: 2.1 }],
    a8: [{ R: 0.97 }, { R: 1.03, W: 1.15, G: 1.12 }, { R: 1.04, W: 1.4, G: 0.9 }],
    a9: [{}, { G: 0.55, C: 0.97, B: 1.2 }, { G: 0.12, C: 0.95, W: 0.8 }],
  };
  const XF = { P: 1, R: 1, C: 1, K: 1, W: 1, U: 1, B: 1, L: 1, H: 1, G: 1, X: 1, F: 1, Z: 1, N: 1, A: 1, T: 0, I: 0, V: 0, S: 0, D: 0 };
  const DX = {
    t5: (d) => ({ L: 1 - 0.38 * d, I: 0.045 * d }),
    t8: (d) => ({ P: 1 + 0.1 * d, R: 1 + 0.05 * d, U: d > 0 ? 1 + 0.75 * d : 1 + 0.25 * d, H: 1 + 0.3 * d }),
    t9: (d) => ({ R: 1 + 0.11 * d, L: 1 + 0.25 * d, P: 1 - 0.06 * d, K: 1 + 0.08 * d }),
    v8: (d) => ({ W: 1 - 0.22 * d, K: 1 + 0.14 * d, P: 1 - 0.035 * d }),
    a1: (d) => ({ C: 1 + 0.4 * d, N: 1 + 0.4 * d, U: d > 0 ? 1 + 0.7 * d : 1 + 0.35 * d }),
    a7: (d) => ({ P: 1 + 0.18 * d, R: 1 - 0.17 * d, G: 1 + 0.25 * d }),
  };
  const eX = (s) => {
    const o = { ...XF };
    for (const k of XE[s.en] || []) {
      if (k == 'a3' && s.ua == 1) continue;
      const e = XD[k] ? DX[k](((s[k] ?? 5) - 5) / 5) : AX[k][s[k] | 0] || {};
      for (const i in e) XF[i] ? (o[i] *= e[i]) : (o[i] += e[i]);
    }
    return o;
  };
  const kX = (s) => {
    let k = 0;
    for (const i of XE[s.en]) k = XD[i] ? k * 11 + (s[i] ?? 5) : k * 4 + (s[i] | 0);
    return k;
  };
  const eMX = (M, k, s, f) => {
    let m = M.get(k);
    if (!m) M.set(k, (m = new Map()));
    const k2 = kX(s);
    let q = m.get(k2);
    if (q) return q;
    if (m.size > 400) m.clear();
    q = f();
    const x = (q.x = eX(s));
    q[0] = Math.min(0.975, q[0] * x.R);
    q[2] = Math.min(0.9, q[2] * x.X);
    q[3] *= x.K;
    q[4] *= x.W;
    q[5] += x.T;
    q[6] *= x.P;
    q[7] = Math.max(-0.02, q[7] + x.V);
    q[8] *= x.H;
    q[9] *= x.U;
    q[10] *= x.A;
    q[11] = Math.max(-0.3, q[11] + x.S);
    q[12] = Math.max(0, q[12] + x.I);
    m.set(k2, q);
    return q;
  };
  const UE = new Map(),
    eU = (s) => {
      const k =
        s.en * 1e6 +
        (s.um | 0) * 1e5 +
        (s.ut | 0) * 1e4 +
        (s.uv | 0) * 1000 +
        (s.uf | 0) * 100 +
        (s.ua | 0) * 10 +
        (s.uh | 0) +
        (s.en == 4 ? 1e7 * ((s.vj ?? 5) + 11 * (s.vx ?? 5) + 121 * (s.vy | 0) + 363 * (s.vz | 0)) : 0);
      return eMX(UE, k, s, () => eU0(s));
    },
    eU0 = (s) => {
      let q;
      const um = s.um | 0,
        ut = s.ut | 0,
        uv = s.uv | 0,
        uf = s.uf | 0,
        ua = s.ua | 0,
        uh = s.uh | 0;
      if (s.en == 3)
        q = [
          [0.175, 0.165, 0.215, 0.29][um] + ut * 0.06,
          42000,
          um == 1 ? 0.3 : um == 3 ? 0.42 : 0.52,
          [0.5, 0.75, 0.5, 0.4][um] + ut * 0.5,
          [0.4, 0.55, 1.5, 1.9][um],
          um == 2 ? 760 : um == 3 ? 700 : 640,
          um == 3 ? 1.38 : 1.05,
          0,
          0.17,
          1,
          1,
          0,
          0.13,
          1,
        ];
      /* vapeur : la pression donne la force et le rendement. La détente coupe l'arrivée plus ou moins tôt : tôt, la vapeur travaille en se détendant ; tard, elle pousse fort et part gaspillée */
      if (s.en == 4) {
        const dp = (s.vj ?? 5) - 5,
          dx = (s.vx ?? 5) - 5,
          vy = s.vy | 0,
          vz = s.vz | 0;
        q = [
          [0.085, 0.095, 0.14][uv] * [1, 1, 1.06][uf] * (1 + dp * 0.04) * (1 - dx * 0.055) * [1, 1.08, 1.05][vy] * [1, 1.04, 1.08][vz],
          [850, 950, 780][uv],
          0.34,
          [3.6, 4.2, 5.8][uv] * (1 + dp * 0.025) * [1, 0.9, 0.7][vz],
          [0.35, 0.55, 0.5][uv] * (1 + Math.max(0, dp) * 0.06),
          260,
          [0.86, 1.16, 1.02][uv] * (1 + dp * 0.035) * (1 + dx * 0.05) * [1, 0.99, 0.95][vy],
          0.06,
          0.02,
          1,
          1,
          0,
          0.1,
          1,
        ];
      }
      if (s.en == 5)
        q = [
          [0.5, 0.42, 0.64][ua] * [1, 1.08, 1.22][uh],
          [3200, 6500, 2800][ua],
          [0.34, 0.5, 0.32][ua],
          [1.5, 0.8, 2.3][ua],
          [0.12, 0.5, 0.14][ua],
          300,
          0.88,
          0.08,
          0,
          1,
          1,
          0,
          0.002,
          1,
        ];
      return q;
    };
  const EE = new Map(),
    eM = (s) => {
      const em = s.em | 0,
        ea = s.ea ?? 5,
        ec = s.ec ?? 5,
        k =
          em +
          4 *
            (ea +
              11 * (ec + 11 * ((s.ew | 0) + 3 * ((s.eo | 0) + 3 * ((s.eu | 0) + 3 * ((s.ey | 0) + 4 * ((s.ez | 0) + 3 * (s.en == 2 ? 1 : 0))))))));
      if (s.en > 2) return eU(s);
      if (!s.en) return EE0;
      return eMX(EE, k, s, () => eM0(s));
    },
    EE0 = Object.assign([0.9, 5000, 0.5, 1, 0.1, 120, 1, 0, 1, 1, 1, 0, 0, 1], { x: { ...XF } }),
    eM0 = (s) => {
      const em = s.em | 0,
        ea = s.ea ?? 5,
        ec = s.ec ?? 5;
      let q;
      const E = EM[em],
        ew = s.ew | 0,
        eo = s.eo | 0,
        eu = s.eu | 0,
        ey = s.ey | 0,
        ez = s.ez | 0,
        da = 5 - ea,
        dc = ec - 5;
      q = [
        Math.min(0.972, E[0] + da * 0.0025 + [0, 0.006, 0][ew] + [0, 0.022, -0.006][eo] + [0, 0.006, 0.01][eu] - [0, 0.012, 0.02][ez]),
        E[1],
        E[2] * (1 - dc * 0.055) * [1, 0.84, 1][ez],
        E[3],
        E[4] * (da > 0 ? 1 + da * da * 0.11 : 1 + da * 0.05) * [1, 1.1, 1.3][eu],
        E[5],
        (1 + da * 0.016) * [1, 1.06, 0.96][ew] * [1, 1, 1.2][eo],
        Math.max(0, 0.05 + dc * 0.012 + [0, 0.035, -0.04][ew]) - 0.05,
        (1 - da * -0.03) * [1, 0.84, 1.02][ew] * [1, 0.86, 1.3][eo],
        [1, 1, 1.12][eu] * [1, 0.62, 1, 0.8][ey] * [1, 1, 1.22][eo],
        [1, 1.14, 1.28][eu] * (ey == 3 ? 1.14 : 1) * [1, 1, 1.2][eo],
        ey == 2 ? 0.7 : 0,
        [0, 0.002, 0.003, 0.004][ey],
        ez == 2 ? 1.75 : 1,
      ];
      return q;
    };
  const elec0 = (t) =>
    (EP0[t] ??= (() => {
      const d = full(t, {});
      let P = 0;
      for (let r = 1000; r < d.r * 1.1; r += 100) P = Math.max(P, (torque(d, fresh(), r, 0) * r) / 9549);
      return { P, W: TYPES[t].m * 0.0105 };
    })());
  const pwE = (s) => {
      const w = s.w0 * s.be,
        q = s.p0 * (0.3 + 0.16 * s.pe);
      const E = eM(s),
        q2 = q * E[6];
      return s.en != 1 ? q2 : Math.min(q2, w * EB[s.eb | 0][1] * E[10]);
    },
    whE = (s) => s.w0 * s.be * eM(s).x.C * (s.en == 2 ? 2.1 : s.en == 3 ? 9 : s.en == 4 ? 7 * [1, 1.08, 1.75][s.vy | 0] : s.en == 5 ? 0.85 : 1);
  const mE = (s) =>
    s.en > 2
      ? s.p0 * (0.3 + 0.16 * s.pe) * eM(s)[3] +
        (s.w0 / 0.0105) * s.be * eM(s).x.N * (s.en == 3 ? 0.005 : s.en == 4 ? [0.024, 0.022, 0.019][s.uf | 0] : 0.021)
      : s.p0 * (0.3 + 0.16 * s.pe) * (EM[s.em | 0][3] + (s.en == 2 ? 2.6 : 0)) +
        (s.en == 2 ? s.w0 * s.be * 2.1 * 1.9 : s.w0 * s.be * EB[s.eb | 0][0]);
  const full = (t, s) => {
    const o = full0(t, s);
    /* ancien réglage unique des ailes : on le range à l'avant et à l'arrière */ if (o.wa > 0) {
      const v = o.wa == 1 ? 11 : o.wa + 4,
        w = WAX[t] || '',
        ok = v < 11 || ['auto', 'sup', 'util'].includes(t);
      for (const k of ['pa', 'pb']) if (ok && w.includes(k[1]) && (v < 11 || !o[k])) o[k] = v;
    }
    o.wa = 0;
    /* les trois anciens styles de jantes sont devenus des dessins */ if (o.ja > 0 && !o.d6 && PTY[t]?.includes('d6')) o.d6 = o.ja;
    o.ja = 0;
    if (o.en) {
      const q = elec0(t);
      o.p0 = q.P;
      o.w0 = q.W;
    }
    return o;
  };
  const full0 = (t, s) => {
    const o = { ...MAT, ...TYPES[t].def, ...s, p: s?.p ? [...s.p] : TYPES[t].def.p ? [...TYPES[t].def.p] : undefined };
    if (o.su === undefined) {
      o.su = clamp(o.d * 0.75, 1, 8);
      o.nc = black(o.d, o.su);
    }
    o.rez ??= o.re;
    return o;
  };
  const fresh = () => ({ p: 0, k: 0, b: 0, h: 0, t: 0, s: 0 }); // piston, vilebrequin, bougie, chaîne/transmission, pneus, structure
  const start = () => ({ sn: 0, Tb: 20, sp: 0, wet: 0, fuel: 0, bat: 1, T: 20, rpm: 0, knock: 0, F: 0, gear: 0, cut: 0 });
  /* carrosserie : traînée et masse déduites de la silhouette dessinée */
  function body(s) {
    const p = s.p;
    if (!p) return { cx: 1, m: 0 };
    const H = Math.max(...p),
      ws = (p[3] - p[4]) / 0.57,
      tail = Math.max(0, p[2] - p[1]) / 0.55,
      nose = Math.max(0, p[6] - 0.45),
      bump = Math.abs(p[5] - (p[4] + p[6]) / 2);
    const lt = (s.lt ?? 5) - 5;
    const Cd =
      (s.bs ? 0 : -0.002 * (s.nz | 0) - 0.0012 * (s.nr | 0)) +
      0.0022 * Math.max(0, lt) +
      0.003 * Math.max(0, -lt - 2) +
      0.27 +
      0.11 * clamp(ws - 0.35, 0, 2) +
      0.1 * clamp(tail - 0.45, 0, 2) +
      0.16 * nose +
      0.12 * bump +
      0.09 * s.gr +
      0.0035 * (s.wf - 3) +
      0.0025 * (s.wr - 3) +
      (s.mt === 0 ? 0.045 : s.mt === 2 ? -0.012 : 0) +
      (H - p[0] > 0.55 ? 0.05 : 0);
    const area = (1 + 0.013 * lt) * 1.42 * (s.lg / 1.48) * (H - 0.22) * 0.9 * (1 + 0.006 * (s.wf + s.wr - 6)),
      len = p.reduce((a, y) => a + y, 0) / 7;
    return {
      cx: 0.6 * Cd * area,
      Cd,
      area,
      m: (1 + 0.011 * lt) * s.th * (75 + len * 90) * (0.55 + (0.45 * s.lg) / 1.48) * (1 + 0.008 * (s.wf + s.wr - 6)),
    };
  }
  /* ce que pesait le moteur à pistons d'origine, qu'on enlève */
  const es9 = (t, T0) => {
    const d = TYPES[T0].def;
    return TYPES[T0].m * 0.1 + Math.max(0, d.cc / 49 - 1) * 0.4;
  };
  /* caractère de route d'origine : [tenue en virage, vivacité, temps de réponse (s), roulis, accélération où une roue se lève (m/s², 0 : jamais)] */
  const HD = {
    velo: [0.95, 1.15, 0.05, 1, 0],
    mob: [0.95, 1.1, 0.06, 1, 0],
    moto: [1.12, 1.15, 0.08, 1, 0],
    scoot: [0.9, 1.18, 0.05, 1, 0],
    trip: [0.66, 0.88, 0.12, 1.7, 4.6],
    side: [0.84, 0.84, 0.14, 1.2, 6.2],
    tond: [0.7, 0.95, 0.1, 1.1, 5.4],
    quad: [0.84, 1.12, 0.06, 1.3, 6.6],
    bug: [1.0, 1.06, 0.08, 1.35, 8.4],
    auto: [1, 1, 0.1, 1, 0],
    util: [0.77, 0.82, 0.17, 1.9, 6.8],
    trac: [0.5, 0.72, 0.2, 0.8, 4.2],
    cam: [0.64, 0.64, 0.27, 1.9, 5.2],
    bus: [0.58, 0.6, 0.31, 2.2, 4.9],
    camp: [0.66, 0.7, 0.22, 2.1, 5.3],
    semi: [0.52, 0.5, 0.38, 1.8, 4.6],
    sup: [1.2, 1.12, 0.06, 0.45, 0],
    mono: [1.38, 1.3, 0.04, 0.15, 0],
    crea: [1.12, 1.08, 0.07, 0.6, 0],
    crem: [1.15, 1.15, 0.07, 1, 0],
  };
  /* ce que tes réglages y changent : voie large et ressorts fermes tiennent mieux, hauteur, longueur et charge pèsent */
  function route(T0, s, k, load) {
    const H = HD[T0] || HD.auto,
      V = TYPES[T0],
      d = V.def,
      quatre = BT(T0) == 'auto',
      sp = (s.sp ?? 4) - (d.sp ?? 4),
      lg = quatre && s.lg ? s.lg / (d.lg ?? 1.48) : 1,
      ha = (s.ha ?? 5) - 5,
      ln = (s.ln ?? 5) - 5,
      ch = 1 + load / k.m0;
    k.ag = (k.ag || 1) * H[1] * (1 - ln * 0.025) * ch ** -0.35;
    k.lt = (H[0] / H[1]) * lg ** 0.5 * (1 + clamp(sp, -4, 4) * 0.012 * H[3]) * (1 - ha * 0.012 * H[3]) * ch ** -0.2;
    k.ta = H[2] * (1 + ln * 0.05) * ch ** 0.5;
    k.ro = H[3] * clamp(1 - sp * 0.07, 0.6, 1.5) * (1 + ha * 0.05);
    k.tp = H[4] * lg * (1 + clamp(sp, -4, 4) * 0.02) * (1 - ha * 0.03) * ch ** -0.25;
  }
  /* la ligne sculptée : plus c'est haut et large, plus ça pèse et freine dans l'air ; un nez bas file mieux, une caisse basse tient mieux */
  const HK = ['xh0', 'xh1', 'xh2', 'xh3', 'xh4'],
    WK = ['xw0', 'xw1', 'xw2', 'xw3', 'xw4'],
    v5 = (s, k) => (s[k] ?? 5) - 5,
    taille = (s) => {
      let h = 0,
        w = 0,
        e = 0;
      for (const k of HK) {
        h += v5(s, k) / 5;
        e += Math.abs(v5(s, k));
      }
      for (const k of WK) {
        w += v5(s, k) / 5;
        e += Math.abs(v5(s, k));
      }
      const i = v5(s, 'xi');
      return e + Math.abs(i) ? { h, w, i, nez: v5(s, 'xh4') - h, q: v5(s, 'xh0') - h, e: e / 10 } : null;
    };
  /* un style marqué plaît, une caricature fait fuir */
  const sty = (s) => {
    const t = taille(s);
    return t ? Math.min(0.035, t.e * 0.02) - Math.max(0, t.e - 2.6) * 0.05 : 0;
  };
  /* litres du réservoir. Le plein se porte : rv 5 est la taille d'origine */
  const LIT = {
      velo: 6,
      mob: 8,
      moto: 12,
      scoot: 8,
      trip: 10,
      side: 16,
      tond: 6,
      quad: 14,
      bug: 30,
      auto: 45,
      util: 70,
      sup: 80,
      mono: 110,
      crea: 60,
      crem: 14,
      trac: 80,
      cam: 190,
      bus: 220,
      camp: 90,
      semi: 480,
    },
    litres = (t, s) => (BT(t) == 'auto' || t == 'auto' ? LIT[t] * (0.4 + 0.12 * (s.rv ?? 5)) : 4 + (s.rv ?? 5) * 1.6);
  /* formes d'aileron : [nom, texte, appui, traînée, poids, attrait, fatigue de la caisse] */
  const VOI = [
    ['Deux plans', "Une lame et son volet. Un bon compromis entre l'appui et le vent.", 1, 1, 1, 0, 1],
    ['Lame simple', "Une seule lame fine. Un tiers d'appui en moins, mais elle file.", 0.68, 0.5, 0.55, 0, 1],
    ['Biplan', "Deux étages. Énormément d'appui, et un vrai parachute en ligne droite.", 1.55, 1.75, 1.7, 0.006, 1.03],
    ['Carbone', 'Lames tressées et grandes plaques découpées. Léger, efficace, cher.', 1.14, 0.88, 0.45, 0.016, 1],
    ['Becquet', "Une lèvre posée sur le coffre. Discrète : peu d'appui, presque aucune traînée.", 0.46, 0.26, 0.3, 0.008, 1],
    ['Col de cygne', 'Tenue par le dessus : le dessous de la lame reste lisse et travaille mieux.', 1.24, 1.02, 1.15, 0.012, 1],
    ['Sur mâts', "Haute, dans l'air propre, comme en 1968. Fort appui, mais les mâts tirent sur la caisse.", 1.36, 1.14, 1.05, 0.01, 1.12],
    ['Croissant', "Une lame courbe aux bouts relevés. Elle plaît plus qu'elle n'appuie.", 0.9, 0.84, 0.9, 0.022, 1],
  ];
  /* chaque pièce de carrosserie se choisit à part. 0 : comme le modèle ; 1 à 5 : la pièce d'un des cinq modèles ; ensuite, les dessins du studio.
     un dessin : [nom, texte, kilos en part du véhicule, prise au vent, attrait]. Le cache moteur ajoute le refroidissement et l'usure de la bougie */
  /* les pièces sans modèle : 0 est celle d'origine, puis viennent directement les dessins du studio */
  const SM = new Set(['pm', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6']),
    sansM = (k) => SM.has(k),
    NV = {
      d1: 'Capot',
      d2: 'Pare-chocs',
      d3: 'Rétroviseurs',
      d4: 'Vitres',
      d5: 'Toit',
      d6: 'Jantes',
      d7: 'Siège',
      n1: 'Volant',
      n2: 'Calandre',
      n3: 'Flancs',
      n4: 'Abri',
      n5: 'Halo',
      n6: 'Aileron avant',
    };
  const PIE = {
      pt: 'Tête',
      pr: 'Réservoir',
      ps: 'Selle',
      pf: 'Flancs',
      pq: 'Arrière',
      pa: 'Aile avant',
      pb: 'Aile arrière',
      pm: 'Cache moteur',
      ...NV,
    },
    PIEV = { pt: 'Avant', pf: 'Flancs', pq: 'Arrière', ps: 'Selle', pa: 'Ailes avant', pb: 'Ailes arrière', pm: 'Cache moteur', ...NV };
  const D2 = ['pt', 'pr', 'ps', 'pf', 'pq', 'pa', 'pb', 'pm'],
    D5 = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'],
    D4 = ['pt', 'pf', 'pq', 'pa', 'pb', ...D5],
    PTY = {
      velo: D2,
      mob: D2,
      moto: D2,
      side: D2,
      scoot: ['pt', 'ps', 'pf', 'pq', 'pa'],
      trip: ['pr', 'ps', 'pq', 'pa', 'pb'],
      auto: D4,
      util: D4,
      sup: D4,
      cam: ['pt', 'pf', 'pa', 'pb', ...D5],
      bus: ['pt', 'pf', 'pa', 'pb', ...D5.slice(1)],
      camp: ['pt', 'pf', 'pa', 'pb', ...D5],
      semi: ['pt', 'pf', 'pa', ...D5.slice(1)],
      quad: ['pa', 'pb', 'ps', 'pm', 'd1', 'd2', 'd6', 'n2', 'n3'],
      bug: ['pa', 'pb', 'pm', 'd1', 'd2', 'n3', 'd7', 'n1', 'd6'],
      crea: ['d6'],
      crem: [],
      mono: ['pm', 'd1', 'd3', 'd6', 'n1', 'n3', 'n5', 'n6'],
      tond: ['pa', 'pb', 'n2', 'd1', 'd2', 'n3', 'n4', 'd7', 'n1', 'd6'],
      trac: ['pa', 'pb', 'n2', 'd1', 'd2', 'n3', 'n4', 'd7', 'n1', 'd6'],
    },
    /* où ces dessins se posent : a l'avant, b l'arrière */ WAX = {
      auto: 'ab',
      sup: 'ab',
      util: 'ab',
      quad: 'ab',
      bus: 'ab',
      camp: 'ab',
      cam: 'a',
      trac: 'b',
    };
  const DES = {
    d: {
      pt: [
        ['Café racer', 'Demi-tête de fourche arrondie et petite bulle basse. On se couche derrière.', 0.008, 0.97, 0.014],
        ['Saute-vent', 'Une casquette courte au-dessus du phare. Presque rien, mais du style.', 0.003, 0.99, 0.008],
        ['Deux phares', "Deux ronds côte à côte dans un cadre noir. L'air s'y accroche.", 0.005, 1.02, 0.012],
        ['Phare carré', 'Un carré de verre cerclé de lumière.', 0.003, 1.01, 0.01],
        ['Plaque de course', 'Une plaque blanche, un numéro à y peindre, un petit phare dessous.', 0.002, 1.0, 0.009],
        ['Nez pointu', "Un museau de sport, deux yeux fendus et une bulle. Il fend l'air.", 0.01, 0.955, 0.016],
        ['Monocle', 'Un disque noir et un cercle de lumière.', 0.002, 1.0, 0.012],
        ['Grand tourisme', 'De larges ailes et une haute bulle. Confortable, mais elle prend le vent.', 0.018, 1.03, 0.02],
        ['Lanterne', 'Une lanterne de laiton, comme sur une calèche.', 0.005, 1.02, 0.013],
        ['Masque', 'Cinq lames empilées, un regard de robot.', 0.005, 0.99, 0.013],
        ['Superbike', "Deux grandes optiques en amande, un trait de lumière et deux prises d'air. La tête des sportives.", 0.012, 0.95, 0.022],
        ['Endurance', 'Un museau rond et large, deux gros phares. Faite pour rouler vingt-quatre heures, même de nuit.', 0.014, 0.965, 0.018],
        ['Grand Prix', "Pas de phares : un fond blanc pour le numéro, une bulle haute et l'air qui s'engouffre. Pour la piste.", 0.008, 0.94, 0.02],
        ['Roadster', "Une petite tête nerveuse, quatre yeux, et rien pour s'abriter du vent.", 0.004, 1.005, 0.016],
        [
          'Rapace',
          'Un bec long et bas, des ailerons sur les joues. Ils plaquent la roue avant, et prennent un peu le vent.',
          0.013,
          0.968,
          0.028,
          1,
          1,
          0.012,
        ],
      ],
      pr: [
        ["Goutte d'eau", 'Large devant, effilé vers la selle.', 0.002, 1, 0.01],
        ['Cacahuète', 'Tout petit, haut sur le cadre. Léger, et il découvre le moteur.', -0.012, 0.995, 0.01],
        ['Long, sanglé', 'Long et plat, avec des creux pour les genoux et une sangle de cuir.', 0.004, 0.985, 0.014],
        ['Épaules', "Deux épaules gonflées et leurs prises d'air.", 0.01, 1.01, 0.015],
        ['Enduro', 'Étroit, avec des joues qui descendent devant.', -0.006, 1.0, 0.009],
        ['Cercueil', 'Des arêtes vives et un filet doré.', 0.006, 1.01, 0.013],
        ['Alu riveté', "De l'aluminium nu, des rivets d'avion.", -0.006, 1, 0.016],
        ['Deux bouchons', 'Une console de chrome entre deux moitiés.', 0.012, 1, 0.016],
        ['Tonneau', 'Un cylindre couché, deux cerclages.', 0.006, 1.02, 0.01],
        ['Arête de carbone', 'Une crête de carbone tressé, deux flancs taillés.', -0.008, 0.985, 0.02],
      ],
      ps: [
        ['Solo à ressorts', 'Une seule place, sur deux ressorts. Le passager reste à pied.', -0.004, 0.995, 0.009],
        ['Bosse de course', 'Plate devant, une bosse derrière. Dure pour le dos.', 0.002, 0.98, 0.013],
        ['Cousue', 'Des boudins cousus, comme dans une vieille américaine.', 0.003, 1, 0.012],
        ['Creusée', 'Le pilote assis bas, le passager en hauteur.', 0.004, 1, 0.011],
        ['Banane', 'Longue et relevée, un arceau chromé au bout.', 0.008, 1.01, 0.012],
        ['Dossier', 'Large, moelleuse, avec un vrai dossier.', 0.014, 1.02, 0.02],
        ['Mousse nue', 'Deux centimètres de mousse sur une coque. Légère, et sans pitié.', -0.008, 0.99, 0.008],
        ['Losanges', 'Un cuir matelassé, un clou de laiton à chaque croisement.', 0.003, 1, 0.016],
        ['Deux étages', 'Une selle de sport, avec un coussin perché derrière.', 0.002, 0.99, 0.012],
      ],
      pf: [
        ['Plaque ovale', 'Une plaque blanche de chaque côté, prête pour un numéro.', 0.002, 1, 0.008],
        ['Alu percé', "Un triangle d'aluminium allégé de trous.", -0.003, 1, 0.01],
        ['Persiennes', 'Des fentes qui laissent sortir la chaleur.', 0.002, 1.0, 0.01],
        ['Carbone', 'Deux panneaux tressés, tendus sur le cadre.', -0.004, 0.99, 0.014],
        ['Écopes', "Deux bouches qui avalent l'air.", 0.005, 1.01, 0.012],
        ['Cuir sanglé', 'Du cuir épais, deux boucles.', 0.004, 1, 0.012],
        ['Tubes', 'Un treillis de tubes et rien derrière.', -0.002, 1.01, 0.01],
        ['À nu', 'Aucun flanc : on voit la batterie et les câbles.', -0.008, 1.01, 0.006],
      ],
      pq: [
        ['Dos de course', 'Une coque fermée, un numéro derrière.', 0.003, 0.975, 0.013],
        ['Feu rond', 'Un moignon court et un gros feu rond.', -0.003, 1, 0.01],
        ['Queue haute', 'Relevée, pointue, un trait de lumière au bout.', 0.002, 0.985, 0.014],
        ['Arceau', "Un grand arceau chromé pour s'adosser.", 0.005, 1.01, 0.011],
        ['Deux fusées', 'Deux cônes de chrome, une flamme rouge au fond.', 0.005, 1, 0.014],
        ['Barre lumineuse', "Une ligne rouge, rien d'autre.", -0.001, 0.995, 0.012],
        ['Porte-plaque long', 'La plaque et le feu portés loin derrière.', 0.002, 1.005, 0.007],
        ['Tubes', 'Un petit porte-bagages en tubes.', 0.004, 1.01, 0.008],
      ],
      pa: [
        ['Courte', 'Juste de quoi garder les yeux secs.', -0.003, 0.995, 0.008],
        ['Longue jupe', 'Elle descend sur la roue des deux côtés.', 0.006, 0.985, 0.013],
        ['Haute', 'Loin du pneu : la boue passe dessous.', 0.001, 1.015, 0.009],
        ['Carbone', 'Une lame tressée, ajourée.', -0.004, 0.99, 0.014],
        ['Nervurée', 'Trois nervures et un jonc de chrome.', 0.003, 1, 0.012],
        ['Alu martelé', 'Une tôle battue à la main, les bords roulés.', -0.001, 1, 0.013],
        ['Lames', 'Quatre lames décalées, comme une carapace.', 0.002, 1, 0.013],
        ['Aucune', "La roue à l'air. Léger, et tu prends tout dans la figure.", -0.008, 1.01, 0.004],
        ['Flèche', 'Une arête vive, deux pans qui tombent et une joue en triangle le long de la fourche.', 0.001, 0.978, 0.019],
        ['Griffe', 'Deux arêtes, une vallée entre elles et deux petits ailerons. La plus travaillée.', 0.004, 0.975, 0.024],
      ],
      pb: [
        ['Courte', 'Coupée juste derrière la selle.', -0.004, 0.995, 0.009],
        ['Longue jupe', 'Elle enveloppe la moitié de la roue.', 0.009, 0.98, 0.015],
        ['Haute', 'Loin du pneu : la boue passe dessous.', 0.001, 1.01, 0.008],
        ['Carbone', 'Une lame tressée, ajourée.', -0.005, 0.99, 0.014],
        ['Nervurée', 'Trois nervures et un jonc de chrome.', 0.004, 1, 0.012],
        ['Alu martelé', 'Une tôle battue à la main, les bords roulés.', -0.001, 1, 0.013],
        ['Lames', 'Quatre lames décalées, comme une carapace.', 0.002, 1, 0.013],
        ['Aucune', "La roue à l'air. Léger, et une raie d'eau dans le dos.", -0.01, 1.01, 0.004],
        ['Flèche', 'Une arête vive et une queue en pointe, au ras du pneu.', 0.001, 0.985, 0.018],
        ['Griffe', "Deux arêtes et une vallée entre elles, jusqu'à la pointe.", 0.004, 0.982, 0.022],
      ],
      pm: [
        ['Sabot', "Une coque sous le moteur : elle le protège des pierres. Le haut reste à l'air.", 0.01, 0.985, 0.01, 0.97, 0.92],
        ['Flancs percés', 'Deux tôles trouées de chaque côté.', 0.012, 0.99, 0.013, 0.95, 0.92],
        ['Coque pleine', "Tout le moteur disparaît. Il chauffe, mais l'air glisse.", 0.018, 0.955, 0.018, 0.86, 0.72],
        ['Facettes', 'Une coque taillée comme une pierre.', 0.018, 0.96, 0.022, 0.87, 0.74],
        ['Persiennes', "Des lames empilées. L'air passe entre elles.", 0.015, 0.985, 0.018, 0.95, 0.85],
        ['Cage de tubes', 'Un treillis tout autour. Il encaisse les chutes et laisse tout voir.', 0.016, 1.01, 0.014, 1, 1],
        ['Grillage', "Une maille d'acier tendue sur un cadre.", 0.01, 1, 0.013, 0.98, 0.92],
        ["Capot d'avion", "Rond, riveté, avec une bouche devant qui force l'air sur les ailettes.", 0.022, 0.965, 0.024, 0.97, 0.78],
        ['Vitrine', 'Du verre et du chrome. On voit tout, et ça chauffe.', 0.024, 0.97, 0.026, 0.84, 0.72],
        ['Laiton', 'Des plaques de laiton, des hublots, des rivets.', 0.03, 0.985, 0.024, 0.9, 0.76],
        ['Arceaux', 'Trois arceaux de chrome par côté.', 0.012, 1.005, 0.015, 1, 1],
        ['Néons', 'Une coque sombre et quatre traits de lumière.', 0.02, 0.965, 0.024, 0.85, 0.74],
        [
          'Peau de course',
          "Une peau très fine tendue sur chaque bosse du moteur, avec une prise d'air au-dessus et des ouïes sur les côtés. Au plus près, elle fend l'air, et elle garde la chaleur.",
          0.012,
          0.94,
          0.03,
          0.88,
          0.7,
        ],
      ],
    },
    v: {
      pa: [
        ['Fondues', 'La tôle se gonfle en douceur et se referme sur la roue, sans une arête.', 0.0005, 1, 0.01],
        ['Épaulées', 'De vraies hanches qui débordent. Plus de tôle, plus de vent.', 0.0014, 1.006, 0.022],
        ['Creusées', 'Un creux court tout autour, et la lumière y tourne.', 0.0006, 1.0025, 0.018],
        ['Ovales', "Le passage s'étire et s'aplatit. L'air glisse mieux, la roue a moins de place.", 0.0004, 0.997, 0.013],
        ['Taillées', 'Une arête nette au milieu du bombé, comme un coup de ciseau dans la tôle.', 0.0012, 1.005, 0.025],
        ['À jonc', "Un bourrelet rond posé autour de la roue, à l'ancienne.", 0, 1.0015, 0.004],
      ],
      pb: [
        ['Fondues', 'La tôle se gonfle en douceur et se referme sur la roue, sans une arête.', 0.0005, 1, 0.01],
        ['Épaulées', 'De vraies hanches qui débordent. Plus de tôle, plus de vent.', 0.0014, 1.006, 0.022],
        ['Creusées', 'Un creux court tout autour, et la lumière y tourne.', 0.0006, 1.0025, 0.018],
        ['Ovales', "Le passage s'étire et s'aplatit. L'air glisse mieux, la roue a moins de place.", 0.0004, 0.997, 0.013],
        ['Taillées', 'Une arête nette au milieu du bombé, comme un coup de ciseau dans la tôle.', 0.0012, 1.005, 0.025],
        ['À jonc', "Un bourrelet rond posé autour de la roue, à l'ancienne.", 0, 1.0015, 0.004],
      ],
      pt: [
        ['Quatre phares', 'Deux ronds de chaque côté, cerclés de chrome.', 0.003, 1.01, 0.012],
        ['Barre lumineuse', "Une seule ligne de lumière, d'une aile à l'autre.", 0.002, 0.995, 0.014],
        ["Nid d'abeille", 'Une bouche noire à mailles serrées. Le moteur respire.', 0.003, 1.01, 0.013],
        ['Bouche ovale', 'Un grand ovale cerclé, comme sur une vieille sportive.', 0.003, 1.005, 0.014],
        ['Dents de chrome', 'Une rangée de dents. Elle sourit, ou elle mord.', 0.006, 1.015, 0.013],
        ['Persiennes', 'De longues lames de chrome, du haut en bas.', 0.004, 1.01, 0.014],
        ['Croix', 'Deux bras de métal qui se croisent sur une grille noire.', 0.004, 1.008, 0.015],
        ['Trois bouches', 'Trois ouvertures rondes. Le radiateur aime, le vent moins.', 0.002, 1.018, 0.016],
        ['Moustaches', "Deux ailes de chrome de part et d'un blason.", 0.003, 1.004, 0.014],
      ],
      pf: [
        ['Bois', 'Des panneaux de bois verni dans leur cadre.', 0.01, 1.005, 0.016],
        ['Baguette chromée', "Un trait de chrome d'une roue à l'autre.", 0.002, 1, 0.01],
        ['Bas de caisse', "Une jupe basse qui tient l'air dessous.", 0.005, 0.985, 0.013],
        ['Flèche', 'Une flèche en deux tons.', 0.001, 1, 0.011],
        ['Alu riveté', "Une bande d'aluminium et ses rivets.", 0.004, 1, 0.012],
        ['Damier', 'Une bande à carreaux, comme un drapeau.', 0.0005, 1, 0.014],
        ['Double filet', 'Deux traits de peinture tirés à la main.', 0.0002, 1, 0.008],
        ['Ouïes', 'Quatre fentes derrière la roue avant. Les freins respirent.', 0.001, 1.004, 0.013],
        ['Flammes', 'Des langues de feu qui partent de la roue avant.', 0.0005, 1, 0.02],
        ['Tôle ondulée', 'Des nervures sur toute la longueur. Raide et lourd.', 0.007, 1.008, 0.012],
      ],
      pq: [
        ['Ailerons fifties', 'Deux ailerons pointus et leurs feux en obus.', 0.006, 1.01, 0.017],
        ['Quatre feux ronds', 'Deux de chaque côté.', 0.001, 1, 0.011],
        ['Bandeau rouge', 'Une ligne de feu sur toute la largeur.', 0.001, 1, 0.013],
        ['Diffuseur', "Des lames noires sous le pare-chocs. L'air sort plus vite.", 0.004, 0.985, 0.013],
        ['Persiennes', 'Des lames noires sur le coffre.', 0.003, 0.995, 0.011],
        ['Canons au milieu', "Deux gros canons d'échappement au centre.", 0.002, 1.002, 0.017],
        ['Colonnes de feux', 'Des feux tout en hauteur, un de chaque côté.', 0.001, 1, 0.013],
        ['Grille noire', "Une grille sur toute la largeur. L'arrière respire.", 0.002, 1.004, 0.012],
        ['Jonc et blason', 'Un trait de chrome et un rond gravé.', 0.0015, 1, 0.01],
      ],
      /* capot : poids, vent, attrait, puis ce qu'il fait au refroidissement */
      d1: [
        ['Bandes de course', 'Deux bandes blanches. Elle ne va pas plus vite, mais on le croit.', 0.0002, 1, 0.012],
        ["Prise d'air", "Une bouche ouverte vers l'avant. Le moteur respire, le vent s'y prend.", 0.0015, 1.01, 0.014, 1.05],
        ['Double bosse', 'Deux bosses parallèles, comme sur une course des années 60.', 0.002, 1.004, 0.016],
        ['Ouïes', "Des fentes de chaque côté : l'air chaud s'échappe.", 0, 1.006, 0.012, 1.04],
        ['Nervures', 'Quatre plis dans la tôle. Plus raide, un rien plus lourd.', 0.0012, 1, 0.009],
        ['Panneau noir mat', 'Du composite, tenu par quatre attaches rapides. Léger, mais il garde la chaleur.', -0.0045, 1, 0.012, 0.985],
        ['Sangles de cuir', 'Deux sangles et leurs boucles. Il ne se lèvera pas tout seul.', 0.0006, 1.003, 0.015],
        ['Boîte à air', 'Elle dépasse du capot, deux bouches devant. Beaucoup de frais, beaucoup de vent.', 0.003, 1.022, 0.024, 1.08],
        ['Lames chromées', 'Neuf joncs en travers, qui renvoient la lumière.', 0.0018, 1.003, 0.014],
        ['Figure de proue', 'Une arête de chrome et une petite figure ailée au bout.', 0.0015, 1.004, 0.022],
      ],
      d2: [
        ['Lame chromée', 'Une lame bombée, un jonc au-dessus.', 0.006, 1.004, 0.014],
        ['Double tube', 'Deux tubes et quatre montants. Simple, costaud.', 0.005, 1.006, 0.012],
        ['Butoirs', 'Une lame et deux gros butoirs de caoutchouc.', 0.008, 1.007, 0.015],
        ['Massif noir', "Un bloc de caoutchouc. Il encaisse tout, et il n'est pas beau.", 0.009, 1.008, 0.004],
        ['Intégré', 'Peint comme la caisse, bouche noire au milieu. Il fait glisser le vent.', 0.004, 0.99, 0.013],
        ['Poutre de bois', 'Une vraie planche, tenue par quatre ferrures.', 0.007, 1.01, 0.015],
        ['Poutre percée', "De l'acier allégé de trous, avec deux anneaux de remorquage.", 0.01, 1.008, 0.014],
        ['En deux quarts', 'Un morceau à chaque coin, le milieu à nu. Léger.', 0.002, 1.002, 0.016],
        ['Expédition', 'Un arceau de tubes et un treuil devant. Lourd, et prêt à tout.', 0.016, 1.02, 0.02],
      ],
      d3: [
        ['Ronds chromés', 'Une glace ronde cerclée de chrome.', -0.0002, 1, 0.008],
        ['Obus', "Un obus de chrome, étroit : l'air glisse dessus.", 0, 0.997, 0.013],
        ['Carrés noirs', 'Grands, utiles, et pas un regard.', 0.0004, 1.004, 0.003],
        ['Lames', 'Deux fines tiges et une coque effilée.', -0.0003, 0.995, 0.014],
        ['Ailes de carbone', "Le bras est une aile. L'air ne le voit presque pas.", -0.0008, 0.993, 0.018],
        ['Grands bras', 'Deux glaces par côté, loin de la caisse. On voit tout, et le vent aussi.', 0.0014, 1.012, 0.009],
        ['Caméras', 'Deux petites gouttes noires avec un œil bleu. Rien ne dépasse.', -0.0006, 0.988, 0.015],
        ['Gouttes', 'Rondes et peintes comme la caisse.', 0.0002, 1.001, 0.01],
        ['Anneaux', 'Un anneau de lumière de chaque côté.', 0.0002, 1.002, 0.016],
      ],
      d4: [
        ['Fumées', 'On voit dehors, on ne te voit pas dedans.', 0.0006, 1, 0.012],
        ['Ambrées', 'Tout paraît être le soir.', 0.0006, 1, 0.011],
        ['Bleutées', 'Comme sur un autocar de luxe.', 0.0006, 1, 0.01],
        ['Vertes', 'Le vieux verre athermique : il garde un peu de frais.', 0.0009, 1, 0.009],
        ['Miroir', 'Elles renvoient le ciel. Personne ne saura qui conduit.', 0.0008, 1, 0.018],
        ['Noires', 'Opaques. La nuit, bonne chance.', 0.0008, 1, 0.014],
        ['Or', 'Une fine couche dorée, comme sur un casque de pilote.', 0.0008, 1, 0.022],
        ['Plastique', 'Bien plus léger que le verre. Il se raye au premier chiffon.', -0.006, 1, 0.002],
      ],
      d5: [
        ['Deux bandes', 'Les bandes de course, jusque sur le toit.', 0.0002, 1, 0.01],
        ['Deux tons', 'Le toit dans la seconde couleur.', 0.0003, 1, 0.014],
        ['Vinyle', 'Tendu comme du cuir, avec ses coutures. Il pèse, et il garde la pluie.', 0.003, 1.003, 0.016],
        ['Nervures', 'Cinq plis dans la tôle : plus raide.', 0.0015, 1.001, 0.008],
        ['Vitré', 'Un toit de verre cerclé de chrome. Lourd, et placé tout en haut.', 0.008, 1, 0.024],
        ['Barres', 'Deux barres de chrome, de quoi attacher quelque chose.', 0.002, 1.008, 0.011],
        ['Damier', 'Des carreaux peints un par un.', 0.0003, 1, 0.016],
        ['Feux de gabarit', 'Cinq petits feux orange alignés devant.', 0.0006, 1.004, 0.012],
      ],
      d6: [
        ['Cinq branches', 'Simples et solides. Elles vont à tout le monde.', -0.0006, 1, 0.01],
        ['Fil', 'Vingt-huit rayons et un moyeu brillant. Fines, longues à nettoyer.', -0.001, 1.003, 0.016],
        ['Turbine', "Quatorze pales : elles tirent l'air des freins.", 0.0006, 1.003, 0.016, 1.006],
        ['Étoile', 'Cinq bras qui se dédoublent vers le bord.', -0.0003, 1, 0.018],
        ['Pleines', "Presque lisses. L'air glisse, les freins ont chaud.", 0.0012, 0.988, 0.01, 0.99],
        ['Enjoliveurs', 'Tout en chrome, le cœur à la couleur de la caisse.', 0.0016, 0.997, 0.016],
        ['Dix bâtons', 'Dix bras fins. Légères.', -0.0016, 1.002, 0.014],
        ['Trois branches', 'Trois bras larges, très années 80.', 0.0004, 1, 0.014],
        ['Grille', 'Un treillis serré, un cœur doré et des vis tout autour.', 0.0002, 1.003, 0.024],
        ['Cerclées', 'Le pneu est pris sous un anneau boulonné. Il ne déjantera jamais.', 0.0034, 1.006, 0.016],
        ['Trous ronds', 'Un disque percé de huit trous, comme sur un vieux coupé.', 0.0008, 0.998, 0.014],
        ['Bois', 'Douze rayons de frêne, un moyeu de laiton.', 0.0022, 1.006, 0.03],
        ['Pétales', 'Sept pétales pleins autour du moyeu.', 0.0004, 0.999, 0.015],
        ['Néon', 'Un disque noir et un cercle de lumière.', 0.0014, 0.992, 0.024],
      ],
      d7: [
        ['Baquet', 'Une coque peinte, deux mousses. On ne glisse plus.', -0.002, 0.998, 0.014],
        ['Cousu', 'Du cuir à grosses coutures et deux accoudoirs chromés.', 0.002, 1, 0.018],
        ['Tôle à trous', 'Un siège de ferme sur un ressort. Il rend fou de mal au dos.', -0.004, 1, 0.01],
        ['Appui-tête', 'Un tissu épais et un appui-tête.', 0.003, 1.004, 0.014],
        ['Lattes', 'Un banc de jardin, à une place.', 0, 1, 0.014],
        ['Tubes et lanières', 'Deux tubes chromés, des lanières de cuir tendues.', -0.003, 0.999, 0.018],
        ['Rayé', 'Deux couleurs, trois bandes blanches.', 0.001, 1, 0.013],
        ['Course', 'Des flancs hauts et un harnais rouge.', 0.001, 0.996, 0.02],
        ['Fauteuil', 'Un vrai fauteuil de salon, capitonné. Il pèse son poids.', 0.008, 1.008, 0.026],
      ],
      n1: [
        ['Trois branches alu', 'Des branches percées, une jante gainée de cuir.', -0.0005, 1, 0.012],
        ['Bois', 'Un cercle de noyer et ses rivets. Il glisse un peu sous les gants.', 0.0003, 1, 0.016],
        ['Méplat', 'Coupé en bas : les genoux passent.', -0.0004, 1, 0.012],
        ['Papillon', 'Deux poignées et des boutons. On ne croise plus les bras.', -0.0008, 1, 0.018],
        ['Grand cercle', 'Large et fin, à quatre branches. Du bras de levier, peu de place.', 0.0006, 1, 0.01],
        ['Autobus', 'Énorme et presque à plat. Doux à tourner, long à tourner.', 0.0016, 1.001, 0.01],
        ['Chaîne soudée', 'Un vrai tour de chaîne, maillon après maillon. Lourd, et on ne voit que lui.', 0.003, 1, 0.022],
        ['Manche', "Un manche à balai, comme dans un avion. Il faut s'y faire.", -0.0006, 1, 0.018],
        ['Écran', 'Un écran au milieu, des voyants au-dessus. Le soleil gêne.', 0.0004, 1, 0.02],
      ],
      n2: [
        ['Barreaux', 'Sept barreaux de chrome debout.', 0.002, 1.004, 0.012],
        ["Nid d'abeille", 'Des trous à six côtés, dans du noir.', -0.001, 1.002, 0.012, 1.01],
        ['Grillage', 'Un treillis de fil soudé. Il respire mieux que tous les autres, et il prend les feuilles.', -0.002, 1.012, 0.008, 1.05],
        ['Fer à cheval', 'Un arc de chrome autour du radiateur.', 0.002, 1.002, 0.018],
        ['Volets', "Des lames qui se ferment. Moins de vent, moins d'air au radiateur.", 0.001, 0.986, 0.012, 0.965],
        ['Mâchoire', 'Des dents de chrome, en haut et en bas.', 0.003, 1.006, 0.02],
        ['Ronde', 'Un seul trou rond et une hélice derrière.', 0.001, 1.008, 0.018, 1.03],
        ['Planches', 'Quatre lattes de bois et deux ferrures.', 0.002, 1.004, 0.016, 0.98],
        ['Bandeau lumineux', 'Une plaque lisse barrée de lumière.', 0.0005, 0.994, 0.02, 0.97],
      ],
      n3: [
        ['Bande large', 'Une bande blanche sur toute la longueur.', 0.0003, 1, 0.01],
        ['Numéro', 'Un rond blanc et un gros numéro de course.', 0.0003, 1, 0.012],
        ['Damier', 'Une bande à carreaux.', 0.0004, 1, 0.015],
        ['Flammes', "Des langues de feu qui partent de l'avant.", 0.0004, 1, 0.02],
        ['Ouïes', "Cinq fentes. L'air chaud sort par là.", -0.0006, 1.004, 0.012, 1.025],
        ['Lattes de bois', 'Trois lattes vernies, vissées dans la tôle.', 0.004, 1.003, 0.017],
        ['Tôle larmée', "Une plaque d'alu à relief, rivetée. Elle encaisse les coups.", 0.005, 1.002, 0.01],
        ['Jonc chromé', 'Une seule baguette, droite et brillante.', 0.0008, 1, 0.01],
        ['Éclairs', 'Un éclair jaune de chaque côté.', 0.0002, 1, 0.016],
        ['Camouflage', "Des taches au pinceau. On te voit moins, c'est le but.", 0.0005, 1, 0.012],
      ],
      n4: [
        ['Parasol', "Un vrai parasol, planté derrière le siège. L'ombre, et une voile en plein vent.", 0.006, 1.06, 0.02],
        ['Arceau simple', 'Un gros tube derrière la tête.', 0.01, 1.01, 0.008],
        ['Quatre poteaux', 'Quatre tubes et un toit de tôle plat.', 0.024, 1.045, 0.014],
        ['Toile tendue', 'Une bâche sur deux arceaux, à rayures.', 0.009, 1.05, 0.018],
        ['Bardeaux', 'Un petit toit de maison, en bois, à deux pentes. Lourd, et imbattable sous la pluie.', 0.032, 1.07, 0.03],
        ['Bulle', 'Une demi-bulle transparente devant le pilote.', 0.008, 0.985, 0.02],
        ['Panneau solaire', 'Un toit de cellules bleues. Il ne recharge que le voyant.', 0.02, 1.04, 0.022],
        ['Cage', 'Six tubes et un filet de chaque côté.', 0.026, 1.03, 0.02],
      ],
      n5: [
        ['Halo', 'Un arc de titane au-dessus de la tête, et un pied devant les yeux.', 0.011, 1.008, 0.014],
        ['Arceau double', 'Deux bosses derrière le casque.', 0.008, 1.004, 0.012],
        ['Dérive', "Une lame dans l'axe, du casque à l'aileron. Plus droit en ligne, plus lourd à tourner.", 0.004, 0.992, 0.016],
        ['Boîte à air', 'Une grande bouche au-dessus du pilote. Le moteur mange mieux, le vent la voit.', 0.006, 1.012, 0.018, 1.05],
        ['Verrière', "Une bulle complète, comme un avion. L'air glisse, et il fait quarante degrés dessous.", 0.009, 0.965, 0.024, 0.985],
        ['Écran plat', 'Une vitre droite et épaisse, sur un cadre.', 0.01, 1.014, 0.01],
        ['Appui-tête fuselé', 'Une goutte peinte qui prolonge le casque.', 0.003, 0.984, 0.015],
      ],
      /* poids, vent, attrait, puis appui : la dernière valeur est de la tenue en virage */
      n6: [
        ['Une lame', "Une seule aile basse. Un peu d'appui, peu de vent.", 0.003, 1.014, 0.01, 1, 1, 0.02],
        ['Deux étages', 'Deux ailes superposées. Ça colle au virage, et ça freine en ligne droite.', 0.005, 1.03, 0.014, 1, 1, 0.042],
        ['Trois étages', "Trois volets et des dérives. L'appui maximum, la pointe s'en va.", 0.008, 1.05, 0.02, 1, 1, 0.066],
        ['Cuillère', 'Creuse au milieu, comme une cuillère à glace.', 0.004, 1.02, 0.016, 1, 1, 0.03],
        ['Museau pelle', 'Une large pelle, comme dans les années 70.', 0.007, 1.008, 0.018, 0.985, 1, 0.022],
        ['Moustaches', 'Deux petites ailettes de chaque côté du nez.', 0.0015, 1.008, 0.012, 1, 1, 0.012],
        ['Mouette', 'Une aile relevée au milieu, accrochée sous le nez.', 0.005, 1.024, 0.018, 1, 1, 0.038],
        ['Pare-roues', 'Une large lame qui cache les roues avant au vent.', 0.009, 0.978, 0.014, 0.97, 1, 0.008],
      ],
    },
  };
  const fam9 = (t) => (BT(t) == 'auto' || t == 'auto' ? 'v' : 'd'),
    dessins = (t, k) =>
      PTY[t]?.includes(k)
        ? k == 'pm' || k == 'ps'
          ? DES.d[k]
          : fam9(t) == 'v' && (k == 'pa' || k == 'pb')
            ? !WAX[t]?.includes(k[1])
              ? []
              : ['auto', 'sup', 'util'].includes(t)
                ? DES.v[k]
                : DES.v[k].slice(0, 5)
            : DES[fam9(t)][k] || []
        : [],
    /* la famille d'un dessin : une selle de quad est une selle de moto */ famK = (t, k) => (k == 'pm' || k == 'ps' ? 'd' : fam9(t)),
    pieces = (t) => PTY[t] || [],
    vieux = (t, k) => !sansM(k) && !(k == 'pf' && ['auto', 'util', 'sup'].includes(t)) && !(k == 'pb' && t == 'trac');
  /* un cache moteur n'a ni pièce d'origine ni modèle : 0, le moteur est à l'air, puis les dessins */
  /* pièces d'un modèle qui sont les mêmes que celles d'origine sur ce véhicule : on ne les propose pas */ const T4 = [2, 3, 4, 5],
    MORT = {
      velo: { pt: T4, ps: T4, pq: T4 },
      mob: { ps: T4, pq: T4 },
      moto: { pt: [3], pq: [5] },
      side: { pq: [5] },
      scoot: { pt: [4], pa: [2, 5], ps: T4, pq: T4 },
      trip: { ps: T4, pq: T4 },
      trac: { pa: [2] },
      quad: { ps: T4 },
      cam: { pb: [3] },
      bus: { pf: [3] },
      camp: { pf: [2, 3] },
      semi: { pf: [3] },
    },
    mort = (t, k, i, s) => !!MORT[t]?.[k]?.includes(i) || (i == 6 && (k == 'pa' || k == 'pb') && ['auto', 'sup', 'util'].includes(t) && !(s.bs > 0));
  const pieN = (t, k) => (sansM(k) ? 0 : 5) + dessins(t, k).length,
    dessin = (t, k, s) => dessins(t, k)[(s[k] | 0) - (sansM(k) ? 1 : 6)];
  const orne = (t, s) => {
    let m = 0,
      c = 1,
      a = 0,
      h = 1,
      b = 1,
      g = 0,
      n = 0;
    for (const k of pieces(t)) {
      const v = s[k] | 0;
      if (!v) continue;
      n++;
      const q = dessin(t, k, s);
      if (q) {
        m += q[2];
        c *= q[3];
        a += q[4];
        h *= q[5] ?? 1;
        b *= q[6] ?? 1;
        g += q[7] || 0;
      } else if (!sansM(k) && v < 6) {
        const u = (v < 2 ? {} : MOD.bs[v - 1][3]) || {},
          w = MOD.bs[s.bs | 0][3] || {},
          f = (g) => ((u[g] ?? 1) - (w[g] ?? 1)) * 0.16;
        c *= 1 + f('cx');
        m += ((u.mv || 0) - (w.mv || 0)) * 0.16;
        a += ((u.ch || 0) - (w.ch || 0)) * 0.16;
      }
    }
    return n ? { m, c, a, h, b, g } : null;
  };
  /* la place à bord : les clients la paient sur une voiture ou un autobus, presque pas sur une machine de course */
  const AI9 = {
      velo: 0.004,
      mob: 0.007,
      moto: 0.006,
      scoot: 0.01,
      trip: 0.012,
      side: 0.012,
      tond: 0.006,
      quad: 0.006,
      bug: 0.006,
      auto: 0.014,
      util: 0.016,
      trac: 0.008,
      cam: 0.01,
      bus: 0.016,
      camp: 0.016,
      semi: 0.01,
      sup: 0.002,
      mono: 0,
      crea: 0.006,
      crem: 0.006,
    },
    aise = (T0, s) => {
      const t = taille(s),
        A = atlM(T0, s);
      /* une création se vend aussi sur ses places et son coffre */
      if (A) return T0 == 'crea' ? (A.m[4] - 2) * 0.016 + Math.min(0.03, A.m[5] * 0.00005) : (A.m[4] - 1) * 0.012;
      return t ? clamp(t.h * 0.5 + t.w * 0.7, -5, 5) * (AI9[T0] ?? 0.006) : 0;
    },
    ornA = (t, s) => (orne(t, s)?.a || 0) + (s.wi > 0 ? VOI[s.ws | 0][5] : 0);
  /* passage de roue : étirement en hauteur, et jeu qui reste entre l'arche et le pneu */
  /* le diamètre des roues, et ce que l'arche prend en longueur */
  const roueK = (s) => 1 + ((s.dr ?? 5) - 5) * 0.03,
    haLong = (s) => 1 + ((s.hq ?? 5) - 5) * 0.028;
  const haPass = (s) => 1 + ((s.hp ?? 5) - 5) * ((s.hp ?? 5) < 5 ? 0.02 : 0.05),
    jeuPass = (s) =>
      0.067 -
      0.29 * (roueK(s) - 1) +
      Math.min(0, haLong(s) - 1) * 0.2 +
      0.355 * (haPass(s) - 1) +
      ((s.hc ?? 5) - 5) * ((s.hc ?? 5) < 5 ? 0.0125 : 0.024) +
      (4 - s.sp) * 0.006;
  function prep(T0, s, load = 0) {
    const z9 = GEL.get(s);
    if (z9?.k && z9.l === load) return z9.k;
    const k = prep0(T0, s, load);
    if (k.fini) {
      if (z9) {
        z9.k = k;
        z9.l = load;
      }
      return k;
    }
    k.fini = 1;
    const t = taille(s),
      V = TYPES[T0],
      o9 = orne(T0, s);
    if (s.wi > 0 && s.ws) k.sw *= VOI[s.ws][6];
    if (o9?.g) k.mu += o9.g;
    {
      const d = (s.hc ?? 5) - 5;
      if (d) {
        k.lt *= 1 - 0.008 * d;
        k.ro *= 1 + 0.05 * d;
        k.cx *= 1 + 0.009 * d;
        k.sw *= d < 0 ? 1 - 0.05 * d : 1 - 0.02 * d;
      }
      const h = (s.hp ?? 5) - 5;
      if (h) k.cx *= 1 + 0.004 * h;
      {
        const q = (s.hq ?? 5) - 5;
        if (q) k.cx *= 1 + 0.0035 * q;
        const a = (s.dr ?? 5) - 5;
        if (a && ['auto', 'sup', 'util'].includes(T0)) {
          k.R *= roueK(s);
          k.roll *= 1 - 0.016 * a;
          k.m0 += V.m * 0.0045 * a;
          k.sw *= 1 - 0.022 * a;
          k.cx *= 1 + 0.003 * a;
          k.lt *= 1 - 0.006 * a;
        }
      }
      if (s.nz && !s.bs) k.hf *= 1 - 0.008 * s.nz;
      if ((d < 0 || h < 0) && ['auto', 'sup', 'util'].includes(T0)) {
        const f = jeuPass(s);
        if (f < 0.035) k.tw *= 1 + Math.min(0.9, (0.035 - f) * 14);
      }
    }
    if (!s.en && s.ca != 4 && (V.b == 'auto' || T0 == 'auto')) k.m0 += LIT[T0] * 0.12 * ((s.rv ?? 5) - 5) * 0.75;
    if (o9) {
      k.cx *= o9.c;
      k.m0 += V.m * o9.m;
      k.hf *= o9.h;
      k.X = { ...k.X, wb: k.X.wb * o9.b };
    }
    if (t) {
      const av = (v) => (v < 0 ? v / (1 - v * 0.3) : v),
        nu = V.b == 'auto' || T0 == 'auto' ? 0 : Math.max(0, -(v5(s, 'xh3') + v5(s, 'xh4')) / 2);
      /* plus c'est fin, moins on y gagne : l'air décolle derrière, et sur un deux-roues le pilote reste au vent */ k.cx *= clamp(
        (1 + av(t.h) * 0.07) * (1 + av(t.w) * 0.03) * (1 + nu * 0.018) * (1 + t.nez * 0.012 + Math.max(0, t.q) * 0.012) * (1 - Math.abs(t.i) * 0.007),
        0.72,
        1.5,
      );
      k.m0 += V.m * (t.h * 0.008 + t.w * 0.006);
      k.lt *= clamp(1 - t.h * 0.012 + t.w * 0.014, 0.88, 1.12);
      k.tp *= clamp(1 + t.w * 0.02, 0.9, 1.1);
      k.hf *= clamp(1 + t.w * 0.026 + t.h * 0.014, 0.8, 1.18);
      k.sw *= clamp(1 - t.w * 0.04 - t.h * 0.022, 0.78, 1.36);
    }
    if (s.ot == 1 || s.oq == 3 || s.dq == 1 || s.dq == 2) k.lt *= 0.985;
    if (V.def.atl !== undefined) atlK(T0, s, k);
    if (z9) {
      z9.k = k;
      z9.l = load;
    }
    return k;
  }
  function prep0(T0, s, load = 0) {
    let t = T0; // constantes d'un véhicule, calculées une fois par charge
    const L0 = load;
    if (s._t === T0 && s._l === load) return s._k;
    if (s.en && !s.p0) {
      const q = elec0(T0);
      s.p0 = q.P;
      s.w0 = q.W;
    }
    const V = TYPES[t],
      K = s.en ? 1 : s.cc / 49,
      b = body(s),
      cp = comp(s.re ?? 40),
      cz = comp(s.rez ?? s.re ?? 40),
      mf = s.mf | 0,
      mc = s.mc | 0,
      rf = RHO[mf] * (mf == 2 ? cp.m : 1),
      rc = RHO[mc] * (mc == 2 ? cz.m : 1),
      sf = [1, 0.74, 1.05 * cp.k][mf],
      sc = [1, 0.72, 0.95 * cz.k][mc],
      sz = V.m / 130;
    const E = EQ[t]?.[s.eq | 0]?.[2] || {},
      vs2 = (V.vs || 1) ** 2,
      ln = (s.ln ?? 5) - 5,
      ha = (s.ha ?? 5) - 5,
      nb = V.b == 'auto';
    t = BT(t);
    b.cx *= vs2;
    b.m *= vs2;
    if (V.b && !s.p) {
      b.m = V.m * 0.16 * (1 + ln * 0.05 + ha * 0.06);
      b.cx = V.cx * (1 + ha * 0.04 + ln * 0.008) * 0.915;
    }
    b.m += (E.m || 0) / Math.max(0.3, rc);
    b.cx *= E.cx || 1;
    const X = fx(s),
      k0 = Math.min(1.6, K ** 0.3),
      k = {
        V,
        K,
        X,
        R: V.R,
        m0:
          V.m +
          X.m * k0 +
          s.f * 0.9 * K ** 0.55 +
          (K - 1) * 2.2 +
          (s.n - 1) * 1.6 * K ** 0.35 +
          (s.hy && s.hm == 3 ? s.hy * 11 * (nb ? Math.max(1, V.m / 470) : V.m / 470) : 0) +
          s.z * 0.5 * sz +
          s.y * 1.1 * rc +
          b.m * rc -
          (t == 'velo' ? 1.5 : 0) +
          (s.mb === 0 ? s.cc * 0.026 : 0) +
          FM[V.b ? T0 : t] * ((s.ep / 1.6) * rf - 1) +
          (s.lw - 4) * 0.6 * sz +
          (s.tw ? V.m * 0.08 : 0) +
          s.hy * (t == 'auto' ? 9 : 9 * Math.min(1, V.m / 260)) * (nb ? Math.max(1, V.m / 470) : 1) +
          (s.cy - 1) * (1.6 + s.cc * 0.011) +
          s.tu * (3 + s.cc * 0.006) +
          [0, 1.2, 2.4, 4.2][s.dt ? 0 : s.ds] * K ** 0.4 -
          [0, 1.6, 1.6, 0.4, 3, 4][s.dt | 0] * K ** 0.5 -
          [0, 0, 0, 0.001, 0.009, 0.014][s.dt | 0] * s.cc +
          (s.ca == 1
            ? 4 + s.cc * 0.035
            : s.ca == 3
              ? V.m * 0.045
              : s.ca == 4
                ? V.m * 0.085 * [1.45, 1, 0.74, 0.5][s.hb ?? 1] + (s.hj | 0) * 1.2
                : 0) +
          (s.ro ? 3 + 2.6 * K ** 0.45 - s.f * 0.5 * K ** 0.55 : 0) +
          (s.al ? 1.8 : 0) +
          (s.cy > 1 ? [0, 1.1, 1.9, 1.5][s.cf] * s.cy : 0) -
          (s.bi ? [0, 0.5, 0.9][s.bi] * K ** 0.5 : 0) +
          (s.zm ? s.z * [0, 0.22, -0.25, -0.2, -0.34][s.zm] * sz : 0) +
          s.wi * 0.5 * sz * VOI[s.ws | 0][4] -
          (s.mb === 2 ? s.cc * 0.006 : 0) -
          (s.cb ? 22 : 0),
        cx:
          (t == 'auto'
            ? b.cx * (s.cb ? 1.13 : 1)
            : V.cx * (V.b ? (1 + ha * 0.025 + ln * 0.006) * (E.cx || 1) : 1) * (1 - 0.032 * s.y + 0.0008 * s.y * s.y)) *
            (s.ro ? 1.035 : 1) +
          s.wi * (t == 'auto' ? 0.0032 : 0.0021) * VOI[s.ws | 0][3],
        dn:
          s.wi * VOI[s.ws | 0][2] * (T0 == 'mono' ? 0.2 : T0 == 'sup' ? 0.12 : t == 'auto' ? 0.085 : 0.026) +
          (E.dn || 0) * (T0 == 'mono' ? 1.8 : 1) +
          (T0 == 'mono' ? 0.3 : T0 == 'sup' ? 0.22 : 0),
        id: V.b ? Math.min(1, s.r / 4600) : 1,
        el: nb ? Math.max(1, V.m / 470) : 1,
        hk: nb
          ? Math.max(1, V.m / 470)
          : t == 'auto'
            ? 1
            : { velo: 0.055, mob: 0.1, moto: 0.42 }[t] * Math.max(1, V.m / { velo: 45, mob: 70, moto: 170 }[t]) ** 0.6,
        ms: nb ? 700 / (V.m * 1.49) : 1,
        ws: V.b ? (E.w || 1) * (1 + ln * 0.04) : 1,
        air: t == 'auto' ? 0.45 + s.gr * 1.1 : 1 - 0.035 * s.y,
        ref: ((110 * V.m) / 120) * (t == 'auto' ? 1.5 : t == 'moto' ? 1.7 : 1),
        tk: (s.lg / 1.48) ** 0.5,
        mu:
          (E.mu || 0) +
          (V.mu || 0) -
          (V.b ? ha * 0.008 : 0) +
          1.12 -
          0.055 * s.d +
          0.022 * (s.lw - 4) +
          [0.07, 0, -0.1][s.tr] +
          (cale(s).mu || 0) +
          (s.cf == 2 && s.cy > 1 ? 0.02 : 0) +
          (s.il || 0) * 0.0025,
        roll: [-0.0008, 0, 0.0032][s.tr] + 0.0165 - 0.0011 * s.d + 0.0006 * (s.lw - 4) + Math.max(0, s.nc - 60) * 0.00006,
        sf,
        sc,
        vib:
          X.vib *
          (cale(s).vib || 1) *
          [1, 1, 0.5, 0.5, 0.3, 0.36][s.dt | 0] *
          s.cy ** -0.4 *
          (s.cy > 1 ? [1, 0.92, 0.8, 0.85][s.cf] : 1) *
          (s.ca == 1 ? 1.12 : 1),
        kf: X.wk * [1, 1, 1, 3.2, 10, 0.8][s.dt | 0] * [1, 1.1, 0.66][s.bi],
        kr: [3.2, 2.5, 1.9][s.bi],
        tim: X.wh * [1, 1.08, 1.2, 1.42][s.dt ? 0 : s.ds],
        fr: 1 - 0.03 * (s.cy - 1),
        tl: Math.min(0.97, (V.tl || 0.6) + 0.37 * s.tw),
        eff: (0.85 - 0.045 * s.tw) * X.fr,
        tw: (45 / Math.max(10, s.nc)) ** 0.4 * (4 / s.lw) ** 0.35 * (1 + Math.max(0, s.su - 5) * 0.1),
        hf:
          (V.hl || 1) *
          (E.ht || 1) *
          X.ht *
          /* avec un radiateur, c'est l'eau qui emporte la chaleur : les ailettes du cylindre ne comptent presque plus */
          (s.ro && (s.kc == 1 || s.kc == 2) ? MOD.kc[s.kc][3].ht ** -0.8 : 1) *
          (1 + (s.il || 0) * 0.009) *
          [1, 1, 0.9, 0.86, 0.84, 0.66][s.dt | 0] *
          (s.mb === 0 ? 0.84 : s.mb === 2 ? 1.1 : 1) *
          (s.cy > 1 ? [1, 0.93, 1.1, 0.96][s.cf] : 1),
        pf:
          X.wp *
          (1 + (s.il || 0) * 0.022) *
          (s.mb === 0 ? 0.76 : s.mb === 2 ? 1.5 : 1) *
          [1, 1.6, 1.45, 1.1, 1.05, 1.5][s.dt] *
          [1, 0.72, 1, 0.8, 1.3][s.ca],
        H: 20 + s.a * 45 + s.q * 6,
      };
    if (s.en) {
      const D = es9(t, T0);
      k.m0 = k.m0 - s.f * 0.9 - D + mE(s) + (s.es ? V.m * 0.055 : 0);
      k.mu += s.es ? 0.045 : (-0.012 * s.be) / 5;
      k.sw9 = s.es ? 0.72 : 1 + s.be * 0.03;
      k.cx *= s.es ? 0.965 : 0.985;
      k.eff = (0.93 - 0.03 * s.tw) * X.fr;
    }
    k.mu += X.mu;
    k.m0 += V.m * X.mv;
    k.cx *= X.cx;
    k.tl = Math.min(0.97, k.tl + X.tl);
    if (s.tu && s.kb == 1) k.eff *= 0.945;
    k.sw = X.sw * (s.cb ? 1.35 : 1) * (t == 'auto' ? 1 + (s.dl - 5) * 0.045 : 1);
    if (t != 'auto') {
      const gd = s.gd - 5,
        rv = s.en ? 0 : s.rv - 5,
        se = s.se - 5,
        fo = s.fo - 5,
        qu = s.qu - 5;
      k.m0 += (rv * 0.55 + qu * 0.35) * sz;
      k.cx *= 1 + gd * 0.016 + se * 0.009 - Math.max(0, qu) * 0.004;
      k.mu *= 1 - Math.abs(se) * 0.004 + (se > 0 ? se * 0.006 : 0);
      k.sw *= 1 + Math.max(0, fo) * 0.035 + Math.max(0, qu) * 0.02;
      k.ag = 1 - fo * 0.035 + gd * 0.02;
      k.st = 1 + fo * 0.05 - gd * 0.015;
      k.cf = 1 + gd * 0.03 + rv * 0.01 - Math.abs(se) * 0.02;
      load *= 1 - qu * 0.025;
    }
    if (k.sw9) k.sw *= k.sw9;
    k.sway = 0;
    if (t != 'velo') {
      // suspension : talonne si trop molle pour le poids, sautille si trop dure, tangue si mal amortie
      const q = (((k.m0 + load) / (V.m * 1.16 + (V.b ? V.ch * 0.55 : t == 'auto' ? 130 : 10))) * 4) / s.sp,
        z = s.am / (2 * Math.sqrt(s.sp)),
        bot = Math.max(0, q - 1.35) * (1 - X.ada),
        hop = Math.max(0, 0.72 - q) * (1 - X.ada),
        osc = Math.max(0, 0.65 - z) * X.osc,
        dm = Math.max(0, z - 1.6);
      k.mu *= Math.max(0.45, 1 - 0.22 * bot - 0.28 * hop - 0.32 * osc - 0.12 * dm);
      k.sw *= 1 + 1.5 * bot + 0.9 * hop + 0.8 * osc;
      k.mu *= t == 'auto' ? k.tk : 1;
      k.sway = osc;
      k.bot = bot;
      k.hop = hop;
    }
    if (!s.en && s.cc) {
      const c = tient(T0, s),
        o = (q) => Math.max(0, s.cc / c[q] - 1);
      k.kf *= 1 + 3 * o('k');
      k.tim *= 1 + 1.8 * o('h');
      k.sw *= 1 + 1.2 * o('s');
    }
    route(T0, s, k, L0);
    Object.defineProperty(s, '_l', { value: L0, enumerable: false, writable: true });
    Object.defineProperty(s, '_t', { value: T0, enumerable: false, writable: true });
    Object.defineProperty(s, '_k', { value: k, enumerable: false, writable: true });
    return k;
  }
  const BKB = [
      [0.32, 0.3, 1, 1.6],
      [0, 0.14, 0.9, 9],
      [0.15, 0.24, 1, 2.8],
      [0.34, 0.32, 1.25, 1.5],
      [-0.1, 0.2, 0.82, 6],
    ],
    boost = (s, rpm) => {
      if (!s.tu) return 0;
      const b = BKB[s.kb | 0];
      return s.tu * b[2] * clamp((rpm / s.r - b[0]) / b[1], 0, 1);
    };
  function torque(s, w, rpm, sp = boost(s, rpm)) {
    if (s.en) {
      const E = eM(s),
        P = pwE(s) * (1 - 0.22 * w.p) * (1 - 0.1 * w.k),
        x = Math.max(20, rpm) / E[1];
      return ((P * 9549) / E[1] / Math.max(x, E[2])) * clamp((1.05 - x) / 0.05, 0, 1) * (x > 0.5 ? 1 - E[7] * (x - 0.5) * 2 : 1);
    }
    const top = ((((3.3 * s.cc) / 49) * (1 - s.c ** -0.3)) / (1 - 7 ** -0.3)) * (1 - 0.28 * w.p) * (1 - 0.1 * w.b),
      Q = char(s),
      x = (rpm - Q.pk * s.r) / (Q.wd * s.r);
    return top * Q.g * (1 - 0.03 * ((s.cy || 1) - 1)) * (1 + 0.6 * sp) * Math.exp(-x * x) * clamp((1.08 * s.r - rpm) / (0.08 * s.r), 0, 1);
  }
  /* démultiplication totale au-delà de laquelle une première ne sert plus à rien, par véhicule */
  const G1M = {
    velo: 60,
    mob: 48,
    moto: 22,
    auto: 20,
    trip: 50,
    scoot: 28,
    side: 21,
    tond: 26,
    quad: 24,
    bug: 18,
    util: 30,
    trac: 105,
    cam: 38,
    bus: 28,
    camp: 27,
    semi: 50,
    sup: 60,
    crea: 40,
    crem: 22,
    mono: 90,
  };
  /* l'écart choisi fixe l'étendue de la boîte, qui se tasse quand la première devient trop courte. Les écarts sont plus grands en bas qu'en haut, comme sur une vraie boîte */
  const ratio = (s, i, t) => {
      const z9 = GEL.get(s);
      return z9 ? ((z9.r ??= [])[i] ??= ratio0(s, i, t)) : ratio0(s, i, t);
    },
    ratio0 = (s, i, t) => {
      const N = s.n - 1,
        j = N - i;
      if (j <= 0) return s.g;
      const x = Math.log(s.e) * N,
        C = Math.max(0.5, Math.log((G1M[t] || 20) / s.g)),
        L = C * Math.tanh(x / C),
        a = N > 1 ? (0.3 * (j - 1)) / (N - 1) : 0;
      return s.g * Math.exp((L * j * (1 + a)) / (N * (N > 1 ? 1.3 : 1)));
    };
  const broken = (w) => (w.p >= 1 ? 'p' : w.k >= 1 ? 'k' : w.h >= 1 ? 'h' : w.t >= 1 ? 't' : w.s >= 1 ? 's' : null);
  const GF9 = { cam: 2, bus: 2, camp: 2, semi: 2.3, util: 1.45, trac: 1.7, velo: 1.15, mob: 1.15, moto: 1.15, trip: 1.25 };
  const PED = TT({ velo: 75, mob: 55, moto: 0, auto: 0 }, '1');
  PED.scoot = 0;

  function stepE(t, s, w, e, v, slope, load, th, brake, dt, grass) {
    const k = prep(t, s, load),
      au = car1(t),
      m = k.m0 + load,
      dead = !!broken(w),
      G = 9.81,
      E = eM(s),
      W = whE(s),
      froid9 = s.en == 1 ? 1 - (1 - EB[s.eb | 0][3]) * clamp(e.sn || 0, 0, 1) * (1 - E[11]) : 1;
    let red = (s.g * E[1]) / (1.02 * (TYPES[t].def.r || 5000));
    e.gear = 0;
    e.cut = 0;
    e.knock = 0;
    e.sp = 0;
    e.rpm = dead ? 0 : ((v * red) / k.R) * 9.549;
    if (E[13] > 1 && !dead) {
      const c9 = e.g2 ? 0.86 : 0.74;
      e.g2 = (e.rpm * E[13]) / E[1] < c9;
      if (e.g2) {
        red *= E[13];
        e.rpm *= E[13];
      }
    }
    const vide = e.bat <= 0.015;
    if (vide && !e.live) {
      e.bat = 1;
      e.rc = (e.rc || 0) + 1;
    }
    let tu9 = 1;
    if (s.en == 3) {
      const to = [2.3, 1.1, 2.1, 0.9][s.um | 0] * (s.ut ? 1.35 : 1) * E.x.L,
        cb = th > 0.1 && !dead ? 1 : 0.32 + ((s.t5 ?? 5) - 5) * 0.036;
      e.tu = (e.tu ?? 0) + (cb - (e.tu ?? 0)) * Math.min(1, dt / (cb > (e.tu ?? 0) ? to : to * 0.6));
      tu9 = clamp(e.tu, 0, 1) ** 1.3;
    }
    if (s.en == 4) {
      const vz9 = s.vz | 0,
        g9 =
          (0.35 + 0.1 * s.be) *
          [0.86, 1, 1.12][s.uf | 0] *
          (1 - 0.25 * w.b) *
          [1, 1.02, 0.96][vz9] *
          (s.vy ? 0.94 : 1) *
          (1 - ((s.vj ?? 5) - 5) * 0.02) *
          E.x.Z;
      e.vp ??= [s.uf == 2 ? 0.75 : 0.45, 0.6, 0.95][vz9];
      const us = dead
        ? 0
        : Math.min(1.2, ((e.F || 0) * v) / 1000 / Math.max(0.1, pwE(s))) * [1, 1.12, 0.74][s.uv | 0] * (1 + ((s.vx ?? 5) - 5) * 0.07);
      e.vp = clamp(e.vp + ((g9 * (e.vp < 0.98 ? 1 : 0) - us) * dt) / [70, 46, 16][vz9], 0.12, 1);
      tu9 = clamp(e.vp / 0.55, 0.3, 1);
    }
    if (s.en == 5) {
      const gl = E.x.G * (s.uh == 2 ? 0 : s.uh == 1 ? 0.3 + 0.6 * clamp(e.sn || 0, 0, 1) : 1),
        us = Math.min(1, ((e.F || 0) * v) / 1000 / Math.max(0.1, pwE(s)));
      e.gl = clamp((e.gl || 0) + (us * gl * 0.02 - 0.006) * dt, 0, 1);
      tu9 = (1 - 0.38 * e.gl) * (e.bat < 0.35 && !E.x.D ? 0.55 + e.bat * 1.28 : 1);
    }
    let q0 = dead ? 0 : torque(s, w, e.rpm) * (s.en > 2 ? th * tu9 : th);
    if (e.T > E[5]) q0 *= clamp(1 - (e.T - E[5]) / 70, 0.3, 1);
    if (e.live && e.bat < 0.08) q0 *= clamp(e.bat / 0.08, 0.12, 1);
    let F = (q0 * red * k.eff * (k.du > 1.5 ? 1.9 : 1)) / k.R;
    const gw = grip(s, e.wet, e.sn, e.te),
      lim = k.mu * (m * G + k.dn * v * v) * k.tl * (grass ? GL[s.tr] : 1) * gw;
    e.slip = F > lim;
    if (e.slip) F = lim;
    e.el = th > 0.1 ? 1 : 0;
    const xr9 = e.rpm / E[1],
      ef9 = E[0] - Math.max(0, xr9 - 0.5) * E[7];
    const P = ((F / Math.max(0.2, k.eff) / (k.du > 1.5 ? 1.9 : 1)) * v) / 1000,
      Pin = dead ? 0 : P / ef9 + (0.012 + E[12] * (s.ey == 2 ? 3 * clamp(e.sn || 0, 0, 1) : 1)) * s.p0;
    const rg9 = s.en == 5 ? (s.a5 ? 3 : 0) : s.en < 3 ? (s.en == 2 && s.p4 ? s.rg * 1.25 : s.rg) : 0;
    let rec = 0;
    if (!dead && v > 1.5 && rg9 && (brake || th < 0.05)) {
      const a = brake ? 0.5 + rg9 * 0.16 : s.en == 5 ? 0 : rg9 * 0.075,
        Fr = Math.min(m * a, (pwE(s) * 700) / Math.max(3, v), lim * 0.7);
      rec = Fr;
      if (e.sn > 0.5 && m * a > lim * 0.55 && !brake) e.slip = true;
    }
    const heat = Pin * (1 - ef9) * E[8] + ((rec * v) / 1000) * 0.06;
    e.T = Math.max(
      20,
      e.T + (((heat / s.p0) * 7.5 - (((s.ro ? 0.95 : 0.55) * vent9(s, v / k.V.va)) / 100) * k.air * k.hf * (GF9[t] || 1) * (e.T - 20)) / 0.3) * dt,
    );
    if (s.en == 5) e.T = 20 - 34 * (e.gl || 0);
    const dW = ((Pin * (k.du || 1) - ((rec * v) / 1000) * 0.72 * E[0]) * dt) / 3600;
    e.kwh = (e.kwh || 0) + dW;
    e.bat = clamp(e.bat - (dW * (e.live ? 6 : 1)) / (W * froid9 * (1 - 0.25 * w.p)), 0, 1);
    e.fuel += dW * (s.en == 2 ? 0.34 : s.en == 3 ? 0.098 : s.en == 4 ? 0.098 : s.en == 5 ? 0.2 + (s.uh == 2 ? 0.08 : 0) : 0.13) * E.x.F;
    const ped = PED[t];
    if (ped && v < 4 && th > 0) F += Math.min(ped, (ped * 1.45) / Math.max(0.8, v));
    e.F = F;
    e.fade =
      s.zm == 4
        ? clamp(0.34 + (e.Tb - 20) / 330, 0.34, 1.45) * clamp(1 - (e.Tb - 950) / 350, 0.4, 1)
        : s.zm == 3
          ? clamp(0.92 + (e.Tb - 20) / 1500, 0.92, 1.16) * clamp(1 - (e.Tb - 640) / 420, 0.4, 1)
          : s.zm == 2
            ? clamp(0.55 + (e.Tb - 20) / 330, 0.55, 1.15) * clamp(1 - (e.Tb - 760) / 400, 0.4, 1)
            : clamp(1 - (e.Tb - (s.zm ? 370 : 330)) / 320, 0.3, 1);
    const gb = k.X.ab ? (grass ? gw * 0.9 : gw + (1 - gw) * k.X.ab) : gw,
      bk = brake
        ? m *
          Math.min(
            (1.6 + s.z * 0.75) * k.X.bf * (130 / m) ** 0.22 * e.fade * (k.X.ab ? (grass ? 0.93 : 1 + (0.75 * k.X.ab * (1 - gw)) / (1 - k.X.gw)) : 1) +
              rec / m,
            (k.mu * G + (k.dn * v * v) / m) *
              (0.85 + k.X.bu + (s.zm == 4 ? 0.07 * clamp((e.Tb - 220) / 180, 0, 1) : 0)) *
              (grass ? GL[s.tr] * 0.91 : 1) *
              gb,
          )
        : rec;
    e.Tb = Math.max(
      20,
      e.Tb +
        (((Math.max(0, bk - rec) * v) / (m * (1.1 + s.z * 0.32))) * 0.7 - (e.Tb - 20) * (0.012 + v * 0.0011) * (s.zm == 1 ? 1.75 : 1) * k.X.bc) * dt,
    );
    const res = m * G * (Math.sin(Math.atan(slope)) + (grass ? 0.09 : k.roll)) + k.cx * v * v + bk;
    v = Math.max(0, v + ((F - res) / m) * dt);
    if (!brake && th > 0) v = Math.max(v, au ? 0.9 : 1.3);
    const km = ((v * dt) / 1000) * k.V.wl;
    if (!dead) {
      const over = Math.max(0, e.T - E[5] + 20) / 40;
      w.p +=
        s.en > 2
          ? E[9] *
            km *
            [0.0007, 0.0008, 0.00036][s.en - 3] *
            (s.en == 3 ? [1, 1, 1.5, 1.8][s.um | 0] : 1) *
            (s.en == 4 ? [1, 1.35, 1][s.uf | 0] * [1, 1.1, 1.55][s.vz | 0] * (1 + Math.max(0, (s.vj ?? 5) - 5) * 0.08) : 1) *
            (1 + over)
          : s.en == 2
            ? km * 0.00042 * E[9] * (1 + over)
            : ((Math.abs(dW) * (k.V.wl || 1)) / W / EB[s.eb | 0][2]) *
              E[9] *
              (1 + 0.8 * over * (s.ey == 3 ? 0.3 : 1)) *
              (1 + (e.sn > 0.5 ? 0.5 : 0)) *
              1.6;
      w.k += km * k.vib ** 0.2 * 0.0007 * E[4] * (0.4 + e.rpm / E[1]) * (1 + over);
      w.b += km * 0.00042 * E.x.B * (1 + 2 * over);
      w.h += km * 0.0007 * (Math.max(0, F) / k.ref) ** 2 * k.X.wh;
      w.t +=
        ((km * k.tw * [1.3, 1, 1.15][s.tr] * 0.0021) / s.d) *
        (m / 130) ** 0.25 *
        (1 + (e.slip ? (VAB[s.va | 0] > 1 ? 1.5 : 6) : 0)) *
        k.X.wt *
        (1 + (v / 25) ** 2 * 0.5) *
        1.12;
      w.s +=
        km *
        k.sw *
        (grass ? 2.2 : 1) *
        k.ws *
        (au
          ? ((0.00045 * (0.9 / s.th) ** 2.6) / k.sc) * (1 + (v / 30) ** 2) * ((m * k.ms) / 700) * (0.6 + (0.4 * (1.6 / s.ep) ** 2.2) / k.sf)
          : ((0.00018 * (1.6 / s.ep) ** 2.6) / k.sf) * (m / k.V.m) ** 2);
      for (const i in w) w[i] = Math.min(1, w[i]);
    }
    return v;
  }
  function step(t, s, w, e, v, slope, load, th, brake, dt, grass) {
    if (s.en) return stepE(t, s, w, e, v, slope, load, th, brake, dt, grass);
    const k = prep(t, s, load),
      au = car1(t),
      m = k.m0 + load,
      dead = !!broken(w),
      G = 9.81;
    if (s.n > 1 && !dead) {
      // boîte : cherche le rapport qui pousse le plus, avec une coupure à chaque passage
      e.cut = Math.max(0, e.cut - dt);
      if (!e.cut) {
        const f = (i) => {
          const r = Math.max(((v * ratio(s, i, t)) / k.R) * 9.549, 2000 * k.id);
          return torque(s, w, r) * ratio(s, i, t);
        };
        const here = f(e.gear) * 1.06;
        if (e.gear < s.n - 1 && (f(e.gear + 1) > here || ((v * ratio(s, e.gear, t)) / k.R) * 9.549 > s.r * (th ? 1.04 : 0.6))) {
          e.gear++;
          e.cut = k.X.cut;
        } else if (e.gear > 0 && f(e.gear - 1) > here) {
          e.gear--;
          e.cut = k.X.cut;
        }
      }
    }
    const rat = ratio(s, s.n > 1 ? e.gear : 0, t),
      wheel = ((v * rat) / k.R) * 9.549;
    e.rpm = dead ? 0 : Math.max(wheel, (1200 + 1000 * th) * k.id);
    const bo = boost(s, e.rpm) * th;
    e.sp += (bo - e.sp) * Math.min(1, dt * (bo > e.sp ? BKB[s.kb | 0][3] : 5));
    let q0 = dead ? 0 : torque(s, w, e.rpm, e.sp) * th;
    if (e.T < 95) q0 *= 1 - (k.X.cold * (s.al ? 0.08 : [0.2, 0.2, 0.36, 0.3, 0.1][s.ca]) * (95 - e.T)) / 75;
    /* la force perdue par la chaleur et le cliquetis a quand même été payée en carburant */
    let perte = 1;
    if (e.T > 215) q0 *= perte = clamp(1 - (e.T - 215) / 90, 0.35, 1);
    if (s.ro) q0 *= 1 - ((s.vw ?? 5) - 5) * 0.003;
    const kn =
      s.c * (1 + 0.24 * [1, 0.6, 0.45][s.kr | 0] * e.sp) * (1 + (e.T - 140) / 420) * th * (1.08 - (0.16 * e.rpm) / s.r) * (1 + 0.02 * (s.av - 5)) -
      [0, 0, 1.7, 1.2, (s.al ? 0.3 : -0.5) + (5 - (s.hr ?? 5)) * 0.17 + [0, 0.35, 0.9][s.hj | 0]][s.ca] -
      (s.ro ? 0.25 : 0) -
      k.X.kn;
    const nz = s.kq && e.nx && th && !dead && (e.nos ?? 1) > 0;
    if (nz) {
      e.nos = Math.max(0, (e.nos ?? 1) - dt / 9);
      q0 *= 1.42;
    }
    e.knock = dead || s.ca == 1 ? 0 : clamp((kn + (nz ? 0.7 : 0) - 9.2) / 1.2, 0, 1);
    q0 *= 1 - 0.18 * e.knock;
    perte *= 1 - 0.18 * e.knock;
    if (e.cut > 0.02) q0 *= 0.1;
    if (s.jp > 0.05) q0 *= 1 - (s.jp - 0.05) * 2.4;
    let F = (q0 * rat * k.eff) / k.R;
    e.el = 0;
    const HM = s.hy > 0 ? s.hm | 0 : -1;
    if (HM == 1 && !dead) {
      /* en série : le groupe tourne à son meilleur régime, les roues ne reçoivent que du courant */ const rg9 = 0.72 * s.r,
        Pg = ((torque(s, w, rg9, e.sp) * rg9) / 9549) * th * (e.T > 215 ? clamp(1 - (e.T - 215) / 90, 0.35, 1) : 1);
      e.rpm = th > 0.05 ? rg9 : 1300 * k.id;
      q0 = (Pg * 9549) / Math.max(500, e.rpm);
      F =
        Math.min((Pg * 0.7 * 1000) / Math.max(2.2, v), m * 5.5 + s.hy * 60 * k.hk) *
        k.X.fr *
        clamp((1.09 - (((v * s.g) / k.R) * 9.549) / s.r) / 0.09, 0, 1);
      q0 = Math.min(q0, (((F * v) / 700 + 0.12 * k.hk) * 9549) / Math.max(500, e.rpm));
    }
    if (HM == 2 && !dead) {
      const a9 = Math.max(s.g, Math.min((G1M[t] || 20) * 1.1, (((s.r * 0.82) / 9.549) * k.R) / Math.max(1.2, v))),
        rp = clamp(((v * a9) / k.R) * 9.549, 1200 * k.id, s.r * 1.05);
      e.rpm = rp;
      q0 = torque(s, w, rp, e.sp) * th;
      F = (q0 * a9 * k.eff) / k.R;
    }
    if (s.hy > 0 && !dead) {
      const cap = s.hy * 430 * k.hk * (HM == 3 ? 2.6 : 1);
      if (th > 0.1 && e.bat > 0.02 && (v < 14 || slope > 0.03) && ((v * s.g) / k.R) * 9.549 < s.r * 1.06) {
        const Pw = s.hy * 1500 * k.hk;
        const Fe = Math.min(Pw / Math.max(3, v), s.hy * 130 * k.hk);
        F += Fe;
        e.bat -= (Fe * v * dt) / 1000 / cap;
        e.el = 1;
      } else if ((brake || th < 0.05 || slope < -0.02) && v > 2)
        e.bat = Math.min(1, e.bat + (m * Math.min(2.2, brake ? 2.2 : 0.5) * v * dt * 0.6) / 1000 / cap);
      else e.bat = Math.min(1, e.bat + (0.8 * k.hk * dt) / cap);
    }
    if (k.du > 1.5) F *= 1.9;
    const gw = grip(s, e.wet, e.sn, e.te),
      lim = k.mu * (m * G + k.dn * v * v) * k.tl * (grass ? GL[s.tr] : 1) * gw;
    e.slip = F > lim;
    if (e.slip) F = lim;
    const P = (q0 * e.rpm) / 9549 / k.K,
      q = dead
        ? 0
        : P *
            1.1 *
            (s.ca ? [1, 0.8, 0.88, 0.97, 0.84][s.ca] : 1) *
            [1, 1.12, 1.12, 0.95, 1.04, 1.2][s.dt | 0] *
            (1 + Math.max(0, 5 - s.av) * 0.035) *
            (1 + (s.c - 7) * 0.05) +
          (0.25 * e.rpm) / 5000 +
          0.5 * e.knock,
      h =
        (((s.ro
          ? e.T < 72 + (s.vw ?? 5) * 4
            ? s.wo == 2
              ? 0.15
              : 0.3
            : e.T < 150
              ? 0.85
              : 1.75
          : 0.3 + s.f * 0.12 + (s.zu == 4 ? clamp((e.T - 165) / 30, 0, 1) * 0.55 : 0)) *
          (1 + 0.06 * (s.cy - 1)) *
          (s.ro && e.T < 72 + (s.vw ?? 5) * 4 ? (0.35 + v / k.V.va) / ferme9(s) : vent9(s, v / k.V.va))) /
          100) *
        k.air *
        k.hf;
    e.T = Math.max(20, e.T + ((q - h * (e.T - 20)) / 0.3) * dt);
    const ped = PED[t];
    if (ped && v < 4 && th > 0) F += Math.min(ped, (ped * 1.45) / Math.max(0.8, v));
    e.F = F;
    // freins : ils chauffent, et trop chauds ils ne mordent plus
    e.fade =
      s.zm == 4
        ? clamp(0.34 + (e.Tb - 20) / 330, 0.34, 1.45) * clamp(1 - (e.Tb - 950) / 350, 0.4, 1)
        : s.zm == 3
          ? clamp(0.92 + (e.Tb - 20) / 1500, 0.92, 1.16) * clamp(1 - (e.Tb - 640) / 420, 0.4, 1)
          : s.zm == 2
            ? clamp(0.55 + (e.Tb - 20) / 330, 0.55, 1.15) * clamp(1 - (e.Tb - 760) / 400, 0.4, 1)
            : clamp(1 - (e.Tb - (s.zm ? 370 : 330)) / 320, 0.3, 1);
    const gb = k.X.ab ? (grass ? gw * 0.9 : gw + (1 - gw) * k.X.ab) : gw,
      bk = brake
        ? m *
          Math.min(
            (1.6 + s.z * 0.75) * k.X.bf * (130 / m) ** 0.22 * e.fade * (k.X.ab ? (grass ? 0.93 : 1 + (0.75 * k.X.ab * (1 - gw)) / (1 - k.X.gw)) : 1),
            (k.mu * G + (k.dn * v * v) / m) *
              (0.85 + k.X.bu + (s.zm == 4 ? 0.07 * clamp((e.Tb - 220) / 180, 0, 1) : 0)) *
              (grass ? GL[s.tr] * 0.91 : 1) *
              gb,
          )
        : 0;
    e.Tb = Math.max(
      20,
      e.Tb + (((bk * v) / (m * (1.1 + s.z * 0.32))) * 0.7 - (e.Tb - 20) * (0.012 + v * 0.0011) * (s.zm == 1 ? 1.75 : 1) * k.X.bc) * dt,
    );
    e.fuel +=
      ((((P * k.K) / perte / (0.17 + 0.012 * s.c)) * (1 + 0.1 * e.sp) + (0.12 * k.K ** 0.5 * e.rpm) / 2000) *
        [1, 0.6, 1.36, 1.24, 0.92 * (1 + ((s.hr ?? 5) - 5) * 0.03) * [1, 0.96, 0.9][s.hj | 0] * ((s.hb ?? 1) == 3 ? 1.14 : 1)][s.ca] *
        [1, 1.5, 1.34, 0.8, 0.92, 0.96][s.dt] *
        k.X.co *
        (k.du || 1) *
        (1 - ((s.vw ?? 5) - 5) * 0.005) *
        (s.al ? 0.87 : 1) *
        (HM < 0 ? 1 : 1 - s.hy * [0.016, 0.024, 0.034, 0.038][HM]) *
        dt) /
      32000; // litres
    const res = m * G * (Math.sin(Math.atan(slope)) + (grass ? 0.09 : k.roll)) + k.cx * v * v + bk + (th < 0.05 && !dead ? 18 * k.K ** 0.6 : 0);
    v = Math.max(0, v + ((F - res) / m) * dt);
    if (!brake && th > 0) v = Math.max(v, au ? 0.9 : 1.3);
    const km = ((v * dt) / 1000) * k.V.wl;
    if (!dead) {
      const ts = 195 + (s.si - 8) * 3.2 + (s.jp - 0.05) * 650,
        over = Math.max(0, e.T - ts) / 22,
        cold = Math.max(0, 100 - e.T) / 20,
        hh = k.H / 56,
        x = e.rpm / 6500;
      w.p +=
        km *
          k.pf *
          (0.0007 * (1 + Math.max(0, s.jp - 0.065) * 26) * (1 + over * over) * (1 + Math.max(0, 5 - s.si) * 0.3) +
            0.0009 * cold +
            0.03 * e.knock * (s.si / 8) ** 1.5) +
        (e.T > 262 + (s.si - 8) * 2 ? 0.06 * dt : 0);
      w.k +=
        (km * k.vib * k.kf * 0.001 * ((e.rpm / 4600) * k.vib ** 0.3) ** k.kr * (1 + 0.5 * e.sp) * (0.65 / hh + 0.35 * hh ** 3 * x * x * 2)) / 0.825;
      if (nz) {
        w.p += 0.0035 * dt;
        w.k += 0.003 * dt;
      }
      w.b += km * k.X.wb * [1, 1, 1, 1.25, 1.55][s.ca] * (0.0008 + 0.0012 * cold * k.X.cold + 0.001 * over);
      w.h += km * 0.0009 * (Math.max(0, F) / k.ref) ** 2 * (1 + (s.n - 1) * 0.1) * k.tim;
      w.t +=
        ((km * k.tw * [1.3, 1, 1.15][s.tr] * 0.0021) / s.d) *
        (m / 130) ** 0.25 *
        (1 + (e.slip ? (VAB[s.va | 0] > 1 ? 1.5 : 6) : 0)) *
        k.X.wt *
        (1 + (v / 25) ** 2 * 0.5);
      w.s +=
        km *
        k.sw *
        (grass ? 2.2 : 1) *
        k.ws *
        (au
          ? ((0.00045 * (0.9 / s.th) ** 2.6) / k.sc) * (1 + (v / 30) ** 2) * ((m * k.ms) / 700) * (0.6 + (0.4 * (1.6 / s.ep) ** 2.2) / k.sf)
          : ((0.00018 * (1.6 / s.ep) ** 2.6) / k.sf) * (m / k.V.m) ** 2);
      for (const i in w) w[i] = Math.min(1, w[i]);
    }
    return v;
  }
  /* une simulation de centaines de kilomètres se découpe en petits morceaux pour ne jamais bloquer l'image */
  function use(...a) {
    const g = useG(...a);
    let q;
    do q = g.next();
    while (!q.done);
    return q.value;
  }
  function* useG(t, s, w0, route, load, km, wx) {
    s = { ...s };
    GEL.set(s, {});
    const w = { ...fresh(), ...w0 },
      e = Object.assign(start(), wx),
      dt = 0.5,
      vd = TYPES[t].vd;
    let v = 0,
      d = 0,
      i = 0,
      left = route[0][1],
      day = 0,
      hv = 0,
      skip = 0;
    const o = { flat: 0, hill: 99, Tmax: 0, knock: 0, cold: 0, n: 0 };
    const pt = () => o.tr.push([Math.round(d / 100) / 10, ...['p', 'k', 'b', 'h', 't', 's'].map((q) => +w[q].toFixed(3))]);
    let nx = 0;
    if (e.tr) o.tr = [];
    while (d < km * 1000 && !broken(w) && o.n < 3e6) {
      const sl = route[i][0],
        gr = !!route[i][2],
        down = sl < -0.02;
      v = step(t, s, w, e, v, sl, load, down && v > vd ? 0 : 1, down && v > vd * 1.27, dt, gr);
      if (o.tr && d >= nx) {
        pt();
        nx += km * 25;
      }
      const x = v * dt;
      d += x;
      left -= x;
      day += x;
      o.n++;
      if (!(o.n & 511)) yield;
      if (e.T > o.Tmax) o.Tmax = e.T;
      if (e.knock > 0.1) o.knock++;
      if (e.T < 100 && day > 1500) o.cold++;
      if (sl === 0 && v > o.flat) o.flat = v;
      if (sl > 0.03) hv = v;
      if (left <= 0) {
        if (sl > 0.03 && d < 40000 && !skip) o.hill = Math.min(o.hill, hv);
        i = (i + 1) % route.length;
        left = route[i][1];
        if (route[i][3]) v = 0;
        if (!i) skip = 0;
      }
      if (day > 14000) {
        day = 0;
        e.Tb = 20;
        e.T = 20;
        v = 0;
        e.gear = 0;
        skip = 1;
      }
    }
    if (o.tr) pt();
    o.km = d / 1000;
    o.conso = (e.fuel / Math.max(1, o.km)) * 100;
    o.cout =
      o.conso *
      (s.en == 3 ? 0.88 : s.en == 4 ? [0.12, 0.2, 0.55][s.uf | 0] : s.en ? 1 : [1, 1, 1, 0.52, 1.75][s.ca]) *
      (s.hy && s.hm == 3 ? 0.94 : 1);
    if (s.en) {
      o.en = s.en;
      o.kwh = (Math.max(0.05, e.kwh) / Math.max(1, o.km)) * 100;
      o.ray = (whE(s) / o.kwh) * 100 * (s.en == 1 ? 1 - (1 - EB[s.eb | 0][3]) * clamp(e.sn || 0, 0, 1) * (1 - eM(s)[11]) : 1);
    }
    o.w = w;
    o.broken = broken(w);
    o.flat *= 3.6;
    o.hill = o.hill > 90 ? 0 : o.hill * 3.6;
    o.knock /= o.n;
    o.cold /= o.n;
    return o;
  }
  /* ce que les gens remarquent : le poids à vide (kg), le bruit (dB) et le confort (sur 10) */
  const poids = (t, q) => Math.max(8, prep(t, q, 0).m0 - 75),
    bruit = (t, q) => {
      if (q.en)
        return (
          [0, 46, 48, 94, 66, 60][q.en] + (q.en == 3 ? 0 : (TYPES[t].m > 900 ? 6 : 0) + ((q.pe ?? 5) - 5) * 0.8) + (q.en == 1 && q.eo == 1 ? -4 : 0)
        );
      const cy = q.cy || 1;
      return (
        70 +
        7.5 * Math.log10(Math.max(1, q.cc / 49)) +
        (q.r - 5000) / 550 +
        (q.c - 8) * 1.1 +
        [0, 8, -8, 6, 1][q.ke | 0] +
        [0, 4, -1, 2, -2][q.ki | 0] +
        (q.ks == 1 ? -2 : q.ks == 2 ? 1.5 : 0) +
        (q.dt ? 3 : 0) +
        (q.ca == 1 ? 3 : 0) +
        (q.zu == 2 ? 5 : 0) +
        (q.ro ? -2 : 0) +
        (q.hy > 0 ? -2 : 0) -
        Math.min(4, (cy - 1) * 0.9)
      );
    },
    confort = (t, q) => {
      const k = prep(t, q, 0),
        tr = q.en ? (q.en == 4 ? 2 : q.en == 5 ? 2.4 : 0.5) : 4.2 * k.vib ** 0.8 * (Math.max(1500, q.r) / Math.max(2400, TYPES[t].def.r)) ** 1.6;
      return clamp(10.4 - tr - Math.abs((q.sp ?? 4) - 3) * 0.45 - Math.abs((q.am ?? 4) - 5) * 0.2 - Math.max(0, 4 - (q.lw ?? 4)) * 0.3, 0, 10);
    };
  const ROUTE = {
    mixte: [
      [0, 1200],
      [0.08, 350],
      [0, 500],
      [-0.06, 450],
      [0, 900],
    ],
    plat: [
      [0, 3000],
      [0.02, 300],
      [0, 2500],
      [-0.02, 300],
    ],
    cote: [
      [0, 500],
      [0.08, 500],
      [0.03, 300],
      [-0.07, 650],
    ],
    chemin: [
      [0, 400, 1],
      [0.21, 160, 1],
      [0, 300],
      [-0.12, 220, 1],
    ],
    ville: [
      [0, 450, 0, 1],
      [0.05, 220, 0, 1],
      [0, 380, 0, 1],
      [-0.05, 220, 0, 1],
    ],
    col: [
      [0, 900],
      [0.09, 1400],
      [0, 300],
      [-0.08, 1500],
    ],
    nationale: [
      [0, 6000],
      [0.04, 500],
      [0, 4000],
      [-0.04, 500],
    ],
  };
  const cap = (t, s) => {
    const V = TYPES[t];
    return Math.round(
      (1 +
        (s?.ot == 1 ? 0.06 : 0) +
        (s?.oq == 3 ? 0.04 : 0) +
        (s?.dc == 1 ? 0.08 : s?.dc == 2 ? 0.12 : 0) +
        (s?.dq == 1 || s?.dq == 2 ? 0.08 : 0) +
        (s?.da == 2 ? 0.05 : 0)) *
        (s?.ar ? 520 * (V.vs || 1) ** 3 : (V.ch ?? { velo: 22, mob: 45, moto: 80, auto: 260 }[t])) *
        (V.b ? (1 + ((s?.ln ?? 5) - 5) * 0.06) * (1 + ((s?.ha ?? 5) - 5) * 0.03) * (EQ[t]?.[s?.eq | 0]?.[2].ch || 1) : 1),
    );
  };
  /* ce qu'une pièce demande au reste du moteur */
  const COND = {
      ds3: [(s) => s.ds > 2 && !s.dt, 'Il faut deux arbres à cames.'],
      eau: [(s) => !!s.ro, 'Il faut un moteur refroidi par eau.'],
      huile: [(s) => s.ku > 0, 'Il faut une pompe à huile : choisis un autre graissage.'],
      soupa: [(s) => !s.dt, 'Il faut des soupapes.'],
      cy4: [(s) => s.cy > 3, 'Il faut au moins quatre cylindres.'],
    },
    manque = (k, i, s) => {
      const c = MOD[k]?.[i]?.[6];
      return c && !COND[c][0](s) ? COND[c][1] : '';
    };
  const THK =
    'cc c r f n e cy cf dt ds ca al tu hy av bi il vq jp a q si kh kc kp kk kl ki ke ko ka kx kv kb kr ku kt kw ks kq mb mi ml wq wu wo wj wv zu wn vw'.split(
      ' ',
    );
  /* un accessoire n'est pas proposé là où l'équipement choisi occupe déjà la place */
  const DBL = {
    scoot: {
      1: { dc: [3], p: 'Le grand tablier protège déjà les jambes.' },
      2: { dq: [1, 2, 3], p: 'Le caisson prend déjà toute la place derrière la selle.' },
      3: { dq: [1, 2], p: 'Le plateau arrière du plancher cargo est déjà là.' },
    },
    trip: { 1: { p: 'Le parasol gêne.', da: [1] }, 3: { p: 'Le comptoir gêne.', da: [1] } },
    tond: {
      1: { oq: [1, 2, 3, 4], p: "Le bac à herbe occupe l'arrière." },
      2: { oq: [1, 2, 3], p: "La remorque occupe l'arrière." },
      3: { oq: [1], p: "L'arceau occupe l'arrière." },
    },
    quad: { 1: { oq: [1, 3], p: 'Le porte-bagages est déjà là.' }, 2: { oa: [1, 2, 4], p: 'La lame est déjà devant.' } },
    util: {
      3: { ot: [1, 2, 3, 4], oq: [4], p: 'Le toit de la couchette prend toute la place.' },
      2: { oq: [4], p: "Le toit rehaussé va jusqu'au bout." },
    },
    bug: { 3: { oq: [2], p: 'Les pelles et le bidon prennent la place.' } },
    trac: { 2: { oa: [1, 2, 3, 4], p: "Le chargeur occupe tout l'avant." }, 3: { oq: [1, 2, 3, 4], p: 'La charrue est attelée là.' } },
    bus: { 1: { ot: [1], p: 'La galerie à bagages est déjà sur le toit.' } },
    camp: {
      2: { ot: [1, 4], oq: [2, 3], p: 'Les vélos et le coffre de toit prennent déjà la place.' },
      3: { oa: [2, 4], ot: [1, 2, 4], p: "L'équipement d'expédition l'a déjà." },
    },
    semi: {
      2: { oq: [1, 4], p: 'Rien de plat où le poser sur une citerne.' },
      3: { oq: [1, 2, 3, 4], p: "Les voitures arrivent jusqu'au bout de la remorque." },
    },
    sup: { 2: { oa: [1], p: 'La bavette va déjà avec le diffuseur.' }, 3: { oa: [1], oc: [2], p: "Le kit complet l'a déjà." } },
    mono: { 1: { oa: [1], oq: [1], p: 'Les ailerons sont déjà là.' }, 3: { oa: [1], p: "Le fond plat descend déjà jusqu'au sol." } },
  };
  const double = (ty, k, i, s) => {
    if (!i || !s) return '';
    if (k == 'dq' && i < 4 && s.en == 4) return 'La chaudière occupe déjà le porte-bagages.';
    if (((k == 'ot' && i == 4) || (k == 'oq' && i == 1)) && (car1(ty) || ty == 'mono')) return "L'aileron se règle déjà dans « Aileron ».";
    const d = DBL[ty]?.[s.eq | 0];
    if (d?.[k]?.includes(i)) return d.p;
    if (
      k == 'da' &&
      i == 1 &&
      ty != 'trip' &&
      ((s.y > 0 && !(s.pt > 5)) || (s.pt ? [4, 6, 11, 13, 16, 17, 18, 20].includes(s.pt) : s.bs == 3)) &&
      ty != 'scoot' &&
      (TYPES[ty].b || ty) == 'moto'
    )
      return 'Le carénage a déjà sa bulle.';
    if (k == 'da' && i == 2 && (s.pt ? [4, 6, 11, 13, 16, 17, 18, 19, 20].includes(s.pt) : s.bs == 3) && (TYPES[ty].b || ty) == 'moto')
      return 'Le nez du carénage prend la place.';
    if (k == 'oc' && s.bs == 2 && (i == 1 || i == 2) && TYPES[ty].def.p) return "Le marchepied d'époque est déjà là.";
    if (k == 'oc' && i == 3 && s.bs) return 'Cette carrosserie a déjà ses propres ailes.';
    if (k == 'oa' && i == 4 && s.bs) return 'Cette carrosserie a déjà sa calandre.';
    if (k == 'oq' && i == 4 && s.bs == 3 && (TYPES[ty].def.p || ty == 'mono')) return 'Il y a déjà une dérive.';
    if (k == 'oq' && i == 1 && s.wi > 0 && car1(ty)) return 'Il y a déjà un aileron ici.';
    if (k == 'oq' && i == 4 && !['auto', 'sup'].includes(ty)) return 'Ces ailerons demandent une malle basse et longue.';
    if (k == 'oc' && i == 3 && ['mono', 'bug'].includes(ty)) return 'Ici, les roues sont loin de la caisse.';
    if (k == 'oc' && i == 3 && ((s.pa > 5 && s.pa < 11) || (s.pb > 5 && s.pb < 11))) return 'Tes ailes sont déjà fondues autour des roues.';
    if (k == 'oq' && i == 2 && ty == 'trac') return "Le relevage et l'attelage occupent l'arrière.";
    if (k == 'oa' && i == 2 && ty == 'mono') return 'Le nez est trop fin pour le porter.';
    if (k == 'oq' && ty == 'mono' && (i == 2 || i == 3)) return "La boîte et les pots occupent l'arrière.";
    return '';
  };
  const sansDouble = (ty, s) => {
    let o = s;
    for (const k of ['oa', 'ot', 'oc', 'oq', 'da', 'dc', 'dq'])
      if (s[k] && double(ty, k, s[k] | 0, s)) {
        if (o === s) o = { ...s };
        o[k] = 0;
      }
    return o;
  };
  /* chaque façon de refroidir n'a de sens que sur son moteur */
  const froid9 = (s) => {
    if (!s.ro || s.en > 2) {
      s.wq = s.wu = s.wo = s.wj = s.wv = 0;
      s.vw = 5;
    }
    if (s.ro || s.en) s.zu = 0;
    if (s.en) {
      s.wn = s.wo = 0;
      s.vw = 5;
    }
    if (s.wn && manque('wn', s.wn, s)) s.wn = 0;
    if (s.dt > 1) {
      s.wn = 0;
      s.cf = 0;
      s.il = 0;
    }
  };
  /* le souffle : ce qui passe à l'arrêt, puis ce que la vitesse ajoute */
  /* thermostat fermé : l'eau ne passe plus par le radiateur, un gros faisceau ne refroidit donc pas trop un moteur froid */
  const ferme9 = (s) => ['wq', 'wo', 'wj', 'wv'].reduce((a, k) => a * (MOD[k][s[k] | 0]?.[3].ht || 1), 1);
  const vent9 = (s, v) => (s.ro ? [0.35, 0.13, 0.5, 0.66][s.wu | 0] + v : s.zu == 2 ? 1.02 + v * 0.32 : s.zu == 3 ? 0.58 + v : 0.35 + v);
  const norme = (s) => {
      const q = norme0(s);
      froid9(q);
      return q;
    },
    norme0 = (s) => {
      for (const k of XEA)
        if (XE[s.en]?.includes(k)) s[k] ??= XD[k] ? 5 : 0;
        else s[k] = XD[k] ? 5 : 0;
      if (s.en) {
        for (const k of 'cf dt ds ca al tu hy bi il vq kh kc kp kk kl ki ke ko ka kx kv kb kr ku kt kw ks kq'.split(' ')) s[k] = 0;
        s.cy = 1;
        s.mb = 1;
        s.n = 1;
        s.f = 1;
        s.r = EM[s.em | 0][1];
        if (!s.es && s.en < 3) s.be = Math.min(6, s.be);
        s.hm = 0;
        if (s.en < 3) s.um = s.ut = s.uv = s.uf = s.ua = s.uh = s.vy = s.vz = 0;
        else {
          s.ew = s.eo = s.eu = s.ey = s.ez = s.em = s.eb = s.es = 0;
          s.ea = s.ec = 5;
          s.ro = 0;
          s.r = eM(s)[1];
          if (s.en != 3) s.um = s.ut = 0;
          if (s.en != 4) {
            s.uv = s.uf = s.vy = s.vz = 0;
            s.vj = s.vx = 5;
          }
          if (s.en != 5) s.ua = s.uh = 0;
        }
        return s;
      }
      s.ew = s.eo = s.eu = s.ey = s.ez = s.um = s.ut = s.uv = s.uf = s.ua = s.uh = s.vy = s.vz = 0;
      s.ea = s.ec = s.vj = s.vx = 5;
      if (!s.tu) s.kb = s.kr = 0;
      if (!s.hy) s.hm = 0;
      if (s.hm == 1 || s.hm == 2) {
        if (s.n > 1) {
          s.n9 = s.n;
          s.x9 = s.kx | 0;
        }
        s.n = 1;
        s.kx = 0;
      } else if (s.n9) {
        if (s.n == 1) {
          s.n = s.n9;
          s.kx = s.x9 | 0;
        }
        s.n9 = 0;
      }
      if (s.dt || s.ds < 2) s.kv = 0;
      if (!s.al) s.kw = 0;
      for (const k of ['kv', 'kr', 'kw']) if (manque(k, s[k] | 0, s)) s[k] = k == 'kr' ? 1 : k == 'kv' ? 1 : 1;
      return s;
    };
  /* prix de la batterie et du moteur, en unités de fabrication */
  const elec = (s) => s.en == 1 || s.en == 2,
    nrj = (s) => (s.en == 1 ? 'el' : s.en == 2 || s.ca == 4 ? 'h2' : s.en == 3 ? 'tu' : s.en == 4 ? 'va' : s.en == 5 ? 'ai' : s.hy > 0 ? 'hy' : 'th'),
    prixE = (s) =>
      s.en > 2
        ? s.en == 3
          ? s.pe * 7 + s.be * 0.4
          : s.en == 4
            ? s.pe * 1.3 + s.be * 1.1 + [0, 4, 13][s.vz | 0] + [0, 3, 10][s.vy | 0] + Math.max(0, (s.vj ?? 5) - 5) * 1.2
            : s.pe * 1.4 + s.be * 1.8
        : s.en
          ? s.be * (s.en == 2 ? 7 : 2.1 * EB[s.eb | 0][4]) + s.pe * [1, 1.8, 3.6, 6][s.em | 0] * (s.en == 2 ? 2.2 : 1)
          : [0, 0, 0, 9, 34 + [-9, 0, 14, 26][s.hb ?? 1] + [0, 5, 14][s.hj | 0]][s.ca] + (s.hy ? s.hy * 2.2 : 0);
  return {
    sansM,
    famK,
    XE,
    XD,
    XEA,
    eX,
    CYU,
    ccB,
    ccLim,
    cylMax,
    tient,
    taille,
    atlM,
    sty,
    HD,
    MATN,
    MATV,
    matiere,
    matOld,
    THK,
    EM,
    EB,
    eM,
    pwE,
    whE,
    mE,
    nrj,
    elec,
    haPass,
    roueK,
    haLong,
    jeuPass,
    litres,
    aise,
    orne,
    ornA,
    VOI,
    PIE,
    PIEV,
    DES,
    fam9,
    pieces,
    dessins,
    mort,
    dessin,
    pieN,
    vieux,
    VAB,
    VAI,
    prixE,
    manque,
    double,
    sansDouble,
    norme,
    cals,
    crank,
    EQ,
    BT,
    car: car1,
    tt,
    TT,
    fac,
    cap,
    MOD,
    MK,
    fx,
    char,
    grip,
    boost,
    hard,
    black,
    comp,
    TYPES,
    RANGE,
    range,
    full,
    fresh,
    start,
    body,
    prep,
    torque,
    ratio,
    step,
    broken,
    use,
    useG,
    poids,
    bruit,
    confort,
    ROUTE,
    clamp,
  };
})();
if (typeof module !== 'undefined') module.exports = Sim;
