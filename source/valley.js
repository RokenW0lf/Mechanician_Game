/* La vallée : un monde ouvert où l'on conduit librement. Relief calculé, routes, villages, circulation. */
const Valley = (() => {
  const { V, T, grp, box, cyl, bar, ball, bake, mats, std, px, N1, N2, N3, mix, cl } = World,
    H = Math.PI / 2,
    PI = Math.PI,
    HW = 3.4;
  let sd = 97;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    X0 = -820,
    X1 = 980,
    Z0 = -660,
    Z1 = 780;
  const ROADS = [
    {
      n: 'nationale',
      w: HW,
      loop: 1,
      P: [
        [0, 0],
        [130, -30],
        [260, -40],
        [400, -10],
        [530, 40],
        [660, 120],
        [715, 240],
        [690, 370],
        [600, 480],
        [480, 545],
        [350, 560],
        [230, 535],
        [110, 520],
        [0, 480],
        [-70, 390],
        [-100, 280],
        [-95, 170],
        [-60, 70],
      ],
    },
    {
      n: 'ouest',
      w: HW,
      P: [
        [-95, 170],
        [-200, 125],
        [-330, 120],
        [-460, 150],
        [-570, 225],
        [-640, 330],
        [-650, 440],
        [-600, 545],
        [-500, 610],
        [-370, 630],
        [-240, 612],
        [-120, 575],
        [0, 480],
      ],
    },
    {
      n: 'col',
      w: HW,
      P: [
        [530, 40],
        [600, -60],
        [690, -150],
        [800, -230],
        [850, -340],
        [800, -455],
        [690, -530],
        [560, -530],
        [450, -470],
        [385, -375],
        [330, -260],
        [285, -140],
        [260, -40],
      ],
    },
    {
      n: 'chemin',
      w: 2.6,
      dirt: 1,
      P: [
        [-330, 120],
        [-400, 20],
        [-425, -90],
        [-385, -200],
        [-290, -275],
        [-170, -300],
        [-60, -265],
        [25, -190],
        [50, -95],
        [0, 0],
      ],
    },
  ];
  const PLACES = [
    { id: 'garage', n: 'Ton garage', x: 14, z: 13 },
    { id: 'gare', n: 'La gare de Mirefleur', x: 545, z: 52, r: 0 },
    { id: 'marche', n: 'Le marché de Vauzelle', x: 350, z: 572 },
    { id: 'refuge', n: 'Le refuge du col', x: 812, z: -470 },
    { id: 'carriere', n: 'La carrière Meunier', x: -655, z: 452 },
    { id: 'ferme', n: 'La ferme Ollier', x: -398, z: -212 },
    { id: 'moulin', n: 'Le moulin', x: -206, z: 112 },
    { id: 'casse', n: 'La casse', x: 392, z: -388 },
  ];
  const hash = (x, z) => {
      const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
      return s - Math.floor(s);
    },
    vn = (x, z) => {
      const i = Math.floor(x),
        j = Math.floor(z);
      let a = x - i,
        b = z - j;
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
    };
  const G = (x, z, a, b, s) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * s * s));
  const base = (x, z) =>
    12 +
    64 * G(x, z, 690, -370, 235) +
    26 * G(x, z, -560, 520, 210) +
    20 * G(x, z, -200, -420, 190) +
    9 * Math.sin(x / 210 + 1) * Math.cos(z / 190) +
    24 * cl(Math.max(Math.abs(x - 80) / 900, Math.abs(z - 60) / 720), 0.82, 1.05) * 2;
  let W = null;
  function build() {
    if (W) return W;
    const pos = [],
      roads = ROADS.map((r) => {
        const c = new THREE.CatmullRomCurve3(
            r.P.map(([x, z]) => V(x, 0, z)),
            !!r.loop,
            'centripetal',
          ),
          L = c.getLength(),
          N = Math.round(L / 3),
          p = c.getSpacedPoints(N);
        p.forEach((q) => (q.y = base(q.x, q.z)));
        const t = p.map((q, i) =>
          p[Math.min(N, i + 1)]
            .clone()
            .sub(p[Math.max(0, i - 1)])
            .setY(0)
            .normalize(),
        );
        return { ...r, L, N, p, t };
      });
    // distance à la route, sur une grille
    const S = 9,
      nx = Math.ceil((X1 - X0) / S) + 1,
      nz = Math.ceil((Z1 - Z0) / S) + 1,
      D = new Float32Array(nx * nz).fill(400);
    for (const r of roads)
      r.p.forEach((q, k) => {
        if (k % 2) return;
        const R = 7,
          i0 = Math.round((q.x - X0) / S),
          j0 = Math.round((q.z - Z0) / S);
        for (let j = Math.max(0, j0 - R); j <= Math.min(nz - 1, j0 + R); j++)
          for (let i = Math.max(0, i0 - R); i <= Math.min(nx - 1, i0 + R); i++) {
            const d = Math.hypot(X0 + i * S - q.x, Z0 + j * S - q.z) - r.w;
            if (d < D[j * nx + i]) D[j * nx + i] = d;
          }
      });
    const dist = (x, z) => {
      const u = Math.min(nx - 1.001, Math.max(0, (x - X0) / S)),
        v = Math.min(nz - 1.001, Math.max(0, (z - Z0) / S)),
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j;
      return (D[j * nx + i] * (1 - a) + D[j * nx + i + 1] * a) * (1 - b) + (D[(j + 1) * nx + i] * (1 - a) + D[(j + 1) * nx + i + 1] * a) * b;
    };
    const h0 = (x, z) => {
      const d = dist(x, z),
        k = cl(d, 13, 75);
      return base(x, z) - 0.5 * cl(d, 2, 12) + (k > 0 ? k * (vn(x / 74, z / 74) - 0.42) * 15 + k * (vn(x / 27, z / 27) - 0.5) * 2.2 : 0);
    };
    // le sol qu'on voit : les triangles du terrain, pas la formule
    const Hh = new Float32Array(nx * nz),
      Hv = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        Hh[k] = h0(X0 + i * S, Z0 + j * S);
        Hv[k] = Hh[k] - (D[k] < 1.5 ? 0.22 : 0);
      }
    const h = (x, z) => {
      const u = Math.min(nx - 1.001, Math.max(0, (x - X0) / S)),
        v = Math.min(nz - 1.001, Math.max(0, (z - Z0) / S)),
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        o = j * nx + i;
      return a + b < 1
        ? Hv[o] * (1 - a - b) + Hv[o + 1] * a + Hv[o + nx] * b
        : Hv[o + nx + 1] * (a + b - 1) + Hv[o + 1] * (1 - b) + Hv[o + nx] * (1 - a);
    };
    // surface exacte sous les roues : point le plus proche parmi les tronçons voisins
    const cell = new Map();
    roads.forEach((r, ri) =>
      r.p.forEach((q, k) => {
        const c = Math.floor(q.x / 24) + ',' + Math.floor(q.z / 24);
        (cell.get(c) || cell.set(c, []).get(c)).push([ri, k]);
      }),
    );
    const seg = (r, k, x, z) => {
      let b = 1e9;
      for (const i of [k - 1, k]) {
        let p = r.p[i],
          q = r.p[i + 1];
        if (r.loop) {
          p ??= r.p[r.N - 1];
          q ??= r.p[1];
        }
        if (!p || !q) continue;
        const dx = q.x - p.x,
          dz = q.z - p.z,
          l = dx * dx + dz * dz;
        if (l < 1e-6) continue;
        const f = Math.min(1, Math.max(0, ((x - p.x) * dx + (z - p.z) * dz) / l));
        b = Math.min(b, Math.hypot(p.x + dx * f - x, p.z + dz * f - z));
      }
      return b;
    };
    /* d : distance exacte à l'axe de la route. À un carrefour, le bitume passe avant la terre */
    const nearRoad = (x, z) => {
      const a = Math.floor(x / 24),
        b = Math.floor(z / 24),
        B = new Map();
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++)
          for (const [ri, k] of cell.get(a + i + ',' + (b + j)) || []) {
            const q = roads[ri].p[k],
              d = (q.x - x) ** 2 + (q.z - z) ** 2,
              o = B.get(ri);
            if (!o || d < o[1]) B.set(ri, [k, d]);
          }
      let best = null,
        bs = 1e9;
      for (const [ri, [k]] of B) {
        const r = roads[ri],
          d = seg(r, k, x, z),
          e = d - r.w,
          sc = e < 0.4 ? (r.dirt ? -50 : -100) + e : e;
        if (sc < bs) {
          bs = sc;
          best = { r, k, d };
        }
      }
      return best;
    };
    const onRoad = (x, z, m = 0.45) => {
      const q = nearRoad(x, z);
      return q && q.d < q.r.w + m ? q : null;
    };
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xc3d2d8, 110, 640);
    const sky = Roads.mkSky();
    scene.add(sky);
    const C = [0x7f8d45, 0xc0a650, 0x64813f, 0xcdb465, 0x74873f, 0x8f7a4a].map((c) => new THREE.Color(c)),
      rock = new THREE.Color(0x8b8478),
      fid = (x, z) => Math.abs(Math.floor((x + z * 0.3) / 92) * 3 + Math.floor((z - x * 0.2) / 78) * 2) % 6;
    {
      const CH = 5,
        gx = Math.ceil(nx / CH),
        gz = Math.ceil(nz / CH),
        mat = Roads.land(std({ vertexColors: true, roughness: 1, color: 0xdedcce }), 'g');
      for (let cj = 0; cj < CH; cj++)
        for (let ci = 0; ci < CH; ci++) {
          const a = ci * gx,
            b = cj * gz,
            w = Math.min(gx, nx - 1 - a),
            d = Math.min(gz, nz - 1 - b);
          if (w < 1 || d < 1) continue;
          const P = [],
            Nn = [],
            U = [],
            K = [],
            I = [];
          for (let j = 0; j <= d; j++)
            for (let i = 0; i <= w; i++) {
              const p = a + i,
                q = b + j,
                x = X0 + p * S,
                z = Z0 + q * S,
                at = (m, n) => Hh[Math.min(nz - 1, Math.max(0, n)) * nx + Math.min(nx - 1, Math.max(0, m))];
              P.push(x, at(p, q) - (D[q * nx + p] < 1.5 ? 0.22 : 0), z);
              const n = V(at(p - 1, q) - at(p + 1, q), 2 * S, at(p, q - 1) - at(p, q + 1)).normalize();
              Nn.push(n.x, n.y, n.z);
              U.push(x / 9, z / 9);
              const c = C[fid(x, z)].clone().lerp(rock, cl(1 - n.y, 0.05, 0.16) * 0.8 + cl(at(p, q), 60, 78) * 0.6),
                k = 0.84 + Roads.nz(x * 2, z * 2) * 0.34;
              K.push(c.r * k, c.g * k, c.b * k);
              if (i < w && j < d) {
                const o = j * (w + 1) + i;
                I.push(o, o + w + 1, o + 1, o + 1, o + w + 1, o + w + 2);
              }
            }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
          g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
          g.setIndex(I);
          const m = new THREE.Mesh(g, mat);
          m.receiveShadow = true;
          scene.add(m);
        }
    }
    const asph = Roads.wetM({
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        map: px(
          64,
          (i, x) => {
            const u = Math.abs(x / 63 - 0.5),
              v = 110 + cl(Math.abs(u - 0.24), 0.07, 0) * -9;
            return [v, v * 0.985, v * 0.95];
          },
          1,
        ),
      }),
      dirt = Roads.land(
        std({
          roughness: 1,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
          map: px(
            64,
            (i, x) => {
              const u = Math.abs(x / 63 - 0.5),
                rut = cl(Math.abs(u - 0.24), 0.12, 0.04);
              let c = mix([140, 118, 82], [120, 132, 70], cl(0.09 - u, 0, 0.06) * 0.8);
              c = mix(c, [118, 96, 66], rut * 0.6);
              return mix([116, 118, 74], c, cl(Math.min(x, 63 - x) / 64, 0.03, 0.12));
            },
            1,
          ),
        }),
        'g',
      );
    for (const r of roads) {
      const M = 5,
        P = [],
        U = [],
        I = [];
      for (let i = 0; i <= r.N; i++) {
        const p = r.p[i],
          t = r.t[i];
        for (let j = 0; j < M; j++) {
          const u = ((j / (M - 1)) * 2 - 1) * r.w,
            x = p.x - t.z * u,
            z = p.z + t.x * u;
          P.push(x, base(x, z) + (r.dirt ? 0.02 : 0.06) + (1 - (u / r.w) ** 2) * 0.03, z);
          U.push(j / (M - 1), (i * 3) / (r.w * 2));
          if (i < r.N && j < M - 1) {
            const a = i * M + j;
            I.push(a, a + 1, a + M, a + 1, a + M + 1, a + M);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, r.dirt ? dirt : asph);
      m.receiveShadow = true;
      scene.add(m);
    }
    // plantations, par secteurs pour ne dessiner que ce qui est en vue
    const sect = new Map(),
      inst = (geo, mat, L, sh) => {
        const by = new Map();
        for (const e of L) {
          const k = Math.floor((e[0] - X0) / 300) + ',' + Math.floor((e[2] - Z0) / 300);
          (by.get(k) || by.set(k, []).get(k)).push(e);
        }
        for (const l of by.values()) {
          const m = new THREE.InstancedMesh(geo, mat, l.length),
            o = new THREE.Object3D(),
            c = new THREE.Color();
          l.forEach((e, i) => {
            o.position.set(e[0], e[1], e[2]);
            o.scale.set(e[3], e[4], e[3]);
            o.rotation.set(0, e[5] || 0, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
            if (e[6]) m.setColorAt(i, c.set(e[6]));
          });
          m.castShadow = !!sh;
          m.receiveShadow = !!sh;
          m.computeBoundingSphere();
          scene.add(m);
        }
      };
    const sol = [],
      hsh = new Map(),
      solid = (o) => {
        sol.push(o);
        const R = Math.ceil((o.r || Math.hypot(o.w, o.d)) / 20) + 1,
          a = Math.floor(o.x / 20),
          b = Math.floor(o.z / 20);
        for (let i = -R; i <= R; i++)
          for (let j = -R; j <= R; j++) {
            const k = a + i + ',' + (b + j);
            (hsh.get(k) || hsh.set(k, []).get(k)).push(o);
          }
      },
      clear = (x, z, r) => PLACES.every((p) => Math.hypot(p.x - x, p.z - z) > 30) && !sol.some((o) => o.w && Math.hypot(o.x - x, o.z - z) < r);
    // maisons
    const vil = [],
      PX2 = {};
    let hi = 0;
    const housePart = new Map(),
      vg = (x, z) => {
        const k = Math.floor((x - X0) / 320) + ',' + Math.floor((z - Z0) / 320);
        if (!housePart.has(k)) housePart.set(k, grp(scene));
        return housePart.get(k);
      };
    function house(x, z, a, w, d, ht, role) {
      const vil = vg(x, z),
        A9 = Roads.assise(vil, h, x, z, a, w, d, 2.8),
        y = A9.y - 0.45,
        M = (px, py, pz, q = 0) => T(x, y, z, 0, a, 0).multiply(T(px, py, pz, 0, 0, q)),
        sh = ['shut', 'shut2', 'shut3'][hi++ % 3],
        an = role == 'hangar' ? 0.3 : 0.62,
        wl = role == 'hangar' ? 'body' : 'wallx';
      ht += 0.8;
      box(vil, wl, w, ht, d, M(0, ht / 2, 0), 0.04);
      const sl = w / 2 + 0.5;
      for (const k of [-1, 1])
        box(
          vil,
          role == 'hangar' ? 'steel' : 'tile',
          sl / Math.cos(an) + 0.15,
          0.16,
          d + 0.8,
          M((k * sl) / 2, ht + (sl * Math.tan(an)) / 2 - 0.16, 0, -k * an),
          0.03,
        );
      const q = new THREE.Shape();
      q.moveTo(-w / 2, 0);
      q.lineTo(w / 2, 0);
      q.lineTo(0, (w / 2) * Math.tan(an));
      World.put(vil, wl, new THREE.ExtrudeGeometry(q, { depth: d - 0.06, bevelEnabled: false }).translate(0, 0, -d / 2 + 0.03), M(0, ht - 0.02, 0));
      if (role == 'hangar') {
        for (const f of [-1, 1]) A9.porte(f, 0, 3.8, 1);
        for (const f of [-1, 1]) box(vil, 'dark', 0.12, 3.2, 3.6, M((f * w) / 2, 1.9, 0), 0.03);
        for (const f of [-1, 1]) box(vil, 'dark', 3.6, 3.2, 0.12, M(0, 1.9, (f * d) / 2), 0.03);
      } else
        for (const f of [-1, 1])
          for (let i = 0; i < Math.floor(d / 2.6); i++)
            for (let j = 0; j < Math.floor((ht - 0.8) / 2.4); j++) {
              const zz = -d / 2 + 1.4 + i * 2.6;
              if (!j && i == 1) {
                A9.porte(f, zz);
                box(vil, sh, 0.1, 2.1, 0.95, M((f * w) / 2, 1.5, zz), 0.02);
                continue;
              }
              box(vil, 'win', 0.08, 1.15, 0.85, M((f * w) / 2, 2.3 + j * 2.5, zz), 0.02);
              for (const e of [-0.64, 0.64]) box(vil, sh, 0.1, 1.2, 0.38, M(f * (w / 2 + 0.03), 2.3 + j * 2.5, zz + e), 0.02);
            }
      if (role != 'hangar') box(vil, 'wallx', 0.6, 1.3, 0.6, M(w * 0.22, ht + w * 0.32, d * 0.25), 0.03);
      solid({ x, z, a, w: w / 2 + 0.3, d: d / 2 + 0.3 });
      return M;
    }
    const along = (ri, k, side, off, w, d, ht) => {
      const r = roads[ri],
        p = r.p[Math.min(r.N, Math.max(0, k))],
        t = r.t[Math.min(r.N, Math.max(0, k))],
        x = p.x - t.z * side * (r.w + off + w / 2),
        z = p.z + t.x * side * (r.w + off + w / 2);
      if (
        dist(x, z) < w / 2 + 1 ||
        !clear(x, z, 13) ||
        ((q) => Math.max(...q) - Math.min(...q) > 2.7)(
          [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([a, b]) => h(x + a * w * 0.6, z + b * d * 0.6)),
        )
      )
        return;
      house(x, z, Math.atan2(t.x, t.z), w, d, ht);
    };
    mats.wallx ??= World.proc('crepi', 1);
    mats.tile ??= Roads.land(
      std({
        color: 0xffffff,
        roughness: 0.95,
        map: px(
          128,
          (i, x, y) => {
            const k = (y % 32 < 5 ? 0.55 : 1) * (x % 32 < 3 ? 0.72 : 1) * (0.72 + N2[i] * 0.55);
            return [168 * k, 88 * k, 60 * k];
          },
          0.8,
        ),
      }),
      'h',
    );
    for (const [k, c] of [
      ['shut', 0x5c7a80],
      ['shut2', 0x7d5a3a],
      ['shut3', 0x6c7f58],
    ])
      mats[k] ??= std({ color: c, roughness: 0.8 });
    const nr = (x, z) => {
      const q = nearRoad(x, z);
      return [roads.indexOf(q.r), q.k];
    };
    for (const [x, z, n] of [
      [545, 60, 9],
      [350, 560, 12],
      [40, -10, 7],
      [-206, 122, 5],
      [-640, 440, 4],
      [120, 522, 5],
      [690, 370, 4],
    ]) {
      const [ri, k] = nr(x, z);
      for (let i = 0; i < n; i++)
        along(ri, k + Math.round((i - n / 2) * 5.6 + rnd() * 2), i % 2 ? 1 : -1, 2.6 + rnd() * 2, 6.5 + rnd() * 2, 8 + rnd() * 5, i % 3 ? 5 : 3);
    }
    // lieux
    house(14 + 9, 24, 0.1, 11, 13, 3.4, 'hangar');
    house(560, 74, -0.4, 9, 20, 4);
    house(368, 590, 1.6, 12, 16, 3.6, 'hangar');
    house(826, -484, 0.8, 9, 13, 4.5);
    house(-676, 462, 1.2, 10, 14, 4.2, 'hangar');
    house(-414, -222, 1.1, 9, 18, 4.4);
    house(-222, 98, 0.4, 8, 9, 6.5);
    house(406, -404, 0.6, 9, 12, 3.4, 'hangar');
    mats.rockm ??= std({ color: 0xa39a88, roughness: 1 });
    const deco = grp(scene);
    {
      const y = (x, z) => h(x, z); // carrière, casse, moulin, église
      for (let i = 0; i < 9; i++) {
        const x = -690 + rnd() * 26,
          z = 480 + rnd() * 30;
        ball(deco, 'rockm', x, y(x, z) + 0.3, z, 2 + rnd() * 2, 1.4 + rnd(), 2 + rnd() * 2);
      }
      for (let i = 0; i < 14; i++) {
        const x = 412 + (i % 5) * 3.2,
          z = -384 + ((i / 5) | 0) * 4,
          c = ['red', 'body', 'body2', 'steel'][i % 4];
        box(deco, c, 1.5, 0.7, 3.4, T(x, y(x, z) + 0.5 + (i > 9 ? 1.1 : 0), z, 0, rnd() * 0.5), 0.15);
        box(deco, 'glassd', 1.3, 0.45, 1.6, T(x, y(x, z) + 1.05 + (i > 9 ? 1.1 : 0), z, 0, rnd() * 0.5), 0.12);
      }
      const mx = -232,
        mz = 86,
        my = y(mx, mz);
      cyl(deco, 'wallx', 3, 11, T(mx, my + 5, mz), 2.2);
      {
        const lo = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => h(mx + Math.cos((i * PI) / 4) * 3.2, mz + Math.sin((i * PI) / 4) * 3.2)));
        Roads.assise(grp(deco), h, mx, mz, 0, 0.5, 0.5);
        cyl(deco, 'socle', 3.25, my - lo + 1.3, T(mx, (my + 0.5 + lo - 0.8) / 2, mz), 3.12, 24);
      }
      World.put(deco, 'tile', new THREE.ConeGeometry(2.7, 3, 18), T(mx, my + 12, mz));
      solid({ x: mx, z: mz, r: 3.4 });
    }
    const blades = grp(scene, T(-229.4, h(-232, 86) + 10, 86, 0, H, 0));
    for (let i = 0; i < 4; i++) {
      const m = T(0, 0, 0, 0, 0, i * H);
      box(blades, 'wood', 0.18, 6.4, 0.12, m.clone().multiply(T(0, 3.2, 0)), 0.02);
      box(blades, 'paper', 1.1, 5.2, 0.04, m.clone().multiply(T(0.55, 3.7, 0)), 0.01);
    }
    {
      const x = 392,
        z = 536,
        y = Roads.assise(deco, h, x, z + 1.9, 0, 7.2, 20, 3.4).y;
      box(deco, 'wallx', 7, 8, 16, T(x, y + 3.6, z), 0.05);
      for (const k of [-1, 1]) box(deco, 'tile', 5.2, 0.2, 16.6, T(x + k * 1.95, y + 8.9, z, 0, 0, -k * 0.72), 0.03);
      box(deco, 'wallx', 4.4, 17, 4.4, T(x, y + 8, z + 9.6), 0.05);
      World.put(deco, 'tile', new THREE.ConeGeometry(3.4, 7, 4).rotateY(PI / 4), T(x, y + 20, z + 9.6));
      solid({ x, z: z + 2, a: 0, w: 4, d: 11 });
    }
    for (const g of housePart.values()) bake(g);
    bake(deco);
    bake(blades);
    const pois = Roads.poisson(4.4),
      tr = [[], [], []],
      tk = [],
      bs = [],
      gr = [];
    for (let i = 0; i < 5200 && tk.length < 900; i++) {
      let x, z;
      if (i % 3) {
        x = X0 + 30 + rnd() * (X1 - X0 - 60);
        z = Z0 + 30 + rnd() * (Z1 - Z0 - 60);
        if (vn(x / 120, z / 120) < 0.52) continue;
      } else {
        const r = roads[i % 4],
          k = (rnd() * r.N) | 0,
          u = (rnd() < 0.5 ? -1 : 1) * (r.w + 4 + rnd() * 5);
        x = r.p[k].x - r.t[k].z * u;
        z = r.p[k].z + r.t[k].x * u;
      }
      const d = dist(x, z),
        y = h(x, z);
      if (d < 3.2 || y > 74 || !clear(x, z, 11) || !pois(x, z)) continue;
      const s = 2.5 + rnd() * 3.3,
        c = [0x6d8a44, 0x82984a, 0x76903f, 0x9aa355, 0x58793f][i % 5];
      tr[i % 3].push([x, y + 1.3 + s * 0.95, z, s * (0.62 + rnd() * 0.3), s * 0.85, rnd() * 6, c]);
      tk.push([x, y + 0.5 + s * 0.3, z, 0.8 + s * 0.12, s * 0.8 + 1.6, 0]);
      solid({ x, z, r: 0.55 });
    }
    for (let i = 0; i < 420; i++) {
      const r = roads[i % 4],
        k = (rnd() * r.N) | 0,
        u = (rnd() < 0.5 ? -1 : 1) * (r.w + 2.6 + rnd() * 5),
        x = r.p[k].x - r.t[k].z * u,
        z = r.p[k].z + r.t[k].x * u;
      if (dist(x, z) > 1.6 && clear(x, z, 9))
        bs.push([x, h(x, z) + 0.3, z, 0.8 + rnd() * 0.9, 0.7 + rnd() * 0.6, rnd() * 6, [0x66823f, 0x7a8f46, 0x8c9a50][i % 3]]);
    }
    for (let i = 0; i < 4200; i++) {
      const r = roads[i % 4],
        k = (rnd() * r.N) | 0,
        u = (rnd() < 0.5 ? -1 : 1) * (r.w + 0.5 + rnd() ** 1.6 * 6),
        x = r.p[k].x - r.t[k].z * u,
        z = r.p[k].z + r.t[k].x * u;
      if (dist(x, z) > 0.25) gr.push([x, h(x, z) - 0.06, z, 0.7 + rnd() * 0.7, 0.6 + rnd() * 0.75, rnd() * 3, [0xffffff, 0xe6e8b8, 0xd4dca0][i % 3]]);
    }
    const fm = Roads.land(std({ vertexColors: true, roughness: 1 }), 'f');
    tr.forEach((l, i) => Roads.scatter(scene, fm, l, { hi: Roads.crown(i), lo: Roads.crown(i, 1) }));
    Roads.scatter(scene, fm, bs, { hi: Roads.crown(0), lo: Roads.crown(0, 1), far: 40, max: 230, sh: 0 });
    Roads.scatter(scene, std({ color: 0x66503b, roughness: 1 }), tk, {
      hi: Roads.tree(1),
      lo: new THREE.CylinderGeometry(0.1, 0.2, 1, 5, 1, true),
      far: 110,
    });
    {
      const { o, t } = Roads.tuft();
      Roads.scatter(scene, Roads.land(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.42 }), 't'), gr, { hi: o, sh: 0, max: 95, cell: 45 });
    }
    const posts = [];
    for (const r of roads)
      for (let k = 8; k < r.N - 4; k += 16)
        if (!r.dirt) {
          const p = r.p[k],
            t = r.t[k],
            x = p.x + t.z * (r.w + 0.8),
            z = p.z - t.x * (r.w + 0.8);
          if (dist(x, z) > 0.4) posts.push([x, h(x, z) + 0.3, z, 1, 1, Math.atan2(t.x, t.z)]);
        }
    inst(new THREE.BoxGeometry(0.18, 0.85, 0.14), std({ color: 0xe9e6db, roughness: 0.9 }), posts, 0);
    const sun = World.light(scene, 26, 1024);
    sun.color.set(0xffe4bd);
    sun.intensity = 3.5;
    const hemi = new THREE.HemisphereLight(0xc6ddf0, 0x8a8450, 1.7);
    scene.add(hemi);
    // balise de destination
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 60, 28, 1, true),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { t: { value: 0 } },
        vertexShader:
          'varying vec2 u;varying float nr;void main(){u=uv;nr=smoothstep(7.,30.,distance(cameraPosition.xz,(modelMatrix*vec4(0.,0.,0.,1.)).xz));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;varying float nr;uniform float t;void main(){float a=pow(1.-u.y,2.6)*(.55+.25*sin(u.y*60.-t*5.))*nr;gl_FragColor=vec4(1.,.4,.03,a*.8);}',
      }),
    );
    beam.visible = false;
    scene.add(beam);
    // plan
    const map = document.createElement('canvas'),
      ms = 0.13;
    map.width = (X1 - X0) * ms;
    map.height = (Z1 - Z0) * ms;
    {
      const g = map.getContext('2d');
      g.fillStyle = '#6f7d45';
      g.fillRect(0, 0, map.width, map.height);
      const I = g.getImageData(0, 0, map.width, map.height);
      for (let y = 0; y < map.height; y++)
        for (let x = 0; x < map.width; x++) {
          const q = base(X0 + x / ms, Z0 + y / ms),
            c = mix([104, 120, 66], [186, 172, 130], cl(q, 10, 95)),
            o = (y * map.width + x) * 4;
          I.data.set([c[0], c[1], c[2], 255], o);
        }
      g.putImageData(I, 0, 0);
      for (const r of roads) {
        g.strokeStyle = r.dirt ? '#8a6a3e' : '#f2ead6';
        g.lineWidth = r.dirt ? 2 : 3;
        g.beginPath();
        r.p.forEach((p, i) => g[i ? 'lineTo' : 'moveTo']((p.x - X0) * ms, (p.z - Z0) * ms));
        g.stroke();
      }
    }
    return (W = {
      scene,
      sun,
      hemi,
      sky,
      roads,
      h,
      base,
      dist,
      nearRoad,
      onRoad,
      beam,
      blades,
      map,
      ms,
      X0,
      Z0,
      X1,
      Z1,
      hit(x, z, r) {
        for (const o of hsh.get(Math.floor(x / 20) + ',' + Math.floor(z / 20)) || []) {
          const dx = x - o.x,
            dz = z - o.z;
          if (o.r) {
            const d = Math.hypot(dx, dz),
              m = o.r + r;
            if (d < m) return [(dx / (d || 1)) * (m - d), (dz / (d || 1)) * (m - d)];
          } else {
            const c = Math.cos(o.a),
              s = Math.sin(o.a),
              u = dx * c - dz * s,
              v = dx * s + dz * c,
              pu = o.w + r - Math.abs(u),
              pv = o.d + r - Math.abs(v);
            if (pu > 0 && pv > 0) {
              const [a, b] = pu < pv ? [Math.sign(u) * pu, 0] : [0, Math.sign(v) * pv];
              return [a * c + b * s, -a * s + b * c];
            }
          }
        }
        return null;
      },
    });
  }
  /* circulation : des véhicules réels, dont ceux que le joueur a vendus */
  function traffic(w, list) {
    const A = [];
    list.forEach((q, i) => {
      const r = w.roads[i % 3],
        m = World.vehicle(w.scene, q.ty, q.set, {
          rd: 1,
          lo: 1,
          role: 'riv' + (i % 3),
          scarf: ['clothr', 'white', 'scarf'][i % 3],
          cloth: ['clothr', 'leather', 'cloth'][i % 3],
        });
      World.rolling(m, 1);
      m.scale.setScalar(m.k);
      if (m.rider) m.rider.visible = true;
      m.stand.visible = false;
      m.traverse((o) => {
        if (o.isMesh) o.castShadow = false;
      });
      A.push({
        m,
        r,
        q,
        d: i % 2 ? 1 : -1,
        s: ((i * 0.37) % 1) * r.L,
        v: 0,
        max: Sim.tt({ velo: 9, mob: 12, moto: 20, auto: 18 }, q.ty, 'v'),
        stop: !!q.broken,
      });
    });
    return A;
  }
  function drive(w, A, dt, P, vis) {
    for (const a of A) {
      const r = a.r,
        k = Math.min(r.N - 1, Math.max(0, a.s / 3)),
        i = k | 0,
        f = k - i,
        p = r.p[i].clone().lerp(r.p[i + 1], f),
        t = r.t[i]
          .clone()
          .lerp(r.t[i + 1], f)
          .multiplyScalar(a.d)
          .normalize(),
        off = a.stop ? r.w + 1.1 : r.w * 0.48,
        x = p.x - t.z * off,
        z = p.z + t.x * off;
      const dx = P.x - x,
        dz = P.z - z,
        dd = Math.hypot(dx, dz),
        ah = dx * t.x + dz * t.z;
      const i2 = Math.min(r.N, Math.max(0, i + a.d * 6)),
        bend = 1 - Math.max(0, r.t[i2].dot(r.t[i]));
      let want = a.stop ? 0 : a.max * (1 - Math.min(0.6, bend * 7));
      if (dd < 14 && ah > 0 && Math.abs(dx * t.z - dz * t.x) < 2.6) want = 0;
      for (const b of A)
        if (b !== a && b.r === r && b.d === a.d) {
          const g = (b.s - a.s) * a.d;
          if (g > 0 && g < 14) want = Math.min(want, b.v * 0.8);
        }
      a.v += (want - a.v) * dt * 0.9;
      a.s += a.v * a.d * dt;
      if (r.loop) a.s = (a.s + r.L) % r.L;
      else if (a.s < 4 || a.s > r.L - 4) {
        a.d *= -1;
        a.s = Math.min(r.L - 5, Math.max(5, a.s));
      }
      a.x = x;
      a.z = z;
      a.dd = dd;
      a.m.visible = dd < vis;
      if (!a.m.visible) continue;
      const y = a.stop ? w.h(x, z) : w.base(x, z) + 0.08,
        fx = x + t.x * 2,
        fz = z + t.z * 2;
      a.m.position.set(x, y, z);
      a.m.rotation.set(0, 0, 0);
      a.m.rotateY(Math.atan2(-t.z, t.x));
      a.m.rotateZ(Math.atan((w.base(fx, fz) - w.base(x, z)) / 2));
      for (const q of a.m.wheels) q.rotation.z -= (a.v / (a.m.R * a.m.k)) * dt;
    }
  }
  return { build, traffic, drive, PLACES, ROADS };
})();
