/* Entrepôt : un bâtiment vide où l'on pose soi-même emplacements, rayonnages et machines. */
const Remise = (() => {
  const { V, T, grp, box, cyl, bar, tor, ball, pipe, bake, mats, std, put } = World,
    H = Math.PI / 2,
    CS = 1.6;
  /* taille en cases, prix, place de rangement (2 : deux-roues, 4 : tout) */
  const K = {
    pl: { n: 'Place deux-roues', s: [1, 2], c: 60, v: 2, d: 'Range un vélo, une mobylette ou une moto.' },
    pa: { n: 'Grande place', s: [2, 4], c: 320, v: 4, d: "Range n'importe quel véhicule, voiture comprise." },
    pt: { n: 'Très grande place', s: [3, 5], c: 0, v: 6, d: "La surface d'un camion ou d'un autobus." },
    et: { n: 'Rayonnage', s: [2, 1], c: 240, d: "Un stock de pièces : chaque rayonnage les rend 12 % moins chères, jusqu'à trois." },
    vi: { n: 'Estrade', s: [2, 4], c: 950, v: 4, d: 'Un véhicule à vendre y attire deux fois plus de visiteurs.' },
    la: { n: 'Aire de lavage', s: [2, 4], c: 700, v: 4, d: 'Le véhicule garé là se nettoie tout seul.' },
    ba: {
      n: 'Banc à rouleaux',
      s: [2, 4],
      c: 1800,
      v: 4,
      d: "Le véhicule garé là est mesuré tout seul : vitesse, côte et consommation. Après chaque changement, il suffit de l'y remettre.",
    },
    ma: { n: 'Marbre de carrossier', s: [2, 4], c: 2200, v: 4, d: 'La tôle du véhicule garé là se redresse toute seule, à moitié prix.' },
    vt: {
      n: 'Vitrine à coupes',
      s: [2, 1],
      c: 420,
      d: "Tes victoires s'y alignent pour de vrai. Les acheteurs passent plus souvent, surtout si elle est pleine.",
    },
    sa: { n: 'Coin salon', s: [2, 2], c: 540, d: 'Canapé et café : les visiteurs restent, et il en vient plus.' },
    en: { n: 'Enseigne lumineuse', s: [2, 1], c: 680, d: 'On la voit de la route. Plus de passage pour tout ce que tu vends.' },
    sp: { n: 'Projecteurs', s: [1, 1], c: 190, d: "Pose-les à côté d'un véhicule à vendre : les offres montent de 6 %." },
    pn: { n: 'Plante en pot', s: [1, 1], c: 45, d: 'Surtout pour faire joli.' },
    rb: {
      n: 'Atelier deux-roues',
      s: [2, 2],
      c: 380,
      v: 2,
      g: 1,
      d: 'Un poste de réparation pour le garage. Embauche un mécanicien : il prend les commandes de réparation à ta place.',
    },
    ra: {
      n: 'Atelier avec pont',
      s: [2, 4],
      c: 3200,
      v: 4,
      g: 1,
      d: "Comme l'atelier deux-roues, avec un pont qui lève les voitures. Tout y passe, sauf camions et autobus.",
    },
    po: {
      n: 'Pont et mécanicien',
      s: [2, 4],
      c: 2400,
      v: 4,
      d: 'Il change une à une les pièces usées du véhicule garé là, à tes frais. Il ne touche pas aux réglages.',
    },
  };
  const LV = [
    [
      "L'entrepôt d'à côté",
      900,
      10,
      8,
      "Un bâtiment vide derrière le garage. Tes véhicules s'y rangent à même le sol, et tu y poses rayonnages, lavage, pont.",
    ],
    ['Abattre la cloison', 6500, 16, 10, "L'entrepôt double de surface. Rien ne bouge de ce que tu as posé."],
    ['Racheter le bâtiment voisin', 26000, 22, 13, 'De quoi aligner toute une collection.'],
  ];
  const size = (k, r) => (r % 2 ? [K[k].s[1], K[k].s[0]] : K[k].s),
    cover = (e, x, y) => {
      const [w, h] = size(e.k, e.r);
      return x >= e.x && y >= e.y && x < e.x + w && y < e.y + h;
    };
  const free = (R, k, x, y, r, me) => {
    const [w, h] = size(k, r);
    if (x < 0 || y < 0 || x + w > R.w || y + h > R.h) return false;
    return !R.e.some((e) => {
      if (e == me) return false;
      const [a, b] = size(e.k, e.r);
      return x < e.x + a && e.x < x + w && y < e.y + b && e.y < y + h;
    });
  };
  mats.solg ??= std({ color: 0x7d8081, roughness: 0.82 });
  const M = {
    pl() {},
    pa() {},
    pt() {},
    et(b) {
      for (const x of [-1.42, 0, 1.42]) for (const z of [-0.42, 0.42]) box(b, 'body', 0.07, 2.5, 0.07, T(x, 1.25, z), 0.012);
      for (let j = 0; j < 4; j++) {
        box(b, 'wood', 2.92, 0.05, 0.92, T(0, 0.2 + j * 0.72, 0), 0.01);
        for (const z of [-0.44, 0.44]) box(b, 'body', 2.9, 0.07, 0.035, T(0, 0.15 + j * 0.72, z), 0.008);
      }
      for (let i = 0; i < 6; i++) tor(b, 'tyre', 0.27, 0.075, T(-1.2 + i * 0.19, 2.72, 0, 0, H, 0));
      for (let i = 0; i < 4; i++)
        box(
          b,
          'card',
          0.5 - (i % 2) * 0.12,
          0.34 + (i % 3) * 0.07,
          0.55,
          T(-1.1 + i * 0.62, 0.42 + (i % 3) * 0.035, 0.03 * (i % 2), 0, 0.08 * (i - 1)),
          0.02,
        );
      for (let i = 0; i < 3; i++) {
        box(b, 'raw', 0.38, 0.26, 0.34, T(-1.05 + i * 0.52, 1.1, 0), 0.05);
        cyl(b, 'raw', 0.12, 0.22, T(-1.05 + i * 0.52, 1.33, 0), 0.12, 14);
        for (let j = 0; j < 3; j++) box(b, 'raw', 0.32, 0.02, 0.32, T(-1.05 + i * 0.52, 1.28 + j * 0.055, 0), 0.005);
      }
      for (let i = 0; i < 5; i++) cyl(b, ['red', 'body2', 'white'][i % 3], 0.09, 0.24, T(0.55 + i * 0.2, 1.09, (i % 2) * 0.22 - 0.1), 0.09, 14);
      for (let i = 0; i < 7; i++)
        cyl(b, 'steel', 0.1 + (i % 3) * 0.025, 0.05, T(-1.1 + i * 0.14, 1.8, 0.1 * (i % 2), H, 0, 0), 0.1 + (i % 3) * 0.025, 18);
      for (let i = 0; i < 3; i++) box(b, i % 2 ? 'card' : 'body', 0.42, 0.3, 0.5, T(0.35 + i * 0.46, 1.82, 0), 0.03);
      box(b, 'card', 0.6, 0.4, 0.55, T(0.75, 2.6, 0, 0, 0.15), 0.03);
    },
    zone(b, L, W) {
      box(b, 'solg', L - 0.1, 0.008, W - 0.1, T(0, 0.004, 0), 0.002);
      for (const q of [-1, 1]) {
        box(b, 'body2', L - 0.06, 0.012, 0.09, T(0, 0.006, q * (W / 2 - 0.08)), 0.003);
        box(b, 'body2', 0.09, 0.012, W - 0.06, T(q * (L / 2 - 0.08), 0.006, 0), 0.003);
      }
    },
    servante(b, x, z) {
      box(b, 'red', 0.75, 0.8, 0.48, T(x, 0.5, z), 0.03);
      for (let i = 0; i < 4; i++) {
        box(b, 'red', 0.7, 0.14, 0.02, T(x, 0.24 + i * 0.17, z + 0.245), 0.006);
        box(b, 'steel', 0.3, 0.02, 0.03, T(x, 0.27 + i * 0.17, z + 0.265), 0.004);
      }
      for (const o of [-0.28, 0.28]) cyl(b, 'rubber', 0.06, 0.06, T(x + o, 0.06, z, H));
      box(b, 'rubber', 0.7, 0.02, 0.44, T(x, 0.91, z), 0.01);
      bar(b, 'steel', V(x - 0.25, 0.94, z - 0.05), V(x + 0.12, 0.94, z + 0.1), 0.018);
      cyl(b, 'copper', 0.07, 0.16, T(x + 0.25, 0.99, z - 0.1));
      cyl(b, 'dark', 0.03, 1.35, T(x - 0.3, 1.55, z - 0.2));
      box(b, 'dark', 1.16, 0.46, 0.05, T(x, 2.05, z - 0.2), 0.02);
    },
    rb(b) {
      M.zone(b, 3.2, 3.2);
      box(b, 'dark', 1.5, 0.05, 0.62, T(-0.1, 0.03, 0.1), 0.01);
      for (const s of [-1, 1]) {
        bar(b, 'steel', V(s * 0.5 - 0.1, 0.05, -0.14), V(-s * 0.5 - 0.1, 0.44, -0.14), 0.035);
        bar(b, 'steel', V(s * 0.5 - 0.1, 0.05, 0.34), V(-s * 0.5 - 0.1, 0.44, 0.34), 0.035);
      }
      box(b, 'body', 1.9, 0.06, 0.6, T(-0.1, 0.47, 0.1), 0.015);
      for (const x of [-0.95, 0.75]) box(b, 'gold', 0.06, 0.07, 0.6, T(x, 0.47, 0.1), 0.01);
      bar(b, 'dark', V(-0.1, 0.3, 0.38), V(-0.1, 0.3, 0.62), 0.02);
      M.servante(b, 1.05, -1.2);
      tor(b, 'tyre', 0.26, 0.07, T(-1.3, 0.07, -1.2, H));
      tor(b, 'tyre', 0.26, 0.07, T(-1.27, 0.2, -1.18, H));
      cyl(b, 'red', 0.1, 0.26, T(-0.75, 0.14, -1.3), 0.08, 14);
    },
    ra(b) {
      M.zone(b, 6.4, 3.2);
      for (const z of [-1, 1]) {
        box(b, 'body', 0.3, 2.7, 0.18, T(-0.1, 1.35, z * 1.4), 0.03);
        box(b, 'dark', 0.7, 0.05, 0.4, T(-0.1, 0.03, z * 1.36), 0.01);
        box(b, 'steel', 0.14, 2.2, 0.05, T(-0.1, 1.35, z * 1.29), 0.01);
        box(b, 'gold', 0.3, 0.26, 0.16, T(-0.1, 0.98, z * 1.25), 0.02);
        for (const s of [-1, 1]) {
          bar(b, 'dark', V(-0.1, 0.92, z * 1.18), V(s * 1.15 - 0.1, 0.92, z * 0.62), 0.06);
          cyl(b, 'rubber', 0.1, 0.07, T(s * 1.15 - 0.1, 0.97, z * 0.62), 0.1, 14);
        }
      }
      M.servante(b, 2.55, -1.2);
      for (let i = 0; i < 3; i++) tor(b, 'tyre', 0.3, 0.09, T(-2.7, 0.1 + i * 0.18, -1.15, H));
      cyl(b, 'body2', 0.2, 0.5, T(-2.75, 0.27, 1.15), 0.2, 18);
      cyl(b, 'dark', 0.13, 0.03, T(-2.75, 0.53, 1.15), 0.16, 18);
    },
    vi(b) {
      box(b, 'dark', 6.2, 0.2, 3.05, T(0, 0.1, 0), 0.03);
      box(b, 'wood', 6.05, 0.03, 2.9, T(0, 0.215, 0), 0.01);
      box(b, 'gold', 6.24, 0.035, 3.09, T(0, 0.17, 0), 0.008);
      for (const z of [-1, 1]) {
        cyl(b, 'gold', 0.03, 0.9, T(3.3, 0.45, z * 1.25));
        cyl(b, 'gold', 0.13, 0.03, T(3.3, 0.015, z * 1.25));
        ball(b, 'gold', 3.3, 0.93, z * 1.25, 0.05, 0.05, 0.05);
      }
      pipe(b, 'clothr', [V(3.3, 0.86, -1.25), V(3.32, 0.6, 0), V(3.3, 0.86, 1.25)], 0.028);
      for (const x of [-2.4, 0, 2.4]) {
        cyl(b, 'dark', 0.03, 3.1, T(x, 1.75, -1.44));
        bar(b, 'dark', V(x, 3.28, -1.44), V(x, 3.4, -0.95), 0.025);
        cyl(b, 'dark', 0.09, 0.24, T(x, 3.33, -0.84, 0.7), 0.15, 18);
        cyl(b, 'lamp', 0.12, 0.02, T(x, 3.245, -0.765, 0.7), 0.12, 18);
      }
    },
    la(b) {
      box(b, 'dark', 6.2, 0.04, 3.05, T(0, 0.02, 0), 0.01);
      for (let i = 0; i < 30; i++) box(b, 'steel', 0.035, 0.02, 2.7, T(-2.9 + i * 0.2, 0.05, 0), 0.005);
      for (const x of [-1.6, 1.2])
        pipe(
          b,
          'copper',
          [V(x, 0.05, -1.42), V(x, 1.9, -1.42), V(x, 2.75, -1.2), V(x, 2.95, 0), V(x, 2.75, 1.2), V(x, 1.9, 1.42), V(x, 0.05, 1.42)],
          0.05,
        );
      for (const x of [-1.6, 1.2])
        for (let i = 0; i < 7; i++) {
          const a = -1.05 + i * 0.35;
          cyl(b, 'steel', 0.03, 0.09, T(x, 1.0 + 1.88 * Math.cos(a * 0.82), 1.36 * Math.sin(a * 1.3), -a, 0, 0), 0.05, 10);
        }
      box(b, 'body', 0.6, 0.9, 0.5, T(-2.7, 0.47, -1.2), 0.05);
      cyl(b, 'white', 0.11, 0.03, T(-2.7, 0.68, -0.94, H));
      cyl(b, 'red', 0.17, 0.3, T(2.6, 0.19, 1.2), 0.14, 18);
      tor(b, 'steel', 0.16, 0.012, T(2.6, 0.42, 1.2, 0, 0.5));
      tor(b, 'rubber', 0.3, 0.04, T(-2.7, 1.25, -1.05));
    },
    ba(b) {
      box(b, 'body2', 6.2, 0.05, 3.05, T(0, 0.025, 0), 0.01);
      box(b, 'dark', 6.0, 0.13, 2.7, T(0, 0.09, 0), 0.02);
      for (const x of [-1.95, -1.55, 1.5, 1.9]) {
        cyl(b, 'steel', 0.13, 2.5, T(x, 0.13, 0, H), 0.13, 24);
        for (let i = 0; i < 9; i++) tor(b, 'raw', 0.131, 0.008, T(x, 0.13, -1.1 + i * 0.275));
      }
      for (const z of [-1.4, 1.4]) box(b, 'body2', 6.0, 0.02, 0.1, T(0, 0.16, z), 0.004);
      box(b, 'body', 0.55, 1.5, 0.5, T(-2.75, 0.8, -1.2), 0.05);
      box(b, 'white', 0.42, 0.5, 0.02, T(-2.75, 1.25, -0.945), 0.01);
      for (const x of [-0.1, 0.1]) {
        cyl(b, 'dark', 0.085, 0.02, T(-2.75 + x, 1.34, -0.93, H), 0.085, 20);
        bar(b, 'red', V(-2.75 + x, 1.34, -0.915), V(-2.75 + x + 0.05, 1.38, -0.915), 0.008);
      }
      box(b, 'dark', 0.34, 0.12, 0.012, T(-2.75, 1.13, -0.93), 0.003);
      cyl(b, 'dark', 0.46, 0.3, T(2.75, 0.75, 0, 0, 0, H), 0.46, 28);
      tor(b, 'steel', 0.46, 0.03, T(2.6, 0.75, 0, 0, H));
      for (let i = 0; i < 6; i++)
        box(b, 'body2', 0.02, 0.36, 0.12, T(2.58, 0.75 + Math.cos(i * 1.047) * 0.2, Math.sin(i * 1.047) * 0.2, i * 1.047, 0.4), 0.004);
      for (const z of [-0.3, 0.3]) bar(b, 'dark', V(2.75, 0.5, z), V(2.75, 0.02, z * 1.5), 0.035);
    },
    ma(b) {
      for (const z of [-0.95, 0.95]) box(b, 'red', 5.9, 0.2, 0.22, T(0, 0.2, z), 0.02);
      for (const x of [-2.6, -1.0, 0.7, 2.4]) box(b, 'red', 0.22, 0.2, 2.1, T(x, 0.2, 0), 0.02);
      for (const x of [-2.6, 2.4]) for (const z of [-0.95, 0.95]) cyl(b, 'dark', 0.09, 0.1, T(x, 0.05, z), 0.11, 14);
      for (const x of [-1.7, 1.6])
        for (const z of [-0.95, 0.95]) {
          box(b, 'steel', 0.18, 0.14, 0.2, T(x, 0.36, z), 0.02);
          box(b, 'dark', 0.22, 0.05, 0.1, T(x, 0.45, z), 0.01);
        }
      for (const [x, z, a] of [
        [-2.7, 1.3, 0.7],
        [2.6, -1.3, -2.4],
      ]) {
        const c = Math.cos(a),
          q = Math.sin(a);
        box(b, 'body2', 0.26, 2.2, 0.26, T(x, 1.2, z, 0, a), 0.03);
        box(b, 'dark', 0.5, 0.12, 0.5, T(x, 0.08, z, 0, a), 0.02);
        box(b, 'steel', 0.3, 0.16, 0.3, T(x, 1.0, z, 0, a), 0.02);
        for (let i = 0; i < 7; i++)
          tor(b, 'steel', 0.035, 0.01, T(x + c * (0.2 + i * 0.07), 1.0 - i * 0.05, z - q * (0.2 + i * 0.07), i % 2 ? H : 0, a));
      }
      bar(b, 'dark', V(-2.9, 0.02, -1.3), V(-2.5, 1.0, -1.42), 0.03);
      box(b, 'red', 0.4, 0.1, 0.3, T(-2.7, 0.06, -1.3), 0.02);
    },
    vt(b) {
      box(b, 'wood', 2.9, 0.55, 0.8, T(0, 0.275, -0.2), 0.03);
      box(b, 'dark', 2.92, 0.04, 0.82, T(0, 0.57, -0.2), 0.01);
      for (const x of [-1.42, 1.42]) for (const z of [-0.57, 0.17]) box(b, 'gold', 0.04, 1.5, 0.04, T(x, 1.33, z), 0.006);
      for (const y of [1.08, 1.56]) box(b, 'glass', 2.82, 0.02, 0.72, T(0, y, -0.2), 0.003);
      box(b, 'wood', 2.92, 0.1, 0.82, T(0, 2.1, -0.2), 0.02);
      box(b, 'lamp', 2.5, 0.02, 0.1, T(0, 2.04, 0.08), 0.004);
      box(b, 'body2', 2.84, 1.45, 0.02, T(0, 1.32, -0.58), 0.004);
      const n = Math.min(18, World.TK.cup || 0);
      for (let i = 0; i < n; i++) {
        const x = -1.18 + (i % 6) * 0.47,
          y = 0.6 + ((i / 6) | 0) * 0.48,
          m = i % 5 == 4 ? 'steel' : i % 3 == 2 ? 'copper' : 'gold',
          k = 1.25 + (i % 4) * 0.08;
        box(b, 'dark', 0.16, 0.07, 0.16, T(x, y + 0.035, -0.2), 0.01);
        cyl(b, m, 0.02, 0.1 * k, T(x, y + 0.12, -0.2), 0.035, 12);
        cyl(b, m, 0.1 * k, 0.15 * k, T(x, y + 0.17 + 0.075 * k, -0.2), 0.035, 18);
        for (const o of [-1, 1]) tor(b, m, 0.055, 0.012, T(x + o * 0.1 * k, y + 0.17 + 0.08 * k, -0.2));
      }
    },
    sa(b) {
      box(b, 'tapis', 2.9, 0.02, 2.9, T(0, 0.01, 0), 0.005);
      box(b, 'gold', 2.94, 0.012, 2.94, T(0, 0.006, 0), 0.004);
      box(b, 'leather', 2.1, 0.34, 0.8, T(0, 0.3, -0.95), 0.08);
      box(b, 'leather', 2.1, 0.62, 0.24, T(0, 0.62, -1.28, -0.12), 0.08);
      for (const x of [-1.05, 1.05]) box(b, 'leather', 0.24, 0.5, 0.84, T(x, 0.4, -0.95), 0.08);
      for (const x of [-0.48, 0.48]) box(b, 'leather', 0.9, 0.14, 0.66, T(x, 0.52, -0.9), 0.06);
      box(b, 'wood', 1.2, 0.06, 0.6, T(0, 0.4, 0.15), 0.02);
      for (const x of [-0.5, 0.5]) for (const z of [-0.05, 0.35]) bar(b, 'dark', V(x, 0.38, z), V(x * 1.08, 0.02, z), 0.02);
      for (const [x, z] of [
        [-0.3, 0.1],
        [0.25, 0.25],
      ]) {
        cyl(b, 'white', 0.05, 0.08, T(x, 0.47, z), 0.04, 14);
        cyl(b, 'dark', 0.042, 0.005, T(x, 0.51, z));
      }
      box(b, 'paper', 0.3, 0.02, 0.22, T(-0.02, 0.44, 0.02, 0, 0.3), 0.003);
      box(b, 'body', 0.7, 0.9, 0.5, T(1.0, 0.45, 1.1), 0.03);
      box(b, 'red', 0.36, 0.46, 0.36, T(1.0, 1.14, 1.08), 0.04);
      cyl(b, 'steel', 0.05, 0.1, T(1.0, 1.1, 1.3));
      cyl(b, 'dark', 0.17, 0.5, T(-1.15, 0.3, 1.1), 0.13, 16);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        ball(b, 'leaf', -1.15 + Math.cos(a) * 0.2, 0.85 + (i % 3) * 0.16, 1.1 + Math.sin(a) * 0.2, 0.15, 0.22, 0.15);
      }
    },
    en(b) {
      for (const x of [-1.15, 1.15]) {
        box(b, 'dark', 0.1, 2.7, 0.1, T(x, 1.35, -0.3), 0.015);
        box(b, 'dark', 0.5, 0.05, 0.6, T(x, 0.025, -0.3), 0.01);
      }
      box(b, 'dark', 2.8, 1.25, 0.14, T(0, 2.35, -0.3), 0.04);
      box(b, 'body', 2.62, 1.08, 0.02, T(0, 2.35, -0.222), 0.01);
      tor(b, 'lamp', 0.4, 0.035, T(-0.72, 2.35, -0.19));
      tor(b, 'led', 0.27, 0.02, T(-0.72, 2.35, -0.19));
      cyl(b, 'lamp', 0.07, 0.04, T(-0.72, 2.35, -0.19, H));
      for (let i = 0; i < 6; i++)
        bar(
          b,
          'led',
          V(-0.72 + Math.cos(i * 1.047) * 0.08, 2.35 + Math.sin(i * 1.047) * 0.08, -0.19),
          V(-0.72 + Math.cos(i * 1.047) * 0.26, 2.35 + Math.sin(i * 1.047) * 0.26, -0.19),
          0.014,
        );
      pipe(
        b,
        'ledr',
        [
          V(-0.12, 2.5, -0.19),
          V(0.1, 2.5, -0.19),
          V(0.3, 2.72, -0.19),
          V(0.72, 2.72, -0.19),
          V(0.95, 2.5, -0.19),
          V(1.15, 2.46, -0.19),
          V(1.17, 2.26, -0.19),
        ],
        0.024,
      );
      bar(b, 'ledr', V(-0.14, 2.5, -0.19), V(-0.14, 2.26, -0.19), 0.024);
      bar(b, 'ledr', V(-0.14, 2.26, -0.19), V(1.17, 2.26, -0.19), 0.024);
      for (const x of [0.14, 0.86]) tor(b, 'lamp', 0.12, 0.024, T(x, 2.22, -0.18));
      for (const x of [-1.25, 1.25]) for (let i = 0; i < 5; i++) ball(b, 'lamp', x, 1.95 + i * 0.2, -0.2, 0.035, 0.035, 0.035);
    },
    sp(b) {
      cyl(b, 'dark', 0.03, 2.1, T(0, 1.05, 0));
      for (let i = 0; i < 3; i++) bar(b, 'dark', V(0, 0.5, 0), V(Math.cos(i * 2.094) * 0.5, 0.02, Math.sin(i * 2.094) * 0.5), 0.022);
      bar(b, 'dark', V(-0.45, 2.1, 0), V(0.45, 2.1, 0), 0.025);
      for (const x of [-0.36, 0.36]) {
        box(b, 'body2', 0.34, 0.3, 0.2, T(x, 2.12, 0.1, 0.5), 0.03);
        box(b, 'lamp', 0.28, 0.24, 0.02, T(x, 2.07, 0.205, 0.5), 0.01);
        for (const o of [-1, 1]) box(b, 'dark', 0.02, 0.3, 0.2, T(x + o * 0.2, 2.08, 0.26, 0.5, o * 0.5), 0.004);
      }
    },
    pn(b) {
      cyl(b, 'copper', 0.28, 0.5, T(0, 0.25, 0), 0.2, 20);
      cyl(b, 'dark', 0.25, 0.03, T(0, 0.49, 0), 0.25, 20);
      cyl(b, 'wood', 0.035, 0.8, T(0, 0.85, 0));
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          h = 0.8 + (i % 6) * 0.2,
          q = 0.34 - (i % 6) * 0.035;
        ball(b, 'leaf', Math.cos(a) * q, h, Math.sin(a) * q, 0.2, 0.1, 0.14);
      }
      ball(b, 'leaf', 0, 2.0, 0, 0.2, 0.22, 0.2);
    },
    po(b) {
      for (const z of [-1, 1]) {
        box(b, 'body2', 0.34, 3.0, 0.2, T(-0.1, 1.5, z * 1.42), 0.03);
        box(b, 'dark', 0.7, 0.05, 0.5, T(-0.1, 0.025, z * 1.35), 0.01);
        box(b, 'steel', 0.16, 2.5, 0.05, T(-0.1, 1.5, z * 1.31), 0.01);
        box(b, 'red', 0.3, 0.3, 0.16, T(-0.1, 0.98, z * 1.27), 0.02);
        for (const s of [-1, 1]) {
          bar(b, 'dark', V(-0.1, 0.92, z * 1.2), V(s * 1.15 - 0.1, 0.92, z * 0.62), 0.06);
          cyl(b, 'rubber', 0.1, 0.07, T(s * 1.15 - 0.1, 0.97, z * 0.62), 0.1, 14);
        }
      }
      box(b, 'body2', 0.26, 0.16, 2.95, T(-0.1, 3.02, 0), 0.02);
      box(b, 'red', 0.75, 0.8, 0.48, T(2.55, 0.5, -1.15), 0.03);
      for (let i = 0; i < 4; i++) {
        box(b, 'red', 0.7, 0.14, 0.02, T(2.55, 0.24 + i * 0.17, -0.905), 0.006);
        box(b, 'steel', 0.3, 0.02, 0.03, T(2.55, 0.27 + i * 0.17, -0.885), 0.004);
      }
      for (const x of [-0.28, 0.28]) cyl(b, 'rubber', 0.06, 0.06, T(2.55 + x, 0.06, -1.15, H));
      bar(b, 'steel', V(2.3, 0.93, -1.2), V(2.7, 0.93, -1.05), 0.018);
      cyl(b, 'copper', 0.07, 0.16, T(2.8, 0.98, -1.25));
    },
  };
  function item(k) {
    const g = new THREE.Group(),
      b = grp(g);
    World.setOwn(3);
    M[k](b);
    World.setOwn(0);
    return bake(g);
  }
  function scene(w, h) {
    const S = new THREE.Scene(),
      W = w * CS,
      D = h * CS,
      st = grp(S),
      tall = 5.2;
    box(st, 'hfloor', W + 1, 0.3, D + 1.2, T(0, -0.15, 0.1), 0.05);
    box(st, 'wall', W + 1.4, tall, 0.3, T(-0.1, tall / 2 - 0.3, -D / 2 - 0.65), 0.04);
    box(st, 'wall', 0.3, tall, D + 1, T(-W / 2 - 0.65, tall / 2 - 0.3, 0), 0.04);
    const n = Math.max(2, Math.round(W / 5.2)),
      m = Math.max(2, Math.round(D / 5));
    /* charpente en bois apparente, portes coulissantes, lampes d'atelier */
    for (let i = 0; i <= n; i++) {
      const x = -W / 2 + (i * W) / n;
      box(st, 'wood', 0.26, tall, 0.26, T(x, tall / 2 - 0.15, -D / 2 - 0.36), 0.03);
      bar(st, 'wood', V(x, tall - 1.3, -D / 2 - 0.36), V(x, tall - 0.15, -D / 2 + 0.85), 0.08);
      box(st, 'wood', 0.2, 0.22, 1.7, T(x, tall - 0.12, -D / 2 + 0.42), 0.03);
    }
    for (let i = 0; i <= m; i++) {
      const z = -D / 2 + (i * D) / m;
      box(st, 'wood', 0.26, tall, 0.26, T(-W / 2 - 0.36, tall / 2 - 0.15, z), 0.03);
      bar(st, 'wood', V(-W / 2 - 0.36, tall - 1.3, z), V(-W / 2 + 0.85, tall - 0.15, z), 0.08);
      box(st, 'wood', 1.7, 0.22, 0.2, T(-W / 2 + 0.42, tall - 0.12, z), 0.03);
    }
    box(st, 'wood', W + 0.8, 0.2, 0.2, T(0, tall - 0.02, -D / 2 - 0.36), 0.03);
    box(st, 'wood', 0.2, 0.2, D + 0.8, T(-W / 2 - 0.36, tall - 0.02, 0), 0.03);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + ((i + 0.5) * W) / n;
      for (const s of [-1, 1]) box(st, 'glass', (W / n) * 0.3, 0.95, 0.06, T(x + ((s * W) / n) * 0.17, 3.35, -D / 2 - 0.49), 0.01);
      box(st, 'dark', (W / n) * 0.72, 0.08, 0.12, T(x, 2.83, -D / 2 - 0.45), 0.01);
    }
    const gz = D / 2 - Math.min(2.4, D / 4);
    for (const s of [-1, 1]) {
      box(st, 'body', 0.1, 3.1, 1.55, T(-W / 2 - 0.44, 1.55, gz + s * 0.79), 0.02);
      for (let j = 0; j < 3; j++) box(st, 'body', 0.05, 0.1, 1.45, T(-W / 2 - 0.37, 0.35 + j * 1.2, gz + s * 0.79), 0.01);
      bar(st, 'body', V(-W / 2 - 0.37, 0.4, gz + s * 0.1), V(-W / 2 - 0.37, 2.7, gz + s * 1.48), 0.04);
    }
    box(st, 'dark', 0.14, 0.12, 4.2, T(-W / 2 - 0.4, 3.2, gz), 0.02);
    box(st, 'steel', 0.04, 0.5, 0.05, T(-W / 2 - 0.33, 1.3, gz + 0.12), 0.01);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + ((i + 0.5) * W) / n,
        z = -D / 2 + 1.35;
      cyl(st, 'dark', 0.012, 0.7, T(x, tall - 0.5, z));
      cyl(st, 'body', 0.34, 0.2, T(x, tall - 0.95, z), 0.1, 24);
      ball(st, 'lamp', x, tall - 1.05, z, 0.09, 0.09, 0.09);
    }
    box(st, 'body2', 0.05, 0.22, 2.3, T(-W / 2 - 0.36, 3.55, gz), 0.01);
    bake(S);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-H), std({ roughness: 1, color: 0x2a2622 }));
    g.position.y = -0.31;
    g.receiveShadow = true;
    S.add(g);
    const sun = World.light(S, Math.max(W, D) * 0.66, 2048);
    sun.position.set(9, 18, 13);
    sun.shadow.camera.far = 60;
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    const hemi = new THREE.HemisphereLight(0xe2ebee, 0x71685c, 1.1);
    S.add(hemi);
    S.background = new THREE.Color();
    S.fog = new THREE.Fog(0, 110, 260);
    {
      const L = [];
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) L.push([1, -W / 2 + ((i + 0.5) * W) / n + ((s * W) / n) * 0.17, 3.35, -D / 2 - 0.44, (W / n) * 0.3, 0.95, 2, 1]);
      S.add(World.shafts(L, 0.8));
    }
    const lamps = [];
    for (let i = 0; i < 2; i++) {
      const l = new THREE.PointLight(0xffc98a, 0, W * 0.8, 1.3);
      l.position.set(-W / 4 + (i * W) / 2, 3.6, -D / 2 + 1.5);
      S.add(l);
      lamps.push(l);
    }
    const pts = [];
    for (let x = 0; x <= w; x++) pts.push(V(-W / 2 + x * CS, 0.02, -D / 2), V(-W / 2 + x * CS, 0.02, D / 2));
    for (let y = 0; y <= h; y++) pts.push(V(-W / 2, 0.02, -D / 2 + y * CS), V(W / 2, 0.02, -D / 2 + y * CS));
    const grid = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.3 }),
    );
    grid.visible = false;
    S.add(grid);
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xe6a322, transparent: true, opacity: 0.4, depthWrite: false }),
    );
    mark.visible = false;
    S.add(mark);
    const cen = (e) => {
        const [a, b] = size(e.k, e.r);
        return V((e.x + a / 2) * CS - W / 2, 0, (e.y + b / 2) * CS - D / 2);
      },
      ang = (e) => (K[e.k].s[0] < K[e.k].s[1] ? H : 0) - e.r * H;
    return {
      scene: S,
      w,
      h,
      W,
      D,
      grid,
      mark,
      cen,
      ang,
      shade() {
        sun.shadow.needsUpdate = true;
      },
      at: (p) => [Math.floor((p.x + W / 2) / CS), Math.floor((p.z + D / 2) / CS)],
      look(k, n) {
        World.shine((1 - k * 0.28) * (1 - n));
        const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k),
          q = 1 - n * 0.72;
        S.background.copy(c(0x2b2620, 0xa9b3b0)).multiplyScalar(1 - n * 0.8);
        S.fog.color.copy(S.background);
        g.material.color.copy(S.background);
        sun.color.copy(c(0xffd2a0, 0xfff2e0));
        if (n > 0.5) sun.color.lerp(new THREE.Color(0x8fa9d8), 0.7);
        sun.intensity = (2.7 + k * 0.5) * q;
        hemi.intensity = (1.1 - k * 0.1) * q;
        for (const l of lamps) l.intensity = n * 26;
        for (const m in mats) mats[m].envMapIntensity = (0.42 + 0.2 * k) * q;
        return 1.22 - k * 0.18;
      },
    };
  }
  /* un véhicule rangé garde sa couleur, sa livrée, sa boue et son usure ; tout est fusionné par matière */
  const PM = new Map();
  function panel(id, f, fi = 0, set = null) {
    if (!PM.has(id)) {
      const role = 'rm' + id;
      mats[role] = World.paint(0, 0, { r: 0.34, w: 0.022, coat: 1 });
      mats[role].envMap = World.env;
      const u = mats[role].userData.u;
      u.mud = { value: 0 };
      u.lv = { value: 0 };
      u.c2 = { value: new THREE.Color() };
      u.dm = { value: new THREE.Vector4(0, 0, 0, 0) };
      u.dl = { value: new THREE.Vector3(1, 1, 1) };
      u.dq = { value: 1 };
      u.bx = { value: new THREE.Vector4(-1.74, 1.72, 0.2, 1.37) };
      u.bz = { value: 0.76 };
      u.num = { value: new THREE.Vector4(23, 0.5, 0.5, 0.3) };
      PM.set(id, role);
      World.chiffres();
    }
    const r = PM.get(id),
      u = mats[r].userData.u;
    World.finish(mats[r], fi);
    u.c1.value.set(f.col);
    if (fi == 4) u.c1.value.lerp(new THREE.Color(0xf2f5f7), 0.62);
    u.c0.value.set(f.col).lerp(new THREE.Color(0x4a4038), 0.38);
    u.mud.value = f.mud || 0;
    u.lv.value = f.lv || 0;
    u.c2.value.set(f.c2 ?? 0xe8e2d2);
    u.num.value.x = f.no ?? 23;
    u.mtl.value.set(set?.mc | 0, ((set?.rez ?? set?.re ?? 40) - 22) / 40);
    return r;
  }
  const vehicle = (id, p, set, wear) => World.stored(panel(id, p.frame, set?.fi, set), p.frame.ty, set, wear, !!p.eng);
  /* grille, repère et cases, pour n'importe quel sol à aménager */
  function outils(S, w, h, ox, oz) {
    const W = w * CS,
      D = h * CS,
      pts = [];
    for (let x = 0; x <= w; x++) pts.push(V(ox - W / 2 + x * CS, 0.02, oz - D / 2), V(ox - W / 2 + x * CS, 0.02, oz + D / 2));
    for (let y = 0; y <= h; y++) pts.push(V(ox - W / 2, 0.02, oz - D / 2 + y * CS), V(ox + W / 2, 0.02, oz - D / 2 + y * CS));
    const grid = new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.4 }),
      ),
      mark = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ color: 0xe6a322, transparent: true, opacity: 0.4, depthWrite: false }),
      );
    grid.visible = mark.visible = false;
    S.add(grid, mark);
    const cen = (e) => {
        const [a, b] = size(e.k, e.r);
        return V(ox + (e.x + a / 2) * CS - W / 2, 0, oz + (e.y + b / 2) * CS - D / 2);
      },
      ang = (e) => (K[e.k].s[0] < K[e.k].s[1] ? H : 0) - e.r * H;
    return {
      scene: S,
      w,
      h,
      W,
      D,
      ox,
      oz,
      grid,
      mark,
      cen,
      ang,
      at: (p) => {
        const x = Math.floor((p.x - ox + W / 2) / CS),
          y = Math.floor((p.z - oz + D / 2) / CS);
        return x < 0 || y < 0 || x >= w || y >= h ? null : [x, y];
      },
    };
  }
  /* hauteur du véhicule sur chaque poste */
  const HY = { vi: 0.23, la: 0.06, po: 0.98, ra: 0.98, rb: 0.5, ba: 0.2, ma: 0.38 };
  return { HY, K, LV, CS, size, cover, free, item, scene, panel, vehicle, outils };
})();
