/* Terrain : parcelles à acheter et bâtiments à construire autour du garage. */
const Terrain = (() => {
  const { V, T, grp, box, cyl, bar, tor, ball, pipe, bake, mats, std, put, px, N1, N2, N3, mix, cl } = World,
    H = Math.PI / 2,
    CS = 3.2,
    PW = 8,
    PH = 6,
    NX = 3,
    NY = 3,
    W0 = PW * NX,
    H0 = PH * NY;
  /* brique, bardage et zinc propres : ce sont des bâtiments neufs */
  mats.brq = World.proc('neuve');
  mats.zinc = World.proc('zinc', 0.5, { metalness: 0.45 });
  mats.crep = World.proc('crepi');
  mats.tuil = World.proc('tuiles', 0.9);
  mats.asph = std({ color: 0x4a4c4e, roughness: 0.95 });
  mats.leaf = std({ color: 0x4d6b2c, roughness: 1 });
  mats.trk = World.proc('terre', 1);
  /* k : [nom, largeur, profondeur, prix, frais par minute, texte, nombre maxi] ; l'atelier se dessine à la taille voulue */
  const K = {
    hall: {
      n: 'Atelier de production',
      s: null,
      c: 900,
      m2: 260,
      up: 12,
      max: 10,
      d: "Tu traces sa taille au doigt. À l'intérieur, un sol vide où poser machines, stocks et allées.",
    },
    sol: {
      n: 'Champ de panneaux',
      s: null,
      c: 1500,
      m2: 3200,
      up: 0,
      max: 14,
      d: 'Tu traces sa taille au doigt. Chaque case donne 2,5 unités de courant en plein soleil, partagées entre tous tes ateliers.',
    },
    dep: {
      n: 'Dépôt de matières',
      s: [3, 2],
      c: 80000,
      up: 25,
      max: 1,
      d: 'Camions deux fois plus rapides, et un contrat de gros sur la matière de ton choix.',
    },
    mag: {
      n: 'Magasin',
      s: [3, 2],
      c: 48000,
      up: 18,
      max: 2,
      d: "Tu y exposes quatre véhicules rangés. Les clients entrent, demandent un essai, et achètent s'ils sont convaincus.",
    },
    bur: {
      n: "Bureau d'études",
      s: [2, 2],
      c: 32000,
      up: 30,
      max: 4,
      d: 'Un labo de recherche. Chaque bureau mène une recherche de plus en même temps que les autres, deux à partir de quatre ingénieurs, et va plus vite dans son domaine.',
    },
    des: {
      n: 'Studio de design',
      s: [3, 2],
      c: 45000,
      up: 20,
      max: 1,
      d: 'Des dessinateurs y inventent des pièces de carrosserie : réservoirs, selles, ailes, têtes, caches moteur. Le modèle en argile grandeur nature tourne au milieu.',
    },
    cit: {
      n: 'Logements ouvriers',
      s: [3, 2],
      c: 140000,
      up: 30,
      max: 1,
      d: 'Les ouvriers progressent plus vite. Le loyer que tu fixes joue sur leur moral et sur ta caisse.',
    },
    cen: {
      n: 'Centrale à charbon',
      s: [3, 2],
      c: 190000,
      up: 20,
      max: 1,
      d: "De l'énergie pour tous les ateliers. Tu décides combien de fours brûlent, et ce que ça coûte.",
    },
    con: {
      n: 'Concession',
      s: [3, 2],
      c: 280000,
      up: 80,
      max: 1,
      d: 'Tu y mets en avant un genre de véhicule et des vendeurs : la demande remonte plus vite.',
    },
    cir: {
      n: "Circuit d'essai",
      s: [7, 4],
      c: 380000,
      up: 120,
      max: 1,
      d: "Dessine ton tracé, roule dessus gratuitement et lance des séances mesurées. Tes essais n'usent plus les machines, et tu peux vendre des entrées.",
    },
    mus: { n: 'Musée', s: [3, 3], c: 1600000, up: 60, max: 1, d: 'Tu choisis les véhicules exposés, le thème et le prix du billet.' },
    sie: {
      n: 'Siège social',
      s: [3, 3],
      c: 3200000,
      up: 200,
      max: 1,
      d: 'Les grands contrats paient moitié plus. Un budget de publicité fait connaître ta marque.',
    },
    cre: {
      n: 'Maison de création',
      s: [4, 3],
      c: 18000000,
      up: 900,
      max: 1,
      d: "Des maquettistes, des tôliers et une soufflerie. Tu y ouvres les ateliers où tu dessines toi-même tes voitures et tes motos, et tu y mets au point des options que personne d'autre n'a.",
    },
  };
  /* la parcelle du départ, en bas au milieu, porte déjà le garage */
  const PRICE = [600000, 900000, 1250000, 130000, 240000, 380000, 55000, 0, 90000],
    FIRST = 1200,
    START = 7,
    parcel = (x, y) => ((x / PW) | 0) + NX * ((y / PH) | 0),
    size = (b) => [b.w, b.h];
  const owned = (Z, x, y, w, h) => {
      for (let i = x; i < x + w; i++)
        for (let j = y; j < y + h; j++) if (i < 0 || j < 0 || i >= W0 || j >= H0 || !Z.p.includes(parcel(i, j))) return false;
      return true;
    },
    clear = (Z, x, y, w, h, me) => !Z.b.some((b) => b != me && x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h),
    price = (k, w, h, n) =>
      k == 'sol'
        ? K.sol.c + K.sol.m2 * w * h
        : k == 'hall'
          ? Math.round(((K.hall.c + K.hall.m2 * w * h) * [1, 4, 7, 11, 16, 22, 28, 35, 42, 50][Math.min(9, n)]) / 100) * 100
          : K[k].c,
    time = (k, w, h) => (k == 'sol' ? 15 + 7 * w * h : k == 'hall' ? 14 * w * h : 90 + 9 * Math.sqrt(K[k].c / 100));
  const SITE = {
    casse: 'Acier 40 % moins cher dans les ateliers construits ici.',
    moulin: "Dix unités d'énergie gratuites par atelier.",
    gare: 'Toutes les matières arrivent 25 % moins chères.',
    marche: 'Les véhicules partent 8 % plus cher.',
    ferme: 'Caoutchouc et fibre 40 % moins chers.',
    carriere: 'Minerais et charbon trois fois moins chers.',
    refuge: 'Au calme : les ouvriers apprennent deux fois plus vite.',
  };
  const pos = (x, y) => V((x - W0 / 2) * CS, 0, (y - H0 / 2) * CS);
  function win(g, x, y, z, w, h, side) {
    box(g, 'white', side ? 0.08 : w + 0.14, h + 0.14, side ? w + 0.14 : 0.08, T(x, y, z), 0.01);
    box(g, 'win', side ? 0.1 : w, h, side ? w : 0.1, T(x, y, z), 0.005);
  }
  const M = {
    /* champ de panneaux : une rangée inclinée vers le soleil par case, une armoire, et des batteries si elles sont découvertes */
    sol(g, w, h) {
      const W = w * CS,
        D = h * CS;
      box(g, 'trk', W - 0.25, 0.05, D - 0.25, T(0, 0.025, 0), 0.01);
      for (let i = 0; i < w; i++)
        for (let j = 0; j < h; j++) {
          const x = -W / 2 + (i + 0.5) * CS,
            z = -D / 2 + (j + 0.5) * CS - 0.15,
            a = 0.55;
          for (const o of [-1.05, 1.05]) {
            bar(g, 'steel', V(x + o, 0, z - 0.72), V(x + o, 1.42, z - 0.72), 0.045);
            bar(g, 'steel', V(x + o, 0, z + 0.72), V(x + o, 0.56, z + 0.72), 0.045);
          }
          const p = grp(g, T(x, 1.0, z, a));
          box(p, 'steel', 2.92, 0.07, 1.86, T(0, 0, 0), 0.01);
          for (let k = 0; k < 4; k++)
            for (let l = 0; l < 2; l++) {
              box(p, 'glassd', 0.67, 0.02, 0.85, T(-1.08 + k * 0.72, 0.045, -0.45 + l * 0.9), 0.004);
              for (const q of [-0.17, 0, 0.17]) box(p, 'steel', 0.008, 0.022, 0.85, T(-1.08 + k * 0.72 + q, 0.046, -0.45 + l * 0.9), 0.001);
              box(p, 'steel', 0.67, 0.022, 0.008, T(-1.08 + k * 0.72, 0.046, -0.45 + l * 0.9), 0.001);
            }
        }
      const ax = W / 2 - 0.42,
        az = D / 2 - 0.32;
      box(g, 'white', 0.55, 0.95, 0.34, T(ax, 0.5, az), 0.03);
      box(g, 'hv', 0.56, 0.08, 0.345, T(ax, 0.78, az), 0.005);
      box(g, 'dark', 0.2, 0.2, 0.02, T(ax, 0.5, az + 0.18), 0.005);
      if (World.TK.batt)
        for (let i = 0; i < Math.min(4, Math.max(1, (w * h) >> 1)); i++) {
          box(g, 'bleu', 0.5, 0.8, 0.36, T(ax - 0.66 - i * 0.56, 0.42, az), 0.03);
          box(g, 'white', 0.3, 0.06, 0.01, T(ax - 0.66 - i * 0.56, 0.66, az + 0.185), 0.002);
        }
    },
    /* toits en dents de scie, une travée par case */
    hall(g, w, h) {
      const W = w * CS - 0.5,
        D = h * CS - 0.5,
        y = 2.3;
      box(g, 'brq', W, y, D, T(0, y / 2, 0), 0.02);
      box(g, 'crep', W + 0.06, 0.22, D + 0.06, T(0, y, 0), 0.02);
      for (let i = 0; i < w; i++) {
        const x = -W / 2 + ((i + 0.5) * W) / w,
          q = W / w,
          s = new THREE.Shape();
        s.moveTo(-q / 2, 0);
        s.lineTo(q / 2, 0);
        s.lineTo(q / 2, 1.25);
        s.closePath();
        const e = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false });
        put(g, 'zinc', e, T(x, y + 0.1, -D / 2));
        box(g, 'win', 0.05, 0.85, D - 0.4, T(x + q / 2 + 0.01, y + 0.66, 0), 0.005);
      }
      for (let i = 0; i < w; i++)
        for (const s of [-1, 1]) if (!(s > 0 && i == w >> 1)) win(g, -W / 2 + ((i + 0.5) * W) / w, 1.35, (s * D) / 2, (W / w) * 0.55, 0.8);
      for (let j = 0; j < h; j++) for (const s of [-1, 1]) win(g, (s * W) / 2, 1.35, -D / 2 + ((j + 0.5) * D) / h, (D / h) * 0.5, 0.8, 1);
      const dx = -W / 2 + (((w >> 1) + 0.5) * W) / w;
      box(g, 'body', 1.7, 1.7, 0.12, T(dx, 0.86, D / 2), 0.02);
      for (let i = 0; i < 4; i++) box(g, 'dark', 1.6, 0.03, 0.14, T(dx, 0.35 + i * 0.38, D / 2), 0.005);
      cyl(g, 'brq', 0.34, 3.4, T(-W / 2 + 0.8, y + 1.3, -D / 2 + 0.8), 0.24, 14);
      cyl(g, 'dark', 0.27, 0.16, T(-W / 2 + 0.8, y + 3, -D / 2 + 0.8));
    },
    dep(g, w, h) {
      const W = w * CS - 0.6,
        D = h * CS - 0.6;
      box(g, 'zinc', W * 0.62, 2.6, D, T(-W * 0.19, 1.3, 0), 0.02);
      box(g, 'zinc', W * 0.64, 0.14, D + 0.3, T(-W * 0.19, 2.7, 0, 0, 0, 0.05), 0.02);
      for (const z of [-1, 1]) {
        cyl(g, 'zinc', 0.95, 3.6, T(W * 0.33, 1.8, z * 1.35), 0.95, 24);
        cyl(g, 'body', 0.95, 0.5, T(W * 0.33, 3.85, z * 1.35), 0.2, 24);
      }
      bar(g, 'steel', V(W * 0.12, 2.8, 0), V(W * 0.33, 4.2, -1.35), 0.06);
      for (let i = 0; i < 2; i++) {
        box(g, 'body', 1.35, 1.5, 0.1, T(-W * 0.36 + i * 2, 0.8, D / 2), 0.02);
        box(g, 'dark', 1.5, 0.22, 0.5, T(-W * 0.36 + i * 2, 0.11, D / 2 + 0.25), 0.02);
      }
    },
    bur(g, w, h) {
      const W = w * CS - 0.9,
        D = h * CS - 0.9;
      box(g, 'crep', W, 3.9, D, T(0, 1.95, 0), 0.03);
      box(g, 'dark', W + 0.3, 0.16, D + 0.3, T(0, 3.98, 0), 0.03);
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 4; i++)
          for (const s of [-1, 1])
            if (j || i != 1 || s < 0) {
              win(g, -W / 2 + ((i + 0.5) * W) / 4, 1.1 + j * 1.75, (s * D) / 2, 0.9, 1.05);
              win(g, (s * W) / 2, 1.1 + j * 1.75, -D / 2 + ((i + 0.5) * D) / 4, 0.9, 1.05, 1);
            }
      }
      box(g, 'body', 0.8, 1.6, 0.1, T(-W / 2 + (1.5 * W) / 4, 0.82, D / 2), 0.02);
      box(g, 'steel', 1.2, 0.08, 0.7, T(-W / 2 + (1.5 * W) / 4, 1.75, D / 2 + 0.3), 0.01);
      box(g, 'glass', 2, 0.5, 2, T(0, 4.25, 0), 0.02);
    },
    des(g, w, h) {
      const W = w * CS - 0.7,
        D = h * CS - 1.1;
      box(g, 'white', W, 2.5, D, T(0, 1.25, -0.2), 0.03);
      box(g, 'glassd', W * 0.7, 1.9, 0.1, T(-W * 0.1, 1.1, D / 2 - 0.2), 0.01);
      for (let i = 0; i <= 5; i++) box(g, 'dark', 0.07, 2.0, 0.16, T(-W * 0.45 + i * W * 0.14, 1.1, D / 2 - 0.18), 0.01);
      for (let i = 0; i < 3; i++) {
        const s = new THREE.Shape();
        s.moveTo(-W / 6, 0);
        s.lineTo(W / 6, 0);
        s.lineTo(-W / 6, 1.05);
        s.closePath();
        const x = -W / 3 + (i * W) / 3;
        put(g, 'white', new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }), T(x, 2.5, -0.2 - D / 2));
        box(g, 'glass', 0.05, 0.8, D - 0.4, T(x - W / 6 - 0.01, 3.0, -0.2), 0.005);
      }
      box(g, 'body', 0.9, 1.8, 0.1, T(W * 0.36, 0.92, D / 2 - 0.19), 0.02);
      /* un crayon géant en façade */ const M = T(W * 0.43, 2.5, D / 2 + 0.06, 0, 0, -0.5);
      cyl(g, 'body2', 0.17, 1.9, M, 0.17, 6);
      const m = (y, q, r1, r2, h0) => cyl(g, q, r1, h0, M.clone().multiply(T(0, y, 0)), r2, 6);
      m(-1.12, 'wood', 0.06, 0.17, 0.34);
      m(-1.34, 'dark', 0.004, 0.06, 0.12);
      m(1.0, 'steel', 0.175, 0.175, 0.12);
      m(1.16, 'red', 0.16, 0.17, 0.22);
      bar(g, 'dark', V(W * 0.43, 2.2, D / 2 - 0.2), V(W * 0.43, 2.4, D / 2 + 0.05), 0.04);
    },
    cit(g, w, h) {
      const W = w * CS - 0.8,
        D = h * CS - 1.6;
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + ((i + 0.5) * W) / 4,
          q = W / 4;
        box(g, i % 2 ? 'crep' : 'brq', q - 0.04, 1.9, D * 0.72, T(x, 0.95, -0.3), 0.02);
        const s = new THREE.Shape();
        s.moveTo(-D * 0.4, 0);
        s.lineTo(D * 0.4, 0);
        s.lineTo(0, 1.15);
        s.closePath();
        put(g, 'tuil', new THREE.ExtrudeGeometry(s, { depth: q - 0.02, bevelEnabled: false }), T(x - q / 2, 1.9, -0.3, 0, H, 0));
        win(g, x + 0.4, 1.15, D * 0.36 - 0.3, 0.55, 0.65);
        box(g, 'body', 0.55, 1.15, 0.08, T(x - 0.45, 0.6, D * 0.36 - 0.3), 0.02);
        cyl(g, 'brq', 0.16, 0.8, T(x + 0.5, 2.9, -0.6));
        box(g, 'leaf', q - 0.5, 0.3, 0.35, T(x, 0.15, D * 0.36 + 0.7), 0.08);
      }
    },
    cen(g, w, h) {
      const W = w * CS - 0.6,
        D = h * CS - 0.6;
      box(g, 'brq', W * 0.55, 3.2, D * 0.8, T(-W * 0.2, 1.6, 0), 0.02);
      box(g, 'zinc', W * 0.57, 0.16, D * 0.84, T(-W * 0.2, 3.28, 0), 0.02);
      for (let i = 0; i < 3; i++) win(g, -W * 0.2 - 1.4 + i * 1.4, 1.8, D * 0.4, 0.8, 1.6);
      for (const z of [-1.1, 1.1]) {
        cyl(g, 'brq', 0.5, 7.4, T(W * 0.22, 3.7, z), 0.32, 18);
        for (const y of [6.4, 6.9]) cyl(g, 'white', 0.37, 0.22, T(W * 0.22, y, z), 0.35, 18);
      }
      for (let i = 0; i < 5; i++) ball(g, 'orec', W * 0.4, 0.2, -1.6 + i * 0.8, 0.7, 0.55 + (i % 2) * 0.25, 0.6);
      bar(g, 'dark', V(W * 0.4, 0.7, 0), V(-W * 0.02, 3.1, 0), 0.12);
    },
    mag(g, w, h) {
      const W = w * CS - 0.5,
        D = h * CS - 1.4;
      box(g, 'crep', W, 2.7, D, T(0, 1.35, -0.45), 0.03);
      box(g, 'glassd', W * 0.6, 1.7, 0.1, T(-W * 0.13, 1.05, D / 2 - 0.42), 0.01);
      for (let i = 0; i <= 3; i++) box(g, 'white', 0.09, 1.85, 0.16, T(-W * 0.43 + i * W * 0.2, 1.05, D / 2 - 0.4), 0.01);
      box(g, 'wood', 0.95, 1.95, 0.1, T(W * 0.33, 1, D / 2 - 0.42), 0.02);
      box(g, 'glass', 0.6, 0.9, 0.12, T(W * 0.33, 1.3, D / 2 - 0.41), 0.01);
      for (let i = 0; i < 9; i++) box(g, i % 2 ? 'white' : 'red', W / 9, 0.06, 1.15, T(-W / 2 + ((i + 0.5) * W) / 9, 2.12, D / 2 + 0.1, 0.34), 0.01);
      box(g, 'body', W * 0.72, 0.55, 0.12, T(0, 2.62, D / 2 - 0.4), 0.03);
      box(g, 'white', W * 0.5, 0.2, 0.05, T(0, 2.62, D / 2 - 0.32), 0.01);
      box(g, 'dark', W + 0.3, 0.16, D + 0.3, T(0, 2.78, -0.45), 0.02);
      box(g, 'red', 1.3, 0.3, 0.55, T(-W * 0.2, 0.34, D / 2 + 0.85, 0, 0.5), 0.08);
      for (const k of [-0.42, 0.42]) cyl(g, 'rubber', 0.16, 0.5, T(-W * 0.2 + k, 0.17, D / 2 + 0.85 - k * 0.5, H, 0, 0.5), 0.16, 12);
    },
    con(g, w, h) {
      const W = w * CS - 0.6,
        D = h * CS - 1.2;
      box(g, 'crep', W, 2.5, D * 0.7, T(0, 1.25, -0.5), 0.02);
      box(g, 'glassd', W * 0.94, 1.8, 0.1, T(0, 1.05, D * 0.35 - 0.47), 0.01);
      for (let i = 0; i <= 6; i++) box(g, 'steel', 0.07, 1.9, 0.16, T(-W * 0.47 + (i * W * 0.94) / 6, 1, D * 0.35 - 0.45), 0.01);
      box(g, 'red', W + 0.3, 0.5, D * 0.8, T(0, 2.7, -0.35), 0.04);
      box(g, 'white', W * 0.5, 0.24, 0.06, T(0, 2.72, D * 0.4 - 0.32), 0.01);
      for (const [x, c] of [
        [-2.4, 'red'],
        [0, 'body'],
        [2.4, 'white'],
      ]) {
        box(g, c, 1.5, 0.3, 0.68, T(x, 0.32, D * 0.5 + 0.2, 0, 0.4), 0.08);
        box(g, 'glassd', 0.75, 0.24, 0.58, T(x - 0.05, 0.56, D * 0.5 + 0.22, 0, 0.4), 0.07);
        for (const s of [-1, 1])
          for (const z of [-1, 1])
            cyl(
              g,
              'rubber',
              0.16,
              0.1,
              T(x + s * 0.45 * 0.92 + z * 0.3 * 0.39, 0.16, D * 0.5 + 0.2 - s * 0.45 * 0.39 + z * 0.3 * 0.92, H, 0, 0.4),
              0.16,
              10,
            );
      }
    },
    cir(g, w, h) {
      const W = w * CS - 1.2,
        D = h * CS - 1.2,
        p = [];
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a),
          k = 1 - 0.24 * Math.exp(-(((a - 1.7) / 0.35) ** 2));
        p.push([c * W * 0.45 * (1 + 0.06 * Math.sin(3 * a)), s * D * 0.43 * k]);
      }
      const strip = (role, r0, y) => {
        const q = [];
        for (let i = 0; i < 60; i++) {
          const a = p[i],
            b = p[i + 1],
            n = (u, v) => {
              const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
              return [(-(v[1] - u[1]) / l) * r0, ((v[0] - u[0]) / l) * r0];
            },
            m = n(p[(i + 59) % 60], b),
            o = n(a, p[(i + 2) % 60 || 1]);
          const A = [a[0] + m[0], y, a[1] + m[1]],
            B = [a[0] - m[0], y, a[1] - m[1]],
            C = [b[0] + o[0], y, b[1] + o[1]],
            E = [b[0] - o[0], y, b[1] - o[1]];
          q.push(...A, ...C, ...B, ...C, ...E, ...B);
        }
        const G = new THREE.BufferGeometry();
        G.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
        G.computeVertexNormals();
        if (G.attributes.normal.getY(0) < 0) {
          const a = G.attributes.position.array;
          for (let i = 0; i < a.length; i += 9)
            for (let k = 0; k < 3; k++) {
              const t = a[i + 3 + k];
              a[i + 3 + k] = a[i + 6 + k];
              a[i + 6 + k] = t;
            }
          G.computeVertexNormals();
        }
        put(g, role, G);
      };
      strip('white', 1.12, 0.03);
      strip('asph', 1.02, 0.045);
      box(g, 'crep', 3.6, 1.1, 1.3, T(0, 0.55, 0), 0.03);
      box(g, 'red', 3.8, 0.12, 1.7, T(0, 1.2, 0.1), 0.02);
      for (let i = 0; i < 3; i++) box(g, 'wood', 3.6, 0.14, 0.4, T(0, 0.2 + i * 0.22, 1.4 - i * 0.3), 0.01);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) cyl(g, i % 2 ? 'red' : 'white', 0.16, 0.3, T(W * 0.3 + i * 0.25, 0.15, s * D * 0.2));
    },
    mus(g, w, h) {
      const W = w * CS - 1,
        D = h * CS - 1.8;
      box(g, 'crep', W + 0.6, 0.4, D + 1, T(0, 0.2, 0), 0.03);
      box(g, 'crep', W, 3, D, T(0, 1.9, -0.3), 0.03);
      for (let i = 0; i < 6; i++) cyl(g, 'white', 0.22, 2.7, T(-W * 0.42 + (i * W * 0.84) / 5, 1.75, D / 2 + 0.1), 0.19, 16);
      box(g, 'white', W + 0.5, 0.4, 1.1, T(0, 3.3, D / 2 - 0.1), 0.03);
      const s = new THREE.Shape();
      s.moveTo(-W / 2 - 0.3, 0);
      s.lineTo(W / 2 + 0.3, 0);
      s.lineTo(0, 1.2);
      s.closePath();
      put(g, 'white', new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), T(0, 3.5, D / 2 - 0.6));
      put(g, 'copper', new THREE.SphereGeometry(1.5, 28, 12, 0, 6.3, 0, H), T(0, 3.5, -0.8));
      for (let i = 0; i < 3; i++) box(g, 'white', W * 0.5, 0.13, 0.4, T(0, 0.07 + i * 0.13, D / 2 + 1.35 - i * 0.3), 0.01);
      box(g, 'win', 1.1, 2, 0.1, T(0, 1.4, D / 2 - 0.28), 0.01);
    },
    /* la maison de création : un grand porte-à-faux vitré sur un socle noir, une voiture d'argile en vitrine, la gueule de la soufflerie derrière */
    cre(g, w, h) {
      const W = w * CS - 1.2,
        D = h * CS - 1.4;
      box(g, 'dark', W * 0.92, 2.5, D * 0.86, T(0, 1.25, -0.3), 0.04);
      box(g, 'win', W * 0.56, 2, 0.1, T(-W * 0.12, 1.25, D * 0.43 - 0.28), 0.01);
      for (let i = 0; i <= 6; i++) box(g, 'steel', 0.06, 2.1, 0.14, T(-W * 0.4 + i * W * 0.0935, 1.25, D * 0.43 - 0.28), 0.01);
      box(g, 'white', W, 0.5, D, T(0, 2.75, 0.3), 0.12);
      box(g, 'glassd', W * 0.96, 1.9, D * 0.92, T(0, 3.95, 0.3), 0.1);
      for (let i = 0; i <= 14; i++)
        for (const q of [-1, 1]) box(g, 'steel', 0.05, 1.9, 0.07, T(-W * 0.48 + (i * W * 0.96) / 14, 3.95, 0.3 + q * D * 0.46), 0.01);
      box(g, 'white', W, 0.5, D, T(0, 5.15, 0.3), 0.12);
      for (let i = 0; i < 4; i++) {
        const s = new THREE.Shape();
        s.moveTo(-D * 0.4, 0);
        s.lineTo(D * 0.4, 0);
        s.lineTo(D * 0.4, 1.1);
        s.closePath();
        put(g, 'zinc', new THREE.ExtrudeGeometry(s, { depth: W * 0.2, bevelEnabled: false }), T(-W * 0.44 + i * W * 0.23, 5.4, 0.3, 0, H));
      }
      cyl(g, 'white', 1.5, 3.4, T(W * 0.3, 2, -D * 0.5 + 0.2, H), 1.1, 32);
      tor(g, 'steel', 1.5, 0.09, T(W * 0.3, 2, -D * 0.5 - 1.5));
      cyl(g, 'dark', 1.38, 0.1, T(W * 0.3, 2, -D * 0.5 - 1.46, H), 1.38, 32);
      for (let i = 0; i < 6; i++)
        box(
          g,
          'steel',
          0.18,
          1.25,
          0.05,
          T(W * 0.3 + Math.sin(i * 1.047) * 0.66, 2 + Math.cos(i * 1.047) * 0.66, -D * 0.5 - 1.52, 0, 0.5, -i * 1.047),
          0.01,
        );
      for (let i = 0; i < 3; i++) box(g, 'white', 2.6, 0.12, 0.45, T(W * 0.3, 0.06 + i * 0.12, D / 2 + 0.1 - i * 0.3), 0.01);
      box(g, 'body', 1.5, 2, 0.1, T(W * 0.3, 1.35, D * 0.43 - 0.27), 0.02);
      cyl(g, 'white', 1.25, 0.14, T(-W * 0.3, 0.07, D / 2 + 0.05), 1.25, 32);
    },
    sie(g, w, h) {
      const W = w * CS - 1.4,
        D = h * CS - 1.6;
      box(g, 'crep', W, 2.4, D, T(0, 1.2, 0), 0.03);
      box(g, 'glassd', W * 0.72, 8, D * 0.62, T(-0.4, 6.4, -0.4), 0.03);
      for (let i = 0; i < 9; i++) {
        box(g, 'steel', W * 0.74, 0.08, D * 0.64, T(-0.4, 2.5 + i * 0.98, -0.4), 0.01);
      }
      for (let i = 0; i <= 6; i++)
        for (const s of [-1, 1]) {
          box(g, 'steel', 0.07, 8, 0.07, T(-0.4 - W * 0.36 + i * W * 0.12, 6.4, -0.4 + s * D * 0.315), 0.01);
          if (i < 6)
            for (let j = 0; j < 8; j++)
              if ((i * 5 + j * 3 + (s > 0 ? 1 : 0)) % 4 == 0)
                box(g, 'win', W * 0.1, 0.8, 0.03, T(-0.4 - W * 0.3 + i * W * 0.12, 3 + j * 0.98, -0.4 + s * D * 0.313), 0.004);
        }
      box(g, 'red', W * 0.4, 0.9, 0.16, T(-0.4, 11, -0.4 + D * 0.25), 0.03);
      for (let i = 0; i < 5; i++) win(g, -W / 2 + ((i + 0.5) * W) / 5, 1.2, D / 2, 1, 1.4);
    },
    gar(g, w, h, b) {
      if (b.gl > 0) {
        box(g, 'crep', 2.5, 3.3, 4.6, T(1.6, 1.65, 0), 0.02);
        box(g, 'dark', 2.7, 0.16, 4.9, T(1.6, 3.38, 0), 0.02);
        box(g, 'body', 1.9, 2.7, 0.12, T(1.6, 1.36, 2.32), 0.02);
        for (let i = 0; i < 5; i++) box(g, 'dark', 1.8, 0.03, 0.14, T(1.6, 0.4 + i * 0.5, 2.32), 0.004);
      }
      if (b.gl > 1) {
        box(g, 'zinc', 2.3, 4, 5.2, T(-2.1, 2, 0), 0.02);
        box(g, 'dark', 2.5, 0.18, 5.5, T(-2.1, 4.08, 0), 0.02);
        box(g, 'red', 1.8, 3.3, 0.12, T(-2.1, 1.66, 2.62), 0.02);
        for (let i = 0; i < 6; i++) box(g, 'dark', 1.7, 0.03, 0.14, T(-2.1, 0.4 + i * 0.52, 2.62), 0.004);
        box(g, 'body2', 0.2, 0.2, 5.6, T(-2.1, 4.25, 0), 0.02);
      }
      box(g, 'brq', 5.2, 2.1, 4.4, T(0, 1.05, 0), 0.02);
      const s = new THREE.Shape();
      s.moveTo(-2.45, 0);
      s.lineTo(2.45, 0);
      s.lineTo(0, 1.4);
      s.closePath();
      put(g, 'tuil', new THREE.ExtrudeGeometry(s, { depth: 5.5, bevelEnabled: false }), T(-2.75, 2.1, 0, 0, H, 0));
      box(g, 'body', 2.1, 1.7, 0.1, T(-0.9, 0.86, 2.2), 0.02);
      for (let i = 0; i < 4; i++) box(g, 'dark', 2, 0.03, 0.12, T(-0.9, 0.3 + i * 0.4, 2.2), 0.004);
      win(g, 1.5, 1.2, 2.2, 1, 0.8);
      box(g, 'white', 2.6, 0.4, 0.08, T(-0.6, 2.35, 2.25), 0.01);
      cyl(g, 'brq', 0.2, 1.1, T(1.6, 3.3, -0.8));
    },
    /* les lieux de la vallée gardent leur bâtisse d'origine */
    lieu(g, w, h, b) {
      const k = b?.site || 'ferme',
        wd = (x, y, z, a, c, s) => win(g, x, y, z, a, c, s),
        roof = (W, D, y, m, H1 = 1.2, x = 0, z = 0) => {
          const s = new THREE.Shape();
          s.moveTo(-D / 2 - 0.2, 0);
          s.lineTo(D / 2 + 0.2, 0);
          s.lineTo(0, H1);
          s.closePath();
          put(g, m, new THREE.ExtrudeGeometry(s, { depth: W + 0.3, bevelEnabled: false }), T(x - W / 2 - 0.15, y, z, 0, H, 0));
        };
      if (k == 'casse') {
        box(g, 'zinc', 2.6, 1.7, 2.2, T(-1.4, 0.85, -1.4), 0.02);
        for (let i = 0; i < 9; i++) {
          const x = -1.6 + (i % 3) * 1.6,
            y = 0.25 + ((i / 3) | 0) * 0.42,
            z = 1.1 + (i % 2) * 0.15;
          box(g, ['red', 'body', 'zinc', 'body2'][i % 4], 1.4, 0.3, 0.7, T(x, y, z, 0, (((i * 7) % 5) - 2) * 0.06), 0.08);
          box(g, 'glassd', 0.7, 0.16, 0.6, T(x, y + 0.2, z, 0, (((i * 7) % 5) - 2) * 0.06), 0.05);
        }
      } else if (k == 'moulin') {
        cyl(g, 'crep', 1.25, 4, T(0, 2, 0), 0.95, 20);
        put(g, 'tuil', new THREE.ConeGeometry(1.2, 1.1, 20), T(0, 4.55, 0));
        for (let i = 0; i < 4; i++) {
          const a = i * H + 0.5;
          bar(g, 'wood', V(0, 3.6, 1.15), V(Math.cos(a) * 2.6, 3.6 + Math.sin(a) * 2.6, 1.2), 0.05);
          box(g, 'white', 1.9, 0.5, 0.03, T(Math.cos(a) * 1.6, 3.6 + Math.sin(a) * 1.6, 1.22, 0, 0, a), 0.005);
        }
        wd(0, 1.2, 1.2, 0.5, 0.6);
      } else if (k == 'gare') {
        box(g, 'brq', 4.6, 2.2, 2, T(0, 1.1, -1), 0.02);
        roof(4.6, 2, 2.2, 'tuil', 0.9, 0, -1);
        for (let i = 0; i < 4; i++) wd(-1.7 + i * 1.13, 1.2, 0, 0.5, 1);
        box(g, 'crep', 5.6, 0.3, 1.5, T(0, 0.15, 0.9), 0.02);
        for (const z of [1.95, 2.35]) box(g, 'steel', 6, 0.05, 0.05, T(0, 0.06, z), 0.005);
        for (let i = 0; i < 14; i++) box(g, 'wood', 0.14, 0.05, 0.8, T(-2.8 + i * 0.43, 0.02, 2.15), 0.005);
        cyl(g, 'white', 0.28, 0.06, T(0, 2.1, 0.06, H));
      } else if (k == 'marche') {
        for (let i = 0; i < 4; i++) {
          const x = -1.6 + (i % 2) * 3.2,
            z = -1.4 + (i >> 1) * 2.8;
          for (const a of [-1, 1]) for (const c of [-0.7, 0.7]) bar(g, 'wood', V(x + a, 0, z + c), V(x + a, 1.7, z + c), 0.04);
          for (let j = 0; j < 6; j++)
            box(g, j % 2 ? 'white' : ['red', 'body', 'body2', 'red'][i], 0.36, 0.05, 1.8, T(x - 0.95 + j * 0.38, 1.78, z, 0.16), 0.01);
          box(g, 'wood', 1.9, 0.08, 1, T(x, 0.75, z), 0.01);
          for (let j = 0; j < 4; j++) box(g, ['red', 'leaf', 'body2'][(i + j) % 3], 0.34, 0.2, 0.6, T(x - 0.65 + j * 0.43, 0.88, z), 0.04);
        }
      } else if (k == 'refuge') {
        box(g, 'wood', 4.2, 1.9, 3.2, T(0, 1.35, 0), 0.03);
        box(g, 'crep', 4.4, 0.5, 3.4, T(0, 0.25, 0), 0.03);
        roof(4.6, 3.9, 2.3, 'zinc', 1.7);
        for (const x of [-1.2, 1.2]) wd(x, 1.4, 1.6, 0.7, 0.7);
        box(g, 'body', 0.7, 1.4, 0.08, T(0, 1.2, 1.62), 0.02);
        cyl(g, 'brq', 0.22, 1.4, T(1.3, 3.7, -0.6));
        box(g, 'wood', 4.4, 0.1, 0.9, T(0, 0.55, 2.1), 0.01);
      } else if (k == 'carriere') {
        for (let i = 0; i < 12; i++)
          ball(
            g,
            i % 3 ? 'crep' : 'asph',
            Math.cos(i * 2.4) * (1.6 + (i % 3) * 0.3),
            0.3,
            Math.sin(i * 2.4) * (1.5 + (i % 2) * 0.4),
            0.55,
            0.5 + (i % 4) * 0.12,
            0.5,
          );
        box(g, 'body2', 1.2, 1.4, 1.2, T(0, 1.9, 0), 0.05);
        for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) bar(g, 'dark', V(x * 1.3, 0, z * 1.3), V(x, 1.3, z), 0.07);
        bar(g, 'dark', V(-2.6, 0.3, 0), V(0, 2.9, 0), 0.12);
      } else {
        box(g, 'brq', 3.4, 2.2, 2.6, T(-1, 1.1, 0), 0.02);
        roof(3.4, 2.6, 2.2, 'tuil', 1.3, -1);
        box(g, 'red', 1.3, 1.5, 0.1, T(-1, 0.76, 1.32), 0.02);
        cyl(g, 'zinc', 0.8, 3.4, T(1.7, 1.7, -0.6), 0.8, 22);
        put(g, 'zinc', new THREE.SphereGeometry(0.8, 22, 9, 0, 6.3, 0, H), T(1.7, 3.4, -0.6));
        for (let i = 0; i < 4; i++) cyl(g, 'body2', 0.42, 0.7, T(1 + (i % 2) * 0.95, 0.42, 1.5 + (i >> 1) * 0.02 - 0.3 * (i % 2), H), 0.42, 16);
      }
    },
    ent(g) {
      box(g, 'zinc', 5.6, 2.5, 5.4, T(0, 1.25, 0), 0.02);
      for (const s of [-1, 1]) box(g, 'tuil', 3.05, 0.12, 5.7, T(s * 1.42, 2.95, 0, 0, 0, -s * 0.3), 0.02);
      box(g, 'body', 2.4, 1.9, 0.1, T(0, 0.96, 2.7), 0.02);
      bar(g, 'dark', V(-1.15, 0.1, 2.77), V(1.15, 1.85, 2.77), 0.04);
    },
  };
  function building(b, prog) {
    const g = new THREE.Group(),
      q = grp(g);
    World.setOwn(3);
    M[b.k](q, b.w, b.h, b);
    World.setOwn(0);
    bake(g);
    if (prog < 1) {
      const c = new THREE.Group(),
        y = grp(c),
        W = b.w * CS - 0.2,
        D = b.h * CS - 0.2;
      World.setOwn(3);
      for (let i = 0; i <= b.w * 2; i++)
        for (const s of [-1, 1])
          bar(y, 'body2', V(-W / 2 + (i * W) / b.w / 2, 0, (s * D) / 2), V(-W / 2 + (i * W) / b.w / 2, 3.4, (s * D) / 2), 0.035);
      for (let i = 0; i <= b.h * 2; i++)
        for (const s of [-1, 1])
          bar(y, 'body2', V((s * W) / 2, 0, -D / 2 + (i * D) / b.h / 2), V((s * W) / 2, 3.4, -D / 2 + (i * D) / b.h / 2), 0.035);
      for (let j = 1; j < 4; j++)
        for (const s of [-1, 1]) {
          bar(y, 'body2', V(-W / 2, j * 1.05, (s * D) / 2), V(W / 2, j * 1.05, (s * D) / 2), 0.03);
          bar(y, 'body2', V((s * W) / 2, j * 1.05, -D / 2), V((s * W) / 2, j * 1.05, D / 2), 0.03);
          box(y, 'wood', W, 0.05, 0.3, T(0, j * 1.05, s * (D / 2 - 0.1)), 0.01);
        }
      box(y, 'trk', W, 0.06, D, T(0, 0.03, 0), 0.01);
      const cx = W / 2 + 0.5;
      box(y, 'body2', 0.28, 9, 0.28, T(cx, 4.5, -D / 2), 0.03);
      const f = grp(c, T(cx, 9, -D / 2));
      box(f, 'body2', 7, 0.22, 0.22, T(-2.4, 0, 0), 0.02);
      box(f, 'dark', 0.7, 0.5, 0.4, T(1.3, -0.2, 0), 0.03);
      bar(f, 'dark', V(-4.6, 0, 0), V(-4.6, -3.2, 0), 0.02);
      box(f, 'wood', 0.9, 0.15, 0.5, T(-4.6, -3.3, 0), 0.02);
      World.setOwn(0);
      bake(c);
      g.add(c);
      g.userData = { c, f, main: g.children[0] };
    }
    return g;
  }
  function scene() {
    const S = new THREE.Scene(),
      sun = World.light(S, 44, 2048),
      hemi = new THREE.HemisphereLight(0xdfeaf0, 0x6a7048, 1.2);
    sun.position.set(26, 40, 24);
    sun.shadow.camera.far = 130;
    sun.shadow.normalBias = 0.06;
    sun.shadow.autoUpdate = false;
    S.add(hemi);
    S.background = new THREE.Color();
    S.fog = new THREE.Fog(0, 90, 260);
    const gm = World.proc('herbe', 1),
      G = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-H), gm);
    {
      const u = G.geometry.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 500, u.getY(i) * 500);
    }
    G.receiveShadow = true;
    S.add(G);
    const st = grp(S),
      D = (H0 * CS) / 2;
    World.setOwn(3);
    box(st, 'asph', 420, 0.05, 5.2, T(0, 0.02, D + 5), 0.005);
    for (let i = -24; i < 24; i++) box(st, 'white', 1.6, 0.052, 0.12, T(i * 4, 0.022, D + 5), 0.004);
    World.setOwn(0);
    /* arbres du voisinage, tirés sans se toucher */
    const spots = [];
    let sd = 77;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let g = 0; g < 900 && spots.length < 90; g++) {
      const a = rnd() * 6.283,
        d = 52 + rnd() * 75,
        x = Math.cos(a) * d * 1.25,
        z = Math.sin(a) * d;
      if (
        Math.abs(z - D - 5) < 7 ||
        (Math.abs(x) < (W0 * CS) / 2 + 4 && Math.abs(z) < D + 3) ||
        (z > 30 && Math.abs(x) < 60 && z < 75) ||
        spots.some((p) => Math.hypot(p[0] - x, p[1] - z) < 5)
      )
        continue;
      spots.push([x, z, 0.8 + rnd() * 0.8]);
    }
    const cap = World.cap,
      ico = World.blend(
        [
          cap(V(0, 0, 0), V(0, 0.3, 0), 1.05, 0.95),
          cap(V(0.75, -0.25, 0.2), V(0.8, -0.1, 0.25), 0.72, 0.7),
          cap(V(-0.7, -0.2, 0.35), V(-0.75, 0, 0.3), 0.74, 0.68),
          cap(V(-0.1, -0.3, -0.8), V(0, -0.1, -0.8), 0.76, 0.7),
          cap(V(0.2, 0.85, 0.05), V(0.25, 1, 0), 0.66, 0.55),
        ],
        0.31,
        0.22,
        0.075,
      );
    {
      const p = ico.attributes.position,
        c = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const k =
          0.62 + 0.38 * Math.min(1, Math.max(0, (p.getY(i) + 1.1) / 2.2)) + Math.sin(p.getX(i) * 9 + p.getZ(i) * 7) * Math.cos(p.getY(i) * 8) * 0.09;
        c.set([k, k, k * 0.96], i * 3);
      }
      ico.setAttribute('color', new THREE.BufferAttribute(c, 3));
    }
    const crown = new THREE.InstancedMesh(ico, std({ color: 0xffffff, roughness: 1, vertexColors: true }), 400),
      trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.22, 2.4, 6), std({ color: 0x66503b, roughness: 1 }), 400);
    for (const m of [crown, trunk]) {
      m.castShadow = true;
      m.frustumCulled = false;
      S.add(m);
    }
    bake(S);
    const dyn = new THREE.Group();
    S.add(dyn);
    const pts = [];
    for (let x = 0; x <= W0; x++) pts.push(pos(x, 0).setY(0.06), pos(x, H0).setY(0.06));
    for (let y = 0; y <= H0; y++) pts.push(pos(0, y).setY(0.06), pos(W0, y).setY(0.06));
    const grid = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.28 }),
    );
    grid.visible = false;
    S.add(grid);
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xe6a322, transparent: true, opacity: 0.45, depthWrite: false }),
    );
    mark.visible = false;
    S.add(mark);
    /* camions : un seul modèle, dessiné par lots */
    const TK = [];
    {
      const g = new THREE.Group(),
        q = grp(g);
      World.setOwn(3);
      box(q, 'red', 0.9, 0.95, 1.05, T(1.35, 0.85, 0), 0.1);
      box(q, 'glassd', 0.06, 0.42, 0.85, T(1.81, 1.05, 0), 0.02);
      box(q, 'crep', 2.7, 1.35, 1.2, T(-0.5, 1.1, 0), 0.04);
      box(q, 'dark', 3.6, 0.14, 0.9, T(0, 0.4, 0), 0.02);
      for (const x of [-1.3, -0.7, 1.25]) for (const z of [-0.5, 0.5]) cyl(q, 'rubber', 0.3, 0.2, T(x, 0.3, z, H), 0.3, 14);
      for (const z of [-0.35, 0.35]) box(q, 'lamp', 0.04, 0.12, 0.16, T(1.82, 0.6, z), 0.01);
      World.setOwn(0);
      bake(g);
      g.children[0].children.forEach((m) => {
        const o = new THREE.InstancedMesh(m.geometry, m.material, 12);
        o.count = 0;
        o.castShadow = true;
        o.frustumCulled = false;
        S.add(o);
        TK.push(o);
      });
    }
    const M4 = new THREE.Matrix4(),
      col = new THREE.Color(),
      col3 = V(1, 1, 1);
    return {
      scene: S,
      sun,
      dyn,
      grid,
      mark,
      cam: 300,
      trucks(L) {
        for (const m of TK) {
          m.count = Math.min(12, L.length);
          L.slice(0, 12).forEach((t, i) => {
            M4.makeRotationY(t.a).setPosition(t.x, 0, t.z);
            m.setMatrixAt(i, M4);
          });
          m.instanceMatrix.needsUpdate = true;
        }
      },
      /* clôtures, parcelles à vendre et arbres suivent ce que tu possèdes */
      land(Z, season) {
        while (dyn.children.length) World.trash(dyn.children[0]);
        const g = grp(dyn);
        World.setOwn(3);
        const tr = [...spots];
        let q = 5;
        const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < NX * NY; i++) {
          const x = i % NX,
            y = (i / NX) | 0,
            a = pos(x * PW, y * PH),
            w = PW * CS,
            h = PH * CS;
          if (Z.p.includes(i)) {
            box(g, 'trk', w - 0.3, 0.035, h - 0.3, T(a.x + w / 2, 0.012, a.z + h / 2), 0.01);
            for (const [dx, dy] of [
              [0, -1],
              [0, 1],
              [-1, 0],
              [1, 0],
            ]) {
              const X = x + dx,
                Y = y + dy;
              if (X >= 0 && Y >= 0 && X < NX && Y < NY && Z.p.includes(X + NX * Y)) continue;
              const hz = dy != 0,
                L = hz ? w : h,
                n = Math.round(L / 2.13);
              for (let k = 0; k <= n; k++) {
                if (dy > 0 && y == NY - 1 && x == 1 && k > 4 && k < 8) continue;
                const px1 = hz ? a.x + (k * L) / n : a.x + (dx > 0 ? w : 0),
                  pz = hz ? a.z + (dy > 0 ? h : 0) : a.z + (k * L) / n;
                box(g, 'wood', 0.12, 1, 0.12, T(px1, 0.5, pz), 0.01);
                if (k < n && !(dy > 0 && y == NY - 1 && x == 1 && k > 3 && k < 8))
                  for (const yy of [0.45, 0.82])
                    box(g, 'wood', hz ? L / n : 0.05, 0.09, hz ? 0.05 : L / n, T(px1 + (hz ? L / n / 2 : 0), yy, pz + (hz ? 0 : L / n / 2)), 0.008);
              }
            }
          } else if (Z.one) {
            for (let k = 0; k < 7; k++) tr.push([a.x + 2 + rr() * (w - 4), a.z + 2 + rr() * (h - 4), 0.7 + rr() * 0.7]);
          } else {
            const cx = a.x + w / 2,
              cz = a.z + h - 2;
            bar(g, 'wood', V(cx - 0.9, 0, cz), V(cx - 0.9, 2.2, cz), 0.07);
            bar(g, 'wood', V(cx + 0.9, 0, cz), V(cx + 0.9, 2.2, cz), 0.07);
            box(g, 'white', 2.3, 1, 0.08, T(cx, 1.75, cz), 0.02);
            box(g, 'red', 1.7, 0.3, 0.1, T(cx, 1.8, cz), 0.01);
            for (let k = 0; k < 9; k++) {
              const X = a.x + 2 + rr() * (w - 4),
                z = a.z + 2 + rr() * (h - 6);
              tr.push([X, z, 0.6 + rr() * 0.6]);
            }
          }
        }
        World.setOwn(0);
        bake(dyn);
        crown.count = trunk.count = Math.min(400, tr.length);
        tr.slice(0, 400).forEach(([x, z, s], i) => {
          M4.makeScale(s, s, s).setPosition(x, 1.2 * s, z);
          trunk.setMatrixAt(i, M4);
          M4.makeRotationY(i * 1.7)
            .scale(col3.set(s, s * (1 + (i % 3) * 0.14), s))
            .setPosition(x, 3.1 * s, z);
          crown.setMatrixAt(i, M4);
          col.setHSL(
            season.au ? 0.06 + ((i * 7) % 10) * 0.008 : 0.22 + ((i * 7) % 10) * 0.008,
            season.sn ? 0.06 : season.au ? 0.6 : 0.4,
            season.sn ? 0.72 : 0.34 + (i % 4) * 0.03,
          );
          crown.setColorAt(i, col);
        });
        crown.instanceMatrix.needsUpdate = trunk.instanceMatrix.needsUpdate = true;
        crown.instanceColor.needsUpdate = true;
        gm.color.set(season.sn ? 0xffffff : season.au ? 0xffe2b0 : 0xffffff);
        gm.emissive.set(season.sn ? 0x6a7078 : 0);
      },
      cell: (p) => [Math.floor(p.x / CS + W0 / 2), Math.floor(p.z / CS + H0 / 2)],
      /* le réseau : un poteau par bâtiment, et des câbles qui les relient au plus court */
      reseau(L) {
        if (this.rs) World.trash(this.rs);
        const g = (this.rs = new THREE.Group()),
          b = grp(g);
        S.add(g);
        if (L.length < 2) return;
        World.setOwn(3);
        const P = L.map((q) => pos(q.x + (q.k == 'gar' ? 0 : q.w) - 0.06, q.y + 0.08));
        for (const p of P) {
          cyl(b, 'wood', 0.1, 6.2, T(p.x, 3.1, p.z), 0.13, 10);
          box(b, 'wood', 1.3, 0.12, 0.12, T(p.x, 5.8, p.z, 0, 0.5), 0.01);
          for (const o of [-0.5, 0.5]) cyl(b, 'white', 0.05, 0.14, T(p.x + Math.cos(0.5) * o, 5.93, p.z - Math.sin(0.5) * o), 0.04, 8);
        }
        const on = [0],
          off = P.map((_, i) => i).slice(1);
        while (off.length) {
          let m = 1e9,
            A = 0,
            B1 = 0;
          for (const i of on)
            for (const j of off) {
              const d = P[i].distanceTo(P[j]);
              if (d < m) {
                m = d;
                A = i;
                B1 = j;
              }
            }
          on.push(B1);
          off.splice(off.indexOf(B1), 1);
          for (const o of [-0.5, 0.5]) {
            const f = P[A],
              t = P[B1],
              ox = Math.cos(0.5) * o,
              oz = -Math.sin(0.5) * o;
            pipe(
              b,
              'dark',
              [0, 0.25, 0.5, 0.75, 1].map((u) =>
                V(f.x + (t.x - f.x) * u + ox, 6 - Math.sin(u * Math.PI) * Math.min(1.5, m * 0.06), f.z + (t.z - f.z) * u + oz),
              ),
              0.035,
            );
          }
        }
        World.setOwn(0);
        bake(g);
      },
      look(n, r) {
        const d = 1 - n * 0.86;
        S.background
          .set(0xb4c4cc)
          .lerp(col.set(0x8e979c), r)
          .multiplyScalar(1 - n * 0.9);
        S.fog.color.copy(S.background);
        sun.intensity = (3.2 - r * 1.9) * d;
        sun.color.set(0xfff1dc);
        if (n > 0.5) sun.color.set(0x93a9d8);
        hemi.intensity = 1.25 * (1 - n * 0.74);
        mats.win.emissiveIntensity = n * 1.8;
        for (const m in mats) mats[m].envMapIntensity = 0.7 * (1 - n * 0.8);
        return 1.05;
      },
    };
  }
  return { K, SITE, CS, PW, PH, NX, NY, W0, H0, PRICE, FIRST, START, parcel, owned, clear, price, time, pos, building, scene };
})();
