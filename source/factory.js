/* Logique d'usine : tout est calculé sans physique, donc sans dépendre de l'affichage. */
const Fac = (() => {
  const DIR = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  const K = {
    belt: { n: 'Convoyeur', c: 45, s: 1 },
    src: { n: 'Réception', c: 300, t: 7, w: 0.3, g: 0, d: 'Achète la matière et la dépose sur le convoyeur.' },
    haut: {
      n: 'Haut fourneau',
      c: 9500,
      t: 9,
      w: 1,
      i: ['fer', 'char'],
      o: 'acier',
      g: 0,
      d: "Minerai de fer + charbon → acier. Bien moins cher que l'acier acheté. Amène chaque matière par un côté différent.",
    },
    elco: { n: 'Électrolyse', c: 12000, t: 9, w: 2.5, i: ['bau'], o: 'alu', g: 0, d: 'Bauxite → aluminium. Gourmande en énergie.' },
    mel: {
      n: 'Mélangeur',
      c: 5200,
      t: 8,
      w: 0.8,
      i: ['latex', 'char'],
      o: 'caou',
      g: 0,
      d: 'Latex + noir de carbone → caoutchouc. Amène chaque matière par un côté différent.',
    },
    fond: { n: 'Fonderie', c: 1800, t: 12, w: 1, i: ['alu'], o: 'bloc', d: 'Coule le bloc moteur, en aluminium ou en fonte selon le modèle.' },
    tour: { n: 'Tour', c: 1600, t: 12, w: 1, h: 1, i: ['acier'], o: 'vil', d: 'Acier → vilebrequin.' },
    presse: { n: 'Presse', c: 1700, t: 13, w: 1, i: ['acier'], o: 'chas', d: 'Forme le châssis dans la matière choisie sur le modèle.' },
    emb: {
      n: 'Emboutissage',
      c: 38000,
      t: 14,
      w: 1.5,
      h: 1,
      i: ['acier'],
      o: 'pan',
      d: 'Tôle ou fibre → panneaux de carrosserie, avec le moule du modèle. Obligatoire pour les voitures.',
    },
    moule: { n: 'Moule à pneus', c: 1300, t: 11, w: 1, i: ['caou'], o: 'pneu', d: 'Caoutchouc → pneus.' },
    mot: { n: 'Montage moteur', c: 2600, t: 15, w: 1, h: 1, i: ['bloc', 'vil'], o: 'moteur', d: 'Bloc + vilebrequin → moteur.' },
    cab: { n: 'Cabine de peinture', c: 8500, t: 10, w: 1, h: 1, i: ['veh'], o: 'veh', d: 'Peint le véhicule fini. Il se vend 14 % plus cher.' },
    fin: {
      n: 'Assemblage final',
      c: 4200,
      t: 20,
      w: 1,
      h: 1,
      i: ['moteur', 'chas', 'pneu'],
      o: 'veh',
      d: 'Moteur + châssis + pneus → véhicule. Un modèle électrique reçoit aussi sa batterie, un modèle à hydrogène sa pile.',
    },
    bob: {
      n: 'Bobineuse',
      c: 3400,
      t: 11,
      w: 0.8,
      i: ['cu'],
      o: 'sta',
      d: 'Fil de cuivre → stator, pour les moteurs électriques. Sans elle, les stators sont achetés tout faits, deux fois et demie plus cher.',
    },
    lbat: {
      n: 'Ligne de batteries',
      c: 9800,
      t: 13,
      w: 1.4,
      h: 1,
      i: ['cel'],
      o: 'bat',
      d: 'Assemble les cellules en batterie. Sans elle, chaque batterie est achetée toute faite, presque deux fois plus cher.',
    },
    lpil: {
      n: 'Atelier de piles',
      c: 14500,
      t: 16,
      w: 1.6,
      h: 1,
      i: ['plaq'],
      o: 'pil',
      d: "Empile plaques et membranes, puis monte les bouteilles d'hydrogène. Sans lui, chaque pile est achetée toute faite, presque deux fois plus cher.",
    },
    ctrl: { n: 'Contrôle qualité', c: 4800, t: 6, w: 0.5, i: ['veh'], o: 'veh', d: 'Arrête les véhicules défectueux avant le client.' },
    exp: {
      n: 'Expédition',
      c: 700,
      t: 3,
      w: 0.2,
      i: ['veh'],
      d: 'Vend les véhicules finis. Taillée pour les deux-roues : une voiture y passe trois fois moins vite.',
    },
    expg: {
      n: 'Grand quai',
      c: 5200,
      t: 4,
      w: 0.5,
      s: 3,
      i: ['veh'],
      d: 'Expédition pour voitures, camions et bus, à leur vraie taille. Prend 3 × 3 cases.',
    },
    split: { n: 'Répartiteur', c: 380, s: 1, d: 'Partage ce qui arrive entre devant, gauche et droite.' },
    stock: { n: 'Entrepôt', c: 2600, w: 0.1, d: "Garde jusqu'à 40 pièces, puis les rend dans l'ordre. Absorbe les à-coups." },
    sol: { n: 'Panneaux solaires', c: 6500, w: 0, d: "Jusqu'à cinq unités d'énergie en plein jour, presque rien sous la pluie, rien la nuit." },
    tri: { n: 'Trieur', c: 520, s: 1, d: 'Envoie sur le côté ce que tu choisis et laisse passer le reste tout droit.' },
    cross: {
      n: 'Croisement',
      c: 160,
      s: 1,
      d: 'Pose-le sur un convoyeur : une autre ligne peut alors le traverser. Chaque pièce ressort en face, sans se mélanger.',
    },
    pass: { n: 'Passage au sol', c: 90, s: 1, d: 'Le convoyeur plonge au ras du sol : ouvriers et chariots passent par-dessus.' },
    all: { n: 'Allée peinte', c: 12, s: 1, w: 0, d: 'Les ouvriers y marchent moitié plus vite. Les chariots autonomes ne roulent que là-dessus.' },
    pal: {
      n: 'Zone de palettes',
      c: 650,
      w: 0,
      d: "Garde jusqu'à 60 unités d'une matière. Se fait livrer par camion : 20 % moins cher, mais il faut attendre.",
    },
    rac: { n: 'Rayonnage', c: 900, w: 0, d: "Garde 48 composants de toutes sortes. Les porteurs y déposent le surplus et s'y servent." },
    bac: { n: 'Bac', c: 160, s: 1, w: 0, d: "Huit composants, à portée de main d'une machine." },
    lab: {
      n: "Laboratoire d'essais",
      c: 7500,
      t: 45,
      w: 1,
      h: 1,
      i: ['moteur'],
      d: "Un technicien pousse tes moteurs jusqu'à la casse. Chaque moteur détruit rapporte du savoir.",
    },
    labm: {
      n: 'Labo des matières',
      c: 5200,
      t: 30,
      w: 0.6,
      h: 1,
      i: ['acier'],
      d: "Analyse des échantillons d'acier. Tant qu'il travaille, l'usine sort deux fois moins de pièces ratées.",
    },
    pau: { n: 'Salle de pause', c: 2200, w: 0.2, d: "Une seule suffit : toute l'équipe va un peu plus vite." },
    qd: { n: 'Quai de départ', c: 3400, w: 0, d: "Un camion part dès qu'un quai d'arrivée d'un autre atelier attend la même chose." },
    qa: { n: "Quai d'arrivée", c: 3400, w: 0, d: 'Commande un camion quand il se vide, auprès des quais de départ des autres ateliers.' },
    arm: {
      n: 'Armoire de pièces',
      c: 900,
      s: 1,
      w: 0,
      d: 'Garde des courroies, des roulements et des moteurs électriques. Sans elle, chaque panne attend une pièce achetée au prix fort.',
    },
    elec: { n: 'Groupe électrogène', c: 1500, w: 0, d: 'Six unités de courant de plus sur le réseau, partagé par tous tes ateliers.' },
  };
  const base = (k) => {
      const i = k.indexOf('@');
      return i < 0 ? k : k.slice(0, i);
    },
    tag = (k) => {
      const i = k.indexOf('@');
      return i < 0 ? '' : k.slice(i + 1);
    },
    LAB = {};
  const NM0 = {
      alu: 'aluminium',
      acier: 'acier',
      caou: 'caoutchouc',
      bloc: 'blocs',
      vil: 'vilebrequins',
      chas: 'châssis',
      pneu: 'pneus',
      moteur: 'moteurs',
      veh: 'véhicules',
      fer: 'minerai de fer',
      char: 'charbon',
      bau: 'bauxite',
      latex: 'latex',
      fibre: 'fibre et résine',
      pan: 'panneaux',
      cu: 'fil de cuivre',
      cel: 'cellules',
      plaq: 'plaques et membranes',
      sta: 'stators',
      bat: 'batteries',
      pil: 'piles à hydrogène',
    },
    NE = { bloc: 'carters', vil: 'rotors', moteur: 'moteurs électriques' },
    NM = new Proxy(NM0, {
      get: (o, k) =>
        typeof k != 'string' || k in o || !k.includes('@')
          ? NE[k] && !M.L && M.set && Sim.elec(M.set)
            ? NE[k]
            : o[k]
          : (NE[base(k)] && M.by[tag(k)] && Sim.elec(M.by[tag(k)].set) ? NE[base(k)] : o[base(k)]) + (LAB[tag(k)] ? ' « ' + LAB[tag(k)] + ' »' : ''),
    });
  const MAT = { alu: 4, acier: 3, caou: 2, fer: 0.9, char: 0.5, bau: 1.2, latex: 0.7, fibre: 6, cu: 4, cel: 3, plaq: 6 },
    MOULD = 45,
    TM = Sim.TT({ velo: 1, mob: 2.2, moto: 6.5, auto: 30 }, 'p'),
    SLOW = Sim.TT({ velo: 1, mob: 1.05, moto: 1.2, auto: 1.5 }, 's'),
    PRICE = Sim.TT({ velo: 95, mob: 220, moto: 560, auto: 2400 }, 'p'),
    WG = Sim.TT({ velo: 1, mob: 1.7, moto: 4, auto: 11 }, 'S'),
    PAY = { op: 11, po: 8, lab: 18, mt: 13 },
    OLD = {
      'belt': 5,
      'src': 120,
      'haut': 1400,
      'elco': 1700,
      'mel': 700,
      'fond': 450,
      'tour': 380,
      'presse': 420,
      'emb': 2400,
      'moule': 300,
      'mot': 700,
      'cab': 1100,
      'fin': 1200,
      'ctrl': 600,
      'exp': 200,
      'expg': 1500,
      'split': 60,
      'stock': 380,
      'sol': 900,
      'elec': 350,
      'arm': 200,
    };
  const make = (w = 18, h = 12) => ({
    w,
    h,
    staff: 0,
    por: 0,
    eq: [],
    mould: {},
    set: 0,
    e: [],
    pin: null,
    n: 0,
    dem: 1,
    bad: 0,
    ret: 0,
    gain: 0,
    log: [],
  });
  const size = (k) => K[k].s || 2,
    B = (k) => k == 'belt' || k == 'split' || k == 'cross' || k == 'pass' || k == 'tri',
    store = (k) => k == 'rac' || k == 'bac' || k == 'stock',
    CAPA = { rac: 48, bac: 8, stock: 40 };
  const IX = new WeakMap();
  const ix = (F) => IX.get(F) || (index(F), IX.get(F));
  const index = (F) => {
    const map = new Map();
    for (const e of F.e) {
      const s = size(e.k);
      for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) map.set(e.x + i + F.w * (e.y + j), e);
    }
    IX.set(F, { map, fl: new Map(), n: F.w * F.h });
  };
  const at = (F, x, y) => (x < 0 || y < 0 || x >= F.w || y >= F.h ? undefined : ix(F).map.get(x + F.w * y));
  const free = (F, k, x, y, skip) => {
    const s = size(k);
    for (let i = 0; i < s; i++)
      for (let j = 0; j < s; j++) {
        if (x + i < 0 || y + j < 0 || x + i >= F.w || y + j >= F.h) return false;
        const o = at(F, x + i, y + j);
        if (o && o !== skip) return false;
      }
    return true;
  };
  let uid = 1;
  const add = (F, k, x, y, r, m) => {
    const e = { k, x, y, r, s: 1, p: 0, pc: K[k].c };
    if (B(k)) e.it = [];
    else {
      e.inv = {};
      e.out = [];
    }
    if (k == 'src' || k == 'pal') e.m = m || 'acier';
    if (k == 'pal') e.n = 0;
    if (k == 'qd' || k == 'qa') e.m = m || 'moteur';
    if (k == 'all') {
      delete e.inv;
      delete e.out;
    }
    F.e.push(e);
    index(F);
    return e;
  };
  const remove = (F, e) => {
    F.e.splice(F.e.indexOf(e), 1);
    index(F);
    const T = CR.get(F);
    if (T) for (const w of T.L) if (w.a === e || w.b === e || w.m === e) drop(w);
  };
  /* les matières choisies sur le modèle décident de ce que chaque machine attend */
  /* L : liste des modèles quand l'atelier en fabrique plusieurs. Chaque composant porte alors le nom de son modèle : bloc@12 */
  let M = { ty: null, set: null, L: null, by: {}, X: null };
  const matOf = (v) => ['acier', 'alu', 'fibre'][v | 0],
    inp = (k, m = M) => {
      const s = m.set,
        hv = M.hv || {};
      if (s) {
        if (k == 'mot' && Sim.elec(s) && hv.bob) return ['bloc', 'vil', 'sta'];
        if (k == 'fond') return [s.mb === 0 ? 'acier' : 'alu'];
        if (k == 'presse') return [matOf(s.mf)];
        if (k == 'emb') return [matOf(s.mc)];
        if (k == 'fin')
          return [
            'moteur',
            'chas',
            'pneu',
            ...(Sim.car(m.ty) ? ['pan'] : []),
            ...(s.en == 1 && hv.lbat ? ['bat'] : s.en == 2 && hv.lpil ? ['pil'] : []),
          ];
      }
      return K[k].i;
    };
  /* la vraie taille des véhicules finis : échelle, longueur, largeur, hauteur (m), et comment ils partent */
  const VD = {
      velo: [0.52, 1.88, 0.55, 0.98, 'plat'],
      mob: [0.53, 1.81, 0.55, 1, 'plat'],
      trip: [0.7, 2.48, 1.04, 1.26, 'plat'],
      scoot: [0.56, 1.76, 0.56, 1.24, 'plat'],
      moto: [0.55, 2.09, 0.62, 1.22, 'plat'],
      side: [0.58, 2.2, 1.35, 1.28, 'plat'],
      tond: [1, 1.61, 1, 1.17, 'plat'],
      quad: [1, 2.03, 1.22, 1.11, 'plat'],
      bug: [1, 2.91, 1.7, 1.27, 'pv'],
      auto: [1, 3.75, 1.7, 1.43, 'pv'],
      util: [1, 4.66, 2.11, 2.32, 'seul'],
      trac: [1, 2.83, 1.87, 2.02, 'plat'],
      cam: [1, 4.46, 2.44, 2.42, 'seul'],
      bus: [1, 5.78, 2.42, 2.55, 'seul'],
      camp: [1, 5.1, 2.3, 2.75, 'seul'],
      semi: [0.75, 5.85, 1.75, 2.3, 'seul'],
      sup: [1, 4.27, 1.97, 1.29, 'pv'],
      mono: [1, 3.78, 1.78, 0.98, 'pv'],
      crea: [1, 3.9, 1.75, 1.3, 'pv'],
    },
    TYP = {};
  const tyV = (k) => (base(k) == 'veh' ? TYP[tag(k)] || M.ty || 'velo' : null),
    vd = (k) => VD[tyV(k)] || null,
    grand = (k) => {
      const d = vd(k);
      return !!d && d[1] > 2.6;
    },
    lgV = (k) => {
      const d = vd(k);
      return d ? (d[1] + 0.15) / 1.6 : 0;
    },
    capa = (e, k) => (grand(k) ? { rac: 4, bac: 1, stock: 2 }[e.k] || 1 : CAPA[e.k]),
    EX = (k) => k == 'exp' || k == 'expg';
  /* un véhicule sur un tapis garde sa longueur derrière celui de devant, même s'il est sur la case suivante */
  let FC = null;
  const devant = (e, p, L) => {
    let c = e,
      d = 1 - p;
    const H0 = Math.ceil(L) + 1;
    for (let j = 0; j < H0 && c && FC; j++) {
      if (!B(c.k) || c.k == 'cross' || c.k == 'split' || c.k == 'tri') return false;
      const [[x, y]] = outs(c);
      c = at(FC, x, y);
      if (!c || !B(c.k)) return false;
      for (const q of c.it) if (vd(q.k) && d + q.p < L) return true;
      d += 1;
    }
    return false;
  };
  const COMP = ['bloc', 'vil', 'chas', 'pneu', 'moteur', 'pan', 'sta', 'bat', 'pil'],
    TOOL = 'fond tour presse moule emb mot fin bob lbat lpil'.split(' '),
    OUTIL = 'fond presse moule emb fin'.split(' '),
    ANY = { cab: 'veh', ctrl: 'veh', exp: 'veh', expg: 'veh', lab: 'moteur' };
  const model = (ty, set, L, X) => {
      M = { ty, set, L: L?.length > 1 ? L : null, by: {}, X: X?.length ? X : null, ac: new Map() };
      if (L)
        for (const m of L) {
          M.by[m.id] = m;
          LAB[m.id] = m.n;
        }
      if (M.L) M.tb = M.L.reduce((a, m) => (TM[m.ty] < TM[a] ? m.ty : a), M.L[0].ty);
      return M;
    },
    use = (m) => {
      M = m;
    };
  /* pour quels modèles travaille une machine, et ce qu'il lui faut pour chacun */
  /* à quels modèles sert une machine : la bobineuse aux électriques, la ligne de batteries à ceux qui en portent une */
  const sert = (k, m) =>
      k == 'emb' ? Sim.car(m.ty) : k == 'bob' ? !!m.set && Sim.elec(m.set) : k == 'lbat' ? m.set?.en == 1 : k == 'lpil' ? m.set?.en == 2 : true,
    ELK = (k) => k == 'bob' || k == 'lbat' || k == 'lpil',
    inut = (e) => ELK(e.k) && !(M.L || [M]).some((m) => sert(e.k, m)),
    HVK = ['bob', 'lbat', 'lpil'],
    voir = (F) => {
      const X = ix(F),
        v = (X.hv ??= HVK.reduce((o, k) => ((o[k] = F.e.some((e) => e.k == k)), o), {})),
        q = HVK.map((k) => +v[k]).join('');
      if (M.hk !== q) {
        M.hk = q;
        M.hv = v;
        M.ac?.clear();
      }
    };
  const cands = (e) => {
    if (e.g != null && M.by[e.g]) return [String(e.g)];
    const L = M.L.filter((m) => sert(e.k, m)).map((m) => String(m.id));
    return L.length ? L : [String(M.L[0].id)];
  };
  const rec = (k, g) => (inp(k, M.by[g]) || []).map((i) => (COMP.includes(i) ? i + '@' + g : i));
  const need = (e) => {
    const k = e.k;
    if (!inp(k) || inut(e)) return null;
    if (ANY[k]) return [ANY[k], ...(M.L ? M.L.map((m) => ANY[k] + '@' + m.id) : []), ...((ANY[k] == 'veh' && M.X) || [])];
    if (!M.L) return inp(k);
    const id = k + '|' + (e.g ?? '');
    let a = M.ac.get(id);
    if (!a) M.ac.set(id, (a = [...new Set(cands(e).flatMap((g) => rec(k, g)))]));
    return a;
  };
  const lim0 = () => (M.L ? 5 : 3),
    somme = (o) => {
      let n = 0;
      for (const k in o) n += o[k];
      return n;
    };
  hands = (F) => {
    const n = F.e.filter((e) => K[e.k].h).length;
    return { n, k: n ? 0.45 + 0.55 * Math.min(1, (F.staff + (F.rob || 0)) / n) : 1 };
  };
  function accept(e, k, d) {
    if (!e) return false;
    if (e.k == 'all' || e.k == 'pal' || e.k == 'qa' || e.k == 'pau' || e.k == 'arm') return false;
    if (store(e.k)) return e.out.length < capa(e, k);
    if (e.k == 'qd') return base(k) == e.m && e.out.length < 24;
    if (e.k == 'cross') return !e.it.some((i) => i.d % 2 == d % 2 && (i.d != d || i.p < 0.5));
    if (B(e.k)) {
      if ((e.r + 2) % 4 == d) return false;
      return !e.it.some((i) => i.p < 0.5 || (vd(k) && vd(i.k))) && !(vd(k) && !(e.k == 'tri' || e.k == 'split') && devant(e, 0, lgV(k) - 0.5));
    }
    if (grand(k) && EX(e.k)) return !e.busy && !somme(e.inv);
    const q = need(e);
    if (!q) return false;
    if (ANY[e.k]) return base(k) == ANY[e.k] && somme(e.inv) < 3;
    return (
      q.includes(k) &&
      ((e.inv[k] || 0) < lim0() || (!!M.L && !e.busy && k.includes('@') && !!e.why && e.why.startsWith('Attend') && k !== e.ms && somme(e.inv) < 60))
    );
  }
  const trie = (e, k) => !!e.f && (e.f[0] == '@' ? tag(k) == e.f.slice(1) : base(k) == e.f),
    voie = (e, k) => (trie(e, k) ? (e.r + (e.fl ? 3 : 1)) % 4 : e.r);
  function give(e, it, d) {
    if (store(e.k) || e.k == 'qd') {
      e.out.push({ k: it.k, bad: it.bad, pt: it.pt });
    } else if (B(e.k)) {
      const q = { k: it.k, p: 0, d, bad: it.bad, pt: it.pt };
      if (e.k == 'split') {
        e.n = ((e.n || 0) + 1) % 3;
        q.o = (e.r + [0, 1, 3][e.n]) % 4;
      }
      if (e.k == 'tri') q.o = voie(e, it.k);
      e.it.push(q);
    } else {
      e.inv[it.k] = (e.inv[it.k] || 0) + 1;
      if (it.bad) e.bad = (e.bad || 0) + 1;
      if (it.pt) e.pt = (e.pt || 0) + 1;
    }
  }
  function outs(e) {
    const [dx, dy] = DIR[e.r];
    if (B(e.k)) return [[e.x + dx, e.y + dy]];
    return dx
      ? [
          [dx > 0 ? e.x + 2 : e.x - 1, e.y],
          [dx > 0 ? e.x + 2 : e.x - 1, e.y + 1],
        ]
      : [
          [e.x, dy > 0 ? e.y + 2 : e.y - 1],
          [e.x + 1, dy > 0 ? e.y + 2 : e.y - 1],
        ];
  }
  /* raccords : d'où une case reçoit (sens de circulation à l'entrée), et si quelqu'un prend ce qui en sort */
  const feeds = (F, n, e, d, g = 0) => {
    if (!n || n.k == 'all') return false;
    if (n.k == 'belt' || n.k == 'pass') return n.r == d;
    if (n.k == 'split') return (n.r + 2) % 4 != d;
    if (n.k == 'tri') return d == n.r || d == (n.r + (n.fl ? 3 : 1)) % 4;
    if (n.k == 'cross') return g < 8 && feeds(F, at(F, n.x - DIR[d][0], n.y - DIR[d][1]), n, d, g + 1);
    return (
      !!(K[n.k].o || n.k == 'src' || n.k == 'pal' || n.k == 'qa' || n.k == 'stock') && n.r == d && outs(n).some(([x, y]) => x == e.x && y == e.y)
    );
  };
  const takes = (F, e, d) => {
    const o = at(F, e.x + DIR[d][0], e.y + DIR[d][1]);
    if (!o || o.k == 'all') return false;
    if (o.k == 'cross') return true;
    if (B(o.k)) return (o.r + 2) % 4 != d;
    return !!K[o.k].i || store(o.k) || o.k == 'qd';
  };
  /* une machine de deux cases a son axe entre deux lignes : le tapis se décale d'une demi-case pour arriver au milieu, si la place d'à côté est libre. +1 : vers la droite du sens de marche */
  const axe = (F, e, m, d) => {
    if (!m || B(m.k) || size(m.k) != 2) return 0;
    const [px, py] = DIR[(d + 1) % 4],
      q = Math.sign((m.x + 0.5 - e.x) * px + (m.y + 0.5 - e.y) * py),
      c = at(F, e.x + px * q, e.y + py * q);
    return c === null ||
      (c === undefined && (e.x + px * q < 0 || e.y + py * q < 0 || e.x + px * q >= F.w || e.y + py * q >= F.h)) ||
      (c && c.k != 'all')
      ? 0
      : q;
  };
  const forme = (F, e) => {
    const X = ix(F),
      M1 = (X.fo ??= new Map());
    let f = M1.get(e);
    if (!f)
      M1.set(
        e,
        (f = {
          in: [0, 1, 2, 3].map((d) => (e.k == 'cross' || (e.r + 2) % 4 != d) && feeds(F, at(F, e.x - DIR[d][0], e.y - DIR[d][1]), e, d)),
          go: takes(F, e, e.r),
        }),
      );
    if (f.a == null) {
      f.a = f.b = 0;
      if (e.k == 'belt') {
        const l = (e.r + 1) % 4,
          m = (e.r + 3) % 4,
          nb = [e.r, l, m].filter((d) => f.in[d]);
        if (nb.length < 2) {
          f.dd = nb[0] ?? e.r;
          if (nb.length) f.a = axe(F, e, at(F, e.x - DIR[f.dd][0], e.y - DIR[f.dd][1]), f.dd);
          if (f.go) f.b = axe(F, e, at(F, e.x + DIR[e.r][0], e.y + DIR[e.r][1]), e.r);
        }
      }
    }
    return f;
  };
  /* une case change de nature sans perdre ce qu'elle porte */
  const conv = (F, e, k, r) => {
    e.k = k;
    if (r != null) e.r = r;
    if (k == 'all') delete e.it;
    else {
      e.it ??= [];
      delete e.inv;
      delete e.out;
      for (const i of e.it) {
        if (k == 'split' || k == 'tri') i.o ??= e.r;
        else delete i.o;
        if (k == 'cross' && (i.d == null || i.d % 2 != e.r % 2)) i.d = e.r;
      }
    }
    index(F);
  };
  const move = (F, e, x, y, r) => {
    e.x = x;
    e.y = y;
    if (r != null) e.r = r;
    index(F);
    const T = CR.get(F);
    if (T) for (const w of T.L) if (w.a === e || w.b === e || w.m === e) w.nx = null;
  };
  /* chaque ouvrier a un nom, un caractère et une expérience ; aucun caractère n'est bon partout */
  const TRAIT = {
    rap: ['Rapide', 'Marche et travaille vite, mais rate plus de pièces.', 1.1],
    soi: ['Soigneux', "Peu de défauts, et la machine s'use deux fois moins. Prend son temps.", 1.1],
    cos: ['Costaud', 'Porte une pièce de plus, marche un peu moins vite.', 1.1],
    bav: ['Bavard', 'Ralentit les gens tout autour, mais leur apprend le métier.', 0.85],
    sol: ['Solitaire', "Très efficace à l'écart, mauvais dans la foule.", 1],
    nui: ['Oiseau de nuit', 'En pleine forme la nuit, lent le jour.', 0.95],
    mat: ['Lève-tôt', 'En pleine forme le jour, lent la nuit.', 1],
    app: ['Apprenti', 'Ne sait rien, apprend très vite, coûte peu.', 0.7],
    vet: ['Ancien', "Connaît déjà le métier, n'apprend plus beaucoup, se paie cher.", 1.45],
  };
  const NOMS =
    'Abel Agathe Bruno Camille Dédé Diane Emile Fanny Farid Gisèle Hector Ines Jacky Karima Léon Lina Marcel Mona Nestor Odette Pablo Rachid Rosalie Samir Simone Théa Ugo Violette Walid Yvon Zoé Armand Berthe Cyril Djamila Edgar Flora Gilles Hana Ivan Jeanne'.split(
      ' ',
    );
  const recruit = (r = 'po') => {
    const T = Object.keys(TRAIT),
      t = T[(Math.random() * T.length) | 0];
    return {
      n: NOMS[(Math.random() * NOMS.length) | 0],
      t,
      r,
      z: '',
      sk: t == 'vet' ? 0.6 + Math.random() * 0.2 : t == 'app' ? 0 : Math.round(Math.random() * 25) / 100,
      w: Math.round(TRAIT[t][2] * (0.92 + Math.random() * 0.16) * 100) / 100,
    };
  };
  /* une ancienne équipe sans noms en reçoit un, sans rien perdre */
  const team = (F) => {
    if (!F.eq) {
      F.eq = [];
      const po = Math.min(F.por || 0, F.staff || 0);
      for (let i = 0; i < (F.staff || 0); i++) {
        const p = recruit(i < F.staff - po ? 'op' : 'po');
        p.sk = Math.max(p.sk, F.sk?.[i] || 0);
        F.eq.push(p);
      }
      delete F.sk;
    }
    F.staff = F.eq.length;
    F.por = F.eq.filter((p) => p.r == 'po').length;
    F.mnt = F.eq.filter((p) => p.r == 'mt').length;
    return F.eq;
  };
  const CAT = {
      acier: 'mat',
      alu: 'mat',
      caou: 'mat',
      fibre: 'mat',
      fer: 'mat',
      char: 'mat',
      bau: 'mat',
      latex: 'mat',
      cu: 'mat',
      cel: 'mat',
      plaq: 'mat',
      veh: 'veh',
    },
    cat = (k) => CAT[base(k)] || 'comp';
  const ST = new WeakMap(),
    stat = (e) => {
      let q = ST.get(e);
      if (!q) ST.set(e, (q = { r: 0, b: 0, w: {}, n: 0 }));
      return q;
    };
  /* ouvriers : chaque trajet est calculé sur le plan. Une machine bloque, un convoyeur s'enjambe lentement, une allée peinte va vite */
  const CR = new WeakMap(),
    crew = (F) => {
      let T = CR.get(F);
      if (!T) CR.set(F, (T = { L: [], tk: 0, occ: new Map(), heat: null, links: new Map() }));
      return T;
    },
    drop = (w) => {
      w.st = 'idle';
      w.a = w.b = null;
      w.n = 0;
    };
  const cost = (F, x, y, ag) => {
    const o = at(F, x, y);
    if (ag) return o?.k == 'all' || o?.k == 'pass' ? 1 : 0;
    return !o ? 1 : o.k == 'all' ? 0.5 : o.k == 'pass' ? 0.6 : B(o.k) ? 3.4 : 0;
  };
  /* carte des distances vers une machine, gardée tant que le plan ne change pas */
  function field(F, e, ag) {
    const X = ix(F),
      id = ag ? 'fa' : 'fl',
      M1 = (X[id] ??= new Map());
    let f = M1.get(e);
    if (f) return f;
    if (!ag && !B(e.k)) {
      f = field1(F, e, ag, 1);
      const [dx, dy] = door(F);
      if (f[dx + F.w * dy] < 1e8) {
        M1.set(e, f);
        return f;
      }
    }
    f = field1(F, e, ag, 0);
    M1.set(e, f);
    return f;
  }
  function field1(F, e, ag, sol) {
    const X = ix(F);
    let f;
    f = new Float32Array(X.n).fill(1e9);
    const s = size(e.k),
      q = [];
    for (let i = 0; i < s; i++)
      for (const [x, y] of [
        [e.x + i, e.y - 1],
        [e.x + i, e.y + s],
        [e.x - 1, e.y + i],
        [e.x + s, e.y + i],
      ])
        if (x >= 0 && y >= 0 && x < F.w && y < F.h && cost(F, x, y, ag) && !(sol && cost(F, x, y) > 3)) {
          f[x + F.w * y] = 0;
          q.push(x + F.w * y);
        }
    for (let h = 0; h < q.length; h++) {
      const c = q[h],
        x = c % F.w,
        y = (c / F.w) | 0;
      for (const [dx, dy] of DIR) {
        const X1 = x + dx,
          Y1 = y + dy;
        if (X1 < 0 || Y1 < 0 || X1 >= F.w || Y1 >= F.h) continue;
        const k = cost(F, X1, Y1, ag);
        if (!k) continue;
        const d = f[c] + k,
          n = X1 + F.w * Y1;
        if (d < f[n] - 0.001) {
          f[n] = d;
          q.push(n);
        }
      }
    }
    return f;
  }
  const cellOf = (F, w) => Math.min(F.w - 1, Math.max(0, Math.round(w.x))) + F.w * Math.min(F.h - 1, Math.max(0, Math.round(w.y))),
    near = (F, e, f) => {
      const s = size(e.k);
      let d = 1e9;
      for (let i = -1; i <= s; i++)
        for (let j = -1; j <= s; j++)
          if ((i < 0 || i == s) != (j < 0 || j == s)) {
            const x = e.x + i,
              y = e.y + j;
            if (x >= 0 && y >= 0 && x < F.w && y < F.h) d = Math.min(d, f[x + F.w * y]);
          }
      return d;
    };
  const door = (F) => {
    for (let y = F.h - 1; y >= 0; y--) if (cost(F, 0, y)) return [0, y];
    for (let i = 0; i < F.w * F.h; i++) if (cost(F, i % F.w, (i / F.w) | 0)) return [i % F.w, (i / F.w) | 0];
    return [0, 0];
  };
  /* un pas vers la case voisine la plus proche du but, en évitant les cases déjà occupées */
  function walk(F, T, w, e, dt, v) {
    const f = field(F, e, w.ag),
      c = cellOf(F, w);
    if (w.nx == null) {
      if (f[c] < 0.01) return true;
      if (f[c] > 1e8) {
        const o = at(F, c % F.w, (c / F.w) | 0);
        if (o && !B(o.k) && o.k != 'all') {
          let b = null,
            bd = 1e8;
          for (let i = 0; i < f.length; i++)
            if (f[i] < 1e8) {
              const d = Math.hypot((i % F.w) - w.x, ((i / F.w) | 0) - w.y);
              if (d < bd) {
                bd = d;
                b = i;
              }
            }
          if (b != null) {
            w.x = b % F.w;
            w.y = (b / F.w) | 0;
            return false;
          }
        }
        return null;
      }
      let b = -1,
        bd = 1e9;
      const x = c % F.w,
        y = (c / F.w) | 0;
      for (const [dx, dy] of DIR) {
        const X1 = x + dx,
          Y1 = y + dy;
        if (X1 < 0 || Y1 < 0 || X1 >= F.w || Y1 >= F.h) continue;
        const n = X1 + F.w * Y1;
        if (f[n] >= f[c] + 0.7) continue;
        const d = f[n] + (T.occ.get(n) || 0) * 1.1 + (f[n] >= f[c] ? 1.5 : 0);
        if (d < bd) {
          bd = d;
          b = n;
        }
      }
      if (b < 0) return null;
      w.nx = b % F.w;
      w.ny = (b / F.w) | 0;
      w.nc = b;
    }
    const k = cost(F, w.nx, w.ny, w.ag) || 1,
      jam = (T.occ.get(w.nc) || 0) > (T.occ.get(cellOf(F, w)) && w.nc == cellOf(F, w) ? 1 : 0) ? 0.42 : 1;
    w.jam = jam < 1;
    const d = Math.hypot(w.nx - w.x, w.ny - w.y),
      m = ((v * jam) / k) * dt;
    w.dx = w.nx - w.x;
    w.dy = w.ny - w.y;
    if (m >= d) {
      w.x = w.nx;
      w.y = w.ny;
      w.nx = null;
    } else {
      w.x += (w.dx / d) * m;
      w.y += (w.dy / d) * m;
    }
    w.wk = (w.wk || 0) + Math.min(m, d);
    return false;
  }
  const autoOut = (F, e) =>
      outs(e).some(([x, y]) => {
        const o = at(F, x, y);
        return o && B(o.k) && (o.k == 'cross' || (o.r + 2) % 4 != e.r);
      }),
    fed = (e, k) => e.inv?.[k] || 0;
  function plan(F, T, w) {
    const zo = w.p?.z;
    /* ce qui est disponible, ce qui manque ; les trajets déjà lancés comptent */
    const S1 = [],
      D1 = [],
      tk = new Map(),
      gv = new Map(),
      key = (e, k) => {
        let m = tk.get(e);
        return m?.[k] || 0;
      };
    for (const q of T.L)
      if (q !== w && q.st != 'idle') {
        if (q.a && q.st == 'get') {
          const m = tk.get(q.a) || {};
          m[q.k] = (m[q.k] || 0) + q.n;
          tk.set(q.a, m);
        }
        if (q.b) {
          const m = gv.get(q.b) || {};
          m[q.k] = (m[q.k] || 0) + q.n;
          gv.set(q.b, m);
        }
      }
    const cap = w.ag ? 6 : (F.cap || 1) + (w.p?.t == 'cos' ? 1 : 0),
      lim = Math.max(lim0(), cap);
    for (const e of F.e) {
      if (B(e.k) || e.k == 'all') continue;
      if (e.k == 'pal') {
        if (e.n > key(e, e.m)) S1.push({ e, k: e.m, n: e.n - key(e, e.m), raw: 1 });
        continue;
      }
      if (e.k == 'qd') {
        const g = gv.get(e)?.[e.m] || 0;
        if (e.out.length + g < 24) D1.push({ e, k: e.m, n: 24 - e.out.length - g, p: 3 });
        if (M.L || M.X) {
          const t = COMP.includes(e.m) || e.m == 'veh' ? [...(M.L || []).map((m) => e.m + '@' + m.id), ...((e.m == 'veh' && M.X) || [])] : [];
          for (const k of t) {
            const g2 = gv.get(e)?.[k] || 0;
            if (e.out.length + g2 < 24) D1.push({ e, k, n: 24 - e.out.length - g2, p: 3 });
          }
        }
        continue;
      }
      if (e.out?.length && (store(e.k) || e.k == 'qa' || !autoOut(F, e))) {
        const c = {};
        for (const i of e.out) c[i.k] = (c[i.k] || 0) + 1;
        for (const k in c) {
          const n = c[k] - key(e, k);
          if (n > 0) S1.push({ e, k, n, st: store(e.k), raw: e.k == 'src' });
        }
      }
      const I = store(e.k) || e.k == 'qa' || e.k == 'src' || e.k == 'pau' ? null : need(e);
      if (I)
        for (const k of new Set(I)) {
          const have = fed(e, k) + (gv.get(e)?.[k] || 0);
          if (have < lim) D1.push({ e, k, n: lim - have, p: have < 1 ? 9 : have < 2 ? 5 : 2 });
        }
    }
    let best = null,
      bs = -1e9;
    const c = cellOf(F, w);
    const test = (s, d, p) => {
      if (zo && cat(s.k) != zo) return;
      const fa = field(F, s.e, w.ag),
        fb = field(F, d.e, w.ag),
        d1 = fa[c],
        d2 = near(F, s.e, fb);
      if (d1 > 1e8 || d2 > 1e8) {
        d.e.far = 1;
        return;
      }
      const sc = p - (d1 + d2) * 0.17;
      if (sc > bs) {
        bs = sc;
        best = { a: s.e, b: d.e, k: s.k, n: base(s.k) == 'veh' ? 1 : Math.min(cap, s.n, d.n) };
      }
    };
    for (const d of D1) for (const s of S1) if (s.k == d.k && s.e !== d.e) test(s, d, d.p + (s.st ? -0.4 : 0.6));
    if (!best)
      for (const s of S1)
        if (!s.st && !s.raw && s.e.k != 'qa')
          for (const e of F.e)
            if (store(e.k)) {
              const g = gv.get(e),
                q = capa(e, s.k) - e.out.length - (g ? Object.values(g).reduce((a, b) => a + b, 0) : 0);
              if (q > 0) test(s, { e, n: q }, s.e.out.length);
            }
    return best;
  }
  function people(F, dt, H) {
    const T = crew(F),
      E = team(F),
      posts = F.e.filter((e) => K[e.k].h),
      ops = E.filter((p) => p.r == 'op' && !absent(p)),
      nOp = Math.min(posts.length, ops.length),
      pos = [...ops.slice(nOp), ...E.filter((p) => p.r == 'po' && !absent(p))],
      nPo = pos.length,
      mts = E.filter((p) => p.r == 'mt' && !absent(p)),
      nMt = mts.length,
      nAg = F.agv || 0,
      want = nOp + nPo + nMt + nAg;
    for (const e of F.e) if (e.mt) e.mt = 0;
    while (T.L.length < want) {
      const [x, y] = door(F);
      T.L.push({ x, y, st: 'idle', r: '', wk: 0, id: T.L.length });
    }
    if (T.L.length > want) T.L.length = want;
    if (T.heat?.length != F.w * F.h) T.heat = new Float32Array(F.w * F.h);
    T.hd = (T.hd || 0) + dt;
    if (T.hd > 1) {
      const q = Math.exp(-T.hd / 70);
      T.hd = 0;
      for (let i = 0; i < T.heat.length; i++) T.heat[i] *= q;
      for (const [k, l] of T.links) {
        l.n *= q;
        if (l.n < 0.08) T.links.delete(k);
      }
    }
    T.occ.clear();
    T.L.forEach((w) => {
      const c = cellOf(F, w);
      T.occ.set(c, (T.occ.get(c) || 0) + 1);
      if (w.mv) T.heat[c] += dt * (w.jam ? 2.5 : 1);
    });
    for (const e of posts) {
      e.op = 0;
      e.rb = 0;
      e.pt1 = null;
    }
    const pau = F.e.some((e) => e.k == 'pau') ? 1.12 : 1,
      sp = 1.3 * pau * (F.wv || 1) * (F.mo || 1) * (F.sh == 'j' ? 1.1 : F.sh == 'n' ? 1 : 1 - 0.16 * (F.night || 0)),
      nig = F.night || 0,
      bav = T.L.filter((w) => w.p?.t == 'bav');
    T.tk -= dt;
    const go = T.tk < 0;
    if (go) T.tk = 0.3;
    let pl = 0;
    /* effet du caractère, selon l'heure et le voisinage */
    const form = (w) => {
        const p = w.p;
        if (!p) return 1;
        let k = { rap: 1.25, soi: 0.86, cos: 0.93 }[p.t] || 1;
        if (p.t == 'nui') k = 0.88 + 0.34 * nig;
        if (p.t == 'mat') k = 1.14 - 0.3 * nig;
        if (p.t == 'sol') {
          let n = 0;
          for (const q of T.L) if (q !== w && Math.abs(q.x - w.x) + Math.abs(q.y - w.y) < 3) n++;
          k = n ? Math.max(0.75, 1 - n * 0.1) : 1.25;
        }
        w.near = false;
        for (const b of bav)
          if (b !== w && Math.abs(b.x - w.x) + Math.abs(b.y - w.y) < 3) {
            k *= 0.9;
            w.near = true;
            break;
          }
        return k;
      },
      learn = (w, d) => {
        const p = w.p;
        p.sk = Math.min(1, (p.sk || 0) + d * (F.lr || 1) * (p.t == 'app' ? 2.6 : p.t == 'vet' ? 0.3 : 1) * (w.near ? 1.6 : 1));
      };
    T.L.forEach((w, i) => {
      const r = i < nOp ? 'op' : i < nOp + nPo ? 'po' : i < nOp + nPo + nMt ? 'mt' : 'ag';
      w.p = r == 'op' ? ops[i] : r == 'po' ? pos[i - nOp] : r == 'mt' ? mts[i - nOp - nPo] : null;
      if (w.r != r) {
        w.r = r;
        w.ag = r == 'ag';
        drop(w);
        w.nx = null;
        if (w.ag) {
          const a = F.e.find((e) => e.k == 'all');
          if (a) {
            w.x = a.x;
            w.y = a.y;
          }
        }
      }
      const sk = w.p?.sk || 0,
        fk = go || !w.fk ? (w.fk = form(w)) : w.fk,
        v = r == 'ag' ? 1.9 : sp * (1 + 0.3 * sk) * fk;
      if (F.strike) {
        w.mv = false;
        return;
      }
      if (r == 'op') {
        const e = posts[i];
        if (w.m !== e) {
          w.m = e;
          w.nx = null;
        }
        const a = walk(F, T, w, e, dt, v);
        w.mv = a === false;
        e.acc = a !== null;
        if (a) {
          e.op = (1 + 0.25 * sk) * fk * (F.sh == 'j' ? 1.1 : F.sh == 'n' ? 1 : 1 - 0.16 * nig);
          e.pt1 = w.p.t;
          w.st = 'work';
          w.at = e;
          if (e.run) learn(w, dt / 2700);
        } else w.st = 'go';
        return;
      }
      /* maintenance : va à la machine la plus fatiguée, l'arrête et la remet en état. Les pièces se paient au fil du travail */
      if (r == 'mt') {
        if (w.m && (!F.e.includes(w.m) || (w.pn && !w.m.kp))) {
          w.pn = 0;
          w.m = null;
          w.st = 'idle';
        }
        if (w.m && !w.m.kp && (!F.e.includes(w.m) || w.m.s >= 0.985)) {
          if (w.m.s >= 0.985 && w.st == 'work') {
            w.m.s = 1;
            F.ent = (F.ent || 0) + 1;
          }
          w.m = null;
        }
        if (!w.m) {
          w.mv = false;
          w.st = 'idle';
          if (!go) return;
          const c = cellOf(F, w);
          let b = null,
            bs = F.mth ?? 0.75;
          for (const e of F.e)
            if (e.kp && !e.km && !T.L.some((q) => q !== w && q.r == 'mt' && q.m === e)) {
              const d = field(F, e)[c];
              if (d < 1e8 && d * 0.004 - 2 < bs) {
                bs = d * 0.004 - 2;
                b = e;
              }
            }
          if (!b)
            for (const e of F.e)
              if (e.inv && K[e.k].i && !e.kp && e.s < (F.mth ?? 0.75) && !T.L.some((q) => q !== w && q.r == 'mt' && q.m === e)) {
                const d = field(F, e)[c],
                  sc = e.s + d * 0.004;
                if (d < 1e8 && sc < bs + 0.2) {
                  bs = sc - 0.2;
                  b = e;
                }
              }
          if (!b) return;
          w.m = b;
          w.nx = null;
        }
        const e = w.m,
          a = walk(F, T, w, e, dt, v);
        w.mv = a === false;
        if (a === null) {
          w.m = null;
          return;
        }
        if (!a) {
          w.st = 'go';
          return;
        }
        if (e.kp) {
          w.pn = 1;
          w.st = 'work';
          w.at = e;
          if (piece(F, e, H)) {
            e.ks += (dt / PIE[e.kp][2]) * (1 + 0.7 * sk) * Math.min(1.3, fk);
            learn(w, dt / 500);
          }
          return;
        }
        const q = dt * 0.036 * (1 + 0.7 * sk) * Math.min(1.3, fk),
          c = q * K[e.k].c * 0.05;
        if (!H.pay(c)) {
          w.mv = false;
          return;
        }
        w.st = 'work';
        w.at = e;
        e.mt = 1;
        e.s = Math.min(1, e.s + q);
        learn(w, dt / 700);
        return;
      }
      if (w.st == 'idle') {
        w.mv = false;
        if (!go || pl > 3) return;
        pl++;
        const t = plan(F, T, w);
        if (!t) return;
        Object.assign(w, t, { st: 'get', c: [], la: t.a });
        w.nx = null;
      }
      if (w.wt > 0) {
        w.wt -= dt;
        w.mv = false;
        return;
      }
      const e = w.st == 'get' ? w.a : w.b,
        a = walk(F, T, w, e, dt, v * (w.st == 'put' ? 0.88 : 1));
      w.mv = a === false;
      if (a === null) {
        if (w.st == 'put') {
          const o = F.e.find((q) => store(q.k) && q.out.length < capa(q, w.k) && field(F, q, w.ag)[cellOf(F, w)] < 1e8);
          if (o && o !== w.b) {
            w.b = o;
            return;
          }
        }
        return drop(w);
      }
      if (!a) return;
      w.fx = e;
      if (w.st == 'get') {
        const g = [];
        if (e.k == 'pal') {
          const n = Math.min(w.n, e.n);
          e.n -= n;
          for (let j = 0; j < n; j++) g.push({ k: w.k });
        } else
          for (let j = 0; j < e.out.length && g.length < w.n;)
            if (e.out[j].k == w.k) g.push(...e.out.splice(j, 1));
            else j++;
        if (!g.length) return drop(w);
        w.c = g;
        w.n = g.length;
        w.st = 'put';
        w.wt = 0.55;
        w.nx = null;
        if (r == 'po') learn(w, 0.0011);
      } else {
        const lim = Math.max(lim0(), w.ag ? 6 : F.cap || 1);
        if (store(e.k) || e.k == 'qd' ? e.out.length + w.c.length > (store(e.k) ? capa(e, w.k) : 24) : (e.inv[w.k] || 0) + w.c.length > lim) {
          w.hold = (w.hold || 0) + dt;
          if (w.hold > 4) {
            w.hold = 0;
            const o = F.e.find((q) => q !== e && store(q.k) && q.out.length + w.c.length <= capa(q, w.k));
            if (o) {
              w.b = o;
              w.nx = null;
            }
          }
          return;
        }
        w.hold = 0;
        for (const it of w.c) give(e, it, 0);
        w.c = [];
        w.st = 'idle';
        w.a = w.b = null;
        w.wt = 0.4;
        F.trips = (F.trips || 0) + 1;
        {
          const q = w.la,
            k = q && ix(F).map.get(q.x + F.w * q.y) === q ? q.x + ',' + q.y + '>' + e.x + ',' + e.y + w.k : null;
          if (k) {
            const l = T.links.get(k) || { a: q, b: e, k: w.k, n: 0 };
            l.n++;
            T.links.set(k, l);
          }
        }
      }
    });
    let rb = F.rob || 0;
    for (const e of posts)
      if (!e.op && rb > 0) {
        rb--;
        e.rb = 1;
      }
  }
  const wage1 = (p, lab) => (p.r == 'op' ? (lab ? PAY.lab : PAY.op) : p.r == 'mt' ? PAY.mt : PAY.po) * (p.w || 1),
    wages = (F, ty) => {
      const E = team(F),
        posts = F.e.filter((e) => K[e.k].h);
      let i = 0,
        s = 0;
      for (const p of E) s += wage1(p, p.r == 'op' && posts[i++]?.k.startsWith('lab')) * (p.bl > 0 ? 0.5 : 1);
      return s * (F.sh == 'n' ? 1.6 : F.sh == 'j' && (F.night || 0) > 0.5 ? 0 : 1) * (F.wt || WG[ty] || 1) * (F.wg || 1);
    };
  /* où ça coince : on remonte depuis l'assemblage jusqu'à la vraie cause */
  function diag(F) {
    const P = F.e.filter((e) => K[e.k].o || 'fin mot exp cab ctrl src pal'.includes(e.k)),
      pw = power(F);
    if (!F.e.length) return { t: 'Atelier vide.' };
    if (F.dm) return { t: 'Atelier en plein déménagement : il reprend dès que le chantier est fini.' };
    if (F.off) return { t: 'Atelier fermé.' };
    if (F.strike) return { t: 'Salaires impayés : tout est arrêté.' };
    if (pw.k < 0.97)
      return {
        t: 'Le réseau manque de courant : tout tourne à ' + Math.round(pw.k * 100) + ' %. Ajoute un groupe électrogène, ou des panneaux dehors.',
      };
    const kp = F.e.find((e) => e.kp);
    if (F.dort) return { t: "L'atelier dort jusqu'au matin." };
    if (kp) return { e: kp, t: K[kp.k].n + ', ' + (kp.why || 'en panne').toLowerCase() + '.' };
    const un = F.e.find((e) => K[e.k].h && !e.op && !e.rb && !e.k.startsWith('lab'));
    if (un) return { e: un, t: K[un.k].n + ' sans ouvrier.' };
    const fin = F.e.filter((e) => e.k == 'fin');
    if (!fin.length) return { t: 'Il manque un assemblage final.' };
    if (!F.e.some((e) => e.k == 'exp')) return { t: 'Il manque une expédition pour vendre.' };
    let cur = fin.sort((a, b) => stat(b).n - stat(a).n)[0],
      seen = new Set(),
      want = 'véhicules';
    for (let g = 0; g < 8; g++) {
      if (seen.has(cur)) break;
      seen.add(cur);
      const q = stat(cur),
        miss = Object.entries(q.w).sort((a, b) => b[1] - a[1])[0];
      if (q.r > 0.82)
        return { e: cur, t: K[cur.k].n + (cur.m ? ' (' + NM[cur.m] + ')' : '') + " tourne à fond : c'est le point limite. Ajoute-en une autre." };
      if (q.b > 0.35 && cur !== fin[0])
        return {
          e: cur,
          t: 'Trop ' + (/^[aeiouhéè]/.test(want) ? "d'" : 'de ') + want + ' à la sortie. Rapproche les machines, ou ajoute un porteur.',
        };
      if (!miss || miss[1] < 0.12) break;
      const k = miss[0];
      want = NM[k];
      const pr = F.e.filter(
        (e) =>
          (K[e.k].o == base(k) && (e.g == null || !tag(k) || String(e.g) == tag(k))) ||
          ((e.k == 'src' || e.k == 'pal' || e.k == 'qa') && e.m == base(k)),
      );
      if (!pr.length) return { e: cur, t: K[cur.k].n + ' attend : ' + want + '. Rien ne les fournit ici.' };
      const wn = pr.sort((a, b) => stat(b).b - stat(a).b)[0];
      cur = pr.length > 1 ? wn : pr[0];
      if (cur.k == 'pal')
        return {
          e: cur,
          t: cur.n
            ? 'Il y a de quoi en ' + want + ', mais personne pour les porter assez vite.'
            : 'La zone de palettes est vide : attends le camion ou ajoutes-en une.',
        };
    }
    return { t: 'Rien ne coince. La chaîne suit son rythme.' };
  }
  /* un seul réseau : ce que produit un atelier ou un champ de panneaux sert à tous */
  let NET = null;
  const reseau = (L, x) => {
      let need = 0,
        sup = x;
      for (const F of L) {
        const q = power0(F);
        sup += q.sup;
        if (!F.off && !F.dm) need += q.need;
      }
      return (NET = { need, sup, x, L, k: need ? Math.min(1, sup / need) : 1 });
    },
    power = (F) => (NET && NET.L.includes(F) ? { need: NET.need, sup: NET.sup, k: NET.k, me: power0(F) } : power0(F));
  const power0 = (F) => {
    let need = 0,
      sup = 5;
    for (const e of F.e) {
      if (e.k == 'elec') sup += 6;
      else if (e.k == 'sol') sup += 5 * (F.sun ?? 1);
      else need += (K[e.k].w || 0) * (F.tk?.opti && K[e.k].o ? 1.12 : 1);
    }
    need += (F.rob || 0) * 0.8 + (F.agv || 0) * 0.4;
    sup += F.xp || 0;
    return { need, sup, k: need ? Math.min(1, sup / need) : 1 };
  };
  /* combien de chaque composant attend quelque part dans l'atelier */
  const SK = new WeakMap(),
    stk = (F) => {
      let q = SK.get(F);
      if (q && q.n-- > 0) return q.m;
      const m = {},
        a = (k, n) => {
          m[k] = (m[k] || 0) + n;
        };
      for (const e of F.e) {
        if (e.it) for (const i of e.it) a(i.k, 1);
        if (e.out) for (const i of e.out) a(i.k, 1);
        if (e.inv) for (const k in e.inv) a(k, e.inv[k]);
        if (e.busy && e.cur && K[e.k].o) a(K[e.k].o + '@' + e.cur, 1);
      }
      const T = CR.get(F);
      if (T) for (const w of T.L) for (const i of w.c || []) a(i.k, 1);
      SK.set(F, (q = { m, n: 6 }));
      return m;
    };
  const CHG = 5;
  /* choisit pour quel modèle travailler : celui dont le composant manque le plus, sans changer d'outil pour un rien */
  function prend(F, e) {
    if (ANY[e.k]) {
      const k = Object.keys(e.inv).find((k) => e.inv[k] > 0 && base(k) == ANY[e.k]);
      return k ? { I: [k], g: '' } : { miss: ANY[e.k] };
    }
    if (!M.L) {
      const I = inp(e.k);
      return { I, miss: I.find((i) => !(e.inv[i] > 0)), g: '' };
    }
    const o = K[e.k].o,
      L = cands(e).map((g) => {
        const I = rec(e.k, g),
          ms = I.filter((i) => !(e.inv[i] > 0));
        return { g, I, ms, n: COMP.includes(o) || o == 'veh' ? stk(F)[o + '@' + g] || 0 : 0 };
      }),
      ok = L.filter((q) => !q.ms.length);
    if (!ok.length) {
      const b = L.sort((a, b) => a.ms.length - b.ms.length || a.n - b.n)[0];
      return { miss: b.ms[0] };
    }
    if (!TOOL.includes(e.k)) return { I: ok[0].I, g: '' };
    if (o != 'veh' && !autoOut(F, e)) {
      const k = ok.filter((q) => q.n < 6);
      if (!k.length) return { plein: 1 };
      ok.length = 0;
      ok.push(...k);
    }
    if (o == 'veh') for (const q of ok) q.n = e.mk?.[q.g] || 0;
    ok.sort((a, b) => a.n - b.n);
    const c = ok.find((q) => q.g === e.cur),
      b = c && c.n <= ok[0].n + 1 ? c : ok[0];
    if (o == 'veh') {
      const m = (e.mk ??= {});
      for (const q of L) m[q.g] ??= Math.min(...Object.values(m), 1e9) % 1e9;
      m[b.g]++;
    }
    SK.delete(F);
    return { I: b.I, g: b.g };
  }
  /* passage d'un à plusieurs modèles : on étiquette ce qui est déjà là ; retrait : on enlève les pièces du modèle parti */
  const refait = (F, f) => {
    for (const e of F.e) {
      if (e.it) e.it = e.it.filter((i) => (i.k = f(i.k)));
      if (e.out) e.out = e.out.filter((i) => (i.k = f(i.k)));
      if (e.inv) {
        const n = {};
        for (const k in e.inv) {
          const q = f(k);
          if (q) n[q] = (n[q] || 0) + e.inv[k];
        }
        e.inv = n;
      }
      if (e.ik) e.ik = f(e.ik) || null;
    }
    const T = CR.get(F);
    if (T)
      for (const w of T.L) {
        if (w.c) w.c = w.c.filter((i) => (i.k = f(i.k)));
        if (w.st != 'work') drop(w);
      }
  };
  const etiq = (F, id) => {
    refait(F, (k) => (COMP.includes(k) || k == 'veh' ? k + '@' + id : k));
    for (const e of F.e) if (TOOL.includes(e.k)) e.cur = String(id);
  };
  const retire = (F, id, seul) => {
    refait(F, (k) => (tag(k) == String(id) && base(k) != 'veh' ? null : seul != null && tag(k) == String(seul) ? base(k) : k));
    for (const e of F.e) {
      if (String(e.g) == String(id) || seul != null) delete e.g;
      if (seul != null) {
        delete e.cur;
        delete e.mk;
      } else if (e.cur == String(id)) {
        delete e.cur;
        e.busy = 0;
        e.p = 0;
      }
      if (e.f == '@' + id) e.f = null;
    }
  };
  /* ce qu'une machine ne sait plus utiliser ressort par sa sortie */
  const affecte = (F, e, g) => {
    if (g == null) delete e.g;
    else e.g = g;
    const A = need(e) || [];
    for (const k in e.inv)
      if (!A.includes(k)) {
        while (e.inv[k]-- > 0) e.out.push({ k });
        delete e.inv[k];
      }
  };
  /* H : { ty, pay(cout) → bool, sell(bad), fx(nom, e) } */
  function step(F, dt, H) {
    FC = F;
    voir(F);
    if (!F.e.length || F.off) {
      if (F.off)
        for (const e of F.e) {
          e.run = 0;
        }
      return;
    }
    if (F.staff) F.strike = !H.pay((wages(F, H.ty) * dt) / 60, 1);
    else F.strike = false;
    vie(F, dt, H);
    F.dort = F.sh == 'j' && (F.night || 0) > 0.5 ? 1 : 0;
    if (F.dort) {
      crew(F).L.length = 0;
      for (const e of F.e) {
        e.run = 0;
        if (!B(e.k) && e.inv && !e.kp) e.why = "Nuit : l'atelier dort";
      }
      return;
    }
    people(F, dt, H);
    mark(F, dt);
    if (F.ql > 0) F.ql -= dt;
    if (F.set > 0) F.set = Math.max(0, F.set - dt);
    const pw = power(F).k,
      sl = SLOW[H.ty] || 1;
    F.dem = Math.min(1, F.dem + dt * 0.0055 * (F.dk || 1));
    F.pw = pw;
    for (const e of F.e) {
      if (e.k == 'all' || e.k == 'pau' || e.k == 'arm' || e.k == 'rac' || e.k == 'bac' || e.k == 'qd') continue;
      if (e.k == 'cross') {
        e.it.sort((a, b) => b.p - a.p);
        const lim = [1, 1];
        for (const i of e.it) {
          const z = i.d % 2;
          i.p = Math.min(lim[z], i.p + dt * (F.fast ? 1.55 : 0.9));
          lim[z] = i.p - 0.5;
          if (i.p >= 1) {
            const o = at(F, e.x + DIR[i.d][0], e.y + DIR[i.d][1]);
            if (o && accept(o, i.k, i.d)) {
              give(o, i, i.d);
              i.gone = 1;
            }
          }
        }
        if (e.it.some((i) => i.gone)) e.it = e.it.filter((i) => !i.gone);
        continue;
      }
      if (B(e.k)) {
        e.it.sort((a, b) => b.p - a.p);
        let lim = 1;
        for (const i of e.it) {
          const lv = vd(i.k) ? lgV(i.k) : 0;
          if (lv && e.k == 'belt' && devant(e, i.p, lv)) {
            lim = i.p - Math.max(0.5, lv);
            continue;
          }
          i.p = Math.max(i.p, Math.min(lim, i.p + dt * (F.fast ? 1.55 : 0.9)));
          lim = i.p - Math.max(0.5, lv);
          if (i.p >= 1) {
            if (e.k == 'tri') {
              i.o = voie(e, i.k);
              const o = at(F, e.x + DIR[i.o][0], e.y + DIR[i.o][1]);
              if (o && accept(o, i.k, i.o)) {
                give(o, i, i.o);
                i.gone = 1;
              }
              continue;
            }
            if (e.k == 'split') {
              for (let q = 0; q < 3; q++) {
                const z = q ? (e.r + [0, 1, 3][(e.n + q) % 3]) % 4 : i.o,
                  o = at(F, e.x + DIR[z][0], e.y + DIR[z][1]);
                if (o && accept(o, i.k, z)) {
                  give(o, i, z);
                  i.gone = 1;
                  break;
                }
              }
              continue;
            }
            const [[x, y]] = outs(e),
              o = at(F, x, y);
            if (accept(o, i.k, e.r)) {
              give(o, i, e.r);
              i.gone = 1;
              if (EX(o.k)) o.en = [e.x, e.y, e.r];
            }
          }
        }
        if (e.it.some((i) => i.gone)) e.it = e.it.filter((i) => !i.gone);
        continue;
      }
      if (e.k == 'elec' || e.k == 'sol') {
        e.run = 1;
        continue;
      }
      const q = K[e.k];
      e.why = '';
      if (e.k == 'pal') {
        if (!H.ty) {
          e.why = 'Choisis un modèle';
          continue;
        }
        if (e.ord > 0) {
          e.ord -= dt;
          if (e.ord <= 0) {
            e.n = Math.min(60, e.n + 30);
            H.truck?.(F, e);
          }
        } else if (e.n <= 15) {
          if (H.pay(30 * MAT[e.m] * TM[M.tb || H.ty] * 0.8 * (F.mk || 1) * (F.ore && 'fer char bau'.includes(e.m) ? 0.5 : 1) * (F.mm?.[e.m] ?? 1)))
            e.ord = 40 * (F.dlv || 1);
          else e.why = "Pas assez d'argent";
        }
        if (!e.out.length && e.n > 0 && autoOut(F, e)) {
          e.n--;
          e.out.push({ k: e.m });
        }
      }
      if (e.out.length) {
        for (const [x, y] of outs(e)) {
          const o = at(F, x, y);
          if (o && o !== e && accept(o, e.out[0].k, e.r)) {
            give(o, e.out.shift(), e.r);
            break;
          }
        }
      }
      if (e.kp) {
        panne(F, e, dt, H);
        continue;
      }
      if (e.mt) {
        e.run = 0;
        e.why = 'En maintenance';
        continue;
      }
      if (e.k == 'stock' || e.k == 'pal' || e.k == 'qa') {
        e.run = e.out.length > 0;
        continue;
      }
      if (!e.busy) {
        if (F.set > 0 && 'fond presse emb fin'.includes(e.k)) {
          e.run = 0;
          e.why = 'Changement de moules';
          continue;
        }
        if (e.out.length > 1) {
          e.run = 0;
          e.why = 'Sortie bloquée';
          continue;
        }
        if (e.k == 'src') {
          if (!H.ty) {
            e.run = 0;
            e.why = 'Choisis un modèle';
            continue;
          }
          if (!H.pay(MAT[e.m] * TM[M.tb || H.ty] * (F.mk || 1) * (F.ore && 'fer char bau'.includes(e.m) ? 0.5 : 1) * (F.mm?.[e.m] ?? 1))) {
            e.run = 0;
            e.why = "Pas assez d'argent";
            continue;
          }
        } else {
          if (inut(e)) {
            e.run = 0;
            e.why = e.k == 'lpil' ? 'Aucun modèle à hydrogène ici' : 'Aucun modèle électrique ici';
            continue;
          }
          const pr = prend(F, e),
            I = pr.I,
            miss = pr.miss;
          if (pr.plein) {
            e.run = 0;
            e.why = 'Assez de pièces en réserve';
            continue;
          }
          if (miss) {
            e.run = 0;
            e.ms = miss;
            e.why = q.h && !e.op && !e.rb && e.acc === false ? "Aucun ouvrier ne peut l'atteindre" : 'Attend : ' + NM[miss];
            continue;
          }
          if (H.sup && (e.k == 'fin' || e.k == 'mot' || e.k == 'lbat' || e.k == 'lpil')) {
            const m = (pr.g && M.by[pr.g]) || M,
              en = m.set?.en | 0,
              hv = M.hv,
              c =
                e.k == 'fin'
                  ? (en == 1 && hv.lbat) || (en == 2 && hv.lpil)
                    ? 0
                    : H.sup(pr.g)
                  : e.k == 'mot'
                    ? en && en < 3 && !hv.bob
                      ? MAT.cu * TM[m.ty] * 2.5 * (F.mk || 1)
                      : 0
                    : H.sup(pr.g) * 0.5;
            if (c && !H.pay(c)) {
              e.run = 0;
              e.why =
                "Pas assez d'argent pour " +
                (e.k == 'mot'
                  ? 'le stator'
                  : en
                    ? ['', 'la batterie', 'la pile', 'les aubes', 'la chaudière', 'les bouteilles'][en]
                    : m.set?.hy
                      ? 'la batterie'
                      : 'le réservoir de gaz');
              continue;
            }
          }
          if (pr.g && M.by[pr.g]) {
            const x = TM[M.by[pr.g].ty] - TM[M.tb];
            let c = 0;
            if (x > 0) for (const i of I) if (MAT[i]) c += MAT[i] * x * (F.mk || 1) * (F.mm?.[i] ?? 1) * (F.e.some((z) => K[z.k].o == i) ? 0.5 : 1);
            if (c && !H.pay(c)) {
              e.run = 0;
              e.why = "Pas assez d'argent";
              continue;
            }
            if (e.cur != null && e.cur !== pr.g && OUTIL.includes(e.k)) e.ch = CHG;
            e.cur = pr.g;
          }
          e.ik = I[0];
          for (const i of I) if (--e.inv[i] <= 0 && i.includes('@')) delete e.inv[i];
        }
        e.busy = 1;
        e.p = 0;
      }
      if (e.ch > 0) {
        e.ch -= dt;
        e.run = 0;
        e.why = "Change d'outil";
        continue;
      }
      e.run = pw > 0.05 && !F.strike;
      if (!e.run) {
        e.why = F.strike ? 'Salaires impayés' : 'Pas de courant';
        continue;
      }
      if (q.h && !e.op && !e.rb) e.why = e.acc === false ? "Aucun ouvrier ne peut l'atteindre" : 'Sans ouvrier, au ralenti';
      const lent = e.k == 'exp' && grand(e.ik || '');
      if (lent) e.why = 'Trop petite pour ce véhicule, au ralenti : pose un grand quai';
      const v =
        ((lent ? 1 / 3 : 1) * pw * (q.h ? e.op || (e.rb ? 1 : 0.3) : 1) * (0.55 + 0.45 * e.s)) /
        (q.t * (M.L && e.cur && M.by[e.cur] ? SLOW[M.by[e.cur].ty] : sl));
      const p0 = e.p;
      e.p += dt * v * (F.tk?.maint ? 0.95 : 1);
      if (p0 < 0.75 && e.p >= 0.75) H.fx(e);
      if (e.p >= 1) {
        e.busy = 0;
        e.p = 0;
        let bad = false,
          pt = e.k == 'cab';
        if (e.pt > 0) {
          pt = true;
          e.pt--;
        }
        if (e.bad > 0) {
          bad = true;
          e.bad--;
        }
        if (e.k != 'src' && !EX(e.k) && e.k != 'ctrl') {
          e.s = Math.max(0, e.s - (e.rb ? 0.006 : 0.0045) * (e.pt1 == 'soi' ? 0.5 : 1));
          if (Math.random() < (0.0011 + 0.028 * (1 - e.s) ** 2) * (e.pt1 == 'soi' ? 0.5 : 1) * (F.tk?.maint ? 0.35 : 1)) casse(F, e, H);
          if (
            Math.random() <
            (0.012 + 0.24 * (1 - e.s) ** 2) *
              (F.ql > 0 ? 0.5 : 1) *
              (F.tk?.opti ? 0.55 : 1) *
              (F.tk?.recy ? 1.15 : 1) *
              (F.tk?.moul && (e.k == 'fond' || e.k == 'presse') ? 1.3 : 1) *
              (e.pt1 == 'rap' ? 1.9 : e.pt1 == 'soi' ? 0.5 : 1)
          )
            bad = true;
        }
        if (EX(e.k)) H.sell(bad, pt, tag(e.ik || ''), e);
        else if (e.k == 'lab') H.lab?.(F, e, tag(e.ik || ''));
        else if (e.k == 'labm') {
          F.ql = 100;
          H.labm?.(F, e);
        } else if (e.k == 'ctrl' && bad) {
          F.bad++;
          H.reject();
        } else
          e.out.push({
            k: e.k == 'src' ? e.m : ANY[e.k] ? e.ik || q.o : M.L && COMP.concat('veh').includes(q.o) ? q.o + '@' + (e.cur ?? M.L[0].id) : q.o,
            bad,
            pt,
          });
        if (F.tk?.moul && (e.k == 'fond' || e.k == 'presse') && e.out.length == 1 && Math.random() < 0.4) e.out.push({ ...e.out[0] });
      }
    }
  }
  const mark = (F, dt) => {
    const a = Math.min(1, dt / 45);
    for (const e of F.e) {
      if (B(e.k) || !e.inv) continue;
      const q = stat(e);
      q.n += dt;
      q.r += ((e.busy && e.run ? 1 : 0) - q.r) * a;
      q.b += ((e.why == 'Sortie bloquée' ? 1 : 0) - q.b) * a;
      const m = !e.busy && e.why?.startsWith('Attend') ? e.ms : null;
      for (const k in q.w) q.w[k] += ((k == m ? 1 : 0) - q.w[k]) * a;
      if (m && !(m in q.w)) q.w[m] = a;
    }
  };
  /* pannes : une machine fatiguée casse plus souvent. Chaque panne demande sa pièce */
  const PIE = { co: ['courroie', 0.014, 9], ro: ['roulement', 0.028, 13], el: ['moteur électrique', 0.055, 19] },
    PK = Object.keys(PIE),
    pcost = (e, k) => Math.max(5, Math.round(K[e.k].c * PIE[k][1])),
    PCOL = { co: 12, ro: 24, el: 60 };
  const casse = (F, e, H) => {
    if (e.kp) return;
    const x = Math.random();
    e.kp = x < 0.5 ? 'co' : x < 0.82 ? 'ro' : 'el';
    e.kg = 0;
    e.kw = 0;
    e.ks = 0;
    F.cas = (F.cas || 0) + 1;
    H.fail?.(F, e);
  };
  /* la pièce vient de l'armoire, sinon d'un livreur, plus cher */
  const piece = (F, e, H) => {
    if (e.kg) return true;
    if (e.kw > 0) return false;
    if (F.pd?.[e.kp] > 0 && F.e.some((q) => q.k == 'arm')) {
      F.pd[e.kp]--;
      e.kg = 1;
      return true;
    }
    if (!H.pay(pcost(e, e.kp) * 2.5)) return false;
    e.kw = 30;
    return false;
  };
  const panne = (F, e, dt, H) => {
    e.run = 0;
    const n = PIE[e.kp][0],
      N = n[0].toUpperCase() + n.slice(1);
    if (e.kw > 0) {
      e.kw -= dt;
      if (e.kw <= 0) {
        e.kw = 0;
        e.kg = 1;
      }
      e.why = N + ' en livraison, ' + Math.ceil(e.kw) + ' s';
      return;
    }
    if (!e.km && !e.ks && !(F.eq || []).some((p) => p.r == 'mt' && !absent(p))) {
      e.at = (e.at || 0) + dt;
      if (e.at > 80) {
        if (!H.pay(pcost(e, e.kp) * 4)) e.at = 60;
        else {
          e.at = 0;
          e.ks = 1;
        }
      } else {
        e.why = 'En panne : ' + n + '. Dépanneur dans ' + Math.ceil(80 - e.at) + ' s, ' + pcost(e, e.kp) * 4 + ' €';
        return;
      }
    }
    if (e.km && piece(F, e, H)) e.ks += dt / PIE[e.kp][2] / 1.5;
    if (e.ks > 0) {
      e.why = 'Réparation, ' + Math.min(99, Math.floor(e.ks * 100)) + ' %';
      if (e.ks >= 1) {
        delete e.kp;
        delete e.km;
        delete e.kg;
        delete e.kw;
        delete e.ks;
        delete e.at;
        e.s = Math.min(1, e.s + 0.12);
        e.why = '';
        F.rep = (F.rep || 0) + 1;
        H.fixed?.(F, e);
      }
    } else e.why = 'En panne : ' + n;
  };
  /* l'armoire se recomplète toute seule jusqu'au nombre demandé */
  const armoire = (F, dt, H) => {
    if (!F.e.some((q) => q.k == 'arm')) return;
    F.pd ??= { co: 0, ro: 0, el: 0 };
    if (F.pw1 > 0) {
      F.pw1 -= dt;
      if (F.pw1 <= 0) {
        for (const k of PK) F.pd[k] += F.po?.[k] || 0;
        F.po = null;
      }
      return;
    }
    const w = F.pn ?? 2,
      po = {};
    let c = 0;
    for (const k of PK) {
      po[k] = Math.max(0, w - F.pd[k]);
      c += po[k] * PCOL[k] * (TM[H.ty] || 1) ** 0.55;
    }
    if (c && H.pay(c)) {
      F.po = po;
      F.pw1 = 50;
    }
  };
  /* atelier rangé : on marche dans les allées, on n'enjambe pas les convoyeurs, on ne se bouscule pas */
  const ordre = (F) => {
    const T = crew(F);
    if (!T.heat || T.heat.length != F.w * F.h) return 1;
    let t = 0,
      al = 0,
      cv = 0;
    for (let i = 0; i < T.heat.length; i++) {
      const v = T.heat[i];
      if (!v) continue;
      const o = at(F, i % F.w, (i / F.w) | 0);
      t += v;
      if (o?.k == 'all' || o?.k == 'pass') al += v;
      else if (o && B(o.k)) cv += v;
    }
    if (t < 3) return F.or ?? 1;
    return (F.or = Math.max(0, Math.min(1, 1 - 0.5 * (1 - al / t) - (2 * cv) / t - 0.06 * F.e.filter((e) => e.kp).length)));
  };
  const HOR = {
    c: ['Sans arrêt', "Une équipe tient jour et nuit. La nuit elle fatigue : plus lente, plus d'accidents."],
    n: ['Deux équipes', 'Une équipe fraîche prend la nuit. Pleine cadence, salaires multipliés par 1,6.'],
    j: ['Le jour seulement', "L'atelier s'éteint la nuit, sans salaires. Les gens reposés vont 10 % plus vite."],
  };
  const absent = (p) => !!(p.fo || p.bl > 0);
  const vie = (F, dt, H) => {
    F.tv = (F.tv || 0) - dt;
    for (const p of F.eq || []) {
      if (p.fo && (p.fo.t -= dt) <= 0) {
        if (p.fo.k == 'sec') p.se = 1;
        else p.sk = Math.min(1, (p.sk || 0) + 0.35);
        p.fo = null;
        H.back?.(F, p, 1);
      }
      if (p.bl > 0 && (p.bl -= dt) <= 0) {
        p.bl = 0;
        H.back?.(F, p, 0);
      }
    }
    if (F.acc) F.acc = F.acc.filter((a) => (a.t -= dt) > 0);
    if (F.tv > 0) return;
    F.tv = 4;
    armoire(F, 4, H);
    const T = crew(F),
      o = ordre(F),
      L = T.L.filter((w) => w.p && w.mv && !w.p.se);
    if (F.eq.length < 4 || !L.length) return;
    const tir = !F.sh || F.sh == 'c' ? 1 + (F.night || 0) * 0.9 : 1,
      sec = F.eq.some((p) => p.se && !absent(p)) ? 0.55 : 1;
    if (Math.random() < 4 * L.length * 0.0005 * (1 - o) ** 2 * tir * sec) {
      const w = L.find((w) => w.jam) || L[(Math.random() * L.length) | 0],
        c = cellOf(F, w),
        sur = at(F, c % F.w, (c / F.w) | 0);
      w.p.bl = 110 + Math.random() * 60;
      (F.acc ??= []).push({ x: w.x, y: w.y, t: 45 });
      F.nac = (F.nac || 0) + 1;
      H.hurt?.(F, w.p, sur && B(sur.k) ? 'en enjambant un convoyeur' : w.jam ? 'dans une bousculade' : 'en marchant entre les machines');
    }
  };
  const care = (e) => Math.ceil((1 - e.s) * K[e.k].c * 0.05);
  /* vieilles machines du départ, sans convoyeur : tout se porte à la main */
  const LINE = [
    ['src', 0, 0, 0, 'alu'],
    ['fond', 4, 0, 0],
    ['src', 0, 4, 0, 'acier'],
    ['tour', 4, 4, 0],
    ['presse', 4, 8, 0],
    ['src', 0, 9, 0, 'caou'],
    ['moule', 8, 9, 0],
    ['mot', 9, 2, 0],
    ['fin', 13, 5, 0],
    ['exp', 15, 9, 0],
    ['elec', 15, 0, 0],
  ];
  const lineCost = LINE.reduce((s, l) => s + K[l[0]].c, 0);
  return {
    reseau,
    sert,
    voir,
    VD,
    TYP,
    vd,
    EX,
    grand,
    capa,
    PIE,
    pcost,
    PCOL,
    HOR,
    absent,
    ordre,
    casse,
    use,
    base,
    tag,
    need,
    rec,
    cands,
    etiq,
    retire,
    affecte,
    trie,
    voie,
    COMP,
    TOOL,
    CHG,
    feeds,
    takes,
    forme,
    conv,
    move,
    TRAIT,
    recruit,
    team,
    stat,
    diag,
    wage1,
    cat,
    store,
    CAPA,
    crew,
    field,
    near,
    wages,
    WG,
    PAY,
    OLD,
    belt: B,
    model,
    inp,
    hands,
    MOULD,
    K,
    NM,
    DIR,
    MAT,
    TM,
    PRICE,
    make,
    size,
    at,
    free,
    add,
    remove,
    index,
    outs,
    power,
    step,
    care,
    LINE,
    lineCost,
  };
})();
if (typeof module !== 'undefined') module.exports = Fac;
