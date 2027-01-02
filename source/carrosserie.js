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
      /* un plateau percé pour de bon : n trous, à q du centre ; long : allongés le long du rayon ou ronds */
      perce = (q, n, q1, a1, b1) => {
        const S = new K.THREE.Shape().absarc(0, 0, q * r, 0, PI * 2, false);
        tour(n, (a) => S.holes.push(new K.THREE.Path().absellipse(Math.cos(a) * q1 * r, Math.sin(a) * q1 * r, a1 * r, b1 * r, 0, PI * 2, true, a)));
        put(w, M, new K.THREE.ExtrudeGeometry(S, { depth: r * 0.06, bevelEnabled: false, curveSegments: n > 10 ? 10 : 18 }), T(0, 0, f - r * 0.03));
      },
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
      perce(0.95, 14, 0.73, 0.13, 0.055);
      bord();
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
        /* trois branches évidées : deux longerons et un trou entre les deux */
        for (const o of Z) box(w, M, 0.85 * r, 0.11 * r, 0.14 * r, P(a + H, 0, 0, 0, 0, a + H).multiply(T(0.525 * r, o * 0.145 * r, 0)), 0.04 * r);
        branche(a + H, 0.1, 0.32, 0.36, 0.14);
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
      perce(0.95, 8, 0.62, 0.17, 0.17);
      bord();
      tour(8, (a) => tor(w, M, r * 0.175, r * 0.022, P(a, 0.62, 0.03)));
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

  /* ---------- volants ----------
     x, y, z : le moyeu, r : rayon, a : inclinaison de la colonne */
  function volant(U, x, y, z, r, a, d) {
    /* P(t, q, o) : angle t sur le cercle (0 : en haut), part q du rayon, o : sortie vers le pilote */
    const P = (t, q = 1, o = 0) =>
        V(
          x - Math.sin(a) * Math.cos(t) * q * r - Math.cos(a) * o * r,
          y + Math.cos(a) * Math.cos(t) * q * r - Math.sin(a) * o * r,
          z + Math.sin(t) * q * r,
        ),
      cercle = (m, e, q = 1, t0 = 0, t1 = PI * 2, n = 24) =>
        pipe(
          U,
          m,
          Array.from({ length: n + 1 }, (_, i) => P(t0 + ((t1 - t0) * i) / n, q)),
          e * r,
        ),
      rayon = (m, t, e, q0 = 0, q1 = 1, e2) => bar(U, m, P(t, q0), P(t, q1), e * r, e2 && e2 * r),
      coeur = (m, q, o = 0.06) => ball(U, m, ...P(0, 0, o).toArray(), q * r, q * r, q * r * 1.1);
    if (d == 1) {
      cercle('leather', 0.11);
      for (const t of [PI / 2, -PI / 2, PI]) {
        rayon('alu', t, 0.09);
        for (const q of [0.4, 0.58, 0.75]) sph(U, 'dark', 0.06 * r, T(...P(t, q, 0.07).toArray()));
      }
      coeur('alu', 0.2);
    }
    if (d == 2) {
      cercle('wood', 0.095);
      for (const t of [PI / 2, -PI / 2, PI]) rayon('chrome', t, 0.06);
      for (let i = 0; i < 12; i++) sph(U, 'gold', 0.035 * r, T(...P((i * PI) / 6, 1, 0.085).toArray()));
      coeur('gold', 0.17);
    }
    if (d == 3) {
      cercle('leather', 0.12, 1, -PI * 0.76, PI * 0.76);
      bar(U, 'leather', P(-PI * 0.76), P(PI * 0.76), 0.12 * r);
      for (const t of [PI / 2, -PI / 2]) rayon('dark', t, 0.1);
      rayon('dark', PI, 0.08, 0, 0.7);
      bar(U, 'red', P(-0.07, 1, 0.06), P(0.07, 1, 0.06), 0.12 * r);
      coeur('dark', 0.24);
    }
    if (d == 4) {
      for (const g of Z) {
        cercle('rubber', 0.13, 1, g * PI * 0.28, g * PI * 0.72, 8);
        bar(U, 'frmc', P(g * PI * 0.3, 0.95), P(0, 0.15), 0.1 * r);
        bar(U, 'frmc', P(g * PI * 0.7, 0.95), P(0, 0.15), 0.1 * r);
        for (const [q, m] of [
          [0.42, 'red'],
          [0.66, 'hv'],
        ])
          sph(U, m, 0.07 * r, T(...P(g * PI * 0.5, q, 0.1).toArray()));
      }
      bar(U, 'frmc', P(-PI / 2, 0.75), P(PI / 2, 0.75), 0.17 * r, 0.09 * r);
      bar(U, 'led', P(-0.5, 0.4, 0.12), P(0.5, 0.4, 0.12), 0.04 * r);
    }
    if (d == 5) {
      cercle('dark', 0.055, 1.22);
      for (let i = 0; i < 4; i++) rayon('steel', PI / 4 + (i * PI) / 2, 0.035, 0, 1.22);
      coeur('dark', 0.16);
    }
    if (d == 6) {
      const q = Math.min(1.45, 1 + 0.06 / r);
      pipe(
        U,
        'dark',
        Array.from({ length: 29 }, (_, i) =>
          V(
            x - 0.03 + Math.cos((i * PI) / 14) * r * q * 0.94,
            y + 0.01 - Math.cos((i * PI) / 14) * r * q * 0.28,
            z + Math.sin((i * PI) / 14) * r * q,
          ),
        ),
        0.1 * r,
      );
      for (const t of [0, PI * 0.66, PI * 1.33])
        bar(
          U,
          'steel',
          V(x - 0.03, y - 0.01, z),
          V(x - 0.03 + Math.cos(t) * r * q * 0.94, y + 0.01 - Math.cos(t) * r * q * 0.28, z + Math.sin(t) * r * q),
          0.06 * r,
        );
      ball(U, 'chrome', x - 0.03, y, z, 0.2 * r, 0.1 * r, 0.2 * r);
    }
    if (d == 7) {
      for (let i = 0; i < 18; i++) {
        const u = i % 2 ? 0.075 * r : 0,
          w = i % 2 ? 0 : 0.075 * r;
        const C0 = Math.cos(a) * u,
          S0 = Math.sin(a) * u;
        for (const g of Z) {
          const k = 1 + (g * w) / r;
          const a9 = P((i * PI) / 9 - 0.14, k),
            b9 = P((i * PI) / 9 + 0.14, k);
          bar(U, 'chrome', V(a9.x - g * C0, a9.y - g * S0, a9.z), V(b9.x - g * C0, b9.y - g * S0, b9.z), 0.04 * r);
        }
      }
      for (const t of [0, PI * 0.66, PI * 1.33]) rayon('chrome', t, 0.06);
      coeur('chrome', 0.2);
    }
    if (d == 8) {
      const b = V(x + 0.02, y - r * 1.5, z),
        h = V(x - 0.04, y + r * 0.35, z);
      bar(U, 'steel', b, h, 0.1 * r);
      ball(U, 'rubber', b.x, b.y, b.z, 0.3 * r, 0.24 * r, 0.3 * r);
      bar(U, 'rubber', V(h.x + 0.01, h.y - r * 0.5, z), V(h.x - 0.01, h.y + r * 0.35, z), 0.2 * r);
      sph(U, 'red', 0.12 * r, T(h.x - 0.01, h.y + r * 0.42, z));
      for (const g of Z) bar(U, 'dark', V(h.x, h.y + r * 0.1, z), V(h.x, h.y + r * 0.35, z + g * r * 0.45), 0.09 * r);
    }
    if (d == 9) {
      cercle('dark', 0.1, 1, PI * 0.2, PI * 1.8);
      for (const t of [PI / 2, -PI / 2]) rayon('dark', t, 0.12, 0.3);
      bar(U, 'sombre', P(-PI / 2, 0.55, 0.05), P(PI / 2, 0.55, 0.05), 0.36 * r, 0.1 * r);
      bar(U, 'bleu', P(-PI / 2, 0.44, 0.14), P(PI / 2, 0.44, 0.14), 0.24 * r, 0.06 * r);
      for (let i = -3; i < 4; i++) sph(U, i < -1 ? 'hv' : i < 2 ? 'led' : 'red', 0.045 * r, T(...P(i * 0.16, 0.66, 0.1).toArray()));
    }
  }

  /* ---------- calandres d'engins ----------
     x : la face du radiateur, y : son milieu, h, w : ses mesures */
  function calandre(U, C, x, y, h, w, d) {
    const fond = (m = 'dark') => box(U, m, 0.03, h, w, T(x, y, 0), 0.01),
      cadre = (m, e) => {
        for (const o of Z) {
          bar(U, m, V(x + 0.02, y + (o * h) / 2, -w / 2), V(x + 0.02, y + (o * h) / 2, w / 2), e);
          bar(U, m, V(x + 0.02, y - h / 2, (o * w) / 2), V(x + 0.02, y + h / 2, (o * w) / 2), e);
        }
      };
    if (d == 1) {
      fond();
      for (let i = 0; i < 7; i++)
        bar(U, 'chrome', V(x + 0.022, y - h * 0.48, ((i - 3) / 7) * w), V(x + 0.022, y + h * 0.48, ((i - 3) / 7) * w), w * 0.022);
      cadre('chrome', 0.011);
    }
    if (d == 2) {
      fond();
      const r = w / 11;
      for (let j = 0; j * r * 1.5 < h - r; j++)
        for (let i = 0; i < 6 - (j % 2); i++)
          put(
            U,
            'steel',
            new K.THREE.TorusGeometry(r * 0.9, r * 0.13, 4, 6),
            T(x + 0.018, y - h / 2 + r + j * r * 1.5, (i - 2.5 + (j % 2) / 2) * r * 1.74, 0, H, 0).multiply(T(0, 0, 0, 0, 0, PI / 6)),
          );
      cadre('dark', 0.012);
    }
    if (d == 3) {
      fond('raw');
      for (let i = -7; i < 8; i++)
        for (const g of Z) {
          const z0 = (i / 7) * w * 0.5,
            z1 = Math.max(-w / 2, Math.min(w / 2, z0 + g * h * 0.5));
          bar(U, 'steel', V(x + 0.018 + g * 0.003, y - h / 2, z0), V(x + 0.018 + g * 0.003, y - h / 2 + Math.abs(z1 - z0) * 2, z1), 0.003);
        }
      cadre('steel', 0.01);
    }
    if (d == 4) {
      fond();
      for (let i = 0; i < 9; i++)
        bar(U, 'dark', V(x + 0.018, y - h * 0.5, ((i - 4) / 9.5) * w), V(x + 0.018, y + h * 0.4, ((i - 4) / 9.5) * w), 0.005);
      pipe(
        U,
        'chrome',
        [
          V(x + 0.02, y - h * 0.56, -w * 0.42),
          V(x + 0.03, y, -w * 0.56),
          V(x + 0.03, y + h * 0.42, -w * 0.42),
          V(x + 0.03, y + h * 0.6, 0),
          V(x + 0.03, y + h * 0.42, w * 0.42),
          V(x + 0.03, y, w * 0.56),
          V(x + 0.02, y - h * 0.56, w * 0.42),
        ],
        0.02,
      );
      cyl(U, 'red', 0.026, 0.02, T(x + 0.05, y + h * 0.5, 0, 0, 0, H), 0.026, 20);
    }
    if (d == 5) {
      fond();
      for (let i = 0; i < 5; i++) box(U, C, 0.012, h * 0.2, w * 0.96, T(x + 0.024, y - h * 0.4 + i * h * 0.2, 0, 0, 0, 0.3), 0.004);
      bar(U, 'chrome', V(x + 0.045, y - h * 0.42, w * 0.3), V(x + 0.045, y + h * 0.42, w * 0.3), 0.005);
    }
    if (d == 6) {
      fond();
      for (const o of Z)
        for (let i = 0; i < 6; i++) {
          const z = ((i - 2.5) / 6) * w * 0.98;
          put(U, 'chrome', new K.THREE.ConeGeometry(w * 0.07, h * 0.44, 10), T(x + 0.026, y + o * h * 0.27, z, o > 0 ? PI : 0));
        }
      for (const o of Z) bar(U, 'red', V(x + 0.02, y + (o * h) / 2, -w * 0.52), V(x + 0.02, y + (o * h) / 2, w * 0.52), 0.016);
    }
    if (d == 7) {
      box(U, C, 0.03, h, w, T(x, y, 0), 0.01);
      const r = Math.min(h, w) * 0.42;
      cyl(U, 'dark', r, 0.03, T(x + 0.012, y, 0, 0, 0, H), r, 32);
      tor(U, 'chrome', r, 0.013, T(x + 0.03, y, 0, 0, H));
      for (let i = 0; i < 6; i++) {
        const t = (i * PI) / 3;
        box(
          U,
          'steel',
          0.008,
          r * 0.8,
          r * 0.3,
          T(x + 0.03, y + Math.cos(t) * r * 0.48, Math.sin(t) * r * 0.48, t).multiply(T(0, 0, 0, 0, 0.5)),
          0.003,
        );
      }
      sph(U, 'chrome', r * 0.16, T(x + 0.035, y, 0));
    }
    if (d == 8) {
      fond();
      for (let i = 0; i < 4; i++) box(U, 'wood', 0.022, h * 0.2, w * 1.02, T(x + 0.022, y + (i - 1.5) * h * 0.25, 0), 0.005);
      for (const o of Z) {
        box(U, 'dark', 0.01, h, 0.028, T(x + 0.036, y, o * w * 0.34), 0.002);
        for (let i = 0; i < 4; i++) sph(U, 'steel', 0.007, T(x + 0.042, y + (i - 1.5) * h * 0.25, o * w * 0.34));
      }
    }
    if (d == 9) {
      box(U, 'sombre', 0.035, h, w * 1.02, T(x + 0.004, y, 0), 0.014);
      box(U, 'led', 0.012, h * 0.07, w * 0.9, T(x + 0.022, y + h * 0.18, 0), 0.003);
      for (const o of Z) box(U, 'led', 0.012, h * 0.3, w * 0.04, T(x + 0.022, y + h * 0.04, o * w * 0.43), 0.003);
    }
  }

  /* ---------- abris d'engins ----------
     x0, x1 : arrière et avant, y0 : là où les poteaux se fixent, t : hauteur du toit, w : demi-largeur */
  function abri(U, C, x0, x1, y0, t, w, d) {
    const l = x1 - x0,
      xm = (x0 + x1) / 2,
      r = 0.022,
      arceau = (x, m = 'dark', h = t) =>
        pipe(U, m, [V(x, y0, -w), V(x, h - 0.2, -w), V(x, h - 0.03, -w * 0.72), V(x, h - 0.03, w * 0.72), V(x, h - 0.2, w), V(x, y0, w)], r);
    if (d == 1) {
      bar(U, 'alu', V(x0, y0, 0), V(x0 + l * 0.1, t + 0.12, 0), 0.018);
      const R = Math.max(w * 1.6, l * 0.75),
        cx = x0 + l * 0.35,
        n = 8;
      for (let i = 0; i < n; i++) {
        const S = [],
          p = (q, u) => V(cx + Math.cos(q) * R * u, t + 0.14 - 0.24 * u * u, Math.sin(q) * R * u),
          q0 = (i * PI * 2) / n,
          q1 = ((i + 1) * PI * 2) / n;
        for (let j = 0; j < 4; j++) {
          const A = p(q0, j / 4),
            B = p(q1, j / 4),
            D = p(q1, (j + 1) / 4),
            E = p(q0, (j + 1) / 4);
          for (const v of [A, D, B, A, E, D, A, B, D, A, D, E]) S.push(v.x, v.y, v.z);
        }
        nappeDe(U, i % 2 ? 'white' : 'red', S);
        bar(U, 'steel', p(q0, 0), p(q0, 1), 0.005);
      }
      sph(U, 'chrome', 0.022, T(cx, t + 0.16, 0));
      bar(U, 'alu', V(x0 + l * 0.1, t + 0.1, 0), V(cx, t + 0.12, 0), 0.012);
    }
    if (d == 2) {
      arceau(x0, 'steel');
      for (const o of Z) bar(U, 'steel', V(x0, t - 0.25, o * w), V(x0 - 0.2, y0, o * w), r * 0.8);
      box(U, 'rubber', 0.07, 0.07, w * 0.9, T(x0 + 0.02, t - 0.03, 0), 0.03);
    }
    if (d == 3) {
      for (const x of [x0, x1]) for (const o of Z) bar(U, 'dark', V(x, y0, o * w), V(x, t, o * w), r);
      box(U, C, l + 0.24, 0.035, w * 2 + 0.16, T(xm, t + 0.015, 0), 0.014);
      for (const o of [-0.5, 0, 0.5]) box(U, 'dark', l + 0.1, 0.012, 0.03, T(xm, t + 0.038, o * w * 1.3), 0.004);
    }
    if (d == 4) {
      arceau(x0);
      arceau(x1);
      const S = [[], []],
        n = 10,
        p = (x, u) => V(x, t - 0.02 + 0.05 * (1 - u * u) - 0.16 * Math.max(0, Math.abs(u) - 0.72) * 3.5, u * w * 1.06);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 8; j++) {
          const a = x0 - 0.06 + ((l + 0.12) * i) / n,
            b = x0 - 0.06 + ((l + 0.12) * (i + 1)) / n,
            u = -1 + j / 4,
            v = u + 0.25,
            [A, B, D, E] = [p(a, u), p(b, u), p(b, v), p(a, v)];
          for (const q of [A, D, B, A, E, D, A, B, D, A, D, E]) S[i % 2].push(q.x, q.y, q.z);
        }
      nappeDe(U, 'white', S[0]);
      nappeDe(U, 'body2', S[1]);
    }
    if (d == 5) {
      for (const x of [x0, x1]) for (const o of Z) box(U, 'wood', 0.05, t - y0, 0.05, T(x, (t + y0) / 2, o * w), 0.006);
      for (const o of Z) {
        bar(U, 'wood', V(x0 - 0.08, t, o * w), V(x1 + 0.08, t, o * w), 0.025);
        const g = Math.atan2(0.26, w + 0.12),
          L = Math.hypot(0.26, w + 0.12);
        for (let i = 0; i < 5; i++)
          box(
            U,
            i % 2 ? 'wood' : 'leather',
            l + 0.3,
            0.02,
            L * 0.26,
            T(xm, t + 0.27 - ((i + 0.5) / 5) * 0.26 + 0.008 * (i % 2), (o * (w + 0.12) * (i + 0.5)) / 5, o * (g + 0.08)),
            0.005,
          );
      }
      bar(U, 'wood', V(x0 - 0.16, t + 0.275, 0), V(x1 + 0.16, t + 0.275, 0), 0.02);
      for (const x of [x0, x1]) for (const o of Z) bar(U, 'wood', V(x, t, o * w), V(x, t + 0.25, 0), 0.016);
    }
    if (d == 6) {
      const h = t - y0,
        S = [],
        p = (i, j) => {
          const u = -1 + j / 5,
            v = i / 8;
          return V(x1 + 0.06 - l * 0.55 * v * v - 0.16 * u * u, y0 + h * 0.86 * Math.sin((v * PI) / 2), u * w * (1 - 0.18 * v));
        };
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 10; j++) {
          const [A, B, D, E] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
          for (const q of [A, D, B, A, E, D]) S.push(q.x, q.y, q.z);
        }
      nappeDe(U, 'pbris', S);
      for (const e of [0, 8])
        pipe(
          U,
          'chrome',
          [0, 2, 4, 5, 6, 8, 10].map((j) => p(e, j)),
          0.009,
        );
      for (const e of [0, 10])
        pipe(
          U,
          'chrome',
          [0, 2, 4, 6, 8].map((i) => p(i, e)),
          0.009,
        );
    }
    if (d == 7) {
      for (const x of [x0, x1]) for (const o of Z) bar(U, 'alu', V(x, y0, o * w), V(x, t + (x - x0) * 0.08, o * w), r * 0.9);
      const M = T(xm, t + 0.04 + l * 0.04, 0, 0, 0, 0.08);
      box(U, 'alu', l + 0.2, 0.03, w * 2 + 0.14, M, 0.008);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          box(
            U,
            'bleu',
            (l + 0.14) / 4.3,
            0.012,
            (w * 2 + 0.08) / 4.3,
            M.clone().multiply(T(((i - 1.5) * (l + 0.14)) / 4, 0.018, ((j - 1.5) * (w * 2 + 0.08)) / 4)),
            0.003,
          );
    }
    if (d == 8) {
      for (const x of [x0, xm, x1]) arceau(x, 'body2', x == x1 ? t - 0.06 : t);
      for (const o of Z) {
        bar(U, 'body2', V(x0, t - 0.06, o * w * 0.74), V(x1, t - 0.12, o * w * 0.74), r);
        bar(U, 'body2', V(x0, t - 0.25, o * w), V(xm, y0 + 0.05, o * w), r * 0.8);
        for (let i = 1; i < 7; i++) {
          const x = x0 + ((xm - x0) * i) / 7;
          bar(U, 'dark', V(x, y0 + 0.1, o * w), V(x, t - 0.16, o * w * 0.97), 0.005);
        }
        for (let i = 1; i < 6; i++)
          bar(U, 'dark', V(x0, y0 + 0.1 + ((t - y0 - 0.3) * i) / 6, o * w), V(xm, y0 + 0.1 + ((t - y0 - 0.3) * i) / 6, o * w), 0.005);
      }
    }
  }
  /* des triangles en vrac deviennent une pièce */
  const nappeDe = (G, m, P) => {
    const o = new K.THREE.BufferGeometry();
    o.setAttribute('position', new K.THREE.Float32BufferAttribute(P, 3));
    o.setAttribute('uv', new K.THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    o.computeVertexNormals();
    put(G, m, o);
  };

  /* ---------- au-dessus du pilote d'une monoplace ---------- h : hauteur ajoutée à la caisse */
  function halo(U, C, h, d) {
    const y = 0.6 + h;
    if (d == 1) {
      pipe(
        U,
        'frmc',
        [
          V(-0.42, y + 0.08, -0.3),
          V(-0.2, y + 0.3, -0.29),
          V(0.12, y + 0.36, -0.22),
          V(0.36, y + 0.36, 0),
          V(0.12, y + 0.36, 0.22),
          V(-0.2, y + 0.3, 0.29),
          V(-0.42, y + 0.08, 0.3),
        ],
        0.026,
      );
      bar(U, 'frmc', V(0.36, y + 0.36, 0), V(0.56, y + 0.0, 0), 0.02);
      box(U, 'red', 0.1, 0.014, 0.05, T(0.3, y + 0.39, 0), 0.004);
    }
    if (d == 2) {
      for (const o of Z) {
        coque(
          U,
          C,
          [
            [-1.0, y - 0.16, y + 0.0, 0.05, 0.04, 0.02],
            [-0.66, y - 0.1, y + 0.2, 0.1, 0.09, 0.02],
            [-0.46, y - 0.08, y + 0.3, 0.12, 0.11, 0.02],
            [-0.4, y - 0.06, y + 0.27, 0.11, 0.1, 0.02],
          ],
          5,
          T(0, 0, o * 0.14),
        );
        pipe(
          U,
          'chrome',
          [V(-0.4, y, o * 0.04), V(-0.38, y + 0.3, o * 0.06), V(-0.38, y + 0.34, o * 0.14), V(-0.38, y + 0.3, o * 0.22), V(-0.4, y, o * 0.24)],
          0.014,
        );
      }
    }
    if (d == 3) {
      pan(
        U,
        C,
        [
          [-0.46, y - 0.1],
          [-0.46, y + 0.3],
          [-0.6, y + 0.33],
          [-1.3, y + 0.2],
          [-1.5, y - 0.14],
          [-1.1, y - 0.2],
        ],
        0.02,
        T(0, 0, 0),
        0.006,
      );
      cyl(U, 'white', 0.1, 0.03, T(-0.8, y + 0.08, 0, H), 0.1, 26);
      bar(U, 'dark', V(-0.44, y, 0), V(-0.44, y + 0.34, 0), 0.02);
    }
    if (d == 4) {
      coque(
        U,
        C,
        [
          [-1.15, y - 0.16, y + 0.02, 0.08, 0.05, 0.03],
          [-0.8, y - 0.1, y + 0.3, 0.13, 0.09, 0.03],
          [-0.5, y - 0.06, y + 0.52, 0.17, 0.1, 0.03],
          [-0.3, y + 0.24, y + 0.54, 0.17, 0.1, 0.05],
        ],
        6,
      );
      box(U, 'dark', 0.02, 0.2, 0.24, T(-0.296, y + 0.39, 0), 0.05);
      bar(U, C, V(-0.29, y + 0.28, 0), V(-0.29, y + 0.5, 0), 0.008);
    }
    if (d == 5) {
      const S = [],
        p = (i, j) => {
          const u = (i / 12) * PI,
            v = ((j - 5) / 5) * H;
          return V(-0.06 + Math.cos(u) * 0.56, y - 0.02 + Math.sin(u) ** 0.8 * 0.4 * Math.cos(v) ** 0.7, Math.sin(v) * 0.27 * Math.sin(u) ** 0.5);
        };
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 10; j++) {
          const [A, B, D, E] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
          for (const q of [A, D, B, A, E, D]) S.push(q.x, q.y, q.z);
        }
      nappeDe(U, 'pbris', S);
      pipe(
        U,
        'dark',
        [0, 2, 4, 5, 6, 8, 10].map((j) => p(4, j)),
        0.01,
      );
      pipe(
        U,
        'dark',
        [1, 3, 5, 7, 9, 11].map((i) => p(i, 5)),
        0.007,
      );
      for (const e of [0, 10])
        pipe(
          U,
          'chrome',
          [0, 1, 3, 6, 9, 11, 12].map((i) => p(i, e)),
          0.01,
        );
    }
    if (d == 6) {
      box(U, 'pbris', 0.02, 0.26, 0.5, T(0.34, y + 0.12, 0, 0, 0, 0.3), 0.006);
      const M = (v, z) => V(0, v, z).applyMatrix4(T(0.34, y + 0.12, 0, 0, 0, 0.3));
      for (const o of Z) {
        bar(U, 'steel', M(-0.14, o * 0.25), M(0.14, o * 0.25), 0.014);
        bar(U, 'steel', M(o * 0.135, -0.25), M(o * 0.135, 0.25), 0.014);
        bar(U, 'steel', M(0.1, o * 0.25), V(0.06, y - 0.02, o * 0.27), 0.01);
      }
    }
    if (d == 7) {
      coque(
        U,
        C,
        [
          [-1.25, y - 0.12, y - 0.04, 0.03, 0.03, 0.02],
          [-0.9, y - 0.1, y + 0.12, 0.09, 0.08, 0.03],
          [-0.6, y - 0.08, y + 0.25, 0.13, 0.12, 0.03],
          [-0.42, y - 0.06, y + 0.28, 0.13, 0.12, 0.03],
        ],
        6,
      );
      box(U, 'leather', 0.05, 0.16, 0.18, T(-0.41, y + 0.15, 0), 0.03);
    }
  }

  /* ---------- aileron avant d'une monoplace ---------- xf : l'axe avant */
  function moustache(U, C, xf, d) {
    const p = K.profil,
      plaques = (x, l, y, h, w, m = 'dark') => {
        for (const o of Z) box(U, m, l, h, 0.012, T(x, y, o * w), 0.004);
      };
    if (d == 1) {
      p(U, C, 0.3, 1.16, xf + 0.34, 0.27, 0, 0.12);
      plaques(xf + 0.33, 0.36, 0.28, 0.1, 0.585);
    }
    if (d == 2) {
      p(U, C, 0.3, 1.2, xf + 0.38, 0.24, 0, 0.1);
      p(U, 'body2', 0.15, 1.2, xf + 0.18, 0.31, 0, 0.45);
      plaques(xf + 0.3, 0.46, 0.29, 0.17, 0.605);
    }
    if (d == 3) {
      p(U, 'carb', 0.3, 1.28, xf + 0.42, 0.21, 0, 0.08);
      for (const o of Z) {
        p(U, C, 0.14, 0.42, xf + 0.23, 0.27, o * 0.43, 0.42);
        p(U, 'body2', 0.11, 0.42, xf + 0.11, 0.345, o * 0.43, 0.66);
        for (const z of [0.24, 0.43]) box(U, 'carb', 0.3, 0.16, 0.008, T(xf + 0.24, 0.27, o * z), 0.003);
      }
      plaques(xf + 0.27, 0.56, 0.28, 0.22, 0.645, 'carb');
    }
    if (d == 4) {
      for (let i = -4; i < 5; i++) {
        const u = i / 4,
          y = 0.2 + 0.12 * u * u;
        p(U, C, 0.28 - 0.06 * Math.abs(u), 0.15, xf + 0.38 - 0.08 * Math.abs(u), y, u * 0.56, 0.16, 0);
      }
      plaques(xf + 0.3, 0.3, 0.32, 0.14, 0.64);
    }
    if (d == 5) {
      coque(
        U,
        C,
        [
          [xf - 0.1, 0.26, 0.47, 0.34, 0.06, 0.03],
          [xf + 0.2, 0.2, 0.4, 0.52, 0.05, 0.03],
          [xf + 0.46, 0.17, 0.27, 0.58, 0.03, 0.02],
          [xf + 0.6, 0.165, 0.2, 0.57, 0.012, 0.012],
        ],
        5,
      );
      box(U, 'dark', 0.1, 0.02, 0.5, T(xf + 0.26, 0.385, 0, 0, 0, -0.35), 0.006);
      for (const o of Z) box(U, 'white', 0.5, 0.006, 0.05, T(xf + 0.34, 0.345, o * 0.38, 0, 0, -0.42), 0.002);
    }
    if (d == 6)
      for (const o of Z) {
        p(U, C, 0.17, 0.26, xf + 0.34, 0.36, o * 0.26, 0.2);
        p(U, C, 0.12, 0.2, xf + 0.1, 0.44, o * 0.3, 0.3);
      }
    if (d == 7) {
      for (const o of Z) {
        p(U, C, 0.28, 0.36, xf + 0.36, 0.215, o * 0.42, 0.13);
        p(U, C, 0.28, 0.27, xf + 0.37, 0.26, o * 0.125, 0.13, o * -0.42);
        bar(U, 'dark', V(xf + 0.36, 0.25, o * 0.07), V(xf + 0.34, 0.36, o * 0.06), 0.012);
      }
      plaques(xf + 0.35, 0.34, 0.24, 0.13, 0.605);
    }
    if (d == 8) {
      coque(
        U,
        C,
        [
          [xf + 0.34, 0.14, 0.4, 0.8, 0.05, 0.03],
          [xf + 0.48, 0.13, 0.34, 0.78, 0.06, 0.03],
          [xf + 0.6, 0.14, 0.22, 0.7, 0.03, 0.02],
        ],
        5,
      );
      for (const o of Z) {
        box(U, 'dark', 0.02, 0.09, 0.3, T(xf + 0.56, 0.25, o * 0.32, 0, 0, 0.5), 0.02);
        box(U, 'white', 0.02, 0.07, 0.1, T(xf + 0.57, 0.24, o * 0.6, 0, 0, 0.5), 0.02);
      }
    }
  }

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
  /* les flancs des engins : x, de l'arrière à l'avant, puis y, du bas au haut (pour une caisse à sa taille d'origine) */
  const FLANC = {
    tond: [0.2, 0.84, 0.6, 0.77],
    trac: [0.12, 1.16, 1.0, 1.17],
    quad: [-0.1, 0.26, 0.68, 0.84],
    bug: [-0.33, 0.43, 0.32, 0.57],
    mono: [-0.5, 0.95, 0.26, 0.48],
  };
  /* où est le capot, en part de la longueur depuis l'avant, et sa demi-largeur en part de la caisse */
  const CAPOT = {
      auto: [0.07, 0.33, 0.52],
      sup: [0.07, 0.32, 0.5],
      crea: [0.08, 0.28, 0.42],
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
      crea: [0.3, 0.66],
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
      fl = a9('n3'),
      /* capot et toit : la tôle seule, jamais les vitres */ RT =
        c || t || fl ? K.rayon(B, (o) => /^(vitre|glassd|pbris|glass|v[to]\d|lamp)$/.test(o)) : null,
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

    if (fl && FLANC[ty]) {
      const f = FLANC[ty],
        lv = K.leve(B) || 0,
        xa = f[0],
        xb = f[1],
        ya = f[2] + lv,
        yb = f[3] + lv,
        ym = (ya + yb) / 2,
        h = yb - ya,
        l = xb - xa;
      for (const z of Z) {
        /* la tôle vue de côté : si un tuyau ou une roue passe devant, la tôle voisine commande */
        const S0 = (x, y) => {
            const v = RT(V(x, y, z * 1.2), V(0, 0, -z), 1.2);
            return v ? 1.2 - v : null;
          },
          G0 = [];
        for (let i = 0; i <= 8; i++) for (const e of [0.1, 0.5, 0.9]) G0.push(S0(xa + (l * i) / 8, ya + h * e));
        const tri = G0.filter((a) => a != null).sort((a, b) => a - b),
          md = tri[(tri.length / 2) | 0];
        if (md == null) continue;
        const Zt = (x, y) => {
            const v = S0(Math.min(xb, Math.max(xa, x)), y);
            return v == null || v > md + 0.07 || v < md - 0.14 ? md : v;
          },
          P = (x, y, g = 0.006) => V(x, y, z * (Zt(x, y) + g)),
          /* près d'une arête, la partie la plus saillante commande */
          Pm = (x, y, g) => V(x, y, z * (Math.max(Zt(x, y), Zt(x - l * 0.04, y), Zt(x + l * 0.04, y), Zt(x, y - h * 0.1), Zt(x, y + h * 0.1)) + g)),
          quad9 = (m, A, g = 0.006, n = 1) => {
            /* A : quatre coins [x, y] dans le sens du tour ; n : coupes dans la longueur */
            const R = [];
            for (let i = 0; i < n; i++) {
              const t0 = i / n,
                t1 = (i + 1) / n,
                m2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
                C4 = [m2(A[0], A[1], t0), m2(A[0], A[1], t1), m2(A[3], A[2], t1), m2(A[3], A[2], t0)];
              /* la tôle est bombée : on la suit aussi en hauteur */
              for (let j = 0; j < 4; j++) {
                const S = [m2(C4[0], C4[3], j / 4), m2(C4[1], C4[2], j / 4), m2(C4[1], C4[2], (j + 1) / 4), m2(C4[0], C4[3], (j + 1) / 4)].map(
                  ([x, y]) => Pm(x, y, g),
                );
                for (const q9 of z > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) R.push(S[q9].x, S[q9].y, S[q9].z);
              }
            }
            nappeDe(G, m, R);
          },
          rect = (m, x0, x1, y0, y1, g, n) =>
            quad9(
              m,
              [
                [x0, y0],
                [x1, y0],
                [x1, y1],
                [x0, y1],
              ],
              g,
              n,
            ),
          ligne = (m, y, e, g = 0.004) =>
            pipe(
              G,
              m,
              Array.from({ length: 9 }, (_, i) => P(xa + (l * i) / 8, y, g)),
              e,
            );
        if (fl == 1) rect('white', xa, xb, ym - h * 0.2, ym + h * 0.2, 0.007, 10);
        if (fl == 2) {
          const x = (xa + xb) / 2,
            R = h * 0.5,
            v = P(x, ym, 0.008);
          cyl(G, 'white', R, 0.014, T(v.x, v.y, v.z, H), R, 32);
          tor(G, 'dark', R, 0.005, T(v.x, v.y, v.z + z * 0.007));
          /* un 7, en deux traits */
          const Zc = v.z + z * 0.012;
          box(G, 'dark', R * 0.9, R * 0.2, 0.008, T(x, ym + R * 0.46, Zc), 0.002);
          bar(G, 'dark', V(x + z * R * 0.38, ym + R * 0.46, Zc), V(x - z * R * 0.12, ym - R * 0.6, Zc), R * 0.1, 0.004);
        }
        if (fl == 3) {
          const n = Math.max(4, Math.round((l / h) * 4));
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 3; j++)
              rect(
                (i + j) % 2 ? 'white' : 'dark',
                xa + (l * i) / n,
                xa + (l * (i + 1)) / n,
                ym + (j - 1.5) * h * 0.25,
                ym + (j - 0.5) * h * 0.25,
                0.007,
                1,
              );
        }
        if (fl == 4)
          for (const [o, e, k, m, g] of [
            [0.26, 0.9, 1, 'red', 0.006],
            [0, 1, 1, 'red', 0.006],
            [-0.26, 0.74, 1, 'red', 0.006],
            [0.26, 0.6, 0.55, 'hv', 0.01],
            [0, 0.7, 0.55, 'hv', 0.01],
            [-0.26, 0.48, 0.55, 'hv', 0.01],
          ]) {
            const n = 9,
              R = [],
              b = (i, v) => {
                const u = i / n;
                return P(xb - l * 0.92 * e * u, ym + h * (o + 0.1 * Math.sin(u * 6 + o * 9) + v * 0.17 * k * (1 - u) ** 0.8), g);
              };
            for (let i = 0; i < n; i++) {
              const S = [b(i, -1), b(i + 1, -1), b(i + 1, 1), b(i, 1)];
              for (const q9 of z > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) R.push(S[q9].x, S[q9].y, S[q9].z);
            }
            nappeDe(G, m == 'red' && C == 'veh' ? 'gold' : m, R);
          }
        if (fl == 5)
          for (let i = 0; i < 5; i++) {
            const x = xa + l * (0.2 + i * 0.15),
              v = P(x, ym, 0);
            box(G, 'dark', l * 0.05, h * 0.74, 0.016, T(v.x, v.y, v.z, 0, 0, 0.3), 0.008);
            box(G, C, l * 0.02, h * 0.74, 0.028, T(v.x + l * 0.034, v.y, v.z, 0, 0, 0.3), 0.005);
          }
        if (fl == 6)
          for (let j = 0; j < 3; j++) {
            const y = ya + (h * (j + 0.5)) / 3;
            for (let i = 0; i < 4; i++) {
              const A = P(xa + (l * i) / 4, y, 0.01),
                B9 = P(xa + (l * (i + 1)) / 4, y, 0.01),
                m = A.clone().add(B9).multiplyScalar(0.5);
              box(G, 'wood', A.distanceTo(B9) + 0.004, h * 0.28, 0.016, T(m.x, m.y, m.z, 0, -Math.atan2(B9.z - A.z, B9.x - A.x)), 0.003);
            }
            for (const e of [0.06, 0.94]) {
              const v = P(xa + l * e, y, 0.02);
              sph(G, 'gold', 0.007, T(v.x, v.y, v.z));
            }
          }
        if (fl == 7) {
          rect('alu', xa, xb, ya + h * 0.06, yb - h * 0.06, 0.008, 10);
          const n = Math.round(l / 0.07);
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 3; j++) {
              const v = P(xa + (l * (i + 0.5)) / n, ya + h * (0.25 + j * 0.25), 0.01);
              box(G, 'steel', 0.034, 0.008, 0.006, T(v.x, v.y, v.z, 0, 0, (i + j) % 2 ? 0.7 : -0.7), 0.002);
            }
        }
        if (fl == 8) {
          ligne('chrome', ym, 0.011, 0.008);
          const v = P(xb, ym, 0.01);
          ball(G, 'chrome', v.x, v.y, v.z, 0.024, 0.014, 0.01);
        }
        if (fl == 9) {
          const E = [
            [
              [0.95, 0.9],
              [0.38, 0.42],
              [0.46, 0.66],
              [0.95, 0.9],
            ],
            [
              [0.46, 0.66],
              [0.38, 0.42],
              [0.62, 0.34],
              [0.56, 0.58],
            ],
            [
              [0.62, 0.34],
              [0.56, 0.58],
              [0.05, 0.08],
              [0.05, 0.08],
            ],
          ];
          for (const q9 of E) {
            const A = q9.map(([u, v]) => P(xa + l * u, ya + h * v, 0.009)),
              R = [];
            for (const t9 of [
              [0, 1, 2],
              [0, 2, 3],
            ])
              for (const o of [t9, [t9[0], t9[2], t9[1]]]) for (const i of o) R.push(A[i].x, A[i].y, A[i].z);
            nappeDe(G, 'hv', R);
          }
        }
        if (fl == 10) {
          const T9 = ['dark', 'wood', 'leather', 'raw'];
          for (let i = 0; i < 11; i++) {
            const cx = xa + l * ((i * 0.381 + 0.08) % 0.94),
              cy = ya + h * (0.14 + ((i * 0.617) % 0.74)),
              R9 = h * (0.16 + 0.07 * (i % 3)),
              R = [];
            for (let j = 0; j < 9; j++) {
              const p9 = (k) => {
                  const a = (k * PI * 2) / 9,
                    q9 = R9 * (0.78 + 0.34 * Math.sin(k * 2.3 + i));
                  return P(cx + Math.cos(a) * q9 * 1.7, Math.min(yb, Math.max(ya, cy + Math.sin(a) * q9)), 0.006 + i * 0.0003);
                },
                A = P(cx, cy, 0.006 + i * 0.0003),
                B9 = p9(j),
                D = p9((j + 1) % 9);
              for (const v of z > 0 ? [A, B9, D] : [A, D, B9]) R.push(v.x, v.y, v.z);
            }
            nappeDe(G, T9[i % 4], R);
          }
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
  return { jante, siege, retro, volant, calandre, abri, halo, moustache, pose, CAPOT, CHOC };
};
