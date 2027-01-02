/* Règles du jeu, écrans, conduite, courses, usine, sauvegarde. */
{
  const $ = (i) => document.getElementById(i),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    rand = (a, b) => a + Math.random() * (b - a),
    K0 = 'garage-proto-1',
    K1 = 'garage-libre-1';
  let KEY = K0;
  try {
    if (localStorage.getItem('garage-mode') == 'libre') KEY = K1;
  } catch {}
  const { V, state } = World,
    clamp = Sim.clamp,
    TYB = ['velo', 'mob', 'moto', 'auto'],
    TYX = Object.keys(Sim.TYPES).filter((t) => Sim.TYPES[t].b),
    TY = [...TYB, ...TYX],
    TN = {
      velo: 'Vélo',
      mob: 'Mobylette',
      moto: 'Moto',
      auto: 'Voiture',
      trip: 'Triporteur',
      scoot: 'Scooter',
      side: 'Side-car',
      tond: 'Tondeuse',
      quad: 'Quad',
      bug: 'Buggy',
      util: 'Fourgon',
      trac: 'Tracteur',
      cam: 'Camion',
      bus: 'Autobus',
      camp: 'Camping-car',
      semi: 'Semi-remorque',
      sup: 'Supercar',
      mono: 'Monoplace',
      crea: 'Voiture sur mesure',
    };
  const FEM = 'mob moto auto tond sup mono crea'.split(' '),
    unT = (t) => (t == 'velo' ? 'un vélo à moteur' : (FEM.includes(t) ? 'une ' : 'un ') + TN[t].toLowerCase()),
    rk = (t) => TYB.indexOf(Sim.BT(t)),
    ouvert = (t) => (Sim.TYPES[t].b ? !!S.gen?.[t] || (!!S.libre && S.stage > 3 && tient(t)) : rk(t) < S.stage),
    mineT = () => TY.filter(ouvert);
  /* ateliers spécialisés : [palier de l'usine, prix, ce qu'il faut avoir, texte] */
  const GEN = {
    trip: [2, 420, '', 'Trois roues et une caisse devant. Livreurs, glaciers, cafés ambulants.'],
    tond: [2, 900, '', 'Un petit moteur, une grosse envie. Elle tond, elle tire, elle fait la course.'],
    scoot: [2, 1400, '', 'Petites roues, grande carrosserie. Toute la ville en veut.'],
    side: [3, 4200, '', 'Une moto et son panier : un passager, une caisse, ou un singe de course.'],
    quad: [3, 7500, 'tond', "Il passe où les autres s'arrêtent. Lame, treuil, porte-bagages."],
    bug: [3, 15000, 'quad', "Un châssis de tubes que l'on voit travailler, moteur derrière."],
    util: [4, 42000, '', 'Tôlé, vitré, rehaussé ou avec couchette. Tu dessines sa silhouette.'],
    trac: [3, 34000, '', 'Un grand moteur lent, des roues énormes, des outils devant et derrière.'],
    cam: [4, 120000, 'util', "Quatre tonnes à vide, jusqu'à quatorze litres. Plateau, benne, citerne ou caisse froide."],
    bus: [4, 185000, 'cam', 'Le châssis du camion, quarante personnes dedans. À étage si tu oses.'],
    camp: [4, 300000, 'util', 'Une maison qui roule : lit, cuisine, douche, et tout le monde assis devant. Quatre façons de partir.'],
    semi: [4, 560000, 'cam', 'Un tracteur et sa remorque, treize tonnes de fret. Le plus gros chantier du garage, et le plus gros chèque.'],
    sup: [4, 240000, '', "Moteur au milieu, caisse basse, plus de deux cents. Peu d'acheteurs, très gros chèques."],
    mono: [4, 380000, 'sup', 'Un cigare, quatre roues, aucun compromis. Pour gagner, pas pour les courses au marché.'],
    crea: [4, 6500000, 'sup', 'Une voiture que tu dessines point par point, du nez au becquet, avec un moteur où tu veux. Ou deux.'],
  };
  /* les véhicules dont le joueur dessine la carrosserie */
  const ATL = (ty) => ty == 'crea';
  /* taille du garage : chaque genre demande une porte */
  const TAIL = { util: 1, trac: 1, cam: 2, bus: 2, camp: 2, semi: 2 },
    gat = () => S.gat || 0,
    tient = (t) => (TAIL[t] || 0) <= gat(),
    AGR = [
      null,
      [
        'La grande porte',
        9500,
        "Une salle de plus à côté de l'atelier, avec une porte de quatre mètres. Voitures, fourgon et tracteur y travaillent sans toucher à tes machines.",
        75,
      ],
      ['La travée poids lourds', 48000, "La salle s'allonge, avec deux portes de cinq mètres et un pont roulant. Camions et autobus passent.", 130],
    ],
    tropG = (t) => cap1(unT(t)) + " ne passe pas la porte. Agrandis d'abord le garage : " + AGR[TAIL[t]][0].toLowerCase() + '.';
  const agrUI = () => {
    const n = gat() + 1,
      q = AGR[n],
      c = S.gax;
    return c
      ? `<div class="fiche"><h3>${AGR[c.n][0]}<span>chantier</span></h3><div class="pb"><div style="width:${clamp((S.t - c.t0) / (c.t1 - c.t0), 0, 1) * 100}%"></div></div><p>Encore ${Math.max(1, Math.ceil(c.t1 - S.t))} s. Tu peux continuer à travailler.</p></div>`
      : q
        ? `<div class="fiche"><h3>${q[0]}<span>${eur(q[1])}</span></h3><p>${q[2]}</p>${n == 2 || S.stage > 2 ? btn('agr', 'Lancer le chantier', { go: S.money >= q[1], off: S.money < q[1] }) : '<p class="s">Utile à partir du tracteur et de la voiture.</p>'}</div>`
        : '';
  };
  function agrTick() {
    const c = S.gax;
    if (!c || S.t < c.t1) return;
    S.gat = c.n;
    S.gax = null;
    agrPose();
    GVP = null;
    garHome();
    if (bk && S.frame && enBaie(S.frame.ty)) {
      BKF = V(bk.position.x, 0, bk.position.z);
      if (spot == 'garage' && mode == 'garage') {
        pose(bk);
        dress();
      } else BKF = null;
    }
    Snd.fx('done');
    say(AGR[c.n][0] + ' : chantier terminé.', 0, 6000);
    save();
    draw();
  }
  const terVu = (b) => {
    const p = Terrain.pos(b.x + b.w / 2, b.y + b.h / 2),
      o = OV.terrain;
    if (!o) return;
    o.x = p.x + 3;
    o.z = p.z + 7;
    o.d = 42;
    look();
  };
  let BAI = null;
  function agrPose() {
    const k = gat() + (S.gax ? 'c' : '');
    if (BAI?.k !== k) {
      if (BAI) World.trash(BAI.g);
      const g = World.baie(gat(), !!S.gax);
      G.scene.add(g);
      BAI = { k, g };
      SHD = Math.max(SHD, 0.5);
    }
    const b = S.ter?.b.find((b) => b.k == 'gar'),
      gl = gat();
    if (b && (b.gl || 0) != gl) {
      b.gl = gl;
      if (TM1.has(b)) {
        World.trash(TM1.get(b));
        TM1.delete(b);
      }
      TSK = '';
    }
  }
  const genBad = (t) => {
    const g = GEN[t];
    return S.stage < g[0]
      ? "Il faut d'abord " + STAGE[g[0]][0].toLowerCase() + '.'
      : g[2] && !ouvert(g[2])
        ? 'Commence par ' + unT(g[2]) + '.'
        : S.stage < 4 && !S.libre && (S.cha | 0) < { bug: 1, trac: 2 }[t]
          ? "Il faut d'abord " + CHA[{ bug: 0, trac: 1 }[t]][0].toLowerCase() + ", dans S'agrandir."
          : ATL(t) && !S.libre && !hasB('cre')
            ? "Il faut d'abord la Maison de création, à construire sur tes terrains."
            : !tient(t)
              ? 'Trop grand pour ton garage : il faut ' + AGR[TAIL[t]][0].toLowerCase() + '.'
              : '';
  };
  const genCards = () =>
    TYX.filter((t) => !ouvert(t) && GEN[t][0] <= S.stage + 1).map((t) => {
      const g = GEN[t],
        b = genBad(t);
      return `<div class="fiche"><h3>${TN[t]}<span>${eur(g[1])}</span></h3><img class="gimg" src="${vShot(t, S.draft[t], COLS[TY.indexOf(t) % COLS.length])}" alt=""><p>${g[3]}</p>${b ? `<p class="bad">${b}</p>${(!tient(t) && !g[2]) || (!tient(t) && ouvert(g[2])) ? btn('go2agr', 'Agrandir le garage', { go: 1 }) : ''}` : btn('gen:' + t, 'Ouvrir cet atelier', { go: S.money >= g[1], off: S.money < g[1] })}</div>`;
    });
  const CM = Sim.TT({ velo: 1, mob: 2.2, moto: 6, auto: 22 }, 'p'),
    FRAME = Sim.TT({ velo: 35, mob: 110, moto: 380, auto: 1700 }, 'p');
  const num = (v, d) => v.toFixed(d).replace('.', ',');

  /* ---------- réglages ---------- */
  const SET = {
    atl: { n: 'Carrosserie', u: () => '', cost: 34, lo: '', hi: '' },
    cc: {
      n: 'Cylindrée',
      u: (v) => Math.round(v) + ' cm³',
      cost: 20,
      lo: 'moins : léger, sobre',
      hi: 'plus : fort partout, mais lourd et cher à nourrir',
    },
    c: {
      n: 'Compression',
      u: (v) => num(v, 1) + ':1',
      cost: 14,
      lo: 'moins : mou, consomme plus',
      hi: 'plus : plus de force, mais peut cliqueter et percer le piston',
    },
    r: {
      n: 'Régime maxi',
      u: (v) => Math.round(v).toLocaleString('fr-FR') + ' tr/min',
      cost: 18,
      lo: 'moins : solide, coupleux en bas',
      hi: 'plus : puissant en haut, creux en bas, use le vilebrequin',
    },
    f: {
      n: 'Ailettes',
      u: (v) => 2 + v + ' ailettes',
      cost: 12,
      lo: 'moins : léger, chauffe vite en côte',
      hi: 'plus : lourd, le moteur peut rester trop froid',
    },
    n: {
      n: 'Nombre de vitesses',
      u: (v) => String(Math.round(v)),
      cost: 16,
      lo: 'moins : léger, peu de coupures',
      hi: 'plus : toujours au bon régime, mais une coupure à chaque passage',
    },
    e: {
      n: 'Écart entre vitesses',
      u: (v) => '× ' + num(v, 2),
      cost: 6,
      lo: 'moins : rapports serrés, première longue qui peine en côte',
      hi: 'plus : première courte qui grimpe, mais trous entre les rapports',
    },
    g: {
      n: 'Rapport final',
      u: (v) => num(v, v < 14 && v % 0.5 ? 2 : 1) + ':1',
      cost: 8,
      lo: 'moins (long) : va vite, peine en côte',
      hi: 'plus (court) : grimpe, plafonne vite',
    },
    d: {
      n: 'Dureté des pneus',
      u: (v) => num(v, 1),
      cost: 10,
      lo: "moins (bande rouge) : colle à la route, s'use vite et freine un peu",
      hi: 'plus (bande blanche) : roule loin, mais glisse en virage',
    },
    z: {
      n: 'Taille des freins',
      u: (v) => 100 + v * 18 + ' mm',
      cost: 8,
      lo: "moins : léger, long à s'arrêter",
      hi: 'plus : freine court, plus lourd',
    },
    a: {
      n: 'Acier : carbone',
      u: (v) => num(v, 2) + ' %',
      cost: 9,
      lo: "moins : tendre, le vilebrequin s'use",
      hi: 'plus : dur, mais casse net à haut régime',
    },
    q: { n: 'Acier : trempe', u: (v) => (v ? num(v, 1) + ' s' : 'aucune'), cost: 5, lo: 'moins : souple', hi: 'plus : très dur et fragile' },
    si: {
      n: 'Aluminium : silicium',
      u: (v) => num(v, 1) + ' %',
      cost: 9,
      lo: 'moins : encaisse les chocs, mais serre à chaud',
      hi: 'plus : supporte la chaleur, craint le cliquetis',
    },
    jp: {
      n: 'Jeu piston-cylindre',
      u: (v) => num(v, 3) + ' mm',
      cost: 8,
      lo: 'moins : bonne étanchéité, serre dès que ça chauffe',
      hi: 'plus : ne serre pas, mais perd de la force et claque',
    },
    lw: {
      n: 'Largeur des pneus',
      u: (v) => 60 + v * 14 + ' mm',
      cost: 8,
      lo: 'moins : roule et file mieux',
      hi: 'plus : accroche, mais lourd et freine',
    },
    sp: {
      n: 'Suspension : ressort',
      u: (v) => num(v, 1),
      cost: 9,
      lo: 'moins : souple, talonne en charge',
      hi: 'plus : porte lourd, mais sautille à vide',
    },
    am: {
      n: 'Suspension : amortisseur',
      u: (v) => num(v, 1),
      cost: 7,
      lo: 'moins : rebondit, tangue en virage',
      hi: 'plus : tient bien, mais la roue ne suit plus les bosses',
    },
    mb: {
      n: 'Bloc moteur',
      u: (v) => ['fonte', 'aluminium', 'magnésium'][v | 0],
      cost: 14,
      lo: 'fonte : lourde, chauffe plus, use moins le piston',
      hi: "aluminium puis magnésium : légers, refroidissent bien, s'usent plus vite",
    },
    ds: {
      n: 'Distribution',
      u: (v) => ['soupapes latérales', 'culbuteurs', 'un arbre à cames', 'deux arbres à cames'][v | 0],
      cost: 26,
      lo: 'simple : coupleuse en bas, légère, solide',
      hi: 'arbres à cames : puissance en haut, creux en bas, chaîne qui fatigue',
    },
    dt: {
      n: 'Cycle',
      u: (v) => ['quatre temps', 'deux temps', 'rotatif', 'pistons opposés', 'en barillet', 'rotatif inversé'][v | 0],
      get cost() {
        return [30, 30, 40, 170, 230, 300][S?.draft?.[S.ty]?.dt | 0];
      },
      lo: 'quatre temps : large, sobre, durable',
      hi: "deux temps : léger et violent, plage étroite, boit et s'use",
    },
    ca: {
      n: 'Carburant',
      u: (v) => ['essence', 'diesel', 'éthanol', 'GPL', 'hydrogène'][v | 0],
      cost: 28,
      lo: 'essence : équilibrée',
      hi: 'diesel lourd, éthanol assoiffé, GPL bon marché, hydrogène propre et mou',
    },
    vw: {
      n: 'Thermostat',
      u: (v) => 'ouvre à ' + (72 + v * 4) + ' °C',
      cost: 3,
      lo: "tôt : un moteur froid, plus de force et moins de cliquetis, mais il boit et s'use",
      hi: 'tard : il chauffe vite, il est sobre et il dure, mais il cliquette plus facilement',
    },
    ro: {
      n: 'Refroidissement',
      u: (v) => ['par air', 'par eau'][v | 0],
      cost: 26,
      lo: 'air : léger, dépend de la vitesse',
      hi: 'eau : température tenue en côte, mais lourd et long à chauffer',
    },
    al: {
      n: 'Alimentation',
      u: (v) => ['carburateur', 'injection'][v | 0],
      cost: 24,
      lo: 'carburateur : simple et léger',
      hi: 'injection : sobre, démarre à froid, plus lourde',
    },
    cf: {
      n: 'Architecture',
      u: (v) => ['en ligne', 'en V', 'à plat'][v | 0],
      cost: 30,
      lo: 'en ligne : léger, vibre plus',
      hi: 'V puis à plat : de plus en plus doux et de plus en plus lourds',
    },
    av: {
      n: "Avance à l'allumage",
      u: (v) => 10 + v * 3 + '°',
      cost: 5,
      lo: "moins : sûr, mais mou et chaud à l'échappement",
      hi: 'plus : plus de force, cliquette plus tôt',
    },
    bi: {
      n: 'Bielles',
      u: (v) => ['acier', 'aluminium forgé', 'titane'][v | 0],
      cost: 26,
      lo: 'acier : lourdes, tiennent bien à bas régime',
      hi: "aluminium et titane : pour les hauts régimes. L'aluminium fatigue",
    },
    zm: {
      n: 'Disques',
      u: (v) => ['acier', 'ventilés', 'carbone', 'céramique', 'carbone de course'][v | 0],
      cost: 18,
      lo: 'acier : mordent tout de suite, chauffent',
      hi: 'ventilés : endurants et lourds. Carbone : nuls à froid, infatigables à chaud',
    },
    tr: {
      n: 'Sculpture',
      u: (v) => ['lisse', 'route', 'crampons'][v | 0],
      cost: 9,
      lo: 'lisse : le meilleur au sec, dangereux sous la pluie',
      hi: 'crampons : boue et neige, bruyants et mous sur le sec',
    },
    wi: {
      n: 'Angle',
      u: (v) => (v ? v * 3 + '°' : 'aucun'),
      cost: 12,
      lo: 'moins : file dans le vent',
      hi: 'plus : colle à la route quand ça va vite, freine en ligne droite',
    },
    cb: {
      n: 'Toit',
      u: (v) => ['fermé', 'cabriolet'][v | 0],
      cost: 22,
      lo: 'fermé : rigide, file mieux',
      hi: 'cabriolet : léger, mais la caisse plie',
    },
    mf: {
      n: 'Matière du châssis',
      u: (v) => ['acier', 'aluminium', 'composite'][v | 0],
      cost: 18,
      lo: 'acier : solide et lourd',
      hi: 'aluminium : léger, fatigue vite. Composite : tout dépend de la résine',
    },
    ep: { n: 'Épaisseur du châssis', u: (v) => num(v, 1) + ' mm', cost: 12, lo: 'moins : léger, se fissure', hi: 'plus : porte lourd, pèse lourd' },
    mc: {
      n: 'Matière de la carrosserie',
      u: (v) => ["tôle d'acier", 'aluminium', 'composite'][v | 0],
      cost: 20,
      lo: 'tôle : lourde et robuste',
      hi: 'aluminium et composite : bien plus légers, moins endurants',
    },
    su: {
      n: 'Caoutchouc : soufre',
      u: (v) => num(v, 1) + ' %',
      cost: 7,
      lo: 'moins : gomme molle et collante',
      hi: 'plus : dure, et elle craquelle',
    },
    nc: {
      n: 'Caoutchouc : noir de carbone',
      u: (v) => Math.round(v) + ' %',
      cost: 7,
      lo: "moins : gomme tendre, s'use vite",
      hi: 'plus : dure longtemps, chauffe et freine un peu',
    },
    re: {
      n: 'Résine du châssis',
      u: (v) => Math.round(v) + ' %',
      cost: 9,
      lo: 'moins : plus léger, mais les fibres se collent mal',
      hi: 'plus : plus lourd, et la résine seule est fragile',
    },
    rez: {
      n: 'Résine de la tôle',
      u: (v) => Math.round(v) + ' %',
      cost: 9,
      lo: 'moins : plus léger, mais les fibres se collent mal',
      hi: 'plus : plus lourd, et la résine seule est fragile',
    },
    tw: {
      n: 'Transmission',
      u: (v) => ['deux roues motrices', 'quatre roues motrices'][v | 0],
      cost: 40,
      lo: '2 : légère, sobre',
      hi: "4 : passe dans l'herbe et la boue, mais lourde et gourmande",
    },
    hy: {
      n: "Moteur électrique d'appoint",
      u: (v) => (v ? num(v * 1.5, 1) + ' kW' : 'aucun'),
      cost: 34,
      lo: 'moins : léger',
      hi: 'plus : pousse au démarrage et en côte, se recharge au freinage, très lourd',
    },
    ar: {
      n: 'Arrière',
      u: (v) => ['fermé', 'benne'][v | 0],
      cost: 16,
      lo: 'fermé : la silhouette que tu dessines',
      hi: 'benne : pour livrer de lourdes charges',
    },
    po: { n: 'Portes', u: (v) => v + ' portes', cost: 6, lo: '2 portes', hi: '4 portes' },
    cy: {
      n: 'Nombre de cylindres',
      u: (v) => String(v | 0),
      cost: 30,
      lo: 'moins : simple, léger, un peu plus fort',
      hi: 'plus : tourne rond, ménage le vilebrequin, mais lourd et cher',
    },
    tu: {
      n: 'Turbo',
      u: (v) => (v ? num(v, 1) + ' bar' : 'aucun'),
      cost: 32,
      lo: 'moins : réponse immédiate',
      hi: 'plus : beaucoup de force en haut, temps de réponse, cliquetis et chaleur',
    },
    dr: {
      n: 'Diamètre des roues',
      u: (v) => Math.round(58 * (1 + (v - 5) * 0.03)) + ' cm',
      cost: 13,
      lo: 'petites : légères, vives au démarrage, la voiture tourne mieux. Elles tombent dans chaque trou',
      hi: 'grandes : elles roulent sans effort et avalent les bosses, mais elles pèsent, allongent les rapports et remplissent le passage',
    },
    hq: {
      n: 'Longueur des passages',
      u: (v) => (v == 5 ? "d'origine" : (v < 5 ? '−' : '+') + num(Math.abs(v - 5) * 2, 1) + ' cm'),
      cost: 9,
      lo: "courts : la tôle serre la roue et l'air glisse, mais une grande roue y frotte",
      hi: 'longs : de la place devant et derrière la roue, avec un peu plus de vent',
    },
    hp: {
      n: 'Hauteur des passages',
      u: (v) => (v == 5 ? "d'origine" : v < 5 ? '−' + num((5 - v) * 0.7, 1) + ' cm' : '+' + num((v - 5) * 1.8, 1) + ' cm'),
      cost: 11,
      lo: "bas : ils épousent la roue et lissent l'air, mais le pneu frotte si la caisse est basse",
      hi: 'hauts : de la place pour une caisse rabaissée ou de gros débattements, un peu plus de vent',
    },
    hc: {
      n: 'Hauteur de caisse',
      u: (v) => (v == 5 ? "d'origine" : v < 5 ? '−' + num((5 - v) * 1.25, 1) + ' cm' : '+' + num((v - 5) * 2.4, 1) + ' cm'),
      cost: 14,
      lo: 'basse : colle au sol, prend moins le vent, mais tape sur chaque bosse et use la caisse',
      hi: 'haute : avale les bosses et ménage la caisse, mais elle roule en virage et prend le vent',
    },
    vj: {
      n: 'Pression de la chaudière',
      u: (v) => 6 + v * 4 + ' bar',
      cost: 16,
      lo: 'basse : une chaudière légère qui dure et chauffe vite, mais un piston mou',
      hi: "haute : plus de force et un meilleur rendement, mais une chaudière épaisse, longue à monter, et qui s'use",
    },
    t5: {
      n: 'Ralenti de la turbine',
      u: (v) => Math.round(12600 + v * 1500).toLocaleString('fr-FR') + ' tr/min',
      cost: 4,
      lo: "bas : elle boit peu à l'arrêt, mais il faut l'attendre à chaque départ",
      hi: 'haut : elle répond tout de suite, et elle boit et hurle même garée',
    },
    t8: {
      n: "Température d'entrée",
      u: (v) => 780 + v * 40 + ' °C',
      cost: 6,
      lo: 'froide : les aubes durent très longtemps, mais elle est molle et boit plus',
      hi: 'brûlante : plus de force et moins de kérosène, les aubes fondent peu à peu',
    },
    t9: {
      n: 'Taux de compression',
      u: (v) => num(3 + v * 0.9, 1) + ' : 1',
      cost: 12,
      lo: 'faible : elle monte vite en régime et pousse fort en côte, mais elle boit',
      hi: 'fort : bien plus sobre, plus lourde et bien plus lente à lancer',
    },
    v8: {
      n: 'Poids du volant',
      u: (v) => 60 + v * 8 + ' %',
      cost: 8,
      lo: 'léger : elle démarre vite, mais elle tourne par à-coups et la bielle fatigue',
      hi: 'lourd : elle tourne rond et dure, mais elle met du temps à partir et pèse',
    },
    a1: {
      n: 'Pression des bouteilles',
      u: (v) => 180 + v * 24 + ' bar',
      cost: 7,
      lo: 'basse : les bouteilles sont fines et ne craignent rien, mais tu vas moins loin',
      hi: "haute : bien plus d'air dans la même place, des parois épaisses, et elles fatiguent vite",
    },
    a7: {
      n: "Admission d'air",
      u: (v) => 15 + v * 6 + ' % de la course',
      cost: 7,
      lo: "courte : l'air travaille en se détendant, tu vas loin, mais il pousse mal",
      hi: 'longue : il pousse sur toute la course, et il givre et vide les bouteilles',
    },
    vx: {
      n: 'Admission de vapeur',
      u: (v) => 15 + v * 6 + ' % de la course',
      cost: 7,
      lo: 'courte : la vapeur travaille en se détendant, très sobre, mais elle pousse mal en côte',
      hi: 'longue : elle pousse sur toute la course, une force de cheval, et la chaudière se vide',
    },
    hr: {
      n: 'Richesse du mélange',
      u: (v) => 'λ ' + num(2.6 - v * 0.16, 2),
      cost: 6,
      lo: 'pauvre : froid, sobre, sans cliquetis, mais il manque de souffle',
      hi: 'riche : bien plus de couple, mais ça chauffe, ça cliquette et ça boit',
    },
    hj: {
      n: "Injection d'hydrogène",
      u: (v) => ['au mélangeur', 'dans les conduits', 'directe'][v | 0],
      cost: 24,
      lo: "mélangeur : simple et bon marché, le gaz prend la place de l'air",
      hi: "directe : le cylindre se remplit d'air pur, plus de force et moins de cliquetis, mais chère et plus lourde",
    },
    hb: {
      n: "Réservoir d'hydrogène",
      u: (v) => ['acier 200 bar', 'composite 350 bar', 'carbone 700 bar', 'liquide à −253 °C'][v | 0],
      cost: 30,
      lo: 'acier : donné, mais très lourd',
      hi: "carbone léger et cher ; liquide encore plus léger, mais il s'évapore : le plein file même à l'arrêt",
    },
    nr: {
      n: 'Arrondi arrière',
      u: (v) => (v ? v * 10 + ' %' : 'carré'),
      cost: 12,
      lo: 'carré : une malle plus grande, une face droite',
      hi: "rond : l'air se referme mieux derrière, mais on y perd de la place",
    },
    nz: {
      n: 'Nez',
      u: (v) => (v ? v * 10 + ' %' : 'carré'),
      cost: 13,
      lo: 'carré : une face droite, une grande calandre, le moteur au frais',
      hi: "rond : il fend l'air, mais la calandre rétrécit et le moteur chauffe un peu plus",
    },
    lt: {
      n: 'Largeur du toit',
      u: (v) => (v == 5 ? "d'origine" : (v > 5 ? '+' : '−') + Math.round(Math.abs(v - 5) * 5.5) + ' cm'),
      cost: 9,
      lo: "étroit : léger et moins de prise au vent, mais on s'y cogne la tête",
      hi: 'large : de la place, il se vend mieux, mais plus lourd et face au vent',
    },
    lg: {
      n: 'Largeur de la caisse',
      u: (v) => num(v, 2) + ' m',
      cost: 12,
      lo: 'moins : file dans le vent',
      hi: 'plus : stable en virage, mais lourde',
    },
    wf: { n: 'Largeur avant', u: (v) => String(v | 0), cost: 7, lo: 'moins : flancs lisses', hi: 'plus : galbées, un peu plus de vent' },
    wr: { n: 'Largeur arrière', u: (v) => String(v | 0), cost: 7, lo: 'moins : flancs lisses', hi: 'plus : hanches larges, un peu plus de vent' },
    mt: {
      n: 'Fabrication de la caisse',
      u: (v) => ['tôle pliée', 'formée au marteau', 'emboutie'][v | 0],
      cost: 16,
      lo: 'pliée : à facettes, vite faite, prend plus le vent',
      hi: 'emboutie : lisse et régulière, idéale en série, mais ses moules coûtent le double',
    },
    ph: { n: 'Phares', u: (v) => ['ronds', 'carrés', 'doubles'][v | 0], cost: 4, lo: 'ronds', hi: 'carrés, puis doubles' },
    y: {
      n: 'Carénage',
      u: (v) => (v ? v * 10 + ' %' : 'aucun'),
      cost: 10,
      lo: 'moins : léger, moteur bien aéré',
      hi: 'plus : file dans le vent, mais lourd et étouffe le moteur',
    },
    gd: {
      n: 'Guidon',
      u: (v) => ['bracelets', 'très bas', 'bas', 'assez bas', 'droit', 'droit', 'relevé', 'haut', 'très haut', 'immense', 'cornes de vache'][v | 0],
      cost: 6,
      lo: 'bas : on file dans le vent, le dos souffre',
      hi: 'haut : confortable et maniable, mais on fait voile',
    },
    rv: {
      n: 'Réservoir',
      u: (v) => Math.round(Sim.litres(S?.ty || 'moto', { rv: v })) + ' L',
      cost: 7,
      lo: 'petit : léger, pleins fréquents',
      hi: 'gros : on part loin, avec du poids en plus',
    },
    se: {
      n: 'Hauteur de selle',
      u: (v) => 70 + v * 2 + ' cm',
      cost: 6,
      lo: 'basse : on pose les pieds, les genoux remontent',
      hi: 'haute : penche mieux en virage, prend plus le vent',
    },
    fo: {
      n: 'Angle de fourche',
      u: (v) => 22 + v + '°',
      cost: 8,
      lo: 'droite : vive, nerveuse',
      hi: 'couchée : stable en ligne droite, lourde à tourner, fatigue le cadre',
    },
    qu: {
      n: 'Arrière',
      u: (v) => ['coupé', 'très court', 'court', 'court', 'normal', 'normal', 'normal', 'long', 'long', 'biplace', 'deux sacoches'][v | 0],
      cost: 7,
      lo: 'court : léger, ne porte rien',
      hi: 'long : porte mieux la charge, plus lourd',
    },
    dl: {
      n: 'Longueur des portes',
      u: (v) => 78 + v * 7 + ' cm',
      cost: 10,
      lo: 'courtes : caisse rigide, on monte de travers',
      hi: 'longues : on entre sans se plier, mais la caisse travaille davantage',
    },
    df: { n: 'Découpe des portes', u: (v) => ['droite', 'inclinée', 'arrondie'][v | 0], cost: 6, lo: 'droite', hi: 'inclinée, puis arrondie' },
    ln: {
      n: 'Longueur',
      u: (v) => ['très court', 'très court', 'court', 'court', 'normal', 'normal', 'normal', 'long', 'long', 'très long', 'très long'][v | 0],
      cost: 14,
      lo: 'moins : léger, tourne court',
      hi: 'plus : charge davantage, plus lourd, le châssis travaille',
    },
    ha: {
      n: 'Hauteur',
      u: (v) => ['très bas', 'très bas', 'bas', 'bas', 'normal', 'normal', 'normal', 'haut', 'haut', 'très haut', 'très haut'][v | 0],
      cost: 10,
      lo: 'moins : file dans le vent, tient mieux en virage',
      hi: 'plus : de la place, mais du vent et du roulis',
    },
    eq: {
      n: 'Équipement',
      u: (v) => (Sim.EQ[S.ty]?.[v | 0]?.[0] || '').toLowerCase(),
      cost: 16,
      lo: 'chaque équipement a son poids',
      hi: 'et son usage',
    },
    gr: {
      n: 'Ouverture de calandre',
      u: (v) => Math.round(v * 100) + ' %',
      cost: 4,
      lo: "moins : glisse dans l'air, le moteur chauffe",
      hi: 'plus : refroidit, mais freine la voiture',
    },
    th: {
      n: 'Épaisseur de tôle',
      u: (v) => num(v, 1) + ' mm',
      cost: 14,
      lo: 'moins : légère, mais la caisse vibre et se fissure',
      hi: 'plus : solide et lourde',
    },
  };
  /* chaque pièce que l'on touche ouvre ses propres réglages */
  const EP = {
    carter: [
      'Type de moteur',
      [
        'en',
        'em',
        'um',
        'uv',
        'v3',
        'vj',
        'vx',
        'v1',
        'v2',
        'vy',
        'ua',
        'a3',
        'a7',
        'a6',
        'a8',
        'ut',
        'pe',
        't1',
        't9',
        'tf',
        't2',
        't8',
        't7',
        'ew',
        'e7',
        'e1',
        'e6',
        'e5',
        'ea',
        'kl',
        'ku',
        'cy',
        'cf',
        'dt',
        'il',
        'mb',
      ],
    ],
    head: ['Culasse', ['kh', 'c', 'ds', 'kv']],
    cyl: ['Cylindre', ['kc', 'cc', 'f']],
    piston: ['Piston', ['kp', 'mi', 'jp', 'bi', 'kt']],
    crank: ['Vilebrequin', ['kk', 'ml', 'vq', 'ec', 'e2', 't3', 't6', 'v8']],
    carb: ['Admission', ['ki', 'r', 'al', 'ca', 'hr', 'hj', 'hb', 'kq']],
    exhaust: ['Échappement', ['ke', 'ks']],
    plug: ['Bougie', ['ko']],
    cover: ['Allumage', ['ka', 'av', 'kw', 'eo', 'e3', 'uh', 'a4', 'a9', 't5', 't4', 'rg']],
    sprocket: ['Transmission', ['kg', 'ez', 'a5', 'g']],
    box: ['Boîte', ['kx', 'n', 'e']],
    rad: ['Refroidissement', ['ro', 'wq', 'wu', 'wo', 'wj', 'vw', 'wv', 'zu', 'wn']],
    turbo: ['Turbo', ['tu', 'kb', 'kr']],
    elec: [
      'Électrique',
      ['hy', 'hm', 'uf', 'eb', 'be', 'a1', 'a2', 'e4', 'p3', 'p1', 'p6', 'p2', 'p5', 'p4', 'v6', 'v4', 'v5', 'v7', 'eu', 'ey', 'es'],
    ],
  };
  /* les zones de la création passent devant les réglages mécaniques */
  const ATZ = Object.fromEntries(Array.from({ length: 18 }, (_, i) => ['at' + i, ['', i ? [] : ['atl']]])),
    atI = (id) => (/^at\d+$/.test(id || '') ? +id.slice(2) : -1);
  const VP = {
    ...ATZ,
    pneus: ['Pneus', ['d', 'mg', 'tp', 'lw', 'tr']],
    freins: ['Freins', ['z', 'zm', 'fa', 'fb', 'fc', 'va']],
    susp: ['Suspension', ['hc', 'sp', 'am', 'ts']],
    chas: ['Châssis', ['mf', 'cr', 'ep', 're']],
    trans: ['Roues motrices', ['tw', 'dv']],
    forme: ['Silhouette', ['p', 'nz', 'nr', 'lg', 'ln', 'ha', 'gr']],
    ailes: ['Ailes', ['pa', 'pb', 'hp', 'hq', 'wf', 'wr']],
    tole: ['Tôle', ['mc', 'rez', 'mt', 'th']],
    toit: ['Toit', ['cb']],
    portes: ['Portes', ['po', 'dl', 'df']],
    arr: ['Coupe arrière', ['ar']],
    aero: ['Aileron', ['wi', 'ws']],
    vitres: ['Vitres et rétros', ['d4', 'd3']],
    siege: ['Poste de conduite', ['d7', 'n1']],
    avant: ['Phares', ['ph', 'oe', 'fe', 'of']],
    jantes: ['Jantes', ['dr', 'd6', 'jr', 'jm']],
    ligne: ['Ligne', ['gd', 'gf', 'rv', 'se', 'fo', 'qu']],
    caren: ['Carénage', ['y']],
    caisse: ['Équipement', ['eq', 'rv']],
    style: ['Carrosserie', ['bs', 'pt', 'n2', 'n6', 'd1', 'd2', 'pr', 'ps', 'pf', 'n3', 'd5', 'n4', 'n5', 'pq', 'pm']],
    sculp: ['Sculpture', ['xh4', 'xh3', 'xh2', 'xh1', 'xh0']],
    larg: ['Largeur', ['lt', 'xw4', 'xw3', 'xw2', 'xw1', 'xw0', 'xi']],
    acc: ['Accessoires', ['oa', 'da', 'ot', 'oc', 'dc', 'oq', 'dq']],
    peint: ['Peinture', ['fi']],
  };
  const ONLY = {
      gd: ['velo', 'mob', 'moto'],
      rv: ['velo', 'mob', 'moto', 'auto'],
      se: ['velo', 'mob', 'moto'],
      fo: ['velo', 'mob', 'moto'],
      qu: ['velo', 'mob', 'moto'],
      y: ['moto'],
      tu: ['moto', 'auto'],
      wi: ['moto', 'auto'],
      ws: ['moto', 'auto'],
      ca: ['moto', 'auto'],
    },
    TK = {
      ds: 'soup',
      dt: 'deux',
      ca: 'diesel',
      ro: 'eau',
      al: 'inj',
      cf: 'vee',
      av: 'av',
      bi: 'forge',
      zm: 'vent',
      tr: 'gom',
      wi: 'aile',
      cb: 'cab',
    },
    CAPS = {
      ds: ['act', 1, 'dact', 2],
      ca: ['etha', 1, 'gpl', 'hcom'],
      cf: ['plat', 1, 'wtr'],
      dt: ['rota', 1, 'opos', 'bari', 'roti'],
      bi: ['tita', 1],
      zm: ['ccer', 1, 'ccar', 'cacc'],
      mb: ['magn', 1],
    },
    tec = (k) => !!S.libre || !!S.tech?.[k],
    AUTO = 'dl df cb gr th ar po tw lg wf wr mt ph p'.split(' '),
    NOP = 'dl df cb gr th ar po lg wf wr mt p'.split(' '),
    SANS = {
      tond: 'wi tw hy',
      quad: 'wi',
      util: 'cb wi',
      trac: 'wi',
      cam: 'wi',
      bus: 'wi',
      camp: 'wi',
      semi: 'wi tw',
      sup: 'ar po',
      mono: 'ph tw',
      side: 'y wi',
      scoot: 'fo ln ha',
      trip: 'fo',
    },
    NOVELO = 'ds ro al ca cc n e jp sp am su nc kx'.split(' '),
    /* le tout premier vélo reste simple : pneus et freins se règlent quand l'atelier a grandi */ VELO2 = 'zm tr d z lw mg'.split(' ');
  const T9N = {
      mi: 3,
      ml: 3,
      en: 2,
      em: 3,
      eb: 3,
      ew: 3,
      eo: 3,
      eu: 3,
      ey: 3,
      ez: 3,
      es: 4,
      kv: 3,
      kb: 3,
      kr: 3,
      ku: 2,
      kt: 2,
      kw: 3,
      ks: 3,
      kq: 2,
      va: 3,
      fa: 3,
      fb: 3,
      fc: 3,
      dv: 3,
      ts: 3,
      jm: 3,
      jr: 2,
      tp: 2,
      gf: 2,
      fi: 2,
      fe: 2,
      bs: 2,
    },
    VK9 = ['wa', 'oe', 'of', 'cr', 'bs', 'va', 'dv', 'ts', 'jm', 'jr', 'tp', 'gf', 'fi', 'fe', 'oa', 'ot', 'oc', 'oq', 'da', 'dc', 'dq'],
    OAK = { oa: 1, ot: 1, oc: 1, oq: 1, da: 0, dc: 0, dq: 0 },
    OUV = ['tond', 'quad', 'mono', 'trac', 'bug'],
    XK = /^x[hwi]/,
    XT = (k) => (k[1] == 'h' ? 'scul' : 'scla');
  /* cylindrée et cylindres : ce que tes recherches et ta machine permettent. Un moteur déjà construit garde sa taille */
  const SAV = () => (S.libre ? { ale3: 1, cyl6: 1, alz2: 1 } : { ...S.tech, alz1: S.own.alz1, alz2: S.own.alz2 }),
    dejaE = (ty, k) => (S.eng?.ty == ty && !S.eng.set.en ? S.eng.set[k] || 0 : 0);
  const ccR = (ty, d) => {
      if (S.frame?.rep) return Sim.ccB(ty, d);
      const l = Sim.ccLim(ty, d, SAV());
      return [l.lo, Math.max(l.hi, Math.min(l.plein, (d.cy | 0) == dejaE(ty, 'cy') ? dejaE(ty, 'cc') : 0)), l.pas];
    },
    cyR = (ty) => (S.frame?.rep ? 12 : Math.max(Sim.cylMax(ty, SAV()), dejaE(ty, 'cy')));
  const bride = (ty) => {
    const d = S.draft[ty];
    if (!d || S.libre || d.en) return;
    const m = cyR(ty);
    if (d.cy > m) {
      d.cy = m;
      if (m < 2) d.cf = 0;
      d.vq = 0;
    }
    const q = ccR(ty, d);
    d.cc = clamp(d.cc, q[0], q[1]);
    Sim.norme(d);
  };
  const gros9 = (ty, d) => (d.en ? 0 : Math.max(0, (d.cc || 49) / (Sim.TYPES[ty].def.cc || 49) - 1) ** 1.15);
  /* ce que tiennent les pièces ne se lit pas d'avance : on ne montre que ce que tes essais ont prouvé, avec exactement ces pièces-là.
   Par pièce : [plus grosse cylindrée tenue, plus petite ratée, limite exacte si la valise l'a lue] */
  const LIN = { k: 'vilebrequin', h: 'transmission', s: 'châssis' },
    LIK = {
      k: (d) => [d.kk | 0, d.ml | 0, d.cy | 0, d.tu || 0],
      h: (d) => [d.n > 1 ? d.kx | 0 : '-', d.kg | 0, d.tu || 0],
      s: (d) => [d.cr | 0, +(d.ep || 1.6).toFixed(2), d.tu || 0],
    };
  const limV = (ty, q, d) => S.lim?.[ty]?.[q + LIK[q](d).join()];
  function limNote(ty, d, q, diag) {
    if (d.en || ty == 'velo' || !d.cc) return;
    const c = Sim.tient(ty, d)[q],
      M = ((S.lim ??= {})[ty] ??= {}),
      k = q + LIK[q](d).join(),
      v = M[k] || [0, 0, 0];
    delete M[k];
    M[k] = v;
    if (d.cc > c) v[1] = v[1] ? Math.min(v[1], d.cc) : d.cc;
    else v[0] = Math.max(v[0], d.cc);
    if (diag) v[2] = Math.round(c / 5) * 5;
    const K = Object.keys(M);
    if (K.length > 60) delete M[K[0]];
  }
  const tienT = (d) => {
    if (S.ty == 'velo') return '';
    const ok = [],
      ko = [],
      nn = [];
    for (const q in LIN) {
      const v = limV(S.ty, q, d),
        cc = Math.round(d.cc);
      if (!v) nn.push(LIN[q]);
      else if (v[2]) (d.cc > v[2] + 2.5 ? ko : ok).push(`${LIN[q]} jusqu'à ${v[2]}`);
      else if (v[1] && d.cc >= v[1]) ko.push(`${LIN[q]} à ${Math.round(v[1])}`);
      else if (v[0] && d.cc <= v[0]) ok.push(`${LIN[q]} à ${Math.round(v[0])}`);
      else nn.push(LIN[q]);
    }
    return (
      (ok.length ? `Tes essais : ça tient, ${ok.join(', ')} cm³. ` : '') +
      (ko.length ? `<b class="bad">Trop faible d'après tes essais : ${ko.join(', ')} cm³.</b> ` : '') +
      (nn.length == 3
        ? "Plus il est gros, plus il force sur le vilebrequin, la transmission et le châssis. Seul un essai dira s'ils tiennent."
        : nn.length
          ? `Pas essayé à cette cylindrée : ${nn.join(', ')}.`
          : '')
    );
  };
  const ccNote = (d, b) => {
    const l = Sim.ccLim(S.ty, d, SAV()),
      n = d.cy | 0,
      nx =
        !S.libre && !S.frame?.rep && b < l.plein
          ? l.bloc
            ? [
                "Ton matériel n'usine pas de bloc de plus de " +
                  l.bloc +
                  ' cm³. ' +
                  (S.own.alz1 ? 'La grande aléseuse' : 'Une aléseuse') +
                  ' est au catalogue.',
              ]
            : l.L < 3
              ? ["Tu sais aléser jusqu'à " + l.u + ' cm³ par cylindre.', 'ale' + (l.L + 1)]
              : ['Tes cylindres sont au plus gros.']
          : [
              n > 1
                ? n + ' cylindres de ' + Sim.CYU[S.ty][1] + ' cm³ au plus.'
                : 'Un seul cylindre : ' +
                  Sim.CYU[S.ty][1] +
                  ' cm³ au plus.' +
                  (b < Sim.range(S.ty, 'cc')[1] ? ' Ajoute des cylindres pour monter.' : ''),
            ];
    return `<p class="s c">${nx[0]}</p>${nx[1] ? btn('gores:' + nx[1], 'Voir cette recherche', { c: 'wide' }) : ''}<p class="s c" id="tien">${tienT(d)}</p>`;
  };
  /* les bornes d'un réglage dépendent de ce que tu as mis au point */
  const rg = (ty, k) => {
    const q = [...Sim.range(ty, k)],
      c = CAPS[k];
    if (k == 'cc' && S.draft[ty]) return ccR(ty, S.draft[ty]);
    if (k == 'c' && S.frame?.rep) return q;
    if (k == 'vq') {
      q[1] = Math.max(1, Sim.cals(S.draft[ty]).length - 1);
      return q;
    }
    if (k == 'be' && !S.draft[ty]?.es) q[1] = 6;
    if (k == 'cy' && !S.draft[ty]?.cf) q[1] = Math.min(Math.max(4, S.draft[ty]?.cy | 0), q[1]);
    if (k == 'cy') q[1] = Math.max(q[0], Math.min(q[1], cyR(ty)));
    if (c) {
      let m = c[1];
      for (const t of [c[0], c[2], c[3], c[4]])
        if (typeof t == 'string' && tec(t)) m++;
        else break;
      q[1] = Math.min(q[1], Math.max(m, S.draft[ty]?.[k] || 0));
    }
    return q;
  };
  const ELK = [
      'em',
      'pe',
      'eb',
      'be',
      'es',
      'rg',
      'ew',
      'eo',
      'eu',
      'ey',
      'ez',
      'ea',
      'ec',
      'um',
      'ut',
      'uv',
      'uf',
      'ua',
      'uh',
      'vj',
      'vx',
      'vy',
      'vz',
      'e1',
      'e2',
      'e3',
      'e4',
      'e5',
      'e6',
      'e7',
      'p1',
      'p2',
      'p3',
      'p4',
      'p5',
      'p6',
      't1',
      't2',
      't3',
      't4',
      't5',
      't6',
      't7',
      't8',
      't9',
      'tf',
      'v1',
      'v2',
      'v3',
      'v4',
      'v5',
      'v6',
      'v7',
      'v8',
      'a1',
      'a2',
      'a3',
      'a4',
      'a5',
      'a6',
      'a7',
      'a8',
      'a9',
    ],
    EQN = { vj: 4, vx: 4, vy: 4, vz: 4, um: 3, ut: 3, uv: 4, uf: 4, ua: 5, uh: 5 },
    THS = new Set(Sim.THK);
  const PHX = ['tond', 'quad', 'bug', 'trac', 'cam', 'bus', 'camp', 'semi'],
    HC8 = ['auto', 'sup', 'util', 'quad', 'bug', 'mono', 'tond', 'trac', 'cam', 'bus', 'camp'];
  const FRO9 = ['wq', 'wu', 'wo', 'wj', 'vw', 'wv', 'zu', 'wn'];
  /* au début, l'essentiel. Un premier client content ouvre la suite, et un troisième ouvre le reste */
  const VAG = {};
  'ko ki kl mb kc d am jr gf pa pb pr fi ku mi ml jm nz nr gr oa oc dl df d3 d4'.split(' ').forEach((k) => (VAG[k] = 1));
  'kh kp kk kg ka kx jp kt zu wn fe tp bs pq pm dc dq ks fa fb fc va ts hc hp hq wf wr dv nz ot oq d1 d2 d5 d6 lt mt'
    .split(' ')
    .forEach((k) => (VAG[k] = 2));
  const vagN = (ty) =>
      S.libre || S.vg || S.stage > rk(ty) + 1 || (S.stage > 3 && Sim.TYPES[ty].b) ? 9 : (S.sat[ty] || 0) > 2 ? 2 : (S.sat[ty] || 0) > 0 ? 1 : 0,
    /* un réglage déjà changé sur la machine, ou sur le projet, n'est jamais caché : il faut pouvoir le remettre d'origine */
    VAB0 = {},
    vagOk = (ty, k) => {
      if (!(VAG[k] > vagN(ty))) return true;
      const o = (VAB0[ty] ??= Sim.norme(Sim.full(ty, {})))[k] ?? 0,
        dif = (q) => q && Math.abs((q[k] ?? 0) - o) > 0.001;
      return dif(S.draft[ty]) || (S.eng?.ty == ty && dif(S.eng.set));
    };
  const okKey = (ty, k) => vagOk(ty, k) && okKey9(ty, k),
    vagR = (ty) => Object.keys(VAG).filter((k) => VAG[k] == vagN(ty) + 1 && SET[k] && okKey9(ty, k)).length,
    /* un cap est passé : on dit ce qui s'ouvre */
    ouvre9 = (ty) => {
      const n = S.sat[ty] || 0;
      if ((n != 1 && n != 3) || vagN(ty) > 2) return;
      const L = Object.keys(VAG).filter((k) => VAG[k] == (n == 1 ? 1 : 2) && SET[k] && okKey9(ty, k));
      if (L.length)
        setTimeout(
          () =>
            say(
              L.length +
                " réglages de plus à l'atelier : " +
                L.slice(0, 3)
                  .map((k) => SET[k].n.replace(/^.* : /, '').toLowerCase())
                  .join(', ') +
                '…',
              0,
              9000,
            ),
          9000,
        );
    };
  /* sur une création, tout ce qui touche à la tôle se dessine : ces réglages-là n'ont plus lieu d'être */
  const ATN = new Set('eq ln ha ph hc hp hq dr lt oe of nz nr bs pt pr ps pf pq pa pb pm n2 n4 n5 n6 se9 qu y gr th tp wa'.split(' '));
  const okKey9 = (ty, k) => {
    if (k == 'atl') return ATL(ty);
    if (ATL(ty) && (ATN.has(k) || XK.test(k))) return false;
    if (Sim.XEA.includes(k)) {
      const d = S.draft[ty];
      return !!d && !!Sim.XE[d.en | 0]?.includes(k) && !(k == 'a3' && d.ua == 1);
    }
    if (XK.test(k)) return tec(XT(k));
    if (FRO9.includes(k)) {
      const d = S.draft[ty],
        e = d?.en | 0;
      if (!d || (!S.libre && S.stage < 2)) return false;
      return k == 'zu' ? !d.ro && !e : k == 'wn' ? !e && !(d.dt > 1) : !!d.ro && e < 3 && (!e || (k != 'wo' && k != 'vw'));
    }
    if (k == 'hr' || k == 'hj' || k == 'hb') {
      const d = S.draft[ty];
      return !!d && !d.en && d.ca == 4 && okKey(ty, 'ca');
    }
    if (k == 'hc') return HC8.includes(ty);
    if (k == 'wa') return false;
    if ((k == 'oe' || k == 'of') && PHX.includes(ty)) return true;
    if (k == 'n4' && ty == 'trac' && (S.draft[ty]?.eq | 0) == 1) return false;
    if (Sim.PIE[k]) return (S.libre || S.stage > 1) && Sim.pieces(ty).includes(k);
    if (k == 'ph' && S.draft[ty]?.oe > 0 && (PHX.includes(ty) || ['auto', 'sup', 'util'].includes(ty))) return false;
    if (k == 'nz' || k == 'nr')
      return (
        (k == 'nz' ? ['auto', 'sup', 'util'] : ['auto', 'sup']).includes(ty) &&
        !(S.draft[ty]?.pt ? S.draft[ty].pt < 6 && S.draft[ty].pt > 1 : S.draft[ty]?.bs) &&
        !S.draft[ty]?.ar
      );
    if ((k == 'n' || k == 'e') && !S.draft[ty]?.en && S.draft[ty]?.hy > 0 && [1, 2].includes(S.draft[ty]?.hm)) return false;
    if (k == 'lt' || k == 'hc' || k == 'hp' || k == 'hq' || k == 'dr') return ['auto', 'sup', 'util'].includes(ty);
    if (k == 'oe' || k == 'of')
      return ['auto', 'sup', 'util'].includes(ty) && !(S.draft[ty]?.pt > 5 && k == 'oe') && !(S.draft[ty]?.pq > 5 && k == 'of');
    if (k == 'ws') return okKey(ty, 'wi') && S.draft[ty]?.wi > 0;
    if (k in OAK) return (S.libre || S.stage > 1) && !!OAK[k] == Sim.car(ty) && !(k == 'ot' && OUV.includes(ty)) && !(k == 'oq' && ty == 'mono');
    const e9 = S.draft[ty]?.en | 0;
    if (EQN[k]) return e9 == EQN[k];
    if (k == 'ro' && e9 > 2) return false;
    if (ELK.includes(k))
      return !!e9 && (k == 'pe' || k == 'be' || e9 < 3) && (!['eb', 'eu', 'ey'].includes(k) || e9 == 1) && (k != 'es' || (e9 == 1 && Sim.car(ty)));
    if (k == 'en') return S.libre || S.stage > 1 || !!e9;
    if (k == 'hm') return !e9 && okKey(ty, 'hy');
    if (e9 && THS.has(k)) return false;
    if (k == 'vq') return Sim.cals(S.draft[ty]).length > 1;
    if (T9N[k]) {
      const d = S.draft[ty],
        b = Sim.BT(ty);
      if (!S.libre && S.stage < T9N[k]) return false;
      if (k == 'kv') return !d.dt && d.ds > 1;
      if (k == 'kw') return !!d.al;
      if (k == 'kb' || k == 'kr') return !!S.own.turb && ONLY.tu.includes(b);
      if (k == 'ks' || k == 'va') return ONLY.tu.includes(b);
      if (k == 'fa' || k == 'fb') return ONLY.tu.includes(b) && !['tond', 'trac'].includes(ty);
      if (k == 'fc') return b == 'auto' && !['tond', 'trac'].includes(ty);
      if (k == 'kq') return tec('nos') && b != 'velo';
      if (k == 'dv' || k == 'ts') return b == 'auto' && !['trac', 'tond', 'mono'].includes(ty);
      if (k == 'jr' || k == 'gf' || k == 'tp') return ['velo', 'mob', 'moto'].includes(b) || (k == 'gf' && ty == 'quad');
      return true;
    }
    const Q = Sim.TYPES[ty];
    if (Q.b) {
      if (SANS[ty]?.split(' ').includes(k)) return false;
      if ((k == 'ln' || k == 'ha') && Q.def.p) return false;
      if (Q.b == 'auto' && !Q.def.p && NOP.includes(k)) return false;
    } else if (k == 'ln' || k == 'ha' || k == 'eq') return false;
    if (TK[k] && !tec(TK[k])) return false;
    if (k == 'cf' && S.draft[ty].cy < 2) return false;
    if (k == 'ds' && S.draft[ty].dt) return false;
    if (k == 'f' && S.draft[ty].ro) return false;
    if (AUTO.includes(k) && !Sim.car(ty)) return false;
    if (k == 'mc') return S.stage > 2 && (Sim.BT(ty) == 'moto' || Sim.car(ty));
    if (ONLY[k] && !ONLY[k].includes(Sim.BT(ty))) return false;
    if (ty == 'velo' && (NOVELO.includes(k) || (!S.libre && S.stage < 2 && VELO2.includes(k)))) return false;
    if (k == 'cy') return S.stage > 1 && rg(ty, 'cy')[1] > rg(ty, 'cy')[0];
    if (k == 'kx') return S.draft[ty].n > 1;
    if ((k == 'kh' || k == 'kp') && S.draft[ty].dt) return k == 'kp' && [1, 3, 4].includes(S.draft[ty].dt);
    if (k == 'il') return S.draft[ty].dt > 1 ? false : S.draft[ty].cy < 2 || !S.draft[ty].cf || S.draft[ty].dt == 2;
    if (k == 'cf' && S.draft[ty].dt == 2) return false;
    if (k == 'tu') return !!S.own.turb;
    if (k == 'hy') return !!S.own.hyb || tec('hybp') || S.draft[ty].hy > 0;
    if (k == 'rv' && (S.draft[ty].en || S.draft[ty].ca == 4)) return false;
    if (k == 're') return S.draft[ty].mf == 2;
    if (k == 'rez') return S.draft[ty].mc == 2 && okKey(ty, 'mc');
    if (k == 'd') return S.stage < 3;
    if (['mf', 'mg'].includes(k)) return S.stage > 2;
    if (k == 'ep') return S.stage > (ty == 'velo' ? 2 : 1);
    return true;
  };
  const partKeys = (p, id) =>
      (p[id]?.[1] || []).filter((k) => k != 'p' && !(k == 'rv' && id == (Sim.car(S.ty) ? 'ligne' : 'caisse')) && okKey(S.ty, k)),
    partOn = (p, id) =>
      (atI(id) >= 0 && ATL(S.ty) && atI(id) < Crea.zones(S.ty).length) ||
      id == 'peint' ||
      (id == 'box' && !D0().en && D0().hy > 0 && [1, 2].includes(D0().hm)) ||
      ((id == 'sculp' || id == 'larg') && !ATL(S.ty) && (S.libre || S.stage > 1)) ||
      (id == 'forme' ? !!Sim.TYPES[S.ty].def.p || partKeys(p, id).length > 0 : partKeys(p, id).length > 0);
  const allKeys = (ty) => [...Object.values(EP), ...Object.values(VP)].flatMap((q) => q[1]).filter((k) => k != 'p' && okKey(ty, k));
  const NEED = {
      en: ['carter', 'crank', 'piston', 'cyl', 'head', 'plug', 'carb', 'exhaust', 'cover', 'box', 'sprocket', 'elec', 'rad'],
      em: ['carter', 'crank'],
      pe: ['carter', 'crank'],
      eb: ['elec'],
      be: ['elec'],
      es: ['elec'],
      ew: ['carter'],
      ea: ['carter', 'crank'],
      ec: ['carter', 'crank'],
      eo: ['cover'],
      eu: ['elec', 'cover'],
      ey: ['elec'],
      ez: ['sprocket'],
      rg: ['cover'],
      kh: ['head'],
      kc: ['cyl'],
      kp: ['piston'],
      kk: ['crank'],
      vq: ['crank'],
      ki: ['carb'],
      ke: ['exhaust'],
      ko: ['plug'],
      ka: ['cover'],
      kg: ['sprocket'],
      kl: ['carter'],
      kx: ['box'],
      il: ['cyl', 'head', 'carb', 'exhaust'],
      ds: ['head'],
      dt: ['head', 'cyl', 'piston', 'exhaust', 'plug'],
      ca: ['carb', 'plug'],
      ro: ['cyl', 'rad'],
      wq: ['rad'],
      wu: ['rad'],
      wo: ['rad'],
      wj: ['rad'],
      vw: ['rad'],
      wv: ['rad'],
      zu: ['cyl'],
      wn: ['cyl', 'piston'],
      al: ['carb', 'plug'],
      cf: ['carter', 'crank', 'cyl', 'head', 'piston', 'carb', 'exhaust', 'plug'],
      av: ['cover'],
      bi: ['piston'],
      cy: ['cyl', 'piston', 'head', 'plug', 'crank'],
      tu: ['turbo'],
      hy: ['elec'],
      hm: ['elec', 'sprocket'],
      um: ['carter', 'crank'],
      ut: ['carter'],
      uv: ['carter', 'crank'],
      uf: ['elec'],
      vj: ['elec'],
      vz: ['elec'],
      vx: ['carter'],
      vy: ['cover', 'elec'],
      e1: ['carter'],
      e2: ['crank'],
      e3: ['cover'],
      e4: ['elec'],
      e5: ['carter'],
      e6: ['carter'],
      e7: ['carter'],
      p1: ['elec'],
      p2: ['elec'],
      p3: ['elec'],
      p4: ['elec'],
      p5: ['elec'],
      p6: ['elec'],
      t1: ['carter', 'crank'],
      t2: ['carter'],
      t3: ['crank'],
      t4: ['cover', 'elec'],
      t5: ['cover'],
      t6: ['crank'],
      t7: ['carter'],
      t8: ['carter'],
      t9: ['carter'],
      tf: ['carter'],
      v1: ['carter'],
      v2: ['carter'],
      v3: ['carter', 'crank'],
      v4: ['elec'],
      v5: ['elec'],
      v6: ['elec'],
      v7: ['elec'],
      v8: ['crank'],
      a1: ['elec'],
      a2: ['elec'],
      a3: ['carter'],
      a4: ['cover'],
      a5: ['sprocket'],
      a6: ['carter'],
      a7: ['carter'],
      a8: ['crank'],
      a9: ['cover'],
      ua: ['carter', 'crank'],
      uh: ['cover'],
      mb: ['carter', 'cyl'],
      jp: ['piston'],
      kv: ['head'],
      ku: ['carter'],
      kt: ['crank', 'piston'],
      ks: ['exhaust'],
      kw: ['cover'],
      kq: ['carb'],
      kb: ['turbo'],
      kr: ['turbo'],
      cc: ['carter', 'cyl', 'piston'],
      c: ['head', 'plug'],
      r: ['carb', 'cover', 'exhaust'],
      f: ['cyl'],
      g: ['sprocket'],
      n: ['box'],
      e: ['box'],
      ml: ['crank'],
      mi: ['piston'],
    },
    ORDER = ['carter', 'crank', 'piston', 'cyl', 'head', 'plug', 'carb', 'exhaust', 'cover', 'box', 'sprocket', 'turbo', 'elec', 'rad'];
  const NEN = {
    3: {
      carter: ['la turbine', 'Turbine'],
      crank: ["l'arbre et ses aubes", 'Aubes'],
      cover: ["la pompe d'injection", 'Injection'],
      elec: ['le réservoir', 'Réservoir'],
      sprocket: ['le réducteur'],
      p: ['Aubes', "une aube s'est arrachée"],
      k: ["Roulements de l'arbre", 'les roulements ont grippé'],
      b: ["Pompe d'injection", "la pompe d'injection a lâché"],
    },
    4: {
      carter: ['le bâti et les cylindres', 'Cylindres'],
      crank: ['le volant et son arbre', 'Volant'],
      cover: ['le régulateur', 'Régulateur'],
      elec: ['la chaudière', 'Chaudière'],
      p: ['Tubes de la chaudière', 'un tube de la chaudière a percé'],
      k: ['Bielle et volant', 'la bielle a cassé'],
      b: ['Régulateur', "le régulateur s'est coincé"],
    },
    5: {
      carter: ['le bloc', 'Bloc'],
      crank: ["l'arbre", 'Arbre'],
      cover: ['le détendeur', 'Détendeur'],
      elec: ['les bouteilles', 'Bouteilles'],
      p: ['Bouteilles', "une bouteille s'est fendue"],
      k: ['Arbre et joints', "le moteur s'est grippé"],
      b: ['Détendeur', 'le détendeur a lâché'],
    },
  };
  /* unité et valeur de la consommation : litres, kilos ou kilowattheures */
  const UE = (e) => (e == 3 || !e ? 'L' : e == 4 ? 'kg' : 'kWh'),
    VE = (m) => (m.en && m.en != 3 && m.en != 4 ? (m.k ?? m.kwh) : (m.c ?? m.conso));
  const PNE = { carter: 'le stator', crank: 'le rotor', cover: "l'onduleur", elec: 'la batterie', sprocket: 'le pignon', rad: 'le radiateur' },
    pnm = (k) =>
      NEN[S.eng?.set.en]?.[k]
        ? NEN[S.eng.set.en][k][0]
        : S.eng?.set.en
          ? k == 'elec' && S.eng.set.en == 2
            ? 'la pile et ses bouteilles'
            : PNE[k]
          : PN[k];
  const PN = {
    rad: 'le radiateur',
    carter: 'le carter',
    piston: 'le piston',
    cyl: 'le cylindre',
    head: 'la culasse',
    plug: 'la bougie',
    carb: 'le carburateur',
    exhaust: "l'échappement",
    cover: "l'allumage",
    sprocket: 'le pignon',
    box: 'la boîte',
    crank: 'le vilebrequin',
    turbo: 'le turbo',
    elec: 'le moteur électrique',
  };
  const PIECE = { p: ['Piston', 14], k: ['Vilebrequin', 18], b: ['Bougie', 4], h: ['Chaîne', 8], t: ['Pneus', 10], s: ['Châssis', 25] };
  const PIE9 = { p: ['Batterie', 'la batterie est morte'], k: ['Roulements et rotor', 'le rotor a grillé'], b: ['Onduleur', "l'onduleur a claqué"] },
    CAS = (o) => {
      const k = o.broken ?? o.br,
        e = o.en;
      if (NEN[e]?.[k]) return NEN[e][k][1];
      return e && PIE9[k] ? (e == 2 && k == 'p' ? 'la pile est encrassée' : PIE9[k][1]) : CASSE[k];
    },
    PIN = (k, e) => (NEN[e]?.[k] ? NEN[e][k][0] : e && PIE9[k] ? (e == 2 && k == 'p' ? 'Pile' : PIE9[k][0]) : PIECE[k][0]);
  const CASSE = {
    p: 'le piston a lâché',
    k: 'le vilebrequin a cassé',
    h: 'la transmission a cassé',
    t: 'un pneu a éclaté',
    s: "le châssis s'est fissuré",
  };
  /* teintes de carrosserie : les dix de base et dix de plus, puis des accords tout prêts */
  const COLX = [0xf4f2ec, 0x101113, 0x8d9297, 0x0e2f5c, 0x7fc4d6, 0xe0561d, 0xf0c419, 0x8a1420, 0x9bbf5a, 0xcfa3a0],
    DUO = [
      [0x0e2f5c, 0xf4f2ec, 'Marine et blanc'],
      [0xd02a1c, 0xf4f2ec, 'Rouge et blanc'],
      [0x1f5f4a, 0xd8a22c, 'Vert anglais et or'],
      [0x7fc4d6, 0xe0561d, 'Bleu ciel et orange'],
      [0x101113, 0xd02a1c, 'Noir et rouge'],
      [0xf0c419, 0x101113, 'Jaune et noir'],
      [0xe8e2d2, 0x7a3550, 'Crème et bordeaux'],
      [0x8d9297, 0xe0561d, 'Gris et orange'],
      [0xcfa3a0, 0x7a3550, 'Rose et prune'],
      [0x6b7a3a, 0xe8e2d2, 'Olive et crème'],
    ];
  const COLS = [0xd02a1c, 0x2f7f9c, 0x1f5f4a, 0xd8a22c, 0x20242a, 0xe8e2d2, 0x7a3550, 0x4d7fa6, 0xc8692a, 0x6b7a3a];

  /* ---------- boutique et étapes ---------- */
  const SHOP = {
    mesure: [1, 'Limes neuves et pied à coulisse', 60, 'Tes pièces sortent bien plus proches de ce que tu demandes, et tu lis leurs vraies cotes.'],
    tours: [1, 'Compte-tours', 35, 'Affiche le régime du moteur pendant les essais.'],
    thermo: [1, 'Thermomètre de culasse', 45, 'Affiche la température du moteur pendant les essais.'],
    banc: [1, 'Banc moteur', 380, "Ton premier laboratoire : il trace la courbe de couple d'un moteur, sans rouler.", 'vide'],
    tourA: [2, "Tour d'atelier", 480, 'Tu usines toi-même : vilebrequin, piston et boîte coûtent un tiers de moins et tombent juste.'],
    fourA: [2, 'Four de fonderie', 620, 'Tu coules toi-même : bloc, culasse et ailettes coûtent un tiers de moins, avec un alliage plus régulier.'],
    alz1: [2, "Aléseuse d'atelier", 750, "Elle creuse les cylindres dans la fonte. Tu peux usiner des blocs deux fois plus gros qu'à la main."],
    alz2: [3, 'Grande aléseuse', 9500, "Un banc de deux tonnes : plus aucun bloc n'est trop gros. Elle remplace la petite.", 'alz1'],
    endur: [
      2,
      "Banc d'endurance",
      900,
      "Fait tourner un moteur 500 km : tu vois chaque pièce s'user, ce qui casse, à quel kilomètre et pourquoi. Avec la valise de diagnostic, une recherche, il dit aussi quoi changer. Le moteur s'use pour de vrai.",
    ],
    classeur: [2, 'Classeur à plans', 120, 'Plus de limite au nombre de moteurs enregistrés.'],
    metal: [
      3,
      'Laboratoire des matières',
      2600,
      "Une presse qui tire sur chaque matière jusqu'à la casse, puis la chauffe. Tu découvres sa vraie résistance, sa souplesse et la chaleur qu'elle supporte. Elle teste aussi le composite.",
    ],
    turb: [3, 'Atelier de suralimentation', 19000, 'Permet de monter un turbo sur les motos et les voitures.'],
    hyb: [9, 'Atelier électrique', 75000, "Permet de monter un moteur électrique d'appoint et sa batterie."],
    souff: [4, 'Soufflerie', 48000, 'Mesure la traînée et la surface frontale de la carrosserie.'],
    vide: [1, 'Déblayer le garage', 25, 'Libère le fond du garage.', 0, 1],
    sol: [1, 'Refaire le sol', 70, 'Dégraissé et peint.', 0, 1],
    murs: [1, 'Refaire les murs', 95, 'Enduit et peinture.', 0, 1],
    mob: [1, "Remettre l'établi et les outils à neuf", 60, 'Dérouillage et peinture.', 0, 1],
    agr: [3, "Agrandir l'atelier 1", 24000, "Le hall passe de 18 × 12 à 26 × 16 cases. Rien n'est perdu.", 0, 1],
    hsol: [1, 'Ateliers : refaire les sols', 6500, "Résine claire dans toute l'usine.", 0, 1],
    rsol: [1, 'Entrepôt : refaire le sol', 650, 'Béton poncé et peint, bien lisse.', 0, 1],
    rmur: [1, 'Entrepôt : repeindre les murs', 520, 'Enduit clair sur la vieille brique.', 0, 1],
    hmur: [1, 'Ateliers : repeindre les murs', 5500, 'Fini la brique noircie.', 0, 1],
  };
  const STAGE = {
    2: ["L'atelier", 800, 'Mobylettes, boîte de vitesses, pneus, freins, et un vrai tour.', () => 1, ''],
    3: ["L'atelier moto", 8500, 'Motos, et la composition de ton acier, de ton aluminium et de ton caoutchouc.', () => 1, ''],
    4: ["L'atelier automobile", 65000, 'Voitures : tu dessines la carrosserie toi-même.', () => 1, ''],
  };
  /* la voiture se prépare en quatre chantiers, et chacun sert tout de suite */
  const CHA = [
    ['La dalle', 18000, "Du béton lisse et un palan. Tu peux ouvrir l'atelier buggy."],
    ['Le pont élévateur', 32000, "Deux colonnes, quatre bras. Tu peux ouvrir l'atelier tracteur, si la grande porte est faite."],
    ['La presse à tôle', 45000, 'Elle plie tes châssis sur place : ils coûtent 15 % de moins, tous genres confondus.'],
  ];
  const RACE = Sim.TT(
    { velo: [10, 70, 25, 'village'], mob: [30, 240, 90, 'village'], moto: [130, 950, 350, 'col'], auto: [500, 4200, 1600, 'col'] },
    'ppp',
  );
  const RIV = {
    velo: [
      { c: 8, r: 6200, f: 4, g: 14 },
      { c: 7.5, r: 5400, f: 4, g: 14 },
      { c: 7, r: 4900, f: 3, g: 13 },
    ],
    mob: [
      { cc: 100, c: 8, r: 6500, f: 5, n: 3, e: 1.5, g: 8.5 },
      { cc: 85, c: 8, r: 6000, f: 5, n: 3, e: 1.5, g: 9 },
      { cc: 70, c: 7.5, r: 5600, f: 4, n: 2, e: 1.6, g: 10 },
    ],
    moto: [
      { cc: 380, c: 8.5, r: 6500, f: 5, n: 4, e: 1.35, g: 6 },
      { cc: 300, c: 8, r: 6000, f: 5, n: 4, e: 1.35, g: 6.5 },
      { cc: 230, c: 8, r: 5800, f: 5, n: 4, e: 1.4, g: 7.2 },
    ],
    auto: [
      { cc: 1300, c: 8.5, r: 6200, f: 5, n: 4, e: 1.4, g: 5.2 },
      { cc: 1000, c: 8, r: 5800, f: 5, n: 4, e: 1.4, g: 5.8 },
      { cc: 800, c: 8, r: 5400, f: 5, n: 4, e: 1.4, g: 6.2 },
    ],
  };

  const RAPID = ['moto', 'side', 'auto', 'sup', 'mono', 'crea', 'bug', 'util', 'cam', 'semi', 'quad'],
    /* longueur d'une course : [nom, secondes visées, prime, tours au moins, jauges] */
    FOR9 = [
      ['Sprint', 55, 0.7, 2, 0],
      ['Course', 160, 1, 3, 1],
      ['Endurance', 560, 2.6, 5, 2],
    ];
  for (const t of TYX) {
    ORDERS[t] ??= [];
    const d = Sim.TYPES[t].def;
    RIV[t] = [
      [1.12, 1.06, 0.92],
      [1, 1, 1],
      [0.88, 0.95, 1.06],
    ].map(([a, b, c]) => ({ ...d, cc: Math.round(d.cc * a), r: Math.round(d.r * b), g: +(d.g * c).toFixed(2) }));
  }
  /* machines bien réglées, avec les mêmes pièces et les mêmes règles que les tiennes : un adversaire se situe entre sa machine d'origine et celle-ci */
  const RIV2 = {
    'velo': { 'c': 9.4, 'r': 8000, 'f': 8, 'g': 11, 'e': 1.55, 'cc': 49, 'n': 4 },
    'mob': { 'c': 9.9, 'r': 8000, 'f': 7, 'g': 9.5, 'e': 1.55, 'cc': 125, 'n': 4 },
    'moto': { 'c': 8.8, 'r': 8000, 'f': 2, 'g': 8, 'e': 1.6, 'cc': 500, 'n': 3 },
    'auto': { 'c': 8.3, 'r': 8000, 'f': 1, 'g': 4, 'e': 1.9, 'cc': 1600, 'n': 4 },
    'trip': { 'c': 9.4, 'r': 8000, 'f': 5, 'g': 8, 'e': 1.45, 'cc': 200, 'n': 4 },
    'scoot': { 'c': 9.8, 'r': 8000, 'f': 6, 'g': 6.5, 'e': 1.55, 'cc': 250, 'n': 4 },
    'side': { 'c': 9, 'r': 8000, 'f': 2, 'g': 4, 'e': 1.55, 'cc': 900, 'n': 5 },
    'tond': { 'c': 10, 'r': 7000, 'f': 3, 'g': 4.75, 'e': 1.55, 'cc': 750, 'n': 3 },
    'quad': { 'c': 11, 'r': 8000, 'f': 6, 'g': 5, 'e': 1.65, 'cc': 900, 'n': 4 },
    'bug': { 'c': 9.6, 'r': 8000, 'f': 3, 'g': 6.5, 'e': 1.55, 'cc': 2200, 'n': 4 },
    'util': { 'c': 10.2, 'r': 7900, 'f': 6, 'g': 5.25, 'e': 1.75, 'cc': 3200, 'n': 6 },
    'trac': { 'c': 10.3, 'r': 4000, 'f': 3, 'g': 8, 'e': 1.75, 'cc': 6000, 'n': 4 },
    'cam': { 'c': 9.9, 'r': 4500, 'f': 5, 'g': 5.25, 'e': 1.5, 'cc': 14000, 'n': 5 },
    'bus': { 'c': 10.3, 'r': 4500, 'f': 8, 'g': 2.75, 'e': 1.5, 'cc': 14000, 'n': 6 },
    'sup': { 'c': 11, 'r': 9000, 'f': 5, 'g': 4.15, 'e': 1.3, 'cc': 6500, 'n': 4 },
    'crea': { 'c': 10, 'r': 8800, 'f': 5, 'g': 4.1, 'e': 1.34, 'cc': 5200, 'n': 5 },
    'mono': { 'c': 8.5, 'r': 10500, 'f': 4, 'g': 8.9, 'e': 1.75, 'cc': 4300, 'n': 5 },
    'camp': { 'c': 9.3, 'r': 5200, 'f': 7, 'g': 7.75, 'e': 1.4, 'cc': 5600, 'n': 5 },
    'semi': { 'c': 9.9, 'r': 3600, 'f': 6, 'g': 6.75, 'e': 1.3, 'cc': 17500, 'n': 8 },
  };
  const rivSet = (ty, i, x, o = {}) => {
    const d9 = x < 0,
      a = Sim.full(ty, d9 ? {} : RIV[ty][i]),
      b = d9 ? Sim.full(ty, RIV[ty][i]) : RIV2[ty],
      q = { ...RIV[ty][i] };
    if (d9) x = Math.max(0, x + 1);
    for (const k in RIV2[ty]) {
      const [lo, hi, st] = Sim.range(ty, k);
      q[k] = +clamp(lo + Math.round((a[k] + (b[k] - a[k]) * Math.min(1, x) - lo) / st) * st, lo, hi).toFixed(3);
    }
    return {
      ...q,
      ...Plus.DX[clamp(Math.max(o.div || 0, x > 1.05 ? 2 : x > 0.8 ? 1 : 0), 0, 3)],
      ...(o.cc ? { cc: Math.min(q.cc || 49, o.cc) } : {}),
      ...(o.sn ? { tr: 2 } : {}),
    };
  };
  /* la grille réunit des machines proches de la tienne ; chaque victoire les pousse un peu plus */
  const gri = (ty) => S.gri?.[ty] ?? Math.min(3, S.wins[ty] || 0);
  /* accélération de virage tenable : la même formule que pour toi, appui et enrobé compris */
  const latR = (k, g, v, pi) => latMax(k, g + ((k.dn || 0) * v * v) / (k.m0 * 9.81 * k.mu), v) * (pi ? 1.18 : 1);
  /* ce que ses freins et ses pneus savent retirer */
  const freinR = (k, s, g, v) =>
    Math.max(3.6 * g, 0.72 * Math.min((1.6 + s.z * 0.75) * k.X.bf * (130 / k.m0) ** 0.22, (k.mu * 9.81 + ((k.dn || 0) * v * v) / k.m0) * 0.85 * g));
  /* ce que la séance apprend, et ce qu'il faudrait changer */
  const sesUI = (r) => {
    const R = [
        ['Tour lancé', secs1(Math.min(...r.t))],
        ['Vitesse maxi', Math.round(r.vm) + ' km/h'],
        ['Virage le plus lent', r.vv ? Math.round(r.vv) + ' km/h' : 'aucun'],
        ['Tenue en virage', num(r.g, 2) + ' g'],
        ['Gaz à fond', Math.round(r.ff * 100) + ' % du tour'],
        ['Au freinage', Math.round(r.fr * 100) + ' % du tour'],
        ['Freins', Math.round(r.tb) + ' °C'],
        [r.en == 1 ? 'Moteur électrique' : 'Moteur', Math.round(r.tm) + ' °C'],
        ['Consommation', num(r.co, 1) + ' ' + UE(r.en) + ' aux 100'],
      ],
      pi = Object.entries(r.w)
        .filter(([k]) => k != 'v')
        .sort((a, z) => z[1] - a[1])[0];
    const av =
      r.tb > 420
        ? 'Les freins chauffent trop : des disques plus gros ou ventilés la feraient gagner.'
        : r.tm > 215
          ? 'Le moteur surchauffe et perd de la force : il lui faut mieux refroidir.'
          : r.ff > 0.72
            ? "Elle passe presque tout le tour à fond : ici, c'est la puissance qui manque."
            : r.ff < 0.42
              ? 'Elle a plus de moteur que de tenue : pneus, appui et suspension la feraient gagner.'
              : 'Elle est équilibrée sur ce tracé.';
    return `<div class="fiche"><h3>${r.n}<span>${secs1(Math.min(...r.t))}</span></h3><div class="mes">${R.map(([a, v]) => `<i>${a}</i><b>${v}</b><span></span>`).join('')}</div><p>${av}</p><p class="s">Tours : ${r.t.map(secs1).join(', ')}. En cent kilomètres ici, le plus usé serait : ${PIN(pi[0], r.en).toLowerCase()}, à ${Math.round(pi[1] * 100)} %.</p></div>`;
  };
  /* le circuit vu de dessus, avec la machine qui tourne pendant la séance */
  function sesDraw() {
    const c = $('cirv');
    if (!c || !INT) return;
    const g = c.getContext('2d'),
      T = Roads.trace('pistec'),
      r = INT.ses,
      on = r?.P && r.end > S.t;
    if (r?.P && !on && !r.vu) {
      r.vu = 1;
      const bb = S.book.find((x) => x.id == r.id),
        bt = Math.min(...r.t);
      if (bb) bb.notes.push('Ton circuit : ' + secs1(bt) + ', ' + Math.round(r.vm) + ' km/h maxi.');
      know(10);
      Snd.fx('done');
      save();
      return draw();
    }
    if (on) {
      const q = document.querySelector('#pan .pb div');
      if (q) q.style.width = 100 - ((r.end - S.t) / r.dur) * 100 + '%';
    }
    if (!T || (!on && c.dataset.f == JSON.stringify([S.cir?.P, cirI(), S.cir?.sol]))) return;
    c.dataset.f = on ? '' : JSON.stringify([S.cir?.P, cirI(), S.cir?.sol]);
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const p of T.pts) {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      z0 = Math.min(z0, p.z);
      z1 = Math.max(z1, p.z);
    }
    const Z = Math.min(500 / (z1 - z0), 270 / (x1 - x0)),
      X = (p) => 280 + (p.z - (z0 + z1) / 2) * Z,
      Y = (p) => 172 - (p.x - (x0 + x1) / 2) * Z;
    g.fillStyle = '#6f8148';
    g.fillRect(0, 0, 560, 330);
    const way = (w, s) => {
      g.lineWidth = w;
      g.strokeStyle = s;
      g.lineJoin = 'round';
      g.beginPath();
      T.pts.forEach((p, i) => (i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))));
      g.closePath();
      g.stroke();
    };
    way(20, INT.k == 'cir' && S.cir?.sol ? '#8a6a44' : '#efeadb');
    way(14, S.cir?.sol ? '#a9804f' : '#3a3d40');
    {
      const p = T.pts[0],
        n = T.tan[0];
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(X(p) - n.x * 9, Y(p) - n.z * 9);
      g.lineTo(X(p) + n.x * 9, Y(p) + n.z * 9);
      g.stroke();
    }
    if (on) {
      const u = (((1 - (r.end - S.t) / r.dur) * 3) % 1) * (r.P.length - 1),
        i = Math.floor(u),
        a = r.P[i],
        b = r.P[Math.min(r.P.length - 1, i + 1)],
        sa = a + (((b - a + T.L * 1.5) % T.L) - T.L / 2) * (u - i),
        v = (Math.abs(((b - a + T.L * 1.5) % T.L) - T.L / 2) / 0.25) * 3.6;
      for (let k = 6; k >= 0; k--) {
        const p = T.at(sa - k * 5).p;
        g.globalAlpha = 1 - k * 0.13;
        g.fillStyle = k ? '#ffcf7a' : '#f2a51d';
        g.beginPath();
        g.arc(X(p), Y(p), k ? 6 - k * 0.5 : 11, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#fff';
      g.font = '700 30px "Barlow Semi Condensed",sans-serif';
      g.textAlign = 'left';
      g.fillText('Tour ' + Math.min(3, 1 + Math.floor((1 - (r.end - S.t) / r.dur) * 3)) + ', ' + Math.round(v) + ' km/h', 18, 40);
    }
  }
  /* une séance : trois tours sur le tracé du joueur, tout est relevé. L'usure est ramenée à cent kilomètres */
  function seance(ty, set, w0) {
    const T = cirG(S.cir?.P || CP0),
      s = Sim.full(ty, set),
      k = Sim.prep(ty, s),
      e = Sim.start(),
      w = Sim.fresh(),
      g = Sim.grip(s, 0, 0, T.terre),
      dt = 0.05,
      C = T.cur,
      N = T.N,
      I = (p) => Math.floor(p / T.ds) % N,
      o = { L: T.L, t: [], vm: 0, vv: 1e9, tb: 0, tm: 0, ff: 0, fr: 0, P: [], g: 0 };
    e.te = T.terre;
    let v = 0,
      p = 4,
      t = 0,
      t0 = 0,
      n = 0,
      dp = 0;
    while (n < 3 && t < 1500) {
      const al = 0.9 * latR(k, g, v, !T.terre),
        bf = freinR(k, s, g, v);
      let lim = 1e9;
      for (let d = 2; d < 10 + v * 3.2; d += 5 + v * 0.28)
        lim = Math.min(lim, Math.sqrt(al / Math.max(0.0015, Math.abs(C[I(p + d)])) + 2 * bf * Math.max(0, d - 5)));
      const th = v < lim ? 1 : 0,
        br = v > lim * 1.05;
      v = Sim.step(ty, s, w, e, v, T.slope[I(p)], 0, th, br, dt);
      p += v * dt;
      t += dt;
      if (n == 1) {
        o.ff += th * dt;
        o.fr += br ? dt : 0;
        o.vm = Math.max(o.vm, v);
        const c = Math.abs(C[I(p)]);
        if (c > 0.012) o.vv = Math.min(o.vv, v);
        o.g = Math.max(o.g, (c * v * v) / 9.81);
        if ((dp += dt) >= 0.25) {
          dp -= 0.25;
          o.P.push(+(p % T.L).toFixed(0));
        }
      }
      o.tb = Math.max(o.tb, e.Tb);
      o.tm = Math.max(o.tm, e.T);
      if (p >= T.L * (n + 1)) {
        o.t.push(t - t0);
        t0 = t;
        n++;
      }
    }
    const km9 = p / 1000;
    for (const q in w) w[q] = Math.min(1, (w[q] / km9) * 100);
    o.w = w;
    o.co = ((Sim.TYPES[ty] && set.en == 1 ? e.kwh || 0 : e.fuel) / km9) * 100;
    return o;
  }
  /* un tour couru par un adversaire, exactement comme il roulera en course, sans la route à l'écran */
  /* le temps qu'il fait pendant ces tours simulés : sec, sauf quand on compare à un vrai tour sous la pluie */
  let MT9 = [0, 0];
  const parTemps = (q, f) => {
    MT9 = [q.wet || 0, q.sn || 0];
    try {
      return f();
    } finally {
      MT9 = [0, 0];
    }
  };
  function tourR(ty, set, tr, sk, o = null, lance = 0) {
    const T = Roads.trace(tr),
      s = Sim.full(ty, set),
      k = Sim.prep(ty, s),
      e = Sim.start(),
      w = Sim.fresh(),
      g = Sim.grip(s, MT9[0], MT9[1], T.terre),
      pi = tr.startsWith('piste') && !T.terre,
      dt = 0.1,
      C = T.cur,
      H = T.slope,
      N = T.N,
      I = (p) => Math.floor(p / T.ds) % N;
    e.te = T.terre;
    [e.wet, e.sn] = MT9;
    let v = 0,
      p = 6,
      t = 0;
    /* lance : un tour d'élan d'abord, puis on chronomètre le suivant */
    const fin = T.L * (lance ? 2 : 1) + (lance ? 0 : 6);
    let t0 = 0,
      f0 = 0;
    if (o) {
      o.t = [];
      o.v = [];
      o.b = [];
    }
    while (p < fin && t < 1400) {
      const al = sk * latR(k, g, v, pi),
        bf = freinR(k, s, g, v);
      let lim = 1e9;
      for (let d = 2; d < 10 + v * 3.2; d += 5 + v * 0.28)
        lim = Math.min(lim, Math.sqrt(al / Math.max(0.0015, Math.abs(C[I(p + d)])) + 2 * bf * Math.max(0, d - 5)));
      v = Sim.step(ty, s, w, e, v, H[I(p)], 0, v < lim ? 1 : 0, v > lim * 1.05, dt);
      for (const q in w) w[q] = 0;
      if (lance && p < T.L && p + v * dt >= T.L) {
        t0 = t + dt;
        f0 = e.fuel;
      }
      p += v * dt;
      t += dt;
      if (o && (!lance || p >= T.L)) {
        /* le temps du pas est partagé entre les tronçons traversés */
        const d = v * dt,
          b0 = Math.floor(((p - d) % T.L) / 10),
          b1 = Math.floor((p % T.L) / 10),
          n = b1 >= b0 ? b1 - b0 + 1 : 1;
        for (let j = 0; j < n; j++) {
          const i = b1 >= b0 ? b0 + j : b1;
          o.t[i] = (o.t[i] || 0) + dt / n;
          o.v[i] = v;
          if (v > lim * 1.05) o.b[i] = 1;
        }
      }
    }
    if (o) o.f = e.fuel - f0;
    return t - t0;
  }
  /* Trois écuries, trois machines à elles. La force vient d'une échelle fixe : elle monte avec tes victoires, pas avec ta machine.
   Des bornes la gardent jouable : jamais plus de 12 % de moteur en plus que toi, jamais mieux pilotée que ce qu'un bon tour permet */
  const ECU = {
    auto: [
      { bs: 0, nz: 9, oe: 2, of: 3, wi: 5, lw: 7, cy: 6, cf: 2 },
      { bs: 1, oe: 4, of: 4, wi: 7, ws: 2, lw: 8, cy: 4 },
      { bs: 3, oe: 3, of: 2, lw: 6, cy: 8, cf: 1 },
    ],
    sup: [
      { bs: 1, oe: 6, of: 6, wi: 7, ws: 2, lw: 8, cy: 6, cf: 2 },
      { bs: 0, nz: 10, oe: 2, of: 1, eq: 3, lw: 9, cy: 8, cf: 1 },
      { bs: 3, oe: 3, of: 3, lw: 7, cy: 4 },
    ],
    /* les rivaux aussi dessinent leurs machines */
    crea: [
      { atl: 4, cy: 8, cf: 1 },
      { atl: 2, cy: 6, cf: 2 },
      { atl: 1, cy: 6, cf: 2 },
    ],
    mono: [
      { eq: 1, wi: 6, pm: 13, cy: 8, cf: 1 },
      { eq: 3, pm: 3, cy: 6, cf: 2 },
      { eq: 2, pm: 0, cy: 4 },
    ],
    moto: [
      { bs: 1, pm: 13, qu: 8, gd: 1, se: 4, lw: 9, cy: 2, cf: 1 },
      { bs: 3, pm: 3, gd: 0, qu: 7, lw: 7, y: 6 },
      { bs: 2, pm: 6, gd: 8, se: 6, lw: 8 },
    ],
    x: [{ bs: 1, oa: 0 }, { bs: 3 }, { bs: 4 }],
  };
  function ecurie(ty, i, set) {
    const o = { ...(ECU[ty] || (Sim.BT(ty) == 'moto' ? ECU.moto : ECU.x))[i] },
      q = Sim.full(ty, {});
    for (const k in o) {
      if (k == 'atl') {
        q.atl = Crea.modele(ty, o.atl);
        continue;
      }
      const g = Sim.range(ty, k);
      if (g) q[k] = clamp(o[k], g[0], g[1]);
    }
    if (!Sim.cals(q)[q.vq | 0]) q.vq = 0;
    if (q.cy < 2) q.cf = 0;
    q.cc = Math.max(q.cc, set.cc || 0);
    return Sim.norme(q);
  }
  function rivForce(ty, set, i, f, o) {
    const q = { ...Sim.full(ty, set) };
    for (const k of ['_t', '_l', '_k', 'p0', 'w0']) delete q[k];
    if (q.en) q.pe = +(q.pe * f).toFixed(2);
    else {
      q.cc = Math.max(20, Math.round(q.cc * f));
      if (o.cc) q.cc = Math.min(q.cc, o.cc);
    }
    if (o.sn) q.tr = 2;
    return q;
  }
  const forceN = (o) => clamp(o.win || 0, -3, 6) + 1.2 * (o.div || 0) + 0.15 * (o.plus || 0);
  function grille(ty, set, tr, o = {}) {
    const w = forceN(o),
      me = tourR(ty, set, tr, 0.9),
      lo = [0.998, 1.035, 1.075].map((v) => v - 0.0037 * (w + 3)),
      hi = [1.035, 1.08, 1.13],
      x = clamp(-1 + 0.24 * (w + 3), -1, 1.1);
    return [0, 1, 2].map((i) => {
      const e9 = tourR(ty, rivSet(ty, i, x, o), tr, 0.85),
        c = clamp(e9, me * lo[i], me * Math.max(lo[i] + 0.008, hi[i] - 0.0085 * (w + 3)));
      let sk = clamp([0.84, 0.79, 0.74][i] + 0.012 * w, 0.62, 0.9),
        a = 0.4,
        b = 1.12;
      const T = (f) => tourR(ty, rivForce(ty, set, i, f, o), tr, sk);
      if (T(b) > c) {
        a = b;
        while (sk < 0.92 && T(b) > c) sk = Math.min(0.92, sk + 0.025);
      } else {
        while (sk > 0.5 && T(a) < c) sk -= 0.04;
        for (let j = 0; j < 6; j++) {
          const m = (a + b) / 2;
          T(m) > c ? (a = m) : (b = m);
        }
      }
      const q = rivForce(ty, set, i, (a + b) / 2, o);
      return { s: q, sk, vis: ecurie(ty, i, q) };
    });
  }
  /* accélération de virage tenable : la même formule que pour toi */
  /* part du pouvoir de direction disponible à cette vitesse : à l'arrêt rien, au pas presque rien, plein à partir de 60 km/h environ.
   Elle s'applique au volant comme à la poussée du virage : la vitesse de passage en courbe reste la même */
  const braque = (v) => {
    const x = (0.42 * Math.max(0, v)) / (4.8 + v * 0.07);
    return x / Math.pow(1 + x * x * x * x, 0.25);
  };
  const latMax = (k, g, v) => ((4.8 + v * 0.07) * (k.ag || 1) * k.mu * (k.lt || 1) * g) / 0.46;
  const drafts = () => Object.fromEntries(TY.map((t) => [t, Sim.full(t, {})]));
  const START = () => ({
    v: 2,
    money: 130,
    rep: 0,
    t: 0,
    stage: 1,
    ty: 'velo',
    draft: drafts(),
    eng: null,
    frame: { ty: 'velo', km: 0, col: COLS[0] },
    park: [],
    book: [],
    pins: [],
    sold: [],
    board: ['etudiant', 'facteur'],
    nx: { velo: 2, mob: 2, moto: 2, auto: 2 },
    own: {},
    prest: null,
    lab: null,
    done: {},
    sat: { velo: 0, mob: 0, moto: 0, auto: 0 },
    n: 0,
    fac: null,
    wins: {},
    fleet: [],
    jobs: [],
    mach: { tour: 1, four: 1 },
    st: { sold: 0, km: 0 },
    tip: {},
    sv: 0,
    tech: {},
    rch: [],
    cg: {},
    def: {},
    biz: {},
    vis: {},
    wrk: {},
    brk: {},
    seen: {},
    rec: {},
    ch: {},
    gfx: -1,
    rem: null,
    rl: [],
    rr: [],
    ads: [],
  });
  const LIBRE = () => {
    const o = START();
    Object.assign(o, { rem: { lv: 2, w: 16, h: 10, e: [], n: 0 }, libre: 1, money: 5e5, stage: 4, sv: 999, fac: { ...Fac.make(26, 16), v: 8 } });
    for (const k in SHOP) o.own[k] = 1;
    for (const k in Plus.TREE) o.tech[k] = 1;
    for (const p of Valley.PLACES) o.vis[p.id] = 1;
    o.board = [];
    return o;
  };
  /* une partie du premier prototype est convertie sans rien perdre */
  /* la moto sur mesure n'existe plus : celles des anciennes parties redeviennent des motos ordinaires, l'atelier et ses essais sont remboursés */
  function sansCrem(d) {
    if (!d || !JSON.stringify(d).includes('crem')) return d;
    if (d.gen?.crem) d.money = (d.money || 0) + 2600000;
    for (const [k, v] of [
      ['cremail', 380000],
      ['crempou', 540000],
    ])
      if (d.spec?.[k] || d.spx?.id == k) {
        d.money += v;
        if (d.spec) delete d.spec[k];
      }
    if (d.spx?.id.startsWith('crem')) d.spx = null;
    if (d.pes?.ty == 'crem') d.pes = null;
    const va = (o, m) => {
      if (!o || typeof o != 'object') return;
      if (o !== d && typeof o.ty == 'string') m = o.ty == 'crem';
      for (const k of Object.keys(o)) {
        if (k == 'crem') {
          delete o[k];
          continue;
        }
        if (o[k] === 'crem') o[k] = 'moto';
        else if (m && o[k] && o[k].atl !== undefined) {
          const q = { ...o[k] };
          delete q.atl;
          o[k] = Sim.norme(Sim.full('moto', q));
        } else va(o[k], m);
      }
    };
    if (d.eng?.ty == 'crem' && Array.isArray(d.eng.todo)) d.eng.todo = d.eng.todo.filter((q) => q !== 'atl' && q?.k !== 'atl');
    va(d, 0);
    if (d.draft && d.ty == 'moto') d.draft.moto ??= Sim.full('moto', {});
    return d;
  }
  function upgrade(d) {
    d = sansCrem(d);
    if (d?.v == 1) {
      const f = (s) => Sim.full('velo', s),
        o = START();
      d = {
        ...o,
        ...d,
        v: 2,
        draft: { ...o.draft, velo: f(d.draft) },
        eng: d.eng && { ...d.eng, ty: 'velo', set: f(d.eng.set), real: f(d.eng.real), w: { ...Sim.fresh(), ...d.eng.w } },
        frame: d.frame && { ty: 'velo', col: COLS[0], ...d.frame },
        book: d.book.map((b) => ({ ...b, ty: 'velo', set: f(b.set) })),
        nx: { ...o.nx, velo: d.next || 2 },
        prest: null,
        lab: null,
        sat: { ...o.sat, velo: d.done?.content ? 1 : 0 },
        sold: (d.sold || []).map((s) => ({ ty: 'velo', ...s })),
        last: null,
      };
    }
    if (d?.v != 2) return null;
    if (d.facs?.length) d.fac = d.facs[d.fi || 0];
    const old = !d.fleet,
      neuf9 = !!d.rch,
      o = Object.assign(START(), d),
      f = (t, q) => Sim.full(t, q);
    /* avant la 1.66 : une seule recherche, et tous les réglages étaient là dès le début */
    if (!neuf9) {
      o.rch = d.rd ? [d.rd] : [];
      if (d.st?.sold || d.stage > 1) o.vg = 1;
      if (d.stage > 3) o.cha = 3;
    }
    delete o.rd;
    for (const t of TY) o.draft[t] = f(t, o.draft[t]);
    const eg = (e) => e && { ...e, set: f(e.ty, e.set), real: f(e.ty, e.real), w: { ...Sim.fresh(), ...e.w } };
    o.eng = eg(o.eng);
    o.park = o.park.map((p) => ({ ...p, eng: eg(p.eng) }));
    o.book = o.book.map((b) => ({ ...b, set: f(b.ty, b.set) }));
    o.pins = o.pins.map((p) => ({ ...p, set: f(p.ty, p.set) }));
    for (let i = 2; i < 7; i++) if (o.mods?.['wa' + i]) for (const k of ['pa', 'pb']) (o.dz ??= {})['v' + k + (i + 4)] = 1;
    if (old) {
      if (o.stage > 1) o.own.tourA = 1;
      if (o.fac)
        o.fac = {
          ...Fac.make(),
          ...o.fac,
          staff: Math.max(2, Fac.hands({ e: o.fac.e, staff: 0 }).n),
          mould: o.fac.pin ? { [o.fac.pin]: 1 } : {},
          q: null,
        };
    }
    for (const k of ['ds', 'dt', 'tr']) for (const t of TY) o.draft[t][k] ??= Sim.full(t, {})[k];
    if (d.st && !d.sv && !d.tech) {
      o.sv = Math.min(160, Math.round((d.st.sold || 0) * 3 + (d.st.km || 0) * 0.5 + Object.values(d.wins || {}).reduce((a, b) => a + b, 0) * 10));
    }
    if (o.lab && !['banc', 'endur', 'metal', 'souff', 'mes', 'compo'].includes(o.lab.k)) o.lab = null;
    return relink(o);
  }
  const cur = () => S;
  let S = START(),
    tab = '',
    sub = 'regler',
    psel = null,
    par = null,
    spot = 'garage',
    mode = 'garage',
    pinSel = null,
    tool = null,
    tr = 0,
    sel = null,
    fcat = 'fab';
  const code = (S0) => btoa(unescape(encodeURIComponent(pack(S0))));

  /* ---------- rendu ---------- */
  const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  R.debug.checkShaderErrors = false;
  const TOUCH = matchMedia('(pointer:coarse)').matches;
  let PR = Math.min(devicePixelRatio, TOUCH ? 1.5 : 2);
  FX.init(R);
  R.setPixelRatio(PR);
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  {
    const e = new THREE.Scene();
    e.background = new THREE.Color(0x5a646a);
    for (const [x, y, z, s, k] of [
      [0, 6, 0, 5, 6],
      [6, 2, 3, 3, 3],
      [-6, 3, -2, 2.5, 2],
    ]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(s, 0.2, s), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }));
      b.position.set(x, y, z);
      b.lookAt(0, 0, 0);
      b.rotateX(Math.PI / 2);
      e.add(b);
    }
    const f = new THREE.Mesh(new THREE.BoxGeometry(30, 0.1, 30), new THREE.MeshBasicMaterial({ color: 0x3a342c }));
    f.position.y = -4;
    e.add(f);
    const t = new THREE.PMREMGenerator(R).fromScene(e, 0.03).texture;
    for (const m in World.mats) World.mats[m].envMap = t;
    World.env = t;
  }
  Charge.p(0.56, 0.66);
  const G = World.garage(),
    cam = new THREE.PerspectiveCamera(30, 1, 0.1, 160),
    rcam = new THREE.PerspectiveCamera(62, 1, 0.2, 1300);
  let RD = null,
    SM = null,
    HL = null,
    FM = new Map(),
    W = 1,
    HH = 1,
    bk = null,
    be = null,
    ex = 0;
  const SUN = V(14, 24, 10).normalize(),
    view = (o) => ({
      rad: 0.8,
      sun: SUN,
      n: night(),
      r: rainK(),
      mist: mistK(),
      fog: o.scene.fog.color,
      t: S.t,
      kb: 0.5 + night() * 0.5,
      th: night() > 0.5 ? 0.8 : 1.35,
      sat: 1.06,
    });
  const paintV = (f) =>
    World.paintVehicle(
      f.col,
      f.lv || 0,
      f.c2 ?? 0xe8e2d2,
      f === S.frame ? (spot == 'garage' && mode == 'garage' ? D0() : S.eng?.set || D0())?.fi : 0,
      f.no ?? 23,
    );
  let envOut = false;
  const setEnv = (out) => {
    if (envOut === out) return;
    envOut = out;
    const t = out ? Roads.env(R)[+(rainK() > 0.45)] : World.env;
    for (const m in World.mats) if (World.mats[m].isMeshStandardMaterial) World.mats[m].envMap = t;
  };
  /* un camion ne tient pas à l'échelle d'une voiture dans le garage : on recule un peu */
  /* où se tient le véhicule qu'on travaille : les grands dans leur travée, s'il y en a une */
  const enBaie = (ty) => gat() > 0 && Sim.car(ty) && ty != 'tond' && ty != 'quad',
    posV = (ty) =>
      enBaie(ty)
        ? [10.65, gat() > 1 ? 2.45 : 1.75, 1.25]
        : Sim.car(ty)
          ? ty == 'tond' || ty == 'quad'
            ? [-0.4, 0.9, 0.5]
            : [-0.45, 0.72, 0.2]
          : [-1.1, 1.5, 0.42];
  const vuesV = () => {
    const [x, z, a] = posV(S.frame?.ty || S.ty),
      b = Sim.car(S.frame?.ty || S.ty);
    if (!b) return;
    VIEW.essaia = [V(x, 1, z), 0.06 + a - 0.5, 1.16, 12];
    VIEW.corps = [V(x, 1.6, z), 0, 1.42, 11.5];
  };
  const gsc = (v) => Math.min(1 / 0.53, (gat() > 1 ? 10.2 : 8.2) / (v.L || 3.5)),
    anch = () => ({ ...VA[Sim.car(S.ty) ? 'auto' : 'deux'], ...(bk?.anc || {}) });
  const pose = (v) => {
    const a = Sim.car(v.ty),
      k = a ? gsc(v) : 1,
      [X9, Z9, R9] = posV(v.ty),
      ry = bodyEdit() ? (atI(psel) >= 0 && Crea.zones(S.ty)[atI(psel)].v == 'r' ? Math.PI : 0) : R9;
    vuesV();
    v.scale.setScalar(k);
    v.position.set(X9 - (v.cen || 0) * k * Math.cos(ry), 0, Z9 + (v.cen || 0) * k * Math.sin(ry));
    v.rotation.set(0, ry, 0);
    G.vb.scale.set(a ? (1.95 * (v.L || 3.5) * k) / 6.6 : 1, 1, a ? 2.3 : v.ty == 'side' ? 1.9 : 1);
    G.vb.position.set(X9, 0.012, Z9);
    G.vb.rotation.y = v.rotation.y;
  };
  const bodyEdit = () =>
      tab == 'vehicule' &&
      ((atI(psel) >= 0 && ATL(S.ty)) ||
        (psel == 'sculp' && tec('scul')) ||
        (psel == 'larg' && tec('scla')) ||
        (psel == 'forme' && !!Sim.TYPES[S.ty].def.p) ||
        (psel == 'ligne' && !Sim.car(S.ty))),
    design = () => tab == 'atelier' && !dem() && S.frame && !S.eng?.todo.length && !busy(),
    XR = ['susp', 'chas', 'freins', 'trans'];
  let gh = null,
    bkW = '',
    beW = '',
    ghW = '';
  const TE = World.T(-3.1, 1.53, -3.55);
  let SHD = 1;
  const onBike = () => S.eng && !S.eng.todo.length && !(tab == 'atelier' && dem());
  /* le moteur est sorti du véhicule et ouvert sur l'établi */
  function dem() {
    return sub == 'demonter';
  }
  /* freins et suspension : la roue la plus proche est déposée et posée à côté, la caméra vient sur le moyeu */
  const R9P = () => {
    const v = VIEW.essaia,
      n = Math.sin(v[2]);
    return V(v[0].x + 12 * n * Math.sin(v[1]), 2, v[0].z + 12 * n * Math.cos(v[1]));
  };
  function depose() {
    const on = tab == 'vehicule' && Sim.car(S.frame?.ty) && (psel == 'freins' || psel == 'susp');
    if (!bk?.wheels?.length) return;
    for (const w of bk.wheels)
      if (w.userData.p9) {
        w.position.copy(w.userData.p9);
        w.rotation.y = 0;
        delete w.userData.p9;
      }
    bk.hub = null;
    if (!on && psel != 'trans') return;
    bk.updateMatrixWorld(true);
    const c = R9P(),
      L = bk.wheels.map((w) => ({ w, p: w.getWorldPosition(V(0, 0, 0)), l: bk.worldToLocal(w.getWorldPosition(V(0, 0, 0))) }));
    if (psel == 'trans') {
      const x = Math.min(...L.map((q) => q.l.x));
      bk.hub = [x + 0.12, L.find((q) => q.l.x == x).l.y, 0];
      return;
    }
    const fx = Math.max(...L.map((q) => q.l.x));
    L.sort((a, b) => (a.l.x < fx - 0.3) - (b.l.x < fx - 0.3) || a.p.distanceTo(c) - b.p.distanceTo(c));
    const { w, l } = L[0],
      sg = Math.sign(l.z) || 1,
      k = 1 / (w.parent.scale.x || 1),
      ri = w.R9 || bk.R || 0.3;
    bk.hub = [l.x, l.y + (psel == 'susp' ? ri * 0.55 : 0), l.z - sg * ri * 0.45];
    w.userData.p9 = w.position.clone();
    w.position.x += (l.x < 0 ? -1 : 1) * ri * 2.5 * k;
    w.position.z += sg * ri * 1.5;
    w.rotation.y = sg * 0.55;
  }
  function dress() {
    if (bk.eng) bk.eng.visible = !!onBike();
    if (bk.cache) bk.cache.visible = !!onBike();
    if (!BKM) pose(bk);
    bk.fr = S.frame;
    if (BKF && mode == 'garage' && spot == 'garage') {
      const f = BKF;
      BKF = null;
      comeIn(f == 'route' ? null : f);
    }
    {
      const me = tab == 'vehicule' && S.frame?.ty == 'crea' && atI(psel) >= 0 && Crea.zones('crea')[atI(psel)].meca;
      World.xray(bk, me || (tab == 'vehicule' && XR.includes(psel) && Sim.car(S.frame?.ty)));
      if (me) World.dedans9(bk, D0());
      else if (bk.plan) bk.plan.visible = false;
    }
    depose();
    if (bk.shell) bk.shell.visible = !bk.hub;
  }
  function rebuild() {
    SHD = 0.9;
    if (mode != 'garage') return;
    const f = S.frame,
      dr = tab == 'vehicule' || tab == 'atelier',
      drop = () => {
        if (bk) World.trash(bk);
        bk = null;
      };
    if (!f) {
      if (bk && bk.parent === G.scene && !bk.gar && !BKM && spot == 'garage') {
        rollOut(bk);
        bk = null;
      } else drop();
      BKM = null;
      bkW = '';
    } else {
      paintV(f);
      const s0 = dr ? S.draft[f.ty] : S.eng?.set || S.draft[f.ty],
        s = f.ty == 'velo' && !onBike() && !dr ? null : s0,
        k = f.ty + JSON.stringify(s);
      bkW = k;
      if (s) World.tint(s);
      if (bk && bk.parent !== G.scene) drop();
      if (
        bk?.key != k &&
        !(
          bk &&
          bk.ty == f.ty &&
          Threads.build(
            'veh',
            'veh',
            () => [f.ty, s, {}, !!SKK(), bk?.mo9, bk?.key],
            (g) => {
              if (g?.d) {
                if (mode != 'garage' || !bk || bk.parent !== G.scene || bk.key == bkW || S.frame !== f) return;
                if (bk.mo9 != g.mo9) {
                  bk.key = '';
                  return rebuild();
                }
                World.recoit(bk, g);
                bk.key = k;
                dress();
                SHD = Math.max(SHD, 0.3);
                return;
              }
              if (g && (mode != 'garage' || !bk || bk.parent !== G.scene || bk.key == bkW || S.frame !== f)) return World.trash(g);
              if (!g) {
                if (bk) bk.key = '';
                return Threads.st.geo ? 0 : rebuild();
              }
              World.trash(bk);
              bk = g;
              bk.key = k;
              G.scene.add(bk);
              dress();
              SHD = 0.5;
            },
          )
        )
      ) {
        drop();
        bk = World.vehicle(G.scene, f.ty, s);
        bk.key = k;
      }
      dress();
    }
    rebuildEng();
    G.at2.visible = !!S.own.tourA;
    G.at6.visible = !!S.own.alz1 && !S.own.alz2;
    G.at7.visible = !!S.own.alz2;
    G.gommes.visible = !S.own.alz1 && !S.own.alz2;
    G.at4.visible = !!S.own.fourA;
    G.scene.getObjectByName('b4').visible = !!S.own.fourA;
    G.pass.visible = !!S.fac;
  }
  /* le moteur sur l'établi suit le curseur en direct ; l'ancienne pièce reste visible en transparence */
  const engNew = (s) => World.bake(World.engine(G.scene, TE, s)),
    engOld = () => {
      const e = S.eng,
        td = e?.todo.length;
      for (const k in be.parts) {
        be.parts[k].k = td ? (e.todo.includes(k) ? 1 : 0) : 0;
        place(be.parts[k]);
      }
    },
    engGh = () => {
      World.ghost(gh);
      for (const k in gh.parts) {
        gh.parts[k].visible = k == psel;
        gh.parts[k].k = 0;
        place(gh.parts[k]);
      }
    };
  function rebuildEng() {
    SHD = Math.max(SHD, 0.9);
    const e = S.eng,
      td = e?.todo.length,
      dis = tab == 'atelier' && dem() && e,
      dz = design();
    if (!td && !dis && !dz) {
      beW = ghW = '';
      if (be) World.trash(be);
      if (gh) World.trash(gh);
      be = gh = null;
      return;
    }
    const s = td || dis ? e.set : D0(),
      k = JSON.stringify(s);
    beW = k;
    World.tint(s);
    if (be && be.parent !== G.scene) {
      World.trash(be);
      be = null;
    }
    if (
      be?.key != k &&
      !(
        be &&
        Threads.build('eng', 'eng', [s, TE.toArray()], (g) => {
          if (g && (mode != 'garage' || !be || be.key == beW || !beW)) return World.trash(g);
          if (!g) {
            if (be) be.key = '';
            return Threads.st.geo ? 0 : rebuildEng();
          }
          const o = be;
          World.trash(o);
          be = g;
          be.key = k;
          G.scene.add(be);
          for (const q in be.parts) {
            be.parts[q].k = o.parts[q]?.k ?? 0;
            place(be.parts[q]);
          }
          wearLook();
          SHD = 0.5;
        })
      )
    ) {
      if (be) World.trash(be);
      be = engNew(s);
      be.key = k;
    }
    engOld();
    wearLook();
    const w = dz && psel && e && partKeys(EP, psel).some((k) => !same(k, D0(), e.set)) ? JSON.stringify(e.set) : '';
    ghW = w;
    if (gh && gh.key != w) {
      World.trash(gh);
      gh = null;
    }
    if (w) {
      if (gh) engGh();
      else if (
        !Threads.build('gh', 'eng', [e.set, TE.toArray()], (g) => {
          if (g && (mode != 'garage' || gh || ghW != w)) return World.trash(g);
          if (!g) return;
          gh = g;
          gh.key = w;
          G.scene.add(gh);
          engGh();
        })
      ) {
        gh = engNew(e.set);
        gh.key = w;
        engGh();
      }
    }
  }
  const place = (p) =>
      World.lay(p, p.k + (tab == 'atelier' && !S.eng?.todo.length && !(FIX9.has(p.key) && (design() ? D0().en : S.eng?.set.en)) ? ex : 0)),
    FIX9 = new Set(['rad', 'elec', 'cover']);
  const VIEW = {
    mur: [V(-3.1, 2.5, -4.2), 0.1, 1.36, 5],
    eclate: [V(-3.0, 2.62, -3.5), 0.5, 1.24, 6.3],
    essai: [V(-1.1, 1, 1.5), 0.75, 1.2, 6],
    essaia: [V(0.5, 1, 0.9), 0.06, 1.16, 12],
    corps: [V(0.5, 1.6, 0.9), 0, 1.42, 11.5],
    ligne: [V(-1.0, 1.1, 1.5), 0, 1.45, 8.6],
    atq: [V(0.5, 1.0, 0.9), 0.95, 1.18, 11.5],
    atc: [V(0.5, 1.2, 0.9), 0, 1.42, 11.5],
    ath: [V(0.5, 1.0, 0.9), 0, 0.12, 12],
    atf: [V(0.5, 1.1, 0.9), 1.28, 1.3, 9.5],
    ata: [V(0.5, 1.1, 0.9), 1.2, 0.98, 9.5],
    atr: [V(0.5, 1.1, 0.9), 1.08, 1.16, 10],
    atm: [V(0.5, 1.0, 0.9), 0.5, 0.92, 11.5],
    dessus: [V(0.5, 1.0, 0.9), 0, 0.42, 12.5],
    dessus2: [V(-1.0, 1.0, 1.5), 0, 0.5, 8.6],
    salle: [V(0, 0.9, -0.3), 0.5, 1.02, 21],
    porte: [V(3.6, 1.6, -4.2), -0.2, 1.3, 8],
    clients: [V(0.35, 2.1, -4.4), 0.12, 1.35, 3.8],
    achats: [V(-5.2, 1.5, -2), 1.15, 1.2, 7],
    carnet: [V(4.4, 1.5, 3.4), 0.25, 0.85, 5],
    labo: [V(4.5, 1.34, 0.72), 0.36, 0.9, 5.0],
    tour: [V(-5, 1.1, 2.1), 1.2, 1.15, 6],
    four: [V(1.3, 0.9, -3.6), 0.25, 1.15, 5],
    poste: [V(-9.5, 1, 9), 0.3, 1.1, 9],
  };
  const C = { t: V(0, 0, 0), a: 0.78, p: 1, d: 20 },
    Q = { t: V(0, 0, 0), a: 0.78, p: 1, d: 20 };
  /* vue d'ensemble : on déplace la vue au doigt ; un poste touché prend tout l'écran */
  const OV = {
    garage: { x: -0.6, y: 0.5, z: 1.7, a: 0.72, p: 0.92, d: 42, lim: [6, 11.4], z0: 13, z1: 70 },
    terrain: { x: 0, y: 0, z: 14, a: 0.55, p: 0.84, d: 104, lim: [44, 34], z0: 24, z1: 230 },
    vrem: { x: 0, y: 0, z: -1.6, a: 0.5, p: 0.88, d: 47, lim: [8, 7], z0: 12, z1: 70 },
    vter: { x: 2, y: 0, z: 14, a: 0.55, p: 0.84, d: 92, lim: [44, 34], z0: 24, z1: 230 },
    int: { x: 0, y: 0.8, z: 0, a: 0.5, p: 1, d: 22, lim: [4, 3], z0: 8, z1: 40 },
    remise: { x: 0, y: 0, z: 0.5, a: 0.5, p: 0.82, d: 34, lim: [14, 9], z0: 9, z1: 74 },
    usine: { x: -4, y: 0, z: 1, a: 0.42, p: 0.78, d: 44, lim: [19, 12], z0: 14, z1: 80 },
  };
  const free = () => mode == 'garage' && (tab == '' || tab == 'usine' || tab == 'amen' || tab == 'bat' || tab == 'lot'),
    home = () => mode == 'garage' && tab == '',
    viewKey = () => {
      const a = Sim.car(S.frame?.ty);
      if (free()) return 'libre';
      if (essOn()) return Sim.car(S.frame?.ty) ? 'essaia' : 'essai';
      if (tab == 'atelier') return S.frame && !busy() ? 'eclate' : 'mur';
      if (tab == 'vehicule' && atI(psel) >= 0 && ATL(S.ty)) return 'at' + Crea.zones(S.ty)[atI(psel)].v;
      if (tab == 'vehicule') return bodyEdit() ? (psel == 'larg' ? (a ? 'dessus' : 'dessus2') : a ? 'corps' : 'ligne') : a ? 'essaia' : 'essai';
      if (tab == 'essai') return 'porte';
      if (tab == 'carnet') return 'b_' + bgOf(SG.carnet);
      return tab == 'labo' && PRV && VIEW.presse && S.own.metal ? 'presse' : VIEW[tab] ? tab : 'mur';
    };
  /* l'image remplit l'écran ; on la décale pour que le sujet reste au-dessus des commandes */
  let vk = '',
    TH = 0,
    OX = 0,
    OY = 0,
    TX = 0,
    TY0 = 0,
    BD = 10;
  const side = () => tab != '' && W > HH * 1.05 && W > 640;
  function inset() {
    const t = $('tray'),
      sd = side();
    document.body.classList.toggle('side', sd);
    TH = t.hidden ? 0 : sd ? t.offsetWidth : t.offsetHeight;
    TX = sd ? TH / 2 : 0;
    TY0 = sd ? -20 : (TH - 44) / 2;
    document.documentElement.style.setProperty('--th', (sd ? 0 : TH) + 'px');
    document.documentElement.style.setProperty('--tw', (sd ? TH : 0) + 'px');
  }
  function snapCam() {
    C.t.copy(Q.t);
    C.a = Q.a;
    C.p = Q.p;
    C.d = Q.d;
    OX = TX;
    OY = TY0;
  }
  {
    const f0 = FX.render;
    FX.render = function (sc, c, o) {
      if (c === cam && mode == 'garage' && spot != 'terrain' && spot != 'vter') {
        const d = C.d,
          n = clamp(d * 0.035, 0.1, 4),
          f = Math.max(300, d * 2.2 + 200);
        if (Math.abs(cam.near - n) > n * 0.06 || Math.abs(cam.far - f) > f * 0.06) {
          cam.near = n;
          cam.far = f;
          cam.updateProjectionMatrix();
        }
        const g = sc.fog;
        if (g?.isFog) {
          g.n0 ??= g.near;
          g.f0 ??= g.far;
          g.near = Math.max(g.n0, d + 34);
          g.far = Math.max(g.f0, g.near + 130);
        }
      }
      return f0.call(FX, sc, c, o);
    };
  }
  function look(now) {
    if (tab == 'vehicule' && BKM && !BKM.out && bk) {
      BKM = null;
      pose(bk);
    }
    vk = viewKey();
    inset();
    $('pts').hidden = !['corps', 'ligne', 'dessus', 'dessus2'].includes(vk);
    if (vk == 'libre') {
      const o = OV[spot];
      Q.t.set(o.x, o.y, o.z);
      Q.a = o.a;
      Q.p = o.p;
      Q.d = o.d * (W > HH ? (spot == 'buro' ? 0.54 : 0.84) : 1);
      if (now) snapCam();
      return;
    }
    const sd = side(),
      we = W - (sd ? TH : 0),
      he = Math.max(180, HH - (sd ? 0 : TH) - 44),
      k = he / we,
      [t, a, p, d] = VIEW[vk];
    Q.t.copy(t);
    Q.a = a;
    Q.p = p;
    const au9 = Sim.car(S.frame?.ty),
      vu9 =
        ['corps', 'essaia', 'ligne', 'dessus', 'dessus2'].includes(vk) ||
        vk.startsWith('at') ||
        (vk == 'essai' && (psel == 'acc' || psel == 'style'));
    if (vu9 && S.frame) {
      const [X9, Z9, R9] = posV(S.frame.ty);
      Q.t.x = X9;
      Q.t.z = Z9;
      if (vk.startsWith('at') && !au9) {
        if (vk == 'atf') Q.a = 1.15;
        Q.t.y = { atr: 1.05, ath: 0.9 }[vk] || 0.85;
      }
      if (psel == 'acc') {
        const nz = Math.atan2(Math.cos(R9), -Math.sin(R9));
        if (par == 'oa' || par == 'da') Q.a = nz - 0.75;
        else if (par == 'oq' || par == 'dq') Q.a = nz - 2.2;
      }
    }
    const tk =
      vk == 'essaia' || ((vk == 'corps' || vk == 'dessus') && (psel == 'sculp' || psel == 'larg'))
        ? clamp(
            (({ tond: 1.9, quad: 2, bug: 2.8, trac: 3.1, util: 4.4, cam: 5, bus: 5.4, camp: 5.2, semi: 7.8, sup: 4, mono: 3.3 }[S.frame?.ty] || 3.5) *
              1.887) /
              6.6,
            0.62,
            1.6,
          )
        : vk == 'essai' && S.frame?.ty == 'side'
          ? 1.15
          : vk.startsWith('at')
            ? au9
              ? 1
              : { atc: 0.62, ath: 0.62, atr: 0.56 }[vk] || 0.6
            : 1;
    const dq = vk == 'eclate' ? (S.eng?.todo.length ? S.eng.set : D0()) : null;
    if (dq?.cy > 1) Q.t.y += 0.1;
    if (dq?.cf && dq.cy > 1) Q.t.y += 0.12;
    Q.d =
      (d *
        tk *
        (dq ? 1 + 0.08 * (dq.cy - 1) * (dq.cf ? 0.62 : 1) + (dq.cf && dq.cy > 1 ? 0.26 : dq.dt == 2 ? 0.16 : 0) + (dq.ro ? 0.06 : 0) : 1) *
        (W < HH && vu9 && au9 ? 1.32 : 1) *
        Math.max(1.05, (['corps', 'essaia', 'ligne', 'dessus', 'dessus2'].includes(vk) ? 1.3 : 1.05) * k) *
        HH) /
      he;
    if (essOn() && au9) {
      Q.d *= 0.7;
      Q.a += 0.1;
    }
    BD = Q.d;
    if (now) snapCam();
  }
  function size() {
    W = $('stage').clientWidth || 1;
    HH = $('stage').clientHeight || 1;
    R.setSize(W, HH, false);
    for (const c of [cam, rcam]) {
      c.aspect = W / HH;
      c.updateProjectionMatrix();
    }
    rcam.fov = W > HH ? 55 : 66;
    rcam.updateProjectionMatrix();
    look(true);
  }

  /* ---------- toucher ---------- */
  const P = new Map();
  let pinch = 0,
    moved = 0,
    mid = null,
    lastCell = null;
  const cv = $('c'),
    ray = new THREE.Raycaster(),
    ndc = (e) => {
      const r = cv.getBoundingClientRect();
      return new THREE.Vector2(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / HH) * 2);
    },
    ground = new THREE.Plane(V(0, 1, 0), 0);
  const cellAt = (e) => {
    ray.setFromCamera(ndc(e), cam);
    const p = ray.ray.intersectPlane(ground, V(0, 0, 0));
    return p && HL.at(p);
  };
  /* la caméra suit exactement le doigt : on garde sous lui le point du sol qu'il a touché */
  let AN = null,
    GLI = null;
  const VL = { x: 0, z: 0, t: 0 };
  const camSet = () => {
    const n = Math.sin(C.p);
    cam.position.set(C.t.x + C.d * n * Math.sin(C.a), C.t.y + C.d * Math.cos(C.p), C.t.z + C.d * n * Math.cos(C.a));
    cam.lookAt(C.t);
    cam.updateMatrixWorld();
  };
  const lims = (o) => (o.lim.length > 2 ? o.lim : [-o.lim[0], o.lim[0], -o.lim[1], o.lim[1]]),
    shift = (x, z) => {
      const o = OV[spot],
        [a, b, c, d] = lims(o),
        x0 = o.x,
        z0 = o.z;
      o.x = clamp(o.x + x, a, b);
      o.z = clamp(o.z + z, c, d);
      Q.t.set(o.x, o.y, o.z);
      C.t.copy(Q.t);
      return [o.x - x0, o.z - z0];
    };
  const floorAt = (x, y) => {
    camSet();
    ray.setFromCamera(ndc({ clientX: x, clientY: y }), cam);
    const p = ray.ray.intersectPlane(ground, V(0, 0, 0));
    return p && p.distanceTo(cam.position) < C.d * 3.2 ? p : null;
  };
  function pan(n) {
    const g = floorAt(...n);
    if (!g) return;
    AN ??= g;
    const [x, z] = shift(AN.x - g.x, AN.z - g.z),
      t = performance.now(),
      dt = Math.max(8, t - VL.t) / 1000,
      k = Math.min(1, dt * 18);
    if (t - VL.t > 90) VL.x = VL.z = 0;
    VL.x += (x / dt - VL.x) * k;
    VL.z += (z / dt - VL.z) * k;
    VL.t = t;
  }
  const settle = () => {
    const o = OV[spot];
    Q.a = C.a = o.a;
    Q.p = C.p = o.p;
    Q.d = C.d = o.d * (W > HH ? (spot == 'buro' ? 0.54 : 0.84) : 1);
  };
  const slide = (dx, dy) => {
    const m = (2 * C.d * 0.268) / HH,
      q = m / Math.max(0.35, Math.cos(C.p)),
      a = C.a;
    shift(-(dx * Math.cos(a) * m + dy * Math.sin(a) * q), dx * Math.sin(a) * m - dy * Math.cos(a) * q);
  };
  /* f : écart des doigts, da : rotation des doigts, m : milieu avant, n : milieu après, keep : ce point reste sous les doigts */
  function grab(f, da, m, n, keep) {
    const o = OV[spot];
    settle();
    const g = floorAt(...m);
    o.d = clamp(o.d * f, o.z0, o.z1);
    o.a += da;
    settle();
    if (g) {
      const h = floorAt(...(keep ? n : m));
      if (h) shift(g.x - h.x, g.z - h.z);
    }
  }
  const zoom = (f, x = W / 2, y = HH * 0.45) => {
      if (free()) {
        const m = [x, y];
        grab(f, 0, m, m);
      } else Q.d = clamp(Q.d * f, 2.2, 80);
    },
    turn = (dx, dy) => {
      const o = free() ? OV[spot] : Q;
      o.a -= dx * 0.007;
      o.p = clamp(o.p - dy * 0.005, 0.25, free() ? 1.25 : 1.5);
      if (free()) settle();
    };
  /* l'élan s'éteint en une demi-seconde */
  function glide(dt) {
    if (!GLI) return;
    if (P.size || !free() || calm) return (GLI = null);
    const [x, z] = shift(GLI.x * dt, GLI.z * dt),
      q = Math.exp(-dt * 6);
    GLI.x *= q;
    GLI.z *= q;
    if (Math.hypot(GLI.x, GLI.z) < C.d * 0.012 || (!x && !z)) GLI = null;
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    pinch = 0;
    mid = null;
    AN = GLI = null;
    VL.x = VL.z = VL.t = 0;
    if (P.size == 1) {
      moved = 0;
      grabV(e);
      undoOpen();
      LG = null;
      grabF(e);
      if (tb()) tprev(e, 1);
      else if (rb()) rprev(e);
      else if (building()) {
        lastCell = cellAt(e);
        if (tool == 'del') rub(lastCell);
        else if (tool == 'belt' || tool == 'all') lgDebut(lastCell);
        else preview(lastCell);
      }
    } else {
      lastCell = null;
      if (LG) {
        lgFin(0, LG.p.length < 3);
        undoClose();
      }
      if (FV) dropF(1);
      preview(null);
      RP = null;
      if (RPM) RPM.visible = false;
    }
    Snd.init();
    $('tray').classList.remove('up');
  };
  cv.onpointermove = (e) => {
    const o = P.get(e.pointerId);
    if (!o) return;
    const n = [e.clientX, e.clientY],
      dx = n[0] - o[0],
      dy = n[1] - o[1];
    P.set(e.pointerId, n);
    moved += Math.abs(dx) + Math.abs(dy);
    if (P.size == 1) {
      if (tb()) tprev(e);
      else if (rb()) rprev(e);
      else if (FV) moveF(e);
      else if (building()) {
        const c = cellAt(e);
        if (!c) return;
        if (tool == 'del') {
          if (lastCell) pas(lastCell, c, -1, rub);
          lastCell = c;
        } else if (tool == 'belt' || tool == 'all') {
          if (lastCell) lgVa(c);
        } else preview(c);
      } else if (free()) {
        if (moved > 8) {
          AN ??= floorAt(...o);
          pan(n);
        }
      } else turn(dx, dy);
    } else {
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]),
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (pinch && mid) {
        if (free()) {
          const pl = building() || rb() || tb(),
            da = Math.atan2(Math.sin(an - mid[2]), Math.cos(an - mid[2]));
          grab(clamp(pinch / d, 0.8, 1.25), pl ? 0 : da, mid, m, pl);
          if (!pl) turn((m[0] - mid[0]) * 0.6, m[1] - mid[1]);
        } else {
          zoom(pinch / d);
          turn(m[0] - mid[0], m[1] - mid[1]);
        }
      }
      pinch = d;
      mid = [...m, an];
    }
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    const one = P.size == 1,
      was = pinch;
    P.delete(e.pointerId);
    pinch = 0;
    mid = null;
    AN = null;
    if (one && free() && moved > 12 && !tb() && !rb() && !building() && performance.now() - VL.t < 70) {
      const v = Math.hypot(VL.x, VL.z),
        mx = C.d * 1.6;
      if (v > C.d * 0.12) GLI = { x: VL.x * Math.min(1, mx / v), z: VL.z * Math.min(1, mx / v) };
    }
    if (tb()) {
      TD = null;
      if (one) {
        Snd.fx('tap');
        draw();
      }
      return;
    }
    if (rb()) {
      if (one && e.type != 'pointercancel') rplace();
      return;
    }
    if (FV) {
      const v = FV.on;
      if (dropF(e.type == 'pointercancel')) {
        undoClose();
        save();
        draw();
      }
      if (v) return;
    }
    if (building()) {
      if (one && lastCell && LG) lgFin(moved < 12, e.type == 'pointercancel');
      if (one && e.type != 'pointercancel' && lastCell) {
        if (tool == 'belt' || tool == 'all') {
        } else if (tool != 'del') tapHall(e);
      }
      preview(null);
      lastCell = null;
      undoClose();
      if (one) {
        save();
        draw();
      }
      return;
    }
    if (was && !free() && Q.d > BD * 1.5) return openTab('');
    if (!one || moved > 12 || mode != 'garage' || e.type == 'pointercancel') return;
    if (spot == 'terrain') return tapTer(e);
    if ((spot == 'remise' && (tab == '' || tab == 'amen')) || (spot == 'garage' && tab == 'amen')) return tapRem(e);
    if (home()) return tapHome(e);
    if (tab == 'usine') return tapHall(e);
    ray.setFromCamera(ndc(e), cam);
    if (be) {
      const h = ray.intersectObject(be, true)[0];
      let o = h?.object;
      while (o && !o.key) o = o.parent;
      if (o && S.eng?.todo.includes(o.key)) return mount(o.key);
      if (o && tab == 'atelier') {
        const k = dem() ? { plug: 'head', cover: 'crank', carter: 'crank', exhaust: 'carb' }[o.key] || o.key : o.key;
        if (dem() ? DP[o.key] || DP[k] : partOn(EP, k)) {
          const x = dem() && DP[o.key] ? o.key : k;
          return x == psel ? null : ACT.part(x);
        }
      }
    }
    const p = ray.intersectObjects(G.pins.children)[0];
    if (p && tab == 'atelier') {
      pinSel = wallPins()[p.object.userData.pin]?.id ?? null;
      psel = null;
      sub = 'pins';
      Snd.fx('paper');
      draw();
      look();
      return;
    }
    if (tab == 'vehicule' && bk && !bodyEdit()) {
      const h = ray.intersectObject(bk, true)[0];
      if (h) {
        const q = bk.worldToLocal(h.point.clone()),
          A = anch();
        let b = null,
          bd = 1e9;
        for (const k in A)
          if (partOn(VP, k)) {
            const d = Math.hypot(q.x - A[k][0], q.y - A[k][1], (Math.abs(q.z) - A[k][2]) * 0.4);
            if (d < bd) {
              bd = d;
              b = k;
            }
          }
        if (b && b != psel) ACT.part(b);
      }
    }
  };
  /* postes */
  const vehPos = () => (S.frame ? posV(S.frame.ty) : null);
  const STA = () => {
    if (visiting()) return {};
    if (spot == 'int') return { salle: { n: 'Salle', no: 1 } };
    if (spot == 'terrain') return { bat: { n: 'Construire', no: 1 }, lot: { n: 'Terrain', no: 1 } };
    if (spot == 'buro') {
      const o = { carnet: { n: 'Bureau', no: 1 } };
      for (const g in BG) if (bOk(g)) o[g] = { n: BN[g], p: BP[g], al: g == 'tel' && S.enc?.st == 'exp' && !S.encv, bu: 1 };
      return o;
    }
    if (spot == 'remise') return { amen: { n: 'Aménager', no: 1 }, place: { n: 'Véhicule', no: 1 } };
    if (spot == 'usine') {
      const w = HL ? HL.W / 2 : 14,
        d = HL ? HL.D / 2 : 9;
      return {
        usine: { n: 'Construire', no: 1 },
        poste: { n: 'Pupitre', p: [-w + 4.6, 2.2, d] },
        toutes: { n: 'Toutes les usines', p: [-w + 4.6, 2.2, d], no: 1 },
      };
    }
    const v = vehPos(),
      o = { atelier: { n: 'Établi', p: [-3.1, 3.2, -3.8] } };
    if (v)
      o.vehicule = {
        n: S.ty == 'velo' ? 'Vélo' : TN[S.ty],
        p: [v[0], Sim.car(S.ty) ? Math.max(3.2, (bk?.hau || 0) * (bk ? bk.scale.y : 1) + 0.5) : 2.5, v[1]],
      };
    o.clients = {
      n: 'Commandes',
      p: S.gar ? [DX0, 2.5, frontZ() + 1.4] : [0.35, 3, -4.3],
      al: S.sold.some((q) => q.sav) || S.park.some((p) => p.fs?.of),
    };
    o.achats = { n: 'Catalogue', p: [-5.3, 3.1, -2] };
    o.carnet = { n: 'Bureau', p: [4.5, 2.3, 3.5], al: S.enc?.st == 'exp' && !S.encv };
    if (S.gar) o.amen = { n: 'Aménager', p: [-1.2, 0.9, GZ + S.gar.h * 1.6 - 0.6], no: 1 };
    o.place = { n: 'Véhicule', no: 1 };
    if (S.own.banc) o.labo = { n: 'Labo', p: [4.4, 2.4, 0.8] };
    if (S.own.tourA) o.tour = { n: 'Tour', p: [-5, 2.5, 2.1] };
    if (S.own.fourA) o.four = { n: 'Four', p: [1.1, 1.9, -3.7] };
    o.essai = { n: 'Route', p: [3.7, 4, -4.3] };
    {
      const B = bays();
      if (B.length && RM && CK == 'garage') {
        const c = B.map((e) => RM.cen(e))
          .reduce((a, q) => a.add(q), V(0, 0, 0))
          .multiplyScalar(1 / B.length);
        o.mec = { n: 'Réparation', p: [c.x, 2.8, c.z], no: 1 };
        VIEW.mec = [V(c.x, 1, c.z), 0.5, 1.0, B.length > 1 ? 13 : 9.5];
      }
    }
    if (S.fac) o.hall = { n: 'Usine', p: [5.7, 3.9, -1.7], no: 1 };
    return o;
  };
  const HOMEOF = {
    usine: 'usine',
    poste: 'usine',
    toutes: 'usine',
    get amen() {
      return spot == 'remise' ? 'remise' : 'garage';
    },
    get place() {
      return spot == 'remise' ? 'remise' : 'garage';
    },
    bat: 'terrain',
    lot: 'terrain',
    salle: 'int',
    carnet: 'buro',
  };
  /* visite : le vrai lieu, vide, avec son panneau */
  let VRM = null,
    VZ = null;
  const visiting = () => spot == 'vrem' || spot == 'vter';
  function visDraw(dt) {
    if (spot == 'vter') return terDraw(dt);
    if (!VRM) {
      const q = Remise.LV[0];
      VRM = Remise.scene(q[2], q[3]);
      const p = World.panneau('À VENDRE');
      p.position.set(0.6, 0, -0.4);
      p.rotation.y = 0.55;
      VRM.scene.add(p);
      VRM.shade();
    }
    World.wx.mud.value = World.wx.wet.value = 0;
    World.SUN.u.wet.value = rainK();
    R.toneMappingExposure = VRM.look((state.F.value + state.W.value) / 2, night());
    FX.render(VRM.scene, cam, { rad: 1, ka: 1.25, sat: 1.12, kb: 0.34, th: 2, t: S.t, vg: 0.34 });
  }
  function visEnd() {
    if (TSK) {
      for (const g of TM1.values()) World.trash(g);
      TM1.clear();
      TSK = '';
    }
  }
  function goTo(id) {
    if (BG[id]) {
      if (spot != 'buro') move('buro', 1);
      return meuble(id);
    }
    if (id == 'terrain') return move(S.ter ? 'terrain' : 'vter');
    if (id == 'rem') return move(S.rem ? 'remise' : 'vrem');
    if (id == 'garage' || id == 'hall') return move(id == 'hall' ? 'usine' : 'garage');
    const h = HOMEOF[id] || 'garage';
    if (spot != h) move(h, 1);
    if (STA()[id]) openTab(id);
    if (id == 'amen' && spot == 'garage') garView();
  }
  function move(sp, q) {
    if ((sp == 'usine' && !S.fac) || (sp == 'remise' && !S.rem) || (sp == 'terrain' && !S.ter) || (sp == 'int' && !INT)) return;
    if (sp == spot) return openTab('');
    if (sp == 'vter') {
      const o = { rem: S.rem };
      terInit(o);
      VZ = o.ter;
      TR ??= Terrain.scene();
    }
    if (spot == 'vter' || sp == 'vter') visEnd();
    spot = sp;
    if (sp == 'usine' && !HL) hallInit();
    TP = TSL = null;
    cam.far = 420;
    cam.near = sp == 'terrain' || sp == 'vter' ? 1 : 0.1;
    cam.updateProjectionMatrix();
    if (sp == 'terrain') {
      if (S.site && !S.biz[S.site]) S.site = 'gar';
      relink(S);
      TR ??= Terrain.scene();
    }
    if (sp == 'remise' || sp == 'garage') {
      useCtx(sp);
      if (!RM) remInit();
      RQ.all = 1;
      MV = null;
    }
    const f = $('fade');
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
    Snd.fx('clunk');
    tab = '';
    applyQ(sp);
    openTab('');
    look(true);
    for (const k in tgt) state[k].value = tgt[k];
  }
  function tapHome(e) {
    if (visiting()) return;
    if (spot == 'buro') return tapBuro(e);
    if (spot == 'garage' && tapQueue(e)) return;
    if (spot == 'garage' && RM && tapRem(e)) return;
    ray.setFromCamera(ndc(e), cam);
    if (spot == 'usine') {
      const c = cellAt(e),
        o = c && Fac.at(S.fac, c[0], c[1]);
      if (o) {
        sel = o;
        tool = null;
        Snd.fx('tap');
        return openTab('usine');
      }
      const p = ray.ray.intersectPlane(ground, V(0, 0, 0)),
        q = STA().poste.p;
      if (p && Math.hypot(p.x - q[0], p.z - q[2]) < 2.6) openTab('poste');
      return;
    }
    const h = ray.intersectObject(G.scene, true).find((q) => q.object.visible && q.object.material?.opacity !== 0);
    if (!h) return;
    const hs = STA();
    let b = null,
      bd = 1.9;
    for (const k in hs) {
      const q = hs[k].p;
      if (h.point.y < 0.08 && k != 'vehicule') continue;
      const d = Math.hypot(h.point.x - q[0], h.point.z - q[2]) * (k == 'atelier' ? 0.75 : 1);
      if (d < bd) {
        bd = d;
        b = k;
      }
    }
    if (b) b == 'carnet' ? move('buro') : goTo(b);
  }
  const order = () => Object.keys(STA()).filter((k) => !['hall', 'amen', 'place', 'bat', 'lot', 'salle'].includes(k)),
    step = (d) => {
      if (spot == 'buro') {
        const L = Object.keys(BG).filter(bOk),
          i = L.indexOf(bgOf(SG.carnet));
        return meuble(L[(i + d + L.length) % L.length]);
      }
      const L = order().filter((k) => k != 'carnet'),
        i = L.indexOf(tab);
      openTab(L[(i + d + L.length) % L.length]);
    };
  function openTab(t) {
    if (t != 'labo') {
      PRV = 0;
      if (t != tab && !S.lab) PRD = '';
    } else if (tab != 'labo') PRV = +(S.lab?.k == 'metal' || S.lab?.k == 'compo');
    if (t != 'amen' && GVP && spot == 'garage') {
      Object.assign(OV.garage, GVP);
      GVP = null;
    }
    SHD = 1.2;
    tab = t;
    psel = null;
    pinSel = null;
    tool = null;
    if (t != 'usine') sel = null;
    if (t != 'place') MV = null;
    if (t != 'lot') TSL = null;
    TP = null;
    if (t == 'atelier' || t == 'vehicule') sub = 'regler';
    if (t) Snd.fx('tap');
    fix();
    if (spot != 'garage') for (const q in tgt) state[q].value = tgt[q];
    Snd.setPlace(spot == 'usine' ? 'usine' : 'garage');
    if (spot == 'garage') rebuild();
    draw();
    look();
    hots();
  }
  const goTab = openTab;
  /* étiquettes accrochées aux objets et aux pièces */
  const sv3 = V(0, 0, 0),
    scr = (p) => {
      sv3.copy(p).project(cam);
      return [((sv3.x + 1) / 2) * W, ((1 - sv3.y) / 2) * HH, sv3.z];
    };
  let HOT = [];
  const DP0 = { piston: 'p', crank: 'k', plug: 'b', sprocket: 'h' },
    DPE = { elec: 'p', crank: 'k', cover: 'b', sprocket: 'h' },
    DPT = { crank: 'p', carter: 'k', cover: 'b', sprocket: 'h' },
    dpe = (e) => (e == 3 ? DPT : e ? DPE : DP0);
  let DP = DP0;
  const VA = {
    deux: {
      style: [0.2, 1.62, 0.1],
      sculp: [-0.75, 1.75, 0],
      larg: [0.35, 0.95, 0.3],
      acc: [-1.5, 1.2, 0],
      ligne: [-0.35, 1.95, 0.1],
      pneus: [1.3, 0.1, 0],
      freins: [1.25, 0.6, 0.1],
      susp: [-1.1, 1, 0.25],
      chas: [0.55, 0.75, 0.2],
      caren: [1.2, 1.75, 0],
      avant: [1.05, 1.5, 0],
      jantes: [-1.25, 0.3, 0.15],
      peint: [0.2, 1.5, 0.25],
      tole: [-0.5, 1.1, 0.3],
      aero: [0.98, 1.35, 0.3],
    },
    auto: {
      style: [0.95, 0.95, 0.2],
      sculp: [-0.7, 1.4, 0],
      larg: [0.55, 0.9, 0.7],
      acc: [-1.75, 0.7, 0.3],
      toit: [0.1, 1.32, 0.35],
      aero: [-1.62, 1.1, 0],
      pneus: [1.35, 0.1, 0.75],
      freins: [-1.08, 0.3, 0.75],
      susp: [-1.08, 0.62, 0.6],
      chas: [0, 0.28, 0.6],
      trans: [-0.4, 0.3, 0],
      forme: [-0.2, 1.35, 0],
      ailes: [0.1, 0.75, 0.75],
      tole: [0.2, 0.6, 0.75],
      portes: [-0.2, 0.55, 0.75],
      arr: [-1.5, 0.85, 0],
      avant: [1.7, 0.62, 0.5],
      jantes: [1.12, 0.3, 0.8],
      peint: [0.95, 0.9, 0],
    },
  };
  function hots() {
    const L = [],
      g = goalAt();
    if (home()) {
      const hs = STA();
      for (const k in hs)
        if (!hs[k].no && (k != 'essai' || g == k))
          L.push({
            k,
            t: hs[k].n,
            c: 'tag' + (k == g || (hs[k].bu && g == 'carnet' && bgOf(buroGoal()) == k) ? ' go' : '') + (hs[k].al ? ' al' : ''),
            at: () => V(...hs[k].p),
            f: () => (k == 'carnet' ? move('buro') : goTo(k)),
          });
      if (spot == 'terrain' && S.ter) {
        for (const b of ZC().b)
          L.push({
            k: 'b',
            t:
              b.k == 'lieu'
                ? Plus.BIZ[b.site][0]
                : b.k == 'gar'
                  ? 'Garage'
                  : b.k == 'ent'
                    ? 'Entrepôt'
                    : !doneB(b)
                      ? 'Chantier ' + Math.round(((S.t - b.t0) / (b.t1 - b.t0)) * 100) + ' %'
                      : b.k == 'hall'
                        ? esc(S.facs[b.fi]?.nom || 'Atelier')
                        : Terrain.K[b.k].n,
            c: 'tag' + (b.k == 'hall' && doneB(b) && S.facs[b.fi]?.strike ? ' al' : ''),
            at: () => {
              const p = Terrain.pos(b.x + b.w / 2, b.y + b.h / 2);
              return V(p.x, 5, p.z);
            },
            f: () => {
              if (b.k == 'ent') return move('remise');
              if (b.k == 'lieu') return say(Terrain.SITE[b.site], 1);
              openTab('lot');
              TSL = b;
              draw();
            },
          });
      }
      if (spot == 'remise')
        for (const p of S.park) {
          const e = slotOf(p);
          if (e && S.rem?.e.includes(e) && (p.fs || p.frame.rep))
            L.push({
              k: 'v',
              t: p.fs?.of ? 'Offre ' + eur(p.fs.of.p) : p.fs ? eur(p.fs.px) : 'Client : ' + esc(p.frame.rep.who),
              c: 'tag' + (p.fs?.of ? ' go' : ''),
              at: () => {
                const c = RM?.cen(e);
                return c && V(c.x, big(p.frame.ty) ? 3 : 2.2, c.z);
              },
              f: () => showV(p),
            });
        }
      if (spot == 'garage' && RM && CK == 'garage')
        for (const e of bays())
          L.push({
            k: 'r',
            t: e.j ? e.m.n + ' ' + mNow(e) : e.m ? e.m.n + ', libre' : 'Embaucher',
            c: 'tag' + (e.j ? ' mini' : '') + (e.m ? '' : ' al'),
            at: () => {
              const c = RM.cen(e);
              return V(c.x, 2.9, c.z);
            },
            f: () => goTo('mec'),
          });
      if (spot == 'usine' && FLX) {
        const d = Fac.diag(S.fac);
        for (const e of S.fac.e)
          if (
            d.e === e ||
            e.why?.startsWith('Attend') ||
            e.why?.startsWith('Sans') ||
            e.why?.startsWith('Aucun') ||
            (e.why == 'Sortie bloquée' && Fac.stat(e).b > 0.4)
          )
            if (!Fac.EX(e.k))
              L.push({
                k: 'x',
                t:
                  d.e === e
                    ? 'Point limite'
                    : e.why.startsWith('Attend')
                      ? 'manque ' + Fac.NM[e.ms]
                      : e.why == 'Sortie bloquée'
                        ? 'sortie pleine'
                        : 'sans ouvrier',
                c: 'tag mini' + (d.e === e ? ' go' : ''),
                at: () => {
                  const m = FM.get(e);
                  return m && V(m.position.x, 2.4, m.position.z);
                },
                f: () => {
                  sel = e;
                  openTab('usine');
                  sel = e;
                  draw();
                },
              });
      } else if (spot == 'usine')
        for (const e of S.fac.e)
          if (!Fac.belt(e.k) && e.s < 0.4)
            L.push({
              k: 'm',
              t: 'À entretenir',
              c: 'dot w3',
              at: () => {
                const m = FM.get(e);
                return m && V(m.position.x, 1.9, m.position.z);
              },
              f: () => {
                sel = e;
                openTab('usine');
              },
            });
    } else if (psel);
    else if (design())
      for (const k in EP) {
        if (partOn(EP, k))
          L.push({
            k,
            t: EP[k][0],
            c: 'dot' + (S.eng && partKeys(EP, k).some((q) => !same(q, D0(), S.eng.set)) ? ' ch' : ''),
            at: () => {
              const p = be?.parts[k] || be?.parts[{ turbo: 'exhaust', elec: 'carter', box: 'carter', rad: 'exhaust' }[k]];
              return p && p.localToWorld(p.an.clone());
            },
            f: () => ACT.part(k),
          });
      }
    else if (tab == 'atelier' && dem() && S.eng)
      for (const k in DP)
        L.push({
          k,
          t: DP[k] == 'h' && S.ty != 'velo' ? 'Transmission' : PIN(DP[k], S.eng.set.en),
          c: 'dot w' + wl(S.eng.w[DP[k]]),
          at: () => be?.parts[k]?.localToWorld(be.parts[k].an.clone()),
          f: () => ACT.part(k),
        });
    else if (tab == 'vehicule' && bk && !busy() && S.frame) {
      const A = anch();
      for (const k in VP)
        if (partOn(VP, k) && A[k])
          L.push({
            k,
            t: VP[k][0],
            c: 'dot' + (S.eng && partKeys(VP, k).some((q) => !same(q, D0(), S.eng.set)) ? ' ch' : ''),
            at: () => bk && bk.localToWorld(V(...A[k])),
            f: () => ACT.part(k),
          });
    }
    const b = $('hots');
    b.innerHTML = L.map((h, i) => `<button class="${h.c}" data-i="${i}" aria-label="${h.t}">${h.c.startsWith('tag') ? h.t : ''}</button>`).join('');
    HOT = L.map((h, i) => ({ ...h, el: b.children[i] }));
    placeHots();
  }
  const wl = (w) => (w > 0.75 ? 3 : w > 0.45 ? 2 : w > 0.15 ? 1 : 0);
  $('hots').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      Snd.init();
      HOT[+b.dataset.i]?.f();
    }
  };
  function placeHots() {
    if (!HOT.length) return;
    const P2 = [],
      sd = side(),
      wx = W - (sd ? TH : 0),
      hy = HH - (sd ? 0 : TH);
    for (const h of HOT) {
      const p = h.at(),
        q = p && scr(p);
      if (!q || q[2] > 1 || q[0] < -20 || q[0] > wx + 20 || q[1] < 30 || q[1] > hy + 40) {
        h.el.style.visibility = 'hidden';
        continue;
      }
      const tag = h.c.startsWith('tag'),
        w = (h.w ||= h.el.offsetWidth || 70);
      let X = clamp(q[0], w / 2 + 6, wx - w / 2 - 6 - 0),
        Y = clamp(q[1], 104, hy - 22);
      if (tag)
        for (let n = 0; n < 8; n++) {
          const c = P2.find((o) => Math.abs(o[0] - X) < (o[2] + w) / 2 + 4 && Math.abs(o[1] - Y) < 38);
          if (!c) break;
          Y = c[1] - 39;
          if (Y < 104) Y = c[1] + 39;
        }
      P2.push([X, Y, w]);
      h.el.style.visibility = '';
      h.el.style.transform = `translate(${X - w / 2}px,${Y - (tag ? 34 : 22)}px)`;
    }
  }
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom(Math.exp(e.deltaY * 0.001), e.clientX, e.clientY);
      if (!free() && Q.d > BD * 1.7) openTab('');
    },
    { passive: false },
  );

  /* ---------- messages ---------- */
  /* un seul message à la fois, et tout reste lisible dans le journal du bureau */
  const MQ = [];
  let MC = null;
  function say(t, n, l = 4200) {
    (S.log ??= []).unshift({ t, h: Math.floor(hour()) });
    if (S.log.length > 40) S.log.length = 40;
    if (MQ.some((q) => q.t == t)) return;
    MQ.push({ t, n, l: Math.min(l, 4600) });
    while (MQ.length > 3)
      MQ.splice(
        Math.max(
          0,
          MQ.findIndex((q) => q.n),
        ),
        1,
      );
    if (!MC) msgNext();
    else if (!n) {
      clearTimeout(MC.h);
      MC.h = setTimeout(msgNext, 900);
    }
  }
  function msgNext() {
    if (MC) {
      clearTimeout(MC.h);
      MC.d.remove();
      MC = null;
    }
    const q = MQ.shift();
    if (!q) return;
    const d = document.createElement('button');
    d.textContent = q.t;
    if (q.n) d.className = 'n';
    d.onclick = msgNext;
    $('msg').replaceChildren(d);
    MC = { d, h: setTimeout(msgNext, MQ.length ? Math.min(2400, q.l) : q.l) };
  }
  const eur = (n) => Math.round(n).toLocaleString('fr-FR') + '\u00a0€',
    km = (n) => (n < 10 ? num(n, 1) : Math.round(n).toLocaleString('fr-FR')) + ' km',
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const ver = () => S.book.find((b) => b.id == S.eng?.id),
    note = (t) => {
      const b = ver();
      if (b && !b.notes.includes(t)) b.notes.push(t);
    },
    D0 = () => S.draft[S.ty],
    pay = (n) => {
      S.money -= n;
      popMoney(n);
    };

  /* ---------- post-it : enregistrer un moteur ---------- */
  const wallPins = () => S.pins.filter((p) => p.ty == S.ty),
    pinMax = () => (S.own.classeur ? 99 : 7);
  const pinLines = (p) => [
    SET.c.u(p.set.c) + '  ' + Math.round(p.set.r) + ' tr',
    2 + p.set.f + ' ail.  ' + num(p.set.g, 1) + ':1',
    ...(p.ty != 'velo' ? [Math.round(p.set.cc) + ' cm³  ' + p.set.n + ' vit.'] : []),
    p.note || '',
  ];
  const showPins = () => G.setPins(wallPins().map((p) => ({ n: p.n, l: pinLines(p) })));
  function pinIt(b) {
    if (S.pins.length >= pinMax()) return say('Plus de place au mur. Décolle un post-it, ou achète le classeur.', 1);
    const id = Date.now() + '' + ((Math.random() * 99) | 0);
    S.pins.push({
      id,
      ty: b.ty,
      v: b.id,
      n: 'V' + b.id,
      set: Sim.full(b.ty, b.set),
      note: b.notes?.length ? b.notes[b.notes.length - 1].replace(/^[^:]*: /, '').slice(0, 26) : '',
    });
    S.done.pin = 1;
    pinSel = null;
    Snd.fx('paper');
    if (tab == 'atelier') sub = 'pins';
    showPins();
    save();
    draw();
    look();
    say("Post-it collé derrière l'établi.", 1);
  }

  /* ---------- recherche : on apprend en roulant, en cassant, en ouvrant ---------- */
  const SVM = 1000; /* au-delà, plus rien n'entre tant que tu ne dépenses pas ; seuls les défis passent (d) */
  const know = (n, d) => {
    const v = S.sv + n;
    S.sv = Math.round((d || S.libre ? v : Math.max(S.sv, Math.min(SVM, v))) * 10) / 10;
    if (S.sv < SVM * 0.9) S.svp = 0;
    else if (S.sv >= SVM && !S.svp && !S.libre) {
      S.svp = 1;
      say('Ton carnet est plein : ' + num(SVM / 1000, 0) + '\u00a0000 de savoir. Lance une recherche, sinon le reste est perdu.', 0, 8000);
    }
  };
  /* la recherche en cours suit les bureaux : la part déjà faite reste faite, le reste avance à la vitesse du moment */
  const chr9 = (t) => {
    t = Math.max(0, Math.ceil(t));
    return ((t / 60) | 0) + ':' + String(t % 60).padStart(2, '0');
  };
  /* la recherche en cours avance à l'écran toute seule, partout où elle est affichée : on écrit juste la barre et le chrono, sans refaire la page */
  function rdVu() {
    if (!S.rch.length) return;
    rdTick();
    const L = $('pan').querySelectorAll('[data-rd]');
    for (const e of L) {
      const q = rEn(e.dataset.rd);
      if (!q) continue;
      const c = chr9(q.end - S.t),
        w = Math.min(100, 100 - ((q.end - S.t) / q.dur) * 100).toFixed(1) + '%';
      if (e.classList.contains('rdt')) {
        if (e.textContent != c) e.textContent = c;
      } else if (e.classList.contains('rdb')) {
        if (e.style.width != w) e.style.width = w;
      } else e.style.setProperty('--av', w);
    }
  }
  function rdTick() {
    for (const q of S.rch) {
      const n = rTime(q.id);
      if (Math.abs(n - q.dur) < 0.01) continue;
      q.end = S.t + (Math.max(0, q.end - S.t) * n) / q.dur;
      q.dur = n;
    }
  }
  /* toi, tu suis une recherche. Chaque bureau d'études en suit une de plus, et deux à partir de quatre ingénieurs */
  const rPl = () => 1 + findB('bur').reduce((a, b) => a + (OPT(b).eng > 0 ? 1 : 0) + (OPT(b).eng > 3 ? 1 : 0), 0),
    rEn = (id) => S.rch.find((q) => q.id == id);
  /* le savoir vient surtout de ce que tu n'as jamais essayé : une pièce neuve, ou un réglage dans un coin inconnu */
  const nouveau = (e) => {
      const V = (S.nou ??= {}),
        ty = Sim.BT(e.ty),
        C = new Set(Object.values(EP).flatMap((q) => q[1]));
      for (const k of ['cr', 'z', 'sp', 'am', 'lw', 'mg', 'mf', 'mc', 'fa', 'fb', 'tp', 'tr', 'd']) C.add(k);
      let n = 0,
        L = [];
      for (const k of C) {
        const v = e.set[k];
        if (typeof v != 'number') continue;
        const R9 = Sim.range(e.ty, k),
          q = Sim.MOD[k] || !R9 || R9[1] - R9[0] < 6 ? Math.round(v) : Math.min(4, Math.floor(((v - R9[0]) / (R9[1] - R9[0])) * 5)),
          id = ty + k + q;
        if (V[id]) continue;
        V[id] = 1;
        if (S.nou0?.[ty]) {
          n += Sim.MOD[k] ? 6 : 4;
          L.push(SET[k]?.n);
        }
      }
      if (!S.nou0?.[ty]) {
        (S.nou0 ??= {})[ty] = 1;
        return 10;
      }
      n = Math.min(36, n);
      if (n && L[0])
        setTimeout(
          () =>
            say(
              'Du jamais essayé : ' + L.filter(Boolean).slice(0, 2).join(', ').toLowerCase() + (L.length > 2 ? '…' : '') + '. +' + n + ' de savoir.',
              1,
              5000,
            ),
          2500,
        );
      return n;
    },
    /* vendre la même machine dix fois n'apprend plus grand-chose */
    nouvV = (ty, e) => {
      const h = ty + ['cc', 'c', 'r', 'f', 'g', 'n', 'ke', 'en', 'sp', 'kk', 'cr'].map((k) => Math.round((e.set[k] || 0) * 2)).join('.'),
        V = (S.nvd ??= []),
        n = V.filter((q) => q == h).length;
      V.unshift(h);
      if (V.length > 24) V.length = 24;
      return n ? (n > 2 ? 0.35 : 0.6) : 1.5;
    };
  const rTime = (id) => Plus.TREE[id][3] * (S.tech.deux2 ? 0.66 : 1) * burK(Plus.TREE[id][0]),
    rOk = (id) => !S.tech[id] && Plus.TREE[id][4].every((k) => S.tech[k]) && S.stage >= Plus.TREE[id][5] && Plus.vuT(id, S);
  function research(id) {
    const q = Plus.TREE[id];
    if (rEn(id) || S.rch.length >= rPl() || !rOk(id) || S.sv < q[2]) return;
    S.sv -= q[2];
    S.rch.push({ id, end: S.t, dur: 1 });
    const n9 = rEn(id);
    n9.dur = rTime(id);
    n9.end = S.t + n9.dur;
    Snd.fx('paper');
    save();
    draw();
  }
  let PST9 = 0;
  const pisteTick = (dt) => {
    if ((PST9 -= dt) > 0) return;
    PST9 = 2;
    for (const k in Plus.TREE) {
      const q = Plus.TREE[k][7];
      if (!q || Plus.vuT(k, S)) continue;
      let ok = 0;
      try {
        ok = q[1](S);
      } catch {}
      if (ok) {
        (S.piste ??= {})[k] = 1;
        Snd.fx('paper');
        say('Une piste au tableau noir : ' + Plus.TREE[k][1].toLowerCase() + '.', 0, 7000);
        save();
        if (tab == 'carnet') draw();
        return;
      }
    }
  };
  function rdEnd(id) {
    const q = Plus.TREE[id];
    S.rch = S.rch.filter((x) => x.id != id);
    S.tech[id] = 1;
    Snd.fx('done');
    if (q[0] == 'usi') {
      techSync();
      for (const g of FM.values()) World.trash(g);
      HL = null;
      FM.clear();
    }
    say(
      'Mis au point : ' + q[1].toLowerCase() + '. ' + (q[0] == 'usi' ? "Disponible à l'usine." : q[0] == 'ate' ? '' : 'À régler sur la pièce.'),
      0,
      8000,
    );
    fsync();
    if (id == 'vite' && S.fac) S.fac.fast = 1;
    save();
    draw();
  }
  function lesson() {
    const e = S.eng;
    if (!e || e.km < 0.5) return;
    let n = 0;
    for (const k in PIECE) {
      if (k == 'h' && S.ty == 'velo' && 0) continue;
      const t = S.ty + k + read(k);
      if (!S.seen[t] && e.w[k] > 0.1) {
        S.seen[t] = 1;
        n += 4;
      }
    }
    if (n) {
      know(n);
      say('Tu apprends en lisant les pièces : +' + n + ' de savoir.', 1, 4000);
    }
  }
  const techSync = () => {
    for (const k of ['maint', 'opti', 'moul', 'recy', 'batt', 'pneum']) World.TK[k] = tec(k) ? 1 : 0;
  };
  const soleil = () => {
      const k = (1 - nightT()) * (1 - (S.wx?.r || 0) * 0.85);
      return World.TK.batt ? 0.5 + k * 0.38 : k;
    },
    solU = (b) => 2.5 * b.w * b.h,
    solaire = () => findB('sol').reduce((a, b) => a + solU(b), 0) * soleil(),
    reseau = () => Fac.reseau(S.facs || [], solaire());
  const fsync = () => {
    techSync();
    for (const F of S.facs || []) {
      {
        const z = siteOf(F),
          dm = findB('dep')[0],
          M1 = {};
        for (const k of Object.keys(Fac.MAT))
          M1[k] =
            (dm && OPT(dm).mat ? (OPT(dm).mat == k ? 0.7 : 1.04) : dm ? 0.95 : 1) *
            (z == 'gare' ? 0.75 : 1) *
            (z == 'casse' && k == 'acier' ? 0.6 : 1) *
            (z == 'ferme' && (k == 'caou' || k == 'fibre' || k == 'latex') ? 0.6 : 1) *
            (z == 'carriere' && (k == 'fer' || k == 'char' || k == 'bau') ? 0.34 : 1);
        F.mm = M1;
      }
      F.mk = (S.biz.gare ? 0.82 : 1) * (tec('recy') ? 0.9 : 1);
      F.night = nightT();
      F.mo = moraleK();
      F.dlv = hasB('dep') ? 0.5 : 1;
      F.ore = S.biz.carriere ? 1 : 0;
      F.xp = (S.biz.moulin ? 6 : 0) + findB('cen').reduce((a, b) => a + cenE(b), 0) + (siteOf(F) == 'moulin' ? 10 : 0);
      F.wg = 1;
      F.lr = (hasB('cit') ? 1.6 : 1) * (siteOf(F) == 'refuge' ? 2 : 1);
      F.cap = tec('dia') ? 3 : 1;
      F.fast = S.tech.vite || S.libre ? 1 : 0;
      F.tk = World.TK;
      F.sun = soleil();
    }
  };
  function buyBiz(k) {
    const q = Plus.BIZ[k];
    if (S.biz[k] || !S.vis[k] || S.money < q[1]) return;
    pay(q[1]);
    S.biz[k] = 1;
    S.rep += 3;
    Snd.fx('done');
    fsync();
    press('Nouveau propriétaire : ' + q[0].toLowerCase(), q[2]);
    say(q[0] + ' est à toi.', 0, 6000);
    save();
    draw();
  }

  /* ---------- défis : à faire dans l'ordre que tu veux ---------- */
  const recK = (t, v) => () => [Math.min(v, Math.round(S.rec[t] || 0)), v],
    cnt = (f, n) => () => [Math.min(n, f()), n],
    stN = (k) => () => S.st[k] || 0,
    own = (o) => Object.keys(o || {}).length,
    dv = (t) => S.ch[t]?.div || 0;
  const DEF = [
    ['ter0', 'Achète le terrain derrière le garage', 15, cnt(() => (S.ter ? 1 : 0), 1), 'achats'],
    ['at0', 'Construis ton premier atelier', 25, cnt(() => S.facs?.length || 0, 1), 'terrain'],
    ['se0', 'Vends 10 véhicules de série', 25, cnt(() => (S.facs || []).reduce((a, F) => a + F.n, 0), 10), 'hall'],
    ['ex1', 'Exporte 50 véhicules', 80, cnt(stN('expo'), 50), 'carnet'],
    ['pr3', 'Réussis trois grands projets', 90, cnt(() => Object.keys(S.prj?.ok || {}).length, 3), 'carnet'],
    ['pr10', 'Réussis les dix grands projets', 300, cnt(() => Object.keys(S.prj?.ok || {}).length, 10), 'carnet'],
    [
      'n1',
      "Prends la moitié d'un marché",
      120,
      cnt(() => (S.facs?.length ? Math.round(Math.max(...TY.map((t) => (prods(t).length ? share(t)[0] : 0))) * 100) : 0), 50),
      'carnet',
    ],
    [
      'lot3',
      'Construis sur trois terrains différents',
      100,
      cnt(() => ZALL().filter((z) => z.b.some((b) => b.k == 'hall' && doneB(b))).length, 3),
      'terrain',
    ],
    ['por', 'Fais porter 500 pièces à tes ouvriers', 25, cnt(() => (S.facs || []).reduce((a, F) => a + (F.trips || 0), 0), 500), 'hall'],
    ['bat1', 'Construis un deuxième atelier', 50, cnt(() => S.facs?.length || 0, 2), 'terrain'],
    ['terr', 'Possède quatre parcelles', 80, cnt(() => S.ter?.p.length || 0, 4), 'terrain'],
    ['cli5', 'Rends cinq clients fidèles', 60, cnt(() => Object.values(S.ppl || {}).filter((p) => p.m > 2).length, 5), 'clients'],
    [
      'tout',
      'Construis chaque sorte de bâtiment',
      200,
      cnt(() => (S.ter ? new Set(S.ter.b.filter((b) => Terrain.K[b.k] && doneB(b)).map((b) => b.k)).size : 0), 9),
      'terrain',
    ],
    ['rem', "Achète l'entrepôt", 20, cnt(() => (S.rem ? 1 : 0), 1), 'achats'],
    ['re1', 'Répare 3 véhicules de clients', 15, cnt(stN('repa'), 3), 'clients'],
    ['oc1', "Revends une occasion plus cher que tu ne l'as payée", 20, cnt(stN('plus'), 1), 'clients'],
    ['re2', 'Répare 20 véhicules de clients', 45, cnt(stN('repa'), 20), 'clients'],
    ['col', "Range 8 véhicules à toi dans l'entrepôt", 40, cnt(() => S.park.filter((p) => slotOf(p) && !p.frame.rep).length, 8), 'achats'],
    ['st2', "Ouvre l'atelier de mobylettes", 15, cnt(() => S.stage, 2), 'achats'],
    ['v1', 'Dépasse 60 km/h à vélo', 12, recK('velo', 60), 'essai'],
    ['ok1', 'Contente 3 clients', 15, cnt(stN('ok'), 3), 'clients'],
    ['t1', 'Mets au point 3 techniques', 10, cnt(() => own(S.tech), 3), 'carnet'],
    ['br', 'Casse une fois chaque pièce, pour voir', 40, cnt(() => own(S.brk), 5), 'atelier'],
    ['pl', 'Visite les huit lieux de la vallée', 20, cnt(() => own(S.vis), 8), 'essai'],
    ['li1', 'Fais 5 livraisons', 15, cnt(stN('liv'), 5), 'essai'],
    ['ur', 'Réussis 3 courses contre la montre', 25, cnt(stN('urg'), 3), 'essai'],
    ['pa', 'Conduis 3 passagers sans les secouer', 25, cnt(stN('pas'), 3), 'essai'],
    ['w1', 'Trouve une épave cachée', 20, cnt(() => own(S.wrk), 1), 'essai'],
    ['v2', 'Dépasse 95 km/h en mobylette', 20, recK('mob', 95), 'essai'],
    ['c1', 'Gagne 3 courses', 20, cnt(() => cupsN(), 3), 'essai'],
    ['ch1', 'Sois champion en division Amateur', 45, cnt(() => Math.max(...TY.map(dv)), 1), 'essai'],
    ['2t', 'Vends un deux temps qui tient 300 km', 30, cnt(stN('deuxt'), 1), 'clients'],
    ['st3', "Ouvre l'atelier moto", 20, cnt(() => S.stage, 3), 'achats'],
    ['se1', 'Produis 50 véhicules en série', 25, cnt(() => S.fac?.n || 0, 50), 'hall'],
    ['ne', 'Gagne une course sous la neige', 35, cnt(stN('neige'), 1), 'essai'],
    ['nu', 'Livre de nuit, sous la pluie', 25, cnt(stN('nuit'), 1), 'essai'],
    ['v3', 'Dépasse 160 km/h à moto', 30, recK('moto', 160), 'essai'],
    ['bz1', 'Achète un premier terrain', 20, cnt(() => own(S.biz), 1), 'essai'],
    ['ct1', 'Remplis un grand contrat', 25, cnt(() => S.ctr?.n || 0, 1), 'hall'],
    ['lo', 'Un véhicule vendu qui fait 1 500 km', 30, cnt(stN('long'), 1), 'clients'],
    ['ok2', 'Contente 25 clients', 40, cnt(stN('ok'), 25), 'clients'],
    ['t2', 'Mets au point 14 techniques', 40, cnt(() => own(S.tech), 14), 'carnet'],
    ['st4', "Ouvre l'atelier automobile", 30, cnt(() => S.stage, 4), 'achats'],
    [
      'bas',
      'Dessine une voiture de moins de 1,15 m',
      20,
      cnt(() => (Sim.car(S.eng?.ty) && Math.max(...(S.eng.set.p || [9])) < 1.15 ? 1 : 0), 1),
      'vehicule',
    ],
    ['eco', 'Vends une voiture sous 3,5 L aux 100', 35, cnt(() => (S.st.eco && S.st.eco < 3.5 ? 1 : 0), 1), 'clients'],
    ['v4', 'Dépasse 180 km/h en voiture', 45, recK('auto', 180), 'essai'],
    ['pg', 'Gagne avec ta propre voiture', 30, cnt(() => S.wins.auto || 0, 1), 'essai'],
    ['w2', 'Retrouve les dix épaves', 80, cnt(() => own(S.wrk), 10), 'essai'],
    ['va', 'Toute la vallée en une sortie, sans panne', 40, cnt(() => (S.done.vallee ? 1 : 0), 1), 'essai'],
    ['se2', 'Produis 500 véhicules', 60, cnt(() => (S.facs || []).reduce((a, F) => a + F.n, 0), 500), 'hall'],
    ['ca', 'Atteins 10 ventes par minute', 60, cnt(() => S.st.cad || 0, 10), 'hall'],
    ['bz2', 'Possède toute la vallée', 90, cnt(() => own(S.biz), 7), 'essai'],
    ['ct2', 'Remplis 10 grands contrats', 70, cnt(() => S.ctr?.n || 0, 10), 'hall'],
    ['ch3', 'Atteins la division Élite', 90, cnt(() => Math.max(...TY.map(dv)), 3), 'essai'],
    ['ch4', 'Élite dans les quatre catégories', 200, cnt(() => TY.filter((t) => dv(t) > 2).length, 4), 'essai'],
    ['t3', 'Mets au point 30 techniques', 60, cnt(() => own(S.tech), 30), 'carnet'],
    ['t5', 'Trouve cinq pistes cachées', 50, cnt(() => own(S.piste), 5), 'carnet'],
    ['t9', 'Mets tout au point', 0, cnt(() => own(S.tech), Object.keys(Plus.TREE).length), 'carnet'],
    ['ok3', 'Contente 100 clients', 120, cnt(stN('ok'), 100), 'clients'],
    ['mi', 'Mets un million de côté', 0, cnt(() => Math.round(S.money), 1e6), 'hall'],
    ['nhy', 'Livre un véhicule hybride à un client', 25, cnt(() => S.st.nv?.hy || 0, 1), 'atelier'],
    ['nel', 'Livre trois véhicules électriques', 30, cnt(() => S.st.nv?.el || 0, 3), 'atelier'],
    ['nva', 'Livre un véhicule à vapeur', 25, cnt(() => S.st.nv?.va || 0, 1), 'atelier'],
    ['ntu', 'Livre un véhicule à turbine', 45, cnt(() => S.st.nv?.tu || 0, 1), 'atelier'],
    ['nse', 'Vends en série quatre sortes de moteurs', 90, cnt(() => Object.keys(S.st.ns || {}).length, 4), 'hall'],
    ['nct', 'Remplis cinq grands contrats', 80, cnt(() => S.ctr?.n || 0, 5), 'clients'],
  ].filter(Boolean);
  const track = () =>
    DEF.find((d) => d[0] == S.trk && !S.def[d[0]]) ||
    (S.stage > 1 && ['ter0', 'at0', 'se0'].map((k) => DEF.find((d) => d[0] == k)).find((d) => !S.def[d[0]])) ||
    DEF.find(
      (d) =>
        !S.def[d[0]] &&
        ![
          'ter0',
          'at0',
          'se0',
          'ex1',
          'pr3',
          'pr10',
          'n1',
          'lot3',
          'por',
          'bat1',
          'terr',
          'cli5',
          'tout',
          'rem',
          're1',
          'oc1',
          're2',
          'col',
        ].includes(d[0]),
    ) ||
    DEF.find((d) => !S.def[d[0]]);
  function defs() {
    if (S.libre) return;
    for (const d of DEF)
      if (!S.def[d[0]]) {
        const [a, b] = d[3]();
        if (a >= b) {
          S.def[d[0]] = 1;
          know(d[2], 1);
          if (S.trk == d[0]) S.trk = null;
          Snd.fx('done');
          say('Défi réussi : ' + d[1].toLowerCase() + '. +' + d[2] + ' de savoir.', 0, 7000);
          save();
          if (mode == 'garage') draw();
          return;
        }
      }
  }

  /* ---------- fabrication ---------- */
  const same = (k, a, b) =>
      k == 'atl'
        ? atP(a) === atP(b)
        : k == 'rez'
          ? Math.abs((a.rez ?? a.re ?? 40) - (b.rez ?? b.re ?? 40)) < 0.001
          : Math.abs((a[k] ?? 0) - (b[k] ?? 0)) < 0.001 &&
            (!Sim.MATN[k] || Sim.MATN[k].every((q) => q == 'd' || Math.abs((a[q] ?? 0) - (b[q] ?? 0)) < 0.06)),
    bodySame = (a, b) => !a.p || !b.p || a.p.every((y, i) => Math.abs(y - b.p[i]) < 0.004);
  const changed = () => {
    const d = D0(),
      k = allKeys(S.ty);
    if (!S.eng) return Sim.car(S.ty) ? [...k, 'p'] : k;
    const c = k.filter((q) => !same(q, d, S.eng.set));
    if (!bodySame(d, S.eng.set)) c.push('p');
    return c;
  };
  const TURN = 'r ml jp g n e'.split(' '),
    CAST = 'cc cy c f mi mb'.split(' '),
    own1 = (k) => (TURN.includes(k) ? S.own.tourA : CAST.includes(k) ? S.own.fourA : 0);
  const cher = (k, d) => (k == 'zm' ? [0, 0, 0, 40, 72][d.zm | 0] : Sim.MOD[k]?.[d[k] | 0]?.[5] || 0),
    cherT = (d) => MK.reduce((a, k) => a + cher(k, d), 0) + cher('zm', d);
  /* premier exemplaire : un prix d'ensemble, plus les options chères ; ensuite, seulement ce qui change */
  const BASE = Sim.TT({ velo: 52, mob: 190, moto: 620, auto: 3000 }, 'p');
  const cost = () => {
    if (!S.eng) {
      const d = Sim.full(S.ty, D0());
      return Math.round(
        BASE[S.ty] *
          (S.own.tourA ? 0.88 : 1) *
          (S.own.fourA ? 0.88 : 1) *
          (1 + gros9(S.ty, d) * 0.45 + (d.cy - 1) * 0.12 + d.tu * 0.25 + (d.hy || 0) * 0.07 + (d.mt == 2 ? 0.08 : 0) + (d.mc == 2 ? 0.15 : 0)) +
          (cherT(d) + Sim.prixE(d)) * CM[S.ty] +
          atCher(d) * CM[S.ty],
      );
    }
    return cost1();
  };
  const cost1 = () =>
    Math.round(
      (S.eng && ATL(S.ty) ? Math.max(0, atCher(D0()) - atCher(S.eng.set)) * CM[S.ty] : 0) +
        (changed().some((k) => ['cc', 'cy', 'dt'].includes(k)) ? BASE[S.ty] * 0.3 * gros9(S.ty, D0()) * (own1('cc') ? 0.66 : 1) : 0) +
        changed().reduce((s, k) => s + (k == 'p' ? 16 : SET[k].cost + cher(k, D0())) * (own1(k) ? 0.66 : 1), 0) * CM[S.ty] +
        Math.max(
          0,
          S.eng && ['en', 'eb', 'be', 'pe', 'em', 'ca', 'hy', 'hj', 'hb'].some((k) => !same(k, D0(), S.eng.set))
            ? Sim.prixE(D0()) - Sim.prixE({ ...S.eng.set, en: S.eng.set.en | 0 }) * 0.5
            : 0,
        ) *
          CM[S.ty],
    );
  function build() {
    const ch = changed(),
      pr = cost(),
      ty = S.ty;
    if (!ch.length || S.money < pr || !S.frame) return;
    const b9 = atBad();
    if (b9) return say(b9 + ' Regarde dans « Mécanique ».', 0, 6000);
    pay(pr);
    const tol = S.own.mesure ? 0.25 : 1,
      d = Sim.full(ty, D0()),
      real = S.eng ? Sim.full(ty, S.eng.real) : Sim.full(ty, d),
      w = S.eng ? S.eng.w : Sim.fresh(),
      er = { c: 0.45, r: 260, g: 0.024 * d.g, jp: 0.008 },
      prec = (k) => (TURN.includes(k) && S.own.tourA ? 1 - 0.7 * S.mach.tour : CAST.includes(k) && S.own.fourA ? 1 - 0.7 * S.mach.four : 1);
    if (ATL(ty)) {
      d.atl = D0().atl = Crea.ecrire(ty, Crea.lire(ty, d.atl).p, World.bloc9(d));
      real.atl = d.atl;
    }
    for (const k of ch)
      if (k != 'p' && k != 'atl') {
        const [a, b] = Sim.range(ty, k);
        real[k] = clamp(d[k] + rand(-1, 1) * (er[k] || 0) * tol * prec(k), a, b + (k == 'r' ? 300 : 0));
      }
    if (d.p) real.p = [...d.p];
    real.d = d.d;
    if (ch.some((k) => TURN.includes(k))) S.mach.tour = Math.max(0.2, S.mach.tour - 0.035);
    if (ch.some((k) => CAST.includes(k))) S.mach.four = Math.max(0.2, S.mach.four - 0.035);
    for (const k of ch) for (const q of Sim.MATN[k] || []) real[q] = d[q];
    const rs = {
      e1: 'k',
      e2: 'k',
      e3: 'b',
      e4: 'p',
      e5: 'k',
      e6: 'k',
      e7: 'b',
      p1: 'p',
      p2: 'b',
      p5: 'p',
      p6: 'p',
      t1: 'p',
      t2: 'p',
      t3: 'p',
      t4: 'b',
      t6: 'k',
      v1: 'b',
      v2: 'p',
      v3: 'k',
      v6: 'p',
      a2: 'p',
      a3: 'k',
      a4: 'b',
      a6: 'b',
      a8: 'k',
      um: 'p',
      ut: 'k',
      uv: 'k',
      uf: 'p',
      vz: 'p',
      vy: 'b',
      ua: 'k',
      uh: 'b',
      hm: 'h',
      em: 'k',
      pe: 'k',
      ew: 'k',
      ea: 'k',
      ec: 'k',
      eo: 'b',
      ez: 'h',
      kg: 'h',
      ey: 'p',
      eb: 'p',
      be: 'p',
      es: 's',
      vq: 'k',
      dt: 'p',
      bi: 'k',
      cf: 'k',
      ca: 'b',
      tr: 't',
      ds: 'h',
      ro: 'p',
      wn: 'p',
      cy: 'k',
      tu: 'k',
      mt: 's',
      lg: 's',
      r: 'k',
      ml: 'k',
      mi: 'p',
      mg: 't',
      g: 'h',
      n: 'h',
      e: 'h',
      f: 'p',
      cc: 'p',
      si: 'p',
      c: 'b',
      d: 't',
      su: 't',
      nc: 't',
      lw: 't',
      jp: 'p',
      mb: 'p',
      p: 's',
      th: 's',
      mf: 's',
      ep: 's',
      mc: 's',
      re: 's',
      rez: 's',
    };
    for (const k of ch) if (rs[k]) w[rs[k]] = 0;
    if (ch.includes('cc')) w.k = 0;
    if (ch.includes('en')) {
      w.p = w.k = w.b = w.h = 0;
    }
    if (ch.some((k) => ELK.includes(k)) || ch.includes('en')) for (const k of Sim.THK) real[k] = d[k];
    const parts = ORDER.filter((p) =>
        d.en
          ? ['carter', 'crank', 'cover', 'sprocket', 'elec'].includes(p) || (p == 'rad' && d.ro)
          : (p != 'box' || d.n > 1) && (p != 'turbo' || d.tu > 0) && (p != 'elec' || d.hy > 0) && (p != 'rad' || d.ro),
      ),
      todo = S.eng ? parts.filter((p) => ch.some((k) => NEED[k]?.includes(p))) : parts;
    S.n++;
    S.eng = {
      ty,
      id: S.n,
      set: Sim.full(ty, d),
      real,
      w,
      km: S.eng ? S.eng.km : 0,
      todo,
      c: {},
      ...(S.eng?.end9 || S.eng?.endA ? { endA: S.eng.end9 ? { ...S.eng.end9, tr: 0 } : S.eng.endA } : {}),
      ...(S.eng?.mes || S.eng?.mesA ? { mesA: S.eng.mes || S.eng.mesA } : {}),
    };
    S.book.unshift({ ty, id: S.n, set: Sim.full(ty, d), km: 0, notes: [] });
    if (S.book.length > 60) S.book.length = 60;
    sub = 'regler';
    psel = null;
    know(1);
    Snd.fx('forge');
    if (S.tech.appr || S.libre) {
      S.eng.todo = [];
      S.done.monte = 1;
    }
    if (S.eng.todo.length && tab != 'atelier') tab = 'atelier';
    rebuild();
    look();
    save();
    draw();
    if (!S.eng.todo.length) say('V' + S.n + ' prête, sans toucher au moteur.', 1);
  }
  function mount(k) {
    SHD = 1.4;
    const e = S.eng;
    if (!e?.todo.includes(k)) return;
    e.todo = e.todo.filter((x) => x != k);
    Snd.fx('mount');
    if (!e.todo.length) {
      S.done.monte = 1;
      setTimeout(() => {
        Snd.fx('done');
        rebuild();
        look();
        draw();
        say('V' + e.id + " montée. On ne sait encore rien d'elle.", 1);
      }, 750);
    }
    draw();
    save();
  }
  function setType(t) {
    if (t == S.ty) return;
    if (S.prest || S.lab) return say('Attends le retour du véhicule.', 1);
    if (S.eng?.todo.length) return say("Finis d'abord le montage.", 1);
    if (S.frame && full(S.ty)) return;
    stow();
    S.ty = t;
    psel = null;
    pinSel = null;
    showPins();
    rebuild();
    look();
    save();
    draw();
  }
  const worth = (p) => {
    const e = p.eng;
    const b = Sim.tt({ velo: 45, mob: 130, moto: 420, auto: 1900 }, p.frame.ty, 'p') * (p.frame.ep ? (S.biz.casse ? 1.6 : 1) : 1);
    if (p.frame.an) return Math.round(ancV(p.frame.ty) * (0.42 + ancK(p) * 0.34) * (1 - 0.3 * dmg(p.frame)) * 0.72);
    if (!e || e.todo.length) return Math.round(b * 0.7);
    const w = Object.values(e.w).reduce((a, x) => a + x, 0) / 6;
    return Math.round(
      (b +
        Sim.tt({ velo: 85, mob: 300, moto: 980, auto: 4600 }, e.ty, 'p') * quality({ ty: e.ty, set: e.set }).v +
        Sim.prixE(e.set) * CM[e.ty] * 0.6 * (1 - e.w.p)) *
        (1 - w * 0.7) *
        (Sim.broken(e.w) ? 0.4 : 1) *
        ((p.frame.mud || 0) > 0.4 ? 0.94 : 1) *
        (1 - 0.3 * dmg(p.frame)) *
        (p.frame.an ? ancK(p) : 1) *
        0.72,
    );
  };
  function flog(i) {
    const p = i < 0 ? { frame: S.frame, eng: S.eng } : S.park[i];
    if (!p?.frame || p.frame.rep || p.out || S.prest || S.lab) return;
    const w = worth(p);
    pay(-w);
    Snd.fx('coin');
    if (i < 0) {
      S.frame = S.eng = null;
    } else {
      S.park.splice(i, 1);
      stock();
      if (tab == 'place') tab = '';
    }
    say('Vendu au marchand : ' + eur(w) + '.', 1);
    rebuild();
    save();
    draw();
  }
  function unpark(i) {
    if (mPris(S.park[i])) return say(mPris(S.park[i]) + ' travaille dessus.', 1);
    if (S.park[i] && !tient(S.park[i].frame.ty)) return say(tropG(S.park[i].frame.ty), 0, 6000);
    if (S.park[i]?.out) return say('Il est sorti.', 1);
    if (!ouvert(S.park[i].frame.ty)) return say("Il te faut d'abord l'atelier pour ce genre de véhicule.", 1);
    if (S.prest || S.lab || S.eng?.todo.length) return;
    const p = S.park[i],
      o9 = RV.get(p),
      f9 = o9 && spot == 'garage' ? o9.g.position.clone() : null;
    delete p.fs;
    stow();
    fetch1(p);
    BKF = f9 || 'route';
    SP0 = null;
    if (spot != 'garage') move('garage', 1);
    showPins();
    rebuild();
    look();
    save();
    draw();
  }
  function parkIt() {
    if (!S.frame || S.prest || S.lab || S.eng?.todo.length || full(S.ty)) return;
    stow();
    rebuild();
    look();
    save();
    draw();
  }
  const frC = (t) => Math.round(FRAME[t] * ((S.cha | 0) > 2 ? 0.85 : 1));
  function newFrame(free) {
    const t = S.ty,
      c = free ? 0 : frC(t);
    if (S.money < c) return;
    pay(c);
    if (free) {
      S.ty = 'velo';
      S.n++;
      const q = Sim.full('velo', { c: 6, r: 4000, f: 3, g: 12 });
      ((BKF = 'route'), (S.frame = { ty: 'velo', km: 700, col: COLS[8] }));
      S.eng = {
        ty: 'velo',
        id: S.n,
        set: q,
        real: { ...q },
        w: { ...Sim.fresh(), p: 0.4, k: 0.45, b: 0.3, h: 0.4, t: 0.3 },
        km: 420,
        todo: ORDER.filter((p) => !['box', 'turbo', 'elec', 'rad'].includes(p)),
        c: {},
      };
      S.draft.velo = Sim.full('velo', q);
      S.book.unshift({ ty: 'velo', id: S.n, set: q, km: 420, notes: ['Moteur de récupération, déjà bien usé.'] });
    } else ((BKF = 'route'), (S.frame = { ty: t, km: t == 'velo' ? 250 : 0, col: COLS[S.n % COLS.length] }));
    Snd.fx('coin');
    rebuild();
    look();
    save();
    draw();
  }

  /* ---------- démontage ---------- */
  const lvl = (x) =>
    x >= 1 ? ['cassé', 'bad'] : x > 0.75 ? ['rincé', 'bad'] : x > 0.45 ? ['fatigué', ''] : x > 0.15 ? ['marqué', ''] : ['comme neuf', 'ok'];
  function read(k) {
    const e = S.eng,
      x = e.w[k],
      c = e.c;
    if (e.km < 0.5) return "Rien à lire : elle n'a pas roulé.";
    if (e.set.en > 2 && k != 'h' && k != 't' && k != 's') {
      const L = {
        3: {
          p: [
            "Bords d'aubes nets et bleutés.",
            'Des éclats sur le bord des aubes.',
            'Des aubes rognées, presque plus de souffle.',
            'Une aube est partie, elle a tout haché.',
          ],
          k: [
            'Il file sans un bruit quand on le lance.',
            'Un léger sifflement au lancer.',
            "L'arbre bat dans ses paliers.",
            'Bleu de chaleur, il ne tourne plus.',
          ],
          b: ['Jets bien droits.', 'Un injecteur bave.', 'Pression qui tombe, jets de travers.', 'Axe de pompe cisaillé.'],
        },
        4: {
          p: ['Tubes propres, joints secs.', 'Un peu de tartre au fond.', 'Tartre épais, elle chauffe mal.', "Un tube percé, l'eau a noyé le foyer."],
          k: ['Bielle franche, bronze lisse.', 'Le bronze commence à se marquer.', 'Du jeu à chaque tour, ça cogne.', 'Bielle rompue net.'],
          b: ['Les boules montent et descendent librement.', 'Un peu dur à la main.', 'Il accroche à mi-course.', 'Bloqué, soupape grande ouverte.'],
        },
        5: {
          p: [
            'Aucune trace, elles tiennent la pression.',
            "Un filet d'air au robinet.",
            'La pression baisse toute seule en une nuit.',
            "Fendue le long d'une soudure.",
          ],
          k: ['Joints souples, arbre libre.', 'Joints un peu secs.', "L'air file entre les joints.", 'Grippé par le givre.'],
          b: ["L'aiguille ne tremble pas.", "L'aiguille hésite un peu.", 'La pression danse, membrane molle.', 'Membrane crevée.'],
        },
      }[e.set.en][k];
      if (L) return L[x >= 1 ? 3 : x > 0.5 ? 2 : x > 0.2 ? 1 : 0];
    }
    if (e.set.en && k == 'p')
      return e.set.en == 2
        ? x >= 1
          ? 'Membranes noires, plus rien ne passe.'
          : x > 0.5
            ? 'Des taches sombres gagnent les plaques.'
            : 'Plaques propres.'
        : x >= 1
          ? 'Gonflée, elle ne tient plus la charge.'
          : x > 0.6
            ? 'Elle a perdu un bon quart de sa réserve.'
            : c.hot
              ? 'Des cellules marquées par la chaleur.'
              : x > 0.2
                ? 'Quelques cellules faiblissent.'
                : 'Toutes les cellules sont au même niveau.';
    if (e.set.en && k == 'k')
      return x >= 1
        ? 'Bobinage noirci, odeur de vernis brûlé.'
        : !e.set.em
          ? x > 0.4
            ? 'Charbons presque finis, collecteur strié.'
            : 'Un peu de poussière de charbon.'
          : x > 0.5
            ? 'Les roulements chantent.'
            : 'Il tourne sans un bruit.';
    if (e.set.en && k == 'b')
      return x >= 1 ? 'Une puce a explosé, tout est noir.' : x > 0.4 ? 'Pâte thermique sèche, condensateurs bombés.' : 'Rien à signaler.';
    if (k == 'p')
      return x >= 1
        ? c.knock
          ? "Percé en plein milieu, comme martelé de l'intérieur."
          : c.hot
            ? 'Collé au cylindre, métal bleui par la chaleur.'
            : c.cold
              ? 'Segments bloqués dans une croûte noire et grasse.'
              : "Segments usés jusqu'au bout."
        : c.knock
          ? 'Petits impacts brillants sur le dessus, comme grêlé.'
          : c.hot
            ? 'Rayures verticales, reflets bleus sur le côté.'
            : c.cold
              ? 'Dépôt noir et humide sur le dessus.'
              : x < 0.15
                ? "Traces d'usinage encore visibles."
                : "Usure régulière, rien d'anormal.";
    if (k == 'k') {
      const hard = e.real.a * 45 + e.real.q * 6 > 62;
      return x >= 1
        ? hard
          ? "Cassé net, comme du verre : le métal n'a pas plié avant."
          : 'Portées creusées, tout a pris du jeu.'
        : x > 0.75
          ? 'Il a du jeu dans tous les sens, les roulements grondent.'
          : hard && x > 0.2
            ? "Fine fissure près d'un congé, visible à la loupe."
            : c.rev
              ? 'Les roulements ont chauffé : il a beaucoup tourné en haut des tours.'
              : x > 0.45
                ? 'Léger jeu quand on tire dessus.'
                : 'Tourne sans bruit.';
    }
    if (k == 'b') return c.hot ? 'Porcelaine blanche et cloquée.' : c.cold ? "Noire, grasse, elle sent l'essence." : 'Couleur café au lait.';
    if (k == 't')
      return x >= 1
        ? 'Éclaté, la toile est à nu.'
        : x > 0.6
          ? 'Lisses au milieu.'
          : c.slip
            ? 'Gomme arrachée par petites peluches : ça a patiné.'
            : x > 0.2
              ? 'Sculptures bien entamées.'
              : 'Sculptures nettes.';
    if (k == 's') {
      const q = Sim.prep(S.ty, e.real, 0);
      return x >= 1
        ? 'Fissure ouverte, le châssis plie à la main.'
        : q.bot > 0.1 && x > 0.12
          ? 'Marques de choc sur les butées : la suspension a talonné.'
          : q.hop > 0.1 && x > 0.12
            ? 'Boulons desserrés, tout a été secoué.'
            : x > 0.5
              ? 'Les soudures travaillent, la peinture craquelle.'
              : "Rien n'a bougé, tout est aligné.";
    }
    return x >= 1 ? 'Coupée net.' : x > 0.45 ? 'Détendue, les dents du pignon deviennent pointues.' : 'Bien tendue.';
  }
  const pcE = (ty, k, set) =>
      set?.en && k == 'p'
        ? Math.round(Sim.prixE({ ...set, pe: 0 }) * CM[ty] * (set.es ? 1.45 : 1) * 0.8)
        : set?.en && k == 'b'
          ? pc(ty, k) * 4
          : pc(ty, k),
    pcost = (k) => pcE(S.ty, k, S.eng?.set);
  function swap(k) {
    const pr = pcost(k),
      rec = S.money < pr;
    if (!rec) pay(pr);
    S.eng.w[k] = rec ? 0.5 : 0;
    const c = S.eng.c;
    {
      const q9 = { p: 'piston', k: 'crank', b: 'plug', h: 'sprocket' }[k];
      if (be) {
        be.key = '';
        rebuildEng();
        for (const q of k == 'p' ? ['piston', 'cyl'] : [q9]) if (be.parts[q]) be.parts[q].k = 1;
      }
    }
    if (k == 'p') {
      delete c.knock;
      delete c.hot;
      delete c.cold;
    }
    if (k == 'k') delete c.rev;
    if (k == 't') delete c.slip;
    Snd.fx('mount');
    save();
    draw();
  }

  /* ---------- prêt, laboratoires ---------- */
  function causes(o, c) {
    if (o.knock > 0.02) c.knock = 1;
    if (o.Tmax > 215) {
      c.hot = 1;
      if (S.st) S.st.chau = 1;
    }
    if (o.cold > 0.3) c.cold = 1;
    return c;
  }
  const LKM = ((o) => {
      for (const k in o) o[k] = Math.round(o[k] / 10) * 10;
      return o;
    })({ ...Sim.TT({ velo: 60, mob: 100, moto: 200, auto: 300 }, 'k') }),
    lfee = () => Math.round(3 * CM[S.ty]);
  function lend() {
    const e = S.eng,
      ty = S.ty;
    if (!e || S.frame.rep || e.todo.length || S.money < lfee() || S.prest || S.lab) return;
    pay(lfee());
    S.prest = { end: S.t + 60, o: null };
    const pr = S.prest;
    goOut();
    later(Sim.useG(ty, e.real, e.w, Sim.ROUTE.mixte, 6, LKM[ty]), (o) => {
      pr.o = { km: o.km, w: o.w, broken: o.broken, hill: o.hill, c: causes(o, {}) };
      if (S.prest && !S.prest.o) S.prest.o = pr.o;
      save();
    });
    save();
    rebuild();
    draw();
  }
  function lendBack() {
    const { o } = S.prest;
    S.prest = null;
    BKM = null;
    comeIn();
    const e = S.eng;
    e.w = o.w;
    e.km += o.km;
    Object.assign(e.c, o.c);
    S.frame.km += o.km;
    const b = ver();
    if (b) b.km += o.km;
    const l = [];
    know(6);
    if (o.broken) {
      S.brk[o.broken] = 1;
      know(6);
      l.push('En panne à ' + km(o.km) + ' : ' + CAS(o) + '.');
      Snd.fx('bad');
    } else l.push(km(o.km) + ' sans panne.');
    if (o.c.knock) l.push('« Ça tapait dans le moteur en charge. »');
    if (o.c.hot) l.push('« Ça sentait le chaud en haut de la côte. »');
    if (o.c.cold) l.push("« Il ne s'est jamais vraiment réveillé. »");
    if (o.hill && o.hill < 9) l.push("« J'ai poussé dans la côte. »");
    l.forEach((t) => note('Voisin : ' + t));
    say('Le voisin est rentré. ' + l.join(' '), 0, 9000);
    save();
    draw();
  }
  const LABS = {
    banc: ['Banc moteur', 4, 30],
    endur: ["Banc d'endurance, 500 km", 9, 60],
    metal: ['Test de matière', 5, 17],
    souff: ['Soufflerie', 6, 30],
    mes: ['Relevé au banc à rouleaux', 1.5, 16],
    compo: ['Éprouvette de composite', 2.5, 15],
  };
  /* dosage à tester depuis le labo : d'abord celui qu'on ne connaît pas */
  const compR = () => {
    const d = D0(),
      L = [d.mf == 2 && d.re, d.mc == 2 && okKey(S.ty, 'mc') && d.rez].filter(Boolean);
    return L.find((v) => resV(v) == null) ?? L[0] ?? d.re;
  };
  function lab(k, m9) {
    const [, c, d] = LABS[k],
      p = Math.round(c * CM[S.ty]);
    if (S.money < p || !S.eng || S.eng.todo.length || S.prest || S.lab) return;
    pay(p);
    S.lab = { k, end: S.t + d, dur: d };
    if (k == 'metal') S.lab.m = m9;
    if (k == 'compo') S.lab.re = Math.round(m9 || compR());
    if (k == 'metal' || k == 'compo') {
      PRV = 1;
      if (tab == 'labo') look();
    }
    if (k == 'endur') enduGo();
    if (k == 'banc') {
      const e = S.eng;
      S.lab.cv = [];
      for (let r = 1500; r <= 9000; r += 500) S.lab.cv.push([r, Math.max(0, Sim.torque(e.real, e.w, r) * rand(0.97, 1.03))]);
    }
    Snd.fx('lathe');
    save();
    draw();
  }
  /* valise de diagnostic. Elle fait rouler le moteur sur le papier, pièces neuves, puis essaie un petit pas sur chaque réglage */
  const DKM = { velo: 70, mob: 85 },
    DKS = { th: 'cc c r f n e g av jp ro d lw ep sp am'.split(' '), en: 'pe be rg g ro d lw ep sp am'.split(' ') },
    dKeys = (e) => Object.keys(e.w).filter((q) => q != 'b');
  const diaVie = (o, q) => (o.w[q] > 0 ? o.km / o.w[q] : 1e6);
  function* diaG(e, ld = S.frame?.rep?.load ?? 12, tg = null) {
    const ty = e.ty,
      K = DKM[ty] || 100,
      R9 = (s, k) => Sim.useG(ty, s, Sim.fresh(), Sim.ROUTE.mixte, ld, k),
      o = yield* R9(e.real, K * 2),
      L = {};
    for (const q in o.w) L[q] = diaVie(o, q);
    const t = tg || dKeys(e).sort((a, b) => (1 - e.w[a]) * L[a] - (1 - e.w[b]) * L[b])[0],
      b0 = o.km > K * 1.2 ? yield* R9(e.real, K) : o,
      sg = [],
      M = [],
      rr = S.frame?.rep?.r || {};
    const tente = function* (k, v) {
      const s = { ...e.real, [k]: e.real[k] + v - e.set[k] };
      if (e.set.en || k == 'ro') Sim.norme(s);
      return yield* R9(s, K);
    };
    for (const k of [...DKS[e.set.en ? 'en' : 'th'], ...(e.set.en ? [] : M)]) {
      if (!okKey(ty, k) || rr[k] != null || typeof e.set[k] != 'number') continue;
      const [a, b, st] = rg(ty, k),
        dl = Math.max(st, Math.round(((b - a) * 0.11) / st) * st);
      let best = null;
      for (const d of [-dl, dl]) {
        const v = clamp(+(Math.round((e.set[k] + d) / st) * st).toFixed(3), a, b);
        if (Math.abs(v - e.set[k]) < st * 0.5) continue;
        const c = yield* tente(k, v),
          g = diaVie(c, t) / diaVie(b0, t);
        if (g < 1.08 || c.km < 20 || dKeys(e).some((q) => q != t && diaVie(c, q) < diaVie(b0, q) * 0.7 && diaVie(c, q) < diaVie(c, t))) continue;
        if (!best || g > best.g) best = { k, v, g, f: c.flat - b0.flat, h: c.hill && b0.hill ? c.hill - b0.hill : 0, c: VE(c) / VE(b0) - 1 };
      }
      if (best) sg.push(best);
    }
    for (const k of { p: ['mi'], k: ['ml'], t: ['mg'] }[t] || [])
      if (okKey(ty, k) && rr[k] == null) {
        let best = null;
        for (let i = 0; i < Sim.MOD[k].length; i++) {
          if (i == (e.set[k] | 0) || !mOk(k, i) || !S.matT?.[k + i]) continue;
          const c = yield* R9(Sim.matiere({ ...e.real }, k, i, ty), K),
            g = diaVie(c, t) / diaVie(b0, t);
          if (g > 1.08 && (!best || g > best.g))
            best = { k, v: i, g, f: c.flat - b0.flat, h: c.hill && b0.hill ? c.hill - b0.hill : 0, c: c.conso / b0.conso - 1 };
        }
        if (best) sg.push(best);
      }
    /* les pièces elles-mêmes : celles que tu sais déjà fabriquer, une par une sur la partie faible */
    const PX = { p: ['kp', 'ki', 'kc', 'kt'], k: ['kk', 'kt'], h: ['kg', 'kx'], s: ['cr'], t: [] }[t] || [],
      px = [];
    for (const k of PX)
      if (!e.set.en && okKey9(ty, k) && rr[k] == null) {
        let best = null;
        for (let i = 0; i < Sim.MOD[k].length; i++) {
          if (i == (e.set[k] | 0) || !mOk(k, i) || Sim.manque(k, i, e.set)) continue;
          const c = yield* R9({ ...e.real, [k]: i }, K),
            g = diaVie(c, t) / diaVie(b0, t);
          if (g < 1.08 || c.km < 20) continue;
          if (!best || g > best.g)
            best = { k, v: i, pc: 1, g, f: c.flat - b0.flat, h: c.hill && b0.hill ? c.hill - b0.hill : 0, c: VE(c) / VE(b0) - 1 };
        }
        if (best) px.push(best);
      }
    px.sort((a, b) => b.g - a.g);
    sg.sort((a, b) => b.g - a.g);
    /* la plus efficace d'abord, que ce soit une pièce ou un réglage */
    const TO = [...px.slice(0, 2), ...sg.slice(0, 3)].sort((a, b) => b.g - a.g);
    return {
      L,
      t,
      T: Math.round(o.Tmax),
      kn: o.knock > 0.02 ? 1 : 0,
      co: o.cold > 0.3 ? 1 : 0,
      sg: [...Object.keys(rr).map((k) => ({ k, v: rr[k], vr: 1 })), ...TO],
    };
  }
  /* ce que la valise tire du test : elle cherche quoi régler pour la pièce faible */
  let DGP = null;
  function dgGo(e, q) {
    if (DGP === e) return;
    DGP = e;
    e.dg = null;
    later(diaG(e, 6, q), (r) => {
      if (DGP === e) DGP = null;
      e.dg = r;
      save();
      if (S.eng === e && !S.lab && tab == 'labo') draw();
    });
  }
  const diaCause = (e, q, g = e.dg) => {
    const en = e.set.en,
      d = Sim.TYPES[e.ty].def;
    if (q == 'p' && !en)
      return g.kn
        ? 'Il cliquette en charge : le mélange explose trop tôt et martèle le piston.'
        : g.T > 215
          ? 'Il monte à ' + g.T + ' °C en côte : le métal gonfle et le piston frotte.'
          : g.co
            ? "Il roule trop froid : l'huile s'encrasse et les segments collent."
            : 'Usure normale, il a juste fait des kilomètres.';
    if (en > 2 && q == 'p')
      return en == 3
        ? g.T > 640
          ? 'Elle monte à ' + g.T + ' °C : les aubes ramollissent.'
          : 'À quarante mille tours, chaque gravillon compte.'
        : en == 4
          ? 'Eau dure et feu vif : le tartre et la suie la rongent.'
          : 'La pression les fatigue à chaque plein.';
    if (en && en < 3 && (q == 'p' || q == 'k') && g.T > Sim.eM(e.set)[5]) return 'Il monte à ' + g.T + " °C, c'est trop pour ce moteur.";
    if (en && q == 'p') return en == 2 ? 'La pile travaille près de son maximum.' : 'La batterie donne beaucoup pour sa taille.';
    if (q == 'k')
      return en == 4
        ? 'La bielle cogne à chaque aller-retour.'
        : en
          ? 'Les roulements et les frottements du rotor.'
          : e.set.r > d.r * 1.08
            ? 'Il tourne haut : à ' + Math.round(e.set.r).toLocaleString('fr-FR') + ' tours, chaque aller-retour du piston tire dessus.'
            : 'Les explosions répétées le font travailler, tour après tour.';
    return {
      h: 'Toute la force passe par elle, surtout aux relances et en côte.',
      t: 'La gomme part avec le poids, les relances et les virages.',
      s: 'Les bosses et le poids le font plier un peu à chaque fois.',
    }[q];
  };
  const diaPM = (x, u, a, b) => (Math.abs(x) < 1 ? '' : Math.round(Math.abs(x)) + ' ' + u + ' ' + (x > 0 ? a : b)),
    diaTx = (q) => {
      if (q.vr) return "Le réglage a été faussé, c'est la vraie cause de la panne.";
      const w = [
        diaPM(q.f, 'km/h', 'de plus au plat', 'de moins au plat'),
        diaPM(q.h, 'km/h', 'de plus en côte', 'de moins en côte'),
        Math.abs(q.c) < 0.02 ? '' : 'consomme ' + Math.round(Math.abs(q.c) * 100) + ' % de ' + (q.c > 0 ? 'plus' : 'moins'),
      ].filter(Boolean);
      return (
        (q.g >= 5
          ? 'Dure plus de 5 fois plus longtemps'
          : q.g >= 1.95
            ? 'Dure ' + num(q.g, 1) + ' fois plus longtemps'
            : 'Dure ' + Math.round((q.g - 1) * 100) + ' % de plus') +
        (w.length ? ' ; ' + w.join(', ') + '.' : '. ' + cutw(q.v < S.eng.set[q.k] ? SET[q.k].lo : SET[q.k].hi) + '.')
      );
    };
  const dgL = (e) => (e.dg?.sg || []).filter((z) => (z.vr || !e.dg.sg.some((y) => y.vr)) && !same(z.k, { [z.k]: z.v }, e.set)),
    dgBt = (e, L) =>
      L.map(
        (z) =>
          `<button class="dg" data-a="dgo:${z.k}"><b>${SET[z.k].n} : ${SET[z.k].u(e.set[z.k])} → ${SET[z.k].u(z.v)}</b><span>${diaTx(z)}</span></button>`,
      ).join('');
  /* banc d'endurance : le moteur roule vraiment ses 500 km sur le papier dès le départ, l'écran les montre au fil du test */
  let ENQ = null;
  const EKM = 500,
    EQK = ['p', 'k', 'b', 'h', 't', 's'],
    enNm = (q, en, ty) => (q == 'h' && ty != 'velo' ? 'Transmission' : PIN(q, en)),
    enX = (L) => clamp(((S.t - L.end + L.dur) / LABS.endur[2]) * EKM, 0, L.o?.broken ? L.o.km : EKM);
  function enduGo() {
    const e = (ENQ = S.eng),
      w0 = { ...e.w };
    later(Sim.useG(e.ty, e.real, w0, Sim.ROUTE.mixte, 6, EKM, { tr: 1 }), (o) => {
      if (ENQ === e) ENQ = null;
      const L = S.lab;
      if (L?.k != 'endur' || S.eng !== e) return;
      L.o = { ...o, w0 };
      if (o.broken) {
        const t0 = L.end - L.dur;
        L.dur = Math.max(S.t - t0 + 1.5, LABS.endur[2] * Math.max(0.07, o.km / EKM));
        L.end = t0 + L.dur;
      }
      const q = enPt(o, w0);
      e.dg = null;
      if (tec('diag')) dgGo(e, q);
      save();
    });
  }
  /* la pièce qui a lâché, sinon celle qui lâcherait la première à ce rythme */
  const enRt = (o, w0, q) => Math.max(1e-6, (o.w[q] - w0[q]) / Math.max(1, o.km)),
    enPt = (o, w0) => o.broken || EQK.filter((q) => q != 'b').sort((a, b) => (1 - o.w[a]) / enRt(o, w0, a) - (1 - o.w[b]) / enRt(o, w0, b))[0];
  function enduFin() {
    const o = S.lab.o,
      e = S.eng,
      b = ver(),
      q = enPt(o, o.w0),
      nm = enNm(q, o.en, e.ty);
    S.lab = null;
    e.w = o.w;
    e.km += o.km;
    causes(o, e.c);
    for (const z in LIN) limNote(e.ty, e.set, z, tec('diag'));
    e.end9 = {
      id: e.id,
      km: o.km,
      br: o.broken || 0,
      q,
      x: o.w[q],
      f: o.km + (1 - o.w[q]) / enRt(o, o.w0, q),
      T: Math.round(o.Tmax),
      kn: o.knock > 0.02 ? 1 : 0,
      co: o.cold > 0.3 ? 1 : 0,
      tr: o.tr,
      L: Object.fromEntries(EQK.map((k) => [k, Math.round(1 / enRt(o, o.w0, k))])),
    };
    if (o.broken) S.brk[o.broken] = 1;
    b?.notes.push(
      'Endurance : ' +
        (o.broken ? 'arrêt à ' + km(o.km) + ', ' + CAS(o) : '500 km tenus, ' + nm.toLowerCase() + ' usé à ' + Math.round(o.w[q] * 100) + ' %') +
        '. ' +
        diaCause(e, q, e.end9),
    );
    know(o.broken ? 9 : 6);
    if (o.broken) {
      Snd.fx('crash');
      Snd.fx('bad');
      if (BA.o) {
        BSM ??= Roads.smoke(G.scene);
        const p = BA.o.g.localToWorld(V(-0.1, 0.75, 0));
        for (let i = 0; i < 46; i++) {
          const g = rand(0.12, 0.34);
          BSM.emit(p, V(rand(-0.7, 0.7), rand(0.3, 1.9), rand(-0.7, 0.7)), [g, g, g], rand(0.2, 0.45), rand(1.4, 3), 0.85);
        }
        for (let i = 0; i < 16; i++) BSM.emit(p, V(rand(-1, 1), rand(0.4, 2), rand(-1, 1)), [1, rand(0.4, 0.8), 0.15], 0.13, 0.3, 0.95);
        BA.n *= 0.12;
      }
    } else Snd.fx('done');
    say(o.broken ? 'Ça a cassé à ' + km(o.km) + ' : ' + CAS(o) + '.' : 'Il a tenu les 500 km.', o.broken ? 1 : 0, 6000);
    save();
    if (tab == 'labo') {
      draw();
      $('pan').scrollTop = 0;
    } else draw();
  }
  /* l'usure de chaque pièce, kilomètre après kilomètre */
  const enSvg = (tr, X, q, br, en, ty) => {
    const x = (k) => 34 + (k / EKM) * 286,
      y = (v) => 104 - Math.min(1, v) * 88,
      T = tr.filter((p) => p[0] <= X + 0.01),
      i0 = tr.findIndex((p) => p[0] > X);
    if (i0 > 0) {
      const a = tr[i0 - 1],
        b = tr[i0],
        u = (X - a[0]) / Math.max(0.01, b[0] - a[0]);
      T.push(a.map((v, i) => v + (b[i] - v) * u));
    }
    if (!T.length) return '';
    const Z = T[T.length - 1],
      ord = EQK.map((k, i) => [k, Z[i + 1]]).sort((a, b) => b[1] - a[1]),
      hot = q || ord[0][0],
      lb = [ord.find((o) => o[0] == hot), ord.find((o) => o[0] != hot)];
    const xe = x(Z[0]),
      left = xe > 200;
    let ly = lb.map((o) => y(o[1]));
    if (Math.abs(ly[0] - ly[1]) < 14) ly[left ? 0 : 1] = left ? ly[1] - 15 : ly[0] + (ly[0] > 80 ? -14 : 14);
    return `<svg viewBox="0 0 330 124" style="width:100%;height:auto;display:block;stroke-width:0" role="img" aria-label="Usure au fil des kilomètres"><path d="M34 16H320" fill="none" stroke="#c23a1e" style="stroke-width:1.2" stroke-dasharray="4 4"/><text x="30" y="20" text-anchor="end" font-size="11" fill="currentColor">casse</text><path d="M34 10V104H320" fill="none" stroke="currentColor" style="stroke-width:1.2;opacity:.45"/>${[0, 250, 500].map((k) => `<text x="${x(k)}" y="119" font-size="11" text-anchor="${k == 500 ? 'end' : k ? 'middle' : 'start'}" fill="currentColor">${k} km</text>`).join('')}${ord
      .slice()
      .reverse()
      .map(([k]) => {
        const i = EQK.indexOf(k) + 1;
        return `<path d="M${T.map((p) => x(p[0]).toFixed(1) + ' ' + y(p[i]).toFixed(1)).join('L')}" fill="none" stroke="${k == hot ? '#c23a1e' : '#5f9a86'}" style="stroke-width:${k == hot ? 3 : 1.6}"/>`;
      })
      .join(
        '',
      )}${br ? `<path d="M${xe - 6} ${y(1) - 6}l12 12m0-12l-12 12" stroke="#c23a1e" style="stroke-width:3" fill="none"/>` : ''}${lb.map((o, i) => `<text x="${left ? xe - 12 : xe + 10}" y="${ly[i] + (br && !i ? 17 : left ? -5 : 4)}" class="hal" font-size="12.5" font-weight="600" text-anchor="${left ? 'end' : 'start'}" fill="${i ? '#5f9a86' : '#d0482a'}">${enNm(o[0], en, ty)} ${Math.round(o[1] * 100)} %</text>`).join('')}</svg>`;
  };
  const enKm = (x) => (x > 5000 ? 'plus de 5\u202f000 km' : km(Math.round(x / 10) * 10)),
    valUI = (e, g) => {
      if (!g.L) return '';
      const K = EQK.filter((k) => k != 'b').sort((a, b) => g.L[a] - g.L[b]),
        mx = Math.min(5000, g.L[K[K.length - 1]]) || 1;
      return `<div class="fiche solo dia"><h3>Relevé de la valise</h3><p>Durée de vie de chaque pièce, neuve, avec ces réglages.</p>${K.map((k) => `<div class="dl ${g.L[k] < 300 ? 'w3' : g.L[k] < 900 ? 'w2' : ''}"><span>${enNm(k, e.set.en, e.ty)}</span><i><u style="width:${Math.max(3, Math.min(100, (g.L[k] / mx) * 100))}%"></u></i><b>${enKm(g.L[k])}</b></div>`).join('')}${(() => {
        if (e.set.en || e.ty == 'velo') return '';
        const c = Object.keys(LIN)
          .map((q) => [q, limV(e.ty, q, e.set)?.[2]])
          .filter((z) => z[1]);
        return c.length
          ? `<p>Cylindrée que tes pièces supportent : ${c.map(([q, v]) => `${e.set.cc > v + 2.5 ? '<b class="bad">' : '<b>'}${LIN[q]} ${v}</b>`).join(', ')} cm³.</p>`
          : '';
      })()}</div>`;
    };
  const enduUI = (e) => {
    const g = e?.end9;
    if (!g) return '';
    if (tec('diag') && !e.dg) dgGo(e, g.q);
    const en = e.set.en,
      q = g.q,
      nm = enNm(q, en, e.ty),
      A = e.endA,
      cas = e.w[q] >= 1,
      L = e.dg?.t == q ? dgL(e) : [];
    return `<div class="fiche solo"><h3>${g.br ? 'Cassé à ' + km(g.km) : 'A tenu 500 km'}<span class="${g.br ? 'bad' : ''}">${nm}</span></h3>${enSvg(g.tr, g.km, q, g.br, en, e.ty)}<p><b>${g.br ? 'Pourquoi' : 'Point faible'} :</b> ${diaCause(e, q, g)}${g.br ? '' : g.f > 5000 ? ' Rien ne presse.' : ' À ce rythme, ça lâcherait vers ' + km(Math.round(g.f / 10) * 10) + '.'}</p>${A ? `<p class="s">Avant, ${A.id ? 'la V' + A.id : 'à la réception'} : ${A.br ? 'cassé à ' + km(A.km) : '500 km tenus'}, ${enNm(A.q, en, e.ty).toLowerCase()} à ${Math.round(A.x * 100)} %.</p>` : ''}</div>${cas ? btn('swap:' + q, `Remplacer la pièce cassée<i>${S.money >= pcost(q) ? eur(pcost(q)) : 'récup, gratuite'}</i>`, { go: 1, c: 'wide' }) + btn('vpc:' + q, 'Voir la pièce cassée', { c: 'wide' }) : ''}${tec('diag') ? valUI(e, g) : ''}${tec('diag') ? (L.length ? `<h4 class="alb">${L.some((z) => z.vr) ? 'À remettre en ordre' : 'Quoi changer pour que ça dure'}</h4>${L.some((z) => z.vr) ? '' : `<p class="s c">${e.dg.kn && q == 'p' ? 'La vraie cause est le cliquetis : tout ce qui le calme fait durer le piston, et rend la force perdue. ' : ''}Chaque idée est essayée seule, la plus efficace en premier. N'en pose qu'une, puis refais le test.</p>`}${dgBt(e, L)}` : e.dg ? '<p class="s c">Aucune pièce ni petit réglage n\'y change grand-chose.</p>' : '<p class="s c">La valise calcule ce qu\'il faut changer.</p>') : '<p class="s c">La recherche « Valise de diagnostic » ajoute ici la durée de vie de chaque pièce et ce qu\'il faut régler.</p>'}`;
  };
  /* débloquée, la valise attend près du banc, branchée au moteur ; son écran suit l'usure pendant les 500 km */
  let VLS = null,
    vlT = 0;
  function valTick(dt) {
    const e = S.eng,
      o = BA.o,
      on = mode == 'garage' && spot == 'garage' && o && e && S.own.endur && tec('diag');
    if (!on || (VLS && VLS.o !== o)) {
      if (VLS) {
        World.trash(VLS);
        VLS.tx.dispose();
        VLS = null;
        SHD = Math.max(SHD, 0.3);
      }
      if (!on) return;
    }
    if (!VLS) {
      const P = G.banc.g.localToWorld(V(0.98, 0, 0.98)),
        y0 = 0.74,
        ry = 0.36;
      P.y = y0;
      const to = o.g
        .localToWorld(V(-0.12, 0.62, 0.2))
        .sub(P)
        .applyAxisAngle(V(0, 1, 0), -ry);
      VLS = World.valise(to, y0);
      VLS.position.copy(P);
      VLS.rotation.y = ry;
      VLS.o = o;
      VLS.traverse((m) => {
        if (m.isMesh) m.castShadow = true;
      });
      G.scene.add(VLS);
      vlT = 9;
      SHD = Math.max(SHD, 0.4);
    }
    if ((vlT += dt) < 0.12) return;
    vlT = 0;
    const L = S.lab?.k == 'endur' && S.lab.o ? S.lab : null,
      key = L ? '' : e.id + '.' + (e.end9?.km || 0);
    if (!L && VLS.key == key) return;
    VLS.key = key;
    const c = VLS.cv.getContext('2d');
    c.fillStyle = '#0d1a14';
    c.fillRect(0, 0, 160, 100);
    const T = L ? L.o.tr : e.end9?.tr;
    if (T?.length) {
      const X = L ? enX(L) : 1e9;
      let p = T[0];
      for (const q of T) if (q[0] <= X) p = q;
      const K = EQK.map((k, i) => [k, p[i + 1]])
        .filter((q) => q[0] != 'b')
        .sort((a, b) => b[1] - a[1]);
      K.forEach(([, v], i) => {
        c.fillStyle = '#24402f';
        c.fillRect(8, 8 + i * 18, 144, 11);
        c.fillStyle = v > 0.75 ? '#ff5a3c' : v > 0.45 ? '#e6a322' : '#6fe39a';
        c.fillRect(8, 8 + i * 18, Math.max(3, 144 * Math.min(1, v)), 11);
      });
    } else {
      c.strokeStyle = '#3c7a55';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(8, 50);
      c.lineTo(152, 50);
      c.stroke();
    }
    VLS.tx.needsUpdate = true;
  }
  /* presse d'essai : elle tire sur l'éprouvette jusqu'à la casse, puis chauffe ce qu'il en reste. Rien n'est connu avant */
  let PRS = null,
    PRV = 0,
    MTB = null,
    prB = 0,
    prS = -1;
  const PRC = {
    mi: [0xdfe3e6, 0xf2f4f5, 0x55524e, 0xa9afb2, 0x7c8890, 0xc4b88a],
    ml: [0xa9aeb2, 0xaeb4b8, 0x5b6d92, 0x5b5853, 0x8a7f74, 0xb7a58e],
    mb: [0x4a4844, 0xd6dadb, 0xb9ad7c],
    mf: [0x8f979d, 0xdfe3e6, 0x1c1e21],
    mc: [0x9aa1a7, 0xdfe3e6, 0x1c1e21],
    bi: [0x8f979d, 0xe3e6e8, 0xb7a58e],
    mg: [0x1b1b1c, 0x6b4b2f, 0x0c0c0d, 0x333b45, 0x241a1c, 0x1a1c1f, 0x2b2619, 0x201a26, 0x0b0b0c],
  };
  const prD = () => {
    const L = S.lab;
    if (L?.k == 'compo') {
      const K = 620 * Sim.comp(L.re).k;
      return { c: 0x25282c, R: K, A: 1.5, u: 'kg', nm: 'Composite à ' + L.re + ' % de résine', M: 800, comp: 1 };
    }
    const m = L?.k == 'metal' && L.m;
    if (!m) return null;
    const k = m.slice(0, 2),
      i = +m.slice(2),
      C = MCA[k][i];
    return k == 'mg'
      ? { k, i, C, c: PRC[k][i], R: [16, 24, 15, 19, 13][i], A: [450, 620, 260, 480, 560][i], u: 'MPa', nm: mnom(k, i), M: 30, gum: 1 }
      : { k, i, C, c: PRC[k][i], R: C[0], A: C[1], u: 'MPa', nm: mnom(k, i), M: 1200, T: C[2] };
  };
  /* avancement : fin de la traction, force et allongement au moment u */
  const prE = (D) => (D.gum ? 0.9 : D.comp ? 0.8 : 0.6),
    prF = (D, u) => {
      const t = clamp((u - 0.07) / (prE(D) - 0.07), 0, 1),
        dur = !D.gum && D.A < 6,
        tb = dur ? 0.72 : 1;
      if (t >= tb) return { t: tb, br: 1, f: 0, x: 1 };
      const x = t / tb;
      if (D.gum) return { t, x, f: D.R * (0.22 * Math.min(1, x * 6) + 0.78 * x ** 2.6), br: 0 };
      if (dur) return { t, x, f: D.R * x * (1 - 0.06 * x), br: 0 };
      const e = 0.26;
      return {
        t,
        x,
        br: 0,
        f:
          D.R *
          (x < e ? (x / e) * 0.76 : x < 0.78 ? 0.76 + 0.24 * Math.sin((((x - e) / (0.78 - e)) * Math.PI) / 2) : 1 - 0.2 * ((x - 0.78) / 0.22) ** 2),
      };
    };
  function presTick(dt) {
    const on = mode == 'garage' && spot == 'garage' && S.own.metal && G.banc?.g;
    if (!on) {
      if (PRS) PRS.visible = false;
      return;
    }
    if (!PRS) {
      PRS = World.presse();
      PRS.M.envMap = World.env;
      G.scene.add(PRS);
      PRS.traverse((m) => {
        if (m.isMesh) m.castShadow = m.receiveShadow = true;
      });
      SHD = Math.max(SHD, 0.4);
    }
    const P = G.banc.g.localToWorld(V(0.1, 0, -2.05));
    if (!PRS.visible || PRS.position.distanceTo(P) > 0.01) {
      PRS.visible = true;
      PRS.position.copy(P);
      SHD = Math.max(SHD, 0.4);
    }
    VIEW.presse = [V(P.x + 0.08, 1.52, P.z), 0.2, 1.2, 4.1];
    const D = prD();
    if (!D) return;
    const L = S.lab,
      u = clamp(1 - (L.end - S.t) / L.dur, 0, 1),
      F = prF(D, u),
      key = L.k + (L.m || L.re) + L.end;
    if (PRS.key != key) {
      PRS.key = key;
      PRS.mx = 0;
      prB = 0;
      prS = -1;
      PRS.M.color.set(D.c);
      PRS.M.metalness = D.gum || D.comp ? 0 : 0.6;
      PRS.M.roughness = D.gum ? 0.95 : D.comp ? 0.6 : 0.38;
    }
    const st = (D.gum ? 0.46 : D.comp ? 0.008 : 0.006 + D.A * 0.0042) * F.x,
      nk = D.gum || D.A < 6 ? 0 : Math.max(0, (F.x - 0.72) / 0.28) ** 1.5;
    if (F.br && !prB) {
      prB = 1;
      if (tab == 'labo') {
        Snd.fx('crash');
        BSM ??= Roads.smoke(G.scene);
        const p = PRS.localToWorld(V(0, 1.25 + st / 2, 0.05));
        for (let i = 0; i < (D.gum ? 8 : 26); i++) {
          const g = D.comp ? rand(0.1, 0.3) : rand(0.4, 0.75);
          BSM.emit(
            p,
            V(rand(-0.9, 0.9), rand(-0.2, 1.1), rand(-0.2, 0.9)),
            D.gum || D.comp ? [g, g, g] : i % 2 ? [1, rand(0.6, 0.9), 0.3] : [g, g, g],
            rand(0.03, 0.07),
            rand(0.25, 0.6),
            0.9,
          );
        }
      }
    }
    if (tab == 'labo' && !F.br && u > 0.07) {
      const n = Math.floor(u * 34);
      if (n != prS) {
        prS = n;
        Snd.fx('tick');
      }
    }
    const h = D.T ? clamp((u - prE(D) - 0.1) / (0.9 - prE(D) - 0.1), 0, 1) : 0,
      slide = D.T ? clamp((u - prE(D) - 0.02) / 0.08, 0, 1) - clamp((u - 0.95) / 0.05, 0, 1) : 0;
    PRS.co.position.x = 0.62 * (1 - slide * slide * (3 - 2 * slide));
    PRS.co.visible = !!D.T;
    PRS.co.position.y = -0.05;
    const g = D.T ? h * clamp((D.T - 120) / 460, 0.12, 1) : 0;
    PRS.M.emissive.setRGB(g * 1.1, g * g * 0.42, g * g * g * 0.1);
    PRS.pose(
      st,
      F.br ? (D.A < 6 || D.gum ? 0 : 1) : nk,
      F.br,
      D.comp ? 1 : D.A < 6 ? 0.35 : 0.15,
      D.gum || D.comp,
      D.T ? (Math.max(0, h - 0.72) / 0.28) * 1.2 : 0,
      F.br ? 0 : F.f / D.M,
    );
    if (tab == 'labo') {
      const q = $('bval'),
        w = $('bcv');
      if (q)
        q.innerHTML = !F.br
          ? `<b>${D.gum ? num(F.f, 1) : Math.round(F.f / 5) * 5}</b> ${D.u}`
          : h > 0
            ? `<b>${Math.round((20 + (D.T - 20) * h) / 5) * 5}</b> °C`
            : `cassé à <b>${Math.round(D.R)}</b> ${D.u}`;
      if (w) w.innerHTML = prSvg(D, F);
    }
  }
  const prSvg = (D, F) => {
    const X = (x) => 30 + x * (D.gum ? 270 : 60 + Math.min(1, D.A / 30) * 210),
      mx = D.R * 1.18,
      Y = (f) => 88 - (f / mx) * 76,
      n = 40,
      tb = D.gum || D.A >= 6 ? 1 : 0.72,
      p = [];
    for (let i = 0; i <= n; i++) {
      const x = i / n;
      if (x > F.x) break;
      p.push([X(x), Y(prF(D, 0.07 + (prE(D) - 0.07) * tb * Math.min(x, 0.999)).f)]);
    }
    const l = p[p.length - 1] || [30, 88];
    return `<svg viewBox="0 0 330 104" style="width:100%;height:auto;display:block;stroke-width:0" role="img" aria-label="Force pendant l'essai"><path d="M30 8V88H318" fill="none" stroke="currentColor" style="stroke-width:1.2;opacity:.45"/><text x="34" y="14" font-size="11" fill="currentColor">force</text><text x="318" y="101" text-anchor="end" font-size="11" fill="currentColor">allongement</text><path d="M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#e6a322" style="stroke-width:3"/>${F.br ? `<path d="M${l[0] - 6} ${l[1] - 6}l12 12m0-12l-12 12" stroke="#d0482a" style="stroke-width:3"/><path d="M${l[0]} ${l[1] + 9}V88" stroke="#d0482a" style="stroke-width:1.5" stroke-dasharray="3 3"/>` : `<circle cx="${l[0]}" cy="${l[1]}" r="4.5" fill="#e6a322"/>`}</svg>`;
  };
  function presFin() {
    const D = prD(),
      L = S.lab;
    S.lab = null;
    if (!D) return draw();
    const nz = (v) => +(v * rand(0.985, 1.015)).toFixed(1);
    (S.matT ??= {})[L.m] = D.C.slice(0, D.gum ? 4 : 3).map((v, j) => (D.gum && j < 3 ? v : nz(v)));
    PRD = L.m;
    know(6);
    Snd.fx('done');
    say(D.nm + ' : ' + (D.gum ? 'testé.' : 'casse à ' + Math.round(S.matT[L.m][0]) + ' MPa.'), 0, 5000);
    save();
    draw();
    if (tab == 'labo') $('pan').scrollTop = 0;
  }
  let PRD = '';
  /* au labo : les matières du véhicule, à tester ou déjà testées */
  const labMat = () => {
    if (!S.own.metal) return '';
    const d = D0(),
      K = Object.keys(MCA).filter((k) => mUse(k) && !Sim.matOld(d, k, S.ty) && MCA[k][d[k] | 0]),
      p = LABS.metal[1] * CM[S.ty],
      res =
        PRD && mVal(PRD.slice(0, 2), +PRD.slice(2))
          ? (() => {
              const k = PRD.slice(0, 2),
                i = +PRD.slice(2),
                O = MCA[k].map((_, j) => j).filter((j) => j != i && mVal(k, j));
              return `${matFi(k, i, mnom(k, i) + '<span>testé</span>')}${O.length ? `<p class="s c">Déjà testé pour ${{ mi: 'le piston', ml: 'le vilebrequin', mb: 'le bloc', mf: 'le châssis', mc: 'la carrosserie', bi: 'les bielles', mg: 'les pneus' }[k]} : ${O.map((j) => mnom(k, j).toLowerCase() + (k == 'mg' ? '' : ' ' + Math.round(mVal(k, j)[0]) + ' MPa')).join(', ')}.</p>` : ''}${MTB?.psel ? btn('mback', 'Retour au choix de la matière', { go: 1, c: 'wide' }) : ''}`;
            })()
          : '';
    const rc =
      PRD.startsWith('re') && S.resT?.[PRD.slice(2)]
        ? `<h4 class="alb">Composite à ${PRD.slice(2)} % : casse à ${num(S.resT[PRD.slice(2)], 0)} kg</h4>${resG({ re: +PRD.slice(2) })}${MTB?.psel ? btn('mback', 'Retour au dosage', { go: 1, c: 'wide' }) : ''}`
        : '';
    return (
      res +
      rc +
      (K.length
        ? `<h4 class="alb">Presse d'essai, ${eur(p)} par matière</h4><div class="pmat">${K.map((k) => {
            const i = d[k] | 0,
              m = mVal(k, i);
            return `<button data-a="${m ? 'mvoir' : 'mtest'}:${k}:${i}" ${!m && (S.money < p || S.prest) ? 'disabled' : ''}><b>${MCN[k]}</b><span>${mnom(k, i)}</span><em>${m ? (k == 'mg' ? 'testé' : Math.round(m[0]) + ' MPa') : 'à tester'}</em></button>`;
          }).join('')}</div>`
        : '')
    );
  };
  /* relevé : la même route que celle des clients, le même plein mesuré à l'éprouvette */
  const mesD = (o, s = ', ') =>
    [Math.round(o.v) + ' km/h au plat', o.h ? Math.round(o.h) + ' en côte' : '', num(VE(o), o.en ? 1 : 2) + ' ' + UE(o.en) + ' aux 100']
      .filter(Boolean)
      .join(s);
  const mesUI = () => {
    const e = S.eng,
      m = e?.mes,
      g = S.frame?.rep?.goal,
      a = e?.mesA,
      nm = (i) => (i ? 'V' + i : 'Reçu');
    if (!e || e.todo.length) return '';
    const dif = (x, y, inv) => {
      const q = x / y - 1;
      return Math.abs(q) < 0.01 ? '=' : `<u class="${q > 0 != !!inv ? 'up' : 'dn'}">${q > 0 ? '▲' : '▼'}</u>`;
    };
    return `<div class="rel9">${m ? `<table><tr><th></th><th>Plat</th><th>Côte</th><th>${UE(m.en)}/100</th></tr><tr><td>${nm(e.id)}</td><td>${Math.round(m.v)}${a ? ' ' + dif(m.v, a.v) : ''}</td><td>${m.h ? Math.round(m.h) : '–'}${a && m.h && a.h ? ' ' + dif(m.h, a.h) : ''}</td><td>${num(VE(m), 2)}${a && UE(a.en) == UE(m.en) ? ' ' + dif(VE(m), VE(a), 1) : ''}</td></tr>${a ? `<tr class="v"><td>${nm(a.id)}</td><td>${Math.round(a.v)}</td><td>${a.h ? Math.round(a.h) : '–'}</td><td>${num(VE(a), 2)}</td></tr>` : ''}</table>${g ? `<p class="s c">${((x) => ((g.k == 'conso' ? x <= g.v : x >= g.v) ? '<b>Objectif atteint.</b>' : `Il manque encore <b>${g.k == 'conso' ? num(x - g.v, 2) + ' L' : Math.ceil(g.v - x) + ' km/h'}</b>.`))(g.k == 'conso' ? m.c : g.k == 'flat' ? m.v : m.h)}</p>` : ''}` : `<p class="s c">Ni sa vitesse, ni sa consommation n'ont été relevées.</p>`}${m ? '' : btn('lab:mes', `Faire un relevé : vitesse, côte, consommation<i>${eur(LABS.mes[1] * CM[S.ty])}</i>`, { c: 'wide', off: busy() || S.money < LABS.mes[1] * CM[S.ty] || Sim.broken(e.w) })}</div>`;
  };
  /* pendant qu'on règle : est-ce que ça boira plus ou moins ? Un sens et une force, jamais un chiffre */
  const SOI = new Map();
  let soiT = 0;
  const soiK = (s) => S.ty + JSON.stringify(s, (k, v) => (k[0] == '_' ? undefined : v)),
    soiC = (s, cb) => {
      const k = soiK(s);
      if (SOI.has(k)) return cb(SOI.get(k));
      if (SOI.size > 90) SOI.clear();
      later(Sim.useG(S.ty, Sim.full(S.ty, s), Sim.fresh(), Sim.ROUTE.mixte, S.frame?.rep?.load ?? 12, 26), (o) => {
        SOI.set(k, o.conso);
        cb(o.conso);
      });
    };
  const soiTx = () => {
    const e = S.eng;
    if (!e || (e.set.en | 0) != (D0().en | 0)) return '';
    const a = SOI.get(soiK(e.set)),
      b = SOI.get(soiK(D0()));
    if (a == null || b == null) {
      clearTimeout(soiT);
      soiT = setTimeout(() => {
        if (!S.eng || (tab != 'atelier' && tab != 'vehicule')) return;
        const f = () => {
          const q = $('soif');
          if (q) q.innerHTML = soiTx();
        };
        soiC({ ...S.eng.set }, () => soiC({ ...D0() }, f));
      }, 260);
      return '<span>Consommation : calcul…</span>';
    }
    const q = b / a,
      n = q < 0.8 ? -3 : q < 0.92 ? -2 : q < 0.985 ? -1 : q < 1.015 ? 0 : q < 1.08 ? 1 : q < 1.25 ? 2 : 3;
    return `<span>Consommation</span><i>${[-3, -2, -1, 0, 1, 2, 3].map((i) => `<u class="${n < 0 && i >= n && i < 0 ? 'ok' : n > 0 && i <= n && i > 0 ? 'ko' : i == 0 ? 'z' : ''}"></u>`).join('')}</i><b>${['bien moins', 'moins', 'un peu moins', 'pareil', 'un peu plus', 'plus', 'bien plus'][n + 3]}</b>${D0().en || D0().ca == 4 || !(b > 0) ? '' : `<b>· ${Math.round((Sim.litres(S.ty, D0()) / b) * 100)} km par plein</b>`}`;
  };
  function labEnd() {
    if (S.lab.k == 'endur' && S.eng) {
      if (!S.lab.o) {
        if (ENQ !== S.eng) enduGo();
        S.lab.dur += S.t + 1 - S.lab.end;
        S.lab.end = S.t + 1;
        return;
      }
      return enduFin();
    }
    if (S.lab.k == 'metal') return presFin();
    const { k, cv } = S.lab,
      re9 = S.lab.re;
    S.lab = null;
    const e = S.eng,
      b = ver();
    if (k == 'compo') {
      const n = Math.round(620 * Sim.comp(re9).k * rand(0.985, 1.015));
      (S.resT ??= {})[re9] = n;
      PRD = 're' + re9;
      know(3);
      say('Éprouvette à ' + re9 + ' % : elle casse à ' + n + ' kg.', 0, 6000);
      save();
      return draw();
    }
    if (!e) return draw();
    if (k == 'mes') {
      later(Sim.useG(e.ty, e.real, e.w, Sim.ROUTE.mixte, S.frame?.rep?.load ?? 12, 40), (o) => {
        const M9 = (e.mes = { id: e.id, v: o.flat, h: o.hill, c: o.conso, ...(o.en ? { en: o.en, k: o.kwh, r: o.ray } : {}) });
        if (b) {
          b.mv = mesV(e.ty, e.real);
          b.vmax = Math.max(b.vmax || 0, o.flat);
          b.hill = Math.max(b.hill || 0, o.hill);
        }
        b?.notes.push('Relevé : ' + mesD(M9) + '.');
        know(2);
        Snd.fx('done');
        say('Relevé : ' + mesD(M9) + '.', 0, 7000);
        save();
        draw();
      });
      return draw();
    }
    if (!b) return draw();
    const nz = (v) => v * rand(0.97, 1.03);
    if (k == 'banc') {
      b.curve = cv || [];
      if (!cv) for (let r = 1500; r <= 9000; r += 500) b.curve.push([r, Math.max(0, nz(Sim.torque(e.real, e.w, r)))]);
      b.ch = Math.max(...b.curve.map(([r, t]) => ((r * t) / 9549) * 1.36));
      note('Banc : environ ' + num(b.ch, 1) + ' ch.');
    }
    if (k == 'souff') {
      const q = Sim.body(e.real);
      note(`Soufflerie : Cx ${num(nz(q.Cd), 2)}, surface ${num(q.area, 2)} m².`);
    }
    know(8);
    Snd.fx('done');
    say(LABS[k][0] + ' : résultats dans le carnet, V' + b.id + '.', 0, 7000);
    save();
    draw();
  }
  const curve = (b, m0) => {
    const m = m0 || Math.max(...b.curve.map((c) => c[1])) * 1.15 || 1,
      x = (r) => 40 + ((r - 1500) / 7500) * 284,
      y = (t) => 112 - (t / m) * 98;
    return `<svg viewBox="0 0 330 134" style="width:100%;height:auto;stroke-width:0" role="img" aria-label="Courbe de couple"><path d="M40 14V112H326" fill="none" stroke="#fff5"/>${[2000, 4000, 6000, 8000].map((r) => `<text x="${x(r)}" y="128" fill="#bdb9b0" font-size="13" text-anchor="middle">${r}</text>`).join('')}<text x="4" y="24" fill="#bdb9b0" font-size="13">${num(m, m < 10 ? 1 : 0)}</text><text x="4" y="112" fill="#bdb9b0" font-size="13">Nm</text><path d="M${b.curve.map((c) => x(c[0]).toFixed(1) + ' ' + y(c[1]).toFixed(1)).join('L')}" fill="none" stroke="#e6a322" style="stroke-width:3"/></svg>`;
  };

  /* ---------- le moteur sur le banc ---------- */
  const BA = { o: null, k: '', th: 0, n: 0, T: 0, a: 0, u: 0, pop: 0, son: 0 };
  let BSM = null;
  const bancOn = () => (S.lab && (S.lab.k == 'banc' || S.lab.k == 'endur') ? S.lab : null);
  const cvAt = (cv, r) => {
    const i = clamp((r - 1500) / 500, 0, cv.length - 1),
      a = Math.floor(i),
      b = Math.min(cv.length - 1, a + 1);
    return cv[a][1] + (cv[b][1] - cv[a][1]) * (i - a);
  };
  /* ---------- le véhicule à l'essai, dans le garage : rouleaux sous les roues, ou soufflerie ---------- */
  const essOn = () =>
    S.lab && (S.lab.k == 'mes' || S.lab.k == 'souff') && spot == 'garage' && mode == 'garage' && S.frame && !S.prest ? S.lab : null;
  let ESS = null;
  const essFin = () => {
    if (!ESS) return;
    const q = ESS;
    ESS = null;
    for (const [m, p] of q.rz || []) m.position.copy(p);
    if (q.son) Snd.stop();
    q.tex?.dispose();
    World.trash(q.g);
    if (q.sm) {
      q.sm.obj?.removeFromParent?.();
    }
    SHD = 1;
  };
  /* le tableau du banc : gros chiffres, courbe qui se trace */
  const essTab = (q) => {
    const c = q.cv,
      x = c.getContext('2d');
    x.fillStyle = '#101416';
    x.fillRect(0, 0, 512, 320);
    x.fillStyle = '#e9e2cf';
    x.font = '600 26px "Barlow Semi Condensed",sans-serif';
    x.textAlign = 'left';
    x.fillText(q.t1, 22, 38);
    x.textAlign = 'right';
    x.fillStyle = '#ffb52e';
    x.fillText(q.t2, 490, 38);
    x.font = '800 104px "Barlow Semi Condensed",sans-serif';
    x.fillText(q.gros, 380, 142);
    x.font = '600 34px "Barlow Semi Condensed",sans-serif';
    x.fillStyle = '#e9e2cf';
    x.fillText(q.un, 490, 142);
    x.strokeStyle = '#ffffff1f';
    x.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      x.moveTo(22, 170 + i * 32);
      x.lineTo(490, 170 + i * 32);
      x.stroke();
    }
    if (q.co) {
      x.fillStyle = '#ffffff14';
      x.fillRect(22 + 468 * q.co[0], 168, 468 * (q.co[1] - q.co[0]), 132);
    }
    x.strokeStyle = '#ffb52e';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.beginPath();
    const mx = Math.max(q.mx || 1, ...q.L.map((p) => p[1])) * 1.08;
    q.L.forEach(([u, v], i) => {
      const X = 22 + 468 * u,
        Y = 300 - (128 * v) / mx;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    });
    x.stroke();
    q.tex.needsUpdate = true;
    const d = $('essv');
    if (d) d.getContext('2d').drawImage(c, 0, 0);
  };
  /* ventilateur, pupitre : communs aux deux essais. L'avant du véhicule est vers +x */
  function essBase(k) {
    const { box, cyl, bar, tor, T } = World,
      g = new THREE.Group(),
      B = new THREE.Box3(),
      M = new THREE.Matrix4();
    bk.updateMatrixWorld(true);
    g.position.set(bk.position.x, 0, bk.position.z);
    g.quaternion.copy(bk.quaternion);
    g.rotation.x = 0;
    g.rotation.z = 0;
    g.updateMatrixWorld(true);
    const inv = g.matrixWorld.clone().invert(),
      b1 = new THREE.Box3();
    bk.traverse((o) => {
      if (!o.isMesh || !o.geometry || !o.visible) return;
      o.geometry.boundingBox || o.geometry.computeBoundingBox();
      b1.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld));
      B.union(b1);
    });
    const st = new THREE.Group();
    st.list = [];
    g.add(st);
    st.updateMatrixWorld(true);
    const q = { k, b: bk, g, st, B, inv, L: [], cv: document.createElement('canvas'), t1: '', t2: '', gros: '0', un: '', rot: [], fan: [] };
    q.cv.width = 512;
    q.cv.height = 320;
    q.tex = new THREE.CanvasTexture(q.cv);
    q.tex.colorSpace = THREE.SRGBColorSpace;
    const au = Sim.car(S.frame.ty),
      px = B.min.x + (B.max.x - B.min.x) * 0.5,
      pz = B.min.z - (au ? 0.75 : 0.85);
    box(st, 'dark', 0.5, 0.05, 0.5, T(px, 0.025, pz), 0.01);
    bar(st, 'metal', V(px, 0.05, pz), V(px, 1.25, pz), 0.035);
    box(st, 'dark', 1.24, 0.8, 0.07, T(px, 1.6, pz, -0.12), 0.02);
    const s9 = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.725), new THREE.MeshBasicMaterial({ map: q.tex, toneMapped: false }));
    s9.position.set(px, 1.605, pz + 0.04);
    s9.rotation.x = -0.12;
    g.add(s9);
    return q;
  }
  const essVent = (q, x, h, w, n) => {
    const { box, tor, cyl, T } = World;
    for (let i = 0; i < n; i++) {
      const z = (i - (n - 1) / 2) * w,
        R9 = Math.min(w, h) * 0.43,
        y = 0.12 + h / 2;
      for (const [a, b, c, d] of [
        [h, 0.07, 0, 1],
        [h, 0.07, 0, -1],
      ])
        box(q.st, 'body', 0.3, h, 0.07, T(x, y, z + d * (w / 2 - 0.03)), 0.015);
      for (const d of [-1, 1]) box(q.st, 'body', 0.3, 0.07, w, T(x, y + d * (h / 2 - 0.03), z), 0.015);
      tor(q.st, 'steel', R9, 0.022, T(x - 0.1, y, z, 0, Math.PI / 2));
      for (let j = 1; j < 3; j++) tor(q.st, 'steel', (R9 * j) / 3, 0.007, T(x - 0.16, y, z, 0, Math.PI / 2));
      for (let j = 0; j < 4; j++) box(q.st, 'steel', 0.008, R9 * 2, 0.008, T(x - 0.16, y, z, (j * Math.PI) / 4), 0.002);
      for (const d of [-1, 1]) box(q.st, 'dark', 0.5, 0.12, 0.08, T(x, 0.06, z + d * w * 0.36), 0.01);
      const p = new THREE.Group();
      p.list = [];
      for (let j = 0; j < 5; j++) box(p, 'red', 0.02, R9 * 0.86, R9 * 0.34, T(0, 0, 0, j * Math.PI * 0.4).multiply(T(0, R9 * 0.5, 0, 0, 0.5)), 0.006);
      cyl(p, 'dark', R9 * 0.16, 0.12, T(0, 0, 0, 0, 0, Math.PI / 2));
      World.bake(p);
      p.position.set(x + 0.02, y, z);
      q.g.add(p);
      q.fan.push(p);
    }
  };
  function essRoul() {
    const { box, cyl, bar, T } = World,
      q = essBase('mes'),
      X = new Map(),
      v = V(0, 0, 0);
    for (const w of bk.wheels) {
      w.getWorldPosition(v).applyMatrix4(q.inv);
      const c = Math.round(v.x * 10),
        o = X.get(c) || { x: v.x, z: [] };
      o.z.push(v.z);
      X.set(c, o);
    }
    const R9 = bk.R * bk.k;
    for (const o of X.values()) {
      const z0 = Math.min(...o.z) - 0.3,
        z1 = Math.max(...o.z) + 0.3,
        zc = (z0 + z1) / 2,
        l = z1 - z0,
        e = R9 * 0.5;
      box(q.st, 'dark', e * 2 + 0.34, 0.03, l + 0.24, T(o.x, 0.012, zc), 0.01);
      for (const d of [-1, 1]) box(q.st, 'body', 0.06, 0.1, l + 0.24, T(o.x + d * (e + 0.17), 0.05, zc), 0.015);
      for (const d of [-1, 1]) box(q.st, 'body', e * 2 + 0.34, 0.1, 0.06, T(o.x, 0.05, zc + d * (l / 2 + 0.1)), 0.015);
      for (const d of [-1, 1]) {
        const p = new THREE.Group();
        p.list = [];
        cyl(p, 'steel', 0.075, l, T(0, 0, 0, Math.PI / 2), 0.075, 22);
        for (let i = 0; i < 6; i++)
          box(p, i % 2 ? 'dark' : 'white', 0.006, 0.014, l - 0.04, T(0, 0, 0, 0, 0, (i * Math.PI) / 3).multiply(T(0.074, 0, 0)), 0.001);
        World.bake(p);
        p.position.set(o.x + d * e, 0.035, zc);
        q.g.add(p);
        q.rot.push(p);
      }
    }
    /* sangles d'arrimage */ const y = q.B.min.y + (q.B.max.y - q.B.min.y) * 0.28,
      xa = q.B.min.x + 0.3,
      xb = q.B.max.x - 0.35,
      hz = Sim.car(S.frame.ty) ? (q.B.max.z - q.B.min.z) * 0.32 : 0.08;
    for (const [x, d] of [
      [xa, -1],
      [xb, 1],
    ])
      for (const z of [-1, 1]) {
        bar(q.st, 'hv', V(x, y, z * hz), V(x + d * 0.62, 0.03, z * (hz + 0.3)), 0.011);
        cyl(q.st, 'steel', 0.05, 0.02, T(x + d * 0.62, 0.012, z * (hz + 0.3)));
      }
    essVent(q, q.B.max.x + 1.05, 0.95, 0.95, 1);
    World.bake(q.st);
    q.e = Sim.start();
    q.w = { ...S.eng.w };
    q.v = 0;
    q.un = 'km/h';
    q.t1 = 'BANC À ROULEAUX';
    q.co = [0.58, 0.86];
    q.mx = 30;
    return q;
  }
  /* filets de fumée : ils longent la carrosserie réelle, relevée au rayon */
  function essSouf() {
    const { T } = World,
      q = essBase('souff'),
      Cd = Sim.body(S.eng.real).Cd || 0.4,
      B = q.B,
      x0 = B.min.x,
      x1 = B.max.x,
      hw = (B.max.z - B.min.z) / 2,
      zc = (B.max.z + B.min.z) / 2,
      n = 34,
      ray = new THREE.Raycaster(),
      D = V(0, -1, 0),
      Ms = [];
    bk.traverse((o) => {
      if (o.isMesh && o.visible && !o.isInstancedMesh) Ms.push(o);
    });
    const prof = (z) => {
      const L = [];
      for (let i = 0; i < n; i++) {
        const p = V(x0 + ((x1 - x0) * (i + 0.5)) / n, B.max.y + 1, z).applyMatrix4(q.g.matrixWorld);
        ray.set(p, D);
        const h = ray.intersectObjects(Ms, false)[0];
        L.push(h ? h.point.y : 0);
      }
      for (let k = 0; k < 2; k++) for (let i = 1; i < n - 1; i++) L[i] = Math.max(L[i], (L[i - 1] + L[i + 1]) / 2);
      return L;
    };
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 4;
    {
      const x = c.getContext('2d'),
        gr = x.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, '#ffffff00');
      gr.addColorStop(0.3, '#ffffffb0');
      gr.addColorStop(0.72, '#ffffffff');
      gr.addColorStop(1, '#ffffff10');
      x.fillStyle = gr;
      x.fillRect(0, 0, 128, 4);
    }
    q.fl = [];
    const deb = x1 + 1.0,
      fin = x0 - 1.9,
      P0 = [0, 0.42, 0.84].map((f) => prof(zc + hw * f * 0.92)),
      H9 = B.max.y;
    for (const [iz, f] of [
      [0, 0],
      [1, 0.42],
      [1, -0.42],
      [2, 0.84],
      [2, -0.84],
      [3, 1.22],
      [3, -1.22],
    ])
      for (let j = 0; j < (iz == 3 ? 4 : 5); j++) {
        const y0 = 0.16 + j * H9 * 0.27,
          L = [],
          z = zc + hw * f,
          pr = P0[Math.min(iz, 2)];
        let y = y0;
        const Y = [];
        for (let i = 0; i <= 60; i++) {
          const x = deb + ((fin - deb) * i) / 60,
            a = Math.floor(((x - x0) / (x1 - x0)) * n),
            at = (o) => pr[Math.max(0, Math.min(n - 1, a + o))] || 0,
            dans = x > x0 - 0.05 && x < x1 + 0.3 && iz < 3,
            top = dans ? Math.max(at(0), at(1), at(-1), x > x1 - 0.1 ? at(-2) * 0.7 : 0) : 0;
          Y.push(dans ? Math.max(y0 + 0.1 * (top > 0.1), top + 0.05 + j * 0.055) : y0);
        }
        for (let k = 0; k < 7; k++)
          for (let i = 1; i < 60; i++)
            Y[i] = Math.max(
              Y[i],
              (Y[i - 1] + Y[i + 1]) / 2 - (k > 3 ? 0 : 0.002),
            ); /* derrière, l'air redescend et tourbillonne d'autant plus que la forme est mauvaise */
        const it = Math.ceil(((x0 - deb) / (fin - deb)) * 60);
        for (let i = it; i <= 60; i++) {
          const u = (i - it) / (60 - it);
          Y[i] = Y[it - 1] + (y0 - Y[it - 1]) * Math.min(1, u * 1.1) * 0.75;
        }
        for (let i = 0; i <= 60; i++) {
          const x = deb + ((fin - deb) * i) / 60,
            u = Math.max(0, (x0 + 0.15 - x) / 2),
            am = Math.max(0, Cd - 0.22) * 0.75 * Math.min(1, u * 1.4) * (y0 < H9 * 0.95 ? 1 : 0.3),
            ec = iz == 3 ? 0.1 * Math.exp(-(((x - x1 * 0.7) / 0.8) ** 2)) * Math.sign(f) : 0;
          L.push(V(x, Math.max(0.05, Y[i] + Math.sin(i * 0.9 + j * 2 + iz) * am), z + ec + Math.cos(i * 0.8 + j * 1.7 + f * 4) * am * 1.1));
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = THREE.RepeatWrapping;
        t.repeat.set(5, 1);
        t.offset.x = Math.random();
        const m = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 90, 0.0125, 5),
          new THREE.MeshBasicMaterial({ color: 0xf4f7f8, transparent: true, opacity: 0, map: t, depthWrite: false }),
        );
        m.castShadow = false;
        q.g.add(m);
        q.fl.push(m);
      }
    essVent(q, x1 + 1.35, 1.25, 1.25, Math.max(1, Math.round((hw * 2.2) / 1.25)));
    World.bake(q.st);
    q.un = 'N';
    q.t1 = 'SOUFFLERIE';
    q.Cd = Cd;
    q.A = Sim.body(S.eng.real).area || 1.5;
    q.mx = 0.6 * Cd * q.A * 625;
    q.vt = 0;
    return q;
  }
  function essTick(dt) {
    const L = essOn();
    if (ESS && (!L || !bk || ESS.k != L.k || ESS.b != bk)) {
      essFin();
      if (!L) look();
    }
    if (!L || !bk || !S.eng?.real || S.eng.todo.length || BKM) return;
    if (!ESS) {
      ESS = L.k == 'mes' ? essRoul() : Sim.TYPES[S.ty].def.p || Sim.car(S.ty) ? essSouf() : null;
      if (!ESS) return;
      G.scene.add(ESS.g);
      ESS.g.traverse((o) => {
        if (o.isMesh && o.material !== ESS.fl?.[0]?.material && !o.material.transparent) o.castShadow = o.receiveShadow = true;
      });
      ESS.y = bk.position.y;
      ESS.rz = [[bk, bk.position.clone()]];
      ESS.sm = null;
      SHD = 1;
      look();
    }
    const q = ESS,
      u = clamp(1 - (L.end - S.t) / L.dur, 0, 1),
      e = S.eng;
    SHD = Math.max(SHD, 0.1);
    if (q.k == 'mes') {
      const co = u > 0.58 && u < 0.86,
        th = u < 0.9 ? 1 : 0,
        vm = q.v * 3.6;
      const N9 = 6,
        h = (dt * (Sim.car(S.ty) ? 2.6 : 2.2)) / N9;
      for (let i = 0; i < N9; i++) {
        q.v = Sim.step(S.ty, e.real, q.w, q.e, q.v, co ? 0.08 : 0, 0, th, u > 0.9 ? 1 : 0, h);
        for (const k in q.w) q.w[k] = e.w[k];
      }
      const vr = Math.min(26, q.v * 1.5);
      for (const w of bk.wheels) w.rotation.z -= (vr / Math.max(0.2, (w.R9 || bk.R) * bk.k)) * dt;
      for (const p of q.rot) p.rotation.z += (vr / 0.3) * dt;
      for (const f of q.fan) f.rotation.x += (3 + Math.min(16, q.v)) * dt;
      if (!calm) {
        bk.position.y = q.y + Math.sin(S.t * 71) * 0.0022 * (q.v > 0.5 ? 1 : 0) * (th ? 1.3 : 0.5);
        bk.position.x = q.rz[0][1].x + Math.sin(S.t * 53) * 0.0011 * (q.v > 0.5 ? 1 : 0);
      }
      q.gros = String(Math.round(vm));
      q.t2 = u > 0.9 ? 'freinage' : co ? 'côte à 8 %' : 'plat, à fond';
      q.L.push([u, q.v * 3.6]);
      if (q.L.length > 400) q.L = q.L.filter((_, i) => i % 2);
      if (bk.out && e.set.en != 1) {
        q.sm ??= SM_GAR ??= Roads.smoke(G.scene);
        q.a = (q.a || 0) + dt * (6 + th * 12);
        const p = bk.localToWorld(bk.out.clone());
        while (q.a > 1) {
          q.a--;
          q.sm.emit(
            p,
            V(rand(-0.2, 0.2), rand(0.3, 0.8), rand(-0.2, 0.2)).add(V(-1.1, 0, 0).applyQuaternion(bk.quaternion)),
            e.set.ca == 1 ? [0.25, 0.24, 0.24] : [0.72, 0.73, 0.75],
            0.26,
            1.3,
            0.42,
          );
        }
      }
      Snd.engine(S.ty, q.e.rpm, th, q.e.knock || 0, e.w.k, dt, e.set);
      q.son = 1;
    } else {
      const vt = u < 0.12 ? u / 0.12 : u > 0.93 ? Math.max(0, (1 - u) / 0.07) : 1;
      q.vt += (vt - q.vt) * Math.min(1, dt * 3);
      for (const f of q.fan) f.rotation.x += q.vt * 22 * dt;
      for (const m of q.fl) {
        m.material.opacity = 0.62 * q.vt;
        m.material.map.offset.x -= dt * 1.5 * q.vt;
      }
      const F = 0.6 * q.Cd * q.A * (q.vt * 25) ** 2 * (1 + (calm ? 0 : Math.sin(S.t * 9) * 0.012));
      q.gros = String(Math.round(F));
      q.t2 = 'vent ' + Math.round(q.vt * 90) + ' km/h';
      q.L.push([u, F]);
      if (q.L.length > 400) q.L = q.L.filter((_, i) => i % 2);
    }
    if ((q.tt = (q.tt || 0) - dt) < 0) {
      q.tt = 0.1;
      essTab(q);
    }
  }
  let SM_GAR = null;
  const essFum = (dt) => {
    if (SM_GAR) SM_GAR.tick(dt, (HH * PR) / Math.tan((cam.fov * Math.PI) / 360) / 2);
  };
  function bancTick(dt) {
    essFum(dt);
    valTick(dt);
    const e = S.eng,
      L = bancOn(),
      veut = S.own.banc && e && !e.todo.length && !S.prest && (L || tab == 'labo' || BA.n > 60),
      B = G.banc;
    if (veut) {
      const s = e.set,
        k = e.id + JSON.stringify(s);
      if (BA.k != k) {
        BA.k = k;
        const M0 = [s, World.T().toArray()],
          pose = (g) => {
            if (BA.k != k) return g && World.trash(g);
            /* une bielle qui bouge a sa fonction : ce moteur-là se monte ici */ if (g?.tk9) {
              World.trash(g);
              g = null;
            }
            if (!g) {
              g = World.bake(World.engine(new THREE.Group(), World.T(), s));
            }
            BA.o?.fin();
            g.removeFromParent();
            g.position.set(0, 0, 0);
            g.rotation.set(0, 0, 0);
            g.scale.setScalar(1);
            if (!World.teinte()) World.tint(s);
            BA.o = World.bancPose(B, g, s);
            BA.o.key = k;
            BA.o.voir(!S.bf);
            SHD = 1;
          };
        if (!Threads.build('banc', 'eng', M0, pose)) pose(null);
      }
    } else if (BA.o || BA.k) {
      BA.o?.fin();
      BA.o = null;
      BA.k = '';
      BA.T = 0;
      SHD = 1;
    }
    const o = BA.o;
    if (bk?.eng) {
      const v = !!onBike() && !o;
      if (bk.eng.visible != v) {
        bk.eng.visible = v;
        SHD = Math.max(SHD, 0.3);
      }
    }
    /* régime demandé : démarrage, montée progressive jusqu'au maximum, coupure ; l'endurance varie comme sur la route */
    let c = 0,
      th = 0;
    if (L && o) {
      const u = 1 - (L.end - S.t) / L.dur,
        rm = Math.min(9000, e.real.r * 1.07);
      if (L.k == 'banc') {
        c = u < 0.08 ? 1000 : u < 0.88 ? 1500 + ((rm - 1500) * (u - 0.08)) / 0.8 : u < 0.95 ? 1100 : 0;
        th = u < 0.08 ? 0.1 : u < 0.88 ? 1 : 0;
      } else {
        c = u > 0.96 && !L.o?.broken ? 0 : e.real.r * (0.58 + 0.2 * Math.sin(S.t * 0.55) + 0.12 * Math.sin(S.t * 1.7));
        th = u > 0.96 && !L.o?.broken ? 0 : 0.55 + 0.35 * Math.sin(S.t * 0.55);
      }
    }
    const v0 = BA.n;
    BA.n += (c - BA.n) * (1 - Math.exp(-dt * (c > BA.n ? 6 : 2.2)));
    if (!c && BA.n < 90) BA.n = 0;
    const run = BA.n > 90,
      x = BA.n / 9000;
    BA.cp = L?.cv && BA.n >= 1500 ? cvAt(L.cv, BA.n) * th : run && e ? Sim.torque(e.real, e.w, BA.n) * th : 0;
    BA.T += ((run ? x * (0.35 + th * 0.75) : 0) - BA.T) * (1 - Math.exp(-dt * (run ? 0.22 : 0.12)));
    /* l'œil suit encore les pistons à plein régime : la rotation montrée est ralentie */
    const vs = run ? 5 + x * 34 : 0;
    BA.th += vs * dt;
    B.sh.rotation.x = -BA.th * 0.7;
    B.fan.rotation.z -= (run ? 16 : 0) * dt;
    const mx = L?.cv ? Math.max(...L.cv.map((q) => q[1])) : BA.mx || 1;
    if (L?.cv) BA.mx = mx;
    B.nr.rotation.z = 2.36 - 4.71 * clamp(x, 0, 1) + (run ? (Math.random() - 0.5) * 0.02 : 0);
    B.nc.rotation.z += (2.36 - 4.71 * clamp((BA.cp / mx) * 0.9, 0, 1) - B.nc.rotation.z) * (1 - Math.exp(-dt * 9));
    if (o) {
      o.feu = run;
      o.tick(BA.th);
      const am = run && !calm ? ((0.0025 + x * 0.008) * (1 + e.w.k * 2.2)) / Math.sqrt(e.set.cy || 1) : 0;
      o.g.position.y = o.y0 + Math.sin(S.t * 83) * am;
      o.g.rotation.x = Math.sin(S.t * 67) * am * 1.6;
      o.g.rotation.z = Math.sin(S.t * 51) * am;
      for (const m of o.mc) m.emissiveIntensity = Math.max(0, BA.T - 0.26) * 3.2;
    }
    /* fumée : bleue si le piston est usé ou en deux temps, noire en diesel, blanche à froid */
    if (BSM || run) {
      BSM ??= Roads.smoke(G.scene);
      if (run && o) {
        BA.a += dt * (9 + x * 30);
        const p = o.g.parent.localToWorld(o.out.clone()),
          bl = clamp(e.w.p * 1.3 - 0.3 + (e.set.dt == 1 || e.set.dt == 2 ? 0.55 : 0), 0, 1),
          no = e.set.ca == 1 ? 1 : 0,
          gz = e.set.ca == 4 || e.set.en == 2 || e.set.en > 3 ? 1 : 0,
          fr = clamp(1 - BA.T * 5, 0, 1),
          col = gz
            ? [0.95, 0.96, 0.98]
            : no
              ? [0.2, 0.19, 0.19]
              : [0.8 - bl * 0.3 - (1 - fr) * 0.16, 0.8 - bl * 0.22 - (1 - fr) * 0.16, 0.82 - (1 - fr) * 0.17];
        while (BA.a > 1) {
          BA.a--;
          if (e.set.en != 1)
            BSM.emit(
              p,
              V(rand(-0.14, 0.22), 0.8 + x * 2.2 * rand(0.8, 1.2), rand(-0.14, 0.14)),
              col,
              0.24 + x * 0.3 + bl * 0.1,
              rand(1.2, 2.1),
              Math.min(0.85, 0.34 + x * 0.26 + bl * 0.22 + no * 0.25 + fr * 0.2),
            );
        }
        /* retours de flamme quand on coupe les gaz */
        if (!e.set.en && v0 - BA.n > 40 && BA.n > 2500 && Math.random() < dt * 14) {
          for (let i = 0; i < 4; i++) BSM.emit(p, V(rand(-0.2, 0.2), rand(0.8, 2), rand(-0.2, 0.2)), [1, 0.52 + i * 0.1, 0.16], 0.16, 0.16, 0.95);
          if (tab == 'labo') Snd.tone(150, 0.3, 0.07, 'sawtooth', 60);
        }
      }
      BSM.tick(dt, (HH * PR) / Math.tan((cam.fov * Math.PI) / 360) / 2);
    }
    if (run && tab == 'labo') {
      Snd.engine(S.ty, BA.n, th, 0, e.w.k, dt, e.set);
      BA.son = 1;
      SHD = Math.max(SHD, 0.1);
    } else if (BA.son) {
      Snd.stop();
      BA.son = 0;
    }
    if (tab == 'labo' && (BA.u += dt) > 0.12) {
      BA.u = 0;
      const q = $('bval');
      if (q)
        q.innerHTML = `<b>${(Math.round(BA.n / 50) * 50).toLocaleString('fr-FR')}</b> tr/min <b>${num(BA.cp, BA.cp < 10 ? 1 : 0)}</b> Nm <b>${num(((BA.cp * BA.n) / 9549) * 1.36, 1)}</b> ch`;
      if (q && L?.k == 'endur') {
        const X = enX(L);
        q.innerHTML = `<b>${Math.round(X)} km</b> sur 500${S.own.banc ? ', <b>' + (Math.round(BA.n / 50) * 50).toLocaleString('fr-FR') + '</b> tr/min' : ''}`;
        const g = $('bcv');
        if (g && L.o) g.innerHTML = enSvg(L.o.tr, X, null, 0, L.o.en, S.ty);
      }
      const g = $('bcv');
      if (g && L?.cv) {
        const P = [];
        for (const p of L.cv) if (p[0] <= Math.max(BA.pk || 0, BA.n)) P.push(p);
        BA.pk = th > 0.5 ? Math.max(BA.pk || 0, BA.n) : BA.pk;
        if (P.length && BA.pk > 1500 && BA.pk < 9000) P.push([BA.pk, cvAt(L.cv, BA.pk)]);
        g.innerHTML = curve({ curve: P.filter((p) => p[0] <= BA.pk).length ? P.filter((p) => p[0] <= BA.pk) : [[1500, 0]] }, mx * 1.15);
      }
    }
    if (!L) BA.pk = 0;
  }

  /* ---------- le moteur demandé ---------- */
  const NRN = {
    th: ['Thermique', 'thermique'],
    hy: ['Hybride', 'hybride'],
    el: ['Électrique', 'électrique'],
    h2: ['Hydrogène', 'à hydrogène'],
    tu: ['Turbine', 'à turbine'],
    va: ['Vapeur', 'à vapeur'],
    ai: ['Air comprimé', 'à air comprimé'],
  };
  const NRI = {
    th: '<path d="M8 1.5c.6 2.6 4 4 4 7.6a4 4 0 0 1-8 0c0-1.7.8-2.8 1.7-3.6.2 1.2.8 1.8 1.4 2C7.4 5.600 7 3.500 8 1.500z"/>',
    el: '<path d="M9.200 1 3.500 9h3.600L6.300 15l6.200-8.600H8.600z"/>',
    hy: '<path d="M6 1.800c.4 2 2.600 3.100 2.600 5.800A3.300 3.300 0 0 1 2 7.600C2 6.300 2.700 5.400 3.400 4.800c.2.900.7 1.400 1.100 1.500C4.700 4.900 5.200 3.200 6 1.800z"/><path d="M12.600 6 8.700 11.200h2.400L10.500 15l3.900-5.300H12z"/>',
    h2: '<path d="M8 1.500c2.700 3.500 4.300 5.700 4.300 8.200a4.300 4.300 0 0 1-8.600 0C3.700 7.200 5.300 5 8 1.500z"/>',
    tu: '<path d="M8 8c-.6-3 .4-5.600 3-6.200.900 2.400 0 4.800-3 6.200zm0 0c2.900-1 5.600-.4 6.500 2.100-2.300 1.200-4.700.6-6.500-2.100zm0 0c1 2.900.4 5.600-2.100 6.500C4.700 12.200 5.300 9.800 8 8zm0 0C5.100 9 2.400 8.400 1.500 5.900 3.800 4.700 6.200 5.300 8 8z"/>',
    va: '<path d="M4 11h8v3.500H4zM5 8.500h6v1.700H5zM6.500 1.500c1.500 1-1 2 0 3.400s-.5 1.800-.5 1.800-1-1.500-.5-2.600-.2-1.600 1-2.600zm4 0c1.500 1-1 2 0 3.400s-.5 1.800-.5 1.800-1-1.500-.5-2.600-.2-1.600 1-2.600z"/>',
    ai: '<path d="M2 5.500h7.200a1.900 1.900 0 1 0-1.800-2.500l-1.400-.4A3.400 3.400 0 1 1 9.200 7H2zM2 8.300h9.800a2.600 2.600 0 1 1-2.500 3.400l1.400-.4a1.100 1.100 0 1 0 1.100-1.500H2zM2 11.100h5.500v1.500H2z"/>',
  };
  const nrIc = (k) => `<svg class="nri" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${NRI[k]}</svg>`,
    nrB = (k, t = NRN[k][0], c = '') => `<span class="nrb n-${k} ${c}">${nrIc(k)}${t}</span>`,
    nrL = (A) => A.map((k) => NRN[k][1]).reduce((a, b, i) => (i ? (i == A.length - 1 ? a + ' ou ' + b : a + ', ' + b) : b), ''),
    NRJ = (s) => Sim.nrj(s);
  /* ce qu'il demande, et si ton véhicule convient */
  const nrOk = (c, s) => !c.nr || c.nr.a.includes(NRJ(s)),
    nrNo = (c, s) => !!c.nr?.s && !nrOk(c, s),
    nrTx = (c) => {
      const n = c.nr;
      if (!n) return '<div class="nrl"><span class="nrb n-x">Moteur : peu lui importe</span></div>';
      return `<div class="nrl">${n.a.map((k) => nrB(k)).join('')}<em>${n.s ? "rien d'autre" : 'de préférence, il paie 15 % de plus'}</em></div>`;
    };
  /* le goût du moment pour chaque énergie : la Gazette le pousse, et vendre toujours la même le fatigue */
  const NRTR = {
    essence: { hy: 1.14, el: 1.1, va: 1.1, ai: 1.06, th: 0.92, tu: 0.84 },
    propre: { el: 1.2, h2: 1.22, ai: 1.16, hy: 1.06, th: 0.85, tu: 0.8, va: 0.82 },
    courant: { el: 0.82, hy: 0.97, th: 1.06, h2: 1.05, va: 1.08 },
    bruit: { th: 1.12, tu: 1.18, va: 1.15, hy: 0.95, el: 0.88, h2: 0.9, ai: 0.9 },
  };
  const nrD = (ty, k) => ((S.nd ??= {})[ty] ??= {})[k] ?? 1,
    nrK = (ty, set) => {
      const k = NRJ(set);
      return (NRTR[S.trend]?.[k] ?? 1) * (0.8 + 0.2 * nrD(ty, k));
    };
  const nrTick = (dt) => {
    for (const t in S.nd || {}) for (const k in S.nd[t]) S.nd[t][k] = Math.min(1, S.nd[t][k] + dt * 0.0016);
  };
  const nrConnu = () => Object.keys(Plus.NRK).filter((k) => S.libre || Plus.NRK[k](S.tech) || (k == 'hy' && S.own.hyb)),
    nrUI = (ty) => {
      const K = nrConnu();
      if (K.length < 2) return '';
      return `<div class="nrg"><b>Ce que les acheteurs veulent${ty ? ' : ' + TN[ty].toLowerCase() : ''}</b>${K.map((k) => {
        const v = (NRTR[S.trend]?.[k] ?? 1) * (ty ? 0.8 + 0.2 * nrD(ty, k) : 1);
        return `<div>${nrB(k)}<i><u class="${v > 1.03 ? 'ok' : v < 0.95 ? 'ko' : ''}" style="width:${clamp((v - 0.6) / 0.7, 0.05, 1) * 100}%"></u></i><span>${v > 1.03 ? '+' : ''}${Math.round((v - 1) * 100)} %</span></div>`;
      }).join('')}${ty ? '<p class="s">Vendre toujours le même type de moteur lasse les acheteurs. Un deuxième modèle les réveille.</p>' : ''}</div>`;
    };
  /* ---------- grands contrats et journal ---------- */
  const CTR = [
    {
      ty: 'velo',
      n: 'Colonie des Pins',
      t: 'Des vélos à moteur pour les moniteurs. Ça monte, ça tombe, ça repart.',
      flat: 38,
      hill: 13,
      km: 450,
      q: [12, 30],
    },
    {
      ty: 'mob',
      n: 'La Poste de Mirefleur',
      t: 'Toutes les tournées de la vallée, sacoches pleines.',
      flat: 55,
      hill: 34,
      km: 900,
      load: 25,
      q: [15, 40],
    },
    {
      ty: 'mob',
      n: 'Lycée technique',
      t: 'Un parc de mobylettes pour les élèves. Rapides, non. Increvables, oui.',
      flat: 48,
      hill: 26,
      km: 1300,
      q: [12, 30],
    },
    { ty: 'moto', n: 'Gendarmerie du col', t: 'Il faut rattraper les autres, même en montée.', flat: 102, hill: 74, km: 900, q: [10, 30] },
    {
      ty: 'moto',
      n: 'Courses Éclair',
      t: "Des motos qui avalent la nationale chargées, sans passer à l'atelier.",
      flat: 94,
      hill: 55,
      km: 1500,
      load: 35,
      q: [15, 40],
    },
    {
      ty: 'auto',
      n: 'Taxis réunis',
      t: 'Une flotte entière. Chaque panne nous coûte une journée.',
      flat: 100,
      hill: 58,
      km: 2200,
      load: 150,
      q: [10, 25],
    },
    {
      ty: 'auto',
      n: 'Coopérative agricole',
      t: 'Des bennes pour tous nos adhérents, chargées à ras bord.',
      flat: 70,
      hill: 34,
      km: 1600,
      load: 400,
      req: ['ar', 1],
      q: [10, 25],
    },
    {
      ty: 'auto',
      n: 'Département de la vallée',
      t: "Des voitures sobres pour les agents. On paie l'essence, alors on compte.",
      flat: 90,
      hill: 50,
      km: 1500,
      conso: 6,
      q: [12, 30],
    },
    {
      ty: 'velo',
      n: 'Office du tourisme',
      t: 'Des vélos à louer sur la voie verte. Ni bruit, ni odeur, et de quoi faire la boucle.',
      flat: 36,
      hill: 10,
      km: 400,
      ray: 70,
      nr: { k: 'el', a: ['el', 'ai', 'h2'], s: 1 },
      q: [12, 30],
    },
    {
      ty: 'velo',
      n: 'Facteurs de la plaine',
      t: 'Un coup de main dans les montées, un bidon pour rentrer.',
      flat: 42,
      hill: 13,
      km: 500,
      load: 15,
      nr: { k: 'hy', a: ['hy'], s: 1 },
      q: [14, 34],
    },
    {
      ty: 'velo',
      n: 'Club des anciens',
      t: 'À essence, comme en cinquante-deux. Et qui tienne la saison.',
      flat: 40,
      hill: 12,
      km: 600,
      nr: { k: 'th', a: ['th'], s: 1 },
      q: [10, 24],
    },
    {
      ty: 'mob',
      n: 'Livreurs réunis',
      t: 'Le centre-ville nous met dehors à la première fumée.',
      flat: 48,
      hill: 24,
      km: 800,
      load: 20,
      ray: 80,
      nr: { k: 'el', a: ['el', 'h2', 'ai'], s: 1 },
      q: [15, 40],
    },
    {
      ty: 'mob',
      n: 'Gardes des parcs',
      t: "Silencieuses près des nids, et assez d'essence pour rentrer le soir.",
      flat: 48,
      hill: 28,
      km: 900,
      nr: { k: 'hy', a: ['hy'], s: 1 },
      q: [12, 30],
    },
    {
      ty: 'trip',
      n: 'Halles de Mirefleur',
      t: "Une flotte de triporteurs pour livrer les étals avant l'aube.",
      flat: 40,
      hill: 20,
      km: 600,
      load: 70,
      q: [10, 26],
    },
    {
      ty: 'trip',
      n: 'Glaciers associés',
      t: "Le froid, la musique, et pas de gaz d'échappement sur la vanille.",
      flat: 34,
      hill: 18,
      km: 500,
      load: 60,
      nr: { k: 'el', a: ['el', 'ai', 'h2'], s: 1 },
      q: [10, 24],
    },
    {
      ty: 'scoot',
      n: 'Scooters en partage',
      t: 'Un client toutes les heures. On les recharge la nuit.',
      flat: 50,
      hill: 24,
      km: 1100,
      ray: 80,
      nr: { k: 'el', a: ['el'], s: 1 },
      q: [14, 36],
    },
    {
      ty: 'scoot',
      n: 'Moto-école du centre',
      t: 'Les élèves tombent, repartent, retombent. On vous fait confiance.',
      flat: 52,
      hill: 30,
      km: 800,
      q: [12, 28],
    },
    {
      ty: 'tond',
      n: 'Stades du canton',
      t: 'On tond pendant les matchs des petits. Donc, sans bruit.',
      flat: 28,
      hill: 12,
      km: 200,
      nr: { k: 'el', a: ['el', 'ai', 'h2'], s: 1 },
      q: [8, 20],
    },
    {
      ty: 'moto',
      n: 'Police municipale',
      t: 'Il faut arriver sans prévenir. Et repartir vite.',
      flat: 84,
      hill: 56,
      km: 1000,
      nr: { k: 'el', a: ['el', 'hy', 'h2'], s: 1 },
      q: [10, 28],
    },
    {
      ty: 'moto',
      n: 'Coursiers de la capitale',
      t: "Nationale le matin, embouteillages l'après-midi. On compte chaque litre.",
      flat: 78,
      hill: 52,
      km: 1200,
      conso: 2.5,
      nr: { k: 'hy', a: ['hy'], s: 1 },
      q: [12, 32],
    },
    {
      ty: 'moto',
      n: 'Vieux pistons',
      t: "Des thermiques, bien carrées, pour un club qui n'aime pas les prises.",
      flat: 86,
      hill: 60,
      km: 1100,
      nr: { k: 'th', a: ['th'], s: 1 },
      q: [10, 26],
    },
    {
      ty: 'moto',
      n: 'Spectacle aérien',
      t: 'Une parade derrière les avions. Avec le même bruit.',
      flat: 84,
      km: 500,
      hill: 30,
      nr: { k: 'tu', a: ['tu'], s: 1 },
      q: [8, 16],
    },
    { ty: 'side', n: 'Route des vins', t: 'Deux touristes, trois bouteilles, douze caves.', flat: 64, hill: 40, km: 800, load: 90, q: [8, 20] },
    {
      ty: 'side',
      n: 'Train de la vallée',
      t: 'La gare rouvre sa ligne à vapeur. On veut des side-cars qui fument pour aller chercher les voyageurs.',
      flat: 40,
      hill: 14,
      km: 500,
      load: 80,
      nr: { k: 'va', a: ['va'], s: 1 },
      q: [6, 14],
    },
    {
      ty: 'quad',
      n: 'Domaine skiable',
      t: 'Des quads pour les pistes. À moins dix, une batterie ne sert à rien.',
      flat: 60,
      hill: 45,
      km: 500,
      nr: { k: 'th', a: ['th', 'hy'], s: 1 },
      q: [8, 20],
    },
    {
      ty: 'bug',
      n: 'Plage aventure',
      t: 'Vingt buggys à louer, qui reviennent pleins de sable tous les soirs.',
      flat: 78,
      hill: 55,
      km: 700,
      q: [8, 20],
    },
    {
      ty: 'util',
      n: 'Messagerie Duval',
      t: 'La tournée passe en ville et finit au col. Il nous faut les deux moteurs.',
      flat: 78,
      hill: 44,
      km: 1800,
      load: 350,
      nr: { k: 'hy', a: ['hy'], s: 1 },
      q: [8, 22],
    },
    {
      ty: 'util',
      n: 'Boulangers du val',
      t: 'Livraison à quatre heures du matin, dans des rues qui dorment.',
      flat: 72,
      hill: 38,
      km: 1300,
      load: 250,
      ray: 100,
      nr: { k: 'el', a: ['el', 'h2'], s: 1 },
      q: [8, 20],
    },
    {
      ty: 'trac',
      n: 'Céréaliers unis',
      t: 'Du diesel, du couple, et un forgeron qui sait les réparer au bout du champ.',
      flat: 26,
      hill: 16,
      km: 900,
      load: 400,
      nr: { k: 'th', a: ['th'], s: 1 },
      q: [6, 16],
    },
    {
      ty: 'auto',
      n: 'Autopartage du centre',
      t: "Des petites voitures qu'on emprunte une heure et qu'on rebranche.",
      flat: 84,
      hill: 48,
      km: 1500,
      ray: 100,
      nr: { k: 'el', a: ['el'], s: 1 },
      q: [10, 26],
    },
    {
      ty: 'auto',
      n: 'Taxis silencieux',
      t: "Hybrides, sobres, et le client dort à l'arrière.",
      flat: 90,
      hill: 50,
      km: 2000,
      load: 120,
      conso: 4.6,
      nr: { k: 'hy', a: ['hy'], s: 1 },
      q: [10, 26],
    },
    {
      ty: 'cam',
      n: 'Fret propre',
      t: 'Des camions qui entrent en ville le dimanche. Zéro fumée.',
      flat: 62,
      hill: 18,
      km: 1500,
      load: 1800,
      nr: { k: 'h2', a: ['h2', 'el'], s: 1 },
      q: [5, 14],
    },
    {
      ty: 'cam',
      n: 'Carrières réunies',
      t: 'Trois tonnes, du dénivelé, de la poussière. Et une pompe au fond du trou.',
      flat: 60,
      hill: 18,
      km: 1500,
      load: 2600,
      nr: { k: 'th', a: ['th', 'hy'], s: 1 },
      q: [5, 14],
    },
    {
      ty: 'bus',
      n: 'Régie des transports',
      t: 'La ville a voté : plus un autobus qui fume.',
      flat: 58,
      hill: 14,
      km: 1600,
      load: 1500,
      nr: { k: 'el', a: ['el', 'h2', 'hy'], s: 1 },
      q: [4, 12],
    },
    {
      ty: 'camp',
      n: 'Vacances roulantes',
      t: 'Des familles qui partent sans regarder la carte. Il leur faut des pompes, pas des prises.',
      flat: 72,
      hill: 26,
      km: 1800,
      load: 400,
      nr: { k: 'th', a: ['th', 'hy'], s: 1 },
      q: [4, 10],
    },
    { ty: 'semi', n: 'Trans-Europe', t: 'Huit tonnes, huit cents kilomètres par nuit.', flat: 62, hill: 10, km: 2400, load: 8000, q: [3, 8] },
    {
      ty: 'mono',
      n: 'Formule silence',
      t: "Un championnat entier sans une goutte d'essence. On vous attend.",
      flat: 170,
      hill: 100,
      km: 150,
      nr: { k: 'el', a: ['el', 'h2'], s: 1 },
      q: [4, 10],
    },
  ];
  const ctrOk = (c) => !c.nr || c.nr.a.some((k) => nrConnu().includes(k));
  const fits = (p, c, oo) => {
    const s = Sim.full(p.ty, p.set),
      o = oo || Sim.use(p.ty, s, Sim.fresh(), Sim.ROUTE.mixte, c.load || 10, c.km),
      b = [];
    if (c.req && s[c.req[0]] < c.req[1]) b.push('il manque la benne');
    if (o.flat < c.flat) b.push('trop lente');
    if (o.hill < c.hill) b.push('peine en côte');
    if (o.broken) b.push(CAS(o) + ' à ' + km(o.km));
    if (c.conso && o.conso > c.conso) b.push('consomme trop');
    if (c.ray && o.en && o.ray < c.ray) b.push('ne va pas assez loin');
    if (nrNo(c, s)) b.unshift('il faut du ' + nrL(c.nr.a).replace(/^à /, 'moteur à '));
    return b;
  };
  function offers() {
    const L = (S.ctr ??= { L: [], cur: null, n: 0 });
    if (S.stage < 3) return L;
    let g = 0;
    while (L.L.length < 3 && g++ < 60) {
      const i = CTR.findIndex(
        (c, k) => ouvert(c.ty) && ctrOk(c) && !L.L.some((q) => q.i == k) && L.cur?.i != k && !L.nv?.includes(k) && Math.random() < 0.16,
      );
      if (i >= 0) {
        const c = CTR[i],
          q = Math.round(rand(...c.q));
        L.L.push({ i, q, u: Math.round(Fac.PRICE[c.ty] * rand(1.12, 1.3) * (1 + (c.nr ? Plus.NRM[c.nr.k] : 0))) });
      }
    }
    return L;
  }
  const cbon = (c) => Math.round(c.q * c.u * 0.22 * (hasB('sie') ? 1.5 : 1));
  function ctrCards() {
    const L = offers(),
      c = L.cur,
      need = (q) => {
        const t = CTR[q.i];
        return `${TN[t.ty]}. ${t.flat} km/h au plat, ${t.hill} en côte${t.load ? ' avec ' + t.load + ' kg' : ''}, ${km(t.km)} sans panne${t.conso ? ', moins de ' + num(t.conso, 1) + ' L aux 100' : ''}${t.ray ? ', ' + t.ray + ' km par charge' : ''}${t.req ? ', avec benne' : ''}.`;
      },
      nr9 = (t) =>
        t.nr
          ? nrTx(t).replace('de préférence, il paie 15 % de plus', '')
          : '<div class="nrl"><span class="nrb n-x">Moteur : peu leur importe</span></div>';
    if (c)
      return [
        `<div class="fiche bon"><h3>${CTR[c.i].n}<span>${c.d} / ${c.q}</span></h3>${nr9(CTR[c.i])}<p>${need(c)}</p><div class="pb"><div style="width:${(c.d / c.q) * 100}%"></div></div>${c.no ? `<p class="bad">Refusés : ${c.no}. Change de modèle, ils attendent.</p>` : ''}<p class="s">${eur(c.u)} l'unité, prime de ${eur(cbon(c))} à la fin.</p>${btn('cdrop', 'Abandonner le contrat')}</div>`,
      ];
    return L.L.map(
      (q, i) =>
        `<div class="fiche bon"><h3>${CTR[q.i].n}<span>${CTR[q.i].nr ? nrB(CTR[q.i].nr.k, '', 'ico') : ''}${q.q} véhicules</span></h3><p>« ${CTR[q.i].t} »</p>${nr9(CTR[q.i])}<p class="s">${need(q)}</p><p class="s"><b>${eur(q.u)} l'unité, prime de ${eur(cbon(q))}</b></p><div class="row">${btn('ctake:' + i, 'Signer', { go: 1 })}${btn('cnon:' + i, 'Décliner')}</div></div>`,
    );
  }
  function shipCtr(p, bad) {
    const c = S.ctr?.cur;
    if (!c || CTR[c.i].ty != p.ty || bad) return 0;
    c.v ??= {};
    const v = c.v[p.id];
    if (!v) {
      if (!shipCtr.w) {
        shipCtr.w = 1;
        const q = CTR[c.i];
        later(Sim.useG(p.ty, Sim.full(p.ty, p.set), Sim.fresh(), Sim.ROUTE.mixte, q.load || 10, q.km), (o) => {
          shipCtr.w = 0;
          c.v[p.id] = { b: fits(p, q, o), n: 0 };
        });
      }
      return 0;
    }
    if (v.b.length) {
      v.n++;
      if (v.n == 3) {
        c.no = v.b.join(', ');
        say(CTR[c.i].n + ' refuse la série : ' + c.no + '.', 0, 8000);
      }
      return 0;
    }
    c.no = '';
    c.d++;
    if (c.d >= c.q) {
      const b = cbon(c);
      pay(-b);
      S.fac.gain += b;
      S.rep += 6;
      S.ctr.n++;
      S.done.ctr = 1;
      Snd.fx('done');
      say('Contrat rempli : ' + CTR[c.i].n + '. Prime de ' + eur(b) + '.', 0, 9000);
      press(CTR[c.i].n + ' équipe toute sa flotte chez toi', c.q + ' véhicules livrés, et pas une plainte au comptoir.');
      S.ctr.cur = null;
      offers();
    }
    return c.u;
  }
  /* le journal raconte ce qui s'est vraiment passé, et les tendances changent la demande */
  const TREND = {
    essence: ["Le litre d'essence s'envole", 'Les acheteurs regardent la consommation.'],
    vitesse: ['La fièvre de la vitesse', 'Tout le monde veut rouler plus vite que son voisin.'],
    cotes: ['La route du col enfin rouverte', 'On cherche des machines qui grimpent.'],
    solide: ['« On veut du costaud »', 'Trop de pannes cet hiver : la durée passe avant tout.'],
    propre: ['Les centres-villes ferment aux fumées', 'Électrique, hydrogène et air comprimé se vendent mieux. Le thermique recule.'],
    courant: ['Le prix du courant double', 'Les prises font peur : on revient à la pompe, et même à la chaudière.'],
    bruit: ["« Un moteur, ça s'entend »", "La vallée se prend d'amour pour les pistons, la vapeur et les turbines."],
  };
  function press(t, x) {
    (S.news ??= []).unshift({ t, x, d: Math.floor(S.t / 768) + 1 });
    if (S.news.length > 8) S.news.length = 8;
  }
  function news(dt) {
    if (S.stage < 2) return;
    S.nt = (S.nt ?? 150) - dt;
    if (S.nt > 0) return;
    S.nt = rand(260, 420);
    const L = [],
      b = S.sold.find((q) => q.broken && !q.pr),
      w = cupsN();
    if (b) {
      b.pr = 1;
      L.push(['Encore une panne sur la V' + b.id, CL(b.k).n.split(',')[0] + ' est resté au bord de la route : ' + CAS(b) + '.']);
    }
    const g = S.sold.find((q) => q.step == 2 && !q.broken && q.okF && q.okH && !q.pr);
    if (g) {
      g.pr = 1;
      L.push([CL(g.k).n.split(',')[0] + ' ne jure que par sa V' + g.id, km(g.need) + ' sans ouvrir le capot.']);
    }
    if (w > (S.wp || 0)) {
      S.wp = w;
      L.push(['Le garage gagne encore', w + ' victoire' + (w > 1 ? 's' : '') + ' au compteur, et des rivaux qui grincent des dents.']);
    }
    if (S.fac?.ret > (S.rp || 0) + 6) {
      S.rp = S.fac.ret;
      L.push(["File d'attente au service après-vente", S.fac.ret + ' véhicules de série sont déjà revenus.']);
    }
    if (Math.random() < 0.55 && S.stage > 2) {
      const k = ((L) => L[(Math.random() * L.length) | 0])(Object.keys(TREND));
      if (k != S.trend) {
        S.trend = k;
        if (S.fac) S.fac.q = null;
        L.unshift(TREND[k]);
      }
    }
    if (L.length) {
      press(...L[0]);
      say('La Gazette : ' + L[0][0] + '.', 1, 5000);
    }
  }
  const journal = () =>
    S.news?.length
      ? (S.stage > 2 ? nrUI() : '') +
        `<div class="gaz"><h2>La Gazette de la vallée</h2>${S.news
          .slice(0, 3)
          .map((n, i) => `<h3>${esc(n.t)}</h3><p>${esc(n.x)}</p>`)
          .join('')}</div>`
      : '';

  /* ---------- ventes ---------- */
  const CL = (k) => CLIENTS[k] || S.cg[k];
  /* ce que la balance, le sonomètre et ton dos disent d'une machine : relevé à chaque sortie */
  const mesV = (ty, set) => ({ kg: +Sim.poids(ty, set).toFixed(1), db: Math.round(Sim.bruit(ty, set)), cf: +Sim.confort(ty, set).toFixed(1) }),
    kgT = (v) => (v < 100 ? num(v, 1) : Math.round(v).toLocaleString('fr-FR')) + ' kg',
    teinte9 = (c) => {
      let b = 0,
        bd = 1e9;
      COLS.forEach((q, i) => {
        const d = [16, 8, 0].reduce((a, x) => a + (((c >> x) & 255) - ((q >> x) & 255)) ** 2, 0);
        if (d < bd) {
          bd = d;
          b = i;
        }
      });
      return b;
    },
    couOk = (c, f) => c.co == null || (!!f && Plus.COUL[c.co][1].includes(teinte9(f.col ?? COLS[0])));
  /* la liste de ce qu'il demande, et ce que tu sais déjà de la machine prête */
  const besUI = (c, rd) => {
    if (!c.gen) return '';
    const b = rd && c.ty == S.ty ? S.book.find((x) => x.id == S.eng.id) : null,
      m = b?.mv,
      L = [];
    const add = (t, v, ok, u) =>
      L.push(`<li class="${v == null ? '' : ok ? 'ok' : 'bad'}"><span>${t}</span>${b ? `<b>${v == null ? 'à mesurer' : u(v)}</b>` : ''}</li>`);
    if (c.flat) add(c.flat + ' km/h au plat', b?.vmax ? b.vmax : null, b?.vmax >= c.flat, (v) => Math.round(v) + ' km/h');
    if (c.hill) add(c.hill + ' km/h en côte', b?.hill ? b.hill : null, b?.hill >= c.hill, (v) => Math.round(v) + ' km/h');
    if (c.kg) add(kgT(c.kg) + ' à vide au plus', m?.kg, m?.kg <= c.kg + 0.05, kgT);
    if (c.db) add(c.db + ' dB au plus', m?.db, m?.db <= c.db, (v) => v + ' dB');
    if (c.cf) add('confort ' + num(c.cf, 1) + ' sur 10', m?.cf, m?.cf >= c.cf - 0.05, (v) => num(v, 1));
    return (
      `<ul class="bes">${L.join('')}</ul>` +
      (c.co != null
        ? `<p class="s ${rd && c.ty == S.ty && couOk(c, S.frame) ? 'ok' : ''}">Si elle est ${Plus.COUL[c.co][0]}, il ajoute 10 %.</p>`
        : '') +
      (b && L.some((x) => x.includes('à mesurer')) ? '<p class="s">Prends la route avec elle pour mesurer le reste.</p>' : '')
    );
  };
  const ready = () => S.eng && S.frame && !S.frame.rep && !S.eng.todo.length && !S.prest && !S.lab && !Sim.broken(S.eng.w);
  /* le tableau se remplit tout seul : d'abord les habitués, puis des inconnus aux demandes toujours réalisables */
  let GQ = null;
  const PAL = [8, 25, 60],
    capC = () => 2 + (tec('fich') ? 1 : 0) + PAL.filter((r) => S.rep >= r).length,
    capR = () => 1 + (tec('fich') ? 1 : 0) + (S.rep >= 15) + (S.rep >= 50),
    qC = (t) => S.board.filter((k) => CL(k)?.ty == t).length;
  const gapC = () => (S.board.length ? rand(45, 85) * (S.board.length < 2 ? 0.5 : 1) * (1 - Math.min(0.35, S.rep * 0.004)) : 7);
  /* celui qui part laisse sa place : jamais un habitué du village, jamais quelqu'un qui veut ce que tu prépares */
  const lasse = () => S.board.filter((k) => S.cg[k] && CL(k)?.ty != S.ty).sort((a, b) => (S.ba?.[a] || 0) - (S.ba?.[b] || 0))[0];
  const want = () => {
    const L = mineT(),
      n = S.board.length,
      seul = ouvert(S.ty) && !qC(S.ty);
    if (n >= capC()) {
      const k = seul && tab != 'clients' && lasse();
      if (k) {
        S.board = S.board.filter((x) => x != k);
        return S.ty;
      }
      return seul && n < capC() + 2 ? S.ty : null;
    }
    if (seul || (ouvert(S.ty) && Math.random() < 0.4)) return S.ty;
    return L.map((t) => [qC(t) + Math.random(), t]).sort((a, b) => a[0] - b[0])[0]?.[1];
  };
  const arrive = (k) => {
    if (!S.board.includes(k)) S.board.push(k);
    (S.ba ??= {})[k] = S.t;
    for (const q in S.ba) if (!S.board.includes(q)) delete S.ba[q];
    seek.t = gapC();
  };
  function refill(ty) {
    const L = ORDERS[ty] || [];
    S.nx[ty] ??= 0;
    if (qC(ty)) return;
    while (S.nx[ty] < L.length) {
      const k = L[S.nx[ty]++];
      if (!S.board.includes(k)) return arrive(k);
    }
  }
  /* une ancienne partie avait trop de monde : les gens du village reviendront plus tard, les autres repartent */
  function trimC() {
    const N = capC(),
      L = [...S.board].sort((a, b) => (CL(b).ty == S.ty) - (CL(a).ty == S.ty) || !!S.cg[a] - !!S.cg[b]);
    for (const k of L.slice(N)) if (!S.cg[k]) (S.att ??= []).push(k);
    S.board = L.slice(0, N);
    S.rl = S.rl.slice(0, capR());
    if (!S.board.length) refill(S.ty);
    seek.t = gapC();
  }
  function seek(dt) {
    if (mode != 'garage' || GQ) return;
    seek.t = Math.min(seek.t ?? 7, S.board.length ? 99 : 7) - dt;
    if (seek.t > 0) return;
    const t = want();
    if (!t) {
      seek.t = 4;
      return;
    }
    seek.t = 1;
    {
      const i = (S.att || []).findIndex((k) => CL(k)?.ty == t);
      if (i >= 0) {
        arrive(S.att.splice(i, 1)[0]);
        if (tab == 'clients') draw();
        return;
      }
    }
    if (S.nx[t] < ORDERS[t].length && Math.random() < 0.6) {
      arrive(ORDERS[t][S.nx[t]++]);
      if (tab == 'clients') draw();
      return;
    }
    GQ = 1;
    const his = histo(t);
    later(
      Plus.client(
        t,
        S.libre ? new Proxy({}, { get: () => 1 }) : { ...S.tech, ...(S.own.hyb ? { hybp: 1 } : {}), alz1: S.own.alz1, alz2: S.own.alz2 },
        S.rep,
        S.trend,
        his,
      ),
      (v) => {
        GQ = null;
        if (!v) return;
        if (his) {
          const p = S.ppl[his.k];
          v.his = [his.a, his.c];
          v.mem = p?.b || 1;
          v.pay = Math.round((v.pay * (1 + 0.035 * Math.min(4, Math.max(0, p?.m || 0)))) / 5) * 5;
        } else remember(v);
        const id = 'g' + (S.gn = (S.gn || 0) + 1);
        S.cg[id] = v;
        arrive(id);
        for (const k in S.cg) if (!S.board.includes(k) && !S.sold.some((x) => x.k == k)) delete S.cg[k];
        if (tab == 'clients') draw();
      },
    );
  }
  function deliver(k) {
    const c = CL(k),
      e = S.eng;
    if (!ready() || c.ty != S.ty || deliver.w || nrNo(c, e.set)) return;
    deliver.w = 1;
    later(Sim.useG(c.ty, e.real, e.w, Sim.ROUTE[c.route], c.load, c.km, c.wx), (o) => {
      deliver.w = 0;
      if (S.eng === e && CL(k)) deliver2(k, c, e, o);
    });
  }
  function deliver2(k, c, e, o) {
    const adv = Math.round(c.pay * 0.55);
    pay(-adv);
    S.done.vendu = 1;
    S.st.sold++;
    {
      const k = NRJ(e.set);
      (S.st.nv ??= {})[k] = (S.st.nv[k] || 0) + 1;
    }
    Snd.fx('coin');
    if (!S.st.eco || o.conso < S.st.eco) if (Sim.car(c.ty)) S.st.eco = o.conso;
    if (e.set.dt == 1 && o.km >= 300 && !o.broken) S.st.deuxt = 1;
    if (!o.broken && c.km >= 1500) S.st.long = 1;
    const okF = !c.flat || o.flat >= c.flat,
      okH = !c.hill || o.hill >= c.hill,
      okL =
        (!c.low || Math.max(...e.real.p) <= c.low) &&
        (!c.req || e.real[c.req[0]] >= c.req[1]) &&
        (!c.conso || o.conso <= c.conso) &&
        (!c.ray || !o.en || o.ray >= c.ray) &&
        !Plus.manque(c, e.real).length,
      mq = Plus.manque(c, e.real)[0],
      life = o.broken ? o.km / c.km : 1;
    pers(c).b++;
    if (c.gen) pers(c).g = 1;
    pers(c).t = S.t;
    S.sold.unshift({
      k,
      ty: c.ty,
      id: e.id,
      t0: S.t,
      need: c.km,
      km: o.km,
      broken: o.broken,
      okF,
      okH,
      okL,
      mq,
      near: (!okF && o.flat > c.flat * 0.88) || (!okH && o.hill > c.hill * 0.82),
      rest:
        c.pay -
        adv +
        (c.nr && !c.nr.s && nrOk(c, e.set) ? Math.round(c.pay * 0.15) : 0) +
        (c.co != null && couOk(c, S.frame) ? Math.round(c.pay * 0.1) : 0),
      nv: nouvV(c.ty, e),
      nrp: c.nr && !c.nr.s ? (nrOk(c, e.set) ? 1 : -1) : 0,
      rc: c.ray && o.en && o.ray < c.ray ? Math.round(o.ray) : 0,
      step: 0,
      dur: Math.max(18, 75 * life),
    });
    if (S.sold.length > 14) S.sold.length = 14;
    S.fleet.unshift({ ty: c.ty, set: Sim.full(c.ty, e.set), who: c.n.split(',')[0], id: e.id });
    if (S.fleet.length > 12) S.fleet.length = 12;
    S.board = S.board.filter((x) => x != k);
    S.eng = null;
    S.frame = null;
    const i = S.park.findIndex((p) => p.frame.ty == S.ty && p.eng);
    seek.t = gapC();
    say('Livré. Acompte : ' + eur(adv) + ". Le reste dépend de ce qu'il vivra.", 1);
    rebuild();
    save();
    draw();
  }
  function follow() {
    for (const s of S.sold) {
      if (s.step > 1) continue;
      const c = CL(s.k);
      if (!c) {
        s.step = 2;
        continue;
      }
      const who = c.n.split(',')[0],
        b = S.book.find((x) => x.id == s.id),
        nt = (t) => {
          t = who + ' : ' + t;
          if (b && !b.notes.includes(t)) b.notes.push(t);
        },
        perf = s.okF && s.okH && s.okL !== false;
      if (s.step == 0 && S.t > s.t0 + 10) {
        s.step = 1;
        s.m1 = perf
          ? s.nrp > 0
            ? '« Exactement ce que je voulais, et ' + nrL(c.nr.a.slice(0, 1)) + ' en plus. »'
            : s.nrp < 0
              ? "« Elle fait tout ce qu'il faut. J'aurais préféré " + nrL(c.nr.a.slice(0, 1)) + ', tant pis. »'
              : '« Exactement ce que je voulais. »'
          : s.rc
            ? '« À sec au bout de ' + s.rc + " km. J'avais dit " + c.ray + '. »'
            : s.okL === false
              ? '« ' +
                (s.mq
                  ? {
                      kg: "J'ai failli y laisser mon dos. J'avais dit : légère.",
                      db: "Toute la rue s'est levée. J'avais dit : sans bruit.",
                      cf: "Je tremble encore. J'avais dit : du confort.",
                    }[s.mq]
                  : c.conso
                    ? "Elle boit comme un trou. J'avais dit : chaque litre."
                    : c.req
                      ? c.req[2]
                      : 'Elle est trop haute, on dirait une camionnette.') +
                ' »'
              : !s.okH
                ? s.near
                  ? "« Dans la côte, c'est un peu juste. »"
                  : '« Je monte la côte au pas. »'
                : s.near
                  ? '« Un poil lent à mon goût. »'
                  : '« Les autres me doublent en souriant. »';
        nt(s.m1);
        say(who + ' : ' + s.m1, 0, 7000);
        draw();
        save();
      }
      if (s.step == 1 && S.t > s.t0 + s.dur) {
        s.step = 2;
        if (b) b.km += s.km;
        if (s.broken) {
          s.m2 = 'Panne à ' + km(s.km) + ' : ' + CAS(s) + '.';
          s.sav = 1;
          mood(c, -1.5);
          if (SPO9().cur?.pa) say(spoFin(0, 'un de tes clients est tombé en panne, le contrat est rompu.'), 0, 9000);
          suite(c, 0);
          S.brk[s.broken] = 1;
          know(8);
          const fl = S.fleet.find((q) => q.id == s.id);
          if (fl) fl.broken = 1;
          Snd.fx('bad');
        } else {
          const g = perf ? s.rest : s.near ? s.rest * 0.6 : s.rest * 0.25;
          pay(-Math.round(g));
          S.rep += perf ? 2 : s.near ? 1 : -1;
          s.m2 = km(s.need) + ' sans panne. ' + (perf ? 'Solde payé : ' : 'Il ne paie pas tout : ') + eur(g) + '.';
          Snd.fx('coin');
          mood(c, perf ? 1 : s.near ? 0 : -1);
          if (perf) {
            S.done.content = 1;
            S.sat[s.ty] = (S.sat[s.ty] || 0) + 1;
            S.st.ok = (S.st.ok || 0) + 1;
            /* une machine neuve apprend plus qu'une copie */
            know((10 + 2 * rk(s.ty)) * (s.nv ?? 1));
            ouvre9(s.ty);
          } else know(4 * (s.nv ?? 1));
          suite(c, perf);
        }
        if (s.km >= 100) S.done.tient = 1;
        S.rep = Math.max(0, S.rep);
        nt(s.m2);
        say(who + '. ' + s.m2, 0, 8000);
        draw();
        save();
      }
    }
  }
  const savc = (s) => Math.round(20 * CM[s.ty]);
  function sav(i, ok) {
    const s = S.sold[i];
    if (!s?.sav) return;
    s.sav = 0;
    {
      const c = CL(s.k);
      if (c) mood(c, ok ? 1.5 : -1.5);
    }
    const fl = S.fleet.find((q) => q.id == s.id);
    if (fl && ok) fl.broken = 0;
    if (ok) {
      pay(savc(s) - Math.round(s.rest * 0.5));
      s.m2 += ' Réparé à tes frais, la moitié du solde est payée.';
      S.rep++;
    } else {
      s.m2 += ' Tu as refusé la réparation.';
      S.rep = Math.max(0, S.rep - 3);
    }
    save();
    draw();
  }
  const tuneC = (k) => Math.ceil((1 - S.mach[k]) * (k == 'tour' ? 480 : 620) * 0.2);
  const cupsN = () => Object.values(S.wins).reduce((a, b) => a + b, 0) + (S.cups || 0);
  function nextStage() {
    const n = S.stage + 1,
      q = STAGE[n];
    if (!q || !q[3]()) return;
    const ch = n == 4 && CHA[S.cha | 0];
    if (ch) {
      if (S.money < ch[1]) return;
      pay(ch[1]);
      S.cha = (S.cha | 0) + 1;
      Snd.fx('done');
      say(ch[0] + ' : ' + ch[2], 0, 8000);
      save();
      return draw();
    }
    if (S.money < q[1]) return;
    pay(q[1]);
    S.stage = n;
    const ty = TY[n - 1];
    refill(ty);
    Snd.fx('done');
    say(q[0] + ' est à toi. ' + q[2], 0, 9000);
    if (!S.prest && !S.lab && !S.eng?.todo.length) setType(ty);
    openTab('');
    save();
  }

  /* ---------- conduite et courses ---------- */
  const ROK = {},
    D = { th: 0, br: 0, st: 0, keys: {} };
  let EV = null;
  const chS = (t) => (S.ch[t] ??= { div: 0, sais: 1, ev: 0, pts: [0, 0, 0, 0], log: [] }),
    evt = () => {
      const v = Plus.event(S.ty, chS(S.ty));
      v.laps = tours9(S.ty, v.tr, 1);
      return v;
    };
  function champ() {
    const v = evt(),
      c = chS(S.ty);
    if (!Plus.legal(v, S.eng.set)) return say('Refusé au contrôle : ' + Plus.RULE[v.rule](v) + '.', 1, 5000);
    EV = { ...v, div: c.div, plus: c.plus || 0 };
    ride(1);
  }
  const LOOK = {
    velo: [
      { lw: 6, gd: 2, se: 3, rv: 8 },
      { lw: 5, gd: 8, se: 6, rv: 6 },
      { lw: 7, gd: 5, se: 4, rv: 9 },
    ],
    mob: [
      { lw: 9, rv: 9, se: 3, gd: 2, fo: 4, qu: 7 },
      { lw: 8, rv: 8, se: 7, gd: 8, fo: 7, qu: 3 },
      { lw: 10, rv: 10, se: 5, gd: 5, fo: 5, qu: 5, mf: 1 },
    ],
    moto: [
      { lw: 9, rv: 9, gd: 1, se: 4, qu: 8 },
      { lw: 7, rv: 6, gd: 8, se: 6, qu: 4 },
      { lw: 8, rv: 8, gd: 4, se: 5, qu: 6, mf: 1 },
    ],
    auto: [{}, {}, {}],
  };
  const COURSE = {
    velo: 'Course de vélos à moteur',
    mob: 'Course de mobylettes',
    moto: 'Course de motos',
    auto: 'Course de voitures',
    trip: 'Course de triporteurs',
    scoot: 'Course de scooters',
    side: 'Course de side-cars',
    tond: 'Course de tondeuses',
    quad: 'Course de quads',
    bug: 'Course de buggys',
    util: 'Course de fourgons',
    trac: 'Course de tracteurs',
    cam: 'Course de camions',
    bus: "Course d'autobus",
    camp: 'Course de camping-cars',
    semi: 'Course de semi-remorques',
    sup: 'Course de supercars',
    mono: 'Grand prix',
    crea: 'Concours des carrossiers',
  };
  /* ---------- écurie : des pilotes que tu paies courent avec tes véhicules rangés ---------- */
  const PIL = {
      rap: ['Tête brûlée', 'Le plus rapide, mais il finit souvent dans le décor.', 1.3, 0.035, 0.13],
      reg: ['Régulier', 'Rarement premier, presque jamais dans le fossé.', 1, 0, -0.035],
      plu: ['Roi de la pluie', 'Imbattable sur le mouillé et dans la neige. Ordinaire au sec.', 1.1, -0.01, 0],
      mec: ['Mécano', "Ménage la mécanique : le moteur s'use deux fois moins.", 1.05, -0.012, -0.01],
      ble: ['Débutant', "Lent pour l'instant. Coûte peu et apprend vite.", 0.6, -0.05, 0.03],
    },
    PNOM =
      'Ange Bianca Corto Dalia Enzo Fausta Gino Hilda Igor Jade Kolia Luce Milo Nora Orso Paola Rino Sacha Tess Umberto Vera Willy Xenia Yann Zita'.split(
        ' ',
      );
  const ecu = () => (S.ecu ??= { L: [], nx: S.t + 150, c: {}, log: [], n: 3 }),
    pilNew = () => {
      const K = Object.keys(PIL),
        t = K[(Math.random() * K.length) | 0];
      return {
        n: PNOM[(Math.random() * PNOM.length) | 0],
        t,
        sk: t == 'ble' ? 0.05 : Math.round((0.2 + Math.random() * 0.4) * 100) / 100,
        c: 0,
        v: 0,
      };
    },
    pilV = (p) => p.mid && S.park.find((q) => q.mid === p.mid),
    pilW = (p) => {
      const v = pilV(p);
      return Math.round(16 * PIL[p.t][2] * (1 + (p.sk || 0)) * (v ? CM[v.frame.ty] ** 0.72 : 1));
    },
    pilHire = (p) => Math.round(140 * PIL[p.t][2] * (1 + p.sk) * [1, 1, 2, 5, 12][Math.min(4, S.stage)]),
    ecuC = (ty) => (ecu().c[ty] ??= { div: 0, sais: 1, ev: 0, pts: [0, 0, 0, 0] });
  const pilKo = (p) => {
    const v = pilV(p);
    return !v
      ? 'Donne-lui un véhicule.'
      : v.out
        ? 'En course.'
        : !v.eng || v.eng.todo?.length
          ? "Son véhicule n'a pas de moteur."
          : Sim.broken(v.eng.w)
            ? 'Son véhicule est en panne.'
            : v.frame.rd
              ? 'Sa tôle est au redressage.'
              : dmg(v.frame) > 0.8
                ? 'Trop cabossé pour courir.'
                : v.frame.fs
                  ? 'Son véhicule est en vente.'
                  : '';
  };
  function ecuTick(dt) {
    const E = S.ecu;
    if (!E?.L.length) return;
    const c = (E.L.reduce((a, p) => a + pilW(p), 0) * dt) / 60;
    if (S.money > c) S.money -= c;
    else if (!E.imp) {
      E.imp = 1;
      say("Plus d'argent pour les pilotes : ils ne courent plus.", 0);
    }
    if (S.money > c * 50) E.imp = 0;
    for (const v of S.park) if (v.out && v.out.p >= 0 && S.t > v.out.t) ecuBack(v);
    if (S.t < E.nx) return;
    E.nx = S.t + 260;
    if (E.imp) return;
    let n = 0;
    for (const p of E.L) {
      if (pilKo(p)) continue;
      const v = pilV(p);
      v.out = { t: S.t + 55 + n * 6, p: E.L.indexOf(p) };
      SRC.set(v, 'route');
      RQ.all = 1;
      n++;
    }
    if (n) {
      say(
        n > 1 ? n + ' pilotes partent courir.' : pilV(E.L.find((p) => pilV(p)?.out)).frame.nm || E.L.find((p) => pilV(p)?.out).n + ' part courir.',
        1,
      );
      if (tab == 'essai') draw();
    }
  }
  /* le résultat vient des mêmes calculs que tes propres chronos */
  function ecuBack(v) {
    const E = ecu(),
      p = E.L[v.out.p];
    delete v.out;
    SRC.set(v, 'route');
    RQ.all = 1;
    if (!p || !v.eng) return;
    const ty = v.frame.ty,
      c = ecuC(ty),
      ev = Plus.event(ty, c),
      q = PIL[p.t],
      mou = ev.wx == 'pluie' || ev.wx == 'neige',
      o = { wet: mou ? 0.8 : 0, sn: ev.wx == 'neige' ? 1 : 0 },
      sk = 0.93 + 0.1 * p.sk + q[3] + (p.t == 'plu' && mou ? 0.07 : 0) - dmg(v.frame) * 0.08,
      tr = ev.tr,
      w = v.eng.w,
      use = (w.p + w.b + (w.s || 0)) / 3,
      me = lapSim(ty, v.eng.real || v.eng.set, tr, Math.min(1.1, sk), o) * (1 + 0.12 * use) * (1 + (Math.random() - 0.5) * 0.03),
      R = grille(ty, v.eng.real || v.eng.set, tr, { div: c.div, plus: Math.min(4, c.sais) }).map(
        (x, i) => lapSim(ty, x.s, tr, [1, 0.985, 0.96][i] + 0.012 * c.div, o) * (1 + (Math.random() - 0.5) * 0.035),
      );
    let pl = 1 + R.filter((t) => t < me).length;
    const risk = clamp(0.07 + q[4] + (mou && p.t != 'plu' ? 0.05 : 0) + 0.03 * c.div, 0.01, 0.4),
      cr = Math.random() < risk,
      u = (0.018 + Math.random() * 0.02) * (p.t == 'mec' ? 0.5 : 1);
    for (const k in w) w[k] = Math.min(0.985, w[k] + u * (k == 'k' ? 1.2 : 1));
    const T = Roads.trace(tr),
      km1 = (T.L / 1000) * ev.laps * 3;
    v.eng.km += km1;
    v.frame.km += km1;
    v.frame.mud = clamp((v.frame.mud || 0) + (mou ? 0.5 : 0.12), 0, 1);
    let t = '';
    if (cr) {
      const i = [0, 0, 2, 3, 1][(Math.random() * 5) | 0],
        f = 0.25 + Math.random() * 0.6;
      v.frame.dg ??= [0, 0, 0, 0];
      v.frame.dg[i] = Math.min(1, v.frame.dg[i] + f);
      if (f > 0.55) {
        pl = 4;
        t = ' Sortie de route, abandon.';
      } else {
        pl = Math.min(4, pl + 1);
        t = ' Un choc à ' + ZCH[i] + '.';
      }
    }
    const P = [10, 6, 4, 2],
      g = Math.round(RACE[ty][1] * [0.55, 0.26, 0.1, 0][pl - 1] * (1 + 0.5 * c.div));
    if (g) pay(-g);
    c.pts[0] += P[pl - 1];
    const L = [0, 1, 2].sort((a, b) => R[a] - R[b]),
      z = P.filter((_, i) => i != pl - 1);
    L.forEach((r, i) => (c.pts[r + 1] += z[i]));
    c.ev++;
    p.c++;
    if (pl == 1) {
      p.v++;
      S.rep += 1;
    }
    p.sk = Math.min(1, p.sk + (p.t == 'ble' ? 0.045 : 0.014));
    let s = p.n + ', ' + TN[ty].toLowerCase() + ' : ' + (pl == 1 ? 'victoire' : pl + 'e') + (g ? ', ' + eur(g) : '') + '.' + t;
    if (c.ev >= 5) {
      const rk = 1 + c.pts.slice(1).filter((x) => x > c.pts[0]).length,
        pr = Math.round(RACE[ty][1] * [2.2, 1, 0.4, 0][rk - 1] * (1 + c.div * 0.7));
      if (pr) pay(-pr);
      s += rk == 1 ? ' Champion de la saison !' : ' Saison finie ' + rk + 'e.';
      if (pr) s += ' Prime : ' + eur(pr) + '.';
      if (rk == 1) {
        S.cups = (S.cups || 0) + 1;
        if (c.div < 3) c.div++;
        press('Un titre pour ton écurie', p.n + ' est champion de ' + TN[ty].toLowerCase() + '.');
        S.rep += 4;
      }
      c.sais++;
      c.ev = 0;
      c.pts = [0, 0, 0, 0];
    }
    E.log.unshift(s);
    if (E.log.length > 6) E.log.length = 6;
    know(pl == 1 ? 5 : 2);
    if (g) Snd.fx('coin');
    say(s, 0, 6000);
    save();
    if (tab == 'essai') draw();
  }
  const ecuUI = () => {
    const E = ecu(),
      n = Math.max(0, Math.ceil((E.nx - S.t) / 60));
    if (S.stage < 2 && !S.libre) return '<p class="c">Une écurie se monte à partir de la mobylette.</p>';
    const free = S.park.filter((v) => !v.frame.rep && v.eng && !v.eng.todo?.length);
    return (
      (E.L.length
        ? `<div class="cpt"><div><b>${n} min</b><span>prochaine course</span></div><div><b>${E.L.reduce((a, p) => a + p.v, 0)}</b><span>victoires</span></div><div><b>${eur(E.L.reduce((a, p) => a + pilW(p), 0))}</b><span>par minute</span></div></div>`
        : '<p class="c">Embauche un pilote, donne-lui un véhicule rangé : il court tout seul, gagne des primes, et parfois te le ramène cabossé.</p>') +
      deck([
        ...E.L.map((p, i) => {
          const v = pilV(p),
            ko = pilKo(p),
            c = v && ecuC(v.frame.ty);
          return `<div class="fiche ${v && !ko ? 'bon' : ''}"><h3>${p.n}<span>${PIL[p.t][0].toLowerCase()}</span></h3><p>${PIL[p.t][1]}</p><div class="pb"><div style="width:${Math.round(p.sk * 100)}%"></div></div><p class="s">Pilotage ${Math.round(p.sk * 100)} %, ${p.c} courses, ${p.v} victoires. ${eur(pilW(p))} par minute.</p>${v ? `<p>${esc(vname(v))}, division ${Plus.DIV[c.div]}, ${c.pts[0]} points après ${c.ev} manche${c.ev > 1 ? 's' : ''}.</p>` : ''}${ko ? `<p class="${v && !v.out ? 'bad' : ''}"><b>${ko}</b></p>` : ''}${
            v?.out
              ? ''
              : `<div class="pars z">${
                  free
                    .filter((q) => !q.out && (q === v || !E.L.some((o) => o !== p && pilV(o) === q)))
                    .slice(0, 8)
                    .map((q) => `<button data-a="pilv:${i}:${pid(q)}" aria-pressed="${q === v}">${esc(vname(q))}</button>`)
                    .join('') || '<span class="s">Range un véhicule prêt à rouler pour le lui confier.</span>'
                }</div>`
          }<div class="row">${v && dmg(v.frame) > 0.05 && !v.out && !v.frame.rd ? btn('pilr:' + i, `Redresser la tôle<i>${eur(redC(v.frame))}</i>`, { off: S.money < redC(v.frame) }) : ''}${btn('pilx:' + i, 'Se séparer de lui')}</div></div>`;
        }),
        ...(E.L.length < 5
          ? (E.cd ??= [pilNew(), pilNew()]).map(
              (p, i) =>
                `<div class="fiche"><h3>${p.n} cherche un volant<span>${eur(pilHire(p))}</span></h3><p><b>${PIL[p.t][0]}.</b> ${PIL[p.t][1]}</p><p class="s">Pilotage ${Math.round(p.sk * 100)} %.</p>${btn('pilh:' + i, 'Embaucher', { go: 1, off: S.money < pilHire(p) })}</div>`,
            )
          : []),
      ]) +
      (E.log.length ? `<div class="jr">${E.log.map((t) => `<p>${t}</p>`).join('')}</div>` : '')
    );
  };
  /* numéro de course sur le véhicule d'un pilote */
  const plaque = (o, p) => {
    const E = S.ecu,
      i = E ? E.L.findIndex((q) => q.mid && q.mid === p.mid) : -1,
      n = i < 0 ? 0 : 11 + i * 12;
    if (o.nu === n) return;
    o.nu = n;
    if (o.nq) {
      o.nq.removeFromParent();
      o.nq = null;
    }
    if (!n) return;
    const g = new THREE.Group(),
      ty = p.frame.ty,
      k = stK(ty),
      L = World.DLT[ty],
      y = { cam: 1.35, bus: 0.95, camp: 1.1, semi: 1.5, util: 0.95, trac: 0.95, tond: 0.6, quad: 0.62, mono: 0.5, bug: 0.55 }[ty] || 0.72,
      two = L[2] < 0.4;
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(two ? 0.36 : 0.5, two ? 0.3 : 0.42), World.numero(n));
      m.position.set({ cam: 0.9, trac: 0.7, mono: 0 }[ty] ?? (two ? -0.5 : 0) * k, (two ? 1.02 : y) * k, s * (L[2] * k + (two ? 0.12 : 0.035)));
      if (s < 0) m.rotation.y = Math.PI;
      g.add(m);
    }
    o.g.add(g);
    o.nq = g;
  };
  /* ---------- chronos : seul contre son propre fantôme ---------- */
  let CHR = null; /* circuits de course par véhicule : [nom, victoires pour y entrer, prime] */
  const TRK = (ty) =>
    ({
      velo: [
        ['village', 0, 1],
        ['pistek', 0, 0.9],
        ['bois', 1, 1.3],
      ],
      tond: [
        ['pistek', 0, 1],
        ['pisteq', 1, 1.3],
        ['village', 3, 1.6],
      ],
      quad: [
        ['pisteq', 0, 1],
        ['pistek', 1, 1.15],
        ['bois', 3, 1.6],
      ],
      bug: [
        ['pisteq', 0, 1],
        ['pistet', 2, 1.4],
        ['plaine', 4, 1.7],
      ],
      trac: [
        ['pisteq', 0, 1],
        ['pisteo', 2, 1.4],
      ],
      util: [
        ['pisteo', 0, 1],
        ['col', 1, 1.15],
        ['pistet', 2, 1.4],
        ['plaine', 4, 1.6],
      ],
    })[ty] ||
    (['mob', 'scoot', 'trip'].includes(ty)
      ? [
          ['village', 0, 1],
          ['pistek', 0, 1],
          ['bois', 1, 1.25],
          ['corniche', 3, 1.7],
        ]
      : ['cam', 'bus', 'camp', 'semi'].includes(ty)
        ? [
            ['pisteo', 0, 1],
            ['pistev', 2, 1.4],
            ['pistel', 5, 1.9],
          ]
        : ty == 'mono' || ty == 'sup' || ty == 'crea'
          ? [
              ['pistev', 0, 1],
              ['pistet', 0, 1.1],
              ['pisteo', 1, 1.1],
              ['pistel', 3, 1.5],
              ['pistew', 5, 2],
            ]
          : [
              ['col', 0, 1],
              ['village', 0, 0.8],
              ['pistet', 1, 1.2],
              ['bois', 1, 1.15],
              ['plaine', 2, 1.4],
              ['corniche', 4, 1.7],
              ['pistev', 5, 1.9],
              ['pistel', 7, 2.3],
              ['pistew', 9, 2.8],
            ]);
  /* combien de tours : on vise une durée, et chaque circuit a la sienne */
  const forN = () => clamp(S.rf ?? 1, 0, 2),
    tours9 = (ty, tr, f) => {
      const T = refT(tr, ty)[1],
        q = FOR9[f];
      return clamp(Math.round(q[1] / T), T > 170 ? [2, 2, 4][f] : q[3], 40);
    };
  const trkOf = (ty) => {
    const L = TRK(ty),
      k = S.trc?.[ty],
      q = L.find((x) => x[0] == k);
    return q && (S.libre || (S.wins[ty] || 0) >= q[1]) ? q : L[0];
  };
  /* plus les adversaires sont forts, plus la prime monte */
  const primeK = (ty) => 1 + 0.15 * Math.max(0, gri(ty)),
    rdN = (v) => +v.toPrecision(2),
    courseP = (ty) => {
      const [f, a, b] = RACE[ty],
        [tr, , k] = trkOf(ty),
        z = FOR9[forN()][2],
        p = primeK(ty) * z;
      return [rdN(f * k * z), rdN(a * k * p), rdN(b * k * p), tr];
    };
  const TRN = {
      bois: ['Le bois', 'Étroit et sinueux entre les arbres. La reprise compte plus que la vitesse.'],
      plaine: ['La grande plaine', 'De longues lignes droites. Il faut de la vitesse, et un moteur qui tient la chaleur.'],
      corniche: ['La corniche', 'Une montée raide, des épingles, puis une descente qui use les freins.'],
      village: ['Le village', 'Route de campagne, étroite, une longue côte.'],
      col: ['Le col', 'Nationale large, lacets et grande descente.'],
      pistev: ['Circuit de Corvane', "Large et rapide : une ligne droite de 700 m, puis des courbes à fond. La puissance et l'air décident."],
      pistet: ['Circuit de Vallombre', "Court, en forêt, tout en enchaînements. L'appui, les pneus et les freins font la différence."],
      pistel: ['Grand Prix de Brisco', 'Le plus long, avec du relief. Il faut tout à la fois, et une machine qui tient.'],
      pistek: ['Karting de la gare', 'Tout petit, tout serré. La reprise et la maniabilité font tout, la vitesse rien.'],
      pisteo: ['Ovale des routiers', "Immense et large : même un semi-remorque y double. Il faut de l'élan, et des freins qui tiennent."],
      pisteq: ['La carrière', 'Une piste en terre, avec des montées et des bosses. Les crampons y sont rois.'],
      pistew: ["L'anneau des Crêtes", 'Presque cinq kilomètres de relief et de courbes rapides. Le circuit que les grosses machines attendaient.'],
      piste: ["Piste d'essai", 'Enrobé neuf. Il faut louer la séance.'],
      pistec: ['Ton circuit', 'Celui que tu as dessiné.'],
    },
    trP = (k, t) => (k == 'piste' ? PGL(t) : k),
    gkey = (k, t) => k + '.' + t;
  /* un pilote de référence fait le tour : même physique que la tienne, sans la route à l'écran */
  const LAP = new Map();
  function lapSim(ty, set, tr, sk = 1, o = {}) {
    const T = Roads.trace(tr),
      s = Sim.full(ty, set),
      e = Sim.start(),
      w = Sim.fresh(),
      g = Sim.grip(s, o.wet || 0, o.sn || 0) * (tr.startsWith('piste') ? 1.12 : 1);
    e.wet = o.wet || 0;
    e.sn = o.sn || 0;
    e.te = T.terre;
    const k9 = Sim.prep(ty, s, o.load || 0),
      tn9 = latMax(k9, 1, 15) / 10.7;
    let v = 0,
      p = 4,
      t = 0;
    const dt = 0.1;
    while (p < T.L + 6 && t < 900) {
      const a = T.at(p);
      let lim = 1e9;
      for (const d of [4, 4 + v * 0.8, 4 + v * 1.6, 4 + v * 2.6]) {
        const c = Math.abs(T.at(p + d).cur);
        lim = Math.min(lim, Math.sqrt((6.2 * tn9 * g * sk * sk) / Math.max(0.004, c) + 2 * 3.2 * Math.max(0, d - 6)));
      }
      v = Sim.step(ty, s, w, e, v, a.slope, o.load || 0, v < lim ? 1 : 0, v > lim * 1.08, dt);
      if (sk < 1) v -= v * (1 - sk) * dt * 0.06;
      for (const k in w) w[k] = 0;
      p += v * dt;
      t += dt;
    }
    return t;
  }
  const refT = (k, ty) => {
    const tr = trP(k, ty),
      id = tr + ty + (tr == 'pistec' ? JSON.stringify([S.cir?.P || 0, cirI(), S.cir?.sol]) : '');
    let q = LAP.get(id);
    if (!q)
      LAP.set(
        id,
        (q = [
          [2, 0.9],
          [1, 0.95],
          [0, 1],
        ].map(([i, sk]) => lapSim(ty, RIV[ty][i], tr, sk))),
      );
    return q;
  };
  const medal = (k, ty) => {
    const g = S.gho?.[gkey(k, ty)];
    if (!g) return 0;
    const R = refT(k, ty);
    return g.t <= R[2] ? 3 : g.t <= R[1] ? 2 : g.t <= R[0] ? 1 : 0;
  };
  function chrono(k) {
    if (!ready()) return say('Il faut un véhicule prêt.', 1);
    if (k == 'piste' && !(S.pis && S.pis.t > S.t && LOC[S.ty] <= S.pis.p * 1.01) && S.money < LOC[S.ty])
      return say('Il te manque ' + eur(LOC[S.ty] - S.money) + ' pour louer la piste.', 1);
    if (k == 'pistec' && S.cir?.pub) return say("Ton circuit est ouvert au public. Ferme-le d'abord.", 1);
    const pr = k == 'pistec' ? cirPr() : 0;
    if (S.money < pr) return say('Il te manque ' + eur(Math.ceil(pr - S.money)) + '.', 1);
    CHR = { k, tr: trP(k, S.ty), p: k == 'piste' && !(S.pis && S.pis.t > S.t) ? LOC[S.ty] : pr };
    ride(0);
  }
  function chrTick(dt) {
    const q = D.ch,
      v = D.v;
    if (v > 0.3) q.on = 1;
    if (q.on) q.t += dt;
    if (q.on && (q.n -= dt) <= 0) {
      q.n += 0.25;
      q.rec.push(Math.round(D.s * 10), Math.round(D.u * 20));
    }
    const g = q.gh,
      m = q.gm;
    if (m) {
      const i = q.t / 0.25,
        a = Math.floor(i),
        d = g.d,
        n = d.length / 2;
      if (a < n - 1) {
        const f = i - a,
          s = (d[a * 2] + (d[a * 2 + 2] - d[a * 2]) * f) / 10,
          u = (d[a * 2 + 1] + (d[a * 2 + 3] - d[a * 2 + 1]) * f) / 20,
          z = RD.at(s),
          v2 = (d[a * 2 + 2] - d[a * 2]) / 2.5;
        m.visible = Math.abs(s - D.s) > 2.2 || Math.abs(u - D.u) > 1.2;
        m.position.copy(z.p).addScaledVector(V(-z.t.z, 0, z.t.x), u);
        m.position.y += 0.07;
        heading(m, z, Sim.car(D.ty) || m.front ? 0 : clamp(-z.cur * v2 * v2 * 0.065, -0.6, 0.6));
        for (const w of m.wheels) w.rotation.z -= (v2 / ((w.R9 || m.R) * m.k)) * dt;
      } else m.visible = false;
      while (q.p < n - 1 && d[q.p * 2] < D.s * 10) q.p++;
      q.df = q.t - q.p * 0.25;
    }
    if ((q.h = (q.h || 0) - dt) < 0) {
      q.h = 0.1;
      $('pos').textContent = secs1(q.t) + (g && D.s > 25 ? '  ' + (q.df > 0 ? '+' : '−') + num(Math.abs(q.df), 1) : '');
    }
  }
  const secs1 = (t) => (t < 60 ? num(t, 1) + ' s' : Math.floor(t / 60) + ':' + num(t % 60, 1).padStart(4, '0'));
  /* la grille de départ : ton temps contre celui que font les trois machines adverses */
  const qlOk = (tr) => S.qf && S.qf.ty == S.ty && S.qf.tr == tr && S.qf.id == S.eng?.id;
  function qualFin(t) {
    const tr = D.ch.k,
      G9 = grille(D.ty, S.eng.real, tr, { win: gri(D.ty), div: 0, plus: 0, cc: 0 }),
      L = G9.map((g) => tourR(D.ty, g.s, tr, g.sk));
    S.qf = { ty: D.ty, tr, id: S.eng.id, t: Math.round(t * 100) / 100, p: 1 + L.filter((x) => x < t).length };
    const b = Math.min(...L);
    return S.qf.p == 1
      ? 'Pole position, ' + secs1(t) + ', ' + num(b - t, 1) + ' s devant le deuxième. Inscris-toi à la course.'
      : 'Qualifié ' + S.qf.p + 'e en ' + secs1(t) + ', à ' + num(t - b, 1) + ' s de la pole. Inscris-toi à la course.';
  }
  function chrFin(full) {
    const q = D.ch;
    if (q.ql && full) q.qt = qualFin(q.t);
    if (q.gm) World.trash(q.gm);
    if (!full) {
      S.crm = 'Tour abandonné.';
      return;
    }
    const key = gkey(q.k, D.ty),
      o = S.gho?.[key],
      m0 = medal(q.k, D.ty);
    if (o && o.t <= q.t) {
      S.crm = secs1(q.t) + ', à ' + num(q.t - o.t, 1) + ' s de ton record.';
      return;
    }
    (S.gho ??= {})[key] = { t: Math.round(q.t * 100) / 100, id: S.eng.id, set: S.eng.set, d: q.rec };
    const K = Object.keys(S.gho);
    if (K.length > 48) delete S.gho[K[0]];
    const m1 = medal(q.k, D.ty),
      P = [0, 0.4, 1, 2.4],
      w = Math.round(RACE[D.ty][2] * (P[m1] - P[m0]));
    S.crm =
      'Nouveau record : ' +
      secs1(q.t) +
      (o ? ', ' + num(o.t - q.t, 1) + ' s de mieux' : '') +
      '.' +
      (m1 > m0 ? ' Médaille ' + ['', 'de bronze', "d'argent", "d'or"][m1] + ', ' + eur(w) + '.' : '');
    if (m1 > m0) {
      pay(-w);
      know(4 * m1);
      S.rep += m1;
      Snd.fx('done');
    }
    note('Chrono, ' + TRN[q.k][0].toLowerCase() + ' : ' + secs1(q.t) + '.');
  }
  const medS = (n, on) => `<i class="med m${n} ${on ? 'on' : ''}"></i>`;
  /* une sortie sur ton circuit : tours, sol, avec ou sans adversaires */
  let CRS = null;
  const CLA = [1, 2, 3, 5, 10, 20, 50, 0],
    CME = [
      ['', 'Naturel'],
      ['sec', 'Sec', 'psol', 25],
      ['pluie', 'Pluie', 'peau', 12],
      ['eau', 'Mouillé', 'peau', 8],
      ['neige', 'Neige', 'pnei', 40],
    ],
    cLa = () => S.cir?.la ?? 3,
    cMe = () => CME.find((q) => q[0] == (S.cir?.me || '') && (!q[2] || tec(q[2]))) || CME[0],
    cirPr = () => (cMe()[2] ? cMe()[3] * CM[S.ty] : 0);
  const cirPx = () => {
    const T = Roads.trace('pistec'),
      n = cLa() || 3,
      km9 = (n * T.L) / 1000,
      b = RACE[S.ty][1] * Math.min(1.6, 0.12 + km9 * 0.06) * primeK(S.ty);
    return [rdN(b * 0.3), rdN(b), rdN(b * 0.4), 'pistec'];
  };
  const cirMaj = () => {
    cirG(S.cir?.P || CP0);
    if (SM) {
      delete SM.pistec;
      delete SM.eaupistec;
    }
    ROK.pistec = 0;
    for (const k in S.gho || {}) if (k.startsWith('pistec.')) delete S.gho[k];
    if (S.cir) S.cir.bt = {};
  };
  function cirGo(course) {
    if (!ready()) return say('Il faut un véhicule prêt.', 1);
    if (S.cir?.pub) return say("Ton circuit est ouvert au public. Ferme-le d'abord.", 1);
    const px = course ? cirPx() : [0, 0, 0, 'pistec'],
      p = cirPr() + px[0];
    if (S.money < p) return say('Il te manque ' + eur(Math.ceil(p - S.money)) + '.', 1);
    S.cir ??= { P: CP0 };
    CRS = { rc: px, la: course ? cLa() || 3 : cLa() || 9999, p: cirPr(), course };
    INT = null;
    ride(course ? 1 : 0);
  }
  /* chaque passage sur la ligne : le temps du tour, le meilleur, l'écart */
  function pratTick(dt) {
    const q = D.pr;
    q.t += D.v > 0.3 || q.t ? dt : 0;
    const n = Math.floor((D.s - 6) / RD.L);
    if (n > q.n) {
      const lt = q.t - q.t0;
      q.t0 = q.t;
      q.n = n;
      q.L.push(lt);
      const b = q.b;
      q.b = Math.min(q.b ?? 1e9, lt);
      q.f = 4;
      q.m = 'Tour ' + n + ' : ' + secs1(lt) + (b ? ' (' + (lt < b ? '−' : '+') + num(Math.abs(lt - b), 1) + ')' : '');
      Snd.fx(b && lt < b ? 'done' : 'beep');
      RD.pi?.tab([
        ['TOUR ' + n, secs1(lt)],
        ['MEILLEUR', secs1(q.b)],
      ]);
    }
    if ((q.h = (q.h || 0) - dt) < 0 && !D.race) {
      q.h = 0.1;
      q.f -= 0.1;
      $('pos').textContent = q.f > 0 ? q.m : 'Tour ' + (n + 1) + (D.laps < 999 ? ' sur ' + D.laps : '') + ', ' + secs1(Math.max(0, q.t - q.t0));
    }
  }
  function pratFin(full) {
    const q = D.pr;
    if (full && !D.race) {
      const lt = q.t - q.t0;
      if (q.L.length < D.laps && lt > 3) {
        q.L.push(lt);
        q.b = Math.min(q.b ?? 1e9, lt);
      }
    }
    if (!q.L.length) return '';
    const o = (S.cir.bt ??= {})[D.ty],
      rec = !o || q.b < o;
    if (rec) S.cir.bt[D.ty] = Math.round(q.b * 100) / 100;
    S.cir.der = { ty: D.ty, L: q.L.slice(-20).map((x) => +x.toFixed(1)), b: q.b };
    return q.L.length + (q.L.length > 1 ? ' tours' : ' tour') + ', meilleur ' + secs1(q.b) + (rec ? ', nouveau record du circuit.' : '.');
  }
  const chrUI = () => {
    if (hasB('cir')) cirG(cirP());
    const ok = ready(),
      T = S.ty,
      L = [
        'village',
        'bois',
        'col',
        ...(Sim.car(T) || T == 'moto' ? ['plaine'] : []),
        ...(T == 'velo' ? [] : ['corniche']),
        ...TRK(T)
          .filter((x) => x[0].startsWith('piste'))
          .filter((x) => (S.wins[T] || 0) >= x[1] || S.libre)
          .map((x) => x[0]),
        ...(pisOk() ? ['piste'] : []),
      ];
    return (
      (S.crm ? `<p class="c"><b>${S.crm}</b></p>` : '') +
      deck([
        ...L.map((k) => {
          const g = S.gho?.[gkey(k, T)],
            R = refT(k, T),
            m = medal(k, T);
          return `<div class="fiche"><h3>${TRN[k][0]}<span>${g ? secs1(g.t) : 'pas de temps'}</span></h3><p>${TRN[k][1]} ${num(Roads.trace(trP(k, T)).L / 1000, 1)} km.</p><div class="meds">${[1, 2, 3].map((n) => `<span>${medS(n, m >= n)}${secs1(R[n - 1])}</span>`).join('')}</div>${g ? `<p class="s">Ton fantôme roule avec la V${g.id}.</p>` : ''}${btn('chrono:' + k, ok ? 'Prendre le départ' + (k == 'piste' && !(S.pis && S.pis.t > S.t) ? `<i>${eur(LOC[T])}</i>` : '') : 'Aucun véhicule prêt', { go: 1, off: !ok })}</div>`;
        }),
        hasB('cir')
          ? ''
          : `<div class="fiche"><h3>Ton circuit à toi<span>${eur(Terrain.K.cir.c)}</span></h3><p>Le bâtiment Circuit d'essai se construit sur tes terrains. Ensuite tu dessines le tracé du bout du doigt, tu y roules gratuitement et tu peux vendre des entrées.</p></div>`,
      ])
    );
  };
  /* ---------- dessiner son circuit ---------- */
  /* taille et sol du circuit */
  const CSZ = [
      ['Mini', 0.75, 0],
      ['Petit', 1, 0],
      ['Moyen', 1.7, 90000],
      ['Grand', 2.5, 240000],
      ['Immense', 3.6, 520000],
      ['Géant', 5, 1100000],
      ['Démesuré', 7, 2400000],
    ],
    /* ta : la taille en place ; tm : la plus grande déjà payée. sz est l'ancien réglage, qui commençait à Petit */
    cirI = () => S.cir?.ta ?? (S.cir?.sz | 0) + 1,
    cirM = () => Math.max(cirI(), S.cir?.tm ?? (S.cir?.sz | 0) + 1),
    cirC = (i) => {
      let c = 0;
      for (let j = cirM() + 1; j <= i; j++) c += CSZ[j][2];
      return c;
    },
    cirK = () => CSZ[cirI()][1],
    cirG = (P, k = cirK()) => Roads.circuit(P, k, S.cir?.sol | 0);
  const CP0 = [
    [28, 148],
    [85, 165],
    [140, 118],
    [118, 58],
    [172, 8],
    [182, -72],
    [120, -132],
    [48, -168],
  ];
  let CDR = null;
  const cirP = () => CDR || S.cir?.P || CP0,
    cirNote = (T = Roads.trace('pistec')) => {
      let v = 0,
        on = 0,
        best = 0,
        run = 0;
      /* sur une grande piste, un virage est plus large mais c'est toujours un virage */
      const k = Math.max(1, cirK());
      for (let i = 0; i < T.N; i++) {
        const c = Math.abs(T.cur[i]) * k;
        if (c > 0.012) {
          if (!on) v++;
          on = 1;
        } else if (c < 0.006) on = 0;
        if (c / k < 0.004) {
          run += T.ds;
          best = Math.max(best, run);
        } else run = 0;
      }
      let y0 = 1e9,
        y1 = -1e9,
        sl = 0;
      for (let i = 0; i < T.N; i++) {
        y0 = Math.min(y0, T.pts[i].y);
        y1 = Math.max(y1, T.pts[i].y);
        sl = Math.max(sl, Math.abs(T.slope[i]));
      }
      const dn = y1 - y0;
      return {
        v,
        best,
        dn,
        sl,
        L: T.L,
        n:
          Math.round((0.35 + Math.min(0.6, T.L / 2400) + Math.min(0.65, v * 0.075) + Math.min(0.4, best / 650) + Math.min(0.3, dn / 90)) * 100) / 100,
      };
    };
  /* deux bouts de piste trop proches, ou un virage impossible */
  const cirKo = (T) => {
    let r = 1e9;
    for (const c of T.cur) r = Math.min(r, 1 / Math.max(1e-4, Math.abs(c)));
    if (r < 11) return 'Un virage est trop serré.';
    for (const p of T.slope) if (Math.abs(p) > 0.17) return 'Une pente est trop raide : 17 % au plus.';
    const st = 3;
    for (let i = 0; i < T.N; i += st)
      for (let j = i + st; j < T.N; j += st) {
        const d = Math.min(j - i, T.N - j + i) * T.ds;
        if (d < 48) continue;
        const a = T.pts[i],
          b = T.pts[j];
        if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 < 27 * 27) return "La piste passe trop près d'elle-même.";
      }
    return '';
  };
  const cirR = () => {
    const n = cirNote();
    return 105 * n.n * (1 + Math.min(1.5, S.rep * 0.006));
  };
  /* refaire la piste coûte le goudron, et la terre qu'on déplace */
  const cirT9 = () => {
      const A = S.cir?.P || CP0,
        B = cirP();
      let m = 0;
      B.forEach((p, i) => (m += Math.abs((p[2] || 0) - (A[i]?.[2] || 0))));
      return 6000 + Math.round(m) * 220;
    },
    chipB = (a, L) =>
      `<div class="pars z">${L.map(([k, t, on, i]) => `<button data-a="${a}:${k}" aria-pressed="${!!on}">${t}${i ? `<i>${i}</i>` : ''}</button>`).join('')}</div>`;
  /* sortir sur son circuit : le temps, l'heure, les tours, puis on y va */
  const cirRoul = () => {
    cirG(S.cir?.P || CP0);
    const ok = ready(),
      n = cLa(),
      px = cirPx(),
      pr = cirPr(),
      g = S.gho?.[gkey('pistec', S.ty)],
      h = S.cir?.nu ?? '';
    if (S.cir?.pub)
      return `<div class="fiche"><h3>Rouler<span>ouvert au public</span></h3><p>Ton circuit est ouvert au public. Ferme-le pour y rouler.</p>${btn('cirpub', 'Fermer au public', { c: 'wide' })}</div>`;
    return `<div class="fiche"><h3>Rouler<span>${S.cir?.bt?.[S.ty] ? 'record ' + secs1(S.cir.bt[S.ty]) : 'aucun temps'}</span></h3><p class="s">Le temps qu'il fait</p><div class="pars z">${CME.map((q) => `<button data-a="${q[2] && !tec(q[2]) ? 'gores:' + q[2] : 'cme:' + q[0]}" aria-pressed="${cMe() == q}">${q[1]}${q[2] && !tec(q[2]) ? '<i>à chercher</i>' : ''}</button>`).join('')}</div><p class="s">L'heure</p>${chipB(
      'cnu',
      [
        ['', 'Naturelle', h === ''],
        ['0', 'Plein jour', h === 0],
        ['1', 'Nuit', h === 1],
      ],
    )}<p class="s">Le nombre de tours</p><div class="pars z">${CLA.map((q) => `<button data-a="cla:${q}" aria-pressed="${n == q}">${q || 'Sans fin'}</button>`).join('')}</div><div class="duo">${btn('claq:-1', '− un tour', { off: n < 2 })}${btn('claq:1', '+ un tour', { off: !n || n > 98 })}</div><p class="s">${n ? `${n} ${n > 1 ? 'tours' : 'tour'}, ${num((n * Roads.trace('pistec').L) / 1000, 1)} km.` : "Tu t'arrêtes quand tu veux."}${pr ? ` Préparer le sol coûte ${eur(pr)} par sortie.` : ''}</p>${btn('icir', ok ? 'Prendre le volant' : 'Aucun véhicule prêt', { go: 1, c: 'wide', off: !ok || S.money < pr })}<div class="duo">${btn('chrono:pistec', `Chrono, un tour${g ? '<i>' + secs1(g.t) + '</i>' : ''}`, { off: !ok || S.money < pr })}${btn('icrs', `Course<i>${eur(px[0])}</i>`, { off: !ok || S.money < px[0] + pr })}</div><p class="s">La course se joue contre trois écuries, en ${n || 3} ${(n || 3) > 1 ? 'tours' : 'tour'}. Victoire : ${eur(px[1])}. Deuxième : ${eur(px[2])}.</p>${S.cir?.der?.ty == S.ty ? `<p class="s">Dernière sortie : ${S.cir.der.L.map(secs1).join(', ')}.</p>` : ''}</div>`;
  };
  const cirUI = () => {
    const T = cirG(cirP()),
      n = cirNote(T),
      ko = cirKo(T),
      i0 = cirI(),
      k = paintCir.k,
      p = cirP()[k],
      c = cirT9(),
      l1 = n.L / cirK();
    return [
      `<div class="fiche"><h3>Le tracé<span>${num(n.L / 1000, 2)} km</span></h3><canvas id="cir" width="560" height="450" aria-label="Plan du circuit"></canvas><canvas id="cirh" width="560" height="120" aria-label="Le relief, du départ à l'arrivée"></canvas><p class="${ko ? 'bad' : ''}">${ko || `${n.v} virages, ${Math.round(n.best)} m de ligne droite, ${Math.round(n.dn)} m de dénivelé${n.sl > 0.01 ? `, ${Math.round(n.sl * 100)} % au plus raide` : ''}. Intérêt pour le public : ${Math.round(Math.min(2, n.n) * 50)} sur 100.`}</p><div class="duo">${btn('cirv:1', '+ un virage', { off: cirP().length >= 14 })}${btn('cirv:-1', '− un virage', { off: cirP().length <= 5 })}</div><p class="s">Le dénivelé</p>${chipB(
        'cirr',
        [
          ['0', 'Plat', n.dn < 1],
          ['1', 'Vallonné'],
          ['2', 'Montagne'],
        ],
      )}<p class="s">${p ? `Point ${k + 1} : ${p[2] || 0} m. Il monte ou il descend, et la piste suit.` : 'Touche un point orange pour le monter ou le descendre. Glisse-le pour changer le tracé.'}</p><div class="duo">${btn('cirh:3', 'Monter de 3 m', { off: !p || (p[2] || 0) >= 120 })}${btn('cirh:-3', 'Descendre de 3 m', { off: !p || (p[2] || 0) <= -120 })}</div><div class="duo">${btn('cirok', CDR ? 'Refaire la piste<i>' + eur(c) + '</i>' : 'Tracé en place', { go: !!CDR, off: !CDR || !!ko || S.money < c })}${btn('cirno', 'Annuler', { off: !CDR })}</div></div>`,
      `<div class="fiche"><h3>La taille<span>${CSZ[i0][0].toLowerCase()}</span></h3><div class="pars z">${CSZ.map((q, i) => `<button data-a="cirsz:${i}" aria-pressed="${i == i0}" ${CDR || S.money < cirC(i) ? 'disabled' : ''}>${q[0]}<i>${num((l1 * q[1]) / 1000, 1)} km${cirC(i) ? ', ' + eur(cirC(i)) : ''}</i></button>`).join('')}</div><p class="s">${CDR ? "Refais d'abord la piste, ou annule." : 'Une taille payée reste à toi : tu peux revenir en arrière quand tu veux. Changer de taille efface les anciens temps.'}</p>${tec('pter') ? btn('cirsol', S.cir?.sol ? "Remettre de l'enrobé<i>" + eur(38000) + '</i>' : 'Passer en terre<i>' + eur(16000) + '</i>', { c: 'wide', off: S.money < (S.cir?.sol ? 38000 : 16000) }) : btn('gores:pter', 'Piste en terre : à chercher', { c: 'wide' })}</div>`,
    ];
  };
  function paintCir() {
    const c = $('cir');
    if (!c) return;
    const g = c.getContext('2d'),
      P = cirP(),
      Z = 1.36,
      X = (x, z) => 280 + z * Z,
      Y = (x) => 398 - x * Z,
      T = Roads.trace('pistec');
    g.fillStyle = '#6f8148';
    g.fillRect(0, 0, 560, 450);
    g.strokeStyle = '#ffffff1c';
    for (let i = 0; i < 640; i += 43) {
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(560, i);
      g.moveTo(i, 0);
      g.lineTo(i, 640);
      g.stroke();
    }
    const way = (w, s) => {
      g.lineWidth = w;
      g.strokeStyle = s;
      g.lineJoin = 'round';
      g.beginPath();
      {
        const k9 = cirK();
        T.pts.forEach((p, i) => (i ? g.lineTo(X(0, p.z / k9), Y(p.x / k9)) : g.moveTo(X(0, p.z / k9), Y(p.x / k9))));
      }
      g.closePath();
      g.stroke();
    };
    way(22, S.cir?.sol ? '#8a6a44' : '#efeadb');
    way(16, S.cir?.sol ? '#a9804f' : '#3a3d40');
    /* la hauteur se lit sur la piste : bleu en bas, rouge en haut */
    {
      const k9 = cirK();
      let y0 = 1e9,
        y1 = -1e9;
      for (const p of T.pts) {
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      const dy = y1 - y0,
        teinte = (p) => `hsl(${210 - (210 * (p.y - y0)) / Math.max(dy, 0.01)} 80% 58%)`,
        st = Math.max(1, Math.round(T.N / 260));
      if (dy > 1)
        for (let i = 0; i < T.N; i += st) {
          const a = T.pts[i],
            b = T.pts[(i + st) % T.N];
          g.lineWidth = 7;
          g.strokeStyle = teinte(a);
          g.beginPath();
          g.moveTo(X(0, a.z / k9), Y(a.x / k9));
          g.lineTo(X(0, b.z / k9), Y(b.x / k9));
          g.stroke();
        }
      const h = $('cirh')?.getContext('2d');
      if (h) {
        h.fillStyle = '#23262a';
        h.fillRect(0, 0, 560, 120);
        const Yh = (y) => 102 - ((y - y0) / Math.max(dy, 12)) * 78;
        h.beginPath();
        h.moveTo(0, 120);
        for (let i = 0; i <= T.N; i += st) h.lineTo((i / T.N) * 560, Yh(T.pts[i % T.N].y));
        h.lineTo(560, 120);
        h.closePath();
        h.fillStyle = '#6f8148';
        h.fill();
        h.lineWidth = 5;
        for (let i = 0; i < T.N; i += st) {
          h.strokeStyle = dy > 1 ? teinte(T.pts[i]) : '#efeadb';
          h.beginPath();
          h.moveTo((i / T.N) * 560, Yh(T.pts[i].y));
          h.lineTo((Math.min(T.N, i + st) / T.N) * 560 + 1, Yh(T.pts[(i + st) % T.N].y));
          h.stroke();
        }
        h.fillStyle = '#f1efe6';
        h.font = '600 20px system-ui, sans-serif';
        h.fillText(Math.round(dy) + ' m', 10, 24);
      }
    }
    g.fillStyle = '#e3e0d4';
    g.fillRect(X(0, -36), Y(-20), 66, 20);
    g.fillStyle = '#fff';
    g.fillRect(X(0, -104), Y(5.5), 4, 11 * Z);
    P.forEach(([x, z], i) => {
      g.beginPath();
      g.arc(X(0, z), Y(x), 18, 0, 7);
      g.fillStyle = paintCir.i === i || paintCir.k === i ? '#fff' : '#f2a51d';
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = '#1b1b1b';
      g.stroke();
      g.fillStyle = '#1b1b1b';
      g.font = '700 17px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(i + 1, X(0, z), Y(x) + 6);
    });
    if (c.on9) return;
    c.on9 = 1;
    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return [(398 - ((e.clientY - r.top) / r.height) * 450) / Z, (((e.clientX - r.left) / r.width) * 560 - 280) / Z];
    };
    c.onpointerdown = (e) => {
      const [x, z] = pos(e),
        Q = cirP();
      let b = -1,
        bd = 30;
      Q.forEach((p, i) => {
        const d = Math.hypot(p[0] - x, p[1] - z);
        if (d < bd) {
          bd = d;
          b = i;
        }
      });
      if (b < 0) return;
      e.stopPropagation();
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      paintCir.i = paintCir.k = b;
      paintCir.x0 = [e.clientX, e.clientY];
      paintCir();
    };
    c.onpointermove = (e) => {
      if (paintCir.i == null) return;
      /* toucher un point le choisit ; il faut vraiment glisser pour le déplacer */
      if (paintCir.x0 && Math.hypot(e.clientX - paintCir.x0[0], e.clientY - paintCir.x0[1]) < 6) return;
      paintCir.x0 = null;
      const [x, z] = pos(e);
      CDR ??= cirP().map((p) => [...p]);
      CDR[paintCir.i] = [Math.round(clamp(x, 16, 275)), Math.round(clamp(z, -178, 178)), CDR[paintCir.i][2] || 0];
      cirG(CDR);
      paintCir();
    };
    c.onpointerup = c.onpointercancel = () => {
      if (paintCir.i == null) return;
      paintCir.i = null;
      Snd.fx('tap');
      draw();
    };
  }
  /* piste louée : départ arrêté, freinage, slalom et grand virage, tout est chronométré */
  const LOC = Sim.TT({ velo: 12, mob: 45, moto: 150, auto: 380 }, 'p'),
    PVT = (t) => Math.min(100, Math.round(Sim.tt({ velo: 25, mob: 40, moto: 70, auto: 80 }, t, 'v') / 5) * 5),
    PG = (t) => (hasB('cir') && (S.pc ?? 1) && !S.cir?.pub ? 'pistec' : PGL(t)),
    PGL = (t) => (Sim.tt({ velo: 30, mob: 48, moto: 95, auto: 100 }, t, 'v') > 80 ? 'pisteg' : 'piste'),
    pisOk = () => S.stage > 1 || S.libre,
    pisFree = () => PG(S.ty) == 'pistec' || (S.pis && S.pis.t > S.t && LOC[S.ty] <= S.pis.p * 1.01);
  let PIS = null;
  const PDS = (t) => (PG(t) == 'pisteg' ? 400 : 200),
    secs = (t) => (t < 60 ? num(t, 1) + ' s' : Math.floor(t / 60) + ' min ' + String(Math.round(t % 60)).padStart(2, '0')),
    MESU = (t) => [
      ['a', '0 à ' + PVT(t) + ' km/h', secs, -1],
      ['q', PDS(t) + ' m départ arrêté', secs, -1],
      ['vm', 'Vitesse maxi', (v) => Math.round(v) + ' km/h', 1],
      ['fr', 'Freinage depuis ' + PVT(t), (v) => num(v, 1) + ' m', -1],
      ['la', 'Tenue en virage', (v) => num(v, 2) + ' g', 1],
      ['to', 'Tour lancé', secs, -1],
      ['co', 'Cônes renversés', (v) => v, -1],
    ];
  function louer(f) {
    const p = LOC[S.ty] * (S.pe ? 1.25 : 1) * (f == 'jour' ? 3 : 1),
      g = pisFree();
    if (!g && S.money < p) return say('Il te manque ' + eur(Math.ceil(p - S.money)) + ' pour louer la piste.', 1);
    PIS = { p: g ? 0 : Math.round(p), f, eau: S.pe ? 1 : 0, tr: PG(S.ty) };
    ride(0);
  }
  function piTick(dt, br) {
    const q = D.pi,
      v = D.v,
      M = q.m,
      ty = D.ty,
      V9 = PVT(ty) / 3.6,
      d = D.s - 4,
      say9 = (t, x) => {
        $('pos').textContent = t;
        q.tx = 3.5;
        q.li.unshift(x);
        RD.pi.tab(q.li);
      };
    if ((q.tx -= dt) < 0) $('pos').textContent = D.s > RD.L ? 'Tour lancé' : '';
    if (v > 0.3) q.on = 1;
    if (q.on) q.t += dt;
    if (!M.a && v >= V9 && !q.br) {
      M.a = q.t;
      say9(PVT(ty) + ' km/h en ' + secs(M.a), ['0-' + PVT(ty), secs(M.a)]);
    }
    if (!M.q && d >= PDS(ty)) {
      M.q = q.t;
      say9(PDS(ty) + ' m en ' + secs(M.q), [PDS(ty) + ' m', secs(M.q)]);
    }
    M.vm = Math.max(M.vm || 0, v * 3.6);
    if (br && v > V9 * 0.35) {
      q.br ??= { v, s: D.s };
    } else if (q.br) {
      const b = q.br,
        w = (b.v * b.v - v * v) / 2 / Math.max(0.5, D.s - b.s);
      if (b.v - v > 2.2) {
        const f = (V9 * V9) / 2 / w;
        if (!M.fr || f < M.fr) {
          M.fr = f;
          say9('Freinage : ' + num(f, 1) + ' m', ['Frein', num(f, 1) + ' m']);
        }
      }
      q.br = null;
    }
    const c = (Math.abs(RD.at(D.s).cur) * v * v) / 9.81;
    q.lg = (q.lg || 0) + (Math.abs(D.u) < RD.HW ? c - (q.lg || 0) : -(q.lg || 0)) * Math.min(1, dt * 2.5);
    M.la = Math.max(M.la || 0, q.lg);
    if (D.s >= RD.L && !q.l0) {
      q.l0 = D.t;
      RD.pi.reset();
      q.li.unshift(['Tour 1', secs(q.l0)]);
      RD.pi.tab(q.li);
    }
    const n = RD.pi.touch(D.s % RD.L, D.u, v, (Sim.car(ty) || bk.front ? 0.85 : 0.35) + 0.15);
    if (n) {
      M.co = (M.co || 0) + n;
      Snd.fx('clunk');
    }
    RD.pi.tick(dt);
    if (D.eau) {
      const sm = (SM['eau' + RD.name] ??= Roads.smoke(RD.scene));
      if ((q.ar = (q.ar || 0) - dt) < 0) {
        q.ar = 0.045;
        for (const [s, u] of RD.pi.AR) {
          const g = (s - (D.s % RD.L) + RD.L) % RD.L;
          if (g > 95) continue;
          const a = RD.at(s),
            k = -Math.sign(u),
            b = Math.sin(S.t * 1.7 + s) * 1.6;
          sm.emit(
            V(a.p.x - a.t.z * u, a.p.y + 0.4, a.p.z + a.t.x * u),
            V(-a.t.z * k * 4.4 + a.t.x * b, 4.4 + rand(0, 0.8), a.t.x * k * 4.4 + a.t.z * b),
            [0.9, 0.95, 0.98],
            0.55,
            1.1,
            0.8,
          );
        }
      }
      sm.tick(dt, (HH * PR) / Math.tan((rcam.fov * Math.PI) / 360) / 2);
    }
  }
  function piFin(full) {
    const q = D.pi,
      b = ver(),
      M = q.m;
    if (full && q.l0) M.to = D.t - q.l0;
    M.co ??= D.s > RD.pi.s1 + 120 ? 0 : undefined;
    M.w = D.eau || wetK() > 0.3 ? 1 : 0;
    for (const k in M) if (M[k] == null) delete M[k];
    if (!b) return;
    const o = b.pi && b.pi.w == M.w ? b.pi : null;
    b.pi = { ...o, ...M };
    for (const [k, , , s] of MESU(D.ty)) if (o && o[k] != null && M[k] != null && (o[k] - M[k]) * s > 0) b.pi[k] = o[k];
    if (!q.n1 && !b.pn) {
      b.pn = 1;
      know(6);
    }
    S.pv = b.id;
    note(
      'Piste : ' +
        MESU(D.ty)
          .filter((m) => b.pi[m[0]] != null)
          .slice(0, 4)
          .map((m) => m[1].toLowerCase() + ' ' + m[2](b.pi[m[0]]))
          .join(', ') +
        '.',
    );
  }
  const piUI = () => {
    if (!pisOk())
      return `<div class="fiche"><h3>Piste d'essai<span>plus tard</span></h3><p>Un vrai circuit, enrobé neuf, chronos partout. Ses gérants louent à partir de la mobylette.</p></div>`;
    const e = S.eng,
      b = ver(),
      g = pisFree(),
      p = LOC[S.ty] * (S.pe ? 1.25 : 1),
      a = b?.pi,
      o = [...S.book].reverse().find((x) => x.pi && x.id != e.id && x.ty == S.ty && x.pi.w == (a ? a.w : x.pi.w)),
      left = S.pis ? Math.ceil((S.pis.t - S.t) / 60) : 0;
    const R =
      a || o
        ? `<div class="mes"><i></i><b>V${e.id}</b><b>${o ? 'V' + o.id : ''}</b>${MESU(S.ty)
            .filter((m) => (a || {})[m[0]] != null || o?.pi[m[0]] != null)
            .map(([k, n, f, s]) => {
              const x = a?.[k],
                y = o?.pi[k],
                c = x != null && y != null && Math.abs(x - y) > Math.abs(y) * 0.004 ? ((x - y) * s > 0 ? 'mi' : 'pi') : '';
              return `<i>${n}</i><b class="${c}">${x != null ? f(x) : ''}</b><span>${y != null ? f(y) : ''}</span>`;
            })
            .join('')}</div>${a?.w ? '<p class="s">Mesuré sur piste mouillée.</p>' : ''}`
        : `<p>${PG(S.ty) == 'pisteg' ? 'Grande boucle, 700 m de ligne droite' : 'Petite boucle'}, slalom, grand virage. Deux tours, et tout est mesuré.</p>`;
    return `<div class="fiche"><h3>Piste d'essai<span>${PG(S.ty) == 'pistec' ? 'chez toi' : g ? 'encore ' + left + ' min' : eur(Math.round(p)) + ' la séance'}</span></h3>${R}<div class="pars z"><button data-a="pcond:0" aria-pressed="${!S.pe}">Telle quelle</button><button data-a="pcond:1" aria-pressed="${!!S.pe}">Arrosée</button></div>${hasB('cir') && !S.cir?.pub ? `<div class="pars z"><button data-a="pcir:0" aria-pressed="${!(S.pc ?? 1)}">Piste louée</button><button data-a="pcir:1" aria-pressed="${!!(S.pc ?? 1)}">Mon circuit</button></div>` : ''}${g ? btn('louer:un', 'Aller sur la piste', { go: 1 }) : `<div class="duo">${btn('louer:un', 'Une séance, ' + eur(Math.round(p)), { go: 1, off: S.money < p })}${btn('louer:jour', 'Dix minutes, ' + eur(Math.round(p * 3)), { off: S.money < p * 3 })}</div>`}</div>`;
  };
  function ride(race) {
    const e = S.eng;
    if (!e || e.todo.length || S.prest || S.lab || !S.frame) return;
    if (race && S.frame.rep) {
      EV = null;
      return say("Pas en course avec la machine d'un client.", 1);
    }
    const rc = CRS ? CRS.rc : EV ? [0, 0, 0, EV.tr] : PIS ? [0, 0, 0, PIS.tr] : CHR ? [0, 0, 0, CHR.tr] : race ? courseP(S.ty) : RACE[S.ty];
    for (const [k, o] of Roads.libere(rc[3])) {
      delete ROK[k];
      LX.delete(o);
      if (SM) {
        delete SM[k];
        delete SM['eau' + k];
      }
    }
    if (!ROK[rc[3]]) {
      ROK[rc[3]] = 1;
      if (Charge.pret) {
        Charge.fais('La route se prépare', async (p) => {
          await p(0.1, 0.5);
          const q = Roads.get(rc[3]);
          await p(0.5, 0.9);
          await chauffe(q.scene, rcam);
          await p(0.9, 1);
          ride(race);
          frame(0.033);
        });
        return;
      }
      $('but').textContent = 'La route se prépare…';
      setTimeout(() => ride(race), 60);
      return;
    }
    if (race) {
      if (S.money < rc[0] || Sim.broken(e.w)) {
        CRS = null;
        return;
      }
      if (rc[0]) pay(rc[0]);
    }
    if (CRS?.p) pay(CRS.p);
    if (rc[3] == 'pistec') {
      CDR = null;
      cirG(S.cir?.P || CP0);
      if (!Roads.has('pistec') && SM) {
        delete SM.pistec;
        delete SM.eaupistec;
      }
    }
    if (CHR?.p) {
      if (S.money < CHR.p) {
        CHR = null;
        return;
      }
      pay(CHR.p);
    }
    if (PIS?.p) {
      if (S.money < PIS.p) {
        PIS = null;
        return;
      }
      pay(PIS.p);
      if (PIS.f == 'jour') S.pis = { t: S.t + 600, p: LOC[S.ty] };
    }
    Snd.init();
    D.pr = CRS ? { t: 0, t0: 0, n: 0, L: [], f: 0, b: null } : null;
    D.w0 = !race && hasB('cir') ? { ...e.w } : null;
    RD = Roads.get(rc[3]);
    SM ??= {};
    SM[RD.name] ??= Roads.smoke(RD.scene);
    mode = 'route';
    document.body.classList.add('rt');
    $('drive').hidden = false;
    $('tray').hidden = $('rail').hidden = $('back').hidden = $('nav').hidden = true;
    TH = 0;
    $('hots').innerHTML = '';
    HOT = [];
    if (gh) World.trash(gh);
    gh = null;
    MQ.length = 0;
    msgNext();
    $('tip').hidden = true;
    Snd.setPlace('route');
    $('but').textContent = EV
      ? 'Manche ' +
        (chS(S.ty).ev + 1) +
        ' sur 5, ' +
        { sec: 'route sèche', pluie: 'sous la pluie', nuit: 'de nuit', neige: 'dans la neige' }[EV.wx] +
        ', ' +
        (EV.laps > 1 ? EV.laps + ' tours.' : 'un tour.')
      : race
        ? COURSE[S.ty] + ' : ' + ((n) => (n > 1 ? n + ' tours' : 'un tour'))(tours9(S.ty, rc[3], forN())) + ', trois adversaires.'
        : CHR
          ? 'Le chrono part quand tu démarres.' + (S.gho?.[gkey(CHR.k, S.ty)] ? ' Ton fantôme roule devant toi.' : '')
          : PIS
            ? "Départ arrêté : accélère à fond jusqu'au panneau FREIN, puis freine fort. Slalom entre les cônes ensuite."
            : 'Un tour de ' + num(RD.L / 1000, 1) + ' km, avec la côte. Écoute le moteur.';
    Object.assign(D, {
      ev: EV,
      ow: EV && { r: EV.wx == 'pluie' || EV.wx == 'neige' ? 0.85 : 0, sn: EV.wx == 'neige' ? 1 : 0, n: EV.wx == 'nuit' ? 1 : 0 },
      pi: PIS && { m: {}, t: 0, tx: 0, li: ((p) => (p ? [['V' + p.id, '']] : []))(ver()) },
      ch: CHR && { k: CHR.k, ql: CHR.ql, rec: [], t: 0, n: 0, p: 0, gh: S.gho?.[gkey(CHR.k, S.ty)] },
      eau: PIS?.eau || 0,
      laps: CRS?.la || EV?.laps || (PIS ? 2 : (race && tours9(S.ty, rc[3], forN())) || 1),
      conf: 100,
      free: 0,
      ty: S.ty,
      s: race ? 6 : 4,
      u: race ? -1.4 : 0,
      v: 0,
      e: { ...Sim.start(), live: 1 },
      d: 0,
      t: 0,
      vmax: 0,
      hill: 99,
      inHill: 0,
      seen: {},
      kn: 0,
      hot: 0,
      cold: 0,
      rev: 0,
      slip: 0,
      lean: 0,
      dead: !!Sim.broken(e.w),
      th: 0,
      br: 0,
      st: 0,
      cam: null,
      gear: 0,
      race: race ? { cd: 3.2, r: [], place: 0 } : null,
      cs: null,
      ps: null,
      pit: 0,
      an: null,
      sm: 0,
    });
    RD.ban.visible = !!race;
    if (bk) World.trash(bk);
    if (be) World.trash(be);
    be = null;
    paintV(S.frame);
    setEnv(true);
    bk = World.vehicle(RD.scene, S.ty, e.set, { rd: 1, scarf: 'scarf' });
    World.rolling(bk);
    bk.scale.setScalar(bk.k);
    bk.rider.visible = true;
    bk.stand.visible = false;
    if (race) {
      D.gb = gabarit(bk);
      autoc(bk, S.ty);
      D.rp = rc;
      const GR9 = grille(S.ty, e.real, RD.name, {
        win: D.ev ? 0 : gri(S.ty),
        div: D.ev?.div || 0,
        plus: D.ev ? D.ev.plus + Math.min(6, chS(S.ty).sais) : 0,
        cc: D.ev?.rule == 'cc' ? D.ev.cc : 0,
        sn: D.ev?.wx == 'neige',
      });
      /* la place sur la grille vient des qualifications */
      const gap9 = Math.max(3.4, ((bk.L || 3) + 1.4) / 2),
        po9 = !D.ev && !CRS && qlOk(RD.name) ? S.qf.p : 4,
        LI9 = [0, 1, 2, 3].filter((j) => j != po9 - 1);
      D.s = 6 + (4 - po9) * gap9;
      D.u = po9 % 2 ? 1.4 : -1.4;
      if (!D.ev && !CRS) S.qf = null;
      const rf9 = D.ev ? 1 : CRS ? (D.laps > 5 ? 2 : 1) : forN();
      D.cs = jauge(rf9, e.real, D.laps);
      GR9.forEach((G9, i) => {
        const q = G9.s,
          s = Sim.full(S.ty, q),
          m = World.vehicle(
            RD.scene,
            S.ty,
            { ...G9.vis, ...(Sim.car(S.ty) || G9.vis.bs ? {} : (LOOK[S.ty] || LOOK[Sim.BT(S.ty)])[i]) },
            { rd: 1, lo: 1, role: 'riv' + i, cloth: ['clothr', 'leather', 'cloth'][i], scarf: ['white', 'clothr', 'scarf'][i] },
          );
        World.rolling(m, 1);
        World.dossard(m, S.ty, [7, 23, 41][i]);
        m.scale.setScalar(m.k);
        m.rider.visible = true;
        m.stand.visible = false;
        D.race.r.push({
          m,
          gb: gabarit(m),
          s,
          k9: Sim.prep(S.ty, s),
          sk: G9.sk,
          rt: 0.1 + Math.random() * 0.3,
          w: Sim.fresh(),
          e: Sim.start(),
          p: 6 + (3 - LI9[i]) * gap9,
          cs: D.cs && { pn: 0, fu: 1, lp: D.cs.lp * rand(0.9, 1.12), lf: D.cs.nf * rand(0.92, 1.1), L: 0 },
          v: 0,
          u: LI9[i] % 2 ? -1.4 : 1.4,
          u0: ([1.1, -0.6, 0.4][i] * RD.HW) / 3,
          id: i,
        });
      });
    }
    D.e.te = RD.terre ? 1 : 0;
    /* les qualifications se courent au sec, pour que la comparaison soit juste */
    if (CHR?.ql) D.ow = { r: 0, sn: 0, n: nightT() };
    /* chez toi, le temps et l'heure sont ceux que tu as choisis */
    if (RD.name == 'pistec' && !PIS) {
      const m = cMe()[0],
        h = S.cir?.nu ?? '';
      if (m || h !== '')
        D.ow = {
          r: m == 'pluie' ? 0.85 : m == 'neige' ? 0.6 : m ? 0 : S.wx?.r || 0,
          sn: m == 'neige' ? 1 : m ? 0 : snowT(),
          n: h === '' ? nightT() : +h,
        };
      if (m == 'eau') D.eau = 1;
    }
    if (CRS) {
      $('pos').textContent = '';
      $('but').textContent = CRS.course
        ? 'Ton circuit : ' + CRS.la + (CRS.la > 1 ? ' tours' : ' tour') + ', trois écuries.'
        : CRS.la > 999
          ? 'Roule autant que tu veux. « Rentrer » quand tu as fini.'
          : CRS.la + (CRS.la > 1 ? ' tours' : ' tour') + ', chacun chronométré.';
    }
    CRS = null;
    EV = null;
    if (PIS) {
      RD.pi.reset();
      RD.pi.tab(D.pi.li);
    }
    PIS = null;
    CHR = null;
    if (RD.pi && !D.pi) {
      RD.pi.reset();
      RD.pi.tab([['CHRONO', '']]);
    }
    if (D.ch?.gh) {
      const m = World.vehicle(RD.scene, S.ty, D.ch.gh.set || e.set, { rd: 1, lo: 1 });
      World.rolling(m, 1);
      m.scale.setScalar(m.k);
      m.rider.visible = true;
      m.stand.visible = false;
      World.ghost(m);
      m.traverse((o) => {
        o.castShadow = false;
      });
      D.ch.gm = m;
    }
    if (D.dead) say("Le moteur est cassé. Démonte-le d'abord.", 0);
    QA = '';
    applyQ('route');
    setTimeout(size, 0);
  }
  /* encombrement réel, mesuré sur le modèle : demi-longueur, demi-largeur (sans les rétroviseurs), décalage du centre */
  const gabarit = (m) => {
    const r9 = m.rider?.visible,
      B = new THREE.Box3(),
      b = new THREE.Box3(),
      st = m.stand?.visible;
    if (m.rider) m.rider.visible = false;
    m.updateMatrixWorld(true);
    const inv = m.matrixWorld.clone().invert(),
      M9 = new THREE.Matrix4();
    m.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      for (let p = o; p && p !== m; p = p.parent) if (p === m.rider || p === m.stand) return;
      o.geometry.boundingBox || o.geometry.computeBoundingBox();
      b.copy(o.geometry.boundingBox).applyMatrix4(M9.multiplyMatrices(inv, o.matrixWorld));
      B.union(b);
    });
    if (m.rider) m.rider.visible = r9;
    const k = m.scale.x,
      w = m.wheels.map((q) => q.getWorldPosition(V(0, 0, 0)).applyMatrix4(inv)),
      z0 = Math.min(...w.map((q) => q.z)),
      z1 = Math.max(...w.map((q) => q.z)),
      two = z1 - z0 < 0.1;
    return {
      hl: ((B.max.x - B.min.x) / 2) * k * 0.97,
      xc: ((B.max.x + B.min.x) / 2) * k,
      hw: (two ? 0.36 : Math.min(((B.max.z - B.min.z) / 2) * 0.9, (z1 - z0) / 2 + 0.16)) * k,
      zc: ((z0 + z1) / 2) * k,
    };
  };
  function clue(k, t) {
    if (D.seen[k]) return;
    D.seen[k] = 1;
    say(t);
    note('Essai : ' + t);
  }
  const heading = (o, r, lean) => {
    o.rotation.set(0, 0, 0);
    o.rotateY(Math.atan2(-r.t.z, r.t.x));
    o.rotateZ(Math.atan(r.slope));
    o.rotateX(lean);
  };
  /* la remorque s'aligne peu à peu sur la route du tracteur */
  const attelage = (m, cur, v, dt) => {
    if (!m?.art) return;
    const L = (m.Lr || 3) * (m.k || 1),
      a0 = m.art.a9 || 0,
      a = a0 + (cur * v - (v / L) * Math.sin(a0)) * dt;
    m.art.a9 = clamp(a, -1.1, 1.1);
    m.art.rotation.y = -m.art.a9;
  };
  /* haut et étroit : tout près de la limite d'adhérence, la roue intérieure se déleste un peu. C'est un signal : ça ne freine jamais */
  const leve = (k, a, dt, ty) => {
    const m = k.tp && !(ty == 'side' && a > 0) ? Math.abs(a) - Math.max(k.tp, latMax(k, 1, D.v) * 0.96) : 0;
    D.lv = (D.lv || 0) + (clamp(m * 0.03, 0, ty == 'side' ? 0.13 : 0.07) * Math.sign(a) - (D.lv || 0)) * Math.min(1, dt * 4);
    if (m > 0) {
      D.lvt = (D.lvt || 0) + dt;
      if (D.lvt > 0.8)
        clue(
          'leve',
          ty == 'side'
            ? "La caisse du side-car se déleste : il tourne mieux de l'autre côté."
            : "La roue intérieure se déleste : tu es à la limite de ce qu'il tient.",
        );
    }
    return Math.abs(D.lv) < 0.004 ? 0 : D.lv;
  };
  function clues(dt, th, slope, off, side) {
    const e = S.eng,
      x = D.e,
      v = D.v,
      ty = D.ty;
    if (x.knock > 0.15) {
      D.kn += dt;
      if (D.kn > 1.2) {
        e.c.knock = 1;
        clue('kn', 'Ça cliquette : un bruit de billes dans le moteur quand il force.');
      }
    }
    if (x.T > 212) {
      D.hot += dt;
      if (D.hot > 2) {
        e.c.hot = 1;
        clue('hot', 'Odeur de métal chaud, le moteur perd de la force.');
      }
    }
    if (D.t > 75 && x.T < 95 && th && slope > -0.015) {
      D.cold += dt;
      if (D.cold > 12) {
        e.c.cold = 1;
        clue('cold', "Il tousse et crachote : il n'est toujours pas chaud.");
      }
    }
    if (th && x.rpm > e.real.r && Math.abs(slope) < 0.02 && (e.real.n < 2 || x.gear == e.real.n - 1)) {
      D.rev += dt;
      if (D.rev > 3) {
        e.c.rev = 1;
        clue('rev', "Il hurle et n'avance plus : il est en haut de ses tours.");
      }
    }
    if (x.slip && th && !off) {
      D.slip += dt;
      if (D.slip > 1.2) {
        e.c.slip = 1;
        clue('slip', 'La roue arrière patine au lieu de pousser.');
      }
    }
    if (side > 7.5 && !off) clue('drift', 'Les pneus décrochent dans le virage.');
    if (slope > 0.055 && v < 3.4 && D.inHill > 4)
      clue('bog', Sim.car(ty) || ty == 'moto' ? "Elle s'écroule dans la côte." : "Il s'écroule dans la côte, tu dois pédaler.");
    if (slope > 0.055 && D.inHill > 12 && v > (ty == 'velo' ? 7.5 : ty == 'mob' ? 11 : 19)) clue('climb', 'Ça monte la côte sans faiblir.');
    if (e.w.k > 0.6 && th) clue('vib', 'De fortes vibrations remontent jusque dans les mains.');
    if (e.w.p > 0.6 && th) clue('smoke', "Une fumée bleue sort de l'échappement.");
    if (e.w.t > 0.7 && v > 6) clue('tyre', "Ça flotte : les pneus n'ont plus de gomme.");
    const bd = Sim.broken(e.w);
    if (bd && !D.dead) {
      D.dead = 1;
      Snd.fx('crash');
      say('Un grand claquement, puis plus rien. Le moteur ne tourne plus.', 0, 8000);
      note('Essai : panne, ' + CAS({ broken: bd, en: S.eng.set.en }) + '.');
      S.brk[bd] = 1;
      know(10);
    }
    if (x.gear != D.gear) {
      D.gear = x.gear;
      Snd.fx('gear');
    }
    if (D.t > 12 && v > 7 && !off) {
      const q = Sim.prep(ty, e.real, D.free && D.got ? D.job.kg : 0);
      if (q.bot > 0.12) clue('bot', 'La suspension tape au fond à chaque bosse.');
      if (!e.real.en && ty != 'velo') {
        const c = Sim.tient(ty, e.real),
          f = ['k', 'h', 's'].filter((k) => e.real.cc > c[k] * 1.15).sort((a, b) => c[a] - c[b])[0];
        if (f && !D.seen.gros) limNote(ty, e.set, f, 0);
        if (f)
          clue(
            'gros',
            'Ce moteur est trop fort pour ' +
              {
                k: 'son vilebrequin : ça tape en bas.',
                h: 'sa transmission : elle claque à chaque accélération.',
                s: 'son châssis : il se tord quand tu accélères.',
              }[f],
          );
      }
      if (q.hop > 0.12) clue('hop', 'Ça sautille, la roue quitte le sol par moments.');
      if (q.sway > 0.08) clue('sway', 'Elle continue de rebondir après chaque bosse.');
    }
    if (x.fade < 0.8 && x.Tb > 300) clue('fade', 'Les freins fument et ne mordent plus : ils sont trop chauds.');
    else if (e.real.zm == 4 && x.Tb < 130 && x.fade < 0.7 && v > 14 && D.br)
      clue('frf', 'Les disques de course sont froids : ils glissent sans freiner. Freine fort plusieurs fois pour les réveiller.');
    if (x.sp > 0.3) clue('turbo', "Le turbo siffle, puis ça pousse d'un coup.");
    if (x.el && !(e.real.en > 2)) clue('el', 'Le moteur électrique pousse, sans un bruit.');
    if (e.real.hy && x.bat < 0.05) clue('bat', 'La batterie est vide.');
    if (e.real.en) {
      if (e.real.en < 3) S.st.elr = 1;
      if (x.bat < 0.15)
        clue(
          'bat',
          e.real.en == 2 || e.real.en == 5
            ? 'Les bouteilles sont presque vides.'
            : e.real.en == 3
              ? 'Le réservoir est presque vide.'
              : e.real.en == 4
                ? "Il reste à peine d'eau dans la chaudière."
                : 'La batterie est presque vide, il va se traîner.',
        );
      if (e.real.en == 3 && th && x.tu < 0.7 && D.t > 14) clue('tub', 'La turbine met du temps à répondre : elle remonte en régime.');
      if (e.real.en == 4 && x.vp < 0.4) clue('vap', 'La pression tombe : la chaudière ne suit plus.');
      if (x.gl > 0.45) clue('giv', 'Le moteur givre, il perd sa force.');
      if (e.real.en < 3 && x.T > Sim.eM(e.real)[5]) clue('elt', 'Le moteur électrique chauffe : il se bride tout seul.');
      if (e.w.p > 0.5) S.st.batu = 1;
    }
  }
  function puffs(dt, th, br, v, au, pos, dir, off, skid) {
    const e = S.eng,
      x = D.e,
      sm = D.free ? SM.vallee : SM[RD.name];
    D.sm -= dt;
    if (D.sm < 0) {
      D.sm = th ? 0.05 : 0.16;
      const o = bk.out
          ? bk.localToWorld(bk.out.clone())
          : V(au ? -1.85 : -0.95, au ? 0.25 : 0.22, au ? 0.45 : 0.16)
              .applyQuaternion(bk.quaternion)
              .add(pos),
        vv = dir.clone().multiplyScalar(v * 0.55);
      if (!D.dead && !(e.set.en == 1) && !(e.set.en == 2 && Math.random() < 0.5)) {
        const h2 = e.set.en == 2 || e.set.ca == 4 || e.set.en > 3,
          w = h2 || e.set.en ? 0 : e.w.p,
          vp9 = e.set.en == 4;
        cold = x.T < 80 || h2;
        sm.emit(
          o,
          vv,
          w > 0.5 ? [0.55, 0.6, 0.78] : cold ? [0.86, 0.87, 0.9] : [0.45, 0.44, 0.43],
          0.3 + w * 0.5,
          0.7 + w,
          w > 0.5 ? 0.5 * w : vp9 ? 0.55 : cold ? 0.3 : th ? 0.13 : 0.05,
        );
        if (vp9 && e.set.uf < 2 && th) sm.emit(o.clone().add(V(0, 0.06, 0)), vv, [0.2, 0.19, 0.19], 0.34, 1.1, 0.3);
      }
      if (off && v > 2)
        for (let i = 0; i < 2; i++)
          sm.emit(pos.clone().add(V(rand(-0.4, 0.4), 0.1, rand(-0.4, 0.4))), vv.clone().multiplyScalar(0.4), [0.63, 0.55, 0.38], 0.9, 0.9, 0.35);
      if ((br && v > 9 && !off) || ((x.slip || skid) && v > 3))
        sm.emit(pos.clone().addScaledVector(dir, -0.7), vv.multiplyScalar(0.3), [0.75, 0.75, 0.76], 0.5, 0.6, 0.22);
    }
    sm.tick(dt, (HH * PR) / Math.tan((rcam.fov * Math.PI) / 360) / 2);
  }
  const hour = () => (9 + S.t / 32) % 24,
    nightT = () => {
      const h = hour();
      return h < 5 || h > 21.5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h > 19.5 ? (h - 19.5) / 2 : 0;
    },
    night = () => (mode == 'route' && D.ow ? D.ow.n : nightT());
  /* une saison dure trois jours de jeu ; la neige et les couleurs arrivent peu à peu */
  const SEA = ['printemps', 'été', 'automne', 'hiver'],
    YEAR = 9216,
    seaT = () => (S.t / 2304 + 0.35) % 4,
    sea = () => seaT() | 0,
    bump = (c, w) => {
      let d = Math.abs(seaT() - c);
      d = Math.min(d, 4 - d);
      return clamp((w - d) / 0.28, 0, 1);
    },
    snowT = () => bump(3.5, 0.5),
    snowK = () => (mode == 'route' && D.ow ? D.ow.sn : snowT()),
    rainK = () => (mode == 'route' && D.ow ? D.ow.r : S.wx?.r || 0),
    wetK = () => Math.max((mode == 'route' && D.eau) || 0, rainK() * (1 - 0.85 * snowK())),
    mistK = () => {
      if (mode == 'route' && D.ow) return D.ow.r * 0.5;
      const h = hour(),
        q = Plus.sr(Math.floor(S.t / 768) + 5);
      return (h > 5 && h < 9.5 ? (q > 0.45 ? 1 : 0.25) * Math.min(1, (h - 5) * 1.4, 9.5 - h) : 0) + rainK() * 0.35 + bump(2.5, 0.5) * 0.12;
    };
  function weather(dt) {
    const w = (S.wx ??= { r: 0, to: 0, n: 200 });
    w.n -= dt;
    if (w.n < 0) {
      w.to = Math.random() < [0.34, 0.18, 0.4, 0.45][sea()] ? rand(0.45, 1) : 0;
      w.n = rand(110, 260);
    }
    w.r += clamp(w.to - w.r, -dt * 0.05, dt * 0.05);
    const a = seaT() | 0;
    if (S.sea !== a) {
      if (S.sea != null) {
        say('Voici ' + ['le printemps', "l'été", "l'automne", "l'hiver. Les routes blanchissent"][a] + '.', 1, 6000);
        press(
          ['Les prés reverdissent', 'La saison des balades', 'Les bois tournent au roux', 'Première neige sur la vallée'][a],
          [
            'Les commandes repartent avec les beaux jours.',
            "La nationale est sèche : c'est le moment d'aller vite.",
            'Feuilles mouillées et routes grasses : prudence.',
            'Seuls les pneus à crampons passent le col sans trembler.',
          ][a],
        );
      }
      S.sea = a;
    }
  }
  const land = () => {
    const U = Roads.LU;
    U.tm.value = S.t % 4000;
    U.sn.value = snowK();
    U.au.value = bump(2.5, 0.5);
    U.sp.value = bump(0.5, 0.5);
  };
  /* protoxyde : un bouton à côté des gaz, et une flamme derrière */
  let NB9 = null,
    NF9 = null;
  function nosVu(dt) {
    const e = S.eng,
      on = mode != 'garage' && !!e?.real?.kq && !!D?.e;
    if (!NB9 && on) {
      NB9 = document.createElement('button');
      NB9.id = 'nos';
      NB9.setAttribute('aria-label', 'Protoxyde');
      $('gaz').parentNode.append(NB9);
      NB9.onpointerdown = (q) => {
        NB9.setPointerCapture(q.pointerId);
        if (D?.e) D.e.nx = 1;
        NB9.classList.add('on');
        q.stopPropagation();
        Snd.fx('nos');
      };
      NB9.onpointerup =
        NB9.onpointercancel =
        NB9.onlostpointercapture =
          () => {
            if (D?.e) D.e.nx = 0;
            NB9.classList.remove('on');
          };
      NB9.oncontextmenu = (q) => q.preventDefault();
    }
    if (NB9) {
      NB9.hidden = !on;
      if (on) {
        const v = Math.round((D.e.nos ?? 1) * 100);
        if (NB9.v !== v) {
          NB9.v = v;
          NB9.textContent = v ? 'N₂O ' + v : 'vide';
          NB9.style.setProperty('--n', v + '%');
        }
      }
    }
    const f = on && D.e.nx && D.th && (D.e.nos ?? 1) > 0;
    if (f && !NF9) {
      NF9 = new THREE.Group();
      for (const [c, r, l] of [
        [0x4aa3ff, 0.1, 0.9],
        [0xffd9a0, 0.05, 0.5],
      ]) {
        const m = new THREE.Mesh(
          new THREE.ConeGeometry(r, l, 14, 1, true).rotateZ(Math.PI / 2).translate(-l / 2, 0, 0),
          new THREE.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
        NF9.add(m);
      }
    }
    if (NF9) {
      if (f && bk && NF9.parent !== bk) {
        bk.add(NF9);
        const L = bk.L || (Sim.car(S.ty) ? 3.4 : 2);
        NF9.position.set((bk.cen || 0) - L / 2, (0.34 / (bk.scale.x || 1)) * 0.8, 0.2);
      }
      NF9.visible = !!f;
      if (f) NF9.scale.set(0.7 + Math.random() * 0.8, 0.8 + Math.random() * 0.4, 0.8 + Math.random() * 0.4);
    }
  }
  /* soufflerie : l'air suit la silhouette, rougit et tourbillonne là où il se décolle */
  let FX9 = null;
  const PX9 = (p, x) => {
    const i = clamp((x + 1.71) / 0.57, 0, 6),
      a = Math.floor(i),
      b = Math.min(6, a + 1);
    return p[a] + (p[b] - p[a]) * (i - a);
  };
  function fluxVu(dt) {
    const on = tab == 'vehicule' && !!bk && ((psel == 'forme' && tec('souf') && !!Sim.TYPES[S.ty].def.p) || (!!S.pes && S.ty == 'crea'));
    if (!on) {
      if (FX9) FX9.m.visible = false;
      return;
    }
    const p = D0().p || atP7();
    if (!p) return;
    if (!FX9) {
      const m = new THREE.InstancedMesh(
        new THREE.BoxGeometry(1, 0.012, 0.012),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false }),
        120,
      );
      m.frustumCulled = false;
      FX9 = {
        m,
        L: Array.from({ length: 120 }, (_, i) => ({
          x: 2.8 - Math.random() * 5.8,
          h: [0.05, 0.13, 0.24, 0.4][i % 4],
          z: ((((i * 7) % 11) - 5) / 5) * 0.62,
          s: 0,
        })),
      };
      G.scene.add(m);
    }
    const m = FX9.m,
      M = new THREE.Matrix4(),
      Q9 = new THREE.Quaternion(),
      c = new THREE.Color(),
      E9 = new THREE.Euler();
    m.visible = true;
    bk.updateMatrixWorld();
    m.matrixAutoUpdate = false;
    m.matrix.copy(bk.matrixWorld);
    m.matrixWorldNeedsUpdate = true;
    const tail = Math.max(0, (p[1] - p[0]) / 0.57 - 0.35) + Math.max(0, p[0] - 0.72) * 0.9,
      ws = Math.max(0, (p[3] - p[4]) / 0.57 - 0.6);
    FX9.L.forEach((q, i) => {
      const x = q.x,
        der = x < -1.7,
        dv = x > 1.75,
        y0 = der ? p[0] * Math.max(0.45, 1 + (x + 1.7) * 0.3) : dv ? p[6] * (1 - Math.min(0.35, (x - 1.75) * 0.3)) : PX9(p, x),
        y1 = PX9(p, clamp(x - 0.1, -1.7, 1.75)),
        tr = x < -1.3 ? tail * Math.min(1, (-1.3 - x) * 2.2) : x < 0.9 && x > 0.2 ? ws * 0.5 : 0,
        w = tr * (0.55 - q.h);
      q.x -= dt * (2.6 + q.h * 2) * (1 - Math.min(0.6, tr * 0.5));
      const y = y0 + q.h + Math.sin(S.t * 13 + i * 1.7) * w * 0.28,
        z = q.z + Math.cos(S.t * 11 + i) * w * 0.16;
      E9.set(0, 0, dv || der ? 0 : Math.atan2(y0 - y1, 0.1) + Math.sin(S.t * 9 + i) * w);
      Q9.setFromEuler(E9);
      M.compose(V(x, y, z), Q9, V(0.2 * (1 - Math.min(0.7, tr)), 1, 1));
      m.setMatrixAt(i, M);
      m.setColorAt(i, c.set(0xbfe6ff).lerp(new THREE.Color(0xff4a2a), clamp(tr * 2.2, 0, 1)));
      if (q.x < -3.1) q.x = 2.8;
    });
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }
  /* borne de charge du garage : ses voyants montent pendant la charge */
  let BO9 = null;
  function borneVu() {
    const on = [S.eng, ...S.park.map((p) => p.eng)].some((e) => e?.set.en == 1);
    if (on && !BO9) {
      BO9 = World.borne();
      BO9.position.set(5.5, 0, -0.55);
      BO9.rotation.y = -Math.PI / 2;
      G.scene.add(BO9);
      SHD = Math.max(SHD, 0.4);
    }
    if (BO9) {
      BO9.visible = on;
      if (on) BO9.userData.v.forEach((m, i) => m.material.color.setHex((S.t * 1.4) % 6 > i ? 0x63e08c : 0x1c2a22));
    }
  }
  /* compresseur d'atelier */
  let CP9 = null;
  function compVu() {
    borneVu();
    const on = tec('pneum');
    if (on && !CP9) {
      CP9 = World.compresseur();
      CP9.position.set(5.35, 0, -1.7);
      G.scene.add(CP9);
      SHD = Math.max(SHD, 0.4);
    }
    if (CP9) CP9.visible = on;
  }
  const LX = new Map();
  function sceneFx(o, dt, pos, dir, vx, vz) {
    let q = LX.get(o);
    if (!q) {
      const l = new THREE.SpotLight(0xffe2b0, 0, 70, 0.5, 0.65, 1.25);
      o.scene.add(l, l.target);
      LX.set(o, (q = { l, rain: Roads.rain(o.scene) }));
    }
    const n = night(),
      r = rainK(),
      sn = snowK();
    land();
    if ((sceneFx.l = (sceneFx.l || 0) - dt) < 0 || sceneFx.o != o) {
      sceneFx.l = 0.3;
      sceneFx.o = o;
      Roads.lod(o.scene, pos);
    }
    Roads.ambience(o, n * (0.8 - r * 0.1) * (o.pi ? 0.6 : 1), r);
    Roads.LU.wet.value = wetK();
    {
      const k = 0.95 * (1 - n * 0.86);
      for (const m in World.mats) World.mats[m].envMapIntensity = k;
    }
    World.wx.wet.value = wetK();
    {
      let k = 1,
        k0 = 1;
      if (D.race && !D.free)
        for (const z of D.race.r) {
          const g = z.p - D.s;
          if (g > -2 && g < 14 && Math.abs(z.u - D.u) < 4) k = Math.min(k, 0.12 + Math.max(0, g) / 16);
        }
      sceneFx.k = (sceneFx.k ?? 1) + (k - (sceneFx.k ?? 1)) * Math.min(1, dt * 4);
      {
        const g0 = S.frame?.dg?.[0] || 0;
        if (g0 > 0.4) k0 = (1 - g0 * 0.55) * (g0 > 0.7 && Math.sin(S.t * 31) * Math.sin(S.t * 7.3) > 0.55 ? 0.2 : 1);
      }
      {
        const f = (mode == 'garage' ? 0 : S.eng?.real?.fe) | 0;
        q.l.color.setHex([0xffe2b0, 0xffefd2, 0xe4ecff, 0xf6f9ff][f]);
        q.l.angle = [0.5, 0.52, 0.5, 0.74][f];
        q.l.distance = [70, 90, 130, 105][f];
        k0 *= [1, 1.6, 2.4, 2.1][f];
      }
      nosVu(dt);
      q.l.intensity = k0 * Math.max(n, r * 0.3) * (Sim.car(D.ty) ? 150 : 95) * sceneFx.k;
    }
    q.l.position.set(pos.x + dir.x * 0.9, pos.y + (Sim.car(D.ty) ? 0.75 : 0.95), pos.z + dir.z * 0.9);
    q.l.target.position.set(pos.x + dir.x * 15, pos.y - 0.2, pos.z + dir.z * 15);
    q.rain.tick(dt, rcam.position, r, vx, vz, sn > 0.4);
    World.mats.glass.emissiveIntensity = 0.4 + n * 2;
    Snd.rain(r * (1 - sn));
    D.e.wet = wetK();
    D.e.sn = sn * 0.8;
    if (wetK() > 0.35 && D.v > 5) clue('wet', 'La route est mouillée, ça accroche moins.');
    if (sn > 0.5 && D.v > 5 && S.eng.real.tr < 2) clue('sn', 'La neige : la moindre courbe devient longue. Des crampons aideraient.');
  }
  /* transfert de masse : la caisse plonge, se cabre et roule selon le ressort et l'amortisseur montés */
  const SP = { p: 0, vp: 0, r: 0, vr: 0, y: 0, vy: 0, pv: 0 };
  /* ce qui est posé sur la caisse bouge avec elle : accessoires, dessins du studio, chaudière, bouteilles */
  const SC8 = V(0, 0, 0),
    suitC = (u, y) => {
      const k = u.parent && u.parent !== bk ? u.parent.scale.y : 1;
      for (const g of [bk.acc, bk.hab9, bk.nrg])
        if (g) {
          g.rotation.copy(u.rotation);
          SC8.set(0, u.y0 * k, 0).applyEuler(u.rotation);
          g.position.set(-SC8.x, (u.y0 + y) * k - SC8.y, -SC8.z);
        }
      const f = bk.frame;
      if (f && f !== u) {
        f.y0 ??= f.position.y;
        f.rotation.copy(u.rotation);
        f.position.y = f.y0 + y;
      }
    };
  function sway(dt, v, off, lat) {
    const s = S.eng.real,
      au = Sim.car(D.ty),
      a = clamp((v - SP.pv) / Math.max(dt, 0.008), -9, 9);
    SP.pv = v;
    if (calm || D.ty == 'velo') return;
    const K = 26 + s.sp * 15,
      c = 1.2 + s.am * 1.55,
      n = off ? 2.6 : 0.5,
      w = Math.min(1, Math.abs(v) / 9);
    for (let i = 0; i < 2; i++) {
      const h = Math.min(dt, 0.04) / 2;
      SP.vp += (a * 0.42 - K * SP.p - c * SP.vp) * h;
      SP.vr += (lat * 0.5 - K * SP.r - c * SP.vr) * h;
      SP.vy += ((Math.random() - 0.5) * n * w * 34 * (0.4 + s.sp * 0.08) - K * 1.6 * SP.y - c * SP.vy) * h;
      SP.p += SP.vp * h;
      SP.r += SP.vr * h;
      SP.y += SP.vy * h;
    }
    const p = clamp(SP.p, -0.11, 0.11),
      y = clamp(SP.y, -0.07, 0.07);
    if (au) {
      const u = bk.shell;
      u.y0 ??= u.position.y;
      {
        const k9 = Math.min(1, Sim.prep(D.ty, s).ro ?? 1);
        u.rotation.set(clamp(SP.r * k9, -0.055 * k9, 0.055 * k9), 0, p * (0.4 + 0.6 * k9));
      }
      u.position.y = u.y0 + y;
      suitC(u, y);
    } else {
      bk.rotateZ(p * 0.55);
      bk.position.y += y * 0.5;
    }
  }
  function soil(dt, off, v) {
    const f = S.frame;
    f.mud = clamp(
      (f.mud || 0) +
        dt * Math.min(1, Math.abs(v) / 8) * (off ? 0.02 + wetK() * 0.03 : wetK() * 0.004 + snowK() * 0.003 + 0.0004) -
        (rainK() > 0.3 && !off && snowK() < 0.3 ? dt * 0.003 : 0),
      0,
      1,
    );
    World.wx.mud.value = f.mud;
    World.dent(World.wx, f.dg, f.ty);
  }
  function hud(dt, v, th, off, st, pos, sky, sun) {
    const e = S.eng,
      x = D.e,
      ty = D.ty,
      fv = (W > HH ? 55 : 66) + Math.min(12, Math.abs(v) * 0.35);
    if (Math.abs(fv - rcam.fov) > 0.15) {
      rcam.fov += (fv - rcam.fov) * dt * 3;
      rcam.updateProjectionMatrix();
    }
    sky.position.copy(rcam.position);
    sky.material.uniforms.tm.value = S.t;
    sun.position.copy(pos).add(V(14, 24, 10));
    sun.target.position.copy(pos);
    {
      const f = D.free ? V(Math.sin(D.hd), 0, Math.cos(D.hd)) : RD.at(D.s).t;
      sceneFx(D.free ? VW : RD, dt, pos, f, f.x * v, f.z * v);
    }
    Snd.engine(ty, x.rpm, th, x.knock, e.w.k, dt, e.set);
    Snd.drive(Math.abs(v), off, D.sl && !off);
    $('vit').textContent = Math.round(Math.abs(v) * 3.6);
    $('dist').textContent = km(D.d / 1000) + (e.real.n > 1 ? ', vitesse ' + (x.gear + 1) : '');
    $('tr').textContent = S.own.tours ? Math.round(x.rpm / 50) * 50 + ' tr/min' : '';
    if ((D.cq = (D.cq || 0) - dt) < 0) {
      const q = UE(e.set.en) == 'kWh' ? x.kwh || 0 : x.fuel,
        dd = D.d - (D.cd || 0);
      if (dd > 6) {
        const c = (Math.max(0, q - (D.cf || 0)) / dd) * 1e5;
        D.ci = D.ci == null ? c : D.ci + (c - D.ci) * 0.45;
      } else if (Math.abs(v) < 1) D.ci = null;
      D.cf = q;
      D.cd = D.d;
      D.cq = 0.7;
    }
    $('tt').textContent = [
      D.ci != null ? num(D.ci, 1) + '\u00a0' + UE(e.set.en) + '/100' : '',
      S.own.thermo ? Math.round(x.T) + ' °C' : '',
      e.real.en
        ? ['', 'batterie ', 'hydrogène ', 'réservoir ', 'eau ', 'air '][e.real.en] +
          Math.round(x.bat * 100) +
          ' %' +
          (e.real.en == 4
            ? ', pression ' + Math.round((x.vp || 0) * 12) + ' bars'
            : e.real.en == 5 && x.gl > 0.15
              ? ', givre'
              : x.bat < 0.12 && e.real.en < 3
                ? ' au ralenti'
                : '')
        : e.real.hy
          ? 'batterie ' + Math.round(x.bat * 100) + ' %'
          : '',
    ]
      .filter(Boolean)
      .join(', ');
    {
      const c = D.cs,
        el = $('jg');
      el.hidden = !c;
      $('stand').hidden = !c || c.rf < 2 || !!D.ps;
      if (c) {
        const p = Math.round((1 - c.pn) * 100),
          f = Math.round(c.fu * 100);
        el.children[0].lastChild.firstChild.style.width = p + '%';
        el.children[1].lastChild.firstChild.style.width = f + '%';
        el.children[0].className = p < 30 ? 'ko' : '';
        el.children[1].className = f < 160 / c.nf ? 'ko' : '';
        const t9 = PITN[D.pit];
        if ($('stand').textContent != t9) $('stand').textContent = t9;
        $('stand').className = D.pit ? 'on' : '';
      }
    }
    $('aig').style.transform =
      `rotate(${-120 + 240 * Math.min(1.04, S.own.tours ? x.rpm / (e.real.r * 1.18) : (Math.abs(v) * 3.6) / Sim.tt({ velo: 70, mob: 100, moto: 200, auto: 200 }, ty, 'v'))}deg)`;
    $('chaud').style.strokeDashoffset = S.own.thermo ? 100 - clamp((x.T - 40) / 200, 0, 1) * 100 : 100;
    $('chaud').style.stroke = x.T > 200 ? '#ff6a4a' : '#8fd0e6';
    $('stick').lastElementChild.style.transform = `translateX(${st * 42}px)`;
    state.P.value = pState();
    state.L.value = 1;
    R.toneMappingExposure = 1.05;
    soil(dt, off, v);
    rideAnim(bk, Math.abs(v), st, D.lean, dt);
    if (D.race) for (const q of D.race.r) rideAnim(q.m, q.v, 0, 0, dt);
    sway(dt, v, off, D.free ? D.la || 0 : Sim.car(D.ty) ? RD.at(D.s).cur * v * v - st * 2 : -RD.at(D.s).cur * v * v + st * 2);
    const kv = Math.abs(v) * 3.6;
    if (kv > (S.rec[ty] || 0)) S.rec[ty] = kv;
  }
  function drive(dt) {
    if (D.free) return driveFree(dt);
    const e = S.eng,
      ty = D.ty,
      K = D.keys,
      rc = D.race,
      hold = rc && rc.cd > 0;
    if (hold) {
      const a = Math.ceil(rc.cd);
      rc.cd -= dt;
      if (Math.ceil(rc.cd) != a) Snd.fx('beep', rc.cd <= 0);
      $('cd').textContent = rc.cd > 0 ? Math.ceil(rc.cd) : 'Partez';
    } else if (rc && D.t > 1) $('cd').textContent = '';
    const th = D.th || K.ArrowUp ? 1 : 0,
      br = D.br || K.ArrowDown || hold ? 1 : 0,
      s0 = clamp(D.st + (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + (hold ? 0 : boite(dt, th) * Math.min(1, D.v / 6)), -1.1, 1.1);
    if (!hold) D.t += dt;
    let r = RD.at(D.s);
    const HW = RD.HW,
      k0 = Sim.prep(ty, e.real),
      st = (D.sy = (D.sy || 0) + (s0 - (D.sy || 0)) * (1 - Math.exp(-dt / (k0.ta || 0.06))));
    const tb9 = Math.floor(D.s / RD.L);
    if (D.ps) standTick(dt);
    for (let i = 0; i < (D.ps ? 0 : 3); i++) {
      const h = dt / 3,
        g = Math.abs(D.u) > HW;
      if (hold) {
        D.e.rpm += ((th ? e.real.r * 0.8 : 1300) - D.e.rpm) * h * 6;
        continue;
      }
      const sec9 = D.cs && D.cs.fu <= 0 && D.v > 5;
      D.v = Sim.step(ty, e.real, e.w, D.e, D.v, r.slope, 0, sec9 ? 0 : th, br, h, g);
      D.s += D.v * h;
      D.d += D.v * h;
      const grip =
        (0.46 /
          ((k0.mu * Sim.grip(e.real, D.e.wet, D.e.sn, D.e.te) * (D.cs ? gomK(D.cs.pn) : 1) + (k0.dn * D.v * D.v) / (k0.m0 * 9.81)) * (k0.lt || 1)) /
          (RD.pi && !RD.terre ? 1.18 : 1)) *
        (br ? 1.25 : 1);
      {
        const g9 = Math.min(1, Sim.grip(e.real, D.e.wet, D.e.sn, D.e.te)),
          ul =
            (st * (k0.ag || 1) * (4.8 + D.v * 0.07) * (0.45 + 0.55 * g9) + r.cur * D.v * D.v * grip) * braque(D.v) +
            (D.e.slip && th && g9 < 0.92 ? Math.sin(D.t * 2.6) * (1 - g9) * Math.min(1, D.v / 9) * 2.6 : 0);
        D.ul = g9 > 0.92 ? ul : (D.ul || 0) + (ul - (D.ul || 0)) * (1 - Math.exp(-h / (0.02 + 0.75 * (1 - g9) ** 1.2)));
        D.u += D.ul * h;
      }
      if (Math.abs(D.u) > HW + 3.6) {
        D.u = Math.sign(D.u) * (HW + 3.6);
        if (D.v > 4 && S.t - (D.ck || -9) > 0.9) {
          const q9 = RD.at(D.s);
          D.ck = S.t;
          choc(D.u > 0 ? 3 : 2, clamp(D.v * 0.014, 0.04, 0.4), q9.p.clone().add(V(-q9.t.z * D.u, 0.3, q9.t.x * D.u)));
        }
        D.v *= 0.96;
      }
    }
    if (!hold && !D.ps) {
      jaugeTick(dt, r, k0, br);
      if (D.pit && Math.floor(D.s / RD.L) > tb9 && Math.floor(D.s / RD.L) < D.laps) standIn();
    }
    if (!hold) anaTick(dt, th, br);
    const x = D.e,
      v = D.v,
      off = !D.ps && Math.abs(D.u) > HW,
      side = Math.abs(r.cur) * v * v;
    D.vmax = Math.max(D.vmax, v);
    if (r.slope > 0.055 && v > 0) {
      D.inHill += dt;
      if (D.inHill > 3) D.hill = Math.min(D.hill, v);
    }
    clues(dt, th, r.slope, off, side);
    // véhicule
    r = RD.at(D.s);
    const n = V(-r.t.z, 0, r.t.x),
      pos = r.p.clone().addScaledVector(n, D.u);
    pos.y += off ? -0.02 - (Math.abs(D.u) - HW) * 0.2 : 0.07;
    bk.position.copy(pos);
    const au = Sim.car(ty) || !!bk.front,
      lv9 = leve(k0, r.cur * v * v, dt, ty),
      tl = au
        ? clamp(r.cur * v * v * 0.006 * k0.ro - st * 0.02 * k0.ro, -0.05 * k0.ro, 0.05 * k0.ro) + lv9
        : clamp(st * 0.2 * Math.min(1, v / 6) - r.cur * v * v * 0.065, -0.65, 0.65);
    D.lean += (tl - D.lean) * Math.min(1, dt * 6);
    {
      const y9 = v > 0.4 ? clamp(Math.atan2(D.ul || 0, v), -0.42, 0.42) * 0.8 : 0,
        y0 = D.ya || 0;
      D.ya = y0 + (y9 - y0) * (1 - Math.exp(-dt * 9));
      heading(bk, r, D.lean);
      bk.rotateY(-D.ya);
      attelage(bk, r.cur - (v > 0.5 ? (D.ya - y0) / (dt * v) : 0), v, dt);
    }
    if (lv9) bk.position.y += Math.abs(Math.sin(lv9)) * 0.55 * (bk.k || 1);
    if (au) {
      for (const f of bk.front) f.rotation.y = -st * 0.35 - r.cur * 3;
    }
    if (!calm) bk.position.y += Math.sin(D.t * 70) * 0.004 * (th ? 1 : 0.4) * (1 + e.w.k * 3) + (off && v > 1 ? Math.random() * 0.05 : 0);
    for (const w of bk.wheels) w.rotation.z -= (v / ((w.R9 || bk.R) * bk.k)) * dt;
    if (bk.eng) bk.eng.wheel.rotation.z -= v * 2 * dt;
    {
      const s9 = S.eng?.real,
        T9 = D.e?.T ?? 90,
        th9 = s9 ? 72 + (s9.vw ?? 5) * 4 : 92;
      for (const f of bk.hel || [])
        f.rotation.x += dt * (s9?.wu == 3 || s9?.zu == 3 ? (T9 > th9 ? 34 : 4) : s9?.wu == 2 ? (T9 > th9 ? 24 : 8) : 6 + (D.e?.rpm || 0) / 210);
      if (bk.vol?.length) {
        bk.v9 = (bk.v9 ?? 0) + ((T9 > th9 ? 1 : 0) - (bk.v9 ?? 0)) * Math.min(1, dt * 2.5);
        for (const f of bk.vol) f.rotation.z = 1.32 * (1 - bk.v9) + 0.12;
      }
    }
    // adversaires
    /* aspiration : collé derrière un autre, l'air pousse moins. Pareil pour toi et pour eux */
    const aspi = (p, u, v, me) => {
      if (v < 9) return 0;
      let f = 0;
      for (const z of rc.r)
        if (z != me) {
          const g = z.p - p;
          if (g > 2.5 && g < 17 && Math.abs(z.u - u) < 1.1) f = Math.max(f, 1 - g / 20);
        }
      if (me) {
        const g = D.s - p;
        if (g > 2.5 && g < 17 && Math.abs(D.u - u) < 1.1) f = Math.max(f, 1 - g / 20);
      }
      return f * Math.min(1.3, v / 22) * 0.75;
    };
    if (rc && !hold) {
      D.as = aspi(D.s, D.u, D.v, null);
      if (th) D.v += D.as * dt;
    }
    if (rc) {
      for (const q of rc.r) {
        q.e.wet = D.e.wet;
        q.e.sn = D.e.sn;
        q.e.te = D.e.te;
        const gq = Sim.grip(q.s, D.e.wet, D.e.sn, D.e.te),
          a = RD.at(q.p),
          b2 = RD.at(q.p + q.v * 0.9 + 4),
          gap = D.s - q.p;
        /* une petite faute de temps en temps : il freine trop tard et s'écarte */
        if (!hold && (q.fa = (q.fa ?? 6 + Math.random() * 14) - dt) < -1.3) q.fa = (8 + Math.random() * 26) * q.sk;
        const fau = q.fa < 0 && Math.abs(b2.cur) > 0.006,
          sk = q.sk * (fau ? 1.12 : 1),
          al = sk * latR(q.k9, gq, q.v, RD.pi && !RD.terre) * (q.cs ? gomK(q.cs.pn) : 1),
          bf9 = freinR(q.k9, q.s, gq, q.v);
        let lim = 1e9;
        for (let d = 2; d < 10 + q.v * 3.2; d += 5 + q.v * 0.28)
          lim = Math.min(lim, Math.sqrt(al / Math.max(0.0015, Math.abs(RD.at(q.p + d).cur)) + 2 * bf9 * Math.max(0, d - 5)));
        const lq9 = Math.floor(q.p / RD.L);
        if (q.ps) rivStand(q, dt);
        else if (!hold && D.t > q.rt) {
          q.v = Sim.step(ty, q.s, q.w, q.e, q.v, a.slope, 0, q.v < lim ? 1 : 0, q.v > lim * 1.05, dt);
          q.w = Sim.fresh();
          q.v += aspi(q.p, q.u, q.v, q) * dt * 0.5;
          q.p += q.v * dt;
          if (q.cs) rivJauge(q, dt, lq9);
        }
        const a9 = RD.at(q.p);
        let tu = q.u0 - Math.sign(b2.cur) * Math.min(1, Math.abs(b2.cur) * 60) * HW * -0.42;
        if (fau) tu -= Math.sign(b2.cur) * HW * 0.5 * -1;
        /* il ferme la porte une fois, puis te laisse la place si tu es à sa hauteur */
        if (gap < -2.5 && gap > -15 && D.v > q.v - 1 && !hold) {
          if (!(q.df > -5)) {
            q.df = 2.2;
            q.du = D.u;
          }
          if (q.df > 0) tu = tu * 0.3 + q.du * 0.7;
        }
        if (q.df > -5) q.df -= dt;
        const G0 = D.gb,
          G1 = q.gb,
          hw9 = G0.hw + G1.hw,
          hl9 = G0.hl + G1.hl,
          lw = hw9 + (au ? 0.5 : 0.4);
        if (gap > -4.5 && gap < 12 && Math.abs(D.u - tu) < lw) {
          const sd = Math.abs(D.u - q.u) > 0.25 ? Math.sign(q.u - D.u) : D.u > 0 ? -1 : 1;
          tu = D.u + sd * lw;
          if (Math.abs(tu) > HW - 0.7) tu = D.u - sd * lw * (gap > 5 ? 1 : -1);
        }
        if (!q.ps && !D.ps && gap > 1 && gap < hl9 + 2.6 && Math.abs(D.u - q.u) < hw9 + 0.1 && q.v > D.v) q.v += (D.v - q.v) * Math.min(1, dt * 5);
        for (const z of rc.r)
          if (z != q) {
            const g2 = z.p - q.p;
            if (g2 > -1.5 && g2 < 9 && Math.abs(z.u - q.u) < G1.hw + z.gb.hw + 0.3) tu += z.u > q.u || (z.u == q.u && z.id > q.id) ? -1.5 : 1.5;
          }
        {
          /* il se décale comme un pilote : le volant met du temps à répondre */ const w9 = clamp(tu, -HW + 0.7, HW - 0.7),
            n9 = Math.ceil(dt / 0.02),
            h9 = dt / n9;
          q.uv ??= 0;
          for (let i = 0; i < (q.ps ? 0 : n9); i++) {
            q.uv += ((w9 - q.u) * 5 - q.uv * 4) * h9;
            {
              const m9 = Math.min(2.8, 0.4 * q.v);
              q.uv = clamp(q.uv, -m9, m9);
            }
            q.u += q.uv * h9;
          }
          if (!q.ps) q.u = clamp(q.u, -HW + 0.5, HW - 0.5);
        }
        {
          const gx = gap + G0.xc - G1.xc,
            dz = D.u + G0.zc - q.u - G1.zc,
            px = hl9 - Math.abs(gx),
            pz = hw9 - Math.abs(dz);
          if (px > 0 && pz > 0 && !q.ps && !D.ps) {
            const dv = Math.abs(D.v - q.v),
              sg = Math.sign(dz || 1),
              bout = px < pz * 1.1;
            if (bout) {
              if (gx < 0) {
                D.v = Math.min(D.v, q.v + 0.2);
                D.s -= px * Math.min(1, dt * 7);
                q.v += Math.min(0.8, dv * 0.25);
              } else {
                q.v = Math.min(q.v, D.v + 0.2);
                q.p -= px * Math.min(1, dt * 7);
              }
            } else {
              const e = Math.min(pz, dt * 3.2);
              D.u += sg * e * 0.5;
              q.u -= sg * e * 0.5;
              q.uv = Math.min(q.uv * sg, 0) * sg;
              D.v *= 1 - dt * 0.25;
              q.v *= 1 - dt * 0.25;
            }
            if (!hold && S.t - (D.ck || -9) > 0.9) {
              D.ck = S.t;
              choc(
                bout ? (gx < 0 ? 0 : 1) : D.u > q.u ? 2 : 3,
                clamp(bout ? 0.02 + dv * 0.022 : 0.015 + dv * 0.006, 0.015, 0.35),
                V(...bk.position.clone().lerp(q.m.position, 0.5).toArray()),
              );
            }
          }
        }
        const an = V(-a9.t.z, 0, a9.t.x),
          pp = a9.p.clone().addScaledVector(an, q.u);
        pp.y += 0.07;
        q.m.position.copy(pp);
        if (Math.abs(gap) < 60 && (q.sm = (q.sm || 0) - dt) < 0) {
          q.sm = 0.07 + Math.random() * 0.05;
          SM[RD.name].emit(
            V(au ? -1.85 : -0.92, 0.24, au ? 0.45 : 0.17)
              .applyQuaternion(q.m.quaternion)
              .add(pp),
            a9.t.clone().multiplyScalar(q.v * 0.55),
            [0.56, 0.55, 0.55],
            0.34,
            0.8,
            0.24,
          );
        }
        {
          const f4 = au || q.m.front,
            ya = Math.atan2(q.uv, Math.max(4, q.v)),
            tl = f4
              ? clamp(a9.cur * q.v * q.v * 0.006 * q.k9.ro, -0.05 * q.k9.ro, 0.05 * q.k9.ro)
              : clamp(-a9.cur * q.v * q.v * 0.065 + q.uv * 0.09, -0.6, 0.6),
            e9 = Math.min(1, dt * 6);
          q.ln = (q.ln || 0) + (tl - (q.ln || 0)) * e9;
          q.ya = (q.ya || 0) + (ya - (q.ya || 0)) * e9;
          heading(q.m, a9, q.ln);
          attelage(q.m, a9.cur, q.v, dt);
          q.m.rotateY(-q.ya);
          if (q.m.front) for (const f of q.m.front) f.rotation.y = -q.ya * 1.4 - a9.cur * 3;
        }
        for (const w of q.m.wheels) w.rotation.z -= (q.v / ((w.R9 || q.m.R) * q.m.k)) * dt;
        if (q.p >= RD.L * D.laps + 6 && !q.done) {
          q.done = 1;
          rc.place++;
        }
      }
      const pl = 1 + rc.r.filter((q) => q.p > D.s).length;
      $('pos').textContent = pl + 'e sur 4';
      if (pl == 1) $('pos').textContent = '1er sur 4';
      if (D.as > 0.15 && th) $('pos').textContent += ', aspiration';
      if (D.laps > 1) $('pos').textContent += ', tour ' + Math.min(D.laps, 1 + Math.floor(D.s / RD.L));
      rc.pl = pl;
      {
        const z = (D.s + 60) % RD.L;
        RD.ban.visible = z < 190;
      }
    }
    if (D.ch) chrTick(dt);
    if (D.pr && !hold) pratTick(dt);
    if (D.pi) piTick(dt, br);
    if (RD.terre && v > 3 && !hold && (D.po9 = (D.po9 || 0) - dt) < 0) {
      D.po9 = 0.05;
      const c9 = [0.62, 0.48, 0.34],
        sm9 = SM[RD.name],
        em = (m, p0, t9, v9) =>
          sm9.emit(
            V(au ? -1.6 : -0.9, 0.15, rand(-0.5, 0.5) * (au ? 1 : 0.2))
              .applyQuaternion(m.quaternion)
              .add(p0),
            t9
              .clone()
              .multiplyScalar(v9 * 0.3)
              .add(V(rand(-0.5, 0.5), rand(0.3, 0.9), rand(-0.5, 0.5))),
            c9,
            0.45 + Math.min(0.6, v9 * 0.015),
            1.1,
            0.34,
          );
      em(bk, pos, r.t, v);
      if (rc) for (const q of rc.r) if (Math.abs(q.p - D.s) < 45) em(q.m, q.m.position, RD.at(q.p).t, q.v);
    }
    puffs(hold ? 0 : dt, th, br, v, au, pos, r.t, off, side > 7.5);
    // caméra
    const gx = Math.max(0, (bk.L || 3.5) - 3.6),
      bd2 = (au ? 7.2 : 5.6) + gx * 1.7,
      lg = v / (6 + v * 0.5);
    if (!D.cam) {
      D.lg = lg;
      D.cu = D.u * 0.82;
    }
    D.lg += (lg - D.lg) * (1 - Math.exp(-dt * 2.5));
    D.cu += (D.u * (D.ps ? 1.06 : 0.82) - D.cu) * (1 - Math.exp(-dt * (6 + v * 0.5)));
    const back = RD.at(D.s - bd2 - D.lg);
    D.cam = back.p.clone().addScaledVector(V(-back.t.z, 0, back.t.x), D.cu);
    D.cam.y += (au ? 2.5 : 2.3) + gx * 0.5;
    rcam.position.copy(D.cam);
    if (!calm && v > 12) rcam.position.y += Math.sin(D.t * 31) * 0.0009 * v;
    const ah = RD.at(D.s + 8 + v * 0.25)
      .p.clone()
      .addScaledVector(n, D.u * 0.7);
    ah.y += 0.9;
    rcam.lookAt(ah);
    D.sl = side > 7 && !off;
    hud(dt, v, th, off, st, pos, RD.sky, RD.sun);
    FX.render(RD.scene, rcam, view(RD));
    if (D.s >= RD.L * D.laps + 6) endRide(true);
  }
  /* ---------- pneus, réservoir et stand ----------
     pn : l'usure des pneus de 0 à 1, fu : ce qui reste dans le réservoir. Les deux sont comptés en tours tenus */
  const gomK = (p) => 1 - 0.07 * p - 0.34 * Math.max(0, (p - 0.68) / 0.32) ** 1.4;
  function tourF(ty, set, tr) {
    /* un tour propre : combien il dure et combien il boit */
    const o = {};
    const t = tourR(ty, set, tr, 0.95, o);
    return { t, f: o.f || 0, v: o.v };
  }
  function jauge(rf, set, n) {
    const q = FOR9[rf][4];
    if (!q) return null;
    const ty = S.ty,
      s0 = Sim.norme(Sim.full(ty, {})),
      us = (s) => {
        const k = Sim.prep(ty, s, 0);
        return (k.tw * [1.3, 1, 1.15][s.tr | 0] * k.X.wt) / Math.max(1, s.d);
      },
      f = tourF(ty, set, RD.name).f,
      f0 = tourF(ty, s0, RD.name).f,
      rp = clamp(us(s0) / us(set), 0.6, 1.8),
      rf9 = set.en || !f || !f0 ? 1 : clamp(Sim.litres(ty, set) / f / (Sim.litres(ty, s0) / f0), 0.6, 1.9);
    return { rf, pn: 0, fu: 1, lp: n * (q > 1 ? 0.66 : 1.45) * rp, nf: n * (q > 1 ? 0.7 : 1.4) * rf9, f: f || 1, f9: 0, en: !!set.en };
  }
  function jaugeTick(dt, r, k0, br) {
    const c = D.cs;
    if (!c) return;
    const d = D.v * dt,
      lat = Math.min(1.5, (Math.abs(r.cur) * D.v * D.v) / 8);
    c.pn = Math.min(1, c.pn + (d / (c.lp * RD.L)) * (0.62 + 0.8 * lat * lat + (D.e.slip ? 2.2 : 0) + (br && D.v > 8 ? 0.5 : 0)));
    if (c.en) c.fu = Math.max(0, c.fu - d / (c.nf * RD.L));
    else {
      c.fu = Math.max(0, c.fu - Math.max(0, D.e.fuel - c.f9) / c.f / c.nf);
      c.f9 = D.e.fuel;
    }
    if (c.pn > 0.7 && !c.a1) {
      c.a1 = 1;
      say('Tes pneus sont presque finis : la machine glisse plus.' + (c.rf > 1 ? ' Pense au stand.' : ''), 1, 5000);
    }
    if (c.fu < 1.6 / c.nf && !c.a2 && D.s < RD.L * (D.laps - 1)) {
      c.a2 = 1;
      say("Plus qu'un tour d'essence.", 1, 5000);
    }
    if (c.fu <= 0 && !c.a3) {
      c.a3 = 1;
      D.pit ||= 1;
      say("Panne sèche. Roule au pas jusqu'au stand.", 0, 6000);
    }
  }
  const PITN = ['Stand', 'Pneus + plein', 'Pneus', 'Plein'],
    PITL = () => (RD.pi ? 98 : 26),
    PITU = () => RD.HW + (RD.pi ? 4.6 : 2.4),
    pitT = (m, c) => (m == 1 ? 3.4 + 4.5 * (1 - c.fu) : m == 2 ? 3.4 : 1.6 + 4.5 * (1 - c.fu));
  /* l'équipe : trois mécaniciens, une pile de pneus et un bidon, posés devant le garage */
  function equipe(s0) {
    const g = new THREE.Group(),
      a = RD.at(s0),
      n = V(-a.t.z, 0, a.t.x),
      M = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r }),
      bl = M(S.frame?.col ?? 0xc8432b),
      pe = M(0xd9a582),
      no = M(0x1b1c1e, 0.95),
      me = (G, m, x, y, z, p) => {
        const o = new THREE.Mesh(G, m);
        o.position.set(x, y, z);
        o.castShadow = true;
        p.add(o);
        return o;
      };
    g.h = [-1.1, 0.2, 1.3].map((x, i) => {
      const h = new THREE.Group();
      me(new THREE.CapsuleGeometry(0.2, 0.5, 3, 8), bl, 0, 1.05, 0, h);
      for (const z of [-0.1, 0.1]) me(new THREE.CapsuleGeometry(0.085, 0.55, 2, 6), no, 0, 0.4, z, h);
      for (const z of [-0.27, 0.27]) me(new THREE.CapsuleGeometry(0.065, 0.45, 2, 6).rotateZ(1.1), bl, 0.2, 1.1, z, h);
      me(new THREE.SphereGeometry(0.14, 10, 8), pe, 0, 1.62, 0, h);
      me(new THREE.SphereGeometry(0.15, 10, 6, 0, 7, 0, 1.5), bl, 0, 1.65, 0, h);
      h.position.set(x, 0, i == 1 ? -0.2 : 0);
      h.rotation.y = Math.PI / 2;
      g.add(h);
      return h;
    });
    for (let i = 0; i < 4; i++) me(new THREE.TorusGeometry(0.27, 0.1, 8, 18).rotateX(Math.PI / 2), no, 2.4, 0.1 + i * 0.2, 0.3, g);
    me(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 14), M(0xd9a02c), -2.1, 0.3, 0.2, g);
    const u = PITU() + (bk.gb9 ?? 1.2);
    g.position.copy(a.p).addScaledVector(n, u);
    g.position.y += 0.02;
    /* ils regardent la piste */
    g.rotation.y = Math.atan2(-n.x, -n.z);
    RD.scene.add(g);
    return g;
  }
  function standIn() {
    const c = D.cs,
      m = D.pit;
    if (!c) return;
    const b = Math.floor(D.s / RD.L) * RD.L;
    D.ps = { t: 0, a: clamp(PITL() / Math.max(7, D.v * 0.75), 1.8, 6), s: pitT(m, c), m, s0: D.s, s1: b + PITL(), u0: D.u, pn: c.pn, fu: c.fu };
    bk.gb9 = (D.gb?.hw || 0.5) + 0.75;
    D.ps.g = equipe(D.ps.s1);
    D.pit = 0;
    Snd.fx('tap');
  }
  function standTick(dt) {
    const q = D.ps,
      c = D.cs,
      ss = (x) => x * x * (3 - 2 * x);
    q.t += dt;
    if (q.t < q.a) {
      const x = q.t / q.a,
        y = 1 - (1 - x) ** 2,
        s = q.s0 + (q.s1 - q.s0) * y;
      D.v = (s - D.s) / dt;
      D.d += s - D.s;
      D.s = s;
      D.u = q.u0 + (PITU() - q.u0) * ss(x);
    } else if (q.t < q.a + q.s) {
      const x = (q.t - q.a) / q.s;
      D.v = 0;
      if (!q.f) Snd.fx('clunk');
      q.f = 1;
      if (q.m != 3) c.pn = q.pn * (1 - Math.min(1, x * 1.15));
      if (q.m != 2) c.fu = q.fu + (1 - q.fu) * x;
      q.g.h.forEach((h, i) => {
        h.position.z = (i == 1 ? -0.2 : 0) + Math.min(0.55, x * 4) * 0.9;
        h.rotation.x = 0;
        h.children.forEach(() => 0);
        h.scale.y = i == 1 ? 1 : 0.72 + 0.05 * Math.sin(S.t * 11 + i);
      });
      $('cd').textContent = num(Math.max(0, q.s - (q.t - q.a)), 1);
    } else {
      if (q.f == 1) {
        q.f = 2;
        $('cd').textContent = 'Go !';
        Snd.fx('beep', 1);
        c.a1 = c.pn > 0.7 ? 1 : 0;
        c.a2 = c.a3 = 0;
        if (D.e.bat != null) D.e.bat = 1;
        c.f9 = D.e.fuel;
      }
      const x = Math.min(1, (q.t - q.a - q.s) / 1.6);
      D.v = 2 + 8 * x;
      D.s += D.v * dt;
      D.d += D.v * dt;
      D.u = PITU() + (RD.HW - 1.3 - PITU()) * ss(x);
      if (x >= 1) {
        $('cd').textContent = '';
        World.trash(q.g);
        D.ps = null;
        D.ul = 0;
        D.e.gear = 0;
      }
    }
  }
  /* les adversaires comptent leurs tours comme toi */
  function rivJauge(q, dt, l0) {
    const c = q.cs,
      d = q.v * dt,
      l = Math.floor(q.p / RD.L);
    c.pn = Math.min(1, c.pn + d / (c.lp * RD.L));
    c.fu = Math.max(0, c.fu - d / (c.lf * RD.L));
    if (l > l0 && l < D.laps) {
      const re = D.laps - l;
      if (c.fu < Math.min(re, 1.12) / c.lf || (c.pn > 0.8 && re > 1)) {
        q.ps = {
          t: 0,
          a: clamp(PITL() / Math.max(7, q.v * 0.75), 1.8, 6),
          s: pitT(1, c) + Math.random() * 1.2,
          s0: q.p,
          s1: l * RD.L + PITL() + (q.id + 1) * 7,
          u0: q.u,
        };
      }
    }
  }
  function rivStand(q, dt) {
    const z = q.ps,
      ss = (x) => x * x * (3 - 2 * x);
    z.t += dt;
    if (z.t < z.a) {
      const x = z.t / z.a,
        p = z.s0 + (z.s1 - z.s0) * (1 - (1 - x) ** 2);
      q.v = (p - q.p) / dt;
      q.p = p;
      q.u = z.u0 + (PITU() - z.u0) * ss(x);
    } else if (z.t < z.a + z.s) q.v = 0;
    else {
      q.cs.pn = 0;
      q.cs.fu = 1;
      const x = Math.min(1, (z.t - z.a - z.s) / 1.6);
      q.v = 2 + 8 * x;
      q.p += q.v * dt;
      q.u = PITU() + (RD.HW - 1.3 - PITU()) * ss(x);
      if (x >= 1) {
        q.ps = null;
        q.uv = 0;
        q.e.gear = 0;
      }
    }
  }
  /* ---------- le tour à la loupe ----------
     chaque tour est découpé en tronçons de dix mètres. Après la sortie, on le compare à un tour parfait avec TA machine */
  const AD9 = 10;
  let AN9 = null;
  function anaTick(dt, th, br) {
    if (D.ps) {
      D.an = null;
      return;
    }
    const l = Math.floor(D.s / RD.L),
      N = Math.ceil(RD.L / AD9);
    let a = D.an;
    if (!a || a.l != l) {
      if (a && a.l >= 0 && a.ok && l == a.l + 1 && (!D.ab || a.T < D.ab.T)) D.ab = a;
      a = D.an = { l, T: 0, w: 0, n: 0, ok: D.s - l * RD.L < 40, t: new Float32Array(N), v: new Float32Array(N), f: new Uint8Array(N) };
    }
    const i = Math.min(N - 1, Math.floor((D.s - l * RD.L) / AD9));
    a.T += dt;
    a.w += (D.e.wet || 0) * dt;
    a.n += (D.e.sn || 0) * dt;
    a.t[i] += dt;
    a.v[i] = D.v;
    a.f[i] |= (th ? 1 : 0) | (br ? 2 : 0) | (Math.abs(D.u) > RD.HW ? 4 : 0) | (D.e.slip ? 8 : 0);
  }
  function anaFin() {
    const a = D.ab;
    D.ab = null;
    if (!a || !S.eng || !RD) return;
    const q = (AN9 = {
      tr: RD.name,
      ty: D.ty,
      id: S.eng.id,
      T: a.T,
      a,
      set: { ...S.eng.real },
      st: { ...S.eng.set },
      dep: a.l == 0,
      wet: a.w / a.T,
      sn: a.n / a.T,
    });
    later(anaG(q), () => {
      q.ok = 1;
      if (tab == 'essai') draw();
    });
  }
  function* anaG(q) {
    const o = {},
      B = parTemps(q, () => tourR(q.ty, q.set, q.tr, 1, o, q.dep ? 0 : 1));
    q.R = B;
    yield;
    /* où : on lisse, puis on prend les trois pires passages */
    const N = q.a.t.length,
      P = [];
    q.p = new Float32Array(N);
    for (let i = 0; i < N; i++) q.p[i] = q.a.t[i] - (o.t[i] || 0);
    const w = Math.max(5, Math.min(14, Math.round(N / 14))),
      pr = new Uint8Array(N);
    for (let k = 0; k < 3; k++) {
      let b = -1,
        m = 0.22;
      for (let i = 0; i + w <= N; i++) {
        let x = 0,
          z = 0;
        for (let j = i; j < i + w; j++) {
          x += q.p[j];
          z |= pr[j];
        }
        if (!z && x > m) {
          m = x;
          b = i;
        }
      }
      if (b < 0) break;
      let fl = 0,
        vm = 1e9,
        vr = 1e9,
        bt = 0,
        br = 0,
        ng = 0,
        cu = 0;
      const T = Roads.trace(q.tr);
      for (let j = b; j < b + w; j++) {
        pr[j] = 1;
        fl |= q.a.f[j] & 4;
        vm = Math.min(vm, q.a.v[j]);
        vr = Math.min(vr, o.v[j] || 1e9);
        if (q.a.f[j] & 2) bt++;
        if (o.b[j]) br++;
        if (!(q.a.f[j] & 1)) ng++;
        cu = Math.max(cu, Math.abs(T.cur[Math.floor((j * AD9) / T.ds) % T.N]));
      }
      P.push({
        i: b,
        w,
        s: m,
        t: fl
          ? 'Tu es sorti de la piste.'
          : cu > 0.006 && vr - vm > 1.2
            ? 'Tu passes à ' + Math.round(vm * 3.6) + ' km/h, ta machine en tient ' + Math.round(vr * 3.6) + '.'
            : bt > br + 2
              ? 'Tu freines trop tôt, ou trop longtemps.'
              : ng > w * 0.4
                ? 'Tu roules sans gaz : ta machine peut accélérer ici.'
                : 'Tu reprends les gaz trop tard, et ça se paie dans toute la ligne droite.',
      });
    }
    q.P = P;
    yield;
    /* quoi : un petit changement à la fois, et le temps que le tour parfait y gagne */
    const L = [],
      R = (k) => Sim.range(q.ty, k);
    for (const [k, d] of [
      ['z', 1],
      ['lw', 1],
      ['lw', -1],
      ['g', -0.07],
      ['g', 0.07],
      ['n', 1],
      ['cc', 0.08],
      ['r', 0.07],
      ['wi', 2],
      ['wi', -2],
      ['y', 2],
      ['am', 1],
      ['sp', 1],
      ['sp', -1],
      ['ep', -0.1],
    ]) {
      if (!okKey(q.ty, k) || typeof q.st[k] != 'number') continue;
      const [a, b, st] = rg(q.ty, k),
        v = clamp(+(Math.round((q.st[k] + (Math.abs(d) < 0.5 ? q.st[k] * d : d * Math.max(1, st))) / st) * st).toFixed(3), a, b);
      if (Math.abs(v - q.st[k]) < st * 0.5) continue;
      const s2 = { ...q.set, [k]: q.set[k] + v - q.st[k] };
      delete s2._t;
      delete s2._k;
      const g = B - parTemps(q, () => tourR(q.ty, s2, q.tr, 1, null, q.dep ? 0 : 1));
      if (g > 0.05) L.push({ k, v, g });
      yield;
    }
    L.sort((x, y) => y.g - x.g);
    q.m = L.filter((z, i) => L.findIndex((y) => y.k == z.k) == i).slice(0, 3);
    return q;
  }
  const anaUI9 = () => {
    const q = AN9;
    if (!q || q.ty != S.ty || q.id != S.eng?.id) return '';
    if (!q.ok) return '<div class="fiche solo"><h3>Ton tour à la loupe<span>calcul…</span></h3></div>';
    const e = q.T - q.R;
    return `<div class="fiche solo"><h3>Ton tour à la loupe<span>${secs1(q.T)}</span></h3><canvas id="ana9" width="560" height="330" style="display:block;width:100%;height:auto;border-radius:10px" aria-label="Le tracé : vert où tu es au niveau de ta machine, rouge où tu perds du temps"></canvas><p class="s">Vert : tu en tires tout. Rouge : tu perds du temps.</p><p>${e < 0.3 ? '<b>Tour presque parfait pour cette machine.</b> Pour aller plus vite, il faut la changer.' : `Un tour parfait avec ta machine : <b>${secs1(q.R)}</b>. Il te reste ${num(e, 1)} s à trouver en conduisant.`}</p>${q.P.map((p, i) => `<p class="s"><b>${i + 1}. ${num(p.s, 1)} s.</b> ${p.t}</p>`).join('')}${
      q.m?.length
        ? `<p><b>Ce que ta machine pourrait gagner ici</b></p>${q.m.map((z) => `<button class="dg" data-a="anreg:${z.k}"><b>${SET[z.k].n} : ${SET[z.k].u(q.st[z.k])} → ${SET[z.k].u(z.v)}</b><span>${num(z.g, 1)} s de moins par tour.</span></button>`).join('')}`
        : '<p class="s">Aucun petit réglage ne la rend plus rapide ici : elle est faite pour ce circuit.</p>'
    }</div>`;
  };
  function paintAna() {
    const c = $('ana9'),
      q = AN9;
    if (!c || !q?.p) return;
    const g = c.getContext('2d'),
      T = Roads.trace(q.tr);
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const p of T.pts) {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      z0 = Math.min(z0, p.z);
      z1 = Math.max(z1, p.z);
    }
    /* le plan est tourné pour prendre toute la largeur */
    const rt = x1 - x0 > z1 - z0,
      a = rt ? x1 - x0 : z1 - z0,
      b = rt ? z1 - z0 : x1 - x0,
      Z = Math.min(490 / a, 262 / b),
      mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2,
      X = (p) => 280 + (rt ? p.x - mx : p.z - mz) * Z,
      Y = (p) => 165 + (rt ? p.z - mz : -(p.x - mx)) * Z;
    g.fillStyle = '#23262a';
    g.fillRect(0, 0, 560, 330);
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = 17;
    g.strokeStyle = '#f1efe6';
    g.beginPath();
    T.pts.forEach((p, i) => (i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))));
    g.closePath();
    g.stroke();
    const N = q.p.length,
      at = (i) => T.pts[Math.floor((i * AD9) / T.ds) % T.N],
      sm = (i) => [-2, -1, 0, 1, 2].reduce((s, j) => s + q.p[(i + j + N) % N], 0) / 5;
    g.lineWidth = 12;
    for (let i = 0; i < N; i++) {
      const v = clamp(sm(i) / 0.09, 0, 1),
        p = at(i),
        r = at((i + 1) % N);
      g.strokeStyle = `hsl(${Math.round(135 - 135 * v)} 62% ${Math.round(44 + 6 * v)}%)`;
      g.beginPath();
      g.moveTo(X(p), Y(p));
      g.lineTo(X(r), Y(r));
      g.stroke();
    }
    q.P.forEach((z, i) => {
      const p = at(z.i + (z.w >> 1));
      g.beginPath();
      g.arc(X(p), Y(p), 17, 0, 7);
      g.fillStyle = '#f2a51d';
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = '#1b1b1b';
      g.stroke();
      g.fillStyle = '#1b1b1b';
      g.font = '700 21px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(i + 1, X(p), Y(p) + 7);
    });
  }
  const CAP = () => Sim.cap(S.ty, S.eng?.set),
    GOODS = [
      ['du courrier', 0.15],
      ['des œufs', 0.3],
      ['du pain', 0.3],
      ['des pièces moteur', 0.6],
      ['du vin en bouteilles', 0.7],
      ['de la farine', 0.85],
      ['du ciment', 1],
    ];
  function jobs() {
    const cap = CAP();
    S.jobs = S.jobs.filter((j) => j.ty == S.ty && j.kg <= cap);
    let g = 0;
    while (S.jobs.length < 3 && g++ < 60) {
      const P = Valley.PLACES,
        a = P[(Math.random() * P.length) | 0],
        b = P[(Math.random() * P.length) | 0];
      if (a == b || S.jobs.some((j) => j.a == a.id && j.b == b.id)) continue;
      const [n, k] = GOODS[(Math.random() * GOODS.length) | 0],
        kg = Math.max(3, Math.round(cap * k * rand(0.75, 1))),
        dk = (Math.hypot(a.x - b.x, a.z - b.z) / 1000) * 1.45;
      const mq = Math.random(),
        m = mq < 0.5 ? '' : mq < 0.78 ? 'urg' : 'pas',
        lim = Math.round(((dk * 1000) / Sim.tt({ velo: 9.5, mob: 12.5, moto: 17, auto: 16 }, S.ty, 'v')) * 1.18 + 14);
      S.jobs.push({
        m,
        lim,
        ty: S.ty,
        a: a.id,
        b: b.id,
        n: m == 'pas' ? ['la femme du maire', 'un notaire patraque', 'la doyenne', 'un ténor enrhumé'][(Math.random() * 4) | 0] : n,
        kg: m == 'pas' ? Math.min(cap, 70) : kg,
        pay: Math.round(
          (m == 'urg' ? 1.65 : m == 'pas' ? 1.5 : 1) *
            (S.biz.ferme ? 1.25 : 1) *
            (7 + dk * 13) *
            (0.7 + 0.6 * k) *
            Sim.tt({ velo: 1, mob: 2, moto: 4.4, auto: 9 }, S.ty, 'j') *
            (S.eng?.set.ar ? 1.5 : 1),
        ),
      });
    }
    return S.jobs;
  }
  /* épaves : cachées loin des routes, chacune cache un véhicule à remettre en état */
  const WTY = ['velo', 'mob', 'velo', 'moto', 'mob', 'moto', 'auto', 'moto', 'auto', 'auto'],
    WN = ['un vieux deux-roues', 'une épave'];
  let WR = null;
  function wrecks() {
    if (WR) return WR;
    WR = [];
    let sd = 311;
    const q = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let g = 0; g < 4000 && WR.length < 10; g++) {
      const x = VW.X0 + 80 + q() * (VW.X1 - VW.X0 - 160),
        z = VW.Z0 + 80 + q() * (VW.Z1 - VW.Z0 - 160),
        d = VW.dist(x, z),
        y = VW.h(x, z);
      if (
        d < 16 ||
        d > 48 ||
        y > 66 ||
        Math.abs(VW.h(x + 3, z) - VW.h(x - 3, z)) + Math.abs(VW.h(x, z + 3) - VW.h(x, z - 3)) > 2.2 ||
        VW.hit(x, z, 3) ||
        WR.some((o) => Math.hypot(o.x - x, o.z - z) < 210)
      )
        continue;
      WR.push({ x, z, y, i: WR.length, a: q() * 6 });
    }
    for (const w of WR) {
      if (S.wrk[w.i]) continue;
      const ty = WTY[w.i];
      World.paintVehicle([0x6d8a9c, 0x8a5a3a, 0x8b8f6a][w.i % 3]);
      const m = (w.m = World.vehicle(VW.scene, ty, Sim.full(ty, { c: 6 })));
      Hall.wear(m, 0.02);
      m.scale.setScalar(m.k);
      m.position.set(w.x, w.y - 0.06, w.z);
      m.rotation.set(Sim.car(ty) ? 0.04 : 1.35, w.a, 0, 'YXZ');
      m.stand.visible = false;
    }
    if (S.frame) paintV(S.frame);
    return WR;
  }
  function wreckTick() {
    for (const w of wrecks()) {
      if (S.wrk[w.i] || !w.m) continue;
      const d = Math.hypot(w.x - D.x, w.z - D.z);
      w.m.visible = d < 260;
      if (d < 95 && !w.sd) {
        w.sd = 1;
        const a = Math.atan2(w.x - D.x, w.z - D.z) - D.hd,
          s = Math.sin(a);
        say(
          'Quelque chose rouille dans les herbes, ' + (Math.cos(a) > 0.8 ? 'droit devant' : s > 0 ? 'sur la gauche' : 'sur la droite') + '.',
          1,
          6000,
        );
      }
      if (d < 7 && Math.abs(D.v) < 5) {
        S.wrk[w.i] = 1;
        const ty = WTY[w.i];
        World.trash(w.m);
        w.m = null;
        S.park.unshift({ frame: { ty, km: 400, col: COLS[(w.i * 3) % 10], mud: 0.8, ep: 1 }, eng: null });
        know(25);
        Snd.fx('done');
        say('Épave récupérée : ' + TN[ty].toLowerCase() + ". Elle t'attend dans la cour." + (S.biz.casse ? '' : ''), 0, 8000);
        save();
      }
    }
  }
  const place1 = (id) => Valley.PLACES.find((p) => p.id == id),
    roadName = { garage: 'ton garage' };
  let VW = null,
    VT = null;
  function roam(ji) {
    const e = S.eng;
    if (!e || e.todo.length || S.prest || S.lab || !S.frame || Sim.broken(e.w)) return;
    if (S.frame.rep) return say("C'est la machine d'un client : la route d'essai suffit.", 1);
    if (!VW) {
      $('but').textContent = 'La vallée se dessine…';
      if (roam.w) return;
      roam.w = 1;
      if (Charge.pret) {
        Charge.fais('La vallée se dessine', async (p) => {
          await p(0.08, 0.55);
          try {
            VW = Valley.build();
          } finally {
            roam.w = 0;
          }
          await p(0.55, 0.92);
          await chauffe(VW.scene, rcam);
          await p(0.92, 1);
          roam(ji);
          frame(0.033);
        });
        return;
      }
      setTimeout(() => {
        VW = Valley.build();
        roam.w = 0;
        roam(ji);
      }, 60);
      return;
    }
    Snd.init();
    mode = 'route';
    document.body.classList.add('rt', 'fr');
    $('drive').hidden = false;
    $('tray').hidden = $('rail').hidden = $('back').hidden = $('nav').hidden = true;
    TH = 0;
    $('hots').innerHTML = '';
    HOT = [];
    if (gh) World.trash(gh);
    gh = null;
    MQ.length = 0;
    msgNext();
    $('tip').hidden = true;
    Snd.setPlace('route');
    if (bk) World.trash(bk);
    if (be) World.trash(be);
    be = null;
    paintV(S.frame);
    setEnv(true);
    bk = World.vehicle(VW.scene, S.ty, e.set, { rd: 1, scarf: 'scarf' });
    World.rolling(bk);
    bk.scale.setScalar(bk.k);
    bk.rider.visible = true;
    bk.stand.visible = false;
    Object.assign(D, {
      free: 1,
      ty: S.ty,
      race: null,
      x: 2,
      z: 3,
      hd: 2.9,
      v: 0,
      rv: 0,
      e: { ...Sim.start(), live: 1 },
      d: 0,
      t: 0,
      vmax: 0,
      hill: 99,
      inHill: 0,
      seen: {},
      kn: 0,
      hot: 0,
      cold: 0,
      rev: 0,
      slip: 0,
      lean: 0,
      dead: false,
      th: 0,
      br: 0,
      st: 0,
      sst: 0,
      cam: null,
      gear: 0,
      sm: 0,
      job: null,
      got: 0,
      visit: { garage: 1 },
      met: {},
      y: null,
      earn: 0,
    });
    {
      const q = VW.nearRoad(0, 0),
        p = q.r.p[4],
        t = q.r.t[4];
      D.x = p.x - t.z * 1.6;
      D.z = p.z + t.x * 1.6;
      D.hd = Math.atan2(t.x, t.z);
    }
    SM ??= {};
    SM.vallee ??= Roads.smoke(VW.scene);
    const L = S.fleet.slice(0, 6).map((q) => ({ ...q }));
    const gen = mineT();
    while (L.length < 7) {
      const t = gen[L.length % gen.length];
      L.push({ ty: t, set: Sim.full(t, RIV[t][L.length % 3]) });
    }
    VT = Valley.traffic(VW, L);
    D.crate = World.grp(bk);
    World.box(
      D.crate,
      'card',
      ...(bk.crx
        ? ((q) => [0.75 * q, 0.5 * q, 0.75 * q, World.T(bk.crx[0], bk.crx[1] + 0.2 * q, bk.crz || 0)])(
            S.ty == 'cam' || S.ty == 'bus' || S.ty == 'camp' || S.ty == 'semi'
              ? 1.5
              : S.ty == 'tond' || S.ty == 'quad' || S.ty == 'mono'
                ? 0.55
                : Sim.car(S.ty)
                  ? 1.1
                  : 0.9,
          )
        : Sim.car(S.ty)
          ? [0.9, 0.5, 0.9, World.T(e.set.ar ? -1.12 : 0, e.set.ar ? 1.18 : Math.max(...e.set.p) + 0.3, 0)]
          : [0.5, 0.42, 0.46, World.T(S.ty == 'moto' ? -1.25 : -1.15, S.ty == 'velo' ? 1.6 : S.ty == 'mob' ? 1.5 : 1.75, 0)]),
      0.02,
    );
    World.bake(D.crate);
    D.crate.visible = false;
    if (ji != null) take(ji);
    else hint();
    valleyB();
    QA = '';
    applyQ('vallee');
    setTimeout(size, 0);
  }
  function take(i) {
    D.job = S.jobs[i] || null;
    D.got = 0;
    if (D.job) S.jobs.splice(i, 1);
    hint();
    act();
  }
  const target = () => (D.job ? place1(D.got ? D.job.b : D.job.a) : null);
  function hint() {
    const t = target();
    $('but').textContent = t
      ? (D.got ? 'Livre ' + D.job.n + ' : ' : 'Va charger ' + D.job.n + ' : ') + t.n.replace(/^(L)([ea]) /, 'l$2 ').replace('Ton', 'ton') + '.'
      : 'Balade libre. Lieux visités sans panne : ' + Object.keys(D.visit).length + ' sur ' + Valley.PLACES.length + '.';
  }
  function act() {
    const b = $('act'),
      t = target(),
      n = t && Math.hypot(D.x - t.x, D.z - t.z) < 16,
      sl = Math.abs(D.v + D.rv) < 2.2;
    let s = '';
    if (D.dead) s = '';
    else if (n) s = sl ? (D.got ? 'Livrer' : 'Charger ' + D.job.kg + ' kg') : 'Arrête-toi';
    else if (!t) {
      jobs();
      s = { urg: 'Urgence : ', pas: 'Passager : ' }[S.jobs[0].m] || 'Livraison : ';
      s += eur(S.jobs[0].pay);
    }
    if (b.textContent != s) b.textContent = s;
    b.hidden = !s;
    b.disabled = s == 'Arrête-toi';
  }
  $('act').onclick = () => {
    const t = target();
    if (!t) {
      take(0);
      Snd.fx('paper');
      return;
    }
    if (!D.got) {
      D.got = 1;
      D.tl = D.job.lim;
      D.conf = 100;
      D.crate.visible = D.job.m != 'pas';
      Snd.fx('clunk');
      say(
        (D.job.m == 'pas' ? 'En voiture. Roule en douceur' : D.job.kg + ' kg chargés') +
          (D.job.m == 'urg' ? ', ' + D.job.lim + ' secondes' : '') +
          '. Direction ' +
          place1(D.job.b).n.toLowerCase() +
          '.',
        1,
      );
    } else {
      const J = D.job,
        late = J.m == 'urg' && D.tl <= 0,
        sick = J.m == 'pas' && D.conf < 45,
        g = Math.round(J.pay * (late || sick ? 0.4 : 1));
      pay(-g);
      D.earn += g;
      S.st.liv = (S.st.liv || 0) + 1;
      S.rep += late || sick ? 0 : 0.5;
      know(5 + (J.m ? 3 : 0));
      if (J.m == 'urg' && !late) S.st.urg = (S.st.urg || 0) + 1;
      if (J.m == 'pas' && !sick) S.st.pas = (S.st.pas || 0) + 1;
      if (night() > 0.5 && rainK() > 0.3) S.st.nuit = 1;
      Snd.fx('coin');
      say((late ? 'Trop tard, on ne te paie pas tout : ' : sick ? 'Il descend tout blanc et paie du bout des doigts : ' : 'Livré : ') + eur(g) + '.');
      D.job = null;
      D.got = 0;
      D.crate.visible = false;
      save();
    }
    hint();
    act();
  };
  const ZCH = ["l'avant", "l'arrière", 'la gauche', 'la droite'],
    dmg = (f) => (f?.dg ? Math.max(...f.dg) : 0),
    dsum = (f) => (f?.dg ? f.dg.reduce((a, b) => a + b, 0) : 0);
  function choc(i, q, at) {
    const f = S.frame;
    if ((i == 0 && S.eng?.set.oa == 2) || (i > 1 && S.eng?.set.dc == 3)) q *= 0.58;
    if (!f || (f.rep && 0) || q < 0.015) return;
    f.dg ??= [0, 0, 0, 0];
    const w = f.dg[i];
    f.dg[i] = Math.min(1, w + q);
    delete f.rd;
    Snd.fx(q > 0.08 ? 'crash' : 'clunk');
    if (at) {
      const sm = D.free ? SM.vallee : SM[RD.name];
      for (let j = 0; j < 6 + q * 30 && j < 22; j++)
        sm.emit(
          at.clone().add(V(rand(-0.3, 0.3), rand(0.2, 0.8), rand(-0.3, 0.3))),
          V(rand(-3, 3), rand(1, 4), rand(-3, 3)),
          j % 3 ? [1, 0.7, 0.25] : [0.5, 0.48, 0.45],
          j % 3 ? 0.07 : 0.5,
          j % 3 ? 0.45 : 0.9,
          j % 3 ? 1 : 0.5,
        );
    }
    if (q > 0.12) S.eng.w.v = Math.min(0.95, (S.eng.w.v || 0) + q * 0.05);
    const s = f.dg[i] > 0.75 ? 3 : f.dg[i] > 0.4 ? 2 : 1;
    if (s > (w > 0.75 ? 3 : w > 0.4 ? 2 : w > 0.03 ? 1 : 0))
      say(
        'Choc à ' +
          ZCH[i] +
          (s == 3 ? ' : la tôle est enfoncée.' + (i ? '' : ' Le radiateur fuit.') : s == 2 ? " : c'est bien marqué." : '. Une bosse.'),
        1,
        3000,
      );
  }
  const chocDir = (hx, hz, fx, fz) => {
    const l = Math.hypot(hx, hz) || 1,
      a = (hx * fx + hz * fz) / l,
      b = (hx * -fz + hz * fx) / l;
    return a < -0.6 ? 0 : a > 0.6 ? 1 : b > 0 ? 2 : 3;
  };
  /* un véhicule cabossé tire d'un côté, traîne et chauffe */
  const boite = (dt, th) => {
    const g = S.frame?.dg;
    if (!g) return 0;
    const s = g[0] + g[1] * 0.5 + (g[2] + g[3]) * 0.3;
    D.v -= D.v * dt * s * 0.012;
    if (g[0] > 0.7) D.e.T += dt * (g[0] - 0.55) * (th ? 5 : 1.5);
    if (g[0] > 0.5 && (D.sg = (D.sg || 0) - dt) < 0) {
      D.sg = 0.09;
      const o = V(World.DLT[D.ty][0] * 0.8, 0.7, 0)
        .applyQuaternion(bk.quaternion)
        .multiplyScalar(bk.k || 1)
        .add(bk.position);
      (D.free ? SM.vallee : SM[RD.name]).emit(
        o,
        V(rand(-0.3, 0.3), 1.4, rand(-0.3, 0.3)),
        [0.85, 0.87, 0.88],
        0.6 + g[0] * 0.5,
        1.1,
        (g[0] - 0.4) * 0.8,
      );
    }
    return (g[3] - g[2]) * 0.14;
  };
  /* redresser la tôle : le temps passe et les bosses s'en vont */
  const redC = (f) => Math.max(4, Math.round(Sim.tt({ velo: 14, mob: 38, moto: 130, auto: 520 }, f.ty, 'p') * dsum(f)));
  function redTick(dt) {
    if (mode != 'garage') return;
    for (const f of [S.frame, ...S.park.map((p) => p.frame)]) {
      if (!f?.rd) continue;
      const k = dt / 16;
      let m = 0;
      f.dg = (f.dg || [0, 0, 0, 0]).map((x) => {
        x = Math.max(0, x - k);
        m = Math.max(m, x);
        return x;
      });
      if ((redTick.t = (redTick.t || 0) - dt) < 0) {
        redTick.t = 0.55 + Math.random() * 0.5;
        if (spot == 'garage') Snd.fx('clunk');
      }
      SHD = Math.max(SHD, 0.2);
      if (m <= 0) {
        delete f.dg;
        delete f.rd;
        Snd.fx('done');
        say('Tôle redressée. On ne voit plus rien.', 1);
        save();
        draw();
      }
    }
  }
  function driveFree(dt) {
    const e = S.eng,
      ty = D.ty,
      K = D.keys,
      th = D.th || K.ArrowUp ? 1 : 0,
      br = D.br || K.ArrowDown ? 1 : 0,
      st0 = clamp(D.st + (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), -1, 1),
      au = Sim.car(ty) || !!bk.front,
      load = D.got ? D.job.kg : 0,
      k0 = Sim.prep(ty, e.real, load);
    D.t += dt;
    const DR = DIR9[S.dir ?? 1],
      sv9 = Math.sign(st0) * Math.abs(st0) ** DR[1];
    D.sst +=
      (sv9 - D.sst) *
      (1 - Math.exp(-dt * (Math.abs(sv9) < Math.abs(D.sst) || sv9 * D.sst < 0 ? 8 : DR[2]) * clamp((0.09 / (k0.ta || 0.09)) ** 0.5, 0.5, 1.4)));
    const st = D.sst + boite(dt, th) * Math.min(1, D.v / 6);
    let slope = 0,
      off = false,
      yaw = 0;
    for (let i = 0; i < 3; i++) {
      const h = dt / 3,
        fx = Math.sin(D.hd),
        fz = Math.cos(D.hd),
        nr = VW.nearRoad(D.x, D.z),
        on = !!nr && nr.d < nr.r.w + 0.45;
      off = !on || !!nr.r.dirt;
      const G0 = (q) => (on || VW.dist(D.x, D.z) < 3 ? VW.base(D.x + fx * q, D.z + fz * q) : VW.h(D.x + fx * q, D.z + fz * q));
      slope = clamp((G0(1.6) - G0(-1.6)) / 3.2, -0.6, 0.6);
      const v0 = D.v;
      D.v = Sim.step(ty, e.real, e.w, D.e, D.v, slope, load, th, br, h, !on);
      if (D.got && D.job.m == 'pas')
        D.conf -= (Sim.car(ty) ? 1.2 - (e.set.dl ?? 5) * 0.04 : 1) * h * (Math.max(0, Math.abs((D.v - v0) / h) - 3.2) * 2.2 + (on ? 0 : D.v * 0.5));
      if (on && nr.r.dirt) D.v *= 1 - h * 0.035;
      if (!th && slope < -0.02 && !br) D.v = Math.max(D.v, Math.min(v0, 1));
      if (br && D.v < 0.15) D.rv += (-2.4 - D.rv) * h * 2;
      else D.rv += -D.rv * h * 6;
      if (Math.abs(D.rv) < 0.02) D.rv = 0;
      const v = D.v + D.rv,
        wb = au ? 2.2 : 1.35,
        gmax =
          (k0.mu * 9.81 + (k0.dn * v * v) / k0.m0) *
          (k0.lt || 1) *
          Math.min(1.15, k0.ag || 1) *
          Sim.grip(e.real, D.e.wet, D.e.sn, D.e.te) *
          0.82 *
          (on ? 1 : [0.45, 0.61, 0.84][e.real.tr]) *
          (br ? 0.75 : 1),
        kap = Math.min(Math.tan(0.55 * (k0.ag || 1)) / wb, (gmax * 1.05) / Math.max(1, v * v), (DR[3] * (k0.ag || 1)) / Math.max(1, Math.abs(v)));
      D.vq = Math.atan(kap * wb);
      yaw = v * kap * st;
      const la = Math.abs(yaw * v);
      D.sl = la > gmax;
      D.la = yaw * v;
      if (D.got && D.job.m == 'pas') D.conf -= h * Math.max(0, la - 3) * 2.4;
      if (D.sl) {
        yaw *= gmax / la;
        D.v *= 1 - h * 0.5;
      }
      D.hd -= yaw * h * (v < 0 ? 1 : 1);
      D.x += Math.sin(D.hd) * v * h;
      D.z += Math.cos(D.hd) * v * h;
      D.d += Math.abs(v) * h;
      const hh = VW.hit(D.x, D.z, au ? 1 : 0.45) || valleyHit(au ? 1 : 0.45);
      if (hh) {
        D.x += hh[0];
        D.z += hh[1];
        if (D.v > 3)
          choc(
            chocDir(hh[0], hh[1], Math.sin(D.hd), Math.cos(D.hd)),
            clamp((D.v - 2.5) * 0.035, 0.02, 0.7),
            V(D.x - hh[0], (D.y || 0) + 0.4, D.z - hh[1]),
          );
        if (D.v > 5) {
          D.conf -= 25;
          e.w.s = Math.min(0.99, e.w.s + D.v * 0.002);
        }
        D.v *= 0.35;
      }
      D.x = clamp(D.x, VW.X0 + 15, VW.X1 - 15);
      D.z = clamp(D.z, VW.Z0 + 15, VW.Z1 - 15);
    }
    const v = D.v,
      on2 = !!VW.onRoad(D.x, D.z);
    for (const a of VT)
      if (a.dd < (au ? 2.3 : 1.4) && a.m.visible) {
        const dx = D.x - a.x,
          dz = D.z - a.z,
          l = Math.hypot(dx, dz) || 1;
        D.x += (dx / l) * dt * 5;
        D.z += (dz / l) * dt * 5;
        if (v > 3) {
          D.v *= 0.8;
          if (S.t - (D.ck || -9) > 0.8) {
            D.ck = S.t;
            choc(chocDir(dx, dz, Math.sin(D.hd), Math.cos(D.hd)), clamp(v * 0.012, 0.03, 0.3), V((D.x + a.x) / 2, D.y + 0.5, (D.z + a.z) / 2));
          }
        }
      }
    D.vmax = Math.max(D.vmax, v);
    if (slope > 0.055) {
      D.inHill += dt;
      if (D.inHill > 3) D.hill = Math.min(D.hill, v);
    }
    clues(dt, th, slope, off, v * Math.abs(yaw));
    const gy = on2 || VW.dist(D.x, D.z) < 3 ? VW.base(D.x, D.z) + (on2 ? 0.1 : 0) : VW.h(D.x, D.z);
    D.y = D.y == null ? gy : D.y + (gy - D.y) * (1 - Math.exp(-dt * 20));
    const pos = V(D.x, D.y, D.z),
      f = V(Math.sin(D.hd), 0, Math.cos(D.hd));
    bk.position.copy(pos);
    const lv9 = leve(k0, yaw * v, dt, ty),
      tl = au ? clamp(yaw * v * 0.007 * k0.ro, -0.05 * k0.ro, 0.05 * k0.ro) + lv9 : clamp(Math.atan((yaw * v) / 9.81) * 0.95, -0.7, 0.7);
    D.lean += (tl - D.lean) * Math.min(1, dt * 7);
    bk.rotation.set(0, 0, 0);
    bk.rotateY(Math.atan2(-f.z, f.x));
    bk.rotateZ(Math.atan(slope));
    bk.rotateX(D.lean);
    attelage(bk, v > 0.3 ? yaw / v : 0, v, dt);
    if (lv9) bk.position.y += Math.abs(Math.sin(lv9)) * 0.55 * (bk.k || 1);
    if (au) for (const w of bk.front) w.rotation.y = -st * clamp((D.vq || 0) * 1.6 + 0.06, 0.08, 0.5);
    if (!on2 && v > 1 && !calm) bk.position.y += Math.random() * 0.05;
    for (const w of bk.wheels) w.rotation.z -= ((v + D.rv) / ((w.R9 || bk.R) * bk.k)) * dt;
    if (bk.eng) bk.eng.wheel.rotation.z -= v * 2 * dt;
    Valley.drive(VW, VT, dt, pos, 240);
    for (const a of VT)
      if (a.dd < 26 && a.q.who && !D.met[a.q.who + a.q.id]) {
        D.met[a.q.who + a.q.id] = 1;
        say(
          a.q.broken
            ? 'Au bord de la route : ' + a.q.who + ', en panne avec ta V' + a.q.id + '.'
            : a.q.id
              ? 'Tu croises ' + a.q.who + ' avec ta V' + a.q.id + '.'
              : 'Un véhicule de ' + a.q.who + ' passe.',
          1,
        );
      }
    VW.blades.rotation.z += dt * 0.5;
    const sm = SM.vallee;
    for (const a of VT)
      if (a.stop && a.dd < 90 && Math.random() < dt * 5) sm.emit(V(a.x, VW.h(a.x, a.z) + 0.9, a.z), V(0, 1, 0), [0.8, 0.8, 0.82], 0.7, 1.4, 0.35);
    puffs(dt, th, br, v, au, pos, f, !on2, D.sl);
    for (const p of Valley.PLACES)
      if (!D.visit[p.id] && Math.hypot(p.x - D.x, p.z - D.z) < 40) {
        D.visit[p.id] = 1;
        say(p.n + '.' + (S.vis[p.id] ? '' : Plus.BIZ[p.id] ? " Ce lieu est à vendre : vois ça sur l'écran Route." : ''), 1, 4500);
        if (!S.vis[p.id]) {
          S.vis[p.id] = 1;
          know(6);
        }
        hint();
        if (Object.keys(D.visit).length == Valley.PLACES.length) {
          const w = Math.round(120 * CM[ty]);
          if (!S.done['tour_' + ty]) {
            S.done['tour_' + ty] = S.done.vallee = 1;
            pay(-w);
            S.rep += 4;
            Snd.fx('done');
            say('Toute la vallée sans une panne ! ' + eur(w) + '.', 0, 9000);
          }
        }
      }
    if (D.got) D.tl -= dt;
    wreckTick(dt);
    const t = target();
    VW.beam.visible = !!t;
    if (t) {
      VW.beam.position.set(t.x, VW.h(t.x, t.z) + 28, t.z);
      VW.beam.material.uniforms.t.value = D.t;
    }
    if ((D.ac = (D.ac || 0) - dt) < 0) {
      D.ac = 0.25;
      act();
      minimap();
      $('arg').textContent = infi() ? '∞ €' : eur(S.money);
    }
    const lg = v / (4.5 + v * 0.35);
    if (!D.cam) {
      D.lg = lg;
      D.ch = D.hd;
      D.oy = null;
    }
    D.lg += (lg - D.lg) * (1 - Math.exp(-dt * 2.5));
    D.ch += Math.atan2(Math.sin(D.hd - D.ch), Math.cos(D.hd - D.ch)) * (1 - Math.exp(-dt * (3.5 + v * 0.16)));
    const gx = Math.max(0, (bk.L || 3.5) - 3.6),
      bd = (au ? 7.4 : 5.8) + gx * 1.7 + D.lg,
      ct = V(D.x - Math.sin(D.ch) * bd, 0, D.z - Math.cos(D.ch) * bd),
      oy = Math.max(VW.h(ct.x, ct.z) + 1.3, VW.base(ct.x, ct.z) + 1.3, D.y + 2.35 + gx * 0.5) - D.y;
    D.oy = D.oy == null ? oy : D.oy + (oy - D.oy) * (1 - Math.exp(-dt * 7));
    ct.y = D.y + D.oy;
    D.cam = ct;
    rcam.position.copy(D.cam);
    rcam.lookAt(D.x + f.x * 7, D.y + 1 + slope * 5, D.z + f.z * 7);
    hud(dt, v + D.rv, th, off, st, pos, VW.sky, VW.sun);
    FX.render(VW.scene, rcam, view(VW));
  }
  function minimap() {
    const c = $('map'),
      g = c.getContext('2d'),
      w = c.width,
      s = VW.ms * 2.1,
      m = VW.map;
    g.save();
    g.clearRect(0, 0, w, w);
    g.beginPath();
    g.arc(w / 2, w / 2, w / 2 - 2, 0, 7);
    g.clip();
    g.fillStyle = '#5d6b3d';
    g.fillRect(0, 0, w, w);
    g.translate(w / 2, w / 2);
    g.rotate(D.hd + Math.PI);
    g.drawImage(m, (VW.X0 - D.x) * s, (VW.Z0 - D.z) * s, m.width * 2.1, m.height * 2.1);
    for (const p of Valley.PLACES) {
      g.fillStyle = D.visit[p.id] ? '#f3efe6' : '#1b1b1b';
      g.beginPath();
      g.arc((p.x - D.x) * s, (p.z - D.z) * s, 4.5, 0, 7);
      g.fill();
    }
    g.fillStyle = '#4d7fa6';
    for (const a of VT)
      if (a.q.who) {
        g.beginPath();
        g.arc((a.x - D.x) * s, (a.z - D.z) * s, 3.4, 0, 7);
        g.fill();
      }
    const t = target();
    if (t) {
      let x = (t.x - D.x) * s,
        y = (t.z - D.z) * s;
      const l = Math.hypot(x, y),
        R0 = w / 2 - 13;
      if (l > R0) {
        x *= R0 / l;
        y *= R0 / l;
      }
      g.fillStyle = '#ff8a2a';
      g.strokeStyle = '#1b1b1b';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 8, 0, 7);
      g.fill();
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#e6a322';
    g.strokeStyle = '#1b1b1b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w / 2, w / 2 - 10);
    g.lineTo(w / 2 + 7, w / 2 + 8);
    g.lineTo(w / 2 - 7, w / 2 + 8);
    g.closePath();
    g.fill();
    g.stroke();
    $('md').textContent =
      (t ? km(Math.hypot(t.x - D.x, t.z - D.z) / 1000) : '') +
      (D.got && D.job.m == 'urg'
        ? ' · ' + Math.max(0, Math.ceil(D.tl)) + ' s'
        : D.got && D.job.m == 'pas'
          ? ' · ' + (D.conf > 75 ? 'détendu' : D.conf > 45 ? 'crispé' : 'malade')
          : '');
  }
  function chEnd(pl, E) {
    const c = chS(S.ty),
      P = [10, 6, 4, 2],
      L = [0, 1, 2].sort((a, b) => Plus.sr(c.sais * 7 + c.ev * 3 + a) - Plus.sr(c.sais * 7 + c.ev * 3 + b));
    c.pts[0] += P[pl - 1];
    const o = P.filter((_, i) => i != pl - 1);
    L.forEach((r, i) => (c.pts[r + 1] += o[i]));
    c.ev++;
    know(pl == 1 ? 18 : 8);
    if (pl == 1) {
      S.wins[S.ty] = (S.wins[S.ty] || 0) + 1;
      if (E.wx == 'neige') S.st.neige = 1;
      if (Sim.car(S.ty)) S.done.gagne = 1;
    }
    let t = (pl == 1 ? 'Victoire' : pl + 'e') + ', ' + P[pl - 1] + ' points.';
    if (c.ev >= 5) {
      const rk = 1 + c.pts.slice(1).filter((x) => x > c.pts[0]).length,
        w = Math.round(RACE[S.ty][1] * [4, 1.8, 0.8, 0][rk - 1] * (1 + c.div * 0.7));
      if (w) pay(-w);
      if (rk == 1) {
        S.cups = (S.cups || 0) + 1;
        know(30 + 20 * c.div);
        if (c.div < 3) {
          c.div++;
          t += ' Champion ! Tu montes en division ' + Plus.DIV[c.div] + '.';
        } else {
          c.plus = (c.plus || 0) + 1;
          t += " Champion d'Élite, saison " + c.sais + ' !';
        }
        press(
          'Un titre pour le garage',
          'Champion de ' + TN[S.ty].toLowerCase() + ', division ' + Plus.DIV[Math.max(0, c.div - (c.plus ? 0 : 1))] + '.',
        );
        S.rep += 6;
        Snd.fx('done');
      } else t += ' Saison finie : ' + rk + 'e au classement.';
      if (w) t += ' Prime : ' + eur(w) + '.';
      c.sais++;
      c.ev = 0;
      c.pts = [0, 0, 0, 0];
    }
    return t;
  }
  function endRide(full) {
    const e = S.eng,
      b = ver(),
      k = D.d / 1000,
      rc = D.race;
    if (D.w0 && !D.free) {
      e.w = D.w0;
      know(Math.min(10, k * 1.7));
    }
    D.w0 = null;
    e.km += k;
    S.st.km += k;
    S.frame.km += k;
    S.done.essai = 1;
    if (b) {
      b.km += k;
      b.vmax = Math.max(b.vmax || 0, D.vmax * 3.6);
      if (D.hill < 90) b.hill = D.hill * 3.6;
      if (k > 0.3) b.mv = mesV(e.ty, e.real);
    }
    S.last = {
      id: e.id,
      vmax: D.vmax * 3.6,
      hill: D.hill < 90 ? D.hill * 3.6 : 0,
      lap: full ? D.t : 0,
      mv: k > 0.3 ? mesV(e.ty, e.real) : null,
      c: D.d > 400 ? num(((UE(e.set.en) == 'kWh' ? D.e.kwh || 0 : D.e.fuel) / k) * 100, 1) + ' ' + UE(e.set.en) + ' aux 100' : '',
    };
    if (D.ps) {
      World.trash(D.ps.g);
      D.ps = null;
    }
    if (!D.free && !D.pi) {
      anaTick(0, 0, 0);
      anaFin();
    }
    D.ab = null;
    const PR9 = D.pr ? pratFin(full) : '';
    const CR9 = !!D.pr;
    D.pr = null;
    D.eau = D.pi ? D.eau : 0;
    const CF = !!D.ch,
      QF = D.ch?.ql;
    let QT = '';
    if (D.ch) {
      chrFin(full);
      QT = D.ch.qt || '';
      D.ch = null;
      $('pos').textContent = '';
    }
    const PF = !!D.pi;
    if (D.pi) {
      piFin(full);
      D.pi = null;
      D.eau = 0;
      $('pos').textContent = '';
    }
    know(Math.min(10, k * 1.7) * (S.last2 != e.id ? 1 : 0.4) + (k > 0.3 ? nouveau(e) : 0));
    S.last2 = e.id;
    const EE = D.ev;
    D.ev = null;
    if (rc && EE) {
      for (const q of rc.r) World.trash(q.m);
      RD.ban.visible = false;
      $('cd').textContent = $('pos').textContent = '';
      S.last.race = chEnd(full ? rc.pl : 4, EE) + apresCourse(rc.pl, full);
      note('Championnat : ' + S.last.race);
    } else if (rc) {
      for (const q of rc.r) World.trash(q.m);
      RD.ban.visible = false;
      $('cd').textContent = $('pos').textContent = '';
      const [, w1, w2] = D.rp || RACE[S.ty];
      let t;
      if (full) (S.gri ??= {})[S.ty] = clamp(gri(S.ty) + [1, 0, -0.4, -0.8][rc.pl - 1], -3, 6);
      if (full && rc.pl == 1) {
        pay(-w1);
        S.wins[S.ty] = (S.wins[S.ty] || 0) + 1;
        S.rep += 3;
        know(12);
        if (snowT() > 0.5) S.st.neige = 1;
        t = 'Victoire ! ' + eur(w1) + ' et toute la région en parle.';
        Snd.fx('done');
        if (Sim.car(S.ty)) S.done.gagne = 1;
      } else if (full && rc.pl == 2) {
        pay(-w2);
        S.rep++;
        t = 'Deuxième place, ' + eur(w2) + '.';
      } else t = full ? rc.pl + 'e. Rien à gagner, mais des choses à apprendre.' : 'Abandon.';
      t += apresCourse(rc.pl, full);
      S.last.race = t;
      note('Course : ' + t);
    }
    Snd.stop();
    mode = 'garage';
    setEnv(false);
    D.ow = null;
    document.body.classList.remove('rt');
    Snd.setPlace('garage');
    document.body.classList.remove('fr');
    $('act').hidden = true;
    if (D.free) {
      for (const a of VT) World.trash(a.m);
      VT = null;
      if (D.job && !D.got) S.jobs.unshift(D.job);
      if (D.earn) note('Vallée : ' + eur(D.earn) + ' de livraisons.');
      D.free = 0;
    }
    $('drive').hidden = true;
    MQ.length = 0;
    msgNext();
    World.trash(bk);
    bk = null;
    $('tray').hidden = false;
    tab = '';
    spot = 'garage';
    G.setCups(cupsN());
    fix();
    state.L.value = tgt.L;
    rebuild();
    save();
    draw();
    if (rc) 0;
    else if (PR9) {
      say(PR9, 0, 8000);
      note('Ton circuit : ' + PR9);
    }
    if (CR9) {
      SG.essai = 'cir';
      goTo('essai');
    }
    QA = '';
    applyQ('garage');
    setTimeout(size, 0);
    if (PF) {
      SG.essai = 'sortir';
      OPN.essaisortir = `Pisted'essai1`;
      goTo('essai');
    }
    if (QF) {
      SG.essai = 'sortir';
      OPN.essaisortir = 'Course1';
      goTo('essai');
      if (QT) say(QT, 0, 8000);
    } else if (CF) {
      SG.essai = RD?.name == 'pistec' ? 'cir' : 'chro';
      goTo('essai');
    } else if (rc) {
      SG.essai = EE ? 'champ' : 'sortir';
      if (!EE) OPN.essaisortir = 'Course1';
      goTo('essai');
      say(S.last.race + (PR9 ? ' ' + PR9 : ''), 0, 8000);
    }
  }
  $('rentrer').onclick = () => endRide(false);
  /* un appui change ce qu'on fera au stand, au prochain passage devant la ligne */
  $('stand').onclick = () => {
    D.pit = (D.pit + 1) % 4;
    Snd.fx('tap');
  };
  for (const [i, k] of [
    ['gaz', 'th'],
    ['frein', 'br'],
  ]) {
    const b = $(i);
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      D[k] = 1;
      b.classList.add('on');
      e.stopPropagation();
      Snd.init();
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        () => {
          D[k] = 0;
          b.classList.remove('on');
        };
    b.oncontextmenu = (e) => e.preventDefault();
  }
  {
    let id = null,
      x0 = 0;
    const d = $('drive');
    d.onpointerdown = (e) => {
      if (e.target.closest('button') || id !== null) return;
      id = e.pointerId;
      x0 = e.clientX;
      d.setPointerCapture(id);
    };
    d.onpointermove = (e) => {
      if (e.pointerId === id) {
        const R9 = D.free ? DIR9[S.dir ?? 1][0] : 55,
          dx = e.clientX - x0,
          m = D.free ? 5 : 0;
        if (Math.abs(dx) > R9 + m) x0 = e.clientX - Math.sign(dx) * (R9 + m);
        D.st = clamp((Math.sign(dx) * Math.max(0, Math.abs(dx) - m)) / R9, -1, 1);
      }
    };
    d.onpointerup = d.onpointercancel = (e) => {
      if (e.pointerId === id) {
        id = null;
        D.st = 0;
      }
    };
  }
  const KM = { z: 'ArrowUp', w: 'ArrowUp', s: 'ArrowDown', q: 'ArrowLeft', a: 'ArrowLeft', d: 'ArrowRight' },
    kk = (e) => KM[e.key.toLowerCase()] || e.key,
    typing = (e) => /INPUT|TEXTAREA/.test(e.target.tagName);
  addEventListener('keydown', (e) => {
    if (typing(e) || e.defaultPrevented) return;
    const k = kk(e);
    if (mode == 'route') {
      if (k.startsWith('Arrow')) {
        D.keys[k] = 1;
        e.preventDefault();
      }
    } else if (e.key == 'Escape') back();
    else if (free() && k.startsWith('Arrow') && e.target == document.body) {
      const q = 40;
      slide(k == 'ArrowLeft' ? q : k == 'ArrowRight' ? -q : 0, k == 'ArrowUp' ? q : k == 'ArrowDown' ? -q : 0);
    }
  });
  addEventListener('keyup', (e) => delete D.keys[kk(e)]);
  addEventListener('visibilitychange', () => Snd.pause(document.hidden));
  addEventListener('blur', () => {
    D.keys = {};
    D.th = D.br = 0;
  });

  /* ---------- carrosserie : tirer les points ---------- */
  /* deux-roues : cinq poignées, chacune suit sa pièce */
  const LP = {
      gd: ['Guidon', 'y', 0.04, (t) => [Sim.tt({ velo: 0.72, mob: 0.62, moto: 0.56 }, t, '1') - 0.0, 1.86]],
      rv: [
        'Réservoir',
        'y',
        0.022,
        (t) => [Sim.tt({ velo: 0.22, mob: 0.4, moto: 0.3 }, t, '1'), Sim.tt({ velo: 1.56, mob: 1.2, moto: 1.76 }, t, '1')],
      ],
      se: ['Selle', 'y', 0.026, (t) => [-0.55, Sim.tt({ velo: 1.7, mob: 1.56, moto: 1.57 }, t, '1')]],
      fo: [
        'Fourche',
        'x',
        0.026,
        (t) => [Sim.tt({ velo: 0.98, mob: 0.94, moto: 1.13 }, t, '1'), Sim.tt({ velo: 1.05, mob: 0.95, moto: 1.14 }, t, '1')],
      ],
      qu: ['Arrière', 'x', -0.044, (t) => [Sim.tt({ velo: -1.42, mob: -1.42, moto: -1.34 }, t, '1'), 1.36]],
    },
    LK = Object.keys(LP);
  {
    let act = -1,
      y0 = 0,
      p0 = 0,
      last = 0;
    const box = $('pts');
    for (let i = 0; i < 7; i++) {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Point ' + (i + 1) + ' de la silhouette');
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        act = i;
        e.stopPropagation();
        const K9 = SKK();
        if (K9) {
          const k = K9[i];
          if (!k) return;
          if (par != k) {
            par = k;
            draw();
          }
          y0 = e.clientY;
          p0 = S.draft[S.ty][k] ?? 5;
          return;
        }
        if (!Sim.car(S.ty)) {
          const k = LK[i];
          if (par != k) {
            par = k;
            draw();
          }
          y0 = LP[k][1] == 'y' ? e.clientY : e.clientX;
          p0 = S.draft[S.ty][k];
          return;
        }
        y0 = e.clientY;
        p0 = S.draft[S.ty].p[i];
      };
      b.onpointermove = (e) => {
        if (act != i) return;
        const K9 = SKK();
        if (K9) {
          const q = SKP();
          if (!q || !K9[i]) return;
          const g = psel == 'larg' ? Math.max(0.1, q.w[i][2]) * 0.036 : Math.max(0.12, q.h[i][1] - q.yb) * 0.06;
          setDraft(K9[i], p0 + ((psel == 'larg' ? e.clientY - y0 : y0 - e.clientY) * ptScale) / g);
          return;
        }
        if (!Sim.car(S.ty)) {
          const [, ax, g] = LP[LK[i]];
          setDraft(LK[i], p0 + ((ax == 'y' ? y0 - e.clientY : e.clientX - y0) * ptScale) / g);
          return;
        }
        const mpp = ptScale;
        DOI9 = performance.now();
        S.draft[S.ty].p[i] = clamp(p0 - (e.clientY - y0) * mpp, i == 0 || i == 6 ? 0.42 : i == 1 || i == 5 ? 0.5 : i == 4 ? 0.62 : 0.8, PMX(i));
        const t = performance.now();
        if (t - last > (Threads.st.geo ? 30 : 90)) {
          last = t;
          rebuild();
          if ($('fab')) $('fab').innerHTML = fab();
        }
      };
      b.onpointerup = b.onpointercancel = () => {
        if (act == i) {
          act = -1;
          rebuild();
          draw();
          save();
        }
      };
      b.onkeydown = (e) => {
        const d = e.key == 'ArrowUp' || e.key == 'ArrowRight' ? 1 : e.key == 'ArrowDown' || e.key == 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const K9 = SKK();
        if (K9) {
          if (!K9[i]) return;
          par = K9[i];
          draw();
          setDraft(K9[i], (S.draft[S.ty][K9[i]] ?? 5) + d);
          return;
        }
        if (!Sim.car(S.ty)) {
          par = LK[i];
          draw();
          setDraft(LK[i], S.draft[S.ty][LK[i]] + d);
          return;
        }
        S.draft[S.ty].p[i] = clamp(S.draft[S.ty].p[i] + d * 0.02, 0.42, PMX(i));
        rebuild();
        draw();
      };
      box.append(b);
    }
  }
  const PMX = (i) =>
    S.ty == 'util'
      ? i < 4
        ? 2.05
        : 1.3
      : S.ty == 'sup'
        ? i > 1 && i < 4
          ? 1.25
          : i == 1
            ? 1.15
            : 0.95
        : i > 1 && i < 4
          ? 1.62
          : i == 1
            ? 1.5
            : 1.15;
  let ptScale = 0.01;
  const tv = V(0, 0, 0);
  function movePts() {
    atMove();
    if ($('pts').hidden || !bk) return;
    const K9 = SKK();
    if (K9) {
      const q = SKP(),
        P = q && (psel == 'larg' ? q.w : q.h);
      if (!P) return;
      const pr = (p) => {
          tv.set(p[0], p[1], p[2]).applyMatrix4(bk.matrixWorld).project(cam);
          return [((tv.x + 1) / 2) * W, ((1 - tv.y) / 2) * HH];
        },
        o = P[2],
        a = pr(o),
        b = pr(psel == 'larg' ? [o[0], o[1], o[2] + 0.5] : [o[0], o[1] + 0.5, o[2]]);
      ptScale = 0.5 / Math.max(5, Math.abs(a[1] - b[1]));
      [...$('pts').children].forEach((el, i) => {
        el.hidden = i > 4;
        if (i > 4) return;
        const [x, y] = pr(P[i]);
        el.style.transform = `translate(${x - 22}px,${y - 22}px)`;
      });
      return;
    }
    const f = (x, y) => {
      const vs = Sim.TYPES[S.ty].vs || 1;
      tv.set(x * vs, y * vs, Sim.car(S.ty) ? 0.3 : 0)
        .applyMatrix4(bk.matrixWorld)
        .project(cam);
      return [((tv.x + 1) / 2) * W, ((1 - tv.y) / 2) * HH];
    };
    const a = f(0, 0),
      b = f(0, 1);
    ptScale = 1 / Math.max(10, Math.abs(a[1] - b[1]));
    [...$('pts').children].forEach((el, i) => {
      if (!Sim.car(S.ty)) {
        const k = LK[i];
        el.hidden = !k;
        if (!k) return;
        const [, ax, g, at] = LP[k],
          v = (S.draft[S.ty][k] - 5) * g,
          [x0, y01] = at(S.ty),
          [x, y] = f(x0 + (ax == 'x' ? v : 0), y01 + (ax == 'y' ? v : 0));
        el.style.transform = `translate(${x - 22}px,${y - 22}px)`;
        return;
      }
      el.hidden = false;
      const [x, y] = f(World.PX[i], S.draft[S.ty].p[i]);
      el.style.transform = `translate(${x - 22}px,${y - 22}px)`;
    });
  }

  /* ---------- usine : vue et pose ---------- */
  const facPin = () => S.pins.find((p) => p.id == S.fac?.pin);
  const usLim = () => {
    const o = OV.usine;
    o.lim = [S.fac.w * 0.8 + 1, S.fac.h * 0.8 + 1];
    o.z1 = Math.max(80, S.fac.w * 4);
  };
  function hallInit() {
    usLim();
    PM = null;
    PK = '';
    HL ??= Hall.scene(S.fac.w, S.fac.h);
    for (const g of FM.values()) World.trash(g);
    FM.clear();
    for (const e of S.fac.e) addMesh(e);
    vehMesh();
  }
  /* tous les modèles produits dans un atelier : le premier, puis ceux ajoutés à côté */
  const modsOf = (F) => {
      const a = pinOf(F),
        L = a ? [a] : [];
      for (const id of F?.lig || []) {
        const p = S.pins.find((p) => p.id == id);
        if (p && !L.includes(p)) L.push(p);
      }
      return L;
    },
    prods = (ty) =>
      (S.facs || [])
        .filter((F) => F.n)
        .flatMap((F) =>
          modsOf(F)
            .filter((p) => p.ty == ty)
            .map((p) => ({ F, p })),
        );
  const MDC = new WeakMap();
  function setM(F) {
    if (!F) return Fac.model();
    if (S.pins.length != setM.n || setM.s !== S.pins) {
      setM.n = S.pins.length;
      setM.s = S.pins;
      for (const p of S.pins) Fac.TYP[p.id] = p.ty;
    }
    const L = modsOf(F),
      c = MDC.get(F);
    if (c && c.n == L.length && c.vk == F.vk?.length && L.every((p, i) => c.L[i] === p && c.S[i] === p.set)) return Fac.use(c.m);
    const p = L[0],
      m = Fac.model(
        p?.ty,
        p?.set,
        L.map((p) => ({ id: p.id, ty: p.ty, set: p.set, n: p.n })),
        F.vk,
      );
    MDC.set(F, { m, n: L.length, vk: F.vk?.length, L, S: L.map((p) => p.set) });
    if (L.length > 1) F.wt = L.reduce((a, p) => a + Fac.WG[p.ty], 0) / L.length;
    else delete F.wt;
  }
  const LCOL = ['#2f86d6', '#e2562c', '#8a55c8', '#35a35a'],
    ldot = (i) => `<i class="ld" style="background:${LCOL[i]}"></i>`;
  function vehMesh() {
    const p = facPin(),
      L = modsOf(S.fac);
    setM(S.fac);
    if (HL && p) {
      World.paintVehicle(COLS[(+p.v || 0) % COLS.length]);
      HL.setVeh(p.ty, p.set);
      HL.tags(L.length > 1 ? L.map((p) => p.id) : []);
      HL.el = { s: Sim.elec(p.set), L: Object.fromEntries(L.map((p) => [p.id, Sim.elec(p.set)])) };
      if (L.length > 1) for (const q of L) HL.setVeh(q.ty, q.set, 'veh@' + q.id);
    }
  }
  const PLAT = (k) => k == 'belt' || k == 'all' || k == 'cross' || k == 'pass';
  function addMesh(e) {
    if (!HL) return;
    const g = PLAT(e.k) ? new THREE.Object3D() : Hall.machine(e.k, e.s),
      s = Fac.size(e.k),
      c = HL.cell(e.x, e.y);
    g.position.set(c.x + ((s - 1) * Hall.CS) / 2, 0, c.z + ((s - 1) * Hall.CS) / 2);
    g.rotation.y = (-e.r * Math.PI) / 2;
    g.userData.s = e.s;
    if (!PLAT(e.k)) HL.scene.add(g);
    FM.set(e, g);
    return g;
  }
  /* ces blocs prennent la place d'un morceau de convoyeur et gardent son sens */
  const BLOC = (k) => k == 'cross' || k == 'split' || k == 'tri',
    surB = (k, x, y) => {
      const o = BLOC(k) && Fac.at(S.fac, x, y);
      return o && o.k == 'belt' ? o : null;
    };
  function put(k, x, y, r, m) {
    const F = S.fac,
      c = Fac.K[k].c,
      b = surB(k, x, y);
    if (b) {
      const v = c - (b.pc ?? Fac.K.belt.c);
      if (S.money < v) {
        Snd.fx('bad');
        return null;
      }
      if (k == 'cross') {
        const f = Fac.forme(F, b);
        if (!f.in[b.r] && f.in.some((q) => q)) {
          Snd.fx('bad');
          say('Pose le croisement là où la ligne est droite, pas dans un virage.', 1, 3000);
          return b;
        }
      }
      GR?.push({ e: b, add: 2, was: etatE(b) });
      pay(v);
      b.pc = c;
      oublieM(b);
      Fac.conv(F, b, k, b.r);
      addMesh(b);
      Snd.fx('clunk');
      return b;
    }
    if (!Fac.free(F, k, x, y) || S.money < c) {
      Snd.fx('bad');
      return null;
    }
    pay(c);
    const e = Fac.add(F, k, x, y, r, m);
    addMesh(e);
    GR?.push({ e, add: 1 });
    Snd.fx(k == 'belt' || k == 'all' ? 'tap' : 'clunk');
    return e;
  }
  /* annuler : chaque geste est retenu en entier */
  let GR = null,
    UN = [],
    PV = null,
    PM = null,
    PK = '';
  const building = () => tab == 'usine' && !!tool && !!HL && mode == 'garage',
    undoOpen = () => {
      GR = [];
    },
    undoClose = () => {
      if (GR?.length) {
        UN.push(GR);
        if (UN.length > 30) UN.shift();
      }
      GR = null;
    };
  function rub(c) {
    const e = c && Fac.at(S.fac, c[0], c[1]);
    if (e?.k == 'pass') {
      const c1 = Fac.K.all.c;
      GR?.push({ e, add: 2, was: etatE(e) });
      pay(c1 - (e.pc ?? 90));
      e.pc = c1;
      Fac.conv(S.fac, e, 'all', (e.r + 1) % 4);
      Snd.fx('clunk');
    } else if (e) {
      GR?.push({ e, add: 0 });
      kill(e);
    }
  }
  /* plans : un morceau d'atelier gardé, à reposer ailleurs */
  let ZN = null,
    PMG = null,
    PMK = '';
  const plC = (p) => p.e.reduce((a, q) => a + Fac.K[q.k].c, 0);
  const planR = (p, t) => {
    let { w, h } = p,
      e = p.e.map((q) => ({ ...q }));
    for (let i = 0; i < t; i++) {
      e = e.map((q) => ({ ...q, x: h - q.y - Fac.size(q.k), y: q.x, r: (q.r + 1) % 4 }));
      [w, h] = [h, w];
    }
    return { w, h, e };
  };
  function planDe(x0, y0, x1, y1) {
    const F = S.fac,
      L = F.e.filter((e) => {
        const s = Fac.size(e.k);
        return e.x >= x0 && e.y >= y0 && e.x + s - 1 <= x1 && e.y + s - 1 <= y1;
      });
    if (L.length < 2) return say('Entoure au moins deux éléments.', 1);
    const mx = Math.min(...L.map((e) => e.x)),
      my = Math.min(...L.map((e) => e.y)),
      w = Math.max(...L.map((e) => e.x + Fac.size(e.k))) - mx,
      h = Math.max(...L.map((e) => e.y + Fac.size(e.k))) - my,
      has = (k) => L.some((e) => e.k == k),
      n =
        has('fin') && has('mot')
          ? 'Chaîne complète'
          : has('fin')
            ? 'Assemblage'
            : has('mot')
              ? 'Ligne moteur'
              : has('fond') || has('tour')
                ? 'Pièces moteur'
                : has('presse') || has('emb')
                  ? 'Tôlerie'
                  : has('moule')
                    ? 'Pneus'
                    : has('exp') || has('expg') || has('qd')
                      ? 'Sortie'
                      : 'Morceau';
    S.plans ??= [];
    if (S.plans.length > 9) return say('Dix plans au plus. Jettes-en un.', 1);
    const c = S.plans.filter((p) => p.n.startsWith(n)).length;
    S.plans.unshift({
      n: n + (c ? ' ' + (c + 1) : ''),
      w,
      h,
      e: L.map((e) => ({ k: e.k, x: e.x - mx, y: e.y - my, r: e.r, ...(e.m ? { m: e.m } : {}), ...(e.fl ? { fl: 1 } : {}) })),
    });
    tool = null;
    ZN = null;
    fcat = 'plans';
    Snd.fx('paper');
    say("Plan gardé. Tu peux le poser dans n'importe quel atelier.", 1);
    save();
    draw();
  }
  const planOk = (q, x, y) => {
    const F = S.fac;
    return x >= 0 && y >= 0 && x + q.w <= F.w && y + q.h <= F.h && q.e.every((e) => Fac.free(F, e.k, x + e.x, y + e.y));
  };
  const planAt = (c) => {
    const p = S.plans?.[+tool.split('-')[1]];
    if (!p) return null;
    const q = planR(p, tr),
      F = S.fac;
    return { p, q, x: clamp(c[0] - (q.w >> 1), 0, Math.max(0, F.w - q.w)), y: clamp(c[1] - (q.h >> 1), 0, Math.max(0, F.h - q.h)) };
  };
  function planVu(c) {
    const a = planAt(c);
    if (!a) return;
    const { p, q, x, y } = a,
      key = tool + '/' + tr;
    if (PMK != key || PMG?.parent != HL.scene) {
      if (PMG) World.trash(PMG);
      PMG = new THREE.Group();
      for (const e of q.e) {
        const s = Fac.size(e.k),
          g = PLAT(e.k)
            ? new THREE.Mesh(
                new THREE.BoxGeometry(Hall.CS * 0.94, e.k == 'all' ? 0.02 : 0.5, Hall.CS * 0.94).translate(0, e.k == 'all' ? 0.01 : 0.25, 0),
                World.mats.belt,
              )
            : Hall.machine(e.k, 1);
        g.position.set((e.x + s / 2) * Hall.CS, 0, (e.y + s / 2) * Hall.CS);
        g.rotation.y = (-e.r * Math.PI) / 2;
        PMG.add(g);
      }
      World.ghost(PMG);
      HL.scene.add(PMG);
      PMK = key;
    }
    const o = HL.cell(x, y);
    PMG.visible = true;
    PMG.position.set(o.x - Hall.CS / 2, 0.02, o.z - Hall.CS / 2);
    PV = { x, y, z: 1, zw: q.w, zh: q.h, ok: planOk(q, x, y) && S.money >= plC(p) };
  }
  function planPose(c) {
    const a = planAt(c);
    if (!a) return;
    const { p, q, x, y } = a,
      v = plC(p);
    if (!planOk(q, x, y)) {
      Snd.fx('bad');
      return say(q.w > S.fac.w || q.h > S.fac.h ? "Ce plan est plus grand que l'atelier." : 'Il y a déjà quelque chose à cet endroit.', 1);
    }
    if (S.money < v) {
      Snd.fx('bad');
      return say('Il manque ' + eur(v - S.money) + '.', 1);
    }
    pay(v);
    for (const e of q.e) {
      const n = Fac.add(S.fac, e.k, x + e.x, y + e.y, e.r, e.m);
      if (e.fl) n.fl = 1;
      addMesh(n);
      GR?.push({ e: n, add: 1 });
    }
    tool = null;
    Snd.fx('done');
    say(p.n + ' en place.', 1);
  }
  const PIM = new WeakMap(),
    planImg = (p) => {
      let u = PIM.get(p);
      if (!u) PIM.set(p, (u = planDes(p)));
      return u;
    },
    planDes = (p) => {
      const c = document.createElement('canvas'),
        z = Math.min(12, Math.floor(168 / Math.max(p.w, p.h * 1.5)) || 1);
      c.width = 176;
      c.height = 118;
      const g = c.getContext('2d');
      g.fillStyle = '#2b5a7a';
      g.fillRect(0, 0, 176, 118);
      g.strokeStyle = '#ffffff22';
      for (let i = 0; i < 176; i += z) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 118);
        g.stroke();
      }
      for (let i = 0; i < 118; i += z) {
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(176, i);
        g.stroke();
      }
      const ox = (176 - p.w * z) / 2,
        oy = (118 - p.h * z) / 2;
      for (const e of p.e) {
        const s = Fac.size(e.k),
          P = PLAT(e.k);
        g.fillStyle = e.k == 'all' ? '#8fb3a5' : P ? '#9fc6dd' : '#f3efe4';
        g.fillRect(ox + e.x * z + 0.5, oy + e.y * z + (e.k == 'belt' ? z * 0.2 : 0.5), s * z - 1, s * z - (e.k == 'belt' ? z * 0.4 : 1));
        if (!P) {
          g.fillStyle = '#c8432b';
          const [dx, dy] = Fac.DIR[e.r];
          g.fillRect(ox + (e.x + s / 2 + dx * s * 0.36) * z - 1.5, oy + (e.y + s / 2 + dy * s * 0.36) * z - 1.5, 3, 3);
        }
      }
      return c.toDataURL();
    };
  /* ---------- toutes les usines vues d'en haut, en direct ---------- */
  const totUI = () => {
    const L = S.facs || [],
      sum = L.reduce((a, F) => a + (F.gr || 0), 0),
      bad = L.reduce((a, F) => a + F.e.filter((e) => e.kp).length, 0);
    return `<div class="cpt"><div><b class="${sum < 0 ? 'bad' : ''}">${eur(sum)}</b><span>par minute</span></div><div><b>${L.reduce((a, F) => a + (F.staff || 0), 0)}</b><span>ouvriers</span></div><div><b class="${bad ? 'bad' : ''}">${bad}</b><span>en panne</span></div></div><div class="tot">${L.map(
      (F, i) => {
        setM(F);
        const M9 = modsOf(F),
          mn = (F.last || []).filter((q) => S.t - q[0] < 180),
          d = M9.length ? Fac.diag(F).t : 'Aucun modèle choisi.',
          z = siteOf(F);
        return `<div class="fiche solo"><h3>${esc(F.nom || 'Atelier ' + (i + 1))}<span class="${(F.gr || 0) < 0 ? 'bad' : ''}">${eur(F.gr || 0)} par min</span></h3><canvas class="vue" data-i="${i}" width="${F.w * 14}" height="${F.h * 14}" aria-label="Plan de ${esc(F.nom || '')}"></canvas><p>${M9.map((p, j) => (M9.length > 1 ? ldot(j) : '') + '<b>' + esc(p.n) + '</b>').join(', ')}${M9.length ? '. ' : ''}${mn.length ? num(mn.length / Math.min(3, Math.max(0.5, (S.t - mn[0][0]) / 60)), 1) + ' par minute. ' : ''}${F.rap && !F.rap.st ? '<b class="bad">Défaut de série, réponds !</b> ' : ''}${d}${z != 'gar' ? ' ' + SITEN[z] + '.' : ''}</p><div class="duo">${btn('tin:' + i, 'Y aller', { go: 1 })}${btn('foff:' + i, F.off ? 'Rouvrir' : 'Fermer')}</div></div>`;
      },
    ).join('')}</div>${L.filter((F) => !F.off).length > 1 ? btn('foffa', 'Fermer toutes les usines, sans salaires', { c: 'wide' }) : ''}`;
  };
  function paintTot() {
    if (tab != 'toutes') return;
    for (const c of document.querySelectorAll('canvas.vue')) {
      const F = S.facs[+c.dataset.i];
      if (!F) continue;
      const g = c.getContext('2d'),
        z = 14,
        bl = Math.sin(performance.now() / 160) > 0;
      g.fillStyle = F.dort || F.off ? '#6d675c' : '#cfc7b6';
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#0000000d';
      for (let i = 0; i < F.w; i++) for (let j = i % 2; j < F.h; j += 2) g.fillRect(i * z, j * z, z, z);
      for (const e of F.e) {
        const s = Fac.size(e.k),
          x = e.x * z,
          y = e.y * z;
        if (e.k == 'all') {
          g.fillStyle = '#9dbcae';
          g.fillRect(x, y, z, z);
        } else if (Fac.belt(e.k)) {
          g.fillStyle = '#4b5459';
          const h = e.r % 2;
          g.fillRect(x + (h ? 3 : 0), y + (h ? 0 : 3), h ? z - 6 : z, h ? z : z - 6);
        } else {
          g.fillStyle = e.kp
            ? bl
              ? '#e0412c'
              : '#8f1f12'
            : e.k == 'elec' || e.k == 'sol'
              ? '#e0b43a'
              : Fac.store(e.k) || 'pal qd qa pau arm'.includes(e.k)
                ? '#8d7b62'
                : e.run
                  ? '#3f9a68'
                  : e.why
                    ? '#d58b2a'
                    : '#9aa09c';
          g.fillRect(x + 1, y + 1, s * z - 2, s * z - 2);
          g.fillStyle = '#ffffff59';
          const [dx, dy] = Fac.DIR[e.r];
          g.fillRect(x + (s / 2 + dx * s * 0.36) * z - 2, y + (s / 2 + dy * s * 0.36) * z - 2, 4, 4);
          if (e.busy && e.p > 0) {
            g.fillStyle = '#ffffffb0';
            g.fillRect(x + 3, y + s * z - 6, (s * z - 6) * Math.min(1, e.p), 3);
          }
        }
      }
      for (const e of F.e)
        if (e.it)
          for (const i of e.it) {
            const [dx, dy] = Fac.DIR[i.d ?? e.r];
            g.fillStyle = { mat: '#7fb6d6', veh: '#8fe39a' }[Fac.cat(i.k)] || '#f2a51d';
            g.fillRect((e.x + 0.5 + dx * (i.p - 0.5)) * z - 3, (e.y + 0.5 + dy * (i.p - 0.5)) * z - 3, 6, 6);
          }
      for (const w of Fac.crew(F).L) {
        g.beginPath();
        g.arc((w.x + 0.5) * z, (w.y + 0.5) * z, 4, 0, 7);
        g.fillStyle = w.r == 'mt' ? '#ff7a2a' : '#ffd83a';
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#2b2620';
        g.stroke();
      }
    }
  }
  /* ---------- sauvegarde en fichier : elle passe d'un appareil à l'autre ---------- */
  const avant9 = () => {
      try {
        return !!localStorage.getItem(KEY + '-avant');
      } catch {
        return false;
      }
    },
    BAK = () => KEY + '-avant';
  async function pressG(t) {
    try {
      const st = new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'));
      return new Blob([await new Response(st).arrayBuffer()], { type: 'application/octet-stream' });
    } catch {
      return new Blob([t], { type: 'application/json' });
    }
  }
  async function lisG(b) {
    const u = new Uint8Array(await b.arrayBuffer());
    if (u[0] == 31 && u[1] == 139) return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return new TextDecoder().decode(u);
  }
  const horo = (s) => {
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60);
    return (h ? h + ' h ' : '') + m + ' min';
  };
  async function envoie9() {
    saveNow();
    const b = await pressG(pack(S)),
      d = new Date(),
      n =
        'garage-' +
        String(d.getDate()).padStart(2, '0') +
        '-' +
        String(d.getMonth() + 1).padStart(2, '0') +
        (S.libre ? '-libre' : '') +
        '.sauvegarde',
      f = new File([b], n, { type: 'application/octet-stream' });
    try {
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: 'Ma partie de Garage' });
        return say('Sauvegarde envoyée.', 1);
      }
    } catch (e) {
      if (e.name == 'AbortError') return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = n;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 9000);
    say('Fichier ' + n + ' enregistré dans tes téléchargements.', 1, 6000);
  }
  /* l'arbre des recherches reste où le doigt l'a laissé. Il ne bouge que pour montrer une recherche choisie qui n'est pas à l'écran */
  function arbre9(tp) {
    const t = $('pan').querySelector('.tree');
    if (!t) return;
    const m = tp && tp[0] == t.dataset.b;
    if (m) {
      t.scrollLeft = tp[1];
      t.scrollTop = tp[2];
    }
    const b = t.querySelector('[aria-pressed=true]'),
      k = b?.dataset.a || '';
    if (b && (!m || k != arbre9.k)) {
      const p = t.getBoundingClientRect(),
        q = b.getBoundingClientRect(),
        W = t.clientWidth,
        H = t.clientHeight;
      if (q.right < p.left + 30 || q.left > p.left + W - 30) t.scrollLeft += q.left - p.left - (W - q.width) / 2;
      if (q.bottom < p.top + 14 || q.top > p.top + H - 14) t.scrollTop += q.top - p.top - (H - q.height) / 2;
    }
    arbre9.k = k;
  }
  let IMP = null;
  function recoit9() {
    const i = document.createElement('input');
    i.type = 'file';
    i.onchange = async () => {
      const f = i.files[0];
      if (!f) return;
      try {
        const d = upgrade(JSON.parse(await lisG(f)));
        if (!d) throw 0;
        IMP = d;
        draw();
        $('pan').scrollTop = 1e6;
      } catch {
        say("Ce fichier n'est pas une sauvegarde de Garage.", 1, 5000);
      }
    };
    i.click();
  }
  const impUI = () =>
    IMP
      ? `<div class="fiche solo bon"><h3>Reprendre cette partie ?</h3><p><b>Dans le fichier :</b> ${eur(IMP.money)}, ${horo(IMP.t)} de jeu, véhicules : ${IMP.park.length + (IMP.frame ? 1 : 0)}, usines : ${(IMP.facs || []).length}.<br><b>Ici :</b> ${eur(S.money)}, ${horo(S.t)} de jeu, véhicules : ${S.park.length + (S.frame ? 1 : 0)}, usines : ${(S.facs || []).length}.</p>${btn('impok', 'Reprendre celle du fichier', { go: 1 })}${btn('impno', "Garder celle d'ici")}<p class="s">La partie d'ici est mise de côté, tu pourras y revenir.</p></div>`
      : '';
  const plansUI = () => {
    const L = S.plans || [],
      i = tool?.startsWith('plan-') ? +tool.slice(5) : -1,
      p = L[i];
    return `<p class="d s c hint">${tool == 'zone' ? 'Glisse le doigt en diagonale autour de ce que tu veux garder.' : p ? "Pose le doigt dans l'atelier, ajuste, relâche. Tout est acheté d'un coup : " + eur(plC(p)) + '.' : "Garde un morceau d'atelier qui marche, puis repose-le ici ou dans une autre usine."}</p><div class="acts">${ic('zone0', 'types', 'Entourer', { on: tool == 'zone' })}${ic('zall', 'usine', "Tout l'atelier", { off: S.fac.e.length < 2 })}${p ? ic('trot', 'rot', 'Tourner') + ic('pldel:' + i, 'del', 'Jeter') : ''}${UN.length ? ic('fundo', 'undo', 'Annuler') : ''}${ic('fplans', 'depl', 'Fermer')}</div>${L.length ? `<div class="tiles mach">${L.map((q, j) => `<button data-a="plan:${j}" aria-pressed="${i == j}" class="${S.money < plC(q) ? 'poor' : ''}"><img src="${planImg(q)}" alt=""><b>${esc(q.n)}</b><span>${eur(plC(q))}</span></button>`).join('')}</div>` : '<p class="c">Aucun plan pour l\'instant.</p>'}`;
  };
  function preview(c) {
    PV = null;
    if (PMG) PMG.visible = false;
    if (c && building() && tool == 'zone') {
      ZN ??= c;
      const x = Math.min(ZN[0], c[0]),
        y = Math.min(ZN[1], c[1]);
      PV = { x, y, z: 1, zw: Math.abs(c[0] - ZN[0]) + 1, zh: Math.abs(c[1] - ZN[1]) + 1, ok: 1 };
      return;
    }
    if (c && building() && tool.startsWith('plan-')) {
      if (PM) PM.visible = false;
      return planVu(c);
    }
    if (PM) PM.visible = false;
    if (!c || !building()) return;
    const [k] = tool.split('-'),
      z = Fac.size(k),
      x = z > 1 ? clamp(c[0], 0, S.fac.w - 2) : c[0],
      y = z > 1 ? clamp(c[1], 0, S.fac.h - 2) : c[1];
    PV = { x, y, z, ok: (Fac.free(S.fac, k, x, y) || !!surB(k, x, y)) && S.money >= Fac.K[k].c };
    if (PK != k || PM?.parent != HL.scene) {
      if (PM) World.trash(PM);
      PM = Hall.machine(k, 1);
      World.ghost(PM);
      HL.scene.add(PM);
      PK = k;
    }
    PM.visible = true;
    const q = HL.cell(x, y);
    PM.position.set(q.x + ((z - 1) * Hall.CS) / 2, 0.02, q.z + ((z - 1) * Hall.CS) / 2);
    PM.rotation.y = (-tr * Math.PI) / 2;
  }
  /* petites images des machines et des véhicules, prises dans le jeu lui-même */
  const TB = {},
    TC = {};
  const SQ = [],
    SI = new Map(),
    BLK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  function shot(key, make, sc, th) {
    if (TB[key]) return TB[key];
    let id = SI.get(key);
    if (!id) {
      id = SI.size + 1;
      SI.set(key, id);
    }
    if (!SQ.some((q) => q[3] == id)) SQ.push([key, make, sc, id, th]);
    return BLK + '#' + id;
  }
  function shotTick() {
    if (shotTick.w) return;
    const l = shotTick.l;
    if (l) {
      const t = shotLu(l);
      if (!t) return;
      shotTick.l = null;
      return shotFin(l.q, t);
    }
    if (performance.now() - DOI9 < 350) return;
    let q;
    for (;;) {
      q = SQ.shift();
      if (!q) return;
      if (TB[q[0]] || q[0][0] != 'v' || document.querySelector(`img[src$="#${q[3]}"]`)) break;
    }
    if (TB[q[0]]) return shotPut(q, TB[q[0]]);
    if (q[4]) {
      const ep = JE;
      if (
        Threads.build('shot', q[4].k || 'veh', q[4].a || q[4], (g) => {
          if (ep != JE) return g && World.trash(g);
          shotTick.w = 0;
          if (mode != 'garage') {
            if (g) World.trash(g);
            return;
          }
          shotTick.l = shot1(q, g ? (s) => q[1](s, g) : q[1]);
        })
      ) {
        shotTick.w = 1;
        return;
      }
    }
    shotTick.l = shot1(q, q[1]);
  }
  /* la puce graphique prévient quand l'image est prête : la page ne l'attend jamais */
  function shotLu(l) {
    const gl = R.getContext();
    if (l.px) return l.px;
    const e = gl.clientWaitSync(l.f, 0, 0);
    if (e == gl.TIMEOUT_EXPIRED && l.n++ < 240) return null;
    gl.deleteSync(l.f);
    const px = (l.px = new Uint8Array(l.w * l.h * 4));
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, l.b);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    return px;
  }
  function shotFin(q, px) {
    const w = 400,
      h = 300,
      ep = JE,
      pose = (u) => {
        shotPut(q, (TB[q[0]] = u));
      },
      ici = () => {
        const cv2 = document.createElement('canvas');
        cv2.width = w;
        cv2.height = h;
        const x = cv2.getContext('2d'),
          im = x.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let i = 0; i < w; i++) {
            const a = ((h - 1 - y) * w + i) * 4,
              d = (y * w + i) * 4;
            for (let j = 0; j < 3; j++) im.data[d + j] = GAM[px[a + j]];
            im.data[d + 3] = px[a + 3];
          }
        x.putImageData(im, 0, 0);
        pose(cv2.toDataURL('image/png'));
      };
    if (
      !Threads.st.geo ||
      !Threads.png([w, h, px], (u) => {
        if (ep != JE) return;
        shotTick.w = 0;
        u ? pose(u) : ici();
      })
    )
      return ici();
    shotTick.w = 1;
  }
  function shotPut(q, u) {
    for (const i of document.querySelectorAll('img')) if (i.src.endsWith('#' + q[3])) i.src = u;
    const K = Object.keys(TB);
    if (K.length > 170) {
      delete TB[K[0]];
    }
  }
  const GAM = Uint8Array.from({ length: 256 }, (_, i) => 255 * Math.pow(i / 255, 1 / 2.2));
  function shot1(q9, make) {
    const sc = q9[2],
      lt = World.teinte(),
      s = (TC.s ??= (() => {
        const s = new THREE.Scene();
        s.environment = World.env;
        const k = new THREE.DirectionalLight(0xffffff, 3.2);
        k.position.set(4, 7, 5);
        s.add(k, new THREE.HemisphereLight(0xe8f0ff, 0x6a6258, 1.6));
        return s;
      })()),
      w = 200,
      h = 150,
      rt = (TC.r ??= new THREE.WebGLRenderTarget(w * 2, h * 2, { samples: 4 })),
      c = (TC.c ??= new THREE.PerspectiveCamera(24, w / h, 0.1, 100)),
      g = make(s);
    s.add(g);
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g),
      o = b.getCenter(V(0, 0, 0)),
      v9 = g.userData.vise,
      z = v9 ? v9[2] : b.getSize(V(0, 0, 0)).length() * sc;
    if (v9) o.set(v9[0], v9[1], v9[4] || 0);
    c.position.set(o.x + z * 1.15 * (v9 ? v9[3] : 1), o.y + z * (v9 ? 0.62 : 0.85), o.z + z * 1.5);
    c.lookAt(o);
    const ps = {};
    for (const q in state) {
      ps[q] = state[q].value;
      state[q].value = 1;
    }
    const old = R.shadowMap.autoUpdate;
    R.shadowMap.autoUpdate = false;
    R.setRenderTarget(rt);
    R.setClearColor(0, 0);
    R.clear();
    R.render(s, c);
    const gl = R.getContext(),
      W2 = w * 2,
      H2 = h * 2,
      l = { q: q9, w: W2, h: H2, n: 0 };
    const fb = R.properties.get(rt).__webglFramebuffer;
    if (gl.fenceSync && fb && !Array.isArray(fb)) {
      l.b = TC.b;
      if (!l.b) {
        l.b = TC.b = gl.createBuffer();
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, l.b);
        gl.bufferData(gl.PIXEL_PACK_BUFFER, W2 * H2 * 4, gl.STREAM_READ);
      } else gl.bindBuffer(gl.PIXEL_PACK_BUFFER, l.b);
      R.state.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      l.f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    } else R.readRenderTargetPixels(rt, 0, 0, W2, H2, (l.px = new Uint8Array(W2 * H2 * 4)));
    R.setRenderTarget(null);
    R.shadowMap.autoUpdate = old;
    for (const q in state) state[q].value = ps[q];
    World.trash(g);
    if (S.frame) {
      paintV(S.frame);
    }
    if (lt || S.frame) World.tint(lt || S.eng?.set || S.draft[S.frame.ty]);
    return l;
  }
  const mShot = (k) => shot('m' + k, () => Hall.machine(k, 1), 1.25),
    lShot = (ty, set, f, i) =>
      shot(
        'l' + ty + f.col + '.' + (f.c2 ?? 0) + '.' + (f.no ?? 23) + '.' + i + JSON.stringify(set),
        (s, g) => {
          World.paintVehicle(f.col, i, f.c2 ?? 0xe8e2d2, set?.fi, f.no ?? 23);
          if (g) World.tint(set);
          const v = g || World.vehicle(s, ty, set);
          World.boite(World.wx, ty);
          v.scale.setScalar(1);
          return v;
        },
        Sim.car(ty) ? 0.74 : 0.8,
        [ty, set],
      ),
    vShot = (ty, set, col) =>
      shot(
        'v' + ty + col + JSON.stringify(set),
        (s, g) => {
          World.paintVehicle(col, 0, undefined, set?.fi);
          if (g) World.tint(set);
          const v = g || World.vehicle(s, ty, set);
          v.scale.setScalar(1);
          return v;
        },
        Sim.car(ty) ? 0.74 : 0.8,
        [ty, set],
      );
  function kill(e) {
    if (!e.old) pay(-(e.pc ?? Fac.K[e.k].c));
    Fac.remove(S.fac, e);
    const g = FM.get(e);
    if (g) World.trash(g);
    FM.delete(e);
    GLD.delete(e);
    if (sel == e) sel = null;
    Snd.fx('clunk');
  }
  /* ---------- tracé : chaque case se raccorde à ce qu'elle touche ---------- */
  const etatE = (e) => ({ k: e.k, x: e.x, y: e.y, r: e.r, pc: e.pc }),
    OPP = (d) => (d + 2) % 4,
    sens = (a, b) => (b[0] > a[0] ? 0 : b[0] < a[0] ? 2 : b[1] > a[1] ? 1 : 3),
    oublieM = (e) => {
      const g = FM.get(e);
      if (g?.parent) World.trash(g);
      FM.delete(e);
    };
  let LG = null;
  function remet(o) {
    const e = o.e;
    if (o.add == 1) {
      Fac.remove(S.fac, e);
      oublieM(e);
    } else {
      const k = e.k;
      e.pc = o.was.pc;
      Fac.conv(S.fac, e, o.was.k, o.was.r);
      if (k != e.k) oublieM(e);
    }
    S.money += o.c;
    LG.c -= o.c;
  }
  function lgCase(i) {
    const F = S.fac,
      P = LG.p,
      c = P[i],
      L = (LG.J[i] = []),
      o = Fac.at(F, c[0], c[1]),
      din = i ? sens(P[i - 1], c) : -1,
      dout = P[i + 1] ? sens(c, P[i + 1]) : -1,
      all = LG.k == 'all';
    const no = (t) => {
        LG.m[i] = t;
      },
      add = (k, r) => {
        const q = Fac.K[k].c;
        if (S.money < q) return no("Pas assez d'argent pour finir le tracé.");
        S.money -= q;
        LG.c += q;
        L.push({ e: Fac.add(F, k, c[0], c[1], r), add: 1, c: q });
      };
    const mod = (k, r) => {
      if (o.k == k && o.r == r) return;
      const v = k == o.k ? 0 : Fac.K[k].c - (o.pc ?? Fac.K[o.k].c);
      if (v > 0 && S.money < v) return no("Pas assez d'argent pour finir le tracé.");
      L.push({ e: o, add: 2, was: etatE(o), c: v });
      S.money -= v;
      LG.c += v;
      if (k != o.k) {
        o.pc = Fac.K[k].c;
        oublieM(o);
      }
      Fac.conv(F, o, k, r);
    };
    LG.m[i] = '';
    if (all) {
      if (!o) return add('all', (dout >= 0 ? dout : Math.max(0, din)) % 2);
      if (o.k == 'belt' && dout >= 0 && din == dout) {
        const f = Fac.forme(F, o);
        if (dout % 2 == o.r % 2) return no("L'allée ne peut pas suivre un convoyeur, seulement le traverser.");
        if (!f.in[o.r] && f.in.some((x) => x)) return no("L'allée traverse un convoyeur là où il est droit.");
        mod('pass', o.r);
      }
      return;
    }
    if (!o) return add('belt', dout >= 0 ? dout : din >= 0 ? din : seul(c));
    if (o.k == 'all') return din >= 0 && dout == din ? mod('pass', dout) : no('Un convoyeur traverse une allée tout droit.');
    if (o.k == 'pass') return dout >= 0 && dout % 2 != o.r % 2 ? no('Un convoyeur passe déjà ici au ras du sol.') : dout >= 0 ? mod('pass', dout) : 0;
    if (o.k == 'cross' && din >= 0 && dout >= 0 && din != dout) return no('Dans un croisement, les pièces vont tout droit.');
    if (o.k != 'belt') return;
    const barre = () => {
      LG.x = i;
      for (const z of (LG.J[i - 1] || []).splice(0).reverse()) remet(z);
      no("Le tracé s'arrête avant la ligne. Pour la traverser, pose d'abord un bloc Croisement dessus.");
    };
    const f = Fac.forme(F, o),
      fw = Fac.takes(F, o, o.r),
      mine = i && LG.J[i - 1].length,
      vient = (d) => f.in[d] && !(d == din && mine),
      sert = fw || [0, 1, 2, 3].some(vient),
      neuf = LG.J.slice(0, i).some((q) => q.some((z) => z.add == 1)),
      branche = () => (tec('rep') ? mod('split', o.r) : no('Pour dériver une ligne, il faut le répartiteur (arbre de recherche).'));
    if (dout < 0) {
      if (din >= 0 && o.r == OPP(din)) sert ? no('Les deux lignes se font face.') : mod('belt', din);
      return;
    }
    if (o.r == dout) return;
    if (din < 0) {
      if (dout == OPP(o.r)) {
        const n = Fac.at(F, ...P[i + 1]);
        return (n?.k == 'belt' && n.r == o.r) || !fw ? mod('belt', dout) : no("Cette ligne va dans l'autre sens.");
      }
      return fw ? branche() : mod('belt', dout);
    }
    if (din == dout) {
      if (o.r == OPP(dout))
        return neuf && sert ? no('Les deux lignes se font face. Pour retourner une ligne, repasse dessus depuis son bout.') : mod('belt', dout);
      if (!vient(o.r) && f.in[dout] && !mine) return fw ? branche() : mod('belt', dout);
      if (!vient(o.r) && vient(OPP(dout))) return no('Ici la ligne tourne : croise-la là où elle est droite.');
      return sert ? barre() : mod('belt', dout);
    }
    if (o.r == din) return fw ? branche() : mod('belt', dout);
    return sert && o.r != OPP(din) ? no('Les deux lignes se font face.') : mod('belt', dout);
  }
  /* une case posée seule suit la ligne voisine */
  function seul(c) {
    const F = S.fac,
      q = { x: c[0], y: c[1] };
    for (let d = 0; d < 4; d++)
      if (Fac.feeds(F, Fac.at(F, c[0] - Fac.DIR[d][0], c[1] - Fac.DIR[d][1]), q, d))
        return [d, (d + 1) % 4, (d + 3) % 4].find((z) => Fac.takes(F, q, z)) ?? d;
    return tr;
  }
  function lgRefait(n) {
    if (LG.x >= 0 && n <= LG.x) {
      n = Math.max(0, LG.x - 1);
      LG.x = -1;
    }
    n = Math.min(n, LG.J.length);
    for (let i = LG.J.length - 1; i >= n; i--) {
      for (const o of (LG.J[i] || []).reverse()) remet(o);
    }
    LG.J.length = LG.m.length = n;
    for (let i = n; i < LG.p.length; i++) {
      if (LG.x >= 0 && i > LG.x) {
        LG.J[i] = [];
        LG.m[i] = '';
      } else lgCase(i);
    }
    $('arg').textContent = infi() ? '∞ €' : eur(S.money);
  }
  /* le doigt saute des cases quand il va vite : on les parcourt une à une */
  function pas(a, b, ld, f) {
    let [x, y] = a,
      g = 0;
    while ((x != b[0] || y != b[1]) && g++ < 200) {
      const dx = b[0] - x,
        dy = b[1] - y,
        h = dx && (!dy || (ld >= 0 ? ld % 2 == 0 : Math.abs(dx) >= Math.abs(dy)));
      if (h) x += Math.sign(dx);
      else y += Math.sign(dy);
      f([x, y]);
    }
  }
  function lgDebut(c) {
    if (!c || c[0] < 0 || c[1] < 0 || c[0] >= S.fac.w || c[1] >= S.fac.h) return;
    LG = { k: tool, p: [c], J: [], m: [], c: 0, x: -1 };
    lgRefait(0);
  }
  function lgVa(c) {
    if (!LG) return lgDebut(c);
    c = [clamp(c[0], 0, S.fac.w - 1), clamp(c[1], 0, S.fac.h - 1)];
    const P = LG.p,
      n0 = P.length,
      a = P[n0 - 1];
    if (a[0] == c[0] && a[1] == c[1]) return;
    let mn = n0;
    pas(a, c, n0 > 1 ? sens(P[n0 - 2], a) : -1, (q) => {
      const b = P[P.length - 2];
      if (b && b[0] == q[0] && b[1] == q[1]) P.pop();
      else if (P.length < 300) P.push(q);
      mn = Math.min(mn, P.length);
    });
    const n = Math.max(0, Math.min(mn, n0) - 1);
    lgRefait(Math.min(n, LG.J.length));
    if (P.length > 1) tr = sens(P[P.length - 2], P[P.length - 1]);
    Snd.fx('tap');
  }
  function lgFin(tap, stop) {
    if (!LG) return;
    const F = S.fac,
      P = LG.p,
      n = P.length;
    if (stop) {
      for (const L of LG.J.reverse()) for (const o of L.reverse()) remet(o);
      LG = null;
      $('arg').textContent = infi() ? '∞ €' : eur(S.money);
      return;
    }
    /* le bout du tracé se tourne vers la machine d'à côté s'il ne mène nulle part */
    if (LG.k == 'belt') {
      const o = LG.J[n - 1]?.[0];
      if (o?.add == 1 && !Fac.takes(F, o.e, o.e.r)) {
        const L = [(o.e.r + 1) % 4, (o.e.r + 3) % 4].filter((d) => {
          const z = Fac.at(F, o.e.x + Fac.DIR[d][0], o.e.y + Fac.DIR[d][1]);
          return z && !Fac.belt(z.k) && z.k != 'all' && Fac.takes(F, o.e, d) && !Fac.feeds(F, z, o.e, OPP(d));
        });
        if (L.length == 1) {
          o.e.r = L[0];
          Fac.index(F);
        }
      } else if (tap && n == 1 && !LG.J[0].length) {
        const e = Fac.at(F, ...P[0]);
        if (e?.k == 'belt') {
          LG.J[0].push({ e, add: 2, was: etatE(e), c: 0 });
          e.r = (e.r + 1) % 4;
          Fac.index(F);
          Snd.fx('clunk');
        }
      }
    }
    const L = LG.J.flat(),
      m = LG.m.find((x) => x);
    GR?.push(...L);
    if (L.length) {
      popMoney(LG.c);
      Snd.fx(L.some((o) => o.add == 2 && o.e.k != 'belt') ? 'clunk' : 'tap');
    }
    if (m) {
      say(m, 1, 3000);
      Snd.fx('bad');
    }
    LG = null;
  }
  /* ---------- prendre une machine et la poser ailleurs : c'est la même, avec tout ce qu'elle contient ---------- */
  let FV = null,
    FA = 0;
  const GLD = new Map(),
    ZF = V(0, 0, 0),
    posF = (e) => {
      const g = GLD.has(e) && FM.get(e);
      return g ? g.position : HL.cell(e.x, e.y);
    };
  function grabF(e) {
    if (tab != 'usine' || tool || mode != 'garage' || spot != 'usine' || !HL || !sel || !S.fac.e.includes(sel)) {
      FA = 0;
      return;
    }
    const c = cellAt(e),
      z = Fac.size(sel.k),
      on = c && c[0] >= sel.x && c[1] >= sel.y && c[0] < sel.x + z && c[1] < sel.y + z;
    if (!on && !FA) return;
    FV = { e: sel, x: sel.x, y: sel.y, ok: 1, o: on ? [c[0] - sel.x, c[1] - sel.y] : [0, 0] };
    if (FA) moveF(e, 1);
  }
  function moveF(e, f) {
    if (!FV || (!f && moved < 10)) return;
    const c = cellAt(e);
    if (!c) return;
    const z = Fac.size(FV.e.k),
      x = clamp(c[0] - FV.o[0], 0, S.fac.w - z),
      y = clamp(c[1] - FV.o[1], 0, S.fac.h - z);
    FV.on = 1;
    GLD.set(FV.e, 1);
    if (x == FV.x && y == FV.y) return;
    FV.x = x;
    FV.y = y;
    FV.ok = Fac.free(S.fac, FV.e.k, x, y, FV.e);
    Snd.fx('tap');
  }
  function dropF(stop) {
    const v = FV;
    FV = null;
    if (!v?.on) return 0;
    FA = 0;
    const e = v.e;
    if (stop || (e.x == v.x && e.y == v.y)) return 1;
    if (!v.ok) {
      Snd.fx('bad');
      say('Pas la place ici : elle reste où elle était.', 1, 2500);
      return 1;
    }
    GR?.push({ e, add: 2, was: etatE(e) });
    Fac.move(S.fac, e, v.x, v.y);
    return 1;
  }
  function glisseF(dt) {
    for (const [e, w] of GLD) {
      const g = FM.get(e);
      if (!g || !S.fac.e.includes(e)) {
        GLD.delete(e);
        continue;
      }
      const up = FV?.e === e && FV.on,
        z = ((Fac.size(e.k) - 1) * Hall.CS) / 2,
        c = HL.cell(up ? FV.x : e.x, up ? FV.y : e.y),
        a = 1 - Math.exp(-dt * 16),
        b = 1 - Math.exp(-dt * (up ? 12 : 20));
      g.position.x += (c.x + z - g.position.x) * a;
      g.position.z += (c.z + z - g.position.z) * a;
      const h = Math.hypot(c.x + z - g.position.x, c.z + z - g.position.z);
      g.position.y += ((up || h > 0.25 ? 0.55 : 0) - g.position.y) * b;
      let d = (-e.r * Math.PI) / 2 - g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * a;
      if (!up && h < 0.02 && g.position.y < 0.02 && Math.abs(d) < 0.01) {
        g.position.set(c.x + z, 0, c.z + z);
        g.rotation.y = (-e.r * Math.PI) / 2;
        GLD.delete(e);
        if (w == 1) Snd.fx('clunk');
      }
    }
  }
  function tapHall(e) {
    const c = cellAt(e);
    if (tool == 'zone') {
      const a = ZN;
      ZN = null;
      if (a && c) planDe(Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1]));
      return;
    }
    if (!c) return;
    if (tool?.startsWith('plan-')) return planPose(c);
    const [x, y] = c,
      o = Fac.at(S.fac, x, y);
    if (tool && (!o || surB(tool.split('-')[0], x, y))) {
      const [k, m] = tool.split('-');
      const s = Fac.size(k),
        n = put(k, s > 1 ? Math.min(x, S.fac.w - 2) : x, s > 1 ? Math.min(y, S.fac.h - 2) : y, tr, m);
      if (!n) say(S.money < Fac.K[k].c ? "Pas assez d'argent." : 'Pas la place ici.', 1, 2500);
    } else if (tool) {
      Snd.fx('bad');
      say("La place est prise. Gomme d'abord, ou choisis à côté.", 1, 2500);
    } else {
      sel = o || null;
      Snd.fx('tap');
      if (!sel) return;
    }
    if (!tool) {
      save();
      draw();
      look();
    }
  }
  const HS = new WeakMap(),
    HF = (F) => HS.get(F) || (HS.set(F, mkH(F)), HS.get(F)),
    supC = (p) => Math.round(Sim.prixE(p.set) * CM[p.ty] * 0.45 + BASE[p.ty] * 0.11 * gros9(p.ty, p.set)),
    mkH = (F) => ({
      sup(g0) {
        const p = (g0 && S.pins.find((p) => p.id == g0)) || pinOf(F);
        return p ? supC(p) : 0;
      },
      get ty() {
        return pinOf(F)?.ty;
      },
      pay(c) {
        if (S.money < c) return false;
        S.money -= c;
        F.gain -= c;
        return true;
      },
      reject() {},
      lab(F2, e, g0) {
        const p = (g0 && S.pins.find((p) => p.id == g0)) || pinOf(F);
        know(1.2 * Sim.tt({ velo: 1, mob: 1.4, moto: 2, auto: 3 }, p?.ty || 'velo', '1'));
      },
      labm() {
        know(0.35);
      },
      truck(F2, e) {
        e.lt = S.t;
        const b = ZC()?.b.find((b) => S.facs[b.fi] === F);
        if (b && spot == 'terrain') TVI.push({ x: -95, s: 12, st: 0, at: Terrain.pos(b.x + b.w / 2, 0).x });
      },
      fail(F2, e) {
        if (F2 === S.fac && spot == 'usine' && mode == 'garage') Snd.fx('bad');
        const t = Fac.K[e.k].n + ' en panne : ' + Fac.PIE[e.kp][0] + '.';
        if (S.t - (F.fd || -99) > 25) {
          F.fd = S.t;
          say(
            (F2 === S.fac ? '' : (F.nom || 'Atelier') + ', ') +
              t +
              (F.eq?.some((p) => p.r == 'mt' && !Fac.absent(p))
                ? " La maintenance s'en occupe."
                : ' Touche la machine pour la réparer toi-même, sinon un dépanneur viendra, plus cher.'),
            1,
            4500,
          );
        }
        if (sel === e) draw();
      },
      fixed(F2, e) {
        if (F2 === S.fac && spot == 'usine' && mode == 'garage') Snd.fx('mount');
        if (sel === e) draw();
      },
      hurt(F2, p, d) {
        const c = Math.round(60 * (Fac.TM[pinOf(F)?.ty] || 1) ** 0.7);
        S.money -= c;
        F.gain -= c;
        popMoney(c);
        Snd.fx('bad');
        say(p.n + " s'est blessé " + d + '. Soins : ' + eur(c) + '. Des allées bien tracées éviteraient ça.', 0, 7000);
      },
      back(F2, p, ok) {
        say(p.n + (ok ? ' revient de formation.' : ' est de retour au travail.'), 1);
        if (tab == 'poste') draw();
      },
      fx(e) {
        if (F === S.fac && spot == 'usine' && mode == 'garage') {
          const n = {
            fond: 'cast',
            tour: 'lathe',
            haut: 'cast',
            emb: 'press',
            mel: 'lathe',
            cab: 'weld',
            presse: 'press',
            moule: 'press',
            mot: 'weld',
            fin: 'weld',
            bob: 'lathe',
            lbat: 'weld',
            lpil: 'press',
          }[e.k];
          if (n) Snd.fx(n);
        }
      },
      sell(bad, pt, g0, e) {
        const m0 = S.money,
          x0 = S.st.expo || 0;
        this.sell9(bad, pt, g0);
        if (e) expNote(e, S.money - m0, bad, g0, (S.st.expo || 0) > x0, F);
      },
      sell9(bad, pt, g0) {
        const G9 = GAR9[F.gt ?? 1];
        const mp = pinOf(F),
          p = (g0 && S.pins.find((p) => p.id == g0)) || mp;
        if (!p) return;
        const DM =
          p.ty == mp?.ty
            ? F
            : {
                get dem() {
                  return S.mkt[p.ty];
                },
                set dem(v) {
                  S.mkt[p.ty] = v;
                },
              };
        F.n++;
        (F.np ??= {})[p.id] = (F.np[p.id] || 0) + 1;
        S.st.sold++;
        const q0 = qualA(p),
          q = q0 ? (p === mp ? (F.q = q0) : q0) : F.q || { v: 0.75, life: 0.95, t: '' };
        modelT(p);
        let PX = F.px || 1,
          ex = null,
          g =
            Fac.PRICE[p.ty] *
            PX *
            (siteOf(F) == 'marche' ? 1.08 : 1) *
            (0.55 + 0.45 * freshK(p)) *
            (0.35 + 0.85 * q.v) *
            (0.45 + 0.55 * DM.dem) *
            (1 + Math.min(0.25, S.rep * 0.006)) *
            (pt ? 1.14 : 1) *
            G9[1] *
            nrK(p.ty, p.set);
        if (p.set.en || p.set.ca > 2) g += supC(p) * (0.7 + 0.75 * q.v);
        {
          const fr = (1 - q.life) * 5 + (bad ? 0.6 : 0);
          F.gd = (F.gd || 0) + g * G9[2] * (1 + fr);
          rapVu(F, p, q, bad);
        }
        if (F.n == 1 || F.n % 40 == 0) {
          S.fleet.unshift({ ty: p.ty, set: Sim.full(p.ty, p.set), who: 'la série ' + p.n, id: 0 });
          if (S.fleet.length > 12) S.fleet.length = 12;
        }
        if (!S.ctr?.cur)
          for (const k in S.exp || {}) {
            const f = fit(k, p),
              v = f && Fac.PRICE[p.ty] * 1.12 * (EXP[k].n9[NRJ(p.set)] ?? 1) * (0.2 + 0.95 * f.v) * (0.45 + 0.55 * exDem(k, p.ty));
            if (f && v > g) {
              g = v;
              ex = k;
            }
          }
        if (ex) {
          S.exp[ex].d[p.ty] = Math.max(0.08, exDem(ex, p.ty) - 0.035);
          S.exp[ex].g = (S.exp[ex].g || 0) + g;
          S.st.expo = (S.st.expo || 0) + 1;
        } else {
          DM.dem = Math.max(0.08, DM.dem - 0.035 * PX ** 2.6);
          const k9 = NRJ(p.set);
          (S.st.ns ??= {})[k9] = 1;
          nrD(p.ty, k9);
          S.nd[p.ty][k9] = Math.max(0, (S.nd[p.ty][k9] ?? 1) - 0.012 / MKT[p.ty] ** -0.5);
        }
        if (PX > 1.25 && Math.random() < 0.12) S.rep = Math.max(0, S.rep - 0.4);
        if (F.n % 10 == 0) know(1);
        const cu = ex ? 0 : shipCtr(p, bad);
        if (cu) {
          g = cu * (pt ? 1.05 : 1);
          DM.dem = Math.min(1, DM.dem + 0.035);
        }
        if (bad) {
          g *= 0.2;
          F.ret++;
          S.rep = Math.max(0, S.rep - 0.5);
        }
        if (Math.random() > q.life) {
          g *= 0.6;
          F.ret++;
        }
        S.money += g;
        F.gain += g;
        (F.last ??= []).push([S.t, g]);
        if (F.last.length > 60) F.last.shift();
        if (F.n % 10 == 0) save();
        F.since = (F.since || 0) + 1;
        if (F.since == 8 && q.t) {
          say('Premiers retours sur la série : ' + q.t, 0, 8000);
          draw();
        }
      },
    });
  /* les longs calculs passent par petites tranches, entre deux images */
  const JOBS = [],
    later = (g, cb) => {
      JOBS.push({ g, cb });
    };
  let WAIT = 0,
    JE = 0;
  /* un travail qui demande une simulation la confie à un thread et reprend dès que la réponse arrive */
  function jobStep(j) {
    let q;
    try {
      q = j.g.next(j.v);
    } catch (e) {
      console.error(e);
      return true;
    }
    j.v = undefined;
    if (q.done) {
      j.cb(q.value);
      return true;
    }
    if (q.value?.sim) {
      const ep = JE;
      WAIT++;
      const back = (v) => {
        if (ep != JE) return;
        WAIT--;
        j.v = v;
        if (!jobStep(j)) JOBS.push(j);
      };
      if (Threads.sim(q.value.sim, back)) return true;
      WAIT--;
      j.v = null;
    }
    return false;
  }
  const runJobs = (ms) => {
    const t = performance.now();
    while (JOBS.length) {
      const j = JOBS[0];
      if (jobStep(j)) JOBS.splice(JOBS.indexOf(j), 1);
      if (performance.now() - t > ms) break;
    }
  };
  const QM = new Map(),
    QREF = Sim.TT({ velo: 300, mob: 700, moto: 1100, auto: 1700 }, 'k'),
    qkey = (p) => p.ty + (S.trend || '') + (snowT() > 0.5) + JSON.stringify(p.set),
    qput = (k, v) => {
      if (QM.size > 120) QM.delete(QM.keys().next().value);
      QM.set(k, v);
      return v;
    };
  /* un prix qui demande une simulation s'affiche dès qu'il est prêt, sans jamais retenir l'image */
  const QPX = new Map();
  let QPN = 0;
  const qOk = (p) => !p.eng || p.eng.todo.length || p.frame.an || QM.has(qkey({ ty: p.eng.ty, set: p.eng.set }));
  const prixV = (p, f) => {
    if (qOk(p)) return eur(f(p));
    const q = { ty: p.eng.ty, set: p.eng.set },
      k = qkey(q),
      id = 'pq' + ++QPN;
    let L = QPX.get(k);
    if (!L || L.ep != JE) {
      L = [];
      L.ep = JE;
      QPX.set(k, L);
      later(qualG(q), () => {
        QPX.delete(k);
        for (const [i, p, f] of L) {
          const e = document.getElementById(i);
          if (e) e.textContent = eur(f(p));
        }
      });
    }
    L.push([id, p, f]);
    return `<span id="${id}">…</span>`;
  };
  function* qualG(p) {
    const k = qkey(p);
    if (QM.has(k)) return QM.get(k);
    const o = yield* Sim.useG(p.ty, Sim.full(p.ty, p.set), Sim.fresh(), Sim.ROUTE.mixte, 12, QREF[p.ty]);
    return qput(k, quality1(p, o));
  }
  function quality(p) {
    const k = qkey(p);
    return QM.has(k) ? QM.get(k) : qput(k, quality1(p));
  }
  function quality1(p, oo) {
    const ref = Sim.tt({ velo: [44, 14, 300], mob: [60, 34, 700], moto: [98, 70, 1100], auto: [105, 65, 1700] }, p.ty, 'vhk'),
      o = oo || Sim.use(p.ty, Sim.full(p.ty, p.set), Sim.fresh(), Sim.ROUTE.mixte, 12, ref[2]),
      a = clamp(o.flat / ref[0], 0.4, 1.25),
      b = clamp(o.hill / ref[1], 0.3, 1.25),
      l = clamp(o.km / ref[2], 0.1, 1);
    const co = clamp(Sim.tt({ velo: 0.9, mob: 1.3, moto: 3, auto: 5.6 }, p.ty, 'c') / (o.cout || o.conso), 0.5, 1.3),
      [wa, wb, wl, wc] = { essence: [0.25, 0.25, 0.4, 0.35], vitesse: [0.7, 0.2, 0.35, 0], cotes: [0.2, 0.65, 0.4, 0], solide: [0.2, 0.3, 0.75, 0] }[
        S.trend
      ] || [0.4, 0.35, 0.5, 0];
    const wt =
      (snowT() > 0.5 && p.set.tr == 2 ? 0.1 : 0) +
      (Sim.car(p.ty)
        ? ((p.set.dl ?? 5) - 5) * 0.008 +
          (p.set.cb ? 0 : ((p.set.lt ?? 5) - 5) * (p.set.lt < 5 ? 0.011 : 0.007)) +
          (p.set.po > 2 ? 0.02 : 0) +
          (p.set.en || p.set.ca == 4 ? 0 : ((p.set.rv ?? 5) - 5) * 0.006)
        : ((p.set.gd ?? 5) - 5) * 0.006 + ((p.set.rv ?? 5) - 5) * 0.006 - Math.abs((p.set.se ?? 5) - 5) * 0.006);
    const ra = o.en
      ? clamp(o.ray / Sim.tt({ velo: 90, mob: 110, moto: 160, auto: 260 }, p.ty, 'k') - 1, -0.6, 0.35) * 0.28 + 0.05
      : p.set.ca == 3
        ? 0.02
        : p.set.ca == 4
          ? 0.04
          : 0;
    return {
      v: clamp(
        wt + ra + Sim.sty(p.set) + Sim.aise(p.ty, p.set) + Sim.ornA(p.ty, p.set) + Sim.fx(p.set).ch + a * wa + b * wb + l * wl + co * wc - 0.25,
        0.1,
        1.2,
      ),
      life: clamp(0.35 + l * 0.65, 0, 1),
      t:
        l < 1
          ? 'pannes vers ' + km(o.km) + ', ' + CAS(o) + '.'
          : ra < -0.06
            ? "les clients trouvent l'autonomie trop courte."
            : a < 0.9
              ? 'solide, mais jugée lente.'
              : b < 0.85
                ? 'elle peine dans les côtes.'
                : 'les clients en redemandent.',
    };
  }
  const panVu = (S2, e, g, dt) => {
    const p = g.position,
      u = g.userData,
      top = (u.top ??= Math.min(3.6, new THREE.Box3().setFromObject(g).max.y));
    S2.item('_gyr', p.x, top + 0.02, p.z, 0);
    S2.item('_hal', p.x, top + 0.13, p.z, S.t * 5);
    const sm = (S2.sm ??= Roads.smoke(S2.scene));
    u.sm = (u.sm || 0) - dt;
    if (u.sm < 0 && !(e.ks > 0.6)) {
      u.sm = 0.13;
      const el = e.kp == 'el' && Math.random() < 0.5;
      sm.emit(
        V(p.x + rand(-0.5, 0.5), top + 0.15, p.z + rand(-0.5, 0.5)),
        V(rand(-0.25, 0.25), 1.5, rand(-0.25, 0.25)),
        el ? [1, 0.72, 0.2] : [0.24, 0.23, 0.22],
        el ? 0.16 : 1.9,
        el ? 0.5 : 2.2,
        el ? 1 : 0.95,
      );
    }
    S2.item(
      '_p' + e.kp,
      p.x,
      top + 0.95 + Math.sin(S.t * 3) * 0.07,
      p.z,
      Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + Math.sin(S.t * 2) * 0.25,
    );
  };
  const armVu = (S2, F, g) => {
    const P = F.pd || {},
      a = g.rotation.y,
      at = (x, y, z, k, r = 0) =>
        S2.item(k, g.position.x + Math.cos(a) * x + Math.sin(a) * z, y, g.position.z - Math.sin(a) * x + Math.cos(a) * z, a + r);
    for (let i = 0; i < Math.min(8, P.co || 0); i++) at(-0.44 + (i % 4) * 0.29, 0.72, i > 3 ? -0.45 : -0.25, '_cou');
    for (let i = 0; i < Math.min(8, P.ro || 0); i++) at(-0.44 + (i % 4) * 0.29, 1.09, i > 3 ? -0.45 : -0.25, '_rou');
    for (let i = 0; i < Math.min(8, P.el || 0); i++) at(-0.42 + (i % 4) * 0.28, 0.24, i > 3 ? -0.45 : -0.25, '_mel', Math.PI / 2);
  };
  /* les camions qu'on voit : départs, arrivées, livraisons de matière */
  const quaiVu = (F) => {
    const L = [],
      fi = S.fi;
    for (const t of S.trs || []) {
      if (t.fr === fi) {
        const x = S.t - t.t0,
          e = F.e.find((e) => e.k == 'qd' && e.m == t.k);
        if (e && x < 12)
          L.push({ id: 'd' + t.t0 + t.k, e, k: t.L[0]?.k || t.k, n: t.L.length, in: x / 3, f: (x - 3) / 5, out: (x - 8.6) / 3.4, sens: 1 });
      }
      if (t.to === fi && t.t - S.t < 3) {
        const e = F.e.find((e) => e.k == 'qa' && e.m == t.k);
        if (e) L.push({ id: 'a' + e.x + ',' + e.y, e, k: t.L[0]?.k || t.k, n: t.L.length, in: 1 - (t.t - S.t) / 3, f: 0, out: 0, sens: -1 });
      }
    }
    for (const e of F.e) {
      if (e.k == 'qa' && S.t - (e.last ?? -99) < 9) {
        const x = S.t - e.last;
        L.push({ id: 'a' + e.x + ',' + e.y, e, k: e.lk || e.m, n: e.ln || 6, in: 1, f: x / 5, out: (x - 5.4) / 3.4, sens: -1 });
      }
      if (e.k == 'pal' && ((e.ord > 0 && e.ord < 3) || S.t - (e.lt ?? -99) < 9)) {
        const x = S.t - (e.lt ?? -99),
          q = x < 9 && !(e.ord > 0 && e.ord < 3);
        L.push({ id: 'p' + e.x + ',' + e.y, e, k: e.m, n: 8, in: q ? 1 : 1 - e.ord / 3, f: q ? x / 5 : 0, out: q ? (x - 5.4) / 3.4 : 0, sens: -1 });
      }
    }
    if (F.rap?.st == 'ret') {
      const e = F.e.find((e) => Fac.EX(e.k)),
        x = (S.t - F.rap.t0) % 16;
      if (e)
        L.push({
          id: 'r' + Math.floor((S.t - F.rap.t0) / 16),
          e,
          k: modsOf(F).length > 1 ? 'veh@' + F.rap.id : 'veh',
          n: 3,
          in: x / 3,
          f: (x - 3) / 5,
          out: (x - 8.6) / 3.4,
          sens: -1,
        });
    }
    return L.slice(0, 3);
  };
  /* ---------- expédition : on voit partir ce qu'on vend, à sa vraie taille ---------- */
  const XV = new WeakMap(),
    H9 = Math.PI / 2,
    XW = 2.42,
    xv = (e) => {
      let q = XV.get(e);
      if (!q) XV.set(e, (q = { L: [], n: 0, ch: [], rl: [], pan: null, dep: -1, av: 1, kd: null, ly: 0 }));
      return q;
    };
  /* où se range le suivant : 'plat' par files, 'pv' par étage. Rien si la remorque est pleine */
  function xSlot(q, k, d) {
    const [, L, W, , m] = d,
      Lb = m == 'pv' ? 13.2 : 7.4,
      n = m == 'pv' ? 2 : Math.max(1, Math.min(3, Math.floor(XW / (W + 0.1)))),
      T = Array(n).fill(0);
    if (q.ch.length && q.nl != n) return null;
    for (const c of [...q.ch, ...q.rl]) T[c.l] = Math.max(T[c.l], c.x + c.L / 2 + 0.18);
    let l = 0;
    for (let i = 1; i < n; i++) if (T[i] < T[l] - 0.01) l = i;
    const x = T[l] + L / 2 + 0.12;
    if (x + L / 2 > Lb) return null;
    return { k, l, n, x, L, z: m == 'pv' ? 0 : (l - (n - 1) / 2) * (XW / n), h: m == 'pv' && l == 0 ? 1 : 0 };
  }
  function xPose(q, k, d) {
    let c = xSlot(q, k, d);
    if (!c) {
      q.ch = [];
      q.rl = [];
      c = xSlot(q, k, d);
    }
    q.nl = c.n;
    q.ch.push(c);
  }
  function expNote(e, g, bad, id, ex, F) {
    const q = xv(e),
      k = id && modsOf(F).length > 1 ? 'veh@' + id : 'veh',
      d = Fac.vd(id ? 'veh@' + id : 'veh') || Fac.VD.velo;
    q.g = g;
    q.bad = bad;
    q.ex = ex;
    q.vu = S.t;
    e.nv = (e.nv || 0) + 1;
    e.gv = (e.gv || 0) + g;
    if (spot != 'usine' || mode != 'garage' || F !== S.fac) {
      if (d[4] == 'seul') return;
      if (q.kd != d[4]) {
        q.kd = d[4];
        q.ch = [];
      }
      return xPose(q, k, d);
    }
    q.L.push({ k, d, t: S.t });
    if (q.L.length > 3) q.L.shift();
  }
  /* panneau lumineux au-dessus du portique */
  function expPan(q, e) {
    if (!q.pan) {
      const c = document.createElement('canvas');
      c.width = 384;
      c.height = 112;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 0.93),
        new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }),
      );
      q.pan = { c, t, m, k: '' };
    }
    const fr = S.t - (q.vu ?? -99) < 2.4,
      l1 = fr ? (q.g >= 0 ? '+' : '') + Math.round(q.g).toLocaleString('fr-FR') + ' €' : (e.nv || 0) + (e.nv > 1 ? ' partis' : ' parti'),
      l2 = fr
        ? q.bad
          ? 'un défaut est passé'
          : q.ex
            ? "pour l'étranger"
            : 'vendu'
        : e.kp
          ? 'en panne'
          : e.run && e.busy
            ? e.why
              ? 'trop grand, ça force'
              : 'contrôle'
            : !e.why || e.why.startsWith('Attend')
              ? 'attend un véhicule'
              : e.why.split(',')[0].toLowerCase(),
      K = l1 + l2;
    if (q.pan.k == K) return;
    q.pan.k = K;
    const x = q.pan.c.getContext('2d');
    x.fillStyle = '#101214';
    x.fillRect(0, 0, 384, 112);
    x.strokeStyle = '#3a3f44';
    x.lineWidth = 6;
    x.strokeRect(3, 3, 378, 106);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = fr ? (q.bad ? '#ff7a4a' : '#7fe08a') : '#ffb52e';
    x.font = '700 54px "Barlow Semi Condensed",sans-serif';
    x.fillText(l1, 192, 40);
    x.fillStyle = '#d8d2c4';
    x.font = '600 28px "Barlow Semi Condensed",sans-serif';
    x.fillText(l2, 192, 85, 360);
    q.pan.t.needsUpdate = true;
  }
  const xOte = (q) => {
    for (const k of ['pg', 'tg'])
      if (q[k]) {
        World.trash(q[k]);
        q[k] = null;
      }
    q.pk = '';
  };
  function expVu(S2, F, dt) {
    const L = F.e.filter((e) => Fac.EX(e.k)),
      U = (S2.exps ??= new Map());
    for (const [e, o] of U)
      if (!L.includes(e)) {
        for (const k in o) World.trash(o[k]);
        const q = XV.get(e);
        if (q) {
          xOte(q);
          q.pan?.m.removeFromParent();
        }
        U.delete(e);
      }
    const es = (x) => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x));
    L.slice(0, 4).forEach((e) => {
      const g = FM.get(e);
      if (!g) return;
      const q = xv(e),
        a = g.rotation.y,
        c = g.position,
        W = S2.W / 2,
        D = S2.D / 2,
        ca = Math.cos(a),
        sa = Math.sin(a),
        loc = (x, y, z = 0) => V(c.x + x * ca + z * sa, y, c.z - x * sa + z * ca),
        u = g.userData.a,
        gq = e.k == 'expg',
        h2 = gq ? 2.25 : 1.45,
        dn = Fac.vd(e.busy ? e.ik || 'veh' : 'veh') || Fac.VD.velo;
      /* le véhicule avance sous le portique */
      if (u?.rouleaux) for (const o of u.rouleaux) if (e.run) o.rotation.z -= dt * 5;
      const p = e.busy ? clamp(e.p, 0, 1) : 0,
        xs = 0.9;
      if (u?.scan) {
        u.scan.position.y = u.sh - (e.run ? Math.abs(Math.sin(e.p * Math.PI * 2)) * (u.sh - 0.75) : 0);
        u.rai.visible = !!e.run;
      }
      if (e.busy) {
        const w = loc(-h2 + p * (h2 + xs), 0.48);
        let ry = a;
        if (e.en && p < 0.4) {
          const f = S2.cell(e.en[0], e.en[1]),
            b9 = Fac.at(F, e.en[0], e.en[1]),
            o9 = b9?.k == 'belt' ? (Fac.forme(F, b9).b * Hall.CS) / 2 : 0,
            g9 = -e.en[2] * H9,
            k = es(p / 0.4);
          let da = a - g9;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          ry = g9 + da * k;
          w.x += (f.x + Math.cos(g9) * 0.8 + Math.sin(g9) * o9 - w.x) * (1 - k);
          w.z += (f.z - Math.sin(g9) * 0.8 + Math.cos(g9) * o9 - w.z) * (1 - k);
        }
        S2.item(e.ik || 'veh', w.x, w.y, w.z, ry);
      }
      const at = Object.entries(e.inv || {}).filter(([k, n]) => n > 0)[0];
      if (at && !Fac.grand(at[0])) {
        const w = loc(-h2 - 0.5, 0.1);
        S2.item(at[0], w.x, 0.1, w.z, a);
      }
      expPan(q, e);
      if (q.pan.m.parent !== S2.scene) S2.scene.add(q.pan.m);
      {
        const w = loc(-0.15, gq ? 4.1 : 3.4);
        q.pan.m.position.copy(w);
        q.pan.m.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
      }
      /* de quel côté sort-on ? la table est juste derrière le mur ouvert le plus proche, le camion devant elle */
      const cote = W - c.x <= D - c.z,
        src = loc(xs, 0),
        ec = cote ? W + 2.6 : D + 2.6,
        S1 = ([x, z]) => (cote ? V(ec + z, 0, src.z + x) : V(src.x + x, 0, ec + z)),
        to = S1([0, 0]),
        ra = cote ? H9 : Math.PI,
        G0 = -0.3,
        cle = [src.x, src.z, to.x, to.z].map((v) => v.toFixed(1)).join() + gq;
      if (q.pk != cle || q.pg?.parent !== S2.scene) {
        xOte(q);
        q.pk = cle;
        q.pg = World.pont(V(src.x, 0, src.z), to);
        q.cr = q.pg.userData.cr;
        q.tg = World.tableE(gq ? 5 : 3.9, 2.3);
        q.tg.position.set(to.x, G0, to.z);
        q.tg.rotation.y = ra;
        S2.scene.add(q.pg, q.tg);
        q.tk = null;
        q.hw = null;
        q.rl = [];
      }
      const TL = gq ? 2.5 : 1.95,
        GP = TL + 0.12,
        o = U.get(e) || (U.set(e, {}), U.get(e)),
        nx = q.L[0] || (q.tk && !q.tk.ok ? q.tk : null);
      if (!q.kd) q.kd = dn[4];
      const cam9 = q.kd != 'seul';
      if (cam9 && !o[q.kd]) {
        o[q.kd] = World.porteur(q.kd);
        S2.scene.add(o[q.kd]);
      }
      /* plein, ou mauvais camion pour le suivant : il part, un autre arrive */
      if (nx && q.dep < 0 && q.av >= 1 && !q.rl.length && !(q.tk && q.tk.ok)) {
        const m = nx.d[4];
        if (m != q.kd) {
          if (cam9) {
            q.dep = 3.2;
            q.nk = m;
          } else {
            q.kd = m;
            q.av = 0;
            q.ch = [];
          }
        } else if (cam9 && !xSlot(q, nx.k, nx.d)) {
          q.dep = 3.2;
          q.nk = m;
        }
      }
      if (q.dep > 0) {
        q.dep -= dt;
        if (q.dep <= 0) {
          q.ch = [];
          q.av = 0;
          q.dep = -1;
          q.kd = q.nk || q.kd;
        }
      } else if (q.av < 1) q.av = Math.min(1, q.av + dt / 2.6);
      const ex = 1 - q.dep / 3.2,
        dx = q.dep > 0 ? -52 * ex * ex : (1 - q.av) ** 2 * 46;
      for (const k in o) o[k].visible = k == q.kd;
      const cg = o[q.kd],
        mv = q.dep > 0 || q.av < 1;
      if (cg) {
        const w = S1([-GP + dx, 0]);
        cg.position.set(w.x, G0, w.z);
        cg.rotation.y = ra;
        if (mv) for (const r9 of cg.userData.wheels) r9.rotation.z -= dt * 9;
      }
      const y9 = (h) => (cg ? (h ? cg.userData.y1 : cg.userData.y0) + G0 + 0.02 : G0);
      for (const s of q.ch) {
        const w = S1([-GP - 13.2 * 0 - (q.kd == 'pv' ? 13.2 : 7.4) + s.x + dx, s.z]);
        S2.item(s.k, w.x, y9(s.h), w.z, ra);
      }
      /* le crochet prend, traverse et pose sur la table ; de là le véhicule roule à sa place */
      while (q.L.length && S.t - q.L[0].t > 40) q.L.shift();
      if (!q.tk && q.L.length && !mv && q.L[0].d[4] == q.kd) {
        const n = q.L[0],
          s = cam9 ? xSlot(q, n.k, n.d) : { k: n.k, L: n.d[1], z: 0, h: 0, x: 0 };
        if (s && !q.rl.some((r) => r.p < 0.35)) {
          q.L.shift();
          q.tk = { ...n, p: 0, s };
          q.nl = s.n;
        }
      }
      const wait = q.L[0];
      if (wait && !(q.tk && q.tk.p < 0.3)) {
        const w = loc(xs, 0.48);
        S2.item(wait.k, w.x, w.y, w.z, a);
      }
      const cr = q.cr,
        d9 = Math.hypot(to.x - src.x, to.z - src.z);
      let el = 0,
        hy = World.PONT - 0.55,
        w = null;
      const but = q.tk ? y9(q.tk.s.h) - G0 : q.rl[0] && q.rl[0].p < 0.4 ? y9(q.rl[0].s.h) - G0 : 0.5;
      q.ly += (Math.max(0.24, but) - q.ly) * Math.min(1, dt * 3.5);
      q.tg.userData.p.position.y = q.ly;
      q.tg.userData.s.scale.y = Math.max(0.02, q.ly - 0.2);
      if (q.tk) {
        const t = q.tk,
          hv = t.d[3],
          yh = Math.min(3.9, World.PONT - hv - 1.1),
          T1 = 0.5 + hv * 0.25,
          T2 = d9 / 7.5 + 0.35,
          T3 = T1,
          yb = G0 + q.ly;
        t.p += dt;
        let k9 = 0;
        if (t.p < T1) w = V(src.x, 0.48 + (yh - 0.48) * es(t.p / T1), src.z);
        else if (t.p < T1 + T2) {
          k9 = es((t.p - T1) / T2);
          w = V(src.x + (to.x - src.x) * k9, yh, src.z + (to.z - src.z) * k9);
        } else {
          k9 = 1;
          w = V(to.x, yh + (yb - yh) * es((t.p - T1 - T2) / T3), to.z);
        }
        let da = ra - a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        const ry = a + da * k9;
        S2.item(t.k, w.x, w.y, w.z, ry);
        hy = w.y + hv + 0.62;
        el = 1;
        cr.el.position.set(w.x, hy - 0.1, w.z);
        cr.el.rotation.y = ry;
        cr.el.scale.set(t.d[1] * 0.3, hv + 0.3, t.d[2] / 2 + 0.04);
        q.hw = V(w.x, hy, w.z);
        if (t.p >= T1 + T2 + T3) {
          q.rl.push({ s: t.s, k: t.k, p: 0, v: 0, x: 0, seul: !cam9, d: t.d });
          q.tk = null;
          Snd.fx('clunk');
        }
      } else if (q.hw) {
        q.hw.y += (World.PONT - 0.6 - q.hw.y) * Math.min(1, dt * 3);
        if (q.hw.y > 3.6) {
          q.hw.x += (src.x - q.hw.x) * Math.min(1, dt * 2.4);
          q.hw.z += (src.z - q.hw.z) * Math.min(1, dt * 2.4);
        }
        hy = q.hw.y;
      }
      const h = q.hw || V(src.x, 0, src.z);
      cr.el.visible = !!el;
      hy = Math.min(hy, World.PONT - 0.5);
      cr.ch.position.set(h.x, World.PONT - 0.2, h.z);
      cr.ca.position.set(h.x, (World.PONT - 0.2 + hy) / 2, h.z);
      cr.ca.scale.y = Math.max(0.05, World.PONT - 0.2 - hy);
      cr.cr.position.set(h.x, hy, h.z);
      /* il roule : le long du plateau, ou il s'en va tout seul s'il est trop grand pour un camion */
      for (const r9 of [...q.rl]) {
        r9.p += dt;
        if (r9.p < 0.3) {
          const w = S1([0, 0]);
          S2.item(r9.k, w.x, G0 + q.ly, w.z, ra);
          continue;
        }
        if (r9.seul) {
          r9.v = Math.min(14, r9.v + dt * 3.4);
          r9.x -= r9.v * dt;
          const w = S1([r9.x, 0]);
          S2.item(r9.k, w.x, G0 + (r9.x < -TL ? Math.max(0, q.ly * (1 + (r9.x + TL) / 2.2)) : q.ly), w.z, ra);
          if (r9.x < -60) q.rl.splice(q.rl.indexOf(r9), 1);
          continue;
        }
        const xe = -GP - (q.kd == 'pv' ? 13.2 : 7.4) + r9.s.x;
        r9.v = Math.min(3.6, r9.v + dt * 3, Math.sqrt(Math.max(0.05, (r9.x - xe) * 5)));
        r9.x = Math.max(xe, r9.x - r9.v * dt);
        const w = S1([r9.x, r9.s.z * es(-r9.x / 2.4)]);
        S2.item(r9.k, w.x, y9(r9.s.h), w.z, ra);
        if (r9.x <= xe + 0.01) {
          q.rl.splice(q.rl.indexOf(r9), 1);
          q.ch.push(r9.s);
        }
      }
    });
  }
  function drawHall(dt) {
    if (!HL) hallInit();
    const F = S.fac,
      S2 = HL;
    S2.grid.visible = !!tool || !!FV?.on || !!(FA && sel);
    S2.begin();
    glisseF(dt);
    if (FV?.on) PV = { x: FV.x, y: FV.y, z: Fac.size(FV.e.k), ok: FV.ok };
    const nb = Hall.lignes(S2, F, dt, posF);
    for (const e of F.e) {
      const g = FM.get(e) || addMesh(e);
      if (PLAT(e.k)) continue;
      if (e.kp) panVu(S2, e, g, dt);
      if (e.k == 'arm') {
        armVu(S2, F, g);
        continue;
      }
      if ((Fac.store(e.k) && e.k != 'stock') || e.k == 'pal' || e.k == 'qd' || e.k == 'qa') {
        Hall.stored(S2, e, g);
        continue;
      }
      if (e.k == 'tri') {
        g.scale.z = e.fl ? -1 : 1;
        if (e.f) {
          const c = g.position,
            a = g.rotation.y,
            tx = c.x - Math.cos(a) * 0.72,
            tz = c.z + Math.sin(a) * 0.72;
          if (e.f[0] == '@') {
            const n = S2.TG[e.f.slice(1)];
            if (n != null) S2.item('_tg' + n, tx, 1.56, tz, S.t);
          } else S2.item(e.f, tx, 1.54, tz, S.t);
        }
      }
      if (Fac.belt(e.k)) continue;
      {
        const q0 = Fac.TOOL.includes(e.k) ? S2.TG[e.g ?? e.cur] : null;
        if (q0 != null) S2.item('_pn' + q0, g.position.x, g.position.y, g.position.z, 0);
        g.userData.run = e.run;
        Hall.animate(g, e.p, S.t, dt, e.run);
        if (Math.abs(g.userData.s - e.s) > 0.03) {
          g.userData.s = e.s;
          Hall.wear(g, e.s);
        }
        if (e.k == 'src' && e.m) {
          const c = g.position,
            a = g.rotation.y;
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 2; j++)
              S2.item(
                e.m,
                c.x + Math.cos(a) * (-0.7 + i * 0.62) + Math.sin(a) * (-0.45 + j * 0.9),
                0.16 + (i % 2) * 0.0,
                c.z - Math.sin(a) * (-0.7 + i * 0.62) + Math.cos(a) * (-0.45 + j * 0.9),
                a,
              );
        }
        if (e.out?.length && e.k != 'src') {
          const a = g.rotation.y;
          e.k != 'stock' && S2.item(e.out[0].k, g.position.x + Math.cos(a) * 1.25, 0.58, g.position.z - Math.sin(a) * 1.25, a);
        }
        if ((e.k == 'fin' || e.k == 'mot') && e.busy)
          S2.item(
            e.k == 'fin' ? 'chas' : 'bloc',
            g.position.x,
            e.k == 'fin' ? 0.55 : 0.62,
            g.position.z + (e.k == 'mot' ? 0.4 * Math.cos(g.rotation.y) : 0),
            g.rotation.y,
          );
      }
    }
    if (tool == 'belt' || tool?.startsWith('split') || FV?.on || sel || PV)
      for (const e of F.e)
        if ((sel === e || (!sel && !FV)) && Fac.size(e.k) > 1 && (Fac.K[e.k].o || e.k == 'src' || e.k == 'pal' || e.k == 'qa' || e.k == 'stock'))
          Hall.fleche(S2, FM.get(e).position, e.r, S.t);
    expVu(S2, F, dt);
    Hall.camion(S2, F, quaiVu(F), dt, S.t, S.pins.filter((p) => p.ty == 'cam').at(-1)?.set || Sim.full('cam', {}));
    if (S2.sm) S2.sm.tick(dt, (HH * PR) / Math.tan((cam.fov * Math.PI) / 360) / 2);
    Hall.crew(S2, F, dt, S.t);
    S2.end();
    fluxDraw(S2, F);
    S2.sun.shadow.needsUpdate = true;
    Snd.belts(nb);
    const gh = S2.ghost;
    if (sel) {
      const s = Fac.size(sel.k),
        c = S2.cell(sel.x, sel.y);
      gh.visible = true;
      gh.scale.set(s * Hall.CS + 0.1, 0.06, s * Hall.CS + 0.1);
      gh.position.set(c.x + ((s - 1) * Hall.CS) / 2, 0.06, c.z + ((s - 1) * Hall.CS) / 2);
    } else gh.visible = false;
    if (PV) {
      const c = S2.cell(PV.x, PV.y);
      gh.visible = true;
      const zw = PV.zw || PV.z,
        zh = PV.zh || PV.z;
      gh.scale.set(zw * Hall.CS, 0.06, zh * Hall.CS);
      gh.position.set(c.x + ((zw - 1) * Hall.CS) / 2, 0.06, c.z + ((zh - 1) * Hall.CS) / 2);
    }
    gh.material.color.set(PV ? (PV.ok ? 0x7fd08a : 0xff5a3c) : 0xe6a322);
    if (FV?.on) PV = null;
    const dk = (S2.dk = (S2.dk ?? 0) + ((F.dort ? 1 : 0) - (S2.dk ?? 0)) * Math.min(1, dt * 2));
    R.toneMappingExposure = S2.look((state.F.value + state.W.value) / 2) * (1 - 0.72 * dk);
    World.SUN.u.wet.value = rainK();
    World.shine((1 - (state.F.value + state.W.value) * 0.17) * (1 - night()));
    FX.render(S2.scene, cam, { rad: 1.1, ka: 1.25, sat: 1.12, kb: 0.34, th: 2, t: S.t, vg: 0.34 });
  }

  /* ---------- cour, entrepôt et rangement ---------- */
  const YARD = 2;
  let RM = null,
    RI = new Map(),
    RV = new Map(),
    RQ = [],
    SP0 = null,
    MV = null,
    RP = null,
    RPM = null,
    RPK = '',
    RC = null;
  const gros = (ty) => ty == 'cam' || ty == 'bus' || ty == 'camp' || ty == 'semi',
    big = (ty) => Sim.car(ty) || ty == 'side',
    slots = () => ALLE().filter((e) => Remise.K[e.k].v),
    fitS = (e, ty) => !!e && (Remise.K[e.k].v == 6 || (Remise.K[e.k].v == 4 && !gros(ty)) || (Remise.K[e.k].v == 2 && !big(ty))),
    slotOf = (p) => p.sl && ALLE().find((e) => e.id == p.sl),
    inSlot = (e) => S.park.find((p) => p.sl == e.id),
    yard = () => S.park.filter((p) => !slotOf(p));
  /* rangé à même le sol : chaque véhicule occupe sa vraie surface, là où il reste de la place ; estrade, lavage et pont restent des postes à part */
  const AU = (e) => e.k == 'pl' || e.k == 'pa' || e.k == 'pt',
    solK = (ty) => (gros(ty) ? 'pt' : big(ty) ? 'pa' : 'pl'),
    lieux = () => [S.gar, S.rem].filter(Boolean),
    nid = (R) => {
      let i = R == S.gar ? 1001 : 1;
      while (R.e.some((e) => e.id == i)) i++;
      return i;
    };
  const purge = () => {
    for (const R of lieux()) if (R.e.some((e) => AU(e) && !inSlot(e))) R.e = R.e.filter((e) => !AU(e) || inSlot(e));
  };
  /* la place du véhicule parti à l'établi reste réservée : on ne la prend que s'il n'y a rien d'autre */
  const resv = (R, k, x, y, z) => {
    const q = S.frame?.pl;
    if (!q || !AU(q) || (q.z == 'rem' ? S.rem : S.gar) !== R) return false;
    const [w, h] = Remise.size(k, z),
      [a, b] = Remise.size(q.k, q.r);
    return x < q.x + a && q.x < x + w && y < q.y + b && q.y < y + h;
  };
  function retour(p) {
    const q = p.frame.pl;
    if (!q) return false;
    const R = q.z == 'rem' ? S.rem : S.gar;
    delete p.frame.pl;
    if (!R || (R === S.gar && !tient(p.frame.ty))) return false;
    if (!AU(q)) {
      const e = R.e.find((e) => e.id == q.id && e.k == q.k);
      if (!e || inSlot(e) || !fitS(e, p.frame.ty)) return false;
      p.sl = e.id;
      return true;
    }
    if (q.k != solK(p.frame.ty) || !Remise.free(R, q.k, q.x, q.y, q.r)) return false;
    poseSol(p, R, { k: q.k, x: q.x, y: q.y, r: q.r });
    return true;
  }
  function solLibre(R, ty, pris) {
    if (R === S.gar && !tient(ty)) return null;
    const k = solK(ty);
    if (!pris) {
      const q = solLibre0(R, ty, k, 1);
      if (q) return q;
    }
    return solLibre0(R, ty, k, 0);
  }
  function solLibre0(R, ty, k, garde) {
    for (const z of [0, 1]) {
      const [w, h] = Remise.size(k, z);
      for (let y = 0; y + h <= R.h; y++)
        for (let x = 0; x + w <= R.w; x++) if (Remise.free(R, k, x, y, z) && !(garde && resv(R, k, x, y, z))) return { k, x, y, r: z };
    }
    return null;
  }
  const poseSol = (p, R, q) => {
    const e = { ...q, id: nid(R) };
    R.e.push(e);
    p.sl = e.id;
    return e;
  };
  function stock() {
    const used = new Set();
    for (const p of S.park) {
      const e = slotOf(p);
      if (!e || !fitS(e, p.frame.ty) || used.has(e.id)) delete p.sl;
      else used.add(e.id);
    }
    purge();
    for (const p of S.park)
      if (!p.sl)
        for (const R of p.frame.pv ? lieux().reverse() : lieux()) {
          const q = solLibre(R, p.frame.ty);
          if (q) {
            poseSol(p, R, q);
            break;
          }
        }
    RQ.all = 1;
  }
  const roomFor = (ty) => {
    stock();
    return yard().length < YARD || lieux().some((R) => solLibre(R, ty));
  };
  const reste = (R, ty) => {
    purge();
    const c = { w: R.w, h: R.h, e: [...R.e] };
    let n = 0,
      q;
    while (n < 99 && (q = solLibre(c, ty))) {
      c.e.push(q);
      n++;
    }
    return n;
  };
  const full = (ty) => {
    if (roomFor(ty)) return false;
    say('Plus de place : libère du sol, agrandis le garage' + (S.rem ? " ou l'entrepôt" : '') + ', ou vends un véhicule.', 0, 6000);
    return true;
  };
  /* le véhicule d'un client arrive avec ses propres réglages : les tiens attendent et reviennent à son départ */
  function stow() {
    const f = S.frame;
    if (!f) return;
    if (f.rep?.dr) {
      S.draft[f.ty] = f.rep.dr;
      delete f.rep.dr;
    }
    S.park.push({ frame: f, eng: S.eng });
    purge();
    if (retour(S.park.at(-1)) && f.pv && S.rem?.e.includes(slotOf(S.park.at(-1)))) say(vname(S.park.at(-1)) + " retrouve sa place à l'entrepôt.", 1);
    SRC.set(S.park.at(-1), 'work');
    if (bk) bk.gar = 1;
    BKM = null;
    S.frame = S.eng = null;
    stock();
  }
  function fetch1(p) {
    {
      const e = slotOf(p);
      if (e) p.frame.pl = { z: S.rem?.e.includes(e) ? 'rem' : 'gar', k: e.k, x: e.x, y: e.y, r: e.r, id: e.id };
    }
    S.park.splice(S.park.indexOf(p), 1);
    S.frame = p.frame;
    S.eng = p.eng;
    S.ty = p.frame.ty;
    if (p.frame.rep && p.eng) {
      p.frame.rep.dr = S.draft[S.ty];
      S.draft[S.ty] = Sim.full(S.ty, p.eng.set);
    }
    psel = pinSel = null;
    stock();
  }
  const de = (n) => (/^[AEIOUYÉÈAÏ]/.test(n) && !/^Y/.test(n) ? " d'" : ' de ') + n,
    lock = () => S.prest || S.lab || S.eng?.todo.length,
    vname = (p) =>
      p.frame.nm || (p.frame.an ? ANC[p.frame.ty][0] : '') || TN[p.frame.ty] + (p.frame.rep ? de(p.frame.rep.who) : p.eng?.id ? ' V' + p.eng.id : ''),
    cote = (p) => Math.round(worth(p) / 0.72);
  const shelf = () => 1 - 0.12 * Math.min(3, ALLE().filter((e) => e.k == 'et').length),
    pc = (ty, k) => Math.round(PIECE[k][1] * CM[ty] * (S.biz.casse ? 0.5 : 1) * shelf());
  function remInit() {
    if (RM) {
      RM.scene.traverse((o) => {
        if (o.isMesh) o.geometry.dispose();
      });
    }
    RM = Remise.scene(S.rem.w, S.rem.h);
    RI.clear();
    RV.clear();
    RPM = null;
    RC = null;
    for (const e of S.rem.e) remMesh(e);
    stock();
    RQ = [];
    RQ.all = 1;
    const o = OV.remise;
    remVue();
  }
  function remVue() {
    const o = OV.remise,
      port = HH > W,
      tn = 0.268;
    o.a = port ? 1.02 : 0.5;
    o.p = port ? 0.64 : 0.8;
    const c = Math.cos(o.a),
      n = Math.sin(o.a),
      l = (RM.W * c + RM.D * n) / 2 + 1,
      h = (((RM.W * n + RM.D * c) / 2) * Math.cos(o.p) + 2.4) / 0.66,
      f = Math.max(l / (W / HH), h) / tn;
    o.d = f * (port ? 1.06 : 1.12);
    o.z1 = f * 1.35;
    o.lim = [RM.W / 2, RM.D / 2];
    const k = (RM.W * n + RM.D * c) * 0.05;
    o.x = n * k;
    o.z = c * k;
  }
  let MPN = null;
  const mPan = () => {
    if (MPN) return MPN;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 54;
    const x = c.getContext('2d');
    x.fillStyle = '#17191b';
    x.fillRect(0, 0, 256, 54);
    x.fillStyle = '#f2a51d';
    x.font = '700 40px "Barlow Semi Condensed",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('RÉPARATION', 128, 29);
    MPN = new THREE.CanvasTexture(c);
    MPN.colorSpace = THREE.SRGBColorSpace;
    return MPN;
  };
  function remMesh(e) {
    if (AU(e)) return;
    World.TK.cup = cupsN();
    const g = Remise.item(e.k),
      c = RM.cen(e);
    g.position.copy(c);
    g.rotation.y = RM.ang(e);
    RM.scene.add(g);
    RI.set(e, g);
    if (e.k == 'po') {
      const w = World.worker(e.id % 3);
      w.position.set(1.9, 0, 1.9);
      w.rotation.y = 2.5;
      g.add(w);
      g.userData.w = w;
    }
    if (isB(e)) {
      const x = e.k == 'ra' ? 2.55 : 1.05,
        b = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.1, 0.02), World.mats.gold),
        l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), World.mats.red),
        t = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.22), new THREE.MeshBasicMaterial({ map: mPan(), toneMapped: false }));
      b.position.set(x, 1.92, -1.165);
      l.position.set(x + 0.46, 2.32, -1.4);
      t.position.set(x, 2.14, -1.17);
      g.add(b, l, t);
      Object.assign(g.userData, { bar: b, led: l, bx: x });
    }
    RM.shade();
  }
  /* ---------- modèles de pièces ---------- */
  const MK = Sim.MK,
    mOk = (k, i) => {
      const q = Sim.MOD[k][i];
      if (k == 'va' && i > 3) return [1, 2, 3].every((j) => !(Sim.VAB[i] & Sim.VAB[j]) || mOk(k, j));
      return !!S.libre || !!S.mods?.[k + i] || (q[4] ? !!S.tech?.[q[4]] : !q[2]);
    };
  for (const [k, n, c] of [
    ['mi', 'Matière du piston', 9],
    ['ml', 'Matière du vilebrequin', 11],
    ['mg', 'Gomme', 8],
    ['kh', 'Culasse', 12],
    ['kc', 'Cylindre', 12],
    ['kp', 'Piston', 9],
    ['kk', 'Vilebrequin', 13],
    ['ki', 'Admission', 9],
    ['ke', 'Échappement', 8],
    ['ko', 'Bougie', 3],
    ['ka', 'Allumage', 9],
    ['cr', 'Renforts', 10],
    ['wa', 'Forme des ailes', 12],
    ['oe', 'Phares', 6],
    ['of', 'Feux arrière', 6],
    ['kg', 'Transmission', 8],
    ['kl', 'Carter', 11],
    ['kx', 'Boîte', 12],
    ['kv', 'Commande des soupapes', 12],
    ['kb', 'Souffleur', 12],
    ['kr', 'Échangeur', 8],
    ['wq', 'Radiateur', 14],
    ['wu', 'Hélice', 6],
    ['wo', 'Pompe à eau', 7],
    ['wj', 'Liquide', 2],
    ['wv', "Entrée d'air", 5],
    ['zu', 'Soufflage', 7],
    ['wn', 'Points chauds', 6],
    ['ku', 'Graissage', 8],
    ['kt', 'Traitement de surface', 8],
    ['kw', 'Électronique', 8],
    ['ks', 'Matière de la ligne', 9],
    ['kq', 'Protoxyde', 8],
    ['va', 'Aides à la conduite', 9],
    ['fa', 'Étriers', 14],
    ['fb', 'Refroidissement', 8],
    ['fc', 'Commande', 12],
    ['dv', 'Différentiel', 12],
    ['ts', 'Train roulant', 14],
    ['jm', 'Matière des jantes', 10],
    ['jr', 'Type de roues', 12],
    ['tp', 'Profil des pneus', 5],
    ['gf', 'Forme du guidon', 5],
    ['fi', 'Finition', 6],
    ['fe', 'Éclairage', 6],
  ])
    SET[k] = { n, u: (v) => Sim.MOD[k][v | 0]?.[0] || '', cost: c, lo: '', hi: '' };
  for (const [k, n, c] of [
    ['en', 'Énergie', 30],
    ['em', 'Moteur', 14],
    ['eb', 'Chimie', 0],
    ['es', 'Emplacement', 14],
    ['ew', 'Bobinage', 8],
    ['eo', 'Onduleur', 7],
    ['eu', 'Tension', 6],
    ['ey', 'Soin de la batterie', 5],
    ['ez', 'Réducteur', 9],
  ])
    SET[k] = { n, u: (v) => Sim.MOD[k][v | 0]?.[0] || '', cost: c, lo: '', hi: '' };
  for (const [k, n, c] of [
    ['e1', 'Tôles du moteur', 9],
    ['e2', 'Roulements', 6],
    ['e3', 'Pilotage du courant', 6],
    ['e4', 'Forme des cellules', 0],
    ['e5', 'Carter', 10],
    ['e6', 'Isolant des bobines', 7],
    ['e7', 'Branchement', 5],
    ['p1', 'Membrane', 18],
    ['p2', "Arrivée d'air", 9],
    ['p3', "Stockage de l'hydrogène", 20],
    ['p4', 'Réserve de courant', 12],
    ['p5', 'Humidité', 7],
    ['p6', 'Plaques', 14],
    ['t1', 'Compresseur', 18],
    ['t2', 'Chambre de combustion', 16],
    ['t3', 'Aubes', 20],
    ['t4', 'Carburant', 5],
    ['t6', 'Paliers', 12],
    ['t7', 'Sortie des gaz', 10],
    ['tf', 'Filtre à air', 4],
    ['v1', 'Distribution', 11],
    ['v2', 'Surchauffe', 10],
    ['v3', 'Groupes de cylindres', 20],
    ['v4', 'Tirage du feu', 6],
    ['v5', 'Eau', 3],
    ['v6', 'Habillage de la chaudière', 6],
    ['v7', 'Alimentation en eau', 8],
    ['a2', 'Bouteilles', 12],
    ['a3', 'Cylindres', 14],
    ['a4', 'Détendeur', 7],
    ['a5', 'Récupération', 10],
    ['a6', 'Distribution', 11],
    ['a8', 'Joints', 4],
    ['a9', "Séchage de l'air", 5],
    ['hm', 'Architecture', 16],
    ['um', 'Arbres et aubes', 18],
    ['ut', 'Chaleur perdue', 14],
    ['uv', 'Cylindres', 12],
    ['uf', 'Combustible', 6],
    ['vz', 'Chaudière', 18],
    ['vy', 'Vapeur usée', 14],
    ['ua', 'Mécanisme', 10],
    ['uh', 'Réchauffage', 6],
  ])
    SET[k] = { n, u: (v) => Sim.MOD[k][v | 0]?.[0] || '', cost: c, lo: '', hi: '' };
  for (const [k, n, c] of [
    ['bs', 'Forme', 18],
    ['oa', 'Avant', 5],
    ['ot', 'Toit', 5],
    ['oc', 'Côtés', 5],
    ['oq', 'Arrière', 5],
    ['da', 'Avant', 4],
    ['dc', 'Côtés', 4],
    ['dq', 'Arrière', 4],
  ])
    SET[k] = { n, u: (v) => Sim.MOD[k][v | 0]?.[0] || '', cost: c, lo: '', hi: '' };
  for (const k in Sim.PIE)
    SET[k] = {
      get n() {
        const v = Sim.fam9(S?.ty || 'moto') == 'v';
        return {
          pt: v ? "Dessin de l'avant" : 'Dessin de la tête',
          pr: 'Dessin du réservoir',
          ps: 'Dessin de la selle',
          pf: 'Dessin des flancs',
          pq: "Dessin de l'arrière",
          pa: v ? 'Dessin des ailes avant' : "Dessin de l'aile avant",
          pb: v ? 'Dessin des ailes arrière' : "Dessin de l'aile arrière",
          pm: 'Cache moteur',
          d1: 'Dessin du capot',
          d2: 'Pare-chocs',
          d3: 'Rétroviseurs',
          d4: 'Teinte des vitres',
          d5: 'Dessin du toit',
          d6: 'Dessin des jantes',
          d7: 'Dessin du siège',
          n1: 'Dessin du volant',
          n2: 'Dessin de la calandre',
          n3: 'Décor des flancs',
          n4: 'Abri',
          n5: 'Autour du casque',
          n6: 'Aileron avant',
        }[k];
      },
      u: (v) => piNom(S.ty, k, v),
      cost: { pm: 14, pa: 5, pb: 5, d3: 3, d4: 6, d7: 6, d6: 10, n1: 4, n3: 4 }[k] || 8,
      lo: '',
      hi: '',
    };
  SET.ws = { n: 'Forme', u: (v) => Sim.VOI[v | 0][0], cost: 14, lo: '', hi: '' };
  const pct9 = (v, a, b) => {
    const x = Math.round((v < 5 ? (v - 5) * a : (v - 5) * b) * 100);
    return x ? (x > 0 ? '+' : '−') + Math.abs(x) + ' %' : "d'origine";
  };
  ['Arrière', 'Dos', 'Milieu', 'Épaules', 'Nez'].forEach((n, i) => {
    SET['xh' + i] = {
      n: 'Hauteur : ' + n.toLowerCase(),
      u: (v) => pct9(v, 0.055, 0.08),
      cost: 4,
      lo: "plus bas : fend l'air et tient mieux, mais serré et moins bien refroidi",
      hi: 'plus haut : frais et confortable, mais lourd et pris par le vent',
    };
    SET['xw' + i] = {
      n: 'Largeur : ' + n.toLowerCase(),
      u: (v) => pct9(v, 0.036, 0.036),
      cost: 4,
      lo: 'plus fin : léger et rapide, mais il chauffe et la caisse fatigue',
      hi: "plus large : tient mieux, reste frais et dure, mais freine dans l'air",
    };
  });
  SET.xi = {
    n: 'Inclinaison',
    u: (v) => (v == 5 ? "d'origine" : (v > 5 ? "vers l'avant " : "vers l'arrière ") + Math.abs(v - 5)),
    cost: 5,
    lo: "penchée vers l'arrière, comme lancée",
    hi: "penchée vers l'avant, prête à charger",
  };
  /* un seul nom par réglage, qui dit toujours de quelle pièce il parle */
  const NOMS = {
    kh: 'Type de culasse',
    kc: 'Type de cylindre',
    kp: 'Type de piston',
    kk: 'Type de vilebrequin',
    ki: "Type d'admission",
    ke: "Type d'échappement",
    ko: 'Type de bougie',
    ka: "Type d'allumage",
    kg: 'Type de transmission',
    kx: 'Type de boîte',
    kl: 'Type de carter',
    mb: 'Matière du bloc',
    mc: 'Matière de la tôle',
    re: 'Résine du châssis',
    rez: 'Résine de la tôle',
    ks: "Matière de l'échappement",
    ro: 'Refroidissement du moteur',
    wv: "Entrée d'air du radiateur",
    fb: 'Refroidissement des freins',
    fc: 'Commande des freins',
    f: 'Taille des ailettes',
    cf: 'Disposition des cylindres',
    cy: 'Nombre de cylindres',
    hm: "Montage de l'hybride",
    il: 'Inclinaison du moteur',
    xi: 'Inclinaison de la caisse',
    av: "Avance à l'allumage",
    ds: 'Arbres à cames',
    mg: 'Gomme des pneus',
    tr: 'Dessin des pneus',
    sp: 'Ressort',
    am: 'Amortisseur',
    tw: 'Roues motrices',
    nz: 'Arrondi du museau',
    lg: 'Largeur de la caisse',
    lt: 'Largeur du toit',
    gr: 'Ouverture de calandre',
    hp: 'Hauteur des passages',
    wf: 'Largeur des ailes avant',
    wr: 'Largeur des ailes arrière',
    th: 'Épaisseur de la tôle',
    mt: 'Fabrication de la tôle',
    ar: "Coupe de l'arrière",
    cb: 'Type de toit',
    po: 'Nombre de portes',
    ph: 'Forme des phares',
    oe: 'Dessin des optiques',
    gd: 'Hauteur du guidon',
    rv: 'Taille du réservoir',
    qu: "Longueur de l'arrière",
    ln: 'Longueur de caisse',
    ha: 'Hauteur de caisse',
    hc: 'Garde au sol',
    wi: "Angle de l'aileron",
    ws: "Forme de l'aileron",
    cr: 'Renforts du châssis',
    bs: 'Style général',
    oa: 'Accessoires : devant',
    da: 'Accessoires : devant',
    ot: 'Accessoires : sur le toit',
    oc: 'Accessoires : sur les côtés',
    dc: 'Accessoires : sur les côtés',
    oq: 'Accessoires : derrière',
    dq: 'Accessoires : derrière',
    em: 'Type de moteur',
    eb: 'Chimie de la batterie',
    e5: 'Carter du moteur',
    vz: 'Type de chaudière',
  };
  for (const k in NOMS) if (SET[k]) SET[k].n = NOMS[k];
  ["de l'arrière", 'du dos', 'du milieu', 'des épaules', 'du nez'].forEach((n, i) => {
    SET['xh' + i].n = 'Hauteur ' + n;
    SET['xw' + i].n = 'Largeur ' + n;
  });
  /* des silhouettes toutes prêtes : un point de départ, à retoucher ensuite. Hauteurs puis largeurs, de l'arrière vers l'avant, puis inclinaison */
  const STY9 = [
    ["D'origine", [5, 5, 5, 5, 5], [5, 5, 5, 5, 5], 5],
    ['Basse', [1, 1, 1, 2, 2], [6, 6, 6, 6, 6], 4],
    ['Coin', [8, 7, 5, 3, 0], [7, 6, 5, 4, 2], 6],
    ['Bulle', [2, 6, 9, 6, 2], [3, 6, 8, 6, 3], 5],
    ['Goutte', [0, 2, 6, 7, 4], [1, 3, 6, 7, 5], 4],
    ['Taille fine', [7, 5, 3, 5, 6], [8, 5, 1, 5, 7], 5],
    ['Tour', [9, 9, 9, 8, 7], [4, 4, 4, 4, 4], 5],
  ];
  const stySet = (d, i) => {
    const q = STY9[i],
      o = {};
    q[1].forEach((v, j) => (o['xh' + j] = v));
    if (tec('scla')) {
      q[2].forEach((v, j) => (o['xw' + j] = v));
      o.xi = q[3];
    }
    return { ...d, ...o };
  };
  /* ================= l'atelier de création =================
     la forme vit dans le texte « atl » du projet. On la montre en direct ; ce qu'elle vaut ne se sait qu'à la pesée */
  let atK = {},
    atS = null,
    atT = 0,
    atRaf = 0;
  const atD = () => Crea.lire(S.ty, D0().atl).p,
    /* la forme seule, sans ses mesures : deux dessins identiques se reconnaissent */
    atP = (s) => {
      try {
        return s?.atl ? JSON.stringify(JSON.parse(s.atl).p) : '{}';
      } catch {
        return '{}';
      }
    },
    atCher = (d) => {
      if (!ATL(S.ty)) return 0;
      const p = Crea.lire(S.ty, d.atl).p,
        two = Crea.LOU[p.ou].length > 1;
      return (two ? 60 + (d.cc || 0) * 0.02 + Sim.prixE(d) : 0) + (p.esc ? 14 : 0) + (p.mob ? 30 : 0) + (p.asp ? 74 : 0) + (p.toit == 2 ? 10 : 0);
    },
    atBad = () => {
      if (S.ty != 'crea') return '';
      const d = D0(),
        p = atD(),
        q = Crea.nue(p);
      return Crea.bord(p, q.F, q.cab, World.bloc9(d)).pb[0] || '';
    },
    atSpe = (k) => !!S.libre || !!S.spec?.[S.ty + k];
  /* net : le doigt est levé, on mesure et on refait tout le véhicule */
  let atLent = 0;
  function atSet(o, net) {
    const d = D0(),
      p = { ...atD(), ...o };
    DOI9 = performance.now();
    d.atl = net ? Crea.ecrire(S.ty, p, World.bloc9(d)) : JSON.stringify({ p, m: [] });
    /* d'abord la tôle, qui va vite ; le véhicule entier suit derrière */
    if (net && Threads.st.geo && Object.keys(o).length) setTimeout(rebuild, 40);
    else if (net) rebuild();
    if (net) save();
    if (net && (!Threads.st.geo || !Object.keys(o).length)) return;
    if (!atRaf)
      atRaf = requestAnimationFrame(() => {
        atRaf = 0;
        const b = bk,
          ty = S.ty;
        if (!b?.peau || b.ty != ty) return;
        const pose = (g) => {
          if (!g) return;
          if (b !== bk || b.parent !== G.scene) return World.trash(g);
          World.repeau(b, g);
          /* le doigt a avancé pendant la fabrication : on rattrape */
          if (b.ty == S.ty) World.suit(b, ty, D0());
          SHD = Math.max(SHD, 0.2);
        };
        World.suit(b, ty, D0());
        SHD = Math.max(SHD, 0.2);
        /* l'atelier de calcul plie la tôle à côté : l'écran et le doigt ne l'attendent jamais. Sans lui, la page le fait, mais moins souvent */
        if (Threads.build('peau', 'peau', () => [ty, { ...D0() }], pose)) return;
        const t = performance.now();
        if (t < atLent) return;
        pose(World.peauF(ty, D0()));
        atLent = performance.now() + (performance.now() - t) * 1.5;
      });
  }
  const atGarde = () => {
      const L = (S.ath ??= {});
      (L[S.ty] ??= []).push(D0().atl);
      if (L[S.ty].length > 24) L[S.ty].shift();
    },
    atVal = (k, a, b, e, v) =>
      e
        ? b == 1
          ? v
            ? 'oui'
            : 'non'
          : Math.round(v)
        : b - a <= 1.3 &&
            !/^(k|rk|qk|nk|cak|l1k|l2k|nerk|gak|met|mont|vit|lun|ouix|nerz|phz|priz|fez|ouit|prit|pht|fet|phi|prii|fei|ouii|rge|rhv|hv|qpo|npo|jeu|bug|calt|rkf|qkb|nkp|nks|qkm|rkm|rks|cay|cay2|ouv|oux|oue|oul|ouh|phn)/.test(
              k,
            )
          ? num(v * 100, b - a < 0.15 ? 1 : 0) + ' cm'
          : Math.round(((v - a) / (b - a)) * 100) + ' %';
  const speUI = (ty) =>
    (Crea.SPE[ty] || [])
      .map(([k, n, t, sv, pr, du]) => {
        const id = ty + k,
          ok = !!S.libre || !!S.spec?.[id],
          q = S.spx?.id == id ? S.spx : null,
          ici = tab == 'vehicule' && S.ty == ty,
          on = ici && (k == 'deu' ? Crea.LOU[atD().ou].length > 1 : atD()[k]);
        return `<div class="fiche"><h3>${n}<span>${ok ? 'au point' : eur(pr)}</span></h3><p>${t}</p>${
          ok
            ? ici
              ? k == 'deu'
                ? `<p class="s">${on ? 'Montés.' : 'Choisis « Avant + arrière » ou « Avant + centre » dans Mécanique.'}</p>`
                : btn('at:sp:' + k, on ? 'Retirer' : 'Monter', { go: !on })
              : ''
            : q
              ? `<div class="pb"><div style="width:${clamp((S.t - q.t0) / (q.t1 - q.t0), 0, 1) * 100}%"></div></div><p>Encore ${Math.max(1, Math.ceil(q.t1 - S.t))} s d'essais.</p>`
              : `<p class="s">${num(sv, 0)} de savoir, ${Math.round(du / 60)} min d'essais.</p>` +
                btn('spe:' + id, 'Mettre au point', { go: S.money >= pr && S.sv >= sv && !S.spx, off: S.money < pr || S.sv < sv || !!S.spx })
        }</div>`;
      })
      .join('');
  function speGo(id) {
    const ty = id.slice(0, 4),
      q = Crea.SPE[ty]?.find((q) => q[0] == id.slice(4));
    if (!q || S.spx || S.spec?.[id] || S.money < q[4] || S.sv < q[3]) return;
    pay(q[4]);
    S.sv = Math.round((S.sv - q[3]) * 10) / 10;
    S.spx = { id, t0: S.t, t1: S.t + q[5] };
    Snd.fx('paper');
    say(q[1] + ' : les essais commencent.', 0, 5000);
    save();
    draw();
  }
  function atTick() {
    const a = S.spx;
    if (a && S.t >= a.t1) {
      (S.spec ??= {})[a.id] = 1;
      S.spx = null;
      const q = Crea.SPE[a.id.slice(0, 4)].find((q) => q[0] == a.id.slice(4));
      Snd.fx('done');
      say(q[1] + ' : au point. Tu peux monter cette option.', 0, 8000);
      save();
      draw();
    }
    const b = S.pes;
    if (b && S.t >= b.t1) {
      S.pes = null;
      const k = Sim.prep(b.ty, Sim.full(b.ty, b.set), 0),
        m = Sim.atlM(b.ty, b.set).m;
      (S.psr ??= {})[b.ty] = {
        k: pesK(b.set),
        kg: Math.round(k.m0),
        cx: +(m[0] / atAire(b.set)).toFixed(3),
        app: m[2],
        av: m[3],
        av0: S.psr?.[b.ty] ? { kg: S.psr[b.ty].kg, cx: S.psr[b.ty].cx } : null,
      };
      Snd.fx('done');
      say('Pesée et soufflerie terminées : les résultats sont sous la voiture.', 0, 6000);
      save();
      draw();
    }
  }
  const pesK = (s) => atP(s) + (s.mc | 0) + (s.mf | 0) + (s.en | 0) + s.cc + s.cy,
    atAire = (s) => {
      const p = Crea.lire('crea', s.atl).p;
      return p.W * (p.H + p.bt - p.gs) * 0.84 + p.gs * 0.5;
    };
  function pesGo() {
    const e = S.eng,
      c = ATL(S.ty) ? 9000 : 0;
    if (!c || !e || e.todo.length || S.pes || S.money < c) return;
    pay(c);
    S.pes = { ty: S.ty, set: { ...e.set }, t0: S.t, t1: S.t + (S.libre ? 6 : 40) };
    Snd.fx('paper');
    save();
    draw();
  }
  /* ce qu'on sait de la machine construite : rien tant qu'elle n'est pas passée sur la balance et devant le ventilateur */
  const pesTx = () => {
    const e = S.eng,
      r = S.psr?.[S.ty],
      c = 9000;
    if (!e || e.todo.length) return `<p class="s c">Poids, prise au vent et appui : inconnus tant qu'elle n'est pas construite et mesurée.</p>`;
    if (S.pes)
      return `<div class="pb"><div style="width:${clamp((S.t - S.pes.t0) / (S.pes.t1 - S.pes.t0), 0, 1) * 100}%"></div></div><p class="s c">La balance, puis la soufflerie. Encore ${Math.max(1, Math.ceil(S.pes.t1 - S.t))} s.</p>`;
    if (r && r.k == pesK(e.set)) {
      const ap =
          r.app > 0.08
            ? 'elle se soulève à grande vitesse'
            : r.app > 0.02
              ? 'elle flotte un peu à grande vitesse'
              : r.app > -0.1
                ? 'neutre'
                : r.app > -0.25
                  ? "elle s'appuie bien"
                  : 'elle est collée au sol',
        d = (v, a, u, n) => (a != null && Math.abs(v - a) > 10 ** -n / 2 ? ` (${v > a ? '+' : '−'}${num(Math.abs(v - a), n)}${u})` : '');
      return `<p class="s c">Mesurée : <b>${kgN(r.kg)}</b>${d(r.kg, r.av0?.kg, ' kg', 0)} avec le pilote, Cx <b>${num(r.cx, 2)}</b>${d(r.cx, r.av0?.cx, '', 2)}, ${ap}${S.ty == 'crea' ? `. Poids sur l'avant : ${Math.round(r.av * 100)} %` : ''}.</p>`;
    }
    return btn('pes', `Peser et passer en soufflerie<i>${eur(c)}</i>`, { c: 'wide', off: S.money < c });
  };
  /* les hauteurs de la ligne, pour que les filets d'air de la soufflerie la suivent */
  const atP7 = () => {
    if (S.ty != 'crea') return null;
    const p = atD(),
      k = Crea.SK,
      q = atP7.q?.[0] == D0().atl ? atP7.q[1] : Crea.nue(p);
    atP7.q = [D0().atl, q];
    return [-1.71, -1.14, -0.57, 0, 0.57, 1.14, 1.71].map((x) => {
      const X = x / k,
        P = q.cab.P;
      let y = q.F.haut(clamp(X, q.F.xr, q.F.xf));
      for (let i = 0; i < 3; i++)
        if (X <= P[i][0] && X >= P[i + 1][0])
          y = Math.max(y, P[i][1] + ((P[i + 1][1] - P[i][1]) * (P[i][0] - X)) / Math.max(0.001, P[i][0] - P[i + 1][0]));
      return y * k;
    });
  };
  const atUI = () => {
    const i = atI(psel),
      z = Crea.zones(S.ty)[i],
      p = atD();
    let h = S.ath?.[S.ty]?.length ? `<div class="row atb">${btn('at:an', 'Annuler le dernier trait')}</div>` : '';
    if (z.sil) {
      const col = S.frame?.col ?? COLS[0];
      h += `<div class="tiles mod">${Crea.sil(S.ty)
        .map(
          ([n], j) =>
            `<button data-a="at:sil:${j}"><img src="${vShot(S.ty, Sim.norme(Sim.full(S.ty, { atl: Crea.modele(S.ty, j) })), col)}" alt=""><b>${n}</b></button>`,
        )
        .join(
          '',
        )}</div>${btn('at:hz', 'Mélanger au hasard', { c: 'wide' })}<p class="s c">Un point de départ. Tout se retouche ensuite, zone par zone.</p>`;
      return h;
    }
    if (z.spe) return h + speUI(S.ty);
    if (z.meca) {
      const two = atSpe('deu'),
        q = Crea.nue(p),
        b = Crea.bord(p, q.F, q.cab, World.bloc9(D0()));
      return (
        h +
        `<div class="pars">${[
          ['av', "À l'avant"],
          ['ce', 'Au centre'],
          ['ar', "À l'arrière"],
          ['avar', 'Avant + arrière'],
          ['avce', 'Avant + centre'],
        ]
          .map(([k, n]) => `<button data-a="at:ou:${k}" aria-pressed="${p.ou == k}" ${k.length > 2 && !two ? 'disabled' : ''}>${n}</button>`)
          .join('')}</div>` +
        (b.pb.length ? b.pb.map((t) => `<p class="bad c">${t}</p>`).join('') : '<p class="s c ok">Tout rentre.</p>') +
        `<p class="s c">${b.pla} places, ${b.lit ? b.lit + ' litres de coffre' : 'aucun coffre'}.${two ? '' : ' Deux moteurs : à mettre au point dans « Options spéciales ».'} La taille du moteur se règle à l'établi.</p>`
      );
    }
    const R = [...(z.R || [])],
      pt = z.poi && atS && z.poi.includes(atS) ? atPts()?.[atS] : null;
    if (pt?.k) R.unshift([pt.k, 'Angle : ' + pt.n.toLowerCase(), 0, 1]);
    if (z.aide) h += `<p class="s c">${z.aide}</p>`;
    if (z.P)
      h += `<div class="pars">${z.P.map(([n, o], j) => `<button data-a="at:p:${j}" aria-pressed="${Object.keys(o).every((k) => Math.abs(p[k] - o[k]) < 1e-3)}">${n}</button>`).join('')}</div>`;
    const c = R.find((q) => q[0] == atK[psel]) || R[0];
    if (c) {
      const [k, n, a, b, e] = c;
      h += `<div class="strip atr">${R.map((q) => `<button data-a="at:k:${q[0]}" aria-pressed="${q[0] == k}">${q[1]}</button>`).join('')}</div>`;
      h +=
        e && b == 1
          ? btn('at:bo:' + k, p[k] ? n + ' : oui' : n + ' : non', { c: 'wide', go: !!p[k] })
          : `<label class="atl"><span>${n}</span><output id="ato">${atVal(k, a, b, e, p[k])}</output><input id="ati" type="range" data-k="${k}" min="${a}" max="${b}" step="${e || (b - a) / 200}" value="${p[k]}"></label>`;
    }
    return h;
  };
  function atAct(k, v) {
    if (!ATL(S.ty)) return;
    const z = Crea.zones(S.ty)[atI(psel)],
      p = atD();
    if (k == 'k') {
      atK[psel] = v;
      return draw();
    }
    if (k == 'an') {
      const o = S.ath?.[S.ty]?.pop();
      if (o === undefined) return;
      D0().atl = o;
      rebuild();
      save();
      return draw();
    }
    atGarde();
    /* changer de silhouette garde tes options spéciales déjà montées, et la place des moteurs si elle n'est pas au point */
    const gar = (q) => {
      for (const [s] of Crea.SPE[S.ty]) if (s != 'deu') q[s] = p[s];
      if (q.ou && Crea.LOU[q.ou].length > 1 && !atSpe('deu')) q.ou = 'av';
      return q;
    };
    if (k == 'sil') atSet(gar({ ...Crea.base(S.ty), ...Crea.sil(S.ty)[v][1] }), 1);
    if (k == 'hz') atSet(gar(Crea.hasard(S.ty)), 1);
    if (k == 'p') atSet(z.P[v][1], 1);
    if (k == 'ou' && (v.length < 3 || atSpe('deu'))) atSet({ ou: v }, 1);
    if (k == 'bo') atSet({ [v]: p[v] ? 0 : 1 }, 1);
    if (k == 'sp' && atSpe(v)) atSet({ [v]: p[v] ? 0 : 1 }, 1);
    Snd.fx('tap');
    draw();
  }
  $('pan').addEventListener('pointerdown', (e) => e.target.id == 'ati' && atGarde());
  $('pan').addEventListener('input', (e) => {
    const t = e.target;
    if (t.id != 'ati' || !ATL(S.ty)) return;
    const k = t.dataset.k,
      e9 = +t.step;
    atSet({ [k]: +t.value }, 0);
    $('ato').textContent = atVal(k, +t.min, +t.max, e9 == 1 ? 1 : 0, +t.value);
  });
  $('pan').addEventListener('change', (e) => {
    if (e.target.id != 'ati' || !ATL(S.ty)) return;
    atSet({}, 1);
    const f = $('fab');
    if (f) f.innerHTML = fab();
  });
  /* les points à tirer, posés sur la vraie machine */
  const atPts = () => {
    if (tab != 'vehicule' || !ATL(S.ty) || atI(psel) < 0) return null;
    const z = Crea.zones(S.ty)[atI(psel)];
    if (!z?.poi) return null;
    const k = D0().atl;
    if (atPts.q?.[0] != S.ty + k) {
      const p = atD(),
        q = Crea.nue(p);
      atPts.q = [S.ty + k, Crea.points(S.ty, p, q.F, q.cab)];
    }
    return atPts.q[1];
  };
  {
    const box = document.createElement('div');
    box.id = 'pta';
    box.hidden = true;
    $('pts').after(box);
    let act = null;
    for (let i = 0; i < 9; i++) {
      const b = document.createElement('button');
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId);
        e.stopPropagation();
        act = { k: b.dataset.k, x: e.clientX, y: e.clientY, b: 0 };
        if (atS != act.k) {
          atS = act.k;
          atK[psel] = atPts()?.[atS]?.k || atK[psel];
          draw();
        }
      };
      b.onpointermove = (e) => {
        if (!act || act.k != b.dataset.k) return;
        const q = atPts()?.[act.k],
          dx = e.clientX - act.x,
          dy = e.clientY - act.y;
        if (!q || (!act.b && Math.hypot(dx, dy) < 4)) return;
        if (!act.b) {
          act.b = 1;
          atGarde();
        }
        act.x = e.clientX;
        act.y = e.clientY;
        const s = atEc(q.pos),
          A = q.ax.map((a) => {
            const o = [...q.pos];
            o[a] += 0.1;
            const t = atEc(o);
            return [(t[0] - s[0]) * 10, (t[1] - s[1]) * 10];
          });
        let d;
        if (A.length > 1) {
          const [u, v] = A,
            D = u[0] * v[1] - u[1] * v[0];
          d = Math.abs(D) < 300 ? [0, dy / (v[1] || 1)] : [(dx * v[1] - dy * v[0]) / D, (u[0] * dy - u[1] * dx) / D];
        } else {
          const n = A[0][0] ** 2 + A[0][1] ** 2;
          d = [n < 90 ? 0 : (dx * A[0][0] + dy * A[0][1]) / n];
        }
        atSet(q.dep(d.map((v) => clamp(v, -0.3, 0.3))), 0);
      };
      b.onpointerup = b.onpointercancel = () => {
        if (act?.b) {
          atSet({}, 1);
          draw();
        }
        act = null;
      };
      box.append(b);
    }
  }
  const atEc = (p) => {
    const k = S.ty == 'crea' ? Crea.SK : 1;
    tv.set(p[0] * k, p[1] * k, p[2] * k);
    if (S.ty == 'crea' && bk.shell) tv.y += bk.shell.position.y;
    tv.applyMatrix4(bk.matrixWorld).project(cam);
    return [((tv.x + 1) / 2) * W, ((1 - tv.y) / 2) * HH];
  };
  function atMove() {
    const P = bk && mode == 'garage' && bk.ty == S.ty ? atPts() : null,
      B = $('pta');
    B.hidden = !P;
    if (!P) return;
    const L = Crea.zones(S.ty)[atI(psel)].poi.filter((k) => P[k]);
    [...B.children].forEach((b, i) => {
      const k = L[i];
      b.hidden = !k;
      if (!k) return;
      const [x, y] = atEc(P[k].pos);
      b.dataset.k = k;
      b.ariaLabel = P[k].n;
      b.classList.toggle('on', k == atS);
      b.style.transform = `translate(${x - 22}px,${y - 22}px)`;
    });
  }
  const styUI = () => {
    const d = D0();
    return `<div class="tiles mod">${STY9.map((q, i) => {
      const n = stySet(d, i),
        on = Object.keys(n).every((k) => !XK.test(k) || (d[k] ?? 5) == n[k]);
      return `<button data-a="sty9:${i}" aria-pressed="${on}"><img src="${vShot(S.ty, Sim.norme(Sim.full(S.ty, n)), S.frame?.col ?? COLS[0])}" alt=""><b>${q[0]}</b></button>`;
    }).join('')}</div>`;
  };
  /* les poignées de sculpture suivent la vraie carrosserie, telle qu'elle est à l'écran */
  const SKK = () =>
      tab != 'vehicule' ? null : psel == 'sculp' ? ['xh0', 'xh1', 'xh2', 'xh3', 'xh4'] : psel == 'larg' ? ['xw0', 'xw1', 'xw2', 'xw3', 'xw4'] : null,
    SKC = new WeakMap(),
    SKP = () => {
      if (!bk) return null;
      if (bk.poi) return bk.poi;
      let q = SKC.get(bk);
      if (!q) SKC.set(bk, (q = World.poignees(bk, S.ty)));
      return q;
    };
  const enF = (d) => (d.en ? Sim.full(S.ty, d) : d);
  SET.pe = {
    n: 'Puissance',
    u: (v) => {
      const d = enF({ ...D0(), pe: v });
      return num(Sim.pwE(d) * 1.36, 0) + ' ch';
    },
    cost: 8,
    lo: 'moins : léger, chauffe peu, ménage la batterie',
    hi: 'plus : pousse fort, mais lourd, et inutile si la batterie ne suit pas',
  };
  SET.ea = {
    n: 'Jeu du rotor (entrefer)',
    u: (v) => num(0.2 + v * 0.12, 2) + ' mm',
    cost: 6,
    lo: "Serré : plus de force, mais le rotor frotte et s'use vite",
    hi: "Large : il s'use très peu, mais il a moins de force",
  };
  SET.ec = {
    n: 'Paires de pôles',
    u: (v) => v + (v > 1 ? ' paires' : ' paire'),
    cost: 8,
    lo: 'Peu : départ en douceur. Lancé, il chauffe moins et va plus loin. Pour la route',
    hi: 'Beaucoup : départ très fort. Lancé, il chauffe et vide plus vite la batterie. Pour la ville',
  };
  SET.be = {
    n: 'Batterie',
    u: (v) => {
      const d = enF({ ...D0(), be: v });
      if (d.en > 2)
        return [
          num(Sim.whE(d) * 0.098, 0) + ' L',
          num(Sim.mE({ ...d, pe: 0, p0: 0 }), 0) + ' kg',
          Math.ceil(v / 2) + (v < 3 ? ' bouteille' : ' bouteilles'),
        ][d.en - 3];
      return num(Sim.whE(d), Sim.whE(d) < 10 ? 1 : 0) + ' kWh, ' + num(Sim.mE({ ...d, pe: 0, p0: 0 }), 0) + ' kg';
    },
    cost: 5,
    lo: 'moins : léger et bon marché, il faut recharger souvent',
    hi: 'plus : on va loin et le moteur respire, mais tout devient lourd',
  };
  SET.rg = {
    n: 'Freinage moteur',
    u: (v) => (v ? v * 10 + ' %' : 'aucun'),
    cost: 3,
    lo: 'moins : roue libre, on garde son élan, les freins travaillent',
    hi: 'plus : recharge en descente et ménage les freins, mais décroche sur la neige',
  };
  SET.vq = {
    n: 'Calage',
    u: (v) => {
      const L = Sim.cals(D0());
      return (L[v | 0] || L[0] || ['fixé par le moteur'])[0];
    },
    cost: 15,
    lo: '',
    hi: '',
  };
  SET.il = {
    n: 'Inclinaison',
    u: (v) => (v ? v * 10 + '°' : 'debout'),
    cost: 9,
    lo: "debout : l'huile reste où il faut, moins d'air frais",
    hi: "couché : bien au frais et bas sur la route, le piston s'use d'un côté",
  };
  /* types de moteur : ce qu'on peut monter aujourd'hui et ce qui viendra */
  const ARC = [
    ['Monocylindre', { cy: 1, cf: 0, dt: 0, il: 0 }, 'Simple et léger. Il tape un peu, et ça fait partie du charme.'],
    ['Mono couché', { cy: 1, cf: 0, dt: 0, il: 7 }, "Le cylindre prend le vent de face et le poids descend. Le piston s'use d'un côté."],
    ['Mono deux temps', { cy: 1, cf: 0, dt: 1, il: 0 }, 'Une explosion par tour : violent, plage étroite, il boit et fume.'],
    ['Rotatif', { cy: 1, cf: 0, dt: 2, il: 0 }, 'Un triangle tourne dans un huit. Aucune vibration, une soif terrible.'],
    ['Deux en ligne', { cy: 2, cf: 0, dt: 0, il: 0 }, 'Plus doux que le mono, compact.'],
    ['Deux couchés', { cy: 2, cf: 0, dt: 0, il: 7 }, 'Deux cylindres à plat ventre, le poids au ras du sol.'],
    ['Deux en ligne, deux temps', { cy: 2, cf: 0, dt: 1, il: 0 }, 'Nerveux et bruyant.'],
    ['Deux en V', { cy: 2, cf: 1, dt: 0, il: 0 }, 'Étroit et coupleux. Le cylindre arrière chauffe.'],
    ['Deux à plat', { cy: 2, cf: 2, dt: 0, il: 0 }, 'Très doux, bien refroidi, large et lourd.'],
    ['Birotor', { cy: 2, cf: 0, dt: 2, il: 0 }, 'Deux triangles décalés. Une turbine.'],
    ['Trois en ligne', { cy: 3, cf: 0, dt: 0, il: 0 }, 'Rond et vif.'],
    ['Trois en W', { cy: 3, cf: 3, dt: 0, il: 0 }, 'Un éventail. Très court, celui du milieu a chaud.'],
    ['Quatre en ligne', { cy: 4, cf: 0, dt: 0, il: 0 }, 'Régulier, large sur une moto.'],
    ['Quatre en V', { cy: 4, cf: 1, dt: 0, il: 0 }, 'Compact et rond.'],
    ['Quatre à plat', { cy: 4, cf: 2, dt: 0, il: 0 }, 'Le plus doux des quatre cylindres, le plus lourd.'],
    ['Six en ligne', { cy: 6, cf: 0, dt: 0, il: 0 }, 'Long et parfaitement équilibré : il tire bas, sans une vibration. Il lui faut un grand capot.'],
    ['Six en W', { cy: 6, cf: 3, dt: 0, il: 0 }, "Deux éventails l'un derrière l'autre."],
    ['Six à plat', { cy: 6, cf: 2, dt: 0, il: 0 }, 'Un vrai tapis volant.'],
    ['Huit en V', { cy: 8, cf: 1, dt: 0, il: 0 }, 'Lourd, assoiffé, inoubliable.'],
    ...[1, 2, 4].map((n) => [
      'Pistons opposés' + (n > 1 ? ', ' + n + ' cylindres' : ''),
      { cy: n, cf: 0, dt: 3, il: 0 },
      'Deux pistons par cylindre, face à face, et aucune culasse. Fort et sobre. Deux vilebrequins, donc deux fois plus à user.',
    ]),
    ...[2, 4, 6].map((n) => [
      'Barillet, ' + n + ' cylindres',
      { cy: n, cf: 0, dt: 4, il: 0 },
      "Les cylindres en cercle autour de l'arbre. Minuscule, lisse, et il prend des tours. Son plateau oscillant s'use vite.",
    ]),
    ...[1, 2, 3].map((n) => [
      'Rotatif inversé' + (n > 1 ? ', ' + n + ' rotors' : ''),
      { cy: n, cf: 0, dt: 5, il: 0 },
      'Un ovale dans un trèfle : le plus de force pour le moins de place. Il lui faut le meilleur refroidissement que tu saches faire.',
    ]),
  ];
  const arcIs = (a, d) =>
      a[1].cy == d.cy &&
      a[1].dt == d.dt &&
      (d.cy < 2 || d.dt > 1 || a[1].cf == d.cf) &&
      (d.dt || (d.cf && d.cy > 1) || d.cy > 2 || a[1].il > 3 == d.il > 3),
    arcName = (d) => ARC.find((a) => arcIs(a, d))?.[0] || (d.cy > 1 ? d.cy + ' cylindres' : 'Moteur'),
    sea1 = (k) => 'Recherche « ' + Plus.TREE[k][1] + ' », au bureau.';
  const arcWhy = (a) => {
    const q = a[1],
      mx = Sim.range(S.ty, 'cy')[1];
    if (q.cy > 1 && S.stage < 2) return ["Il faut d'abord l'atelier mobylette, au catalogue."];
    if (q.cy > mx)
      return [
        q.cy > 6 ? 'Trop gros ici : il lui faut une voiture.' : 'Trop gros ici : il lui faut une ' + (S.ty == 'moto' ? 'voiture' : 'moto') + '.',
      ];
    for (const [ok, k] of [
      [q.cy <= cyR(S.ty), q.cy > 4 ? 'cyl6' : q.cy > 2 ? 'cyl4' : 'cyl2'],
      [!q.dt, 'deux'],
      [q.dt != 2, 'rota'],
      [q.dt != 3, 'opos'],
      [q.dt != 4, 'bari'],
      [q.dt != 5, 'roti'],
      [q.cy < 2 || !q.cf, 'vee'],
      [q.cy < 2 || q.cf != 2, 'plat'],
      [q.cy < 2 || q.cf != 3, 'wtr'],
    ])
      if (!ok && !tec(k)) return [sea1(k), k];
    return null;
  };
  const arcSet = (d, q) => {
    Object.assign(d, q);
    if (!Sim.cals(d)[d.vq | 0]) d.vq = 0;
    {
      const q = ccR(S.ty, d);
      d.cc = clamp(d.cc, q[0], q[1]);
    }
    if (d.cy < 2 && d.cf) d.cf = 0;
    return Sim.norme(d);
  };
  /* pourquoi un réglage n'est pas encore là : on le montre quand même */
  const whyNot = (k) => {
    const ty = S.ty;
    if (!vagOk(ty, k)) return '';
    if ((k == 'n' || k == 'e') && !D0().en && D0().hy > 0 && [1, 2].includes(D0().hm))
      return (
        "Ce moteur d'appoint remplace la boîte de vitesses. Choisis « Parallèle » ou « Rechargeable » pour retrouver tes " +
        (D0().n9 || '') +
        ' rapports.'
      );
    if (D0().en || ELK.includes(k) || k == 'en') return '';
    if (
      (AUTO.includes(k) && !Sim.car(ty)) ||
      (ONLY[k] && !ONLY[k].includes(Sim.BT(ty))) ||
      (ty == 'velo' && NOVELO.includes(k)) ||
      ['p', 'cf', 'dt', 're', 'rez', 'd', 'f', 'kh', 'kp', 'kx', 'il', 'mg'].includes(k)
    )
      return '';
    if (TK[k] && !tec(TK[k])) return sea1(TK[k]);
    if (k == 'cy') return S.stage < 2 ? "Avec l'atelier mobylette, au catalogue." : sea1('cyl2');
    if (k == 'ep' && S.stage < (ty == 'velo' ? 3 : 2)) return 'Avec le prochain atelier, au catalogue.';
    if (['mi', 'ml', 'mf', 'mc'].includes(k) && S.stage < 3) return "Avec l'atelier moto : tu choisiras tes matières.";
    if (k == 'tu' && !S.own.turb) return "Il faut l'atelier de suralimentation, au catalogue.";
    if (k == 'hy' && !S.own.hyb) return sea1('hybp');
    return '';
  };
  /* vignettes : la pièce seule, tournée avec tes réglages du moment */
  const eKey = (d) =>
      [
        'vq',
        'cy',
        'cf',
        'dt',
        'ds',
        'ro',
        'al',
        'ca',
        'il',
        'n',
        'en',
        'em',
        'eb',
        'es',
        'be',
        'pe',
        'ew',
        'eo',
        'eu',
        'ey',
        'ez',
        'ea',
        'ec',
        'hy',
        'hm',
        'um',
        'ut',
        'uv',
        'uf',
        'ua',
        'uh',
        'e1',
        'e2',
        'e3',
        'e4',
        'e5',
        'e6',
        'e7',
        'p1',
        'p2',
        'p3',
        'p4',
        'p5',
        'p6',
        't1',
        't2',
        't3',
        't4',
        't5',
        't6',
        't7',
        't8',
        't9',
        'tf',
        'v1',
        'v2',
        'v3',
        'v4',
        'v5',
        'v6',
        'v7',
        'v8',
        'a1',
        'a2',
        'a3',
        'a4',
        'a5',
        'a6',
        'a7',
        'a8',
        'a9',
        'tu',
        'wq',
        'wu',
        'wo',
        'wj',
        'wv',
        'zu',
        'wn',
        'vw',
        'hr',
        'hj',
        'vj',
        'vx',
        'vy',
        'vz',
      ]
        .map((k) => d[k])
        .join('.'),
    eShot = (pt, set, key, sc) =>
      shot(
        'e' + key,
        (s, g) => {
          const e = g || World.bake(World.engine(s, World.T(), set));
          World.tint(set);
          if (pt)
            for (const q in e.parts)
              if (q != pt) {
                World.trash(e.parts[q]);
              }
          if (g) s.add(g);
          if (pt && e.parts[pt]) {
            e.parts[pt].k = 0;
            World.lay(e.parts[pt], 0);
          }
          return e;
        },
        sc,
        { k: 'eng', a: [set, World.T().toArray()] },
      );
  const PT1 = {
    e1: 'carter',
    e2: 'crank',
    e3: 'cover',
    e4: 'elec',
    e5: 'carter',
    e6: 'carter',
    e7: 'carter',
    p1: 'elec',
    p2: 'elec',
    p3: 'elec',
    p4: 'elec',
    p5: 'elec',
    p6: 'elec',
    t1: 'carter',
    t2: 'carter',
    t3: 'crank',
    t4: 'cover',
    t6: 'crank',
    t7: 'carter',
    tf: 'carter',
    v1: 'carter',
    v2: 'carter',
    v3: 'carter',
    v4: 'elec',
    v5: 'elec',
    v6: 'elec',
    v7: 'elec',
    a2: 'elec',
    a3: 'carter',
    a4: 'cover',
    a5: 'sprocket',
    a6: 'carter',
    a8: 'crank',
    a9: 'cover',
    wq: 'rad',
    wu: 'rad',
    wo: 'rad',
    wj: 'rad',
    wv: 'rad',
    zu: 'cyl',
    wn: 'cyl',
    um: 'carter',
    ut: 'carter',
    uv: 'carter',
    uf: 'elec',
    ua: 'carter',
    uh: 'cover',
    em: 'crank',
    eb: 'elec',
    es: 'elec',
    ew: 'carter',
    eo: 'cover',
    eu: 'elec',
    ey: 'elec',
    ez: 'sprocket',
    kh: 'head',
    kc: 'cyl',
    kp: 'piston',
    kk: 'crank',
    ki: 'carb',
    ke: 'exhaust',
    ko: 'plug',
    ka: 'cover',
    kg: 'sprocket',
    kl: 'carter',
    kx: 'box',
    kv: 'head',
    kb: 'turbo',
    kr: 'turbo',
    ku: 'carter',
    kt: 'piston',
    kw: 'cover',
    ks: 'exhaust',
    kq: 'carter',
  };
  let MZ = null;
  const FRK = ['fa', 'fb', 'fc'],
    fShot = (k, s) =>
      shot('fr' + (k == 'fc' || k == 'va' ? 'c' : '') + ['zm', 'fa', 'fb', 'fc', 'va'].map((q) => s[q] | 0).join(''), () => World.freinV(s, k), 0.86);
  const pick2 = (tiles, info) => `<div class="tiles mod">${tiles}</div>${info}`;
  /* échantillon : un bout de pneu, un nœud de tubes ou un morceau de tôle dans la vraie matière */
  const sShot = (k, i) =>
    shot(
      's' + k + i,
      (sc) => {
        const T = THREE,
          g = new T.Group(),
          al = i == 1,
          co = i == 2,
          M = new T.MeshStandardMaterial(
            k == 'tr'
              ? { color: 0x1b1b1c, roughness: 0.9, metalness: 0 }
              : k == 'mg'
                ? { color: PRC.mg[i], roughness: [0.9, 0.8, 0.95, 0.6, 0.45, 0.8, 0.88, 0.7, 0.95][i] ?? 0.85, metalness: 0 }
                : {
                    color: co ? 0x26292d : al ? 0xdfe3e6 : 0x8b939a,
                    roughness: co ? 0.6 : al ? 0.3 : 0.45,
                    metalness: co ? 0 : 0.7,
                    side: T.DoubleSide,
                  },
          ),
          add = (q, x, y, z, a = 0, b = 0, c = 0) => {
            const m = new T.Mesh(q, M);
            m.position.set(x, y, z);
            m.rotation.set(a, b, c);
            g.add(m);
            return m;
          };
        if (k == 'zm' || k == 'dv') {
          const cy = (r, h, m, x, y, z, a = Math.PI / 2, r2 = r) => {
              const q = new T.Mesh(new T.CylinderGeometry(r, r2, h, 40), new T.MeshStandardMaterial(m));
              q.position.set(x, y, z);
              q.rotation.x = a;
              g.add(q);
              return q;
            },
            st = { color: 0xb9bfc4, roughness: 0.32, metalness: 0.8 },
            dk = { color: 0x2a2d31, roughness: 0.55, metalness: 0.3 };
          if (k == 'zm') {
            const m = i == 2 ? { color: 0x2b2e33, roughness: 0.75, metalness: 0.1 } : st;
            cy(1, 0.12, m, 0, 0, 0);
            if (i == 1) {
              cy(1, 0.12, st, 0, 0, -0.42);
              for (let j = 0; j < 20; j++) {
                const a = (j / 20) * 6.283,
                  b = new T.Mesh(new T.BoxGeometry(0.34, 0.05, 0.3), new T.MeshStandardMaterial(dk));
                b.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, -0.21);
                b.rotation.z = a;
                g.add(b);
              }
            }
            if (i)
              for (let j = 0; j < 12; j++)
                for (const R of [0.62, 0.82]) {
                  const a = (j / 12) * 6.283 + R * 2;
                  cy(0.05, 0.14, dk, Math.cos(a) * R, Math.sin(a) * R, 0.01);
                }
            cy(0.4, 0.3, dk, 0, 0, 0.1);
            for (let j = 0; j < 5; j++) cy(0.05, 0.1, st, Math.cos(j * 1.257) * 0.25, Math.sin(j * 1.257) * 0.25, 0.28);
            const b = new T.Mesh(
              new T.BoxGeometry(0.4, 0.75, 0.5),
              new T.MeshStandardMaterial({ color: i == 2 ? 0xe3b01f : 0xc2321f, roughness: 0.5 }),
            );
            b.position.set(-0.82, 0.3, -0.05);
            b.rotation.z = 0.35;
            g.add(b);
            g.rotation.y = 0.55;
          } else {
            const co = [0x5a5f64, 0xc79a35, 0x2f6fb0][i],
              bq = { color: co, roughness: 0.45, metalness: 0.5 },
              b = new T.Mesh(new T.SphereGeometry(0.72, 30, 20), new T.MeshStandardMaterial(bq));
            b.scale.set(1, 1, 0.8);
            g.add(b);
            for (const z of [-1, 1]) {
              const q = cy(0.16, 1, st, z * 1.05, 0, 0);
              q.rotation.set(0, 0, Math.PI / 2);
              const f = cy(0.3, 0.16, dk, z * 0.72, 0, 0);
              f.rotation.set(0, 0, Math.PI / 2);
            }
            cy(0.2, 0.7, st, 0, 0, 0.85);
            cy(0.34, 0.14, dk, 0, 0, 0.62);
            if (i == 1)
              for (let j = 0; j < 5; j++) {
                const q = cy(0.44, 0.05, st, 0.3 + j * 0.09, 0, 0);
                q.scale.set(1.5, 1, 1.5);
                q.rotation.set(0, 0, Math.PI / 2);
              }
            if (i == 2) {
              const e = new T.Mesh(new T.BoxGeometry(0.5, 0.28, 0.4), new T.MeshStandardMaterial(dk));
              e.position.set(0, 0.72, 0);
              g.add(e);
              const c = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 8, 24, 3.1), new T.MeshStandardMaterial({ color: 0xe3a01f }));
              c.position.set(0.5, 0.82, 0);
              g.add(c);
            }
            g.rotation.set(0.35, 0.5, 0);
          }
          return g;
        }
        if (k == 'mg' || k == 'tr') {
          const tr = k == 'tr' ? i : 1,
            hb = tr == 2 ? 0.2 : 0.07;
          add(new T.TorusGeometry(1, 0.34, 18, 60), 0, 0, 0);
          const n = k == 'tr' ? [0, 40, 17][i] : ([30, 24, 38, 44, 0, 34, 32, 26, 20][i] ?? 30);
          for (let j = 0; j < n; j++)
            for (const s of [-1, 0, 1]) {
              const a = ((j + (s ? 0.5 : 0)) / n) * Math.PI * 2,
                R = s ? 1.29 : 1.35;
              add(new T.BoxGeometry(hb, 4.6 / n, tr == 2 ? 0.2 : 0.16), Math.cos(a) * R, Math.sin(a) * R, s * 0.19, 0, 0, a);
            }
          const r = new T.Mesh(
            new T.TorusGeometry(0.68, 0.06, 10, 50),
            new T.MeshStandardMaterial({ color: 0xc9ced2, roughness: 0.3, metalness: 0.8 }),
          );
          g.add(r);
          if (i && k == 'mg')
            for (const z of [-1, 1]) {
              const l = new T.Mesh(
                new T.TorusGeometry(0.98, 0.022, 8, 60),
                new T.MeshStandardMaterial({
                  color: [0, 0xe3b01f, 0xece7da, 0x3fa35a, 0xc92a1c, 0xb9bfc4, 0xe0a52c, 0x7a5bd0, 0x2f7fd0][i] ?? 0xece7da,
                  roughness: 0.8,
                }),
              );
              l.position.z = z * 0.335;
              g.add(l);
            }
          if (k == 'mg' && i > 4) {
            const q = (R, t, c, o = {}) => {
              const m = new T.Mesh(
                new T.TorusGeometry(R, t, 10, 60, o.a || 6.2832),
                new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.5, metalness: o.m || 0 }),
              );
              m.position.z = o.z || 0;
              m.rotation.z = o.t || 0;
              g.add(m);
            };
            if (i < 7)
              for (const z of [-0.13, -0.045, 0.045, 0.13])
                q(1.352, 0.026, i == 5 ? 0xc3cad0 : 0xe0a52c, { z, a: 1.25, t: 0.35, r: 0.3, m: i == 5 ? 0.85 : 0.1 });
            if (i == 7) for (const z of [-0.24, 0.24]) q(1.2, 0.09, 0x5b4a86, { z, r: 0.6 });
            if (i == 8) for (const z of [-0.3, 0.3]) q(0.88, 0.12, 0x24272b, { z, r: 0.8 });
          }
          g.rotation.y = 0.35;
        } else if (k == 'mf') {
          const t = (r, l) => new T.CylinderGeometry(r, r, l, 28, 1, true);
          add(t(0.3, 1.8), 0, 0, 0);
          add(t(0.2, 1.7), 0.85, 0.32, 0, 0, 0, Math.PI / 2 - 0.3);
          add(t(0.2, 1.7), 0.8, -0.42, 0, 0, 0, Math.PI / 2 + 0.45);
          for (const [y, a] of [
            [0.12, -0.3],
            [-0.2, 0.45],
          ])
            add(new T.TorusGeometry(0.215, co ? 0.05 : 0.035, 8, 26), 0.3, y, 0, 0, Math.PI / 2, 0);
          for (const y of [0.9, -0.9]) add(new T.TorusGeometry(0.3, 0.045, 8, 30), 0, y, 0, Math.PI / 2);
        } else {
          const q = new T.PlaneGeometry(2.2, 1.5, 30, 20),
            p = q.attributes.position;
          for (let j = 0; j < p.count; j++) {
            const x = p.getX(j),
              y = p.getY(j);
            p.setZ(j, 0.45 * Math.cos(x * 1.1) + 0.12 * Math.cos(y * 2));
          }
          q.computeVertexNormals();
          add(q, 0, 0, 0, -0.9);
        }
        if (co && k != 'mg' && k != 'tr') {
          const c = document.createElement('canvas');
          c.width = c.height = 64;
          const x = c.getContext('2d');
          for (let a = 0; a < 8; a++)
            for (let b = 0; b < 8; b++) {
              x.fillStyle = (a + b) % 4 < 2 ? '#33383d' : '#0b0c0e';
              x.fillRect(a * 8, b * 8, 8, 8);
            }
          const t = new T.CanvasTexture(c);
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.repeat.set(5, 4);
          M.map = t;
          M.color.set(0xffffff);
        }
        return g;
      },
      k == 'mg' || k == 'tr' ? 0.72 : k == 'zm' ? 0.8 : k == 'dv' ? 0.7 : 0.8,
    );
  /* caractéristiques vraies : [résistance MPa, allongement avant la casse %, chaleur °C, masse volumique] ; gomme : [au sec, sous la pluie, durée, dureté] */
  const MCA = {
    mi: [
      [220, 3, 195, 2.7],
      [380, 11, 182, 2.75],
      [300, 1, 201, 7.2],
      [185, 1, 221, 2.65],
      [900, 14, 214, 7.8],
      [240, 6, 185, 1.8],
    ],
    ml: [
      [650, 18, 540, 7.8],
      [400, 30, 480, 7.8],
      [1150, 4, 420, 7.8],
      [480, 3, 580, 7.2],
      [960, 15, 600, 7.8],
      [950, 12, 430, 4.5],
    ],
    mb: [
      [250, 1, 520, 7.2],
      [240, 4, 260, 2.7],
      [230, 6, 205, 1.8],
    ],
    mf: [[460, 22, 520, 7.8], [310, 12, 210, 2.7], null],
    mc: [[300, 35, 520, 7.8], [220, 20, 200, 2.7], null],
    bi: [
      [700, 16, 520, 7.8],
      [480, 10, 230, 2.8],
      [950, 12, 430, 4.5],
    ],
    mg: [
      [6, 6, 6, 62],
      [8, 6.5, 3, 50],
      [4.5, 4, 9, 74],
      [6.5, 9, 7, 58],
      [9.5, 3.5, 2, 52],
    ],
  };
  const MCN = { mi: 'Piston', ml: 'Vilebrequin', mb: 'Bloc', mf: 'Châssis', mc: 'Carrosserie', bi: 'Bielles', mg: 'Pneus' },
    MCH = { mi: 'Serre vers', x: 'Ramollit vers' },
    mnom = (k, i) => (Sim.MOD[k] ? Sim.MOD[k][i][0] : cap9(SET[k].u(i))),
    cap9 = (t) => t.replace(/^./, (c) => c.toUpperCase());
  /* choix qui ne sont pas des quantités : une carte par option */
  /* ---------- une pièce de carrosserie à la fois ---------- */
  const piNom = (ty, k, v) => {
      v |= 0;
      const m = Sim.sansM(k);
      return !v
        ? k == 'pm'
          ? "Moteur à l'air"
          : m
            ? "D'origine"
            : 'Comme le modèle'
        : !m && v < 6
          ? Sim.MOD.bs[v - 1][0]
          : Sim.dessins(ty, k)[v - (m ? 1 : 6)]?.[0] || '';
    },
    DKY = (ty, k, i) => Sim.famK(ty, k) + k + i,
    neuf = (k, i) => (Sim.sansM(k) ? i > 0 : i > 5),
    piOk = (ty, k, i) =>
      !i ||
      (neuf(k, i)
        ? !!S.libre ||
          /* cinq branches et fil existaient avant le studio */ (k == 'd6' && i < 3) ||
          (Sim.fam9(ty) == 'v' && (k == 'pa' || k == 'pb') && (i == 6 || i == 11)) ||
          !!S.dz?.[DKY(ty, k, i)]
        : mOk('bs', i - 1));
  /* une vignette serrée sur la pièce, prise du bon côté */
  const VIS = {
      pt: [0.95, 1.55, 1.45, 1],
      pr: [0.2, 1.45, 1.6, 1],
      ps: [-0.65, 1.55, 1.65, -1],
      pf: [-0.5, 1.05, 1.45, 1],
      pq: [-1.4, 1.4, 1.9, -1],
      pa: [1.3, 0.75, 2, 1],
      pb: [-1.15, 0.75, 2, -1],
      pm: [0.05, 0.8, 2.05, 1],
      ws: [0.95, 1.35, 1.7, 1],
      gf: [0.6, 1.8, 1.15, 1],
      oe: [0.8, 0.7, 0.9, 1],
      of: [0.8, 0.7, 0.9, 1],
    },
    vise = (g, ty, k) => {
      const b = new THREE.Box3().setFromObject(g),
        L = b.max.x - b.min.x,
        h = b.max.y - b.min.y,
        w = g.wheels || [],
        p = V(0, 0, 0),
        E = g.cache || g.eng;
      if (k == 'jr' || k == 'tp') {
        const P = w.map((o) => o.getWorldPosition(V(0, 0, 0))).sort((a, c) => c.x - a.x || c.z - a.z)[0];
        return P ? [P.x, P.y * (k == 'tp' ? 0.7 : 1), P.y * (k == 'tp' ? 1.5 : 2), 1, P.z] : [1.1, 0.5, 1.1, 1];
      }
      if (Sim.fam9(ty) == 'd') {
        if (k == 'pm' && E) {
          new THREE.Box3().setFromObject(E).getCenter(p);
          return [p.x, p.y, 2.05, 1];
        }
        return VIS[k];
      }
      if (k == 'pm' && E) {
        const q = new THREE.Box3().setFromObject(E);
        q.getCenter(p);
        return [p.x, p.y, L * 0.5, ty == 'quad' ? 1 : -1];
      }
      const X = w.map((o) => o.getWorldPosition(V(0, 0, 0))).sort((a, c) => a.x - c.x);
      if (k == 'oe') return [b.max.x - L * 0.07, b.min.y + h * 0.42, L * 0.3, 1];
      if (k == 'of') return [b.min.x + L * 0.07, b.min.y + h * 0.42, L * 0.3, -1];
      if (k == 'd1') return [b.max.x - L * 0.17, b.min.y + h * 0.5, L * 0.38, 1];
      if (k == 'd2') return [b.max.x - L * 0.08, b.min.y + h * 0.3, L * 0.36, 1];
      if (k == 'd3') return [b.min.x + L * 0.66, b.min.y + h * 0.62, L * 0.26, 1, b.max.z * 0.9];
      if (k == 'd5') return [(b.min.x + b.max.x) / 2, b.min.y + h * 0.85, L * 0.46, 1];
      if (k == 'd6' && X.length) return [X[X.length - 1].x, X[X.length - 1].y, X[X.length - 1].y * 1.9, 1, b.max.z * 0.9];
      if (k == 'n1') return { tond: [0.06, 1.04, 0.75, 1], trac: [-0.18, 1.45, 1, 1], bug: [0.3, 0.72, 0.9, 1], mono: [0.14, 0.68, 0.75, 1] }[ty];
      if (k == 'n2') return [b.max.x - 0.05, { tond: 0.5, trac: 0.9, quad: 0.66 }[ty] || 0.6, { trac: 1.1 }[ty] || 0.75, 1];
      if (k == 'n3')
        return [(b.min.x + b.max.x) / 2 + { trac: 0.6, tond: 0.4 }[ty] || 0.1, { trac: 1.05, bug: 0.5, mono: 0.4 }[ty] || 0.7, L * 0.42, 1];
      if (k == 'n4') return [b.min.x + L * 0.38, b.min.y + h * 0.7, L * 0.62, 1];
      if (k == 'n5') return [-0.2, 0.75, 1.3, 1];
      if (k == 'n6') return [b.max.x - 0.4, 0.3, 1.3, 1];
      if (k == 'd7' || k == 'ps') return [b.min.x + L * 0.42, b.min.y + h * 0.6, L * 0.4, 1];
      if (k == 'pt') return [b.max.x - L * 0.13, b.min.y + h * 0.38, L * 0.42, 1];
      if (k == 'pq') return [b.min.x + L * 0.13, b.min.y + h * 0.45, L * 0.42, -1];
      if (k == 'ws') return [b.min.x + L * 0.14, b.min.y + h * 0.7, L * 0.46, -1];
      if (k == 'pa' && X.length) return [X[X.length - 1].x, X[X.length - 1].y + h * 0.08, L * 0.38, 1];
      if (k == 'pb' && X.length) return [X[0].x, X[0].y + h * 0.08, L * 0.38, -1];
      return [(b.min.x + b.max.x) / 2, b.min.y + h * 0.36, L * 0.5, 1];
    };
  const pShot = (ty, set, k, col) =>
    shot(
      'v' + k + '.' + ty + col + JSON.stringify(set),
      (s, g) => {
        World.paintVehicle(col, 0, undefined, set?.fi);
        if (g) World.tint(set);
        const v = g || World.vehicle(s, ty, set);
        v.scale.setScalar(1);
        v.updateMatrixWorld(true);
        v.userData.vise = vise(v, ty, k);
        return v;
      },
      0.8,
      [ty, set],
    );
  const effUI = (m, c, a, h, b, g) =>
    `<div class="tai">${[
      ['Poids', m, -1, (v) => (v > 0 ? '+' : '−') + num(Math.abs(v), 1) + ' kg'],
      ['Vent', (c - 1) * 100, -1],
      ['Attrait', a * 100, 1, (v) => '+' + num(v, 1)],
      ...(g ? [['Appui', g * 100, 1]] : []),
      ...(h != null && !(g && h == 1) ? [['Fraîcheur', (h - 1) * 100, 1], ...(b != null ? [['Propreté', (1 - b) * 100, 1]] : [])] : []),
    ]
      .map(([t, v, g, f]) => {
        const z = Math.abs(v) < 0.05;
        return `<span${z ? '' : v * g < 0 ? ' class="moins"' : ' class="plus9"'}>${t}<b>${z ? '=' : f ? f(v) : (v > 0 ? '+' : '−') + num(Math.abs(v), 1) + ' %'}</b></span>`;
      })
      .join('')}</div>`;
  const desEff = (ty, k, i) => {
    const q = Sim.dessins(ty, k)[i - (Sim.sansM(k) ? 1 : 6)];
    return q ? effUI(q[2] * Sim.TYPES[ty].m, q[3], q[4], q[5], q[7] && q[5] == 1 ? null : q[6], q[7]) : '';
  };
  const PIT = {
    pt: 'La tête suit le modèle choisi.',
    pr: 'Le réservoir suit le modèle choisi.',
    ps: 'La selle suit le modèle choisi.',
    pf: 'Les flancs suivent le modèle choisi.',
    pq: "L'arrière suit le modèle choisi.",
    pa: "L'avant suit le modèle choisi.",
    pb: "L'arrière suit le modèle choisi.",
    pm: 'Le moteur se voit, et il respire.',
    d1: 'Le capot tel que le modèle le dessine.',
    d2: "Les pare-chocs du modèle, ou aucun s'il n'en a pas.",
    d3: 'Les rétroviseurs du modèle.',
    d4: 'Du verre clair.',
    d5: 'De la tôle peinte, sans rien dessus.',
    d6: 'Les roues du modèle.',
    d7: 'Le siège du modèle.',
    n1: 'Le volant du modèle.',
    n2: 'La calandre du modèle.',
    n3: 'La décoration du modèle.',
    n4: "Rien de plus que ce que l'équipement prévoit.",
    n5: 'Un arceau chromé derrière la tête.',
    n6: "L'avant tel que l'équipement le prévoit.",
  };
  function desUI(k) {
    const ty = S.ty,
      d = D0(),
      cur1 = d[k] | 0,
      z = MZ?.k == k ? MZ.i : cur1,
      N = Sim.pieN(ty, k),
      col = S.frame?.col ?? COLS[0],
      L = [...Array(N + 1).keys()].filter((i) => !i || ((neuf(k, i) || Sim.vieux(ty, k)) && (i == cur1 || !Sim.mort(ty, k, i, d)))),
      ok = piOk(ty, k, z),
      nf = neuf(k, z),
      q = nf && Sim.dessins(ty, k)[z - (Sim.sansM(k) ? 1 : 6)],
      st = findB('des')[0];
    return pick2(
      L.map((i) => {
        const y = piOk(ty, k, i);
        return `<button data-a="des:${k}:${i}" aria-pressed="${i == cur1}" class="${y ? '' : 'ver'} ${MZ && i == z && i != cur1 ? 'vu' : ''}"><img src="${pShot(ty, Sim.norme(Sim.full(ty, { ...d, [k]: i })), k, col)}" alt=""><b>${piNom(ty, k, i)}</b>${y ? '' : '<span>' + (neuf(k, i) ? (S.dp?.k == DKY(ty, k, i) ? 'au studio' : 'à dessiner') : 'à découvrir') + '</span>'}</button>`;
      }).join(''),
      `<p class="s c">${q ? q[1] : z ? Sim.MOD.bs[z - 1][1] : PIT[k] && Sim.sansM(k) ? PIT[k] : 'Cette pièce suit le modèle choisi dans « Carrosserie ».'}</p>${nf ? desEff(ty, k, z) : ''}${ok ? '' : !nf ? btn('gores:' + Sim.MOD.bs[z - 1][4], 'Voir cette recherche', { c: 'wide' }) : st ? btn(`desgo:${k}:${z}`, S.dp?.k == DKY(ty, k, z) ? 'Voir le modèle en argile' : 'Le faire dessiner au studio', { go: 1, c: 'wide' }) : `<p class="s c">Il faut un studio de design, à construire sur ton terrain.</p>` + btn('go:terrain', 'Aller au terrain', { c: 'wide' })}`,
    );
  }
  /* le studio : un dessin à la fois, d'autant plus vite qu'il y a de monde */
  const dzC = (f, k, i) => Math.round(((f == 'v' && k != 'pm' ? 2600 : 900) * (k == 'pm' ? 1.7 : 1) * (1 + 0.16 * i)) / 50) * 50,
    dzT = (k, i) => 60 + 12 * i + (k == 'pm' ? 40 : 0),
    desV = () => {
      const b = findB('des')[0];
      return b ? OPT(b).n && 0.55 + 0.45 * OPT(b).n : 0;
    };
  function desTick(dt) {
    const p = S.dp;
    if (!p) return;
    const b = findB('des')[0];
    if (!b) return;
    p.w += (S.libre && S.ins !== 0 ? 1e6 : dt) * desV();
    if (p.w >= p.t) {
      S.dp = null;
      (S.dz ??= {})[p.k] = 1;
      S.st.dz = (S.st.dz || 0) + 1;
      know(4);
      Snd.fx('done');
      say('Le studio a fini : ' + p.n + '. ' + (p.f == 'v' ? 'Tes quatre-roues' : 'Tes deux-roues') + ' peuvent la porter.', 0, 7000);
      save();
      if (tab == 'salle' || tab == 'vehicule') draw();
      return;
    }
    const e = $('dpb');
    if (e) {
      e.style.width = (p.w / p.t) * 100 + '%';
      const t = $('dpt');
      if (t) t.textContent = desV() ? 'encore ' + Math.ceil((p.t - p.w) / desV()) + ' s' : 'personne au travail';
    }
  }
  const stuD = () => {
    const f = SG.dfam ?? Sim.fam9(S.ty),
      T0 = Sim.fam9(S.ty) == f ? S.ty : f == 'v' ? 'auto' : 'moto',
      K =
        f == 'v'
          ? ['pt', 'd1', 'd2', 'pf', 'd5', 'pq', 'pa', 'pb', 'd6', 'd4', 'd3', 'd7', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6']
          : ['pt', 'pr', 'ps', 'pf', 'pq', 'pa', 'pb', 'pm'],
      k = K.includes(SG.dk) ? SG.dk : K[0],
      ty = [T0, ...(f == 'v' ? ['auto', 'bug', 'trac', 'mono'] : ['moto'])].find((t) => Sim.dessins(t, k).length),
      L = Sim.dessins(ty, k),
      o = Sim.sansM(k) ? 1 : 6,
      i = clamp(SG.di ?? 0, 0, L.length - 1);
    return { f, K, k, ty, L, o, i, key: DKY(ty, k, i + o) };
  };
  function stuUI(b) {
    const o = OPT(b),
      D = stuD(),
      p = S.dp,
      q = D.L[D.i],
      got = !!S.libre || !!S.dz?.[D.key],
      c = dzC(D.f, D.k, D.i),
      col = S.frame?.col ?? COLS[0],
      base = Sim.full(D.ty, D.ty == S.ty ? D0() : {}),
      nb = Object.keys(S.dz || {}).length,
      tot = Object.values(Sim.DES.d).reduce((a, l) => a + l.length, 0) + Object.values(Sim.DES.v).reduce((a, l) => a + l.length, 0);
    return (
      stepr('ides', o.n, o.n > 1 ? 'dessinateurs, 75 € par minute chacun' : 'dessinateur, 75 € par minute') +
      (p
        ? `<p class="c"><b>${p.n}</b>, <span id="dpt">encore ${desV() ? Math.ceil((p.t - p.w) / desV()) : '?'} s</span></p><div class="pb"><div id="dpb" style="width:${(p.w / p.t) * 100}%"></div></div>`
        : `<p class="s c">${S.libre ? 'Partie libre : tous les dessins sont ouverts.' : nb + (nb > 1 ? ' dessins sur ' : ' dessin sur ') + tot + '. Choisis le prochain.'}</p>`) +
      `<div class="pars">${[
        ['d', 'Deux-roues'],
        ['v', 'Quatre-roues'],
      ]
        .map(([a, t]) => `<button data-a="dfam:${a}" aria-pressed="${a == D.f}">${t}</button>`)
        .join(
          '',
        )}</div><div class="pars">${D.K.map((a) => `<button data-a="dsk:${a}" aria-pressed="${a == D.k}">${(D.f == 'v' ? Sim.PIEV : Sim.PIE)[a]}</button>`).join('')}</div>` +
      pick2(
        D.L.map((l, j) => {
          const y = DKY(D.ty, D.k, j + D.o),
            g = S.libre || S.dz?.[y];
          return `<button data-a="dsi:${j}" aria-pressed="${!!g && j == D.i}" class="${g ? '' : j == D.i ? 'ver vu' : 'ver'}"><img src="${pShot(D.ty, Sim.norme({ ...base, [D.k]: j + D.o }), D.k, col)}" alt=""><b>${l[0]}</b><span>${g ? 'dessiné' : p?.k == y ? 'en cours' : eur(dzC(D.f, D.k, j))}</span></button>`;
        }).join(''),
        `<p class="s c">${q[1]}</p>${desEff(D.ty, D.k, D.i + D.o)}${got ? btn('dset', 'Le monter', { go: 1, c: 'wide', off: D.ty != S.ty }) : p ? '' : btn('dsgo', `Le dessiner<i>${eur(c)}, ${Math.ceil(dzT(D.k, D.i) / (desV() || 1))} s</i>`, { go: 1, c: 'wide', off: S.money < c || !o.n })}`,
      )
    );
  }
  const CHD = {
    ws: Sim.VOI.map((q) => q[1]),
    mb: [
      'Lourde et chaude, mais le piston y dure longtemps.',
      'Léger, il refroidit bien. Le piston y dure normalement.',
      "Le plus léger. Il refroidit bien, et le piston s'use nettement plus vite.",
    ],
    mf: [
      'Solide et lourd. Il pardonne presque tout.',
      'Bien plus léger, mais il fatigue vite sur les bosses.',
      'Le plus léger. Sa solidité dépend entièrement de sa résine.',
    ],
    mc: [
      'Lourde et robuste.',
      'Bien plus léger, moins endurant.',
      'Très léger. Sa solidité dépend de sa propre résine, réglée à part de celle du châssis.',
    ],
    bi: [
      'Lourdes, elles tiennent bien à bas régime.',
      'Légères, pour monter en régime. Elles fatiguent un peu plus vite.',
      'Très légères et endurantes, même à haut régime. Très chères.',
    ],
    zm: [
      'Mordent tout de suite, mais chauffent dans les descentes.',
      'Restent frais longtemps. Plus lourds.',
      'Presque nuls à froid, infatigables une fois chauds.',
      "Ils mordent dès le premier virage et tiennent sept cents degrés. Légers. Le prix d'une petite voiture.",
      'Ceux des monoplaces. À froid, ils ne freinent pas. À quatre cents degrés, rien ne freine plus fort.',
    ],
    ds: [
      'Coupleuse en bas, légère, solide. Vite essoufflée.',
      'Un bon milieu, sans caprice.',
      'De la puissance en haut, un creux en bas.',
      'Le maximum en haut. Creuse en bas, et la chaîne fatigue.',
    ],
    ca: [
      'Équilibrée en tout.',
      'Beaucoup de couple, sobre et lourd. Ne monte pas dans les tours.',
      'Froid et puissant, il supporte la compression. Il boit beaucoup.',
      'Bon marché et doux. Un peu moins de force, un réservoir en plus.',
      'Propre et sans cliquetis. Mou, avec un gros réservoir.',
    ],
    ro: ['Léger et simple. Il dépend du vent de la route.', 'Température tenue en côte. Lourd, et long à chauffer.'],
    al: ['Simple et léger. Grognon les matins froids.', 'Sobre, démarre à froid. Plus lourde et plus chère.'],
    tr: [
      'La meilleure accroche au sec. Dangereuse sous la pluie.',
      'Correcte partout, par tous les temps.',
      'Pour la boue et la neige. Bruyante et molle sur le sec.',
    ],
    cb: ["Rigide, il file mieux dans l'air.", 'Léger, mais la caisse plie davantage.'],
    dv: [
      'La roue qui glisse prend toute la force.',
      'Il garde de la force sur les deux roues. Un peu plus lourd.',
      'Il répartit tout seul, selon la route. Lourd et cher.',
    ],
    tw: ['Légère et sobre.', "Passe dans l'herbe et la boue. Lourde et gourmande."],
    mt: [
      'À facettes, vite faite. Prend plus le vent.',
      'Formée à la main, assez lisse.',
      'Lisse et régulière, idéale en série. Ses moules coûtent cher.',
    ],
    ph: ['', '', ''],
    ar: ['La silhouette que tu dessines.', 'Pour livrer de lourdes charges.'],
    df: ['', '', ''],
  };
  const CHP = { mb: 'carter', bi: 'piston', ds: 'head', ca: 'carb', ro: 'rad', al: 'carb' };
  /* fiche de la matière : poids et prix se savent, le reste se mesure à la presse */
  const mBar = (n, v, t, q) =>
      `<div class="dl ${q || ''}"><span>${n}</span><i><u style="width:${Math.max(3, Math.min(100, v * 100))}%"></u></i><b>${t}</b></div>`,
    mVal = (k, i) => S.matT?.[k + i],
    mUse = (k) => MCA[k] && D0()[k] != null && okKey(S.ty, k);
  const matFi = (k, i, t = '') => {
    const C = MCA[k]?.[i];
    if (!C) return '';
    const m = mVal(k, i),
      q = '<em class="nt">à tester</em>',
      B = (n, v, tx) => (m ? mBar(n, v, tx) : `<div class="dl"><span>${n}</span><i></i><b>${q}</b></div>`),
      g = k == 'mg',
      no = ['', 'Très faible', 'Faible', 'Faible', 'Moyenne', 'Moyenne', 'Correcte', 'Bonne', 'Bonne', 'Très bonne', 'Excellente'],
      p = Math.round(((SET[k].cost || 0) + (Sim.MOD[k]?.[i][5] || 0)) * CM[S.ty]);
    return `<div class="fiche solo dia mfi">${t ? `<h3>${t}</h3>` : ''}${g ? B('Au sec', m?.[0] / 10, no[Math.round(m?.[0])]) + B('Sous la pluie', m?.[1] / 10, no[Math.round(m?.[1])]) + B('Durée', m?.[2] / 10, no[Math.round(m?.[2])]) + B('Dureté', (m?.[3] - 35) / 50, Math.round(m?.[3]) + ' Shore') : mBar('Poids', C[3] / 8, C[3] < 2.2 ? 'très léger' : C[3] < 3 ? 'léger' : C[3] < 5 ? 'moyen' : 'lourd') + B('Résistance', m?.[0] / 1200, Math.round(m?.[0]) + ' MPa') + B('Souplesse', Math.sqrt((m?.[1] || 0) / 35), m?.[1] < 3 ? 'casse net' : 'plie de ' + Math.round(m?.[1]) + ' %') + B(MCH[k] || MCH.x, (m?.[2] - (k == 'mi' ? 150 : 100)) / (k == 'mi' ? 80 : 550), Math.round(m?.[2]) + ' °C')}${t ? '' : `<p class="s">${mOk9(k, i) ? 'Pose : ' + eur(p) + '.' : ''}</p>`}</div>`;
  };
  const mOk9 = (k, i) => (Sim.MOD[k] ? mOk(k, i) : i <= rg(S.ty, k)[1]),
    mTest = (k, i) =>
      !MCA[k]?.[i] || mVal(k, i)
        ? ''
        : S.own.metal
          ? mOk9(k, i)
            ? btn('mtest:' + k + ':' + i, `Tester au labo<i>${eur(LABS.metal[1] * CM[S.ty])}</i>`, {
                off: !S.eng || !!S.eng.todo.length || !!S.lab || !!S.prest || S.money < LABS.metal[1] * CM[S.ty],
                c: 'wide',
              })
            : ''
          : S.stage > 2
            ? '<p class="s c">Le laboratoire des matières, au catalogue, mesure les vraies valeurs.</p>'
            : '';
  function matUI(k) {
    const d = D0(),
      L = Sim.MOD[k],
      old = Sim.matOld(d, k, S.ty),
      cur1 = d[k] | 0,
      z = MZ?.k == k ? MZ.i : cur1,
      m = L[z];
    return pick2(
      L.map((q, i) => {
        const ok = mOk(k, i),
          set = Sim.norme(Sim.matiere(Sim.full(S.ty, { ...d }), k, i, S.ty));
        return `<button data-a="mod:${k}:${i}" aria-pressed="${i == cur1 && !old}" class="${ok ? '' : 'ver'} ${MZ && i == z && i != cur1 ? 'vu' : ''}"><img src="${k == 'mg' ? sShot(k, i) : eShot(k == 'mi' ? 'piston' : 'crank', set, k + i + eKey(d), k == 'mi' ? 1.3 : 0.84)}" alt=""><b>${q[0]}</b>${mVal(k, i) ? '<span class="tst">testé</span>' : ok ? '' : `<span>${q[4] ? 'à découvrir' : q[2] + ' de savoir'}</span>`}</button>`;
      }).join(''),
      old && z == cur1
        ? '<p class="s c">Ton ancien mélange est toujours dans ce véhicule. Choisis une matière pour le remplacer.</p>'
        : `<p class="s c">${m[1]}</p>${mOk(k, z) ? '' : m[4] ? btn('gores:' + m[4], 'Voir cette recherche', { c: 'wide' }) : btn('mget:' + k + ':' + z, S.sv < m[2] ? `Il manque ${num(m[2] - S.sv, 0)} de savoir` : `Mettre au point<i>${m[2]} de savoir</i>`, { go: 1, off: S.sv < m[2], c: 'wide' })}${matFi(k, z)}${mTest(k, z)}`,
    );
  }
  const voiEff = (z) => {
    const q = Sim.VOI[z];
    return `<div class="tai">${[
      ['Appui', q[2], 1],
      ['Traînée', q[3], -1],
      ['Poids', q[4], -1],
      ['Attrait', 1 + q[5] * 10, 1],
      ['Caisse', 2 - q[6], 1],
    ]
      .map(([t, v, g]) => {
        const p = Math.round((v - 1) * 100);
        return `<span${p * g < 0 ? ' class="moins"' : p ? ' class="plus9"' : ''}>${t}<b>${p ? (p > 0 ? '+' : '−') + Math.abs(p) + ' %' : '='}</b></span>`;
      })
      .join('')}</div>`;
  };
  function choUI(k) {
    const d = D0(),
      [a, b] = Sim.range(S.ty, k),
      hi = rg(S.ty, k)[1],
      cur1 = d[k] | 0,
      z = MZ?.k == k ? MZ.i : cur1,
      n = [...Array(b - a + 1)].map((_, i) => a + i),
      T9 = [TK[k], ...(CAPS[k] || []).filter((x) => typeof x == 'string')],
      lk = (i) =>
        i > hi
          ? (CAPS[k]?.filter((x) => typeof x == 'string')[
              i - 1 - (typeof CAPS[k][1] == 'number' && CAPS[k][1] > 1 ? CAPS[k][1] - 1 : 0) - (CAPS[k][1] >= 1 ? 1 : 0)
            ] ?? CAPS[k]?.[0])
          : null;
    return pick2(
      n
        .map((i) => {
          const set = Sim.norme(Sim.full(S.ty, { ...d, [k]: i })),
            no = i > hi;
          return `<button data-a="cho:${k}:${i}" aria-pressed="${i == cur1}" class="${no ? 'ver' : ''} ${MZ && i == z && i != cur1 ? 'vu' : ''}"><img src="${k == 'zm' ? fShot(k, set) : ['mf', 'mc', 'tr', 'dv'].includes(k) ? sShot(k, i) : k == 'ws' ? pShot(S.ty, set, 'ws', S.frame?.col ?? COLS[0]) : CHP[k] ? eShot(k == 'ro' ? '' : CHP[k], set, k + i + eKey(d) + '.' + (d.mb | 0) + (d.bi | 0), k == 'bi' ? 1.3 : 0.84) : vShot(S.ty, set, S.frame?.col ?? COLS[0])}" alt=""><b>${cap9(SET[k].u(i))}</b>${mVal(k, i) ? '<span class="tst">testé</span>' : no ? '<span>à découvrir</span>' : ''}</button>`;
        })
        .join(''),
      `${CHD[k][z] ? `<p class="s c">${CHD[k][z]}</p>` : ''}${k == 'ws' ? voiEff(z) : ''}${lk(z) && Plus.TREE[lk(z)] ? btn('gores:' + lk(z), 'Voir cette recherche', { c: 'wide' }) : ''}${(k == 'mf' || k == 'mc') && z == 2 && cur1 == 2 ? btn('par:' + (k == 'mf' ? 're' : 'rez'), `Régler la résine<i>${Math.round(d[k == 'mf' ? 're' : 'rez'])} %</i>`, { c: 'wide' }) : ''}${matFi(k, z)}${mTest(k, z)}`,
    );
  }
  /* les aides se cumulent : chaque tuile s'allume et s'éteint toute seule */
  function aidUI() {
    const d = D0(),
      L = Sim.MOD.va,
      now = Sim.VAB[d.va | 0],
      z = MZ?.k == 'va' ? MZ.i : 0,
      on = [1, 2, 3].filter((j) => now & Sim.VAB[j]),
      pr = (j) => Math.round(L[j][5] * CM[S.ty]),
      sup = on.length > 1 ? Math.round(L[d.va][5] * CM[S.ty]) - on.reduce((a, j) => a + pr(j), 0) : 0;
    return pick2(
      [1, 2, 3]
        .map((j) => {
          const ok = mOk('va', j),
            b = Sim.VAB[j];
          return `<button data-a="aide:${j}" aria-pressed="${!!(now & b)}" class="${ok ? '' : 'ver'} ${z == j ? 'vu' : ''}"><img src="${fShot('va', { ...d, va: Sim.VAI.indexOf(now | b) })}" alt=""><b>${L[j][0]}</b><span>${!ok ? 'à découvrir' : now & b ? 'monté' : eur(pr(j))}</span></button>`;
        })
        .join(''),
      z
        ? `<p class="s c">${L[z][1]}</p>${btn('gores:' + L[z][4], 'Voir cette recherche', { c: 'wide' })}`
        : `${
            on.length == 1
              ? `<p class="s c">${L[on[0]][1]}</p>`
              : on.length
                ? `<p class="s c">${[1, 2, 3]
                    .filter((j) => on.includes(j))
                    .map((j) => ['', 'Tu freines plus court sous la pluie', 'les départs glissent moins', 'la trajectoire tient'][j])
                    .join(', ')
                    .replace(
                      /^l/,
                      'L',
                    )}. Un calculateur commun les relie, ${eur(sup)} de plus. Moteur bridé de ${num(Math.round((1 - (L[d.va][3].g ?? 1)) * 1000) / 10)} %${now & 1 ? ', et le freinage reste plus long sur la terre' : ''}.</p>`
                : '<p class="s c">Tes mains, tes pieds. Touche une aide pour la monter. Tu peux en mettre plusieurs.</p>'
          }`,
    );
  }
  function modUI(k) {
    if (Sim.MATN[k]) return matUI(k);
    if (k == 'va') return aidUI();
    const d0 = D0(),
      off = absent(k, d0),
      d = monte9(k, d0),
      L = Sim.MOD[k],
      cur1 = d[k] | 0,
      z = MZ?.k == k ? MZ.i : cur1,
      m = L[z];
    return pick2(
      L.map((q, i) => {
        if (/^L'aileron se r/.test(Sim.double(S.ty, k, i, d))) return '';
        const ok = mOk(k, i),
          set = Sim.norme(Sim.full(S.ty, { ...d, [k]: i }));
        return `<button data-a="mod:${k}:${i}" aria-pressed="${i == cur1 && !off}" class="${ok ? '' : 'ver'} ${MZ && i == z && i != cur1 ? 'vu' : ''}"><img src="${FRK.includes(k) ? fShot(k, set) : k == 'dv' ? sShot(k, i) : ['oe', 'of', 'jr', 'tp', 'gf'].includes(k) ? pShot(S.ty, set, k, S.frame?.col ?? COLS[0]) : VK9.includes(k) ? vShot(S.ty, set, S.frame?.col ?? COLS[0]) : eShot(PT1[k], set, k + i + eKey(d) + (d.tu || 0) + (d.kr | 0), PT1[k] == 'piston' ? 1.3 : k == 'ke' || k == 'ki' ? 0.95 : 0.84)}" alt=""><b>${q[0]}</b>${ok ? '' : `<span>${q[4] ? 'à découvrir' : q[2] + ' de savoir'}</span>`}</button>`;
      }).join(''),
      `<p class="s c">${off && z == cur1 ? (k == 'hm' ? "Pas de moteur d'appoint pour l'instant. Choisis comment il travaille, et il se monte." : "Pas de turbo pour l'instant. Choisis-en un, et il se monte.") : m[1]}${Sim.manque(k, z, d) || Sim.double(S.ty, k, z, d) ? ' <b>' + (Sim.manque(k, z, d) || Sim.double(S.ty, k, z, d)) + '</b>' : ''}</p>${mOk(k, z) ? '' : m[4] ? btn('gores:' + m[4], 'Voir cette recherche', { c: 'wide' }) : btn('mget:' + k + ':' + z, S.sv < m[2] ? `Il manque ${num(m[2] - S.sv, 0)} de savoir` : `Mettre au point<i>${m[2]} de savoir</i>`, { go: 1, off: S.sv < m[2], c: 'wide' })}`,
    );
  }
  function arcUI() {
    const d = D0(),
      c = ARC.findIndex((a) => arcIs(a, d)),
      z = MZ?.k == 'arc' ? MZ.i : c,
      a = ARC[z],
      w = a && arcWhy(a);
    return pick2(
      ARC.map((q, i) => {
        const no = arcWhy(q),
          set = arcSet(Sim.full(S.ty, d), q[1]);
        return `<button data-a="arc:${i}" aria-pressed="${i == c}" class="${no ? 'ver' : ''} ${i == z && i != c ? 'vu' : ''}"><img src="${eShot('', set, 'a' + i + [set.cc, set.f, set.ds, set.ro, set.al, set.ca, ...MK.map((k) => set[k])].join('.'), 0.8)}" alt=""><b>${q[0]}</b>${no ? '<span>plus tard</span>' : ''}</button>`;
      }).join(''),
      a
        ? `<p class="s c">${a[2]}${w ? ' <b>' + w[0] + '</b>' : ''}</p>${w?.[1] ? btn('gores:' + w[1], 'Voir cette recherche', { c: 'wide' }) : ''}`
        : '',
    );
  }

  /* ---------- garage à aménager ---------- */
  const GLV = [
      ['', 0, 7, 3],
      ['Pousser le mur du fond', 1400, 7, 5, 'Deux rangées de plus dans le garage. Rien ne bouge de ce que tu as posé.'],
      ["Ouvrir jusqu'au jardin", 7500, 7, 8, 'Trois rangées de plus : de quoi garer des voitures.'],
    ],
    GZ = 4.75;
  const gar0 = () => ({ lv: 1, w: 7, h: 3, n: 1002, e: [] }),
    inG = (e) => e.id > 1000,
    RGC = () => (CK == 'garage' ? S.gar : S.rem),
    ALLE = () => [...(S.gar?.e || []), ...(S.rem?.e || [])];
  let CTX = {},
    CK = '',
    RB = 0;
  function useCtx(k) {
    if (CK == k) return;
    if (CK) CTX[CK] = { RM, RI, RV, RQ, RC, RPM, RPK };
    const c = CTX[k] || { RM: null, RI: new Map(), RV: new Map(), RQ: [], RC: null, RPM: null, RPK: '' };
    ({ RM, RI, RV, RQ, RC, RPM, RPK } = c);
    CK = k;
    RP = null;
    if (k == 'garage' && !RM) garInit();
    RQ.all = 1;
  }
  function garInit() {
    if (RM?.an) {
      World.trash(RM.an);
      World.trash(RM.root);
      RM.grid.removeFromParent();
      RM.mark.removeFromParent();
    }
    RI.clear();
    RV.clear();
    RQ = [];
    RPM = null;
    RPK = '';
    const W = S.gar.w * Remise.CS,
      D = S.gar.h * Remise.CS,
      root = new THREE.Group();
    G.scene.add(root);
    RM = Remise.outils(G.scene, S.gar.w, S.gar.h, 0, GZ + D / 2);
    RM.root = root;
    RM.scene = root;
    RM.shade = () => {
      SHD = Math.max(SHD, 0.5);
    };
    RM.an = World.annexe(W, D, GZ);
    G.scene.add(RM.an);
    for (const e of S.gar.e) remMesh(e);
    garHome();
    stock();
    RQ.all = 1;
  }
  const garHome = () => {
    const o = OV.garage,
      D = S.gar.h * Remise.CS;
    o.x = -1.5 + (gat() ? 5.4 : 0);
    o.z = 1.7 + D * 0.22;
    o.d = 37 + D * 0.95 + (gat() ? 19 : 0);
    o.lim = [-6.5, gat() ? 15 : 6.5, -4.6, GZ + D + 8];
    o.z1 = 70 + D * 1.6 + (gat() ? 14 : 0);
    omb();
  };
  /* l'ombre couvre aussi la travée */
  const omb = () => {
    const c = G.sun.shadow.camera;
    c.r0 ??= c.right;
    const r = c.r0 + (S.gar?.h || 0) * Remise.CS * 0.8 + (gat() ? 4.5 : 0);
    if (c.right == r) return;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.updateProjectionMatrix();
    SHD = Math.max(SHD, 0.5);
  };
  let GVP = null;
  const garView = () => {
    const o = OV.garage;
    GVP ??= { x: o.x, z: o.z, d: o.d, a: o.a, p: o.p };
    const D = S.gar.h * Remise.CS;
    o.x = -0.4 + gat() * 1.5;
    o.z = GZ + D / 2 + 0.6 - gat() * 0.7;
    o.d = 25 + D * 1.5 + gat() * 4;
    look();
  };
  function garBuy() {
    const q = GLV[S.gar.lv];
    if (!q || S.money < q[1]) return;
    pay(q[1]);
    S.gar.lv++;
    S.gar.w = q[2];
    S.gar.h = q[3];
    if (CK == 'garage') garInit();
    else {
      const k = CK;
      useCtx('garage');
      garInit();
      useCtx(k);
    }
    Snd.fx('done');
    say('Le garage est plus grand.', 0);
    GVP = null;
    garHome();
    garView();
    save();
    draw();
  }
  /* chaque image : véhicules rangés, repères de pose, mécaniciens */
  function marks(am) {
    RM.grid.visible = am && (!!tool || !!MV);
    const mk = RM.mark,
      sl = SP0 && slotOf(SP0),
      CS = Remise.CS,
      box = (x, y, w, h) => {
        mk.visible = true;
        mk.scale.set(w * CS + 0.08, 0.05, h * CS + 0.08);
        mk.position.set((RM.ox || 0) + (x + w / 2) * CS - RM.W / 2, 0.045, (RM.oz || 0) + (y + h / 2) * CS - RM.D / 2);
      };
    mk.visible = false;
    mk.material.color.set(0xe6a322);
    if (RP) {
      box(RP.x, RP.y, ...Remise.size(RP.k, RP.r ?? tr));
      mk.material.color.set(RP.ok ? 0x7fd08a : 0xff5a3c);
    } else if (am && sel) box(sel.x, sel.y, ...Remise.size(sel.k, sel.r));
    else if (sl && inG(sl) == (CK == 'garage') && (tab == 'place' || MV)) box(sl.x, sl.y, ...Remise.size(sl.k, sl.r));
  }
  function garDraw() {
    if (CK != 'garage') useCtx('garage');
    remSync();
    marks(tab == 'amen' || !!MV);
    for (const [e, g] of RI)
      if (e.k == 'po' && g.userData.w) {
        const q = inSlot(e),
          on = q?.eng && worst(q);
        g.userData.w.userData.arm.rotation.z = on && !calm ? 0.7 + Math.sin(S.t * 5) * 0.16 : -1.2;
        if (on) SHD = Math.max(SHD, 0.1);
      }
  }
  const here = (p) => {
      if (p.out) return false;
      const e = slotOf(p);
      return CK == 'garage' ? !e || inG(e) : !!e && !inG(e);
    },
    atYard = (p) => (p.out ? -1 : yard().indexOf(p));
  const stK = (ty) => {
    const L =
      Sim.TYPES[ty].L9 ?? ({ tond: 1.6, quad: 1.92, bug: 2.66, util: 4.46, trac: 2.82, cam: 4.38, bus: 5.4, sup: 4.18, mono: 3.04 }[ty] || 3.5);
    return Sim.car(ty) ? Math.min(1.68, (L > 4.6 ? 7.6 : 5.9) / L) : 1;
  };
  function degage() {
    const on = mode == 'garage' && spot == 'garage' && bk && (tab == 'vehicule' || tab == 'atelier' || tab == 'essai'),
      c = cam.position,
      p = bk && bk.position,
      dx = on ? p.x - c.x : 0,
      dz = on ? p.z - c.z : 0,
      l2 = dx * dx + dz * dz || 1;
    let ch = 0;
    for (const [q, o] of RV) {
      let h = 0;
      if (on && !o.mv) {
        const k = ((o.g.position.x - c.x) * dx + (o.g.position.z - c.z) * dz) / l2,
          r = (big(q.frame.ty) ? 2.3 : 1.1) + Math.sqrt(l2) * clamp(k, 0, 1) * 0.11;
        if (k < 0.9) {
          const kk = Math.max(0, k),
            ex = c.x + dx * kk - o.g.position.x,
            ez = c.z + dz * kk - o.g.position.z;
          h = ex * ex + ez * ez < r * r * 1.7;
        }
      }
      if (o.g.visible == !!h) {
        o.g.visible = !h;
        ch = 1;
      }
    }
    if (ch) SHD = Math.max(SHD, 0.2);
  }
  function remSync() {
    degage();
    if (RQ.all) {
      RQ.all = 0;
      const L = S.park.filter(here);
      for (const [p, o] of RV)
        if (!L.includes(p) || o.k != vkey(p)) {
          RV.delete(p);
          RM.shade();
          for (const m of [...MOT]) if (m.g === o.g) MOT.splice(MOT.indexOf(m), 1);
          if ((!S.park.includes(p) && S.frame !== p.frame) || SRC.get(p) == 'route') rollOut(o.g);
          else World.trash(o.g);
        }
      for (const p of L) if (!RV.has(p) && !RQ.includes(p)) RQ.push(p);
    }
    if (!RB) {
      const p = RQ.shift();
      if (p && S.park.includes(p) && here(p) && !RV.has(p)) {
        let id = CK == 'garage' ? 60 : 0;
        const us = new Set([...RV.values()].map((o) => o.id));
        while (us.has(id)) id++;
        const ck = CK,
          k = vkey(p),
          M0 = RM,
          set = p.eng?.set || Sim.full(p.frame.ty, {}),
          wr = wrF(p.frame),
          put = (g) => {
            RB = 0;
            if (!g) g = Remise.vehicle(id, p, set, wr);
            if (CK != ck || RM != M0 || !S.park.includes(p) || !here(p) || RV.has(p)) {
              World.trash(g);
              RQ.all = 1;
              return;
            }
            M0.scene.add(g);
            if (p.frame.pv) {
              const q9 = World.plaque();
              const a9 = Sim.car(p.frame.ty);
              q9.position.set(a9 ? -(Fac.VD[p.frame.ty]?.[1] || 3.7) / 2 - 0.1 : -1.55, 0, a9 ? 1.05 : 0.68);
              q9.rotation.y = -Math.PI / 2 + 0.45;
              q9.scale.setScalar(a9 ? 0.62 : 1.15);
              g.add(q9);
            }
            const o = { g, id, k };
            RV.set(p, o);
            const fr = SRC.get(p);
            SRC.delete(p);
            if (fr && !calm) {
              const [q, a] = parkAt(p);
              const P1 = fr == 'route' ? [...exitP().reverse().slice(0, 3)] : [workP(), V(1.5, 0, GZ - 0.5)];
              if (CK == 'garage' && !slotOf(p))
                P1.splice(
                  0,
                  9,
                  ...(fr == 'route' ? [V(17, -0.29, frontZ() + 7.2)] : [workP(), V(-4.6, 0, frontZ() - 1.4)]),
                  ...(fr == 'route' ? [V(4, -0.29, frontZ() + 7.2), V(-0.6, -0.29, q.z + 0.4)] : []),
                );
              if (CK != 'garage' && fr != 'route') P1.splice(0, 2, ...exitP().reverse());
              g.position.copy(P1[0]);
              o.mv = 1;
              MOT.push(
                path(g, [...P1, V(q.x, q.y, q.z + (slotOf(p) ? 1.9 : 0)), q], a, () => {
                  o.mv = 0;
                  o.e = '';
                  Snd.fx('clunk');
                }),
              );
            }
          };
        RB = 1;
        if (!Threads.build('rem', 'rem', [Remise.panel(id, p.frame, set?.fi, set), p.frame.ty, set, wr, !!p.eng], put)) put(null);
      }
    }
    for (const [p, o] of RV) {
      const e = slotOf(p),
        i = e ? -1 : atYard(p),
        q = e ? e.id + '.' + e.x + e.y + e.r : 'c' + i;
      if ((!e && CK != 'garage') || o.mv || (p == MV && RP)) continue;
      if (o.e != q) {
        o.e = q;
        if (e) {
          const c = RM.cen(e);
          o.g.position.set(c.x, Remise.HY[e.k] || 0, c.z);
          o.g.rotation.y = RM.ang(e) + (e.k == 'vi' ? 0.22 : 0) + biais(e);
        } else {
          o.g.position.copy(yardP(i));
          o.g.rotation.y = 0.04;
        }
        RM.shade();
      }
      {
        const u = World.mats['rm' + o.id].userData.u;
        u.mud.value = p.frame.mud || 0;
        World.dent(u, p.frame.dg, p.frame.ty, (o.sc ??= stK(p.frame.ty)), 0);
        plaque(o, p);
      }
    }
  }
  const biais = (e) => (AU(e) ? (((e.x * 7 + e.y * 5 + 2) % 5) - 2) * 0.028 : 0);
  const parkAt = (p) => {
    const e = slotOf(p),
      i = atYard(p);
    if (e) {
      const c = RM.cen(e);
      c.y = Remise.HY[e.k] || 0;
      return [c, RM.ang(e) + biais(e)];
    }
    return [yardP(i), 0.04];
  };
  /* le doigt vise un véhicule rangé */
  const hitV = (e) => {
    ray.setFromCamera(ndc(e), cam);
    let b = null,
      bd = 1e9;
    for (const [p, o] of RV) {
      const h = ray.intersectObject(o.g, true)[0];
      if (h && h.distance < bd) {
        bd = h.distance;
        b = p;
      }
    }
    return b;
  };

  /* ---------- la loupe : ce qui est trop petit ou trop rapide pour l'œil ---------- */
  const LPE = (() => {
    const P2 = Math.PI * 2,
      mix = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k)),
      rgb = (a) => `rgb(${a.join()})`;
    let sd = 1;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const disc = (c, x, y, r, f) => {
        c.fillStyle = f;
        c.beginPath();
        c.arc(x, y, Math.max(0, r), 0, P2);
        c.fill();
      },
      rect = (c, x, y, w, h, f, a = 0) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.fillStyle = f;
        c.fillRect(-w / 2, -h / 2, w, h);
        c.restore();
      },
      line = (c, L, w, f) => {
        c.strokeStyle = f;
        c.lineWidth = w;
        c.beginPath();
        L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
      },
      ring = (c, x, y, r, w, f, a = 0, b = P2) => {
        c.strokeStyle = f;
        c.lineWidth = w;
        c.beginPath();
        c.arc(x, y, r, a, b);
        c.stroke();
      };
    const gear = (c, x, y, r, n, a, f) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      disc(c, 0, 0, r, f);
      for (let i = 0; i < n; i++) rect(c, Math.cos((i / n) * P2) * r, Math.sin((i / n) * P2) * r, 9, ((P2 * r) / n) * 0.5, f, (i / n) * P2);
      disc(c, 0, 0, r * 0.28, '#17191b');
      c.restore();
    };
    const AL = '#c9cdd0',
      AC = '#8f979d',
      DK = '#2a2d30',
      OR = '#f2a51d',
      RG = '#d8432b',
      BL = '#6fb6dd';
    /* un cylindre en coupe : h hauteur de chambre, j jeu, t le temps */
    const cylc = (c, o) => {
      const { b = 46, h = 22, gap = 3, t, dome = 0, spark, heat = 0, wall = AL } = o,
        y = -22 + h * 0.5 + (1 - Math.cos(t * 5)) * 26,
        w = 12;
      rect(c, -b - w / 2, 8, w, 124, wall);
      rect(c, b + w / 2, 8, w, 124, wall);
      rect(c, 0, -60, b * 2 + w * 2, 20, wall);
      const g0 = Math.max(0, 1 - Math.abs(((t * 5) % P2) - 0.35) * 2.2);
      if (g0 > 0) {
        c.globalAlpha = g0;
        c.fillStyle = heat ? '#ff6a2a' : OR;
        c.fillRect(-b, -50, b * 2, y + 50 - 20);
        c.globalAlpha = 1;
      }
      c.fillStyle = '#e8eaeb';
      c.beginPath();
      c.moveTo(-b + gap, y + 24);
      c.lineTo(-b + gap, y - 20);
      c.quadraticCurveTo(0, y - 20 - dome, b - gap, y - 20);
      c.lineTo(b - gap, y + 24);
      c.fill();
      for (const q of [-12, -4]) rect(c, 0, y + q, (b - gap) * 2 + 3, 3, DK);
      rect(c, 0, y + 52, 12, 66, AC);
      if (spark) spark(g0);
    };
    const grains = (c, base, dark, k, needle, edge) => {
      sd = 77;
      rect(c, 0, 0, 210, 210, base);
      for (let i = 0; i < 46; i++) {
        const x = rn() * 200 - 100,
          y = rn() * 200 - 100,
          r = 11 + rn() * 12,
          d = rn() < k;
        c.fillStyle = d ? dark : base;
        c.strokeStyle = edge;
        c.lineWidth = 1.6;
        c.beginPath();
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * P2 + rn() * 0.5;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
        c.stroke();
        if (d)
          for (let j = -2; j < 3; j++)
            line(
              c,
              [
                [x - r * 0.6, y + j * 3.5],
                [x + r * 0.6, y + j * 3.5],
              ],
              1,
              edge,
            );
      }
      for (let i = 0; i < needle; i++) {
        const x = rn() * 200 - 100,
          y = rn() * 200 - 100,
          a = rn() * 3.14,
          l = 8 + rn() * 14;
        line(
          c,
          [
            [x - Math.cos(a) * l, y - Math.sin(a) * l],
            [x + Math.cos(a) * l, y + Math.sin(a) * l],
          ],
          2,
          '#15181b',
        );
      }
    };
    const wheel = (c, r, w, f = DK) => {
      ring(c, 0, 0, r - w / 2, w, f);
      ring(c, 0, 0, r - w - 3, 4, AL);
    };
    return {
      N: {
        a: "grain de l'acier",
        q: 'couleur de revenu',
        si: "grain de l'aluminium",
        mb: 'coupe du bloc',
        jp: 'jeu, très grossi',
        c: 'chambre de combustion',
        cc: 'cylindre en coupe',
        r: 'compte-tours',
        f: 'chaleur dans les ailettes',
        n: 'étages de la boîte',
        e: 'marches entre les vitesses',
        g: 'pignon et couronne',
        av: "moment de l'étincelle",
        su: 'liens dans la gomme',
        nc: 'grains de carbone',
        d: 'gomme sur la route',
        lw: 'trace au sol',
        tr: 'trace au sol',
        re: 'fibres et résine',
        ep: 'tube en coupe',
        th: 'tôle en coupe',
        sp: 'ressort',
        am: 'après une bosse',
        z: 'disque',
        zm: 'disque qui chauffe',
        al: 'jet de carburant',
        ca: 'gouttes de carburant',
        ro: 'circuit de chaleur',
        tu: 'roue de turbo',
        hy: 'bobines',
        ds: 'soupape',
        vq: 'ordre des explosions',
        tw: 'roues motrices',
        gr: 'air dans la calandre',
        y: "filet d'air",
        wi: 'appui sur la route',
        mf: 'matière',
        mc: 'matière',
        bi: 'bielle',
        il: 'poids et vent',
        cy: 'ordre des explosions',
        lg: 'vu de dessus',
        gd: 'mains et dos',
        rv: "niveau d'essence",
        se: 'jambes du pilote',
        fo: 'angle de direction',
        qu: "charge à l'arrière",
      },
      D: {
        a: (c, v, u) => grains(c, '#c8ccd0', '#5b636b', u * 0.95, 0, '#7d868d'),
        q: (c, v, u) => {
          const T = [
              [214, 218, 222],
              [226, 200, 120],
              [196, 120, 60],
              [140, 74, 134],
              [70, 90, 190],
              [60, 130, 190],
            ],
            i = Math.min(4, (u * 5) | 0);
          grains(c, rgb(mix(T[i], T[i + 1], u * 5 - i)), '#3b4550', 0.25, (u * 90) | 0, '#4a4f56');
        },
        si: (c, v, u) => grains(c, '#e4e7e9', '#cfd4d8', 0.2, (6 + u * 110) | 0, '#b9c0c5'),
        mb: (c, v) =>
          v < 1
            ? grains(c, '#7d8184', '#5d6164', 0.5, 70, '#4a4e51')
            : grains(c, v < 2 ? '#dde1e3' : '#d8cfa0', v < 2 ? '#c3c9cc' : '#bfb27a', 0.35, 14, '#aeb5b9'),
        mf: (c, v) => (v == 2 ? LPE.D.re(c, 40, 0.45) : grains(c, v ? '#dfe3e6' : '#9aa1a7', v ? '#c9ced2' : '#656d74', 0.4, 0, '#7f878d')),
        mc: (c, v) => LPE.D.mf(c, v),
        re: (c, v, u, t = 0) => {
          /* une planchette de composite. On ne la voit plier que si on l'a vraiment testée au laboratoire */
          const vu = t > 0 && resV(v) != null,
            k = vu ? clamp(Sim.comp(v).k / 1.05, 0, 1) : 1,
            f = vu ? Math.max(0, Math.sin(t * 2.1)) ** 1.6 : 0,
            mal = clamp((0.97 - k) * 1.5, 0, 1),
            sec = v < 44 ? mal : 0,
            gras = v > 44 ? mal : 0,
            n = 5,
            ep = 7.5,
            ec = 1.5 + u * 8.5,
            H1 = n * ep + (n - 1) * ec,
            fl = f * (17 + mal * 15),
            y = (x, q) => 10 - fl * (1 - (x / 92) ** 2) * -1 + q,
            am = mix([150, 142, 126], [232, 160, 48], u);
          rect(c, 0, 0, 220, 220, '#1d2023');
          if (vu)
            for (const o of [-1, 1]) {
              c.fillStyle = AC;
              c.beginPath();
              c.moveTo(o * 74 - 13, 92);
              c.lineTo(o * 74 + 13, 92);
              c.lineTo(o * 74, 14 + H1 / 2 + fl * 0.35);
              c.fill();
            }
          const bande = (q0, h, col, ouv = 0) => {
            c.fillStyle = col;
            c.beginPath();
            for (let i = 0; i <= 24; i++) {
              const x = -92 + i * 7.67;
              c.lineTo(x, y(x, q0) + ouv * (1 - (x / 92) ** 2) ** 2);
            }
            for (let i = 24; i >= 0; i--) {
              const x = -92 + i * 7.67;
              c.lineTo(x, y(x, q0 + h) + ouv * (1 - (x / 92) ** 2) ** 2);
            }
            c.fill();
          };
          if (!sec) bande(-H1 / 2 - 2, H1 + 4, rgb(am));
          for (let i = 0; i < n; i++) {
            const q0 = -H1 / 2 + i * (ep + ec),
              ouv = sec * (0.35 + f * 0.65) * (i - 1.4) * 11;
            if (sec) bande(q0 - ec * 0.4, ep + ec * 0.8, rgb(am), ouv);
            bande(q0, ep, i % 2 ? '#35393e' : '#15171a', ouv);
            c.strokeStyle = '#5a6067';
            c.lineWidth = 1;
            for (let j = -8; j < 9; j++) {
              const x = j * 11;
              c.beginPath();
              c.moveTo(x, y(x, q0 + 1.5) + ouv * (1 - (x / 92) ** 2) ** 2);
              c.lineTo(x + 5, y(x + 5, q0 + ep - 1.5) + ouv * (1 - ((x + 5) / 92) ** 2) ** 2);
              c.stroke();
            }
          }
          if (sec > 0.12) {
            sd = 9;
            for (let i = 0; i < 26 * sec; i++) {
              const o = i % 2 ? 1 : -1,
                q = -H1 / 2 + rn() * H1,
                l = 5 + rn() * 14 * sec;
              line(
                c,
                [
                  [o * 91, y(91, q)],
                  [o * (91 + l * 0.8), y(91, q) + (rn() - 0.5) * 14],
                ],
                1.2,
                '#7b838b',
              );
            }
            for (let i = 0; i < 10 * sec; i++) {
              const x = rn() * 90 - 45,
                q = y(x, H1 / 2 + sec * 26 * (0.35 + f * 0.65));
              line(
                c,
                [
                  [x, q],
                  [x + (rn() - 0.5) * 16, q + 6 + rn() * 12],
                ],
                1.2,
                '#7b838b',
              );
            }
          }
          if (gras > 0.1) {
            sd = 21;
            for (let i = 0; i < 2 + gras * 6; i++) {
              const x = (rn() - 0.5) * 110;
              let py = H1 / 2 + 2,
                px = x;
              const L = [[px, y(px, py)]],
                h = (H1 + 4) * (0.3 + gras * 0.7) * (0.45 + f * 0.55);
              while (py > H1 / 2 - h) {
                py -= 5;
                px += (rn() - 0.5) * 9;
                L.push([px, y(px, py)]);
              }
              line(c, L, 1.4 + f * 2.4 * gras, '#fff3d6');
            }
          }
          if (vu) {
            rect(c, 0, y(0, -H1 / 2) - 13, 40, 20, '#c9cdd0');
            rect(c, 0, y(0, -H1 / 2) - 60, 14, 76, AC);
          }
        },
        jp: (c, v, u, t) => {
          const g = 4 + u * 40,
            w = Math.sin(t * 9) * Math.max(0, u - 0.35) * 16;
          rect(c, -62, 0, 90, 220, '#aab1b6');
          for (let i = -6; i < 7; i++)
            line(
              c,
              [
                [-104, i * 18 + 12],
                [-18, i * 18 - 12],
              ],
              1.5,
              '#8d959a',
            );
          rect(c, -17 + g / 2, 0, g, 220, u < 0.2 ? '#c8641e' : '#caa24a');
          rect(c, -17 + g + 62 + w, 0, 124, 220, '#e9ebec');
          for (const y of [-40, 10]) rect(c, -17 + g * 0.5 + 20 + w, y, g + 44, 11, DK);
          if (u < 0.15) for (let i = 0; i < 6; i++) disc(c, -14, i * 32 - 80 + ((t * 60) % 32), 5, OR);
        },
        c: (c, v, u, t) => cylc(c, { h: 34 - u * 30, t, heat: u > 0.7 }),
        cc: (c, v, u, t) => cylc(c, { b: 22 + u * 42, h: 16, t }),
        av: (c, v, u, t) => {
          const a = (t * 3) % P2,
            ad = 0.1 + u * 0.62;
          ring(c, 0, 0, 66, 14, AC);
          for (let i = 0; i < 12; i++) rect(c, Math.cos(i * 0.5236) * 66, Math.sin(i * 0.5236) * 66, 12, 2, DK, i * 0.5236);
          line(
            c,
            [
              [0, 0],
              [Math.sin(a) * 58, -Math.cos(a) * 58],
            ],
            8,
            '#e9ebec',
          );
          rect(c, 0, -84, 4, 16, '#fff');
          const s = -ad,
            on = Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))) < 0.16;
          disc(c, Math.sin(s) * 84, -Math.cos(s) * 84, on ? 13 : 6, on ? '#fff2a0' : RG);
          ring(c, 0, 0, 84, 4, OR, -Math.PI / 2 - ad, -Math.PI / 2);
        },
        r: (c, v, u, t) => {
          const a = -2.2 + (u * 0.9 + 0.1) * 4.4;
          ring(c, 0, 8, 74, 10, '#3a3f43', 0.94 + 1.57, 7.05 - 1.57 + 0.7);
          ring(c, 0, 8, 74, 10, RG, -1.57 + a, 2.2 - 1.57);
          for (let i = 0; i <= 8; i++) {
            const b = -2.2 + i * 0.55;
            rect(c, Math.sin(b) * 60, 8 - Math.cos(b) * 60, 3, 12, '#fff', b);
          }
          const n = -2.2 + (0.12 + (0.5 + 0.5 * Math.sin(t * (1.5 + u * 3))) * u * 0.9) * 4.4;
          line(
            c,
            [
              [0, 8],
              [Math.sin(n) * 62, 8 - Math.cos(n) * 62],
            ],
            6,
            OR,
          );
          disc(c, 0, 8, 10, '#e9ebec');
        },
        f: (c, v, u, t) => {
          const n = 2 + Math.round(v),
            L = 26 + u * 40;
          const hot = 1 - u * 0.75;
          rect(c, 0, 0, 44, 160, rgb(mix([110, 120, 128], [235, 90, 40], hot)));
          for (let i = 0; i < n; i++) {
            const y = -70 + (i * 140) / Math.max(1, n - 1);
            for (const s of [-1, 1]) {
              const g = c.createLinearGradient(s * 22, 0, s * (22 + L), 0);
              g.addColorStop(0, rgb(mix([130, 138, 145], [235, 110, 50], hot)));
              g.addColorStop(1, '#9fc6d8');
              c.fillStyle = g;
              c.fillRect(s > 0 ? 22 : -22 - L, y - 3, L, 6);
            }
          }
          for (let i = 0; i < 5; i++) {
            const y = -64 + i * 32,
              x = ((t * 70 + i * 47) % 220) - 110;
            line(
              c,
              [
                [x - 16, y],
                [x + 16, y],
              ],
              2,
              '#bfe6f799',
            );
          }
        },
        n: (c, v, u, t) => {
          const n = Math.round(v);
          for (let i = 0; i < n; i++) {
            const r = 34 - i * (20 / Math.max(1, n - 1)),
              x = -70 + (n > 1 ? (i * 140) / (n - 1) : 70),
              on = ((t * 0.8) | 0) % n == i;
            gear(c, x, 26, r * 0.8 + 6, 10, t * 2, on ? OR : AC);
            gear(c, x, 26 - 48, 48 - r * 0.8 - 6 + 4, 9, -t * 2.6, on ? '#ffd27a' : AL);
          }
        },
        e: (c, v, u, t) => {
          const L = [1];
          for (let i = 0; i < 4; i++) L.unshift(L[0] * v);
          L.forEach((q, i) => {
            const h = 150 * (q ** -1 / L[4] ** -1);
            rect(c, -76 + i * 38, 80 - h / 2, 30, h, ((t * 1.2) | 0) % 5 == i ? OR : AC);
          });
        },
        g: (c, v, u, t) => {
          const r = 40 - u * 24,
            w = t * 3;
          gear(c, -46, 18, r, 8 + (((1 - u) * 8) | 0), w, OR);
          gear(c, 42, 6, 46, 22, (w * r) / 46, AC);
          line(
            c,
            [
              [-46, 18 - r - 4],
              [42, -46],
            ],
            5,
            DK,
          );
          line(
            c,
            [
              [-46, 18 + r + 4],
              [42, 58],
            ],
            5,
            DK,
          );
        },
        su: (c, v, u, t) => {
          rect(c, 0, 0, 210, 210, '#4a3b2c');
          const Y = (i) => (x) => i * 26 - 78 + Math.sin(x * 0.06 + i * 2 + t * (1.5 - u)) * (12 - u * 9);
          for (let i = 0; i < 7; i++)
            line(
              c,
              Array.from({ length: 21 }, (_, j) => [j * 10 - 100, Y(i)(j * 10 - 100)]),
              5,
              '#d9b98a',
            );
          sd = 9;
          for (let i = 0; i < 4 + u * 40; i++) {
            const k = (rn() * 6) | 0,
              x = rn() * 190 - 95;
            line(
              c,
              [
                [x, Y(k)(x)],
                [x, Y(k + 1)(x)],
              ],
              4,
              '#f4dc4a',
            );
          }
        },
        nc: (c, v, u) => {
          rect(c, 0, 0, 210, 210, rgb(mix([150, 104, 66], [70, 56, 46], u)));
          sd = 21;
          for (let i = 0; i < 12 + u * 210; i++) disc(c, rn() * 200 - 100, rn() * 200 - 100, 3 + rn() * 5, '#121314');
        },
        d: (c, v, u, t) => {
          const q = 24 * (1 - u);
          rect(c, 0, 82, 220, 40, '#6d6a66');
          for (let i = 0; i < 12; i++) disc(c, i * 18 - 100 - ((t * 40) % 18), 62, 7, '#8a8681');
          c.fillStyle = DK;
          c.beginPath();
          c.moveTo(-100, -100);
          c.lineTo(100, -100);
          c.quadraticCurveTo(80 + q, 40, 30 + q * 2, 60 + q * 0.3);
          c.lineTo(-30 - q * 2, 60 + q * 0.3);
          c.quadraticCurveTo(-80 - q, 40, -100, -100);
          c.fill();
          ring(c, 0, -110, 70, 10, AL);
        },
        lw: (c, v, u, t) => {
          rect(c, 0, 0, 210, 210, '#77736d');
          const w = 26 + u * 110;
          for (let i = -7; i < 8; i++) rect(c, 0, ((i * 18 + t * 40) % 18) + i * 18, w, 12, '#24262a');
          rect(c, 0, 0, w, 60, '#0008');
        },
        tr: (c, v, u, t) => {
          rect(c, 0, 0, 210, 210, '#77736d');
          const y0 = (t * 40) % 30;
          if (v < 1) rect(c, 0, 0, 80, 210, '#24262a');
          else
            for (let i = -5; i < 6; i++)
              for (const s of [-1, 1])
                v < 2 ? rect(c, s * 22, i * 30 + y0, 36, 20, '#24262a', s * 0.4) : rect(c, s * 24, i * 30 + y0 + (s > 0 ? 15 : 0), 26, 18, '#24262a');
        },
        ep: (c, v, u) => {
          ring(c, 0, 0, 70 - (3 + u * 34) / 2, 3 + u * 34, AC);
          ring(c, 0, 0, 70, 2, '#fff');
          if (u < 0.15)
            line(
              c,
              [
                [40, -56],
                [52, -40],
                [46, -30],
                [62, -18],
              ],
              3,
              RG,
            );
        },
        th: (c, v, u, t) => {
          const h = 6 + u * 46,
            b = Math.sin(t * 10) * (1 - u) * 5;
          c.fillStyle = AC;
          c.beginPath();
          c.moveTo(-105, -h / 2);
          c.quadraticCurveTo(0, -h / 2 - 20 + b, 105, -h / 2);
          c.lineTo(105, h / 2);
          c.quadraticCurveTo(0, h / 2 - 20 + b, -105, h / 2);
          c.fill();
          line(
            c,
            [
              [-105, -h / 2 - 4],
              [0, -h / 2 - 16 + b],
              [105, -h / 2 - 4],
            ],
            5,
            RG,
          );
        },
        sp: (c, v, u, t) => {
          const h = 62 + u * 40 + Math.sin(t * (3 + u * 9)) * (16 - u * 12),
            n = 6;
          rect(c, 0, -h - 6 + 60, 90, 12, AL);
          rect(c, 0, 74, 90, 12, AL);
          for (let i = 0; i < n; i++)
            line(
              c,
              [
                [-30, 66 - (i * h * 1.0) / n],
                [30, 66 - ((i + 0.5) * h) / n],
                [-30, 66 - ((i + 1) * h) / n],
              ],
              5 + u * 8,
              RG,
            );
        },
        am: (c, v, u, t) => {
          line(
            c,
            [
              [-100, 0],
              [100, 0],
            ],
            1.5,
            '#fff5',
          );
          const z = 0.05 + u * 0.9;
          line(
            c,
            Array.from({ length: 60 }, (_, i) => {
              const x = (i / 59) * 9;
              return [i * 3.3 - 97, -64 * Math.exp(-x * z) * Math.cos(x * 2 * Math.sqrt(Math.max(0.02, 1 - z * z * 0.8)))];
            }),
            5,
            OR,
          );
          const x = (t * 1.6) % 9;
          disc(c, (x / 9) * 195 - 97, -64 * Math.exp(-x * z) * Math.cos(x * 2 * Math.sqrt(Math.max(0.02, 1 - z * z * 0.8))), 9, '#fff');
        },
        z: (c, v, u, t) => {
          const r = 30 + u * 52;
          wheel(c, 98, 10);
          disc(c, 0, 0, r, AC);
          for (let i = 0; i < 10; i++) disc(c, Math.cos(i * 0.628 + t) * r * 0.72, Math.sin(i * 0.628 + t) * r * 0.72, 4, DK);
          rect(c, r * 0.82, 0, 26, 34, RG);
          disc(c, 0, 0, 14, DK);
        },
        zm: (c, v, u, t) => {
          const h = [0.95, 0.45, 0.7, 0.5, 1][v] * (0.6 + 0.4 * Math.sin(t * 2));
          disc(c, 0, 0, 76, rgb(mix(v == 2 ? [40, 42, 46] : [140, 148, 154], [255, 110, 40], Math.max(0, h))));
          if (v == 1)
            for (let i = 0; i < 18; i++) rect(c, Math.cos(i * 0.349 + t) * 58, Math.sin(i * 0.349 + t) * 58, 28, 4, DK, i * 0.349 + t + 0.5);
          if (v == 2)
            for (let i = -4; i < 5; i++)
              for (let j = -4; j < 5; j++) if (Math.hypot(i, j) < 4) rect(c, i * 16, j * 16, 12, 5, '#6a6d72', (i + j) & 1 ? 0 : 1.57);
          disc(c, 0, 0, 22, DK);
          rect(c, 70, 0, 26, 44, RG);
        },
        al: (c, v, u, t) => {
          rect(c, 0, -70, v ? 22 : 60, 50, v ? OR : AL);
          sd = 3;
          for (let i = 0; i < (v ? 90 : 26); i++) {
            const q = (rn() + t * 0.9) % 1,
              a = (rn() - 0.5) * (v ? 0.95 : 0.5);
            disc(c, Math.sin(a) * q * 150, -44 + Math.cos(a) * q * 150, v ? 2.4 : 5 + rn() * 5, v ? '#ffe08a' : '#f0b040');
          }
        },
        ca: (c, v, u, t) => {
          const f = ['#f0c04a', '#8a5a24', '#9adcf0'][v];
          sd = 11;
          for (let i = 0; i < 9; i++) {
            const x = rn() * 150 - 75,
              y = ((rn() * 220 + t * (v == 1 ? 26 : 60)) % 220) - 110,
              r = 9 + rn() * 8;
            disc(c, x, y, r, f);
            c.fillStyle = f;
            c.beginPath();
            c.moveTo(x - r * 0.8, y - r * 0.5);
            c.lineTo(x, y - r * 2.3);
            c.lineTo(x + r * 0.8, y - r * 0.5);
            c.fill();
          }
        },
        ro: (c, v, u, t) => {
          rect(c, 0, 0, 60, 120, '#d8602e');
          if (v) {
            ring(c, 0, 0, 78, 14, '#3f7fa8');
            for (let i = 0; i < 9; i++) {
              const a = i * 0.698 + t * 1.6;
              disc(c, Math.cos(a) * 78, Math.sin(a) * 78, 5, i % 9 < 4 ? '#ff9a6a' : '#bfe6f7');
            }
          } else {
            for (let i = 0; i < 6; i++) rect(c, 0, -55 + i * 22, 120, 5, AL);
            for (let i = 0; i < 6; i++) {
              const x = ((t * 90 + i * 40) % 230) - 115;
              line(
                c,
                [
                  [x - 18, -66 + i * 26],
                  [x + 18, -66 + i * 26],
                ],
                3,
                '#bfe6f7',
              );
            }
          }
        },
        tu: (c, v, u, t) => {
          const r = 34 + u * 40;
          ring(c, 0, 0, r + 12, 10, AC);
          for (let i = 0; i < 9; i++) {
            const a = i * 0.698 + t * (2 + u * 16);
            c.save();
            c.rotate(a);
            c.fillStyle = v ? '#e4e7e9' : '#666';
            c.beginPath();
            c.moveTo(4, 0);
            c.quadraticCurveTo(r * 0.6, -r * 0.4, r, -4);
            c.lineTo(r, 6);
            c.quadraticCurveTo(r * 0.5, -r * 0.1, 4, 8);
            c.fill();
            c.restore();
          }
          disc(c, 0, 0, 12, OR);
        },
        hy: (c, v, u, t) => {
          const n = Math.round(v);
          ring(c, 0, 0, 70, 26, '#3a3f43');
          for (let i = 0; i < 12; i++) {
            const a = i * 0.5236,
              on = i < 2 + n;
            rect(c, Math.cos(a) * 68, Math.sin(a) * 68, 26, 18, on ? ((((t * 8) | 0) + i) % 3 ? '#c4722e' : '#ffd27a') : '#55585b', a);
          }
          c.save();
          c.rotate(t * (1 + u * 6));
          rect(c, 0, 0, 84, 26, RG);
          rect(c, 21, 0, 42, 26, BL);
          c.restore();
        },
        ds: (c, v, u, t) => {
          const k = Math.max(0, Math.sin(t * 5)) * 18;
          rect(c, 0, -8, 170, 22, AL);
          const V9 = (x, d) => {
            rect(c, x, -34 + d + (v ? 0 : 40), 7, 74, '#e9ebec');
            rect(c, x, (v ? 4 : 78) + d, 40, 8, '#e9ebec');
          };
          if (!v) {
            V9(52, k);
            rect(c, 52, 84, 30, 10, OR);
          } else {
            V9(-34, k);
            V9(34, Math.max(0, -Math.sin(t * 5)) * 18);
            if (v == 1) {
              line(
                c,
                [
                  [-60, -70 + k * 0.4],
                  [-34, -74 + k],
                ],
                8,
                OR,
              );
              line(
                c,
                [
                  [34, -74],
                  [60, -70],
                ],
                8,
                OR,
              );
              line(
                c,
                [
                  [-60, -66],
                  [-60, 70],
                ],
                5,
                AC,
              );
            } else
              for (const x of v == 2 ? [0] : [-34, 34]) {
                c.save();
                c.translate(x, -84);
                c.rotate(t * 2.5);
                disc(c, 0, 0, 13, OR);
                disc(c, 10, 0, 9, OR);
                c.restore();
              }
          }
        },
        bi: (c, v, u, t) => {
          c.save();
          c.rotate(Math.sin(t * 4) * 0.22);
          const w = [26, 34, 18][v],
            f = [AC, '#e4e7e9', '#a89a8c'][v];
          rect(c, 0, 0, w, 110, f);
          if (v) rect(c, 0, 0, w * 0.4, 86, '#0004');
          ring(c, 0, -62, 20, 13, f);
          ring(c, 0, 62, 27, 15, f);
          c.restore();
        },
        tw: (c, v, u, t) => {
          rect(c, 0, 0, 12, 130, AC);
          for (const y of [-62, 62]) {
            rect(c, 0, y, 110, 8, AC);
            for (const x of [-58, 58]) {
              const on = y > 0 || v;
              rect(c, x, y, 24, 48, on ? OR : DK);
              for (let i = -1; i < 3; i++) rect(c, x, y - 20 + ((t * 40 + i * 14) % 42), 24, 3, '#0006');
            }
          }
        },
        gr: (c, v, u, t) => {
          const h = 12 + u * 80;
          rect(c, 0, -h / 2 - 50, 30, 100, RG);
          rect(c, 0, h / 2 + 50, 30, 100, RG);
          for (let i = 0; i < 9; i++) {
            const y = i * 22 - 88,
              x = ((t * 110 + i * 31) % 210) - 105,
              ok = Math.abs(y) < h / 2;
            line(
              c,
              [
                [x - 14, ok || x < 0 ? y : y * 1.25],
                [x + 14, ok || x < 0 ? y : y * 1.25],
              ],
              3,
              ok ? '#bfe6f7' : '#bfe6f755',
            );
          }
        },
        y: (c, v, u, t) => {
          c.fillStyle = RG;
          c.beginPath();
          c.moveTo(70, 50);
          c.quadraticCurveTo(70, -50 + u * 14, -10 - u * 10, -46 + u * 10);
          c.quadraticCurveTo(-60 - u * 30, -10, -50 - u * 40, 50);
          c.fill();
          for (let i = 0; i < 6; i++) {
            const q = (t * 0.6 + i / 6) % 1,
              x = -110 + q * 220,
              s = 1 - u;
            line(
              c,
              [
                [x - 12, -62 - i * 5 + Math.sin(q * 9 + i) * 22 * s],
                [x + 12, -62 - i * 5 + Math.sin(q * 9 + i + 0.5) * 22 * s],
              ],
              3,
              '#bfe6f7',
            );
          }
        },
        wi: (c, v, u, t) => {
          c.save();
          c.translate(0, -20);
          c.rotate(u * 0.55);
          rect(c, 0, 0, 130, 14, RG);
          c.restore();
          for (let i = 0; i < 4; i++) {
            const q = (t * 0.8 + i / 4) % 1,
              x = -110 + q * 220;
            line(
              c,
              [
                [x - 12, -46 - i * 6 - (x > 0 ? u * x * 0.5 : 0)],
                [x + 12, -46 - i * 6 - (x > 0 ? u * (x + 12) * 0.5 : 0)],
              ],
              3,
              '#bfe6f7',
            );
          }
          const L = u * 60;
          if (L > 3) {
            rect(c, 0, 4 + L / 2, 12, L, OR);
            c.fillStyle = OR;
            c.beginPath();
            c.moveTo(-16, 4 + L);
            c.lineTo(16, 4 + L);
            c.lineTo(0, 24 + L);
            c.fill();
          }
        },
        il: (c, v, u, t) => {
          c.save();
          c.translate(-10, 44);
          disc(c, 0, 0, 30, AC);
          c.rotate(u * 1.4);
          rect(c, 0, -62, 42, 76, AL);
          for (let i = 0; i < 5; i++) rect(c, 0, -34 - i * 14, 64, 4, AL);
          c.restore();
          for (let i = 0; i < 4; i++) {
            const x = 110 - ((t * 80 + i * 55) % 220);
            line(
              c,
              [
                [x - 14, -40 + i * 26],
                [x + 14, -40 + i * 26],
              ],
              3,
              '#bfe6f7',
            );
          }
        },
        cy: (c, v, u, t) => LPE.D.vq(c, v, u, t),
        vq: (c, v, u, t) => {
          const q = Sim.crank(D0()),
            n = q.n,
            th = t * 3.2,
            w = Math.min(44, 184 / n),
            cy = q.cyc,
            m = (x) => ((x % cy) + cy) % cy;
          for (let i = 0; i < n; i++) {
            const x = (i - (n - 1) / 2) * w,
              a = th - q.fire[i],
              y = -44 - Math.cos(a) * 24,
              on = m(a) < 1.2;
            rect(c, x, -40, w - 5, 100, '#3a3f43');
            if (on) {
              c.globalAlpha = 1 - m(a) / 1.2;
              rect(c, x, (y - 13 - 90) / 2, w - 9, Math.max(3, y - 13 + 90), OR);
              c.globalAlpha = 1;
            }
            line(
              c,
              [
                [x, y],
                [x - Math.sin(a) * 9, 34 - Math.cos(a) * 14],
              ],
              5,
              AC,
            );
            rect(c, x, y, w - 9, 24, on ? '#ffd27a' : AL);
            disc(c, x - Math.sin(a) * 9, 34 - Math.cos(a) * 14, 5, '#fff');
          }
          line(
            c,
            [
              [-96, 34],
              [96, 34],
            ],
            3,
            AC,
          );
          line(
            c,
            [
              [-90, 78],
              [90, 78],
            ],
            3,
            '#5b636b',
          );
          for (let i = 0; i < n; i++) {
            const x = -90 + ((q.fire[i] % cy) / cy) * 180;
            rect(c, x, 78, 6, 24, m(th - q.fire[i]) < 1.2 ? OR : RG);
          }
          rect(c, -90 + (m(th) / cy) * 180, 78, 3, 36, '#fff');
        },
        lg: (c, v, u, t) => {
          const w = 60 + u * 50;
          for (const y of [-52, 52]) for (const s of [-1, 1]) rect(c, (s * w) / 2, y, 16, 36, DK);
          rect(c, 0, 0, w, 170, RG);
          rect(c, 0, -10, w * 0.8, 60, '#9fc6d8');
        },
        gd: (c, v, u) => {
          disc(c, -34, -52 - u * 10, 17, '#e8b890');
          line(
            c,
            [
              [-44, 50],
              [-38 - (1 - u) * -26, -34],
            ],
            24,
            '#3f6f9a',
          );
          line(
            c,
            [
              [-36 + (1 - u) * 24, -24],
              [16, 10 - u * 20],
              [58, 34 - u * 62],
            ],
            11,
            '#3f6f9a',
          );
          line(
            c,
            [
              [58, 34 - u * 62],
              [62, 70],
            ],
            8,
            AC,
          );
        },
        rv: (c, v, u, t) => {
          const w = 56 + u * 80,
            h = 50 + u * 50;
          c.save();
          c.beginPath();
          c.ellipse ? c.ellipse(0, 0, w / 1.6, h / 1.6, 0, 0, P2) : c.arc(0, 0, h / 1.6, 0, P2);
          c.lineWidth = 9;
          c.strokeStyle = RG;
          c.stroke();
          c.clip();
          c.fillStyle = OR;
          c.beginPath();
          c.moveTo(-110, 110);
          for (let x = -110; x <= 110; x += 10) c.lineTo(x, -4 + Math.sin(x * 0.05 + t * 3) * 5);
          c.lineTo(110, 110);
          c.fill();
          c.restore();
        },
        se: (c, v, u) => {
          const y = 24 - u * 62;
          rect(c, -20, y, 80, 14, '#5a3a26');
          line(
            c,
            [
              [-10, y - 6],
              [44, y + 6 - (1 - u) * 24],
              [34, 88],
            ],
            17,
            '#3f6f9a',
          );
          rect(c, 42, 90, 34, 10, DK);
          line(
            c,
            [
              [-100, 97],
              [100, 97],
            ],
            4,
            '#77736d',
          );
        },
        fo: (c, v, u) => {
          const a = 0.12 + u * 0.62;
          ring(c, 20 + Math.sin(a) * 60, 52, 38, 12, DK);
          line(
            c,
            [
              [20 - Math.sin(a) * 60, 52 - Math.cos(a) * 125],
              [20 + Math.sin(a) * 60, 52],
            ],
            12,
            AL,
          );
          line(
            c,
            [
              [20 - Math.sin(a) * 60, 90],
              [20 - Math.sin(a) * 60, -80],
            ],
            2,
            '#fff6',
          );
          ring(c, 20 - Math.sin(a) * 60, 52 - Math.cos(a) * 125, 40, 4, OR, Math.PI / 2 - a, Math.PI / 2);
        },
        qu: (c, v, u) => {
          ring(c, 26, 46, 40, 12, DK);
          rect(c, 10 - u * 26, -14, 60 + u * 74, 14, '#5a3a26');
          if (u > 0.55) rect(c, -22, -48, 46, 52, '#8d5b32');
          if (u > 0.85) rect(c, -62, 14, 44, 50, '#8d5b32');
        },
      },
    };
  })();
  LPE.N.rez = LPE.N.re;
  LPE.D.rez = LPE.D.re;
  for (const [k, q0] of [
    ['mi', 'si'],
    ['ml', 'a'],
  ]) {
    LPE.N[k] = 'la matière au microscope';
    LPE.D[k] = (c, v, u, t) => {
      const i = v | 0,
        sp = k == 'mi' ? [, , 0, , 'a', 2][i] : [, , , 0, , 2][i];
      if (typeof sp == 'number') return LPE.D.mb(c, sp, 0, t);
      const q = sp || q0,
        [a, b] = Sim.range(S.ty, q);
      v = sp ? 0.45 : D0()[q];
      LPE.D[q](c, v, clamp((v - a) / (b - a), 0, 1), t);
    };
  }
  let PTAB = 'col',
    LP9 = 0;
  function loupe(t) {
    const el = $('loupe'),
      on =
        mode == 'garage' &&
        (tab == 'atelier' || tab == 'vehicule') &&
        psel &&
        par &&
        LPE.D[par] &&
        !!document.querySelector('#pan .dial, #pan .mfi') &&
        !document.body.classList.contains('kb');
    if (el.hidden == !!on) el.hidden = !on;
    if (!on || t - LP9 < 60) return;
    LP9 = t;
    const c = el.firstElementChild.getContext('2d'),
      d = D0(),
      [a, b] = rg(S.ty, par),
      v = d[par] ?? a;
    el.lastElementChild.textContent =
      (par == 're' || par == 'rez') && resV(v) != null
        ? v < 40
          ? "fibres mal collées : ça s'ouvre"
          : v > 48
            ? 'trop de résine : ça fissure'
            : 'bien dosé : ça plie sans casser'
        : LPE.N[par] || '';
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#17191b';
    c.fillRect(0, 0, 220, 220);
    c.translate(110, 110);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    try {
      LPE.D[par](c, v, b > a ? clamp((v - a) / (b - a), 0, 1) : 0.5, calm ? 1 : t / 1000);
    } catch (e) {
      console.error('loupe', par, e);
    }
  }

  /* ---------- tout ce qui bouge dans le garage ---------- */
  const MOT = [],
    SRC = new WeakMap();
  let BKM = null,
    BKF = null,
    FK = null,
    PLN = null,
    WALL = null;
  const exitP = () =>
      CK == 'garage'
        ? [V(1.5, 0, GZ - 0.6), V(4.4, 0, GZ + RM.D - 1), V(6.8, -0.25, GZ + RM.D + 2.6), V(17, -0.29, GZ + RM.D + 5)]
        : [V(RM.W / 2 - 1.5, 0, RM.D / 2 - 1.6), V(RM.W / 2 + 14, -0.2, RM.D / 2 + 1)],
    workP = () => {
      const [x, z] = posV(S.ty);
      return V(x, 0, z);
    },
    sortV = () => (enBaie(S.ty) && CK == 'garage' ? [V(10.65, 0, gat() > 1 ? 8.6 : 7), V(11.4, -0.28, 11.4), V(17, -0.29, GZ + RM.D + 5)] : exitP());
  /* fait rouler un véhicule le long d'un chemin, tourné dans le sens de la marche, et le gare */
  function path(g, P1, rot, done, back) {
    const L = [0];
    for (let i = 1; i < P1.length; i++) L.push(L[i - 1] + P1[i].distanceTo(P1[i - 1]));
    return { g, P: P1, L, s: 0, v: 0, rot, done, back };
  }
  function pathStep(m, dt) {
    const g = typeof m.g == 'function' ? m.g() : m.g,
      E = m.L.at(-1),
      left = E - m.s;
    m.v = Math.min(m.v + dt * 5, 6.2, 0.5 + left * 2.4);
    m.s = Math.min(E, m.s + m.v * dt);
    if (g) {
      let i = 1;
      while (i < m.L.length - 1 && m.L[i] < m.s) i++;
      const a = m.P[i - 1],
        b = m.P[i],
        k = (m.s - m.L[i - 1]) / Math.max(0.001, m.L[i] - m.L[i - 1]);
      g.position.lerpVectors(a, b, k);
      let h = Math.atan2(-(b.z - a.z), b.x - a.x) + (m.back ? Math.PI : 0);
      if (m.rot != null) {
        const q = clamp(1 - left / 2.2, 0, 1);
        h += Math.atan2(Math.sin(m.rot - h), Math.cos(m.rot - h)) * q * q;
      }
      m.h ??= h;
      m.h += Math.atan2(Math.sin(h - m.h), Math.cos(h - m.h)) * Math.min(1, dt * 7);
      g.rotation.set(0, m.h, 0);
      for (const w of g.wheels || []) w.rotation.z -= (m.v / 0.5) * dt;
    }
    SHD = Math.max(SHD, 0.12);
    return m.s >= E - 0.02;
  }
  function motTick(dt) {
    for (const m of [...MOT])
      if (pathStep(m, dt)) {
        MOT.splice(MOT.indexOf(m), 1);
        m.done?.();
      }
    if (BKM) {
      if (pathStep(BKM, dt)) {
        const d = BKM.done;
        BKM = null;
        if (bk) pose(bk);
        d?.();
      }
    }
  }
  function rollOut(g) {
    if (calm || !g.parent) return World.trash(g);
    if (g.rider) g.rider.visible = true;
    if (g.stand) g.stand.visible = false;
    MOT.push(path(g, [g.position.clone(), ...exitP()], null, () => World.trash(g)));
  }
  /* le véhicule de travail arrive de quelque part : la rue, sa place, ou le client qui l'a essayé */
  function comeIn(from) {
    if (calm || mode != 'garage' || spot != 'garage' || !RM) return;
    const w = workP(),
      P1 = from
        ? [from.clone(), enBaie(S.ty) ? V(9.6, 0, Math.max(6.6, from.z * 0.6)) : V((from.x + w.x) / 2 + 1, 0, (from.z + w.z) / 2 + 0.8), w]
        : [...sortV().reverse(), w];
    BKM = path(() => bk, P1, posV(S.ty)[2]);
  }
  function goOut() {
    if (calm || spot != 'garage' || !bk) return;
    BKM = path(
      () => bk,
      [workP(), ...sortV()],
      null,
      () => {
        if (bk && S.prest) bk.visible = false;
      },
    );
    BKM.out = 1;
  }
  /* l'accueil est dehors, devant le garage : personne n'entre dans la zone de travail */
  const DX0 = 2.1,
    frontZ = () => GZ + S.gar.h * Remise.CS,
    yardP = (i) => V(-3.9, -0.29, frontZ() + 1.9 + i * 3.1);
  let QU = [],
    DSK = null;
  const demands = () =>
    [
      ...S.park.filter((p) => p.fs?.of).map((p) => ({ k: 'v' + (p.frame.nm || p.eng?.id || '') + p.frame.ty, s: 'vente', n: vname(p) })),
      ...S.board.filter((k) => CL(k)).map((k) => ({ k: 'c' + k, s: 'cmd', n: CL(k).n.split(',')[0] })),
      ...(S.rl || []).map((q) => ({ k: 'r' + q.id, s: 'rep', n: q.who })),
    ].slice(0, 8);
  function desk() {
    const z = frontZ();
    if (DSK?.z == z && DSK.g.parent) return;
    if (DSK) World.trash(DSK.g);
    const g = World.accueil();
    g.position.set(DX0, -0.29, z + 1.45);
    G.scene.add(g);
    DSK = { g, z };
    VIEW.clients = [V(DX0 - 0.1, 0.75, z + 2.5), 0.98, 1.12, 10.5];
    QU = [];
    SHD = 1;
  }
  function people(dt) {
    desk();
    FK ??= World.folk(G.scene, 12, 1);
    FK.begin();
    const z = DSK.z,
      L = demands(),
      y = -0.29,
      far = V(13, y, z + 5.6);
    let mv = false;
    for (const q of QU)
      if (!q.out && !L.some((d) => d.k == q.k)) {
        q.out = 1;
        q.fast =
          S.sold.some((o) => 'c' + o.k == q.k) || (q.k[0] == 'r' && S.park.concat({ frame: S.frame }).some((p) => 'r' + p.frame?.rep?.id == q.k));
      }
    for (const d of L)
      if (!QU.some((q) => q.k == d.k && !q.out))
        QU.push({ ...d, p: people.on ? far.clone() : null, i: (d.k.length * 7 + d.k.charCodeAt(d.k.length - 1) * 3) % 12, w: 0 });
    people.on = 1;
    let n = 0;
    for (const q of [...QU]) {
      const slot = q.out ? null : n++,
        to = q.out ? far : V(DX0 + (slot % 2 ? 0.1 : -0.06), y, z + 2.45 + slot * 0.82);
      q.p ??= to.clone();
      const d = to.clone().sub(q.p),
        l = d.length();
      if (q.out && (q.fast || l < 0.4 || calm)) {
        QU.splice(QU.indexOf(q), 1);
        continue;
      }
      if (calm) q.p.copy(to);
      else if (l > 0.04) {
        q.p.addScaledVector(d, Math.min(1, (dt * 1.7) / l));
        q.w += dt * 6.5;
        mv = true;
        q.a = Math.atan2(-d.z, d.x);
      } else q.a = Math.PI / 2;
      q.h = (q.h ?? q.a) + Math.atan2(Math.sin(q.a - (q.h ?? q.a)), Math.cos(q.a - (q.h ?? q.a))) * Math.min(1, dt * 6);
      FK.add(q.p.x, y, q.p.z, q.h + (l > 0.04 ? 0 : Math.sin(S.t * 0.4 + q.i) * 0.12), q.i, l > 0.04 ? q.w : S.t * 1.3 + q.i, l > 0.04 ? 0.8 : 0, 0);
    }
    FK.add(DX0 + 0.1, y, z + 0.72, -Math.PI / 2 + Math.sin(S.t * 0.5) * 0.15, 13, S.t * 1.5, 0, 0);
    if (DSK.g.visible == (tab == 'vehicule')) {
      DSK.g.visible = tab != 'vehicule';
      SHD = Math.max(SHD, 0.3);
    }
    if (tab == 'vehicule') FK.begin();
    FK.end();
    if (mv) SHD = Math.max(SHD, 0.1);
  }
  /* toucher quelqu'un ouvre sa demande */
  function tapQueue(e) {
    ray.setFromCamera(ndc(e), cam);
    const o = ray.ray;
    let b = null,
      bd = 0.55;
    for (const q of QU)
      if (!q.out && q.p) {
        const c = q.p.clone();
        c.y += 0.85;
        const d = o.distanceToPoint(c);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
    if (!b) return false;
    SG.clients = b.s;
    goTo('clients');
    const L = [...document.querySelectorAll('#pan .lg')].find((x) => x.textContent.includes(b.n));
    if (L && L.getAttribute('aria-expanded') != 'true') L.click();
    L?.scrollIntoView({ block: 'nearest' });
    return true;
  }
  /* chaque mise au point laisse un plan au mur */
  function plans() {
    const n = Math.min(44, Object.keys(S.tech || {}).filter((k) => S.tech[k]).length + Object.keys(S.mods || {}).length);
    if (!PLN) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 96;
      const x = c.getContext('2d');
      x.fillStyle = '#2f5f8f';
      x.fillRect(0, 0, 128, 96);
      x.strokeStyle = '#ffffff30';
      for (let i = 0; i < 16; i++) {
        x.strokeRect(i * 8, 0, 8, 96);
        x.strokeRect(0, i * 8, 128, 8);
      }
      x.strokeStyle = '#e8f2fa';
      x.lineWidth = 2;
      x.strokeRect(6, 6, 116, 84);
      x.beginPath();
      x.arc(44, 46, 20, 0, 7);
      x.stroke();
      x.beginPath();
      x.arc(44, 46, 8, 0, 7);
      x.moveTo(44, 14);
      x.lineTo(44, 80);
      x.moveTo(12, 46);
      x.lineTo(78, 46);
      x.rect(82, 24, 28, 44);
      x.stroke();
      for (let i = 0; i < 4; i++) x.strokeRect(78, 28 + i * 10, 36, 3);
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      PLN = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.58, 0.43), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), 44);
      PLN.receiveShadow = true;
      PLN.frustumCulled = false;
      G.scene.add(PLN);
    }
    if (PLN.n == n + '.' + S.gar.h) return;
    PLN.n = n + '.' + S.gar.h;
    const M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const r = Plus.sr(i * 7.3) - 0.5;
      if (i < 9)
        M.makeRotationY(Math.PI / 2)
          .multiply(World.T(0, 0, 0, 0, 0, r * 0.12))
          .setPosition(-5.965, 3.62 + (i % 2) * 0.5, 0.45 + (i >> 1) * 0.72 + r * 0.1);
      else {
        const j = i - 9;
        M.makeRotationY(Math.PI / 2)
          .multiply(World.T(0, 0, 0, 0, 0, r * 0.12))
          .setPosition(-5.965, 3.32 + (j % 2) * 0.5, GZ + 0.7 + (j >> 1) * 0.7);
      }
      PLN.setMatrixAt(i, M);
    }
    PLN.count = n;
    PLN.instanceMatrix.needsUpdate = true;
  }
  /* les outils achetés prennent leur place au mur et sur l'établi */
  const TLS = {
    mesure(b, W) {
      W.box(b, 'steel', 0.5, 0.03, 0.05, W.T(-2.5, 1.5, -3.25, 0, 0.3));
      W.box(b, 'steel', 0.05, 0.03, 0.2, W.T(-2.7, 1.5, -3.13, 0, 0.3));
      W.box(b, 'steel', 0.05, 0.03, 0.17, W.T(-2.52, 1.5, -3.18, 0, 0.3));
      for (let i = 0; i < 4; i++) {
        W.box(b, 'metal', 0.035, 0.3, 0.012, W.T(-2.75 + i * 0.1, 3.02, -4.38), 0.003);
        W.cyl(b, 'wood', 0.022, 0.13, W.T(-2.75 + i * 0.1, 2.82, -4.38));
      }
    },
    tours(b, W) {
      W.cyl(b, 'dark', 0.2, 0.07, W.T(-1.35, 3.35, -4.42, Math.PI / 2));
      W.cyl(b, 'white', 0.175, 0.02, W.T(-1.35, 3.35, -4.375, Math.PI / 2));
      W.box(b, 'red', 0.015, 0.15, 0.01, W.T(-1.31, 3.4, -4.36, 0, 0, -0.6), 0.002);
    },
    thermo(b, W) {
      W.box(b, 'wood', 0.14, 0.62, 0.03, W.T(-0.85, 3.3, -4.44), 0.01);
      W.cyl(b, 'white', 0.022, 0.5, W.T(-0.85, 3.33, -4.41));
      W.cyl(b, 'red', 0.013, 0.3, W.T(-0.85, 3.23, -4.395));
      W.ball(b, 'red', -0.85, 3.06, -4.4, 0.035, 0.035, 0.025);
    },
    classeur(b, W) {
      for (let i = 0; i < 6; i++)
        W.box(b, ['red', 'body', 'body2'][i % 3], 0.1, 0.42, 0.34, W.T(3.72 + i * 0.115, 1.69, 3.24, 0, 0, i == 5 ? -0.18 : 0), 0.01);
    },
    metal(b, W) {
      W.box(b, 'wood', 0.95, 0.05, 0.3, W.T(1.62, 3.42, -4.3), 0.01);
      ['steel', 'gold', 'copper', 'raw', 'dark'].forEach((r, i) => W.box(b, r, 0.12, 0.16, 0.16, W.T(1.26 + i * 0.18, 3.53, -4.3), 0.015));
      W.cyl(b, 'dark', 0.1, 0.04, W.T(-1.3, 1.49, -3.75));
      W.bar(b, 'dark', W.V(-1.36, 1.5, -3.82), W.V(-1.36, 1.84, -3.82), 0.025);
      W.cyl(b, 'white', 0.04, 0.26, W.T(-1.29, 1.78, -3.72, 0.5));
    },
    endur(b, W) {
      W.box(b, 'body2', 0.34, 0.5, 0.16, W.T(1.75, 2.72, -4.38), 0.02);
      W.cyl(b, 'white', 0.12, 0.02, W.T(1.75, 2.8, -4.29, Math.PI / 2));
      for (const x of [-0.08, 0, 0.08]) W.cyl(b, 'red', 0.022, 0.03, W.T(1.75 + x, 2.57, -4.29, Math.PI / 2));
    },
    souff(b, W) {
      W.tor(b, 'body', 0.55, 0.07, W.T(-5.85, 3.55, 3.75, 0, Math.PI / 2));
      for (let i = 0; i < 5; i++)
        W.box(b, 'steel', 0.03, 0.44, 0.18, W.T(-5.85, 3.55 + Math.cos(i * 1.257) * 0.27, 3.75 + Math.sin(i * 1.257) * 0.27, i * 1.257, 0.4), 0.01);
      W.cyl(b, 'dark', 0.1, 0.2, W.T(-5.85, 3.55, 3.75, 0, 0, Math.PI / 2));
    },
    turb(b, W) {
      W.tor(b, 'raw', 0.16, 0.08, W.T(1.72, 1.92, -4.32));
      W.cyl(b, 'copper', 0.14, 0.16, W.T(1.72, 1.92, -4.24, Math.PI / 2));
      W.box(b, 'dark', 0.5, 0.5, 0.03, W.T(1.72, 1.92, -4.43), 0.01);
    },
    hyb(b, W) {
      W.box(b, 'white', 0.56, 0.95, 0.2, W.T(1.72, 1.0, -4.38), 0.02);
      W.box(b, 'gold', 0.2, 0.2, 0.02, W.T(1.72, 1.15, -4.27), 0.01);
      for (const x of [-0.12, 0, 0.12])
        W.pipe(b, 'cable', [W.V(1.72 + x, 0.55, -4.34), W.V(1.72 + x, 0.25, -4.3), W.V(1.5 + x, 0.03, -4.1), W.V(1.1 + x, 0.03, -3.7)], 0.02);
    },
  };
  function wallTools() {
    const k = Object.keys(TLS)
      .filter((k) => S.own[k])
      .join();
    if (WALL?.k == k) return;
    if (WALL) World.trash(WALL);
    WALL = new THREE.Group();
    const b = World.grp(WALL);
    for (const q of k.split(',')) TLS[q]?.(b, World);
    World.bake(WALL);
    WALL.k = k;
    G.scene.add(WALL);
    SHD = Math.max(SHD, 0.4);
  }
  /* moteur ouvert : chaque pièce a la tête de son usure */
  const WM = new Map(),
    worn = (r, l) => {
      const k = r + l;
      if (!WM.has(k)) {
        const m = World.mats[r],
          c = (m.userData?.u?.c1?.value || m.color || new THREE.Color(0x999999))
            .clone()
            .lerp(new THREE.Color(l > 2 ? 0x1a120c : 0x3a2616), [0, 0.34, 0.66, 0.86, 0.94][l]);
        WM.set(
          k,
          new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.7 + l * 0.07,
            metalness: Math.max(0, 0.5 - l * 0.12),
            envMap: World.env,
            envMapIntensity: 0.2,
          }),
        );
      }
      return WM.get(k);
    };
  function wearLook() {
    DP = dpe(S.eng?.set.en);
    if (!be || !(tab == 'atelier' && dem() && S.eng)) return;
    const w = S.eng.w,
      M1 = S.eng.set.en ? dpe(S.eng.set.en) : { piston: 'p', cyl: 'p', crank: 'k', plug: 'b', sprocket: 'h' };
    for (const k in M1) {
      const g = be.parts[k],
        x = w[M1[k]],
        l = x < 0.15 ? 0 : x < 0.4 ? 1 : x < 0.7 ? 2 : x < 1 ? 3 : 4;
      if (!g) continue;
      g.traverse((m) => {
        if (m.isMesh && m.userData.r) {
          m.userData.m0 ??= m.material;
          m.material = l ? worn(m.userData.r, l) : m.userData.m0;
        }
      });
      if (l == 4 && k != 'cyl' && !g.cr) {
        g.cr = 1;
        const b = World.grp(g),
          c = g.an;
        for (let i = 0; i < 5; i++)
          World.box(
            b,
            'dark',
            0.1,
            0.02,
            0.34,
            World.T(c.x - 0.16 + i * 0.075, c.y + (i % 2 ? 0.035 : -0.035), c.z + 0.02, 0, 0, i % 2 ? 0.75 : -0.75),
            0.003,
          );
        if (k == 'piston') World.cyl(b, 'dark', 0.055, 0.03, World.T(c.x + 0.03, c.y + 0.1, c.z + 0.02));
        World.bake(b);
      }
    }
  }
  /* l'argent qui entre et qui sort se voit */
  let PSUM = 0,
    PT9 = 0; /* partie libre : de quoi tout essayer sans attendre. Les deux réglages s'éteignent dans les options */
  const infi = () => !!S.libre && S.inf !== 0;
  function libTick() {
    if (S.inf !== 0 && S.money != 1e9) S.money = 1e9;
    if (S.ins === 0) return;
    const t = S.t;
    for (const b of S.ter?.b || []) if (b.t1 > t) b.t1 = t;
    if (S.gax?.t1 > t) S.gax.t1 = t;
    if (S.lab?.end > t + 0.5) S.lab.end = t + 0.5;
    for (const f of [S.frame, ...S.park.map((p) => p.frame)]) if (f?.rj?.t > 0.5) f.rj.t = 0.5;
    for (const F of S.facs || []) for (const p of F.eq || []) if (p.fo?.t > 0.5) p.fo.t = 0.5;
  }
  function popMoney(n) {
    PSUM += n;
    if (PT9) return;
    PT9 = setTimeout(() => {
      PT9 = 0;
      const v = Math.round(PSUM);
      PSUM = 0;
      if (!v || document.hidden) return;
      const d = document.createElement('span');
      d.className = 'pop ' + (v < 0 ? 'up' : 'dn');
      d.textContent = (v < 0 ? '+' : '−') + eur(Math.abs(v));
      $('g3').append(d);
      setTimeout(() => d.remove(), 1500);
    }, 160);
  }

  const vkey = (p) =>
    (p.frame.an ? rsN(p.frame) + 'a' : '') +
    p.frame.ty +
    p.frame.col +
    (p.frame.lv || 0) +
    '.' +
    (p.frame.no || 0) +
    '.' +
    (p.frame.c2 || 0) +
    (p.eng ? p.eng.id + '.' + p.eng.km.toFixed(0) : '-') +
    (p.frame.rep?.id || '') +
    (p.frame.pv ? 'p' : '');

  function drawRem(dt) {
    if (CK != 'remise') useCtx('remise');
    if (!RM) remInit();
    remSync();
    marks(tab == 'amen');
    for (const [e, g] of RI)
      if (e.k == 'po' && g.userData.w) {
        const q = inSlot(e),
          on = q?.eng && worst(q);
        g.userData.w.userData.arm.rotation.z = on && !calm ? 0.7 + Math.sin(S.t * 5) * 0.16 : -1.2;
      }
    if (CK == 'remise' && S.fot?.length) {
      const G9 = (RM.fot ??= (() => {
        const g = new THREE.Group();
        RM.scene.add(g);
        return g;
      })());
      S.fot.forEach((f, i) => {
        const src = lShot(f.ty, Sim.full(f.ty, f.set), { col: f.col, c2: f.c2, no: f.no }, f.lv | 0);
        let m = G9.children[i];
        if (!m) {
          m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.92), new THREE.MeshStandardMaterial({ color: 0xd9dcd6, roughness: 0.8 }));
          const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.08, 0.06), World.mats.wood);
          b.position.z = -0.035;
          m.add(b);
          m.rotation.y = Math.PI / 2;
          m.position.set(-RM.W / 2 - 0.44, 2.05, -RM.D / 2 + 1.2 + i * 1.62);
          G9.add(m);
          RM.shade();
        }
        m.visible = m.position.z < RM.D / 2 - 4.4;
        if (!src.startsWith('data:image/gif') && m.src !== src) {
          m.src = src;
          const im = new Image();
          im.onload = () => {
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 190;
            const x = c.getContext('2d'),
              g = x.createLinearGradient(0, 0, 0, 190);
            g.addColorStop(0, '#cfd8da');
            g.addColorStop(0.62, '#e9e5d8');
            g.addColorStop(0.63, '#a89f8c');
            g.addColorStop(1, '#8c8474');
            x.fillStyle = g;
            x.fillRect(0, 0, 256, 190);
            const k = Math.min(230 / im.width, 165 / im.height);
            x.drawImage(im, 128 - (im.width * k) / 2, 98 - (im.height * k) / 2, im.width * k, im.height * k);
            const t = new THREE.CanvasTexture(c);
            t.colorSpace = THREE.SRGBColorSpace;
            m.material.map = t;
            m.material.color.set(0xffffff);
            m.material.needsUpdate = true;
          };
          im.src = src;
        }
      });
    }
    /* portes ouvertes : des visiteurs se promènent entre les véhicules */
    if (S.po && !RC) {
      RC = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const g = new THREE.Group(),
          b = World.grp(g);
        World.person(b, World.T(), i * 2 + 1, { lo: 1 });
        World.bake(g);
        g.position.set(rand(-0.42, 0.42) * RM.W, 0, rand(-0.38, 0.44) * RM.D);
        g.to = g.position.clone();
        g.w = rand(0, 5);
        RC.add(g);
      }
      RM.scene.add(RC);
    }
    if (!S.po && RC) {
      World.trash(RC);
      RC = null;
      RM.shade();
    }
    if (RC)
      for (const g of RC.children) {
        g.w -= dt;
        const d = g.to.clone().sub(g.position),
          l = d.length();
        if (l > 0.1) {
          g.position.addScaledVector(d, Math.min(1, (dt * 0.9) / l));
          const a = Math.atan2(-d.z, d.x);
          g.rotation.y += Math.atan2(Math.sin(a - g.rotation.y), Math.cos(a - g.rotation.y)) * Math.min(1, dt * 6);
          if (!calm) {
            g.position.y = Math.abs(Math.sin(S.t * 6 + g.id)) * 0.035;
            g.rotation.z = Math.sin(S.t * 6 + g.id) * 0.025;
          }
        } else if (g.w < 0) {
          g.w = rand(3, 9);
          const L = [...RV.values()],
            o = L[(Math.random() * L.length) | 0];
          if (o && Math.random() < 0.8) {
            const a = rand(0, 6.3);
            g.to.set(
              clamp(o.g.position.x + Math.cos(a) * 2.6, -RM.W / 2 + 0.5, RM.W / 2 - 0.5),
              0,
              clamp(o.g.position.z + Math.sin(a) * 2.2, -RM.D / 2 + 0.5, RM.D / 2 - 0.4),
            );
          } else g.to.set(rand(-0.44, 0.44) * RM.W, 0, rand(-0.4, 0.44) * RM.D);
        }
      }
    World.wx.mud.value = World.wx.wet.value = 0;
    if (RC) RM.shade();
    World.SUN.u.wet.value = rainK();
    R.toneMappingExposure = RM.look((state.F.value + state.W.value) / 2, night() * (tab ? 0.5 : 1));
    FX.render(RM.scene, cam, { rad: 1, ka: 1.25, sat: 1.12, kb: 0.34, th: 2, t: S.t, vg: 0.34 });
  }
  const rb = () => (spot == 'remise' || spot == 'garage') && tab == 'amen' && (!!MV || (!!tool && tool != 'del')) && mode == 'garage',
    rcell = (e) => {
      ray.setFromCamera(ndc(e), cam);
      const p = ray.ray.intersectPlane(ground, V(0, 0, 0));
      return p && RM.at(p);
    };
  /* un véhicule se prend au doigt, se soulève et se repose où l'on veut */
  let MVO = null,
    MVG = 0;
  function prendre(p) {
    MV = SP0 = p;
    MVO = null;
    tool = sel = null;
    tr = slotOf(p)?.r || 0;
    RP = null;
  }
  function grabV(e) {
    if (tab != 'amen' || tool || mode != 'garage' || (spot != 'garage' && spot != 'remise')) return;
    const c0 = rcell(e),
      v =
        hitV(e) ||
        S.park.find((p) => {
          const q = slotOf(p);
          return c0 && q && AU(q) && RGC().e.includes(q) && Remise.cover(q, ...c0);
        });
    if (!v) return;
    if (RV.get(v)?.mv) return;
    if (mPris(v)) return say(mPris(v) + ' travaille dessus.', 1);
    const n = v != MV;
    prendre(v);
    MVG = n;
    const c = rcell(e),
      q = slotOf(v);
    if (c && q && AU(q)) MVO = [c[0] - q.x, c[1] - q.y];
    Snd.fx('tap');
    if (n) draw();
  }
  function vprev(e) {
    RP = null;
    if (moved < 9) return;
    const c = rcell(e),
      R = RGC(),
      o = RV.get(MV),
      ty = MV.frame.ty,
      k = solK(ty),
      me = slotOf(MV);
    if (!c || !o) return;
    let it = R.e.find((q) => q != me && Remise.cover(q, ...c));
    if (it && AU(it) && it.k != k) it = null;
    if (it && fitS(it, ty)) RP = { st: it, k: it.k, x: it.x, y: it.y, r: it.r, ok: true };
    else {
      const [w, h] = Remise.size(k, tr),
        d = MVO || [w >> 1, h >> 1],
        x = clamp(c[0] - d[0], 0, R.w - w),
        y = clamp(c[1] - d[1], 0, R.h - h);
      RP = { k, x, y, r: tr, ok: x >= 0 && y >= 0 && Remise.free(R, k, x, y, tr, me) };
    }
    const p = RM.cen(RP);
    o.g.position.lerp(V(p.x, 0.3, p.z), 0.55);
    o.g.rotation.y = RM.ang(RP);
    o.e = '';
    SHD = Math.max(SHD, 0.2);
  }
  function vplace() {
    const q = RP,
      p = MV,
      R = RGC();
    RP = null;
    MVO = null;
    if (!q) return draw();
    if (!q.ok) {
      Snd.fx('bad');
      say('Il ne tient pas là.', 1);
      return draw();
    }
    const me = slotOf(p),
      was = me && { k: me.k, x: me.x, y: me.y, r: me.r };
    if (q.st) {
      const o = inSlot(q.st);
      p.sl = q.st.id;
      if (o && o != p) {
        delete o.sl;
        if (me && fitS(me, o.frame.ty)) o.sl = me.id;
      }
    } else if (me && AU(me) && R.e.includes(me)) Object.assign(me, { x: q.x, y: q.y, r: q.r });
    else {
      delete p.sl;
      purge();
      poseSol(p, R, { k: q.k, x: q.x, y: q.y, r: q.r });
    }
    stock();
    RM.shade();
    Snd.fx('clunk');
    MV = null;
    save();
    draw();
  }
  function rprev(e) {
    if (MV) return vprev(e);
    const c = rcell(e);
    RP = null;
    if (RPM) RPM.visible = false;
    if (!c) return;
    const [w, h] = Remise.size(tool, tr),
      x = clamp(c[0] - (w >> 1), 0, RGC().w - w),
      y = clamp(c[1] - (h >> 1), 0, RGC().h - h);
    RP = { k: tool, x, y, ok: Remise.free(RGC(), tool, x, y, tr) && S.money >= Remise.K[tool].c };
    if (RPK != tool || !RPM) {
      if (RPM) World.trash(RPM);
      RPM = Remise.item(tool);
      World.ghost(RPM);
      RM.scene.add(RPM);
      RPK = tool;
    }
    RPM.visible = true;
    const q = { k: tool, x, y, r: tr };
    RPM.position.copy(RM.cen(q));
    RPM.position.y = 0.02;
    RPM.rotation.y = RM.ang(q);
  }
  let RPV = null;
  function rplace() {
    if (MV) return vplace();
    const q = RP;
    RP = null;
    if (RPM) RPM.visible = false;
    if (!q) return;
    if (!q.ok) {
      Snd.fx('bad');
      return say(
        S.money < Remise.K[q.k].c
          ? 'Il manque ' + eur(Remise.K[q.k].c - S.money) + '.'
          : RGC().e.some(
                (e) =>
                  AU(e) &&
                  [0, 1, 2, 3].some((i) => {
                    const [w, h] = Remise.size(q.k, tr);
                    return Remise.cover(e, q.x + (i % 2 ? w - 1 : 0), q.y + (i > 1 ? h - 1 : 0));
                  }),
              )
            ? "Un véhicule est garé là : fais-le glisser ailleurs d'abord."
            : 'Ça ne tient pas là.',
        1,
      );
    }
    pay(Remise.K[q.k].c);
    const e = { k: q.k, x: q.x, y: q.y, r: tr, id: nid(RGC()) };
    RGC().e.push(e);
    remMesh(e);
    if (RPV && S.park.includes(RPV) && Remise.K[e.k].v && fitS(e, RPV.frame.ty)) {
      delete RPV.sl;
      purge();
      RPV.sl = e.id;
    }
    RPV = null;
    stock();
    Snd.fx('clunk');
    save();
    draw();
  }
  function tapRem(e) {
    const v0 = !MV && tab != 'amen' && hitV(e);
    if (v0 && isB(slotOf(v0) || {})) {
      goTo('mec');
      return true;
    }
    if (v0) {
      showV(v0);
      return true;
    }
    const c = rcell(e),
      it = c && RGC().e.find((q) => Remise.cover(q, ...c));
    if (spot == 'garage' && !c && !MV) return false;
    if (tab == 'amen') {
      sel = it && !AU(it) ? it : null;
      tool = null;
      Snd.fx('tap');
      return draw();
    }
    if (!it) return;
    if (isB(it) && spot == 'garage') {
      goTo('mec');
      return true;
    }
    const p = inSlot(it);
    if (p) {
      showV(p);
      return true;
    }
    if (AU(it)) return;
    sel = it;
    openTab('amen');
    sel = it;
    if (spot == 'garage') garView();
    draw();
    return true;
  }
  function showV(p) {
    SP0 = p;
    const e = slotOf(p) || { k: 'pl' },
      o1 = RV.get(p);
    if (o1 && RM && (spot == 'remise' || spot == 'garage')) {
      const c = o1.g.position.clone().setY(0);
      VIEW.place = [V(c.x, e.k == 'po' ? 1.5 : 0.8, c.z), e.k == 'po' || e.k == 'la' ? 0.5 : 0.62, 1.1, big(p.frame.ty) ? 12.5 : 7];
      openTab('place');
    } else {
      SG.clients = 'vente';
      goTo('clients');
    }
  }
  function remBuy() {
    const i = S.rem ? S.rem.lv : 0,
      q = Remise.LV[i];
    if (!q || S.money < q[1]) return;
    pay(q[1]);
    if (S.rem) {
      S.rem.lv++;
      S.rem.w = q[2];
      S.rem.h = q[3];
    } else S.rem = { lv: 1, w: q[2], h: q[3], e: [], n: 0 };
    delete CTX.remise;
    if (CK == 'remise') CK = '';
    Snd.fx('done');
    say(i ? "L'entrepôt est agrandi." : "L'entrepôt est à toi. Il est vide : à toi de l'aménager.", 0, 7000);
    save();
    move('remise');
    if (!i) openTab('amen');
  }
  const remCard = () => {
    const i = S.rem ? S.rem.lv : 0,
      q = Remise.LV[i];
    return q
      ? `<div class="fiche solo"><h3>${q[0]}<span>${eur(q[1])}</span></h3><p>${q[4]} ${q[2]} × ${q[3]} cases.</p>${btn('rbuy', S.rem ? "Agrandir l'entrepôt" : "Acheter l'entrepôt", { go: S.money >= q[1], off: S.money < q[1] })}${S.money < q[1] ? `<p class="d s">Il manque ${eur(q[1] - S.money)}.</p>` : ''}</div>`
      : '';
  };
  /* pont, lavage et pluie agissent pendant que tu joues */
  const worst = (p) => {
    const w = p.eng?.w;
    if (!w || p.eng.todo?.length) return null;
    const k = Object.keys(w)
      .filter((k) => w[k] > 0.15)
      .sort((a, b) => w[b] - w[a])[0];
    return k || null;
  };
  /* ce qui donne envie de pousser la porte */
  const decoK = () => {
    const n = {};
    for (const e of ALLE()) n[e.k] = (n[e.k] || 0) + 1;
    const f = (k, v) => (n[k] ? v * (1 + 0.3 * Math.min(2, n[k] - 1)) : 0);
    return Math.min(0.8, f('vt', 0.08 + 0.012 * Math.min(18, cupsN())) + f('sa', 0.16) + f('en', 0.22) + f('pn', 0.03));
  };
  const eclaire = (e) =>
    !!e &&
    [S.gar, S.rem].some(
      (R) =>
        R?.e.includes(e) &&
        R.e.some((q) => {
          if (q.k != 'sp') return false;
          const [w, h] = Remise.size(e.k, e.r);
          return q.x >= e.x - 1 && q.x <= e.x + w && q.y >= e.y - 1 && q.y <= e.y + h;
        }),
    );
  /* banc à rouleaux et marbre travaillent tout seuls */
  function postes() {
    for (const e of ALLE()) {
      const p = (e.k == 'ba' || e.k == 'ma') && inSlot(e);
      if (!p || p.out) continue;
      if (e.k == 'ma' && !p.frame.rep) {
        const f = p.frame,
          c = Math.round(redC(f) * 0.5);
        if (f.dg && !f.rd && dsum(f) > 0.02 && S.money >= c) {
          pay(c);
          f.rd = 1;
          say(vname(p) + ' est sur le marbre : la tôle se redresse, ' + eur(c) + '.', 1);
          save();
        }
      }
      if (e.k == 'ba' && p.eng && !p.eng.todo.length && !Sim.broken(p.eng.w) && p.eng.mes?.id !== p.eng.id && !postes.w) {
        postes.w = 1;
        const q = p.eng;
        later(Sim.useG(q.ty, q.real, q.w, Sim.ROUTE.mixte, 12, 40), (o) => {
          postes.w = 0;
          q.mes = { id: q.id, v: o.flat, h: o.hill, c: o.conso, ...(o.en ? { en: o.en, k: o.kwh, r: o.ray } : {}) };
          know(1);
          Snd.fx('done');
          say(vname(p) + ' au banc : ' + mesD(q.mes) + '.', 0, 7000);
          save();
          if (mode == 'garage' && tab == 'place') draw();
        });
      }
    }
  }
  function remTick(dt) {
    if ((postes.t = (postes.t || 0) - dt) < 0) {
      postes.t = 3;
      postes();
      const n9 = cupsN();
      if (World.TK.cup !== n9) {
        World.TK.cup = n9;
        for (const [e, g] of [...RI])
          if (e.k == 'vt') {
            World.trash(g);
            RI.delete(e);
            remMesh(e);
          }
      }
    }
    if ((S.rmt = (S.rmt || 0) - dt) < 0) {
      S.rmt = 18;
      for (const e of slots())
        if (e.k == 'po') {
          const p = inSlot(e),
            k = p && worst(p);
          if (k) {
            const c = Math.round(pcE(p.frame.ty, k, p.eng?.set) * 1.2);
            if (S.money >= c) {
              pay(c);
              p.eng.w[k] = 0;
              if (k == 'p') p.eng.c = {};
              say(
                'Le mécanicien a changé : ' + PIN(k, p.eng?.set.en).toLowerCase() + ', ' + eur(c) + '. ' + (worst(p) ? '' : vname(p) + ' : fini.'),
                1,
              );
              if (tab == 'place') draw();
              save();
            }
          }
        }
    }
    for (const p of S.park) {
      const e = slotOf(p);
      if (e?.k == 'la') p.frame.mud = Math.max(0, (p.frame.mud || 0) - dt * 0.06);
      else if (!e && rainK() > 0.3) p.frame.mud = Math.min(0.8, (p.frame.mud || 0) + dt * 0.0012);
    }
  }

  /* ---------- réparations pour les particuliers ---------- */
  const gd = (ty, t) => t.replace(/\{([^|]*)\|([^}]*)\}/g, ty == 'velo' ? '$1' : '$2');
  /* p : pièce touchée ; r : réglage en cause ; g : résultat attendu quand rien n'est cassé */
  const FAULT = [
    {
      p: 'p',
      t: [
        "{Il|Elle} fume bleu, et {il|elle} n'a plus de jus.",
        'Il faut {le|la} pousser dans les côtes, maintenant.',
        "Je remets de l'huile plus souvent que de l'essence.",
      ],
    },
    {
      p: 'k',
      t: [
        'Ça gronde en bas, et ça me remonte dans les pieds.',
        "{Il|Elle} vibre tellement que j'ai perdu un rétroviseur.",
        "On dirait qu'il y a un moulin à café là-dedans.",
      ],
    },
    {
      p: 'b',
      c: 'cold',
      t: [
        '{Il|Elle} démarre une fois sur trois, et seulement pour les autres.',
        "{Il|Elle} tousse le matin. Moi aussi, mais là ça m'inquiète.",
        'Ça broute, ça repart, ça broute. Au feu, tout le monde me regarde.',
      ],
    },
    {
      p: 'h',
      t: [
        "Quand j'accélère, ça saute et ça claque derrière.",
        "{Il|Elle} s'emballe, mais on n'avance pas.",
        "J'ai semé des petits bouts de métal sur la route.",
      ],
    },
    {
      p: 't',
      c: 'slip',
      t: [
        '{Il part tout seul|Elle part toute seule} dans les virages.',
        "Ça flotte. J'ai peur dès que c'est mouillé.",
        "Mon cousin dit que les pneus, c'est comme le crâne : lisse, c'est foutu.",
      ],
    },
    {
      p: 's',
      t: [
        '{Il|Elle} grince à chaque bosse, et {il|elle} tire à gauche.',
        "J'ai entendu un crac en passant le trottoir.",
        'Depuis le fossé, {il|elle} roule un peu en crabe.',
      ],
    },
    {
      p: 'p',
      r: { c: [3.6, 4] },
      c: 'knock',
      t: [
        'Ça tapait dans la montée, comme des billes. Puis plus rien.',
        "On m'a dit que la compression, plus y en avait, mieux c'était. {Il s'est arrêté|Elle s'est arrêtée} net.",
      ],
    },
    {
      p: 'p',
      r: { mi: [1, 1], jp: [-0.03, -0.025], f: [-4, -4] },
      c: 'hot',
      t: [
        "Une odeur de fer à repasser, et {il s'est bloqué|elle s'est bloquée} en haut du col.",
        '{Il|Elle} marche très bien dix minutes. La onzième, {il|elle} serre.',
      ],
    },
    { p: 'p', r: { mb: [1, 1], c: [2.2, 2.6] }, c: 'knock', t: ["Un ami m'a monté un bloc « de compétition ». La compétition n'a pas duré."] },
    { p: 'k', r: { ml: [2, 2], r: [900, 1300] }, t: ["Un claquement sec, et le moteur est parti en morceaux. On me l'avait pourtant « renforcé »."] },
    {
      p: 'k',
      r: { r: [2900, 3400] },
      c: 'rev',
      t: [
        'Mon beau-frère a débridé le moteur. {Il|Elle} hurlait bien. {Il|Elle} ne hurle plus.',
        "Mon fils l'a {réglé|réglée} « comme les vrais ». Voilà le résultat.",
      ],
    },
    { p: 'k', r: { ml: [1, 1], r: [1400, 1800] }, t: ['Le vilebrequin a déjà été changé deux fois. Et rebelote.'] },
    { p: 's', r: { sp: [-2.9, -2.6] }, t: ["{Il s'est cassé|Elle s'est cassée} au milieu. Je charge un peu, d'accord. Mais quand même."] },
    { p: 's', r: { ep: [-0.8, -0.8] }, t: ["On m'a vendu un châssis « allégé ». Il s'est allégé tout seul, en deux morceaux."] },
    { p: 't', r: { mg: [1, 1] }, c: 'slip', t: ['Je change les pneus tous les mois. Ils sont tendres comme du beurre.'] },
    { p: 'h', r: { g: [6, 8], cc: [0, 0] }, t: ['La chaîne casse à chaque démarrage un peu franc.'] },
  ];
  /* mises au point : rien n'est cassé, mais le client n'est pas content */
  const TUNE = [
    { k: 'flat', r: { g: [3, 5] }, t: ["{Il|Elle} hurle et n'avance pas. Même le bus me double.", 'À fond, je suis encore derrière tout le monde.'] },
    {
      k: 'hill',
      r: { g: [-3.5, -2.5] },
      t: ['Dans la côte, je descends et je marche à côté.', 'Sur le plat, un avion. Dans la montée, une enclume.'],
    },
    { k: 'hill', r: { c: [-1.6, -1.3], cc: [-30, -20] }, t: ['Pas de couple, pas de reprise. Même mon chien monte plus vite.'] },
    {
      k: 'conso',
      r: { c: [-1.6, -1.4], r: [900, 1400] },
      t: ['Je fais le plein plus souvent que les courses.', '{Il|Elle} boit. Vraiment. Faites quelque chose.'],
    },
    { k: 'conso', r: { d: [-3, -2], y: [-2, -2], g: [2, 3] }, t: ["À la pompe, on m'appelle par mon prénom."] },
    { k: 'flat', r: { f: [5, 5], c: [-1.4, -1.2] }, t: ["Avant, {il|elle} filait. Depuis la révision, c'est un veau."] },
  ];
  const WHO =
      'Nadia Jules Colette Yanis Bernard Léa Gaston Aïcha Rémi Solène Tonio Mireille Oscar Fatou Denis Lucie Marius Élise Kamel Josiane Hugo Suzanne Ibrahim Clara Étienne Rosa Paul Manon Victor Inaya'.split(
        ' ',
      ),
    pick1 = (L) => L[(Math.random() * L.length) | 0],
    RKM = Sim.TT({ velo: 180, mob: 320, moto: 600, auto: 900 }, 'k'),
    REST = [
      'Trouvé au fond de la grange de mon père. Je veux {le|la} revoir comme au premier jour.',
      "C'était celui de ma grand-mère. {Il|Elle} doit briller pour ses quatre-vingts ans.".replace('celui', '{celui|celle}'),
      'Dix ans sous une bâche. Tout est à reprendre, et je sais exactement la couleur que je veux.',
    ],
    CNAM = ['rouge', 'bleu pétrole', 'vert bouteille', 'ocre', 'noir', 'crème', 'bordeaux', 'bleu ciel', 'orange', 'kaki'];
  const rgF = (k, ty) => (k == 'conso' ? (v) => 'moins de ' + num(v, 2) + ' L aux 100' : (v) => v + ' km/h ' + (k == 'flat' ? 'au plat' : 'en côte'));
  /* chaque cas est vérifié par la simulation : la bonne réparation tient, la mauvaise recasse */
  function* rgen(ty) {
    const okR = (f) => Object.keys(f.r).every((k) => okKey(ty, k) || (k == 'cc' && ty != 'velo' && okKey(ty, 'cc'))),
      base = Sim.full(ty, { ...RIV[ty][2], r: Sim.tt({ velo: 4300, mob: 4800, moto: 5200, auto: 4800 }, ty, 'r'), c: 7, f: 5 }),
      load = Sim.tt({ velo: 5, mob: 12, moto: 25, auto: 120 }, ty, 'l'),
      pert = (r) => {
        const set = Sim.full(ty, base),
          fx = {};
        for (const k in r) {
          if (Sim.MATN[k]) continue;
          const [lo, hi, st] = Sim.range(ty, k),
            sc = k == 'g' ? base.g / 13 : k == 'cc' ? base.cc / 70 : 1;
          fx[k] = base[k];
          set[k] = +clamp(lo + Math.round((base[k] + rand(...r[k]) * sc - lo) / st) * st, lo, hi).toFixed(3);
        }
        for (const k in r)
          if (Sim.MATN[k]) {
            fx[k] = 0;
            Sim.matiere(set, k, r[k][0], ty);
          }
        return [set, fx];
      },
      who = pick1(WHO),
      col = pick1(COLS),
      kmv = Math.round(rand(400, 3800)),
      fee = (c) => Math.round((c * CM[ty] * rand(1.35, 1.7)) / 5) * 5,
      few = () => {
        const w = {};
        for (const k in Sim.fresh()) w[k] = rand(0.03, 0.28);
        return w;
      },
      z = Math.random();
    if (z < 0.13) {
      const w = {};
      for (const k in Sim.fresh()) w[k] = rand(0.5, 0.95);
      return {
        kind: 'rest',
        ty,
        who,
        t: gd(ty, pick1(REST)),
        p: 's',
        r: null,
        set: base,
        w,
        c: {},
        km: Math.round((RKM[ty] * 0.8) / 10) * 10,
        load,
        kmv: kmv + 2500,
        col,
        want: pick1(COLS.filter((c) => c != col)),
        fee: Math.round(fee(PIECE.p[1] + PIECE.k[1] + PIECE.b[1] + PIECE.h[1] + PIECE.t[1] + PIECE.s[1] + 45) / 5) * 5,
      };
    }
    if (z < 0.4) {
      const L = TUNE.filter(okR);
      for (let g = 0; g < 6 && L.length; g++) {
        const f = pick1(L),
          [set, fx] = pert(f.r),
          K1 = Math.round((RKM[ty] * 0.5) / 10) * 10,
          a = yield* Sim.useG(ty, base, Sim.fresh(), Sim.ROUTE.mixte, load, K1),
          b = yield* Sim.useG(ty, set, Sim.fresh(), Sim.ROUTE.mixte, load, K1),
          k = f.k,
          better = k == 'conso' ? b.conso / a.conso : a[k] / Math.max(1, b[k]);
        if (a.broken || b.broken || better < 1.1) continue;
        const v = k == 'conso' ? +(a.conso * 1.05).toFixed(2) : Math.floor(a[k] * 0.96);
        return {
          kind: 'tune',
          ty,
          who,
          t: gd(ty, pick1(f.t)),
          p: 'b',
          r: fx,
          set,
          w: few(),
          c: {},
          km: K1,
          load,
          kmv,
          col,
          goal: { k, v },
          fee: fee(Object.keys(f.r).reduce((q, x) => q + SET[x].cost, 0) + 30),
        };
      }
    }
    const A = FAULT.filter((f) => f.r && okR(f)),
      N = FAULT.filter((f) => !f.r);
    for (let g = 0; g < 8; g++) {
      const f = pick1(A.length && Math.random() < 0.5 ? A : N);
      let set = Sim.full(ty, base),
        fx = {},
        km0 = Math.round((RKM[ty] * rand(0.7, 1.2)) / 10) * 10;
      if (f.r) {
        [set, fx] = pert(f.r);
        const o = yield* Sim.useG(ty, set, Sim.fresh(), Sim.ROUTE.mixte, load, RKM[ty] * 2);
        if (o.broken != f.p) continue;
        km0 = Math.max(km0 * 0.7, Math.ceil((o.km * 1.3) / 10) * 10);
      }
      km0 = Math.round(km0 / 10) * 10;
      const o = yield* Sim.useG(ty, base, Sim.fresh(), Sim.ROUTE.mixte, load, km0);
      if (o.broken || Math.max(...Object.values(o.w)) > 0.82) continue;
      const lim = (k) => Math.min(0.35, 0.9 - o.w[k]),
        w = {};
      for (const k in o.w) w[k] = Math.max(0.02, rand(0.02, lim(k)));
      w[f.p] = f.r || (f.p != 'b' && Math.random() < 0.25) ? 1 : rand(0.76, 0.95);
      let hid = null;
      if (Math.random() < 0.5) {
        hid = pick1(['p', 'k', 'h', 't'].filter((k) => k != f.p));
        w[hid] = rand(0.55, 0.82);
      }
      const cs = {};
      if (f.c) cs[f.c] = 1;
      const cst = PIECE[f.p][1] + (hid ? PIECE[hid][1] * 0.5 : 0) + (f.r ? Object.keys(f.r).reduce((a, k) => a + SET[k].cost, 0) : 0),
        urg = Math.random() < 0.2;
      return {
        kind: urg ? 'urg' : 'panne',
        ty,
        who,
        t: gd(ty, pick1(f.t)) + (urg ? pick1([' Et je pars ce soir.', ' Le mariage est dans une heure.', " Je l'attends, là, dehors."]) : ''),
        p: f.p,
        r: f.r ? fx : null,
        set,
        w,
        c: cs,
        km: km0,
        load,
        kmv,
        col,
        lim: urg ? 300 : 0,
        fee: Math.round((fee(cst + 15) * (urg ? 1.55 : 1)) / 5) * 5,
      };
    }
    return null;
  }
  let RG = 0;
  const repOpen = () => S.done.vendu || S.stage > 1 || S.libre,
    KIND = { panne: '', tune: 'mise au point', rest: 'restauration', urg: 'urgent' };
  function repSeek(dt) {
    if (mode != 'garage' || !repOpen() || RG) return;
    S.rlt = (S.rlt ?? 5) - dt;
    if (S.rlt > 0 || S.rl.length >= capR() + mecN()) return;
    RG = 1;
    later(rgen(pick1(mineT())), (v) => {
      RG = 0;
      if (!v) return;
      S.rlt = (S.rl.length ? rand(45, 85) : 14) / (1 + 0.4 * mecN());
      S.rl.push({ ...v, id: (S.rn = (S.rn || 0) + 1) });
      if (tab == 'clients') draw();
    });
  }
  const repPark = (q) => ({
    frame: {
      ty: q.ty,
      km: q.kmv,
      col: q.col,
      mud: q.kind == 'rest' ? 0.8 : rand(0, 0.5),
      rep: {
        id: q.id,
        kind: q.kind,
        who: q.who,
        t: q.t,
        p: q.p,
        r: q.r,
        km: q.km,
        load: q.load,
        fee: q.fee,
        col: q.col,
        goal: q.goal,
        want: q.want,
        end: q.lim ? S.t + q.lim : 0,
      },
    },
    eng: { ty: q.ty, id: 0, set: Sim.full(q.ty, q.set), real: Sim.full(q.ty, q.set), w: q.w, km: q.kmv, todo: [], c: q.c },
  });
  function repTake(i) {
    const q = S.rl[i];
    if (!q || full(q.ty)) return;
    S.rl.splice(i, 1);
    S.park.push(repPark(q));
    SRC.set(S.park.at(-1), 'route');
    stock();
    Snd.fx('clunk');
    save();
    const p = S.park.at(-1);
    if (!lock()) {
      unpark(S.park.indexOf(p));
      goTo('atelier');
      sub = q.kind == 'tune' ? 'regler' : 'demonter';
      rebuild();
      draw();
      look();
    } else {
      draw();
      say('Rangé en attendant : ' + vname(p) + '.', 1);
    }
  }
  function facture(f, e, ty, o, mec) {
    const q = f.rep,
      late = q.end && S.t > q.end,
      adv = Math.round(q.fee * 0.4 * (late ? 0.5 : 1)),
      g = q.goal,
      miss = g && (g.k == 'conso' ? o.conso > g.v : o[g.k] < g.v),
      dirty = q.kind == 'rest' && (Math.max(...Object.values(e.w)) > 0.2 || (f.mud || 0) > 0.15),
      badc = q.want != null ? f.col != q.want : f.col != q.col;
    pay(-adv);
    (S.rr ??= []).unshift({
      who: q.who,
      ty,
      t0: S.t,
      dur: o.broken ? clamp((60 * o.km) / q.km, 14, 60) : 45,
      km: o.km,
      need: q.km,
      br: o.broken,
      same: o.broken == q.p,
      root: !!q.r,
      left: !g && q.kind != 'rest' && e.w[q.p] > 0.5,
      col: badc,
      want: q.want != null,
      miss: miss ? (g.k == 'conso' ? num(o.conso, 2) + ' L aux 100' : Math.round(o[g.k]) + ' km/h') : '',
      dirty,
      late,
      rest: Math.round((q.fee - q.fee * 0.4) * (late ? 0.5 : 1)),
      step: 0,
      ...(mec ? { mec } : {}),
    });
    if (S.rr.length > 8) S.rr.length = 8;
    return { late, adv };
  }
  function repBack() {
    const f = S.frame,
      q = f?.rep,
      e = S.eng;
    if (!q || lock() || repBack.w) return;
    if (!e || Sim.broken(e.w)) return say("En l'état, impossible de rouler.", 1);
    repBack.w = 1;
    later(Sim.useG(S.ty, e.real, e.w, Sim.ROUTE.mixte, q.load, q.km), (o) => {
      repBack.w = 0;
      if (S.eng !== e || S.frame !== f) return;
      const { late, adv } = facture(f, e, S.ty, o);
      if (q.dr) S.draft[S.ty] = q.dr;
      S.frame = S.eng = null;
      Snd.fx('coin');
      say(q.who + ' repart' + (late ? ', en retard et furieux' : '') + '. Acompte : ' + eur(adv) + '.', 0, 5000);
      sub = 'regler';
      psel = null;
      rebuild();
      openTab('');
      save();
    });
  }
  function repTick() {
    for (const r of S.rr || [])
      if (!r.step && S.t > r.t0 + r.dur) {
        r.step = 1;
        let g = r.rest;
        if (r.br) {
          g = 0;
          S.rep = Math.max(0, S.rep - 1.5);
          r.m =
            'En panne à ' +
            km(r.km) +
            ' : ' +
            CASSE[r.br] +
            '. ' +
            (r.same && r.root ? "« Encore la même chose. Et si la pièce n'était pas la cause ? »" : "« Vous n'aviez rien vu d'autre ? »");
          know(5);
          Snd.fx('bad');
        } else if (r.miss) {
          g = Math.round(g * 0.3);
          r.m = '« ' + r.miss + ". Ce n'est pas ce qu'on avait dit. »";
          know(3);
        } else if (r.dirty) {
          g = Math.round(g * 0.4);
          r.m = "« J'avais dit comme neuf. Là, c'est comme vieux, mais propre par endroits. »";
        } else if (r.left) {
          g = Math.round(g * 0.3);
          r.m = '« Ça roule, mais le problème est toujours là. »';
        } else {
          S.rep += (r.late ? 0.2 : 1.2) * (r.mec ? 0.5 : 1);
          S.st.repa = (S.st.repa || 0) + 1;
          know((6 + 2 * rk(r.ty)) * (r.mec ? 0.12 : 1));
          r.m = r.want
            ? "« On dirait qu'on me l'a rendue avec dix ans de moins. À moi aussi. »"
            : pick1([
                '« ' + km(r.need) + ' et pas un bruit. »',
                "« J'ai fait un détour exprès, pour le plaisir. »",
                '« Mon voisin a demandé votre adresse. »',
              ]);
          Snd.fx('coin');
        }
        if (r.col && g) {
          g = Math.round(g * (r.want ? 0.6 : 0.85));
          r.m += r.want ? " « Mais ce n'est pas la couleur que j'ai demandée. »" : " « Et la couleur, je n'avais rien demandé. »";
        }
        r.g = g;
        pay(-g);
        if (r.mec) mecPaye(r, g);
        r.m += g ? ' Reste payé : ' + eur(g) + '.' : ' Il ne paie pas le reste.';
        if (!r.mec || r.br || !g) say(r.who + (r.mec ? ', réparé par ' + r.mec : '') + '. ' + r.m, 0, 6000);
        save();
        if (tab == 'clients') draw();
      }
  }
  const need1 = (q) =>
    (q.r && tec('diag')
      ? 'La valise dit : ' +
        Object.keys(q.r)
          .map((k) => SET[k].n.toLowerCase() + ', à remettre à ' + SET[k].u(q.r[k]))
          .join(' ; ') +
        '. '
      : '') +
    (q.goal ? 'Il veut ' + rgF(q.goal.k)(q.goal.v) + '. ' : '') +
    (q.want != null ? 'Tout comme neuf, propre, en ' + CNAM[COLS.indexOf(q.want)] + '. ' : '');
  const repBar = () => {
    const q = S.frame?.rep;
    if (!q || !S.eng) return '';
    const bad = Sim.broken(S.eng.w);
    return `<div class="rbar"><p><b>${q.who}</b> « ${q.t} » <b>${need1(q)}${q.end ? (q.end > S.t ? 'Encore ' + Math.ceil((q.end - S.t) / 60) + ' min.' : 'En retard.') : ''}</b></p>${btn('rback', bad ? 'Pas encore en état de rouler' : `Rendre<i>${eur(q.fee)}</i>`, { go: !bad, off: !!bad })}${q.goal ? mesUI() : ''}</div>`;
  };

  /* ---------- coin réparation : postes, mécaniciens, budgets ---------- */
  const TRM = {
      rap: ['Rapide', "Un tiers plus vite que les autres. Il passe à côté d'une pièce usée sur deux.", 1.4, 0.5, 0.35, 1],
      met: ['Méticuleux', 'Il voit presque tout, et il prend son temps.', 0.84, 0.96, 0.8, 1.2],
      eco: ['Économe', 'Il remet en état au lieu de changer : pièces 30 % moins chères, déjà bien usées.', 1, 0.75, 0.45, 1],
      anc: ['Ancien', 'Il devine quand un mauvais réglage est la vraie cause. Il se paie cher.', 0.95, 0.85, 0.97, 1.6],
      deb: ['Débutant', 'Pas cher, lent, distrait. Il apprend à chaque réparation.', 0.7, 0.4, 0.2, 0.55],
    },
    isB = (e) => e.k == 'rb' || e.k == 'ra',
    bays = () => (S.gar?.e || []).filter(isB),
    mecN = () => bays().filter((e) => e.m).length,
    MR = () => (S.mr ??= { b: 0.65, urg: 1, rest: 0 }),
    mBud = [
      [0.5, 'Serré', "Il ne fait que l'essentiel. Bonne marge, mais ce qu'il laisse peut casser après."],
      [0.65, 'Normal', 'Il change la pièce en panne, puis ce qui est très usé si le budget suit.'],
      [0.85, 'Large', "Il refait tout ce qu'il trouve. Clients ravis, petite marge."],
    ];
  const mFix = (m) => Math.round(9 * CM[TY[Math.min(4, S.stage) - 1]] ** 0.6 * TRM[m.tr][5] * (tec('cours') ? 1.15 : 1)),
    mOeil = (m) => Math.min(0.98, TRM[m.tr][3] + (m.xp || 0) * 0.02),
    mRoot = (m) => Math.min(0.98, (tec('diag') ? 0.35 : 0) + TRM[m.tr][4] + (m.xp || 0) * 0.02),
    mDur = { p: 22, k: 28, b: 8, h: 14, t: 14, s: 30 },
    mVerb = {
      p: 'change le piston',
      k: 'change le vilebrequin',
      b: 'change la bougie',
      h: 'change la chaîne',
      t: 'monte des pneus neufs',
      s: 'ressoude le châssis',
    };
  const mPx = (m, ty, k, rest) => Math.round(pc(ty, k) * (m?.tr == 'eco' && !rest ? 0.7 : 1)),
    rootPx = (ty, r) => Math.round(Object.keys(r || {}).reduce((a, k) => a + (SET[k]?.cost || 0), 0) * CM[ty] * 0.6);
  const mCands = () => {
    if (!S.mcd?.length) {
      const K = Object.keys(TRM).sort(() => Math.random() - 0.5),
        N = PNOM.filter((n) => !bays().some((e) => e.m?.n == n));
      S.mcd = [0, 1, 2].map((i) => ({ n: N.splice((Math.random() * N.length) | 0, 1)[0], tr: K[i], xp: 0, i: (Math.random() * 12) | 0 }));
    }
    return S.mcd;
  };
  /* pourquoi cette commande reste pour toi ; vide : un mécanicien peut la prendre */
  function mNon(q, e, m) {
    const R = MR();
    if (q.goal && !R.perf) return "il demande une performance, et tu ne l'as pas autorisé";
    if (q.moi) return 'tu te la gardes';
    if (q.kind == 'urg' && !R.urg) return 'tes mécaniciens ne prennent pas les urgences';
    if (q.kind == 'rest' && !R.rest) return 'tes mécaniciens ne prennent pas les restaurations';
    if (!ouvert(q.ty) || !tient(q.ty)) return 'trop grand pour ton garage';
    if (e && !fitS(e, q.ty)) return 'trop grand pour ce poste';
    if (e && (q.kind == 'rest' ? Object.keys(PIECE).reduce((a, k) => a + mPx(m, q.ty, k, 1), 0) : mPx(m, q.ty, q.p)) > q.fee * R.b)
      return 'hors budget';
    return '';
  }
  const mQui = (q) => {
    const L = bays().filter((e) => e.m);
    if (!L.length) return '';
    const w = L.map((e) => mNon(q, e, e.m));
    return w.some((x) => !x) ? "Un mécanicien va s'en occuper." : "Pas pour l'atelier : " + w[0] + '.';
  };
  /* le devis : la panne d'abord, sa cause s'il la voit, puis l'usure qu'il a repérée, tant que ça rentre dans le budget */
  function mDevis(e, p) {
    const m = e.m,
      q = p.frame.rep,
      w = p.eng.w,
      ty = p.frame.ty,
      T9 = [],
      v = TRM[m.tr][2] * (1 + (m.xp || 0) * 0.01) * (tec('pneum') ? 1.35 : 1),
      put = (k, s, c, t) => T9.push({ k, s: s / v, c, t });
    let cap = q ? Math.round(q.fee * MR().b) : 1e12,
      tot = 0;
    const add = (k, s, c, t, force) => {
      if (!force && tot + c > cap) return false;
      tot += c;
      put(k, s, c, t);
      return true;
    };
    if (q?.kind == 'rest') {
      for (const k in PIECE) add(k, mDur[k], mPx(m, ty, k, 1), mVerb[k], 1);
      if (q.want != null && p.frame.col != q.want) add('peint', 20, 0, 'repeint tout', 1);
    } else if (q?.goal) {
      /* il mesure, règle, remesure ; quand ça ne suffit pas il recommence */ const N = Object.keys(q.r || {}).map((k) => SET[k].n.toLowerCase()),
        c = rootPx(ty, q.r),
        p9 = 0.3 + 0.55 * mRoot(m);
      let ok = 0;
      put('mes', 16, 0, 'mesure ce que ça donne');
      for (let i = 0; i < 4 && !ok; i++) {
        ok = Math.random() < p9;
        const cc = i ? Math.round(c * 0.35) : c;
        if (i && tot + cc > q.fee * 0.95) break;
        tot += cc;
        put(ok ? 'root' : 'tate', 26 + 9 * N.length, cc, i ? 'reprend ses réglages' : 'règle : ' + (N[0] || 'le moteur'));
        put('mes', 14, 0, ok ? "remesure : c'est bon" : 'remesure : pas encore');
      }
      if (!ok) e.j.rat = 1;
    } else if (q) {
      add(q.p, mDur[q.p], mPx(m, ty, q.p), mVerb[q.p], 1);
      if (q.r) {
        if (Math.random() < mRoot(m)) {
          const c = rootPx(ty, q.r);
          if (tot + c <= q.fee * 0.95) add('root', 16, c, 'remet le bon réglage', 1);
          else e.j.vu = 1;
        }
      }
    }
    for (const k of Object.keys(w)
      .filter((k) => w[k] > (q ? 0.5 : 0.15) && !T9.some((t) => t.k == k))
      .sort((a, b) => w[b] - w[a]))
      if (!q || Math.random() < mOeil(m)) {
        if (!add(k, mDur[k], mPx(m, ty, k), mVerb[k])) e.j.non = (e.j.non || 0) + 1;
      }
    if ((p.frame.mud || 0) > 0.1) put('lave', 8, 0, 'donne un coup de jet');
    if (q) put('essai', 7, 0, "fait un tour d'essai");
    return { L: T9, cap: q ? cap : 0, tot };
  }
  function mFait(e, p, t) {
    const w = p.eng.w,
      q = p.frame.rep,
      rest = q?.kind == 'rest';
    S.money -= t.c;
    e.j.dep = (e.j.dep || 0) + t.c;
    if (PIECE[t.k]) {
      w[t.k] = e.m.tr == 'eco' && !rest ? 0.42 : 0;
      if (t.k == 'p') p.eng.c = {};
    }
    if (t.k == 'root') {
      for (const k in q.r) {
        p.eng.set[k] = q.r[k];
        p.eng.real[k] = q.r[k];
      }
      for (const k in q.r) {
        Sim.matiere(p.eng.set, k, q.r[k], p.frame.ty);
        Sim.matiere(p.eng.real, k, q.r[k], p.frame.ty);
      }
      RQ.all = 1;
    }
    if (t.k == 'peint') {
      p.frame.col = q.want;
      RQ.all = 1;
    }
    if (t.k == 'lave') p.frame.mud = 0;
    if (spot == 'garage' && mode == 'garage')
      Snd.fx({ lave: 'wash', root: 'gear', tate: 'gear', mes: 'tick', essai: 'done', s: 'weld' }[t.k] || 'mount');
  }
  const mNow = (e) => {
      const j = e.j;
      return !j ? '' : !j.L ? 'cherche la panne' : j.L[j.i]?.t || 'rend le véhicule';
    },
    mPart = (e) => {
      const j = e.j;
      if (!j) return 0;
      const S9 = 9 + (j.L || []).reduce((a, t) => a + t.s, 0);
      let d = j.L ? 9 : Math.min(9, j.t);
      if (j.L) {
        for (let i = 0; i < j.i; i++) d += j.L[i].s;
        d += j.t;
      }
      return j.L ? clamp(d / S9, 0, 1) : (d / 9) * 0.15;
    };
  function mecPaye(r, g) {
    const c = Math.round(g * 0.15);
    S.money -= c;
    const Z = (S.mst ??= { n: 0, g: 0, ko: 0 });
    Z.g += g - c;
    if (r.br || !g) Z.ko++;
    const e = bays().find((e) => e.m?.n == r.mec);
    if (e && !r.br) e.m.xp = Math.min(20, (e.m.xp || 0) + (e.m.tr == 'deb' ? 1.6 : 1) * (tec('cours') ? 2 : 1));
  }
  function mecTick(dt) {
    const B = bays();
    if (!B.length) return;
    S.mt9 = (S.mt9 || 0) + dt;
    if (S.mt9 > 20) {
      S.mt9 = 0;
      let c = 0;
      for (const e of B)
        if (e.m) {
          const f = mFix(e.m) / 3;
          if (S.money - c >= f) {
            c += f;
            e.m.du = 0;
          } else if ((e.m.du = (e.m.du || 0) + 1) > 6) {
            say(e.m.n + " n'est plus payé et s'en va.", 0, 6000);
            mLache(e);
            e.m = null;
          }
        }
      S.money -= c;
      (S.mst ??= { n: 0, g: 0, ko: 0 }).g -= c;
    }
    for (const e of B) {
      if (!e.m && S.mlib?.length) e.m = S.mlib.shift();
      if (!e.m) continue;
      const p = inSlot(e);
      if (e.j && (!p || e.j.id != (p.frame.rep?.id ?? 'moi'))) {
        e.j = null;
        hots();
      }
      if (!e.j) {
        e.w9 = (e.w9 ?? 3) - dt;
        if (e.w9 > 0 || S.mpause) continue;
        e.w9 = 2;
        if (p) {
          const q = p.frame.rep;
          if (p.fs || (q?.goal && !MR().perf) || !p.eng || p.eng.todo?.length || (!q && !worst(p))) continue;
          if (q) q.mec = e.m.n;
          e.j = { id: q?.id ?? 'moi', t: 0, i: 0 };
          hots();
          continue;
        }
        const i = S.rl.findIndex((q) => S.t - (q.a ??= S.t) > 6 && !mNon(q, e, e.m));
        if (i < 0) continue;
        const q = S.rl.splice(i, 1)[0],
          n = repPark(q);
        n.frame.rep.mec = e.m.n;
        n.sl = e.id;
        S.park.push(n);
        SRC.set(n, 'route');
        stock();
        e.j = { id: q.id, t: -4, i: 0 };
        if (spot == 'garage' && mode == 'garage') Snd.fx('clunk');
        if (tab == 'clients' || tab == 'mec') draw();
        hots();
        save();
        continue;
      }
      const j = e.j;
      if (j.w) continue;
      const o = RV.get(p);
      if (o?.mv && spot == 'garage') continue;
      j.t += dt;
      if (!j.L) {
        if (j.t < 9) continue;
        Object.assign(j, mDevis(e, p), { t: 0, i: 0 });
        hots();
        continue;
      }
      const t = j.L[j.i];
      if (t) {
        if (j.t < t.s) continue;
        if (S.money < t.c) {
          j.t = t.s;
          continue;
        }
        mFait(e, p, t);
        j.t = 0;
        j.i++;
        hots();
        continue;
      }
      if (!p.frame.rep) {
        e.j = null;
        e.w9 = 6;
        say(e.m.n + ' a fini : ' + vname(p) + ' est remis à neuf.', 1);
        hots();
        save();
        continue;
      }
      j.w = 1;
      const q = p.frame.rep,
        en = p.eng,
        m = e.m;
      later(Sim.useG(p.frame.ty, en.real, en.w, Sim.ROUTE.mixte, q.load, q.km), (o) => {
        if (e.j !== j || !S.park.includes(p)) return;
        const { adv } = facture(p.frame, en, p.frame.ty, o, m.n),
          c = Math.round(adv * 0.15),
          Z = (S.mst ??= { n: 0, g: 0, ko: 0 });
        S.money -= c;
        Z.n++;
        Z.g += adv - c - (j.dep || 0);
        e.j = null;
        e.w9 = 4;
        S.park.splice(S.park.indexOf(p), 1);
        RQ.all = 1;
        if (spot == 'garage' && mode == 'garage') Snd.fx('coin');
        if (tab == 'clients' || tab == 'mec') draw();
        hots();
        save();
      });
    }
  }
  const mLache = (e) => {
      const p = inSlot(e);
      if (p?.frame.rep) delete p.frame.rep.mec;
      e.j = null;
    },
    mPris = (p) => (p?.frame.rep?.mec && bays().some((e) => e.j && inSlot(e) === p) ? p.frame.rep.mec : '');
  /* on les voit travailler : ils cherchent la pièce à la servante, reviennent avec, et tournent autour du véhicule */
  let FKM = null;
  const MP = new WeakMap(),
    MSP = {
      rb: {
        c: [1.05, -0.75],
        w: [
          [0.45, 0.85],
          [-0.75, 0.85],
          [-0.2, -0.75],
        ],
      },
      ra: {
        c: [2.5, -0.7],
        w: [
          [0.95, 1.12],
          [-1.2, 1.12],
          [0.5, -1.12],
        ],
      },
    };
  function mecVu(dt) {
    const B = bays();
    if (!B.length && !FKM) return;
    FKM ??= World.folk(G.scene, 8);
    FKM.begin();
    let mv = 0;
    for (const e of B) {
      const g = RI.get(e);
      if (g?.userData.bar) {
        const u = g.userData,
          k = mPart(e);
        u.bar.visible = !!e.j;
        u.bar.scale.x = Math.max(0.01, k);
        u.bar.position.x = u.bx - (1 - k) * 0.52;
        u.led.material = World.mats[!e.m ? 'red' : e.j ? 'gold' : 'lamp'];
      }
      if (!e.m) continue;
      const c = RM.cen(e),
        a = RM.ang(e),
        P9 = MSP[e.k],
        at = ([x, z]) => V(c.x + x * Math.cos(a) + z * Math.sin(a), 0, c.z - x * Math.sin(a) + z * Math.cos(a)),
        j = e.j,
        t = j?.L?.[j.i];
      let q = MP.get(e);
      if (!q) MP.set(e, (q = { p: at(P9.c), w: 0, h: 0 }));
      const u = t ? j.t / t.s : 0,
        ch = !!t && PIECE[t.k] && u < 0.22,
        n = !j ? -1 : ch ? -1 : (j.i + (j.L ? 0 : (j.t / 3) | 0)) % 3,
        to = at(n < 0 ? P9.c : P9.w[Math.abs(n)]),
        d = to.clone().sub(q.p),
        l = d.length(),
        go = l > 0.06;
      if (calm) q.p.copy(to);
      else if (go) {
        /* contourner le véhicule au lieu de le traverser */ const L0 = V(q.p.x - c.x, 0, q.p.z - c.z),
          z0 = L0.x * Math.sin(a) + L0.z * Math.cos(a),
          tz = (to.x - c.x) * Math.sin(a) + (to.z - c.z) * Math.cos(a),
          x0 = L0.x * Math.cos(a) - L0.z * Math.sin(a),
          bout = e.k == 'ra' ? 2.75 : 1.4;
        let g2 = to;
        if (z0 * tz < 0) {
          g2 = x0 < bout - 0.12 ? at([bout, z0]) : at([bout, tz]);
        }
        const d2 = g2.clone().sub(q.p),
          l2 = d2.length() || 1;
        q.p.addScaledVector(d2, Math.min(1, (dt * 1.5) / l2));
        q.w += dt * 6.5;
        q.a = Math.atan2(-d2.z, d2.x);
        mv = 1;
      } else {
        const f = n < 0 ? at([P9.c[0], P9.c[1] - 1]) : c;
        q.a = Math.atan2(-(f.z - q.p.z), f.x - q.p.x);
        if (j) {
          q.w += dt * 4;
          mv = 1;
        }
      }
      q.h += Math.atan2(Math.sin((q.a ?? 0) - q.h), Math.cos((q.a ?? 0) - q.h)) * Math.min(1, dt * 7);
      FKM.add(q.p.x, 0, q.p.z, q.h, e.m.i, q.w, go ? 1 : 0, !j ? 0 : go && t && PIECE[t.k] && !ch ? 1 : !go ? 2 : 0);
    }
    FKM.end();
    if (mv) SHD = Math.max(SHD, 0.1);
  }
  function mecUI() {
    const B = bays(),
      R = MR(),
      Z = S.mst,
      C = mCands(),
      vide = B.some((e) => !e.m);
    if (!B.length)
      return `<p class="c">Pose d'abord un atelier deux-roues ou un atelier avec pont dans le garage.</p>${btn('go:amen', 'Aménager le garage', { go: 1 })}`;
    return (
      B.map((e, i) => {
        const m = e.m,
          j = e.j,
          p = inSlot(e),
          nm = Remise.K[e.k].n;
        return `<div class="fiche solo"><h3>${m ? esc(m.n) : nm}<span>${m ? TRM[m.tr][0] + (m.xp >= 1 ? ', ' + Math.floor(m.xp) + ' rép.' : '') : 'personne'}</span></h3>${j && p ? `<p><b>${cap1(mNow(e))}</b>${p.frame.rep ? ' de ' + esc(p.frame.rep.who) : ''}, ${TN[p.frame.ty].toLowerCase()}.</p><div class="pb"><div style="width:${mPart(e) * 100}%"></div></div><p class="s">${j.L ? (j.cap ? `Pièces : ${eur(j.tot)} sur ${eur(j.cap)} de budget. Le client paie ${eur(p.frame.rep.fee)}.` : `Pièces : ${eur(j.tot)}.`) : 'Il démonte et regarde.'}${j.non ? ' Il laisse ' + j.non + (j.non > 1 ? ' pièces usées' : ' pièce usée') + ', hors budget.' : ''}${j.vu ? ' La vraie cause est un réglage, trop cher à refaire.' : ''}</p>` : m ? `<p>${m.du ? 'Il attend sa paie.' : p ? (p.frame.rep?.goal && !R.perf ? "Ce client demande une performance, et tu ne l'as pas autorisé." : p.fs ? 'Ce véhicule est en vente.' : 'Rien à faire sur ce véhicule.') : 'Il attend une réparation dans ses cordes.'}</p>` : '<p>Il manque un mécanicien.</p>'}${m ? `<p class="d s">${TRM[m.tr][1]} ${eur(mFix(m))} par minute et 15 % des factures.</p><div class="row mini">${btn('mbye:' + i, 'Renvoyer')}</div>` : ''}</div>`;
      }).join('') +
      (vide
        ? `<h4 class="alb">À embaucher</h4>` +
          C.map(
            (m, i) =>
              `<div class="fiche solo"><h3>${m.n}<span>${TRM[m.tr][0]}</span></h3><p>${TRM[m.tr][1]}</p>${btn('mhire:' + i, `Embaucher<i>${eur(mFix(m))} par minute</i>`, { go: 1, off: S.money < mFix(m) })}</div>`,
          ).join('')
        : '') +
      `<h4 class="alb">Consignes</h4><div class="seg">${mBud.map((q) => `<button data-a="mbud:${q[0]}" aria-pressed="${R.b == q[0]}">${q[1]}</button>`).join('')}</div><p class="s c">Budget pièces : ${Math.round(R.b * 100)} % de la facture au plus. ${mBud.find((q) => q[0] == R.b)[2]}</p><div class="row">${btn('mreg:urg', 'Urgences : ' + (R.urg ? 'oui' : 'non'))}${btn('mreg:rest', 'Restaurations : ' + (R.rest ? 'oui' : 'non'))}</div>${btn('mreg:perf', 'Vitesse, côte, consommation : ' + (R.perf ? 'oui' : 'non'), { c: 'wide' })}${btn('mstop', S.mpause ? 'Reprendre les commandes' : 'Ne plus prendre de commandes', { c: 'wide' })}<p class="s c">${R.perf ? "Pour une performance, ils règlent et remesurent jusqu'à y arriver : c'est deux à cinq fois plus long, et pas garanti." : "Les commandes de vitesse, de côte et de consommation t'attendent. Tu peux les autoriser, elles les occupent bien plus longtemps."}${Z?.n ? ` ${Z.n} réparation${Z.n > 1 ? 's' : ''}, dont ${Z.ko} ratée${Z.ko > 1 ? 's' : ''}. Bilan : ${eur(Math.round(Z.g))}, salaires compris.` : ''}</p>`
    );
  }

  /* ---------- occasions : acheter, vendre, ouvrir les portes ---------- */
  const AD = {
    ok: [
      "Roule tous les jours. Vendu parce que j'ai grandi.",
      'Entretenu, factures dans la boîte à gants. Pas de sorcellerie.',
      'Quelques kilomètres, et les défauts qui vont avec.',
    ],
    lie: [
      "État proche du neuf ! N'a jamais vu la pluie.",
      'Petit bruit sans gravité. Première main, ou presque.',
      "Vendu rapidement, cause départ. Pas curieux s'abstenir.",
    ],
    br: ['Ne démarre plus. Pour bricoleur.', 'En panne au fond du jardin. À prendre sur place.'],
    gr: ["Trouvé dans la grange de mon oncle. Je n'y connais rien, il y a des pièces bizarres dedans."],
  };
  function mkAd(lazy) {
    const ty = pick1(mineT()),
      R = Sim.TT({ velo: 49, mob: rand(50, 110), moto: rand(150, 420), auto: rand(500, 1300) }, 'q'),
      gr = Math.random() < 0.1 && ty != 'velo',
      lie = !gr && Math.random() < 0.34,
      br = !gr && !lie && Math.random() < 0.35,
      rk = Math.random(),
      base = RIV[ty][(rk * 3) | 0],
      set = Sim.full(ty, {
        ...base,
        cc: Math.round(R[ty]),
        r: Math.round(rand(44, 62)) * 100,
        c: +rand(6.6, 8.4).toFixed(1),
        f: Math.round(rand(3, 7)),
        ...(gr ? { cy: 2, ds: 2, bi: 1, cf: ty == 'moto' ? 1 : 0, zm: 1 } : {}),
        ...(Sim.car(ty)
          ? {
              p: [0.62, 0.74 + rk * 0.2, 1.24 + rk * 0.16, 1.3, 0.84, 0.8, 0.6].map((v) => +(v + rand(-0.04, 0.04)).toFixed(2)),
              cb: Math.random() < 0.2 ? 1 : 0,
              d6: (Math.random() * 3) | 0,
              ph: (Math.random() * 3) | 0,
            }
          : {}),
      }),
      w = {};
    for (const k in Sim.fresh()) w[k] = clamp(rand(0.05, 0.5) + (lie && Math.random() < 0.5 ? rand(0.25, 0.45) : 0), 0, 0.96);
    if (br) w[pick1(['p', 'k', 'h'])] = 1;
    const kmv = Math.round(rand(300, 2400) * (gr ? 0.3 : 1)),
      p = {
        frame: {
          ty,
          km: kmv,
          col: pick1(COLS),
          mud: gr ? 0.7 : rand(0, 0.4),
          ...(Math.random() < 0.3 ? { lv: 1 + ((Math.random() * 3) | 0), c2: pick1(COLS) } : {}),
        },
        eng: { ty, id: 0, set, real: Sim.full(ty, set), w, km: kmv, todo: [], c: {} },
      };
    const seen = { ...p, eng: { ...p.eng, w: lie ? Object.fromEntries(Object.keys(w).map((k) => [k, Math.min(0.3, w[k] * 0.5)])) : w } };
    const mk = () => ({
      p,
      t: pick1(gr ? AD.gr : br ? AD.br : lie ? AD.lie : AD.ok),
      px: Math.max(15, Math.round((cote(seen) * rand(0.5, 0.88) * (gr ? 0.8 : 1)) / 5) * 5),
      rf: Math.round(cote({ frame: { ...p.frame, mud: 0 }, eng: { ...p.eng, w: Sim.fresh() } }) / 5) * 5,
      gr,
      id: (S.an = (S.an || 0) + 1),
    });
    return lazy ? { p, go: mk } : mk();
  }
  function adTick(dt) {
    if (!repOpen() || mode != 'garage') return;
    S.adt = (S.adt ?? 3) - dt;
    if (S.adt > 0) return;
    S.adt = S.ads.length < 3 ? 6 : rand(80, 140);
    if (S.ads.length >= 4) S.ads.shift();
    if (adTick.w) return;
    adTick.w = 1;
    const ad = mkAd(1);
    later(qualG(ad.p.eng), () => {
      adTick.w = 0;
      const a = ad.go();
      S.ads.push(a);
      if (tab == 'clients' && SG.clients == 'achat') draw();
    });
  }
  function adBuy(id) {
    const i = S.ads.findIndex((a) => a.id == id),
      a = S.ads[i];
    if (!a || S.money < a.px || full(a.p.frame.ty)) return;
    pay(a.px);
    S.ads.splice(i, 1);
    a.p.frame.occ = a.px;
    if (a.gr) know(15);
    a.p.eng.id = ++S.n;
    let dec = '';
    {
      const L = MK.flatMap((k) => Sim.MOD[k].map((m, i) => [k, i])).filter(
        ([k, i]) => !Sim.MOD[k][i][4] && !mOk(k, i) && (k != 'kx' || a.p.eng.set.n > 1),
      );
      if (L.length && Math.random() < (tec('retro') ? 1 : 0.55)) {
        const [k, i] = pick1(L);
        a.p.eng.set[k] = i;
        if (a.p.eng.real) a.p.eng.real[k] = i;
        (S.mods ??= {})[k + i] = 1;
        dec =
          ' Dedans, une pièce que tu ne connaissais pas : ' +
          SET[k].n.toLowerCase() +
          ' « ' +
          Sim.MOD[k][i][0].toLowerCase() +
          ' ». Tu sais maintenant la refaire.';
      }
    }
    S.book.unshift({
      ty: a.p.frame.ty,
      id: S.n,
      set: Sim.full(a.p.frame.ty, a.p.eng.set),
      km: a.p.eng.km,
      notes: ["Acheté d'occasion, " + eur(a.px) + '.'],
    });
    S.park.push(a.p);
    SRC.set(a.p, 'route');
    stock();
    Snd.fx('coin');
    say(
      (a.gr ? "En l'ouvrant, tu apprends des choses. " : '') +
        vname(a.p) +
        (slotOf(a.p) ? (inG(slotOf(a.p)) ? ' est au garage.' : " est à l'entrepôt.") : ' est dans la cour.') +
        (dec || ' Démonte le moteur pour savoir ce que tu as acheté.'),
      0,
      7000,
    );
    save();
    draw();
  }
  function adHag(id) {
    const i = S.ads.findIndex((a) => a.id == id),
      a = S.ads[i];
    if (!a || a.h) return;
    a.h = 1;
    if (Math.random() < 0.6) {
      a.px = Math.round((a.px * rand(0.82, 0.92)) / 5) * 5;
      Snd.fx('coin');
      say('« Allez, ' + eur(a.px) + " et on n'en parle plus. »", 1);
    } else {
      S.ads.splice(i, 1);
      Snd.fx('bad');
      say("« Je l'ai déjà vendue à quelqu'un de poli. »", 1);
    }
    save();
    draw();
  }
  /* vendre : le prix fait venir ou fuir, et chaque visiteur a son idée de ce que ça vaut */
  function saleSet(p) {
    if (p.frame.rep || !p.eng) return;
    if (p.fs) delete p.fs;
    else p.fs = { px: Math.round(cote(p) / 5) * 5, no: 0 };
    Snd.fx('paper');
    save();
    draw();
    hots();
  }
  function salePx(p, d) {
    if (!p.fs) return;
    const st = Math.max(5, Math.round((cote(p) * 0.05) / 5) * 5);
    p.fs.px = Math.max(5, p.fs.px + d * st);
    delete p.fs.last;
    Snd.fx('tap');
    save();
    draw();
  }
  function sold2(p, g) {
    const i = S.park.indexOf(p);
    if (i < 0) return;
    S.park.splice(i, 1);
    pay(-g);
    S.st.occ = (S.st.occ || 0) + 1;
    if (p.frame.occ && g > p.frame.occ) S.st.plus = (S.st.plus || 0) + 1;
    S.rep += 0.4;
    know(3);
    Snd.fx('coin');
    say(vname(p) + ' : vendu, ' + eur(g) + '.', 0, 6000);
    S.fleet.unshift({ ty: p.frame.ty, set: Sim.full(p.frame.ty, p.eng.set), who: pick1(WHO), id: p.eng.id });
    if (S.fleet.length > 12) S.fleet.length = 12;
    stock();
    if (SP0 == p) {
      SP0 = null;
      if (tab == 'place') openTab('');
    }
    save();
    if (mode == 'garage') draw();
  }
  function saleTick(dt) {
    if (S.po && S.t > S.po) {
      S.po = 0;
      S.poc = S.t + 420;
      say('Les portes se referment.', 1);
      draw();
    }
    if ((saleTick.t = (saleTick.t || 0) + dt) < 1) return;
    const h = saleTick.t;
    saleTick.t = 0;
    for (const p of [...S.park]) {
      const f = p.fs;
      if (!f || f.of || p.out) continue;
      if (!qOk(p)) {
        prixV(p, cote);
        continue;
      }
      const c = cote(p),
        e = slotOf(p),
        rate =
          (1 / 42) *
          Math.exp(-Math.max(-0.35, f.px / c - 1) * 2.6) *
          (e?.k == 'vi' ? 2 : 1) *
          (e ? 1 : 0.6) *
          (S.po ? 5 : 1) *
          (1 + decoK()) *
          (1 + Math.min(0.5, S.rep * 0.01)) *
          ((p.frame.mud || 0) > 0.4 ? 0.55 : 1);
      if (Math.random() > rate * h) continue;
      const will = c * rand(0.74, 1.14) * (1 + Math.min(0.12, S.rep * 0.002)) * (eclaire(e) ? 1.06 : 1) * (p.frame.ft ? 1.05 : 1);
      if (will >= f.px) return sold2(p, f.px);
      if (will > f.px * 0.72) {
        f.of = { n: pick1(WHO), p: Math.max(5, Math.round(will / 5) * 5) };
        Snd.fx('paper');
        say(f.of.n + ' propose ' + eur(f.of.p) + ' pour ' + vname(p) + '.', 0, 7000);
      } else {
        f.no++;
        f.last =
          (p.frame.mud || 0) > 0.4
            ? "Vous auriez pu passer un coup d'éponge."
            : pick1(["Trop cher pour ce que c'est.", "À ce prix-là, j'en prends une neuve.", 'Je repasserai. Peut-être.']);
      }
      if (mode == 'garage' && (tab == 'place' || tab == 'clients' || tab == '')) draw();
    }
  }
  function offer(p, a) {
    const o = p.fs?.of;
    if (!o) return;
    if (a == 'y') return sold2(p, o.p);
    if (a == 'c') {
      const m = Math.round((o.p + p.fs.px) / 10) * 5;
      if (Math.random() < 0.55) return sold2(p, m);
      say('« ' + eur(m) + ' ? Non, tant pis. »', 1);
      Snd.fx('bad');
    }
    delete p.fs.of;
    Snd.fx('paper');
    save();
    draw();
  }
  const poFee = () => 12 * CM[TY[S.stage - 1]];
  function openDay() {
    const c = poFee();
    if (S.po || S.t < (S.poc || 0) || S.money < c) return;
    pay(c);
    S.po = S.t + 150;
    Snd.fx('done');
    say('Portes ouvertes : les visiteurs arrivent.', 0, 6000);
    if (S.rem) move('remise');
    else draw();
    save();
  }
  const pix9 = (p) => vShot(p.frame.ty, p.eng?.set || Sim.full(p.frame.ty, {}), p.frame.col),
    pix = (p) => `<img src="${vShot(p.frame.ty, p.eng?.set || Sim.full(p.frame.ty, {}), p.frame.col)}" alt="">`,
    pid = (p) => S.park.indexOf(p),
    etat = (p) => {
      const e = p.eng;
      if (!e) return 'Sans moteur.';
      const b = Sim.broken(e.w);
      return b
        ? 'En panne : ' + CAS({ broken: b, en: e.set.en }) + '.'
        : p.frame.occ && !e.op
          ? "État inconnu tant que tu ne l'as pas démonté."
          : ['Comme neuf', 'Bon état', 'Pièces fatiguées', 'Pièces rincées'][wl(Math.max(...Object.values(e.w)))] + '.';
    };
  /* tes véhicules à toi : personne ne les vend, ne les répare pour un autre, ni ne les pose sur ton poste sans que tu le demandes */
  const mien = (p) => (p.frame.pv ? '<b>Dans ta collection.</b> ' : ''),
    pvB = (p) => (p.frame.rep || !p.eng ? '' : btn('pv:' + pid(p), p.frame.pv ? 'Sortir de la collection' : 'Garder dans ma collection'));
  function pvSet(i) {
    const p = S.park[i];
    if (!p || p.frame.rep || p.out) return;
    if (p.frame.pv) delete p.frame.pv;
    else {
      p.frame.pv = 1;
      delete p.fs;
      if (S.rem && inG({ id: p.sl || 1001 })) {
        const q = solLibre(S.rem, p.frame.ty);
        if (q) {
          delete p.sl;
          purge();
          poseSol(p, S.rem, q);
        }
      }
    }
    RQ.all = 1;
    stock();
    Snd.fx('paper');
    say(
      vname(p) +
        (p.frame.pv
          ? ' rejoint ta collection' + (slotOf(p) && !inG(slotOf(p)) ? ", à l'entrepôt." : '.')
          : ' redevient un véhicule comme les autres.'),
      1,
    );
    save();
    draw();
  }
  /* choisir avec quoi on roule, sans repasser par l'atelier */
  const avecUI = () => {
    const L = S.park
      .filter((p) => !p.frame.rep && p.eng && !p.eng.todo.length && !p.out && !p.fs && !Sim.broken(p.eng.w))
      .sort((a, b) => !!b.frame.pv - !!a.frame.pv || (b.frame.ty == S.ty) - (a.frame.ty == S.ty));
    return L.length && !busy() && !S.eng?.todo.length
      ? `<h4 class="alb">Prendre un autre véhicule</h4><div class="tiles">${L.slice(0, 12)
          .map(
            (p) =>
              `<button data-a="avec:${pid(p)}"><img src="${vShot(p.frame.ty, p.eng.set, p.frame.col)}" alt=""><b>${esc(vname(p))}</b>${p.frame.pv ? '<span>collection</span>' : ''}</button>`,
          )
          .join('')}</div>`
      : '';
  };
  const saleUI = (p) => {
    const f = p.fs,
      i = pid(p);
    if (p.frame.rep || p.frame.pv) return '';
    if (!p.eng) return '';
    const c9 = prixV(p, cote);
    if (!f) return btn('sset:' + i, `Mettre en vente<i>cote ${c9}</i>`);
    return f.of
      ? `<p><b>${f.of.n} propose ${eur(f.of.p)}.</b></p><div class="row mini3">${btn('ofy:' + i, 'Vendre', { go: 1 })}${btn('ofc:' + i, 'Couper la poire')}${btn('ofn:' + i, 'Refuser')}</div><p class="s">Tu en demandes ${eur(f.px)}.</p>`
      : `<p class="s">${f.no ? f.no + ' visiteur' + (f.no > 1 ? 's' : '') + ' reparti' + (f.no > 1 ? 's' : '') + (f.last ? '. « ' + f.last + ' »' : '.') : "En attente d'un visiteur."}</p><div class="prix"><button data-a="spx:${i}:-1" aria-label="Baisser le prix">−</button><div><b>${eur(f.px)}</b><span>cote ${c9}</span></div><button data-a="spx:${i}:1" aria-label="Monter le prix">+</button></div>${btn('sset:' + i, 'Retirer de la vente')}`;
  };
  const parkCard = (p) => {
    const i = pid(p),
      q = p.frame.rep;
    return `<div class="fiche ${q ? 'bon' : ''}"><h3>${esc(vname(p))}<span>${km(p.frame.km)}</span></h3>${pix(p)}<p>${mien(p)}${p.out ? (p.out.p < 0 ? "Un client l'essaie. " : 'En course, de retour dans ' + Math.max(1, Math.ceil(p.out.t - S.t)) + ' s. ') : ''}${q ? '« ' + q.t + ' »' : (slotOf(p) ? (inG(slotOf(p)) ? 'Au garage. ' : "À l'entrepôt. ") : 'Dans la cour, devant le garage. ') + (p.frame.ep && !p.eng ? 'Une épave retrouvée, sans moteur.' : etat(p))}</p>${saleUI(p)}${pvB(p)}<div class="row">${mPris(p) ? btn('go:mec', mPris(p) + ' le répare') : btn('unpark:' + i, "À l'atelier", { off: busy() })}${q || p.frame.pv ? '' : btn('flog:' + i, `Marchand<i>${prixV(p, worth)}</i>`)}</div></div>`;
  };
  const dealUI = {
    rep() {
      return (
        deck([
          ...S.rl.map(
            (q, i) =>
              `<div class="fiche bon"><h3>${TN[q.ty]}${de(q.who)}${KIND[q.kind] ? ', ' + KIND[q.kind] : ''}<span>${eur(q.fee)}</span></h3><p>« ${q.t} »</p><p class="s"><b>${need1(q)}${km(q.kmv)} au compteur. Doit tenir ${km(q.km)} ensuite.${q.lim ? ' À rendre en ' + q.lim / 60 + ' minutes.' : ''}</b></p>${btn('rtake:' + i, 'Prendre en réparation', { go: 1 })}${mecN() ? `<p class="d s">${mQui(q)}</p>` : ''}<div class="row mini">${btn('rno:' + i, 'Refuser')}${mecN() && (q.moi || !q.goal || MR().perf) ? btn('moi:' + i, q.moi ? "Laisser à l'atelier" : 'Garder pour moi') : ''}</div></div>`,
          ),
          ...S.park.filter((p) => p.frame.rep).map(parkCard),
          ...(S.rr || []).map(
            (r) =>
              `<div class="fiche"><h3>${r.who}<span>${TN[r.ty]}</span></h3><p class="${r.br ? 'bad' : ''}">${r.m || 'Reparti sur la route. Des nouvelles bientôt.'}</p></div>`,
          ),
        ]) +
        (S.rl.length
          ? ''
          : `<p class="c">${repOpen() ? "Personne pour l'instant. Quelqu'un finira bien par tomber en panne." : 'Vends un premier vélo : on saura que tu existes.'}</p>`)
      );
    },
    achat() {
      return S.ads.length
        ? deck(
            [...S.ads]
              .reverse()
              .map(
                (a) =>
                  `<div class="fiche"><h3>${TN[a.p.frame.ty]}<span>${eur(a.px)}</span></h3>${pix(a.p)}<p>« ${a.t} »</p><p class="s"><b>${km(a.p.frame.km)}, ${a.p.eng.set.cc} cm³${a.p.eng.set.cy > 1 ? ', ' + a.p.eng.set.cy + ' cylindres' : ''}</b>${a.rf ? '<br>Remis à neuf, il se vendrait ' + eur(a.rf) + '. Reste à savoir combien de pièces y passeront.' : ''}</p><div class="row">${btn('abuy:' + a.id, 'Acheter', { go: 1, off: S.money < a.px })}${btn('ahag:' + a.id, a.h ? 'Déjà négocié' : 'Négocier', { off: a.h })}</div></div>`,
              ),
          )
        : `<p class="c">${repOpen() ? "Pas d'annonce en ce moment." : 'Les petites annonces arrivent après ta première vente.'}</p>`;
    },
    vente() {
      const L = S.park.filter((p) => !p.frame.rep).sort((a, b) => !!b.fs?.of - !!a.fs?.of || !!b.fs - !!a.fs),
        w = (S.poc || 0) - S.t,
        own = S.frame && !S.frame.rep && S.eng && !S.eng.todo.length && !busy();
      return deck([
        ...(own
          ? [
              `<div class="fiche"><h3>${esc(vname({ frame: S.frame, eng: S.eng }))}<span>à l'atelier</span></h3>${pix({ frame: S.frame, eng: S.eng })}<p>À ranger d'abord, pour le mettre en vente.</p>${btn('park', 'Ranger')}</div>`,
            ]
          : []),
        ...L.map(parkCard),
        `<div class="fiche"><h3>Portes ouvertes<span>${eur(poFee())}</span></h3><p>Deux minutes et demie d'affluence : cinq fois plus de visiteurs pour tout ce qui est en vente.</p>${btn('po', S.po ? 'En cours' : w > 0 ? 'Prochaine dans ' + Math.ceil(w / 60) + ' min' : 'Ouvrir les portes', { go: L.some((p) => p.fs), off: !!S.po || w > 0 || S.money < poFee() || !L.some((p) => p.fs) })}</div>`,
      ]);
    },
  };
  const amenUI = () => {
    if (MV) {
      const q = slotOf(MV),
        o = CK == 'garage' ? S.rem : S.gar;
      return `<div class="fiche solo"><h3>${esc(vname(MV))}</h3><p>Fais-le glisser où tu veux. Sur un autre véhicule, ils échangent leur place.</p></div><div class="acts">${q && AU(q) ? ic('vrot', 'rot', 'Tourner') : ''}${o ? ic('vsend', 'depot', CK == 'garage' ? "À l'entrepôt" : 'Au garage') : ''}${ic('vend', 'undo', 'Terminer')}</div>`;
    }
    const g1 = CK == 'garage',
      sl1 = RGC().e.filter((e) => Remise.K[e.k].v),
      nx = g1 && GLV[S.gar.lv];
    if (sel) {
      const q = Remise.K[sel.k],
        p = q.v && inSlot(sel);
      return `<div class="fiche solo"><h3>${q.n}${p ? `<span>${esc(vname(p))}</span>` : ''}</h3><p>${q.d}</p></div><div class="acts">${ic('rrot', 'rot', 'Tourner')}${ic('rmov', 'undo', 'Déplacer')}${ic('rkill', 'del', 'Enlever +' + eur(q.c))}</div>`;
    }
    const nb = S.park.filter((p) => slotOf(p) && RGC().e.includes(slotOf(p))).length,
      n2 = reste(RGC(), 'velo'),
      n4 = reste(RGC(), 'auto');
    return `<p class="d s c hint">${tool ? Remise.K[tool].d + ' Pose le doigt, ajuste, relâche.' : (nb ? 'Fais glisser un véhicule pour le ranger ailleurs. ' : '') + (n2 ? 'Encore de la place pour ' + n2 + ' deux-roues' + (n4 ? ', ou ' + n4 + ' voiture' + (n4 > 1 ? 's' : '') : '') + '.' : "C'est plein.") + (yard().length ? ' ' + yard().length + ' dans la cour.' : '')}</p>${tool ? `<div class="acts">${ic('trot', 'rot', tr % 2 ? 'En travers' : 'En long')}${ic('tnone', 'undo', 'Terminer')}</div>` : nb > 1 ? `<div class="acts">${ic('ral', 'depot', 'Tout aligner')}</div>` : ''}<div class="tiles mach">${Object.keys(
      Remise.K,
    )
      .filter((k) => !AU({ k }) && (g1 || !Remise.K[k].g))
      .sort((a, b) => (Remise.K[b].g || 0) - (Remise.K[a].g || 0))
      .map((k) => {
        const q = Remise.K[k];
        return `<button data-a="rtool:${k}" aria-pressed="${tool == k}" class="${S.money < q.c ? 'poor' : ''}"><img src="${shot('rm-' + k, () => Remise.item(k), 0.95)}" alt=""><b>${q.n}</b><span>${eur(q.c)}</span></button>`;
      })
      .join('')}</div>${nx && !tool ? btn('gbuy', `${nx[0]}<i>${eur(nx[1])}</i>`, { c: 'wide', off: S.money < nx[1] }) : ''}`;
  };
  const placeUI = () => {
    const p = SP0;
    if (!p || pid(p) < 0) return '<p class="c">Rien ici.</p>';
    const q = p.frame.rep;
    return `<div class="fiche solo"><h3>${esc(vname(p))}<span>${km(p.frame.km)}</span></h3><p>${q ? `<b>Ce véhicule est à un client.</b> Tu as accepté sa réparation, il attend${q.fee ? ' et te paiera ' + eur(q.fee) : ''}. ${mecN() ? "Un mécanicien peut s'en charger, ou mets-le à l'atelier." : "Mets-le à l'atelier pour le réparer."}</p><p>« ${q.t} »` : etat(p)}${(p.frame.mud || 0) > 0.4 ? ' La boue fait fuir les acheteurs.' : ''}${dmg(p.frame) > 0.1 ? ' Cabossé à ' + ZCH[p.frame.dg.indexOf(dmg(p.frame))] + ' : il se vend moins cher.' : ''}</p>${p.eng?.mes && p.eng.mes.id === p.eng.id ? `<p class="s"><b>Mesuré :</b> ${mesD(p.eng.mes)}.</p>` : ''}${slotOf(p)?.k == 'vi' && !q ? btn('foto', S.t < (S.ftc || 0) ? 'Prochaine photo dans ' + Math.ceil((S.ftc - S.t) / 60) + ' min' : 'Prendre une photo', { off: S.t < (S.ftc || 0) }) : ''}${saleUI(p)}${pvB(p)}</div><div class="row">${btn('unpark:' + pid(p), "À l'atelier", { go: 1, off: busy() })}${btn('mvv', 'Déplacer')}${q || p.frame.pv ? '' : btn('flog:' + pid(p), `Marchand<i>${prixV(p, worth)}</i>`)}</div>${q ? '' : `<input id="vnm" type="text" maxlength="16" value="${esc(p.frame.nm || '')}" placeholder="Donne-lui un nom" aria-label="Nom du véhicule">`}`;
  };
  /* tête et foulard du pilote suivent la route */
  function rideAnim(B, v, st, lean, dt) {
    const r = B?.rider;
    if (!r?.sc) return;
    const w = Math.min(1, v / 14);
    r.hd.rotation.y += (-st * 0.5 - r.hd.rotation.y) * Math.min(1, dt * 6);
    r.hd.rotation.x += (-lean * 0.6 - r.hd.rotation.x) * Math.min(1, dt * 6);
    if (calm) return;
    r.sc.forEach((g, i) => {
      g.rotation.z = (1 - w) * (i ? 0.22 : 0.95) + w * Math.sin(S.t * (9 + v * 0.5) - i * 1.1) * (0.09 + i * 0.05);
      g.rotation.y = w * Math.sin(S.t * 7 - i * 0.9) * 0.16;
    });
  }

  /* ---------- plusieurs ateliers, un seul marché ---------- */
  const pack = (S0) =>
      JSON.stringify(S0, function (k, v) {
        return k == 'fac' && this === S0 && S0.facs ? undefined : v;
      }),
    WGF = (ty) => Fac.WG[ty] || 1;
  function relink(o) {
    if (o.facs?.length) {
      o.fi = Math.min(o.fi || 0, o.facs.length - 1);
      o.fac = o.facs[o.fi];
    } else if (o.fac) {
      o.facs = [o.fac];
      o.fi = 0;
    }
    for (const F of o.facs || [])
      if (!F.v) {
        F.v = 8;
        F.leg = 1;
        F.por = 0;
        F.staff = Math.min(F.staff || 0, F.e.filter((e) => Fac.K[e.k].h).length);
        for (const e of F.e) e.pc = e.old ? 0 : (Fac.OLD[e.k] ?? 0);
      }
    o.mkt ??= { velo: 1, mob: 1, moto: 1, auto: 1 };
    for (const t of TY) {
      o.mkt[t] ??= 1;
      o.sat[t] ??= 0;
      o.draft[t] ??= Sim.full(t, {});
    }
    o.gen ??= {};
    if (o.ter || o.fac) terInit(o);
    solDehors(o);
    return o;
  }
  function solDehors(o) {
    let n = 0;
    for (const F of o.facs || []) {
      const L = F.e.filter((e) => e.k == 'sol');
      if (L.length) {
        n += L.length;
        F.e = F.e.filter((e) => e.k != 'sol');
        Fac.index(F);
      }
    }
    for (const p of o.plans || []) p.e = p.e.filter((e) => e.k != 'sol');
    if (!n) return;
    const Z = o.ter;
    let c = n * 2,
      mis = 0;
    for (const [w, h] of [
      [8, 4],
      [8, 3],
      [6, 3],
      [8, 2],
      [6, 2],
      [4, 3],
      [5, 2],
      [4, 2],
      [3, 2],
      [2, 2],
      [2, 1],
      [1, 2],
    ])
      while (Z && c >= w * h) {
        let b = null;
        for (let y = 0; !b && y <= Terrain.H0 - h; y++)
          for (let x = 0; !b && x <= Terrain.W0 - w; x++)
            if (Terrain.owned(Z, x, y, w, h) && Terrain.clear(Z, x, y, w, h)) b = { k: 'sol', x, y, w, h, id: ++Z.n, pc: Terrain.K.sol.m2 * w * h };
        if (!b) break;
        Z.b.push(b);
        c -= w * h;
        mis += w * h;
      }
    if (c > 0) o.money += (c / 2) * Fac.K.sol.c;
    setTimeout(
      () =>
        say(
          mis
            ? 'Tes panneaux solaires sont maintenant dehors, sur ton terrain. Leur courant sert à tous tes ateliers.' +
                (c > 0 ? " Ceux qui n'avaient pas de place te sont remboursés." : '')
            : 'Les panneaux solaires se posent maintenant dehors. Les tiens te sont remboursés.',
          0,
          11000,
        ),
      2500,
    );
  }
  const memEn = (k, a, b) =>
    !b || !/^(bloc|vil|moteur|sta|bat|pil)$/.test(k) || (k == 'bat' || k == 'pil' ? a.set.en == b.set.en : Sim.elec(a.set) == Sim.elec(b.set));
  const pinOf = (F) => S.pins.find((p) => p.id == F?.pin),
    MKT = Sim.TT({ velo: 1, mob: 0.75, moto: 0.5, auto: 0.28 }, 'w');
  function sortM(F, x) {
    const R = modsOf(F).filter((p) => p.id != x);
    if (!R.length) {
      F.pin = null;
      F.lig = [];
      return;
    }
    Fac.retire(F, x, R.length == 1 ? R[0].id : null);
    F.pin = R[0].id;
    F.lig = R.slice(1).map((p) => p.id);
    F.q = null;
    setM(F);
  }
  function facStep(dt) {
    nrTick(dt);
    if (!S.facs?.length) return;
    const seen = {};
    reseau();
    for (const F of S.facs) {
      const p = pinOf(F);
      setM(F);
      if (F.lig?.length)
        for (const q of modsOf(F))
          if (q.ty != p?.ty && !seen[q.ty]) {
            seen[q.ty] = 1;
            S.mkt[q.ty] = Math.min(1, S.mkt[q.ty] + dt * 0.0055 * MKT[q.ty] * (S.biz.marche ? 1.6 : 1) * conK(q.ty) * (0.42 + 1.75 * share(q.ty)[0]));
          }
      if (p) {
        F.dem = S.mkt[p.ty];
        F.dk = seen[p.ty] ? 0 : MKT[p.ty] * (S.biz.marche ? 1.6 : 1) * conK(p.ty) * (0.42 + 1.75 * share(p.ty)[0]);
        seen[p.ty] = 1;
      }
      const was = F.strike;
      F.dm ? (F.strike = false) : Fac.step(F, dt, HF(F));
      if (F.strike && !was) {
        say((F.nom || "L'usine") + " : plus d'argent pour les salaires, tout s'arrête.", 0, 7000);
        Snd.fx('bad');
      }
      if (p) S.mkt[p.ty] = F.dem;
    }
    for (const t in MKT) if (!seen[t]) S.mkt[t] = Math.min(1, S.mkt[t] + dt * 0.0055 * MKT[t]);
    for (const k in S.exp || {}) for (const t in S.exp[k].d || {}) S.exp[k].d[t] = Math.min(1, S.exp[k].d[t] + dt * 0.0032 * MKT[t]);
    setM(S.fac);
  }
  function selHall(i) {
    if (!S.facs[i]) return;
    S.fi = i;
    S.fac = S.facs[i];
    if (HL) {
      for (const g of FM.values()) World.trash(g);
      HL.scene.traverse((o) => o.geometry?.dispose());
    }
    HL = null;
    FM.clear();
    UN = [];
    PM = null;
    PK = '';
    sel = null;
    const o = OV.usine;
    o.x = 0;
    o.z = 0;
    o.d = clamp(S.fac.w * 2.7, 30, 84);
    spot = '';
    move('usine');
    save();
  }

  /* ---------- terrain et chantiers ---------- */
  let TR = null,
    TM1 = new Map(),
    TSL = null,
    TP = null,
    TD = null,
    TVI = [],
    TSK = '';
  const doneB = (b) => !b.t1 || (S.t >= b.t1 && (b.k != 'hall' || b.fi != null)),
    cntB = (k, all) => ALLB().filter((b) => b.k == k && (all || doneB(b))).length,
    hasB = (k) => cntB(k) > 0;
  function terInit(o) {
    const Z = (o.ter ??= { p: [Terrain.START], n: 2, b: [{ k: 'gar', x: 8, y: 15, w: 2, h: 2, id: 1 }] });
    if (o.fac && !Z.b.some((b) => b.k == 'hall')) Z.b.push({ k: 'hall', x: 11, y: 12, w: 5, h: 3, id: ++Z.n, fi: 0 });
    if (o.rem && !Z.b.some((b) => b.k == 'ent')) {
      for (const y of [12, 13, 16, 15, 14])
        for (let x = 8; x < 15; x++)
          if (!Z.b.some((b) => b.k == 'ent') && Terrain.clear(Z, x, y, 2, 2)) Z.b.push({ k: 'ent', x, y, w: 2, h: 2, id: ++Z.n });
    }
    if (o.fac && !o.fac.nom) o.fac.nom = 'Atelier 1';
  }
  const seasonK = () => ({ sn: snowT() > 0.5, au: bump(2.5, 0.5) > 0.5 });
  function terDraw(dt) {
    TR ??= Terrain.scene();
    const Z = ZC(),
      k = Z.p.join() + JSON.stringify(seasonK());
    if (TSK != k) {
      TSK = k;
      TR.land(Z, seasonK());
    }
    for (const [b, g] of TM1)
      if (!Z.b.includes(b) || (g.userData.c && doneB(b))) {
        World.trash(g);
        TM1.delete(b);
      }
    {
      const E9 = Z.b.filter((b) => b.k != 'lieu' && (!b.t1 || doneB(b))),
        ke = E9.map((b) => [b.id, b.x, b.y]).join('/');
      if (TR.ke != ke) {
        TR.ke = ke;
        TR.reseau(E9);
      }
    }
    for (const b of Z.b) {
      let g = TM1.get(b);
      if (!g) {
        g = Terrain.building(b, doneB(b) ? 1 : 0);
        const p = Terrain.pos(b.x + b.w / 2, b.y + b.h / 2);
        g.position.copy(p);
        TR.scene.add(g);
        TM1.set(b, g);
      }
      if (g.userData.c) {
        if (Math.random() < dt * 0.35) Snd.fx('hammer');
        const q = clamp((S.t - b.t0) / (b.t1 - b.t0), 0.03, 1);
        g.userData.main.scale.y = q;
        if (!calm) g.userData.f.rotation.y = Math.sin(S.t * 0.25 + b.id) * 0.9;
      }
    }
    /* camions sur la route : livraisons et transferts réels */
    if ((terDraw.t = (terDraw.t || 0) - dt) < 0) {
      terDraw.t = rand(5, 11);
      if (TVI.length < 8) TVI.push({ x: -95, s: rand(9, 13), st: 0 });
    }
    for (const t of TVI) {
      if (t.at != null && !t.st && t.x > t.at) {
        t.st = 3.5;
        Snd.fx('truck');
      }
      if (t.st > 0) {
        t.st -= dt;
        if (t.st <= 0) {
          t.at = null;
        }
      } else t.x += t.s * dt;
      t.z = (Terrain.H0 * Terrain.CS) / 2 + 6.2;
      t.a = 0;
    }
    TVI = TVI.filter((t) => t.x < 100);
    TR.trucks(TVI);
    const mk = TR.mark,
      box = (b, c) => {
        const p = Terrain.pos(b.x + b.w / 2, b.y + b.h / 2);
        mk.visible = true;
        mk.scale.set(b.w * Terrain.CS, 0.3, b.h * Terrain.CS);
        mk.position.set(p.x, 0.16, p.z);
        mk.material.color.set(c);
      };
    mk.visible = false;
    TR.grid.visible = tab == 'bat';
    if (TP) box(TP, TP.ok ? 0x7fd08a : 0xff5a3c);
    else if (TSL?.p != null) box({ x: (TSL.p % 3) * Terrain.PW, y: ((TSL.p / 3) | 0) * Terrain.PH, w: Terrain.PW, h: Terrain.PH }, 0xe6a322);
    else if (TSL) box(TSL, 0xe6a322);
    TR.sun.shadow.needsUpdate = true;
    R.toneMappingExposure = TR.look(night(), rainK());
    World.wx.mud.value = World.wx.wet.value = 0;
    FX.render(TR.scene, cam, { rad: 1.6, ka: 1, sat: 1.1, kb: 0.4, th: 1.6, t: S.t, vg: 0.3, sun: V(26, 40, 24).normalize() });
  }
  const tcell = (e) => {
      ray.setFromCamera(ndc(e), cam);
      const p = ray.ray.intersectPlane(ground, V(0, 0, 0));
      return p && TR.cell(p);
    },
    tb = () => spot == 'terrain' && tab == 'bat' && !!tool && mode == 'garage';
  function tprev(e, start) {
    const c = tcell(e);
    if (!c) return;
    if (tool == 'mv') {
      const b = MVB;
      if (!b) return;
      TP = { k: b.k, w: b.w, h: b.h, x: clamp(c[0] - (b.w >> 1), 0, Terrain.W0 - b.w), y: clamp(c[1] - (b.h >> 1), 0, Terrain.H0 - b.h) };
      TP.c = mvC(b);
      TP.own = Terrain.owned(ZC(), TP.x, TP.y, b.w, b.h);
      TP.free = Terrain.clear(ZC(), TP.x, TP.y, b.w, b.h, b);
      TP.ok = TP.own && TP.free && (TP.x != b.x || TP.y != b.y);
      return;
    }
    const q = Terrain.K[tool],
      n = cntB(tool, 1);
    if (!q.s) {
      if (start || !TD) TD = c;
      const x = Math.min(TD[0], c[0]),
        y = Math.min(TD[1], c[1]);
      let w = Math.min(8, Math.abs(c[0] - TD[0]) + 1),
        h = Math.min(5, Math.abs(c[1] - TD[1]) + 1);
      TP = { k: tool, x: c[0] < TD[0] ? TD[0] - w + 1 : x, y: c[1] < TD[1] ? TD[1] - h + 1 : y, w, h };
      TP.small = tool == 'hall' && (w < 3 || h < 2);
    } else {
      const [w, h] = q.s;
      TP = { k: tool, w, h, x: clamp(c[0] - (w >> 1), 0, Terrain.W0 - w), y: clamp(c[1] - (h >> 1), 0, Terrain.H0 - h) };
    }
    TP.c = Terrain.price(tool, TP.w, TP.h, n);
    TP.own = Terrain.owned(ZC(), TP.x, TP.y, TP.w, TP.h);
    TP.free = Terrain.clear(ZC(), TP.x, TP.y, TP.w, TP.h);
    TP.sie = tool == 'cre' && !hasB('sie') && !S.libre;
    TP.ok = TP.own && TP.free && !TP.small && n < q.max && !TP.sie;
  }
  function tapTer(e) {
    const c = tcell(e);
    if (!c) return;
    const b = ZC().b.find((b) => c[0] >= b.x && c[1] >= b.y && c[0] < b.x + b.w && c[1] < b.y + b.h);
    if (b) {
      if (b.k == 'gar') return move('garage');
      if (b.k == 'ent') return move('remise');
      if (b.k == 'lieu') return say(Terrain.SITE[b.site], 1);
      TSL = b;
    } else {
      if (c[0] < 0 || c[1] < 0 || c[0] >= Terrain.W0 || c[1] >= Terrain.H0) return;
      const i = Terrain.parcel(...c);
      if (ZC().one || ZC().p.includes(i)) {
        if (tab == 'lot') openTab('');
        return;
      }
      TSL = { p: i };
    }
    const t = TSL;
    openTab('lot');
    TSL = t;
    draw();
  }
  /* ---------- déplacer ou démolir ce qui est déjà bâti ---------- */
  let MVB = null;
  const fixeB = (b) => b.k == 'gar' || b.k == 'ent',
    prixB = (b) => b.pc || Terrain.price(b.k, b.w, b.h, 0),
    mvC = (b) => (fixeB(b) ? 2500 : Math.max(200, Math.round((prixB(b) * 0.12) / 100) * 100)),
    nomB = (b) =>
      b.k == 'gar' ? 'Garage' : b.k == 'ent' ? 'Entrepôt' : b.k == 'hall' ? S.facs?.[b.fi]?.nom || 'Atelier' : Terrain.K[b.k]?.n || 'Bâtiment',
    movB = (b) => fixeB(b) || (Terrain.K[b.k] && doneB(b));
  const machV = (F) => F.e.reduce((a, e) => a + (e.old ? 0 : (e.pc ?? Fac.K[e.k].c)), 0),
    razC = (b) => Math.round(prixB(b) * 0.4 + (b.k == 'hall' && S.facs[b.fi] ? machV(S.facs[b.fi]) : 0));
  const mvUI = () => {
      const b = MVB;
      return `<p class="d s c hint"><b>${esc(nomB(b))}.</b> ${!TP ? 'Pose le doigt à son nouvel emplacement.' : !TP.own ? "Cette parcelle n'est pas à toi." : !TP.free ? 'La place est prise.' : !TP.ok ? 'Il y est déjà.' : fixeB(b) ? "Tout ce qu'il contient suit." : `Tout ce qu'il contient suit. ${Math.ceil(mvT(b) / 60)} min de chantier${b.k == 'hall' ? ", la production s'arrête pendant ce temps" : ''}.`}</p><div class="make"><button data-a="tnone2" aria-label="Annuler">${I.undo}</button>${btn('tmvok', `Déplacer<i>${eur(mvC(b))}</i>`, { go: 1, off: !TP?.ok || S.money < mvC(b) })}</div>${S.money < mvC(b) ? `<p class="bad s c">Il manque ${eur(mvC(b) - S.money)}.</p>` : ''}`;
    },
    mvT = (b) => Math.max(15, Terrain.time(b.k, b.w, b.h) * 0.25);
  function deplace() {
    const b = MVB,
      q = TP;
    if (!b || !q?.ok || S.money < mvC(b)) return;
    pay(mvC(b));
    b.x = q.x;
    b.y = q.y;
    const g = TM1.get(b);
    if (g) {
      World.trash(g);
      TM1.delete(b);
    }
    if (!fixeB(b)) {
      b.ok = 1;
      b.mv = 1;
      b.t0 = S.t;
      b.t1 = S.t + mvT(b);
      if (b.k == 'hall' && S.facs[b.fi]) S.facs[b.fi].dm = 1;
      fsync();
    }
    MVB = TP = tool = null;
    Snd.fx('forge');
    say(nomB(b) + (b.mv ? ' : le déménagement commence.' : ' : déplacé.'), 0, 5000);
    save();
    openTab('');
  }
  /* un atelier disparaît : les machines sont revendues, l'équipe s'en va, et les numéros des autres ateliers se resserrent */
  function raze(b) {
    const i = b.fi,
      F = S.facs?.[i];
    if (F) {
      S.facs.splice(i, 1);
      for (const q of ALLB()) if (q.k == 'hall' && q.fi > i) q.fi--;
      const dec = (n) => (n > i ? n - 1 : n);
      S.trs = (S.trs || []).filter((t) => t.to != i && t.fr != i);
      for (const t of S.trs) {
        t.to = dec(t.to);
        t.fr = dec(t.fr);
      }
      for (const G of S.facs)
        for (const e of G.e)
          if (e.to != null) {
            if (e.to == i) delete e.to;
            else e.to = dec(e.to);
          }
      if (HL) {
        for (const g of FM.values()) World.trash(g);
        HL.scene.traverse((o) => o.geometry?.dispose());
      }
      HL = null;
      FM.clear();
      UN = [];
      PM = null;
      PK = '';
      sel = null;
      S.fi = Math.min(dec(S.fi || 0), Math.max(0, S.facs.length - 1));
      S.fac = S.facs[S.fi] || null;
      setM(S.fac);
    }
  }
  function tbuild() {
    const q = TP;
    if (!q?.ok || S.money < q.c) return;
    pay(q.c);
    const b = { k: q.k, x: q.x, y: q.y, w: q.w, h: q.h, id: ++ZC().n, t0: S.t, t1: S.t + Terrain.time(q.k, q.w, q.h), pc: q.c };
    ZC().b.push(b);
    TP = null;
    tool = null;
    Snd.fx('forge');
    say('Le chantier commence : ' + Terrain.K[q.k].n.toLowerCase() + ', ' + Math.ceil((b.t1 - b.t0) / 60) + ' min.', 0, 6000);
    save();
    draw();
  }
  function terTick(dt) {
    if (!S.ter) return;
    for (const b of ALLB())
      if (b.mv && S.t >= b.t1) {
        delete b.mv;
        if (b.k == 'hall' && S.facs[b.fi]) delete S.facs[b.fi].dm;
        fsync();
        Snd.fx('done');
        say(nomB(b) + ' : réinstallé, tout est en place.', 0, 7000);
        save();
        if (mode == 'garage' && spot == 'terrain') draw();
      }
    for (const Z of ZALL())
      for (const b of Z.b)
        if (b.t1 && !b.ok && S.t >= b.t1) {
          b.ok = 1;
          if (b.k == 'hall') {
            const F = Fac.make(b.w * 4, b.h * 4);
            F.v = 8;
            S.facs ??= [];
            F.nom = 'Atelier ' + (S.facs.length + 1);
            F.site = Object.keys(S.lots || {}).find((k) => S.lots[k] === Z) || 'gar';
            b.fi = S.facs.length;
            S.facs.push(F);
            if (S.facs.length == 1) {
              S.fac = F;
              S.fi = 0;
            }
          }
          fsync();
          Snd.fx('done');
          say((b.k == 'hall' ? S.facs[b.fi].nom : Terrain.K[b.k].n) + ' : le chantier est terminé.', 0, 8000);
          press('Un nouveau bâtiment sort de terre', Terrain.K[b.k].n + ', au bord de la nationale.');
          save();
          if (mode == 'garage' && spot == 'terrain') draw();
        }
    if ((terTick.t = (terTick.t || 0) + dt) < 2) return;
    const h = terTick.t / 60;
    terTick.t = 0;
    S.money = Math.max(0, S.money - UPK() * h);
    intTick(h);
    marTick();
    reaTick(h);
    spoTick(h);
    /* quais : un camion part quand un autre atelier attend la même pièce */
    S.trs ??= [];
    for (const t of [...S.trs])
      if (S.t > t.t) {
        S.trs.splice(S.trs.indexOf(t), 1);
        const F = S.facs[t.to],
          e = F?.e.find((e) => e.k == 'qa' && e.m == t.k && e.out.length < 40);
        if (!e) continue;
        setM(F);
        const L = modsOf(F),
          p0 = L[0];
        for (const o of t.L) {
          const b = Fac.base(o.k),
            g = Fac.tag(o.k);
          let k = b;
          if (b == 'veh') {
            k = 'veh@' + g;
            if (!(F.vk ??= []).includes(k) && !L.some((p) => p.id == g)) F.vk.push(k);
            if (L.length < 2 && p0?.id == g) k = 'veh';
          } else if (Fac.COMP.includes(b) && L.length > 1) {
            const ty = S.pins.find((p) => p.id == g)?.ty;
            k =
              b +
              '@' +
              (
                L.find((p) => p.id == g) ||
                L.find(
                  (p) =>
                    p.ty == ty &&
                    memEn(
                      b,
                      p,
                      S.pins.find((q) => q.id == g),
                    ),
                ) ||
                L.find((p) => p.ty == ty) ||
                p0
              ).id;
          }
          e.out.push({ ...o, k });
        }
        e.last = S.t;
        e.lk = t.L[0]?.k;
        e.ln = t.L.length;
      }
    (S.facs || []).forEach((F, i) => {
      const L = modsOf(F);
      if (!L.length) return;
      for (const e of F.e)
        if (e.k == 'qa' && e.out.length < 12 && !S.trs.some((t) => t.to == i && t.k == e.m)) {
          e.msg = 'Attend un camion : ' + Fac.NM[e.m];
          for (const F2 of S.facs) {
            if (F2 == F) continue;
            const L2 = modsOf(F2);
            if (!L2.length) continue;
            const d = F2.e.find((d) => d.k == 'qd' && d.m == e.m && (d.to == null || d.to == i) && d.out.length >= 4);
            if (!d) continue;
            const P = [];
            let ko = '';
            if (Fac.COMP.includes(e.m) || e.m == 'veh') {
              const T = L.map((p) => p.ty),
                kind = (o) => S.pins.find((p) => p.id == Fac.tag(o.k)) || L2[0];
              for (let j = 0; j < d.out.length && P.length < 12;) {
                const o = d.out[j],
                  p = kind(o);
                if (e.m == 'veh' || L.some((q) => q.ty == p.ty && memEn(e.m, q, p))) {
                  d.out.splice(j, 1);
                  P.push({ ...o, k: Fac.base(o.k) + '@' + p.id });
                } else {
                  ko = p.ty;
                  j++;
                }
              }
              if (P.length && P.length < 4) {
                d.out.unshift(...P);
                continue;
              }
            } else {
              const tb = (L) => Math.min(...L.map((p) => Fac.TM[p.ty])),
                rt = tb(L2) / tb(L),
                n = rt > 1 ? Math.max(1, Math.min(12, Math.round(36 / rt))) : Math.min(24, d.out.length),
                v = Math.min(n, d.out.length);
              d.out.splice(0, v);
              e.fr = (e.fr || 0) + v * rt;
              const m = Math.floor(e.fr + 1e-6);
              e.fr -= m;
              for (let j = 0; j < Math.min(40, m); j++) P.push({ k: e.m });
              if (!P.length) {
                d.nb = (d.nb || 0) + 1;
                e.msg = 'Matière trop légère pour ce véhicule, encore un camion';
              }
            }
            if (ko && !P.length) {
              e.msg = 'Les pièces de ' + TN[ko].toLowerCase() + " ne vont sur aucun modèle d'ici";
              continue;
            }
            const loin = siteOf(F) != siteOf(F2),
              c = Math.min(S.money, (loin ? 20 : 6) * CM[L[0].ty]);
            S.trs.push({ to: i, fr: S.facs.indexOf(F2), k: e.m, L: P, t0: S.t, t: S.t + (loin ? 55 : 22) });
            d.nb = (d.nb || 0) + 1;
            e.msg = '';
            pay(c);
            const b = ZC().b.find((b) => b.fi === i);
            if (b) TVI.push({ x: -95, s: 12, st: 0, at: Terrain.pos(b.x + b.w / 2, 0).x });
            break;
          }
        }
    });
  }
  const UPK = () => ALLB().reduce((a, b) => a + (Terrain.K[b.k] && doneB(b) ? Terrain.K[b.k].up : 0), 0),
    WAGE = () => (S.facs || []).reduce((a, F) => a + (F.off ? 0 : Fac.wages(F, pinOf(F)?.ty)), 0);
  const batUI = () => {
    if (tool == 'mv' && MVB) return mvUI();
    const q = tool && Terrain.K[tool];
    return `<p class="d s c hint">${!q ? 'Choisis un bâtiment. Les parcelles avec un panneau sont à vendre.' : TP ? (TP.sie ? "Il faut d'abord ton Siège social." : TP.small ? 'Trop petit : trace au moins 3 cases sur 2.' : !TP.own ? "Cette parcelle n'est pas à toi." : !TP.free ? 'La place est prise.' : cntB(tool, 1) >= q.max ? 'Tu en as déjà assez.' : tool == 'hall' ? `${TP.w * 4} × ${TP.h * 4} cases à l'intérieur, chantier de ${Math.ceil(Terrain.time('hall', TP.w, TP.h) / 60)} min.` : tool == 'sol' ? `${TP.w * TP.h} rangées : jusqu'à ${num(2.5 * TP.w * TP.h, 1)} unités de courant en plein soleil.` : q.d) : !q.s ? 'Pose le doigt et glisse pour tracer sa taille.' : 'Pose le doigt où tu veux le construire.'}</p>${tool ? `<div class="make"><button data-a="tnone2" aria-label="Annuler">${I.undo}</button>${btn('tbuild', `Construire<i>${TP ? eur(TP.c) : ''}</i>`, { go: 1, off: !TP?.ok || S.money < TP.c })}</div>${TP?.ok && S.money < TP.c ? `<p class="bad s c">Il manque ${eur(TP.c - S.money)}.</p>` : ''}` : ''}${
      tool
        ? ''
        : `<div class="strip">${ZC()
            .b.filter(movB)
            .map((b) => btn('tmv:' + b.id, 'Déplacer ' + esc(nomB(b))))
            .join('')}</div>`
    }<div class="tiles mach">${Object.keys(Terrain.K)
      .filter((k) => k != 'sol' || tec('sola'))
      .map((k) => {
        const b = Terrain.K[k],
          [w, h] = b.s || (k == 'sol' ? [3, 2] : [5, 3]),
          full1 = cntB(k, 1) >= b.max;
        return `<button data-a="ttool:${k}" aria-pressed="${tool == k}" class="${full1 || S.money < Terrain.price(k, k == 'sol' ? 1 : 3, k == 'sol' ? 1 : 2, cntB(k, 1)) ? 'poor' : ''}"><img src="${shot('tb-' + k, () => Terrain.building({ k, w, h }, 1), 0.9)}" alt=""><b>${b.n}</b><span>${full1 ? 'construit' : (b.s ? '' : 'dès ') + eur(Terrain.price(k, k == 'sol' ? 1 : 3, k == 'sol' ? 1 : 2, cntB(k, 1)))}</span></button>`;
      })
      .join('')}</div>`;
  };
  const lotUI = () => {
    const b = TSL;
    if (!b) return '';
    if (b.k == 'gar') {
      const q = GLV[S.gar.lv];
      return deck([
        `<div class="fiche"><h3>Ton garage<span>${['petite porte', 'grande porte', 'poids lourds'][gat()]}</span></h3><p>${['Vélos, motos, voitures, buggys, supercars et monoplaces y entrent. Un fourgon ou un tracteur, non.', 'Tout passe, sauf les camions et les autobus.', 'Tout passe, même un autobus.'][gat()]}</p>${btn('gin', 'Entrer', { go: 1 })}</div>`,
        agrUI(),
        q
          ? `<div class="fiche"><h3>${q[0]}<span>${eur(q[1])}</span></h3><p>${q[4]}</p>${btn('gbuy', 'Agrandir le rangement', { off: S.money < q[1] })}</div>`
          : '',
      ]);
    }
    if (b.p != null) {
      const c = Terrain.PRICE[b.p],
        near1 = S.ter.p.some((i) => Math.abs((i % 3) - (b.p % 3)) + Math.abs(((i / 3) | 0) - ((b.p / 3) | 0)) == 1);
      return `<div class="fiche solo"><h3>Parcelle à vendre<span>${eur(c)}</span></h3><p>${Terrain.PW} × ${Terrain.PH} cases, sans condition. Tu y construis ce que tu veux.</p>${near1 ? btn('tland:' + b.p, 'Acheter la parcelle', { go: 1, off: S.money < c }) + (S.money < c ? `<p class="d s">Il manque ${eur(c - S.money)}.</p>` : '') : '<p class="s"><b>Achète d\'abord une parcelle voisine.</b></p>'}</div>`;
    }
    const q = Terrain.K[b.k];
    if (!doneB(b))
      return `<div class="fiche solo"><h3>${q.n}<span>chantier</span></h3><div class="pb"><div style="width:${((S.t - b.t0) / (b.t1 - b.t0)) * 100}%"></div></div><p>Encore ${Math.ceil((b.t1 - S.t) / 60)} min.</p></div>`;
    if (b.k == 'hall') {
      const F = S.facs[b.fi],
        p = pinOf(F),
        L = F.last || [],
        mn = L.filter((q) => S.t - q[0] < 180);
      return `<div class="fiche solo"><h3>${esc(F.nom)}<span>${F.w} × ${F.h}</span></h3><p>${p ? 'Produit ' + esc(p.n) + '. ' : 'Aucun modèle choisi. '}${F.staff} ouvriers, ${mn.length ? num(mn.length / Math.min(3, Math.max(0.5, (S.t - mn[0][0]) / 60)), 1) + ' ventes par minute' : 'aucune vente récente'}.${F.off ? " <b>À l'arrêt.</b>" : ''}</p>${btn('tin:' + b.fi, 'Entrer', { go: 1 })}<div class="row">${btn('tmv:' + b.id, `Déplacer<i>${eur(mvC(b))}</i>`)}${btn('tdel', `Démolir<i>+${eur(razC(b))}</i>`)}</div></div><input id="hnm" data-f="${b.fi}" type="text" maxlength="16" value="${esc(F.nom)}" aria-label="Nom de l'atelier">`;
    }
    const N9 = b.k == 'sol' && reseau(),
      bas = `<div class="row">${btn('tmv:' + b.id, `Déplacer<i>${eur(mvC(b))}</i>`)}${btn('tdel', `Démolir<i>+${eur(razC(b))}</i>`)}</div></div>`;
    if (N9)
      return `<div class="fiche solo"><h3>${q.n}<span>${b.w} × ${b.h}</span></h3><p>Il donne <b>${num(solU(b) * soleil(), 1)} unités</b> en ce moment, sur ${num(solU(b) * (World.TK.batt ? 0.88 : 1), 1)} au mieux.${World.TK.batt ? ' Les batteries prennent le relais la nuit.' : nightT() > 0.5 ? ' Il fait nuit.' : (S.wx?.r || 0) > 0.3 ? ' La pluie le bride.' : ''}</p><p><b>Réseau de tous tes ateliers :</b> ${num(N9.sup, 0)} unités produites, ${num(N9.need, 0)} utilisées.${N9.k < 0.97 ? ' <b>Il en manque.</b>' : ''}</p>${bas}`;
    return `<div class="fiche solo"><h3>${q.n}<span>${eur(q.up)} par min</span></h3><p>${q.d}</p>${btn('tent', 'Entrer', { go: 1 })}${bas}`;
  };

  /* ---------- les clients se souviennent ---------- */
  const pers = (c) => {
    const k = c.n.split(',')[0];
    return ((S.ppl ??= {})[k] ??= { n: c.n, m: 0, b: 0, t: 0 });
  };
  /* un habitué revient avec la suite de son histoire. Chacun a la sienne, en quatre visites */
  function histo(t) {
    const L = Object.entries(S.ppl || {}).filter(
      ([, p]) =>
        p.m > -2 &&
        p.b &&
        p.g &&
        !p.fin &&
        S.t - p.t > 150 &&
        !S.board.some((k) => CL(k)?.n == p.n) &&
        !S.sold.some((s) => s.step < 2 && CL(s.k)?.n == p.n),
    );
    if (!L.length || Math.random() > 0.45) return null;
    const [k, p] = pick1(L);
    if (p.a == null) {
      const pris = Object.values(S.ppl).map((q) => q.a);
      const F = Plus.HIS.map((_, i) => i).filter((i) => !pris.includes(i));
      p.a = pick1(F.length ? F : Plus.HIS.map((_, i) => i));
      p.c = 0;
    }
    const T9 = S.libre ? new Proxy({}, { get: () => 1 }) : S.tech,
      va = () => Plus.PRO[Plus.HIS[p.a].c[p.c][0]].ok(t, T9);
    /* un chapitre impossible avec ce genre de machine : on passe au suivant, sauf si c'est le dernier */
    if (!va()) {
      if (p.c + 1 >= Plus.HIS[p.a].c.length) return null;
      p.c++;
      if (!va()) return null;
    }
    const q = Plus.HIS[p.a].c[p.c];
    return {
      k,
      a: p.a,
      c: p.c,
      n: p.n,
      q: q[0],
      t: (p.rate ? 'La dernière ne convenait pas, et je te laisse une chance. ' : '') + q[1],
    };
  }
  /* la visite est finie : on passe au chapitre suivant, ou il retente */
  function suite(c, ok) {
    if (!c?.his) return;
    const p = pers(c);
    if (!ok) {
      p.rate = 1;
      return;
    }
    p.rate = 0;
    p.c = c.his[1] + 1;
    if (p.c < Plus.HIS[c.his[0]].c.length) return;
    p.fin = 1;
    const w = Math.round(c.pay * 0.5);
    pay(-w);
    S.rep += 5;
    know(40, 1);
    const n = c.n.split(',')[0];
    press(Plus.HIS[c.his[0]].t + ' : la fin', n + ' ' + Plus.HIS[c.his[0]].f);
    say(n + ' ' + Plus.HIS[c.his[0]].f + ' En remerciement : ' + eur(w) + '.', 0, 10000);
  }
  function remember(c) {
    const L = Object.values(S.ppl || {}).filter((p) => p.fin && p.m >= 0 && S.t - p.t > 400 && !S.board.some((k) => CL(k)?.n == p.n));
    if (L.length && Math.random() < 0.2) {
      const p = pick1(L);
      c.n = p.n;
      c.mem = p.b;
    } else if (S.refs?.length && Math.random() < 0.6) {
      c.rec = S.refs.shift();
      c.pay = Math.round((c.pay * 1.05) / 5) * 5;
    }
  }
  function mood(c, d) {
    const p = pers(c),
      was = p.m;
    p.m = clamp(p.m + d, -4, 5);
    p.t = S.t;
    if (c.gen) p.g = 1;
    if (d > 0 && p.m > 0 && Math.random() < 0.55) {
      (S.refs ??= []).push(c.n.split(',')[0]);
      if (S.refs.length > 4) S.refs.shift();
    }
    if (p.m <= -2 && was > -2) say(c.n.split(',')[0] + ' ne reviendra pas, et le fait savoir.', 0, 6000);
    const K = Object.keys(S.ppl);
    if (K.length > 60) delete S.ppl[K.sort((a, b) => S.ppl[a].t - S.ppl[b].t)[0]];
  }
  function gossip(dt) {
    S.gos = (S.gos ?? 200) - dt;
    if (S.gos > 0) return;
    S.gos = rand(220, 340);
    const L = Object.values(S.ppl || {}).filter((p) => p.m <= -2);
    if (!L.length) return;
    const p = pick1(L);
    S.rep = Math.max(0, S.rep - 1.5);
    say(p.n.split(',')[0] + " raconte sa panne à qui veut l'entendre.", 1, 6000);
  }
  const gesture = (k) => Math.round(28 * CM[TY[S.stage - 1]]),
    pplUI = () => {
      const L = Object.entries(S.ppl || {}).sort((a, b) => a[1].m - b[1].m || b[1].t - a[1].t);
      return L.length
        ? deck(
            L.slice(0, 24).map(
              ([k, p]) =>
                `<div class="fiche"><h3>${esc(p.n)}<span class="${p.m <= -2 ? 'bad' : ''}">${p.m <= -2 ? 'fâché' : p.m < 0 ? 'déçu' : p.m > 2 ? 'fidèle' : p.m > 0 ? 'content' : 'neutre'}</span></h3><p>${p.b} achat${p.b > 1 ? 's' : ''}. ${p.m <= -2 ? "Tant que rien n'est fait, ta réputation en souffre." : p.m > 2 ? 'Il paie mieux et parle de toi autour de lui.' : 'Il peut revenir avec une nouvelle demande.'}</p>${p.m < 0 ? btn('gest:' + k, `Faire un geste<i>${eur(gesture())}</i>`, { go: 1, off: S.money < gesture() }) : ''}</div>`,
            ),
          )
        : '<p class="c">Tes clients apparaîtront ici. Ils reviennent, recommandent, ou se fâchent.</p>';
    };

  const terCard = () =>
    S.ter
      ? ''
      : `<div class="fiche solo"><h3>Le terrain derrière le garage<span>${eur(Terrain.FIRST)}</span></h3><p>Un bout de pré le long de la route. Rien dessus : tu y construis tes ateliers toi-même, et tu pourras acheter les parcelles voisines.</p>${btn('tbuy', 'Acheter le terrain', { go: S.money >= Terrain.FIRST, off: S.money < Terrain.FIRST })}${S.money < Terrain.FIRST ? `<p class="d s">Il manque ${eur(Terrain.FIRST - S.money)}.</p>` : ''}</div>`;

  const ordUI = (F) => {
    if ((F.eq?.length || 0) < 4) return '';
    const o = Fac.ordre(F),
      n = F.nac || 0;
    return `<div class="fiche solo"><h3>Rangement<span class="${o < 0.45 ? 'bad' : ''}">${Math.round(o * 100)} %</span></h3><p>${o > 0.75 ? 'On circule bien. Un accident serait un vrai coup de malchance.' : o > 0.45 ? 'Ça passe, mais les gens marchent souvent hors des allées ou enjambent des convoyeurs.' : 'Dangereux : trop de monde enjambe les convoyeurs ou marche entre les machines. Peins des allées, pose des passages au sol.'}</p><p class="s">${n ? n + ' accident' + (n > 1 ? 's' : '') + '. ' : 'Aucun accident. '}${F.cas || 0} pannes, ${F.rep || 0} réparées.</p></div>`;
  };
  const anaUI = (F) => {
    const d = Fac.diag(F),
      L = F.e
        .filter((e) => e.inv && !['pal', 'rac', 'bac', 'stock', 'pau', 'qd', 'qa', 'elec', 'sol', 'exp', 'expg'].includes(e.k))
        .map((e) => [e, Fac.stat(e)])
        .sort((a, b) => b[1].r - a[1].r);
    return (
      `<div class="fiche solo"><h3>Ce qui limite</h3><p>${d.t}</p>${btn('flux', FLX ? 'Cacher les flux' : "Montrer les flux dans l'atelier", { go: !FLX })}</div>` +
      ordUI(F) +
      (L.length
        ? `<div class="barres">${L.map(([e, q]) => {
            const m = Object.entries(q.w).sort((a, b) => b[1] - a[1])[0];
            return `<div class="part ${e === d.e ? 'moi' : ''}"><span>${Fac.K[e.k].n}${e.m ? ' ' + Fac.NM[e.m] : ''}</span><i style="width:${q.r * 40}%"></i><b>${Math.round(q.r * 100)} %</b><em>${q.r > 0.8 ? 'à fond' : q.b > 0.3 ? 'sortie pleine' : m && m[1] > 0.15 ? 'attend ' + Fac.NM[m[0]] : ''}</em></div>`;
          }).join('')}</div>`
        : '<p class="c">Pose des machines pour les voir ici.</p>')
    );
  };

  /* ---------- équipe ---------- */
  const ZON = { '': 'partout', mat: 'matières', comp: 'composants', veh: 'véhicules' };
  let CND = null;
  function candidates() {
    if (!CND || S.t > CND.t) CND = { t: S.t + 75, L: [0, 1, 2].map(() => Fac.recruit()) };
    return CND.L;
  }
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1),
    KQUAI = () => [
      'bloc',
      'vil',
      'moteur',
      'chas',
      'pneu',
      'pan',
      ...(elU(1) ? ['sta', 'bat'] : []),
      ...(elU(2) ? ['pil'] : []),
      'veh',
      'acier',
      'alu',
      'caou',
      'fibre',
      ...(elU(1) ? ['cu', 'cel'] : []),
      ...(elU(2) ? ['plaq'] : []),
    ],
    elU = (n) => S.libre || tec(n == 1 ? 'elct' : 'pile') || S.pins.some((p) => (n == 1 ? p.set.en == 1 || p.set.en == 2 : p.set.en == 2));
  const selX = (e) => {
    const L = modsOf(S.fac),
      chips = (a, Q, on) =>
        `<div class="pars z">${Q.map(([k, t]) => `<button data-a="${a}:${k}" aria-pressed="${on(k)}">${t}</button>`).join('')}</div>`;
    if (e.k == 'qd' || e.k == 'qa') {
      const T = (S.trs || []).filter((t) => t.k == e.m && (e.k == 'qa' ? S.facs[t.to] === S.fac : t.fr === S.fi));
      return (
        chips(
          'fq',
          KQUAI().map((k) => [k, cap1(Fac.NM[k])]),
          (k) => k == e.m,
        ) +
        `<p class="s">${T.length ? 'Camion en route, encore ' + Math.ceil(T[0].t - S.t) + ' s. ' : e.k == 'qa' && e.msg ? '<b>' + e.msg + '.</b> ' : ''}${Fac.COMP.includes(e.m) ? 'Un composant ne va que vers un atelier qui fait le même genre de véhicule.' : e.m == 'veh' ? "Pour regrouper la peinture, le contrôle ou l'expédition." : 'Une grosse machine demande plus de matière : ' + Fac.TM.auto + ' charges de vélo font une charge de voiture.'}</p>`
      );
    }
    if (e.k == 'arm') {
      const F = S.fac,
        P = F.pd || {};
      return (
        `<div class="cpt">${Object.keys(Fac.PIE)
          .map((k) => `<div><b>${P[k] || 0}</b><span>${{ co: 'courroies', ro: 'roulements', el: 'moteurs' }[k]}</span></div>`)
          .join('')}</div><p class="s">${F.pw1 > 0 ? 'Livraison dans ' + Math.ceil(F.pw1) + ' s. ' : ''}En garder de chaque :</p>` +
        chips(
          'fpn',
          [
            [0, 'Rien'],
            [1, '1'],
            [2, '2'],
            [4, '4'],
            [8, '8'],
          ],
          (k) => (F.pn ?? 2) == k,
        )
      );
    }
    if (e.k == 'tri')
      return chips(
        'ftri',
        [...(L.length > 1 ? L.map((p, i) => ['@' + p.id, ldot(i) + esc(p.n)]) : []), ...KQUAI().map((k) => [k, cap1(Fac.NM[k])])],
        (k) => k == e.f,
      );
    if (Fac.COMP && Fac.TOOL.includes(e.k) && L.length > 1) {
      const Q = L.filter((p) => Fac.sert(e.k, p));
      return chips('fgm', [['', 'Partagée'], ...Q.map((p) => [p.id, ldot(L.indexOf(p)) + esc(p.n)])], (k) => (e.g ?? '') == k);
    }
    return '';
  };
  const formC = (k) => Math.round(((k == 'sec' ? 90 : 160) * (Fac.TM[facPin()?.ty] || 1) ** 0.75) / 5) * 5;
  const moulC = (q) => Math.round(Fac.MOULD * Fac.TM[q.ty] * (q.set.mt == 2 ? 2 : 1));
  let PSL = null;
  /* le genre d'abord, puis seulement ses post-it */
  let GTY = null;
  const enN = (s) =>
    s.en == 1
      ? 'électrique'
      : s.en == 2
        ? 'hydrogène'
        : s.en > 2
          ? ['turbine', 'vapeur', 'air comprimé'][s.en - 3]
          : s.hy
            ? 'hybride'
            : SET.ca.u(s.ca | 0);
  const genUI = (F) => {
    if (!S.pins.length) return '<p class="d">Aucun post-it. Colles-en un à l\'établi.</p>';
    const T1 = TY.filter((t) => S.pins.some((p) => p.ty == t)),
      L = modsOf(F),
      g = T1.length == 1 ? T1[0] : GTY && T1.includes(GTY) ? GTY : L[0]?.ty,
      Q = S.pins.filter((p) => p.ty == g),
      ix = (q) => S.pins.indexOf(q);
    return (
      (T1.length > 1
        ? `<div class="strip gnr">${T1.map((t) => {
            const P = S.pins.filter((p) => p.ty == t),
              on = L.filter((p) => p.ty == t),
              q = on[0] || P[P.length - 1];
            return `<button data-a="gty:${t}" aria-pressed="${t == g}"><img src="${vShot(t, q.set, COLS[(+q.v || 0) % COLS.length])}" alt=""><b>${TN[t]}</b><span>${on.length ? on.map((p) => (L.length > 1 ? ldot(L.indexOf(p)) : '')).join('') + 'en production' : P.length + ' post-it'}</span></button>`;
          }).join('')}</div>`
        : '') +
      (g
        ? `<div class="pins">${Q.map((q) => {
            const n = L.indexOf(q);
            return `<button class="pin c${ix(q) % 5} sm" data-a="${F.pin ? 'fsel' : 'fpin'}:${q.id}" aria-pressed="${n >= 0}"><b>${n >= 0 && L.length > 1 ? ldot(n) : ''}${esc(q.n)}</b><span>${enN(q.set)}<br>${n >= 0 ? (F.np?.[q.id] ? F.np[q.id] + ' faits' : 'choisi') : F.mould[q.id] || !F.pin ? 'moules prêts' : 'moules ' + eur(moulC(q))}</span></button>`;
          }).join('')}</div>`
        : '<p class="s c">Touche un genre de véhicule pour voir ses post-it.</p>')
    );
  };
  /* ce qu'il faut pour fabriquer chaque modèle, et ce qui manque encore dans l'atelier */
  const recUI = (F) => {
    const L = modsOf(F),
      has = (k) => F.e.some((e) => e.k == k),
      vient = (c) => F.e.some((e) => e.k == 'qa' && e.m == c),
      m = (i) => Fac.NM[i];
    return L.map((p, i) => {
      const s = p.set,
        en = Sim.elec(s) ? s.en : 0,
        R = [
          ['fond', 'bloc', (en ? 'Carter en ' : 'Bloc en ') + (s.mb === 0 ? 'fonte' : 'aluminium')],
          ['tour', 'vil', en ? 'Rotor' : 'Vilebrequin'],
          ...(en ? [['bob', 'sta', 'Stator', 'acheté tout fait']] : []),
          ['mot', 'moteur', en ? 'Moteur électrique' : s.en ? 'Moteur ' + enN(s) : s.hy ? 'Moteur hybride' : 'Moteur'],
          ['presse', 'chas', 'Châssis en ' + ['acier', 'aluminium', 'fibre'][s.mf | 0]],
          ['moule', 'pneu', 'Pneus'],
          ...(Sim.car(p.ty) ? [['emb', 'pan', 'Panneaux en ' + ['acier', 'aluminium', 'fibre'][s.mc | 0]]] : []),
          ...(en
            ? [en == 1 ? ['lbat', 'bat', 'Batterie', 'achetée toute faite'] : ['lpil', 'pil', 'Pile et bouteilles', 'achetées toutes faites']]
            : []),
          ['fin', 'veh', 'Assemblage'],
        ];
      return `<div class="rct">${L.length > 1 ? `<em>${ldot(i)}${esc(p.n)}</em>` : ''}${R.map(([k, c, t, b]) => {
        const ok = has(k) || (k != 'fin' && vient(c));
        return `<span class="${ok ? 'ok' : b ? 'bu' : 'no'}">${t}<i>${ok ? (has(k) ? Fac.K[k].n : 'par camion') : b ? b : 'pose : ' + Fac.K[k].n}</i></span>`;
      }).join('')}</div>`;
    }).join('');
  };
  const ligUI = (F) => {
    const L = modsOf(F),
      q = S.pins.find((p) => p.id == PSL),
      on = L.includes(q),
      c = q && !F.mould[q.id] ? moulC(q) : 0;
    if (!F.pin) return '';
    if (!q)
      return L.length > 1
        ? `<p class="s c">Chaque pièce porte la couleur de son modèle. Une machine partagée perd ${Fac.CHG} s à chaque changement d'outil ; réserve-la à un seul modèle en la touchant.</p>`
        : '<p class="s c">Touche un autre post-it pour le produire aussi dans cet atelier.</p>';
    return `<div class="fiche solo"><h3>${esc(q.n)}<span>${TN[q.ty]}</span></h3>${on ? (L.length > 1 ? `<p>Ses pièces en cours seront jetées. Les véhicules finis restent à vendre.</p>${btn('frem:' + q.id, 'Arrêter ce modèle')}` : "<p>C'est le seul modèle produit ici.</p>") : `<p>${L.length > 3 ? 'Quatre modèles au plus par atelier.' : "À côté : les machines se partagent entre les modèles, avec des changements d'outil. À la place : tout repart de zéro."}</p><div class="row">${btn('fadd:' + q.id, `Produire aussi<i>${c ? 'moules ' + eur(c) : 'moules prêts'}</i>`, { go: S.money >= c, off: L.length > 3 || S.money < c })}${L.length < 2 ? btn('fpin:' + q.id, `Remplacer<i>${c ? 'moules ' + eur(c) : 'moules prêts'}</i>`, { off: S.money < c }) : ''}</div>`}</div>`;
  };
  const eqUI = (F, p) => {
    const E = Fac.team(F),
      hd = Fac.hands(F),
      k = WGF(p?.ty) * (F.wg || 1),
      nOp = E.filter((q) => q.r == 'op').length;
    if (sub == 'cand')
      return (
        `<p class="c">Trois personnes cherchent du travail. D'autres viendront bientôt.</p>` +
        deck(
          candidates().map(
            (q, i) =>
              `<div class="fiche bon"><h3>${q.n}<span>${eur(Fac.PAY.po * q.w * k)}/min</span></h3><p><b>Caractère : ${Fac.TRAIT[q.t][0].toLowerCase()}.</b> ${Fac.TRAIT[q.t][1]}</p><p class="s"><b>Expérience ${Math.round(q.sk * 100)} %.</b></p><div class="row">${btn('take:' + i + ':op', 'À une machine', { go: nOp < hd.n, off: S.money < hireC() })}${btn('take:' + i + ':po', 'Porteur', { go: nOp >= hd.n, off: S.money < hireC() })}${btn('take:' + i + ':mt', 'Maintenance', { off: S.money < hireC() })}</div></div>`,
          ),
        ) +
        btn('sub:regler', "Retour à l'équipe", { c: 'wide' })
      );
    const sh = F.sh || 'c';
    return (
      `<div class="fiche solo"><h3>Horaires</h3><div class="pars z">${Object.keys(Fac.HOR)
        .map((z) => `<button data-a="fsh:${z}" aria-pressed="${sh == z}">${Fac.HOR[z][0]}</button>`)
        .join(
          '',
        )}</div><p class="s">${Fac.HOR[sh][1]}</p></div><div class="cpt"><div><b>${nOp} / ${hd.n}</b><span>aux machines</span></div><div><b>${F.por}</b><span>porteurs</span></div><div><b>${F.mnt || 0}</b><span>maintenance</span></div>${tec('agv') ? `<div><b>${F.agv || 0}</b><span>chariots</span>${btn('agv', '+')}${btn('agvm', '−', { off: !F.agv })}</div>` : ''}${tec('robo') ? `<div><b>${F.rob || 0}</b><span>robots</span>${btn('robo', '+')}${btn('robom', '−', { off: !F.rob })}</div>` : ''}</div>${btn('sub:cand', `Embaucher<i>${eur(hireC())}</i>`, { go: 1, c: 'wide' })}<p class="${F.strike ? 'bad' : ''}"><b>${eur(Fac.wages(F, p?.ty))} de salaires par minute${F.off ? ', suspendus' : ''}.</b></p>` +
      (F.mnt
        ? `<div class="fiche solo"><p><b>Arrêter une machine pour l'entretenir</b> ${{ 0.9: 'très tôt : jamais de défauts, mais des arrêts sans cesse.', 0.75: 'quand elle commence à fatiguer.', 0.5: 'tard : elle tourne plus longtemps, mais ralentit et rate des pièces.' }[F.mth ?? 0.75]}</p><div class="pars z">${[
            [0.9, 'Tôt'],
            [0.75, 'Normal'],
            [0.5, 'Tard'],
          ]
            .map(([v, t]) => `<button data-a="mth:${v}" aria-pressed="${(F.mth ?? 0.75) == v}">${t}</button>`)
            .join('')}</div><p class="s">${F.ent || 0} remises en état.</p></div>`
        : '') +
      (E.length
        ? deck(
            E.map(
              (q, i) =>
                `<div class="fiche"><h3>${q.n}<span>${q.fo ? 'en formation' : q.bl > 0 ? 'blessé' : q.r == 'op' ? 'machine' : q.r == 'mt' ? 'maintenance' : 'porte ' + ZON[q.z || '']}</span></h3><p><b>Caractère : ${(Fac.TRAIT[q.t]?.[0] || 'ordinaire').toLowerCase()}.</b> ${Fac.TRAIT[q.t]?.[1] || ''}</p>${q.bl > 0 ? `<p class="bad">De retour dans ${Math.ceil(q.bl)} s, payé à moitié.</p>` : q.fo ? `<p>De retour dans ${Math.ceil(q.fo.t)} s.</p>` : ''}${q.se ? '<p class="s">Formé à la sécurité : ne se blesse plus, et veille sur les autres.</p>' : ''}<div class="pb"><div style="width:${Math.round(q.sk * 100)}%"></div></div><p class="s">Expérience ${Math.round(q.sk * 100)} %, ${eur(Fac.wage1(q) * k)} par minute.</p>${
                  q.r == 'po'
                    ? `<div class="pars z">${Object.keys(ZON)
                        .map(
                          (z) =>
                            `<button data-a="zone:${i}:${z}" aria-pressed="${(q.z || '') == z}">${ZON[z].charAt(0).toUpperCase() + ZON[z].slice(1)}</button>`,
                        )
                        .join('')}</div>`
                    : ''
                }<div class="row">${['op', 'po', 'mt']
                  .filter((z) => z != q.r)
                  .map((z) => btn('role:' + i + ':' + z, { op: 'Aux machines', po: 'Porteur', mt: 'Maintenance' }[z]))
                  .join(
                    '',
                  )}${btn('bye:' + i, 'Laisser partir')}</div>${Fac.absent(q) ? '' : `<div class="row">${q.sk < 0.95 ? btn('form:' + i + ':met', `Cours de métier<i>${eur(formC('met'))}</i>`, { off: S.money < formC('met') }) : ''}${q.se ? '' : btn('form:' + i + ':sec', `Sécurité<i>${eur(formC('sec'))}</i>`, { off: S.money < formC('sec') })}</div>`}</div>`,
            ),
          )
        : '<p class="c">Personne ne travaille ici pour l\'instant.</p>') +
      `<p class="d s">${F.trips || 0} trajets. Retours ${F.ret}, défauts arrêtés ${F.bad}. Bâtiments : ${eur(UPK())} de frais par minute.</p>${btn('fpause', F.off ? "Rouvrir l'atelier" : "Fermer l'atelier, sans salaires", { go: F.off, c: 'wide' })}`
    );
  };

  /* ---------- vue des flux ---------- */
  let FLX = 0,
    FXM = null;
  const FCOL = { mat: 0x7fb6d6, comp: 0xf2a51d, veh: 0x7fd08a };
  function fluxDraw(S2, F) {
    if (!FLX) {
      if (FXM) FXM.g.visible = false;
      return;
    }
    if (!FXM || FXM.p != S2.scene) {
      const g = new THREE.Group(),
        m = (c, o, dt) =>
          new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: !!dt, toneMapped: false }),
        h = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m(0xffffff, 0.42, 1), 1200),
        l = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.05, 1), m(0xffffff, 0.85), 120),
        a = new THREE.InstancedMesh(new THREE.ConeGeometry(0.34, 0.7, 4).rotateZ(-Math.PI / 2), m(0xffffff, 0.95), 120);
      for (const q of [h, l, a]) {
        q.frustumCulled = false;
        q.renderOrder = 5;
        g.add(q);
      }
      S2.scene.add(g);
      FXM = { g, h, l, a, p: S2.scene };
    }
    FXM.g.visible = true;
    const T = Fac.crew(F),
      M = new THREE.Matrix4(),
      Q = new THREE.Quaternion(),
      c = new THREE.Color();
    let n = 0,
      mx = 0.8;
    for (const v of T.heat || []) mx = Math.max(mx, v);
    (T.heat || []).forEach((v, i) => {
      if (v < mx * 0.06 || n >= 1200) return;
      const p = S2.cell(i % F.w, (i / F.w) | 0),
        k = v / mx;
      M.makeScale(Hall.CS * 0.96, 1, Hall.CS * 0.96).setPosition(p.x, 0.05, p.z);
      FXM.h.setMatrixAt(n, M);
      FXM.h.setColorAt(n++, c.setHSL(0.5 - 0.5 * k, 0.85, 0.28 + k * 0.24));
    });
    FXM.h.count = n;
    n = 0;
    const mid = (e) => {
      const s = Fac.size(e.k),
        p = S2.cell(e.x + (s - 1) / 2, e.y + (s - 1) / 2);
      return V(p.x, 0.3, p.z);
    };
    let big1 = 0.5;
    for (const q of T.links.values()) big1 = Math.max(big1, q.n);
    for (const q of T.links.values()) {
      if (n >= 120) break;
      const a = mid(q.a),
        b = mid(q.b),
        d = b.clone().sub(a),
        L = d.length();
      if (L < 0.1) continue;
      Q.setFromUnitVectors(V(1, 0, 0), d.clone().normalize());
      c.set(FCOL[Fac.cat(q.k)]);
      M.compose(a.clone().add(b).multiplyScalar(0.5).setY(0.3), Q, V(L, 1, 0.06 + (0.26 * q.n) / big1));
      FXM.l.setMatrixAt(n, M);
      FXM.l.setColorAt(n, c);
      M.compose(a.clone().lerp(b, 0.62).setY(0.34), Q, V(1, 0.5, 1));
      FXM.a.setMatrixAt(n, M);
      FXM.a.setColorAt(n++, c);
    }
    FXM.l.count = FXM.a.count = n;
    for (const q of [FXM.h, FXM.l, FXM.a]) {
      q.instanceMatrix.needsUpdate = true;
      if (q.instanceColor) q.instanceColor.needsUpdate = true;
    }
  }

  /* ---------- plusieurs terrains ---------- */
  const SITEN = {
    gar: 'Terrain',
    casse: 'La casse',
    moulin: 'Le moulin',
    refuge: 'Le refuge',
    marche: 'Le marché',
    gare: 'La gare',
    carriere: 'La carrière',
    ferme: 'La ferme',
  };
  const lotOf = (k) => ((S.lots ??= {})[k] ??= { one: 1, p: [7], n: 1, b: [{ k: 'lieu', x: 8, y: 15, w: 2, h: 2, id: 1, site: k }] }),
    ZC = () => (S.site && S.site != 'gar' && S.biz[S.site] ? lotOf(S.site) : spot == 'vter' ? VZ : S.ter),
    ZALL = () => [S.ter, ...Object.values(S.lots || {})].filter(Boolean),
    ALLB = () => ZALL().flatMap((z) => z.b),
    siteL = () => ['gar', ...Object.keys(S.biz || {}).filter((k) => S.biz[k] && SITEN[k])];
  function toSite(k) {
    S.site = k;
    for (const g of TM1.values()) World.trash(g);
    TM1.clear();
    TSK = '';
    TSL = TP = null;
    TVI = [];
    spot = '';
    move('terrain');
    save();
  }
  const siteOf = (F) => F.site || 'gar';
  /* ce que tu construis se dresse vraiment dans la vallée, sur le premier coin plat à l'écart de la route */
  let VBS = new Map();
  function valleyB() {
    const near1 = [],
      P = Object.fromEntries(Valley.PLACES.map((p) => [p.id, p]));
    for (const [z, k] of [[S.ter, 'garage'], ...Object.entries(S.lots || {}).map(([k, z]) => [z, k])])
      if (z)
        for (const b of z.b) {
          if (!Terrain.K[b.k] || !doneB(b) || !P[k]) continue;
          const key = k + b.id;
          let q = VBS.get(key);
          if (!q) {
            const p = P[k],
              R0 = (Math.hypot(b.w, b.h) * Terrain.CS) / 2 + 1;
            let best = null;
            for (let r = 26; r < 125 && !best; r += 6)
              for (let i = 0; i < 16; i++) {
                const a = (i / 16) * 6.283 + r,
                  x = p.x + Math.cos(a) * r,
                  zz = p.z + Math.sin(a) * r;
                if (VW.dist(x, zz) < R0 + 3 || VW.hit(x, zz, R0 * 0.8) || near1.some((o) => Math.hypot(o.x - x, o.z - zz) < o.r + R0)) continue;
                const hs = [
                    [-1, -1],
                    [1, -1],
                    [-1, 1],
                    [1, 1],
                    [0, 0],
                  ].map(([u, v]) => VW.h(x + u * R0 * 0.7, zz + v * R0 * 0.7)),
                  lo = Math.min(...hs);
                if (Math.max(...hs) - lo > 1.9) continue;
                best = { x, z: zz, y: lo, r: R0 };
                break;
              }
            if (!best) continue;
            const g = Terrain.building(b, 1),
              f = World.grp(g);
            World.setOwn(3);
            World.box(f, 'crep', b.w * Terrain.CS - 0.2, 2.4, b.h * Terrain.CS - 0.2, World.T(0, -1.15, 0), 0.02);
            World.setOwn(0);
            World.bake(g);
            g.position.set(best.x, best.y + 0.9, best.z);
            g.rotation.y = (Math.round(Math.random() * 4) * Math.PI) / 2;
            VW.scene.add(g);
            q = { ...best, g };
            VBS.set(key, q);
          }
          near1.push(q);
        }
    return near1;
  }
  const valleyHit = (r) => {
    for (const q of VBS.values()) {
      const dx = D.x - q.x,
        dz = D.z - q.z,
        d = Math.hypot(dx, dz),
        m = q.r * 0.8 + r;
      if (d < m && d > 0.01) return [(dx / d) * (m - d), (dz / d) * (m - d)];
    }
    return null;
  };

  /* ---------- intérieurs ---------- */
  /* ---------- garantie : elle rassure et elle coûte. Rappel : une série entière à réparer ---------- */
  const GAR9 = [
      ['Aucune', 0.93, 0, 'Moins cher à vendre, et les mécontents en parlent.'],
      ['Un an', 1, 0.025, "L'usage. Tu paies les pannes de la première année."],
      ['Trois ans', 1.08, 0.095, 'Les clients paient plus. Ruineux si le modèle casse.'],
    ],
    RPC = ['la fourche', 'le réservoir', 'le faisceau électrique', 'les freins', 'la direction', 'le vilebrequin', 'la fixation du moteur'];
  function rapVu(F, p, q, bad) {
    F.gn = (F.gn || 0) + 1;
    if (F.rap || F.gn < 45 || S.t - (F.rt || 0) < 900) return;
    if (Math.random() < 0.0011 * (1 + (1 - q.life) * 9 + (bad ? 6 : 0))) {
      const n = Math.min(80, (20 + Math.random() * F.gn * 0.4) | 0);
      F.rap = { n, p: pick1(RPC), t: 150, id: p.id, ty: p.ty, nom: p.n, c: Math.round(n * Fac.PRICE[p.ty] * 0.11) };
      F.rt = S.t;
      Snd.fx('bad');
      say(
        'Défaut de série sur « ' + p.n + ' » : ' + F.rap.p + '. ' + n + ' véhicules concernés. Décide au pupitre de ' + (F.nom || "l'atelier") + '.',
        0,
        9000,
      );
      if (tab == 'poste') draw();
    }
  }
  function rapTick(dt) {
    for (const F of S.facs || []) {
      if (F.gd > 0) {
        const x = Math.min(F.gd, (F.gd * dt) / 260 + dt * 0.01);
        F.gd -= x;
        F.gain -= x;
        S.money -= Math.min(S.money, x);
        F.gm = (F.gm || 0) * (1 - dt / 60) + x;
      }
      const R = F.rap;
      if (!R) continue;
      R.t -= dt;
      if (R.t > 0) continue;
      if (R.st == 'ret') {
        F.rap = null;
        S.rep += 3;
        say('Rappel terminé : ' + R.n + ' « ' + R.nom + ' » réparés. Les clients ont apprécié.', 0, 6000);
        Snd.fx('done');
      } else if (R.st == 'sil') {
        F.rap = null;
        if (Math.random() < 0.45) scand(F, R, 0.62, 7, 0);
        else say("Personne n'a rien remarqué pour " + R.p + '.', 1);
      } else if (R.st == 'ign' || !R.st) {
        F.rap = null;
        if (!R.st || Math.random() < 0.85) scand(F, R, 0.45, 12, Math.round(R.c * 1.5));
        else say('Le défaut est passé inaperçu. Un coup de chance.', 1);
      }
      if (tab == 'poste') draw();
    }
  }
  function scand(F, R, k, rp, am) {
    S.rep = Math.max(0, S.rep - rp);
    S.mkt[R.ty] = (S.mkt[R.ty] ?? 1) * k;
    F.dem *= k;
    if (am) {
      const a = Math.min(S.money, am);
      S.money -= a;
      popMoney(a);
    }
    press('Scandale : ' + R.p + ' de la « ' + R.nom + ' »', "La maison savait et n'a rien dit." + (am ? ' Amende : ' + eur(am) + '.' : ''));
    say('La presse a tout découvert pour ' + R.p + '. Réputation −' + rp + (am ? ', amende ' + eur(am) : '') + '.', 0, 8000);
    Snd.fx('bad');
  }
  const rapUI = (F) => {
    const R = F.rap;
    return (
      (R
        ? R.st
          ? `<div class="fiche solo"><h3>${R.st == 'ret' ? 'Rappel en cours' : 'Affaire en cours'}<span>${Math.ceil(R.t)} s</span></h3><p>${R.st == 'ret' ? R.n + " véhicules reviennent à l'atelier par camion." : R.st == 'sil' ? 'Tes mécaniciens passent discrètement chez les clients.' : 'Tu croises les doigts.'}</p></div>`
          : `<div class="fiche solo"><h3>Défaut de série<span>${Math.ceil(R.t)} s</span></h3><p><b>${cap1(R.p)}</b> peut lâcher sur ${R.n} « ${esc(R.nom)} » déjà vendus. Sans réponse, l'affaire éclatera.</p>${btn('rap:ret', `Tout rappeler<i>${eur(R.c)}</i>`, { go: 1, off: S.money < R.c })}${btn('rap:sil', `Réparer en silence<i>${eur(Math.round(R.c * 0.35))}</i>`, { off: S.money < R.c * 0.35 })}${btn('rap:ign', 'Ne rien dire')}<p class="s">Rappeler coûte cher et fait gagner la confiance. Le silence marche une fois sur deux. Ne rien dire finit presque toujours dans le journal.</p></div>`
        : '') +
      `<div class="fiche solo"><h3>Garantie<span>${eur(F.gm || 0)} par min</span></h3><div class="pars z">${GAR9.map((g, i) => `<button data-a="fgt:${i}" aria-pressed="${(F.gt ?? 1) == i}">${g[0]}</button>`).join('')}</div><p class="s">${GAR9[F.gt ?? 1][3]}</p></div>`
    );
  };
  /* ---------- véhicules anciens : on les gagne aux enchères, on les remet en état, on les garde ---------- */
  const ANC = {
    velo: [
      'Hirondelle Vallombre',
      1921,
      "Le premier vélo à moteur de la vallée. Le facteur l'a usé jusqu'à la corde.",
      { cc: 49, c: 6.2, r: 3400, gd: 8, se: 7, rv: 2 },
      0x2b3a2e,
    ],
    mob: ['Corvane Bleue', 1949, 'Toute une génération a appris à tomber dessus.', { cc: 49, c: 6.8, r: 4200, gd: 6, se: 3, rv: 3 }, 0x5d86a8],
    moto: [
      'Brisco 500 Course',
      1932,
      'Deux victoires au col, puis trente ans sous une bâche.',
      { cc: 498, c: 6.6, r: 4600, gd: 2, se: 2, rv: 9 },
      0x7a1f1a,
    ],
    auto: [
      'Vallombre Dix',
      1936,
      'La voiture du docteur. Elle a vu naître la moitié du village.',
      { cc: 1100, c: 6.2, r: 3800, p: [0.8, 0.92, 1.5, 1.56, 1.02, 0.98, 0.74], ph: 0 },
      0x23262b,
    ],
    trip: ['Triporteur Glacier', 1928, "Il sentait encore la vanille quand on l'a trouvé.", { cc: 49, eq: 1 }, 0xe8ddc4],
    scoot: ['Corvane Lido', 1953, "La première à avoir des petites roues, et à s'en vanter.", { cc: 124, eq: 0 }, 0x9fc3b0],
    side: ['Brisco Dépêche', 1938, 'Il portait le courrier urgent, par tous les temps.', { cc: 600, eq: 0 }, 0x4a5236],
    tond: ['La Tonsure n° 1', 1958, 'Achetée par le curé pour le cimetière.', { eq: 0 }, 0x7c2f25],
    quad: ['Vallombre Mulet', 1971, 'Un essai pour les forestiers. Il en reste un seul.', { eq: 0 }, 0xc7a13a],
    bug: ['Le Bricolé de 1968', 1968, 'Soudé dans une grange, un été de pluie.', { eq: 0 }, 0xd07a2a],
    util: ['Fourgon des Halles', 1951, 'Tôle ondulée, odeur de poisson garantie.', { eq: 0 }, 0x8f979a],
    trac: ['Ollier Vingt', 1947, "Il a labouré toute la vallée sans jamais dépasser vingt à l'heure.", { eq: 0 }, 0x3f6b8a],
    cam: ['Meunier Quatre-Tonnes', 1946, 'Le camion de la carrière. Le plateau a gardé les traces.', { eq: 0 }, 0x6c6a3a],
    bus: ['Ligne 7', 1954, 'Mirefleur, Vauzelle, le col. Trois fois par jour.', { eq: 0 }, 0x2f5f4a],
    camp: ['Roulotte Belair', 1962, "Elle a fait trois fois le tour du pays, rideaux d'origine.", { eq: 0 }, 0xc8b48a],
    semi: ['Le Grand Mistral', 1959, 'Quinze ans de fret de nuit entre le port et la capitale.', { eq: 0 }, 0x7a2f2a],
    sup: ['Corvane Étoile', 1967, 'Six exemplaires. Les cinq autres sont chez des gens qui ne vendent pas.', { eq: 0 }, 0xb9bdc2],
    crea: ['Prototype Vallombre', 1969, 'Une seule au monde, dessinée à la règle par un fou.', { atl: 1 }, 0xc9ccc8],
    mono: ['La Flèche de 1961', 1961, 'Elle a mené quarante tours sur quarante et un.', { eq: 0 }, 0x1f4a36],
  };
  const RSTP = [
    ['tol', 'Tôlerie', 'Décaper, redresser, souder.', 0.3, 40],
    ['sel', 'Chromes et sellerie', "Retrouver les bonnes pièces, recoudre l'assise.", 0.22, 32],
    ['pei', 'Peinture', 'Trois couches, poncées à la main.', 0.2, 36],
    ['mot', "Moteur d'époque", "Refaire le moteur d'origine, pas un autre.", 0.38, 50],
  ];
  const ancV = (ty) => Sim.tt({ velo: 240, mob: 620, moto: 2300, auto: 9800 }, ty, 'p'),
    rsN = (f) => RSTP.filter((q) => f.rs?.[q[0]]).length,
    ancK = (p) => {
      const n = rsN(p.frame) / 4;
      return 0.8 + 5.7 * n ** 1.9 + (n == 1 && p.frame.col == ANC[p.frame.ty][4] ? 0.9 : 0);
    },
    wrF = (f) => (f.an ? 0.04 + 0.96 * (rsN(f) / 4) : clamp(1 - f.km / 2600, 0.1, 1)),
    ancSet = (ty) => Sim.full(ty, ANC[ty][3]);
  const colL = () => (S.col ??= {}),
    encT = () => {
      const T = mineT().filter((t) => !colL()[t]);
      return T.length ? T : mineT();
    };
  function encTick(dt) {
    if (!repOpen() || S.stage < 2) return;
    if (S.encv == null) S.encv = S.enx != null || S.enc || Object.keys(colL()).length ? 1 : 0;
    const E = S.enc;
    if (!E) {
      if ((S.enx = (S.enx ?? 60) - dt) < 0) {
        const ty = pick1(encT()),
          v = ancV(ty);
        S.enc = {
          ty,
          v,
          st: 'exp',
          t: 300,
          px: Math.round((v * 0.25) / 5) * 5,
          riv: [0, 1, 2].map(() => ({ n: pick1(WHO), max: v * rand(0.45, 1.15) })),
          lead: '',
        };
        if (!S.encv) {
          Snd.fx('paper');
          say('Vente aux enchères : ' + ANC[ty][0] + ', ' + ANC[ty][1] + '. Le téléphone sonne au bureau.', 0, 7000);
        }
        if (tab == 'carnet') draw();
        else if (home()) hots();
      }
      return;
    }
    E.t -= dt;
    if (E.st == 'exp' && E.t < 0) {
      S.encv = 1;
      S.enc = null;
      S.enx = 260;
      if (tab == 'carnet') draw();
      return;
    }
    if (E.st == 'viv') {
      if (E.t < 0) {
        const w = E.w;
        if (E.lead != 'moi' && !w) {
          const L = E.riv.filter((r) => r.max >= E.px * 1.06 && r.n != E.lead);
          if (L.length) {
            E.px = Math.round((E.px * rand(1.05, 1.1)) / 5) * 5 + 5;
            E.lead = pick1(L).n;
            E.c = 0;
            E.t = rand(1.6, 3);
            Snd.fx('tap');
            draw();
            return;
          }
        } else if (E.lead == 'moi' && !w) {
          const L = E.riv.filter((r) => r.max >= E.px * 1.05);
          if (L.length && Math.random() < 0.86) {
            E.px = Math.round((E.px * rand(1.04, 1.1)) / 5) * 5 + 5;
            E.lead = pick1(L).n;
            E.c = 0;
            E.t = rand(1.6, 3);
            Snd.fx('tap');
            draw();
            return;
          }
        }
        E.c = (E.c || 0) + 1;
        E.t = 1.9;
        Snd.fx('clunk');
        if (E.c > 2) {
          E.st = 'fin';
          E.t = 9;
          if (E.lead == 'moi') {
            pay(E.px);
            const ty = E.ty;
            S.park.unshift({
              frame: {
                ty,
                km: 4200,
                col: ANC[ty][4],
                an: 1,
                rs: {},
                mud: 0.75,
                dg: [rand(0.3, 0.8), rand(0.1, 0.5), rand(0.1, 0.6), rand(0.1, 0.6)],
              },
              eng: null,
            });
            colL()[ty] ??= { y: ANC[ty][1] };
            stock();
            know(12);
            Snd.fx('done');
          } else Snd.fx('paper');
          save();
        }
        draw();
      }
    } else if (E.st == 'fin' && E.t < 0) {
      S.enc = null;
      S.enx = 420;
      if (tab == 'carnet') draw();
    }
  }
  /* chantier d'une restauration : une étape à la fois, on la voit avancer */
  const ancC = (p, q) => Math.round((ancV(p.frame.ty) * q[3]) / 5) * 5;
  function ancTick(dt) {
    for (const p of [...S.park, ...(S.frame?.an ? [{ frame: S.frame, eng: S.eng, moi: 1 }] : [])]) {
      const f = p.frame,
        j = f.rj;
      if (!j) continue;
      j.t -= dt;
      if (j.k == 'tol' && f.dg) f.dg = f.dg.map((x) => Math.max(0, x - dt / 40));
      if (j.k == 'pei' && j.t < 18 && f.col != j.c) {
        f.col = j.c;
        RQ.all = 1;
        if (p.moi) rebuild();
      }
      if (j.t > 0) continue;
      (f.rs ??= {})[j.k] = 1;
      f.rj = null;
      if (j.k == 'tol') {
        delete f.dg;
        f.mud = 0;
      }
      if (j.k == 'mot') {
        const set = ancSet(f.ty),
          e = { ty: f.ty, id: 0, set, real: Sim.full(f.ty, set), w: Sim.fresh(), km: 0, todo: [], c: {}, an: 1 };
        if (p.moi) S.eng = e;
        else p.eng = e;
      }
      RQ.all = 1;
      if (p.moi) rebuild();
      SHD = Math.max(SHD, 0.4);
      Snd.fx('mount');
      if (rsN(f) == 4) {
        const c = (colL()[f.ty] ??= { y: ANC[f.ty][1] });
        if (!c.r) {
          c.r = 1;
          know(20);
          S.rep += 4;
          press('Sorti de la rouille', ANC[f.ty][0] + ' de ' + ANC[f.ty][1] + ' roule de nouveau, sortie de ton garage.');
          const n = Object.values(S.col).filter((c) => c.r).length,
            w = { 4: 6000, 8: 40000, 16: 400000 }[n];
          if (w) {
            pay(-w);
            S.cups = (S.cups || 0) + 1;
            say(n + " anciens restaurés : le Club de la vallée t'offre " + eur(w) + '.', 0, 9000);
          }
        }
        say(ANC[f.ty][0] + ' : restauration terminée.', 0, 6000);
        Snd.fx('done');
      }
      save();
      if (tab == 'carnet' || tab == 'place') draw();
    }
  }
  const ancImg = (ty) => vShot(ty, ancSet(ty), ANC[ty][4]);
  const ancCard = (p) => {
    const f = p.frame,
      A = ANC[f.ty],
      i = pid(p),
      j = f.rj;
    return `<div class="fiche ${rsN(f) == 4 ? 'bon' : ''}"><h3>${A[0]}<span>${A[1]}</span></h3><p>${rsN(f) == 4 ? 'Comme au premier jour. Valeur : ' + eur(cote(p)) + '.' : rsN(f) + ' étape' + (rsN(f) > 1 ? 's' : '') + ' sur 4. Valeur actuelle : ' + eur(cote(p)) + '.'}</p>${RSTP.map(
      (q) => {
        const ok = f.rs?.[q[0]],
          on = j?.k == q[0],
          dit = q[0] == 'pei' && !f.rs?.tol;
        return `<div class="etp ${ok ? 'ok' : ''} ${q[0]}"><div><b>${q[1]}</b><span>${on ? 'Encore ' + Math.ceil(j.t) + ' s' : ok ? 'Fait' : dit ? 'Après la tôlerie.' : q[2]}</span></div>${ok || on ? '' : q[0] == 'pei' ? `${btn('anc:' + i + ':pei', "D'origine<i>" + eur(ancC(p, q)) + '</i>', { off: !!j || dit || S.money < ancC(p, q) })}${btn('anc:' + i + ':pei:x', 'À mon goût', { off: !!j || dit || S.money < ancC(p, q) })}` : btn('anc:' + i + ':' + q[0], eur(ancC(p, q)), { off: !!j || S.money < ancC(p, q) })}</div>`;
      },
    ).join('')}</div>`;
  };
  const colUI = (q9) => {
    const E = S.enc,
      L = S.park.filter((p) => p.frame.an),
      n = Object.values(colL()).filter((c) => c.r).length;
    if (S.stage < 2) return '<p class="c">Les ventes aux enchères t\'ouvriront leurs portes à partir de la mobylette.</p>';
    const tel = E
      ? `<div class="fiche solo"><h3>${ANC[E.ty][0]}<span>${ANC[E.ty][1]}</span></h3><img class="gimg" src="${ancImg(E.ty)}" alt=""><p>${E.st == 'exp' ? ANC[E.ty][2] + ' Tout est à refaire : tôle cabossée, rouille, pas de moteur. Estimation entre ' + eur(E.v * 0.5) + ' et ' + eur(E.v) + '. Compte ' + eur(E.v * 1.1) + " de travaux. Entièrement refait, à sa couleur d'origine, il vaudrait " + eur(Math.round((E.v * (0.42 + 7.4 * 0.34)) / 50) * 50) + '.' : E.st == 'fin' ? (E.lead == 'moi' ? '<b>Adjugé, à toi pour ' + eur(E.px) + '.</b> Livraison faite, au garage ou dans la cour.' : '<b>Adjugé à ' + E.lead + ' pour ' + eur(E.px) + '.</b>') : `<b class="enp">${eur(E.px)}</b> ${E.lead == 'moi' ? "C'est toi qui tiens l'enchère." : E.lead ? E.lead + " tient l'enchère." : 'Mise à prix.'} ${['', '<b>Une fois…</b>', '<b>Deux fois…</b>', ''][E.c || 0]}`}</p>${E.st == 'exp' ? btn('enter9', `Entrer dans la salle<i>encore ${Math.ceil(E.t / 60)} min</i>`, { go: 1 }) : E.st == 'viv' ? `<div class="duo">${btn('encp:1.06', 'Enchérir ' + eur(encP(1.06)), { go: 1, off: E.lead == 'moi' || S.money < encP(1.06) })}${btn('encp:1.25', 'Frapper fort ' + eur(encP(1.25)), { off: E.lead == 'moi' || S.money < encP(1.25) })}</div>` : ''}</div>`
      : `<p class="c">Prochaine vente aux enchères dans ${Math.max(1, Math.ceil((S.enx ?? 60) / 60))} min.</p>`;
    return q9
      ? tel
      : (L.length ? deck(L.map(ancCard)) : '<p class="c">Les anciens gagnés aux enchères se restaurent ici, étape par étape.</p>') +
          `<h4 class="alb">Collection, ${n} sur 16</h4><div class="tiles alb">${TY.map((t) => {
            const c = colL()[t];
            return `<div class="${c?.r ? 'r' : c ? 't' : ''}">${c ? `<img src="${ancImg(t)}" alt="">` : '<i>?</i>'}<b>${c ? ANC[t][0] : TN[t]}</b><span>${c ? ANC[t][1] + (c.r ? ', restauré' : ', à refaire') : 'à trouver'}</span></div>`;
          }).join('')}</div>`;
  };
  const encP = (k) => Math.round((S.enc.lead ? S.enc.px * k : S.enc.px) / 5) * 5;
  /* ---------- le bureau : une pièce, et chaque chose sur son meuble ---------- */
  const BG = {
      tab: ['rech'],
      lie: ['def', 'prj'],
      map: ['mar', 'exp'],
      dos: ['car', 'cli'],
      col: ['col'],
      tel: ['enc'],
      jou: ['gaz'],
      reg: ['sauv'],
    },
    BN = { tab: 'Tableau noir', lie: 'Défis', map: 'Marchés', dos: 'Dossiers', col: 'Collection', tel: 'Enchères', jou: 'Journal', reg: 'Réglages' },
    BL = {},
    bgOf = (k) => Object.keys(BG).find((g) => BG[g].includes(k)) || 'dos',
    bOk = (g) =>
      g == 'tel' || g == 'col'
        ? S.stage > 1 || !!S.libre
        : g == 'map'
          ? !!S.facs?.length || S.stage > 2 || !!S.libre
          : g == 'jou'
            ? !!S.done.vendu || !!S.libre || !!S.news?.length
            : true;
  const BP = {
    tab: [-2.5, 3.2, -3.9],
    lie: [1.05, 3.2, -3.9],
    map: [-5.1, 3.2, -0.7],
    dos: [-0.6, 1.75, 1.0],
    col: [-4.5, 1.9, 3.1],
    tel: [4.1, 1.6, -3.1],
    jou: [2.7, 1.35, 1.9],
    reg: [-5.0, 2.85, -3.15],
  };
  Object.assign(VIEW, {
    b_tab: [V(-2.5, 2.14, -4.1), 0.04, 1.45, 5.2],
    b_lie: [V(1.05, 2.15, -4.1), 0.04, 1.45, 4.2],
    b_map: [V(-5.3, 2.1, -0.7), Math.PI / 2 - 0.05, 1.45, 5],
    b_dos: [V(-0.6, 1.0, 0.8), 0.3, 1.0, 6.2],
    b_col: [V(-5, 1.3, 2.6), Math.PI / 2 - 0.1, 1.4, 4.7],
    b_tel: [V(4.1, 1.15, -3.1), -0.1, 1.2, 3.1],
    b_jou: [V(2.5, 0.6, 1.9), 0.3, 0.95, 5],
    b_reg: [V(-5.2, 1.95, -3.15), Math.PI / 2 - 0.2, 1.4, 3],
  });
  OV.buro = { x: -0.7, y: 1.7, z: -0.1, a: 0.74, p: 1.02, d: 43, lim: [4.6, 3.8], z0: 10, z1: 58 };
  const buroGoal = () => {
    const t = track()?.[0] || '';
    return /^pr/.test(t) ? 'prj' : t == 'ex1' ? 'exp' : t == 'n1' ? 'mar' : 'rech';
  };
  function meuble(g) {
    SG.carnet = BL[g] && BG[g].includes(BL[g]) ? BL[g] : BG[g][0];
    if (g == 'tel' && S.enc?.st == 'exp') {
      S.encv = 1;
      Snd.fx('clunk');
    }
    openTab('carnet');
  }
  let BU = null;
  const craie = (g, t, x, y, s, c = '#e9ece6', al = 'left') => {
    g.fillStyle = c;
    g.font = `600 ${s}px Caveat,"Segoe Print",cursive`;
    g.textAlign = al;
    g.textBaseline = 'middle';
    g.fillText(t, x, y);
  };
  const plie = (g, t, w) => {
    const L = [''];
    for (const m of t.split(' ')) {
      const q = L.at(-1) + (L.at(-1) ? ' ' : '') + m;
      if (g.measureText(q).width > w && L.at(-1)) L.push(m);
      else L[L.length - 1] = q;
    }
    return L;
  };
  const PEINT = {
    tab(c, g) {
      g.fillStyle = '#26352f';
      g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = `rgba(230,238,230,${0.012 + (i % 5) * 0.005})`;
        g.beginPath();
        g.ellipse((i * 397) % c.width, (i * 211) % c.height, 130, 34, i, 0, 7);
        g.fill();
      }
      const B = Object.entries(Plus.BR),
        nc = Math.ceil(B.length / 2),
        w = c.width / nc,
        H2 = c.height / 2;
      B.forEach(([b, n], j) => {
        const L = Object.keys(Plus.TREE).filter((k) => Plus.TREE[k][0] == b),
          x = w * ((j % nc) + 0.5),
          y0 = ((j / nc) | 0) * H2,
          h = Math.min(44, (H2 - 100) / L.length);
        craie(g, n.split(' ')[0], x, y0 + 36, 21, '#f2d98a', 'center');
        g.strokeStyle = '#f2d98a';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x - 58, y0 + 56);
        g.quadraticCurveTo(x, y0 + 51 + (j % 2) * 8, x + 58, y0 + 55);
        g.stroke();
        L.forEach((k, i) => {
          const y = y0 + 82 + i * h,
            ok = S.tech?.[k],
            on = !!rEn(k);
          g.strokeStyle = ok ? '#dfe8df' : '#dfe8df5c';
          g.lineWidth = ok ? 4 : 2.5;
          if (i) {
            g.beginPath();
            g.moveTo(x - w * 0.42, y - h + 9);
            g.lineTo(x - w * 0.42, y - 9);
            g.stroke();
          }
          g.beginPath();
          g.arc(x - w * 0.42, y, 8, 0.2, 6.4);
          if (ok) {
            g.fillStyle = '#9fd6a4';
            g.fill();
          } else if (on) {
            g.fillStyle = '#f2a51d';
            g.fill();
          }
          g.stroke();
          craie(
            g,
            !Plus.vuT(k, S) ? '? ? ?' : Plus.TREE[k][1].length > 15 ? Plus.TREE[k][1].slice(0, 14) + '…' : Plus.TREE[k][1],
            x - w * 0.42 + 15,
            y + 1,
            Math.min(19, h * 0.62),
            on ? '#ffc24a' : ok ? '#e9ece6' : '#e9ece673',
          );
        });
      });
    },
    lie(c, g) {
      g.fillStyle = '#b98a55';
      g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 1500; i++) {
        g.fillStyle = i % 2 ? '#8f653822' : '#e2b98030';
        g.fillRect((i * 733) % c.width, (i * 421) % c.height, 4, 3);
      }
      const L = DEF.filter((d) => !S.def[d[0]]).slice(0, 9),
        n = DEF.filter((d) => S.def[d[0]]).length,
        tr = track()?.[0],
        C = ['#f7e58a', '#f4b9a8', '#bfe3a4', '#a9d4ea', '#f3efe2'];
      const D = [...Array(Math.min(12, n)).keys()];
      D.forEach((i) => {
        g.save();
        g.translate(60 + ((i * 149) % (c.width - 120)), 60 + ((i * 263) % (c.height - 120)));
        g.rotate(Math.sin(i * 4) * 0.3);
        g.fillStyle = '#e9e2d0';
        g.fillRect(-44, -30, 88, 60);
        craie(g, 'fait', 0, 2, 34, '#5a8a4a', 'center');
        g.restore();
      });
      L.forEach((d, i) => {
        const x = 150 + (i % 3) * 298,
          y = 118 + ((i / 3) | 0) * 216;
        g.save();
        g.translate(x, y);
        g.rotate(Math.sin(i * 7.3 + 1) * 0.07);
        g.fillStyle = '#0003';
        g.fillRect(-122, -82, 254, 178);
        g.fillStyle = d[0] == tr ? '#ffd23f' : C[i % 5];
        g.fillRect(-128, -90, 254, 178);
        g.font = '600 33px Caveat,"Segoe Print",cursive';
        plie(g, d[1], 224)
          .slice(0, 4)
          .forEach((t, j) => craie(g, t, -112, -56 + j * 34, 33, '#2b2a2a'));
        const [a, b] = d[3](),
          k = clamp(a / b, 0, 1);
        g.fillStyle = '#0002';
        g.fillRect(-112, 66, 222, 10);
        g.fillStyle = '#c8432b';
        g.fillRect(-112, 66, 222 * k, 10);
        g.beginPath();
        g.arc(0, -84, 11, 0, 7);
        g.fillStyle = ['#c8322a', '#2f6da8', '#3b8a4a'][i % 3];
        g.fill();
        g.restore();
      });
    },
    map(c, g) {
      const X0 = -900,
        Z0 = -720,
        k = Math.min(c.width / 1960, c.height / 1560),
        ox = -62,
        oy = (c.height - 1560 * k) / 2,
        P = (x, z) => [ox + (x - X0) * k, oy + (z - Z0) * k];
      g.fillStyle = '#e4d6b2';
      g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 16; i++) {
        const x = (i * 331) % c.width,
          y = (i * 197) % c.height,
          q = g.createRadialGradient(x, y, 0, x, y, 190);
        q.addColorStop(0, i % 2 ? '#a07c4426' : '#f7ecca40');
        q.addColorStop(1, '#a07c4400');
        g.fillStyle = q;
        g.fillRect(x - 190, y - 190, 380, 380);
      }
      g.strokeStyle = '#9b80502e';
      g.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        g.strokeRect((c.width * i) / 4, -9, 0.1, c.height + 18);
        g.strokeRect(-9, (c.height * i) / 4, c.width + 18, 0.1);
      }
      for (const [x, z, r] of [
        [690, -370, 210],
        [-560, 520, 180],
        [-200, -420, 170],
      ]) {
        const q = P(x, z);
        g.strokeStyle = '#a58d5b';
        g.lineWidth = 2;
        for (let j = 1; j < 5; j++) {
          g.beginPath();
          g.ellipse(q[0], q[1], (r * k * j) / 4, (r * k * j) / 4.6, 0.4, 0, 7);
          g.stroke();
        }
      }
      for (const r of Valley.ROADS) {
        for (const [w, s] of [
          [r.dirt ? 7 : 15, r.dirt ? '#96602a' : '#5e4a2b'],
          [r.dirt ? 0 : 8, '#fbf1d4'],
        ]) {
          if (!w) continue;
          g.lineWidth = w;
          g.strokeStyle = s;
          g.lineJoin = 'round';
          if (r.dirt) g.setLineDash([14, 9]);
          g.beginPath();
          r.P.forEach(([x, z], i) => {
            const q = P(x, z);
            i ? g.lineTo(...q) : g.moveTo(...q);
          });
          if (r.loop) g.closePath();
          g.stroke();
          g.setLineDash([]);
        }
      }
      for (const p of Valley.PLACES) {
        const q = P(p.x, p.z),
          a = p.id == 'garage' || S.biz?.[p.id],
          v = S.vis?.[p.id];
        g.beginPath();
        g.arc(q[0], q[1], a ? 15 : 9, 0, 7);
        g.fillStyle = a ? '#c8322a' : v ? '#6d5a3a' : '#b7a781';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#3a2f1e';
        if (a) g.stroke();
        craie(
          g,
          p.id == 'garage'
            ? 'Ton garage'
            : v || a
              ? p.n
                  .replace(/^(La|Le|L')\s?/, '')
                  .split(' de ')[0]
                  .split(' du ')[0]
              : '?',
          q[0] + 20,
          q[1] + (p.id == 'garage' ? 34 : -4),
          p.id == 'garage' ? 42 : 34,
          '#3a2f1e',
        );
      }
      const E = Object.keys(EXP);
      E.forEach((e, i) => {
        const on = S.exp?.[e],
          y = c.height * (0.2 + i * 0.19),
          x = c.width - 40;
        g.fillStyle = on ? '#c8322a' : '#b7a781';
        g.beginPath();
        g.moveTo(x, y - 16);
        g.lineTo(x + 26, y);
        g.lineTo(x, y + 16);
        g.fill();
        craie(g, EXP[e].n.replace(/^(Les|Le|La) /, ''), x - 12, y, 33, on ? '#8f2219' : '#8d7d59', 'right');
        if (on) {
          const q = P(14, 13);
          g.setLineDash([9, 8]);
          g.lineWidth = 3;
          g.strokeStyle = '#c8322a';
          g.beginPath();
          g.moveTo(...q);
          g.quadraticCurveTo((q[0] + x) / 2, y - 60, x - 190, y);
          g.stroke();
          g.setLineDash([]);
        }
      });
    },
    une(c, g) {
      g.fillStyle = '#e8e2d0';
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#221f1a';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 38px "Barlow Semi Condensed",serif';
      g.fillText('LA GAZETTE', c.width / 2, 34);
      g.fillRect(16, 60, c.width - 32, 3);
      g.font = '700 30px "Barlow Semi Condensed",serif';
      plie(g, S.news?.[0]?.t || 'Rien de neuf dans la vallée', 280)
        .slice(0, 4)
        .forEach((t, i) => g.fillText(t, c.width / 2, 90 + i * 34));
      g.fillStyle = '#8a8272';
      for (let i = 0; i < 9; i++) for (const x of [18, 168]) g.fillRect(x, 246 + i * 19, 116 + ((i * 37 + x) % 22), 6);
    },
  };
  function buroMaj() {
    const K = {
      tab:
        Object.keys(S.tech || {})
          .filter((k) => S.tech[k])
          .join() +
        S.rch.map((q) => q.id).join() +
        Object.keys(S.piste || {}).length,
      lie:
        DEF.filter((d) => S.def[d[0]]).length +
        '.' +
        track()?.[0] +
        '.' +
        DEF.filter((d) => !S.def[d[0]])
          .slice(0, 9)
          .map((d) => {
            const [a, b] = d[3]();
            return Math.floor((a / b) * 12);
          })
          .join(''),
      map: Object.keys(S.biz || {}).join() + Object.keys(S.vis || {}).length + Object.keys(S.exp || {}).join(),
      une: S.news?.[0]?.t || '',
    };
    for (const k in K)
      if (BU.k[k] !== K[k]) {
        BU.k[k] = K[k];
        const x = BU.X[k];
        PEINT[k](x.c, x.c.getContext('2d'));
        x.t.needsUpdate = true;
      }
    const p = S.book.length + '.' + (S.news?.length || 0),
      n = cupsN();
    if (BU.k.p != p) {
      BU.k.p = p;
      BU.piles(S.book.length, 1 + (S.news?.length || 0));
    }
    if (BU.k.n != n) {
      BU.k.n = n;
      BU.coupes(n);
    }
    for (const g in BG) BU.voir(g, bOk(g));
    BU.O.tel2.visible = bOk('tel');
    if (bOk('col')) {
      const i = TY.findIndex((t) => S.col?.[t] && BU.k['m' + t] !== (S.col[t].r ? 2 : 1));
      if (i >= 0) {
        const t = TY[i],
          a = S.col[t].r ? 2 : 1;
        if (BU.k['g' + t]) World.trash(BU.k['g' + t]);
        const g = World.stored(
            Remise.panel('b' + i, { col: a > 1 ? ANC[t][4] : 0x6d6459, mud: a > 1 ? 0 : 0.7 }),
            t,
            ancSet(t),
            a > 1 ? 1 : 0.15,
            true,
          ),
          m = new THREE.Group();
        m.add(g);
        m.L9 = new THREE.Box3().setFromObject(g).getSize(V(0, 0, 0)).x;
        BU.pose(i, m);
        BU.k['m' + t] = a;
        BU.k['g' + t] = m;
      }
    }
  }
  function buroDraw(dt) {
    if (!BU) {
      BU = Interieur.buro();
      BU.k = {};
      BU.m = 0;
      BU.sun.shadow.needsUpdate = true;
    }
    if ((BU.m -= dt) < 0) {
      BU.m = 0.35;
      buroMaj();
    }
    const ri = S.enc?.st == 'exp';
    if (BU.ri != ri) {
      BU.ri = ri;
      hots();
    }
    BU.sonne(S.t, ri);
    if (ri && !S.encv && !tab && (BU.r = (BU.r || 0) - dt) < 0) {
      BU.r = 2.4;
      Snd.fx('sonne');
    }
    World.SUN.u.wet.value = rainK();
    World.wx.mud.value = World.wx.wet.value = 0;
    World.dent(World.wx, null, 'auto');
    R.toneMappingExposure = BU.look(night());
    FX.render(BU.scene, cam, { rad: 0.8, ka: 1.2, sat: 1.1, kb: 0.3, th: 2, t: S.t, vg: 0.3 });
  }
  function tapBuro(e) {
    ray.setFromCamera(ndc(e), cam);
    const h = ray.intersectObject(BU.scene, true).find((h) => h.object.visible && h.object.material?.opacity !== 0);
    if (!h) return;
    let b = null,
      bd = 1.7;
    for (const g in BG) {
      if (!bOk(g)) continue;
      const [x, y, z] = BP[g],
        d = Math.hypot(h.point.x - x, (h.point.y - y + 0.9) * 0.6, h.point.z - z) - (g == 'tab' || g == 'map' ? 0.5 : 0);
      if (d < bd && (h.point.y > 0.12 || g == 'dos')) {
        bd = d;
        b = g;
      }
    }
    if (b) meuble(b);
  }
  /* ---------- magasin : on entre, on essaie, on achète ou pas ---------- */
  const MWK = {
      flat: ['de la vitesse', 'elle file', 'elle se traîne sur le plat'],
      hill: ['une bonne grimpeuse', 'elle monte bien', 'elle peine dans la côte'],
      conso: ['quelque chose de sobre', 'elle ne boit rien', 'elle boit trop'],
    },
    MNOM = () => pick1(WHO);
  const magP = (b) => (OPT(b).ex || []).map((id) => S.park.find((p) => p.mid === id) || null),
    magPx = (b, p) => Math.max(5, Math.round(cote(p) * (1 + OPT(b).mg / 100)));
  function magTick(dt) {
    for (const b of findB('mag')) {
      const o = OPT(b);
      if (o.v) S.money -= Math.min(S.money, (o.v * 45 * dt) / 60);
      o.ex = o.ex.filter((id) => S.park.some((p) => p.mid === id));
      const L = magP(b);
      o.nx = (o.nx ?? 6) - dt * (1 + Math.min(1, S.rep * 0.008)) * pubK() * (L.length ? 1 : 0.25);
      if (o.nx < 0) {
        o.nx = rand(20, 38);
        if (o.cl.length < 4) {
          const T = L.map((p) => p.frame.ty),
            ty = T.length && Math.random() < 0.72 ? pick1(T) : pick1(mineT()),
            k = pick1(Object.keys(MWK)),
            [lo, hi] = SREF[ty][k];
          o.cl.push({ n: MNOM(), sk: (Math.random() * 9) | 0, ty, k, v: lo + (hi - lo) * rand(0.05, 0.8), tol: rand(4, 42), st: 'ent', t: 5, i: 0 });
        }
      }
      for (const c of [...o.cl]) {
        c.t -= dt;
        const p = c.mid && S.park.find((q) => q.mid === c.mid);
        if (c.mid && !p && c.st != 'sor') {
          c.st = 'sor';
          c.t = 5;
          c.m = 'Il est déjà vendu ?';
          continue;
        }
        if (c.st == 'ent' && c.t < 0) {
          const L2 = L.filter(
            (q) =>
              q &&
              q.frame.ty == c.ty &&
              !o.cl.some((x) => x !== c && x.mid === q.mid && x.st != 'sor') &&
              !q.out &&
              q.eng &&
              !q.eng.todo?.length &&
              !Sim.broken(q.eng.w),
          );
          if (!L2.length) {
            c.st = 'sor';
            c.t = 6;
            c.m = 'Pas de ' + TN[c.ty].toLowerCase() + ' pour moi ici.';
            continue;
          }
          c.mid = pick1(L2).mid;
          c.st = 'reg';
          c.t = 7;
        } else if (c.st == 'reg' && c.t < 0) {
          const q = p;
          if ((q.frame.mud || 0) > 0.45 || dmg(q.frame) > 0.15) {
            c.st = 'sor';
            c.t = 6;
            c.m = dmg(q.frame) > 0.15 ? 'Elle est cabossée, non merci.' : 'Elle est sale. Ça ne donne pas envie.';
            continue;
          }
          c.st = 'dem';
          c.t = 55;
          if (tab == 'salle' && INT === b) Snd.fx('paper');
        } else if (c.st == 'dem') {
          if (o.v && o.lib && c.t < 51) magEss(b, c);
          else if (c.t < 0) {
            c.st = 'sor';
            c.t = 6;
            c.m = "Personne ne s'occupe de moi.";
            S.rep = Math.max(0, S.rep - 0.2);
          }
        } else if (c.st == 'ess' && c.t < 0) {
          if (!c.r) {
            c.t = 1;
            continue;
          }
          const [lo, hi] = SREF[c.ty][c.k],
            sc = (c.r - c.v) / (hi - lo),
            lim = c.tol + 24 * sc + o.v * 4 + Math.min(12, S.rep * 0.06),
            ok = sc > -0.06 && o.mg <= lim;
          delete p.out;
          SRC.set(p, 'route');
          RQ.all = 1;
          const km1 = rand(6, 22);
          p.frame.km += km1;
          p.eng.km += km1;
          p.frame.mud = clamp((p.frame.mud || 0) + rand(0.03, 0.14) + rainK() * 0.15, 0, 1);
          if (Math.random() < 0.035) {
            p.frame.dg ??= [0, 0, 0, 0];
            const i = (Math.random() * 4) | 0;
            p.frame.dg[i] = Math.min(1, p.frame.dg[i] + rand(0.15, 0.5));
            const w = Math.round(redC(p.frame) * 0.7);
            pay(-w);
            c.st = 'sor';
            c.t = 7;
            c.m = "Je l'ai un peu frottée… Voilà " + eur(w) + '.';
            say(c.n + ' a cabossé ' + vname(p) + " pendant l'essai.", 1);
            continue;
          }
          if (ok) {
            c.st = 'cai';
            c.t = 6;
            c.m = 'Je la prends, ' + MWK[c.k][1] + ' !';
          } else {
            c.st = 'sor';
            c.t = 7;
            c.m = sc <= -0.06 ? cap1(MWK[c.k][2]) + '.' : "Elle me plaît, mais c'est trop cher.";
          }
        } else if (c.st == 'cai' && c.t < 0) {
          const g = magPx(b, p);
          o.nb++;
          o.ca += g;
          o.ex = o.ex.filter((x) => x !== p.mid);
          c.st = 'sor';
          c.t = 6;
          c.mid = 0;
          sold2(p, g);
        } else if (c.st == 'sor' && c.t < 0) o.cl.splice(o.cl.indexOf(c), 1);
      }
      if (tab == 'salle' && INT === b && (o.dr = (o.dr || 0) - dt) < 0) {
        o.dr = 1;
        if (!$('pan').matches(':active')) draw();
      }
    }
  }
  function magEss(b, c) {
    const p = S.park.find((q) => q.mid === c.mid);
    if (!p || c.st != 'dem') return;
    c.st = 'ess';
    c.t = 24;
    p.out = { t: 1e12, p: -1 };
    SRC.set(p, 'route');
    RQ.all = 1;
    later(Sim.useG(p.frame.ty, p.eng.real || p.eng.set, { ...p.eng.w }, Sim.ROUTE.mixte, 6, QREF[p.frame.ty] * 0.15), (r) => {
      c.r = c.k == 'conso' ? r.conso || 99 : r[c.k] || 0;
    });
    if (tab == 'salle') draw();
  }
  const magUI = (b) => {
    const o = OPT(b),
      L = S.park.filter((p) => !p.frame.rep && p.eng && !p.eng.todo?.length && !p.frame.fs),
      txt = (c) =>
        c.st == 'ent'
          ? 'entre et regarde autour.'
          : c.st == 'reg'
            ? 'tourne autour du véhicule.'
            : c.st == 'dem'
              ? 'cherche ' + MWK[c.k][0] + ' et demande à essayer.'
              : c.st == 'ess'
                ? 'est parti en essai.'
                : c.st == 'cai'
                  ? 'passe à la caisse. « ' + c.m + ' »'
                  : '« ' + c.m + ' »';
    return (
      (o.cl.length
        ? `<div class="jr">${o.cl.map((c, i) => `<p class="mg"><i><b>${c.n}</b> ${txt(c)}</i></p>${c.st == 'dem' && !(o.v && o.lib) ? btn('mess:' + i, 'Lui confier les clés', { go: 1 }) : ''}`).join('')}</div>`
        : `<p class="c">${o.ex.length ? "Personne pour l'instant." : "Expose des véhicules rangés : sans eux, presque personne n'entre."}</p>`) +
      deck([
        `<div class="fiche"><h3>Véhicules exposés<span>${o.ex.length} / 4</span></h3><div class="pars z">${L.map((p) => `<button data-a="mex:${S.park.indexOf(p)}" aria-pressed="${!!p.mid && o.ex.includes(p.mid)}">${esc(vname(p))}${o.ex.includes(p.mid) ? ', ' + eur(magPx(b, p)) : ''}</button>`).join('') || '<span class="s">Range d\'abord des véhicules prêts à rouler.</span>'}</div></div>`,
        `<div class="fiche"><h3>Prix et vendeurs<span>+${o.mg} %</span></h3>${stepr('mmg', '+' + o.mg + ' %', 'au-dessus de la cote')}${stepr('mven', o.v, o.v > 1 ? 'vendeurs, 45 € par minute chacun' : 'vendeur, 45 € par minute')}<p class="s">Un vendeur donne les clés tout seul et rend les clients moins regardants sur le prix. Plus c'est cher, plus l'essai doit convaincre.</p></div>`,
      ]) +
      `<p class="s c">${o.nb} vendus ici, ${eur(o.ca)}. Un genre exposé donne aussi envie : ses ventes d'usine remontent un peu plus vite.</p>`
    );
  };
  /* les clients se déplacent vraiment dans la salle */
  function magVu(b, F, dt) {
    const o = OPT(b),
      Q = Interieur.MAGP;
    for (const c of o.cl) {
      const i = o.ex.indexOf(c.mid),
        P0 = i >= 0 ? [Q[i][0] + 1.6, Q[i][1] + (Q[i][1] < 0 ? 1.7 : -1.7)] : [2.6, 0.3],
        g =
          c.st == 'ent'
            ? [2.6, 0.8]
            : c.st == 'reg'
              ? [P0[0] + Math.sin(S.t * 0.8 + c.sk) * 1.7 - 1.2, P0[1]]
              : c.st == 'dem'
                ? P0
                : c.st == 'cai'
                  ? [3.6, -2.4]
                  : [4.5, 5.2];
      if (c.st == 'ess' && c.x == null) continue;
      c.x ??= 4.5;
      c.z ??= 5;
      const dx = g[0] - c.x,
        dz = g[1] - c.z,
        d = Math.hypot(dx, dz),
        v = Math.min(d, dt * 1.7);
      if (c.st == 'ess' && d < 0.2) continue;
      if (d > 0.02) {
        c.x += (dx / d) * v;
        c.z += (dz / d) * v;
      }
      const w = d > 0.12,
        a = w ? Math.atan2(-dz, dx) : i >= 0 ? Math.atan2(-(Q[i][1] - c.z), Q[i][0] - c.x) : 0;
      c.a = (c.a ?? a) + Math.atan2(Math.sin(a - (c.a ?? a)), Math.cos(a - (c.a ?? a))) * Math.min(1, dt * 8);
      F.add(c.x, 0, c.z, c.a, c.sk, S.t * 5 + c.sk, w ? 0.9 : 0, 0);
    }
    for (let j = 0; j < Math.min(3, o.v); j++) F.add(4.05 - j * 0.2, 0, -3.3 + j * 1.05, Math.PI, 20 + j, S.t, 0, 0);
  }
  let INT = null,
    IR = null,
    IVH = [];
  const OPT = (b) =>
      (b.o ??=
        {
          bur: { eng: 1, axe: 'mo' },
          dep: { mat: '' },
          cit: { loyer: 5 },
          cen: { four: 4 },
          con: { v: 1, ty: TYB[Math.min(3, S.stage - 1)] },
          cir: {},
          mag: { ex: [], mg: 15, v: 0, lib: 1, cl: [], nb: 0, ca: 0 },
          mus: { prix: 8, ex: [] },
          sie: { pub: 2 },
          cre: {},
          des: { n: 1 },
        }[b.k] || {}),
    findB = (k) => ALLB().filter((b) => b.k == k && doneB(b));
  const cenE = (b) => 3 * OPT(b).four,
    cenC = (b) => Math.round(14 * OPT(b).four ** 1.35),
    musV = (b) => {
      const L = musL(b),
        v = L.reduce(
          (a, p) =>
            a +
            Sim.tt({ velo: 1, mob: 1.2, moto: 1.7, auto: 2.6 }, p.frame.ty, 'm') *
              (p.frame.lv ? 1.15 : 1) *
              ((p.frame.mud || 0) > 0.4 ? 0.6 : 1) *
              (p.frame.an ? 1 + rsN(p.frame) * 0.4 : p.frame.ep || p.frame.occ ? 1.2 : 1),
          0,
        ),
        ty = new Set(L.map((p) => p.frame.ty)),
        th = L.length > 3 && ty.size == 1 ? 1.3 : ty.size == 4 ? 1.3 : 1,
        col = new Set(L.map((p) => p.frame.col)).size;
      return { v, th, n: v * th * (1 + col * 0.03) * 1.5 * Math.exp(-OPT(b).prix / (5 + v * 0.55)) };
    },
    musL = (b) =>
      (OPT(b).ex || [])
        .map((id) => S.park.find((p) => p.mid == id))
        .filter(Boolean)
        .slice(0, 8);
  function enter(b) {
    INT = b;
    IR = null;
    spot = '';
    move('int');
    openTab('salle');
  }
  function intDraw(dt) {
    const b = INT;
    if (!b) return move('terrain');
    if (b.k == 'cir') {
      sesDraw();
      if (IVH[0]) {
        const on = b.ses?.P && b.ses.end > S.t;
        for (const w of IVH[0].wheels || []) w.rotation.z -= on ? 24 * dt : 0;
        IVH[0].position.y = 0.3 + (on && !calm ? Math.sin(S.t * 70) * 0.004 : 0);
      }
    }
    const key =
      b.k +
      (b.k == 'mag'
        ? OPT(b)
            .ex.map((id) => {
              const p = S.park.find((q) => q.mid === id);
              return p && !p.out ? id + '.' + (p.frame.mud || 0).toFixed(1) + dmg(p.frame).toFixed(1) : '-';
            })
            .join()
        : JSON.stringify(OPT(b))) +
      (b.k == 'cir'
        ? S.frame && S.eng && !S.eng.todo.length && !S.prest
          ? S.ty + S.eng.id
          : '-'
        : b.k == 'con'
          ? S.stage
          : b.k == 'des'
            ? S.ty + (S.dp?.k || '') + JSON.stringify(stuD().key) + (S.frame?.col || 0)
            : '');
    if (!IR || IR.key != key) {
      if (IR) {
        IR.scene.traverse((o) => o.geometry && o.geometry !== undefined && o.isInstancedMesh !== true && o.geometry.dispose());
      }
      IR = Interieur.scene(b.k, OPT(b));
      IR.key = key;
      IVH = [];
      if (b.k == 'mus')
        musL(b).forEach((p, i) => {
          const [x, z] = Interieur.SPOT(i),
            g = Remise.vehicle('x' + i, p, p.eng?.set || Sim.full(p.frame.ty, {}), 1);
          g.scale.setScalar(Sim.car(p.frame.ty) ? 0.66 : 0.82);
          g.position.set(x, 0.17, z);
          g.rotation.y = Math.PI / 2 + (i < 4 ? 0.25 : -0.25);
          IVH.push(g);
        });
      if (b.k == 'mag')
        magP(b).forEach((p, i) => {
          if (!p || p.out) return;
          const [x, z] = Interieur.MAGP[i],
            g = Remise.vehicle('m' + i, p, p.eng?.set || Sim.full(p.frame.ty, {}), clamp(1 - p.frame.km / 2600, 0.1, 1));
          World.dent(World.mats['rmm' + i].userData.u, p.frame.dg, p.frame.ty, stK(p.frame.ty), 0);
          g.scale.setScalar(Math.min(0.8, 3.3 / (new THREE.Box3().setFromObject(g).getSize(V(0, 0, 0)).x || 3)));
          g.position.set(x, 0.15, z);
          g.rotation.y = i % 2 ? Math.PI + 0.12 : 0.12;
          IVH.push(g);
        });
      if (b.k == 'cir' && S.frame && S.eng?.real && !S.eng.todo.length && !S.prest) {
        paintV(S.frame);
        const g = World.vehicle(IR.scene, S.ty, S.eng.real),
          bb = new THREE.Box3().setFromObject(g).getSize(V(0, 0, 0));
        World.rolling(g, 1);
        g.scale.setScalar(Math.min(g.k || 1, 3.6 / bb.x));
        if (g.rider) g.rider.visible = false;
        if (g.stand) g.stand.visible = false;
        g.position.set(-1.5, 0.3, 0.6);
        IVH.push(g);
      }
      if (b.k == 'des') {
        const D = stuD(),
          p = S.dp,
          ky = p?.k || D.key,
          k = ky.slice(1, 3),
          i = +ky.slice(3),
          f = p ? p.f : D.f,
          ty = p ? p.ty : D.ty,
          set = Sim.norme({ ...Sim.full(ty, ty == S.ty ? D0() : {}), [k]: i }),
          g = Remise.vehicle('dz', { frame: { ty, col: S.frame?.col ?? COLS[0], km: 0 }, eng: 1 }, set, 1),
          bb = new THREE.Box3().setFromObject(g).getSize(V(0, 0, 0)),
          q = Math.min(1.15, 4.5 / bb.x);
        g.scale.multiplyScalar(q);
        if (!S.libre && !S.dz?.[ky])
          g.traverse((m) => {
            if (m.isMesh && !/^(ty|glass|verre|lamp|led)/.test(m.userData.r)) m.material = World.mats.argile;
          });
        g.position.set(0.6, 0.17, 0.5);
        IVH.push(g);
      }
      if (b.k == 'con') {
        const pin = S.pins.filter((p) => p.ty == OPT(b).ty).slice(-2);
        [0, 1].forEach((i) => {
          const p = pin[i],
            ty = OPT(b).ty,
            set = p?.set || Sim.full(ty, RIV[ty][i]),
            g = Remise.vehicle('y' + i, { frame: { ty, col: p?.col ?? COLS[[0, 1, 3, 8][(i + TY.indexOf(ty)) % 4]], km: 0 }, eng: 1 }, set, 1);
          g.scale.setScalar(Sim.car(ty) ? 0.95 : 1.05);
          g.position.set(i ? 2.6 : -3, 0.19, 0.4);
          IVH.push(g);
        });
      }
      for (const g of IVH) IR.scene.add(g);
    }
    if (IR.tab) {
      const kt = Object.keys(S.tech).length + '.' + S.rch.map((q) => q.id).join() + '.' + S.stage;
      if (IR.kt != kt) {
        IR.kt = kt;
        PEINT.tab(IR.tab.c, IR.tab.c.getContext('2d'));
        IR.tab.t.needsUpdate = true;
      }
    }
    if (b.k == 'des')
      IVH.forEach((g) => {
        g.rotation.y = S.t * 0.22;
      });
    if (b.k == 'con')
      IVH.forEach((g, i) => {
        g.rotation.y = S.t * 0.25 + i * 2;
      });
    IR.sun.shadow.needsUpdate = true;
    const F = IR.folk,
      o = OPT(b),
      n =
        {
          bur: o.eng,
          des: S.dp ? o.n : 0,
          con: o.v,
          cen: 99,
          cit: 99,
          sie: Math.min(4, (1 + o.pub / 3) | 0),
          dep: 2,
          cre: 4,
          cir: 2,
          mus: Math.min(12, Math.round(musV(b).n / 2)),
        }[b.k] || 0;
    F.begin();
    if (b.k == 'mag') magVu(b, F, dt);
    else if (b.k == 'mus')
      for (let i = 0; i < n; i++) {
        const s = (S.t * 0.05 + i / n) % 1,
          x = Math.sin(s * 6.283 + i) * 5,
          dx = Math.cos(s * 6.283 + i);
        F.add(x, 0, 0.25 + Math.sin(i * 2.1) * 0.5, dx > 0 ? 0 : Math.PI, i, S.t * 4 + i, Math.abs(dx) > 0.15 ? 0.8 : 0, 0);
      }
    else
      IR.pts.slice(0, n).forEach(([x, z, a], i) => {
        const sit = b.k == 'cit' || b.k == 'sie';
        F.add(
          x,
          sit ? -0.42 : 0,
          z,
          a,
          i,
          S.t * (b.k == 'cen' ? 5 : 2) + i * 2,
          0,
          b.k == 'cen' || b.k == 'bur' || b.k == 'des' || b.k == 'cir' ? 2 : 0,
        );
      });
    F.end();
    World.SUN.u.wet.value = rainK();
    R.toneMappingExposure = IR.look(night() * 0.6);
    World.wx.mud.value = World.wx.wet.value = 0;
    if (!FX.off) FX.render(IR.scene, cam, { rad: 0.8, ka: 1.2, sat: 1.1, kb: 0.3, th: 2, t: S.t, vg: 0.3 });
  }
  const stepr = (a, v, n) =>
    `<div class="prix"><button data-a="${a}:-1" aria-label="Moins">−</button><div><b>${v}</b><span>${n}</span></div><button data-a="${a}:1" aria-label="Plus">+</button></div>`;
  const salleUI = () => {
    const b = INT;
    if (!b) return '';
    rdTick();
    const o = OPT(b),
      q = Terrain.K[b.k],
      chips = (a, L, v) =>
        `<div class="pars">${L.map(([k, t]) => `<button data-a="${a}:${k}" aria-pressed="${v == k}">${t}</button>`).join('')}</div>`;
    return (
      {
        des: () => stuUI(b),
        bur: () =>
          seg([
            ['eq', 'Ingénieurs'],
            ['rech', 'Tableau de recherches'],
          ]) +
          (SG.salle == 'rech'
            ? treeUI()
            : stepr('ieng', o.eng, o.eng > 1 ? 'ingénieurs, 90 € par minute chacun' : 'ingénieur, 90 € par minute') +
              `<p class="s c">Dans leur domaine, les recherches prennent ${Math.round((1 - burK(o.axe)) * 100)} % de temps en moins. Ailleurs, ${Math.round((1 - burK('?')) * 100)} %.</p>` +
              chips(
                'iaxe',
                Object.entries(Plus.FAM).map(([k, q]) => [k, q[0]]),
                Plus.famA(o.axe),
              ) +
              `<p class="s c">Ce bureau suit ${o.eng > 3 ? 'deux recherches' : o.eng ? 'une recherche, deux à partir de quatre ingénieurs' : 'aucune recherche : il lui faut un ingénieur'}. En tout, ${rPl()} à la fois, toi compris. Les ingénieurs se partagent entre celles qui tournent.</p>` +
              S.rch
                .map((q) => `<p class="s c">${Plus.TREE[q.id][1]}, encore <b class="rdt" data-rd="${q.id}">${chr9(q.end - S.t)}</b></p>`)
                .join('') +
              (S.rch.length >= rPl() ? '' : btn('seg:rech', 'Choisir une recherche', { go: 1, c: 'wide' }))),
        dep: () =>
          `<p class="c">Contrat de gros : une matière à −30 %, les autres à +4 %.</p>` +
          chips(
            'imat',
            [
              ['', 'Aucun'],
              ...['acier', 'alu', 'caou', 'fibre', 'fer', 'char', 'bau', 'latex'].map((k) => [
                k,
                Fac.NM[k].charAt(0).toUpperCase() + Fac.NM[k].slice(1),
              ]),
            ],
            o.mat,
          ),
        cit: () =>
          stepr('iloy', o.loyer ? eur(o.loyer * 3) : 'Gratuit', 'loyer par ouvrier et par minute') +
          `<p class="s c">Moral : les ouvriers vont ${Math.round((1.1 - o.loyer * 0.022 - 1) * 100) >= 0 ? '+' : ''}${Math.round((1.1 - o.loyer * 0.022 - 1) * 100)} % en vitesse. Recette : ${eur(rentI(b))} par minute.</p>`,
        cen: () =>
          stepr('ifour', o.four, 'fours allumés sur 10') +
          `<p class="s c">${cenE(b)} unités d'énergie pour chaque atelier, ${eur(cenC(b))} de charbon par minute.${o.four > 7 ? ' <b class="bad">La fumée fait jaser : ta réputation baisse.</b>' : ''}</p>`,
        con: () =>
          stepr('iven', o.v, o.v > 1 ? 'vendeurs, 70 € par minute chacun' : 'vendeur, 70 € par minute') +
          `<p class="s c">La demande remonte ${Math.round((conK(o.ty) - 1) * 100)} % plus vite pour ce que tu mets en avant, ${Math.round((conK('?') - 1) * 100)} % pour le reste.</p>` +
          chips(
            'ity',
            mineT().map((t) => [t, TN[t]]),
            o.ty,
          ),
        cir: () => {
          const e = S.eng,
            r = b.ses?.P ? b.ses : null,
            on = r?.end > S.t,
            pr = S.gho?.[gkey('pistec', S.ty)];
          cirG(S.cir?.P || CP0);
          return `<canvas id="cirv" width="560" height="330" style="display:block;width:100%;height:auto;border-radius:10px" aria-label="Le circuit vu de dessus"></canvas><p class="s c">${num(Roads.trace('pistec').L / 1000, 2)} km${pr ? ', ton record ' + secs1(pr.t) : ''}.</p><div class="duo">${btn('idess', 'Rouler, ou changer le tracé', { go: 1, c: 'wide' })}</div><p>${on ? r.n + ' tourne. Trois tours, tout est relevé.' : e && !e.todo.length ? 'Ou laisse ton pilote faire trois tours avec ' + vname({ frame: S.frame || { ty: S.ty }, eng: e }) + ". Elle ne s'use pas." : "Amène d'abord un véhicule monté à l'atelier."}</p>${on ? '<div class="pb"><div style="width:' + (100 - ((r.end - S.t) / r.dur) * 100) + '%"></div></div>' : btn('ises', `Lancer la séance<i>${eur(30 * CM[S.ty])}</i>`, { off: !e || !!e.todo.length || !!Sim.broken(e.w) || S.money < 30 * CM[S.ty] || !!S.cir?.pub })}${r && !on ? sesUI(r) : ''}<div class="fiche"><h3>Le public<span>${S.cir?.pub ? 'ouvert' : 'fermé'}</span></h3><p>${S.cir?.pub ? 'Les entrées rapportent ' + eur(cirR()) + ' par minute. Ferme-le pour y rouler.' : 'Ouvert, il rapporterait ' + eur(cirR()) + ' par minute, mais tu ne pourrais plus y rouler.'} Un tracé long, avec des virages et une belle ligne droite, attire plus de monde : intérêt ${Math.round(cirNote().n * 50)} sur 100.</p>${btn('cirpub', S.cir?.pub ? 'Fermer au public' : 'Ouvrir au public', { c: 'wide', off: on })}</div><p class="s c">Sur la route, sur piste et sur ton circuit, tes essais n'usent plus tes machines. Les courses, si.</p>`;
        },
        mus: () => {
          const m = musV(b),
            L = S.park.filter((p) => slotOf(p) && !p.frame.rep);
          return (
            stepr('ibil', eur(o.prix), 'le billet') +
            `<p class="s c"><b>${num(m.n, 1)} visiteurs par minute, ${eur(m.n * o.prix)} par minute.</b> ${m.th > 1 ? 'Le thème plaît.' : 'Quatre véhicules du même genre, ou un de chaque genre, font un thème.'}</p>` +
            (L.length
              ? deck([
                  `<div class="fiche"><h3>Choisir les véhicules<span>${musL(b).length} / 8</span></h3><div class="pars">${L.map((p) => `<button data-a="iex:${S.park.indexOf(p)}" aria-pressed="${!!p.mid && o.ex.includes(p.mid)}">${esc(vname(p))}</button>`).join('')}</div></div>`,
                ])
              : '<p class="c">Range d\'abord des véhicules dans ton entrepôt : le musée les expose.</p>')
          );
        },
        mag: () => magUI(b),
        cre: () =>
          ['crea']
            .map(
              (t) =>
                `<h2>${TN[t]}</h2>` + (ouvert(t) ? speUI(t) : `<p class="s">Ouvre d'abord cet atelier, dans ton garage : Véhicule, Changer.</p>`),
            )
            .join(''),
        sie: () =>
          stepr('ipub', eur(o.pub * 150), 'de publicité par minute') +
          `<p class="s c">Ta marque attire ${Math.round(pubK() * 100 - 100)} % de plus face aux concurrentes. Au-delà d'un certain budget, chaque euro compte de moins en moins.</p>`,
      }[b.k]() + `<p class="d s c">${q.d}</p>`
    );
  };
  const burK = (axe) => {
      let k = 1;
      /* les ingénieurs se partagent entre les recherches en cours */
      const nb = Math.max(1, S.rch.length);
      for (const b of findB('bur')) k *= 1 - (OPT(b).eng / nb) * (Plus.famA(OPT(b).axe) == Plus.FB[axe] || OPT(b).axe == axe ? 0.07 : 0.025);
      return Math.max(0.3, k);
    },
    conK = (ty) =>
      findB('con').reduce((a, b) => a + (OPT(b).ty == ty ? 0.3 : 0.08) + OPT(b).v * (OPT(b).ty == ty ? 0.08 : 0.03), 1) +
      (findB('mag').some((b) => magP(b).some((p) => p?.frame.ty == ty)) ? 0.15 : 0),
    pubK = () => 1 + 0.42 * (1 - Math.exp(-findB('sie').reduce((a, b) => a + OPT(b).pub, 0) / 4)),
    rentI = (b) => Math.round((S.facs || []).reduce((a, F) => a + F.staff, 0) * OPT(b).loyer * 3),
    moraleK = () => {
      const b = findB('cit')[0];
      return b ? 1.1 - OPT(b).loyer * 0.022 : 1;
    };
  function intTick(h) {
    let c = 0;
    for (const b of findB('des')) c += 75 * OPT(b).n;
    for (const b of findB('bur')) {
      c += 90 * OPT(b).eng;
      know(0.2 * OPT(b).eng * h);
    }
    for (const b of findB('cen')) {
      c += cenC(b);
      if (OPT(b).four > 7) S.rep = Math.max(0, S.rep - 0.12 * (OPT(b).four - 7) * h);
    }
    for (const b of findB('con')) c += 70 * OPT(b).v;
    for (const b of findB('sie')) c += 150 * OPT(b).pub;
    for (const b of findB('cit')) c -= rentI(b);
    for (const b of findB('mus')) c -= musV(b).n * OPT(b).prix;
    S.money = Math.max(0, S.money - c * h);
  }
  const iset = (k, d, a, z) => {
    const o = OPT(INT),
      v = clamp(o[k] + d, a, z);
    if (v == o[k]) return;
    o[k] = v;
    Snd.fx('tap');
    fsync();
    save();
    draw();
  };

  /* ---------- marques rivales : les modèles vieillissent ---------- */
  const BRD = [
    { n: 'Corvane', c: 'mise tout sur la vitesse', w: Sim.TT({ velo: 0.74, mob: 0.8, moto: 0.92, auto: 0.86 }, '1') },
    { n: 'Vallombre', c: 'fait du solide, sans fantaisie', w: Sim.TT({ velo: 0.8, mob: 0.84, moto: 0.8, auto: 0.9 }, '1') },
    { n: 'Brisco & Filles', c: 'casse les prix', w: Sim.TT({ velo: 0.78, mob: 0.74, moto: 0.7, auto: 0.72 }, '1') },
  ];
  const seaN = () => Math.floor(S.t / 2304),
    far1 = (a, b) => {
      let s = 0,
        n = 0;
      for (const k of [
        'cc',
        'c',
        'r',
        'f',
        'g',
        'n',
        'd',
        'y',
        'cy',
        'ds',
        'dt',
        'ca',
        'ro',
        'al',
        'cf',
        'tu',
        'gd',
        'rv',
        'se',
        'fo',
        'qu',
        'lw',
        'mf',
        'mc',
        'il',
        ...Sim.MK,
      ]) {
        const [lo, hi] = Sim.range(a.ty, k) || [];
        if (hi > lo) {
          s += Math.abs((a.set[k] ?? 0) - (b.set[k] ?? 0)) / (hi - lo);
          n++;
        }
      }
      if (a.set.p && b.set.p) {
        s += a.set.p.reduce((q, y, i) => q + Math.abs(y - b.set.p[i]), 0) * 1.6;
      }
      return s;
    };
  /* un nouveau post-it trop proche de l'ancien n'est pas un nouveau modèle : il a déjà son âge */
  function modelT(p) {
    const M1 = (S.mod ??= {});
    if (M1[p.id]) return M1[p.id];
    let t = S.t;
    for (const q of S.pins) if (q.id != p.id && q.ty == p.ty && M1[q.id] && far1(p, q) < 0.55) t = Math.min(t, M1[q.id]);
    return (M1[p.id] = t);
  }
  const SAI = 2304,
    culte = (p) => !!S.cul?.[p.id],
    freshK = (p) => (culte(p) ? 0.95 : clamp(1.06 - Math.max(0, (S.t - modelT(p)) / SAI - 0.6) * 0.07, 0.6, 1.06)),
    /* ce qu'une marque est en train de te faire sur un genre */
    reaA = (b, ty) => (S.rea || []).find((r) => r.b == b.n && r.ty == ty && S.t < r.t1),
    rivQ = (b, ty) => {
      const q = Math.min(1.25, b.w[ty] + 0.028 * (S.mar?.up?.[b.n + ty] || 0)),
        r = reaA(b, ty);
      return !r ? q : r.k == 'prix' ? q * 1.2 : r.k == 'copie' ? Math.max(q, r.q * 0.94) : q * 1.06;
    },
    /* ce qui gagne le dimanche se vend le lundi */
    aura = (ty) => S.aur?.[ty] || 0;
  function qualA(p) {
    const k = qkey(p);
    if (QM.has(k)) return QM.get(k);
    if (!qualA.w?.has(k)) {
      (qualA.w ??= new Set()).add(k);
      later(qualG(p), () => qualA.w.delete(k));
    }
    return null;
  }
  function share(ty) {
    const L = prods(ty)
        .filter((z) => !z.F.off)
        .map(({ F, p }) => {
          const q = qualA(p);
          return q ? q.v * freshK(p) * (1 + aura(ty)) * (F.px || 1) ** -0.8 * pubK() * (1 + Math.min(0.2, S.rep * 0.002)) : 0;
        }),
      me = Math.max(0, ...L),
      A = [me, ...BRD.map((b) => rivQ(b, ty) * (b.n.startsWith('Bri') ? 1.18 : 1))].map((v) => v ** 3.2),
      s = A.reduce((a, b) => a + b, 0);
    return A.map((v) => v / s);
  }
  function marTick() {
    const M1 = (S.mar ??= { up: {}, s: seaN() });
    if (M1.s == seaN()) return;
    M1.s = seaN();
    const b = BRD[(Math.random() * 3) | 0],
      ty = pick1(mineT());
    M1.up[b.n + ty] = (M1.up[b.n + ty] || 0) + 1;
    for (const c of BRD) for (const t of TY) if (Math.random() < 0.3) M1.up[c.n + t] = (M1.up[c.n + t] || 0) + 0.5;
    if (S.stage > 1) {
      press(b.n + ' présente sa nouvelle ' + TN[ty].toLowerCase(), 'La maison ' + b.c + '. À toi de répondre.');
      say(b.n + ' sort un nouveau modèle : ' + TN[ty].toLowerCase() + '.', 1);
    }
    for (const F of S.facs || [])
      for (const p of modsOf(F)) {
        if (F.n && freshK(p) < 0.82) say('« ' + p.n + ' » commence à dater. Dessine sa remplaçante.', 0);
      }
  }
  /* ---------- les rivaux répondent ----------
     dès que tu prends trop de place, une marque réagit à sa façon. À chaque attaque, sa parade */
  const brevet = (p) => (S.brv || []).find((b) => b.id == p.id && S.t < b.t1),
    brvC = (p) => Math.round((Fac.PRICE[p.ty] * 14) / 100) * 100,
    rstC = (p) => Math.round((Fac.PRICE[p.ty] * 9) / 100) * 100,
    meil = (ty) => {
      const L = prods(ty).filter((z) => !z.F.off);
      return L.map((z) => ({ ...z, q: qualA(z.p)?.v || 0 })).sort((a, b) => b.q * freshK(b.p) - a.q * freshK(a.p))[0];
    };
  function reaTick(h) {
    /* l'élan d'une victoire retombe en une saison à peu près */
    for (const t in S.aur || {}) {
      S.aur[t] *= 1 - h * 0.055;
      if (S.aur[t] < 0.005) delete S.aur[t];
    }
    for (const r of S.rea || [])
      if (S.t >= r.t1 && !r.f) {
        r.f = 1;
        if (r.k == 'defi') {
          const c = r.b + r.ty;
          (S.mar ??= { up: {}, s: seaN() }).up[c] = (S.mar.up[c] || 0) + 1.5;
          say(r.b + ' se vante partout : tu as refusé son défi. Ses ventes montent.', 0, 7000);
        }
      }
    if (S.rea) S.rea = S.rea.filter((r) => S.t < r.t1 + 60);
    for (const b of S.brv || [])
      if (S.t >= b.t1 && !b.f) {
        b.f = 1;
        /* un brevet se publie : une fois tombé, tout le monde l'a lu */
        for (const q of BRD) {
          const c = q.n + b.ty;
          (S.mar ??= { up: {}, s: seaN() }).up[c] = (S.mar.up[c] || 0) + 1;
        }
        say('Le brevet de « ' + b.n + " » est tombé. Les trois marques s'en inspirent déjà.", 0, 7000);
      }
    for (const b of S.brv || []) if (S.t < b.t1) S.money += b.w * h;
    if (S.brv) S.brv = S.brv.filter((b) => S.t < b.t1 + 60);
    culteTick();
    if ((S.rn = (S.rn ?? 4) - h) > 0 || S.stage < 2) return;
    S.rn = rand(5, 9);
    const L = mineT().filter((t) => meil(t) && share(t)[0] > 0.38 && !(S.rea || []).some((r) => r.ty == t));
    if (!L.length) return;
    const ty = pick1(L),
      z = meil(ty),
      K = brevet(z.p) ? ['prix', 'defi'] : ['prix', 'copie', 'defi'],
      k = pick1(K),
      b = { prix: 'Brisco & Filles', copie: 'Vallombre', defi: 'Corvane' }[k];
    (S.rea ??= []).push({ b, k, ty, t0: S.t, t1: S.t + { prix: 420, copie: 1500, defi: 540 }[k], q: z.q, n: z.p.n });
    const T9 = {
      prix: [b + ' casse ses prix', 'Ses ' + TN[ty].toLowerCase() + 's sont soldées. Baisse les tiens, ou attends que ça passe.'],
      copie: [
        b + ' copie « ' + z.p.n + ' »',
        "Même allure, mêmes réglages, un peu moins bien. Un brevet l'aurait empêché. Un nouveau modèle la démode.",
      ],
      defi: [b + ' te défie', 'Gagne une course en ' + TN[ty].toLowerCase() + ' dans les neuf minutes, ou elle dira que tu as eu peur.'],
    }[k];
    press(...T9);
    say(T9[0] + '. ' + T9[1], 0, 9000);
    Snd.fx('paper');
  }
  /* un modèle beaucoup vendu, longtemps, et qui tient la route finit par devenir un classique */
  function culteTick() {
    for (const F of S.facs || [])
      for (const p of modsOf(F)) {
        if (culte(p)) continue;
        const n = (S.facs || []).reduce((a, f) => a + (f.np?.[p.id] || 0), 0),
          q = qualA(p);
        if (n < 200 || (S.t - modelT(p)) / SAI < 2 || !q || q.v < 0.8 || q.life < 0.85) continue;
        (S.cul ??= {})[p.id] = S.t;
        S.rep += 6;
        press('« ' + p.n + ' » devient un classique', n + ' exemplaires, et toujours pas une ride. On se la passe de père en fille.');
        say('« ' + p.n + ' » est devenue un classique : elle ne se démode plus.', 0, 9000);
        Snd.fx('done');
      }
  }
  const agem = (p) => {
      const a = (S.t - modelT(p)) / SAI;
      return culte(p) ? 'un classique' : a < 0.6 ? 'nouveauté' : freshK(p) > 0.92 ? 'bien installée' : freshK(p) > 0.8 ? 'vieillissante' : 'démodée';
    },
    reaUI = (ty) =>
      (S.rea || [])
        .filter((r) => r.ty == ty && S.t < r.t1)
        .map(
          (r) =>
            `<p class="bad"><b>${{ prix: r.b + ' casse ses prix.', copie: r.b + ' a copié « ' + esc(r.n) + ' ».', defi: r.b + ' te défie.' }[r.k]}</b> ${{ prix: 'Baisse les tiens au pupitre, ou attends', copie: 'Un modèle vraiment nouveau la démode. Sinon, ça dure encore', defi: 'Gagne une course en ' + TN[ty].toLowerCase() + '. Il te reste' }[r.k]} ${Math.max(1, Math.ceil((r.t1 - S.t) / 60))} min.</p>`,
        )
        .join(''),
    vieUI = (ty) =>
      prods(ty)
        .filter((z, i, L) => L.findIndex((y) => y.p.id == z.p.id) == i)
        .map(({ F, p }) => {
          const b = brevet(p),
            r = S.rst?.[p.id],
            n = (S.facs || []).reduce((a, f) => a + (f.np?.[p.id] || 0), 0);
          return `<div class="fiche"><h3>${esc(p.n)}<span>${agem(p)}</span></h3><p>${n} vendues, ${num((S.t - modelT(p)) / SAI, 1)} saison${S.t - modelT(p) >= SAI * 2 ? 's' : ''}. ${culte(p) ? 'Elle ne se démode plus. Ne la touche pas : un autre réglage serait un autre modèle.' : 'Son attrait : ' + Math.round(freshK(p) * 94) + ' sur 100.'}</p>${b ? `<p class="ok"><b>Brevet, encore ${num((b.t1 - S.t) / SAI, 1)} saison${b.t1 - S.t >= SAI * 2 ? 's' : ''}.</b> Les licences rapportent ${eur(b.w)} par minute.</p>` : btn('brv:' + p.id, `Déposer un brevet<i>${eur(brvC(p))}, 80 de savoir</i>`, { c: 'wide', off: S.money < brvC(p) || S.sv < 80 || (S.brv || []).filter((q) => S.t < q.t1).length > 1 }) + '<p class="s">Deux saisons sans copie, et des licences. Mais un brevet se publie : quand il tombe, tes rivaux l\'ont lu. Deux à la fois au plus.</p>'}${culte(p) || (S.t - modelT(p)) / SAI < 1 ? '' : r ? '<p class="s">Déjà restylée une fois. Il faut maintenant une remplaçante.</p>' : btn('rst:' + p.id, `Restyler<i>${eur(rstC(p))}</i>`, { c: 'wide', off: S.money < rstC(p) }) + '<p class="s">Une seule fois par modèle : elle rajeunit de moitié, et l\'atelier s\'arrête une minute.</p>'}</div>`;
        });
  /* ---------- les sponsors ----------
     ils paient chaque course, mais ils veulent leurs couleurs et des résultats */
  const SPN = [
      ['Huiles Balou', 3, 'Une goutte, et ça repart.'],
      ['Pneus Mistral', 4, 'On ne vend pas du vent.'],
      ['Café Lorette', 0, 'Le patron vient à toutes les courses. Il crie fort.'],
      ['Banque du Col', 1, 'Ils comptent tout, même les sourires.'],
      ['Limonade Bulline', 2, 'Des bulles et des drapeaux.'],
      ['Montres Tavel', 5, 'À la seconde près, sinon rien.'],
    ],
    SPO9 = () => (S.spo ??= { L: [], nx: 0, cur: null, n: 0 });
  function spoTick(h) {
    const P = SPO9(),
      w = Object.values(S.wins).reduce((a, b) => a + b, 0);
    if (S.stage < 2 && !S.libre) return;
    if ((P.nx -= h) > 0) return;
    P.nx = 7;
    if (P.cur) return;
    const T9 = mineT();
    P.L = [0, 1].map((i) => {
      const s = (Math.random() * SPN.length) | 0,
        ty = i == 0 && ouvert(S.ty) ? S.ty : pick1(T9),
        m = 3 + ((Math.random() * 3) | 0),
        du = Math.random() < 0.3 + Math.min(0.4, w * 0.02),
        a = RACE[ty][1];
      return {
        s,
        ty,
        m,
        o: du ? 1 : 2,
        k: Math.max(1, Math.round(m * (du ? 0.5 : 0.6))),
        p: rdN(a * (du ? 0.55 : 0.35)),
        b: rdN(a * m * (du ? 1.1 : 0.6)),
        co: Math.random() < 0.7 ? 1 : 0,
        pa: Math.random() < 0.4 ? 1 : 0,
      };
    });
  }
  const spoCond = (q) =>
      [
        (q.o == 1 ? 'gagner ' : 'finir dans les deux premiers ') + q.k + ' fois sur ' + q.m + ' courses',
        q.co ? 'une machine ' + Plus.COUL[SPN[q.s][1]][0] : '',
        q.pa ? 'aucun client en panne pendant le contrat' : '',
      ]
        .filter(Boolean)
        .join(', '),
    spoUI = () => {
      const P = SPO9(),
        c = P.cur;
      if (S.stage < 2 && !S.libre) return [];
      if (c)
        return [
          `<div class="fiche bon"><h3>${SPN[c.s][0]}<span>${c.d} course${c.d > 1 ? 's' : ''} sur ${c.m}</span></h3><p>${TN[c.ty]} : ${spoCond(c)}.</p><div class="pb"><div style="width:${(c.d / c.m) * 100}%"></div></div><p><b>${c.r} résultat${c.r > 1 ? 's' : ''} sur ${c.k} demandé${c.k > 1 ? 's' : ''}.</b> ${eur(c.p)} par course, prime de ${eur(c.b)} à la fin.</p>${c.co && S.ty == c.ty && S.frame && !couOk({ co: SPN[c.s][1] }, S.frame) ? `<p class="bad">Ta machine n'est pas ${Plus.COUL[SPN[c.s][1]][0]} : la course ne comptera pas.</p>` : ''}${btn('spno', 'Rompre le contrat, −3 de réputation', { c: 'wide' })}</div>`,
        ];
      return P.L.map(
        (q, i) =>
          `<div class="fiche"><h3>${SPN[q.s][0]}<span>${eur(q.p)} par course</span></h3><p>« ${SPN[q.s][2]} »</p><p>${TN[q.ty]} : ${spoCond(q)}.</p><p class="s">Prime de ${eur(q.b)} si tu réussis. Sinon, pas de prime et 2 de réputation en moins.</p>${btn('spok:' + i, 'Signer', { c: 'wide' })}</div>`,
      );
    };
  function spoFin(ok, t) {
    const P = SPO9(),
      c = P.cur;
    P.cur = null;
    P.nx = 1.5;
    if (ok) {
      pay(-c.b);
      P.n++;
      S.rep += 3;
      Snd.fx('done');
      press(SPN[c.s][0] + ' fête son pilote', 'Contrat rempli en ' + TN[c.ty].toLowerCase() + '. Prime de ' + eur(c.b) + '.');
    } else S.rep = Math.max(0, S.rep - 2);
    return SPN[c.s][0] + ' : ' + t + (ok ? ' Prime de ' + eur(c.b) + '.' : '');
  }
  /* après chaque course : l'élan des ventes, le défi d'un rival, et le sponsor */
  function apresCourse(pl, full) {
    const ty = S.ty,
      o = [];
    if (full && pl == 1) {
      (S.aur ??= {})[ty] = Math.min(0.22, aura(ty) + 0.07);
      const r = (S.rea || []).find((x) => x.k == 'defi' && x.ty == ty && S.t < x.t1);
      if (r) {
        r.t1 = S.t;
        r.f = 1;
        S.aur[ty] = Math.min(0.3, aura(ty) + 0.12);
        S.rep += 4;
        press('Défi gagné contre ' + r.b, 'La vallée ne parle que de ta ' + TN[ty].toLowerCase() + '.');
        o.push('Défi de ' + r.b + ' gagné.');
      }
    }
    const P = SPO9(),
      c = P.cur;
    if (c && c.ty == ty) {
      if (c.co && !couOk({ co: SPN[c.s][1] }, S.frame)) o.push(SPN[c.s][0] + " n'a pas reconnu ses couleurs : ça ne compte pas.");
      else {
        c.d++;
        if (full) pay(-c.p);
        if (full && pl <= c.o) c.r++;
        if (c.r >= c.k) o.push(spoFin(1, 'contrat rempli !'));
        else if (c.m - c.d < c.k - c.r) o.push(spoFin(0, 'objectif manqué, le contrat est rompu.'));
        else o.push(SPN[c.s][0] + ' : ' + (full ? eur(c.p) + ', ' : '') + c.r + ' sur ' + c.k + '.');
      }
    }
    return o.length ? ' ' + o.join(' ') : '';
  }
  /* le nom du sponsor, peint sur les flancs pendant la course */
  function autoc(m, ty) {
    const c = SPO9().cur;
    if (!c || c.ty != ty) return;
    const cv = document.createElement('canvas');
    cv.width = 384;
    cv.height = 96;
    const x = cv.getContext('2d'),
      bg = ['#c8432b', '#2f6f9c', '#2d5a44', '#e0a62c', '#1d1f22', '#f1eee4'][SPN[c.s][1]],
      cl = SPN[c.s][1] == 5 || SPN[c.s][1] == 3;
    x.fillStyle = cl ? '#1b1c1e' : '#f4f0e4';
    x.fillRect(0, 0, 384, 96);
    x.fillStyle = bg;
    x.fillRect(6, 6, 372, 84);
    x.fillStyle = cl ? '#1b1c1e' : '#f4f0e4';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let f = 62;
    do {
      x.font = `700 ${f}px "Barlow Semi Condensed",sans-serif`;
      f -= 3;
    } while (x.measureText(SPN[c.s][0]).width > 350);
    x.fillText(SPN[c.s][0], 192, 51);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    m.updateMatrixWorld(true);
    /* on sonde le flanc pour poser l'autocollant dessus, même incliné ou bombé */
    const two = World.DLT[ty][2] < 0.4,
      [x0, y0, w] =
        {
          cam: [-1.1, 1.75, 2.2],
          bus: [-0.05, 0.95, 2.1],
          camp: [-0.6, 1.1, 2],
          semi: [-3, 2.1, 3],
          util: [-0.7, 0.85, 1.6],
          trac: [0.6, 1.08, 0.75],
          tond: [0.5, 0.66, 0.5],
          quad: [0.08, 0.76, 0.36],
          mono: [0.35, 0.37, 0.95],
          bug: [0.05, 0.44, 0.7],
          side: [-0.55, 0.9, 0.42],
          scoot: [-0.6, 0.75, 0.42],
          velo: [0.1, 1.02, 0.42],
          mob: [-0.45, 0.82, 0.4],
          trip: [0.8, 0.85, 0.6],
        }[ty] || (two ? [-0.55, 0.9, 0.42] : [-0.15, 0.56, 1.25]),
      rc = new THREE.Raycaster(),
      sonde = (a, s) => {
        const o = m.localToWorld(V(a, y0, s * 4)),
          d = m
            .localToWorld(V(a, y0, 0))
            .sub(o)
            .normalize();
        rc.set(o, d);
        rc.far = 4 * m.scale.x + 1;
        const h = rc
          .intersectObject(m, true)
          .find((q) => q.object.isMesh && q.object.visible && !dans(q.object, m.rider) && !dans(q.object, m.stand));
        return h ? Math.abs(m.worldToLocal(h.point.clone()).z) : null;
      },
      dans = (o, g) => {
        for (let q = o; q; q = q.parent) if (q === g) return true;
        return false;
      };
    for (const s of [-1, 1]) {
      const A = [-0.42, 0, 0.42].map((u) => sonde(x0 + u * w, s)),
        L = A.filter((v) => v != null);
      const z = L.length ? Math.max(...L) : World.DLT[ty][2],
        pe = A[0] != null && A[2] != null ? clamp((A[2] - A[0]) / (0.84 * w), -0.25, 0.25) : 0,
        g = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
      g.position.set(x0, y0, s * (Math.abs(pe) > 0.02 ? (A[0] + A[2]) / 2 + 0.02 : z + 0.012));
      g.rotation.y = s > 0 ? -Math.atan(pe) : Math.PI + Math.atan(pe);
      m.add(g);
    }
  }
  const marUI = () => {
    const L = mineT();
    return (
      `<p class="c">Un modèle récent attire, puis il vieillit. Quand tu prends trop de place, les autres marques répondent. Gagner des courses fait vendre.</p>` +
      deck(
        L.flatMap((ty) => {
          const a = share(ty),
            N = ['Toi', ...BRD.map((b) => b.n)],
            p = prods(ty)[0]?.p;
          return [
            `<div class="fiche"><h3>${TN[ty]}s<span>${Math.round(a[0] * 100)} % pour toi</span></h3>${N.map((n, i) => `<div class="part ${i ? '' : 'moi'}"><span>${n}</span><i style="width:${a[i] * 58}%"></i><b>${Math.round(a[i] * 100)} %</b></div>`).join('')}${reaUI(ty)}${aura(ty) > 0.01 ? `<p class="ok">Tes victoires attirent ${Math.round(aura(ty) * 100)} % de plus.</p>` : ''}<p class="s">${p ? `« ${esc(p.n)} » a ${num((S.t - modelT(p)) / 2304, 1)} saison${S.t - modelT(p) >= 4608 ? 's' : ''}. ${freshK(p) > 0.98 ? 'Elle est encore toute fraîche.' : freshK(p) > 0.82 ? 'Elle tient encore.' : 'Elle date : un modèle vraiment différent relancerait les ventes.'}` : 'Tu ne produis rien de ce genre.'}</p></div>`,
            ...vieUI(ty),
          ];
        }),
      )
    );
  };

  /* ---------- export ---------- */
  const EXP = {
      plaines: {
        n: 'Les Plaines du Nord',
        c: 45000,
        r: 'nationale',
        w: [0.75, 0, 0.25, 0],
        t: "De longues lignes droites. Ils n'aiment que ce qui file.",
        n9: { tu: 1.15, h2: 1.08, th: 1.04, el: 0.86, ai: 0.7, va: 0.75 },
      },
      alpages: {
        n: 'Les Hauts Alpages',
        c: 90000,
        r: 'col',
        w: [0.1, 0.6, 0.3, 0],
        t: 'Des cols toute la journée. Ce qui chauffe ou peine reste au port.',
        n9: { hy: 1.12, el: 1.04, th: 0.98, va: 0.8, ai: 0.85, tu: 0.9 },
      },
      littoral: {
        n: 'Le Littoral',
        c: 150000,
        r: 'plat',
        w: [0.2, 0, 0.2, 0.6],
        t: "L'essence y coûte une fortune. La sobriété passe avant tout.",
        n9: { el: 1.15, hy: 1.12, ai: 1.1, va: 1.08, h2: 1.05, th: 0.86, tu: 0.72 },
      },
      pistes: {
        n: 'Les Grandes Pistes',
        c: 240000,
        r: 'chemin',
        w: [0, 0.3, 0.7, 0],
        t: 'Presque pas de routes. Il faut que ça tienne, chargé.',
        n9: { th: 1.08, va: 1.05, hy: 0.96, tu: 0.95, h2: 0.85, el: 0.74, ai: 0.7 },
      },
    },
    FITR = Sim.TT({ velo: [46, 16, 260, 0.95], mob: [62, 36, 600, 1.35], moto: [105, 72, 900, 3.2], auto: [110, 66, 1400, 5.4] }, 'vhkc'),
    FITM = new Map();
  function fit(k, p) {
    const id = k + qkey(p);
    if (FITM.has(id)) return FITM.get(id);
    if (!(fit.w ??= new Set()).has(id)) {
      fit.w.add(id);
      const q = EXP[k],
        R0 = FITR[p.ty],
        ch = k == 'pistes';
      later(
        Sim.useG(
          p.ty,
          Sim.full(p.ty, p.set),
          Sim.fresh(),
          Sim.ROUTE[q.r],
          ch ? Sim.tt({ velo: 10, mob: 20, moto: 45, auto: 180 }, p.ty, 'l') : 12,
          R0[2] * (ch ? 0.7 : 1),
        ),
        (o) => {
          fit.w.delete(id);
          const a = clamp(o.flat / R0[0], 0.2, 1.35),
            b = clamp(o.hill / (R0[1] * (ch ? 0.45 : 1)), 0.2, 1.35),
            l = clamp(o.km / (R0[2] * (ch ? 0.7 : 1)), 0.1, 1),
            c = clamp(R0[3] / o.conso, 0.4, 1.4),
            v = clamp((a * q.w[0] + b * q.w[1] + l * q.w[2] + c * q.w[3]) * (o.broken ? 0.75 : 1), 0.2, 1.3);
          if (FITM.size > 80) FITM.clear();
          FITM.set(id, {
            v,
            t: o.broken
              ? CAS(o) + ' à ' + km(o.km)
              : a < 0.8 && q.w[0] > 0.5
                ? 'trop lente'
                : b < 0.8 && q.w[1] > 0.25
                  ? 'peine en côte'
                  : c < 0.85 && q.w[3]
                    ? 'boit trop'
                    : v > 1
                      ? 'ils en redemandent'
                      : 'correcte, sans plus',
          });
        },
      );
    }
    return null;
  }
  const exDem = (k, ty) => ((S.exp[k].d ??= {})[ty] ??= 1),
    exUI = () =>
      deck(
        Object.entries(EXP).map(([k, q]) => {
          const e = S.exp?.[k],
            M1 = [...new Set((S.facs || []).map(pinOf).filter(Boolean))];
          return `<div class="fiche ${e ? 'bon' : ''}"><h3>${q.n}<span>${e ? eur(e.g || 0) : eur(q.c)}</span></h3><p>« ${q.t} »</p><div class="nrl">${Object.keys(
            q.n9,
          )
            .filter((k) => q.n9[k] > 1.03)
            .map((k) => nrB(k, NRN[k][0], 'plus'))
            .join('')}${Object.keys(q.n9)
            .filter((k) => q.n9[k] < 0.88 && nrConnu().includes(k))
            .map((k) => nrB(k, NRN[k][0], 'moins'))
            .join('')}</div>${
            e
              ? (M1.length
                  ? M1.map((p) => {
                      const f = fit(k, p);
                      return `<p class="s"><b>${esc(p.n)}</b> : ${f ? Math.round(f.v * 100) + ' % à leur goût, ' + f.t + '. Demande ' + Math.round(exDem(k, p.ty) * 100) + ' %.' : "dossier à l'étude…"}</p>`;
                    }).join('')
                  : '<p class="s">Choisis un modèle dans un atelier pour voir ce qu\'ils en pensent.</p>') +
                '<p class="d s">Les ventes partent toutes seules là où elles rapportent le plus.</p>'
              : `<p class="s">Homologation, douane et transport compris. Un marché de plus pour tes séries.</p>` +
                btn('expo:' + k, 'Ouvrir ce marché', { go: S.money >= q.c, off: S.money < q.c || !S.facs?.length })
          }</div>`;
        }),
      );

  /* ---------- salon et grands projets ---------- */
  const SAL = [
      ['{le|la} plus rapide', (o) => o.flat, 'flat', ' km/h', 1],
      ['{le meilleur grimpeur|la meilleure grimpeuse}', (o) => o.hill, 'hill', ' km/h', 1],
      ['{le|la} plus sobre', (o) => -o.conso, 'conso', ' L aux 100', -1],
      ['{le plus endurant|la plus endurante}', (o) => o.km, 'km', ' km', 1],
    ],
    SREF = {
      velo: { flat: [47, 53], hill: [17, 24], conso: [1.15, 0.98], km: [420, 900] },
      mob: { flat: [64, 80], hill: [36, 50], conso: [1.6, 1.25], km: [800, 1700] },
      moto: { flat: [105, 145], hill: [72, 110], conso: [3.6, 2.9], km: [1000, 2000] },
      auto: { flat: [112, 185], hill: [66, 130], conso: [6, 4.2], km: [1400, 3000] },
    };
  for (const t of TYX) {
    const B = SREF[Sim.BT(t)],
      f = Sim.TYPES[t].f;
    SREF[t] = {
      flat: B.flat.map((x) => x * f.v),
      hill: B.hill.map((x) => x * f.h),
      conso: B.conso.map((x) => x * f.c),
      km: B.km.map((x) => x * f.k),
    };
  }
  const salon = () => {
      const n = Math.floor(S.t / 4608),
        ty = ((L) => L[n % L.length])(mineT()),
        c = SAL[Math.floor(Plus.sr(n * 3.1) * 4)],
        a = Math.min(1, 0.15 + n * 0.07 + Plus.sr(n) * 0.25),
        [lo, hi] = SREF[ty][c[2]];
      return {
        n,
        ty,
        c,
        R: BRD.map((b, i) => lo + (hi - lo) * clamp(a * (0.65 + Plus.sr(n * 7 + i) * 0.5), 0, 1.05) + lo * (Plus.sr(n * 5 + i * 3) - 0.5) * 0.1),
        left: (n + 1) * 4608 - S.t,
      };
    },
    sval = (v, c) => (c[2] == 'conso' ? num(v, 2) : Math.round(v).toLocaleString('fr-FR')) + c[3];
  const PRJ = [
      ['litre', 'velo', "Moins d'un litre aux cent", 'mixte', 10, 200, { conso: 0.98, flat: 44 }],
      ['eglise', 'velo', "La côte de l'église sans pédaler", 'cote', 5, 150, { hill: 36 }],
      ['quatre', 'mob', 'La mobylette qui double les bus', 'plat', 5, 300, { flat: 80 }],
      ['increv', 'mob', 'Dix ans sans mécano', 'mixte', 20, 1800, { flat: 50 }],
      ['mur', 'moto', 'Le mur du col', 'col', 10, 300, { hill: 132 }],
      ['raid', 'moto', 'Raid des Grandes Pistes', 'chemin', 60, 900, { hill: 20 }],
      ['cent50', 'moto', 'Cent cinquante sur la nationale', 'nationale', 5, 250, { flat: 150 }],
      ['sobre', 'auto', 'Trois mille kilomètres à quatre litres', 'nationale', 200, 3000, { conso: 4.2, flat: 90 }],
      ['blanche', 'auto', 'Le col en plein hiver', 'col', 150, 800, { hill: 82 }, { sn: 0.8 }],
      ['record', 'auto', 'Le record de la vallée', 'nationale', 10, 200, { flat: 212 }],
    ],
    PRZ = Sim.TT({ velo: 900, mob: 4000, moto: 26000, auto: 160000 }, 'p');
  const want1 = (w) =>
    [w.flat && w.flat + ' km/h au plat', w.hill && w.hill + ' km/h en côte', w.conso && 'moins de ' + num(w.conso, 2) + ' L aux 100']
      .filter(Boolean)
      .join(', ');
  function tryP(id) {
    const q = PRJ.find((p) => p[0] == id),
      e = S.eng;
    if (!q || !ready() || S.ty != q[1] || S.prj?.run) return;
    S.prj ??= { ok: {}, m: {} };
    S.prj.run = id;
    draw();
    later(Sim.useG(S.ty, e.real, Sim.fresh(), Sim.ROUTE[q[3]], q[4], q[5], q[7]), (o) => {
      S.prj.run = null;
      const w = q[6],
        ko = o.broken
          ? CAS(o) + ' à ' + km(o.km)
          : w.flat && o.flat < w.flat
            ? Math.round(o.flat) + ' km/h au plat seulement'
            : w.hill && o.hill < w.hill
              ? Math.round(o.hill) + ' km/h en côte seulement'
              : w.conso && o.conso > w.conso
                ? num(o.conso, 2) + ' L aux 100'
                : '';
      S.prj.m[id] = ko ? 'Raté : ' + ko + '.' : '';
      if (!ko && !S.prj.ok[id]) {
        S.prj.ok[id] = e.id || 1;
        pay(-PRZ[S.ty]);
        S.cups = (S.cups || 0) + 1;
        know(40 + 25 * rk(S.ty));
        S.rep += 6;
        Snd.fx('done');
        press(q[2] + " : c'est fait", 'La V' + e.id + ' entre dans la légende de la vallée.');
        say('Projet réussi : ' + q[2].toLowerCase() + '. ' + eur(PRZ[S.ty]) + '.', 0, 7000);
        G.setCups(cupsN());
      } else Snd.fx('bad');
      save();
      draw();
    });
  }
  function salGo() {
    const s = salon(),
      e = S.eng;
    if (!ready() || S.ty != s.ty || S.sal?.n == s.n || salGo.w) return;
    salGo.w = 1;
    draw();
    const R0 = FITR[s.ty][2];
    later(Sim.useG(s.ty, e.real, Sim.fresh(), Sim.ROUTE.mixte, 10, s.c[2] == 'km' ? R0 * 3 : R0 * 0.4), (o) => {
      salGo.w = 0;
      const v = s.c[2] == 'km' ? o.km : o[s.c[2]],
        rk = 1 + s.R.filter((x) => (s.c[4] > 0 ? x > v : x < v)).length,
        w = Math.round(PRZ[s.ty] * [1.3, 0.5, 0.15, 0][rk - 1]);
      S.sal = { n: s.n, rk, v };
      if (w) pay(-w);
      if (rk == 1) {
        S.cups = (S.cups || 0) + 1;
        S.mkt[s.ty] = 1;
        S.rep += 5;
        press('Le Salon couronne ton garage', TN[s.ty] + ' ' + gd(s.ty, s.c[0]) + ' : ' + sval(v, s.c) + '.');
      }
      know([30, 14, 8, 5][rk - 1]);
      Snd.fx(rk == 1 ? 'done' : 'coin');
      say('Salon : ' + (rk == 1 ? 'premier prix' : rk + 'e') + ' avec ' + sval(v, s.c) + (w ? ', ' + eur(w) : '') + '.', 0, 7000);
      save();
      draw();
    });
  }
  const prjUI = () => {
    const s = salon(),
      ok = ready() && S.ty == s.ty,
      done = S.sal?.n == s.n;
    return deck([
      `<div class="fiche bon"><h3>Salon : ${TN[s.ty].toLowerCase()} ${gd(s.ty, s.c[0])}<span>${done ? (S.sal.rk == 1 ? '1er prix' : S.sal.rk + 'e') : Math.ceil(s.left / 60) + ' min'}</span></h3><p>${BRD.map((b, i) => b.n + ' annonce ' + sval(s.R[i], s.c)).join('. ')}.</p>${done ? `<p><b>Tu as présenté ${sval(S.sal.v, s.c)}.</b> Le prochain salon aura un autre thème.</p>` : btn('salgo', salGo.w ? 'Le jury mesure…' : ok ? 'Présenter la V' + S.eng.id : 'Il faut un véhicule prêt : ' + TN[s.ty].toLowerCase(), { go: ok, off: !ok || !!salGo.w })}</div>`,
      ...PRJ.filter((p) => ouvert(p[1]))
        .sort((a, b) => !!S.prj?.ok[a[0]] - !!S.prj?.ok[b[0]])
        .map((p) => {
          const d = S.prj?.ok[p[0]],
            ok = ready() && S.ty == p[1];
          return `<div class="fiche ${d ? 'done' : ''}"><h3>${p[2]}<span>${d ? 'réussi' : eur(PRZ[p[1]])}</span></h3><p>${TN[p[1]]}, ${km(p[5])} sans panne${p[4] > 15 ? ' avec ' + p[4] + ' kg' : ''}${p[7] ? ', dans la neige' : ''} : <b>${want1(p[6])}</b>.</p>${S.prj?.m[p[0]] ? `<p class="bad">${S.prj.m[p[0]]}</p>` : ''}${d ? '' : btn('prj:' + p[0], S.prj?.run == p[0] ? 'Essai en cours…' : ok ? 'Tenter avec la V' + S.eng.id : 'Il faut un véhicule prêt', { go: ok, off: !ok || !!S.prj?.run })}</div>`;
        }),
    ]);
  };
  const logUI = () =>
    S.log?.length
      ? `<div class="jr">${S.log
          .slice(0, 24)
          .map((q) => `<p><span>${q.h} h</span>${esc(q.t)}</p>`)
          .join('')}</div>`
      : '';

  /* ---------- écrans ---------- */
  const TITLE = {
    atelier: 'Établi',
    vehicule: 'Véhicule',
    essai: 'Route',
    clients: 'Commandes',
    usine: 'Construire',
    poste: 'Pupitre',
    toutes: 'Mes usines',
    salle: '',
    bat: 'Construire',
    lot: 'Terrain',
    amen: 'Aménager',
    place: 'Véhicule',
    mec: 'Réparation',
    achats: 'Catalogue',
    carnet: 'Bureau',
    labo: 'Laboratoire',
    tour: 'Tour',
    four: 'Four',
  };
  const facGoal = () => {
    if (!S.facs?.length || S.def.se0) return null;
    const F = S.facs[0];
    return !F.e.length
      ? ['usine', "Équipe ton atelier : le lot d'occasion suffit pour commencer."]
      : !F.pin
        ? ['poste', 'Au pupitre, choisis le modèle à produire.']
        : !F.eq?.length
          ? ['poste', "Embauche quelqu'un au pupitre."]
          : null;
  };
  const goalAt = () => {
    const d = S.libre ? { monte: 1, essai: 1, pin: 1, vendu: 1, tient: 1 } : S.done;
    if (spot == 'usine' && S.fac && facGoal()) return facGoal()[0];
    if (S.eng?.todo.length || !d.monte || !S.frame) return 'atelier';
    if (!d.essai) return 'essai';
    if (!d.pin) return 'atelier';
    if (S.sold.some((q) => q.sav)) return 'clients';
    if (!d.vendu || !d.tient) return 'clients';
    if (facGoal()) return facGoal()[0];
    const t = track();
    return S.libre || !t ? '' : (t[4] == 'hall' && !S.fac) || t[4] == 'terrain' ? (S.ter ? 'terrain' : 'achats') : t[4];
  };
  function goal() {
    const d = S.libre ? { monte: 1, essai: 1, pin: 1, vendu: 1, tient: 1 } : S.done;
    if (S.eng?.todo.length) return 'Monte le moteur : touche les pièces.';
    if (!d.monte) return 'Règle ton premier moteur et fabrique-le.';
    if (!d.essai) return "Va rouler pour découvrir ce qu'il vaut.";
    if (!d.pin) return 'Colle un post-it pour garder ce moteur.';
    if (!d.vendu) return 'Trouve un client à qui ce vélo convient.';
    if (!d.tient) return 'Vends un vélo qui tient 100 km.';
    if (S.libre) return 'Partie libre : tout est ouvert, fais ce que tu veux.';
    if (facGoal()) return facGoal()[1];
    const t = track();
    if (!t) return 'Tous les défis sont faits. La vallée est à toi.';
    const [a, b] = t[3]();
    return t[1] + (b > 1 ? ' : ' + a.toLocaleString('fr-FR') + ' sur ' + b.toLocaleString('fr-FR') : '') + '.';
  }
  const TIPS = [
    [
      'porte',
      "Tes ouvriers portent les pièces d'une machine à l'autre. Rapproche les machines qui s'alimentent, et laisse de larges passages.",
      () => spot == 'usine' && tab == '' && S.fac.e.length > 3 && S.fac.pin,
    ],
    ['terr', 'Touche « Construire », puis trace ton bâtiment sur une parcelle à toi.', () => spot == 'terrain' && tab == ''],
    [
      'marche2',
      "Fais glisser pour te déplacer, pince pour zoomer. Touche l'établi pour commencer.",
      () => home() && spot == 'garage' && !S.done.monte && !S.eng,
    ],
    [
      'monte',
      "Touche une pièce, puis fais glisser la règle : elle change sous tes yeux. Aucun réglage n'est « le bon ».",
      () => tab == 'atelier' && !S.eng && !S.done.monte && !S.tip.glisse,
    ],
    ['monte2', "Touche les pièces qui flottent. L'ordre n'a pas d'importance.", () => S.eng?.todo.length && !S.done.monte],
    [
      'essai',
      'Touche « Route ». Garde le gaz enfoncé, glisse à gauche pour tourner. Mets le son : le moteur parle.',
      () => home() && spot == 'garage' && S.done.monte && !S.done.essai,
    ],
    [
      'pin',
      "Colle un post-it de ce moteur au mur. Tu pourras y revenir quand tu veux, même après l'avoir modifié.",
      () => S.done.essai && !S.done.pin && tab == 'atelier',
    ],
    [
      'demonte',
      "Un doute ? Prête-le au voisin pour l'user, puis démonte-le. Les pièces racontent ce qui s'est passé.",
      () => S.done.pin && !S.done.vendu && tab == 'atelier' && !psel && sub == 'regler',
    ],
    [
      'client',
      'Lis bien ce que dit le client. Vitesse, côte, durée : il ne peut pas tout avoir, et toi non plus.',
      () => tab == 'clients' && !S.done.vendu,
    ],
    [
      'usine',
      'Au pupitre, choisis le post-it à produire. Puis « Construire » pour poser tes machines.',
      () => spot == 'usine' && tab == '' && (!S.fac.pin || !S.fac.e.length),
    ],
    [
      'rech',
      'Tu apprends en roulant et en cassant. Au bureau, choisis ce que tu veux mettre au point.',
      () => home() && spot == 'garage' && S.sv >= 12 && !own(S.tech) && !S.rch.length && S.done.pin,
    ],
    ['vallee', "Touche « Livraison » pour gagner de l'argent. Le point orange du plan montre où aller.", () => 0],
    ['corps', 'Tire les points jaunes pour dessiner la ligne.', () => bodyEdit()],
    [
      'design',
      'Nouveau : la branche Design, au bureau, te laisse sculpter tous tes véhicules et leur poser des accessoires.',
      () => tab == 'vehicule' && S.stage > 1 && !tec('scul') && !tec('acce'),
    ],
  ];
  function tip() {
    const t = mode == 'garage' && TIPS.find((q) => !S.tip[q[0]] && q[2]());
    $('tip').hidden = !t;
    if (t) {
      $('tip').dataset.k = t[0];
      $('tipt').textContent = t[1];
    }
  }
  $('tip').onclick = () => {
    S.tip[$('tip').dataset.k] = 1;
    Snd.fx('paper');
    tip();
    save();
  };
  const btn = (a, t, o = {}) => `<button data-a="${a}" class="${o.go ? 'go' : ''}${o.c ? ' ' + o.c : ''}" ${o.off ? 'disabled' : ''}>${t}</button>`,
    wait = () =>
      (essOn()
        ? '<canvas id="essv" width="512" height="320" style="display:block;width:min(100%,290px);height:auto;margin:6px auto 12px;border-radius:10px"></canvas>'
        : '') + '<div class="pb"><div id="wait"></div></div>';
  const busy = () => (S.prest ? 'Le véhicule est chez le voisin.' : S.lab ? LABS[S.lab.k][0] + ' en cours.' : '');
  const line = (b) =>
    (b.set.dt ? 'deux temps, ' : b.set.ds ? SET.ds.u(b.set.ds) + ', ' : '') +
    (b.set.cy > 1 ? b.set.cy + ' cylindres ' + SET.cf.u(b.set.cf) + ', ' : '') +
    allKeys(b.ty)
      .filter((k) => b.ty == 'velo' || 'cc c r f n g'.split(' ').includes(k))
      .map((k) => SET[k].u(b.set[k]))
      .join(', ');
  /* la règle : on la fait glisser sous un repère fixe, comme sur un appareil photo */
  const cutw = (t) => {
    t = t.replace(/^(moins|plus) : /, '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  /* composite : le poids se pèse, la solidité se teste. Chaque éprouvette laisse un point sur la courbe */
  const resV = (v) => S.resT?.[Math.round(v)],
    resG = (d) => {
      const T = S.resT || {},
        P = Object.keys(T)
          .map(Number)
          .sort((a, b) => a - b),
        dm = Math.round((Sim.comp(d.re).m / 1.052 - 1) * 100),
        ici = resV(d.re),
        X = (v) => 30 + ((v - 22) / 40) * 280,
        Y = (n) => 66 - (n / 700) * 44,
        e = S.eng?.set,
        p0 = clamp((Sim.comp(d.re).m / 1.052 - 0.6) / 0.65, 0, 1) * 100;
      return `<div class="jg"><span>Poids</span><i><u style="width:${p0}%;background:#9aa4ab"></u></i><b>${dm ? (dm > 0 ? '+' : '−') + Math.abs(dm) + ' %' : 'repère'}</b></div><svg viewBox="0 0 330 84" style="width:100%;height:auto;display:block;stroke-width:0;margin-top:2px" role="img" aria-label="Éprouvettes testées"><path d="M30 12V66H314" fill="none" stroke="#fff4" style="stroke-width:1.5"/><text x="34" y="8" fill="#bdb9b0" font-size="11">charge avant la casse, en kg</text>${[22, 32, 42, 52, 62].map((v) => `<text x="${X(v)}" y="81" fill="#bdb9b0" font-size="12" text-anchor="middle">${v} %</text>`).join('')}<line x1="${X(d.re)}" x2="${X(d.re)}" y1="14" y2="66" stroke="#e6a322" style="stroke-width:2" stroke-dasharray="${ici == null ? '4 4' : '0'}"/>${P.length > 1 ? `<path d="M${P.map((v) => X(v) + ' ' + Y(T[v])).join('L')}" fill="none" stroke="#fff6" style="stroke-width:2"/>` : ''}${P.map((v) => `<circle cx="${X(v)}" cy="${Y(T[v])}" r="${v == d.re ? 6 : 4.5}" fill="${v == d.re ? '#e6a322' : '#e8e2d2'}"/><text x="${X(v)}" y="${Y(T[v]) - 9 < 10 ? Y(T[v]) + 18 : Y(T[v]) - 9}" fill="#e8e2d2" font-size="12" text-anchor="middle">${T[v]}</text>`).join('')}</svg>${ici != null ? `<p class="s c">Éprouvette à ${d.re} % : elle casse à <b>${ici} kg</b>.</p>` : ''}${ici != null ? '' : S.own.metal ? btn('ctest:' + d.re, `Casser une éprouvette à ${d.re} %<i>${eur(LABS.compo[1] * CM[S.ty])}</i>`, { c: 'wide', off: busy() || !S.eng || S.eng.todo.length || S.money < LABS.compo[1] * CM[S.ty] }) : '<p class="s c">Solidité inconnue. Le laboratoire des matières, au catalogue, permet de casser des éprouvettes.</p>'}`;
    };
  const calT = (d) => {
      const L = Sim.cals(d);
      return (L[d.vq | 0] || L[0])?.[1] || '';
    },
    slider = (k) => {
      const [a, b] = rg(S.ty, k),
        q = SET[k],
        e = S.eng,
        d = D0(),
        ch = e && !same(k, d, e.set);
      return `<div class="set ${ch ? 'ch' : ''}" data-k="${k}"><div class="val"><button data-a="dec:${k}" aria-label="Baisser">−</button><div>${partKeys(tab == 'atelier' ? EP : VP, psel).length > 1 || q.n == $('ttl').dataset.p ? '' : `<span>${q.n}</span>`}<b>${q.u(d[k])}</b><em>${ch ? (e.id ? 'V' + e.id : 'avant') + ' : ' + q.u(e.set[k]) : S.own.mesure && e && 'c r g a si'.split(' ').includes(k) ? 'mesuré : ' + q.u(k == 'r' ? Math.round(e.real.r / 10) * 10 : e.real[k]) : ''}</em></div><button data-a="inc:${k}" aria-label="Monter">+</button></div><canvas class="dial" role="slider" tabindex="0" aria-label="${q.n}" aria-valuemin="${a}" aria-valuemax="${b}" aria-valuenow="${d[k]}" aria-valuetext="${q.u(d[k])}"></canvas>${k == 'vq' ? `<p class="s c" id="caltx">${calT(d)}</p>` : k == 're' || k == 'rez' ? `<div id="resg">${resG({ re: d[k] })}</div>` : `<div class="ends"><span>${cutw(q.lo)}</span><span>${cutw(q.hi)}</span></div>${k == 'cc' && Sim.CYU[S.ty] && S.ty != 'velo' ? ccNote(d, b) : ''}`}</div>`;
    };
  const dpx = (k, w) => {
    const [a, b, s] = rg(S.ty, k),
      n = Math.round((b - a) / s);
    return [clamp((w * 1.5) / n, 7, n < 4 ? w * 0.42 : 58), n, a, s];
  };
  function paintDial() {
    const c = document.querySelector('.dial');
    if (!c) return;
    const k = c.parentNode.dataset.k,
      w = c.clientWidth,
      h = c.clientHeight,
      pr = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    if (c.width != w * pr) {
      c.width = w * pr;
      c.height = h * pr;
    }
    const g = c.getContext('2d'),
      [px, n, a, s] = dpx(k, w),
      v = (D0()[k] - a) / s;
    g.setTransform(pr, 0, 0, pr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.font = '600 13px "Barlow Semi Condensed",sans-serif';
    g.textAlign = 'center';
    const lab = Math.max(1, ...[1, 2, 5, 10, 20, 25, 50, 100].filter((q) => q * px >= 82).slice(0, 1), n < 4 ? 1 : 0),
      big = lab >= 10 ? lab / 5 : lab > 1 ? 1 : 1;
    for (let i = Math.max(0, Math.floor(v - w / 2 / px)); i <= Math.min(n, Math.ceil(v + w / 2 / px)); i++) {
      const x = w / 2 + (i - v) * px,
        m = i % lab == 0,
        f = 1 - Math.pow(Math.abs(x - w / 2) / (w / 2), 2) * 0.85;
      if (px < 7 && !m && i % 2) continue;
      g.globalAlpha = Math.max(0.05, f);
      g.fillStyle = '#f4f1ea';
      g.fillRect(x - (m ? 1 : 0.5), 6, m ? 2 : 1, m ? 24 : i % big ? 9 : 14);
      if (m) g.fillText(SET[k].u(+(a + i * s).toFixed(3)), x, 47);
    }
    g.globalAlpha = 1;
    const o = S.eng?.set[k];
    if (o != null && !same(k, D0(), S.eng.set)) {
      const x = clamp(w / 2 + ((o - a) / s - v) * px, 5, w - 5);
      g.fillStyle = '#f2a51d';
      g.globalAlpha = 0.8;
      g.fillRect(x - 1.5, 6, 3, 24);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#f2a51d';
    g.beginPath();
    g.moveTo(w / 2 - 7, 0);
    g.lineTo(w / 2 + 7, 0);
    g.lineTo(w / 2, 9);
    g.fill();
    g.fillRect(w / 2 - 1, 6, 2, 26);
  }
  {
    let id = null,
      x0 = 0,
      v0 = 0,
      mv = 0;
    const p = $('pan');
    p.addEventListener('pointerdown', (e) => {
      if (!e.target.matches('.dial')) return;
      id = e.pointerId;
      e.target.setPointerCapture(id);
      x0 = e.clientX;
      mv = 0;
      v0 = D0()[e.target.parentNode.dataset.k];
      Snd.init();
    });
    p.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || !e.target.matches('.dial')) return;
      const k = e.target.parentNode.dataset.k,
        [px, , , s] = dpx(k, e.target.clientWidth);
      mv = Math.max(mv, Math.abs(e.clientX - x0));
      if (mv > 4) setDraft(k, v0 - ((e.clientX - x0) / px) * s);
    });
    const up = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      if (mv <= 4 && e.type == 'pointerup' && e.target.matches('.dial')) {
        const k = e.target.parentNode.dataset.k,
          q = e.target.getBoundingClientRect(),
          [px, , , s] = dpx(k, q.width);
        setDraft(k, v0 + Math.round((e.clientX - q.left - q.width / 2) / px) * s);
      }
      save();
    };
    p.addEventListener('pointerup', up);
    p.addEventListener('pointercancel', up);
    p.addEventListener('keydown', (e) => {
      if (!e.target.matches('.dial')) return;
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
      if (d) {
        e.preventDefault();
        const k = e.target.parentNode.dataset.k;
        setDraft(k, D0()[k] + d * rg(S.ty, k)[2]);
      }
    });
  }
  /* dessins des boutons */
  const I = Object.fromEntries(
    Object.entries({
      depl: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
      home: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
      flux: 'M4 7h9M10 4l3 3-3 3M20 17h-9M14 14l-3 3 3 3',
      ter: 'M3 18l6-4 5 3 7-5M3 18v2h18v-8M8 14V7h5v9M10 7V4h1',
      depot: 'M3 20V8l9-4 9 4v12M6 20v-9h12v9M6 14h12M6 17h12',
      garage: 'M3 20V9l9-5 9 5v11M7 20v-8h10v8M7 16h10',
      usine: 'M3 20V11l6 4v-4l6 4V5h4l1 15zM7 17h1M12 17h1M16 17h1',
      route: 'M8 4 4 20M16 4l4 16M12 5v2M12 11v2M12 17v3',
      build: 'M4 20l8-8M10 6l8 8 2-2-3-3 1-3-4-3-5 2z',
      undo: 'M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H8',
      del: 'M9 19h11M5 14 14 5l5 5-9 9H8z',
      rot: 'M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5',
      pin: 'M5 4h14v11l-5 5H5zM14 20v-5h5',
      tools: 'M14 6a4 4 0 0 0-5 5l-5 5 3 3 5-5a4 4 0 0 0 5-5l-2 2-3-1-1-3z',
      types: 'M6 17a3 3 0 1 0 .1 0M18 17a3 3 0 1 0 .1 0M6 17l4-7h5l3 7M9 7h3',
      desk: 'M3 13h18M5 13v7M19 13v7M7 13V6h7v7',
      care: 'M12 4v4M12 16v4M4 12h4M16 12h4M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2',
    }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]),
  );
  const ic = (a, k, t, o = {}) => `<button data-a="${a}" class="ic ${o.on ? 'on' : ''}" ${o.off ? 'disabled' : ''}>${I[k]}<span>${t}</span></button>`;
  const chg = (T, k) => S.eng && partKeys(T, k).some((q) => !same(q, D0(), S.eng.set));
  const EPE = { crank: 'Rotor', carter: 'Moteur', cover: 'Onduleur', elec: 'Batterie' },
    epn = (T, k) =>
      T === VP && atI(k) >= 0
        ? Crea.zones(S.ty)[atI(k)]?.n || ''
        : T === EP && NEN[D0().en]?.[k]?.[1]
          ? NEN[D0().en][k][1]
          : T === EP && D0().en && EPE[k]
            ? k == 'elec' && D0().en == 2
              ? 'Bouteilles'
              : EPE[k]
            : T[k][0],
    strip = (T) =>
      `<div class="strip ${T === EP ? 'deux' : ''}">${Object.keys(T)
        .filter((k) => partOn(T, k))
        .map(
          (k) =>
            `<button data-a="part:${k}" aria-pressed="${k == psel}" class="${chg(T, k) ? 'ch' : ''}">${epn(T, k)}${T === EP ? `<i>${k == 'carter' ? (D0().en > 2 ? SET.en.u(D0().en) : D0().en ? SET.em.u(D0().em) : arcName(D0())) : ((q) => (q ? (absent(q, D0()) ? 'aucun' : SET[q].u(D0()[q])) : ''))(T[k][1].find((q) => MK.includes(q) && okKey(S.ty, q)) || partKeys(T, k)[0])}</i>` : ''}</button>`,
        )
        .join(
          '',
        )}</div>${vagR(S.ty) && psel == null ? `<p class="s c">${vagR(S.ty)} réglages de plus s'ouvrent après ${S.sat[S.ty] || 0 ? 'trois clients contents' : 'un client content'}. <button class="lien" data-a="vgall">Tout montrer</button></p>` : ''}`;
  let prsH = '';
  const parsK = (T) => {
      const ks = partKeys(T, psel).filter((k) => k != 'cf' && k != 'dt'),
        lk = (T[psel]?.[1] || []).filter((k) => !ks.includes(k) && whyNot(k));
      if (psel == 'carter' && !D0().en) ks.unshift('arc');
      return [ks, lk];
    },
    parsUI = (T) => {
      const [ks, lk] = parsK(T);
      return ks.length + lk.length > 1
        ? `<div class="pars">${ks.map((k) => (k == 'arc' ? `<button data-a="par:arc" aria-pressed="${par == 'arc'}">Type</button>` : `<button data-a="par:${k}" aria-pressed="${k == par}" class="${S.eng && !same(k, D0(), S.eng.set) ? 'ch' : ''}">${(k == 'be' && D0().en > 1 ? 'Taille' : SET[k].n).replace(/^.* : /, '').replace(/^./, (c) => c.toUpperCase())}</button>`)).join('')}${lk.map((k) => `<button class="plus" data-a="why:${k}">${SET[k].n.replace(/^.* : /, '').replace(/^./, (c) => c.toUpperCase())}</button>`).join('')}</div>`
        : '';
    };
  /* un turbo ou un moteur d'appoint pas encore monté : choisir un modèle l'installe, avec un petit réglage de départ */
  const APP = { kb: ['tu', 0.4], kr: ['tu', 0.4], hm: ['hy', 3] },
    absent = (k, d) => !!APP[k] && !(d[APP[k][0]] > 0),
    monte9 = (k, d) => (absent(k, d) ? { ...d, [APP[k][0]]: APP[k][1] } : d),
    APM = {};
  const tuner = (T) => {
    if (T === VP && ((psel == 'sculp' && !tec('scul')) || (psel == 'larg' && !tec('scla')))) {
      const k = psel == 'larg' ? 'scla' : 'scul';
      return (
        strip(T) + `<p class="s c">${Plus.TREE[k][6]}</p>` + btn('gores:' + k, 'Voir cette recherche', { c: 'wide' }) + `<div id="fab">${fab()}</div>`
      );
    }
    $('ttl').dataset.p = epn(T, psel);
    if (T === VP && atI(psel) >= 0) return strip(T) + atUI() + `<div id="fab">${fab()}</div>`;
    const [ks] = parsK(T);
    if (T === EP && psel == 'box' && !ks.length) return strip(T) + `<p class="c">${whyNot('n')}</p><div id="fab">${fab()}</div>`;
    if (!ks.includes(par)) par = ks[0];
    return (
      strip(T) +
      `<div id="prs">${(prsH = parsUI(T))}</div>` +
      (par == 'arc' ? arcUI() : Sim.PIE[par] ? desUI(par) : MK.includes(par) ? modUI(par) : CHD[par] ? choUI(par) : par ? slider(par) : '') +
      (T === VP && (psel == 'sculp' || psel == 'larg') ? `<div id="tai">${taiTxt()}</div>` + styUI() : '') +
      rayTx() +
      `<div id="fab">${fab()}</div>`
    );
  };
  const SG = { clients: 'cmd', achats: 'grow', carnet: 'rech', poste: 'mod', essai: 'sortir', salle: 'eq' },
    seg = (L) => `<div class="seg">${L.map(([k, t]) => `<button data-a="seg:${k}" aria-pressed="${SG[tab] == k}">${t}</button>`).join('')}</div>`,
    OPN = {},
    deck = (L) => {
      L = L.filter(Boolean);
      if (L.length < 2) return L.join('');
      const key = tab + (SG[tab] || ''),
        P1 = L.map((h) => {
          const m = /^<div class="fiche ?([^"]*)"><h3>([\s\S]*?)<\/h3>([\s\S]*)<\/div>$/.exec(h);
          return m && { c: m[1], t: m[2], b: m[3], id: m[2].replace(/<span[\s\S]*|<[^>]*>|[\d\s€,%]|&#\d+;/g, '').slice(0, 26) };
        }),
        n = {};
      for (const q of P1)
        if (q) {
          n[q.id] = (n[q.id] || 0) + 1;
          q.id += n[q.id];
        }
      const op = OPN[key] ?? P1.find((q) => q)?.id;
      return `<div class="ligs">${P1.map((q, i) => (q ? `<div class="fiche ${q.c} ${q.id == op ? 'on' : ''}"><button class="lg" data-a="lg:${q.id}" aria-expanded="${q.id == op}"><h3>${q.t}</h3></button>${q.id == op ? `<div class="lb">${q.b}</div>` : ''}</div>` : L[i])).join('')}</div>`;
    };
  const pinRow = () => {
    const L = wallPins();
    return L.length || S.eng
      ? `<div class="pins">${S.eng ? `<button class="pin add" data-a="pin">Coller un post-it de ${S.eng.id ? 'la V' + S.eng.id : 'ce moteur'}</button>` : ''}${L.map((p, i) => `<button class="pin c${i % 5}" data-a="psel:${p.id}" aria-pressed="${p.id == pinSel}"><b>${esc(p.n)}</b><span>${pinLines(p).filter(Boolean).map(esc).join('<br>')}</span></button>`).join('')}</div>`
      : '';
  };
  const pinCard = () => {
    const p = S.pins.find((q) => q.id == pinSel && q.ty == S.ty);
    return p
      ? `<div class="card"><div class="row"><input id="pname" type="text" maxlength="14" value="${esc(p.n)}" aria-label="Nom du moteur"></div><p class="s">${line(p)}</p><div class="row">${btn('puse:' + p.id, 'Reprendre ces réglages', { go: 1 })}${btn('pdel:' + p.id, 'Décoller')}</div></div>`
      : '';
  };
  const gT = (ty, set) => (latMax(Sim.prep(ty, Sim.full(ty, { ...set })), 1, 15) / 9.81) * 0.75,
    HDT = {
      velo: "Vif et léger, il se couche d'un rien.",
      mob: 'Facile, elle suit le doigt.',
      moto: 'Elle plonge vite et tient fort.',
      scoot: 'Petites roues : très vif, moins posé.',
      trip: "Deux roues devant, la caisse en l'air : il lève une roue dès qu'on se presse.",
      side: "Bancal : il lève la caisse d'un côté, et tourne bien de l'autre.",
      tond: 'Étroite, faite pour aller doucement.',
      quad: 'Très vif, mais haut et court : une roue se lève si tu forces.',
      bug: "Large et souple, il prend du roulis mais s'accroche.",
      auto: 'Saine et prévisible.',
      util: 'Haut et lourd, il penche avant de tourner.',
      trac: 'Énorme traction, aucune envie de tourner vite.',
      cam: 'Il faut anticiper : il répond avec un temps de retard.',
      bus: 'Le plus paresseux de tous, et il penche.',
      camp: 'Haut et mou : il salue dans chaque virage.',
      semi: 'La remorque suit avec un temps de retard, et coupe les virages. Prends large.',
      sup: 'Basse et large, collée à la route.',
      mono: 'Elle tourne avant que tu y penses.',
      crea: 'Tout dépend de ce que tu as dessiné.',
    };
  const tenTxt = () => {
    if (tab != 'vehicule' || !['pneus', 'susp', 'forme', 'caisse', 'ligne', 'ailes', 'aero'].includes(psel)) return '';
    if (ATL(S.ty)) return '';
    const a = gT(S.ty, {}),
      b = gT(S.ty, D0()),
      x = (v) => clamp((v / 1.35) * 100, 2, 100),
      k = Sim.prep(S.ty, Sim.full(S.ty, { ...D0() })),
      d = b - a;
    return `<div class="ten"><span>Tenue en virage</span><i><u style="width:${x(b)}%"></u><em style="left:${x(a)}%"></em></i><b>${num(b, 2)} g</b></div><p class="s c">${HDT[S.ty]} D'origine : ${num(a, 2)} g${Math.abs(d) < 0.006 ? '' : ', tes réglages : ' + (d > 0 ? '+' : '−') + num(Math.abs(d), 2)}.${k.tp ? ` À la limite, une roue se déleste et il élargit.` : ''}</p>`;
  };
  /* la boîte d'un coup d'œil : la plage de vitesse de chaque rapport, du couple au régime maxi */
  const boiTxt = () => {
    if (!['box', 'sprocket'].includes(psel) || tab == 'vehicule') return '';
    const d = Sim.full(S.ty, { ...D0() });
    if (d.en || d.n < 2) return '';
    const R = Sim.prep(S.ty, d).R,
      o = S.eng?.ty == S.ty && !S.eng.set.en ? S.eng.set : null,
      V = (q) => Array.from({ length: q.n }, (_, i) => (q.r / 9.549 / Sim.ratio(q, i, S.ty)) * R * 3.6),
      a = V(d),
      b = o ? V(o) : a,
      mx = Math.max(a.at(-1), b.at(-1)) * 1.02;
    return `<div class="boi">${a
      .map((v, i) => {
        const x0 = i ? a[i - 1] * 0.8 : 0;
        return `<div><span>${i + 1}</span><i><u style="left:${(x0 / mx) * 100}%;width:${((v - x0) / mx) * 100}%"></u>${b[i] ? `<em style="left:${(b[i] / mx) * 100}%"></em>` : ''}</i><b>${v < 10 ? num(v, 1) : Math.round(v)}</b></div>`;
      })
      .join('')}</div><p class="s c">Vitesse à ${num(d.r, 0)} tr/min dans chaque rapport, en km/h. Le vent et la côte peuvent t'arrêter avant.</p>`;
  };
  const kgV = (ty, d) => Math.round(Sim.prep(ty, Sim.full(ty, { ...d }), 0).m0),
    kgN = (v) => v.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0') + '\u00a0kg';
  const poiTxt = () => {
    if ((tab != 'atelier' && tab != 'vehicule') || sub != 'regler') return '';
    if (ATL(S.ty)) return tab == 'vehicule' ? pesTx() : '';
    const a = kgV(S.ty, D0()),
      b = S.eng?.ty == S.ty ? kgV(S.ty, S.eng.set) : a,
      d = a - b,
      m9 = kgV(S.ty, {});
    return `<p class="s c">Poids avec le pilote : <b>${kgN(a)}</b>${d ? `, <b class="${d < 0 ? 'ok' : 'bad'}">${d > 0 ? '+' : '−'}${kgN(Math.abs(d))}</b> par rapport à maintenant` : a - m9 ? `, ${kgN(Math.abs(a - m9))} de ${a > m9 ? 'plus' : 'moins'} que le modèle de base` : ''}.</p>`;
  };
  const fab = () => boiTxt() + tenTxt() + cxTxt() + poiTxt() + fab0() /* ce que la forme sculptée change, face à la même machine non sculptée */,
    taiTxt = () => {
      if (tab != 'vehicule' || (psel != 'sculp' && psel != 'larg')) return '';
      const d = { ...D0() },
        n = { ...d };
      for (const k in n) if (XK.test(k)) n[k] = 5;
      const a = Sim.prep(S.ty, Sim.full(S.ty, n)),
        b = Sim.prep(S.ty, Sim.full(S.ty, d)),
        p = Math.round(Sim.aise(S.ty, d) * 100),
        L = [
          ['Vent', b.cx / a.cx, -1],
          ['Virage', b.lt / a.lt, 1],
          ['Fraîcheur', b.hf / a.hf, 1],
          ['Solidité', a.sw / b.sw, 1],
        ].map(([t, q, g]) => {
          const v = Math.round((q - 1) * 100);
          return `<span${v * g < 0 ? ' class="moins"' : v ? ' class="plus9"' : ''}>${t}<b>${v ? (v > 0 ? '+' : '−') + Math.abs(v) + ' %' : '='}</b></span>`;
        });
      return `<div class="tai">${L.join('')}<span${p < 0 ? ' class="moins"' : p ? ' class="plus9"' : ''}>Vente<b>${p ? (p > 0 ? '+' : '−') + Math.abs(p) : '='}</b></span></div>`;
    },
    cxTxt = () =>
      psel == 'forme' && tab == 'vehicule' && tec('souf') && Sim.TYPES[S.ty].def.p
        ? `<p class="s c">Soufflerie : Cx ${num(Sim.body(Sim.full(S.ty, D0())).Cd, 3)}. Plus il est petit, plus elle file.</p>`
        : '',
    fab0 = () => {
      const ch = changed(),
        c = cost();
      if (!ch.length)
        return (
          (S.eng && !S.frame?.rep?.goal ? mesUI() : '') +
          `<p class="d c">${S.eng.id ? 'V' + S.eng.id : 'Ce moteur,'} tel quel. Change une pièce pour en fabriquer une nouvelle.</p>`
        );
      return `${S.eng ? `<div id="soif" class="soif">${soiTx()}</div>` : ''}<div class="make">${S.eng ? `<button data-a="undo" aria-label="Revenir à la V${S.eng.id}">${I.undo}</button>` : ''}${btn('build', `Fabriquer la V${S.n + 1}<i>${eur(c)}</i>`, { go: 1, off: S.money < c })}</div>${S.money < c ? '<p class="bad s c">Pas assez d\'argent. Vends un véhicule, ou change moins de choses.</p>' + (!S.eng && S.money < 90 ? btn('frame0', 'Vélo de la déchetterie, gratuit, moteur usé') : '') : ''}`;
    };
  const types = () =>
    `${S.frame && !busy() && !S.eng?.todo.length ? btn('neuf', S.frame.rep ? 'Ranger ce véhicule de client' : 'Ranger ' + esc(vname({ frame: S.frame, eng: S.eng })) + ' et en commencer ' + (FEM.includes(S.ty) ? 'une' : 'un') + ' autre', { c: 'wide' }) : ''}<div class="tiles">${mineT()
      .map(
        (t) =>
          `<button data-a="ty:${t}" aria-pressed="${t == S.ty}"><img src="${vShot(t, S.draft[t], t == S.ty && S.frame ? S.frame.col : COLS[TY.indexOf(t) % COLS.length])}" alt=""><b>${TN[t]}</b><span>${ATL(t) ? 'à toi de la dessiner' : `${kgN(kgV(t, {}))}, virage ${num(gT(t, {}), 2)} g`}</span></button>`,
      )
      .join('')}</div>`;
  const machCard = (k, t) =>
    `<p>${t}</p><div class="card"><h3>Précision<span>${Math.round(S.mach[k] * 100)} %</span></h3><p>Chaque fabrication use un peu la machine, et les cotes s'éloignent de ce que tu demandes.</p>${S.mach[k] < 0.97 ? btn('tune:' + k, 'Entretenir, ' + eur(tuneC(k)), { go: 1, off: S.money < tuneC(k) }) : ''}</div>`;
  let tsel = null,
    tbr = null;
  const treeUI = () => {
    rdTick();
    const plein = S.rch.length >= rPl(),
      T = Plus.TREE,
      sel1 = tsel && T[tsel] ? tsel : S.rch[0]?.id || Object.keys(T).find((k) => rOk(k)) || null,
      q = sel1 && T[sel1],
      st = (k) => (S.tech[k] || S.libre ? 'done' : rEn(k) ? 'run' : rOk(k) ? (S.sv >= T[k][2] ? 'can' : 'open') : 'lock');
    return `<div class="sv"><b>${num(S.sv, S.sv % 1 ? 1 : 0)}</b> ${S.libre ? 'de savoir' : `sur ${num(SVM / 1000, 0)}\u00a0000`}${S.libre ? '' : `<span>${S.rch.length} recherche${S.rch.length > 1 ? 's' : ''} sur ${rPl()}</span>`}</div>${S.rch.map((q) => `<button class="rdl" data-a="tsel:${q.id}"><span>${T[q.id][1]}</span><b class="rdt" data-rd="${q.id}">${chr9(q.end - S.t)}</b><i class="pb"><i class="rdb" data-rd="${q.id}" style="width:${100 - ((q.end - S.t) / q.dur) * 100}%"></i></i></button>`).join('')}${S.sv >= SVM && !S.libre ? '<p class="s bad">Carnet plein : ce que tu apprends maintenant est perdu.</p>' : ''}${(() => {
      const b0 = tbr || (sel1 ? T[sel1][0] : 'arc'),
        f0 = Plus.FB[b0],
        prete = (b) => Object.keys(T).some((k) => T[k][0] == b && st(k) == 'can'),
        fait = (b) => {
          const L = Object.keys(T).filter((k) => T[k][0] == b);
          return L.filter((k) => S.tech[k]).length + '/' + L.length;
        };
      const L = Object.keys(T).filter((k) => T[k][0] == b0),
        D = (k) => 1 + Math.max(0, ...T[k][4].filter((p) => T[p][0] == b0 && T[p][5] == T[k][5]).map(D)),
        E9 = ['', 'Dès le début', 'Mobylettes', 'Motos', 'Autos'];
      return `<div class="pars fam">${Object.entries(Plus.FAM)
        .map(
          ([f, q]) =>
            `<button data-a="tbr:${q[1].find(prete) || q[1][0]}" aria-pressed="${f == f0}" class="${q[1].some(prete) ? 'ch' : ''}">${q[0]}</button>`,
        )
        .join(
          '',
        )}</div><div class="pars sbr">${Plus.FAM[f0][1].map((b) => `<button data-a="tbr:${b}" aria-pressed="${b == b0}" class="${prete(b) ? 'ch' : ''}">${Plus.BR[b]}${S.libre ? '' : `<i>${fait(b)}</i>`}</button>`).join('')}</div><div class="tree" data-b="${b0}"><div class="br">${[
        1, 2, 3, 4,
      ]
        .map((e) => {
          const M = L.filter((k) => T[k][5] == e);
          return M.length
            ? `<div class="etg"><small>${b0 == 'usi' ? "Avec l'usine" : E9[e]}</small><div class="etl">${[1, 2, 3, 4, 5]
                .map((d) => {
                  const N = M.filter((k) => D(k) == d).sort((a, b) => T[a][2] - T[b][2]);
                  return N.length
                    ? `<div class="rk">${N.map((k) => `<button data-a="tsel:${k}" ${rEn(k) ? `data-rd="${k}"` : ''} class="${st(k)}" aria-pressed="${k == sel1}">${Plus.vuT(k, S) ? T[k][1] : '? ? ?'}${st(k) == 'done' ? '' : `<i>${T[k][2]}</i>`}</button>`).join('')}</div>`
                    : '';
                })
                .join('')}</div></div>`
            : '';
        })
        .join('')}</div></div>`;
    })()}${
      q && !Plus.vuT(sel1, S)
        ? `<div class="fiche solo"><h3>Une piste<span>inconnu</span></h3><p>${q[7][0]}</p></div>`
        : q
          ? `<div class="fiche solo"><h3>${q[1]}<span>${S.tech[sel1] ? 'acquis' : q[2] + ' de savoir'}</span></h3><p>${q[6]}</p>${
              S.tech[sel1] || S.libre
                ? ''
                : rEn(sel1)
                  ? `<p class="s">En cours de mise au point, encore <b class="rdt" data-rd="${sel1}">${chr9(rEn(sel1).end - S.t)}</b></p>`
                  : rOk(sel1)
                    ? btn(
                        'res:' + sel1,
                        plein
                          ? rPl() > 1
                            ? 'Toutes les places sont prises'
                            : 'Une recherche est déjà en cours'
                          : S.sv < q[2]
                            ? 'Il manque ' + num(q[2] - S.sv, 0) + ' de savoir'
                            : `Mettre au point<i>${chr9(rTime(sel1))}</i>`,
                        { go: 1, off: plein || S.sv < q[2] },
                      )
                    : `<p class="s"><b>${
                        S.stage < q[5]
                          ? "Il faut d'abord " + STAGE[q[5]][0].toLowerCase() + '.'
                          : 'Après : ' +
                            q[4]
                              .filter((k) => !S.tech[k])
                              .map((k) => T[k][1].toLowerCase())
                              .join(', ') +
                            '.'
                      }</b></p>`
            }</div>`
          : ''
    }`;
  };
  const defUI = () => {
    const t = track(),
      L = DEF.filter((d) => !S.def[d[0]]),
      n = DEF.length - L.length;
    return (
      `<p class="c">${n} défis réussis sur ${DEF.length}. Choisis celui que tu veux suivre, dans l'ordre que tu veux.</p>` +
      deck(
        L.slice(0, 16).map((d) => {
          const [a, b] = d[3]();
          return `<div class="fiche"><h3>${d[1]}${d[2] ? `<span>+${d[2]}</span>` : ''}</h3><div class="pb"><div style="width:${Math.min(100, (a / b) * 100)}%"></div></div><p class="s">${a.toLocaleString('fr-FR')} sur ${b.toLocaleString('fr-FR')}</p>${btn('trk:' + d[0], t?.[0] == d[0] ? 'Suivi' : 'Suivre celui-ci', { go: t?.[0] == d[0] })}</div>`;
        }),
      )
    );
  };
  const landUI = () =>
    deck(
      Object.keys(Plus.BIZ)
        .sort((a, b) => !!S.biz[a] - !!S.biz[b] || !!S.vis[b] - !!S.vis[a] || Plus.BIZ[a][1] - Plus.BIZ[b][1])
        .map((k) => {
          const q = Plus.BIZ[k];
          return `<div class="fiche ${S.biz[k] ? 'done' : ''}"><h3>${q[0]}<span>${S.biz[k] ? 'à toi' : eur(q[1])}</span></h3><p>${q[2]}</p>${S.biz[k] ? '' : S.vis[k] ? btn('biz:' + k, 'Acheter', { go: S.money >= q[1], off: S.money < q[1] }) : '<p class="s"><b>Va d\'abord le voir en te baladant dans la vallée.</b></p>'}</div>`;
        }),
    );
  const WXN = { sec: 'route sèche', pluie: 'pluie', nuit: 'nuit', neige: 'neige' };
  const champUI = () => {
    const c = chS(S.ty),
      v = evt(),
      R1 = [['Toi', c.pts[0]], ...Plus.RN[S.ty].map((n, i) => [n, c.pts[i + 1]])].sort((a, b) => b[1] - a[1]),
      ok = ready(),
      lg = ok && Plus.legal(v, S.eng.set);
    return `<div class="fiche solo"><h3>${TN[S.ty]}, division ${Plus.DIV[c.div]}<span>saison ${c.sais}</span></h3><p><b>Manche ${c.ev + 1} sur 5.</b> ${TRN[v.tr][0]}, ${v.laps > 1 ? v.laps + ' tours' : 'un tour'}, ${WXN[v.wx]}${v.rule ? ', ' + Plus.RULE[v.rule](v) : ''}.</p>${ok && !lg ? `<p class="bad">${v.rule == 'cc' ? `Ton moteur fait ${Math.round(S.eng.set.cc)} cm³, le règlement en accepte ${v.cc} au plus.` : v.rule == 'tu' ? 'Ton moteur a un turbo, interdit pour cette manche.' : "Ton moteur est refroidi par eau, seul l'air est accepté pour cette manche."}</p>${btn('regl:' + v.rule, v.rule == 'cc' ? 'Changer la cylindrée' : v.rule == 'tu' ? 'Retirer le turbo' : 'Passer au refroidissement par air', { c: 'wide' })}` : ''}<ol class="cls">${R1.map(([n, p]) => `<li class="${n == 'Toi' ? 'moi' : ''}"><span>${n}</span><b>${p}</b></li>`).join('')}</ol>${btn('champ', !ok ? 'Aucun véhicule prêt' : lg ? 'Prendre le départ' : "Ton véhicule n'est pas au règlement", { go: 1, off: !lg })}</div>`;
  };
  /* direction en conduite libre : course du doigt en pixels, courbe, vitesse de réponse, rotation maxi */
  const DIR9 = [
    [105, 1.5, 3.4, 0.9],
    [85, 1.2, 5, 1.2],
    [62, 1, 7.5, 1.7],
  ];
  const GQN = [
      ['-1', 'Auto'],
      ['3', 'Belle'],
      ['2', 'Moyenne'],
      ['0', 'Légère'],
    ],
    gfxUI = () =>
      `<p>Images par seconde</p><div class="seg">${[
        [30, '30, régulier'],
        [60, "60, si l'appareil suit"],
      ]
        .map(([k, t]) => `<button data-a="fps:${k}" aria-pressed="${(S.fps || 30) == k}">${t}</button>`)
        .join(
          '',
        )}</div><p>Direction dans la vallée</p><div class="seg">${['Douce', 'Normale', 'Vive'].map((t, i) => `<button data-a="dirv:${i}" aria-pressed="${(S.dir ?? 1) == i}">${t}</button>`).join('')}</div><p>Qualité de l'image</p><div class="seg">${GQN.map(([k, t]) => `<button data-a="gfx:${k}" aria-pressed="${S.gfx == k}">${t}</button>`).join('')}</div>${btn('met', S.met ? 'Cacher les mesures' : 'Afficher les mesures (images par seconde)', { c: 'wide' })}`;
  const SCR = {
    mec() {
      return mecUI();
    },
    ''() {
      const g = goalAt();
      return (
        (visiting() ? `<div class="vis">${spot == 'vter' ? terCard() : remCard()}</div>` : '') +
        (spot == 'usine'
          ? `<div class="two ${S.facs.length > 1 ? 'qua' : 'tri'}">${ic('go:usine', 'build', 'Construire', { on: g == 'usine' })}${ic('go:poste', 'desk', 'Pupitre', { on: g == 'poste' })}${ic('flux', 'flux', 'Flux', { on: FLX })}${S.facs.length > 1 ? ic('go:toutes', 'usine', 'Toutes', { on: g == 'toutes' }) : ''}</div>`
          : spot == 'terrain'
            ? `<div class="two ${siteL().length > 1 ? '' : 'one'}">${ic('go:bat', 'build', 'Construire', { on: 1 })}${siteL().length > 1 ? ic('sites', 'ter', 'Autre terrain') : ''}</div>`
            : '') +
        (spot == 'remise' || spot == 'garage'
          ? `<div class="two">${ic('go:amen', 'build', 'Aménager', { on: spot == 'remise' && !S.rem.e.length })}${ic('goSell', 'types', spot == 'remise' ? 'Vendre' : `Véhicules${S.park.length ? ' (' + S.park.length + ')' : ''}`)}</div>`
          : '') +
        `<nav class="dock">${ic('go:garage', 'garage', spot == 'buro' ? 'Retour' : 'Garage', { on: spot == 'garage' })}${ic('go:rem', 'depot', 'Entrepôt', { on: spot == 'remise' || spot == 'vrem' })}${ic('go:hall', 'usine', S.fac ? 'Usine' : 'Usine', { on: spot == 'usine', off: !S.fac })}${ic('go:terrain', 'ter', 'Terrain', { on: spot == 'terrain' || spot == 'vter' })}${ic('go:essai', 'route', 'Route', {})}</nav>`
      );
    },
    atelier() {
      const e = S.eng;
      if (sub == 'types') return types();
      if (!S.frame)
        return `<h2>Il te faut un ${S.ty == 'velo' ? 'vélo' : 'châssis'}</h2><p>Tes réglages et tes post-it sont gardés.</p><div class="row">${btn('frame', (S.ty == 'velo' ? "Vélo d'occasion" : 'Châssis nu de ' + TN[S.ty].toLowerCase()) + `<i>${eur(frC(S.ty))}</i>`, { go: 1, off: S.money < frC(S.ty) })}${S.money < 90 ? btn('frame0', 'Vélo de la déchetterie, gratuit, moteur usé') : ''}</div>${((L) => (L.length ? `<h4 class="alb">Ou reprendre</h4><div class="tiles">${L.map((p) => `<button data-a="unpark:${pid(p)}"><img src="${pix9(p)}" alt=""><b>${esc(vname(p))}</b><span>${p.frame.pv ? 'collection' : p.frame.rep ? 'client' : km(p.frame.km)}</span></button>`).join('')}</div>` : ''))(S.park.filter((p) => p.frame.ty == S.ty && !p.out && !p.fs))}`;
      if (busy()) return `<p>${busy()}</p>${wait()}`;
      if (e?.todo.length)
        return `<p class="c">Touche les pièces qui flottent, dans l'ordre que tu veux.</p><div class="pb"><div style="width:${100 - (e.todo.length / ORDER.length) * 100}%"></div></div><div class="strip">${e.todo.map((k) => btn('mount:' + k, 'Poser ' + pnm(k))).join('')}</div>`;
      if (sub == 'pins') return pinRow() + (pinCard() || '<p class="d c">Touche un post-it pour le renommer ou reprendre ses réglages.</p>');
      if (e && sub == 'demonter') {
        if (!e.op && S.frame?.occ) {
          const n = Sim.tt({ velo: 2, mob: 4, moto: 8, auto: 15 }, S.ty, '1');
          know(n);
          setTimeout(() => say('Tu regardes comment les autres ont fait : ' + n + ' de savoir.', 1), 60);
        }
        e.op = 1;
        DP = dpe(e.set.en);
        const L = { ...DP, _t: 't', _s: 's' },
          nm = (q) => (q == 'h' && S.ty != 'velo' ? 'Transmission' : PIN(q, e.set.en)),
          q = L[psel];
        return (
          repBar() +
          `<div class="strip">${Object.keys(L)
            .map((k) => `<button data-a="part:${k}" aria-pressed="${k == psel}" class="w${wl(e.w[L[k]])}">${nm(L[k])}</button>`)
            .join('')}</div>` +
          (q
            ? `<div class="fiche"><h3>${nm(q)}<span class="${lvl(e.w[q])[1]}">${lvl(e.w[q])[0]}</span></h3><p>${read(q)}</p>${e.w[q] > 0.15 ? (S.money >= pcost(q) ? btn('swap:' + q, `Remplacer<i>${eur(pcost(q))}</i>`, { go: 1 }) : e.w[q] > 0.5 ? btn('swap:' + q, 'Pièce de récupération, gratuite, à moitié usée') : '') : ''}</div>`
            : `<p class="c">${e.id ? 'V' + e.id : 'Moteur'} sorti du véhicule et ouvert sur l'établi, ${km(e.km)}. Touche une pièce pour lire ses traces.</p>`)
        );
      }
      return repBar() + (psel && partOn(EP, psel) ? tuner(EP) : strip(EP) + `<div id="fab">${fab()}</div>`);
    },
    vehicule() {
      if (sub == 'types') return types();
      if (!S.frame) return `<p>Aucun véhicule ici.</p>${btn('go:atelier', "Aller à l'établi", { go: 1 })}`;
      if (busy()) return `<p>${busy()}</p>${wait()}`;
      if (psel == 'peint') {
        const fin9 = okKey(S.ty, 'fi') ? '<h4 class="alb">Finition</h4>' + modUI('fi') : '';
        const f = S.frame,
          sw = (a, v) =>
            `<div class="cols">${[...COLS, ...COLX].map((c, i) => `<button data-a="${a}:${i}" aria-label="Couleur ${i + 1}" aria-pressed="${v == c}" style="background:#${c.toString(16).padStart(6, '0')}"></button>`).join('')}</div>`,
          mix1 = (a, v) =>
            `<input class="hue" type="range" min="0" max="359" data-h="${a}" aria-label="Teinte au choix" value="${Math.round(new THREE.Color(v).getHSL({}).h * 359)}">`;
        const LV = tec('liv'),
          hx = (c) => '#' + c.toString(16).padStart(6, '0'),
          seg9 = PTAB == 'c2' && !(LV && f.lv) ? 'col' : PTAB || 'col';
        return (
          strip(VP) +
          `<div class="pars">${[['col', 'Couleur'], ...(LV ? [['lv', 'Motif'], ...(f.lv ? [['c2', 'Seconde couleur']] : [])] : []), ...(fin9 ? [['fi', 'Finition']] : [])].map(([k, n]) => `<button data-a="ptab:${k}" aria-pressed="${seg9 == k}">${n}</button>`).join('')}</div>` +
          (seg9 == 'lv'
            ? `<div class="tiles mod">${Plus.LIV.map((n, i) => `<button data-a="liv:${i}" aria-pressed="${(f.lv || 0) == i}"><img src="${lShot(S.ty, Sim.norme(Sim.full(S.ty, { ...D0() })), f, i)}" alt=""><b>${n}</b></button>`).join('')}</div>${f.lv == 5 ? `<div class="stp9"><button data-a="nr9:-1" aria-label="Numéro précédent">−</button><b>${f.no ?? 23}</b><button data-a="nr9:1" aria-label="Numéro suivant">+</button></div>` : ''}<h4 class="alb">Accords</h4><div class="duos">${DUO.map(([a, b, n], i) => `<button data-a="duo:${i}" aria-pressed="${f.col == a && f.c2 == b}" aria-label="${n}" style="background:linear-gradient(115deg,${hx(a)} 50%,${hx(b)} 50%)"></button>`).join('')}</div>`
            : seg9 == 'c2'
              ? sw('c2', f.c2 ?? 0xe8e2d2) + mix1('c2', f.c2 ?? 0xe8e2d2) + btn('inv9', 'Échanger les deux couleurs', { c: 'wide' })
              : seg9 == 'fi'
                ? modUI('fi')
                : sw('col', f.col) + mix1('col', f.col))
        );
      }
      return psel && partOn(VP, psel) ? tuner(VP) : strip(VP) + `<div id="fab">${fab()}</div>`;
    },
    labo() {
      const e = S.eng,
        b = ver();
      if (!e || e.todo.length) return '<p>Il faut un moteur monté pour faire une analyse.</p>';
      const vo = S.own.banc ? `<div class="row mini">${btn('bvoir', S.bf ? "Voir l'intérieur du moteur" : 'Remettre les carters')}</div>` : '';
      if (busy() && prD()) return `<p>${prD().nm}</p><p id="bval" class="bval"></p><div id="bcv"></div>${wait()}`;
      if (busy())
        return `<p>${busy()}</p>${bancOn() ? '<p id="bval" class="bval"></p>' : ''}${bancOn() ? '<div id="bcv"></div>' : ''}${S.lab?.k == 'endur' ? '' : wait()}${bancOn() ? vo : ''}`;
      const LM = labMat();
      return (
        (PRV ? LM : '') +
        enduUI(e) +
        `<p>${e.id ? 'V' + e.id : 'Moteur reçu'}. Une analyse prend du temps de jeu, et immobilise le moteur.${tec('diag') && !e.end9 ? (S.own.endur ? " La valise est branchée sur le banc d'endurance." : " La valise se branche sur le banc d'endurance, à acheter au catalogue.") : ''}</p><div class="row lab">${Object.keys(
          LABS,
        )
          .filter((k) => k != 'metal')
          .filter((k) => k == 'mes' || ((k == 'compo' ? S.own.metal && (D0().mf == 2 || D0().mc == 2) : S.own[k]) && (k != 'souff' || Sim.car(S.ty))))
          .map((k) =>
            btn('lab:' + k, `${LABS[k][0]}${k == 'compo' ? ' à ' + Math.round(compR()) + ' %' : ''}, ${eur(LABS[k][1] * CM[S.ty])}`, {
              off: S.money < LABS[k][1] * CM[S.ty] || Sim.broken(e.w),
            }),
          )
          .join(
            '',
          )}</div>${PRV ? '' : LM}${vo}${b?.curve ? curve(b) : ''}${b?.notes.length ? `<p class="s">${b.notes.slice(-5).map(esc).join('<br>')}</p>` : ''}`
      );
    },
    tour() {
      return machCard('tour', "Vilebrequins, pistons et boîtes sortent d'ici, un tiers moins cher.");
    },
    four() {
      return machCard('four', 'Blocs, culasses et ailettes sont coulés ici, un tiers moins cher.');
    },
    essai() {
      return (
        seg([
          ['sortir', 'Sortir'],
          ...(hasB('cir') ? [['cir', 'Circuit']] : []),
          ['champ', 'Course'],
          ['chro', 'Chronos'],
          ['ecu', 'Écurie'],
          ['val', 'Terrains'],
        ]) +
        (SG.essai == 'cir' && hasB('cir')
          ? (S.crm ? `<p class="c"><b>${S.crm}</b></p>` : '') + anaUI9() + deck([cirRoul(), ...cirUI()])
          : SG.essai == 'chro'
            ? anaUI9() + chrUI()
            : SG.essai == 'ecu'
              ? ecuUI()
              : SG.essai == 'champ'
                ? anaUI9() + champUI() + deck(spoUI()) + avecUI()
                : SG.essai == 'val'
                  ? landUI()
                  : SCR.sortir())
      );
    },
    sortir() {
      const e = S.eng,
        l = S.last,
        bd = e && Sim.broken(e.w);
      if (!e || e.todo.length || !S.frame)
        return (
          avecUI() +
          deck([
            `<div class="fiche"><h3>Rien à essayer</h3><p>Fabrique et monte d'abord un moteur.</p>${btn('go:atelier', "Aller à l'établi", { go: 1 })}</div>`,
          ])
        );
      if (busy()) return `<p>${busy()}</p>${wait()}`;
      const rc = courseP(S.ty),
        nw = S.wins[S.ty] || 0;
      return (
        anaUI9() +
        (bd ? `<p class="bad c">En panne : ${CAS({ broken: bd, en: S.eng.set.en })}. Démonte pour remplacer la pièce.</p>` : '') +
        deck([
          `<div class="fiche"><h3>Route de campagne<span>gratuite</span></h3><p>${l && l.id == e.id ? `Dernier essai : ${Math.round(l.vmax)} km/h maxi${l.hill ? ', ' + Math.round(l.hill) + ' au plus dur de la côte' : ''}${l.c ? ', ' + l.c : ''}.${l.mv ? ` ${kgT(l.mv.kg)}, ${l.mv.db} dB, confort ${num(l.mv.cf, 1)} sur 10.` : ''}` : "Un tour avec du plat, des virages et la côte. Pour découvrir ce qu'elle vaut."}</p>${btn('ride', 'Prendre la route', { go: 1 })}</div>`,
          piUI(),
          `<div class="fiche"><h3>La vallée<span>${S.st.liv || 0} livraisons</span></h3><p>Conduite libre, huit lieux, et tes modèles vendus dans la circulation.</p>${btn('roam', 'Se balader', { go: 1, off: bd })}</div>`,
          ...jobs().map(
            (j, i) =>
              `<div class="fiche bon"><h3>${j.n.charAt(0).toUpperCase() + j.n.slice(1)}<span>${eur(j.pay)}</span></h3><p>${j.m == 'pas' ? 'Un passager. Sans secousses ni virages serrés.' : j.m == 'urg' ? j.kg + ' kg, en ' + j.lim + ' secondes une fois chargé.' : j.kg + ' kg.'} ${place1(j.a).n} → ${place1(j.b).n.toLowerCase()}.</p>${btn('job:' + i, j.m == 'pas' ? 'Conduire' : j.m == 'urg' ? 'Foncer' : 'Livrer', { off: bd })}</div>`,
          ),
          `<div class="fiche"><h3>Course<span>${eur(rc[1])}</span></h3><div class="pars z trk">${TRK(S.ty)
            .map(
              ([k, n]) =>
                `<button data-a="trc:${k}" aria-pressed="${rc[3] == k}" ${nw < n && !S.libre ? 'disabled' : ''}>${TRN[k][0]}${nw < n && !S.libre ? `<i>${n} victoire${n > 1 ? 's' : ''}</i>` : ''}</button>`,
            )
            .join(
              '',
            )}</div><p>${TRN[rc[3]][1]} ${num(Roads.trace(rc[3]).L / 1000, 1)} km.</p><p class="s">La longueur</p><div class="pars z">${FOR9.map((q, i) => `<button data-a="rf:${i}" aria-pressed="${i == forN()}">${q[0]}<i>${tours9(S.ty, rc[3], i)} t.</i></button>`).join('')}</div><p class="s">${['Trop court pour user quoi que ce soit. À fond du début à la fin.', "Les pneus s'usent, sans arrêt au stand. Ménage-les pour la fin.", "Ni les pneus ni le réservoir ne tiennent jusqu'au bout : il faut passer au stand, au bon moment. Un gros réservoir ou des pneus durs peuvent t'éviter un arrêt."][forN()]}</p><p>Trois écuries, chacune avec sa machine. Elles progressent à chacune de tes victoires, et la prime aussi. Deuxième place : ${eur(rc[2])}.${S.wins[S.ty] ? ' Gagnée ' + S.wins[S.ty] + ' fois.' : ''}</p>${qlOk(rc[3]) ? `<p class="ok"><b>Qualifié ${S.qf.p == 1 ? 'premier, tu pars en pole' : S.qf.p + 'e'}, en ${secs1(S.qf.t)}.</b></p>` : '<p class="s">Sans qualifications, tu pars dernier.</p>'}${btn('qualif', qlOk(rc[3]) ? 'Refaire un tour de qualification' : 'Qualifications, un tour', { c: 'wide', off: bd })}${btn('race', `S'inscrire<i>${eur(rc[0])}</i>`, { off: S.money < rc[0] || bd })}</div>`,
          `<div class="fiche"><h3>Prêter au voisin<span>${LKM[S.ty]} km</span></h3><p>Il roule une minute de jeu et l'use pour toi. Ensuite, démonte et lis les pièces.</p>${btn('lend', `Prêter<i>${eur(lfee())}</i>`, { off: S.money < lfee() || bd })}</div>`,
          S.frame.rep
            ? `<div class="fiche"><h3>Machine d'un client</h3><p>Range-la si tu veux travailler sur autre chose.</p>${btn('park', 'Ranger')}</div>`
            : `<div class="fiche"><h3>Faire de la place</h3><p>Range ce véhicule, garde-le dans ta collection, ou cède-le tel quel au marchand.</p>${btn('pvm', 'Garder dans ma collection')}<div class="row">${btn('park', 'Ranger')}${btn('flog:-1', `Vendre<i>${prixV({ frame: S.frame, eng: S.eng }, worth)}</i>`)}</div></div>`,
        ]) +
        avecUI()
      );
    },
    amen: amenUI,
    place: placeUI,
    bat: batUI,
    lot: lotUI,
    salle: salleUI,
    clients() {
      return (
        seg([
          ['cmd', 'Commandes'],
          ['rep', 'Réparer'],
          ['achat', 'Acheter'],
          ['vente', 'Vendre'],
        ]) + (SG.clients == 'cmd' ? SCR.cmd() : dealUI[SG.clients]())
      );
    },
    cmd() {
      const rd = ready(),
        B = S.board.filter((k) => CL(k)).sort((a, b) => (CL(b).ty == S.ty) - (CL(a).ty == S.ty)),
        sold = S.sold.map((s, i) => [
          s.sav ? 0 : 1,
          `<div class="fiche"><h3>${CL(s.k)?.n.split(',')[0]}<span>V${s.id}</span></h3><p>${s.m1 || 'Vient de partir avec.'}</p>${s.m2 ? `<p class="${s.broken ? 'bad' : 'ok'}">${s.m2}</p>` : `<p class="d s">Il roule. Des nouvelles bientôt.</p>`}${s.sav ? `<div class="row">${btn('sav1:' + i, `Réparer<i>${eur(savc(s))}</i>`, { go: 1 })}${btn('sav0:' + i, 'Refuser')}</div>` : ''}</div>`,
        ]);
      return (
        deck([
          ...sold.filter((q) => !q[0]).map((q) => q[1]),
          ...B.map((k) => {
            const c = CL(k),
              no9 = rd && c.ty == S.ty && nrNo(c, S.eng.set),
              ok = rd && c.ty == S.ty && !no9;
            const pk9 =
              !ok && !busy()
                ? S.park.find(
                    (p) =>
                      p.frame.ty == c.ty &&
                      p.eng &&
                      !p.eng.todo.length &&
                      !p.frame.rep &&
                      !p.frame.pv &&
                      !p.out &&
                      !p.fs &&
                      !Sim.broken(p.eng.w) &&
                      !nrNo(c, p.eng.set),
                  )
                : null;
            return `<div class="fiche bon"><h3>${c.n}<span>${c.nr ? nrB(c.nr.k, '', 'ico') : ''}${eur(c.pay)}</span></h3>${c.pr ? `<p class="prf"><b>${Plus.PRO[c.pr].n}</b></p>` : ''}${c.his ? `<p class="ok"><b>Habitué. ${Plus.HIS[c.his[0]].t}, ${c.his[1] + 1} sur ${Plus.HIS[c.his[0]].c.length}.</b></p>` : c.mem ? `<p class="ok"><b>Habitué, déjà ${c.mem} achat${c.mem > 1 ? 's' : ''} chez toi.</b></p>` : c.rec ? `<p class="ok"><b>Vient de la part de ${esc(c.rec)}.</b></p>` : ''}<p>« ${c.t}${c.nr?.t ? ' ' + c.nr.t : ''} »</p>${(S.stage > 1 && nrConnu().length > 1) || c.nr ? nrTx(c) : ''}<p class="s"><b>${TN[c.ty]}, ${km(c.km)}${c.load > 14 ? ', ' + c.load + ' kg' : ''}${c.wx ? ', sur la neige' : ''}${c.conso ? ', moins de ' + num(c.conso, 1) + ' L aux 100' : ''}${c.ray ? ', ' + c.ray + ' km par ' + (c.nr.k == 'el' ? 'charge' : 'plein') : ''}</b></p>${besUI(c, rd)}${btn('sell:' + k, ok ? `Livrer la V${S.eng.id}<i>${km(S.eng.km)}</i>` : c.ty != S.ty ? 'Il veut ' + unT(c.ty) : no9 ? 'Le tien est ' + NRN[NRJ(S.eng.set)][1] + ", il n'en veut pas" : 'Rien de prêt', { go: ok, off: !ok })}${pk9 ? btn('unpark:' + pid(pk9), 'Sortir ' + esc(vname(pk9)) + ', qui peut lui convenir', { c: 'wide' }) : ''}${c.gen ? `<div class="row mini">${btn('nope:' + k, 'Décliner')}${tec('nego') && !c.hag ? btn('hag:' + k, 'Négocier') : ''}</div>` : ''}</div>`;
          }),
          ...(S.stage > 2 && S.facs?.length ? ctrCards() : []),
          ...sold.filter((q) => q[0]).map((q) => q[1]),
        ]) +
        `<p class="d s c">${(() => {
          const n = capC(),
            p = PAL.find((r) => S.rep < r);
          return `Avec ta réputation de ${Math.round(S.rep)}, il y a au plus ${n} commandes à la fois.` + (p ? ` À ${p}, une de plus.` : '');
        })()}</p>`
      );
    },
    toutes: totUI,
    usine() {
      if (fcat == 'plans' && !sel) return plansUI();
      const F = S.fac,
        worn = F.e.filter((e) => e.s < 0.97 && !Fac.belt(e.k)).reduce((s, e) => s + Fac.care(e), 0);
      if (sel) {
        const q = Fac.K[sel.k],
          c = Fac.care(sel);
        return `<div class="fiche solo"><h3>${q.n}${sel.m ? ' : ' + Fac.NM[sel.m] : ''}${Fac.belt(sel.k) ? '' : `<span class="${sel.s < 0.4 ? 'bad' : ''}">état ${Math.round(sel.s * 100)} %</span>`}</h3><p>${sel.why ? '<b class="bad">' + sel.why + '.</b> ' : ''}${
          sel.k == 'pal'
            ? '<b>' + sel.n + ' en stock' + (sel.ord > 0 ? ', camion dans ' + Math.ceil(sel.ord) + ' s' : '') + '.</b> '
            : Fac.store(sel.k) || sel.k == 'qd' || sel.k == 'qa'
              ? '<b>' +
                (Object.entries(sel.out.reduce((a, o) => ((a[o.k] = (a[o.k] || 0) + 1), a), {}))
                  .map(([k, n]) => n + ' ' + Fac.NM[k])
                  .join(', ') || 'Vide') +
                '.</b> '
              : ''
        }${q.d || ''} ${FA ? "Pose le doigt à la nouvelle place, ajuste, relâche. Rien n'est vendu." : 'Fais glisser pour déplacer.'}</p>${selX(sel)}</div><div class="acts">${sel.k == 'cross' || sel.k == 'pass' ? '' : ic('frot', 'rot', 'Tourner')}${ic('fmov', 'depl', FA ? 'Touche la place' : 'Déplacer', { on: FA })}${UN.length ? ic('fundo', 'undo', 'Annuler') : ''}${sel.k == 'src' || sel.k == 'pal' ? ic('fmat', 'tools', 'Matière') : ''}${sel.kp ? ic('frep', 'care', sel.km ? 'En cours' : 'Réparer' + (sel.kg || (S.fac.pd?.[sel.kp] > 0 && S.fac.e.some((q) => q.k == 'arm')) ? ', pièce prête' : ' ' + eur(Math.round(Fac.pcost(sel, sel.kp) * 2.5))), { on: sel.km, off: !!sel.km }) : !Fac.belt(sel.k) && sel.k != 'arm' ? ic('fcare', 'care', sel.s < 0.97 ? 'Entretenir ' + eur(c) : 'En état', { off: sel.s >= 0.97 || S.money < c }) : ''}${sel.k == 'qd' ? ic('fto', 'ter', sel.to == null ? 'Vers tous' : 'Vers ' + esc(S.facs[sel.to]?.nom || 'atelier')) : ''}${sel.k == 'tri' ? ic('ftl', 'flux', sel.fl ? 'Trie à gauche' : 'Trie à droite') : ''}${ic('fkill', 'del', 'Enlever ' + (sel.old ? '' : '+' + eur(sel.pc ?? q.c)))}</div>`;
      }
      const CAT = {
          mat: [
            'Matières',
            [
              'src-alu',
              'src-acier',
              'src-caou',
              ...(elU(1) ? ['src-cu', 'src-cel'] : []),
              ...(elU(2) ? ['src-plaq'] : []),
              ...(tec('dia') || S.stage > 2
                ? ['pal-alu', 'pal-acier', 'pal-caou', 'pal-fibre', ...(elU(1) ? ['pal-cu', 'pal-cel'] : []), ...(elU(2) ? ['pal-plaq'] : [])]
                : []),
              'src-fibre',
              'src-fer',
              'src-char',
              'src-bau',
              'src-latex',
              'haut',
              'elco',
              'mel',
            ],
          ],
          sto: ['Stocks', ['rac', 'bac', 'all', ...(tec('stock') ? ['stock'] : []), ...(S.facs?.length > 1 ? ['qd', 'qa'] : [])]],
          equ: ['Équipe', ['arm', 'pau', 'lab', 'labm']],
          _x: ['', ['src-alu', 'src-acier', 'src-caou', 'src-fibre', 'src-fer', 'src-char', 'src-bau', 'src-latex', 'haut', 'elco', 'mel']],
          fab: [
            'Machines',
            ['fond', 'tour', 'presse', 'moule', 'emb', 'mot', 'fin', ...(elU(1) ? ['bob', 'lbat'] : []), ...(elU(2) ? ['lpil'] : []), 'cab', 'ctrl'],
          ],
          log: [
            'Flux',
            [
              'belt',
              'cross',
              ...(tec('rep') ? ['split', 'tri'] : []),
              'exp',
              ...(S.stage > 3 || TY.some((t) => S.pins.some((p) => p.ty == t && Fac.VD[t][1] > 2.6)) ? ['expg'] : []),
              'elec',
            ],
          ],
        },
        T = CAT[fcat][1],
        k0 = tool?.split('-')[0];
      return `<p class="d s c hint">${!tool ? 'Choisis un élément. Un doigt déplace la vue.' : tool == 'del' ? 'Glisse le doigt sur ce que tu veux enlever.' : tool == 'belt' ? 'Glisse pour tracer. Arrête-toi sur une ligne pour la rejoindre. Pour la traverser, pose un bloc Croisement dessus.' : tool == 'all' ? 'Glisse pour peindre. À travers un convoyeur, il passe au ras du sol.' : Fac.K[k0].d + ' Pose le doigt, ajuste, relâche.'}</p><div class="acts">${ic('tool:del', 'del', 'Gomme', { on: tool == 'del' })}${ic('trot', 'rot', ['Vers la droite', "Vers l'avant", 'Vers la gauche', "Vers l'arrière"][tr])}${ic('fundo', 'undo', 'Annuler', { off: !UN.length })}${ic('fplans', 'tools', 'Plans')}${ic('fall', 'care', worn ? 'Entretenir ' + eur(worn) : 'En état', { off: !worn || S.money < worn })}</div>${F.e.length || F.w < 18 || F.h < 12 ? '' : btn('fline', `Lot de machines d'occasion, fatiguées<i>${eur(LOTC)}</i>`, { c: 'wide', go: S.money >= LOTC, off: S.money < LOTC })}<div class="seg">${Object.keys(
        CAT,
      )
        .filter((k) => k != '_x')
        .map((k) => `<button data-a="fcat:${k}" aria-pressed="${k == fcat}">${CAT[k][0]}</button>`)
        .join('')}</div><div class="tiles mach">${T.map((k) => {
        const [a, m] = k.split('-'),
          q = Fac.K[a];
        return `<button data-a="tool:${k}" aria-pressed="${tool == k}" class="${S.money < q.c ? 'poor' : ''}"><img src="${mShot(a)}" alt=""><b>${m ? ({ pal: 'Palettes, ', qd: 'Départ, ', qa: 'Arrivée, ' }[a] || '') + (a == 'src' ? Fac.NM[m].charAt(0).toUpperCase() + Fac.NM[m].slice(1) : Fac.NM[m]) : q.n}</b><span>${eur(q.c)}</span></button>`;
      }).join('')}</div>`;
    },
    poste() {
      const F = S.fac,
        p = facPin(),
        pw = Fac.power(F),
        L = F.last || [],
        mn = L.filter((q) => S.t - q[0] < 180),
        hd = Fac.hands(F),
        tm = Fac.TM[p?.ty] || 1,
        nOp = Math.max(0, F.staff - (F.por || 0));
      return (
        seg([
          ['mod', 'Modèle'],
          ['ana', 'Analyse'],
          ['ctr', 'Contrats'],
          ['eq', 'Équipe'],
        ]) +
        (SG.poste == 'ctr'
          ? deck(ctrCards())
          : SG.poste == 'ana'
            ? anaUI(F)
            : SG.poste == 'eq'
              ? `${eqUI(F, p)}`
              : `<div class="stat"><div><b>${F.n}</b>produits</div><div><b>${mn.length ? num(mn.length / Math.min(3, Math.max(0.5, (S.t - mn[0][0]) / 60)), 1) : 0}</b>par minute</div><div><b>${Math.round(F.dem * 100)} %</b>demande</div><div class="${pw.need > pw.sup ? 'bad' : ''}"><b>${num(pw.need, 0)}/${num(pw.sup, 0)}</b>réseau</div></div>${genUI(F)}${ligUI(F)}${p ? recUI(F) : ''}<div class="prix"><span>Prix de vente</span><button data-a="px:-1" aria-label="Baisser le prix">−</button><b>${p ? eur(Fac.PRICE[p.ty] * (F.px || 1)) : '—'}</b><button data-a="px:1" aria-label="Monter le prix">+</button><em>${(F.px || 1) > 1.2 ? "cher : peu d'acheteurs, et ça se dit" : (F.px || 1) < 0.85 ? 'bradé : la demande suit toujours' : 'dans le marché'}</em></div>${rapUI(F)}${F.set > 0 ? `<p>Changement de moules : encore ${Math.ceil(F.set)} s.</p>` : ''}${p ? nrUI(p.ty) : ''}<p>${p ? (F.since >= 8 && F.q ? 'Retours : ' + F.q.t : 'Retours des clients après 8 ventes.') : "Choisis d'abord le genre de véhicule, puis le post-it à produire."}</p>`)
      );
    },
    achats() {
      const n = S.stage + 1,
        q = STAGE[n],
        ok = q?.[3](),
        items = (i) =>
          Object.keys(SHOP)
            .filter(
              (k) =>
                SHOP[k][0] <= S.stage &&
                (S.rem || !/^r(sol|mur)$/.test(k)) &&
                (S.facs?.length || !/^h(sol|mur)$/.test(k)) &&
                (k != 'agr' || S.facs?.[0]?.leg) &&
                !!SHOP[k][5] == !!i,
            )
            .sort((a, b) => !!S.own[a] - !!S.own[b] || SHOP[a][2] - SHOP[b][2])
            .map((k) => {
              const [, t, p, d, need] = SHOP[k],
                o = S.own[k];
              return `<div class="fiche ${o ? 'done' : ''}"><h3>${t}<span>${o ? 'fait' : eur(p)}</span></h3><p>${d}</p>${o ? '' : need && !S.own[need] ? '<p class="d">Il faut d\'abord ' + (need == 'alz1' ? "l'aléseuse d'atelier" : 'déblayer le garage') + '.</p>' : btn('buy:' + k, i ? 'Faire les travaux' : 'Acheter', { go: S.money >= p, off: S.money < p })}</div>`;
            });
      return (
        seg([['grow', "S'agrandir"], ...(S.stage > 1 && !S.libre ? [['gen', 'Genres']] : []), ['out', 'Outils'], ['trav', 'Travaux']]) +
        (SG.achats == 'gen'
          ? ((g) => (g.length ? deck(g) : '<p class="c">Tu sais tout construire.</p>'))(genCards())
          : SG.achats == 'grow'
            ? terCard() +
              remCard() +
              agrUI().replace('class="fiche"', 'class="fiche solo"') +
              (n == 4 && CHA[S.cha | 0]
                ? ((c) =>
                    `<div class="fiche solo"><h3>${c[0]}<span>${eur(c[1])}</span></h3><p class="s">Chantier ${(S.cha | 0) + 1} sur 4 vers la voiture. Ensuite : ${[...CHA.slice((S.cha | 0) + 1).map((x) => x[0].toLowerCase()), "l'atelier automobile"].join(', ')}.</p><div class="pb"><div style="width:${((S.cha | 0) / 4) * 100}%"></div></div><p>${c[2]}</p>${btn('stage', 'Lancer le chantier', { go: S.money >= c[1], off: S.money < c[1] })}${S.money < c[1] ? `<p class="d s">Il manque ${eur(c[1] - S.money)}.</p>` : ''}</div>`)(
                    CHA[S.cha | 0],
                  )
                : q
                  ? `<div class="fiche solo"><h3>${q[0]}<span>${eur(q[1])}</span></h3><p>${q[2]}</p>${ok ? btn('stage', "S'agrandir", { go: S.money >= q[1], off: S.money < q[1] }) + (S.money < q[1] ? `<p class="d s">Il manque ${eur(q[1] - S.money)}.</p>` : '') : `<p class="bad">${q[4]}</p>`}</div>`
                  : '<p class="c">Ton usine est à son maximum. Reste à la remplir.</p>')
            : deck(items(SG.achats == 'trav' ? 1 : 0)))
      );
    },
    carnet() {
      const G9 = bgOf(SG.carnet),
        N9 = { def: 'Défis', prj: 'Grands projets', mar: 'Marché', exp: 'Export', car: 'Mes versions', cli: 'Clients' };
      return (
        (BG[G9].length > 1 ? seg(BG[G9].map((k) => [k, N9[k]])) : '') +
        (SG.carnet == 'enc'
          ? colUI(1)
          : SG.carnet == 'col'
            ? colUI()
            : SG.carnet == 'prj'
              ? prjUI()
              : SG.carnet == 'mar'
                ? marUI()
                : SG.carnet == 'exp'
                  ? exUI()
                  : SG.carnet == 'rech'
                    ? treeUI()
                    : SG.carnet == 'def'
                      ? defUI()
                      : SG.carnet == 'cli'
                        ? pplUI()
                        : SG.carnet == 'gaz'
                          ? logUI() +
                            (journal() ||
                              `<p class="c">La Gazette parlera de toi quand tu auras vendu quelques machines.</p><p class="d s c">${Math.round(S.st.sold)} vendus, ${km(S.st.km)} au guidon, réputation ${Math.round(S.rep)}.</p>`)
                          : SG.carnet == 'car'
                            ? S.book.length
                              ? deck(
                                  S.book
                                    .slice(0, 30)
                                    .map(
                                      (b) =>
                                        `<div class="fiche"><h3>V${b.id}<span>${TN[b.ty]}, ${km(b.km)}</span></h3><p>${line(b)}</p>${b.vmax ? `<p><b>${Math.round(b.vmax)} km/h maxi${b.hill ? ', ' + Math.round(b.hill) + ' en côte' : ''}</b></p>` : '<p class="d">Performances inconnues.</p>'}${b.curve ? curve(b) : ''}${b.notes.length ? `<p class="s">${b.notes.slice(-4).map(esc).join('<br>')}</p>` : ''}<div class="row">${btn('reuse:' + b.id, 'Reprendre')}${btn('bpin:' + b.id, 'Post-it')}</div></div>`,
                                    ),
                                )
                              : '<p class="c">Chaque version y gardera ses réglages, ses kilomètres et ses pannes.</p>'
                            : gfxUI() +
                              `<p>${S.libre ? 'Partie libre, rangée à part de ta vraie partie.' : "Une partie libre s'ouvre avec tout débloqué. Ta vraie partie reste rangée."}</p>${btn('libre', S.libre ? 'Revenir à ma vraie partie' : 'Ouvrir une partie libre', { c: 'wide' })}${S.libre ? `<div class="row">${btn('linf', 'Argent infini<i>' + (S.inf !== 0 ? 'activé' : 'coupé') + '</i>')}${btn('lins', 'Chantiers instantanés<i>' + (S.ins !== 0 ? 'activé' : 'coupé') + '</i>')}</div>` : ''}${impUI()}${btn('majv', 'Nouveautés<i>version ' + MAJ[0].v + '</i>', { c: 'wide' })}<p>La partie est gardée dans ce navigateur. Pour la reprendre ailleurs, envoie-toi le fichier, puis ouvre-le dans le jeu sur l'autre appareil.</p><div class="row">${btn('sfic', 'Envoyer ma partie', { go: 1 })}${btn('simp', 'Ouvrir un fichier')}</div>${avant9() ? btn('sav', "Revenir à la partie d'avant", { c: 'wide' }) : ''}<p class="s">Autre moyen, par code à copier :</p><textarea id="code" aria-label="Code de sauvegarde" placeholder="Colle un code ici"></textarea><div class="row">${btn('copy', 'Copier mon code')}${btn('load', 'Charger le code')}${btn('reset', 'Tout recommencer')}</div>`)
      );
    },
  };
  let drawn = '';
  const TALL = ['clients', 'achats', 'carnet', 'essai', 'poste', 'labo'];
  const lieu = () => {
    $('lieu').innerHTML =
      (spot == 'usine'
        ? S.fac.nom || 'Usine'
        : spot == 'remise'
          ? 'Entrepôt'
          : spot == 'buro'
            ? 'Bureau'
            : spot == 'terrain'
              ? SITEN[S.site || 'gar']
              : spot == 'int'
                ? Terrain.K[INT?.k]?.n || ''
                : spot == 'vrem'
                  ? 'Entrepôt'
                  : spot == 'vter'
                    ? 'Terrain'
                    : 'Garage') + `<small>${SEA[sea()]}, ${Math.floor(hour())} h</small>`;
  };
  function draw() {
    if (mode != 'garage') return;
    const h0 = home(),
      g = goalAt(),
      at = document.activeElement?.dataset?.a;
    $('arg').textContent = infi() ? '∞ €' : eur(S.money);
    $('but').innerHTML = goal() + (g ? ' <u>Y aller</u>' : '');
    $('but').hidden = !h0;
    $('back').hidden = h0;
    $('nav').hidden = h0 || spot == 'remise' || spot == 'terrain';
    if (tab == 'salle') {
      $('nav').hidden = false;
      $('ttl').textContent = Terrain.K[INT?.k]?.n || '';
    }
    $('prev').hidden = $('next').hidden = tab == 'salle';
    $('lieu').hidden = !h0;
    lieu();
    $('ttl').textContent = TITLE[tab] || '';
    if (tab == 'salle') $('ttl').textContent = Terrain.K[INT?.k]?.n || '';
    if (tab == 'carnet') {
      $('ttl').textContent = BN[bgOf(SG.carnet)];
      BL[bgOf(SG.carnet)] = SG.carnet;
    }
    if (tab == 'clients') $('ttl').textContent = { cmd: 'Commandes', rep: 'Réparations', achat: 'Occasions', vente: 'Vendre' }[SG.clients];
    if (tab == 'vehicule' || tab == 'atelier') $('ttl').textContent = tab == 'atelier' ? 'Établi' : TN[S.ty];
    const key = spot + tab + sub + (tab == 'usine' ? !!sel : psel) + SG[tab],
      keep = '.pins,.tiles,.deck,.strip,.seg',
      same1 = key == drawn,
      px = [...document.querySelectorAll(keep)].map((e) => e.scrollLeft),
      sc = $('pan').scrollTop,
      t0 = $('pan').querySelector('.tree'),
      tp = t0 && [t0.dataset.b, t0.scrollLeft, t0.scrollTop];
    document.body.dataset.tab = tab || 'home';
    $('pan').innerHTML = SCR[tab]();
    $('pan').scrollTop = same1 ? sc : 0;
    const L = [...$('pan').querySelectorAll(keep)];
    L.forEach((e, i) => {
      if (same1 || (e.className == 'strip' && i == 0)) e.scrollLeft = px[i] || 0;
    });
    const on = $('pan').querySelector('.strip [aria-pressed=true]'),
      on9 = on?.dataset.a || '';
    const bouge = !same1 || on9 != draw.on9;
    draw.on9 = on9;
    if (on && bouge) {
      const s = on.parentNode;
      if (on.offsetLeft < s.scrollLeft + 20 || on.offsetLeft + on.offsetWidth > s.scrollLeft + s.clientWidth - 20)
        s.scrollLeft = on.offsetLeft - s.clientWidth / 2 + on.offsetWidth / 2;
    }
    arbre9(tp);
    drawn = key;
    if (at) $('pan').querySelector(`[data-a="${at}"]`)?.focus({ preventScroll: true });
    const rl = tab == 'atelier' || tab == 'vehicule';
    $('rail').hidden = !rl;
    if (rl) {
      const e = S.eng,
        ok = e && !e.todo.length && !busy() && S.frame;
      $('rail').innerHTML =
        (S.stage > 1 ? ic('sub:types', 'types', 'Changer', { on: sub == 'types' }) : '') +
        (tab == 'atelier'
          ? (ok ? ic('sub:demonter', 'tools', 'Démonter', { on: sub == 'demonter' }) : '') +
            (ok || wallPins().length ? ic('sub:pins', 'pin', 'Post-it', { on: sub == 'pins' }) : '')
          : '') +
        (tab == 'vehicule' && S.frame && dmg(S.frame) > 0.02
          ? ic('red', 'build', S.frame.rd ? 'Redresse, ' + Math.ceil(dmg(S.frame) * 16) + ' s' : 'Redresser ' + eur(redC(S.frame)), {
              on: S.frame.rd,
              off: S.frame.rd || S.money < redC(S.frame),
            })
          : '') +
        (tab == 'vehicule' && S.frame && !busy()
          ? ic('wash', 'care', (S.frame.mud || 0) > 0.15 ? 'Laver' : 'Propre', { off: (S.frame.mud || 0) <= 0.15 })
          : '');
    }
    inset();
    paintDial();
    paintCir();
    paintAna();
    paintTot();
    hots();
    tip();
  }
  function back() {
    if (spot == 'int') {
      INT = null;
      return move('terrain');
    }
    if (sub == 'cand' && tab == 'poste') {
      sub = 'regler';
      return draw();
    }
    if (MV) {
      MV = null;
      return draw();
    }
    if (tab == 'amen' && sel) {
      sel = null;
      return draw();
    }
    if (tab == 'bat' && tool) return ACT.tnone2();
    if (sel && tab == 'usine') {
      sel = null;
      return openTab('');
    }
    if (tool) {
      tool = null;
      return draw();
    }
    if (tab == 'usine') return openTab('');
    if (sub != 'regler' && (tab == 'atelier' || tab == 'vehicule')) return ACT.sub('regler');
    if (psel) return ACT.part(psel);
    if (tab) openTab('');
  }
  $('back').onclick = back;
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('but').onclick = () => {
    if (mode == 'garage') {
      Snd.init();
      const g = goalAt();
      if (g) {
        if (g == 'carnet') SG.carnet = buroGoal();
        if (g == 'achats') SG.achats = 'grow';
        if (g == 'clients') {
          const t = track()?.[0];
          SG.clients = !S.done.vendu || !S.done.tient || S.sold.some((q) => q.sav) ? 'cmd' : /^re/.test(t) ? 'rep' : t == 'oc1' ? 'achat' : 'cmd';
        }
        voyage(() => goTo(g), g);
      }
    }
  };
  /* aperçu en direct : on reconstruit la pièce pendant que le doigt glisse, sans dépasser ce que l'appareil peut suivre */
  let lt = 0,
    lc = 40,
    lq = 0;
  function live(k) {
    const n = performance.now(),
      go = () => {
        lq = 0;
        lt = performance.now();
        if (tab == 'atelier') rebuildEng();
        else rebuild();
        lc = performance.now() - lt;
      };
    if (Threads.st.geo || n - lt > lc * 2.2 + 25) go();
    else if (!lq) lq = setTimeout(go, lc * 2.2 + 25);
  }
  /* passer à l'électrique met de côté tes réglages de moteur à pistons ; y revenir les rend */
  function enSwap(d, n) {
    S.th9 ??= {};
    if (n && !d.en) {
      S.th9[S.ty] = Object.fromEntries(Sim.THK.map((k) => [k, d[k]]));
      S.th9[S.ty].hy = d.hy;
      S.th9[S.ty].hm = d.hm;
    }
    if (!n && d.en) {
      const o = S.th9[S.ty] || Object.fromEntries(Object.entries(Sim.full(S.ty, {})).filter(([k]) => Sim.THK.includes(k)));
      Object.assign(d, o);
      delete S.th9[S.ty];
    }
    d.en = n;
    if (n && !d.be) d.be = 3;
    if (n) d.hy = 0;
    Sim.norme(d);
    if (n) d.g = clamp(d.g, ...Sim.range(S.ty, 'g').slice(0, 2));
  }
  /* autonomie : une vraie petite simulation, relancée quand un réglage change */
  const RAY = new Map();
  function rayon(ty, set) {
    const k = ty + JSON.stringify(set) + (snowT() > 0.5);
    let o = RAY.get(k);
    if (o !== undefined) return o;
    if (RAY.size > 60) RAY.clear();
    RAY.set(k, null);
    later(
      Sim.useG(ty, Sim.full(ty, set), Sim.fresh(), Sim.ROUTE.mixte, 12, Sim.tt({ velo: 30, mob: 40, moto: 60, auto: 60 }, ty, '1') > 0 ? 40 : 40, {
        sn: snowT() > 0.5 ? 1 : 0,
      }),
      (o) => {
        RAY.set(k, o);
        if (tab == 'atelier') draw();
      },
    );
    return null;
  }
  const rayTx = () => {
    const d = D0();
    if (!d.en || !['carter', 'elec', 'cover', 'sprocket'].includes(psel)) return '';
    const o = rayon(S.ty, Object.fromEntries(Object.entries(d).filter(([k]) => k[0] != '_'))),
      F = Sim.full(S.ty, d),
      lim = d.en == 1 && F.p0 * (0.3 + 0.16 * d.pe) > Sim.pwE(F) * 1.02;
    return `<p class="s c">${o ? `Environ <b>${Math.round(o.ray)} km</b> par ${d.en == 1 ? 'charge' : 'plein'}${snowT() > 0.5 ? ', en plein hiver' : ''}, ${num(VE(o), 1)} ${UE(o.en)} aux 100, ${Math.round(o.flat)} km/h.` : "Calcul de l'autonomie…"}${lim ? ' <b class="bad">La batterie bride le moteur : trop petite pour cette puissance.</b>' : ''}</p>`;
  };
  /* un équipement ou un aileron prend la place d'un accessoire : on le retire, et on le dit */
  function epure(k) {
    if (!['eq', 'y', 'wi', 'tw', 'bs'].includes(k)) return;
    const d = D0(),
      n = Sim.sansDouble(S.ty, d);
    if (n === d) return;
    const L = Object.keys(OAK).filter((q) => d[q] && !n[q]);
    const t = L.map((q) => Sim.MOD[q][d[q]][0]);
    Object.assign(d, Object.fromEntries(L.map((q) => [q, 0])));
    say('Retiré, la place est prise : ' + t.join(', ').toLowerCase() + '.', 0, 4500);
  }
  let DOI9 = -1e9,
    NOM9 = 0;
  function setDraft(k, v) {
    DOI9 = performance.now();
    const d = D0(),
      v9 = d[k],
      [a, b, s] = rg(S.ty, k);
    d[k] = clamp(+(Math.round(v / s) * s).toFixed(3), a, b);
    {
      const q = ccR(S.ty, d);
      d.cc = clamp(d.cc, q[0], q[1]);
    }
    if (d.cy < 2 && d.cf) d.cf = 0;
    if (d.cy > 4 && !d.cf && d.cy != 6) d.cy = 4;
    if (!Sim.cals(d)[d.vq | 0]) d.vq = 0;
    if (k == 'tu' || k == 'hy') {
      const q = k == 'tu' ? ['kb', 'kr'] : ['hm'],
        c = S.ty + k;
      if (v9 > 0 && !d[k]) APM[c] = q.map((z) => d[z]);
      if (!v9 && d[k] > 0 && APM[c]) q.forEach((z, i) => (d[z] = APM[c][i]));
    }
    if (Sim.MATN[k]) Sim.matiere(d, k, d[k], S.ty);
    Sim.norme(d);
    epure(k);
    if (k == 'su' || k == 'nc') d.d = clamp(Sim.hard(d.su, d.nc), 1, 10);
    if (k == 'd') {
      d.su = clamp(d.d * 0.75, 1, 8);
      d.nc = Sim.black(d.d, d.su);
    }
    if (['mf', 'mc', 'cy', 'ro', 'dt'].includes(k)) {
      clearTimeout(setDraft.r);
      setDraft.r = setTimeout(draw, 250);
    }
    if (v9 == d[k]) return;
    if (!S.tip.glisse && !S.eng) {
      S.tip.glisse = 1;
      tip();
    }
    Snd.fx('tick');
    if (performance.now() - (setDraft.v || 0) > 45) {
      setDraft.v = performance.now();
      try {
        navigator.vibrate?.(4);
      } catch {}
    }
    const o = document.querySelector(`.set[data-k=${k}]`);
    if (!o) return live(k);
    const e = S.eng,
      ch = !!e && !same(k, d, e.set);
    o.querySelector('b').textContent = SET[k].u(d[k]);
    o.classList.toggle('ch', ch);
    o.querySelector('em').textContent = ch ? (e.id ? 'V' + e.id : 'avant') + ' : ' + SET[k].u(e.set[k]) : '';
    const c = o.querySelector('.dial');
    c.setAttribute('aria-valuenow', d[k]);
    c.setAttribute('aria-valuetext', SET[k].u(d[k]));
    if ($('tien')) $('tien').innerHTML = tienT(d);
    if ((k == 're' || k == 'rez') && $('resg')) $('resg').innerHTML = resG({ re: d[k] });
    if (k == 'vq' && $('caltx')) $('caltx').textContent = calT(d);
    paintDial();
    $('fab').innerHTML = fab();
    if ($('tai')) $('tai').innerHTML = taiTxt();
    live(k);
    document.querySelector(`[data-a="part:${psel}"]`)?.classList.toggle('ch', !!chg(tab == 'atelier' ? EP : VP, psel));
    if (k == 'tu' || k == 'hy') {
      const q = k == 'tu' ? 'kb' : 'hm',
        i9 = document.querySelector(`[data-a="part:${psel}"] i`);
      if (i9) i9.textContent = absent(q, d) ? 'aucun' : SET[q].u(d[q]);
    }
    const b9 = $('prs');
    if (b9) {
      const h = parsUI(tab == 'atelier' ? EP : VP);
      if (h != prsH) {
        prsH = h;
        b9.innerHTML = h;
      }
    }
  }
  $('pan').addEventListener('input', (e) => {
    if (e.target.dataset.h) {
      const c = new THREE.Color().setHSL(e.target.value / 359, 0.62, 0.4).getHex();
      S.frame[e.target.dataset.h] = c;
      paintV(S.frame);
      clearTimeout(setDraft.h);
      setDraft.h = setTimeout(save, 400);
    }
    if (e.target.id == 'hnm') {
      const F = S.facs[+e.target.dataset.f];
      F.nom = e.target.value.trim() || 'Atelier';
      clearTimeout(setDraft.n);
      setDraft.n = setTimeout(save, 400);
    }
    if (e.target.id == 'vnm' && SP0) {
      SP0.frame.nm = e.target.value.trim();
      clearTimeout(setDraft.n);
      setDraft.n = setTimeout(save, 400);
    }
    if (e.target.id == 'pname') {
      const p = S.pins.find((q) => q.id == pinSel);
      if (p) {
        p.n = e.target.value || 'Sans nom';
        clearTimeout(showPins.t);
        showPins.t = setTimeout(() => {
          showPins();
          save();
        }, 300);
      }
    }
  });
  const size0 = () => {
    HOT.forEach((h) => (h.w = 0));
    paintDial();
    const w = $('stage').clientWidth,
      h = $('stage').clientHeight;
    if (w != W || h != HH) size();
  };
  let sure = 0;
  const LOTC = 3200,
    AGVC = 14000,
    ROBC = 26000,
    hireC = () => Math.round(90 * WGF(facPin()?.ty));
  const ACT = {
    majv() {
      Snd.fx('paper');
      majMontre(MAJ, 'Nouveautés', [['ok', 'Fermer', 1]]);
    },
    mhire(i) {
      const e = bays().find((e) => !e.m),
        m = mCands()[+i];
      if (!e || !m || S.money < mFix(m)) return;
      pay(mFix(m));
      e.m = { ...m };
      e.w9 = 3;
      S.mcd = null;
      Snd.fx('coin');
      say(m.n + ' prend le poste.', 1);
      hots();
      save();
      draw();
    },
    mbye(i) {
      const e = bays()[+i];
      if (!e?.m) return;
      say(e.m.n + " s'en va.", 1);
      mLache(e);
      e.m = null;
      Snd.fx('paper');
      hots();
      save();
      draw();
    },
    mbud(v) {
      MR().b = +v;
      Snd.fx('tap');
      save();
      draw();
    },
    mreg(k) {
      MR()[k] = MR()[k] ? 0 : 1;
      Snd.fx('tap');
      save();
      draw();
    },
    mstop() {
      S.mpause = S.mpause ? 0 : 1;
      Snd.fx('tap');
      save();
      draw();
    },
    moi(i) {
      const q = S.rl[+i];
      if (!q) return;
      q.moi = q.moi ? 0 : 1;
      Snd.fx('tap');
      save();
      draw();
    },
    bvoir() {
      S.bf = S.bf ? 0 : 1;
      BA.o?.voir(!S.bf);
      SHD = 1;
      Snd.fx('clunk');
      save();
      draw();
    },
    cho(x) {
      const [k, i] = x.split(':'),
        n = +i;
      if (n > rg(S.ty, k)[1]) {
        MZ = { k, i: n };
        Snd.fx('tap');
        return draw();
      }
      MZ = null;
      setDraft(k, n);
      Snd.fx('clunk');
      draw();
    },
    mtest(x) {
      const [k, i] = x.split(':');
      lab('metal', k + i);
      if (S.lab?.k == 'metal') {
        MTB = { tab, psel, par };
        goTo('labo');
      }
    },
    ctest(x) {
      lab('compo', +x);
      if (S.lab?.k == 'compo') {
        MTB = { tab, psel, par };
        goTo('labo');
      }
    },
    regl(x) {
      const [p, k] = { cc: ['cyl', 'cc'], tu: ['turbo', 'tu'], f: ['rad', 'ro'] }[x];
      goTo('atelier');
      sub = 'regler';
      psel = null;
      ACT.part(p);
      par = k;
      draw();
    },
    brv(x) {
      const p = S.pins.find((q) => q.id == x);
      if (!p || brevet(p) || S.money < brvC(p) || S.sv < 80) return;
      pay(brvC(p));
      S.sv -= 80;
      (S.brv ??= []).push({ id: p.id, ty: p.ty, n: p.n, t1: S.t + SAI * 2, w: Math.round(Fac.PRICE[p.ty] * 0.35) });
      /* une copie en cours devient illégale */
      if (S.rea) S.rea = S.rea.filter((r) => !(r.k == 'copie' && r.ty == p.ty));
      Snd.fx('paper');
      say('Brevet déposé pour « ' + p.n + ' ». Plus personne ne peut la copier.', 0, 6000);
      save();
      draw();
    },
    rst(x) {
      const p = S.pins.find((q) => q.id == x);
      if (!p || S.rst?.[p.id] || S.money < rstC(p)) return;
      pay(rstC(p));
      (S.rst ??= {})[p.id] = 1;
      S.mod[p.id] = S.t - (S.t - modelT(p)) * 0.5;
      for (const F of S.facs || []) if (modsOf(F).some((q) => q.id == p.id)) F.set = Math.max(F.set || 0, 60);
      Snd.fx('done');
      say('« ' + p.n + " » est restylée. L'atelier change ses outils pendant une minute.", 0, 6000);
      save();
      draw();
    },
    spok(i) {
      const P = SPO9(),
        q = P.L[+i];
      if (!q || P.cur) return;
      P.cur = { ...q, d: 0, r: 0 };
      P.L = [];
      Snd.fx('paper');
      say(SPN[q.s][0] + ' te fait confiance. ' + spoCond(q).replace(/^./, (c) => c.toUpperCase()) + '.', 0, 7000);
      save();
      draw();
    },
    spno() {
      if (!SPO9().cur) return;
      SPO9().cur = null;
      SPO9().nx = 3;
      S.rep = Math.max(0, S.rep - 3);
      save();
      draw();
    },
    rf(x) {
      S.rf = +x;
      Snd.fx('tap');
      save();
      draw();
    },
    qualif() {
      const tr = courseP(S.ty)[3];
      if (!ready()) return say('Il faut un véhicule prêt.', 1);
      CHR = { k: tr, tr, p: 0, ql: 1 };
      ride(0);
    },
    anreg(k) {
      const q = AN9?.m?.find((z) => z.k == k);
      if (!q || !S.eng) return;
      S.eng.dg = { ...(S.eng.dg || {}), sg: [{ k: q.k, v: q.v }] };
      ACT.dgo(k);
    },
    trc(x) {
      (S.trc ??= {})[S.ty] = x;
      Snd.fx('tap');
      save();
      draw();
    },
    mvoir(x) {
      PRD = x.replace(':', '');
      draw();
      $('pan').scrollTop = 0;
    },
    mback() {
      const b = MTB;
      if (!b?.psel) return;
      MTB = null;
      PRV = 0;
      goTo(b.tab);
      sub = 'regler';
      psel = null;
      ACT.part(b.psel);
      par = b.par;
      draw();
    },
    sty9(i) {
      S.draft[S.ty] = stySet(D0(), +i);
      par = psel == 'larg' ? 'xw2' : 'xh2';
      Snd.fx('done');
      rebuild();
      draw();
      save();
    },
    aide(j) {
      const d = D0();
      if (!mOk('va', +j)) {
        MZ = { k: 'va', i: +j };
        Snd.fx('tap');
        return draw();
      }
      ACT.mod('va:' + Sim.VAI.indexOf(Sim.VAB[d.va | 0] ^ Sim.VAB[+j]));
    },
    mod(x) {
      const [k, i] = x.split(':'),
        n = +i,
        d = D0();
      if (!mOk(k, n) || Sim.manque(k, n, d) || Sim.double(S.ty, k, n, d)) {
        MZ = { k, i: n };
        Snd.fx('tap');
        return draw();
      }
      MZ = null;
      const nu = absent(k, d);
      if (nu) {
        const q = APP[k];
        d[q[0]] = clamp(q[1], ...rg(S.ty, q[0]).slice(0, 2));
      }
      if (nu || (d[k] | 0) != n || Sim.matOld(d, k, S.ty)) {
        if (k == 'en') {
          enSwap(d, n);
          par = 'en';
        } else d[k] = n;
        Sim.matiere(d, k, n, S.ty);
        if (d.en || APP[k]) Sim.norme(d);
        Snd.fx('clunk');
        if (k == 'fi' && S.frame) {
          paintV(S.frame);
          setDraft.h9 = 1;
        }
        if (tab == 'atelier') rebuildEng();
        else rebuild();
      }
      draw();
    },
    mget(x) {
      const [k, i] = x.split(':'),
        c = Sim.MOD[k][+i][2];
      if (S.sv < c || mOk(k, +i) || Sim.MOD[k][+i][4]) return;
      S.sv -= c;
      (S.mods ??= {})[k + i] = 1;
      Snd.fx('done');
      say(SET[k].n + ', ' + Sim.MOD[k][+i][0].toLowerCase() + ' : tu sais la fabriquer.'.replace('la fabriquer', 'en fabriquer'), 0);
      ACT.mod(x);
      save();
    },
    arc(i) {
      const a = ARC[+i],
        d = D0();
      if (arcWhy(a)) {
        MZ = { k: 'arc', i: +i };
        Snd.fx('tap');
        return draw();
      }
      MZ = null;
      arcSet(d, a[1]);
      Snd.fx('clunk');
      rebuildEng();
      draw();
      look();
    },
    why(k) {
      Snd.fx('tap');
      say(SET[k].n + '. ' + whyNot(k), 0, 4600);
    },
    gores(k) {
      SG.carnet = 'rech';
      goTo('carnet');
      tbr = Plus.TREE[k][0];
      tsel = k;
      draw();
    },
    rbuy: remBuy,
    goSell() {
      SG.clients = 'vente';
      goTo('clients');
    },
    rtool(x) {
      tool = tool == x ? null : x;
      sel = null;
      if (RPM) RPM.visible = false;
      Snd.fx('tap');
      draw();
      inset();
    },
    rrot() {
      const r0 = (sel.r + 1) % 4,
        [w, h] = Remise.size(sel.k, r0),
        x = clamp(sel.x, 0, RGC().w - w),
        y = clamp(sel.y, 0, RGC().h - h),
        q = [r0, (r0 + 1) % 4].map((z) => (z == r0 ? [z, x, y] : [z, sel.x, sel.y])).find(([z, a, b]) => Remise.free(RGC(), sel.k, a, b, z, sel));
      if (!q) return say('Pas la place de tourner.', 1);
      [sel.r, sel.x, sel.y] = q;
      World.trash(RI.get(sel));
      RI.delete(sel);
      remMesh(sel);
      Snd.fx('clunk');
      save();
      draw();
    },
    ral() {
      const R = RGC(),
        L = S.park.filter((p) => {
          const e = slotOf(p);
          return e && AU(e) && R.e.includes(e) && !p.out;
        });
      if (!L.length) return;
      const c = (p) => {
        const q = {};
        new THREE.Color(p.frame.col).getHSL(q);
        return q.s < 0.12 ? 2 + q.l : q.h;
      };
      L.sort((a, b) => solK(b.frame.ty).localeCompare(solK(a.frame.ty)) || TY.indexOf(b.frame.ty) - TY.indexOf(a.frame.ty) || c(a) - c(b));
      const av = L.map((p) => ({ ...slotOf(p) }));
      for (const p of L) delete p.sl;
      purge();
      let ok = true;
      for (const p of L) {
        const q = solLibre(R, p.frame.ty);
        if (!q) {
          ok = false;
          break;
        }
        poseSol(p, R, q);
      }
      if (!ok) {
        for (const p of L) delete p.sl;
        purge();
        L.forEach((p, i) => {
          R.e.push(av[i]);
          p.sl = av[i].id;
        });
        return say('Pas moyen de mieux ranger dans cette place.', 1);
      }
      stock();
      Snd.fx('clunk');
      say('Tout est aligné, par genre puis par couleur.', 1);
      save();
      draw();
    },
    foto() {
      const p = SP0;
      if (!p || slotOf(p)?.k != 'vi' || p.frame.rep || S.t < (S.ftc || 0)) return;
      S.ftc = S.t + 240;
      p.frame.ft = 1;
      S.rep += 1;
      const f = p.frame;
      (S.fot ??= []).unshift({ ty: f.ty, set: p.eng?.set || {}, col: f.col, lv: f.lv | 0, c2: f.c2, no: f.no, n: vname(p) });
      if (S.fot.length > 8) S.fot.length = 8;
      const F = $('fade');
      F.classList.remove('go');
      void F.offsetWidth;
      F.classList.add('go');
      Snd.fx('done');
      press('Belle prise dans la vallée', vname(p) + " a posé sur l'estrade. La photo est au mur de l'entrepôt.");
      say('Photo prise ! Elle est encadrée au mur, et les offres pour ' + vname(p) + ' montent de 5 %.', 0, 7000);
      save();
      draw();
    },
    rmov() {
      const e = sel;
      RPV = inSlot(e) || null;
      ACT.rkill();
      tool = e.k;
      tr = e.r;
      say('Repose-le où tu veux.', 1);
      draw();
    },
    rkill() {
      const e = sel;
      if (!e) return;
      const p = inSlot(e);
      if (e.m) {
        mLache(e);
        (S.mlib ??= []).push(e.m);
      }
      if (p) delete p.sl;
      RGC().e = RGC().e.filter((q) => q != e);
      pay(-Remise.K[e.k].c);
      World.trash(RI.get(e));
      RI.delete(e);
      sel = null;
      stock();
      RM.shade();
      Snd.fx('coin');
      save();
      draw();
    },
    pilh(i) {
      const E = ecu(),
        p = E.cd?.[+i];
      if (!p || S.money < pilHire(p)) return;
      pay(pilHire(p));
      E.L.push(p);
      E.cd[+i] = pilNew();
      if (E.L.length == 1) E.nx = S.t + 60;
      Snd.fx('coin');
      say(p.n + ' rejoint ton écurie.', 1);
      save();
      draw();
    },
    pilx(i) {
      const p = ecu().L.splice(+i, 1)[0];
      for (const v of S.park) if (v.out) v.out.p = v.out.p == +i ? 99 : v.out.p > +i ? v.out.p - 1 : v.out.p;
      Snd.fx('paper');
      say(p.n + " s'en va.", 1);
      save();
      draw();
    },
    pilv(x) {
      const [i, j] = x.split(':').map(Number),
        p = ecu().L[i],
        v = S.park[j];
      if (!p || !v) return;
      v.mid ??= S.mi = (S.mi || 0) + 1;
      p.mid = p.mid === v.mid ? 0 : v.mid;
      Snd.fx('tap');
      save();
      draw();
    },
    pilr(i) {
      const v = pilV(ecu().L[+i]);
      if (!v || v.out || S.money < redC(v.frame)) return;
      pay(redC(v.frame));
      v.frame.rd = 1;
      Snd.fx('mount');
      save();
      draw();
    },
    fgt(x) {
      S.fac.gt = +x;
      Snd.fx('tap');
      save();
      draw();
    },
    rap(x) {
      const F = S.fac,
        R = F.rap;
      if (!R || R.st) return;
      const c = x == 'ret' ? R.c : x == 'sil' ? Math.round(R.c * 0.35) : 0;
      if (S.money < c) return;
      if (c) pay(c);
      R.st = x;
      R.t = x == 'ret' ? 80 : x == 'sil' ? 70 : 100;
      R.t0 = S.t;
      Snd.fx('paper');
      save();
      draw();
    },
    agr() {
      const n = gat() + 1,
        q = AGR[n];
      if (!q || S.gax || S.money < q[1]) return;
      pay(q[1]);
      S.gax = { n, t0: S.t, t1: S.t + q[3] };
      agrPose();
      Snd.fx('done');
      say('Les maçons arrivent. ' + q[0] + ' dans ' + Math.round((q[3] / 60) * 10) / 10 + ' min.', 0);
      save();
      draw();
    },
    gin() {
      move('garage');
    },
    gbuy() {
      garBuy();
      if (spot == 'terrain') {
        const b = S.ter.b.find((b) => b.k == 'gar');
        openTab('lot');
        TSL = b;
        terVu(b);
        draw();
      }
    },
    go2agr() {
      if (S.ter) {
        if (S.site && S.site != 'gar') S.site = 'gar';
        move('terrain');
        const b = S.ter.b.find((b) => b.k == 'gar');
        openTab('lot');
        TSL = b;
        terVu(b);
        draw();
      } else {
        if (spot != 'garage') move('garage');
        openTab('achats');
        SG.achats = 'grow';
        draw();
      }
    },
    enter9() {
      const E = S.enc;
      if (!E || E.st != 'exp') return;
      S.encv = 1;
      E.st = 'viv';
      E.t = 2;
      E.c = 0;
      Snd.fx('clunk');
      draw();
    },
    encp(k) {
      const E = S.enc;
      if (!E || E.st != 'viv' || E.lead == 'moi') return;
      const p = encP(+k);
      if (S.money < p) return;
      E.px = p;
      E.lead = 'moi';
      E.c = 0;
      E.t = +k > 1.1 ? 2.6 : 2.1;
      if (+k > 1.1) for (const r of E.riv) r.max *= rand(0.86, 1);
      Snd.fx('coin');
      draw();
    },
    anc(x) {
      const [i, k, o] = x.split(':'),
        p = S.park[+i],
        q = RSTP.find((q) => q[0] == k);
      if (!p?.frame.an || p.frame.rj || p.out || S.money < ancC(p, q)) return;
      pay(ancC(p, q));
      p.frame.rj = { k, t: q[4], c: o ? pick1(COLS) : ANC[p.frame.ty][4] };
      Snd.fx('mount');
      save();
      draw();
    },
    sfic() {
      envoie9();
    },
    simp() {
      recoit9();
    },
    impno() {
      IMP = null;
      draw();
    },
    impok() {
      const d = IMP;
      IMP = null;
      if (!d) return;
      saveNow();
      try {
        localStorage.setItem(BAK(), localStorage.getItem(KEY));
      } catch {}
      begin(d);
      saveNow();
      say("Partie reprise. L'ancienne est mise de côté dans les réglages.", 0, 7000);
    },
    sav() {
      try {
        const a = localStorage.getItem(BAK());
        if (!a) return;
        saveNow();
        const now = localStorage.getItem(KEY),
          d = upgrade(JSON.parse(a));
        if (!d) throw 0;
        begin(d);
        saveNow();
        localStorage.setItem(BAK(), now);
        say("Partie d'avant reprise.", 1);
      } catch {
        say('Impossible de la relire.', 1);
      }
    },
    foff(i) {
      const F = S.facs[+i];
      F.off = F.off ? 0 : 1;
      Snd.fx('clunk');
      save();
      draw();
    },
    foffa() {
      for (const F of S.facs) F.off = 1;
      Snd.fx('clunk');
      save();
      draw();
    },
    louer,
    chrono,
    pcir(x) {
      S.pc = +x;
      Snd.fx('tap');
      draw();
    },
    cirok() {
      const c9 = cirT9();
      if (!CDR || S.money < c9) return;
      pay(c9);
      S.cir = { ...(S.cir || {}), P: CDR };
      CDR = null;
      cirG(S.cir.P);
      if (SM) {
        delete SM.pistec;
        delete SM.eaupistec;
      }
      ROK.pistec = 0;
      for (const k in S.gho || {}) if (k.startsWith('pistec.')) delete S.gho[k];
      Snd.fx('done');
      say('Circuit refait. Les anciens temps ne comptent plus.', 1);
      save();
      draw();
    },
    cirno() {
      CDR = null;
      cirG(cirP());
      draw();
    },
    cirpub() {
      S.cir = { ...(S.cir || { P: CP0 }) };
      S.cir.pub = S.cir.pub ? 0 : 1;
      Snd.fx('done');
      save();
      draw();
    },
    pcond(x) {
      S.pe = +x;
      Snd.fx('tap');
      draw();
    },
    mvv() {
      const p = SP0;
      openTab('amen');
      prendre(p);
      if (spot == 'garage') garView();
      Snd.fx('tap');
      draw();
    },
    vend() {
      MV = RP = null;
      Snd.fx('tap');
      draw();
    },
    vrot() {
      const e = slotOf(MV);
      if (!e) return;
      const R = RGC(),
        z = (e.r + 1) % 4,
        [w, h] = Remise.size(e.k, z),
        L = [
          [z, clamp(e.x, 0, R.w - w), clamp(e.y, 0, R.h - h)],
          [(z + 1) % 4, e.x, e.y],
        ].find(([a, x, y]) => x >= 0 && y >= 0 && Remise.free(R, e.k, x, y, a, e));
      if (!L) return say('Pas la place de tourner.', 1);
      [e.r, e.x, e.y] = L;
      tr = e.r;
      RM.shade();
      Snd.fx('clunk');
      save();
      draw();
    },
    vsend() {
      const p = MV,
        R = CK == 'garage' ? S.rem : S.gar,
        q = R && solLibre(R, p.frame.ty);
      if (!q) return say(CK == 'garage' ? "L'entrepôt est plein." : tient(p.frame.ty) ? 'Le garage est plein.' : tropG(p.frame.ty), 1);
      delete p.sl;
      purge();
      poseSol(p, R, q);
      SRC.set(p, 'route');
      MV = SP0 = null;
      stock();
      Snd.fx('clunk');
      say(vname(p) + (CK == 'garage' ? " part à l'entrepôt." : ' part au garage.'), 1);
      save();
      draw();
    },
    rtake: (x) => repTake(+x),
    rno(x) {
      S.rl.splice(+x, 1);
      Snd.fx('paper');
      save();
      draw();
    },
    rback: repBack,
    abuy: (x) => adBuy(+x),
    ahag: (x) => adHag(+x),
    sset: (x) => saleSet(S.park[+x]),
    spx(x) {
      const [i, d] = x.split(':');
      salePx(S.park[+i], +d);
    },
    ofy: (x) => offer(S.park[+x], 'y'),
    ofc: (x) => offer(S.park[+x], 'c'),
    ofn: (x) => offer(S.park[+x], 'n'),
    po: openDay,
    champ,
    flog: (x) => flog(+x),
    res: research,
    biz: buyBiz,
    tbr(x) {
      tbr = x;
      tsel = Object.keys(Plus.TREE)
        .filter((k) => Plus.TREE[k][0] == x)
        .sort((a, b) => rOk(b) - rOk(a))[0];
      Snd.fx('tap');
      draw();
    },
    tsel(x) {
      tsel = x;
      Snd.fx('tap');
      draw();
    },
    trk(x) {
      S.trk = x;
      Snd.fx('paper');
      save();
      draw();
    },
    liv(x) {
      S.frame.lv = +x;
      S.frame.c2 ??= 0xe8e2d2;
      paintV(S.frame);
      Snd.fx('paper');
      save();
      draw();
    },
    c2(i) {
      S.frame.c2 = [...COLS, ...COLX][i];
      paintV(S.frame);
      save();
      draw();
    },
    red() {
      const f = S.frame;
      if (!f?.dg || f.rd) return;
      const c = redC(f);
      if (S.money < c) return;
      pay(c);
      f.rd = 1;
      Snd.fx('mount');
      save();
      draw();
    },
    wash() {
      const f = S.frame;
      Snd.fx('wash');
      f.mud = Math.min(f.mud || 0, 0.5);
      const t = setInterval(() => {
        f.mud = Math.max(0, f.mud - 0.06);
        if (f.mud <= 0) {
          clearInterval(t);
          save();
          if (tab == 'vehicule') draw();
        }
      }, 60);
    },
    nope(k) {
      S.board = S.board.filter((x) => x != k);
      delete S.cg[k];
      seek.t = rand(25, 45);
      Snd.fx('paper');
      save();
      draw();
    },
    hag(k) {
      const c = CL(k);
      c.hag = 1;
      if (Math.random() < 0.62 + Math.min(0.2, S.rep * 0.003)) {
        c.pay = Math.round((c.pay * 1.15) / 5) * 5;
        Snd.fx('coin');
        say('« Bon. ' + eur(c.pay) + ', mais pas un sou de plus. »', 1);
      } else {
        S.board = S.board.filter((x) => x != k);
        Snd.fx('bad');
        say('« À ce prix-là, je vais voir ailleurs. »', 1);
      }
      save();
      draw();
    },
    px(d) {
      const F = S.fac;
      F.px = Math.round(clamp((F.px || 1) + d * 0.05, 0.6, 1.8) * 100) / 100;
      Snd.fx('tap');
      save();
      draw();
    },
    robo() {
      if (S.money < ROBC) return say('Il manque ' + eur(ROBC - S.money) + '.', 1);
      pay(ROBC);
      S.fac.rob = (S.fac.rob || 0) + 1;
      Snd.fx('mount');
      save();
      draw();
    },
    met() {
      S.met = S.met ? 0 : 1;
      $('met').hidden = !S.met;
      save();
      draw();
    },
    gfx(v) {
      S.gfx = +v;
      if (S.gfx < 0) {
        QL = {};
        try {
          localStorage.removeItem('garage-q');
        } catch {}
      }
      QA = '';
      applyQ();
      save();
      draw();
    },
    fps(v) {
      S.fps = +v;
      save();
      draw();
    },
    dirv(v) {
      S.dir = +v;
      Snd.fx('tap');
      save();
      draw();
    },
    linf() {
      S.inf = S.inf === 0 ? 1 : 0;
      if (!S.inf) S.money = 5e5;
      Snd.fx('tap');
      save();
      draw();
    },
    lins() {
      S.ins = S.ins === 0 ? 1 : 0;
      Snd.fx('tap');
      save();
      draw();
    },
    libre() {
      saveNow();
      const to = S.libre ? K0 : K1;
      try {
        localStorage.setItem('garage-mode', S.libre ? 'vraie' : 'libre');
      } catch {}
      KEY = to;
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(to));
      } catch {}
      begin(upgrade(d) || (to == K1 ? LIBRE() : START()));
      save();
      say(S.libre ? 'Partie libre. Ta vraie partie est rangée.' : 'Te revoilà dans ta vraie partie.', 1);
    },
    dec: (x) => setDraft(x, D0()[x] - rg(S.ty, x)[2]),
    inc: (x) => setDraft(x, D0()[x] + rg(S.ty, x)[2]),
    build,
    mount,
    ride: () => ride(0),
    race: () => ride(1),
    roam: () => roam(null),
    job: (x) => roam(+x),
    lend,
    lab,
    frame: () => newFrame(0),
    frame0: () => newFrame(1),
    swap,
    sell: deliver,
    sav1: (x) => sav(x, 1),
    sav0: (x) => sav(x, 0),
    stage: nextStage,
    vgall() {
      S.vg = 1;
      Snd.fx('tap');
      say('Tous les réglages sont là.', 1);
      save();
      draw();
    },
    ty: setType,
    park: parkIt,
    unpark: (x) => unpark(+x),
    pv: (x) => pvSet(+x),
    neuf() {
      parkIt();
      if (!S.frame) {
        sub = 'regler';
        goTo('atelier');
      }
    },
    avec(x) {
      unpark(+x);
      if (tab != 'essai') goTo('essai');
      draw();
    },
    pvm() {
      if (!S.frame || S.frame.rep) return;
      const f = S.frame;
      f.pv = 1;
      parkIt();
      if (S.frame) delete f.pv;
      else say(vname(S.park.find((p) => p.frame === f)) + ' rejoint ta collection.', 1);
      draw();
    },
    undo() {
      S.draft[S.ty] = Sim.full(S.ty, S.eng.set);
      rebuild();
      draw();
    },
    pin: () => pinIt(ver() || { ty: S.ty, id: S.eng.id, set: S.eng.set, notes: [] }),
    bpin: (x) => pinIt(S.book.find((b) => b.id == x)),
    psel(x) {
      pinSel = pinSel == x ? null : x;
      Snd.fx('paper');
      draw();
    },
    puse(x) {
      const p = S.pins.find((q) => q.id == x);
      S.draft[S.ty] = Sim.full(S.ty, p.set);
      pinSel = null;
      sub = 'regler';
      Snd.fx('paper');
      rebuild();
      save();
      draw();
      look();
      say('Réglages de « ' + p.n + ' » repris. Il reste à fabriquer.', 1);
    },
    pdel(x) {
      for (const F of S.facs || []) if (modsOf(F).some((p) => p.id == x)) sortM(F, x);
      S.pins = S.pins.filter((p) => p.id != x);
      if (S.fac?.pin == x) S.fac.pin = null;
      pinSel = null;
      Snd.fx('paper');
      showPins();
      save();
      draw();
    },
    go: (x) => voyage(() => goTo(x), x),
    seg(x) {
      SG[tab] = x;
      Snd.fx('paper');
      draw();
      look();
    },
    par(x) {
      par = x;
      Snd.fx('tap');
      draw();
      if (psel == 'acc') look();
    },
    fundo() {
      const g = UN.pop();
      if (!g) return;
      for (const o of g.reverse()) {
        const e = o.e,
          F = S.fac;
        if (o.add == 1) {
          if (F.e.includes(e)) kill(e);
        } else if (o.add == 2) {
          if (!F.e.includes(e) || !Fac.free(F, o.was.k, o.was.x, o.was.y, e)) continue;
          const k = e.k;
          if (k != o.was.k) {
            pay((o.was.pc ?? Fac.K[o.was.k].c) - (e.pc ?? Fac.K[k].c));
            e.pc = o.was.pc;
            Fac.conv(F, e, o.was.k, o.was.r);
            oublieM(e);
          }
          Fac.move(F, e, o.was.x, o.was.y, o.was.r);
          if (FM.has(e)) GLD.set(e, 1);
        } else {
          const c = e.old ? 0 : (e.pc ?? Fac.K[e.k].c);
          if (!F.e.includes(e) && S.money >= c && Fac.free(F, e.k, e.x, e.y)) {
            pay(c);
            F.e.push(e);
            Fac.index(F);
            addMesh(e);
          }
        }
      }
      save();
      draw();
    },
    vpc(q) {
      goTo('atelier');
      sub = 'demonter';
      psel = null;
      rebuild();
      ACT.part(Object.entries(dpe(S.eng.set.en)).find((z) => z[1] == q)?.[0] || '_' + q);
    },
    dgo(k) {
      const q = S.eng?.dg?.sg.find((z) => z.k == k);
      if (!q) return;
      const A = Object.keys(EP).find((p) => EP[p][1].includes(k)),
        B = Object.keys(VP).find((p) => VP[p][1].includes(k));
      {
        const t9 = A ? 'atelier' : 'vehicule';
        if (tab != t9) goTo(t9);
      }
      sub = 'regler';
      psel = null;
      ACT.part(A || B);
      par = k;
      draw();
      setDraft(k, q.v);
      draw();
      say('Réglage proposé posé. Regarde ce que ça change, puis fabrique ou annule.', 1, 5000);
    },
    sub(x) {
      sub = sub == x ? 'regler' : x;
      if (sub == 'demonter') lesson();
      psel = null;
      rebuild();
      draw();
      look();
    },
    part(x) {
      MZ = null;
      par = null;
      psel = psel == x ? null : x;
      pinSel = null;
      Snd.fx('tap');
      const xr = tab == 'vehicule';
      if (xr) rebuild();
      else rebuildEng();
      draw();
      look();
      if (tab == 'atelier' && psel && psel != 'carter' && be?.parts[psel]) {
        const p = be.parts[psel],
          q = p.localToWorld(p.an.clone());
        Q.t.lerp(q, D0().cy > 1 ? 0.42 : 0.6);
        Q.d *= D0().cy > 1 ? 0.82 : 0.68;
      } else if (xr && psel && !['forme', 'style', 'sculp', 'larg', 'acc'].includes(psel) && bk) {
        const hb = Sim.car(S.ty) && bk.hub;
        if (hb) {
          Q.t.copy(bk.localToWorld(V(...hb)));
          Q.a -= 0.1;
          Q.p = psel == 'trans' ? 0.95 : 1.18;
          Q.d *= clamp(((bk.wheels[0].R9 || bk.R || 0.3) * bk.scale.x) / 0.56, 0.8, 1.25) * { freins: 0.34, susp: 0.42, trans: 0.46 }[psel];
        }
        const v = !hb && anch()[psel];
        if (v) {
          Q.t.lerp(bk.localToWorld(V(...v)), 0.6);
          Q.d *= { peint: 1, ailes: 0.92, tole: 0.95, chas: 0.85, arr: 0.8 }[psel] || 0.62;
          if (psel == 'arr') Q.a = -1.15;
        }
      }
      BD = Math.max(BD, Q.d);
    },
    ptab(x) {
      PTAB = x;
      MZ = null;
      Snd.fx('tap');
      draw();
    },
    duo(i) {
      const f = S.frame;
      f.col = DUO[i][0];
      f.c2 = DUO[i][1];
      if (!f.lv) f.lv = 2;
      paintV(f);
      Snd.fx('paper');
      save();
      draw();
    },
    inv9() {
      const f = S.frame,
        a = f.col;
      f.col = f.c2 ?? 0xe8e2d2;
      f.c2 = a;
      paintV(f);
      Snd.fx('tap');
      save();
      draw();
    },
    nr9(x) {
      const f = S.frame;
      f.no = ((f.no ?? 23) + +x + 99) % 100;
      paintV(f);
      Snd.fx('tick');
      save();
      draw();
    },
    col(i) {
      S.frame.col = [...COLS, ...COLX][i];
      paintV(S.frame);
      save();
      draw();
    },
    buy(x) {
      const p = SHOP[x][2];
      if (S.money < p || S.own[x]) return;
      pay(p);
      S.own[x] = 1;
      Snd.fx('coin');
      if (x == 'agr' && S.facs) {
        S.facs[0].w = 26;
        S.facs[0].h = 16;
        Fac.index(S.facs[0]);
        HL = null;
        FM.clear();
      }
      fix();
      rebuild();
      save();
      draw();
    },
    tune(x) {
      const c = tuneC(x);
      if (S.money < c) return;
      pay(c);
      S.mach[x] = 1;
      Snd.fx('mount');
      save();
      draw();
    },
    reuse(x) {
      const b = S.book.find((q) => q.id == x);
      if (b.ty != S.ty) setType(b.ty);
      if (S.ty != b.ty) return;
      S.draft[b.ty] = Sim.full(b.ty, b.set);
      bride(b.ty);
      goTo('atelier');
    },
    copy() {
      const c = code(S);
      $('code').value = c;
      const f = () => {
        $('code').select();
        say('Sélectionne le code et copie-le.', 1);
      };
      navigator.clipboard?.writeText(c).then(() => say('Code copié.', 1), f) ?? f();
    },
    load() {
      try {
        const d = upgrade(JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))));
        if (!d) throw 0;
        begin(d);
        save();
        say('Partie chargée.', 1);
      } catch {
        say("Ce code n'est pas valide.", 1);
      }
    },
    reset() {
      if (Date.now() - sure < 4000) {
        begin(START());
        save();
      } else {
        sure = Date.now();
        say('Appuie encore une fois pour tout effacer.', 1);
      }
    },
    cnon(x) {
      const L = S.ctr,
        q = L.L.splice(+x, 1)[0];
      if (q) {
        (L.nv ??= []).unshift(q.i);
        L.nv.length = Math.min(L.nv.length, 4);
      }
      Snd.fx('paper');
      save();
      draw();
    },
    ctake(x) {
      const L = S.ctr;
      if (L.cur) return;
      L.cur = { ...L.L.splice(+x, 1)[0], d: 0 };
      Snd.fx('paper');
      save();
      draw();
    },
    cdrop() {
      S.ctr.cur = null;
      S.rep = Math.max(0, S.rep - 2);
      save();
      draw();
    },
    tool(x) {
      tool = tool == x ? null : x;
      sel = null;
      Snd.fx('tap');
      draw();
      inset();
    },
    tnone() {
      tool = null;
      draw();
    },
    trot() {
      tr = (tr + 1) % 4;
      Snd.fx('tap');
      draw();
    },
    fcat(x) {
      fcat = x;
      tool = null;
      draw();
    },
    hire() {
      const c = hireC();
      if (S.money < c) return say('Il manque ' + eur(c - S.money) + '.', 1);
      pay(c);
      Fac.team(S.fac).push(Fac.recruit('op'));
      Fac.team(S.fac);
      Snd.fx('coin');
      save();
      draw();
    },
    fire() {
      const E = Fac.team(S.fac),
        i = E.findIndex((q) => q.r == 'op');
      if (i >= 0) E.splice(i, 1);
      Fac.team(S.fac);
      save();
      draw();
    },
    hirep() {
      const c = hireC();
      if (S.money < c) return;
      pay(c);
      Fac.team(S.fac).push(Fac.recruit('po'));
      Fac.team(S.fac);
      save();
      draw();
    },
    firep() {
      const E = Fac.team(S.fac),
        i = E.findIndex((q) => q.r == 'po');
      if (i >= 0) E.splice(i, 1);
      Fac.team(S.fac);
      save();
      draw();
    },
    take(x) {
      const [i, q] = x.split(':'),
        c = hireC(),
        p = candidates()[+i];
      if (!p || S.money < c) return;
      pay(c);
      p.r = q;
      Fac.team(S.fac).push(p);
      Fac.team(S.fac);
      CND.L.splice(+i, 1);
      if (!CND.L.length) CND = null;
      sub = 'regler';
      Snd.fx('coin');
      say(p.n + " rejoint l'équipe.", 1);
      save();
      draw();
    },
    zone(x) {
      const [i, z] = x.split(':');
      Fac.team(S.fac)[+i].z = z;
      Snd.fx('tap');
      save();
      draw();
    },
    mth(x) {
      S.fac.mth = +x;
      Snd.fx('tap');
      save();
      draw();
    },
    role(x) {
      const [i, z] = String(x).split(':'),
        p = Fac.team(S.fac)[+i];
      p.r = z || (p.r == 'op' ? 'po' : 'op');
      Fac.team(S.fac);
      Snd.fx('tap');
      save();
      draw();
    },
    bye(i) {
      const p = Fac.team(S.fac).splice(+i, 1)[0];
      Fac.team(S.fac);
      say(p.n + " s'en va.", 1);
      Snd.fx('paper');
      save();
      draw();
    },
    flux() {
      FLX = FLX ? 0 : 1;
      Snd.fx('tap');
      draw();
      hots();
    },
    sites() {
      const L = siteL(),
        i = L.indexOf(S.site || 'gar');
      toSite(L[(i + 1) % L.length]);
    },
    tent() {
      if (TSL && doneB(TSL)) enter(TSL);
    },
    ieng(d) {
      iset('eng', +d, 0, 8);
    },
    ides(d) {
      iset('n', +d, 0, 4);
    },
    dfam(f) {
      SG.dfam = f;
      SG.di = 0;
      Snd.fx('tap');
      draw();
    },
    dsk(k) {
      SG.dk = k;
      SG.di = 0;
      Snd.fx('tap');
      draw();
    },
    dsi(i) {
      SG.di = +i;
      Snd.fx('tap');
      draw();
    },
    dsgo() {
      const D = stuD(),
        c = dzC(D.f, D.k, D.i),
        b = findB('des')[0];
      if (S.dp || !b || S.money < c || S.dz?.[D.key]) return;
      pay(c);
      S.dp = { k: D.key, f: D.f, ty: D.ty, n: (D.f == 'v' ? Sim.PIEV : Sim.PIE)[D.k] + ' « ' + D.L[D.i][0] + ' »', w: 0, t: dzT(D.k, D.i) };
      Snd.fx('paper');
      save();
      draw();
    },
    dset() {
      const D = stuD();
      if (D.ty != S.ty || !okKey(S.ty, D.k)) return;
      goTo('vehicule');
      ACT.part(D.k == 'pa' || D.k == 'pb' ? 'ailes' : 'style');
      par = D.k;
      MZ = null;
      setDraft(D.k, D.i + D.o);
      draw();
    },
    des(x) {
      const [k, i] = x.split(':'),
        n = +i;
      if (!piOk(S.ty, k, n)) {
        MZ = { k, i: n };
        Snd.fx('tap');
        return draw();
      }
      MZ = null;
      setDraft(k, n);
      Snd.fx('clunk');
      draw();
    },
    desgo(x) {
      const [k, i] = x.split(':'),
        b = findB('des')[0];
      if (!b) return;
      SG.dfam = Sim.famK(S.ty, k);
      SG.dk = k;
      SG.di = +i - (Sim.sansM(k) ? 1 : 6);
      enter(b);
    },
    iaxe(k) {
      OPT(INT).axe = k;
      Snd.fx('paper');
      save();
      draw();
    },
    imat(k) {
      OPT(INT).mat = k;
      fsync();
      Snd.fx('paper');
      save();
      draw();
    },
    iloy(d) {
      iset('loyer', +d, 0, 10);
    },
    ifour(d) {
      iset('four', +d, 0, 10);
    },
    iven(d) {
      iset('v', +d, 0, 6);
    },
    ity(k) {
      OPT(INT).ty = k;
      Snd.fx('paper');
      save();
      draw();
    },
    ibil(d) {
      iset('prix', +d, 1, 40);
    },
    ipub(d) {
      iset('pub', +d, 0, 12);
    },
    mess(i) {
      magEss(INT, OPT(INT).cl[+i]);
      Snd.fx('coin');
    },
    mmg(d) {
      iset('mg', +d * 5, -10, 90);
    },
    mven(d) {
      iset('v', +d, 0, 3);
    },
    mex(i) {
      const p = S.park[+i],
        o = OPT(INT);
      if (!p) return;
      p.mid ??= S.mi = (S.mi || 0) + 1;
      if (o.ex.includes(p.mid)) {
        if (p.out) return say("Un client l'essaie.", 1);
        o.ex = o.ex.filter((x) => x != p.mid);
      } else {
        if (o.ex.length >= 4) return say('Quatre places, pas une de plus.', 1);
        if (S.ecu?.L.some((q) => q.mid === p.mid)) return say('Ce véhicule est à un pilote.', 1);
        if (gros(p.frame.ty)) return say('Trop grand pour la vitrine du magasin.', 1);
        o.ex.push(p.mid);
      }
      Snd.fx('paper');
      save();
      draw();
    },
    iex(i) {
      const p = S.park[+i],
        o = OPT(INT);
      if (!p) return;
      p.mid ??= S.mi = (S.mi || 0) + 1;
      if (o.ex.includes(p.mid)) o.ex = o.ex.filter((x) => x != p.mid);
      else {
        if (musL(INT).length >= 8) return say('Huit socles, pas un de plus.', 1);
        o.ex.push(p.mid);
      }
      Snd.fx('paper');
      save();
      draw();
    },
    icir() {
      cirGo(0);
    },
    icrs() {
      cirGo(1);
    },
    cla(n) {
      (S.cir ??= { P: CP0 }).la = +n;
      Snd.fx('tap');
      save();
      draw();
    },
    cme(k) {
      (S.cir ??= { P: CP0 }).me = k || '';
      Snd.fx('tap');
      save();
      draw();
    },
    cirsz(i) {
      i = +i;
      S.cir ??= { P: CP0 };
      const q = CSZ[i],
        c = cirC(i);
      if (!q || i == cirI() || S.money < c) return;
      /* une taille plus petite peut rendre un virage ou une pente impossible */
      const ko = cirKo(cirG(cirP(), q[1]));
      if (ko) {
        cirG(cirP());
        return say('À cette taille, ça ne passe pas. ' + ko, 1);
      }
      const m = cirM();
      pay(c);
      S.cir.ta = i;
      S.cir.tm = Math.max(m, i);
      cirMaj();
      Snd.fx('done');
      say('Circuit ' + q[0].toLowerCase() + ' : ' + num(Roads.trace('pistec').L / 1000, 2) + ' km.', 0);
      save();
      draw();
    },
    claq(d) {
      const n = clamp(cLa() + +d, 1, 99);
      (S.cir ??= { P: CP0 }).la = n;
      Snd.fx('tap');
      save();
      draw();
    },
    cnu(h) {
      (S.cir ??= { P: CP0 }).nu = h === '' || h == null ? '' : +h;
      Snd.fx('tap');
      save();
      draw();
    },
    cirh(d) {
      const k = paintCir.k;
      if (!cirP()[k]) return;
      CDR = cirP().map((p) => [...p]);
      CDR[k][2] = clamp((CDR[k][2] || 0) + +d, -120, 120);
      cirG(CDR);
      Snd.fx('tap');
      draw();
    },
    /* un relief tout fait : des bosses, réglées pour que la pente reste roulante à cette taille */
    cirr(n) {
      const Q = cirP().map((p) => [...p]),
        cible = [0, 0.05, 0.11][+n],
        f = (a) =>
          Q.map((p, i) => [
            p[0],
            p[1],
            Math.round(a * (+n == 2 ? Math.sin(((i + 1) / (Q.length + 1)) * Math.PI) * 1.2 + 0.35 * Math.sin(i * 2.3) : Math.sin(i * 1.9 + 0.6))),
          ]);
      let a = +n ? 14 : 0;
      if (+n)
        for (let j = 0; j < 4; j++) {
          const m = Math.max(...cirG(f(a)).slope.map(Math.abs));
          a = Math.min(110, (a * cible) / Math.max(m, 0.004));
        }
      CDR = f(a);
      cirG(CDR);
      Snd.fx('tap');
      draw();
    },
    cirsol() {
      S.cir ??= { P: CP0 };
      const c = S.cir.sol ? 38000 : 16000;
      if (S.money < c || !tec('pter')) return;
      pay(c);
      S.cir.sol = S.cir.sol ? 0 : 1;
      cirMaj();
      Snd.fx('done');
      say(S.cir.sol ? 'La piste est en terre battue.' : "L'enrobé est neuf.", 0);
      save();
      draw();
    },
    cirv(d) {
      const Q = cirP().map((p) => [...p]);
      if (+d > 0) {
        let b = 0,
          m = 0;
        Q.forEach((p, i) => {
          const q = Q[i + 1];
          if (!q) return;
          const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
          if (l > m) {
            m = l;
            b = i;
          }
        });
        const p = Q[b],
          q = Q[b + 1];
        Q.splice(b + 1, 0, [Math.round((p[0] + q[0]) / 2), Math.round((p[1] + q[1]) / 2), Math.round(((p[2] || 0) + (q[2] || 0)) / 2)]);
        paintCir.k = b + 1;
      } else if (Q.length > 5) {
        let b = 1,
          m = 1e9;
        for (let i = 1; i + 1 < Q.length; i++) {
          const l = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]) + Math.hypot(Q[i][0] - Q[i + 1][0], Q[i][1] - Q[i + 1][1]);
          if (l < m) {
            m = l;
            b = i;
          }
        }
        Q.splice(b, 1);
        paintCir.k = null;
      }
      CDR = Q;
      cirG(CDR);
      Snd.fx('tap');
      draw();
    },
    idess() {
      goTo('essai');
      SG.essai = 'cir';
      draw();
    },
    ises() {
      const b = INT,
        e = S.eng,
        c = 30 * CM[S.ty];
      if (!e || !e.real || S.money < c || b.ses?.end > S.t) return;
      pay(c);
      const o = seance(S.ty, e.real),
        T = Roads.trace('pistec'),
        bt = Math.min(...o.t),
        id = e.id;
      b.ses = {
        end: S.t + 45,
        dur: 45,
        id,
        n: vname({ frame: S.frame || { ty: S.ty }, eng: e }),
        P: o.P,
        t: o.t.map((x) => +x.toFixed(1)),
        vm: o.vm * 3.6,
        vv: o.vv < 1e8 ? o.vv * 3.6 : 0,
        g: o.g,
        ff: o.ff / o.t[1],
        fr: o.fr / o.t[1],
        tb: o.tb,
        tm: o.tm,
        co: o.co,
        en: e.real.en | 0,
        w: o.w,
        L: T.L,
      };
      save();
      draw();
    },
    expo(k) {
      const q = EXP[k];
      if (S.exp[k] || S.money < q.c) return;
      pay(q.c);
      S.exp[k] = { d: {}, g: 0 };
      Snd.fx('done');
      press('Tes machines passent la frontière', q.n + " t'ouvrent leur marché.");
      say(q.n + ' : marché ouvert.', 0);
      save();
      draw();
    },
    salgo: salGo,
    prj: tryP,
    agv() {
      if (S.money < AGVC) return say('Il manque ' + eur(AGVC - S.money) + '.', 1);
      pay(AGVC);
      S.fac.agv = (S.fac.agv || 0) + 1;
      Snd.fx('mount');
      save();
      draw();
    },
    agvm() {
      if (S.fac.agv) {
        S.fac.agv--;
        pay(-AGVC * 0.5);
      }
      save();
      draw();
    },
    robom() {
      if (S.fac.rob) {
        S.fac.rob--;
        pay(-ROBC * 0.5);
      }
      save();
      draw();
    },
    fpause() {
      S.fac.off = S.fac.off ? 0 : 1;
      Snd.fx('clunk');
      save();
      draw();
    },
    fnext() {
      selHall((S.fi + 1) % S.facs.length);
    },
    tin: (x) => {
      selHall(+x);
      if (tab == 'toutes') openTab('');
    },
    ttool(x) {
      tool = tool == x ? null : x;
      TP = TD = TSL = null;
      Snd.fx('tap');
      draw();
    },
    tnone2() {
      tool = null;
      TP = MVB = null;
      draw();
    },
    tmv(id) {
      const b = ZC().b.find((b) => b.id == id);
      if (!b || !movB(b)) return;
      openTab('bat');
      MVB = b;
      tool = 'mv';
      TP = null;
      Snd.fx('tap');
      draw();
      inset();
    },
    tmvok: deplace,
    tbuild,
    tbuy() {
      if (S.ter || S.money < Terrain.FIRST) return;
      pay(Terrain.FIRST);
      terInit(S);
      Snd.fx('done');
      say('Le terrain est à toi. Il est vide : à toi de bâtir.', 0, 7000);
      save();
      move('terrain');
    },
    tland(x) {
      const c = Terrain.PRICE[+x];
      if (S.money < c || S.ter.p.includes(+x)) return;
      pay(c);
      S.ter.p.push(+x);
      TSL = null;
      Snd.fx('done');
      say('La parcelle est à toi.', 0);
      save();
      openTab('bat');
    },
    tdel() {
      const b = TSL;
      if (!b || !Terrain.K[b.k]) return;
      if (Date.now() - sure > 4000) {
        sure = Date.now();
        return say(
          b.k == 'hall'
            ? "Les machines sont revendues et l'équipe s'en va. Appuie encore une fois pour démolir."
            : 'Appuie encore une fois pour démolir.',
          1,
          4000,
        );
      }
      sure = 0;
      pay(-razC(b));
      if (b.k == 'hall') raze(b);
      ZC().b = ZC().b.filter((q) => q != b);
      TSL = null;
      fsync();
      Snd.fx('crash');
      save();
      openTab('');
    },
    gest(k) {
      const p = S.ppl[k],
        c = gesture();
      if (!p || S.money < c) return;
      pay(c);
      p.m = 0;
      p.t = S.t;
      S.rep += 1;
      Snd.fx('coin');
      say(k + " passe l'éponge.", 1);
      save();
      draw();
    },
    lg(x) {
      const k = tab + (SG[tab] || '');
      OPN[k] = OPN[k] == x ? '' : x;
      Snd.fx('paper');
      draw();
    },
    fpin(x) {
      const F = S.fac;
      if (F.pin == x) return;
      const np = S.pins.find((q) => q.id == x),
        c = F.pin && !F.mould[x] ? Math.round(Fac.MOULD * Fac.TM[np.ty] * (np.set.mt == 2 ? 2 : 1)) : 0;
      if (S.money < c) return say('Il manque ' + eur(c - S.money) + ' pour les moules de ce modèle.', 1);
      pay(c);
      if (F.pin) F.set = F.mould[x] ? 20 : 45;
      F.mould[x] = 1;
      F.pin = x;
      F.lig = [];
      F.vk = [];
      PSL = null;
      F.q = null;
      F.since = 0;
      for (const e of F.e) {
        if (e.it) e.it = [];
        else {
          e.inv = {};
          e.out = [];
          e.busy = 0;
          e.p = 0;
          e.bad = 0;
          delete e.g;
          delete e.cur;
          delete e.ik;
          delete e.mk;
        }
      }
      F.dem = Math.min(1, F.dem + 0.4);
      vehMesh();
      Snd.fx('done');
      save();
      draw();
    },
    gty(t) {
      GTY = t;
      PSL = null;
      Snd.fx('paper');
      draw();
    },
    fsel(x) {
      PSL = PSL == x ? null : x;
      Snd.fx('paper');
      draw();
    },
    fadd(x) {
      const F = S.fac,
        L = modsOf(F),
        q = S.pins.find((p) => p.id == x),
        c = F.mould[x] ? 0 : moulC(q);
      if (!q || !L.length || L.includes(q) || L.length > 3) return;
      if (S.money < c) return say('Il manque ' + eur(c - S.money) + ' pour les moules de ce modèle.', 1);
      pay(c);
      if (L.length == 1) Fac.etiq(F, L[0].id);
      F.mould[x] = 1;
      (F.lig ??= []).push(q.id);
      F.set = 20;
      PSL = null;
      vehMesh();
      Snd.fx('done');
      say("L'atelier produit maintenant " + (L.length + 1) + ' modèles.', 1);
      save();
      draw();
    },
    at(x) {
      const [k, ...v] = x.split(':');
      atAct(k, v.join(':'));
    },
    pes() {
      pesGo();
    },
    spe(x) {
      speGo(x);
    },
    gen(t) {
      const g = GEN[t];
      if (!g || genBad(t) || S.money < g[1] || ouvert(t)) return;
      pay(g[1]);
      (S.gen ??= {})[t] = 1;
      S.draft[t] = Sim.full(t, {});
      Snd.fx('done');
      say('Tu peux maintenant construire ' + unT(t) + '. ' + g[3], 0, 8000);
      if (!S.prest && !S.lab && !S.eng?.todo.length) {
        setType(t);
        if (S.ty == t) openTab('vehicule');
      }
      save();
      draw();
    },
    frem(x) {
      sortM(S.fac, x);
      PSL = null;
      vehMesh();
      Snd.fx('paper');
      save();
      draw();
    },
    fgm(x) {
      setM(S.fac);
      Fac.affecte(S.fac, sel, x === '' ? null : x);
      Snd.fx('clunk');
      save();
      draw();
    },
    fq(x) {
      if (sel.m == x) return;
      if (sel.out.length) return say("Vide d'abord ce quai : il contient encore " + Fac.NM[sel.m] + '.', 1);
      sel.m = x;
      sel.fr = 0;
      sel.why = '';
      Snd.fx('clunk');
      save();
      draw();
    },
    fto() {
      const L = [null, ...S.facs.map((F, i) => i).filter((i) => S.facs[i] !== S.fac)];
      sel.to = L[(L.indexOf(sel.to ?? null) + 1) % L.length];
      Snd.fx('tap');
      save();
      draw();
    },
    ftri(x) {
      sel.f = sel.f == x ? null : x;
      Snd.fx('clunk');
      save();
      draw();
    },
    ftl() {
      sel.fl = sel.fl ? 0 : 1;
      Fac.index(S.fac);
      Snd.fx('clunk');
      save();
      draw();
    },
    fline() {
      const fr = 1;
      if (S.fac.e.length || S.money < LOTC) return;
      pay(LOTC);
      S.fac.kit = 1;
      for (const l of Fac.LINE) {
        if (!fr) pay(Fac.K[l[0]].c);
        const e = Fac.add(S.fac, ...l);
        if (e && fr) {
          e.old = 1;
          if (!Fac.belt(e.k)) e.s = 0.72;
        }
        addMesh(e);
      }
      if (fr) {
        S.fac.eq = [...['op', 'op', 'op'], ...['po', 'po', 'po']].map((x) => Fac.recruit(x));
        Fac.team(S.fac);
      }
      Snd.fx('done');
      save();
      draw();
    },
    fmov() {
      FA = FA ? 0 : 1;
      Snd.fx('tap');
      draw();
    },
    frot() {
      undoOpen();
      GR.push({ e: sel, add: 2, was: etatE(sel) });
      undoClose();
      Fac.move(S.fac, sel, sel.x, sel.y, (sel.r + 1) % 4);
      GLD.set(sel, 1);
      save();
      draw();
    },
    fmat() {
      const L = ['alu', 'acier', 'caou', 'fibre', 'fer', 'char', 'bau', 'latex'];
      sel.m = L[(L.indexOf(sel.m) + 1) % 8];
      sel.out = [];
      if (sel.k == 'pal') {
        sel.n = 0;
        sel.ord = 0;
      }
      save();
      draw();
    },
    frep() {
      const e = sel;
      if (!e?.kp) return;
      if (!e.kg && !(S.fac.pd?.[e.kp] > 0) && S.money < Fac.pcost(e, e.kp) * 2.5) return say("Pas assez d'argent pour la pièce.", 1);
      e.km = 1;
      Snd.fx('mount');
      save();
      draw();
    },
    fpn(x) {
      S.fac.pn = +x;
      S.fac.tv = 0;
      Snd.fx('tap');
      save();
      draw();
    },
    fsh(x) {
      S.fac.sh = x;
      Snd.fx('tap');
      save();
      draw();
    },
    form(x) {
      const [i, k] = x.split(':'),
        p = Fac.team(S.fac)[+i],
        c = formC(k);
      if (!p || Fac.absent(p) || S.money < c) return;
      pay(c);
      p.fo = { k, t: k == 'sec' ? 70 : 100 };
      Snd.fx('paper');
      say(p.n + ' part en formation.', 1);
      save();
      draw();
    },
    zall() {
      planDe(0, 0, S.fac.w - 1, S.fac.h - 1);
    },
    plan(i) {
      const q = 'plan-' + i;
      tool = tool == q ? null : q;
      sel = null;
      Snd.fx('tap');
      draw();
      inset();
    },
    pldel(i) {
      S.plans.splice(+i, 1);
      tool = null;
      Snd.fx('paper');
      save();
      draw();
    },
    zone0() {
      tool = tool == 'zone' ? null : 'zone';
      ZN = null;
      sel = null;
      Snd.fx('tap');
      draw();
    },
    fplans() {
      fcat = fcat == 'plans' ? 'fab' : 'plans';
      tool = null;
      Snd.fx('paper');
      draw();
      inset();
    },
    fcare() {
      const c = Fac.care(sel);
      if (S.money < c) return;
      pay(c);
      sel.s = 1;
      Snd.fx('mount');
      save();
      draw();
    },
    fkill() {
      kill(sel);
      save();
      openTab('');
    },
    fclose() {
      sel = null;
      openTab('');
    },
    fall() {
      const L = S.fac.e.filter((e) => e.s < 0.97 && !Fac.belt(e.k)),
        c = L.reduce((s, e) => s + Fac.care(e), 0);
      if (S.money < c) return;
      pay(c);
      L.forEach((e) => (e.s = 1));
      Snd.fx('mount');
      save();
      draw();
    },
  };
  $('rail').onclick = $('pan').onclick = (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const i = b.dataset.a.indexOf(':'),
      a = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i),
      x = i < 0 ? undefined : b.dataset.a.slice(i + 1);
    Snd.init();
    if (a in { sub: 1 }) Snd.fx('tap');
    ACT[a]?.(x);
  };
  $('son').onclick = () => {
    const m = !Snd.on ? 0 : Snd.radioOn ? 2 : 1;
    Snd.init();
    if (m == 0) {
      Snd.set(true);
      Snd.radio(false);
    } else if (m == 1) Snd.radio(true);
    else {
      Snd.radio(false);
      Snd.set(false);
    }
    sonI();
  };
  const sonI = () => {
    const on = Snd.on,
      r = Snd.radioOn;
    $('son').innerHTML =
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z${on ? 'M16 9q2 3 0 6' : 'M16 9l5 6M21 9l-5 6'}${on && r ? 'M19 6q4 6 0 12' : ''}"/></svg>`;
    $('son').setAttribute('aria-label', !on ? 'Son coupé' : r ? 'Son et radio' : 'Son');
  };
  sonI();

  /* prépare les matières d'un lieu avant de l'afficher, pour qu'il n'y ait pas d'à-coup à l'arrivée */
  async function chauffe(sc, c) {
    try {
      const t = FX.cible();
      R.setRenderTarget(t);
      const q = R.compileAsync(sc, c);
      R.setRenderTarget(null);
      await Promise.race([q, new Promise((r) => setTimeout(r, 9000))]);
    } catch (e) {
      R.setRenderTarget(null);
      console.error(e);
    }
  }
  const lourd = (id) => {
    const h = id == 'hall' ? 'usine' : id == 'terrain' ? id : HOMEOF[id];
    return h == 'usine' && S.fac && !HL ? 'usine' : h == 'terrain' && !TR ? 'terrain' : '';
  };
  /* un lieu jamais ouvert se charge derrière le moteur ; ensuite on y va directement */
  function voyage(f, id) {
    const k = lourd(id);
    if (!k || !Charge.pret) return f();
    Charge.fais(k == 'usine' ? "L'usine démarre" : 'Le terrain se dessine', async (p) => {
      await p(0.12, 0.5);
      if (k == 'usine') hallInit();
      else TR ??= Terrain.scene();
      await p(0.5, 0.62);
      f();
      await p(0.62, 0.92);
      await chauffe(k == 'usine' ? HL.scene : TR.scene, cam);
      await p(0.92, 1);
      frame(0.033);
    });
  }

  /* ---------- nouveautés ---------- */
  const majHTML = (L) =>
    L.map(
      (m) =>
        `<section><h3>${esc(m.t)}<span>${esc(m.v)}</span></h3><p class="s d">${esc(m.d)}</p><ul>${m.n.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></section>`,
    ).join('');
  function majMontre(L, t, b) {
    const d = $('maj');
    d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${t}"><h2>${t}</h2><div class="ls">${majHTML(L)}</div><div class="row">${b.map(([k, n, g]) => `<button data-m="${k}" class="${g ? 'go' : ''}">${n}</button>`).join('')}</div></div>`;
    d.hidden = false;
    d.onclick = (e) => {
      const k = e.target.closest('[data-m]')?.dataset.m;
      if (!k && e.target != d) return;
      d.hidden = true;
      Snd.init();
      Snd.fx('paper');
      if (k == 'go') {
        saveNow();
        location.reload();
      }
    };
    d.querySelector('.go')?.focus({ preventScroll: true });
  }
  /* au démarrage : tout ce qui est arrivé depuis la dernière version ouverte ici */
  function majDebut(vieux) {
    let v = null;
    try {
      v = localStorage.getItem('garage-maj');
      localStorage.setItem('garage-maj', MAJ[0].v);
    } catch {}
    if (v == MAJ[0].v || (!v && !vieux)) return;
    const i = MAJ.findIndex((m) => m.v == v);
    majMontre(MAJ.slice(0, i > 0 ? Math.min(i, 5) : 1), 'Nouveautés', [['ok', "C'est parti", 1]]);
  }
  /* l'appli installée a fini de télécharger une version : on dit ce qu'elle contient */
  let majVu = '';
  async function majPrete() {
    try {
      const x = await (await fetch('maj.js', { cache: 'no-store' })).text(),
        L = JSON.parse(x.slice(x.indexOf('['), x.lastIndexOf(']') + 1)),
        i = L.findIndex((m) => m.v == MAJ[0].v);
      if (L[0].v == MAJ[0].v || L[0].v == majVu) return;
      majVu = L[0].v;
      const f = () => {
        if (mode != 'garage' || Charge.actif || !$('maj').hidden) return setTimeout(f, 3000);
        majMontre(L.slice(0, i > 0 ? i : 1), 'Mise à jour prête', [
          ['non', 'Plus tard'],
          ['go', 'Relancer le jeu', 1],
        ]);
      };
      f();
    } catch (e) {
      console.error(e);
    }
  }
  addEventListener('maj-prete', majPrete);

  /* ---------- sauvegarde, états, boucle ---------- */
  let SD = 0;
  function saveNow() {
    SD = 0;
    try {
      localStorage.setItem(KEY, pack(S));
    } catch {}
  }
  function save() {
    SD = 1;
  }
  addEventListener('pagehide', saveNow);
  addEventListener('visibilitychange', () => {
    if (document.hidden) saveNow();
  });
  const tgt = {};
  function fix() {
    const u = spot == 'usine';
    if (spot == 'remise') {
      tgt.F = S.own.rsol ? 1 : 0.3;
      tgt.W = S.own.rmur ? 1 : 0.22;
      tgt.L = 0.55;
      return;
    }
    tgt.F = u ? (S.own.hsol ? 1 : 0.1) : S.own.sol ? 1 : S.own.vide ? 0.22 : 0;
    tgt.W = u ? (S.own.hmur ? 1 : 0.05) : S.own.murs ? 1 : 0;
    tgt.L = u ? 0.5 : S.own.mob ? 1 : 0;
    G.junk.visible = !S.own.vide;
    G.rig.visible = !!S.own.banc;
  }
  const pState = () =>
    S.frame?.an
      ? wrF(S.frame)
      : S.frame
        ? clamp((S.frame.ty == 'velo' ? 0.72 : 0.97) - S.frame.km / (S.frame.ty == 'velo' ? 900 : 2600), 0.1, 1)
        : 0.5;
  /* partie libre : tout est ouvert, y compris ce qu'une mise à jour vient d'ajouter. Refait à chaque ouverture, sans toucher au reste */
  function comble9(o) {
    if (!o?.libre) return o;
    const m = (k, K) => {
      const q = (o[k] ??= {});
      for (const i of K) if (!q[i]) q[i] = 1;
    };
    m('own', Object.keys(SHOP));
    m('tech', Object.keys(Plus.TREE));
    m(
      'vis',
      Valley.PLACES.map((p) => p.id),
    );
    o.stage = Math.max(o.stage || 0, 4);
    o.rd = null;
    return o;
  }
  function begin(d) {
    S = comble9(relink(d));
    if (S.tech?.opos) S.tech.rota = S.tech.deux = 1;
    for (const t of TY) bride(t);
    if (S.tech?.cera && S.tech.ccer) S.tech.ccar = 1;
    if (!S.va2) {
      S.va2 = 1;
      const vu = new Set(),
        W = (o) => {
          if (!o || typeof o != 'object' || vu.has(o)) return;
          vu.add(o);
          if ((o.va == 2 || o.va == 3) && typeof o.z == 'number') o.va += 2;
          for (const k in o) W(o[k]);
        };
      W(S);
    }
    if (HL) {
      for (const g of FM.values()) World.trash(g);
      HL = null;
      FM.clear();
    }
    TM1.forEach((g) => World.trash(g));
    TM1.clear();
    TP = TSL = null;
    TSK = '';
    {
      const q = CK == 'garage' ? RM : CTX.garage?.RM;
      if (q?.an) {
        World.trash(q.an);
        World.trash(q.root);
        q.grid.removeFromParent();
        q.mark.removeFromParent();
      }
    }
    CTX = {};
    CK = '';
    RB = 0;
    for (const m of MOT) if (typeof m.g != 'function') World.trash(m.g);
    MOT.length = 0;
    BKM = BKF = null;
    RM = null;
    RC = RPM = RP = SP0 = MV = MZ = null;
    RPK = '';
    S.gar ??= gar0();
    if (!S.mas9) {
      S.mas9 = 1;
      for (const e of [S.eng, ...S.park.map((p) => p.eng)])
        if (e?.w) {
          const fou = e.w.t == null;
          for (const k of ['p', 'k', 'b', 'h', 't', 's', 'v']) if (k in e.w && !Number.isFinite(e.w[k])) e.w[k] = 0;
          if (fou) e.w.s = 0;
        }
      for (const t in S.rec || {}) if (S.rec[t] > (['sup', 'mono', 'crea'].includes(t) ? 420 : 240)) delete S.rec[t];
      for (const k of ['last', 'last2']) if (S[k]?.vmax > 240 && !(S[k].hill < 330 && ['sup', 'mono', 'crea'].includes(S.ty))) S[k] = null;
    }
    if (!S.cy9) {
      S.cy9 = 1;
      for (const t of TYX) {
        const d = S.draft?.[t],
          n = Sim.full(t, {});
        if (d && d.cy == 1 && n.cy > 1 && S.frame?.ty != t)
          for (const k of ['cy', 'cf', 'sp', 'am', 'ep', 'lg', 'wf', 'wr', 'ds', 'ro', 'bi', 'lw', 'tr']) d[k] = n[k];
      }
    }
    if (S.gat == null)
      S.gat = Math.max(
        0,
        ...[...Object.keys(S.gen || {}), ...S.park.map((p) => p.frame.ty), S.frame?.ty].map((t) => TAIL[t] || 0),
        S.libre && S.stage > 3 ? 2 : 0,
      );
    if (BAI) {
      World.trash(BAI.g);
      BAI = null;
    }
    if (S.ter) for (const b of S.ter.b) if (b.k == 'gar') delete b.gl;
    agrPose();
    if (!S.sol) {
      S.sol = 1;
      let c = 0;
      for (const R of lieux()) for (const e of R.e) if (AU(e) && e.id != 1001 && e.id != 1002) c += Remise.K[e.k].c;
      if (c) {
        S.money += c;
        setTimeout(() => say("Plus besoin d'emplacements : tes véhicules se rangent à même le sol. Remboursé : " + eur(c) + '.', 0, 8000), 1500);
      }
    }
    S.mods ??= {};
    useCtx(spot == 'remise' && S.rem ? 'remise' : 'garage');
    for (const k of ['rl', 'rr', 'ads', 'log']) S[k] ??= [];
    JOBS.length = SQ.length = 0;
    WAIT = 0;
    JE++;
    shotTick.w = 0;
    shotTick.l = null;
    GQ = null;
    RG = 0;
    deliver.w = shipCtr.w = repBack.w = adTick.w = salGo.w = 0;
    if (S.prj) S.prj.run = null;
    if (S.prest && !S.prest.o) S.prest = null;
    S.exp ??= {};
    S.rl = S.rl.filter((q) => q.set);
    INT = null;
    IR = null;
    FXM = null;
    CND = null;
    for (const q of VBS.values()) World.trash(q.g);
    VBS.clear();
    stock();
    QA = '';
    land();
    fsync();
    $('met').hidden = !S.met;
    if (S.eng && !Array.isArray(S.eng.todo)) S.eng = null;
    for (const k of S.board) if (!CL(k)) S.board = S.board.filter((x) => x != k);
    trimC();
    tab = '';
    spot = 'garage';
    sub = 'regler';
    psel = pinSel = sel = tool = null;
    UN = [];
    G.setCups(cupsN());
    fix();
    for (const k in tgt) state[k].value = tgt[k];
    showPins();
    rebuild();
    draw();
    size();
  }
  let last = 0,
    acc = 0,
    rf = 0,
    ft = 0,
    fc = 0,
    low = 0;
  function frame(dt) {
    loupe(performance.now());
    World.chaud(mode == 'route' && D?.e ? D.e.Tb : 20);
    S.t += dt;
    if (S.libre) libTick();
    if (S.dp) desTick(dt);
    weather(dt);
    news(dt);
    seek(dt);
    if ((S.dc = (S.dc || 0) - dt) < 0) {
      S.dc = 2;
      defs();
      fsync();
      if (S.cir?.pub && hasB('cir')) {
        if (!CDR) cirG(S.cir.P || CP0);
        S.money += cirR() / 30;
      }
      if (S.biz.refuge) S.money += (3 + S.rep * 0.12) * 2;
      for (const F of S.facs || []) {
        const d = (F.gain - (F.g0 ?? F.gain)) * 30;
        F.gr = (F.gr ?? d) * 0.94 + d * 0.06;
        F.g0 = F.gain;
      }
      if (tab == 'toutes' && !$('pan').matches(':active')) draw();
      S.st.cad = Math.max(
        S.st.cad || 0,
        (S.facs || []).reduce((a, F) => a + (F.last || []).filter((q) => S.t - q[0] < 60).length, 0),
      );
      if (hasB('sie')) {
        if (S.rep < (S.rep0 || 0)) S.rep = S.rep0 - (S.rep0 - S.rep) * 0.3;
        S.rep0 = S.rep;
      }
    }
    if (S.rch.length) {
      rdTick();
      const f9 = S.rch.find((q) => S.t > q.end);
      if (f9) rdEnd(f9.id);
    }
    if (S.prest && S.t > S.prest.end) {
      if (S.prest.o) lendBack();
      else if (!JOBS.length && !WAIT) S.prest = null;
    }
    if (S.lab && S.t > S.lab.end) labEnd();
    follow();
    redTick(dt);
    ecuTick(dt);
    magTick(dt);
    rapTick(dt);
    agrTick();
    atTick();
    pisteTick(dt);
    encTick(dt);
    ancTick(dt);
    repTick();
    saleTick(dt);
    remTick(dt);
    repSeek(dt);
    mecTick(dt);
    adTick(dt);
    if (S.facs) facStep(dt);
    terTick(dt);
    gossip(dt);
    Snd.tick();
    acc += dt;
    if (SD) SD += dt;
    if (acc > 12 || SD > 2.5) {
      acc = 0;
      SD = 0;
      (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(saveNow, { timeout: 900 });
    }
    runJobs(mode == 'route' ? 1.5 : 3);
    if (mode == 'garage' && (SQ.length || shotTick.l) && (frame.q = !frame.q)) shotTick();
    if (mode == 'route') return drive(dt);
    if ((tab == 'carnet' && SG.carnet == 'rech') || tab == 'salle') {
      rdVu();
      if ((frame.r = (frame.r || 0) + dt) > 1) {
        frame.r = 0;
        if (frame.sv != Math.floor(S.sv) && $('pan').querySelector('.tree') && !P.size) {
          frame.sv = Math.floor(S.sv);
          draw();
        }
      }
    }
    const j = $('wait'),
      p = S.prest || S.lab;
    if (j && p) j.style.width = 100 - ((p.end - S.t) / (S.prest ? 60 : p.dur)) * 100 + '%';
    rf += dt;
    if (rf > 1.5) {
      rf = 0;
      $('arg').textContent = infi() ? '∞ €' : eur(S.money);
      lieu();
      if ((tab == 'poste' || (tab == 'mec' && bays().some((e) => e.j)) || (tab == 'usine' && sel)) && !P.size && !$('pan').matches(':active')) draw();
      else if (home() && spot == 'usine' && !P.size) hots();
    }
    {
      const q = 1 - Math.exp(-dt * 8);
      OX += (TX - OX) * q;
      OY += (TY0 - OY) * q;
      cam.setViewOffset(W, HH, OX, OY, W, HH);
    }
    glide(dt);
    const k = 1 - Math.exp(-dt * (P.size ? 20 : 7));
    C.t.lerp(Q.t, k);
    for (const q of ['a', 'p', 'd']) C[q] += (Q[q] - C[q]) * k;
    camSet();
    for (const q in tgt) state[q].value += (tgt[q] - state[q].value) * (1 - Math.exp(-dt * 1.6));
    if (visiting()) {
      visDraw(dt);
      return placeHots();
    }
    if (spot == 'buro') {
      buroDraw(dt);
      return placeHots();
    }
    if (spot == 'int') {
      intDraw(dt);
      return placeHots();
    }
    if (spot == 'terrain' && S.ter) {
      terDraw(dt);
      if ((terDraw.h = (terDraw.h || 0) - dt) < 0) {
        terDraw.h = 3;
        if (home() && ZC().b.some((b) => !doneB(b))) hots();
        if (tab == 'lot' && TSL?.t1 && !$('pan').matches(':active')) draw();
      }
      return placeHots();
    }
    if (spot == 'remise' && S.rem) {
      drawRem(dt);
      motTick(dt);
      return placeHots();
    }
    if (spot == 'usine' && S.fac) {
      if (tab == 'toutes' && (paintTot.t = (paintTot.t || 0) - dt) < 0) {
        paintTot.t = 0.12;
        paintTot();
      }
      drawHall(dt);
      return placeHots();
    }
    state.P.value = pState();
    World.wx.mud.value = S.frame?.mud || 0;
    World.dent(World.wx, S.frame?.dg, S.frame?.ty);
    World.wx.wet.value = 0;
    {
      const n = night(),
        dt2 = tab && tab != 'essai' ? n * 0.45 : n;
      World.SUN.u.wet.value = rainK();
      R.toneMappingExposure = G.look((state.F.value + state.W.value + state.L.value) / 3, dt2);
    }
    G.tick(dt, S.t);
    if (be) {
      ex += ((tab == 'atelier' && !S.eng?.todo.length ? 0.72 : 0) - ex) * k;
      if (gh) for (const q in gh.parts) place(gh.parts[q]);
      for (const q in be.parts) {
        const o = be.parts[q];
        o.k += ((S.eng?.todo.includes(q) ? 1 : 0) - o.k) * (1 - Math.exp(-dt * 11));
        place(o);
        if (S.eng?.todo.includes(q) && !calm) o.position.y += Math.sin(S.t * 2 + o.ex.x * 9 + o.ex.y * 5) * 0.015;
      }
    }
    if (bk) bk.visible = !S.prest || !!BKM;
    G.vb.visible = !!bk && !S.prest;
    {
      const td = S.eng?.todo.length;
      SHD -= dt;
      G.sun.shadow.needsUpdate =
        (SHD > 0 && (performance.now() - DOI9 > 260 || (NOM9 = (NOM9 + 1) % 9) == 0)) || (!!be && !!td) || (!!be && ex > 0.01 && ex < 0.71);
    }
    garDraw();
    motTick(dt);
    bancTick(dt);
    essTick(dt);
    presTick(dt);
    people(dt);
    mecVu(dt);
    fluxVu(dt);
    compVu();
    plans();
    wallTools();
    if (!FX.off) FX.render(G.scene, cam, { rad: 0.85, ka: 1.25, sat: 1.14, kb: 0.32, th: 2.1, t: S.t, vg: 0.34 });
    movePts();
    placeHots();
  }
  /* cadence fixe : 30 images par seconde, le même pas de temps à chaque fois.
   la qualité d'un lieu est décidée d'après les retards mesurés, et ne change que pendant un fondu */
  const LV = TOUCH
    ? [
        [2, 1.5],
        [2, 1.25],
        [1, 1.25],
        [1, 1],
        [0, 1],
      ]
    : [
        [3, 2],
        [3, 1.5],
        [2, 1.5],
        [2, 1.25],
        [1, 1.25],
        [1, 1],
        [0, 1],
      ];
  let QL = {};
  try {
    QL = JSON.parse(localStorage.getItem('garage-q')) || {};
  } catch {}
  FX.ms = TOUCH ? 2 : 4;
  const scK = () => (mode == 'route' ? (D.free ? 'vallee' : 'route') : spot || 'garage');
  let QA = '',
    LT = { n: 0, l: 0, f: 0 };
  function applyQ(k = scK()) {
    const [q, p] = LV[Math.min(LV.length - 1, QL[k] || 0)],
      pr = Math.min(devicePixelRatio, p),
      id = q + ',' + pr + ',' + S.gfx;
    LT = { n: 0, l: 0, f: 0 };
    if (id == QA) return;
    QA = id;
    FX.q = S.gfx >= 0 ? S.gfx : q;
    if (PR != pr) {
      PR = pr;
      R.setPixelRatio(PR);
      size();
    }
  }
  function pace(late) {
    if (document.hidden) return;
    LT.n++;
    if (LT.n < 45) return;
    if (late) LT.l++;
    if (LT.n < 240) return;
    const k = scK(),
      f = LT.l / 195;
    LT = { n: 44, l: 0, f: LT.f };
    if (f > 0.14 && (QL[k] || 0) < LV.length - 1) {
      const bad = f > 0.6;
      if (!LT.f || bad) {
        QL[k] = (QL[k] || 0) + (bad ? 2 : 1);
        LT.f = 1;
        try {
          localStorage.setItem('garage-q', JSON.stringify(QL));
        } catch {}
        if (bad) {
          const F = $('fade');
          F.classList.remove('go');
          void F.offsetWidth;
          F.classList.add('go');
          applyQ(k);
        }
      }
    }
  }
  const MS = { n: 0, c: 0, m: 0, t: 0, l: 0 };
  function meter(t, ms, late) {
    if (!S.met) return;
    MS.n++;
    MS.c += ms;
    MS.m = Math.max(MS.m, ms);
    if (late) MS.l++;
    if (t - MS.t < 1000) return;
    $('met').textContent =
      `${Math.round((MS.n * 1000) / (t - MS.t))} i/s, ${MS.l} en retard · CPU ${num(MS.c / MS.n, 1)} ms (max ${num(MS.m, 0)}) · ${FX.q ? FX.calls : R.info.render.calls} appels · ${Math.round((FX.q ? FX.tris : R.info.render.triangles) / 1000)} k triangles · qualité ${FX.q} · ${Threads.on ? 1 + Threads.on + ' threads' : '1 thread'} · ${R.domElement.width}×${R.domElement.height}`;
    MS.n = MS.c = MS.m = MS.l = 0;
    MS.t = t;
  }
  function loop(t) {
    requestAnimationFrame(loop);
    if (Charge.actif) {
      last = t;
      return;
    }
    const st = S.fps == 60 ? 1000 / 60 : 1000 / 30,
      el = t - last;
    if (el < st - 3.6) return;
    last = t;
    const late = el > st * 1.45,
      dt = el < st * 1.2 ? st / 1000 : Math.min(mode == 'route' ? 0.1 : 0.05, el / 1000),
      a = performance.now();
    frame(dt);
    const ms = performance.now() - a;
    meter(t, ms, late);
    pace(late);
  }
  let sv = null;
  try {
    sv = JSON.parse(localStorage.getItem(KEY));
  } catch {}
  new ResizeObserver(size0).observe($('stage'));
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => S);
  document.fonts?.load('700 40px Caveat').then(showPins, () => {});
  const boot = async (d) => {
    const v = Charge.pret;
    if (v) {
      Charge.p(0.68, 0.74);
      await Charge.deux();
    }
    begin(upgrade(d) || upgrade(sv) || START());
    last = performance.now();
    applyQ();
    if (location.hash == '#test') return;
    if (v) {
      Charge.p(0.74, 0.93);
      await Charge.deux();
      await chauffe(G.scene, cam);
      Charge.p(0.93, 0.97);
      await Charge.deux();
      frame(0.033);
      Charge.p(0.97, 1);
      await Charge.deux();
      frame(0.033);
      Threads.start();
    }
    requestAnimationFrame(loop);
    if (v) await Charge.off();
    else setTimeout(Threads.start, 400);
    majDebut(!!(d || sv));
  };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  window.TEST = {
    showV9: (x) => showV(x),
    rivSet,
    grille,
    mkAd9: mkAd,
    mkRep9: rgen,
    get G() {
      return G;
    },
    agrPose9: () => {
      agrPose();
      garHome();
    },
    rebuild9: () => {
      BKM = null;
      rebuild();
    },
    bkBox9: () => {
      const b = new THREE.Box3().setFromObject(bk);
      return [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y, bk.scale.x].map((v) => +v.toFixed(2)).join(' ');
    },
    encTick9: encTick,
    xPose9: (k, n) =>
      S.fac.e
        .filter((e) => Fac.EX(e.k))
        .forEach((e) => {
          const q = xv(e),
            d = Fac.vd(k);
          q.kd = d[4];
          for (let i = 0; i < n; i++) xPose(q, k, d);
        }),
    R9: R,
    cote9: cote,
    ancV9: ancV,
    pieces9: (ty, w) => Object.keys(w).reduce((a, k) => a + (w[k] > 0.18 && PIECE[k] ? pc(ty, k) : 0), 0),
    okKey,
    modUI,
    mOk,
    pisteTick,
    fsync,
    D: () => D,
    OV,
    shift9: shift,
    garBuy,
    garHome,
    lims9: lims,
    bays,
    mecTick,
    mNon,
    mDevis,
    mCands,
    repPark,
    TRM,
    get RI() {
      return RI;
    },
    capC,
    capR,
    trimC,
    arrive,
    meuble,
    BG,
    bOk,
    get BU() {
      return BU;
    },
    envoie9,
    lisG,
    pressG,
    get IMP() {
      return IMP;
    },
    set IMP(v) {
      IMP = v;
    },
    upgrade9: (d) => upgrade(d),
    encTick,
    ancTick,
    ANC,
    ancK,
    worth9: (p) => worth(p),
    gat,
    tient,
    agrTick,
    agrPose,
    magTick,
    magEss,
    GAR9,
    rapTick,
    findB,
    get OPTI() {
      return OPT;
    },
    ecu,
    ecuTick,
    ecuBack,
    pilNew,
    chrono,
    refT,
    lapSim,
    cirKo,
    cirNote,
    get CDR() {
      return CDR;
    },
    set CDR(v) {
      CDR = v;
    },
    choc,
    dmg,
    get RV9() {
      return RV;
    },
    get GEN() {
      return GEN;
    },
    ouvert,
    mineT,
    setType,
    TN,
    get FV() {
      return FV;
    },
    get LG() {
      return LG;
    },
    get FM() {
      return FM;
    },
    GLD,
    get sel() {
      return sel;
    },
    get UN() {
      return UN;
    },
    get rcam() {
      return rcam;
    },
    get QU() {
      return QU;
    },
    LPE,
    SET,
    SHOP,
    okKey,
    ARC,
    arcWhy,
    mOk,
    whyNot,
    modUI,
    arcUI,
    modsOf,
    prods,
    setM,
    terTick,
    get CK() {
      return CK;
    },
    get RV() {
      return RV;
    },
    inSlot,
    slotOf,
    solLibre,
    get MV() {
      return MV;
    },
    BA,
    prendre,
    yard,
    garBuy,
    showV,
    stock,
    parkIt,
    unpark,
    useCtx,
    get bk() {
      return bk;
    },
    get be() {
      return be;
    },
    get gh() {
      return gh;
    },
    get WAIT() {
      return WAIT;
    },
    rebuildEng,
    shotTick,
    runJobs,
    JOBS,
    SQ,
    repTake,
    repBack,
    move,
    later,
    qualA,
    share,
    freshK,
    modelT,
    salon,
    PRJ,
    tryP,
    EXP,
    fit,
    OPT,
    enter,
    toSite,
    lotOf,
    ZC,
    valleyB,
    musV,
    get INT() {
      return INT;
    },
    applyQ,
    get QL() {
      return QL;
    },
    saveNow,
    selHall,
    terTick,
    facStep,
    pinOf,
    hasB,
    WAGE,
    relink,
    pack,
    get TR() {
      return TR;
    },
    get TP() {
      return TP;
    },
    know,
    research,
    chS,
    champ,
    wrecks,
    defs,
    seek,
    DEF,
    track,
    SG,
    stock,
    showV,
    mkAd,
    rgen,
    worth,
    cote,
    get RM() {
      return RM;
    },
    rainK,
    snowK,
    nightT,
    get WR() {
      return WR;
    },
    endRide,
    roam,
    goTo,
    OV,
    Q,
    C,
    setDraft,
    cam,
    scr,
    get HL() {
      return HL;
    },
    openTab,
    get tab() {
      return tab;
    },
    get spot() {
      return spot;
    },
    night,
    get VW() {
      return VW;
    },
    get VT() {
      return VT;
    },
    target,
    R,
    get S() {
      return S;
    },
    D,
    frame,
    begin,
    START,
    upgrade,
    go: goTab,
    ACT,
    fix,
    state,
    tgt,
    draw,
    rebuild,
    look,
    get RD() {
      return RD;
    },
  };
}
