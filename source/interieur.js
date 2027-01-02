/* Intérieurs des bâtiments de service : une salle, des gens au travail, et ce qu'on y décide se voit. */
const Interieur = (() => {
  const { V, T, grp, box, cyl, bar, tor, ball, pipe, bake, put, mats, std, px, mix, N1, N2 } = World,
    H = Math.PI / 2;
  mats.parq = World.proc('parquet', 0.55);
  mats.carr = World.proc('carreaux', 0.35);
  mats.mur = std({ color: 0xd9d2c0, roughness: 0.95 });
  mats.mur2 = std({ color: 0x3f6d64, roughness: 0.9 });
  mats.tapis = std({ color: 0x8a3b2c, roughness: 1 });
  mats.plan = std({ color: 0x2f5a86, roughness: 0.9 });
  const W = 12,
    D = 9;
  function shell(st, fl, o = {}) {
    box(st, fl, W + 0.6, 0.3, D + 0.6, T(0, -0.15, 0), 0.03);
    box(st, 'mur', W + 0.8, 3.6, 0.25, T(0, 1.8, -D / 2 - 0.3), 0.03);
    box(st, 'mur', 0.25, 3.6, D + 0.6, T(-W / 2 - 0.3, 1.8, 0), 0.03);
    box(st, o.b || 'mur2', W + 0.7, 1.0, 0.05, T(0, 0.5, -D / 2 - 0.15), 0.01);
    box(st, o.b || 'mur2', 0.05, 1.0, D + 0.5, T(-W / 2 - 0.15, 0.5, 0), 0.01);
    if (!o.nowin) {
      for (let i = 0; i < 3; i++) {
        box(st, 'white', 2.3, 1.5, 0.08, T(-3.6 + i * 3.6, 2.2, -D / 2 - 0.16), 0.02);
        for (const s of [-0.52, 0.52]) box(st, 'glass', 0.96, 1.3, 0.06, T(-3.6 + i * 3.6 + s, 2.2, -D / 2 - 0.12), 0.01);
      }
    }
  }
  const chair = (g, x, z, a, c = 'leather') => {
    const m = T(x, 0, z, 0, a),
      P = (r, w, h, d, X, Y, Z) => box(g, r, w, h, d, m.clone().multiply(T(X, Y, Z)), 0.02);
    P(c, 0.44, 0.07, 0.44, 0, 0.47, 0);
    P(c, 0.06, 0.5, 0.42, -0.2, 0.78, 0);
    for (const u of [-0.18, 0.18]) for (const v of [-0.18, 0.18]) P('dark', 0.035, 0.46, 0.035, u, 0.23, v);
  };
  const plant = (g, x, z) => {
    cyl(g, 'crep', 0.2, 0.4, T(x, 0.2, z), 0.25, 16);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      ball(g, 'leaf', x + Math.cos(a) * 0.2, 0.7 + (i % 3) * 0.2, z + Math.sin(a) * 0.2, 0.16, 0.24, 0.16);
    }
  };
  const MAGP = [
    [-3.7, -2.5],
    [0.5, -2.5],
    [-3.7, 2.1],
    [0.5, 2.1],
  ];
  const ROOM = {
    bur(g) {
      shell(g, 'parq');
      const P = [];
      for (let i = 0; i < 6; i++) {
        const x = -3.8 + (i % 3) * 3.6,
          z = -1.7 + ((i / 3) | 0) * 3.3;
        box(g, 'wood', 1.9, 0.07, 1.0, T(x, 0.92, z, 0.24), 0.015);
        for (const s of [-0.8, 0.8]) box(g, 'dark', 0.07, 0.9, 0.5, T(x + s, 0.45, z), 0.01);
        box(g, 'plan', 1.2, 0.012, 0.75, T(x - 0.1, 0.97, z, 0.24), 0.003);
        for (let k = 0; k < 4; k++)
          box(g, 'white', 0.9 - k * 0.15, 0.014, 0.012, T(x - 0.1, 0.975 + (k - 1.5) * 0.035, z + 0.22 - k * 0.15, 0.24), 0.002);
        bar(g, 'steel', V(x + 0.8, 0.98, z - 0.3), V(x + 0.6, 1.5, z - 0.1), 0.015);
        cyl(g, 'body', 0.12, 0.1, T(x + 0.52, 1.5, z - 0.02, 0.5), 0.06, 14);
        P.push([x, z + 0.85, H]);
      }
      for (let i = 0; i < 4; i++) cyl(g, 'paper', 0.05, 0.9, T(-5.6, 0.6, -2 + i * 0.16, 0.1 * i, 0, 0.1));
      plant(g, 5.3, -3.8);
      return P;
    },
    dep(g) {
      shell(g, 'hfloor', { nowin: 1, b: 'zinc' });
      for (let i = 0; i < 3; i++)
        for (const s of [0, 1]) {
          const x = -4 + i * 3.4,
            z = -3.4 + s * 3;
          for (const a of [-1.3, 1.3]) for (const b of [-0.5, 0.5]) box(g, 'body', 0.08, 3, 0.08, T(x + a, 1.5, z + b), 0.01);
          for (let j = 0; j < 3; j++) {
            box(g, 'body2', 2.7, 0.07, 1.05, T(x, 0.35 + j * 0.95, z), 0.01);
            for (let q = 0; q < 3; q++) box(g, (q + j + i) % 3 ? 'card' : 'wood', 0.7, 0.55, 0.8, T(x - 0.85 + q * 0.85, 0.68 + j * 0.95, z), 0.02);
          }
        }
      box(g, 'body2', 1.2, 0.5, 0.8, T(3.6, 0.5, 2.4), 0.08);
      box(g, 'dark', 0.1, 1.9, 0.7, T(4.25, 1, 2.4), 0.02);
      for (const s of [-0.25, 0.25]) box(g, 'steel', 1, 0.05, 0.12, T(4.8, 0.12, 2.4 + s), 0.01);
      return [
        [-1, 1.6, 0],
        [2.2, 1.4, 0.8],
      ];
    },
    des(g) {
      shell(g, 'parq', { b: 'white' });
      const P = [];
      cyl(g, 'dark', 2.55, 0.12, T(0.6, 0.06, 0.5), 2.6, 56);
      cyl(g, 'white', 2.45, 0.05, T(0.6, 0.145, 0.5), 2.45, 56);
      tor(g, 'steel', 2.47, 0.03, T(0.6, 0.15, 0.5, H));
      for (const [x, z, a] of [
        [-4.7, -2.6, 0.5],
        [-4.7, 1.0, 0.2],
        [4.7, -2.7, -2.6],
        [4.6, 2.9, -2.9],
      ]) {
        const m = T(x, 0, z, 0, a),
          q = (r, w, h, d, X, Y, Z, rx = 0) => box(g, r, w, h, d, m.clone().multiply(T(X, Y, Z, rx)), 0.012);
        q('wood', 1.5, 0.05, 1.0, 0, 1.08, 0, 0.55);
        q('paper' in mats ? 'paper' : 'white', 1.2, 0.012, 0.8, 0, 1.115, 0.02, 0.55);
        for (let k = 0; k < 5; k++) q('red', 0.5 - k * 0.07, 0.006, 0.014, -0.1 + k * 0.05, 1.125 + (2 - k) * 0.06, 0.02 - (2 - k) * 0.1, 0.55);
        for (const e of [-0.6, 0.6]) {
          q('dark', 0.05, 1.05, 0.05, e, 0.52, 0);
          q('dark', 0.05, 0.05, 0.7, e, 0.03, 0);
        }
        const L = new THREE.Vector3(0.7, 1.2, -0.3).applyMatrix4(m),
          N = new THREE.Vector3(0.45, 1.75, 0).applyMatrix4(m);
        bar(g, 'steel', L, N, 0.014);
        cyl(g, 'body', 0.11, 0.09, T(N.x, N.y, N.z, 0.5), 0.05, 14);
        const p = new THREE.Vector3(0, 0, 0.82).applyMatrix4(m);
        P.push([p.x, p.z, -a + H]);
      }
      /* des croquis au mur, des blocs d'argile, les gabarits */ for (let i = 0; i < 9; i++) {
        const x = -4.6 + i * 1.15,
          y = 1.75 + (i % 3) * 0.32;
        box(g, 'white', 0.74, 0.52, 0.015, T(x, y, -D / 2 - 0.15, 0, 0, ((i % 4) - 1.5) * 0.03), 0.002);
        for (let k = 0; k < 3; k++)
          box(
            g,
            ['red', 'dark', 'plan'][(i + k) % 3],
            0.5 - k * 0.1,
            0.014,
            0.006,
            T(x - 0.02 + k * 0.03, y - 0.1 + k * 0.1, -D / 2 - 0.138, 0, 0, 0.12 - k * 0.1),
            0.001,
          );
      }
      box(g, 'steel', 1.7, 0.04, 0.6, T(4.7, 0.9, 0.2), 0.01);
      for (const e of [-0.75, 0.75]) box(g, 'dark', 0.05, 0.9, 0.5, T(4.7 + e, 0.45, 0.2), 0.01);
      for (let i = 0; i < 7; i++)
        box(g, 'argile', 0.34, 0.16, 0.26, T(4.2 + (i % 4) * 0.33, 1.0 + ((i / 4) | 0) * 0.17, 0.2 + (i % 2) * 0.06, 0, i * 0.3), 0.03);
      for (let i = 0; i < 4; i++) tor(g, 'wood', 0.3 + i * 0.05, 0.012, T(-5.75, 1.5, 2.4 + i * 0.3, 0, H), Math.PI);
      plant(g, -5.2, 3.6);
      return P;
    },
    cit(g) {
      shell(g, 'carr', { b: 'tapis' });
      const P = [];
      for (let i = 0; i < 3; i++) {
        const x = -3.6 + i * 3.6;
        box(g, 'wood', 2.2, 0.07, 0.85, T(x, 0.76, 0.6), 0.02);
        for (const s of [-0.95, 0.95]) box(g, 'wood', 0.08, 0.74, 0.7, T(x + s, 0.37, 0.6), 0.01);
        for (const s of [-0.55, 0.55]) {
          chair(g, x + s, 1.4, H, 'wood');
          chair(g, x + s, -0.2, -H, 'wood');
        }
        for (let k = 0; k < 3; k++) {
          cyl(g, 'white', 0.13, 0.02, T(x - 0.6 + k * 0.6, 0.81, 0.6));
          cyl(g, 'red', 0.04, 0.1, T(x - 0.4 + k * 0.6, 0.85, 0.75));
        }
        P.push([x - 0.55, 1.55, H], [x + 0.55, -0.35, -H]);
      }
      box(g, 'white', 4.6, 0.95, 0.75, T(-2.6, 0.48, -3.9), 0.03);
      box(g, 'steel', 4.6, 0.05, 0.8, T(-2.6, 0.98, -3.9), 0.01);
      for (let i = 0; i < 3; i++) cyl(g, 'copper', 0.2, 0.25, T(-4 + i * 1.1, 1.12, -3.9));
      box(g, 'red', 1, 2, 0.8, T(4.6, 1, -3.9), 0.05);
      return P;
    },
    cen(g, o) {
      shell(g, 'hfloor', { nowin: 1, b: 'brq' });
      const P = [],
        n = o.four ?? 4;
      for (let i = 0; i < 5; i++) {
        const x = -4.6 + i * 2.2,
          on = n > i * 2,
          full = n > i * 2 + 1;
        box(g, 'brq', 1.8, 2.3, 1.8, T(x, 1.15, -3.2), 0.03);
        box(g, 'dark', 1.0, 0.7, 0.1, T(x, 0.8, -2.28), 0.03);
        if (on) box(g, 'hot', 0.8, full ? 0.5 : 0.24, 0.06, T(x, full ? 0.8 : 0.67, -2.23), 0.02);
        cyl(g, 'dark', 0.3, 1.5, T(x, 3, -3.4));
        tor(g, 'copper', 0.2, 0.03, T(x + 0.6, 1.8, -2.27));
        if (on) P.push([x, -1.3, H]);
      }
      cyl(g, 'body', 1, 3.2, T(-2, 1.1, 2, 0, 0, H), 1, 28);
      for (const x of [-3.7, -0.3]) tor(g, 'body2', 1.02, 0.08, T(x + 0.05, 1.1, 2, 0, H));
      cyl(g, 'copper', 0.75, 1.6, T(0.7, 1.1, 2, 0, 0, H), 0.75, 24);
      box(g, 'dark', 5, 0.3, 1.6, T(-1, 0.15, 2), 0.03);
      for (let i = 0; i < 7; i++) ball(g, 'orec', 4.4 + (i % 3) * 0.4, 0.2 + (i % 2) * 0.2, 1.4 + (i >> 1) * 0.5, 0.5, 0.4, 0.5);
      pipe(g, 'metal', [V(-5.4, 3.2, -3), V(0, 3.3, -3), V(5.4, 3.2, -3)], 0.14);
      return P.slice(0, 5);
    },
    mag(g) {
      shell(g, 'carr', { b: 'mur2' });
      MAGP.forEach(([x, z]) => {
        box(g, 'wood', 3.5, 0.14, 2, T(x, 0.07, z), 0.03);
        box(g, 'white', 3.56, 0.03, 2.06, T(x, 0.135, z), 0.006);
        box(g, 'dark', 0.5, 0.02, 0.34, T(x + 1.45, 0.16, z + 1.15, 0.3), 0.004);
      });
      box(g, 'wood', 1, 1, 2.6, T(4.6, 0.5, -2.6), 0.04);
      box(g, 'dark', 1.1, 0.06, 2.7, T(4.6, 1.03, -2.6), 0.02);
      box(g, 'body', 0.5, 0.38, 0.5, T(4.6, 1.25, -3.2), 0.05);
      box(g, 'steel', 0.4, 0.12, 0.12, T(4.42, 1.4, -3.2), 0.02);
      for (let i = 0; i < 4; i++)
        box(g, ['red', 'white', 'body', 'body2'][i], 0.9, 1.2, 0.04, T(-4.6 + i * 1.25 + (i > 1 ? 1.1 : 0), 2.5, -D / 2 - 0.1), 0.01);
      chair(g, 1.9, 3.6, H);
      chair(g, 2.7, 3.6, H);
      plant(g, 5.4, 0.2);
      plant(g, -5.4, 0.1);
      box(g, 'tapis', 1.8, 0.015, 1.2, T(4.4, 0.008, 3.7), 0.004);
      return [];
    },
    con(g) {
      shell(g, 'carr', { b: 'red' });
      for (const x of [-3, 2.6]) {
        cyl(g, 'dark', 2.35, 0.16, T(x, 0.08, 0.4), 2.35, 48);
        cyl(g, 'white', 2.25, 0.03, T(x, 0.17, 0.4), 2.25, 48);
        tor(g, 'gold', 2.36, 0.025, T(x, 0.13, 0.4, H));
      }
      box(g, 'wood', 2, 0.95, 0.7, T(-4.6, 0.48, -3.4), 0.04);
      box(g, 'paper', 0.4, 0.02, 0.3, T(-4.6, 0.98, -3.4, 0, 0.2), 0.003);
      for (let i = 0; i < 3; i++) box(g, ['red', 'body', 'body2'][i], 1.1, 1.4, 0.04, T(1.2 + i * 1.6, 2.2, -D / 2 - 0.1), 0.01);
      plant(g, 5.4, -3.8);
      return [
        [-4.6, -2.6, H],
        [0, -1.6, -1],
        [0, 2.6, 1.2],
        [4.9, 2.6, 2.4],
        [-5.2, 1.6, 0],
        [4.9, -1.8, 3.4],
      ];
    },
    cir(g) {
      shell(g, 'hfloor', { b: 'body' });
      box(g, 'dark', 3.4, 0.3, 1.6, T(-1.5, 0.15, 0.6), 0.03);
      for (const x of [-2.4, -0.6]) for (const s of [-0.3, 0.3]) cyl(g, 'steel', 0.2, 1.2, T(x + s, 0.3, 0.6, H), 0.2, 18);
      box(g, 'body', 1.4, 1.5, 0.7, T(2.4, 0.75, 0.4), 0.05);
      for (let i = 0; i < 4; i++) cyl(g, 'white', 0.15, 0.03, T(1.95 + (i % 2) * 0.5, 1.15 - (i >> 1) * 0.42, 0.76, H));
      box(g, 'dark', 3.2, 1.8, 0.08, T(0, 2.2, -D / 2 - 0.1), 0.02);
      for (let i = 0; i < 12; i++)
        box(g, 'body2', 0.05, 0.05, 0.02, T(-1.4 + i * 0.25, 1.7 + Math.sin(i * 0.7) * 0.3 + i * 0.05, -D / 2 - 0.05), 0.01);
      for (let i = 0; i < 5; i++) tor(g, 'tyre', 0.33, 0.12, T(4.8, 0.15 + i * 0.24, -3, H));
      box(g, 'red', 1.1, 1, 0.5, T(-4.9, 0.5, -3.6), 0.04);
      return [
        [2.4, 1.6, H],
        [-3.8, 1.8, 0.6],
      ];
    },
    mus(g) {
      shell(g, 'parq', { b: 'tapis' });
      for (let i = 0; i < 8; i++) {
        const [x, z] = SPOT(i);
        box(g, 'white', 1.42, 0.16, 2.7, T(x, 0.08, z), 0.03);
        box(g, 'gold', 1.46, 0.03, 2.74, T(x, 0.15, z), 0.006);
      }
      box(g, 'tapis', 11, 0.015, 1.2, T(0, 0.008, 0.25), 0.002);
      for (const x of [-5.4, 5.4]) plant(g, x, -4);
      return [];
    },
    /* la maquette d'argile à l'échelle un, ses gabarits, le mur de croquis et le ventilateur */
    cre(g) {
      shell(g, 'carr', { b: 'dark' });
      cyl(g, 'dark', 2.9, 0.14, T(-0.6, 0.07, 0.5), 2.9, 56);
      cyl(g, 'white', 2.8, 0.03, T(-0.6, 0.145, 0.5), 2.8, 56);
      if (typeof Crea != 'undefined') {
        const q = Crea.maille('crea', { ...Crea.BASEA, ...Crea.SILA[4][1], toit: 0 }, 0.8, { vif: 1 });
        for (const [k, m] of Crea.surfaces(q))
          put(
            g,
            { p: 'card', P: 'card', v: 'card', f: 'card', c: 'steel', V: 'white', R: 'white', i: 'card' }[k] || 'dark',
            m,
            T(-0.6, 0.17, 0.5, 0, 0.5),
          );
        for (const x of [-1.375, 1.375])
          for (const z of [-0.86, 0.86]) {
            const m = T(-0.6, 0.17, 0.5, 0, 0.5).multiply(T(x, 0.35, z, H));
            cyl(g, 'dark', 0.35, 0.24, m, 0.35, 30);
            cyl(g, 'card', 0.25, 0.25, m, 0.25, 30);
          }
      }
      for (let i = 0; i < 4; i++) {
        box(g, 'wood', 0.9, 1.25, 0.05, T(-4.4 + i * 1.15, 2.2, -D / 2 - 0.1), 0.01);
        box(g, 'paper', 0.78, 0.5, 0.06, T(-4.4 + i * 1.15, 2.45, -D / 2 - 0.09), 0.004);
        box(g, 'paper', 0.5, 0.36, 0.06, T(-4.5 + i * 1.15, 1.92, -D / 2 - 0.09, 0, 0, 0.06), 0.004);
      }
      cyl(g, 'steel', 1.15, 0.5, T(3.6, 1.7, -3.9, H), 1.15, 40);
      cyl(g, 'dark', 1.05, 0.52, T(3.6, 1.7, -3.89, H), 1.05, 40);
      for (let i = 0; i < 7; i++)
        box(g, 'steel', 0.16, 0.95, 0.04, T(3.6 + Math.sin(i * 0.8976) * 0.52, 1.7 + Math.cos(i * 0.8976) * 0.52, -3.6, 0, 0.5, -i * 0.8976), 0.01);
      box(g, 'wood', 2.2, 0.08, 0.9, T(4.2, 0.9, 2.6), 0.03);
      for (const x of [3.3, 5.1]) box(g, 'dark', 0.08, 0.88, 0.8, T(x, 0.44, 2.6), 0.01);
      for (let i = 0; i < 5; i++)
        box(
          g,
          ['orec', 'steel', 'wood', 'white', 'red'][i],
          0.28,
          0.06 + (i % 3) * 0.03,
          0.2,
          T(3.5 + i * 0.36, 0.98, 2.5 + (i % 2) * 0.24, 0, i * 0.5),
          0.01,
        );
      return [
        [-3.2, 1.4, 0.6],
        [1.9, -0.8, -2.2],
        [4.2, 1.7, H],
        [-2.2, 3.4, 2.6],
      ];
    },
    sie(g) {
      shell(g, 'parq');
      box(g, 'wood', 5.2, 0.1, 1.9, T(0, 0.78, 0.2), 0.05);
      for (const x of [-1.9, 1.9]) box(g, 'dark', 0.5, 0.74, 1, T(x, 0.37, 0.2), 0.03);
      const P = [];
      for (let i = 0; i < 4; i++) {
        const x = -1.9 + i * 1.27;
        chair(g, x, 1.6, H);
        chair(g, x, -1.2, -H);
        P.push([x, i % 2 ? 1.75 : -1.35, i % 2 ? H : -H]);
        box(g, 'paper', 0.28, 0.012, 0.36, T(x, 0.84, 0.7), 0.002);
      }
      box(g, 'tapis', 7, 0.015, 4.6, T(0, 0.008, 0.2), 0.002);
      box(g, 'dark', 2.6, 1.6, 0.06, T(3.9, 2.1, -D / 2 - 0.1), 0.02);
      for (let i = 0; i < 5; i++)
        box(g, ['red', 'body', 'body2'][i % 3], 0.28, 0.3 + i * 0.18, 0.03, T(3 + i * 0.45, 1.5 + (0.3 + i * 0.18) / 2, -D / 2 - 0.05), 0.01);
      plant(g, -5.3, -3.8);
      plant(g, 5.3, 3.6);
      return P;
    },
  };
  /* places d'exposition du musée : deux rangées de part et d'autre du tapis */
  const SPOT = (i) => [-4.2 + (i % 4) * 2.8, i < 4 ? -2.35 : 2.75];
  const NOWIN = ['cen', 'dep'];
  function scene(k, o) {
    const S = new THREE.Scene(),
      st = grp(S);
    World.setOwn(3);
    const pts = ROOM[k](st, o);
    World.setOwn(0);
    bake(S);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-H), std({ roughness: 1, color: 0x2a2622 }));
    g.position.y = -0.31;
    S.add(g);
    const sun = World.light(S, 9, 2048);
    sun.position.set(5, 11, 7);
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    if (!NOWIN.includes(k))
      S.add(
        World.shafts(
          [0, 1, 2].map((i) => [1, -3.6 + i * 3.6, 2.2, -D / 2 - 0.08, 2.0, 1.3, 2, 1]),
          0.75,
        ),
      );
    const hemi = new THREE.HemisphereLight(0xf2efe6, 0x8a7a66, 1.25);
    S.add(hemi);
    S.background = new THREE.Color(0x26221d);
    if (k == 'bur') {
      const c = document.createElement('canvas');
      c.width = 1400;
      c.height = 750;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 6;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.46), std({ map: t, roughness: 0.92 }));
      m.position.set(1.9, 2.02, -D / 2 - 0.03);
      S.add(m);
      const b = new THREE.Mesh(new THREE.BoxGeometry(4.76, 2.62, 0.06), World.mats.wood);
      b.position.set(1.9, 2.02, -D / 2 - 0.07);
      S.add(b);
      S.tab = { c, t };
    }
    return {
      k,
      tab: S.tab,
      scene: S,
      sun,
      pts,
      folk: World.folk(S, 24, !['cen', 'dep', 'cir', 'cit'].includes(k)),
      look(n) {
        World.shine(0.85 * (1 - n));
        const q = 1 - n * 0.45;
        sun.intensity = 2.7 * q;
        hemi.intensity = 1.25 * q;
        sun.color.set(n > 0.5 ? 0xffc890 : 0xfff2e0);
        for (const m in mats) mats[m].envMapIntensity = 0.55 * q;
        mats.win.emissiveIntensity = n * 1.6;
        return 1.12;
      },
    };
  }
  /* ton bureau : un tableau noir, un liège, une carte, une vitrine… Rien dans un menu, tout sur un meuble */
  function buro() {
    const S = new THREE.Scene(),
      O = {},
      g = (k) => (O[k] = grp(S)),
      PI = Math.PI,
      toile = (w, h, pw, M) => {
        const c = document.createElement('canvas');
        c.width = pw;
        c.height = Math.round((pw * h) / w);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 6;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: t, roughness: 0.92 }));
        m.applyMatrix4(M);
        m.receiveShadow = true;
        return { c, t, m };
      };
    const st = grp(S);
    box(st, 'parq', 10.9, 0.3, 8.5, T(0, -0.15, 0), 0.03);
    box(st, 'wall', 11.1, 4, 0.25, T(0, 2, -4.3), 0.03);
    box(st, 'wall', 0.25, 4, 8.5, T(-5.5, 2, 0), 0.03);
    box(st, 'wood', 10.8, 0.2, 0.06, T(0, 0.1, -4.14), 0.01);
    box(st, 'wood', 0.06, 0.2, 8.4, T(-5.34, 0.1, 0), 0.01);
    box(st, 'tapis', 4.4, 0.016, 3, T(-0.6, 0.008, 0.9), 0.004);
    box(st, 'gold', 4.44, 0.01, 3.04, T(-0.6, 0.005, 0.9), 0.003);
    for (const x of [3.05, 3.9, 4.75]) box(st, 'wood', 0.1, 1.6, 0.12, T(x, 2.45, -4.13), 0.01);
    for (const y of [1.66, 2.45, 3.24]) box(st, 'wood', 1.8, 0.1, 0.12, T(3.9, y, -4.13), 0.01);
    for (const x of [3.47, 4.33]) for (const y of [2.05, 2.85]) box(st, 'glass', 0.76, 0.7, 0.05, T(x, y, -4.15), 0.01);
    plant(st, 2.55, -3.6);
    plant(st, -4.85, 1.0);
    box(st, 'wood', 3.2, 0.07, 0.34, T(-2.5, 3.42, -4.0), 0.01);
    for (const x of [-3.8, -1.2]) box(st, 'dark', 0.06, 0.22, 0.26, T(x, 3.3, -4.02), 0.01);
    {
      const q = g('tab');
      box(q, 'wood', 3.2, 2, 0.08, T(-2.5, 2.1, -4.12), 0.02);
      box(q, 'wood', 3.1, 0.06, 0.16, T(-2.5, 1.1, -4.02), 0.01);
      for (let i = 0; i < 4; i++) cyl(q, i % 3 ? 'white' : 'body2', 0.022, 0.16, T(-3.6 + i * 0.24, 1.15, -4.0, 0, 0, H));
      box(q, 'dark', 0.28, 0.09, 0.11, T(-1.35, 1.17, -4.0), 0.02);
    }
    {
      const q = g('lie');
      box(q, 'wood', 2.5, 1.9, 0.08, T(1.05, 2.15, -4.12), 0.02);
    }
    {
      const q = g('map');
      box(q, 'wood', 0.08, 2.1, 3.1, T(-5.32, 2.1, -0.7), 0.02);
    }
    {
      const q = g('reg');
      box(q, 'zinc', 0.26, 1.25, 0.95, T(-5.22, 1.95, -3.15), 0.03);
      box(q, 'dark', 0.02, 1.1, 0.8, T(-5.08, 1.95, -3.15), 0.005);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          box(q, 'body', 0.06, 0.2, 0.16, T(-5.05, 2.25 - i * 0.3, -3.35 + j * 0.38), 0.02);
          box(q, i == 1 && j ? 'red' : 'white', 0.07, 0.07, 0.05, T(-5.0, 2.29 - i * 0.3 - (j ? 0.06 : 0), -3.35 + j * 0.38), 0.01);
        }
      pipe(q, 'metal', [V(-5.25, 2.58, -3.15), V(-5.25, 3.3, -3.15), V(-5.25, 3.9, -3.15)], 0.035);
    }
    {
      const q = g('dos');
      box(q, 'wood', 3, 0.09, 1.4, T(-0.6, 0.93, 0.9), 0.02);
      for (const x of [-1.75, 0.55]) {
        box(q, 'wood', 0.62, 0.86, 1.2, T(x, 0.45, 0.9), 0.02);
        for (let i = 0; i < 3; i++) {
          box(q, 'dark', 0.54, 0.02, 0.02, T(x, 0.27 + i * 0.27, 1.51), 0.003);
          cyl(q, 'gold', 0.025, 0.03, T(x, 0.35 + i * 0.25, 1.52, H));
        }
      }
      box(q, 'body', 0.62, 0.2, 0.5, T(-0.55, 1.08, 0.75, -0.12), 0.05);
      box(q, 'dark', 0.5, 0.05, 0.24, T(-0.55, 1.16, 0.92, 0.3), 0.01);
      box(q, 'paper', 0.36, 0.34, 0.01, T(-0.55, 1.33, 0.6, -0.2), 0.002);
      cyl(q, 'dark', 0.045, 0.7, T(-0.55, 1.2, 0.62, 0, 0, H));
      cyl(q, 'dark', 0.13, 0.04, T(0.65, 1.0, 0.5));
      bar(q, 'gold', V(0.65, 1, 0.5), V(0.65, 1.5, 0.45), 0.018);
      cyl(q, 'body', 0.09, 0.2, T(0.65, 1.52, 0.56, 0.5), 0.17, 18);
      chair(q, -0.6, -0.35, -H);
      box(q, 'paper', 0.34, 0.012, 0.44, T(0.1, 0.985, 1.15, 0, 0.2), 0.002);
      cyl(q, 'red', 0.05, 0.11, T(0.35, 1.03, 1.2), 0.045, 12);
    }
    {
      const q = g('jou');
      const M = (x, y, z) => T(3.5, 0, 1.35, 0, -0.5).multiply(T(x, y, z));
      box(q, 'leather', 1.15, 0.34, 1.05, M(0, 0.36, 0), 0.1);
      box(q, 'leather', 1.15, 0.85, 0.26, M(0, 0.75, -0.5), 0.1);
      for (const s of [-0.6, 0.6]) box(q, 'leather', 0.24, 0.56, 1.1, M(s, 0.5, 0), 0.09);
      for (const x of [-0.45, 0.45]) for (const z of [-0.4, 0.4]) cyl(q, 'wood', 0.035, 0.2, M(x, 0.1, z));
      box(q, 'wood', 1.15, 0.06, 0.8, T(1.95, 0.52, 2.35), 0.02);
      for (const x of [-0.48, 0.48]) for (const z of [-0.3, 0.3]) box(q, 'wood', 0.06, 0.5, 0.06, T(1.95 + x, 0.25, 2.35 + z), 0.01);
      box(q, 'wood', 0.5, 0.32, 0.24, T(2.2, 0.71, 2.1, 0, -0.3), 0.05);
      cyl(q, 'gold', 0.07, 0.02, T(2.3, 0.72, 2.24, H, 0, -0.3));
      box(q, 'dark', 0.2, 0.18, 0.02, T(2.1, 0.72, 2.21, 0, -0.3), 0.005);
    }
    {
      const q = g('tel');
      cyl(q, 'wood', 0.42, 0.05, T(4.1, 0.82, -3.1), 0.42, 28);
      cyl(q, 'wood', 0.05, 0.8, T(4.1, 0.4, -3.1));
      cyl(q, 'wood', 0.26, 0.05, T(4.1, 0.03, -3.1), 0.2, 20);
    }
    {
      const q = g('col'),
        z0 = 2.6;
      box(q, 'wood', 0.06, 2.35, 2.5, T(-5.3, 1.25, z0), 0.01);
      for (const s of [-1.25, 1.25]) box(q, 'wood', 0.66, 2.4, 0.07, T(-5.02, 1.2, z0 + s), 0.015);
      for (let i = 0; i < 5; i++) box(q, 'wood', 0.64, 0.05, 2.46, T(-5.02, 0.14 + i * 0.54, z0), 0.01);
      box(q, 'wood', 0.74, 0.1, 2.66, T(-5.02, 2.44, z0), 0.02);
      for (let i = 0; i < 5; i++) box(q, 'gold', 0.015, 0.05, 2.44, T(-4.69, 0.14 + i * 0.54, z0), 0.003);
      for (let i = 0; i < 16; i++) box(q, 'paper', 0.01, 0.045, 0.22, T(-4.675, 0.14 + (3 - (i >> 2)) * 0.54, z0 - 0.9 + (i % 4) * 0.6), 0.002);
    }
    bake(S);
    const tl = grp(S, T(4.1, 0.85, -3.1));
    {
      box(tl, 'dark', 0.34, 0.14, 0.3, T(0, 0.08, 0), 0.06);
      cyl(tl, 'white', 0.1, 0.02, T(0, 0.15, 0.05, 0.45), 0.1, 20);
      cyl(tl, 'dark', 0.05, 0.025, T(0, 0.16, 0.05, 0.45), 0.05, 14);
      bar(tl, 'dark', V(-0.2, 0.25, -0.04), V(0.2, 0.25, -0.04), 0.03);
      for (const s of [-0.2, 0.2]) cyl(tl, 'dark', 0.055, 0.08, T(s, 0.21, -0.04), 0.045, 14);
      bake(tl);
    }
    O.tel2 = tl;
    const X = {
      tab: toile(2.96, 1.76, 1024, T(-2.5, 2.14, -4.07)),
      lie: toile(2.32, 1.72, 896, T(1.05, 2.15, -4.07)),
      map: toile(2.92, 1.92, 1024, T(-5.27, 2.1, -0.7, 0, H, 0)),
      une: toile(0.42, 0.56, 320, T(1.72, 0.565, 2.42, -H, 0, 0.25)),
    };
    for (const [k, p] of [
      ['tab', 'tab'],
      ['lie', 'lie'],
      ['map', 'map'],
      ['une', 'jou'],
    ])
      O[p].add(X[k].m);
    const pile = grp(S),
      cups = grp(S),
      mini = new THREE.Group();
    S.add(mini);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-H), std({ roughness: 1, color: 0x2a2622 }));
    f.position.y = -0.31;
    f.receiveShadow = true;
    S.add(f);
    const sun = World.light(S, 8.5, 2048);
    sun.position.set(5, 10, 8);
    sun.shadow.autoUpdate = false;
    const hemi = new THREE.HemisphereLight(0xf2efe6, 0x8a7a66, 1.2),
      lp = new THREE.PointLight(0xffc27a, 0, 7, 1.6);
    lp.position.set(-0.1, 1.75, 1);
    S.add(hemi, lp);
    {
      const q = World.shafts([[1, -3.9, 2.45, -4.1, 1.7, 1.5, 2, 2]], 0.7);
      q.scale.x = -1;
      S.add(q);
    }
    S.background = new THREE.Color(0x26221d);
    const vide = (G) => {
      while (G.children.length) World.trash(G.children[0]);
    };
    return {
      scene: S,
      sun,
      O,
      X,
      mini,
      pose(i, m) {
        const k = 0.47 / Math.max(0.6, m.L9 || 3);
        m.scale.multiplyScalar(k);
        m.position.set(-4.98, 0.17 + (3 - (i >> 2)) * 0.54, 2.6 - 0.9 + (i % 4) * 0.6);
        m.rotation.y = -H + 0.5;
        mini.add(m);
        sun.shadow.needsUpdate = true;
      },
      piles(n, j) {
        vide(pile);
        for (let i = 0; i < Math.min(26, n); i++)
          box(
            pile,
            ['card', 'body', 'red', 'body2', 'white'][(i * 7) % 5],
            0.5,
            0.035,
            0.36,
            T(
              -1.62 + (i > 12 ? 0.62 : 0) + Math.sin(i * 3.1) * 0.02,
              1.0 + (i % 13) * 0.037,
              0.62 + (i > 12 ? 0.55 : 0),
              0,
              Math.sin(i * 5.3) * 0.14,
            ),
            0.004,
          );
        for (let i = 0; i < Math.min(9, j); i++)
          box(pile, 'paper', 0.44, 0.018, 0.58, T(1.72 + Math.sin(i * 2) * 0.012, 0.45 + 0.1 + i * 0.001, 2.42, 0, 0.25), 0.002);
        bake(pile);
        sun.shadow.needsUpdate = true;
      },
      coupes(n) {
        vide(cups);
        for (let i = 0; i < Math.min(9, n); i++) {
          const q = T(-3.85 + i * 0.34, 3.46, -4.0);
          box(cups, 'dark', 0.16, 0.08, 0.16, q.clone().multiply(T(0, 0.04, 0)), 0.01);
          cyl(cups, 'gold', 0.022, 0.12, q.clone().multiply(T(0, 0.14, 0)));
          cyl(cups, 'gold', 0.05, 0.17, q.clone().multiply(T(0, 0.28, 0)), 0.1);
        }
        bake(cups);
      },
      voir(k, on) {
        if (O[k].visible != on) {
          O[k].visible = on;
          sun.shadow.needsUpdate = true;
        }
      },
      sonne(t, on) {
        tl.rotation.z = on && t % 2.4 < 0.9 ? Math.sin(t * 60) * 0.07 : 0;
        tl.position.y = 0.85 + (on && t % 2.4 < 0.9 ? Math.abs(Math.sin(t * 47)) * 0.02 : 0);
      },
      look(n) {
        World.shine(0.8 * (1 - n));
        const q = 1 - n * 0.62;
        sun.intensity = 2.7 * q;
        hemi.intensity = 1.2 * q;
        lp.intensity = 2 + n * 9;
        sun.color.set(n > 0.5 ? 0x9fb4e0 : 0xfff0dc);
        return 1.12;
      },
    };
  }
  return { buro, MAGP, scene, SPOT, W, D };
})();
