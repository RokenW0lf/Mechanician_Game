/* Création : la carrosserie de voiture que le joueur dessine lui-même. Tout part d'une liste de nombres (le texte « atl » du véhicule).
   Ce fichier ne connaît ni la page ni le jeu : il rend des surfaces, des points à tirer, et ce que la forme mesure.
   Unités : mètres. x vers l'avant, y vers le haut, z sur le côté. */
const Crea = (() => {
  const mix = (a, b, t) => a + (b - a) * t,
    cl = (v, a, b) => Math.min(b, Math.max(a, v)),
    lis = (a, b, v) => ((v = cl((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v)),
    TAU = Math.PI * 2;

  /* une ligne brisée dont chaque coin s'arrondit selon sa propre dureté k (0 rond, 1 vif) */
  function ligne(P) {
    const S = [];
    let p = P[0];
    for (let i = 1; i < P.length - 1; i++) {
      const f = 0.5 * (1 - (P[i][2] ?? 0)),
        a = [mix(P[i][0], P[i - 1][0], f), mix(P[i][1], P[i - 1][1], f)],
        b = [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)];
      S.push([p, null, a], [a, P[i], b]);
      p = b;
    }
    S.push([p, null, P[P.length - 1]]);
    return (x) => {
      if (x <= P[0][0]) return P[0][1];
      for (const [a, c, b] of S) {
        if (x > b[0]) continue;
        const L = b[0] - a[0];
        if (L < 1e-6) return b[1];
        if (!c) return mix(a[1], b[1], (x - a[0]) / L);
        const q = a[0] - 2 * c[0] + b[0],
          m = c[0] - a[0];
        const t = Math.abs(q) < 1e-7 ? (x - a[0]) / L : (-m + Math.sqrt(Math.max(0, m * m + q * (x - a[0])))) / q;
        return (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1];
      }
      return P[P.length - 1][1];
    };
  }

  /* ---- la forme, sous forme de fonctions ---- */
  function forme(p) {
    const xA = p.e / 2,
      xB = -p.e / 2,
      xf = xA + p.pf,
      xr = xB - p.pa,
      L = xf - xr,
      w = p.W / 2,
      Ra = p.R * (1 + p.jeu),
      Rb = p.Rb * (1 + p.jeu);
    /* la longueur de tôle qu'on peut plier devant et derrière les roues. Les arrondis s'y tiennent */
    const sAv = Math.max(0.12, Math.min(0.7, p.pf - Ra - 0.02)),
      sAr = Math.max(0.12, Math.min(0.7, p.pa - Rb - 0.02));
    p = { ...p };
    for (const [k, l] of [
      ['rAv', sAv],
      ['vAv', sAv],
      ['rAr', sAr],
      ['vAr', sAr],
    ])
      p[k] = Math.min(p[k], l * 1.05);
    /* de combien la face recule : jamais plus que la tôle ne peut se plier, sinon elle se retournerait sur elle-même */
    const recul = (a, l) => (a <= 0 ? a : a / Math.pow(1 + Math.pow(a / (l * 0.56), 3), 1 / 3));
    const x0 = p.x0;
    /* la lunette s'arrête avant l'arrondi du coffre et avant le creux de la face arrière */
    const x3 = Math.max(p.x3, xr + 0.04 + Math.max(0, p.vAr * 0.7 + Math.max(0, recul(p.cAr * 0.5 - p.iAr * (0.6 - p.ht), sAr))));
    p.x2 = Math.max(p.x2, x3 + 0.06);
    const haut = ligne([
      [xr, p.ht],
      [Math.min(xr + 0.22, x3 - 0.02), p.ht, p.kt],
      [Math.min(mix(xr, x0, 0.42), x3 + 0.4), p.hd, p.kd],
      [x0, p.hb, p.kb],
      [mix(x0, xf, 0.55), p.hc, p.kc],
      [xf, p.hn],
    ]);
    const larg = ligne([
      [xr, w * p.wt],
      [xB, w * p.wr, p.kwr],
      [0, w * p.wp, p.kwp],
      [xA, w * p.wa, p.kwa],
      [xf, w * p.wn],
    ]);
    const rond = (d, r) => (d >= r ? 0 : r * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2))));
    const arc = (x) => {
      for (const [c, R, r0] of [
        [xA, Ra, p.R],
        [xB, Rb, p.Rb],
      ]) {
        const d = Math.abs(x - c);
        if (d < R) return r0 + Math.pow(Math.max(0, Math.pow(R, p.arcn) - Math.pow(d, p.arcn)), 1 / p.arcn);
      }
      return -1;
    };
    const SEC = new Map(),
      sec = (x) => {
        let s = SEC.get(x);
        if (!s) SEC.set(x, (s = sec9(x)));
        return s;
      };
    const sec9 = (x) => {
      const dA = xf - x,
        dR = x - xr,
        iz = rond(dA, p.rAv) + rond(dR, p.rAr),
        ih = rond(dA, p.vAv) + rond(dR, p.vAr),
        b0 = p.gs + lis(0.5, 0, dA) * p.rmAv + lis(0.6, 0, dR) * p.rmAr + Math.min(0.04, ih * 0.6),
        yT = haut(x) - ih,
        W = Math.max(0.1, larg(x) - iz),
        aile = p.ailA * Math.exp(-(((x - xA) / 0.42) ** 2)) + p.ailR * Math.exp(-(((x - xB) / 0.5) ** 2)),
        fin = lis(0.02, 0.35, Math.min(dA, dR)),
        yS = Math.max(b0 + 0.12, yT - p.bom + aile * fin),
        r = cl(p.ep * (1 - p.kS * 0.94), 0.006, (yS - b0) * 0.4),
        yM = mix(b0, yS, p.hv),
        a = arc(x);
      const bas = ligne([
        [b0, W - p.tl * fin - 0.01],
        [yM, W, p.kM],
        [yS, W - p.th],
      ]);
      const f = (x - xB) / p.e,
        s = { x, b0, yT, W, yS, r, yM, yb: Math.max(a, b0), bas, aile, fin, c1: mix(p.l1r, p.l1a, f), c2: mix(p.l2r, p.l2a, f) };
      s.zS = cote(s, yS);
      return s;
    };
    const arete = (u, b, k) => {
      const t = 1 - Math.abs(u) / b;
      return t <= 0 ? 0 : mix(t * t * (3 - 2 * t), t * t, k);
    };
    const cote = (s, y) => {
      let z = s.bas(y),
        x = s.x,
        g = 0;
      for (const [c, R, r0] of [
        [xA, Ra, p.R],
        [xB, Rb, p.Rb],
      ]) {
        const d = Math.hypot(x - c, y - r0) - R;
        if (d < p.evl) g = Math.max(g, lis(1, 0, Math.max(0, d) / p.evl));
      }
      z += g * p.ev * s.fin;
      const fx = lis(xr + 0.1, xr + 0.6, x) * lis(xf - 0.1, xf - 0.7, x);
      z += p.l1d * arete(y - s.c1, 0.15, p.l1k) * fx;
      z += p.l2d * arete(y - s.c2, 0.13, p.l2k) * lis(xB + Rb - 0.05, xB + Rb + 0.25, x) * lis(xA - Ra + 0.05, xA - Ra - 0.25, x);
      if (p.cav) {
        const t = cl((y - s.c2) / Math.max(0.05, s.c1 - s.c2), 0, 1);
        z -= p.cav * Math.sin(Math.PI * t) * lis(xA - Ra, xA - Ra - 0.5, x) * lis(xB + Rb - 0.1, xB + Rb + 0.35, x);
      }
      return Math.max(0.05, z);
    };
    const dessus = (s, z) => {
      const u = Math.min(1, Math.abs(z) / s.zS);
      let y = s.yS + (s.yT - s.yS) * (1 - Math.pow(u, 2.3));
      const c = lis(x0 - 0.05, x0 + 0.3, s.x) * lis(xf - 0.12, xf - 0.5, s.x);
      if (c > 0) {
        y += p.bos * Math.exp(-((z / p.bosl) ** 2 * (1 + 0 * z))) * c;
        y += p.ner * arete(Math.abs(z) - p.nerz * s.zS, 0.07, p.nerk) * c;
        y -= p.crx * Math.exp(-((z / 0.3) ** 2)) * c;
      }
      if (p.bec) y += p.bec * lis(0.3, 0.0, s.x - xr) * lis(0, 0.03, s.x - xr + 0.02);
      return y;
    };
    /* la face avant et la face arrière sont courbées et inclinées */
    const plie = (x, y, z) => {
      const v = z / w;
      if (x > xf - sAv) {
        const t = lis(xf - sAv, xf, x);
        x -= t * recul(p.cAv * v * v - p.iAv * (0.5 - y) - p.nzAv * Math.exp(-(((y - p.nzy) / 0.1) ** 2)), sAv);
      } else if (x < xr + sAr) {
        const t = lis(xr + sAr, xr, x);
        x += t * recul(p.cAr * v * v - p.iAr * (0.6 - y), sAr);
      }
      return x;
    };
    const dedans = (x, y, z) => {
      const s = sec(x),
        a = Math.abs(z);
      if (y < s.b0 || y > dessus(s, Math.min(a, s.zS)) || a > cote(s, Math.min(y, s.yS))) return false;
      if (y > s.yS - s.r && a > s.zS - s.r) {
        const u = cl((y - s.yS + s.r) / s.r, 0, 1),
          v = (a - s.zS + s.r) / s.r,
          t = 1 - Math.sqrt(1 - u);
        return v < 1 - t * t;
      }
      return true;
    };
    /* où la peau passe-t-elle quand on arrive de face (sens 1) ou de derrière (-1) ? */
    const face = (sens, y, z) => {
      let o = sens > 0 ? xf : xr;
      if (dedans(o - sens * 1e-4, y, z)) return plie(o, y, z);
      let i = null,
        q = o;
      for (let k = 1; k <= 12; k++) {
        const x = o - sens * (k < 7 ? k * 0.035 : 0.21 + (k - 6) * 0.12);
        if (dedans(x, y, z)) {
          i = x;
          break;
        }
        q = x;
      }
      if (i == null) return null;
      o = q;
      for (let k = 0; k < 8; k++) {
        const m = (o + i) / 2;
        if (dedans(m, y, z)) i = m;
        else o = m;
      }
      return plie(i, y, z);
    };
    return { p, xA, xB, xf, xr, L, w, Ra, Rb, x0, x3, sec, cote, dessus, plie, dedans, face, haut, larg, arc };
  }

  /* ---- la peau ---- */
  class Maille {
    constructor() {
      this.v = [];
      this.g = {};
      /* lumière imposée à certains points, là où le calcul automatique se tromperait */
      this.l = new Map();
    }
    pt(x, y, z) {
      this.v.push(x, y, z);
      return this.v.length / 3 - 1;
    }
    q(m, a, b, c, d) {
      (this.g[m] ||= []).push(a, b, c, a, c, d);
    }
    t(m, a, b, c) {
      (this.g[m] ||= []).push(a, b, c);
    }
    /* une liste plate par matière : place et normale de chaque sommet */
    plat(k = 1) {
      const g = new THREE.BufferGeometry(),
        P = new Float32Array(this.v),
        I = [];
      for (const m in this.g) for (const q of this.g[m]) I.push(q);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      const N = g.attributes.normal.array,
        O = {},
        W = new Map();
      for (const [q, n] of this.l) N.set(n, q * 3);
      /* deux bords de tôle qui se touchent et se suivent partagent leur lumière : pas de fausse pliure entre deux panneaux */
      const nx = new Int32Array(this.v.length / 3);
      for (const m of ['p', 'P']) {
        W.clear();
        nx.fill(0);
        const multi = [];
        for (const q of this.g[m] || []) {
          if (nx[q]) continue;
          nx[q] = -1;
          const k = ((Math.round(P[q * 3] * 3e3) + 2e4) * 4e4 + Math.round(P[q * 3 + 1] * 3e3) + 2e4) * 4e4 + Math.round(P[q * 3 + 2] * 3e3) + 2e4,
            a = W.get(k);
          if (a === undefined) W.set(k, q);
          else if (typeof a == 'number') {
            const L = [a, q];
            W.set(k, L);
            multi.push(L);
          } else a.push(q);
        }
        for (const L of multi) {
          const o = L.map((q) => [N[q * 3], N[q * 3 + 1], N[q * 3 + 2]]);
          L.forEach((q, i) => {
            const a = [0, 0, 0];
            for (const b of o) if (b[0] * o[i][0] + b[1] * o[i][1] + b[2] * o[i][2] > 0.6) for (let h = 0; h < 3; h++) a[h] += b[h];
            const l = Math.hypot(...a) || 1;
            for (let h = 0; h < 3; h++) N[q * 3 + h] = a[h] / l;
          });
        }
      }
      for (const m in this.g) {
        const G9 = this.g[m],
          L = (O[m] = new Float32Array(G9.length * 6));
        for (let i = 0, j = 0; i < G9.length; i++, j += 6) {
          const q = G9[i] * 3;
          L[j] = P[q] * k;
          L[j + 1] = P[q + 1] * k;
          L[j + 2] = P[q + 2] * k;
          L[j + 3] = N[q];
          L[j + 4] = N[q + 1];
          L[j + 5] = N[q + 2];
        }
      }
      g.dispose();
      return O;
    }
  }
  /* toutes les surfaces d'une voiture, prêtes à dessiner : [matière, géométrie] */
  function surfaces(r, k = 1) {
    const S = { ...(r.M.PL ??= r.M.plat()) },
      D = r.D.plat(),
      N = r.N.plat(),
      O = {};
    S.p = perce(S.p.slice(), r.T);
    if (N.n) N.n = perce(N.n, r.T);
    for (const L of [S, D, N]) for (const m in L) (O[m] ||= []).push(L[m]);
    return Object.entries(O).map(([m, L]) => {
      let n = 0;
      /* un triangle coupé porte NaN : il n'est pas dessiné */
      for (const a of L) for (let j = 0; j < a.length; j += 18) if (a[j] === a[j]) n += 9;
      const p = new Float32Array(n),
        q = new Float32Array(n);
      let i = 0;
      for (const a of L)
        for (let t = 0; t < a.length; t += 18) {
          if (a[t] !== a[t]) continue;
          for (let j = t; j < t + 18; j += 6, i += 3) {
            p[i] = a[j] * k;
            p[i + 1] = a[j + 1] * k;
            p[i + 2] = a[j + 2] * k;
            q[i] = a[j + 3];
            q[i + 1] = a[j + 4];
            q[i + 2] = a[j + 5];
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
      return [m, g];
    });
  }

  function stations(F, fin) {
    const X = new Set([F.xf, F.xr]),
      n = Math.round(34 * fin);
    for (let i = 1; i < n; i++) X.add(mix(F.xr, F.xf, i / n));
    for (const d of [0.003, 0.012, 0.03, 0.055, 0.09, 0.13, 0.18]) X.add(F.xf - d).add(F.xr + d);
    const m = Math.round(20 * fin);
    for (const [c, R] of [
      [F.xA, F.Ra],
      [F.xB, F.Rb],
    ]) {
      for (let i = 0; i <= m; i++) X.add(c - R * 0.99999 * Math.cos((Math.PI * i) / m));
      X.add(c - R * 1.0005).add(c + R * 1.0005);
    }
    for (const [x, k] of [
      [F.x0, F.p.kb],
      [mix(F.x0, F.xf, 0.55), F.p.kc],
    ])
      if (k > 0.5)
        X.add(x - 0.012)
          .add(x)
          .add(x + 0.012);
    const A = [...X].filter((x) => x >= F.xr && x <= F.xf).sort((a, b) => a - b);
    return A.filter((x, i) => !i || i == A.length - 1 || x - A[i - 1] > 2e-5);
  }

  function peau(F, M, fin) {
    const X = stations(F, fin),
      n1 = Math.round(4 * fin) + 1,
      n2 = Math.round(6 * fin) + 1,
      n3 = Math.round(5 * fin) + 1,
      nc = Math.round(4 * fin) + 1,
      nt = Math.round(11 * fin),
      N = n1 + n2 + n3 + nc + nt;
    const R = [];
    for (const x of X) {
      const s = F.sec(x),
        h = s.yS - s.r,
        H = [];
      const e = (h - s.yb) / 1,
        a = Math.max(s.yb + e * 0.06, Math.min(s.c2, h - e * 0.12)),
        b = Math.max(a + e * 0.05, Math.min(s.c1, h - e * 0.05));
      for (let i = 0; i < n1; i++) H.push(mix(s.yb, a, i / n1));
      for (let i = 0; i < n2; i++) H.push(mix(a, b, i / n2));
      for (let i = 0; i < n3; i++) H.push(mix(b, h, i / n3));
      const P = H.map((y) => [y, F.cote(s, y)]);
      const A = [h, F.cote(s, h)],
        zB = s.zS - s.r,
        B = [F.dessus(s, zB), zB],
        C = [s.yS, s.zS];
      for (let i = 0; i < nc; i++) {
        const t = i / nc;
        P.push([0, 1].map((k) => (1 - t) * (1 - t) * A[k] + 2 * t * (1 - t) * C[k] + t * t * B[k]));
      }
      for (let i = 0; i <= nt; i++) {
        const z = zB * (1 - i / nt);
        P.push([F.dessus(s, z), z]);
      }
      const r = [];
      for (let j = 0; j <= N; j++) r.push(M.pt(F.plie(x, P[j][0], P[j][1]), P[j][0], P[j][1]));
      for (let j = N - 1; j >= 0; j--) r.push(M.pt(F.plie(x, P[j][0], P[j][1]), P[j][0], -P[j][1]));
      r.P = P;
      R.push(r);
    }
    const uni = (a, b, s) => {
        const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
          l = (Math.hypot(...n) || 1) * s;
        return n.map((v) => v / l);
      },
      e9 = 0.012,
      dif = (f, x, y) => {
        const [a, b, c, d] = [f(x + e9, y), f(x - e9, y), f(x, y + e9), f(x, y - e9)];
        return [a.map((v, i) => v - b[i]), c.map((v, i) => v - d[i])];
      };
    /* au bord d'un passage de roue, deux sections se touchent : elles reçoivent la même lumière */
    X.forEach((x, i) => {
      if (!(x - X[i - 1] < 2e-3 || X[i + 1] - x < 2e-3) || x < F.xr + 0.03 || x > F.xf - 0.03) return;
      for (let j = 0; j < n1 + n2 + n3; j++) {
        const [y] = R[i].P[j],
          f = (u, v) => {
            const s = F.sec(u),
              z = F.cote(s, Math.min(v, s.yS - s.r));
            return [F.plie(u, v, z), v, z];
          },
          n = uni(...dif(f, x, y), 1);
        M.l.set(R[i][j], n);
        M.l.set(R[i][2 * N - j], [n[0], n[1], -n[2]]);
      }
    });
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 2 * N; j++) M.q('p', R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]);
    /* le bout de la caisse : des rangées d'un flanc à l'autre, puis une bande qui rejoint l'arête du capot point par point */
    const jB = N - nt,
      k = 2 * nt;
    for (const [r, x, o] of [
      [R[0], F.xr, 1],
      [R[R.length - 1], F.xf, 0],
    ]) {
      let pr = null;
      const bande = (l) => {
        if (pr) for (let i = 0; i < k; i++) o ? M.q('p', pr[i], l[i], l[i + 1], pr[i + 1]) : M.q('p', pr[i], pr[i + 1], l[i + 1], l[i]);
        pr = l;
      };
      for (let j = 0; j <= jB; j++) {
        const [y, z] = r.P[j],
          l = [r[j]];
        for (let i = 1; i < k; i++) {
          /* jamais au-dessus du capot, même s'il est creusé au milieu */
          const q = z * (1 - (2 * i) / k),
            yy = Math.min(y, F.dessus(F.sec(x), Math.abs(q))),
            id = M.pt(F.plie(x, yy, q), yy, q),
            n = uni(...dif((u, v) => [F.plie(x, u, v), u, v], y, q), 1);
          M.l.set(id, n[0] * (o ? -1 : 1) < 0 ? n.map((v) => -v) : n);
          l.push(id);
        }
        l.push(r[2 * N - j]);
        bande(l);
      }
      bande(Array.from({ length: k + 1 }, (_, i) => r[jB + i]));
    }
    /* le dessous, noir */
    for (let i = 0; i < R.length - 1; i++) {
      const fd = (x, q) => (F.arc(x) > 0 ? [F.sec(x).b0, q[1] - 0.32] : q),
        A = fd(X[i], R[i].P[0]),
        B = fd(X[i + 1], R[i + 1].P[0]),
        L = [A, B].map(([y, z], h) =>
          Array.from({ length: 7 }, (_, n) => {
            const q = (z - 0.012) * (1 - n / 3),
              x = X[i + h],
              c = F.plie(x, y, q);
            return M.pt(c + (c > 0 ? -0.006 : 0.006), y, q);
          }),
        );
      for (let n = 0; n < 6; n++) M.q('n', L[0][n], L[0][n + 1], L[1][n + 1], L[1][n]);
    }
  }

  /* ---- percer la tôle ----
     un trou est un contour convexe vu le long d'un axe. Chaque triangle de tôle qui le croise est coupé net ; ce qui tombe dedans disparaît */
  const coque9 = (P) => {
    const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
      X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
      demi = (L) => {
        const h = [];
        for (const p of L) {
          while (h.length > 1 && X(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop();
          h.push(p);
        }
        h.pop();
        return h;
      };
    return [...demi(Q), ...demi(Q.reverse())];
  };
  /* axe : 0 x, 1 y, 2 z ; s : le côté d'où l'on regarde */
  const AX2 = [
    [2, 1],
    [0, 2],
    [0, 1],
  ];
  const trou = (L, pts, axe, s, marge = 0.05) => {
    const [u, v] = AX2[axe],
      H = coque9(pts.map((q) => [q[u], q[v]]));
    if (H.length < 3) return;
    const w = pts.map((q) => q[axe]);
    L.push({
      H,
      axe,
      s,
      w0: Math.min(...w) - marge,
      w1: Math.max(...w) + marge,
      a0: Math.min(...H.map((q) => q[0])),
      a1: Math.max(...H.map((q) => q[0])),
      b0: Math.min(...H.map((q) => q[1])),
      b1: Math.max(...H.map((q) => q[1])),
    });
  };
  /* le même, regardé de biais : d = [x, z], la direction d'où l'on regarde. Sert aux pièces qui tournent avec le coin */
  const trouD = (L, pts, d, marge = 0.06) => {
    const Q = pts.map((q) => [q[2] * d[0] - q[0] * d[1], q[1], q[0] * d[0] + q[2] * d[1]]);
    trou(
      L,
      Q.map((q) => [q[2], q[1], q[0]]),
      0,
      1,
      marge,
    );
    const h = L[L.length - 1],
      g = Math.abs(d[0]) > 0.7 ? 2 : 0,
      w = pts.map((q) => q[g]);
    Object.assign(h, { d, g, g0: Math.min(...w), g1: Math.max(...w) });
  };
  /* A : sommets à la suite, six nombres chacun (place, normale). Rend la même liste, trouée */
  function perce(A0, trous) {
    if (!trous.length) return A0;
    let A = A0,
      fin = A0.length;
    /* les triangles sont rangés par tranches de 8 cm, en x et en z : chaque trou ne regarde que ses voisins */
    const c9 = 0.08,
      G = [[], [], []],
      vu = [],
      range = (i) => {
        for (let w = 0; w < 3; w += 2) {
          const a = A[i + w],
            b = A[i + 6 + w],
            c = A[i + 12 + w],
            n = Math.floor(Math.max(a, b, c) / c9) + 64;
          for (let k = Math.floor(Math.min(a, b, c) / c9) + 64; k <= n; k++) (G[w][k] ||= []).push(i);
        }
      };
    for (let i = 0; i < fin; i += 18) range(i);
    let num = 0;
    for (const h of trous) {
      const [u, v] = AX2[h.axe],
        w = h.axe,
        { a0, a1, b0, b1, H, d: bi } = h,
        /* place le long du trou, et avancée vers celui qui regarde */
        U = bi ? (B, i) => B[i + 2] * bi[0] - B[i] * bi[1] : (B, i) => B[i + u],
        Wd = bi ? (B, i) => B[i] * bi[0] + B[i + 2] * bi[1] : (B, i) => B[i + w] * h.s,
        gg = bi ? h.g : u,
        L = [];
      num++;
      for (let k = Math.floor((bi ? h.g0 : a0) / c9) + 64; k <= Math.floor((bi ? h.g1 : a1) / c9) + 64; k++)
        for (const i of G[gg][k] || [])
          if (vu[i] !== num) {
            vu[i] = num;
            L.push(i);
          }
      for (const i of L) {
        const u0 = U(A, i),
          u1 = U(A, i + 6),
          u2 = U(A, i + 12);
        /* un triangle déjà coupé porte NaN : il ne passe aucune de ces portes */
        if (!(u0 <= a1 || u1 <= a1 || u2 <= a1) || !(u0 >= a0 || u1 >= a0 || u2 >= a0)) continue;
        const v0 = A[i + v],
          v1 = A[i + 6 + v],
          v2 = A[i + 12 + v];
        if (!(v0 <= b1 || v1 <= b1 || v2 <= b1) || !(v0 >= b0 || v1 >= b0 || v2 >= b0)) continue;
        if (Wd(A, i + 3) + Wd(A, i + 9) + Wd(A, i + 15) < 0.06) continue;
        const c = ((Wd(A, i) + Wd(A, i + 6) + Wd(A, i + 12)) / 3) * (bi ? 1 : h.s);
        if (c < h.w0 || c > h.w1) continue;
        let P = [0, 6, 12].map((o) => [A[i + o], A[i + o + 1], A[i + o + 2], A[i + o + 3], A[i + o + 4], A[i + o + 5]]);
        const S = [];
        for (let e = 0; e < H.length && P.length > 2; e++) {
          const a = H[e],
            b = H[(e + 1) % H.length],
            nx = b[1] - a[1],
            ny = a[0] - b[0],
            d = P.map((q) => (U(q, 0) - a[0]) * nx + (q[v] - a[1]) * ny);
          if (!d.some((q) => q > 0)) continue;
          const I = [],
            O = [];
          for (let k = 0; k < P.length; k++) {
            const k2 = (k + 1) % P.length;
            (d[k] > 0 ? O : I).push(P[k]);
            if (d[k] > 0 != d[k2] > 0) {
              const t = d[k] / (d[k] - d[k2]),
                m = P[k].map((q, j) => q + (P[k2][j] - q) * t);
              I.push(m);
              O.push(m);
            }
          }
          if (O.length > 2) S.push(O);
          P = I;
        }
        /* rien n'est tombé dans le trou : le triangle reste entier */
        if (P.length < 3) continue;
        for (const O of S)
          for (let k = 1; k + 1 < O.length; k++) {
            if (fin + 18 > A.length) {
              const B = new Float32Array(A.length * 1.4 + 1800);
              B.set(A);
              A = B;
            }
            A.set(O[0], fin);
            A.set(O[k], fin + 6);
            A.set(O[k + 1], fin + 12);
            range(fin);
            fin += 18;
          }
        for (let k = 0; k < 18; k++) A[i + k] = NaN;
      }
    }
    return A.subarray(0, fin);
  }

  /* ---- l'habitacle : des montants épais, et de vraies vitres posées en retrait dans leur joint ---- */
  function cabine(F, M, fin) {
    const p = F.p,
      o = p.toit,
      hx = (x) => {
        /* le pied suit aussi l'arrondi de la ceinture, là où il descend */
        const s = F.sec(x),
          z = Math.max(0.15, s.zS - p.epl),
          zB = s.zS - s.r;
        let y = F.dessus(s, Math.max(0.1, s.zS - p.epl));
        if (z > zB) {
          const h = s.yS - s.r,
            A = [h, F.cote(s, h)],
            B = [F.dessus(s, zB), zB];
          let t = 0;
          for (let i = 0; i <= 20; i++) {
            t = i / 20;
            if ((1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * s.zS + t * t * zB <= z) break;
          }
          y = Math.min(y, (1 - t) * (1 - t) * A[0] + 2 * t * (1 - t) * s.yS + t * t * B[0]);
        }
        return [y - 0.015, z];
      };
    const P = [
      [F.x0, hx(F.x0)[0]],
      [p.x1, p.H, p.k1],
      [p.x2, p.h2, p.k2],
      [F.x3, hx(F.x3)[0]],
    ];
    const n = Math.round(7 * fin),
      path = [];
    const f1 = 0.34 * (1 - p.k1) + 0.01,
      f2 = 0.42 * (1 - p.k2) + 0.01;
    const lp = (A, B, t) => [mix(A[0], B[0], t), mix(A[1], B[1], t)];
    const a1 = lp(P[1], P[0], f1),
      b1 = lp(P[1], P[2], f1),
      a2 = lp(P[2], P[1], f2),
      b2 = lp(P[2], P[3], f2),
      bz = (a, c, b, t) => [0, 1].map((k) => (1 - t) * (1 - t) * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]);
    const seg = (a, b, z) => {
      for (let i = 0; i < n; i++) path.push([...lp(a, b, i / n), z, i / n]);
    };
    seg(P[0], a1, 0);
    for (let i = 0; i < n; i++) path.push([...bz(a1, P[1], b1, i / n), 1, i / n]);
    seg(b1, a2, 2);
    for (let i = 0; i < n; i++) path.push([...bz(a2, P[2], b2, i / n), 3, i / n]);
    seg(b2, P[3], 4);
    path.push([...P[3], 5, 0]);
    const nT = Math.round(6 * fin),
      nC = 4,
      nS = Math.round(6 * fin),
      G = [],
      mont = p.mont;
    for (const q of path) {
      const [x, y] = q,
        [yd, zb] = hx(x),
        fz = cl((y - yd) / Math.max(0.1, p.H - yd), 0, 1.05),
        ze = zb - p.fru * fz,
        l = [],
        gz = (t) => mix(zb, ze, t) + 0.035 * Math.sin(Math.PI * t) * fz,
        A = [mix(yd, y, 1 - p.rc), gz(1 - p.rc)],
        bw = ze * (1 - p.rc * 0.55);
      for (let i = 0; i < nT; i++) {
        const t = ((1 - p.rc) * i) / nT;
        l.push([mix(yd, y, t), gz(t)]);
      }
      for (let i = 0; i < nC; i++) l.push(bz(A, [y, ze], [y, bw], i / nC));
      for (let i = 0; i <= nS; i++) l.push([y, bw * (1 - i / nS)]);
      const wf = lis(p.x1, F.x0, x),
        wr = lis(p.x2, F.x3, x);
      const pl = (yy, z) => {
        const u = 1 - (z / ze) ** 2,
          up = cl((yy - yd) / Math.max(0.01, y - yd), 0, 1);
        return [
          x + (wf * p.cpb - wr * p.clu) * u * up,
          yy + (p.bt * u * fz + (p.bul ? -p.bul * Math.exp(-((z / 0.16) ** 2)) * fz : 0)) * (up > 0.97 ? 1 : 0),
          z,
        ];
      };
      const K = l.length - 1,
        r = l.map(([yy, z]) => pl(yy, z));
      for (let j = K - 1; j >= 0; j--) r.push(pl(l[j][0], -l[j][1]));
      r.q = q;
      r.K = K;
      G.push(r);
    }
    const K = G[0].K,
      NI = G.length - 1,
      xB1 = p.x1 - 0.1 - (p.x1 - p.x2) * 0.42,
      T = [];
    /* chaque case de la cellule : tôle P, montant noir n, ou vitre v */
    for (let i = 0; i < NI; i++) {
      const z = G[i].q[2],
        t = G[i].q[3],
        xm = (G[i].q[0] + G[i + 1].q[0]) / 2;
      T.push([]);
      for (let j = 0; j < 2 * K; j++) {
        const jj = j < K ? j : 2 * K - 1 - j;
        let m = o == 1 ? 'n' : 'P';
        if (jj >= nT + nC) {
          const ed = jj < nT + nC + (mont > 0.5 ? 1 : 0);
          if (z == 0 && !ed) m = 'f';
          else if (z == 4 && !ed && t < 1 - p.lun && p.lun < 0.95) m = 'v';
          else if (o == 2 && z == 2) m = 'v';
        } else if (jj < nT) {
          const bas = jj == 0 && p.H - p.hb > 0.3,
            ht = jj == nT - 1 && mont > 0.3,
            bp = Math.abs(xm - xB1) < 0.03 + mont * 0.05,
            arr = xm < mix(p.x2, F.x3, p.vit);
          m = bas || arr ? 'P' : ht ? (o == 1 ? 'n' : 'P') : bp ? 'n' : 'v';
          if (o == 3) m = 'v';
        }
        T[i].push(o == 3 && (z > 1 || (z == 1 && t > 0.3)) ? '' : m);
      }
    }
    /* la normale en chaque point, pour savoir où est le dedans */
    const Nm = G.map((r) => r.map(() => [0, 0, 0])),
      sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      cx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    for (let i = 0; i < NI; i++)
      for (let j = 0; j < 2 * K; j++) {
        const c = cx(sb(G[i][j + 1], G[i + 1][j]), sb(G[i + 1][j + 1], G[i][j]));
        for (const [a, b] of [
          [i, j],
          [i + 1, j],
          [i, j + 1],
          [i + 1, j + 1],
        ])
          for (let k = 0; k < 3; k++) Nm[a][b][k] -= c[k];
      }
    for (const r of Nm)
      for (const v of r) {
        const l = -(Math.hypot(...v) || 1);
        for (let k = 0; k < 3; k++) v[k] /= l;
      }
    /* le point (i, j) de la cellule, sorti de e */
    const pt = (i, j, e) => G[i][j].map((v, k) => v + Nm[i][j][k] * e),
      niv = (e) => {
        const I = new Map();
        return (i, j) => {
          const k = i * 1000 + j;
          if (!I.has(k)) I.set(k, M.pt(...pt(i, j, e)));
          return I.get(k);
        };
      },
      ext = niv(0),
      vit = niv(-0.009),
      int = niv(-0.024);
    for (let i = 0; i < NI; i++)
      for (let j = 0; j < 2 * K; j++) {
        const m = T[i][j];
        if (!m) continue;
        const S = [
          [i + 1, j],
          [i, j],
          [i, j + 1],
          [i + 1, j + 1],
        ];
        if (m == 'v' || m == 'f') {
          M.q(m, ...S.map((q) => vit(...q)));
          /* le bord de la vitre : feuillure, joint, puis la bande noire cuite dans le verre */
          const V9 = [
            [0, 1, T[i][j - 1], 2, 3],
            [1, 2, T[i - 1]?.[j], 3, 0],
            [2, 3, T[i][j + 1], 0, 1],
            [3, 0, T[i + 1]?.[j], 1, 2],
          ];
          for (const [a, b, v, c, d] of V9) {
            if (v == 'v' || v == 'f') continue;
            const A = S[a],
              B = S[b],
              W = (e, q) => M.pt(...pt(q[0], q[1], e)),
              vers = (q, r, e) => {
                const x = pt(q[0], q[1], e),
                  y = pt(r[0], r[1], e),
                  l = Math.min(0.5, 0.017 / (Math.hypot(y[0] - x[0], y[1] - x[1], y[2] - x[2]) || 1));
                return M.pt(...x.map((h, k) => mix(h, y[k], l)));
              };
            M.q('t', W(0.0015, A), W(0.0015, B), W(-0.024, B), W(-0.024, A));
            M.q('t', W(-0.024, A), W(-0.024, B), W(0.0015, B), W(0.0015, A));
            M.q('t', W(-0.0045, A), W(-0.0045, B), vers(B, S[c], -0.0045), vers(A, S[d], -0.0045));
            M.q('t', vers(A, S[d], -0.0135), vers(B, S[c], -0.0135), W(-0.0135, B), W(-0.0135, A));
          }
        } else {
          M.q(m, ...S.map((q) => ext(...q)));
          M.q('i', ...S.map((q) => int(...q)).reverse());
        }
      }
    return { P, hx, xB1, G, T, K, NI, pt, nT, nC, nS, n };
  }

  /* la tôle telle qu'elle est vraiment pliée : vue le long d'un axe, où est-elle ? Les pièces se posent dessus au millimètre */
  function palpe(M, axe, s) {
    const [u, v] = AX2[axe],
      G = new Map(),
      A = M.v,
      c = 0.09;
    for (let t = 0; t < M.g.p.length; t += 3) {
      const P = [M.g.p[t], M.g.p[t + 1], M.g.p[t + 2]].map((i) => [A[i * 3 + u], A[i * 3 + v], A[i * 3 + axe]]),
        x0 = Math.min(P[0][0], P[1][0], P[2][0]),
        x1 = Math.max(P[0][0], P[1][0], P[2][0]),
        y0 = Math.min(P[0][1], P[1][1], P[2][1]),
        y1 = Math.max(P[0][1], P[1][1], P[2][1]),
        D = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
      if (Math.abs(D) < 1e-9) continue;
      P.D = D;
      for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++)
        for (let j = Math.floor(y0 / c); j <= Math.floor(y1 / c); j++) {
          const k = i * 4096 + j,
            L = G.get(k);
          L ? L.push(P) : G.set(k, [P]);
        }
    }
    return (x, y) => {
      let m = null;
      for (const P of G.get(Math.floor(x / c) * 4096 + Math.floor(y / c)) || []) {
        const [a, b, d] = P,
          q = ((b[0] - x) * (d[1] - y) - (d[0] - x) * (b[1] - y)) / P.D,
          w = ((d[0] - x) * (a[1] - y) - (a[0] - x) * (d[1] - y)) / P.D,
          e = 1 - q - w;
        if (q < -1e-5 || w < -1e-5 || e < -1e-5) continue;
        const z = q * a[2] + w * b[2] + e * d[2];
        if (m == null || z * s > m * s) m = z;
      }
      return m;
    };
  }
  /* ---- des pièces en volume ---- */
  /* contour libre : n carré/rond, te effilé, inc incliné */
  const contour = (n, te, inc, N = 32) => {
    const P = [],
      o = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
        y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      P.push([x, y * (1 - te * (x * 0.5 + 0.5)) + inc * x]);
    }
    /* des points à pas égal le long du bord : les coins restent ronds */
    const D = [0];
    for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (let i = 0, k = 0; i < N; i++) {
      const d = (i / N) * D[160];
      while (D[k + 1] < d) k++;
      const t = (d - D[k]) / (D[k + 1] - D[k] || 1);
      o.push([mix(P[k][0], P[k + 1][0], t), mix(P[k][1], P[k + 1][1], t)]);
    }
    const H = coque9(o);
    H.i = inc;
    return H;
  };
  /* une suite de contours emboîtés qui suivent la peau : [élargi de, sorti de, matière jusqu'au suivant]. Le dernier se referme.
     f(a, b) : la peau ; h, l : demi-tailles ; D : vers le dedans ; sens : 1 si le contour tourne dans le bon sens vu du dehors */
  function gigogne(M, C, f, h, l, D, S, sens, mir, ferme = true, tas = 1) {
    const L = [];
    for (const [w, e] of S) {
      const ka = Math.max(0.1, 1 + w / l),
        kb = Math.max(0.1, 1 + w / h);
      L.push(
        C.map(([a, b]) => {
          const q = f(a * ka, b * kb) || f(a, b);
          return q && [q[0] - D[0] * e, q[1] - D[1] * e, q[2] - D[2] * e];
        }),
      );
    }
    if (L.flat().some((q) => !q)) return false;
    /* le fond est mis à plat au plus profond : il ne recopie pas la courbe de la tôle */
    for (const g of mir ? [1, -1] : [1]) {
      const inv = sens * g < 0;
      for (let r = 0; r + 1 < L.length; r++) {
        const A = L[r].map((q) => M.pt(q[0], q[1], q[2] * g)),
          B = L[r + 1].map((q) => M.pt(q[0], q[1], q[2] * g));
        for (let i = 0; i < C.length; i++) {
          const j = (i + 1) % C.length;
          inv ? M.q(S[r][2], A[j], A[i], B[i], B[j]) : M.q(S[r][2], A[i], A[j], B[j], B[i]);
        }
      }
      if (ferme) {
        const E = L[L.length - 1],
          A = E.map((q) => M.pt(q[0], q[1], q[2] * g)),
          n = E.length;
        for (let r = 1; r + 1 < n; r++) inv ? M.t(S[S.length - 1][2], A[0], A[r + 1], A[r]) : M.t(S[S.length - 1][2], A[0], A[r], A[r + 1]);
      }
    }
    return true;
  }
  /* une peau posée à la distance e, dans un contour : glace de phare, dalle */
  function glace(M, m, C, f, h, l, D, w, e, sens, mir, rg = 3) {
    const ka = Math.max(0.1, 1 + w / l),
      kb = Math.max(0.1, 1 + w / h),
      L = [];
    for (let r = 0; r <= rg; r++) {
      const k = 1 - r / rg;
      L.push((r == rg ? [[0, 0]] : C).map(([a, b]) => f(a * ka * k, b * kb * k)));
    }
    if (L.flat().some((q) => !q)) return false;
    for (const g of mir ? [1, -1] : [1]) {
      const inv = sens * g < 0,
        I = L.map((c) => c.map((q) => M.pt(q[0] - D[0] * e, q[1] - D[1] * e, (q[2] - D[2] * e) * g)));
      for (let r = 0; r < rg; r++)
        for (let i = 0; i < C.length; i++) {
          const j = (i + 1) % C.length,
            [a, b] = [I[r][i], I[r][j]];
          if (r == rg - 1) inv ? M.t(m, b, a, I[rg][0]) : M.t(m, a, b, I[rg][0]);
          else inv ? M.q(m, b, a, I[r + 1][i], I[r + 1][j]) : M.q(m, a, b, I[r + 1][j], I[r + 1][i]);
        }
    }
    return true;
  }
  /* un fil rond le long d'une suite de points */
  function fil(M, m, P, r, N = 7, mir) {
    for (const g of mir ? [1, -1] : [1]) {
      let pr = null,
        u = null;
      for (let i = 0; i < P.length; i++) {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          t = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * g],
          l = Math.hypot(...t) || 1,
          d = t.map((v) => v / l);
        u ??= Math.abs(d[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
        const k = u[0] * d[0] + u[1] * d[1] + u[2] * d[2];
        u = u.map((v, j) => v - d[j] * k);
        const lu = Math.hypot(...u) || 1;
        u = u.map((v) => v / lu);
        const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]],
          L = [];
        for (let j = 0; j < N; j++) {
          const c = Math.cos((j / N) * TAU) * r,
            s = Math.sin((j / N) * TAU) * r;
          L.push(M.pt(P[i][0] + u[0] * c + w[0] * s, P[i][1] + u[1] * c + w[1] * s, P[i][2] * g + u[2] * c + w[2] * s));
        }
        if (pr) for (let j = 0; j < N; j++) M.q(m, pr[j], pr[(j + 1) % N], L[(j + 1) % N], L[j]);
        pr = L;
      }
    }
  }
  /* un barreau de calandre : section plate, e de haut (dans la direction t), long de d vers le dedans */
  function barreau(M, m, P, t, e, D, d, mir) {
    for (const g of mir ? [1, -1] : [1]) {
      let pr = null;
      for (const q of P) {
        const c = (k, v) => M.pt(q[0] + t[0] * k * e + D[0] * v, q[1] + t[1] * k * e + D[1] * v, (q[2] + t[2] * k * e + D[2] * v) * g),
          L = [c(-0.5, d), c(-0.5, 0.003), c(-0.3, 0), c(0.3, 0), c(0.5, 0.003), c(0.5, d)];
        if (pr)
          for (let i = 0; i < 5; i++) {
            const a = [pr[i], pr[i + 1], L[i + 1], L[i]],
              b = a.map((k) => M.pt(M.v[k * 3], M.v[k * 3 + 1], M.v[k * 3 + 2]));
            M.q(m, ...a);
            M.q(m, b[3], b[2], b[1], b[0]);
          }
        pr = L;
      }
    }
  }
  /* un objet tourné autour d'un axe x : profil [matière, avance, rayon] */
  function tourneX(M, P, x, y, z, s, n = 24) {
    let pr = null;
    for (const [m, d, r] of P) {
      const l = [];
      for (let i = 0; i < n; i++) l.push(M.pt(x + s * d, y + Math.sin((i / n) * TAU) * r, z + s * Math.cos((i / n) * TAU) * r));
      if (pr) for (let i = 0; i < n; i++) M.q(m, pr[i], l[i], l[(i + 1) % n], pr[(i + 1) % n]);
      pr = l;
    }
  }
  /* le même autour d'une direction quelconque n */
  function tourneN(M, P, c, n, N = 24) {
    const l = Math.hypot(n[0], n[2]) || 1,
      u = [-n[2] / l, 0, n[0] / l],
      v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]];
    let pr = null;
    for (const [m, d, r] of P) {
      const k = [];
      for (let i = 0; i < N; i++) {
        const a = Math.cos((i / N) * TAU) * r,
          b = Math.sin((i / N) * TAU) * r;
        k.push(M.pt(...[0, 1, 2].map((h) => c[h] + n[h] * d + u[h] * a + v[h] * b)));
      }
      if (pr) for (let i = 0; i < N; i++) M.q(m, pr[i], k[i], k[(i + 1) % N], pr[(i + 1) % N]);
      pr = k;
    }
  }
  /* le tour de la caisse, du milieu du pare-chocs jusqu'à la roue, en passant par le coin. s : 1 devant, -1 derrière.
     La tôle est tranchée à chaque hauteur ; on s'y repère par la distance parcourue depuis le milieu */
  function ruban(F, M, s) {
    const xl = s > 0 ? Math.min(F.xA + F.Ra + 0.035, F.xf - 0.08) : Math.max(F.xB - F.Rb - 0.035, F.xr + 0.08),
      xo = s > 0 ? F.xA : F.xB,
      A = M.v,
      I = M.g.p,
      c = 0.03,
      pas = 0.006,
      B = new Map(),
      K = new Map();
    for (let t = 0; t < I.length; t += 3) {
      const q = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
      if (q.every((i) => A[i] * s < xl * s - 0.02) || q.every((i) => A[i + 2] < -1e-6)) continue;
      const y = q.map((i) => A[i + 1]);
      for (let k = Math.floor(Math.min(...y) / c); k <= Math.floor(Math.max(...y) / c); k++) B.has(k) ? B.get(k).push(q) : B.set(k, [q]);
    }
    const tranche = (k) => {
      if (K.has(k)) return K.get(k);
      const y = k * pas + 1.3e-5,
        P = [];
      for (const q of B.get(Math.floor(y / c)) || [])
        for (let e = 0; e < 3; e++) {
          const a = q[e],
            b = q[(e + 1) % 3],
            ya = A[a + 1] - y,
            yb = A[b + 1] - y;
          if (ya > 0 == yb > 0) continue;
          const t = ya / (ya - yb),
            x = mix(A[a], A[b], t),
            z = mix(A[a + 2], A[b + 2], t);
          if (z > -1e-5) P.push([Math.atan2(z, (x - xo) * s), x, z]);
        }
      P.sort((a, b) => a[0] - b[0]);
      let r = null;
      if (P.length > 2 && P[0][2] < 0.08) {
        r = { S: [P[0][2]], X: [P[0][1]], Z: [P[0][2]] };
        for (let i = 1; i < P.length; i++) {
          const n = r.S.length - 1,
            d = Math.hypot(P[i][1] - r.X[n], P[i][2] - r.Z[n]);
          if (d < 1e-4) continue;
          if (d > 0.35 || P[i][1] * s < xl * s) break;
          r.S.push(r.S[n] + d);
          r.X.push(P[i][1]);
          r.Z.push(P[i][2]);
        }
        r.fin = r.S[r.S.length - 1];
      }
      K.set(k, r);
      return r;
    };
    const lit = (r, d) => {
      const S = r.S;
      if (d > r.fin) return null;
      let a = 0,
        b = S.length - 1;
      if (d <= S[0]) return [r.X[0], d];
      while (b - a > 1) {
        const m = (a + b) >> 1;
        S[m] <= d ? (a = m) : (b = m);
      }
      const t = (d - S[a]) / (S[b] - S[a] || 1);
      return [mix(r.X[a], r.X[b], t), mix(r.Z[a], r.Z[b], t)];
    };
    return {
      /* la tôle à la hauteur y, à la distance d du milieu (d < 0 : l'autre côté) */
      pt(y, d) {
        const k = Math.floor(y / pas),
          r0 = tranche(k),
          r1 = tranche(k + 1);
        if (!r0 || !r1) return null;
        const a = lit(r0, Math.abs(d)),
          b = lit(r1, Math.abs(d));
        if (!a || !b) return null;
        const t = y / pas - k;
        return [mix(a[0], b[0], t), y, mix(a[1], b[1], t) * (d < 0 ? -1 : 1)];
      },
      fin(y) {
        return tranche(Math.floor(y / pas))?.fin ?? 0;
      },
      /* jusqu'où la face regarde encore franchement devant (ou derrière) */
      face(y) {
        const r = tranche(Math.floor(y / pas));
        if (!r) return 0;
        for (let i = 1, j = 0; i < r.S.length; i++) {
          while (r.S[i] - r.S[j + 1] > 0.07) j++;
          if (Math.abs(r.X[i] - r.X[j]) > (r.Z[i] - r.Z[j]) * 1.15 && r.S[i] > 0.1) return r.S[j];
        }
        return r.fin;
      },
    };
  }
  /* un trait fin qui suit la peau : sert seulement pendant que le doigt tire un point */
  /* P : le tracé, dans les deux coordonnées de la surface f. Le trait garde la même largeur partout, même sur une tôle en pente */
  const bords9 = (P, f, ep) =>
    P.map((q, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(P.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        d = [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
        o = f(...q),
        h = 0.004,
        la = (g) => {
          const v = f(q[0] + d[0] * h * g, q[1] + d[1] * h * g),
            k = Math.max(1, Math.hypot(v[0] - o[0], v[1] - o[1], v[2] - o[2]) / h);
          return f(q[0] + (d[0] * ep * g) / k, q[1] + (d[1] * ep * g) / k);
        },
        u = f(q[0] + h, q[1]).map((v, k) => v - o[k]),
        w = f(q[0], q[1] + h).map((v, k) => v - o[k]),
        n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
        ln = Math.hypot(...n) || 1;
      return [la(1), la(-1), n.map((v) => (v / ln) * (f.s || 1))];
    });
  function trait(M, m, P, f, ep, mir) {
    for (const g of mir ? [1, -1] : [1]) {
      let pa = null;
      for (const [u, v, n] of bords9(P, f, ep)) {
        const o = 0.006,
          a = [u, v].map((q) => M.pt(q[0] + n[0] * o, q[1] + n[1] * o, (q[2] + n[2] * o) * g));
        if (pa) (M.q(m, pa[0], a[0], a[1], pa[1]), M.q(m, pa[1], a[1], a[0], pa[0]));
        pa = a;
      }
    }
  }
  /* un vrai jour entre deux tôles : la peau est fendue, le fond du sillon est dans l'ombre */
  function rainure(M, T, P, f, ep, axe, mir) {
    const B = bords9(P, f, ep),
      pr = 0.016;
    for (const g of mir ? [1, -1] : [1]) {
      const k = (q, n, e) => [q[0] + n[0] * e, q[1] + n[1] * e, (q[2] + n[2] * e) * g];
      for (let i = 0; i + 1 < B.length; i++) {
        const [u0, v0, n0] = B[i],
          [u1, v1, n1] = B[i + 1];
        trou(T, [k(u0, n0, 0), k(v0, n0, 0), k(u1, n1, 0), k(v1, n1, 0)], axe, axe == 2 ? g : 1, 0.1);
        const A = (q, n, e) => M.pt(...k(q, n, e));
        for (const [a, b, c, d] of [
          [
            [u0, n0, 0.0005],
            [u1, n1, 0.0005],
            [u1, n1, -pr],
            [u0, n0, -pr],
          ],
          [
            [u0, n0, -pr],
            [u1, n1, -pr],
            [v1, n1, -pr],
            [v0, n0, -pr],
          ],
          [
            [v0, n0, -pr],
            [v1, n1, -pr],
            [v1, n1, 0.0005],
            [v0, n0, 0.0005],
          ],
        ]) {
          M.q('t', A(...a), A(...b), A(...c), A(...d));
          M.q('t', A(...d), A(...c), A(...b), A(...a));
        }
      }
    }
  }
  function boite(M, m, x0, x1, y0, y1, z0, z1, dx = 0) {
    const c = [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1 + dx, y1, z0],
      [x0 + dx, y1, z0],
      [x0, y0, z1],
      [x1, y0, z1],
      [x1 + dx, y1, z1],
      [x0 + dx, y1, z1],
    ];
    for (const f of [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 4, 7, 3],
      [1, 2, 6, 5],
      [3, 7, 6, 2],
      [0, 1, 5, 4],
    ])
      M.q(m, ...f.map((i) => M.pt(...c[i])));
  }

  /* ---- tout ce qui équipe la caisse ----
     D : le maillage des pièces. T : les trous à percer dans la tôle. N : la dalle de plastique, percée elle aussi.
     A : les places où le jeu viendra monter ses propres pièces (optiques, rétroviseurs, sièges, volant, aileron) */
  function details(F, M, cab, b9, vif) {
    const p = F.p,
      D = new Maille(),
      N = new Maille(),
      T = [],
      A = { opt: [], ret: [], sie: [] },
      manque = [],
      TA = (M.TA ??= [palpe(M, 0, 1), palpe(M, 0, -1), palpe(M, 1, 1), palpe(M, 2, 1)]),
      nez = (s, y, z) => {
        const b = TA[s > 0 ? 0 : 1](z, y);
        return b != null && Math.abs((s > 0 ? F.xf : F.xr) - b) < 0.6 ? b : F.face(s, y, z);
      },
      haut = (x, z) => TA[2](x, z) ?? F.dessus(F.sec(x), z),
      flan = (x, y) => TA[3](x, y) ?? F.cote(F.sec(x), y),
      AV = [-1, 0, 0],
      AR = [1, 0, 0],
      /* une place sur la face avant ou arrière. La pièce rentre vers le centre si elle déborde du coin */
      face = (s, y0, z0, h, l, z9 = 0.03) => {
        const X = s > 0 ? F.xf : F.xr,
          lim = F.larg(X) - (s > 0 ? p.rAv : p.rAr) * 0.35 - 0.045,
          l9 = Math.min(l, z0 > 0.05 ? (lim - z9) / 2 : lim),
          zc = z0 > 0.05 ? cl(z0, l9 + z9, lim - l9) : 0,
          f = (a, b) => {
            const y = y0 + b * h,
              z = z0 > 0.05 ? Math.max(0.02, zc + a * l9) : a * l9 + z0,
              x = nez(s, y, z);
            return x == null ? null : [x, y, z];
          };
        return Object.assign(f, { h, l: l9, y: y0 });
      },
      RU = (M.RU ??= { 1: ruban(F, M, 1), '-1': ruban(F, M, -1) }),
      /* la tôle sous une pièce : a le long du tour de caisse, b en hauteur, d au milieu de la pièce. Elle peut donc tourner avec le coin et finir sur l'aile */
      place = (s, y0, d, h, l) => Object.assign((a, b) => RU[s].pt(y0 + b * h, d + a * l), { h, l, y: y0 }),
      /* une pièce ne disparaît jamais : trop haute ou trop basse, elle glisse jusqu'à tenir sur la tôle ; trop grande, elle rapetisse */
      cale = (s, C, y, z, h, l, raide = 9) => {
        const R = RU[s],
          /* à côté de la calandre, pas dedans */
          z9 = s > 0 && bouche && Math.abs(y - bouche.y) < bouche.h + h * Math.max(...C.map((q) => Math.abs(q[1]))) + 0.02 ? bouche.l + 0.045 : 0.03,
          X = s > 0 ? F.xf : F.xr,
          b9 = F.sec(X).b0,
          ym = mix(b9, Math.max(F.haut(X) - (s > 0 ? p.vAv : p.vAr), mix(b9, F.haut(X), 0.75)), 0.55);
        let f;
        for (let g = 0; g < 7; g++) {
          for (let k = 0; k <= 12; k++) {
            const yy = mix(y, ym, k / 12);
            if (z) {
              const fin = Math.min(R.fin(yy - h * 0.9), R.fin(yy), R.fin(yy + h * 0.9)) - 0.02,
                l9 = Math.min(l, (fin - z9) / 2);
              if (l9 < 0.02) continue;
              f = place(s, yy, cl(z, l9 + z9, fin - l9), h, l9);
              /* on perce de biais, en regardant la pièce bien en face */
              const a = f(-1, 0),
                b = f(1, 0);
              if (!a || !b) continue;
              const n = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
              f.D = [(-s * (b[2] - a[2])) / n, 0, (s * (b[0] - a[0])) / n];
            } else {
              f = place(s, yy, 0, h, Math.min(l, R.face(yy) - 0.01));
              f.D = s > 0 ? AV : AR;
            }
            const Q = C.map(([a, b]) => f(a * (1 + 0.016 / f.l), b * (1 + 0.016 / h)));
            if (Q.some((q) => !q)) continue;
            const prof = (q) => q && q[0] * f.D[0] + q[2] * f.D[2],
              e = Q.map(prof);
            if (Math.max(...e) - Math.min(...e) < 0.42 && (raide > 8 || Math.abs(prof(f(0, 1.35)) - prof(f(0, 0.8))) < raide * 1.8 * h)) return f;
          }
          h *= 0.82;
          l *= 0.9;
          raide *= 1.3;
        }
        return f && f.D ? f : Object.assign(() => null, { h, l, y, D: AV });
      },
      /* la normale de la tôle sous une pièce, vers dehors */
      norme = (f, a, b, k) => {
        const q = [f(a + k / f.l, b), f(a - k / f.l, b), f(a, b + k / f.h), f(a, b - k / f.h)];
        if (q.some((v) => !v)) return null;
        const u = q[0].map((v, i) => v - q[1][i]),
          w = q[2].map((v, i) => v - q[3][i]),
          n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
          o = Math.hypot(...n) * (n[0] * f.D[0] + n[2] * f.D[2] > 0 ? -1 : 1) || 1;
        return n.map((v) => v / o);
      };
    /* un logement : la tôle est ouverte, un bourrelet en fait le tour, et on voit le fond */
    const OCC = [];
    let bouche = null,
      feu = null;
    const loge = (C, f, h, l, s, axe, prof, mir, r = {}) => {
      const Di = axe == 0 ? f.D || (s > 0 ? AV : AR) : axe == 1 ? [0, -1, 0] : [0, 0, -1],
        /* vu de face, z va vers la gauche : le contour tourne à l'envers */ sens = axe == 0 ? -s : axe == 1 ? (r.sy ?? -1) : 1,
        lv = r.lv ?? 0.009,
        m = r.levre || 'g',
        R = C.map(([a, b]) => f(a, b));
      if (R.some((q) => !q)) return false;
      const ok = gigogne(
        D,
        C,
        f,
        h,
        l,
        Di,
        [
          [lv, 0.0005, m],
          [lv * 0.45, 0.0065, m],
          [-lv * 0.25, 0.0055, m],
          [-lv * 0.5, -0.006, r.paroi || 't'],
          [-lv * 0.5 - prof * (r.pente ?? 0.25), -prof, r.fond || 't'],
        ],
        sens,
        mir,
      );
      if (!ok) return false;
      if (f.D) {
        const [dx, , dz] = Di;
        trouD(T, R, [-dx, -dz], r.marge);
        if (mir)
          trouD(
            T,
            R.map((q) => [q[0], q[1], -q[2]]),
            [-dx, dz],
            r.marge,
          );
        if (mir)
          OCC.push([
            Math.min(...R.map((q) => q[0])),
            Math.max(...R.map((q) => q[0])),
            Math.min(...R.map((q) => q[1])),
            Math.max(...R.map((q) => q[1])),
          ]);
        return true;
      }
      trou(T, R, axe, axe == 2 ? 1 : s, r.marge ?? 0.06);
      if (mir)
        trou(
          T,
          R.map((q) => [q[0], q[1], -q[2]]),
          axe,
          axe == 2 ? -1 : s,
          r.marge ?? 0.06,
        );
      return true;
    };
    /* une optique : logement, modules, et une glace qui suit la tôle */
    const lampe = (s, C, y, z, h0, l0, sig, mir) => {
      const f = cale(s, C, y, z, h0, l0, s > 0 ? 9 : 0.33),
        { h, l } = f,
        inc = C.i || 0,
        av = s > 0;
      /* plus la tôle est couchée, plus le logement est profond : les optiques restent d'aplomb derrière leur glace */
      const Di = f.D,
        X = C.map(([a, b]) => f(a, b) || [0, 0, 0]).map((q) => q[0] * Di[0] + q[2] * Di[2]),
        pente = Math.max(...X) - Math.min(...X);
      if (!loge(C, f, h, l, s, 0, (av ? 0.075 : 0.05) + pente * 0.9, mir, { paroi: av ? 'c' : 'g', fond: 'g', pente: 0.08 })) return false;
      const V = mir ? [1, -1] : [1],
        rond = (a, b, r, n9 = 0) => {
          const c = f(a, b),
            n = c && norme(f, a, b, r * 0.5);
          if (!n) return;
          const b9 = [];
          for (let i = 0; i < 8; i++) {
            const v = f(a + (Math.cos(i * 0.785) * r * 1.08) / l, b + (Math.sin(i * 0.785) * r * 1.08) / h);
            if (v) b9.push((v[0] - c[0]) * n[0] + (v[1] - c[1]) * n[1] + (v[2] - c[2]) * n[2]);
          }
          /* la tôle tourne trop à cet endroit : une optique plus petite, sinon elle dépasserait par le côté */
          if (Math.min(...b9) < -0.45 * r && n9 < 5) return rond(a, b, r * 0.84, n9 + 1);
          /* l'optique s'incline avec la tôle : elle reste juste sous la glace */
          const e = (av ? r * 0.2 + 0.014 : 0.018) - Math.min(0, ...b9);
          for (const g of V) {
            const q = [c[0] - n[0] * e, c[1] - n[1] * e, (c[2] - n[2] * e) * g],
              m = [n[0], n[1], n[2] * g];
            if (av) A.opt.push([...q, r, m]);
            else
              tourneN(
                D,
                [
                  ['c', -0.05, r],
                  ['c', 0.0, r],
                  ['g', 0.004, r * 0.94],
                  ['r', -0.004, r * 0.86],
                  ['r', 0.008, r * 0.72],
                  ['g', -0.004, r * 0.58],
                  ['g', -0.006, r * 0.46],
                  ['r', 0.002, r * 0.4],
                  ['r', 0.012, r * 0.22],
                  ['r', 0.014, 0.0005],
                ],
                q,
                m,
              );
          }
        },
        tige = (Q, r) => {
          const P = Q.map(([a, b]) => f(a, b)).filter(Boolean);
          if (P.length > 1)
            fil(
              D,
              av ? 'E' : 'r',
              P.map((q) => [q[0] + Di[0] * 0.024, q[1], q[2] + Di[2] * 0.024]),
              r,
              8,
              mir,
            );
        };
      const ht = (a) => {
        let m0 = 9,
          m1 = -9;
        for (let i = 0; i < C.length; i++) {
          const [u, v] = [C[i], C[(i + 1) % C.length]];
          if ((u[0] - a) * (v[0] - a) > 0 || u[0] == v[0]) continue;
          const y = u[1] + ((v[1] - u[1]) * (a - u[0])) / (v[0] - u[0]);
          m0 = Math.min(m0, y);
          m1 = Math.max(m1, y);
        }
        return m0 > m1 ? [inc * a, inc * a] : [m0, m1];
      };
      const au = (a, kx, ky) => {
        const [y0, y1] = ht(a);
        rond(a, (y0 + y1) / 2, Math.max(0.008, Math.min(l * kx, ((y1 - y0) / 2) * h * ky)));
      };
      if (sig == 0) au(0, 0.82, 0.86);
      if (sig == 1) (au(-0.45, 0.42, 0.84), au(0.38, 0.36, 0.84));
      if (sig == 4) for (const a of [-0.58, 0, 0.54]) au(a, 0.26, 0.78);
      if (sig == 2) {
        const Q = [];
        for (let i = 0; i <= 14; i++) {
          const a = -0.86 + (1.7 * i) / 14,
            [y0, y1] = ht(a);
          Q.push([a, mix(y0, y1, 0.26)]);
        }
        tige(Q, Math.max(0.005, Math.min(0.012, h * 0.16)));
        if (av && h > 0.032) au(-0.35, 0.34, 0.5);
      }
      if (sig == 3) {
        const Q = [...C, C[0]].map(([a, b]) => [a * (1 - 0.018 / l), inc * a + (b - inc * a) * Math.max(0.4, 1 - 0.018 / h)]);
        tige(Q, Math.max(0.004, Math.min(0.009, h * 0.12)));
        au(0, 0.5, 0.56);
      }
      glace(D, av ? 'V' : 'R', C, f, h, l, Di, -0.004, 0.001, -s, mir, 4);
      return true;
    };
    const yN = F.haut(F.xf);

    /* calandre : une bouche, le radiateur au fond, des barreaux devant */
    if (p.cal) {
      const C = coque9(contour(p.caln, 0, 0, 36).map(([a, b]) => [a, b * (1 - p.calt * Math.abs(a))])),
        y0 = Math.min(p.caly, yN - p.vAv * 0.8 - p.calh - 0.015),
        f = cale(1, C, y0, 0, p.calh, p.call),
        { h: ch, l: cw } = f,
        mb = p.chr ? 'c' : 'n';
      if (!loge(C, f, ch, cw, 1, 0, 0.13, false, { levre: p.chr ? 'c' : 'g', lv: 0.014, pente: 0.05 })) manque.push('calandre');
      else {
        bouche = f;
        const lim = (a) => {
            let m0 = 9,
              m1 = -9;
            for (let i = 0; i < C.length; i++) {
              const [u, v] = [C[i], C[(i + 1) % C.length]];
              if ((u[0] - a) * (v[0] - a) > 0 || u[0] == v[0]) continue;
              const y = u[1] + ((v[1] - u[1]) * (a - u[0])) / (v[0] - u[0]);
              m0 = Math.min(m0, y);
              m1 = Math.max(m1, y);
            }
            return m0 > m1 ? null : [m0, m1];
          },
          hor = (b, e, d, r = mb) => {
            const P = [];
            for (let k = 0; k <= 40; k++) {
              const a = -1 + k / 20,
                q = lim(a);
              if (q && b > q[0] && b < q[1]) {
                const v = f(a, b);
                if (v) P.push([v[0] - 0.012, v[1], v[2]]);
              }
            }
            if (P.length > 2) barreau(D, r, P, [0, 1, 0], e, AV, d);
          },
          ver = (a, e, d, r = mb) => {
            const q = lim(a),
              P = [];
            if (!q) return;
            for (let k = 0; k <= 4; k++) {
              const v = f(a, mix(q[0], q[1], k / 4));
              if (v) P.push([v[0] - 0.014, v[1], v[2]]);
            }
            if (P.length > 2) barreau(D, r, P, [0, 0, 1], e, AV, d);
          };
        const nh = Math.round(cl((ch * 2) / 0.036, 1, 9)),
          nv = Math.round(cl((cw * 2) / 0.05, 2, 26));
        if (p.cal == 1) for (let i = 0; i < nh; i++) hor(-1 + (2 * (i + 0.5)) / nh, 0.009, 0.03);
        if (p.cal == 2) {
          for (let i = 1; i < nh; i++) hor(-1 + (2 * i) / nh, 0.0045, 0.012);
          for (let i = 1; i < nv; i++) ver(-1 + (2 * i) / nv, 0.0045, 0.012);
        }
        if (p.cal == 3) {
          for (let i = 0; i < nv; i++) ver(-1 + (2 * (i + 0.5)) / nv, 0.011, 0.034);
          hor(0, 0.01, 0.02);
        }
        /* le radiateur : des ailettes serrées, au fond */
        for (let i = 0; i < nh * 2; i++) {
          const b = -0.9 + (1.8 * (i + 0.5)) / (nh * 2),
            P = [];
          for (let k = 0; k <= 8; k++) {
            const q = f(-0.8 + k * 0.2, b * 0.86);
            if (q) P.push([q[0] - 0.1, q[1], q[2]]);
          }
          if (P.length > 2) barreau(D, 'a', P, [0, 1, 0], 0.005, AV, 0.02);
        }
      }
    }
    /* phares */
    if (p.esc) {
      const L = Math.min(p.phl, 0.16),
        z = Math.min(p.phz * F.w, F.larg(F.xf) - L - 0.06),
        x = F.xf - Math.max(0.2, p.vAv * 0.9 + 0.1);
      A.esc = { L, z, x, y: haut(x, z) };
    } else if (!lampe(1, contour(p.phn, p.pht, p.phi), p.phy, p.phz * F.w, p.phh, p.phl, p.phs, true)) manque.push('phares');
    if (p.pri) {
      const C = contour(p.prin, p.prit, p.prii),
        f = cale(1, C, p.priy, p.priz * F.w, p.prih, p.pril),
        { h: ih, l: il } = f;
      if (!loge(C, f, ih, il, 1, 0, 0.15, true, { pente: 0.12 })) manque.push("prises d'air avant");
      else if (ih > 0.035) {
        const P = [];
        for (let k = 0; k <= 10; k++) {
          const a = -0.86 + k * 0.17,
            q = f(a, (C.i || 0) * a);
          if (q) P.push([q[0] + f.D[0] * 0.02, q[1], q[2] + f.D[2] * 0.02]);
        }
        if (P.length > 2) barreau(D, 'n', P, [0, 1, 0], 0.008, f.D, 0.05, true);
      }
    }
    /* feux */
    if (p.feb) {
      const C = contour(8, 0, 0, 72),
        f = cale(-1, C, p.fey, 0, p.feh * 0.55, F.w * p.wt * 0.86, 0.2),
        { h, l } = f;
      if (!loge(C, f, h, l, -1, 0, 0.05, false, { fond: 'g', pente: 0.1 })) manque.push('feux');
      else {
        feu = f;
        const P = [];
        for (let i = 0; i <= 24; i++) {
          const q = f(-0.96 + (1.92 * i) / 24, 0);
          if (q) P.push([q[0] + 0.02, q[1], q[2]]);
        }
        fil(D, 'r', P, Math.max(0.005, Math.min(0.011, h * 0.34)), 8);
        glace(D, 'R', C, f, h, l, AR, -0.004, 0.001, 1, false, 6);
      }
    } else if (!lampe(-1, contour(p.fen, p.fet, p.fei), p.fey, p.fez * F.w, p.feh, p.fel, p.fes, true)) manque.push('feux');
    /* bas noir : une dalle de plastique épaisse, rapportée sur le pare-chocs */
    for (const [s, k] of [
      /* jamais plus haut que la face elle-même */
      [1, Math.min(p.bnv, (F.haut(F.xf) - p.vAv - F.sec(F.xf).b0) * 0.8)],
      [-1, Math.min(p.bnr, (F.haut(F.xr) - p.vAr - F.sec(F.xr).b0) * 0.8)],
    ]) {
      if (k < 0.02) continue;
      const y = F.sec(s > 0 ? F.xf : F.xr).b0 + 0.012,
        R = RU[s],
        w = Math.min(R.fin(y + 0.012), R.fin(y + k / 2), R.fin(y + k)) - 0.012,
        n = 64,
        f = Object.assign(place(s, y + k / 2, 0, k / 2, w), { D: s > 0 ? AV : AR });
      if (w < 0.2) continue;
      let pr = null;
      for (let i = 0; i <= n; i++) {
        const a = mix(-0.998, 0.998, i / n),
          b = Math.pow(1 - Math.pow(Math.abs(a), 30), 1 / 6) * 0.99,
          L = [];
        for (const [t, e] of [
          [-1, -0.004],
          [-1, 0.008],
          [-0.94, 0.013],
          [-0.35, 0.013],
          [0.35, 0.013],
          [0.94, 0.013],
          [1, 0.008],
          [1, -0.004],
        ]) {
          const q = f(a, b * t),
            A9 = f(Math.max(-1, a - 0.012), b * t),
            B9 = f(Math.min(1, a + 0.012), b * t);
          if (!q || !A9 || !B9) break;
          const u = [B9[0] - A9[0], B9[2] - A9[2]],
            o = (Math.hypot(...u) || 1) * s;
          L.push(N.pt(q[0] + (u[1] / o) * e, q[1], q[2] - (u[0] / o) * e));
        }
        if (L.length < 8) {
          pr = null;
          continue;
        }
        if (pr) for (let j = 0; j < 7; j++) s < 0 ? N.q('n', pr[j], L[j], L[j + 1], pr[j + 1]) : N.q('n', L[j], pr[j], pr[j + 1], L[j + 1]);
        pr = L;
      }
    }
    /* pas la place pour la plaque au-dessus d'une sortie au milieu : les sorties s'écartent */
    const serre = p.ech == 3 && feu && feu.y - feu.h - 0.1 < F.sec(F.xr).b0 + 0.225;
    /* la plaque, vissée au fond de son logement */
    if (p.imm) {
      /* une sortie au milieu : la plaque monte pour lui laisser la place */
      const C = contour(9, 0, 0, 24),
        yi = Math.min(feu ? feu.y - feu.h - 0.1 : 9, p.ech == 3 && !serre ? Math.max(p.immy, F.sec(F.xr).b0 + 0.085 + 0.048 + 0.1) : p.immy),
        f = face(-1, yi, 0, 0.072, 0.3);
      if (loge(C, f, 0.072, 0.3, -1, 0, 0.032, false, { lv: 0.006, pente: 0 })) {
        const q = f(0, 0),
          x = q[0] + 0.012,
          y = yi;
        boite(D, 'w', x, x + 0.006, y - 0.052, y + 0.052, -0.25, 0.25);
        /* des chiffres en relief */
        const SG = { 1: 'bc', 2: 'abged', 7: 'abc', 4: 'fgbc', 0: 'abcdef', 5: 'afgcd' },
          V = { a: [0, 1, 1], d: [0, -1, 1], g: [0, 0, 1], b: [1, 0.5, 0], c: [1, -0.5, 0], e: [-1, -0.5, 0], f: [-1, 0.5, 0] };
        [...'274015'].forEach((n, i) => {
          const z = (i - 2.5) * 0.074 + (i > 2 ? 0.01 : -0.01);
          for (const c of SG[n]) {
            const [u, v, hz] = V[c],
              zz = z + u * 0.018,
              yy = y + v * 0.032;
            boite(
              D,
              'g',
              x - 0.003,
              x + 0.001,
              yy - (hz ? 0.0045 : 0.016),
              yy + (hz ? 0.0045 : 0.016),
              zz - (hz ? 0.018 : 0.0045),
              zz + (hz ? 0.018 : 0.0045),
            );
          }
        });
        for (const z of [-0.235, 0.235])
          tourneX(
            D,
            [
              ['c', 0, 0.007],
              ['c', 0.003, 0.006],
              ['c', 0.004, 0.0005],
            ],
            x,
            y + 0.03,
            z,
            -1,
            8,
          );
      }
    }
    if (p.dif) {
      const y = F.sec(F.xr + 0.02).b0;
      for (let i = -2; i <= 2; i++) boite(D, 'n', F.xr - 0.03 - p.dif * 0.06, F.xr + 0.45, y - 0.05, y + 0.07, i * 0.2 - 0.007, i * 0.2 + 0.007);
      boite(D, 'n', (nez(-1, y + 0.05, 0.42) ?? F.xr) + 0.02, F.xr + 0.55, y - 0.008, y + 0.02, -0.45, 0.45);
    }
    /* sorties d'échappement : un tube à double paroi dans sa découpe */
    if (p.ech) {
      const y = F.sec(F.xr).b0 + 0.085,
        R = p.ech == 4 ? 0.04 : 0.048,
        Z = p.ech == 1 ? [0.5] : p.ech == 2 ? [0.46, -0.46] : p.ech == 3 ? (serre ? [0.4, -0.4] : [0.055, -0.055]) : [0.4, 0.5, -0.4, -0.5];
      for (const z of Z) {
        const f = face(-1, y, 0, R + 0.014, R + 0.014),
          g = (a, b) => f(a + z / (R + 0.014), b);
        loge(contour(2, 0, 0, 24), g, R + 0.014, R + 0.014, -1, 0, 0.07, false, { lv: 0.005, pente: 0 });
        const x = nez(-1, y, z) ?? F.xr;
        tourneX(
          D,
          [
            ['c', -0.12, R * 0.9],
            ['c', 0.0, R],
            ['c', 0.026, R],
            ['c', 0.03, R * 0.95],
            ['c', 0.026, R * 0.88],
            ['n', -0.06, R * 0.84],
            ['n', -0.07, 0.0005],
          ],
          x,
          y,
          z,
          -1,
          26,
        );
      }
    }
    if (p.mob) {
      const x = F.xr + 0.24;
      A.mob = { x, y: haut(x, 0.3), l: F.w * 0.78 };
    }
    /* fond aspirant : deux turbines dans leur tunnel, des jupes sur les côtés */
    if (p.asp) {
      const y = F.sec(F.xr + 0.02).b0 + 0.14,
        f = face(-1, y, 0.245, 0.122, 0.122);
      loge(contour(2, 0, 0, 36), f, 0.122, 0.122, -1, 0, 0.13, true, { lv: 0.012, pente: 0, levre: 'a', paroi: 'n', fond: 'n' });
      for (const z of [-0.245, 0.245]) {
        const x = (nez(-1, y, z) ?? F.xr) + 0.05;
        tourneX(
          D,
          [
            ['a', -0.05, 0.03],
            ['a', 0.0, 0.028],
            ['a', 0.016, 0.0005],
          ],
          x,
          y,
          z,
          -1,
          16,
        );
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU,
            b = a + 0.5,
            q = (r, t, d) => D.pt(x + d, y + Math.sin(t) * r, z + Math.cos(t) * r);
          D.q('a', q(0.026, a, 0), q(0.11, a, 0), q(0.11, b, 0.036), q(0.026, b, 0.036));
          D.q('a', q(0.026, b, 0.036), q(0.11, b, 0.036), q(0.11, a, 0), q(0.026, a, 0));
        }
      }
      const s0 = F.sec(0);
      for (const g of [1, -1]) {
        const z = g * (F.cote(s0, s0.b0) - 0.03);
        boite(D, 'n', F.xB + F.Rb + 0.03, F.xA - F.Ra - 0.03, 0.03, s0.b0 + 0.02, z - 0.012, z + 0.012);
      }
    }
    /* entourage des passages de roue */
    for (const [c, R] of [
      [F.xA, F.Ra],
      [F.xB, F.Rb],
    ])
      for (const g of [1, -1]) {
        let a = null;
        for (let i = 0; i <= 22; i++) {
          const t = Math.PI * (i / 22),
            x = c - R * 0.9995 * Math.cos(t),
            s = F.sec(x),
            y = s.yb,
            z = F.cote(s, y),
            q = [D.pt(x, y, z * g), D.pt(x, y, (z - 0.03) * g), D.pt(x, y, (z - 0.03) * g), D.pt(c + (x - c) * 1.02, y + 0.01, (z - 0.33) * g)];
          if (a)
            g > 0
              ? (D.q('p', a[0], a[1], q[1], q[0]), D.q('n', a[2], a[3], q[3], q[2]))
              : (D.q('p', a[0], q[0], q[1], a[1]), D.q('n', a[2], q[2], q[3], a[3]));
          a = q;
        }
      }
    /* flanc : prise d'air, poignées, jours entre les panneaux */
    const fl = (x0, y0, l, h) => (a, b) => {
      const x = x0 + a * l,
        s = F.sec(x),
        v = Math.min(y0 + b * h, s.yS - s.r);
      return [x, v, flan(x, v)];
    };
    if (p.oui) {
      const x = mix(F.xB + F.Rb + 0.12 + p.ouil, F.xA - F.Ra - 0.1 - p.ouil, p.ouix),
        C = contour(p.ouin, p.ouit, p.ouii),
        /* entière sous l'arête de la ceinture */ hy =
          Math.min(...[-1.1, -0.7, -0.3, 0, 0.3, 0.7, 1.1].map((a) => F.sec(x + a * p.ouil)).map((q) => q.yS - q.r)) -
          p.ouih * Math.max(...C.map((q) => q[1])) -
          0.02,
        f = fl(x, Math.min(p.ouiy, hy), p.ouil, p.ouih);
      if (loge(C, f, p.ouih, p.ouil, 1, 2, 0.1, true, { pente: 0.2, marge: 0.05 })) {
        for (const a of p.ouil > 0.1 ? [-0.35, 0.15] : [0]) {
          const P = [];
          for (let k = 0; k <= 6; k++) {
            const b = -0.9 + k * 0.3,
              q = f(a, (C.i || 0) * a + b * (1 - (p.ouit || 0) * (a * 0.5 + 0.5)) * 0.9);
            P.push([q[0], q[1], q[2] - 0.022]);
          }
          barreau(D, 'n', P, [1, 0, 0], 0.008, [0.4, 0, -1], 0.05, true);
        }
      } else manque.push("prise d'air de côté");
    }
    if (p.lig) {
      const flanc = (x, y) => [x, y, flan(x, y)],
        sur = (x, z) => {
          const X = F.plie(x, F.dessus(F.sec(x), Math.abs(z)), z);
          return [X, haut(X, Math.abs(z)), z];
        },
        boutS = (x, y) => {
          const X = F.plie(x, y, F.cote(F.sec(x), y));
          return [X, y, flan(X, y)];
        };
      sur.s = -1;
      const ep = Math.max(0.0022, p.lig * 0.8),
        jour = (P, f, axe, mir) => (vif ? trait(D, 't', P, f, ep, mir) : rainure(D, T, P, f, ep, axe, mir)),
        /* une ligne brisée aux coins arrondis, redécoupée tous les 4 cm */
        rond = (L, R, boucle) => {
          const O = [],
            n = L.length,
            V = (i) => L[(i + n) % n];
          for (let i = 0; i < n; i++) {
            const b = V(i),
              r0 = R[i] || 0;
            if (!r0 || (!boucle && (i == 0 || i == n - 1))) {
              O.push(b);
              continue;
            }
            const a = V(i - 1),
              c = V(i + 1),
              la = Math.hypot(a[0] - b[0], a[1] - b[1]),
              lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
              r = Math.min(r0, la * 0.45, lc * 0.45),
              A = [b[0] + ((a[0] - b[0]) / la) * r, b[1] + ((a[1] - b[1]) / la) * r],
              C = [b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r];
            for (let k = 0; k <= 6; k++) {
              const t = k / 6;
              O.push([0, 1].map((h) => (1 - t) * (1 - t) * A[h] + 2 * t * (1 - t) * b[h] + t * t * C[h]));
            }
          }
          if (boucle) O.push(O[0]);
          const Q = [O[0]];
          for (let i = 1; i < O.length; i++) {
            const a = O[i - 1],
              b = O[i],
              k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04);
            for (let h = 1; h <= k; h++) Q.push([mix(a[0], b[0], h / k), mix(a[1], b[1], h / k)]);
          }
          return Q;
        };
      const xa = Math.min(F.x0 - 0.02, F.xA - F.Ra - 0.05),
        xm = cab.xB1,
        y0 = p.gs + 0.1,
        ps = (x) => F.sec(x).yS - 0.014;
      jour(
        rond(
          [
            [xa, ps(xa)],
            [xa + 0.016, mix(ps(xa), y0, 0.5)],
            [xa, y0],
            [xm, y0],
            [xm + 0.022, mix(ps(xm), y0, 0.5)],
            [xm, ps(xm)],
          ],
          [0, 0.2, 0.09, 0.09, 0.2, 0],
        ),
        flanc,
        2,
        true,
      );
      if (p.por == 4) {
        const x2 = Math.max(F.x3 + 0.1, F.xB + 0.12),
          A = [];
        for (let i = 0; i <= 24; i++) {
          const y = mix(y0, ps(x2), i / 24),
            d = y - p.Rb,
            r = F.Rb + 0.06;
          A.push([Math.max(x2, d < r ? F.xB + Math.sqrt(Math.max(0, r * r - d * d)) : x2), y]);
        }
        if (x2 < xm - 0.3) jour(rond([[xm - 0.012, y0], ...A], [0, 0.06]), flanc, 2, true);
      }
      /* capot et coffre : quatre coins ronds */
      const zz = (x) => (F.sec(x).zS - F.sec(x).r) * 0.8,
        cadre = (a, b) => {
          const L = [],
            R = [];
          for (let i = 0; i <= 4; i++) {
            const x = mix(a, b, i / 4);
            L.push([x, zz(x)]);
            R.push(i == 4 ? 0.1 : i ? 0.16 : 0);
          }
          for (let i = 4; i >= 0; i--) {
            const x = mix(a, b, i / 4);
            L.push([x, -zz(x)]);
            R.push(i == 4 ? 0.1 : i ? 0.16 : 0);
          }
          jour(rond(L, R), sur, 1, false);
        };
      cadre(F.x0 + 0.06, F.xf - Math.max(0.1, p.vAv * 0.6));
      if (F.x3 - F.xr > 0.3) cadre(F.x3 - 0.06, F.xr + Math.max(0.05, p.vAr * 0.7));
      /* où le pare-chocs rejoint l'aile */
      for (const [x1, x2] of [
        [F.xA + F.Ra + 0.01, F.xf - p.rAv * 0.3 - 0.02],
        [F.xB - F.Rb - 0.01, F.xr + p.rAr * 0.3 + 0.02],
      ]) {
        const A = [];
        for (let i = 0; i <= 8; i++) {
          const x = mix(x1, x2, i / 8),
            s = F.sec(x);
          const y9 = mix(s.b0, s.yS, 0.58),
            q = boutS(x, y9);
          if (OCC.some(([a, b, c, d]) => q[0] > a - 0.02 && q[0] < b + 0.02 && y9 > c - 0.02 && y9 < d + 0.02)) break;
          A.push([x, y9]);
        }
        if (A.length > 2 && Math.abs(x2 - x1) > 0.1) jour(A, boutS, 2, true);
      }
    }
    /* poignées : un creux pour les doigts, une barre devant */
    if (p.poi) {
      const xm = cab.xB1,
        y = Math.min(F.sec(xm).yS - 0.1, F.sec(xm).c1 - 0.035),
        C = contour(3, 0, 0, 22);
      for (const x of p.por == 4 ? [xm + 0.13, xm - 0.62] : [xm + 0.13]) {
        if (x < F.xB + 0.05) continue;
        const f = fl(x, y, 0.085, 0.024);
        if (!loge(C, f, 0.024, 0.085, 1, 2, 0.022, true, { lv: 0.004, pente: 0.3, levre: 'p', paroi: 'n', fond: 'n' })) continue;
        const P = [];
        for (let i = 0; i <= 8; i++) {
          const a = -1.06 + (2.12 * i) / 8,
            q = f(a, 0.12);
          P.push([q[0], q[1], q[2] + 0.014 - 0.016 * Math.abs(a / 1.06) ** 6]);
        }
        fil(D, p.poi == 1 ? 'c' : 'n', P, 0.0085, 8, true);
      }
    }
    /* ouïes du capot : deux ouvertures, des lames inclinées dedans */
    if (p.ouc) {
      const xc = mix(F.x0, F.xf, 0.42),
        zc = Math.min(0.4, F.sec(xc).zS * 0.55),
        f = (a, b) => {
          const x = xc + b * 0.15,
            z = zc + a * 0.14;
          return [x, haut(x, z), z];
        };
      if (loge(contour(5, 0, 0, 24), f, 0.15, 0.14, 1, 1, 0.07, true, { sy: 1, lv: 0.008 }))
        for (const g of [1, -1])
          for (let i = 0; i < 5; i++) {
            const b = -0.78 + i * 0.39,
              q = (a, d, e) => {
                const v = f(a, b + d);
                return D.pt(v[0], v[1] + e, v[2] * g);
              };
            for (const o of [0, 1]) {
              const L = [
                q(-0.94, 0.14, 0.003 - o * 0.006),
                q(0.94, 0.14, 0.003 - o * 0.006),
                q(0.94, -0.22, -0.026 - o * 0.006),
                q(-0.94, -0.22, -0.026 - o * 0.006),
              ];
              g > 0 == !o ? D.q('p', ...L) : D.q('p', ...L.reverse());
            }
          }
    }
    /* lamelles au-dessus de la lunette : de vraies lames, décollées du verre */
    if (p.per) {
      const { G, T: Tc, pt, K, nT, nC, NI } = cab;
      for (let i = 0; i < NI; i++) {
        if (G[i].q[2] != 4) continue;
        const J = [];
        for (let j = nT + nC; j <= 2 * K - nT - nC; j++) if (Tc[i][Math.min(j, 2 * K - 1)] == 'v' || Tc[i][j - 1] == 'v') J.push(j);
        for (let j = 0; j + 1 < J.length; j++) {
          const a = J[j],
            b = J[j + 1],
            L = [pt(i + 1, a, 0.026), pt(i, a, 0.006), pt(i, b, 0.006), pt(i + 1, b, 0.026)];
          D.q('n', ...L.map((q) => D.pt(...q)));
          D.q('n', ...L.reverse().map((q) => D.pt(q[0], q[1] - 0.006, q[2])));
        }
      }
    }
    /* essuie-glaces */
    {
      const { G, pt, K, nT, nC, nS, n } = cab;
      for (const [j0, j1] of [
        [K - 0.1 * nS, K - 0.75 * nS],
        [K + 0.62 * nS, K - 0.02 * nS],
      ]) {
        const P = [];
        for (let k = 0; k <= 6; k++) {
          const t = k / 6,
            fi = mix(0.25, n * 0.55, t),
            fj = mix(j0, j1, t),
            i = Math.floor(fi),
            j = Math.floor(fj),
            u = fi - i,
            v = fj - j,
            [a, b, c, d] = [pt(i, j, 0.012), pt(i + 1, j, 0.012), pt(i, j + 1, 0.012), pt(i + 1, j + 1, 0.012)];
          P.push([0, 1, 2].map((q) => mix(mix(a[q], b[q], u), mix(c[q], d[q], u), v)));
        }
        fil(D, 'n', P, 0.005, 6);
        fil(
          D,
          'n',
          [P[0], P[2], P[4]].map((q) => [q[0] + 0.012, q[1] + 0.008, q[2]]),
          0.007,
          6,
        );
      }
    }
    /* rétroviseurs : leur pied sur la porte, leur coque dehors */
    {
      const x = F.x0 - 0.26,
        [y, z] = cab.hx(x);
      A.ret = [
        [x, y + 0.02, z - 0.01],
        [x + 0.03, y + 0.13, z + 0.13],
      ];
    }
    /* ---- l'intérieur ---- */
    {
      const xs = b9.xs,
        xa = xs - 0.84,
        pl = b9.pla > 2,
        x1 = F.x0 - 0.05,
        /* le point de la face arrière qui rentre le plus : l'habitacle s'arrête devant */
        cr =
          Math.max(...[0.2, 0.5, 0.8, 1].flatMap((t) => [0, 0.5, 0.9].map((u) => F.plie(F.xr, mix(p.gs, F.haut(F.xr), t), u * F.larg(F.xr))))) + 0.05,
        x2 = Math.max(cr, p.toit == 3 ? Math.max(F.xr + 0.15, xs - 0.34) : Math.max(F.x3 + 0.04, pl ? xa - 0.3 : xs - 0.32)),
        n = 12,
        fo = p.gs + 0.07,
        L = [];
      for (let i = 0; i <= n; i++) {
        const x = mix(x2, x1, i / n),
          [y, z] = cab.hx(x),
          s = F.sec(x);
        L.push([x, F.dessus(s, z - 0.035) + 0.002, z - 0.035]);
      }
      for (let i = 0; i < n; i++) {
        const [a, b] = [L[i], L[i + 1]];
        trou(T, [a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]]], 1, 1, 0.2);
      }
      const R = ['i', 'm', 'm', 'm', 'm'],
        pr = ([x, y, z]) => [
          [x, y, z],
          [x, y - 0.035, z - 0.012],
          [x, mix(y, fo, 0.5), z - 0.022],
          [x, fo + 0.05, z - 0.06],
          [x, fo, z - 0.11],
          [x, fo, 0],
        ];
      for (const g of [1, -1])
        for (let i = 0; i < n; i++) {
          const a = pr(L[i]),
            b = pr(L[i + 1]);
          for (let j = 0; j < 5; j++) {
            const q = [a[j], b[j], b[j + 1], a[j + 1]].map((v) => D.pt(v[0], v[1], v[2] * g));
            g > 0 ? D.q(R[j], ...q) : D.q(R[j], ...q.reverse());
          }
        }
      for (const [q, d] of [
        [L[0], 1],
        [L[n], -1],
      ]) {
        const P = pr(q),
          a = [
            ...P,
            ...P.slice(0, 5)
              .reverse()
              .map((v) => [v[0], v[1], -v[2]]),
          ].map((v) => D.pt(...v)),
          c = D.pt(q[0], (q[1] + fo) / 2, 0);
        for (let i = 0; i < a.length; i++) d > 0 ? D.t('m', c, a[(i + 1) % a.length], a[i]) : D.t('m', c, a[i], a[(i + 1) % a.length]);
      }
      /* la planche de bord, d'un seul tenant d'une porte à l'autre */
      const [, yd, zd] = L[n],
        PB = [
          [x1, yd - 0.005],
          [x1 - 0.16, yd + 0.012],
          [x1 - 0.29, yd + 0.002],
          [x1 - 0.325, yd - 0.035],
          [x1 - 0.3, yd - 0.16],
          [x1 - 0.22, yd - 0.26],
          [x1 - 0.06, yd - 0.28],
        ];
      let pa = null;
      for (let k = 0; k <= 10; k++) {
        const z = mix(-zd + 0.014, zd - 0.014, k / 10),
          ca = 0.022 * Math.exp(-(((z + 0.34) / 0.13) ** 2)),
          l = PB.map(([x, y], i) => D.pt(x - (i > 1 && i < 4 ? ca : 0), y + (i == 1 || i == 2 ? ca : 0), z));
        if (pa) for (let i = 0; i + 1 < l.length; i++) D.q(i < 3 ? 'k' : 'i', pa[i + 1], l[i + 1], l[i], pa[i]);
        pa = l;
      }
      A.int = { xs, xa, pl, fo, yd, x1, x2, zd, dos: L[0], xb: x1 - 0.325 };
      /* derrière les sièges : une plage moquettée, ou la fenêtre sur le moteur central */
      if (F.x3 < x2 - 0.06) {
        const mo = b9.B.find((q) => q.t == 'm' && q.x + q.l / 2 < x2 && q.x - q.l / 2 > F.x3 - 0.1),
          e0 = mo ? Math.max(F.x3 + 0.12, mo.x - mo.l / 2 - 0.04) : 0,
          e1 = mo ? Math.min(x2 - 0.03, mo.x + mo.l / 2 + 0.04) : 0,
          baie = mo && e1 - e0 > 0.2,
          zq = baie ? mo.w / 2 + 0.05 : 0,
          nn = 8,
          X = [],
          /* la plage commence là où la lunette est assez haute pour la couvrir */
          xd = Math.min(x2 - 0.04, Math.max(cr, F.x3 + 0.03) + (0.045 * (p.x2 - F.x3)) / Math.max(0.05, p.h2 - haut(F.x3, 0)));
        for (let i = 0; i <= nn; i++) X.push(mix(xd, x2, i / nn));
        if (baie) (X.push(e0, e1), X.sort((a, b) => a - b));
        for (let i = 0; i + 1 < X.length; i++) {
          const [a, b] = [X[i], X[i + 1]];
          if (b - a < 1e-4) continue;
          const dd = (a + b) / 2 > e0 && (a + b) / 2 < e1 && baie,
            Zb = [cab.hx(a)[1] - 0.05, cab.hx(b)[1] - 0.05],
            bd = dd
              ? [
                  [zq, 1],
                  [-1, -zq],
                ]
              : [[-1, 1]];
          for (const [u, v] of bd) {
            const z = (t, k) => (Math.abs(t) == 1 ? t * Zb[k] : t),
              N9 = 6;
            for (let k = 0; k < N9; k++) {
              const q = (x, j, t) => {
                const zz = mix(z(u, j), z(v, j), t);
                return D.pt(x, haut(x, zz) + 0.008, zz);
              };
              D.q('m', q(a, 0, k / N9), q(a, 0, (k + 1) / N9), q(b, 1, (k + 1) / N9), q(b, 1, k / N9));
            }
          }
          if (dd) {
            const y = haut((a + b) / 2, 0);
            trou(
              T,
              [
                [a, y, -zq],
                [b, y, -zq],
                [b, y, zq],
                [a, y, zq],
              ],
              1,
              1,
              0.2,
            );
          }
        }
        if (baie) {
          const h = (x, z) => haut(x, z) + 0.008,
            mur = (P) => {
              const q = P.map(([x, z]) => D.pt(x, h(x, z), z)),
                r = P.map(([x, z]) => D.pt(x, h(x, z) - 0.24, z));
              D.q('n', q[0], q[1], r[1], r[0]);
            };
          mur([
            [e0, zq],
            [e1, zq],
          ]);
          mur([
            [e1, -zq],
            [e0, -zq],
          ]);
          mur([
            [e0, -zq],
            [e0, zq],
          ]);
          mur([
            [e1, zq],
            [e1, -zq],
          ]);
          for (const z of [-zq, zq])
            fil(
              D,
              'c',
              [
                [e0, h(e0, z), z],
                [(e0 + e1) / 2, h((e0 + e1) / 2, z), z],
                [e1, h(e1, z), z],
              ],
              0.008,
              6,
            );
          A.baie = [e0, e1, zq];
        }
      }
    }
    return { D, N, T, A, manque };
  }

  const BASEA = {
    e: 2.55,
    pf: 0.86,
    pa: 0.84,
    W: 1.86,
    gs: 0.13,
    R: 0.33,
    Rb: 0.335,
    jeu: 0.07,
    lpa: 0.225,
    lpb: 0.25,
    voie: 0,
    arcn: 2,
    evl: 0.3,
    ev: 0.035,
    hn: 0.62,
    hc: 0.79,
    kc: 0,
    hb: 0.9,
    kb: 0.1,
    hd: 0.94,
    kd: 0,
    ht: 0.92,
    kt: 0.3,
    wn: 0.9,
    wa: 0.98,
    kwa: 0,
    wp: 0.95,
    kwp: 0,
    wr: 1,
    kwr: 0,
    wt: 0.9,
    x0: 0.68,
    x1: -0.12,
    H: 1.3,
    k1: 0.2,
    x2: -0.85,
    h2: 1.27,
    k2: 0.1,
    x3: -1.75,
    bt: 0.03,
    bul: 0,
    rc: 0.22,
    fru: 0.2,
    epl: 0.09,
    cpb: 0.16,
    clu: 0.1,
    toit: 0,
    mont: 0.4,
    lun: 0.12,
    per: 0,
    vit: 0.35,
    rAv: 0.16,
    vAv: 0.1,
    cAv: 0.16,
    iAv: 0.1,
    nzAv: 0,
    nzy: 0.55,
    rmAv: 0.05,
    rAr: 0.14,
    vAr: 0.08,
    cAr: 0.1,
    iAr: 0,
    rmAr: 0.08,
    ailA: 0,
    ailR: 0,
    ep: 0.14,
    kS: 0.3,
    th: 0.05,
    tl: 0.05,
    hv: 0.45,
    kM: 0,
    bom: 0.06,
    l1a: 0.72,
    l1r: 0.78,
    l1d: 0.014,
    l1k: 0.7,
    l2a: 0.32,
    l2r: 0.34,
    l2d: 0.016,
    l2k: 0.5,
    cav: 0.01,
    bos: 0,
    bosl: 0.25,
    ner: 0.006,
    nerz: 0.55,
    nerk: 0.5,
    crx: 0,
    ouc: 0,
    phy: 0.6,
    phz: 0.74,
    phh: 0.05,
    phl: 0.19,
    phn: 3,
    pht: 0.3,
    phi: 0.15,
    phs: 1,
    cal: 2,
    caly: 0.34,
    calh: 0.085,
    call: 0.42,
    caln: 5,
    calt: 0.1,
    chr: 0,
    pri: 1,
    priy: 0.33,
    priz: 0.74,
    prih: 0.07,
    pril: 0.13,
    prin: 4,
    prit: 0.3,
    prii: 0,
    feb: 0,
    fey: 0.74,
    fez: 0.66,
    feh: 0.045,
    fel: 0.24,
    fen: 4,
    fet: 0,
    fei: 0,
    fes: 3,
    dif: 0,
    ech: 2,
    bec: 0,
    bnv: 0,
    bnr: 0.17,
    imm: 1,
    immy: 0.56,
    oui: 0,
    ouix: 0.15,
    ouiy: 0.62,
    ouil: 0.14,
    ouih: 0.09,
    ouin: 3,
    ouit: 0.3,
    ouii: 0,
    lig: 0.0045,
    esc: 0,
    mob: 0,
    asp: 0,
    deu: 0,
    por: 2,
    poi: 1,
    ou: 'av',
  };

  const SILA = [
    ['Coupé', {}],
    [
      'Ronde, moteur arrière',
      {
        e: 2.35,
        pf: 0.92,
        pa: 0.98,
        W: 1.84,
        hn: 0.56,
        hc: 0.72,
        hb: 0.89,
        hd: 0.9,
        ht: 0.74,
        kt: 0,
        x0: 0.66,
        x1: -0.02,
        H: 1.3,
        k1: 0,
        x2: -0.6,
        h2: 1.28,
        k2: 0,
        x3: -1.92,
        bt: 0.05,
        rc: 0.34,
        fru: 0.26,
        epl: 0.14,
        ailA: 0.1,
        ailR: 0.07,
        bom: 0.02,
        ep: 0.2,
        kS: 0,
        wp: 0.9,
        wn: 0.84,
        wt: 0.84,
        rAv: 0.3,
        vAv: 0.2,
        cAv: 0.3,
        rAr: 0.28,
        vAr: 0.2,
        cAr: 0.25,
        phy: 0.62,
        phz: 0.7,
        phh: 0.1,
        phl: 0.11,
        phn: 2,
        pht: 0,
        phi: 0,
        phs: 0,
        cal: 0,
        priy: 0.3,
        priz: 0.55,
        pril: 0.24,
        prih: 0.05,
        feb: 1,
        fey: 0.66,
        feh: 0.05,
        l1d: 0,
        l2d: 0.01,
        cav: 0,
        ner: 0,
        lun: 0.3,
        immy: 0.5,
        per: 1,
        ev: 0.06,
        evl: 0.4,
        ou: 'ar',
        Rb: 0.345,
        lpb: 0.305,
        ech: 3,
        bec: 0.03,
      },
    ],
    [
      'Berlinette centrale',
      {
        e: 2.65,
        pf: 1.02,
        pa: 0.84,
        W: 1.96,
        gs: 0.11,
        hn: 0.42,
        hc: 0.66,
        hb: 0.84,
        hd: 0.9,
        ht: 0.9,
        kt: 0.5,
        x0: 0.98,
        x1: 0.1,
        H: 1.17,
        k1: 0,
        x2: -0.35,
        h2: 1.15,
        k2: 0,
        x3: -1.72,
        rc: 0.3,
        fru: 0.3,
        epl: 0.16,
        ailA: 0.09,
        ailR: 0.07,
        bom: 0.01,
        wp: 0.9,
        kwp: 0,
        wn: 0.86,
        rAv: 0.26,
        cAv: 0.34,
        iAv: 0.25,
        vAv: 0.1,
        ev: 0.05,
        phy: 0.55,
        phz: 0.77,
        phh: 0.05,
        phl: 0.13,
        phn: 3,
        pht: 0.75,
        phi: 0.35,
        phs: 2,
        cal: 2,
        caly: 0.24,
        calh: 0.05,
        call: 0.36,
        pri: 1,
        priy: 0.25,
        priz: 0.72,
        pril: 0.14,
        prih: 0.06,
        fey: 0.76,
        fez: 0.68,
        feh: 0.07,
        fel: 0.07,
        fen: 2,
        fes: 0,
        oui: 1,
        ouix: 0.06,
        ouiy: 0.6,
        ouil: 0.2,
        ouih: 0.14,
        ouin: 3,
        ouit: -0.9,
        ouii: 0.1,
        l1d: 0.02,
        l1k: 0.8,
        l1a: 0.55,
        l1r: 0.78,
        cav: 0.035,
        dif: 1,
        ech: 4,
        per: 1,
        lun: 0.25,
        ou: 'ce',
        R: 0.335,
        Rb: 0.355,
        lpa: 0.245,
        lpb: 0.325,
        mont: 0.25,
      },
    ],
    [
      'Grosse américaine',
      {
        e: 2.75,
        pf: 0.92,
        pa: 1.12,
        W: 1.94,
        gs: 0.15,
        hn: 0.78,
        hc: 0.9,
        kc: 0.3,
        hb: 0.97,
        kb: 0.4,
        hd: 1.0,
        ht: 0.99,
        kt: 0.8,
        x0: 0.34,
        x1: -0.38,
        H: 1.37,
        k1: 0.5,
        x2: -0.95,
        h2: 1.34,
        k2: 0.3,
        x3: -1.95,
        rc: 0.16,
        fru: 0.17,
        epl: 0.13,
        bom: 0.03,
        ep: 0.1,
        kS: 0.75,
        wn: 0.94,
        wt: 0.94,
        wp: 0.95,
        rAv: 0.07,
        vAv: 0.05,
        cAv: 0.08,
        iAv: -0.1,
        rAr: 0.07,
        vAr: 0.04,
        cAr: 0.05,
        iAr: 0.06,
        bos: 0.045,
        bosl: 0.28,
        ner: 0.008,
        nerk: 1,
        phy: 0.67,
        phz: 0.77,
        phh: 0.07,
        phl: 0.16,
        phn: 7,
        pht: 0,
        phi: 0,
        phs: 1,
        cal: 1,
        caly: 0.64,
        calh: 0.1,
        call: 0.5,
        caln: 7,
        calt: 0,
        pri: 1,
        priy: 0.33,
        priz: 0.6,
        pril: 0.22,
        prih: 0.06,
        prin: 6,
        prit: 0,
        fey: 0.82,
        fez: 0.68,
        feh: 0.07,
        fel: 0.24,
        fen: 7,
        fes: 4,
        l1a: 0.82,
        l1r: 0.84,
        l1d: 0.022,
        l1k: 1,
        l2d: 0.02,
        cav: 0.02,
        ailR: 0.04,
        R: 0.35,
        Rb: 0.36,
        lpa: 0.245,
        lpb: 0.285,
        lun: 0.18,
        bec: 0.02,
      },
    ],
    [
      'Hypercar',
      {
        e: 2.75,
        pf: 1.0,
        pa: 0.9,
        W: 2.04,
        gs: 0.09,
        hn: 0.38,
        hc: 0.56,
        kc: 0.3,
        hb: 0.76,
        hd: 0.9,
        kd: 0.3,
        ht: 0.93,
        kt: 0.8,
        x0: 1.15,
        x1: 0.2,
        immy: 0.5,
        bnr: 0.3,
        H: 1.1,
        k1: 0.1,
        x2: -0.3,
        h2: 1.09,
        k2: 0,
        x3: -1.95,
        rc: 0.4,
        fru: 0.42,
        epl: 0.2,
        ailA: 0.17,
        ailR: 0.1,
        bom: -0.02,
        wn: 0.9,
        wa: 1,
        wp: 0.84,
        kwp: 0.2,
        wr: 1,
        wt: 0.92,
        rAv: 0.16,
        cAv: 0.42,
        iAv: 0.35,
        ev: 0.03,
        kS: 0.6,
        ep: 0.12,
        phy: 0.53,
        phz: 0.8,
        phh: 0.035,
        phl: 0.13,
        phn: 4,
        pht: 0.9,
        phi: 0.35,
        phs: 2,
        cal: 2,
        caly: 0.2,
        calh: 0.05,
        call: 0.3,
        caln: 6,
        pri: 1,
        priy: 0.22,
        priz: 0.68,
        pril: 0.22,
        prih: 0.07,
        prit: -0.5,
        prii: 0.1,
        feb: 1,
        fey: 0.79,
        feh: 0.02,
        oui: 1,
        ouix: 0.02,
        ouiy: 0.55,
        ouil: 0.27,
        ouih: 0.18,
        ouin: 4,
        ouit: -0.95,
        ouii: 0.15,
        l1d: 0.03,
        l1k: 1,
        l1a: 0.46,
        l1r: 0.8,
        cav: 0.07,
        l2d: 0.03,
        toit: 1,
        dif: 2,
        ech: 3,
        per: 1,
        lun: 0.3,
        mont: 0.1,
        ou: 'ce',
        R: 0.34,
        Rb: 0.36,
        lpa: 0.265,
        lpb: 0.345,
      },
    ],
    [
      'Compacte',
      {
        e: 2.6,
        pf: 0.84,
        pa: 0.64,
        W: 1.8,
        gs: 0.15,
        hn: 0.7,
        hc: 0.9,
        hb: 1.0,
        hd: 1.0,
        ht: 0.98,
        x0: 0.72,
        x1: -0.1,
        H: 1.46,
        k1: 0.2,
        x2: -1.5,
        h2: 1.4,
        k2: 0.5,
        x3: -1.84,
        rc: 0.15,
        fru: 0.15,
        epl: 0.05,
        bom: 0.07,
        phy: 0.68,
        phz: 0.77,
        phh: 0.06,
        phl: 0.16,
        fey: 0.86,
        fez: 0.72,
        feh: 0.07,
        fel: 0.17,
        por: 4,
        l1a: 0.8,
        l1r: 0.86,
        cal: 1,
        caly: 0.6,
        calh: 0.05,
        call: 0.36,
        lun: 0.3,
        vit: 0.3,
        ech: 1,
        R: 0.32,
        Rb: 0.32,
        lpa: 0.215,
        lpb: 0.215,
        mont: 0.6,
      },
    ],
    [
      'Break',
      {
        e: 2.8,
        pf: 0.86,
        pa: 1.05,
        W: 1.86,
        gs: 0.14,
        hn: 0.68,
        hc: 0.86,
        hb: 0.97,
        hd: 0.99,
        ht: 0.97,
        x0: 0.72,
        x1: -0.1,
        H: 1.43,
        x2: -2.0,
        h2: 1.38,
        k2: 0.5,
        x3: -2.34,
        rc: 0.15,
        fru: 0.16,
        epl: 0.05,
        por: 4,
        l1a: 0.78,
        l1r: 0.83,
        phy: 0.66,
        fey: 0.8,
        cal: 1,
        caly: 0.58,
        calh: 0.06,
        call: 0.38,
        vit: 0.1,
        lun: 0.3,
        mont: 0.6,
      },
    ],
    [
      'Tout-terrain',
      {
        e: 2.65,
        pf: 0.78,
        pa: 0.72,
        W: 1.94,
        gs: 0.3,
        bnv: 0.14,
        bnr: 0.14,
        immy: 0.72,
        R: 0.41,
        Rb: 0.41,
        jeu: 0.15,
        lpa: 0.265,
        lpb: 0.265,
        arcn: 4,
        hn: 1.08,
        hc: 1.15,
        kc: 0.6,
        hb: 1.18,
        kb: 0.8,
        hd: 1.2,
        ht: 1.2,
        kt: 1,
        x0: 0.52,
        x1: 0.2,
        H: 1.88,
        k1: 0.8,
        x2: -1.92,
        h2: 1.86,
        k2: 0.85,
        x3: -2.0,
        rc: 0.07,
        fru: 0.09,
        epl: 0.04,
        cpb: 0.04,
        clu: 0.02,
        bom: 0.02,
        ep: 0.08,
        kS: 0.8,
        wn: 0.94,
        wa: 0.96,
        wp: 0.94,
        wr: 0.96,
        wt: 0.94,
        rAv: 0.06,
        vAv: 0.05,
        cAv: 0.03,
        iAv: 0,
        rAr: 0.05,
        vAr: 0.03,
        cAr: 0.02,
        rmAv: 0.16,
        rmAr: 0.14,
        ev: 0.015,
        l1a: 1.0,
        l1r: 1.0,
        l1d: 0.01,
        l1k: 1,
        l2a: 0.55,
        l2r: 0.55,
        l2d: 0.008,
        cav: 0,
        phy: 0.92,
        phz: 0.72,
        phh: 0.1,
        phl: 0.11,
        phn: 2,
        pht: 0,
        phi: 0,
        phs: 0,
        cal: 3,
        caly: 0.92,
        calh: 0.11,
        call: 0.42,
        caln: 8,
        calt: 0,
        pri: 0,
        fey: 0.95,
        fez: 0.82,
        feh: 0.14,
        fel: 0.06,
        fen: 7,
        fes: 4,
        por: 4,
        vit: 0.06,
        lun: 0.25,
        mont: 0.9,
        ech: 1,
        ner: 0,
        bos: 0.03,
        bosl: 0.35,
      },
    ],
    [
      'Barquette',
      {
        e: 2.35,
        pf: 0.82,
        pa: 0.8,
        W: 1.78,
        gs: 0.11,
        hn: 0.57,
        hc: 0.8,
        hb: 0.84,
        hd: 0.84,
        ht: 0.76,
        immy: 0.44,
        x0: 0.5,
        x1: 0.2,
        H: 1.0,
        k1: 0.2,
        x2: -0.3,
        h2: 1.0,
        x3: -0.9,
        toit: 3,
        ailA: 0.08,
        ailR: 0.08,
        bom: 0.01,
        ep: 0.18,
        kS: 0,
        rAv: 0.28,
        cAv: 0.3,
        vAv: 0.16,
        rAr: 0.24,
        cAr: 0.2,
        phy: 0.56,
        phz: 0.7,
        phh: 0.08,
        phl: 0.1,
        phn: 2,
        pht: 0,
        phi: 0,
        phs: 0,
        cal: 2,
        caly: 0.34,
        calh: 0.07,
        call: 0.28,
        caln: 2.3,
        pri: 0,
        fey: 0.62,
        fez: 0.66,
        feh: 0.05,
        fel: 0.05,
        fen: 2,
        fes: 0,
        l1d: 0,
        l2d: 0,
        cav: 0,
        ner: 0,
        R: 0.3,
        Rb: 0.31,
        lpa: 0.205,
        lpb: 0.225,
        ech: 1,
        lun: 0.3,
      },
    ],
  ];

  /* une zone : nom, vue, pièces toutes faites, réglages fins [clé, nom, mini, maxi] */
  const ZONEA = [
    { n: 'Silhouettes', v: 'q', sil: 1 },
    {
      n: 'Profil',
      v: 'c',
      poi: ['x0', 'P1', 'P2', 'x3', 'hn', 'hc', 'hb', 'hd', 'ht'],
      aide: 'Tire les points. Touche un point pour régler son angle.',
      R: [
        ['ailA', 'Ailes avant galbées', -0.02, 0.2],
        ['ailR', 'Hanches arrière', -0.02, 0.2],
        ['bom', 'Bombé du capot et du coffre', -0.04, 0.14],
      ],
    },
    {
      n: 'Largeur',
      v: 'h',
      poi: ['wn', 'wa', 'wp', 'wr', 'wt'],
      aide: 'Vue de dessus : tire les points vers toi ou vers le centre.',
      R: [
        ['W', 'Largeur totale', 1.5, 2.1],
        ['epl', 'Recul des vitres (épaule)', 0.02, 0.28],
      ],
    },
    {
      n: 'Empattement et garde',
      v: 'c',
      P: [
        ['Court', { e: 2.25, pf: 0.78, pa: 0.7 }],
        ['Équilibré', { e: 2.55, pf: 0.86, pa: 0.84 }],
        ['Long', { e: 2.9, pf: 0.9, pa: 1.0 }],
        ['Posé', { gs: 0.08, jeu: 0.04 }],
        ['Rehaussé', { gs: 0.28, jeu: 0.14 }],
      ],
      R: [
        ['e', 'Empattement', 2.1, 3.1],
        ['pf', 'Devant les roues avant', 0.55, 1.2],
        ['pa', 'Derrière les roues arrière', 0.45, 1.3],
        ['gs', 'Hauteur au sol', 0.07, 0.34],
        ['R', 'Taille des roues avant', 0.27, 0.44],
        ['Rb', 'Taille des roues arrière', 0.27, 0.44],
        ['voie', 'Roues rentrées ou sorties', -0.06, 0.05],
      ],
    },
    {
      n: 'Mécanique',
      v: 'm',
      meca: 1,
    },
    { n: 'Options spéciales', v: 'q', spe: 1 },
    {
      n: 'Pare-chocs avant',
      v: 'f',
      P: [
        ['Arrondi', { rAv: 0.3, vAv: 0.2, cAv: 0.3, iAv: 0.1, rmAv: 0.06 }],
        ['Carré', { rAv: 0.05, vAv: 0.03, cAv: 0.05, iAv: 0, rmAv: 0.04 }],
        ['Requin', { rAv: 0.12, vAv: 0.05, cAv: 0.25, iAv: -0.35, rmAv: 0.05 }],
        ['Coin', { rAv: 0.2, vAv: 0.08, cAv: 0.4, iAv: 0.45, rmAv: 0.02 }],
        ['Course', { rAv: 0.1, vAv: 0.06, cAv: 0.2, iAv: 0.2, rmAv: 0 }],
      ],
      R: [
        ['rAv', 'Arrondi des coins', 0.02, 0.4],
        ['vAv', 'Arrondi du bord du capot', 0.01, 0.28],
        ['cAv', 'Courbe vue de dessus', 0, 0.5],
        ['iAv', 'Inclinaison du nez', -0.45, 0.5],
        ['nzAv', 'Arête en avant', -0.08, 0.14],
        ['nzy', "Hauteur de l'arête", 0.25, 0.8],
        ['rmAv', 'Dessous relevé', -0.02, 0.2],
        ['bnv', 'Bas noir', 0, 0.3],
      ],
    },
    {
      n: 'Calandre et prises',
      v: 'f',
      P: [
        ['Sans', { cal: 0 }],
        ['Bouche basse', { cal: 2, caly: 0.3, calh: 0.08, call: 0.45, caln: 5, calt: 0.1 }],
        ['Ovale', { cal: 2, caly: 0.5, calh: 0.1, call: 0.3, caln: 2, calt: 0 }],
        ['Large à lames', { cal: 1, caly: 0.6, calh: 0.09, call: 0.5, caln: 7, calt: 0 }],
        ['Grille haute', { cal: 3, caly: 0.45, calh: 0.2, call: 0.3, caln: 4, calt: 0.35 }],
        ['Sourire', { cal: 2, caly: 0.33, calh: 0.1, call: 0.5, caln: 3, calt: 0.65 }],
      ],
      R: [
        ['caly', 'Hauteur', 0.18, 1.05],
        ['calh', 'Épaisseur', 0.02, 0.26],
        ['call', 'Largeur', 0.08, 0.72],
        ['caln', 'Ovale ou carrée', 1.3, 9],
        ['calt', 'Bouts pincés', -0.5, 0.85],
        ['chr', 'Chromée', 0, 1, 1],
        ['pri', 'Prises de côté', 0, 1, 1],
        ['priy', 'Prises : hauteur', 0.16, 0.8],
        ['priz', "Prises : écart, jusque sur l'aile", 0.3, 1.3],
        ['pril', 'Prises : largeur', 0.03, 0.4],
        ['prih', 'Prises : épaisseur', 0.02, 0.18],
        ['prit', 'Prises : effilées', -0.9, 0.9],
        ['prii', 'Prises : inclinées', -0.8, 0.8],
      ],
    },
    {
      n: 'Dessin des phares',
      v: 'f',
      P: [
        ['Ronds', { phh: 0.1, phl: 0.11, phn: 2, pht: 0, phi: 0, phs: 0 }],
        ['Rectangles', { phh: 0.07, phl: 0.17, phn: 7, pht: 0, phi: 0, phs: 1 }],
        ['Goutte', { phh: 0.08, phl: 0.16, phn: 2.2, pht: 0.7, phi: 0.3, phs: 0 }],
        ['Fente', { phh: 0.025, phl: 0.22, phn: 5, pht: 0.4, phi: 0.12, phs: 2 }],
        ['Griffe', { phh: 0.06, phl: 0.17, phn: 3, pht: 0.95, phi: 0.4, phs: 2 }],
        ['Contour', { phh: 0.07, phl: 0.16, phn: 5, pht: 0.2, phi: 0.1, phs: 3 }],
        ['Trois points', { phh: 0.045, phl: 0.2, phn: 6, pht: 0.2, phi: 0.12, phs: 4 }],
      ],
      R: [
        ['phy', 'Hauteur', 0.3, 1.1],
        ['phz', "Écart, jusque sur l'aile", 0.3, 1.3],
        ['phl', 'Longueur', 0.03, 0.42],
        ['phh', 'Épaisseur', 0.012, 0.16],
        ['phn', 'Rond ou carré', 1.3, 9],
        ['pht', 'Effilé', -0.9, 0.98],
        ['phi', 'Incliné', -0.8, 0.9],
      ],
    },
    {
      n: 'Capot',
      v: 'a',
      P: [
        ['Lisse', { bos: 0, ner: 0, ouc: 0, crx: 0 }],
        ['Nervuré', { bos: 0, ner: 0.014, nerz: 0.5, nerk: 1, crx: 0 }],
        ['Bosse', { bos: 0.06, bosl: 0.24, ner: 0, crx: 0 }],
        ['Double bosse', { bos: -0.02, bosl: 0.14, ner: 0.03, nerz: 0.42, nerk: 0, crx: 0 }],
        ['Creusé', { bos: 0, ner: 0.01, nerz: 0.7, nerk: 0.8, crx: 0.04 }],
        ['Ouïes', { ouc: 1 }],
      ],
      R: [
        ['bos', 'Bosse centrale', -0.05, 0.14],
        ['bosl', 'Largeur de la bosse', 0.08, 0.5],
        ['ner', 'Nervures', -0.03, 0.04],
        ['nerz', 'Écart des nervures', 0.1, 0.9],
        ['nerk', 'Nervures vives', 0, 1],
        ['crx', 'Creux', 0, 0.09],
        ['ouc', "Ouïes d'aération", 0, 1, 1],
      ],
    },
    {
      n: 'Pare-brise et vitres',
      v: 'q',
      P: [
        ['Plat', { cpb: 0.02, clu: 0.02 }],
        ['Courbe', { cpb: 0.16, clu: 0.1 }],
        ['Visière', { cpb: 0.34, clu: 0.2, mont: 0 }],
        ['Montants fins', { mont: 0.05 }],
        ['Montants épais', { mont: 1 }],
        ['Lunette à lames', { per: 1 }],
      ],
      R: [
        ['cpb', 'Courbure du pare-brise', 0, 0.4],
        ['clu', 'Courbure de la lunette', 0, 0.35],
        ['mont', 'Épaisseur des montants', 0, 1],
        ['vit', 'Où finit la vitre de côté', 0, 0.9],
        ['lun', 'Tôle sous la lunette', 0, 0.96],
        ['per', 'Lamelles sur la lunette', 0, 1, 1],
      ],
    },
    {
      n: 'Toit',
      v: 'q',
      P: [
        ['Carrosserie', { toit: 0 }],
        ['Noir', { toit: 1 }],
        ['Verre', { toit: 2 }],
        ['Sans toit', { toit: 3 }],
        ['Double bulle', { toit: 0, bul: 0.035 }],
        ['Bulle', { bt: 0.09, rc: 0.4, bul: 0 }],
      ],
      R: [
        ['bt', 'Bombé', 0, 0.12],
        ['bul', 'Creux central', 0, 0.06],
        ['rc', 'Bords arrondis', 0.03, 0.5],
        ['fru', 'Toit plus étroit que les portes', 0, 0.45],
      ],
    },
    {
      n: 'Côtés',
      v: 'c',
      P: [
        ['Lisse', { l1d: 0, l2d: 0, cav: 0, kM: 0 }],
        ['Une arête', { l1d: 0.022, l1k: 1, l2d: 0, cav: 0 }],
        ['Flanc creusé', { l1d: 0.02, l1k: 0.7, l2d: 0.02, cav: 0.045 }],
        ['Arête montante', { l1d: 0.024, l1k: 1, l1a: 0.5, l1r: 0.82, l2d: 0.012, cav: 0.02 }],
        ['Galbe rond', { l1d: 0, l2d: 0, cav: 0, kM: 0, hv: 0.5, th: 0.12, tl: 0.12 }],
        ['Facettes', { kM: 1, hv: 0.5, th: 0.1, tl: 0.12, l1d: 0, l2d: 0, cav: 0, kS: 1 }],
      ],
      R: [
        ['l1d', 'Arête haute', -0.03, 0.04],
        ['l1k', 'Arête haute : douce ou vive', 0, 1],
        ['l1a', "Arête haute : départ à l'avant", 0.35, 1.1],
        ['l1r', "Arête haute : fin à l'arrière", 0.35, 1.1],
        ['l2d', 'Arête basse', -0.03, 0.04],
        ['l2k', 'Arête basse : douce ou vive', 0, 1],
        ['l2a', 'Arête basse à l’avant', 0.2, 0.6],
        ['l2r', 'Arête basse à l’arrière', 0.2, 0.6],
        ['cav', 'Creux entre les deux', 0, 0.1],
        ['kS', "Bord d'aile doux ou vif", 0, 1],
        ['ep', "Rayon du bord d'aile", 0.03, 0.28],
        ['th', 'Rentré en haut', 0, 0.2],
        ['tl', 'Rentré en bas', 0, 0.2],
        ['hv', 'Hauteur du ventre', 0.15, 0.85],
        ['kM', 'Ventre rond ou plié', 0, 1],
        ['oui', 'Prise de côté', 0, 1, 1],
        ['ouix', 'Prise : position', 0, 1],
        ['ouiy', 'Prise : hauteur', 0.3, 1],
        ['ouil', 'Prise : longueur', 0.04, 0.34],
        ['ouih', 'Prise : épaisseur', 0.02, 0.24],
        ['ouit', 'Prise : effilée', -0.98, 0.98],
        ['ouii', 'Prise : inclinée', -0.7, 0.7],
      ],
    },
    {
      n: 'Passages de roue',
      v: 'c',
      P: [
        ['Ronds', { arcn: 2 }],
        ['Aplatis', { arcn: 3.2 }],
        ['Carrés', { arcn: 6 }],
        ['Ailes larges', { ev: 0.085, evl: 0.38 }],
        ['Discrets', { ev: 0 }],
      ],
      R: [
        ['arcn', 'Rond ou carré', 1.7, 7],
        ['jeu', 'Espace autour du pneu', 0.02, 0.25],
        ['ev', 'Gonflement', 0, 0.12],
        ['evl', 'Étendue du gonflement', 0.08, 0.5],
      ],
    },
    {
      n: 'Arrière',
      v: 'r',
      P: [
        ['Arrondi', { rAr: 0.3, vAr: 0.2, cAr: 0.25, iAr: 0 }],
        ['Coupé net', { rAr: 0.04, vAr: 0.02, cAr: 0.03, iAr: 0 }],
        ['Rentrant', { rAr: 0.1, vAr: 0.03, cAr: 0.1, iAr: 0.45 }],
        ['Becquet intégré', { bec: 0.06, kt: 0.9 }],
        ['Diffuseur', { dif: 1, rmAr: 0.2 }],
        ['Aucun appendice', { bec: 0, dif: 0 }],
      ],
      R: [
        ['rAr', 'Arrondi des coins', 0.02, 0.4],
        ['vAr', 'Arrondi du bord du coffre', 0.01, 0.28],
        ['cAr', 'Courbe vue de dessus', 0, 0.45],
        ['iAr', 'Inclinaison', -0.4, 0.5],
        ['rmAr', 'Dessous relevé', 0, 0.3],
        ['bnr', 'Bas noir', 0, 0.35],
        ['immy', 'Hauteur de la plaque', 0.3, 1],
        ['bec', 'Becquet', 0, 0.12],
        ['dif', 'Diffuseur', 0, 3],
        ['ech', 'Sorties : 1, 2, centre, 4', 0, 4, 1],
      ],
    },
    {
      n: 'Feux arrière',
      v: 'r',
      P: [
        ['Ronds', { feb: 0, feh: 0.07, fel: 0.075, fen: 2, fet: 0, fei: 0, fes: 0 }],
        ['Bandeau', { feb: 1, feh: 0.03 }],
        ['Trois barres', { feb: 0, feh: 0.07, fel: 0.2, fen: 7, fet: 0, fes: 4 }],
        ['Lame', { feb: 0, feh: 0.03, fel: 0.26, fen: 5, fet: 0.3, fes: 3 }],
        ['Crochet', { feb: 0, feh: 0.07, fel: 0.17, fen: 3, fet: 0.8, fei: 0.3, fes: 2 }],
        ['Verticaux', { feb: 0, feh: 0.14, fel: 0.05, fen: 6, fet: 0, fei: 0, fes: 3, fez: 0.8 }],
      ],
      R: [
        ['fey', 'Hauteur', 0.35, 1.15],
        ['fez', "Écart, jusque sur l'aile", 0.25, 1.3],
        ['fel', 'Longueur', 0.03, 0.42],
        ['feh', 'Épaisseur', 0.012, 0.2],
        ['fen', 'Rond ou carré', 1.3, 9],
        ['fet', 'Effilé', -0.9, 0.98],
        ['fei', 'Incliné', -0.8, 0.8],
      ],
    },
    {
      n: 'Finitions',
      v: 'q',
      P: [
        ['Joints fins', { lig: 0.002 }],
        ['Joints marqués', { lig: 0.005 }],
        ['Sans joints', { lig: 0 }],
        ['Deux portes', { por: 2 }],
        ['Quatre portes', { por: 4 }],
        ['Poignées chromées', { poi: 1 }],
        ['Poignées noires', { poi: 2 }],
        ['Sans poignées', { poi: 0 }],
      ],
      R: [['lig', 'Épaisseur des joints', 0, 0.008]],
    },
  ];

  /* ================= lecture, points à tirer, mesures ================= */
  const base = () => BASEA,
    sil = () => SILA,
    zones = () => ZONEA,
    SK = 0.82;
  /* le texte ne garde que ce qui diffère de la base */
  const MEM = new Map();
  const lire = (ty, t) => {
    const k = ty + t;
    let q = MEM.get(k);
    if (!q) {
      let o = {};
      try {
        o = t ? JSON.parse(t) : {};
      } catch {}
      const b = base(ty),
        p = { ...b };
      for (const i in o.p || {})
        if (i in b && typeof o.p[i] == typeof b[i] && (i == 'ou' ? /^(av|ce|ar|avar|avce)$/.test(o.p[i]) : isFinite(o.p[i]))) p[i] = o.p[i];
      q = { p, m: o.m || null };
      if (MEM.size > 400) MEM.clear();
      MEM.set(k, q);
    }
    return q;
  };
  const arr9 = (v) => (typeof v == 'number' ? Math.round(v * 1e4) / 1e4 : v),
    nu = (ty, p) => {
      const b = base(ty),
        o = {};
      for (const k in b) if (arr9(p[k]) !== arr9(b[k])) o[k] = arr9(p[k]);
      return o;
    };

  /* e.mot : la boîte du moteur ; e.vif : on est en train de tirer un point, les jours entre tôles restent de simples traits */
  /* ces réglages posent des pièces sur la tôle sans la changer : tant qu'on ne touche qu'à eux, la tôle déjà pliée resert */
  const POSE9 = /^(ph[yzhlntis]|cal[yhlnt]?|chr|pri[yzlhntie]?|feb|fe[yzhlntis]|bn[vr]|immy?|dif|ech|lig|poi|oui[xylhnti]?|ouc|esc|mob|asp)$/;
  let NU9 = null;
  function maille(ty, p, fin = 1, e = {}) {
    const cle =
      fin +
      Object.keys(p)
        .filter((k) => !POSE9.test(k))
        .map((k) => k + p[k])
        .join();
    if (NU9?.cle != cle) {
      const M = new Maille(),
        F = forme(p);
      peau(F, M, fin);
      NU9 = { cle, M, F, cab: cabine(F, M, fin) };
    }
    const { M, cab } = NU9,
      F = { ...NU9.F, p: { ...NU9.F.p } };
    for (const k in p) if (POSE9.test(k)) F.p[k] = p[k];
    const b = bord(p, F, cab, e.mot || MOT0);
    return { M, F, cab, b, ...details(F, M, cab, b, e.vif) };
  }
  /* la caisse et la cellule seules, sans rien dessus : pour mesurer et pour placer les points */
  /* comment passer d'une forme à une autre : pour un point de la première voiture, où est-il sur la seconde ?
     Sert à faire suivre la carrosserie déjà dessinée, tout de suite, pendant que la vraie se fabrique à côté */
  function plieur(pa, pb) {
    const A = forme(pa),
      B = forme(pb),
      rep = (F) => {
        const X = [F.xr, F.xB - F.Rb, F.xB, F.xB + F.Rb, F.xA - F.Ra, F.xA, F.xA + F.Ra, F.xf];
        for (let i = 1; i < X.length; i++) X[i] = Math.max(X[i], X[i - 1] + 0.02);
        return X;
      },
      Xa = rep(A),
      Xb = rep(B),
      lin = (x, U, V) => {
        let i = 1;
        while (i < U.length - 1 && x > U[i]) i++;
        return V[i - 1] + ((x - U[i - 1]) * (V[i] - V[i - 1])) / (U[i] - U[i - 1]);
      },
      toitY = (F, x) => {
        const q = F.p;
        return x > q.x1 ? q.H : x < q.x2 ? q.h2 : mix(q.h2, q.H, (x - q.x2) / Math.max(0.01, q.x1 - q.x2));
      },
      bord9 = (F, x) => {
        const u = cl(x, F.xr, F.xf);
        return [F.sec(u), F.haut(u)];
      };
    return (x, y, z, o) => {
      const v0 = A.plie(x, y, z) - x,
        xa = x - v0,
        xb = lin(xa, Xa, Xb),
        [sa, ha] = bord9(A, xa),
        [sb, hb] = bord9(B, xb),
        /* au-dessus de la ceinture, on suit les vitres et le toit */
        t = xa < A.x0 + 0.1 && xa > A.x3 - 0.15 ? lis(ha - 0.02, ha + 0.1, y) : 0;
      let X = xb,
        Y = y <= ha ? sb.b0 + ((y - sa.b0) * (hb - sb.b0)) / Math.max(0.1, ha - sa.b0) : hb + (y - ha),
        Z = (z * F9(B, sb, Y)) / F9(A, sa, y);
      if (t > 0) {
        const qa = A.p,
          qb = B.p,
          v = cl((y - ha) / Math.max(0.1, toitY(A, xa) - ha), 0, 1.2),
          w = Math.min(v, 1),
          a0 = mix(A.x3, qa.x2, w),
          a1 = mix(A.x0, qa.x1, w),
          b0 = mix(B.x3, qb.x2, w),
          b1 = mix(B.x0, qb.x1, w),
          X2 = b0 + ((xa - a0) * (b1 - b0)) / Math.max(0.05, a1 - a0),
          hc = B.haut(cl(X2, B.xr, B.xf)),
          Y2 = hc + v * (toitY(B, X2) - hc),
          Z2 = (z * Math.max(0.2, B.sec(cl(xb, B.xr, B.xf)).zS - qb.epl - qb.fru * w)) / Math.max(0.2, sa.zS - qa.epl - qa.fru * w);
        X = mix(X, X2, t);
        Y = mix(Y, Y2, t);
        Z = mix(Z, Z2, t);
      }
      o[0] = X + (B.plie(X, Y, Z) - X);
      o[1] = Y;
      o[2] = Z;
    };
  }
  const F9 = (F, s, y) => F.cote(s, cl(y, s.b0, s.yS));
  function nue(p, fin = 0.5) {
    const M = new Maille(),
      F = forme(p);
    peau(F, M, fin);
    return { M, F, cab: cabine(F, M, fin) };
  }

  /* la place dans la voiture. mot : boîte du moteur { l, w, h } en mètres */
  const LOU = { av: ['av'], ce: ['ce'], ar: ['ar'], avar: ['av', 'ar'], avce: ['av', 'ce'] };
  function bord(p, F, cab, m) {
    const B = [],
      pb = [],
      xs = F.x0 - 1.32,
      Q = cab.P.slice().reverse(),
      toit = (x) => {
        for (let i = 0; i < 3; i++)
          if (x >= Q[i][0] && x <= Q[i + 1][0]) return mix(Q[i][1], Q[i + 1][1], (x - Q[i][0]) / Math.max(1e-4, Q[i + 1][0] - Q[i][0]));
        return 0;
      },
      y0 = p.gs + 0.06,
      ps = { av: F.xA - 0.02, ce: xs - 0.32 - m.l / 2, ar: F.xB - 0.3 - m.l / 2 },
      L = LOU[p.ou] || LOU.av;
    for (const k of L) {
      const x = ps[k],
        yh = y0 + 0.03 + m.h;
      let man = 0;
      for (const d of [-m.l / 2, 0, m.l / 2]) {
        const q = x + d;
        if (q < F.xr + 0.06 || q > F.xf - 0.06) {
          man = 9;
          continue;
        }
        man = Math.max(man, yh + 0.025 - Math.max(F.dessus(F.sec(q), m.w * 0.32), p.toit == 3 ? 0 : toit(q) - 0.03));
      }
      const nom = { av: 'avant', ce: 'central', ar: 'arrière' }[k];
      if (man > 5)
        pb.push(k == 'av' ? `Le moteur avant dépasse devant : allonge l'avant.` : `Le moteur ${nom} dépasse derrière : allonge l'arrière.`);
      else if (man > 0) pb.push(`Le moteur ${nom} touche la tôle : il manque ${Math.ceil(man * 100)} cm de hauteur.`);
      if (k == 'ce' && x - m.l / 2 < F.xB - 0.3)
        pb.push("Le moteur central ne tient pas entre les sièges et les roues arrière : allonge l'empattement.");
      B.push({ t: 'm', x, y: y0 + 0.03, ...m, ok: man <= 0 });
    }
    const tete = p.gs + 0.95 + Math.max(0, p.gs - 0.13) * 0.2,
      ht = p.toit == 3 ? 9 : toit(xs - 0.02) - 0.035;
    if (ht < tete) pb.push(`La tête du pilote touche le toit : il manque ${Math.ceil((tete - ht) * 100)} cm.`);
    B.push({ t: 's', x: xs, ok: ht >= tete });
    const xa = xs - 0.84,
      ce = L.includes('ce'),
      ar = L.includes('ar'),
      pl = !ce && p.toit != 3 && xa > F.xB - 0.16 && toit(xa) > p.gs + 0.86 && !(ar && ps.ar + m.l / 2 > xa - 0.2);
    if (pl) B.push({ t: 's', x: xa, ok: true, ar: 1 });
    const cof = [];
    let lit = 0;
    if (!L.includes('av')) cof.push([F.xA - 0.25, F.xf - 0.3]);
    if (!ar) cof.push([F.xr + 0.14, Math.min(ce ? Math.min(ps.ce - m.l / 2 - 0.08, F.xB - 0.05) : pl ? xa - 0.26 : xs - 0.26, F.x0 - 1.6)]);
    for (const [a, b] of cof) {
      if (b - a < 0.25) continue;
      let v = 0;
      for (let i = 0; i < 10; i++) {
        const x = mix(a, b, (i + 0.5) / 10),
          h = Math.max(0, Math.max(F.haut(x), p.toit == 3 ? 0 : toit(x) * 0.96) - y0 - 0.28),
          w = Math.max(0, F.larg(x) * 2 - (Math.abs(x - F.xA) < F.Ra || Math.abs(x - F.xB) < F.Rb ? 0.75 : 0.35));
        v += (h * w * (b - a) * 0.62) / 10;
      }
      if (v > 0.02) {
        lit += v;
        const x = (a + b) / 2;
        B.push({ t: 'c', x, l: b - a, h: Math.max(0.12, F.haut(x) - p.gs - 0.36), w: F.larg(x) * 2 - 0.75 });
      }
    }
    return { B, pb, lit: Math.round(lit * 100) * 10, pla: 2 + (pl ? 2 : 0), L, xs };
  }

  const aire = (M, k) => {
    const g = M.g[k] || [],
      v = M.v;
    let s = 0;
    for (let i = 0; i < g.length; i += 3) {
      const a = g[i] * 3,
        c = g[i + 1] * 3,
        d = g[i + 2] * 3,
        u = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]],
        w = [v[d] - v[a], v[d + 1] - v[a + 1], v[d + 2] - v[a + 2]];
      s += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    }
    return s;
  };
  /* surface vue de face, tranche par tranche */
  const front = (M, hm, bas) => {
    const N = 40,
      Z = new Float32Array(N),
      v = M.v;
    for (const k of ['p', 'P', 'v', 'f', 'n'])
      for (const i of M.g[k] || []) {
        const j = Math.floor((v[i * 3 + 1] / hm) * N);
        if (j >= 0 && j < N) Z[j] = Math.max(Z[j], Math.abs(v[i * 3 + 2]));
      }
    let A = 0;
    for (let j = 0; j < N; j++) {
      if (!Z[j] && j && j < N - 2) Z[j] = Z[j - 1];
      if ((j / N) * hm > bas) A += (2 * Z[j] * hm) / N;
    }
    return A;
  };
  const deg = (dy, dx) => (Math.atan2(dy, Math.max(0.001, dx)) * 180) / Math.PI;
  /* ce que la forme vaut : [prise au vent Cx × surface, tôle en m², portance (négatif : colle au sol), poids sur l'avant, places, coffre, roues motrices, longueur, rayon arrière] */
  function mesure(ty, p, mot) {
    const { M, F, cab } = nue(p, 0.6),
      b = bord(p, F, cab, mot),
      hm = Math.max(p.H + p.bt, p.hb) + 0.02,
      A = front(M, hm, p.gs) + p.gs * 0.5,
      ap = deg(p.H - cab.P[0][1], F.x0 - p.x1),
      al = deg(p.h2 - cab.P[3][1], p.x2 - F.x3),
      /* où l'air décolle : lunette trop raide, coffre haut, coins vifs */
      col = lis(14, 32, al),
      cul = ((F.haut(F.xr) - p.gs - p.rmAr + col * (p.h2 - F.haut(F.xr)) * 0.75) * p.W * 0.9) / A,
      nez = (1 - lis(0.02, 0.22, p.rAv)) * 0.045 + (1 - lis(0.01, 0.16, p.vAv)) * 0.03 + Math.max(0, p.hn - 0.55) * 0.05 - p.cAv * 0.03;
    let cx =
      0.13 + nez + 0.05 * lis(25, 65, ap) + 0.16 * cul + 0.012 * p.k1 * lis(30, 60, ap) + 0.03 * p.k2 * col + p.gs * 0.16 + p.ev * 0.12 + 0.006;
    cx +=
      (p.cal ? p.calh * p.call * 0.35 : 0) +
      (p.pri ? p.prih * p.pril * 0.4 : 0) +
      (p.toit == 3 ? 0.11 : 0) +
      p.bec * 0.06 +
      0 -
      Math.min(p.dif, 2) * 0.006;
    cx += -lis(0, 0.2, p.rmAr) * 0.008 + (p.oui ? p.ouil * p.ouih * 0.25 : 0) + (p.esc ? 0.004 : 0) + (p.mob ? 0.004 : 0) + (p.asp ? 0.01 : 0);
    const app =
      0.13 -
      0.75 * p.bec -
      0.035 * p.dif * (1 - lis(0.1, 0.25, p.gs)) -
      Math.max(0, 0.13 - p.gs) * 0.8 +
      0.05 * (1 - lis(16, 26, al)) -
      (p.mob ? 0.13 : 0) -
      (p.asp ? 0.34 * (1 - lis(0.11, 0.24, p.gs)) : 0);
    const X = { av: 0.14, ce: -0.05, ar: -0.13 },
      av = 0.5 + b.L.reduce((s, k) => s + X[k], 0) * 0.8;
    return [cx * A, aire(M, 'p') + aire(M, 'P'), app, av, b.pla, b.lit, b.L.length > 1 ? 2 : b.L[0] == 'av' ? 0 : 1, F.L, p.Rb];
  }
  const MOT0 = { l: 0.5, w: 0.6, h: 0.5 };
  /* le texte rangé dans le véhicule : la forme, et ses mesures pour la simulation, qui ne sait pas dessiner */
  const ecrire = (ty, p, mot = MOT0) => JSON.stringify({ p: nu(ty, p), m: mesure(ty, p, mot).map((v) => Math.round(v * 1e4) / 1e4) });

  /* points à tirer : où ils sont, dans quelles directions, ce qu'ils changent, et la clé de leur angle */
  function points(ty, p, F, cab) {
    const H = (x, k, kk, a, b, n) => ({ n, k: kk, pos: [x, F.haut(x), 0], ax: [1], dep: (d) => ({ [k]: cl(p[k] + d[0], a, b) }) }),
      Z = (x, k, kk, n) => ({ n, k: kk, pos: [x, 0.6, F.larg(x)], ax: [2], dep: (d) => ({ [k]: cl(p[k] + d[0] / (p.W / 2), 0.55, 1.08) }) });
    return {
      x0: {
        n: 'Pied du pare-brise',
        k: 'kb',
        pos: [F.x0, cab.P[0][1], 0],
        ax: [0],
        dep: (d) => ({ x0: cl(p.x0 + d[0], p.x1 + 0.12, p.e / 2 + 0.15) }),
      },
      P1: {
        n: 'Haut du pare-brise',
        k: 'k1',
        pos: [p.x1, p.H, 0],
        ax: [0, 1],
        dep: (d) => ({ x1: cl(p.x1 + d[0], p.x2 + 0.15, p.x0 - 0.12), H: cl(p.H + d[1], 0.9, 2) }),
      },
      P2: {
        n: 'Arrière du toit',
        k: 'k2',
        pos: [p.x2, p.h2, 0],
        ax: [0, 1],
        dep: (d) => ({ x2: cl(p.x2 + d[0], F.x3 + 0.06, p.x1 - 0.15), h2: cl(p.h2 + d[1], 0.85, 2) }),
      },
      x3: { n: 'Bas de la lunette', k: 'kd', pos: [F.x3, cab.P[3][1], 0], ax: [0], dep: (d) => ({ x3: cl(F.x3 + d[0], F.xr + 0.05, p.x2 - 0.06) }) },
      hn: H(F.xf, 'hn', null, 0.34, 1.25, 'Hauteur du nez'),
      hc: H(mix(F.x0, F.xf, 0.55), 'hc', 'kc', 0.4, 1.35, 'Milieu du capot'),
      hb: H(F.x0 + 0.16, 'hb', 'kb', 0.6, 1.4, 'Bas du pare-brise'),
      hd: H(Math.min(mix(F.xr, F.x0, 0.42), F.x3 + 0.4), 'hd', 'kd', 0.6, 1.4, 'Ceinture arrière'),
      ht: H(F.xr + 0.1, 'ht', 'kt', 0.5, 1.4, 'Hauteur du coffre'),
      wn: Z(F.xf - 0.05, 'wn', null, 'Largeur du nez'),
      wa: Z(F.xA, 'wa', 'kwa', 'Ailes avant'),
      wp: Z(0, 'wp', 'kwp', 'Taille au niveau des portes'),
      wr: Z(F.xB, 'wr', 'kwr', 'Hanches'),
      wt: Z(F.xr + 0.05, 'wt', null, "Largeur de l'arrière"),
    };
  }
  /* un mélange au hasard, en piochant des pièces zone par zone */
  const hasard = (ty, r = Math.random) => {
    const S = sil(ty),
      q = { ...base(ty), ...S[Math.floor(r() * S.length)][1] };
    for (const z of zones(ty))
      if (z.P && !['Empattement et garde', 'Toit'].includes(z.n) && r() < 0.5) Object.assign(q, z.P[Math.floor(r() * z.P.length)][1]);
    q.phy = Math.min(q.phy, q.hn - q.vAv * 0.4 - q.phh - 0.01);
    return q;
  };
  const TXT = {};
  const modele = (ty, i) => (TXT[ty + i] ??= ecrire(ty, { ...base(ty), ...sil(ty)[i][1] }));
  /* options à mettre au point soi-même : [clé, nom, texte, savoir, prix de l'étude, secondes] */
  const SPE = {
    crea: [
      [
        'deu',
        'Deux moteurs',
        'Un devant, un derrière, et quatre roues motrices. Presque deux fois la force, deux fois la soif. Le second prend le coffre, et souvent les sièges arrière.',
        900,
        1400000,
        420,
      ],
      ['esc', 'Phares escamotables', 'Le nez reste lisse, les phares sortent du capot. Un mécanisme de plus à porter.', 300, 260000, 180],
      [
        'mob',
        'Aileron mobile',
        'Une lame sort du coffre quand la voiture roule vite : elle colle derrière sans gâcher la ligne. Des vérins, du poids.',
        520,
        620000,
        260,
      ],
      [
        'asp',
        'Fond aspirant',
        "Deux turbines vident l'air sous la caisse : elle s'écrase au sol, même lentement. Il faut rouler très bas, et les turbines boivent.",
        950,
        1900000,
        520,
      ],
    ],
  };
  return {
    BASEA,
    mix,
    cl,
    lis,
    base,
    sil,
    zones,
    lire,
    ecrire,
    maille,
    nue,
    plieur,
    surfaces,
    mesure,
    bord,
    points,
    hasard,
    modele,
    LOU,
    SPE,
    SK,
    SILA,
  };
})();
if (typeof module !== 'undefined') module.exports = Crea;
