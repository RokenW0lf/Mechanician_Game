/* Hall d'usine : bâtiment, machines animées, objets transportés. */
const Hall = (() => {
  const COUL = [0x2f86d6, 0xe2562c, 0x8a55c8, 0x35a35a];
  const put2 = World.put;
  for (const [k, c] of [...COUL.map((c, i) => ['li' + i, c]), ['orefe', 0x8a4a2f], ['orec', 0x1d1d1f], ['oreb', 0xa8603a], ['aisle', 0x6f8a80]])
    World.mats[k] = World.std({ color: c, roughness: 0.95 });
  const { V, T, grp, box, cyl, bar, tor, ball, pipe, bake, mats, std } = World,
    H = Math.PI / 2,
    CS = 1.6;
  const EV = { bloc: 1, vil: 1, moteur: 1 },
    ITEMS = [
      'fer',
      'char',
      'bau',
      'latex',
      'fibre',
      'pan',
      'alu',
      'acier',
      'caou',
      'bloc',
      'vil',
      'chas',
      'pneu',
      'moteur',
      'cu',
      'cel',
      'plaq',
      'sta',
      'bat',
      'pil',
      'blocE',
      'vilE',
      'moteurE',
      'veh',
    ];
  function scene(w, h) {
    const S = new THREE.Scene(),
      W = w * CS,
      D = h * CS,
      st = grp(S),
      tall = 6.5;
    box(st, 'hfloor', W + 1, 0.3, D + 1, T(0, -0.15, 0), 0.05);
    box(st, 'wall', W + 1.4, tall, 0.3, T(-0.1, tall / 2 - 0.3, -D / 2 - 0.65), 0.04);
    box(st, 'wall', 0.3, tall, D + 1, T(-W / 2 - 0.65, tall / 2 - 0.3, 0), 0.04);
    for (let i = 0; i <= 5; i++) {
      const x = -W / 2 + (i * W) / 5;
      box(st, 'dark', 0.28, tall, 0.22, T(x, tall / 2 - 0.1, -D / 2 - 0.42), 0.03);
      if (i < 5)
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 2; k++)
            box(st, 'glass', W / 5 / 4 - 0.16, 0.95, 0.06, T(x + (((j + 0.5) * W) / 20) * 0.93 + 0.2, 3.7 + k * 1.05, -D / 2 - 0.48), 0.01);
    }
    for (let i = 0; i <= 4; i++) {
      const z = -D / 2 + (i * D) / 4;
      box(st, 'dark', 0.22, tall, 0.28, T(-W / 2 - 0.42, tall / 2 - 0.1, z), 0.03);
      if (i < 4)
        for (let j = 0; j < 3; j++)
          box(st, 'glass', 0.06, 1.4, D / 4 / 3 - 0.2, T(-W / 2 - 0.48, 4.1, z + (((j + 0.5) * D) / 12) * 0.92 + 0.25), 0.01);
    }
    pipe(st, 'copper', [V(-W / 2 - 0.3, 2.6, -D / 2), V(-W / 2 - 0.3, 2.6, 0), V(-W / 2 - 0.3, 2.6, D / 2)], 0.07);
    pipe(st, 'metal', [V(-W / 2, 2.9, -D / 2 - 0.3), V(0, 2.9, -D / 2 - 0.3), V(W / 2, 2.9, -D / 2 - 0.3)], 0.1);
    box(st, 'body2', W + 1, 0.16, 0.06, T(0, 1.05, -D / 2 - 0.47), 0.01);
    for (const z of [-1, 1]) box(st, 'body2', 0.22, 3.4, 0.22, T(-W / 2 - 0.1, 1.7, D / 2 - 1.8 + z), 0.03);
    box(st, 'body2', 0.22, 0.35, 2.2, T(-W / 2 - 0.1, 3.5, D / 2 - 1.8), 0.04);
    box(st, 'white', 0.04, 0.24, 1.7, T(-W / 2 + 0.03, 3.5, D / 2 - 1.8), 0.008);
    box(st, 'body', 1.6, 1.0, 0.8, T(-W / 2 + 4.6, 0.5, D / 2 + 0.1), 0.05);
    box(st, 'dark', 1.7, 0.08, 0.95, T(-W / 2 + 4.6, 1.05, D / 2 + 0.1, -0.25), 0.02);
    for (let i = 0; i < 4; i++) cyl(st, ['red', 'body2', 'body', 'white'][i], 0.05, 0.05, T(-W / 2 + 4.1 + i * 0.3, 1.12, D / 2 + 0.05, -0.25));
    box(st, 'glass', 1.0, 0.6, 0.05, T(-W / 2 + 4.6, 1.6, D / 2 - 0.3), 0.01);
    bake(S);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-H), std({ roughness: 1, color: 0x2a2622 }));
    g.position.y = -0.31;
    g.receiveShadow = true;
    S.add(g);
    const sun = World.light(S, Math.max(W, D) * 0.62, 2048);
    sun.position.set(9, 20, 14);
    sun.shadow.camera.far = 70;
    const hemi = new THREE.HemisphereLight(0xd8e6ee, 0x6d655a, 1.1);
    S.add(hemi);
    S.background = new THREE.Color();
    S.fog = new THREE.Fog(0, 120, 300);
    {
      const L = [];
      for (let i = 0; i < 5; i++) L.push([1, -W / 2 + (i * W) / 5 + (W / 10) * 0.93 + 0.2, 4.225, -D / 2 - 0.42, (W / 5) * 0.9, 1.95, 4, 2]);
      for (let i = 0; i < 4; i++) L.push([0, -W / 2 - 0.42, 4.1, -D / 2 + (((i + 0.5) * D) / 4) * 0.96 + 0.25, (D / 4) * 0.88, 1.35, 3, 1]);
      S.add(World.shafts(L, 0.5));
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
    const ghost = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xe6a322, transparent: true, opacity: 0.4, depthWrite: false }),
    );
    ghost.visible = false;
    S.add(ghost);
    // objets : un lot instancié par sorte
    const heap = (b, r, n, R) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          q = i ? 0.17 : 0;
        put2(
          b,
          r,
          new THREE.IcosahedronGeometry(R * (0.8 + (i % 3) * 0.2), 0),
          T(Math.cos(a) * q, 0.09 + (i > 4 ? 0.13 : 0), Math.sin(a) * q, i, i * 2),
        );
      }
      box(b, 'dark', 0.62, 0.05, 0.62, T(0, 0.03, 0), 0.01);
    };
    const it = {},
      geo = {
        fer: (b) => heap(b, 'orefe', 8, 0.13),
        char: (b) => heap(b, 'orec', 8, 0.12),
        bau: (b) => heap(b, 'oreb', 8, 0.13),
        latex: (b) => {
          cyl(b, 'white', 0.19, 0.42, T(0, 0.23, 0), 0.19, 16);
          tor(b, 'metal', 0.19, 0.015, T(0, 0.1, 0, H));
          tor(b, 'metal', 0.19, 0.015, T(0, 0.36, 0, H));
        },
        fibre: (b) => {
          cyl(b, 'white', 0.16, 0.62, T(0, 0.18, 0, H), 0.16, 14);
          cyl(b, 'card', 0.06, 0.7, T(0, 0.18, 0, H), 0.06, 10);
        },
        pan: (b) => {
          for (let i = 0; i < 3; i++) box(b, 'veh', 0.7 - i * 0.06, 0.03, 0.5, T(0, 0.06 + i * 0.09, 0, 0.12 * (i - 1)), 0.012);
        },
        alu: (b) => {
          for (const [x, y] of [
            [-0.13, 0.07],
            [0.13, 0.07],
            [0, 0.2],
          ])
            box(b, 'raw', 0.24, 0.12, 0.56, T(x, y, 0), 0.03);
        },
        acier: (b) => {
          for (let i = 0; i < 5; i++)
            cyl(b, 'steel', 0.055, 0.7, T(-0.17 + (i % 3) * 0.14 + (i > 2 ? 0.07 : 0), 0.06 + (i > 2 ? 0.11 : 0), 0, H), 0.055, 10);
        },
        caou: (b) => box(b, 'rubber', 0.5, 0.28, 0.5, T(0, 0.15, 0), 0.06),
        bloc: (b) => {
          box(b, 'raw', 0.46, 0.28, 0.36, T(0, 0.16, 0), 0.05);
          cyl(b, 'raw', 0.13, 0.3, T(0, 0.42, 0), 0.13, 14);
          for (let i = 0; i < 4; i++) box(b, 'raw', 0.36, 0.025, 0.36, T(0, 0.34 + i * 0.065, 0), 0.006);
        },
        cu: (b) => {
          for (const x of [-0.2, 0.2]) {
            cyl(b, 'copper', 0.2, 0.24, T(x, 0.22, 0, 0, 0, H), 0.2, 22);
            for (const o of [-0.14, 0.14]) cyl(b, 'wood', 0.25, 0.03, T(x + o, 0.25, 0, 0, 0, H), 0.25, 22);
          }
        },
        cel: (b) => {
          box(b, 'dark', 0.72, 0.06, 0.56, T(0, 0.04, 0), 0.01);
          for (let i = 0; i < 4; i++)
            for (let j = 0; j < 3; j++) {
              cyl(b, 'bleu', 0.075, 0.3, T(-0.25 + i * 0.167, 0.22, -0.17 + j * 0.17), 0.075, 14);
              cyl(b, 'gold', 0.03, 0.03, T(-0.25 + i * 0.167, 0.385, -0.17 + j * 0.17), 0.03, 10);
            }
        },
        plaq: (b) => {
          for (let i = 0; i < 7; i++)
            box(b, i % 2 ? 'white' : 'dark', 0.56, 0.03, 0.5, T(((i % 3) - 1) * 0.015, 0.04 + i * 0.042, 0, 0, ((i % 3) - 1) * 0.05), 0.004);
        },
        sta: (b) => {
          const S1 = (r, R, h, q) => {
            const s = new THREE.Shape();
            s.absarc(0, 0, R, 0, 7);
            const o = new THREE.Path();
            o.absarc(0, 0, r, 0, 7, true);
            s.holes.push(o);
            put2(b, q, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }), T(0, 0.04, 0, -H));
          };
          S1(0.2, 0.3, 0.26, 'steel');
          for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            ball(b, 'copper', Math.cos(a) * 0.21, 0.17, Math.sin(a) * 0.21, 0.045, 0.18, 0.045);
          }
        },
        bat: (b) => {
          box(b, 'raw', 0.8, 0.22, 0.54, T(0, 0.14, 0), 0.03);
          box(b, 'dark', 0.82, 0.03, 0.56, T(0, 0.25, 0), 0.01);
          for (let i = 0; i < 4; i++) box(b, 'steel', 0.15, 0.02, 0.44, T(-0.28 + i * 0.187, 0.275, 0), 0.006);
          box(b, 'hv', 0.06, 0.08, 0.12, T(0.42, 0.17, 0.12), 0.01);
          box(b, 'hv', 0.06, 0.08, 0.12, T(0.42, 0.17, -0.12), 0.01);
          box(b, 'body2', 0.2, 0.1, 0.01, T(0, 0.15, 0.275), 0.002);
        },
        pil: (b) => {
          box(b, 'white', 0.4, 0.3, 0.46, T(-0.2, 0.19, 0), 0.02);
          for (let i = 0; i < 6; i++) box(b, 'dark', 0.02, 0.26, 0.47, T(-0.34 + i * 0.056, 0.19, 0), 0.002);
          for (const z of [-0.13, 0.13]) {
            cyl(b, 'rec', 0.11, 0.4, T(0.24, 0.15, z, 0, 0, H), 0.11, 18);
            for (const o of [-0.2, 0.2]) ball(b, 'rec', 0.24 + o, 0.15, z, 0.09, 0.11, 0.11);
            cyl(b, 'bleu', 0.113, 0.05, T(0.24, 0.15, z, 0, 0, H), 0.113, 18);
          }
          pipe(b, 'bleu', [V(0.02, 0.34, 0.13), V(-0.02, 0.42, 0), V(-0.2, 0.38, 0)], 0.018);
        },
        blocE: (b) => {
          cyl(b, 'raw', 0.27, 0.4, T(0, 0.29, 0, H), 0.27, 26);
          for (let i = 0; i < 14; i++) {
            const a = (i * Math.PI) / 7;
            box(b, 'raw', 0.05, 0.03, 0.38, T(Math.cos(a) * 0.285, 0.29 + Math.sin(a) * 0.285, 0, 0, 0, a), 0.004);
          }
          cyl(b, 'dark', 0.2, 0.41, T(0, 0.29, 0, H), 0.2, 24);
          box(b, 'raw', 0.4, 0.05, 0.3, T(0, 0.03, 0), 0.01);
        },
        vilE: (b) => {
          cyl(b, 'steel', 0.045, 0.74, T(0, 0.22, 0, H), 0.045, 12);
          cyl(b, 'dark', 0.17, 0.36, T(0, 0.22, 0, H), 0.17, 24);
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5;
            box(b, 'steel', 0.02, 0.05, 0.362, T(Math.cos(a) * 0.165, 0.22 + Math.sin(a) * 0.165, 0, 0, 0, a), 0.003);
          }
          for (const z of [-0.2, 0.2]) cyl(b, 'copper', 0.15, 0.03, T(0, 0.22, z, H), 0.15, 24);
        },
        moteurE: (b) => {
          cyl(b, 'alu', 0.27, 0.42, T(0, 0.3, 0, H), 0.27, 28);
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            box(b, 'alu', 0.05, 0.025, 0.38, T(Math.cos(a) * 0.29, 0.3 + Math.sin(a) * 0.29, 0, 0, 0, a), 0.004);
          }
          cyl(b, 'dark', 0.23, 0.03, T(0, 0.3, 0.225, H), 0.23, 26);
          for (let i = 0; i < 9; i++) {
            const a = (i * Math.PI) / 4.5;
            ball(b, 'copper', Math.cos(a) * 0.17, 0.3 + Math.sin(a) * 0.17, 0.235, 0.035, 0.035, 0.02);
          }
          cyl(b, 'steel', 0.05, 0.14, T(0, 0.3, 0.3, H), 0.05, 14);
          box(b, 'dark', 0.3, 0.12, 0.26, T(0, 0.64, 0), 0.02);
          for (const z of [-0.07, 0, 0.07]) pipe(b, 'hv', [V(0.15, 0.64, z), V(0.27, 0.62, z), V(0.3, 0.45, z)], 0.02);
          box(b, 'dark', 0.4, 0.05, 0.3, T(0, 0.03, 0), 0.01);
        },
        vil: (b) => {
          cyl(b, 'steel', 0.05, 0.62, T(0, 0.2, 0, H), 0.05, 10);
          for (const z of [-0.13, 0.13]) cyl(b, 'steel', 0.17, 0.07, T(0.03, 0.2, z, H), 0.17, 18);
        },
        chas: (b) => {
          for (const z of [-0.2, 0.2]) box(b, 'dark', 0.85, 0.07, 0.06, T(0, 0.1, z), 0.012);
          for (const x of [-0.36, 0, 0.36]) box(b, 'dark', 0.06, 0.07, 0.42, T(x, 0.1, 0), 0.012);
          box(b, 'veh', 0.8, 0.04, 0.42, T(0, 0.17, 0), 0.01);
        },
        pneu: (b) => {
          tor(b, 'tyre', 0.24, 0.09, T(0, 0.1, 0, H));
          tor(b, 'tyre', 0.24, 0.09, T(0, 0.27, 0, H));
        },
        moteur: (b) => {
          box(b, 'alu', 0.5, 0.3, 0.36, T(0, 0.18, 0), 0.05);
          for (let i = 0; i < 5; i++) box(b, 'alu', 0.34, 0.025, 0.34, T(-0.04, 0.38 + i * 0.05, 0), 0.006);
          cyl(b, 'body', 0.15, 0.06, T(-0.04, 0.2, 0.2, H));
          cyl(b, 'copper', 0.05, 0.22, T(0.2, 0.42, 0, 0, 0, H));
          cyl(b, 'red', 0.035, 0.08, T(-0.04, 0.67, 0));
        },
      };
    const M4 = new THREE.Matrix4(),
      hide = new THREE.Matrix4().makeScale(0, 0, 0);
    const TG = {},
      oteVeh = (k) => {
        if (it[k]) {
          S.remove(it[k].g);
          it[k].g.traverse((m) => {
            m.dispose?.();
            m.geometry?.dispose();
          });
          delete it[k];
        }
      },
      setVeh = (ty, s, key = 'veh') => {
        oteVeh(key);
        mk(
          key,
          (() => {
            const g = new THREE.Group(),
              v = World.vehicle(g, ty, s);
            v.rider.removeFromParent();
            const k = Fac.VD[ty]?.[0] ?? 0.52;
            if (v.cen) v.position.x = -v.cen * k;
            v.scale.setScalar(k);
            g.updateMatrixWorld(true);
            return g;
          })(),
        );
      };
    function mk(k, src, cp) {
      let g = src;
      if (!g) {
        g = new THREE.Group();
        const b = grp(g);
        World.setOwn(3);
        k.startsWith('_x') ? raccord(b, k) : geo[k](b);
        World.setOwn(0);
        bake(g);
        g.updateMatrixWorld(true);
      }
      const by = new Map();
      g.traverse((m) => {
        if (m.isMesh) {
          const q = m.geometry.clone().applyMatrix4(m.matrixWorld);
          by.has(m.material) ? by.get(m.material).push(q) : by.set(m.material, [q]);
        }
      });
      const cap = cp || (k.startsWith('veh') ? 40 : 170),
        G = new THREE.Group(),
        L = [];
      for (const [mat, gs] of by) {
        const q = World.merge(gs),
          a = q.attributes.ow;
        a.array.fill(3);
        const m = new THREE.InstancedMesh(q, mat, cap);
        m.count = 0;
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
        G.add(m);
        L.push(m);
      }
      S.add(G);
      it[k] = { g: G, L, n: 0, cap };
    }
    for (const k of ITEMS) if (k != 'veh') mk(k);
    {
      for (const k in PC) {
        const g = new THREE.Group(),
          b = grp(g);
        World.setOwn(3);
        PC[k][1](b);
        World.setOwn(0);
        bake(g);
        g.updateMatrixWorld(true);
        mk(k, g, PC[k][0]);
      }
      for (const [n, f] of [
        ['_pil', (b) => box(b, 'body2', 0.14, 6.6, 0.14, T(0, 3.3, 0), 0.02)],
        [
          '_pla',
          (b) => {
            box(b, 'dark', 3.3, 0.1, 2.7, T(0, 0, 0), 0.02);
            box(b, 'body2', 3.34, 0.08, 0.06, T(0, 0.03, 1.35), 0.01);
            box(b, 'body2', 3.34, 0.08, 0.06, T(0, 0.03, -1.35), 0.01);
          },
        ],
      ]) {
        const g = new THREE.Group(),
          b = grp(g);
        World.setOwn(3);
        f(b);
        World.setOwn(0);
        bake(g);
        g.updateMatrixWorld(true);
        mk(n, g, 80);
      }
      const d = new THREE.Group(),
        q = grp(d);
      World.setOwn(3);
      box(q, 'body2', 1.15, 0.16, 0.75, T(0, 0.24, 0), 0.05);
      box(q, 'dark', 0.9, 0.1, 0.6, T(0, 0.13, 0), 0.03);
      for (const x of [-0.36, 0.36]) for (const z of [-0.3, 0.3]) cyl(q, 'rubber', 0.1, 0.08, T(x, 0.1, z, H), 0.1, 12);
      cyl(q, 'lamp', 0.05, 0.07, T(-0.48, 0.36, 0));
      box(q, 'dark', 0.1, 0.5, 0.5, T(-0.52, 0.45, 0), 0.03);
      World.setOwn(0);
      bake(d);
      d.updateMatrixWorld(true);
      mk('_agv', d, 24);
      const e2 = new THREE.Group(),
        z2 = grp(e2);
      World.setOwn(3);
      bar(z2, 'red', V(0.05, 0.12, -0.2), V(-0.42, 1.15, -0.2), 0.02);
      bar(z2, 'red', V(0.05, 0.12, 0.2), V(-0.42, 1.15, 0.2), 0.02);
      bar(z2, 'red', V(-0.42, 1.15, -0.2), V(-0.42, 1.15, 0.2), 0.02);
      box(z2, 'steel', 0.34, 0.02, 0.46, T(0.2, 0.1, 0), 0.006);
      for (const z of [-0.26, 0.26]) cyl(z2, 'rubber', 0.13, 0.06, T(0, 0.13, z, H), 0.13, 14);
      World.setOwn(0);
      bake(e2);
      e2.updateMatrixWorld(true);
      mk('_dia', e2, 40);
    }
    sun.shadow.autoUpdate = false;
    return {
      scene: S,
      sun,
      grid,
      ghost,
      w,
      h,
      W,
      D,
      setVeh,
      tags(L) {
        for (const k in TG) delete TG[k];
        for (const k in it) if (k.startsWith('veh@')) oteVeh(k);
        L.forEach((id, i) => {
          TG[id] = i;
        });
      },
      TG,
      begin() {
        for (const k in it) it[k].n = 0;
      },
      item(k, x, y, z, r) {
        const i = k.indexOf('@');
        if (i > 0) {
          const n = TG[(this.elt = k.slice(i + 1))];
          if (n != null) this.item('_tg' + n, x, y, z, r);
          if (!it[k]) k = k.slice(0, i);
        }
        if (EV[k]) {
          if (i > 0 ? this.el?.L[this.elt] : this.el?.s) k += 'E';
        }
        if (!it[k] && k.startsWith('_x')) {
          mk(k, null, 60);
          World.setOwn(0);
        }
        const o = it[k];
        if (!o || o.n >= o.cap) return;
        M4.makeRotationY(r).setPosition(x, y, z);
        for (const m of o.L) m.setMatrixAt(o.n, M4);
        o.n++;
      },
      end() {
        for (const k in it)
          for (const m of it[k].L) {
            m.count = it[k].n;
            m.visible = it[k].n > 0;
            m.instanceMatrix.needsUpdate = true;
          }
      },
      look(k) {
        const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k);
        S.background.copy(c(0x26221d, 0xa4b4b8));
        S.fog.color.copy(S.background);
        g.material.color.copy(S.background);
        sun.color.copy(c(0xffcf9a, 0xfff4e6));
        sun.intensity = 2.8 + k * 0.5;
        hemi.intensity = 1.15 - k * 0.15;
        for (const m in mats) mats[m].envMapIntensity = 0.4 + 0.2 * k;
        return 1.25 - k * 0.22;
      },
      cell: (x, y) => V((x + 0.5) * CS - W / 2, 0, (y + 0.5) * CS - D / 2),
      at: (p) => [Math.floor((p.x + W / 2) / CS), Math.floor((p.z + D / 2) / CS)],
    };
  }
  /* morceaux de convoyeur et d'allée : ils s'assemblent selon les voisins */
  const arc = (b, role, cx, cz, r0, r1, a0, a1, y, h) => {
    const s = new THREE.Shape();
    s.absarc(cx, cz, r1, a0, a1, false);
    s.absarc(cx, cz, r0, a1, a0, true);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(H);
    put2(b, role, g, T(0, y + h / 2, 0));
  };
  const virage = (b, s) => {
    const a0 = s > 0 ? -H : 0,
      a1 = s > 0 ? 0 : H,
      cz = s * 0.8;
    arc(b, 'belt', -0.8, cz, 0.32, 1.28, a0, a1, 0.5, 0.05);
    arc(b, 'body', -0.8, cz, 0.23, 0.33, a0, a1, 0.5, 0.12);
    arc(b, 'body', -0.8, cz, 1.27, 1.37, a0, a1, 0.5, 0.12);
    for (const q of [0.3, 1.3]) box(b, 'dark', 0.09, 0.46, 0.09, T(-0.8 + q * 0.707, 0.23, cz - s * q * 0.707), 0.015);
  };
  const PC = {
    _bed: [
      460,
      (b) => {
        box(b, 'belt', CS, 0.05, 0.96, T(0, 0.5, 0), 0.01);
        for (const z of [-0.48, 0.48]) box(b, 'dark', 0.09, 0.46, 0.09, T(0, 0.23, z), 0.015);
      },
    ],
    _rai: [900, (b) => box(b, 'body', CS, 0.12, 0.1, T(0, 0.5, 0.52), 0.02)],
    _bra: [
      220,
      (b) => {
        box(b, 'belt', 0.96, 0.05, 0.34, T(0, 0.498, 0.64), 0.01);
        for (const x of [-1, 1]) {
          box(b, 'body', 0.33, 0.12, 0.1, T(x * 0.635, 0.5, 0.52), 0.02);
          box(b, 'body', 0.1, 0.12, 0.33, T(x * 0.52, 0.5, 0.635), 0.02);
        }
      },
    ],
    _cu1: [160, (b) => virage(b, 1)],
    _cu2: [160, (b) => virage(b, -1)],
    _cro: [
      90,
      (b) => {
        box(b, 'belt', CS, 0.05, 0.96, T(0, 0.5, 0), 0.01);
        box(b, 'belt', 0.96, 0.048, CS, T(0, 0.5, 0), 0.01);
        for (const x of [-1, 1])
          for (const z of [-1, 1]) {
            box(b, 'body2', 0.33, 0.12, 0.1, T(x * 0.635, 0.5, z * 0.52), 0.02);
            box(b, 'body2', 0.1, 0.12, 0.33, T(x * 0.52, 0.5, z * 0.635), 0.02);
            box(b, 'dark', 0.09, 0.46, 0.09, T(x * 0.5, 0.23, z * 0.5), 0.015);
          }
        box(b, 'metal', 0.74, 0.02, 0.74, T(0, 0.53, 0), 0.006);
        for (let i = 0; i < 9; i++)
          put2(b, 'steel', new THREE.IcosahedronGeometry(0.055, 1), T(((i % 3) - 1) * 0.22, 0.545, (((i / 3) | 0) - 1) * 0.22));
      },
    ],
    _pas: [
      90,
      (b) => {
        box(b, 'belt', CS, 0.02, 0.96, T(0, 0.016, 0), 0.004);
        for (const z of [-1, 1]) {
          box(b, 'metal', CS, 0.03, 0.06, T(0, 0.015, z * 0.51), 0.008);
          for (let i = 0; i < 4; i++) box(b, 'body2', 0.2, 0.012, 0.1, T(-0.6 + i * 0.4, 0.014, z * 0.62), 0.003);
        }
      },
    ],
    _ram: [
      180,
      (b) => {
        const a = Math.atan2(0.47, 0.42),
          l = Math.hypot(0.47, 0.42);
        box(b, 'belt', l, 0.05, 0.96, T(-0.59, 0.265, 0, 0, 0, -a), 0.01);
        for (const z of [-1, 1]) {
          box(b, 'body', l + 0.04, 0.12, 0.08, T(-0.59, 0.275, z * 0.52, 0, 0, -a), 0.015);
          box(b, 'dark', 0.09, 0.44, 0.09, T(-0.74, 0.22, z * 0.5), 0.015);
        }
        for (let i = 0; i < 4; i++) {
          const t = (i + 0.5) / 4;
          box(b, 'dark', 0.03, 0.05, 0.9, T(-0.8 + 0.42 * t + 0.02, 0.52 - 0.47 * t, 0, 0, 0, -a), 0.006);
        }
      },
    ],
    _che: [
      1100,
      (b) => {
        for (const s of [-1, 1]) bar(b, 'body2', V(-0.08, 0, s * 0.17), V(0.07, 0, 0), 0.017);
      },
    ],
    _stp: [
      90,
      (b) => {
        box(b, 'red', 0.07, 0.26, 1.0, T(0.74, 0.66, 0), 0.02);
        for (const z of [-0.42, 0.42]) box(b, 'dark', 0.09, 0.7, 0.09, T(0.74, 0.35, z), 0.015);
      },
    ],
    _all: [700, (b) => box(b, 'aisle', CS, 0.008, CS, T(0, 0.004, 0), 0.001)],
    _alb: [900, (b) => box(b, 'body2', CS, 0.012, 0.09, T(0, 0.007, 0.72), 0.003)],
    _alv: [
      160,
      (b) => {
        const s = new THREE.Shape();
        s.moveTo(0.8, 0.8);
        s.lineTo(-0.8, 0.8);
        s.absarc(0.8, 0.8, 1.6, Math.PI, Math.PI * 1.5, false);
        s.closePath();
        put2(b, 'aisle', new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false, curveSegments: 16 }).rotateX(H), T(0, 0.008, 0));
        arc(b, 'body2', 0.8, 0.8, 1.475, 1.565, Math.PI, Math.PI * 1.5, 0.007, 0.012);
        box(b, 'body2', 0.125, 0.012, 0.125, T(0.7375, 0.0072, 0.7375), 0.003);
      },
    ],
    _alc: [500, (b) => box(b, 'body2', 0.125, 0.012, 0.125, T(0.7375, 0.0072, 0.7375), 0.003)],
    ...Object.fromEntries(
      COUL.flatMap((c, i) => [
        ['_tg' + i, [360, (b) => box(b, 'li' + i, 0.72, 0.03, 0.72, T(0, 0, 0), 0.01)]],
        [
          '_pn' + i,
          [
            40,
            (b) => {
              cyl(b, 'dark', 0.03, 2.3, T(-1.32, 1.15, 1.32));
              box(b, 'dark', 0.56, 0.46, 0.05, T(-1.32, 2.25, 1.32), 0.02);
              box(b, 'li' + i, 0.48, 0.38, 0.07, T(-1.32, 2.25, 1.32), 0.01);
            },
          ],
        ],
      ]),
    ),
    _con: [
      40,
      (b) => {
        box(b, 'dark', 0.34, 0.04, 0.34, T(0, 0.02, 0), 0.01);
        cyl(b, 'red', 0.13, 0.46, T(0, 0.27, 0), 0.03, 14);
        cyl(b, 'white', 0.092, 0.09, T(0, 0.29, 0), 0.074, 14);
      },
    ],
    _cai: [
      24,
      (b) => {
        box(b, 'red', 0.5, 0.22, 0.26, T(0, 0.12, 0), 0.03);
        box(b, 'dark', 0.5, 0.03, 0.27, T(0, 0.22, 0), 0.01);
        bar(b, 'steel', V(-0.13, 0.24, 0), V(-0.13, 0.34, 0), 0.014);
        bar(b, 'steel', V(0.13, 0.24, 0), V(0.13, 0.34, 0), 0.014);
        bar(b, 'steel', V(-0.13, 0.34, 0), V(0.13, 0.34, 0), 0.018);
      },
    ],
    _sos: [
      12,
      (b) => {
        box(b, 'white', 0.5, 0.34, 0.2, T(0, 0.19, 0), 0.04);
        box(b, 'red', 0.08, 0.22, 0.21, T(0, 0.19, 0), 0.004);
        box(b, 'red', 0.22, 0.08, 0.212, T(0, 0.19, 0), 0.004);
        bar(b, 'dark', V(-0.1, 0.37, 0), V(0.1, 0.37, 0), 0.014);
        box(b, 'body2', 0.9, 0.012, 0.9, T(0, 0.008, 0), 0.004);
      },
    ],
    _pco: [
      12,
      (b) => {
        tor(b, 'red', 0.46, 0.05, T(0, 0, 0));
        tor(b, 'dark', 0.27, 0.055, T(0, 0, 0));
      },
    ],
    _pro: [
      12,
      (b) => {
        tor(b, 'red', 0.46, 0.05, T(0, 0, 0));
        tor(b, 'steel', 0.2, 0.09, T(0, 0, 0));
        cyl(b, 'dark', 0.09, 0.1, T(0, 0, 0, H));
      },
    ],
    _pel: [
      12,
      (b) => {
        tor(b, 'red', 0.46, 0.05, T(0, 0, 0));
        cyl(b, 'copper', 0.19, 0.42, T(0, 0, 0, 0, 0, H));
        cyl(b, 'steel', 0.045, 0.66, T(0, 0, 0, 0, 0, H));
        box(b, 'dark', 0.3, 0.06, 0.26, T(0, -0.2, 0), 0.008);
      },
    ],
    _cas: [
      30,
      (b) => {
        cyl(b, 'body', 0.158, 0.34, T(0, 1.2, 0), 0.15, 16);
        cyl(b, 'white', 0.161, 0.04, T(0, 1.12, 0), 0.16, 16);
        cyl(b, 'white', 0.158, 0.04, T(0, 1.27, 0), 0.156, 16);
      },
    ],
    _gyr: [
      30,
      (b) => {
        cyl(b, 'dark', 0.15, 0.07, T(0, 0.02, 0));
        cyl(b, 'red', 0.12, 0.22, T(0, 0.16, 0), 0.09, 14);
      },
    ],
    _hal: [30, (b) => box(b, 'lamp', 0.3, 0.07, 0.03, T(0, 0, 0), 0.005)],
    _cou: [40, (b) => tor(b, 'rubber', 0.13, 0.024, T(0, 0, 0))],
    _rou: [
      40,
      (b) => {
        tor(b, 'steel', 0.075, 0.035, T(0, 0, 0));
        cyl(b, 'dark', 0.035, 0.05, T(0, 0, 0, H));
      },
    ],
    _mel: [
      40,
      (b) => {
        cyl(b, 'copper', 0.085, 0.2, T(0, 0, 0, 0, 0, H));
        cyl(b, 'steel', 0.02, 0.3, T(0, 0, 0, 0, 0, H));
        box(b, 'dark', 0.16, 0.03, 0.14, T(0, -0.09, 0), 0.005);
      },
    ],
    _fle: [
      60,
      (b) => {
        for (const s of [-1, 1]) bar(b, 'body2', V(-0.16, 0, s * 0.34), V(0.2, 0, 0), 0.05);
        bar(b, 'body2', V(-0.5, 0, 0), V(0.16, 0, 0), 0.045);
      },
    ],
  };
  /* trajet d'une pièce dans une case : tout droit, ou un vrai quart de cercle */
  const way = (d, o, t) => {
    const D = Fac.DIR[d],
      O = Fac.DIR[o];
    if ((d + o) % 2 == 0) return [O[0] * (t - 0.5), O[1] * (t - 0.5), -o * H];
    const c = Math.cos(t * H),
      s = Math.sin(t * H);
    return [
      (-D[0] + O[0] - O[0] * c + D[0] * s) / 2,
      (-D[1] + O[1] - O[1] * c + D[1] * s) / 2,
      -Math.atan2(D[1] * c + O[1] * s, D[0] * c + O[0] * s),
    ];
  };
  /* raccord d'axe : une courbe douce de (entrée décalée de a) à (sortie décalée de b), en demi-cases vers la droite du sens de marche */
  const courbe = (D, O, a, b) => {
    const pd = [-D[1], D[0]],
      po = [-O[1], O[0]],
      k = D[0] == O[0] && D[1] == O[1] ? 0.46 : 0.34,
      P = [[-D[0] / 2 + (pd[0] * a) / 2, -D[1] / 2 + (pd[1] * a) / 2], 0, 0, [O[0] / 2 + (po[0] * b) / 2, O[1] / 2 + (po[1] * b) / 2]];
    P[1] = [P[0][0] + D[0] * k, P[0][1] + D[1] * k];
    P[2] = [P[3][0] - O[0] * k, P[3][1] - O[1] * k];
    return (t) => {
      const u = 1 - t,
        c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t],
        e = [3 * u * u, 6 * u * t, 3 * t * t],
        q = (i) => c[0] * P[0][i] + c[1] * P[1][i] + c[2] * P[2][i] + c[3] * P[3][i],
        v = (i) => e[0] * (P[1][i] - P[0][i]) + e[1] * (P[2][i] - P[1][i]) + e[2] * (P[3][i] - P[2][i]);
      return [q(0), q(1), -Math.atan2(v(1), v(0))];
    };
  };
  /* bande balayée le long d'une courbe : décalée de lat, large de w, de y0 à y1 */
  const ruban = (b, role, f, lat, w, y0, y1) => {
    const N = 14,
      S1 = [],
      P = [],
      put4 = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i <= N; i++) {
      const [x, z, r] = f(i / N),
        nx = Math.sin(r),
        nz = Math.cos(r),
        p = (o, y) => [x * CS + nx * o, y, z * CS + nz * o];
      S1.push([p(lat - w / 2, y0), p(lat - w / 2, y1), p(lat + w / 2, y1), p(lat + w / 2, y0)]);
    }
    for (let i = 0; i < N; i++) {
      const A = S1[i],
        Z = S1[i + 1];
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        put4(A[k], A[j], Z[j], Z[k]);
      }
    }
    put4(S1[0][0], S1[0][1], S1[0][2], S1[0][3]);
    put4(S1[N][3], S1[N][2], S1[N][1], S1[N][0]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    g.computeVertexNormals();
    put2(b, role, g, T());
  };
  /* _x + virage (0 droit, 1 vers la droite, 3 vers la gauche) + a + b */
  const raccord = (b, k) => {
    const [n, a, c] = k.slice(2).split('_').map(Number),
      f = courbe([1, 0], Fac.DIR[n], a, c);
    ruban(b, 'belt', f, 0, 0.96, 0.475, 0.525);
    for (const s of [-1, 1]) ruban(b, 'body', f, s * 0.52, 0.1, 0.44, 0.56);
    for (const t of [0.12, 0.88]) {
      const [x, z, r] = f(t);
      for (const s of [-1, 1])
        box(b, 'dark', 0.09, 0.46, 0.09, T(x * CS + Math.sin(r) * s * 0.48, 0.23, z * CS + Math.cos(r) * s * 0.48, 0, r, 0), 0.015);
    }
  };
  /* pos(e) : position affichée, qui peut glisser pendant un déplacement */
  function lignes(S2, F, dt, pos) {
    if (!F.off && !F.strike) S2.ph = ((S2.ph || 0) + dt * (F.fast ? 1.55 : 0.9)) % 1;
    const ph = S2.ph || 0;
    let nb = 0;
    const A = (q) => q && (q.k == 'all' || q.k == 'pass'),
      walkable = (q, s) => q && (q.k == 'all' || (q.k == 'pass' && q.r % 2 != s % 2));
    const allee = (e, c, sides) => {
      if (e.k == 'all') {
        const v = [0, 1, 2, 3].map((d) => walkable(Fac.at(F, e.x + Fac.DIR[d][0], e.y + Fac.DIR[d][1]), d)),
          i = [0, 1, 2, 3].find((d) => v[d] && v[(d + 1) % 4] && !v[(d + 2) % 4] && !v[(d + 3) % 4]);
        if (i != null) {
          const [ax, ay] = Fac.DIR[i],
            [bx, by] = Fac.DIR[(i + 1) % 4];
          if (!A(Fac.at(F, e.x + ax + bx, e.y + ay + by))) {
            S2.item('_alv', c.x, c.y, c.z, -i * H);
            return;
          }
        }
      }
      S2.item('_all', c.x, c.y, c.z, 0);
      for (const s of [0, 1, 2, 3]) {
        const [dx, dy] = Fac.DIR[s],
          n = sides.includes(s) && walkable(Fac.at(F, e.x + dx, e.y + dy), s);
        if (!n) S2.item('_alb', c.x, c.y, c.z, -(s - 1) * H);
        else {
          const t = (s + 1) % 4,
            [ex, ey] = Fac.DIR[t];
          if (sides.includes(t) && walkable(Fac.at(F, e.x + ex, e.y + ey), t) && !A(Fac.at(F, e.x + dx + ex, e.y + dy + ey)))
            S2.item('_alc', c.x, c.y, c.z, -s * H);
        }
      }
    };
    const che = (c, d, o, n, yf) => {
      for (let j = 0; j < n; j++) {
        const t = (ph + j / n) % 1,
          [x, y, a] = way(d, o, t);
        S2.item('_che', c.x + x * CS, c.y + (yf ? yf(t) - 0.008 : 0.531), c.z + y * CS, a);
      }
    };
    for (const e of F.e) {
      const k = e.k;
      if (k == 'all') {
        allee(e, pos(e), [0, 1, 2, 3]);
        continue;
      }
      if (!Fac.belt(k)) continue;
      const c = pos(e),
        f = Fac.forme(F, e),
        r = e.r,
        sx =
          f.a || f.b
            ? ((S2.crb ??= new Map()),
              S2.crb.get(f.dd + '|' + r + '|' + f.a + '|' + f.b) ||
                (S2.crb.set(f.dd + '|' + r + '|' + f.a + '|' + f.b, courbe(Fac.DIR[f.dd], Fac.DIR[r], f.a, f.b)),
                S2.crb.get(f.dd + '|' + r + '|' + f.a + '|' + f.b)))
            : null,
        l = (r + 1) % 4,
        m = (r + 3) % 4;
      let yf = null,
        dd = r;
      if (sx) {
        S2.item('_x' + ((r - f.dd + 4) % 4) + '_' + f.a + '_' + f.b, c.x, c.y, c.z, -f.dd * H);
        for (let j = 0; j < 2; j++) {
          const [x, y, a] = sx((ph + j / 2) % 1);
          S2.item('_che', c.x + x * CS, c.y + 0.531, c.z + y * CS, a);
        }
      } else if (k == 'belt') {
        if (!f.in[r] && f.in[l] != f.in[m]) {
          dd = f.in[l] ? l : m;
          S2.item((dd + 1) % 4 == r ? '_cu1' : '_cu2', c.x, c.y, c.z, -dd * H);
        } else {
          S2.item('_bed', c.x, c.y, c.z, -r * H);
          for (const s of [l, m]) S2.item(f.in[(s + 2) % 4] ? '_bra' : '_rai', c.x, c.y, c.z, -(s - 1) * H);
        }
        che(c, dd, r, 2);
        if (dd == r)
          for (const s of [l, m])
            if (f.in[s]) {
              const [x, y] = Fac.DIR[s],
                t = ph * 0.32;
              S2.item('_che', c.x - x * (0.8 - t), c.y + 0.531, c.z - y * (0.8 - t), -s * H);
            }
        if (!f.go) S2.item('_stp', c.x, c.y, c.z, -r * H);
      } else if (k == 'cross') {
        S2.item('_cro', c.x, c.y, c.z, 0);
        for (const d of [0, 1, 2, 3])
          if (f.in[d]) {
            const t = ph < 0.5 ? ph * 0.5 : 0.5 + ph * 0.5,
              [x, y, a] = way(d, d, t);
            S2.item('_che', c.x + x * CS, c.y + 0.531, c.z + y * CS, a);
          }
      } else if (k == 'pass') {
        allee(e, c, [l, m]);
        S2.item('_pas', c.x, c.y, c.z, -r * H);
        const [dx, dy] = Fac.DIR[r],
          a = Fac.at(F, e.x - dx, e.y - dy),
          b = Fac.at(F, e.x + dx, e.y + dy),
          i = !(a?.k == 'pass' && a.r == r),
          o = !(b?.k == 'pass' && b.r == r);
        if (i) S2.item('_ram', c.x, c.y, c.z, -r * H);
        if (o) S2.item('_ram', c.x, c.y, c.z, -(r + 2) * H);
        yf = (t) => {
          const u = i ? Math.min(1, t / 0.26) : 1,
            v = o ? Math.min(1, (1 - t) / 0.26) : 1;
          return 0.54 - 0.5 * Math.min(u, v);
        };
        che(c, r, r, 2, yf);
      }
      for (const i of e.it) {
        nb++;
        const d = i.d ?? r,
          [x, y, a] = sx ? sx(i.p) : way(d, k == 'cross' ? d : (i.o ?? r), i.p);
        S2.item(i.k, c.x + x * CS, c.y + (yf ? yf(i.p) : 0.54), c.z + y * CS, a);
      }
    }
    return nb;
  }
  /* flèche de sortie d'une machine */
  const fleche = (S2, c, r, t) => {
    const [dx, dy] = Fac.DIR[r],
      q = 2.15 + Math.sin(t * 5) * 0.1;
    S2.item('_fle', c.x + dx * q, c.y + 0.95, c.z + dy * q, -r * H);
  };
  /* machines : 2 × 2 cases, sortie vers +x */
  const B = {
    all(g) {
      box(g, 'body2', CS, 0.012, 0.09, T(0, 0.006, -0.72), 0.003);
      box(g, 'body2', CS, 0.012, 0.09, T(0, 0.006, 0.72), 0.003);
      box(g, 'aisle', CS, 0.008, 1.36, T(0, 0.004, 0), 0.002);
    },
    pal(g) {
      for (const x of [-0.72, 0.72])
        for (const z of [-0.72, 0.72]) {
          for (let i = 0; i < 4; i++) box(g, 'wood', 1.25, 0.03, 0.22, T(x, 0.15, z - 0.5 + i * 0.333), 0.005);
          for (const k of [-0.5, 0, 0.5]) box(g, 'wood', 0.12, 0.11, 1.2, T(x + k, 0.075, z), 0.005);
        }
      for (const [x, z] of [
        [-1.5, 0],
        [1.5, 0],
        [0, -1.5],
        [0, 1.5],
      ])
        box(g, 'body2', x ? 0.07 : 3.05, 0.012, x ? 3.05 : 0.07, T(x, 0.006, z), 0.003);
      box(g, 'dark', 0.06, 1.5, 0.06, T(-1.42, 0.75, -1.42), 0.01);
      box(g, 'white', 0.5, 0.34, 0.03, T(-1.2, 1.35, -1.42), 0.01);
    },
    rac(g) {
      for (const x of [-1.4, 0, 1.4]) for (const z of [-0.95, 0.95]) box(g, 'body', 0.09, 3.0, 0.09, T(x, 1.5, z), 0.012);
      for (let j = 0; j < 4; j++) {
        for (const z of [-0.95, 0, 0.95]) box(g, 'body2', 2.86, 0.1, 0.06, T(0, 0.32 + j * 0.85, z), 0.012);
        box(g, 'steel', 2.8, 0.03, 1.9, T(0, 0.37 + j * 0.85, 0), 0.006);
      }
      for (const z of [-0.95, 0.95]) {
        bar(g, 'body', V(-1.4, 0.4, z), V(0, 1.9, z), 0.018);
        bar(g, 'body', V(1.4, 0.4, z), V(0, 1.9, z), 0.018);
      }
    },
    bac(g) {
      box(g, 'body', 1.2, 0.06, 0.95, T(0, 0.32, 0), 0.01);
      for (const z of [-0.46, 0.46]) box(g, 'body', 1.2, 0.5, 0.04, T(0, 0.55, z), 0.01);
      for (const x of [-0.6, 0.6]) box(g, 'body', 0.04, 0.5, 0.95, T(x, 0.55, 0), 0.01);
      for (const x of [-0.5, 0.5]) for (const z of [-0.38, 0.38]) box(g, 'dark', 0.07, 0.3, 0.07, T(x, 0.15, z), 0.01);
      box(g, 'white', 0.4, 0.16, 0.02, T(0, 0.6, 0.485), 0.005);
    },
    lab(g, a) {
      box(g, 'white', 2.9, 0.08, 2.9, T(0, 0.04, 0), 0.01);
      box(g, 'dark', 1.5, 0.55, 0.9, T(-0.5, 0.35, -0.2), 0.04);
      a.lab = 1;
      for (const x of [-1.0, 0]) box(g, 'steel', 0.12, 0.5, 0.7, T(x, 0.85, -0.2), 0.02);
      cyl(g, 'body', 0.34, 0.5, T(0.55, 0.95, -0.2, 0, 0, H));
      const d = grp(g, T(0.25, 0.95, -0.2));
      cyl(d, 'steel', 0.1, 0.5, T(0, 0, 0, 0, 0, H));
      cyl(d, 'red', 0.2, 0.06, T(0.1, 0, 0, 0, 0, H));
      box(d, 'dark', 0.07, 0.34, 0.05, T(0.1, 0, 0), 0.01);
      a.spin = d;
      box(g, 'body', 0.7, 1.5, 0.6, T(1.05, 0.8, 0.95), 0.04);
      for (let i = 0; i < 3; i++) cyl(g, 'white', 0.11, 0.02, T(0.88 + i * 0.17, 1.25 - (i % 2) * 0.26, 1.26, H));
      box(g, 'win', 0.5, 0.3, 0.02, T(1.05, 0.75, 1.26), 0.01);
      pipe(g, 'copper', [V(-1.0, 0.9, -0.6), V(-1.3, 1.1, -1.1), V(-1.3, 2.5, -1.3), V(-1.3, 3.2, -1.3)], 0.09);
      for (const z of [-1.38]) box(g, 'glass', 2.7, 1.3, 0.05, T(0, 1.4, z), 0.01);
      for (const x of [-1.35, 0, 1.35]) box(g, 'steel', 0.07, 2.1, 0.07, T(x, 1.05, -1.38), 0.01);
    },
    labm(g, a) {
      box(g, 'white', 2.9, 0.08, 2.9, T(0, 0.04, 0), 0.01);
      box(g, 'wood', 2.7, 0.07, 0.85, T(0, 0.92, -0.85), 0.015);
      for (const x of [-1.2, 0, 1.2]) box(g, 'steel', 0.07, 0.9, 0.7, T(x, 0.46, -0.85), 0.01);
      cyl(g, 'white', 0.16, 0.05, T(-0.8, 0.99, -0.85));
      cyl(g, 'dark', 0.05, 0.5, T(-0.86, 1.25, -0.95, 0.15));
      cyl(g, 'steel', 0.06, 0.22, T(-0.76, 1.36, -0.72, 0.5));
      for (let i = 0; i < 5; i++) cyl(g, ['steel', 'copper', 'raw'][i % 3], 0.06, 0.1, T(-0.2 + i * 0.17, 1.01, -0.7));
      box(g, 'body', 0.7, 0.55, 0.55, T(1.0, 1.24, -0.9), 0.05);
      box(g, 'hot', 0.32, 0.2, 0.02, T(1.0, 1.24, -0.62), 0.01);
      for (const z of [0.35, 1.05]) cyl(g, 'steel', 0.07, 2.0, T(-0.2, 1.05, z));
      box(g, 'body', 0.5, 0.3, 1.1, T(-0.2, 0.22, 0.7), 0.04);
      box(g, 'body', 0.5, 0.3, 1.1, T(-0.2, 2.1, 0.7), 0.04);
      const m = grp(g);
      cyl(m, 'steel', 0.09, 0.7, T(-0.2, 1.75, 0.7));
      a.ram = m;
      a.trav = 0.35;
      cyl(g, 'copper', 0.05, 0.35, T(-0.2, 0.55, 0.7));
      for (const x of [-1.35, 0, 1.35]) box(g, 'steel', 0.07, 2.1, 0.07, T(x, 1.05, -1.38), 0.01);
      box(g, 'glass', 2.7, 1.0, 0.05, T(0, 1.6, -1.38), 0.01);
    },
    pau(g) {
      box(g, 'wood', 2.95, 0.06, 2.95, T(0, 0.03, 0), 0.01);
      for (const [w, x, z] of [[2.95, 0, -1.42]]) box(g, 'white', w, 1.2, 0.1, T(x, 0.6, z), 0.02);
      box(g, 'white', 0.1, 1.2, 2.9, T(-1.42, 0.6, 0), 0.02);
      box(g, 'wood', 1.1, 0.06, 0.75, T(0.2, 0.74, 0.35), 0.015);
      for (const x of [-0.25, 0.65]) for (const z of [0.05, 0.65]) box(g, 'wood', 0.06, 0.7, 0.06, T(x, 0.38, z), 0.01);
      for (const [x, z] of [
        [0.2, -0.35],
        [0.2, 1.05],
        [-0.75, 0.35],
      ]) {
        box(g, 'red', 0.42, 0.05, 0.42, T(x, 0.46, z), 0.02);
        for (const i of [-0.17, 0.17])
          for (const j of [-0.17, 0.17]) bar(g, 'steel', V(x + i, 0.03, z + j), V(x + i * 0.8, 0.45, z + j * 0.8), 0.015);
      }
      box(g, 'body', 0.7, 0.9, 0.5, T(-0.95, 0.5, -1.05), 0.04);
      box(g, 'dark', 0.38, 0.42, 0.36, T(-0.95, 1.17, -1.05), 0.04);
      cyl(g, 'red', 0.05, 0.1, T(-0.95, 1.0, -0.8));
      box(g, 'red', 0.75, 1.8, 0.6, T(0.95, 0.93, -1.05), 0.05);
      box(g, 'win', 0.5, 0.9, 0.02, T(0.95, 1.2, -0.74), 0.01);
      for (let i = 0; i < 3; i++) cyl(g, 'white', 0.045, 0.09, T(-0.05 + i * 0.24, 0.82, 0.3 + (i % 2) * 0.15));
    },
    qd(g) {
      box(g, 'dark', 2.95, 0.5, 2.95, T(0, 0.25, 0), 0.03);
      for (let i = 0; i < 6; i++) box(g, i % 2 ? 'dark' : 'body2', 0.5, 0.16, 0.05, T(-1.22 + i * 0.49, 0.4, 1.49), 0.005);
      for (const z of [-1.3, 1.3]) box(g, 'body', 0.16, 3.0, 0.16, T(1.3, 1.7, z), 0.03);
      box(g, 'body', 0.2, 0.5, 2.8, T(1.3, 3.1, 0), 0.03);
      box(g, 'steel', 0.06, 1.1, 2.4, T(1.34, 2.4, 0), 0.01);
      for (let i = 0; i < 4; i++) box(g, 'dark', 0.07, 0.02, 2.4, T(1.34, 2.0 + i * 0.25, 0), 0.004);
      box(g, 'red', 0.05, 0.26, 1.6, T(1.42, 3.1, 0), 0.01);
    },
    qa(g) {
      B.qd(g);
      box(g, 'body2', 0.06, 0.27, 1.62, T(1.43, 3.1, 0), 0.01);
      for (let i = 0; i < 9; i++) cyl(g, 'steel', 0.06, 1.4, T(-1.1 + i * 0.25, 0.56, 0, H), 0.06, 8);
    },
    arm(g) {
      box(g, 'body', 0.06, 1.75, 0.62, T(-0.62, 0.9, -0.35), 0.01);
      box(g, 'body', 0.06, 1.75, 0.62, T(0.62, 0.9, -0.35), 0.01);
      box(g, 'body', 1.3, 0.06, 0.62, T(0, 1.77, -0.35), 0.01);
      box(g, 'dark', 1.24, 1.7, 0.03, T(0, 0.9, -0.64), 0.005);
      for (const y of [0.12, 0.55, 0.98, 1.41]) box(g, 'steel', 1.22, 0.025, 0.56, T(0, y, -0.35), 0.004);
      for (const x of [-1, 1]) box(g, 'body2', 0.6, 1.6, 0.025, T(x * 0.9, 0.92, -0.02, 0, x * -0.5, 0), 0.006);
      box(g, 'white', 0.4, 0.12, 0.02, T(0, 1.68, -0.03), 0.004);
    },
    belt(g) {
      box(g, 'body', CS, 0.12, 0.1, T(0, 0.5, 0.52), 0.02);
      box(g, 'body', CS, 0.12, 0.1, T(0, 0.5, -0.52), 0.02);
      box(g, 'belt', CS, 0.05, 0.96, T(0, 0.5, 0), 0.01);
      for (const z of [-0.48, 0.48]) box(g, 'dark', 0.09, 0.46, 0.09, T(0, 0.23, z), 0.015);
      for (let i = 0; i < 2; i++)
        for (const s of [-1, 1]) bar(g, 'body2', V(-0.42 + i * 0.8 - 0.14, 0.531, s * 0.16), V(-0.42 + i * 0.8, 0.531, 0), 0.016);
    },
    tri(g) {
      box(g, 'body', CS, 0.14, CS, T(0, 0.44, 0), 0.03);
      box(g, 'belt', CS - 0.24, 0.05, CS - 0.24, T(0, 0.51, 0), 0.01);
      for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) box(g, 'dark', 0.1, 0.4, 0.1, T(x, 0.2, z), 0.015);
      for (const z of [-0.72, 0.72]) box(g, 'body2', 0.1, 1.0, 0.1, T(-0.45, 0.95, z), 0.02);
      box(g, 'body2', 0.16, 0.14, 1.54, T(-0.45, 1.45, 0), 0.03);
      box(g, 'red', 0.06, 0.05, 1.2, T(-0.45, 1.37, 0), 0.01);
      bar(g, 'steel', V(-0.1, 0.62, -0.62), V(0.62, 0.62, 0.1), 0.045);
      for (const q of [
        [0.42, 0, 0.62, 0, 0, 0.12],
        [0, 0.42, 0, 0.62, 0.12, 0],
      ])
        for (const s of [-1, 1]) bar(g, 'body2', V(q[0] + q[4] * s, 0.55, q[1] + q[5] * s), V(q[2], 0.55, q[3]), 0.02);
    },
    cross(g) {
      PC._cro[1](g);
    },
    split(g) {
      box(g, 'body2', CS, 0.14, CS, T(0, 0.44, 0), 0.03);
      box(g, 'belt', CS - 0.24, 0.05, CS - 0.24, T(0, 0.51, 0), 0.01);
      for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) box(g, 'dark', 0.1, 0.4, 0.1, T(x, 0.2, z), 0.015);
      cyl(g, 'metal', 0.2, 0.03, T(0, 0.55, 0));
      for (const a of [0, H, -H]) {
        const m = T(0, 0, 0, 0, a, 0);
        bar(g, 'body2', V(0.42, 0.55, 0.12).applyMatrix4(m), V(0.6, 0.55, 0).applyMatrix4(m), 0.02);
        bar(g, 'body2', V(0.42, 0.55, -0.12).applyMatrix4(m), V(0.6, 0.55, 0).applyMatrix4(m), 0.02);
      }
    },
    stock(g) {
      box(g, 'dark', 2.9, 0.1, 2.9, T(0, 0.05, 0), 0.02);
      for (const x of [-1.25, 1.1]) for (const z of [-1.25, 1.25]) box(g, 'body2', 0.14, 3.4, 0.14, T(x, 1.7, z), 0.02);
      for (let j = 0; j < 3; j++) {
        box(g, 'body', 2.5, 0.08, 2.6, T(-0.08, 0.75 + j * 1.0, 0), 0.01);
        for (let i = 0; i < 6; i++)
          box(
            g,
            i % 4 == 1 ? 'body' : 'card',
            0.62,
            0.5 + (i % 3) * 0.1,
            0.95,
            T(-0.85 + (i % 3) * 0.78, 1.05 + j * 1.0, i > 2 ? 0.6 : -0.6, 0, (((i * 7) % 5) - 2) * 0.03),
            0.015,
          );
      }
      box(g, 'body', 0.5, 0.5, 1.2, T(1.3, 0.28, 0), 0.04);
    },
    sol(g) {
      for (const z of [-0.72, 0.72]) {
        for (const x of [-0.8, 0.8]) box(g, 'dark', 0.1, z > 0 ? 0.7 : 1.4, 0.1, T(x, z > 0 ? 0.35 : 0.7, z), 0.015);
      }
      const p = grp(g, T(0, 1.08, 0, 0.42));
      box(p, 'steel', 2.9, 0.08, 2.6, T(0, 0, 0), 0.015);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          box(p, 'glassd', 0.66, 0.03, 0.8, T(-1.05 + i * 0.7, 0.05, -0.85 + j * 0.85), 0.005);
          for (let k = 1; k < 4; k++) box(p, 'steel', 0.006, 0.032, 0.8, T(-1.38 + i * 0.7 + k * 0.165, 0.052, -0.85 + j * 0.85), 0.001);
        }
    },
    src(g, a) {
      box(g, 'wood', 2.7, 0.12, 2.6, T(0, 0.08, 0), 0.02);
      box(g, 'body', 0.5, 0.5, 1.2, T(1.35, 0.28, 0), 0.04);
      box(g, 'body2', 0.1, 1.1, 0.1, T(1.1, 0.6, 1.2), 0.02);
      for (const z of [-1.2, 1.2]) for (const x of [-1.2, 1.1]) box(g, 'dark', 0.1, 1.8, 0.1, T(x, 0.9, z), 0.02);
      box(g, 'dark', 2.4, 0.08, 2.5, T(-0.05, 1.8, 0), 0.02);
      box(g, 'body2', 1.2, 0.4, 0.06, T(-0.05, 2.02, 1.27), 0.02);
    },
    fond(g, a) {
      cyl(g, 'body', 1.05, 1.5, T(-0.3, 0.78, -0.2));
      tor(g, 'dark', 1.06, 0.05, T(-0.3, 0.3, -0.2, H));
      tor(g, 'dark', 1.06, 0.05, T(-0.3, 1.3, -0.2, H));
      cyl(g, 'dark', 0.85, 0.5, T(-0.3, 1.78, -0.2), 0.5);
      cyl(g, 'dark', 0.28, 2.4, T(-0.3, 3, -0.2));
      cyl(g, 'hot', 0.3, 0.06, T(-0.3, 0.85, 0.84, H));
      tor(g, 'dark', 0.34, 0.06, T(-0.3, 0.85, 0.86));
      box(g, 'body', 1.0, 0.5, 1.4, T(1.0, 0.28, 0), 0.05);
      box(g, 'dark', 0.8, 0.06, 1.1, T(1.0, 0.56, 0), 0.02);
      const l = grp(g, T(0.7, 1.6, 0));
      cyl(l, 'dark', 0.26, 0.4, T(0, -0.3, 0), 0.32);
      cyl(l, 'hot', 0.26, 0.02, T(0, -0.1, 0));
      bar(l, 'metal', V(0, 0.5, 0), V(0, -0.05, 0), 0.03);
      a.ladle = l;
    },
    haut(g, a) {
      cyl(g, 'dark', 1.15, 0.5, T(-0.2, 0.28, 0));
      cyl(g, 'body', 0.95, 1.5, T(-0.2, 1.2, 0), 1.1);
      cyl(g, 'body', 1.1, 2.2, T(-0.2, 3.0, 0), 0.62);
      for (const y of [0.55, 1.9, 2.9, 3.9]) tor(g, 'dark', y < 1 ? 1.0 : y < 2 ? 1.12 : y < 3 ? 0.88 : 0.68, 0.05, T(-0.2, y, 0, H));
      cyl(g, 'dark', 0.5, 0.7, T(-0.2, 4.4, 0), 0.4);
      pipe(g, 'metal', [V(-0.2, 4.7, 0), V(-0.6, 5.1, 0), V(-1.25, 4.7, 0), V(-1.3, 2.5, 0), V(-1.3, 0.4, 0)], 0.13);
      tor(g, 'copper', 1.12, 0.07, T(-0.2, 0.95, 0, H));
      cyl(g, 'hot', 0.2, 0.06, T(0.86, 0.5, 0, 0, 0, H));
      box(g, 'dark', 0.9, 0.3, 0.5, T(1.15, 0.3, 0), 0.04);
      box(g, 'hot', 0.8, 0.03, 0.14, T(1.15, 0.46, 0), 0.01);
      bar(g, 'body2', V(-0.9, 0, 1.1), V(-0.55, 4.2, 0.6), 0.04);
      bar(g, 'body2', V(-0.6, 0, 1.2), V(-0.25, 4.2, 0.7), 0.04);
      for (let i = 0; i < 9; i++)
        bar(g, 'body2', V(-0.87 + i * 0.038, 0.4 + i * 0.43, 1.06 - i * 0.052), V(-0.57 + i * 0.038, 0.4 + i * 0.43, 1.16 - i * 0.052), 0.02);
    },
    elco(g, a) {
      box(g, 'dark', 2.7, 0.2, 2.5, T(0, 0.11, 0), 0.03);
      for (let i = 0; i < 3; i++) {
        const z = -0.8 + i * 0.8;
        box(g, 'body', 2.0, 0.55, 0.55, T(-0.2, 0.5, z), 0.04);
        box(g, 'hot', 1.8, 0.02, 0.3, T(-0.2, 0.785, z), 0.005);
        for (let j = 0; j < 4; j++) {
          cyl(g, 'dark', 0.1, 0.5, T(-0.95 + j * 0.5, 1.02, z));
          bar(g, 'copper', V(-0.95 + j * 0.5, 1.25, z), V(-0.95 + j * 0.5, 1.75, z), 0.03);
        }
        bar(g, 'copper', V(-1.15, 1.75, z), V(0.8, 1.75, z), 0.05);
      }
      bar(g, 'copper', V(0.8, 1.75, -0.8), V(0.8, 1.75, 0.8), 0.06);
      box(g, 'body', 0.6, 1.6, 0.9, T(1.0, 0.9, 0), 0.05);
      cyl(g, 'body2', 0.06, 0.05, T(1.0, 1.4, 0.47, H));
    },
    mel(g, a) {
      box(g, 'dark', 2.5, 0.25, 2.0, T(0, 0.14, 0), 0.03);
      for (const x of [-0.75, 0.55]) box(g, 'body', 0.22, 1.2, 1.5, T(x, 0.85, 0), 0.04);
      const d = grp(g, T(-0.1, 1.45, 0));
      cyl(d, 'metal', 0.68, 1.05, T(0, 0, 0, 0, 0, H));
      for (let i = 0; i < 6; i++) box(d, 'dark', 1.0, 0.08, 0.1, T(0, Math.cos(i * 1.047) * 0.7, Math.sin(i * 1.047) * 0.7, i * 1.047), 0.01);
      a.spin = d;
      cyl(g, 'body2', 0.25, 0.6, T(-0.1, 2.5, 0), 0.5);
      cyl(g, 'dark', 0.28, 0.5, T(0.95, 0.9, 0.4, 0, 0, H));
      box(g, 'body', 0.5, 0.45, 1, T(1.25, 0.28, 0), 0.03);
    },
    emb(g, a) {
      for (const x of [-1.15, 1.0]) for (const z of [-1.15, 1.15]) box(g, 'body', 0.4, 3.6, 0.4, T(x, 1.8, z), 0.05);
      box(g, 'body', 2.7, 1.0, 2.8, T(-0.08, 3.85, 0), 0.1);
      box(g, 'body2', 2.72, 0.14, 2.82, T(-0.08, 3.36, 0), 0.02);
      box(g, 'dark', 2.2, 0.6, 1.9, T(-0.08, 0.32, 0), 0.05);
      box(g, 'metal', 1.6, 0.16, 1.3, T(-0.08, 0.7, 0), 0.06);
      const r = grp(g);
      box(r, 'dark', 2.0, 0.35, 1.8, T(-0.08, 2.6, 0), 0.04);
      box(r, 'metal', 1.6, 0.14, 1.3, T(-0.08, 2.36, 0), 0.06);
      for (const z of [-0.5, 0.5]) cyl(r, 'metal', 0.15, 1.1, T(-0.08, 3.2, z));
      a.ram = r;
      a.trav = 1.5;
      for (const z of [-0.7, 0.7]) cyl(g, 'dark', 0.3, 0.5, T(-0.08, 4.6, z));
    },
    cab(g, a) {
      box(g, 'belt', 3.0, 0.45, 0.95, T(0, 0.27, 0), 0.02);
      box(g, 'white', 2.3, 2.6, 0.12, T(0, 1.3, -1.3), 0.02);
      for (const x of [-1.1, 1.1]) for (const z of [-0.95, 0.95]) box(g, 'white', 0.12, 2.6, 0.7, T(x, 1.3, z), 0.02);
      box(g, 'white', 2.35, 0.15, 2.75, T(0, 2.65, 0), 0.03);
      for (const x of [-0.6, 0, 0.6]) box(g, 'lamp', 0.12, 0.05, 2.2, T(x, 2.55, 0), 0.01);
      box(g, 'glass', 1.9, 1.3, 0.04, T(0, 1.5, 1.28), 0.01);
      box(g, 'dark', 0.5, 0.7, 0.5, T(-0.6, 3.05, -0.6), 0.04);
      cyl(g, 'metal', 0.2, 1.3, T(0.5, 3.3, -0.6));
      const s = grp(g, T(0, 1.4, 0.8));
      box(s, 'dark', 0.12, 0.5, 0.1, T(0, 0, 0), 0.02);
      cyl(s, 'veh', 0.06, 0.16, T(0, 0.1, -0.1, H));
      a.slide = s;
      for (let i = 0; i < 3; i++) cyl(g, ['red', 'body2', 'body'][i], 0.16, 0.36, T(-0.8 + i * 0.4, 0.2, 1.5));
    },
    tour(g, a) {
      box(g, 'body', 2.8, 0.8, 0.95, T(0, 0.42, -0.4), 0.05);
      box(g, 'metal', 2.6, 0.12, 0.6, T(0, 0.88, -0.4), 0.02);
      box(g, 'body', 0.8, 0.8, 0.85, T(-0.95, 1.25, -0.4), 0.07);
      box(g, 'body', 0.45, 0.5, 0.45, T(1.0, 1.15, -0.4), 0.05);
      box(g, 'dark', 0.4, 0.22, 0.55, T(0.3, 1.03, -0.35), 0.02);
      const c = grp(g, T(-0.5, 1.3, -0.4));
      cyl(c, 'metal', 0.26, 0.18, T(0, 0, 0, 0, 0, H));
      for (let i = 0; i < 3; i++) box(c, 'dark', 0.12, 0.15, 0.1, T(0.12, Math.cos(i * 2.094) * 0.15, Math.sin(i * 2.094) * 0.15, i * 2.094), 0.01);
      cyl(c, 'steel', 0.08, 1.1, T(0.6, 0, 0, 0, 0, H));
      a.spin = c;
      box(g, 'body', 0.5, 0.5, 1, T(1.3, 0.28, 0.5), 0.04);
      box(g, 'dark', 1.6, 0.06, 0.8, T(0.2, 0.48, 0.6), 0.02);
      box(g, 'dark', 0.5, 0.7, 0.08, T(-0.95, 1.35, 0.08), 0.02);
      cyl(g, 'body2', 0.04, 0.03, T(-1.05, 1.5, 0.14, H));
    },
    presse(g, a) {
      for (const z of [-0.85, 0.85]) box(g, 'body', 1.3, 2.7, 0.4, T(0, 1.35, z), 0.06);
      box(g, 'body', 1.4, 0.8, 2.2, T(0, 2.9, 0), 0.08);
      box(g, 'body2', 1.42, 0.12, 2.22, T(0, 2.48, 0), 0.02);
      box(g, 'dark', 1.5, 0.5, 1.4, T(0, 0.27, 0), 0.04);
      box(g, 'body', 0.7, 0.5, 1, T(1.2, 0.28, 0), 0.04);
      cyl(g, 'dark', 0.34, 0.5, T(0, 3.45, 0));
      const r = grp(g);
      cyl(r, 'metal', 0.18, 1, T(0, 2.2, 0));
      box(r, 'dark', 1.2, 0.22, 1.2, T(0, 1.68, 0), 0.03);
      a.ram = r;
    },
    moule(g, a) {
      box(g, 'body', 1.9, 0.6, 2.1, T(-0.15, 0.32, 0), 0.06);
      for (const x of [-0.95, 0.65]) for (const z of [-0.85, 0.85]) cyl(g, 'metal', 0.08, 2.2, T(x, 1.6, z));
      box(g, 'body', 2.0, 0.35, 2.1, T(-0.15, 2.7, 0), 0.06);
      cyl(g, 'dark', 0.72, 0.16, T(-0.15, 0.7, 0));
      tor(g, 'hot', 0.5, 0.05, T(-0.15, 0.79, 0, H));
      const r = grp(g);
      cyl(r, 'metal', 0.15, 0.8, T(-0.15, 2.2, 0));
      cyl(r, 'dark', 0.72, 0.22, T(-0.15, 1.75, 0));
      a.ram = r;
      a.trav = 0.75;
      box(g, 'body', 0.6, 0.5, 1, T(1.2, 0.28, 0), 0.04);
    },
    mot(g, a) {
      box(g, 'body', 2.8, 0.5, 1.4, T(0, 0.28, 0.4), 0.05);
      box(g, 'wood', 2.7, 0.08, 1.3, T(0, 0.56, 0.4), 0.02);
      arm(g, a, -0.3, -0.8, 'body2');
      box(g, 'dark', 0.8, 1.4, 0.3, T(1.0, 0.7, -1.1), 0.04);
      box(g, 'glass', 0.5, 0.35, 0.04, T(1.0, 1.1, -0.94), 0.01);
    },
    /* bobineuse : deux bobines de cuivre, et le bras qui tourne autour du stator */
    bob(g, a) {
      box(g, 'body', 2.8, 0.55, 2.2, T(0, 0.3, 0), 0.05);
      box(g, 'steel', 2.7, 0.05, 2.1, T(0, 0.6, 0), 0.01);
      for (const z of [-0.62, 0.62]) {
        bar(g, 'dark', V(-1.0, 0.6, z), V(-1.0, 1.7, z), 0.06);
        cyl(g, 'copper', 0.42, 0.5, T(-1.0, 1.75, z, H), 0.42, 28);
        for (const o of [-0.27, 0.27]) cyl(g, 'wood', 0.54, 0.05, T(-1.0, 1.75, z + o, H), 0.54, 28);
        pipe(g, 'copper', [V(-0.62, 1.9, z), V(-0.1, 2.15, z * 0.5), V(0.25, 1.62, z * 0.2)], 0.014);
      }
      box(g, 'body2', 0.34, 1.5, 0.5, T(-0.12, 1.3, 0), 0.04);
      const f = grp(g, T(0.42, 1.45, 0));
      cyl(f, 'steel', 0.08, 0.9, T(-0.1, 0, 0, 0, 0, H), 0.08, 16);
      for (const q of [0, 1, 2]) {
        const b1 = grp(f, T(0, 0, 0, q * 2.094));
        box(b1, 'dark', 0.08, 0.62, 0.1, T(0.16, 0.32, 0), 0.02);
        cyl(b1, 'gold', 0.045, 0.14, T(0.22, 0.6, 0, 0, 0, H), 0.045, 12);
      }
      a.spin2 = f;
      for (let i = 0; i < 12; i++) {
        const q = (i * Math.PI) / 6;
        ball(g, 'copper', 0.98, 1.45 + Math.cos(q) * 0.36, Math.sin(q) * 0.36, 0.22, 0.07, 0.07);
      }
      tor(g, 'steel', 0.46, 0.08, T(0.98, 1.45, 0, 0, H));
      box(g, 'dark', 0.3, 0.82, 0.5, T(1.02, 0.95, 0), 0.03);
      box(g, 'glass', 0.03, 1.2, 1.7, T(1.34, 1.35, 0), 0.01);
      box(g, 'dark', 0.5, 0.7, 0.22, T(-0.1, 2.2, -0.98), 0.03);
      box(g, 'lamp', 0.3, 0.2, 0.02, T(-0.1, 2.28, -0.86), 0.004);
    },
    /* ligne de batteries : casiers de cellules, table de montage, bras et cadre rouge de haute tension */
    lbat(g, a) {
      box(g, 'white', 2.9, 0.5, 1.5, T(0, 0.28, 0.5), 0.05);
      box(g, 'dark', 2.8, 0.05, 1.4, T(0, 0.56, 0.5), 0.01);
      for (let i = 0; i < 2; i++) {
        const x = -0.72 + i * 1.4;
        box(g, 'raw', 1.05, 0.24, 0.8, T(x, 0.7, 0.55), 0.03);
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < (i ? 2 : 3); k++) cyl(g, 'bleu', 0.085, 0.16, T(x - 0.37 + j * 0.25, 0.88, 0.32 + k * 0.23), 0.085, 12);
        if (i) box(g, 'steel', 0.5, 0.03, 0.8, T(x + 0.26, 0.87, 0.55), 0.006);
      }
      for (let j = 0; j < 3; j++) {
        box(g, 'body', 1.3, 0.05, 0.6, T(-0.7, 0.5 + j * 0.62, -1.1), 0.01);
        for (let i = 0; i < 7; i++) cyl(g, 'bleu', 0.075, 0.36, T(-1.24 + i * 0.18, 0.72 + j * 0.62, -1.1), 0.075, 12);
      }
      for (const x of [-1.38, -0.02]) for (const z of [-1.4, -0.8]) box(g, 'body', 0.06, 2.2, 0.06, T(x, 1.1, z), 0.01);
      arm(g, a, 0.72, -0.85, 'hv', 0.1);
      for (const x of [-1.4, 1.4]) box(g, 'hv', 0.1, 2.5, 0.1, T(x, 1.25, 1.3), 0.02);
      box(g, 'hv', 2.9, 0.1, 0.1, T(0, 2.5, 1.3), 0.02);
      box(g, 'lamp', 2.2, 0.05, 0.16, T(0, 2.42, 1.2), 0.01);
      box(g, 'body2', 0.5, 0.3, 0.03, T(0, 2.7, 1.3), 0.01);
      box(g, 'dark', 0.07, 0.2, 0.035, T(0, 2.7, 1.31, 0, 0, -0.35), 0.004);
    },
    /* atelier de piles : cabine propre, presse qui serre les plaques, bouteilles bleues à côté */
    lpil(g, a) {
      box(g, 'white', 2.9, 0.5, 2.8, T(0, 0.28, 0), 0.05);
      box(g, 'steel', 2.8, 0.05, 2.7, T(0, 0.55, 0), 0.01);
      for (const x of [-1.3, 0.55]) for (const z of [-1.25, 1.25]) box(g, 'white', 0.1, 2.2, 0.1, T(x, 1.6, z), 0.02);
      box(g, 'white', 2.05, 0.3, 2.7, T(-0.38, 2.78, 0), 0.06);
      box(g, 'glass', 1.75, 1.5, 0.03, T(-0.38, 1.75, 1.25), 0.01);
      box(g, 'glass', 1.75, 1.5, 0.03, T(-0.38, 1.75, -1.25), 0.01);
      for (const z of [-0.5, 0.5]) box(g, 'lamp', 1.4, 0.03, 0.14, T(-0.38, 2.61, z), 0.01);
      for (const x of [-0.95, 0.19]) for (const z of [-0.5, 0.5]) cyl(g, 'steel', 0.05, 2.0, T(x, 1.55, z), 0.05, 14);
      for (let i = 0; i < 13; i++) box(g, i % 2 ? 'white' : 'dark', 0.84, 0.04, 0.74, T(-0.38, 0.62 + i * 0.045, 0), 0.004);
      const r = grp(g);
      cyl(r, 'steel', 0.13, 0.7, T(-0.38, 2.35, 0), 0.13, 18);
      box(r, 'bleu', 1.3, 0.16, 1.15, T(-0.38, 1.98, 0), 0.03);
      a.ram = r;
      a.trav = 0.72;
      for (const z of [-0.85, -0.28, 0.29]) {
        cyl(g, 'rec', 0.22, 1.3, T(1.1, 1.22, z), 0.22, 22);
        ball(g, 'rec', 1.1, 1.87, z, 0.22, 0.2, 0.22);
        cyl(g, 'bleu', 0.225, 0.14, T(1.1, 1.5, z), 0.225, 22);
        cyl(g, 'gold', 0.05, 0.14, T(1.1, 2.1, z), 0.05, 12);
      }
      pipe(g, 'bleu', [V(1.1, 2.18, -0.85), V(1.1, 2.3, 0), V(1.1, 2.18, 0.29), V(0.7, 2.2, 0.3), V(0.2, 1.3, 0.3)], 0.03);
      box(g, 'bleu', 0.5, 0.3, 0.03, T(-0.38, 2.78, 1.36), 0.01);
    },
    fin(g, a) {
      box(g, 'dark', 2.9, 0.12, 2.3, T(0, 0.07, 0), 0.02);
      for (const x of [-1.2, 1.2]) for (const z of [-1.25, 1.25]) box(g, 'body2', 0.18, 2.8, 0.18, T(x, 1.4, z), 0.03);
      for (const z of [-1.25, 1.25]) box(g, 'body2', 2.6, 0.2, 0.2, T(0, 2.8, z), 0.03);
      box(g, 'dark', 0.2, 0.22, 2.6, T(0, 2.86, 0), 0.03);
      arm(g, a, -0.6, -1.0, 'body', 0.1);
      arm(g, a, 0.7, 1.0, 'body', 0.1);
      box(g, 'belt', 3.0, 0.4, 0.9, T(0, 0.3, 0), 0.02);
    },
    ctrl(g, a) {
      box(g, 'belt', 3.0, 0.45, 0.95, T(0, 0.27, 0), 0.02);
      for (const z of [-0.85, 0.85]) box(g, 'white', 1.3, 2.1, 0.3, T(0, 1.05, z), 0.06);
      box(g, 'white', 1.3, 0.4, 2.0, T(0, 2.25, 0), 0.08);
      for (let i = 0; i < 3; i++) box(g, 'lamp', 0.1, 0.05, 1.2, T(-0.4 + i * 0.4, 2.03, 0), 0.01);
      box(g, 'dark', 0.6, 0.5, 0.05, T(0, 1.35, 1.02), 0.02);
      box(g, 'glass', 0.5, 0.38, 0.04, T(0, 1.35, 1.05), 0.01);
      cyl(g, 'red', 0.08, 0.16, T(0.4, 2.55, 0.6));
      cyl(g, 'body2', 0.08, 0.16, T(0.1, 2.55, 0.6));
    },
    exp(g, a) {
      quai(g, a, 2.9, 1.1, 2.2, 0.98, 2.6);
    },
    expg(g, a) {
      quai(g, a, 4.5, 2.3, 4.3, 1.75, 3.3);
    },
    elec(g, a) {
      box(g, 'dark', 2.6, 0.18, 1.9, T(0, 0.1, 0), 0.03);
      box(g, 'body', 1.5, 1.1, 1.3, T(-0.45, 0.75, 0), 0.07);
      cyl(g, 'copper', 0.5, 0.95, T(0.75, 0.75, 0, 0, 0, H));
      cyl(g, 'dark', 0.1, 1.5, T(-0.8, 1.9, 0.3));
      const f = grp(g, T(-1.24, 0.8, 0));
      for (let i = 0; i < 6; i++)
        box(f, 'body2', 0.04, 0.42, 0.13, T(0, Math.cos(i * 1.047) * 0.24, Math.sin(i * 1.047) * 0.24, i * 1.047, 0.5), 0.01);
      a.spin2 = f;
      for (let i = 0; i < 5; i++) box(g, 'dark', 0.9, 0.04, 0.03, T(-0.4, 0.5 + i * 0.14, 0.66), 0.004);
    },
  };
  /* poste d'expédition : tapis à rouleaux, portique qui contrôle, table de sortie. T0 : côté, wr : largeur des rouleaux, zp : demi-ouverture du portique */
  function quai(g, a, T0, wr, zz, zp, h) {
    const L = T0 - 0.2,
      h2 = T0 / 2;
    box(g, 'dark', T0, 0.1, T0, T(0, 0.05, 0), 0.02);
    for (const z of [-1, 1])
      for (let i = 0, n = Math.round(T0 / 0.32); i < n; i++)
        box(g, i % 2 ? 'dark' : 'body2', 0.32, 0.014, 0.14, T(-h2 + 0.16 + i * 0.32, 0.108, z * (h2 - 0.09)), 0.002);
    box(g, 'dark', L, 0.34, wr, T(0, 0.24, 0), 0.03);
    box(g, 'belt', L - 0.08, 0.03, wr - 0.16, T(0, 0.42, 0), 0.005);
    const ro = (a.rouleaux = []),
      nr = Math.round(L / 0.34);
    for (let i = 0; i < nr; i++) {
      const q = grp(g, T(-L / 2 + 0.15 + (i * (L - 0.3)) / (nr - 1), 0.425, 0));
      cyl(q, 'steel', 0.06, wr - 0.14, T(0, 0, 0, H), 0.06, 12);
      box(q, 'dark', 0.02, 0.121, wr - 0.2, T(0, 0, 0), 0.002);
      ro.push(q);
    }
    for (const z of [-1, 1]) box(g, 'body2', L, 0.09, 0.06, T(0, 0.47, z * (wr / 2 + 0.01)), 0.01);
    for (const z of [-1, 1]) {
      box(g, 'body', 0.26, h - 0.1, 0.26, T(-0.15, h / 2, z * (zp + 0.06)), 0.04);
      box(g, 'dark', 0.34, 0.12, 0.34, T(-0.15, 0.16, z * (zp + 0.06)), 0.02);
    }
    box(g, 'body', 0.32, 0.3, zp * 2 + 0.4, T(-0.15, h, 0), 0.05);
    const w = zp * 2 - 0.2,
      sc = (a.scan = grp(g, T(-0.15, h - 0.3, 0)));
    a.sh = h - 0.35;
    box(sc, 'dark', 0.14, 0.1, w, T(0, 0, 0), 0.02);
    box(sc, 'scan', 0.05, 0.025, w - 0.08, T(0, -0.06, 0), 0.004);
    a.rai = grp(g, T(-0.15, h / 2 + 0.1, 0));
    box(a.rai, 'scanv', 0.012, h - 0.7, w - 0.08, T(0, 0, 0), 0.001);
  }
  function arm(g, a, x, z, role, y = 0.3) {
    cyl(g, 'dark', 0.34, y + 0.2, T(x, y / 2, z));
    const r = grp(g, T(x, y + 0.1, z));
    cyl(r, role, 0.26, 0.3, T(0, 0.15, 0));
    const u = grp(r, T(0, 0.35, 0));
    box(u, role, 0.2, 1.0, 0.22, T(0, 0.45, 0), 0.05);
    cyl(u, 'dark', 0.15, 0.3, T(0, 0, 0, H));
    cyl(u, 'dark', 0.13, 0.28, T(0, 0.95, 0, H));
    const f = grp(u, T(0, 0.95, 0));
    box(f, role, 0.16, 0.75, 0.17, T(0, 0.36, 0), 0.04);
    cyl(f, 'metal', 0.07, 0.22, T(0, 0.82, 0));
    box(f, 'dark', 0.05, 0.16, 0.04, T(-0.05, 0.96, 0), 0.01);
    box(f, 'dark', 0.05, 0.16, 0.04, T(0.05, 0.96, 0), 0.01);
    (a.arms ??= []).push({ r, u, f, s: z > 0 ? -1 : 1 });
  }
  /* ouvriers : dessinés par lots, chacun à la place que lui donne la simulation */
  /* camion au quai : il recule, charge ou décharge, puis s'en va */
  function camion(S2, F, evs, dt, t, set) {
    const Q = (S2.cams ??= []);
    const ease = (x) => x * x * (3 - 2 * x),
      used = new Set();
    for (const v of evs) {
      let q = Q.find((q) => q.id == v.id);
      if (!q) {
        q =
          Q.find((q) => !q.id && !used.has(q)) ||
          (Q.length < 3
            ? (() => {
                const g = World.vehicle(S2.scene, 'cam', set);
                g.rider && (g.rider.visible = true);
                g.stand && (g.stand.visible = false);
                const o = { g };
                Q.push(o);
                return o;
              })()
            : null);
        if (!q) continue;
        q.id = v.id;
      }
      used.add(q);
      const c = S2.cell(v.e.x + 0.5, v.e.y + 0.5),
        W = S2.W / 2,
        D = S2.D / 2,
        dr = W - c.x,
        df = D - c.z,
        cote = dr <= df,
        k = 1.25,
        long = (q.g.L || 6) * k,
        p = cote ? V(W + 1 + long / 2, 0, c.z) : V(c.x, 0, D + 1 + long / 2),
        dir = cote ? [1, 0] : [0, 1],
        far = (1 - ease(Math.min(1, Math.max(0, v.in)))) * 34 + ease(Math.min(1, Math.max(0, v.out))) * 34;
      q.g.visible = true;
      q.g.scale.setScalar(k);
      q.g.position.set(p.x + dir[0] * far, -0.3, p.z + dir[1] * far);
      q.g.rotation.y = cote ? 0 : -H;
      const mv = v.in < 1 || v.out > 0;
      for (const w of q.g.wheels || []) if (mv) w.rotation.z -= dt * (v.out > 0 ? 6 : -5);
      const gv = Fac.grand(v.k),
        n = Math.min(gv ? 1 : 8, v.n),
        dist = Math.hypot(p.x - c.x, p.z - c.z);
      for (let i = 0; i < n; i++) {
        const z = Math.min(1, Math.max(0, v.f * n - i));
        const a = v.sens > 0 ? z : 1 - z;
        if ((v.sens > 0 && a <= 0) || (v.sens < 0 && a <= 0)) continue;
        const bx = q.g.position.x + dir[0] * (-long * 0.33 + (i >> 1) * 0.72) + (cote ? 0 : ((i % 2) - 0.5) * 0.9),
          bz = q.g.position.z + dir[1] * (-long * 0.33 + (i >> 1) * 0.72) + (cote ? ((i % 2) - 0.5) * 0.9 : 0),
          by = 1.12 * k - 0.3 + 0.06;
        if (a >= 1 || dist > 9) {
          if (a > 0.5) S2.item(v.k, bx, by, bz, 0);
        } else {
          const e = ease(a);
          S2.item(v.k, c.x + (bx - c.x) * e, 0.55 + (by - 0.55) * e + Math.sin(e * Math.PI) * 1.1, c.z + (bz - c.z) * e, e * 2);
        }
      }
    }
    for (const q of Q)
      if (!used.has(q)) {
        q.id = null;
        q.g.visible = false;
      }
  }
  function crew(S2, F, dt, t) {
    for (const a of F.acc || []) {
      const c = S2.cell(a.x, a.y);
      S2.item('_sos', c.x, 0, c.z, 0.4);
      for (const q of [-1, 1]) S2.item('_con', c.x + q * 0.62, 0, c.z + 0.5, 0);
    }
    const C = (S2.folk ??= World.folk(S2.scene, 60)),
      T = Fac.crew(F);
    C.begin();
    T.L.forEach((w, i) => {
      const c = S2.cell(w.x, w.y);
      w.px ??= c.x;
      w.pz ??= c.z;
      let a = w.ry ?? 0,
        pose = 0,
        ox = 0,
        oz = 0;
      if (w.st == 'work' && w.at) {
        const s = Fac.size(w.at.k),
          m = S2.cell(w.at.x + (s - 1) / 2, w.at.y + (s - 1) / 2);
        a = Math.atan2(-(m.z - c.z), m.x - c.x);
        pose = w.at.run || w.r == 'mt' ? 2 : 0;
        if (w.r == 'mt') {
          const s1 = Fac.size(w.at.k),
            m1 = S2.cell(w.at.x + (s1 - 1) / 2, w.at.y + (s1 - 1) / 2);
          S2.item('_cai', c.x + Math.sin(a) * 0.55, 0, c.z + Math.cos(a) * 0.55, a);
          for (const q of [-1, 1]) S2.item('_con', m1.x + q * 1.5, 0, m1.z + 1.5, 0);
        }
        ox = Math.cos(a) * 0.38;
        oz = -Math.sin(a) * 0.38;
      } else if (w.mv && w.dx != null) a = Math.atan2(-w.dy, w.dx);
      else if (w.fx) {
        const s = Fac.size(w.fx.k),
          m = S2.cell(w.fx.x + (s - 1) / 2, w.fx.y + (s - 1) / 2);
        a = Math.atan2(-(m.z - c.z), m.x - c.x);
      }
      /* deux ouvriers sur la même case se décalent chacun de leur côté */
      if (!w.ag && w.st != 'work') {
        ox += Math.sin(i * 2.4) * 0.3;
        oz += Math.cos(i * 2.4) * 0.3;
      }
      const k = Math.min(1, dt * 12);
      w.px += (c.x + ox - w.px) * k;
      w.pz += (c.z + oz - w.pz) * k;
      w.ry = (w.ry ?? a) + Math.atan2(Math.sin(a - (w.ry ?? a)), Math.cos(a - (w.ry ?? a))) * Math.min(1, dt * 9);
      const has = w.st == 'put' && w.c?.length,
        fx = Math.cos(w.ry),
        fz = -Math.sin(w.ry);
      const dv = has && Fac.vd(w.c[0].k);
      if (w.ag) {
        S2.item('_agv', w.px, 0, w.pz, w.ry);
        if (dv) S2.item(w.c[0].k, w.px, dv[1] > 2.6 ? 0.3 : 0.34, w.pz, w.ry);
        else if (has)
          for (let j = 0; j < Math.min(4, w.c.length); j++)
            S2.item(w.c[j].k, w.px + (j % 2 ? 0.22 : -0.12) * fx, 0.33 + (j >> 1) * 0.3, w.pz + (j % 2 ? 0.22 : -0.12) * fz, w.ry);
        return;
      }
      const big = has && w.c.length > 1;
      if (w.p?.se) S2.item('_cas', w.px, 0, w.pz, w.ry);
      C.add(w.px, 0, w.pz, w.ry, i, w.st == 'work' ? t * 5 + i : w.wk * 5.2, w.mv ? 1 : 0, has && !big ? 1 : has ? 1 : pose);
      if (dv) S2.item(w.c[0].k, w.px + fx * (dv[1] / 2 + 0.4), 0, w.pz + fz * (dv[1] / 2 + 0.4), w.ry);
      else if (has) {
        const y = big ? 0.16 : 0.86,
          o = big ? 0.82 : 0.52;
        if (big) S2.item('_dia', w.px + fx * 0.62, 0, w.pz + fz * 0.62, w.ry);
        for (let j = 0; j < Math.min(3, w.c.length); j++) S2.item(w.c[j].k, w.px + fx * o, y + j * 0.34, w.pz + fz * o, w.ry + (big ? 0 : H));
      }
    });
    C.end();
  }
  /* ce qui est rangé se voit */
  function stored(S2, e, g) {
    const a = g.rotation.y,
      at = (x, y, z, k, r = 0) =>
        S2.item(k, g.position.x + Math.cos(a) * x + Math.sin(a) * z, y, g.position.z - Math.sin(a) * x + Math.cos(a) * z, a + r);
    if (e.k == 'pal') {
      const n = Math.ceil(e.n / 5);
      for (let i = 0; i < n; i++)
        at((i % 4 < 2 ? -0.72 : 0.72) + ((i >> 2) % 2) * 0.06, 0.17 + (i >> 2) * 0.32, i % 2 ? 0.72 : -0.72, e.m, ((i * 7) % 3) * 0.12);
    } else if (e.out?.some((o) => Fac.grand(o.k))) {
      const L = e.out.slice(0, e.k == 'rac' ? 4 : e.k == 'bac' ? 1 : 2),
        d = Fac.vd(L[0].k) || [1, 3.7, 1.7, 1.5];
      L.forEach((o, i) => at(0, 0.2 + (e.k == 'rac' ? i : i) * (Math.max(1.4, d[3]) + 0.25), 0, o.k, 0));
      if (L.length > 1) for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) at(x, 0, z, '_pil');
      L.forEach((o, i) => at(0, 0.12 + i * (Math.max(1.4, d[3]) + 0.25), 0, '_pla'));
    } else if (e.k == 'rac')
      e.out.slice(0, 32).forEach((o, i) => at(-1.02 + (i % 4) * 0.68, 0.4 + (i >> 3) * 0.85, (i >> 2) % 2 ? 0.45 : -0.45, o.k, H));
    else if (e.k == 'bac') e.out.slice(0, 4).forEach((o, i) => at(i % 2 ? 0.27 : -0.27, 0.38 + (i >> 1) * 0.25, 0, o.k, H));
    else e.out.slice(0, 12).forEach((o, i) => at(-1.0 + (i % 4) * 0.62, 0.52 + (i >> 3) * 0.4, (i >> 2) % 2 ? 0.6 : -0.6, o.k, H));
  }
  function machine(k, state) {
    const g = new THREE.Group(),
      b = grp(g),
      a = {};
    World.setOwn(2 + state);
    B[k](b, a);
    if (World.TK.opti && Fac.K[k]?.o) {
      bar(b, 'dark', V(1.32, 0, -1.32), V(1.32, 2.1, -1.32), 0.035);
      box(b, 'white', 0.3, 0.15, 0.16, T(1.18, 2.08, -1.2, 0, 0.7, -0.5), 0.03);
      cyl(b, 'dark', 0.05, 0.08, T(1.06, 1.98, -1.08, 0, 0.7, H - 0.5), 0.05, 14);
      box(b, 'lampr', 0.04, 0.04, 0.04, T(1.3, 2.2, -1.32), 0.01);
    }
    if (World.TK.maint && Fac.K[k]?.o) {
      cyl(b, 'gold', 0.09, 0.26, T(-1.34, 0.13, 1.34), 0.06, 14);
      cyl(b, 'red', 0.03, 0.08, T(-1.34, 0.3, 1.34), 0.02, 10);
    }
    if (World.TK.batt && k == 'sol')
      for (let i = 0; i < 3; i++) {
        box(b, 'bleu', 0.36, 0.42, 0.3, T(-0.42 + i * 0.42, 0.23, 1.05), 0.03);
        for (const o of [-0.09, 0.09]) cyl(b, 'gold', 0.025, 0.05, T(-0.42 + i * 0.42 + o, 0.46, 1.05));
      }
    World.setOwn(0);
    bake(g);
    g.userData.a = a;
    return g;
  }
  function wear(g, s) {
    g.traverse((m) => {
      const a = m.geometry?.attributes.ow;
      if (a) {
        a.array.fill(2 + s);
        a.needsUpdate = true;
      }
    });
  }
  /* p = avancement 0..1 du cycle, t = temps */
  function animate(g, p, t, dt, run) {
    const a = g.userData.a;
    if (a.ram) {
      const d = p > 0.6 ? Math.sin(((p - 0.6) / 0.4) * Math.PI) : 0;
      a.ram.position.y = -d * (a.trav || 0.95);
    }
    if (a.spin && run) a.spin.rotation.x += dt * 11;
    if (a.spin2 && run) a.spin2.rotation.x += dt * 14;
    if (a.slide) {
      a.slide.position.x = run ? Math.sin(p * Math.PI * 6) * 0.8 : 0;
    }
    if (a.ladle) {
      a.ladle.rotation.z = p > 0.7 ? -Math.sin(((p - 0.7) / 0.3) * Math.PI) * 0.9 : 0;
      a.ladle.position.y = 1.6 + Math.sin(p * Math.PI) * 0.3;
    }
    if (a.arms)
      a.arms.forEach((q, i) => {
        const w = run ? Math.sin(p * Math.PI * 4 + i * 2) : 0;
        q.r.rotation.y = q.s * (H * -1 + 0.5) + w * 0.7;
        q.u.rotation.z = -0.35 - 0.35 * Math.abs(w);
        q.f.rotation.z = -1.35 + 0.5 * Math.sin(p * Math.PI * 6 + i);
      });
  }
  return { camion, lignes, fleche, CS, ITEMS, scene, crew, stored, machine, wear, animate };
})();
