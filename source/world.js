/* Tout ce qui se voit : matières, garage, moteur, vélo, route. Aucun modèle importé. */
const World = (() => {
  const PI = Math.PI,
    H = PI / 2;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
    new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));

  /* ---------- volumes ---------- */
  let OWN = 0; // 1 = pièce du vélo ou du moteur : elle suit l'usure du véhicule et non celle du garage
  const SUITE = new Set(['floor', 'hfloor', 'wall', 'brq', 'zinc', 'crep', 'tuil', 'trk', 'parq', 'carr', 'wallx']);
  let EN9 = 0,
    TYR = 'tyr',
    RIM = null,
    RJ = null,
    GJ = 0,
    LTS = null;
  const gomL = (d) => ['', 'gomJ', 'gomB', 'gomV', 'gomR', 'steel', 'gold', 'bleu', 'white'][GJ] || (d <= 3.5 ? 'gomR' : d <= 6.5 ? 'gomJ' : 'gomB');
  const JM = [null, 'jal', 'jma', 'jca'];
  /* pièces tenues par la roue : sans p, elles ne se déforment pas (freins). Entre p, côté roue, et q, côté caisse, elles restent droites et suivent la caisse par le haut (fourche, ressort, bras) */
  let RD9 = null,
    SC9 = false,
    ZF9 = null;
  const TGM = new WeakMap();
  function raide(G, p, q, f) {
    if (!SC9) return f();
    let M = TGM.get(G);
    if (!M) TGM.set(G, (M = new Map()));
    const c = p ? [p.x, p.y, Math.abs(p.z), q.x, q.y, Math.abs(q.z)] : 0,
      k = c ? c.map((v) => v.toFixed(3)).join() : '';
    let g = M.get(k);
    if (!g) {
      M.set(k, (g = grp(G)));
      if (c) g.tg9 = c;
      else g.fx9 = 1;
    }
    const o = RD9;
    RD9 = [G, g];
    try {
      return f();
    } finally {
      RD9 = o;
    }
  }
  const PC9 = new THREE.Vector3();
  let VT9 = 0,
    FEL = '',
    XF9 = null;
  function put(G, role, g, m, k, sz) {
    if (VT9 && role == 'glassd' && !EN9) role = 'vo' + VT9;
    if (FEL && (role == 'glass' || (role == 'led' && FEL != 'phdio'))) role = FEL;
    if (XF9) {
      g.computeBoundingBox();
      g.boundingBox.getCenter(PC9);
      if (m) PC9.applyMatrix4(m);
      if (XF9(PC9.x, PC9.y, Math.abs(PC9.z))) {
        g.dispose();
        return;
      }
    }
    if (ZF9) {
      g.computeBoundingBox();
      g.boundingBox.getCenter(PC9);
      if (m) PC9.applyMatrix4(m);
      if (!ZF9(PC9.x, PC9.y, PC9.z)) {
        g.dispose();
        return;
      }
    }
    if (RD9 && G === RD9[0]) G = RD9[1];
    if (RIM && (role == 'chrome' || role == 'steel')) role = RIM;
    g = g.index ? g.toNonIndexed() : g;
    if (m && SUITE.has(role)) {
      g.applyMatrix4(m);
      m = null;
    }
    const sq = (G.list?.length || 0) + 1,
      jx = SUITE.has(role) ? 0 : ((sq * 0.7548776662) % 1) * 5,
      jy = SUITE.has(role) ? 0 : ((sq * 0.569840291) % 1) * 5,
      lg = role == 'wood' && sz ? (k == 'c' ? 1 : sz[0] >= sz[1] && sz[0] >= sz[2] ? 0 : sz[1] >= sz[2] ? 1 : 2) : -1;
    const p = g.attributes.position,
      nr = g.attributes.normal,
      n = p.count,
      u = new Float32Array(n * 2),
      a = new Float32Array(n * 3),
      h = new Float32Array(n * 3).fill(9);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        A = Math.abs(nr.getX(i)),
        B = Math.abs(nr.getY(i)),
        C = Math.abs(nr.getZ(i));
      const fy = B >= A && B >= C,
        fx = !fy && A > C;
      let s = fx ? z : x,
        t = fy ? z : y;
      if (lg >= 0 && (fy ? lg == 2 : lg == 1)) {
        const q = s;
        s = t;
        t = q;
      }
      u[i * 2] = s + jx;
      u[i * 2 + 1] = t + jy;
      if (k == 'b') {
        a.set([x, y, z], i * 3);
        h.set(sz, i * 3);
      }
      if (k == 'c') {
        a.set([Math.hypot(x, z), y, 0], i * 3);
        h.set([sz[0] + (sz[1] - sz[0]) * (y / sz[2] / 2 + 0.5), sz[2], 9], i * 3);
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    g.setAttribute('ep', new THREE.BufferAttribute(a, 3));
    g.setAttribute('eh', new THREE.BufferAttribute(h, 3));
    g.setAttribute('ow', new THREE.BufferAttribute(new Float32Array(n).fill(OWN), 1));
    if (m) g.applyMatrix4(m);
    (G.list ??= []).push({ role, g });
  }
  const grp = (parent, m) => {
    const o = new THREE.Group();
    o.list = [];
    if (m) o.applyMatrix4(m);
    parent.add(o);
    return o;
  };
  let LR9 = 0;
  /* feux arrière au choix, posés à la place du feu d'origine */
  function feuR(G, w, h, d, m) {
    const R = Math.max(0.024, Math.min(0.075, Math.sqrt(h * d) * 0.56)),
      P = (x, y, z, ...e) => m.clone().multiply(T(x, y, z, ...e)),
      sg = Math.sign(m.elements[14]) || 1,
      v = LR9;
    if (v == 1) {
      for (const [o, q] of [
        [-0.55, 1],
        [0.85, 0.62],
      ]) {
        cyl(G, 'sombre', R * q * 1.2, 0.03, P(0, 0, o * R * 1.35 * sg, 0, 0, H), R * q * 1.2, 24);
        cyl(G, 'feur', R * q * 0.72, 0.034, P(-0.006, 0, o * R * 1.35 * sg, 0, 0, H), R * q * 0.72, 22);
      }
      ball(G, 'verrer', m.elements[12] - 0.012, m.elements[13], m.elements[14], 0.022, R * 1.3, R * 2.5);
    }
    if (v == 2)
      for (const o of [-1.15, 1.15]) {
        cyl(G, 'lampr', R, 0.036, P(0, 0, o * R, 0, 0, H), R, 26);
        cyl(G, 'feur', R * 0.5, 0.04, P(-0.006, 0, o * R, 0, 0, H), R * 0.5, 18);
        tor(G, 'chrome', R * 1.04, R * 0.14, P(-0.012, 0, o * R, 0, H));
      }
    if (v == 3) {
      const l = Math.max(d * 1.3, R * 5);
      box(G, 'sombre', 0.034, R * 1.1, l, P(0, 0, 0), 0.012);
      box(G, 'feur', 0.02, R * 0.34, l * 0.9, P(-0.014, 0, 0), 0.005);
    }
    if (v == 4)
      for (let i = -1; i < 2; i++) {
        box(G, 'sombre', 0.03, R * 2.5, R * 0.72, P(0, 0, i * R * 1.05, sg * -0.4), 0.008);
        box(G, 'feur', 0.02, R * 2, R * 0.28, P(-0.012, 0, i * R * 1.05, sg * -0.4), 0.004);
      }
    if (v == 5) {
      const e = R * 1.5;
      box(G, 'sombre', 0.03, e * 1.9, e * 1.9, P(0, 0, 0), 0.014);
      for (const [a, b, y, z] of [
        [0.2, 1.5, 0.66, 0],
        [0.2, 1.1, -0.66, 0.2],
        [1.4, 0.2, 0, 0.66],
      ])
        box(G, 'feur', 0.02, a * e, b * e, P(-0.012, y * e, z * e * sg), 0.005);
    }
    if (v == 6) {
      cyl(G, 'sombre', R * 1.5, 0.03, P(0, 0, 0, 0, 0, H), R * 1.4, 6);
      for (let i = 0; i < 4; i++) box(G, 'feur', 0.02, R * (1.7 - i * 0.3), R * 0.24, P(-0.012, 0, (i - 1.5) * R * 0.5 * sg, sg * 0.3), 0.004);
    }
  }
  function box(G, role, w, h, d, m, b = 0.03) {
    if (LR9 && role == 'lampr') return feuR(G, w, h, d, m);
    b = Math.min(b, w / 3, h / 3, d / 3);
    const s = new THREE.Shape(),
      x = w / 2 - b,
      y = h / 2 - b;
    s.moveTo(-x, -y);
    s.lineTo(x, -y);
    s.lineTo(x, y);
    s.lineTo(-x, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1 });
    g.translate(0, 0, -(d / 2 - b));
    put(G, role, g, m, 'b', [w / 2, h / 2, d / 2]);
  }
  /* le nombre de facettes suit la taille : inutile d'arrondir ce qui fait un centimètre */
  /* un phare complet : cuvette polie, ampoule ou lentille selon la technique, glace bombée, cerclage. M : son axe avant est +X */
  let SANSU = false;
  function optU(G, M, r) {
    const at = (x, y, z, ...e) => M.clone().multiply(T(x, y, z, ...e)),
      n = r > 0.1 ? 30 : 22,
      P = [
        [0.98, 0],
        [0.93, -0.1],
        [0.8, -0.24],
        [0.58, -0.36],
        [0.32, -0.42],
        [0.01, -0.44],
      ].map((q) => new THREE.Vector2(q[0] * r, q[1] * r));
    put(G, 'phmir', new THREE.LatheGeometry(P, n), at(0, 0, 0, 0, 0, -H));
    put(G, 'chrome', new THREE.CylinderGeometry(r * 0.94, r * 1.04, r * 0.5, n, 1, true), at(-r * 0.24, 0, 0, 0, 0, H));
    put(G, 'chrome', new THREE.TorusGeometry(r * 1.01, r * 0.085, 8, n), at(0, 0, 0, 0, H));
    const L = FEL;
    if (L == 'phamp' || L == 'phhal') {
      const b = L == 'phhal' ? 0.17 : 0.22;
      put(G, L, new THREE.SphereGeometry(r * b, 14, 10), at(-r * 0.2, 0, 0));
      put(G, 'chrome', new THREE.SphereGeometry(r * b * 0.62, 12, 6, 0, PI * 2, 0, H), at(-r * 0.2 + r * b * 0.62, 0, 0, 0, 0, -H));
      const m = L == 'phhal' ? 10 : 0;
      for (let i = 0; i < m; i++) {
        const a = (i * PI * 2) / m;
        put(
          G,
          'chrome',
          new THREE.BoxGeometry(r * 0.02, r * 0.56, r * 0.03),
          at(-r * 0.2, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, a, 0, 0).multiply(T(0, 0, 0, 0, 0, -0.5)),
        );
      }
      if (L == 'phamp')
        for (let i = -3; i < 4; i++) {
          const z = i * r * 0.25,
            h = Math.sqrt(Math.max(0, 0.9 - (i * 0.25) ** 2)) * r * 2;
          put(G, 'phcot', new THREE.BoxGeometry(r * 0.02, h * 0.94, r * 0.035), at(r * 0.1, 0, z));
        }
    }
    if (L == 'phxen') {
      put(G, 'chrome', new THREE.TorusGeometry(r * 0.5, r * 0.07, 8, 24), at(-r * 0.1, 0, 0, 0, H));
      put(G, 'dark', new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 0.2, 22), at(-r * 0.22, 0, 0, 0, 0, H));
      put(G, 'phxen', new THREE.SphereGeometry(r * 0.43, 20, 12), at(-r * 0.13, 0, 0));
    }
    if (L == 'phdio') {
      put(G, 'dark', new THREE.CylinderGeometry(r * 0.52, r * 0.52, r * 0.16, 24), at(-r * 0.2, 0, 0, 0, 0, H));
      for (const z of [-0.24, 0.24]) put(G, 'fphil', new THREE.SphereGeometry(r * 0.17, 12, 8), at(-r * 0.1, 0, z * r));
      for (let i = 0; i < 14; i++) {
        const a = (i * PI) / 7;
        put(G, 'fphil', new THREE.BoxGeometry(r * 0.06, r * 0.1, r * 0.26), at(-r * 0.05, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, a));
      }
    }
    const R = r * 1.9,
      th = 0.543;
    put(G, 'phver', new THREE.SphereGeometry(R, n, 5, 0, PI * 2, 0, th), at(-R * Math.cos(th), 0, 0, 0, 0, -H));
  }
  const cyl = (G, role, r, h, m, r2 = r, n = Math.max(r, r2) < 0.02 ? 7 : Math.max(r, r2) < 0.06 ? 12 : Math.max(r, r2) < 0.15 ? 18 : 26) =>
    role == 'glass' && FEL && !SANSU && n > 6 && r > 0.035
      ? optU(G, m.clone().multiply(m.elements[4] > 0 ? T(0, h / 2, 0, 0, 0, H) : T(0, -h / 2, 0, 0, 0, -H)), Math.max(r, r2))
      : put(G, role, new THREE.CylinderGeometry(r2, r, h, n), m, 'c', [r, r2, h / 2]);
  const tor = (G, role, R, r, m, arc = PI * 2) =>
    put(G, role, new THREE.TorusGeometry(R, r, r < 0.02 ? 5 : r < 0.05 ? 7 : 9, R < 0.06 ? 12 : R < 0.14 ? 18 : R < 0.3 ? 30 : 40, arc), m);
  const sph = (G, role, r, m) => put(G, role, new THREE.SphereGeometry(r, 18, 12), m);
  const bar = (G, role, p, q, r, r2 = r) => {
    const d = q.clone().sub(p),
      l = d.length();
    put(
      G,
      role,
      new THREE.CylinderGeometry(r2, r, l, r < 0.012 ? 5 : r < 0.03 ? 8 : 12),
      new THREE.Matrix4().compose(
        p.clone().add(q).multiplyScalar(0.5),
        new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()),
        V(1, 1, 1),
      ),
    );
  };
  const pipe = (G, role, pts, r) => put(G, role, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, r, 12));
  function merge(gs) {
    const o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv', 'ep', 'eh', 'ow']) {
      const it = gs[0].attributes[k].itemSize,
        a = new Float32Array(gs.reduce((s, g) => s + g.attributes[k].array.length, 0));
      let i = 0;
      for (const g of gs) {
        a.set(g.attributes[k].array, i);
        i += g.attributes[k].array.length;
      }
      o.setAttribute(k, new THREE.BufferAttribute(a, it));
    }
    return o;
  }
  function bake(root) {
    root.traverse((o) => {
      if (!o.list) return;
      const by = {};
      for (const p of o.list) (by[p.role] ??= []).push(p.g);
      o.list = null;
      for (const r in by) {
        const m = new THREE.Mesh(merge(by[r]), mats[r]);
        m.castShadow = r != 'floor' && r != 'hfloor' && r != 'verre' && r != 'feuv' && r != 'pbris';
        m.receiveShadow = true;
        m.userData.solid = 1;
        m.userData.r = r;
        o.add(m);
        by[r].forEach((g) => g.dispose());
      }
    });
    return root;
  }
  const trash = (o) => {
    o.traverse((m) => m.geometry?.dispose());
    o.removeFromParent();
  };

  /* ---------- textures et matières ---------- */
  function noise(n, cells, oct) {
    const o = new Float32Array(n * n);
    let amp = 0.5;
    for (let k = 0; k < oct; k++, cells *= 2, amp /= 2) {
      const g = Float32Array.from({ length: cells * cells }, rnd);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const u = (x / n) * cells,
            v = (y / n) * cells,
            i = u | 0,
            j = v | 0;
          let a = u - i,
            b = v - j;
          a *= a * (3 - 2 * a);
          b *= b * (3 - 2 * b);
          const q = (p, r) => g[(p % cells) + (r % cells) * cells];
          o[y * n + x] += amp * ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b);
        }
    }
    return o;
  }
  /* vrai bruit de Perlin (gradients), en plusieurs octaves, aux coordonnées déformées par un second bruit ; il garde la répartition attendue par les matières */
  const V1 = noise(256, 4, 6),
    V2 = noise(256, 8, 5),
    V3 = noise(256, 3, 6);
  let sg = 91;
  const rg = () => (sg = (sg * 16807) % 2147483647) / 2147483647;
  function perlin(cells) {
    const g = Float32Array.from({ length: cells * cells * 2 });
    for (let i = 0; i < cells * cells; i++) {
      const a = rg() * PI * 2;
      g[i * 2] = Math.cos(a);
      g[i * 2 + 1] = Math.sin(a);
    }
    return (u, v) => {
      u *= cells;
      v *= cells;
      const i = Math.floor(u),
        j = Math.floor(v),
        a = u - i,
        b = v - j,
        f = a * a * a * (a * (a * 6 - 15) + 10),
        h = b * b * b * (b * (b * 6 - 15) + 10),
        q = (x, y) => {
          const k = (((((i + x) % cells) + cells) % cells) + ((((j + y) % cells) + cells) % cells) * cells) * 2;
          return g[k] * (a - x) + g[k + 1] * (b - y);
        };
      return (q(0, 0) * (1 - f) + q(1, 0) * f) * (1 - h) + (q(0, 1) * (1 - f) + q(1, 1) * f) * h;
    };
  }
  function field(like, cells, oct, warp) {
    const n = 256,
      L = Array.from({ length: oct }, (_, k) => perlin(cells << k)),
      wx = perlin(cells),
      wy = perlin(cells),
      o = new Float32Array(n * n),
      id = new Uint32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = x / n,
          v = y / n,
          a = u + wx(u, v) * warp,
          b = v + wy(u, v) * warp;
        let s = 0,
          m = 1;
        for (const f of L) {
          s += f(a, b) * m;
          m *= 0.52;
        }
        o[y * n + x] = s;
        id[y * n + x] = y * n + x;
      }
    const r = Float32Array.from(like).sort();
    id.sort((a, b) => o[a] - o[b]);
    for (let i = 0; i < id.length; i++) o[id[i]] = r[i];
    return o;
  }
  const N1 = field(V1, 4, 6, 0.07),
    N2 = field(V2, 8, 5, 0.03),
    N3 = field(V3, 3, 6, 0.1);
  /* Voronoï : distance à l'arête la plus proche, pour les fissures */
  const VO = (() => {
    const n = 256,
      c = 11,
      P = Array.from({ length: c * c }, () => [rg() * 0.8 + 0.1, rg() * 0.8 + 0.1]),
      o = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * c,
          v = (y / n) * c,
          i = u | 0,
          j = v | 0;
        let a = 9,
          b = 9;
        for (let q = -1; q < 2; q++)
          for (let w = -1; w < 2; w++) {
            const p = P[((i + q + c) % c) + ((j + w + c) % c) * c],
              d = Math.hypot(i + q + p[0] - u, j + w + p[1] - v);
            if (d < a) {
              b = a;
              a = d;
            } else if (d < b) b = d;
          }
        o[y * n + x] = Math.min(1, b - a);
      }
    return o;
  })();
  const px = (n, f, rx, ry = rx) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d'),
      d = x.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const q = f(i, i % n, (i / n) | 0);
      d.data.set([q[0], q[1], q[2], 255], i * 4);
    }
    x.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const hex = (h) => [h >> 16, (h >> 8) & 255, h & 255],
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    cl = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const NT = (() => {
    const t = new THREE.DataTexture(new Uint8Array(256 * 256 * 4), 256, 256);
    for (let i = 0; i < 65536; i++) t.image.data.set([N1[i] * 255, N2[i] * 255, N3[i] * 255, VO[i] * 255], i * 4);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  })();
  // état de 0 (délabré) à 1 (neuf) : mobilier, sol, murs, véhicule
  const state = { L: { value: 0 }, F: { value: 0 }, W: { value: 0 }, P: { value: 0.5 } };
  const VS = (s) => {
    s.vertexShader =
      'attribute vec3 ep,eh;attribute float ow;varying vec3 vE,vH;varying vec2 vQ;varying float vY,vO;varying vec3 vPo;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvPo=position;vE=ep;vH=eh;vQ=uv;vO=ow;vY=(modelMatrix*vec4(position,1.)).y+(ow>.5&&ow<1.5?.35:0.);',
      );
  };
  const FH = 'uniform sampler2D nt;uniform float L,P;varying vec3 vE,vH;varying vec2 vQ;varying float vY,vO;varying vec3 vPo;float l;\n';
  const wx = {
    mud: { value: 0 },
    wet: { value: 0 },
    sno: { value: 0 },
    c2: { value: new THREE.Color(0xe8e2d2) },
    lv: { value: 0 },
    bx: { value: new THREE.Vector4(-1.74, 1.72, 0.2, 1.37) },
    bz: { value: 0.76 },
    num: { value: new THREE.Vector4(23, 0.5, 0.5, 0.3) },
    mtl: { value: new THREE.Vector2(0, 0.5) },
    dm: { value: new THREE.Vector4(0, 0, 0, 0) },
    dl: { value: new THREE.Vector3(1.8, 1.8, 0.75) },
  };
  /* étendue de la partie peinte : arrière, avant, bas, haut, demi-largeur ; puis place du numéro (longueur, hauteur) et sa taille */
  const BXT = {
    velo: [-1.74, 1.84, 0.51, 1.63, 0.15, 0.56, 0.5, 0.2],
    mob: [-1.66, 1.71, 0.51, 1.66, 0.16, 0.5, 0.55, 0.2],
    moto: [-1.82, 1.92, 0.89, 1.91, 0.27, 0.575, 0.6, 0.2],
    auto: [-1.74, 1.72, 0.2, 1.37, 0.76, 0.46, 0.33, 0.22],
    trip: [-1.81, 1.59, 0.5, 1.31, 0.53, 0.3, 0.5, 0.3],
    scoot: [-1.62, 1.42, 0.42, 1.94, 0.37, 0.25, 0.36, 0.16],
    side: [-1.82, 1.92, 0.6, 1.8, 0.37, 0.6, 0.7, 0.2],
    tond: [-0.68, 0.88, 0.33, 0.88, 0.48, 0.73, 0.62, 0.26],
    quad: [-0.98, 1.02, 0.5, 0.93, 0.59, 0.66, 0.6, 0.3],
    bug: [-0.37, 1.41, 0.29, 0.62, 0.6, 0.5, 0.55, 0.36],
    util: [-1.74, 1.72, 0.2, 1.81, 0.76, 0.28, 0.42, 0.24],
    trac: [-1.32, 1.36, 0.6, 1.46, 0.94, 0.74, 0.5, 0.24],
    cam: [-2.06, 2.18, 0.56, 2.22, 1.02, 0.78, 0.47, 0.12],
    bus: [-2.65, 2.77, 0.36, 1.89, 1.05, 0.5, 0.3, 0.2],
    camp: [-2.6, 2.4, 0.5, 2.6, 1.02, 0.82, 0.4, 0.12],
    semi: [-3.95, 3.75, 0.6, 2.85, 1.02, 1.2, 0.5, 0.12],
    sup: [-1.74, 1.72, 0.2, 1.05, 0.76, 0.42, 0.42, 0.3],
    mono: [-1.54, 1.76, 0.16, 0.66, 0.36, 0.4, 0.5, 0.4],
    crea: [-1.76, 1.74, 0.2, 1.06, 0.76, 0.42, 0.42, 0.3],
  };
  const boite = (u, ty, k = 1, c = 0) => {
    const b = BXT[ty] || BXT.auto;
    u.bx.value.set((b[0] - c) * k, (b[1] - c) * k, b[2] * k, b[3] * k);
    u.bz.value = b[4] * k;
    u.num.value.set(u.num.value.x, b[5], b[6], b[7]);
  };
  const CHIF = { value: null };
  function chiffres() {
    if (CHIF.value || typeof document == 'undefined') return CHIF.value;
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 640, 96);
    x.fillStyle = '#fff';
    x.font = '800 92px "Barlow Semi Condensed",Impact,sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) x.fillText(i, i * 64 + 32, 52);
    const t = (CHIF.value = new THREE.CanvasTexture(c));
    t.anisotropy = 4;
    return t;
  }
  /* bouts et largeur de la tôle de chaque genre : l'endroit où un choc se marque */
  const DLT = {
    velo: [1.84, 1.74, 0.15],
    mob: [1.71, 1.66, 0.16],
    moto: [1.92, 1.82, 0.27],
    auto: [1.72, 1.74, 0.81],
    trip: [1.59, 1.81, 0.73],
    scoot: [1.42, 1.62, 0.37],
    side: [1.92, 1.82, 1.74],
    tond: [0.88, 0.68, 0.48],
    quad: [1.02, 0.98, 0.59],
    bug: [1.41, 1.04, 0.82],
    util: [2.13, 2.16, 1],
    trac: [1.36, 1.32, 0.94],
    cam: [2.18, 2.06, 1.02],
    bus: [2.77, 2.65, 1.05],
    camp: [2.5, 2.7, 1.04],
    semi: [3.85, 2.9, 1.04],
    sup: [2, 2.02, 0.94],
    mono: [1.76, 1.54, 0.85],
    crea: [1.78, 1.78, 0.8],
  };
  const dent = (u, d, ty, s = 1, c = 0) => {
    u.dm.value.set(...(d || [0, 0, 0, 0]));
    const L = DLT[ty] || DLT.auto;
    u.dl.value.set((L[0] - c) * s, (L[1] + c) * s, L[2] * s);
    if (u.bx) boite(u, ty, u === wx ? 1 : s * (Sim.TYPES[ty]?.vs || 1), 0);
  };
  const VD = (s) => {
    s.vertexShader =
      'uniform vec4 dm;uniform vec3 dl;uniform float dq;varying float vDm;\n' +
      s.vertexShader.replace(
        'vPo=position;',
        `vPo=position;{float dg=max(dq,step(.5,ow)*step(ow,1.5));vec3 p=position;float fx=p.x/(p.x>0.?dl.x:dl.y),sz=p.z/dl.z,k=dl.x/1.75;float F=dm.x*smoothstep(.42,1.,fx),R=dm.y*smoothstep(.42,1.,-fx),mz=1.-smoothstep(.6,1.05,abs(fx)),A=dm.w*smoothstep(.45,1.,sz)*mz,B=dm.z*smoothstep(.45,1.,-sz)*mz;float n=.5+.5*sin(p.y*7./k+p.z*5./k+1.)*cos(p.z*8./k-p.y*6./k+p.x*3.),n2=.5+.5*sin(p.x*6./k+p.y*5./k)*cos(p.y*7./k-p.x*4./k);transformed.x+=dg*(R-F)*(.05+.24*n)*k;transformed.y-=dg*(F+R)*(n2-.35)*.15*k;transformed.z+=dg*(B-A)*(.02+.12*n2)*min(1.,dl.z);vDm=dg*max(max(F,R),max(A,B));}`,
      );
    s.fragmentShader =
      'varying float vDm;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nif(vDm>.01){vec3 nf=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));vec3 nb=vec3(texture2D(nt,vPo.xy*.5+vPo.z*.3).r,texture2D(nt,vPo.zy*.6).g,texture2D(nt,vPo.xz*.55).b)-.5;normal=normalize(mix(normalize(normal+nb*2.1*vDm),nf,.5*min(1.,vDm*1.4)));}',
      );
  };
  function paint(c0, c1, o = {}) {
    const m = new THREE[o.coat ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({
        ...(o.coat ? { clearcoat: 0.9, clearcoatRoughness: 0.08 } : {}),
        color: 0xffffff,
        roughness: o.r ?? 0.5,
        metalness: o.m ?? 0.05,
      }),
      u = {
        nt: { value: NT },
        L: state.L,
        P: state.P,
        c0: { value: new THREE.Color(c0) },
        c1: { value: new THREE.Color(c1) },
        wd: { value: o.w ?? 0.055 },
        rs: { value: o.rust ?? 1 },
        mud: wx.mud,
        wet: wx.wet,
        c2: wx.c2,
        lv: o.coat ? wx.lv : { value: 0 },
        bx: wx.bx,
        bz: wx.bz,
        num: wx.num,
        chf: CHIF,
        mtl: o.veh ? wx.mtl : { value: new THREE.Vector2(0, 0.5) },
        bare: { value: new THREE.Color(o.bare ?? 0x9a9a96) },
        dm: wx.dm,
        dl: wx.dl,
        dq: { value: 0 },
      };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      VS(s);
      VD(s);
      s.fragmentShader =
        'uniform float wd,rs,mud,wet,lv;uniform vec3 bare,c0,c1,c2;uniform vec2 mtl;uniform vec4 bx,num;uniform float bz;uniform sampler2D chf;float wB,wR,wM;\nfloat ae(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(-w,w,d);}float bd(float d,float a,float b){return ae(d-a)*ae(b-d);}\n' +
        FH +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `l=vO>1.5?vO-2.:mix(L,P,vO);float o=1.-l;vec3 d=vH-abs(vE);float e=max(min(d.x,d.y),min(max(d.x,d.y),d.z));
      vec3 a=texture2D(nt,vQ*.9).rgb,b=texture2D(nt,vQ*3.7+.3).rgb,g=texture2D(nt,vQ*1.9+.6).rgb;float n=a.g*.45+b.r*.55;
      float lim=wd*o*max(0.,(n-.34)*5.);wB=wd>0.?1.-smoothstep(lim-.006,lim+.002,e+.004):0.;
      float th=mix(.605,.95,min(1.,l*1.7));float rsm=rs*step(mtl.x,.5);wR=rsm*smoothstep(th,th+.02,g.r*.6+b.g*.4);float ed=rsm*smoothstep(th-.03,th,g.r*.6+b.g*.4)*(1.-wR);
      vec3 q=mix(c0,c1,smoothstep(0.,.9,l));if(lv>19.){vec2 t=floor(vec2(vPo.x+vPo.z*.7,vPo.y-vPo.z*.7)*46.);q*=mod(t.x-t.y,4.)<2.?.68:1.55;}
      else if(lv>.5){float mL=bx.y-bx.x,mH=bx.w-bx.z,k=0.,k3=0.;vec3 p=vec3((vPo.x-bx.x)/mL,(vPo.y-bx.z)/mH,abs(vPo.z)/bz),gn=normalize(cross(dFdx(vPo),dFdy(vPo)));float up=step(.72,abs(gn.y)),fr=step(.8,abs(gn.x));
      vec3 c3=dot(c2,vec3(.3,.6,.1))>.22?c1*.16+.006:vec3(.80,.74,.60),cc=c2;
      if(lv<1.5){k=bd(p.z,.09,.36);k3=bd(p.z,.41,.455);}
      else if(lv<2.5){float b=.44+.075*sin(p.x*4.4-.9)+.05*smoothstep(.55,1.,p.x);k=1.-ae(p.y-b);k3=bd(p.y-b,0.,.04);}
      else if(lv<3.5){vec2 a=vec2(vPo.x+vPo.z*.35,vPo.y+vPo.z*.6)/mL;float f=texture2D(nt,a*.55+.13).r*.65+texture2D(nt,a*1.7+.4).g*.35,g2=texture2D(nt,a*.62+.57).r*.65+texture2D(nt,a*1.9+.8).g*.35;k=ae(f-.51);cc=c2;k3=ae(g2-.545);c3=mix(c1,c2,.5)*.32;}
      else if(lv<4.5){float sq=mL*.031,b=bd(p.y,.36,.36+sq*3./mH)*(1.-up);vec2 a=vec2(mix(vPo.x,vPo.z,fr),(p.y-.36)*mH)/sq;k3=(bd(p.y,.325,.348)+bd(p.y,.372+sq*3./mH,.395+sq*3./mH))*(1.-up);k=b*mod(floor(a.x)+floor(a.y),2.);float hd=up*step(.7,p.x);vec2 h2=vec2(vPo.x,vPo.z)/sq;k=max(k,hd*bd(p.z,0.,.3)*mod(floor(h2.x)+floor(h2.y),2.));}
      else if(lv<5.5){vec2 a=vec2((p.x-num.y)*mL*sign(vPo.z),(p.y-num.z)*mH)/(num.w*mH);float d=length(a),sd=step(.45,p.z)*(1.-up);k=(1.-ae(d-1.))*sd;k3=bd(d,.86,.95)*sd;vec2 h=a*.78+.5;h.x=(a.x*.62)+.5;float n=num.x,two=step(10.,n),in1=step(0.,h.x)*step(h.x,1.)*step(.12,h.y)*step(h.y,.88);float ix=two>.5?h.x*2.:h.x*2.-.5,dg=two>.5?(ix<1.?floor(n/10.):mod(n,10.)):n,ok=two>.5?1.:step(0.,ix)*step(ix,1.);float tx=texture2D(chf,vec2((dg+clamp(two>.5?fract(ix):ix,.02,.98))/10.,(h.y-.12)/.76)).r;c3=dot(c2,vec3(.3,.6,.1))>.22?vec3(.015):vec3(.8);k3=max(k3,in1*ok*smoothstep(.35,.6,tx)*k);float st=bd(p.z,.09,.36)*up;k=max(k,st);}
      else if(lv<6.5){float yy=mix(p.y*mH,vPo.z,up)/mH,t=1.-p.x,w=.5+.5*sin(yy*19.+sin(t*9.)*1.1),l2=.16+.30*pow(w,1.6)+.05*sin(yy*47.+1.);k=ae(l2-t);k3=bd(l2-t,-.016,.0);cc=mix(c2,c2*vec3(1.25,1.15,.7)+vec3(.12,.09,.0),smoothstep(.22,.0,t));}
      else if(lv<7.5){k=smoothstep(.22,.78,p.x+(texture2D(nt,vPo.xy*.8).r-.5)*.05);}
      else if(lv<8.5){float t=p.x*mL/mH*1.1,z=abs(fract(t*.5)*2.-1.),b=p.y-(.42+.17*(z-.5)*2.);k=bd(b,-.075,.075)*(1.-up);k3=(bd(b,-.105,-.085)+bd(b,.085,.105))*(1.-up);}
      else if(lv<9.5){float b=p.y-(.50+.05*sin(p.x*4.-.6));k=max(bd(b,0.,.022),bd(b,.05,.062))*(1.-up);k=max(k,(bd(p.z,.5,.525)+bd(p.z,.57,.58))*up);}
      else{float a=(p.x*mL+(p.y-.5)*mH*.55)/mL-step(.76,num.y)*.56;k=1.-ae(a-.20);k=max(k,bd(a,.235,.285));k=max(k,bd(a,.32,.35));k3=bd(a,.38,.395);}
      k3=min(k3,1.);q=mix(q,cc*mix(.75,1.,l),min(k,1.));q=mix(q,c3*mix(.8,1.,l),k3);}
      if(mtl.x>1.5){vec2 wv=vec2(vPo.x+vPo.z*.6,vPo.y-vPo.z*.6)*30.,t=floor(wv);float af=1.-smoothstep(.8,2.,fwidth(wv.x)+fwidth(wv.y)),tw=mod(t.x-t.y,4.)<2.?.55:1.28;q*=mix(.9,tw,af);float ric=mtl.y;q=mix(q,q*vec3(.95,.62,.28)+vec3(.05,.022,.0),ric*.5);}
      else if(mtl.x>.5){float br=texture2D(nt,vec2(vPo.x*.35+vPo.z*.35,vPo.y*7.)).r;q=mix(q,vec3(.75,.78,.8),.05)*(.72+.6*br);}q*=1.+(b.g-.5)*.4*o;q=mix(q,q*vec3(.36,.30,.24),.75*o*smoothstep(.4,.7,a.b*.6+a.r*.4));
      q=mix(q,vec3(.10,.08,.065),.7*o*(1.-smoothstep(0.,.6,vY))*smoothstep(.3,.6,b.r));q=mix(q,q*1.5,ed*.5);
      q=mix(q,mix(vec3(.11,.035,.012),vec3(.30,.105,.03),b.g),wR);
      vec3 bm=mtl.x>1.5?vec3(.035,.038,.042):mtl.x>.5?vec3(.72,.75,.77):bare;diffuseColor.rgb=mix(q,bm*(.7+b.g*.5),wB*(1.-wR*.6));float ow=step(.5,vO)*step(vO,1.5);if(vDm>.02){float ou=smoothstep(.50,.64,texture2D(nt,vPo.xy*.42+vPo.z*.37).r+vDm*.12)*smoothstep(.1,.5,vDm),li=texture2D(nt,vec2((vPo.x+vPo.z)*.12,vPo.y*2.6+(vPo.x-vPo.z)*.1)).g,af=1.-smoothstep(.02,.09,fwidth(vPo.y)*2.6),sk=ou*smoothstep(.60,.66,li)*mix(.35,1.,af);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.32*vDm*b.r),vec3(.20,.19,.18)*(.6+.6*b.g),sk*.75);}float mn=texture2D(nt,vPo.xy*.55+vPo.z*.31).r*.55+texture2D(nt,vPo.xy*2.3+vPo.zy).g*.45;wM=ow*smoothstep(0.,.12,mn-1.02+mud*(1.18-.55*smoothstep(.15,1.35,vPo.y)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.115,.065),vec3(.30,.22,.135),b.r)*(1.-.35*wet),wM);`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            'float roughnessFactor=mix(mix(roughness*.75,roughness+.18+(b.r-.5)*.4,o),.38,wB);if(mtl.x>1.5)roughnessFactor=clamp(roughnessFactor+mix(.38,-.08,mtl.y),.05,1.);roughnessFactor=mix(roughnessFactor,.92,wR);roughnessFactor=mix(roughnessFactor*(1.-.5*wet*ow),.95,wM);',
          )
          .replace(
            '#include <metalnessmap_fragment>',
            'float metalnessFactor=mix(mix(mix(metalness+(mtl.x>.5&&mtl.x<1.5?.38:0.),mtl.x>1.5?.1:.75,wB),.1,wR),0.,wM);',
          )
          .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n#define NOCOAT')
          .replace(
            '#include <lights_physical_fragment>',
            o.coat
              ? '#include <lights_physical_fragment>\nmaterial.clearcoat*=(mtl.x>1.5?smoothstep(-.1,.6,mtl.y):1.)*(1.-wB)*(1.-wR)*(1.-wM)*smoothstep(.15,.8,l);'
              : '#include <lights_physical_fragment>',
          );
    };
    m.customProgramCacheKey = () => 'paint' + (o.coat ? 'c' : '');
    m.userData.u = u;
    return m;
  }
  /* bruit sans carrelage : deux tirages décalés, choisis par un bruit plus lent */
  const UT = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);i+=77.;return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec4 ut(vec2 p){float k=vn(p*1.15)*7.,i=floor(k),f=k-i;vec2 dx=dFdx(p),dy=dFdy(p);vec4 A=textureGrad(nt,p+vec2(h1(vec2(i,3.)),h1(vec2(i,17.))),dx,dy),B=textureGrad(nt,p+vec2(h1(vec2(i+1.,3.)),h1(vec2(i+1.,17.))),dx,dy);return mix(A,B,smoothstep(.2,.8,f));}
vec3 K3(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float jo(float d,float w,float a){return 1.-smoothstep(w,w+a,d);}
float jc(float d,float w,float a,float s){return mix(jo(d,w,a),w*3.2/s,smoothstep(.10,.34,a/s));}
vec3 pb(vec3 p,vec3 n,float h,float s){vec3 x=dFdx(p),y=dFdy(p),r1=cross(y,n),r2=cross(n,x);float d=dot(x,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*s;return normalize(abs(d)*n-g);}
`;
  const PK = {
    /* dalles coulées une à une : taches, fissures et ton propres à chacune */
    dalle: (S, sale) =>
      `vec2 id=floor(vQ/${S}),q=fract(vQ/${S})*${S};float hh=h1(id);vec4 n1=ut(vQ*.045),n2=ut(vQ*.17+hh*3.);vec3 n3=texture2D(nt,vQ*2.3+hh).rgb;c=mix(K3(132.,126.,116.),K3(98.,92.,83.),smoothstep(.3,.7,n1.r*.6+n2.r*.4));c=mix(c,K3(44.,39.,34.),${sale}*smoothstep(.57,.72,n2.b*.72+n1.b*.28));c*=(.86+.26*hh)*(.86+.28*n3.g);float cr=jo(ut(vQ*.19+n2.rg*.06).a,.012,.03)*smoothstep(.5,.6,n1.g);c*=1.-.6*cr;vec2 e=min(q,${S}-q);float j=jc(min(e.x,e.y)+(n3.r-.5)*.012,.013,aa,${S});c*=1.-.6*j;h=n3.g*.3-j*1.1-cr*.8;`,
    /* murs de vieilles briques sous un enduit qui s'en va par plaques */
    brique: `float ro=floor(vQ.y/.25),bx=vQ.x/.5+mod(ro,2.)*.5+h1(vec2(ro,9.))*.12;vec2 id=vec2(floor(bx),ro),q=vec2(fract(bx)*.5,fract(vQ.y/.25)*.25);float hh=h1(id),h2=h1(id+31.);vec4 n1=ut(vQ*.062),n2=ut(vQ*.29);vec3 n3=texture2D(nt,vQ*2.7+hh*5.).rgb;c=mix(K3(140.,78.,57.),K3(102.,54.,41.),hh);c=mix(c,K3(74.,48.,42.),step(.88,h2)*.65);c=mix(c,K3(158.,104.,76.),step(h2,.1)*.5);c*=.8+.4*n3.g;vec2 e=min(q,vec2(.5,.25)-q);float j=jc(min(e.x,e.y)+(n3.r-.5)*.02,.011,aa,.25);c=mix(c,K3(96.,87.,77.)*(.8+.4*n3.b),j);float p=n1.r*.74+n2.r*.26+(n3.g-.5)*.035+.05*smoothstep(1.2,.0,vY),pm=1.-smoothstep(.43,.443,p);vec3 pc=mix(K3(190.,180.,158.),K3(142.,130.,110.),smoothstep(.35,.65,n2.b*.6+n1.b*.4))*(.86+.28*n3.b);pc*=1.-.35*smoothstep(1.4,.0,vY)*n2.g;c=mix(pc,c,1.-pm);c*=1.-.3*smoothstep(.02,.0,abs(p-.45))*(1.-pm);h=mix(n3.g*.3-j*.9+hh*.25,1.+n2.g*.35,pm);`,
    /* planches : chacune a son fil, ses nœuds et sa teinte */
    bois: `float pl=floor(vQ.y/.29),hh=h1(vec2(pl,floor(vQ.x*.11+h1(vec2(pl,5.))*4.)));vec2 g=vec2(vQ.x*.21+hh*7.,vQ.y*1.3+hh*3.);float wv=texture2D(nt,g*.6).r;vec3 a1=texture2D(nt,vec2(g.x,g.y+wv*.55)).rgb,a2=texture2D(nt,vec2(vQ.x*.5+hh*3.,vQ.y*7.1+wv)).rgb;float f=a1.g*.62+a2.r*.38,kn=smoothstep(.72,.8,texture2D(nt,vec2(vQ.x*.33+hh*5.,vQ.y*.9+hh)).b);c=mix(K3(192.,140.,84.),K3(112.,74.,44.),smoothstep(.3,.68,f));c=mix(c,K3(70.,42.,26.),kn*.7);c*=.82+.36*hh;float y=fract(vQ.y/.29)*.29,j=jc(min(y,.29-y),.003,aa,.29);c*=1.-.45*j;h=a2.r*.4-j*.6;`,
    parquet: `float pl=floor(vQ.y/.3),x0=vQ.x+h1(vec2(pl,1.))*4.,L=1.7,hh=h1(vec2(pl,floor(x0/L)));vec2 g=vec2(vQ.x*.24+hh*7.,vQ.y*1.5+hh*5.);float wv=texture2D(nt,g*.7).r;float f=texture2D(nt,vec2(g.x,g.y+wv*.5)).g*.6+texture2D(nt,vec2(vQ.x*.6,vQ.y*8.3)+hh).r*.4;c=mix(K3(182.,130.,80.),K3(126.,82.,46.),smoothstep(.3,.7,f))*(.78+.42*hh);float y=fract(vQ.y/.3)*.3,x=fract(x0/L)*L,j=jc(min(min(y,.3-y),min(x,L-x)),.004,aa,.3);c*=1.-.55*j;h=-j*.8+f*.15;`,
    carreaux: `vec2 id=floor(vQ),q=fract(vQ),e=min(q,1.-q);float hh=h1(id);vec4 n=ut(vQ*.35+hh*4.);c=mix(K3(216.,216.,208.),K3(186.,190.,186.),mod(id.x+id.y,2.))*(.9+.14*hh)*(.93+.14*n.r);float j=jc(min(e.x,e.y),.008,aa,1.);c=mix(c,K3(122.,124.,122.),j);h=-j;`,
    neuve: `float ro=floor(vQ.y/.125),bx=vQ.x/.25+mod(ro,2.)*.5;vec2 id=vec2(floor(bx),ro),q=vec2(fract(bx)*.25,fract(vQ.y/.125)*.125),e=min(q,vec2(.25,.125)-q);float hh=h1(id),h2=h1(id+31.);vec4 n=ut(vQ*.17);c=mix(K3(166.,94.,70.),K3(118.,62.,48.),hh);c=mix(c,K3(82.,50.,44.),step(.9,h2)*.7);c*=.82+.36*n.r;float j=jc(min(e.x,e.y),.007,aa,.125);c=mix(c,K3(168.,158.,144.)*(.86+.28*n.g),j);h=-j+hh*.2;`,
    zinc: `float s=vQ.x/.3125,sh=floor(vQ.x/1.25),r=fract(s),hh=h1(vec2(sh,floor(vQ.y/2.6+h1(vec2(sh,2.))*3.)));vec4 n=ut(vec2(vQ.x*.4,vQ.y*.13));c=K3(140.,148.,152.)*(.82+.3*hh)*(.8+.4*n.r);float up=smoothstep(.0,.1,r)*smoothstep(.26,.16,r);c*=1.-.3*jo(abs(r-.2),.02,.05+aa)+.18*up;c=mix(c,K3(122.,86.,58.),.35*smoothstep(.6,.72,n.b));h=up;`,
    crepi: `vec4 n=ut(vQ*.19),m=ut(vQ*.035);float g=texture2D(nt,vQ*3.1).g;c=mix(K3(214.,206.,188.),K3(194.,184.,164.),smoothstep(.3,.7,m.r*.6+n.r*.4))*(.93+.14*g);c*=1.-.16*smoothstep(1.4,.0,vY)*n.b;h=g*.5;`,
    tuiles: `float ro=floor(vQ.y/.2),bx=vQ.x/.22+mod(ro,2.)*.5;vec2 id=vec2(floor(bx),ro);float hh=h1(id),h2=h1(id+13.),y=fract(vQ.y/.2),x=fract(bx);vec4 n=ut(vQ*.19);c=mix(K3(178.,92.,62.),K3(128.,60.,44.),hh);c=mix(c,K3(98.,64.,54.),step(.88,h2)*.7);c*=(.62+.5*y)*(.84+.3*n.r);c=mix(c,K3(104.,112.,72.),.45*smoothstep(.6,.7,n.b));c*=1.-.45*jc(min(x,1.-x)*.22,.006,aa,.22);h=y*.8+sin(x*3.1416)*.4;`,
    terre: `vec4 a=ut(vQ*.031),b=ut(vQ*.13),d=texture2D(nt,vQ*1.9);c=mix(K3(152.,134.,106.),K3(112.,98.,78.),smoothstep(.25,.75,a.b*.5+b.r*.5))*(.78+.44*d.g);c=mix(c,K3(98.,114.,58.)*(.7+.6*d.r),.6*smoothstep(.42,.74,a.r*.5+b.g*.3+d.g*.2));c=mix(c,K3(84.,72.,56.),.6*smoothstep(.6,.68,b.b));h=d.g*.6+b.r*.4;`,
    herbe: `vec4 a=ut(vQ*.045),b=ut(vQ*.17),e=ut(vQ*.71);vec3 d=texture2D(nt,vec2(vQ.x*2.9,vQ.y*1.1)).rgb;c=mix(K3(98.,116.,52.),K3(142.,138.,76.),smoothstep(.36,.64,a.r*.6+b.r*.4));c=mix(c,K3(70.,92.,38.),.8*smoothstep(.45,.62,b.g*.6+e.r*.4));c*=.66+.7*d.g*.6+.28*e.g;c=mix(c,K3(120.,102.,72.),.55*smoothstep(.62,.7,a.b*.5+b.b*.5));h=d.g;`,
  };
  function surf(kind, clean, r0, r1, st, o = {}) {
    const m = std({ roughness: 1, ...o }),
      u = { nt: { value: NT }, L: st || { value: 0 }, P: state.P, r0: { value: r0 }, r1: { value: r1 } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      VS(s);
      s.fragmentShader =
        'uniform float r0,r1;float kk,hB;\n' +
        FH +
        UT +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            `l=L;kk=0.;{float aa=length(fwidth(vQ))*.75+.0015;vec3 c=vec3(1.);float h=0.;{${kind}}diffuseColor.rgb*=c;hB=h*(1.-smoothstep(.012,.05,aa));${clean ? `if(l>.004){vec4 a=ut(vQ*.17);vec3 b=ut(vQ*1.1).rgb;kk=smoothstep(a.b-.1,a.b+.1,l*1.5-.25);vec3 z;${clean};diffuseColor.rgb=mix(diffuseColor.rgb,z,kk);}` : ''}}`,
          )
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=pb(-vViewPosition,normal,hB*(1.-kk*.85),.016);')
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(r0,r1,kk);');
    };
    const key = 'p' + kind.length + kind.slice(-90) + clean;
    m.customProgramCacheKey = () => key;
    return m;
  }
  const proc = (k, r = 0.95, o) => surf(PK[k], '', r, r, null, o);
  const mats = {
    hfloor: surf(PK.dalle('3.2', '.4'), `z=vec3(.30,.32,.325)*(.95+b.g*.1);if(min(fract(vQ.x/3.2),fract(vQ.y/3.2))<.005)z*=.75`, 0.9, 0.25, state.F),
    floor: surf(PK.dalle('3.', '.62'), `z=vec3(.27,.295,.30)*(.94+b.g*.12);if(min(fract(vQ.x/3.),fract(vQ.y/3.))<.006)z*=.7`, 0.9, 0.32, state.F),
    wall: surf(PK.brique, `z=vY<1.02?vec3(.10,.24,.30):vec3(.80,.81,.78);z*=.95+b.g*.1`, 0.95, 0.7, state.W),
    wood: surf(PK.bois, `z=diffuseColor.rgb*1.25+.03;kk=l;diffuseColor.rgb*=mix(.62,.86,b.r)`, 0.9, 0.5, state.L),
    body: paint(0x46695a, 0x2f8c74, { r: 0.42 }),
    body2: paint(0xb5821f, 0xf2ab1a, { r: 0.42 }),
    red: paint(0x94301f, 0xd02a1c, { r: 0.34, w: 0.03 }),
    veh: paint(0x94301f, 0xd02a1c, { veh: 1, r: 0.34, w: 0.022, coat: 1 }),
    metal: paint(0x8f8b83, 0xc6cacb, { r: 0.36, m: 0.8, w: 0, rust: 0.7 }),
    alu: paint(0x8e8a81, 0xc9cccb, { r: 0.45, m: 0.55, w: 0.012, bare: 0xd8d8d4, rust: 0 }),
    dark: paint(0x3a3632, 0x2c3338, { r: 0.5, m: 0.35, w: 0.03, bare: 0x7d7f80, rust: 0.8 }),
    copper: paint(0x7d5136, 0xc47a48, { r: 0.38, m: 0.8, w: 0, rust: 0.5 }),
    card: paint(0x8c6a42, 0xc9985f, { r: 0.95, w: 0, rust: 0 }),
    jack: std({ color: 0x4a3527, roughness: 0.74 }),
    jean: std({ color: 0x2b3a50, roughness: 0.92 }),
    boot: std({ color: 0x241a14, roughness: 0.5 }),
    glove: std({ color: 0x4a3222, roughness: 0.62 }),
    scarf: std({ color: 0xd9a441, roughness: 0.95 }),
    hair: std({ color: 0x2a1c12, roughness: 0.8 }),
    hair2: std({ color: 0x6b4a26, roughness: 0.8 }),
    hair3: std({ color: 0x9a948a, roughness: 0.85 }),
    rubber: std({ color: 0x1f2022, roughness: 0.92 }),
    paper: std({ color: 0xece4d0, roughness: 0.95 }),
    glass: std({ color: 0xcfe6ea, emissive: 0xbfdde4, emissiveIntensity: 0.4, roughness: 0.2 }),
    lamp: std({ color: 0xffe6b0, emissive: 0xffcf80, emissiveIntensity: 3 }),
    vert9: std({ color: 0x1f6b43, roughness: 0.5 }),
    lampv: std({ color: 0x9fffb0, emissive: 0x3cff6a, emissiveIntensity: 1.6 }),
    verre: new THREE.MeshStandardMaterial({
      color: 0x9fb8bf,
      roughness: 0.06,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    tita: std({ color: 0x8f86b8, roughness: 0.24, metalness: 1 }),
    bleu: std({ color: 0x1f5fae, roughness: 0.3, metalness: 0.45 }),
    jal: std({ color: 0xd9dee2, roughness: 0.3, metalness: 0.95 }),
    jma: std({ color: 0xb08a3e, roughness: 0.38, metalness: 0.9 }),
    jca: std({ color: 0x17181b, roughness: 0.3, metalness: 0.35 }),
    fphil: std({ color: 0xffffff, emissive: 0xdfeaff, emissiveIntensity: 0.9, roughness: 0.2 }),
    led: std({ color: 0xeaf8ff, emissive: 0xbfe9ff, emissiveIntensity: 1.7, roughness: 0.25 }),
    ledr: std({ color: 0xd01c12, emissive: 0xff2414, emissiveIntensity: 1.3, roughness: 0.3 }),
    hv: std({ color: 0xff7414, roughness: 0.45 }),
    cel: std({ color: 0xc3ccd2, roughness: 0.28, metalness: 0.85 }),
    lfpb: std({ color: 0x2563b8, roughness: 0.4, metalness: 0.1 }),
    sol9: std({ color: 0xe9f3f1, roughness: 0.15, metalness: 0.2 }),
    plb: std({ color: 0x23262a, roughness: 0.55 }),
    rec: std({ color: 0x1a1c20, roughness: 0.3, metalness: 0.25 }),
    scan: std({ color: 0xff5a3c, emissive: 0xff3a1c, emissiveIntensity: 3 }),
    scanv: new THREE.MeshBasicMaterial({
      color: 0xff5030,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
    tyre: std({ color: 0x1b1c1d, roughness: 0.95 }),
    chrome: std({ color: 0xe2e6e8, roughness: 0.13, metalness: 1 }),
    white: std({ color: 0xf1ede2, roughness: 0.5 }),
    blk: paint(0x8e8a81, 0xc9cccb, { r: 0.5, m: 0.5, w: 0.012, bare: 0xd8d8d4, rust: 0 }),
    pal: std({ color: 0xcfd3d4, roughness: 0.35, metalness: 0.7 }),
    crk: std({ color: 0x9aa2a8, roughness: 0.3, metalness: 0.9 }),
    rod: std({ color: 0x9aa2a8, roughness: 0.35, metalness: 0.85 }),
    carb: std({ color: 0x1b1d21, roughness: 0.55, metalness: 0.3 }),
    carb2: std({ color: 0x15171a, roughness: 0.36, metalness: 0.35, side: THREE.DoubleSide }),
    mudm: std({ color: 0x5b4630, roughness: 1 }),
    frm: paint(0x3a3632, 0x2c3338, { r: 0.45, m: 0.4, w: 0.02, bare: 0x7d7f80, rust: 0.5 }),
    tyr: std({ color: 0x1b1c1d, roughness: 0.95 }),
    frma: paint(0xa9aaa4, 0xd3d8da, { r: 0.34, m: 0.8, w: 0, rust: 0 }),
    frmc: paint(0x1c1e22, 0x202329, { r: 0.3, m: 0.1, w: 0, rust: 0 }),
    gomR: std({ color: 0xc92a1c, roughness: 0.8 }),
    gomJ: std({ color: 0xe3b01f, roughness: 0.8 }),
    gomV: std({ color: 0x3fa35a, roughness: 0.8 }),
    gomB: std({ color: 0xece7da, roughness: 0.8 }),
    /* vitres teintées : vt se voit au travers, vo est pleine, pour les cabines sans intérieur */
    ...Object.fromEntries(
      [
        [0x0d1114, 0.78, 0.25],
        [0xa8611a, 0.55, 0.2],
        [0x1f5f9a, 0.52, 0.25],
        [0x2f7a52, 0.46, 0.2],
        [0xc4d2da, 0.9, 0.96],
        [0x050607, 0.97, 0.3],
        [0xd9a437, 0.82, 0.92],
        [0xcfd6d2, 0.32, 0],
      ].flatMap(([c, o, m], i) => [
        [
          'vt' + (i + 1),
          std({ color: c, transparent: true, opacity: o, roughness: i == 7 ? 0.3 : 0.05, metalness: m, side: THREE.DoubleSide, depthWrite: false }),
        ],
        ['vo' + (i + 1), std({ color: i == 7 ? 0x56615f : c, roughness: i == 7 ? 0.35 : 0.07, metalness: Math.max(0.3, m) })],
      ]),
    ),
    shl: std({ color: 0x30353a, roughness: 0.4 }),
    cable: std({ color: 0xf07a18, roughness: 0.5 }),
    win: std({ color: 0x1a262b, roughness: 0.1, metalness: 0.5, emissive: 0xffb45a, emissiveIntensity: 0 }),
    gold: std({ color: 0xe0b040, roughness: 0.22, metalness: 1 }),
    glassd: std({ color: 0x1a262b, roughness: 0.08, metalness: 0.55 }),
    lampr: std({ color: 0xb01c14, roughness: 0.3, emissive: 0x500600 }),
    riv0: std({ color: 0x2d6fae, roughness: 0.35 }),
    riv1: std({ color: 0xd8b13a, roughness: 0.35 }),
    riv2: std({ color: 0x4d8a4f, roughness: 0.35 }),
    hot: std({ color: 0xff9a3c, emissive: 0xff5a10, emissiveIntensity: 1.6 }),
    steel: std({ color: 0x9aa2a8, roughness: 0.35, metalness: 0.8 }),
    raw: std({ color: 0xc9cdd0, roughness: 0.55, metalness: 0.5 }),
    belt: std({ color: 0x2f3335, roughness: 0.95 }),
    clothr: std({ color: 0x8a3b2c, roughness: 0.95 }),
    cloth: std({ color: 0x3b5575, roughness: 0.95 }),
    phamp: std({ color: 0xffe2a4, emissive: 0xffc862, emissiveIntensity: 0.55, roughness: 0.2 }),
    phhal: std({ color: 0xfff6e2, emissive: 0xffecc4, emissiveIntensity: 1, roughness: 0.12 }),
    phxen: std({ color: 0xe6f0ff, emissive: 0xa9ccff, emissiveIntensity: 1.5, roughness: 0.08 }),
    phdio: std({ color: 0x2a3036, emissive: 0xe6f4ff, emissiveIntensity: 2, roughness: 0.3 }),
    feuv: new THREE.MeshStandardMaterial({
      color: 0xa3120e,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    feur: std({ color: 0xa50f0c, emissive: 0xff1206, emissiveIntensity: 0.85, roughness: 0.25 }),
    sombre: std({ color: 0x0f1113, roughness: 0.25, metalness: 0.4 }),
    verrer: std({ color: 0xc8201a, transparent: true, opacity: 0.34, roughness: 0.05, metalness: 0.1, depthWrite: false }),
    vitre: std({ color: 0x24343a, transparent: true, opacity: 0.46, roughness: 0.04, metalness: 0.25, side: THREE.DoubleSide, depthWrite: false }),
    ciel: std({ color: 0x8d8577, roughness: 1 }),
    pbris: std({ color: 0xa9c3c8, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
    capote: std({ color: 0x2f2b27, roughness: 0.95 }),
    garni: std({ color: 0x6d4028, roughness: 0.75, side: THREE.DoubleSide }),
    moq: std({ color: 0x26282a, roughness: 1, side: THREE.DoubleSide }),
    leather: std({ color: 0x5a3522, roughness: 0.7 }),
    skin: std({ color: 0xc58d6b, roughness: 0.7 }),
    skin2: std({ color: 0x7d5138, roughness: 0.7 }),
    skin3: std({ color: 0xe0b08e, roughness: 0.7 }),
  };

  /* ---------- moteur : sa forme suit les réglages ---------- */
  function vile(g, s, cr, zs, tl, zA, zB, cx, cy) {
    const K = s.kk | 0,
      cf = cr.cf,
      W = [];
    const bras = (z, a) => {
      const M = T(cx, cy, z, 0, 0, a),
        P = (x, y, ...q) => M.clone().multiply(T(x, y, 0, ...q));
      W.push(z);
      if (K == 1) cyl(g, 'crk', 0.205, 0.06, P(0, 0, H), 0.205, 28);
      else if (K == 3) {
        box(g, 'steel', 0.22, 0.36, 0.055, P(0, 0.01), 0.05);
        cyl(g, 'steel', 0.12, 0.056, P(0, -0.1, H), 0.12, 18);
      } else {
        cyl(g, 'crk', K == 2 ? 0.125 : 0.15, K == 2 ? 0.032 : 0.045, P(0, -0.03, H), K == 2 ? 0.125 : 0.15, 22);
        box(g, 'crk', K == 2 ? 0.08 : 0.13, 0.2, K == 2 ? 0.032 : 0.045, P(0, 0.08), 0.015);
      }
      if (K == 2)
        for (const [x, y] of [
          [-0.06, -0.08],
          [0.06, -0.08],
          [0, -0.12],
        ])
          cyl(g, 'dark', 0.028, 0.05, P(x, y, H), 0.028, 12);
      if (K == 4) for (const x of [-0.09, 0, 0.09]) cyl(g, 'gold', 0.034, 0.058, P(x, -0.11 + Math.abs(x) * 0.3, H), 0.034, 14);
    };
    const man = (z0, z1, a) => {
      const x = cx - Math.sin(a) * 0.14,
        y = cy + Math.cos(a) * 0.14;
      bar(g, 'crk', V(x, y, z0), V(x, y, z1), 0.036);
    };
    zs.forEach((z, i) => {
      const j = cr.row.map((q, k) => (q == i ? k : -1)).filter((k) => k >= 0),
        p = j.map((k) => cr.pin[k] + tl);
      if (cf == 2 && p.length > 1) {
        bras(z - 0.125, p[0]);
        man(z - 0.13, z, p[0]);
        cyl(g, 'crk', 0.19, 0.036, T(cx, cy, z, H), 0.19, 26);
        W.push(z);
        man(z, z + 0.13, p[1]);
        bras(z + 0.125, p[1]);
      } else {
        const o = cf == 2 ? -0.06 : 0;
        bras(z + o - 0.07, p[0]);
        man(z + o - 0.08, z + o + 0.08, p[0]);
        bras(z + o + 0.07, p[0]);
      }
    });
    /* pas de tourillon là où passe une bielle */
    W.sort((a, b) => a - b);
    let u = zA;
    const cut = W.filter((_, i) => 1);
    const gr = [];
    for (const z of cut) {
      const l = gr.at(-1);
      if (l && z - l[1] < 0.15) l[1] = z;
      else gr.push([z, z]);
    }
    for (const [a, b] of gr) {
      bar(g, 'crk', V(cx, cy, u), V(cx, cy, a), 0.045);
      u = b;
    }
    bar(g, 'crk', V(cx, cy, u), V(cx, cy, zB), 0.045);
  }
  /* ---------- électrique : stator, rotor, onduleur, batterie ---------- */
  let INV = 0;
  const CEL = ['plb', 'cel', 'lfpb', 'sol9'];
  /* n modules posés en grille : lx × lz au sol, h de haut */
  function modules(g, s, n, x, y, z, lx, h, lz) {
    if (s.eb && s.en == 1 && (s.e4 | 0) < 3) {
      const e4 = s.e4 | 0,
        m = CEL[s.eb | 0];
      box(g, 'dark', lx * 0.97, h * 0.12, lz * 0.97, T(x, y + h * 0.06, z), 0.006);
      if (e4 == 0) {
        const q = Math.min(lx, lz) / 7,
          a = Math.max(3, Math.round(lx / q)),
          b = Math.max(3, Math.round(lz / q));
        for (let i = 0; i < a; i++)
          for (let j = 0; j < b; j++) {
            const X = x - lx * 0.47 + ((i + 0.5) * lx * 0.94) / a,
              Z = z - lz * 0.47 + ((j + 0.5) * lz * 0.94) / b;
            cyl(g, m, q * 0.42, h * 0.82, T(X, y + h * 0.5, Z), q * 0.42, 10);
            cyl(g, 'steel', q * 0.2, h * 0.05 + 0.003, T(X, y + h * 0.93, Z), q * 0.2, 8);
          }
      } else {
        const N = e4 == 1 ? Math.max(8, n * 4) : Math.max(3, n + 1),
          w = (lx * 0.94) / N;
        for (let i = 0; i < N; i++) {
          const X = x - lx * 0.47 + (i + 0.5) * w;
          box(g, e4 == 1 ? (i % 2 ? 'alu' : m) : m, w * (e4 == 1 ? 0.8 : 0.9), h * 0.86, lz * 0.92, T(X, y + h * 0.52, z), e4 == 1 ? 0.003 : 0.008);
          for (const o of [-1, 1])
            box(g, o > 0 ? 'copper' : 'steel', w * 0.5, h * 0.1 + 0.004, lz * 0.12, T(X, y + h * 0.97, z + o * lz * 0.28), 0.002);
        }
      }
      return;
    }
    const c = CEL[s.eb | 0],
      nx = Math.max(1, Math.round(Math.sqrt((n * lx) / lz))),
      nz = Math.ceil(n / nx),
      dx = lx / nx,
      dz = lz / nz;
    for (let i = 0; i < n; i++) {
      const px = x - lx / 2 + ((i % nx) + 0.5) * dx,
        pz = z - lz / 2 + (((i / nx) | 0) + 0.5) * dz;
      box(g, c, dx * 0.9, h, dz * 0.9, T(px, y + h / 2, pz), Math.min(0.02, h * 0.2));
      if (!s.eb) {
        for (const o of [-1, 1]) cyl(g, o > 0 ? 'red' : 'metal', Math.min(dx, dz) * 0.09, h * 0.14 + 0.01, T(px + o * dx * 0.24, y + h * 1.04, pz));
        for (let k = 0; k < 3; k++) cyl(g, 'body2', Math.min(dx, dz) * 0.07, 0.008, T(px + (k - 1) * dx * 0.2, y + h + 0.003, pz - dz * 0.2));
      } else {
        box(g, 'dark', dx * 0.7, h * 0.06 + 0.004, dz * 0.12, T(px, y + h, pz), 0.002);
        for (const o of [-1, 1]) cyl(g, 'gold', Math.min(dx, dz) * 0.06, h * 0.1 + 0.006, T(px + o * dx * 0.28, y + h * 1.02, pz + dz * 0.22));
      }
    }
  }
  let HB9 = 1;
  const bouteille = (g, P, R, L, bl = 'bleu') => {
    if (HB9 == 3) {
      const at = (x, y, z, ...e) => P.clone().multiply(T(x, y, z, ...e));
      R *= 1.16;
      put(g, 'chrome', new THREE.CylinderGeometry(R, R, L - R * 1.2, 28), at(0, 0, 0));
      for (const o of [-1, 1]) put(g, 'chrome', new THREE.SphereGeometry(R, 24, 12), at(0, (o * (L - R * 1.2)) / 2, 0));
      for (const o of [-0.3, 0, 0.3]) tor(g, 'white', R * 1.01, 0.009, at(0, o * L, 0, H));
      cyl(g, 'white', R * 0.3, R * 0.7, at(R * 0.8, L * 0.3, 0, 0, 0, H), R * 0.3, 16);
      cyl(g, 'bleu', R * 0.2, R * 0.3, at(R * 1.2, L * 0.3, 0, 0, 0, H), R * 0.2, 14);
      return;
    }
    if (HB9 == 0 || HB9 == 2) {
      const m9 = HB9 ? 'carb' : 'steel',
        at = (x, y, z, ...e) => P.clone().multiply(T(x, y, z, ...e)),
        k9 = HB9 ? 0.9 : 1.12;
      R *= k9;
      put(g, m9, new THREE.CylinderGeometry(R, R, L - R, 26), at(0, 0, 0));
      for (const o of [-1, 1]) put(g, m9, new THREE.SphereGeometry(R, 24, 12), at(0, (o * (L - R)) / 2, 0));
      for (const o of HB9 ? [-0.3, 0, 0.3] : [-0.34, 0.34])
        put(g, HB9 ? 'gold' : bl, new THREE.CylinderGeometry(R * 1.015, R * 1.015, L * (HB9 ? 0.03 : 0.06), 26), at(0, o * L, 0));
      put(g, 'gold', new THREE.CylinderGeometry(R * 0.22, R * 0.3, R * 0.5, 14), at(0, L / 2 + R * 0.1, 0));
      return;
    }
    const at = (x, y, z, ...e) => P.clone().multiply(T(x, y, z, ...e));
    put(g, 'rec', new THREE.CylinderGeometry(R, R, L - R, 26), at(0, 0, 0));
    for (const o of [-1, 1]) put(g, 'rec', new THREE.SphereGeometry(R, 24, 12), at(0, (o * (L - R)) / 2, 0));
    for (const o of [-0.28, 0.28]) put(g, bl, new THREE.CylinderGeometry(R * 1.02, R * 1.02, L * 0.07, 26), at(0, o * L, 0));
    put(g, 'gold', new THREE.CylinderGeometry(R * 0.22, R * 0.3, R * 0.5, 14), at(0, L / 2 + R * 0.1, 0));
  };
  /* pignon, courroie ou cardan : la même sortie pour tous les moteurs sans pistons à essence */
  function roue9(E, part, s, X, Y, zf, R) {
    let g;
    {
      const sz = -zf - 0.14,
        w = (E.wheel = grp((g = part('sprocket', 0.3, -0.02, -0.6, 0.3, Y, sz)), T(X, Y, sz))),
        sr = Math.max(0.07, 0.2 - s.g * 0.0045),
        ro = s.kg == 3 ? 'gold' : s.kg == 2 || s.kg == 5 ? 'steel' : 'dark';
      if (s.kg == 1 || s.kg == 6 || s.kg == 6) {
        cyl(w, 'steel', sr, 0.1, T(0, 0, 0, H), sr, 28);
        for (const o of [-1, 1]) cyl(w, 'dark', sr + 0.025, 0.012, T(0, 0, o * 0.055, H), sr + 0.025, 28);
        tor(w, 'rubber', sr + 0.005, 0.022, T(0, 0, 0));
      } else {
        cyl(w, ro, sr, 0.05, T(0, 0, 0, H));
        for (let i = 0; i < 12; i++)
          box(w, ro, 0.04, 0.05, 0.045, T(Math.cos((i * PI) / 6) * (sr + 0.01), Math.sin((i * PI) / 6) * (sr + 0.01), 0, 0, 0, (i * PI) / 6), 0.006);
      }
      cyl(w, 'metal', 0.05, 0.09, T(0, 0, 0, H));
      if (s.kg == 4 || s.kg == 7) {
        while (w.list.length) w.list.pop().g.dispose();
        cyl(w, 'steel', 0.06, 0.1, T(0, 0, 0.02, H), 0.1, 22);
        for (let i = 0; i < 14; i++)
          box(w, 'steel', 0.03, 0.02, 0.05, T(Math.cos(i * 0.4488) * 0.085, Math.sin(i * 0.4488) * 0.085, 0.01, 0, 0, i * 0.4488), 0.004);
        cyl(g, 'blk', 0.15, 0.16, T(X, Y, sz + 0.02, H), 0.15, 26);
        cyl(g, 'blk', 0.1, 0.12, T(X - 0.15, Y, sz - 0.02, 0, 0, H), 0.12, 22);
        cyl(g, 'steel', 0.042, 0.56, T(X - 0.42, Y, sz - 0.02, 0, 0, H), 0.042, 16);
        for (const x of [-0.24, -0.66]) {
          box(g, 'steel', 0.07, 0.13, 0.05, T(X + x, Y, sz - 0.02), 0.012);
          box(g, 'steel', 0.07, 0.05, 0.13, T(X + x - 0.05, Y, sz - 0.02), 0.012);
          cyl(g, 'gold', 0.018, 0.15, T(X + x - 0.025, Y, sz - 0.02, H), 0.018, 10);
        }
        for (let i = 0; i < 6; i++)
          cyl(g, 'dark', 0.014, 0.02, T(X + Math.cos(i * 1.047) * 0.12, Y + Math.sin(i * 1.047) * 0.12, sz - 0.065, H), 0.014, 6);
      }
      if (s.ez) {
        const z1 = -zf - 0.05,
          r9 = s.ez == 1 ? Math.min(R * 0.82, 0.27) : 0.19;
        if (s.ez == 1) {
          tor(g, 'steel', r9, 0.035, T(X, Y, z1));
          for (let i = 0; i < 30; i++)
            box(
              g,
              'dark',
              0.02,
              0.02,
              0.06,
              T(X + Math.cos(i * 0.2094) * (r9 - 0.036), Y + Math.sin(i * 0.2094) * (r9 - 0.036), z1, 0, 0, i * 0.2094),
              0.003,
            );
          for (let i = 0; i < 3; i++) {
            const a = i * 2.094 + 0.5,
              c = (r9 - 0.03) * 0.62,
              r1 = (r9 - 0.03) * 0.33,
              x = X + Math.cos(a) * c,
              y = Y + Math.sin(a) * c;
            cyl(g, 'gold', r1, 0.05, T(x, y, z1, H), r1, 22);
            for (let j = 0; j < 12; j++)
              box(g, 'gold', 0.022, 0.02, 0.048, T(x + Math.cos(j * 0.5236) * r1, y + Math.sin(j * 0.5236) * r1, z1, 0, 0, j * 0.5236), 0.003);
            cyl(g, 'dark', 0.02, 0.07, T(x, y, z1, H), 0.02, 10);
          }
          cyl(g, 'steel', (r9 - 0.03) * 0.29, 0.055, T(X, Y, z1, H), (r9 - 0.03) * 0.29, 20);
        } else {
          box(g, 'blk', 0.5, 0.42, 0.16, T(X + 0.05, Y, z1), 0.05);
          for (let i = 0; i < 6; i++) box(g, 'blk', 0.012, 0.38, 0.18, T(X - 0.15 + i * 0.08, Y, z1), 0.003);
          cyl(g, 'steel', 0.09, 0.03, T(X + 0.16, Y + 0.06, z1 - 0.09, H), 0.09, 22);
          cyl(g, 'gold', 0.06, 0.035, T(X + 0.16, Y - 0.1, z1 - 0.09, H), 0.06, 20);
          box(g, 'dark', 0.1, 0.09, 0.1, T(X + 0.1, Y + 0.25, z1), 0.012);
          bar(g, 'red', V(X + 0.1, Y + 0.27, z1), V(X + 0.17, Y + 0.4, z1), 0.014);
          ball(g, 'red', X + 0.17, Y + 0.41, z1, 0.03, 0.03, 0.03);
        }
      }
    }
  }
  /* gabarit de chaque moteur : rayon, longueur, hauteur d'axe, hauteur de l'arrivée d'énergie */
  const gU = (s) => {
    if (s.en == 3) {
      const R = 0.19 + s.pe * 0.009,
        Y = 0.52;
      return { R, L: 0.74 + s.pe * 0.022, Y, yo: Y + R + 0.1 };
    }
    if (s.en == 4) return { R: 0.3, L: 0.5 + (s.v3 ? (s.uv == 2 ? 0.62 : 0.34 + s.pe * 0.017) : 0), Y: 0.42, yo: 1.02 + s.pe * 0.012 };
    const Y = 0.56;
    return { R: 0.3, L: [0.3, 0.24, 0.52][s.ua | 0], Y, yo: Y + [0.52, 0.42, 0.56][s.ua | 0] + s.pe * 0.008 };
  };
  /* les organes propres à chaque énergie : tôles, roulements, compresseur, distribution, séchage. Chacun se voit sur le moteur */
  function plusE9(E, s, X, Y, R, L, zf, yo, fx) {
    const g = E.parts.carter,
      c = E.parts.crank,
      o = E.parts.cover,
      Q = R + (s.ro && !fx ? 0.03 : 0.004),
      e = (k) => s[k] | 0;
    /* une fenêtre dans la carcasse montre l'empilage de tôles */ {
      const n = [5, 13, 17][e('e1')],
        m = ['dark', 'steel', 'chrome'][e('e1')],
        w = L * (fx ? 0.4 : 0.3);
      for (let i = 0; i < n; i++) tor(g, m, Q + 0.004, [0.011, 0.0045, 0.003][e('e1')], T(X, Y, -w / 2 + (w * i) / (n - 1)));
    }
    /* roulement avant */ {
      const z = zf + 0.028,
        q = 0.078;
      tor(c, e('e2') == 2 ? 'copper' : 'steel', q + 0.022, 0.014, T(X, Y, z));
      if (e('e2') < 2)
        for (let i = 0; i < 9; i++)
          ball(c, e('e2') ? 'white' : 'chrome', X + Math.cos(i * 0.698) * q, Y + Math.sin(i * 0.698) * q, z + 0.008, 0.017, 0.017, 0.017);
      else
        for (let i = 0; i < 6; i++)
          box(c, 'copper', 0.045, 0.04, 0.035, T(X + Math.cos(i * 1.047) * q, Y + Math.sin(i * 1.047) * q, z + 0.006, 0, 0, i * 1.047), 0.006);
    }
    /* carte de pilotage, posée contre l'onduleur */ {
      const x = X - 0.275,
        y = yo + 0.03,
        m = e('e3');
      box(o, m ? 'vert9' : 'dark', 0.035, 0.13, 0.26, T(x, y, 0), 0.005);
      if (!m)
        for (let i = 0; i < 6; i++)
          cyl(o, 'steel', 0.014, 0.03, T(x - 0.03, y + (i % 2 ? 0.03 : -0.03), -0.08 + (i >> 1) * 0.08, 0, 0, H), 0.014, 12);
      else {
        box(o, 'dark', 0.02, 0.05, 0.06, T(x - 0.025, y, m == 2 ? -0.05 : 0), 0.003);
        for (let i = 0; i < 5; i++) box(o, i % 2 ? 'gold' : 'dark', 0.012, 0.015, 0.02, T(x - 0.022, y + 0.045, -0.1 + i * 0.05), 0.002);
        if (m == 2) {
          tor(o, 'copper', 0.032, 0.012, T(x - 0.035, y, 0.06, 0, H));
          box(o, 'lamp', 0.01, 0.012, 0.012, T(x - 0.024, y - 0.045, 0.1), 0.002);
        } else box(o, 'lampv', 0.01, 0.012, 0.012, T(x - 0.024, y - 0.045, 0.1), 0.002);
      }
    }
    /* isolant des bobines */ if (e('e6') == 1) {
      cyl(g, 'resin', R * 0.87, 0.022, T(X, Y, zf + 0.013, H), R * 0.87, 44);
      tor(g, 'resin', R * 0.7, 0.036, T(X, Y, zf + 0.02));
    }
    if (e('e6') == 2)
      for (let i = 0; i < 24; i++) {
        const a = (i * PI) / 12;
        tor(g, 'lain', 0.03, 0.011, T(X + Math.cos(a) * R * 0.84, Y + Math.sin(a) * R * 0.84, zf + 0.03, H, 0, 0).multiply(T(0, 0, 0, 0, 0, a)));
      }
    /* boîte à bornes : étoile, triangle, ou les deux avec leur contacteur */ {
      const a = 2.5,
        x = X + Math.cos(a) * (R + 0.06),
        y = Y + Math.sin(a) * (R + 0.06),
        z = -L * 0.16,
        m = e('e7'),
        k = Math.min(1, L * 1.8),
        P = [0, 1, 2].map((i) => V(x + 0.012 + Math.cos(i * 2.094 + H) * 0.04 * k, y + 0.052, z + Math.sin(i * 2.094 + H) * 0.04 * k)),
        ct = V(x + 0.012, y + 0.055, z);
      box(g, 'dark', 0.15 * k, 0.09, 0.15 * k, T(x, y, z), 0.012);
      for (const p of P) cyl(g, 'gold', 0.011, 0.024, T(p.x, p.y, p.z), 0.011, 10);
      if (m != 1) for (const p of P) bar(g, 'copper', p, ct, 0.007);
      if (m) for (let i = 0; i < 3; i++) bar(g, m == 2 ? 'red' : 'copper', P[i], P[(i + 1) % 3], 0.007);
      if (m == 2) {
        box(g, 'hv', 0.07 * k, 0.1, 0.09 * k, T(x - 0.11 * k, y + 0.02, z), 0.008);
        box(g, 'lampv', 0.012, 0.012, 0.012, T(x - 0.11 * k, y + 0.075, z), 0.002);
      }
    }
  }
  /* la pile : ses plaques, sa membrane, l'air qu'on lui pousse, l'eau qu'on lui rend, et sa réserve de courant */
  function pile9(g, s, x, y, z) {
    const e = (k) => s[k] | 0,
      pl = ['dark', 'steel', 'tit9'][e('p6')],
      me = ['gold', 'white', 'red'][e('p1')],
      n = [15, 21, 21][e('p6')];
    box(g, 'raw', 0.44, 0.5, 0.5, T(x, y, z), 0.02);
    for (let i = 0; i < n; i++) box(g, i % 2 ? pl : me, 0.27 / n, 0.44, 0.53, T(x - 0.19 + (i * 0.378) / (n - 1), y, z), 0.002);
    for (const q of [-0.22, 0.22]) for (const w of [-0.2, 0.2]) cyl(g, 'steel', 0.018, 0.54, T(x, y + q, z + w, 0, 0, H), 0.018, 8);
    {
      const p2 = e('p2'),
        X = x + 0.06,
        Yy = y + 0.33;
      if (!p2) for (let i = 0; i < 5; i++) box(g, 'dark', 0.3, 0.012, 0.03, T(x, y + 0.262, z - 0.12 + i * 0.06, 0.5), 0.002);
      if (p2 == 1) {
        cyl(g, 'dark', 0.1, 0.09, T(X, Yy, z, H), 0.1, 26);
        for (let i = 0; i < 8; i++)
          box(g, 'raw', 0.07, 0.008, 0.02, T(X + Math.cos(i * 0.785) * 0.045, Yy + Math.sin(i * 0.785) * 0.045, z + 0.05, 0, 0, i * 0.785), 0.002);
        box(g, 'dark', 0.1, 0.06, 0.07, T(X - 0.1, Yy - 0.04, z), 0.008);
      }
      if (p2 == 2) {
        tor(g, 'raw', 0.085, 0.038, T(X, Yy + 0.03, z));
        cyl(g, 'raw', 0.07, 0.05, T(X, Yy + 0.03, z + 0.03, H), 0.04, 24);
        cyl(g, 'body2', 0.062, 0.2, T(X, Yy + 0.03, z - 0.14, H), 0.062, 24);
        pipe(g, 'steel', [V(X - 0.08, Yy + 0.08, z), V(X - 0.18, Yy + 0.05, z), V(x - 0.16, y + 0.24, z + 0.05)], 0.026);
      }
    }
    if (e('p5') == 1) {
      cyl(g, 'verre', 0.055, 0.3, T(x - 0.1, y - 0.02, z + 0.34), 0.055, 22);
      cyl(g, 'bleu', 0.05, 0.14, T(x - 0.1, y - 0.1, z + 0.34), 0.05, 20);
      cyl(g, 'steel', 0.06, 0.02, T(x - 0.1, y + 0.14, z + 0.34), 0.06, 22);
      pipe(g, 'steel', [V(x - 0.1, y + 0.15, z + 0.34), V(x - 0.1, y + 0.22, z + 0.32), V(x - 0.06, y + 0.2, z + 0.25)], 0.014);
    }
    if (e('p5') == 2) {
      cyl(g, 'raw', 0.05, 0.36, T(x, y - 0.1, z + 0.33, 0, 0, H), 0.05, 22);
      for (const q of [-0.17, 0.17]) cyl(g, 'gold', 0.058, 0.03, T(x + q, y - 0.1, z + 0.33, 0, 0, H), 0.058, 22);
      for (const q of [-0.12, 0.12])
        pipe(g, 'steel', [V(x + q, y - 0.06, z + 0.33), V(x + q, y + 0.05, z + 0.32), V(x + q, y + 0.06, z + 0.25)], 0.013);
    }
    if (e('p4') == 1) {
      box(g, 'dark', 0.3, 0.16, 0.16, T(x + 0.02, y - 0.3, z + 0.44), 0.012);
      modules(g, { eb: 1 }, 3, x + 0.02, y - 0.22, z + 0.44, 0.28, 0.07, 0.14);
    }
    if (e('p4') == 2)
      for (let i = 0; i < 6; i++) {
        cyl(g, 'bleu', 0.042, 0.15, T(x - 0.11 + (i % 3) * 0.1, y - 0.28, z + 0.42 + ((i / 3) | 0) * 0.1), 0.042, 18);
        cyl(g, 'steel', 0.036, 0.012, T(x - 0.11 + (i % 3) * 0.1, y - 0.2, z + 0.42 + ((i / 3) | 0) * 0.1), 0.036, 16);
      }
  }
  /* les organes de la turbine, de la vapeur et de l'air */
  function plusU9(E, s, X, Y, R, L, zf, yo, D) {
    const g = E.parts.carter,
      c = E.parts.crank,
      o = E.parts.cover,
      e = (k) => s[k] | 0,
      d = (k) => s[k] ?? 5,
      C = (G, m, r1, h, z, r2 = r1) => cyl(G, m, r1, h, T(X, Y, z, H), r2, 40);
    if (s.en == 3) {
      const { z1, z2, z3 } = D;
      /* compresseur : une roue centrifuge dans sa volute, ou des étages en plus */ {
        const n = 2 + Math.round(d('t9') * 0.7);
        for (let i = 0; i < n; i++) tor(g, 'steel', R * (0.845 - i * 0.008), 0.008, T(X, Y, z1 + L * 0.13 - (i * L * 0.26) / Math.max(1, n - 1)));
        if (e('t1')) {
          const q = e('t1') == 1 ? 1.12 : 0.98,
            z = z1 - L * 0.08;
          tor(g, 'raw', R * q, R * 0.2, T(X, Y, z));
          C(g, 'raw', R * q, R * 0.22, z);
          for (let i = 0; i < 10; i++)
            cyl(g, 'dark', 0.01, 0.03, T(X + Math.cos(i * 0.628) * R * (q + 0.1), Y + Math.sin(i * 0.628) * R * (q + 0.1), z + R * 0.18, H), 0.01, 6);
          pipe(g, 'raw', [V(X + R * q, Y + R * 0.3, z), V(X + R * (q + 0.22), Y, z - 0.04), V(X + R * 1.02, Y - R * 0.1, z2 + 0.04)], R * 0.16);
        }
      }
      /* chambre */ if (e('t2') == 1) {
        C(g, 'steel', R * 1.17, L * 0.2, z2);
        for (const q of [-1, 1]) tor(g, 'gold', R * 1.17, 0.012, T(X, Y, z2 + q * L * 0.1));
      }
      if (e('t2') == 2)
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4 + 0.39,
            x = X + Math.cos(a) * R * 1.13,
            y = Y + Math.sin(a) * R * 1.13;
          cyl(g, 'bleu', 0.027, L * 0.24, T(x, y, z2 + 0.01, H), 0.027, 14);
          cyl(g, 'gold', 0.015, 0.05, T(x, y, z2 + L * 0.13 + 0.02, H), 0.015, 10);
        }
      /* aubes refroidies */ if (e('t3') == 1)
        for (let i = 0; i < 4; i++) {
          const a = i * H + 0.2,
            p = (r1, z) => V(X + Math.cos(a) * r1, Y + Math.sin(a) * r1, z);
          pipe(g, 'bleu', [p(R * 0.8, z1), p(R * 1.28, z1 - 0.03), p(R * 1.3, z2), p(R * 1.18, z3 + 0.03), p(R * 0.96, z3)], 0.013);
        }
      if (e('t3') == 2) {
        tor(g, 'chrome', R * 1.02, 0.022, T(X, Y, z3 + L * 0.08));
        for (let i = 0; i < 20; i++)
          box(
            c,
            'chrome',
            R * 0.4,
            0.014,
            0.052,
            T(X + Math.cos(i * 0.314) * R * 0.56, Y + Math.sin(i * 0.314) * R * 0.56, z3 + 0.006, 0, 0, i * 0.314).multiply(T(0, 0, 0, 0.55)),
            0.002,
          );
      }
      /* paliers */ if (e('t6') == 1) {
        tor(g, 'bleu', R * 0.4, 0.026, T(X, Y, zf - 0.02));
        for (let i = 0; i < 10; i++)
          cyl(g, 'dark', 0.008, 0.02, T(X + Math.cos(i * 0.628) * R * 0.4, Y + Math.sin(i * 0.628) * R * 0.4, zf + 0.008, H), 0.008, 8);
      }
      if (e('t6') == 2)
        for (let i = 0; i < 8; i++)
          box(
            g,
            'copper',
            0.05,
            0.045,
            0.04,
            T(X + Math.cos(i * 0.785) * R * 0.42, Y + Math.sin(i * 0.785) * R * 0.42, zf - 0.01, 0, 0, i * 0.785),
            0.008,
          );
      if (!e('t6')) {
        cyl(o, 'gold', 0.045, 0.12, T(X - R * 0.85, Y + R * 0.8, 0.24), 0.045, 18);
        pipe(o, 'cable', [V(X - R * 0.85, Y + R * 0.8 - 0.06, 0.24), V(X - R * 0.8, Y + 0.02, zf - 0.02), V(X - R * 0.5, Y, zf - 0.02)], 0.009);
      }
      /* sortie */ {
        const x = X - R * 2.5,
          y = Y - 0.1,
          z = z3 + 0.1;
        if (e('t7') == 1) {
          cyl(g, 'raw', R * 0.72, 0.34, T(x + 0.08, y, z, 0, 0, H), R * 0.72, 32);
          for (const q of [-0.17, 0.17]) tor(g, 'steel', R * 0.72, 0.014, T(x + 0.08 + q, y, z, 0, H));
          for (let i = 0; i < 12; i++)
            box(g, 'dark', 0.012, 0.02, 0.02, T(x - 0.095, y + Math.cos(i * 0.524) * R * 0.56, z + Math.sin(i * 0.524) * R * 0.56), 0.003);
        }
        if (e('t7') == 2) {
          cyl(g, 'copper', R * 0.5, 0.2, T(x - 0.06, y, z, 0, 0, H), R * 0.5, 30);
          for (let i = 0; i < 12; i++)
            box(
              g,
              'steel',
              0.1,
              R * 0.24,
              0.008,
              T(x - 0.18, y + Math.cos(i * 0.524) * R * 0.46, z + Math.sin(i * 0.524) * R * 0.46, -i * 0.524 + 0, 0, 0).multiply(T(0, 0, 0, H)),
              0.002,
            );
          tor(g, 'gold', R * 0.52, 0.014, T(x + 0.02, y, z, 0, H));
          tor(g, 'chrome', R * 0.3, 0.01, T(x - 0.02, y, z, 0, H));
          for (let i = 0; i < 6; i++)
            cyl(
              g,
              'gold',
              0.01,
              R * 0.3,
              T(x - 0.03, y + Math.cos(i * 1.047) * R * 0.34, z + Math.sin(i * 1.047) * R * 0.34, i * 1.047, 0, 0),
              0.01,
              8,
            );
        }
      }
      /* température : l'anneau de la turbine vire au rouge */ tor(
        g,
        d('t8') > 6 ? 'hot' : d('t8') < 4 ? 'steel' : 'copper',
        R * 1.0,
        0.007 + d('t8') * 0.0016,
        T(X, Y, z3 - L * 0.02),
      );
      /* filtre */ if (e('tf') == 1)
        for (let i = 0; i < 16; i++) {
          const a = (i * PI) / 8;
          cyl(g, 'dark', 0.028, 0.09, T(X + Math.cos(a) * R * 1.24, Y + Math.sin(a) * R * 1.24, zf - 0.03, H), 0.018, 12);
        }
      if (e('tf') == 2) {
        for (let i = 0; i < 30; i++) {
          const a = (i * PI) / 15;
          box(
            g,
            i % 2 ? 'lain' : 'white',
            0.05,
            0.012,
            0.11,
            T(X + Math.cos(a) * R * 1.23, Y + Math.sin(a) * R * 1.23, zf - 0.03, 0, 0, a + 0.4),
            0.002,
          );
        }
        tor(g, 'dark', R * 1.27, 0.012, T(X, Y, zf + 0.03));
      }
      /* carburant et ralenti : la pastille de la pompe et son levier */ {
        cyl(o, ['bleu', 'gold', 'vert9'][e('t4')], 0.034, 0.09, T(X - 0.08, yo + 0.07, 0.12), 0.034, 18);
        const a = -0.7 + d('t5') * 0.14;
        bar(o, 'steel', V(X + 0.06, yo + 0.04, 0.1), V(X + 0.06 + Math.sin(a) * 0.1, yo + 0.04 + Math.cos(a) * 0.1, 0.1), 0.009);
        ball(o, 'red', X + 0.06 + Math.sin(a) * 0.1, yo + 0.04 + Math.cos(a) * 0.1, 0.1, 0.017, 0.017, 0.017);
      }
    }
    if (s.en == 4) {
      const { CY, yb, h } = D,
        v1 = e('v1');
      for (const [z, r0] of CY) {
        const x = X + r0 + 0.09;
        if (v1 == 1) {
          cyl(g, 'body2', 0.058, h * 0.95, T(x + 0.03, yb + h / 2 + 0.02, z), 0.058, 24);
          for (const q of [-1, 1]) cyl(g, 'gold', 0.066, 0.024, T(x + 0.03, yb + h / 2 + 0.02 + q * h * 0.47, z), 0.066, 24);
        }
        if (v1 == 2)
          for (const y of [yb + 0.06, yb + h - 0.02])
            for (const q of [-0.05, 0.05]) {
              cyl(g, 'chrome', 0.009, 0.13, T(x + 0.1, y, z + q, 0, 0, H), 0.009, 10);
              for (let i = 0; i < 4; i++) tor(g, 'steel', 0.02, 0.005, T(x + 0.085 + i * 0.018, y, z + q, 0, H));
              cyl(g, 'gold', 0.024, 0.014, T(x + 0.16, y, z + q, 0, 0, H), 0.024, 14);
            }
        if (e('v2')) {
          const P = [];
          for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * PI * 6;
            P.push(V(X + Math.cos(a) * 0.06, yo + 0.0 + Math.sin(a) * 0.06, zf * 0.7 - 0.02 - i * 0.0042));
          }
          if (z == CY[0][0]) pipe(g, e('v2') == 2 ? 'hot' : 'copper', P, 0.012);
          tor(g, e('v2') == 2 ? 'hot' : 'copper', r0 * 0.8, 0.011, T(X, yb + h + 0.075, z, H));
        }
      }
      if (!e('v7')) {
        cyl(g, 'steel', 0.03, 0.16, T(X - 0.3, 0.3, -0.02), 0.03, 18);
        cyl(g, 'gold', 0.037, 0.02, T(X - 0.3, 0.38, -0.02), 0.037, 18);
        bar(g, 'chrome', V(X - 0.3, 0.38, -0.02), V(X - 0.05, Y - 0.02, -0.02), 0.01);
        pipe(g, 'copper', [V(X - 0.3, 0.22, -0.02), V(X - 0.38, 0.2, 0), V(X - 0.44, 0.26, 0.02)], 0.01);
      }
    }
    if (s.en == 5) {
      const { tops } = D;
      for (const f of tops) {
        if (e('a6') == 1)
          for (const q of [-0.03, 0.03]) {
            for (let j = 0; j < 3; j++) put(g, 'steel', new THREE.TorusGeometry(0.016, 0.0045, 6, 14), f(q, 0.035 + j * 0.013, 0, H));
            put(g, 'gold', new THREE.CylinderGeometry(0.018, 0.018, 0.01, 12), f(q, 0.076, 0));
          }
        if (e('a6') == 2) {
          put(g, 'copper', new THREE.CylinderGeometry(0.034, 0.034, 0.07, 18), f(0, 0.06, 0));
          put(g, 'dark', new THREE.CylinderGeometry(0.037, 0.037, 0.012, 18), f(0, 0.1, 0));
          put(g, 'lampv', new THREE.BoxGeometry(0.012, 0.012, 0.012), f(0, 0.112, 0));
        }
      }
      {
        const a = -0.8 + d('a7') * 0.16,
          x = X - 0.13,
          y = Y - 0.02,
          z = zf + 0.03;
        cyl(g, 'dark', 0.045, 0.02, T(x, y, z, H), 0.045, 20);
        bar(g, 'gold', V(x, y, z + 0.015), V(x + Math.sin(a) * 0.11, y + Math.cos(a) * 0.11, z + 0.015), 0.009);
        ball(g, 'red', x + Math.sin(a) * 0.11, y + Math.cos(a) * 0.11, z + 0.015, 0.015, 0.015, 0.015);
      }
      tor(c, ['bois9', 'rubber', 'white'][e('a8')], 0.052, 0.016, T(X, Y, zf + 0.035));
      tor(c, 'steel', 0.072, 0.008, T(X, Y, zf + 0.03));
      if (e('a4') == 1) {
        box(o, 'steel', 0.16, 0.09, 0.14, T(X, yo - 0.03, -0.04), 0.02);
        cyl(o, 'gold', 0.035, 0.05, T(X, yo + 0.035, -0.04), 0.035, 18);
      }
      if (e('a4') == 2) {
        box(o, 'vert9', 0.15, 0.012, 0.11, T(X, yo + 0.042, 0.1), 0.002);
        box(o, 'dark', 0.05, 0.012, 0.05, T(X, yo + 0.053, 0.1), 0.002);
        for (const q of [-0.05, 0.05]) box(o, 'lampv', 0.01, 0.01, 0.01, T(X + q, yo + 0.053, 0.13), 0.002);
      }
      if (e('a9') == 1) {
        cyl(o, 'verre', 0.045, 0.2, T(X - 0.24, yo + 0.02, 0.1), 0.045, 20);
        for (let i = 0; i < 22; i++)
          ball(
            o,
            i % 5 ? 'bleu' : 'white',
            X - 0.24 + (((i * 37) % 11) / 11 - 0.5) * 0.055,
            yo - 0.06 + (i % 8) * 0.02,
            0.1 + (((i * 53) % 7) / 7 - 0.5) * 0.055,
            0.012,
            0.012,
            0.012,
          );
        for (const q of [-0.1, 0.1]) cyl(o, 'steel', 0.05, 0.018, T(X - 0.24, yo + 0.02 + q, 0.1), 0.05, 20);
      }
      if (e('a9') == 2) {
        box(o, 'alu', 0.1, 0.2, 0.18, T(X - 0.26, yo, 0.06), 0.01);
        for (let i = 0; i < 8; i++) box(o, 'white', 0.105, 0.006, 0.16, T(X - 0.26, yo - 0.08 + i * 0.022, 0.06), 0.001);
        pipe(o, 'bleu', [V(X - 0.21, yo + 0.06, 0.06), V(X - 0.14, yo + 0.06, 0.08), V(X - 0.09, yo, 0.1)], 0.013);
      }
      if (e('a5')) {
        const p = E.parts.sprocket;
        pipe(
          p,
          'gold',
          [V(X + 0.12, Y + 0.06, -zf - 0.02), V(X + 0.3, Y + 0.02, -zf - 0.05), V(X + 0.34, Y - 0.22, -zf + 0.02), V(X + 0.18, 0.16, -zf + 0.08)],
          0.017,
        );
        box(p, 'steel', 0.07, 0.06, 0.07, T(X + 0.32, Y - 0.08, -zf - 0.03), 0.01);
        cyl(p, 'red', 0.024, 0.03, T(X + 0.32, Y - 0.03, -zf - 0.03), 0.024, 14);
      }
    }
  }
  function engineU(E, part, s) {
    const { R, L, Y, yo } = gU(s),
      X = -0.12,
      zf = L / 2;
    let g;
    if (s.en == 3) {
      const um = s.um | 0,
        ut = s.ut | 0,
        C = (m, r1, h, z, r2 = r1) => cyl(g, m, r1, h, T(X, Y, z, H), r2, 40);
      g = part('carter', 0, 0, 0, 0.3, Y, zf);
      for (let i = 0; i < 7; i++) tor(g, 'raw', R * (1.1 - i * 0.035), 0.017, T(X, Y, zf - i * 0.016));
      C('dark', R * 0.86, 0.012, zf - 0.1);
      tor(g, 'chrome', R * 1.12, 0.018, T(X, Y, zf));
      const z1 = zf - 0.1 - L * 0.15;
      C('raw', R * 0.82, L * 0.3, z1, R * 0.74);
      E.D9 = { z1 };
      for (let i = 0; i < 4; i++) tor(g, 'steel', R * (0.83 - i * 0.022), 0.014, T(X, Y, zf - 0.1 - L * 0.1 * i));
      for (let i = 0; i < 12; i++)
        cyl(g, 'dark', 0.012, 0.04, T(X + Math.cos(i * 0.5236) * R * 0.86, Y + Math.sin(i * 0.5236) * R * 0.86, zf - 0.1, H), 0.012, 6);
      const z2 = z1 - L * 0.15 - L * 0.14;
      C('dark', R * 1.08, L * 0.26, z2);
      tor(g, 'steel', R * 1.08, 0.016, T(X, Y, z2 + L * 0.13));
      tor(g, 'steel', R * 1.08, 0.016, T(X, Y, z2 - L * 0.13));
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + 0.39;
        box(g, 'steel', 0.05, 0.05, L * 0.2, T(X + Math.cos(a) * R * 1.1, Y + Math.sin(a) * R * 1.1, z2, 0, 0, a), 0.012);
      }
      if (um == 3) {
        tor(g, 'steel', R * 1.2, 0.05, T(X, Y, z2));
        for (const o of [-0.045, 0.045]) tor(g, 'hot', R * 1.2, 0.032, T(X, Y, z2 + o));
        for (let i = 0; i < 18; i++) {
          const a = (i * PI) / 9,
            c = Math.cos(a),
            q = Math.sin(a);
          bar(g, 'gold', V(X + c * R * 1.2, Y + q * R * 1.2, z2), V(X + c * (R * 1.2 + 0.1), Y + q * (R * 1.2 + 0.1), z2 + 0.03), 0.012);
        }
        tor(g, 'chrome', R * 1.2 + 0.1, 0.011, T(X, Y, z2 + 0.03));
      }
      const z3 = z2 - L * 0.13 - L * 0.1;
      C('gold', R * 1.0, L * 0.2, z3, R * 0.8);
      if (um == 1) {
        C('steel', R * 0.62, 0.05, z3 - L * 0.1 - 0.02);
        C('gold', R * 0.9, 0.07, z3 - L * 0.1 - 0.075);
        for (let i = 0; i < 10; i++)
          cyl(g, 'dark', 0.014, 0.1, T(X + Math.cos(i * 0.628) * R * 0.8, Y + Math.sin(i * 0.628) * R * 0.8, z3 - L * 0.1 - 0.05, H), 0.014, 6);
      }
      Object.assign(E.D9, { z2, z3 });
      /* tuyère : elle sort sur le côté et repart vers l'arrière */
      pipe(
        g,
        'gold',
        [V(X - R * 0.4, Y + 0.02, z3), V(X - R * 1.25, Y + 0.05, z3), V(X - R * 1.9, Y - 0.02, z3 + 0.06), V(X - R * 2.5, Y - 0.1, z3 + 0.1)],
        R * 0.42,
      );
      tor(g, 'steel', R * 0.44, 0.016, T(X - R * 2.5, Y - 0.1, z3 + 0.1, 0, H));
      for (const x of [-1, 1])
        for (const z of [zf - 0.2, z2]) {
          box(g, 'blk', 0.09, 0.1, 0.1, T(X + x * R * 0.8, 0.1, z), 0.02);
          bar(g, 'steel', V(X + x * R * 0.8, 0.12, z), V(X + x * R * 0.6, Y - R * 0.5, z), 0.024);
        }
      if (ut) {
        const xr = X + 0.02,
          yr = Y + R + 0.3,
          z = z3 + 0.06,
          rr = 0.19;
        cyl(g, 'steel', rr, 0.26, T(xr, yr, z, H), rr, 36);
        for (const o of [-1, 1]) tor(g, 'dark', rr, 0.014, T(xr, yr, z + o * 0.13));
        pipe(g, 'raw', [V(X + R * 0.6, Y + R * 0.4, z1), V(X + R * 1.3, Y + R * 1.2, z1 - 0.05), V(xr + rr * 0.8, yr, z + 0.05)], 0.045);
        pipe(g, 'gold', [V(X - R * 0.8, Y + R * 0.3, z3), V(X - R * 1.3, Y + R * 1.5, z3), V(xr - rr * 0.8, yr, z)], 0.05);
        const f = (E.fan = grp(g, T(xr, yr, z + 0.142)));
        cyl(f, 'dark', rr * 0.9, 0.02, T(0, 0, 0, H), rr * 0.9, 32);
        for (let i = 0; i < 18; i++)
          box(f, 'gold', rr * 0.8, 0.007, 0.012, T(Math.cos(i * 0.349) * rr * 0.47, Math.sin(i * 0.349) * rr * 0.47, 0.012, 0, 0, i * 0.349), 0.002);
        cyl(f, 'steel', 0.03, 0.05, T(0, 0, 0.01, H), 0.03, 14);
      }
      g = part('crank', 0, 0.1, 1.1, X, Y, zf + 0.1);
      cyl(g, 'steel', 0.034, L + 0.24, T(X, Y, 0, H), 0.034, 16);
      const aube = (z, r1, n, m, w9) => {
        cyl(g, 'steel', r1 * 0.42, 0.04, T(X, Y, z, H), r1 * 0.42, 26);
        for (let i = 0; i < n; i++) {
          const a = (i * PI * 2) / n;
          box(g, m, r1 * 0.56, 0.011, w9, T(X + Math.cos(a) * r1 * 0.7, Y + Math.sin(a) * r1 * 0.7, z, 0, 0, a).multiply(T(0, 0, 0, 0.55)), 0.002);
        }
      };
      aube(zf - 0.03, R * 0.84, 18, 'chrome', 0.06);
      for (let i = 0; i < 3; i++) aube(zf - 0.13 - i * L * 0.09, R * (0.72 - i * 0.02), 14, 'metal', 0.045);
      aube(z3, R * 0.74, 20, um == 2 ? 'white' : 'copper', 0.05);
      if (um == 1) aube(z3 - L * 0.1 - 0.075, R * 0.8, 16, 'chrome', 0.05);
      put(g, 'chrome', new THREE.ConeGeometry(R * 0.34, 0.14, 24), T(X, Y, zf + 0.05, H));
      /* pompe, démarreur et couronne d'injecteurs */
      g = part('cover', 0, 0.55, 0, X, yo + 0.1, 0.2);
      box(g, 'dark', 0.26, 0.1, 0.16, T(X, yo - 0.02, 0.16), 0.02);
      for (const o of [-1, 1]) cyl(g, 'gold', 0.02, 0.05, T(X + o * 0.06, yo + 0.04, 0.16));
      tor(g, 'steel', R * 1.22, 0.012, T(X, Y, z2 + L * 0.06));
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        bar(
          g,
          'gold',
          V(X + Math.cos(a) * R * 1.22, Y + Math.sin(a) * R * 1.22, z2 + L * 0.06),
          V(X + Math.cos(a) * R * 1.04, Y + Math.sin(a) * R * 1.04, z2),
          0.012,
        );
      }
      pipe(g, 'cable', [V(X - 0.1, yo - 0.02, 0.1), V(X - R * 0.8, yo - 0.04, z2 + 0.1), V(X - R * 0.9, Y + R * 0.85, z2 + L * 0.06)], 0.014);
      cyl(g, 'body2', 0.065, 0.2, T(X + R * 0.9, Y + R * 0.85, 0.22, H), 0.065, 20);
      cyl(g, 'steel', 0.045, 0.05, T(X + R * 0.9, Y + R * 0.85, 0.34, H), 0.045, 16);
      box(g, 'lampv', 0.02, 0.02, 0.012, T(X + 0.08, yo - 0.01, 0.245), 0.003);
      roue9(E, part, s, X, Y, zf - 0.02, R);
      g = E.parts.sprocket;
      cyl(g, 'blk', R * 0.9, 0.1, T(X, Y, -zf - 0.02, H), R * 0.9, 32);
      for (let i = 0; i < 8; i++)
        cyl(g, 'dark', 0.013, 0.02, T(X + Math.cos((i * PI) / 4) * R * 0.76, Y + Math.sin((i * PI) / 4) * R * 0.76, -zf - 0.075, H), 0.013, 6);
    }
    if (s.en == 4) {
      const uv = s.uv | 0,
        a0 = 0.13,
        l = 0.44,
        CY0 =
          uv == 2
            ? [
                [-0.13, 0.1 + s.pe * 0.005, 0],
                [0.13, 0.16 + s.pe * 0.008, PI],
              ]
            : [[0, 0.13 + s.pe * 0.008, 0]],
        pas9 = uv == 2 ? 0.62 : 0.34 + s.pe * 0.017,
        CY = s.v3 ? [-1, 1].flatMap((o) => CY0.map(([z, r, ph]) => [z + (o * pas9) / 2, r * 0.94, ph + (o > 0 ? H : 0)])) : CY0,
        yb = Y + a0 + l + 0.1,
        h = 0.34;
      g = part('carter', 0, 0, 0, 0.3, Y, zf);
      box(g, 'blk', 0.92, 0.1, L + 0.16, T(X, 0.07, 0), 0.02);
      box(g, 'body', 0.8, 0.03, L + 0.06, T(X, 0.13, 0), 0.01);
      for (const z of [-1, 1]) {
        const zz = z * (L / 2 - 0.03);
        for (const x of [-1, 1]) bar(g, 'blk', V(X + x * 0.3, 0.14, zz), V(X + x * 0.07, Y, zz), 0.035);
        cyl(g, 'gold', 0.075, 0.07, T(X, Y, zz, H), 0.075, 22);
      }
      const dm = (CY0.length > 1 ? 0.5 : 0.3) + (s.v3 ? pas9 : 0);
      E.D9 = { CY, yb, h };
      for (const x of [-1, 1])
        for (const z of [-1, 1]) bar(g, 'steel', V(X + x * 0.24, 0.13, z * dm * 0.5), V(X + x * 0.17, yb, z * dm * 0.5), 0.026);
      box(g, 'blk', 0.46, 0.05, dm + 0.16, T(X, yb, 0), 0.015);
      for (const [z, r1] of CY) {
        cyl(g, 'body2', r1, h, T(X, yb + h / 2 + 0.02, z), r1, 34);
        for (const y of [0.06, 0.18, 0.3]) tor(g, 'gold', r1 + 0.003, 0.011, T(X, yb + y, z, H));
        cyl(g, 'steel', r1 * 1.12, 0.04, T(X, yb + h + 0.04, z), r1 * 1.12, 30);
        for (let i = 0; i < 8; i++)
          cyl(g, 'dark', 0.014, 0.03, T(X + Math.cos((i * PI) / 4) * r1 * 0.92, yb + h + 0.07, z + Math.sin((i * PI) / 4) * r1 * 0.92), 0.014, 6);
      }
      {
        const r0 = CY[0][1],
          bx = X + r0 + 0.09;
        box(g, 'steel', 0.13, h * 0.8, 0.16, T(bx, yb + h / 2 + 0.02, CY[0][0]), 0.02);
        for (const y of uv ? [0.05, h - 0.02] : [h - 0.02])
          pipe(
            g,
            'gold',
            [V(bx, yb + y, CY[0][0]), V(bx - 0.05, yb + y + (y > 0.1 ? 0.07 : -0.02), CY[0][0]), V(X + r0 * 0.6, yb + y, CY[0][0])],
            0.028,
          );
        if (uv == 2)
          pipe(
            g,
            'gold',
            [V(bx, yb + h * 0.7, CY[0][0] + 0.06), V(bx + 0.08, yb + h * 0.85, 0), V(X + CY[1][1] * 0.9, yb + h * 0.6, CY[1][0])],
            0.04,
          );
        bar(g, 'steel', V(bx, yb - 0.02, CY[0][0]), V(bx - 0.1, Y + 0.1, CY[0][0] + 0.02), 0.013);
        if (s.v3) {
          const j = CY0.length,
            z9 = CY[j][0];
          box(g, 'steel', 0.13, h * 0.8, 0.16, T(bx, yb + h / 2 + 0.02, z9), 0.02);
          for (const y of uv ? [0.05, h - 0.02] : [h - 0.02])
            pipe(g, 'gold', [V(bx, yb + y, z9), V(bx - 0.05, yb + y + (y > 0.1 ? 0.07 : -0.02), z9), V(X + r0 * 0.6, yb + y, z9)], 0.028);
          if (uv == 2)
            pipe(
              g,
              'gold',
              [V(bx, yb + h * 0.7, z9 + 0.06), V(bx + 0.08, yb + h * 0.85, z9 + 0.13), V(X + CY[j + 1][1] * 0.9, yb + h * 0.6, CY[j + 1][0])],
              0.04,
            );
          pipe(
            g,
            'gold',
            [V(bx + 0.02, yb + h * 0.6, CY[0][0]), V(bx + 0.11, yb + h * 0.7, (CY[0][0] + z9) / 2), V(bx + 0.02, yb + h * 0.6, z9)],
            0.026,
          );
          bar(g, 'steel', V(bx, yb - 0.02, z9), V(bx - 0.1, Y + 0.1, z9 + 0.02), 0.013);
        }
      }
      g = part('crank', 0, 0.1, 1.1, X, Y, zf + 0.1);
      cyl(g, 'steel', 0.038, L + 0.42, T(X, Y, 0.02, H), 0.038, 16);
      for (const [z, , ph] of CY)
        for (const o of [-1, 1]) {
          const zz = z + o * 0.045;
          box(g, 'steel', 0.1, a0 + 0.13, 0.028, T(X - Math.sin(ph) * a0 * 0.3, Y + Math.cos(ph) * a0 * 0.3, zz, 0, 0, ph), 0.02);
          cyl(g, 'chrome', 0.026, 0.1, T(X - Math.sin(ph) * a0, Y + Math.cos(ph) * a0, z, H), 0.026, 14);
        }
      {
        const z = zf + 0.15,
          rv = 0.36,
          v8 = s.v8 ?? 5;
        tor(g, 'body', rv - v8 * 0.003 + 0.015, 0.018 + v8 * 0.0036, T(X, Y, z));
        tor(g, 'steel', rv + 0.03, 0.014, T(X, Y, z));
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3;
          bar(g, 'body', V(X, Y, z), V(X + Math.cos(a) * rv, Y + Math.sin(a) * rv, z), 0.024, 0.016);
        }
        cyl(g, 'gold', 0.07, 0.09, T(X, Y, z, H), 0.07, 20);
      }
      /* bielle, crosse et tige : elles suivent vraiment le vilebrequin */
      const M9 = CY.map(([z, r1, ph]) => {
        const b = grp(E.parts.carter),
          p = grp(E.parts.carter);
        bar(b, 'chrome', V(0, 0, z), V(0, l, z), 0.024, 0.018);
        tor(b, 'gold', 0.036, 0.014, T(0, 0, z));
        tor(b, 'gold', 0.028, 0.012, T(0, l, z));
        box(p, 'steel', 0.1, 0.06, 0.07, T(0, 0, z), 0.01);
        bar(p, 'chrome', V(0, 0, z), V(0, 0.34, z), 0.017);
        return { b, p, ph };
      });
      E.tk = (th) => {
        for (const { b, p, ph } of M9) {
          const a = th + ph,
            x = -Math.sin(a) * a0,
            y = Math.cos(a) * a0,
            t = Math.asin(x / l);
          b.position.set(X + x, Y + y, 0);
          b.rotation.z = t;
          p.position.set(X, Y + y + l * Math.cos(t), 0);
        }
        if (E.gouv) E.gouv.rotation.y = th * 0.7;
      };
      {
        /* coulisse de distribution : le coulisseau monte avec l'admission */ const z = -zf - 0.02,
          v = ((s.vx ?? 5) - 5) / 5,
          P = [];
        for (let i = 0; i <= 8; i++) {
          const a = -0.55 + i * 0.1375;
          P.push(V(X + 0.2 + Math.cos(a) * 0.22 - 0.2, Y + 0.24 + Math.sin(a) * 0.3, z));
        }
        pipe(g, 'steel', P, 0.016);
        const yb9 = Y + 0.24 + v * 0.13;
        box(g, 'gold', 0.05, 0.045, 0.05, T(X + 0.21, yb9, z), 0.008);
        bar(g, 'chrome', V(X + 0.21, yb9, z), V(X + 0.24, yb - 0.02, z * 0.6), 0.011);
        for (const e of [-1, 1]) bar(g, 'steel', V(X + 0.18, Y + 0.24 + e * 0.15, z), V(X + e * 0.05, Y, z), 0.012);
        cyl(g, 'gold', 0.06, 0.035, T(X, Y, z, H), 0.06, 20);
        bar(g, 'dark', V(X + 0.22, Y + 0.24, z), V(X + 0.42, Y + 0.4 + v * 0.12, z), 0.01);
        ball(g, 'red', X + 0.42, Y + 0.4 + v * 0.12, z, 0.02, 0.02, 0.02);
      }
      g = part('cover', 0.3, 0.3, 0, X + 0.5, 0.9, 0);
      {
        const x = X + 0.38,
          z = -0.12;
        cyl(g, 'body2', 0.045, 0.34, T(x, 0.31, z));
        cyl(g, 'gold', 0.06, 0.03, T(x, 0.49, z));
        const q = (E.gouv = grp(g, T(x, 0.5, z)));
        bar(q, 'steel', V(0, 0, 0), V(0, 0.26, 0), 0.012);
        for (const o of [-1, 1]) {
          bar(q, 'steel', V(0, 0.24, 0), V(o * 0.1, 0.12, 0), 0.009);
          bar(q, 'steel', V(o * 0.1, 0.12, 0), V(0, 0.03, 0), 0.007);
          ball(q, 'gold', o * 0.1, 0.12, 0, 0.034, 0.034, 0.034);
        }
        cyl(q, 'gold', 0.02, 0.03, T(0, 0.26, 0));
      }
      {
        const z = CY[0][0],
          y = yo;
        cyl(g, 'steel', 0.045, 0.16, T(X, y + 0.0, zf * 0.7, H), 0.045, 18);
        for (const o of [-1, 1]) cyl(g, 'gold', 0.055, 0.025, T(X, y, zf * 0.7 + o * 0.07, H), 0.055, 18);
        bar(g, 'steel', V(X, y, zf * 0.7), V(X, y + 0.13, zf * 0.7), 0.012);
        tor(g, 'red', 0.055, 0.011, T(X, y + 0.13, zf * 0.7, H));
        cyl(g, 'white', 0.06, 0.024, T(X + 0.3, yb + 0.2, z + 0.16, H), 0.06, 24);
        tor(g, 'gold', 0.06, 0.01, T(X + 0.3, yb + 0.2, z + 0.174));
        bar(g, 'red', V(X + 0.3, yb + 0.2, z + 0.178), V(X + 0.33, yb + 0.23, z + 0.178), 0.005);
        bar(g, 'gold', V(X + 0.3, yb + 0.14, z + 0.16), V(X + 0.24, yb + 0.04, z + 0.1), 0.012);
      }
      roue9(E, part, s, X, Y, zf, 0.3);
      E.tk(0);
    }
    if (s.en == 5) {
      const TOP9 = [];
      E.D9 = { tops: TOP9 };
      const ua = s.ua | 0,
        uh = s.uh | 0,
        r1 = 0.085 + s.pe * 0.0055,
        rows =
          ua == 2
            ? [
                [0.14, r1 * 0.72, 0.24, 0],
                [-0.13, r1 * 1.25, 0.3, PI / 3],
              ]
            : [[0, r1 * 1.1, 0.28, 0]];
      g = part('carter', 0, 0, 0, 0.3, Y, zf);
      for (const x of [-1, 1]) {
        box(g, 'blk', 0.13, 0.07, L * 0.9, T(X + x * 0.26, 0.07, 0), 0.015);
        bar(g, 'blk', V(X + x * 0.26, 0.09, 0), V(X + x * 0.1, Y - 0.1, 0), 0.032);
      }
      if (INV)
        for (const z of [-1, 1]) {
          const x2 = TY9 == 'velo' ? 0.3 : 0.8;
          bar(g, 'dark', V(X - (x2 < 0.5 ? 0.5 : 0.72), 0.07, z * 0.11), V(X + x2, 0.07, z * 0.11), 0.024);
          if (x2 > 0.5) bar(g, 'dark', V(X + 0.74, 0.07, z * 0.11), V(X + 0.8, 0.66, z * 0.06), 0.022);
        }
      if (ua == 1) {
        const R1 = 0.27 + s.pe * 0.008;
        cyl(g, 'raw', R1, L, T(X, Y, 0, H), R1, 44);
        for (let i = 0; i < 14; i++)
          box(
            g,
            'raw',
            0.04,
            0.014,
            L * 0.9,
            T(X + Math.cos(i * 0.4488) * (R1 + 0.014), Y + Math.sin(i * 0.4488) * (R1 + 0.014), 0, 0, 0, i * 0.4488),
            0.003,
          );
        cyl(g, 'dark', R1 * 0.88, 0.012, T(X, Y, zf + 0.002, H), R1 * 0.88, 40);
        tor(g, 'steel', R1 * 0.95, 0.024, T(X, Y, zf));
        for (let i = 0; i < 10; i++)
          cyl(g, 'dark', 0.014, 0.03, T(X + Math.cos(i * 0.628) * R1 * 0.95, Y + Math.sin(i * 0.628) * R1 * 0.95, zf + 0.02, H), 0.014, 6);
        pipe(g, 'steel', [V(X + R1 * 0.8, Y + R1 * 0.5, 0), V(X + R1 * 1.35, Y + R1 * 0.5, 0), V(X + R1 * 1.5, Y, 0)], 0.045);
      } else {
        cyl(g, 'raw', 0.19, L, T(X, Y, 0, H), 0.19, 36);
        for (const o of [-1, 1]) tor(g, 'steel', 0.19, 0.014, T(X, Y, o * zf));
        for (const [z, q0, l9, d9] of rows)
          for (let i = 0, n9 = s.a3 ? 5 : 3, q = q0 * (s.a3 ? 0.82 : 1); i < n9; i++) {
            const a = PI / 2 + d9 + (i * PI * 2) / n9,
              P = T(X, Y, z, 0, 0, a - PI / 2),
              at = (y, ...e) => P.clone().multiply(T(0, y, 0, ...e));
            TOP9.push((x2, y2, z2, ...e) => P.clone().multiply(T(x2, 0.18 + l9 + y2, z2, ...e)));
            put(g, 'steel', new THREE.CylinderGeometry(q, q, l9, 26), at(0.16 + l9 / 2));
            for (let j = 0; j < 4; j++)
              put(g, uh ? 'raw' : 'white', new THREE.CylinderGeometry(q * 1.3, q * 1.3, 0.012, 26), at(0.24 + j * l9 * 0.2));
            put(g, 'gold', new THREE.CylinderGeometry(q * 1.1, q * 1.1, 0.05, 24), at(0.18 + l9));
            for (let j = 0; j < 4; j++)
              put(
                g,
                'dark',
                new THREE.CylinderGeometry(0.011, 0.011, 0.03, 6),
                at(0.21 + l9).multiply(T(Math.cos(j * H) * q * 0.8, 0, Math.sin(j * H) * q * 0.8)),
              );
            const e = V(0, 0.19 + l9, 0).applyMatrix4(P),
              b = V(0.09, 0.3, 0).applyMatrix4(P);
            pipe(
              g,
              'copper',
              [
                e,
                V(e.x * 0.5 + b.x * 0.5 + Math.cos(a) * 0.05, e.y * 0.5 + b.y * 0.5 + Math.sin(a) * 0.05, z + q * 1.5),
                V(X + Math.cos(a) * 0.15, Y + Math.sin(a) * 0.15, z + q * 1.2),
              ],
              0.017,
            );
          }
      }
      g = part('crank', 0, 0.1, 1.1, X, Y, zf + 0.1);
      cyl(g, 'steel', 0.036, L + 0.4, T(X, Y, 0.02, H), 0.036, 16);
      if (ua == 1) {
        const r2 = 0.17 + s.pe * 0.005;
        cyl(g, 'steel', r2, 0.05, T(X + 0.04, Y, zf + 0.035, H), r2, 32);
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3;
          box(g, 'gold', 0.1, 0.02, 0.055, T(X + 0.04 + Math.cos(a) * r2 * 0.95, Y + Math.sin(a) * r2 * 0.95, zf + 0.037, 0, 0, a), 0.003);
        }
      } else {
        const z = zf + 0.13;
        cyl(g, 'blk', 0.24, 0.04, T(X, Y, z, H), 0.24, 36);
        tor(g, 'steel', 0.24, 0.02, T(X, Y, z));
        for (let i = 0; i < 5; i++) cyl(g, 'raw', 0.045, 0.05, T(X + Math.cos(i * 1.257) * 0.15, Y + Math.sin(i * 1.257) * 0.15, z, H), 0.045, 16);
        cyl(g, 'gold', 0.05, 0.08, T(X, Y, z, H), 0.05, 18);
      }
      /* détendeur, manomètres, et ce qui réchauffe l'air */
      g = part('cover', 0, 0.5, 0, X, yo + 0.06, 0.1);
      box(g, 'steel', 0.22, 0.11, 0.16, T(X, yo - 0.02, 0.12), 0.025);
      for (const o of [-1, 1]) {
        cyl(g, 'white', 0.055, 0.03, T(X + o * 0.1, yo + 0.1, 0.16, H), 0.055, 24);
        tor(g, 'gold', 0.055, 0.009, T(X + o * 0.1, yo + 0.1, 0.176));
        bar(g, 'red', V(X + o * 0.1, yo + 0.1, 0.179), V(X + o * 0.1 + 0.03, yo + 0.125, 0.179), 0.005);
        bar(g, 'gold', V(X + o * 0.1, yo + 0.05, 0.16), V(X + o * 0.07, yo + 0.02, 0.14), 0.012);
      }
      cyl(g, 'bleu', 0.04, 0.07, T(X, yo + 0.07, 0.1), 0.04, 18);
      pipe(g, 'copper', [V(X - 0.08, yo - 0.03, 0.05), V(X - 0.2, yo - 0.12, 0), V(X - 0.16, Y + 0.2, 0)], 0.022);
      if (!uh)
        for (let i = 0; i < 16; i++)
          ball(
            g,
            'white',
            X + (((i * 37) % 17) / 17 - 0.5) * 0.22,
            yo + 0.025 + (i % 3) * 0.008,
            0.06 + (((i * 53) % 13) / 13) * 0.12,
            0.022 + (i % 4) * 0.005,
            0.012,
            0.02,
          );
      if (uh == 1) {
        const x = X + 0.5,
          y = Y + 0.15;
        box(g, 'alu', 0.07, 0.46, 0.4, T(x, y, 0), 0.008);
        for (let i = 0; i < 9; i++) box(g, 'dark', 0.076, 0.012, 0.36, T(x, y - 0.2 + i * 0.05, 0), 0.002);
        const f = (E.fan = grp(g, T(x + 0.055, y, 0, 0, H)));
        for (let i = 0; i < 6; i++)
          box(
            f,
            'raw',
            0.15,
            0.055,
            0.008,
            T(Math.cos(i * 1.047) * 0.1, Math.sin(i * 1.047) * 0.1, 0, 0, 0, i * 1.047).multiply(T(0, 0, 0, 0.5)),
            0.002,
          );
        cyl(f, 'dark', 0.035, 0.03, T(0, 0, 0, H), 0.035, 16);
        pipe(g, 'copper', [V(x - 0.03, y + 0.18, 0.1), V(X + 0.24, yo - 0.02, 0.14), V(X + 0.1, yo - 0.02, 0.12)], 0.02);
        bar(g, 'blk', V(x, y - 0.22, -0.1), V(X + 0.28, 0.1, -0.05), 0.02);
      }
      if (uh == 2) {
        const x = X + 0.42;
        put(g, 'body', new THREE.CylinderGeometry(0.09, 0.09, 0.24, 24), T(x, Y + 0.02, -0.02));
        for (const o of [-1, 1]) put(g, 'body', new THREE.SphereGeometry(0.09, 20, 10), T(x, Y + 0.02 + o * 0.12, -0.02));
        cyl(g, 'gold', 0.025, 0.05, T(x, Y + 0.25, -0.02));
        pipe(g, 'cable', [V(x, Y + 0.27, -0.02), V(x - 0.06, Y + 0.38, 0.02), V(X + 0.2, yo - 0.1, 0.06)], 0.013);
        cyl(g, 'dark', 0.06, 0.14, T(X + 0.16, yo - 0.06, 0.06, 0, 0, H), 0.06, 20);
        put(g, 'lamp', new THREE.ConeGeometry(0.04, 0.13, 14), T(X + 0.27, yo - 0.06, 0.06, 0, 0, -H));
        bar(g, 'blk', V(x, Y - 0.1, -0.02), V(X + 0.28, 0.1, 0), 0.022);
      }
      roue9(E, part, s, X, Y, zf, 0.26);
    }
    plusU9(E, s, X, Y, R, L, zf, yo, E.D9);
    delete E.D9;
    /* la réserve d'énergie, posée à côté du moteur quand il est sur l'établi */
    if (!INV) {
      g = part('elec', -0.75, 0.05, -0.1, -1.35, 0.62, 0.2);
      E.src = V(-0.95, 0.5, 0);
      reserve9(g, s, -1.3, 0, 0, 1);
      const c = (E.cab = grp(g));
      for (const o of [-0.04, 0.04])
        pipe(
          c,
          s.en == 3 ? 'cable' : 'steel',
          [
            V(-1.16, s.en == 5 ? 0.16 + Math.ceil((s.be || 3) / 4) * 0.235 - 0.1 : 0.45, o),
            V(s.en == 4 ? -1.02 : -1.08, s.en == 4 ? 0.62 : 0.58, o),
            V(-0.8, 0.8, o),
            V(-0.5, yo + 0.02, o),
            V(X - 0.08, yo, 0.12 + o),
          ],
          0.02,
        );
    }
    OWN = 0;
    return E;
  }
  /* la chaudière debout. vz : tubes de fumée, tubes d'eau ou serpentin. vj : plus la pression monte, plus il y a de cerclages et de rivets, et l'aiguille avance. Rend le haut de la cheminée */
  function chaud9(g, s, x, y, z, k, ch = 0.44) {
    const v4 = s.v4 | 0,
      v5 = s.v5 | 0,
      v6 = s.v6 | 0,
      v7 = s.v7 | 0;
    const be = s.be || 3,
      vz = s.vz | 0,
      vj = s.vj ?? 5,
      t = (a, b, c, ...e) => T(x + a * k, y + b * k, z + c * k, ...e),
      p = (a, b, c) => V(x + a * k, y + b * k, z + c * k),
      cy = (m, r, h, M, r2 = r, n = 32) => cyl(g, m, r * k, h * k, M, r2 * k, n),
      an = (m, r, e, M) => put(g, m, new THREE.TorusGeometry(r * k, e * k, 7, 36), M),
      R = (0.19 + be * 0.013) * [1, 0.92, 0.8][vz],
      h = (0.5 + be * 0.035) * [1, 0.96, 0.8][vz],
      y0 = 0.2,
      e9 = 0.008 + vj * 0.0009;
    cy('blk', R * 1.05, 0.22, t(0, 0.13, 0));
    for (let i = 0; i < 4; i++)
      bar(
        g,
        'blk',
        p(Math.cos(i * H + 0.78) * R, 0.04, Math.sin(i * H + 0.78) * R),
        p(Math.cos(i * H + 0.78) * R * 1.06, 0, Math.sin(i * H + 0.78) * R * 1.06),
        0.03 * k,
      );
    if (vz == 2) {
      /* serpentin de cuivre dans sa cage */ const P = [],
        N9 = 9;
      for (let i = 0; i <= N9 * 16; i++) {
        const a = (i / 16) * PI * 2;
        P.push(p(Math.cos(a) * R * 0.9, y0 + 0.05 + (h * i) / (N9 * 16), Math.sin(a) * R * 0.9));
      }
      put(g, 'copper', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), N9 * 20, (0.017 + vj * 0.0006) * k, 7), new THREE.Matrix4());
      cy('blk', R * 0.72, h, t(0, y0 + h / 2 + 0.03, 0));
      for (let i = 0; i < 6; i++)
        bar(
          g,
          'steel',
          p(Math.cos((i * PI) / 3) * R * 1.03, y0 + 0.02, Math.sin((i * PI) / 3) * R * 1.03),
          p(Math.cos((i * PI) / 3) * R * 1.03, y0 + h + 0.06, Math.sin((i * PI) / 3) * R * 1.03),
          0.008 * k,
        );
      for (const q of [0.02, h * 0.5, h + 0.05]) an('steel', R * 1.03, 0.009, t(0, y0 + q, 0, H));
      cy('raw', R * 1.03, 0.03, t(0, y0 + h + 0.07, 0));
    } else {
      cy(vz ? 'raw' : 'body2', R, h, t(0, y0 + h / 2 + 0.03, 0));
      const nb = 3 + Math.round(vj * 0.5);
      for (let i = 0; i < nb; i++) an('gold', R + 0.003, e9, t(0, y0 + 0.06 + ((h - 0.08) * i) / (nb - 1) + 0.03, 0, H));
      const nr = 12 + vj * 2;
      for (const q of [0.5, ...(vj > 6 ? [0.22, 0.8] : [])])
        for (let i = 0; i < nr; i++) {
          const a = (i * PI * 2) / nr;
          cy('dark', 0.009, 0.015, t(Math.cos(a) * (R + 0.004), y0 + h * q, Math.sin(a) * (R + 0.004), 0, -a, H), 0.009, 6);
        }
      put(
        g,
        vz ? 'raw' : 'body2',
        new THREE.SphereGeometry(R * k, 30, 12, 0, PI * 2, 0, H),
        t(0, y0 + h + 0.03, 0).multiply(new THREE.Matrix4().makeScale(1, 0.45, 1)),
      );
      if (vz)
        for (const a0 of [0.5, 2.6])
          for (let i = 0; i < 5; i++) {
            const a = a0 + i * 0.17,
              c = Math.cos(a),
              d = Math.sin(a);
            pipe(
              g,
              'copper',
              [
                p(c * R * 0.98, y0 + h * 0.86, d * R * 0.98),
                p(c * R * 1.2, y0 + h * 0.76, d * R * 1.2),
                p(c * R * 1.22, y0 + h * 0.2, d * R * 1.22),
                p(c * R * 0.98, y0 + 0.06, d * R * 0.98),
              ],
              0.013 * k,
            );
          }
    }
    /* habillage, tirage, eau : ce qui entoure la chaudière */
    {
      const q = R * (vz == 1 ? 1.24 : 1.05) + 0.008;
      if (v6 == 1) {
        const n = 26;
        for (let i = 0; i < n; i++) {
          const a = (i * PI * 2) / n;
          box(
            g,
            i % 2 ? 'bois9' : 'bois8',
            0.012 * k,
            h * 0.62 * k,
            ((q * 6.1) / n) * k,
            t(Math.cos(a) * q, y0 + h * 0.56, Math.sin(a) * q, 0, -a, 0),
            0.002,
          );
        }
        for (const u of [0.32, 0.56, 0.8]) an('gold', q + 0.008, 0.008, t(0, y0 + h * u, 0, H));
      }
      if (v6 == 2) {
        cy('lain', q + 0.012, h * 0.62, t(0, y0 + h * 0.56, 0));
        for (const u of [0.27, 0.42, 0.56, 0.7, 0.85]) an('raw', q + 0.015, 0.007, t(0, y0 + h * u, 0, H));
      }
    }
    if (v4 == 2) {
      cy('dark', 0.085, 0.07, t(-R * 1.06 - 0.07, 0.14, 0.04, 0, 0, 0), 0.085, 24);
      cy('steel', 0.03, 0.09, t(-R * 1.06 - 0.07, 0.15, 0.04), 0.03, 14);
      pipe(g, 'dark', [p(-R * 1.06 - 0.05, 0.14, 0.1), p(-R * 0.9, 0.14, 0.13), p(-R * 0.6, 0.14, 0.12)], 0.03 * k);
    }
    if (v7 == 1) {
      const a = -0.5,
        c = Math.cos(a) * R * 1.12,
        d = Math.sin(a) * R * 1.12;
      cy('gold', 0.024, 0.1, t(c, y0 + h * 0.3, d), 0.012, 14);
      cy('gold', 0.012, 0.08, t(c, y0 + h * 0.3 + 0.085, d), 0.022, 14);
      pipe(g, 'copper', [p(c, y0 + h * 0.3 + 0.12, d), p(c, y0 + h * 0.6, d), p(c * 0.85, y0 + h * 0.7, d * 0.85)], 0.01 * k);
    }
    if (v7 == 2) {
      const c = R * 1.05 + 0.1;
      for (const [u, m] of [
        [0.1, 'body2'],
        [0.3, 'gold'],
      ]) {
        cy(m, 0.045, 0.12, t(c * 0.6, u, -R * 0.95 - 0.06), 0.045, 18);
        for (const w of [-1, 1]) cy('steel', 0.052, 0.014, t(c * 0.6, u + w * 0.06, -R * 0.95 - 0.06), 0.052, 18);
      }
      bar(g, 'chrome', p(c * 0.6, 0.1, -R * 0.95 - 0.06), p(c * 0.6, 0.3, -R * 0.95 - 0.06), 0.01 * k);
    }
    if (v5) {
      const c = -R * 1.05 - 0.11,
        d = -0.14;
      cy(v5 == 1 ? 'raw' : 'white', 0.07, 0.22, t(c, 0.12, d), 0.07, 20);
      an(v5 == 1 ? 'bleu' : 'vert9', 0.072, 0.012, t(c, 0.15, d, H));
      cy('steel', 0.022, 0.03, t(c, 0.245, d), 0.022, 14);
    }
    const yc = y0 + h + R * (vz == 2 ? 0.3 : 0.4);
    if (v4 == 1) {
      an('gold', 0.085, 0.011, t(0, yc + 0.05, 0, H));
      pipe(g, 'gold', [p(0.085, yc + 0.05, 0), p(R * 0.7, yc + 0.04, 0.05), p(R * 0.7, yc - 0.03, 0.05)], 0.009 * k);
    }
    cy('dark', 0.06, ch, t(0, yc + ch / 2, 0), 0.065, 20);
    an('gold', 0.066, 0.016, t(0, yc + ch - 0.01, 0, H));
    /* soupape : son ressort est d'autant plus tendu */ cy('gold', 0.028, 0.07, t(R * 0.55, yc + 0.02, 0));
    for (let i = 0; i < 3; i++) an('steel', 0.02, 0.005, t(R * 0.55, yc + 0.065 + i * (0.022 - vj * 0.001), 0, H));
    bar(g, 'steel', p(R * 0.55 - 0.03, yc + 0.12, 0), p(R * 0.55 + 0.09, yc + 0.125, 0), 0.006 * k);
    {
      const yy = y0 + h * 0.78,
        a = 2.3 - vj * 0.42;
      cy('white', 0.055, 0.02, t(0, yy, R + 0.015, H), 0.055, 24);
      an('gold', 0.055, 0.009, t(0, yy, R + 0.027));
      bar(g, 'red', p(0, yy, R + 0.03), p(Math.cos(a) * 0.042, yy + Math.sin(a) * 0.042, R + 0.03), 0.005 * k);
    }
    {
      /* tube de niveau d'eau */ const zz = R + 0.02;
      for (const q of [0.3, 0.55]) cy('gold', 0.013, 0.04, t(0.075, y0 + h * q, zz - 0.012, H));
      bar(g, 'verre', p(0.075, y0 + h * 0.3, zz + 0.008), p(0.075, y0 + h * 0.55, zz + 0.008), 0.009 * k);
      bar(g, 'bleu', p(0.075, y0 + h * 0.3, zz + 0.008), p(0.075, y0 + h * 0.44, zz + 0.008), 0.006 * k);
    }
    box(g, 'dark', 0.17 * k, 0.13 * k, 0.03 * k, t(0, 0.13, R * 1.03), 0.012);
    box(g, 'lamp', 0.11 * k, 0.07 * k, 0.008 * k, t(0, 0.13, R * 1.03 + 0.018), 0.004);
    for (let i = 0; i < 3; i++) box(g, 'dark', 0.012 * k, 0.08 * k, 0.012 * k, t(-0.035 + i * 0.035, 0.13, R * 1.03 + 0.022), 0.002);
    return p(0, yc + ch + 0.03, 0);
  }
  /* ce qu'on brûle, dans son coffre. xl : la paroi de la chaudière, pour le tuyau du fioul */
  function foyer9(g, s, x, y, z, k, xl) {
    const uf = s.uf | 0,
      t = (a, b, c, ...e) => T(x + a * k, y + b * k, z + c * k, ...e),
      p = (a, b, c) => V(x + a * k, y + b * k, z + c * k);
    if (uf == 0)
      for (const [a, b] of [
        [-0.07, 0.05],
        [0.03, 0.05],
        [-0.02, 0.13],
        [0.08, 0.13],
        [0.03, 0.21],
      ]) {
        cyl(g, 'bois9', 0.045 * k, 0.34 * k, t(a, b, 0, H), 0.045 * k, 14);
        for (const o of [-1, 1]) cyl(g, 'bois8', 0.037 * k, 0.006 * k, t(a, b, o * 0.171, H), 0.037 * k, 14);
      }
    if (uf == 1) {
      box(g, 'steel', 0.26 * k, 0.14 * k, 0.32 * k, t(0, 0.08, 0), 0.01);
      for (let i = 0; i < 18; i++)
        ball(
          g,
          'char9',
          x + (((i * 37) % 19) / 19 - 0.5) * 0.2 * k,
          y + (0.16 + (i % 4) * 0.016) * k,
          z + (((i * 53) % 17) / 17 - 0.5) * 0.26 * k,
          0.036 * k,
          0.03 * k,
          0.034 * k,
        );
    }
    if (uf == 2) {
      box(g, 'red', 0.15 * k, 0.26 * k, 0.24 * k, t(0, 0.15, 0), 0.02);
      cyl(g, 'gold', 0.025 * k, 0.04 * k, t(0, 0.3, -0.06));
      if (xl != null) pipe(g, 'cable', [p(-0.06, 0.2, 0.06), p(-0.1, 0.1, 0.1), V(xl, y + 0.1 * k, z + 0.04 * k)], 0.012 * k);
    }
  }
  /* vapeur usée : une bouteille de réchauffage, ou un condenseur à ailettes. d : d'où vient la vapeur */
  function condens9(g, s, x, y, z, k, d) {
    if (s.vy == 1) {
      cyl(g, 'copper', 0.06 * k, 0.4 * k, T(x, y, z), 0.06 * k, 24);
      for (const o of [-0.17, 0.17]) tor(g, 'gold', 0.062 * k, 0.009 * k, T(x, y + o * k, z, H));
      if (d) pipe(g, 'copper', [V(...d), V((d[0] + x) / 2, Math.max(d[1], y) + 0.06 * k, z), V(x, y + 0.2 * k, z)], 0.018 * k);
      return;
    }
    box(g, 'raw', 0.07 * k, 0.42 * k, 0.46 * k, T(x, y, z), 0.012);
    for (let i = 0; i < 12; i++) box(g, 'dark', 0.078 * k, 0.012 * k, 0.42 * k, T(x, y - 0.18 * k + i * 0.033 * k, z), 0.002);
    for (const o of [-1, 1]) cyl(g, 'gold', 0.035 * k, 0.47 * k, T(x, y + o * 0.22 * k, z, H), 0.035 * k, 18);
    if (d) pipe(g, 'copper', [V(...d), V((d[0] + x) / 2, Math.max(d[1], y + 0.25 * k), z), V(x, y + 0.24 * k, z)], 0.02 * k);
  }
  /* réservoir de kérosène, chaudière, ou bouteilles d'air. x, y, z : le bas ; k : l'échelle ; rend le haut de la cheminée */
  function reserve9(g, s, x, y, z, k) {
    const be = s.be || 3,
      t = (a, b, c, ...e) => T(x + a * k, y + b * k, z + c * k, ...e),
      p = (a, b, c) => V(x + a * k, y + b * k, z + c * k),
      cy = (m, r, h, M, r2 = r, n = 28) => cyl(g, m, r * k, h * k, M, r2 * k, n);
    if (s.en == 3) {
      const R = 0.17 + be * 0.011,
        h = 0.4 + be * 0.03;
      cy('body', R, h, t(0, h / 2 + 0.03, 0));
      for (const q of [0.06, h * 0.37, h * 0.7, h]) put(g, 'body', new THREE.TorusGeometry((R + 0.004) * k, 0.012 * k, 7, 34), t(0, q, 0, H));
      cy('steel', 0.035, 0.04, t(R * 0.5, h + 0.05, 0));
      box(g, 'white', 0.2 * k, 0.16 * k, 0.01 * k, t(0, h * 0.53, R + 0.002), 0.002);
      box(g, ['red', 'or9', 'vert9'][s.t4 | 0], 0.1 * k, 0.1 * k, 0.012 * k, t(0, h * 0.53, R + 0.004, 0, 0, PI / 4), 0.002);
      return null;
    }
    if (s.en == 4) {
      const R = 0.19 + be * 0.013,
        bx = R + 0.17;
      const c = chaud9(g, s, x, y, z, k);
      foyer9(g, s, x + bx * k, y, z, k, x + R * 0.9 * k);
      if (s.vy) condens9(g, s, x - (R + 0.12) * k, y + 0.36 * k, z, k * 0.9, [x - R * 0.5 * k, y + (0.2 + 0.5 + be * 0.035) * k, z]);
      return c;
    }
    HB9 = [0, 1, 2][s.a2 | 0];
    const n = Math.max(1, Math.ceil(be / 2)),
      R = 0.105 + ((s.a1 ?? 5) - 5) * 0.0016,
      l = 0.62 + (be % 2 ? 0 : 0.06);
    for (let i = 0; i < n; i++) {
      const c = i % 2,
        w = i >> 1;
      bouteille(g, t((c - 0.5) * (n > 1 ? 0.24 : 0), 0.13 + w * 0.235, 0, H), R * k, l * k);
    }
    HB9 = 1;
    {
      const y = 0.13 + (Math.ceil(n / 2) - 1) * 0.235 + 0.13,
        a = 2.4 - (s.a1 ?? 5) * 0.42,
        z = l * 0.5;
      cyl(g, 'white', 0.05 * k, 0.02 * k, t(0, y, z, H), 0.05 * k, 22);
      tor(g, 'gold', 0.05 * k, 0.008 * k, t(0, y, z + 0.011));
      bar(g, 'red', p(0, y, z + 0.014), p(Math.cos(a) * 0.038, y + Math.sin(a) * 0.038, z + 0.014), 0.005 * k);
    }
    box(g, 'dark', 0.5 * k, 0.03 * k, l * 0.8 * k, t(0, 0.012, 0), 0.006);
    for (const o of [-1, 1])
      for (const c of [-1, 1])
        bar(g, 'dark', p(c * 0.25, 0.01, o * l * 0.3), p(c * 0.25, 0.13 + (Math.ceil(n / 2) - 1) * 0.235 + 0.1, o * l * 0.3), 0.014 * k);
    for (const c of n > 1 ? [-0.12, 0.12] : [0])
      bar(g, 'copper', p(c, 0.13, l * 0.55), p(c, 0.16 + (Math.ceil(n / 2) - 1) * 0.235, l * 0.55), 0.014 * k);
    return null;
  }
  mats.phmir = new THREE.MeshStandardMaterial({
    color: 0xe9edf0,
    roughness: 0.16,
    metalness: 1,
    emissive: 0xffe9c4,
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  });
  mats.phver = new THREE.MeshStandardMaterial({
    color: 0xdbe7ea,
    roughness: 0.04,
    metalness: 0.1,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  mats.phcot = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, opacity: 0.4, depthWrite: false });
  mats.argile = std({ color: 0xb79c7c, roughness: 0.92 });
  mats.or8 = std({ color: 0xb8a77e, roughness: 0.5, metalness: 0.5 });
  mats.lain = std({ color: 0xd9d4c4, roughness: 1 });
  mats.resin = std({ color: 0x5a1d16, roughness: 0.35 });
  mats.dq0 = std({ color: 0xaab0b5, roughness: 0.32, metalness: 0.85 });
  mats.dq2 = std({ color: 0x24262a, roughness: 0.62, metalness: 0.25 });
  mats.dq3 = std({ color: 0x5d6268, roughness: 0.5, metalness: 0.35 });
  mats.or9 = std({ color: 0xb98a2e, roughness: 0.38, metalness: 0.6 });
  mats.tit9 = std({ color: 0x8f959b, roughness: 0.3, metalness: 0.9 });
  /* les disques rougissent quand ils chauffent */
  const chaud = (t) => {
    const k = Math.max(0, Math.min(1, (t - 330) / 470));
    if (chaud.k === k) return;
    chaud.k = k;
    for (const m of ['dq0', 'dq2', 'dq3']) {
      mats[m].emissive.setRGB(1, 0.16 + k * 0.2, 0.02 + k * 0.04);
      mats[m].emissiveIntensity = k * k * 2.6;
    }
  };
  const DQM = ['dq0', 'dq0', 'dq2', 'dq3', 'dq2'];
  let FR9 = null;
  /* le disque seul : plein, ventilé, carbone, céramique percée ou carbone de course */
  function disque9(G, v, r0, M, k = 1) {
    const m = DQM[v | 0],
      at = (x, y, z, ...e) => M.clone().multiply(T(x, y, z, ...e)),
      th = v == 4 ? 0.036 : 0.02;
    cyl(G, m, r0, th * k, at(0, 0, 0, H), r0, 48);
    if (v == 1 || v == 3) cyl(G, m, r0, 0.015 * k, at(0, 0, -0.032 * k, H), r0, 44);
    if (v == 1)
      for (let i = 0; i < 12; i++)
        cyl(G, 'dark', r0 * 0.055, 0.05 * k, at(Math.cos(i * 0.5236) * r0 * 0.84, Math.sin(i * 0.5236) * r0 * 0.84, -0.014 * k, H), r0 * 0.055, 6);
    if (v == 3) {
      for (let i = 0; i < 20; i++)
        for (let j = 0; j < 3; j++) {
          const a = i * 0.3142 + j * 0.13,
            q = r0 * (0.62 + j * 0.13);
          cyl(G, 'dark', r0 * 0.03, 0.056 * k, at(Math.cos(a) * q, Math.sin(a) * q, -0.014 * k, H), r0 * 0.03, 6);
        }
      cyl(G, 'or9', r0 * 0.46, 0.034 * k, at(0, 0, 0.002 * k, H), r0 * 0.46, 30);
      for (let i = 0; i < 10; i++)
        cyl(G, 'chrome', r0 * 0.035, 0.042 * k, at(Math.cos(i * 0.6283) * r0 * 0.4, Math.sin(i * 0.6283) * r0 * 0.4, 0.002 * k, H), r0 * 0.035, 8);
    }
    if (v == 4) {
      for (let i = 0; i < 40; i++) {
        const a = i * 0.15708;
        cyl(G, 'dark', 0.0045 * k, 0.01 * k, at(Math.cos(a) * r0, Math.sin(a) * r0, (i % 2 ? 0.008 : -0.008) * k, 0, 0, a + H), 0.0045 * k, 6);
      }
      cyl(G, 'tit9', r0 * 0.52, 0.042 * k, at(0, 0, 0, H), r0 * 0.52, 32);
      for (let i = 0; i < 12; i++)
        box(
          G,
          'dark',
          r0 * 0.16,
          r0 * 0.07,
          0.046 * k,
          at(Math.cos(i * 0.5236) * r0 * 0.4, Math.sin(i * 0.5236) * r0 * 0.4, 0, 0, 0, i * 0.5236),
          0.002,
        );
    }
  }
  /* l'étrier, l'air qui le refroidit et ce qui le commande. M : centre du disque, z vers l'extérieur */
  function etrier9(G, s, r0, M, k = 1, ex = 0) {
    const fa = s?.fa | 0,
      fb = s?.fb | 0,
      fc = s?.fc | 0,
      at = (x, y, z, ...e) => M.clone().multiply(T(x, y, z, ...e)),
      p = (x, y, z) => V(x, y, z).applyMatrix4(M);
    if (!fa) box(G, 'red', 0.07 * k, 0.13 * k, 0.06 * k, at(-r0 * 0.75, r0 * 0.5, 0, 0, 0, 0.5), 0.012);
    else {
      const n = fa == 1 ? 3 : 5,
        m = fa == 1 ? 'or9' : 'tit9',
        da = 0.3,
        w9 = (fa == 1 ? 0.068 : 0.078) * k;
      for (let i = 0; i < n; i++) {
        const a = 2.55 + (i - (n - 1) / 2) * da;
        box(G, m, r0 * 0.4, r0 * 0.34, w9, at(Math.cos(a) * r0 * 0.86, Math.sin(a) * r0 * 0.86, 0, 0, 0, a), 0.01 * k);
        if (i && fa == 2) box(G, 'red', r0 * 0.05, r0 * 0.3, w9 + 0.004 * k, at(Math.cos(a) * r0 * 1.03, Math.sin(a) * r0 * 1.03, 0, 0, 0, a), 0.002);
      }
      const np = fa == 1 ? 2 : 3;
      for (let i = 0; i < np; i++) {
        const a = 2.55 + (i - (np - 1) / 2) * da * (fa == 1 ? 1 : 1.5);
        for (const o of [-1, 1])
          cyl(
            G,
            fa == 1 ? 'dark' : 'steel',
            r0 * 0.12,
            0.02 * k,
            at(Math.cos(a) * r0 * 0.84, Math.sin(a) * r0 * 0.84, o * (w9 / 2 + 0.004 * k), H),
            r0 * 0.12,
            16,
          );
      }
      pipe(G, 'steel', [p(-r0 * 0.82, r0 * 0.75, -w9 * 0.4), p(-r0 * 1.15, r0 * 1.05, -0.06 * k), p(-r0 * 1.05, r0 * 0.9, -0.13 * k)], 0.006 * k);
    }
    if (fb) {
      const zi = (ex ? 0.085 : -0.075) * k,
        xe = r0 * 1.65;
      pipe(G, 'blk', [p(xe, -r0 * 0.1, zi - 0.02 * k), p(r0 * 1.05, -r0 * 0.05, zi - 0.02 * k), p(r0 * 0.45, 0, zi + 0.01 * k)], r0 * 0.2);
      const e = new THREE.CylinderGeometry(r0 * 0.42, r0 * 0.22, r0 * 0.45, 22, 1, true);
      put(G, 'blk', e, at(xe + r0 * 0.15, -r0 * 0.1, zi - 0.02 * k, 0, 0, -H));
      tor(G, 'or9', r0 * 0.42, 0.006 * k, at(xe + r0 * 0.37, -r0 * 0.1, zi - 0.02 * k, 0, H));
      cyl(G, 'dark', r0 * 0.3, 0.01 * k, at(xe + r0 * 0.1, -r0 * 0.1, zi - 0.02 * k, 0, 0, H), r0 * 0.3, 18);
      if (fb == 2) {
        for (let i = 0; i < 13; i++) {
          const a = -1.9 + i * 0.29;
          if (Math.abs(((a - 2.55 + 9.4248) % 6.2832) - PI) < 0.8) continue;
          box(G, 'dq2', 0.012 * k, r0 * 0.33, 0.085 * k, at(Math.cos(a) * r0 * 1.13, Math.sin(a) * r0 * 1.13, -0.02 * k, 0, 0, a), 0.003);
          if (i % 3 == 1)
            box(G, 'red', 0.014 * k, r0 * 0.1, 0.05 * k, at(Math.cos(a) * r0 * 1.14, Math.sin(a) * r0 * 1.14, -0.02 * k, 0, 0, a), 0.002);
        }
        for (let i = 0; i < 3; i++)
          box(G, 'dq2', r0 * 0.75, 0.008 * k, 0.05 * k, at(-r0 * 0.25, r0 * (1.25 + i * 0.14), -0.05 * k, 0, 0, -0.18), 0.002);
      }
    }
    {
      const va = Sim.VAB[s?.va | 0],
        zr = (ex ? 0.024 : -0.052) * k,
        cz = (ex ? 0.05 : -0.1) * k;
      if (va) {
        tor(G, 'or9', r0 * 0.6, 0.007 * k, at(0, 0, zr));
        for (let i = 0; i < 24; i++)
          box(
            G,
            'or9',
            0.009 * k,
            r0 * 0.08,
            0.011 * k,
            at(Math.cos(i * 0.2618) * r0 * 0.65, Math.sin(i * 0.2618) * r0 * 0.65, zr, 0, 0, i * 0.2618 + H),
            0.001,
          );
      }
      if (va & 1) {
        box(G, 'dark', r0 * 0.16, r0 * 0.3, 0.03 * k, at(r0 * 0.52, r0 * 0.62, zr, 0, 0, -0.7), 0.004 * k);
        pipe(G, 'cable', [p(r0 * 0.6, r0 * 0.72, zr), p(r0 * 0.7, r0 * 1.1, cz), p(r0 * 0.2, r0 * 1.5, cz * 1.6)], 0.007 * k);
      }
      if (va & 2) {
        box(G, 'bleu', r0 * 0.5, r0 * 0.26, 0.05 * k, at(r0 * 0.1, -r0 * 0.82, cz, 0, 0, 0.15), 0.006 * k);
        for (const o of [-1, 1]) cyl(G, 'chrome', r0 * 0.07, r0 * 0.2, at(r0 * 0.1 + o * r0 * 0.13, -r0 * 0.62, cz, 0, 0, 0.15), r0 * 0.07, 14);
        pipe(G, 'bleu', [p(r0 * 0.3, -r0 * 0.8, cz), p(r0 * 0.75, -r0 * 0.5, cz), p(r0 * 0.55, -r0 * 0.1, zr)], 0.007 * k);
      }
      if (va & 4) {
        box(G, 'alu', r0 * 0.56, r0 * 0.42, 0.07 * k, at(-r0 * 0.95, -r0 * 0.35, cz, 0, 0, 0.1), 0.008 * k);
        cyl(G, 'dark', r0 * 0.16, r0 * 0.34, at(-r0 * 0.95, -r0 * 0.72, cz, 0, 0, 0.1), r0 * 0.16, 20);
        box(G, 'red', r0 * 0.2, r0 * 0.05, 0.073 * k, at(-r0 * 0.95, -r0 * 0.3, cz, 0, 0, 0.1), 0.002);
        for (const o of [-1, 1])
          pipe(
            G,
            'steel',
            [p(-r0 * 0.95 + o * r0 * 0.14, -r0 * 0.16, cz), p(-r0 * 0.98 + o * r0 * 0.12, r0 * 0.15, cz), p(-r0 * 0.9, r0 * 0.4, cz * 0.4)],
            0.006 * k,
          );
      }
    }
    if (fc == 1) {
      cyl(G, 'blk', r0 * 0.5, 0.05 * k, at(-r0 * 0.1, -r0 * 0.2, -0.15 * k, H), r0 * 0.5, 30);
      cyl(G, 'blk', r0 * 0.42, 0.04 * k, at(-r0 * 0.1, -r0 * 0.2, -0.19 * k, H), r0 * 0.3, 30);
      tor(G, 'steel', r0 * 0.5, 0.006 * k, at(-r0 * 0.1, -r0 * 0.2, -0.145 * k));
      pipe(G, 'steel', [p(-r0 * 0.1, r0 * 0.2, -0.15 * k), p(-r0 * 0.5, r0 * 0.7, -0.13 * k), p(-r0 * 0.8, r0 * 0.62, -0.04 * k)], 0.008 * k);
    }
    if (fc == 2) {
      box(G, 'body2', r0 * 0.5, r0 * 0.36, 0.06 * k, at(-r0 * 0.55, r0 * 1.12, -0.07 * k, 0, 0, 0.5), 0.008 * k);
      box(G, 'lampv', r0 * 0.06, r0 * 0.06, 0.008 * k, at(-r0 * 0.5, r0 * 1.16, -0.037 * k, 0, 0, 0.5), 0.002);
      pipe(G, 'hv', [p(-r0 * 0.65, r0 * 1.0, -0.07 * k), p(-r0 * 0.9, r0 * 0.85, -0.05 * k), p(-r0 * 0.85, r0 * 0.6, 0)], 0.008 * k);
      pipe(G, 'hv', [p(-r0 * 0.4, r0 * 1.25, -0.08 * k), p(-r0 * 0.2, r0 * 1.45, -0.14 * k), p(r0 * 0.2, r0 * 1.3, -0.22 * k)], 0.008 * k);
      tor(G, 'or9', r0 * 0.4, 0.007 * k, at(0, 0, -0.05 * k));
      for (let i = 0; i < 18; i++)
        box(
          G,
          'or9',
          0.008 * k,
          r0 * 0.06,
          0.01 * k,
          at(Math.cos(i * 0.349) * r0 * 0.44, Math.sin(i * 0.349) * r0 * 0.44, -0.05 * k, 0, 0, i * 0.349 + H),
          0.001,
        );
    }
  }
  /* l'ensemble en gros plan, pour les vignettes */
  function freinV(s, k) {
    const G = grp(new THREE.Group()),
      M = T(0, 0, 0);
    disque9(G, s.zm, 1, M, 5);
    if (!(s.zm > 2)) cyl(G, 'dark', 0.4, 0.3, T(0, 0, 0.03, H), 0.4, 28);
    etrier9(G, s, 1, M, 5);
    const g = bake(G);
    if (k == 'fc' || k == 'va') g.rotation.y = 2.5;
    return g;
  }
  mats.bois9 = std({ color: 0x6b4a2c, roughness: 0.95, metalness: 0 });
  mats.bois8 = std({ color: 0xc9a06a, roughness: 0.9, metalness: 0 });
  mats.char9 = std({ color: 0x15161a, roughness: 0.55, metalness: 0.1 });
  let TY9 = '';
  function engineE(E, part, s) {
    if (s.en > 2) return engineU(E, part, s);
    const em = s.em | 0,
      fx = em == 3,
      R = (fx ? 0.4 : 0.27) + s.pe * 0.011,
      L = fx ? 0.14 + s.pe * 0.018 : 0.34 + s.pe * 0.055,
      Y = Math.max(0.4, R + 0.1),
      X = -0.12,
      zf = L / 2,
      coq = s.e5 == 1 ? 'dark' : s.e5 == 2 ? 'or8' : ['blk', 'metal', 'raw', 'alu'][em];
    let g = part('carter', 0, 0, 0, 0.3, Y, L / 2);
    cyl(g, coq, R, L, T(X, Y, 0, H), R, 44);
    if (s.ro) {
      if (!fx) cyl(g, 'raw', R + 0.028, L * 0.72, T(X, Y, 0, H), R + 0.028, 44);
      for (const o of [-1, 1]) tor(g, 'steel', R + (fx ? 0.006 : 0.028), 0.012, T(X, Y, o * L * (fx ? 0.3 : 0.36)));
    }
    if (!fx) {
      if (!s.ro)
        for (let i = 0; i < 22; i++) {
          const a = (i * PI) / 11;
          box(g, coq, 0.055, 0.016, L * 0.86, T(X + Math.cos(a) * (R + 0.02), Y + Math.sin(a) * (R + 0.02), 0, 0, 0, a), 0.004);
        }
    } else
      for (let i = 0; i < 12; i++)
        cyl(g, 'steel', 0.022, L + 0.03, T(X + Math.cos(i * 0.5236) * R * 0.91, Y + Math.sin(i * 0.5236) * R * 0.91, 0, H), 0.022, 8);
    if (em == 2) for (const z of [-0.3, 0.3]) cyl(g, 'bleu', R + 0.045, 0.035, T(X, Y, z * L, H), R + 0.045, 44);
    if (fx) cyl(g, 'gold', R + 0.008, 0.03, T(X, Y, 0, H), R + 0.008, 44);
    cyl(g, 'dark', R * 0.9, 0.02, T(X, Y, zf, H), R * 0.9, 40);
    {
      const nb9 = 8 + (s.ec ?? 5) * 2,
        rb = R * 0.7,
        P9 = (a, z) => V(X + Math.cos(a) * rb, Y + Math.sin(a) * rb, z),
        pas = (PI * 2) / nb9;
      if (s.ew == 1)
        for (let i = 0; i < nb9 * 2; i++) {
          const a = (i * pas) / 2;
          box(g, 'copper', R * 0.2, 0.03, 0.055, T(X + Math.cos(a) * rb * 0.96, Y + Math.sin(a) * rb * 0.96, zf + 0.03, 0, 0, a), 0.004);
          box(
            g,
            'copper',
            0.026,
            pas * rb * 0.8,
            0.022,
            T(
              X + Math.cos(a + pas / 4) * rb * (i % 2 ? 1.1 : 0.86),
              Y + Math.sin(a + pas / 4) * rb * (i % 2 ? 1.1 : 0.86),
              zf + 0.064,
              0,
              0,
              a + pas / 4,
            ),
            0.004,
          );
        }
      else if (s.ew == 2)
        for (let i = 0; i < nb9; i++) {
          const a = i * pas;
          for (let j = 0; j < 3; j++)
            pipe(
              g,
              j == 1 ? 'gold' : 'copper',
              [
                P9(a, zf),
                V(X + Math.cos(a + pas * 0.4) * rb * (1.1 - j * 0.1), Y + Math.sin(a + pas * 0.4) * rb * (1.1 - j * 0.1), zf + 0.055 + j * 0.012),
                P9(a + pas * 1.3, zf + 0.03),
                P9(a + pas * 1.7, zf),
              ],
              0.0075,
            );
        }
      else
        for (let i = 0; i < nb9; i++) {
          const a = i * pas;
          tor(g, 'copper', 0.81 / nb9, 0.015, T(X + Math.cos(a) * rb, Y + Math.sin(a) * rb, zf + 0.018, 0, 0, a));
        }
    }
    tor(g, coq, R * 0.97, 0.028, T(X, Y, zf));
    tor(g, coq, R * 0.97, 0.028, T(X, Y, -zf));
    for (const x of [-1, 1]) {
      box(g, 'blk', 0.12, 0.1, L * 0.8, T(X + x * R * 0.72, 0.1, 0), 0.02);
      box(g, coq, 0.07, Math.max(0.05, Y - R * 0.55), L * 0.5, T(X + x * R * 0.66, (Y - R * 0.4) / 2 + 0.05, 0), 0.015);
    }
    /* rotor : ce qui tourne, différent pour chaque type */
    g = part('crank', 0, 0.1, 1.15, X, Y, zf + 0.12);
    cyl(g, 'steel', 0.042, L + 0.5, T(X, Y, 0, H), 0.042, 18);
    const r2 = R * (0.6 - (s.ea ?? 5) * 0.008),
      pc = s.ec ?? 5;
    if (em == 0) {
      cyl(g, 'dark', r2, L * 0.6, T(X, Y, -0.02, H), r2, 28);
      {
        const n = 2 + pc * 2,
          a9 = (PI * 2) / n;
        for (let i = 0; i < n; i++)
          box(
            g,
            'copper',
            0.05,
            Math.min(0.06, a9 * r2 * 0.36),
            L * 0.62,
            T(X + Math.cos(i * a9) * r2, Y + Math.sin(i * a9) * r2, -0.02, 0, 0, i * a9),
            0.008,
          );
      }
      for (let i = 0; i < 16; i++)
        box(g, 'copper', 0.045, 0.022, 0.1, T(X + Math.cos(i * 0.3927) * 0.1, Y + Math.sin(i * 0.3927) * 0.1, zf + 0.09, 0, 0, i * 0.3927), 0.003);
      for (const o of [-1, 1]) {
        box(g, 'dark', 0.1, 0.06, 0.07, T(X + o * 0.17, Y, zf + 0.09), 0.008);
        tor(g, 'gold', 0.03, 0.008, T(X + o * 0.24, Y, zf + 0.09, 0, H));
      }
    }
    if (em == 1) {
      cyl(g, 'steel', r2, L * 0.74, T(X, Y, 0, H), r2, 32);
      for (let i = 0; i < 8 + pc * 2; i++) {
        const a = (i * PI) / (4 + pc);
        bar(
          g,
          'copper',
          V(X + Math.cos(a) * r2, Y + Math.sin(a) * r2, -L * 0.38),
          V(X + Math.cos(a + 0.3) * r2, Y + Math.sin(a + 0.3) * r2, L * 0.38),
          0.015,
        );
      }
      for (const o of [-1, 1]) tor(g, 'copper', r2, 0.024, T(X, Y, o * L * 0.38));
    }
    if (em == 2) {
      cyl(g, 'steel', r2 * 0.92, L * 0.8, T(X, Y, 0, H), r2 * 0.92, 32);
      const n = pc * 2,
        a9 = (PI * 2) / n,
        h9 = Math.min(r2 * 1.2, 2 * r2 * Math.tan(a9 / 2) * 0.82);
      for (let i = 0; i < n; i++)
        for (const z of [-0.26, 0, 0.26])
          box(
            g,
            (i + (z > 0 ? 1 : 0)) % 2 ? 'red' : 'bleu',
            0.02,
            h9,
            L * 0.24,
            T(X + Math.cos(i * a9) * r2, Y + Math.sin(i * a9) * r2, z * L, 0, 0, i * a9),
            0.004,
          );
    }
    if (fx) {
      cyl(g, 'raw', R * 0.8, 0.03, T(X, Y, 0, H), R * 0.8, 40);
      const n = 4 + pc * 2,
        a9 = (PI * 2) / n;
      for (let i = 0; i < n; i++)
        box(
          g,
          i % 2 ? 'red' : 'bleu',
          R * 0.3,
          Math.min(R * 0.5, a9 * R * 0.49),
          0.05,
          T(X + Math.cos(i * a9) * R * 0.6, Y + Math.sin(i * a9) * R * 0.6, 0, 0, 0, i * a9),
          0.008,
        );
    }
    for (let i = 0; i < 6; i++)
      box(g, 'body2', 0.07, 0.025, 0.02, T(X + Math.cos(i * 1.047) * 0.08, Y + Math.sin(i * 1.047) * 0.08, zf + 0.2, 0, 0, i * 1.047), 0.004);
    /* onduleur, câbles orange de puissance ; ses voyants montrent la récupération au freinage */
    const yo = Y + R + 0.1;
    g = part('cover', 0, 0.55, 0, X, yo + 0.16, 0.05);
    const eo = s.eo | 0,
      cq = eo == 1 ? 'steel' : em ? 'raw' : 'dark';
    box(g, cq, 0.5, 0.15, 0.4, T(X, yo + 0.02, 0), 0.025);
    if (eo == 1) {
      box(g, 'dark', 0.44, 0.02, 0.34, T(X, yo + 0.1, 0), 0.004);
      for (let i = 0; i < 6; i++) {
        box(g, 'gold', 0.05, 0.02, 0.1, T(X - 0.17 + (i % 3) * 0.17, yo + 0.118, i < 3 ? -0.08 : 0.08), 0.003);
        box(g, 'verre', 0.1, 0.012, 0.13, T(X - 0.17 + (i % 3) * 0.17, yo + 0.132, i < 3 ? -0.08 : 0.08), 0.003);
      }
    } else for (let i = 0; i < 9; i++) box(g, cq, 0.02, 0.06, 0.37, T(X - 0.2 + i * 0.05, yo + 0.12, 0), 0.004);
    if (eo == 2) {
      for (const o of [-1, 1])
        for (let i = 0; i < 4; i++) {
          cyl(g, 'bleu', 0.04, 0.13, T(X - 0.18 + i * 0.12, yo + 0.03, o * 0.245), 0.04, 18);
          cyl(g, 'steel', 0.036, 0.012, T(X - 0.18 + i * 0.12, yo + 0.1, o * 0.245), 0.036, 16);
        }
      for (const o of [-1, 1]) box(g, 'red', 0.46, 0.02, 0.03, T(X, yo + 0.115, o * 0.245), 0.004);
      tor(g, 'dark', 0.1, 0.012, T(X, yo + 0.16, 0, H));
      for (let i = 0; i < 6; i++)
        box(g, 'dark', 0.09, 0.008, 0.03, T(X + Math.cos(i * 1.047) * 0.05, yo + 0.158, Math.sin(i * 1.047) * 0.05, 0, -i * 1.047, 0), 0.002);
    }
    for (let i = 0; i < 5; i++) box(g, i < s.rg / 2 ? 'lamp' : 'dark', 0.03, 0.025, 0.012, T(X - 0.14 + i * 0.07, yo + 0.03, 0.205), 0.003);
    for (const o of [-0.1, 0, 0.1]) {
      cyl(g, 'gold', 0.02, 0.03, T(X + 0.255, yo, o, 0, 0, H));
      pipe(
        g,
        'hv',
        [V(X + 0.26, yo, o), V(X + 0.4, yo - 0.04, o), V(X + R + 0.1, Y + 0.1, o * 0.8), V(X + R * 0.9, Y, o * 0.7)],
        [0.024, 0.016, 0.011][s.eu | 0],
      );
    }
    if (s.rg > 6) {
      box(g, 'red', 0.2, 0.07, 0.16, T(X - 0.1, yo + 0.19, 0.05), 0.01);
      for (let i = 0; i < 4; i++) cyl(g, 'steel', 0.012, 0.15, T(X - 0.17 + i * 0.045, yo + 0.235, 0.05, H));
    }
    {
      const sz = -zf - 0.14,
        w = (E.wheel = grp((g = part('sprocket', 0.3, -0.02, -0.6, 0.3, Y, sz)), T(X, Y, sz))),
        sr = Math.max(0.07, 0.2 - s.g * 0.0045),
        ro = s.kg == 3 ? 'gold' : s.kg == 2 || s.kg == 5 ? 'steel' : 'dark';
      if (s.kg == 1 || s.kg == 6 || s.kg == 6) {
        cyl(w, 'steel', sr, 0.1, T(0, 0, 0, H), sr, 28);
        for (const o of [-1, 1]) cyl(w, 'dark', sr + 0.025, 0.012, T(0, 0, o * 0.055, H), sr + 0.025, 28);
        tor(w, 'rubber', sr + 0.005, 0.022, T(0, 0, 0));
      } else {
        cyl(w, ro, sr, 0.05, T(0, 0, 0, H));
        for (let i = 0; i < 12; i++)
          box(w, ro, 0.04, 0.05, 0.045, T(Math.cos((i * PI) / 6) * (sr + 0.01), Math.sin((i * PI) / 6) * (sr + 0.01), 0, 0, 0, (i * PI) / 6), 0.006);
      }
      cyl(w, 'metal', 0.05, 0.09, T(0, 0, 0, H));
      if (s.kg == 4 || s.kg == 7) {
        while (w.list.length) w.list.pop().g.dispose();
        cyl(w, 'steel', 0.06, 0.1, T(0, 0, 0.02, H), 0.1, 22);
        for (let i = 0; i < 14; i++)
          box(w, 'steel', 0.03, 0.02, 0.05, T(Math.cos(i * 0.4488) * 0.085, Math.sin(i * 0.4488) * 0.085, 0.01, 0, 0, i * 0.4488), 0.004);
        cyl(g, 'blk', 0.15, 0.16, T(X, Y, sz + 0.02, H), 0.15, 26);
        cyl(g, 'blk', 0.1, 0.12, T(X - 0.15, Y, sz - 0.02, 0, 0, H), 0.12, 22);
        cyl(g, 'steel', 0.042, 0.56, T(X - 0.42, Y, sz - 0.02, 0, 0, H), 0.042, 16);
        for (const x of [-0.24, -0.66]) {
          box(g, 'steel', 0.07, 0.13, 0.05, T(X + x, Y, sz - 0.02), 0.012);
          box(g, 'steel', 0.07, 0.05, 0.13, T(X + x - 0.05, Y, sz - 0.02), 0.012);
          cyl(g, 'gold', 0.018, 0.15, T(X + x - 0.025, Y, sz - 0.02, H), 0.018, 10);
        }
        for (let i = 0; i < 6; i++)
          cyl(g, 'dark', 0.014, 0.02, T(X + Math.cos(i * 1.047) * 0.12, Y + Math.sin(i * 1.047) * 0.12, sz - 0.065, H), 0.014, 6);
      }
      if (s.ez) {
        const z1 = -zf - 0.05,
          r9 = s.ez == 1 ? Math.min(R * 0.82, 0.27) : 0.19;
        if (s.ez == 1) {
          tor(g, 'steel', r9, 0.035, T(X, Y, z1));
          for (let i = 0; i < 30; i++)
            box(
              g,
              'dark',
              0.02,
              0.02,
              0.06,
              T(X + Math.cos(i * 0.2094) * (r9 - 0.036), Y + Math.sin(i * 0.2094) * (r9 - 0.036), z1, 0, 0, i * 0.2094),
              0.003,
            );
          for (let i = 0; i < 3; i++) {
            const a = i * 2.094 + 0.5,
              c = (r9 - 0.03) * 0.62,
              r1 = (r9 - 0.03) * 0.33,
              x = X + Math.cos(a) * c,
              y = Y + Math.sin(a) * c;
            cyl(g, 'gold', r1, 0.05, T(x, y, z1, H), r1, 22);
            for (let j = 0; j < 12; j++)
              box(g, 'gold', 0.022, 0.02, 0.048, T(x + Math.cos(j * 0.5236) * r1, y + Math.sin(j * 0.5236) * r1, z1, 0, 0, j * 0.5236), 0.003);
            cyl(g, 'dark', 0.02, 0.07, T(x, y, z1, H), 0.02, 10);
          }
          cyl(g, 'steel', (r9 - 0.03) * 0.29, 0.055, T(X, Y, z1, H), (r9 - 0.03) * 0.29, 20);
        } else {
          box(g, 'blk', 0.5, 0.42, 0.16, T(X + 0.05, Y, z1), 0.05);
          for (let i = 0; i < 6; i++) box(g, 'blk', 0.012, 0.38, 0.18, T(X - 0.15 + i * 0.08, Y, z1), 0.003);
          cyl(g, 'steel', 0.09, 0.03, T(X + 0.16, Y + 0.06, z1 - 0.09, H), 0.09, 22);
          cyl(g, 'gold', 0.06, 0.035, T(X + 0.16, Y - 0.1, z1 - 0.09, H), 0.06, 20);
          box(g, 'dark', 0.1, 0.09, 0.1, T(X + 0.1, Y + 0.25, z1), 0.012);
          bar(g, 'red', V(X + 0.1, Y + 0.27, z1), V(X + 0.17, Y + 0.4, z1), 0.014);
          ball(g, 'red', X + 0.17, Y + 0.41, z1, 0.03, 0.03, 0.03);
        }
      }
    }
    /* circuit d'eau : radiateur debout devant la batterie, pompe au sol, eau froide en bleu, eau chaude en rouge */
    const xr = Math.min(-0.78, X - R - 0.34),
      rw = Math.max(0.46, L * 0.9);
    if (s.ro) {
      g = part('rad', -0.32, 0.16, 0, xr, 0.75, 0);
      radia9(g, s, (E.hel ??= []), (E.vol ??= []), xr, 0.62, 0.47, rw, 1, 0);
      if (INV) for (const o of [-1, 1]) bar(g, 'dark', V(xr, 0.34, o * rw * 0.3), V(X - R * 0.66, 0.16, o * L * 0.22), 0.016);
      else
        for (const o of [-1, 1]) {
          box(g, 'dark', 0.05, 0.27, 0.04, T(xr, 0.19, o * (rw / 2 - 0.05)), 0.006);
          box(g, 'dark', 0.2, 0.025, 0.07, T(xr, 0.062, o * (rw / 2 - 0.05)), 0.006);
        }
      const xm = xr + 0.21,
        zc = Math.min(0.12, L * 0.24),
        F = (a, d) => [X + Math.cos(a) * (R + d), Y + Math.sin(a) * (R + d)],
        emb = (a, z) => {
          bar(g, 'gold', V(...F(a, -0.01), z), V(...F(a, 0.075), z), 0.038);
          bar(g, 'steel', V(...F(a, 0.09), z), V(...F(a, 0.105), z), 0.036);
        },
        a0 = PI * 1.13,
        a1 = PI * 0.82;
      cyl(g, 'dark', 0.068, 0.15, T(xm, 0.13, 0, H), 0.068, 26);
      for (const o of [-1, 1]) cyl(g, 'raw', 0.076, 0.022, T(xm, 0.13, o * 0.07, H), 0.076, 26);
      cyl(g, 'gold', 0.02, 0.01, T(xm, 0.13, 0.086, H));
      box(g, 'dark', 0.13, 0.03, 0.12, T(xm, 0.062, 0), 0.006);
      emb(a0, zc);
      emb(a1, -zc);
      for (const [y, z] of [
        [0.35, rw * 0.3],
        [0.89, -rw * 0.3],
      ])
        bar(g, 'steel', V(xr + 0.055, y, z), V(xr + 0.085, y, z), 0.036);
      pipe(g, 'bleu', [V(xr + 0.06, 0.35, rw * 0.3), V(xr + 0.13, 0.34, rw * 0.28), V(xm, 0.29, rw * 0.1), V(xm, 0.19, 0)], 0.027);
      pipe(g, 'bleu', [V(xm + 0.05, 0.14, 0.02), V(xm + 0.11, 0.15, 0.05), V(...F(a0, 0.16), zc), V(...F(a0, 0.07), zc)], 0.027);
      pipe(g, 'red', [V(...F(a1, 0.07), -zc), V(...F(a1, 0.15), -zc), V(xr + 0.17, 0.87, -rw * 0.28), V(xr + 0.06, 0.89, -rw * 0.3)], 0.027);
    }
    if (!INV) {
      const bd = s.en == 2 ? -0.98 : s.es ? -0.8 : -0.89,
        dx = s.ro ? xr - 0.2 - bd : 0,
        pe = (g = part('elec', -0.75, 0.05, -0.1, -1.35 + dx, 0.62, 0.2));
      cab = E.cab = grp(pe);
      E.src = V(bd + dx - 0.06, s.en == 2 ? 0.6 : s.es ? 0.3 : s.be > 2 ? 0.58 : 0.36, 0);
      g = grp(pe, T(dx, 0, 0));
      if (s.en == 1 && (s.eu || s.ey)) {
        const x0 = -1.25,
          yb = s.es ? 0.27 : s.be > 2 ? 0.63 : 0.38,
          eu = s.eu | 0,
          ey = s.ey | 0;
        for (let i = 0; i < eu; i++) {
          const z = s.es ? (i ? -0.2 : 0.22) : 0.36,
            x = s.es ? -0.7 : x0 + 0.16 - i * 0.24;
          box(g, 'hv', 0.2, 0.15, 0.1, T(x, 0.2, z), 0.014);
          box(g, 'dark', 0.12, 0.09, 0.012, T(x, 0.2, z + 0.052), 0.003);
          for (const [a, b] of [
            [V(x + 0.015, 0.235, z + 0.062), V(x - 0.015, 0.2, z + 0.062)],
            [V(x - 0.015, 0.2, z + 0.062), V(x + 0.015, 0.2, z + 0.062)],
            [V(x + 0.015, 0.2, z + 0.062), V(x - 0.015, 0.165, z + 0.062)],
          ])
            bar(g, 'body2', a, b, 0.006);
          cyl(g, 'hv', 0.024, 0.07, T(x, 0.3, z), 0.024, 12);
        }
        if (ey == 1) {
          box(g, 'vert9', 0.34, 0.02, 0.2, T(x0 + 0.1, yb + 0.05, -0.2), 0.004);
          for (let i = 0; i < 8; i++) {
            box(g, 'dark', 0.03, 0.014, 0.05, T(x0 - 0.04 + i * 0.04, yb + 0.066, -0.24), 0.002);
            box(g, i < 5 ? 'lampv' : 'lamp', 0.012, 0.012, 0.012, T(x0 - 0.04 + i * 0.04, yb + 0.066, -0.15), 0.002);
          }
          for (let i = 0; i < 5; i++)
            pipe(
              g,
              i % 2 ? 'cable' : 'red',
              [V(x0 + i * 0.05, yb + 0.05, -0.11), V(x0 + i * 0.05, yb + 0.09, 0), V(x0 + i * 0.05, yb - 0.0, 0.14)],
              0.006,
            );
        }
        const zp = s.es ? 0.47 : 0.33,
          lx = s.es ? 1.16 : 0.66,
          xm9 = s.es ? -1.45 : -1.25,
          hy9 = s.es ? 0.21 : 0.26;
        if (ey == 2)
          for (const o of [-1, 1])
            for (let i = 0; i < 7; i++) {
              const x = xm9 - lx * 0.43 + i * lx * 0.143,
                h9 = s.es ? 0.11 : 0.2;
              box(g, 'red', 0.03, h9, 0.014, T(x, hy9, o * (zp + 0.006)), 0.004);
              if (i < 6)
                box(g, 'red', lx * 0.143 + 0.03, 0.03, 0.014, T(x + lx * 0.0715, hy9 + (i % 2 ? -1 : 1) * (h9 / 2 - 0.015), o * (zp + 0.006)), 0.004);
            }
        if (ey == 3) {
          box(g, 'alu', lx + 0.12, 0.05, zp * 2 + 0.14, T(xm9, 0.085, 0), 0.01);
          for (const o of [-1, 1])
            pipe(
              g,
              'bleu',
              [V(xm9 - lx * 0.5, 0.09, o * (zp + 0.085)), V(xm9, 0.09, o * (zp + 0.09)), V(xm9 + lx * 0.5, 0.09, o * (zp + 0.085))],
              0.018,
            );
          for (let i = 0; i < 6; i++)
            bar(g, 'bleu', V(xm9 - lx * 0.45 + i * lx * 0.18, 0.114, -zp - 0.07), V(xm9 - lx * 0.45 + i * lx * 0.18, 0.114, zp + 0.07), 0.008);
          const xp = xm9 + lx * 0.5 + 0.1;
          cyl(g, 'dark', 0.06, 0.14, T(xp, 0.11, zp + 0.03, 0, 0, H), 0.06, 20);
          cyl(g, 'gold', 0.03, 0.02, T(xp + 0.08, 0.11, zp + 0.03, 0, 0, H), 0.03, 14);
          pipe(g, 'bleu', [V(xm9 + lx * 0.5, 0.09, zp + 0.085), V(xp - 0.04, 0.13, zp + 0.1), V(xp, 0.15, zp + 0.05)], 0.016);
        }
      }
      if (s.en == 2) {
        pile9(g, s, -1.2, 0.4, -0.1);
        HB9 = [1, 2, 0, 3][s.p3 | 0];
        for (let i = 0; i < 2; i++) bouteille(g, T(-1.72, 0.24 + i * 0.34, 0.05, H), 0.12 + s.be * 0.005, 0.7 + s.be * 0.06);
        HB9 = 1;
        pipe(g, 'steel', [V(-1.72, 0.24, 0.42), V(-1.6, 0.5, 0.5), V(-1.35, 0.55, 0.2)], 0.014);
      } else if (s.es) {
        box(g, 'raw', 1.3, 0.07, 1.06, T(-1.45, 0.1, 0), 0.02);
        for (const o of [-1, 1]) box(g, 'hv', 1.3, 0.02, 0.02, T(-1.45, 0.15, o * 0.52), 0.004);
        modules(g, s, s.be * 2, -1.45, 0.14, 0, 1.16, 0.14, 0.92);
      } else {
        box(g, 'dark', 0.72, 0.05, 0.7, T(-1.25, 0.1, 0), 0.01);
        const n = s.be,
          k = Math.ceil(n / 2);
        modules(g, s, k * 2, -1.25, 0.13, 0, 0.66, 0.26, 0.64);
        if (n > 2) modules(g, s, Math.max(2, n), -1.25, 0.42, 0, 0.6, 0.22, 0.58);
        box(g, 'hv', 0.74, 0.02, 0.03, T(-1.25, 0.4, 0.36), 0.004);
      }
      if (s.ro) {
        const ys = s.en == 2 ? 0.45 : s.es ? 0.24 : 0.3,
          zb = -rw / 2 - 0.08;
        for (const o of [-1, 1]) {
          pipe(
            cab,
            'hv',
            [
              V(bd + dx - 0.03, ys, -0.16 + o * 0.045),
              V(xr - 0.15, ys + 0.02, -0.18 + o * 0.045),
              V(xr - 0.08, 0.52, zb + o * 0.035),
              V(xr + 0.12, 0.82, zb + o * 0.035),
              V(X - 0.22 + o * 0.05, yo, -0.36),
              V(X - 0.14 + o * 0.05, yo, -0.19),
            ],
            [0.024, 0.016, 0.011][s.eu | 0],
          );
          cyl(cab, 'gold', 0.03, 0.03, T(X - 0.14 + o * 0.05, yo, -0.205, H));
        }
      } else
        for (const o of [-1, 1])
          pipe(
            cab,
            'hv',
            [V(-0.95, s.es ? 0.24 : 0.4, o * 0.08), V(-0.75, 0.62, o * 0.1), V(-0.6, yo - 0.05, o * 0.07), V(X - 0.25, yo, o * 0.05)],
            [0.026, 0.017, 0.012][s.eu | 0],
          );
    }
    plusE9(E, s, X, Y, R, L, zf, yo, fx);
    OWN = 0;
    return E;
  }
  /* la chaudière sur le véhicule : sur une plate-forme à l'arrière, cheminée en l'air */
  function chaudiere9(B, g, t0, s, auto, C9) {
    B.updateMatrixWorld(true);
    const inv = B.matrixWorld.clone().invert(),
      b = new THREE.Box3();
    for (const w of B.wheels || []) b.expandByObject(w);
    b.applyMatrix4(inv);
    const V0 = Sim.TYPES[t0];
    if (!auto) {
      const tr = t0 == 'trip',
        k = 0.74,
        sc = t0 == 'scoot',
        x = sc ? new THREE.Box3().setFromObject(B).applyMatrix4(inv).min.x - 0.06 : b.min.x + 0.22,
        y = sc ? 0.72 : b.max.y > 1.4 ? 1.36 : (B.R || 0.55) * 2 + 0.1;
      box(g, 'dark', 0.5, 0.03, 0.42, T(x, y, 0), 0.008);
      for (const z of [-1, 1]) {
        bar(g, 'dark', V(x + 0.05, y, z * 0.18), V(b.min.x + (B.R || 0.55), B.R || 0.55, z * 0.17), 0.018);
        bar(g, 'dark', V(x + 0.22, y, z * 0.18), V(x + 0.56, y - 0.05, z * 0.1), 0.016);
      }
      B.out = reserve9(g, s, x + (s.uf == 2 ? -0.04 : -0.08), y + 0.01, 0, k);
      return;
    }
    const q = new THREE.Box3().setFromObject(B).applyMatrix4(inv),
      vs = Math.min(1.7, V0.vs || 1),
      hw = (b.max.z - b.min.z) / 2,
      be = s.be || 3,
      RY = rayon(B),
      haut = (x, z = 0) => {
        const t = RY(V(x, q.max.y + 1, z), V(0, -1, 0), q.max.y + 1.5);
        return t ? q.max.y + 1 - t : null;
      },
      avant = (y, z = 0) => {
        const t = RY(V(q.max.x + 1, y, z), V(-1, 0, 0), 3);
        return t ? q.max.x + 1 - t : q.max.x;
      },
      arr = (y, z = 0) => {
        const t = RY(V(q.min.x - 1, y, z), V(1, 0, 0), 3);
        return t ? q.min.x - 1 + t : q.min.x;
      };
    /* le condenseur prend la place du radiateur, devant */ const cond = (x, y, k) => {
      if (s.vy == 2) {
        const X = avant(y) + 0.03;
        box(g, 'raw', 0.05, 0.3 * k, 0.62 * k, T(X, y, 0), 0.01);
        for (let i = 0; i < 9; i++) box(g, 'dark', 0.056, 0.01, 0.56 * k, T(X, y + (i - 4) * 0.031 * k, 0), 0.002);
        for (const o of [-1, 1]) cyl(g, 'gold', 0.026 * k, 0.64 * k, T(X, y + o * 0.16 * k, 0, H), 0.026 * k, 16);
      } else if (s.vy == 1) condens9(g, s, x, y, 0, k * 0.7);
    };
    const socle = (x, y, w, l, z = 0) => box(g, 'dark', l, 0.035, w, T(x, y, z), 0.008);
    if (['auto', 'sup', 'util', 'cam'].includes(t0)) {
      /* la chaudière est sous le capot et le traverse : une collerette de laiton, puis le dôme et la cheminée */ const mid = t0 == 'sup',
        X = { auto: 0.98, util: 1.12, sup: -1.02 * vs, cam: 1.72 }[t0] * (t0 == 'util' ? vs * 0.86 : 1),
        y1 = haut(X) ?? 0.8,
        R0 = Math.min(0.24 * vs, hw * 0.36),
        k = (R0 / (0.19 + be * 0.013)) * (0.82 + be * 0.03),
        sommet = (0.23 + 0.5 + be * 0.035) * [1, 0.96, 0.8][s.vz | 0] * k,
        y0 = y1 + 0.15 * vs - sommet,
        Rr = (0.19 + be * 0.013) * [1, 0.92, 0.84][s.vz | 0] * k;
      B.out = chaud9(g, s, X, y0, 0, k, t0 == 'cam' ? 1.0 : 0.24);
      tor(g, 'gold', Rr * 1.09, 0.016 * vs, T(X, y1 + 0.004, 0, H, 0, 0));
      tor(g, 'dark', Rr * 1.17, 0.012 * vs, T(X, y1 - 0.004, 0, H));
      const xb = t0 == 'cam' ? 0.1 : mid ? X + 0.02 : arr(0.62 * vs) - 0.16 * vs,
        yb = t0 == 'cam' ? 1.02 : 0.36 * vs;
      if (!mid && t0 != 'cam') {
        socle(xb, yb - 0.02, 0.5 * vs, 0.34 * vs);
        for (const z of [-1, 1]) bar(g, 'dark', V(xb + 0.1 * vs, yb - 0.02, z * 0.18 * vs), V(xb + 0.42 * vs, yb - 0.04, z * 0.18 * vs), 0.018 * vs);
        foyer9(g, s, xb, yb, 0, 0.85 * vs);
      }
      if (t0 == 'cam') foyer9(g, s, 0.16, 1.0, 0.5, 1.1);
      if (mid) for (const z of [-1, 1]) foyer9(g, { ...s, uf: 2 }, X + 0.38 * vs, y1 - 0.12 * vs, z * 0.28 * vs, 0.42 * vs);
      cond(X - 0.34 * vs, t0 == 'cam' ? 0.98 : t0 == 'sup' ? 0.42 : 0.47 * vs, vs);
      return;
    }
    if (t0 == 'trac') {
      /* locomobile : le corps de chaudière couché sur l'avant, boîte à fumée et porte devant, haute cheminée */ const X0 = -0.02,
        X1 = q.max.x - 0.06,
        L = X1 - X0,
        R = 0.27 + be * 0.008,
        y = 1.06;
      cyl(g, 'dark', R, L, T((X0 + X1) / 2, y, 0, 0, 0, H), R, 40);
      const nb = 3 + Math.round((s.vj ?? 5) * 0.4);
      for (let i = 0; i < nb; i++) tor(g, 'gold', R + 0.004, 0.011, T(X0 + 0.08 + ((L - 0.3) * i) / (nb - 1), y, 0, 0, H));
      cyl(g, 'dark', R * 1.05, 0.2, T(X1 - 0.02, y, 0, 0, 0, H), R * 1.05, 40);
      put(g, 'raw', new THREE.SphereGeometry(R * 0.84, 30, 8, 0, PI * 2, 0, 0.75), T(X1 - 0.52 * R, y, 0, 0, 0, -H));
      tor(g, 'gold', R * 0.86, 0.012, T(X1 + 0.085, y, 0, 0, H));
      for (let i = 0; i < 6; i++)
        cyl(g, 'steel', 0.018, 0.03, T(X1 + 0.09, y + Math.cos((i * PI) / 3) * R * 0.94, Math.sin((i * PI) / 3) * R * 0.94, 0, 0, H), 0.018, 6);
      bar(g, 'chrome', V(X1 + 0.13, y - 0.06, 0), V(X1 + 0.13, y + 0.06, 0), 0.012);
      const xc = X1 - 0.06,
        h = 0.82;
      cyl(g, 'dark', 0.075, h, T(xc, y + R + h / 2 - 0.02, 0), 0.09, 26);
      tor(g, 'gold', 0.098, 0.022, T(xc, y + R + h - 0.03, 0, H));
      cyl(g, 'dark', 0.12, 0.06, T(xc, y + R + 0.01, 0), 0.1, 26);
      const xd = X0 + L * 0.48;
      cyl(g, 'body2', 0.09, 0.16, T(xd, y + R + 0.05, 0), 0.09, 26);
      ball(g, 'gold', xd, y + R + 0.13, 0, 0.09, 0.07, 0.09);
      cyl(g, 'gold', 0.024, 0.1, T(xd - 0.2, y + R + 0.04, 0));
      {
        const a = 2.3 - (s.vj ?? 5) * 0.42;
        cyl(g, 'white', 0.06, 0.02, T(X0 - 0.02, y + 0.12, R * 0.5, 0, 0, H), 0.06, 24);
        tor(g, 'gold', 0.06, 0.01, T(X0 - 0.032, y + 0.12, R * 0.5, 0, H));
        bar(g, 'red', V(X0 - 0.036, y + 0.12, R * 0.5), V(X0 - 0.036, y + 0.12 + Math.sin(a) * 0.045, R * 0.5 + Math.cos(a) * 0.045), 0.005);
      }
      box(g, 'blk', 0.2, 0.5, R * 1.9, T(X0 - 0.02, y - 0.2, 0), 0.02);
      box(g, 'lamp', 0.012, 0.1, 0.16, T(X0 - 0.126, y - 0.22, 0), 0.004);
      if (s.vz)
        for (const z of [-1, 1])
          for (let i = 0; i < 4; i++)
            bar(g, 'copper', V(X0 + 0.1, y - 0.1 + i * 0.06, z * (R + 0.012)), V(X1 - 0.2, y - 0.1 + i * 0.06, z * (R + 0.012)), 0.013);
      if (s.vy) condens9(g, s, X0 + 0.16, y + 0.02, -R - 0.16, 0.8);
      foyer9(g, s, -1.12, 0.92, 0, 0.95);
      socle(-1.12, 0.9, 0.46, 0.36);
      B.out = V(xc, y + R + h + 0.02, 0);
      return;
    }
    if (['bus', 'camp', 'semi'].includes(t0)) {
      /* à moitié encastrée : contre l'arrière du bus, ou entre la cabine et la remorque */ const se = t0 == 'semi',
        k = se ? 0.95 : 1.35,
        y = se ? 0.92 : 0.62,
        x = se ? 1.86 : arr(1.3) - 0.02,
        z = se ? -0.52 : 0;
      if (!se) {
        socle(x - 0.06, y, 0.8, 0.62);
        for (const o of [-1, 1]) bar(g, 'dark', V(x - 0.3, y, o * 0.3), V(x + 0.2, y - 0.22, o * 0.3), 0.025);
      } else socle(x, y, 0.5, 0.42, z);
      const st = se ? 1.3 : Math.max(0.5, (q.max.y - y) / k - 0.75);
      B.out = chaud9(g, s, x, y, z, k, st);
      foyer9(g, s, x - (se ? 0 : 0.1), y + 0.02, se ? 0.1 : 0.52, k * 0.8);
      if (s.vy) condens9(g, s, x + (se ? 0 : -0.05), y + 0.6, se ? 0.5 : -0.52, k * 0.9);
      return;
    }
    /* les petits engins : un porte-chaudière à l'arrière */ const k = 0.72 * vs;
    let x = q.min.x - 0.12 * vs,
      y = Math.max(0.3, (B.R || 0.3) * 1.15) * 1;
    box(g, 'dark', 0.74 * vs, 0.05, Math.min(hw * 1.5, 0.95 * vs), T(x, y, 0), 0.012);
    for (const z of [-1, 1]) bar(g, 'dark', V(x + 0.3 * vs, y - 0.02, z * hw * 0.5), V(x + 0.75 * vs, y + 0.02, z * hw * 0.5), 0.03 * vs);
    B.out = reserve9(g, s, x - 0.06 * vs, y + 0.03, 0, k);
  }
  /* hybride : le coffre de batterie, orange aux coutures, et la prise quand il se recharge */
  function batterie9(B, g, t0, s, auto) {
    const hm = s.hm | 0,
      V0 = Sim.TYPES[t0],
      big = hm == 3 ? 1.5 : 1;
    if (auto) {
      if (hm == 3) {
        const pa = !!V0.def.p,
          k = V0.vs || 1,
          A = B.anc || {},
          hw = pa ? (s.lg / 2) * k : A.pneus[2],
          x = pa ? -1.42 * k : A.freins[0] - 0.1,
          y = pa ? 0.66 * k : A.chas[1] + 0.42,
          t9 = rayon(B)(V(x, y, hw * 1.6), V(0, 0, -1), hw * 1.4);
        if (t9) {
          const q = hw * 1.6 - t9 + 0.004;
          cyl(g, 'dark', 0.055, 0.08, T(x, y, q - 0.032, H), 0.055, 24);
          tor(g, 'hv', 0.055, 0.008, T(x, y, q + 0.006));
          for (let i = 0; i < 5; i++)
            cyl(g, 'gold', 0.008, 0.02, T(x + Math.cos(i * 1.257) * 0.028, y + Math.sin(i * 1.257) * 0.028, q + 0.008, H), 0.008, 8);
        }
      }
      return;
    }
    const sc = t0 == 'scoot',
      L = (0.26 + s.hy * 0.014) * big,
      x = sc ? 0.02 : t0 == 'trip' ? -0.25 : -1.12,
      y = sc ? 0.28 : t0 == 'trip' ? 0.86 : 0.92,
      z = sc || t0 == 'trip' ? 0 : -0.27;
    box(g, 'dark', L + 0.03, 0.03, 0.19, T(x, y, z), 0.006);
    modules(g, { eb: 1 }, hm == 3 ? 4 : 2, x, y + 0.015, z, L, 0.19, 0.16);
    box(g, 'hv', L + 0.035, 0.022, 0.195, T(x, y + 0.13, z), 0.004);
    box(g, 'dark', L + 0.03, 0.025, 0.19, T(x, y + 0.222, z), 0.008);
    if (z) for (const o of [-1, 1]) bar(g, 'dark', V(x + o * L * 0.35, y + 0.1, z), V(x + o * L * 0.25 + 0.1, y + 0.16, -0.05), 0.013);
    if (B.eng) {
      const e = B.eng;
      e.updateMatrix();
      const p = V(-0.12, 0.62, 0.5).applyMatrix4(e.matrix);
      pipe(g, 'hv', [V(x + L * 0.45, y + 0.1, z), V((x + p.x) / 2, y + 0.12, z * 0.8), V((x + p.x * 2) / 3, (y + p.y) / 2, -0.05), p], 0.012);
    }
    if (hm == 3) {
      cyl(g, 'dark', 0.045, 0.06, T(x, y + 0.11, z - 0.09, H), 0.045, 20);
      tor(g, 'hv', 0.045, 0.008, T(x, y + 0.11, z - 0.122));
      for (let i = 0; i < 3; i++)
        cyl(g, 'gold', 0.007, 0.02, T(x + Math.cos(i * 2.094) * 0.02, y + 0.11 + Math.sin(i * 2.094) * 0.02, z - 0.124, H), 0.007, 8);
    }
  }
  /* ce que l'énergie change au véhicule lui-même */
  /* calandre : fermée et soulignée d'un trait de lumière en électrique, grande grille bleue en hydrogène */
  const ECH = (s) => !s.en || s.en == 3;
  const cal = (U, C, x, y, h, w) => {
    if (FR9?.n2) {
      car9().calandre(U, C, x, y, h, w, FR9.n2 | 0);
      return true;
    }
    const STY = PS('pt');
    if (STY && !EN9) {
      if (STY == 1) {
        box(U, 'dark', 0.045, h * 0.62, w * 1.12, T(x, y - h * 0.06, 0), 0.006);
        for (let i = 0; i < 3; i++) box(U, 'steel', 0.05, 0.012, w * 1.08, T(x + 0.003, y - h * 0.22 + i * h * 0.16, 0), 0.002);
        for (const z of [-1, 1])
          pan(
            U,
            C,
            [
              [-0.02, -0.5 * h],
              [0.05, -0.2 * h],
              [0.05, 0.3 * h],
              [-0.02, 0.5 * h],
            ],
            0.03,
            T(x, y, z * w * 0.57),
          );
        return 1;
      }
      if (STY == 2) {
        if (w < 0.35) {
          h *= 0.62;
          y += h * 0.12;
        }
        box(U, 'chrome', 0.09, h * 1.3, w * 0.66, T(x + 0.01, y + h * 0.1, 0), 0.045);
        box(U, 'dark', 0.1, h * 1.14, w * 0.56, T(x + 0.012, y + h * 0.1, 0), 0.04);
        for (let i = 0; i < 9; i++) box(U, 'chrome', 0.11, h * 1.12, 0.01, T(x + 0.014, y + h * 0.1, (i - 4) * w * 0.064), 0.003);
        ball(U, 'chrome', x + 0.02, y + h * 0.82, 0, 0.06, 0.035, 0.03);
        return 1;
      }
      if (STY == 3) {
        for (let i = 0; i < 4; i++) {
          const f = 1 - i * 0.16,
            yy = y + h * (0.36 - i * 0.24);
          pipe(
            U,
            'chrome',
            [
              V(x - 0.05, yy, -w * 0.55 * f),
              V(x + 0.03, yy, -w * 0.3 * f),
              V(x + 0.045, yy, 0),
              V(x + 0.03, yy, w * 0.3 * f),
              V(x - 0.05, yy, w * 0.55 * f),
            ],
            0.016,
          );
        }
        box(U, 'dark', 0.03, h * 0.8, w * 0.7, T(x - 0.012, y, 0), 0.012);
        return 1;
      }
      box(U, 'steel', 0.04, h * 1.12, w * 1.1, T(x, y, 0), 0.006);
      const n = Math.max(5, Math.round(w / 0.1));
      for (let i = 0; i < n; i++) box(U, 'dark', 0.046, h * 0.82, (w * 0.55) / n, T(x + 0.002, y, ((i + 0.5 - n / 2) * w) / n), 0.004);
      for (const z of [-1, 1]) for (const o of [-1, 1]) cyl(U, 'dark', 0.014, 0.02, T(x + 0.024, y + o * h * 0.5, z * w * 0.51, 0, 0, H), 0.014, 6);
      return 1;
    }
    if (EN9 == 1) {
      box(U, C, 0.04, h * 1.1, w * 1.05, T(x, y, 0), 0.018);
      box(U, 'led', 0.02, 0.022, w * 0.92, T(x + 0.022, y + h * 0.34, 0), 0.004);
      return 1;
    }
    if (EN9 == 2) {
      box(U, 'dark', 0.03, h * 1.12, w * 1.12, T(x, y, 0), 0.012);
      const n = Math.round(w / 0.075);
      for (let i = 0; i < n; i++) box(U, 'bleu', 0.04, h * 1.02, 0.022, T(x + 0.006, y, ((i + 0.5 - n / 2) * w * 1.05) / n), 0.006);
      return 1;
    }
    return 0;
  };
  /* masque de phare des deux-roues électriques */
  const masque = (B, x, y, k = 1, a = 0.12) => {
    box(B, 'glassd', 0.1 * k, 0.3 * k, 0.25 * k, T(x, y, 0, 0, 0, a), 0.035 * k);
    box(B, 'led', 0.02, 0.2 * k, 0.035 * k, T(x + 0.052 * k, y, 0, 0, 0, a), 0.006);
    for (const z of [-1, 1]) box(B, 'led', 0.02, 0.02 * k, 0.075 * k, T(x + 0.05 * k, y + 0.085 * k, z * 0.055 * k, z * 0.35, 0, a), 0.004);
  };
  const halo = (B, x, y, z, q) => tor(B, 'bleu', q, q * 0.14, T(x, y, z, 0, H, 0));
  function energie(B, t0, s, C9) {
    HB9 = s.en == 2 ? [1, 2, 0, 3][s.p3 | 0] : !s.en && s.ca == 4 ? (s.hb ?? 1) : 1;
    try {
      return energie0(B, t0, s, C9);
    } finally {
      HB9 = 1;
    }
  }
  function energie0(B, t0, s, C9) {
    const el = s.en | 0,
      gaz = el == 2 || el == 5 || s.ca == 4,
      gpl = !el && s.ca == 3,
      hy = !el && s.hy > 0;
    if (!el && !gaz && !gpl && !hy) return;
    OWN = 1;
    const g = (B.nrg = grp(B)),
      auto = Sim.car(t0),
      V0 = Sim.TYPES[t0];
    if (el == 4) chaudiere9(B, g, t0, s, auto, C9);
    if (hy) batterie9(B, g, t0, s, auto);
    if (!gaz && !gpl && el != 1) {
      OWN = 0;
      return bake(g);
    }
    if (auto) {
      const pa = !!V0.def.p,
        k = V0.vs || 1,
        A = B.anc || {},
        xf = pa ? 1.12 * k : A.pneus[0] - B.R * 0.75,
        xr = pa ? -1.08 * k : A.freins[0],
        y0 = pa ? 0.2 * k : A.chas[1],
        hw = pa ? (s.lg / 2) * k : A.pneus[2],
        cx = (xf + xr) / 2,
        wb = xf - xr - B.R * 2.3,
        w = pa ? hw * 1.72 : hw * 1.05;
      if (el == 1 && s.es) {
        const h = (0.07 + s.be * 0.008) * k,
          y = y0 - h * 0.55;
        box(g, 'raw', wb, h, w, T(cx, y, 0), 0.015);
        for (const z of [-1, 1]) {
          box(g, 'hv', wb * 0.96, h * 0.22, 0.012, T(cx, y, z * (w / 2 + 0.004)), 0.002);
          for (let i = 0; i < 9; i++) cyl(g, 'dark', 0.012, 0.012, T(cx - wb * 0.44 + i * wb * 0.11, y - h * 0.3, z * (w / 2 + 0.004), H), 0.012, 6);
        }
        for (let i = 0; i < s.be; i++) box(g, 'dark', 0.012, h * 0.3, w * 0.94, T(cx - wb / 2 + ((i + 0.5) * wb) / s.be, y - h * 0.42, 0), 0.002);
      }
      if (el == 1 && !s.es) {
        const lx = (0.34 + s.be * 0.05) * k,
          cm = t0 == 'cam' || t0 == 'semi' || t0 == 'camp',
          mx = t0 == 'camp' ? xr + 1.3 : t0 == 'semi' ? 2.2 : cm ? xr + 1.15 : xr - 0.05,
          my = y0 + (cm ? -0.26 : 0.2 * k);
        box(g, 'dark', lx + 0.04, 0.04, w * 0.74, T(mx, my, 0), 0.01);
        modules(g, s, Math.max(4, s.be * 2), mx, my + 0.02 * k, 0, lx, 0.2 * k, w * 0.7);
        if (!pa && !cm) {
          const h9 = my + 0.235 * k;
          box(g, C9, lx + 0.07, 0.03, w * 0.78, T(mx, h9, 0), 0.012);
          box(g, 'hv', lx + 0.074, 0.012, w * 0.784, T(mx, h9 - 0.018, 0), 0.004);
          for (const z of [-1, 1])
            for (const o of [-1, 1])
              bar(g, 'dark', V(mx + o * (lx / 2 + 0.02), my, z * w * 0.37), V(mx + o * (lx / 2 + 0.02), h9, z * w * 0.37), 0.012);
        }
      }
      const toit = { bus: 1, util: 1, camp: 1 }[t0];
      if (gpl || (gaz && t0 != 'semi')) {
        const R = (gpl ? 0.13 : 0.115) * k,
          Lb = w * 0.82;
        if (gaz && toit)
          for (const z of [-0.24, 0.24]) {
            const bx = B.crx[0] + 0.3,
              by = B.hau + R * 1.1,
              L9 = wb * 0.9;
            bouteille(g, T(bx, by, z * k, 0, 0, H), R * 1.15, L9);
            if (z > 0) {
              const zz = 0.24 * k + R * 1.45;
              for (const q of [-1, 1]) {
                box(g, t0 == 'bus' || t0 == 'camp' ? 'white' : C9, L9 * 1.06, R * 1.7, 0.03, T(bx, by, q * zz, q * -0.2), 0.01);
                box(g, 'bleu', L9 * 0.9, 0.03, 0.034, T(bx, by + R * 0.3, q * (zz + 0.004), q * -0.2), 0.004);
              }
              coque(
                g,
                t0 == 'bus' || t0 == 'camp' ? 'white' : C9,
                [
                  [bx + L9 * 0.5, by - R, by + R * 1.35, zz, 0.08, 0.03],
                  [bx + L9 * 0.5 + 0.2 * k, by - R, by + R * 0.9, zz * 0.94, 0.1, 0.03],
                  [bx + L9 * 0.5 + 0.42 * k, by - R, by - R * 0.5, zz * 0.8, 0.05, 0.02],
                ],
                5,
              );
              for (let i = 0; i < 4; i++)
                box(g, t0 == 'bus' || t0 == 'camp' ? 'white' : C9, 0.05, 0.025, zz * 2, T(bx - L9 * 0.36 + i * L9 * 0.24, by + R * 1.3, 0), 0.008);
            }
          }
        else if (gpl) {
          put(g, 'body', new THREE.CylinderGeometry(R, R, Lb - R, 26), T(xr - B.R - R * 1.2, y0 + 0.12 * k, 0, H));
          for (const o of [-1, 1]) put(g, 'body', new THREE.SphereGeometry(R, 24, 12), T(xr - B.R - R * 1.2, y0 + 0.12 * k, (o * (Lb - R)) / 2));
          cyl(g, 'gold', 0.035, 0.05, T(xr - B.R - R * 1.2, y0 + 0.12 * k + R, 0.1));
        } else for (let i = 0; i < 2; i++) bouteille(g, T(xr - B.R - R * 1.3 + i * (B.R * 2 + R * 2.6), y0 + 0.1 * k, 0, H), R, Lb);
      }
      /* la prise, sur le flanc */
      {
        const x = pa ? -1.42 * k : xr - 0.1,
          y = pa ? 0.66 * k : y0 + 0.42,
          t9 = rayon(B)(V(x, y, hw * 1.6), V(0, 0, -1), hw * 1.4),
          q = t9 ? hw * 1.6 - t9 + 0.004 : hw + (pa ? 0.006 : 0.03);
        cyl(g, 'dark', 0.055, 0.08, T(x, y, q - 0.032, H), 0.055, 24);
        tor(g, gpl ? 'body' : gaz ? 'bleu' : 'hv', 0.055, 0.008, T(x, y, q + 0.006));
        for (let i = 0; i < 5; i++)
          cyl(g, 'gold', 0.008, 0.02, T(x + Math.cos(i * 1.257) * 0.028, y + Math.sin(i * 1.257) * 0.028, q + 0.008, H), 0.008, 8);
      }
    } else {
      const ty = V0.b || t0,
        sc = t0 == 'scoot',
        tr = t0 == 'trip';
      if (el == 1) {
        const n = Math.max(2, s.be),
          lx = sc ? 0.5 + s.be * 0.05 : (ty == 'velo' ? 0.34 : 0.4) + s.be * 0.03,
          h = sc ? 0.1 : ty == 'velo' ? 0.24 : 0.28,
          lz = sc ? 0.4 : ty == 'velo' ? 0.17 : 0.25,
          x = sc ? 0.02 : tr ? -0.25 : ty == 'velo' ? 0.22 : 0.02,
          y = sc ? 0.28 : tr ? 0.8 : ty == 'velo' ? 1.02 : ty == 'moto' ? 0.98 : 0.94;
        box(g, 'dark', lx + 0.03, 0.03, lz + 0.03, T(x, y - 0.015, 0), 0.006);
        modules(g, s, n, x, y, 0, lx, h, lz);
        box(g, 'hv', lx + 0.035, 0.025, lz + 0.035, T(x, y + h * 0.5, 0), 0.006);
        if (!sc && B.eng) {
          const R = (s.em == 3 ? 0.4 : 0.27) + s.pe * 0.011,
            yo = Math.max(0.4, R + 0.1) + R + 0.1,
            e = B.eng;
          e.updateMatrix();
          const hy = V(0, yo + 0.16, 0).applyMatrix4(e.matrix).y;
          if (hy > y - 0.03) {
            const k = (y - 0.03 - e.position.y) / (hy - e.position.y);
            e.scale.multiplyScalar(k);
            e.updateMatrix();
          }
          for (const o of [0, 0.07]) {
            const p = V(-0.24 + o, yo, 0.2).applyMatrix4(e.matrix),
              z = Math.max(p.z, lz / 2) + 0.05,
              x0 = x - lx * 0.3 + o * 0.5;
            pipe(
              g,
              'hv',
              [
                V(x0, y + h * 0.25, lz * 0.45),
                V(x0, y + h * 0.1, z),
                V((x0 + p.x) / 2, (y + p.y) / 2, z),
                V(p.x, p.y, z - 0.01),
                V(p.x, p.y, p.z - 0.01),
              ],
              0.013,
            );
          }
        }
      }
      if (gpl) {
        const R = 0.115,
          y = tr ? 0.75 : ty == 'velo' ? 1.0 : 0.98,
          zc = 0.3;
        for (const z of gaz ? [-1, 1] : [1]) {
          const P = T(-1.22, y, z * zc, 0, 0, H - 0.06);
          if (gpl) {
            put(g, 'body', new THREE.CylinderGeometry(R * 1.15, R * 1.15, 0.42, 24), P);
            for (const o of [-1, 1]) put(g, 'body', new THREE.SphereGeometry(R * 1.15, 22, 12), P.clone().multiply(T(0, o * 0.21, 0)));
          } else bouteille(g, P, R, 0.62);
          for (const o of [-0.14, 0.14]) tor(g, 'steel', R * 1.18, 0.01, P.clone().multiply(T(0, o, 0, H)));
        }
      }
    }
    OWN = 0;
    bake(g);
  }
  /* presse d'essai : deux colonnes, une traverse qui monte, une éprouvette entre les mors, une bobine qui la chauffe */
  function presse() {
    const A = new THREE.Group(),
      b = grp(A);
    box(b, 'body', 0.98, 0.62, 0.6, T(0, 0.35, 0), 0.03);
    box(b, 'dark', 0.9, 0.06, 0.52, T(0, 0.03, 0), 0.01);
    box(b, 'steel', 1.02, 0.05, 0.64, T(0, 0.685, 0), 0.012);
    box(b, 'dark', 0.4, 0.3, 0.02, T(-0.22, 0.38, 0.3), 0.01);
    for (let i = 0; i < 5; i++) box(b, 'body', 0.34, 0.014, 0.02, T(-0.22, 0.28 + i * 0.05, 0.305), 0.004);
    for (let i = 0; i < 3; i++) cyl(b, ['red', 'gold', 'steel'][i], 0.028, 0.035, T(0.14 + i * 0.12, 0.46, 0.305, H));
    box(b, 'paper', 0.3, 0.1, 0.012, T(0.26, 0.3, 0.302), 0.004);
    for (const x of [-0.36, 0.36]) {
      cyl(b, 'raw', 0.034, 1.62, T(x, 1.5, 0), 0.034, 20);
      for (let i = 0; i < 22; i++) tor(b, 'steel', 0.036, 0.005, T(x, 0.78 + i * 0.066, 0, H));
      cyl(b, 'dark', 0.062, 0.07, T(x, 0.74, 0), 0.062, 20);
      cyl(b, 'steel', 0.05, 0.05, T(x, 2.44, 0), 0.05, 6);
    }
    box(b, 'body', 0.98, 0.2, 0.42, T(0, 2.3, 0), 0.03);
    box(b, 'body2', 0.9, 0.03, 0.43, T(0, 2.18, 0), 0.006);
    cyl(b, 'dark', 0.235, 0.07, T(0, 2.62, 0.06, H), 0.235, 40);
    cyl(b, 'white', 0.21, 0.012, T(0, 2.62, 0.1, H), 0.21, 40);
    box(b, 'body', 0.16, 0.14, 0.1, T(0, 2.42, 0.02), 0.02);
    for (let i = 0; i <= 10; i++) {
      const a = -PI * 0.75 + i * PI * 0.15;
      box(
        b,
        i > 8 ? 'red' : 'dark',
        0.008,
        i % 5 ? 0.025 : 0.042,
        0.005,
        T(-Math.sin(-a) * 0.175, 2.62 + Math.cos(a) * 0.175, 0.108, 0, 0, -a),
        0.001,
      );
    }
    const jaw = (g, y, k) => {
      box(g, 'steel', 0.2, 0.09, 0.2, T(0, y - k * 0.1, 0), 0.012);
      for (const x of [-0.075, 0.075]) {
        box(g, 'dark', 0.075, 0.15, 0.17, T(x, y, 0), 0.012);
        for (let i = 0; i < 3; i++) box(g, 'steel', 0.08, 0.006, 0.172, T(x, y - 0.04 + i * 0.04, 0), 0.001);
      }
      cyl(g, 'raw', 0.05, 0.1, T(0, y - k * 0.17, 0), 0.05, 18);
    };
    jaw(b, 0.92, 1);
    const cr = (A.cr = grp(A));
    box(cr, 'body2', 0.92, 0.13, 0.34, T(0, 1.78, 0), 0.02);
    for (const x of [-0.36, 0.36]) cyl(cr, 'dark', 0.07, 0.17, T(x, 1.78, 0), 0.07, 20);
    jaw(cr, 1.56, -1);
    const nd = (r, z) => {
      const g = grp(A, T(0, 2.62, z));
      box(g, r, 0.011, 0.17, 0.005, T(0, 0.07, 0), 0.002);
      bake(g);
      return g;
    };
    A.n2 = nd('red', 0.114);
    A.n1 = nd('dark', 0.12);
    cyl(b, 'dark', 0.02, 0.02, T(0, 2.62, 0.124, H), 0.02, 14);
    const co = (A.co = grp(A));
    for (let i = 0; i < 4; i++) tor(co, 'copper', 0.098, 0.013, T(0, 1.15 + i * 0.055, 0, H));
    for (const y of [1.15, 1.315]) {
      bar(co, 'copper', V(0.09, y, 0), V(0.62, y, 0), 0.013);
    }
    box(co, 'dark', 0.14, 0.34, 0.2, T(0.68, 1.23, 0), 0.02);
    bake(co);
    const M = (A.M = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.6, envMapIntensity: 0.7, emissive: 0x000000 })),
      NR = 22,
      NS = 20,
      mk = (u) => {
        const g = new THREE.BufferGeometry(),
          p = new Float32Array((NR + 2) * (NS + 1) * 3),
          I = [];
        for (let i = 0; i < NR + 1; i++)
          for (let j = 0; j < NS; j++) {
            const a = i * (NS + 1) + j,
              c = a + NS + 1;
            u ? I.push(a, a + 1, c, a + 1, c + 1, c) : I.push(a, c, a + 1, a + 1, c, c + 1);
          }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3));
        g.setIndex(I);
        const m = new THREE.Mesh(g, M);
        m.castShadow = true;
        m.frustumCulled = false;
        A.add(m);
        return m;
      };
    A.h = [mk(0), mk(1)];
    bake(b);
    bake(cr);
    /* st : allongement en mètres ; nk : étranglement ; br : cassé ; rag : cassure en dents ; plat : éprouvette plate ; mou : affaissement à chaud */
    A.pose = (st, nk, br, rag, plat, mou, F) => {
      A.cr.position.y = st + (br ? 0.07 : 0);
      const y0 = 0.86,
        y1 = 1.62 + st + (br ? 0.07 : 0),
        c = br ? (y0 + y1) / 2 : (y0 + y1) / 2,
        th = 1 / Math.sqrt(1 + st * 2.2);
      A.h.forEach((m, u) => {
        const p = m.geometry.attributes.position,
          a = u ? y1 : y0,
          e = u ? c + (br ? 0.04 : 0) : c - (br ? 0.04 : 0);
        for (let i = 0; i < NR + 2; i++) {
          const cap = i > NR,
            t = Math.min(1, i / NR),
            d = 1 - t,
            g = Math.min(1, Math.max(0, (t - 0.34) / 0.16)),
            s3 = g * g * (3 - 2 * g),
            rr = (0.062 + (0.034 * th - 0.062) * s3) * (1 - nk * 0.62 * Math.exp(-((d * (c - y0)) ** 2) / 0.0034));
          for (let j = 0; j <= NS; j++) {
            const f = (j / NS) * PI * 2,
              q = cap ? 0 : rr,
              z = rag && i >= NR && !cap ? (Math.sin(j * 2.4 + u * 1.7) * 0.5 + Math.sin(j * 5.1) * 0.5) * 0.03 * rag : 0,
              y = a + (e - a) * t + z * (u ? -1 : 1),
              k = u ? 0 : Math.max(0, t - 0.4) ** 2 * mou;
            p.setXYZ(i * (NS + 1) + j, Math.cos(f) * q * (plat ? 1.5 : 1) + k * 0.22, y - k * 0.05, Math.sin(f) * q * (plat ? 0.5 : 1));
          }
        }
        p.needsUpdate = true;
        m.geometry.computeVertexNormals();
      });
      const an = (v) => -(-PI * 0.75 + PI * 1.5 * Math.min(1, v));
      A.n1.rotation.z = an(F);
      A.mx = Math.max(A.mx || 0, F);
      A.n2.rotation.z = an(A.mx);
    };
    A.pose(0, 0, 0, 0, 0, 0, 0);
    return A;
  }
  /* valise de diagnostic : couvercle ouvert avec son écran, clavier, câble et pinces */
  /* to : la prise sur le moteur, dans le repère de la valise ; y0 : hauteur du chariot */
  function valise(to, y0 = 0.74) {
    const A = new THREE.Group(),
      b = grp(A),
      c = document.createElement('canvas');
    c.width = 160;
    c.height = 100;
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    box(b, 'body2', 0.46, 0.1, 0.32, T(0, 0.05, 0), 0.018);
    box(b, 'dark', 0.42, 0.012, 0.28, T(0, 0.102, 0), 0.006);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) box(b, 'white', 0.028, 0.012, 0.024, T(-0.02 + i * 0.042, 0.11, -0.05 + j * 0.045), 0.004);
    for (let i = 0; i < 2; i++) {
      cyl(b, i ? 'red' : 'gold', 0.026, 0.03, T(-0.14, 0.115, -0.05 + i * 0.1));
    }
    for (const x of [-0.16, 0.16]) box(b, 'steel', 0.04, 0.03, 0.012, T(x, 0.08, 0.164), 0.003);
    pipe(b, 'dark', [V(-0.07, 0.04, 0.17), V(-0.06, 0.05, 0.205), V(0.06, 0.05, 0.205), V(0.07, 0.04, 0.17)], 0.009);
    const lid = T(0, 0.1, -0.15, -0.32);
    box(b, 'body2', 0.46, 0.32, 0.05, lid.clone().multiply(T(0, 0.16, -0.01)), 0.016);
    box(b, 'dark', 0.41, 0.27, 0.012, lid.clone().multiply(T(0, 0.16, 0.018)), 0.004);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.2375), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
    m.applyMatrix4(lid.clone().multiply(T(0, 0.16, 0.026)));
    A.add(m);
    /* chariot : plateau, tiroir, quatre pieds et roulettes */
    box(b, 'body', 0.66, 0.035, 0.46, T(0, -0.02, 0), 0.012);
    box(b, 'dark', 0.6, 0.02, 0.4, T(0, -0.045, 0), 0.004);
    box(b, 'body', 0.56, 0.12, 0.38, T(0, -0.115, 0), 0.012);
    box(b, 'steel', 0.2, 0.018, 0.014, T(0, -0.11, 0.197), 0.004);
    box(b, 'body', 0.58, 0.025, 0.4, T(0, -y0 + 0.15, 0), 0.008);
    for (const x of [-0.27, 0.27])
      for (const z of [-0.17, 0.17]) {
        box(b, 'steel', 0.025, y0 - 0.1, 0.025, T(x, -(y0 - 0.1) / 2 - 0.03, z), 0.004);
        cyl(b, 'rubber', 0.045, 0.025, T(x, -y0 + 0.045, z, H), 0.045, 16);
      }
    for (let i = 0; i < 3; i++) box(b, ['red', 'steel', 'gold'][i], 0.1, 0.07, 0.14, T(-0.17 + i * 0.15, -y0 + 0.2, 0), 0.01);
    /* câble : il sort de la valise, pend, et finit par deux pinces sur le moteur */
    if (to) {
      const n = V(to.x, 0, to.z).normalize(),
        l = Math.hypot(to.x, to.z),
        s0 = V(n.x * 0.2, 0.05, n.z * 0.15),
        f = (k, y, e = 0) => V(n.x * l * k - n.z * e, y, n.z * l * k + n.x * e),
        lo = Math.min(0.02, to.y) - 0.16 - l * 0.06;
      for (const [ro, e, u, q] of [
        ['dark', 0.035, 0.0, 0.012],
        ['red', -0.035, 0.07, 0.01],
      ]) {
        const t1 = V(to.x - n.z * e * 1.6, to.y + u, to.z + n.x * e * 1.6);
        pipe(b, ro, [V(s0.x - n.z * e, 0.05, s0.z + n.x * e), f(0.3, lo + 0.08, e), f(0.55, lo, e * 1.6), f(0.82, (lo + to.y) / 2, e * 1.6), t1], q);
        box(b, ro, 0.1, 0.035, 0.035, T(t1.x, t1.y, t1.z, 0, Math.atan2(-n.z, n.x), 0.25), 0.008);
        box(b, 'steel', 0.04, 0.014, 0.03, T(t1.x + n.x * 0.06, t1.y + 0.015, t1.z + n.z * 0.06, 0, Math.atan2(-n.z, n.x), 0.25), 0.003);
      }
    }
    bake(b);
    A.cv = c;
    A.tx = tx;
    return A;
  }
  /* borne de charge : elle s'installe dès que tu as un véhicule électrique */
  function borne() {
    const A = new THREE.Group(),
      b = grp(A);
    box(b, 'dark', 0.42, 0.06, 0.36, T(0, 0.03, 0), 0.01);
    box(b, 'white', 0.32, 1.32, 0.24, T(0, 0.72, 0), 0.05);
    box(b, 'dark', 0.24, 0.3, 0.02, T(0, 1.14, 0.12), 0.02);
    box(b, 'body2', 0.33, 0.08, 0.25, T(0, 0.42, 0), 0.01);
    const v = (A.userData.v = []);
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.05, 0.012), new THREE.MeshBasicMaterial({ color: 0x1c2a22 }));
      m.position.set(-0.075 + i * 0.0375, 1.16, 0.134);
      A.add(m);
      v.push(m);
    }
    cyl(b, 'dark', 0.05, 0.06, T(0.17, 0.88, 0.05, 0, 0, H));
    pipe(
      b,
      'hv',
      [V(0.2, 0.88, 0.05), V(0.36, 0.6, 0.1), V(0.3, 0.16, 0.2), V(0.05, 0.06, 0.3), V(-0.25, 0.16, 0.24), V(-0.24, 0.5, 0.1), V(-0.17, 0.74, 0.05)],
      0.022,
    );
    box(b, 'dark', 0.08, 0.16, 0.08, T(-0.2, 0.8, 0.05), 0.02);
    bake(b);
    return A;
  }
  /* une hélice d'axe x. Elle reste à part pour pouvoir tourner */
  function helice9(G, L, role, x, y, z, R, n, moy = 'dark') {
    const f = grp(G, T(x, y, z));
    cyl(f, moy, R * 0.24, R * 0.3, T(0, 0, 0, 0, 0, H), R * 0.24, 18);
    for (let i = 0; i < n; i++) {
      const a = (i * PI * 2) / n;
      box(
        f,
        role,
        0.006,
        R * 0.74,
        R * (n > 6 ? 0.34 : 0.5),
        T(0, Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, a, 0, 0).multiply(T(0, 0, 0, 0, 0.55, 0)),
        0.002,
      );
    }
    L.push(f);
    return f;
  }
  /* le radiateur, avec son hélice, ses volets et son bocal. x : plan du faisceau, sg : de quel côté est le moteur. seul : ni pieds ni conduit */
  function radia9(G, s, L, VL, x, y, h, w, sg, dev) {
    const q = s.wq | 0,
      u = s.wu | 0,
      e = Math.min(0.07, h * 0.16),
      tk = h * 0.125,
      n = Math.max(6, Math.round(h / (q == 1 ? 0.034 : 0.052)));
    const bloc9 = (yc, hh, ep, cuve, dx = 0) => {
      box(G, q ? 'raw' : 'copper', ep, hh, w, T(x + dx, yc, 0), 0.006);
      const m = Math.max(4, Math.round((n * hh) / h));
      for (let i = 0; i < m; i++)
        box(G, 'dark', ep + 0.006, Math.min(0.012, (hh / m) * 0.3), w - 0.035, T(x + dx, yc - hh / 2 + ((i + 0.5) * hh) / m, 0), 0.002);
      for (const o of [-1, 1]) {
        box(G, 'dark', ep + 0.01, hh, 0.02, T(x + dx, yc, o * (w / 2 - 0.008)), 0.004);
        box(G, cuve, ep + 0.045, tk, w + 0.025, T(x + dx, yc + o * (hh / 2 + tk * 0.4), 0), 0.016);
      }
    };
    if (q == 3) {
      bloc9(y + h * 0.2, h * 0.56, e, 'metal');
      bloc9(y - h * 0.36, h * 0.2, e * 0.8, 'bleu', -sg * 0.02);
    } else if (q == 4) {
      cyl(G, 'gold', h * 0.16, w * 0.96, T(x, y + h * 0.42, 0, H), h * 0.16, 26);
      for (const o of [-1, 1]) {
        ball(G, 'gold', x, y + h * 0.42, o * w * 0.48, h * 0.16, h * 0.16, h * 0.07);
        tor(G, 'chrome', h * 0.163, h * 0.014, T(x, y + h * 0.42, o * w * 0.3));
      }
      const nt = Math.max(7, Math.round(w / 0.055));
      for (const dx of [-e * 0.4, e * 0.4])
        for (let i = 0; i < nt; i++)
          cyl(G, 'copper', Math.min(0.015, h * 0.035), h * 0.74, T(x + dx, y - h * 0.08, ((i + (dx > 0 ? 0.5 : 0)) / nt - 0.46) * w));
      for (let i = 0; i < 5; i++) box(G, 'steel', e * 1.9, 0.006, w * 0.96, T(x, y - h * 0.34 + i * h * 0.13, 0), 0.002);
      box(G, 'gold', e + 0.03, tk, w, T(x, y - h * 0.5, 0), 0.02);
      cyl(G, 'chrome', h * 0.03, h * 0.16, T(x, y + h * 0.62, w * 0.2));
      ball(G, 'red', x, y + h * 0.7, w * 0.2, h * 0.045, h * 0.035, h * 0.045);
    } else {
      bloc9(y, h, q == 2 ? e * 2.1 : e, q ? 'metal' : 'gold');
      if (q == 2)
        for (const o of [-1, 1])
          pipe(
            G,
            'rubber',
            [V(x - e * 0.7, y - h * 0.5, o * w * 0.42), V(x, y - h * 0.5 - tk * 1.3, o * w * 0.44), V(x + e * 0.7, y - h * 0.5, o * w * 0.42)],
            0.014,
          );
    }
    const yt = y + h / 2 + tk * 0.9;
    if (q != 4) {
      cyl(G, s.wj == 2 ? 'chrome' : 'gold', h * 0.055, tk * 0.7, T(x, yt, w * 0.3));
      if (s.wj == 2) for (const o of [-1, 1]) box(G, 'chrome', h * 0.03, h * 0.02, h * 0.1, T(x, yt + tk * 0.4, w * 0.3 + o * h * 0.05), 0.003);
    }
    if (s.wj) {
      const c = ['', 'vert9', 'red', 'bleu', 'gold'][s.wj],
        R = h * 0.085,
        hh = h * 0.3,
        z9 = -w / 2 - R - 0.012;
      cyl(G, c, R * 0.9, hh * 0.66, T(x, y + h * 0.22, z9), R * 0.9, 16);
      cyl(G, 'white', R, hh * 0.3, T(x, y + h * 0.22 + hh * 0.47, z9), R, 16);
      cyl(G, 'dark', R * 0.6, h * 0.05, T(x, y + h * 0.22 + hh * 0.68, z9), R * 0.6, 14);
      pipe(G, c, [V(x, y + h * 0.22 + hh * 0.6, z9), V(x, yt + h * 0.05, -w * 0.42), V(x, yt, -w * 0.3)], h * 0.016);
    }
    /* le cadran du thermostat : l'aiguille suit le réglage */ if (!s.en) {
      const xg = x - sg * (e * 0.5 + 0.03),
        yg = y + h * 0.5 + tk * 0.35,
        zg = -w * 0.24,
        R = h * 0.075,
        a = -1.9 + 0.38 * (s.vw ?? 5);
      cyl(G, 'chrome', R * 1.15, 0.022, T(xg, yg, zg, 0, 0, H), R * 1.15, 22);
      cyl(G, 'white', R, 0.026, T(xg, yg, zg, 0, 0, H), R, 22);
      bar(G, 'red', V(xg - sg * 0.015, yg, zg), V(xg - sg * 0.015, yg + Math.cos(a) * R * 0.85, zg - sg * Math.sin(a) * R * 0.85), R * 0.09);
    }
    const xf = x + sg * ((q == 2 ? e * 1.05 : e * 0.5) + 0.03 + h * 0.03),
      R = Math.min(h * 0.4, w * 0.4);
    if (!u) {
      helice9(G, L, 'metal', xf, y, 0, R, 4, 'steel');
      if (dev) {
        cyl(G, 'steel', R * 0.3, 0.02, T(xf + sg * 0.035, y, 0, 0, 0, H), R * 0.3, 20);
      }
    } else if (u == 2) {
      helice9(G, L, 'dark', xf, y, 0, R, 9, 'raw');
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6;
        box(G, 'raw', 0.03, R * 0.1, 0.006, T(xf + sg * 0.035, y + Math.cos(a) * R * 0.26, Math.sin(a) * R * 0.26, a), 0.001);
      }
      tor(G, 'dark', R * 1.06, 0.01, T(xf, y, 0, 0, H));
    } else if (u == 3) {
      const R2 = Math.min(h * 0.42, w * 0.235);
      for (const o of [-1, 1]) {
        const z = o * w * 0.245;
        tor(G, 'dark', R2, h * 0.02, T(xf, y, z, 0, H));
        helice9(G, L, 'dark', xf, y, z, R2 * 0.94, 7, 'raw');
        cyl(G, 'steel', R2 * 0.3, 0.05, T(xf + sg * 0.035, y, z, 0, 0, H), R2 * 0.3, 18);
        for (let i = 0; i < 3; i++) {
          const a = (i * PI * 2) / 3;
          bar(G, 'dark', V(xf + sg * 0.02, y, z), V(xf + sg * 0.012, y + Math.cos(a) * R2, z + Math.sin(a) * R2), 0.008);
        }
        pipe(G, 'hv', [V(xf + sg * 0.06, y, z), V(xf + sg * 0.05, y - R2 * 0.8, z), V(xf, y - h * 0.5, o * w * 0.1)], 0.007);
      }
    }
    if (s.wv == 1) {
      const xv = x - sg * (e * 0.5 + (q == 2 ? 0.06 : 0.035)),
        m = Math.max(4, Math.round(h / 0.085)),
        l = h / m;
      for (const o of [-1, 1]) box(G, 'steel', 0.03, h, 0.018, T(xv, y, o * (w / 2 + 0.006)), 0.004);
      for (let i = 0; i < m; i++) {
        const f = grp(G, T(xv, y - h / 2 + (i + 0.5) * l, 0, 0, 0, 0.75));
        box(f, 'body2', l * 0.94, 0.008, w - 0.012, T(), 0.003);
        bar(f, 'steel', V(0, 0, -w / 2 - 0.005), V(0, 0, w / 2 + 0.005), 0.005);
        VL.push(f);
      }
      bar(G, 'gold', V(xv, y - h * 0.46, w / 2 + 0.02), V(xv, y + h * 0.46, w / 2 + 0.02), 0.006);
    }
    if (s.wv == 2) {
      const xv = x - sg * e * 0.5,
        d = Math.min(0.17, h * 0.34),
        a = 0.3;
      for (const o of [-1, 1]) {
        box(G, 'body2', d, 0.012, w + 0.05 + d * 0.5, T(xv - sg * d * 0.48, y + o * (h / 2 + d * 0.16), 0, 0, 0, -sg * o * a), 0.003);
        box(G, 'body2', d, h + d * 0.5, 0.012, T(xv - sg * d * 0.48, y, o * (w / 2 + d * 0.16), 0, sg * o * a, 0), 0.003);
      }
    }
  }
  /* le radiateur du véhicule, et les durites qui vont au moteur */
  function radV(B, G, s, x, y, h, w, sg, tilt = 0) {
    const g = grp(G, T(x, y, 0, 0, 0, tilt));
    B.hel ??= [];
    B.vol ??= [];
    radia9(g, s, B.hel, B.vol, 0, 0, h, w, sg, 0);
    B.rad9 = 1;
    g.fx9 = 1;
    B.r9 = [g, h, w, sg];
  }
  function durites9(B, s) {
    if (!B.r9 || !B.eng) return;
    const R = B.eng.parts?.rad;
    if (R) {
      trash(R);
      delete B.eng.parts.rad;
    }
    const [g, h, w, sg] = B.r9;
    B.updateWorldMatrix(true, true);
    const inv = g.matrixWorld.clone().invert(),
      bb = new THREE.Box3().setFromObject(B.eng.parts?.cyl || B.eng),
      c = bb.getCenter(V(0, 0, 0)).applyMatrix4(inv),
      t = V(0, bb.max.y - bb.min.y, 0),
      q = grp(g),
      rr = s.wo == 1 ? h * 0.062 : h * 0.042;
    const top = c.y + t.y * 0.3,
      dl = c.x;
    if (Math.abs(dl) > 1.6) {
      bake(q);
      return;
    }
    pipe(
      q,
      'rubber',
      [
        V(sg * 0.02, h * 0.42, w * 0.32),
        V(dl * 0.3, h * 0.5, w * 0.32),
        V(dl * 0.7, Math.max(top, h * 0.1), c.z + (w * 0.3 - c.z) * 0.4),
        V(dl, top, c.z),
      ],
      rr,
    );
    pipe(
      q,
      'rubber',
      [
        V(sg * 0.02, -h * 0.42, -w * 0.3),
        V(dl * 0.3, -h * 0.5, -w * 0.26),
        V(dl * 0.7, c.y - t.y * 0.35, c.z - (w * 0.3 + c.z) * 0.3),
        V(dl, c.y - t.y * 0.3, c.z),
      ],
      rr,
    );
    for (const [yy, z] of [
      [h * 0.42, w * 0.32],
      [-h * 0.42, -w * 0.3],
    ])
      tor(q, 'chrome', rr * 1.1, rr * 0.16, T(sg * 0.045, yy, z, 0, H));
    bake(q);
  }
  /* les moteurs de fin de jeu. Chacun donne ses pièces à la place du cylindre, du piston, de la culasse et des bougies ordinaires
   3 : pistons opposés, 4 : barillet, 5 : rotatif inversé */
  function fin9(E, s, { x9, n, ZS, dz, CR }) {
    const X = -0.12,
      nf = 2 + s.f,
      br = 0.115 + (0.075 * cl(Math.log(s.cc / n / 40), 0, 2.6)) / 2.6 + 0.012,
      L9 = [],
      tk = (f) => {
        L9.push(f);
        E.tk = (th) => {
          for (const q of L9) q(th);
        };
        f(0);
      },
      cap = (g, a, d, l = 0.13) => {
        const b = a.clone().add(d.clone().multiplyScalar(l * 0.55)),
          c = a.clone().add(d.clone().multiplyScalar(l)),
          e = a.clone().add(d.clone().multiplyScalar(l * 1.75));
        bar(g, 'metal', a, b, 0.032);
        bar(g, 'paper', b, c, 0.024);
        bar(g, 'red', c, e, 0.032);
      };
    const renvoi = (g, y1, z, w = 0.15) => {
      box(g, 'metal', w * 2, y1 - 0.4, 0.06, T(X, (y1 + 0.4) / 2, z), 0.02);
      for (const y of [0.4, y1]) {
        cyl(g, 'metal', w, 0.066, T(X, y, z, H), w, 28);
        cyl(g, 'dark', w * 0.34, 0.076, T(X, y, z, H), w * 0.34, 18);
      }
      for (const y of [0.4 + (y1 - 0.4) * 0.25, 0.4 + (y1 - 0.4) * 0.5, 0.4 + (y1 - 0.4) * 0.75])
        for (const o of [-1, 1]) cyl(g, 'steel', 0.013, 0.075, T(X + o * w * 0.84, y, z, H), 0.013, 6);
    };
    if (x9 == 3) {
      const Y2 = 1.56,
        m = 0.98,
        R1 = 0.1,
        Lb = 0.29;
      return {
        crank(g) {
          cyl(g, 'steel', 0.034, dz + 0.02, T(X, Y2, 0, H), 0.034, 14);
          for (const z of ZS) for (const o of [-0.045, 0.045]) box(g, 'steel', 0.1, 0.18, 0.026, T(X, Y2 - 0.03, z + o), 0.02);
        },
        cyl(g) {
          for (const z of ZS) {
            cyl(g, 'blk', br, 0.8, T(X, m, z));
            if (s.ro) {
              cyl(g, 'blk', br + 0.05, 0.56, T(X, m, z));
              for (const y of [0.72, 1.24]) tor(g, 'dark', br + 0.05, 0.012, T(X, y, z, H));
            } else
              for (let i = 0; i < nf + 2; i++) {
                const y = 0.7 + (i * 0.56) / (nf + 1);
                if (Math.abs(y - m) > 0.045) box(g, 'blk', 0.4 + s.f * 0.02, 0.02, n > 1 ? 0.325 : 0.4 + s.f * 0.02, T(X, y, z), 0.006);
              }
            /* la ceinture du milieu : c'est là que ça explose */ cyl(g, 'metal', br + 0.062, 0.075, T(X, m, z), br + 0.062, 30);
            for (let i = 0; i < 8; i++) {
              const a = (i * PI) / 4;
              cyl(g, 'gold', 0.012, 0.02, T(X + Math.cos(a) * (br + 0.064), m, z + Math.sin(a) * (br + 0.064), 0, -a, H), 0.012, 6);
            }
          }
          renvoi(g, Y2, -dz / 2 - 0.045);
        },
        piston(g) {
          for (const [i, z] of ZS.entries())
            for (const d of [1, -1]) {
              const y0 = d > 0 ? 0.4 : Y2,
                p = grp(g),
                b = grp(g);
              cyl(p, 'pal', br * 0.78, 0.13, T(0, d * 0.065, 0));
              for (const y of [0.115, 0.09]) cyl(p, 'dark', br * 0.78 + 0.004, 0.009, T(0, d * y, 0));
              bar(b, 'rod', V(0, 0, 0), V(0, Lb * d, 0), 0.02, 0.016);
              tor(b, 'steel', 0.035, 0.014, T(0, 0, 0));
              tk((th) => {
                const u = th - CR.fire[i],
                  px = -Math.sin(u) * R1 * d,
                  py = Math.cos(u) * R1,
                  h = Math.sqrt(Lb * Lb - px * px);
                p.position.set(X, y0 + d * (py + h), z);
                b.position.set(X + px, y0 + d * py, z);
                b.rotation.z = Math.asin(px / Lb) * d;
              });
            }
        },
        head(g) {
          cyl(g, 'blk', 0.19, dz + 0.02, T(X, Y2, 0, H), 0.19, 34);
          box(g, 'blk', 0.44, 0.15, dz, T(X, 1.42, 0), 0.03);
          box(g, 'body', 0.3, 0.06, dz - 0.06, T(X, 1.745, 0), 0.02);
          for (const z of [-dz / 2 + 0.05, dz / 2 - 0.05]) for (const o of [-1, 1]) cyl(g, 'dark', 0.026, 0.06, T(X + o * 0.19, 1.5, z), 0.026, 6);
          cyl(g, 'metal', 0.13, 0.03, T(X, Y2, dz / 2 + 0.02, H), 0.13, 26);
          for (let i = 0; i < 6; i++)
            cyl(g, 'dark', 0.012, 0.04, T(X + Math.cos(i * 1.047) * 0.1, Y2 + Math.sin(i * 1.047) * 0.1, dz / 2 + 0.025, H), 0.012, 6);
        },
        plug(g) {
          for (const z of ZS) cap(g, V(X - br * 0.6, m + 0.05, z + br * 0.5), V(-0.72, 0.55, 0.42).normalize(), 0.12);
        },
      };
    }
    if (x9 == 4) {
      const Y = 0.93,
        R = 0.27 + 0.022 * n,
        rb = R - 0.1,
        Z = Array.from({ length: n }, (_, i) => (i / n) * PI * 2 + H),
        ra = Math.min(0.1, br * 0.72, ((PI * rb) / n) * 0.82);
      return {
        crank(g) {
          cyl(g, 'steel', 0.034, 0.86, T(X, Y, 0, H), 0.034, 16);
          const w = grp(g, T(X, Y, -0.15)),
            d = grp(w, T(0, 0, 0, 0.3));
          cyl(d, 'chrome', rb + 0.05, 0.03, T(0, 0, 0, H), rb + 0.05, 36);
          cyl(d, 'steel', 0.08, 0.09, T(0, 0, 0, H), 0.08, 22);
          tor(d, 'gold', rb, 0.012, T(0, 0, 0.018));
          tk((th) => {
            w.rotation.z = th;
          });
        },
        cyl(g) {
          for (const a of Z) {
            const x = X + Math.cos(a) * rb,
              y = Y + Math.sin(a) * rb;
            cyl(g, 'blk', ra + 0.026, 0.32, T(x, y, 0.08, H), ra + 0.026, 26);
          }
          cyl(g, 'blk', R * 0.84, 0.3, T(X, Y, 0.08, H), R * 0.84, 40);
          if (s.ro) {
            cyl(g, 'blk', R + 0.012, 0.22, T(X, Y, 0.08, H), R + 0.012, 44);
            for (const z of [-0.03, 0.19]) tor(g, 'dark', R + 0.012, 0.01, T(X, Y, z));
          } else for (let i = 0; i < nf + 1; i++) cyl(g, 'blk', R + 0.03, 0.012, T(X, Y, -0.05 + (i * 0.27) / nf, H), R + 0.03, 44);
          renvoi(g, Y, -0.33, 0.14);
        },
        piston(g) {
          Z.forEach((a, i) => {
            const p = grp(g),
              x = X + Math.cos(a) * rb,
              y = Y + Math.sin(a) * rb;
            cyl(p, 'pal', ra * 0.8, 0.1, T(0, 0, 0, H), ra * 0.8, 24);
            for (const z of [0.03, 0.012]) cyl(p, 'dark', ra * 0.8 + 0.004, 0.008, T(0, 0, z, H), ra * 0.8 + 0.004, 24);
            bar(p, 'rod', V(0, 0, -0.05), V(0, 0, -0.16), 0.018);
            sph(p, 'chrome', 0.026, T(0, 0, -0.165));
            tk((th) => p.position.set(x, y, 0.09 + Math.sin(a - th) * rb * 0.28));
          });
        },
        head(g) {
          cyl(g, 'metal', R + 0.012, 0.06, T(X, Y, 0.275, H), R + 0.012, 44);
          for (let i = 0; i < n * 2; i++) {
            const a = ((i + 0.5) / (n * 2)) * PI * 2 + H;
            cyl(g, 'dark', 0.015, 0.03, T(X + Math.cos(a) * (R - 0.03), Y + Math.sin(a) * (R - 0.03), 0.315, H), 0.015, 6);
          }
          cyl(g, 'body', R * 0.42, 0.07, T(X, Y, 0.325, H), R * 0.36, 30);
          tor(g, 'chrome', R * 0.4, 0.008, T(X, Y, 0.362));
          /* la chambre du plateau oscillant */ cyl(g, 'raw', R * 0.98, 0.17, T(X, Y, -0.165, -H), R * 0.72, 40);
          tor(g, 'steel', R * 0.99, 0.014, T(X, Y, -0.082));
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4;
            box(g, 'raw', 0.02, 0.05, 0.16, T(X + Math.cos(a) * R * 0.87, Y + Math.sin(a) * R * 0.87, -0.165, 0, 0, a - H), 0.004);
          }
        },
        plug(g) {
          for (const a of Z)
            cap(g, V(X + Math.cos(a) * rb, Y + Math.sin(a) * rb, 0.29), V(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 1).normalize(), 0.1);
        },
      };
    }
    const Y = 0.93,
      tre = (q, k, m = 60) => {
        const S0 = new THREE.Shape();
        for (let i = 0; i <= m; i++) {
          const t = (i / m) * 2 * PI,
            d = q + k * Math.cos(3 * (t - H)),
            x = Math.cos(t) * d,
            y = Math.sin(t) * d;
          i ? S0.lineTo(x, y) : S0.moveTo(x, y);
        }
        return S0;
      },
      ext = (S0, d) => {
        const g = new THREE.ExtrudeGeometry(S0, { depth: d, bevelEnabled: false });
        g.translate(0, 0, -d / 2);
        return g;
      },
      ZP = [ZS[0] - 0.115, ...ZS.slice(1).map((z, i) => (z + ZS[i]) / 2), ZS[n - 1] + 0.115],
      B9 = [0, 1, 2].map((i) => H + (i * PI * 2) / 3);
    return {
      crank(g) {
        const e = grp(g, T(X, Y, 0));
        cyl(e, 'steel', 0.036, dz + 0.3, T(0, 0, 0, H), 0.036, 16);
        for (const [i, z] of ZS.entries()) cyl(e, 'chrome', 0.075, 0.15, T(Math.cos(i * PI) * 0.028, 0, z, H), 0.075, 24);
        tk((th) => {
          e.rotation.z = th;
        });
      },
      cyl(g) {
        for (const z of ZS) {
          const S0 = tre(0.335, 0.038);
          S0.holes.push(tre(0.238, 0.03));
          put(g, 'blk', ext(S0, 0.19), T(X, Y, z));
          const S1 = tre(0.246, 0.03);
          S1.holes.push(tre(0.234, 0.03));
          put(g, 'crk', ext(S1, 0.195), T(X, Y, z));
          if (s.ro) {
            for (const o of [-0.07, 0.07]) {
              const S2 = tre(0.352, 0.04);
              S2.holes.push(tre(0.33, 0.038));
              put(g, 'dark', ext(S2, 0.016), T(X, Y, z + o));
            }
          } else
            for (let i = 0; i < (nf + 2) * 3; i++) {
              const a = (i / ((nf + 2) * 3)) * PI * 2,
                d = 0.335 + 0.038 * Math.cos(3 * (a - H));
              if (B9.some((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.16)) continue;
              box(g, 'blk', 0.07 + s.f * 0.006, 0.016, 0.17, T(X + Math.cos(a) * (d + 0.025), Y + Math.sin(a) * (d + 0.025), z, 0, 0, a), 0.004);
            }
        }
      },
      piston(g) {
        for (const [i, z] of ZS.entries()) {
          const q = grp(g),
            S0 = new THREE.Shape();
          for (let k = 0; k <= 48; k++) {
            const t = (k / 48) * 2 * PI,
              x = Math.cos(t) * 0.232,
              y = Math.sin(t) * 0.15;
            k ? S0.lineTo(x, y) : S0.moveTo(x, y);
          }
          const h = new THREE.Path();
          h.absarc(0, 0, 0.078, 0, 2 * PI);
          S0.holes.push(h);
          put(q, 'pal', ext(S0, 0.165), T());
          tor(q, 'gold', 0.082, 0.012, T(0, 0, 0.082));
          for (const o of [-1, 1]) {
            cyl(q, 'dark', 0.034, 0.17, T(o * 0.15, 0, 0, H), 0.034, 18);
            box(q, 'dark', 0.012, 0.06, 0.172, T(o * 0.226, 0, 0), 0.003);
          }
          tk((th) => {
            const a = i * PI;
            q.position.set(X + Math.cos(th + a) * 0.028, Y + Math.sin(th + a) * 0.028, z);
            q.rotation.z = -th / 2 + i * H;
          });
        }
      },
      head(g) {
        for (const [i, z] of ZP.entries()) {
          put(g, i && i < n ? 'metal' : 'body', ext(tre(0.345, 0.04), 0.03), T(X, Y, z));
          if (!i || i == n) {
            const o = i ? 1 : -1;
            cyl(g, 'metal', 0.1, 0.05, T(X, Y, z + o * 0.03, H), 0.1, 24);
            for (const b of B9)
              for (const k of [-0.32, 0.32])
                cyl(g, 'dark', 0.016, 0.03, T(X + Math.cos(b + k) * 0.3, Y + Math.sin(b + k) * 0.3, z + o * 0.025, H), 0.016, 6);
          }
        }
        renvoi(g, Y, ZP[0] - 0.07, 0.12);
      },
      plug(g) {
        for (const z of ZS)
          for (const b of [B9[0], B9[1] + 0.34, B9[2] - 0.34]) {
            const d = V(Math.cos(b), Math.sin(b), 0);
            cap(g, V(X, Y, z).add(d.clone().multiplyScalar(b == B9[0] ? 0.36 : 0.33)), d, b == B9[0] ? 0.12 : 0.09);
          }
      },
    };
  }
  function engine(parent, m, s) {
    s = {
      a: 0.4,
      q: 3,
      si: 8,
      jp: 0.05,
      e: 1.5,
      hy: 0,
      tu: 0,
      mb: 1,
      ds: 0,
      dt: 0,
      ca: 0,
      ro: 0,
      al: 0,
      cf: 0,
      av: 5,
      bi: 0,
      il: 0,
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
      dv: 0,
      ts: 0,
      jm: 0,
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
      wq: 0,
      wu: 0,
      wo: 0,
      wj: 0,
      wv: 0,
      zu: 0,
      wn: 0,
      vw: 5,
      ea: 5,
      ec: 5,
      pe: 5,
      be: 3,
      rg: 4,
      ...s,
    };
    const rot = s.dt >= 2,
      x9 = s.dt > 2 ? s.dt : 0,
      np9 = s.cy || 1;
    OWN = 1;
    const E = grp(parent, m),
      cy = x9 == 4 ? 1 : s.cy || 1,
      cf = cy > 1 && !rot ? s.cf | 0 : 0,
      two = !!cf,
      nb = cf == 3 ? 3 : 2,
      tl = two ? 0 : -(s.il || 0) * 0.1745,
      RT = T(-0.12, 0.4, 0, 0, 0, tl).multiply(T(0.12, -0.4, 0)),
      PT = (v) => v.applyMatrix4(RT),
      st = cf == 2 ? 0.42 : x9 == 5 ? 0.25 : 0.34,
      rows = two ? Math.ceil(cy / nb) : cy,
      dz = 0.5 + (rows - 1) * st + (two ? 0.12 : 0),
      Z = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * st),
      ZS = Z(cy);
    E.parts = {};
    const CR = Sim.crank(s);
    const part = (k, x, y, z, ax, ay, az = 0) => {
      const g = grp(E);
      g.ex = V(x, y, z);
      g.key = k;
      g.k = 0;
      g.an = V(ax, ay, az);
      g.sub = [];
      E.parts[k] = g;
      return g;
    };
    if (s.en) return engineE(E, part, s);
    /* moteur en V ou à plat : deux rangées inclinées autour du vilebrequin ; éclaté, chacune s'écarte dans son axe */
    const banks =
      cf == 3
        ? [0, -1, 1].map((sg, i) => ({
            a: -sg * 1.02,
            z: Z(rows)
              .slice(0, Math.floor((cy + 2 - i) / 3))
              .map((z) => z + sg * 0.05),
            sg: sg || -1,
          }))
        : two
          ? [-1, 1].map((sg, i) => ({ a: -sg * (cf == 1 ? 0.46 : H), z: Z(i ? cy >> 1 : rows).map((z) => z + sg * 0.06), sg }))
          : [{ a: tl, z: ZS, sg: -1 }];
    banks.reduce((n, b) => ((b.j0 = n), n + b.z.length), 0);
    const each = (g, f) =>
      banks.forEach((b) => {
        if (!two && !tl) return f(g, b.z, b);
        const q = grp(g, T(-0.12, 0.4, 0, 0, 0, b.a).multiply(T(0.12, -0.4, 0)));
        q.p0 = q.position.clone();
        q.dir = V(-Math.sin(b.a), Math.cos(b.a), 0);
        g.sub.push(q);
        f(q, b.z, b);
      });
    let g = part('carter', 0, 0, 0, 0.3, 0.3, dz / 2);
    box(g, 'blk', 0.86, 0.52, dz, T(0, 0.36, 0), 0.07);
    cyl(g, 'blk', 0.33, dz + 0.04, T(-0.12, 0.4, 0, H));
    box(g, 'blk', 0.96, 0.08, dz + 0.06, T(0, 0.1, 0));
    for (let i = 0; i < 4; i++) box(g, 'blk', 0.02, 0.3, dz + 0.03, T(0.12 + i * 0.08, 0.4, 0), 0.006);
    for (const x of [-0.4, 0.4]) for (const z of [-dz / 2 + 0.05, dz / 2 - 0.05]) cyl(g, 'dark', 0.035, 0.06, T(x, 0.16, z), 0.035, 6);
    if (s.kl == 1) for (let i = 0; i < 9; i++) box(g, 'blk', 0.025, 0.34, dz + 0.09, T(-0.4 + i * 0.1, 0.28, 0), 0.006);
    if (s.kl == 2) {
      for (const [x, y, q] of [
        [-0.12, 0.4, 0.13],
        [0.2, 0.42, 0.07],
        [0.2, 0.24, 0.05],
        [-0.38, 0.2, 0.05],
        [0.34, 0.34, 0.05],
      ])
        for (const z of [-1, 1]) {
          cyl(g, 'dark', q, 0.012, T(x, y, z * (dz / 2 + 0.024), H), q, 20);
          tor(g, 'metal', q, 0.012, T(x, y, z * (dz / 2 + 0.03)));
        }
    }
    if (s.kl == 3) {
      box(g, 'blk', 0.8, 0.24, dz + 0.1, T(0, -0.02, 0), 0.07);
      for (let i = 0; i < 6; i++) box(g, 'blk', 0.03, 0.2, dz + 0.16, T(-0.3 + i * 0.12, -0.03, 0), 0.006);
      cyl(g, 'gold', 0.045, 0.05, T(0.2, -0.15, dz / 2 - 0.1), 0.045, 6);
      cyl(g, 'red', 0.05, 0.07, T(0.36, 0.64, dz / 2 - 0.1));
    }
    if (s.kl == 4) {
      cyl(g, 'chrome', 0.15, 0.46, T(0.62, 0.5, -dz / 2 - 0.2));
      ball(g, 'chrome', 0.62, 0.73, -dz / 2 - 0.2, 0.15, 0.06, 0.15);
      cyl(g, 'gold', 0.04, 0.05, T(0.62, 0.8, -dz / 2 - 0.2));
      for (const y of [0.36, 0.62]) tor(g, 'dark', 0.152, 0.012, T(0.62, y, -dz / 2 - 0.2, H));
      for (const o of [0, 0.1])
        pipe(g, 'cable', [V(0.56, 0.34 - o, -dz / 2 - 0.2), V(0.5, 0.2 - o, -dz / 2 - 0.16), V(0.34, 0.24 - o, -dz / 2 - 0.02)], 0.02);
    }
    if (s.ku == 1 || s.ku == 3) {
      cyl(g, 'metal', 0.085, 0.12, T(0.33, 0.24, dz / 2 + 0.05, H), 0.085, 20);
      for (let i = 0; i < 5; i++)
        cyl(g, 'dark', 0.012, 0.02, T(0.33 + Math.cos(i * 1.257) * 0.062, 0.24 + Math.sin(i * 1.257) * 0.062, dz / 2 + 0.115, H), 0.012, 6);
      pipe(
        g,
        'copper',
        [V(0.33, 0.32, dz / 2 + 0.05), V(0.37, 0.5, dz / 2 + 0.06), V(0.24, 0.62, dz / 2 + 0.02), V(0.16, 0.66, dz / 2 - 0.08)],
        0.017,
      );
    }
    if (s.ku == 3) {
      cyl(g, 'gold', 0.055, 0.05, T(0.36, 0.645, dz / 2 - 0.12), 0.055, 8);
      box(g, 'gold', 0.1, 0.14, 0.02, T(-0.4, 0.22, dz / 2 + 0.03), 0.01);
      box(g, 'glass', 0.06, 0.1, 0.02, T(-0.4, 0.22, dz / 2 + 0.036), 0.006);
    }
    if (s.ku == 2) {
      const z = -dz / 2 - 0.22;
      box(g, 'steel', 0.42, 0.28, 0.05, T(-0.4, 0.3, z), 0.01);
      for (let i = 0; i < 8; i++) box(g, 'dark', 0.4, 0.008, 0.056, T(-0.4, 0.19 + i * 0.032, z), 0.002);
      for (const x of [-0.62, -0.18]) box(g, 'gold', 0.04, 0.3, 0.07, T(x, 0.3, z), 0.01);
      for (const y of [0.2, 0.4]) pipe(g, 'rubber', [V(-0.18, y, z), V(-0.04, y + 0.02, z + 0.06), V(0.02, y + 0.02, -dz / 2)], 0.02);
    }
    if (s.kq) {
      const z = dz / 2 + 0.16;
      cyl(g, 'bleu', 0.1, 0.5, T(0.02, -0.02, z, 0, 0, H), 0.1, 26);
      ball(g, 'bleu', 0.27, -0.02, z, 0.05, 0.1, 0.1);
      ball(g, 'bleu', -0.23, -0.02, z, 0.04, 0.1, 0.1);
      cyl(g, 'gold', 0.028, 0.08, T(0.33, -0.02, z, 0, 0, H), 0.028, 8);
      for (const x of [-0.12, 0.16]) tor(g, 'chrome', 0.103, 0.012, T(x, -0.02, z, 0, H));
      pipe(g, 'steel', [V(0.37, -0.02, z), V(0.52, 0.1, z + 0.02), V(0.5, 0.5, z), V(0.36, 0.8, z - 0.12)], 0.014);
    }
    {
      const g = part('crank', 0.5, -0.12, 1.05, -0.12, 0.4, dz / 2 + 0.25),
        zz = two ? Z(rows) : ZS;
      if (x9 < 4) vile(g, s, CR, zz, tl, -dz / 2 + 0.02, dz / 2 - 0.02, -0.12, 0.4);
    }
    const X9 = x9 ? fin9(E, s, { x9, n: np9, ZS, dz, CR }) : null;
    X9?.crank(E.parts.crank);
    const nf = 2 + s.f,
      fw = 0.4 + s.f * 0.022,
      fz = cy > 1 ? st - 0.015 : fw,
      br = 0.115 + (0.075 * cl(Math.log(s.cc / cy / 40), 0, 2.6)) / 2.6 + 0.012,
      bo = br * 0.8,
      pg = bo - 0.012 - (s.jp - 0.02) * 0.42;
    const tro = (q, n = 44) => {
        const S0 = new THREE.Shape();
        for (let i = 0; i <= n; i++) {
          const t = (i / n) * 2 * PI,
            x = q * (0.25 * Math.cos(t) + 0.038 * Math.cos(3 * t)),
            y = q * (0.25 * Math.sin(t) + 0.038 * Math.sin(3 * t));
          i ? S0.lineTo(y, x) : S0.moveTo(y, x);
        }
        return S0;
      },
      ext = (S0, d) => {
        const q = new THREE.ExtrudeGeometry(S0, { depth: d, bevelEnabled: false });
        q.translate(0, 0, -d / 2);
        return q;
      };
    g = part('cyl', 0, 0.42, 0, -0.12 + fw / 2, 0.9, 0);
    if (x9) X9.cyl(g);
    else if (rot)
      each(g, (g, Zs) => {
        for (const z of Zs) {
          const S0 = tro(1.34);
          S0.holes.push(tro(1));
          put(g, 'blk', ext(S0, 0.2), T(-0.12, 0.93, z));
          const S1 = tro(1.03);
          S1.holes.push(tro(0.985));
          put(g, s.kc == 4 ? 'pal' : 'crk', ext(S1, 0.205), T(-0.12, 0.93, z));
          for (let i = 0; i < nf + 4; i++) {
            const a = -PI * 0.1 + (i / (nf + 3)) * PI * 1.2;
            box(g, 'blk', 0.02, s.kc == 2 ? 0.13 : 0.08, 0.17, T(-0.12 + Math.cos(a) * 0.4, 0.93 + Math.sin(a) * 0.38, z, 0, 0, a - H), 0.005);
          }
          for (let i = 0; i < 8; i++)
            cyl(g, 'dark', 0.018, 0.215, T(-0.12 + Math.cos(i * 0.785 + 0.4) * 0.325, 0.93 + Math.sin(i * 0.785 + 0.4) * 0.32, z, H), 0.018, 6);
        }
      });
    else
      each(g, (g, Zs) => {
        for (const z of Zs) {
          cyl(g, 'blk', br, 0.52, T(-0.12, 0.9, z));
          tor(g, 'crk', bo, 0.012, T(-0.12, 1.165, z, H));
          cyl(g, 'dark', bo - 0.006, 0.012, T(-0.12, 1.16, z));
          if (s.ro) {
            cyl(g, 'blk', br + 0.055, 0.4, T(-0.12, 0.92, z));
            for (const y of [0.74, 1.1]) tor(g, 'dark', br + 0.055, 0.012, T(-0.12, y, z, H));
            /* derrière l'eau, pas d'ailettes : ce sont les nervures et la chemise qui changent */
            if (s.kc == 1) for (const y of [0.83, 0.92, 1.01]) tor(g, 'blk', br + 0.058, 0.018, T(-0.12, y, z, H));
            if (s.kc == 2)
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * 2 * PI;
                box(g, 'blk', 0.03, 0.34, 0.022, T(-0.12 + Math.cos(a) * (br + 0.06), 0.92, z + Math.sin(a) * (br + 0.06), 0, -a, 0), 0.005);
              }
            if (s.kc == 3) for (const y of [0.67, 1.17]) cyl(g, 'steel', br + 0.064, 0.06, T(-0.12, y, z), br + 0.064, 26);
            if (s.kc == 4) {
              cyl(g, 'pal', br + 0.06, 0.12, T(-0.12, 0.92, z), br + 0.06, 26);
              tor(g, 'gold', bo + 0.012, 0.014, T(-0.12, 1.17, z, H));
            }
          } else if (s.kc == 2) {
            const fr = 0.1 + s.f * 0.014;
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * 2 * PI,
                q = Math.min(fr, cy > 1 ? Math.max(0.03, fz / 2 / Math.max(0.25, Math.abs(Math.sin(a))) - br) : 9);
              box(
                g,
                'blk',
                q,
                0.46,
                0.018,
                T(-0.12 + Math.cos(a) * (br + q / 2 - 0.01), 0.9, z + Math.sin(a) * (br + q / 2 - 0.01), 0, -a, 0),
                0.005,
              );
            }
          } else {
            const N = s.kc == 3 ? Math.max(2, Math.round(nf * 0.65)) : nf;
            for (let i = 0; i < N; i++) {
              const y = 0.69 + (i * 0.44) / Math.max(1, N - 1);
              if (s.kc == 1) put(g, 'blk', new THREE.CylinderGeometry(1, 1, 1, 26), TS(-0.12, y, z, fw * 0.5, 0.024, fz * 0.52));
              else if (s.kc == 4) put(g, 'pal', new THREE.CylinderGeometry(1, 1, 1, 8), TS(-0.12, y, z, fw * 0.54, 0.013, fz * 0.54, 0, PI / 8));
              else box(g, 'blk', s.kc == 3 ? fw * 0.9 : fw, s.kc == 3 ? 0.042 : 0.024, fz, T(-0.12, y, z), 0.007);
            }
            if (s.kc == 3) {
              cyl(g, 'steel', bo + 0.03, 0.07, T(-0.12, 1.19, z), bo + 0.03, 26);
              cyl(g, 'steel', bo + 0.03, 0.06, T(-0.12, 0.64, z), bo + 0.03, 26);
            }
          }
        }
      });
    if (!rot && s.wn) {
      const rx = -0.12 - (s.ro ? br + 0.1 : fw * 0.5 + 0.05);
      each(g, (g, Zs) => {
        if (!Zs.length) return;
        const za = Zs[0] - 0.16,
          zb = Zs[Zs.length - 1] + 0.16;
        if (s.wn == 1) {
          pipe(g, 'gold', [V(rx + 0.12, 0.5, za), V(rx, 0.62, za), V(rx, 0.62, (za + zb) / 2), V(rx, 0.62, zb)], 0.017);
          for (const z of Zs) {
            bar(g, 'gold', V(rx, 0.62, z), V(-0.12 - br + 0.02, 0.56, z), 0.011);
            ball(g, 'chrome', rx, 0.62, z, 0.028, 0.028, 0.028);
          }
        } else if (s.wn == 2) {
          for (const z of Zs)
            for (const o of [-1, 1]) {
              const y = 1.2;
              bar(g, 'chrome', V(-0.12 - 0.2, y, z + o * 0.07), V(-0.12 - 0.38, y + 0.05, z + o * 0.07), 0.017);
              for (let i = 0; i < 4; i++)
                cyl(g, 'bleu', 0.036, 0.009, T(-0.12 - 0.285 - i * 0.024, y + 0.024 + i * 0.0067, z + o * 0.07, 0, 0, H - 0.27), 0.036, 16);
            }
        } else {
          const px = rx - 0.1;
          for (const z of Zs)
            for (const o of [-1, 0, 1])
              pipe(
                g,
                'copper',
                [
                  V(-0.12 - br * 0.8, 0.74 + o * 0.05, z + o * 0.05),
                  V(rx, 0.74 + o * 0.05, z + o * 0.05),
                  V(px, 0.82 + o * 0.03, z + o * 0.05),
                  V(px, 1.24, z + o * 0.05),
                ],
                0.013,
              );
          for (let i = 0; i < 9; i++) box(g, 'raw', 0.13, 0.008, zb - za - 0.08, T(px, 0.92 + i * 0.036, (za + zb) / 2), 0.003);
        }
      });
    }
    if (!s.ro && s.zu) {
      const fw8 = rot ? 0.84 : fw,
        zo = dz / 2 + 0.13,
        y = two ? 1.0 : 0.92,
        L = (E.hel ??= []);
      if (s.zu == 1)
        each(g, (g, Zs) => {
          if (!Zs.length) return;
          const za = Zs[0] - fz / 2 - 0.05,
            zb = Zs[Zs.length - 1] + fz / 2 + 0.05;
          for (const z of [za, zb]) {
            box(g, 'body', fw8 + 0.1, 0.44, 0.012, T(-0.12, 0.91, z), 0.004);
            for (let i = 0; i < 3; i++) sph(g, 'steel', 0.011, T(-0.12 + (i - 1) * fw8 * 0.4, 1.08, z));
          }
          const sx = -0.12 - fw8 / 2 - 0.1;
          box(g, 'body', 0.2, 0.012, zb - za, T(sx, 1.13, (za + zb) / 2, 0, 0, -0.5), 0.004);
          box(g, 'body', 0.2, 0.012, zb - za, T(sx, 0.68, (za + zb) / 2, 0, 0, 0.5), 0.004);
        });
      else if (s.zu == 2) {
        const R = 0.2,
          a = grp(g, T(-0.12, y, zo + 0.05, 0, H));
        /* la turbine souffle le long du moteur : bague, aubes, moyeu et poulie */ tor(a, 'metal', R, 0.022, T(0, 0, 0, 0, H));
        cyl(a, 'body', R * 1.06, 0.1, T(0.06, 0, 0, 0, 0, H), R * 1.18, 34);
        cyl(a, 'dark', R * 0.98, 0.012, T(0.012, 0, 0, 0, 0, H), R * 0.98, 30);
        helice9(a, L, 'raw', -0.012, 0, 0, R * 0.96, 11, 'gold');
        cyl(a, 'steel', 0.05, 0.02, T(-0.05, 0, 0, 0, 0, H), 0.05, 22);
        for (let i = 0; i < 5; i++) {
          const t = i * PI * 0.4;
          bar(a, 'metal', V(-0.03, 0, 0), V(-0.02, Math.cos(t) * R, Math.sin(t) * R), 0.008);
        }
        for (const o of [-1, 1]) bar(g, 'belt', V(-0.12 + o * 0.046, y, zo + 0.1), V(-0.12 + o * 0.07, 0.42, zo + 0.1), 0.008);
        if (!two) {
          box(g, 'body', 0.06, 0.4, dz + 0.16, T(-0.12 - fw8 / 2 - 0.055, 0.92, 0.0), 0.02);
          for (let i = 0; i < cy; i++) box(g, 'dark', 0.066, 0.02, 0.2, T(-0.12 - fw8 / 2 - 0.055, 1.02, ZS[i]), 0.004);
        }
      } else if (s.zu == 3) {
        const m = Math.max(2, Math.min(4, cy)),
          x = two ? -0.75 : -0.12 - fw8 / 2 - 0.13,
          Zv = Array.from({ length: m }, (_, i) => (i - (m - 1) / 2) * Math.max(0.25, (dz - 0.1) / m)),
          R = 0.112;
        box(g, 'dark', 0.02, 0.03, Math.max(0.5, dz), T(x, 0.92 - R - 0.01, 0), 0.005);
        box(g, 'dark', 0.02, 0.03, Math.max(0.5, dz), T(x, 0.92 + R + 0.01, 0), 0.005);
        for (const z of Zv) {
          tor(g, 'dark', R, 0.012, T(x, 0.92, z, 0, H));
          helice9(g, L, 'raw', x, 0.92, z, R * 0.92, 5);
          cyl(g, 'steel', 0.03, 0.05, T(x - 0.035, 0.92, z, 0, 0, H), 0.03, 16);
          pipe(g, 'hv', [V(x - 0.06, 0.92, z), V(x - 0.07, 0.84, z), V(x, 0.79, z)], 0.006);
        }
      } else {
        each(g, (g, Zs) => {
          if (!Zs.length) return;
          const x = -0.12 - fw8 / 2 - 0.07,
            za = Zs[0] - 0.12,
            zb = Zs[Zs.length - 1] + 0.12;
          pipe(g, 'bleu', [V(x, 1.1, za), V(x, 1.1, (za + zb) / 2), V(x, 1.1, zb)], 0.013);
          for (const z of Zs)
            for (const o of [-0.07, 0.07]) {
              bar(g, 'gold', V(x, 1.1, z + o), V(x + 0.05, 1.06, z + o), 0.012, 0.006);
            }
        });
        const zz = dz / 2 + 0.13;
        cyl(g, 'white', 0.075, 0.24, T(-0.36, 0.74, zz), 0.075, 20);
        cyl(g, 'bleu', 0.077, 0.12, T(-0.36, 0.69, zz), 0.077, 20);
        cyl(g, 'red', 0.03, 0.03, T(-0.36, 0.875, zz), 0.03, 16);
        tor(g, 'steel', 0.078, 0.008, T(-0.36, 0.8, zz, H));
        if (!two) pipe(g, 'bleu', [V(-0.36, 0.86, zz), V(-0.4, 1.02, zz), V(-0.12 - fw8 / 2 - 0.07, 1.1, dz / 2 - 0.13)], 0.009);
      }
    }
    g = part('piston', 0, 0.74, 0, -0.24, 1.02, 0);
    if (x9) X9.piston(g);
    else if (rot)
      each(g, (g, Zs) => {
        Zs.forEach((z, n) => {
          const S0 = new THREE.Shape(),
            q = 0.245,
            o = (n * PI) / 3;
          for (let i = 0; i <= 36; i++) {
            const t = (i / 36) * 2 * PI,
              u = (((t % ((2 * PI) / 3)) + (2 * PI) / 3) % ((2 * PI) / 3)) - PI / 3,
              d = q * (0.93 + 0.07 * Math.abs(u / (PI / 3)) ** 3) * (1 - 0.11 * Math.cos(u * 1.5) ** 2),
              x = Math.cos(t + o) * d,
              y = Math.sin(t + o) * d;
            i ? S0.lineTo(x, y) : S0.moveTo(x, y);
          }
          const h0 = new THREE.Path();
          h0.absarc(0, 0, 0.085, 0, 2 * PI);
          S0.holes.push(h0);
          put(g, 'pal', ext(S0, 0.17), T(-0.12, 0.93, z));
          tor(g, 'gold', 0.088, 0.014, T(-0.12, 0.93, z + 0.086));
          for (let i = 0; i < 3; i++) {
            const a = o + (i * 2 * PI) / 3;
            cyl(g, 'dark', 0.012, 0.175, T(-0.12 + Math.cos(a) * q * 0.985, 0.93 + Math.sin(a) * q * 0.985, z, H), 0.012, 8);
            box(
              g,
              'dark',
              0.1,
              0.02,
              0.175,
              T(-0.12 + Math.cos(a + PI / 3) * q * 0.78, 0.93 + Math.sin(a + PI / 3) * q * 0.78, z, 0, 0, a + PI / 3 + H),
              0.004,
            );
          }
          bar(g, 'rod', V(-0.12, 0.93, z - 0.1), V(-0.12, 0.93, z + 0.1), 0.06);
        });
      });
    else
      each(g, (g, Zs, b9) => {
        Zs.forEach((z, i9) => {
          const u = -CR.fire[b9.j0 + i9],
            px = -Math.sin(u) * 0.14,
            py = 0.4 + Math.cos(u) * 0.14,
            yw = py + Math.sqrt(0.1681 - px * px),
            dy = yw - 0.95,
            ti = Math.asin(px / 0.41);
          if (s.kp == 1) ball(g, 'pal', -0.12, dy + 1.1 + (s.c - 5) * 0.011, z, pg * 0.86, 0.055, pg * 0.86);
          if (s.kp == 2) {
            cyl(g, 'dark', pg * 0.66, 0.008, T(-0.12, dy + 1.114 + (s.c - 5) * 0.011, z), pg * 0.66, 24);
            tor(g, 'pal', pg * 0.72, 0.014, T(-0.12, dy + 1.114 + (s.c - 5) * 0.011, z, H));
          }
          if (s.kp == 4) for (const y of [1.078, 1.046]) cyl(g, 'gold', pg + 0.007, 0.018, T(-0.12, dy + y, z), pg + 0.007, 26);
          s.kp == 3 ? cyl(g, 'pal', pg, 0.08, T(-0.12, dy + 1.06, z)) : cyl(g, 'pal', pg, 0.16, T(-0.12, dy + 1.02, z));
          if (s.kp == 3) for (const o of [-1, 1]) box(g, 'pal', pg * 0.5, 0.09, 0.02, T(-0.12, dy + 0.98, z + o * pg * 0.88), 0.006);
          cyl(g, 'pal', pg * 0.96, 0.012 + (s.c - 5) * 0.011, T(-0.12, dy + 1.105 + (s.c - 5) * 0.0055, z), pg * 0.55);
          for (const y of [1.075, 1.045, 1.015]) cyl(g, 'dark', pg + 0.004, 0.01, T(-0.12, dy + y, z));
          tor(g, 'glass', bo, 0.004, T(-0.12, dy + 1.03, z, H));
          const w = [0.026, 0.034, 0.019][s.bi];
          bar(g, 'rod', V(-0.12, yw, z), V(-0.12 + px, py, z), w);
          if (s.bi) box(g, 'rod', w * 3, 0.24, 0.02, T(-0.12 + px / 2, (yw + py) / 2, z, 0, 0, ti), 0.005);
          cyl(g, 'rod', 0.06, 0.042, T(-0.12 + px, py, z, H), 0.06, 20);
        });
      });
    /* culasse : soupapes latérales, culbuteurs, un arbre à cames, deux arbres, ou deux temps sans soupape */
    g = part('head', 0, 1.14, 0, 0.12, 1.25, 0);
    const hh = 0.19 - (s.c - 5) * 0.02;
    each(g, (g, Zs, b) => {
      const L = Zs.length ? Zs[Zs.length - 1] - Zs[0] + (two ? 0.4 : 0.5) : 0,
        zc = Zs.length ? (Zs[0] + Zs[Zs.length - 1]) / 2 : 0,
        y1 = 1.16 + hh;
      if (!L) return;
      if (x9) X9.head(g);
      else if (rot) {
        for (const z of [Zs[0] - 0.14, ...Zs.slice(1).map((z, i) => (z + Zs[i]) / 2), Zs[Zs.length - 1] + 0.14]) {
          put(g, 'body', ext(tro(1.3), 0.05), T(-0.12, 0.93, z));
          cyl(g, 'metal', 0.1, 0.06, T(-0.12, 0.93, z, H), 0.1, 20);
        }
      } else if (s.dt) {
        for (const z of Zs) {
          cyl(g, 'blk', br + 0.1, hh, T(-0.12, 1.16 + hh / 2, z), br + 0.06);
          for (let i = 0; i < 9; i++) box(g, 'blk', 0.02, 0.13, fz - 0.04, T(-0.12 + (i - 4) * 0.043, y1 + 0.05, z, 0, 0, -(i - 4) * 0.09), 0.006);
        }
      } else {
        box(g, 'blk', 0.54, hh, L + 0.02, T(-0.12, 1.16 + hh / 2, zc), 0.02);
        const K = s.kh;
        if (s.ds == 0 && !K) for (let i = 0; i < 5; i++) box(g, 'blk', 0.028, 0.15, L - 0.04, T(-0.32 + i * 0.1, 1.23 + hh, zc), 0.008);
        if (K == 1)
          for (const z of Zs) {
            ball(g, 'blk', -0.12, y1 - 0.01, z, 0.24, s.ds ? 0.09 : 0.17, Math.min(0.2, fz * 0.62));
            cyl(g, 'dark', 0.05, 0.02, T(-0.12, y1 + (s.ds ? 0.08 : 0.155), z), 0.05, 12);
            for (const o of [-1, 1]) cyl(g, 'chrome', 0.035, 0.06, T(-0.12 + o * 0.17, y1 + 0.06, z, 0, 0, -o * 0.7), 0.035, 6);
          }
        if (K == 2)
          for (let i = 0; i < 8; i++)
            box(
              g,
              'blk',
              s.ds ? 0.62 : 0.54,
              s.ds ? hh + 0.06 : 0.24,
              0.014,
              T(-0.12, s.ds ? 1.16 + hh / 2 : y1 + 0.11, zc - L / 2 + 0.04 + (i * (L - 0.08)) / 7),
              0.004,
            );
        if (K == 3)
          for (const o of [-1, 1]) {
            box(g, 'blk', 0.33, 0.045, L - 0.03, T(-0.12 + o * 0.125, y1 + 0.075, zc, 0, 0, -o * 0.55), 0.01);
            for (const z of Zs) cyl(g, 'gold', 0.026, 0.04, T(-0.12 + o * 0.16, y1 + 0.1, z, 0, 0, -o * 0.55), 0.026, 6);
          }
        if (K == 4) {
          box(g, 'steel', 0.6, 0.035, L + 0.06, T(-0.12, y1 + 0.012, zc), 0.01);
          for (const z of Zs)
            for (let i = 0; i < 8; i++)
              cyl(
                g,
                'gold',
                0.02,
                0.035,
                T(-0.12 + Math.cos(i * 0.785 + 0.39) * 0.22, y1 + 0.045, z + Math.sin(i * 0.785 + 0.39) * Math.min(0.2, fz * 0.55)),
                0.02,
                6,
              );
        }
        if (s.ds == 1) {
          box(g, 'body', 0.38, 0.15, L - 0.08, T(-0.12, y1 + 0.08, zc), 0.05);
          for (const z of Zs) {
            cyl(g, 'chrome', 0.035, 0.05, T(-0.22, y1 + 0.17, z), 0.035, 6);
            for (const o of [-0.05, 0.05]) bar(g, 'chrome', V(0.16, 0.66, z + o), V(0.12, y1 + 0.04, z + o), 0.016);
          }
        }
        if (s.ds > 1) {
          for (const x of s.ds == 2 ? [-0.12] : [-0.25, 0.01]) {
            cyl(g, 'body', s.ds == 2 ? 0.12 : 0.095, L - 0.02, T(x, y1 + 0.07, zc, H));
            for (const z of Zs) for (const o of [-0.1, 0.1]) cyl(g, 'gold', 0.014, 0.03, T(x, y1 + (s.ds == 2 ? 0.19 : 0.165), z + o), 0.014, 6);
            cyl(g, 'steel', 0.09, 0.03, T(x, y1 + 0.07, zc + L / 2 + 0.035, H), 0.09, 18);
          }
          box(g, 'body', 0.34, 0.8, 0.06, T(-0.12, y1 - 0.26, zc + L / 2 + 0.015), 0.025);
          if (s.kv)
            for (const x of s.ds == 2 ? [-0.12] : [-0.25, 0.01]) {
              cyl(g, 'gold', 0.105, 0.05, T(x, y1 + 0.07, zc + L / 2 + 0.08, H), 0.105, 24);
              for (let i = 0; i < 5; i++)
                box(
                  g,
                  'dark',
                  0.02,
                  0.055,
                  0.054,
                  T(x + Math.cos(i * 1.257) * 0.06, y1 + 0.07 + Math.sin(i * 1.257) * 0.06, zc + L / 2 + 0.082, 0, 0, i * 1.257 + H),
                  0.004,
                );
              cyl(g, 'dark', 0.03, 0.06, T(x, y1 + 0.07, zc + L / 2 + 0.1, H), 0.03, 8);
            }
          if (s.kv == 4)
            for (const z of Zs)
              for (const x of [-0.25, 0.01]) {
                cyl(g, 'dark', 0.05, 0.02, T(x, y1 + 0.15, z), 0.05, 18);
                cyl(g, 'copper', 0.044, 0.09, T(x, y1 + 0.205, z), 0.044, 18);
                for (const o of [-0.03, 0, 0.03]) tor(g, 'dark', 0.044, 0.004, T(x, y1 + 0.205 + o, z, H));
                cyl(g, 'steel', 0.05, 0.02, T(x, y1 + 0.26, z), 0.05, 18);
                pipe(g, 'cable', [V(x, y1 + 0.27, z), V(x + 0.05, y1 + 0.33, z + 0.03), V(-0.12, y1 + 0.34, z + 0.06)], 0.009);
              }
          if (s.kv == 4) {
            box(g, 'dark', 0.07, 0.03, L * 0.92, T(-0.12, y1 + 0.35, zc), 0.008);
            for (let i = 0; i < 4; i++) box(g, 'lampv', 0.012, 0.012, 0.012, T(-0.12, y1 + 0.37, zc - L * 0.3 + i * L * 0.2), 0.002);
          }
          if (s.kv == 3)
            for (const z of Zs) {
              cyl(g, 'bleu', 0.05, 0.1, T(-0.12, y1 + 0.2, z), 0.05, 18);
              tor(g, 'chrome', 0.05, 0.008, T(-0.12, y1 + 0.25, z, H));
            }
          if (s.kv == 2) {
            bar(g, 'steel', V(-0.12, y1 + 0.24, zc - L / 2 + 0.04), V(-0.12, y1 + 0.24, zc + L / 2 - 0.04), 0.022);
            for (const z of Zs) {
              cyl(g, 'red', 0.042, 0.11, T(-0.12, y1 + 0.27, z), 0.042, 16);
              cyl(g, 'gold', 0.02, 0.03, T(-0.12, y1 + 0.34, z), 0.02, 6);
            }
          }
        }
      }

      if (!rot)
        for (const x of [-0.33, 0.09])
          for (const z of [zc - L / 2 + 0.05, zc + L / 2 - 0.05]) cyl(g, 'dark', 0.03, 0.06, T(x, 1.18 + hh, z), 0.03, 6);
    });
    g = part('plug', 0, 1.55, 0, -0.17, 1.55, 0);
    if (x9) X9.plug(g);
    else
      each(g, (g, Zs) => {
        for (const z of Zs)
          if (s.ca == 1) {
            cyl(g, 'steel', 0.045, 0.2, T(-0.12, 1.47, z), 0.03);
            cyl(g, 'gold', 0.035, 0.05, T(-0.12, 1.6, z), 0.035, 6);
            bar(g, 'steel', V(-0.12, 1.6, z), V(0.04, 1.68, z), 0.014);
          } else {
            const K = s.ko,
              y0 = rot ? -0.13 : 0,
              L0 = [0.12, 0.19, 0.06, 0.12][K];
            cyl(g, K == 3 ? 'gold' : 'metal', 0.035, 0.12, T(-0.12, 1.42 + y0, z), 0.05, 6);
            cyl(g, 'paper', 0.03, L0, T(-0.12, 1.48 + y0 + L0 / 2, z));
            if (K == 1) for (let i = 0; i < 4; i++) cyl(g, 'paper', 0.042, 0.012, T(-0.12, 1.5 + y0 + i * 0.04, z));
            if (s.ka == 5) {
              cyl(g, 'copper', 0.07, 0.09, T(-0.12, 1.34 + y0, z), 0.07, 22);
              for (const o of [-0.03, 0.03]) tor(g, 'dark', 0.07, 0.006, T(-0.12, 1.34 + y0 + o, z, H));
              for (let i = 0; i < 6; i++)
                ball(g, 'lamp', -0.12 + Math.cos(i * 1.047) * 0.072, 1.34 + y0, z + Math.sin(i * 1.047) * 0.072, 0.011, 0.011, 0.011);
            }
            if (s.ka == 2) {
              cyl(g, 'metal', 0.03, 0.1, T(0.14, 1.2 + y0, z, 0, 0, -1.1), 0.042, 6);
              cyl(g, 'red', 0.042, 0.1, T(0.23, 1.245 + y0, z, 0, 0, -1.1));
              pipe(g, 'rubber', [V(0.27, 1.27 + y0, z), V(0.3, 1.45 + y0, z), V(0.05, 1.68 + y0, z)], 0.013);
            }
            cyl(g, s.al ? 'body2' : 'red', s.al ? 0.06 : 0.05, s.al ? 0.16 : 0.12, T(-0.12, 1.5 + y0 + L0, z));
          }
      });
    const q = (s.r - 3000) / 5000;
    g = part('carb', two ? 0 : 0.66, two ? 0.95 : 0.25, two ? -0.2 : 0, two ? -0.12 : 0.62, two ? (cf == 1 ? 1.35 : 1.05) : 0.92, 0);
    {
      const c =
          cf == 3
            ? grp(
                g,
                T(-0.12, 0.4, 0, 0, 0, -0.51)
                  .multiply(T(0, 0.42, 0, 0, 0, H))
                  .multiply(T(0, -0.92, 0)),
              )
            : two
              ? grp(g, T(-0.12, cf == 1 ? 0.78 : 0.5, 0, 0, 0, H).multiply(T(0, -0.92, 0)))
              : tl
                ? grp(g, RT)
                : g,
        zz = two ? Z(rows) : cy > 2 ? [ZS[0] + 0.17, ZS[cy - 1] - 0.17] : cy > 1 ? ZS : [0];
      for (const z of zz) {
        cyl(c, s.ca == 2 ? 'body' : 'copper', 0.065 + q * 0.05, 0.26, T(0.26, 0.92, z, 0, 0, H));
        if (s.ca == 1) {
          cyl(c, 'dark', 0.1 + q * 0.05, 0.2, T(0.46, 0.92, z, 0, 0, H));
        } else {
          const K = s.ki,
            r0 = (s.al ? 0.1 : 0.11) + q * 0.07,
            fl = s.al ? 'dark' : 'red';
          if (s.al) {
            cyl(c, 'raw', 0.08 + q * 0.05, 0.16, T(0.43, 0.92, z, 0, 0, H));
            cyl(c, 'body2', 0.025, 0.14, T(0.3, 1.05, z, 0, 0, -0.5));
          } else {
            box(c, 'metal', 0.2, 0.22, 0.2, T(0.44, 0.88, z));
            cyl(c, 'gold', 0.05, 0.04, T(0.44, 1.01, z));
          }
          if (!K) cyl(c, fl, r0, 0.16, T(0.62, 0.92, z, 0, 0, H));
          if (K == 1) {
            cyl(c, 'chrome', r0 * 1.25, 0.22, T(0.65, 0.92, z, 0, 0, H), 0.055, 26);
            tor(c, 'chrome', r0 * 1.25, 0.014, T(0.76, 0.92, z, 0, H));
          }
          if (K == 2) {
            pipe(c, 'copper', [V(0.52, 0.92, z), V(0.7, 0.94, z), V(0.82, 1.08, z), V(0.78, 1.28, z)], 0.05 + q * 0.02);
            cyl(c, fl, r0, 0.15, T(0.77, 1.36, z));
          }
          if (K == 3) {
            box(c, 'metal', 0.2, 0.2, 0.2, T(0.44, 1.12, z));
            cyl(c, 'copper', 0.05 + q * 0.04, 0.24, T(0.24, 1.06, z, 0, 0, H - 0.5));
            for (const y of [0.9, 1.13]) cyl(c, fl, r0 * 0.84, 0.15, T(0.62, y, z, 0, 0, H));
          }
          if (K == 4) {
            box(c, 'dark', 0.36, 0.4, Math.min(0.36, cy > 1 ? st * 1.02 : 0.36), T(0.74, 0.96, z), 0.06);
            cyl(c, 'rubber', 0.055, 0.22, T(0.72, 1.24, z, 0, 0, 0.5), 0.07);
            for (let i = 0; i < 4; i++) box(c, 'steel', 0.02, 0.3, 0.02, T(0.925, 0.96, z - 0.09 + i * 0.06), 0.004);
          }
        }
      }
      const za = zz[0],
        zb = zz[zz.length - 1];
      if (s.al) bar(c, 'gold', V(0.35, 1.13, za - 0.12), V(0.35, 1.13, zb + 0.12), 0.025);
      if (s.ca == 1) {
        box(c, 'steel', 0.24, 0.2, 0.26, T(0.5, 0.66, za - 0.05), 0.03);
        for (const z of zz) pipe(c, 'steel', [V(0.5, 0.78, za), V(0.42, 1.05, (za + z) / 2), V(0.2, 1.12, z), V(0.06, 1.14, z)], 0.012);
      }
      if (s.ca == 4) {
        const a9 = -1.1 + (s.hr ?? 5) * 0.22;
        cyl(c, 'white', 0.075, 0.02, T(0.56, 0.62, za - 0.1, H), 0.075, 24);
        bar(c, 'red', V(0.56, 0.62, za - 0.114), V(0.56 + Math.sin(a9) * 0.06, 0.62 + Math.cos(a9) * 0.06, za - 0.114), 0.007);
        if (s.hj > 0) {
          const y9 = s.hj == 2 ? 1.2 : 1.04;
          bar(c, 'bleu', V(0.34, y9, za - 0.14), V(0.34, y9, zb + 0.14), 0.026);
          for (const z of zz) {
            bar(c, 'steel', V(0.34, y9, z), V(s.hj == 2 ? 0.1 : 0.24, y9 - 0.07, z), 0.02);
            cyl(c, 'dark', 0.026, 0.05, T(0.34, y9 + 0.035, z), 0.026, 12);
          }
        }
      }
      if (s.ca > 2 && !(s.ca == 4 && s.hj > 0)) {
        const q = s.ca == 4 ? 'bleu' : 'body';
        cyl(c, 'raw', 0.1, 0.07, T(0.56, 0.62, za - 0.04, H), 0.1, 26);
        cyl(c, q, 0.06, 0.09, T(0.56, 0.62, za - 0.04, H), 0.06, 20);
        for (const z of zz) pipe(c, q, [V(0.5, 0.66, za - 0.02), V(0.42, 0.78, (za + z) / 2), V(0.3, 1.0, z)], 0.013);
      }
      if (s.ca == 2) pipe(c, 'body', [V(0.44, 0.76, za), V(0.5, 0.6, za - 0.1), V(0.62, 0.55, za - 0.2)], 0.02);
    }
    if (s.n > 1) {
      g = part('box', 0.5, -0.05, 0, 0.72, 0.32, 0);
      const bw = 0.22 + s.n * 0.1;
      box(g, 'blk', bw, 0.26, dz - 0.06, T(0.42 + bw / 2, 0.25, 0), 0.05);
      for (let i = 0; i < s.n; i++) {
        const k = s.e ** (s.n - 1 - i),
          r1 = Math.min(0.17, 0.055 + 0.028 * k),
          x = 0.47 + i * 0.1;
        cyl(g, 'steel', r1, 0.06, T(x, 0.42, 0.07, 0, 0, H), r1, 20);
        for (let t = 0; t < 10; t++)
          box(
            g,
            'steel',
            0.055,
            0.03,
            0.03,
            T(x, 0.42 + Math.cos(t * 0.628) * (r1 + 0.006), 0.07 + Math.sin(t * 0.628) * (r1 + 0.006), t * 0.628),
            0.004,
          );
        const r2 = Math.max(0.04, 0.2 - r1);
        cyl(g, 'copper', r2, 0.055, T(x, 0.42, 0.07 - r1 - r2, 0, 0, H), r2, 16);
      }
      if (s.kx == 1)
        for (let i = 0; i < s.n; i++)
          for (let j = 0; j < 4; j++)
            box(g, 'dark', 0.03, 0.03, 0.03, T(0.515 + i * 0.1, 0.42 + Math.cos(j * H) * 0.05, 0.07 + Math.sin(j * H) * 0.05), 0.004);
      if (s.kx == 2) for (let i = 0; i < s.n; i++) tor(g, 'gold', 0.07, 0.014, T(0.52 + i * 0.1, 0.42, 0.07, 0, H));
      if (s.kx == 4) for (let i = 0; i < s.n; i++) tor(g, 'bleu', 0.078, 0.018, T(0.52 + i * 0.1, 0.42, 0.07, 0, H));
      if (s.kx == 5)
        for (let i = 0; i < s.n; i++)
          for (let j = 0; j < 9; j++)
            box(
              g,
              'chrome',
              0.062,
              0.014,
              0.03,
              T(0.52 + i * 0.1, 0.42 + Math.cos(j * 0.698) * 0.078, 0.07 + Math.sin(j * 0.698) * 0.078, -j * 0.698 + H, 0.5, 0),
              0.003,
            );
      if (s.kx == 3) {
        for (const [x, z] of [
          [0.55, 0.07],
          [0.55, -0.14],
        ])
          for (const o of [-1, 1]) cyl(g, 'steel', o > 0 ? 0.14 : 0.03, 0.07, T(x + o * 0.05, 0.52, z, 0, 0, H), o > 0 ? 0.03 : 0.14, 22);
        for (const y of [0.66, 0.38]) box(g, 'rubber', 0.035, 0.025, 0.24, T(0.55, y, -0.035), 0.006);
      }
      bar(g, 'crk', V(0.4, 0.42, 0.07), V(0.42 + bw + 0.04, 0.42, 0.07), 0.022);
      for (let i = 0; i < 3; i++) cyl(g, 'dark', 0.025, 0.03, T(0.42 + i * 0.1, 0.32 + (i % 2) * 0.12, dz / 2 - 0.02, H), 0.025, 6);
      bar(g, 'metal', V(0.6, 0.3, dz / 2 - 0.03), V(0.6, 0.3, dz / 2 + 0.09), 0.025);
      bar(g, 'metal', V(0.6, 0.3, dz / 2 + 0.09), V(0.74, 0.24, dz / 2 + 0.09), 0.02);
    }
    /* allumage : le repère tourne avec l'avance */
    const cz = dz / 2 + 0.07;
    g = part('cover', 0, 0, 0.62, -0.12, 0.4, cz);
    cyl(g, 'body', 0.31, 0.09, T(-0.12, 0.4, cz, H));
    cyl(g, 'metal', 0.1, 0.05, T(-0.12, 0.4, cz + 0.07, H));
    if (s.ka == 1) {
      box(g, 'dark', 0.26, 0.2, 0.14, T(-0.52, 0.5, cz - 0.06), 0.02);
      for (const x of [-0.59, -0.45]) cyl(g, 'gold', 0.022, 0.04, T(x, 0.62, cz - 0.06));
      cyl(g, 'copper', 0.055, 0.16, T(0.24, 0.74, cz - 0.1, 0, 0, H));
      pipe(g, 'cable', [V(-0.45, 0.64, cz - 0.06), V(-0.1, 0.8, cz), V(0.16, 0.74, cz - 0.1)], 0.013);
    }
    if (s.ka == 2)
      for (const o of [-1, 1]) {
        cyl(g, 'chrome', 0.07, 0.07, T(-0.12 + o * 0.15, 0.52, cz + 0.07, H));
        pipe(g, 'red', [V(-0.12 + o * 0.15, 0.52, cz + 0.1), V(-0.12 + o * 0.2, 0.72, cz + 0.08), V(-0.12 + o * 0.08, 0.92, cz - 0.1)], 0.013);
      }
    if (s.ka == 3)
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094;
        cyl(g, 'copper', 0.028, 0.13, T(-0.12 + Math.cos(a) * 0.13, 0.4 + Math.sin(a) * 0.13, cz + 0.075, 0, 0, a), 0.028, 10);
        ball(g, 'steel', -0.12 + Math.cos(a + 0.75) * 0.16, 0.4 + Math.sin(a + 0.75) * 0.16, cz + 0.07, 0.042, 0.042, 0.03);
      }
    if (s.ka == 4) {
      cyl(g, 'dark', 0.27, 0.02, T(-0.12, 0.4, cz + 0.05, H), 0.27, 28);
      box(g, 'body2', 0.2, 0.13, 0.07, T(0.24, 0.62, cz - 0.02), 0.015);
      for (let i = 0; i < 4; i++) box(g, 'gold', 0.02, 0.03, 0.02, T(0.17 + i * 0.045, 0.7, cz - 0.02), 0.003);
      pipe(g, 'cable', [V(0.2, 0.56, cz), V(0.06, 0.52, cz + 0.05), V(-0.04, 0.46, cz + 0.06)], 0.014);
    }
    if (s.kw) {
      const x = -0.56,
        y = 0.86,
        z = cz - 0.02;
      box(g, 'raw', 0.3, 0.22, 0.07, T(x, y, z), 0.012);
      for (let i = 0; i < 6; i++) box(g, 'raw', 0.012, 0.2, 0.1, T(x - 0.125 + i * 0.05, y, z), 0.003);
      for (let i = 0; i < s.kw; i++) box(g, 'lamp', 0.022, 0.022, 0.012, T(x - 0.09 + i * 0.05, y - 0.075, z + 0.052), 0.003);
      for (let i = 0; i < 4; i++)
        pipe(
          g,
          i % 2 ? 'cable' : 'red',
          [V(x + 0.08 + i * 0.018, y - 0.11, z), V(x + 0.16 + i * 0.02, y - 0.26, z + 0.03), V(-0.3 + i * 0.03, 0.52, cz + 0.04)],
          0.009,
        );
    }
    for (let i = 0; i < 6; i++)
      cyl(g, 'dark', 0.02, 0.03, T(-0.12 + Math.cos((i * PI) / 3) * 0.25, 0.4 + Math.sin((i * PI) / 3) * 0.25, cz + 0.055, H), 0.02, 6);
    {
      const an = H + (5 - s.av) * 0.14;
      for (let i = 0; i <= 10; i++) {
        const u = H + (5 - i) * 0.14;
        box(g, 'white', 0.008, i % 5 ? 0.025 : 0.045, 0.006, T(-0.12 + Math.cos(u) * 0.2, 0.4 + Math.sin(u) * 0.2, cz + 0.048, 0, 0, u - H), 0.001);
      }
      bar(g, 'red', V(-0.12, 0.4, cz + 0.1), V(-0.12 + Math.cos(an) * 0.19, 0.4 + Math.sin(an) * 0.19, cz + 0.07), 0.014);
    }
    const sz = -dz / 2 - 0.08;
    g = part('sprocket', 0.3, -0.02, -0.6, 0.4, 0.36, sz);
    const w = grp(g, T(0.24, 0.36, sz)),
      sr = Math.max(0.08, 0.27 - s.g * 0.0095);
    E.wheel = w;
    if (s.kg == 4 || s.kg == 7) {
      cyl(g, 'blk', 0.13, 0.2, T(0.24, 0.36, sz));
      cyl(g, 'blk', 0.06, 0.5, T(-0.06, 0.36, sz - 0.04, 0, 0, H));
      for (const x of [-0.02, -0.24]) box(g, 'steel', 0.07, 0.13, 0.13, T(x - 0.06, 0.36, sz - 0.04), 0.02);
    } else if (s.kg == 1 || s.kg == 6 || s.kg == 6) {
      cyl(w, 'steel', sr, 0.1, T(0, 0, 0, H), sr, 28);
      for (const o of [-1, 1]) cyl(w, 'dark', sr + 0.025, 0.012, T(0, 0, o * 0.055, H), sr + 0.025, 28);
      tor(w, 'rubber', sr + 0.005, 0.022, T(0, 0, 0));
    } else cyl(w, s.kg == 3 ? 'gold' : s.kg == 2 || s.kg == 5 ? 'steel' : 'dark', sr, s.kg == 2 ? 0.022 : 0.05, T(0, 0, 0, H));
    if (s.kg == 2)
      for (let i = 0; i < 5; i++)
        cyl(w, 'dark', sr * 0.2, 0.026, T(Math.cos(i * 1.257) * sr * 0.58, Math.sin(i * 1.257) * sr * 0.58, 0, H), sr * 0.2, 12);
    if (s.kg != 4 && s.kg != 1)
      for (let i = 0; i < 12; i++)
        box(
          w,
          s.kg == 3 ? 'gold' : s.kg == 2 || s.kg == 5 ? 'steel' : 'dark',
          0.04,
          0.05,
          s.kg == 2 ? 0.02 : 0.045,
          T(Math.cos((i * PI) / 6) * (sr + 0.01), Math.sin((i * PI) / 6) * (sr + 0.01), 0, 0, 0, (i * PI) / 6),
          0.006,
        );
    cyl(w, 'metal', 0.05, 0.09, T(0, 0, 0, H));
    g = part('exhaust', -0.66, 0.1, 0, -0.66, 0.5, 0);
    const EXR = s.ks == 2 ? 'tita' : 'copper';
    const er = 0.038 + q * 0.028 - (cy > 1 ? 0.008 : 0);
    if (two) {
      for (const b of banks) {
        const qg = grp(g, T(-0.12, 0.4, 0, 0, 0, b.a).multiply(T(0.12, -0.4, 0))),
          k = 1;
        for (const z of b.z) {
          const sd = cf == 1 ? b.sg : b.sg;
          pipe(
            qg,
            EXR,
            cf != 2
              ? [V(-0.12 + sd * 0.24, 0.9, z), V(-0.12 + sd * 0.42, 0.84, z), V(-0.12 + sd * 0.46, 0.62, z), V(-0.12 + sd * 0.34, 0.38, z + 0.06)]
              : [V(-0.12 + sd * 0.24, 0.92, z), V(-0.12 + sd * 0.4, 0.86, z), V(-0.12 + sd * 0.44, 0.62, z + 0.05)],
            er,
          );
          cyl(qg, 'metal', 0.075, 0.05, T(-0.12 + sd * 0.26, 0.9, z, 0, 0, H));
        }
      }
      bar(g, EXR, V(-0.5, 0.14, -dz / 2), V(-0.5, 0.14, dz / 2 + 0.1), er * 1.35);
    } else
      for (const z of ZS) {
        const K = EXV ? 0 : s.ke,
          zo = Math.max(0.42, dz / 2 + 0.16),
          A = [PT(V(-0.36, 0.86, z)), PT(V(-0.54, 0.86, z))];
        pipe(
          g,
          EXR,
          K == 1
            ? [...A, V(-0.68, 0.6, z), V(-0.78, 0.36, z)]
            : K == 4
              ? [...A, V(-0.6, 0.92, z * 0.5 + zo * 0.5), V(-0.4, 0.98, zo), V(-0.05, 1.0, zo + 0.02)]
              : [...A, V(-0.66, 0.62, z * 0.8), V(-0.66, 0.3, z * 0.4 + 0.08), V(-0.52, 0.12, 0.36)],
          er * (s.dt == 1 ? 0.85 : K == 1 ? 1.15 : 1),
        );
        const m = PT(V(-0.4, 0.86, z));
        cyl(g, 'metal', 0.09, 0.06, T(m.x, m.y, m.z, 0, 0, H + tl));
        if (K == 1) cyl(g, 'dark', er * 1.1, 0.02, T(-0.782, 0.345, z, 0, 0, -0.35));
      }
    if (EXV) {
      if (two) bar(g, EXR, V(-0.5, 0.14, dz / 2 + 0.1), V(-0.52, 0.12, 0.36), er * 1.2);
    } else {
      const K = s.ke,
        zo = Math.max(0.42, dz / 2 + 0.16),
        y = two ? 0.14 : 0.12,
        z = two ? dz / 2 + 0.12 : 0.36,
        x = two ? -0.36 : -0.38;
      if (K == 0 && s.dt != 1) cyl(g, s.ks == 2 ? 'tita' : 'chrome', er * 1.7, 0.24, T(x, y, z, 0, 0, H), er * 1.7, 18);
      if (K == 2) {
        cyl(g, s.ks == 2 ? 'tita' : 'chrome', er * 2.6, 0.56, T(x + 0.16, y, z, 0, 0, H), er * 2.6, 22);
        for (const o of [-0.2, 0.2]) tor(g, 'dark', er * 2.62, 0.012, T(x + 0.16 + o, y, z, 0, H));
        cyl(g, 'dark', er * 0.9, 0.06, T(x + 0.46, y, z, 0, 0, H));
      }
      if (K == 3) {
        cyl(g, s.ks == 2 ? 'tita' : 'chrome', er * 3.2, 0.46, T(x + 0.12, y, z, 0, 0, H), er * 0.95, 24);
        cyl(g, 'dark', er * 3, 0.012, T(x + 0.355, y, z, 0, 0, H), er * 3, 24);
      }
      if (K == 4 && !two) {
        cyl(g, s.ks == 2 ? 'tita' : 'chrome', er * 2.1, 0.5, T(0.12, 1.0, zo + 0.02, 0, 0, H), er * 2.1, 20);
        for (let i = 0; i < 6; i++) box(g, 'dark', 0.045, 0.012, 0.015, T(-0.06 + i * 0.07, 1.0 + er * 1.2, zo + 0.02 + er * 1.75), 0.003);
        cyl(g, 'dark', er * 0.8, 0.04, T(0.38, 1.0, zo + 0.02, 0, 0, H));
      }
    }
    if (s.ks == 1) {
      const y = two ? 0.14 : 0.13,
        z = two ? dz / 2 + 0.12 : 0.36,
        x = two ? -0.62 : -0.6;
      cyl(g, 'steel', er * 2.7, 0.2, T(x, y, z, 0, 0, H), er * 2.7, 20);
      cyl(g, 'steel', er * 2.7, 0.07, T(x + 0.13, y, z, 0, 0, H), er * 1.2, 20);
      cyl(g, 'steel', er * 1.2, 0.07, T(x - 0.13, y, z, 0, 0, H), er * 2.7, 20);
      for (const o of [-0.06, 0.06]) tor(g, 'gold', er * 2.72, 0.009, T(x + o, y, z, 0, H));
    }
    if (s.dt == 1 && !s.ke && !EXV) {
      cyl(g, 'steel', er * 1.2, 0.24, T(-0.42, 0.1, 0.42, 0, 0, H), er * 3.4);
      cyl(g, 'steel', er * 3.4, 0.16, T(-0.22, 0.1, 0.42, 0, 0, H));
      cyl(g, 'steel', er * 3.4, 0.22, T(-0.03, 0.1, 0.42, 0, 0, H), er * 1);
    }
    if (s.ro) {
      g = part('rad', -0.85, -0.1, 0.1, -0.95, 0.75, 0);
      const rw = Math.max(0.5, dz * 0.9);
      radia9(g, s, (E.hel ??= []), (E.vol ??= []), -0.95, 0.74, 0.56, rw, 1, 1);
      const rh = s.wo == 1 ? 0.05 : 0.032;
      pipe(g, 'rubber', [V(-0.92, 0.44, 0.1), V(-0.72, 0.34, 0.16), V(-0.45, 0.42, 0.1)], rh);
      {
        const yh = two ? 1.12 : 1.24,
          xh = two ? -0.42 : -0.36,
          zh = two ? 0 : ZS[0];
        pipe(g, 'rubber', [V(-0.94, 1.05, -0.06), V(-0.8, 1.17, -0.06 + (zh + 0.06) * 0.3), V(-0.6, yh + 0.02, zh * 0.8), V(xh, yh, zh)], rh * 1.05);
        bar(g, 'metal', V(xh - 0.07, yh, zh), V(xh + 0.08, yh, zh), rh * 1.35);
        tor(g, 'chrome', rh * 1.15, 0.006, T(xh - 0.09, yh, zh, 0, H));
      }
      if (s.wo == 1) tor(g, 'chrome', rh * 1.05, 0.006, T(-0.72, 0.34, 0.16, 0, H));
      else {
        const [m, R] = [['metal', 0.06], 0, ['dark', 0.055], ['gold', 0.085]][s.wo];
        cyl(g, m, R, 0.07, T(-0.62, 0.36, 0.17, H), R, 24);
        if (s.wo == 0) {
          cyl(g, 'steel', 0.05, 0.018, T(-0.62, 0.36, 0.225, H), 0.05, 22);
          tor(g, 'belt', 0.05, 0.008, T(-0.62, 0.36, 0.225));
        } else if (s.wo == 2) {
          cyl(g, 'raw', 0.045, 0.1, T(-0.62, 0.36, 0.25, H), 0.045, 20);
          for (let i = 0; i < 8; i++)
            box(
              g,
              'dark',
              0.008,
              0.012,
              0.09,
              T(-0.62 + Math.cos(i * 0.785) * 0.047, 0.36 + Math.sin(i * 0.785) * 0.047, 0.25, 0, 0, i * 0.785),
              0.001,
            );
          pipe(g, 'hv', [V(-0.62, 0.4, 0.3), V(-0.55, 0.52, 0.3), V(-0.42, 0.5, 0.22)], 0.009);
        } else {
          tor(g, 'gold', 0.085, 0.03, T(-0.62, 0.36, 0.17));
          cyl(g, 'chrome', 0.03, 0.05, T(-0.62, 0.36, 0.22, H), 0.03, 18);
          for (let i = 0; i < 6; i++)
            cyl(g, 'steel', 0.009, 0.02, T(-0.62 + Math.cos(i * 1.047) * 0.062, 0.36 + Math.sin(i * 1.047) * 0.062, 0.21, H), 0.009, 6);
        }
      }
    }
    if (s.tu > 0) {
      const k = 0.8 + s.tu * 0.35,
        tz = -dz / 2 - 0.02;
      g = part('turbo', -1, 0.75, 0.3, -0.62, 0.8, tz);
      if (s.kb == 1) {
        box(g, 'metal', 0.46 * k, 0.26 * k, 0.3, T(-0.66, 0.74, tz + 0.04), 0.08);
        for (let i = 0; i < 7; i++) box(g, 'metal', 0.02, 0.28 * k, 0.3, T(-0.66 + (i - 3) * 0.06 * k, 0.74, tz + 0.04), 0.005);
        for (const o of [-0.1, 0.1]) cyl(g, 'steel', 0.085 * k, 0.06, T(-0.66 + o * k, 0.74, tz - 0.15, H), 0.085 * k, 22);
        box(g, 'rubber', 0.5, 0.022, 0.04, T(-0.42, 0.66, tz - 0.16, 0, 0, -0.35), 0.004);
        box(g, 'rubber', 0.5, 0.022, 0.04, T(-0.4, 0.82, tz - 0.16, 0, 0, -0.35), 0.004);
      } else
        for (const [ox, oy, oz, kk] of s.kb == 3
          ? [
              [0, 0.06, 0, 0.82],
              [0.02, -0.34, 0, 0.82],
            ]
          : [[0, 0, 0, 1]]) {
          const k0 = k;
          {
            const k = k0 * kk,
              X = -0.66 + ox,
              Y = 0.72 + oy,
              Z9 = tz + oz;
            tor(g, 'blk', 0.13 * k, 0.06 * k, T(X, Y, Z9));
            if (s.kb == 4) {
              cyl(g, 'hv', 0.085 * k, 0.13, T(X, Y, Z9 - 0.14, H), 0.085 * k, 24);
              for (let i = 0; i < 10; i++)
                box(
                  g,
                  'dark',
                  0.012,
                  0.02,
                  0.11,
                  T(X + Math.cos(i * 0.628) * 0.088 * k, Y + Math.sin(i * 0.628) * 0.088 * k, Z9 - 0.14, 0, 0, i * 0.628),
                  0.002,
                );
              pipe(
                g,
                'hv',
                [V(X, Y + 0.085 * k, Z9 - 0.15), V(X + 0.1, Y + 0.3, Z9 - 0.12), V(X + 0.4, Y + 0.3, Z9 + 0.08), V(X + 0.62, Y + 0.05, Z9 + 0.1)],
                0.016,
              );
            }
            cyl(g, 'blk', 0.12 * k, 0.1, T(X, Y, Z9, H));
            cyl(g, 'dark', 0.055 * k, 0.02, T(X, Y, Z9 - 0.07, H));
            cyl(g, 'copper', 0.11 * k, 0.11, T(X, Y, Z9 + 0.14, H));
            if (s.kb == 2) {
              cyl(g, 'gold', 0.055, 0.1, T(X - 0.16, Y + 0.16, Z9 - 0.02, 0, 0, 0.6), 0.055, 18);
              bar(g, 'chrome', V(X - 0.13, Y + 0.11, Z9 - 0.02), V(X - 0.02, Y - 0.1, Z9 - 0.06), 0.012);
              for (let i = 0; i < 8; i++)
                box(
                  g,
                  'chrome',
                  0.012,
                  0.05 * k,
                  0.02,
                  T(X + Math.cos(i * 0.785) * 0.085 * k, Y + Math.sin(i * 0.785) * 0.085 * k, Z9 - 0.07, 0, 0, i * 0.785 + 0.7),
                  0.002,
                );
            }
          }
        }
      if (s.kr) {
        const w = s.kr == 1 ? 0.62 : 0.36,
          h = s.kr == 1 ? 0.2 : 0.15,
          y = 1.36,
          z = tz - 0.07;
        box(g, 'steel', w, h, 0.09, T(-0.14, y, z), 0.01);
        for (let i = 0; i < 9; i++) box(g, 'dark', w - 0.05, 0.007, 0.096, T(-0.14, y - h / 2 + 0.02 + (i * (h - 0.04)) / 8, z), 0.002);
        for (const o of [-1, 1]) box(g, s.kr == 1 ? 'metal' : 'bleu', 0.06, h + 0.03, 0.11, T(-0.14 + o * (w / 2 + 0.02), y, z), 0.02);
        if (s.kr == 2)
          for (const o of [-1, 1])
            pipe(
              g,
              'bleu',
              [V(-0.14 + o * (w / 2 + 0.02), y + h / 2, z), V(-0.14 + o * (w / 2 + 0.1), y + 0.2, z + 0.06), V(-0.14 + o * 0.3, y + 0.1, z + 0.2)],
              0.02,
            );
      }
      pipe(g, 'steel', [V(-0.66, 0.72 + 0.16 * k, tz), V(-0.4, 1.2, tz - 0.06), V(0.1, 1.24, tz - 0.04), V(0.42, 0.98, tz + 0.1)], 0.045);
    }
    if (s.hy > 0) {
      const hm = s.hm | 0,
        L = 0.1 + s.hy * 0.028,
        z = dz / 2 + 0.2,
        rh = 0.2 + s.hy * 0.012;
      g = part('elec', -0.8, -0.05, 0.85, -0.12, 0.4, z + L);
      const mot9 = (x, y, z0, q, l9, m) => {
        cyl(g, m, q, l9, T(x, y, z0 + l9 / 2, H), q, 30);
        for (let i = 0; i < 10; i++)
          box(
            g,
            'dark',
            0.02,
            0.05,
            l9 * 0.9,
            T(x + Math.cos(i * 0.628) * (q + 0.01), y + Math.sin(i * 0.628) * (q + 0.01), z0 + l9 / 2, 0, 0, i * 0.628),
            0.004,
          );
      };
      mot9(-0.12, 0.4, z, rh, L, 'body2');
      if (!hm || hm == 3)
        for (const o of [-0.04, 0.04])
          pipe(g, 'cable', [V(-0.12 + o, 0.6, z + L * 0.6), V(0.1 + o, 0.8, z + L * 0.5), V(0.35 + o, 0.62, z), V(0.4 + o, 0.5, z - 0.15)], 0.018);
      /* en série : la génératrice en bout de vilebrequin, et un second moteur, seul à entraîner les roues, relié par deux gros câbles */
      if (hm == 1) {
        cyl(g, 'copper', rh * 0.82, 0.03, T(-0.12, 0.4, z + L + 0.012, H), rh * 0.82, 30);
        cyl(g, 'dark', rh * 0.4, 0.04, T(-0.12, 0.4, z + L + 0.02, H), rh * 0.4, 24);
        const xm = 0.62,
          q = 0.17 + s.hy * 0.009,
          l9 = 0.24 + s.hy * 0.02,
          zm = -l9 / 2;
        mot9(xm, 0.3, zm, q, l9, 'hv');
        for (const o of [-1, 1]) tor(g, 'steel', q, 0.016, T(xm, 0.3, zm + ((o + 1) / 2) * l9));
        cyl(g, 'steel', 0.035, l9 + 0.22, T(xm, 0.3, 0, H), 0.035, 14);
        cyl(g, 'gold', 0.1, 0.04, T(xm, 0.3, zm - 0.08, H), 0.1, 24);
        for (const o of [-1, 1])
          pipe(
            g,
            'hv',
            [
              V(-0.12 + o * 0.05, 0.4 + rh, z + L * 0.5),
              V(0.12 + o * 0.05, 0.84, z + L * 0.3),
              V(xm - 0.06 + o * 0.05, 0.74, z * 0.5),
              V(xm + o * 0.05, 0.3 + q, 0),
            ],
            0.024,
          );
      }
      /* à dérivation : le train épicycloïdal, au bout, mélange les deux forces */
      if (hm == 2) {
        const zp = z + L + 0.06,
          rp = rh * 0.95;
        tor(g, 'steel', rp, 0.034, T(-0.12, 0.4, zp));
        for (let i = 0; i < 24; i++)
          box(
            g,
            'dark',
            0.02,
            0.018,
            0.05,
            T(-0.12 + Math.cos(i * 0.2618) * (rp - 0.03), 0.4 + Math.sin(i * 0.2618) * (rp - 0.03), zp, 0, 0, i * 0.2618),
            0.003,
          );
        cyl(g, 'gold', rp * 0.3, 0.06, T(-0.12, 0.4, zp, H), rp * 0.3, 22);
        for (let i = 0; i < 4; i++) {
          const a = i * H + 0.4;
          cyl(g, 'chrome', rp * 0.27, 0.05, T(-0.12 + Math.cos(a) * rp * 0.58, 0.4 + Math.sin(a) * rp * 0.58, zp, H), rp * 0.27, 20);
          cyl(g, 'dark', rp * 0.09, 0.07, T(-0.12 + Math.cos(a) * rp * 0.58, 0.4 + Math.sin(a) * rp * 0.58, zp, H), rp * 0.09, 12);
        }
        for (let i = 0; i < 4; i++)
          bar(
            g,
            'steel',
            V(-0.12, 0.4, zp + 0.04),
            V(-0.12 + Math.cos(i * H + 0.4) * rp * 0.58, 0.4 + Math.sin(i * H + 0.4) * rp * 0.58, zp + 0.04),
            0.02,
          );
        for (const o of [-0.04, 0.04])
          pipe(
            g,
            'cable',
            [V(-0.12 + o, 0.4 + rh, z + L * 0.5), V(0.1 + o, 0.84, z + L * 0.4), V(0.38 + o, 0.62, z), V(0.42 + o, 0.5, z - 0.15)],
            0.02,
          );
      }
      /* rechargeable : le gros coffre de cellules et sa prise */
      if (hm == 3 && !INV) {
        const w9 = 0.4 + s.hy * 0.03,
          x9 = -0.12,
          z9 = z + L + 0.34;
        box(g, 'dark', w9 + 0.06, 0.05, 0.42, T(x9, 0.05, z9), 0.01);
        modules(g, { eb: 1 }, 6, x9, 0.08, z9, w9, 0.24, 0.38);
        box(g, 'hv', w9 + 0.07, 0.025, 0.43, T(x9, 0.33, z9), 0.004);
        cyl(g, 'dark', 0.06, 0.07, T(x9 + w9 * 0.3, 0.2, z9 + 0.23, H), 0.06, 22);
        tor(g, 'hv', 0.06, 0.01, T(x9 + w9 * 0.3, 0.2, z9 + 0.265));
        for (let i = 0; i < 5; i++)
          cyl(g, 'gold', 0.009, 0.02, T(x9 + w9 * 0.3 + Math.cos(i * 1.257) * 0.03, 0.2 + Math.sin(i * 1.257) * 0.03, z9 + 0.268, H), 0.009, 8);
        pipe(g, 'hv', [V(x9 - 0.1, 0.33, z9 - 0.1), V(x9 - 0.12, 0.5, z9 - 0.22), V(-0.12, 0.4 + rh * 0.8, z + L * 0.7)], 0.02);
      }
    }
    OWN = 0;
    return E;
  }

  /* ---------- véhicules : la forme suit les réglages ---------- */
  const TS = (x, y, z, a, b, c, rx = 0, ry = 0, rz = 0) =>
    new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(a, b, c));
  const ball = (G, role, x, y, z, a, b, c, rz = 0) =>
    role == 'glass' && FEL && !SANSU && b > 0.04 && Math.abs(b / c - 1) < 0.3
      ? optU(G, T(x + a * 0.95, y, z, 0, 0, rz), ((b + c) / 2) * 1.04)
      : put(G, role, new THREE.SphereGeometry(1, 24, 16), TS(x, y, z, a, b, c, 0, 0, rz));
  /* la recette se voit : carbone et trempe colorent l'acier, silicium et fonte changent le bloc, soufre et noir de carbone la gomme */
  mats.frmc.userData.u.lv.value = 6;
  function tint(s) {
    tint0(s);
    const m = mats,
      k = s.kt | 0;
    if (k == 1) {
      m.crk.color.set(0x4a5560);
      m.crk.roughness = 0.5;
    }
    if (k == 2) {
      m.pal.color.set(0xf4f7f8);
      m.pal.roughness = 0.06;
    }
    if (k == 3) {
      m.pal.color.set(0xe9dcc0);
      m.pal.roughness = 0.8;
    }
    if (k == 4) {
      m.pal.color.set(0x1b1d22);
      m.pal.roughness = 0.2;
      m.crk.color.set(0x23262c);
      m.crk.roughness = 0.22;
    }
  }
  function tint0(s) {
    const m = mats,
      C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), cl(k, 0, 1));
    m.crk.color.copy(C(0xc3c9cd, 0x565d66, (s.a - 0.1) / 1.3));
    const q = s.q;
    if (q > 1)
      m.crk.color.lerp(
        q < 3.4 ? C(0xb9b6a8, 0xd2a64a, (q - 1) / 2.4) : q < 5.6 ? C(0xd2a64a, 0x7a4a86, (q - 3.4) / 2.2) : C(0x7a4a86, 0x2f62b8, (q - 5.6) / 2.4),
        0.62,
      );
    m.crk.roughness = 0.42 - s.a * 0.16;
    if (s.ml) {
      m.crk.color.set([0, 0xaeb4b8, 0x4a5f8c, 0x5b5853, 0x8a7f74, 0xb7a58e][s.ml]);
      m.crk.roughness = [0, 0.5, 0.24, 0.78, 0.3, 0.34][s.ml];
    }
    m.pal.color.copy(C(0xf0f2f3, 0x7f8486, (s.si - 2) / 18));
    m.pal.roughness = 0.2 + s.si * 0.028;
    if (s.mi) {
      m.pal.color.set([0, 0xf2f4f5, 0x55524e, 0xa9afb2, 0x7c8890, 0xc4b88a][s.mi]);
      m.pal.roughness = [0, 0.24, 0.8, 0.55, 0.3, 0.6][s.mi];
    }
    const u = m.blk.userData.u;
    m.rod.color.set([0x8f979d, 0xe3e6e8, 0x9a8f7e][s.bi | 0]);
    m.rod.roughness = [0.4, 0.5, 0.22][s.bi | 0];
    if (s.mb === 2) {
      u.c1.value.set(0xb9ad7c);
      u.c0.value.set(0x86794f);
      m.blk.roughness = 0.62;
    } else if (s.mb === 0) {
      u.c1.value.set(0x4a4844);
      u.c0.value.set(0x3b3430);
      m.blk.roughness = 0.85;
    } else {
      u.c1.value.copy(C(0xd6dadb, 0xa3a8aa, (s.si - 2) / 18));
      u.c0.value.set(0x8e8a81);
      m.blk.roughness = 0.5;
    }
    {
      const f = m.frmc.userData.u,
        k = (s.re - 22) / 40;
      if (s.mf === 2) {
        f.c1.value.copy(C(0x24272d, 0x5a4327, k * 0.8));
        f.c0.value.copy(f.c1.value).multiplyScalar(0.75);
        m.frmc.roughness = 0.62 - k * 0.5;
      }
      f.lv.value = 20;
    }
    m.shl.color.set([0x4a5156, 0xc9ced1, 0x181a1f][s.mc | 0]);
    m.shl.metalness = [0.5, 0.9, 0.1][s.mc | 0];
    m.shl.roughness = [0.5, 0.28, 0.2][s.mc | 0];
    if (s.mc === 2) {
      m.shl.color.copy(C(0x1d2024, 0x6e4a1c, ((s.rez ?? s.re) - 22) / 40));
      m.shl.roughness = 0.75 - (((s.rez ?? s.re) - 22) / 40) * 0.62;
    }
    wx.mtl.value.set(s.mc | 0, ((s.rez ?? s.re ?? 40) - 22) / 40);
    m.veh.userData.u.mtl = wx.mtl;
    m.tyr.color.copy(C(0x6b5a48, 0x0e0f10, (s.nc - 10) / 32));
    m.tyr.roughness = 1 - (s.su - 1) * 0.07;
    if (s.mg) {
      m.tyr.color.set([0, 0x6b4b2f, 0x0c0c0d, 0x333b45, 0x241a1c, 0x1a1c1f, 0x2b2619, 0x201a26, 0x0b0b0c][s.mg] ?? 0x1b1b1c);
      m.tyr.roughness = [0, 0.86, 0.98, 0.62, 0.46, 0.8, 0.88, 0.7, 0.95][s.mg] ?? 0.85;
    }
    LTS = s;
  }
  const FINI = [
    [0.34, 0.05, 0.9, 0],
    [0.36, 0.72, 1, 0],
    [0.86, 0.02, 0.001, 0],
    [0.3, 0.34, 1, 1],
    [0.1, 0.8, 0.5, 0],
  ];
  /* laque, paillettes, mat, nacre ou miroir : la même peinture, un autre vernis */
  function finish(m, f = 0) {
    const q = FINI[f | 0] || FINI[0];
    if (m.userData.fi === (f | 0)) return m;
    m.userData.fi = f | 0;
    m.roughness = q[0];
    m.metalness = q[1];
    m.clearcoat = q[2];
    const ir = q[3];
    if (!!m.iridescence != !!ir || !!m.userData.cc != !!q[2]) m.needsUpdate = true;
    m.userData.cc = q[2];
    m.iridescence = ir;
    m.iridescenceIOR = 1.75;
    m.iridescenceThicknessRange = [260, 520];
    return m;
  }
  function paintVehicle(col, liv = 0, c2 = 0xe8e2d2, fi = 0, no = 23) {
    chiffres();
    wx.num.value.x = no;
    finish(mats.veh, fi);
    if (fi == 4) col = new THREE.Color(col).lerp(new THREE.Color(0xf2f5f7), 0.62);
    wx.lv.value = liv;
    wx.c2.value.set(c2);
    const u = mats.veh.userData.u;
    u.c1.value.set(col);
    u.c0.value.set(col).lerp(new THREE.Color(0x4a4038), 0.38);
  }
  /* corps : des volumes fondus les uns dans les autres, puis transformés en surface lisse (surface nets) */
  function blend(P, h, k, fold = 0) {
    const lo = [1e9, 1e9, 1e9],
      up = [-1e9, -1e9, -1e9];
    for (const p of P)
      for (let i = 0; i < 3; i++) {
        const R = Math.max(p.r, p.q) + k + h * 2;
        lo[i] = Math.min(lo[i], Math.min(p.a[i], p.b[i]) - R);
        up[i] = Math.max(up[i], Math.max(p.a[i], p.b[i]) + R);
      }
    const N = lo.map((l, i) => Math.ceil((up[i] - l) / h) + 1),
      [nx, ny, nz] = N,
      F = new Float32Array(nx * ny * nz).fill(1e3),
      at = (x, y, z) => x + nx * (y + ny * z);
    for (const p of P) {
      const R = Math.max(p.r, p.q) + k + h * 2,
        l = [0, 1, 2].map((i) => Math.max(0, Math.floor((Math.min(p.a[i], p.b[i]) - R - lo[i]) / h))),
        u = [0, 1, 2].map((i) => Math.min(N[i] - 1, Math.ceil((Math.max(p.a[i], p.b[i]) + R - lo[i]) / h))),
        d = [0, 1, 2].map((i) => p.b[i] - p.a[i]),
        dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9,
        sz = p.sz || 1,
        kk = p.k ?? k;
      for (let z = l[2]; z <= u[2]; z++)
        for (let y = l[1]; y <= u[1]; y++)
          for (let x = l[0]; x <= u[0]; x++) {
            const X = lo[0] + x * h - p.a[0],
              Y = lo[1] + y * h - p.a[1],
              Z = lo[2] + z * h - p.a[2],
              t = Math.min(1, Math.max(0, (X * d[0] + Y * d[1] + Z * d[2]) / dd)),
              v = Math.hypot(X - d[0] * t, Y - d[1] * t, (Z - d[2] * t) / sz) * (sz < 1 ? 1 : 1) - (p.r + (p.q - p.r) * t),
              i = at(x, y, z),
              a = F[i];
            if (p.cut) {
              F[i] = Math.max(a, -v);
              continue;
            }
            const m = Math.max(kk - Math.abs(a - v), 0) / kk;
            F[i] = Math.min(a, v) - m * m * kk * 0.25;
          }
    }
    if (fold)
      for (let z = 0; z < nz; z++)
        for (let y = 0; y < ny; y++)
          for (let x = 0; x < nx; x++) {
            const X = lo[0] + x * h,
              Y = lo[1] + y * h,
              Z = lo[2] + z * h,
              i = at(x, y, z);
            if (Math.abs(F[i]) < 0.12)
              F[i] += fold * (Math.sin(Y * 26 + Math.sin(X * 11 + Z * 9) * 1.7) * 0.6 + Math.sin(X * 19 - Y * 13 + Z * 23) * 0.4);
          }
    const id = new Int32Array(nx * ny * nz).fill(-1),
      V3 = [],
      C = [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [0, 1, 1],
        [1, 1, 1],
      ],
      E = [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ];
    for (let z = 0; z < nz - 1; z++)
      for (let y = 0; y < ny - 1; y++)
        for (let x = 0; x < nx - 1; x++) {
          const v = C.map((c) => F[at(x + c[0], y + c[1], z + c[2])]);
          let n = 0,
            a = 0,
            b = 0,
            c = 0;
          for (const [p, q] of E)
            if (v[p] < 0 != v[q] < 0) {
              const t = v[p] / (v[p] - v[q]);
              a += C[p][0] + (C[q][0] - C[p][0]) * t;
              b += C[p][1] + (C[q][1] - C[p][1]) * t;
              c += C[p][2] + (C[q][2] - C[p][2]) * t;
              n++;
            }
          if (n) {
            id[at(x, y, z)] = V3.length / 3;
            V3.push(lo[0] + (x + a / n) * h, lo[1] + (y + b / n) * h, lo[2] + (z + c / n) * h);
          }
        }
    const I = [],
      quad = (a, b, c, d, f) => {
        if (a < 0 || b < 0 || c < 0 || d < 0) return;
        f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
      };
    for (let z = 1; z < nz - 1; z++)
      for (let y = 1; y < ny - 1; y++)
        for (let x = 1; x < nx - 1; x++) {
          const v = F[at(x, y, z)] < 0;
          if (v != F[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], v);
          if (v != F[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], v);
          if (v != F[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], v);
        }
    const g = new THREE.BufferGeometry(),
      nn = new Float32Array(V3.length),
      f = (x, y, z) => {
        x = Math.min(nx - 1.01, Math.max(0, (x - lo[0]) / h));
        y = Math.min(ny - 1.01, Math.max(0, (y - lo[1]) / h));
        z = Math.min(nz - 1.01, Math.max(0, (z - lo[2]) / h));
        const i = x | 0,
          j = y | 0,
          l = z | 0,
          a = x - i,
          b = y - j,
          c = z - l,
          L = (p, q, t) => p + (q - p) * t;
        return L(
          L(L(F[at(i, j, l)], F[at(i + 1, j, l)], a), L(F[at(i, j + 1, l)], F[at(i + 1, j + 1, l)], a), b),
          L(L(F[at(i, j, l + 1)], F[at(i + 1, j, l + 1)], a), L(F[at(i, j + 1, l + 1)], F[at(i + 1, j + 1, l + 1)], a), b),
          c,
        );
      };
    for (let i = 0; i < V3.length; i += 3) {
      const [x, y, z] = [V3[i], V3[i + 1], V3[i + 2]],
        e = h * 0.8,
        a = f(x + e, y, z) - f(x - e, y, z),
        b = f(x, y + e, z) - f(x, y - e, z),
        c = f(x, y, z + e) - f(x, y, z - e),
        l = Math.hypot(a, b, c) || 1;
      nn.set([a / l, b / l, c / l], i);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(V3, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    g.setIndex(I);
    return g.toNonIndexed();
  }
  const cap = (a, b, r, q = r, o = {}) => ({ a: a.toArray ? a.toArray() : a, b: b.toArray ? b.toArray() : b, r, q, ...o }),
    HM = new Map(),
    keep = (k, f) => {
      if (!HM.has(k)) {
        if (HM.size > 260) HM.delete(HM.keys().next().value);
        HM.set(k, f());
      }
      return HM.get(k).clone();
    };
  /* tête : crâne, mâchoire, nez, oreilles, yeux ; s = taille, orientée vers +x */
  function head(G, m, o) {
    const h = o.lo ? 0.062 : 0.036,
      lq = o.lo ? 'l' : '',
      S = T(0, 0, 0).makeScale(o.s, o.s, o.s),
      M = m.clone().multiply(S),
      P = (role, geo, mm) => put(G, role, geo, mm ? M.clone().multiply(mm) : M);
    P(
      o.skin,
      keep('head' + lq + (o.f ? 1 : 0), () =>
        blend(
          [
            cap(V(-0.03, 0.06, 0), V(0.03, 0.07, 0), 0.172, 0.165),
            cap(V(0.055, -0.06, 0), V(0.1, -0.1, 0), 0.105, o.f ? 0.05 : 0.062, { k: 0.1 }),
            cap(V(0.15, 0.035, 0), V(0.2, -0.025, 0), 0.016, 0.03, { k: 0.035 }),
            cap(V(0.12, 0.075, -0.05), V(0.12, 0.075, 0.05), 0.062, 0.062, { k: 0.05 }),
            cap(V(0.145, -0.085, -0.03), V(0.145, -0.085, 0.03), 0.018, 0.018, { k: 0.03 }),
            cap(V(-0.02, 0.02, -0.17), V(-0.005, -0.02, -0.175), 0.028, 0.02, { k: 0.02 }),
            cap(V(-0.02, 0.02, 0.17), V(-0.005, -0.02, 0.175), 0.028, 0.02, { k: 0.02 }),
            cap(V(-0.03, -0.08, 0), V(-0.05, -0.26, 0), 0.085, 0.095, { k: 0.06 }),
          ],
          h * 0.72,
          0.06,
        ),
      ),
    );
    if (!o.lo)
      for (const z of [-1, 1]) {
        ball2(P, 'white', 0.163, 0.045, z * 0.062, 0.021, 0.019, 0.027);
        ball2(P, 'dark', 0.178, 0.045, z * 0.06, 0.011, 0.013, 0.013);
        P(o.hair, new THREE.CapsuleGeometry(0.009, 0.045, 3, 6), T(0.183, 0.088, z * 0.062, H, 0, 0).multiply(T(0, 0, 0, 0, 0, z * 0.12)));
      }
    if (!o.bald)
      P(
        o.hair,
        keep('hair' + lq + (o.f ? 1 : 0), () =>
          blend(
            [
              cap(V(-0.05, 0.1, 0), V(0.02, 0.13, 0), 0.182, 0.165),
              cap(V(-0.1, 0.02, 0), V(-0.11, -0.05 - (o.f ? 0.16 : 0), 0), 0.13, o.f ? 0.11 : 0.1),
              cap(V(0.13, 0.2, -0.06), V(0.13, 0.2, 0.06), 0.05, 0.05),
              { a: [0.17, -0.02, 0], b: [0.19, -0.06, 0], r: 0.17, q: 0.17, cut: 1 },
              { a: [0.03, -0.07, -0.19], b: [0.03, -0.07, -0.19], r: 0.1, q: 0.1, cut: 1 },
              { a: [0.03, -0.07, 0.19], b: [0.03, -0.07, 0.19], r: 0.1, q: 0.1, cut: 1 },
            ],
            h * 0.8,
            0.05,
          ),
        ),
        o.cap ? TS(-0.012, -0.022, 0, 0.94, 0.93, 0.95) : null,
      );
    if (o.must) P(o.hair, new THREE.CapsuleGeometry(0.017, 0.085, 4, 8), T(0.186, -0.05, 0, H, 0, 0));
  }
  const ball2 = (P, role, x, y, z, a, b, c) => P(role, new THREE.SphereGeometry(1, 12, 9), TS(x, y, z, a, b, c));
  /* pilote : posture calculée d'après la selle, le guidon et les repose-pieds */
  function pilot(B, hip, hand, foot, knee, zh, cl, o = {}) {
    const R = (B.rider = grp(B, T(hip.x, hip.y, 0)));
    if (!o.on) return;
    const O = (v) => v.clone().sub(V(hip.x, hip.y, 0)),
      hd = O(hand),
      kn = O(knee),
      ft = O(foot),
      C = o.role || 'veh',
      jk = cl || 'jack',
      bty = baseT(B.ty),
      full = bty == 'moto',
      key = bty + (o.lo ? 'l' : '') + [hip.x, hip.y, hand.x, hand.y].map((v) => v.toFixed(2)).join(),
      h = o.lo ? 0.07 : 0.036,
      L1 = o.lo ? 1.9 : 1,
      lq = o.lo ? 'l' : '';
    hip = V(0, 0, 0);
    const lean = Math.min(0.5, hd.x * 0.34),
      sh = V(lean, 0.86 - lean * 0.18, 0),
      ch = sh
        .clone()
        .multiplyScalar(0.72)
        .add(V(0.02, 0, 0));
    const arm = (z) => {
      const a = V(sh.x + 0.01, sh.y - 0.03, z * 0.235),
        w = V(hd.x - 0.1, hd.y + 0.045, z * zh),
        m = a.clone().add(w).multiplyScalar(0.5),
        L = a.distanceTo(w),
        d = Math.sqrt(Math.max(0.006, 0.43 * 0.43 - (L * L) / 4));
      return [a, V(m.x - 0.04, m.y - d * 0.72, m.z + z * d * 0.62), w];
    };
    put(
      R,
      jk,
      keep('jk' + key, () => {
        const P = [
          cap(V(-0.02, 0.02, 0), V(ch.x * 0.5, ch.y * 0.5, 0), 0.185, 0.185),
          cap(V(ch.x * 0.5, ch.y * 0.5, 0), ch, 0.19, 0.205),
          cap(V(ch.x, ch.y, -0.1), V(ch.x, ch.y, 0.1), 0.19, 0.19),
          cap(V(sh.x, sh.y - 0.02, -0.19), V(sh.x, sh.y - 0.02, 0.19), 0.125, 0.125),
          cap(V(sh.x + 0.03, sh.y + 0.06, 0), V(sh.x + 0.06, sh.y + 0.13, 0), 0.105, 0.1),
          cap(V(-0.03, -0.02, -0.07), V(-0.03, -0.02, 0.07), 0.185, 0.185),
        ];
        for (const z of [-1, 1]) {
          const [a, e, w] = arm(z);
          P.push(cap(a, e, 0.122, 0.1), cap(e, w, 0.1, 0.07));
        }
        P.push(cap(V(-0.03, 0.0, -0.08), V(-0.03, 0.0, 0.08), 0.2, 0.2, { k: 0.02 }));
        return blend(P, h, 0.06, 0.013);
      }),
    );
    put(
      R,
      'jean',
      keep('jn' + key, () => {
        const P = [cap(V(-0.02, -0.03, -0.1), V(-0.02, -0.03, 0.1), 0.185, 0.185)];
        for (const z of [-1, 1]) {
          const k = V(kn.x, kn.y, z * 0.235),
            f = V(ft.x - 0.03, ft.y + 0.1, z * 0.235);
          P.push(cap(V(0, -0.04, z * 0.11), k, 0.155, 0.108), cap(k, f, 0.108, 0.078));
        }
        return blend(P, h, 0.07, 0.006);
      }),
    );
    for (const z of [-1, 1]) {
      const f = V(ft.x - 0.03, ft.y + 0.1, z * 0.235),
        k = V(kn.x, kn.y, z * 0.235),
        up = f.clone().lerp(k, 0.3),
        [, e, w] = arm(z);
      put(
        R,
        'boot',
        keep('bt' + key + z, () =>
          blend(
            [
              cap(up, f, 0.1, 0.083),
              cap(f, V(ft.x - 0.06, ft.y + 0.005, z * 0.24), 0.08, 0.07),
              cap(V(ft.x - 0.06, ft.y, z * 0.24), V(ft.x + 0.2, ft.y - 0.015, z * 0.25), 0.066, 0.052),
            ],
            h * 0.85,
            0.05,
          ),
        ),
      );
      box(R, 'dark', 0.37, 0.03, 0.115, T(ft.x + 0.065, ft.y - 0.068, z * 0.245), 0.012);
      tor(
        R,
        'dark',
        0.098,
        0.014,
        new THREE.Matrix4().compose(up, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), k.clone().sub(f).normalize()), V(1, 1, 1)),
      );
      ball(R, 'glove', kn.x + 0.055, kn.y + 0.02, z * 0.238, 0.062, 0.09, 0.078, 0.3);
      const G = V(hd.x, hd.y, z * zh);
      put(
        R,
        'glove',
        keep('gl' + key + z, () =>
          blend(
            [
              cap(w, V(w.x + 0.05, w.y + 0.01, w.z), 0.06, 0.055),
              cap(V(G.x - 0.045, G.y + 0.035, G.z - 0.05), V(G.x - 0.045, G.y + 0.035, G.z + 0.05), 0.042, 0.042),
              cap(V(G.x + 0.035, G.y + 0.035, G.z - 0.05), V(G.x + 0.035, G.y + 0.03, G.z + 0.05), 0.032, 0.03),
              cap(V(G.x + 0.045, G.y - 0.03, G.z - 0.045), V(G.x + 0.04, G.y - 0.035, G.z + 0.045), 0.028, 0.028),
              cap(V(G.x - 0.03, G.y + 0.01, G.z - z * 0.06), V(G.x + 0.02, G.y - 0.035, G.z - z * 0.062), 0.024, 0.022),
            ],
            0.02 * L1,
            0.025,
          ),
        ),
      );
      const q = e.clone().lerp(w, 0.82);
      tor(
        R,
        'dark',
        0.068,
        0.013,
        new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), w.clone().sub(e).normalize()), V(1, 1, 1)),
      );
      const [a] = arm(z),
        q2 = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), e.clone().sub(a).normalize());
      for (const [t, wd] of [
        [0.42, 0.045],
        [0.56, 0.018],
      ])
        put(
          R,
          C,
          new THREE.CylinderGeometry(0.1235 - t * 0.004, 0.1225 - t * 0.004, wd, 22, 1, true),
          new THREE.Matrix4().compose(a.clone().lerp(e, t), q2, V(1, 1, 1)),
        );
    }
    {
      const d = ch.clone().normalize(),
        m = new THREE.Matrix4().compose(V(-0.02, 0.03, 0), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1.12));
      put(R, 'leather', new THREE.TorusGeometry(0.19, 0.026, 8, 26).rotateX(H), m);
      box(R, 'gold', 0.02, 0.05, 0.07, T(0.18, 0.06, 0, 0, 0, -lean * 0.5), 0.006);
    }
    const N = V(sh.x + 0.075, sh.y + 0.12, 0),
      HD = (R.hd = grp(R, T(N.x, N.y, 0)));
    for (const z of [-1, 1]) {
      put(
        R,
        jk,
        keep('col' + key + z, () =>
          blend(
            [
              cap(V(N.x - 0.1, N.y + 0.015, z * 0.05), V(N.x - 0.03, N.y + 0.02, z * 0.125), 0.03, 0.03),
              cap(V(N.x - 0.03, N.y + 0.02, z * 0.125), V(N.x + 0.1, N.y - 0.055, z * 0.055), 0.03, 0.022),
            ],
            0.022 * L1,
            0.03,
            0.004,
          ),
        ),
      );
    }
    {
      const c = [V(N.x + 0.115, N.y - 0.09, 0), V(ch.x + 0.2, ch.y - 0.02, 0), V(ch.x * 0.5 + 0.2, ch.y * 0.5 + 0.04, 0), V(0.185, 0.1, 0)];
      pipe(R, 'steel', c, 0.007);
    }
    const hy = 0.235,
      sk = o.skin || 'skin',
      M = T(0.05, hy, 0);
    if (full) {
      put(
        HD,
        C,
        keep('fullh' + lq, () =>
          blend(
            [
              cap(V(-0.03, 0.05, 0), V(0.02, 0.06, 0), 0.238, 0.225),
              cap(V(0.02, -0.1, -0.1), V(0.17, -0.115, 0), 0.1, 0.072),
              cap(V(0.02, -0.1, 0.1), V(0.17, -0.115, 0), 0.1, 0.072),
              cap(V(-0.08, -0.06, 0), V(-0.06, -0.1, 0), 0.19, 0.17),
              { a: [0.24, 0.055, -0.2], b: [0.24, 0.055, 0.2], r: 0.088, q: 0.088, cut: 1 },
              { a: [0.02, -0.3, 0], b: [0.02, -0.34, 0], r: 0.15, q: 0.15, cut: 1 },
            ],
            0.021 * L1,
            0.06,
          ),
        ),
        M,
      );
      put(HD, 'glassd', new THREE.SphereGeometry(0.246, 36, 12, Math.PI - 1.3, 2.6, 1.08, 0.72), M.clone().multiply(T(0.012, 0.058, 0)));
      for (const z of [-1, 1]) cyl(HD, 'dark', 0.034, 0.022, M.clone().multiply(T(-0.005, 0.055, z * 0.226, H)));
      for (const z of [-0.045, 0.045])
        put(HD, 'white', new THREE.TorusGeometry(0.243, 0.007, 6, 30, 2.1), M.clone().multiply(T(-0.008, 0.055, z, 0, 0, 1.05)));
      box(HD, 'dark', 0.06, 0.03, 0.1, M.clone().multiply(T(0.232, -0.12, 0)), 0.008);
    } else {
      head(HD, M, { s: 0.98, skin: sk, hair: o.hair || 'hair', must: bty == 'velo' && !o.f, bald: 1, f: o.f, lo: o.lo });
      const jet = bty == 'mob';
      put(
        HD,
        jet ? C : 'leather',
        keep('jet' + lq + jet, () =>
          blend(
            [
              cap(V(-0.035, 0.075, 0), V(0.015, 0.085, 0), jet ? 0.222 : 0.2, jet ? 0.21 : 0.188),
              cap(V(-0.05, -0.03, -0.09), V(-0.05, -0.03, 0.09), jet ? 0.145 : 0.12, jet ? 0.145 : 0.12),
              { a: [0.25, -0.12, 0], b: [0.21, 0.015, 0], r: 0.24, q: 0.165, cut: 1 },
              { a: [-0.02, -0.31, 0], b: [-0.02, -0.35, 0], r: 0.19, q: 0.19, cut: 1 },
            ],
            0.021 * L1,
            0.06,
          ),
        ),
        M,
      );
      if (jet)
        put(HD, 'dark', new THREE.CylinderGeometry(0.2, 0.23, 0.016, 24, 1, false, 0.5, 2.14), M.clone().multiply(T(0.045, 0.17, 0, 0, 0, -0.16)));
      for (const z of [-1, 1]) {
        put(HD, 'dark', new THREE.TorusGeometry(0.05, 0.015, 8, 18), M.clone().multiply(T(0.196, 0.05, z * 0.062, 0, H + z * 0.3, 0)));
        put(
          HD,
          'glassd',
          new THREE.SphereGeometry(0.047, 14, 8, 0, 6.3, 0, 1.2).rotateZ(-H).scale(0.45, 1, 1),
          M.clone().multiply(T(0.19, 0.05, z * 0.062, 0, -z * 0.3, 0)),
        );
      }
      put(
        HD,
        'dark',
        new THREE.CylinderGeometry(1, 1, 0.034, 40, 1, true),
        M.clone().multiply(TS(-0.028, 0.062, 0, jet ? 0.226 : 0.204, 1, jet ? 0.224 : 0.202)),
      );
    }
    /* foulard : des morceaux articulés, animés par la vitesse */
    put(
      R,
      o.scarf || 'scarf',
      keep('scf' + lq, () => {
        const P = [];
        for (const [y, R, t, q] of [
          [0, 0.098, -0.3, 0.028],
          [0.034, 0.09, -0.12, 0.027],
        ])
          for (let i = 0; i < 14; i++) {
            const p = (i) =>
              V(
                Math.cos((i / 14) * 2 * PI) * R,
                y + Math.cos((i / 14) * 2 * PI) * R * t + Math.sin(i * 2.1) * 0.006,
                Math.sin((i / 14) * 2 * PI) * R,
              );
            P.push(cap(p(i), p(i + 1), q, q));
          }
        P.push(cap(V(-0.1, 0.03, 0.04), V(-0.13, 0.015, 0.06), 0.034, 0.024));
        return blend(P, 0.017 * L1, 0.016, 0.004);
      }),
      T(N.x + 0.005, N.y + 0.035, 0),
    );
    R.sc = [];
    let p = R,
      at = T(N.x - 0.1, N.y + 0.035, 0.05, 0, 0, 0.1);
    for (let i = 0; i < 5; i++) {
      const g = grp(p, at);
      box(g, o.scarf || 'scarf', 0.13, 0.016, 0.1 - i * 0.008, T(-0.06, 0, 0), 0.006);
      R.sc.push(g);
      p = g;
      at = T(-0.115, 0, 0);
    }
  }
  /* conducteur d'une voiture : même corps, assis droit, à l'échelle de l'habitacle */
  function driver(U, x, y, z, k, o) {
    const B = new THREE.Group();
    U.add(B);
    B.ty = o.ty || 'velo';
    pilot(B, V(0, 0, 0), V(0.8, 0.5, 0), V(1.05, -0.28, 0), V(0.62, 0.12, 0), 0.2, o.cl, { ...o, on: 1 });
    B.position.set(x, y, z);
    B.scale.setScalar(k);
    B.rider.off = 1;
    return B;
  }
  /* silhouette debout : ouvriers et spectateurs. m = placement, i = tirage de l'allure */
  function person(G, m, i, o = {}) {
    const f = i % 3 == 1,
      tone = ['skin', 'skin2', 'skin3'][i % 3],
      hair = ['hair', 'hair2', 'hair3', 'hair'][i % 4],
      h = o.lo ? 0.068 : 0.03,
      K = 'pr' + (o.ov ? 'o' : '') + (o.lo ? 'l' : ''),
      leg = o.ov ? 'cloth' : ['jean', 'leather', 'boot'][i % 3],
      top = o.ov ? ['white', 'clothr', 'scarf'][i % 3] : ['cloth', 'clothr', 'white', 'leather', 'riv1', 'scarf', 'jack'][i % 7],
      P = (r, g, q) => put(G, r, g, q ? m.clone().multiply(q) : m);
    P(
      leg,
      keep(K + 'lg', () =>
        blend(
          [
            cap(V(0, 0.96, -0.06), V(0, 0.96, 0.06), 0.125, 0.125),
            ...[-1, 1].flatMap((z) => [
              cap(V(0, 0.92, z * 0.085), V(0.015, 0.5, z * 0.1), 0.09, 0.066),
              cap(V(0.015, 0.5, z * 0.1), V(-0.015, 0.12, z * 0.11), 0.066, 0.056),
            ]),
            ...(o.ov ? [cap(V(0.015, 1.05, 0), V(0.045, 1.3, 0), 0.13, 0.115), cap(V(0, 1.0, 0), V(0, 1.12, 0), 0.14, 0.135)] : []),
          ],
          h,
          0.05,
          0.003,
        ),
      ),
    );
    P(
      top,
      keep(K + 'tp', () =>
        blend(
          [
            cap(V(0, 1.0, 0), V(0, 1.2, 0), 0.115, 0.125),
            cap(V(0, 1.28, -0.07), V(0, 1.28, 0.07), 0.12, 0.12),
            cap(V(-0.005, 1.4, -0.14), V(-0.005, 1.4, 0.14), 0.062, 0.062),
            cap(V(0, 1.42, 0), V(0.005, 1.48, 0), 0.062, 0.056),
            ...(o.arms === 0
              ? []
              : [-1, 1].flatMap((z) => [
                  cap(V(0, 1.39, z * 0.165), V(-0.02, 1.12, z * 0.215), 0.056, 0.046),
                  cap(V(-0.02, 1.12, z * 0.215), V(0.05, 0.9, z * 0.2), 0.046, 0.036),
                ])),
          ],
          h,
          0.05,
          0.0028,
        ),
      ),
    );
    if (o.ov)
      for (const z of [-1, 1]) {
        pipe(
          G,
          'cloth',
          [V(0.13, 1.33, z * 0.06), V(0.07, 1.45, z * 0.08), V(-0.06, 1.44, z * 0.075), V(-0.125, 1.25, z * 0.04)].map((v) => v.applyMatrix4(m)),
          0.016,
        );
        P('gold', new THREE.SphereGeometry(0.013, 8, 6), T(0.158, 1.32, z * 0.06));
      }
    for (const z of [-1, 1]) {
      P(
        'boot',
        keep(K + 'bt' + z, () =>
          blend(
            [
              cap(V(-0.015, 0.14, z * 0.11), V(-0.02, 0.06, z * 0.112), 0.058, 0.05),
              cap(V(-0.02, 0.05, z * 0.112), V(0.13, 0.035, z * 0.125), 0.046, 0.036),
            ],
            h * 0.85,
            0.035,
          ),
        ),
      );
      if (o.arms !== 0) P(tone, new THREE.CapsuleGeometry(0.032, 0.06, 3, 8), T(0.06, 0.84, z * 0.197, 0, 0, 0.2));
    }
    head(G, m.clone().multiply(T(0.015, 1.62, 0)), { s: 0.66, skin: tone, hair, f, lo: o.lo, cap: o.ov || i % 4 == 2, must: !f && i % 5 == 0 });
    if (o.ov || i % 4 == 2) {
      P(o.ov ? 'body2' : 'leather', new THREE.SphereGeometry(0.146, 20, 10, 0, PI * 2, 0, PI * 0.5).scale(1.1, 0.95, 0.98), T(-0.012, 1.7, 0));
      P(o.ov ? 'body2' : 'leather', new THREE.CylinderGeometry(0.13, 0.15, 0.014, 20, 1, false, 0.35, 2.44), T(0.045, 1.702, 0, 0, 0, -0.1));
    }
  }
  /* roue de deux-roues. hw : demi-largeur du pneu, qui s'élargit sans changer de diamètre ; la bande de couleur du flanc dit la dureté */
  /* les pièces à dessin des quatre-roues vivent dans carrosserie.js */
  let CAR9 = null;
  const car9 = () =>
    (CAR9 ??= Carrosserie({ THREE, Sim, box, cyl, tor, bar, ball, pipe, coque, pan, put, sph, T, TS, V, grp, smooth, rayon, profil, leve: leve9 }));
  function wheel2(...a) {
    RIM = RJ;
    const w = wheel20(...a);
    RIM = null;
    return w;
  }
  function wheel20(B, p, R, hw0, o = {}) {
    const hw = hw0 * [1, 1.1, 1, 1.03, 1.16, 0.66][FR9?.tp | 0];
    const w = grp(B, T(p.x, p.y, 0));
    B.wheels.push(w);
    const sc = o.tr ?? 1,
      du = o.d ?? 5,
      /* le profil : un deux-roues se couche, son pneu est rond. n est l'arrondi de la coupe : 2 fait un demi-cercle */ tp = FR9?.tp | 0,
      sh = [0.05 + hw * 0.68, 0.05 + hw * 0.84, 0.045 + hw * 0.86, 0.056 + hw * 0.24, 0.1 + hw * 0.82, 0.05 + hw * 0.66][tp],
      n = [1.92, 1.96, 1.36, 5, 2.15, 1.75][tp],
      bu = ((10 - du) / 9) * 0.2,
      ax = T(0, 0, 0, H),
      r0 = R - sh,
      rw = hw * 0.64 + 0.008;
    const S = (t, e = 0) => {
        const c = Math.cos(t),
          s = Math.max(0, Math.sin(t)),
          k = Math.min(1, s * 2.4),
          f = (0.66 + 0.34 * k) * (1 + bu * Math.sin(Math.min(1, s * 1.35) * PI));
        return [r0 + (sh + e) * s ** (2 / n), (hw + e) * Math.sign(c) * Math.abs(c) ** (2 / n) * f];
      },
      top = (z) => r0 + sh * Math.max(0, 1 - Math.abs(z / hw) ** n) ** (1 / n),
      tour = (role, P, m = ax, sg = 60) =>
        put(
          w,
          role,
          new THREE.LatheGeometry(
            P.map((q) => new THREE.Vector2(q[0], q[1])),
            sg,
          ),
          m,
        );
    /* section du pneu, avec ses rainures quand il est taillé pour la route */
    const L = [];
    for (let i = 0; i <= 26; i++) L.push(S((PI * i) / 26));
    const gr = sc == 1 ? (hw > 0.085 ? [-0.46, 0, 0.46] : hw > 0.045 ? [-0.3, 0.3] : [0]) : [],
      gw = Math.min(0.011, hw * 0.16);
    let P = L.map((q) => [...q]).sort((a, b) => a[1] - b[1]);
    if (bu > 0.01 || 1) P = L.slice().reverse();
    for (const g of gr) {
      const z = g * hw,
        k = P.findIndex((q, i) => i > 3 && q[1] > z - gw && q[0] > R - sh * 0.7);
      P = P.filter((q) => !(q[0] > R - sh * 0.7 && Math.abs(q[1] - z) <= gw));
      const at = P.findIndex((q, i) => i > 3 && q[1] > z);
      P.splice(at, 0, [top(z - gw), z - gw], [top(z) - 0.016, z - gw * 0.6], [top(z) - 0.016, z + gw * 0.6], [top(z + gw), z + gw]);
    }
    tour(TYR, P);
    /* bande de gomme : rouge tendre, jaune moyenne, blanche dure */
    const st = gomL(du);
    for (const k of [0, 1]) {
      const a = [0.3, 0.4, 0.5].map((t) => {
        const q = S(t, 0.0035);
        return k ? [q[0], -q[1]] : q;
      });
      tour(st, k ? a : a.reverse());
    }
    const pav = (M, h, l, z, wd, dt = 0, a = 0) => {
      const y = top(z),
        sl = Math.atan2(top(z + 0.01) - top(z - 0.01), 0.02);
      for (let i = 0; i < M; i++) {
        const t = ((i + dt) * PI * 2) / M;
        put(
          w,
          TYR,
          new THREE.BoxGeometry(h, l, wd),
          new THREE.Matrix4()
            .makeRotationZ(t)
            .multiply(T(y, 0, z, 0, sl, 0))
            .multiply(T(0, 0, 0, a)),
        );
      }
    };
    if (sc == 2) {
      const M = 24,
        l = (PI * 2 * R) / M;
      pav(M, 0.085, l * 0.46, 0, hw * 0.55);
      for (const k of [-1, 1]) {
        pav(M, 0.085, l * 0.5, k * hw * 0.52, hw * 0.42, 0.5);
        pav(M, 0.07, l * 0.34, k * hw * 0.86, hw * 0.24, 0);
      }
    } else if (sc == 1 && hw > 0.045) {
      const M = 44,
        l = (PI * 2 * R) / M;
      /* des pavés étroits, rangée par rangée : ils suivent l'arrondi au lieu de l'aplatir */
      for (const k of [-1, 1])
        for (const [u, w9, d9] of hw > 0.085
          ? [
              [0.6, 0.13, 0],
              [0.74, 0.12, 0.25],
              [0.87, 0.1, 0.5],
            ]
          : [
              [0.55, 0.19, 0],
              [0.78, 0.17, 0.35],
            ])
          pav(M, 0.011, l * 0.74, k * hw * u, hw * w9, (k > 0 ? 0.5 : 0) + d9, k * 0.35);
    }
    /* jante en gorge, à la largeur du pneu */
    const MJ = RIM || o.rim || 'metal',
      jr = FR9?.jr | 0;
    tour(MJ, [
      [r0 + 0.016, -rw],
      [r0 + 0.016, -rw + 0.012],
      [r0 - 0.012, -rw + 0.02],
      [r0 - 0.03, -rw * 0.4],
      [r0 - 0.03, rw * 0.4],
      [r0 - 0.012, rw - 0.02],
      [r0 + 0.016, rw - 0.012],
      [r0 + 0.016, rw],
      [r0 - 0.026, rw - 0.008],
      [r0 - 0.046, rw * 0.4],
      [r0 - 0.046, -rw * 0.4],
      [r0 - 0.026, -rw + 0.008],
      [r0 + 0.016, -rw],
    ]);
    if (jr > 3) {
      const d9 = [8, 3, 4, 9, 12, 13, 14][jr - 4];
      for (const z of [-1, 1]) car9().jante(w, r0 - 0.03, z * Math.max(0.03, rw * 0.5), z, RIM, 'alu', d9);
    }
    const sp = jr == 3 ? Math.round((o.sp || 14) * 0.8) * 2 : jr ? 0 : o.sp || 14,
      zh = Math.max(0.05, hw * 0.55),
      zf = o.zf || 0.1;
    if (jr == 1)
      for (let i = 0; i < 5; i++) {
        const t = (i * PI * 2) / 5,
          l = r0 - 0.085;
        box(w, RIM || 'alu', l, 0.075, Math.max(0.035, rw * 0.8), T(Math.cos(t) * (0.045 + l / 2), Math.sin(t) * (0.045 + l / 2), 0, 0, 0, t), 0.016);
        box(w, RIM || 'alu', 0.1, 0.13, Math.max(0.034, rw * 0.78), T(Math.cos(t) * (r0 - 0.085), Math.sin(t) * (r0 - 0.085), 0, 0, 0, t), 0.03);
      }
    if (jr == 2)
      for (const z of [-1, 1]) {
        tour(
          RIM || 'alu',
          [
            [0.05, z * zh],
            [r0 * 0.5, z * (zh * 0.45 + rw * 0.42)],
            [r0 - 0.03, z * rw * 0.55],
          ].sort((a, b) => z * (b[0] - a[0])),
        );
        tor(w, 'dark', r0 * 0.5, 0.006, T(0, 0, z * (zh * 0.45 + rw * 0.43)));
      }
    for (let i = 0; i < sp; i++) {
      const t = (i * PI * 2) / sp,
        u = t + (i % 2 ? 0.5 : -0.5) * (jr == 3 ? (i % 4 < 2 ? 2.4 : -2.4) : 1),
        z = i % 2 ? zh : -zh;
      bar(
        w,
        RIM || 'metal',
        V(Math.cos(u) * 0.05, Math.sin(u) * 0.05, z),
        V(Math.cos(t) * (r0 - 0.04), Math.sin(t) * (r0 - 0.04), z * 0.3),
        jr == 3 ? 0.008 : 0.006,
      );
    }
    cyl(w, 'metal', 0.06, zf * 2, T(0, 0, 0, H));
    if (o.drum) {
      const dz = zf - 0.028;
      disque9(w, o.zm, o.drum, T(0, 0, dz));
      if (!(o.zm > 2))
        for (let i = 0; i < 8; i++)
          cyl(w, 'dark', 0.014, 0.026, T(Math.cos(i * 0.785) * o.drum * 0.72, Math.sin(i * 0.785) * o.drum * 0.72, dz, H), 0.014, 8);
      cyl(w, 'alu', 0.07, 0.06, T(0, 0, dz - 0.03, H));
      raide(B, null, null, () => {
        if (FR9?.fa || FR9?.fb || FR9?.va) etrier9(B, { fa: FR9.fa, fb: FR9.fb, va: FR9.va }, o.drum, T(p.x, p.y, dz, 0, 0, 0.55), 1, 1);
        else box(B, 'red', 0.07, 0.12, 0.06, T(p.x - o.drum * 0.8, p.y + o.drum * 0.55, dz, 0, 0, 0.6), 0.015);
      });
    }
    return w;
  }
  /* cadre : tube soudé en acier, longerons percés en aluminium, coque tressée en composite */
  const FRA = ['frm', 'frma', 'frmc'],
    tkc = (s) => ((s?.ep ?? 1.6) / 1.6) ** 0.85;
  /* une pièce forgée puis usinée : une section rectangulaire aux arêtes rondes, qui change tout le long. P : [x, y, z, hauteur, épaisseur] */
  function forge9(G, role, P, n = 30, m = 16, e = 0.42) {
    const cv = new THREE.CatmullRomCurve3(
        P.map((p) => V(p[0], p[1], p[2])),
        false,
        'centripetal',
      ),
      L = P.length - 1,
      se = (v) => Math.sign(v) * Math.abs(v) ** e,
      Q = [],
      I = [],
      it = (u, k) => {
        const f = u * L,
          i = Math.min(L - 1, Math.floor(f)),
          t = f - i,
          a = P[Math.max(0, i - 1)][k],
          b = P[i][k],
          c = P[i + 1][k],
          d = P[Math.min(L, i + 2)][k],
          m0 = (c - a) / 2,
          m1 = (d - b) / 2,
          t2 = t * t,
          t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c + (t3 - t2) * m1;
      };
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        c = cv.getPoint(u),
        d = cv.getTangent(u),
        l = Math.hypot(d.x, d.y) || 1,
        nx = -d.y / l,
        ny = d.x / l,
        h = it(u, 3) / 2,
        w = it(u, 4) / 2;
      for (let j = 0; j < m; j++) {
        const a = ((j + 0.5) / m) * PI * 2,
          q = se(Math.sin(a)) * h,
          z = se(Math.cos(a)) * w;
        Q.push(c.x + nx * q, c.y + ny * q, c.z + z);
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i * m + j,
          b = i * m + ((j + 1) % m),
          c = a + m,
          d = b + m;
        I.push(a, b, c, b, d, c);
      }
    for (const [k, f] of [
      [0, 1],
      [n, 0],
    ])
      for (let j = 1; j + 1 < m; j++) f ? I.push(k * m, k * m + j + 1, k * m + j) : I.push(k * m, k * m + j, k * m + j + 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3));
    g.setIndex(I);
    const o = g.toNonIndexed();
    smooth(o);
    put(G, role, o);
  }
  const vis9 = (G, x, y, z, g, R = 0.03) => {
    cyl(G, 'steel', R * 1.25, 0.012, T(x, y, z, H), R * 1.25, 24);
    cyl(G, 'chrome', R * 0.85, 0.024, T(x, y, z + g * 0.004, H), R * 0.85, 6);
    cyl(G, 'dark', R * 0.36, 0.027, T(x, y, z + g * 0.004, H), R * 0.36, 6);
  };
  /* une aile en volume : une arête vive au milieu, deux pans qui tombent, une joue en triangle le long de la fourche, un nez en pointe. v : 1, une arête ; 2, deux arêtes et une vallée entre elles, avec ses ailerons */
  function fleche9(B, C, p, R, hw, a, arc, v) {
    const av = p.x >= -0.2,
      w = hw + 0.05,
      t0 = av ? a - 0.42 : a - 0.1,
      t1 = av ? a + arc + 0.34 : a + arc + 0.5,
      dir = av ? 0 : 1,
      n = 34,
      ss = (x, y, t) => {
        t = Math.max(0, Math.min(1, (t - x) / (y - x)));
        return t * t * (3 - 2 * t);
      },
      tf = av ? 2.08 : Math.min(1.1, a + 0.3),
      fw = av ? 0.5 : 0.55;
    /* u : 0 au nez, 1 à la queue */ const F = (i) => {
      const u = i / n,
        t = dir ? t1 - (t1 - t0) * u : t0 + (t1 - t0) * u,
        l = Math.min(1, 0.1 + 0.9 * Math.sin(Math.min(1, u / 0.42) * H)) * (1 - 0.55 * ss(0.62, 1, u)),
        h = 0.085 * Math.sin(Math.min(1, u / 0.5) * H) * (1 - 0.6 * ss(0.6, 1, u)) + 0.012,
        jo = Math.max(0, 1 - Math.abs(t - tf) / fw) ** 1.15 * R * (av ? 0.36 : 0.26);
      return { t, l, h, jo };
    };
    const pts = (f) => {
        const L =
          v == 2
            ? [
                [0, f.h * 0.42],
                [w * 0.5 * f.l, f.h],
                [w * 0.86 * f.l, f.h * 0.3],
                [w * 1.06 * f.l, -0.026 - f.jo * 0.25],
                [w * (1.06 * f.l + 0.03 * (f.jo > 0)), -0.03 - f.jo],
              ]
            : [
                [0, f.h * 1.12],
                [w * 0.62 * f.l, f.h * 0.34],
                [w * 1.05 * f.l, -0.02 - f.jo * 0.22],
                [w * (1.05 * f.l + 0.02 * (f.jo > 0)), -0.028 - f.jo],
              ];
        return L.map(([z, e]) => {
          const rr = R + e;
          return [p.x + Math.cos(f.t) * rr, p.y + Math.sin(f.t) * rr, z];
        });
      },
      G9 = Array.from({ length: n + 1 }, (_, i) => pts(F(i))),
      m = G9[0].length;
    /* un pan à la fois : les arêtes restent vives, la longueur reste lisse */ for (const g of [1, -1])
      for (let j = 0; j + 1 < m; j++)
        for (const [role, o] of [
          [C, 0],
          ['dark', 1],
        ]) {
          const P = [],
            I = [];
          for (let i = 0; i <= n; i++)
            for (const k of [j, j + 1]) {
              const q = G9[i][k],
                c = o ? 0.006 : 0,
                d = Math.hypot(q[0] - p.x, q[1] - p.y) || 1;
              P.push(q[0] - ((q[0] - p.x) / d) * c, q[1] - ((q[1] - p.y) / d) * c, g * Math.max(0, q[2] - c * 0.8));
            }
          for (let i = 0; i < n; i++) {
            const A = i * 2,
              B2 = A + 1,
              D = A + 2,
              E = A + 3;
            (g > 0 !== !!o) !== !!dir ? I.push(A, D, B2, B2, D, E) : I.push(A, B2, D, B2, E, D);
          }
          const q = new THREE.BufferGeometry();
          q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          q.setIndex(I);
          q.computeVertexNormals();
          put(B, role, q.toNonIndexed());
        }
    for (const g of [1, -1]) {
      const at = (i, k, e = 0) => {
          const q = G9[i][k];
          return V(q[0], q[1], g * (q[2] + e));
        },
        bd = [];
      for (let i = 0; i <= n; i++) bd.push(at(i, m - 1));
      pipe(B, C, bd, 0.0055);
      if (v == 2) {
        const k = Math.round(n * 0.3),
          c = at(k, 3),
          e = Math.atan2(c.y - p.y, c.x - p.x);
        pan(
          B,
          C,
          [
            [-0.1, -0.012],
            [0.09, 0],
            [-0.07, 0.05],
          ],
          0.012,
          T(c.x, c.y, c.z + g * 0.003, 0, 0, e + (av ? -H : H)),
          0.003,
        );
        const L = [];
        for (let i = 5; i < n - 7; i++) {
          const q = G9[i][1];
          L.push(V(q[0], q[1] + 0.003, g * q[2]));
        }
        pipe(B, EN9 == 1 ? 'led' : 'dark', L, 0.0045);
      }
      /* deux pattes, prises sur la fourche ou le bras */ const it = Math.round(((dir ? t1 - tf : tf - t0) / (t1 - t0)) * n),
        c = at(Math.max(1, Math.min(n - 1, it)), m - 1, -0.004),
        d = at(Math.round(n * 0.26), m - 2, -0.006);
      bar(B, 'dark', V(p.x, p.y, g * (w + 0.02)).lerp(c, 0.55), c, 0.009);
      bar(B, 'steel', V(p.x, p.y, g * (w + 0.02)), d, 0.0075);
      sph(B, 'dark', 0.013, T(d.x, d.y, d.z));
    }
  }
  const garde = (B, C, p, R, m, hw, a, arc) => {
    const k9 = p.x >= -0.2 ? 'pa' : 'pb',
      STY = PS(k9);
    if (DZ(k9) > 8) return fleche9(B, C, p, R - 0.012, hw, a, arc, DZ(k9) - 8);
    if (DZ(k9)) return garde9(B, C, p, R, hw, a, arc, DZ(k9));
    if (!STY) return garde0(B, C, p, R, m, hw, a, arc);
    const w = hw + 0.034,
      M = T(p.x, p.y, 0),
      P = (t, d = 0) => [Math.cos(t) * (R + d), Math.sin(t) * (R + d)];
    if (STY == 1) {
      fleche9(B, C, p, R - 0.012, hw, a, arc, 1);
      return;
      const n = 4,
        a1 = a + arc * 0.02,
        A9 = arc * 0.97;
      for (let i = 0; i < n; i++) {
        const t0 = a1 + (A9 * i) / n,
          t1 = a1 + (A9 * (i + 1)) / n,
          [x0, y0] = P(t0, 0.01),
          [x1, y1] = P(t1, 0.01),
          l = Math.hypot(x1 - x0, y1 - y0);
        box(B, C, l + 0.03, 0.022, w * 2.1, M.clone().multiply(T((x0 + x1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, x1 - x0))), 0.004);
        for (const z of [-1, 1])
          pan(B, C, [P(t0, 0.02), P(t1, 0.02), P(t1, -0.055), P(t0, -0.055)], 0.012, M.clone().multiply(T(0, 0, z * w * 1.05)));
      }
      for (const z of [-1, 1])
        for (const t of [a1 + 0.1, a1 + A9 - 0.1])
          bar(B, 'dark', V(p.x, p.y, z * (w + 0.02)), V(p.x + P(t, -0.03)[0], p.y + P(t, -0.03)[1], z * (w + 0.01)), 0.011);
      return;
    }
    if (STY == 4) {
      {
        const L = [];
        for (let i = 0; i <= 18; i++) L.push(P(a + (arc * i) / 18, 0.014));
        for (let i = 18; i >= 0; i--) L.push(P(a + (arc * i) / 18, -0.004));
        pan(B, C, L, w * 2.5, M);
      }
      for (const z of [-1, 1]) {
        pipe(
          B,
          C,
          Array.from({ length: 7 }, (_, i) => V(p.x + P(a + (arc * i) / 6, 0.004)[0], p.y + P(a + (arc * i) / 6, 0.004)[1], z * w * 1.25)),
          0.012,
        );
        for (let i = 0; i < 3; i++) {
          const t = a + arc * (0.15 + i * 0.35),
            q9 = P(t, 0);
          bar(B, 'steel', V(p.x, p.y, z * (w * 1.25 + 0.012)), V(p.x + q9[0], p.y + q9[1], z * w * 1.25), 0.01);
          cyl(B, 'steel', 0.02, 0.02, T(p.x + q9[0] * 0.985, p.y + q9[1] * 0.985, z * (w * 1.25 + 0.01), H), 0.02, 6);
        }
      }
      return;
    }
    /* rétro : grandes joues ; fuselé : la roue disparaît à moitié */
    const f = STY == 3,
      a1 = a - (f ? 0.12 : 0.1),
      A9 = arc + (f ? 0.34 : 0.3),
      d = f ? 0.74 : 0.24;
    garde0(B, C, p, R, m, hw, a1, A9);
    for (const z of [-1, 1]) {
      const L = [];
      for (let i = 0; i <= 16; i++) L.push(P(a1 + (A9 * i) / 16, 0.01));
      for (let i = 16; i >= 0; i--) {
        const u = i / 16,
          k = d * R * (f ? 0.12 + 0.88 * Math.sin(u * PI) ** 0.8 : 0.35 + 0.65 * Math.sin(u * PI));
        L.push(P(a1 + A9 * u, -k));
      }
      pan(B, C, L, 0.02, M.clone().multiply(T(0, 0, z * (w + m * 0.3))), 0.006);
      if (!f)
        pipe(
          B,
          'chrome',
          Array.from({ length: 9 }, (_, i) => {
            const u = i / 8,
              k = d * R * (0.35 + 0.65 * Math.sin(u * PI)),
              q9 = P(a1 + A9 * u, -k);
            return V(p.x + q9[0], p.y + q9[1], z * (w + m * 0.3 + 0.012));
          }),
          0.009,
        );
    }
  };
  /* réservoir : k gonfle, posé à (x, y), penché de a, longueur L, hauteur h, demi-largeur w */
  function reserv(B, C, x, y, a, L, h, w, k = 1) {
    if (PS('pr') != STY) return selon(PS('pr'), () => reserv(B, C, x, y, a, L, h, w, k));
    const M = T(x, y, 0, 0, 0, a),
      at = (q, v, z) => V(q, v, z).applyMatrix4(M);
    if (STY == 1) {
      coque(
        B,
        C,
        [
          [-L * 0.5, -h * 0.2, h * 0.16 * k, w * 0.42, 0.03, 0.02],
          [-L * 0.16, -h * 0.36, h * 0.42 * k, w * 0.8, 0.04, 0.03],
          [L * 0.24, -h * 0.4, h * 0.66 * k, w * 1.12, 0.05, 0.03],
          [L * 0.44, -h * 0.22, h * 0.4 * k, w * 0.8, 0.04, 0.03],
        ],
        1,
        M,
      );
      for (const z of [-1, 1])
        pan(
          B,
          'dark',
          [
            [-L * 0.1, -h * 0.2],
            [L * 0.26, -h * 0.24],
            [L * 0.3, h * 0.1],
            [L * 0.02, h * 0.02],
          ],
          0.014,
          M.clone().multiply(T(0, 0, z * w * 0.99, 0, z * -0.1, 0)),
        );
    }
    if (STY == 2) {
      ball(B, C, 0, 0, 0, 1, 1, 1);
      const e = B.list.pop();
      e.g.dispose();
      put(B, C, new THREE.SphereGeometry(1, 28, 18), M.clone().multiply(TS(L * 0.04, 0, 0, L * 0.5, h * 0.56 * k, w * 1.12)));
      put(B, C, new THREE.SphereGeometry(1, 24, 16), M.clone().multiply(TS(L * 0.2, h * 0.08, 0, L * 0.3, h * 0.56 * k, w * 1.2)));
      for (const z of [-1, 1]) {
        pipe(
          B,
          'chrome',
          [
            at(-L * 0.4, -h * 0.05, z * w * 0.62),
            at(-L * 0.1, h * 0.08, z * w * 1.12),
            at(L * 0.2, h * 0.12, z * w * 1.22),
            at(L * 0.44, h * 0.06, z * w * 0.8),
          ],
          w * 0.06,
        );
        put(B, 'rubber', new THREE.SphereGeometry(1, 18, 12), M.clone().multiply(TS(-L * 0.2, -h * 0.02, z * w * 0.82, L * 0.15, h * 0.26, w * 0.3)));
      }
    }
    if (STY == 3)
      coque(
        B,
        C,
        [
          [-L * 0.62, -h * 0.16, h * 0.12, w * 0.3, 0.03, 0.03],
          [-L * 0.3, -h * 0.3, h * 0.34 * k, w * 0.72, 0.05, 0.05],
          [L * 0.1, -h * 0.34, h * 0.54 * k, w * 1.02, 0.06, 0.05],
          [L * 0.42, -h * 0.22, h * 0.36 * k, w * 0.78, 0.05, 0.05],
          [L * 0.58, -h * 0.06, h * 0.14, w * 0.3, 0.03, 0.03],
        ],
        6,
        M,
      );
    if (STY == 4) {
      const H9 = h * (0.72 + 0.28 * k);
      put(
        B,
        C,
        (() => {
          const g9 = grp(B);
          box(g9, C, L * 0.84, H9, w * 1.9, T(0, h * 0.04, 0), 0.025);
          const q = g9.list.pop().g;
          g9.removeFromParent();
          return q;
        })(),
        M,
      );
      for (const z of [-1, 1])
        for (const e of [-1, 1]) {
          const p = at(-L * 0.32, h * 0.04 - e * H9 * 0.36, z * w * 0.955),
            q = at(L * 0.32, h * 0.04 + e * H9 * 0.36, z * w * 0.955);
          bar(B, C, p, q, w * 0.07);
        }
      for (const e of [-0.24, 0.24])
        pipe(
          B,
          'leather',
          [
            at(L * e, h * 0.04 - H9 * 0.5, -w * 0.98),
            at(L * e, h * 0.05 + H9 * 0.5, -w * 0.98),
            at(L * e, h * 0.05 + H9 * 0.52, 0),
            at(L * e, h * 0.05 + H9 * 0.5, w * 0.98),
            at(L * e, h * 0.04 - H9 * 0.5, w * 0.98),
          ],
          w * 0.055,
        );
    }
    const c = at(L * 0.16, h * (STY == 1 ? 0.6 : STY == 4 ? 0.42 : STY == 2 ? 0.6 : 0.52) * k, 0);
    cyl(B, STY == 4 ? 'steel' : 'chrome', Math.min(0.06, w * 0.32), 0.05, T(c.x, c.y, 0, 0, 0, a));
    if (EN9) tor(B, ['', 'hv', 'bleu'][EN9], Math.min(0.06, w * 0.32) + 0.014, 0.012, T(c.x, c.y, 0, 0, 0, a).multiply(T(0, 0, 0, H)));
  }
  const garde0 = (B, C, p, R, m, hw, a, arc) =>
    put(B, C, new THREE.TorusGeometry(R, m, 10, 40, arc), TS(p.x, p.y, 0, 1, 1, Math.max(1, (hw + 0.034) / m), 0, 0, a));
  let EXV = 0,
    STY = 0,
    SVC = 'veh',
    SGB = 0;
  /* une tôle découpée à plat : contour en x, y, épaisseur en z */
  const pan = (G, role, P, th, m, b = 0) => {
    const h = new THREE.Shape(P.map((p) => new THREE.Vector2(p[0], p[1]))),
      g = new THREE.ExtrudeGeometry(
        h,
        b ? { depth: th - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1 } : { depth: th, bevelEnabled: false },
      );
    g.translate(0, 0, b ? -(th / 2 - b) : -th / 2);
    put(G, role, g, m);
  };
  /* un anneau dont l'axe suit une direction quelconque */
  const anneau = (G, m, R, r, p, d) =>
    put(
      G,
      m,
      new THREE.TorusGeometry(R, r, 6, 22),
      new THREE.Matrix4().compose(p.clone(), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d), V(1, 1, 1)),
    );
  /* le pot, posé au point A et couché le long de d ; rend le bout de la sortie. er : rayon du tube qui arrive */
  function silencieux(G, s, A, d, r, L, er) {
    const K = s.ke | 0,
      m = s.ks == 2 ? 'tita' : 'chrome',
      P = (t) => A.clone().addScaledVector(d, t * L),
      b = (q, a, c, r0, r1 = r0) => bar(G, q, P(a), P(c), r0, r1);
    anneau(G, 'dark', er * 1.25, er * 0.3, A, d);
    if (K == 1) {
      b(m, 0, 0.9, er * 1.12);
      b(m, 0.9, 1.02, er * 1.12, er * 1.6);
      b('dark', 1.012, 1.024, er * 1.42);
      return P(1.03);
    }
    if (K == 2) {
      const R = r * 1.42;
      b(m, 0, 0.1, er, R);
      b(m, 0.1, 0.98, R);
      for (const t of [0.2, 0.54, 0.88]) anneau(G, 'dark', R * 1.01, r * 0.11, P(t), d);
      b('dark', 0.98, 1.0, R * 0.94);
      const w = V(0, 1, 0).cross(d);
      if (w.length() < 0.1) w.set(0, 0, 1);
      w.normalize().multiplyScalar(R * 0.45);
      for (const o of [-1, 1])
        bar(
          G,
          m,
          P(0.98).addScaledVector(w, o),
          P(1.0)
            .addScaledVector(w, o)
            .addScaledVector(d, r * 1.3),
          r * 0.36,
        );
      return P(1.05);
    }
    if (K == 3) {
      b(m, 0, 1.08, er, r * 1.75);
      anneau(G, m, r * 1.72, r * 0.16, P(1.08), d);
      b('dark', 1.07, 1.085, r * 1.6);
      return P(1.1);
    }
    if (!K && s.dt == 1) {
      b(m, 0, 0.34, er, r * 1.55);
      b(m, 0.34, 0.56, r * 1.55);
      b(m, 0.56, 0.84, r * 1.55, er * 0.8);
      b(m, 0.84, 1.12, er * 0.8);
      return P(1.13);
    }
    b(m, 0, 0.12, er, r);
    b(m, 0.12, 0.88, r);
    b(m, 0.88, 1, r, r * 0.55);
    bar(G, 'dark', P(0.99), P(1).addScaledVector(d, r * 0.9), r * 0.46);
    for (const t of [0.14, 0.86]) anneau(G, 'dark', r * 1.01, r * 0.1, P(t), d);
    if (K == 4) {
      const a = Math.atan2(d.y, d.x),
        sg = Math.sign(A.z) || 1;
      for (let i = 0; i < 6; i++) {
        const p = P(0.26 + i * 0.09);
        box(G, 'dark', L * 0.05, r * 1.1, 0.012, T(p.x, p.y, p.z + sg * r * 0.985, 0, 0, a), 0.004);
      }
    }
    return P(1.02);
  }
  /* la ligne entière, d'un seul tenant : sortie du moteur, coudes, pot, colliers et pattes. o : { v: passages, a: début du pot, u: direction, r, L, f: [[attache, où sur le pot]], h: la même chose pour le pot relevé } */
  function ligne(B, G, e, s, o) {
    if (s.en && s.en != 3) return;
    const q = s.ke == 4 && o.h ? { ...o, ...o.h } : o,
      d = V(...q.u).normalize();
    e.updateMatrix();
    const E = (x, y, z) => V(x, y, z).applyMatrix4(e.matrix),
      er = Math.min(q.r * 0.74, (0.04 + (s.q || 0) * 0.012) * e.scale.x * 1.12),
      p0 = E(-0.52, 0.12, 0.36),
      A = V(...q.a);
    pipe(
      G,
      s.ks == 2 ? 'tita' : 'chrome',
      [
        E(-0.63, 0.2, 0.26),
        p0,
        ...q.v.map((p) => V(...p)),
        A.clone().addScaledVector(d, -Math.max(0.05, er * 2)),
        A.clone().addScaledVector(d, 0.01),
      ],
      er,
    );
    anneau(G, 'dark', er * 1.25, er * 0.3, p0, V(1, 0, 0).transformDirection(e.matrix));
    for (const [f, t] of q.f || []) {
      const c = A.clone().addScaledVector(d, q.L * t);
      bar(G, 'dark', V(...f), c, Math.max(0.009, q.r * 0.2));
      anneau(
        G,
        'dark',
        (s.ke == 2 ? 1.46 : s.ke == 1 ? (er / q.r) * 1.2 : s.ke == 3 ? er / q.r + ((1.75 - er / q.r) * t) / 1.08 + 0.03 : 1.04) * q.r,
        q.r * 0.12,
        c,
        d,
      );
    }
    B.out = silencieux(G, s, A, d, q.r, q.L, er);
  }
  /* une bulle : une feuille claire, cintrée, aux coins ronds, avec son joint. Rend un point de la feuille pour y visser les pattes. w, h : taille, c : cintrage, k : largeur du haut */
  function bulle(G, M, w, h, c = 0.14, k = 0.72, m = 'verre') {
    const S = (u, v) => {
        const W = (w / 2) * (1 - (1 - k) * v),
          e = Math.abs(u);
        return V(-c * u * u - h * 0.14 * v * v, h * v * (1 - 0.3 * e ** 4), u * W);
      },
      NU = 16,
      NV = 8,
      P = [];
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const q = (a, b) => S(-1 + (2 * (i + a)) / NU, (j + b) / NV);
        for (const p of [q(0, 0), q(1, 0), q(1, 1), q(0, 0), q(1, 1), q(0, 1)]) P.push(p.x, p.y, p.z);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    {
      const n = g.attributes.normal,
        E9 = 0.02,
        f = (u, v) => {
          const a = S(u + E9, v).sub(S(u - E9, v)),
            b = S(u, v + E9).sub(S(u, v - E9));
          return a.cross(b).normalize().negate();
        };
      let x = 0;
      for (let i = 0; i < NU; i++)
        for (let j = 0; j < NV; j++)
          for (const [a, b] of [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 0],
            [1, 1],
            [0, 1],
          ]) {
            const t = f(-1 + (2 * (i + a)) / NU, (j + b) / NV);
            n.setXYZ(x++, t.x, t.y, t.z);
          }
    }
    put(G, m, g, M.clone());
    const at = (u, v) => S(u, v).applyMatrix4(M),
      r = Math.max(0.006, w * 0.014),
      L = [];
    for (let j = 0; j <= 4; j++) L.push(at(-1, j / 4));
    for (let i = 1; i < 10; i++) L.push(at(-1 + i / 5, 1));
    for (let j = 4; j >= 0; j--) L.push(at(1, j / 4));
    pipe(G, 'rubber', L, r);
    pipe(
      G,
      'chrome',
      [-1, -0.5, 0, 0.5, 1].map((u) => at(u, 0)),
      r * 1.3,
    );
    return at;
  }
  /* une patte entre la bulle et le véhicule, avec sa vis */
  const patte = (G, p, q, r = 0.011) => {
    bar(G, 'chrome', p, q, r);
    sph(G, 'dark', r * 1.9, T(p.x, p.y, p.z));
  };
  /* ---------- autres engins : coques lissées, roues à la bonne taille, longueur, hauteur et équipement visibles ---------- */
  const baseT = (t) => Sim.TYPES[t]?.b || t;
  /* coque tendue sur des sections [x, bas, haut, demi-largeur, arrondi haut, arrondi bas, bombé] */
  function coque(b, role, S, n = 5, m) {
    const Y9 = STY && (role === SVC || (SGB && role == 'white')) ? STY : 0;
    if (Y9 == 1 || Y9 == 4) n = 1;
    if (Y9 == 3 && !SGB && S.length > 2) {
      const e = (a, b) => {
        const h = a[2] - a[1],
          d = Math.sign(a[0] - b[0]) * Math.min(0.09, Math.abs(a[0] - b[0]) * 0.4);
        return [a[0] + d, a[1] + h * 0.26, a[2] - h * 0.26, a[3] * 0.5, a[4], a[5], 0];
      };
      S = [e(S[0], S[1]), ...S, e(S[S.length - 1], S[S.length - 2])];
    }
    const A = [],
      cr = (a, b, c, d, t) => {
        const m0 = (c - a) / 2,
          m1 = (d - b) / 2,
          k = c - b;
        const q0 = k == 0 || m0 * k < 0 ? 0 : Math.sign(k) * Math.min(Math.abs(m0), 2.4 * Math.abs(k)),
          q1 = k == 0 || m1 * k < 0 ? 0 : Math.sign(k) * Math.min(Math.abs(m1), 2.4 * Math.abs(k));
        const u = t * t,
          v = u * t;
        return (2 * v - 3 * u + 1) * b + (v - 2 * u + t) * q0 + (3 * u - 2 * v) * c + (v - u) * q1;
      };
    for (let i = 0; i < S.length - 1; i++)
      for (let j = 0; j < n + (i == S.length - 2 ? 1 : 0); j++) {
        const t = j / n,
          g = (k) => {
            const q = (i) => S[Math.max(0, Math.min(S.length - 1, i))][k] ?? [0, 0, 0, 0, 0.06, 0.04, 0][k];
            return n < 2 ? q(i) + (q(i + 1) - q(i)) * t : k ? cr(q(i - 1), q(i), q(i + 1), q(i + 2), t) : q(i) + (q(i + 1) - q(i)) * t;
          };
        A.push([0, 1, 2, 3, 4, 5, 6].map(g));
      }
    const R = A.map(([x, y0, y1, w, rt, rb, c]) => {
      const h = Math.max(0.002, y1 - y0);
      w = Math.max(0.002, w);
      if (Y9 == 1) {
        rt = Math.max(rt * 1.25, Math.min(h, w) * (SGB ? 0.16 : 0.3));
        rb = Math.max(rb, Math.min(h, w) * (SGB ? 0.06 : 0.24));
        c = 0;
      }
      if (Y9 == 2) {
        rt = SGB ? Math.min(0.36, rt * 1.7) : rt * 2;
        rb *= SGB ? 1.2 : 1.9;
        c = (c || 0) + (SGB ? 0.02 : h * 0.07);
      }
      if (Y9 == 3) {
        rt = SGB ? Math.min(0.38, rt * 1.45) : Math.max(rt, h * 0.47);
        rb = SGB ? Math.min(0.14, rb * 1.8) : Math.max(rb, h * 0.4);
        c = (c || 0) + (SGB ? 0.03 : h * 0.04);
      }
      if (Y9 == 4) {
        rt = rb = Math.min(0.022, h * 0.2);
        c = 0;
      }
      const pl = Y9 == 1 ? 1 : 0,
        cz = pl && !SGB ? 0.95 : 1;
      rb = Math.max(0.001, Math.min(rb, w * 0.97, h * 0.49));
      rt = Math.max(0.001, Math.min(rt, w * 0.97, h * 0.49));
      const P = [
        [0, y0],
        [w - rb, y0],
      ];
      for (let k = 1; k <= 4; k++) {
        const a = (k / 4) * H;
        P.push(pl ? [(w - rb + (k / 4) * rb) * (k == 4 ? cz : 1), y0 + (rb * k) / 4] : [w - rb + Math.sin(a) * rb, y0 + rb - Math.cos(a) * rb]);
      }
      P.push([w, (y0 + y1) / 2]);
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * H;
        P.push(
          pl
            ? [(w - (rt * k) / 6) * (k ? 1 : cz), y1 - rt + (rt * k) / 6]
            : [w - rt + Math.cos(a) * rt, y1 - rt + Math.sin(a) * rt + c * (k / 6) * 0.5],
        );
      }
      P.push([0, y1 + c]);
      P.x = x;
      P.m = (y0 + y1) / 2;
      return P;
    });
    const V3 = [],
      tri = (...q) => {
        for (const p of q) V3.push(...p);
      };
    for (let i = 0; i < R.length - 1; i++)
      for (let j = 0; j < R[0].length - 1; j++)
        for (const s of [1, -1]) {
          const g = (i, j) => [R[i].x, R[i][j][1], R[i][j][0] * s],
            a = g(i, j),
            b1 = g(i + 1, j),
            c = g(i, j + 1),
            d = g(i + 1, j + 1);
          if (s > 0) {
            tri(a, b1, c);
            tri(b1, d, c);
          } else {
            tri(a, c, b1);
            tri(b1, c, d);
          }
        }
    for (const e of [0, R.length - 1])
      for (let j = 0; j < R[0].length - 1; j++)
        for (const s of [1, -1]) {
          const g = (j) => [R[e].x, R[e][j][1], R[e][j][0] * s],
            a = g(j),
            b1 = g(j + 1),
            c = [R[e].x, R[e].m, 0];
          (e == 0) == s > 0 ? tri(a, b1, c) : tri(b1, a, c);
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V3, 3));
    Y9 == 1 || Y9 == 4 ? g.computeVertexNormals() : smooth(g);
    return put(b, role, g, m);
  }
  /* pneu d'engin ou de voiture : flancs, bande de roulement, rainures ou crampons, liseré de la gomme */
  function pneu4(w, s, R, h, rr, L) {
    const tour = (role, P, n = 44) =>
        put(
          w,
          role,
          new THREE.LatheGeometry(
            P.map((q) => new THREE.Vector2(q[0], q[1])),
            n,
          ),
          T(0, 0, 0, H),
        ),
      e = R * 0.05,
      D = [
        [rr, -h * 0.8],
        [rr + e, -h * 0.95],
        [R * 0.8, -h],
        [R * 0.88, -h * 0.985],
        [R * 0.945, -h * 0.9],
        [R * 0.982, -h * 0.74],
        [R, -h * 0.52],
      ],
      gv = Math.min(0.045 * R, 0.013),
      gw = Math.min(h * 0.07, 0.009),
      P = [...D];
    if (!L && s.tr)
      for (const g of h > 0.09 ? [-0.36, 0, 0.36] : [-0.3, 0.3])
        P.push([R, g * h - gw], [R - gv, g * h - gw * 0.7], [R - gv, g * h + gw * 0.7], [R, g * h + gw]);
    tour(TYR, [...P, ...D.map((q) => [q[0], -q[1]]).reverse()], 52);
    {
      const a = rr + e + (R * 0.8 - rr - e) * 0.45,
        k = R * 0.016,
        z = h * 0.985;
      for (const q of [-1, 1]) {
        const b = [
          [a - k, q * (z - 0.012)],
          [a - k, q * (h + 0.002)],
          [a + k, q * (h + 0.002)],
          [a + k, q * (z - 0.012)],
        ];
        tour(gomL(s.d), q > 0 ? b.reverse() : b, 52);
      }
    }
    if (L) {
      const n = L > 2 ? 13 : L > 1 ? 18 : Math.round(20 + R * 14),
        tg = ((2 * PI * R) / n) * (L > 1 ? 0.34 : 0.5),
        hr = R * (L > 2 ? 0.2 : L > 1 ? 0.13 : 0.1),
        lc = h * (L > 1 ? 0.84 : 0.56),
        ls = Math.hypot(0.12 * R, 0.42 * h) * 1.02,
        cs = Math.atan2(0.12 * R, 0.42 * h),
        tw2 = L > 1 ? 0.55 : 0.12,
        M4 = THREE.Matrix4;
      for (let i = 0; i < n; i++)
        for (const k of [-1, 1]) {
          const a = ((i + (k > 0 ? 0.5 : 0)) * PI * 2) / n;
          put(
            w,
            TYR,
            new THREE.BoxGeometry(hr, tg, lc),
            new M4().makeRotationZ(a).multiply(T(R + hr * 0.1, 0, k * h * (L > 1 ? 0.4 : 0.28), k * tw2, 0, 0)),
          );
          put(
            w,
            TYR,
            new THREE.BoxGeometry(hr, tg * 0.92, ls),
            new M4().makeRotationZ(a - ((L > 1 ? 0.25 : 0.06) * h) / R).multiply(T(R * 0.94 + hr * 0.08, 0, k * h * 0.77, k * tw2 * 0.4, -k * cs, 0)),
          );
        }
    } else if (s.tr) {
      const n = Math.round(24 + R * 40);
      for (let i = 0; i < n; i++)
        for (const k of [-1, 1])
          put(
            w,
            'dark',
            new THREE.BoxGeometry(0.0035, ((2 * PI * R) / n) * 0.13, h * 0.2),
            new THREE.Matrix4()
              .makeRotationZ(((i + (k > 0 ? 0.5 : 0)) * PI * 2) / n)
              .multiply(T(R * 0.991, 0, k * h * 0.63, 0, -k * Math.atan2(0.018 * R, 0.22 * h), 0)),
          );
    }
  }
  /* roue d'engin : largeur, sculpture, jante et disque suivent les réglages */
  /* jante ouverte : une gorge creuse à la place du bouchon noir. On voit le disque et l'étrier entre les branches */
  const OUV9 = new Set([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13]),
    fut9 = (w, r, l) => {
      const P = [
        [r, -l / 2],
        [r, l / 2],
        [r * 0.95, l / 2],
        [r * 0.925, l * 0.36],
        [r * 0.925, -l * 0.36],
        [r * 0.95, -l / 2],
        [r, -l / 2],
      ].map((q) => new THREE.Vector2(...q));
      put(w, RIM || 'alu', new THREE.LatheGeometry(P, 48), T(0, 0, 0, H));
      cyl(w, 'dark', r * 0.16, l * 0.5, T(0, 0, 0, H), r * 0.16, 20);
    };
  function roue4(...a) {
    RIM = RJ;
    const w = roue40(...a);
    RIM = null;
    return w;
  }
  function roue40(B, C, s, x, z, R, tw, o = {}) {
    const st = grp(B, T(x, R, z)),
      w = grp(st),
      sg = Math.sign(z),
      rr = R * (o.rr || 0.6),
      ax = T(0, 0, 0, H),
      tour = (role, P, n = 44) =>
        put(
          w,
          role,
          new THREE.LatheGeometry(
            P.map((q) => new THREE.Vector2(q[0], q[1])),
            n,
          ),
          ax,
        );
    tw *= 0.72 + (s.lw ?? 4) * 0.07;
    w.R9 = R;
    B.wheels.push(w);
    if (o.dir) B.front.push(st);
    const h = tw / 2;
    pneu4(w, s, R, h, rr, o.lug || (s.tr == 2 ? 1 : 0));
    const f = sg * h * 0.7,
      J = FR9?.d6 | 0;
    tor(w, 'chrome', rr * 0.97, (0.012 * R) / 0.29, T(0, 0, sg * h * 0.84));
    if (OUV9.has(J)) fut9(w, rr * 0.985, tw * 0.9);
    else cyl(w, 'dark', rr * 0.98, tw * 0.7, ax, rr * 0.98, 32);
    if (J) car9().jante(w, rr * 0.97, sg * tw * 0.37, sg, RIM, C, J);
    else if (EN9 == 1) {
      const e = f * (o.cr || 1);
      cyl(w, 'glassd', rr * 0.94, 0.024, T(0, 0, e, H), rr * 0.94, 36);
      for (let i = 0; i < 6; i++)
        box(
          w,
          RIM || C,
          rr * 0.2,
          rr * 0.5,
          0.016,
          T(-Math.sin((i * PI) / 3) * rr * 0.58, Math.cos((i * PI) / 3) * rr * 0.58, e + sg * 0.012, 0, 0, (i * PI) / 3 + 0.35),
          0.005,
        );
      cyl(w, C, rr * 0.2, 0.03, T(0, 0, e + sg * 0.01, H), rr * 0.2, 20);
      tor(w, 'hv', rr * 0.9, 0.007, T(0, 0, e + sg * 0.014));
    } else {
      cyl(w, o.rim || 'white', rr * 0.93, 0.02, T(0, 0, f * (o.cr || 1), H), rr * 0.8, 32);
      if (EN9 == 2) tor(w, 'bleu', rr * 0.74, 0.012, T(0, 0, f * (o.cr || 1) + sg * 0.012));
      cyl(w, C, rr * 0.5, 0.04, T(0, 0, f * (o.cr || 1), H), rr * 0.42, 24);
      ball(w, 'chrome', 0, 0, f * (o.cr || 1) + sg * 0.02, rr * 0.2, rr * 0.2, 0.03);
      for (let i = 0; i < 6; i++)
        cyl(w, 'dark', rr * 0.06, 0.03, T(Math.cos((i * PI) / 3) * rr * 0.72, Math.sin((i * PI) / 3) * rr * 0.72, f * (o.cr || 1), H));
    }
    /* sous une jante ouverte, le frein est logé dans la roue, derrière les branches */
    const ouv = OUV9.has(J),
      dr = Math.min(rr * (ouv ? 0.76 : 0.9), ((0.09 + s.z * 0.0105) * R) / 0.29),
      zi = ouv ? z + sg * (h * 0.74 - rr * 0.08 - (0.03 * R) / 0.29) : z - sg * (h + 0.035),
      o9 = ouv ? [0, 0, zi - z] : [x, R, zi],
      G9 = ouv ? st : B,
      k9 = (R / 0.29) * (ouv ? 0.85 : 1),
      Mf = T(...o9).multiply(new THREE.Matrix4().makeScale(1, 1, sg));
    RIM = null;
    raide(G9, null, null, () => {
      disque9(G9, s.zm, dr, T(...o9, 0, sg < 0 ? PI : 0), k9);
      etrier9(G9, s, dr, Mf, k9);
    });
    return st;
  }
  const ressort = (F, s, x, y0, y1, z, k = 1) => raide(F, V(x, y0, z), V(x, y1, z * 0.96), () => ressort0(F, s, x, y0, y1, z, k));
  function ressort0(F, s, x, y0, y1, z, k = 1) {
    if (s.ts == 2) {
      const h = y1 - y0;
      for (let i = 0; i < 3; i++) ball(F, 'rubber', x, y0 + h * (0.28 + i * 0.22), z, 0.062 * k, h * 0.15, 0.062 * k);
      cyl(F, 'steel', 0.05 * k, 0.03, T(x, y1 - 0.01, z));
      pipe(F, 'bleu', [V(x, y1, z), V(x - 0.08, y1 + 0.04, z * 0.9), V(x - 0.2, y1, z * 0.8)], 0.009);
      return;
    }
    if (s.ts == 3) {
      cyl(F, 'gold', 0.026 * k, 0.13 * k, T(x - 0.06 * k, y1 - 0.08, z), 0.026 * k, 14);
      pipe(F, 'cable', [V(x - 0.06 * k, y1, z), V(x - 0.14, y1 + 0.03, z * 0.9), V(x - 0.24, y1 - 0.04, z * 0.75)], 0.008);
    }
    if (s.ts) for (const q of [y0 + 0.02, y0 + 0.1]) bar(F, 'dark', V(x - 0.02, q, z), V(x - 0.02, q, z * 0.45), 0.012);
    const n = 6,
      da = (0.02 + s.am * 0.0036) * k,
      sr = (0.01 + s.sp * 0.002) * k;
    bar(F, 'chrome', V(x, y0, z), V(x, y1, z * 0.96), da);
    for (let i = 0; i < n; i++) tor(F, 'red', da + 0.024 * k, sr, T(x, y0 + (y1 - y0) * (0.2 + i * 0.125), z * (1 - (0.02 * i) / n), H));
  }
  /* phares au choix sur les engins : les mêmes familles que sur les voitures, autour du même point */
  const phareX = (U, s, x, y, z, r) => {
    const v = s.oe | 0,
      sg = Math.sign(z) || 1;
    if (v == 1) {
      ball(U, 'chrome', x - r * 0.95, y, z, r * 1.65, r * 1.12, r * 1.12, -0.08);
      ball(U, 'glass', x + r * 0.35, y, z, r * 0.9, r * 0.86, r * 0.86);
    }
    if (v == 2) {
      ball(U, 'sombre', x - r * 0.2, y, z, r * 0.95, r * 0.8, r * 1.7);
      for (const o of [-0.62, 0.5]) ball(U, 'glass', x + r * 0.42, y, z + o * r * sg, r * 0.4, r * 0.5, r * 0.5);
      ball(U, 'verre', x, y, z, r * 1.02, r * 0.84, r * 1.75);
    }
    if (v == 3) {
      for (const o of [-1, 1]) {
        const q = r * (o * sg < 0 ? 0.8 : 1),
          zz = z + o * r * 1.02;
        cyl(U, 'dark', q, r * 0.9, T(x, y, zz, 0, 0, H), q * 0.9, 26);
        cyl(U, 'glass', q * 0.9, r * 0.2, T(x + r * 0.8, y, zz, 0, 0, H), q * 0.9, 24);
      }
    }
    if (v == 4) {
      box(U, 'dark', r * 0.9, r * 1.1, r * 3.8, T(x, y, z), r * 0.3);
      box(U, 'glass', r * 0.3, r * 0.44, r * 3.3, T(x + r * 0.42, y + r * 0.1, z), r * 0.1);
    }
    if (v == 5) {
      box(U, 'dark', r * 1.5, r * 0.5, r * 2.5, T(x - r * 0.1, y - r * 0.75, z), r * 0.1);
      box(U, 'sombre', r * 0.3, r * 1.5, r * 2.3, T(x - r * 0.1, y + r * 0.15, z, 0, 0, 0.3), r * 0.1);
      box(U, 'glass', r * 0.24, r * 1.05, r * 1.9, T(x + r * 0.14, y + r * 0.12, z, 0, 0, 0.3), r * 0.1);
    }
    if (v == 6) {
      cyl(U, 'dark', r * 1.35, r * 0.8, T(x - r * 0.1, y, z, 0, 0, H), r * 1.2, 6);
      for (const [a, b] of [
        [0.5, 0.3],
        [-0.5, 0.3],
        [0, -0.5],
      ])
        cyl(U, 'glass', r * 0.4, r * 0.3, T(x + r * 0.4, y + b * r, z + a * r, 0, 0, H), r * 0.4, 6);
    }
  };
  const phare = (U, s, x, y, z, r) => {
    if (s.oe > 0) return phareX(U, s, x, y, z, r);
    const STY = PS('pt');
    if (STY && !EN9) {
      const sg = Math.sign(z) || 1;
      if (STY == 1) {
        box(U, 'dark', r * 1.5, r * 1.15, r * 3, T(x, y, z), 0.008);
        for (const o of [-0.62, 0.62]) box(U, 'glass', r * 0.3, r * 0.55, r * 1.05, T(x + r * 0.72, y, z + o * r), 0.004);
      }
      if (STY == 2) {
        ball(U, 'chrome', x - r * 0.75, y + r * 0.25, z, r * 1.7, r * 1.28, r * 1.28);
        cyl(U, 'glass', r * 1.12, r * 0.3, T(x + r * 1.05, y + r * 0.25, z, 0, 0, H), r * 1.12, 26);
      }
      if (STY == 3) {
        ball(U, 'chrome', x - r * 0.35, y, z, r * 0.8, r * 0.7, r * 0.7);
        ball(U, 'glass', x + r * 0.1, y, z, r * 0.7, r * 0.5, r * 0.5);
        ball(U, 'verre', x - r * 0.4, y, z, r * 2.1, r * 1.12, r * 1.2, -0.3);
      }
      if (STY == 4) {
        box(U, 'steel', r * 0.7, r * 2.5, r * 2.5, T(x - r * 0.3, y, z), 0.006);
        cyl(U, 'dark', r * 1.05, r * 0.8, T(x + r * 0.2, y, z, 0, 0, H), r * 1.05, 20);
        cyl(U, 'glass', r * 0.92, r * 0.3, T(x + r * 0.9, y, z, 0, 0, H), r * 0.92, 20);
        for (const o of [-0.5, 0, 0.5]) bar(U, 'steel', V(x + r * 1.35, y - r, z + o * r), V(x + r * 1.35, y + r, z + o * r), r * 0.07);
        for (const o of [-1, 1])
          for (const e of [-1, 1]) cyl(U, 'dark', r * 0.14, r * 0.2, T(x + r * 0.1, y + o * r, z + e * r, 0, 0, H), r * 0.14, 6);
      }
      return;
    }
    if (EN9 == 1) {
      const p = s.ph | 0;
      box(U, 'glassd', r * 0.9, r * (p == 1 ? 1.9 : 1.15), r * 2.5, T(x, y, z), 0.015);
      if (p == 2) for (const o of [-0.75, 0, 0.75]) box(U, 'led', r * 0.3, r * 0.42, r * 0.42, T(x + r * 0.42, y, z + o * r), 0.006);
      else
        for (let i = 0; i <= p; i++) box(U, 'led', r * 0.3, r * 0.26, r * 2.2, T(x + r * 0.42, y + (p ? (i - 0.5) * r * 0.9 : r * 0.15), z), 0.005);
      return;
    }
    if (EN9 == 2) halo(U, x + r * 0.62, y, z, r * 1.18);
    if (s.ph == 1) {
      box(U, 'chrome', r * 0.9, r * 1.7, r * 2.3, T(x, y, z), 0.015);
      box(U, 'glass', r * 0.4, r * 1.35, r * 2, T(x + r * 0.42, y, z), 0.01);
    } else if (s.ph == 2)
      for (const o of [-1, 1]) {
        ball(U, 'chrome', x - r * 0.1, y, z + o * r * 0.8, r * 0.85, r * 0.72, r * 0.72);
        ball(U, 'glass', x + r * 0.4, y, z + o * r * 0.8, r * 0.72, r * 0.62, r * 0.62);
      }
    else {
      ball(U, 'chrome', x - r * 0.25, y, z, r * 1.15, r, r);
      ball(U, 'glass', x + r * 0.45, y, z, r, r * 0.92, r * 0.92);
    }
  };
  const volant = (U, x, y, z, r, a) => {
    if (FR9?.n1) return car9().volant(U, x, y, z, r, a, FR9.n1 | 0);
    tor(U, 'dark', r, 0.014, T(x, y, z, 0, H, 0).multiply(T(0, 0, 0, a)));
    for (const q of [0, 2.1, 4.2])
      bar(U, 'steel', V(x, y, z), V(x - Math.sin(a) * Math.cos(q) * r, y + Math.cos(a) * Math.cos(q) * r, z + Math.sin(q) * r), 0.007);
  };
  /* profil d'aile de course : nez en bas devant, bord de fuite relevé derrière, ventre bombé dessous. L'air écrase la voiture au sol. a : l'angle */
  const profil = (G, m, c, w, x, y, z, a, rx = 0) => {
    const sh = new THREE.Shape(),
      N = 12,
      P = [];
    const q = (t) => 0.6 * c * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4),
      cb = (t) => -c * 0.34 * t * (1 - t);
    for (let i = 0; i <= N; i++) {
      const t = (i / N) ** 1.4;
      P.push([c * (0.5 - t), cb(t) + q(t)]);
    }
    for (let i = N; i > 0; i--) {
      const t = (i / N) ** 1.4;
      P.push([c * (0.5 - t), cb(t) - q(t) - 0.001]);
    }
    sh.moveTo(...P[0]);
    for (const p of P.slice(1)) sh.lineTo(...p);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -w / 2);
    put(G, m, g, T(x, y, z, rx, 0, -a));
  };
  /* une aile et son volet, entre deux plaques */
  const aile2 = (G, C, c, w, x, y, a, pl = 'dark', h = 1) => {
    profil(G, C, c, w, x, y, 0, a);
    const f = a > 0.1,
      d = a + Math.max(0.16, 0.42 - a * 0.45),
      bx = x - Math.cos(a) * c * 0.5,
      by = y + Math.sin(a) * c * 0.5;
    if (f) profil(G, C, c * 0.42, w, bx - Math.cos(d) * c * 0.2, by + Math.sin(d) * c * 0.2 + c * 0.05, 0, d);
    const L = c * (f ? 1.42 : 1.12),
      H9 = c * ((f ? 0.5 : 0.42) + Math.sin(a) * 0.9) * h;
    for (const z of [-1, 1])
      box(G, pl, L, c * (f ? 0.5 : 0.4) * h, 0.014, T(x - (f ? c * 0.16 : 0), y + (f ? c * 0.1 : 0), (z * w) / 2, 0, 0, -a * 1.05), 0.005);
  };
  /* un aileron entier : a, son angle vrai ; pied [x, y, z], là où il tient à la caisse. La lame pivote sur place, elle ne monte pas */
  const voile = (U, C, v, a, c, w, x, y, pied) => {
      const [px, py, pz] = pied,
        Z = [-1, 1],
        pat = (m, r, dy = 0) => {
          for (const z of Z)
            pipe(
              U,
              m,
              [
                V(px, py, z * pz),
                V((px + x) / 2 + 0.02, (py + y + dy) / 2 + 0.03, (z * (pz + w * 0.28)) / 2),
                V(x + 0.02, y + dy - c * 0.06, z * w * 0.28),
              ],
              r,
            );
        };
      if (v == 1) {
        profil(U, C, c * 0.84, w, x, y, 0, a);
        for (const z of Z) box(U, C, c * 0.96, c * 0.26, 0.009, T(x, y, (z * w) / 2, 0, 0, -a), 0.004);
        pat('dark', 0.011);
        return;
      }
      if (v == 2) {
        aile2(U, C, c, w, x, y, a, 'dark', 0.01);
        profil(U, C, c * 0.72, w * 0.985, x + c * 0.06, y + c * 0.7, 0, a * 0.8);
        for (const z of Z) box(U, 'dark', c * 1.42, c * 1.36, 0.016, T(x - c * 0.06, y + c * 0.34, (z * w) / 2, 0, 0, -a * 0.9), 0.006);
        pat('dark', 0.016);
        return;
      }
      if (v == 3) {
        profil(U, 'frmc', c, w, x, y, 0, a);
        const d = a + 0.3,
          bx = x - Math.cos(a) * c * 0.5,
          by = y + Math.sin(a) * c * 0.5;
        profil(U, C, c * 0.34, w, bx - Math.cos(d) * c * 0.17, by + Math.sin(d) * c * 0.17 + c * 0.05, 0, d);
        const h = c * 0.52,
          MP = (z) => T(x, y, (z * w) / 2, 0, 0, -a * 0.9);
        for (const z of Z) {
          pan(
            U,
            'frmc',
            [
              [c * 0.62, -h * 0.2],
              [c * 0.5, h * 0.55],
              [-c * 0.1, h * 0.7],
              [-c * 0.72, h * 1.05],
              [-c * 0.82, h * 0.2],
              [-c * 0.5, -h * 0.75],
              [c * 0.3, -h * 0.8],
            ],
            0.012,
            MP(z),
            0.003,
          );
          pan(
            U,
            C,
            [
              [c * 0.56, -h * 0.16],
              [c * 0.46, h * 0.5],
              [c * 0.38, h * 0.5],
              [c * 0.46, -h * 0.2],
            ],
            0.016,
            MP(z),
            0.002,
          );
          box(
            U,
            'frmc',
            c * 0.22,
            Math.hypot(x - px, y - py) + 0.02,
            0.014,
            T((x + px) / 2, (y + py) / 2 - c * 0.04, z * w * 0.22, 0, 0, Math.atan2(px - x, y - py)),
            0.004,
          );
        }
        return;
      }
      if (v == 4) {
        const X = px - c * 0.2,
          Y = py + 0.035 + Math.sin(a) * c * 0.3;
        profil(U, C, c * 0.66, w * 0.94, X, Y + 0.02, 0, a + 0.1);
        for (const z of [-0.8, -0.3, 0.3, 0.8]) box(U, 'dark', c * 0.3, Y - py + 0.03, 0.018, T(X + c * 0.08, (Y + py) / 2, z * w * 0.47), 0.004);
        for (const z of Z) box(U, C, c * 0.6, c * 0.16, 0.02, T(X, Y + 0.01, z * w * 0.47), 0.006);
        return;
      }
      if (v == 5) {
        aile2(U, C, c, w, x, y, a);
        for (const z of Z) {
          const q = z * w * 0.2;
          pipe(
            U,
            'chrome',
            [
              V(px + 0.03, py, z * pz * 0.8),
              V(x + c * 0.86, y - c * 0.1, q),
              V(x + c * 0.74, y + c * 0.36, q),
              V(x + c * 0.34, y + c * 0.46, q),
              V(x + c * 0.06, y + c * 0.16, q),
            ],
            0.014,
          );
          bar(U, 'dark', V(x + c * 0.2, y + c * 0.05, q), V(x - c * 0.1, y + c * 0.12 + Math.sin(a) * c * 0.1, q), 0.012);
        }
        return;
      }
      if (v == 6) {
        const Y = y + 0.3;
        profil(U, C, c * 1.02, w, x, Y, 0, a);
        for (const z of Z) {
          box(U, C, c * 1.08, c * 0.36, 0.01, T(x, Y, (z * w) / 2, 0, 0, -a), 0.004);
          for (const o of [-0.28, 0.26]) bar(U, 'steel', V(px + o * c * 0.8, py, z * pz), V(x + o * c, Y - o * Math.sin(a) * c, z * w * 0.34), 0.011);
        }
        for (const z of Z) bar(U, 'steel', V(px, py + 0.02, z * pz), V(x, Y - 0.02, -z * w * 0.33), 0.0045);
        return;
      }
      if (v == 7) {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) / ((n - 1) / 2),
            e = u * u;
          profil(U, C, c * (1 - e * 0.3), (w / n) * 1.06, x - c * 0.34 * e, y + c * 0.5 * e, u * w * 0.5 * 0.92, a, -u * 0.42);
        }
        for (const z of Z) box(U, 'chrome', c * 0.62, 0.02, 0.012, T(x - c * 0.36, y + c * 0.56, z * w * 0.5, 0, 0, -a), 0.004);
        pat('chrome', 0.013);
        return;
      }
      aile2(U, C, c, w, x, y, a);
      pat('dark', 0.014);
    },
    angA = (s) => 0.03 + s.wi * 0.0524;
  const bloc = (G, x, y, f) => raide(G, V(x, y - 0.01, 0), V(x, y, 0), f);
  const aile1 = (U, s, C, x, y, w, k = 1, pied) =>
      bloc(U, pied ? pied[0] : x + 0.03, pied ? pied[1] : y - 0.3, () => aile10(U, s, C, x, y, w, k, pied)),
    aile10 = (U, s, C, x, y, w, k = 1, pied) => voile(U, C, s.ws | 0, angA(s), 0.3 * k, w, x, y + 0.08, pied || [x + 0.03, y - 0.3, w * 0.28]);
  const rail = (F, s, x0, x1, y, z, k = 1) => {
    const r = (0.03 * Math.sqrt(s.ep / 1.6) + (s.ep - 1.6) * 0.008) * k,
      f = FRA[s.mf | 0];
    for (const q of [-z, z]) bar(F, f, V(x0, y, q), V(x1, y, q), r);
    const n = Math.max(3, Math.round((x1 - x0) / 0.7));
    for (let i = 0; i <= n; i++) bar(F, f, V(x0 + ((x1 - x0) * i) / n, y, -z), V(x0 + ((x1 - x0) * i) / n, y, z), r * 0.85);
    return r;
  };

  /* sortie arrière d'un grand véhicule : le tube court sous le plancher, le pot passe sous le pare-chocs */
  function queue9(B, G, s, a, r, L, f) {
    const A = V(...a),
      d = V(-1, 0, 0),
      er = r * 0.72;
    pipe(
      G,
      'steel',
      [
        V(a[0] + 1.3, a[1] + 0.06, a[2] * 0.7),
        V(a[0] + 0.7, a[1] + 0.02, a[2] * 0.85),
        V(a[0] + 0.2, a[1], a[2]),
        A.clone().addScaledVector(d, 0.01),
      ],
      er,
    );
    bar(G, 'dark', V(...f), V(a[0] - L * 0.3, a[1], a[2]), 0.014);
    B.out = silencieux(G, s, A, d, r, L, er);
  }
  /* ---------- les créations du joueur ----------
     creation.js rend des surfaces par matière ; ici on leur donne les matières du jeu. Le groupe B.peau se refait seul pendant que le doigt tire un point */
  const PEAU = {
      n: 'dark',
      t: 'sombre',
      g: 'sombre',
      c: 'chrome',
      a: 'steel',
      r: 'feur',
      R: 'feuv',
      V: 'verre',
      E: 'led',
      w: 'white',
      i: 'ciel',
      m: 'moq',
      k: 'rubber',
    },
    peau9 = (P, ty, s, C, e) => {
      const p = Crea.lire(ty, s.atl).p,
        r = Crea.maille(ty, p, e.fin || 1, { mot: bloc9(s), ...e }),
        K = Crea.SK,
        A = r.A,
        v9 = (q) => V(q[0] * K, q[1] * K, q[2] * K),
        ft = FR9?.d3 | 0;
      for (const [k, g] of Crea.surfaces(r, K))
        put(P, k == 'p' || k == 'P' ? C : k == 'v' ? (VT9 ? 'vt' + VT9 : 'vitre') : k == 'f' ? 'pbris' : PEAU[k], g);
      /* les phares, les rétroviseurs, l'aileron et l'intérieur sont ceux du jeu : ils suivent leurs réglages */
      const fl = FEL || 'phhal',
        f0 = FEL;
      FEL = fl;
      for (const [x, y, z, R, n] of A.opt)
        optU(
          P,
          T(x * K, y * K, z * K).multiply(
            new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), V(...n))),
          ),
          R * K,
        );
      if (A.esc) {
        const { L, x, y } = A.esc,
          h = 0.1;
        for (const g of [1, -1]) {
          const z = A.esc.z * g;
          box(P, C, 0.26 * K, 0.022, L * 2 * K + 0.03, T((x - 0.1) * K, (y + h) * K, z * K, 0, 0, -0.06), 0.008);
          box(P, 'sombre', 0.2 * K, h * K, L * 2 * K, T((x - 0.11) * K, (y + h / 2) * K, z * K), 0.008);
          tor(P, C, 0.043 * K + 0.012, 0.008, T((x - 0.006) * K, (y + h / 2) * K, (z - L * 0.48) * K, 0, H));
          tor(P, C, 0.043 * K + 0.012, 0.008, T((x - 0.006) * K, (y + h / 2) * K, (z + L * 0.48) * K, 0, H));
          for (const o of [-0.48, 0.48]) optU(P, T((x + 0.004) * K, (y + h / 2) * K, (z + o * L) * K), 0.043 * K);
        }
      }
      FEL = f0;
      for (const g of [1, -1]) {
        const [a, b] = A.ret.map((q) => q.map((v) => v * K));
        if (ft) car9().retro(P, C, a, b, g, 0.95, ft);
        else {
          bar(P, 'dark', V(a[0], a[1], a[2] * g), V(b[0], b[1] - 0.02, (b[2] - 0.03) * g), 0.014, 0.01);
          ball(P, C, b[0] + 0.02, b[1], b[2] * g, 0.062, 0.05, 0.078);
          ball(P, 'dark', b[0] + 0.004, b[1], b[2] * g, 0.05, 0.047, 0.075);
          ball(P, 'chrome', b[0] - 0.035, b[1], b[2] * g, 0.014, 0.04, 0.066);
        }
      }
      if (A.mob) {
        const { x, y, l } = A.mob;
        for (const z of [0.4, -0.4]) {
          bar(P, 'dark', V(x * K, (y - 0.06) * K, z * l * K), V((x - 0.03) * K, (y + 0.05) * K, z * l * K), 0.018);
          bar(P, 'chrome', V((x - 0.03) * K, (y + 0.05) * K, z * l * K), V((x - 0.06) * K, (y + 0.17) * K, z * l * K), 0.011);
        }
        profil(P, C, 0.3 * K, l * 2 * K * 0.92, (x - 0.07) * K, (y + 0.185) * K, 0, 0.14);
      }
      if (s.wi && ty == 'crea') {
        const f = r.F,
          x = f.xr + 0.16,
          z = f.w * 0.5,
          y = f.dessus(f.sec(x), z),
          w = Math.min(1.5, f.w * 1.72) * K;
        voile(P, C, s.ws | 0, angA(s), 0.3, w, (f.xr + 0.06) * K, (y + 0.3) * K, [x * K, (y - 0.01) * K, z * K]);
      }
      habit9(P, s, C, p, r, K, v9);
      return { ...r, p };
    },
    /* l'habitacle : sièges, volant, compteurs, pédales, levier, arceaux */
    habit9 = (P, s, C, p, r, K, v9) => {
      const I = r.A.int,
        { fo, xs, yd, xb } = I,
        y = (fo + 0.13) * K,
        b = (role, a, c, q, x = q) => bar(P, role, v9(a), v9(c), q, x),
        rang = (x, cz, lw, ar) => {
          for (const z of cz) {
            if (s.d7 > 0) car9().siege(P, C, (x + 0.16) * K, y + 0.02, z * K, lw * K, 0.52 * K, s.d7 | 0);
            else {
              box(P, 'dark', 0.4 * K, 0.05, lw * 0.8 * K, T((x + 0.16) * K, y - 0.05, z * K), 0.01);
              box(P, 'leather', 0.5 * K, 0.1 * K, lw * K, T((x + 0.18) * K, y + 0.01, z * K, 0, 0, 0.12), 0.035);
              for (const g of [1, -1])
                box(P, 'capote', 0.42 * K, 0.12 * K, 0.05, T((x + 0.16) * K, y + 0.03, (z + g * lw * 0.46) * K, 0, 0, 0.12), 0.02);
              box(P, 'leather', 0.11 * K, 0.52 * K, lw * 0.96 * K, T((x - 0.13) * K, y + 0.27 * K, z * K, 0, 0, 0.26), 0.04);
              for (const g of [1, -1])
                box(P, 'capote', 0.13 * K, 0.42 * K, 0.045, T((x - 0.1) * K, y + 0.25 * K, (z + g * lw * 0.46) * K, 0, 0, 0.26), 0.018);
              if (lw < 0.6) box(P, 'leather', 0.09 * K, 0.13 * K, 0.24 * K, T((x - 0.23) * K, y + (ar ? 0.56 : 0.62) * K, z * K, 0, 0, 0.2), 0.03);
            }
          }
        };
      rang(xs, [0.34, -0.34], 0.46, 0);
      if (I.pl) rang(I.xa, [0], Math.min(1.1, (I.zd - 0.14) * 2), 1);
      /* côté conducteur, le même que sur toutes les voitures du jeu */
      const zc = -0.34,
        vx = xb - 0.17,
        vy = yd - 0.045;
      b('dark', [xb + 0.06, yd - 0.1, zc], [vx, vy, zc], 0.02);
      volant(P, vx * K, vy * K, zc * K, 0.17 * K, -0.42);
      for (const [z, q] of [
        [-0.075, 0.046],
        [0.045, 0.046],
        [0.13, 0.028],
      ]) {
        const M = T((xb - 0.004) * K, (yd - 0.055) * K, (zc + z) * K, 0, 0, H + 0.1);
        cyl(P, 'dark', q * K, 0.014, M, q * K, 24);
        tor(P, 'chrome', q * K, 0.004, T((xb - 0.013) * K, (yd - 0.055) * K, (zc + z) * K, 0, H));
        box(P, 'white', 0.003, q * 1.1 * K, 0.004, T((xb - 0.016) * K, (yd - 0.045) * K, (zc + z) * K, 0.7), 0.001);
      }
      box(P, 'dark', 0.016, 0.1 * K, 0.2 * K, T((xb + 0.002) * K, (yd - 0.09) * K, 0.03 * K), 0.006);
      for (const o of [-0.05, 0, 0.05]) cyl(P, 'chrome', 0.011, 0.016, T((xb - 0.006) * K, (yd - 0.1) * K, (0.03 + o) * K, 0, 0, H), 0.011, 12);
      for (const z of [-0.6, 0.18, 0.55])
        if (Math.abs(z) < I.zd - 0.1) cyl(P, 'dark', 0.03, 0.014, T((xb - 0.001) * K, (yd - 0.05) * K, z * K, 0, 0, H), 0.03, 16);
      box(
        P,
        'moq',
        (I.x1 - 0.3 - Math.max(I.x2, xs - 0.1)) * K,
        0.14 * K,
        0.17 * K,
        T(((I.x1 - 0.3 + Math.max(I.x2, xs - 0.1)) / 2) * K, (fo + 0.07) * K, 0),
        0.025,
      );
      b('chrome', [xs + 0.42, fo + 0.13, 0], [xs + 0.38, fo + 0.29, 0], 0.008);
      ball(P, 'dark', (xs + 0.378) * K, (fo + 0.31) * K, 0, 0.024, 0.024, 0.024);
      b('dark', [xs + 0.24, fo + 0.15, 0.03], [xs + 0.04, fo + 0.2, 0.03], 0.011);
      for (let i = 0; i < 3; i++)
        box(P, 'steel', 0.02, 0.07, 0.05, T((I.x1 - 0.14) * K, (fo + 0.1) * K, (zc - 0.09 + i * 0.09) * K, 0, 0, 0.5), 0.006);
      /* sans toit : un arceau derrière chaque tête */
      if (p.toit == 3)
        for (const z of [0.34, -0.34]) {
          const x = Math.max(I.x2 + 0.05, xs - 0.3),
            y0 = I.dos[1] - 0.04,
            y1 = Math.max(y0 + 0.24, p.hb + 0.2);
          pipe(
            P,
            'chrome',
            [
              v9([x, y0, z - 0.2]),
              v9([x, y1 - 0.06, z - 0.19]),
              v9([x, y1, z - 0.1]),
              v9([x, y1, z + 0.1]),
              v9([x, y1 - 0.06, z + 0.19]),
              v9([x, y0, z + 0.2]),
            ],
            0.019,
          );
          for (const o of [-0.15, 0.15]) b('steel', [x, y1 - 0.06, z + o], [x - 0.2, y0, z + o], 0.011);
        }
    },
    /* la boîte qu'occupe le moteur, en mètres : elle suit la cylindrée, le nombre de cylindres et leur forme */
    bloc9 = (s) => {
      if (s.en) return { l: 0.34 + (s.pe || 5) * 0.012, w: 0.46, h: 0.34 + (s.en > 2 ? 0.1 : 0) };
      const c = s.cy || 1,
        d = ((s.cc / c / 400) ** (1 / 3) || 1) * 0.11,
        v = s.cf || s.dt > 3,
        n = v ? Math.ceil(c / 2) : c;
      return { l: 0.2 + n * d, w: v ? (s.cf == 2 ? 0.78 : 0.62) : 0.44, h: v ? (s.cf == 2 ? 0.34 : 0.47) : 0.5 };
    };
  /* un moteur pas encore cuit, ramené dans une boîte : milieu en x, pied en y, longueur, hauteur, largeur */
  function cale9(e, x, y, L, H9, W9) {
    const v = new THREE.Vector3(1e9, 1e9, 1e9),
      w = v.clone().negate(),
      q = new THREE.Vector3(),
      va = (o, M) => {
        o.updateMatrix();
        M = M.clone().multiply(o.matrix);
        for (const { g } of o.list || []) {
          if (!g.boundingBox) g.computeBoundingBox();
          const { min: a, max: b } = g.boundingBox;
          for (let i = 0; i < 8; i++) {
            q.set(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z).applyMatrix4(M);
            v.min(q);
            w.max(q);
          }
        }
        for (const c of o.children) va(c, M);
      };
    va(e, new THREE.Matrix4());
    const k = Math.min(1, H9 / (w.y - v.y), L / (w.x - v.x), W9 / (w.z - v.z));
    e.scale.multiplyScalar(k);
    e.position.x = x - ((v.x + w.x) / 2 - e.position.x) * k;
    e.position.y = y - (v.y - e.position.y) * k;
  }
  /* pendant qu'on dessine : seule la peau est refaite, le reste suit quand le doigt se lève */
  /* la carrosserie seule, en version légère : fabriquée à part pendant que le doigt tire un point */
  function peauF(ty, s) {
    const P = grp(new THREE.Group());
    P.removeFromParent();
    dans9(ty, s, {}, () => {
      OWN = 1;
      peau9(P, ty, s, 'veh', { fin: 0.55, vif: 1 });
    });
    OWN = 0;
    bake(P);
    P.atl9 = s.atl;
    return P;
  }
  /* la carrosserie déjà dessinée suit le doigt tout de suite : on la tord dans une grille de points, sans rien refabriquer */
  const PLI = { nx: 30, ny: 9, nz: 7 };
  function suit(B, ty, s) {
    const P = B.peau;
    if (!P?.atl9 || P.atl9 == s.atl) return 0;
    const K = Crea.SK,
      { nx, ny, nz } = PLI,
      p0 = Crea.lire(ty, P.atl9).p;
    let G = P.pli;
    if (!G || G.L.some((q) => q.g.attributes.position.array !== q.a)) {
      const L = [],
        b = [1e9, -1e9, 1e9, -1e9, 0, 0];
      for (const m of P.children) {
        const a = m.geometry.attributes.position.array;
        L.push({ g: m.geometry, a, o: a.slice() });
        for (let i = 0; i < a.length; i += 3) {
          if (a[i] < b[0]) b[0] = a[i];
          if (a[i] > b[1]) b[1] = a[i];
          if (a[i + 1] < b[2]) b[2] = a[i + 1];
          if (a[i + 1] > b[3]) b[3] = a[i + 1];
          const z = Math.abs(a[i + 2]);
          if (z > b[5]) b[5] = z;
        }
      }
      const px = (b[1] - b[0]) / (nx - 1.001),
        py = (b[3] - b[2]) / (ny - 1.001),
        pz = b[5] / (nz - 1.001);
      /* la case et la place dans la case de chaque point, une fois pour toutes */
      for (const q of L) {
        const n = q.o.length / 3;
        q.c = new Uint16Array(n);
        q.f = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          const x = (q.o[i * 3] - b[0]) / px,
            y = (q.o[i * 3 + 1] - b[2]) / py,
            z = Math.abs(q.o[i * 3 + 2]) / pz,
            c = Math.floor(x),
            d = Math.floor(y),
            e = Math.floor(z);
          q.c[i] = (c * ny + d) * nz + e;
          q.f[i * 3] = x - c;
          q.f[i * 3 + 1] = y - d;
          q.f[i * 3 + 2] = z - e;
        }
      }
      G = P.pli = { L, b, px, py, pz, D: new Float32Array(nx * ny * nz * 3) };
    }
    const { L, b, px, py, pz, D } = G,
      va = Crea.plieur(p0, Crea.lire(ty, s.atl).p),
      o = [0, 0, 0];
    let k = 0,
      mx = 0;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++)
        for (let h = 0; h < nz; h++, k += 3) {
          const x = (b[0] + i * px) / K,
            y = (b[2] + j * py) / K,
            z = Math.max(0.001, (h * pz) / K);
          va(x, y, z, o);
          D[k] = (o[0] - x) * K;
          D[k + 1] = (o[1] - y) * K;
          D[k + 2] = h ? (o[2] - z) * K : 0;
          mx = Math.max(mx, Math.abs(D[k]), Math.abs(D[k + 1]), Math.abs(D[k + 2]));
        }
    /* un réglage qui ne déforme pas la tôle : rien à tordre */
    if (mx < 2e-4 && !G.tors) return 0;
    G.tors = mx >= 2e-4;
    const Y = nz * 3,
      X = ny * nz * 3;
    for (const q of L) {
      const { a, o, c, f } = q;
      for (let i = 0, j = 0; i < c.length; i++, j += 3) {
        const n = c[i] * 3,
          u = f[j],
          v = f[j + 1],
          w = f[j + 2],
          u1 = 1 - u,
          v1 = 1 - v,
          w1 = 1 - w,
          A = u1 * v1,
          B = u * v1,
          C = u1 * v,
          E = u * v;
        a[j] =
          o[j] +
          w1 * (A * D[n] + B * D[n + X] + C * D[n + Y] + E * D[n + X + Y]) +
          w * (A * D[n + 3] + B * D[n + X + 3] + C * D[n + Y + 3] + E * D[n + X + Y + 3]);
        a[j + 1] =
          o[j + 1] +
          w1 * (A * D[n + 1] + B * D[n + X + 1] + C * D[n + Y + 1] + E * D[n + X + Y + 1]) +
          w * (A * D[n + 4] + B * D[n + X + 4] + C * D[n + Y + 4] + E * D[n + X + Y + 4]);
        const dz =
          w1 * (A * D[n + 2] + B * D[n + X + 2] + C * D[n + Y + 2] + E * D[n + X + Y + 2]) +
          w * (A * D[n + 5] + B * D[n + X + 5] + C * D[n + Y + 5] + E * D[n + X + Y + 5]);
        a[j + 2] = o[j + 2] + (o[j + 2] < 0 ? -dz : dz);
      }
      q.g.attributes.position.needsUpdate = true;
    }
    return 1;
  }
  function repeau(B, N) {
    const P = B.peau;
    if (!P) return trash(N);
    while (P.children.length) trash(P.children[0]);
    for (const m of [...N.children]) P.add(m);
    P.atl9 = N.atl9;
    P.pli = null;
  }
  /* ce qu'il y a dedans : sièges, têtes, coffre. Le moteur, lui, est le vrai */
  function dedans9(B, s) {
    if (B.plan) {
      trash(B.plan);
      B.plan = null;
    }
    const p = Crea.lire('crea', s.atl).p,
      { F, cab } = Crea.nue(p),
      b = Crea.bord(p, F, cab, bloc9(s)),
      G = (B.plan = grp(B, new THREE.Matrix4().makeScale(Crea.SK, Crea.SK, Crea.SK)));
    for (const q of b.B) {
      if (q.t == 'm') {
        for (const x of [-q.l / 2, q.l / 2])
          for (const z of [-q.w / 2, q.w / 2]) bar(G, q.ok ? 'hv' : 'red', V(x + q.x, q.y, z), V(x + q.x, q.y + q.h, z), 0.008);
        for (const y of [q.y, q.y + q.h]) {
          for (const z of [-q.w / 2, q.w / 2]) bar(G, q.ok ? 'hv' : 'red', V(q.x - q.l / 2, y, z), V(q.x + q.l / 2, y, z), 0.008);
          for (const x of [-q.l / 2, q.l / 2]) bar(G, q.ok ? 'hv' : 'red', V(q.x + x, y, -q.w / 2), V(q.x + x, y, q.w / 2), 0.008);
        }
      } else if (q.t == 's') {
        for (const z of [0.34, -0.34]) ball(G, q.ok ? 'hv' : 'red', q.x - 0.06, p.gs + 0.86 - (q.ar ? 0.06 : 0), z, 0.12, 0.13, 0.11);
      } else box(G, 'vitre', q.l, q.h, Math.max(0.2, q.w), T(q.x, p.gs + 0.26 + q.h / 2, 0), 0.03);
    }
    bake(G);
  }
  const ENG = {
    crea(B, U, F, s, C, g) {
      const P = (B.peau = grp(U)),
        /* de quel dessin vient cette tôle */ a9 = (P.atl9 = s.atl),
        K = Crea.SK,
        { p, F: f, cab, A } = peau9(P, 'crea', s, C, {}),
        b = Crea.bord(p, f, cab, bloc9(s)),
        mo = b.B.filter((q) => q.t == 'm'),
        zr = (x) => {
          const c = f.sec(x);
          return (f.cote(c, c.yb) - 0.012 + p.voie) * K;
        },
        xf = f.xA * K,
        xr = f.xB * K,
        ra = p.R * K,
        rb = p.Rb * K,
        tk = 0.72 + (s.lw ?? 4) * 0.07;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * (zr(f.xA) - 0.1 * tk), ra, 0.2, { dir: 1, rr: 0.72, rim: 'steel' });
        roue4(B, C, s, xr, z * (zr(f.xB) - 0.115 * tk), rb, 0.23, { rr: 0.72, rim: 'steel' });
        for (const [x, y] of [
          [xf, ra],
          [xr, rb],
        ]) {
          for (const q of [-0.16, 0.16]) bar(F, 'dark', V(x + q, y * 0.8, z * 0.16), V(x, y * 0.92, z * (zr(f.xA) - 0.2)), 0.018);
          ressort(F, s, x - 0.03, y * 0.95, y + 0.2, z * (zr(f.xA) - 0.24), 0.8);
        }
        bar(F, 'steel', V(xr, rb, z * 0.08), V(xr, rb, z * (zr(f.xB) - 0.18)), 0.022);
      }
      rail(F, s, xr - 0.16, xf + 0.1, (p.gs + 0.05) * K, 0.26, 0.8);
      box(F, 'dark', (xf - xr) * 0.86, 0.02, zr(0) * 1.5, T((xf + xr) / 2, (p.gs + 0.02) * K, 0), 0.006);
      if (ECH(s)) B.out = V(f.xr * K - 0.08, (p.gs + 0.1) * K, p.ech == 3 ? 0 : 0.38);
      g.seat = [b.xs * K, (p.gs + 0.16) * K, p.toit == 3 ? 0.3 : 0.28, 0.35];
      g.e = [mo[0].x * K, (p.gs + 0.09) * K, 0.86];
      B.e2 = mo[1] ? (mo[1].x - mo[0].x) * K : 0;
      g.ax = [xf, xr, ra, rb, zr(f.xA)];
      g.y = (p.gs + 0.06) * K;
      g.top = p.H * K;
      g.cr = [f.x3 * K, f.x0 * K];
      g.nz = [f.xf * K - 0.06, p.hn * 0.8 * K];
      {
        /* le radiateur : derrière la calandre, ou contre la cloison quand le moteur est derrière. Il reste sous la tôle */
        const q = mo[0],
          x = q.x > 0 ? f.xf - 0.3 : Math.min(q.x + q.l / 2 + 0.08, A.int.x2 - 0.07),
          t = f.haut(x) - 0.06 - p.gs - 0.07,
          h = Math.max(0.12, Math.min(0.3, t * K * 0.68));
        g.ra = [x * K, (p.gs + 0.07) * K + h * 0.66, h, 0.46];
      }
      g.len = [f.xr * K, f.xf * K];
      g.wy = p.ht * K + 0.1;
    },
    /* tondeuse autoportée */
    tond(B, U, F, s, C, g, lf, hf) {
      const xf = 0.58 * lf,
        xr = -0.44 * lf,
        hy = 0.1 * hf;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.35, 0.17, 0.14, { dir: 1, rim: 'body2' });
        roue4(B, C, s, xr, z * 0.37, 0.26, 0.22, { rim: 'body2' });
        ressort(F, s, xf, 0.2, 0.42, z * 0.22, 0.6);
      }
      rail(F, s, xr - 0.16, xf + 0.16, 0.3, 0.15, 0.8);
      bar(F, 'dark', V(xf, 0.19, -0.3), V(xf, 0.19, 0.3), 0.025);
      bar(F, 'dark', V(xr, 0.26, -0.3), V(xr, 0.26, 0.3), 0.03);
      coque(
        U,
        C,
        [
          [xf - 0.4, 0.6, 0.74 + hy, 0.24, 0.1, 0.02],
          [xf - 0.1, 0.58, 0.78 + hy, 0.26, 0.12, 0.02],
          [xf + 0.2, 0.54, 0.72 + hy, 0.25, 0.12, 0.03],
          [xf + 0.3, 0.5, 0.6 + hy, 0.2, 0.1, 0.04],
        ],
        6,
      );
      if (!cal(U, C, xf + 0.27, 0.44, 0.2, 0.3)) {
        box(U, 'dark', 0.03, 0.2, 0.3, T(xf + 0.27, 0.44, 0), 0.01);
        for (let i = 0; i < 4; i++) box(U, 'chrome', 0.035, 0.012, 0.3, T(xf + 0.275, 0.37 + i * 0.045, 0), 0.003);
      }
      for (const z of [-1, 1]) phare(U, s, xf + 0.26, 0.58 + hy * 0.6, z * 0.12, 0.05);
      if (FR9?.n4) car9().abri(U, C, xr - 0.2, xf - 0.32, 0.5, 1.6 + hy, 0.4, FR9.n4 | 0);
      coque(
        U,
        C,
        [
          [xr - 0.24, 0.5, 0.58, 0.34, 0.05, 0.02],
          [xr, 0.56, 0.64, 0.48, 0.05, 0.02],
          [xr + 0.24, 0.5, 0.58, 0.46, 0.05, 0.02],
          [xr + 0.42, 0.33, 0.38, 0.4, 0.03, 0.02],
          [xf - 0.42, 0.33, 0.38, 0.36, 0.03, 0.02],
        ],
        5,
      );
      for (const z of [-1, 1]) box(U, 'lampr', 0.03, 0.05, 0.08, T(xr - 0.245, 0.545, z * 0.22), 0.01);
      if (FR9?.d7) car9().siege(U, C, xr + 0.02, 0.69, 0, 0.36, 0.32, FR9.d7 | 0);
      else {
        box(U, 'leather', 0.3, 0.1, 0.36, T(xr + 0.02, 0.7, 0), 0.04);
        box(U, 'leather', 0.09, 0.32, 0.34, T(xr - 0.15, 0.85, 0, 0, 0, 0.18), 0.04);
      }
      bar(U, 'dark', V(xf - 0.38, 0.62, 0), V(xf - 0.5, 0.92 + hy, 0), 0.025);
      volant(U, xf - 0.52, 0.94 + hy, 0, 0.13, 0.5);
      g.seat = [xr + 0.06, 0.74, 0, 0.4];
      for (const z of [-1, 1]) {
        bar(U, 'dark', V(xf - 0.3, 0.3, z * 0.13), V(xf - 0.3, 0.64, z * 0.19), 0.016);
        if (s.eq != 3) bar(U, 'dark', V((xr + xf) / 2 + 0.06, 0.31, z * 0.14), V((xr + xf) / 2 + 0.06, 0.19, z * 0.2), 0.014);
      }
      if (s.eq != 3) {
        coque(
          U,
          'body2',
          [
            [xr + 0.3, 0.1, 0.2, 0.3, 0.05, 0.02],
            [(xr + xf) / 2 + 0.06, 0.09, 0.23, 0.44, 0.07, 0.02],
            [xf - 0.24, 0.1, 0.2, 0.3, 0.05, 0.02],
          ],
          6,
        );
        for (const z of [-0.2, 0.2]) cyl(U, 'steel', 0.16, 0.012, T((xr + xf) / 2 + 0.06, 0.085, z), 0.16, 24);
      } else {
        tor(U, 'chrome', 0.2, 0.022, T(xr - 0.1, 0.72, 0, 0, H), PI);
        box(U, 'white', 0.01, 0.2, 0.22, T(xf + 0.3, 0.74, 0), 0.004);
      }
      if (s.eq == 1) {
        box(U, 'cloth', 0.42, 0.5, 0.74, T(xr - 0.5, 0.62, 0), 0.08);
        for (const y of [0.38, 0.86]) box(U, 'dark', 0.46, 0.03, 0.78, T(xr - 0.5, y, 0), 0.01);
      }
      if (s.eq == 2) {
        const q = xr - 1.0;
        pipe(U, 'dark', [V(xr - 0.14, 0.3, 0), V(xr - 0.3, 0.3, 0), V(q + 0.44, 0.36, 0), V(q + 0.3, 0.39, 0)], 0.02);
        bar(U, 'dark', V(q, 0.18, -0.42), V(q, 0.18, 0.42), 0.022);
        for (const z of [-1, 1]) bar(U, 'dark', V(q, 0.18, z * 0.28), V(q, 0.4, z * 0.28), 0.018);
        for (const z of [-1, 1]) roue4(B, C, s, q, z * 0.42, 0.18, 0.1, { rim: 'body2' });
        box(U, 'wood', 0.8, 0.04, 0.7, T(q, 0.4, 0), 0.01);
        for (const z of [-1, 1]) box(U, 'wood', 0.8, 0.2, 0.03, T(q, 0.52, z * 0.35), 0.008);
        for (const x of [-1, 1]) box(U, 'wood', 0.03, 0.2, 0.7, T(q + x * 0.4, 0.52, 0), 0.008);
      }
      g.e = [xf - 0.06, 0.27, 0.62];
      g.ax = [xf, xr, 0.17, 0.26, 0.36];
      g.y = 0.3;
      g.top = 0.95;
      g.cr = [xr - (s.eq == 2 ? 1.0 : 0.1), s.eq == 2 ? 0.7 : 1.05];
      g.nz = [xf + 0.28, 0.6];
    },
    quad(B, U, F, s, C, g, lf, hf) {
      const xf = 0.66 * lf,
        xr = -0.62 * lf,
        dy = (hf - 1) * 0.5;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.47, 0.27, 0.2, { dir: 1, rr: 0.52, rim: 'steel' });
        roue4(B, C, s, xr, z * 0.47, 0.28, 0.26, { rr: 0.52, rim: 'steel' });
        ressort(F, s, xf, 0.32, 0.66 + dy, z * 0.24, 0.9);
        ressort(F, s, xr, 0.32, 0.66 + dy, z * 0.24, 0.9);
        bar(F, 'steel', V(xf, 0.28, z * 0.12), V(xf, 0.27, z * 0.36), 0.02);
        bar(F, 'steel', V(xr, 0.28, z * 0.1), V(xr, 0.28, z * 0.34), 0.024);
      }
      const r = rail(F, s, xr - 0.1, xf + 0.1, 0.3, 0.13, 0.7),
        f = FRA[s.mf | 0];
      for (const z of [-0.13, 0.13]) {
        bar(F, f, V(xf + 0.06, 0.3, z), V(xf - 0.1, 0.74 + dy, z * 0.7), r);
        bar(F, f, V(xr - 0.06, 0.3, z), V(xr + 0.04, 0.7 + dy, z * 0.8), r);
        bar(F, f, V(xf - 0.1, 0.74 + dy, z * 0.7), V(xr + 0.04, 0.7 + dy, z * 0.8), r);
      }
      for (const z of [-1, 1]) {
        const a = WAZ('pa'),
          b = WAZ('pb');
        if (a > 1) gboue9(U, C, xf, 0.3 + dy, 0.27, z * 0.47, 0.11, 0.15, 0.12, PI - 0.1, a);
        if (b > 1) gboue9(U, C, xr, 0.31 + dy, 0.28, z * 0.47, 0.14, 0.15, 0.1, PI - 0.12, b);
      }
      for (const [x, d] of [
        [xf, 1],
        [xr, -1],
      ])
        if (WAZ(d > 0 ? 'pa' : 'pb') < 2)
          coque(
            U,
            C,
            ((q) => (d > 0 ? q : q.reverse()))([
              [x - d * 0.38, 0.5 + dy * 0.5, 0.54 + dy * 0.5, 0.42, 0.02, 0.02],
              [x - d * 0.24, 0.62 + dy, 0.67 + dy, 0.56, 0.03, 0.02],
              [x, 0.7 + dy, 0.76 + dy, 0.59, 0.04, 0.02],
              [x + d * 0.2, 0.66 + dy, 0.72 + dy, 0.56, 0.04, 0.02],
              [x + d * 0.36, 0.52 + dy, 0.57 + dy, 0.46, 0.03, 0.02],
            ]),
            5,
          );
      coque(
        U,
        C,
        [
          [-0.16, 0.62 + dy, 0.82 + dy, 0.12, 0.08, 0.04],
          [0.08, 0.62 + dy, 0.93 + dy, 0.17, 0.12, 0.05],
          [0.32, 0.66 + dy, 0.9 + dy, 0.15, 0.1, 0.05],
          [0.5, 0.68 + dy, 0.8 + dy, 0.1, 0.07, 0.04],
        ],
        6,
      );
      cyl(U, 'chrome', 0.04, 0.03, T(0.1, 0.94 + dy, 0));
      if (DZ('ps')) selle9(U, C, -0.43, 0.79 + dy, 0.66, 0.34, DZ('ps'), 0.76 + dy);
      else
        coque(
          U,
          'leather',
          [
            [-0.72, 0.74 + dy, 0.84 + dy, 0.12, 0.06, 0.03],
            [-0.45, 0.74 + dy, 0.86 + dy, 0.17, 0.08, 0.03],
            [-0.14, 0.72 + dy, 0.84 + dy, 0.13, 0.07, 0.03],
          ],
          5,
        );
      coque(
        U,
        C,
        [
          [xf + 0.1, 0.56 + dy, 0.8 + dy, 0.16, 0.08, 0.04],
          [xf + 0.3, 0.5 + dy, 0.7 + dy, 0.13, 0.07, 0.04],
        ],
        4,
      );
      for (const z of [-1, 1]) phare(U, s, xf + 0.26, 0.66 + dy, z * 0.17, 0.07);
      if (FR9?.n2) car9().calandre(U, C, xf + 0.33, 0.632 + dy, 0.115, 0.22, FR9.n2 | 0);
      bar(U, 'dark', V(0.42, 0.8 + dy, 0), V(0.32, 1.02 + dy, 0), 0.03);
      {
        const gf = s.gf | 0,
          gx = [0, 0.05, -0.08, 0][gf],
          gy = dy + [0, -0.06, 0.2, 0.02][gf];
        pipe(
          U,
          'chrome',
          [V(0.22 + gx, 1.08 + gy, -0.36), V(0.32 + gx * 0.5, 1.05 + gy, -0.12), V(0.32 + gx * 0.5, 1.05 + gy, 0.12), V(0.22 + gx, 1.08 + gy, 0.36)],
          0.015,
        );
        if (gf == 2) for (const z of [-0.1, 0.1]) bar(U, 'chrome', V(0.32, 1.02 + dy, z * 0.5), V(0.28, 1.05 + gy, z), 0.014);
        for (const z of [-0.32, 0.32]) bar(U, 'rubber', V(0.24 + gx, 1.075 + gy, z - 0.06), V(0.21 + gx, 1.082 + gy, z + 0.06), 0.024);
        U.gui = { f: [0.31 + gx * 0.5, 1.05 + gy, 0.12] };
        guidon9(U, gf);
      }
      for (const z of [-1, 1]) box(U, 'dark', 0.5, 0.025, 0.2, T(-0.02, 0.3, z * 0.34), 0.008);
      for (const x of [-0.18, 0.14]) bar(U, 'dark', V(x, 0.29, -0.36), V(x, 0.29, 0.36), 0.014);
      box(U, 'lampr', 0.03, 0.06, 0.3, T(xr - 0.37, 0.6 + dy, 0), 0.01);
      if (s.eq == 1)
        for (const [x, w] of [
          [xf + 0.02, 0.3],
          [xr - 0.06, 0.36],
        ]) {
          for (const z of [-w, -w / 3, w / 3, w]) bar(U, 'dark', V(x - 0.24, 0.86 + dy, z), V(x + 0.24, 0.86 + dy, z), 0.011);
          for (const q of [-0.24, 0.24]) {
            bar(U, 'dark', V(x + q, 0.86 + dy, -w), V(x + q, 0.86 + dy, w), 0.011);
            bar(U, 'dark', V(x + q * 0.7, 0.72 + dy, w * 0.7), V(x + q, 0.86 + dy, w * 0.7), 0.01);
            bar(U, 'dark', V(x + q * 0.7, 0.72 + dy, -w * 0.7), V(x + q, 0.86 + dy, -w * 0.7), 0.01);
          }
        }
      if (s.eq == 2) {
        const q = xf + 0.56;
        for (let i = 0; i < 7; i++) {
          const a = -0.95 + i * 0.3;
          box(U, 'body2', 0.022, 0.115, 1.24, T(q + 0.1 - Math.cos(a) * 0.3, 0.38 + Math.sin(a) * 0.33, 0, 0, 0, a), 0.006);
        }
        for (const z of [-0.61, 0.61]) box(U, 'body2', 0.1, 0.52, 0.02, T(q - 0.13, 0.38, z), 0.006);
        box(U, 'steel', 0.03, 0.06, 1.26, T(q - 0.07, 0.1, 0), 0.008);
        for (const z of [-0.22, 0.22]) bar(U, 'dark', V(xf - 0.1, 0.28, z * 0.6), V(q - 0.2, 0.36, z), 0.026);
      }
      if (s.eq == 3) {
        for (const z of [-1, 1]) {
          bar(U, 'dark', V(xf + 0.02, 0.3, z * 0.13), V(xf + 0.34, 0.38, z * 0.15), 0.02);
          cyl(U, 'dark', 0.085, 0.03, T(xf + 0.33, 0.45, z * 0.15, H), 0.085, 18);
        }
        box(U, 'dark', 0.16, 0.025, 0.34, T(xf + 0.33, 0.37, 0), 0.008);
        cyl(U, 'steel', 0.05, 0.28, T(xf + 0.33, 0.45, 0, H));
        for (let i = 0; i < 8; i++) tor(U, 'chrome', 0.056, 0.009, T(xf + 0.33, 0.45, -0.105 + i * 0.03));
        box(U, 'dark', 0.02, 0.09, 0.26, T(xf + 0.43, 0.45, 0), 0.006);
        box(U, 'dark', 0.1, 0.02, 0.3, T(xf + 0.39, 0.4, 0), 0.006);
        tor(U, 'red', 0.028, 0.009, T(xf + 0.455, 0.43, 0, 0, H));
        bar(U, 'red', V(xf + 0.4, 0.45, 0), V(xf + 0.455, 0.455, 0), 0.012);
        box(U, 'steel', xf - xr - 0.5, 0.02, 0.4, T((xf + xr) / 2, 0.255, 0), 0.006);
        for (const x of [xf - 0.3, 0, xr + 0.3]) bar(U, 'steel', V(x, 0.25, -0.16), V(x, 0.3, -0.13), 0.012);
        for (const x of [xf, xr]) for (const z of [-1, 1]) box(U, 'steel', 0.22, 0.016, 0.17, T(x, 0.235, z * 0.24, z * 0.1), 0.005);
        for (const x of [xf, xr]) bar(U, 'steel', V(x, 0.24, -0.2), V(x, 0.27, 0), 0.012);
      }
      g.stri = 1;
      g.seat = [-0.4, 0.92 + dy, 0, 0.47, 0.28, 1.12 + dy];
      g.e = [0.02, 0.28, 0.72];
      g.ax = [xf, xr, 0.27, 0.28, 0.5];
      g.y = 0.3;
      g.top = 1.05 + dy;
      g.cr = [xr - 0.06, 0.98 + dy];
      g.nz = [xf + 0.36, 0.7 + dy];
    },
    /* buggy : des tubes, deux baquets, le moteur à l'air derrière */
    bug(B, U, F, s, C, g, lf, hf) {
      const xf = 1.05 * lf,
        xr = -0.95 * lf,
        f = FRA[s.mf | 0],
        r = 0.024 * Math.sqrt(s.ep / 1.6) + (s.ep - 1.6) * 0.006,
        y1 = 1.22 * hf,
        p = (...L) => pipe(F, f, L, r);
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.7, 0.33, 0.2, { dir: 1, rr: 0.54, rim: 'white' });
        roue4(B, C, s, xr, z * 0.7, 0.36, 0.29, { rr: 0.5, rim: 'white', lug: s.eq == 3 ? 2 : 0 });
        for (const [x, q] of [
          [xf, 0.12],
          [xr, -0.1],
        ]) {
          const [ya, za, yb, zb] = q > 0 ? [0.302, 0.37, 0.358, 0.264] : [0.334, 0.398, 0.294, 0.444];
          bar(F, 'steel', V(x - 0.14, ya, z * za), V(x, 0.33, z * 0.56), 0.018);
          bar(F, 'steel', V(x + 0.14, yb, z * zb), V(x, 0.33, z * 0.56), 0.018);
          ressort(F, s, x - q * 0.6, 0.38, 0.78, z * 0.42, 1.05);
          if (q > 0)
            for (const o of [-0.09, 0.06]) bar(F, 'dark', V(x - q * 0.6, 0.74, z * 0.41), V(x + o, 0.552 - o * 0.1, z * (0.32 - o * 0.55)), 0.016);
        }
        p(
          V(xr - 0.5, 0.42, z * 0.34),
          V(xr, 0.3, z * 0.42),
          V(0, 0.26, z * 0.58),
          V(0.55, 0.26, z * 0.55),
          V(xf, 0.32, z * 0.3),
          V(xf + 0.36, 0.42, z * 0.2),
        );
        p(V(-0.38, 0.28, z * 0.58), V(-0.42, 0.8, z * 0.6), V(-0.44, y1 - 0.1, z * 0.52), V(-0.46, y1, z * 0.36));
        p(
          V(0.5, 0.27, z * 0.55),
          V(0.52, 0.6, z * 0.56),
          V(0.34, 0.82 * hf, z * 0.54),
          V(0.08, y1 - 0.04, z * 0.46),
          V(-0.2, y1 + 0.02, z * 0.4),
          V(-0.46, y1, z * 0.36),
        );
        p(V(-0.42, 0.7, z * 0.6), V(0.52, 0.6, z * 0.56), V(xf + 0.1, 0.54, z * 0.26), V(xf + 0.36, 0.42, z * 0.2));
        p(V(-0.46, y1, z * 0.36), V(xr + 0.05, 0.8, z * 0.4), V(xr - 0.5, 0.42, z * 0.34));
      }
      for (const [x, y, w] of [
        [-0.46, y1, 0.36],
        [0.08, y1 - 0.04, 0.46],
        [0.34, 0.82 * hf, 0.54],
        [xf + 0.36, 0.42, 0.2],
        [xr - 0.5, 0.42, 0.34],
        [0.52, 0.6, 0.56],
      ])
        bar(F, f, V(x, y, -w), V(x, y, w), r);
      bar(F, f, V(-0.44, y1 - 0.1, -0.52), V(-0.4, 0.4, 0.56), r * 0.8);
      coque(
        U,
        C,
        [
          [0.52, 0.3, 0.62, 0.5, 0.1, 0.04],
          [0.8, 0.32, 0.62, 0.38, 0.1, 0.04],
          [xf + 0.08, 0.36, 0.56, 0.26, 0.09, 0.04],
          [xf + 0.36, 0.4, 0.5, 0.16, 0.05, 0.03],
        ],
        6,
      );
      for (const z of [-1, 1]) {
        box(U, C, 0.84, 0.3, 0.02, T(0.05, 0.44, z * 0.59), 0.008);
        if (!FR9?.n3) box(U, 'white', 0.3, 0.22, 0.026, T(0.05, 0.45, z * 0.592), 0.006);
        for (const e of [-0.33, 0.33])
          if (z > 0) {
            box(U, 'dark', 0.3, 0.1, 0.28, T(-0.12, 0.31, e), 0.01);
            if (FR9?.d7) {
              car9().siege(U, C, -0.1, 0.38, e, 0.4, 0.56, FR9.d7 | 0);
              continue;
            }
            box(U, 'leather', 0.4, 0.1, 0.38, T(-0.1, 0.38, e), 0.04);
            box(U, 'leather', 0.1, 0.58, 0.38, T(-0.34, 0.68, e, 0, 0, 0.16), 0.05);
            box(U, 'red', 0.03, 0.4, 0.05, T(-0.27, 0.68, e - 0.08, 0, 0, 0.16), 0.005);
            box(U, 'red', 0.03, 0.4, 0.05, T(-0.27, 0.68, e + 0.08, 0, 0, 0.16), 0.005);
          }
        phare(U, s, xf + 0.16, 0.66, z * 0.16, 0.075);
        bar(U, 'dark', V(xf + 0.15, 0.66, z * 0.16), V(xf + 0.1, 0.5, z * 0.15), 0.018);
      }
      box(U, 'dark', 1.5, 0.025, 1.04, T(0.06, 0.26, 0), 0.006);
      volant(U, 0.3, 0.72, -0.33, 0.15, 0.45);
      bar(U, 'dark', V(0.3, 0.72, -0.33), V(0.62, 0.55, -0.28), 0.018);
      for (const x of [xr - 0.16, xr + 0.24]) bar(F, f, V(x, 0.32, -0.42), V(x, 0.32, 0.42), r);
      box(U, 'lampr', 0.03, 0.07, 0.1, T(xr - 0.5, 0.5, 0.2), 0.01);
      box(U, 'lampr', 0.03, 0.07, 0.1, T(xr - 0.5, 0.5, -0.2), 0.01);
      if (s.eq == 1) {
        coque(
          U,
          C,
          [
            [-0.5, y1 + 0.02, y1 + 0.06, 0.4, 0.02, 0.01],
            [-0.1, y1 + 0.03, y1 + 0.08, 0.47, 0.02, 0.01],
            [0.12, y1 - 0.02, y1 + 0.03, 0.46, 0.02, 0.01],
          ],
          4,
        );
        for (const z of [-0.2, 0, 0.2]) bar(U, 'dark', V(-0.44, y1 + 0.075, z), V(0.06, y1 + 0.07, z), 0.008);
      }
      if (s.eq == 2) {
        for (const z of [-1, 1]) {
          bar(F, f, V(-0.42, 0.7, z * 0.6), V(0.08, y1 - 0.04, z * 0.46), r);
          bar(F, f, V(0.52, 0.6, z * 0.56), V(-0.46, y1, z * 0.36), r);
          for (let i = 0; i < 5; i++) bar(U, 'dark', V(-0.36 + i * 0.16, 0.72, z * 0.58), V(-0.4 + i * 0.1, y1 - 0.06, z * 0.48), 0.005);
        }
        if (!FR9?.n3) box(U, 'white', 0.34, 0.3, 0.02, T(-0.1, 0.47, 0.6), 0.006);
      }
      if (s.eq == 3) {
        bar(U, 'white', V(xr - 0.4, 0.5, 0.3), V(xr - 0.5, 2.1, 0.3), 0.007);
        box(U, 'red', 0.3, 0.18, 0.01, T(xr - 0.64, 2.0, 0.3), 0.003);
        cyl(U, 'body2', 0.1 * cuveT(s) ** 0.5, 0.34 * cuveT(s), T(xr + 0.3, 0.62, 0.46, H));
      }
      /* l'aileron tient sur son propre châssis : deux longerons soudés à l'arceau, des montants sur les tubes arrière, deux traverses où se posent ses pieds */
      if (s.wi) {
        const yp = y1 - 0.07,
          px = xr - 0.04,
          x2 = px - 0.17,
          q = r * 0.82,
          rh = (s.tw ? 0.04 : 0) + (4 - s.sp) * 0.005 + HC9('bug', s),
          b = (...L) => bar(F, f, ...L, q);
        for (const z of [-1, 1]) {
          b(V(-0.443, yp, z * 0.488), V(px, yp, z * 0.39));
          b(V(px, yp, z * 0.39), V(x2, yp, z * 0.39));
          b(V(-0.43, 0.8, z * 0.6), V(px, yp, z * 0.39));
          box(F, 'steel', 0.2, 0.012, 0.075, T(px, yp + q * 0.95, z * 0.39), 0.003);
          for (const o of [-0.075, 0.075]) cyl(F, 'chrome', 0.009, 0.016, T(px + o, yp + q * 0.95 + 0.01, z * 0.41), 0.009, 6);
          b(V(xr + 0.05, 0.8, z * 0.4), V(px, yp, z * 0.39));
          b(V(xr - 0.24, 0.61, z * 0.37), V(x2, yp, z * 0.39));
          for (const [x, y, w] of [
            [-0.443, yp, 0.488],
            [-0.43, 0.8, 0.6],
            [px, yp, 0.39],
            [x2, yp, 0.39],
            [xr + 0.05, 0.8, 0.4],
            [xr - 0.24, 0.61, 0.37],
          ])
            ball(F, f, x, y, z * w, q * 1.35, q * 1.35, q * 1.35);
        }
        for (const x of [px, x2]) b(V(x, yp, -0.5), V(x, yp, 0.5));
        b(V(px, yp, -0.39), V(-0.443, yp, 0.488));
        aile1(U, s, C, xr - 0.1, yp + 0.19 - rh * 0.4, 1.2, 1, [px, yp - rh * 0.4, 0.39]);
      }
      g.seat = [-0.16, 0.47, -0.33, 0.47];
      g.e = [xr + 0.06, 0.3, 1];
      g.ax = [xf, xr, 0.33, 0.36, 0.74];
      g.y = 0.3;
      g.top = y1;
      g.cr = [-0.3, y1 + 0.24];
      g.nz = [xf + 0.3, 0.55];
      g.wy = y1 + 0.15;
    },
    trac(B, U, F, s, C, g, lf, hf) {
      const xf = 1.08 * lf,
        xr = -0.66 * lf,
        R = 0.66,
        hy = 1.24 * hf;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.54, 0.36, 0.2, { dir: 1, rr: 0.52, rim: 'body2', lug: s.tr ? s.tr + 1 : 0 });
        roue4(B, C, s, xr, z * 0.72, R, 0.36, { rr: 0.55, rim: 'body2', lug: s.tr ? s.tr + 1 : 0 });
        ressort(F, s, xf, 0.4, 0.66, z * 0.3, 0.9);
        if (WAZ('pb') > 1) gboue9(U, C, xr, R, R, z * 0.72, 0.19, 0.4, 0.2, PI * 0.92, WAZ('pb'));
        else put(U, C, new THREE.TorusGeometry(R * 1.14, 0.045, 8, 28, PI * 0.72), TS(xr, R, z * 0.73, 1, 1, 4.6, 0, 0, 0.28));
        bar(U, C, V(xr + 0.5, 1.16, z * 0.56), V(xr + 0.62, 0.7, z * 0.5), 0.03);
      }
      rail(F, s, xr - 0.3, xf + 0.16, 0.62, 0.17, 1.3);
      coque(
        U,
        'raw',
        [
          [xr - 0.34, 0.46, 0.86, 0.2, 0.06, 0.06],
          [xr + 0.1, 0.42, 0.9, 0.24, 0.06, 0.06],
          [xr + 0.55, 0.5, 0.84, 0.18, 0.05, 0.05],
        ],
        4,
      );
      bar(F, 'dark', V(xr, R, -0.62), V(xr, R, 0.62), 0.075);
      bar(F, 'dark', V(xf, 0.37, -0.44), V(xf, 0.37, 0.44), 0.045);
      coque(
        U,
        C,
        [
          [xr + 0.62, 0.98, hy, 0.24, 0.1, 0.02],
          [0.35 * lf, 0.98, hy + 0.01, 0.25, 0.12, 0.02],
          [xf - 0.1, 0.96, hy - 0.03, 0.24, 0.12, 0.02],
          [xf + 0.2, 0.92, hy - 0.1, 0.21, 0.12, 0.05],
        ],
        6,
      );
      coque(
        U,
        C,
        [
          [xf + 0.02, 0.6, 0.98, 0.2, 0.04, 0.04],
          [xf + 0.22, 0.6, hy - 0.12, 0.21, 0.1, 0.04],
          [xf + 0.28, 0.64, hy - 0.18, 0.18, 0.08, 0.05],
        ],
        4,
      );
      if (!cal(U, C, xf + 0.27, (0.7 + hy) / 2 - 0.06, (hy - 0.72) * 0.74, 0.28)) {
        box(U, 'dark', 0.03, (hy - 0.72) * 0.74, 0.28, T(xf + 0.27, (0.7 + hy) / 2 - 0.06, 0), 0.01);
        for (let i = 0; i < 7; i++) box(U, 'chrome', 0.035, 0.012, 0.28, T(xf + 0.278, 0.74 + (i * (hy - 0.92)) / 7, 0), 0.003);
      }
      for (const z of [-1, 1]) {
        phare(U, s, xf + 0.1, hy - 0.16, z * 0.3, 0.08);
        if (!FR9?.n3) box(U, ['white', 'hv', 'bleu'][EN9], 0.7 * lf, 0.05, 0.012, T(0.42 * lf, hy - 0.12, z * 0.252), 0.003);
      }

      if (FR9?.d7) car9().siege(U, C, xr + 0.06, 1.18, 0, 0.44, 0.36, FR9.d7 | 0);
      else {
        box(U, 'leather', 0.4, 0.1, 0.44, T(xr + 0.06, 1.18, 0), 0.045);
        box(U, 'leather', 0.1, 0.3, 0.42, T(xr - 0.15, 1.34, 0, 0, 0, 0.16), 0.045);
      }
      bar(U, 'dark', V(xr + 0.1, 0.9, 0), V(xr + 0.06, 1.14, 0), 0.05);
      bar(U, 'dark', V(xr + 0.72, 0.98, 0), V(xr + 0.5, 1.42, 0), 0.022);
      volant(U, xr + 0.48, 1.45, 0, 0.18, 0.55);
      for (const z of [-1, 1]) {
        box(U, 'dark', 0.6, 0.03, 0.22, T(xr + 0.72, 0.62, z * 0.34), 0.008);
        box(U, 'lampr', 0.04, 0.08, 0.08, T(xr - 0.62, 1.24, z * 0.72), 0.01);
      }
      box(U, 'dark', 0.1, 0.1, 0.5, T(xr - 0.5, 0.6, 0), 0.02);
      bar(U, 'dark', V(xr - 0.5, 0.6, 0), V(xr - 0.25, 0.62, 0), 0.045);
      let top = 1.9;
      if (s.eq == 1) {
        const t = 2.08 * hf;
        for (const z of [-1, 1]) {
          bar(U, C, V(xr + 0.74, 1.12, z * 0.46), V(xr + 0.56, t, z * 0.43), 0.03);
          bar(U, C, V(xr - 0.34, 1.22, z * 0.5), V(xr - 0.3, t, z * 0.43), 0.03);
          box(U, 'glassd', 0.8, 0.66, 0.012, T(xr + 0.18, 1.62 * hf, z * 0.47, z * 0.06), 0.006);
        }
        coque(
          U,
          C,
          [
            [xr - 0.5, t, t + 0.07, 0.48, 0.05, 0.02],
            [xr + 0.1, t, t + 0.13, 0.54, 0.07, 0.02],
            [xr + 0.78, t - 0.01, t + 0.06, 0.48, 0.05, 0.02],
          ],
          5,
        );
        box(U, 'glassd', 0.012, 0.7, 0.8, T(xr + 0.65, 1.62 * hf, 0, 0, 0, 0.2), 0.006);
        top = t + 0.1;
      } else if (FR9?.n4) {
        car9().abri(U, C, xr - 0.36, xr + 0.74, 0.95, 2.12 * hf, 0.46, FR9.n4 | 0);
        top = 2.12 * hf + 0.1;
      } else {
        pipe(
          U,
          'dark',
          [V(xr - 0.32, 0.9, -0.4), V(xr - 0.36, 1.75, -0.38), V(xr - 0.36, 1.9, 0), V(xr - 0.36, 1.75, 0.38), V(xr - 0.32, 0.9, 0.4)],
          0.034,
        );
      }
      if (s.eq == 2) {
        const q = xf + 0.85;
        for (const z of [-1, 1]) {
          pipe(U, 'body2', [V(xr + 0.8, 0.95, z * 0.4), V(xf - 0.1, 1.12, z * 0.42), V(q - 0.2, 0.52, z * 0.42)], 0.045);
          bar(U, 'chrome', V(xf - 0.35, 0.74, z * 0.4), V(xf + 0.1, 0.98, z * 0.42), 0.028);
        }
        put(U, 'body2', new THREE.CylinderGeometry(0.34, 0.34, 1.5, 12, 1, false, 0, PI), T(q, 0.44, 0, H, 0, 0));
        box(U, 'dark', 0.7, 0.03, 1.52, T(q + 0.02, 0.44, 0), 0.008);
        for (let i = 0; i < 6; i++) box(U, 'steel', 0.16, 0.035, 0.06, T(q + 0.38, 0.42, -0.6 + i * 0.24), 0.008);
      }
      if (s.eq == 3) {
        const q = xr - 1.05;
        bar(U, 'dark', V(xr - 0.26, 0.7, 0), V(q - 0.3, 0.72, 0), 0.045);
        for (const z of [-1, 1]) bar(U, 'dark', V(xr - 0.3, 0.84, z * 0.1), V(q + 0.35, 0.73, z * 0.26), 0.02);
        for (let i = 0; i < 3; i++) {
          const x = q + 0.35 - i * 0.32,
            z = -0.3 + i * 0.3;
          bar(U, 'dark', V(x, 0.72, z), V(x + 0.08, 0.2, z), 0.032);
          put(U, 'steel', new THREE.CylinderGeometry(0.26, 0.2, 0.36, 10, 1, false, -0.2, 1.5), T(x - 0.02, 0.34, z, H, 0, 0.3));
          bar(U, 'dark', V(x + 0.06, 0.3, z - 0.12), V(x + 0.06, 0.3, z + 0.12), 0.03);
        }
        bar(U, 'dark', V(q + 0.35, 0.72, -0.3), V(q - 0.3, 0.72, 0.3), 0.04);
      }
      g.seat = [xr + 0.1, 1.24, 0, 0.47];
      g.e = [0.52 * lf, 0.52, 1.25];
      g.ax = [xf, xr, 0.36, R, 0.78];
      g.y = 0.62;
      g.top = top;
      g.cr = [xr - 0.6, 1.5];
      g.nz = [xf + 0.28, 1.0];
    },
    /* camion à capot court */
    cam(B, U, F, s, C, g, lf, hf) {
      const R = 0.44,
        xf = 1.62,
        L = 2.5 * lf,
        x1 = 0.42,
        x0 = x1 - L,
        xr = x0 + L * (s.ln > 6 ? 0.44 : 0.36),
        y = 0.86,
        ax2 = s.ln > 6 ? [xr, xr - 1.0] : [xr];
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.84, R, 0.24, { dir: 1, rr: 0.56, cr: 0.6 });
        for (const x of ax2) {
          roue4(B, C, s, x, z * 0.78, R, 0.42, { rr: 0.56, cr: 0.2 });
          for (let i = 0; i < 4; i++) box(F, 'steel', 0.96 - i * 0.2, 0.022, 0.08, T(x, 0.62 + i * 0.025, z * 0.5), 0.005);
          ressort(F, s, x + 0.2, 0.5, 0.8, z * 0.42, 1.2);
          put(U, 'dark', new THREE.TorusGeometry(R * 1.13, 0.02, 6, 22, PI), TS(x, R, z * 0.78, 1, 1, 10));
        }
        ressort(F, s, xf, 0.5, 0.86, z * 0.5, 1.3);
      }
      rail(F, s, x0 + 0.02, xf + 0.52, 0.68, 0.36, 1.9);
      bar(F, 'steel', V(1.0, 0.55, 0), V(xr, 0.5, 0), 0.05);
      for (const x of ax2) {
        bar(F, 'dark', V(x, R, -0.7), V(x, R, 0.7), 0.07);
        ball(F, 'dark', x, R, 0, 0.2, 0.2, 0.16);
      }
      const t = 2.2 * (1 + (hf - 1) * 0.35);
      coque(
        U,
        C,
        [
          [0.5, 0.62, t - 0.1, 0.9, 0.2, 0.06],
          [0.62, 0.6, t, 0.95, 0.22, 0.06],
          [1.0, 0.6, t + 0.02, 0.95, 0.24, 0.06],
          [1.2, 0.6, t - 0.06, 0.94, 0.24, 0.06],
          [1.38, 0.62, 1.52, 0.92, 0.16, 0.06],
          [1.5, 0.64, 1.36, 0.86, 0.16, 0.08],
          [1.95, 0.66, 1.28, 0.7, 0.2, 0.1],
          [2.18, 0.7, 1.12, 0.56, 0.2, 0.12],
        ],
        6,
      );
      for (const z of [-1, 1]) {
        if (WAZ('pa') > 1) gboue9(U, C, xf, R + 0.02, R, z * 0.84, 0.15, 0.5, 0.02, PI + 0.05, WAZ('pa'));
        else
          coque(
            U,
            C,
            [
              [xf - 0.56, 0.56, 0.7, 0.16, 0.06, 0.02],
              [xf - 0.3, 0.84, 0.98, 0.2, 0.09, 0.02],
              [xf, 0.92, 1.08, 0.21, 0.1, 0.02],
              [xf + 0.32, 0.8, 0.98, 0.2, 0.1, 0.03],
              [xf + 0.52, 0.6, 0.78, 0.15, 0.08, 0.03],
            ],
            5,
            T(0, 0, z * 0.8),
          );
        box(U, 'glassd', 0.5, 0.52, 0.02, T(0.92, t - 0.5, z * 0.945, z * 0.02), 0.03);
        box(U, 'dark', 0.008, 1.2, 0.012, T(1.2, 1.2, z * 0.95), 0.002);
        box(U, 'dark', 0.008, 1.2, 0.012, T(0.6, 1.2, z * 0.945), 0.002);
        box(U, 'chrome', 0.13, 0.03, 0.03, T(0.7, 1.28, z * 0.965), 0.008);
        box(U, 'dark', 0.5, 0.05, 0.26, T(0.86, 0.5, z * 0.8), 0.012);
        if (FR9?.d3) car9().retro(U, C, [1.24, 1.6, 0.9], [1.4, 1.72, 1.12], z, 1.9, FR9.d3 | 0);
        else {
          bar(U, 'dark', V(1.24, 1.6, z * 0.9), V(1.4, 1.75, z * 1.12), 0.012);
          box(U, 'chrome', 0.05, 0.26, 0.16, T(1.4, 1.72, z * 1.14), 0.02);
        }
        phare(U, s, xf + 0.5, 0.98, z * 0.72, 0.1);
        box(U, 'lampr', 0.04, 0.1, 0.16, T(x0 - 0.02, 0.72, z * 0.62), 0.01);
        box(U, 'lamp', 0.04, 0.05, 0.08, T(0.8, t + 0.05, z * 0.5), 0.01);
      }
      {
        const p0 = T(1.33, 1.76 * (1 + (hf - 1) * 0.3), 0, 0, 0, 0.34);
        box(U, 'glassd', 0.02, 0.56, 1.62, p0, 0.04);
        box(U, C, 0.035, 0.58, 0.05, p0, 0.008);
      }
      if (!cal(U, C, 2.17, 0.94, 0.36, 0.66)) {
        box(U, 'dark', 0.04, 0.36, 0.66, T(2.17, 0.94, 0), 0.02);
        for (let i = 0; i < 7; i++) box(U, 'chrome', 0.05, 0.016, 0.66, T(2.185, 0.8 + i * 0.047, 0), 0.004);
      }
      if (!FR9?.d2) box(U, 'chrome', 0.1, 0.14, 1.86, T(2.28, 0.56, 0), 0.04);
      box(U, 'white', 0.012, 0.1, 0.4, T(2.335, 0.56, 0), 0.003);
      for (const z of [-1, 1]) {
        if (EN9 == 1) {
          box(U, 'raw', 0.74, 0.32, 0.3, T(-0.12, 0.56, z * 0.72), 0.03);
          box(U, 'hv', 0.74, 0.04, 0.008, T(-0.12, 0.62, z * 0.873), 0.002);
          for (let i = 0; i < 6; i++) box(U, 'dark', 0.012, 0.26, 0.01, T(-0.42 + i * 0.12, 0.54, z * 0.872), 0.002);
        } else if (EN9 == 2) bouteille(U, T(-0.12, 0.56, z * 0.74, 0, 0, H), 0.165, 0.78);
        else cyl(U, z > 0 ? 'alu' : 'dark', 0.17 * cuveT(s) ** 0.3, 0.62 * cuveT(s), T(-0.12, 0.56, z * 0.72, 0, 0, H), 0.17 * cuveT(s) ** 0.3, 20);
      }
      for (const z of [-1, 1]) {
        for (const x of [-0.32, 0.08]) {
          bar(U, 'dark', V(x, 0.7, z * 0.34), V(x, 0.7, z * 0.72), 0.022);
          tor(U, 'dark', EN9 == 1 ? 0.01 : 0.176, 0.012, T(x, EN9 == 1 ? 0.7 : 0.56, z * 0.72, 0, H));
        }
        bar(U, 'dark', V(0.86, 0.5, z * 0.8), V(0.86, 0.68, z * 0.8), 0.03);
      }
      bar(U, 'dark', V(x0 + 0.01, 0.71, -0.7), V(x0 + 0.01, 0.71, 0.7), 0.03);
      const w = 0.98,
        m = (x0 + x1) / 2,
        h = 0.5 * hf,
        E = s.eq | 0;
      let top = t;
      if (E < 2) box(U, 'dark', L, 0.08, w * 1.9, T(m, y, 0), 0.01);
      if (E == 0) {
        for (let i = 0; i < 9; i++) box(U, 'wood', L, 0.04, (w * 2) / 9 - 0.012, T(m, y + 0.06, -w + ((i + 0.5) * w * 2) / 9), 0.006);
        for (const z of [-1, 1]) {
          for (let k = 0; k < 2 + (hf > 1.1); k++) box(U, 'wood', L, 0.16, 0.03, T(m, y + 0.2 + k * 0.21, z * w), 0.006);
          for (let i = 0; i < 4; i++) box(U, C, 0.07, 0.52 * hf, 0.05, T(x0 + 0.06 + (i * (L - 0.12)) / 3, y + 0.28, z * (w + 0.02)), 0.01);
        }
        for (const x of [x0, x1]) for (let k = 0; k < 2; k++) box(U, 'wood', 0.03, 0.16, w * 2, T(x, y + 0.2 + k * 0.21, 0), 0.006);
        g.cr = [m, y + 0.34];
      } else if (E == 1) {
        const q = grp(U, T(0, 0, 0));
        box(q, C, L, 0.06, w * 2, T(m, y + 0.1, 0), 0.015);
        for (const z of [-1, 1]) {
          box(q, C, L, h, 0.05, T(m, y + 0.1 + h / 2, z * w), 0.012);
          for (let i = 0; i < 6; i++) box(q, C, 0.07, h, 0.06, T(x0 + 0.08 + (i * (L - 0.16)) / 5, y + 0.1 + h / 2, z * (w + 0.045)), 0.01);
          box(q, C, L + 0.04, 0.07, 0.1, T(m, y + 0.12 + h, z * w), 0.015);
        }
        box(q, C, 0.05, h * 1.25, w * 2, T(x1, y + 0.1 + h * 0.62, 0), 0.012);
        box(q, C, 0.5, 0.05, w * 2, T(x1 + 0.22, y + 0.12 + h * 1.25, 0), 0.012);
        box(q, C, 0.05, h * 0.94, w * 2, T(x0 - 0.02, y + 0.1 + h * 0.48, 0, 0, 0, 0.08), 0.012);
        bar(U, 'chrome', V(x1 - 0.35, 0.7, 0), V(x1 - 0.1, y + 0.1, 0), 0.07);
        g.cr = [m, y + 0.36];
      } else if (E == 2) {
        const r = 0.56 * hf,
          cy = y + r + 0.06;
        cyl(U, 'white', r, L * 0.94, T(m, cy, 0, 0, 0, H), r, 40);
        for (const x of [-1, 1]) ball(U, 'white', m + x * L * 0.47, cy, 0, 0.16, r, r);
        for (const x of [-0.4, 0, 0.4]) tor(U, 'chrome', r + 0.006, 0.02, T(m + x * L, cy, 0, 0, H));
        box(U, C, L * 0.7, 0.14, 0.02, T(m, cy, r * 0.995), 0.004);
        for (const x of [-0.25, 0.25]) cyl(U, 'steel', 0.16, 0.1, T(m + x * L, cy + r, 0));
        box(U, 'dark', L * 0.8, 0.03, 0.3, T(m, cy + r + 0.08, 0), 0.006);
        for (const x of [-0.35, 0.35]) box(U, 'dark', 0.2, r * 0.7, 1.2, T(m + x * L, y + 0.12, 0), 0.02);
        g.cr = [x0 - 0.1, y + 0.2];
        top = Math.max(t, cy + r + 0.1);
      } else {
        const h2 = 1.42 * hf;
        box(U, 'white', L, h2, w * 2.02, T(m, y + 0.06 + h2 / 2, 0), 0.07);
        for (const z of [-1, 1]) {
          box(U, C, L * 0.98, 0.2, 0.012, T(m, y + 0.3, z * w * 1.015), 0.003);
        }
        for (const x of [x0 + 0.01, x1 - 0.01]) box(U, 'alu', 0.05, h2, w * 2.05, T(x, y + 0.06 + h2 / 2, 0), 0.02);
        box(U, 'alu', 0.3, 0.42, 1.0, T(x1 + 0.1, y + h2 - 0.2, 0), 0.05);
        for (let i = 0; i < 6; i++) box(U, 'dark', 0.31, 0.015, 0.8, T(x1 + 0.1, y + h2 - 0.36 + i * 0.06, 0), 0.003);
        for (const z of [-0.45, 0.45])
          for (const o of [-0.1, 0.1]) bar(U, 'chrome', V(x0 - 0.03, y + 0.1, z + o * 0.3), V(x0 - 0.03, y + h2 - 0.05, z + o * 0.3), 0.014);
        g.cr = [x0 - 0.1, y + 0.2];
        top = Math.max(t, y + h2 + 0.1);
      }
      if (s.tw) bar(F, 'dark', V(xf, R, -0.7), V(xf, R, 0.7), 0.06);
      g.seat = [0.72, 1.24, -0.42, 0.5];
      g.e = [1.6, 0.5, 1.12];
      g.ax = [xf, xr, R, R, 0.95];
      g.y = 0.68;
      g.top = top;
      g.nz = [2.2, 1.05];
      g.len = [x0, 2.3];
    },
    /* camping-car : la cellule blanche posée derrière une cabine peinte */
    camp(B, U, F, s, C, g, lf, hf) {
      const E = s.eq | 0,
        X9 = E == 3,
        R = X9 ? 0.46 : 0.38,
        up = X9 ? 0.14 : 0,
        x1 = 2.36,
        L = 4.85 * lf,
        x0 = x1 - L,
        xc = 0.92,
        xf = 1.56,
        xr = x0 + 1.22,
        w = 1.0,
        b0 = 0.5 + up,
        t = (2.52 + up) * (1 + (hf - 1) * 0.5);
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.86, R, 0.24, { dir: 1, rr: 0.56, cr: 0.5, lug: X9 ? 1 : 0 });
        roue4(B, C, s, xr, z * 0.84, R, X9 ? 0.3 : 0.36, { rr: 0.56, cr: 0.3, lug: X9 ? 1 : 0 });
        ressort(F, s, xf, R + 0.06, b0 + 0.32, z * 0.5, 1.2);
        ressort(F, s, xr, R + 0.06, b0 + 0.32, z * 0.46, 1.2);
      }
      rail(F, s, x0 + 0.1, x1 - 0.15, b0 - 0.02, 0.38, 1.6);
      bar(F, 'dark', V(xr, R, -0.7), V(xr, R, 0.7), 0.06);
      ball(F, 'dark', xr, R, 0, 0.16, 0.16, 0.15);
      bar(F, 'steel', V(0.9, R + 0.1, 0), V(xr, R, 0), 0.04);
      for (const z of [-1, 1]) {
        const a = WAZ('pa'),
          b = WAZ('pb');
        if (a > 1) gboue9(U, C, xf, R + 0.02, R, z * 0.86, 0.15, 0.6, 0.04, PI + 0.02, a);
        if (b > 1)
          fondu9(
            U,
            'white',
            xr,
            z,
            () => w + 0.004,
            () => t,
            [1, 0.38, 0, b == 4 ? 1 : 0, 1],
            0.045,
            1,
            (R * 1.17) / 0.362,
            R + 0.02,
            -99,
            99,
            () => b0 - 0.02,
          );
      }
      /* cellule */
      coque(
        U,
        'white',
        [
          [x0, b0 + 0.06, t - 0.1, 0.95, 0.1, 0.05],
          [x0 + 0.1, b0, t, w, 0.12, 0.05],
          [xc - 0.25, b0, t, w, 0.12, 0.05],
          [xc, b0 + 0.02, t - 0.02, w, 0.12, 0.05],
        ],
        5,
      );
      box(U, 'alu', L * 0.7, 0.05, w * 2.02, T((x0 + xc) / 2, b0 + 0.02, 0), 0.01);
      for (const x of [x0 + 0.04, xc - 0.02]) box(U, 'alu', 0.04, t - b0 - 0.2, w * 2.03, T(x, (t + b0) / 2, 0), 0.01);
      /* cabine peinte */
      if (E == 1)
        coque(
          U,
          C,
          [
            [xc - 0.04, b0, t - 0.02, w, 0.14, 0.06],
            [x1 - 0.75, b0, t - 0.06, w, 0.2, 0.08],
            [x1 - 0.3, b0 + 0.02, t - 0.34, 0.97, 0.3, 0.1],
            [x1 - 0.08, b0 + 0.06, 1.5 + up, 0.92, 0.26, 0.12],
            [x1, b0 + 0.1, 1.0 + up, 0.84, 0.16, 0.12],
          ],
          7,
        );
      else
        coque(
          U,
          C,
          [
            [xc - 0.06, b0, 1.98 + up, 0.94, 0.18, 0.06],
            [xc + 0.34, b0, 1.96 + up, 0.94, 0.2, 0.06],
            [xc + 0.62, b0 + 0.01, 1.5 + up, 0.93, 0.16, 0.06],
            [x1 - 0.52, b0 + 0.02, 1.28 + up, 0.87, 0.2, 0.08],
            [x1 - 0.12, b0 + 0.05, 1.08 + up, 0.76, 0.2, 0.1],
            [x1, b0 + 0.1, 0.92 + up, 0.66, 0.12, 0.1],
          ],
          7,
        );
      if (E != 1)
        coque(
          U,
          'white',
          [
            [xc - 0.1, 1.94 + up, t - 0.02, w, 0.14, 0.05],
            [xc + 0.42, 1.96 + up, t - 0.04, 0.99, 0.22, 0.14],
            [xc + 0.82, 2.06 + up, t - 0.2, 0.92, 0.24, 0.14],
            [xc + 0.98, 2.18 + up, t - 0.34, 0.82, 0.1, 0.08],
          ],
          6,
        );
      {
        const p0 = E == 1 ? T(x1 - 0.1, 1.76 + up, 0, 0, 0, 0.3) : T(xc + 0.53, 1.72 + up, 0, 0, 0, 0.5);
        if (E == 1) box(U, 'dark', 0.03, 0.88, 1.8, p0, 0.07);
        box(U, 'glassd', 0.036, E == 1 ? 0.8 : 0.56, E == 1 ? 1.72 : 1.6, p0, 0.05);
        if (E == 1) box(U, 'dark', 0.042, 0.8, 0.03, p0, 0.005);
      }
      for (const z of [-1, 1]) {
        const q = z * (w + 0.004);
        box(U, 'glassd', E == 1 ? 0.62 : 0.46, 0.46, 0.02, T(xc + (E == 1 ? 0.36 : 0.22), 1.66 + up, z * (E == 1 ? w + 0.004 : 0.94)), 0.04);
        if (E != 1) box(U, 'glassd', 0.34, 0.22, 0.02, T(xc + 0.36, t - 0.34, z * 0.985), 0.05);
        /* bandes de couleur */ box(U, C, L * 0.62, 0.1, 0.008, T(x0 + L * 0.33, b0 + 0.42, q), 0.002);
        box(U, ['steel', 'hv', 'bleu'][EN9], L * 0.56, 0.035, 0.008, T(x0 + L * 0.3, b0 + 0.54, q), 0.002);
        box(U, C, L * 0.3, 0.05, 0.008, T(x0 + L * 0.18, b0 + 0.62, q), 0.002);
        for (const [x, l] of z < 0
          ? [
              [x0 + 0.75, 0.72],
              [x0 + 2.05, 0.86],
            ]
          : [[x0 + 0.7, 0.6]]) {
          box(U, 'dark', l + 0.06, 0.46, 0.014, T(x, 1.62 + up, q), 0.05);
          box(U, 'glassd', l, 0.4, 0.022, T(x, 1.62 + up, q), 0.05);
        }
        phare(U, s, x1 - 0.06, 0.84 + up, z * (E == 1 ? 0.68 : 0.56), 0.085);
        box(U, 'lampr', 0.03, 0.24, 0.1, T(x0 - 0.005, 0.92 + up, z * 0.82), 0.02);
        box(U, 'lamp', 0.03, 0.06, 0.1, T(x0 - 0.005, 1.12 + up, z * 0.82), 0.01);
        if (FR9?.d3) car9().retro(U, C, [xc + 0.5, 1.44 + up, 0.92], [xc + 0.62, 1.5 + up, 1.14], z, 1.8, FR9.d3 | 0);
        else {
          bar(U, 'dark', V(xc + 0.5, 1.42 + up, z * 0.92), V(xc + 0.62, 1.5 + up, z * 1.12), 0.013);
          box(U, 'dark', 0.06, 0.24, 0.14, T(xc + 0.62, 1.52 + up, z * 1.15), 0.02);
        }
        put(U, 'dark', new THREE.TorusGeometry(R * 1.14, 0.03, 6, 22, PI), TS(xr, R, z * w * 0.99, 1, 1, 1));
      }
      /* porte, marchepied, auvent roulé du côté droit */
      box(U, 'dark', 0.62, 1.62, 0.012, T(x0 + 1.75, b0 + 0.9, w + 0.003), 0.03);
      box(U, 'white', 0.57, 1.56, 0.02, T(x0 + 1.75, b0 + 0.9, w + 0.004), 0.03);
      box(U, 'glassd', 0.3, 0.4, 0.026, T(x0 + 1.75, b0 + 1.32, w + 0.005), 0.04);
      box(U, 'chrome', 0.05, 0.12, 0.03, T(x0 + 1.52, b0 + 0.82, w + 0.012), 0.008);
      box(U, 'steel', 0.5, 0.03, 0.22, T(x0 + 1.75, b0 - 0.16, w - 0.02), 0.006);
      cyl(U, 'alu', 0.07, L * 0.5, T(x0 + L * 0.34, t - 0.14, w + 0.05, 0, 0, H), 0.07, 16);
      box(U, 'cloth', L * 0.48, 0.03, 0.05, T(x0 + L * 0.34, t - 0.2, w + 0.07), 0.008);
      /* toit : lanterneaux, climatiseur, antenne */
      for (const x of [x0 + 0.8, x0 + 2.4]) {
        box(U, 'dark', 0.5, 0.05, 0.5, T(x, t + 0.02, 0), 0.02);
        box(U, 'glass', 0.44, 0.06, 0.44, T(x, t + 0.05, 0), 0.04);
      }
      box(U, 'white', 0.62, 0.18, 0.6, T(x0 + 1.62, t + 0.08, 0), 0.06);
      for (let i = 0; i < 4; i++) box(U, 'dark', 0.5, 0.01, 0.02, T(x0 + 1.62, t + 0.176, -0.2 + i * 0.13), 0.002);
      cyl(U, 'dark', 0.012, 0.7, T(x0 + 0.25, t + 0.3, -0.7));
      ball(U, 'dark', x0 + 0.25, t + 0.66, -0.7, 0.03, 0.03, 0.03);
      /* arrière : échelle, fenêtre, pare-chocs */
      for (const z of [0.4, 0.72]) bar(U, 'chrome', V(x0 - 0.06, b0 + 0.3, z), V(x0 - 0.06, t - 0.02, z), 0.016);
      for (let i = 0; i < 6; i++) {
        const y9 = b0 + 0.45 + (i * (t - b0 - 0.62)) / 5;
        bar(U, 'chrome', V(x0 - 0.06, y9, 0.4), V(x0 - 0.06, y9, 0.72), 0.012);
      }
      box(U, 'glassd', 0.02, 0.42, 0.8, T(x0 - 0.002, 1.7 + up, -0.3), 0.05);
      if (!FR9?.d2) box(U, 'dark', 0.1, 0.14, 1.86, T(x0 - 0.03, b0 + 0.02, 0), 0.03);
      box(U, 'white', 0.012, 0.1, 0.36, T(x0 - 0.085, b0 + 0.02, 0), 0.003);
      if (!FR9?.d2) box(U, 'chrome', 0.1, 0.13, 1.6, T(x1 + 0.01, b0 + 0.02, 0), 0.04);
      if (!cal(U, C, x1 - 0.005, 0.72 + up, 0.24, 0.7)) {
        box(U, 'dark', 0.03, 0.24, 0.7, T(x1 - 0.005, 0.72 + up, 0), 0.02);
        for (let i = 0; i < 5; i++) box(U, 'chrome', 0.04, 0.013, 0.7, T(x1, 0.63 + up + i * 0.045, 0), 0.003);
      }
      (s.en && s.en != 3) || queue9(B, U, s, [x0 + 0.34, b0 - 0.11, -0.6], 0.045, 0.36, [x0 + 0.5, b0, -0.38]);
      let top = t + 0.18;
      if (E == 2) {
        for (const o of [0, 1]) {
          const x = x0 - 0.2 - o * 0.16,
            y = b0 + 0.52,
            m = o ? 'body2' : C;
          for (const z of [-0.42, 0.42]) {
            tor(U, 'tyre', 0.29, 0.022, T(x, y, z, 0, H));
            tor(U, 'chrome', 0.26, 0.008, T(x, y, z, 0, H));
          }
          for (const [a, b] of [
            [
              [0, -0.42],
              [0.05, 0],
            ],
            [
              [0.05, 0],
              [0.34, 0.1],
            ],
            [
              [0.34, 0.1],
              [0, -0.42],
            ],
            [
              [0.34, 0.1],
              [0.34, -0.22],
            ],
            [
              [0.34, -0.22],
              [0.05, 0],
            ],
            [
              [0.42, 0.3],
              [0, 0.42],
            ],
          ])
            bar(U, m, V(x, y + a[0], a[1]), V(x, y + b[0], b[1]), 0.016);
          bar(U, 'dark', V(x - 0.16, y + 0.46, 0.3), V(x + 0.12, y + 0.46, 0.3), 0.014);
          box(U, 'leather', 0.06, 0.04, 0.2, T(x, y + 0.44, -0.24), 0.015);
          bar(U, 'chrome', V(x, y + 0.32, -0.22), V(x, y + 0.44, -0.24), 0.012);
        }
        box(U, 'steel', 0.42, 0.04, 1.1, T(x0 - 0.24, b0 + 0.2, 0), 0.01);
        coque(
          U,
          C,
          [
            [x0 + 2.75, t, t + 0.1, 0.46, 0.04, 0.02],
            [x0 + 2.95, t, t + 0.24, 0.52, 0.08, 0.03],
            [x0 + 3.5, t, t + 0.22, 0.52, 0.08, 0.03],
            [x0 + 3.75, t, t + 0.08, 0.44, 0.04, 0.02],
          ],
          4,
        );
        box(U, 'cloth', L * 0.5, 0.02, 0.9, T(x0 + L * 0.34, t - 0.3, w + 0.5, 0.24), 0.004);
        for (const x of [x0 + 0.5, x0 + L * 0.56]) bar(U, 'alu', V(x, t - 0.44, w + 0.92), V(x, 0.02, w + 0.92), 0.016);
        top = t + 0.26;
      }
      if (E == 3) {
        for (const z of [-0.8, 0.8]) bar(U, 'dark', V(x0 + 0.2, t + 0.16, z), V(xc + 0.4, t + 0.16, z), 0.022);
        for (let i = 0; i < 7; i++)
          bar(U, 'dark', V(x0 + 0.3 + (i * (xc - x0)) / 7, t + 0.13, -0.8), V(x0 + 0.3 + (i * (xc - x0)) / 7, t + 0.13, 0.8), 0.016);
        for (const z of [-0.45, 0.45]) cyl(U, 'tyre', 0.34, 0.16, T(x0 + 2.95, t + 0.225, z), 0.34, 22);
        box(U, 'steel', 1.0, 0.024, 0.34, T(x0 + 0.88, t + 0.148, 0.55), 0.006);
        bar(U, 'dark', V(xc + 0.47, t + 0.15, -0.82), V(xc + 0.47, t + 0.15, 0.82), 0.024);
        for (const z of [-0.8, 0.8]) {
          bar(U, 'dark', V(xc + 0.38, t + 0.16, z), V(xc + 0.47, t + 0.15, z), 0.02);
          for (const x of [x0 + 0.5, (x0 + xc) / 2, xc + 0.1]) bar(U, 'dark', V(x, t - 0.06, z), V(x, t + 0.16, z), 0.018);
        }
        for (let i = 0; i < 3; i++) box(U, i ? 'body2' : 'red', 0.22, 0.4, 0.14, T(x0 + 0.6 + i * 0.28, t + 0.34, 0.55), 0.02);
        for (let i = 0; i < 4; i++) {
          cyl(U, 'dark', 0.1, 0.1, T(xc + 0.5, t + 0.16, -0.45 + i * 0.3, 0, 0, H), 0.08, 16);
          cyl(U, 'lamp', 0.085, 0.02, T(xc + 0.56, t + 0.16, -0.45 + i * 0.3, 0, 0, H), 0.085, 16);
        }
        pipe(
          U,
          'dark',
          [
            V(x1 - 0.1, b0 + 0.05, -0.6),
            V(x1 + 0.2, b0 + 0.1, -0.6),
            V(x1 + 0.2, b0 + 0.6, -0.52),
            V(x1 + 0.2, b0 + 0.6, 0.52),
            V(x1 + 0.2, b0 + 0.1, 0.6),
            V(x1 - 0.1, b0 + 0.05, 0.6),
          ],
          0.035,
        );
        pipe(U, 'dark', [V(xc + 0.95, 1.1 + up, 0.95), V(xc + 0.6, 1.5 + up, 1.0), V(xc + 0.45, t - 0.1, 1.0), V(xc + 0.6, t + 0.05, 1.0)], 0.04);
        top = t + 0.5;
      }
      if (s.tw) bar(F, 'dark', V(xf, R, -0.7), V(xf, R, 0.7), 0.05);
      g.seat = [xc + 0.16, 1.02 + up, -0.42, 0.5];
      g.e = [x1 - 0.92, b0 - 0.02, 1.05];
      g.ax = [xf, xr, R, R, 1.0];
      g.y = b0;
      g.top = top;
      g.cr = [x0 + 0.4, t + 0.16];
      g.nz = [x1, 0.86 + up];
      g.len = [x0 - (E == 2 ? 0.4 : 0.06), x1 + 0.06];
    },
    /* semi-remorque : tracteur à cabine avancée, et une vraie remorque à part, posée sur la sellette */
    semi(B, U, F, s, C, g, lf, hf) {
      const R = 0.48,
        xf = 2.98,
        xd = [1.42, 0.44],
        px = 0.92,
        E = s.eq | 0;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.84, R, 0.24, { dir: 1, rr: 0.58, cr: 0.6 });
        ressort(F, s, xf, 0.54, 0.92, z * 0.5, 1.3);
        for (const x of xd) {
          roue4(B, C, s, x, z * 0.78, R, 0.42, { rr: 0.58, cr: 0.2 });
          ressort(F, s, x, 0.54, 0.9, z * 0.42, 1.2);
          put(U, 'dark', new THREE.TorusGeometry(R * 1.1, 0.02, 6, 22, PI), TS(x, R, z * 0.78, 1, 1, 10));
        }
      }
      rail(F, s, -0.05, 3.4, 0.74, 0.36, 2.1);
      for (const x of xd) {
        bar(F, 'dark', V(x, R, -0.7), V(x, R, 0.7), 0.075);
        ball(F, 'dark', x, R, 0, 0.2, 0.2, 0.17);
      }
      bar(F, 'steel', V(2.4, 0.6, 0), V(xd[0], 0.52, 0), 0.055);
      bar(F, 'dark', V(xf, 0.5, -0.7), V(xf, 0.5, 0.7), 0.06);
      cyl(U, 'steel', 0.4, 0.07, T(px, 0.93, 0), 0.4, 30);
      box(U, 'dark', 0.5, 0.1, 0.8, T(px, 0.86, 0), 0.02);
      /* cabine */
      coque(
        U,
        C,
        [
          [2.06, 0.72, 2.5, 0.93, 0.12, 0.05],
          [2.16, 0.66, 2.66, 0.97, 0.2, 0.05],
          [2.9, 0.62, 2.7, 0.98, 0.24, 0.06],
          [3.36, 0.62, 2.66, 0.97, 0.26, 0.08],
          [3.58, 0.62, 2.5, 0.95, 0.26, 0.1],
          [3.69, 0.64, 1.5, 0.92, 0.2, 0.12],
          [3.74, 0.68, 1.0, 0.88, 0.14, 0.12],
        ],
        7,
      );
      coque(
        U,
        C,
        [
          [2.1, 2.58, 3.02 * (1 + (hf - 1) * 0.3), 0.8, 0.2, 0.05],
          [2.7, 2.6, 2.98 * (1 + (hf - 1) * 0.3), 0.84, 0.26, 0.05],
          [3.26, 2.56, 2.66, 0.8, 0.1, 0.05],
        ],
        5,
      );
      box(U, 'dark', 0.03, 0.9, 1.76, T(3.69, 1.96, 0, 0, 0, 0.11), 0.07);
      box(U, 'glassd', 0.034, 0.82, 1.68, T(3.694, 1.96, 0, 0, 0, 0.11), 0.06);
      box(U, 'dark', 0.04, 0.82, 0.03, T(3.695, 1.96, 0, 0, 0, 0.11), 0.004);
      box(U, 'dark', 0.3, 0.05, 1.8, T(3.72, 2.5, 0, 0, 0, -0.2), 0.02);
      for (let i = 0; i < 5; i++) box(U, 'lamp', 0.05, 0.045, 0.09, T(3.28, 2.68, -0.6 + i * 0.3), 0.012);
      if (!cal(U, C, 3.735, 1.12, 0.62, 1.3)) {
        box(U, 'dark', 0.04, 0.62, 1.3, T(3.73, 1.12, 0), 0.03);
        for (let i = 0; i < 9; i++) box(U, 'chrome', 0.05, 0.022, 1.3, T(3.74, 0.86 + i * 0.066, 0), 0.005);
      }
      if (!FR9?.d2) box(U, 'chrome', 0.16, 0.26, 1.96, T(3.76, 0.62, 0), 0.05);
      box(U, 'white', 0.012, 0.1, 0.4, T(3.845, 0.62, 0), 0.003);
      for (const z of [-1, 1]) {
        phare(U, s, 3.74, 0.8, z * 0.74, 0.1);
        box(U, 'glassd', 0.56, 0.56, 0.02, T(3.0, 1.94, z * 0.985), 0.05);
        box(U, 'dark', 0.012, 1.5, 0.012, T(2.66, 1.5, z * 0.982), 0.002);
        box(U, 'dark', 0.012, 1.2, 0.012, T(3.36, 1.35, z * 0.978), 0.002);
        box(U, 'chrome', 0.14, 0.035, 0.03, T(2.78, 1.52, z * 0.995), 0.008);
        for (const y of [0.62, 0.92]) box(U, 'steel', 0.5, 0.04, 0.14, T(2.98, y, z * 0.97), 0.01);
        if (FR9?.d3) car9().retro(U, C, [3.42, 2.2, 0.95], [3.6, 2.16, 1.14], z, 2.2, FR9.d3 | 0);
        else {
          bar(U, 'dark', V(3.42, 2.3, z * 0.95), V(3.6, 2.36, z * 1.12), 0.014);
          box(U, 'dark', 0.07, 0.5, 0.18, T(3.6, 2.1, z * 1.14), 0.03);
        }
        if (ECH(s)) {
          pipe(U, 'chrome', [V(2.35, 0.78, z * 0.3), V(2.02, 0.97, z * 0.52), V(1.94, 1.1, z * 0.7), V(1.94, 1.26, z * 0.7)], 0.055);
          B.out = silencieux(U, s, V(1.94, 1.25, z * 0.7), V(0, 1, 0), 0.078, 1.72, 0.055);
          bar(U, 'dark', V(1.94, 1.7, z * 0.7), V(2.1, 1.7, z * 0.7), 0.02);
          bar(U, 'dark', V(1.94, 2.4, z * 0.7), V(2.12, 2.4, z * 0.7), 0.02);
        }
        if (EN9 == 1) {
          box(U, 'raw', 1.0, 0.42, 0.34, T(1.95, 0.66, z * 0.8), 0.04);
          box(U, 'hv', 1.0, 0.05, 0.008, T(1.95, 0.74, z * 0.973), 0.002);
        } else if (EN9 == 2) for (const y of [0.58, 0.82]) bouteille(U, T(1.95, y, z * 0.82, 0, 0, H), 0.13, 1.0);
        else {
          cyl(U, 'alu', 0.26 * cuveT(s) ** 0.3, 0.86 * cuveT(s), T(2.02, 0.66, z * 0.76, 0, 0, H), 0.26 * cuveT(s) ** 0.3, 28);
          for (const o of [-0.28, 0.28]) tor(U, 'steel', 0.262, 0.012, T(2.02 + o, 0.66, z * 0.76, 0, H));
        }
      }
      if (EN9 == 2) for (let i = 0; i < 4; i++) bouteille(U, T(1.86, 1.2 + i * 0.34, 0, H), 0.15, 1.6);
      for (let i = 0; i < 3; i++)
        pipe(
          U,
          ['red', 'body2', 'dark'][i],
          [
            V(2.12, 1.52, -0.2 + i * 0.2),
            V(1.92, 1.4, -0.22 + i * 0.2),
            V(1.7, 1.15, -0.25 + i * 0.2),
            V(1.4, 1.35, -0.2 + i * 0.18),
            V(1.2, 1.3, -0.15 + i * 0.15),
          ],
          0.018,
        );
      /* remorque : son origine est la sellette */
      const Q = (B.art = grp(B, T(px, 0, 0)));
      Q.wheels = [];
      Q.front = [];
      const L = 5.0 * lf,
        a0 = 0.82 - L,
        a1 = 0.82,
        m = (a0 + a1) / 2,
        y = 1.06,
        w = 0.99,
        h = 1.72 * hf,
        xt = [a0 + 0.72, a0 + 1.72];
      for (const x of xt)
        for (const z of [-1, 1]) {
          roue4(Q, C, s, x, z * 0.78, R, 0.42, { rr: 0.58, cr: 0.2 });
          put(Q, 'dark', new THREE.TorusGeometry(R * 1.1, 0.02, 6, 22, PI), TS(x, R, z * 0.78, 1, 1, 10));
          ressort(Q, s, x, 0.54, 0.94, z * 0.4, 1.2);
        }
      B.wheels.push(...Q.wheels);
      for (const x of xt) bar(Q, 'dark', V(x, R, -0.7), V(x, R, 0.7), 0.07);
      for (const z of [-0.4, 0.4]) box(Q, 'dark', L - 0.2, 0.16, 0.12, T(m, y - 0.12, z), 0.02);
      for (const z of [-0.62, 0.62]) {
        box(Q, 'steel', 0.1, 0.62, 0.1, T(a1 - 1.35, 0.72, z), 0.01);
        box(Q, 'steel', 0.26, 0.03, 0.24, T(a1 - 1.35, 0.4, z), 0.006);
      }
      for (const z of [-1, 1]) {
        for (const yy of [0.62, 0.84]) box(Q, 'alu', L * 0.36, 0.07, 0.03, T(m - 0.05, yy, z * 0.92), 0.01);
        for (let i = 0; i < 6; i++) box(Q, 'lamp', 0.08, 0.04, 0.02, T(a0 + 0.4 + (i * (L - 0.8)) / 5, y - 0.02, z * (w + 0.01)), 0.006);
      }
      box(Q, 'dark', 0.08, 0.16, 1.8, T(a0 - 0.02, 0.72, 0), 0.02);
      box(Q, 'dark', 0.03, 0.28, 1.72, T(a0 - 0.045, 0.82, 0), 0.01);
      for (const z of [-0.4, 0.4]) bar(Q, 'dark', V(a0 + 0.16, 0.92, z), V(a0 - 0.02, 0.74, z), 0.035);
      for (const x of [a0 + 0.3, a0 + L * 0.36, a0 + L * 0.7, a1 - 0.3]) box(Q, 'dark', 0.1, 0.07, w * 1.96, T(x, y - 0.06, 0), 0.01);
      if (E > 1) for (const z of [-1, 1]) box(Q, 'dark', L - 0.1, 0.07, 0.05, T(m, y - 0.04, z * w * 0.985), 0.01);
      for (const z of [-1, 1]) {
        box(Q, 'lampr', 0.03, 0.12, 0.3, T(a0 - 0.07, 0.74, z * 0.66), 0.012);
        box(Q, 'red', 0.012, 0.1, 0.4, T(a0 - 0.066, 0.9, z * 0.6), 0.003);
      }
      box(Q, 'white', 0.012, 0.1, 0.4, T(a0 - 0.066, 0.74, 0), 0.003);
      let top = y + h;
      if (E < 2) {
        box(Q, 'wood', L, 0.06, w * 2, T(m, y, 0), 0.01);
        if (E == 0) {
          box(Q, C, L - 0.1, h - 0.12, w * 1.99, T(m, y + h / 2 + 0.02, 0), 0.03);
          for (const z of [-1, 1]) {
            for (let i = 0; i < 13; i++) {
              const x = a0 + 0.2 + (i * (L - 0.4)) / 12;
              cyl(Q, C, 0.035, h - 0.2, T(x, y + h / 2, z * w * 0.995), 0.035, 8);
              if (i % 2) {
                bar(Q, 'dark', V(x, y - 0.06, z * (w + 0.02)), V(x, y + 0.3, z * (w + 0.03)), 0.01);
                box(Q, 'steel', 0.05, 0.08, 0.02, T(x, y + 0.16, z * (w + 0.04)), 0.005);
              }
            }
            box(Q, 'alu', L, 0.1, 0.05, T(m, y + h, z * (w - 0.02)), 0.015);
            box(Q, 'white', L * 0.5, 0.34, 0.01, T(m, y + h * 0.58, z * (w + 0.04)), 0.003);
            box(Q, ['steel', 'hv', 'bleu'][EN9], L * 0.5, 0.06, 0.014, T(m, y + h * 0.58 - 0.24, z * (w + 0.04)), 0.003);
          }
        } else {
          box(Q, 'white', L, h, w * 2.02, T(m, y + h / 2, 0), 0.05);
          for (const z of [-1, 1]) {
            box(Q, C, L * 0.98, 0.24, 0.012, T(m, y + 0.3, z * w * 1.013), 0.003);
            box(Q, 'bleu', L * 0.4, 0.4, 0.012, T(m - L * 0.1, y + h * 0.64, z * w * 1.013), 0.06);
            for (let i = 0; i < 3; i++) box(Q, 'white', 0.34, 0.03, 0.016, T(m - L * 0.1, y + h * 0.64, z * w * 1.014, 0, 0, i * 1.047), 0.004);
          }
          box(Q, 'alu', 0.34, 0.62, 1.3, T(a1 + 0.15, y + h - 0.42, 0), 0.06);
          for (let i = 0; i < 7; i++) box(Q, 'dark', 0.35, 0.016, 1.05, T(a1 + 0.15, y + h - 0.64 + i * 0.07, 0), 0.003);
        }
        for (const x of [a0, a1]) for (const z of [-1, 1]) box(Q, 'alu', 0.07, h, 0.07, T(x, y + h / 2, z * (w - 0.02)), 0.015);
        for (const z of [-0.02, 0.02]) box(Q, 'alu', 0.03, h - 0.1, 0.9, T(a0 - 0.015, y + h / 2, (z > 0 ? 1 : -1) * 0.47), 0.01);
        for (const z of [-0.55, -0.18, 0.18, 0.55]) bar(Q, 'chrome', V(a0 - 0.045, y + 0.08, z), V(a0 - 0.045, y + h - 0.08, z), 0.016);
      } else if (E == 2) {
        const q = 0.86 * hf ** 0.5,
          cy = y + q * 0.92;
        put(Q, 'alu', new THREE.CylinderGeometry(q, q, L * 0.92, 44), TS(m, cy, 0, 1, 1, 1.08, 0, 0, H));
        for (const o of [-1, 1]) ball(Q, 'alu', m + o * L * 0.46, cy, 0, 0.2, q, q * 1.08);
        for (const o of [-0.36, -0.12, 0.12, 0.36]) {
          tor(Q, 'steel', q * 1.045, 0.02, T(m + o * L, cy, 0, 0, H));
          cyl(Q, 'steel', 0.2, 0.1, T(m + o * L, cy + q, 0), 0.2, 20);
        }
        box(Q, 'steel', L * 0.84, 0.03, 0.46, T(m, cy + q + 0.05, 0), 0.006);
        for (const z of [-1, 1]) {
          box(Q, C, L * 0.8, 0.2, 0.02, T(m, cy, z * q * 1.082), 0.006);
          box(Q, 'dark', L * 0.5, 0.16, 0.3, T(m - 0.3, y - 0.02, z * 0.8), 0.02);
          bar(Q, 'chrome', V(m - L * 0.4, cy + q + 0.3, z * 0.24), V(m + L * 0.4, cy + q + 0.3, z * 0.24), 0.014);
          for (let i = 0; i < 6; i++)
            bar(Q, 'chrome', V(m - L * 0.4 + i * L * 0.16, cy + q + 0.04, z * 0.21), V(m - L * 0.4 + i * L * 0.16, cy + q + 0.3, z * 0.24), 0.011);
        }
        for (let i = 0; i < 3; i++) cyl(Q, i ? 'steel' : 'red', 0.05, 0.12, T(m - 0.6 + i * 0.3, 0.8, 0.98, H), 0.05, 14);
        box(Q, 'body2', 0.02, 0.3, 0.3, T(a0 - 0.02, cy - 0.3, 0, H / 2), 0.004);
        for (const z of [0.3, 0.56])
          pipe(
            Q,
            'chrome',
            [V(a0 + 0.02, y - 0.1, z), V(a0 - 0.04, cy, z), V(a0 + 0.16, cy + q * 0.9, z * 0.8), V(m - L * 0.36, cy + q + 0.05, z * 0.4)],
            0.014,
          );
        top = cy + q + 0.32;
      } else {
        const y2 = y + 1.02,
          NC = [C, 'white', 'body2', 'red', 'steel'];
        for (const yy of [y - 0.02, y2]) for (const z of [-0.62, 0.62]) box(Q, 'body2', L, 0.06, 0.42, T(m, yy, z), 0.01);
        for (const x of [a0 + 0.1, a0 + L * 0.36, a0 + L * 0.7, a1 - 0.08])
          for (const z of [-1, 1]) bar(Q, C, V(x, y, z * 0.95), V(x + 0.1, y2 + 0.5, z * 0.95), 0.035);
        for (const z of [-1, 1]) bar(Q, C, V(a0, y2 + 0.02, z * 0.95), V(a1, y2 + 0.02, z * 0.95), 0.03);
        for (const x of [a0 + 0.1, a0 + L * 0.36, a0 + L * 0.7, a1 - 0.08])
          for (const [yy, dx] of [
            [y - 0.05, 0],
            [y2 - 0.05, 0.07],
          ])
            box(Q, C, 0.09, 0.07, 1.92, T(x + dx, yy, 0), 0.012);
        const auto = (x, yy, i) => {
          const c = NC[i % 5],
            q = grp(Q, T(x, yy + 0.025, 0, 0, i % 2 ? PI : 0));
          coque(
            q,
            c,
            [
              [-0.92, 0.16, 0.52, 0.6, 0.1, 0.05],
              [-0.7, 0.12, 0.62, 0.68, 0.12, 0.05],
              [0.1, 0.12, 0.6, 0.7, 0.12, 0.05],
              [0.7, 0.13, 0.5, 0.66, 0.1, 0.05],
              [0.94, 0.17, 0.38, 0.56, 0.08, 0.05],
            ],
            4,
          );
          coque(
            q,
            'glassd',
            [
              [-0.74, 0.56, 0.62, 0.52, 0.04, 0.02],
              [-0.42, 0.56, 0.94, 0.54, 0.12, 0.02],
              [0.08, 0.56, 0.92, 0.54, 0.12, 0.02],
              [0.46, 0.54, 0.58, 0.5, 0.04, 0.02],
            ],
            4,
          );
          for (const a of [-0.56, 0.56])
            for (const z of [-1, 1]) {
              cyl(q, 'tyre', 0.19, 0.14, T(a, 0.19, z * 0.6, H), 0.19, 20);
              cyl(q, 'chrome', 0.1, 0.15, T(a, 0.19, z * 0.6, H), 0.1, 16);
            }
          for (const z of [-1, 1]) {
            ball(q, 'lamp', 0.92, 0.3, z * 0.4, 0.03, 0.05, 0.07);
            box(q, 'lampr', 0.02, 0.06, 0.12, T(-0.93, 0.4, z * 0.4), 0.005);
          }
        };
        const n = Math.max(2, Math.floor(L / 2.05));
        for (let i = 0; i < n; i++) {
          auto(a0 + ((i + 0.5) * L) / n, y, i);
          auto(a0 + ((i + 0.5) * L) / n, y2, i + n);
        }
        top = y2 + 1.0;
      }
      const o9 = px + a0;
      g.seat = [2.72, 1.42, -0.45, 0.52];
      g.e = [2.86, 0.56, 1.25];
      g.ax = [xf, xd[1], R, R, 0.98];
      g.y = 0.74;
      g.top = Math.max(top, 3.0);
      g.cr = [px + a0 - 0.1, y + 0.3];
      g.nz = [3.74, 1.2];
      g.len = [o9 - 0.08, 3.84];
      B.Lr = px - (px + xt[0] + xt[1]) / 2 + px;
      B.Lr = Math.abs((xt[0] + xt[1]) / 2);
    },
    bus(B, U, F, s, C, g, lf, hf) {
      const R = 0.45,
        x1 = 2.75,
        L = 5.4 * lf,
        x0 = x1 - L,
        xf = x1 - 0.82,
        xr = x0 + 1.25,
        w = 1.02,
        t = 2.42 * (1 + (hf - 1) * 0.5),
        dd = s.eq == 3;
      for (const z of [-1, 1]) {
        /* jantes ouvertes : les roues affleurent, pour que le frein se voie devant le passage de roue */
        const o9 = OUV9.has(s.d6 | 0) ? 0.07 : 0;
        roue4(B, C, s, xf, z * (0.95 + o9), R, 0.24, { dir: 1, rr: 0.56, cr: 0.6 });
        roue4(B, C, s, xr, z * (0.88 + o9), R, 0.4, { rr: 0.56, cr: 0.2 });
        ressort(F, s, xf, 0.5, 0.86, z * 0.5, 1.3);
        ressort(F, s, xr, 0.5, 0.86, z * 0.42, 1.3);
      }
      rail(F, s, x0 + 0.1, x1 - 0.2, 0.56, 0.4, 1.9);
      bar(F, 'dark', V(xr, R, -0.7), V(xr, R, 0.7), 0.07);
      bar(F, 'dark', V(xf, R, -0.7), V(xf, R, 0.7), 0.05);
      const yb = 1.36;
      coque(
        U,
        C,
        [
          [x0, 0.52, yb, 0.84, 0.04, 0.1],
          [x0 + 0.18, 0.4, yb, 0.98, 0.04, 0.1],
          [x0 + 0.6, 0.36, yb, w, 0.03, 0.08],
          [x1 - 0.7, 0.36, yb, w, 0.03, 0.08],
          [x1 - 0.16, 0.4, yb, 0.97, 0.04, 0.1],
          [x1 + 0.02, 0.5, yb, 0.82, 0.05, 0.12],
        ],
        5,
      );
      const toit = (y0, y1, a = 0) => {
        coque(
          U,
          'white',
          [
            [x0 + 0.05 + a, y0, y1 - 0.16, 0.8, 0.2, 0.02],
            [x0 + 0.28 + a, y0, y1 - 0.02, 0.97, 0.26, 0.02],
            [x0 + 0.8 + a, y0, y1, w - 0.015, 0.28, 0.02],
            [x1 - 0.8 - a, y0, y1, w - 0.015, 0.28, 0.02],
            [x1 - 0.3 - a, y0, y1 - 0.02, 0.96, 0.26, 0.02],
            [x1 - 0.08 - a, y0, y1 - 0.2, 0.8, 0.2, 0.02],
          ],
          5,
        );
        const n = Math.max(4, Math.round((L - 1.4) / 0.78)),
          xw = (L - 1.25) / n,
          h = Math.min(0.62, y1 - y0 - 0.3);
        for (const z of [-1, 1])
          for (let i = 0; i < n; i++) {
            const x = x0 + 0.7 + (i + 0.5) * xw;
            if (z > 0 && !a && y0 < 2 && i == n - 1) continue;
            box(U, 'chrome', xw - 0.06, h + 0.03, 0.012, T(x, y0 + 0.06 + h / 2, z * (w - 0.012)), 0.05);
            box(U, 'glassd', xw - 0.1, h - 0.01, 0.02, T(x, y0 + 0.06 + h / 2, z * (w - 0.01)), 0.05);
          }
        box(U, 'glassd', 0.03, h + 0.06, 1.56, T(x1 - 0.04 - a, y0 + 0.1 + h / 2, 0, 0, 0, 0.12), 0.05);
        box(U, 'white', 0.05, h + 0.1, 0.05, T(x1 - 0.03 - a, y0 + 0.1 + h / 2, 0, 0, 0, 0.12), 0.01);
        box(U, 'glassd', 0.03, h * 0.8, 1.3, T(x0 + 0.06 + a, y0 + 0.1 + h / 2, 0, 0, 0, -0.1), 0.05);
      };
      toit(yb, t);
      let top = t;
      if (dd) {
        box(U, C, L * 0.94, 0.22, w * 1.98, T((x0 + x1) / 2, t + 0.04, 0), 0.06);
        toit(t + 0.12, t + 1.12 * hf, 0.06);
        top = t + 1.12 * hf;
      }
      for (const z of [-1, 1]) {
        box(U, 'chrome', L * 0.92, 0.03, 0.014, T((x0 + x1) / 2, yb - 0.02, z * (w + 0.002)), 0.004);
        box(U, ['white', 'glassd', 'bleu'][EN9], L * 0.9, EN9 == 1 ? 0.2 : 0.12, 0.008, T((x0 + x1) / 2, 0.92, z * (w + 0.003)), 0.002);
        if (EN9 == 1) box(U, 'led', L * 0.9, 0.016, 0.01, T((x0 + x1) / 2, 1.05, z * (w + 0.003)), 0.002);
        for (const x of [xf, xr])
          if (WAZ(x == xf ? 'pa' : 'pb') > 1)
            fondu9(
              U,
              C,
              x,
              z,
              () => w + 0.004,
              () => 1.34,
              WAZ(x == xf ? 'pa' : 'pb'),
              0.045,
              1,
              (R * 1.17) / 0.362,
              R + 0.02,
              x0 + 0.1,
              x1 - 0.1,
              () => 0.42,
            );
          else {
            cyl(U, 'dark', R * 1.16, 0.016, T(x, R + 0.02, z * (w + 0.004), H), R * 1.16, 32);
            tor(U, C, R * 1.17, 0.025, T(x, R + 0.02, z * (w + 0.006), 0, 0, -0.1), PI + 0.2);
          }
        phare(U, s, x1 + 0.0, 0.82, z * 0.66, 0.1);
        box(U, 'lampr', 0.04, 0.2, 0.1, T(x0 + 0.0, 0.86, z * 0.74), 0.015);
        box(U, 'lamp', 0.03, 0.06, 0.1, T(x1 - 0.1, t - 0.1, z * 0.5), 0.01);
        if (FR9?.d3) car9().retro(U, C, [x1 - 0.32, 1.78, 0.93], [x1 + 0.1, 1.68, 1.13], z, 2, FR9.d3 | 0);
        else {
          bar(U, 'dark', V(x1 - 0.32, 1.82, z * 0.93), V(x1 + 0.16, 1.74, z * 1.12), 0.016);
          box(U, 'chrome', 0.05, 0.28, 0.16, T(x1 + 0.16, 1.62, z * 1.13), 0.02);
        }
      }
      {
        const xd = x1 - 0.62 + 0.0;
        box(U, 'dark', 0.56, 1.5, 0.012, T(xd + 0.24, 1.18, w * 0.985), 0.02);
        for (const o of [-0.13, 0.13]) {
          box(U, C, 0.25, 1.42, 0.02, T(xd + 0.24 + o, 1.18, w * 0.99), 0.02);
          box(U, 'glassd', 0.18, 0.86, 0.026, T(xd + 0.24 + o, 1.4, w * 0.99), 0.03);
        }
      }
      if (!cal(U, C, x1 + 0.03, 0.82, 0.3, 0.8)) {
        box(U, 'dark', 0.03, 0.3, 0.8, T(x1 + 0.03, 0.82, 0), 0.03);
        for (let i = 0; i < 6; i++) box(U, 'chrome', 0.04, 0.014, 0.8, T(x1 + 0.035, 0.71 + i * 0.045, 0), 0.004);
      }
      if (!FR9?.d2) {
        box(U, 'chrome', 0.1, 0.12, 1.7, T(x1 + 0.08, 0.5, 0), 0.04);
        box(U, 'chrome', 0.1, 0.12, 1.6, T(x0 - 0.05, 0.5, 0), 0.04);
      }
      box(U, 'dark', 0.1, 0.2, 0.94, T(x1 - 0.22, t + (dd ? 0.02 : -0.02), 0), 0.03);
      box(U, 'lamp', 0.02, 0.12, 0.8, T(x1 - 0.165, t + (dd ? 0.02 : -0.02), 0), 0.01);
      for (let i = 0; i < 6; i++) box(U, 'dark', 0.03, 0.014, 0.9, T(x0 - 0.002, 0.66 + i * 0.045, 0), 0.003);
      (s.en && s.en != 3) || queue9(B, U, s, [x0 + 0.32, 0.33, 0.5], 0.056, 0.36, [x0 + 0.5, 0.54, 0.4]);
      if (s.eq == 1) {
        for (const z of [-0.7, 0.7]) bar(U, 'chrome', V(x0 + 0.9, t + 0.16, z), V(x1 - 1.6, t + 0.16, z), 0.016);
        for (let i = 0; i < 6; i++) {
          const x = x0 + 0.9 + (i * (L - 2.5)) / 5;
          bar(U, 'chrome', V(x, t + 0.16, -0.7), V(x, t + 0.16, 0.7), 0.013);
          for (const z of [-0.7, 0.7]) bar(U, 'chrome', V(x, t - 0.04, z), V(x, t + 0.16, z), 0.012);
        }
        for (let i = 0; i < 4; i++)
          box(
            U,
            ['leather', 'card', 'leather', 'red'][i],
            0.5,
            0.22 + (i % 2) * 0.08,
            0.7,
            T(x0 + 1.2 + (i * (L - 3.1)) / 3, t + 0.29, (i % 2) * 0.2 - 0.1),
            0.04,
          );
        top = t + 0.4;
      }
      if (s.eq == 2) {
        for (const x of [x0 + 0.5, x1 - 0.7]) for (const z of [-0.6, 0.6]) ball(U, 'lampr', x, t + 0.04, z, 0.07, 0.06, 0.07);
        box(U, 'body2', L * 0.7, 0.2, 0.012, T((x0 + x1) / 2 - 0.2, 1.12, -(w + 0.006)), 0.004);
        box(U, 'body2', L * 0.6, 0.2, 0.012, T((x0 + x1) / 2 - 0.4, 1.12, w + 0.006), 0.004);
        bar(U, 'dark', V(x1 - 0.9, 1.0, -w), V(x1 - 0.9, 1.0, -w - 0.12), 0.02);
        cyl(U, 'red', 0.2, 0.02, T(x1 - 1.1, 1.0, -w - 0.13, H), 0.2, 8);
      }
      g.seat = [x1 - 0.72, 1.0, -0.5, 0.5];
      g.e = [xr - 0.72, 0.5, 1.5];
      g.ax = [xf, xr, R, R, 1.02];
      g.y = 0.56;
      g.top = top;
      B.x09 = x0;
      g.cr = [x0 + 1.4, top + 0.22];
      g.nz = [x1 + 0.05, 0.9];
      g.len = [x0, x1];
    },
    /* monoplace des années soixante : un cigare, quatre roues à l'air */
    mono(B, U, F, s, C, g, lf, hf) {
      const xf = 1.3 * lf,
        xr = -1.02 * lf,
        h = (hf - 1) * 0.3;
      for (const z of [-1, 1]) {
        roue4(B, C, s, xf, z * 0.68, 0.29, 0.24, { dir: 1, rr: 0.58, rim: 'steel' });
        roue4(B, C, s, xr, z * 0.7, 0.32, 0.38, { rr: 0.56, rim: 'steel' });
        for (const [x, y, w] of [
          [xf, 0.29, 0.5],
          [xr, 0.32, 0.46],
        ]) {
          for (const q of [-0.2, 0.16]) {
            const a0 = V(x, y - 0.08, z * w),
              a1 = V(x + q * 0.9, 0.305, z * 0.1),
              b0 = V(x, y + 0.1, z * w),
              b1 = V(x + q * 0.9, 0.375, z * 0.1);
            raide(F, a0, a1, () => bar(F, 'chrome', a1, a0, 0.013));
            raide(F, b0, b1, () => bar(F, 'chrome', b1, b0, 0.013));
          }
          ressort(F, s, x - 0.05, y - 0.06, y + 0.24, z * 0.34, 0.8);
          for (const q of [-0.05, 0.05]) bar(F, 'dark', V(x - 0.05 + q * 0.3, y + 0.21, z * 0.33), V(x - 0.05 + q, 0.4, z * 0.1), 0.012);
          bar(F, 'dark', V(x - 0.05, y - 0.05, z * 0.3), V(x - 0.05, y - 0.05, z * 0.37), 0.02);
        }
        bar(F, 'steel', V(xr, 0.32, z * 0.1), V(xr, 0.32, z * 0.5), 0.022);
      }
      rail(F, s, xr - 0.1, xf, 0.3, 0.13, 0.8);
      coque(
        U,
        C,
        [
          [-0.58, 0.19, 0.56 + h, 0.3, 0.16, 0.08],
          [-0.4, 0.17, 0.66 + h, 0.34, 0.2, 0.1],
          [-0.05, 0.16, 0.58 + h, 0.36, 0.16, 0.12],
          [0.35, 0.16, 0.62 + h, 0.35, 0.2, 0.12],
          [0.9, 0.19, 0.56, 0.29, 0.18, 0.1],
          [xf + 0.1, 0.24, 0.48, 0.22, 0.12, 0.1],
          [xf + 0.46, 0.29, 0.42, 0.13, 0.06, 0.06],
        ],
        7,
      );
      ball(U, 'dark', xf + 0.44, 0.355, 0, 0.05, 0.055, 0.1);
      {
        const k = coque(
          U,
          'leather',
          [
            [-0.36, 0.5 + h, 0.612 + h, 0.2, 0.05, 0.05],
            [-0.12, 0.5 + h, 0.63 + h, 0.27, 0.06, 0.05],
            [0.14, 0.5 + h, 0.63 + h, 0.2, 0.05, 0.05],
          ],
          5,
        );
      }
      {
        const at = bulle(U, T(0.36, 0.6 + h, 0, 0, 0, 0.62), 0.56, 0.24, 0.22, 0.74);
        for (const z of [-1, 1]) patte(U, at(z * 0.82, 0.3), V(0.12, 0.6 + h, z * 0.24), 0.007);
      }
      for (const z of [-1, 1]) {
        if (FR9?.d3) car9().retro(U, C, [0.2, 0.57 + h, 0.25], [0.24, 0.75 + h, 0.45], z, 0.85, FR9.d3 | 0);
        else {
          bar(U, 'chrome', V(0.2, 0.57 + h, z * 0.25), V(0.24, 0.74 + h, z * 0.44), 0.009);
          ball(U, 'chrome', 0.24, 0.76 + h, z * 0.46, 0.03, 0.045, 0.06);
        }
      }
      volant(U, 0.14, 0.66 + h, 0, 0.13, 0.25);
      if (FR9?.n5) car9().halo(U, C, h, FR9.n5 | 0);
      if (!FR9?.n5 || FR9.n5 == 1 || FR9.n5 > 4)
        pipe(U, 'chrome', [V(-0.4, 0.5, -0.2), V(-0.44, 0.86 + h, -0.18), V(-0.44, 0.96 + h, 0), V(-0.44, 0.86 + h, 0.18), V(-0.4, 0.5, 0.2)], 0.022);
      coque(
        U,
        C,
        [
          [xr - 0.52, 0.3, 0.42, 0.09, 0.05, 0.05],
          [xr - 0.2, 0.24, 0.46, 0.2, 0.08, 0.06],
          [-0.56, 0.2, 0.32, 0.29, 0.05, 0.08],
        ],
        5,
      );
      box(U, 'raw', 0.4, 0.26, 0.24, T(xr - 0.05, 0.34, 0), 0.04);
      for (const z of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          !ECH(s) ||
            pipe(
              U,
              'chrome',
              [V(-0.72 - i * 0.12, 0.5, z * 0.16), V(-0.8 - i * 0.12, 0.56, z * 0.27), V(xr - 0.1, 0.46, z * 0.24), V(xr - 0.4, 0.44, z * 0.15)],
              0.017,
            );
        if (ECH(s)) {
          if (s.ke) B.out = silencieux(U, s, V(xr - 0.36, 0.444, z * 0.145), V(-1, -0.03, 0).normalize(), 0.036, 0.56, 0.024);
          else {
            cyl(U, 'chrome', 0.036, 0.5, T(xr - 0.6, 0.435, z * 0.14, 0, 0, H - 0.04), 0.055);
            B.out = V(xr - 0.86, 0.43, z * 0.14);
          }
          bar(U, 'dark', V(xr - 0.3, 0.38, 0), V(xr - 0.5, 0.43, z * 0.14), 0.012);
        }
      }
      {
        const n = T(0.72, 0.585, 0, 0, 0, -0.1);
        cyl(U, 'white', 0.17, 0.01, n, 0.17, 32);
      }
      if (!FR9?.n3) for (const z of [-1, 1]) cyl(U, 'white', 0.15, 0.02, T(-0.02, 0.4, z * 0.355, H), 0.15, 30);
      if (FR9?.n6) car9().moustache(U, C, xf, FR9.n6 | 0);
      if (s.eq == 1) {
        bloc(U, xr - 0.02, 0.46, () => voile(U, C, s.ws | 0, 0.1 + s.wi * 0.046, 0.34, 1.24, xr - 0.06, 1.0, [xr + 0.02, 0.46, 0.2]));
        if (!FR9?.n6)
          for (const z of [-1, 1]) {
            profil(U, C, 0.3, 0.42, xf + 0.3, 0.31, z * 0.36, 0.08 + s.wi * 0.018);
            profil(U, C, 0.13, 0.42, xf + 0.12, 0.36, z * 0.36, 0.46);
            box(U, 'dark', 0.44, 0.15, 0.012, T(xf + 0.26, 0.34, z * 0.57), 0.004);
          }
      }
      if (s.eq == 2 || s.eq == 3)
        for (const z of [-1, 1]) {
          coque(
            U,
            C,
            [
              [xr + 0.3, 0.15, 0.4, 0.1, 0.06, 0.03],
              [-0.3, 0.14, 0.46, 0.16, 0.08, 0.03],
              [0.2, 0.14, 0.46, 0.17, 0.1, 0.03],
              [0.42, 0.16, 0.42, 0.14, 0.08, 0.03],
            ],
            5,
            T(0, 0, z * 0.5),
          );
          box(U, 'dark', 0.02, 0.2, 0.24, T(0.43, 0.29, z * 0.5), 0.01);
        }
      if (s.eq == 3) {
        const L9 = [
          [xr + 0.06, 0.44],
          [xr + 0.42, 0.5],
          [xr + 0.5, 0.66],
          [0.5, 0.68],
          [0.72, 0.6],
          [0.9, 0.34],
          [0.95, 0.2],
          [0.96, 0],
        ];
        planche9(U, 'carb', L9.concat([[xr + 0.06, 0]]).slice(0, -1), 0.118, 0.02);
        for (const z of [-1, 1]) {
          pan(
            U,
            'carb',
            [
              [xr + 0.52, 0.105],
              [0.5, 0.105],
              [0.62, 0.14],
              [0.5, 0.19],
              [xr + 0.62, 0.17],
            ],
            0.012,
            T(0, 0, z * 0.678),
          );
          bar(U, C, V(xr + 0.56, 0.135, z * 0.688), V(0.52, 0.135, z * 0.688), 0.008);
          for (const q of [0.26, 0.4, 0.54])
            pan(
              U,
              'carb',
              [
                [0.44, 0.1],
                [0.86 - q * 0.4, 0.1],
                [0.84 - q * 0.4, 0.24],
                [0.6, 0.22],
              ],
              0.008,
              T(0, 0, z * q, 0, z * 0.1),
            );
        }
        diffuseur(U, C, { x0: xr + 0.08, x1: xr - 0.66, y0: 0.112, y1: 0.36, w0: 0.46, w1: 0.47, vide: 0.15, n: 3, bas: 0.01 });
        bar(U, 'dark', V(xr - 0.6, 0.35, -0.2), V(xr - 0.4, 0.36, 0), 0.01);
        bar(U, 'dark', V(xr - 0.6, 0.35, 0.2), V(xr - 0.4, 0.36, 0), 0.01);
      }
      if (s.wi && s.eq != 1) aile1(U, s, C, xr - 0.1, 0.86, 1.16);
      g.seat = [-0.2, 0.4, 0, 0.4];
      g.e = [-0.8, 0.24, 0.95];
      g.ax = [xf, xr, 0.29, 0.32, 0.74];
      g.y = 0.26;
      g.top = 0.95;
      g.cr = [-0.7, 0.98];
      g.nz = [xf + 0.4, 0.4];
      g.wy = 0.95;
    },
  };
  /* ce que la forme du guidon ajoute au tube : colliers, entretoise, barre et mousse */
  function guidon9(B, gf) {
    const g = B.gui;
    if (!g || !gf) return;
    const [x, y, z] = g.f,
      e = z > 0.3 ? 0.08 : 0.25,
      xe = z > 0.3 ? x - 0.3 : x;
    if (gf == 1)
      for (const o of [-1, 1]) {
        cyl(B, 'alu', 0.05, 0.05, T(x, y, o * z * 0.8, H), 0.05, 18);
        cyl(B, 'dark', 0.012, 0.11, T(x + 0.02, y, o * z * 0.8), 0.012, 8);
        ball(B, 'chrome', xe - 0.02, y - 0.005 + (z > 0.3 ? 0.13 : 0), o * (z + e), 0.03, 0.03, 0.022);
      }
    if (gf == 2) {
      bar(B, 'chrome', V(x + 0.02, y - 0.07, -z), V(x + 0.02, y - 0.07, z), 0.016);
      for (const o of [-1, 1])
        for (let i = 0; i < 6; i++)
          pipe(
            B,
            i % 2 ? 'red' : 'white',
            [
              V(xe - 0.03, y + (z > 0.3 ? 0.1 : 0), o * (z + e)),
              V(xe - 0.08 - i * 0.012, y - 0.07, o * (z + e + 0.01 + i * 0.006)),
              V(xe - 0.1 - i * 0.022, y - 0.22, o * (z + e + i * 0.012)),
            ],
            0.008,
          );
    }
    if (gf == 3) {
      bar(B, 'alu', V(x - 0.01, y + 0.035, -z), V(x - 0.01, y + 0.035, z), 0.016);
      cyl(B, 'red', 0.045, z * 1.25, T(x - 0.01, y + 0.035, 0, H), 0.045, 16);
    }
  }
  /* ce qui distingue une carrosserie d'une autre sur un engin : ailes, joues, visière, dérive, plaques boulonnées */
  function parure(B, U, ty, s, C, g) {
    const [xf, xr, rf, rr, zo] = g.ax,
      Z = [-1, 1],
      gros = { cam: 0.95, bus: 1.02, camp: 1.0, semi: 0.98 }[ty],
      roues = [
        ...new Set(
          B.wheels.map((w) => {
            const q = w.parent;
            return [q.position.x, q.position.y, q.position.z].map((v) => +v.toFixed(3)).join();
          }),
        ),
      ]
        .map((t) => t.split(',').map(Number))
        .filter((q) => q[2] > 0);
    const vis = { bus: [g.nz[0] - 0.06, 2.2, 0.84], cam: [1.26, 2.05, 0.84], semi: [3.64, 2.44, 0.86], camp: [2.0, s.eq == 1 ? 2.2 : 1.99, 0.82] }[
        ty
      ],
      ZW = { cam: 1.0, bus: 1.09, camp: 1.03, semi: 1.0 }[ty];
    const h9 = 1 + (HA9(ty, s) - 5) * 0.045,
      toit = {
        cam: 2.2 * (1 + (h9 - 1) * 0.35) - 0.02,
        bus: s.eq == 3 ? g.top - 0.02 : 2.42 * (1 + (h9 - 1) * 0.5) - 0.02,
        camp: (2.52 + (s.eq == 3 ? 0.14 : 0)) * (1 + (h9 - 1) * 0.5) - 0.06,
        semi: 2.8 * (1 + (h9 - 1) * 0.3) - 0.02,
      }[ty];
    if (gros) {
      const w = gros + 0.004,
        art = ty == 'semi';
      for (const [x, R, y] of roues.map((q) => [q[0], q[1], q[1]])) {
        if (art && x < 0) continue;
        const av = x > (xf + xr) / 2 + 0.3;
        for (const z of Z) {
          const M = (d) => T(x, y, z * (w + d));
          if (STY == 1) {
            const P = [
                [-R * 1.3, R * 0.08],
                [-R * 0.95, R * 1.04],
                [R * 0.78, R * 1.16],
                [R * 1.32, R * 0.08],
              ],
              Q = P.map(([a, b]) => [a * 0.9, b > R * 0.5 ? b * 0.91 : b]),
              d9 = Math.max(0.03, ZW - w + 0.01);
            for (let i = 0; i < 3; i++) pan(U, i == 1 ? C : 'dark', [P[i], P[i + 1], Q[i + 1], Q[i]], d9 + 0.06, M(d9 / 2 - 0.02));
          }
          if (STY == 2 && (av || ty == 'bus' || ty == 'camp')) {
            put(U, C, new THREE.TorusGeometry(R * 1.13, R * 0.2, 10, 28, PI * 1.04), TS(x, y - 0.02, z * (w - 0.03), 1, 1, 1.35, 0, 0, -0.06));
            pipe(
              U,
              'chrome',
              Array.from({ length: 9 }, (_, i) =>
                V(x + Math.cos((PI * i) / 8) * R * 1.13, y + Math.sin((PI * i) / 8) * R * 1.13, z * (w + R * 0.235)),
              ),
              0.012,
            );
          }
          if (STY == 3 && !av && !art) {
            const b9 = w - 0.05,
              e9 = ZW + 0.04 - b9;
            coque(
              U,
              C,
              [
                [x - R * 1.62, y * 0.5, y * 1.3, 0.02, 0.06, 0.05],
                [x - R * 1.0, y * 0.42, y * 1.86, e9 * 0.85, 0.12, 0.06],
                [x, y * 0.36, y * 2.06, e9, 0.16, 0.06],
                [x + R * 1.0, y * 0.42, y * 1.86, e9 * 0.85, 0.12, 0.06],
                [x + R * 1.55, y * 0.5, y * 1.3, 0.02, 0.06, 0.05],
              ],
              7,
              T(0, 0, z * b9),
            );
            pipe(
              U,
              'chrome',
              [
                V(x - R * 1.4, y, z * (b9 + e9 * 0.4)),
                V(x - R * 0.7, y, z * (b9 + e9 * 0.95)),
                V(x, y, z * (b9 + e9 + 0.004)),
                V(x + R * 0.7, y, z * (b9 + e9 * 0.95)),
                V(x + R * 1.35, y, z * (b9 + e9 * 0.4)),
              ],
              0.01,
            );
          }
          if (STY == 3 && av) tor(U, C, R * 1.17, 0.03, T(x, y, z * (w - 0.005), 0, 0, -0.08), PI + 0.16);
          if (STY == 4) {
            const P = [
                [-R * 1.32, R * 0.1],
                [-R * 1.22, R * 1.14],
                [R * 1.22, R * 1.14],
                [R * 1.32, R * 0.1],
              ],
              Q = P.map(([a, b]) => [a * 0.88, b > R * 0.5 ? b * 0.91 : b]);
            for (let i = 0; i < 3; i++) pan(U, 'rubber', [P[i], P[i + 1], Q[i + 1], Q[i]], 0.1, M(0.03));
            for (const a of [-1, -0.5, 0, 0.5, 1]) cyl(U, 'steel', 0.016, 0.014, M(0.082).multiply(T(a * R, R * 1.065, 0, H)), 0.016, 6);
          }
        }
      }
      if (ty == 'bus') {
        const x0 = g.len[0],
          x1 = g.len[1],
          t = 2.42 * (1 + (1 + (HA9(ty, s) - 5) * 0.045 - 1) * 0.5);
        if (STY == 1) {
          coque(
            U,
            C,
            [
              [x1 - 0.1, 0.44, 1.34, 1.0, 0.06, 0.04],
              [x1 + 0.16, 0.44, 1.22, 0.99, 0.06, 0.04],
              [x1 + 0.42, 0.5, 0.86, 0.92, 0.05, 0.04],
            ],
            1,
          );
          cal(U, C, x1 + 0.43, 0.68, 0.26, 1.0);
          for (const z of Z) {
            phare(U, s, x1 + 0.36, 0.72, z * 0.7, 0.1);
            pan(
              U,
              'dark',
              [
                [x0 + 0.5, 1.42],
                [x1 - 0.85, 1.42],
                [x1 - 0.95, 1.36],
                [x0 + 0.5, 1.36],
              ],
              0.02,
              T(0, 0, z * (w + 0.006)),
            );
          }
          g.nz = [x1 + 0.42, 0.8];
          g.len = [x0, x1 + 0.46];
        }
        if (STY == 2) {
          coque(
            U,
            C,
            [
              [x1 - 0.12, 0.5, 1.36, 0.66, 0.2, 0.08],
              [x1 + 0.26, 0.52, 1.32, 0.6, 0.24, 0.08],
              [x1 + 0.62, 0.55, 1.22, 0.48, 0.22, 0.1],
              [x1 + 0.8, 0.62, 1.06, 0.36, 0.16, 0.1],
            ],
            7,
          );
          cal(U, C, x1 + 0.8, 0.86, 0.46, 0.62);
          for (const z of Z) {
            put(U, C, new THREE.SphereGeometry(1, 24, 16), TS(x1 + 0.16, 0.74, z * 0.82, 0.52, 0.3, 0.2));
            phare(U, s, x1 + 0.56, 0.98, z * 0.72, 0.1);
            bar(U, 'chrome', V(x1 + 0.5, 0.98, z * 0.72), V(x1 + 0.44, 0.9, z * 0.5), 0.02);
          }
          pipe(
            U,
            'chrome',
            [V(x1 + 0.5, 0.5, -1.0), V(x1 + 0.84, 0.48, -0.6), V(x1 + 0.92, 0.48, 0), V(x1 + 0.84, 0.48, 0.6), V(x1 + 0.5, 0.5, 1.0)],
            0.04,
          );
          bar(U, 'dark', V(x1 + 0.9, 0.48, 0), V(x1 + 0.2, 0.54, 0), 0.035);
          g.nz = [x1 + 0.8, 0.95];
          g.len = [x0, x1 + 0.92];
        }
        if (STY == 3) {
          coque(
            U,
            C,
            [
              [x0 - 1.05, 0.82, 1.3, 0.07, 0.1, 0.1],
              [x0 - 0.72, 0.6, 1.86, 0.5, 0.26, 0.2],
              [x0 - 0.3, 0.5, t - 0.14, 0.84, 0.3, 0.14],
              [x0 + 0.16, 0.44, t + 0.01, w - 0.01, 0.3, 0.08],
            ],
            8,
          );
          pipe(U, 'lampr', [V(x0 - 0.7, 1.0, -0.47), V(x0 - 1.0, 1.0, -0.14), V(x0 - 1.0, 1.0, 0.14), V(x0 - 0.7, 1.0, 0.47)], 0.022);
          coque(
            U,
            C,
            [
              [x1 - 0.12, 0.46, 1.36, 0.96, 0.1, 0.08],
              [x1 + 0.12, 0.48, 1.24, 0.86, 0.3, 0.1],
              [x1 + 0.3, 0.56, 1.0, 0.6, 0.2, 0.12],
            ],
            7,
          );
          cal(U, C, x1 + 0.3, 0.8, 0.3, 0.8);
          for (const z of Z) phare(U, s, x1 + 0.16, 0.94, z * 0.62, 0.1);
          g.nz = [x1 + 0.3, 0.9];
          g.len = [x0 - 1.05, x1 + 0.32];
        }
        if (STY == 4)
          for (const z of Z) {
            for (const y of [1.52, 1.66, 1.8, 1.94])
              bar(U, 'steel', V(x0 + 0.55, y, z * (w + 0.025)), V(x1 - (z > 0 ? 1.5 : 0.62), y, z * (w + 0.025)), 0.013);
            for (let i = 0; i < 6; i++) {
              const x = x0 + 0.6 + (i * (x1 - x0 - 2.2)) / 5;
              bar(U, 'steel', V(x, 1.4, z * (w + 0.02)), V(x, 2.06, z * (w + 0.02)), 0.016);
            }
          }
      }
      if (STY == 1) {
        pan(
          U,
          C,
          [
            [0, -0.02],
            [-0.5, -0.02],
            [-0.62, 0.16],
            [-0.52, 0.18],
          ],
          1.5,
          T(ty == 'semi' ? 3.2 : vis[0] - 0.15, toit, 0),
        );
      }
      if (STY == 2 && !(ty == 'camp' && s.eq != 1)) {
        box(U, C, 0.3, 0.03, vis[2] * 2, T(vis[0] + 0.08, vis[1], 0, 0, 0, -0.24), 0.012);
        bar(U, 'chrome', V(vis[0] + 0.22, vis[1] - 0.035, -vis[2]), V(vis[0] + 0.22, vis[1] - 0.035, vis[2]), 0.014);
        for (const z of [-0.6, -0.2, 0.2, 0.6]) {
          ball(U, 'chrome', vis[0] - 0.24, vis[1] + 0.1, z * vis[2], 0.08, 0.045, 0.045);
          ball(U, 'lamp', vis[0] - 0.18, vis[1] + 0.1, z * vis[2], 0.035, 0.034, 0.034);
          bar(U, 'dark', V(vis[0] - 0.25, vis[1] + 0.08, z * vis[2]), V(vis[0] - 0.27, vis[1] - 0.08, z * vis[2]), 0.014);
        }
      }
      if (STY == 3) {
        const y9 = ty == 'camp' ? g.top - 0.2 : ty == 'bus' ? g.top - 0.04 : 0;
        if (ty == 'bus' || ty == 'camp') {
          const xb = g.len[0];
          for (const z of ty == 'bus' ? [0] : [-0.7, 0.7])
            pan(
              U,
              C,
              [
                [xb + 1.5, y9 - 0.02],
                [xb + 0.5, y9 - 0.02],
                [xb + 0.12, y9 + 0.34],
                [xb + 0.42, y9 + 0.36],
              ],
              0.05,
              T(ty == 'bus' ? 0.95 : 0, 0, z),
              0.02,
            );
        } else {
          const x0 = ty == 'cam' ? 0.56 : 2.12,
            x1 = ty == 'cam' ? 1.16 : 3.2,
            t = ty == 'cam' ? 2.12 : 2.6;
          coque(
            U,
            C,
            [
              [x0, t, t + (ty == 'cam' ? 0.5 : 0.56), 0.82, 0.2, 0.02],
              [x0 + (x1 - x0) * 0.45, t, t + (ty == 'cam' ? 0.4 : 0.46), 0.8, 0.2, 0.02],
              [x1, t - 0.02, t + 0.12, 0.66, 0.1, 0.02],
            ],
            7,
          );
        }
        if (art)
          for (const z of Z)
            coque(
              U,
              C,
              [
                [-0.16, 0.5, 0.88, 0.02, 0.05, 0.05],
                [0.08, 0.32, 0.99, 0.07, 0.12, 0.06],
                [1.5, 0.32, 0.99, 0.08, 0.1, 0.06],
                [2.06, 0.4, 0.97, 0.03, 0.06, 0.06],
              ],
              6,
              T(0, 0, z * 0.985),
            );
        if (art && B.art) {
          const L = 5.0 * (1 + ((s.ln ?? 5) - 5) * 0.045);
          for (const z of Z) {
            box(B.art, C, L * 0.52, 0.5, 0.03, T(0.82 - L * 0.36, 0.74, z * 0.965), 0.012);
            for (const x of [-0.12, 0.12])
              bar(B.art, 'dark', V(0.82 - L * 0.36 + x * L, 0.92, z * 0.4), V(0.82 - L * 0.36 + x * L, 0.8, z * 0.955), 0.016);
          }
        }
      }
      if (STY == 4) {
        const x0 = Math.max(g.len[0] + 0.3, ty == 'cam' ? 0.5 : -9),
          x1 = ty == 'camp' ? 0.75 : g.nz[0] - 0.5;
        if (ty != 'cam' && ty != 'semi')
          for (const y of [0.98, 1.3])
            for (const z of Z) for (let x = x0; x < x1; x += 0.2) cyl(U, 'steel', 0.012, 0.014, T(x, y, z * (w + 0.002), H), 0.012, 6);
        const xn = g.nz[0] + (ty == 'semi' ? 0.06 : 0.08),
          yb = ty == 'camp' ? g.y + 0.02 : 0.56;
        box(U, 'steel', 0.14, 0.24, gros * 1.96, T(xn + 0.05, yb, 0), 0.012);
        for (const z of Z) {
          tor(U, 'red', 0.06, 0.018, T(xn + 0.15, yb, z * 0.5, H));
          bar(U, 'dark', V(xn + 0.02, yb, z * 0.4), V(xn - 0.5, yb + 0.04, z * 0.38), 0.04);
          for (const o of [-0.08, 0.08]) cyl(U, 'dark', 0.018, 0.02, T(xn + 0.125, yb + o, z * 0.8, 0, 0, H), 0.018, 6);
        }
        for (const z of [-0.55, 0.55]) box(U, 'steel', 0.3, 0.05, 0.04, T(vis[0] - 0.5, toit + 0.015, z), 0.008);
      }
      return;
    }
    /* engins ouverts : des ailes par-dessus chaque roue, ou des panneaux entre les roues */
    const L = [
        [xf, rf, 1],
        [xr, rr, -1],
      ],
      hw = { tond: [0.35, 0.37], quad: [0.47, 0.47], bug: [0.7, 0.7], trac: [0.54, 0], mono: [0.68, 0.7] }[ty],
      ep = { tond: 0.1, quad: 0.15, bug: 0.15, trac: 0.13, mono: 0.17 }[ty];
    L.forEach(([x, R, d], i) => {
      const zz = hw[i];
      if (!zz) return;
      for (const z of Z) {
        const k = (x9) => V(x9, 0, 0),
          sup = (a, rr9) => {
            const q = V(x + Math.cos(a) * rr9, R + Math.sin(a) * rr9, z * zz);
            bar(U, 'dark', q, V(x - (i ? -1 : 1) * R * 0.2, Math.max(0.3, R * 0.9), z * Math.max(0.1, zz * 0.32)), 0.014);
          };
        if (STY == 2 && ty != 'mono') {
          put(U, C, new THREE.TorusGeometry(R * 1.16, ep * 0.62, 10, 26, PI * 0.86), TS(x, R, z * zz, 1, 1, 1.7, 0, 0, 0.3));
          pipe(
            U,
            'chrome',
            Array.from({ length: 8 }, (_, j) => {
              const a = 0.32 + (j * PI * 0.82) / 7;
              return V(x + Math.cos(a) * (R * 1.16 + ep * 0.6), R + Math.sin(a) * (R * 1.16 + ep * 0.6), z * zz);
            }),
            0.01,
          );
          sup(1.2, R * 1.12);
          sup(2.0, R * 1.12);
        }
        if (STY == 3 && ty != 'mono' && ty != 'trac') {
          put(U, C, new THREE.TorusGeometry(R * 1.14, ep * 0.7, 10, 26, PI * 0.98), TS(x, R, z * zz, 1.06, 1, 1.75, 0, 0, d > 0 ? 0.02 : 0.06));
          if (i) ball(U, C, x - R * 1.15, R * 1.05, z * zz, R * 0.75, R * 0.3, ep * 0.95);
          sup(1.2, R * 1.1);
          sup(2.0, R * 1.1);
        }
        if (STY == 1 && ty != 'mono' && ty != 'trac') {
          const P = [
            [-R * 1.3, R * 0.42],
            [-R * 0.72, R * 1.24],
            [R * 0.72, R * 1.24],
            [R * 1.3, R * 0.5],
          ];
          for (let j = 0; j < 3; j++) {
            const [a, b] = [P[j], P[j + 1]],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]);
            box(
              U,
              j == 1 ? C : 'dark',
              l + 0.02,
              0.022,
              ep * 2.2,
              T(x + (a[0] + b[0]) / 2, R + (a[1] + b[1]) / 2, z * zz, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])),
              0.004,
            );
          }
          sup(1.15, R * 1.3);
          sup(2.0, R * 1.3);
        }
        if (STY == 4 && ty != 'mono') {
          const n = 9,
            A = [];
          for (let j = 0; j <= n; j++) {
            const a = 0.35 + (j * 2.44) / n;
            A.push([Math.cos(a) * R * 1.2, Math.sin(a) * R * 1.2]);
          }
          for (let j = n; j >= 0; j--) A.push([A[j][0] * 0.975, A[j][1] * 0.975]);
          pan(U, C, A, ep * 2.3, T(x, R, z * zz));
          for (const o of Z)
            pipe(
              U,
              'steel',
              A.slice(0, n + 1).map((q) => V(x + q[0], R + q[1], z * zz + o * ep * 1.13)),
              0.011,
            );
          sup(1.1, R * 1.17);
          sup(2.05, R * 1.17);
        }
      }
    });
    const xm = (xf + xr) / 2,
      l9 = xf - xr;
    if (ty == 'mono') {
      if (STY == 1) {
        for (const z of Z)
          pan(
            U,
            C,
            [
              [xr + 0.42, 0.16],
              [xf - 0.5, 0.16],
              [xf - 0.62, 0.34],
              [xm, 0.5],
              [xr + 0.36, 0.46],
            ],
            0.1,
            T(0, 0, z * 0.44),
            0.015,
          );
        pan(
          U,
          C,
          [
            [xf + 0.62, 0.3],
            [xf + 0.3, 0.44],
            [xf + 0.3, 0.2],
          ],
          0.62,
          T(0, 0, 0),
        );
      }
      if (STY == 2) {
        for (const z of Z) {
          pipe(U, 'leather', [V(0.62, 0.57, z * 0.3), V(0.62, 0.5, z * 0.345), V(0.6, 0.3, z * 0.35)], 0.014);
          for (let i = 0; i < 7; i++) box(U, 'dark', 0.012, 0.12, 0.03, T(0.95 - i * 0.06, 0.4, z * 0.315, 0, z * -0.1), 0.003);
        }
        for (const z of [-0.12, 0.12]) pipe(U, 'leather', [V(0.45, 0.635, z), V(0.72, 0.6, z), V(1.0, 0.55, z)], 0.012);
      }
      if (STY == 3) {
        for (const z of Z)
          coque(
            U,
            C,
            [
              [xr + 0.36, 0.18, 0.42, 0.05, 0.05, 0.05],
              [xm - 0.2, 0.16, 0.5, 0.13, 0.08, 0.06],
              [xf - 0.52, 0.2, 0.4, 0.06, 0.05, 0.05],
            ],
            7,
            T(0, 0, z * 0.47),
          );
        pan(
          U,
          C,
          [
            [-0.42, 0.84],
            [xr - 0.3, 0.5],
            [xr - 0.5, 0.98],
            [xr - 0.18, 1.02],
          ],
          0.04,
          T(0, 0, 0),
          0.014,
        );
      }
      if (STY == 4)
        for (const z of Z) {
          box(U, 'steel', l9 * 0.42, 0.24, 0.02, T(xm, 0.36, z * 0.37), 0.004);
          for (let i = 0; i < 6; i++)
            for (const y of [0.27, 0.45]) cyl(U, 'dark', 0.01, 0.012, T(xm - l9 * 0.18 + i * l9 * 0.072, y, z * 0.382, H), 0.01, 6);
        }
      return;
    }
    if (ty == 'bug') {
      if (STY == 1) {
        pan(
          U,
          C,
          [
            [xf - 0.1, 0.66],
            [xf + 0.5, 0.4],
            [xf + 0.52, 0.34],
            [0.55, 0.34],
            [0.55, 0.66],
          ],
          0.62,
          T(0, 0, 0),
        );
        for (const z of Z)
          pan(
            U,
            C,
            [
              [-0.42, 0.3],
              [0.6, 0.3],
              [0.7, 0.62],
              [0.1, 0.86],
              [-0.5, 0.82],
            ],
            0.025,
            T(0, 0, z * 0.615),
            0.006,
          );
      }
      if (STY == 3) {
        coque(
          U,
          C,
          [
            [0.5, 0.3, 0.72, 0.56, 0.1, 0.08],
            [0.95, 0.32, 0.7, 0.44, 0.1, 0.08],
            [xf + 0.55, 0.4, 0.54, 0.14, 0.05, 0.05],
          ],
          7,
        );
        coque(
          U,
          C,
          [
            [xr - 0.62, 0.5, 0.62, 0.1, 0.05, 0.05],
            [xr - 0.2, 0.84, 1.0, 0.3, 0.06, 0.05],
            [-0.42, 1.1, 1.24, 0.38, 0.06, 0.05],
          ],
          6,
        );
      }
      if (STY == 2) {
        coque(
          U,
          C,
          [
            [0.5, 0.3, 0.78, 0.5, 0.16, 0.08],
            [xf, 0.34, 0.74, 0.3, 0.18, 0.1],
            [xf + 0.36, 0.4, 0.6, 0.16, 0.1, 0.08],
          ],
          7,
        );
        box(U, 'chrome', 0.05, 0.24, 0.2, T(xf + 0.39, 0.5, 0), 0.04);
      }
      if (STY == 4)
        for (const z of Z) {
          box(U, 'steel', 1.0, 0.34, 0.02, T(0.04, 0.45, z * 0.612), 0.004);
          for (let i = 0; i < 6; i++) for (const y of [0.31, 0.59]) cyl(U, 'dark', 0.012, 0.012, T(-0.4 + i * 0.176, y, z * 0.624, H), 0.012, 6);
        }
      return;
    }
    if (ty == 'quad') {
      const dy = g.top - 1.05;
      if (STY == 1) {
        for (const z of Z)
          pan(
            U,
            C,
            [
              [0.5, 0.84 + dy],
              [0.62, 0.62 + dy],
              [0.1, 0.46],
              [-0.32, 0.62 + dy],
              [-0.1, 0.88 + dy],
            ],
            0.024,
            T(0, 0, z * 0.19),
            0.006,
          );
        pan(
          U,
          C,
          [
            [xf + 0.3, 0.74 + dy],
            [xf + 0.56, 0.5 + dy],
            [xf + 0.2, 0.46 + dy],
          ],
          0.34,
          T(0, 0, 0),
        );
      }
      if (STY == 3) {
        coque(
          U,
          C,
          [
            [xf - 0.02, 0.52 + dy, 0.84 + dy, 0.24, 0.1, 0.06],
            [xf + 0.3, 0.44 + dy, 0.74 + dy, 0.2, 0.1, 0.06],
            [xf + 0.62, 0.46 + dy, 0.56 + dy, 0.06, 0.04, 0.04],
          ],
          7,
        );
        coque(
          U,
          C,
          [
            [xr - 0.7, 0.62 + dy, 0.74 + dy, 0.05, 0.04, 0.04],
            [xr - 0.3, 0.6 + dy, 0.84 + dy, 0.18, 0.08, 0.05],
            [xr + 0.1, 0.66 + dy, 0.84 + dy, 0.2, 0.06, 0.05],
          ],
          7,
        );
      }
      if (STY == 4) {
        pipe(
          U,
          'steel',
          [
            V(xf + 0.1, 0.36, -0.18),
            V(xf + 0.46, 0.4, -0.2),
            V(xf + 0.5, 0.72 + dy, -0.18),
            V(xf + 0.5, 0.72 + dy, 0.18),
            V(xf + 0.46, 0.4, 0.2),
            V(xf + 0.1, 0.36, 0.18),
          ],
          0.02,
        );
        for (const y of [0.5, 0.62]) bar(U, 'steel', V(xf + 0.485, y, -0.19), V(xf + 0.485, y, 0.19), 0.012);
      }
      return;
    }
    if (ty == 'tond') {
      const h = s.ha ? 1 : 1;
      if (STY == 1)
        for (const z of Z)
          pan(
            U,
            C,
            [
              [xf + 0.3, 0.66],
              [xf + 0.34, 0.5],
              [xf - 0.3, 0.5],
              [xf - 0.4, 0.78],
            ],
            0.02,
            T(0, 0, z * 0.265),
            0.005,
          );
      if (STY == 3)
        coque(
          U,
          C,
          [
            [xf + 0.14, 0.5, 0.76, 0.23, 0.1, 0.06],
            [xf + 0.36, 0.48, 0.66, 0.17, 0.08, 0.06],
            [xf + 0.52, 0.52, 0.58, 0.06, 0.03, 0.03],
          ],
          6,
        );
      if (STY == 4) {
        pipe(
          U,
          'steel',
          [
            V(xf + 0.1, 0.3, -0.18),
            V(xf + 0.38, 0.34, -0.2),
            V(xf + 0.38, 0.62, -0.18),
            V(xf + 0.38, 0.62, 0.18),
            V(xf + 0.38, 0.34, 0.2),
            V(xf + 0.1, 0.3, 0.18),
          ],
          0.018,
        );
        for (const y of [0.42, 0.52]) bar(U, 'steel', V(xf + 0.38, y, -0.19), V(xf + 0.38, y, 0.19), 0.01);
      }
      return;
    }
    if (ty == 'trac') {
      const hy = 1.24 * (1 + (HA9(ty, s) - 5) * 0.045),
        x0 = xr + 0.7,
        x1 = xf + 0.1;
      if (STY == 1)
        for (const z of Z)
          pan(
            U,
            C,
            [
              [x0, 1.0],
              [x1 + 0.1, 0.84],
              [x1 + 0.16, hy - 0.16],
              [x0, hy - 0.02],
            ],
            0.03,
            T(0, 0, z * 0.262),
            0.006,
          );
      if (STY == 2) {
        for (const z of Z)
          for (let i = 0; i < 3; i++)
            pipe(
              U,
              'chrome',
              [V(x0 + 0.05, 1.04 + i * 0.045, z * 0.245), V((x0 + x1) / 2, 1.04 + i * 0.045, z * 0.258), V(x1, 1.03 + i * 0.045, z * 0.25)],
              0.008,
            );
        ball(U, 'chrome', xf + 0.16, hy + 0.02, 0, 0.12, 0.03, 0.02);
      }
      if (STY == 3) {
        for (const z of Z)
          coque(
            U,
            C,
            [
              [x0 - 0.1, 0.7, 1.02, 0.02, 0.02, 0.02],
              [(x0 + x1) / 2, 0.66, 1.08, 0.05, 0.05, 0.05],
              [x1 + 0.16, 0.72, 1.0, 0.02, 0.02, 0.02],
            ],
            6,
            T(0, 0, z * 0.29),
          );
        coque(
          U,
          C,
          [
            [xf + 0.12, 0.68, hy - 0.06, 0.2, 0.12, 0.08],
            [xf + 0.34, 0.72, hy - 0.16, 0.16, 0.12, 0.08],
            [xf + 0.5, 0.84, hy - 0.34, 0.06, 0.05, 0.05],
          ],
          7,
        );
      }
      if (STY == 4) {
        for (const z of Z) {
          box(U, 'steel', x1 - x0, 0.2, 0.016, T((x0 + x1) / 2, 1.1, z * 0.258), 0.004);
          for (let i = 0; i < 6; i++)
            for (const o of [-0.07, 0.07]) cyl(U, 'dark', 0.012, 0.012, T(x0 + 0.08 + (i * (x1 - x0 - 0.16)) / 5, 1.1 + o, z * 0.268, H), 0.012, 6);
        }
        for (const y of [0.8, 0.95, 1.08]) bar(U, 'steel', V(xf + 0.42, y, -0.24), V(xf + 0.42, y, 0.24), 0.016);
        for (const z of [-0.24, 0.24]) pipe(U, 'steel', [V(xf + 0.1, 0.66, z * 0.7), V(xf + 0.4, 0.68, z), V(xf + 0.42, 1.12, z)], 0.02);
      }
    }
  }
  const HCK = { quad: 1, bug: 0.8, mono: 0.5, tond: 0.6, trac: 0.8, cam: 1.2, bus: 1.2, camp: 1.2 },
    HC9 = (ty, s) => {
      const d = (s.hc ?? 5) - 5;
      return d && HCK[ty] ? d * (d < 0 ? 0.0125 : 0.024) * HCK[ty] : 0;
    };
  function engin(B, ty, s, C, o) {
    LR9 = Sim.TYPES[ty].def.p ? 0 : s.of | 0;
    try {
      return engin0(B, ty, s, C, o);
    } finally {
      LR9 = 0;
    }
  }
  /* le réservoir des véhicules à quatre roues : il grossit avec son réglage. [x, y, z, longueur, hauteur, largeur], à sa taille d'origine */
  const CUVE = {
    auto: [-1.42, 0.3, 0, 0.3, 0.15, 0.62],
    tond: [-0.4, 0.42, 0, 0.2, 0.12, 0.3],
    quad: [-0.16, 0.42, 0, 0.26, 0.16, 0.34],
    trac: [-0.42, 0.66, -0.4, 0.42, 0.24, 0.2],
    mono: [-0.3, 0.3, 0.36, 0.5, 0.2, 0.14],
    bus: [0.1, 0.44, -0.78, 0.7, 0.26, 0.34],
    camp: [0.3, 0.42, -0.78, 0.6, 0.24, 0.3],
  };
  const cuveT = (s) => 1 + ((s.rv ?? 5) - 5) * 0.085;
  function cuve9(F, ty, s) {
    const c = CUVE[ty];
    if (!c || s.en || s.ca > 2) return;
    const [x, y, z, l, h, w] = c,
      k = cuveT(s),
      L = l * k,
      H9 = h * (0.5 + k * 0.5);
    for (const o of ty == 'mono' ? [-1, 1] : [1]) {
      box(F, 'alu', L, H9, w, T(x, y, z * o), Math.min(0.03, H9 * 0.2));
      for (const e of [-0.28, 0.28]) box(F, 'dark', 0.03, H9 + 0.012, w + 0.012, T(x + e * L, y, z * o), 0.004);
      cyl(F, 'chrome', Math.min(0.035, w * 0.2), 0.05, T(x + L * 0.36, y + H9 / 2 + 0.01, z * o), 0.03, 14);
    }
  }
  function engin0(B, ty, s, C, o) {
    const U = (B.shell = grp(B)),
      F = (B.frame = grp(B)),
      rh = (s.tw ? 0.04 : 0) + (4 - s.sp) * 0.005 + HC9(ty, s),
      g = {};
    B.front = [];
    U.position.y = rh;
    F.position.y = rh * 0.6;
    ENG[ty](B, U, F, s, C, g, 1 + ((s.ln ?? 5) - 5) * 0.045, 1 + (HA9(ty, s) - 5) * 0.045);
    OWN = 1;
    {
      const K9 = Sim.pieces(ty).filter((k) => !Sim.sansM(k) && k != 'ps');
      if (!K9.some((k) => FR9?.[k])) {
        if (STY) parure(B, U, ty, s, C, g);
      } else {
        const [xf, xr, rf, rr] = g.ax,
          gz = [g.nz, g.len],
          M9 = Object.fromEntries([...K9, ''].map((k) => [k, PS(k)])),
          ouv = ['quad', 'bug', 'tond', 'trac'].includes(ty),
          zo = (x, y, w) =>
            ouv && Math.abs(w) < 0.2
              ? K9.includes('pt') && x > xf - rf
                ? 'pt'
                : ''
              : K9.includes('pa') && Math.abs(x - xf) < rf * 1.75 && y < rf * 2.6
                ? 'pa'
                : K9.includes('pb') && Math.abs(x - xr) < rr * 1.75 && y < rr * 2.6
                  ? 'pb'
                  : K9.includes('pt') && x > xf - rf
                    ? 'pt'
                    : K9.includes('pf')
                      ? 'pf'
                      : '';
        let nz = null;
        for (const v of new Set(Object.values(M9)))
          if (v) {
            [g.nz, g.len] = gz;
            selon(v, () =>
              zone9(
                (x, y, w) => M9[zo(x, y, w)] == v,
                () => parure(B, U, ty, s, C, g),
              ),
            );
            if (v == PS('pt')) nz = [g.nz, g.len];
          }
        [g.nz, g.len] = nz || gz;
      }
    }
    {
      const e = (B.eng = engine(F, T(g.e[0], g.e[1], 0, 0, H, 0), s));
      e.scale.setScalar(0.4 * g.e[2] * (s.cc / Sim.TYPES[ty].def.cc) ** 0.14);
      /* sur une création, le moteur tient dans la boîte annoncée au dessinateur */
      if (ty == 'crea') {
        const b = bloc9(s);
        cale9(e, g.e[0], g.e[1], b.l * 1.15 * Crea.SK, b.h * Crea.SK, b.w * 1.15 * Crea.SK);
      }
      OWN = 1;
    }
    if (ECH(s)) {
      const [xf, xr] = g.ax,
        X = g.e[0],
        hf = 1 + (HA9(ty, s) - 5) * 0.045,
        dy = (hf - 1) * 0.5,
        L9 = (o) => ligne(B, F, B.eng, s, o);
      if (ty == 'tond')
        L9({
          v: [
            [X + 0.06, 0.36, 0.24],
            [X + 0.0, 0.46, 0.295],
          ],
          a: [X - 0.06, 0.505, 0.3],
          u: [-1, -0.03, 0],
          r: 0.032,
          L: 0.3,
          f: [[[X - 0.16, 0.62, 0.2], 0.4]],
          h: {
            v: [
              [X + 0.05, 0.38, 0.25],
              [X + 0.02, 0.5, 0.3],
            ],
            a: [X - 0.02, 0.62, 0.3],
            u: [-0.12, 1, 0],
            L: 0.34,
            f: [[[X - 0.02, 0.7 + 0.06 * hf, 0.22], 0.3]],
          },
        });
      if (ty == 'quad')
        L9({
          v: [
            [-0.1, 0.36, 0.17],
            [-0.32, 0.42, 0.06],
          ],
          a: [-0.52, 0.47, 0],
          u: [-1, 0.1, 0],
          r: 0.046,
          L: 0.5,
          f: [
            [[xr - 0.02, 0.36, 0.12], 0.24],
            [[xr - 0.02, 0.62 + dy, 0.1], 0.3],
          ],
          h: { u: [-1, 0.24, 0], L: 0.52 },
        });
      if (ty == 'bug') {
        const P = [
          [xr - 0.16, 0.42, 0.22],
          [xr - 0.3, 0.55, 0.25],
        ];
        ligne(B, F, B.eng, s, {
          v: P,
          a: [xr - 0.42, 0.74, 0.25],
          u: [-0.62, 1, 0],
          r: 0.044,
          L: 0.34,
          f: [[[xr - 0.5, 0.42, 0.3], 0.05]],
          h: { L: 0.52, u: [-0.3, 1, 0] },
        });
        const er = (0.04 + (s.q || 0) * 0.012) * B.eng.scale.x * 1.1,
          d = s.ke == 4 ? V(-0.3, 1, 0).normalize() : V(-0.62, 1, 0).normalize();
        pipe(F, 'chrome', [V(xr - 0.1, 0.4, 0.21), V(xr - 0.27, 0.38, 0.0), V(xr - 0.3, 0.5, -0.22), V(xr - 0.4, 0.72, -0.25)], er);
        silencieux(F, s, V(xr - 0.42, 0.74, -0.25), d, 0.044, s.ke == 4 ? 0.52 : 0.34, Math.min(0.033, er));
        bar(F, 'dark', V(xr - 0.5, 0.42, -0.3), V(xr - 0.43, 0.76, -0.25), 0.009);
      }
      if (ty == 'trac') {
        const lf = 1 + ((s.ln ?? 5) - 5) * 0.045,
          ex = 0.5 * lf,
          hy = 1.24 * hf;
        L9({
          v: [
            [ex + 0.16, 0.72, 0.31],
            [ex + 0.04, 0.88, 0.29],
            [ex, 1.02, 0.14],
          ],
          a: [ex, hy + 0.1, 0.12],
          u: [0, 1, 0],
          r: 0.056,
          L: 0.56,
          h: { L: 0.8 },
        });
        anneau(F, 'dark', 0.06, 0.014, V(ex, hy + 0.015, 0.12), V(0, 1, 0));
      }
      if (ty == 'cam')
        L9({
          v: [
            [1.3, 0.54, 0.42],
            [0.8, 0.5, 0.52],
            [0.46, 0.62, 0.74],
            [0.45, 0.86, 0.8],
          ],
          a: [0.45, 1.12, 0.8],
          u: [0, 1, 0],
          r: 0.07,
          L: 1.14,
          f: [
            [[0.62, 1.5, 0.78], 0.34],
            [[0.62, 1.95, 0.78], 0.74],
          ],
          h: { L: 1.42 },
        });
    }
    if (s.dv) {
      const [, x, , R0, e] = g.ax,
        q = 0.13 * Math.min(1.7, e / 0.62),
        y = R0 - F.position.y;
      ball(F, s.dv == 2 ? 'bleu' : 'gold', x, y, 0, q, q, q * 1.1);
      for (const o of [-1, 1]) cyl(F, 'dark', q * 0.34, q * 0.8, T(x, y, o * q * 1.3, H), q * 0.5, 14);
      for (let i = 0; i < 8; i++)
        cyl(F, 'dark', q * 0.09, 0.03, T(x - q * 0.72, y + Math.cos(i * 0.785) * q * 0.62, Math.sin(i * 0.785) * q * 0.62, 0, 0, H), q * 0.09, 6);
      if (s.dv == 2) pipe(F, 'cable', [V(x, y + q, 0.03), V(x + q, y + q * 1.5, 0.05), V(x + q * 3, y + q * 1.2, 0.04)], 0.012);
    }
    cuve9(F, ty, s);
    if (s.hy) box(F, 'body2', (0.3 + s.hy * 0.05) * (s.hm == 3 ? 1.4 : 1), 0.16, 0.5, T(g.e[0] > 0 ? -0.3 : 0.4, g.y + 0.1, 0), 0.02);
    if (s.ro) {
      const x = g.e[0] > 0 ? g.nz[0] - 0.14 : g.e[0] + 0.42;
      if (g.ra) radV(B, F, s, ...g.ra, -1);
      else radV(B, F, s, x, g.y + 0.2, 0.3, ty == 'trac' ? 0.34 : 0.46, -1);
    }
    B.rider = grp(U);
    if (o.rd) {
      const q = g.seat;
      let D;
      if (g.stri) {
        D = new THREE.Group();
        U.add(D);
        D.ty = 'mob';
        pilot(D, V(0, 0, 0), V((q[4] - q[0]) / q[3], (q[5] - q[1]) / q[3], 0), V(0.62, -1.18, 0), V(0.62, -0.18, 0), 0.7, o.cloth, {
          on: 1,
          role: C == 'veh' ? 0 : C,
          lo: o.lo,
          scarf: o.scarf,
        });
        D.position.set(q[0], q[1], q[2]);
        D.scale.setScalar(q[3]);
        D.rider.off = 1;
      } else
        D = driver(U, q[0], q[1], q[2], q[3], {
          role: C == 'veh' ? 0 : C,
          cl: o.cloth,
          lo: o.lo,
          scarf: o.scarf,
          ty: ty == 'mono' || ty == 'bug' ? 'moto' : 'mob',
        });
      B.rider = D.rider;
    }
    const [xf, xr, rf, rr, z] = g.ax,
      len = g.len || [Math.min(xr - rr, g.cr[0] - 0.2), g.nz[0]];
    B.R = rf;
    B.L = len[1] - len[0];
    B.hau = g.top;
    B.crx = [g.cr[0], g.cr[1]];
    B.cen = (len[0] + len[1]) / 2;
    B.anc = {
      pneus: [xf + rf * 0.75, 0.08, z],
      jantes: [xf, rf, z + 0.06],
      freins: [xr, rr, z],
      susp: [xr, rr + 0.34, z * 0.75],
      chas: [(xf + xr) / 2, g.y, z * 0.5],
      trans: [(xf + xr) / 2 - 0.3, g.y - 0.06, 0],
      avant: [g.nz[0], g.nz[1], z * 0.4],
      caisse: [(g.cr[0] + B.cen) / 2, g.top * 0.86, z * 0.5],
      peint: [g.nz[0] - 0.3, g.nz[1] + 0.16, 0],
      aero: [xr - 0.1, g.wy || g.top, 0],
    };
  }
  /* fourgon et supercar : la même peau dessinée que la voiture, à une autre échelle */
  function grande(B, ty, s, C, o) {
    const V0 = Sim.TYPES[ty],
      k = V0.vs,
      I = grp(B);
    I.scale.setScalar(k);
    I.wheels = B.wheels;
    car(I, s, C, { ...o, van: ty == 'util', mid: ty == 'sup' });
    const U = I.shell;
    OWN = 1;
    if (I.out) B.out = I.out.clone().multiplyScalar(k);
    const p = s.p,
      Wd = (s.lg / 2) * (STY == 2 ? 0.8 : 1),
      E = s.eq | 0,
      zA = I.zA;
    delete I.zA;
    B.shell = I.shell;
    B.frame = I.frame;
    B.front = I.front;
    B.eng = I.eng;
    B.rider = I.rider;
    B.R = 0.29 * k;
    B.L = 3.6 * k;
    B.cen = 0;
    if (ty == 'util') {
      const y = Math.max(p[1], p[2], p[3]);
      let top = y;
      if (!s.ar)
        for (const z of [-1, 1]) {
          if (!STY) box(U, 'dark', 1.06, 0.014, 0.02, T(-0.9, 0.95, z * (Wd * 0.985)), 0.003);
          for (const x of STY ? [] : [-0.36]) box(U, 'dark', 0.012, y - 0.5, 0.012, T(x, (y + 0.3) / 2, z * Wd * 0.985), 0.002);
          if (E == 1)
            for (const x of [-1.16, -0.66]) {
              const zv = zA ? zA(x, y - 0.36) : Wd * 0.955;
              box(U, 'chrome', 0.46, 0.42, 0.03, T(x, y - 0.36, z * zv, z * 0.1), 0.05);
              box(U, 'glassd', 0.42, 0.38, 0.04, T(x, y - 0.36, z * zv, z * 0.1), 0.05);
            }
        }
      if (E == 2) {
        coque(
          U,
          C,
          [
            [-1.62, y - 0.3, y + 0.16, Wd * 0.76, 0.16, 0.02],
            [-1.2, y - 0.3, y + 0.28, Wd * 0.84, 0.2, 0.02],
            [-0.2, y - 0.3, y + 0.28, Wd * 0.84, 0.2, 0.02],
            [0.16, y - 0.22, y + 0.2, Wd * 0.78, 0.16, 0.02],
            [0.36, y - 0.16, y + 0.02, Wd * 0.66, 0.08, 0.02],
          ],
          5,
        );
        top = y + 0.3;
      }
      if (E == 3) {
        coque(
          U,
          'white',
          [
            [-1.58, y - 0.16, y + 0.1, Wd * 0.68, 0.1, 0.02],
            [-1.36, y - 0.16, y + 0.2, Wd * 0.78, 0.14, 0.02],
            [-0.1, y - 0.14, y + 0.24, Wd * 0.8, 0.14, 0.02],
            [0.26, y - 0.16, y + 0.16, Wd * 0.74, 0.12, 0.02],
            [0.44, y - 0.22, y + 0.0, Wd * 0.64, 0.06, 0.02],
          ],
          5,
        );
        for (const z of [-1, 1]) {
          box(U, 'glassd', 0.62, 0.13, 0.02, T(-0.72, y + 0.08, z * Wd * 0.79, z * 0.06), 0.03);
          const zv = zA ? zA(-1.0, y - 0.37) : Wd * 0.952;
          box(U, 'chrome', 0.56, 0.36, 0.03, T(-1.0, y - 0.37, z * zv, z * 0.1), 0.04);
          box(U, 'glassd', 0.52, 0.32, 0.042, T(-1.0, y - 0.37, z * zv, z * 0.1), 0.04);
        }
        cyl(U, 'body2', 0.05, 1.4, T(-0.62, y - 0.02, Wd * 0.93, 0, 0, H));
        for (const x of [-1.15, -0.62, -0.1]) bar(U, 'dark', V(x, y - 0.02, Wd * 0.93), V(x, y - 0.1, Wd * 0.7), 0.014);
        cyl(U, 'chrome', 0.06, 0.14, T(-0.6, y + 0.27, -0.2));
        top = y + 0.32;
      }
      B.hau = top * k;
      B.crx = [-1.12 * k, s.ar ? 1.18 * k : (top + 0.22) * k];
    } else {
      const y = Math.max(...p);
      if (E & 1)
        for (const z of [-1, 1]) {
          box(U, 'dark', 0.34, 0.17, 0.03, T(-0.62, 0.6, z * (Wd - 0.01), 0, z * 0.12), 0.03);
          box(U, C, 0.4, 0.03, 0.07, T(-0.62, 0.7, z * (Wd + 0.01), 0, z * 0.12), 0.012);
        }
      if (E >= 2) {
        const W9 = Wd - 0.02;
        diffuseur(U, C, { x0: -1.4, x1: -1.9 - (s.nr | 0) * 0.008, y0: 0.165, y1: 0.375, w0: W9 * 0.93, w1: W9 * 0.9, n: 3 });
        /* lame avant, ses dérives et ses deux tirants ; bas de caisse relevés devant la roue */
        const N9 = 10,
          L9 = [[1.44, W9 - 0.04]];
        for (let i = N9; i >= 0; i--) {
          const z = i / N9;
          {
            const nz = !STY ? (s.nz | 0) / 10 : 0;
            L9.push([1.9 + nz * 0.13 - (0.17 + nz * 0.3) * z ** 2.6, z * (W9 - 0.01)]);
          }
        }
        planche9(
          U,
          'carb',
          [...L9, [1.44, 0]]
            .slice(0, -1)
            .concat([[1.89 + (!STY ? (s.nz | 0) / 10 : 0) * 0.13, 0]])
            .filter((q, i, a) => i < a.length - 1),
          0.175,
          0.018,
        );
        for (const z of [-1, 1]) {
          pan(
            U,
            'carb',
            [
              [1.5, 0.168],
              [1.8, 0.168],
              [1.79, 0.25],
              [1.66, 0.29],
              [1.5, 0.27],
            ],
            0.012,
            T(0, 0, z * (W9 - 0.012)),
          );
          bar(U, 'chrome', V(1.84, 0.18, z * 0.3), V(1.7, 0.36, z * 0.24), 0.007);
          if (s.oc != 2)
            pan(
              U,
              'carb',
              [
                [0.82, 0.175],
                [0.8, 0.225],
                [-0.5, 0.225],
                [-0.66, 0.3],
                [-0.75, 0.33],
                [-0.77, 0.175],
              ],
              0.03,
              T(0, 0, z * (Wd + 0.006)),
              0.006,
            );
          if (s.oc != 2) bar(U, C, V(0.78, 0.232, z * (Wd + 0.012)), V(-0.5, 0.232, z * (Wd + 0.012)), 0.006);
          if (E == 3)
            for (const [y, l] of [
              [0.4, 0.2],
              [0.5, 0.15],
            ])
              box(U, 'carb', l, 0.008, 0.1, T(1.5, y, z * ((zA ? zA(1.5, y) : Wd * 0.95) + 0.03), z * 0.12, 0, 0.22), 0.003);
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = -0.98 - i * 0.085;
        const tY = I.toitY || ((x) => profile(p, x));
        box(
          U,
          'dark',
          0.05,
          0.016,
          Wd * (0.95 - Math.max(0, -1.2 - x) * 0.5),
          T(x, tY(x) + (I.toitY && s.nr > 0 ? 0.052 : 0.03), 0, 0, 0, Math.atan2(tY(x + 0.06) - tY(x - 0.06), 0.12)),
          0.004,
        );
      }
      if (ECH(s))
        for (const z of E >= 2 ? [-0.34, 0.34] : [-0.13, 0.13]) {
          const q = s.ke == 4 ? [-1.42, 0.5, z] : [-1.46, E >= 2 ? 0.455 : 0.33, z];
          bar(U, 'steel', V(-1.2, 0.3, z * 0.8), V(...q), 0.03);
          B.out = silencieux(U, s, V(...q), V(-1, 0, 0), 0.044, 0.36, 0.03);
        }
      B.hau = y * k;
      B.crx = [-0.2, (y + 0.2) * k];
    }
    const A = {
      toit: [0.1, 1.32, 0.35],
      aero: [-1.62, 1.0, 0],
      pneus: [1.35, 0.1, 0.75],
      freins: [-1.08, 0.3, 0.75],
      susp: [-1.08, 0.62, 0.6],
      chas: [0, 0.28, 0.6],
      trans: [-0.4, 0.3, 0],
      forme: [-0.2, Math.max(...p) + 0.04, 0],
      ailes: [0.1, 0.75, 0.75],
      tole: [0.2, 0.6, 0.75],
      portes: [-0.2, 0.55, 0.75],
      arr: [-1.5, p[0], 0],
      avant: [1.7, I.nzy || 0.62, 0.5],
      jantes: [1.12, 0.3, 0.8],
      peint: [0.95, 0.9, 0],
      caisse: [-1.0, Math.max(p[1], p[2]) * 0.86, 0.7],
    };
    B.anc = {};
    for (const q in A) B.anc[q] = A[q].map((v) => v * k);
  }
  /* deux-roues et trois-roues à part, en unités de deux-roues */
  function scooter(B, s, C, o, L) {
    const { fx, gx, gy, sy, qx, qu, rv, es } = L,
      a = V(-1.0, 0.43, 0),
      b = V(1.06 + fx, 0.43, 0),
      lw = s?.lw ?? 4,
      hr = 0.07 + lw * 0.0112,
      t3 = tkc(s),
      F = FRA[s?.mf | 0],
      dr = 0.07 + (s?.z ?? 4) * 0.014;
    wheel2(B, a, 0.43, hr, { sp: 6, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: hr + 0.04, rim: 'white' });
    wheel2(B, b, 0.43, hr * 0.92, { sp: 6, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: hr + 0.04, rim: 'white' });
    pipe(B, F, [V(0.745, 1.2, 0), V(0.62, 0.72, 0), V(0.36, 0.44, 0), V(-0.4, 0.44, 0), V(-0.6, 0.8, 0), V(-1.2, 0.95, 0)], 0.045 * t3);
    const w = 1 + rv * 0.12;
    /* tablier, plancher, ailes rebondies */
    coque(
      B,
      C,
      [
        [0.38, 0.42, 0.5, 0.3, 0.04, 0.03],
        [0.5, 0.44, 0.74, 0.32, 0.06, 0.04],
        [0.6, 0.56, 1.16, 0.33, 0.1, 0.06],
        [0.7, 0.78, 1.5, 0.24, 0.12, 0.08],
        [0.8, 1.0, 1.58, 0.12, 0.08, 0.06],
      ],
      6,
    );
    coque(
      B,
      'dark',
      [
        [-0.42, 0.4, 0.47, 0.28, 0.02, 0.02],
        [0, 0.37, 0.44, 0.3, 0.02, 0.02],
        [0.42, 0.4, 0.47, 0.3, 0.02, 0.02],
      ],
      4,
    );
    for (const z of [-0.16, 0, 0.16]) box(B, 'chrome', 0.8, 0.014, 0.02, T(0, 0.45, z), 0.004);
    coque(
      B,
      C,
      [
        [-1.62 + qx, 0.74, 0.98, 0.14, 0.1, 0.08],
        [-1.36 + qx * 0.6, 0.52, 1.16, 0.3 * w, 0.2, 0.14],
        [-0.98, 0.42, 1.24, 0.37 * w, 0.24, 0.18],
        [-0.6, 0.46, 1.22, 0.33 * w, 0.2, 0.16],
        [-0.38, 0.62, 1.1, 0.2, 0.1, 0.1],
      ],
      7,
    );
    for (const z of [-1, 1]) {
      if (EN9 == 1) {
        const Q = [
          [-1.34, 0.305],
          [-1.16, 0.352],
          [-0.98, 0.372],
          [-0.78, 0.358],
          [-0.62, 0.335],
        ];
        for (let i = 0; i < 4; i++) {
          const [x0, z0] = Q[i],
            [x1, z1] = Q[i + 1],
            l = Math.hypot(x1 - x0, z1 - z0) + 0.012,
            ry = -z * Math.atan2((z1 - z0) * w, x1 - x0),
            M = (y) => T((x0 + x1) / 2, y, ((z * (z0 + z1)) / 2) * w, 0, ry, 0);
          box(B, 'glassd', l, 0.09, 0.02, M(0.86), 0.004);
          box(B, 'led', l, 0.014, 0.026, M(0.92), 0.002);
        }
        continue;
      }
      if (STY && STY != 3) continue;
      const z9 = STY == 3 ? 0.405 : 0.375;
      tor(B, EN9 ? 'bleu' : 'chrome', 0.2, 0.012, TS(-0.96, 0.84, z * z9 * w, 1.4, 1, 1));
      for (let i = 0; i < 4; i++)
        box(B, EN9 ? 'bleu' : 'dark', 0.3, EN9 ? 0.028 : 0.02, 0.012, T(-0.96, 0.74 + i * 0.06, z * (z9 - 0.001) * w), 0.004);
    }
    if (EN9 == 1) {
      box(B, 'glassd', 0.03, 0.5, 0.12, T(0.79, 1.28, 0, 0, 0, 0.28), 0.012);
      box(B, 'led', 0.02, 0.42, 0.024, T(0.808, 1.285, 0, 0, 0, 0.28), 0.005);
    }
    if (EN9 == 2) {
      bouteille(B, T(0.36, 0.86, 0, 0, 0, -0.22), 0.13, 0.66);
      for (const o of [-0.16, 0.16]) tor(B, 'steel', 0.137, 0.012, T(0.36, 0.86, 0, 0, 0, -0.22).multiply(T(0, o, 0, H)));
    }
    const zs9 = (x, y) => ((y > 0.92 && x < -0.3) || x < 0.3 ? 'pf' : (x > 1.0 && y < 0.95) || (x > 0.7 && y < 0.8) ? 'pa' : 'pt');
    if (DZ('pt')) tete9(B, C, s, 0.9, 1.82 + gy * 0.5, 0.12, DZ('pt'));
    if (DZ('pf')) flanc9(B, C, -0.98, 0.84, 0.38 * w, 0.6, 0.4, DZ('pf'));
    zones9(['pf', 'pa', 'pt'], zs9, () => {
      if (STY == 1)
        for (const z of [-1, 1]) {
          pan(
            B,
            C,
            [
              [-1.78 + qx, 1.12],
              [-1.36, 0.62],
              [-0.5, 0.56],
              [-0.36, 1.0],
              [-0.7, 1.18],
            ],
            0.05,
            T(0, 0, z * 0.37 * w, 0, 0, 0),
            0.01,
          );
          pan(
            B,
            'dark',
            [
              [-1.24, 0.8],
              [-0.66, 0.76],
              [-0.6, 0.9],
              [-1.34, 0.94],
            ],
            0.058,
            T(0, 0, z * 0.37 * w),
          );
          pan(
            B,
            C,
            [
              [0.9, 1.62],
              [1.0, 1.3],
              [0.86, 0.92],
              [0.66, 0.8],
              [0.62, 1.4],
            ],
            0.03,
            T(0, 0, z * 0.22, 0, z * 0.1, 0),
            0.006,
          );
        }
      if (STY == 2)
        for (const z of [-1, 1]) {
          ball(B, C, -1.0, 0.8, z * 0.31 * w, 0.5, 0.34, 0.16);
          pipe(B, 'chrome', [V(-1.46, 0.84, z * 0.38 * w), V(-1.0, 0.9, z * (0.31 * w + 0.165)), V(-0.54, 0.84, z * 0.37 * w)], 0.012);
          put(B, C, new THREE.TorusGeometry(0.5, 0.085, 10, 30, PI * 0.8), TS(1.06 + fx, 0.43, z * 0.04, 1, 1, 1.7, 0, 0, 0.3));
          pan(
            B,
            C,
            Array.from({ length: 13 }, (_, i) => {
              const a = 0.3 + (i / 12) * PI * 0.8;
              return [Math.cos(a) * 0.55, Math.sin(a) * 0.55];
            }).concat(
              Array.from({ length: 13 }, (_, i) => {
                const u = 1 - i / 12,
                  a = 0.3 + u * PI * 0.8,
                  k9 = 0.5 - 0.24 * Math.sin(u * PI);
                return [Math.cos(a) * k9, Math.sin(a) * k9];
              }),
            ),
            0.02,
            T(1.06 + fx, 0.43, z * (hr + 0.075)),
            0.006,
          );
          pipe(
            B,
            'chrome',
            [V(0.46, 0.5, z * 0.33), V(0.54, 0.8, z * 0.335), V(0.62, 1.14, z * 0.3), V(0.7, 1.42, z * 0.2), V(0.74, 1.5, z * 0.08)],
            0.018,
          );
        }
      if (STY == 3) {
        coque(
          B,
          C,
          [
            [-2.0 + qx, 0.86, 1.0, 0.05, 0.04, 0.04],
            [-1.6 + qx, 0.62, 1.18, 0.24, 0.12, 0.1],
            [-1.15, 0.34, 1.24, 0.4 * w, 0.22, 0.16],
            [-0.7, 0.42, 1.2, 0.36 * w, 0.2, 0.16],
          ],
          7,
        );
        for (const z of [-1, 1])
          coque(
            B,
            C,
            [
              [0.72 + fx, 0.5, 0.8, 0.05, 0.04, 0.04],
              [1.0 + fx, 0.3, 0.94, 0.07, 0.04, 0.04],
              [1.36 + fx, 0.4, 0.84, 0.05, 0.04, 0.04],
            ],
            6,
            T(0, 0, z * (hr + 0.09)),
          );
      }
      if (STY == 4) {
        for (const z of [-1, 1]) {
          box(B, C, 0.82, 0.5, 0.06, T(-0.98, 0.84, z * 0.39 * w), 0.008);
          for (let i = 0; i < 4; i++) box(B, C, 0.03, 0.46, 0.03, T(-1.28 + i * 0.2, 0.84, z * (0.39 * w + 0.035)), 0.004);
          for (const x of [-1.34, -0.62]) for (const y of [0.64, 1.04]) cyl(B, 'steel', 0.016, 0.02, T(x, y, z * (0.39 * w + 0.034), H), 0.016, 6);
        }
        for (const z of [-1, 1]) bar(B, 'steel', V(0.9, 0.9, z * 0.2), V(0.8, 1.52, z * 0.16), 0.016);
        for (const y of [1.0, 1.2, 1.4])
          bar(B, 'steel', V(0.9 - (y - 0.9) * 0.16, y, -0.2 + (y - 0.9) * 0.06), V(0.9 - (y - 0.9) * 0.16, y, 0.2 - (y - 0.9) * 0.06), 0.012);
      }
    });
    if (DZ('ps')) selle9(B, C, -0.9 + qx * 0.3, 1.24 + sy, 0.84, 0.36, DZ('ps'), 1.2 + sy);
    else
      coque(
        B,
        'leather',
        [
          [-1.32 + qx * 0.6, 1.2 + sy, 1.34 + sy, 0.13, 0.07, 0.04],
          [-0.95, 1.2 + sy, 1.38 + sy, 0.2, 0.1, 0.04],
          [-0.5, 1.18 + sy, 1.32 + sy, 0.16, 0.08, 0.04],
        ],
        5,
      );
    if (sy > 0.02) box(B, C, 0.7, sy + 0.04, 0.24, T(-0.9, 1.18 + sy / 2, 0), 0.03);
    if (DZ('pa')) garde(B, C, b, 0.56, 0.05, hr, 0.5, PI * 0.6);
    else
      coque(
        B,
        C,
        [
          [0.62 + fx, 0.7, 0.78, 0.1, 0.04, 0.03],
          [0.86 + fx, 0.84, 0.94, 0.15, 0.06, 0.03],
          [1.14 + fx, 0.86, 0.96, 0.16, 0.07, 0.03],
          [1.42 + fx, 0.68, 0.78, 0.1, 0.05, 0.03],
        ],
        5,
      );
    for (const z of [-1, 1])
      raide(B, V(1.06 + fx, 0.43, z * (hr + 0.05)), V(0.84, 1.14, z * 0.1), () =>
        bar(B, 'chrome', V(0.84, 1.14, z * 0.1), V(1.06 + fx, 0.43, z * (hr + 0.05)), 0.03 + (s?.am ?? 4) * 0.002),
      );
    for (let i = 0; i < 5; i++) tor(B, 'red', 0.05, 0.008 + (s?.sp ?? 4) * 0.0018, T(0.9 + i * 0.03, 0.96 - i * 0.08, hr + 0.04, H));
    bar(B, 'dark', V(0.735, 1.53, 0), V(0.68, 1.78 + gy * 0.5, 0), 0.048);
    tor(B, 'chrome', 0.056, 0.01, new THREE.Matrix4().makeRotationX(H).setPosition(0.73, 1.572, 0));
    box(B, 'alu', 0.1, 0.05, 0.27, T(0.842, 1.14, 0, 0, 0, 0.3), 0.015);
    bar(B, 'dark', V(0.842, 1.14, 0), V(0.775, 1.32, 0), 0.045);
    ball(B, C, 0.76, 1.82 + gy * 0.5, 0, 0.15, 0.12, 0.15);
    if (EN9 == 1) {
      box(B, 'glassd', 0.06, 0.1, 0.2, T(0.885, 1.82 + gy * 0.5, 0), 0.02);
      box(B, 'led', 0.02, 0.025, 0.17, T(0.915, 1.83 + gy * 0.5, 0), 0.005);
    } else {
      if (EN9) tor(B, 'bleu', 0.1, 0.012, T(0.94, 1.82 + gy * 0.5, 0, 0, H));
      ball(B, 'glass', 0.9, 1.82 + gy * 0.5, 0, 0.07, 0.088, 0.088);
    }
    pipe(
      B,
      'chrome',
      [
        V(0.58 + gx, 1.88 + gy, -0.42),
        V(0.66 + gx * 0.6, 1.84 + gy * 0.7, -0.16),
        V(0.66 + gx * 0.6, 1.84 + gy * 0.7, 0.16),
        V(0.58 + gx, 1.88 + gy, 0.42),
      ],
      0.026,
    );
    for (const z of [-0.4, 0.4]) {
      bar(B, 'rubber', V(0.585 + gx, 1.88 + gy, z - 0.08), V(0.575 + gx, 1.88 + gy, z + 0.08), 0.042);
      bar(B, 'chrome', V(0.6 + gx, 1.92 + gy, z * 0.8), V(0.54 + gx, 2.12 + gy, z * 1.02), 0.009);
      ball(B, 'chrome', 0.54 + gx, 2.14 + gy, z * 1.05, 0.022, 0.06, 0.075);
    }
    if (DZ('pq')) queue9b(B, C, s, -1.46 + qx, 1.08, 0.28, -1.12 + qx * 0.5, 1.24, DZ('pq'));
    else {
      box(B, 'lampr', 0.05, 0.1, 0.16, T(-1.62 + qx, 0.92, 0), 0.02);
      box(B, 'white', 0.012, 0.14, 0.2, T(-1.6 + qx, 0.74, 0, 0, 0, 0.15), 0.003);
    }
    const E = s?.eq | 0;
    if (E == 1) {
      coque(
        B,
        C,
        [
          [0.5, 0.46, 0.72, 0.4, 0.06, 0.04],
          [0.6, 0.54, 1.2, 0.44, 0.12, 0.06],
          [0.68, 0.7, 1.5, 0.4, 0.16, 0.1],
          [0.76, 0.9, 1.6, 0.26, 0.14, 0.1],
          [0.82, 1.05, 1.56, 0.12, 0.1, 0.08],
        ],
        7,
      );
      for (const z of [-1, 1]) {
        pipe(B, 'chrome', [V(0.46, 0.5, z * 0.385), V(0.57, 0.84, z * 0.435), V(0.64, 1.2, z * 0.425), V(0.68, 1.44, z * 0.33)], 0.012);
        box(B, 'leather', 0.05, 0.5, 0.2, T(0.545, 0.92, z * 0.24, 0, 0, 0.1), 0.02);
      }
    }
    if (E == 2) {
      const x = -1.5 + qx,
        y = 1.3;
      for (const z of [-0.17, 0.17]) {
        bar(B, 'dark', V(-1.1, y - 0.02, z), V(x - 0.28, y - 0.02, z), 0.016);
        bar(B, 'dark', V(-1.3 + qx * 0.5, 1.02, z), V(x - 0.1, y - 0.02, z), 0.014);
      }
      box(B, 'dark', 0.58, 0.03, 0.54, T(x, y, 0), 0.01);
      box(B, C, 0.56, 0.5, 0.58, T(x, y + 0.265, 0), 0.05);
      box(B, 'dark', 0.575, 0.02, 0.595, T(x, y + 0.42, 0), 0.006);
      box(B, 'white', 0.34, 0.2, 0.6, T(x, y + 0.22, 0), 0.01);
      for (const z of [-0.18, 0.18]) box(B, 'chrome', 0.03, 0.07, 0.05, T(x - 0.285, y + 0.41, z), 0.008);
      box(B, 'lampr', 0.014, 0.05, 0.3, T(x - 0.283, y + 0.12, 0), 0.004);
    }
    if (E == 3) {
      box(B, 'dark', 0.82, 0.025, 0.66, T(-0.02, 0.472, 0), 0.008);
      for (const z of [-1, 1]) {
        bar(B, 'chrome', V(-0.4, 0.5, z * 0.32), V(0.36, 0.5, z * 0.32), 0.013);
      }
      const x = 0.06,
        y = 0.485;
      for (let k = 0; k < 4; k++) {
        for (const z of [-1, 1]) box(B, 'wood', 0.56, 0.075, 0.02, T(x, y + 0.06 + k * 0.1, z * 0.26), 0.005);
        for (const e of [-1, 1]) box(B, 'wood', 0.02, 0.075, 0.52, T(x + e * 0.27, y + 0.06 + k * 0.1, 0), 0.005);
      }
      box(B, 'wood', 0.56, 0.02, 0.52, T(x, y + 0.01, 0), 0.005);
      for (const e of [-1, 1]) for (const z of [-1, 1]) box(B, 'wood', 0.035, 0.4, 0.035, T(x + e * 0.25, y + 0.2, z * 0.24), 0.006);
      for (let i = 0; i < 5; i++)
        box(
          B,
          ['card', 'leather', 'white', 'card', 'body2'][i],
          0.16,
          0.14,
          0.2,
          T(x - 0.16 + (i % 3) * 0.16, y + 0.3 + (i > 2 ? 0.04 : 0), i > 2 ? 0.13 : -0.11),
          0.02,
        );
      const u = -1.5 + qx;
      for (const z of [-0.14, 0, 0.14]) bar(B, 'chrome', V(-1.1, 1.22, z), V(u - 0.2, 1.24, z), 0.013);
      bar(B, 'chrome', V(u - 0.2, 1.24, -0.15), V(u - 0.2, 1.24, 0.15), 0.013);
      for (const z of [-0.14, 0.14]) bar(B, 'chrome', V(-1.4 + qx * 0.6, 1.02, z), V(u - 0.1, 1.24, z), 0.012);
    }
    if (s) {
      const e = (B.eng = engine(B, T(-0.58, 0.3, 0), s));
      OWN = 1;
      e.scale.setScalar(es * 0.8);
      const zp = hr + 0.19,
        zq = 0.37 * w + 0.075;
      ligne(B, B, e, s, {
        v: [[-0.84, 0.3, zp - 0.05]],
        a: [-0.93, 0.3, zp],
        u: [-1, 0.1, 0],
        r: 0.056,
        L: 0.56,
        f: [
          [[-1.0, 0.5, 0.3 * w], 0.2],
          [[-1.0, 0.43, hr + 0.03], 0.45],
        ],
        h: {
          v: [
            [-0.8, 0.32, zp],
            [-0.74, 0.42, zq - 0.02],
          ],
          a: [-0.84, 0.57, zq + 0.01],
          u: [-1, 0.16, 0],
          L: 0.58,
          f: [
            [[-1.0, 0.62, 0.3 * w], 0.3],
            [[-1.25, 0.68, 0.24 * w], 0.72],
          ],
        },
      });
    }
    B.gui = {
      b: [0.9 + gx * 0.3, 1.93 + gy * 0.5, 0],
      f: [0.66 + gx * 0.6, 1.84 + gy * 0.7, 0.16],
      c: [0.8, 1.82 + gy * 0.5, 0.08],
      p: [0.98, 1.46, 0],
      q: [0.72, 1.42, 0.1],
      g: [0.98, 1.58, 0],
      i: [0.6, 1.0, 0.24],
      j: [0.44, 0.5, 0.22],
      e: 0.52,
      d: [0.62, 0.33, 0.035],
    };
    B.dim = [0.66, 0.66, 0.3];
    pilot(B, V(-0.68, 1.52 + sy, 0), V(0.58 + gx, 1.9 + gy, 0), V(0.22, 0.56, 0), V(0.06, 1.26, 0), 0.4, o.cloth, {
      on: o.rd,
      role: o.role,
      lo: o.lo,
      f: o.f,
      skin: o.skin,
      scarf: o.scarf,
    });
  }
  /* triporteur : la caisse devant, entre deux roues */
  function triporteur(B, s, C, o, L) {
    const { fx, gx, gy, sy, qx, qu, rv, es } = L,
      lw = s?.lw ?? 4,
      hr = 0.034 + lw * 0.0112,
      t3 = tkc(s),
      mf = s?.mf | 0,
      F = mf ? FRA[mf] : C,
      a = V(-1.2, 0.53, 0),
      dr = 0.07 + (s?.z ?? 4) * 0.017,
      lf = 1 + ((s?.ln ?? 5) - 5) * 0.045,
      hf = 1 + ((s?.ha ?? 5) - 5) * 0.06,
      xb = 1.0,
      hl = 0.56 * lf;
    wheel2(B, a, 0.53, hr, { sp: 18, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: hr + 0.05 });
    garde(B, C, a, 0.625, 0.06, hr, 0.4, PI * 0.72);
    B.front = [];
    for (const z of [-1, 1]) {
      const g = grp(B, T(xb, 0.5, z * 0.62)),
        n = (g.wheels = []);
      B.front.push(g);
      wheel2(g, V(0, 0, 0), 0.5, hr, { sp: 18, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: hr + 0.04 });
      B.wheels.push(...n);
      delete g.wheels;
      garde(g, C, V(0, 0, 0), 0.6, 0.05, hr, 0.5, PI * 0.55);
      bar(B, 'dark', V(xb, 0.5, z * 0.2), V(xb, 0.5, z * 0.56), 0.035);
      for (let i = 0; i < 4; i++) box(B, 'steel', 0.62 - i * 0.13, 0.018, 0.06, T(xb, 0.56 + i * 0.02, z * 0.34), 0.004);
    }
    pipe(B, F, [V(xb - 0.3, 0.6, 0), V(0.3, 0.58, 0), V(-0.36, 0.72, 0), V(-0.52, 1.3, 0)], 0.05 * t3);
    for (const z of [-1, 1]) {
      bar(B, F, V(-0.36, 0.74, z * 0.1), V(a.x, a.y, z * (hr + 0.05)), 0.028 * t3);
      bar(B, F, V(-0.5, 1.2, z * 0.09), V(a.x, a.y, z * (hr + 0.05)), 0.022 * t3);
      bar(B, 'chrome', V(-0.95, 1.14, z * (hr + 0.08)), V(a.x, a.y, z * (hr + 0.08)), 0.024 + (s?.am ?? 4) * 0.003);
      for (let i = 0; i < 5; i++) tor(B, 'red', 0.05, 0.006 + (s?.sp ?? 4) * 0.0018, T(-0.98 - i * 0.04, 1.02 - i * 0.09, z * (hr + 0.08), H));
    }
    if (EN9 == 2 && !RP9()) {
      bouteille(B, T(-0.16, 1.06, 0, 0, 0, H - 0.3), 0.12, 0.68);
      for (const o of [-0.16, 0.16]) tor(B, 'steel', 0.127, 0.011, T(-0.16, 1.06, 0, 0, 0, -0.3).multiply(T(o, 0, 0, 0, H)));
    } else if (EN9 == 1 && !RP9()) {
      coque(
        B,
        C,
        [
          [-0.5, 1.1, 1.24, 0.1, 0.04, 0.04],
          [-0.2, 1.07, 1.24, 0.15, 0.05, 0.04],
          [0.14, 1.0, 1.1, 0.1, 0.04, 0.04],
        ],
        1,
      );
      for (const z of [-1, 1]) box(B, 'hv', 0.4, 0.016, 0.012, T(-0.2, 1.13, z * 0.145, 0, 0, -0.12), 0.003);
    } else if (DZ('pr')) reserv9(B, C, -0.18, 1.04, 0.2, 0.76, 0.32, 0.15, DZ('pr'));
    else if (PS('pr')) reserv(B, C, -0.18, 1.04, 0.2, 0.76, 0.32, 0.16, 1 + rv * 0.3);
    else ball(B, C, -0.18, 1.05, 0, 0.34, 0.15 * (1 + rv * 0.3), 0.15, 0.2);
    if (DZ('ps')) selle9(B, C, -0.66 + qx * 0.4, 1.43 + sy, 0.58 + qu * 0.1, 0.3, DZ('ps'), 1.42 + sy);
    else box(B, 'leather', 0.56 + qu * 0.1, 0.12, 0.3, T(-0.66 + qx * 0.4, 1.44 + sy, 0, 0, 0, 0.05), 0.055);
    if (DZ('pq')) queue9b(B, C, s, -1.42 + qx * 0.5, 1.2, 0.22, -0.92 + qx * 0.4, 1.4 + sy, DZ('pq'));
    bar(B, 'metal', V(-0.52, 1.2, 0), V(-0.58, 1.42 + sy, 0), 0.035);
    const y0 = 0.72,
      h = 0.56 * hf,
      x0 = xb - hl,
      x1 = xb + hl,
      E = s?.eq | 0,
      W = 0.5;
    let top = y0 + h;
    box(B, 'dark', hl * 2, 0.05, W * 2, T(xb, y0 - 0.03, 0), 0.01);
    if (E == 0) {
      for (const z of [-1, 1]) for (let k = 0; k < 4; k++) box(B, 'wood', hl * 2, h / 4 - 0.015, 0.03, T(xb, y0 + ((k + 0.5) * h) / 4, z * W), 0.006);
      for (const x of [x0, x1]) for (let k = 0; k < 4; k++) box(B, 'wood', 0.03, h / 4 - 0.015, W * 2, T(x, y0 + ((k + 0.5) * h) / 4, 0), 0.006);
      for (const x of [x0, x1]) for (const z of [-1, 1]) box(B, C, 0.06, h + 0.05, 0.06, T(x, y0 + h / 2, z * W), 0.01);
      for (let i = 0; i < 6; i++)
        ball(B, ['red', 'body2', 'red'][i % 3], x0 + 0.16 + (i % 3) * hl * 0.62, y0 + h * 0.8, (i > 2 ? 1 : -1) * 0.2, 0.14, 0.12, 0.14);
    } else if (E == 1) {
      coque(
        B,
        'white',
        [
          [x0, y0, y0 + h, W * 0.94, 0.08, 0.08],
          [x0 + 0.1, y0, y0 + h + 0.04, W, 0.1, 0.08],
          [x1 - 0.1, y0, y0 + h + 0.04, W, 0.1, 0.08],
          [x1, y0, y0 + h, W * 0.94, 0.08, 0.08],
        ],
        4,
      );
      for (const z of [-1, 1]) box(B, C, hl * 1.9, 0.12, 0.012, T(xb, y0 + h * 0.5, z * W * 1.003), 0.003);
      for (const x of [-0.28, 0.28]) {
        cyl(B, 'chrome', 0.15, 0.03, T(xb + x * lf, y0 + h + 0.06, 0), 0.15, 24);
        ball(B, 'dark', xb + x * lf, y0 + h + 0.11, 0, 0.035, 0.035, 0.035);
      }
      bar(B, 'white', V(x1 - 0.12, y0 + h, -0.3), V(x1 - 0.12, y0 + h + 1.34, -0.3), 0.018);
      for (let i = 0; i < 4; i++) {
        const a = i * H + 0.4;
        bar(B, 'dark', V(x1 - 0.12, y0 + h + 0.84, -0.3), V(x1 - 0.12 + Math.cos(a) * 0.42, y0 + h + 1.15, -0.3 + Math.sin(a) * 0.42), 0.007);
      }
      put(B, C, new THREE.ConeGeometry(0.72, 0.26, 12, 1, true), T(x1 - 0.12, y0 + h + 1.2, -0.3));
      top += 1.2;
    } else if (E == 2) {
      for (let i = 0; i < 6; i++) box(B, 'wood', hl * 2, 0.04, (W * 2) / 6 - 0.012, T(xb, y0 + 0.02, -W + ((i + 0.5) * W) / 3), 0.006);
      for (const z of [-1, 1])
        pipe(B, 'chrome', [V(x0, y0, z * W), V(x0, y0 + 0.24 * hf, z * W), V(x1, y0 + 0.24 * hf, z * W), V(x1, y0, z * W)], 0.018);
      top = y0 + 0.06;
    } else {
      box(B, C, hl * 2, h, W * 2, T(xb, y0 + h / 2, 0), 0.04);
      box(B, 'wood', hl * 2.14, 0.05, W * 2.16, T(xb, y0 + h + 0.02, 0), 0.015);
      cyl(B, 'chrome', 0.14, 0.3, T(xb + 0.1, y0 + h + 0.2, 0.1), 0.14, 24);
      ball(B, 'chrome', xb + 0.1, y0 + h + 0.36, 0.1, 0.14, 0.07, 0.14);
      for (let i = 0; i < 3; i++) cyl(B, 'white', 0.045, 0.08, T(xb - 0.28 + i * 0.04, y0 + h + 0.09, -0.3 + i * 0.14), 0.055);
      const t = y0 + h + 1.12 * hf;
      for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [-1, 1]) bar(B, 'chrome', V(x, y0 + h, z * W * 0.92), V(x, t, z * W * 0.92), 0.016);
      for (let i = 0; i < 8; i++)
        box(B, i % 2 ? 'white' : 'red', (hl * 2.3) / 8, 0.035, W * 2.3, T(x0 - 0.08 + ((i + 0.5) * hl * 2.3) / 8, t + 0.02, 0), 0.008);
      for (let i = 0; i < 8; i++)
        for (const z of [-1, 1])
          box(B, i % 2 ? 'white' : 'red', (hl * 2.3) / 8, 0.14, 0.012, T(x0 - 0.08 + ((i + 0.5) * hl * 2.3) / 8, t - 0.06, z * W * 1.15), 0.005);
      top = t;
    }
    pipe(B, 'chrome', [V(0.06 + gx, 1.72 + gy, -0.44), V(0.3 + gx * 0.4, 1.62 + gy * 0.6, -0.36), V(x0 - 0.02, 1.2, -0.3)], 0.024);
    pipe(B, 'chrome', [V(0.06 + gx, 1.72 + gy, 0.44), V(0.3 + gx * 0.4, 1.62 + gy * 0.6, 0.36), V(x0 - 0.02, 1.2, 0.3)], 0.024);
    for (const z of [-0.44, 0.44]) bar(B, 'rubber', V(0.16 + gx, 1.69 + gy, z), V(0.0 + gx, 1.74 + gy, z), 0.042);
    for (const z of [-0.3, 0.3]) bar(B, 'chrome', V(x0 - 0.02, 1.21, z), V(x0 + 0.015, y0 - 0.03, z), 0.024);
    for (const z of [-1, 1]) {
      ball(B, 'chrome', x1 + 0.05, y0 + 0.1, z * 0.34, 0.08, 0.1, 0.1);
      ball(B, 'glass', x1 + 0.09, y0 + 0.1, z * 0.34, 0.06, 0.08, 0.08);
    }
    if (!DZ('pq')) box(B, 'lampr', 0.05, 0.1, 0.12, T(-1.8, 0.92, 0), 0.015);
    if (s) {
      const e = (B.eng = engine(B, T(-0.1, 0.3, 0), s));
      OWN = 1;
      e.scale.setScalar(es * 0.86);
      const zp = hr + 0.2,
        zq = hr + 0.2;
      ligne(B, B, e, s, {
        v: [
          [-0.5, 0.33, zp - 0.07],
          [-0.7, 0.32, zp - 0.01],
        ],
        a: [-0.86, 0.33, zp],
        u: [-1, 0.07, 0],
        r: 0.056,
        L: 0.6,
        f: [
          [[-1.2, 0.53, hr + 0.06], 0.55],
          [[-0.66, 0.64, hr + 0.02], 0.08],
        ],
        h: {
          v: [
            [-0.42, 0.5, zq - 0.06],
            [-0.56, 0.78, zq],
          ],
          a: [-0.7, 0.96, zq + 0.02],
          u: [-1, 0.14, 0],
          L: 0.58,
          f: [
            [[-0.62, 1.1, 0.1], 0.14],
            [[-0.98, 1.02, hr + 0.08], 0.5],
          ],
        },
      });
    }
    B.gui = {
      b: [x0 - 0.02, 1.3, 0],
      f: [0.3 + gx * 0.4, 1.62 + gy * 0.6, 0.36],
      c: [x0 - 0.02, 1.2, 0.3],
      p: [x1 + 0.1, y0 - 0.1, 0],
      q: [x1, y0 - 0.03, 0.1],
      g: [x1 + 0.02, y0 - 0.2, 0],
      i: [0.4, 0.7, 0.3],
      j: [0.2, 0.59, 0],
      e: 0.46,
      d: [0.84, 0.62, 0.02],
    };
    B.dim = [0.84, 0.74, 0.16];
    pilot(B, V(-0.62, 1.64 + sy, 0), V(0.08 + gx, 1.76 + gy, 0), V(-0.02, 0.56, 0), V(0.04, 1.36, 0), 0.44, o.cloth, {
      on: o.rd,
      role: o.role,
      lo: o.lo,
      f: o.f,
      skin: o.skin,
      scarf: o.scarf,
    });
    B.hau = Math.max(1.9, top);
    B.crx = [xb, top + 0.2];
  }
  /* panier de side-car, à droite de la moto */
  function panier(B, s, C) {
    const lf = 1 + ((s.ln ?? 5) - 5) * 0.04,
      hf = 1 + ((s.ha ?? 5) - 5) * 0.05,
      P = grp(B, T(0.02, 0, 0.98)),
      E = s.eq | 0,
      hr = 0.06 + (s.lw ?? 4) * 0.0088,
      F = FRA[s.mf | 0],
      t3 = tkc(s),
      y = 0.46;
    B.front = [];
    {
      const n = grp(B, T(-0.18, 0.52, 1.62));
      n.wheels = [];
      wheel2(n, V(0, 0, 0), 0.52, hr, { rim: 'chrome', sp: 20, drum: 0.16, tr: s.tr, d: s.d, zf: hr + 0.04 });
      B.wheels.push(...n.wheels);
      delete n.wheels;
      garde(n, C, V(0, 0, 0), 0.62, 0.07, hr, 0.5, PI * 0.62);
      (B.fixe ??= []).push(n);
    }
    for (const z of [-0.34, 0.34]) bar(P, F, V(-1.05 * lf, y - 0.04, z), V(0.95 * lf, y - 0.04, z), 0.03 * t3);
    for (const x of [-0.95 * lf, -0.18, 0.8 * lf]) bar(P, F, V(x, y - 0.04, 0.62), V(x, y - 0.04, -0.9), 0.027 * t3);
    bar(B, F, V(0.62, 1.3, 0.08), V(0.7, y, 0.66), 0.024 * t3);
    bar(B, F, V(-0.55, 1.2, 0.12), V(-0.6, y, 0.66), 0.024 * t3);
    for (const [x, z] of [[-0.18, 0.5]]) {
      bar(P, 'chrome', V(x - 0.2, y, z), V(x, 0.54, z + 0.08), 0.028 + (s.am ?? 4) * 0.002);
      for (let i = 0; i < 5; i++)
        tor(P, 'red', 0.052, 0.008 + (s.sp ?? 4) * 0.0018, T(x - 0.296 + i * 0.002, y + 0.12 + i * 0.07, z + 0.025 + i * 0.012, H));
      bar(P, 'chrome', V(x - 0.3, y - 0.06, z), V(x - 0.28, y + 0.56, z + 0.12), 0.024);
    }
    if (E < 2) {
      coque(
        P,
        C,
        [
          [-1.12 * lf, y + 0.1, y + 0.52 * hf, 0.12, 0.1, 0.08],
          [-0.86 * lf, y, y + 0.64 * hf, 0.3, 0.14, 0.12],
          [-0.3, y - 0.04, y + 0.62 * hf, 0.37, 0.08, 0.16],
          [0.3 * lf, y - 0.02, y + 0.58 * hf, 0.34, 0.16, 0.16],
          [0.76 * lf, y + 0.06, y + 0.44 * hf, 0.22, 0.16, 0.14],
          [1.08 * lf, y + 0.16, y + 0.28 * hf, 0.07, 0.05, 0.05],
        ],
        7,
      );
      const t = y + 0.6 * hf;
      coque(
        P,
        'leather',
        [
          [-0.62, t - 0.1, t + 0.05, 0.22, 0.04, 0.04],
          [-0.3, t - 0.1, t + 0.035, 0.29, 0.03, 0.04],
          [0.1, t - 0.1, t + 0.02, 0.24, 0.03, 0.04],
        ],
        4,
      );
      box(P, 'leather', 0.12, 0.44, 0.5, T(-0.6, t + 0.1, 0, 0, 0, 0.2), 0.06);
      for (const z of [-1, 1]) bar(P, 'chrome', V(-0.5, t + 0.06, z * 0.3), V(0.1, t + 0.03, z * 0.27), 0.014);
      ball(P, 'chrome', 0.82 * lf, y + 0.5 * hf, 0, 0.08, 0.09, 0.09);
      ball(P, 'glass', 0.87 * lf, y + 0.5 * hf, 0, 0.06, 0.075, 0.075);
      cyl(P, TYR, 0.3, 0.12, T(-1.12 * lf, y + 0.42 * hf, 0, 0, 0, H - 0.2));
      cyl(P, 'chrome', 0.14, 0.13, T(-1.13 * lf, y + 0.42 * hf, 0, 0, 0, H - 0.2));
      if (E) {
        coque(
          P,
          'glassd',
          [
            [-0.66, t, t + 0.34, 0.2, 0.16, 0.02],
            [-0.3, t, t + 0.52, 0.28, 0.2, 0.02],
            [0.1, t, t + 0.4, 0.25, 0.18, 0.02],
            [0.4, t - 0.06, t + 0.06, 0.17, 0.06, 0.02],
          ],
          6,
        );
        for (const x of [-0.4, 0.08]) tor(P, 'chrome', 0.27, 0.012, TS(x, t, 0, 1, 1.85, 1, 0, H), PI);
      } else {
        const yb = y + 0.58 * hf,
          at = bulle(P, T(0.32 * lf, yb - 0.03, 0, 0, 0, 0.5), 0.54, 0.34, 0.16, 0.7);
        for (const z of [-1, 1]) patte(P, at(z * 0.8, 0.42), V(0.09, t + 0.03, z * 0.272));
        box(P, 'dark', 0.05, 0.02, 0.4, T(0.32 * lf, yb - 0.005, 0), 0.006);
      }
    } else if (E == 2) {
      const h = 0.72 * hf;
      box(P, C, 1.6 * lf, h, 0.82, T(-0.1, y + h / 2, 0), 0.06);
      for (const z of [-1, 1]) box(P, 'white', 1.2 * lf, h * 0.5, 0.02, T(-0.1, y + h * 0.52, z * 0.41), 0.01);
      box(P, 'dark', 1.62 * lf, 0.03, 0.84, T(-0.1, y + h * 0.82, 0), 0.008);
      for (const x of [-0.4, 0.3]) box(P, 'chrome', 0.1, 0.07, 0.03, T(x, y + h * 0.82, 0.42), 0.01);
    } else {
      box(P, 'wood', 1.9 * lf, 0.05, 0.8, T(-0.05, y + 0.02, 0), 0.01);
      coque(
        P,
        C,
        [
          [0.62 * lf, y, y + 0.4 * hf, 0.3, 0.1, 0.05],
          [0.96 * lf, y + 0.06, y + 0.24, 0.16, 0.08, 0.05],
        ],
        4,
      );
      pipe(P, 'chrome', [V(-0.2, y, 0.38), V(-0.2, y + 0.36, 0.42), V(0.4, y + 0.36, 0.42), V(0.4, y, 0.38)], 0.02);
      pipe(P, 'chrome', [V(-0.8, y, 0.3), V(-0.8, y + 0.3, 0.3), V(-0.8, y + 0.3, -0.3), V(-0.8, y, -0.3)], 0.02);
      cyl(P, 'white', 0.2, 0.012, T(0.8 * lf, y + 0.33 * hf, 0, 0, 0, -0.5), 0.2, 28);
    }
    B.hau = 1.95;
    B.crx = [-0.1, y + (E == 2 ? 0.95 * hf : E == 3 ? 0.3 : 0.9)];
    B.crz = 0.98;
  }
  const feu = (B, s, x, y, r) => {
    return;
    if (s.fe == 1) ball(B, 'fphil', x, y, 0, 0.012, r * 0.3, r * 0.3);
    if (s.fe == 2) {
      tor(B, 'chrome', r * 0.5, 0.012, T(x, y, 0, 0, H));
      ball(B, 'fphil', x + 0.008, y, 0, 0.025, r * 0.42, r * 0.42);
    }
    if (s.fe == 3)
      for (let i = 0; i < 12; i++)
        box(B, 'fphil', 0.014, r * 0.26, r * 0.2, T(x, y + Math.cos(i * 0.5236) * r * 0.72, Math.sin(i * 0.5236) * r * 0.72, -i * 0.5236), 0.003);
  };
  /* ---------- look libre : la carrosserie finie se sculpte comme une pâte ----------
   cinq points de l'arrière vers l'avant règlent la hauteur, cinq la largeur, un l'inclinaison.
   Les roues, le moteur et tout ce qui est sous l'axe des roues ne bougent pas. */
  const KH = (v) => (v < 5 ? 1 - (5 - v) * 0.055 : 1 + (v - 5) * 0.08),
    KW = (v) => 1 + (v - 5) * 0.036;
  const HG9 = new Set(['tond', 'bug', 'trac', 'mono', 'cam']),
    HA9 = (ty, s) => (HG9.has(ty) ? 5 : (s.ha ?? 5)),
    HAF = (ty, s) => (HG9.has(ty) ? 1 + ((s.ha ?? 5) - 5) * 0.045 : 1);
  const horsLook = (B) =>
    new Set([...(B.wheels || []), ...(B.front || []), B.eng, B.stand, B.rider, B.acc, B.cache, B.hab9, B.hors, ...(B.fixe || [])].filter(Boolean));
  const cadre = (B, ty) => {
    const b = BXT[ty] || BXT.auto,
      k = Sim.TYPES[ty].vs || 1,
      x0 = b[0] * k,
      x1 = b[1] * k,
      yt = b[3] * k;
    return {
      x0,
      x1,
      yt,
      yb: Math.min(yt - 0.2, Math.max(b[2] * k, B.R * (Sim.car(ty) ? 1.15 : 1.02))),
      hw: b[4] * k,
      lo: b[2] * k,
      xs: [0, 1, 2, 3, 4].map((i) => x0 + (x1 - x0) * (0.06 + i * 0.22)),
    };
  };
  function champ(B, ty, s) {
    const c = cadre(B, ty),
      h = [0, 1, 2, 3, 4].map((i) => KH(s['xh' + i] ?? 5) * HAF(ty, s)),
      w = [0, 1, 2, 3, 4].map((i) => KW(s['xw' + i] ?? 5)),
      inc = ((s.xi ?? 5) - 5) * 0.05,
      d = c.xs[1] - c.xs[0];
    const co = (a, x) => {
      const t = Math.max(0, Math.min(4, (x - c.xs[0]) / d)),
        i = Math.min(3, t | 0),
        u = t - i,
        p = a[Math.max(0, i - 1)],
        q = a[i],
        r = a[i + 1],
        z = a[Math.min(4, i + 2)],
        m0 = (r - q) * (q - p) > 0 ? (r - p) / 2 : 0,
        m1 = (z - r) * (r - q) > 0 ? (z - q) / 2 : 0,
        u2 = u * u,
        u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * q + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * r + (u3 - u2) * m1;
    };
    /* autour de chaque roue, la tôle garde sa forme : l'arche reste ronde et devient une aile quand le capot descend */
    const ro = B.ro9 || [],
      zi = c.hw * 0.5,
      zf = c.hw * 0.24,
      garde = (x, y, z) => {
        const q = (Math.abs(z) - zi) / zf;
        if (q <= 0) return 1;
        for (const [wx, wy, R, S] of ro) {
          const dx = x - wx,
            dy = y - wy;
          if (dx > S || dx < -S) continue;
          const t = (Math.sqrt(dx * dx + dy * dy) - R) / (S - R);
          if (t >= 1) continue;
          const g = t <= 0 ? 0 : t * t * (3 - 2 * t),
            b = q >= 1 ? 1 : q * q * (3 - 2 * q);
          return 1 - (1 - g) * b;
        }
        return 1;
      };
    const W9 = 0.3;
    return {
      ...c,
      h,
      w,
      co,
      inc,
      W9,
      ro,
      zi,
      garde,
      f: (x, y, z, o) => {
        const u = y - c.yb;
        if (u <= 0) {
          o[0] = x;
          o[1] = y;
          o[2] = z;
          return o;
        }
        const H9 = co(h, x),
          b = u >= W9 ? 1 : (((u / W9) * u) / W9) * (3 - (2 * u) / W9);
        o[1] = c.yb + u * H9;
        o[2] = z * (1 + (co(w, x) - 1) * b);
        o[0] = x + inc * u * H9;
        const g = ro.length ? garde(x, y, z) : 1;
        if (g < 1) {
          o[0] = x + (o[0] - x) * g;
          o[1] = y + (o[1] - y) * g;
          o[2] = z + (o[2] - z) * g;
        }
        return o;
      },
      plans: Array.from({ length: 17 }, (_, i) => c.x0 + ((c.x1 - c.x0) * i) / 16),
      py: [c.yb, c.yb + W9 * 0.5, c.yb + W9],
    };
  }
  /* parcourt les maillages de la caisse avec leur place dans le repère du véhicule */
  function tole9(B, f) {
    const no = horsLook(B),
      go = (o, M, t0) => {
        for (const c of [...o.children]) {
          if (no.has(c) || c.fx9) continue;
          c.updateMatrix();
          const m = M.clone().multiply(c.matrix),
            t = c.tg9 ? [V(c.tg9[0], c.tg9[1], c.tg9[2]).applyMatrix4(m), V(c.tg9[3], c.tg9[4], c.tg9[5]).applyMatrix4(m)] : t0;
          if (c.isMesh && c.geometry.attributes.position) f(c, m, t);
          go(c, m, t);
        }
      };
    go(B, new THREE.Matrix4());
  }
  /* coupe les longs triangles, pour que les grands panneaux plats suivent la courbe */
  function tranche(g, M, F) {
    const K = Object.keys(g.attributes),
      A = K.map((k) => g.attributes[k]),
      st = A.reduce((a, q) => a + q.itemSize, 0) + 3,
      n = g.attributes.position.count,
      e = M.elements,
      D = new Float64Array(n * st);
    for (let i = 0; i < n; i++) {
      let o = i * st;
      const P = g.attributes.position.array,
        x = P[i * 3],
        y = P[i * 3 + 1],
        z = P[i * 3 + 2];
      D[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
      D[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      D[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      o += 3;
      for (const a of A) for (let j = 0; j < a.itemSize; j++) D[o++] = a.array[i * a.itemSize + j];
    }
    const out = [];
    let coupe = false;
    const vt = (i) => D.subarray(i * st, i * st + st),
      mil = (a, b, t) => {
        const v = new Float64Array(st);
        for (let i = 0; i < st; i++) v[i] = a[i] + (b[i] - a[i]) * t;
        return v;
      };
    const fend = (P, ax, c) => {
      const L = [],
        R = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          da = a[ax] - c,
          db = b[ax] - c;
        if (da <= 0) L.push(a);
        if (da >= 0) R.push(a);
        if (da * db < 0) {
          const m = mil(a, b, da / (da - db));
          L.push(m);
          R.push(m);
        }
      }
      return [L, R];
    };
    const bornes = (P, ax) => {
        let a = 1e9,
          b = -1e9;
        for (const v of P) {
          if (v[ax] < a) a = v[ax];
          if (v[ax] > b) b = v[ax];
        }
        return [a, b];
      },
      decoupe = (L, ax, C, min) => {
        let Q = L;
        for (const c of C) {
          const N = [];
          for (const P of Q) {
            const [a, b] = bornes(P, ax);
            if (b - a < min || c <= a + 0.004 || c >= b - 0.004) {
              N.push(P);
              continue;
            }
            for (const q of fend(P, ax, c)) if (q.length > 2) N.push(q);
            coupe = true;
          }
          Q = N;
        }
        return Q;
      };
    const coupable = (a, b, C) => {
      for (const c of C) if (c > a + 0.004 && c < b - 0.004) return true;
      return false;
    };
    for (let i = 0; i + 2 < n; i += 3) {
      const p = i * st,
        q = p + st,
        w = q + st,
        y0 = Math.min(D[p + 1], D[q + 1], D[w + 1]),
        y1 = Math.max(D[p + 1], D[q + 1], D[w + 1]);
      if (y1 <= F.yb) {
        out.push(i);
        continue;
      }
      const x0 = Math.min(D[p], D[q], D[w]),
        x1 = Math.max(D[p], D[q], D[w]);
      if (!(x1 - x0 >= 0.2 && coupable(x0, x1, F.plans)) && !(y1 - y0 >= 0.06 && coupable(y0, y1, F.py))) {
        out.push(i);
        continue;
      }
      const P = [vt(i), vt(i + 1), vt(i + 2)];
      for (const q of decoupe(decoupe([P], 0, F.plans, 0.2), 1, F.py, 0.06)) out.push(q);
    }
    let m = 0;
    for (const P of out) m += typeof P == 'number' ? 3 : (P.length - 2) * 3;
    const B9 = new Float32Array(m * 3),
      N9 = A.map((a) => new Float32Array(m * a.itemSize));
    let v = 0;
    const nA = A.length,
      pose = (q, d) => {
        const b = v * 3;
        B9[b] = q[d];
        B9[b + 1] = q[d + 1];
        B9[b + 2] = q[d + 2];
        let o = d + 3;
        for (let i = 0; i < nA; i++) {
          const z = A[i].itemSize,
            T = N9[i],
            b = v * z;
          for (let j = 0; j < z; j++) T[b + j] = q[o++];
        }
        v++;
      };
    for (const P of out)
      if (typeof P == 'number') {
        pose(D, P * st);
        pose(D, P * st + st);
        pose(D, P * st + st * 2);
      } else
        for (let i = 1; i + 1 < P.length; i++) {
          pose(P[0], 0);
          pose(P[i], 0);
          pose(P[i + 1], 0);
        }
    const o = new THREE.BufferGeometry();
    K.forEach((k, i) => o.setAttribute(k, new THREE.BufferAttribute(N9[i], A[i].itemSize)));
    return [o, B9];
  }
  const taille9 = (s, ty) =>
    s &&
    ((HG9.has(ty) && (s.ha ?? 5) != 5) || ['xh0', 'xh1', 'xh2', 'xh3', 'xh4', 'xw0', 'xw1', 'xw2', 'xw3', 'xw4', 'xi'].some((k) => (s[k] ?? 5) != 5));
  /* le moule : la caisse découpée, sans déformation. Il ne dépend pas de la sculpture, on peut donc le garder */
  function moule(B, ty, s) {
    B.ro9 = [];
    if (['auto', 'sup', 'util'].includes(ty) && B.wheels) {
      B.updateMatrixWorld(true);
      const v = V(0, 0, 0),
        vs = Sim.TYPES[ty].vs || 1,
        X = new Set();
      for (const w of B.wheels) {
        B.worldToLocal(w.getWorldPosition(v));
        const k = Math.round(v.x * 50);
        if (X.has(k)) continue;
        X.add(k);
        const R = 0.372 * vs * Sim.roueK(s) * Math.max(Sim.haPass(s), Sim.haLong(s));
        B.ro9.push([v.x, v.y, R, R + 0.33 * vs]);
      }
    }
    const F = champ(B, ty, s),
      L = [],
      ids = new Map();
    if (Sim.car(ty)) {
      delete B.q0x;
      const q = sonde(B, ty);
      B.q0x = q.x0;
    }
    B.traverse((o) => ids.set(o, ids.size));
    tole9(B, (m, M, tg) => {
      const g0 = m.geometry;
      if (g0.index) return;
      if (tg) {
        const p = g0.attributes.position.array,
          P = new Float32Array(p.length),
          e = M.elements;
        for (let i = 0; i < p.length; i += 3)
          for (let j = 0; j < 3; j++) P[i + j] = e[j] * p[i] + e[4 + j] * p[i + 1] + e[8 + j] * p[i + 2] + e[12 + j];
        L.push({ m, i: ids.get(m), P, I: M.clone().invert().elements, e, p, n: g0.attributes.normal.array, tg });
        return;
      }
      const [g, P] = tranche(g0, M, F);
      m.geometry = g;
      g0.dispose();
      let bas = true;
      for (let i = 1; i < P.length; i += 3)
        if (P[i] > F.yb) {
          bas = false;
          break;
        }
      if (!bas)
        L.push({
          m,
          i: ids.get(m),
          P,
          I: M.clone().invert().elements,
          e: M.elements.slice(),
          p: g.attributes.position.array,
          n: g.attributes.normal.array,
        });
    });
    const co = (o) => (o ? JSON.parse(JSON.stringify(o)) : o),
      R = B.rider,
      d = { L, anc: co(B.anc), gui: co(B.gui), crx: co(B.crx), hau: B.hau, R: null };
    if (R && R.children?.length) {
      B.updateMatrixWorld(true);
      const q = new THREE.Box3().setFromObject(R);
      if (!q.isEmpty()) {
        const v = B.worldToLocal(q.getCenter(V(0, 0, 0))),
          y = q.min.y + (q.max.y - q.min.y) * 0.3;
        d.R = [v.x, B.worldToLocal(V(0, y, 0)).y, R.position.x, R.position.y];
      }
    }
    return d;
  }
  function coule(B, ty, s, mo) {
    const F = champ(B, ty, s),
      a = [0, 0, 0],
      { h, w, co, inc, W9, yb, ro, zi, garde } = F,
      E9 = 0.004;
    /* les courbes sont lues dans une table, et une tôle que le réglage ne touche pas n'est ni refaite ni renvoyée */
    const NT = 700,
      xA = F.x0 - 0.7,
      dX = (F.x1 - F.x0 + 1.4) / NT,
      TH = new Float64Array(NT + 2),
      TW = new Float64Array(NT + 2);
    for (let i = 0; i < NT + 2; i++) {
      TH[i] = co(h, xA + i * dX);
      TW[i] = co(w, xA + i * dX);
    }
    const ng = ro.length;
    for (const g9 of mo.L) {
      const { m, P, I, e, p: p0, n: n0, tg } = g9,
        sg9 = tg ? '' : sig9(F, g9);
      if (g9.sg === sg9 && !tg) {
        g9.ch = 0;
        continue;
      }
      g9.sg = sg9;
      g9.ch = 1;
      if (ng && g9.ga === undefined) {
        /* la retenue ne dépend que des roues : calculée une fois par caisse */ let A = null;
        const q = 0.004;
        for (let i = 0; i < P.length; i += 3) {
          const x = P[i],
            y = P[i + 1],
            z = P[i + 2];
          if (y <= yb || (z < zi && z > -zi)) continue;
          const g = garde(x, y, z);
          if (g >= 1) continue;
          A ??= new Float32Array((P.length / 3) * 4).fill(1);
          const j = (i / 3) * 4;
          A[j] = g;
          A[j + 1] = (garde(x + q, y, z) - g) / q;
          A[j + 2] = (garde(x, y + q, z) - g) / q;
          A[j + 3] = (garde(x, y, z + q) - g) / q;
        }
        g9.ga = A;
      }
      const ga = ng ? g9.ga : null;
      const p = p0.slice(),
        n = n0.slice();
      if (tg) {
        const [A, Q] = tg,
          dx = Q.x - A.x,
          dy = Q.y - A.y,
          dz = Q.z - A.z,
          l2 = dx * dx + dy * dy + dz * dz || 1;
        F.f(Q.x, Q.y, Q.z, a);
        const mx = a[0] - Q.x,
          my = a[1] - Q.y,
          mz = a[2] - Q.z;
        for (let i = 0; i < p.length; i += 3) {
          const x = P[i],
            y = P[i + 1],
            z = P[i + 2],
            sg = z < 0 ? -1 : 1,
            t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy + (z * sg - A.z) * dz) / l2)),
            X0 = x + mx * t,
            Y0 = y + my * t,
            Z0 = z + mz * t * sg;
          p[i] = I[0] * X0 + I[4] * Y0 + I[8] * Z0 + I[12];
          p[i + 1] = I[1] * X0 + I[5] * Y0 + I[9] * Z0 + I[13];
          p[i + 2] = I[2] * X0 + I[6] * Y0 + I[10] * Z0 + I[14];
        }
        m.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3));
        m.geometry.setAttribute('normal', new THREE.BufferAttribute(n, 3));
        m.geometry.boundingSphere = null;
        continue;
      }
      let xa = NaN,
        H = 1,
        W = 1,
        Hx = 0,
        Wx = 0;
      for (let i = 0; i < p.length; i += 3) {
        const x = P[i],
          u = P[i + 1] - yb,
          z = P[i + 2];
        if (u <= 0) continue;
        if (x !== xa) {
          xa = x;
          const t = Math.max(0, Math.min(NT, (x - xA) / dX)),
            j = t | 0,
            v = t - j;
          Hx = (TH[j + 1] - TH[j]) / dX;
          Wx = (TW[j + 1] - TW[j]) / dX;
          H = TH[j] + (TH[j + 1] - TH[j]) * v;
          W = TW[j] + (TW[j + 1] - TW[j]) * v;
        }

        const t = u / W9,
          b = u >= W9 ? 1 : t * t * (3 - 2 * t),
          bu = u >= W9 ? 0 : (6 * t * (1 - t)) / W9,
          k = 1 + (W - 1) * b,
          X0 = x + inc * u * H,
          Y0 = yb + u * H,
          Z0 = z * k;
        p[i] = I[0] * X0 + I[4] * Y0 + I[8] * Z0 + I[12];
        p[i + 1] = I[1] * X0 + I[5] * Y0 + I[9] * Z0 + I[13];
        p[i + 2] = I[2] * X0 + I[6] * Y0 + I[10] * Z0 + I[14];
        if (ga && ga[(i / 3) * 4] < 1) {
          /* près d'une roue : le déplacement est retenu, et la pente de cette retenue entre dans la normale */ const q = (i / 3) * 4,
            g = ga[q],
            Dx = X0 - x,
            Dy = Y0 - yb - u,
            Dz = Z0 - z,
            X1 = x + Dx * g,
            Y1 = yb + u + Dy * g,
            Z1 = z + Dz * g,
            gx = ga[q + 1],
            gy = ga[q + 2],
            gz = ga[q + 3],
            f = 1 - g;
          p[i] = I[0] * X1 + I[4] * Y1 + I[8] * Z1 + I[12];
          p[i + 1] = I[1] * X1 + I[5] * Y1 + I[9] * Z1 + I[13];
          p[i + 2] = I[2] * X1 + I[6] * Y1 + I[10] * Z1 + I[14];
          const ax = f + g * (1 + inc * u * Hx) + gx * Dx,
            ay = g * u * Hx + gx * Dy,
            az = g * z * Wx * b + gx * Dz,
            cx = g * inc * H + gy * Dx,
            cy = f + g * H + gy * Dy,
            cz = g * z * (W - 1) * bu + gy * Dz,
            dx = gz * Dx,
            dy = gz * Dy,
            dz = f + g * k + gz * Dz,
            nx = e[0] * n0[i] + e[4] * n0[i + 1] + e[8] * n0[i + 2],
            ny = e[1] * n0[i] + e[5] * n0[i + 1] + e[9] * n0[i + 2],
            nz = e[2] * n0[i] + e[6] * n0[i + 1] + e[10] * n0[i + 2],
            X = nx * (cy * dz - cz * dy) + ny * (dy * az - dz * ay) + nz * (ay * cz - az * cy),
            Y = nx * (cz * dx - cx * dz) + ny * (dz * ax - dx * az) + nz * (az * cx - ax * cz),
            Z = nx * (cx * dy - cy * dx) + ny * (dx * ay - dy * ax) + nz * (ax * cy - ay * cx),
            a1 = e[0] * X + e[1] * Y + e[2] * Z,
            a2 = e[4] * X + e[5] * Y + e[6] * Z,
            a3 = e[8] * X + e[9] * Y + e[10] * Z,
            l = Math.hypot(a1, a2, a3) || 1;
          n[i] = a1 / l;
          n[i + 1] = a2 / l;
          n[i + 2] = a3 / l;
          continue;
        }
        /* la normale suit la déformation : les pentes viennent de la formule, sans déplacer trois points de plus */
        const j0 = 1 + inc * u * Hx,
          j1 = u * Hx,
          j2 = z * Wx * b,
          j3 = inc * H,
          j5 = z * (W - 1) * bu,
          nx = e[0] * n0[i] + e[4] * n0[i + 1] + e[8] * n0[i + 2],
          ny = e[1] * n0[i] + e[5] * n0[i + 1] + e[9] * n0[i + 2],
          nz = e[2] * n0[i] + e[6] * n0[i + 1] + e[10] * n0[i + 2];
        const X = nx * H * k - ny * k * j1 + nz * (j1 * j5 - j2 * H),
          Y = -nx * j3 * k + ny * k * j0 + nz * (j2 * j3 - j0 * j5),
          Z = nz * (j0 * H - j1 * j3),
          q = e[0] * X + e[1] * Y + e[2] * Z,
          v = e[4] * X + e[5] * Y + e[6] * Z,
          o = e[8] * X + e[9] * Y + e[10] * Z,
          l = Math.hypot(q, v, o) || 1;
        n[i] = q / l;
        n[i + 1] = v / l;
        n[i + 2] = o / l;
      }
      m.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3));
      m.geometry.setAttribute('normal', new THREE.BufferAttribute(n, 3));
      m.geometry.boundingSphere = null;
    }
    const P = (v) => {
      F.f(v[0], v[1], v[2] ?? 0, a);
      return v.length > 2 ? [...a] : [a[0], a[1]];
    };
    if (mo.anc) {
      B.anc = {};
      for (const k in mo.anc) B.anc[k] = P(mo.anc[k]);
    }
    if (mo.gui) {
      B.gui = { ...mo.gui };
      for (const k of ['b', 'f', 'c', 'p', 'q', 'g', 'i', 'j']) if (mo.gui[k]) B.gui[k] = P(mo.gui[k]);
    }
    if (mo.crx) B.crx = P(mo.crx);
    if (mo.hau) B.hau = P([B.cen || 0, mo.hau])[1];
    if (mo.R) {
      const [vx, vy, x, y] = mo.R;
      F.f(vx, vy, 0, a);
      const h = Sim.TYPES[ty].vs || 1;
      B.rider.position.y = y + (a[1] - vy) / h;
      B.rider.position.x = x + (a[0] - vx) / h;
    }
  }
  const sculpte = (B, ty, s) => coule(B, ty, s, moule(B, ty, s));
  /* relève le dessus, les flancs et les bouts de la caisse, pour poser les poignées et les accessoires au bon endroit */
  const leve9 = (B) => (B.shell ? B.shell.position.y * (B.shell.parent && B.shell.parent !== B ? B.shell.parent.scale.y : 1) : 0);
  function sonde(B, ty) {
    const c = cadre(B, ty),
      dy9 = (c.leve = leve9(B));
    c.lo += dy9;
    c.yb += dy9;
    c.yt += dy9;
    const N = 48,
      a0 = c.x0 - 0.5,
      da = (c.x1 - c.x0 + 1) / N,
      top = Array(N).fill(-9),
      cote = Array(N).fill(0),
      av = Array(40).fill(-99),
      ar = Array(40).fill(99),
      Y9 = Math.max(1, c.yt * 1.6),
      dy = Y9 / 40,
      e9 = [0, 0, 0];
    tole9(B, (m, M) => {
      if (['glass', 'floor', 'verre', 'feuv'].includes(m.userData.r)) return;
      const P = m.geometry.attributes.position.array,
        e = M.elements,
        q = [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ];
      for (let i = 0; i + 8 < P.length; i += 9) {
        for (let j = 0; j < 3; j++) {
          const x = P[i + j * 3],
            y = P[i + j * 3 + 1],
            z = P[i + j * 3 + 2];
          q[j][0] = e[0] * x + e[4] * y + e[8] * z + e[12];
          q[j][1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          q[j][2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        for (const ax of [0, 1]) {
          const lo = Math.min(q[0][ax], q[1][ax], q[2][ax]),
            hi = Math.max(q[0][ax], q[1][ax], q[2][ax]),
            o0 = ax ? 0 : a0,
            d = ax ? dy : da,
            n = ax ? 40 : N;
          for (let k = Math.max(0, Math.ceil((lo - o0) / d - 0.5)); k < n && o0 + (k + 0.5) * d <= hi; k++) {
            const v = o0 + (k + 0.5) * d;
            for (let j = 0; j < 3; j++) {
              const a = q[j],
                b = q[(j + 1) % 3],
                u = a[ax] - v,
                w = b[ax] - v;
              if (u * w > 0 || u == w) continue;
              const t = u / (u - w),
                x = a[0] + (b[0] - a[0]) * t,
                y = a[1] + (b[1] - a[1]) * t,
                z = a[2] + (b[2] - a[2]) * t;
              if (ax) {
                if (Math.abs(z) < c.hw * 0.7) {
                  if (x > av[k]) av[k] = x;
                  if (x < ar[k]) ar[k] = x;
                }
              } else {
                if (Math.abs(z) < c.hw * 0.55 && y > top[k]) top[k] = y;
                if (y > c.lo - 0.1 && y < c.yb + 0.32 && Math.abs(z) > cote[k] && Math.abs(z) < c.hw * 1.6) cote[k] = Math.abs(z);
              }
            }
          }
        }
      }
    });
    const I = (x) => Math.max(0, Math.min(N - 1, Math.floor((x - a0) / da))),
      K = (y) => Math.max(0, Math.min(39, Math.floor(y / dy))),
      bon = (T, k, ko) => {
        for (let d = 0; d < T.length; d++)
          for (const s of [1, -1]) {
            const v = T[k + d * s];
            if (v !== undefined && Math.abs(v) != Math.abs(ko) && v) return v;
          }
        return 0;
      };
    const X0 = [];
    for (let i = 0; i < N; i++) if (top[i] > -9) X0.push([a0 + i * da, top[i]]);
    const M8 = Math.max(...X0.map((p) => p[1])),
      x0R = B.q0x ?? (X0.find((p) => p[1] > c.lo + (M8 - c.lo) * 0.4) || [c.x0])[0];
    return {
      ...c,
      x0: Math.abs(x0R - c.x0) < 0.12 ? c.x0 : x0R,
      xm0: c.x0,
      top: (x) => bon(top, I(x), -9),
      cote: (x) => bon(cote, I(x), 0),
      av: (y) => bon(av, K(y), 99),
      ar: (y) => bon(ar, K(y), 99),
      prof: Array.from({ length: N }, (_, i) => [a0 + (i + 0.5) * da, top[i]]).filter((q) => q[1] > -9),
    };
  }
  function rayon(B, sans) {
    const L = [],
      t9 = (m, M) => {
        if (['floor', 'verre', 'feuv'].includes(m.userData.r) || sans?.(m.userData.r)) return;
        const P = m.geometry.attributes.position.array,
          e = M.elements,
          o = new Float32Array(P.length);
        for (let i = 0; i < P.length; i += 3) {
          const x = P[i],
            y = P[i + 1],
            z = P[i + 2];
          o[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
          o[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          o[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        L.push(o);
      };
    tole9(B, t9);
    return (p, d, max = 9) => {
      let best = max;
      const [ox, oy, oz] = [p.x, p.y, p.z],
        [dx, dy, dz] = [d.x, d.y, d.z];
      for (const P of L)
        for (let i = 0; i + 8 < P.length; i += 9) {
          const ax = P[i],
            ay = P[i + 1],
            az = P[i + 2],
            ux = P[i + 3] - ax,
            uy = P[i + 4] - ay,
            uz = P[i + 5] - az,
            vx = P[i + 6] - ax,
            vy = P[i + 7] - ay,
            vz = P[i + 8] - az,
            px = dy * vz - dz * vy,
            py = dz * vx - dx * vz,
            pz = dx * vy - dy * vx,
            D = ux * px + uy * py + uz * pz;
          if (D > -1e-9 && D < 1e-9) continue;
          const tx = ox - ax,
            ty = oy - ay,
            tz = oz - az,
            u = (tx * px + ty * py + tz * pz) / D;
          if (u < 0 || u > 1) continue;
          const qx = ty * uz - tz * uy,
            qy = tz * ux - tx * uz,
            qz = tx * uy - ty * ux,
            v = (dx * qx + dy * qy + dz * qz) / D;
          if (v < 0 || u + v > 1) continue;
          const t = (vx * qx + vy * qy + vz * qz) / D;
          if (t > 1e-4 && t < best) best = t;
        }
      return best < max ? best : null;
    };
  }
  function poignees(B, ty) {
    const q = sonde(B, ty);
    return { yb: q.yb, h: q.xs.map((x) => [x, q.top(x), 0]), w: q.xs.map((x) => [x, q.yb + 0.25, q.cote(x)]) };
  }
  const accs = (s) => s && (s.oa || s.ot || s.oc || s.oq || s.da || s.dc || s.dq);
  function accessoires(B, ty, s, C) {
    s = Sim.sansDouble(ty, s);
    if (!accs(s)) return;
    /* la chaudière n'est pas de la carrosserie : rien ne se pose dessus. Seul l'arrière en tient compte, pour se ranger derrière elle */
    B.hors = s.en == 4 && !['semi', 'trac'].includes(ty) ? B.nrg : null;
    let q = sonde(B, ty),
      RY = rayon(B);
    const vap = B.hors,
      A = grp(B),
      g0 = A,
      auto = Sim.car(ty),
      V0 = Sim.TYPES[ty],
      R = B.R,
      semi = ty == 'semi';
    OWN = 1;
    const at = B.art;
    let G2 = A;
    if (semi && at) {
      G2 = grp(at, T(-at.position.x, 0, 0));
    }
    const M9 = Math.max(...q.prof.map((p) => p[1])),
      Z = [-1, 1];
    /* une tige qui part de p et va chercher la tôle ; si la tôle est trop loin, elle rejoint le châssis */
    const tige = (g, m, p, d, r9, max = 0.9) => {
        const k9 = d.clone().normalize(),
          t = RY(p, k9, max);
        bar(g, m, p, t ? p.clone().addScaledVector(k9, t + 0.035) : p.clone().addScaledVector(k9, Math.min(max, 0.3)), r9);
        return t;
      },
      X1 = V(1, 0, 0),
      X_ = V(-1, 0, 0),
      Y_ = V(0, -1, 0);
    const YT = (x, z, ko) => {
        const t = RY(V(x, M9 + 0.6, z), Y_, M9);
        return t ? M9 + 0.6 - t : ko;
      },
      ZT = (x, y, z, ko) => {
        const t = RY(V(x, y, z * q.hw * 1.9), V(0, 0, -z), q.hw * 1.8);
        return t ? q.hw * 1.9 - t : ko;
      };
    const phareR = (g, x, y, z, r) => {
        cyl(g, 'dark', r, r * 0.9, T(x, y, z, 0, 0, H), r * 0.7, 20);
        cyl(g, 'lamp', r * 0.86, 0.012, T(x + r * 0.46, y, z, 0, 0, H), r * 0.86, 20);
        tor(g, 'chrome', r * 0.95, r * 0.1, T(x + r * 0.45, y, z, 0, H));
      },
      fanion = (g, x, y, z, h, m) => {
        bar(g, 'dark', V(x, y, z), V(x - h * 0.1, y + h, z), 0.007);
        box(g, m, h * 0.34, h * 0.2, 0.008, T(x - h * 0.26, y + h * 0.88, z), 0.002);
      };
    if (auto) {
      const v = B.anc?.avant || [1.7 * (V0.vs || 1), 0.62 * (V0.vs || 1), 0.5],
        ay = v[1],
        xb = q.xs,
        wf = Math.max(0.25, q.cote(q.x1 - 0.3)),
        fx = (y) => q.av(y),
        k = Math.max(0.55, Math.min(1.35, wf / 0.76)),
        en = s.en == 1;
      if (s.oa == 1) {
        /* la bavette suit l'arrondi du nez, à la même distance partout */ const yh = q.lo + 0.13 * k,
          yu = RY(V(fx(yh) - 0.16 * k, -0.3, 0), V(0, 1, 0), 2),
          y = Math.max(0.08, yu ? yu - 0.3 - 0.014 : q.lo - 0.035),
          XA = (z) => {
            const t = RY(V(q.x1 + 1, yh, z), V(-1, 0, 0), 2.6),
              u = RY(V(q.x1 + 1, yh + 0.1 * k, z), V(-1, 0, 0), 2.6),
              w = Math.min(t || 9, u || 9);
            return w < 9 ? q.x1 + 1 - w : null;
          },
          W = wf * 1.0,
          S = [];
        for (let i = 0; i <= 14; i++) {
          const z = -W + (W * 2 * i) / 14,
            x = XA(z) ?? XA(z * 0.86) ?? XA(z * 0.7) ?? fx(yh);
          S.push([x, z]);
        }
        const P = [...S.map(([x, z]) => [x + 0.07 * k, z]), ...[...S].reverse().map(([x, z]) => [x - 0.2 * k, z])];
        pan(A, 'dark', P, 0.022, T(0, y, 0, H, 0, 0), 0.005);
        pipe(
          A,
          C,
          S.map(([x, z]) => V(x + 0.072 * k, y + 0.012, z)),
          0.009 * k,
        );
        for (const z of Z) {
          const x = XA(z * W * 0.97) ?? S[z < 0 ? 0 : 14][0];
          box(A, 'dark', 0.2 * k, 0.075 * k, 0.014, T(x - 0.05 * k, y + 0.035 * k, z * W), 0.004);
          if (!yu || Math.abs(z) > 9) 0;
          const p = V((XA(z * wf * 0.45) ?? fx(yh)) - 0.1 * k, y, z * wf * 0.45);
          tige(A, 'dark', p, V(0, 1, 0), 0.014, 0.6);
          bar(
            A,
            'chrome',
            V((XA(z * wf * 0.4) ?? fx(yh)) + 0.05 * k, y + 0.01, z * wf * 0.4),
            V((XA(z * wf * 0.4) ?? fx(yh)) - 0.02, yh + 0.02, z * wf * 0.4),
            0.0065 * k,
          );
        }
      }
      if (s.oa == 2) {
        const y0 = q.lo + 0.02,
          y1 = ay + 0.2 * k,
          x = Math.max(fx(ay), fx(y0 + 0.1)) + 0.1;
        for (const [w, r] of [[0.7, 0.032]])
          pipe(
            A,
            'chrome',
            [
              V(x - 0.06, y0, -wf * w),
              V(x, y0 + 0.08, -wf * w),
              V(x, y1 - 0.06, -wf * w),
              V(x - 0.01, y1, -wf * (w - 0.1)),
              V(x - 0.01, y1, wf * (w - 0.1)),
              V(x, y1 - 0.06, wf * w),
              V(x, y0 + 0.08, wf * w),
              V(x - 0.06, y0, wf * w),
            ],
            r * k,
          );
        bar(A, 'chrome', V(x, ay - 0.06, -wf * 0.7), V(x, ay - 0.06, wf * 0.7), 0.024 * k);
        for (const z of [-0.25, 0.25]) bar(A, 'chrome', V(x, y0, z * wf), V(x - 0.01, y1, z * wf), 0.02 * k);
        box(A, 'dark', 0.06, 0.07 * k, wf * 1.3, T(x - 0.02, y0 + 0.02, 0), 0.015);
        for (const z of Z) {
          tige(A, 'dark', V(x, y0 + 0.1, z * wf * 0.5), X_, 0.025);
          tige(A, 'dark', V(x, ay - 0.06, z * wf * 0.5), X_, 0.018);
          if (!RY(V(x, y0 + 0.1, z * wf * 0.5), X_, 0.9)) tige(A, 'dark', V(x, y0 + 0.1, z * wf * 0.5), V(-1, 0.1, -z * wf * 0.6), 0.025, 1.4);
        }
      }
      if (s.oa == 3) {
        const r = 0.09 * k,
          y = ay + 0.2 * k,
          x = Math.max(fx(y), fx(ay)) + 0.05 + r * 0.5,
          L = wf > 0.65 ? [-0.62, -0.22, 0.22, 0.62] : [-0.45, 0.45];
        bar(A, 'dark', V(x - 0.03, y - r * 1.05, -wf * 0.8), V(x - 0.03, y - r * 1.05, wf * 0.8), 0.016);
        for (const z of L) {
          phareR(A, x, y, z * wf, r);
          bar(A, 'dark', V(x - 0.03, y - r * 1.05, z * wf), V(x - 0.03, y - r * 0.6, z * wf), 0.014);
        }
        for (const z of Z) {
          const p = V(x - 0.03, y - r * 1.05, z * wf * 0.42);
          if (!tige(A, 'dark', p, X_, 0.016, 0.7)) tige(A, 'dark', p, V(-1, -0.6, 0), 0.016, 1.2);
        }
      }
      if (s.oa == 4) {
        const XA = (y, z) => {
            const t = RY(V(q.x1 + 1, y, z), V(-1, 0, 0), 2.6);
            return t ? q.x1 + 1 - t : fx(y);
          },
          h = Math.min(0.34, (ay - q.lo) * 1.05 + 0.08),
          w = Math.min(wf * 0.52, 0.42 * k),
          y = Math.max(q.lo + h / 2 + 0.02, B.shell && s.nz > 0 && !s.bs ? ay + 0.01 : ay - 0.04),
          xm9 = (z) => Math.max(XA(y, z), XA(y + h * 0.3, z), XA(y - h * 0.3, z)),
          L = (v) => [-1, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 1].map((u) => V(xm9(u * w) + 0.03, y + (v * h) / 2, u * w));
        for (let i = 0; i < 13; i++) {
          const z = ((i - 6) / 6.2) * w;
          box(A, 'dark', 0.03, h * 0.97, (w * 2) / 12, T(xm9(z) + 0.008, y, z), 0.004);
          box(A, 'chrome', 0.035, h * 0.94, 0.012, T(xm9(z) + 0.028, y, z), 0.003);
        }
        for (const v of [-1, 1]) pipe(A, 'chrome', L(v), 0.022 * k);
        for (const z of Z) bar(A, 'chrome', V(xm9(z * w) + 0.03, y - h / 2, z * w), V(xm9(z * w) + 0.03, y + h / 2, z * w), 0.02 * k);
        ball(A, 'chrome', xm9(0) + 0.03, y + h / 2 + 0.04, 0, 0.03, 0.035, 0.03);
      }
      if (s.oa == 5) {
        const P = q.prof.filter((p) => p[0] > (q.x0 + q.x1) / 2 && p[0] < q.x1 - 0.12 && p[1] < M9 * 0.82),
          x = P.length > 2 ? P[P.length >> 1][0] : semi ? 2.9 : q.x1 - 0.75,
          y = q.top(x),
          w = Math.min(0.24, wf * 0.32),
          y1 = q.top(x - 0.2),
          y2 = q.top(x + 0.16);
        coque(
          A,
          C,
          [
            [x - 0.24, y1 - 0.03, y1 + 0.02, w * 0.7, 0.015, 0.01],
            [x - 0.1, q.top(x - 0.1) - 0.03, q.top(x - 0.1) + 0.07 * k, w * 0.92, 0.04, 0.01],
            [x + 0.1, q.top(x + 0.1) - 0.03, q.top(x + 0.1) + 0.13 * k, w, 0.05, 0.01],
            [x + 0.17, y2 - 0.03, y2 + 0.13 * k, w, 0.05, 0.01],
          ],
          5,
        );
        box(A, 'dark', 0.02, 0.085 * k, w * 1.7, T(x + 0.17, y2 + 0.06 * k, 0), 0.02);
      }
      if (s.ot) {
        let P = q.prof.filter((p) => p[1] > M9 - 0.16 && (!semi || (p[0] > 2.1 && p[0] < 3.5)));
        if (semi) P = q.prof.filter((p) => p[0] > 2.2 && p[0] < 3.3);
        const xa = P[0][0],
          xz = P.at(-1)[0],
          L = Math.max(0.3, xz - xa),
          xm = (xa + xz) / 2,
          w = Math.max(0.2, q.cote(xm) * (V0.def.p ? 0.7 : 0.84)),
          y = (x) => q.top(x),
          k2 = Math.min(1.2, Math.max(0.6, w / 0.55));
        if (s.ot == 1) {
          const h = M9 + 0.09,
            L2 = Math.min(L * 0.92, 2.4),
            a = xm - L2 / 2,
            b = xm + L2 / 2;
          for (const z of Z) {
            bar(A, 'dark', V(a, h, z * w), V(b, h, z * w), 0.018);
            bar(A, 'dark', V(a, h + 0.1, z * w), V(b, h + 0.1, z * w), 0.014);
            for (const x of [a, xm, b]) {
              bar(A, 'dark', V(x, h - 0.01, z * w), V(x, h + 0.1, z * w), 0.014);
              const p = V(x, h, z * w);
              if (!tige(A, 'dark', p, Y_, 0.014, 1)) tige(A, 'dark', p, V(0, -1, -z * 0.6), 0.014, 1.4);
            }
          }
          for (const x of [a, b]) bar(A, 'dark', V(x, h + 0.1, -w), V(x, h + 0.1, w), 0.014);
          for (let i = 0; i < 7; i++) box(A, 'wood', 0.035, 0.014, w * 1.96, T(a + ((i + 0.5) * L2) / 7, h, 0), 0.004);
          const M = [
            ['leather', 0.42, 0.2, 0.5, -0.27, -0.3],
            ['wood', 0.34, 0.24, 0.42, 0.16, 0.34],
            ['body2', 0.4, 0.15, 0.36, 0.24, -0.42],
          ];
          for (const [m, l, e, z, px, pz] of M) {
            const f = Math.min(1, L2 / 1.1);
            box(A, m, l * f, e * k2, z * w * 1.5, T(xm + px * L2, h + 0.01 + (e * k2) / 2, pz * w), 0.025);
            for (const d of [-0.25, 0.25])
              box(A, 'dark', 0.025, e * k2 + 0.012, z * w * 1.5 + 0.012, T(xm + px * L2 + d * l * f, h + 0.01 + (e * k2) / 2, pz * w), 0.004);
          }
        }
        if (s.ot == 2) {
          const x = xz - 0.04,
            r = 0.075 * k2;
          bar(A, 'dark', V(x, y(x) + r * 1.1, -w * 0.95), V(x, y(x) + r * 1.1, w * 0.95), 0.018);
          for (const z of Z) tige(A, 'dark', V(x, y(x) + r * 1.1, z * w * 0.8), Y_, 0.014, 1);
          for (let i = -2; i < 3; i++) phareR(A, x + 0.04, y(x) + r * 1.4, i * w * 0.4, r);
        }
        if (s.ot == 3) {
          for (const z of Z) {
            const xf9 = xa + L * 0.12,
              yf9 = y(xf9) + 0.04;
            tige(A, 'dark', V(xf9, yf9, z * w * 0.72), Y_, 0.012, 1);
            fanion(A, xf9, yf9, z * w * 0.72, 0.75 * k2, z > 0 ? 'red' : 'white');
          }
          const y5 = YT(xm, 0, y(xm));
          bar(A, 'dark', V(xm, y5 - 0.02, 0), V(xm - 0.14, y5 + 0.55 * k2, 0), 0.006);
          ball(A, 'red', xm - 0.14, y5 + 0.56 * k2, 0, 0.022, 0.022, 0.022);
        }
        if (s.ot == 4) {
          const x = xa + 0.1,
            h = y(x) + 0.15 * k2;
          profil(A, C, 0.28 * k2, w * 2.05, x, h, 0, 0.12);
          for (const z of Z) {
            const t = tige(A, 'dark', V(x + 0.03, h, z * w * 0.62), Y_, 0.012, 1) || 0.1;
            box(A, 'dark', 0.13 * k2, t + 0.02, 0.018, T(x + 0.02, h - t / 2, z * w * 0.62), 0.005);
            box(A, C, 0.3 * k2, 0.09, 0.018, T(x, h, z * w * 1.03), 0.005);
          }
        }
        if (s.ot == 5)
          for (const z of Z) {
            const x = xz - 0.1,
              y5 = YT(x, z * w * 0.6, y(x));
            cyl(A, 'dark', 0.075 * k2, 0.06, T(x, y5 + 0.005, z * w * 0.6), 0.08 * k2, 20);
            cyl(A, 'hv', 0.055 * k2, 0.1 * k2, T(x, y5 + 0.08 * k2, z * w * 0.6), 0.062 * k2, 20);
            ball(A, 'hv', x, y5 + 0.13 * k2, z * w * 0.6, 0.055 * k2, 0.035 * k2, 0.055 * k2);
          }
      }
      if (s.oc) {
        B.updateMatrixWorld(true);
        const X = [...new Set(B.wheels.map((w) => +B.worldToLocal(w.getWorldPosition(V(0, 0, 0))).x.toFixed(2)))].sort((a, b) => a - b);
        let a = X[0],
          b = X.at(-1);
        for (let i = 0, d = 0; i + 1 < X.length; i++)
          if (X[i + 1] - X[i] > d && (!semi || X[i] > 1)) {
            d = X[i + 1] - X[i];
            a = X[i];
            b = X[i + 1];
          }
        const xa = a + R * 1.32,
          xz = b - R * 1.32,
          L = Math.max(0.2, xz - xa),
          xm = (xa + xz) / 2,
          w = q.cote(xm),
          y = q.lo;
        for (const z of Z) {
          if (s.oc == 1) {
            pipe(
              A,
              'chrome',
              [
                V(xa, y + 0.04, z * (w - 0.12)),
                V(xa + 0.05, y - 0.02, z * (w + 0.03)),
                V(xa + 0.16, y - 0.03, z * (w + 0.06)),
                V(xz - 0.16, y - 0.03, z * (w + 0.06)),
                V(xz - 0.05, y - 0.02, z * (w + 0.03)),
                V(xz, y + 0.04, z * (w - 0.12)),
              ],
              0.028 * k,
            );
            for (const f of [0.3, 0.7]) box(A, 'rubber', L * 0.26, 0.012, 0.06, T(xa + L * f, y, z * (w + 0.06)), 0.004);
            for (const f of [0.22, 0.5, 0.78]) {
              const p = V(xa + L * f, y - 0.02, z * (w + 0.05));
              if (!tige(A, 'dark', p, V(0, 0.35, -z), 0.02 * k, 0.5)) tige(A, 'dark', p, V(0, 0.9, -z), 0.02 * k, 0.8);
            }
          }
          if (s.oc == 2) {
            const n = 16,
              P = [],
              I = [],
              bas = [],
              ss = (t) => t * t * (3 - 2 * t);
            for (let i = 0; i <= n; i++) {
              const t = i / n,
                x = xa - 0.03 * k + (L + 0.06 * k) * t,
                zb = ZT(x, Math.max(y + 0.06 * k, q.yb + 0.02), z, 0) || ZT(x, y + 0.13 * k, z, 0) || w,
                bout = ss(Math.min(1, t / 0.06)) * ss(Math.min(1, (1 - t) / 0.1)),
                rel = ss(Math.max(0, 1 - t / 0.3)),
                h1 = y + (0.075 + 0.085 * rel) * k,
                h0 = y - (0.012 + 0.022 * bout) * k,
                e = (0.012 + 0.03 * bout + 0.02 * rel) * k;
              for (const [hy, d] of [
                [h1, 0.003],
                [h1 - 0.02 * k, e * 0.55],
                [(h0 + h1) / 2, e],
                [h0 + 0.012 * k, e * 1.15],
                [h0, e],
                [h0 + 0.004, -0.1 * k],
              ])
                P.push(x, hy, z * (zb + d));
              bas.push(V(x, h0 - 0.004 * k, z * (zb + e + 0.008 * k)));
              if (i < n)
                for (let j = 0; j < 5; j++) {
                  const a = i * 6 + j;
                  z > 0 ? I.push(a, a + 1, a + 6, a + 1, a + 7, a + 6) : I.push(a, a + 6, a + 1, a + 1, a + 6, a + 7);
                }
            }
            const G9 = new THREE.BufferGeometry();
            G9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
            G9.setIndex(I);
            G9.computeVertexNormals();
            put(A, C, G9.toNonIndexed());
            pipe(A, 'carb', bas, 0.011 * k);
          }
          if (s.oc == 3)
            for (const x of X) {
              const e = Math.max(q.cote(x - R * 0.6), q.cote(x + R * 0.6), w * 0.9);
              if (semi && x < 1) continue;
              put(A, 'dark', new THREE.TorusGeometry(R * 1.2, 0.05 * k, 8, 28, PI), TS(x, R * 1.02, z * (e - 0.01), 1, 1, 1.7));
            }
          if (s.oc == 4)
            for (const [h, m, r9] of [
              [0, 'chrome', 0.017],
              [-0.045, 'dark', 0.007],
            ]) {
              const P = [];
              for (let i = 0; i <= 8; i++) {
                const x = xa + L * (0.01 + i * 0.1225),
                  v = ZT(x, q.yb + h, z, 0);
                if (v) P.push(V(x, q.yb + h, z * (v + 0.002)));
              }
              if (P.length > 2) pipe(A, m, P, r9);
              else
                for (const h9 of [0.25, 0.45]) {
                  const v = ZT(xm, q.yb + h9, z, 0);
                  if (v) {
                    bar(A, m, V(xa, q.yb + h9 + h, z * v), V(xz, q.yb + h9 + h, z * v), r9);
                    break;
                  }
                }
            }
        }
      }
      if (s.oq) {
        if (vap) {
          B.hors = null;
          q = sonde(B, ty);
          RY = rayon(B);
        }
        const y0 = q.lo,
          xt = q.x0 + 0.14,
          yt = q.top(xt),
          w = Math.max(0.25, q.cote(q.x0 + 0.3)),
          ym = Math.min(y0 + (yt - y0) * 0.5, y0 + 0.75),
          g = G2,
          x = (y) => q.ar(y);
        if (s.oq == 1) {
          const xb9 = q.x0 + 0.1;
          profil(g, C, 0.28 * k, w * 1.94, xb9, yt + 0.14 * k, 0, 0.16);
          for (const z of Z) {
            const t = Math.min(0.5, tige(g, 'dark', V(xb9 + 0.05, yt + 0.14 * k, z * w * 0.5), Y_, 0.012, 1.2) || 0.14 * k);
            box(g, 'dark', 0.12, t + 0.02, 0.02, T(xb9 + 0.04, yt + 0.14 * k - t / 2, z * w * 0.5), 0.005);
            box(g, C, 0.28 * k, 0.11 * k, 0.018, T(q.x0 + 0.1, yt + 0.14 * k, z * w * 0.97), 0.005);
          }
        }
        if (s.oq == 2) {
          const r = Math.min(R * 0.92, Math.max(0.2 * k, (yt - y0) * 0.52)),
            X9 = x(ym) - 0.1,
            n9 = (g.list ??= []).length;
          put(g, 'tyre', new THREE.TorusGeometry(r * 0.74, r * 0.26, 12, 32), T(X9, ym, 0, 0, H));
          cyl(g, C, r * 0.52, 0.1, T(X9, ym, 0, 0, 0, H), r * 0.52, 26);
          cyl(g, 'chrome', r * 0.2, 0.15, T(X9 - 0.01, ym, 0, 0, 0, H), r * 0.2, 18);
          {
            let t = RY(V(X9 - 0.2, ym, 0), X1, 1.6),
              dx = 0;
            if (t && t - 0.2 > 0.16) dx = t - 0.36;
            for (const c of g.list.slice(n9)) c.g.translate(dx, 0, 0);
            if (!tige(g, 'dark', V(X9 + dx, ym, 0), X1, 0.045, 1.2)) tige(g, 'dark', V(X9 + dx, ym, 0), V(1, -0.7, 0), 0.045, 1.6);
          }
        }
        if (s.oq == 3) {
          const y = y0 + 0.16,
            X9 = x(y + 0.12) - 0.24;
          for (const z of [-0.5, 0, 0.5]) {
            const p = V(X9 - 0.2, y, z * w);
            let t = tige(g, 'steel', p, X1, 0.016, 1.3);
            if (!t) t = tige(g, 'steel', p, V(1, 0.25, 0), 0.016, 1.6);
            if (!t) bar(g, 'steel', p, V(X9 + 0.34, y, z * w), 0.016);
          }
          bar(g, 'steel', V(X9 - 0.2, y, -w * 0.66), V(X9 - 0.2, y, w * 0.66), 0.014);
          box(g, 'leather', 0.34, 0.3 * k, w * 1.25, T(X9, y + 0.16 * k, 0), 0.035);
          for (const z of [-0.36, 0.36]) {
            box(g, 'wood', 0.35, 0.305 * k, 0.05, T(X9, y + 0.16 * k, z * w), 0.008);
            box(g, 'chrome', 0.014, 0.05, 0.045, T(X9 - 0.177, y + 0.2 * k, z * w), 0.004);
          }
        }
        if (s.oq == 4)
          for (const z of Z) {
            let e9 = w - 0.06;
            for (; e9 > w * 0.45; e9 -= 0.03) {
              const a9 = RY(V(q.x0 + 0.22, q.top(q.x0 + 0.22) + 0.5, z * e9), Y_, 9),
                b9 = RY(V(q.x0 + 0.55, q.top(q.x0 + 0.55) + 0.5, z * e9), Y_, 9);
              if (a9 && b9 && a9 < 0.62 && b9 < 0.62) break;
            }
            const m = T(0, 0, z * e9),
              L = Math.min(1.3, (q.x1 - q.x0) * 0.3),
              h = 0.24 * k,
              t = (d) => q.top(q.x0 + d);
            coque(
              g,
              C,
              [
                [q.x0 - 0.04, t(0.1) - 0.16, t(0.1) + h, 0.035, 0.02, 0.02],
                [q.x0 + L * 0.25, t(L * 0.25) - 0.1, t(L * 0.25) + h * 0.72, 0.032, 0.02, 0.02],
                [q.x0 + L * 0.7, t(L * 0.7) - 0.06, t(L * 0.7) + h * 0.2, 0.026, 0.015, 0.015],
                [q.x0 + L, t(L) - 0.04, t(L) + 0.01, 0.015, 0.006, 0.006],
              ],
              5,
              m,
            );
            ball(g, 'lampr', q.x0 - 0.06, t(0.1) + h * 0.3, z * e9, 0.07 * k, 0.045 * k, 0.045 * k);
            tor(g, 'chrome', 0.046 * k, 0.008, T(q.x0 - 0.03, t(0.1) + h * 0.3, z * e9, 0, H));
          }
      }
    } else {
      const P = q.prof.filter((p) => p[0] > q.x0 + (q.x1 - q.x0) * 0.5),
        hb = P.reduce((a, p) => (p[1] > a[1] ? p : a), [0.6, 0]),
        hx = hb[0],
        hy = hb[1],
        xt = q.x0 + 0.34,
        yt = Math.max(q.top(xt), q.yb + 0.1),
        side = ty == 'side' || ty == 'trip';
      const g9 = B.gui || {
          b: [hx + 0.1, hy, 0],
          f: [hx, hy, 0.2],
          c: [hx, hy - 0.1, 0.1],
          p: [hx + 0.2, hy - 0.3, 0],
          q: [hx, hy - 0.3, 0.06],
          g: [hx + 0.2, hy - 0.2, 0],
          d: [0.5, 0.5, 0.12],
        },
        W = (a) => V(...a),
        sym = (a, z) => V(a[0], a[1], z * a[2]);
      if (s.da == 1) {
        const [w, h] = g9.d,
          trip = ty == 'trip',
          at = bulle(
            A,
            T(g9.b[0], g9.b[1], 0, 0, 0, trip ? 0.2 : 0.36),
            g9.d.length > 2 && B.dim ? B.dim[0] : w,
            B.dim ? B.dim[1] : h,
            B.dim ? B.dim[2] : 0.14,
            trip ? 0.84 : 0.7,
          );
        for (const z of Z) {
          patte(A, at(z * 0.62, 0.34), sym(g9.f, z));
          patte(A, at(z * 0.3, 0.05), sym(g9.c, z));
        }
      }
      if (s.da == 2) {
        const x = g9.g[0] + 0.17,
          y = g9.g[1] - 0.12,
          w = ty == 'trip' ? 0.3 : 0.2;
        box(A, 'wood', 0.3, 0.02, w * 2, T(x, y, 0), 0.01);
        for (let i = 0; i < 4; i++) {
          const f = 1 + i * 0.05,
            Y = y + 0.04 + i * 0.062;
          for (const z of Z) box(A, 'wood', 0.3 * f, 0.036, 0.014, T(x, Y, z * w * f), 0.006);
          for (const e of Z) box(A, 'wood', 0.014, 0.036, w * 2 * f, T(x + e * 0.15 * f, Y, 0), 0.006);
        }
        for (const z of Z)
          for (let i = 0; i < 6; i++) bar(A, 'leather', V(x - 0.13 + i * 0.052, y, z * w), V(x - 0.15 + i * 0.06, y + 0.25, z * w * 1.17), 0.008);
        for (const z of Z) {
          bar(A, 'steel', V(x + 0.1, y - 0.014, z * 0.1), V(x - 0.15, y - 0.014, z * 0.1), 0.012);
          bar(A, 'steel', V(x - 0.15, y - 0.014, z * 0.1), sym(g9.q, z), 0.012);
          bar(A, 'steel', V(x - 0.155, y + 0.16, z * 0.09), sym(g9.c, z), 0.01);
        }
      }
      if (s.da == 3) {
        const [x, y] = g9.p,
          n = ty == 'trip' ? 0.34 : 0.17,
          r9 = ty == 'velo' ? 0.05 : 0.066;
        bar(A, 'dark', V(x - 0.02, y, -n - 0.05), V(x - 0.02, y, n + 0.05), 0.013);
        for (const z of Z) {
          phareR(A, x + 0.02, y + r9 * 1.15, z * n, r9);
          bar(A, 'dark', V(x - 0.02, y, z * n), V(x - 0.01, y + r9 * 0.9, z * n), 0.012);
          bar(A, 'dark', V(x - 0.02, y, z * 0.06), sym(g9.q, z), 0.013);
        }
      }
      if (s.da == 4) {
        const p = sym(g9.f, 1),
          n = sym(g9.f, -1);
        fanion(A, p.x, p.y, p.z, 0.62, 'red');
        cyl(A, 'dark', 0.03, 0.05, T(p.x, p.y, p.z), 0.03);
        bar(A, 'chrome', V(n.x - 0.1, n.y + 0.055, n.z), V(n.x + 0.07, n.y + 0.055, n.z), 0.016);
        cyl(A, 'chrome', 0.07, 0.1, T(n.x + 0.11, n.y + 0.055, n.z, 0, 0, -H), 0.017, 20);
        ball(A, 'dark', n.x - 0.13, n.y + 0.055, n.z, 0.055, 0.042, 0.042);
        bar(A, 'dark', n, V(n.x, n.y + 0.06, n.z), 0.016);
      }
      if (s.dc == 1 || s.dc == 2)
        for (const z of ty == 'side' ? [-1] : Z) {
          const th = s.dc == 1 ? 0.15 : 0.2,
            x = xt + 0.18,
            y = Math.max(q.yb + 0.1, yt - 0.42),
            w = ty == 'side' ? 0.4 : Math.max(0.2, Math.min(0.5, Math.max(q.cote(x - 0.2), q.cote(x), q.cote(x + 0.2)))) + th / 2 + 0.012;
          for (const e of [-0.15, 0.15]) {
            const p = V(x + e, y + 0.13, z * w);
            const yt9 = q.top(x + e) - 0.03;
            pipe(A, 'steel', [p, V(x + e, Math.max(y + 0.22, yt9), z * (w - th * 0.3)), V(x + e, yt9, z * w * 0.4), V(x + e, yt9, 0)], 0.013);
          }
          if (s.dc == 1) {
            box(A, 'leather', 0.44, 0.32, th, T(x, y, z * w), 0.05);
            box(A, 'leather', 0.46, 0.15, 0.165, T(x, y + 0.1, z * w), 0.04);
            for (const e of [-0.11, 0.11]) {
              box(A, 'dark', 0.03, 0.3, 0.172, T(x + e, y - 0.01, z * w), 0.005);
              box(A, 'chrome', 0.034, 0.036, 0.178, T(x + e, y - 0.03, z * w), 0.005);
            }
          } else {
            box(A, 'alu', 0.48, 0.36, th, T(x, y, z * w), 0.02);
            box(A, 'steel', 0.5, 0.03, 0.21, T(x, y + 0.13, z * w), 0.006);
            for (const e of [-0.2, 0.2]) for (const f of [-0.15, 0.15]) box(A, 'dark', 0.05, 0.05, 0.206, T(x + e, y + f, z * w), 0.012);
            box(A, 'dark', 0.1, 0.03, 0.22, T(x, y + 0.1, z * w), 0.008);
          }
        }
      if (s.dc == 3)
        for (const z of Z) {
          const g8 = B.gui,
            i = g8?.i || [0.5, q.yb + 0.36, 0.1],
            j = g8?.j || [0.34, q.yb - 0.05, 0.1],
            e = g8?.e || 0.4;
          pipe(
            A,
            'chrome',
            [
              V(i[0], i[1], z * i[2]),
              V(i[0] + 0.06, i[1] - 0.02, z * e * 0.8),
              V((i[0] + j[0]) / 2 + 0.09, (i[1] + j[1]) / 2, z * e),
              V(j[0] + 0.06, j[1] + 0.02, z * e * 0.8),
              V(j[0], j[1], z * j[2]),
            ],
            0.017,
          );
        }
      if (s.dq) {
        const x = xt - 0.06,
          y = yt + 0.03;
        if (s.dq < 3) {
          for (const z of Z) {
            bar(A, 'chrome', V(x + 0.22, y, z * 0.13), V(x - 0.24, y, z * 0.13), 0.012);
            {
              const p = V(x - 0.1, y, z * 0.13);
              if (!tige(A, 'chrome', p, V(0.45, -1, 0), 0.012, 0.8)) tige(A, 'chrome', p, V(1, -0.4, -z * 0.1), 0.012, 1.2);
            }
          }
          for (let i = 0; i < 4; i++) bar(A, 'chrome', V(x + 0.18 - i * 0.12, y, -0.13), V(x + 0.18 - i * 0.12, y, 0.13), 0.008);
        }
        if (s.dq == 1) {
          box(A, 'wood', 0.38, 0.26, 0.42, T(x, y + 0.15, 0), 0.015);
          for (const e of [-0.12, 0.12]) box(A, 'leather', 0.035, 0.27, 0.43, T(x + e, y + 0.15, 0), 0.004);
          for (const e of Z) for (const z of Z) box(A, 'chrome', 0.04, 0.04, 0.04, T(x + e * 0.175, y + 0.265, z * 0.195), 0.008);
        }
        if (s.dq == 2) {
          ball(A, C, x, y + 0.17, 0, 0.22, 0.17, 0.23);
          box(A, C, 0.36, 0.18, 0.4, T(x, y + 0.11, 0), 0.07);
          box(A, 'dark', 0.45, 0.016, 0.47, T(x, y + 0.16, 0), 0.008);
          box(A, 'lampr', 0.02, 0.06, 0.26, T(x - 0.2, y + 0.1, 0), 0.01);
          box(A, 'chrome', 0.03, 0.05, 0.07, T(x + 0.2, y + 0.15, 0), 0.008);
        }
        if (s.dq == 3) {
          pipe(
            A,
            'chrome',
            [
              V(x + 0.2, y - 0.1, -0.12),
              V(x - 0.02, y + 0.1, -0.12),
              V(x - 0.12, y + 0.52, -0.11),
              V(x - 0.15, y + 0.66, 0),
              V(x - 0.12, y + 0.52, 0.11),
              V(x - 0.02, y + 0.1, 0.12),
              V(x + 0.2, y - 0.1, 0.12),
            ],
            0.016,
          );
          box(A, 'leather', 0.06, 0.26, 0.2, T(x - 0.06, y + 0.36, 0, 0, 0, 0.2), 0.03);
        }
        if (s.dq == 4) {
          tige(A, 'dark', V(x, y + 0.02, 0.1), Y_, 0.009, 0.7);
          bar(A, 'dark', V(x, y + 0.01, 0.1), V(x - 0.16, y + 1.0, 0.1), 0.007);
          box(A, 'hv', 0.26, 0.17, 0.008, T(x - 0.3, y + 0.9, 0.1), 0.002);
        }
      }
    }
    bake(g0);
    if (G2 !== A) bake(G2);
    B.acc = g0;
    OWN = 0;
  }
  /* les diodes : une trame de points calée sur la pièce elle-même, elle épouse donc n'importe quelle forme de phare */
  {
    const m = mats.phdio,
      o = m.onBeforeCompile;
    m.onBeforeCompile = function (q, R) {
      o && o.call(m, q, R);
      q.vertexShader = q.vertexShader.replace('void main() {', 'varying vec3 vD9;\nvoid main() {\nvD9=position;');
      q.fragmentShader = q.fragmentShader
        .replace('void main() {', 'varying vec3 vD9;\nvoid main() {')
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n{vec2 d=fract(vD9.yz*44.)-.5;float a=fwidth(vD9.y*44.)+fwidth(vD9.z*44.);float g=mix(1.-smoothstep(.27,.36,length(d)),.34,clamp(a*.9-.15,0.,1.));totalEmissiveRadiance*=.03+g*1.25;}',
        );
    };
    m.customProgramCacheKey = () => 'phdio';
  }
  const dans9 = (ty, s, o, f, sc) => {
    INV = EXV = 1;
    SC9 = !!(sc || taille9(s, ty));
    TY9 = ty;
    VT9 = s && Sim.pieces(ty).includes('d4') ? s.d4 | 0 : 0;
    FR9 = s;
    FEL = s ? ['phamp', 'phhal', 'phxen', 'phdio'][s.fe | 0] : '';
    STY = s && s.atl === undefined ? s.bs | 0 : 0;
    SVC = o.role || 'veh';
    SGB = ['bus', 'camp', 'cam', 'semi', 'util'].includes(ty) ? 1 : 0;
    try {
      return f();
    } finally {
      INV = EXV = STY = SGB = VT9 = 0;
      FR9 = null;
      FEL = '';
      XF9 = null;
      SC9 = false;
    }
  };
  const nu9 = (parent, ty, s, o) => {
    const B = vehicle0(parent, ty, s, o);
    if (s) {
      renfort(B, ty, s);
      const b9 = STY;
      energie(B, ty, s, o.role || 'veh');
      STY = b9;
      {
        OWN = 1;
        durites9(B, s);
        OWN = 0;
        B.hel = [
          ...(B.hel || []),
          ...(B.eng?.hel || []).filter((f) => {
            let q = f;
            while (q && q !== B) q = q.parent;
            return !!q;
          }),
        ];
        B.vol ??= [];
        if (B.eng) {
          const la = (f) => {
            let q = f;
            while (q && q !== B.eng) q = q.parent;
            return !!q;
          };
          for (const k of ['hel', 'vol']) if (B.eng[k]) B.eng[k] = B.eng[k].filter(la);
        }
      }
      if (s.pm > 0 && Sim.pieces(ty).includes('pm')) {
        B.updateMatrixWorld(true);
        OWN = 1;
        cache10(B, s, o.role || 'veh', s.pm | 0, ty) ||
          cache9(
            B,
            s,
            o.role || 'veh',
            s.pm | 0,
            B.children[B.children.length - 1] !== B.stand && (s.en || s.hy || s.ca > 2) ? B.children[B.children.length - 1] : null,
          );
        OWN = 0;
      }
    }
    return B;
  };
  /* tout ce qui descendrait sous la route est ramené juste au-dessus : bavettes, lames, dérives */
  function plancher(B, G) {
    B.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(B.matrixWorld).invert(),
      M = new THREE.Matrix4(),
      I = new THREE.Matrix4(),
      v = V(0, 0, 0),
      y0 = 0.03,
      R = new Set(B.wheels || []),
      va = (q) => {
        if (R.has(q)) return;
        if (q.isMesh && q.geometry?.attributes.position && !q.isInstancedMesh) {
          M.multiplyMatrices(inv, q.matrixWorld);
          if (!q.geometry.boundingBox) q.geometry.computeBoundingBox();
          if (q.geometry.boundingBox.clone().applyMatrix4(M).min.y < y0 - 1e-4) {
            const p = q.geometry.attributes.position;
            I.copy(M).invert();
            let n = 0;
            for (let i = 0; i < p.count; i++) {
              v.fromBufferAttribute(p, i).applyMatrix4(M);
              if (v.y < y0) {
                v.y = y0;
                v.applyMatrix4(I);
                p.setXYZ(i, v.x, v.y, v.z);
                n++;
              }
            }
            if (n) {
              p.needsUpdate = true;
              q.geometry.boundingBox = null;
            }
          }
        }
        for (const c of q.children) va(c);
      };
    for (const g of G) g && va(g);
  }
  function vehicle(parent, ty, s, o = {}) {
    return dans9(ty, s, o, () => {
      const B = nu9(parent, ty, s, o);
      if (taille9(s, ty)) sculpte(B, ty, s);
      if (s) {
        habits9(B, ty, s, o.role || 'veh');
        signes9(B, ty, s, o.role || 'veh');
        yeux9(B, ty, s);
        pieces9(B, ty, s, o.role || 'veh');
      }
      if (accs(s)) accessoires(B, ty, s, o.role || 'veh');
      if (s && Sim.car(ty)) plancher(B, [B.acc, (s.hc ?? 5) < 5 && B.shell, (s.hc ?? 5) < 5 && B.hab9]);
      return B;
    });
  }
  /* l'atelier garde les dernières caisses en moule. Changer la largeur, la hauteur ou un accessoire ne refait que la coulée et l'accessoire.
   ed : on sculpte en ce moment. de : le moule que la page a déjà à l'écran ; dans ce cas seuls les points déplacés repartent */
  const MO9 = new Map(),
    HX9 = /^(x[hwi]|o[atcq]$|d[acq15]$)/;
  /* la première fois, la page reçoit tout ; ensuite, seulement les tôles déplacées depuis le dernier envoi */
  const sig9 = (F, g) => {
    if (!g.bx) {
      let a = 1e9,
        b = -1e9;
      for (let i = 0; i < g.P.length; i += 3) {
        const x = g.P[i];
        if (x < a) a = x;
        if (x > b) b = x;
      }
      g.bx = [a, b];
    }
    const [a, b] = g.bx,
      L = [F.inc];
    for (let i = 0; i <= 10; i++) {
      const x = a + ((b - a) * i) / 10;
      L.push(F.co(F.h, x).toFixed(4), F.co(F.w, x).toFixed(4));
    }
    return L.join();
  };
  function envoi9(B, mo, k, ty, cle) {
    const T = [],
      d = [],
      F0 = champ(B, ty, JSON.parse(cle.slice(ty.length)));
    for (const g of mo.L) {
      if (!g.tg && sig9(F0, g) === g.sg) continue;
      const { m, i } = g,
        p = m.geometry.attributes.position.array.slice(),
        n = m.geometry.attributes.normal.array.slice();
      m.geometry.computeBoundingSphere();
      const b = m.geometry.boundingSphere;
      T.push(p.buffer, n.buffer);
      d.push([i, p, n, [...b.center.toArray(), b.radius]]);
    }
    return { d, mo9: k, x: { anc: B.anc, gui: B.gui, crx: B.crx, hau: B.hau, poi: B.poi }, r: B.rider ? B.rider.position.toArray() : null, T };
  }
  function fabrique(ty, s, o = {}, ed, de, cle) {
    if (!s || !(ed || taille9(s, ty) || accs(s))) return { o: vehicle(new THREE.Group(), ty, s, o) };
    const b = {};
    for (const k in s) if (!HX9.test(k)) b[k] = s[k];
    const k = ty + JSON.stringify([b, o]);
    let c = MO9.get(k);
    if (c) MO9.delete(k);
    else {
      const B = dans9(ty, s, o, () => nu9(new THREE.Group(), ty, s, o), 1);
      c = { B, mo: moule(B, ty, s) };
    }
    MO9.set(k, c);
    if (MO9.size > 3) {
      const [q, v] = MO9.entries().next().value;
      MO9.delete(q);
      trash(v.B);
    }
    const { B, mo } = c;
    coule(B, ty, s, mo);
    const h9 =
      (Sim.car(ty) && (['pt', 'pf', 'pq'].some((k) => s[k] > 5) || s.d1 > 0 || s.d2 > 0 || s.d5 > 0 || s.n3 > 0)) ||
      !!nrj9(s) ||
      (s.bs == 3 && ['quad', 'tond', 'bus', 'camp'].includes(ty));
    if (accs(s) || h9) {
      const na = B.art?.children.length;
      dans9(ty, s, o, () => {
        habits9(B, ty, s, o.role || 'veh');
        signes9(B, ty, s, o.role || 'veh');
        yeux9(B, ty, s);
        pieces9(B, ty, s, o.role || 'veh');
        if (accs(s)) accessoires(B, ty, s, o.role || 'veh');
        if (Sim.car(ty)) plancher(B, [B.acc, B.hab9]);
      });
      if (B.art) {
        delete B.mo9;
        delete B.poi;
      } else {
        B.mo9 = k;
        B.poi = ed ? poignees(B, ty) : null;
      }
      const fin = () => {
        if (B.hab9) {
          trash(B.hab9);
          delete B.hab9;
        }
        if (B.acc) {
          trash(B.acc);
          delete B.acc;
        }
        while (B.art && B.art.children.length > na) trash(B.art.children[B.art.children.length - 1]);
      };
      if (B.art || de != k) return { o: B, copie: 1, fin };
      return { ...envoi9(B, mo, k, ty, cle), sub: [B.acc || null, B.hab9 || null], fin };
    }
    B.mo9 = k;
    B.poi = ed ? poignees(B, ty) : null;
    if (de != k) return { o: B, copie: 1 };
    return envoi9(B, mo, k, ty, cle);
  }
  /* sur la page : les points déplacés prennent la place des anciens, sans refaire l'objet */
  function recoit(B, q) {
    if (q.sub) {
      ['acc', 'hab9'].forEach((k, i) => {
        if (B[k]) {
          trash(B[k]);
          delete B[k];
        }
        if (q.sub[i]) {
          B[k] = q.sub[i];
          B.add(q.sub[i]);
        }
      });
    }
    for (const [i, p, n, b] of q.d) {
      const g = B.O9[i].geometry,
        P = g.attributes.position,
        N = g.attributes.normal;
      P.array = p;
      N.array = n;
      P.needsUpdate = N.needsUpdate = true;
      g.boundingSphere.center.fromArray(b);
      g.boundingSphere.radius = b[3];
      g.boundingBox = null;
    }
    for (const k in q.x) if (q.x[k] !== undefined) B[k] = q.x[k];
    if (q.r && B.rider) B.rider.position.fromArray(q.r);
  }
  /* ---------- une pièce de carrosserie à la fois ----------
   PS(k) : le modèle suivi par cette pièce ; DZ(k) : son dessin du studio, 0 s'il n'y en a pas. ZF9 garde seulement les morceaux d'une zone, pour prendre l'avant d'un modèle et l'arrière d'un autre */
  const RP9 = () => PS('pr') || DZ('pr'),
    PS = (k) => {
      const v = FR9?.[k] | 0;
      return !v ? STY : v > 5 ? 0 : v - 1;
    },
    DZ = (k) => Math.max(0, (FR9?.[k] | 0) - 5),
    neutre = (f) => {
      const o = STY;
      STY = 0;
      try {
        return f();
      } finally {
        STY = o;
      }
    },
    selon = (v, f) => {
      const o = STY;
      STY = v;
      try {
        return f();
      } finally {
        STY = o;
      }
    };
  /* aile ronde choisie pour cet essieu, 0 s'il n'y en a pas */
  const WAZ = (k) => {
    const v = DZ(k);
    return v == 6 ? 1 : v ? v + 1 : 0;
  };
  const zone9 = (Z, f) => {
    const o = ZF9;
    ZF9 = Z;
    try {
      return f();
    } finally {
      ZF9 = o;
    }
  };
  /* joue f une fois par modèle présent, en ne gardant que les zones qui suivent ce modèle */
  const zones9 = (K, z, f) => {
    const M = Object.fromEntries(K.map((k) => [k, PS(k)]));
    for (const v of new Set(K.map((k) => M[k])))
      if (v)
        selon(v, () =>
          zone9(
            (x, y, w) => M[z(x, y, w)] == v,
            () => f(v),
          ),
        );
  };
  /* une bande qui suit un arc de cercle : prof, son profil fermé [largeur, hauteur] */
  function bande(G, role, p, R, t0, t1, prof, n = 26) {
    const P = [],
      m = prof.length,
      at = (t, q) => [p.x + Math.cos(t) * (R + q[1]), p.y + Math.sin(t) * (R + q[1]), p.z + q[0]],
      tri = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < n; i++) {
      const a = t0 + ((t1 - t0) * i) / n,
        b = t0 + ((t1 - t0) * (i + 1)) / n;
      for (let j = 0; j < m; j++) {
        const q = prof[j],
          r = prof[(j + 1) % m];
        tri(at(a, q), at(a, r), at(b, r));
        tri(at(a, q), at(b, r), at(b, q));
      }
    }
    for (const [t, s] of [
      [t0, 1],
      [t1, 0],
    ])
      for (let j = 1; j + 1 < m; j++)
        s ? tri(at(t, prof[0]), at(t, prof[j + 1]), at(t, prof[j])) : tri(at(t, prof[0]), at(t, prof[j]), at(t, prof[j + 1]));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    smooth(g);
    put(G, role, g);
  }
  const bombe = (w, b, e, jupe = 0) => {
    const o = [],
      n = 8;
    for (let j = 0; j <= n; j++) {
      const u = -1 + (2 * j) / n;
      o.push([u * w, b * (1 - u * u)]);
    }
    if (jupe) {
      o.unshift([-w, -jupe]);
      o.push([w, -jupe]);
    }
    const i = o.map(([z, y]) => [z * (1 - e / w), y - e]).reverse();
    if (jupe) {
      i[0][1] = -jupe;
      i[i.length - 1][1] = -jupe;
    }
    return [...o, ...i].reverse();
  };
  function garde9(B, C, p, R, hw, a, arc, d) {
    const w = hw + 0.036,
      m = a + arc / 2,
      av = p.x >= -0.2,
      bout = av ? a + arc : a,
      pat = (t0, t1, ww = w) => {
        for (const z of [-1, 1])
          for (const t of [t0 + 0.12, t1 - 0.12]) {
            const P = V(p.x + Math.cos(t) * (R - 0.004), p.y + Math.sin(t) * (R - 0.004), z * ww * 0.94);
            bar(B, 'steel', V(p.x, p.y, z * (w + 0.035)), P, 0.008);
            sph(B, 'dark', 0.013, T(P.x, P.y, P.z));
          }
      };
    if (d == 8) return;
    R -= 0.02;
    if (d == 1) {
      const t0 = m - arc * 0.3,
        t1 = m + arc * 0.3;
      bande(B, C, p, R, t0, t1, bombe(w, 0.026, 0.01));
      pat(t0, t1);
    }
    if (d == 2) {
      const t0 = av ? a - 0.1 : a - 0.15,
        t1 = av ? a + arc + 0.4 : a + arc + 0.32;
      bande(B, C, p, R + 0.01, t0, t1, bombe(w * 1.1, 0.03, 0.01, R * 0.26), 34);
      for (const z of [-1, 1])
        pipe(
          B,
          'chrome',
          Array.from({ length: 10 }, (_, i) => {
            const t = t0 + 0.03 + ((t1 - t0 - 0.06) * i) / 9;
            return V(p.x + Math.cos(t) * (R - R * 0.22), p.y + Math.sin(t) * (R - R * 0.22), z * w * 1.11);
          }),
          0.008,
        );
      pat(t0 + 0.3, t1 - 0.3, w * 1.1);
    }
    if (d == 3) {
      const h = 0.13,
        t0 = av ? a - 0.14 : a + 0.06,
        t1 = a + arc + (av ? 0.02 : 0.1);
      bande(
        B,
        C,
        p,
        R + h,
        t0,
        t1,
        [
          [-w * 1.15, -0.02],
          [-w * 0.5, 0.012],
          [w * 0.5, 0.012],
          [w * 1.15, -0.02],
          [w * 1.12, -0.032],
          [w * 0.48, 0],
          [-w * 0.48, 0],
          [-w * 1.12, -0.032],
        ].reverse(),
      );
      for (const z of [-0.34, 0.34])
        bande(
          B,
          'dark',
          p,
          R + h + 0.012,
          t0 + 0.1,
          t1 - 0.1,
          [
            [z * w - 0.008, -0.004],
            [z * w - 0.008, 0.01],
            [z * w + 0.008, 0.01],
            [z * w + 0.008, -0.004],
          ].reverse(),
        );
      for (const z of [-1, 1])
        for (const t of [m - arc * 0.22, m + arc * 0.22])
          bar(
            B,
            'dark',
            V(p.x + Math.cos(m) * R * 0.62, p.y + Math.sin(m) * R * 0.62, z * (w + 0.04)),
            V(p.x + Math.cos(t) * (R + h - 0.014), p.y + Math.sin(t) * (R + h - 0.014), z * w * 0.7),
            0.011,
          );
      for (const z of [-1, 1])
        bar(B, 'dark', V(p.x, p.y, z * (w + 0.045)), V(p.x + Math.cos(m) * R * 0.62, p.y + Math.sin(m) * R * 0.62, z * (w + 0.04)), 0.013);
    }
    if (d == 4) {
      const t0 = m - arc * 0.42,
        t1 = m + arc * 0.42,
        n = 4;
      for (const z of [-1, 1])
        bande(
          B,
          'frmc',
          p,
          R,
          t0,
          t1,
          [
            [z * w * 0.52, 0.012],
            [z * w, -0.006],
            [z * w, -0.02],
            [z * w * 0.52, -0.002],
          ]
            .sort((x, y) => 0)
            [z > 0 ? 'reverse' : 'slice'](),
        );
      for (let i = 0; i <= n; i++) {
        const t = t0 + 0.05 + ((t1 - t0 - 0.1) * i) / n;
        bande(B, i % 2 ? C : 'frmc', p, R, t - 0.05, t + 0.05, bombe(w * 0.62, 0.016, 0.012), 3);
      }
      pat(t0, t1);
    }
    if (d == 5) {
      bande(B, C, p, R, a, a + arc, bombe(w, 0.02, 0.01));
      for (const z of [-0.5, 0, 0.5])
        pipe(
          B,
          z ? C : 'chrome',
          Array.from({ length: 12 }, (_, i) => {
            const t = a + 0.04 + ((arc - 0.08) * i) / 11,
              u = R + 0.02 * (1 - z * z) + 0.004;
            return V(p.x + Math.cos(t) * u, p.y + Math.sin(t) * u, p.z + z * w);
          }),
          z ? 0.011 : 0.013,
        );
      pat(a, a + arc);
    }
    if (d == 6) {
      bande(B, 'alu', p, R, a, a + arc, bombe(w * 1.02, 0.024, 0.008));
      for (const z of [-1, 1])
        pipe(
          B,
          'alu',
          Array.from({ length: 12 }, (_, i) => {
            const t = a + (arc * i) / 11;
            return V(p.x + Math.cos(t) * (R - 0.002), p.y + Math.sin(t) * (R - 0.002), p.z + z * w * 1.02);
          }),
          0.012,
        );
      for (const z of [-0.72, 0.72])
        for (let i = 0; i < 9; i++) {
          const t = a + arc * (0.06 + i * 0.11),
            u = R + 0.024 * (1 - z * z) + 0.002;
          ball(B, 'steel', p.x + Math.cos(t) * u, p.y + Math.sin(t) * u, p.z + z * w, 0.009, 0.009, 0.009);
        }
      pat(a, a + arc);
    }
    if (d == 7) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const k = av ? n - 1 - i : i,
          t0 = a + (arc * k) / n - 0.05,
          t1 = a + (arc * (k + 1)) / n + 0.07;
        bande(B, i % 2 ? 'body2' : C, p, R + i * 0.013, t0, t1, bombe(w * (1.04 - i * 0.05), 0.02, 0.01), 9);
      }
      pat(a, a + arc);
    }
  }
  function reserv9(B, C, x, y, a, L, h, w, d) {
    neutre(() => {
      const M = T(x, y, 0, 0, 0, a),
        at = (q, v, z) => V(q * L, v * h, z * w).applyMatrix4(M),
        cq = (role, S, n = 6, m) =>
          coque(
            B,
            role,
            S.map(([u, y0, y1, ww, rt = 0.3, rb = 0.2, c = 0]) => [u * L, y0 * h, y1 * h, ww * w, rt * h, rb * h, c * h]),
            n,
            m || M,
          ),
        bouch = (u, v, z = 0, r = 0.05) => {
          cyl(B, 'chrome', r, 0.035, M.clone().multiply(T(u * L, v * h, z * w)), r * 0.9, 22);
          cyl(B, 'dark', r * 0.4, 0.012, M.clone().multiply(T(u * L, v * h + 0.02, z * w)), r * 0.4, 14);
        };
      if (d == 1) {
        cq(
          C,
          [
            [-0.64, -0.02, 0.1, 0.14, 0.05, 0.05],
            [-0.42, -0.2, 0.3, 0.42],
            [-0.1, -0.32, 0.54, 0.8],
            [0.2, -0.36, 0.66, 1.08],
            [0.42, -0.28, 0.56, 0.95],
            [0.55, -0.1, 0.3, 0.5, 0.1, 0.1],
          ],
          7,
        );
        bouch(0.18, 0.67);
        for (const z of [-1, 1])
          pipe(B, 'gold', [at(-0.5, 0.08, z * 0.32), at(-0.12, 0.16, z * 0.84), at(0.2, 0.2, z * 1.09), at(0.46, 0.14, z * 0.84)], 0.006);
      }
      if (d == 2) {
        cq(
          C,
          [
            [-0.34, 0.04, 0.34, 0.4, 0.1, 0.1],
            [-0.22, -0.12, 0.56, 0.62],
            [0.08, -0.18, 0.74, 0.78],
            [0.32, -0.12, 0.72, 0.66],
            [0.42, 0.06, 0.5, 0.34, 0.1, 0.1],
          ],
          7,
        );
        cq(
          'dark',
          [
            [-0.3, -0.2, -0.02, 0.3],
            [0.34, -0.2, -0.02, 0.3],
          ],
          2,
        );
        bouch(0.1, 0.75, 0.3, 0.042);
        for (const z of [-1, 1]) ball(B, 'chrome', ...at(0.04, 0.26, z * 0.78).toArray(), 0.045, 0.045, 0.012);
      }
      if (d == 3) {
        cq(
          C,
          [
            [-0.6, -0.12, 0.3, 0.5, 0.12],
            [-0.3, -0.26, 0.4, 0.62],
            [-0.02, -0.32, 0.46, 0.86],
            [0.24, -0.34, 0.52, 1.06],
            [0.5, -0.26, 0.46, 0.92],
            [0.6, -0.08, 0.3, 0.6, 0.12],
          ],
          7,
        );
        for (const z of [-1, 1])
          cq(
            'leather',
            [
              [-0.36, -0.14, 0.26, 0.11, 0.06, 0.06],
              [-0.2, -0.2, 0.3, 0.13, 0.08, 0.08],
              [-0.04, -0.16, 0.28, 0.11, 0.06, 0.06],
            ],
            5,
            M.clone().multiply(T(0, 0, z * w * 0.68)),
          );
        pipe(
          B,
          'leather',
          [
            at(0.16, -0.3, -1.0),
            at(0.16, 0.3, -1.02),
            at(0.16, 0.54, -0.5),
            at(0.16, 0.56, 0),
            at(0.16, 0.54, 0.5),
            at(0.16, 0.3, 1.02),
            at(0.16, -0.3, 1.0),
          ],
          0.02,
        );
        box(B, 'chrome', 0.06, 0.014, 0.05, M.clone().multiply(T(0.16 * L, 0.6 * h, 0)), 0.004);
        bouch(0.36, 0.53);
      }
      if (d == 4) {
        cq(
          C,
          [
            [-0.52, -0.12, 0.26, 0.4, 0.1],
            [-0.2, -0.28, 0.46, 0.6],
            [0.16, -0.34, 0.74, 0.86],
            [0.4, -0.24, 0.7, 0.8],
            [0.52, -0.02, 0.44, 0.5, 0.1],
          ],
          7,
        );
        for (const z of [-1, 1]) {
          cq(
            C,
            [
              [-0.1, 0.0, 0.3, 0.16, 0.1, 0.08],
              [0.16, -0.12, 0.52, 0.3, 0.14, 0.1],
              [0.44, -0.2, 0.5, 0.34, 0.14, 0.1],
              [0.6, -0.08, 0.34, 0.24, 0.1, 0.08],
            ],
            6,
            M.clone().multiply(T(0, 0, z * w * 0.92, 0, z * -0.12)),
          );
          cq(
            'dark',
            [
              [0.56, -0.04, 0.3, 0.2, 0.06, 0.06],
              [0.615, -0.02, 0.28, 0.17, 0.06, 0.06],
            ],
            2,
            M.clone().multiply(T(0, 0, z * w * 0.98, 0, z * -0.12)),
          );
        }
        bouch(0.12, 0.75);
      }
      if (d == 5) {
        cq(
          C,
          [
            [-0.46, -0.02, 0.2, 0.4, 0.08, 0.06],
            [-0.14, -0.22, 0.36, 0.54],
            [0.2, -0.3, 0.64, 0.66],
            [0.42, -0.2, 0.72, 0.58],
            [0.52, 0.04, 0.54, 0.34, 0.1, 0.1],
          ],
          7,
        );
        for (const z of [-1, 1]) {
          pan(
            B,
            C,
            [
              [0.08 * L, 0.12 * h],
              [0.3 * L, 0.42 * h],
              [0.52 * L, 0.2 * h],
              [0.46 * L, -0.42 * h],
              [0.32 * L, -0.56 * h],
              [0.18 * L, -0.22 * h],
            ],
            0.018,
            M.clone().multiply(T(0, 0, z * w * 0.82, 0, z * -0.1)),
            0.004,
          );
          for (let i = 0; i < 3; i++)
            box(B, 'dark', 0.16 * L, 0.022, 0.024, M.clone().multiply(T(0.36 * L, (-0.15 - i * 0.2) * h, z * w * 0.84, 0, z * -0.1, -0.4)), 0.004);
          bar(B, 'dark', at(0.34, -0.3, z * 0.3), at(0.34, -0.3, z * 0.8), 0.012);
        }
        bouch(0.24, 0.66, 0, 0.044);
      }
      if (d == 6) {
        cq(
          C,
          [
            [-0.56, 0.0, 0.12, 0.24, 0.02, 0.02],
            [-0.2, -0.26, 0.42, 0.62, 0.22, 0.16],
            [0.26, -0.34, 0.6, 1.02, 0.26, 0.2],
            [0.46, -0.2, 0.5, 0.74, 0.2, 0.14],
            [0.56, 0.04, 0.24, 0.3, 0.02, 0.02],
          ],
          1,
        );
        for (const z of [-1, 1]) {
          pipe(B, 'gold', [at(-0.46, 0.06, z * 0.36), at(-0.19, 0.12, z * 0.635), at(0.26, 0.16, z * 1.035), at(0.45, 0.14, z * 0.77)], 0.006);
        }
        bouch(0.22, 0.61, 0, 0.045);
      }
      if (d == 7) {
        cq(
          'alu',
          [
            [-0.56, -0.16, 0.22, 0.5, 0.12, 0.1],
            [-0.2, -0.3, 0.46, 0.84],
            [0.2, -0.34, 0.56, 1.0],
            [0.46, -0.26, 0.48, 0.84],
            [0.57, -0.08, 0.26, 0.5, 0.12, 0.1],
          ],
          7,
        );
        for (const u of [-0.38, 0.0, 0.36])
          for (const z of [-1, 1])
            for (let i = 0; i < 5; i++) {
              const g = u < -0.2 ? 0.7 : u < 0.2 ? 0.93 : 0.93,
                q = at(u, -0.18 + i * 0.1, z * (g + 0.005 - Math.abs(i - 2) * 0.012));
              ball(B, 'steel', q.x, q.y, q.z, 0.009, 0.009, 0.009);
            }
        pipe(B, 'steel', [at(-0.5, 0.3, 0), at(-0.2, 0.475, 0), at(0.2, 0.575, 0), at(0.44, 0.5, 0)], 0.007);
        bouch(0.3, 0.56, 0.3, 0.06);
      }
      if (d == 8) {
        for (const z of [-1, 1]) {
          cq(
            C,
            [
              [-0.52, -0.1, 0.24, 0.22, 0.1, 0.08],
              [-0.2, -0.3, 0.5, 0.4],
              [0.2, -0.36, 0.62, 0.5],
              [0.44, -0.24, 0.5, 0.4],
              [0.55, -0.02, 0.26, 0.2, 0.1, 0.08],
            ],
            7,
            M.clone().multiply(T(0, 0, z * w * 0.56)),
          );
          bouch(0.14, 0.64, z * 0.52, 0.042);
        }
        cq(
          'chrome',
          [
            [-0.42, 0.2, 0.46, 0.18, 0.04, 0.04],
            [-0.1, 0.4, 0.62, 0.2, 0.04, 0.04],
            [0.22, 0.46, 0.7, 0.2, 0.04, 0.04],
            [0.46, 0.3, 0.56, 0.16, 0.04, 0.04],
          ],
          6,
        );
        cyl(B, 'white', 0.055, 0.012, M.clone().multiply(T(0.02 * L, 0.7 * h, 0, 0, 0, 0.1)), 0.055, 24);
        tor(B, 'chrome', 0.056, 0.009, M.clone().multiply(T(0.02 * L, 0.705 * h, 0, H, 0, 0)));
      }
      if (d == 9) {
        const R = Math.min(w * 0.92, h * 0.5);
        cyl(B, C, R, L * 0.86, M.clone().multiply(T(0, h * 0.12, 0, 0, 0, H)), R, 34);
        for (const k of [-1, 1]) {
          put(
            B,
            C,
            new THREE.SphereGeometry(R, 28, 12, 0, PI * 2, 0, H),
            M.clone()
              .multiply(T(k * L * 0.43, h * 0.12, 0, 0, 0, -k * H))
              .multiply(new THREE.Matrix4().makeScale(1, 0.34, 1)),
          );
          tor(B, 'chrome', R * 1.012, 0.013, M.clone().multiply(T(k * L * 0.27, h * 0.12, 0, 0, H)));
        }
        for (const k of [-1, 1])
          for (const z of [-1, 1])
            bar(B, 'dark', at(k * 0.27, -0.3, z * 0.3), V(k * L * 0.27, h * 0.12 - R * 0.7, z * R * 0.6).applyMatrix4(M), 0.014);
        cyl(B, 'chrome', 0.045, 0.05, M.clone().multiply(T(0.06 * L, h * 0.12 + R, 0)));
      }
      if (d == 10) {
        cq(
          C,
          [
            [-0.54, -0.06, 0.2, 0.34, 0.05, 0.05],
            [-0.2, -0.28, 0.38, 0.72, 0.16, 0.12],
            [0.2, -0.34, 0.54, 0.98, 0.2, 0.14],
            [0.44, -0.22, 0.48, 0.8, 0.16, 0.12],
            [0.56, 0.02, 0.26, 0.36, 0.05, 0.05],
          ],
          1,
        );
        cq(
          'frmc',
          [
            [-0.5, 0.12, 0.3, 0.1, 0.03, 0.02],
            [-0.2, 0.3, 0.56, 0.16, 0.04, 0.02],
            [0.18, 0.44, 0.76, 0.19, 0.04, 0.02],
            [0.44, 0.36, 0.62, 0.14, 0.04, 0.02],
            [0.54, 0.2, 0.34, 0.08, 0.03, 0.02],
          ],
          5,
        );
        for (const z of [-1, 1])
          pan(
            B,
            'frmc',
            [
              [-0.16 * L, -0.14 * h],
              [0.12 * L, 0.26 * h],
              [0.4 * L, 0.2 * h],
              [0.34 * L, -0.18 * h],
            ],
            0.012,
            M.clone().multiply(T(0, 0, z * w * 0.86, 0, z * -0.16)),
            0.003,
          );
        bouch(-0.02, 0.68, 0, 0.036);
      }
      if (EN9 == 1) for (const z of [-1, 1]) box(B, 'led', L * 0.3, 0.012, 0.012, M.clone().multiply(T(-0.02 * L, -0.3 * h, z * w * 0.7)), 0.003);
      if (EN9 == 2) tor(B, 'bleu', 0.06, 0.009, M.clone().multiply(T(0.24 * L, 0.7 * h, 0, H, 0, 0)));
    });
  }
  /* la selle : x son milieu, y le dessous du coussin, L et w sa taille, yc le haut du cadre */
  function selle9(B, C, x, y, L, w, d, yc) {
    neutre(() => {
      const cq = (r, S, n = 6, dx = 0) =>
          coque(
            B,
            r,
            S.map(([u, a, b, ww, rt = 0.03, rb = 0.02, c = 0]) => [x + dx + u * L, y + a, y + b, ww * w, rt, rb, c]),
            n,
          ),
        X = (u) => x + u * L;
      for (const z of [-1, 1])
        for (const u of d == 1 ? [0.3] : [-0.3, 0.24]) bar(B, 'dark', V(X(u), yc - 0.02, z * w * 0.3), V(X(u), y + 0.03, z * w * 0.3), 0.012);
      if (d != 1) box(B, 'dark', L * 0.86, 0.02, w * 0.8, T(X(-0.02), y + 0.0, 0), 0.006);
      if (d == 1) {
        cq(
          'leather',
          [
            [-0.12, 0.03, 0.1, 0.3, 0.03],
            [0.02, 0.0, 0.1, 0.5, 0.04],
            [0.2, 0.0, 0.08, 0.42, 0.04],
            [0.44, 0.01, 0.055, 0.16, 0.03],
          ],
          7,
        );
        cq(
          'dark',
          [
            [-0.1, -0.01, 0.03, 0.28],
            [0.36, -0.01, 0.02, 0.2],
          ],
          2,
        );
        for (const z of [-1, 1]) {
          for (let i = 0; i < 5; i++) tor(B, 'chrome', 0.03, 0.008, T(X(-0.04), yc + 0.02 + (i * (y - yc - 0.01)) / 5, z * w * 0.32, H));
          bar(B, 'dark', V(X(-0.04), yc - 0.03, z * w * 0.32), V(X(-0.04), y + 0.01, z * w * 0.32), 0.009);
        }
      }
      if (d == 2) {
        cq(
          'leather',
          [
            [-0.22, 0.02, 0.07, 0.42],
            [0.1, 0.01, 0.06, 0.42],
            [0.46, 0.0, 0.045, 0.26],
          ],
          5,
        );
        cq(
          C,
          [
            [-0.56, 0.06, 0.14, 0.12, 0.03],
            [-0.42, 0.0, 0.2, 0.34, 0.07, 0.04],
            [-0.26, -0.02, 0.2, 0.46, 0.07, 0.04],
            [-0.2, -0.02, 0.13, 0.42, 0.05, 0.04],
          ],
          7,
        );
        cyl(B, 'white', 0.07, 0.008, T(X(-0.36), y + 0.204, 0, 0, 0, 0.08), 0.07, 26);
      }
      if (d == 3) {
        cq(
          'leather',
          [
            [-0.5, 0.0, 0.1, 0.42, 0.04],
            [0.0, -0.005, 0.09, 0.46, 0.04],
            [0.46, 0.0, 0.06, 0.28, 0.03],
          ],
          6,
        );
        for (let i = 0; i < 9; i++) {
          const u = -0.44 + i * 0.1,
            k = 0.9 - Math.max(0, u) * 0.55;
          put(B, 'leather', new THREE.CapsuleGeometry(0.028, w * k * 0.74, 5, 12), T(X(u), y + 0.088 - Math.max(0, u) * 0.05, 0, H));
        }
      }
      if (d == 4) {
        cq(
          'leather',
          [
            [-0.52, 0.06, 0.17, 0.36, 0.04],
            [-0.24, 0.04, 0.17, 0.44, 0.05],
            [-0.12, 0.0, 0.1, 0.46, 0.05],
            [0.1, -0.02, 0.05, 0.46, 0.04],
            [0.32, -0.01, 0.06, 0.34, 0.03],
            [0.48, 0.01, 0.06, 0.2, 0.03],
          ],
          8,
        );
        for (const z of [-1, 1])
          pipe(
            B,
            'red',
            [
              V(X(-0.5), y + 0.11, z * w * 0.37),
              V(X(-0.2), y + 0.1, z * w * 0.455),
              V(X(0.1), y + 0.015, z * w * 0.465),
              V(X(0.34), y + 0.03, z * w * 0.33),
            ],
            0.006,
          );
      }
      if (d == 5) {
        cq(
          'leather',
          [
            [-0.72, 0.16, 0.24, 0.26, 0.04],
            [-0.5, 0.06, 0.17, 0.42, 0.05],
            [-0.2, 0.0, 0.11, 0.45, 0.05],
            [0.2, -0.01, 0.09, 0.44, 0.05],
            [0.48, 0.01, 0.07, 0.24, 0.03],
          ],
          8,
        );
        pipe(
          B,
          'chrome',
          [
            V(X(-0.4), yc - 0.02, -w * 0.42),
            V(X(-0.66), y + 0.2, -w * 0.42),
            V(X(-0.76), y + 0.62, -w * 0.34),
            V(X(-0.78), y + 0.7, 0),
            V(X(-0.76), y + 0.62, w * 0.34),
            V(X(-0.66), y + 0.2, w * 0.42),
            V(X(-0.4), yc - 0.02, w * 0.42),
          ],
          0.013,
        );
      }
      if (d == 6) {
        cq(
          'leather',
          [
            [-0.5, 0.0, 0.13, 0.54, 0.05],
            [-0.24, 0.0, 0.16, 0.58, 0.06],
            [-0.14, 0.0, 0.1, 0.56, 0.06],
            [0.14, -0.01, 0.1, 0.54, 0.06],
            [0.46, 0.0, 0.07, 0.3, 0.03],
          ],
          7,
        );
        coque(
          B,
          'leather',
          [
            [X(-0.58), y + 0.14, y + 0.5, w * 0.42, 0.08, 0.04],
            [X(-0.5), y + 0.1, y + 0.52, w * 0.5, 0.09, 0.04],
            [X(-0.44), y + 0.14, y + 0.46, w * 0.44, 0.07, 0.04],
          ],
          5,
        );
        for (const z of [-1, 1]) {
          bar(B, 'chrome', V(X(-0.5), yc - 0.02, z * w * 0.3), V(X(-0.56), y + 0.3, z * w * 0.3), 0.014);
          for (const u of [-0.3, -0.06, 0.12]) ball(B, 'gold', X(u), y + 0.06, z * w * 0.565, 0.012, 0.012, 0.008);
        }
      }
      if (d == 7) {
        cq(
          C,
          [
            [-0.56, 0.02, 0.1, 0.2, 0.03],
            [-0.4, 0.0, 0.07, 0.4, 0.03],
            [0.1, -0.01, 0.035, 0.42, 0.02],
            [0.46, -0.01, 0.03, 0.24, 0.02],
          ],
          6,
        );
        cq(
          'rubber',
          [
            [-0.34, 0.06, 0.09, 0.34, 0.01, 0.01],
            [0.1, 0.03, 0.058, 0.36, 0.01, 0.01],
            [0.4, 0.025, 0.045, 0.2, 0.01, 0.01],
          ],
          4,
        );
      }
      if (d == 8) {
        cq(
          'leather',
          [
            [-0.5, 0.0, 0.11, 0.44, 0.04],
            [-0.1, -0.005, 0.1, 0.48, 0.045],
            [0.24, -0.005, 0.08, 0.42, 0.04],
            [0.46, 0.0, 0.055, 0.24, 0.03],
          ],
          6,
        );
        for (let i = 0; i < 6; i++)
          for (let j = -1; j < 2; j++) {
            const u = -0.42 + i * 0.13 + (j ? 0 : 0.065),
              k = (0.44 - Math.max(0, u) * 0.4) * w * 0.62;
            ball(B, 'gold', X(u), y + 0.106 - Math.max(0, u + 0.1) * 0.07 - Math.abs(j) * 0.004, j * k, 0.011, 0.008, 0.011);
          }
        for (const a of [-1, 1])
          for (let i = 0; i < 6; i++) {
            const u = -0.4 + i * 0.14;
            bar(
              B,
              'dark',
              V(X(u - 0.07), y + 0.102 - Math.max(0, u) * 0.08, -a * w * 0.27),
              V(X(u + 0.07), y + 0.1 - Math.max(0, u) * 0.09, a * w * 0.27),
              0.0035,
            );
          }
      }
      if (d == 9) {
        cq(
          'leather',
          [
            [-0.1, 0.02, 0.08, 0.4, 0.04],
            [0.12, 0.0, 0.07, 0.44, 0.04],
            [0.46, 0.0, 0.05, 0.26, 0.03],
          ],
          6,
        );
        cq(
          C,
          [
            [-0.62, 0.16, 0.24, 0.14, 0.03],
            [-0.4, 0.04, 0.22, 0.32, 0.05],
            [-0.12, -0.02, 0.1, 0.42, 0.04],
          ],
          6,
        );
        cq(
          'leather',
          [
            [-0.5, 0.225, 0.29, 0.2, 0.03],
            [-0.34, 0.2, 0.28, 0.27, 0.03],
            [-0.2, 0.16, 0.22, 0.24, 0.03],
          ],
          5,
        );
      }
    });
  }
  /* la tête : x, y le centre du phare d'origine, q sa taille */
  /* ---------- têtes de sport ----------
     une vraie tête de fourche : cinq coupes, de la bulle au museau, tendues en une seule peau. Les optiques, les prises d'air
     et les filets sont découpés dans cette peau, donc ils suivent toujours sa forme */
  const SPO = {
    6: { n: 1, b: 1, w: 0.92, f: 'fente' },
    11: { n: 1, b: 1.05, w: 1, f: 'large', air: 1 },
    12: { n: 0.62, b: 1.1, w: 1.06, f: 'ronds' },
    13: { n: 0.9, b: 1.32, w: 1.02, f: 'rien', air: 2 },
    14: { n: 0.66, b: 0, w: 0.8, f: 'deux', p: 0.72 },
    15: { n: 1.16, b: 0.9, w: 0.98, f: 'led', ail: 1 },
  };
  function sport9(B, C, x, y, k, q) {
    const N = q.n,
      W = q.w,
      p = q.p || 1,
      R = [
        [-0.34, [-0.27, 0.285], [-0.1, 0.305], [0.05, 0.28], [0.16, 0.2], [0.21, 0.14]],
        [-0.1, [-0.3, 0.17], [-0.14, 0.27], [0.03, 0.285], [0.165, 0.165], [0.23, 0.095]],
        [0.1, [-0.285, 0.08], [-0.18, 0.2], [-0.045, 0.255], [0.09, 0.125], [0.15, 0.055]],
        [0.1 + 0.2 * N, [-0.24, 0.035], [-0.185, 0.1], [-0.11, 0.165], [-0.015, 0.085], [0.025, 0.032]],
        [0.1 + 0.34 * N, [-0.19, 0.012], [-0.165, 0.032], [-0.14, 0.04], [-0.11, 0.03], [-0.1, 0.012]],
      ];
    if (q.f == 'ronds') {
      R[3] = [0.22, [-0.24, 0.13], [-0.14, 0.215], [-0.01, 0.215], [0.09, 0.16], [0.125, 0.07]];
      R[4] = [0.31, [-0.19, 0.12], [-0.12, 0.185], [-0.03, 0.19], [0.035, 0.15], [0.05, 0.06]];
    }
    if (q.f == 'deux') {
      R[3] = [0.24, [-0.22, 0.075], [-0.15, 0.15], [-0.03, 0.165], [0.06, 0.12], [0.1, 0.05]];
      R[4] = [0.34, [-0.17, 0.02], [-0.13, 0.055], [-0.08, 0.065], [-0.02, 0.045], [0.0, 0.016]];
    }
    const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))),
      li = (L, t) => {
        const i = Math.min(3, Math.max(0, Math.floor(t))),
          g = (j) => (j < 0 ? 2 * L[0] - L[1] : j > 4 ? 2 * L[4] - L[3] : L[j]);
        return cr(g(i - 1), g(i), g(i + 1), g(i + 2), t - i);
      },
      ld = (L, t) => {
        const i = Math.min(3, Math.max(0, Math.floor(t)));
        return L[i] + (L[i + 1] - L[i]) * (t - i);
      },
      S = (u, v) => [
        li(
          R.map((r) => r[0]),
          u,
        ) * p,
        li(
          R.map((r) =>
            ld(
              [1, 2, 3, 4, 5].map((j) => r[j][0]),
              v,
            ),
          ),
          u,
        ) *
          p +
          (1 - p) * 0.06,
        Math.max(
          0.004,
          li(
            R.map((r) =>
              (q.f == 'ronds' ? li : ld)(
                [1, 2, 3, 4, 5].map((j) => r[j][1]),
                v,
              ),
            ),
            u,
          ),
        ) *
          W *
          p,
      ],
      /* le point de la peau, décollé de e vers l'extérieur */
      Q = (u, v, e = 0) => {
        const a = S(u, v);
        if (!e) return a;
        const h = 0.04,
          b = S(Math.min(4, u + h), v),
          b0 = S(Math.max(0, u - h), v),
          c = S(u, Math.min(4, v + h)),
          c0 = S(u, Math.max(0, v - h)),
          U = V(b[0] - b0[0], b[1] - b0[1], b[2] - b0[2]),
          Vv = V(c[0] - c0[0], c[1] - c0[1], c[2] - c0[2]),
          n = U.cross(Vv).normalize();
        if (n.z < 0) n.negate();
        return [a[0] + n.x * e, a[1] + n.y * e, a[2] + n.z * e];
      },
      poser = (m, P, lisse) => {
        const o = new THREE.BufferGeometry();
        o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
        if (lisse) smooth(o);
        else o.computeVertexNormals();
        put(B, m, o);
      },
      M = (a, z) => [x + a[0] * k, y + a[1] * k, z * a[2] * k],
      /* un morceau de peau entre quatre coins (u, v) : le même sert à la coque et aux optiques */
      peau = (m, A, e = 0, nu = 4, nv = 3, dos = 0) => {
        for (const z of [-1, 1]) {
          const P = [],
            pt = (i, j) => {
              const a = i / nu,
                b = j / nv,
                f = (w) => (A[0][w] * (1 - a) + A[1][w] * a) * (1 - b) + (A[3][w] * (1 - a) + A[2][w] * a) * b;
              return M(Q(f(0), f(1), e), z);
            };
          for (let i = 0; i < nu; i++)
            for (let j = 0; j < nv; j++) {
              const a = pt(i, j),
                b = pt(i + 1, j),
                c = pt(i + 1, j + 1),
                d = pt(i, j + 1);
              for (const t of z > 0 != !!dos ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) P.push(...t);
            }
          poser(m, P, nu > 8);
        }
      },
      tout = [
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
      ],
      fil = (m, L, r, e = 0.004) => {
        for (const z of [-1, 1])
          pipe(
            B,
            m,
            L.map(([u, v]) => V(...M(Q(u, v, e), z))),
            r * k,
          );
      };
    /* chaque pan est lissé dans sa longueur, et les quatre arêtes restent vives */
    if (q.f == 'ronds') peau(C, tout, 0, 20, 14);
    else
      for (let i = 0; i < 4; i++)
        peau(
          C,
          [
            [0, i],
            [4, i],
            [4, i + 1],
            [0, i + 1],
          ],
          0,
          20,
          1,
        );
    /* le bout du nez est fermé */
    {
      const P = [],
        L = Array.from({ length: 9 }, (_, i) => S(4, i / 2)),
        c = [L[4][0] + (q.f == 'ronds' ? 0.004 : 0.012) * p, (L[0][1] + L[8][1]) / 2, 0];
      const T8 = [...L.map((a) => M(a, 1)), ...[...L].reverse().map((a) => M(a, -1))];
      for (let i = 0; i < T8.length; i++) P.push(...M(c, 1), ...T8[(i + 1) % T8.length], ...T8[i]);
      poser(q.f == 'ronds' ? 'dark' : C, P, 0);
    }
    peau('dark', tout, -0.008, 12, 8, 1);
    /* le dessus entre les deux flancs, et le dessous du museau */
    for (const [v, m, u0, h] of [
      [4, C, 0.9, 0.012],
      [0, 'dark', 1.7, -0.004],
    ]) {
      const P = [];
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 6; j++) {
          const g = (a, b) => {
              const u = u0 + ((4 - u0) * (i + a)) / 12,
                w = -1 + (2 * (j + b)) / 6,
                o = S(u, v);
              return [x + o[0] * k, y + (o[1] + h * (1 - w * w) * (1 - ((u - u0) / (4 - u0)) ** 6)) * k, w * o[2] * k];
            },
            [a, b, c, d] = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)];
          for (const t of v ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) P.push(...t);
        }
      poser(m, P, 1);
    }
    fil(
      C,
      Array.from({ length: 13 }, (_, i) => [0, i / 3]),
      0.008,
      0,
    );
    fil(
      'dark',
      Array.from({ length: 9 }, (_, i) => [i / 2, 0]),
      0.007,
      0,
    );
    /* les optiques */
    const oeil = (A, bord = 0.16) => {
      const cu = (A[0][0] + A[1][0] + A[2][0] + A[3][0]) / 4,
        cv = (A[0][1] + A[1][1] + A[2][1] + A[3][1]) / 4;
      peau(
        'dark',
        A.map(([u, v]) => [Math.min(3.95, cu + (u - cu) * (1 + bord)), cv + (v - cv) * (1 + bord * 2)]),
        0.006,
        8,
        10,
      );
      peau('glass', A, 0.011, 8, 10);
    };
    if (q.f == 'fente') {
      oeil([
        [1.9, 1.85],
        [3.7, 1.35],
        [3.55, 1.95],
        [1.6, 2.6],
      ]);
      fil(
        'led',
        [
          [1.5, 2.78],
          [2.5, 2.42],
          [3.62, 2.06],
        ],
        0.006,
        0.012,
      );
    }
    if (q.f == 'large') {
      oeil([
        [2.1, 1.35],
        [3.55, 1.15],
        [3.5, 2.1],
        [1.6, 2.75],
      ]);
      fil(
        'led',
        [
          [1.5, 2.95],
          [2.5, 2.6],
          [3.62, 2.2],
          [3.68, 1.1],
        ],
        0.007,
        0.014,
      );
      /* la bouche, entre les deux yeux */
      peau(
        'dark',
        [
          [2.5, 0.25],
          [3.9, 0.2],
          [3.9, 0.95],
          [2.7, 0.85],
        ],
        0.006,
        5,
        2,
      );
    }
    if (q.f == 'ronds') {
      for (const z of [-1, 1]) {
        const c = [x + 0.318 * k, y - 0.07 * k, z * 0.092 * W * k];
        cyl(B, 'chrome', 0.086 * k, 0.03 * k, T(c[0], c[1], c[2], 0, 0, H), 0.086 * k, 30);
        cyl(B, 'glass', 0.075 * k, 0.04 * k, T(c[0] + 0.004 * k, c[1], c[2], 0, 0, H), 0.075 * k, 30);
      }
    }
    if (q.f == 'deux') {
      oeil([
        [2.1, 2.35],
        [3.6, 2.0],
        [3.6, 2.75],
        [1.9, 3.25],
      ]);
      oeil([
        [2.3, 1.25],
        [3.55, 1.1],
        [3.6, 1.65],
        [2.2, 1.85],
      ]);
      /* une petite casquette fumée à la place de la bulle */
      bulle(B, T(x - 0.02 * k, y + 0.2 * k, 0, 0, 0, 0.85), 0.26 * k, 0.15 * k, 0.06 * k, 0.7, 'glassd');
    }
    if (q.f == 'led') {
      peau(
        'frmc',
        [
          [1.2, 0.05],
          [3.9, 0.05],
          [3.9, 1.5],
          [1.5, 1.25],
        ],
        0.007,
        8,
        10,
      );
      oeil(
        [
          [1.5, 2.5],
          [3.5, 1.75],
          [3.55, 2.1],
          [1.35, 2.95],
        ],
        0.1,
      );
      fil(
        'led',
        [
          [1.35, 2.3],
          [2.3, 1.95],
          [3.4, 1.55],
          [2.6, 1.15],
          [1.9, 1.0],
        ],
        0.008,
        0.012,
      );
    }
    if (q.f == 'rien') {
      /* une machine de course n'a pas de phares : un fond blanc pour le numéro */
      peau(
        'white',
        [
          [1.6, 1.6],
          [3.3, 1.35],
          [3.45, 2.9],
          [1.5, 3.6],
        ],
        0.008,
        8,
        14,
      );
      const P = [];
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++) {
          const g = (a, b) => {
              const u = 2 + (1.6 * (i + a)) / 6,
                w = -1 + (2 * (j + b)) / 6,
                o = S(u, 4);
              return [x + o[0] * k, y + (o[1] + 0.006 + 0.012 * (1 - w * w)) * k, w * o[2] * k];
            },
            [a, b, c, d] = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)];
          P.push(...a, ...c, ...b, ...a, ...d, ...c);
        }
      poser('white', P, 1);
    }
    /* les prises d'air forcées */
    if (q.air > 1)
      for (const z of [-1, 1]) {
        const c = M(Q(3.1, 0.6, 0.002), z);
        ball(B, 'dark', c[0], c[1], c[2], (q.air > 1 ? 0.06 : 0.035) * k, (q.air > 1 ? 0.038 : 0.026) * k, (q.air > 1 ? 0.03 : 0.018) * k);
      }
    /* les ailerons : deux lames et une joue de chaque côté */
    if (q.ail)
      for (const z of [-1, 1]) {
        const a = M(Q(1.3, 1.6, 0), z),
          b = M(Q(1.5, 0.55, 0), z);
        for (const c of [a, b]) box(B, 'frmc', 0.13 * k, 0.012 * k, 0.12 * k, T(c[0], c[1], c[2] + z * 0.05 * k, z * 0.16, 0, 0.14), 0.005);
        box(
          B,
          C,
          0.15 * k,
          Math.abs(a[1] - b[1]) + 0.05 * k,
          0.012 * k,
          T((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(Math.abs(a[2]), Math.abs(b[2])) * z + z * 0.105 * k, 0, 0, 0.1),
          0.004,
        );
      }
    /* la bulle part du museau et couvre le tableau de bord */
    if (q.b) {
      const L = [
          [0.15, 0.158, 0.088, 0.012],
          [0.03, 0.235 + 0.03 * q.b, 0.15, 0.05],
          [-0.12, 0.24 + 0.14 * q.b, 0.19, 0.13],
          [-0.25, 0.25 + 0.2 * q.b, 0.17, 0.2],
        ],
        P = [],
        g = (i, t) => {
          const f = (w) => {
            const u = Math.min(2.999, i),
              n = Math.floor(u),
              G = (j) => (j < 0 ? 2 * L[0][w] - L[1][w] : j > 3 ? 2 * L[3][w] - L[2][w] : L[j][w]);
            return cr(G(n - 1), G(n), G(n + 1), G(n + 2), u - n);
          };
          return [x + (f(0) - 0.07 * t * t) * k, y + (f(1) - f(3) * Math.abs(t) ** 2.4) * k, f(2) * W * t * k];
        };
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 12; j++) {
          const h = (a, b) => g((i + a) / 3, -1 + (2 * (j + b)) / 12),
            [a, b, c, d] = [h(0, 0), h(1, 0), h(1, 1), h(0, 1)];
          P.push(...a, ...b, ...c, ...a, ...c, ...d);
        }
      poser('verre', P, 1);
      pipe(
        B,
        'dark',
        Array.from({ length: 13 }, (_, i) => V(...g(3, -1 + i / 6))),
        0.006 * k,
      );
      box(B, 'dark', 0.05 * k, 0.1 * k, 0.2 * k, T(x - 0.16 * k, y + 0.17 * k, 0, 0, 0, -0.5), 0.012);
    }
  }
  function tete9(B, C, s, x, y, q, d) {
    neutre(() => {
      if (SPO[d]) {
        bar(B, 'dark', V(x - 0.24 * (q / 0.165), y, 0), V(x + 0.05 * (q / 0.165), y, 0), 0.03 * (q / 0.165));
        return sport9(B, C, x, y, q / 0.165, SPO[d]);
      }
      const k = q / 0.165,
        X = (v) => x + v * k,
        Y = (v) => y + v * k,
        lamp = (a, b, z, r, m = 'chrome') => {
          ball(B, m, X(a) - r * 0.62, Y(b), z * k, r * 0.62, r, r);
          cyl(B, 'glass', r * 0.92, r * 0.28, T(X(a) + r * 0.36, Y(b), z * k, 0, 0, H));
        },
        cq = (r, S, n = 6, m) =>
          coque(
            B,
            r,
            S.map(([a, b, c, w, rt = 0.05, rb = 0.05, e = 0]) => [X(a), Y(b), Y(c), w * k, rt * k, rb * k, e]),
            n,
            m,
          ),
        tige = () => bar(B, 'dark', V(X(-0.22), Y(0.02), 0), V(X(-0.02), Y(0), 0), 0.03 * k);
      tige();
      if (d == 1) {
        cq(
          C,
          [
            [-0.34, -0.12, 0.3, 0.27, 0.12, 0.08],
            [-0.12, -0.2, 0.28, 0.27, 0.16, 0.12],
            [0.1, -0.2, 0.2, 0.2, 0.14, 0.14],
            [0.18, -0.16, 0.14, 0.15, 0.1, 0.1],
          ],
          7,
        );
        lamp(0.2, -0.01, 0, 0.135 * k);
        bulle(B, T(X(-0.02), Y(0.23), 0, 0, 0, 0.78), 0.4 * k, 0.24 * k, 0.12 * k, 0.62);
        feu(B, s, X(0.2), y, q * 0.8);
      }
      if (d == 2) {
        lamp(0, 0, 0, 0.15 * k);
        cq(
          C,
          [
            [-0.16, 0.1, 0.2, 0.17, 0.04, 0.02],
            [0.02, 0.13, 0.22, 0.18, 0.05, 0.02],
            [0.16, 0.13, 0.17, 0.15, 0.02, 0.02],
          ],
          6,
        );
        bulle(B, T(X(-0.02), Y(0.2), 0, 0, 0, 0.7), 0.28 * k, 0.12 * k, 0.06 * k, 0.66, 'glassd');
        for (const z of [-1, 1]) bar(B, 'dark', V(X(-0.02), Y(0.13), z * 0.15 * k), V(X(-0.02), Y(0.02), z * 0.14 * k), 0.01 * k);
        feu(B, s, X(0.13), y, q * 0.85);
      }
      if (d == 3) {
        box(B, 'dark', 0.07 * k, 0.22 * k, 0.42 * k, T(X(-0.05), y, 0), 0.02 * k);
        for (const z of [-1, 1]) {
          lamp(0.0, 0, z * 0.11, 0.095 * k);
          feu(B, s, X(0.09), y, q * 0.5);
        }
        for (let i = 0; i < 4; i++) box(B, 'steel', 0.02 * k, 0.012 * k, 0.44 * k, T(X(-0.0), Y(-0.085 + i * 0.057), 0), 0.003);
      }
      if (d == 4) {
        box(B, C, 0.14 * k, 0.27 * k, 0.33 * k, T(X(-0.04), y, 0), 0.035 * k);
        box(B, 'glass', 0.03 * k, 0.19 * k, 0.25 * k, T(X(0.035), y, 0), 0.012 * k);
        for (const z of [-1, 1]) box(B, 'led', 0.02 * k, 0.2 * k, 0.012 * k, T(X(0.045), y, z * 0.128 * k), 0.003);
        for (const e of [-1, 1]) box(B, 'led', 0.02 * k, 0.012 * k, 0.256 * k, T(X(0.045), Y(e * 0.1), 0), 0.003);
      }
      if (d == 5) {
        cq(
          C,
          [
            [-0.1, 0.1, 0.34, 0.19, 0.04, 0.04],
            [0.0, -0.02, 0.3, 0.19, 0.05, 0.05],
            [0.08, -0.18, 0.08, 0.15, 0.04, 0.04],
          ],
          4,
        );
        pan(
          B,
          'white',
          [
            [-0.17 * k, 0.13 * k],
            [-0.13 * k, 0.3 * k],
            [0.13 * k, 0.3 * k],
            [0.17 * k, 0.13 * k],
            [0.12 * k, -0.02 * k],
            [-0.12 * k, -0.02 * k],
          ],
          0.012,
          T(X(0.075), Y(0.0), 0, 0, H, 0).multiply(T(0, 0, 0, 0.22)),
          0.003,
        );
        lamp(0.1, -0.12, 0, 0.07 * k);
        feu(B, s, X(0.17), Y(-0.12), q * 0.4);
      }
      if (d == 7) {
        cyl(B, 'dark', 0.17 * k, 0.09 * k, T(X(-0.02), y, 0, 0, 0, H), 0.15 * k, 34);
        cyl(B, 'glassd', 0.15 * k, 0.02 * k, T(X(0.03), y, 0, 0, 0, H), 0.15 * k, 34);
        tor(B, 'led', 0.135 * k, 0.012 * k, T(X(0.045), y, 0, 0, H));
        ball(B, 'glass', X(0.03), y, 0, 0.03 * k, 0.05 * k, 0.05 * k);
      }
      if (d == 8) {
        cq(
          C,
          [
            [-0.2, -0.2, 0.24, 0.44, 0.1, 0.1],
            [-0.04, -0.24, 0.26, 0.4, 0.12, 0.12],
            [0.12, -0.2, 0.2, 0.26, 0.12, 0.12],
            [0.18, -0.16, 0.16, 0.18, 0.1, 0.1],
          ],
          7,
        );
        lamp(0.2, 0, 0, 0.13 * k);
        for (const z of [-1, 1]) lamp(0.03, -0.08, z * 0.3, 0.055 * k);
        bulle(B, T(X(-0.06), Y(0.23), 0, 0, 0, 0.5), 0.66 * k, 0.42 * k, 0.16 * k, 0.74);
        feu(B, s, X(0.24), y, q * 0.75);
      }
      if (d == 9) {
        const g = 'gold';
        cyl(B, g, 0.11 * k, 0.03 * k, T(X(0), Y(-0.13), 0), 0.12 * k, 6);
        cyl(B, 'glass', 0.095 * k, 0.2 * k, T(X(0), Y(-0.02), 0), 0.095 * k, 6);
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3;
          bar(
            B,
            g,
            V(X(0) + Math.sin(a) * 0.1 * k, Y(-0.13), Math.cos(a) * 0.1 * k),
            V(X(0) + Math.sin(a) * 0.1 * k, Y(0.09), Math.cos(a) * 0.1 * k),
            0.009 * k,
          );
        }
        cyl(B, g, 0.125 * k, 0.07 * k, T(X(0), Y(0.115), 0), 0.04 * k, 6);
        ball(B, g, X(0), Y(0.17), 0, 0.025 * k, 0.035 * k, 0.025 * k);
        tor(B, g, 0.03 * k, 0.007 * k, T(X(0), Y(0.215), 0));
      }
      if (d == 10) {
        for (let i = 0; i < 5; i++) {
          const f = 1 - Math.abs(i - 1.6) * 0.13;
          box(B, i % 2 ? 'dark' : C, 0.2 * k * f, 0.058 * k, 0.36 * k * f, T(X(-0.05 + i * 0.012), Y(0.15 - i * 0.07), 0, 0, 0, -0.18), 0.01 * k);
        }
        for (const z of [-1, 1]) box(B, 'glass', 0.03 * k, 0.03 * k, 0.1 * k, T(X(0.065), Y(0.075), z * 0.085 * k, 0, 0, -0.18), 0.006 * k);
        box(B, 'led', 0.02 * k, 0.01 * k, 0.28 * k, T(X(0.08), Y(-0.063), 0), 0.003);
      }
    });
  }
  function flanc9(B, C, x, y, z0, w, h, d) {
    neutre(() => {
      box(B, 'dark', w * 0.7, h * 0.6, z0 * 1.5, T(x, y, 0), 0.02);
      for (const e of [-1, 1]) {
        const M = T(x, y, e * z0),
          P = (r, L, t, b = 0.004) =>
            pan(
              B,
              r,
              L.map(([a, c]) => [a * w, c * h]),
              t,
              M,
              b,
            ),
          att = (L) => {
            for (const [a, c] of L) {
              bar(B, 'dark', V(x + a * w, y + c * h, e * z0 * 0.3), V(x + a * w, y + c * h, e * z0), 0.01);
            }
          };
        if (d == 1) {
          const E = Array.from({ length: 26 }, (_, i) => [Math.cos((i * PI) / 13) * 0.46, Math.sin((i * PI) / 13) * 0.52]);
          P(
            'dark',
            E.map(([a, c]) => [a * 1.05, c * 1.06]),
            0.012,
          );
          P('white', E, 0.02);
          att([
            [-0.3, 0],
            [0.3, 0],
          ]);
        }
        if (d == 2) {
          const h9 = new THREE.Shape(
            [
              [-0.5, 0.5],
              [0.46, 0.42],
              [0.1, -0.55],
              [-0.12, -0.55],
            ].map((q) => new THREE.Vector2(q[0] * w, q[1] * h)),
          );
          for (const [a, c, r] of [
            [-0.28, 0.26, 0.09],
            [-0.02, 0.24, 0.1],
            [0.24, 0.24, 0.08],
            [-0.12, -0.06, 0.08],
            [0.1, -0.08, 0.075],
            [0, -0.34, 0.06],
          ]) {
            const o = new THREE.Path();
            o.absarc(a * w, c * h, r * w, 0, PI * 2);
            h9.holes.push(o);
          }
          const g = new THREE.ExtrudeGeometry(h9, { depth: 0.012, bevelEnabled: false, curveSegments: 10 });
          g.translate(0, 0, -0.006);
          put(B, 'alu', g, M);
          att([
            [-0.4, 0.4],
            [0.36, 0.36],
            [0, -0.46],
          ]);
        }
        if (d == 3) {
          P(
            C,
            [
              [-0.5, -0.42],
              [-0.46, 0.46],
              [0.46, 0.5],
              [0.5, -0.3],
              [0.3, -0.5],
            ],
            0.022,
            0.006,
          );
          for (let i = 0; i < 6; i++)
            box(B, 'dark', w * 0.6, 0.018, 0.014, M.clone().multiply(T(-0.02 * w, (0.3 - i * 0.13) * h, e * 0.012, e * 0.5, 0, 0.04)), 0.003);
          att([
            [-0.36, 0.3],
            [0.36, 0.3],
            [0, -0.36],
          ]);
        }
        if (d == 4) {
          P(
            'frmc',
            [
              [-0.54, 0.1],
              [-0.4, 0.5],
              [0.3, 0.46],
              [0.54, 0.1],
              [0.2, -0.5],
              [-0.3, -0.4],
            ],
            0.016,
            0.004,
          );
          P(
            C,
            [
              [-0.46, 0.1],
              [-0.36, 0.22],
              [0.4, 0.18],
              [0.5, 0.1],
            ],
            0.022,
            0.003,
          );
          att([
            [-0.36, 0.3],
            [0.3, 0.26],
            [0, -0.3],
          ]);
        }
        if (d == 5) {
          P(
            C,
            [
              [-0.5, -0.3],
              [-0.5, 0.3],
              [0.1, 0.44],
              [0.1, -0.44],
            ],
            0.02,
            0.005,
          );
          coque(
            B,
            C,
            [
              [x - w * 0.1, y - h * 0.16, y + h * 0.16, 0.012, 0.01, 0.01],
              [x + w * 0.24, y - h * 0.32, y + h * 0.32, 0.045, 0.03, 0.03],
              [x + w * 0.5, y - h * 0.4, y + h * 0.4, 0.062, 0.03, 0.03],
            ],
            6,
            T(0, 0, e * (z0 + 0.03)),
          );
          box(B, 'dark', 0.012, h * 0.66, 0.1, T(x + w * 0.503, y, e * (z0 + 0.03)), 0.02);
          att([
            [-0.36, 0],
            [0, 0],
          ]);
        }
        if (d == 6) {
          P(
            'leather',
            [
              [-0.48, -0.44],
              [-0.5, 0.4],
              [-0.4, 0.5],
              [0.4, 0.5],
              [0.5, 0.4],
              [0.48, -0.44],
            ],
            0.034,
            0.012,
          );
          for (const a of [-0.24, 0.24]) {
            box(B, 'dark', w * 0.07, h * 1.04, 0.01, M.clone().multiply(T(a * w, 0, e * 0.02)), 0.002);
            tor(B, 'chrome', w * 0.055, 0.005, M.clone().multiply(T(a * w, -0.12 * h, e * 0.028)));
          }
          att([
            [-0.36, 0.3],
            [0.36, 0.3],
          ]);
        }
        if (d == 7) {
          const q = (a, c) => V(x + a * w, y + c * h, e * z0);
          const N = [
            [-0.5, 0.46],
            [0.5, 0.46],
            [0.34, -0.5],
            [-0.34, -0.5],
          ];
          for (let i = 0; i < 4; i++) bar(B, 'steel', q(...N[i]), q(...N[(i + 1) % 4]), 0.013);
          for (const [a, b] of [
            [
              [-0.5, 0.46],
              [0, -0.5],
            ],
            [
              [0, -0.5],
              [0.5, 0.46],
            ],
            [
              [-0.42, 0],
              [0.42, 0],
            ],
            [
              [0, 0.46],
              [-0.34, -0.5],
            ],
            [
              [0, 0.46],
              [0.34, -0.5],
            ],
          ])
            bar(B, 'steel', q(...a), q(...b), 0.009);
          att([
            [-0.5, 0.46],
            [0.5, 0.46],
            [0.34, -0.5],
            [-0.34, -0.5],
          ]);
        }
        if (d == 8) {
          box(B, 'body2', w * 0.56, h * 0.5, z0 * 1.4, T(x - w * 0.04, y, 0), 0.015);
          pipe(
            B,
            'red',
            [
              V(x + w * 0.2, y + h * 0.2, e * z0 * 0.72),
              V(x + w * 0.32, y + h * 0.1, e * z0 * 0.9),
              V(x + w * 0.3, y - h * 0.3, e * z0 * 0.6),
              V(x + w * 0.1, y - h * 0.4, e * z0 * 0.4),
            ],
            0.009,
          );
          pipe(
            B,
            'dark',
            [V(x - w * 0.2, y + h * 0.25, e * z0 * 0.72), V(x - w * 0.36, y, e * z0 * 0.85), V(x - w * 0.2, y - h * 0.32, e * z0 * 0.5)],
            0.009,
          );
        }
      }
    });
  }
  /* l'arrière : x, y le bout du cadre ; w sa largeur ; xs, ys l'arrière de la selle */
  function queue9b(B, C, s, x, y, w, xs, ys, d) {
    neutre(() => {
      const feuR = (a, b, r) => {
          cyl(B, 'chrome', r, 0.04, T(a, b, 0, 0, 0, H), r, 24);
          ball(B, 'lampr', a - 0.024, b, 0, 0.02, r * 0.82, r * 0.82);
        },
        pl = (a, b) => {
          box(B, 'dark', 0.02, 0.16, 0.22, T(a, b, 0, 0, 0, 0.16), 0.004);
          box(B, 'white', 0.012, 0.12, 0.19, T(a - 0.012, b, 0, 0, 0, 0.16), 0.003);
        },
        bras = (a, b) => {
          for (const z of [-1, 1]) bar(B, 'dark', V(x + 0.12, y, z * w * 0.5), V(a, b, z * w * 0.3), 0.013);
        };
      if (d == 1) {
        coque(
          B,
          C,
          [
            [x - 0.38, ys - 0.04, ys + 0.06, w * 0.16, 0.03, 0.03],
            [x - 0.2, y + 0.02, ys + 0.16, w * 0.62, 0.08, 0.05],
            [x + 0.04, y - 0.02, ys + 0.17, w * 0.84, 0.09, 0.05],
            [xs, y + 0.02, ys + 0.07, w * 0.74, 0.05, 0.04],
          ],
          7,
        );
        cyl(B, 'white', 0.075, 0.01, T(x - 0.14, ys + 0.165, 0, 0, 0, 0.3), 0.075, 26);
        feuR(x - 0.37, ys + 0.01, 0.032);
      }
      if (d == 2) {
        coque(
          B,
          'dark',
          [
            [x - 0.14, y - 0.03, y + 0.05, w * 0.3, 0.02, 0.02],
            [x + 0.12, y - 0.04, y + 0.06, w * 0.5, 0.02, 0.02],
          ],
          3,
        );
        feuR(x - 0.17, y + 0.01, 0.075);
        pl(x - 0.16, y - 0.17);
        bar(B, 'dark', V(x - 0.1, y - 0.02, 0), V(x - 0.14, y - 0.14, 0), 0.012);
      }
      if (d == 3) {
        coque(
          B,
          C,
          [
            [x - 0.52, ys + 0.26, ys + 0.3, w * 0.12, 0.01, 0.01],
            [x - 0.3, ys + 0.1, ys + 0.24, w * 0.4, 0.03, 0.03],
            [x - 0.04, y + 0.02, ys + 0.15, w * 0.66, 0.05, 0.04],
            [xs, y + 0.02, ys + 0.06, w * 0.7, 0.04, 0.04],
          ],
          1,
        );
        box(B, 'ledr', 0.02, 0.016, w * 0.5, T(x - 0.47, ys + 0.245, 0, 0, 0, 0.2), 0.004);
        for (const z of [-1, 1]) box(B, 'ledr', 0.2, 0.012, 0.012, T(x - 0.36, ys + 0.17, z * w * 0.3, 0, z * -0.3, -0.4), 0.003);
        pl(x - 0.3, y - 0.06);
        bar(B, 'dark', V(x - 0.1, y, 0), V(x - 0.29, y - 0.02, 0), 0.013);
      }
      if (d == 4) {
        pipe(
          B,
          'chrome',
          [
            V(x + 0.24, y, -w * 0.6),
            V(x - 0.06, y + 0.1, -w * 0.6),
            V(x - 0.2, y + 0.62, -w * 0.46),
            V(x - 0.22, y + 0.78, 0),
            V(x - 0.2, y + 0.62, w * 0.46),
            V(x - 0.06, y + 0.1, w * 0.6),
            V(x + 0.24, y, w * 0.6),
          ],
          0.016,
        );
        box(B, 'leather', 0.06, 0.22, w * 0.7, T(x - 0.15, y + 0.58, 0, 0, 0, 0.2), 0.03);
        bras(x - 0.22, y - 0.04);
        feuR(x - 0.24, y - 0.02, 0.045);
      }
      if (d == 5) {
        for (const z of [-1, 1]) {
          const Z = z * w * 0.62;
          cyl(B, 'chrome', 0.075, 0.34, T(x - 0.1, y + 0.03, Z, 0, 0, H), 0.035, 26);
          cyl(B, 'lampr', 0.062, 0.03, T(x - 0.275, y + 0.03, Z, 0, 0, H), 0.062, 24);
          ball(B, 'lampr', x - 0.3, y + 0.03, Z, 0.06, 0.035, 0.035);
          tor(B, 'chrome', 0.072, 0.01, T(x - 0.27, y + 0.03, Z, 0, H));
          bar(B, 'dark', V(x + 0.06, y, z * w * 0.4), V(x - 0.02, y + 0.03, Z), 0.014);
        }
        pl(x - 0.2, y - 0.12);
        bar(B, 'dark', V(x + 0.1, y, 0), V(x - 0.19, y - 0.08, 0), 0.013);
      }
      if (d == 6) {
        box(B, 'dark', 0.05, 0.06, w * 1.7, T(x - 0.1, y + 0.04, 0), 0.012);
        box(B, 'ledr', 0.02, 0.022, w * 1.56, T(x - 0.13, y + 0.045, 0), 0.004);
        bras(x - 0.08, y + 0.03);
        pl(x - 0.12, y - 0.12);
      }
      if (d == 7) {
        bar(B, 'dark', V(x + 0.1, y - 0.02, 0), V(x - 0.34, y - 0.2, 0), 0.02);
        box(B, 'dark', 0.34, 0.02, w * 0.5, T(x - 0.12, y - 0.1, 0, 0, 0, 0.38), 0.008);
        pl(x - 0.37, y - 0.24);
        feuR(x - 0.34, y - 0.1, 0.034);
      }
      if (d == 8) {
        for (const z of [-1, 1]) {
          pipe(B, 'steel', [V(x + 0.3, y + 0.04, z * w * 0.56), V(x - 0.1, y + 0.1, z * w * 0.56), V(x - 0.34, y + 0.1, z * w * 0.4)], 0.013);
          bar(B, 'steel', V(x + 0.02, y, z * w * 0.5), V(x - 0.1, y + 0.1, z * w * 0.56), 0.011);
        }
        for (const a of [0, -0.12, -0.24]) bar(B, 'steel', V(x + a, y + 0.095, -w * 0.54), V(x + a, y + 0.095, w * 0.54), 0.01);
        bar(B, 'steel', V(x - 0.34, y + 0.1, -w * 0.4), V(x - 0.34, y + 0.1, w * 0.4), 0.013);
        feuR(x - 0.37, y + 0.06, 0.04);
      }
    });
  }
  /* le cache moteur : on relève le vrai moteur monté, tranche par tranche, puis la coque se tend autour. Elle suit donc sa taille, quelle qu'elle soit */
  /* le profil du cache, vu de côté : [hauteur, bord arrière, bord avant]. zi : où passent les tubes du cadre */
  const KP9 = {
    moto: {
      p: [
        [1.42, -0.34, 0.95],
        [1.3, -0.44, 0.92],
        [1.12, -0.52, 0.82],
        [0.9, -0.57, 0.73],
        [0.7, -0.62, 0.69],
        [0.5, -0.63, 0.66],
        [0.35, -0.57, 0.6],
        [0.25, -0.44, 0.46],
        [0.18, -0.24, 0.2],
      ],
      zi: 0.185,
      zt: 0.185,
    },
    mob: {
      p: [
        [1.0, -0.34, 0.46],
        [0.9, -0.38, 0.48],
        [0.8, -0.4, 0.48],
        [0.65, -0.43, 0.48],
        [0.5, -0.43, 0.47],
        [0.36, -0.36, 0.42],
        [0.26, -0.22, 0.3],
        [0.2, -0.04, 0.12],
      ],
      zi: 0.1,
      zt: 0.07,
    },
    velo: {
      p: [
        [1.36, -0.22, 0.5],
        [1.2, -0.24, 0.5],
        [1.0, -0.22, 0.47],
        [0.8, -0.18, 0.43],
        [0.6, -0.16, 0.41],
        [0.42, -0.13, 0.36],
        [0.31, -0.06, 0.27],
        [0.25, 0.04, 0.15],
      ],
      zi: 0.07,
      zt: 0.09,
    },
    quad: {
      p: [
        [0.86, -0.24, 0.42],
        [0.76, -0.32, 0.43],
        [0.62, -0.37, 0.42],
        [0.47, -0.38, 0.4],
        [0.33, -0.33, 0.34],
        [0.24, -0.22, 0.24],
        [0.19, -0.06, 0.1],
      ],
      zi: 0.15,
      zt: 0.12,
    },
    mono: {
      d: [
        [-0.46, 0.31, 0.86, 0.18],
        [-0.72, 0.33, 0.9, 0.17],
        [-1.02, 0.3, 0.84, 0.18],
        [-1.34, 0.22, 0.7, 0.21],
        [-1.62, 0.13, 0.56, 0.26],
        [-1.84, 0.05, 0.46, 0.33],
      ],
    },
    bug: {
      d: [
        [-0.42, 0.44, 0.98, 0.3],
        [-0.66, 0.47, 1.0, 0.29],
        [-0.94, 0.45, 0.93, 0.3],
        [-1.2, 0.38, 0.8, 0.33],
        [-1.42, 0.26, 0.66, 0.38],
        [-1.56, 0.1, 0.55, 0.44],
      ],
    },
  };
  function cache10(B, s, C, d, ty) {
    const K9 = KP9[ty == 'side' ? 'moto' : ty],
      E = B.eng;
    if (!E || !d || !K9) return false;
    B.updateWorldMatrix(true, true);
    const inv = B.matrixWorld.clone().invert(),
      TR = [],
      p = V(0, 0, 0);
    let ym = 1e9,
      yM = -1e9;
    E.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh) return;
      const M = inv.clone().multiply(m.matrixWorld),
        a = m.geometry.attributes.position;
      for (let i = 0; i + 2 < a.count; i += 3) {
        const t = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
        for (let k = 0; k < 3; k++) {
          p.fromBufferAttribute(a, i + k).applyMatrix4(M);
          for (let c = 0; c < 3; c++) {
            const v = p.getComponent(c);
            if (v < t[c * 2]) t[c * 2] = v;
            if (v > t[c * 2 + 1]) t[c * 2 + 1] = v;
          }
        }
        TR.push(t);
        ym = Math.min(ym, t[2]);
        yM = Math.max(yM, t[3]);
      }
    });
    if (!TR.length) return false;
    const G = (B.cache = grp(B)),
      ser = d == 13,
      mg = ser ? 0.012 : 0.026,
      ss = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t)),
      NU = 26,
      NV = 24,
      flou = (A, w, h, n) => {
        for (let q = 0; q < n; q++) {
          const O = A.slice();
          for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) {
              let a = 0,
                b = 0;
              for (let y = -1; y < 2; y++)
                for (let x = -1; x < 2; x++) {
                  const X = i + x,
                    Y = j + y;
                  if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
                  const g = (x ? 1 : 2) * (y ? 1 : 2);
                  a += O[Y * w + X] * g;
                  b += g;
                }
              A[j * w + i] = a / b;
            }
        }
      },
      li = (L, y, c) => {
        if (y >= L[0][0]) return L[0][c];
        for (let i = 0; i + 1 < L.length; i++)
          if (y >= L[i + 1][0]) {
            const t = ss((L[i][0] - y) / (L[i][0] - L[i + 1][0])) * 0.5 + ((L[i][0] - y) / (L[i][0] - L[i + 1][0])) * 0.5;
            return L[i][c] + (L[i + 1][c] - L[i][c]) * t;
          }
        return L[L.length - 1][c];
      };
    let P,
      haut = true,
      xm,
      ln;
    if (K9.p) {
      /* deux flancs qui se rejoignent sous le moteur, ouverts sous le réservoir */ const yB = Math.min(K9.p[K9.p.length - 1][0], ym - 0.03),
        yT = Math.max(K9.p[0][0], yM + (ser ? 0.01 : 0.02)),
        XA = [],
        XB = [],
        Yv = (v) => yB + (yT - yB) * v,
        zc = K9.zi + (s.cr > 2 ? 0.02 : 0) + (s.mf == 1 && ty != 'velo' ? 0.025 : 0) - (ser ? 0.03 : 0);
      for (let j = 0; j <= NV; j++) {
        const y = Yv(j / NV);
        let a = li(K9.p, y, 1),
          b = li(K9.p, y, 2);
        if (ser) {
          a += 0.05;
          b -= 0.05;
        }
        for (const t of TR)
          if (t[2] - 0.03 < y && t[3] + 0.03 > y) {
            const z9 = mg + 0.03 + 0.3 * Math.max(0, Math.max(t[5], -t[4]) - 0.06);
            a = Math.min(a, t[0] - z9);
            b = Math.max(b, t[1] + z9);
          }
        XA.push(a);
        XB.push(b);
      }
      for (const [A, f] of [
        [XA, Math.min],
        [XB, Math.max],
      ])
        for (let q = 0; q < 6; q++) {
          const O = A.slice();
          for (let j = 1; j < NV; j++) A[j] = q > 3 ? (O[j - 1] + O[j] * 2 + O[j + 1]) / 4 : f(O[j], (O[j - 1] + O[j] * 2 + O[j + 1]) / 4);
          for (let j = 1; j < NV; j++)
            if (f === Math.min ? A[j] > Math.max(O[j - 1], O[j + 1]) : A[j] < Math.min(O[j - 1], O[j + 1])) A[j] = (O[j - 1] + O[j + 1]) / 2;
        }
      const W = {};
      for (const g of [1, -1]) {
        const raw = new Float32Array((NU + 1) * (NV + 1)),
          w = NU + 1,
          h = NV + 1;
        for (const t of TR) {
          const z = g > 0 ? t[5] : -t[4];
          if (z <= 0) continue;
          const j0 = Math.max(0, Math.floor(((t[2] - yB) / (yT - yB)) * NV)),
            j1 = Math.min(NV, Math.ceil(((t[3] - yB) / (yT - yB)) * NV));
          for (let j = j0; j <= j1; j++) {
            const l = XB[j] - XA[j],
              i0 = Math.max(0, Math.floor(((t[0] - XA[j]) / l) * NU)),
              i1 = Math.min(NU, Math.ceil(((t[1] - XA[j]) / l) * NU));
            for (let i = i0; i <= i1; i++) if (raw[j * w + i] < z) raw[j * w + i] = z;
          }
        }
        const A = new Float32Array(raw.length);
        for (let i = 0; i < A.length; i++) A[i] = Math.max(zc, raw[i] ? raw[i] + mg : 0);
        /* on gonfle d'abord, on lisse ensuite : la peau passe au-dessus de tout sans suivre chaque boulon */ const D = A.slice(),
          R9 = ser ? 1 : 2;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let m = 0;
            for (let y = -R9; y <= R9; y++)
              for (let x = -R9; x <= R9; x++) {
                const X = i + x,
                  Y = j + y;
                if (X >= 0 && Y >= 0 && X < w && Y < h) m = Math.max(m, A[Y * w + X]);
              }
            D[j * w + i] = m;
          }
        flou(D, w, h, ser ? 3 : 7);
        for (let q = 0; q < 3; q++) {
          for (let i = 0; i < D.length; i++) if (raw[i]) D[i] = Math.max(D[i], raw[i] + mg * 0.6);
          flou(D, w, h, 1);
        }
        if ([6, 7, 9, 10, 11].includes(d)) {
          for (let i = 0; i < D.length; i++) D[i] += 0.012;
          const tendre = (n, get, set) => {
            const S = [];
            for (let k = 0; k < n; k++) {
              const y = get(k);
              while (S.length > 1) {
                const [a, ya] = S[S.length - 2],
                  [b, yb] = S[S.length - 1];
                if ((yb - ya) * (k - a) <= (y - ya) * (b - a)) S.pop();
                else break;
              }
              S.push([k, y]);
            }
            for (let q = 0; q + 1 < S.length; q++)
              for (let k = S[q][0]; k <= S[q + 1][0]; k++) set(k, S[q][1] + ((S[q + 1][1] - S[q][1]) * (k - S[q][0])) / (S[q + 1][0] - S[q][0]));
          };
          for (let i = 0; i < w; i++)
            tendre(
              h,
              (j) => D[j * w + i],
              (j, v) => (D[j * w + i] = v),
            );
          for (let j = 0; j < h; j++)
            tendre(
              w,
              (i) => D[j * w + i],
              (i, v) => (D[j * w + i] = v),
            );
          flou(D, w, h, 8);
          if (g > 0) {
            tendre(
              NV + 1,
              (j) => XB[j],
              (j, v) => (XB[j] = v),
            );
            tendre(
              NV + 1,
              (j) => -XA[j],
              (j, v) => (XA[j] = -v),
            );
          }
        }
        W[g] = D;
      }
      const re = ser ? 0.1 : 0.17,
        rb = ser ? 0.1 : 0.16;
      P = (u, v, g, o = 0) => {
        u = Math.max(0, Math.min(1, u));
        v = Math.max(0, Math.min(1, v));
        const w = NU + 1,
          fi = Math.min(NU - 1e-4, u * NU),
          fj = Math.min(NV - 1e-4, v * NV),
          i = fi | 0,
          j = fj | 0,
          a = fi - i,
          b = fj - j,
          D = W[g],
          q = (D[j * w + i] * (1 - a) + D[j * w + i + 1] * a) * (1 - b) + (D[(j + 1) * w + i] * (1 - a) + D[(j + 1) * w + i + 1] * a) * b,
          xa = XA[j] + (XA[j + 1] - XA[j]) * b,
          xb = XB[j] + (XB[j + 1] - XB[j]) * b,
          l = xb - xa,
          ar = (t) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, t)) ** 2)),
          fu = ar((Math.min(u, 1 - u) * l) / re),
          fb = ar((v * (yT - yB)) / rb),
          z0 = 0.055 * fb,
          ft = ar(((1 - v) * (yT - yB)) / 0.15),
          q1 = q > K9.zt ? K9.zt + (q - K9.zt) * ft : q;
        return V(xa + l * u, Yv(v) + (1 - fb) * 0.0, g * ((z0 + (q1 - z0) * fu) * (0.0 + 1 * fb) + o));
      };
      xm = [XA[NV >> 1], XB[NV >> 1]];
      ln = yT - yB;
    } else {
      /* un capot arrière : il part du dossier, couvre tout et finit en pointe */ haut = false;
      const L = K9.d.map((q) => [...q]),
        N = 22,
        xs = L[0][0],
        xe = Math.min(L[L.length - 1][0], 0),
        Q = [];
      const it = (x, c) => {
        for (let i = 0; i + 1 < L.length; i++)
          if (x <= L[i][0] && x >= L[i + 1][0]) {
            const t = (L[i][0] - x) / (L[i][0] - L[i + 1][0]),
              t2 = t * 0.4 + ss(t) * 0.6;
            return L[i][c] + (L[i + 1][c] - L[i][c]) * t2;
          }
        return L[x > xs ? 0 : L.length - 1][c];
      };
      let xf = xs,
        xr = xe;
      for (const t of TR) {
        xf = Math.max(xf, Math.min(xs + 0.12, t[1] + mg));
        xr = Math.min(xr, t[0] - 0.1);
      }
      for (let i = 0; i <= N; i++) {
        const x = xf + ((xr - xf) * i) / N;
        let w = it(x, 1),
          y = it(x, 2),
          b = it(x, 3);
        if (ser) {
          w -= 0.03;
          y -= 0.03;
        }
        for (const t of TR)
          if (t[0] - 0.04 < x && t[1] + 0.04 > x) {
            w = Math.max(w, Math.max(t[5], -t[4]) + mg * 1.6);
            y = Math.max(y, t[3] + mg * 2.2);
            b = Math.min(b, t[2] - mg * 0.6);
          }
        Q.push([x, w, y, b]);
      }
      for (let q = 0; q < 5; q++)
        for (const [c, f] of [
          [1, Math.max],
          [2, Math.max],
          [3, Math.min],
        ]) {
          const O = Q.map((v) => v[c]);
          for (let i = 1; i < N; i++) Q[i][c] = f(O[i] * (q > 3 ? 1 : 0.995), (O[i - 1] + O[i] + O[i + 1]) / 3);
        }
      {
        const e = Q[N];
        e[1] = Math.min(e[1], 0.1);
        const c = (e[2] + e[3]) / 2;
        e[2] = c + 0.05;
        e[3] = c - 0.05;
      }
      P = (u, v, g, o = 0) => {
        u = Math.max(0, Math.min(1, u));
        v = Math.max(0, Math.min(1, v));
        const f = Math.min(N - 1e-4, (1 - u) * N),
          i = f | 0,
          t = f - i,
          m = (c) => Q[i][c] + (Q[i + 1][c] - Q[i][c]) * t,
          a = (v - 0.42) * (v < 0.42 ? H / 0.42 : H / 0.58),
          w = m(1),
          y = m(2),
          b = m(3),
          yc = b + (y - b) * 0.42,
          ex = 0.62,
          ca = Math.max(0, Math.cos(a)) ** ex,
          sa = Math.sign(a) * Math.abs(Math.sin(a)) ** ex;
        return V(m(0), yc + sa * (a > 0 ? y - yc : yc - b) + (a > 0 ? sa * o : 0), g * (w * ca + ca * o));
      };
      xm = [xr, xf];
      ln = 0.6;
    }
    /* la peau : u de l'arrière à l'avant, v du bas vers le haut */
    /* la doublure : la même forme, retournée, un doigt à l'intérieur. De dessus comme de dessous, on voit de la tôle et jamais du vide */
    const doub = (Pt, I, g) => {
      const A = Pt.slice(),
        J = [];
      for (let i = 0; i < I.length; i += 3) J.push(I[i], I[i + 2], I[i + 1]);
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(A, 3));
      q.setIndex(J);
      q.computeVertexNormals();
      const n = q.attributes.normal,
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setXYZ(
          i,
          p.getX(i) + n.getX(i) * 0.005,
          p.getY(i) + n.getY(i) * 0.005,
          g ? g * Math.max(0, g * (p.getZ(i) + n.getZ(i) * 0.005)) : p.getZ(i),
        );
      put(G, 'dark', q.toNonIndexed());
    };
    const peau = (role, u0, u1, v0, v1, nu = NU, nv = NV, o = 0, plat = 0) => {
      for (const g of [1, -1]) {
        const Pt = [],
          I = [];
        for (let j = 0; j <= nv; j++)
          for (let i = 0; i <= nu; i++) {
            const q = P(u0 + ((u1 - u0) * i) / nu, v0 + ((v1 - v0) * j) / nv, g, typeof o == 'function' ? o(j / nv) : o);
            Pt.push(q.x, q.y, q.z);
          }
        for (let j = 0; j < nv; j++)
          for (let i = 0; i < nu; i++) {
            const a = j * (nu + 1) + i,
              b = a + 1,
              c = a + nu + 1,
              e = c + 1;
            g > 0 ? I.push(a, b, c, b, e, c) : I.push(a, c, b, b, c, e);
          }
        let q = new THREE.BufferGeometry();
        q.setAttribute('position', new THREE.Float32BufferAttribute(Pt, 3));
        q.setIndex(I);
        if (plat) {
          q = q.toNonIndexed();
          q.computeVertexNormals();
        } else {
          q.computeVertexNormals();
          /* la couture du dessous et du dessus reste lisse */ const n = q.attributes.normal;
          if (v0 == 0)
            for (let i = 0; i <= nu; i++) {
              const y = n.getY(i),
                x = n.getX(i),
                l = Math.hypot(x, y) || 1;
              n.setXYZ(i, x / l, y / l, 0);
            }
          if (v1 == 1 && !haut)
            for (let i = 0; i <= nu; i++) {
              const k = nv * (nu + 1) + i,
                y = n.getY(k),
                x = n.getX(k),
                l = Math.hypot(x, y) || 1;
              n.setXYZ(k, x / l, y / l, 0);
            }
          q = q.toNonIndexed();
        }
        put(G, role, q);
        if (role != 'verre') doub(Pt, I, g);
      }
      if (haut && u0 < 0.06 && u1 > 0.94)
        for (const [u, sx] of [
          [u0, -1],
          [u1, 1],
        ]) {
          const Pt = [],
            I = [],
            K = 6;
          for (let j = 0; j <= nv; j++) {
            const f = typeof o == 'function' ? o(j / nv) : o,
              a = P(u, v0 + ((v1 - v0) * j) / nv, 1, f),
              b = P(u, v0 + ((v1 - v0) * j) / nv, -1, f),
              w = (a.z - b.z) / 2;
            for (let k = 0; k <= K; k++) {
              const t = (k / K) * 2 - 1;
              Pt.push(a.x + sx * Math.sqrt(Math.max(0, 1 - t * t)) * Math.min(0.05, w * 0.7), a.y, (a.z + b.z) / 2 + t * w);
            }
          }
          for (let j = 0; j < nv; j++)
            for (let k = 0; k < K; k++) {
              const a = j * (K + 1) + k,
                b = a + 1,
                c = a + K + 1,
                e = c + 1;
              sx > 0 ? I.push(a, c, b, b, c, e) : I.push(a, b, c, b, e, c);
            }
          let q = new THREE.BufferGeometry();
          q.setAttribute('position', new THREE.Float32BufferAttribute(Pt, 3));
          q.setIndex(I);
          q.computeVertexNormals();
          put(G, role, q.toNonIndexed());
          if (role != 'verre') doub(Pt, I, 0);
        }
    };
    const trait = (role, L, r9, o = 0.003, n = 14) => {
        for (const g of [1, -1]) {
          const A = [];
          for (let i = 0; i + 1 < L.length; i++)
            for (let k = 0; k < n; k++) A.push(P(L[i][0] + ((L[i + 1][0] - L[i][0]) * k) / n, L[i][1] + ((L[i + 1][1] - L[i][1]) * k) / n, g, o));
          A.push(P(L[L.length - 1][0], L[L.length - 1][1], g, o));
          pipe(G, role, A, r9);
        }
      },
      clou = (u, v, r9 = 0.0085) => {
        for (const g of [1, -1]) {
          const q = P(u, v, g, 0.001);
          sph(G, 'steel', r9, T(q.x, q.y, q.z));
        }
      },
      bord = (role, r9, v1 = 1) => {
        if (haut || v1 < 1)
          trait(
            role,
            [
              [0, v1],
              [1, v1],
            ],
            r9,
            0.001,
            26,
          );
        if (haut) {
          trait(
            role,
            [
              [0, 0.1],
              [0, v1],
            ],
            r9,
            0.002,
            22,
          );
          trait(
            role,
            [
              [1, 0.1],
              [1, v1],
            ],
            r9,
            0.002,
            22,
          );
        } else
          trait(
            role,
            [
              [0.995, 0.04],
              [0.995, 1],
            ],
            r9,
            0.002,
            24,
          );
      },
      ouies = (u0, du, n, v0, v1, r9 = 0.011, pen = 0.05) => {
        for (let i = 0; i < n; i++)
          trait(
            'dark',
            [
              [u0 + i * du, v0],
              [u0 + i * du + pen, v1],
            ],
            r9,
            -0.002,
            10,
          );
      },
      X9 = EN9 == 1 ? 'led' : 'chrome',
      RD = (u, v, R, f) => {
        for (const g of [1, -1]) {
          const q = P(u, v, g),
            a = P(u + 0.02, v, g),
            b = P(u, v + 0.02, g),
            n = a.sub(q).cross(b.sub(q)).normalize();
          if (n.z * g < 0) n.negate();
          const M = new THREE.Matrix4().makeBasis(V(1, 0, 0).sub(n.clone().multiplyScalar(n.x)).normalize(), V(0, 0, 0), n);
          const ex = V(1, 0, 0).sub(n.clone().multiplyScalar(n.x)).normalize();
          M.makeBasis(ex, n.clone().cross(ex), n).setPosition(q);
          f(M, R, g);
        }
      };
    G.fx9 = 1;
    const V1 = haut ? 1 : 1;
    if (d == 1) {
      const v = haut ? 0.4 : 0.42;
      peau(C, 0, 1, 0, v, NU, 14);
      bord(C, 0.009, v);
      trait(
        X9,
        [
          [0.04, v * 0.8],
          [0.96, v * 0.8],
        ],
        0.006,
        0.002,
        26,
      );
      ouies(0.3, 0.1, 4, v * 0.3, v * 0.55, 0.009, 0.03);
    }
    if (d == 2) {
      peau(C, 0.05, 0.95, haut ? 0.16 : 0.1, haut ? 0.96 : 0.82, NU, NV);
      trait(
        C,
        [
          [0.05, 0.16],
          [0.95, 0.16],
          [0.95, haut ? 0.96 : 0.82],
          [0.05, haut ? 0.96 : 0.82],
          [0.05, 0.16],
        ],
        0.01,
        0,
        18,
      );
      for (const [u, v, R] of [
        [0.2, 0.36, 0.05],
        [0.4, 0.33, 0.055],
        [0.62, 0.33, 0.055],
        [0.82, 0.36, 0.05],
        [0.27, 0.6, 0.06],
        [0.52, 0.58, 0.068],
        [0.77, 0.6, 0.055],
        [0.4, 0.82, 0.05],
        [0.64, 0.82, 0.05],
      ])
        RD(u, haut ? v : v * 0.85, R * Math.min(1, ln), (M, R) => {
          cyl(G, 'dark', R, 0.012, M.clone().multiply(T(0, 0, 0.002, H)), R, 24);
          tor(G, C, R * 1.04, 0.007, M.clone().multiply(T(0, 0, 0.006)));
        });
    }
    if (d == 3) {
      peau(C, 0, 1, 0, V1);
      bord(C, 0.009);
      trait(
        'dark',
        [
          [0.05, 0.3],
          [0.95, 0.24],
        ],
        0.0045,
        0.001,
        26,
      );
      ouies(0.16, 0.055, 4, 0.44, 0.68);
      for (const u of [0.12, 0.5, 0.88]) clou(u, 0.14);
    }
    if (d == 4) {
      peau(C, 0, 1, 0, V1, 5, 6, 0.012, 1);
      bord('dark', 0.008);
    }
    if (d == 5) {
      peau('dark', 0.01, 0.99, 0, V1, NU, NV, -0.012);
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 0.8) / n;
        peau(C, 0, 1, a, b, NU, 3, (t) => 0.016 * (1 - t));
        trait(
          C,
          [
            [0, a],
            [1, a],
          ],
          0.006,
          0.016,
          26,
        );
      }
      bord(C, 0.009);
    }
    if (d == 6 || d == 7) {
      const m = d == 6 ? 'frm' : 'steel',
        rr = d == 6 ? 0.016 : 0.011;
      for (const u of d == 6 ? [0.03, 0.34, 0.66, 0.97] : [0.03, 0.5, 0.97])
        trait(
          m,
          [
            [u, 0.0],
            [u, 1],
          ],
          rr,
          0,
          26,
        );
      for (const v of d == 6 ? [0.14, 0.52, 0.95] : [0.1, 0.95])
        trait(
          m,
          [
            [0.03, v],
            [0.97, v],
          ],
          rr,
          0,
          26,
        );
      if (d == 6)
        for (const [a, b] of [
          [0.03, 0.34],
          [0.34, 0.66],
          [0.66, 0.97],
        ])
          trait(
            C,
            a == 0.34
              ? [
                  [a, 0.52],
                  [b, 0.14],
                ]
              : [
                  [a, a < 0.1 ? 0.52 : 0.14],
                  [b, a < 0.1 ? 0.14 : 0.52],
                ],
            0.011,
            0,
            12,
          );
      else {
        for (let i = 1; i < 20; i++)
          trait(
            'steel',
            [
              [0.03 + (0.94 * i) / 20, 0.1],
              [0.03 + (0.94 * i) / 20, 0.95],
            ],
            0.0032,
            -0.002,
            9,
          );
        for (let j = 1; j < 18; j++)
          trait(
            'steel',
            [
              [0.03, 0.1 + (0.85 * j) / 18],
              [0.97, 0.1 + (0.85 * j) / 18],
            ],
            0.0032,
            -0.002,
            10,
          );
      }
    }
    if (d == 8) {
      peau(C, 0, 1, 0, V1);
      bord(C, 0.009);
      for (const u of [0.24, 0.52, 0.8]) for (let i = 0; i < 11; i++) clou(u, 0.1 + i * 0.08, 0.0065);
      for (let i = 0; i < 17; i++) clou(0.03 + i * 0.0587, 0.32, 0.0065);
      ouies(0.07, 0.035, 4, 0.48, 0.72, 0.009, 0.02);
      for (const [u, m] of haut ? [[0.995, 1]] : []) {
        const q = P(u, 0.42, 1),
          R = 0.1;
        put(G, 'chrome', new THREE.TorusGeometry(R, 0.02, 10, 32), T(q.x + 0.012, q.y, 0, 0, H));
        cyl(G, 'dark', R, 0.03, T(q.x, q.y, 0, 0, 0, H), R, 28);
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4;
          bar(
            G,
            'steel',
            V(q.x + 0.017, q.y + Math.cos(a) * 0.02, Math.sin(a) * 0.02),
            V(q.x + 0.017, q.y + Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94),
            0.007,
          );
        }
        ball(G, 'chrome', q.x + 0.02, q.y, 0, 0.02, 0.026, 0.026);
      }
    }
    if (d == 9) {
      peau('verre', 0, 1, 0, V1, NU, NV, 0.004);
      bord('chrome', 0.013);
      trait(
        'chrome',
        [
          [0.5, 0],
          [0.5, 1],
        ],
        0.009,
        0.006,
        24,
      );
      trait(
        'chrome',
        [
          [0.0, 0.3],
          [1, 0.3],
        ],
        0.009,
        0.006,
        26,
      );
    }
    if (d == 10) {
      peau('gold', 0, 1, 0, V1);
      bord('gold', 0.013);
      trait(
        'gold',
        [
          [0, 0.34],
          [1, 0.34],
        ],
        0.008,
        0.003,
        26,
      );
      trait(
        'gold',
        [
          [0.5, 0],
          [0.5, 1],
        ],
        0.008,
        0.003,
        22,
      );
      for (const [u, v] of [
        [0.25, 0.62],
        [0.52, 0.62],
        [0.77, 0.62],
      ])
        RD(u, v, 0.062 * Math.min(1.1, ln), (M, R) => {
          cyl(G, 'glassd', R, 0.014, M.clone().multiply(T(0, 0, 0.004, H)), R, 26);
          tor(G, 'gold', R * 1.06, 0.012, M.clone().multiply(T(0, 0, 0.008)));
          for (let i = 0; i < 6; i++)
            sph(G, 'steel', 0.006, M.clone().multiply(T(Math.cos((i * PI) / 3) * R * 1.07, Math.sin((i * PI) / 3) * R * 1.07, 0.02)));
        });
      for (let i = 0; i < 13; i++) {
        clou(0.04 + i * 0.0767, 0.28);
        clou(0.04 + i * 0.0767, 0.92);
      }
    }
    if (d == 11)
      for (const u of [0.12, 0.5, 0.88]) {
        const A = [];
        for (let i = 20; i >= 0; i--) A.push(P(u, 0.04 + (0.9 * i) / 20, 1, 0.008));
        for (let i = 1; i <= 20; i++) A.push(P(u, 0.04 + (0.9 * i) / 20, -1, 0.008));
        pipe(G, 'chrome', A, 0.018);
        if (u == 0.5)
          trait(
            'chrome',
            [
              [0.12, 0.3],
              [0.88, 0.3],
            ],
            0.012,
            0.008,
            20,
          );
      }
    if (d == 12) {
      peau('dark', 0, 1, 0, V1);
      bord('dark', 0.009);
      for (const v of [0.2, 0.46, 0.72, 0.94])
        trait(
          'led',
          [
            [0.03, v],
            [0.97, v - 0.04],
          ],
          0.0065,
          0.002,
          26,
        );
      trait(
        C,
        [
          [0.2, 0.33],
          [0.8, 0.31],
        ],
        0.02,
        -0.006,
        14,
      );
      trait(
        C,
        [
          [0.24, 0.59],
          [0.76, 0.57],
        ],
        0.02,
        -0.006,
        14,
      );
    }
    if (d == 13) {
      peau(C, 0, 1, 0, V1, NU, NV);
      bord(C, 0.007);
      ouies(0.14, 0.045, 5, 0.5, 0.78, 0.009, 0.03);
      trait(
        X9,
        [
          [0.04, 0.2],
          [0.5, 0.26],
          [0.96, 0.2],
        ],
        0.006,
        0.002,
        16,
      );
      if (!haut) {
        /* prise d'air dynamique et arête dorsale */ const q = P(0.93, 1, 1),
          t = P(0.55, 1, 1),
          e = P(0.06, 1, 1);
        coque(
          G,
          C,
          [
            [t.x, t.y - 0.04, t.y + 0.02, 0.04, 0.02, 0.01],
            [(q.x + t.x) / 2, q.y - 0.06, q.y + 0.12, 0.085, 0.05, 0.02],
            [q.x + 0.02, q.y - 0.05, q.y + 0.2, 0.1, 0.07, 0.03],
            [q.x + 0.06, q.y + 0.02, q.y + 0.19, 0.085, 0.06, 0.03],
          ],
          6,
        );
        box(G, 'dark', 0.02, 0.1, 0.12, T(q.x + 0.064, q.y + 0.11, 0), 0.03);
        pan(
          G,
          C,
          [
            [q.x - 0.06, q.y + 0.08],
            [t.x, t.y + 0.12],
            [e.x - 0.02, e.y + 0.2],
            [e.x + 0.06, e.y],
            [t.x, t.y - 0.03],
          ],
          0.014,
          T(0, 0, 0),
          0.003,
        );
      } else
        for (const g of [1, -1]) {
          const a = P(0.86, 0.74, g, 0.0);
          coque(
            G,
            'dark',
            [
              [a.x - 0.12, a.y - 0.02, a.y + 0.03, 0.012, 0.01, 0.01],
              [a.x, a.y - 0.035, a.y + 0.045, 0.03, 0.015, 0.015],
              [a.x + 0.05, a.y - 0.035, a.y + 0.045, 0.034, 0.015, 0.015],
            ],
            4,
            T(0, 0, a.z),
          );
        }
    }
    bake(G);
    return true;
  }
  function cache9(B, s, C, d, plus) {
    const E = B.eng;
    if (!E || !d) return;
    B.updateWorldMatrix(true, true);
    const inv = B.matrixWorld.clone().invert(),
      TR = [],
      bb = new THREE.Box3(),
      p = V(0, 0, 0),
      pese = (m) => {
        if (!m.isMesh || m.isInstancedMesh) return;
        const M = inv.clone().multiply(m.matrixWorld),
          a = m.geometry.attributes.position;
        for (let i = 0; i + 2 < a.count; i += 3) {
          const t = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
          for (let k = 0; k < 3; k++) {
            p.fromBufferAttribute(a, i + k).applyMatrix4(M);
            bb.expandByPoint(p);
            t[0] = Math.min(t[0], p.x);
            t[1] = Math.max(t[1], p.x);
            t[2] = Math.min(t[2], p.y);
            t[3] = Math.max(t[3], p.y);
            t[4] = Math.min(t[4], p.z);
            t[5] = Math.max(t[5], p.z);
          }
          TR.push(t);
        }
      };
    E.traverse(pese);
    if (!TR.length) return;
    if (plus) {
      const b0 = bb.clone().expandByScalar(0.09),
        b1 = new THREE.Box3(),
        L9 = [];
      plus.traverse((m) => {
        if (!m.isMesh) return;
        m.geometry.computeBoundingBox();
        b1.copy(m.geometry.boundingBox).applyMatrix4(inv.clone().multiply(m.matrixWorld));
        if (b1.intersectsBox(b0) && b1.max.x - b1.min.x < (bb.max.x - bb.min.x) * 1.5 && b1.max.y < bb.max.y + (bb.max.y - bb.min.y) * 0.9)
          L9.push(m);
      });
      L9.forEach(pese);
    }
    const x0 = bb.min.x,
      x1 = bb.max.x,
      Lx = x1 - x0,
      N = 7,
      zc = (bb.min.z + bb.max.z) / 2,
      k = Math.max(0.5, Math.min(1.8, Lx / 0.9)),
      e = 0.026 * k,
      S = Array.from({ length: N }, () => [1e9, -1e9, 0]);
    for (const t of TR)
      for (let i = Math.max(0, Math.floor(((t[0] - x0) / Lx) * N - 0.5)); i < N && i <= ((t[1] - x0) / Lx) * N + 0.5; i++) {
        const q = S[i];
        q[0] = Math.min(q[0], t[2]);
        q[1] = Math.max(q[1], t[3]);
        q[2] = Math.max(q[2], t[5] - zc, zc - t[4]);
      }
    for (const q of S)
      if (q[1] < q[0]) {
        q[0] = bb.min.y;
        q[1] = bb.max.y;
        q[2] = 0.05;
      }
    const Q = S.map((q, i) => {
        const a = S[Math.max(0, i - 1)],
          b = S[Math.min(N - 1, i + 1)];
        return [
          Math.min(q[0], (a[0] + q[0] * 2 + b[0]) / 4),
          Math.max(q[1], (a[1] + q[1] * 2 + b[1]) / 4),
          Math.max(q[2], (a[2] + q[2] * 2 + b[2]) / 4),
        ];
      }),
      X = (i) => x0 + ((i + 0.5) * Lx) / N,
      h0 = Math.max(...Q.map((q) => q[1] - q[0])),
      w0 = Math.max(...Q.map((q) => q[2]));
    /* sections de la coque : le jeu e, plus ce que l'arrondi des angles mange */
    const sec = (r, g = 1) => {
        const L = Q.map((q, i) => {
          const m = Math.min(q[1] - q[0], q[2] * 2),
            rr = r * m,
            j = e * g + rr * 0.3;
          return [X(i), q[0] - j, q[1] + j, q[2] + j, rr, rr];
        });
        const a = L[0],
          z = L[N - 1];
        L.unshift([x0 - e, ...a.slice(1)]);
        L.push([x1 + e, ...z.slice(1)]);
        const bt = (q, dx) => {
          const h = q[2] - q[1];
          return [q[0] + dx, q[1] + h * 0.12, q[2] - h * 0.12, q[3] * 0.8, q[4], q[5]];
        };
        L.unshift(bt(L[0], -e * 2.4));
        L.push(bt(L[L.length - 1], e * 2.4));
        return L;
      },
      G = (B.cache = grp(B)),
      MZ = T(0, 0, zc);
    G.fx9 = 1;
    const flanc = (i, z, g = 0.004) => zc + z * (Q[i][2] + e * 1.9 + g),
      at = (u, v, z, g = 0) => {
        const f = Math.max(0, Math.min(N - 1.001, (u - X(0)) / (Lx / N))),
          i = f | 0,
          t = f - i,
          m = (j) => Q[i][j] + (Q[Math.min(N - 1, i + 1)][j] - Q[i][j]) * t;
        return V(u, m(0) - e + (m(1) - m(0) + e * 2) * v, zc + z * (m(2) + e + g));
      };
    /* un point posé sur la coque de rondeur r et de jeu g, pas dans son épaisseur */
    const sur = (u, v, z, r, g, x = 0) => {
      const P = at(u, v, z, 0),
        f = Math.max(0, Math.min(N - 1.001, (u - X(0)) / (Lx / N))),
        i = f | 0,
        t = f - i,
        m = (q) => Math.min(q[1] - q[0], q[2] * 2) * r * 0.3;
      P.z += z * (e * (g - 1) + m(Q[i]) + (m(Q[Math.min(N - 1, i + 1)]) - m(Q[i])) * t + x);
      return P;
    };
    /* les pattes : la coque tient au châssis, devant et derrière */
    const patt = () => {
        for (const [i, u] of [
          [0, -1],
          [N - 1, 1],
        ])
          for (const z of [-1, 1]) {
            const a = V(X(i), Q[i][0] + (Q[i][1] - Q[i][0]) * 0.3, zc + z * Q[i][2] * 0.6);
            bar(G, 'dark', a, a.clone().add(V(u * e * 5, e * 1.2, -z * Q[i][2] * 0.25)), 0.011 * k);
          }
      },
      clous = (v, z, n, r = 0.009) => {
        for (let i = 0; i < n; i++) {
          const P = sur(x0 + Lx * (0.04 + (0.92 * i) / (n - 1)), v, z, 0.2, 1.1, -0.004);
          sph(G, 'steel', r * k, T(P.x, P.y, P.z));
        }
      },
      n9 = () => (EN9 == 1 ? 'led' : 'chrome');
    if (d == 1) {
      const L = sec(0.24).map((q) => [q[0], q[1], q[1] + (q[2] - q[1]) * 0.4, q[3], 0.02, q[5]]);
      coque(G, C, L, 5, MZ);
      for (const z of [-1, 1]) {
        pipe(
          G,
          n9(),
          Array.from({ length: 7 }, (_, i) => at(x0 + (Lx * i) / 6, 0.4, z, e * 1.1)),
          0.009 * k,
        );
        for (let i = 0; i < 4; i++) {
          const P = at(x0 + Lx * (0.24 + i * 0.17), 0.2, z, e * 1.4);
          box(G, 'dark', Lx * 0.1, h0 * 0.03, 0.02, T(P.x, P.y, P.z, 0, 0, 0.5), 0.003);
        }
      }
    }
    if (d == 2) {
      for (const z of [-1, 1]) {
        const P = [],
          g = w0 + e * 1.5;
        for (let i = 0; i < N; i++) P.push(new THREE.Vector2(X(i), Q[i][1] + e * 1.6));
        P.push(new THREE.Vector2(x1 + e * 2, Q[N - 1][1] - h0 * 0.06), new THREE.Vector2(x1 + e * 2, Q[N - 1][0] + h0 * 0.06));
        for (let i = N - 1; i >= 0; i--) P.push(new THREE.Vector2(X(i), Q[i][0] - e * 1.6));
        P.push(new THREE.Vector2(x0 - e * 2, Q[0][0] + h0 * 0.06), new THREE.Vector2(x0 - e * 2, Q[0][1] - h0 * 0.06));
        const sh = new THREE.Shape(P),
          r = Math.min(Lx, h0) * 0.055;
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 4; j++) {
            const u = x0 + Lx * (0.14 + i * 0.145),
              P9 = at(u, 0.2 + j * 0.2 + (i % 2) * 0.07, 0);
            const o = new THREE.Path();
            o.absarc(u, P9.y, r * (1 - Math.abs(j - 1.5) * 0.16), 0, PI * 2);
            sh.holes.push(o);
          }
        const g9 = new THREE.ExtrudeGeometry(sh, { depth: 0.014 * k, bevelEnabled: false, curveSegments: 9 });
        g9.translate(0, 0, -0.007 * k);
        put(G, C, g9, T(0, 0, zc + z * g));
      }
      for (const [x, i] of [
        [x1 + e * 2, N - 1],
        [x0 - e * 2, 0],
      ])
        for (const v of [0.12, 0.5, 0.88])
          bar(
            G,
            'steel',
            V(x - Math.sign(x - x0 - Lx / 2) * e, Q[i][0] + (Q[i][1] - Q[i][0]) * v, zc - w0 - e * 1.5),
            V(x - Math.sign(x - x0 - Lx / 2) * e, Q[i][0] + (Q[i][1] - Q[i][0]) * v, zc + w0 + e * 1.5),
            0.012 * k,
          );
    }
    if (d == 3 || d == 4) {
      d == 4 ? selon(1, () => coque(G, C, sec(0.26, 1.3), 1, MZ)) : coque(G, C, sec(0.3), 6, MZ);
      for (const z of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const P = sur(x0 + Lx * (0.3 + i * 0.1), 0.55, z, d == 4 ? 0.26 : 0.3, d == 4 ? 1.3 : 1, d == 4 ? -0.004 : 0.002);
          box(G, 'dark', Lx * 0.045, h0 * 0.2, 0.024 * k, T(P.x, P.y, P.z, 0, 0, -0.35), 0.005);
        }
        if (d == 3)
          pipe(
            G,
            n9(),
            Array.from({ length: 9 }, (_, i) => sur(x0 + (Lx * i) / 8, 0.34, z, 0.3, 1, 0.003)),
            0.008 * k,
          );
      }
    }
    if (d == 5) {
      const n = Math.max(6, Math.round(h0 / (0.075 * k))),
        y0 = Math.min(...Q.map((q) => q[0])) - e,
        y1 = Math.max(...Q.map((q) => q[1])) + e,
        st = (y1 - y0) / n;
      for (let j = 0; j <= n; j++) {
        const y = y0 + st * j,
          L = Q.map((q, i) => [
            X(i),
            y - st * 0.2,
            y + st * 0.2,
            y > q[0] - st && y < q[1] + st ? q[2] + e * 1.4 : Math.max(0.02, q[2] * 0.5),
            0.01,
            0.01,
          ]);
        L.unshift([x0 - e * 2, ...L[0].slice(1)]);
        L.push([x1 + e * 2, ...L[L.length - 1].slice(1)]);
        coque(G, j % 3 == 1 ? 'dark' : C, L, 5, MZ);
      }
      for (const z of [-1, 1])
        for (const u of [0.12, 0.5, 0.88]) {
          const x = x0 + Lx * u;
          bar(G, 'steel', V(x, y0, at(x, 0.5, z).z), V(x, y1, at(x, 0.5, z).z), 0.012 * k);
        }
    }
    const cadre9 = (m, r, I = [0, 2, 4, 6]) => {
      for (const i of I) {
        const q = Q[i],
          a = q[0] - e * 1.6,
          b = q[1] + e * 1.6,
          w = q[2] + e * 1.6,
          c = Math.min(w, (b - a) / 2) * 0.4,
          x = X(i);
        pipe(
          G,
          m,
          [
            V(x, a, zc),
            V(x, a, zc + w - c),
            V(x, a + c, zc + w),
            V(x, b - c, zc + w),
            V(x, b, zc + w - c),
            V(x, b, zc - w + c),
            V(x, b - c, zc - w),
            V(x, a + c, zc - w),
            V(x, a, zc - w + c),
            V(x, a, zc),
          ],
          r,
        );
      }
      for (const z of [-1, 1])
        for (const v of [0.16, 0.84])
          pipe(
            G,
            m,
            Array.from({ length: 7 }, (_, i) => at(x0 + Lx * (0.07 + (0.86 * i) / 6), v, z, e * 0.6)),
            r,
          );
    };
    if (d == 6) {
      cadre9('frm', 0.017 * k);
      for (const z of [-1, 1])
        for (let i = 0; i < 3; i++)
          bar(G, C, at(X(i * 2), i % 2 ? 0.84 : 0.16, z, e * 0.6), at(X(i * 2 + 2), i % 2 ? 0.16 : 0.84, z, e * 0.6), 0.013 * k);
    }
    if (d == 7) {
      cadre9('steel', 0.013 * k, [0, 3, 6]);
      const nx = Math.round(Lx / (0.045 * k)),
        ny = Math.round(h0 / (0.045 * k));
      for (const z of [-1, 1]) {
        for (let i = 1; i < nx; i++) {
          const u = x0 + Lx * (0.06 + (0.88 * i) / nx);
          bar(G, 'steel', at(u, 0.16, z, e * 0.5), at(u, 0.84, z, e * 0.5), 0.0035 * k);
        }
        for (let j = 1; j < ny; j++)
          for (let i = 0; i < 6; i++)
            bar(
              G,
              'steel',
              at(x0 + Lx * (0.06 + (0.88 * i) / 6), 0.16 + (0.68 * j) / ny, z, e * 0.5),
              at(x0 + Lx * (0.06 + (0.88 * (i + 1)) / 6), 0.16 + (0.68 * j) / ny, z, e * 0.5),
              0.0035 * k,
            );
      }
    }
    if (d == 8) {
      const L = sec(0.47);
      coque(G, C, L, 7, MZ);
      const f = L[L.length - 1],
        cy = (f[1] + f[2]) / 2,
        R = Math.min(f[3], (f[2] - f[1]) / 2) * 0.94;
      put(G, 'chrome', new THREE.TorusGeometry(R, 0.022 * k, 10, 34), TS(f[0], cy, zc, 1, 1, 1, 0, H, 0));
      cyl(G, 'dark', R * 0.94, 0.02, T(f[0] + 0.004, cy, zc, 0, 0, H), R * 0.94, 30);
      for (let i = 0; i < 9; i++) {
        const a = (i * PI * 2) / 9;
        bar(
          G,
          'steel',
          V(f[0] + 0.016, cy + Math.cos(a) * R * 0.2, zc + Math.sin(a) * R * 0.2),
          V(f[0] + 0.016, cy + Math.cos(a) * R * 0.92, zc + Math.sin(a) * R * 0.92),
          0.007 * k,
        );
      }
      ball(G, 'chrome', f[0] + 0.02, cy, zc, 0.03 * k, R * 0.2, R * 0.2);
      for (const z of [-1, 1]) {
        for (const u of [0.12, 0.5, 0.88])
          for (let i = 0; i < 5; i++) {
            const P = sur(x0 + Lx * u, 0.36 + i * 0.07, z, 0.47, 1, -Math.abs(i - 2) * 0.004);
            sph(G, 'steel', 0.009 * k, T(P.x, P.y, P.z));
          }
        for (let i = 0; i < 4; i++) {
          const P = sur(x0 + Lx * (0.14 + i * 0.07), 0.5, z, 0.47, 1, -0.006);
          box(G, 'dark', Lx * 0.022, h0 * 0.3, 0.02, T(P.x, P.y, P.z), 0.004);
        }
      }
    }
    if (d == 9) {
      coque(G, 'verre', sec(0.24, 1.2), 5, MZ);
      cadre9('chrome', 0.013 * k, [0, 3, 6]);
    }
    if (d == 10) {
      coque(G, 'gold', sec(0.2, 1.1), 1, MZ);
      for (const z of [-1, 1]) {
        for (const u of [0.22, 0.5, 0.78]) {
          const P = sur(x0 + Lx * u, 0.54, z, 0.2, 1.1, -0.008),
            R = Math.min(Lx, h0) * 0.1;
          cyl(G, 'glassd', R, 0.02, T(P.x, P.y, P.z, H), R, 26);
          tor(G, 'gold', R * 1.05, R * 0.16, T(P.x, P.y, P.z));
          for (let i = 0; i < 6; i++)
            sph(G, 'steel', R * 0.09, T(P.x + Math.cos((i * PI) / 3) * R * 1.05, P.y + Math.sin((i * PI) / 3) * R * 1.05, P.z + z * R * 0.15));
        }
        clous(0.24, z, 9);
        clous(0.8, z, 9);
      }
    }
    if (d == 11) {
      for (const u of [0.16, 0.5, 0.84]) {
        const x = x0 + Lx * u,
          a = at(x, 0, 1, e * 1.4),
          b = at(x, 1, 1, e * 1.4),
          w = a.z - zc,
          c = w * 0.5;
        pipe(
          G,
          'chrome',
          [
            V(x, a.y, zc - w + c),
            V(x, a.y + c * 0.5, zc - w),
            V(x, (a.y + b.y) / 2, zc - w * 1.02),
            V(x, b.y - c * 0.5, zc - w),
            V(x, b.y, zc),
            V(x, b.y - c * 0.5, zc + w),
            V(x, (a.y + b.y) / 2, zc + w * 1.02),
            V(x, a.y + c * 0.5, zc + w),
            V(x, a.y, zc + w - c),
          ],
          0.02 * k,
        );
      }
      for (const z of [-1, 1])
        pipe(
          G,
          'chrome',
          Array.from({ length: 6 }, (_, i) => at(x0 + Lx * (0.16 + (0.68 * i) / 5), 0.3, z, e * 1.4)),
          0.013 * k,
        );
    }
    if (d == 12) {
      coque(G, 'dark', sec(0.22, 1.1), 5, MZ);
      for (const z of [-1, 1]) {
        for (const v of [0.24, 0.78])
          pipe(
            G,
            'led',
            Array.from({ length: 9 }, (_, i) => sur(x0 + Lx * (0.02 + (0.96 * i) / 8), v, z, 0.22, 1.1, 0.003)),
            0.009 * k,
          );
        for (let i = 0; i < 3; i++) {
          const P = sur(x0 + Lx * (0.34 + i * 0.16), 0.5, z, 0.22, 1.1, -0.004);
          box(G, C, Lx * 0.1, h0 * 0.13, 0.02 * k, T(P.x, P.y, P.z), 0.008);
        }
      }
    }
    if (d == 13) {
      const F1 = TY9 == 'mono',
        NX = 26,
        NY = 13,
        y0 = Math.min(...Q.map((q) => q[0])),
        y1 = Math.max(...Q.map((q) => q[1])),
        hy = y1 - y0,
        W = Array.from({ length: NX }, () => Array(NY).fill(0)),
        bas = Array(NX).fill(1e9),
        haut = Array(NX).fill(-1e9);
      /* relevé fin : la demi-largeur du moteur à chaque abscisse et à chaque hauteur */
      for (const t of TR) {
        const i0 = Math.max(0, Math.floor(((t[0] - x0) / Lx) * NX)),
          i1 = Math.min(NX - 1, Math.floor(((t[1] - x0) / Lx) * NX)),
          j0 = Math.max(0, Math.floor(((t[2] - y0) / hy) * NY)),
          j1 = Math.min(NY - 1, Math.floor(((t[3] - y0) / hy) * NY)),
          w = Math.max(t[5] - zc, zc - t[4]);
        for (let i = i0; i <= i1; i++) {
          bas[i] = Math.min(bas[i], t[2]);
          haut[i] = Math.max(haut[i], t[3]);
          for (let j = j0; j <= j1; j++) W[i][j] = Math.max(W[i][j], w);
        }
      }
      for (let i = 0; i < NX; i++)
        if (haut[i] < bas[i]) {
          bas[i] = y0;
          haut[i] = y1;
        }
      /* la peau se tend : elle comble les creux et ne rentre jamais dans une bosse */
      const tend = (A, n, k) => {
          for (let r = 0; r < k; r++) {
            const B9 = [...A];
            for (let i = 0; i < n; i++) {
              const a = B9[Math.max(0, i - 1)],
                b = B9[Math.min(n - 1, i + 1)],
                c = B9[Math.max(0, i - 2)],
                e9 = B9[Math.min(n - 1, i + 2)];
              A[i] = Math.max(B9[i], (a + b) / 2, ((c + e9) / 2) * 0.985);
            }
          }
        },
        lisse = (A, n, k) => {
          for (let r = 0; r < k; r++) {
            const B9 = [...A];
            for (let i = 0; i < n; i++) A[i] = (B9[Math.max(0, i - 1)] + B9[i] * 2 + B9[Math.min(n - 1, i + 1)]) / 4;
          }
        };
      const W0 = W.map((q) => [...q]),
        H9 = haut.map((v) => v),
        L9 = bas.map((v) => -v);
      tend(H9, NX, 5);
      tend(L9, NX, 5);
      for (let i = 0; i < NX; i++) tend(W[i], NY, 2);
      for (let j = 0; j < NY; j++) {
        const c = W.map((q) => q[j]);
        tend(c, NX, 5);
        lisse(c, NX, 2);
        c.forEach((v, i) => (W[i][j] = Math.max(v, W[i][j] * 0.97)));
      }
      lisse(H9, NX, 2);
      lisse(L9, NX, 2);
      for (let i = 0; i < NX; i++) lisse(W[i], NY, 1);
      for (let i = 0; i < NX; i++) {
        H9[i] = Math.max(H9[i], haut[i]);
        L9[i] = Math.max(L9[i], -bas[i]);
        for (let j = 0; j < NY; j++) W[i][j] = Math.max(W[i][j], W0[i][j]);
      }
      const j9 = e * 0.8,
        lar = (i, v) => {
          const f = Math.max(0, Math.min(NY - 1.001, v * NY - 0.5)),
            a = f | 0;
          return W[i][a] + (W[i][a + 1] - W[i][a]) * (f - a);
        },
        R = 13,
        cot = (i, g = 0) => {
          const b = -L9[i] - j9 * 0.6,
            h = H9[i] + j9 * 0.3,
            wt = lar(i, Math.max(0, Math.min(1, (h - y0) / hy))) + j9 + g,
            mt = Math.min(wt * 0.42, hy * 0.16),
            P = [[b - j9, (lar(i, Math.max(0, (b - y0) / hy)) + j9 + g) * 0.8]];
          for (let k = 0; k < R - 4; k++) {
            const y = b + ((h - b) * k) / (R - 5);
            P.push([y, lar(i, Math.max(0, Math.min(1, (y - y0) / hy))) + j9 + g]);
          }
          for (let k = 1; k <= 4; k++) {
            const a = ((k / 4) * PI) / 2;
            P.push([h + mt * Math.sin(a), wt * Math.cos(a)]);
          }
          return P;
        };
      const X9 = (i) => x0 + ((i + 0.5) * Lx) / NX,
        an = [];
      for (let i = 0; i < NX; i++) an.push([X9(i), cot(i)]);
      const der = cot(0),
        av9 = cot(NX - 1),
        yq = der[0][0] + (der[R][0] - der[0][0]) * 0.42,
        ferme = (P, x, m, yc) => [x, P.map(([y, w]) => [yc + (y - yc) * m, w * m])],
        ym = (av9[0][0] + av9[R][0]) / 2;
      an.unshift(
        ...(F1
          ? [
              [0.62, 0.3],
              [0.5, 0.4],
              [0.36, 0.56],
              [0.2, 0.76],
              [0.08, 0.92],
            ]
          : [
              [0.06, 0.5],
              [0.045, 0.72],
              [0.02, 0.9],
            ]
        ).map(([a, m]) => ferme(der, x0 - Lx * a, m, yq)),
      );
      an.push(
        ...[
          [0.02, 0.93],
          [0.05, 0.78],
        ].map(([a, m]) => ferme(av9, x1 + Lx * a, m, ym)),
      );
      const P = [],
        n9 = an.length,
        m9 = (R + 1) * 2,
        ring = an.map(([x, q]) => [...q.map(([y, w]) => [x, y, zc + w]), ...[...q].reverse().map(([y, w]) => [x, y, zc - w])]),
        tr = (a, b, c) => P.push(...a, ...b, ...c);
      for (let i = 0; i + 1 < n9; i++)
        for (let k = 0; k < m9; k++) {
          const a = ring[i][k],
            b = ring[i + 1][k],
            c = ring[i][(k + 1) % m9],
            q = ring[i + 1][(k + 1) % m9];
          tr(a, b, c);
          tr(b, q, c);
        }
      for (const [i, f] of [
        [0, 1],
        [n9 - 1, 0],
      ]) {
        const c = [an[i][0], ring[i].reduce((v, q) => v + q[1], 0) / m9, zc];
        for (let k = 0; k < m9; k++) f ? tr(ring[i][k], ring[i][(k + 1) % m9], c) : tr(ring[i][(k + 1) % m9], ring[i][k], c);
      }
      const g9 = new THREE.BufferGeometry();
      g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      smooth(g9);
      put(G, C, g9);
      const pt = (u, v, z, g = 0) => {
        const i = Math.max(0, Math.min(NX - 1, Math.round(u * NX - 0.5))),
          q = cot(i, g),
          f = v * R,
          a = Math.min(R - 1, Math.floor(f)),
          t = f - a;
        return V(x0 + Lx * u, q[a][0] + (q[a + 1][0] - q[a][0]) * t, zc + z * (q[a][1] + (q[a + 1][1] - q[a][1]) * t));
      };
      /* ouïes en écailles, filet de couleur et vis rapides */
      for (const z of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const u = 0.2 + i * 0.075;
          pipe(
            G,
            'dark',
            [0.4, 0.48, 0.56, 0.64].map((v, k) => pt(u - k * 0.018, v, z, 0.003 * k)),
            0.0085 * k,
          );
        }
        pipe(
          G,
          EN9 == 1 ? 'led' : 'chrome',
          Array.from({ length: 11 }, (_, i) => pt(0.04 + (0.92 * i) / 10, 0.26, z, 0.002)),
          0.006 * k,
        );
        for (const [u, v] of [
          [0.08, 0.14],
          [0.5, 0.12],
          [0.92, 0.14],
          [0.92, 0.7],
        ]) {
          const q = pt(u, v, z, 0.002);
          sph(G, 'steel', 0.011 * k, T(q.x, q.y, q.z));
        }
      }
      /* la prise d'air : une bouche au-dessus, sa bosse qui se fond dans le capot */
      const yt = cot(NX - 1)[R][0],
        a9 = F1 ? 1 : 0.55,
        wA = Math.min(0.13 * k, w0 * 0.5) * (F1 ? 1 : 0.8),
        hA = 0.2 * k * a9;
      coque(
        G,
        C,
        [
          [x0 + Lx * 0.1, H9[2] - hA * 0.4, cot(2)[R][0] + 0.004, wA * 0.25, 0.02, 0.02],
          [x0 + Lx * 0.45, H9[NX >> 1] - hA * 0.3, cot(NX >> 1)[R][0] + hA * 0.45, wA * 0.7, 0.04, 0.05],
          [x0 + Lx * 0.8, yt - hA * 0.3, yt + hA * 0.85, wA * 0.96, 0.05, 0.06],
          [x1 + Lx * 0.03, yt - hA * 0.1, yt + hA, wA, 0.05, 0.06],
        ],
        7,
        MZ,
      );
      {
        const x = x1 + Lx * 0.035,
          cy = yt + hA * 0.45,
          rx = wA * 0.82,
          ry = hA * 0.46;
        put(G, 'dark', new THREE.CylinderGeometry(1, 1, 0.012, 28), T(x, cy, zc, 0, 0, H).multiply(new THREE.Matrix4().makeScale(ry, 1, rx)));
        pipe(
          G,
          'steel',
          Array.from({ length: 21 }, (_, i) => V(x + 0.006, cy + Math.sin((i * PI) / 10) * ry, zc + Math.cos((i * PI) / 10) * rx)),
          0.009 * k,
        );
        bar(G, 'steel', V(x + 0.008, cy - ry, zc), V(x + 0.008, cy + ry, zc), 0.005 * k);
      }
      if (F1) {
        const f = [
          [x0 + Lx * 0.55, cot(NX >> 1)[R][0] + hA * 0.3],
          [x0 + Lx * 0.3, cot(NX >> 2)[R][0] + hA * 0.62],
          [x0 - Lx * 0.3, cot(1)[R][0] + hA * 0.12],
          [x0 - Lx * 0.56, yq + (H9[0] - yq) * 0.42 + 0.02],
          [x0 - Lx * 0.3, yq + (H9[0] - yq) * 0.6],
          [x0 + Lx * 0.1, H9[2] - 0.01],
        ];
        pan(G, C, f, 0.012, T(0, 0, zc), 0.003);
      }
    }
    if (d != 13) patt();
    bake(G);
    G.sec = [x0, x1, zc];
  }
  /* dessins des quatre-roues : posés sur la tôle là où elle est vraiment */
  const nrj9 = (s) => (!s ? '' : s.en ? ['', '', '', 'tu', '', 'ai'][s.en] : s.hy > 0 ? 'hy' : ['', 'di', 'et', 'gp', 'hb'][s.ca | 0]);
  function signes9(B, ty, s, C) {
    const e = nrj9(s);
    if (!e || ty == 'velo') return;
    mats.vert9 ??= std({ color: 0x3f8a3a, roughness: 0.35, metalness: 0.1 });
    mats.ciel9 ??= std({ color: 0x8cc3dc, roughness: 0.3, metalness: 0.1 });
    const q = sonde(B, ty),
      RY = rayon(B),
      G0 = (B.hab9 ??= grp(B)),
      G = grp(G0),
      car = Sim.car(ty),
      Z = [-1, 1];
    G0.fx9 = 1;
    OWN = 1;
    const wf = Math.max(0.12, q.cote(q.x1 - 0.3)),
      k = car ? Math.max(0.5, Math.min(1.5, wf / 0.76)) : 0.5,
      HW = q.hw * 1.9;
    const Zt = (x, y, z) => {
        const t = RY(V(x, y, z * HW), V(0, 0, -z), HW * 0.96);
        return t ? HW - t : 0;
      },
      XA = (y, z) => {
        const t = RY(V(q.x1 + 1, y, z), V(-1, 0, 0), 2.4);
        return t ? q.x1 + 1 - t : 0;
      },
      XR = (y, z) => {
        const t = RY(V(q.x0 - 1, y, z), V(1, 0, 0), 2.4);
        return t ? q.x0 - 1 + t : 0;
      };
    const R = B.wheels.map((w) => {
        const p = w.parent;
        p.updateWorldMatrix(true, false);
        const v = B.worldToLocal(p.getWorldPosition(V(0, 0, 0)));
        return [v.x, v.y];
      }),
      xs = [...new Set(R.map((p) => +p[0].toFixed(2)))].sort((x, y) => x - y),
      Rr = Math.max(...R.map((p) => p[1])) * 1.3;
    let xa, xb, ym;
    if (car) {
      xa = (xs.length > 1 ? xs[xs.length - 2] : q.x0) + Rr;
      xb = (xs.length > 1 ? xs[xs.length - 1] : q.x1) - Rr;
      const y0 = q.lo,
        y1 = q.top((xa + xb) / 2);
      ym = Math.min(q.yb + 0.16 * k, y0 + (y1 - y0) * 0.5);
      if (xb - xa < 0.25) {
        xa = q.x0 + 0.3;
        xb = q.x1 - 0.3;
      }
    } else {
      const g = B.anc?.reserv || B.anc?.peint;
      xa = 0.0;
      xb = 0.42;
      if (g) {
        xa = g[0] - 0.2;
        xb = g[0] + 0.22;
      }
      ym = q.top((xa + xb) / 2) - 0.09;
    }
    /* une ligne sur le flanc : elle s'arrête là où il n'y a plus de tôle */
    const n = 14,
      ligne9 = (role, y, r, u0 = 0, u1 = 1) => {
        for (const z of Z) {
          let L = [];
          const fin = () => {
            if (L.length > 2) pipe(G, role, L, r);
            L = [];
          };
          for (let i = 0; i <= n; i++) {
            const x = xa + (xb - xa) * (u0 + ((u1 - u0) * i) / n),
              d = Zt(x, y, z);
            if (d < 0.05 || (L.length && Math.abs(Math.abs(L[L.length - 1].z) - d) > 0.05 * k + 0.01)) fin();
            if (d >= 0.05) L.push(V(x, y, z * (d + r * 0.25)));
          }
          fin();
        }
      },
      sur9 = (x, y, f) => {
        for (const z of Z) {
          const d = Zt(x, y, z);
          if (d > 0.05) f(z * d, z);
        }
      };
    const ouie = (x, y, m, c, w, h) =>
      sur9(x, y, (zz, z) => {
        box(G, m, w, h, 0.02 * k, T(x, y, zz, 0, 0, 0.22), 0.005);
        if (c) box(G, c, w * 0.4, h * 0.84, 0.012 * k, T(x - w * 0.5, y, zz + z * 0.008 * k, 0, 0, 0.22), 0.003);
      });
    if (e == 'di') {
      for (let i = 0; i < 5; i++) ouie(xb - (0.05 + i * 0.055) * k, ym + 0.06 * k, 'dark', 'steel', 0.026 * k, 0.15 * k);
      ligne9('dark', Math.max(q.lo + 0.05 * k, ym - 0.2 * k), 0.02 * k);
    }
    if (e == 'et') {
      ligne9('vert9', ym, 0.017 * k);
      ligne9('vert9', ym - 0.055 * k, 0.008 * k, 0.05, 0.95);
      sur9(xb - 0.07 * k, ym + 0.1 * k, (zz, z) => {
        const g = new THREE.Shape();
        g.moveTo(-0.06, -0.03);
        g.quadraticCurveTo(-0.03, 0.06, 0.07, 0.05);
        g.quadraticCurveTo(0.05, -0.05, -0.06, -0.03);
        const q9 = new THREE.ExtrudeGeometry(g, { depth: 0.012, bevelEnabled: false }).toNonIndexed();
        put(
          G,
          'vert9',
          q9,
          T(xb - 0.07 * k, ym + 0.1 * k, zz - (z < 0 ? 0.004 : 0.008), 0, 0, 0).multiply(new THREE.Matrix4().makeScale(k * 1.2, k * 1.2, 1)),
        );
      });
    }
    if (e == 'gp') {
      for (let i = 0; i < 3; i++) {
        const x = xa + (0.07 + i * 0.1) * k,
          y = ym + 0.05 * k;
        sur9(x, y, (zz) => {
          cyl(G, 'dark', 0.034 * k, 0.014, T(x, y, zz, H), 0.034 * k, 20);
          tor(G, 'gold', 0.036 * k, 0.007 * k, T(x, y, zz * 1.004));
        });
      }
      ligne9('gold', ym - 0.06 * k, 0.01 * k);
    }
    if (e == 'hb') {
      ligne9('bleu', ym - 0.04 * k, 0.016 * k, 0.3, 1);
      if (car) {
        const x1 = q.x1 - 0.3 * k,
          L9 = 0.52 * k,
          t = (x, z = 0) => {
            const v = RY(V(x, q.top(x) + 0.5, z), V(0, -1, 0), 3);
            return v ? q.top(x) + 0.5 - v : q.top(x);
          };
        if (!['bus', 'camp', 'util', 'semi'].includes(ty) && Math.abs(t(x1 - L9) - t(x1)) < 0.3 * k) {
          const S9 = [];
          for (let i = 0; i <= 8; i++) {
            const u = i / 8,
              x = x1 - L9 + L9 * u,
              b = Math.sin(PI * Math.min(1, u * 1.05)) ** 0.6 || 0,
              w = (0.05 + 0.075 * b) * k;
            S9.push([x, Math.min(t(x, w), t(x)) - 0.03, t(x) + 0.006 + 0.034 * k * b, w, 0.024 * k * b + 0.004, 0.008]);
          }
          coque(G, C, S9, 6);
          for (let i = 0; i < 3; i++) {
            const x = x1 - L9 * (0.66 - i * 0.15),
              a = Math.atan2(t(x + 0.05) - t(x - 0.05), 0.1);
            box(G, 'bleu', 0.034 * k, 0.012, 0.13 * k, T(x, t(x) + 0.008 + 0.034 * k, 0, 0, 0, a), 0.004);
          }
        }
        const y = q.lo + 0.13 * k,
          x = XR(y, 0);
        if (x)
          for (const z of Z) {
            cyl(G, 'steel', 0.04 * k, 0.06 * k, TS(x - 0.01, y, z * 0.1 * k, 1, 1, 1.7, 0, 0, H), 0.04 * k, 24);
            cyl(G, 'dark', 0.032 * k, 0.062 * k, TS(x - 0.013, y, z * 0.1 * k, 1, 1, 1.7, 0, 0, H), 0.032 * k, 24);
          }
      } else for (let i = 0; i < 3; i++) ouie(xb - (0.06 + i * 0.06) * k, ym + 0.06 * k, 'dark', 'bleu', 0.03 * k, 0.1 * k);
    }
    if (e == 'hy') {
      [
        [0.62, 1],
        [0.36, 0.54],
        [0.2, 0.3],
      ].forEach(([a, b], i) => ligne9('hv', ym - 0.02 * k, (0.018 - i * 0.003) * k, a, b));
      ligne9('ciel9', ym - 0.075 * k, 0.007 * k, 0.2, 1);
      sur9(xa + 0.08 * k, ym + 0.08 * k, (zz) => {
        cyl(G, 'dark', 0.042 * k, 0.016, T(xa + 0.08 * k, ym + 0.08 * k, zz, H), 0.042 * k, 6);
        cyl(G, 'hv', 0.026 * k, 0.022, T(xa + 0.08 * k, ym + 0.08 * k, zz, H), 0.026 * k, 6);
      });
    }
    if (e == 'tu') {
      const x = xa + 0.13 * k,
        y = ym + 0.02 * k,
        r = 0.11 * k;
      sur9(x, y, (zz, z) => {
        cyl(G, 'dark', r, 0.03 * k, T(x, y, zz, H), r, 30);
        tor(G, 'steel', r, 0.02 * k, T(x, y, zz + z * 0.012 * k));
        for (let i = 0; i < 11; i++) {
          const a = (i * PI * 2) / 11;
          box(
            G,
            'steel',
            r * 0.16,
            r * 0.72,
            0.008,
            T(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, zz + z * 0.018 * k, 0, z * 0.5, a - H),
            0.002,
          );
        }
        ball(G, 'chrome', x, y, zz + z * 0.02 * k, r * 0.24, r * 0.24, r * 0.3);
      });
      if (car) {
        const y9 = q.lo + 0.15 * k,
          x9 = XR(y9, 0);
        if (x9) {
          cyl(G, 'steel', 0.09 * k, 0.12 * k, T(x9 - 0.02 * k, y9, 0, 0, 0, H), 0.1 * k, 32);
          cyl(G, 'dark', 0.074 * k, 0.13 * k, T(x9 - 0.025 * k, y9, 0, 0, 0, H), 0.074 * k, 30);
          tor(G, 'cuivre' in mats ? 'cuivre' : 'gold', 0.092 * k, 0.008 * k, T(x9 - 0.07 * k, y9, 0, 0, H));
        }
      }
    }
    if (e == 'ai') {
      ligne9('ciel9', ym, 0.02 * k);
      ligne9('white', ym - 0.05 * k, 0.007 * k);
      const x = xb - 0.08 * k,
        y = ym + 0.1 * k;
      sur9(x, y, (zz, z) => {
        cyl(G, 'chrome', 0.055 * k, 0.02, T(x, y, zz, H), 0.055 * k, 26);
        cyl(G, 'white', 0.046 * k, 0.026, T(x, y, zz, H), 0.046 * k, 26);
        bar(G, 'red', V(x, y, zz + z * 0.016), V(x + 0.024 * k, y + 0.026 * k, zz + z * 0.016), 0.004 * k);
      });
    }
    OWN = 0;
    bake(G);
  }
  /* capot, toit et pare-chocs : posés sur la tôle une fois la caisse sculptée */
  function pieces9(B, ty, s, C) {
    if (!Sim.car(ty) || !['d1', 'd2', 'd5', 'n3'].some((k) => s[k] > 0 && Sim.pieces(ty).includes(k))) return;
    const G0 = (B.hab9 ??= grp(B)),
      G = grp(G0);
    G0.fx9 = 1;
    B.hors = s.en == 4 ? B.nrg : null;
    const q = sonde(B, ty),
      RY = rayon(B);
    B.hors = null;
    OWN = 1;
    neutre(() => car9().pose(B, G, ty, s, C, q, RY));
    OWN = 0;
    bake(G);
  }
  /* un nez fuselé avale les phares d'origine : on les repose sur la peau, là où elle est vraiment */
  function yeux9(B, ty, s) {
    if (s.oe > 0 || EN9 == 1 || PS('pt') != 3 || !['quad', 'tond', 'bus', 'camp'].includes(ty)) return;
    const q = sonde(B, ty),
      RY = rayon(B),
      G0 = (B.hab9 ??= grp(B)),
      G = grp(G0);
    G0.fx9 = 1;
    OWN = 1;
    const X = (y, z) => {
        const t = RY(V(q.x1 + 2, y, z), V(-1, 0, 0), 4.5);
        return t ? q.x1 + 2 - t : null;
      },
      y0 = { quad: 0.7, tond: 0.62, bus: 1.0, camp: 1.12 }[ty] + leve9(B),
      r = { quad: 0.062, tond: 0.046, bus: 0.1, camp: 0.1 }[ty],
      z0 = { quad: 0.16, tond: 0.13, bus: 0.62, camp: 0.62 }[ty];
    for (const g of [-1, 1]) {
      let z = z0,
        x = null;
      for (let i = 0; i < 6 && x == null; i++, z *= 0.8)
        x = [X(y0, g * z), X(y0, g * (z - r)), X(y0 - r, g * z)].reduce((a, b) => (b == null ? a : a == null ? b : Math.max(a, b)), null);
      if (x == null) continue;
      z /= 0.8;
      ball(G, 'chrome', x - r * 0.5, y0, g * z, r * 0.9, r * 1.05, r * 1.05);
      optU(G, T(x + r * 0.62, y0, g * z), r);
    }
    OWN = 0;
    bake(G);
  }
  function habits9(B, ty, s, C) {
    const f = DZ('pt'),
      a = DZ('pq'),
      c = DZ('pf');
    if ((!f && !a && !c) || !Sim.car(ty)) return;
    const q = sonde(B, ty),
      RY = rayon(B),
      G = (B.hab9 = grp(B)),
      Z = [-1, 1],
      anc = B.anc?.avant || [q.x1, q.lo + 0.4, 0.5],
      ay = anc[1],
      wf = Math.max(0.25, q.cote(q.x1 - 0.3)),
      wr = Math.max(0.25, q.cote(q.x0 + 0.3)),
      k = Math.max(0.6, Math.min(1.7, wf / 0.76)),
      av = (y) => q.av(y),
      ar = (y) => q.ar(y);
    G.fx9 = 1;
    OWN = 1;
    const ZT = (x, y, z) => {
        const t = RY(V(x, y, z * q.hw * 1.9), V(0, 0, -z), q.hw * 1.8);
        return t ? q.hw * 1.9 - t : q.cote(x);
      },
      XA = (y, z) => {
        const t = RY(V(q.x1 + 1, y, z), V(-1, 0, 0), 2.4);
        return t ? q.x1 + 1 - t : av(y);
      },
      XR = (y, z) => {
        const t = RY(V(q.x0 - 1, y, z), V(1, 0, 0), 2.4);
        return t ? q.x0 - 1 + t : ar(y);
      };
    neutre(() => {
      const rond = (x, y, z, r, m, d) => {
        if (m == 'glass') {
          cyl(G, 'dark', r * 1.08, r * 0.7, T(x - r * 0.3, y, z, 0, 0, H), r * 1.08, 26);
          cyl(G, 'glass', r * 1.04, r * 0.3, T(x + r * 0.5, y, z, 0, 0, H), r * 1.04, 26);
          return;
        }
        cyl(G, 'chrome', r * 1.12, r * 0.7, T(x, y, z, 0, 0, H), r * 1.12, 28);
        cyl(G, m, r, r * 0.2, T(x + d * r * 0.34, y, z, 0, 0, H), r, 28);
        tor(G, 'chrome', r * 1.04, r * 0.12, T(x + d * r * 0.4, y, z, 0, H));
      };
      if (f == 1)
        for (const z of Z)
          for (const u of [0.5, 0.8]) {
            const r = 0.085 * k;
            rond(XA(ay, z * wf * u) + 0.015, ay, z * wf * u, r, 'glass', 1);
          }
      if (f == 2) {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const z0 = (-0.9 + (1.8 * i) / n) * wf,
            z1 = (-0.9 + (1.8 * (i + 1)) / n) * wf,
            P = V(XA(ay, z0) + 0.02, ay, z0),
            Q = V(XA(ay, z1) + 0.02, ay, z1);
          bar(G, 'dark', P, Q, 0.034 * k);
          bar(G, 'led', P.clone().add(V(0.024 * k, 0, 0)), Q.clone().add(V(0.024 * k, 0, 0)), 0.013 * k);
        }
        for (const z of Z) {
          const x = XA(ay - 0.1 * k, z * wf * 0.72);
          box(G, 'glass', 0.05, 0.05 * k, 0.2 * k, T(x + 0.012, ay - 0.1 * k, z * wf * 0.72), 0.01);
        }
      }
      if (f == 3) {
        const h = 0.24 * k,
          w = wf * 0.62,
          y = Math.max(q.lo + h / 2 + 0.04, ay - (s.nz > 0 && !s.bs ? 0 : 0.1) * k),
          x = XA(y, 0) + 0.02,
          u = 0.055 * k;
        for (let i = 0; i < 15; i++) {
          const z = ((i - 7) / 7.5) * w;
          box(G, 'dark', 0.04, h, (w * 2) / 14.4, T(XA(y, z) + 0.012, y, z), 0.004);
        }
        for (let i = -Math.floor(w / u); i <= w / u; i++)
          for (let j = 0; j < 4; j++) {
            const zz = i * u + ((j % 2) * u) / 2,
              yy = y - h / 2 + ((j + 0.6) * h) / 4;
            if (Math.abs(zz) < w - u * 0.4)
              put(G, 'steel', new THREE.TorusGeometry(u * 0.52, 0.005 * k, 4, 6), T(Math.max(XA(yy, zz), XA(y, zz)) + 0.036, yy, zz, 0, H));
          }
        for (const v of [-1, 1])
          pipe(
            G,
            'steel',
            [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((u9) => V(XA(y, u9 * w) + 0.034, y + (v * h) / 2, u9 * w)),
            0.011 * k,
          );
        for (const z of Z) bar(G, 'steel', V(XA(y, z * w) + 0.034, y - h / 2, z * w), V(XA(y, z * w) + 0.034, y + h / 2, z * w), 0.011 * k);
      }
      if (f == 4) {
        const h = 0.13 * k,
          w = 0.3 * k,
          y = Math.max(q.lo + h + 0.03, ay - 0.08 * k),
          x = XA(y, 0) + 0.03;
        put(G, 'dark', new THREE.SphereGeometry(1, 26, 14), TS(x - 0.03, y, 0, 0.05, h, w));
        pipe(
          G,
          'chrome',
          Array.from({ length: 19 }, (_, i) => V(x, y + Math.sin((i * PI) / 9) * h, Math.cos((i * PI) / 9) * w)),
          0.017 * k,
        );
        bar(G, 'chrome', V(x + 0.012, y, -w), V(x + 0.012, y, w), 0.011 * k);
        ball(G, 'gold', x + 0.02, y, 0, 0.02, 0.045 * k, 0.045 * k);
      }
      if (f == 5) {
        const w = wf * 0.66,
          h = 0.17 * k,
          y = Math.max(q.lo + h / 2 + 0.03, ay - (s.nz > 0 && !s.bs ? 0 : 0.1) * k),
          n = 9;
        for (let i = 0; i < n; i++) {
          const z = ((i - (n - 1) / 2) * w * 2) / n;
          coque(
            G,
            'chrome',
            [
              [XA(y, z) - 0.03, y - h * 0.5, y + h * 0.5, w * 0.085, 0.02, 0.02],
              [XA(y, z) + 0.05, y - h * 0.42, y + h * 0.36, w * 0.06, 0.02, 0.03],
            ],
            4,
            T(0, 0, z),
          );
        }
        for (const v of [-0.62, 0.62])
          pipe(
            G,
            'chrome',
            [-1, -0.5, 0, 0.5, 1].map((u) => V(XA(y + v * h, u * w) + 0.03, y + v * h, u * w)),
            0.018 * k,
          );
      }
      if (f > 5) {
        const w = wf * (f == 8 ? 0.7 : 0.64),
          h = 0.22 * k,
          y = Math.max(q.lo + h / 2 + 0.04, ay - (s.nz > 0 && !s.bs ? 0 : 0.1) * k),
          fond = (m = 'dark') => {
            for (let i = 0; i < 13; i++) {
              const z = ((i - 6) / 6.5) * w;
              box(G, m, 0.04, h, (w * 2) / 12.4, T(XA(y, z) + 0.01, y, z), 0.004);
            }
          },
          ligne = (m, yy, r, u0 = -1, u1 = 1) =>
            pipe(
              G,
              m,
              Array.from({ length: 9 }, (_, i) => {
                const z = (u0 + ((u1 - u0) * i) / 8) * w;
                return V(Math.max(XA(yy, z), XA(y, z)) + 0.036, yy, z);
              }),
              r,
            );
        if (f == 6) {
          fond();
          for (let i = 0; i < 6; i++) ligne('chrome', y - h / 2 + ((i + 0.5) * h) / 6, 0.011 * k);
        }
        if (f == 7) {
          fond();
          for (const v of Z) ligne('steel', y + (v * h) / 2, 0.011 * k);
          for (const v of Z)
            pipe(
              G,
              'chrome',
              [-1, -0.5, 0, 0.5, 1].map((u) => V(XA(y, u * w) + 0.045, y + (u * v * h) / 2, u * w)),
              0.02 * k,
            );
          cyl(G, 'chrome', 0.05 * k, 0.02, T(XA(y, 0) + 0.06, y, 0, 0, 0, H), 0.05 * k, 24);
          cyl(G, 'body2', 0.036 * k, 0.024, T(XA(y, 0) + 0.062, y, 0, 0, 0, H), 0.036 * k, 24);
        }
        if (f == 8)
          for (const u of [-0.72, 0, 0.72]) {
            const z = u * w,
              x = XA(y, z),
              r = 0.1 * k;
            cyl(G, 'dark', r, 0.05, T(x + 0.005, y, z, 0, 0, H), r, 28);
            tor(G, 'chrome', r, 0.013 * k, T(x + 0.03, y, z, 0, H));
            for (const o of [-0.4, 0, 0.4]) bar(G, 'steel', V(x + 0.03, y + o * r, z - r * 0.9), V(x + 0.03, y + o * r, z + r * 0.9), 0.005 * k);
          }
        if (f == 9) {
          fond();
          const x = XA(y, 0) + 0.05;
          for (const g of Z)
            for (let i = 0; i < 3; i++)
              pipe(
                G,
                'chrome',
                [0.08, 0.4, 0.75, 0.96 - i * 0.1].map((u, j) =>
                  V(XA(y, g * u * w) + 0.045, y + h * (0.2 - i * 0.2) + h * 0.16 * Math.sin(j * 0.9), g * u * w),
                ),
                (0.016 - i * 0.002) * k,
              );
          cyl(G, 'chrome', 0.062 * k, 0.02, T(x, y, 0, 0, 0, H), 0.062 * k, 26);
          cyl(G, 'red', 0.046 * k, 0.026, T(x, y, 0, 0, 0, H), 0.046 * k, 26);
        }
      }
      const hy = Math.min(q.lo + 0.42 * k, (q.lo + q.yb) / 2 + 0.2 * k),
        yr = B.anc?.avant ? ay : hy;
      if (a == 1)
        for (const z of Z) {
          const x9 = q.x0 + 0.04,
            L = Math.min(1.1, (q.x1 - q.x0) * 0.28),
            w = wr * 0.84,
            t = (d) => {
              const v = RY(V(q.x0 + d, q.top(q.x0 + d) + 0.6, z * w), V(0, -1, 0), 4);
              return v ? q.top(q.x0 + d) + 0.6 - v : q.top(q.x0 + d) - 0.1;
            };
          coque(
            G,
            C,
            [
              [x9 - 0.1, t(0.08) - 0.12, t(0.08) + 0.22 * k, 0.03, 0.015, 0.015],
              [x9 + L * 0.3, t(L * 0.3) - 0.06, t(L * 0.3) + 0.15 * k, 0.034, 0.015, 0.015],
              [x9 + L * 0.75, t(L * 0.75) - 0.04, t(L * 0.75) + 0.05 * k, 0.026, 0.012, 0.012],
              [x9 + L, t(L) - 0.03, t(L) + 0.008, 0.014, 0.005, 0.005],
            ],
            6,
            T(0, 0, z * w),
          );
          for (const d of [0, 0.11]) {
            ball(G, 'chrome', x9 - 0.1, t(0.08) - 0.02 + d * k, z * w, 0.05 * k, 0.045 * k, 0.045 * k);
            ball(G, 'lampr', x9 - 0.15, t(0.08) - 0.02 + d * k, z * w, 0.075 * k, 0.032 * k, 0.032 * k);
          }
        }
      if (a == 2)
        for (const z of Z)
          for (const u of [0.52, 0.8]) {
            const r = 0.066 * k;
            rond(XR(yr, z * wr * u) - 0.015, yr, z * wr * u, r, 'lampr', -1);
          }
      if (a == 3) {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const z0 = (-0.88 + (1.76 * i) / n) * wr,
            z1 = (-0.88 + (1.76 * (i + 1)) / n) * wr,
            P = V(XR(yr, z0) - 0.02, yr, z0),
            Q = V(XR(yr, z1) - 0.02, yr, z1);
          bar(G, 'dark', P, Q, 0.034 * k);
          bar(G, 'ledr', P.clone().add(V(-0.024 * k, 0, 0)), Q.clone().add(V(-0.024 * k, 0, 0)), 0.014 * k);
        }
      }
      if (a == 4) {
        const y = q.lo + 0.02,
          x = XR(y + 0.12, 0);
        box(G, 'dark', 0.4 * k, 0.025, wr * 1.5, T(x + 0.08 * k, y, 0, 0, 0, -0.2), 0.006);
        for (let i = -3; i < 4; i++)
          pan(
            G,
            'dark',
            [
              [-0.2 * k, -0.03],
              [0.16 * k, -0.05],
              [0.16 * k, 0.02],
              [-0.16 * k, 0.13 * k],
            ],
            0.014,
            T(x + 0.06 * k, y, i * wr * 0.23),
          );
      }
      if (a == 5) {
        const P = q.prof.filter((p) => p[0] > q.x0 + 0.12 && p[0] < q.x0 + (q.x1 - q.x0) * 0.26),
          n = 5;
        if (P.length > 1)
          for (let i = 0; i < n; i++) {
            const x = P[0][0] + ((P[P.length - 1][0] - P[0][0]) * (i + 0.5)) / n,
              y = q.top(x),
              w = wr * 0.62;
            for (const z of Z) bar(G, 'dark', V(x, y - 0.05, z * w * 0.9), V(x, y + 0.05 * k, z * w * 0.9), 0.01);
            box(G, 'dark', 0.1 * k, 0.012, w * 2, T(x, y + 0.05 * k, 0, 0, 0, 0.3), 0.003);
          }
      }
      if (a == 6) {
        const y = q.lo + 0.16 * k,
          x = XR(y, 0);
        box(G, 'dark', 0.05, 0.17 * k, 0.42 * k, T(x - 0.01, y, 0), 0.03);
        for (const z of Z) {
          cyl(G, 'chrome', 0.07 * k, 0.16 * k, T(x - 0.05 * k, y, z * 0.095 * k, 0, 0, H), 0.07 * k, 28);
          cyl(G, 'dark', 0.056 * k, 0.166 * k, T(x - 0.052 * k, y, z * 0.095 * k, 0, 0, H), 0.056 * k, 26);
        }
      }
      if (a == 7)
        for (const z of Z)
          for (let i = 0; i < 4; i++) {
            const y = yr + (i - 1) * 0.085 * k,
              x = XR(y, z * wr * 0.78);
            box(G, 'sombre', 0.04, 0.08 * k, 0.1 * k, T(x - 0.01, y, z * wr * 0.78), 0.012);
            box(G, i == 1 ? 'hv' : 'lampr', 0.03, 0.062 * k, 0.078 * k, T(x - 0.026, y, z * wr * 0.78), 0.012);
          }
      if (a == 8) {
        const y = yr - 0.02 * k,
          h = 0.16 * k,
          w = wr * 0.66;
        for (let i = 0; i < 13; i++) {
          const z = ((i - 6) / 6.5) * w;
          box(G, 'dark', 0.03, h, (w * 2) / 12.4, T(XR(y, z) - 0.008, y, z), 0.004);
        }
        for (let j = 0; j < 4; j++)
          pipe(
            G,
            'steel',
            [-1, -0.5, 0, 0.5, 1].map((u) => V(XR(y, u * w) - 0.028, y - h / 2 + ((j + 0.5) * h) / 4, u * w)),
            0.007 * k,
          );
      }
      if (a == 9) {
        pipe(
          G,
          'chrome',
          [-0.85, -0.45, 0, 0.45, 0.85].map((u) => V(XR(yr + 0.1 * k, u * wr) - 0.014, yr + 0.1 * k, u * wr)),
          0.014 * k,
        );
        const x = XR(yr + 0.1 * k, 0);
        cyl(G, 'chrome', 0.06 * k, 0.03, T(x - 0.02, yr + 0.1 * k, 0, 0, 0, H), 0.06 * k, 26);
        cyl(G, 'body2', 0.044 * k, 0.036, T(x - 0.021, yr + 0.1 * k, 0, 0, 0, H), 0.044 * k, 26);
      }
      if (c) {
        const R = B.wheels.map((w) => {
            const p = w.parent;
            p.updateWorldMatrix(true, false);
            const v = B.worldToLocal(p.getWorldPosition(V(0, 0, 0)));
            return [v.x, v.y];
          }),
          xs = [...new Set(R.map((p) => +p[0].toFixed(2)))].sort((x, y) => x - y),
          Rr = Math.max(...R.map((p) => p[1])) * 1.28,
          xa = xs.length > 1 ? xs[xs.length - 2] + Rr : q.x0 + 0.5,
          xb = xs.length > 1 ? xs[xs.length - 1] - Rr : q.x1 - 0.5,
          n = 10,
          y0 = q.lo + 0.12 * k,
          y1 = Math.min(q.yb + 0.2 * k, q.lo + 0.5 * k),
          L = (y, z, g, u0 = 0, u1 = 1) =>
            Array.from({ length: n + 1 }, (_, i) => {
              const x = xa + (xb - xa) * (u0 + ((u1 - u0) * i) / n);
              return V(x, y, z * (ZT(x, y, z) + g));
            }),
          plaq = (m, ya, yb, z, g, u0 = 0, u1 = 1) => {
            const A = L(ya, z, g, u0, u1),
              D = L(yb, z, g, u0, u1),
              P = [];
            for (let i = 0; i < n; i++) {
              const q9 = [A[i], A[i + 1], D[i + 1], D[i]];
              for (const j of z > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.push(...q9[j].toArray());
            }
            const g9 = new THREE.BufferGeometry();
            g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
            g9.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
            smooth(g9);
            put(G, m, g9);
          };
        if (xb - xa > 0.3)
          for (const z of Z) {
            if (c == 1) {
              plaq('wood', y0, y1, z, 0.008);
              for (const y of [y0, (y0 + y1) / 2, y1]) pipe(G, 'bois9' in mats ? 'bois9' : 'wood', L(y, z, 0.014), 0.014 * k);
              for (const u of [0, 0.33, 0.66, 1]) {
                const x = xa + (xb - xa) * u;
                bar(G, 'bois9' in mats ? 'bois9' : 'wood', V(x, y0, z * (ZT(x, y0, z) + 0.014)), V(x, y1, z * (ZT(x, y1, z) + 0.014)), 0.015 * k);
              }
            }
            if (c == 2) {
              pipe(G, 'chrome', L((y0 + y1) / 2, z, 0.01), 0.014 * k);
              pipe(G, 'chrome', L((y0 + y1) / 2 - 0.05 * k, z, 0.008, 0.1, 0.9), 0.007 * k);
            }
            if (c == 3) {
              for (let i = 0; i < n; i++) {
                const A = L(q.lo + 0.05, z, 0.02);
                box(
                  G,
                  C,
                  (xb - xa) / n + 0.012,
                  0.13 * k,
                  0.05,
                  T((A[i].x + A[i + 1].x) / 2, q.lo + 0.015, (A[i].z + A[i + 1].z) / 2, 0, -Math.atan2(A[i + 1].z - A[i].z, A[i + 1].x - A[i].x)),
                  0.012,
                );
              }
              pipe(
                G,
                'dark',
                L(q.lo + 0.05, z, 0.05).map((p) => V(p.x, q.lo - 0.05 * k, p.z)),
                0.012 * k,
              );
            }
            if (c == 4) {
              plaq('body2', (y0 + y1) / 2 - 0.05 * k, (y0 + y1) / 2 + 0.05 * k, z, 0.006, 0, 0.72);
              const A = L((y0 + y1) / 2, z, 0.009, 0.7, 1),
                P = [],
                u = 0.11 * k;
              for (let i = 0; i < n; i++) {
                const h = (v) => u * (1 - v / n),
                  a9 = A[i],
                  b9 = A[i + 1],
                  q9 = [V(a9.x, a9.y - h(i), a9.z), V(b9.x, b9.y - h(i + 1), b9.z), V(b9.x, b9.y + h(i + 1), b9.z), V(a9.x, a9.y + h(i), a9.z)];
                for (const j of z > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.push(...q9[j].toArray());
              }
              const g9 = new THREE.BufferGeometry();
              g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
              g9.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
              smooth(g9);
              put(G, 'body2', g9);
            }
            if (c == 6) {
              const m9 = Math.max(6, Math.round((xb - xa) / (0.085 * k)));
              for (let i = 0; i < m9; i++)
                for (const j of [0, 1]) {
                  const ya = (y0 + y1) / 2 + (j - 1) * 0.085 * k,
                    xA = xa + ((xb - xa) * i) / m9,
                    xB = xa + ((xb - xa) * (i + 1)) / m9,
                    S = [
                      [xA, ya],
                      [xB, ya],
                      [xB, ya + 0.085 * k],
                      [xA, ya + 0.085 * k],
                    ].map(([x, y]) => V(x, y, z * (ZT(x, y, z) + 0.006))),
                    P = [];
                  for (const n9 of z > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) P.push(...S[n9].toArray());
                  const g9 = new THREE.BufferGeometry();
                  g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
                  g9.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2));
                  g9.computeVertexNormals();
                  put(G, (i + j) % 2 ? 'white' : 'dark', g9);
                }
            }
            if (c == 7)
              for (const [o, r9, m9] of [
                [0.04, 0.009, 'white'],
                [0, 0.005, 'gold'],
              ])
                pipe(G, m9, L((y0 + y1) / 2 + o * k, z, 0.004), r9 * k);
            if (c == 8)
              for (let i = 0; i < 4; i++) {
                const x = xb - (0.05 + i * 0.075) * k,
                  y = (y0 + y1) / 2 + 0.05 * k,
                  zz = z * ZT(x, y, z);
                box(G, 'dark', 0.032 * k, 0.17 * k, 0.02, T(x, y, zz, 0, 0, 0.25), 0.01);
                box(G, C, 0.014 * k, 0.17 * k, 0.03, T(x + 0.022 * k, y, zz, 0, 0, 0.25), 0.005);
              }
            if (c == 9)
              [
                [0.1, 0.62, 0.05],
                [0.02, 0.8, 0.055],
                [-0.06, 0.5, 0.045],
              ].forEach(([o, l9, e9], h9) => {
                for (const [m9, f9, g8] of [
                  ['red', 1, 0.006],
                  ['body2', 0.52, 0.01],
                ]) {
                  const P = [],
                    N9 = 12,
                    bord9 = (i, v) => {
                      const u = i / N9,
                        x = xb - 0.01 - Math.min(l9 * k, (xb - xa) * 0.9) * u * (f9 < 1 ? 0.8 : 1),
                        y = (y0 + y1) / 2 + (o + 0.035 * Math.sin(u * 5 + h9)) * k + v * e9 * k * f9 * (1 - u) ** 0.8;
                      return V(x, y, z * (ZT(x, y, z) + g8));
                    };
                  for (let i = 0; i < N9; i++) {
                    const S = [bord9(i, -1), bord9(i + 1, -1), bord9(i + 1, 1), bord9(i, 1)];
                    for (const n9 of z > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) P.push(...S[n9].toArray());
                  }
                  const g9 = new THREE.BufferGeometry();
                  g9.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
                  g9.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
                  g9.computeVertexNormals();
                  put(G, m9, g9);
                }
              });
            if (c == 10) for (let i = 0; i < 6; i++) pipe(G, C, L(y0 + ((i + 0.5) * (y1 - y0)) / 6, z, 0.004), 0.017 * k);
            if (c == 5) {
              plaq('alu', y0, y0 + 0.2 * k, z, 0.008);
              for (const y of [y0 + 0.02, y0 + 0.18 * k]) for (const p of L(y, z, 0.012)) sph(G, 'steel', 0.009 * k, T(p.x, p.y, p.z));
            }
          }
      }
    });
    bake(G);
    OWN = 0;
  }
  /* renforts du châssis : on les voit entre les tubes, et sous la caisse */
  const NOE = {
    moto: [[0.7, 1.4], [-0.58, 1.28], [-0.5, 0.4], [0.5, 0.4], 0.155],
    mob: [[0.52, 1.16], [-0.42, 0.98], [-0.3, 0.72], [0.16, 0.78], 0.09],
    velo: [[0.72, 1.44], [-0.4, 1.36], [-0.12, 0.62], [0.1, 0.78], 0.03],
  };
  function renfort2(B, t, s, v, m) {
    const G = grp(B),
      mf = s.mf | 0,
      W = (q) => V(q[0], q[1], q[2]),
      lp = (p, q, k) => [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * k),
      tube = (p, q, r) => bar(G, m, W(p), W(q), r),
      boule = (p, r) => sph(G, m, r, T(...p)),
      t3 = tkc(s),
      an = (p, q, k, r) => {
        const c = W(lp(p, q, k)),
          d = W(q);
        for (const [o, role, e] of [
          [0, 'bleu', 0.008],
          [0.02, 'gold', 0.006],
        ]) {
          const n = d.clone().sub(c).normalize();
          tor(G, role, r, e, new THREE.Matrix4().lookAt(c, d, V(0, 0, 1)).setPosition(c.clone().addScaledVector(n, o)));
        }
      };
    /* une tôle à trois ou quatre coins, épaisse de e, posée exactement entre ses points */
    const tole = (L, e, role = m) => {
      const A = L.map(W),
        n = A[1]
          .clone()
          .sub(A[0])
          .cross(A[2].clone().sub(A[0]))
          .normalize()
          .multiplyScalar(e / 2),
        U = A.map((p) => p.clone().add(n)),
        D = A.map((p) => p.clone().sub(n)),
        P = [],
        f = (...q) => q.forEach((p) => P.push(p.x, p.y, p.z));
      for (let i = 1; i + 1 < A.length; i++) {
        f(U[0], U[i], U[i + 1]);
        f(D[0], D[i + 1], D[i]);
      }
      for (let i = 0; i < A.length; i++) {
        const j = (i + 1) % A.length;
        f(U[i], D[i], D[j]);
        f(U[i], D[j], U[j]);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      put(G, role, g);
      return n;
    };
    const gousset = (p, q, u, k = 0.2) => tole([p, lp(p, q, k), lp(p, u, k)], 0.012),
      rivets = (p, q, n, z) => {
        for (let i = 0; i < n; i++) {
          const c = lp(p, q, (i + 0.5) / n);
          sph(G, 'steel', 0.0085, T(c[0], c[1], c[2] + z));
        }
      };
    if (t == 'velo') {
      const c = [-0.1, 0.55, 0],
        S = [-0.42, 1.42, 0],
        h = [0.8, 1.5, 0],
        h2 = [0.86, 1.25, 0],
        q0 = [0.036, 0.05, 0.06][mf] * t3;
      if (v == 1) {
        gousset(c, S, h2, 0.17);
        gousset(S, h, c, 0.14);
        gousset(h, S, h2, 0.18);
        gousset(h2, c, h, 0.16);
      }
      if (v == 2)
        for (const [p, q] of [
          [c, S],
          [S, c],
          [S, h],
          [h, S],
          [c, h2],
          [h2, c],
        ])
          an(p, q, 0.1, q0 + 0.006);
      const bas = (k) => {
          const p = lp(h2, c, k);
          return [p[0] + 0.045, p[1] - 0.065, 0];
        },
        haut = (k) => {
          const p = lp(S, h, k);
          return [p[0], p[1] - 0.12, 0];
        };
      if (v == 3) {
        tube(bas(0.12), bas(0.9), 0.02 * t3);
        for (const k of [0.12, 0.5, 0.9]) tube(lp(h2, c, k), bas(k), 0.015);
        boule(bas(0.12), 0.022 * t3);
        boule(bas(0.9), 0.022 * t3);
      }
      if (v == 4) {
        tube(haut(0.06), haut(0.93), 0.013);
        for (let i = 0; i < 7; i++) {
          const k = 0.06 + i * 0.145,
            e = Math.min(0.93, k + 0.145);
          tube(i % 2 ? haut(k) : lp(S, h, k), i % 2 ? lp(S, h, e) : haut(e), 0.0095);
        }
        tube(lp(S, h, 0.06), haut(0.06), 0.011);
        tube(lp(S, h, 0.93), haut(0.93), 0.011);
      }
      if (v == 5)
        for (const z of [-1, 1]) {
          const o = z * (q0 + 0.004),
            P = (p) => [p[0], p[1], o];
          tole([P(lp(S, h, 0.04)), P(lp(S, h, 0.95)), P(haut(0.9)), P(haut(0.1))], 0.008);
          rivets(P(lp(S, h, 0.06)), P(lp(S, h, 0.93)), 9, z * 0.006);
          rivets(P(haut(0.13)), P(haut(0.87)), 8, z * 0.006);
        }
      bake(G);
      return;
    }
    if (t == 'mob') {
      const L = [
          [0.72, 1.5, 0],
          [0.54, 1.12, 0],
          [0.16, 0.84, 0],
          [-0.34, 0.8, 0],
          [-0.46, 1.0, 0],
        ],
        cv = new THREE.CatmullRomCurve3(L.map(W)),
        r0 = [0.05, 0.06, 0.088][mf] * t3,
        lo = new THREE.CatmullRomCurve3([
          V(0.5, 1.05, 0),
          V(0.42, 0.86, 0.05),
          V(0.27, 0.7, 0.075),
          V(-0.1, 0.63, 0.075),
          V(-0.3, 0.71, 0.06),
          V(-0.37, 0.84, 0),
        ]),
        hi = (u) => cv.getPoint(0.27 + u * 0.5),
        bas = (u, z) => {
          const p = lo.getPoint(u);
          return [p.x, p.y, p.z * z];
        },
        A = (p) => [p.x, p.y, p.z],
        ax = (u, z) => {
          const p = hi(u);
          return [p.x, p.y, z * Math.min(r0 * 0.6, 0.05)];
        };
      if (v == 1)
        for (const z of mf == 1 ? [-1, 1] : [0]) {
          const o = (p) => [p[0], p[1], z * 0.092];
          gousset(o(L[1]), o(L[0]), o(L[2]), 0.3);
          gousset(o(L[3]), o(L[2]), o(L[4]), 0.34);
        }
      if (v == 2)
        for (const u of [0.06, 0.3, 0.55, 0.8, 0.95]) {
          const p = A(cv.getPoint(u)),
            q = A(cv.getPoint(Math.min(1, u + 0.04)));
          an(p, q, 0, r0 * (mf == 1 ? 2.1 : 1.1) + 0.004);
        }
      if (v > 2)
        for (const z of [-1, 1]) {
          if (mf || v == 3) {
            const P = [];
            for (let i = 0; i <= 16; i++) {
              const p = bas(i / 16, z);
              P.push(V(p[0], p[1] - (v == 3 ? 0.045 * Math.sin((i / 16) * PI) : 0), p[2] * (v == 3 ? 1.12 : 1)));
            }
            pipe(G, m, P, 0.017 * t3);
          }
          if (v == 3) tube(ax(0.5, z), [bas(0.5, z)[0], bas(0.5, z)[1] - 0.045, bas(0.5, z)[2] * 1.12], 0.013);
          if (v == 4) {
            const n = 5;
            for (let i = 0; i < n; i++) {
              const a = 0.1 + i * 0.16,
                b = a + 0.08,
                c = a + 0.16;
              tube(ax(a, z), bas(b, z), 0.0095);
              if (i < n) tube(bas(b, z), ax(Math.min(0.95, c), z), 0.0095);
            }
          }
          if (v == 5) {
            const n = 10;
            for (let i = 0; i < n; i++) {
              const a = 0.06 + (0.88 * i) / n,
                b = 0.06 + (0.88 * (i + 1)) / n,
                o = (p) => [p[0], p[1], p[2] + z * 0.014];
              tole([o(ax(a, z)), o(ax(b, z)), o(bas(b, z)), o(bas(a, z))], 0.008);
              const q = lp(o(ax((a + b) / 2, z)), o(bas((a + b) / 2, z)), 0.08),
                w = lp(o(ax((a + b) / 2, z)), o(bas((a + b) / 2, z)), 0.9);
              sph(G, 'steel', 0.008, T(q[0], q[1], q[2] + z * 0.007));
              sph(G, 'steel', 0.008, T(w[0], w[1], w[2] + z * 0.007));
            }
          }
        }
      bake(G);
      return;
    }
    /* moto et side-car. En acier : un double tube fermé. En alu ou en composite : une poutre, une patte moteur, une boucle arrière */
    for (const z of [-1, 1]) {
      const Z = z * 0.15;
      if (!mf) {
        const a = [0.74, 1.44, Z * 0.3],
          e = [0.52, 0.36, Z],
          c = [-0.5, 0.36, Z],
          d = [-0.6, 1.3, Z],
          rr = 0.031 * t3;
        if (v == 1) {
          gousset(a, d, e, 0.17);
          gousset(d, a, c, 0.16);
          gousset(c, d, e, 0.16);
          gousset(e, c, a, 0.16);
        }
        if (v == 2)
          for (const [p, q] of [
            [a, d],
            [d, a],
            [a, e],
            [e, a],
            [e, c],
            [c, e],
            [c, d],
            [d, c],
          ])
            an(p, q, 0.085, rr + 0.006);
        if (v == 3) {
          const p = lp(e, a, 0.2),
            q = [0.44, 0.275, Z * 1.05],
            u = [-0.42, 0.275, Z * 1.05],
            w = lp(c, d, 0.2);
          tube(p, q, 0.021 * t3);
          tube(q, u, 0.021 * t3);
          tube(u, w, 0.021 * t3);
          boule(q, 0.025 * t3);
          boule(u, 0.025 * t3);
          for (const k of [0.3, 0.7]) tube(lp(q, u, k), lp(e, c, k), 0.014);
        }
        if (v > 3) {
          const U = lp(a, e, 0.3),
            R = lp(d, c, 0.36),
            O = (p) => [p[0], p[1], p[2] + z * 0.022],
            n = 5;
          if (v == 4) {
            tube(U, R, 0.016);
            for (let i = 0; i < n; i++) {
              tube(lp(a, d, 0.1 + i * 0.17), lp(U, R, 0.12 + i * 0.17), 0.011);
              if (i < n) tube(lp(U, R, 0.12 + i * 0.17), lp(a, d, Math.min(0.95, 0.27 + i * 0.17)), 0.011);
            }
            tube(lp(d, c, 0.04), lp(U, R, 0.8), 0.011);
          } else {
            const p = [lp(a, d, 0.06), lp(a, d, 0.97), lp(d, c, 0.3), lp(a, e, 0.26)].map(O);
            tole(p, 0.01);
            rivets(p[0], p[1], 12, z * 0.008);
            rivets(p[3], p[2], 11, z * 0.008);
            rivets(lp(p[0], p[3], 0.1), lp(p[0], p[3], 0.95), 3, z * 0.008);
            const b = lp(p[0], p[1], 0.5),
              f = lp(p[3], p[2], 0.5),
              o = [0, 0, z * 0.007],
              y = (q, w, k) => lp(q, w, k).map((x, i) => x + o[i]);
            tole(
              [
                y(lp(p[0], p[1], 0.2), lp(p[3], p[2], 0.2), 0.3),
                y(lp(p[0], p[1], 0.8), lp(p[3], p[2], 0.8), 0.3),
                y(lp(p[0], p[1], 0.8), lp(p[3], p[2], 0.8), 0.72),
                y(lp(p[0], p[1], 0.2), lp(p[3], p[2], 0.2), 0.72),
              ],
              0.006,
              'raw',
            );
          }
        }
      } else {
        const zb = z * (mf == 1 ? 0.178 : 0.155),
          a = [0.6, 1.36, zb * 0.8],
          h = [0.44, mf == 1 ? 0.6 : 0.52, zb * 0.92],
          c = [-0.48, 0.6, zb * 0.94],
          b = [0.1, mf == 1 ? 1.15 : 1.08, zb],
          d = [mf == 1 ? -0.66 : -0.6, 1.3, Z],
          hc = [0.44, mf == 1 ? 1.2 : 1.24, zb * 0.95];
        if (v == 1) {
          gousset(hc, h, b, 0.26);
          gousset(b, d, c, 0.24);
          gousset(c, d, b, 0.2);
        }
        if (v == 2)
          for (const [p, q, R] of [
            [a, b, 0.1],
            [c, b, 0.11],
            [h, hc, 0.045],
            [d, b, 0.034],
          ])
            an(p, q, 0.06, R * t3 ** 0.5 + 0.006);
        if (v == 3) {
          const q = [0.36, 0.33, zb * 0.95],
            u = [-0.4, 0.33, zb * 0.95];
          tube(h, q, 0.022 * t3);
          tube(q, u, 0.022 * t3);
          tube(u, [-0.5, 0.42, zb * 0.9], 0.022 * t3);
          boule(q, 0.026 * t3);
          boule(u, 0.026 * t3);
        }
        if (v == 4) {
          const n = 4;
          for (let i = 1; i <= n; i++) {
            const k = i / (n + 0.6);
            tube(lp(b, d, k), lp(b, c, k), 0.012);
            if (i < n) tube(lp(b, c, k), lp(b, d, (i + 1) / (n + 0.6)), 0.011);
          }
          tube(lp(b, d, 0.12), lp(b, d, 0.98), 0.013);
        }
        if (v == 5) {
          const O = (p) => [p[0], p[1], p[2] + z * 0.006],
            p = [lp(b, d, 0.1), lp(b, d, 0.92), lp(b, c, 0.8), lp(b, c, 0.12)].map(O);
          tole(p, 0.01);
          rivets(p[0], p[1], 8, z * 0.008);
          rivets(p[3], p[2], 8, z * 0.008);
          rivets(p[1], p[2], 5, z * 0.008);
        }
      }
    }
    bake(G);
  }
  function renfort(B, ty, s) {
    const v = s.cr | 0;
    if (!v) return;
    OWN = 1;
    const t = baseT(ty),
      F9 = v == 5 ? 'alu' : v == 4 ? 'steel' : 'frm';
    if (t != 'auto') {
      if (['scoot', 'trip'].includes(ty)) {
        const G = grp(B);
        for (const z of [-0.12, 0.12])
          for (let i = 0; i < 4; i++) bar(G, F9, V(0.3 - i * 0.18, i % 2 ? 0.4 : 0.3, z), V(0.12 - i * 0.18, i % 2 ? 0.3 : 0.4, z), 0.012);
        bake(G);
        return;
      }
      renfort2(B, t, s, v, s.mf == 2 && v != 2 ? 'frmc' : F9);
      return;
    }
    const F = B.frame || B,
      G = grp(F),
      W = B.wheels
        .map((w) => {
          const p = w.parent;
          return [p.position.x, p.position.y, Math.abs(p.position.z)];
        })
        .filter((p) => p[2] > 0.1),
      xs = W.map((p) => p[0]);
    if (!xs.length) return;
    const x0 = Math.min(...xs) + 0.18,
      x1 = Math.max(...xs) - 0.18,
      y = Math.min(...W.map((p) => p[1])) * 0.92,
      zz = Math.min(...W.map((p) => p[2])) * (ty == 'mono' ? 0.26 : 0.56),
      n = Math.max(3, Math.round((x1 - x0) / 0.5)),
      r = 0.016 * (1 + zz * 0.5),
      X = (i) => x0 + ((x1 - x0) * i) / n;
    if (v == 1)
      for (let i = 0; i <= n; i++)
        for (const z of [-1, 1])
          pan(
            G,
            F9,
            [
              [0, 0],
              [0.13, 0],
              [0, 0.13],
            ],
            0.014,
            T(X(i), y, z * zz, H, 0, z > 0 ? -H : 0).multiply(T(0, 0, 0)),
            0.003,
          );
    if (v == 2)
      for (let i = 0; i <= n; i++)
        for (const z of [-1, 1]) {
          tor(G, 'bleu', r * 2.4, r * 0.6, T(X(i), y, z * zz, 0, H));
          tor(G, 'gold', r * 2.4, r * 0.4, T(X(i) + 0.03, y, z * zz, 0, H));
        }
    if (v == 3)
      for (const z of [-1, 1]) {
        bar(G, F9, V(x0, y - 0.055, z * zz * 0.8), V(x1, y - 0.055, z * zz * 0.8), r * 1.5);
        for (let i = 0; i <= n; i++) bar(G, F9, V(X(i), y - 0.055, z * zz * 0.8), V(X(i), y + 0.02, z * zz), r);
      }
    if (v == 4)
      for (let i = 0; i < n; i++) {
        bar(G, F9, V(X(i), y, -zz), V(X(i + 1), y, zz), r * 0.8);
        bar(G, F9, V(X(i), y, zz), V(X(i + 1), y, -zz), r * 0.8);
        for (const z of [-1, 1]) {
          bar(G, F9, V(X(i), y, z * zz), V(X(i) + (x1 - x0) / n / 2, y + 0.12, z * zz), r * 0.7);
          bar(G, F9, V(X(i) + (x1 - x0) / n / 2, y + 0.12, z * zz), V(X(i + 1), y, z * zz), r * 0.7);
        }
      }
    if (v == 5) {
      box(G, F9, x1 - x0, 0.05, zz * 2, T((x0 + x1) / 2, y - 0.02, 0), 0.01);
      for (const z of [-1, 1]) {
        box(G, F9, x1 - x0, 0.12, 0.05, T((x0 + x1) / 2, y + 0.03, z * zz), 0.01);
        for (let i = 0; i <= n * 3; i++) sph(G, 'steel', 0.009, T(x0 + ((x1 - x0) * i) / n / 3, y + 0.06, z * (zz + 0.027)));
      }
    }
    bake(G);
  }
  function vehicle0(parent, ty, s, o = {}) {
    const B = grp(parent),
      C = o.role || 'veh';
    if (!o.role) boite(wx, ty);
    EN9 = s ? (s.en == 1 ? 1 : s.en == 2 || s.en == 5 || s.ca == 4 ? 2 : 0) : 0;
    OWN = 1;
    GJ = s?.mg | 0;
    TYR = o.role ? 'tyg' + GJ : 'tyr';
    for (let i = 0; i < 9; i++)
      mats['tyg' + i] ??= std({
        color: [0x1b1b1c, 0x6b4b2f, 0x0c0c0d, 0x333b45, 0x241a1c, 0x202224, 0x2a2618, 0x1c2430, 0x101112][i],
        roughness: [0.9, 0.86, 0.98, 0.62, 0.46, 0.8, 0.74, 0.6, 0.95][i],
        metalness: 0,
      });
    RJ = JM[s?.jm | 0];
    if (!o.role && s) tint(s);
    B.wheels = [];
    B.ty = ty;
    const t0 = ty;
    ty = baseT(ty);
    B.k = ty == 'auto' ? 1 : 0.53;
    B.R = ty == 'auto' ? 0.29 : ty == 'velo' ? 0.62 : ty == 'mob' ? 0.53 : 0.585;
    if (ty == 'auto') {
      t0 == 'auto' ? car(B, s, C, o) : Sim.TYPES[t0].vs ? grande(B, t0, s, C, o) : engin(B, t0, s, C, o);
      B.stand = grp(B);
      OWN = 0;
      bake(B);
      if (B.e2 && B.eng) {
        const e = B.eng,
          c = e.clone(true);
        e.updateMatrix();
        const m = e.matrix.clone(),
          w = m.clone().setPosition(e.position.x + B.e2, e.position.y, e.position.z);
        m.invert().multiply(w).decompose(c.position, c.quaternion, c.scale);
        e.add(c);
      }
      /* un long moteur recule jusqu'à la tôle arrière de l'autobus, pas au travers */ if (t0 == 'bus' && B.eng) {
        const e = B.eng,
          p9 = e.parent;
        p9.updateWorldMatrix(true, true);
        const b9 = new THREE.Box3().setFromObject(e).applyMatrix4(p9.matrixWorld.clone().invert()),
          d9 = B.x09 + 0.2 - b9.min.x;
        if (d9 > 0 && d9 < 3) e.position.x += d9;
      }
      return B;
    }
    const lw = s?.lw ?? 4,
      tk = Math.sqrt((s?.ep ?? 1.6) / 1.6);
    const es =
        { velo: 0.48, mob: 0.5, moto: 0.7 }[ty] *
        (s
          ? (s.cc / { velo: 49, mob: 65, moto: 200 }[ty]) ** 0.16 *
            (ty == 'moto' && !s.en
              ? Math.max(1, s.cc / 500) ** -0.1 * (s.cf || s.dt > 3 ? 1 : 0.92 ** Math.max(0, s.cy - 3)) * [1, 1, 1, 0.94, 0.86, 0.82][s.dt | 0]
              : 1)
          : 1),
      cs = s ? 0.1 + s.g * (ty == 'moto' ? 0.016 : 0.011) : 0.2;
    /* guidon, réservoir, selle, fourche, arrière : la ligne dessinée par le joueur */
    const q5 = (k) => ((s?.[k] ?? 5) - 5) / 5,
      gd = q5('gd'),
      rv = q5('rv'),
      se = q5('se'),
      fo = q5('fo'),
      qu = q5('qu'),
      gf = s?.gf | 0,
      gy = gd * 0.2 + [0, -0.13, 0.24, 0.03][gf],
      gx = (gd < 0 ? -gd * 0.14 : -gd * 0.06) + [0, 0.07, -0.1, 0][gf],
      sy = se * 0.13,
      fx = fo * 0.19,
      qx = -qu * 0.22;
    B.line = { gd: 1 };
    if (t0 == 'scoot' || t0 == 'trip') {
      B.R = t0 == 'scoot' ? 0.43 : 0.53;
      (t0 == 'scoot' ? scooter : triporteur)(B, s, C, o, { fx, gx, gy, sy, qx, qu, rv, es });
      B.anc =
        t0 == 'scoot'
          ? {
              caisse: [-1.45, 1.35, 0],
              pneus: [1.25, 0.1, 0],
              chas: [0, 0.5, 0.2],
              freins: [1.06, 0.43, 0.12],
              susp: [0.95, 0.8, 0.2],
              tole: [0.6, 1.1, 0.3],
              ligne: [-0.2, 1.7, 0.1],
              peint: [-1, 1, 0.35],
            }
          : {
              caisse: [1.4, 1.3, 0.4],
              pneus: [1.0, 0.1, 0.7],
              chas: [0, 0.6, 0.1],
              freins: [-1.2, 0.53, 0.15],
              susp: [-1.0, 1, 0.25],
              tole: [0.6, 1.0, 0.5],
              ligne: [-0.4, 1.8, 0.1],
              peint: [-0.2, 1.1, 0.1],
            };
    } else if (ty == 'velo') {
      const a = V(-1.15, 0.62, 0),
        b = V(1.2 + fx, 0.62, 0),
        c = V(-0.1, 0.55, 0),
        S = V(-0.42, 1.42, 0),
        h = V(0.8, 1.5, 0),
        h2 = V(0.86, 1.25, 0);
      const hw = 0.024 + lw * 0.0062,
        zf = Math.max(0.085, hw + 0.03),
        t3 = tkc(s),
        mf = s?.mf | 0;
      const dz = 0.014 + (s?.z ?? 3) * 0.022;
      wheel2(B, a, 0.62, hw, { sp: 20, drum: dz, tr: s?.tr, zm: s?.zm, d: s?.d, zf });
      wheel2(B, b, 0.62, hw, { sp: 20, drum: dz * 0.8, tr: s?.tr, zm: s?.zm, d: s?.d, zf });
      if (s) cyl(B.wheels[0], 'dark', cs, 0.025, T(0, 0, -Math.max(0.12, hw + 0.02), H));
      for (const p of [a, b]) {
        garde(B, C, p, 0.69, 0.042, hw, p == a ? 0.55 : 0.5, PI * 0.62);
        for (const z of [-zf, zf]) bar(B, 'metal', V(p.x, p.y, z), V(p.x + (p == a ? -0.5 : 0.47), p.y + 0.44, z * 0.5), 0.008);
      }
      {
        const F = mf ? FRA[mf] : C,
          q0 = [0.036, 0.05, 0.06][mf] * t3,
          ar = (z) => [
            [V(c.x, c.y, z * 0.5), V(a.x, a.y, z)],
            [V(S.x, S.y, z * 0.3), V(a.x, a.y, z)],
          ];
        for (const [p, q] of [
          [c, S],
          [S, h],
          [c, h2],
        ])
          bar(B, F, p, q, q0);
        for (const z of [-zf, zf]) for (const [p, q] of ar(z)) bar(B, F, p, q, q0 * 0.55);
        for (const p of [c, S, h, h2])
          mf == 2
            ? sph(B, F, q0 * 1.5, T(p.x, p.y, 0))
            : mf == 1
              ? tor(B, 'raw', q0 * 0.98, 0.012, T(p.x, p.y, 0, 0, H))
              : sph(B, F, q0 * 1.18, T(p.x, p.y, 0));
        if (mf == 1)
          for (const [p, q] of [
            [c, S],
            [S, h],
            [c, h2],
          ])
            for (const k of [0.2, 0.5, 0.8]) {
              const e = p.clone().lerp(q, k);
              tor(B, 'chrome', q0 * 1.01, 0.006, new THREE.Matrix4().lookAt(p, q, V(0, 0, 1)).setPosition(e));
            }
        bar(B, F, h2, V(0.77, 1.62, 0), 0.046 * t3 ** 0.5 + 0.006);
      }
      for (const z of [-zf, zf]) raide(B, V(1.2 + fx, 0.62, z), V(0.84, 1.3, z), () => bar(B, 'metal', V(0.84, 1.3, z), V(1.2 + fx, 0.62, z), 0.026));
      box(B, 'metal', 0.07, 0.06, zf * 2 + 0.05, T(0.84, 1.31, 0), 0.015);
      bar(B, 'metal', V(0.77, 1.6, 0), V(0.72 + gx * 0.5, 1.82 + gy * 0.4, 0), 0.03);
      pipe(
        B,
        'metal',
        [
          V(0.72 + gx, 1.82 + gy, -0.38),
          V(0.72 + gx * 0.8, 1.82 + gy * 0.8, -0.2),
          V(0.72 + gx * 0.5, 1.82 + gy * 0.4, 0),
          V(0.72 + gx * 0.8, 1.82 + gy * 0.8, 0.2),
          V(0.72 + gx, 1.82 + gy, 0.38),
        ],
        0.028,
      );
      for (const z of [-0.42, 0.42]) {
        bar(B, 'rubber', V(0.72 + gx, 1.82 + gy, z - 0.09), V(0.72 + gx, 1.82 + gy, z + 0.09), 0.04);
        bar(B, 'metal', V(0.8 + gx, 1.8 + gy, z), V(0.86 + gx, 1.76 + gy, z * 0.55), 0.012);
      }
      pipe(B, 'dark', [V(0.8 + gx, 1.8 + gy, 0.24), V(1.0, 1.75 + gy * 0.5, 0.16), V(0.92, 1.4, 0.1), V(0.7, 1.3, 0.06)], 0.012);
      const T9 = DZ('pt');
      if (T9) tete9(B, C, s, 1.02, 1.52, 0.11, T9);
      else if (EN9 == 1) masque(B, 1.03, 1.52, 0.62, 0.05);
      else {
        cyl(B, EN9 ? 'bleu' : 'metal', 0.112, 0.1, T(1.0, 1.52, 0, 0, 0, H), 0.07);
        cyl(B, 'glass', 0.108, 0.02, T(1.095, 1.52, 0, 0, 0, H));
      }
      if (!T9) feu(B, s, 1.108, 1.52, 0.1);
      if (DZ('pq')) queue9b(B, C, s, -1.34 + qx * 0.4, 1.36, 0.2, -0.76 + qx * 0.3, 1.56 + sy, DZ('pq'));
      if (!DZ('pq')) cyl(B, 'lampr', 0.045, 0.04, T(-1.74, 0.95, 0, 0, 0, H));
      bar(B, 'dark', V(-1.74, 0.95, 0), V(-1.6, 1.0, 0), 0.016);
      bar(B, 'metal', S, V(-0.46, 1.6 + sy, 0), 0.03);
      if (DZ('ps')) selle9(B, C, -0.46 + qx * 0.3, 1.62 + sy, 0.56 + qu * 0.08, 0.28, DZ('ps'), 1.61 + sy);
      else {
        ball(B, 'leather', -0.5 + qx * 0.3, 1.65 + sy, 0, 0.27 + qu * 0.05, 0.06, 0.16);
        ball(B, 'leather', -0.24, 1.66 + sy, 0, 0.2, 0.045, 0.07);
      }
      for (const z of [-0.08, 0.08]) tor(B, 'metal', 0.05, 0.012, T(-0.58, 1.58 + sy, z, H));
      if (EN9 == 2 && !RP9()) {
        bouteille(B, T(0.22, 1.4, 0, 0, 0, H + 0.09), 0.105, 0.8);
        for (const o of [-0.2, 0.2]) tor(B, 'steel', 0.112, 0.01, T(0.22, 1.4, 0, 0, 0, 0.09).multiply(T(o, 0, 0, 0, H)));
      } else if (DZ('pr')) reserv9(B, C, 0.22, 1.36, 0.09, 0.86 + rv * 0.14, 0.3 + rv * 0.04, 0.13 + rv * 0.03, DZ('pr'));
      else if (PS('pr')) reserv(B, C, 0.22, 1.38, 0.09, 0.86 + rv * 0.14, 0.3, 0.15 + rv * 0.04, 1 + rv * 0.25);
      else if (!EN9) {
        const R = 0.15 + rv * 0.055,
          L = 0.62 + rv * 0.16;
        cyl(B, C, R, L, T(0.22, 1.42 - R * 0.13, 0, 0, 0, H + 0.09));
        for (const k of [-1, 1]) ball(B, C, 0.22 + (k * L) / 2, 1.42 - R * 0.13 + k * L * 0.045, 0, 0.1, R, R, 0.09);
        cyl(B, 'metal', 0.05, 0.05, T(0.36, 1.44 + R, 0));
      }
      if (DZ('pf')) flanc9(B, C, -0.4, 0.96, 0.06, 0.34, 0.4, DZ('pf'));
      if (PS('pf')) {
        const STY = PS('pf'),
          zc = -Math.max(0.12, hw + 0.02) - 0.03;
        if (STY == 1)
          pan(
            B,
            C,
            [
              [-1.3, 0.5],
              [-1.24, 0.8],
              [-0.2, 0.72],
              [0.02, 0.58],
              [-0.02, 0.42],
              [-0.3, 0.42],
            ],
            0.02,
            T(0, 0, zc),
          );
        if (STY == 2) {
          const L = [];
          for (let i = 0; i <= 10; i++) {
            const t = H + (i / 10) * PI;
            L.push([-1.15 + Math.cos(t) * 0.2, 0.62 + Math.sin(t) * 0.2]);
          }
          L.push([-0.1, 0.44]);
          for (let i = 0; i <= 8; i++) {
            const t = -H + (i / 8) * PI;
            L.push([-0.1 + Math.cos(t) * 0.16, 0.56 + Math.sin(t) * 0.16]);
          }
          pan(B, C, L, 0.03, T(0, 0, zc), 0.008);
        }
        if (STY == 3)
          coque(
            B,
            C,
            [
              [-1.78, 0.72, 0.92, 0.05, 0.04, 0.04],
              [-1.3, 0.5, 1.24, 0.1, 0.06, 0.05],
              [-0.7, 0.72, 1.34, 0.1, 0.05, 0.05],
              [-0.42, 1.0, 1.36, 0.07, 0.04, 0.04],
            ],
            6,
          );
        if (STY == 4) {
          for (const y of [0.5, 0.74]) bar(B, 'steel', V(-1.2, y, zc), V(0.02, y, zc), 0.012);
          for (let i = 0; i < 5; i++) bar(B, 'steel', V(-1.1 + i * 0.26, 0.5, zc), V(-1.1 + i * 0.26, 0.74, zc), 0.008);
          bar(B, 'steel', V(-1.15, 0.62, 0), V(-1.15, 0.62, zc), 0.014);
          bar(B, 'steel', V(-0.1, 0.55, 0), V(-0.1, 0.6, zc), 0.014);
        } else if (STY != 3) {
          bar(B, 'steel', V(-1.15, 0.62, 0), V(-1.15, 0.62, zc), 0.014);
          bar(B, 'steel', V(-0.1, 0.55, 0), V(-0.1, 0.55, zc), 0.014);
        }
      }
      cyl(B, 'dark', 0.13, 0.03, T(c.x, c.y, 0.1, H));
      bar(B, 'metal', V(c.x, c.y, 0.12), V(0.12, 0.4, 0.16), 0.018);
      box(B, 'rubber', 0.16, 0.05, 0.12, T(0.14, 0.39, 0.22), 0.015);
      box(B, 'metal', 0.55 + qu * 0.2, 0.03, 0.3, T(-1.15 + qx * 0.5, 1.36, 0), 0.008);
      if (s) {
        const e = (B.eng = engine(B, T(0.2, 0.5, 0), s));
        OWN = 1;
        e.scale.setScalar(es);
        const ze = zf + 0.12;
        ligne(B, B, e, s, {
          v: [[-0.25, 0.5, ze - 0.01]],
          a: [-0.42, 0.48, ze],
          u: [-1, 0.04, 0],
          r: 0.044,
          L: 0.56,
          f: [[[-0.62, 0.59, zf * 0.55], 0.36]],
          h: {
            v: [
              [-0.2, 0.62, ze - 0.01],
              [-0.3, 0.84, ze],
            ],
            a: [-0.42, 0.98, ze],
            u: [-1, 0.16, 0],
            L: 0.52,
            f: [
              [[-0.52, 1.3, zf * 0.2], 0.12],
              [[-0.78, 1.02, zf * 0.5], 0.7],
            ],
          },
        });
      }
      for (const z of [-0.42, 0.42]) bar(B, 'metal', V(0.72 + gx, 1.82 + gy, z * 0.84), V(0.815 + gx, 1.79 + gy, z * 0.84), 0.012);
      B.gui = {
        b: [1.04, 1.63, 0],
        f: [0.72 + gx * 0.8, 1.82 + gy * 0.8, 0.2],
        c: [0.92, 1.52, 0.06],
        p: [1.02, 1.3, 0],
        q: [0.84, 1.31, 0.05],
        g: [1.05, 1.34, 0],
        i: [0.62, 1.075, 0.02],
        j: [0.2, 0.77, 0.02],
        d: [0.3, 0.8, 0.04],
      };
      B.dim = [0.44, 0.42, 0.14];
      pilot(B, V(-0.42, 1.82 + sy, 0), V(0.72 + gx, 1.86 + gy, 0), V(0.03, 0.52, 0), V(0.2, 1.42, 0), 0.42, o.cloth, {
        on: o.rd,
        role: o.role,
        lo: o.lo,
        f: o.f,
        skin: o.skin,
        scarf: o.scarf,
      });
    } else if (ty == 'mob') {
      const a = V(-1.05, 0.53, 0),
        b = V(1.14 + fx, 0.53, 0);
      const dr = 0.07 + (s?.z ?? 4) * 0.017,
        da = 0.024 + (s?.am ?? 4) * 0.003,
        cs2 = 0.008 + (s?.sp ?? 4) * 0.002;
      const hr = 0.034 + lw * 0.0112,
        hf = hr * 0.84,
        zr = Math.max(0.115, hr + 0.032),
        zf = Math.max(0.11, hf + 0.034),
        t3 = tkc(s),
        mf = s?.mf | 0,
        F = mf ? FRA[mf] : C,
        up = s?.tr == 2 ? 0.035 : 0;
      wheel2(B, a, 0.53, hr, { sp: 18, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: zr });
      wheel2(B, b, 0.53, hf, { sp: 18, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf });
      if (s) cyl(B.wheels[0], 'dark', cs, 0.025, T(0, 0, -Math.max(0.14, hr + 0.02), H));
      garde(B, C, a, 0.625 + up, 0.06, hr, 0.4, PI * 0.72);
      garde(B, C, b, 0.615 + up, 0.055, hf, 0.55, PI * 0.6);
      /* cadre */
      {
        const L = [V(0.72, 1.5, 0), V(0.54, 1.12, 0), V(0.16, 0.84, 0), V(-0.34, 0.8, 0), V(-0.46, 1.0, 0)],
          cv = new THREE.CatmullRomCurve3(L);
        if (mf == 1) {
          const k = t3 ** 0.5;
          for (const g of [-1, 1]) {
            const z = g * 0.092;
            forge9(
              B,
              'frma',
              [
                [0.72, 1.5, g * 0.03, 0.09 * k, 0.05],
                [0.6, 1.24, g * 0.075, 0.125 * k, 0.046],
                [0.42, 1.0, z, 0.135 * k, 0.042 * k],
                [0.14, 0.86, z, 0.125 * k, 0.042 * k],
                [-0.18, 0.815, z, 0.125 * k, 0.042 * k],
                [-0.38, 0.86, z, 0.13 * k, 0.042 * k],
                [-0.47, 1.02, g * 0.08, 0.08 * k, 0.036],
              ],
              38,
            );
            forge9(
              B,
              'raw',
              [
                [0.42, 1.0, z, 0.03, 0.046 * k],
                [0.26, 0.905, z, 0.055, 0.046 * k],
                [0.02, 0.835, z, 0.058, 0.046 * k],
                [-0.2, 0.817, z, 0.03, 0.045 * k],
              ],
              20,
            );
            for (const [x, y] of [
              [0.5, 1.08],
              [-0.33, 0.84],
              [0.14, 0.86],
            ])
              vis9(B, x, y, z + g * 0.022 * k, g, 0.018);
          }
          for (const p of [
            [0.5, 1.08],
            [0.14, 0.86],
            [-0.33, 0.84],
          ])
            bar(B, 'frma', V(p[0], p[1], -0.09), V(p[0], p[1], 0.09), 0.024);
        } else if (mf == 2) {
          put(B, 'frmc', new THREE.TubeGeometry(cv, 34, 0.088 * t3 ** 0.75, 18), TS(0, 0, 0, 1, 1, 1.45));
          ball(B, 'frmc', -0.36, 0.84, 0, 0.2 * t3 ** 0.5, 0.12, 0.16 * t3 ** 0.4, 0.1);
        } else {
          put(B, C, new THREE.TubeGeometry(cv, 30, 0.05 * t3, 14), T());
          for (const z of [-0.075, 0.075]) {
            pipe(
              B,
              C,
              [V(0.545, 1.135, 0), V(0.47, 0.98, z * 0.7), V(0.28, 0.73, z), V(-0.1, 0.64, z), V(-0.32, 0.74, z * 0.8), V(-0.395, 0.865, 0)],
              0.024 * t3,
            );
            bar(B, C, V(0.2, 0.86, z * 0.5), V(0.14, 0.69, z), 0.018 * t3);
          }
          for (const i of [1, 3])
            tor(
              B,
              'frm',
              0.05 * t3 + 0.004,
              0.011,
              new THREE.Matrix4().lookAt(L[i], L[i].clone().add(cv.getTangent(i / 4)), V(0, 0, 1)).setPosition(L[i]),
            );
        }
        cyl(B, F, 0.062 + 0.012 * t3, 0.26, T(0.73, 1.48, 0, 0, 0, 0.32));
      }
      /* réservoir à cheval sur le cadre, coffre sous la selle */
      {
        const k = 1 + rv * 0.34,
          q = 1 + rv * 0.22;
        if (DZ('pr')) reserv9(B, C, 0.33, 1.145, 0.74, 0.62 * (1 + rv * 0.08), 0.3 * q, 0.15 * q, DZ('pr'));
        else if (EN9 == 1 && !RP9()) {
          coque(
            B,
            C,
            [
              [-0.02, 0.9, 1.02, 0.09, 0.04, 0.04],
              [0.26, 0.98, 1.2, 0.13, 0.05, 0.05],
              [0.52, 1.18, 1.36, 0.08, 0.04, 0.04],
            ],
            1,
          );
          for (const z of [-1, 1]) box(B, 'hv', 0.36, 0.016, 0.012, T(0.25, 1.08, z * 0.125, 0, 0, 0.62), 0.003);
        } else if (EN9 == 2 && !RP9()) {
          bouteille(B, T(0.27, 1.13, 0, 0, 0, 0.68 + H), 0.115, 0.6);
          for (const o of [-0.14, 0.14]) tor(B, 'steel', 0.122, 0.011, T(0.27, 1.13, 0, 0, 0, 0.68).multiply(T(o, 0, 0, 0, H)));
        } else if (PS('pr')) reserv(B, C, 0.33, 1.145, 0.74, 0.62 * (1 + rv * 0.08), 0.3, 0.15 * q, k);
        else {
          ball(B, C, 0.27, 1.07 + 0.05 * k, 0, 0.31 * (1 + rv * 0.1), 0.13 * k, 0.135 * q, 0.68);
          cyl(B, 'chrome', 0.05, 0.05, T(0.27 - 0.084 * k, 1.07 + 0.153 * k, 0, 0, 0, 0.68));
        }
      }
      const bo = mf == 2 ? 'frmc' : C,
        bz = Math.max(0.115, 0.1);
      if (DZ('pf')) flanc9(B, C, -0.52, 1.05, 0.13, 0.84, 0.34, DZ('pf'));
      if (DZ('pq')) queue9b(B, C, s, -1.42 + qx * 0.6, 1.24, 0.24, -0.86 + qx * 0.4, 1.5 + sy, DZ('pq'));
      const F9 = PS('pf'),
        n9 = (f) => {
          const o = STY;
          STY = F9;
          try {
            f();
          } finally {
            STY = o;
          }
        };
      n9(() => {
        if (DZ('pf')) return;
        if (STY == 1) {
          coque(
            B,
            C,
            [
              [-1.5, 1.2, 1.32, 0.05, 0.03, 0.03],
              [-1.0, 0.94, 1.27, 0.11, 0.04, 0.03],
              [-0.2, 0.9, 1.22, 0.13, 0.04, 0.03],
              [0.04, 0.98, 1.12, 0.07, 0.03, 0.03],
            ],
            1,
          );
          for (const z of [-1, 1])
            pan(
              B,
              'white',
              [
                [-0.92, 1.0],
                [-0.8, 1.17],
                [-0.22, 1.13],
                [-0.16, 0.97],
              ],
              0.012,
              T(0, 0, z * 0.131),
            );
        }
        if (STY == 2) {
          put(B, C, new THREE.SphereGeometry(1, 28, 18), TS(-0.52, 1.05, 0, 0.62, 0.2, 0.16, 0, 0, 0.06));
          for (const z of [-1, 1])
            pipe(B, 'chrome', [V(-1.08, 1.02, z * 0.06), V(-0.75, 1.05, z * 0.152), V(-0.3, 1.08, z * 0.152), V(0.04, 1.1, z * 0.07)], 0.012);
          coque(
            B,
            C,
            [
              [0.4, 0.46, 0.6, 0.27, 0.05, 0.03],
              [0.47, 0.52, 1.12, 0.31, 0.1, 0.05],
              [0.55, 0.74, 1.36, 0.26, 0.14, 0.08],
              [0.62, 1.04, 1.42, 0.14, 0.1, 0.06],
            ],
            6,
          );
        }
        if (STY == 3)
          coque(
            B,
            C,
            [
              [-1.72, 0.88, 1.06, 0.06, 0.05, 0.05],
              [-1.3, 0.62, 1.24, 0.2, 0.1, 0.08],
              [-0.7, 0.7, 1.26, 0.22, 0.1, 0.08],
              [-0.1, 0.88, 1.2, 0.15, 0.07, 0.06],
              [0.08, 0.98, 1.12, 0.07, 0.04, 0.04],
            ],
            7,
          );
        if (STY == 4) {
          box(B, C, 1.0, 0.32, 0.24, T(-0.52, 1.06, 0, 0, 0, 0.06), 0.012);
          for (const z of [-1, 1])
            for (const x of [-0.82, -0.52, -0.22]) box(B, C, 0.03, 0.3, 0.02, T(x, 1.06 + (x + 0.52) * 0.06, z * 0.126), 0.004);
          for (const z of [-1, 1])
            for (const x of [-0.95, -0.09]) for (const y of [-0.12, 0.12]) cyl(B, 'steel', 0.014, 0.014, T(x, 1.06 + y, z * 0.124, H), 0.014, 6);
        }
        if (!STY) box(B, bo, 0.98, 0.34, 0.2, T(-0.52, 1.06, 0, 0, 0, 0.06), 0.07);
      });
      for (const z of [-1, 1]) {
        if (!F9 && !DZ('pf')) box(B, ['white', 'glassd', 'bleu'][EN9], 0.7, EN9 ? 0.12 : 0.18, 0.02, T(-0.52, 1.08, z * bz, 0, 0, 0.06), 0.008);
        if (EN9 == 1 && !DZ('pf')) box(B, 'led', 0.66, 0.014, 0.024, T(-0.52, 1.15, z * bz, 0, 0, 0.06), 0.003);
        const zs = zr + 0.035;
        raide(B, V(a.x, a.y, z * zs), V(-1.02, 1.04, z * zs), () => bar(B, 'chrome', V(-1.02, 1.04, z * zs), V(a.x, a.y, z * zs), da));
        bar(B, 'dark', V(-1.02, 1.05, z * 0.08), V(-1.02, 1.05, z * (zs + 0.02)), 0.022);
        raide(B, V(a.x, a.y, z * zs), V(-1.02, 1.04, z * zs), () => {
          for (let i = 0; i < 6; i++) tor(B, 'red', da + 0.02, cs2, T(-1.025 - i * 0.004, 0.96 - i * 0.055, z * zs, H));
        });
        const p0 = V(-0.4, 0.78, z * 0.1),
          p1 = V(a.x, a.y, z * zr);
        if (mf == 1) {
          const d = p1.clone().sub(p0);
          box(
            B,
            'frma',
            d.length() + 0.06,
            0.075 * t3 ** 0.8,
            0.026,
            new THREE.Matrix4()
              .makeTranslation(p0.x + d.x / 2, p0.y + d.y / 2, p0.z + d.z / 2)
              .multiply(new THREE.Matrix4().makeBasis(d.clone().normalize(), V(0, 0, 1).cross(d.clone().normalize()).normalize(), V(0, 0, 1))),
            0.008,
          );
        } else bar(B, F, p0, p1, (mf == 2 ? 0.042 : 0.027) * t3 ** 0.8, (mf == 2 ? 0.034 : 0.025) * t3 ** 0.8);
      }
      bar(B, C, V(-0.42, 1.1, 0), V(-0.44, 1.42 + sy, 0), 0.05);
      if (DZ('ps')) selle9(B, C, -0.5 + qx * 0.5, 1.45 + sy, 0.74 + qu * 0.2, 0.3, DZ('ps'), 1.44 + sy);
      else box(B, 'leather', 0.72 + qu * 0.2, 0.13, 0.3, T(-0.5 + qx * 0.5, 1.49 + sy, 0, 0, 0, 0.04), 0.055);
      box(B, 'metal', 0.6 + qu * 0.18, 0.03, 0.3, T(-1.12 + qx * 0.5, 1.27, 0), 0.008);
      for (const z of [-zr - 0.02, zr + 0.02]) bar(B, 'metal', V(-1.36 + qx * 0.5 - qu * 0.09, 1.26, z * 0.85), V(-1.05, 0.6, z), 0.014);
      box(B, 'alu', 0.11, 0.05, zf * 2 + 0.09, T(0.78, 1.35, 0, 0, 0, 0.3), 0.015);
      for (const z of [-zf, zf]) {
        {
          const m = (t) => V(0.76 + (0.38 + fx) * t, 1.36 - 0.83 * t, z);
          raide(B, m(1), m(0), () => {
            bar(B, 'chrome', m(0), m(0.62), 0.036);
            bar(B, C, m(0.54), m(1), 0.05);
          });
        }
      }
      bar(B, 'alu', V(0.782, 1.335, 0), V(0.76, 1.4, 0), 0.06);
      bar(B, 'raw', V(0.692, 1.595, 0), V(0.685, 1.618, 0), 0.082);
      bar(B, 'chrome', V(0.692, 1.59, 0), V(0.654, 1.7, 0), 0.032);
      cyl(B, 'alu', 0.046, 0.1, T(0.652, 1.705, 0, H), 0.046, 20);
      for (const z of [-0.032, 0.032]) cyl(B, 'dark', 0.009, 0.012, T(0.64, 1.752, z), 0.009, 6);
      pipe(
        B,
        'chrome',
        [
          V(0.62 + gx, 1.84 + gy, -0.42),
          V(0.652 + gx * 0.8, 1.84 + gy, -0.21),
          V(0.652, 1.71, -0.07),
          V(0.652, 1.705, 0),
          V(0.652, 1.71, 0.07),
          V(0.652 + gx * 0.8, 1.84 + gy, 0.21),
          V(0.62 + gx, 1.84 + gy, 0.42),
        ],
        0.026,
      );
      for (const z of [-0.42, 0.42]) {
        bar(B, 'metal', V(0.62 + gx, 1.84 + gy, z * 0.82), V(0.715 + gx, 1.815 + gy, z * 0.82), 0.012);
        bar(B, 'rubber', V(0.62 + gx, 1.84 + gy, z - 0.1), V(0.62 + gx, 1.84 + gy, z + 0.07), 0.042);
        bar(B, 'metal', V(0.7 + gx, 1.82 + gy, z), V(0.78 + gx, 1.8 + gy, z * 0.5), 0.012);
      }
      const T9 = DZ('pt'),
        S9 = PS('pt');
      if (T9) {
        bar(B, 'dark', V(0.7, 1.49, 0), V(0.8, 1.52, 0), 0.045);
        tete9(B, C, s, 0.92, 1.52, 0.13, T9);
      } else if (EN9 == 1) {
        bar(B, 'dark', V(0.72, 1.49, 0), V(0.94, 1.52, 0), 0.05);
        masque(B, 0.95, 1.53, 0.85, 0.08);
      } else {
        const STY = S9;
        if (STY == 1) {
          coque(
            B,
            C,
            [
              [0.76, 1.42, 1.66, 0.13, 0.03, 0.03],
              [0.94, 1.38, 1.68, 0.16, 0.03, 0.03],
              [1.0, 1.42, 1.62, 0.13, 0.03, 0.03],
            ],
            1,
          );
          bar(B, 'dark', V(0.7, 1.5, 0), V(0.84, 1.52, 0), 0.05);
        } else if (STY == 3)
          coque(
            B,
            C,
            [
              [0.56, 1.4, 1.62, 0.1, 0.05, 0.05],
              [0.78, 1.3, 1.78, 0.19, 0.08, 0.08],
              [1.0, 1.36, 1.7, 0.16, 0.08, 0.08],
            ],
            6,
          );
        else cyl(B, C, STY == 2 ? 0.1 : 0.14, STY == 2 ? 0.28 : 0.2, T(STY == 2 ? 0.86 : 0.9, 1.52, 0, 0, 0, H + 0.05), STY == 2 ? 0.16 : 0.11);
        if (STY == 4) for (const z of [-0.05, 0, 0.05]) bar(B, 'steel', V(1.03, 1.39, z), V(1.03, 1.67, z), 0.008);
        if (EN9) tor(B, 'bleu', 0.14, 0.014, T(1.02, 1.53, 0, 0, H));
        cyl(B, 'glass', 0.128, 0.03, T(PS('pt') == 3 ? 1.155 : 1.05, 1.53, 0, 0, 0, H));
      }
      if (!T9) feu(B, s, 1.018, 1.53, 0.12);
      if (!DZ('pq')) box(B, 'lampr', 0.05, 0.1, 0.12, T(-1.68, 0.92, 0), 0.015);
      if ((PS('pb') && !DZ('pq')) || DZ('pb'))
        for (const z of [-1, 1]) bar(B, 'dark', V(-1.67, 0.92, z * 0.03), V(-1.48, 0.98, z * (hr + 0.02)), 0.012);
      if (s) {
        const e = (B.eng = engine(B, T(0.06, 0.36, 0), s));
        OWN = 1;
        e.scale.setScalar(es);
        const ze = Math.max(0.27, zr + 0.13),
          zh = zr + 0.035 + da + cs2 + 0.09;
        ligne(B, B, e, s, {
          v: [[-0.44, 0.37, ze - 0.04]],
          a: [-0.7, 0.35, ze],
          u: [-1, 0.07, 0],
          r: 0.06,
          L: 0.76,
          f: [
            [[-1.05, 0.53, zr + 0.02], 0.48],
            [[-0.4, 0.78, 0.1], 0.04],
          ],
          h: {
            v: [
              [-0.36, 0.5, ze - 0.04],
              [-0.46, 0.72, zh - 0.04],
            ],
            a: [-0.62, 0.9, zh],
            u: [-1, 0.12, 0],
            L: 0.68,
            f: [
              [[-0.62, 1.0, 0.08], 0.12],
              [[-1.02, 1.04, zr + 0.05], 0.6],
            ],
          },
        });
      }
      B.gui = {
        b: [0.99, 1.68, 0],
        f: [0.652 + gx * 0.8, 1.84 + gy, 0.21],
        c: [0.86, 1.53, 0.09],
        p: [1.02, 1.3, 0],
        q: [0.8, 1.34, 0.06],
        g: [1.02, 1.42, 0],
        i: [0.5, 1.04, 0.03],
        j: [0.2, 0.72, 0.06],
        d: [0.5, 0.5, 0.1],
      };
      B.dim = [0.5, 0.5, 0.16];
      pilot(B, V(-0.45, 1.68 + sy, 0), V(0.62 + gx, 1.86 + gy, 0), V(0.12, 0.6, 0), V(0.22, 1.4, 0), 0.42, o.cloth, {
        on: o.rd,
        role: o.role,
        lo: o.lo,
        f: o.f,
        skin: o.skin,
        scarf: o.scarf,
      });
    } else {
      const a = V(-1.22, 0.585, 0),
        b = V(1.38 + fx, 0.585, 0);
      const dr = 0.1 + (s?.z ?? 5) * 0.019,
        cs2 = 0.008 + (s?.sp ?? 4) * 0.0022,
        da = 0.026 + (s?.am ?? 4) * 0.0035;
      const hr = 0.055 + lw * 0.0145,
        hf = 0.048 + lw * 0.0088,
        zr = Math.max(0.15, hr + 0.036),
        zf = Math.max(0.13, hf + 0.04),
        t3 = tkc(s),
        mf = s?.mf | 0,
        up = s?.tr == 2 ? 0.035 : 0;
      wheel2(B, a, 0.585, hr, { rim: 'chrome', sp: 24, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf: zr });
      wheel2(B, b, 0.585, hf, { rim: 'chrome', sp: 24, drum: dr, tr: s?.tr, zm: s?.zm, d: s?.d, zf });
      if (s) cyl(B.wheels[0], 'dark', cs, 0.03, T(0, 0, -Math.max(0.17, hr + 0.02), H));
      garde(B, C, a, 0.685 + up, 0.08, hr, 0.75, PI * 0.55);
      garde(B, C, b, 0.672 + up, 0.065, hf, 0.75, PI * 0.45);
      for (const z of [-0.15, 0.15]) {
        const g = Math.sign(z),
          rr = [0.031, 0.024, 0.03][mf] * t3 ** (mf ? 0.5 : 1),
          F = FRA[mf],
          qy = Math.max(0, qu) * 0.05;
        if (mf == 1) {
          const k = t3 ** 0.5,
            w = 0.05 * k,
            zb = g * 0.178,
            zo = zb + g * w * 0.5;
          forge9(
            B,
            F,
            [
              [0.82, 1.44, g * 0.045, 0.12 * k, 0.07],
              [0.66, 1.4, g * 0.125, 0.165 * k, 0.06 * k],
              [0.34, 1.275, zb, 0.185 * k, w],
              [0.02, 1.11, zb, 0.19 * k, w],
              [-0.27, 0.88, zb, 0.185 * k, w],
              [-0.46, 0.66, g * 0.17, 0.21 * k, w],
              [-0.52, 0.46, g * 0.162, 0.2 * k, w],
              [-0.5, 0.33, g * 0.155, 0.1 * k, w * 0.8],
            ],
            40,
          );
          /* poche fraisée dans la face, son filet, et le cordon du pied de colonne */ forge9(
            B,
            'raw',
            [
              [0.5, 1.345, zb - g * 0.004, 0.05, w * 1.02],
              [0.3, 1.26, zb, 0.082, w * 1.05],
              [0.02, 1.11, zb, 0.086, w * 1.05],
              [-0.2, 0.945, zb, 0.07, w * 1.05],
              [-0.31, 0.84, zb, 0.03, w * 1.03],
            ],
            26,
          );
          pipe(
            B,
            'dark',
            [
              V(0.44, 1.317, zo + g * 0.002),
              V(0.3, 1.26, zo + g * 0.003),
              V(0.02, 1.11, zo + g * 0.003),
              V(-0.18, 0.963, zo + g * 0.003),
              V(-0.27, 0.88, zo + g * 0.001),
            ],
            0.0055,
          );
          if (g > 0) {
            bar(B, F, V(0.87, 1.32, 0), V(0.775, 1.575, 0), 0.078, 0.07);
            for (const [x, y] of [
              [0.862, 1.342],
              [0.783, 1.553],
            ])
              tor(B, 'steel', 0.078, 0.009, T(x, y, 0, H, 0, 0).multiply(T(0, 0, 0, 0, -0.36)));
            for (const [x, y] of [
              [-0.4, 0.74],
              [0.42, 1.2],
            ])
              bar(B, F, V(x, y, -0.16), V(x, y, 0.16), 0.026);
          }
          /* patte moteur, boucle arrière, plaque de pivot */ forge9(
            B,
            F,
            [
              [0.4, 1.24, g * 0.168, 0.16 * k, 0.034],
              [0.47, 1.02, g * 0.165, 0.085 * k, 0.028],
              [0.47, 0.78, g * 0.158, 0.07 * k, 0.026],
              [0.42, 0.58, g * 0.15, 0.1 * k, 0.028],
            ],
            20,
          );
          vis9(B, 0.425, 0.6, g * 0.168, g, 0.024);
          vis9(B, -0.5, 0.5, g * (0.162 + w * 0.55), g, 0.036);
          vis9(B, -0.45, 0.7, g * (0.17 + w * 0.52), g, 0.018);
          forge9(
            B,
            F,
            [
              [-0.02, 1.13, g * 0.165, 0.075, 0.03],
              [-0.32, 1.23, z, 0.055, 0.028],
              [-0.7, 1.3, z, 0.046, 0.026],
              [-1.42 + qx, 1.24 + qy, z, 0.036, 0.022],
            ],
            24,
          );
          forge9(
            B,
            F,
            [
              [-0.42, 0.76, g * 0.16, 0.06, 0.026],
              [-0.66, 1.0, z, 0.04, 0.022],
              [-0.96, 1.265 + qy * 0.6, z, 0.044, 0.022],
            ],
            16,
          );
        } else if (mf == 2) {
          put(
            B,
            F,
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3([V(0.76, 1.42, g * 0.05), V(0.36, 1.2, g * 0.15), V(-0.12, 1.0, g * 0.16), V(-0.5, 0.56, g * 0.14)]),
              30,
              0.078 * t3 ** 0.7,
              16,
            ),
            TS(0, 0, 0, 1, 1, 1),
          );
          bar(B, F, V(0.68, 1.37, g * 0.07), V(0.44, 0.5, g * 0.15), 0.05 * t3 ** 0.6, 0.035);
        } else {
          bar(B, F, V(0.74, 1.42, z * 0.3), V(0.52, 0.36, z), rr);
          bar(B, F, V(0.52, 0.36, z), V(-0.5, 0.36, z), rr);
          bar(B, F, V(-0.5, 0.36, z), V(-0.6, 1.3, z), rr);
          bar(B, F, V(0.74, 1.46, z * 0.3), V(-0.6, 1.3, z), rr);
          for (const q of [V(0.52, 0.36, z), V(-0.5, 0.36, z), V(-0.6, 1.3, z)]) sph(B, F, rr * 1.25, T(q.x, q.y, q.z));
        }
        if (mf == 2) {
          bar(B, F, V(-0.46, 0.62, z), V(-0.6, 1.3, z), rr);
          bar(B, F, V(0.16, 1.22, z), V(-0.6, 1.3, z), rr);
        }
        if (mf != 1) bar(B, F, V(-0.6, 1.3, z), V(-1.42 + qx, 1.24 + qy, z), rr * 0.85);
        const p0 = V(-0.5, 0.5, z),
          p1 = V(a.x, a.y, g * zr);
        if (mf == 1) {
          const k = t3 ** 0.5;
          forge9(
            B,
            F,
            [
              [-0.46, 0.5, g * 0.13, 0.1 * k, 0.05],
              [-0.66, 0.515, g * (0.13 + (zr - 0.13) * 0.55), 0.115 * k, 0.05],
              [-0.92, 0.55, g * zr, 0.095 * k, 0.042],
              [-1.14, 0.578, g * zr, 0.078 * k, 0.036],
              [-1.3, 0.588, g * zr, 0.07 * k, 0.03],
            ],
            26,
          );
          forge9(
            B,
            'raw',
            [
              [-0.7, 0.52, g * (0.13 + (zr - 0.13) * 0.65), 0.03, 0.056],
              [-0.84, 0.539, g * (zr - 0.008), 0.042, 0.05],
              [-1.02, 0.564, g * zr, 0.024, 0.046],
            ],
            14,
          );
          if (g > 0) bar(B, F, V(-0.68, 0.52, -zr), V(-0.68, 0.52, zr), 0.034);
          box(B, 'raw', 0.1, 0.055, 0.04, T(-1.235, 0.585, g * zr), 0.008);
          vis9(B, -1.22, 0.585, g * (zr + 0.024), g, 0.026);
        } else bar(B, F, p0, p1, (mf ? 0.056 : 0.04) * t3 ** 0.7, (mf ? 0.044 : 0.036) * t3 ** 0.7);
        const zs = g * Math.max(0.195, zr + 0.045);
        raide(B, V(-1.16, 0.62, zs), V(-1.12, 1.22, zs), () => bar(B, 'chrome', V(-1.12, 1.22, zs), V(-1.16, 0.62, zs), da));
        bar(B, 'dark', V(-1.12, 1.22, z), V(-1.12, 1.22, zs + g * 0.02), 0.024);
        raide(B, V(-1.16, 0.62, zs), V(-1.12, 1.22, zs), () => {
          for (let i = 0; i < 7; i++) tor(B, 'red', da + 0.024, cs2, T(-1.125 - i * 0.005, 1.14 - i * 0.055, zs, H));
        });
      }
      if (DZ('pr')) reserv9(B, C, 0.2, 1.52, 0.06, 1.12 * (1 + rv * 0.06), 0.46 * (1 + rv * 0.16), 0.235 * (1 + rv * 0.16), DZ('pr'));
      else if (EN9 == 1 && !RP9()) {
        coque(
          B,
          C,
          [
            [-0.42, 1.33, 1.5, 0.12, 0.05, 0.04],
            [-0.12, 1.2, 1.6, 0.2, 0.06, 0.05],
            [0.34, 1.17, 1.72, 0.22, 0.07, 0.07],
            [0.74, 1.36, 1.64, 0.13, 0.05, 0.05],
          ],
          1,
        );
        box(B, 'glassd', 0.56, 0.03, 0.2, T(0.12, 1.685, 0, 0, 0, 0.22), 0.012);
        for (const z of [-1, 1]) {
          box(B, 'hv', 0.62, 0.018, 0.012, T(0.1, 1.4, z * 0.216, 0, z * -0.03, 0.1), 0.003);
          box(B, 'glassd', 0.4, 0.14, 0.014, T(0.12, 1.31, z * 0.214, 0, z * -0.03, 0.1), 0.006);
        }
      } else if (EN9 == 2 && !RP9()) {
        bouteille(B, T(0.14, 1.5, 0, 0, 0, H - 0.06), 0.17, 0.92);
        for (const z of [-1, 1]) {
          box(B, C, 0.78, 0.1, 0.03, T(0.14, 1.47, z * 0.185, 0, 0, 0.06), 0.012);
          box(B, 'white', 0.4, 0.03, 0.034, T(0.14, 1.5, z * 0.186, 0, 0, 0.06), 0.004);
        }
        for (const x of [-0.12, 0.4]) tor(B, 'steel', 0.178, 0.014, T(x, 1.5 + (x - 0.14) * 0.06, 0, 0, H));
        box(B, C, 0.3, 0.05, 0.3, T(0.56, 1.4, 0, 0, 0, 0.2), 0.02);
      } else if (PS('pr')) reserv(B, C, 0.2, 1.52, 0.06, 1.12 * (1 + rv * 0.06), 0.46, 0.24 * (1 + rv * 0.16), 1 + rv * 0.26);
      else {
        const k = 1 + rv * 0.26,
          w = 1 + rv * 0.16;
        ball(B, C, 0.2, 1.45 + 0.07 * k, 0, 0.58 * (1 + rv * 0.06), 0.25 * k, 0.24 * w, 0.07);
        ball(B, C, 0.5, 1.45 + 0.15 * k, 0, 0.3, 0.2 * k, 0.235 * w, 0.1);
        for (const z of [-1, 1]) {
          ball(B, 'chrome', 0.22, 1.45 + 0.07 * k, z * 0.13 * w, 0.34, 0.13 * k, 0.125, 0.07);
          ball(B, 'rubber', -0.04, 1.47, z * 0.16 * w, 0.16, 0.1, 0.1);
        }
        cyl(B, 'chrome', 0.07, 0.05, T(0.42, 1.45 + 0.34 * k, 0));
      }
      if (PS('pq') == 1)
        selon(1, () =>
          coque(
            B,
            C,
            [
              [-1.78 + qx, 1.68 + sy, 1.75 + sy, 0.05, 0.02, 0.02],
              [-1.3 + qx * 0.7, 1.42 + sy * 0.6, 1.68 + sy, 0.13, 0.03, 0.03],
              [-0.8, 1.3, 1.5 + sy, 0.17, 0.03, 0.03],
              [-0.44, 1.3, 1.45 + sy, 0.14, 0.03, 0.03],
            ],
            1,
          ),
        );
      if (PS('pf') == 1) {
        for (const z of [-1, 1]) {
          pan(
            B,
            C,
            [
              [0.82, 1.56],
              [1.02, 1.28],
              [0.66, 0.8],
              [0.42, 0.98],
              [0.3, 1.42],
            ],
            0.03,
            T(0, 0, z * 0.245, 0, z * 0.06, 0),
            0.006,
          );
          pan(
            B,
            'dark',
            [
              [0.78, 1.4],
              [0.88, 1.26],
              [0.64, 0.96],
              [0.52, 1.06],
            ],
            0.036,
            T(0, 0, z * 0.247, 0, z * 0.06, 0),
          );
          pan(
            B,
            C,
            [
              [-0.22, 1.26],
              [-0.3, 0.92],
              [-0.62, 0.84],
              [-0.9, 1.24],
            ],
            0.05,
            T(0, 0, z * 0.19),
            0.008,
          );
          for (const [x, y] of [
            [0.5, 1.3],
            [0.6, 1.0],
          ])
            bar(B, 'dark', V(x, y, z * 0.1), V(x, y, z * 0.24), 0.014);
          bar(B, 'dark', V(0.62, 1.2, 0), V(0.62, 1.2, z * 0.24), 0.016);
        }
        if (!FR9?.pm)
          selon(1, () =>
            coque(
              B,
              C,
              [
                [-0.42, 0.2, 0.32, 0.1, 0.03, 0.03],
                [0.15, 0.15, 0.4, 0.17, 0.03, 0.03],
                [0.66, 0.3, 0.52, 0.08, 0.03, 0.03],
              ],
              1,
            ),
          );
      }
      if (PS('pq') == 3)
        selon(3, () =>
          coque(
            B,
            C,
            [
              [-2.12 + qx, 1.1, 1.28, 0.05, 0.05, 0.05],
              [-1.66 + qx * 0.6, 0.92, 1.5, 0.19, 0.1, 0.1],
              [-1.05, 0.96, 1.6 + sy * 0.5, 0.23, 0.1, 0.1],
              [-0.6, 1.22, 1.52 + sy, 0.17, 0.07, 0.07],
            ],
            7,
          ),
        );
      if (PS('pt') == 3) {
        const STY3 = STY;
        STY = 3;
        coque(
          B,
          C,
          [
            [0.24, 0.66, 1.36, 0.25, 0.1, 0.1],
            [0.62, 0.44, 1.64, 0.35, 0.14, 0.14],
            [1.1 + fx * 0.5, 0.42, 1.8, 0.34, 0.16, 0.14],
            [1.6 + fx, 0.54, 1.56, 0.25, 0.16, 0.14],
            [1.98 + fx, 0.82, 1.14, 0.1, 0.08, 0.08],
          ],
          8,
        );
        for (const z of [-1, 1])
          for (let i = 0; i < 4; i++) box(B, 'dark', 0.16, 0.02, 0.02, T(0.56 - i * 0.02, 0.86 + i * 0.06, z * 0.345, 0, z * -0.12, 0), 0.004);
        cyl(B, 'chrome', 0.15, 0.03, T(1.755 + fx, 1.27, 0, 0, 0, 0.72 - H), 0.15, 24);
        cyl(B, 'glass', 0.135, 0.03, T(1.82 + fx, 1.345, 0, 0, 0, 0.72 - H), 0.13, 24);
        bulle(B, T(1.12 + fx * 0.5, 1.76, 0, 0, 0, 0.5), 0.5, 0.42, 0.2, 0.7);
        bar(B, 'dark', V(0.5, 1.1, 0), V(0.5, 1.1, 0.3), 0.02);
        bar(B, 'dark', V(0.5, 1.1, 0), V(0.5, 1.1, -0.3), 0.02);
        STY = STY3;
      }
      const xF = DZ('pr')
        ? ([0, -0.42, -0.17, -0.38, -0.3, -0.27, -0.36, -0.36, -0.32, -0.3, -0.34][DZ('pr')] ?? -0.32)
        : !PS('pr') && EN9
          ? -0.3
          : [-0.3, -0.3, -0.34, -0.38, -0.285][PS('pr')];
      if (PS('ps') == 2) {
        put(B, 'leather', new THREE.SphereGeometry(1, 24, 14), TS(xF - 0.24 + qx * 0.2, 1.58 + sy, 0, 0.27, 0.07, 0.2));
        for (const z of [-0.1, 0.1]) {
          for (let i = 0; i < 5; i++) tor(B, 'chrome', 0.034, 0.009, T(-0.66 + qx * 0.2, 1.42 + sy + i * 0.028, z, H));
          bar(B, 'dark', V(-0.66 + qx * 0.2, 1.3, z), V(-0.66 + qx * 0.2, 1.56 + sy, z), 0.01);
        }
        bar(B, 'dark', V(xF - 0.02, 1.3, 0), V(xF - 0.1, 1.54 + sy, 0), 0.018);
      }
      if (PS('pq') == 2) {
        box(B, 'leather', 0.4 + qu * 0.1, 0.1, 0.27, T(-1.12 + qx * 0.6, 1.44, 0), 0.045);
        for (const z of [-1, 1])
          for (const o of [-0.1, 0.1]) bar(B, 'dark', V(-1.12 + qx * 0.6 + o, 1.25, z * 0.13), V(-1.12 + qx * 0.6 + o, 1.42, z * 0.1), 0.014);
      }
      if (PS('pf') == 2) {
        for (const z of [-1, 1]) {
          cyl(B, C, 0.14, 0.34, T(-0.56, 1.06, z * 0.2, 0, 0, H), 0.14, 24);
          for (const o of [-0.15, 0.15]) tor(B, 'chrome', 0.142, 0.008, T(-0.56 + o, 1.06, z * 0.2, 0, H));
        }
      }
      if (PS('ps') == 4) {
        box(B, 'cloth', 1.0 + qu * 0.2, 0.13, 0.34, T(-0.68 + qx * 0.5, 1.47 + sy, 0, 0, 0, -0.02), 0.02);
        for (let i = 0; i < 4; i++) box(B, 'dark', 0.012, 0.135, 0.345, T(-0.32 - i * 0.24 + qx * 0.4, 1.472 + sy, 0), 0.003);
      }
      if (PS('pf') == 4) {
        for (const z of [-1, 1]) {
          box(B, C, 0.46, 0.34, 0.12, T(-0.54, 1.06, z * 0.2), 0.008);
          box(B, 'steel', 0.1, 0.05, 0.02, T(-0.54, 1.16, z * 0.265), 0.004);
          for (const o of [-0.12, 0.12]) box(B, C, 0.02, 0.32, 0.02, T(-0.54 + o, 1.06, z * 0.262), 0.004);
        }
      }
      if (DZ('pf')) flanc9(B, C, -0.54, 1.05, 0.2, 0.5, 0.36, DZ('pf'));
      if (DZ('pq')) queue9b(B, C, s, -1.42 + qx, 1.25, 0.26, -0.98 + qx * 0.6, 1.46 + sy, DZ('pq'));
      if (DZ('ps')) selle9(B, C, xF + 0.03 - 0.47 * (0.98 + qu * 0.2) + qx * 0.3, 1.42 + sy, 0.98 + qu * 0.2, 0.33, DZ('ps'), 1.3);
      else if (PS('ps') == 1 || PS('ps') == 3) {
        const u = PS('ps') == 1,
          x0 = -1.0 + qx * 0.5 - qu * 0.06;
        coque(
          B,
          'leather',
          u
            ? [
                [x0, 1.505 + sy, 1.59 + sy, 0.1, 0.02, 0.02],
                [x0 + 0.22, 1.475 + sy, 1.575 + sy, 0.145, 0.025, 0.02],
                [-0.5, 1.435 + sy * 0.9, 1.525 + sy, 0.13, 0.025, 0.02],
                [xF + 0.03, 1.42, 1.49 + sy * 0.6, 0.07, 0.02, 0.02],
              ]
            : [
                [x0, 1.5 + sy, 1.585 + sy, 0.1, 0.04, 0.03],
                [x0 + 0.16, 1.48 + sy, 1.59 + sy, 0.145, 0.04, 0.03],
                [-0.6, 1.47 + sy, 1.565 + sy, 0.14, 0.04, 0.03],
                [xF - 0.02, 1.46 + sy * 0.7, 1.535 + sy * 0.8, 0.085, 0.03, 0.03],
                [xF + 0.06, 1.47 + sy * 0.5, 1.51 + sy * 0.6, 0.05, 0.02, 0.02],
              ],
          u ? 1 : 6,
        );
        coque(
          B,
          'dark',
          [
            [x0 + 0.06, 1.485 + sy, 1.51 + sy, 0.08, 0.01, 0.01],
            [-0.55, 1.4, 1.47 + sy, 0.11, 0.01, 0.01],
            [xF, 1.36, 1.45, 0.06, 0.01, 0.01],
          ],
          2,
        );
        for (const x of [-0.86, -0.52]) bar(B, 'dark', V(x, 1.29, 0), V(x, 1.47 + sy, 0), 0.02);
      } else if (!PS('ps')) {
        /* une selle d'un seul tenant : assise creusée, bosse du passager, bec qui se glisse sous le réservoir */ {
          const xr = -1.33 + qx * 0.8 - qu * 0.12,
            h = Math.max(0, qu) * 0.03;
          coque(
            B,
            'leather',
            [
              [xr, 1.49 + sy, 1.565 + sy + h, 0.085, 0.05, 0.03],
              [xr + 0.1, 1.445 + sy, 1.63 + sy + h, 0.155, 0.07, 0.04],
              [-0.98 + qx * 0.4, 1.43 + sy, 1.625 + sy + h * 0.6, 0.175, 0.07, 0.04],
              [-0.72, 1.42 + sy, 1.555 + sy, 0.175, 0.06, 0.04],
              [-0.48, 1.42 + sy, 1.54 + sy, 0.155, 0.055, 0.04],
              [xF - 0.03, 1.43 + sy * 0.8, 1.545 + sy * 0.8, 0.11, 0.05, 0.04],
              [xF + 0.07, 1.45 + sy * 0.6, 1.52 + sy * 0.6, 0.06, 0.03, 0.03],
            ],
            8,
          );
          coque(
            B,
            'dark',
            [
              [xr + 0.08, 1.43 + sy, 1.47 + sy, 0.12, 0.01, 0.01],
              [-0.8, 1.36 + sy * 0.5, 1.44 + sy, 0.155, 0.01, 0.01],
              [-0.45, 1.34, 1.44 + sy, 0.14, 0.01, 0.01],
              [xF + 0.03, 1.35, 1.46 + sy * 0.6, 0.065, 0.01, 0.01],
            ],
            2,
          );
          for (const z of [-1, 1])
            pipe(
              B,
              'dark',
              [
                V(xr + 0.07, 1.5 + sy, z * 0.135),
                V(-0.98 + qx * 0.4, 1.47 + sy, z * 0.177),
                V(-0.72, 1.46 + sy, z * 0.177),
                V(-0.48, 1.46 + sy, z * 0.157),
                V(xF - 0.03, 1.47 + sy * 0.8, z * 0.112),
              ],
              0.007,
            );
        }
      }
      if (sy > 0.02) box(B, C, 0.9, sy + 0.05, 0.24, T(-0.66, 1.36 + sy / 2, 0), 0.03);
      if (qu < -0.3 && !PS('pq') && !DZ('pq')) ball(B, C, -1.15, 1.5 + sy, 0, 0.26, 0.13, 0.19, 0.22);
      if (!PS('pf') && !DZ('pf'))
        for (const z of [-0.18, 0.18]) {
          box(B, C, 0.52, 0.34, 0.06, T(-0.52, 1.06, z), 0.06);
          box(B, 'chrome', 0.16, 0.06, 0.02, T(-0.5, 1.1, z * 1.2), 0.006);
        }
      for (const z of [-zf, zf]) {
        const m = (t) => V(0.78 + (0.6 + fx) * t, 1.62 - 1.035 * t, z);
        raide(B, m(1), m(0), () => {
          bar(B, 'chrome', m(0), m(0.58), 0.036);
          bar(B, 'alu', m(0.5), m(1), 0.056);
          bar(B, 'rubber', m(0.36), m(0.55), 0.055);
        });
      }
      bar(B, 'dark', V(0.88, 1.3, 0), V(0.74, 1.66, 0), 0.075);
      box(B, 'alu', 0.14, 0.06, Math.max(0.36, zf * 2 + 0.1), T(0.8, 1.64, 0, 0, 0, -0.4), 0.02);
      box(B, 'alu', 0.13, 0.05, zf * 2 + 0.1, T(0.92, 1.4, 0, 0, 0, -0.4), 0.02);
      pipe(
        B,
        'chrome',
        [
          V(0.56 + gx, 1.86 + gy, -0.46),
          V(0.62 + gx * 0.8, 1.88 + gy, -0.24),
          V(0.72, 1.72, 0),
          V(0.62 + gx * 0.8, 1.88 + gy, 0.24),
          V(0.56 + gx, 1.86 + gy, 0.46),
        ],
        0.028,
      );
      for (const z of [-0.46, 0.46]) {
        bar(B, 'metal', V(0.56 + gx, 1.86 + gy, z * 0.82), V(0.68 + gx, 1.845 + gy, z * 0.82), 0.013);
        bar(B, 'rubber', V(0.56 + gx, 1.86 + gy, z - 0.1), V(0.56 + gx, 1.86 + gy, z + 0.08), 0.045);
        bar(B, 'metal', V(0.66 + gx, 1.85 + gy, z), V(0.74 + gx, 1.83 + gy, z * 0.5), 0.013);
        bar(B, 'chrome', V(0.6 + gx, 1.9 + gy, z * 0.7), V(0.52 + gx, 2.12 + gy * 0.8, z * 0.92), 0.01);
        ball(B, 'chrome', 0.52 + gx, 2.14 + gy * 0.8, z * 0.95, 0.025, 0.06, 0.08);
      }
      const T9 = DZ('pt'),
        S9 = PS('pt');
      const CAR9 = s && s.y > 0 && S9 != 3,
        hx = CAR9 && !T9 ? (S9 == 1 ? 1.2 + s.y * 0.016 : 1.13 + s.y * 0.01) : 1;
      bar(B, 'dark', V(0.8, 1.64, 0), V(hx, 1.63, 0), 0.05);
      for (const z of [-0.1, 0.1]) bar(B, 'dark', V(0.8, 1.65, z), V(0.86, 1.82, z), 0.02);
      if (T9) tete9(B, C, s, hx, 1.62, 0.165, T9);
      else if (EN9 == 1) masque(B, hx + 0.05, 1.63);
      else {
        if (EN9 == 2) halo(B, hx + 0.125, 1.62, 0, CAR9 ? 0.137 : 0.16);
        const STY = S9;
        if (STY == 1) {
          coque(
            B,
            C,
            [
              [hx - 0.22, 1.48, 1.74, 0.15, 0.03, 0.03],
              [hx - 0.02, 1.44, 1.78, 0.17, 0.03, 0.03],
              [hx + 0.1, 1.5, 1.7, 0.1, 0.03, 0.03],
            ],
            1,
          );
          for (const z of [-1, 1]) box(B, 'glass', 0.03, 0.05, 0.1, T(hx + 0.1, 1.63, z * 0.07, z * 0.3), 0.006);
          box(B, 'glass', 0.03, 0.05, 0.1, T(hx + 0.108, 1.55, 0), 0.006);
        } else if (STY != 3) {
          if (STY == 2 && !CAR9) ball(B, C, hx - 0.17, 1.62, 0, 0.25, 0.2, 0.2);
          if (!CAR9) ball(B, STY == 4 ? 'dark' : 'chrome', hx - 0.05, 1.62, 0, 0.11, 0.165, 0.165);
          cyl(B, 'glass', CAR9 ? 0.125 : 0.15, 0.05, T(hx + 0.1, 1.62, 0, 0, 0, H));
          if (STY == 4) for (const z of [-0.07, 0, 0.07]) bar(B, 'steel', V(hx + 0.14, 1.47, z), V(hx + 0.14, 1.77, z), 0.008);
          if (STY == 4) for (const y of [1.47, 1.77]) bar(B, 'steel', V(hx + 0.14, y, -0.09), V(hx + 0.14, y, 0.09), 0.008);
          if (STY == 4) for (const y of [1.47, 1.77]) bar(B, 'steel', V(hx + 0.14, y, 0), V(hx - 0.02, y > 1.6 ? 1.74 : 1.5, 0), 0.009);
        }
      }
      if (!T9) feu(B, s, hx + 0.13, 1.62, 0.145);
      for (const z of [-0.1, 0.1]) {
        cyl(B, 'dark', 0.075, 0.1, T(0.86, 1.83, z, 0, 0, -0.7));
        cyl(B, 'white', 0.06, 0.012, T(0.825, 1.875, z, 0, 0, -0.7));
      }
      if (!DZ('pq')) box(B, 'lampr', 0.08, 0.1, 0.2, T(-1.72 + Math.max(-0.1, qx * 0.4), 1.2, 0), 0.03);
      if ((PS('pb') && !DZ('pq')) || DZ('pb'))
        for (const z of [-1, 1])
          bar(B, 'dark', V(-1.7 + Math.max(-0.1, qx * 0.4), 1.2, z * 0.08), V(-1.4 + qx, 1.24 + Math.max(0, qu) * 0.05, z * 0.15), 0.014);
      for (const z of [-0.26, 0.26]) {
        ball(B, 'lamp', -1.5, 1.22, z, 0.05, 0.05, 0.05);
        ball(B, 'lamp', 0.95, 1.42, z * 1.05, 0.05, 0.05, 0.05);
      }
      if (CAR9) {
        const k = s.y / 10,
          dur = S9 == 1;
        if (!T9 && dur) {
          coque(
            B,
            C,
            [
              [0.62, 1.24 - k * 0.5, 1.6, 0.24 + k * 0.06, 0.04, 0.04],
              [0.98 + k * 0.06, 1.3 - k * 0.4, 1.84 + k * 0.12, 0.25 + k * 0.08, 0.05, 0.04],
              [1.3 + k * 0.16, 1.42 - k * 0.1, 1.7, 0.13, 0.04, 0.04],
            ],
            1,
          );
          bulle(B, T(1.02 + k * 0.06, 1.8 + k * 0.1, 0, 0, 0, 0.62), 0.4, 0.26 + k * 0.16, 0.1, 0.6);
        }
        /* une seule peau, du phare jusque sous le moteur : elle s'ouvre devant la roue, passe à côté de la fourche et s'arrête avant le cylindre. k : jusqu'où elle descend */
        const seul = T9 || dur;
        if (!seul || s.y > 3) {
          const nz = hx + 0.078,
            yT = seul ? 1.36 : 1.87,
            yB = seul ? 1.3 - Math.max(0, k - 0.3) * 1.52 : k < 0.35 ? 1.44 - k * 0.35 : 1.32 - (k - 0.35) * 1.63,
            ss = (a, b, x) => {
              const t = Sim.clamp((x - a) / (b - a), 0, 1);
              return t * t * (3 - 2 * t);
            },
            li = (L, y) => {
              for (let i = 0; i + 1 < L.length; i++)
                if (y <= L[i][0] && y >= L[i + 1][0]) {
                  const t = (L[i][0] - y) / (L[i][0] - L[i + 1][0]);
                  return L[i][1] + (L[i + 1][1] - L[i][1]) * t;
                }
              return y > L[0][0] ? L[0][1] : L[L.length - 1][1];
            };
          const XF = (y) =>
              li(
                [
                  [1.87, 0.93],
                  [1.78, 1.1],
                  [1.7, nz - 0.055],
                  [1.62, nz],
                  [1.54, nz - 0.015],
                  [1.44, nz - 0.07],
                  [1.3, nz - 0.1],
                ],
                y,
              ),
            XE = (y) =>
              li(
                [
                  [1.44, 1.16],
                  [1.25, 1.02],
                  [1.05, 0.88],
                  [0.85, 0.77],
                  [0.65, 0.7],
                  [0.45, 0.67],
                  [0.25, 0.6],
                ],
                y,
              ),
            XT = (y) =>
              li(
                [
                  [1.87, 0.66],
                  [1.7, 0.6],
                  [1.5, 0.52],
                  [1.36, 0.44],
                  [1.15, 0.36],
                  [0.95, 0.37],
                  [0.7, 0.37],
                  [0.5, 0.33],
                  [0.38, 0.1],
                  [0.25, -0.05],
                ],
                y,
              ),
            W9 = (y) =>
              li(
                [
                  [1.87, 0.1],
                  [1.8, 0.185],
                  [1.7, 0.245],
                  [1.58, 0.275],
                  [1.4, 0.285],
                  [1.2, 0.275],
                  [1.0, 0.27],
                  [0.75, 0.262],
                  [0.55, 0.245],
                  [0.4, 0.2],
                  [0.3, 0.11],
                  [0.25, 0.03],
                ],
                y,
              ) +
              k * 0.012;
          const nY = dur ? 6 : 30,
            nU = dur ? 5 : 18,
            pt = (u, y) => {
              const o = ss(1.47, 1.3, y),
                a = u * H,
                xf = XF(y),
                xt = XT(y),
                w = W9(y),
                xe = XE(y);
              const c = [xt + (xf - xt) * Math.cos(a) ** 0.86, w * Math.sin(a) ** 0.72],
                b = [xe + (xt - xe) * u, w * (0.8 + 0.2 * Math.sin(Math.min(1, u * 1.7) * H))];
              return [c[0] + (b[0] - c[0]) * o, y, c[1] + (b[1] - c[1]) * o];
            };
          for (const g of [-1, 1]) {
            const O = [],
              I9 = [],
              tri = (P, a, b, c) => P.push(...a, ...b, ...c),
              G9 = (u, y, e) => {
                const p = pt(u, y),
                  q = pt(Math.min(1, u + 0.02), y),
                  n = [-(q[2] - p[2]), q[0] - p[0]],
                  l = Math.hypot(n[0], n[1]) || 1;
                return [
                  p[0] + (n[0] / l) * e,
                  p[1],
                  g * Math.max(0, p[2] + (Math.abs(n[1]) / l) * (n[1] < 0 ? -e : e) * -1 * (e < 0 ? -1 : 1) * 0 + (e ? -0.012 : 0)),
                ];
              };
            for (let i = 0; i < nY; i++)
              for (let j = 0; j < nU; j++) {
                const y0 = yT + ((yB - yT) * i) / nY,
                  y1 = yT + ((yB - yT) * (i + 1)) / nY,
                  u0 = j / nU,
                  u1 = (j + 1) / nU,
                  a = G9(u0, y0, 0),
                  b = G9(u1, y0, 0),
                  c = G9(u0, y1, 0),
                  d = G9(u1, y1, 0),
                  A = a,
                  B2 = b,
                  C2 = c,
                  D2 = d;
                const e9 = (v) => [v[0] - 0.004, v[1], g * Math.max(0, Math.abs(v[2]) - 0.006)];
                if (g > 0) {
                  tri(O, ...[a, c, b].map(e9));
                  tri(O, ...[b, c, d].map(e9));
                  tri(I9, A, B2, C2);
                  tri(I9, B2, D2, C2);
                } else {
                  tri(O, ...[a, b, c].map(e9));
                  tri(O, ...[b, d, c].map(e9));
                  tri(I9, A, C2, B2);
                  tri(I9, B2, C2, D2);
                }
              }
            for (const [P, m] of [
              [O, 'dark'],
              [I9, C],
            ]) {
              const q = new THREE.BufferGeometry();
              q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
              if (dur) q.computeVertexNormals();
              else smooth(q);
              put(B, m, q);
            }
            /* le bord roulé, les ouïes et les pattes */ const bord = [];
            for (let i = 0; i <= 14; i++) {
              const p = pt(1, yT + ((yB - yT) * i) / 14);
              bord.push(V(p[0], p[1], g * p[2]));
            }
            for (let i = 1; i <= 8; i++) {
              const p = pt(1 - i / 8, yB);
              bord.push(V(p[0], p[1], g * p[2]));
            }
            if (yB < 1.4) {
              const b2 = [];
              for (let i = 0; i <= 12; i++) {
                const y = yB + ((Math.min(1.42, yT) - yB) * i) / 12,
                  p = pt(0, y);
                b2.push(V(p[0], p[1], g * p[2]));
              }
              pipe(B, C, b2, 0.008);
            }
            pipe(B, C, bord, 0.008);
            if (yB < 1.0)
              for (let i = 0; i < 3; i++) {
                const y = 1.12 - i * 0.075,
                  L = [];
                for (let j = 0; j <= 5; j++) {
                  const p = pt(0.34 + j * 0.085, y + j * 0.008);
                  L.push(V(p[0], p[1], g * (p[2] + 0.002)));
                }
                pipe(B, 'dark', L, 0.013);
              }
            if (yB < 1.25) {
              const p = pt(0.75, Math.max(yB + 0.06, 1.12));
              bar(B, 'dark', V(p[0], p[1], 0), V(p[0], p[1], g * (p[2] - 0.01)), 0.011);
            }
            if (yB < 0.7) {
              const p = pt(0.6, 0.6);
              bar(B, 'dark', V(p[0] - 0.06, 0.5, g * 0.14), V(p[0], p[1], g * (p[2] - 0.01)), 0.011);
            }
          }
          if (!seul) {
            bar(B, 'dark', V(0.8, 1.7, 0), V(1.0, 1.72, 0), 0.012);
            bulle(B, T(0.93, 1.84, 0, 0, 0, 0.7), 0.36, 0.2 + k * 0.16, 0.11, 0.62);
          }
        }
      }
      if (s?.wi)
        raide(B, V(0.98, 1.31, 0.22), V(0.98, 1.32, 0.22), () => {
          const v = s.ws | 0,
            a9 = angA(s),
            k = 0.26;
          for (const z of [-1, 1])
            for (const n of v == 2 ? [0, 1] : [0]) {
              const y9 = 1.32 - n * 0.2,
                c9 = v == 1 ? 0.2 : 0.3;
              profil(B, v == 3 ? 'frmc' : C, c9, k, 0.98, y9, z * (0.2 + k / 2), a9, z * 0.15);
              if (v == 3)
                pan(
                  B,
                  C,
                  [
                    [0.2, -0.08],
                    [0.12, 0.1],
                    [-0.2, 0.16],
                    [-0.24, -0.02],
                    [-0.06, -0.12],
                  ],
                  0.012,
                  T(0.98, y9 - 0.04, z * (0.2 + k)),
                  0.003,
                );
              else box(B, 'dark', c9 * 1.08, 0.09, 0.012, T(0.98, y9 - k * 0.13, z * (0.2 + k), 0, 0, -a9), 0.003);
              bar(B, 'dark', V(0.96, y9 + 0.01, z * 0.1), V(0.98, y9, z * 0.24), 0.013);
            }
        });
      if (s?.ro) radV(B, B, s, 0.74, 0.98, 0.42, 0.4, -1, 0.25);
      if (s) {
        const e = (B.eng = engine(B, T(0.1, 0.32, 0), s));
        OWN = 1;
        e.scale.setScalar(es);
        const ze = Math.max(0.31, zr + 0.15),
          zh = Math.max(0.195, zr + 0.045) + da + 0.024 + cs2 + 0.1;
        ligne(B, B, e, s, {
          v: [[-0.5, 0.36, ze - 0.04]],
          a: [-0.76, 0.36, ze],
          u: [-1, 0.08, 0],
          r: 0.075,
          L: 0.9,
          f: [
            [[-1.22, 0.585, zr + 0.02], 0.5],
            [[-0.5, 0.5, 0.15], 0.02],
          ],
          h: {
            v: [
              [-0.4, 0.5, ze - 0.03],
              [-0.48, 0.74, zh - 0.03],
            ],
            a: [-0.62, 0.92, zh],
            u: [-1, 0.13, 0],
            L: 0.82,
            f: [
              [[-0.58, 1.1, 0.16], 0.06],
              [[-1.12, 1.16, Math.max(0.195, zr + 0.045)], 0.62],
            ],
          },
        });
      }
      for (const z of [-1, 1]) {
        bar(B, 'dark', V(-1.5, 1.22, z * 0.26), V(-1.42 + Math.min(0, qx), 1.24, z * 0.14), 0.012);
        bar(B, 'dark', V(0.95, 1.42, z * 0.273), V(0.9, 1.4, z * zf), 0.012);
      }
      B.gui = {
        b: [hx + 0.1, 1.78, 0],
        f: [0.62 + gx * 0.8, 1.88 + gy, 0.24],
        c: [0.86, 1.64, 0.15],
        p: S9 == 3 ? [2.02 + fx, 1.16, 0] : [hx + 0.12, 1.34, 0],
        q: S9 == 3 ? [1.86 + fx, 1.0, 0.06] : [0.92, 1.4, 0.1],
        g: S9 == 3 ? [1.94 + fx, 1.22, 0] : [hx + 0.1, 1.5, 0],
        i: [0.645, 0.96, 0.09],
        j: [0.54, 0.46, 0.13],
        d: [0.52, 0.55, 0.15],
      };
      B.dim = [0.54, 0.52, 0.16];
      pilot(B, V(-0.5, 1.68 + sy, 0), V(0.55 + gx, 1.9 + gy, 0), V(-0.12, 0.5, 0), V(0.12, 1.32, 0), 0.46, o.cloth, {
        on: o.rd,
        role: o.role,
        lo: o.lo,
        f: o.f,
        skin: o.skin,
        scarf: o.scarf,
      });
      if (t0 == 'side') {
        panier(B, s, C);
        B.anc = { caisse: [0.1, 1.05, 0.98] };
      }
    }
    guidon9(B, s?.gf | 0);
    B.stand = grp(B);
    const z = 0.1;
    if (!B.front) bar(B.stand, 'metal', V(-0.05, 0.5, z), V(-0.2, 0.02, 0.42), 0.025);
    OWN = 0;
    return bake(B);
  }
  function stored(role, ty, set, wear, eng) {
    const g = new THREE.Group(),
      v = vehicle(g, ty, set, { role }),
      by = new Map(),
      out = new THREE.Group();
    v.rider?.removeFromParent();
    if (!eng && v.eng) v.eng.removeFromParent();
    v.scale.setScalar(Sim.car(ty) ? Math.min(1.68, (v.L > 4.6 ? 7.6 : 5.9) / (v.L || 3.5)) : 1);
    if (v.cen) v.position.x = -v.cen * v.scale.x;
    g.updateMatrixWorld(true);
    g.traverse((m) => {
      if (!m.isMesh) return;
      const q = m.geometry.clone().applyMatrix4(m.matrixWorld),
        k = m.userData.r;
      by.has(k) ? by.get(k).push(q) : by.set(k, [q]);
    });
    for (const [k, L] of by) {
      const q = merge(L),
        a = q.attributes.ow;
      for (let i = 0; i < a.array.length; i++) a.array[i] = 2 + wear;
      const m = new THREE.Mesh(q, mats[k]);
      m.castShadow = m.receiveShadow = true;
      m.userData.solid = 1;
      m.userData.r = k;
      out.add(m);
      L.forEach((x) => x.dispose());
    }
    trash(g);
    return out;
  }
  /* la partie du garage que le joueur aménage : dalle, mur, poteaux, lampes */
  /* garage agrandi : 1, une grande porte et un mur rehaussé ; 2, une travée de plus avec pont roulant */
  function baie(n, ch) {
    const A = new THREE.Group(),
      st = grp(A),
      W = 9,
      xc = 6 + W / 2,
      zf = n > 1 ? 9 : 7.4,
      D = zf + 4.5,
      zm = (zf - 4.5) / 2,
      y1 = 6.7;
    if (n > 0) {
      box(st, 'floor', W, 0.3, D, T(xc, -0.15, zm), 0.05);
      box(st, 'wall', W + 0.1, y1, 0.2, T(xc + 0.05, y1 / 2 - 0.3, -4.6), 0.03);
      box(st, 'dark', W + 0.3, 0.16, 0.4, T(xc, y1 - 0.24, -4.55), 0.02);
      for (const x of [6.12, 6 + W - 0.1]) box(st, 'dark', 0.26, y1 - 0.2, 0.3, T(x, y1 / 2 - 0.25, -4.5), 0.02);
      /* la porte : une grande en bois, ou deux portes de cinq mètres */
      if (n > 1) {
        for (const o of [-1, 1]) {
          const x = xc + 0.5 + o * 1.62;
          box(st, 'body', 3.1, 5.1, 0.12, T(x, 2.56, -4.4), 0.02);
          for (const y of [0.6, 1.9, 3.2, 4.6]) box(st, 'dark', 3, 0.12, 0.05, T(x, y, -4.32), 0.01);
          for (let i = 0; i < 3; i++) box(st, 'glass', 0.62, 0.5, 0.04, T(x - 0.86 + i * 0.86, 3.95, -4.32), 0.01);
        }
        box(st, 'dark', 6.7, 0.2, 0.24, T(xc + 0.5, 5.24, -4.34), 0.02);
      } else {
        for (let i = 0; i < 9; i++) box(st, 'body', 0.5, 4.7, 0.1, T(xc - 1.5 + i * 0.51, 2.36, -4.4), 0.015);
        for (const y of [0.5, 1.6, 3.4, 4.3]) box(st, 'dark', 4.6, 0.14, 0.06, T(xc + 0.54, y, -4.32), 0.01);
        for (let i = 0; i < 4; i++) box(st, 'glass', 0.42, 0.62, 0.04, T(xc - 0.5 + i * 0.71, 2.5, -4.33), 0.01);
        box(st, 'dark', 5, 0.2, 0.24, T(xc + 0.54, 4.86, -4.34), 0.02);
      }
      for (const x of n > 1 ? [xc - 2.85, xc + 3.85] : [xc - 2, xc + 3.06])
        for (let i = 0; i < 6; i++) box(st, i % 2 ? 'dark' : 'body2', 0.16, 0.5, 0.14, T(x, 0.25 + i * 0.5, -4.38), 0.01);
      /* zone de travail : béton gris, bandes jaunes comme en usine */
      const x0 = xc - 3.55,
        x1 = xc + 3.85,
        z0 = -3.35,
        z1 = zf - 0.5;
      for (const x of [x0, x1]) box(st, 'body2', 0.1, 0.012, z1 - z0, T(x, 0.008, (z0 + z1) / 2), 0.002);
      for (const z of [z0, z1]) box(st, 'body2', x1 - x0 + 0.1, 0.012, 0.1, T((x0 + x1) / 2, 0.008, z), 0.002);
      for (let i = 0; i < Math.floor(W / 0.52); i++) box(st, i % 2 ? 'dark' : 'body2', 0.5, 0.014, 0.16, T(6.4 + i * 0.52, 0.012, zf - 0.12), 0.002);
      /* ce qu'il faut autour, contre le mur, hors de la zone */
      box(st, 'body', 1.5, 0.95, 0.62, T(6.98, 0.48, -4.05), 0.04);
      box(st, 'metal', 1.54, 0.05, 0.66, T(6.98, 0.97, -4.05), 0.01);
      for (let i = 0; i < 3; i++) box(st, 'metal', 0.34, 0.03, 0.04, T(6.55 + i * 0.44, 0.74, -3.72), 0.008);
      box(st, 'body2', 0.3, 0.2, 0.3, T(7.45, 1.1, -4.05), 0.03);
      for (let i = 0; i < 4; i++) tor(st, 'tyre', 0.46, 0.16, T(6 + W - 0.75, 0.17 + i * 0.32, -3.75, H));
      bar(st, 'steel', V(6.35, 2.3, -4.46), V(7.7, 2.3, -4.46), 0.025);
      for (let i = 0; i < 5; i++) {
        const h = 0.3 + i * 0.09;
        box(st, 'metal', 0.06, h, 0.03, T(6.5 + i * 0.27, 2.24 - h / 2, -4.42), 0.008);
        tor(st, 'metal', 0.055, 0.02, T(6.5 + i * 0.27, 2.26 - h, -4.42));
      }
    }
    if (n > 1) {
      for (const z of [-4.15, zf - 0.3])
        for (const x of [6.25, 6 + W - 0.2]) if (z < 0 || x < 8) box(st, 'body2', 0.24, 6.2, 0.24, T(x, 3.1, z), 0.02);
      for (const x of [6.25, 6 + W - 0.2]) box(st, 'body2', 0.3, 0.4, D - 0.3, T(x, 6.35, zm), 0.03);
      box(st, 'body2', W - 0.3, 0.42, 0.5, T(xc, 6.75, -2.6), 0.03);
      box(st, 'red', 0.8, 0.5, 0.7, T(xc + 1.6, 6.45, -2.6), 0.05);
      cyl(st, 'steel', 0.03, 1.2, T(xc + 1.6, 5.7, -2.6));
      tor(st, 'steel', 0.16, 0.045, T(xc + 1.6, 4.98, -2.6));
    }
    if (ch) {
      const xs = [6.6, 10.4, 14.6];
      box(st, 'dark', W, 0.04, 8.6, T(xc, -0.27, 0), 0.01);
      for (const x of xs) for (const z of [-3.9, -2.9]) cyl(st, 'steel', 0.045, 6.2, T(x, 3.1, z));
      for (const y of [1.9, 3.8, 5.7]) {
        box(st, 'wood', 8.2, 0.06, 1, T(xc, y, -3.4), 0.01);
        for (const z of [-3.9, -2.9]) bar(st, 'steel', V(6.5, y + 0.8, z), V(14.7, y + 0.8, z), 0.025);
      }
      for (let i = 0; i < 6; i++) box(st, 'brq', 0.5, 0.24, 0.26, T(8 + (i % 3) * 0.55, 0.13 + ((i / 3) | 0) * 0.26, 3.6), 0.01);
      box(st, 'card', 0.8, 0.5, 0.5, T(6.9, 0.25, 3.7), 0.02);
    }
    bake(A);
    return A;
  }
  /* plaque de collection, sur pied, devant un véhicule qu'on garde */
  function plaque() {
    const A = new THREE.Group();
    cyl(A, 'dark', 0.17, 0.04, T(0, 0.02, 0), 0.19, 24);
    cyl(A, 'gold', 0.022, 0.8, T(0, 0.42, 0), 0.022, 12);
    box(A, 'dark', 0.5, 0.32, 0.035, T(0, 0.92, 0, -0.35), 0.02);
    box(A, 'gold', 0.46, 0.28, 0.012, T(0, 0.925, 0.02, -0.35), 0.012);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + H;
      box(A, 'dark', 0.035, 0.09, 0.012, T(Math.cos(a) * 0.045, 0.928 + Math.sin(a) * 0.043, 0.032 - Math.sin(a) * 0.015, -0.35, 0, a - H), 0.003);
    }
    return bake(A);
  }
  function annexe(W, D, z0) {
    const A = new THREE.Group(),
      st = grp(A),
      zc = z0 + D / 2;
    box(st, 'floor', 12, 0.3, D + 0.5, T(0, -0.15, zc + 0.02), 0.05);
    box(st, 'wall', 0.2, 4.7, D + 0.5, T(-6.1, 2.05, zc + 0.02), 0.03);
    box(st, 'dark', 0.1, 0.025, D + 0.3, T(6, 0.01, zc), 0.004);
    const n = Math.max(1, Math.round(D / 4.8));
    for (let i = 0; i < n; i++) {
      const z = z0 + ((i + 0.5) * D) / n;
      box(st, 'dark', 0.08, 1.3, 2.2, T(-5.98, 2.3, z), 0.02);
      for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) box(st, 'glass', 0.05, 0.54, 0.64, T(-5.93, 2.01 + k * 0.58, z - 0.7 + j * 0.7), 0.01);
    }
    A.add(shafts(Array.from({ length: n }, (_, i) => [0, -5.9, 2.3, z0 + ((i + 0.5) * D) / n, 2.04, 1.12, 3, 2])));
    for (let i = 0; i <= n; i++) {
      const z = z0 + (i * D) / n;
      box(st, 'wood', 0.22, 4.6, 0.22, T(-5.9, 2.15, z), 0.03);
      bar(st, 'wood', V(-5.9, 3.4, z), V(-4.9, 4.35, z), 0.06);
      box(st, 'wood', 1.5, 0.18, 0.18, T(-5.2, 4.4, z), 0.02);
    }
    box(st, 'metal', 1.6, 0.05, 0.5, T(3.6, 0.02, z0 + D + 0.1), 0.01);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(52, 44).rotateX(-H), std({ color: 0x6b5a45, roughness: 1 }));
    g.position.set(0.2, -0.295, z0 + D + 3);
    if (typeof HTMLCanvasElement != 'undefined') {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d'),
        q = x.createRadialGradient(64, 64, 20, 64, 64, 64);
      q.addColorStop(0, '#fff');
      q.addColorStop(1, '#000');
      x.fillStyle = q;
      x.fillRect(0, 0, 128, 128);
      g.material.alphaMap = new THREE.CanvasTexture(c);
      g.material.transparent = true;
      g.material.depthWrite = false;
    }
    g.receiveShadow = true;
    A.add(g);
    for (let i = 0; i < 2; i++) {
      const zz = z0 + D + 1.9 + i * 3.1;
      for (const o of [-1, 1]) box(st, 'white', 5.6, 0.012, 0.07, T(-3.9, -0.285, zz + o * 1.42), 0.003);
      box(st, 'white', 0.07, 0.012, 2.84, T(-6.7, -0.285, zz), 0.003);
    }
    return bake(A);
  }
  /* comptoir d'accueil : bois peint, enseigne, lampe, registre, et des poteaux à corde pour la file */
  /* pont roulant de l'expédition : une poutre du portique jusqu'au camion */
  const PONT = 6.6;
  function pont(p, q) {
    const A = new THREE.Group(),
      b = grp(A),
      d = V(q.x - p.x, 0, q.z - p.z),
      L = d.length() + 4.4,
      ry = Math.atan2(-d.z, d.x),
      M = T((p.x + q.x) / 2 + (d.x / d.length()) * 1.2, 0, (p.z + q.z) / 2 + (d.z / d.length()) * 1.2, 0, ry, 0),
      P = (x, y, z, ...e) => M.clone().multiply(T(x, y, z, ...e)),
      H0 = PONT;
    for (const y of [H0 + 0.02, H0 + 0.42]) box(b, 'body2', L, 0.08, 0.32, P(0, y, 0), 0.01);
    box(b, 'body2', L, 0.4, 0.07, P(0, H0 + 0.22, 0), 0.005);
    for (let i = 0; i < Math.floor(L / 1.2); i++) box(b, 'dark', 0.18, 0.085, 0.33, P(-L / 2 + 0.6 + i * 1.2, H0 + 0.02, 0), 0.003);
    for (const z of [-1.7, 1.7]) {
      bar(b, 'body2', V(0, 0, 0).applyMatrix4(P(L / 2 - 0.2, -0.3, z)), V(0, 0, 0).applyMatrix4(P(L / 2 - 0.2, H0 + 0.2, z * 0.12)), 0.11);
    }
    for (const z of [-1, 1])
      bar(b, 'body2', V(0, 0, 0).applyMatrix4(P(L / 2 - 0.2, 2.6, -0.85)), V(0, 0, 0).applyMatrix4(P(L / 2 - 0.2, 2.6, 0.85)), 0.06);
    bake(b);
    const cr = (A.userData.cr = {});
    cr.ch = grp(A);
    box(cr.ch, 'body', 0.9, 0.34, 0.66, T(0, 0, 0), 0.05);
    for (const x of [-0.3, 0.3]) for (const z of [-0.22, 0.22]) cyl(cr.ch, 'dark', 0.1, 0.06, T(x, 0.2, z, H), 0.1, 14);
    bake(cr.ch);
    cr.ca = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), mats.dark);
    A.add(cr.ca);
    cr.cr = grp(A);
    box(cr.cr, 'body2', 0.26, 0.24, 0.2, T(0, 0.1, 0), 0.03);
    tor(cr.cr, 'steel', 0.1, 0.03, T(0, -0.08, 0));
    bake(cr.cr);
    /* élingues : à l'échelle de ce qu'elles portent (longueur, hauteur, largeur) */
    cr.el = grp(A);
    const e = grp(cr.el);
    bar(e, 'body2', V(-1, -0.18, 0), V(1, -0.18, 0), 0.035);
    for (const x of [-1, 1]) {
      bar(e, 'body2', V(x, -0.18, -1), V(x, -0.18, 1), 0.03);
      bar(e, 'steel', V(0, 0, 0), V(x, -0.18, 0), 0.016);
      for (const z of [-1, 1]) bar(e, 'steel', V(x, -0.18, z), V(x, -1, z), 0.014);
    }
    bake(e);
    return A;
  }
  /* camion de livraison, à l'échelle : 'plat' remorque basse à deux-roues, 'pv' porte-voitures à deux étages. Avant vers +x, l'arrière du plateau en x = 0 */
  function porteur(k) {
    const A = new THREE.Group(),
      b = grp(A),
      pv = k == 'pv',
      L = pv ? 13.2 : 7.4,
      W = 1.24,
      y0 = pv ? 0.78 : 0.86;
    A.userData.wheels = [];
    OWN = 3;
    const roue = (x, z, r, jum) => {
      const w = grp(A, T(x, r, z));
      A.userData.wheels.push(w);
      for (const q of jum ? [-0.13, 0.13] : [0]) {
        cyl(w, 'tyre', r, 0.22, T(0, 0, q, H), r, 28);
        cyl(w, 'white', r * 0.56, 0.23, T(0, 0, q, H), r * 0.56, 20);
      }
      for (let i = 0; i < 6; i++) cyl(w, 'dark', 0.03, 0.5, T(Math.cos(i * 1.047) * r * 0.4, Math.sin(i * 1.047) * r * 0.4, 0, H), 0.03, 8);
      bake(w);
    };
    /* plateau */
    box(b, 'dark', L, 0.16, 0.9, T(L / 2, y0 - 0.16, 0), 0.02);
    for (const z of [-1, 1]) {
      box(b, 'red', L, 0.2, 0.1, T(L / 2, y0 - 0.04, z * W), 0.02);
      for (let i = 0; i < Math.floor(L / 1.6); i++)
        box(b, i % 2 ? 'lamp' : 'red', 0.1, 0.05, 0.02, T(0.6 + i * 1.6, y0 - 0.04, z * (W + 0.055)), 0.005);
    }
    const rail = (y, z, w) => {
      box(b, 'steel', L - 0.1, 0.05, w, T(L / 2, y - 0.03, z), 0.008);
      for (const q of [-1, 1]) box(b, 'steel', L - 0.1, 0.09, 0.03, T(L / 2, y, z + (q * w) / 2), 0.005);
    };
    if (pv) {
      for (const z of [-0.78, 0.78]) {
        rail(y0, z, 0.5);
        rail(y0 + 1.98, z, 0.5);
      }
      for (let i = 0; i < 9; i++) {
        box(b, 'dark', 0.1, 0.08, 1.3, T(0.4 + (i * (L - 0.8)) / 8, y0 - 0.05, 0), 0.01);
        box(b, 'red', 0.1, 0.08, 2.3, T(0.4 + (i * (L - 0.8)) / 8, y0 + 1.93, 0), 0.01);
      }
      for (const x of [0.15, L * 0.335, L * 0.665, L - 0.15])
        for (const z of [-1, 1]) {
          box(b, 'red', 0.14, 2.3, 0.1, T(x, y0 + 1.05, z * W), 0.02);
          box(b, 'red', 0.1, 0.1, 0.1, T(x, y0 + 2.5, z * W), 0.02);
          bar(b, 'steel', V(x + (x > L / 2 ? -1 : 1) * 1.1, y0, z * W), V(x, y0 + 1.7, z * W), 0.035);
        }
      for (const z of [-1, 1]) for (const y of [2.32, 2.6]) bar(b, 'steel', V(0.15, y0 + y - 0.1, z * W), V(L - 0.15, y0 + y - 0.1, z * W), 0.02);
    } else {
      box(b, 'wood', L - 0.06, 0.05, W * 2 - 0.1, T(L / 2, y0 - 0.02, 0), 0.01);
      for (const z of [-0.8, 0, 0.8]) {
        box(b, 'steel', L - 0.4, 0.02, 0.2, T(L / 2, y0 + 0.01, z), 0.004);
        for (const q of [-0.1, 0.1]) box(b, 'steel', L - 0.4, 0.05, 0.02, T(L / 2, y0 + 0.025, z + q), 0.004);
      }
      for (const z of [-1, 1]) {
        bar(b, 'red', V(0.1, y0 + 0.62, z * W), V(L - 0.1, y0 + 0.62, z * W), 0.03);
        bar(b, 'red', V(0.1, y0 + 0.34, z * W), V(L - 0.1, y0 + 0.34, z * W), 0.02);
        for (let i = 0; i < 6; i++) bar(b, 'red', V(0.1 + (i * (L - 0.2)) / 5, y0, z * W), V(0.1 + (i * (L - 0.2)) / 5, y0 + 0.64, z * W), 0.028);
      }
      box(b, 'red', 0.08, 1.2, W * 2, T(L - 0.04, y0 + 0.6, 0), 0.02);
    }
    for (const z of [-1, 1]) {
      box(b, 'lampr', 0.05, 0.12, 0.3, T(-0.02, y0 - 0.08, z * 0.9), 0.02);
      box(b, 'dark', 0.9, 0.05, 0.3, T(pv ? 2.6 : 1.7, 0.74 + (pv ? 0.0 : 0.02), z * 1.02), 0.01);
    }
    for (const x of pv ? [2.1, 3.0, 3.9] : [1.35, 2.2]) for (const z of [-1, 1]) roue(x, z * 1.0, pv ? 0.36 : 0.37);
    /* tracteur : châssis, cabine avancée, réservoirs, échappements */
    const X = L + 0.25,
      c0 = X + 1.7,
      c1 = c0 + 1.95;
    box(b, 'dark', 4.1, 0.22, 0.8, T(X + 1.55, 0.72, 0), 0.03);
    if (pv) {
      box(b, 'red', 1.6, 0.3, 1.5, T(L + 0.2, y0 + 0.35, 0), 0.05);
    } else box(b, 'red', 1.8, 0.2, 0.9, T(L + 0.4, y0 + 0.02, 0), 0.04);
    cyl(b, 'dark', 0.42, 0.1, T(X + 0.8, 0.9, 0), 0.42, 24);
    coque(
      b,
      'red',
      [
        [c0, 0.7, 2.72, 1.12, 0.1, 0.06],
        [c0 + 0.25, 0.62, 2.86, 1.18, 0.16, 0.08],
        [c0 + 1.1, 0.62, 2.86, 1.18, 0.18, 0.08],
        [c0 + 1.6, 0.6, 2.62, 1.16, 0.2, 0.1],
        [c1, 0.6, 1.62, 1.1, 0.16, 0.1],
      ],
      7,
    );
    coque(
      b,
      'red',
      [
        [c0 + 0.02, 2.8, 2.86, 0.9, 0.04, 0.02],
        [c0 + 0.3, 2.8, 3.24, 0.96, 0.2, 0.04],
        [c0 + 0.9, 2.8, 3.1, 0.9, 0.16, 0.04],
        [c0 + 1.35, 2.72, 2.84, 0.7, 0.06, 0.02],
      ],
      5,
    );
    box(b, 'glassd', 0.05, 0.98, 2.02, T(c0 + 1.735, 2.1, 0, 0, 0, 0.335), 0.06);
    for (const z of [-1, 1]) {
      box(b, 'glassd', 0.86, 0.74, 0.03, T(c0 + 1.06, 2.08, z * 1.185), 0.08);
      box(b, 'dark', 0.012, 1.7, 0.012, T(c0 + 0.56, 1.6, z * 1.19), 0.002);
      box(b, 'dark', 0.012, 1.5, 0.012, T(c0 + 1.52, 1.5, z * 1.175), 0.002);
      box(b, 'chrome', 0.16, 0.04, 0.03, T(c0 + 0.7, 1.55, z * 1.2), 0.01);
      bar(b, 'dark', V(c0 + 1.62, 2.35, z * 1.16), V(c0 + 1.72, 2.35, z * 1.36), 0.02);
      box(b, 'dark', 0.08, 0.52, 0.24, T(c0 + 1.74, 2.12, z * 1.42), 0.04);
      cyl(b, 'chrome', 0.3, 1.1, T(X + 1.0, 0.62, z * 0.98, 0, 0, H), 0.3, 24);
      for (const q of [-0.35, 0.35]) cyl(b, 'dark', 0.305, 0.05, T(X + 1.0 + q, 0.62, z * 0.98, 0, 0, H), 0.305, 24);
      cyl(b, 'chrome', 0.07, 2.3, T(c0 - 0.14, 2.0, z * 0.92), 0.07, 16);
      cyl(b, 'chrome', 0.19, 0.1, T(c1 - 0.01, 0.98, z * 0.8, 0, 0, H), 0.19, 24);
      cyl(b, 'lamp', 0.15, 0.11, T(c1 + 0.01, 0.98, z * 0.8, 0, 0, H), 0.15, 24);
      box(b, 'dark', 0.9, 0.1, 0.2, T(c0 + 1.02, 1.03, z * 1.13), 0.04);
    }
    for (let i = 0; i < 6; i++) box(b, 'chrome', 0.04, 0.05, 1.1, T(c1 + 0.015, 1.16 + i * 0.09, 0), 0.01);
    box(b, 'chrome', 0.18, 0.3, 2.3, T(c1 + 0.03, 0.56, 0), 0.06);
    box(b, 'dark', 0.02, 0.12, 0.5, T(c1 + 0.13, 0.56, 0), 0.01);
    for (let i = -2; i < 3; i++) box(b, 'lamp', 0.06, 0.05, 0.12, T(c0 + 1.32, 2.94 - Math.abs(i) * 0.01, i * 0.3), 0.015);
    for (const z of [-1, 1]) {
      roue(c0 + 1.02, z * 1.0, 0.5);
      roue(X + 0.75 - 0.0, z * 0.92, 0.5, 1);
    }
    bake(b);
    OWN = 0;
    A.userData.L = L;
    A.userData.y0 = y0;
    A.userData.y1 = y0 + 1.98;
    return A;
  }
  /* table élévatrice : elle amène le véhicule à la hauteur du plateau */
  function tableE(L, W) {
    const A = new THREE.Group(),
      b = grp(A);
    box(b, 'dark', L + 0.1, 0.16, W + 0.1, T(0, 0.08, 0), 0.02);
    for (const z of [-1, 1])
      for (let i = 0; i < Math.round(L / 0.4); i++)
        box(b, i % 2 ? 'dark' : 'body2', 0.4, 0.012, 0.1, T(-L / 2 + 0.2 + i * 0.4, 0.166, (z * W) / 2), 0.002);
    bake(b);
    const p = (A.userData.p = grp(A));
    box(p, 'steel', L, 0.08, W, T(0, -0.04, 0), 0.015);
    for (const z of [-1, 1]) box(p, 'body2', L, 0.1, 0.05, T(0, -0.04, (z * W) / 2), 0.01);
    bake(p);
    const s = (A.userData.s = grp(A));
    box(s, 'rubber', L * 0.82, 1, W * 0.72, T(0, 0.5, 0), 0.01);
    bake(s);
    return A;
  }
  function compresseur() {
    const A = new THREE.Group(),
      b = grp(A);
    cyl(b, 'red', 0.26, 0.95, T(0, 0.42, 0, H), 0.26, 26);
    for (const z of [-0.475, 0.475]) ball(b, 'red', 0, 0.42, z, 0.26, 0.26, 0.1);
    for (const z of [-0.3, 0.3]) for (const x of [-0.18, 0.18]) bar(b, 'dark', V(x, 0, z), V(x * 0.7, 0.24, z), 0.025);
    box(b, 'dark', 0.3, 0.05, 0.7, T(0, 0.7, 0), 0.01);
    cyl(b, 'metal', 0.12, 0.22, T(0, 0.84, -0.18), 0.12, 18);
    for (let i = 0; i < 5; i++) box(b, 'metal', 0.3, 0.014, 0.28, T(0, 0.78 + i * 0.045, -0.18), 0.003);
    cyl(b, 'body2', 0.11, 0.3, T(0, 0.84, 0.2, H), 0.11, 20);
    cyl(b, 'white', 0.06, 0.03, T(0.27, 0.55, 0.1, 0, 0, H), 0.06, 18);
    for (let i = 0; i < 3; i++) tor(b, 'rubber', 0.16, 0.018, T(-0.3, 0.5, 0.1 + i * 0.035, 0, 0));
    return bake(A);
  }
  function accueil() {
    const A = new THREE.Group(),
      b = grp(A);
    box(b, 'body', 2.3, 0.92, 0.5, T(0, 0.46, 0), 0.03);
    box(b, 'wood', 2.5, 0.07, 0.72, T(0, 0.96, 0.03), 0.02);
    for (let i = 0; i < 5; i++) box(b, 'white', 0.34, 0.6, 0.015, T(-0.9 + i * 0.45, 0.46, 0.255), 0.01);
    box(b, 'body', 0.5, 0.92, 0.9, T(-1.0, 0.46, -0.6), 0.03);
    box(b, 'wood', 0.6, 0.07, 1.0, T(-1.0, 0.96, -0.6), 0.02);
    box(b, 'leather', 0.5, 0.05, 0.36, T(0.1, 1.02, 0.04, 0, 0.08), 0.01);
    box(b, 'paper', 0.46, 0.03, 0.32, T(0.1, 1.05, 0.04, 0, 0.08), 0.005);
    cyl(b, 'gold', 0.07, 0.05, T(0.72, 1.02, 0.16), 0.03);
    cyl(b, 'gold', 0.016, 0.03, T(0.72, 1.06, 0.16));
    for (let i = 0; i < 3; i++) box(b, ['red', 'body2', 'white'][i], 0.28, 0.05, 0.2, T(-1.0, 1.02 + i * 0.05, -0.7, 0, i * 0.2 - 0.2), 0.008);
    bar(b, 'dark', V(-0.7, 0.98, -0.05), V(-0.7, 1.34, -0.12), 0.016);
    cyl(b, 'body2', 0.13, 0.12, T(-0.68, 1.36, -0.02, 0.5), 0.05);
    ball(b, 'lamp', -0.68, 1.32, 0.01, 0.05, 0.04, 0.05);
    for (const x of [-1.12, 1.12]) box(b, 'wood', 0.09, 2.5, 0.09, T(x, 1.25, -0.2), 0.01);
    box(b, 'wood', 2.5, 0.56, 0.07, T(0, 2.4, -0.2), 0.02);
    for (const x of [-0.72, 0.72]) {
      for (const z of [1.0, 2.6, 4.2]) {
        cyl(b, 'gold', 0.13, 0.03, T(x, 0.015, z));
        cyl(b, 'gold', 0.025, 0.85, T(x, 0.43, z));
        ball(b, 'gold', x, 0.87, z, 0.045, 0.045, 0.045);
      }
      for (const z of [1.0, 2.6]) pipe(b, 'clothr', [V(x, 0.8, z), V(x, 0.58, z + 0.8), V(x, 0.8, z + 1.6)], 0.022);
    }
    bake(A);
    if (typeof HTMLCanvasElement != 'undefined') {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 104;
      const x = c.getContext('2d');
      x.fillStyle = '#efe6d2';
      x.fillRect(0, 0, 512, 104);
      x.strokeStyle = '#2f6f62';
      x.lineWidth = 6;
      x.strokeRect(8, 8, 496, 88);
      x.fillStyle = '#23303a';
      x.font = '700 66px "Barlow Semi Condensed",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('ACCUEIL', 256, 56);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.48), std({ map: t, roughness: 0.8 }));
      m.position.set(0, 2.4, -0.16);
      A.add(m);
    }
    return A;
  }
  /* panneau de vente planté au milieu d'un lieu vide */
  function panneau(txt) {
    const A = new THREE.Group(),
      b = grp(A);
    for (const x of [-0.85, 0.85]) box(b, 'wood', 0.1, 2.1, 0.1, T(x, 1.05, 0), 0.01);
    for (const x of [-0.85, 0.85]) box(b, 'wood', 0.16, 0.1, 0.9, T(x, 0.05, 0), 0.02);
    box(b, 'wood', 2.1, 0.92, 0.06, T(0, 1.72, 0), 0.02);
    bake(A);
    if (typeof HTMLCanvasElement != 'undefined') {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 220;
      const x = c.getContext('2d');
      x.fillStyle = '#c23a26';
      x.fillRect(0, 0, 512, 220);
      x.strokeStyle = '#f4ead6';
      x.lineWidth = 8;
      x.strokeRect(14, 14, 484, 192);
      x.fillStyle = '#f4ead6';
      x.font = '700 88px "Barlow Semi Condensed",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(txt, 256, 118);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 0.84), std({ map: t, roughness: 0.8 }));
      m.position.set(0, 1.72, 0.07);
      A.add(m);
    }
    return A;
  }
  function worker(i) {
    const g = new THREE.Group(),
      b = grp(g);
    person(b, T(), i, { ov: 1, arms: 0 });
    const a = grp(b, T(0, 1.39, 0)),
      top = ['white', 'clothr', 'scarf'][i % 3],
      tone = ['skin', 'skin2', 'skin3'][i % 3];
    for (const z of [-1, 1]) {
      put(
        a,
        top,
        keep('wa' + z, () =>
          blend(
            [cap(V(0, 0, z * 0.165), V(0.16, -0.2, z * 0.22), 0.056, 0.047), cap(V(0.16, -0.2, z * 0.22), V(0.27, -0.19, z * 0.19), 0.047, 0.043)],
            0.026,
            0.04,
            0.003,
          ),
        ),
      );
      bar(a, tone, V(0.26, -0.19, z * 0.19), V(0.4, -0.15, z * 0.13), 0.036, 0.029);
      put(
        a,
        'glove',
        keep('wg' + z, () =>
          blend(
            [
              cap(V(0.4, -0.15, z * 0.13), V(0.47, -0.145, z * 0.11), 0.04, 0.032),
              cap(V(0.47, -0.145, z * 0.11), V(0.51, -0.17, z * 0.1), 0.026, 0.02),
              cap(V(0.43, -0.13, z * 0.1), V(0.47, -0.11, z * 0.075), 0.018, 0.015),
            ],
            0.018,
            0.02,
          ),
        ),
      );
    }
    bar(a, 'steel', V(0.5, -0.24, 0.1), V(0.5, -0.02, 0.1), 0.012);
    bake(g);
    g.userData.arm = a;
    return g;
  }
  /* une machine qui roule n'a que ses roues qui tournent : tout le reste devient un seul objet par matière */
  function flat(root, stop) {
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(),
      by = new Map(),
      dead = [],
      go = (o) => {
        if (stop.has(o) || o.visible === false) return;
        if (o.isMesh && o.geometry.attributes.ow) {
          const g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
          by.has(o.material) ? by.get(o.material).push(g) : by.set(o.material, [g]);
          dead.push(o);
        }
        for (const c of o.children) go(c);
      };
    go(root);
    for (const o of dead) {
      o.geometry.dispose();
      o.removeFromParent();
    }
    for (const [m, L] of by) {
      const q = new THREE.Mesh(merge(L), m);
      q.castShadow = q.receiveShadow = true;
      q.userData.solid = 1;
      root.add(q);
      L.forEach((g) => g.dispose());
    }
  }
  function rolling(B, far) {
    const st = new Set([...B.wheels, B.rider?.hd, B.rider?.sc?.[0], B.stand].filter(Boolean));
    if (B.eng?.wheel) st.add(B.eng.wheel);
    if (B.art) st.add(B.art);
    if (B.front)
      for (const f of B.front)
        st.add(
          f,
        ); /* tout ce qui est porté par les ressorts garde son groupe : châssis, moteur, équipements, habillage. Sinon ils restent figés pendant que la caisse danse */
    if (B.shell)
      for (const g of [B.frame, B.acc, B.hab9, B.nrg])
        if (g && !st.has(g)) {
          flat(g, new Set(st));
          st.add(g);
        }
    if (B.shell) {
      st.add(B.shell);
      if (B.front) for (const f of B.front) st.add(f);
      flat(B.shell, new Set([B.rider?.hd, B.rider?.sc?.[0]].filter(Boolean)));
    }
    flat(B, st);
    if (far) {
      const L = [];
      B.traverse((m) => {
        if (m.isMesh) L.push(m);
      });
      L.sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count).forEach((m, i) => {
        m.castShadow = i < 5;
      });
    }
    return B;
  }
  function tinted(f) {
    const G = new THREE.Group();
    G.list = [];
    f(G);
    const gs = G.list.map(({ role, g }) => {
        const m = mats[role],
          c = m.userData.u?.c1.value || m.color,
          a = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < a.length; i += 3) a.set([c.r, c.g, c.b], i);
        return [g, a];
      }),
      o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal']) {
      const a = new Float32Array(gs.reduce((s, [g]) => s + g.attributes[k].array.length, 0));
      let i = 0;
      for (const [g] of gs) {
        a.set(g.attributes[k].array, i);
        i += g.attributes[k].array.length;
      }
      o.setAttribute(k, new THREE.BufferAttribute(a, 3));
    }
    const a = new Float32Array(gs.reduce((s, [, c]) => s + c.length, 0));
    let i = 0;
    for (const [, c] of gs) {
      a.set(c, i);
      i += c.length;
    }
    o.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return o;
  }
  let FG = null,
    FMt = null;
  function folk(scene, max, civ) {
    if (civ && !FG?.civ) {
      folk.c = 1;
    }
    FG ??= {
      body: [0, 1, 2].map((i) =>
        tinted((G) => {
          const f = i == 1,
            tone = ['skin', 'skin2', 'skin3'][i],
            top = ['white', 'clothr', 'scarf'][i],
            P = (r, g) => put(G, r, g);
          P(
            'cloth',
            blend(
              [
                cap(V(0, 0.96, -0.06), V(0, 0.96, 0.06), 0.128, 0.128),
                cap(V(0.015, 1.05, 0), V(0.045, 1.3, 0), 0.13, 0.115),
                cap(V(0, 1, 0), V(0, 1.12, 0), 0.14, 0.135),
              ],
              0.042,
              0.05,
            ),
          );
          P(
            top,
            blend(
              [
                cap(V(0, 1.05, 0), V(0, 1.2, 0), 0.118, 0.125),
                cap(V(0, 1.28, -0.07), V(0, 1.28, 0.07), 0.12, 0.12),
                cap(V(-0.005, 1.4, -0.15), V(-0.005, 1.4, 0.15), 0.064, 0.064),
                cap(V(0, 1.42, 0), V(0.005, 1.48, 0), 0.062, 0.056),
              ],
              0.042,
              0.05,
            ),
          );
          for (const z of [-1, 1])
            pipe(G, 'cloth', [V(0.13, 1.33, z * 0.06), V(0.07, 1.45, z * 0.08), V(-0.06, 1.44, z * 0.075), V(-0.125, 1.25, z * 0.04)], 0.016);
          head(G, T(0.015, 1.62, 0), { s: 0.66, skin: tone, hair: ['hair', 'hair2', 'hair3'][i], f, lo: 1, cap: 1, must: i == 0 });
          put(G, 'body2', new THREE.SphereGeometry(0.15, 16, 7, 0, PI * 2, 0, PI * 0.5).scale(1.1, 0.95, 0.98), T(-0.012, 1.7, 0));
          put(G, 'body2', new THREE.CylinderGeometry(0.13, 0.15, 0.014, 14, 1, false, 0.35, 2.44), T(0.05, 1.702, 0, 0, 0, -0.1));
        }),
      ),
      leg: tinted((G) => put(G, 'cloth', blend([cap(V(0, 0, 0), V(0.012, -0.43, 0.01), 0.092, 0.068)], 0.042, 0.04))),
      shin: tinted((G) => {
        put(G, 'cloth', blend([cap(V(0, 0.01, 0), V(-0.02, -0.38, 0.01), 0.067, 0.056)], 0.042, 0.04));
        put(
          G,
          'boot',
          blend(
            [cap(V(-0.02, -0.36, 0.01), V(-0.025, -0.44, 0.01), 0.058, 0.05), cap(V(-0.025, -0.45, 0.01), V(0.125, -0.465, 0.02), 0.046, 0.036)],
            0.036,
            0.035,
          ),
        );
      }),
      arm: tinted((G) => {
        put(
          G,
          'white',
          blend([cap(V(0, 0, 0), V(-0.01, -0.26, 0.03), 0.058, 0.048), cap(V(-0.01, -0.26, 0.03), V(0.05, -0.47, 0.03), 0.048, 0.038)], 0.038, 0.03),
        );
        put(G, 'glove', new THREE.CapsuleGeometry(0.036, 0.05, 3, 7), T(0.06, -0.54, 0.03, 0, 0, 0.2));
      }),
      hold: tinted((G) => {
        for (const z of [-1, 1]) {
          put(
            G,
            'white',
            blend(
              [cap(V(0, 0, z * 0.165), V(0.08, -0.25, z * 0.23), 0.058, 0.048), cap(V(0.08, -0.25, z * 0.23), V(0.33, -0.29, z * 0.2), 0.048, 0.04)],
              0.038,
              0.03,
            ),
          );
          put(G, 'glove', new THREE.CapsuleGeometry(0.036, 0.06, 3, 7), T(0.38, -0.29, z * 0.18, 0, 0, H));
        }
      }),
    };
    if (civ)
      FG.civ ??= [0, 1, 2, 3].map((i) =>
        tinted((G) => {
          const f = i % 2 == 1,
            tone = ['skin', 'skin3', 'skin2', 'skin'][i],
            top = ['jack', 'red', 'scarf', 'clothr'][i],
            low = ['jean', 'leather', 'jean', 'boot'][i],
            P = (r, g) => put(G, r, g);
          P('jean', blend([cap(V(0, 0.96, -0.06), V(0, 0.96, 0.06), 0.13, 0.13)], 0.042, 0.05));
          P(
            top,
            blend(
              [
                cap(V(0, 0.99, 0), V(0, 1.2, 0), 0.132, 0.13),
                cap(V(0, 1.28, -0.07), V(0, 1.28, 0.07), 0.125, 0.125),
                cap(V(-0.005, 1.4, -0.15), V(-0.005, 1.4, 0.15), 0.066, 0.066),
                cap(V(0, 1.42, 0), V(0.005, 1.48, 0), 0.062, 0.056),
              ],
              0.042,
              0.05,
            ),
          );
          head(G, T(0.015, 1.62, 0), { s: 0.66, skin: tone, hair: ['hair', 'hair2', 'hair3', 'hair'][i], f, lo: 1, must: i == 2 });
        }),
      );
    FMt ??= std({ vertexColors: true, roughness: 0.85 });
    FMt.envMap = mats.jack.envMap;
    const mk = (g, n) => {
        const m = new THREE.InstancedMesh(g, FMt, n);
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
        m.count = 0;
        scene.add(m);
        return m;
      },
      B = (civ ? FG.civ : FG.body).map((g) => mk(g, max)),
      L = mk(FG.leg, max * 2),
      Sh = mk(FG.shin, max * 2),
      A = mk(FG.arm, max * 2),
      Hd = mk(FG.hold, max),
      all = [...B, L, Sh, A, Hd],
      M = new THREE.Matrix4(),
      Q = new THREE.Matrix4(),
      tint1 = (civ ? [0x6b5140, 0xd0402e, 0xe0b050, 0x9a4a38] : [0xffffff, 0xd06a52, 0xe6b45a]).map((c) => new THREE.Color(c));
    for (const m of [A, Hd]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3);
    const n = (m) => m.count,
      put1 = (m, x, c) => {
        if (m.count >= m.instanceMatrix.count) return;
        if (c) m.setColorAt(m.count, c);
        m.setMatrixAt(m.count++, x);
      };
    return {
      begin() {
        for (const m of all) m.count = 0;
      },
      end() {
        for (const m of all) {
          m.instanceMatrix.needsUpdate = true;
          if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
      },
      /* ph = phase de marche, w = 0 à l'arrêt, 1 en marche ; pose : 0 bras ballants, 1 porte, 2 travaille */
      add(x, y, z, ry, i, ph, w, pose) {
        const v = i % B.length,
          s = 0.97 + ((i * 7) % 5) * 0.02,
          sw = Math.sin(ph) * 0.55 * w;
        M.compose(
          V(x, y + Math.abs(Math.cos(ph)) * 0.035 * w, z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, pose == 1 ? -0.05 : 0)),
          V(s, s, s),
        );
        put1(B[v], M);
        for (const k of [-1, 1]) {
          {
            const a = ph + (k > 0 ? 0 : Math.PI),
              th = Math.sin(a) * 0.5 * w + 0.06 * w,
              kn = (0.12 + Math.max(0, Math.cos(a)) * 1.05) * w;
            Q.copy(M).multiply(T(0, 0.92, k * 0.085, 0, 0, th));
            put1(L, Q);
            Q.multiply(T(0.012, -0.43, k * 0.005, 0, 0, -kn));
            put1(Sh, Q);
          }
          if (pose != 1) {
            Q.copy(M).multiply(T(0, 1.39, k * 0.165, k < 0 ? 0.08 : -0.08, 0, pose == 2 ? 1.05 + Math.sin(ph * 1.6 + k) * 0.28 : -k * sw * 0.85));
            if (k < 0) Q.multiply(new THREE.Matrix4().makeScale(1, 1, -1));
            put1(A, Q, tint1[v]);
          }
        }
        if (pose == 1) {
          Q.copy(M).multiply(T(0, 1.39, 0));
          put1(Hd, Q, tint1[v]);
        }
      },
    };
  }
  function hero() {
    const g = new THREE.Group(),
      b = grp(g),
      L = [],
      A = [];
    const c = 'cloth';
    bar(b, c, V(0, 0.9, 0), V(0, 1.42, 0), 0.165, 0.2);
    sph(b, c, 0.165, T(0, 0.92, 0));
    sph(b, c, 0.2, T(0, 1.42, 0));
    bar(b, 'skin', V(0, 1.48, 0), V(0, 1.64, 0), 0.06);
    sph(b, 'skin', 0.125, T(0.01, 1.75, 0));
    put(b, 'leather', new THREE.SphereGeometry(0.142, 18, 10, 0, PI * 2, 0, PI * 0.5), T(-0.005, 1.775, 0));
    box(b, 'leather', 0.13, 0.02, 0.2, T(0.14, 1.785, 0), 0.008);
    box(b, 'body2', 0.02, 0.16, 0.2, T(0.185, 1.2, 0), 0.006);
    for (const z of [-0.1, 0.1]) bar(b, 'leather', V(0.15, 1.05, z), V(0.1, 1.48, z), 0.018);
    for (const z of [-1, 1]) {
      const l = grp(b, T(0, 0.92, z * 0.095));
      bar(l, c, V(0, 0, 0), V(0.02, -0.42, 0), 0.095, 0.075);
      const k = grp(l, T(0.02, -0.42, 0));
      bar(k, c, V(0, 0, 0), V(-0.01, -0.4, 0), 0.075, 0.062);
      box(k, 'leather', 0.25, 0.09, 0.11, T(0.045, -0.45, 0), 0.03);
      l.kn = k;
      L.push(l);
      const a = grp(b, T(0, 1.42, z * 0.22));
      bar(a, c, V(0, 0, 0), V(0.02, -0.28, z * 0.03), 0.062, 0.052);
      bar(a, 'skin', V(0.02, -0.28, z * 0.03), V(0.1, -0.52, z * 0.02), 0.042);
      sph(a, 'skin', 0.05, T(0.11, -0.54, z * 0.02));
      A.push(a);
    }
    bake(g);
    g.userData = { L, A };
    return g;
  }
  function stride(g, ph, k) {
    const { L, A } = g.userData,
      s = Math.sin(ph) * k;
    L[0].rotation.z = s * 0.62;
    L[1].rotation.z = -s * 0.62;
    L[0].kn.rotation.z = -Math.max(0, -Math.cos(ph)) * 0.8 * k;
    L[1].kn.rotation.z = -Math.max(0, Math.cos(ph)) * 0.8 * k;
    A[0].rotation.z = -s * 0.5;
    A[1].rotation.z = s * 0.5;
  }
  const lay = (p, k) => {
    if (p.sub?.length) {
      p.position.set(0, 0, 0);
      for (const q of p.sub) q.position.copy(q.p0).addScaledVector(q.dir, p.ex.y * k * 0.85);
    } else p.position.copy(p.ex).multiplyScalar(k);
  };
  const XM = new THREE.MeshStandardMaterial({
      color: 0x9fc4d6,
      transparent: true,
      opacity: 0.13,
      roughness: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    GM = new THREE.MeshBasicMaterial({ color: 0xffa52a, transparent: true, opacity: 0.2, depthWrite: false });
  function xray(B, on) {
    B.shell?.traverse((m) => {
      if (!m.isMesh) return;
      m.userData.m ??= m.material;
      m.material = on ? XM : m.userData.m;
      m.castShadow = !on;
    });
  }
  const ghost = (o) =>
    o.traverse((m) => {
      if (m.isMesh) {
        m.material = GM;
        m.castShadow = m.receiveShadow = false;
        m.renderOrder = 3;
      }
    });
  /* voiture : une peau tendue sur la silhouette dessinée par le joueur, en mètres */
  const PXA = [-1.74, -1.2, -0.65, 0.14, 0.74, 1.32, 1.72],
    PXB = [-1.74, -0.62, -0.46, 0.14, 0.74, 1.32, 1.72],
    PX = PXA;
  function profile(p, x, PX = PXA) {
    let i = 0;
    while (i < 5 && x > PX[i + 1]) i++;
    if (STY == 1 || STY == 4) return p[i] + (p[i + 1] - p[i]) * Sim.clamp((x - PX[i]) / (PX[i + 1] - PX[i]), 0, 1);
    const t = Sim.clamp((x - PX[i]) / (PX[i + 1] - PX[i]), 0, 1),
      sl = (j) =>
        j <= 0 || j >= 6
          ? 0
          : (p[j + 1] - p[j]) * (p[j] - p[j - 1]) <= 0
            ? 0
            : 2 / (1 / ((p[j + 1] - p[j]) / (PX[j + 1] - PX[j])) + 1 / ((p[j] - p[j - 1]) / (PX[j] - PX[j - 1]))),
      d = PX[i + 1] - PX[i],
      a = t * t;
    return (2 * a * t - 3 * a + 1) * p[i] + (a * t - 2 * a + t) * d * sl(i) + (3 * a - 2 * a * t) * p[i + 1] + (a * t - a) * d * sl(i + 1);
  }
  /* passage de roue : trapèze de plastique, aile bombée séparée, roue cachée ou élargisseur boulonné */
  function arche(U, C, s, x, z, bz, Wd, bu) {
    const M = (d, y = 0.3) => T(x, y, z * (bz + d)),
      noir = () => put(U, 'dark', new THREE.CylinderGeometry(0.35, 0.35, 0.012, 30, 1, false, H - 0.16, PI + 0.32), T(x, 0.3, z * (bz + 0.012), H));
    if (STY == 1) {
      const P = [
          [-0.42, -0.09],
          [-0.3, 0.27],
          [0.25, 0.31],
          [0.43, -0.09],
        ],
        Q = [
          [-0.36, -0.09],
          [-0.26, 0.22],
          [0.22, 0.255],
          [0.37, -0.09],
        ];
      pan(U, 'dark', P, 0.016, M(0.006));
      for (let i = 0; i < 3; i++) pan(U, C, [P[i], P[i + 1], Q[i + 1], Q[i]], 0.05 + Math.max(0, bu), M(0.012 + Math.max(0, bu) / 2));
    }
    if (STY == 2) {
      noir();
      const R9 = 0.345 + Math.max(0, bu),
        t9 = 0.105 + bu * 0.5,
        zc = Wd - 0.055;
      put(
        U,
        C,
        new THREE.TorusGeometry(R9, t9, 12, 30, PI * (x > 0 ? 1.0 : 1.06)),
        TS(x, 0.28, z * zc, 1, 1, Math.max(1.2, ((Wd * 0.98 - bz + 0.16) / t9) * 0.62), 0, 0, x > 0 ? 0.02 : -0.02),
      );
      const e = x > 0 ? -1 : 1;
      coque(
        U,
        C,
        (e > 0 ? (q) => q : (q) => q.reverse())([
          [x + e * 0.33, 0.2, 0.4, 0.12, 0.06, 0.02],
          [x + e * 0.46, 0.2, 0.3, 0.12, 0.05, 0.02],
          [x + e * 0.66, 0.2, 0.245, 0.11, 0.02, 0.01],
        ]),
        5,
        T(0, 0, z * zc),
      );
      if (x > 0) {
        box(U, 'dark', 1.5, 0.03, 0.22, T(0.02, 0.215, z * (zc + 0.005)), 0.008);
        for (let i = 0; i < 3; i++) box(U, 'rubber', 1.3, 0.012, 0.02, T(0.02, 0.235, z * (zc - 0.05 + i * 0.05)), 0.003);
        bar(U, 'chrome', V(-0.72, 0.215, z * (zc + 0.115)), V(0.76, 0.215, z * (zc + 0.115)), 0.012);
      }
    }
    if (STY == 3) {
      if (x > 0) {
        noir();
        tor(U, C, 0.358, 0.014 + Math.max(0, bu) * 0.25, T(x, 0.3, z * (bz + 0.012), 0, 0, -0.12), PI + 0.24);
      } else {
        noir();
        const e9 = Math.max(0.08, Wd - bz + 0.12) + Math.max(0, bu) * 1.3;
        coque(
          U,
          C,
          [
            [x - 0.56, 0.24, 0.42, 0.02, 0.05, 0.05],
            [x - 0.34, 0.2, 0.62, e9 * 0.8, 0.12, 0.06],
            [x, 0.17, 0.69, e9, 0.16, 0.06],
            [x + 0.34, 0.2, 0.62, e9 * 0.75, 0.12, 0.06],
            [x + 0.54, 0.24, 0.44, 0.02, 0.05, 0.05],
          ],
          7,
          T(0, 0, z * bz),
        );
        pipe(U, 'chrome', [V(x - 0.5, 0.36, z * (bz + 0.02)), V(x, 0.37, z * (bz + e9 + 0.004)), V(x + 0.48, 0.36, z * (bz + 0.02))], 0.008);
      }
    }
    if (STY == 4) {
      const P = [
          [-0.41, -0.08],
          [-0.37, 0.3],
          [0.37, 0.3],
          [0.41, -0.08],
        ],
        Q = [
          [-0.35, -0.08],
          [-0.32, 0.25],
          [0.32, 0.25],
          [0.35, -0.08],
        ];
      pan(U, 'dark', P, 0.016, M(0.006));
      for (let i = 0; i < 3; i++) pan(U, 'rubber', [P[i], P[i + 1], Q[i + 1], Q[i]], 0.09 + Math.max(0, bu), M(0.03 + Math.max(0, bu) / 2));
      for (const [a, b] of [
        [-0.385, 0.02],
        [-0.375, 0.2],
        [-0.2, 0.275],
        [0, 0.275],
        [0.2, 0.275],
        [0.375, 0.2],
        [0.385, 0.02],
      ])
        cyl(U, 'steel', 0.012, 0.012, M(0.08 + Math.max(0, bu)).multiply(T(a, b, 0, H)), 0.012, 6);
    }
  }
  /* la face avant et l'arrière, quand la carrosserie n'est pas celle d'origine */
  function visage(U, C, s, p, Wd, gab) {
    const ny = p[6],
      gy = Math.min(ny - 0.1, 0.5),
      gh = 0.08 + s.gr * 0.16,
      ly = Math.max(0.5, ny - 0.05),
      y0 = Math.min(0.62, p[0] - 0.08);
    if (STY == 1) {
      box(U, 'dark', 0.035, 0.07 + gh * 0.5, Wd * 1.6, T(1.722, gy, 0), 0.006);
      for (let i = 0; i < 3; i++) box(U, 'steel', 0.04, 0.008, Wd * 1.56, T(1.728, gy - gh * 0.2 + i * gh * 0.2, 0), 0.002);
      for (const z of [-1, 1]) {
        const lz = z * Wd * 0.6;
        box(U, 'dark', 0.05, 0.085, Wd * 0.52, T(1.715, ly, lz), 0.006);
        for (let i = 0; i < (s.ph == 1 ? 1 : 3); i++)
          box(U, 'glass', 0.02, 0.055, s.ph == 1 ? Wd * 0.46 : Wd * 0.14, T(1.738, ly, lz + (s.ph == 1 ? 0 : (i - 1) * Wd * 0.16)), 0.004);
        box(U, 'lampr', 0.03, 0.055, Wd * 0.62, T(-1.735, y0, z * Wd * 0.5), 0.005);
        box(U, 'dark', 0.034, 0.012, Wd * 0.64, T(-1.735, y0, z * Wd * 0.5), 0.002);
      }
      box(U, 'dark', 0.16, 0.15, Wd * 1.88, T(1.75, 0.3, 0), 0.02);
      box(U, 'dark', 0.14, 0.15, Wd * 1.86, T(-1.76, 0.32, 0), 0.02);
      for (const z of [-1, 1]) box(U, 'lamp', 0.02, 0.04, 0.12, T(1.835, 0.32, z * Wd * 0.66), 0.004);
    }
    if (STY == 2) {
      const h = Math.max(0.2, ny - 0.3) + 0.06 + s.gr * 0.06;
      box(U, 'chrome', 0.1, h, 0.36, T(1.715, 0.3 + h / 2, 0), 0.05);
      box(U, 'dark', 0.11, h - 0.06, 0.3, T(1.72, 0.3 + h / 2 - 0.01, 0), 0.045);
      for (let i = 0; i < 9; i++) box(U, 'chrome', 0.118, h - 0.07, 0.008, T(1.722, 0.3 + h / 2 - 0.01, (i - 4) * 0.034), 0.002);
      ball(U, 'chrome', 1.7, 0.3 + h + 0.02, 0, 0.07, 0.03, 0.02);
      for (const z of [-1, 1]) {
        const lz = z * Wd * 0.74,
          lx = 1.54,
          y = Math.max(0.64, ny + 0.02);
        bar(U, 'chrome', V(lx - 0.06, y - 0.2, lz * 0.72), V(lx, y, lz), 0.022);
        ball(U, 'chrome', lx - 0.06, y, lz, 0.13, 0.098, 0.098);
        cyl(U, 'glass', 0.09, 0.03, T(lx + 0.105, y, lz, 0, 0, H), 0.09, 26);
        if (s.ph == 2) {
          ball(U, 'chrome', lx + 0.05, y - 0.12, lz * 0.62, 0.07, 0.05, 0.05);
          cyl(U, 'glass', 0.044, 0.02, T(lx + 0.11, y - 0.12, lz * 0.62, 0, 0, H), 0.04, 18);
        }
        ball(U, 'chrome', -1.66, 0.5, z * Wd * 0.62, 0.06, 0.045, 0.045);
        ball(U, 'lampr', -1.7, 0.5, z * Wd * 0.62, 0.05, 0.036, 0.036);
        bar(U, 'dark', V(-1.62, 0.5, z * Wd * 0.62), V(-1.5, 0.46, z * Wd * 0.5), 0.014);
      }
      for (const [x, d] of [
        [1.86, 1],
        [-1.86, -1],
      ]) {
        for (const y of [0.3, 0.38])
          pipe(
            U,
            'chrome',
            [
              V(x - d * 0.16, y, -Wd * 0.97),
              V(x - d * 0.03, y, -Wd * 0.74),
              V(x, y, 0),
              V(x - d * 0.03, y, Wd * 0.74),
              V(x - d * 0.16, y, Wd * 0.97),
            ],
            0.02,
          );
        for (const z of [-0.3, 0.3]) {
          bar(U, 'chrome', V(x - d * 0.01, 0.26, z), V(x - d * 0.01, 0.43, z), 0.024);
          bar(U, 'dark', V(x - d * 0.02, 0.34, z), V(x - d * 0.2, 0.34, z), 0.02);
        }
      }
    }
    if (STY == 3) {
      ball(U, 'dark', 1.77, 0.42, 0, 0.035, 0.05 + gh * 0.16, 0.17);
      for (let i = -1; i < 2; i++)
        pipe(U, 'chrome', [V(1.75, 0.42 + i * 0.034, -0.17), V(1.81, 0.42 + i * 0.034, 0), V(1.75, 0.42 + i * 0.034, 0.17)], 0.008);
      for (const z of [-1, 1]) {
        const lx = 1.55,
          lz = z * Wd * 0.6,
          y = 0.45 + (profile(p, lx) - 0.06 - 0.45) * 0.84;
        ball(U, 'chrome', lx - 0.03, y, lz, 0.12, 0.075, 0.085);
        ball(U, 'glass', lx + 0.085, y - 0.005, lz, 0.07, 0.058, 0.066);
        ball(U, 'verre', lx + 0.03, y, lz, 0.24, 0.1, 0.115, -0.22);
      }
      const w = gab(-1.74) * 0.7;
      pipe(U, 'lampr', [V(-1.66, 0.5, -w), V(-1.77, 0.52, -w * 0.55), V(-1.815, 0.53, 0), V(-1.77, 0.52, w * 0.55), V(-1.66, 0.5, w)], 0.014);
      if (!s.ar)
        pan(
          U,
          C,
          [
            [-0.95, 0],
            [-1.5, -0.1],
            [-1.72, 0.2],
            [-1.52, 0.2],
          ],
          0.022,
          T(0, profile(p, -1.3) - 0.02, 0),
          0.006,
        );
      for (const d of [1, -1])
        for (const z of [-1, 1])
          pipe(
            U,
            'chrome',
            [V(d * 1.56, 0.3, z * gab(d * 1.5) * 0.84), V(d * 1.72, 0.3, z * gab(d * 1.6) * 0.56), V(d * 1.79, 0.32, z * gab(d * 1.6) * 0.24)],
            0.016,
          );
    }
    if (STY == 4) {
      box(U, 'steel', 0.03, gh + 0.14, 0.78, T(1.722, gy, 0), 0.004);
      for (let i = 0; i < 7; i++) box(U, 'dark', 0.036, gh + 0.07, 0.056, T(1.726, gy, (i - 3) * 0.104), 0.01);
      for (const z of [-1, 1]) {
        const lz = z * (Wd - 0.16);
        cyl(U, 'dark', 0.1, 0.05, T(1.72, ly, lz, 0, 0, H), 0.1, 24);
        cyl(U, 'glass', 0.09, 0.03, T(1.785, ly, lz, 0, 0, H), 0.084, 24);
        tor(U, 'steel', 0.098, 0.01, T(1.768, ly, lz, 0, H));
        for (const o of [-0.04, 0.04]) bar(U, 'steel', V(1.785, ly - 0.09, lz + o), V(1.785, ly + 0.09, lz + o), 0.007);
        cyl(U, 'lamp', 0.03, 0.03, T(1.74, ly - 0.15, lz, 0, 0, H), 0.03, 14);
        for (const o of [0, 1]) {
          cyl(U, 'dark', 0.045, 0.03, T(-1.75, y0 - o * 0.12, z * (Wd - 0.13), 0, 0, H), 0.045, 18);
          cyl(U, o ? 'lamp' : 'lampr', 0.036, 0.036, T(-1.755, y0 - o * 0.12, z * (Wd - 0.13), 0, 0, H), 0.036, 18);
        }
        tor(U, 'red', 0.05, 0.014, T(1.89, 0.3, z * 0.42, H));
        bar(U, 'red', V(1.8, 0.3, z * 0.42), V(1.85, 0.3, z * 0.42), 0.018);
      }
      box(U, 'steel', 0.1, 0.15, Wd * 1.96, T(1.79, 0.32, 0), 0.012);
      box(U, 'steel', 0.1, 0.15, Wd * 1.94, T(-1.79, 0.34, 0), 0.012);
      for (const x of [1.842, -1.842]) for (const z of [-0.8, -0.55, 0.55, 0.8]) cyl(U, 'dark', 0.014, 0.014, T(x, 0.33, z * Wd, 0, 0, H), 0.014, 6);
    }
    box(
      U,
      'white',
      0.02,
      0.09,
      0.34,
      T(
        STY == 4 ? -1.85 : STY == 1 ? -1.838 : STY == 3 ? -1.81 : -1.752,
        STY == 4 ? 0.34 : STY == 1 ? 0.33 : STY == 3 ? 0.43 : Math.min(0.5, p[0] - 0.16),
        0,
      ),
      0.003,
    );
  }
  /* l'intérieur d'une voiture ouverte : il suit la caisse coupe par coupe, donc il se déforme avec elle */
  function decouverte(U, C, s, o, PX, sec, N, belt, zAt, Wd) {
    const dos = s.ar ? PX[2] + 0.06 : o.mid ? -0.4 : s.po > 2 && !o.van ? -0.8 : -0.46,
      OV = !!s.cb,
      av = PX[4] - 0.03,
      FL = 0.345,
      S = sec.filter((q) => q.cab),
      geo = { body: [], garni: [], moq: [] },
      quad = (k, a, b, c, d) => geo[k].push(...a, ...b, ...c, ...b, ...d, ...c);
    /* le bord de la tôle, à cette abscisse */
    const bord = (q) => {
        const e = q[6],
          y = Math.max(q[5][1], e[1]);
        return [e[0], y, e[2]];
      },
      L = S.map((q) => {
        const [x, y, z] = bord(q);
        return {
          x,
          y,
          z,
          P: (g) => [
            [x, y, g * z],
            [x, y + 0.014, g * (z - 0.018)],
            [x, y + 0.012, g * (z - 0.055)],
            [x, y - 0.03, g * (z - 0.066)],
            [x, y - 0.13, g * (z - 0.07)],
            [x, FL + 0.1, g * (z - 0.1)],
            [x, FL, g * (z - 0.13)],
            [x, FL, 0],
          ],
        };
      }),
      R = [OV ? 'body' : 'garni', OV ? 'body' : 'garni', 'garni', 'garni', 'moq', 'moq', 'moq'];
    const cote = (a, b, lim) => {
      for (const g of [1, -1]) {
        const A = a.P(g),
          B = b.P(g);
        for (let j = 0; j < lim; j++) g > 0 ? quad(R[j], A[j], B[j], A[j + 1], B[j + 1]) : quad(R[j], A[j], A[j + 1], B[j], B[j + 1]);
      }
    };
    for (let i = 0; i + 1 < L.length; i++) {
      const a = L[i],
        b = L[i + 1],
        x = (a.x + b.x) / 2;
      if (x > av) continue;
      if (x > dos) cote(a, b, 7);
      else {
        if (OV) cote(a, b, 2);
        if (!s.ar && !(o.van && !OV))
          quad(
            OV ? 'body' : 'moq',
            [a.x, a.y + 0.012, a.z - 0.055],
            [b.x, b.y + 0.012, b.z - 0.055],
            [a.x, a.y + 0.012, 0.055 - a.z],
            [b.x, b.y + 0.012, 0.055 - b.z],
          );
      }
    }
    for (const k in geo)
      if (geo[k].length) {
        let g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(geo[k], 3));
        g.computeVertexNormals();
        put(U, k == 'body' ? C : k, g);
      }
    if (OV && !s.ar)
      for (const q of [
        sec.reduce((m, e) => (Math.abs(e.x - PX[4] - 0.1) < Math.abs(m.x - PX[4] - 0.1) ? e : m), sec[0]),
        sec.filter((e) => !e.cab && e.x < 0).pop(),
      ]) {
        if (!q) continue;
        const t = q.slice(4).map((v) => [v[0], v[1] - 0.014, v[2] * 0.975]),
          F9 = [[q.x, FL - 0.08, t[0][2]], ...t, ...[...t].reverse().map((v) => [v[0], v[1], -v[2]]), [q.x, FL - 0.08, -t[0][2]]],
          c = [q.x, FL, 0],
          P = [];
        for (let i = 0; i < F9.length; i++) {
          const a = F9[i],
            b = F9[(i + 1) % F9.length];
          P.push(...a, ...b, ...c, ...b, ...a, ...c);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.computeVertexNormals();
        put(U, 'moq', g);
      }
    if (0) {
      const q = S[0],
        t = [...q].slice(5).map((v) => [v[0] + 0.002, v[1], v[2]]),
        c = [q.x + 0.002, t[0][1] - 0.03, 0],
        P = [],
        F9 = [...t, ...[...t].reverse().map((v) => [v[0], v[1], -v[2]])];
      for (let i = 0; i + 1 < F9.length; i++) P.push(...F9[i], ...F9[i + 1], ...c, ...F9[i + 1], ...F9[i], ...c);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      put(U, C, g);
    }
    const pres = (x) => L.reduce((m, q) => (Math.abs(q.x - x) < Math.abs(m.x - x) ? q : m), L[0]),
      D = pres(dos),
      A = pres(av);
    /* cloison derrière les sièges, tablier et planche de bord */
    box(U, 'garni', 0.03, D.y - FL + 0.02, (D.z - 0.07) * 2, T(dos, (D.y + FL) / 2, 0), 0.006);
    for (let i = -3; i <= 3; i++) box(U, 'moq', 0.012, D.y - FL - 0.06, 0.012, T(dos + 0.02, (D.y + FL) / 2, i * D.z * 0.23), 0.003);
    box(U, 'moq', 0.03, A.y - 0.06 - FL, (A.z - 0.1) * 2, T(av - 0.05, (A.y - 0.06 + FL) / 2, 0), 0.004);
    if (!OV && o.van)
      box(U, 'ciel', 0.02, Math.max(0.1, profile(s.p, dos, PX) - D.y - 0.02), D.z * 1.5, T(dos, (profile(s.p, dos, PX) + D.y) / 2 - 0.02, 0), 0.01);
    const px = av - 0.17,
      pz = pres(px),
      by = Math.min(pz.y - 0.095, profile(s.p, av, PX) - 0.13);
    box(U, C, 0.17, 0.11, (pz.z - 0.1) * 2, T(px, by, 0), 0.03);
    box(U, 'capote', 0.19, 0.025, (pz.z - 0.11) * 2, T(px, by + 0.062, 0), 0.01);
    for (const [z, q] of [
      [-0.4, 0.042],
      [-0.27, 0.042],
      [-0.05, 0.026],
      [0.03, 0.026],
    ]) {
      cyl(U, 'dark', q, 0.012, T(px - 0.086, by, z, 0, 0, H), q, 22);
      tor(U, 'chrome', q, 0.005, T(px - 0.092, by, z, 0, H, 0));
      box(U, 'white', 0.004, q * 1.3, 0.004, T(px - 0.095, by + q * 0.2, z, 0.6), 0.001);
    }
    box(U, 'chrome', 0.008, 0.05, 0.22, T(px - 0.087, by, 0.33), 0.004);
    bar(U, 'dark', V(px - 0.02, by - 0.01, -0.33), V(0.43, vol9(s, PX), -0.33), 0.016);
    for (let i = 0; i < 3; i++) box(U, 'dark', 0.02, 0.07, 0.05, T(av - 0.1, FL + 0.09, -0.42 + i * 0.09, 0, 0, 0.5), 0.006);
    /* tunnel, levier, tirettes de porte */
    box(U, 'moq', av - dos - 0.06, 0.1, 0.15, T((av + dos) / 2, FL + 0.05, 0), 0.03);
    bar(U, 'chrome', V(0.3, FL + 0.08, 0), V(0.24, FL + 0.27, 0), 0.008);
    ball(U, 'dark', 0.238, FL + 0.285, 0, 0.022, 0.022, 0.022);
    bar(U, 'dark', V(0.1, FL + 0.11, 0.03), V(-0.08, FL + 0.17, 0.03), 0.011);
    for (const g of [-1, 1]) {
      const q = pres(0.2),
        z = g * (q.z - 0.082);
      box(U, 'capote', 0.34, 0.035, 0.045, T(0.14, q.y - 0.2, z), 0.012);
      bar(U, 'chrome', V(0.42, q.y - 0.1, z), V(0.36, q.y - 0.115, z - g * 0.012), 0.007);
    }
    if (s.po > 2 && !s.ar && !o.mid && !o.van) {
      const w = (D.z - 0.13) * 2;
      box(U, 'leather', 0.24, 0.13, w, T(-0.55, 0.5, 0), 0.04);
      box(U, 'leather', 0.1, 0.42, w, T(-0.71, 0.7, 0, 0, 0, 0.16), 0.04);
      for (const z of [-0.02, 0.02]) box(U, 'capote', 0.1, 0.4, 0.006, T(-0.7, 0.71, z, 0, 0, 0.16), 0.002);
    }
    if (OV && !s.ar && !o.mid) for (const z of [-0.33, 0.33]) tor(U, 'chrome', 0.15, 0.016, T(dos + 0.02, D.y - 0.005, z, 0, H), PI);
    /* la capote, repliée en accordéon sur la plage arrière */
    if (OV && !s.ar && !o.mid) {
      const x0 = dos - 0.05,
        w = (D.z - 0.1) * 2;
      for (let i = 0; i < 4; i++) {
        const X9 = x0 - 0.05 - i * 0.062,
          q = sec.reduce((m, e) => (Math.abs(e.x - X9) < Math.abs(m.x - X9) ? e : m), sec[0]);
        plis9(U, X9, q.top + 0.036, w - i * 0.03, i);
      }
      for (const g of [-1, 1]) {
        bar(U, 'chrome', V(x0 + 0.01, D.y + 0.03, g * w * 0.47), V(x0 - 0.25, D.y + 0.05, g * w * 0.44), 0.009);
      }
    }
  }
  const vol9 = (s, PX) => Math.min(0.8, profile(s.p, 0.56, PX) - 0.19),
    plis9 = (U, x, y, w, i) => {
      put(U, i % 2 ? 'dark' : 'capote', new THREE.CapsuleGeometry(0.036, w - 0.1, 4, 12).rotateX(H), T(x, y, 0, 0, 0, 0.1));
    };
  /* phares et feux au choix : des volumes bombés qui émergent de la tôle, leur contour suit donc la carrosserie */
  function calandre9(U, s, p, sec, gy, gh, LZ) {
    optiques(U, '', s, p, sec, 0, 0, { gy, gh, w: Sim.clamp(LZ - 0.17, 0.1, 0.31 - 0.001 * (s.nz | 0) ** 2 * 0.8) });
  }
  function optiques(U, C, s, p, sec, OE, OF, CAL) {
    const N = sec.length - 1,
      bz = (x, y) => {
        const q = sec.reduce((m, q) => (Math.abs(q.x - x) < Math.abs(m.x - x) ? q : m), sec[0]);
        let z = q[4][2];
        for (let i = 1; i + 1 < q.length; i++)
          if (y >= q[i][1] && y <= q[i + 1][1]) {
            z = q[i][2] + ((q[i + 1][2] - q[i][2]) * (y - q[i][1])) / Math.max(1e-5, q[i + 1][1] - q[i][1]);
            break;
          }
        return z;
      };
    const ov = (k, x, y, z, a, b, c, ry = 0, rx = 0) =>
      put(U, k, new THREE.SphereGeometry(1, 26, 16), T(x, y, z, rx, ry, 0).multiply(new THREE.Matrix4().makeScale(a, b, c)));
    /* la tôle vue de face : à cette largeur et à cette hauteur, où est la caisse ? On adoucit l'arête du nez */
    const Wd = s.lg / 2,
      PF = STY == 3 || (!STY && (s.nz > 4 || s.nr > 4)) ? 0.42 : 0.2,
      haut = (q, z) => {
        for (let i = 4; i + 1 < q.length; i++) {
          const a = q[i],
            b = q[i + 1];
          if (z <= a[2] && z >= b[2]) return a[1] + ((b[1] - a[1]) * (a[2] - z)) / Math.max(1e-5, a[2] - b[2]);
        }
        return z > q[4][2] ? -9 : q[q.length - 1][1];
      };
    const nu = (d, z, y) => {
      let p0 = -9,
        x0 = 0;
      for (let k = 0; k <= N; k++) {
        const q = sec[d > 0 ? N - k : k],
          h = haut(q, Math.abs(z));
        if (h >= y) {
          if (p0 < -8 || !k) return q[8][0];
          return x0 + ((q[8][0] - x0) * (y - p0)) / Math.max(1e-5, h - p0);
        }
        if (Math.abs(q.x) < 1.2) break;
        p0 = h;
        x0 = q[8][0];
      }
      return d * 1.3;
    };
    const nez = (d, z, y) => {
      let t = 0,
        w = 0;
      for (const [a, b, c] of [
        [0, 0, 3],
        [0.022, 0, 1],
        [-0.022, 0, 1],
        [0, 0.016, 1.5],
        [0, -0.016, 1.5],
        [0, 0.03, 0.6],
        [0, -0.03, 0.6],
      ]) {
        t += c * nu(d, z + a, y + b);
        w += c;
      }
      const v = nu(d, z, y);
      return d > 0 ? Math.max(1.72 - PF, t / w, v) : Math.min(-1.72 + PF, t / w, v);
    };
    /* une glace posée sur la tôle : contour F, échelle, décollement au bord, bombé au centre */
    /* un point décollé de la tôle, perpendiculairement à elle : sur un capot presque plat, l'écart part vers le haut */
    const sur = (d, z, y, o) => {
      const x = nez(d, z, y),
        h = 0.012,
        a = (nez(d, z, y + h) - nez(d, z, y - h)) / (2 * h),
        b = (nez(d, z + h, y) - nez(d, z - h, y)) / (2 * h),
        l = Math.hypot(1, a, b);
      return V(x + (d * o) / l, y - (d * a * o) / l, z - (d * b * o) / l);
    };
    const poly = (L) => (t) => {
      const n = L.length,
        u = ((t / (PI * 2)) * n + n) % n,
        i = Math.floor(u),
        f = u - i,
        a = L[i % n],
        b = L[(i + 1) % n];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    };
    const lame = (k, d, zc, yc, g, a, b, q, o = 0.02) => {
      const L = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        L.push(sur(d, zc + g * (a[0] + (b[0] - a[0]) * t), yc + a[1] + (b[1] - a[1]) * t, o));
      }
      pipe(U, k, L, q);
    };
    let BD = 1;
    const patch = (k, d, zc, yc, g, F, e, o, bo) => {
      const n = 42,
        m = 10,
        P = [],
        I = [],
        A0 = F(0.1),
        A1 = F(0.6),
        hor = A0[0] * A1[1] - A0[1] * A1[0] < 0 ? -1 : 1;
      for (let r = 0; r <= m; r++)
        for (let i = 0; i < n; i++) {
          const [a, b] = F((i / n) * PI * 2),
            u = (r / m) * e,
            z = CAL ? a * u : g * Math.min(Math.abs(zc + g * a * u), Math.max(BD, Math.abs(zc) + 0.1)),
            y = yc + b * u;
          const q9 = sur(d, z, y, o + bo * (1 - (r / m) ** 2));
          P.push(q9.x, q9.y, q9.z);
          if (r < m) {
            const A = r * n + i,
              B = r * n + ((i + 1) % n),
              D = A + n,
              E = B + n;
            g * d * hor < 0 ? I.push(A, D, B, B, D, E) : I.push(A, B, D, B, E, D);
          }
        }
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      G.setIndex(I);
      G.computeVertexNormals();
      put(U, k, G.toNonIndexed());
    };
    const trait = (d, zc, yc, g, F, e, a, b, q) => {
      const L = [];
      for (let i = 0; i <= 12; i++) {
        const [u, v] = F(a + ((b - a) * i) / 12),
          z = g * Math.min(Math.abs(zc + g * u * e), Math.max(BD, Math.abs(zc) + 0.1)),
          y = yc + v * e;
        L.push(sur(d, z, y, 0.022));
      }
      pipe(U, 'glass', L, q);
    };
    const NZ9 = !STY && s.nz > 0;
    if (CAL) {
      const { gy, gh, w } = CAL,
        se = (v, e) => Math.sign(v) * Math.abs(v) ** e,
        F = (t) => [w * se(Math.cos(t), 0.45), (gh / 2) * se(Math.sin(t), 0.5)],
        tr = (k, y, l, q, o) => {
          const L = [];
          for (let i = 0; i <= 16; i++) L.push(sur(CAL.d || 1, l * (i / 8 - 1), y, o));
          pipe(U, k, L, q);
        };
      if (CAL.T) {
        for (const [k, y, l, q, o] of CAL.T) tr(k, y, l, q, o);
        return;
      }
      patch('sombre', 1, 0, gy, 1, F, 1.04, 0.013, 0.006);
      for (let i = 0; i < 5; i++) {
        const h = gh * (0.36 - i * 0.18),
          l = w * (h > 0 ? 0.9 : 0.84),
          L = [];
        for (let k = 0; k <= 12; k++) L.push(sur(1, l * (k / 6 - 1), gy + h, 0.021));
        pipe(U, 'chrome', L, 0.0045);
      }
    }
    if (OE) {
      const y = Math.max(
          NZ9 ? 0.43 : 0.5,
          Math.min(
            p[6] - 0.035,
            0.74,
            NZ9
              ? haut(
                  sec.reduce((m, q) => (Math.abs(q.x - 1.56) < Math.abs(m.x - 1.56) ? q : m), sec[0]),
                  0.3,
                ) - 0.035
              : 9,
          ),
        ),
        e = bz(1.62, y - 0.02) - (STY == 3 ? 0 : 0.02);
      BD = e;
      if (OE == 4) {
        for (const [k, q, o, l] of [
          ['sombre', 0.024, 0.004, e - 0.03],
          ['glass', 0.0075, 0.027, e - 0.05],
        ]) {
          const L = [];
          for (let i = 0; i <= 18; i++) L.push(sur(1, l * (i / 9 - 1), y - 0.01, o));
          pipe(U, k, L, q);
        }
      }
      for (const g of [-1, 1]) {
        const z = g * (e - 0.125),
          w = g * -0.42;
        if (OE <= 3) {
          const zc = g * Math.max(e - [0, 0.13, 0.15, 0.115][OE], STY == 3 ? Wd * 0.5 : NZ9 ? 0.3 : 0),
            F =
              OE == 1
                ? (t) => [0.128 * Math.cos(t) + 0.012, (0.05 + 0.02 * Math.max(0, Math.cos(t))) * Math.sin(t) + 0.014 * Math.cos(t)]
                : OE == 2
                  ? (t) => [0.158 * Math.cos(t), 0.027 * Math.sin(t) * (1 - 0.3 * Math.cos(t)) + 0.026 * Math.cos(t)]
                  : (t) => [0.078 * Math.cos(t), 0.078 * Math.sin(t)],
            yc = y - [0, 0.018, 0.004, 0.03][OE];
          patch('sombre', 1, zc, yc, g, F, 1.1, 0.008, 0.004);
          patch(OE == 2 ? 'sombre' : 'chrome', 1, zc, yc, g, F, 0.99, 0.012, 0.01);
          const oeil = (d, h0, q) => {
            const q9 = sur(1, zc + g * d, yc + h0, 0.012 + q * 0.35),
              n = q9.x + 0.004,
              h = q9.y - yc;
            cyl(U, 'sombre', q + 0.01, 0.07, T(n - 0.02, yc + h, zc + g * d, 0, 0, H), q + 0.01, 26);
            tor(U, 'chrome', q + 0.006, 0.005, T(n + 0.016, yc + h, zc + g * d, 0, H));
            ov('glass', n + 0.012, yc + h, zc + g * d, 0.018, q, q);
          };
          if (OE == 1) {
            oeil(-0.052, 0, 0.04);
            oeil(0.055, 0.008, 0.03);
            trait(1, zc, yc, g, F, 0.84, -2.75, -0.35, 0.0055);
          }
          if (OE == 2) {
            for (const d of [-0.09, -0.035, 0.02, 0.075]) oeil(d, d * 0.16, 0.0165);
            trait(1, zc, yc, g, F, 0.8, 2.7, 0.5, 0.0045);
          }
          if (OE == 3) {
            oeil(0, 0, 0.046);
            trait(1, zc, yc, g, F, 0.86, 0, 6.28, 0.0065);
          }
          patch('verre', 1, zc, yc, g, F, 1.01, 0.015, OE == 2 ? 0.03 : 0.04);
        }
        if (OE == 6) {
          const zc = g * Math.max(e - 0.15, STY == 3 ? Wd * 0.5 : NZ9 ? 0.3 : 0),
            yc = y - 0.012,
            F = poly([
              [-0.135, 0.01],
              [0.04, 0.036],
              [0.145, 0.046],
              [0.15, 0],
              [0.075, -0.048],
              [-0.105, -0.036],
            ]);
          patch('sombre', 1, zc, yc, g, F, 1.08, 0.008, 0.003);
          patch('dark', 1, zc, yc, g, F, 0.98, 0.012, 0.004);
          lame('glass', 1, zc, yc, g, [-0.1, -0.029], [0.07, -0.04], 0.0055);
          lame('glass', 1, zc, yc, g, [0.07, -0.04], [0.136, 0.002], 0.0055);
          lame('glass', 1, zc, yc, g, [0.136, 0.002], [0.131, 0.036], 0.0055);
          for (let i = 0; i < 4; i++) {
            const u = -0.088 + i * 0.034;
            lame('chrome', 1, zc, yc, g, [u + 0.008, -0.024 - i * 0.002], [u + 0.014, 0.008 + i * 0.005], 0.0085, 0.013);
            lame('glass', 1, zc, yc, g, [u, -0.022 - i * 0.002], [u + 0.006, 0.007 + i * 0.005], 0.005, 0.022);
          }
          lame('glass', 1, zc, yc, g, [0.06, 0.004], [0.1, 0.012], 0.011, 0.018);
          patch('verre', 1, zc, yc, g, F, 1.0, 0.016, 0.024);
        }
        if (OE == 4)
          for (const d of [0, 0.1]) {
            const z9 = z + g * (0.02 - d),
              n9 = nez(1, z9, y - 0.066);
            ov('sombre', n9 - 0.012, y - 0.066, z9, 0.035, 0.034, 0.04);
            ov('glass', n9 + 0.003, y - 0.066, z9, 0.03, 0.025, 0.03);
          }
        if (OE == 5) {
          const x = 1.42,
            y1 = profile(p, x) - 0.01,
            zz = g * (Math.min(e, bz(x, y1 - 0.05)) - 0.15);
          box(U, C, 0.2, 0.13, 0.25, T(x, y1 + 0.055, zz, 0, 0, -0.06), 0.035);
          box(U, 'sombre', 0.02, 0.1, 0.215, T(x + 0.1, y1 + 0.052, zz, 0, 0, -0.06), 0.008);
          box(U, 'glass', 0.02, 0.074, 0.185, T(x + 0.108, y1 + 0.052, zz, 0, 0, -0.06), 0.008);
          box(U, 'dark', 0.235, 0.012, 0.275, T(x, y1 + 0.004, zz, 0, 0, -0.06), 0.004);
        }
      }
    }
    const NR9 = !STY && !s.ar && s.nr > 0 && ['auto', 'sup'].includes(TY9);
    if (NR9 && !OF && !(DZ('pq') && [1, 2, 3].includes(DZ('pq')))) {
      const h9 = haut(
          sec.reduce((m, q) => (Math.abs(q.x + 1.6) < Math.abs(m.x + 1.6) ? q : m), sec[0]),
          0.3,
        ),
        y = Math.max(0.44, Math.min(0.62, p[0] - 0.1, h9 - 0.06)),
        e = bz(-1.62, y);
      BD = e;
      const se = (v, k) => Math.sign(v) * Math.abs(v) ** k,
        F = (t) => [0.085 * se(Math.cos(t), 0.45), 0.045 * se(Math.sin(t), 0.5)];
      for (const g of [-1, 1]) {
        const zc = g * Math.max(0.22, e - 0.13);
        patch('sombre', -1, zc, y, g, F, 1.12, 0.008, 0.003);
        patch('lampr', -1, zc, y, g, F, 0.98, 0.013, 0.008);
        lame('feur', -1, zc, y, g, [-0.055, 0], [0.055, 0], 0.012, 0.02);
      }
    }
    if (OF) {
      const y = Math.max(
          0.44,
          Math.min(
            0.64,
            p[0] - 0.1,
            NR9
              ? haut(
                  sec.reduce((m, q) => (Math.abs(q.x + 1.6) < Math.abs(m.x + 1.6) ? q : m), sec[0]),
                  0.3,
                ) - 0.06
              : 9,
          ),
        ),
        e = bz(-1.64, y - 0.02),
        XZ = (z) => (NR9 ? nez(-1, z, y) - 0.006 : -1.735);
      if (OF == 3) {
        if (NR9)
          for (const [k, q, o, l] of [
            ['sombre', 0.034, 0.004, e - 0.04],
            ['feur', 0.012, 0.034, e - 0.07],
          ]) {
            const L = [];
            for (let i = 0; i <= 18; i++) L.push(sur(-1, l * (i / 9 - 1), y, o));
            pipe(U, k, L, q);
          }
        else {
          box(U, 'sombre', 0.04, 0.07, e * 2 - 0.02, T(-1.735, y, 0), 0.016);
          box(U, 'feur', 0.02, 0.026, e * 2 - 0.07, T(-1.753, y, 0), 0.008);
        }
      }
      for (const g of [-1, 1]) {
        const z = g * (e - 0.12),
          w = g * 0.42;
        if (OF == 1) {
          const F = (t) => [0.125 * Math.cos(t) + 0.012, (0.05 + 0.018 * Math.max(0, Math.cos(t))) * Math.sin(t) + 0.012 * Math.cos(t)],
            yc = y,
            zc = g * Math.max(e - 0.13, STY == 3 ? Wd * 0.4 : 0);
          BD = e;
          patch('sombre', -1, zc, yc, g, F, 1.1, 0.008, 0.004);
          patch('chrome', -1, zc, yc, g, F, 0.99, 0.012, 0.008);
          for (const [d, q] of [
            [-0.05, 0.04],
            [0.054, 0.031],
          ]) {
            const n = nez(-1, zc + g * d, yc) - 0.004;
            ov('feur', n - 0.014, yc, zc + g * d, 0.018, q, q);
            tor(U, 'chrome', q + 0.006, 0.005, T(n - 0.016, yc, zc + g * d, 0, H));
          }
          patch('verrer', -1, zc, yc, g, F, 1.01, 0.015, 0.035);
        }
        if (OF == 6) {
          const zc = g * Math.max(e - 0.15, STY == 3 ? Wd * 0.4 : 0),
            yc = y,
            F = poly([
              [-0.14, 0.012],
              [0.02, 0.04],
              [0.14, 0.042],
              [0.15, -0.006],
              [0.09, -0.044],
              [-0.11, -0.03],
            ]);
          BD = e;
          patch('sombre', -1, zc, yc, g, F, 1.08, 0.008, 0.003);
          patch('dark', -1, zc, yc, g, F, 0.98, 0.012, 0.004);
          lame('feur', -1, zc, yc, g, [-0.125, 0.008], [0.02, 0.032], 0.005);
          lame('feur', -1, zc, yc, g, [0.02, 0.032], [0.13, 0.034], 0.005);
          for (let i = 0; i < 5; i++) {
            const u = -0.082 + i * 0.042;
            lame('feur', -1, zc, yc, g, [u, -0.024 - Math.min(i, 3) * 0.003], [u + 0.012, 0.008 + Math.min(i, 3) * 0.006], 0.0085, 0.018);
          }
          patch('verrer', -1, zc, yc, g, F, 1.0, 0.016, 0.022);
        }
        if (OF == 2)
          for (const [d, q] of [
            [0.02, 0.06],
            [-0.125, 0.05],
          ]) {
            const X = XZ(z + g * d);
            ov('dark', X + 0.02, y, z + g * d, 0.045, q + 0.012, q + 0.012);
            ov('lampr', X, y, z + g * d, 0.045, q, q);
            ov('feur', X - 0.02, y, z + g * d, 0.035, q * 0.5, q * 0.5);
            tor(U, 'chrome', q + 0.004, 0.008, T(X - 0.008, y, z + g * d, 0, H));
          }
        if (OF == 4)
          for (let i = 0; i < 3; i++) {
            const X = XZ(z + g * (0.055 - i * 0.062));
            box(U, 'sombre', 0.03, 0.135, 0.034, T(X, y, z + g * (0.055 - i * 0.062), g * -0.42), 0.008);
            box(U, 'feur', 0.02, 0.112, 0.014, T(X - 0.016, y, z + g * (0.055 - i * 0.062), g * -0.42), 0.005);
          }
        if (OF == 5) {
          const X = XZ(z),
            ry9 = NR9 ? g * 0.5 : 0;
          box(U, 'sombre', 0.03, 0.16, 0.2, T(X, y, z, 0, ry9), 0.025);
          for (const [k, h, l, dy, dz] of [
            ['feur', 0.02, 0.165, 0.052, 0],
            ['feur', 0.12, 0.02, 0, 0.074],
            ['feur', 0.02, 0.1, -0.052, 0.034],
          ])
            box(U, k, 0.02, h, l, T(X, y, z, 0, ry9).multiply(T(-0.016, dy, g * dz)), 0.007);
          box(U, 'lampr', 0.02, 0.04, 0.07, T(X, y, z, 0, ry9).multiply(T(-0.014, 0, -g * 0.02)), 0.008);
        }
      }
    }
  }
  /* joints des vitres, essuie-glaces et rétroviseur intérieur. Les points viennent de la caisse, ils la suivent donc partout */
  function joints9(U, s, o, sec, VI) {
    if (o.lo) return;
    const e = 0.005,
      P = (i, j, g = 1) => V(sec[i][j][0], sec[i][j][1] + (j > 8 ? e : 0), g * (sec[i][j][2] + (j < 9 ? e : 0))),
      boucle = (L, k, q) => put(U, k, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true, 'catmullrom', 0.06), L.length * 3, q, 6, true));
    const suite = (a, b, n) => {
      const L = [],
        m = Math.max(1, Math.min(n, Math.abs(b - a)));
      for (let k = 0; k <= m; k++) L.push(Math.round(a + ((b - a) * k) / m));
      return L;
    };
    for (const k of ['fr', 're']) {
      const Q = VI[k];
      if (Q.length < 2 || (k == 're' && s.cb)) continue;
      const a = Q[0],
        b = Q[Q.length - 1] + 1,
        m = suite(a, b, 5),
        L = [
          ...m.map((i) => P(i, 9)),
          P(b, 10),
          P(b, 11),
          P(b, 10, -1),
          ...[...m].reverse().map((i) => P(i, 9, -1)),
          P(a, 10, -1),
          P(a, 11),
          P(a, 10),
        ];
      boucle(L, s.cb ? 'chrome' : 'dark', s.cb ? 0.015 : 0.0085);
      if (k == 're') continue;
      /* un point du pare-brise : u monte de la base au toit, z de gauche à droite */
      const G = (u, z) => {
          const f = b + (a - b) * u,
            i = Math.min(b - 1, Math.floor(f)),
            t = f - i,
            on = (i, z) => {
              const q = sec[i],
                A = Math.abs(z),
                j = A > q[10][2] ? 9 : 10,
                k = (A - q[j + 1][2]) / Math.max(1e-4, q[j][2] - q[j + 1][2]);
              return V(q[j + 1][0] + (q[j][0] - q[j + 1][0]) * k, q[j + 1][1] + (q[j][1] - q[j + 1][1]) * k, z);
            };
          return on(i, z)
            .lerp(on(i + 1, z), t)
            .add(V(0.008, 0.012, 0));
        },
        w = sec[b][9][2];
      for (const z of [-w * 0.72, w * 0.06]) {
        const A = G(0, z),
          B9 = G(0.34, z + w * 0.2),
          c0 = G(0.1, z + w * 0.06),
          c1 = G(0.6, z + w * 0.4);
        ball(U, 'dark', A.x + 0.012, A.y, z, 0.016, 0.012, 0.016);
        bar(U, 'dark', A, B9, 0.005);
        bar(U, 'dark', c0, c1, 0.0055);
      }
      if (!s.cb) {
        const q = P(a, 11);
        box(U, 'dark', 0.02, 0.045, 0.17, T(q.x + 0.01, q.y - 0.075, 0, 0, 0, -0.2), 0.012);
        bar(U, 'dark', V(q.x + 0.01, q.y - 0.02, 0), V(q.x + 0.01, q.y - 0.06, 0), 0.006);
      }
    }
    if (!s.cb)
      for (const k of ['s0', 's1']) {
        const Q = VI[k];
        if (Q.length < 2) continue;
        const a = Q[0],
          b = Q[Q.length - 1] + 1,
          m = suite(a, b, 6);
        for (const g of [1, -1])
          boucle([...m.map((i) => P(i, 6, g)), P(b, 7, g), ...[...m].reverse().map((i) => P(i, 8, g)), P(a, 7, g)], 'dark', 0.007);
      }
  }
  /* diffuseur : le fond plat se relève derrière les roues, des dérives verticales guident l'air. c : début, fin, hauteurs, demi-largeurs, vide central, nombre de dérives par côté */
  function diffuseur(U, C, c) {
    const { x0, x1, y0, y1, w0, w1, vide = 0, n = 3, bas = 0.02 } = c,
      X = (t) => x0 + (x1 - x0) * t,
      Y = (t) => y0 + (y1 - y0) * t ** 1.7,
      Z = (t) => w0 + (w1 - w0) * Math.min(1, t * 1.6);
    for (const g of vide ? [-1, 1] : [0]) {
      const G = new THREE.PlaneGeometry(1, 1, 14, 1).rotateX(-H),
        P = G.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const t = P.getX(i) + 0.5,
          e = P.getZ(i) * 2,
          w = Z(t);
        P.setXYZ(i, X(t), Y(t), g ? g * (vide + ((w - vide) * (e + 1)) / 2) : e * w);
      }
      G.computeVertexNormals();
      put(U, 'carb2', G);
    }
    /* une dérive : le haut suit la rampe, le bas reste près du sol, l'arrière est coupé en biais */
    const der = (z, t0, h, ep, role, m = 0) => {
      const L = [];
      for (let i = 0; i <= 10; i++) {
        const t = t0 + ((1 - t0) * i) / 10;
        L.push([X(t), Y(t) + m]);
      }
      L.push([X(1) - 0.045, Y(1) + m - 0.03], [X(1) - 0.03, y0 - bas + h + 0.03], [X(0.9), y0 - bas + h * 0.4], [X(t0 + 0.12), y0 - bas]);
      pan(U, role, L, ep, T(0, 0, z));
    };
    for (const g of [-1, 1]) {
      der(g * (w1 - 0.004), 0.02, 0.02, 0.014, 'carb', 0.014);
      for (let i = 0; i < n; i++) {
        const f = (i + (vide ? 0 : 0.5)) / n;
        der(g * (vide + (w1 - vide) * f), 0.2 + 0.14 * (1 - f), 0.03 + 0.03 * (1 - f), 0.009, 'carb');
      }
      const a = vide,
        l = w1 - a;
      if (vide) box(U, C, 0.02, 0.024, l + 0.01, T(X(1) - 0.004, Y(1) + 0.006, g * (a + l / 2)), 0.006);
    }
    if (!vide) {
      box(U, C, 0.022, 0.026, w1 * 2 + 0.012, T(X(1) - 0.004, Y(1) + 0.006, 0), 0.006);
      const zz = 0.075;
      for (const g of [-1, 1]) der(g * zz, 0.1, 0.01, 0.012, 'carb');
      box(U, 'dark', 0.05, 0.085, 0.12, T(X(1) + 0.015, Y(1) - 0.06, 0), 0.012);
      box(U, 'lampr', 0.02, 0.055, 0.085, T(X(1) - 0.014, Y(1) - 0.06, 0), 0.006);
    }
  }
  /* une plaque de fond découpée : contour en x et z, vue de dessus */
  const planche9 = (U, role, L, y, ep) =>
    pan(
      U,
      role,
      [
        ...L.map(([x, z]) => [x, z]),
        ...[...L]
          .reverse()
          .filter((q) => q[1] > 0.001)
          .map(([x, z]) => [x, -z]),
      ],
      ep,
      T(0, y, 0, H),
      0.003,
    );
  /* une aile qui sort de la caisse sans arête : elle part de la tôle, monte en douceur et se referme sur le passage de roue.
   S(x, y) : la tôle à cet endroit ; YM(x) : le haut du flanc ; F : [saillie, étalement, allongement, creux, aplatissement] */
  const WA9 = [
    [1, 0.62, 0.35, 0, 1],
    null,
    [1, 0.62, 0.35, 0, 1],
    [1.75, 0.8, 1.15, 0, 1],
    [1.35, 0.78, 0.3, 1, 1],
    [1.05, 0.6, 0.7, 0, 0.9],
    [1.7, 0.72, 0.55, 2, 0.8],
  ];
  function fondu9(U, C, x, z, S, YM, v, h, hr, k = 1, yc = 0.3, X0 = -99, X1 = 99, YB = () => -9, HY = null) {
    const [kh, sp, al, cr, ap] = v.length ? v : WA9[v] || WA9[0],
      rx = 0.362 * k * (ap < 1 ? 1.08 : 1),
      ry = 0.362 * k * hr * (ap < 1 ? 0.985 : 1),
      nA = 34,
      nR = 9,
      a0 = -0.13,
      a1 = PI + 0.13,
      sg = z;
    h *= kh;
    const se = (c, p) => Math.sign(c) * Math.abs(c) ** p,
      pt = (a, q) => {
        const e = ap < 1 ? 0.86 : 1,
          c = se(Math.cos(a), e),
          n = se(Math.sin(a), e),
          X = Math.max(X0, Math.min(X1, x + c * rx * (1 + (q - 1) * (1 + al * c * c)))),
          Y = Math.max(YB(X), yc + n * ry * q);
        return [X, Y, YM(X) - 0.012];
      };
    /* z de la tôle ; si l'arche dépasse le flanc, elle s'enroule sur le capot au lieu de s'écraser */
    const pos = (a, j, bas) => {
        const t = Math.max(0, j) / nR,
          [X, Y, M] = pt(a, j == -2 ? 0.965 : j == -1 ? 0.99 : 1 + sp * t),
          dz = j == -2 ? 0.014 : j == -1 ? h * f(0) * bas - 0.004 : h * f(t) * bas + 0.0035 * (1 - t) + 0.0008,
          y1 = Math.min(Y, M),
          A = [X, y1, S(X, y1) + dz];
        if (!HY) return A;
        const L = pt(a, 1)[1],
          w0 = Math.max(0, Math.min(1, (L - M + 0.075) / 0.075)),
          w = w0 * w0 * (3 - 2 * w0);
        if (!w) return A;
        const zf = S(X, M),
          zo = zf - 0.27,
          yo = HY(X, zo) + 0.001,
          u = t,
          e = u * u * (3 - 2 * u),
          Lp = Y9(a, j),
          C9 = [X, Lp + (yo - Lp) * e + 0.02 * Math.sin(u * PI) * (1 - u), zf + (j < 0 ? dz : h * bas + 0.0035) * (1 - e) + (zo - zf) * u ** 1.5];
        return A.map((q, i) => q + (C9[i] - q) * w);
      },
      Y9 = (a, j) => pt(a, j == -2 ? 0.965 : j == -1 ? 0.99 : 1)[1];
    const KA = 3 / nR,
      grille = (role, rows) => {
        const P = [],
          I = [],
          w = rows[0].length;
        for (const L of rows) for (const q of L) P.push(q[0], q[1], q[2] * sg);
        for (let i = 0; i + 1 < rows.length; i++)
          for (let j = 0; j + 1 < w; j++) {
            const a = i * w + j,
              b = a + 1,
              c = a + w,
              d = c + 1;
            sg > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c);
          }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setIndex(I);
        g.computeVertexNormals();
        put(U, role, g.toNonIndexed());
      };
    const f = (t) => {
      const d = (1 - t) * (1 - t) * (1 + 2 * t);
      if (!cr) return d;
      if (cr == 2) return t < KA ? 0.5 + (0.5 * t) / KA : (1 - (t - KA) / (1 - KA)) ** 1.25;
      const k = 0.34;
      return t < k ? 0.42 + 0.58 * Math.sin((t / k) * H) ** 2 : ((u) => (1 - u) * (1 - u) * (1 + 2 * u))((t - k) / (1 - k));
    };
    const noir = [],
      aile = [];
    for (let j = 0; j <= 5; j++) {
      const q = j / 5,
        L = [];
      for (let i = 0; i <= nA; i++) {
        const a = a0 + ((a1 - a0) * i) / nA,
          [X, Y, M] = pt(a, q);
        L.push([X, HY ? Y : Math.min(Y, M), S(X, Math.min(Y, M)) + 0.017]);
      }
      noir.push(L);
    }
    for (let j = -2; j <= nR; j++) {
      const L = [];
      for (let i = 0; i <= nA; i++) {
        const a = a0 + ((a1 - a0) * i) / nA,
          bas = Math.min(1, Math.min(i, nA - i) / 4 + 0.35);
        L.push(pos(a, j, bas));
      }
      aile.push(L);
    }
    grille('dark', noir);
    if (cr == 2) {
      grille(C, aile.slice(0, 6));
      grille(C, aile.slice(5));
    } else grille(C, aile);
  }
  /* garde-boue enveloppant pour les engins : il suit la roue, son dessus est bombé, et il remonte sur la caisse. R : roue, w : demi-largeur, zi : la caisse */
  function gboue9(U, C, x, y, R, zc, w, zi, a0, a1, v) {
    const [kh, , al, cr] = WA9[v] || WA9[2],
      sg = Math.sign(zc),
      nA = 26,
      r0 = R * (1.13 + 0.03 * kh),
      e = (0.035 * kh * R) / 0.36,
      ze = Math.abs(zc) + w * (1 + 0.1 * kh),
      S =
        cr == 2
          ? [
              [zi, r0 + e * 2.6],
              [zi + (ze - zi) * 0.3, r0 + e * 1.7],
              [zi + (ze - zi) * 0.62, r0 + e * 1.9],
              [zi + (ze - zi) * 0.64, r0 + e * 1.88],
              [ze, r0 - e * 0.5],
              [ze + 0.012, r0 - e * 1.6],
              [ze - 0.01, r0 - e * 1.2],
              [zi + (ze - zi) * 0.62, r0 + e * 1.1],
              [zi, r0 + e * 1.6],
            ]
          : [
              [zi, r0 + e * 2.4],
              [zi + (ze - zi) * 0.16, r0 + e * 1.15],
              [zi + (ze - zi) * 0.38, r0 + e * (cr ? 0.35 : 0.85)],
              [zi + (ze - zi) * 0.62, r0 + e * (cr ? 0.55 : 0.9)],
              [zi + (ze - zi) * 0.82, r0 + e * (cr ? 1 : 0.62)],
              [zi + (ze - zi) * 0.95, r0 + e * 0.1],
              [ze, r0 - e * 0.7],
              [ze - 0.008, r0 - e * 1.5],
              [ze - 0.02, r0 - e * 0.9],
              [zi + (ze - zi) * 0.5, r0 + e * 0.3],
              [zi, r0 + e * 1.4],
            ];
    const P = [],
      I = [],
      m = S.length;
    for (let i = 0; i <= nA; i++) {
      const u = i / nA,
        a = a0 + (a1 - a0) * u,
        b = Math.min(u, 1 - u) * 2,
        t = Math.min(1, b * 3.2),
        tl = 1 + al * 0.12 * (1 - t) ** 2 + 0.05 * (1 - t) ** 2;
      for (const [z, rr] of S) {
        const q = (r0 + (rr - r0) * (0.45 + 0.55 * t)) * tl,
          zz = zi + (z - zi) * (0.82 + 0.18 * Math.sin(t * H));
        P.push(x + Math.cos(a) * q, y + Math.sin(a) * q, zz * sg);
      }
    }
    for (let i = 0; i < nA; i++)
      for (let j = 0; j < m; j++) {
        const a = i * m + j,
          b = i * m + ((j + 1) % m),
          c = a + m,
          d = b + m;
        sg > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c);
      }
    for (const [k, f] of [
      [0, 1],
      [nA, -1],
    ])
      for (let j = 1; j + 1 < m; j++) f * sg > 0 ? I.push(k * m, k * m + j, k * m + j + 1) : I.push(k * m, k * m + j + 1, k * m + j);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    if (cr == 2) {
      const q = g.toNonIndexed();
      smooth(q);
      put(U, C, q);
    } else {
      g.computeVertexNormals();
      put(U, C, g.toNonIndexed());
    }
  }
  function car(B, s, C, o) {
    const hc9 = (s.hc ?? 5) - 5,
      rh = (s.tw ? (o.mid ? 0.02 : 0.11) : 0) + (4 - s.sp) * 0.006 + hc9 * (hc9 < 0 ? 0.0125 : 0.024),
      U = (B.shell = grp(B, T(0, rh, 0))),
      F = (B.frame = grp(B, T(0, rh * 0.6, 0))),
      PX = s.ar ? PXB : PXA;
    const dx1 = s.ar ? -0.36 : (s.po > 2 ? -0.2 : -0.3) - ((s.dl ?? 5) - 5) * (s.po > 2 ? 0.03 : 0.052),
      df = s.df | 0,
      p = s.ar ? s.p.map((y, i) => (i < 2 ? 0.86 : y)) : s.p,
      N = s.mt === 0 ? 20 : 84,
      Wd = s.lg / 2,
      bu = (x) => (s.wf - 3) * 0.015 * Math.exp(-(((x - 1.12) / 0.38) ** 2)) + (s.wr - 3) * 0.015 * Math.exp(-(((x + 1.08) / 0.42) ** 2)),
      geo = { body: [], glass: [] },
      sec = [];
    const DOS9 = o.mid ? -0.4 : s.po > 2 && !o.van ? -0.8 : -0.46;
    const belt = (x) => {
      const k = Sim.clamp((x - PX[1]) / (PX[4] - PX[1]), 0, 1);
      return Math.min(p[1] + (p[4] - p[1]) * k, 0.98);
    };
    /* la coupe de la caisse, selon la carrosserie : des pans, une ogive étroite, une goutte ou une boîte */
    const nez9 = (x) =>
      Math.min(1, x > 1.34 ? (x - 1.34) / 0.38 : x < -1.3 && !o.van && !s.ar ? (-1.3 - x) / 0.44 : x < -1.5 && !s.ar ? (-1.5 - x) / 0.26 : 0);
    const coupe =
        STY &&
        ((x, w, wb, y0, b, hh, top, cab) => {
          const L = [],
            a = (z, y) => L.push([x, y, z]),
            q = (f) => b + hh * f,
            ti = Math.min(1, hh / 0.4);
          if (STY == 1) {
            a(0, y0);
            a(w * 0.86, y0);
            a(w * 0.95, y0 + 0.06);
            a(wb * 1.02, y0 + (b - y0) * 0.6);
            a(w * 0.97, b - 0.02);
            a(w * 0.955, b - 0.01);
            if (cab) {
              a(w * 0.93, b + 0.004);
              a(w * (0.93 - 0.1 * ti), q(0.5));
              a(w * (0.93 - 0.19 * ti), q(0.92));
              a(w * (0.89 - 0.19 * ti), q(0.99));
              a(w * 0.42, top);
              a(0, top);
            } else {
              a(w * 0.945, b);
              a(w * 0.925, q(0.4));
              a(w * 0.9, q(0.9));
              a(w * 0.87, top);
              a(w * 0.4, top);
              a(0, top);
            }
          }
          if (STY == 2) {
            a(0, y0);
            a(w * 0.7, y0);
            a(w * 0.92, y0 + 0.07);
            a(w, (y0 + b) / 2);
            a(w * 0.975, b - 0.05);
            a(w * 0.94, b);
            if (cab) {
              a(w * 0.915, b + 0.012);
              a(w * (0.915 - 0.08 * ti), q(0.46));
              a(w * (0.915 - 0.17 * ti), q(0.82));
              a(w * 0.6, q(0.965));
              a(w * 0.33, top + 0.016);
              a(0, top + 0.024);
            } else {
              a(w * 0.9, q(0.24));
              a(w * 0.79, q(0.55));
              a(w * 0.63, q(0.8));
              a(w * 0.45, q(0.95));
              a(w * 0.23, top + 0.012);
              a(0, top + 0.02);
            }
          }
          if (STY == 3) {
            a(0, y0 - 0.02);
            a(w * 0.62, y0 - 0.012);
            a(w * 0.9, y0 + 0.07);
            a(wb, (y0 + b) / 2 - 0.03);
            a(w * 0.985, b - 0.07);
            a(w * 0.955, b - 0.012);
            if (cab) {
              a(w * 0.925, b + 0.012);
              a(w * (0.925 - 0.11 * ti), q(0.5));
              a(w * (0.925 - 0.25 * ti), q(0.85));
              a(w * 0.52, q(0.97));
              a(w * 0.28, top + 0.014);
              a(0, top + 0.02);
            } else {
              a(w * 0.915, q(0.25));
              a(w * 0.84, q(0.55));
              a(w * 0.72, q(0.8));
              a(w * 0.54, q(0.95));
              a(w * 0.28, top + 0.012);
              a(0, top + 0.02);
            }
          }
          if (STY == 4) {
            a(0, y0);
            a(w * 0.97, y0);
            a(w, y0 + 0.02);
            a(w, (y0 + b) / 2);
            a(w, b - 0.03);
            a(w, b - 0.005);
            if (cab) {
              a(w * 0.985, b);
              a(w * 0.972, q(0.5));
              a(w * 0.955, q(0.93));
              a(w * 0.93, top);
              a(w * 0.42, top);
              a(0, top);
            } else {
              a(w * 0.995, b);
              a(w * 0.99, q(0.4));
              a(w * 0.985, q(0.9));
              a(w * 0.97, top);
              a(w * 0.42, top);
              a(0, top);
            }
          }
          return L;
        }),
      gab9 = (x) => {
        const u = Math.abs(x) / 1.74;
        return (
          Wd *
          (STY == 2 ? 0.8 : 1) *
          (STY == 4
            ? 1 - 0.04 * u ** 9
            : STY == 1
              ? 1 - (0.1 * Math.max(0, u - 0.72)) / 0.28
              : (1 - 0.2 * u ** 7 - 0.05 * u * u) *
                (STY == 3 ? (x < -0.55 ? 1 - 0.2 * ((-0.55 - x) / 1.19) ** 1.7 : x > 1 ? 1 - 0.1 * ((x - 1) / 0.72) ** 2 : 1) : 1))
        );
      },
      /* où passe la tôle, à cette abscisse et à cette hauteur */
      zAt = (x, y) => {
        if (!STY) return Wd;
        let k = Math.round(((x - PX[0]) / (PX[6] - PX[0])) * N),
          L = sec[Math.max(0, Math.min(N, k))];
        for (let i = 1; i + 1 < L.length; i++) {
          const a = L[i],
            b = L[i + 1];
          if (y >= a[1] && y <= b[1]) return a[2] + ((b[2] - a[2]) * (y - a[1])) / Math.max(1e-6, b[1] - a[1]);
        }
        return y < 0.4 ? L[2][2] : L[5][2];
      };
    const NZ = !STY && !s.ar ? (s.nz | 0) / 10 : 0,
      NR = !STY && !o.van && !s.ar ? (s.nr | 0) / 10 : 0,
      NZX = 0.02 + NZ * 0.15;
    const mele9 = (hh, f) => {
      let t = Sim.clamp((hh - 0.015) / 0.17, 0, 1);
      t = t * t * (3 - 2 * t);
      if (t <= 0) return f(false);
      const A = f(true);
      if (t >= 1) return A;
      const B9 = f(false);
      return A.map((q, j) => q.map((v, k) => B9[j][k] + (v - B9[j][k]) * t));
    };
    /* la largeur du toit, à part de celle de la caisse : seules les vitres et le pavillon s'écartent */
    const LT9 = ((s.lt ?? 5) - 5) * 0.042,
      toit9 = (L, hh, w) => {
        if (!LT9) return;
        const g = Math.min(1, Math.max(0, hh - 0.05) / 0.22);
        if (g > 0) for (let j = 7; j < L.length; j++) L[j][2] = Math.min(w * 1.0, L[j][2] * (1 + LT9 * g * (j == 7 ? 0.55 : 1)));
      };
    for (let i = 0; i <= N; i++) {
      const x = PX[0] + ((PX[6] - PX[0]) * i) / N,
        PT9 = profile(p, x, PX),
        top = s.cb && !s.ar && x < DOS9 ? Math.min(PT9, belt(x) + 0.045) : PT9,
        b = Math.min(belt(x), top - 0.012),
        u = Math.abs(x) / 1.74,
        w = Wd * (1 - 0.2 * u ** 7 - 0.05 * u * u),
        wb = w + bu(x),
        hh = top - b,
        cab = hh > 0.1,
        y0 = 0.2 + 0.07 * u ** 6;
      if (coupe) {
        const w9 = gab9(x),
          wb9 = w9 + (STY == 2 ? 0 : bu(x)),
          r9 = mele9(hh, (c) => coupe(x, w9, wb9, y0, b, hh, top, c));
        toit9(r9, hh, w9);
        if (STY == 3) {
          const u9 = nez9(x),
            f9 = Math.sqrt(1 - 0.9 * u9 * u9);
          for (const q of r9) {
            q[0] += Math.sign(x) * 0.07 * u9 * u9;
            q[1] = 0.45 + (q[1] - 0.45) * f9;
            q[2] *= f9 ** 0.9;
          }
        }
        r9.x = x;
        r9.top = top;
        r9.cab = cab;
        sec.push(r9);
        continue;
      }
      const r = [];
      r.push(
        ...mele9(hh, (cab) => {
          const r = [],
            add = (z, y) => r.push([x, y, z]);
          add(0, y0);
          add(w * 0.9, y0);
          add(wb * 0.985, y0 + 0.07);
          add(wb, (y0 + b) / 2 - 0.02);
          add(w * 0.992 + bu(x) * 0.45, b - 0.06);
          add(w * 0.965, b - 0.012);
          if (cab) {
            const ti = 0.15 * Math.min(1, hh / 0.4);
            add(w * 0.93, b + 0.012);
            add(w * (0.93 - ti * 0.5), b + hh * 0.5);
            add(w * (0.93 - ti), b + hh * 0.86);
            add(w * (0.84 - ti), b + hh * 0.965);
            add(w * 0.42, top + 0.008);
            add(0, top + 0.014);
          } else {
            const q = (f) => b + hh * f;
            add(w * 0.93, q(0.3));
            add(w * 0.88, q(0.6));
            add(w * 0.8, q(0.85));
            add(w * 0.66, q(1));
            add(w * 0.35, top + 0.01);
            add(0, top + 0.014);
          }
          return r;
        }),
      );
      toit9(r, hh, w);
      r.x = x;
      r.top = top;
      r.cab = cab;
      sec.push(r);
    }
    if (NZ) {
      const e = sec[N],
        x0 = 1.18,
        xe = PX[6] + NZX,
        P9 = 2.1 + (1 - NZ) * 4.2,
        yc = (e[0][1] + e[e.length - 1][1]) / 2 + 0.01,
        m9 = (t) => (t <= 0 ? 1 : t >= 1 ? 0 : (1 - t ** P9) ** (1 / P9)),
        t0 = (e.x - x0) / (xe - x0),
        e0 = e.map((v) => [...v]),
        K9 = 9;
      for (const q of sec) {
        const m = m9((q.x - x0) / (xe - x0));
        if (m == 1) continue;
        for (const v of q) {
          v[2] *= m;
          v[1] = yc + (v[1] - yc) * (0.12 + 0.88 * m);
        }
        q.top = q[q.length - 1][1];
      }
      for (let k = 1; k <= K9; k++) {
        const t = 1 - (1 - t0) * (1 - k / K9) ** 2,
          m = k == K9 ? 0.02 : m9(t),
          h = 0.12 + 0.88 * m,
          x = x0 + (xe - x0) * t,
          q = e0.map((v) => [x, yc + (v[1] - yc) * (k == K9 ? 0.02 : h * Math.min(1, m * 1.6)), v[2] * m]);
        q.x = x;
        q.top = q[q.length - 1][1];
        q.cab = false;
        sec.push(q);
      }
    }
    const FN = sec[N],
      F0 = sec[0];
    if (NR) {
      const e = F0,
        x0 = -1.16,
        xe = PX[0] - 0.02 - NR * 0.13,
        P9 = 2.1 + (1 - NR) * 4.2,
        yc = (e[0][1] + e[e.length - 1][1]) / 2 + 0.03,
        m9 = (t) => (t <= 0 ? 1 : t >= 1 ? 0 : (1 - t ** P9) ** (1 / P9)),
        t0 = (e.x - x0) / (xe - x0),
        e0 = e.map((v) => [...v]),
        K9 = 9,
        D9 = [];
      for (const q of sec) {
        const m = m9((q.x - x0) / (xe - x0));
        if (m == 1 || q.x > 0) continue;
        for (const v of q) {
          v[2] *= m;
          v[1] = yc + (v[1] - yc) * (0.2 + 0.8 * m);
        }
        q.top = q[q.length - 1][1];
      }
      for (let k = 1; k <= K9; k++) {
        const t = 1 - (1 - t0) * (1 - k / K9) ** 2,
          m = k == K9 ? 0.02 : m9(t),
          h = 0.2 + 0.8 * m,
          x = x0 + (xe - x0) * t,
          q = e0.map((v) => [x, yc + (v[1] - yc) * (k == K9 ? 0.02 : h * Math.min(1, m * 1.6)), v[2] * m]);
        q.x = x;
        q.top = q[q.length - 1][1];
        q.cab = false;
        D9.unshift(q);
      }
      sec.unshift(...D9);
    }
    const NF = sec.length - 1;
    if (NZ) B.nzy = (FN[0][1] + FN.top) / 2 + 0.03;
    /* hauteur de la tôle au milieu, à cette abscisse */
    const toitY = (x) => {
      let b = sec[0];
      for (const q of sec) if (Math.abs(q.x - x) < Math.abs(b.x - x)) b = q;
      return b.top;
    };
    /* le pare-brise et la lunette sont bombés, au lieu d'être coupés droit */
    {
      const S3 = (a, b, x) => {
        const t = Sim.clamp((x - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
      };
      for (const q of sec) {
        const x = q.x,
          zr = Math.max(0.1, q[8][2]),
          f = 0.1 * S3(PX[3] - 0.3, PX[4] - 0.1, x) * (1 - S3(PX[4] + 0.02, PX[4] + 0.52, x)),
          a = o.van || s.ar ? 0 : 0.07 * (1 - S3(PX[1] + 0.08, PX[2] + 0.25, x)) * S3(PX[1] - 0.45, PX[1], x);
        if (f || a) for (let j = 9; j < q.length; j++) q[j][0] += (f - a) * (1 - Math.min(1, q[j][2] / zr) ** 2);
      }
    }
    const PLN = s.cb || !o.lo;
    if (!s.cb && PLN) geo.ciel = [];
    const VI = { fr: [], re: [], s0: [], s1: [] };
    const M = 12,
      tri = (k, a, b, c) => geo[k].push(...a, ...b, ...c),
      slope = (i) => (sec[Math.min(NF, i + 1)].top - sec[Math.max(0, i - 1)].top) / ((2 * 3.46) / N);
    for (let i = 0; i < NF; i++)
      for (let j = 0; j < M - 1; j++)
        for (const sg of [1, -1]) {
          const g = (q) => [q[0], q[1], q[2] * sg],
            a = g(sec[i][j]),
            b = g(sec[i + 1][j]),
            c = g(sec[i][j + 1]),
            d = g(sec[i + 1][j + 1]),
            x = (sec[i].x + sec[i + 1].x) / 2,
            cab = sec[i].cab && sec[i + 1].cab;
          let k = 'body';
          const side =
              cab &&
              j >= 6 &&
              j <= 7 &&
              x > (s.ar ? PX[2] + 0.03 : PX[1] + 0.22) &&
              x < PX[4] - 0.1 &&
              (s.ar || Math.abs(x - dx1 - 0.01) > 0.035) &&
              !(o.van && !s.ar && x < dx1 + 0.06),
            fr = cab && j >= 9 && x > PX[3] + 0.1 && x < PX[4] - 0.02,
            re = cab && j >= 9 && !s.ar && x > PX[1] + 0.06 && x < PX[2] - 0.08 && slope(i) > 0.25;
          if (side || fr || (re && !o.van)) k = 'glass';
          if (sg > 0 && k == 'glass') {
            const l9 = fr ? VI.fr : re ? VI.re : x > dx1 + 0.01 || s.ar ? VI.s0 : VI.s1;
            if (l9[l9.length - 1] != i) l9.push(i);
          }
          if (EN9 == 1 && !o.van && cab && j >= 9 && x > PX[2] + (s.ar ? 0.1 : 0.06) && x < PX[3] - 0.05) k = 'glass';
          if (s.cb && !s.ar && j >= 6 && x < PX[3] && sec[i].cab != sec[i + 1].cab) continue;
          if (s.cb && cab && j >= 6 && !(x > PX[3] + 0.06 && fr)) continue;
          if (s.cb && k == 'body' && j >= 5 && x > PX[4] - 0.16 && x < PX[4] + 0.42) {
            geo.moq ??= [];
            if (sg > 0) {
              const [a1, b1, c1, d1] = [a, b, c, d].map((v) => [v[0], v[1] - 0.016, v[2] * 0.975]);
              tri('moq', a1, c1, b1);
              tri('moq', b1, c1, d1);
            } else {
              const [a1, b1, c1, d1] = [a, b, c, d].map((v) => [v[0], v[1] - 0.016, v[2] * 0.975]);
              tri('moq', a1, b1, c1);
              tri('moq', b1, d1, c1);
            }
          }
          if (sg > 0) {
            tri(k, a, b, c);
            tri(k, b, d, c);
          } else {
            tri(k, a, c, b);
            tri(k, b, c, d);
          }
          if (s.cb && cab && j >= 6 && k == 'body') {
            if (sg > 0) {
              tri(k, a, c, b);
              tri(k, b, c, d);
            } else {
              tri(k, a, b, c);
              tri(k, b, d, c);
            }
          }
          if (geo.ciel && cab && j >= 6 && k == 'body') {
            if (sg > 0) {
              tri('ciel', a, c, b);
              tri('ciel', b, c, d);
            } else {
              tri('ciel', a, b, c);
              tri('ciel', b, d, c);
            }
          }
        }
    for (const e of [0, NF])
      for (let j = 0; j < M - 1; j++)
        for (const sg of [1, -1]) {
          const g = (q) => [q[0], q[1], q[2] * sg],
            a = g(sec[e][j]),
            b = g(sec[e][j + 1]),
            c = [sec[e].x, (e ? NZ : NR) ? (sec[e][0][1] + sec[e].top) / 2 : 0.45, 0];
          (e == 0) == sg > 0 ? tri('body', a, b, c) : tri('body', b, a, c);
        }
    for (const k in geo) {
      let g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(geo[k], 3));
      s.mt === 0 || STY == 1 || STY == 4 ? g.computeVertexNormals() : smooth(g);
      put(U, k == 'body' ? C : k == 'ciel' || k == 'moq' ? k : VT9 && (s.cb || PLN) ? 'vt' + VT9 : s.cb ? 'pbris' : PLN ? 'vitre' : 'glassd', g);
    }
    joints9(U, s, o, sec, VI);
    B.toitY = toitY;
    if (PLN) decouverte(U, C, s, o, PX, sec, N, belt, zAt, Wd);
    const wz = Wd - 0.07,
      tw = 0.09 + s.lw * 0.011,
      RK9 = Sim.roueK(s),
      wk = (s.tw ? 1.13 : 1) * RK9,
      LG9 = Sim.haLong(s);
    B.front = [];
    const SF9 = (x, y) => {
        let i = 0;
        while (i < NF - 1 && sec[i + 1].x < x) i++;
        const at = (q) => {
            let z = q[4][2];
            if (y <= q[2][1]) {
              const t = Math.max(0, (y - q[1][1]) / Math.max(1e-5, q[2][1] - q[1][1]));
              return q[1][2] + (q[2][2] - q[1][2]) * Math.max(0.7, t);
            }
            for (let k = 2; k + 1 < q.length; k++)
              if (y >= q[k][1] && y <= q[k + 1][1]) {
                z = q[k][2] + ((q[k + 1][2] - q[k][2]) * (y - q[k][1])) / Math.max(1e-5, q[k + 1][1] - q[k][1]);
                break;
              }
            return z;
          },
          a = sec[i],
          b = sec[i + 1],
          t = Sim.clamp((x - a.x) / Math.max(1e-5, b.x - a.x), 0, 1);
        return at(a) + (at(b) - at(a)) * t;
      },
      YM9 = (x) => {
        let b = sec[0];
        for (const q of sec) if (Math.abs(q.x - x) < Math.abs(b.x - x)) b = q;
        return b[5][1];
      },
      PR9 = (x) => {
        let b = sec[0];
        for (const q of sec) if (Math.abs(q.x - x) < Math.abs(b.x - x)) b = q;
        return b;
      },
      YB9 = (x) => PR9(x)[1][1] + 0.004,
      HY9 = (x, z) => {
        const q = PR9(x);
        for (let k = 5; k + 1 < q.length; k++)
          if (z <= q[k][2] && z >= q[k + 1][2]) return q[k][1] + ((q[k + 1][1] - q[k][1]) * (q[k][2] - z)) / Math.max(1e-5, q[k][2] - q[k + 1][2]);
        return q[5][1];
      };
    const ST9 = {};
    for (const x of [-1.08, 1.12])
      for (const z of [-1, 1]) {
        const bz = STY ? zAt(x, 0.42) : Wd * (1 - 0.05 * (x / 1.74) ** 2) + bu(x);
        const hr9 = Math.min(Sim.haPass(s), Math.max(1, (profile(p, x, PX) - 0.335) / 0.36 / Math.max(1, RK9))),
          kx9 = RK9 * LG9,
          ky9 = hr9 * RK9,
          UA =
            ky9 == 1 && kx9 == 1
              ? U
              : grp(
                  U,
                  T(x, 0.3, 0)
                    .multiply(new THREE.Matrix4().makeScale(kx9, ky9, 1))
                    .multiply(T(-x, -0.3, 0)),
                );
        const wa9 = WAZ(x > 0 ? 'pa' : 'pb');
        if (wa9 > 1 || (!wa9 && !PS(x > 0 ? 'pa' : 'pb')))
          fondu9(
            U,
            C,
            x,
            z,
            SF9,
            YM9,
            wa9,
            Math.max(0.014, 0.03 + ((x > 0 ? s.wf : s.wr) - 3) * 0.005),
            hr9 / LG9,
            kx9,
            0.3,
            sec[0].x + 0.02,
            sec[NF].x - 0.02,
            YB9,
            HY9,
          );
        else if (PS(x > 0 ? 'pa' : 'pb')) selon(PS(x > 0 ? 'pa' : 'pb'), () => arche(UA, C, s, x, z, bz, Wd, bu(x)));
        else {
          put(UA, 'dark', new THREE.CylinderGeometry(0.355, 0.355, 0.012, 30, 1, false, H - 0.16, PI + 0.32), T(x, 0.3, z * (bz + 0.012), H));
          tor(UA, C, 0.36, 0.02 + Math.max(0, bu(x)) * 0.25, T(x, 0.3, z * (bz + 0.015), 0, 0, -0.12), PI + 0.24);
        }
        const st = grp(B, T(x, 0.29 * wk, z * (wz + 0.045 + bu(x) * 0.9))),
          w = grp(st);
        ST9[x + ',' + z] = st;
        st.scale.set(wk, wk, 1);
        if (RK9 != 1) w.R9 = 0.29 * RK9;
        if (x > 0) B.front.push(st);
        B.wheels.push(w);
        pneu4(w, s, 0.29, tw / 2, 0.17, s.tr == 2 ? 1 : 0);
        const f = z * (tw / 2 + 0.012);
        RIM = RJ;
        if (s.d6 > 0) {
          if (OUV9.has(s.d6 | 0)) fut9(w, 0.176, tw - 0.01);
          else cyl(w, 'dark', 0.178, tw - 0.02, T(0, 0, 0, H));
          car9().jante(w, 0.172, f * 0.97, z, RIM, C, s.d6 | 0);
        } else if (EN9 == 1) {
          cyl(w, 'dark', 0.178, tw - 0.01, T(0, 0, 0, H));
          cyl(w, 'glassd', 0.176, 0.012, T(0, 0, f, H), 0.176, 36);
          for (let i = 0; i < 5; i++)
            box(
              w,
              RIM || C,
              0.05,
              0.11,
              0.01,
              T(-Math.sin(i * 1.2566) * 0.108, Math.cos(i * 1.2566) * 0.108, f + z * 0.007, 0, 0, i * 1.2566 + 0.4),
              0.004,
            );
          cyl(w, C, 0.034, 0.014, T(0, 0, f + z * 0.006, H), 0.034, 18);
          tor(w, 'hv', 0.17, 0.004, T(0, 0, f + z * 0.008));
        } else {
          if (EN9 == 2) tor(w, 'bleu', 0.165, 0.008, T(0, 0, f));
          cyl(w, 'chrome', 0.175, tw + 0.02, T(0, 0, 0, H));
          cyl(w, C, 0.12, tw + 0.05, T(0, 0, 0, H));
          ball(w, 'chrome', 0, 0, z * 0.1, 0.055, 0.055, 0.02);
          for (let i = 0; i < 8; i++) cyl(w, 'dark', 0.014, tw + 0.024, T(Math.cos((i * PI) / 4) * 0.148, Math.sin((i * PI) / 4) * 0.148, 0, H));
        }
        RIM = null;
      }
    const OE = s.oe | 0,
      OF = s.of | 0;
    const D12 = [1, 2].includes(DZ('pt'));
    if (OE || OF || D12) XF9 = (x, y, z) => ((OE || D12) && x > 1.42 && z > 0.24 && y > 0.385) || (OF && x < -1.5 && z > 0.2 && y > 0.385);
    const bz9 = (x, y) => {
        const q = sec.reduce((m, q) => (Math.abs(q.x - x) < Math.abs(m.x - x) ? q : m), sec[0]);
        let z = q[4][2];
        for (let i = 1; i + 1 < q.length; i++)
          if (y >= q[i][1] && y <= q[i + 1][1]) {
            z = q[i][2] + ((q[i + 1][2] - q[i][2]) * (y - q[i][1])) / Math.max(1e-5, q[i + 1][1] - q[i][1]);
            break;
          }
        return z;
      },
      LZ = NZ ? Math.min(Wd - 0.24, bz9(1.6, 0.52) - 0.085) : Wd - 0.24;
    const ny = p[6],
      gy = NZ ? (FN[0][1] + FN.top) / 2 : Math.min(ny - 0.1, 0.5),
      gh = 0.08 + s.gr * 0.16;
    const ly9 = Math.max(0.52, ny - 0.03);
    if (NZ && EN9 == 1) {
      optiques(U, C, s, p, sec, 0, 0, {
        T: [
          ['led', Math.min(ly9, FN.top + 0.02), Math.max(0.1, LZ - 0.1), 0.008, 0.008],
          ['sombre', gy - 0.06, Math.max(0.1, LZ - 0.16), 0.006 + s.gr * 0.05, 0.004],
        ],
      });
      box(U, 'ledr', 0.02, 0.026, Wd * 1.55, T(-1.742, Math.min(0.62, p[0] - 0.08), 0), 0.004);
    } else if (EN9 == 1) {
      box(U, C, 0.03, gh + 0.03, 0.66, T(1.722, gy - 0.02, 0), 0.014);
      box(U, 'led', 0.02, 0.016, (Wd - 0.3) * 2, T(1.736, ly9, 0), 0.004);
      box(U, 'glassd', 0.03, 0.035 + s.gr * 0.05, 0.9, T(1.732, 0.3, 0), 0.01);
      box(U, 'ledr', 0.02, 0.026, Wd * 1.55, T(-1.742, Math.min(0.62, p[0] - 0.08), 0), 0.004);
    } else if (EN9 == 2) {
      box(U, 'dark', 0.03, gh + 0.07, 0.86, T(1.725, gy, 0), 0.014);
      for (let i = 0; i < 13; i++) box(U, 'bleu', 0.036, gh + 0.03, 0.02, T(1.73, gy, (i - 6) * 0.062), 0.006);
    } else if (STY && !FR9?.pt && !FR9?.pq) visage(U, C, s, p, Wd, gab9);
    else if (FR9?.pt || FR9?.pq) {
      zones9(
        ['pt', 'pq'],
        (x) => (x > 0 ? 'pt' : 'pq'),
        () => visage(U, C, s, p, Wd, gab9),
      );
      if (!PS('pt')) {
        box(U, 'dark', 0.03, gh, 0.62, T(1.725, gy, 0), 0.01);
        for (let i = 0; i < 6; i++) box(U, 'chrome', 0.035, 0.012, 0.62, T(1.732, gy - gh / 2 + ((i + 0.5) * gh) / 6, 0), 0.003);
      }
    } else if (s.oa == 4 || [3, 4, 5].includes(DZ('pt'))) 0;
    else if (NZ) calandre9(U, s, p, sec, gy, Math.min(gh, 0.2), LZ);
    else {
      box(U, 'dark', 0.03, gh, 0.62, T(1.725, gy, 0), 0.01);
      for (let i = 0; i < 6; i++) box(U, 'chrome', 0.035, 0.012, 0.62, T(1.732, gy - gh / 2 + ((i + 0.5) * gh) / 6, 0), 0.003);
    }
    if (EN9) {
      for (let i = -3; i < 4; i++) box(U, 'dark', 0.26, 0.1, 0.014, T(-1.68, 0.2, i * 0.16), 0.004);
      if (EN9 == 2 && !s.cb && !s.ar)
        for (const z of [-1, 1])
          for (let i = 0; i < 5; i++) {
            const x = -0.5 + i * 0.13;
            box(
              U,
              'bleu',
              0.13,
              0.014,
              0.03,
              T(x, profile(p, x, PX) + 0.02, z * 0.3, 0, 0, Math.atan2(profile(p, x + 0.06, PX) - profile(p, x - 0.06, PX), 0.12)),
              0.004,
            );
          }
    }
    if (STY && o.van) B.zA = zAt;
    const Ws = !STY ? Wd : STY == 2 ? Wd * 0.8 : Wd;
    for (const z of [-1, 1]) {
      const ly = Math.max(0.52, ny - 0.03),
        lz = z * LZ;
      if (FR9?.d3)
        car9().retro(
          U,
          C,
          [0.6, belt(0.6) - 0.03, (STY ? zAt(0.6, belt(0.6) - 0.03) : Wd) - 0.05],
          [0.62, belt(0.62) + 0.05, (STY ? zAt(0.62, belt(0.62) - 0.02) : Wd) + 0.07],
          z,
          1,
          FR9.d3 | 0,
        );
      else {
        ball(U, 'chrome', 0.62, belt(0.62) + 0.05, z * ((STY ? zAt(0.62, belt(0.62) - 0.02) : Wd) + 0.05), 0.035, 0.045, 0.06);
        bar(
          U,
          'dark',
          V(0.6, belt(0.6) - 0.03, z * ((STY ? zAt(0.6, belt(0.6) - 0.03) : Wd) - 0.05)),
          V(0.62, belt(0.62) + 0.04, z * ((STY ? zAt(0.62, belt(0.62) - 0.02) : Wd) + 0.04)),
          0.012,
        );
      }
      if (STY && !EN9) continue;
      if (EN9 == 2) halo(U, 1.712, ly, lz, 0.098);
      if (EN9 == 1) {
        box(U, 'glassd', 0.1, s.ph == 1 ? 0.15 : 0.085, 0.32, T(1.685, ly - (s.ph == 1 ? 0.02 : 0), lz), 0.015);
        if (s.ph == 2) for (const q of [-0.09, 0, 0.09]) box(U, 'led', 0.02, 0.04, 0.045, T(1.74, ly, lz + q), 0.006);
        else
          for (let i = 0; i <= (s.ph == 1 ? 1 : 0); i++)
            box(U, 'led', 0.02, 0.022, 0.28, T(1.74, ly + (s.ph == 1 ? 0.02 - i * 0.07 : 0.012), lz), 0.004);
      } else if (s.ph == 1) {
        box(U, 'chrome', 0.1, 0.15, 0.26, T(1.665, ly - 0.02, lz), 0.02);
        box(U, 'glass', 0.05, 0.12, 0.23, T(1.715, ly - 0.02, lz), 0.015);
      } else if (s.ph == 2)
        for (const o of [-0.085, 0.085]) {
          ball(U, 'chrome', 1.6, ly, lz + o, 0.09, 0.078, 0.078);
          ball(U, 'glass', 1.665, ly, lz + o, 0.08, 0.065, 0.065);
        }
      else {
        ball(U, 'chrome', 1.585, ly, lz, 0.11, 0.1, 0.1);
        ball(U, 'glass', 1.69, ly, lz, 0.1, 0.09, 0.09);
      }
      if (!NR) box(U, 'lampr', 0.03, 0.1, 0.13, T(-1.735, Math.min(0.62, p[0] - 0.08), z * 0.5), 0.012);
      ball(U, 'lamp', NZ ? 1.655 : 1.7, NZ ? 0.415 : 0.4, z * (NZ ? Math.min(0.54, bz9(1.62, 0.415) - 0.015) : 0.54), 0.03, 0.025, 0.05);
    }
    XF9 = null;
    if (OE || OF || NR) optiques(U, C, s, p, sec, OE, OF);
    if (!o.mid && (!STY || EN9) && !s.d2) {
      const pc = EN9 ? 'glassd' : 'chrome',
        pe = EN9 ? 0.045 : 0.07;
      if (NZ) optiques(U, C, s, p, sec, 0, 0, { T: [[pc, 0.33, Math.max(0.2, bz9(1.62, 0.33) - 0.05), 0.032, 0.045]] });
      else box(U, pc, pe, 0.08, EN9 ? 1.16 : 1.36, T(EN9 ? 1.755 : 1.79 + NZX, EN9 ? 0.25 : 0.33, 0), 0.02);
      if (NR) optiques(U, C, s, p, sec, 0, 0, { T: [[pc, 0.35, Math.max(0.2, bz9(-1.62, 0.35) - 0.05), 0.032, 0.045]], d: -1 });
      else box(U, pc, pe, 0.08, EN9 ? 1.16 : 1.36, T(EN9 ? -1.76 : -1.79, EN9 ? 0.27 : 0.35, 0), 0.02);
    }
    if (!STY || EN9)
      box(
        U,
        'white',
        0.02,
        0.09,
        0.34,
        T(NR ? -1.758 - NR * 0.125 : -1.752, NR ? Math.min(0.5, F0.top - 0.13) : Math.min(0.5, p[0] - 0.16), 0),
        0.003,
      );
    const zt = (x, y, d) => (STY ? zAt(x, y) + 0.003 : d);
    for (const z of [-1, 1]) {
      const e = z * (Wd - 0.004);
      const D2 = s.ar
        ? [[0.66, dx1]]
        : s.po > 2
          ? [
              [0.66, dx1],
              [dx1, -0.9],
            ]
          : [[0.66, dx1]];
      for (const [xf, xr] of D2) {
        const b0 = 0.28,
          L1 = (x0, x1) => {
            const y1 = belt(x1) - 0.02,
              n = 7,
              q = [];
            for (let i = 0; i <= n; i++) {
              const t = i / n,
                c = df == 2 && t < 0.4 ? (1 - Math.sqrt(1 - ((0.4 - t) / 0.4) ** 2)) * 0.17 * Math.sign(xf + xr - 2 * x0) : 0;
              q.push(
                V(
                  x0 + (x1 - x0) * t + c,
                  b0 + (y1 - b0) * t,
                  z * zt(x0 + (x1 - x0) * t + c, b0 + (y1 - b0) * t, Wd + bu(x0) * 0.4 + 0.002 - (t > 0.85 ? 0.014 : t < 0.1 ? 0.008 : 0)),
                ),
              );
            }
            return pipe(U, 'dark', q, 0.0065);
          };
        const sl = df == 1 ? 0.13 : 0;
        L1(xf - sl * 0.3, xf + sl * 0.5);
        L1(xr - sl * 0.1, xr + sl);
        pipe(
          U,
          'dark',
          [
            V(xf - (df == 2 ? 0.17 : 0), b0, z * zt(xf, b0, Wd - 0.004)),
            V((xf + xr) / 2, b0, z * zt((xf + xr) / 2, b0, Wd)),
            V(xr + (df == 2 ? 0.17 : 0), b0, z * zt(xr, b0, Wd - 0.004)),
          ],
          0.0065,
        );
        const hx = xr + sl * 0.8 + 0.11,
          hy = belt(hx) - 0.11;
        box(U, 'dark', 0.13, 0.045, 0.012, T(hx, hy, z * zt(hx, hy, Wd + 0.002)), 0.005);
        box(U, 'chrome', 0.1, 0.02, 0.026, T(hx, hy, z * (zt(hx, hy, Wd) + 0.012)), 0.006);
      }
      if (!STY) box(U, ['chrome', 'hv', 'bleu'][EN9], 1.7, EN9 ? 0.02 : 0.014, 0.012, T(0.05, EN9 ? 0.33 : 0.4, z * (Wd + 0.004)), 0.002);
      else if (STY == 1) box(U, 'dark', 1.44, 0.05, 0.02, T(0.02, 0.33, z * zAt(0, 0.33)), 0.004);
      else if (STY == 2)
        pipe(
          U,
          'chrome',
          [-0.95, -0.4, 0.2, 0.8, 1.3].map((x) => V(x, Math.min(belt(x) - 0.07, 0.74), z * (zAt(x, Math.min(belt(x) - 0.07, 0.74)) + 0.004))),
          0.009,
        );
      else if (STY == 3)
        pipe(
          U,
          ['chrome', 'hv', 'bleu'][EN9],
          [-0.7, -0.3, 0.2, 0.7, 1.2].map((x) =>
            V(x, belt(x) - 0.16 - Math.max(0, x) * 0.1, z * (zAt(x, belt(x) - 0.16 - Math.max(0, x) * 0.1) + 0.002)),
          ),
          0.008,
        );
      else {
        for (let i = 0; i < 9; i++)
          for (const y of [0.36, belt(0) - 0.06])
            cyl(U, 'steel', 0.009, 0.01, T(-0.62 + i * 0.16, y, z * (zAt(-0.62 + i * 0.16, y) + 0.003), H), 0.009, 6);
        for (const D9 of D2)
          for (const y of [0.42, belt(D9[0]) - 0.14]) box(U, 'dark', 0.05, 0.06, 0.03, T(D9[0] + 0.03, y, z * (zAt(D9[0], y) + 0.012)), 0.006);
      }
    }
    if (ECH(s) && !o.mid) {
      if (s.ke == 4) {
        const zz = Wd + 0.03;
        for (const q of [-1, 1]) {
          pipe(U, 'steel', [V(0.95, 0.17, q * 0.3), V(0.66, 0.17, q * 0.5), V(0.5, 0.235, q * (zz - 0.06)), V(0.4, 0.25, q * zz)], 0.03);
          bar(U, 'dark', V(0.05, 0.22, q * (Wd - 0.1)), V(0.05, 0.25, q * zz), 0.014);
          B.out = silencieux(U, s, V(0.41, 0.25, q * zz), V(-1, 0, 0), 0.044, 0.78, 0.03);
        }
      } else queue9(B, U, s, [-1.4, 0.185, 0.45], 0.044, 0.4, [-1.55, 0.3, 0.42]);
    }
    box(U, 'dark', 2.9, 0.04, 1.2, T(-0.08, 0.215, 0), 0.02);
    if (s.ar) {
      box(U, 'dark', 1.12, 0.3, 1.16, T(-1.12, 0.74, 0), 0.01);
      for (let i = 0; i < 7; i++) box(U, 'wood', 1.1, 0.02, 0.14, T(-1.12, 0.885, -0.5 + i * 0.167), 0.004);
      for (const z of [-1, 1]) box(U, C, 1.2, 0.1, 0.06, T(-1.12, 0.92, z * 0.64), 0.015);
      box(U, C, 0.06, 0.1, 1.3, T(-1.72, 0.92, 0), 0.015);
      box(U, 'dark', 0.05, 0.42, 1.12, T(-0.5, 1.1, 0), 0.01);
    }
    if (s.tw) {
      for (const z of [-1, 1]) for (const x of [-1.08, 1.12]) bar(B, 'metal', V(x, 0.3, z * 0.5), V(x, 0.55 + rh, z * 0.5), 0.045);
    }
    if (s.hy) for (const z of [-1, 1]) box(U, 'glass', 0.3, 0.05, 0.012, T(0.95, 0.62, z * (STY ? zAt(0.95, 0.62) : Wd - 0.01)), 0.004);
    {
      const tr = 0.032 * Math.sqrt(s.ep / 1.6) + (s.ep - 1.6) * 0.008;
      for (const z of [-0.42, 0.42]) {
        bar(F, FRA[s.mf | 0], V(-1.7, 0.3, z), V(1.7 - NZ * 0.32, 0.3, z), tr);
        bar(F, FRA[s.mf | 0], V(-0.75, 0.3, z), V(-0.55, 0.62, z), tr * 0.8);
        bar(F, FRA[s.mf | 0], V(0.75, 0.3, z), V(0.6, 0.62, z), tr * 0.8);
      }
      for (const x of [-1.6, -0.75, 0, 0.75, 1.6 - NZ * 0.28]) bar(F, FRA[s.mf | 0], V(x, 0.3, -0.42), V(x, 0.3, 0.42), tr);
      const sr = 0.012 + s.sp * 0.0022,
        da = 0.022 + s.am * 0.004,
        dr = 0.09 + s.z * 0.0105;
      for (const x of [-1.08, 1.12])
        for (const z of [-1, 1]) {
          const zz = z * (Wd - 0.24);
          const st1 = Math.min(0.72, profile(p, x, PX) - 0.1);
          const R0 = (f) => raide(F, V(x, 0.3, zz), V(x, st1, zz * 0.93), f);
          R0(() => bar(F, 'chrome', V(x, 0.3, zz), V(x, st1, zz * 0.93), da));
          if (s.dv && x < 0 && z > 0) {
            ball(F, s.dv == 2 ? 'bleu' : 'gold', x, 0.3, 0, 0.14, 0.13, 0.13);
            for (let i = 0; i < 6; i++)
              cyl(F, 'dark', 0.014, 0.03, T(x + 0.1, 0.3 + Math.cos(i * 1.047) * 0.085, Math.sin(i * 1.047) * 0.085, 0, 0, H), 0.014, 6);
          }
          if (x < 0 && z > 0) cuve9(F, 'auto', s);
          if (s.ts == 3) {
            cyl(F, 'gold', 0.034, 0.16, T(x - 0.07, st1 - 0.1, zz * 0.93), 0.034, 14);
            pipe(F, 'cable', [V(x - 0.07, st1 - 0.02, zz * 0.93), V(x - 0.16, st1, zz * 0.8), V(x - 0.26, 0.42, zz * 0.6)], 0.008);
          }
          if (s.ts) for (const y of [0.24, 0.36]) bar(F, 'steel', V(x, y, zz), V(x - 0.02, y, z * 0.24), 0.016);
          if (s.ts == 2) {
            R0(() => {
              for (let i = 0; i < 3; i++) ball(F, 'rubber', x, 0.42 + (i * (st1 - 0.46)) / 2.6, zz * 0.96, 0.085, 0.055, 0.085);
              cyl(F, 'steel', 0.07, 0.03, T(x, st1 - 0.01, zz * 0.94));
            });
            pipe(F, 'bleu', [V(x, st1, zz * 0.94), V(x - 0.1, st1 + 0.02, zz * 0.8), V(x - 0.3, 0.42, zz * 0.5)], 0.01);
          } else
            R0(() => {
              for (let i = 0; i < 6; i++) tor(F, 'red', da + 0.03, sr, T(x, 0.4 + (i * 0.05 * (st1 - 0.4)) / 0.32, zz * (0.985 - i * 0.009), H));
            });
          bar(F, 'dark', V(x, 0.29, z * 0.3), V(x, 0.29, z * (Wd - 0.1)), 0.03);
          {
            /* jante ouverte : le frein loge dans la roue, et braque avec elle */
            const sr9 = OUV9.has(s.d6 | 0) ? ST9[x + ',' + z] : null,
              G9 = sr9 || B,
              zf9 = sr9 ? z * (tw / 2 - 0.036) : z * (Wd - 0.16 + bu(x) * 0.9),
              d9 = sr9 ? Math.min(dr, 0.134) : dr,
              o9 = sr9 ? [0, 0] : [x, 0.29 * wk],
              Mf = T(...o9, zf9).multiply(new THREE.Matrix4().makeScale(1, 1, z));
            raide(G9, null, null, () => {
              disque9(G9, s.zm, d9, T(...o9, zf9, 0, z < 0 ? PI : 0), sr9 ? 0.9 : 1);
              etrier9(G9, s, d9, Mf, sr9 ? 0.85 : 1);
            });
          }
        }
      bar(F, 'steel', V(0.7, 0.3, 0), V(-1.08, 0.3, 0), 0.035);
      ball(F, 'dark', -1.08, 0.3, 0, 0.1, 0.1, 0.12);
      if (s.tw) {
        ball(F, 'dark', 1.12, 0.3, 0, 0.1, 0.1, 0.12);
        bar(F, 'steel', V(0.6, 0.28, 0.12), V(1.12, 0.3, 0.05), 0.035);
      }
      if (s.hy) {
        box(F, 'body2', 0.3 + s.hy * 0.05, 0.16, 0.62, T(-0.35, 0.4, 0), 0.02);
        pipe(F, 'cable', [V(-0.2, 0.48, 0.2), V(0.3, 0.5, 0.3), V(0.85, 0.52, 0.2)], 0.015);
      }
      if (s.cc) {
        const e = (B.eng = engine(F, T(o.mid ? -0.78 : 1.12, o.mid ? 0.12 : 0.2, 0, 0, H, 0), s));
        {
          let k = (o.mid ? 0.29 : o.van ? 0.31 : 0.4) * (s.cc / 650) ** 0.14;
          if (!o.mid && !o.van && s.p && !(s.cf == 2 && s.cy > 1)) k = Math.min(k, Math.max(0.2, (profile(s.p, 1.0, PX) - 0.24) / 1.84));
          e.scale.setScalar(k);
        }
        OWN = 1;
      }
    }
    for (const g of [-1, 1]) {
      const rs = 0.012 + s.th * 0.007,
        L = [];
      for (let i = 0; i <= 14; i++) {
        const x = -0.68 + i * 0.1,
          b = Math.min(1, Math.min(i, 14 - i) / 2 + 0.2);
        L.push(V(x, 0.236, g * (SF9(x, 0.25) - rs * (1.6 - b))));
      }
      pipe(U, 'shl', L, rs);
    }
    if (s.wi) {
      {
        const y9 = NR ? toitY(-1.5) : p[0];
        bloc(U, -1.56, y9, () => voile(U, C, s.ws | 0, angA(s), 0.3, 1.36, -1.62, p[0] + 0.27, [NR ? -1.5 : -1.56, y9 - 0.05, NR ? 0.34 : 0.42]));
      }
    }
    if (s.ro) {
      const xr9 = NZ ? 1.44 : 1.52,
        yt9 = Math.min(HY9(xr9 + 0.04, 0.3), HY9(xr9 + 0.04, 0.02), profile(p, xr9, PX)) - 0.035,
        h9 = Sim.clamp((yt9 - 0.27) / 1.42, 0.09, 0.27);
      radV(B, F, s, xr9, 0.27 + h9 * 0.62, h9, 0.56, -1);
      if (s.wv) {
        /* la bouche du bas : lames mobiles, ou entrée carénée */ const nx = 1.725 + (NZ ? NZX : 0);
        box(U, 'dark', 0.05, 0.1, 0.74, T(nx, 0.255, 0), 0.012);
        if (s.wv == 1)
          for (let i = 0; i < 3; i++) {
            const f = grp(U, T(nx + 0.03, 0.225 + i * 0.031, 0, 0, 0, 0.75));
            box(f, 'steel', 0.03, 0.006, 0.7, T(), 0.002);
            B.vol.push(f);
          }
        else {
          for (const y of [0.2, 0.31]) box(U, C, 0.09, 0.014, 0.8, T(nx + 0.02, y, 0), 0.005);
          for (const z of [-1, 1]) box(U, C, 0.09, 0.12, 0.016, T(nx + 0.02, 0.255, z * 0.4), 0.005);
          for (const z of [-0.14, 0.14]) box(U, 'body2', 0.05, 0.1, 0.012, T(nx + 0.02, 0.255, z), 0.003);
        }
      }
    }
    // habitacle
    for (const z of [-0.33, 0.33]) {
      box(U, 'leather', 0.4, 0.12, 0.42, T(0.02, 0.5, z), 0.04);
      {
        const h9 = Math.min(0.5, Math.max(...p) - (s.cb ? 0 : 0.11) - 0.5);
        box(U, 'leather', 0.12, h9, 0.42, T(-0.2 + (0.5 - h9) * 0.1, 0.49 + h9 / 2, z, 0, 0, 0.2), 0.05);
      }
    }
    tor(U, 'dark', 0.16, 0.014, T(0.42, vol9(s, PX), -0.33, 0, H, 0).multiply(T(0, 0, 0, 0.4)));
    B.rider = grp(U);
    if (o.rd) {
      const top = s.cb ? 9 : Math.max(...p),
        k = Math.min(0.47, Math.max(0.3, (top - 0.1 - 0.6) / 1.42)),
        D = driver(U, -0.1, 0.62, -0.33, k, { role: C == 'veh' ? 0 : C, cl: o.cloth, lo: o.lo, scarf: o.scarf, ty: s.wi || s.cb ? 'moto' : 'mob' });
      B.rider = D.rider;
    }
  }
  function smooth(g) {
    const p = g.attributes.position,
      n = p.count,
      m = new Map(),
      N = new Float32Array(n * 3),
      a = V(0, 0, 0),
      b = V(0, 0, 0),
      c = V(0, 0, 0);
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1).sub(a);
      c.fromBufferAttribute(p, i + 2).sub(a);
      b.cross(c);
      for (let k = 0; k < 3; k++) {
        const q = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)].map((v) => Math.round(v * 2000)).join();
        let l = m.get(q);
        if (!l) m.set(q, (l = []));
        l.push([i + k, b.x, b.y, b.z]);
      }
    }
    const t = V(0, 0, 0),
      L = Array(n);
    for (const l of m.values()) for (const e of l) L[e[0]] = [e, l];
    for (let i = 0; i < n; i++) {
      const [e, l] = L[i],
        f = Math.hypot(e[1], e[2], e[3]) || 1;
      t.set(0, 0, 0);
      for (const q of l) {
        const h = Math.hypot(q[1], q[2], q[3]) || 1;
        if ((q[1] * e[1] + q[2] * e[2] + q[3] * e[3]) / f / h > 0.72) t.add(a.set(q[1], q[2], q[3]));
      }
      t.normalize();
      N.set([t.x, t.y, t.z], i * 3);
    }
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  }

  /* numéro de course à l'arrière et sur les flancs, feu rouge allumé */
  const NUM = {},
    FEUR = new THREE.MeshBasicMaterial({ color: 0xff2412 });
  const numero = (n) =>
    (NUM[n] ??= (() => {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = '#f2ecdc';
      x.fillRect(0, 0, 160, 128);
      x.strokeStyle = '#1b1917';
      x.lineWidth = 7;
      x.strokeRect(7, 7, 146, 114);
      x.fillStyle = '#1b1917';
      x.font = '700 104px "Barlow Semi Condensed","Arial Narrow",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(n, 80, 70);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return std({ map: t, roughness: 0.6, side: THREE.DoubleSide });
    })());
  function dossard(m, ty, n) {
    const A = { velo: [-1.7, 1.2, 0.3, 0.17], mob: [-1.76, 1.16, 0.52, 0.165], moto: [-1.86, 1.3, 0.5, 0.33] }[ty];
    if (!A) return;
    const add = (g, mt, M) => {
      const q = new THREE.Mesh(g, mt);
      q.applyMatrix4(M);
      q.castShadow = false;
      m.add(q);
    };
    add(new THREE.PlaneGeometry(0.42, 0.34), numero(n), T(A[0], A[1], 0, 0, -H, 0));
    add(new THREE.BoxGeometry(0.02, 0.38, 0.46), std({ color: 0x1d1f21, roughness: 0.6 }), T(A[0] + 0.02, A[1], 0));
    add(new THREE.SphereGeometry(0.075, 14, 10), FEUR, TS(A[0] - 0.01, A[1] - 0.27, 0, 0.6, 0.8, 1.5));
    if (ty != 'velo')
      for (const s of [-1, 1]) add(new THREE.PlaneGeometry(0.38, 0.3), numero(n), T(-A[2] - 0.02, 1.06, s * A[3], 0, s > 0 ? 0 : PI, 0));
  }

  /* ---------- banc d'essai ---------- */
  const BY = 0.95,
    BZ = -0.12;
  /* bâti, frein à disque ventilé, pupitre à deux cadrans, ventilateur ; ce qui tourne est à part */
  function bancModel(g) {
    const st = grp(g),
      B = { g };
    for (const x of [-1.02, 1.0]) for (const z of [-0.42, 0.42]) box(st, 'body', 0.12, 0.5, 0.12, T(x, 0.26, z), 0.02);
    for (const z of [-0.42, 0.42]) box(st, 'body', 2.0, 0.09, 0.09, T(0, 0.16, z), 0.02);
    box(st, 'body', 2.3, 0.1, 1.02, T(0, 0.5, 0), 0.03);
    box(st, 'metal', 2.24, 0.05, 0.96, T(0, 0.57, 0), 0.012);
    for (const z of [-0.3, -0.02, 0.28]) box(st, 'dark', 2.2, 0.012, 0.035, T(0, 0.594, z), 0.003);
    box(st, 'dark', 0.9, 0.05, 0.7, T(0.2, 0.06, 0), 0.02);
    box(st, 'rubber', 0.82, 0.012, 0.62, T(0.2, 0.09, 0), 0.004);
    /* frein */
    box(st, 'body', 0.5, 0.34, 0.5, T(-0.82, 0.74, BZ), 0.04);
    cyl(st, 'body', 0.29, 0.3, T(-0.84, BY, BZ, 0, 0, H), 0.29, 36);
    for (const x of [-0.95, -0.84, -0.73]) tor(st, 'dark', 0.292, 0.012, T(x, BY, BZ, 0, H));
    cyl(st, 'alu', 0.12, 0.05, T(-1.01, BY, BZ, 0, 0, H), 0.12, 24);
    for (let i = 0; i < 6; i++)
      cyl(st, 'chrome', 0.016, 0.02, T(-1.035, BY + Math.cos(i * 1.047) * 0.085, BZ + Math.sin(i * 1.047) * 0.085, 0, 0, H), 0.016, 6);
    bar(st, 'steel', V(-0.84, BY, BZ + 0.28), V(-0.84, BY - 0.02, BZ + 0.5), 0.022);
    box(st, 'red', 0.1, 0.16, 0.1, T(-0.84, 0.8, BZ + 0.48), 0.02);
    bar(st, 'steel', V(-0.84, 0.87, BZ + 0.48), V(-0.84, BY, BZ + 0.48), 0.014);
    for (const z of [-0.05, 0.05]) pipe(st, 'cable', [V(-1.0, 0.74, BZ - 0.2 + z), V(-1.2, 0.6, -0.4 + z), V(-1.16, 0.2, -0.46 + z)], 0.022);
    /* arceau de protection */
    for (const x of [-0.5, -0.34]) tor(st, 'body2', 0.24, 0.014, T(x, BY, BZ, 0, H, 0), PI);
    for (const a of [0.5, 1.57, 2.64])
      bar(st, 'body2', V(-0.5, BY + Math.sin(a) * 0.24, BZ + Math.cos(a) * 0.24), V(-0.34, BY + Math.sin(a) * 0.24, BZ + Math.cos(a) * 0.24), 0.01);
    for (const z of [-0.24, 0.24]) for (const x of [-0.5, -0.34]) bar(st, 'body2', V(x, 0.59, BZ + z), V(x, BY, BZ + z), 0.014);
    /* pupitre */
    bar(st, 'body', V(-0.72, 0.58, -0.46), V(-0.72, 1.42, -0.5), 0.04);
    const pu = T(-0.72, 1.66, -0.46, -0.12, 0.42, 0),
      P = (x, y, z, a = 0, b = 0, c = 0) => pu.clone().multiply(T(x, y, z, a, b, c));
    box(st, 'body', 1.08, 0.56, 0.16, P(0, 0, 0), 0.05);
    box(st, 'dark', 1.0, 0.48, 0.02, P(0, 0, 0.08), 0.01);
    const cad = (x, r, n, red) => {
      cyl(st, 'chrome', r + 0.018, 0.03, P(x, 0.02, 0.09, H), r + 0.018, 40);
      cyl(st, 'white', r, 0.034, P(x, 0.02, 0.092, H), r, 40);
      for (let i = 0; i <= n; i++) {
        const a = 2.36 - (i / n) * 4.71,
          c = Math.sin(-a),
          s = Math.cos(a),
          l = i % 2 ? 0.02 : 0.036;
        box(
          st,
          i / n >= red ? 'red' : 'dark',
          0.008,
          l,
          0.004,
          P(x + c * (r - l / 2 - 0.012), 0.02 + s * (r - l / 2 - 0.012), 0.111, 0, 0, a),
          0.001,
        );
      }
      const q = grp(g, P(x, 0.02, 0.116)),
        b = grp(q);
      box(b, 'red', 0.014, r * 0.86, 0.006, T(0, r * 0.3, 0), 0.002);
      cyl(q, 'dark', 0.022, 0.014, T(0, 0, 0.002, H));
      return b;
    };
    B.nr = cad(-0.24, 0.19, 18, 0.8);
    B.nc = cad(0.2, 0.15, 12, 2);
    for (let i = 0; i < 3; i++) cyl(st, ['red', 'body2', 'lamp'][i], 0.022, 0.02, P(0.44, 0.13 - i * 0.09, 0.1, H));
    /* bidon et ventilateur */
    bar(st, 'body', V(0.98, 0.58, -0.44), V(0.98, 1.5, -0.44), 0.026);
    box(st, 'red', 0.26, 0.3, 0.16, T(0.86, 1.42, -0.42), 0.03);
    cyl(st, 'gold', 0.03, 0.05, T(0.8, 1.59, -0.42));
    pipe(st, 'cable', [V(0.8, 1.28, -0.42), V(0.78, 1.05, -0.4), V(0.6, 1.02, -0.34), V(0.42, 1.08, -0.26)], 0.012);
    bar(st, 'dark', V(0.2, 0.58, -0.6), V(0.2, 0.82, -0.6), 0.03);
    tor(st, 'dark', 0.33, 0.02, T(0.2, 1.14, -0.6));
    for (const r of [0.12, 0.22]) tor(st, 'steel', r, 0.005, T(0.2, 1.14, -0.55));
    for (let i = 0; i < 8; i++)
      bar(st, 'steel', V(0.2, 1.14, -0.55), V(0.2 + Math.cos(i * 0.785) * 0.33, 1.14 + Math.sin(i * 0.785) * 0.33, -0.57), 0.005);
    cyl(st, 'body', 0.09, 0.14, T(0.2, 1.14, -0.68, H));
    const f = grp(g, T(0.2, 1.14, -0.6));
    B.fan = grp(f);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566;
      box(B.fan, 'alu', 0.25, 0.13, 0.012, T(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0, 0.5, 0, a), 0.004);
    }
    cyl(B.fan, 'dark', 0.055, 0.05, T(0, 0, 0, H));
    /* arbre, accouplement et disque ventilé */
    const s = grp(g, T(0, BY, BZ));
    B.sh = grp(s);
    cyl(B.sh, 'chrome', 0.035, 0.5, T(-0.45, 0, 0, 0, 0, H));
    cyl(B.sh, 'steel', 0.185, 0.03, T(-0.56, 0, 0, 0, 0, H), 0.185, 40);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236;
      cyl(B.sh, 'dark', 0.018, 0.034, T(-0.56, Math.cos(a) * 0.135, Math.sin(a) * 0.135, 0, 0, H), 0.018, 8);
    }
    cyl(B.sh, 'rubber', 0.1, 0.06, T(-0.4, 0, 0, 0, 0, H), 0.1, 24);
    for (const x of [-0.44, -0.36]) cyl(B.sh, 'body2', 0.11, 0.022, T(x, 0, 0, 0, 0, H), 0.11, 24);
    for (let i = 0; i < 4; i++)
      cyl(B.sh, 'chrome', 0.014, 0.13, T(-0.4, Math.cos(i * 1.571) * 0.075, Math.sin(i * 1.571) * 0.075, 0, 0, H), 0.014, 6);
    return B;
  }
  const VER = new THREE.MeshPhysicalMaterial({ color: 0xcfe2ea, transparent: true, opacity: 0.1, roughness: 0.06, metalness: 0, depthWrite: false }),
    CHAUD = (() => {
      const d = new Uint8Array(32 * 4);
      for (let i = 0; i < 32; i++) {
        const v = (1 - i / 31) ** 1.7;
        d.set([255 * v, 255 * v * (0.45 + 0.55 * v), 255 * v * v, 255], i * 4);
      }
      const t = new THREE.DataTexture(d, 32, 1);
      t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      return t;
    })(),
    FEU = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  /* pose un moteur sur le banc : k son échelle, puis les pièces qui bougent à l'intérieur */
  function bancE(B, E, s) {
    const u9 = s.en > 2 ? gU(s) : null,
      em = s.em | 0,
      R = u9 ? u9.R : (em == 3 ? 0.4 : 0.27) + s.pe * 0.011,
      Y = u9 ? u9.Y : Math.max(0.4, R + 0.1),
      Ls = u9 ? u9.L : em == 3 ? 0.14 + s.pe * 0.018 : 0.34 + s.pe * 0.055,
      k = Math.min(0.84, 0.357 / Y),
      X = -0.42 + (Ls / 2 + 0.14) * k,
      O = { k, E, L: [], V: [], g: new THREE.Group(), s, mc: [] };
    O.g.position.set(X, BY - Y * k, BZ + 0.12 * k);
    O.g.rotation.y = H;
    O.g.scale.setScalar(k);
    O.y0 = O.g.position.y;
    O.g.add(E);
    B.g.add(O.g);
    const cr = grp(B.g),
      yb = O.y0 + 0.06 * k,
      hb = Math.max(0.02, yb - 0.59);
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        box(cr, 'body2', 0.07, hb, 0.1, T(X + x * Ls * 0.34 * k, 0.59 + hb / 2, O.g.position.z + 0.12 * k + z * R * 0.72 * k), 0.015);
    if (s.ro) {
      const xr = Math.min(-0.78, -0.12 - R - 0.34),
        rw = Math.max(0.46, Ls * 0.9) * k + 0.1,
        zl = O.g.position.z - xr * k,
        y = O.y0 + 0.045 * k;
      box(cr, 'dark', rw, 0.03, zl + 0.13 - 0.4, T(X, y - 0.015, (zl + 0.13 + 0.4) / 2), 0.006);
      for (const o of [-1, 1]) {
        box(cr, 'body', 0.04, 0.04, zl + 0.1 - 0.4, T(X + o * (rw / 2 - 0.05), y - 0.045, (zl + 0.1 + 0.4) / 2), 0.006);
        bar(cr, 'body', V(X + o * (rw / 2 - 0.05), y - 0.06, zl + 0.08), V(X + o * (rw / 2 - 0.05), 0.3, 0.44), 0.018);
      }
    }
    O.cr = bake(cr);
    const el = E.parts.elec;
    if (el) {
      el.rotation.y = H;
      el.scale.setScalar(0.72);
      el.position.set(-0.12, (0.6 - O.y0) / k - 0.05, 0.1 + Ls * 0.5);
      if (E.cab) E.cab.visible = false;
      if (E.src) {
        el.updateMatrix();
        const q = E.src.clone().applyMatrix4(el.matrix),
          yo = u9 ? u9.yo : Y + R + 0.1,
          c = grp(O.g),
          hv = s.en == 3 ? 'cable' : u9 ? 'copper' : 'hv';
        for (const o of [-1, 1]) {
          const x = -0.12 + o * 0.06;
          pipe(
            c,
            hv,
            [
              V(q.x + o * 0.05, q.y, q.z),
              V(q.x + o * 0.05, q.y + 0.14, q.z - 0.02),
              V(x, Math.max(q.y + 0.1, yo - 0.14), Ls / 2 + 0.42),
              V(x, yo, Ls / 2 + 0.16),
              V(x, yo, 0.19),
            ],
            0.022,
          );
          cyl(c, 'gold', 0.03, 0.03, T(x, yo, 0.21, H));
        }
        bake(c);
      }
    }
    const P = E.parts.crank,
      cx = -0.12;
    const fan0 = E.fan?.rotation.z;
    O.tick = (th) => {
      E.tk?.(th);
      if (E.wheel) E.wheel.rotation.z = th;
      if (E.fan) E.fan.rotation.z = fan0 + th * 0.8;
      if (P) {
        P.rotation.z = th;
        P.position.set(cx - (cx * Math.cos(th) - Y * Math.sin(th)), Y - (cx * Math.sin(th) + Y * Math.cos(th)), 0);
      }
    };
    O.voir = (on) => {
      E.parts.carter?.traverse((m) => {
        if (!m.isMesh) return;
        m.userData.m0 ??= m.material;
        const cu = m.userData.m0 === mats.copper || m.userData.r == 'copper';
        m.material = on && !cu ? VER : m.userData.m0;
        m.castShadow = !on;
        m.renderOrder = on && !cu ? 2 : 0;
      });
    };
    O.ch = new THREE.Group();
    O.out = V(0.75, 1.25, 0.1);
    O.fin = () => {
      for (const x of [O.g, O.cr]) trash(x);
    };
    return O;
  }
  function bancPose(B, E, s) {
    if (s.en) return bancE(B, E, s);
    const cy = s.dt == 4 ? 1 : s.cy || 1,
      rot = s.dt >= 2,
      CR = Sim.crank(s),
      cf = cy > 1 && !rot ? s.cf | 0 : 0,
      two = !!cf,
      nb = cf == 3 ? 3 : 2,
      tl = two ? 0 : -(s.il || 0) * 0.1745,
      st = cf == 2 ? 0.42 : s.dt == 5 ? 0.25 : 0.34,
      rows = two ? Math.ceil(cy / nb) : cy,
      dz = 0.5 + (rows - 1) * st + (two ? 0.12 : 0),
      Z = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * st);
    const banks =
      cf == 3
        ? [0, -1, 1].map((sg, i) => ({
            a: -sg * 1.02,
            z: Z(rows)
              .slice(0, Math.floor((cy + 2 - i) / 3))
              .map((z) => z + sg * 0.05),
          }))
        : two
          ? [-1, 1].map((sg, i) => ({ a: -sg * (cf == 1 ? 0.46 : H), z: Z(i ? cy >> 1 : rows).map((z) => z + sg * 0.06) }))
          : [{ a: tl, z: Z(cy) }];
    const k = Math.min(0.92, 0.74 * (s.cc / 120) ** 0.13, 1.02 / (dz + 0.1)),
      X = -0.28 + (dz / 2 + 0.08) * k;
    const O = { k, E, L: [], V: [], g: new THREE.Group(), s, rot };
    O.g.position.set(X, BY - 0.36 * k, BZ + 0.24 * k);
    O.g.rotation.y = H;
    O.g.scale.setScalar(k);
    O.y0 = O.g.position.y;
    O.g.add(E);
    B.g.add(O.g);
    /* berceau à la hauteur du moteur */
    const cr = grp(B.g),
      yb = O.y0 + 0.07 * k,
      hb = Math.max(0.02, yb - 0.59);
    for (const x of [-0.34, 0.34]) {
      const xx = X + Math.sign(x) * Math.max(0.12, (dz / 2 - 0.06) * k);
      box(cr, 'body2', 0.07, hb, 0.62 * k + 0.1, T(xx, 0.59 + hb / 2, O.g.position.z), 0.015);
      for (const z of [-1, 1]) cyl(cr, 'rubber', 0.035, 0.03, T(xx, 0.59 + hb, O.g.position.z + z * 0.3 * k));
    }
    O.cr = bake(cr);
    /* pistons, bielles et vilebrequin : chaque cylindre à son tour */
    const mv = grp(E),
      n = cy,
      br = 0.115 + (0.075 * cl(Math.log(s.cc / cy / 40), 0, 2.6)) / 2.6 + 0.012,
      bo = br * 0.8,
      pg = bo - 0.014,
      r = 0.14,
      L = 0.41;
    let j = 0;
    if (!rot) {
      if (E.parts.piston) E.parts.piston.visible = false;
      if (E.parts.crank) E.parts.crank.visible = false;
      const cg = grp(mv, T(-0.12, 0.4, 0)),
        ax = grp(cg);
      O.ax = ax;
      vile(ax, s, CR, Z(rows), tl, -dz / 2 - 0.05, dz / 2 + 0.05, 0, 0);
      for (const b of banks) {
        const q = grp(mv, T(-0.12, 0.4, 0, 0, 0, b.a));
        for (const z of b.z) {
          const f = CR.fire[j],
            p = grp(q, T(0, 0, z)),
            pi = grp(p),
            rd = grp(p),
            fl = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), FEU.clone());
          j++;
          const gl = new THREE.Mesh(new THREE.CylinderGeometry(bo + 0.022, bo + 0.022, 0.52, 32, 1, true), VER);
          gl.position.y = 0.5;
          gl.renderOrder = 2;
          gl.visible = false;
          p.add(gl);
          O.V.push(gl);
          cyl(pi, 'pal', pg, 0.15, T(0, 0.075, 0), pg, 28);
          for (const y of [0.135, 0.108, 0.08]) cyl(pi, 'dark', pg + 0.005, 0.01, T(0, y, 0), pg + 0.005, 28);
          cyl(pi, 'steel', 0.03, pg * 1.7, T(0, 0.03, 0, H));
          box(rd, 'rod', 0.055, L - 0.08, 0.036, T(0, L / 2, 0), 0.01);
          cyl(rd, 'rod', 0.062, 0.042, T(0, 0, 0, H), 0.062, 20);
          cyl(rd, 'rod', 0.042, 0.046, T(0, L, 0, H), 0.042, 18);
          fl.scale.set(bo * 0.85, 0.05, bo * 0.85);
          fl.visible = false;
          p.add(fl);
          O.L.push({ pi, rd, fl, f, a: b.a });
        }
      }
      bake(mv);
    }
    O.tick = (th) => {
      E.tk?.(th);
      if (E.wheel) E.wheel.rotation.z = th;
      if (rot) {
        if (s.dt > 2) return;
        const P = E.parts.piston,
          a = th / 3;
        if (P) {
          const cx = -0.12,
            c = 0.93,
            ox = Math.cos(th) * 0.03,
            oy = Math.sin(th) * 0.03;
          P.rotation.z = a;
          P.position.set(cx - (cx * Math.cos(a) - c * Math.sin(a)) + ox, c - (cx * Math.sin(a) + c * Math.cos(a)) + oy, 0);
        }
        return;
      }
      O.ax.rotation.z = th;
      for (const q of O.L) {
        const u = th - q.f,
          px = -Math.sin(u) * r,
          py = Math.cos(u) * r,
          h = Math.sqrt(L * L - px * px);
        q.pi.position.y = py + h - 0.01;
        q.rd.position.set(px, py, 0);
        q.rd.rotation.z = Math.asin(px / L);
        const c = (((th - q.f) % CR.cyc) + CR.cyc) % CR.cyc,
          on = O.feu && c < 1.5;
        q.fl.visible = on;
        if (on) {
          q.fl.position.y = py + h + 0.15;
          q.fl.material.opacity = 0.95 * (1 - c / 1.5);
          q.fl.scale.y = 0.03 + c * 0.035;
        }
      }
    };
    O.voir = (on) => {
      if (!rot && E.parts.cyl) E.parts.cyl.visible = !on;
      for (const m of O.V) m.visible = on;
      for (const q of ['carter', 'cover', 'box', ...(rot ? ['cyl', 'head'] : [])])
        E.parts[q]?.traverse((m) => {
          if (!m.isMesh) return;
          m.userData.m0 ??= m.material;
          m.material = on ? VER : m.userData.m0;
          m.castShadow = !on;
          m.renderOrder = on ? 2 : 0;
        });
    };
    /* sortie d'échappement : on prolonge jusqu'à une cheminée évasée */
    const K = s.ke | 0,
      zo = Math.max(0.42, dz / 2 + 0.16),
      sp =
        K == 1 && !two
          ? V(-0.78, 0.36, 0)
          : K == 4 && !two
            ? V(-0.05, 1.0, zo + 0.02)
            : V(two ? -0.36 : -0.38, two ? 0.14 : 0.12, two ? dz / 2 + 0.16 : 0.44);
    O.g.updateMatrix();
    const p0 = sp.applyMatrix4(O.g.matrix),
      c = grp(B.g),
      xe = Math.max(0.98, p0.x + 0.22),
      er = 0.036 + 0.02 * k;
    pipe(
      c,
      'copper',
      [p0, V((p0.x + xe) / 2, p0.y, Math.max(p0.z, 0.3)), V(xe - 0.02, p0.y + 0.06, 0.32), V(xe + 0.06, 1.05, 0.2), V(xe + 0.08, 1.62, 0.12)],
      er,
    );
    cyl(c, 'chrome', er * 1.15, 0.34, T(xe + 0.08, 1.74, 0.115), er * 1.9, 26);
    tor(c, 'chrome', er * 1.88, 0.009, T(xe + 0.08, 1.91, 0.115, H));
    bar(c, 'dark', V(xe + 0.06, 1.2, 0.18), V(0.98, 1.2, -0.42), 0.014);
    O.ch = bake(c);
    O.out = V(xe + 0.08, 1.93, 0.115);
    O.mc = [];
    c.traverse((m) => {
      if (m.isMesh && m.userData.r == 'copper') {
        m.material = new THREE.MeshStandardMaterial({
          color: 0x8a5a3a,
          roughness: 0.42,
          metalness: 0.75,
          emissive: 0xff3a08,
          emissiveIntensity: 0,
          emissiveMap: CHAUD,
        });
        O.mc.push(m.material);
      }
    });
    O.fin = () => {
      for (const m of O.mc) m.dispose();
      for (const q of O.L) q.fl.material.dispose();
      for (const x of [O.g, O.cr, O.ch]) trash(x);
    };
    return O;
  }

  /* ---------- garage ---------- */
  function garage() {
    const scene = new THREE.Scene(),
      st = grp(scene),
      junk = grp(scene),
      rig = grp(scene);
    box(st, 'floor', 12, 0.3, 9, T(0, -0.15, 0), 0.05);
    box(st, 'wall', 12.2, 4.7, 0.2, T(-0.1, 2.05, -4.6), 0.03);
    box(st, 'wall', 0.2, 4.7, 9, T(-6.1, 2.05, 0), 0.03);
    box(st, 'dark', 0.08, 1.5, 2.4, T(-5.98, 2.1, 1.9), 0.02);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(st, 'glass', 0.05, 0.62, 0.7, T(-5.93, 1.76 + j * 0.68, 1.16 + i * 0.75), 0.01);
    // porte de garage en bois
    for (let i = 0; i < 8; i++) box(st, 'body', 0.4, 3.5, 0.08, T(2.2 + i * 0.42, 1.76, -4.46), 0.015);
    for (const y of [0.5, 2.95]) box(st, 'dark', 3.3, 0.13, 0.05, T(3.67, y, -4.4), 0.01);
    for (let i = 0; i < 4; i++) box(st, 'glass', 0.3, 0.5, 0.03, T(2.62 + i * 0.84 * 0.84, 2.45, -4.4), 0.01);
    cyl(st, 'metal', 0.04, 0.3, T(3.75, 1.3, -4.36));
    box(st, 'dark', 3.6, 0.16, 0.16, T(3.67, 3.62, -4.42), 0.02);
    // établi
    box(st, 'wood', 3.9, 0.14, 1.3, T(-3.3, 1.4, -3.7), 0.02);
    box(st, 'wood', 3.6, 0.08, 1.1, T(-3.3, 0.4, -3.7), 0.02);
    for (const x of [-5.1, -1.5]) for (const z of [-4.2, -3.2]) box(st, 'dark', 0.13, 1.35, 0.13, T(x, 0.68, z), 0.02);
    box(st, 'body', 0.9, 0.75, 0.95, T(-4.4, 0.95, -3.65), 0.03);
    for (let i = 0; i < 3; i++) {
      box(st, 'body', 0.8, 0.2, 0.05, T(-4.4, 1.18 - i * 0.23, -3.15), 0.02);
      box(st, 'metal', 0.3, 0.03, 0.05, T(-4.4, 1.2 - i * 0.23, -3.1), 0.01);
    }
    for (let i = 0; i < 3; i++) box(st, 'card', 0.46, 0.34, 0.6, T(-3 + i * 0.55, 0.61, -3.7, 0, i * 0.12), 0.01);
    box(st, 'body2', 0.34, 0.2, 0.3, T(-1.75, 1.57, -3.3), 0.04);
    box(st, 'body2', 0.1, 0.22, 0.36, T(-1.62, 1.75, -3.3), 0.03);
    box(st, 'body2', 0.1, 0.22, 0.36, T(-1.88, 1.75, -3.3), 0.03);
    bar(st, 'metal', V(-1.35, 1.62, -3.3), V(-1.6, 1.62, -3.3), 0.03);
    bar(st, 'metal', V(-1.36, 1.48, -3.3), V(-1.36, 1.76, -3.3), 0.018);
    box(st, 'wood', 3.4, 1.25, 0.06, T(-3.3, 2.45, -4.44), 0.01);
    for (let i = 0; i < 6; i++) {
      const x = -4.75 + i * 0.24,
        h = 0.34 + i * 0.07;
      box(st, 'metal', 0.06, h, 0.03, T(x, 2.75 - h / 2, -4.38), 0.008);
      tor(st, 'metal', 0.055, 0.02, T(x, 2.79, -4.38));
      tor(st, 'metal', 0.05, 0.018, T(x, 2.71 - h, -4.38));
    }
    for (let i = 0; i < 3; i++) {
      cyl(st, 'red', 0.045, 0.26, T(-3.1 + i * 0.2, 2.75, -4.36));
      cyl(st, 'metal', 0.016, 0.42, T(-3.1 + i * 0.2, 2.42, -4.36));
    }
    box(st, 'wood', 0.06, 0.62, 0.05, T(-2.25, 2.4, -4.36), 0.01);
    box(st, 'dark', 0.34, 0.13, 0.12, T(-2.25, 2.72, -4.36), 0.02);
    tor(st, 'dark', 0.24, 0.03, T(-1.95, 2.15, -4.38));
    box(st, 'dark', 1.1, 0.06, 0.7, T(-3.1, 1.5, -3.55), 0.01);
    // bureau : carnet, lampe, chaise
    const dk = grp(scene, T(4.5, 0, 3.55));
    box(dk, 'wood', 2.1, 0.1, 1.05, T(0, 1.42, 0), 0.02);
    for (const x of [-0.95, 0.95]) for (const z of [-0.42, 0.42]) box(dk, 'dark', 0.08, 1.4, 0.08, T(x, 0.7, z), 0.01);
    box(dk, 'body', 0.6, 0.5, 0.9, T(0.62, 1.1, 0), 0.03);
    box(dk, 'leather', 0.62, 0.06, 0.46, T(-0.35, 1.5, 0.05, 0, 0.12), 0.01);
    box(dk, 'paper', 0.58, 0.02, 0.42, T(-0.35, 1.54, 0.05, 0, 0.12), 0.004);
    box(dk, 'paper', 0.4, 0.012, 0.3, T(0.3, 1.48, -0.2, 0, -0.3), 0.003);
    cyl(dk, 'body2', 0.13, 0.05, T(0.75, 1.5, -0.25));
    bar(dk, 'metal', V(0.75, 1.5, -0.25), V(0.6, 2.1, -0.2), 0.02);
    cyl(dk, 'body2', 0.2, 0.16, T(0.5, 2.12, -0.14, 0, 0, 0.5), 0.07);
    box(dk, 'dark', 0.34, 0.3, 0.26, T(-0.8, 1.62, -0.3), 0.03);
    cyl(dk, 'paper', 0.09, 0.02, T(-0.8, 1.65, -0.165, H));
    box(dk, 'wood', 0.6, 0.07, 0.6, T(-0.3, 0.85, 0.95), 0.02);
    for (const x of [-0.55, -0.05]) for (const z of [0.72, 1.18]) box(dk, 'wood', 0.06, 0.85, 0.06, T(x, 0.42, z), 0.01);
    box(dk, 'wood', 0.6, 0.8, 0.06, T(-0.3, 1.3, 1.22), 0.02);
    // passage vers l'usine
    const pass = grp(scene, T(5.75, 0, -1.7));
    for (const z of [-1, 1]) box(pass, 'body2', 0.22, 3.6, 0.22, T(0, 1.8, z), 0.03);
    box(pass, 'body2', 0.22, 0.4, 2.2, T(0, 3.75, 0), 0.04);
    box(pass, 'white', 0.04, 0.28, 1.7, T(-0.13, 3.75, 0), 0.008);
    for (let i = 0; i < 3; i++) for (const z of [-1, 1]) bar(pass, 'body2', V(-1.3 + i * 0.4, 0.02, z * 0.3), V(-1.05 + i * 0.4, 0.02, 0), 0.035);
    box(st, 'wood', 0.85, 0.07, 2.1, T(-5.4, 2.63, -2.05), 0.015);
    const cups = new THREE.Group();
    scene.add(cups);
    // tableau des commandes
    box(st, 'wood', 1.7, 1.15, 0.07, T(0.35, 2.15, -4.44), 0.015);
    box(st, 'card', 1.54, 1, 0.03, T(0.35, 2.15, -4.4), 0.005);
    for (const [x, y, w, h, a] of [
      [-0.15, 2.35, 0.4, 0.5, 0.05],
      [0.4, 2.3, 0.42, 0.56, -0.04],
      [0.85, 2.4, 0.32, 0.42, 0.08],
      [0.0, 1.85, 0.36, 0.3, -0.09],
      [0.72, 1.85, 0.44, 0.32, 0.03],
    ]) {
      box(st, 'paper', w, h, 0.01, T(x, y, -4.375, 0, 0, a), 0.002);
      cyl(st, 'red', 0.018, 0.03, T(x, y + h / 2 - 0.05, -4.36, H));
    }
    for (const z of [-3, -1.1]) for (const x of [-5.75, -5.05]) box(st, 'dark', 0.07, 2.6, 0.07, T(x, 1.3, z), 0.01);
    for (const y of [0.35, 1.15, 1.95]) box(st, 'wood', 0.8, 0.06, 2, T(-5.4, y, -2.05), 0.01);
    for (let i = 0; i < 9; i++)
      box(
        st,
        i % 4 == 2 ? 'red' : 'card',
        0.55,
        0.3 + rnd() * 0.25,
        0.42,
        T(-5.4, 0.56 + 0.8 * ((i / 3) | 0), -2.75 + (i % 3) * 0.65, 0, rnd() * 0.2 - 0.1),
        0.012,
      );
    const gommes = grp(scene);
    for (let i = 0; i < 4; i++) tor(gommes, 'rubber', 0.42, 0.13, T(-5.2, 0.14 + i * 0.25, 0.1, H));
    for (const [x, z, r] of [
      [-5.3, 3.8, 'body'],
      [-4.6, 4, 'red'],
    ]) {
      cyl(st, r, 0.34, 1, T(x, 0.5, z));
      for (const y of [0.03, 0.35, 0.67, 0.98]) tor(st, r, 0.34, 0.025, T(x, y, z, H));
      cyl(st, 'dark', 0.06, 0.04, T(x + 0.15, 1.01, z));
    }
    bar(st, 'dark', V(-4.75, 3.9, -2.9), V(-4.75, 3.6, -2.9), 0.015);
    bar(st, 'dark', V(-4.75, 3.9, -2.9), V(-4.75, 3.2, -4.5), 0.02);
    cyl(st, 'body2', 0.38, 0.28, T(-4.75, 3.48, -2.9), 0.1);
    cyl(st, 'lamp', 0.13, 0.08, T(-4.75, 3.35, -2.9));
    // bazar à déblayer
    for (let i = 0; i < 9; i++)
      box(
        junk,
        i % 3 ? 'card' : 'wood',
        0.5 + rnd() * 0.3,
        0.35 + rnd() * 0.3,
        0.5 + rnd() * 0.2,
        T(4.1 + rnd() * 1.4, 0.25 + (i > 5 ? 0.55 : 0), -3.4 + (i % 6) * 0.55, 0, rnd()),
        0.015,
      );
    for (let i = 0; i < 7; i++)
      bar(junk, i % 2 ? 'metal' : 'dark', V(3 + i * 0.16, 0.05 + i * 0.03, -3.9), V(2.6 + i * 0.3, 0.06 + i * 0.02, -1.9 + rnd()), 0.045);
    tor(junk, 'rubber', 0.45, 0.13, T(3.5, 0.14, 0.3, H));
    tor(junk, 'metal', 0.5, 0.03, T(3.3, 0.5, -3.9, 0.25));
    box(junk, 'red', 0.9, 0.5, 0.6, T(4.9, 0.3, 1.2, 0, 0.5, 0.12), 0.04);
    cyl(junk, 'body', 0.3, 0.8, T(5.3, 0.3, 2.2, H, 0, 0.4));
    // tour et poste à souder de l'atelier
    const at2 = grp(scene, T(-5.05, 0, 2.1, 0, H, 0));
    box(at2, 'body', 2.7, 0.85, 0.75, T(0, 0.43, 0), 0.05);
    box(at2, 'metal', 2.6, 0.12, 0.48, T(0, 0.93, 0), 0.02);
    box(at2, 'body', 0.72, 0.72, 0.7, T(-0.98, 1.33, 0), 0.06);
    cyl(at2, 'dark', 0.07, 0.05, T(-1.1, 1.45, 0.37, H));
    cyl(at2, 'red', 0.05, 0.05, T(-0.85, 1.45, 0.37, H));
    box(at2, 'dark', 0.36, 0.2, 0.48, T(0.2, 1.08, 0.05), 0.02);
    box(at2, 'metal', 0.12, 0.12, 0.3, T(0.2, 1.24, 0.08), 0.01);
    tor(at2, 'metal', 0.13, 0.018, T(0.2, 0.98, 0.36));
    box(at2, 'body', 0.38, 0.48, 0.38, T(1.02, 1.2, 0), 0.05);
    bar(at2, 'metal', V(0.35, 1.38, 0), V(0.9, 1.38, 0), 0.05);
    tor(at2, 'metal', 0.15, 0.02, T(1.27, 1.28, 0, 0, H));
    const chuck = grp(at2, T(-0.55, 1.38, 0));
    cyl(chuck, 'metal', 0.23, 0.17, T(0, 0, 0, 0, 0, H));
    for (let i = 0; i < 3; i++) box(chuck, 'dark', 0.12, 0.14, 0.1, T(0.12, Math.cos(i * 2.094) * 0.13, Math.sin(i * 2.094) * 0.13, i * 2.094), 0.01);
    cyl(chuck, 'copper', 0.07, 0.7, T(0.42, 0, 0, 0, 0, H));
    for (const [x, c] of [
      [0.9, 'red'],
      [1.2, 'body'],
    ]) {
      cyl(at2, c, 0.13, 1.15, T(x + 0.75, 0.6, 0.1));
      ball(at2, c, x + 0.75, 1.18, 0.1, 0.13, 0.1, 0.13);
      cyl(at2, 'metal', 0.035, 0.12, T(x + 0.75, 1.33, 0.1));
    }
    const at4 = grp(scene, T(1.1, 0, -3.7));
    cyl(at4, 'body', 0.5, 0.95, T(0, 0.5, 0));
    tor(at4, 'dark', 0.51, 0.035, T(0, 0.12, 0, H));
    tor(at4, 'dark', 0.51, 0.035, T(0, 0.9, 0, H));
    cyl(at4, 'dark', 0.44, 0.1, T(0, 1.0, 0), 0.36);
    cyl(at4, 'hot', 0.25, 0.03, T(0, 1.06, 0));
    cyl(at4, 'dark', 0.09, 1.9, T(0.42, 1.6, -0.4));
    box(at4, 'wood', 0.8, 0.5, 0.6, T(1.0, 0.25, 0.15), 0.02);
    box(at4, 'raw', 0.5, 0.1, 0.3, T(1.0, 0.56, 0.15), 0.02);
    for (let i = 0; i < 3; i++) box(at4, 'raw', 0.16, 0.08, 0.4, T(0.82 + i * 0.18, 0.67, 0.15), 0.015);
    bar(at4, 'metal', V(0.1, 1.15, 0.2), V(0.75, 1.7, 0.55), 0.02);
    /* les aléseuses : la petite à colonne, la grande couchée. Un bloc attend dessous, déjà percé */
    const bloc9 = (g, x, y, z, n, k) => {
      box(g, 'crk', (0.16 + n * 0.17) * k, 0.34 * k, 0.32 * k, T(x, y, z), 0.02);
      for (let i = 0; i < n; i++) {
        cyl(g, 'chrome', 0.066 * k, 0.004, T(x + (i - (n - 1) / 2) * 0.17 * k, y + 0.172 * k, z), 0.066 * k, 22);
        cyl(g, 'dark', 0.055 * k, 0.006, T(x + (i - (n - 1) / 2) * 0.17 * k, y + 0.173 * k, z), 0.055 * k, 22);
      }
      for (const o of [-1, 1]) box(g, 'crk', (0.2 + n * 0.17) * k, 0.05 * k, 0.05 * k, T(x, y - 0.14 * k, z + o * 0.17 * k), 0.01);
    };
    const at6 = grp(scene, T(-5.2, 0, -0.12, 0, H, 0));
    box(at6, 'body', 1.05, 0.16, 0.95, T(0, 0.08, 0), 0.03);
    box(at6, 'body', 0.5, 2.0, 0.42, T(0, 1.05, -0.27), 0.05);
    box(at6, 'body', 0.74, 0.5, 0.62, T(0, 0.42, 0.1), 0.04);
    box(at6, 'metal', 1.0, 0.07, 0.6, T(0, 0.7, 0.14), 0.01);
    for (const o of [-0.17, 0, 0.17]) box(at6, 'dark', 0.98, 0.012, 0.03, T(0, 0.737, 0.14 + o), 0.002);
    bloc9(at6, 0, 0.92, 0.14, 2, 1.05);
    box(at6, 'body', 0.44, 0.5, 0.6, T(0, 1.75, 0.06), 0.06);
    box(at6, 'dark', 0.36, 0.22, 0.02, T(0, 1.85, 0.365), 0.01);
    cyl(at6, 'red', 0.03, 0.03, T(0.11, 1.86, 0.385, H));
    cyl(at6, 'lampv', 0.022, 0.02, T(-0.1, 1.86, 0.38, H));
    cyl(at6, 'metal', 0.1, 0.16, T(-0.09, 1.43, 0.14));
    cyl(at6, 'dark', 0.3, 0.12, T(0, 2.08, -0.1));
    for (const [x, y] of [
      [0.3, 1.6],
      [0.42, 0.55],
    ]) {
      tor(at6, 'metal', 0.13, 0.014, T(x, y, 0.28, 0, H));
      for (let i = 0; i < 3; i++) bar(at6, 'metal', V(x, y, 0.28), V(x, y + Math.cos(i * 2.094) * 0.13, 0.28 + Math.sin(i * 2.094) * 0.13), 0.009);
    }
    for (let i = 0; i < 9; i++) box(at6, 'raw', 0.035, 0.012, 0.02, T(-0.3 + i * 0.08, 0.745, 0.4 + (i % 3) * 0.015, 0, i), 0.002);
    const foret1 = grp(at6, T(-0.09, 0, 0.14));
    cyl(foret1, 'chrome', 0.05, 0.34, T(0, 1.22, 0));
    box(foret1, 'gold', 0.115, 0.03, 0.03, T(0, 1.09, 0), 0.003);
    const at7 = grp(scene, T(-5.15, 0, -0.12, 0, H, 0));
    box(at7, 'body2', 1.62, 0.36, 1.05, T(0, 0.18, 0), 0.04);
    for (const o of [-0.3, 0.3]) box(at7, 'metal', 1.56, 0.05, 0.1, T(0, 0.385, 0.1 + o), 0.008);
    box(at7, 'body2', 0.52, 1.9, 0.62, T(-0.52, 1.3, -0.12), 0.06);
    box(at7, 'dark', 0.4, 0.3, 0.02, T(-0.52, 1.95, 0.2), 0.01);
    for (let i = 0; i < 3; i++) box(at7, i == 1 ? 'lampv' : 'lamp', 0.05, 0.03, 0.012, T(-0.62 + i * 0.1, 1.98, 0.213), 0.003);
    box(at7, 'body', 0.5, 0.56, 0.66, T(-0.4, 1.12, 0.12), 0.06);
    cyl(at7, 'metal', 0.2, 0.12, T(-0.1, 1.12, 0.12, 0, 0, H), 0.2, 30);
    box(at7, 'metal', 0.72, 0.08, 0.74, T(0.42, 0.5, 0.1), 0.01);
    {
      const b = grp(at7, T(0.44, 0.98, 0.1, 0, 0, H));
      bloc9(b, 0.0, 0, 0, 4, 1.05);
    }
    for (const o of [-1, 1]) {
      box(at7, 'dark', 0.07, 0.5, 0.07, T(0.72, 0.78, 0.1 + o * 0.3), 0.01);
      cyl(at7, 'steel', 0.025, 0.1, T(0.72, 1.06, 0.1 + o * 0.3));
    }
    tor(at7, 'chrome', 0.17, 0.016, T(-0.2, 0.62, 0.5));
    for (let i = 0; i < 4; i++) bar(at7, 'chrome', V(-0.2, 0.62, 0.5), V(-0.2 + Math.cos(i * H) * 0.17, 0.62 + Math.sin(i * H) * 0.17, 0.5), 0.01);
    pipe(at7, 'dark', [V(-0.52, 2.2, -0.3), V(-0.52, 2.36, -0.48), V(-0.5, 2.4, -0.78)], 0.025);
    cyl(at7, 'red', 0.13, 0.5, T(0.68, 0.62, -0.36));
    tor(at7, 'metal', 0.13, 0.012, T(0.68, 0.86, -0.36, H));
    const foret2 = grp(at7, T(0, 1.12, 0.12));
    cyl(foret2, 'chrome', 0.055, 0.42, T(0.16, 0, 0, 0, 0, H));
    box(foret2, 'gold', 0.035, 0.15, 0.035, T(0.3, 0, 0), 0.003);
    for (let i = 0; i < 4; i++) box(foret2, 'dark', 0.06, 0.07, 0.07, T(-0.03, Math.cos(i * H) * 0.13, Math.sin(i * H) * 0.13, i * H), 0.006);
    // banc moteur
    const banc = bancModel(grp(rig, T(3.5, 0, -2.6)));
    bake(scene);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-H), std({ roughness: 1 }));
    ground.position.y = -0.31;
    ground.receiveShadow = true;
    scene.add(ground);
    const sun = light(scene, 9, 2048);
    sun.position.set(5, 11, 7.5);
    const hemi = new THREE.HemisphereLight(),
      spot = new THREE.SpotLight(0xffc57a, 18, 9, 1, 0.6, 1.6);
    spot.position.set(-4.75, 3.3, -2.7);
    spot.target.position.set(-3.2, 1.2, -3.2);
    const dsk = new THREE.PointLight(0xffb765, 0, 9, 1.5);
    dsk.position.set(3.4, 3.1, 1.2);
    scene.add(dsk);
    scene.add(hemi, spot, spot.target);
    scene.background = new THREE.Color();
    scene.fog = new THREE.Fog(0, 46, 130);
    const q = new THREE.Color(),
      lc = (o, a, b, k) => o.set(a).lerp(q.set(b), k);
    blob(scene, -3.3, -3.6, 5, 2.4);
    blob(scene, -5.4, -2, 1.8, 3);
    blob(scene, -5.2, 0.1, 1.7, 1.7);
    const vb = blob(scene, -1.1, 1.5, 4.2, 1.7, 0.5);
    vb.rotation.y = 0.42;
    const pan = [[0, -5.9, 2.1, 1.91, 2.2, 1.3, 3, 2]];
    for (let i = 0; i < 4; i++) pan.push([1, 2.62 + i * 0.7056, 2.45, -4.37, 0.3, 0.5, 1, 1, 0.5]);
    scene.add(shafts(pan));
    const dn = 130,
      dp = new Float32Array(dn * 3);
    for (let i = 0; i < dn; i++) dp.set([-5.8 + Math.random() * 5.5, Math.random() * 2.8, 0.2 + Math.random() * 3.6], i * 3);
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(
      dg,
      new THREE.PointsMaterial({
        color: 0xffe9c4,
        size: 0.025,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(dust);
    // post-it sur le mur, derrière l'établi
    const pins = new THREE.Group();
    scene.add(pins);
    const COL = ['#f7e06a', '#f5c95b', '#f2a8a0', '#bfe08a', '#a8d5e8'];
    const setPins = (L) => {
      while (pins.children.length) {
        const m = pins.children[0];
        m.geometry.dispose();
        m.material.map.dispose();
        m.material.dispose();
        pins.remove(m);
      }
      L.slice(0, 7).forEach((q, i) => {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = COL[i % 5];
        g.fillRect(0, 0, 256, 256);
        const sh = g.createLinearGradient(0, 0, 0, 256);
        sh.addColorStop(0, 'rgba(0,0,0,.16)');
        sh.addColorStop(0.16, 'rgba(0,0,0,0)');
        sh.addColorStop(1, 'rgba(255,255,255,.18)');
        g.fillStyle = sh;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#23304f';
        g.font = '700 50px Caveat, "Segoe Print", cursive';
        g.fillText(q.n, 14, 58, 230);
        g.font = '600 40px Caveat, "Segoe Print", cursive';
        q.l.slice(0, 4).forEach((t, j) => g.fillText(t, 14, 106 + j * 42, 230));
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        const pg = new THREE.PlaneGeometry(0.44, 0.44, 1, 5),
          pp = pg.attributes.position;
        for (let k = 0; k < pp.count; k++) {
          const u = 0.5 - pp.getY(k) / 0.44;
          pp.setZ(k, u * u * 0.05);
        }
        pg.computeVertexNormals();
        const m = new THREE.Mesh(pg, std({ map: t, roughness: 0.95 }));
        m.position.set(-4.35 + i * 0.47, 1.86 + (i % 2) * 0.05, -4.33);
        m.rotation.z = (((i * 37) % 11) - 5) * 0.018;
        m.castShadow = m.receiveShadow = true;
        m.userData.pin = i;
        pins.add(m);
      });
    };
    blob(scene, 1.1, -3.7, 1.8, 1.6).name = 'b4';
    rig.position.set(0.9, 0, 3.4);
    blob(scene, 4.5, 3.6, 2.6, 1.6);
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    return {
      scene,
      sun,
      junk,
      rig,
      banc,
      pass,
      cups,
      setCups(n) {
        while (cups.children.length) trash(cups.children[0]);
        for (let i = 0; i < Math.min(8, n); i++) {
          const g = grp(cups, T(-5.4 + (i % 2) * 0.3 - 0.12, 2.67, -2.9 + (i >> 1) * 0.55));
          box(g, 'dark', 0.17, 0.1, 0.17, T(0, 0.05, 0), 0.01);
          cyl(g, 'gold', 0.025, 0.14, T(0, 0.17, 0));
          cyl(g, 'gold', 0.05, 0.18, T(0, 0.32, 0), 0.115);
          for (const k of [-1, 1]) tor(g, 'gold', 0.055, 0.012, T(k * 0.12, 0.34, 0));
          bake(g);
        }
      },
      at2,
      at4,
      at6,
      at7,
      gommes,
      chuck,
      pins,
      setPins,
      vb,
      tick(dt, t) {
        const p = dg.attributes.position;
        for (let i = 0; i < dn; i++) {
          p.array[i * 3] += Math.sin(t * 0.3 + i) * 0.0006;
          p.array[i * 3 + 1] += 0.0009 * Math.sin(t * 0.2 + i * 2) - 0.0004;
          if (p.array[i * 3 + 1] < 0) p.array[i * 3 + 1] = 2.7;
        }
        p.needsUpdate = true;
        chuck.rotation.x += dt * 5;
        if (at6.visible) foret1.rotation.y += dt * 7;
        if (at7.visible) foret2.rotation.x += dt * 5;
      },
      look(k, n = 0) {
        const lp = (a, b) => a + (b - a) * k;
        lc(scene.background, 0x1c1813, 0x9fb0b4, k);
        scene.fog.color.copy(scene.background);
        ground.material.color.copy(scene.background);
        lc(sun.color, 0xffbf85, 0xfff4e6, k);
        sun.intensity = lp(2.7, 3.3);
        lc(hemi.color, 0xa9b4bd, 0xe2eef4, k);
        lc(hemi.groundColor, 0x57432f, 0x808080, k);
        hemi.intensity = lp(1.1, 0.95);
        spot.intensity = lp(18, 3);
        for (const m in mats) mats[m].envMapIntensity = lp(0.4, 0.6);
        shine(lp(1, 0.72) * (1 - n));
        if (n > 0) {
          scene.background.lerp(q.set(0x0a0d14), n * 0.8);
          scene.fog.color.copy(scene.background);
          ground.material.color.copy(scene.background);
          sun.color.lerp(q.set(0x7f9fd8), n);
          sun.intensity *= 1 - n * 0.82;
          hemi.intensity *= 1 - n * 0.5;
          spot.intensity = spot.intensity * (1 + n) + 14 * n;
          dsk.intensity = n * 16;
        } else dsk.intensity = 0;
        mats.glass.emissiveIntensity = 0.4 * (1 - n) + 0.02;
        return lp(1.3, 1.02);
      },
    };
  }
  /* soleil par les fenêtres : [mur (0 gauche, 1 fond), x, y, z, largeur, hauteur, carreaux] → voiles + tache au sol, une seule direction, un seul appel de dessin */
  const SUN = { u: { k: { value: 0 }, wet: { value: 0 } }, m: null },
    shine = (k) => {
      SUN.u.k.value = k * (1 - 0.85 * SUN.u.wet.value);
    };
  function shafts(L, a = 1) {
    const P = [],
      N = [],
      U = [],
      C = [],
      I = [],
      dx = 0.74,
      dy = -0.6,
      dz = 0.56;
    let wt0 = 1;
    const quad = (p, uv, c, f) => {
      const n = P.length / 3,
        A = V(...p[1]).sub(V(...p[0])),
        B = V(...p[2]).sub(V(...p[0]));
      A.cross(B).normalize();
      p.forEach((q, i) => {
        P.push(...q);
        N.push(A.x, A.y, A.z);
        U.push(...uv[i]);
        C.push(c[0], c[1], f, a * wt0);
      });
      I.push(n, n + 1, n + 2, n, n + 2, n + 3);
    };
    for (const [ax, x, y, z, W, Hh, nx, ny, wt = 1] of L) {
      wt0 = wt;
      const at = (u, v) => (ax ? [x + (u - 0.5) * W, y + (v - 0.5) * Hh, z] : [x, y + (v - 0.5) * Hh, z + (u - 0.5) * W]),
        fl = (p, h = 0.02) => {
          const t = (p[1] - h) / -dy;
          return [p[0] + dx * t, h, p[2] + dz * t];
        },
        ns = ny * 2,
        nv = nx * 2;
      for (let i = 0; i < ns; i++) {
        const v = (i + 0.5) / ns,
          a0 = at(0, v),
          a1 = at(1, v);
        quad(
          [a0, a1, fl(a1), fl(a0)],
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          [nx, 1 / ns],
          0,
        );
      }
      for (let i = 0; i < nv; i++) {
        const u = (i + 0.5) / nv,
          a0 = at(u, 0),
          a1 = at(u, 1);
        quad(
          [a0, a1, fl(a1), fl(a0)],
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
          [ny, 1 / nv],
          0,
        );
      }
      quad(
        [fl(at(0, 0), 0.016), fl(at(1, 0), 0.016), fl(at(1, 1), 0.016), fl(at(0, 1), 0.016)],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        [nx, ny],
        1,
      );
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('sh', new THREE.Float32BufferAttribute(C, 4));
    g.setIndex(I);
    SUN.m ??= new THREE.ShaderMaterial({
      uniforms: SUN.u,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader:
        'attribute vec4 sh;varying vec4 s;varying vec2 q;varying vec3 n,e;void main(){s=sh;q=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);e=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `uniform float k;varying vec4 s;varying vec2 q;varying vec3 n,e;
float bar(float x,float c,float w){float f=abs(fract(x*c)-.5)*2.;return 1.-smoothstep(1.-w*1.7,1.-w*.3,f);}
void main(){float a;if(s.z>.5)a=.34*bar(q.x,s.x,.22)*bar(q.y,s.y,.2);else{float d=q.y;a=.5*s.y*bar(q.x,s.x,.24+d*.34)*mix(1.,.28,smoothstep(0.,1.,d))*smoothstep(.04,.42,abs(dot(normalize(n),normalize(e))));}
gl_FragColor=vec4(vec3(1.,.87,.66)*a*k*s.w,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    });
    const m = new THREE.Mesh(g, SUN.m);
    m.renderOrder = 3;
    m.name = 'soleil';
    return m;
  }
  function blob(scene, x, z, w, d, k = 0.55) {
    blob.t ??= (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d'),
        q = g.createRadialGradient(64, 64, 8, 64, 64, 64);
      q.addColorStop(0, 'rgba(0,0,0,1)');
      q.addColorStop(0.6, 'rgba(0,0,0,.55)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d).rotateX(-H),
      new THREE.MeshBasicMaterial({ map: blob.t, transparent: true, opacity: k, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    m.position.set(x, 0.012, z);
    m.renderOrder = 1;
    scene.add(m);
    return m;
  }
  function light(scene, r, size) {
    const s = new THREE.DirectionalLight(0xffffff, 3);
    s.castShadow = true;
    s.shadow.mapSize.set(size, size);
    Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 });
    s.shadow.normalBias = 0.03;
    scene.add(s, s.target);
    return s;
  }

  return {
    fabrique,
    recoit,
    chaud,
    freinV,
    poignees,
    sonde,
    baie,
    numero,
    dent,
    DLT,
    dossard,
    bancPose,
    shafts,
    shine,
    SUN,
    panneau,
    accueil,
    proc,
    UT,
    stored,
    annexe,
    V,
    T,
    put,
    bake,
    trash,
    state,
    mats,
    grp,
    box,
    cyl,
    bar,
    tor,
    sph,
    ball,
    pipe,
    engine,
    vehicle,
    repeau,
    peauF,
    suit,
    dedans9,
    bloc9,
    tint,
    xray,
    wx,
    lay,
    ghost,
    worker,
    hero,
    stride,
    folk,
    rolling,
    person,
    boite,
    chiffres,
    teinte: () => LTS,
    presse,
    valise,
    plaque,
    borne,
    pont,
    porteur,
    tableE,
    PONT,
    compresseur,
    finish,
    TK: {},
    blend,
    cap,
    paint,
    paintVehicle,
    garage,
    light,
    blob,
    PX,
    merge,
    std,
    px,
    N1,
    N2,
    N3,
    NT,
    mix,
    cl,
    hex,
    rnd,
    setOwn(v) {
      OWN = v;
    },
  };
})();
