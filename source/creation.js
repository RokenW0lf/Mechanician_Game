/* Création : la carrosserie que le joueur dessine lui-même, voiture ou moto. Tout part d'une liste de nombres (le texte « atl » du véhicule).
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
    const x0 = p.x0,
      x3 = Math.max(p.x3, xr + 0.04);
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
    const sAv = Math.max(0.12, Math.min(0.7, p.pf - Ra - 0.02)),
      sAr = Math.max(0.12, Math.min(0.7, p.pa - Rb - 0.02));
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
    const sec = (x) => {
      const dA = xf - x,
        dR = x - xr,
        iz = rond(dA, p.rAv) + rond(dR, p.rAr),
        ih = rond(dA, p.vAv) + rond(dR, p.vAr),
        b0 = p.gs + lis(0.5, 0, dA) * p.rmAv + lis(0.6, 0, dR) * p.rmAr + ih * 0.6,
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
        x += t * (-p.cAv * v * v + p.iAv * (0.5 - y) + p.nzAv * Math.exp(-(((y - p.nzy) / 0.1) ** 2)));
      } else if (x < xr + sAr) {
        const t = lis(xr + sAr, xr, x);
        x += t * (p.cAr * v * v - p.iAr * (0.6 - y) + 0);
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
    geo(mats = 1) {
      /* les normales se calculent sur la peau entière : aucune couture entre la tôle et les vitres */
      const P = new Float32Array(this.v),
        g = new THREE.BufferGeometry(),
        I = [];
      for (const k in this.g) for (const q of this.g[k]) I.push(q);
      g.setAttribute('position', new THREE.BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      const N = g.attributes.normal.array,
        O = [];
      for (const k in this.g) {
        const a = this.g[k],
          p = new Float32Array(a.length * 3),
          n = new Float32Array(a.length * 3);
        for (let i = 0; i < a.length; i++)
          for (let j = 0; j < 3; j++) {
            p[i * 3 + j] = P[a[i] * 3 + j] * mats;
            n[i * 3 + j] = N[a[i] * 3 + j];
          }
        const q = new THREE.BufferGeometry();
        q.setAttribute('position', new THREE.BufferAttribute(p, 3));
        q.setAttribute('normal', new THREE.BufferAttribute(n, 3));
        O.push([k, q]);
      }
      g.dispose();
      return O;
    }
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
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 2 * N; j++) M.q('p', R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]);
    const k = 8;
    for (const [r, x, o] of [
      [R[0], F.xr, 1],
      [R[R.length - 1], F.xf, 0],
    ]) {
      let pr = null;
      for (let j = 0; j < N; j++) {
        const [y, z] = r.P[j],
          l = [r[j]];
        for (let i = 1; i < k; i++) {
          const q = z * (1 - (2 * i) / k);
          l.push(M.pt(F.plie(x, y, q), y, q));
        }
        l.push(r[2 * N - j]);
        if (pr) for (let i = 0; i < k; i++) o ? M.q('p', pr[i], l[i], l[i + 1], pr[i + 1]) : M.q('p', pr[i], pr[i + 1], l[i + 1], l[i]);
        pr = l;
      }
      for (let i = 0; i < k; i++) o ? M.t('p', pr[i], r[N], pr[i + 1]) : M.t('p', pr[i], pr[i + 1], r[N]);
    }
    /* le dessous, noir */
    for (let i = 0; i < R.length - 1; i++) {
      const fd = (x, q) => (F.arc(x) > 0 ? [F.sec(x).b0, q[1] - 0.32] : q),
        A = fd(X[i], R[i].P[0]),
        B = fd(X[i + 1], R[i + 1].P[0]),
        a = M.pt(X[i], A[0], A[1] - 0.01),
        b = M.pt(X[i + 1], B[0], B[1] - 0.01),
        c = M.pt(X[i + 1], B[0], -B[1] + 0.01),
        d = M.pt(X[i], A[0], -A[1] + 0.01);
      M.q('n', a, d, c, b);
    }
  }

  /* ---- l'habitacle ---- */
  function cabine(F, M, fin) {
    const p = F.p,
      o = p.toit,
      hx = (x) => {
        const s = F.sec(x);
        return [F.dessus(s, Math.max(0.1, s.zS - p.epl)) - 0.015, Math.max(0.15, s.zS - p.epl)];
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
    const seg = (a, b, z, nn = n) => {
      for (let i = 0; i < nn; i++) path.push([...lp(a, b, i / nn), z, i / nn]);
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
      G = [];
    const mont = p.mont;
    for (const q of path) {
      const [x, y0] = q,
        [yd, zb] = hx(x),
        fz = cl((y0 - yd) / Math.max(0.1, p.H - yd), 0, 1.05),
        ze = zb - p.fru * fz,
        y = y0,
        l = [];
      const A = [mix(yd, y, 1 - p.rc), 0],
        gz = (t) => mix(zb, ze, t) + 0.035 * Math.sin(Math.PI * t) * fz;
      A[1] = gz(1 - p.rc);
      const bw = ze * (1 - p.rc * 0.55);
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
      const r = l.map(([yy, z]) => M.pt(...pl(yy, z))),
        K = l.length - 1;
      for (let j = K - 1; j >= 0; j--) r.push(M.pt(...pl(l[j][0], -l[j][1])));
      r.q = q;
      r.K = K;
      G.push(r);
    }
    const K = G[0].K,
      tot = F.x0 - F.x3,
      xB1 = p.x1 - 0.1 - (p.x1 - p.x2) * 0.42;
    for (let i = 0; i < G.length - 1; i++) {
      const z = G[i].q[2],
        t = G[i].q[3],
        xm = (G[i].q[0] + G[i + 1].q[0]) / 2;
      if (o == 3 && z > 1) break;
      for (let j = 0; j < 2 * K; j++) {
        const jj = j < K ? j : 2 * K - 1 - j;
        let m = 'p';
        if (jj >= nT + nC) {
          const ed = jj < nT + nC + (mont > 0.5 ? 1 : 0);
          if (z == 0 && !ed) m = 'v';
          else if (z == 4 && !ed && t < 1 - p.lun && p.lun < 0.95) m = p.per ? (Math.floor(t * n) % 2 ? 'n' : 'v') : 'v';
          else if (z == 2 || z == 1 || z == 3) m = o == 1 ? 'n' : o == 2 && z == 2 ? 'v' : 'p';
          else if (o == 1) m = 'n';
        } else if (jj < nT) {
          const bas = jj == 0 && p.H - p.hb > 0.3,
            ht = jj == nT - 1 && mont > 0.3,
            bp = Math.abs(xm - xB1) < 0.03 + mont * 0.05,
            arr = xm < mix(p.x2, F.x3, p.vit);
          m = bas || arr ? 'p' : ht ? (o == 1 ? 'n' : 'p') : bp ? 'n' : 'v';
          if (o == 3) m = 'v';
        } else m = o == 1 ? 'n' : 'p';
        M.q(m, G[i + 1][j], G[i][j], G[i][j + 1], G[i + 1][j + 1]);
      }
    }
    return { P, hx, xB1 };
  }

  /* ---- les pièces posées sur la peau : tout est projeté, rien ne flotte ---- */
  /* contour libre : n carré/rond, te effilé, inc incliné */
  const contour = (n, te, inc, N = 28) => {
    const o = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
        y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      o.push([x, y * (1 - te * (x * 0.5 + 0.5)) + inc * x]);
    }
    return o;
  };
  /* proj(a,b) donne un point de la peau ; bande : entre deux contours, sinon plein */
  function plaque(M, m, C, proj, sens, miroir, dans = 0, rg = 3) {
    const L = [];
    for (let r = 0; r <= rg; r++) {
      const k = dans ? mix(1, dans, r / rg) : 1 - r / rg;
      if (!dans && r == rg) {
        L.push([proj(C.reduce((s, q) => s + q[0], 0) / C.length, C.reduce((s, q) => s + q[1], 0) / C.length)]);
      } else L.push(C.map(([a, b]) => proj(a * k, b * k)));
    }
    if (L.flat().some((q) => !q)) return false;
    for (const g of miroir ? [1, -1] : [1]) {
      const I = L.map((l) => l.map(([x, y, z]) => M.pt(x, y, z * g))),
        inv = sens * g < 0;
      for (let r = 0; r < L.length - 1; r++)
        for (let i = 0; i < C.length; i++) {
          const j = (i + 1) % C.length,
            a = I[r][i],
            b = I[r][j];
          if (I[r + 1].length == 1) inv ? M.t(m, b, a, I[r + 1][0]) : M.t(m, a, b, I[r + 1][0]);
          else inv ? M.q(m, b, a, I[r + 1][i], I[r + 1][j]) : M.q(m, a, b, I[r + 1][j], I[r + 1][i]);
        }
    }
    return true;
  }
  /* un trait fin qui suit la peau : joints de porte, de capot, de pare-chocs */
  function trait(M, m, P, ep, miroir) {
    for (const g of miroir ? [1, -1] : [1]) {
      let pa = null;
      for (let i = 0; i < P.length; i++) {
        const q = P[i],
          a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)];
        const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          n = q[3],
          c = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]],
          l = (Math.hypot(...c) || 1) / ep,
          o = 0.008;
        const u = M.pt(q[0] + c[0] / l + n[0] * o, q[1] + c[1] / l + n[1] * o, (q[2] + c[2] / l + n[2] * o) * g),
          v = M.pt(q[0] - c[0] / l + n[0] * o, q[1] - c[1] / l + n[1] * o, (q[2] - c[2] / l + n[2] * o) * g);
        if (pa) (M.q(m, pa[0], u, v, pa[1]), M.q(m, pa[1], v, u, pa[0]));
        pa = [u, v];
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
  function tube(M, m, x, y, z, r, l, N = 14) {
    const a = [],
      b = [],
      c = [];
    for (let i = 0; i < N; i++) {
      const s = Math.sin((i / N) * TAU) * r,
        k = Math.cos((i / N) * TAU) * r;
      a.push(M.pt(x, y + s, z + k));
      b.push(M.pt(x - l, y + s, z + k));
      c.push(M.pt(x - l + 0.01, y + s * 0.82, z + k * 0.82));
    }
    const o = M.pt(x - l + 0.03, y, z);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      M.q(m, a[i], b[i], b[j], a[j]);
      M.q(m, b[i], c[i], c[j], b[j]);
      M.t('n', c[i], o, c[j]);
    }
  }

  function details(F, M, cab) {
    const p = F.p,
      e = 0.009;
    const bz = (x, r, z) => Math.min(z, F.larg(x) - r * 0.35 - 0.03);
    const av = (y0, z0, h, l) => (a, b) => {
      const y = y0 + b * h,
        z = z0 > 0.05 ? bz(F.xf, p.rAv, z0 + a * l) : z0 + a * l,
        x = F.face(1, y, z);
      return x == null ? null : [x + e, y, z + (z > 0.2 ? 0.003 : 0)];
    };
    const ar = (y0, z0, h, l) => (a, b) => {
      const y = y0 + b * h,
        z = z0 > 0.05 ? bz(F.xr, p.rAr, z0 + a * l) : z0 + a * l,
        x = F.face(-1, y, z);
      return x == null ? null : [x - e, y, z + (z > 0.2 ? 0.003 : 0)];
    };
    const sous =
      (f, ca, cb, ka, kb, pl = 0.006, s = 1) =>
      (a, b) => {
        const q = f(ca + a * ka, cb + b * kb);
        return q && [q[0] + pl * s, q[1], q[2]];
      };
    const lampe = (f, C, sig, mat, s) => {
      if (!plaque(M, 'g', C, f, -s, true)) return false;
      const d = (ca, cb, ka, kb, n = 2) => plaque(M, mat, contour(n, 0, 0, 18), sous(f, ca, cb, ka, kb, 0.008, s), -s, true, 0, 2);
      if (sig == 0) d(0, 0, 0.55, 0.62);
      if (sig == 1) (d(-0.42, -0.42 * C.i, 0.3, 0.52), d(0.4, 0.4 * C.i, 0.27, 0.46));
      if (sig == 2)
        plaque(
          M,
          mat,
          C.map(([a, b]) => [a * 0.9, (b - a * C.i) * 0.22 + a * C.i - 0.3]),
          sous(f, 0, 0, 1, 1, 0.008, s),
          -s,
          true,
          0,
          1,
        );
      if (sig == 3) plaque(M, mat, C, sous(f, 0, 0, 0.94, 0.9, 0.008, s), -s, true, 0.8, 1);
      if (sig == 4) for (const a of [-0.55, 0, 0.55]) d(a, a * C.i, 0.15, 0.3, 5);
      return true;
    };
    const ctr = (n, te, inc) => {
      const C = contour(n, te, inc);
      C.i = inc;
      return C;
    };
    const manque = [];
    const yN = F.haut(F.xf);
    /* phares, calandre, prises d'air */
    if (p.esc) {
      /* phares escamotables : deux blocs qui sortent du capot, avec leur trappe */
      const L = Math.min(p.phl, 0.17),
        z = Math.min(p.phz * F.w, F.larg(F.xf) - L - 0.06),
        x = F.xf - Math.max(0.2, p.vAv * 0.9 + 0.1),
        y = F.dessus(F.sec(x), z);
      for (const g of [1, -1]) {
        boite(M, 'p', x - 0.22, x, y - 0.06, y + 0.12, g * z - L, g * z + L, -0.035);
        boite(M, 'g', x - 0.01, x + 0.004, y - 0.02, y + 0.1, g * z - L * 0.9, g * z + L * 0.9, -0.02);
        boite(M, 'l', x, x + 0.01, y + 0.005, y + 0.08, g * z - L * 0.72, g * z + L * 0.72, -0.014);
      }
    } else if (!lampe(av(p.phy, p.phz * F.w, p.phh, p.phl), ctr(p.phn, p.pht, p.phi), p.phs, 'l', 1)) manque.push('phares');
    if (p.cal) {
      const C = contour(p.caln, 0, 0, 36).map(([a, b]) => [a, b * (1 - p.calt * Math.abs(a))]),
        f = av(Math.min(p.caly, yN - p.vAv * 0.8 - p.calh - 0.015), 0, p.calh, p.call);
      if (!plaque(M, 't', C, f, -1, false, 0, 5)) manque.push('calandre');
      else {
        plaque(M, p.chr ? 'c' : 'g', C, sous(f, 0, 0, 1, 1, 0.006), -1, false, 1 - 0.018 / Math.max(0.03, p.calh), 1);
        const nb = p.cal == 1 ? 4 : p.cal == 2 ? 0 : 3;
        for (let i = 0; i < nb; i++) {
          const b = -0.66 + (1.32 * i) / (nb - 1),
            w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(b), p.caln)), 1 / p.caln) * 0.93;
          const P = [];
          for (let k = 0; k <= 16; k++) {
            const a = -w + (2 * w * k) / 16,
              q = f(a, b * (1 - p.calt * Math.abs(a)));
            if (q) P.push([q[0] + 0.006, q[1], q[2], [1, 0, 0]]);
          }
          trait(M, p.chr ? 'c' : 'a', P, 0.007, false);
        }
        if (p.cal != 1)
          for (let i = -7; i <= 7; i++) {
            const a = i / 8,
              w = Math.pow(1 - Math.pow(Math.abs(a), p.caln), 1 / p.caln) * 0.94 * (1 - p.calt * Math.abs(a)),
              P = [];
            for (let k = 0; k <= 4; k++) {
              const q = f(a, -w + (2 * w * k) / 4);
              if (q) P.push([q[0] + 0.006, q[1], q[2], [1, 0, 0]]);
            }
            trait(M, p.chr ? 'c' : 'a', P, 0.005, false);
          }
      }
    }
    if (p.pri) {
      const f = av(p.priy, p.priz * F.w, p.prih, p.pril);
      if (plaque(M, 't', contour(p.prin, p.prit, p.prii), f, -1, true))
        plaque(M, 'g', contour(p.prin, p.prit, p.prii), sous(f, 0, 0, 1, 1, 0.005), -1, true, 0.86, 1);
      else manque.push("prises d'air avant");
    }
    /* arrière */
    if (p.feb) {
      const f = ar(p.fey, 0, p.feh * 0.55, F.w * p.wt * 0.86);
      if (plaque(M, 'g', contour(8, 0, 0, 40), f, 1, false, 0, 6))
        plaque(M, 'r', contour(8, 0, 0, 40), sous(f, 0, 0, 0.97, 0.42, 0.008, -1), 1, false, 0, 6);
      else manque.push('feux');
    } else if (!lampe(ar(p.fey, p.fez * F.w, p.feh, p.fel), ctr(p.fen, p.fet, p.fei), p.fes, 'r', -1)) manque.push('feux');
    /* bas noir et plaque */
    for (const [s, k] of [
      [1, p.bnv],
      [-1, p.bnr],
    ]) {
      if (k < 0.02) continue;
      const X = s > 0 ? F.xf : F.xr,
        y = F.sec(X).b0 + 0.012,
        w = F.larg(X) - (s > 0 ? p.rAv : p.rAr) * 0.8 - 0.02;
      plaque(M, 't', contour(7, 0, 0, 44), (s > 0 ? av : ar)(y + k / 2, 0, k / 2, w * 0.97), -s, false, 0, 7);
    }
    if (p.imm) {
      const f = ar(p.immy, 0, 0.06, 0.27);
      if (plaque(M, 't', contour(9, 0, 0, 24), (a, b) => f(a * 1.12, b * 1.25), 1, false, 0, 3))
        plaque(M, 'w', contour(14, 0, 0, 24), sous(f, 0, 0, 1, 1, 0.006, -1), 1, false, 0, 3);
    }
    if (p.dif) {
      const y = F.sec(F.xr + 0.02).b0;
      for (let i = -2; i <= 2; i++) boite(M, 'n', F.xr - 0.03 - p.dif * 0.06, F.xr + 0.45, y - 0.05, y + 0.07, i * 0.2 - 0.007, i * 0.2 + 0.007);
      boite(M, 'n', F.xr + 0.02, F.xr + 0.5, y - 0.01, y + 0.02, -0.55, 0.55);
    }
    if (p.ech) {
      const y = F.sec(F.xr).b0 + 0.075,
        x = (F.face(-1, y + 0.03, 0.3) ?? F.xr) + 0.05;
      const Z = p.ech == 1 ? [0.5] : p.ech == 2 ? [0.46, -0.46] : p.ech == 3 ? [0.055, -0.055] : [0.4, 0.51, -0.4, -0.51];
      for (const z of Z) tube(M, 'c', x, y, z, p.ech == 4 ? 0.042 : 0.05, 0.1);
    }
    /* becquet sur pieds */
    if (p.aile) {
      const x = F.xr + 0.16,
        s = F.sec(x),
        y = F.dessus(s, 0.4),
        h = p.aile,
        sp = F.w * 0.9;
      for (const z of [-0.42, 0.42]) boite(M, 'n', x - 0.07, x + 0.07, y - 0.02, y + h, z - 0.012, z + 0.012, -0.05);
      const pr = [
        [0.13, 0],
        [0.07, 0.022],
        [-0.04, 0.026],
        [-0.14, 0.05],
        [-0.14, 0.042],
        [-0.03, 0.006],
      ];
      const Zs = [-1, -0.5, 0, 0.5, 1].map((t) => {
        return pr.map(([a, b]) => M.pt(x - 0.05 + a, y + h + b - 0.02 * t * t, t * sp));
      });
      for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) M.q('n', Zs[i][k], Zs[i + 1][k], Zs[i + 1][(k + 1) % 6], Zs[i][(k + 1) % 6]);
      for (const g of [-1, 1]) boite(M, 'n', x - 0.22, x + 0.1, y + h - 0.07, y + h + 0.06, g * sp - 0.006, g * sp + 0.006);
    }
    /* aileron mobile : une lame à fleur du coffre, sur deux vérins */
    if (p.mob) {
      const x = F.xr + 0.24,
        y = F.dessus(F.sec(x), 0.3),
        l = F.w * 0.78;
      for (const z of [-0.36, 0.36]) {
        boite(M, 'c', x - 0.016, x + 0.016, y - 0.03, y + 0.15, z - 0.016, z + 0.016);
        boite(M, 'n', x - 0.06, x + 0.06, y - 0.02, y + 0.012, z - 0.05, z + 0.05);
      }
      boite(M, 'p', x - 0.13, x + 0.15, y + 0.14, y + 0.17, -l, l, -0.02);
      boite(M, 'n', x - 0.155, x - 0.13, y + 0.15, y + 0.185, -l, l, -0.01);
    }
    /* fond aspirant : deux turbines derrière, des jupes sur les côtés */
    if (p.asp) {
      const y = F.sec(F.xr + 0.02).b0 + 0.15;
      for (const z of [-0.3, 0.3]) {
        tube(M, 'n', (F.face(-1, y, z) ?? F.xr) + 0.1, y, z, 0.13, 0.13, 22);
        const x = (F.face(-1, y, z) ?? F.xr) - 0.022;
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU,
            b = a + 0.5;
          M.t(
            'a',
            M.pt(x, y, z),
            M.pt(x - 0.008, y + Math.sin(a) * 0.115, z + Math.cos(a) * 0.115),
            M.pt(x + 0.008, y + Math.sin(b) * 0.115, z + Math.cos(b) * 0.115),
          );
          M.t(
            'a',
            M.pt(x, y, z),
            M.pt(x + 0.008, y + Math.sin(b) * 0.115, z + Math.cos(b) * 0.115),
            M.pt(x - 0.008, y + Math.sin(a) * 0.115, z + Math.cos(a) * 0.115),
          );
        }
      }
      const s0 = F.sec(0);
      for (const g of [1, -1]) {
        const z = g * (F.cote(s0, s0.b0) - 0.03);
        boite(M, 'n', F.xB + F.Rb + 0.03, F.xA - F.Ra - 0.03, 0.03, s0.b0 + 0.02, z - 0.012, z + 0.012);
      }
    }
    /* lame avant, bas de caisse */
    const lame = (P, h, d, m, mi) => {
      for (const g of mi ? [1, -1] : [1]) {
        let a = null;
        for (const [x, y, z, nx, nz] of P) {
          const r = [
            [0, h],
            [d, h * 0.5],
            [d, 0],
            [-0.06, 0],
          ].map(([o, v]) => M.pt(x + nx * o, y + v, (z + nz * o) * g));
          if (a) for (let i = 0; i < 3; i++) M.q(m, a[i], r[i], r[i + 1], a[i + 1]);
          a = r;
        }
      }
    };
    if (p.lam) {
      const s = F.sec(F.xf),
        y = s.b0,
        P = [];
      for (let i = -12; i <= 12; i++) {
        const z = (i / 12) * (F.cote(s, y) + F.p.rAv * 0.7);
        const x = F.face(1, y + 0.02, cl(z, -F.larg(F.xf) * 0.97, F.larg(F.xf) * 0.97));
        if (x != null) P.push([x, y - 0.015, z, 1, 0.3 * (i / 12)]);
      }
      lame(P, 0.035, p.lam, 'n', false);
    }
    if (p.jup) {
      const P = [];
      for (let i = 0; i <= 12; i++) {
        const x = mix(F.xB + F.Rb + 0.02, F.xA - F.Ra - 0.02, i / 12),
          s = F.sec(x);
        P.push([x, s.b0 - 0.03, F.cote(s, s.b0), 0, 1]);
      }
      lame(P, 0.09, p.jup, 'n', true);
    }
    /* entourage des passages de roue */
    for (const [c, R, r0] of [
      [F.xA, F.Ra, p.R],
      [F.xB, F.Rb, p.Rb],
    ]) {
      for (const g of [1, -1]) {
        let a = null,
          b = null,
          d = null;
        for (let i = 0; i <= 22; i++) {
          const t = Math.PI * (i / 22),
            x = c - R * 0.9995 * Math.cos(t),
            s = F.sec(x),
            y = s.yb,
            z = F.cote(s, y);
          const q = [M.pt(x, y, z * g), M.pt(x, y, (z - 0.03) * g), M.pt(c + (x - c) * 1.02, y + 0.01, (z - 0.33) * g)];
          if (a) {
            const m = p.elg ? 'n' : 'p';
            g > 0
              ? (M.q(m, a[0], a[1], q[1], q[0]), M.q('n', a[1], a[2], q[2], q[1]))
              : (M.q(m, a[0], q[0], q[1], a[1]), M.q('n', a[1], q[1], q[2], a[2]));
          }
          a = q;
          if (p.elg) {
            const l = p.elg,
              xo = c - (R + l) * Math.cos(t),
              yo = r0 + (R + l) * Math.pow(Math.sin(t), 2 / p.arcn),
              so = F.sec(cl(xo, F.xr + 0.02, F.xf - 0.02)),
              yy = Math.max(yo, so.b0),
              zo = F.cote(so, Math.min(yy, so.yS - so.r));
            const u = [M.pt(x, y, (z + 0.022) * g), M.pt(F.plie(so.x, yy, zo), yy, (zo + 0.012) * g), M.pt(x, y, (z - 0.01) * g)];
            if (b)
              g > 0
                ? (M.q('n', b[0], u[0], u[1], b[1]), M.q('n', b[2], u[2], u[0], b[0]))
                : (M.q('n', b[0], b[1], u[1], u[0]), M.q('n', b[2], b[0], u[0], u[2]));
            b = u;
          }
        }
      }
    }
    /* flanc : ouïes, poignées, joints */
    const fl =
      (x0, y0, l, h, o = 0.012) =>
      (a, b) => {
        const x = x0 + a * l,
          y = y0 + b * h,
          s = F.sec(x);
        const v = Math.min(y, s.yS - s.r);
        return [x, v, F.cote(s, v) + o];
      };
    if (p.oui) {
      const x = mix(F.xB + F.Rb + 0.12 + p.ouil, F.xA - F.Ra - 0.1 - p.ouil, p.ouix),
        C = contour(p.ouin, p.ouit, p.ouii),
        f = fl(x, p.ouiy, p.ouil, p.ouih);
      if (plaque(M, 't', C, f, 1, true, 0, 7)) plaque(M, 'g', C, fl(x, p.ouiy, p.ouil, p.ouih, 0.018), 1, true, 0.86, 1);
      else manque.push('ouïes');
    }
    if (p.lig) {
      const nz = (s, y) => {
          const d = (F.cote(s, y + 0.01) - F.cote(s, y - 0.01)) / 0.02,
            l = Math.hypot(1, d);
          return [0, -d / l, 1 / l];
        },
        flanc = (A) => A.map(([x, y]) => ((y = Math.min(y, F.sec(x).yS - 0.012)), [x, y, F.cote(F.sec(x), y), nz(F.sec(x), y)])),
        sur = (A) => A.map(([x, z]) => [x, F.dessus(F.sec(x), z), z, [0, 1, 0]]),
        ep = p.lig;
      const xa = Math.min(F.x0 - 0.02, F.xA - F.Ra - 0.05),
        xm = cab.xB1,
        y0 = F.p.gs + 0.1,
        K = (x, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x(i / n), mix(a, b, i / n)]);
      const ps = (x) => F.sec(x).yS;
      trait(
        M,
        't',
        flanc([
          ...K((t) => xa + 0.02 * Math.sin(t * 3), ps(xa), y0),
          ...K((t) => mix(xa, xm, t), y0, y0),
          ...K((t) => xm + 0.03 * Math.sin(t * 3), y0, ps(xm)),
        ]),
        ep,
        true,
      );
      if (p.por == 4) {
        const x2 = Math.max(F.x3 + 0.1, F.xB + 0.12),
          A = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30,
            y = mix(y0, ps(x2), t),
            d = y - p.Rb,
            r = F.Rb + 0.06;
          A.push([Math.max(x2, d < r ? F.xB + Math.sqrt(Math.max(0, r * r - d * d)) : x2), y]);
        }
        if (x2 < xm - 0.3) trait(M, 't', flanc([...K((t) => mix(xm, A[0][0], t), y0, y0), ...A]), ep, true);
      }
      const zc = 0.8,
        zz = (x) => (F.sec(x).zS - F.sec(x).r) * zc;
      const x1 = F.xf - Math.max(0.1, p.vAv * 0.6);
      const C = [];
      for (let i = 0; i <= 16; i++) C.push([mix(F.x0 + 0.06, x1, i / 16), zz(mix(F.x0 + 0.06, x1, i / 16))]);
      const z1 = C[16][1];
      for (let i = 1; i <= 16; i++) C.push([x1, mix(z1, -z1, i / 16)]);
      for (let i = 15; i >= 0; i--) C.push([C[i][0], -C[i][1]]);
      trait(M, 't', sur(C), ep, false);
      if (F.x3 - F.xr > 0.3) {
        const a = F.x3 - 0.06,
          b = F.xr + Math.max(0.05, p.vAr * 0.7),
          D = [];
        for (let i = 0; i <= 8; i++) D.push([mix(a, b, i / 8), zz(mix(a, b, i / 8))]);
        for (let i = 1; i <= 12; i++) D.push([b, mix(D[8][1], -D[8][1], i / 12)]);
        for (let i = 7; i >= 0; i--) D.push([D[i][0], -D[i][1]]);
        trait(M, 't', sur(D), ep, false);
      }
      for (const [x1, x2] of [
        [F.xA + F.Ra + 0.01, F.xf - 0.1],
        [F.xB - F.Rb - 0.01, F.xr + 0.1],
      ]) {
        const A = [];
        for (let i = 0; i <= 8; i++) {
          const x = mix(x1, x2, i / 8),
            s = F.sec(x),
            y = mix(s.b0, s.yS, 0.58);
          A.push([x, y, F.cote(s, y), nz(s, y)]);
        }
        if (Math.abs(x2 - x1) > 0.1)
          trait(
            M,
            't',
            A.map((q) => [F.plie(...q.slice(0, 3)), q[1], q[2], q[3]]),
            ep,
            true,
          );
      }
      /* poignées */
      if (p.poi) {
        const y = Math.min(F.sec(xm).yS - 0.1, F.sec(xm).c1 - 0.03);
        for (const x of p.por == 4 ? [xm + 0.13, xm - 0.62] : [xm + 0.13])
          if (x > F.xB) plaque(M, p.poi == 1 ? 'c' : 'n', contour(6, 0, 0, 16), fl(x, y, 0.085, 0.012, 0.014), 1, true, 0, 1);
      }
    }
    if (p.ouc)
      for (let i = 0; i < 5; i++)
        for (const g of [1, -1]) {
          const x = mix(F.x0, F.xf, 0.3) + i * 0.075,
            A = [];
          for (let k = 0; k <= 4; k++) A.push([x, g * (0.2 + 0.07 * k) * 1]);
          trait(
            M,
            't',
            A.map(([a, z]) => [a, F.dessus(F.sec(a), z) + 0.002, z, [0, 1, 0]]),
            0.013,
            false,
          );
        }
    /* rétroviseurs */
    if (p.ret) {
      const x = F.x0 - 0.3,
        [y, z] = cab.hx(x);
      for (const g of [1, -1]) {
        const o = M.pt(x + 0.07, y + 0.12, (z + 0.12) * g),
          N = 10,
          r = [],
          q = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU;
          r.push(M.pt(x + 0.02, y + 0.12 + Math.sin(a) * 0.065, (z + 0.12 + Math.cos(a) * 0.1) * g));
          q.push(M.pt(x - 0.05, y + 0.12 + Math.sin(a) * 0.06, (z + 0.12 + Math.cos(a) * 0.095) * g));
        }
        const c = M.pt(x - 0.045, y + 0.12, (z + 0.12) * g);
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N;
          for (const [m, ...f] of [
            ['p', o, r[j], r[i]],
            ['p', r[i], r[j], q[j]],
            ['p', r[i], q[j], q[i]],
            ['g', q[i], q[j], c],
          ])
            g > 0 ? M.t(m, ...f) : M.t(m, f[0], f[2], f[1]);
        }
        boite(M, 'n', x - 0.02, x + 0.03, y + 0.03, y + 0.1, g > 0 ? z - 0.06 : -z - 0.07, g > 0 ? z + 0.07 : -z + 0.06);
      }
    }
    /* sans toit : baquets et arceaux */
    if (p.toit == 3) {
      const xs = p.x1 - 0.55;
      for (const z of [0.36, -0.36]) {
        const y = F.dessus(F.sec(xs), 0.3);
        boite(M, 'n', xs - 0.14, xs - 0.02, y - 0.05, y + 0.2, z - 0.2, z + 0.2, -0.06);
        boite(M, 'n', xs - 0.19, xs - 0.1, y + 0.2, y + 0.33, z - 0.1, z + 0.1, -0.02);
        const P = [];
        for (let i = 0; i <= 12; i++) {
          const a = Math.PI * (i / 12);
          P.push([xs - 0.36, y - 0.04 + 0.4 * Math.sin(a), z + 0.17 * Math.cos(a), [1, 0, 0]]);
        }
        trait(M, 'c', P, 0.022, false);
      }
      const C = contour(5, 0, 0, 30),
        xc = (F.x0 + xs - 0.2) / 2 - 0.1,
        l = F.x0 - 0.1 - xc;
      plaque(
        M,
        't',
        C,
        (a, b) => {
          const x = xc + b * l,
            z = a * (F.sec(x).zS - p.epl) * 0.96;
          return [x, F.dessus(F.sec(x), z) + 0.008, z];
        },
        1,
        false,
        0,
        6,
      );
    }
    return manque;
  }

  /* ================= la moto =================
     Ici les mesures sont celles du deux-roues du jeu : roues de 0,585 de rayon, en x = -1,22 et 1,38. Le moteur, le cadre, la fourche et les roues viennent du jeu ;
     la création habille : réservoir, selle, arrière, tête, bulle, carénage, sabot, garde-boue. */
  const RM = 0.585,
    XAR = -1.22,
    XAV = 1.38;
  const rond9 = (d, r) => (d >= r ? 0 : 1 - Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2)));
  /* un volume le long de x : haut, bas, largeur sont des lignes ; la coupe est un ventre, une épaule et un dos */
  function volume(o) {
    const sec = (x) => {
      const e = Math.max(rond9(o.xf - x, o.rf ?? 0.12), rond9(x - o.xr, o.rr ?? 0.12)),
        yt0 = o.haut(x),
        yb0 = o.bas(x),
        k = 1 - 0.96 * e,
        m = mix(yb0, yt0, o.cm ?? 0.5),
        yt = mix(m, yt0, k),
        yb = mix(m, yb0, k),
        w = Math.max(0.006, o.larg(x) * k),
        h = Math.max(0.01, yt - yb),
        r = Math.min(h * 0.42, w * 0.8) * (1 - (o.ks ?? 0.2) * 0.9),
        yS = yt - h * (o.dos ?? 0.16);
      const cot = ligne([
        [yb, w * (o.pb ?? 0.7)],
        [mix(yb, yS, o.hv ?? 0.55), w, o.km ?? 0],
        [yS, w * (o.ph ?? 0.86)],
      ]);
      const s = { x, yt, yb, yS, r, cot };
      s.zS = cote(s, yS);
      return s;
    };
    const cote = (s, y) => Math.max(0.003, s.cot(cl(y, s.yb, s.yS)) + (o.dz ? o.dz(s.x, y) : 0));
    const dessus = (s, z) => s.yS + (s.yt - s.yS) * (1 - Math.min(1, Math.abs(z) / s.zS) ** 2.2);
    const dedans = (x, y, z) => {
      if (x < o.xr || x > o.xf) return false;
      const s = sec(x),
        a = Math.abs(z);
      return y > s.yb && y < dessus(s, a) && a < cote(s, Math.min(y, s.yS));
    };
    const face = (sens, y, z) => {
      let a = sens > 0 ? o.xf : o.xr,
        i = null,
        q = a;
      const L = o.xf - o.xr;
      for (let k = 0; k <= 14; k++) {
        const x = a - sens * (1e-4 + L * (k < 8 ? k * 0.02 : 0.14 + (k - 7) * 0.1));
        if (dedans(x, y, z)) {
          i = x;
          break;
        }
        q = x;
      }
      if (i == null) return null;
      for (let k = 0; k < 8; k++) {
        const m = (q + i) / 2;
        dedans(m, y, z) ? (i = m) : (q = m);
      }
      return i;
    };
    return { sec, cote, dessus, dedans, face, o };
  }
  function tendre(M, m, V, fin, nx = 26) {
    const { o } = V,
      X = new Set([o.xr, o.xf]),
      L = o.xf - o.xr,
      n = Math.round(nx * fin);
    for (let i = 1; i < n; i++) X.add(mix(o.xr, o.xf, i / n));
    for (const d of [0.02, 0.07, 0.16, 0.3, 0.5, 0.75])
      X.add(o.xf - Math.min(L * 0.4, (o.rf ?? 0.12) * d)).add(o.xr + Math.min(L * 0.4, (o.rr ?? 0.12) * d));
    for (const x of o.vif || [])
      X.add(x - 0.006)
        .add(x)
        .add(x + 0.006);
    const A = [...X].filter((x) => x >= o.xr && x <= o.xf).sort((a, b) => a - b),
      n1 = Math.round(7 * fin) + 1,
      nc = Math.round(4 * fin) + 1,
      nt = Math.round(6 * fin) + 1,
      R = [];
    for (const x of A) {
      const s = V.sec(x),
        P = [[s.yb, 0]],
        h = Math.max(s.yb + 0.002, s.yS - s.r);
      for (let i = 0; i < n1; i++) {
        const y = mix(s.yb, h, i / n1);
        P.push([y, V.cote(s, y)]);
      }
      const a = [h, V.cote(s, h)],
        zb = Math.max(0.001, s.zS - s.r),
        b = [V.dessus(s, zb), zb],
        c = [s.yS, s.zS];
      for (let i = 0; i < nc; i++) {
        const t = i / nc;
        P.push([0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]));
      }
      for (let i = 0; i <= nt; i++) P.push([V.dessus(s, zb * (1 - i / nt)), zb * (1 - i / nt)]);
      const r = P.map(([y, z]) => M.pt(x, y, z)),
        N = P.length - 1;
      for (let j = N - 1; j > 0; j--) r.push(M.pt(x, P[j][0], -P[j][1]));
      R.push(r);
    }
    const K = R[0].length;
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < K; j++) M.q(m, R[i][j], R[i + 1][j], R[i + 1][(j + 1) % K], R[i][(j + 1) % K]);
    for (const [r, x, d] of [
      [R[0], o.xr, 1],
      [R[R.length - 1], o.xf, 0],
    ]) {
      const s = V.sec(x),
        q = M.pt(x, (s.yt + s.yb) / 2, 0);
      for (let j = 0; j < K; j++) d ? M.t(m, q, r[j], r[(j + 1) % K]) : M.t(m, q, r[(j + 1) % K], r[j]);
    }
  }
  const surF =
    (V, sens, y0, z0, h, l, e = 0.008) =>
    (a, b) => {
      const y = y0 + b * h,
        z = z0 + a * l,
        x = V.face(sens, y, z);
      return x == null ? null : [x + sens * e, y, z];
    };
  const plus9 = (f, ca, cb, ka, kb, e, s) => (a, b) => {
    const q = f(ca + a * ka, cb + b * kb);
    return q && [q[0] + e * s, q[1], q[2]];
  };
  /* une lampe posée sur une face : verre sombre puis lumière. sens : 1 devant, -1 derrière. mir : deux lampes */
  function lampeM(M, V, sens, y, z, h, l, n, te, inc, sig, role, mir) {
    const f = surF(V, sens, y, z, h, l),
      C = contour(n, te, inc);
    if (!plaque(M, 'g', C, f, -sens, mir)) return false;
    const d = (ca, cb, ka, kb, c = contour(2, 0, 0, 18), dans = 0) => plaque(M, role, c, plus9(f, ca, cb, ka, kb, 0.006, sens), -sens, mir, dans, 1);
    if (sig == 0) d(0, 0, 0.72, 0.74);
    if (sig == 1) (d(-0.42, -0.42 * inc, 0.34, 0.6), d(0.42, 0.42 * inc, 0.3, 0.52));
    if (sig == 2)
      d(
        0,
        0,
        1,
        1,
        contour(6, 0, 0, 24).map(([a, b]) => [a * 0.88, b * 0.24 + a * inc]),
      );
    if (sig == 3) d(0, 0, 0.94, 0.92, C, 0.78);
    if (sig == 4) for (const a of [-0.55, 0, 0.55]) d(a, a * inc, 0.16, 0.34);
    return true;
  }

  function formeM(p, e = {}) {
    const fx = e.fx || 0,
      sy = e.sy || 0,
      xAv = XAV + fx;
    /* réservoir */
    const res = volume({
      xr: p.rx0,
      xf: 0.8,
      rr: 0.14,
      rf: 0.1 + 0.2 * (1 - p.rkf),
      haut: ligne([
        [p.rx0, p.ry0],
        [p.rpx, p.rpy, p.rk],
        [0.8, p.rfy],
      ]),
      bas: ligne([
        [p.rx0, 1.33],
        [0.2, 1.27 - p.rbj, 0],
        [0.8, 1.4],
      ]),
      larg: ligne([
        [p.rx0, p.rw * 0.5],
        [mix(p.rx0, p.rpx, 0.5), p.rw * (1 - p.rge), 0],
        [p.rpx + 0.12, p.rw * 1.06, p.rk * 0.6],
        [0.8, p.rw * 0.66],
      ]),
      ks: p.rks,
      km: p.rkm,
      hv: p.rhv,
      pb: 0.72,
      ph: 0.84,
      dos: 0.2,
      vif: p.rk > 0.5 ? [p.rpx] : [],
    });
    /* arrière : une coque qui remonte sous et derrière la selle */
    const ax0 = -0.52,
      arr = volume({
        xr: p.qx,
        xf: -0.34,
        rr: 0.05 + 0.18 * (1 - p.qkb),
        rf: 0.1,
        haut: ligne([
          [p.qx, p.qy],
          [mix(p.qx, ax0, 0.5), mix(p.qy, 1.47 + sy, 0.5) + p.qbo, p.qk],
          [-0.34, 1.44 + sy * 0.8],
        ]),
        bas: ligne([
          [p.qx, p.qy - p.qh],
          [mix(p.qx, ax0, 0.6), mix(p.qy - p.qh, 1.28, 0.62), p.qk * 0.7],
          [-0.34, 1.26],
        ]),
        larg: ligne([
          [p.qx, p.qw * p.qpo],
          [mix(p.qx, ax0, 0.6), p.qw, p.qk * 0.5],
          [-0.34, p.qw * 0.72],
        ]),
        ks: p.qks,
        km: p.qkm,
        hv: 0.6,
        pb: 0.6,
        ph: 0.86,
        dos: 0.14,
      });
    /* selle : galbée, une ou deux places */
    const sx = p.sel == 1 ? -1.02 : mix(-1.12, p.qx + 0.16, 0.45),
      yD = (x) => Math.max(arr.sec(Math.max(p.qx + 0.02, x)).yt, 1.42 + sy * 0.9),
      sel = volume({
        xr: sx,
        xf: p.rx0 + 0.07,
        rr: 0.1,
        rf: 0.16,
        haut: ligne([
          [sx, yD(sx) + p.sep * 0.9 + (p.sel == 1 ? 0.03 : 0.05)],
          [-0.88, yD(-0.88) + p.sep * (p.sel == 1 ? 1 : 1.25), 0.2],
          [-0.6, 1.47 + sy + p.sep * 0.72, 0],
          [p.rx0 + 0.07, Math.max(1.46, p.ry0 - 0.05) + sy * 0.5],
        ]),
        bas: (x) => yD(x) - 0.045,
        larg: ligne([
          [sx, p.sew * 0.72],
          [-0.8, p.sew, 0],
          [-0.5, p.sew * 0.86, 0],
          [p.rx0 + 0.07, 0.07],
        ]),
        ks: 0.15,
        pb: 0.96,
        ph: 0.94,
        dos: 0.3,
      });
    /* tête */
    const tet = volume({
      xr: 0.84,
      xf: p.nx + fx * 0.4,
      rr: 0.06,
      rf: 0.06 + 0.3 * (1 - p.nkp),
      haut: ligne([
        [0.84, p.ny + p.nh * 0.62],
        [mix(0.84, p.nx, 0.55), p.ny + p.nh * 0.55, p.nk],
        [p.nx + fx * 0.4, p.ny + p.nh * 0.06],
      ]),
      bas: ligne([
        [0.84, p.ny - p.nh * 0.3],
        [mix(0.84, p.nx, 0.5), p.ny - p.nh * 0.5, p.nk],
        [p.nx + fx * 0.4, p.ny - p.nh * 0.16],
      ]),
      larg: ligne([
        [0.84, p.nw * 0.86],
        [mix(0.84, p.nx, 0.42), p.nw, p.nk * 0.6],
        [p.nx + fx * 0.4, p.nw * p.npo],
      ]),
      ks: p.nks,
      km: p.nk * 0.8,
      hv: 0.5,
      pb: 0.5,
      ph: 0.8,
      dos: 0.2,
    });
    /* flanc du carénage : quatre coins, des bords tendus, une arête. u de l'avant vers l'arrière, v du haut vers le bas */
    const gar = (y) => xAv - Math.sqrt(Math.max(0, (RM + 0.11) ** 2 - (y - RM) ** 2)) - 0.02,
      A = [Math.min(p.nx - 0.1, 1.16), p.ny + p.nh * 0.12],
      B = [p.crx, 1.38],
      Cc = [p.c2x, p.c2y],
      D = [Math.min(p.c1x, gar(p.c1y)), p.c1y];
    const flanc = (u, v) => {
      const bo = p.cbo * Math.sin(Math.PI * v) * 0.16,
        hx = mix(A[0], B[0], u),
        hy = mix(A[1], B[1], u) + p.chx * Math.sin(Math.PI * u) * 0.1,
        bx = mix(D[0], Cc[0], u),
        by = mix(D[1], Cc[1], u) + p.cba * Math.sin(Math.PI * u) * 0.16;
      let x = mix(hx, bx, v) + mix(-bo * 0.4, bo, u);
      const y = mix(hy, by, v);
      if (y < RM + RM + 0.2) x = Math.min(x, gar(y));
      const w = mix(p.nw * 0.92, p.cw, lis(0, 0.45, u + v * 0.5)),
        ar = p.cad * Math.max(0, 1 - Math.abs(v - mix(p.cay, p.cay2, u)) / 0.22) ** (1 + p.cak * 0.6),
        z = w * (1 - 0.1 * v * v) - 0.05 * lis(0.72, 1, u) - 0.03 * lis(0.3, 0, u) + ar - 0.12 * lis(0.72, 1, v) * (p.csa ? 1 : 0.35);
      return [x, y, Math.max(0.06, z)];
    };
    return { p, res, arr, sel, tet, flanc, xAv, sy, fx, gar, A, B, C: Cc, D };
  }

  function peauM(F, M, fin) {
    const { p } = F,
      man = [];
    tendre(M, 'p', F.res, fin, 26);
    tendre(M, 'p', F.arr, fin, 24);
    tendre(M, 'cuir', F.sel, fin, 20);
    /* bouchon, coutures de selle, traits de finition */
    {
      const x = p.rpx + 0.16,
        s = F.res.sec(x);
      tubeY(M, 'c', x, s.yt - 0.01, 0, 0.07, 0.03);
    }
    const poseT = (V, x, t) => {
      const s = V.sec(x),
        y = mix(s.yb, s.yS - s.r, t),
        z = V.cote(s, y);
      return [x, y, z, [0, 0, 1]];
    };
    if (p.lig) {
      const o = F.res.o,
        L = [];
      for (let i = 0; i <= 14; i++) L.push(poseT(F.res, mix(o.xr + 0.08, o.xf - 0.1, i / 14), mix(p.rl0, p.rl1, i / 14)));
      trait(M, 'b', L, p.lig, true);
      const Q = [];
      for (let i = 0; i <= 12; i++) Q.push(poseT(F.arr, mix(F.arr.o.xr + 0.06, -0.42, i / 12), mix(p.rl0, 0.5, i / 12)));
      trait(M, 'b', Q, p.lig * 0.9, true);
    }
    /* capot de selle : la bosse du pilote seul */
    if (p.sel == 1) {
      const a = F.arr,
        x0 = -1.0,
        V = volume({
          xr: Math.min(x0 - 0.2, p.qx + 0.1),
          xf: x0 + 0.06,
          rr: 0.2,
          rf: 0.04,
          haut: ligne([
            [Math.min(x0 - 0.2, p.qx + 0.1), a.sec(p.qx + 0.1).yt],
            [x0 - 0.05, a.sec(x0).yt + p.bos + p.sep, p.qk],
            [x0 + 0.06, a.sec(x0).yt + p.bos * 0.96 + p.sep],
          ]),
          bas: (x) => a.sec(Math.max(p.qx + 0.02, x)).yt - 0.05,
          larg: () => p.qw * 0.72,
          ks: p.qks,
          ph: 0.7,
          pb: 1,
        });
      tendre(M, 'p', V, fin, 14);
    }
    /* feu arrière */
    {
      const s = F.arr.sec(p.qx + 0.05),
        y = (s.yt + s.yb) / 2,
        h = Math.max(0.012, (s.yt - s.yb) * 0.3),
        l = Math.max(0.03, p.qw * p.qpo * 0.66);
      if (!lampeM(M, F.arr, -1, y, 0, h, l, p.fen, 0, 0, p.fes, 'r', false)) man.push('feu arrière');
    }
    if (p.pla9) {
      const x = p.qx + 0.05;
      boite(M, 'n', x - 0.28, x + 0.06, 1.03, 1.06, -0.03, 0.03, 0.1);
      boite(M, 'n', x - 0.3, x - 0.285, 0.9, 1.06, -0.11, 0.11, 0.03);
      boite(M, 'w', x - 0.308, x - 0.3, 0.915, 1.03, -0.095, 0.095, 0.024);
    }
    /* tête : phare nu, deux phares nus, ou tête dessinée */
    if (p.tet == 0 || p.tet == 1) {
      const R = p.nh * 0.5,
        x = Math.min(p.nx, 1.24) - 0.16,
        Z = p.tet ? [-R * 0.86, R * 0.86] : [0],
        r = p.tet ? R * 0.74 : R;
      for (const z of Z) {
        const pr = [
          ['p', -0.17, 0.25],
          ['p', -0.13, 0.66],
          ['p', -0.05, 0.94],
          ['p', 0.05, 1],
          ['c', 0.07, 1.04],
          ['c', 0.09, 0.98],
          ['l', 0.085, 0.94],
          ['l', 0.11, 0.5],
          ['l', 0.115, 0],
        ];
        tourne(M, pr, x + F.fx * 0.3, p.ny, z, r);
      }
    } else {
      tendre(M, 'p', F.tet, fin, 24);
      const l = Math.min(p.phl, p.phz < 0.06 ? 0.2 : Math.max(0.03, p.nw * 0.96 - p.phz));
      if (!lampeM(M, F.tet, 1, p.ny + p.phy, p.phz < 0.06 ? 0 : p.phz, p.phh, l, p.phn, p.pht, p.phi, p.phs, 'l', p.phz >= 0.06)) man.push('phares');
      if (p.ent) {
        const f = surF(F.tet, 1, p.ny - p.nh * 0.22, 0, 0.035, p.nw * p.npo * 0.5);
        plaque(M, 't', contour(3, 0, 0, 20), f, -1, false);
      }
    }
    /* bulle */
    if (p.bul) {
      const V = F.tet,
        nu = p.tet < 2,
        n = Math.round(10 * fin),
        m = Math.round(8 * fin),
        x0 = nu ? Math.min(p.nx, 1.24) - 0.06 : mix(0.84, p.nx, 0.52),
        y0 = nu ? p.ny + p.nh * 0.5 : V.sec(x0).yt - 0.012,
        w0 = nu ? 0.15 : Math.min(p.nw * 0.86, V.sec(x0).zS),
        x1 = x0 - p.bux,
        y1 = y0 + p.buh;
      let pr = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          e = Math.sin((t * Math.PI) / 2),
          x = mix(x0, x1, mix(t, t * t, p.buk)),
          y = mix(y0, y1, mix(t, e, 0.35 + p.buk * 0.4)),
          w = mix(w0, p.buw, t) * (t > 0.82 ? 1 - ((t - 0.82) / 0.18) ** 2 * 0.3 : 1),
          l = [];
        for (let j = -m; j <= m; j++) {
          const u = j / m;
          l.push(M.pt(x - p.bug * 0.34 * u * u, y - (1 - t) * 0.03 * u * u * (nu ? 0 : 1), u * w));
        }
        if (pr) for (let j = 0; j < 2 * m; j++) M.q(i == n ? 'n' : 'v', pr[j], pr[j + 1], l[j + 1], l[j]);
        pr = l;
      }
    }
    /* carénage */
    if (p.car) {
      const nu = Math.round(16 * fin),
        nv = Math.round(18 * fin),
        ep = 0.012;
      for (const g of [1, -1]) {
        const E = [],
          I = [];
        for (let i = 0; i <= nu; i++) {
          const a = [],
            b = [];
          for (let j = 0; j <= nv; j++) {
            const q = F.flanc(i / nu, j / nv);
            a.push(M.pt(q[0], q[1], q[2] * g));
            b.push(M.pt(q[0], q[1], (q[2] - ep) * g));
          }
          E.push(a);
          I.push(b);
        }
        const q = (m, a, b, c, d) => (g < 0 ? M.q(m, a, b, c, d) : M.q(m, a, d, c, b));
        for (let i = 0; i < nu; i++)
          for (let j = 0; j < nv; j++) {
            q('p', E[i][j], E[i][j + 1], E[i + 1][j + 1], E[i + 1][j]);
            q('n', I[i][j], I[i + 1][j], I[i + 1][j + 1], I[i][j + 1]);
          }
        for (let i = 0; i < nu; i++) {
          q('p', E[i][0], E[i + 1][0], I[i + 1][0], I[i][0]);
          q('p', E[i][nv], I[i][nv], I[i + 1][nv], E[i + 1][nv]);
        }
        for (let j = 0; j < nv; j++) {
          q('p', E[0][j], I[0][j], I[0][j + 1], E[0][j + 1]);
          q('p', E[nu][j], E[nu][j + 1], I[nu][j + 1], I[nu][j]);
        }
      }
      const f =
        (u0, v0, l, h, e = 0.008) =>
        (a, b) => {
          const q = F.flanc(cl(u0 - a * l, 0.02, 0.98), cl(v0 - b * h, 0.02, 0.98));
          return [q[0], q[1], q[2] + e];
        };
      for (let i = 0; i < p.oun; i++) {
        const v = p.ouv + i * p.oue;
        if (v > 0.94) break;
        plaque(M, 't', contour(p.ouf, p.out, p.oui), f(p.oux, v, p.oul, p.ouh), 1, true, 0, 4);
      }
      if (p.lig) {
        const L = [];
        for (let i = 0; i <= 16; i++) {
          const q = F.flanc(0.04 + (0.92 * i) / 16, cl(mix(p.cay, p.cay2, i / 16) + 0.1, 0.03, 0.97));
          L.push([...q, [0, 0, 1]]);
        }
        trait(M, 'b', L, p.lig, true);
      }
    }
    /* sabot : une coque sous le moteur */
    if (p.csa) {
      const V = volume({
        xr: p.sax,
        xf: Math.min(0.66, F.gar(0.4) + 0.01),
        rr: 0.22,
        rf: 0.16,
        haut: ligne([
          [p.sax, 0.3],
          [0.1, 0.34 + p.sah * 0.5, 0.2],
          [0.66, 0.4 + p.sah],
        ]),
        bas: ligne([
          [p.sax, 0.25],
          [0.1, 0.17, 0.3],
          [0.66, 0.24],
        ]),
        larg: ligne([
          [p.sax, 0.1],
          [0.2, Math.max(0.2, p.cw * 0.84), 0],
          [0.66, 0.14],
        ]),
        ks: 0.4,
        ph: 0.96,
        pb: 0.55,
        dos: 0.05,
      });
      tendre(M, 'p', V, fin, 20);
    }
    /* garde-boue : un arc qui suit la roue */
    const aile = (c, a0, a1, w, d, k, m = 'p') => {
      const n = Math.round(18 * fin),
        h = Math.round(5 * fin);
      let pr = null;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          a = mix(a0, a1, t),
          bo = 1 - 0.55 * Math.max(rond9(t, 0.16), rond9(1 - t, 0.16)),
          l = [];
        for (let j = -h; j <= h; j++) {
          const u = j / h,
            r = RM + d - (w * 0.7 * Math.abs(u) ** mix(2, 1.1, k) + 0.02 * Math.abs(u) ** 8);
          l.push(M.pt(c + Math.cos(a) * r, RM + Math.sin(a) * r, u * w * bo));
        }
        if (pr)
          for (let j = 0; j < 2 * h; j++) {
            M.q(m, pr[j], l[j], l[j + 1], pr[j + 1]);
            M.q('n', pr[j + 1], l[j + 1], l[j], pr[j]);
          }
        pr = l;
      }
    };
    if (p.gav == 1) aile(F.xAv, 1.05 - p.gal * 0.5, 1.75 + p.gal, 0.105 + p.gaw, 0.085, p.gak);
    if (p.gav == 2) {
      /* haut garde-boue, accroché à la tête */
      const V = volume({
        xr: 1.0,
        xf: 1.52 + p.gal * 0.5 + F.fx,
        rr: 0.1,
        rf: 0.1,
        haut: ligne([
          [1.0, 1.44],
          [1.3, 1.42, 0.2],
          [1.52 + p.gal * 0.5 + F.fx, 1.3 - p.gal * 0.05],
        ]),
        bas: (x) => 1.38 - Math.max(0, x - 1.3) * 0.3,
        larg: ligne([
          [1.0, 0.1],
          [1.25, 0.12 + p.gaw, p.gak],
          [1.52 + p.gal * 0.5 + F.fx, 0.05],
        ]),
        ks: p.gak,
        dos: 0.4,
      });
      tendre(M, 'p', V, fin, 16);
    }
    if (p.gav == 3) aile(F.xAv, 0.1, 2.5, 0.13 + p.gaw, 0.09, p.gak);
    if (p.gar == 1) aile(XAR, 1.2, 2.35 + p.gal * 0.4, 0.125 + p.gaw, 0.09, p.gak, 'n');
    if (p.gar == 2) aile(XAR, 0.75, 3.0, 0.14 + p.gaw, 0.1, p.gak);
    /* ailerons latéraux */
    if (p.ail)
      for (const g of [1, -1])
        for (const k of p.car ? [0, 1] : [0]) {
          const q = p.car ? F.flanc(0.3, 0.2 + k * 0.17) : [0.66, 1.42, 0.24],
            x = q[0],
            y = q[1],
            z = q[2] - 0.03;
          boite(M, 'n', x - 0.09, x + 0.1, y - 0.006, y + 0.008, g > 0 ? z : -z - 0.17, g > 0 ? z + 0.17 : -z, -0.03);
          boite(M, 'p', x - 0.13, x + 0.1, y - 0.07, y + 0.035, g > 0 ? z + 0.165 : -z - 0.177, g > 0 ? z + 0.177 : -z - 0.165, -0.03);
        }
    /* roues carénées : un disque bombé sur la roue avant, deux sur l'arrière */
    if (p.pou)
      for (const [c, w] of [
        [F.xAv, 0.135],
        [XAR, 0.19],
      ])
        for (const g of [1, -1]) {
          const q = [
              [RM * 0.985, 0],
              [RM * 0.9, 0.026],
              [RM * 0.55, 0.044],
              [0.09, 0.05],
              [0, 0.05],
            ],
            n = 34;
          let pr = null;
          for (const [r, d] of q) {
            const l = [];
            for (let i = 0; i < n; i++) l.push(M.pt(c + Math.cos((i / n) * TAU) * r, RM + Math.sin((i / n) * TAU) * r, g * (w - 0.05 + d)));
            if (pr)
              for (let i = 0; i < n; i++)
                g > 0 ? M.q('p', pr[i], pr[(i + 1) % n], l[(i + 1) % n], l[i]) : M.q('p', pr[i], l[i], l[(i + 1) % n], pr[(i + 1) % n]);
            pr = l;
          }
        }
    return man;
  }
  function tourne(M, P, x, y, z, R, n = 26) {
    let pr = null;
    for (const [m, d, r] of P) {
      const l = [];
      for (let i = 0; i < n; i++) l.push(M.pt(x + d * (R / 0.15), y + Math.sin((i / n) * TAU) * r * R, z + Math.cos((i / n) * TAU) * r * R));
      if (pr) for (let i = 0; i < n; i++) M.q(m, pr[i], l[i], l[(i + 1) % n], pr[(i + 1) % n]);
      pr = l;
    }
  }
  function tubeY(M, m, x, y, z, r, h, n = 20) {
    const a = [],
      b = [],
      t = M.pt(x, y + h, z);
    for (let i = 0; i < n; i++) {
      const c = Math.cos((i / n) * TAU) * r,
        s = Math.sin((i / n) * TAU) * r;
      a.push(M.pt(x + c, y, z + s));
      b.push(M.pt(x + c * 0.92, y + h, z + s * 0.92));
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      M.q(m, a[j], a[i], b[i], b[j]);
      M.t(m, b[j], b[i], t);
    }
  }

  const BASEM = {
    rx0: -0.34,
    ry0: 1.5,
    rpx: 0.34,
    rpy: 1.84,
    rk: 0.2,
    rfy: 1.64,
    rw: 0.235,
    rge: 0.3,
    rks: 0.2,
    rkm: 0.3,
    rhv: 0.55,
    rbj: 0.02,
    rkf: 0.3,
    rl0: 0.35,
    rl1: 0.7,
    sel: 2,
    sep: 0.09,
    sew: 0.17,
    bos: 0.1,
    qx: -1.56,
    qy: 1.66,
    qh: 0.13,
    qw: 0.155,
    qpo: 0.62,
    qbo: 0,
    qk: 0.3,
    qks: 0.4,
    qkm: 0.3,
    qkb: 0.6,
    pla9: 1,
    fen: 4,
    fes: 2,
    tet: 0,
    nx: 1.26,
    ny: 1.62,
    nh: 0.32,
    nw: 0.2,
    nk: 0.3,
    nkp: 0.4,
    npo: 0.5,
    nks: 0.3,
    ent: 0,
    phy: 0,
    phz: 0.1,
    phh: 0.05,
    phl: 0.08,
    phn: 3,
    pht: 0.2,
    phi: 0.1,
    phs: 1,
    bul: 0,
    buh: 0.24,
    bux: 0.3,
    buw: 0.16,
    bug: 0.3,
    buk: 0.3,
    car: 0,
    crx: 0.32,
    c2x: 0.1,
    c2y: 0.62,
    c1x: 0.66,
    c1y: 0.62,
    cw: 0.29,
    cad: 0.02,
    cak: 0.5,
    cay: 0.3,
    cay2: 0.45,
    cbo: 0,
    chx: 0,
    cba: 0,
    csa: 0,
    sax: -0.42,
    sah: 0.05,
    oun: 0,
    ouv: 0.45,
    oue: 0.12,
    oux: 0.55,
    oul: 0.2,
    ouh: 0.035,
    ouf: 4,
    out: 0.3,
    oui: 0,
    gav: 1,
    gal: 0.35,
    gaw: 0,
    gak: 0.3,
    gar: 1,
    lig: 0.008,
    ail: 0,
    pou: 0,
  };
  const SILM = [
    ['Roadster', {}],
    [
      'Sportive',
      {
        rpy: 1.82,
        rpx: 0.36,
        rk: 0.5,
        rw: 0.25,
        rge: 0.4,
        rkm: 0.6,
        rks: 0.5,
        sel: 1,
        qx: -1.62,
        qy: 1.86,
        qh: 0.1,
        qk: 0.7,
        qkm: 0.7,
        qpo: 0.45,
        sep: 0.06,
        tet: 2,
        nx: 1.64,
        ny: 1.52,
        nh: 0.44,
        nw: 0.25,
        nk: 0.5,
        nkp: 0.6,
        npo: 0.35,
        ent: 1,
        phz: 0.11,
        phy: 0.03,
        phl: 0.09,
        phh: 0.034,
        pht: 0.7,
        phi: 0.3,
        phs: 2,
        bul: 1,
        buh: 0.24,
        bux: 0.42,
        buw: 0.19,
        car: 1,
        c1x: 0.72,
        c1y: 0.5,
        c2x: -0.08,
        c2y: 0.36,
        cw: 0.3,
        cad: 0.03,
        cak: 0.9,
        csa: 1,
        oun: 2,
        ouv: 0.42,
        oux: 0.6,
        gal: 0.3,
        gak: 0.6,
      },
    ],
    [
      'Café racer',
      {
        rpy: 1.78,
        rpx: 0.1,
        ry0: 1.52,
        rfy: 1.66,
        rk: 0,
        rw: 0.215,
        rge: 0.35,
        rkm: 0,
        rks: 0,
        rl0: 0.5,
        rl1: 0.5,
        sel: 1,
        bos: 0.13,
        sep: 0.06,
        qx: -1.42,
        qy: 1.5,
        qh: 0.14,
        qw: 0.15,
        qk: 0,
        qks: 0.1,
        qkm: 0,
        qpo: 0.8,
        qkb: 0,
        fen: 2,
        fes: 0,
        tet: 0,
        nh: 0.34,
        gal: 0.15,
        gak: 0,
        gar: 0,
        pla9: 0,
      },
    ],
    [
      'Café carénée',
      {
        rpy: 1.78,
        rpx: 0.1,
        ry0: 1.52,
        rk: 0,
        rw: 0.215,
        rkm: 0,
        rks: 0,
        sel: 1,
        bos: 0.14,
        sep: 0.06,
        qx: -1.5,
        qy: 1.5,
        qh: 0.14,
        qk: 0,
        qks: 0.1,
        qkm: 0,
        qpo: 0.75,
        qkb: 0,
        fen: 2,
        fes: 0,
        tet: 2,
        nx: 1.66,
        ny: 1.58,
        nh: 0.5,
        nw: 0.25,
        nk: 0,
        nkp: 0,
        npo: 0.7,
        nks: 0,
        phz: 0,
        phy: -0.02,
        phl: 0.12,
        phh: 0.12,
        phn: 2,
        pht: 0,
        phi: 0,
        phs: 0,
        bul: 1,
        buh: 0.25,
        bux: 0.34,
        buw: 0.19,
        buk: 0.1,
        car: 1,
        c1x: 0.86,
        c1y: 1.16,
        c2x: 0.42,
        c2y: 1.2,
        cad: 0,
        gak: 0,
        gar: 0,
      },
    ],
    [
      'Bobber',
      {
        ry0: 1.46,
        rpy: 1.74,
        rpx: 0.34,
        rfy: 1.64,
        rk: 0,
        rw: 0.19,
        rge: 0.25,
        rkm: 0,
        rks: 0,
        rbj: -0.04,
        sel: 1,
        bos: 0.0,
        sep: 0.06,
        sew: 0.19,
        qx: -1.16,
        qy: 1.42,
        qh: 0.1,
        qw: 0.1,
        qk: 0,
        qkb: 0.1,
        fen: 2,
        fes: 0,
        tet: 0,
        nh: 0.28,
        ny: 1.58,
        gav: 0,
        gar: 2,
        gak: 0,
        pla9: 0,
        lig: 0.006,
      },
    ],
    [
      'Routière',
      {
        rpy: 1.86,
        rpx: 0.36,
        rw: 0.265,
        rge: 0.25,
        rk: 0.1,
        sel: 2,
        sep: 0.13,
        sew: 0.2,
        qx: -1.68,
        qy: 1.66,
        qh: 0.2,
        qw: 0.19,
        qpo: 0.75,
        qk: 0.2,
        tet: 2,
        nx: 1.58,
        ny: 1.58,
        nh: 0.52,
        nw: 0.3,
        nk: 0.2,
        nkp: 0.3,
        npo: 0.55,
        phz: 0.13,
        phl: 0.12,
        phh: 0.06,
        phs: 1,
        bul: 1,
        buh: 0.48,
        bux: 0.46,
        buw: 0.23,
        bug: 0.45,
        car: 1,
        c1x: 0.72,
        c1y: 0.6,
        c2x: 0.06,
        c2y: 0.52,
        crx: 0.2,
        cw: 0.34,
        cad: 0.02,
        oun: 3,
        ouv: 0.36,
        gal: 0.5,
        gar: 1,
      },
    ],
    [
      'Trail',
      {
        rpy: 1.9,
        rpx: 0.42,
        ry0: 1.56,
        rw: 0.26,
        rge: 0.45,
        rk: 0.4,
        rkm: 0.6,
        sel: 2,
        sep: 0.1,
        qx: -1.56,
        qy: 1.68,
        qh: 0.1,
        qk: 0.5,
        tet: 2,
        nx: 1.44,
        ny: 1.62,
        nh: 0.42,
        nw: 0.2,
        nk: 0.6,
        nkp: 0.6,
        phz: 0.07,
        phl: 0.06,
        phh: 0.06,
        phn: 4,
        phs: 0,
        bul: 1,
        buh: 0.34,
        bux: 0.2,
        buw: 0.17,
        car: 1,
        crx: 0.3,
        c1x: 0.9,
        c1y: 1.14,
        c2x: 0.42,
        c2y: 1.1,
        cw: 0.27,
        cad: 0.03,
        cak: 1,
        gav: 2,
        gal: 0.5,
        gak: 0.6,
        gar: 1,
      },
    ],
    [
      'Obus de record',
      {
        rpy: 1.74,
        rpx: 0.3,
        rk: 0,
        rw: 0.24,
        sel: 1,
        bos: 0.18,
        sep: 0.05,
        qx: -2.0,
        qy: 1.46,
        qh: 0.34,
        qw: 0.24,
        qpo: 0.2,
        qk: 0,
        qks: 0,
        qkb: 0,
        fen: 2,
        fes: 0,
        pla9: 0,
        tet: 2,
        nx: 1.96,
        ny: 1.42,
        nh: 0.56,
        nw: 0.3,
        nk: 0,
        nkp: 0,
        npo: 0.35,
        nks: 0,
        phz: 0,
        phl: 0.07,
        phh: 0.07,
        phn: 2,
        pht: 0,
        phi: 0,
        phs: 0,
        bul: 1,
        buh: 0.2,
        bux: 0.5,
        buw: 0.2,
        bug: 0.5,
        car: 1,
        c1x: 0.8,
        c1y: 0.34,
        c2x: -0.5,
        c2y: 0.3,
        crx: -0.2,
        cw: 0.33,
        cad: 0,
        csa: 1,
        sax: -0.6,
        gav: 0,
        gar: 0,
        gak: 0,
      },
    ],
  ];
  const ZONEM = [
    { n: 'Silhouettes', v: 'q', sil: 1 },
    {
      n: 'Profil',
      v: 'c',
      poi: ['rp', 'q', 'n', 'bu', 'c1', 'c2'],
      aide: 'Tire les points. Touche un point pour régler son angle.',
      R: [['lig', 'Filets de finition', 0, 0.02]],
    },
    {
      n: 'Réservoir',
      v: 'c',
      P: [
        ['Rond', { rk: 0, rkm: 0, rks: 0, rge: 0.25 }],
        ['Musclé', { rk: 0.3, rkm: 0.5, rks: 0.3, rge: 0.45, rw: 0.265 }],
        ['Taillé', { rk: 1, rkm: 1, rks: 1, rge: 0.4 }],
        ['Long et plat', { rpy: 1.74, rpx: 0.12, rk: 0, rfy: 1.64 }],
        ['Goutte', { rpy: 1.76, rpx: 0.46, ry0: 1.42, rk: 0, rw: 0.2 }],
      ],
      R: [
        ['rpy', 'Hauteur', 1.6, 2.02],
        ['rpx', 'Place du sommet', -0.1, 0.62],
        ['rk', 'Sommet rond ou anguleux', 0, 1],
        ['ry0', 'Bas côté selle', 1.4, 1.62],
        ['rfy', 'Avant', 1.52, 1.8],
        ['rx0', 'Longueur vers la selle', -0.5, -0.16],
        ['rw', 'Largeur', 0.14, 0.34],
        ['rge', 'Creux des genoux', 0, 0.6],
        ['rkm', 'Flancs ronds ou pliés', 0, 1],
        ['rks', 'Bord du dessus doux ou vif', 0, 1],
        ['rhv', 'Hauteur du ventre', 0.2, 0.9],
        ['rkf', 'Bout avant rond ou carré', 0, 1],
      ],
    },
    {
      n: 'Selle',
      v: 'c',
      P: [
        ['Une place', { sel: 1 }],
        ['Deux places', { sel: 2 }],
        ['Fine', { sep: 0.04, sew: 0.14 }],
        ['Épaisse', { sep: 0.14, sew: 0.2 }],
      ],
      R: [
        ['sep', 'Épaisseur', 0.02, 0.18],
        ['sew', 'Largeur', 0.1, 0.24],
        ['bos', 'Bosse derrière le pilote', 0, 0.26],
      ],
    },
    {
      n: 'Arrière',
      v: 'r',
      P: [
        ['Relevé', { qy: 1.9, qh: 0.09, qk: 0.7, qx: -1.6 }],
        ['Droit', { qy: 1.58, qh: 0.13, qk: 0.2, qx: -1.52 }],
        ['Rond', { qy: 1.52, qh: 0.16, qk: 0, qkb: 0, qks: 0, qkm: 0, qpo: 0.85 }],
        ['Court', { qx: -1.2, qh: 0.1 }],
        ['Large', { qw: 0.22, qh: 0.22, qpo: 0.8 }],
      ],
      R: [
        ['qx', 'Longueur', -2.1, -1.08],
        ['qy', 'Hauteur du bout', 1.36, 2.02],
        ['qh', 'Épaisseur du bout', 0.04, 0.4],
        ['qw', 'Largeur', 0.08, 0.28],
        ['qpo', 'Bout pointu ou large', 0.15, 1],
        ['qk', 'Ligne ronde ou cassée', 0, 1],
        ['qkm', 'Flancs ronds ou pliés', 0, 1],
        ['qkb', 'Bout rond ou coupé', 0, 1],
        ['qbo', 'Creux ou bosse', -0.08, 0.1],
        ['pla9', 'Support de plaque', 0, 1, 1],
      ],
    },
    {
      n: 'Tête',
      v: 'f',
      P: [
        ['Phare rond', { tet: 0, nh: 0.32 }],
        ['Deux phares', { tet: 1, nh: 0.3 }],
        ['Tête pointue', { tet: 2, nx: 1.62, nkp: 0.9, npo: 0.25, nk: 0.8 }],
        ['Tête ronde', { tet: 2, nx: 1.6, nkp: 0, npo: 0.7, nk: 0, nks: 0 }],
        ['Petit saute-vent', { tet: 2, nx: 1.3, nh: 0.3, nw: 0.17 }],
      ],
      R: [
        ['nx', 'Avancée', 1.14, 2.02],
        ['ny', 'Hauteur', 1.36, 1.78],
        ['nh', 'Taille', 0.2, 0.66],
        ['nw', 'Largeur', 0.12, 0.36],
        ['npo', 'Nez pointu ou large', 0.15, 0.95],
        ['nk', 'Ligne ronde ou cassée', 0, 1],
        ['nkp', 'Bout rond ou carré', 0, 1],
        ['nks', 'Bord du dessus doux ou vif', 0, 1],
        ['ent', "Prise d'air", 0, 1, 1],
      ],
    },
    {
      n: 'Phares',
      v: 'f',
      P: [
        ['Un rond', { phz: 0, phh: 0.1, phl: 0.1, phn: 2, pht: 0, phi: 0, phs: 0 }],
        ['Deux ronds', { phz: 0.1, phh: 0.06, phl: 0.06, phn: 2, pht: 0, phi: 0, phs: 0 }],
        ['Fentes', { phz: 0.1, phh: 0.02, phl: 0.1, phn: 5, pht: 0.5, phi: 0.25, phs: 2 }],
        ['Griffes', { phz: 0.1, phh: 0.05, phl: 0.09, phn: 3, pht: 0.9, phi: 0.45, phs: 2 }],
        ['Contour', { phz: 0.1, phh: 0.05, phl: 0.08, phn: 5, pht: 0.2, phs: 3 }],
        ['Bandeau', { phz: 0, phh: 0.03, phl: 0.16, phn: 6, pht: 0, phi: 0, phs: 4 }],
      ],
      R: [
        ['phy', 'Hauteur', -0.2, 0.2],
        ['phz', 'Écart', 0, 0.24],
        ['phl', 'Longueur', 0.02, 0.2],
        ['phh', 'Épaisseur', 0.01, 0.15],
        ['phn', 'Rond ou carré', 1.3, 9],
        ['pht', 'Effilé', -0.9, 0.98],
        ['phi', 'Incliné', -0.8, 0.9],
      ],
    },
    {
      n: 'Bulle',
      v: 'q',
      P: [
        ['Sans', { bul: 0 }],
        ['Courte', { bul: 1, buh: 0.18, bux: 0.3 }],
        ['Course', { bul: 1, buh: 0.28, bux: 0.48, buk: 0.6 }],
        ['Haute', { bul: 1, buh: 0.52, bux: 0.42, buw: 0.24 }],
      ],
      R: [
        ['buh', 'Hauteur', 0.08, 0.64],
        ['bux', 'Couchée vers le pilote', 0.06, 0.7],
        ['buw', 'Largeur en haut', 0.08, 0.3],
        ['bug', 'Enveloppante', 0, 0.7],
        ['buk', 'Double courbure', 0, 1],
      ],
    },
    {
      n: 'Carénage',
      v: 'c',
      P: [
        ['Sans', { car: 0 }],
        ['Écopes', { car: 1, c1x: 0.9, c1y: 1.1, c2x: 0.44, c2y: 1.06, crx: 0.34 }],
        ['Demi', { car: 1, c1x: 0.7, c1y: 0.92, c2x: 0.26, c2y: 0.9 }],
        ['Intégral', { car: 1, c1x: 0.72, c1y: 0.44, c2x: -0.1, c2y: 0.34 }],
        ['Ouvert sur le moteur', { car: 1, c1x: 0.72, c1y: 0.44, c2x: 0.34, c2y: 0.34, crx: 0.4 }],
      ],
      R: [
        ['crx', 'Haut, vers la selle', -0.3, 0.6],
        ['cw', 'Largeur', 0.22, 0.4],
        ['cad', 'Arête', -0.04, 0.07],
        ['cak', 'Arête douce ou vive', 0, 1],
        ['cay', "Arête, à l'avant", 0.1, 0.9],
        ['cay2', "Arête, à l'arrière", 0.1, 0.9],
        ['cbo', 'Bord arrière creusé ou bombé', -1.2, 1.2],
        ['chx', 'Bord du haut', -1, 1],
        ['cba', 'Bord du bas', -1, 1],
        ['csa', 'Sabot moteur', 0, 1, 1],
        ['sax', 'Longueur du sabot', -0.7, 0.1],
        ['oun', 'Ouïes', 0, 4, 1],
        ['ouv', 'Ouïes : hauteur', 0.15, 0.85],
        ['oux', 'Ouïes : place', 0.2, 0.8],
        ['oul', 'Ouïes : longueur', 0.04, 0.32],
        ['ouh', 'Ouïes : épaisseur', 0.01, 0.12],
        ['oue', 'Ouïes : écart', 0.05, 0.25],
        ['out', 'Ouïes : effilées', -0.9, 0.9],
        ['oui', 'Ouïes : inclinées', -1.5, 1.5],
      ],
    },
    {
      n: 'Garde-boue',
      v: 'c',
      P: [
        ['Court', { gav: 1, gal: 0.15, gar: 0 }],
        ['Classique', { gav: 1, gal: 0.5, gar: 1 }],
        ['Enveloppant', { gav: 3, gar: 2 }],
        ['Bec haut', { gav: 2, gal: 0.5, gar: 1 }],
        ['Sans', { gav: 0, gar: 0 }],
      ],
      R: [
        ['gal', 'Longueur', 0, 0.9],
        ['gaw', 'Largeur', -0.02, 0.07],
        ['gak', 'Ronds ou pliés', 0, 1],
      ],
    },
    { n: 'Options spéciales', v: 'q', spe: 1 },
  ];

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
    elg: 0,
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
    lam: 0.03,
    jup: 0.03,
    dif: 0,
    ech: 2,
    aile: 0,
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
    ret: 1,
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
        lam: 0.05,
        jup: 0.05,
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
        lam: 0.08,
        jup: 0.07,
        aile: 0.16,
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
        elg: 0.07,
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
        lam: 0,
        jup: 0.07,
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
      n: 'Châssis',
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
        ['Arrondi', { rAv: 0.3, vAv: 0.2, cAv: 0.3, iAv: 0.1, rmAv: 0.06, lam: 0 }],
        ['Carré', { rAv: 0.05, vAv: 0.03, cAv: 0.05, iAv: 0, rmAv: 0.04, lam: 0 }],
        ['Requin', { rAv: 0.12, vAv: 0.05, cAv: 0.25, iAv: -0.35, rmAv: 0.05, lam: 0.04 }],
        ['Coin', { rAv: 0.2, vAv: 0.08, cAv: 0.4, iAv: 0.45, rmAv: 0.02, lam: 0.06 }],
        ['Course', { rAv: 0.1, vAv: 0.06, cAv: 0.2, iAv: 0.2, rmAv: 0, lam: 0.11 }],
      ],
      R: [
        ['rAv', 'Arrondi des coins', 0.02, 0.4],
        ['vAv', 'Arrondi du bord du capot', 0.01, 0.28],
        ['cAv', 'Courbe vue de dessus', 0, 0.5],
        ['iAv', 'Inclinaison du nez', -0.45, 0.5],
        ['nzAv', 'Arête en avant', -0.08, 0.14],
        ['nzy', "Hauteur de l'arête", 0.25, 0.8],
        ['rmAv', 'Dessous relevé', -0.02, 0.2],
        ['lam', 'Lame', 0, 0.14],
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
        ['priz', 'Prises : écart', 0.35, 0.86],
        ['pril', 'Prises : largeur', 0.03, 0.3],
        ['prih', 'Prises : épaisseur', 0.02, 0.18],
        ['prit', 'Prises : effilées', -0.9, 0.9],
        ['prii', 'Prises : inclinées', -0.8, 0.8],
      ],
    },
    {
      n: 'Phares',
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
        ['phz', 'Écart', 0.45, 0.88],
        ['phl', 'Longueur', 0.03, 0.3],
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
        ['jup', 'Bas de caisse', 0, 0.12],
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
        ['Ronds', { arcn: 2, elg: 0 }],
        ['Aplatis', { arcn: 3.2, elg: 0 }],
        ['Carrés', { arcn: 6, elg: 0 }],
        ['Ailes larges', { ev: 0.085, evl: 0.38, elg: 0 }],
        ['Élargisseurs', { elg: 0.06 }],
        ['Discrets', { ev: 0, elg: 0 }],
      ],
      R: [
        ['arcn', 'Rond ou carré', 1.7, 7],
        ['jeu', 'Espace autour du pneu', 0.02, 0.25],
        ['ev', 'Gonflement', 0, 0.12],
        ['evl', 'Étendue du gonflement', 0.08, 0.5],
        ['elg', 'Élargisseur noir', 0, 0.12],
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
        ['Aileron', { aile: 0.2 }],
        ['Aucun appendice', { bec: 0, dif: 0, aile: 0 }],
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
        ['aile', 'Aileron', 0, 0.4],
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
        ['fez', 'Écart', 0.3, 0.88],
        ['fel', 'Longueur', 0.03, 0.32],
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
      R: [
        ['lig', 'Épaisseur des joints', 0, 0.008],
        ['ret', 'Rétroviseurs', 0, 1, 1],
      ],
    },
  ];

  /* ================= lecture, points à tirer, mesures ================= */
  const auto = (ty) => ty != 'crem',
    base = (ty) => (auto(ty) ? BASEA : BASEM),
    sil = (ty) => (auto(ty) ? SILA : SILM),
    zones = (ty) => (auto(ty) ? ZONEA : ZONEM),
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

  function maille(ty, p, fin = 1, e = {}) {
    const M = new Maille();
    if (!auto(ty)) {
      const F = formeM(p, e);
      return { M, F, manque: peauM(F, M, fin) };
    }
    const F = forme(p);
    peau(F, M, fin);
    const cab = cabine(F, M, fin);
    return { M, F, cab, manque: details(F, M, cab) };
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
    for (const k of ['p', 'v', 'n', 't', 'g', 'cuir'])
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
    if (!auto(ty)) {
      const { M, F } = maille(ty, p, 0.6),
        S = aire(M, 'p'),
        nez = p.tet > 1 ? lis(1.2, 1.7, p.nx) : 0,
        cou = p.car ? lis(1.3, 0.35, Math.min(F.C[1], F.D[1])) * lis(1.1, 0.2, p.c2x + 0.4) : 0,
        bul = p.bul ? lis(0.05, 0.4, p.buh) * 0.6 + lis(0.1, 0.5, p.bux) * 0.4 : 0;
      let cx = 1.06 - 0.1 * nez - 0.13 * cou - 0.09 * bul * (0.5 + 0.5 * nez) - 0.02 * lis(-1.3, -1.9, p.qx) * (p.sel == 1 ? 1 : 0.4);
      cx +=
        Math.max(0, p.cw - 0.3) * 0.5 * (p.car ? 1 : 0) +
        Math.max(0, p.nw - 0.27) * 0.5 +
        (p.gav == 3 ? 0.02 : 0) +
        Math.max(0, p.buh - 0.42) * 0.2 -
        (p.csa ? 0.015 : 0) +
        (p.ail ? 0.03 : 0) -
        (p.pou ? 0.07 : 0);
      return [cx, S, p.ail ? -0.1 : 0, 0.5, p.sel, 0, 0, 2.6 + F.fx, RM, cou, bul];
    }
    const { M, F, cab } = maille(ty, p, 0.6),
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
      0.13 +
      nez +
      0.05 * lis(25, 65, ap) +
      0.16 * cul +
      0.012 * p.k1 * lis(30, 60, ap) +
      0.03 * p.k2 * col +
      p.gs * 0.16 +
      p.ev * 0.12 +
      p.elg * 0.12 +
      0.006 * p.ret;
    cx +=
      (p.cal ? p.calh * p.call * 0.35 : 0) +
      (p.pri ? p.prih * p.pril * 0.4 : 0) +
      (p.toit == 3 ? 0.11 : 0) +
      p.aile * 0.09 +
      p.bec * 0.06 +
      p.lam * 0.03 -
      Math.min(p.dif, 2) * 0.006;
    cx += -lis(0, 0.2, p.rmAr) * 0.008 + (p.oui ? p.ouil * p.ouih * 0.25 : 0) + (p.esc ? 0.004 : 0) + (p.mob ? 0.004 : 0) + (p.asp ? 0.01 : 0);
    const app =
      0.13 -
      0.5 * p.lam -
      0.45 * p.aile -
      0.75 * p.bec -
      0.035 * p.dif * (1 - lis(0.1, 0.25, p.gs)) -
      Math.max(0, 0.13 - p.gs) * 0.8 +
      0.05 * (1 - lis(16, 26, al)) -
      (p.mob ? 0.13 : 0) -
      (p.asp ? 0.34 * (1 - lis(0.11, 0.24, p.gs)) : 0);
    const X = { av: 0.14, ce: -0.05, ar: -0.13 },
      av = 0.5 + b.L.reduce((s, k) => s + X[k], 0) * 0.8;
    return [cx * A, aire(M, 'p'), app, av, b.pla, b.lit, b.L.length > 1 ? 2 : b.L[0] == 'av' ? 0 : 1, F.L, p.Rb];
  }
  const MOT0 = { l: 0.5, w: 0.6, h: 0.5 };
  /* le texte rangé dans le véhicule : la forme, et ses mesures pour la simulation, qui ne sait pas dessiner */
  const ecrire = (ty, p, mot = MOT0) => JSON.stringify({ p: nu(ty, p), m: mesure(ty, p, mot).map((v) => Math.round(v * 1e4) / 1e4) });

  /* points à tirer : où ils sont, dans quelles directions, ce qu'ils changent, et la clé de leur angle */
  function points(ty, p, F, cab) {
    if (!auto(ty))
      return {
        rp: {
          n: 'Sommet du réservoir',
          k: 'rk',
          pos: [p.rpx, p.rpy, 0],
          ax: [0, 1],
          dep: (d) => ({ rpx: cl(p.rpx + d[0], -0.1, 0.62), rpy: cl(p.rpy + d[1], 1.6, 2.02) }),
        },
        q: {
          n: "Bout de l'arrière",
          k: 'qk',
          pos: [p.qx, p.qy, 0],
          ax: [0, 1],
          dep: (d) => ({ qx: cl(p.qx + d[0], -2.1, -1.08), qy: cl(p.qy + d[1], 1.36, 2.02) }),
        },
        n: {
          n: 'Bout de la tête',
          k: 'nk',
          pos: [p.nx, p.ny, 0],
          ax: [0, 1],
          dep: (d) => ({ nx: cl(p.nx + d[0], 1.14, 2.02), ny: cl(p.ny + d[1], 1.36, 1.78) }),
        },
        ...(p.bul
          ? {
              bu: {
                n: 'Haut de la bulle',
                k: 'buk',
                pos: [
                  (p.tet < 2 ? Math.min(p.nx, 1.24) - 0.06 : mix(0.84, p.nx, 0.52)) - p.bux,
                  (p.tet < 2 ? p.ny + p.nh * 0.5 : F.tet.sec(mix(0.84, p.nx, 0.52)).yt) + p.buh,
                  0,
                ],
                ax: [0, 1],
                dep: (d) => ({ bux: cl(p.bux - d[0], 0.06, 0.7), buh: cl(p.buh + d[1], 0.08, 0.64) }),
              },
            }
          : {}),
        ...(p.car
          ? {
              c1: {
                n: "Bas du carénage, à l'avant",
                k: 'cak',
                pos: [...F.D, p.cw],
                ax: [0, 1],
                dep: (d) => ({ c1x: cl(F.D[0] + d[0], 0.3, 1.1), c1y: cl(p.c1y + d[1], 0.28, 1.3) }),
              },
              c2: {
                n: "Bas du carénage, à l'arrière",
                k: 'cak',
                pos: [...F.C, p.cw],
                ax: [0, 1],
                dep: (d) => ({ c2x: cl(p.c2x + d[0], -0.7, 0.62), c2y: cl(p.c2y + d[1], 0.26, 1.3) }),
              },
            }
          : {}),
      };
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
    for (const z of zones(ty)) if (z.P && !['Châssis', 'Toit'].includes(z.n) && r() < 0.5) Object.assign(q, z.P[Math.floor(r() * z.P.length)][1]);
    if (auto(ty)) q.phy = Math.min(q.phy, q.hn - q.vAv * 0.4 - q.phh - 0.01);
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
    crem: [
      [
        'ail',
        'Ailerons latéraux',
        'Des petites ailes de chaque côté du carénage : la roue avant reste au sol. Elles freinent en ligne droite.',
        420,
        380000,
        220,
      ],
      [
        'pou',
        'Roues carénées',
        "Des disques pleins sur les roues, comme les motos de record. L'air glisse, mais le vent de côté la pousse.",
        620,
        540000,
        300,
      ],
    ],
  };
  return { BASEA, BASEM, mix, cl, lis, auto, base, sil, zones, lire, ecrire, maille, mesure, bord, points, hasard, modele, LOU, SPE, SK, SILM, SILA };
})();
if (typeof module !== 'undefined') module.exports = Crea;
