/* Pièces à dessin des véhicules à quatre roues : jantes, sièges, rétroviseurs, capot, toit, pare-chocs.
   Le monde 3D prête ses outils (boîtes, tubes, coques…) et reçoit des fonctions qui dessinent une pièce à la fois.
   Ajouter un dessin : une entrée dans Sim.DES.v (nom, texte, effets), et la même place ici. */
const Carrosserie = (K) => {
  const { box, cyl, tor, bar, ball, pipe, coque, pan, put, sph, T, TS, V, grp, smooth } = K,
    PI = Math.PI,
    H = PI / 2,
    Z = [-1, 1];
  const tour = (n, f) => {
    for (let i = 0; i < n; i++) f((i * PI * 2) / n, i);
  };

  /* ---------- jantes ----------
     w : la roue, r : rayon de la jante, f : où se trouve sa face, g : côté (1 ou -1), m : matière, C : peinture du véhicule */
  function jante(w, r, f, g, m, C, d) {
    const M = m || 'alu',
      P = (a, q, o = 0, ...e) => T(Math.cos(a) * q * r, Math.sin(a) * q * r, f + g * o * r, ...e),
      pt = (...e) => dosV(P(...e)),
      branche = (a, q0, q1, l, e, role = M, o = 0) => box(w, role, (q1 - q0) * r, l * r, e * r, P(a, (q0 + q1) / 2, o, 0, 0, a), 0.05 * r),
      moyeu = (q = 0.2, role = 'chrome') => ball(w, role, 0, 0, f + g * 0.03 * r, q * r, q * r, 0.12 * r),
      bord = (role = M) => tor(w, role, r * 0.93, r * 0.06, T(0, 0, f)),
      ecrous = (n = 5, q = 0.28, role = 'dark') => tour(n, (a) => cyl(w, role, r * 0.035, r * 0.08, P(a, q, 0.04, H), r * 0.035, 6)),
      plat = (role, q, o = 0) => cyl(w, role, r * q, r * 0.06, T(0, 0, f + g * o * r, H), r * q, 36);
    if (d == 1) {
      tour(5, (a) => branche(a, 0.1, 0.95, 0.24, 0.16));
      moyeu(0.24, M);
      ecrous();
      bord();
    }
    if (d == 2) {
      tour(28, (a, i) => bar(w, m || 'chrome', pt(a + (i % 2 ? 0.5 : -0.5), 0.18, 0.12), pt(a, 0.93), r * 0.017));
      moyeu(0.2);
      bord(m || 'chrome');
    }
    if (d == 3) {
      tour(14, (a) => box(w, M, r * 0.68, r * 0.13, r * 0.04, P(a, 0.58, 0.02, 0, 0, a).multiply(T(0, 0, 0, 0.6 * g)), r * 0.02));
      plat(M, 0.28, 0.03);
      moyeu(0.13);
      bord();
    }
    if (d == 4) {
      tour(5, (a) => {
        branche(a, 0.12, 0.5, 0.2, 0.15);
        for (const o of Z) bar(w, M, pt(a, 0.46), pt(a + o * 0.27, 0.93), r * 0.065);
      });
      moyeu(0.2, M);
      ecrous();
      bord();
    }
    if (d == 5) {
      plat(M, 0.92);
      tour(16, (a) => box(w, 'dark', r * 0.13, r * 0.045, r * 0.03, P(a, 0.76, 0.03, 0, 0, a), r * 0.015));
      tor(w, 'dark', r * 0.5, r * 0.014, T(0, 0, f + g * 0.035 * r));
      moyeu(0.17);
    }
    if (d == 6) {
      plat('chrome', 0.94);
      for (const [q, e] of [
        [0.78, 0.05],
        [0.56, 0.065],
      ])
        tor(w, 'chrome', r * q, r * e, T(0, 0, f + g * 0.03 * r));
      plat(C, 0.38, 0.05);
      moyeu(0.24);
    }
    if (d == 7) {
      tour(10, (a) => branche(a, 0.14, 0.95, 0.09, 0.14));
      moyeu(0.2, M);
      ecrous(5, 0.2);
      bord();
    }
    if (d == 8) {
      tour(3, (a) => {
        branche(a + H, 0.1, 0.95, 0.4, 0.14);
        branche(a + H, 0.3, 0.86, 0.16, 0.05, 'dark', 0.06);
      });
      moyeu(0.26, M);
      bord();
    }
    if (d == 9) {
      tour(16, (a, i) => {
        const o = i % 2 ? 1 : -1;
        bar(w, M, pt(a, 0.2, 0.05), pt(a + o * 0.62, 0.92), r * 0.03);
        bar(w, M, pt(a, 0.2, 0.05), pt(a - o * 0.28, 0.92), r * 0.03);
      });
      plat(M, 0.24, 0.05);
      plat('gold', 0.13, 0.09);
      tor(w, M, r * 0.9, r * 0.075, T(0, 0, f));
      tour(24, (a) => cyl(w, 'gold', r * 0.02, r * 0.03, P(a, 0.9, 0.08, H), r * 0.02, 6));
    }
    if (d == 10) {
      tour(6, (a) => branche(a, 0.1, 0.9, 0.28, 0.1, 'dark'));
      moyeu(0.22, 'dark');
      tor(w, m || C, r * 0.88, r * 0.095, T(0, 0, f + g * 0.02 * r));
      tour(18, (a) => cyl(w, 'steel', r * 0.035, r * 0.05, P(a, 0.88, 0.11, H), r * 0.035, 6));
    }
    if (d == 11) {
      plat(M, 0.92);
      tour(8, (a) => {
        cyl(w, 'dark', r * 0.135, r * 0.04, P(a, 0.63, 0.025, H), r * 0.135, 18);
        tor(w, M, r * 0.14, r * 0.02, P(a, 0.63, 0.04));
      });
      ecrous(5, 0.24);
      moyeu(0.14);
    }
    if (d == 12) {
      tour(12, (a) => bar(w, 'wood', pt(a, 0.16, 0.03), pt(a, 0.9), r * 0.065, r * 0.045));
      tor(w, 'wood', r * 0.88, r * 0.07, T(0, 0, f));
      plat('gold', 0.26, 0.05);
      ecrous(6, 0.18, 'steel');
      moyeu(0.1, 'gold');
    }
    if (d == 13) {
      tour(7, (a) => {
        put(w, M, new K.THREE.SphereGeometry(1, 14, 8), P(a, 0.55, 0, 0, 0, a).multiply(TS(0, 0, 0, r * 0.38, r * 0.165, r * 0.07)));
      });
      moyeu(0.22, C);
      bord();
    }
    if (d == 14) {
      plat('sombre', 0.94);
      tor(w, 'led', r * 0.82, r * 0.028, T(0, 0, f + g * 0.035 * r));
      tour(3, (a) => box(w, 'led', r * 0.5, r * 0.03, r * 0.02, P(a + H, 0.5, 0.035, 0, 0, a + H), r * 0.006));
      moyeu(0.14, 'dark');
    }
  }

  /* ---------- sièges ----------
     x, y : le milieu de l'assise, l : sa largeur, h : hauteur du dossier */
  function siege(U, C, x, y, z, l, h, d) {
    const q = l / 0.4,
      dos = (a = 0.17) => T(x - 0.19 * q, y + 0.03 + h / 2, z, 0, 0, a),
      D = (a, u, v, o = 0) => dos(a).multiply(T(o, u, v)),
      assise = (r, e = 0.1) => box(U, r, 0.4 * q, e, l, T(x, y, z), 0.045 * q);
    if (d == 1) {
      coque(
        U,
        C,
        [
          [x - 0.24 * q, y - 0.06, y + h * 0.98, l * 0.44, 0.04, 0.03],
          [x - 0.14 * q, y - 0.06, y + h * 0.5, l * 0.52, 0.04, 0.03],
          [x + 0.06 * q, y - 0.06, y + 0.1, l * 0.52, 0.04, 0.03],
          [x + 0.22 * q, y - 0.05, y + 0.06, l * 0.46, 0.03, 0.03],
        ],
        5,
        T(0, 0, z),
      );
      box(U, 'cloth', 0.3 * q, 0.03, l * 0.7, T(x + 0.03, y + 0.09, z), 0.012);
      box(U, 'cloth', 0.03, h * 0.7, l * 0.62, D(0.2, 0, 0, 0.09 * q), 0.012);
    }
    if (d == 2) {
      assise('leather');
      box(U, 'leather', 0.1 * q, h, l * 0.96, dos(), 0.045);
      for (const v of [-0.34, -0.12, 0.12, 0.34]) {
        box(U, 'dark', 0.38 * q, 0.012, 0.012, T(x, y + 0.05, z + v * l), 0.003);
        box(U, 'dark', 0.012, h * 0.92, 0.012, D(0.17, 0, v * l, 0.05 * q), 0.003);
      }
      for (const o of Z) bar(U, 'chrome', V(x - 0.16, y + 0.2, z + o * l * 0.52), V(x + 0.12, y + 0.18, z + o * l * 0.52), 0.014);
    }
    if (d == 3) {
      pan(
        U,
        'metal',
        [
          [-0.2 * q, -l * 0.44],
          [0.16 * q, -l * 0.5],
          [0.22 * q, -l * 0.2],
          [0.22 * q, l * 0.2],
          [0.16 * q, l * 0.5],
          [-0.2 * q, l * 0.44],
        ],
        0.02,
        T(x, y + 0.04, z, H),
        0.006,
      );
      for (let i = 0; i < 9; i++) cyl(U, 'dark', 0.02, 0.026, T(x - 0.1 + (i % 3) * 0.1, y + 0.042, z + (((i / 3) | 0) - 1) * l * 0.26), 0.02, 12);
      box(U, 'metal', 0.02, h * 0.34, l * 0.9, T(x - 0.2 * q, y + 0.03 + h * 0.3, z, 0, 0, 0.15), 0.008);
      pipe(
        U,
        'steel',
        Array.from({ length: 30 }, (_, i) => V(x + Math.cos(i * 1.1) * 0.045, y - 0.1 + i * 0.0045, z + Math.sin(i * 1.1) * 0.045)),
        0.008,
      );
    }
    if (d == 4) {
      assise('cloth', 0.12);
      box(U, 'cloth', 0.12 * q, h * 0.8, l, D(0.17, -h * 0.08, 0), 0.05);
      box(U, 'cloth', 0.1, 0.13, l * 0.6, D(0.17, h * 0.52, 0), 0.04);
      for (const o of Z) bar(U, 'chrome', dosV(D(0.17, h * 0.3, o * l * 0.16)), dosV(D(0.17, h * 0.5, o * l * 0.16)), 0.009);
    }
    if (d == 5) {
      for (let i = 0; i < 5; i++) box(U, 'wood', 0.38 * q, 0.022, l * 0.17, T(x, y + 0.03, z + (i - 2) * l * 0.205), 0.006);
      for (let i = 0; i < 4; i++) box(U, 'wood', 0.022, h * 0.2, l * 0.98, D(0.17, (i - 1.5) * h * 0.25, 0), 0.006);
      for (const o of Z) bar(U, 'dark', V(x - 0.16 * q, y, z + o * l * 0.36), dosV(D(0.17, h * 0.48, o * l * 0.36, -0.02)), 0.013);
    }
    if (d == 6) {
      for (const o of Z) {
        pipe(
          U,
          'chrome',
          [
            V(x + 0.2 * q, y - 0.06, z + o * l * 0.46),
            V(x - 0.16 * q, y - 0.04, z + o * l * 0.46),
            dosV(D(0.17, 0, o * l * 0.46)),
            dosV(D(0.17, h * 0.5, o * l * 0.42)),
          ],
          0.015,
        );
      }
      for (let i = 0; i < 6; i++) box(U, 'leather', 0.05, 0.012, l * 0.94, T(x - 0.14 * q + i * 0.062 * q, y - 0.01, z), 0.004);
      for (let i = 0; i < 6; i++) box(U, 'leather', 0.012, 0.055, l * 0.92, D(0.17, (i - 2.5) * h * 0.16, 0), 0.004);
    }
    if (d == 7) {
      assise('body2', 0.1);
      box(U, 'body2', 0.09 * q, h, l * 0.9, dos(), 0.045);
      for (const o of [-0.22, 0, 0.22]) {
        box(U, 'white', 0.36 * q, 0.01, l * 0.09, T(x, y + 0.052, z + o * l), 0.003);
        box(U, 'white', 0.01, h * 0.9, l * 0.09, D(0.17, 0, o * l, 0.048 * q), 0.003);
      }
    }
    if (d == 8) {
      assise('dark', 0.08);
      for (const o of Z) {
        box(U, 'dark', 0.34 * q, 0.1, 0.06, T(x, y + 0.07, z + o * l * 0.47), 0.025);
        box(U, 'dark', 0.14, h * 0.7, 0.05, D(0.17, -0.02, o * l * 0.46, 0.05), 0.02);
      }
      box(U, 'dark', 0.08 * q, h * 1.25, l * 0.86, D(0.17, h * 0.1, 0), 0.05);
      for (const o of Z) {
        box(U, 'red', 0.014, h * 0.85, 0.045, D(0.17, 0, o * l * 0.17, 0.05 * q), 0.004);
        cyl(U, 'dark', 0.03, 0.09 * q, D(0.17, h * 0.48, o * l * 0.2).multiply(T(0, 0, 0, 0, 0, H)), 0.03, 14);
      }
    }
    if (d == 9) {
      assise('cloth', 0.15);
      box(U, 'cloth', 0.15 * q, h * 1.05, l * 1.04, dos(0.24), 0.07);
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) sph(U, 'gold', 0.011, D(0.24, i * h * 0.3, j * l * 0.3, 0.075 * q));
      for (const o of Z) box(U, 'wood', 0.3 * q, 0.03, 0.06, T(x - 0.02, y + 0.2, z + o * l * 0.56), 0.01);
    }
  }
  const dosV = (m) => V(0, 0, 0).applyMatrix4(m);

  /* ---------- rétroviseurs ----------
     p : l'attache sur la portière, q : le miroir, g : côté, k : taille */
  function retro(U, C, p, q, g, k, d) {
    const [x, y] = q,
      z = q[2] * g,
      A = V(p[0], p[1], p[2] * g),
      B = V(x, y, z),
      glace = (X, r, ry = r) => cyl(U, 'chrome', r, 0.008, T(X, y, z, 0, 0, H).multiply(T(0, 0, 0)), r, 20),
      bras = (r, e = B) => bar(U, 'dark', A, e, r * k);
    if (d == 1) {
      bras(0.01);
      cyl(U, 'dark', 0.062 * k, 0.022 * k, T(x, y, z, 0, 0, H), 0.05 * k, 24);
      tor(U, 'chrome', 0.062 * k, 0.008 * k, T(x - 0.01 * k, y, z, 0, H));
      glace(x - 0.013 * k, 0.056 * k);
    }
    if (d == 2) {
      bras(0.014);
      ball(U, 'chrome', x + 0.035 * k, y, z, 0.1 * k, 0.05 * k, 0.05 * k);
      tor(U, 'chrome', 0.05 * k, 0.006 * k, T(x - 0.03 * k, y, z, 0, H));
      cyl(U, 'dark', 0.045 * k, 0.01 * k, T(x - 0.035 * k, y, z, 0, 0, H), 0.045 * k, 20);
    }
    if (d == 3) {
      bras(0.016);
      box(U, 'dark', 0.055 * k, 0.1 * k, 0.15 * k, T(x, y, z), 0.016 * k);
      box(U, 'chrome', 0.006, 0.08 * k, 0.13 * k, T(x - 0.03 * k, y, z), 0.003);
    }
    if (d == 4) {
      for (const o of [0, 0.03]) bar(U, 'dark', V(A.x, A.y + o * k, A.z), V(x, y - 0.02 * k + o * k, z), 0.006 * k);
      coque(
        U,
        C,
        [
          [x - 0.04 * k, y - 0.03 * k, y + 0.03 * k, 0.08 * k, 0.02 * k, 0.02 * k],
          [x + 0.02 * k, y - 0.026 * k, y + 0.03 * k, 0.07 * k, 0.02 * k, 0.02 * k],
          [x + 0.1 * k, y - 0.005 * k, y + 0.008 * k, 0.03 * k, 0.005 * k, 0.005 * k],
        ],
        4,
        T(0, 0, z),
      );
      box(U, 'chrome', 0.005, 0.045 * k, 0.13 * k, T(x - 0.042 * k, y, z), 0.002);
    }
    if (d == 5) {
      pan(
        U,
        'frmc',
        [
          [-0.05 * k, -0.02 * k],
          [0.06 * k, -0.01 * k],
          [0.03 * k, 0.02 * k],
          [-0.05 * k, 0.025 * k],
        ],
        Math.abs(B.z - A.z) + 0.02,
        T((A.x + x) / 2, (A.y + y) / 2, (A.z + z) / 2),
        0.003,
      );
      box(U, 'frmc', 0.06 * k, 0.075 * k, 0.13 * k, T(x, y + 0.012 * k, z), 0.012 * k);
      box(U, 'bleu', 0.005, 0.055 * k, 0.11 * k, T(x - 0.032 * k, y + 0.012 * k, z), 0.002);
    }
    if (d == 6) {
      const e = V(x + 0.05 * k, y + 0.02 * k, z + g * 0.1 * k);
      for (const o of [-0.05, 0.07]) bar(U, 'chrome', V(A.x, A.y + o * k, A.z), V(e.x, e.y + o * 0.6 * k, e.z), 0.008 * k);
      box(U, 'dark', 0.035 * k, 0.17 * k, 0.1 * k, T(e.x, e.y, e.z), 0.016 * k);
      box(U, 'chrome', 0.006, 0.145 * k, 0.08 * k, T(e.x - 0.02 * k, e.y, e.z), 0.003);
      cyl(U, 'dark', 0.034 * k, 0.02 * k, T(e.x, e.y - 0.13 * k, e.z, 0, 0, H), 0.034 * k, 16);
    }
    if (d == 7) {
      bar(U, 'sombre', A, B, 0.012 * k, 0.018 * k);
      ball(U, 'sombre', x, y, z, 0.045 * k, 0.026 * k, 0.03 * k);
      cyl(U, 'bleu', 0.014 * k, 0.012 * k, T(x - 0.042 * k, y, z, 0, 0, H), 0.014 * k, 14);
    }
    if (d == 8) {
      bras(0.02);
      ball(U, C, x + 0.01 * k, y, z, 0.075 * k, 0.055 * k, 0.08 * k);
      put(U, 'chrome', new K.THREE.SphereGeometry(1, 18, 10), TS(x - 0.045 * k, y, z, 0.022 * k, 0.044 * k, 0.066 * k));
    }
    if (d == 9) {
      bras(0.011);
      cyl(U, 'sombre', 0.06 * k, 0.03 * k, T(x, y, z, 0, 0, H), 0.06 * k, 26);
      tor(U, 'led', 0.052 * k, 0.005 * k, T(x - 0.016 * k, y, z, 0, H));
      tor(U, 'led', 0.052 * k, 0.005 * k, T(x + 0.017 * k, y, z, 0, H));
    }
  }

  /* ---------- ce qui se pose sur la tôle ----------
     la tôle est sondée point par point : la pièce suit la carrosserie, même sculptée */
  /* où est le capot, en part de la longueur depuis l'avant, et sa demi-largeur en part de la caisse */
  const CAPOT = {
      auto: [0.07, 0.33, 0.52],
      sup: [0.07, 0.32, 0.5],
      util: [0.06, 0.26, 0.5],
      cam: [0.03, 0.15, 0.5],
      camp: [0.02, 0.12, 0.5],
      trac: [0.05, 0.4, 0.3],
      tond: [0.05, 0.34, 0.34],
      bug: [0.1, 0.27, 0.3],
      quad: [0.07, 0.2, 0.24],
      mono: [0.08, 0.36, 0.2],
    },
    /* hauteur et demi-largeur des pare-chocs, puis l'avant et l'arrière du châssis là où il n'y a pas de tôle */
    CHOC = {
      auto: [0.33, 0.68],
      sup: [0.3, 0.66],
      util: [0.36, 0.68],
      cam: [0.56, 0.9],
      camp: [0.56, 0.86],
      bus: [0.5, 0.86],
      semi: [0.6, 0.94],
      trac: [0.74, 0.3],
      tond: [0.34, 0.22],
      bug: [0.36, 0.3],
      quad: [0.4, 0.26],
    };
  function pose(B, G, ty, s, C, q, RY) {
    const a9 = (k) => (K.Sim.pieces(ty).includes(k) ? s[k] | 0 : 0),
      c = a9('d1'),
      t = a9('d5'),
      p = a9('d2'),
      /* capot et toit : la tôle seule, jamais les vitres */ RT =
        c || t ? K.rayon(B, (o) => /^(vitre|glassd|pbris|glass|v[to]\d|lamp)$/.test(o)) : null,
      L = q.x1 - q.x0,
      M9 = Math.max(...q.prof.map((a) => a[1])),
      vs = K.Sim.TYPES[ty].vs || 1,
      haut = (x, z) => {
        const v = RT(V(x, M9 + 0.5, z), V(0, -1, 0), M9 + 0.5);
        return v ? M9 + 0.5 - v : null;
      };
    /* une nappe posée sur la tôle, épaisse de g */
    const nappe = (m, xa, xb, za, zb, g = 0.006, nx = 10, nz = 4) => {
        const P = [],
          Y = [];
        for (let i = 0; i <= nx; i++) {
          Y.push([]);
          for (let j = 0; j <= nz; j++) Y[i].push(haut(xa + ((xb - xa) * i) / nx, za + ((zb - za) * j) / nz));
        }
        /* un trou ou une marche dans la tôle : la nappe s'arrête là */
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            const v = [Y[i][j], Y[i + 1][j], Y[i + 1][j + 1], Y[i][j + 1]];
            if (v.some((a) => a == null) || Math.max(...v) - Math.min(...v) > 0.16 * vs) continue;
            const X = (i9) => xa + ((xb - xa) * i9) / nx,
              W = (j9) => za + ((zb - za) * j9) / nz,
              S = [V(X(i), v[0] + g, W(j)), V(X(i + 1), v[1] + g, W(j)), V(X(i + 1), v[2] + g, W(j + 1)), V(X(i), v[3] + g, W(j + 1))];
            for (const n of xb > xa == zb > za ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) P.push(...S[n].toArray());
          }
        if (!P.length) return;
        const o = new K.THREE.BufferGeometry();
        o.setAttribute('position', new K.THREE.Float32BufferAttribute(P, 3));
        o.setAttribute('uv', new K.THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
        smooth(o);
        put(G, m, o);
      },
      trait = (m, xa, xb, z, r, g = 0) => {
        let S = [];
        const fin = () => {
          if (S.length > 2) pipe(G, m, S, r);
          S = [];
        };
        for (let i = 0; i <= 10; i++) {
          const x = xa + ((xb - xa) * i) / 10,
            y = haut(x, z);
          if (y == null || (S.length && Math.abs(S.at(-1).y - y) > 0.14 * vs)) fin();
          if (y != null) S.push(V(x, y + g, z));
        }
        fin();
      },
      travers = (m, x, w, r, g = 0) => {
        const S = [];
        for (let i = 0; i <= 8; i++) {
          const z = -w + (w * i) / 4,
            y = haut(x, z);
          if (y != null) S.push(V(x, y + g, z));
        }
        if (S.length > 2) pipe(G, m, S, r);
      },
      pente = (x, e = 0.06) => Math.atan2((haut(x + e, 0) ?? 0) - (haut(x - e, 0) ?? 0), 2 * e);

    if (c && CAPOT[ty]) {
      const [a, b, u] = CAPOT[ty],
        xb = q.x1 - a * L,
        xa = q.x1 - b * L,
        w = q.hw * u,
        l = xb - xa,
        xm = (xa + xb) / 2,
        y0 = haut(xm, 0) ?? M9 * 0.6,
        k = Math.min(1.5, Math.max(0.5, w / 0.4)),
        bosse = (z, hw, h, x0 = xa + l * 0.08, x1 = xb - l * 0.14, ouv = 0) => {
          const S = [];
          for (let i = 0; i <= 6; i++) {
            const e = i / 6,
              x = x0 + (x1 - x0) * e,
              y = haut(x, z) ?? y0,
              f = ouv ? 0.25 + 0.75 * e : Math.sin(PI * Math.min(1, Math.max(0.04, e))) ** 0.55;
            S.push([x, y - 0.03, y + h * f, hw * (ouv ? 0.8 + 0.2 * e : 0.55 + 0.45 * f), Math.min(hw * 0.5, h * 0.55), 0.01]);
          }
          coque(G, C, S, 6, T(0, 0, z));
          if (ouv) box(G, 'dark', 0.012, h * 0.72, hw * 1.6, T(x1 + 0.004, (haut(x1, z) ?? y0) + h * 0.48, z), 0.01);
        };
      if (c == 1) for (const z of Z) nappe('white', xa, xb, z * w * 0.12, z * w * 0.42, 0.005);
      if (c == 2) bosse(0, w * 0.34, 0.085 * k, xa + l * 0.25, xa + l * 0.72, 1);
      if (c == 3) for (const z of Z) bosse(z * w * 0.5, w * 0.24, 0.06 * k);
      if (c == 4)
        for (const z of Z)
          for (let i = 0; i < 5; i++) {
            const x = xa + l * (0.22 + i * 0.13),
              y = haut(x, z * w * 0.62);
            if (y != null) box(G, 'dark', l * 0.06, 0.03 * k, w * 0.42, T(x, y + 0.006, z * w * 0.62, 0, 0, pente(x) + 0.35), 0.006);
          }
      if (c == 5) for (const z of [-0.6, -0.2, 0.2, 0.6]) trait(C, xa + l * 0.05, xb - l * 0.05, z * w, 0.014 * k, 0.002);
      if (c == 6) {
        nappe('frmc', xa, xb, -w * 0.66, w * 0.66, 0.006, 10, 6);
        for (const z of Z)
          for (const e of [0.1, 0.9]) {
            const x = xa + l * e,
              y = haut(x, z * w * 0.56);
            if (y != null) {
              cyl(G, 'chrome', 0.018 * k, 0.03 * k, T(x, y + 0.012, z * w * 0.56), 0.018 * k, 14);
              bar(G, 'steel', V(x - 0.02 * k, y + 0.03 * k, z * w * 0.56), V(x + 0.02 * k, y + 0.03 * k, z * w * 0.56), 0.003 * k);
            }
          }
      }
      if (c == 7)
        for (const e of [0.25, 0.72]) {
          const x = xa + l * e;
          for (const o of [-0.012, 0, 0.012]) travers('leather', x + o * k, w * 0.95, 0.009 * k, 0.006);
          for (const z of Z) {
            const y = haut(x, z * w * 0.5);
            if (y != null) box(G, 'gold', 0.06 * k, 0.014, 0.045 * k, T(x, y + 0.018, z * w * 0.5, 0, 0, pente(x)), 0.004);
          }
        }
      if (c == 8) {
        const x = xa + l * 0.45,
          y = haut(x, 0) ?? y0;
        box(G, 'dark', l * 0.36, 0.02, w * 0.84, T(x, y + 0.012, 0, 0, 0, pente(x)), 0.008);
        coque(
          G,
          C,
          [
            [x - l * 0.16, y, y + 0.07 * k, w * 0.3, 0.03 * k, 0.01],
            [x, y, y + 0.14 * k, w * 0.36, 0.05 * k, 0.01],
            [x + l * 0.16, y, y + 0.15 * k, w * 0.36, 0.05 * k, 0.01],
          ],
          6,
        );
        for (const z of Z) {
          cyl(G, 'dark', 0.045 * k, 0.02, T(x + l * 0.165, y + 0.085 * k, z * w * 0.16, 0, 0, H), 0.045 * k, 22);
          tor(G, 'chrome', 0.047 * k, 0.007 * k, T(x + l * 0.172, y + 0.085 * k, z * w * 0.16, 0, H));
        }
      }
      if (c == 9) for (let i = 0; i < 9; i++) travers('chrome', xa + l * (0.12 + i * 0.095), w * 0.5, 0.008 * k, 0.005);
      if (c == 10) {
        trait('chrome', xa, xb, 0, 0.012 * k, 0.004);
        const x = xb - l * 0.02,
          y = haut(x, 0) ?? y0;
        ball(G, 'chrome', x - 0.02 * k, y + 0.02 * k, 0, 0.05 * k, 0.018 * k, 0.03 * k);
        ball(G, 'chrome', x + 0.01 * k, y + 0.062 * k, 0, 0.055 * k, 0.022 * k, 0.018 * k, 0.3);
        sph(G, 'chrome', 0.018 * k, T(x + 0.06 * k, y + 0.086 * k, 0));
        for (const z of Z)
          pan(
            G,
            'chrome',
            [
              [0.02 * k, 0],
              [-0.13 * k, 0.06 * k],
              [-0.05 * k, 0],
            ],
            0.006,
            T(x + 0.01 * k, y + 0.066 * k, z * 0.02 * k, z * -0.7),
            0.001,
          );
      }
    }

    if (t) {
      const P = [],
        bas = { bus: 0.1, semi: 0.4, camp: 0.34, cam: 0.16 }[ty] ?? 0.15 * vs;
      for (const [x] of q.prof) {
        if (ty == 'semi' && (x < 2.1 || x > 3.2)) continue;
        const y = haut(x, 0);
        if (y != null && y > M9 - bas) P.push([x, y]);
      }
      if (P.length > 1) {
        const xa = P[0][0],
          xb = P.at(-1)[0],
          l = xb - xa,
          xm = (xa + xb) / 2;
        let w = q.hw;
        while (w > 0.1 && (haut(xm, w) ?? 0) < (haut(xm, 0) ?? M9) - 0.09 * vs) w -= 0.03;
        const k = Math.min(1.5, Math.max(0.6, w / 0.55)),
          n = Math.round(Math.min(16, 6 + l * 3));
        if (t == 1) for (const z of Z) nappe(['bus', 'camp'].includes(ty) ? 'body2' : 'white', xa, xb, z * w * 0.1, z * w * 0.38, 0.006, n);
        if (t == 2) nappe('body2', xa, xb, -w, w, 0.006, n + 6, 14);
        if (t == 3) {
          nappe('leather', xa, xb, -w, w, 0.008, n + 6, 14);
          for (const e of [0.25, 0.5, 0.75]) travers('dark', xa + l * e, w * 0.95, 0.005, 0.01);
        }
        if (t == 4) for (let i = -2; i < 3; i++) trait(C, xa + l * 0.06, xb - l * 0.06, i * w * 0.36, 0.016 * k, 0.003);
        if (t == 5) {
          nappe('sombre', xa + l * 0.1, xb - l * 0.06, -w * 0.74, w * 0.74, 0.008, n, 6);
          for (const z of Z) trait('chrome', xa + l * 0.1, xb - l * 0.06, z * w * 0.76, 0.009 * k, 0.006);
          travers('chrome', xa + l * 0.1, w * 0.74, 0.009 * k, 0.006);
          travers('chrome', xb - l * 0.06, w * 0.74, 0.009 * k, 0.006);
        }
        if (t == 6)
          for (const z of Z) {
            const y = Math.max(...[0.1, 0.3, 0.5, 0.7, 0.9].map((e) => haut(xa + l * e, z * w * 0.84) ?? 0)) + 0.05 * k;
            pipe(
              G,
              'chrome',
              [
                V(xa + l * 0.06, (haut(xa + l * 0.06, z * w * 0.84) ?? y) + 0.004, z * w * 0.84),
                V(xa + l * 0.14, y, z * w * 0.84),
                V(xm, y, z * w * 0.84),
                V(xb - l * 0.14, y, z * w * 0.84),
                V(xb - l * 0.06, (haut(xb - l * 0.06, z * w * 0.84) ?? y) + 0.004, z * w * 0.84),
              ],
              0.014 * k,
            );
            for (const e of [0.35, 0.65])
              bar(G, 'chrome', V(xa + l * e, y, z * w * 0.84), V(xa + l * e, (haut(xa + l * e, z * w * 0.84) ?? y) - 0.01, z * w * 0.84), 0.011 * k);
          }
        if (t == 7) {
          const c9 = (w * 1.7) / 6,
            m = Math.max(3, Math.round((l * 0.9) / c9));
          for (let i = 0; i < m; i++)
            for (let j = 0; j < 6; j++)
              nappe(
                (i + j) % 2 ? 'white' : 'dark',
                xa + l * 0.05 + (i * l * 0.9) / m,
                xa + l * 0.05 + ((i + 1) * l * 0.9) / m,
                -w * 0.85 + j * c9,
                -w * 0.85 + (j + 1) * c9,
                0.006,
                1,
                1,
              );
        }
        if (t == 8)
          for (let i = -2; i < 3; i++) {
            const x = xb - l * 0.1,
              z = i * w * 0.38,
              y = haut(x, z);
            if (y == null) continue;
            box(G, 'dark', 0.09 * k, 0.02 * k, 0.07 * k, T(x, y + 0.008, z), 0.006);
            ball(G, 'hv', x, y + 0.024 * k, z, 0.042 * k, 0.026 * k, 0.03 * k);
          }
      }
    }

    if (p && CHOC[ty]) {
      const y0 = CHOC[ty][0] * vs + (K.leve(B) || 0),
        W = Math.min(CHOC[ty][1] * vs, q.hw * 1.02),
        k = Math.min(1.35, Math.max(0.55, W / 0.68));
      for (const g of [1, -1]) {
        /* l'arrière d'un tracteur, d'un semi ou d'une tondeuse est déjà occupé */
        if (g < 0 && ['trac', 'tond', 'semi', 'bug'].includes(ty)) continue;
        const bout = (z) => {
            let m = -9;
            for (const e of [0, 0.07, 0.14, 0.22]) {
              const t9 = RY(V(g > 0 ? q.x1 + 1 : q.x0 - 1, y0 + e * k, z), V(-g, 0, 0), 2.2);
              if (t9) m = Math.max(m, g > 0 ? q.x1 + 1 - t9 : -(q.x0 - 1 + t9));
            }
            return m > -9 ? m : null;
          },
          N = 12,
          X = [];
        for (let i = 0; i <= N; i++) X.push(bout(-W + (2 * W * i) / N));
        const M = Math.max(...X.filter((a) => a != null), g > 0 ? q.x1 - 0.35 * k : -q.x0 - 0.35 * k);
        /* la lame suit la caisse, sans creux et sans pli */
        const arc = (e) => {
            const i = Math.max(0, Math.min(N, (e + 1) * (N / 2))),
              a = Math.floor(i),
              f = i - a,
              v = (n) => Math.max(X[Math.min(N, n)] ?? M - 0.1 * k, M - 0.26 * k * ((n / N) * 2 - 1) ** 4 - 0.05 * k);
            return v(a) * (1 - f) + v(a + 1) * f;
          },
          P = (e, o = 0, h = 0) => V(g * (arc(e) + o), y0 + h, e * W),
          lame = (m, h, e, o, dy = 0, a = -1, b = 1) => {
            const n = 14,
              R = [],
              S = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((u) => {
                const A = P(u, o, dy);
                return [
                  V(A.x - g * e, A.y - h / 2, A.z),
                  V(A.x - g * e * 0.1, A.y - h / 2, A.z),
                  V(A.x, A.y - h * 0.22, A.z),
                  V(A.x, A.y + h * 0.22, A.z),
                  V(A.x - g * e * 0.1, A.y + h / 2, A.z),
                  V(A.x - g * e, A.y + h / 2, A.z),
                ];
              });
            const f = (a9, b9, c9, d9) => {
              for (const v of g > 0 ? [a9, c9, b9, a9, d9, c9] : [a9, b9, c9, a9, c9, d9]) R.push(v.x, v.y, v.z);
            };
            for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) f(S[i][j], S[i + 1][j], S[i + 1][(j + 1) % 6], S[i][(j + 1) % 6]);
            for (const [q9, r9] of [
              [S[0], 1],
              [S[n], 0],
            ])
              for (let j = 1; j < 5; j++) for (const v of r9 == g > 0 ? [q9[0], q9[j], q9[j + 1]] : [q9[0], q9[j + 1], q9[j]]) R.push(v.x, v.y, v.z);
            const o9 = new K.THREE.BufferGeometry();
            o9.setAttribute('position', new K.THREE.Float32BufferAttribute(R, 3));
            o9.setAttribute('uv', new K.THREE.Float32BufferAttribute(new Float32Array((R.length / 3) * 2), 2));
            smooth(o9);
            put(G, m, o9);
          },
          tube = (m, h, o, r, a = 1) =>
            pipe(
              G,
              m,
              [-1, -0.8, -0.5, 0, 0.5, 0.8, 1].map((e) => P(e * a, o, h)),
              r,
            ),
          patte = (e, h = 0, o = 0.04) => bar(G, 'dark', P(e, o, h), P(e, -0.16 * k, h), 0.016 * k);
        for (const e of [-0.55, 0.55]) patte(e);
        if (p == 1) {
          lame('chrome', 0.1 * k, 0.03 * k, 0.07 * k);
          tube('chrome', 0.06 * k, 0.05 * k, 0.012 * k, 0.99);
        }
        if (p == 2) {
          for (const h of [-0.045, 0.06]) tube('chrome', h * k, 0.06 * k, 0.022 * k);
          for (const e of [-0.95, -0.55, 0.55, 0.95]) bar(G, 'chrome', P(e, 0.06 * k, -0.045 * k), P(e, 0.06 * k, 0.06 * k), 0.016 * k);
        }
        if (p == 3) {
          lame('chrome', 0.08 * k, 0.03 * k, 0.06 * k);
          for (const e of [-0.5, 0.5]) {
            const v = P(e, 0.075 * k, 0.02 * k);
            box(G, 'rubber', 0.05 * k, 0.19 * k, 0.07 * k, T(v.x, v.y, v.z), 0.022 * k);
            box(G, 'chrome', 0.03 * k, 0.2 * k, 0.085 * k, T(v.x - g * 0.018 * k, v.y, v.z), 0.014 * k);
          }
        }
        if (p == 4) {
          lame('rubber', 0.17 * k, 0.1 * k, 0.08 * k);
          tube('dark', 0.0, 0.085 * k, 0.014 * k, 0.94);
        }
        if (p == 5) {
          lame(C, 0.17 * k, 0.1 * k, 0.07 * k);
          lame('dark', 0.05 * k, 0.03 * k, 0.078 * k, -0.02 * k, -0.6, 0.6);
          tube('chrome', 0.055 * k, 0.07 * k, 0.006 * k, 0.9);
        }
        if (p == 6) {
          lame('wood', 0.13 * k, 0.05 * k, 0.07 * k);
          for (const e of [-0.85, -0.3, 0.3, 0.85]) {
            const v = P(e, 0.072 * k);
            box(G, 'steel', 0.012, 0.14 * k, 0.035 * k, T(v.x, v.y, v.z), 0.003);
            for (const h of [-0.04, 0.04]) cyl(G, 'dark', 0.01 * k, 0.014, T(v.x + g * 0.008, v.y + h * k, v.z, 0, 0, H), 0.01 * k, 6);
          }
        }
        if (p == 7) {
          lame('steel', 0.15 * k, 0.04 * k, 0.08 * k);
          for (let i = -3; i < 4; i++) {
            const v = P(i * 0.24, 0.083 * k);
            cyl(G, 'dark', 0.03 * k, 0.012, T(v.x, v.y, v.z, 0, 0, H), 0.03 * k, 18);
          }
          for (const e of [-0.72, 0.72]) {
            const v = P(e, 0.1 * k, -0.02 * k);
            tor(G, 'red', 0.035 * k, 0.011 * k, T(v.x, v.y - 0.04 * k, v.z, 0, 0.4));
          }
        }
        if (p == 8)
          for (const [a, b] of [
            [-1, -0.42],
            [0.42, 1],
          ]) {
            lame('chrome', 0.085 * k, 0.03 * k, 0.065 * k, 0, a, b);
            const v = P(a < 0 ? b : a, 0.07 * k);
            ball(G, 'chrome', v.x - g * 0.01 * k, v.y, v.z, 0.028 * k, 0.05 * k, 0.03 * k);
          }
        if (p == 9) {
          tube('dark', 0, 0.1 * k, 0.034 * k);
          for (const e of [-0.45, 0.45])
            pipe(G, 'dark', [P(e, 0.1 * k, 0), P(e * 0.96, 0.12 * k, 0.12 * k), P(e * 0.9, 0.09 * k, 0.24 * k), P(e * 0.86, 0, 0.27 * k)], 0.022 * k);
          bar(G, 'dark', P(-0.42, 0.1 * k, 0.2 * k), P(0.42, 0.1 * k, 0.2 * k), 0.02 * k);
          if (g > 0) {
            const v = P(0, 0.06 * k, 0.085 * k);
            cyl(G, 'steel', 0.04 * k, 0.2 * k, T(v.x, v.y, 0, H), 0.04 * k, 18);
            for (const o of Z) cyl(G, 'red', 0.055 * k, 0.03 * k, T(v.x, v.y, o * 0.11 * k, H), 0.055 * k, 18);
            bar(G, 'steel', V(v.x + 0.03 * k, v.y - 0.03 * k, 0), V(v.x + 0.1 * k, v.y - 0.1 * k, 0), 0.009 * k);
          }
        }
      }
    }
  }
  return { jante, siege, retro, pose, CAPOT, CHOC };
};
