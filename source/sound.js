/* Tous les sons sont calculés, aucun fichier audio. */
const Snd = (() => {
  let X = null,
    out,
    on = true,
    radioOn = false,
    eng = null,
    eType = '',
    place = '',
    amb = {},
    ping = 0,
    nextNote = 0,
    bar = 0,
    nextBird = 0,
    noiseB = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function init() {
    if (X) {
      if (X.state == 'suspended') X.resume();
      return;
    }
    try {
      X = new (window.AudioContext || window.webkitAudioContext)();
      const c = X.createDynamicsCompressor();
      c.threshold.value = -16;
      c.ratio.value = 5;
      out = X.createGain();
      out.gain.value = on ? 0.9 : 0;
      out.connect(c).connect(X.destination);
      const n = X.sampleRate;
      noiseB = X.createBuffer(1, n * 2, n);
      const d = noiseB.getChannelData(0);
      let b = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        b = b * 0.97 + w * 0.03;
        d[i] = w * 0.5 + b * 3;
      }
      for (const [k, f, t, q] of [
        ['hum', 110, 'lowpass', 1],
        ['wind', 620, 'bandpass', 0.6],
        ['road', 260, 'lowpass', 0.7],
        ['belt', 380, 'bandpass', 2.5],
        ['rain', 3200, 'highpass', 0.5],
      ]) {
        const s = X.createBufferSource(),
          F = X.createBiquadFilter(),
          g = X.createGain();
        s.buffer = noiseB;
        s.loop = true;
        s.playbackRate.value = rnd(0.8, 1.1);
        F.type = t;
        F.frequency.value = f;
        F.Q.value = q;
        g.gain.value = 0;
        s.connect(F).connect(g).connect(out);
        s.start();
        amb[k] = { g: g.gain, f: F.frequency };
      }
      const o = X.createOscillator(),
        og = X.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 50;
      og.gain.value = 0;
      const of = X.createBiquadFilter();
      of.type = 'lowpass';
      of.frequency.value = 160;
      o.connect(of).connect(og).connect(out);
      o.start();
      amb.mains = { g: og.gain };
      setPlace(place || 'garage');
    } catch {
      X = null;
    }
  }
  const to = (p, v, k = 0.25) => p.setTargetAtTime(v, X.currentTime, k);
  /* moteur : huit explosions inégales, échappement résonant, souffle d'admission */
  const VOICE = Sim.TT({ velo: [96, 62, 880, 20], mob: [118, 56, 1050, 20], moto: [74, 40, 640, 22], auto: [58, 30, 420, 34] }, '1');
  for (const [t, a, b, c] of [
    ['trac', 44, 21, 330],
    ['cam', 40, 19, 300],
    ['bus', 43, 20, 320],
    ['camp', 50, 25, 350],
    ['semi', 34, 15, 260],
    ['util', 54, 28, 380],
    ['sup', 80, 42, 900],
    ['mono', 92, 50, 1300],
    ['crea', 74, 38, 800],
    ['crem', 84, 46, 820],
    ['tond', 104, 50, 700],
    ['quad', 82, 44, 760],
    ['scoot', 112, 54, 900],
  ])
    VOICE[t] = [a, b, c, VOICE[t][3]];
  /* ce que chaque réglage change dans le bruit. Tout est relatif au moteur de base du véhicule */
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    at = (L, i) => L[i | 0] ?? L[0];
  function voix(type, set) {
    const s = Sim.full(type, set || {}),
      D = Sim.full(type, {}),
      V = VOICE[type],
      vc = s.cc / s.cy / (D.cc / D.cy),
      dz = s.ca == 1,
      t2 = s.dt == 1 || s.dt == 3,
      rot = s.dt == 2 || s.dt == 5,
      late = (5 - (s.av ?? 5)) / 5,
      cp = cl((s.c - 6) / 5, 0, 1.4),
      hd = (s.a ?? 0.45) - 0.45,
      dure = hd * 1.2 + (s.q || 0) * 0.03,
      ke = s.ke | 0,
      ki = s.ki | 0,
      ks = s.ks | 0,
      haut = cl((s.r - D.r) / D.r, -0.6, 1.2),
      air = s.ro ? 0 : 1,
      bloc = at([0.86, 1, 1.14], s.mb);
    if (s.en) {
      const v = { type, en: 1, ux: s.en > 2 ? s.en : 0, pile: s.en == 2, D9: D.p0 || 1 };
      for (const k of [
        'em',
        'pe',
        'be',
        'eb',
        'rg',
        'g',
        'r',
        'um',
        'ut',
        'uv',
        'uf',
        'ua',
        'uh',
        'ew',
        'eo',
        'eu',
        'ey',
        'ez',
        'ea',
        'ec',
        'vj',
        'vx',
        'vy',
        'vz',
        ...Sim.XEA,
      ])
        v[k] = s[k] ?? 0;
      v.big =
        { velo: 0.55, mob: 0.6, moto: 0.75, scoot: 0.65, trip: 0.65, side: 0.8, tond: 0.7, quad: 0.8 }[type] ??
        { cam: 1.7, bus: 1.7, semi: 2.1, trac: 1.45, camp: 1.4 }[type] ??
        1;
      return v;
    }
    const v = { type };
    /* combustion : volume d'un cylindre, compression, carburant, avance, culasse, bougie, allumage */
    /* diesel : l'explosion cogne sec et tout le reste est sourd. éthanol : feu vif, claquant et clair. GPL : gaz qui brûle rond et doux, sans grain. hydrogène : claque très courte, aiguë, soufflante */
    const ca = s.ca | 0;
    v.ca = ca;
    v.h2 = [0.45, 0.34, 0.72, 0.14, 0.95][ca];
    v.h3 = [0, 0, 0.16, 0, 0.42][ca];
    v.cogne = [0, 0.62, 0, 0, 0.12][ca];
    v.f0 =
      V[0] *
      [1, 0.84, 1.1, 0.88, 1.2][ca] *
      vc ** -0.3 *
      at([1, 0.96, 1, 1.06, 0.98], s.kh) *
      (t2 ? 1.14 : rot ? 1.24 : 1) *
      at([1, 1, 1, 0.84, 1.16, 1.26], s.dt) *
      (1 + haut * 0.06) *
      at([1, 1.02, 0.98, 1.03, 0.99], s.kp);
    v.dec =
      V[1] *
      vc ** -0.22 *
      (1 + (s.c - D.c) * 0.035) *
      (1 - late * 0.22) *
      [1, 0.95, 1.32, 0.7, 1.5][ca] *
      at([1, 1, 0.94, 1, 1], s.kp) *
      at([1, 0.92, 0.95, 0.97, 0.92], s.kc === 3 ? 1 : 0);
    v.crack = cl(
      0.14 +
        0.42 * cp +
        [0, 1.15, 0.3, -0.2, 0.55][ca] +
        at([0, 0.06, 0, 0.1, -0.06], s.kh) +
        at([0, -0.12, 0.16, 0.07], s.ko) +
        at([0, 0.06, 0.2, -0.05, 0.1], s.ka) +
        at([0, 0.05, -0.05, 0, 0], s.kp) +
        (s.kt == 3 ? 0.04 : 0) +
        (s.av - 5) * 0.02,
      0.04,
      1.8,
    );
    v.crackF = dz ? 1500 : 2400 * vc ** -0.12;
    if (s.ca == 4) {
      const hr = (s.hr ?? 5) - 5;
      v.crack = cl(v.crack + hr * 0.045 - (s.hj | 0) * 0.07, 0.04, 1.8);
      v.dec *= 1 + hr * 0.025;
      v.f0 *= 1 + hr * 0.008;
    }
    v.inj9 = s.ca == 4 && s.hj ? s.hj | 0 : s.al ? 1 : 0;
    v.bout = s.ca == 4 && s.hb == 3 ? 1 : 0;
    v.noise = 0.8 * [1, 1.1, 1.4, 0.34, 2][ca] * (1 + late * 0.35) * (t2 ? 1.5 : rot ? 1.35 : 1) * (s.kw == 1 ? 0.86 : 1);
    /* irrégularité : arbres à cames pointus, vilebrequin léger, carburateur, volant */
    v.rough = cl(
      0.16 +
        haut * 0.16 +
        (s.al ? -0.05 : 0.03) +
        at([0, -0.1, 0.1, -0.04, -0.07], s.kk) +
        at([0.03, 0, -0.02, 0.02, -0.06], s.ka) +
        at([0, -0.05, 0.03], s.kv) +
        (s.kw == 1 ? -0.04 : 0) +
        (s.ki == 1 ? 0.04 : 0),
      0.02,
      0.5,
    );
    v.vib = at([1, 0.8, 1.3, 0.9, 0.5], s.kk) * (s.kt == 1 ? 1.05 : 1);
    /* mécanique : soupapes, piston qui bat, acier, bloc, bielles, graissage */
    v.tick =
      (t2 || rot ? 0 : at([0.1, 0.34, 0.2, 0.3], s.ds)) *
      (1 + 0.12 * (s.ds < 2 ? 0 : s.kv | 0)) *
      at([1, 0.6, 0.8, 0.4], s.ku) *
      at([1, 1.2, 0.8, 1, 0.5], s.kt) *
      at([1, 0.9, 1.35, 0.8, 0.95], s.kl);
    v.tickF = 2300 * bloc * (1 + dure * 0.5) * at([0.8, 1, 1.25, 1.35], s.ds);
    v.chaine = t2 || rot ? 0 : at([0, 0.02, 0.05, 0.09], s.ds);
    v.slap = rot
      ? 0
      : cl(((s.jp ?? 0.05) - 0.03) * 5.5, 0, 0.7) *
        at([1, 1, 1, 1.45, 0.75], s.kp) *
        at([1, 1.15, 0.55, 0.8, 0.45], s.kt) *
        (1 + ((s.si ?? 8) - 8) * 0.06) *
        at([1, 1.3, 1.6], s.bi) *
        at([1, 0.9, 1, 0.8, 0.85], s.kl);
    v.slapF = 780 * bloc * at([1, 1.35, 1.7], s.bi);
    {
      const a = [1, 1.16, 0.84, 1.28, 0.9, 1.4, 0.78, 1.1, 1.22, 0.95],
        b = [1, 0.8, 1.25, 0.7, 1.1, 0.62, 1.35, 0.9, 0.75, 1.05];
      v.slapF *= at(a, (s.mi | 0) % 10);
      v.slap *= at(b, (s.mi | 0) % 10);
      v.tickF *= 1 + (at(a, (s.ml | 0) % 10) - 1) * 0.55;
      v.vib *= at(b, (s.ml | 0) % 10);
      v.tick *= 1 + (at(b, (s.ml | 0) % 10) - 1) * 0.4;
      v.f0 *= 1 + (s.il | 0) * 0.025;
    }
    /* les ailettes chantent, l'eau étouffe */
    v.ring = air * (0.05 + 0.022 * (s.f ?? 5)) * at([1, 1.1, 1.5, 0.65, 0.9], s.kc) * at([1, 1, 1.3, 1, 1], s.kh);
    v.ringF = (2900 - 120 * (s.f ?? 5)) * bloc * at([1, 1.15, 0.86, 0.92, 1.04], s.kc);
    v.meca = at([1, 1, 1, 0.9, 0.7, 0.8], s.dt) * (s.ro ? 0.55 : 1) * bloc * at([1, 0.8, 1.3, 0.82, 1.05], s.kl);
    /* admission */
    v.adm = at([1, 2.3, 1.25, 1.9, 0.45], ki) * (s.al ? 0.72 : 1.05) * (1 + haut * 0.2);
    v.admF = at([1, 1.15, 0.6, 0.9, 0.8], ki) * (1 + haut * 0.1);
    v.admQ = at([3, 1.8, 5, 2.4, 2.2], ki);
    /* échappement */
    v.cut =
      V[2] *
      at([1, 1.75, 0.6, 1.5, 1.12], ke) *
      at([1, 0.8, 1.18], ks) *
      (t2 ? 1.25 : 1) *
      [1, 0.7, 1.6, 0.58, 2][ca] *
      (1 + haut * 0.15) *
      (s.tu ? 0.82 : 1);
    v.gain = at([1, 1.32, 0.72, 1.35, 1.06], ke) * at([1, 0.9, 1.04], ks) * (s.tu ? 0.9 : 1);
    v.sat = [1, 0.95, 1.2, 0.6, 1.5][ca] * at([1.3, 2.5, 0.55, 2.3, 1.5], ke) * (1 + haut * 0.25);
    v.pf = V[0] * at([2.4, 2.7, 1.8, 3.5, 2.9], ke) * at([1, 0.97, 1.1], ks) * vc ** -0.12;
    v.pg = at([7, 5, 8, 11, 7], ke);
    v.pq = at([1.4, 1, 1.1, 2.4, 1.6], ke);
    v.ouvert = ke == 1 || ke == 3 ? 1 : ke == 4 ? 0.4 : 0;
    v.late = late;
    /* suralimentation, boîte, transmission, électrique */
    v.tu = s.tu || 0;
    v.kb = s.kb | 0;
    v.kr = s.kr | 0;
    v.trans = at([0.05, 0.008, 0.075, 0.03, 0.06, 0.072, 0.014, 0.045], s.kg) * (s.kx == 1 ? 1.7 : s.kx == 2 ? 0.7 : 1) * (1 + (s.n - 1) * 0.09);
    v.transF =
      ((s.g || 1) / (D.g || 1)) ** 0.5 *
      (1 + ((s.e || 1.5) - (D.e || 1.5)) * 0.5) *
      (1 + (s.n - 1) * 0.05) *
      at([1, 0.5, 1.3, 0.9, 2.2, 0.86, 0.62, 1.9], s.kg) *
      (s.kx == 1 ? 1.6 : s.kx == 3 ? 0.4 : 1);
    v.pompe = at([0, 0.012, 0.008, 0.004], s.ku) + (s.kl == 4 ? 0.012 : 0);
    v.fan = s.ro ? at([0, 0, 0.012, 0.03], s.wu) : at([0, 0, 0.11, 0.03, 0], s.zu);
    v.fanB = s.zu == 2 ? 1 : s.ro && s.wu == 2 ? 2 : 0;
    v.pompe += at([0, 0, 0, 0.008, 0.022, 0.012], s.dt);
    v.pompe += s.ro ? at([0, -0.002, 0.004, 0.02], s.wo) : 0;
    v.pompe = Math.max(0, v.pompe);
    v.hy = s.hy || 0;
    v.hm = s.hm | 0;
    v.lev = s.kv | 0;
    v.r = s.r;
    v.dort = s.kw == 3 && s.cy > 3;
    v.banc = s.cf | 0;
    v.cr = Sim.crank(s);
    return v;
  }
  /* huit tours de vilebrequin : une explosion par cylindre, à l'angle exact où ce moteur allume. Trois enregistrements selon le régime gardent le timbre du métal */
  const BASES = [11, 33, 95];
  function onde(v, base, n, demi) {
    const L = Math.floor((n * 8) / base),
      d = new Float32Array(L),
      m = new Float32Array(L),
      cr = v.cr,
      F9 = [];
    let sd = 7;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let c = 0; c < Math.round((16 * Math.PI) / cr.cyc); c++)
      cr.fire.forEach((f, j) => {
        if (!demi || j % 2 == 0) F9.push([(c * cr.cyc + (f % cr.cyc)) / (16 * Math.PI), j]);
      });
    const kb = (base / 20) ** 0.3,
      f0 = v.f0 * kb,
      dn = v.dec * kb * (1 + Math.max(0, F9.length - 8) * 0.02),
      nc = cr.fire.length,
      V9 = Array.from({ length: nc }, (_, j) => 1 + (((j * 7) % 5) - 2) * 0.034 * v.vib + (v.banc && j % 2 ? 0.06 : 0)),
      irr = v.rough * (base < 20 ? 1.6 : base < 50 ? 0.8 : 0.4);
    for (const [q, j] of F9) {
      const o = Math.floor(q * L),
        g = 1 + (R() - 0.5) * 2 * irr,
        fj = f0 * V9[j],
        len = Math.min(L, Math.floor((n * 5) / dn));
      let lp = 0,
        hp = 0;
      const ck = v.crack * (0.7 + R() * 0.6);
      for (let i = 0; i < len; i++) {
        const t = i / n,
          w = R() * 2 - 1;
        lp += (w - lp) * 0.22;
        const fade = Math.min(1, (len - i) / 90, i / 12 + 0.2);
        let y =
          Math.sin(t * 6.283 * fj * Math.exp(-t * 11)) * Math.exp(-t * dn) +
          v.h2 * Math.sin(t * 6.283 * fj * 2.7) * Math.exp(-t * dn * 1.7) +
          v.h3 * Math.sin(t * 6.283 * fj * 5.3) * Math.exp(-t * dn * 2.2) +
          lp * v.noise * Math.exp(-t * dn * 1.5);
        if (i < n * 0.012) {
          hp = w - hp * 0.3;
          y += ck * (0.5 * hp + 0.6 * Math.sin(t * 6.283 * v.crackF)) * Math.exp(-t * 420);
        }
        d[(o + i) % L] += g * fade * y;
      }
      const clic = (p, f, a, k) => {
          const o2 = Math.floor(((((q + p) % 1) + 1) % 1) * L),
            l2 = Math.min(L, Math.floor(n * 0.02));
          for (let i = 0; i < l2; i++) {
            const t = i / n;
            m[(o2 + i) % L] +=
              a *
              (0.6 * Math.sin(t * 6.283 * f) + 0.35 * Math.sin(t * 6.283 * f * 2.63) + 0.25 * (R() - 0.5)) *
              Math.exp(-t * k) *
              Math.min(1, i / 6);
          }
        },
        cy = cr.cyc / (16 * Math.PI);
      if (v.tick) {
        clic(cy * 0.3, v.tickF, v.tick * (0.8 + R() * 0.4), 520);
        clic(cy * 0.62, v.tickF * 1.12, v.tick * (0.8 + R() * 0.4), 560);
      }
      if (v.inj9) {
        clic(cy * 0.46, v.inj9 == 2 ? 5200 : 3600, 0.1 + v.inj9 * 0.07, 900);
        clic(cy * 0.49, v.inj9 == 2 ? 6100 : 4100, 0.06 + v.inj9 * 0.05, 900);
      }
      if (v.cogne) {
        const c9 = v.cogne * (0.7 + R() * 0.6);
        clic(cy * 0.012, v.ca == 1 ? 1150 : 4600, c9, v.ca == 1 ? 260 : 700);
        clic(cy * 0.02, v.ca == 1 ? 1870 : 6900, c9 * 0.6, v.ca == 1 ? 340 : 800);
      }
      if (v.slap) clic(cy * 0.02, v.slapF, v.slap, 300);
      if (v.ring) clic(cy * 0.01, v.ringF, v.ring, 190);
    }
    let M = 0,
      e = 0;
    for (let i = 0; i < L; i++) {
      M = Math.max(M, Math.abs(d[i]));
      e += d[i] * d[i];
    }
    const k = Math.min(1.7 / M, 0.42 / Math.sqrt(e / L));
    for (let i = 0; i < L; i++) d[i] *= k;
    return [d, m];
  }
  const courbe = (f) => {
      const c = new Float32Array(257);
      for (let i = 0; i < 257; i++) c[i] = f(i / 128 - 1);
      return c;
    },
    DOUX = courbe((x) => Math.tanh(x * 2.2)),
    DUR = courbe((x) => Math.tanh(x * 7) * (x > 0 ? 1 : 0.7) - x * 0.3);
  /* électrique : les pôles qui défilent, l'onduleur qui chante, les pignons. Aucune explosion */
  /* turbine : un souffle et un sifflement qui montent. vapeur : des coups d'échappement espacés. air : des pfft secs */
  /* vapeur : chaque coup de piston lâche une bouffée dans la cheminée. Elle claque, puis s'éteint : une admission longue la rend plus grasse, la pression plus sèche, le condenseur l'avale */
  const bouffee = (K, a = 0.035) => {
    const c = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) {
      const t = i / 1024;
      c[i] = Math.min(1, t / a) * Math.exp(-t * K) * Math.min(1, (1 - t) * 30);
    }
    return c;
  };
  function monteU(X, sortie, v, bruit) {
    const N = [],
      G = (val, dst) => {
        const g = X.createGain();
        g.gain.value = val;
        g.connect(dst);
        return g;
      },
      g = G(0, sortie),
      osc = (type, dst) => {
        const o = X.createOscillator();
        o.type = type;
        o.connect(dst);
        o.start();
        N.push(o);
        return o.frequency;
      },
      bq = (t, f, q, dst) => {
        const b = X.createBiquadFilter();
        b.type = t;
        b.frequency.value = f;
        b.Q.value = q;
        b.connect(dst);
        return b;
      },
      sh = (c, dst) => {
        const w = X.createWaveShaper();
        w.curve = c;
        w.connect(dst);
        return w;
      },
      i = X.createBufferSource();
    i.buffer = bruit;
    i.loop = true;
    i.start();
    N.push(i);
    const E = { g, N, v, U: 1, tb: 0, th: 0, re: 0, hh: 0.3 };
    if (v.ux == 3) {
      const s1 = G(0, g),
        s2 = G(0, g),
        s3 = G(0, g),
        ig = G(0, g),
        lg = G(0, g),
        rg = G(0, g),
        F = bq('bandpass', 1200, 0.5, ig),
        L = bq('lowpass', v.ut ? 190 : 270, 0.7, lg),
        H9 = bq('highpass', 4200, 0.5, rg);
      i.connect(F);
      i.connect(L);
      i.connect(H9);
      E.o1 = osc('sine', s1);
      E.o2 = osc('sine', s2);
      E.o3 = osc('triangle', s3);
      Object.assign(E, { a: s1.gain, b: s2.gain, c: s3.gain, ig: ig.gain, iF: F.frequency, lg: lg.gain, rg: rg.gain });
      if (v.ut) {
        const w = G(0, g);
        E.o4 = osc('sine', w);
        E.w = w.gain;
      }
      return E;
    }
    if (v.ux == 4) {
      const K = 9.5 - v.vx * 0.62,
        xf = bq('lowpass', [7000, 2800, 460][v.vy], 0.7, g),
        co = G(0, xf),
        hi = G(0, xf),
        ec = sh(bouffee(K), co.gain),
        eh = sh(bouffee(K * 1.7, 0.015), hi.gain),
        F = bq('bandpass', 300, 0.9, co),
        F2 = bq('bandpass', 1900, 0.7, hi),
        kn = G(0, g),
        kO = G(0, kn),
        tp = G(0, g),
        tO = G(0, tp);
      i.connect(F);
      i.connect(F2);
      const lf = X.createOscillator(),
        c9 = new Float32Array(2),
        ramp = X.createGain();
      lf.type = 'sawtooth';
      ramp.gain.value = 0.98;
      lf.connect(ramp);
      const un = ramp;
      un.connect(ec);
      un.connect(eh);
      const ek = sh(bouffee(46, 0.008), kO.gain),
        et = sh(bouffee(K * 0.8, 0.06), tO.gain);
      un.connect(ek);
      un.connect(et);
      lf.start();
      N.push(lf);
      E.lf = lf.frequency;
      E.kF = osc('triangle', kO);
      E.tF = osc('sine', tO);
      const fg = G(0, g),
        f9 = bq(v.uf == 2 ? 'bandpass' : 'lowpass', v.uf == 2 ? 120 : 210, v.uf == 2 ? 1.6 : 0.7, fg),
        hs = G(0, g),
        H9 = bq('highpass', 3400, 0.6, hs);
      i.connect(f9);
      i.connect(H9);
      Object.assign(E, { co, F1: F.frequency, F2: F2.frequency, kn: kn.gain, tp: tp.gain, fg: fg.gain, hs: hs.gain, xg: xf });
      E.cG = G(0, g);
      xf.disconnect();
      xf.connect(E.cG);
      if (v.vz == 2) {
        const pg = G(0, g),
          pp = sh(bouffee(30, 0.01), pg.gain);
        E.pO = osc('square', bq('bandpass', 700, 3, pg));
        const po = X.createOscillator(),
          pu = pp;
        po.type = 'sawtooth';
        po.connect(pu);
        po.start();
        N.push(po);
        E.pL = po.frequency;
      }
      return E;
    }
    /* air comprimé : des coups secs et clairs. À palettes, ils se fondent en un ronflement de meuleuse */
    {
      const K = [13, 7, 8.5][v.ua],
        co = G(0, g),
        F = bq('bandpass', 1500, [0.9, 1.8, 0.8][v.ua], co),
        lf = X.createOscillator(),
        un = sh(bouffee(K, 0.02), co.gain);
      lf.type = 'sawtooth';
      lf.connect(un);
      lf.start();
      N.push(lf);
      i.connect(F);
      const cg = G(0, g);
      co.disconnect();
      co.connect(cg);
      const kg = G(0, g),
        hs = G(0, g),
        H9 = bq('highpass', 3200, 0.5, hs);
      i.connect(H9);
      E.kO = osc('triangle', kg);
      Object.assign(E, { lf: lf.frequency, cG: cg, iF: F.frequency, kg: kg.gain, hs: hs.gain });
      if (v.uh) {
        const bg = G(0, g),
          b9 = bq(v.uh == 2 ? 'lowpass' : 'bandpass', v.uh == 2 ? 190 : 620, v.uh == 2 ? 0.8 : 1.4, bg);
        i.connect(b9);
        E.bg = bg.gain;
        E.bF = b9.frequency;
      }
      return E;
    }
  }
  function regleU(X, E, rpm, th, wear, dt = 0) {
    const v = E.v,
      to = (p, x, q = 0.06) => p.setTargetAtTime(x, X.currentTime, q),
      q = cl(rpm / v.r, 0, 1.1),
      gros = v.big * (0.8 + v.pe * 0.04),
      T9 = gros ** -0.28;
    if (v.ux == 3) {
      /* un seul arbre : elle chante avec les roues. Deux arbres : elle répond aux gaz, et l'arbre des roues siffle à part */ const r9 =
          0.3 + (v.t5 - 5) * 0.032,
        but = v.um == 1 ? r9 + (1 - r9) * th : r9 + (1 - r9) * Math.max(q, th * 0.55),
        s7 = [1, 0.42, 1.25][v.t7],
        c9 = [1, 0.74, 1.12][v.t1] * (1 + (v.t9 - 5) * 0.022),
        rf = [1, 1, 0.82][v.tf];
      E.hh = dt ? E.hh + (but - E.hh) * Math.min(1, dt / (v.um == 1 ? 0.45 : 1.1) / (v.ut ? 1.5 : 1)) : but;
      const h = E.hh,
        f = T9 * [1, 1, 1.14, 0.82][v.um | 0];
      to(E.g.gain, v.um == 3 ? 1.3 + th * 0.3 : 0.8, 0.08);
      to(E.o1, (900 + h * 3300) * f * c9, 0.12);
      to(E.o2, (1900 + h * 6100) * f * c9 * (v.t6 ? 1.05 : 1), 0.12);
      to(E.a, (0.012 + h * 0.03) * (v.ut ? 0.7 : 1) * (0.7 + 0.3 * s7) * rf, 0.3);
      to(E.b, 0.003 + h * (v.um == 2 ? 0.017 : 0.01) + wear * 0.02, 0.3);
      to(E.o3, v.um == 3 ? 62 + h * 46 : 140 + (rpm / 60) * (2.2 + v.g * 0.06));
      to(E.c, (v.um == 3 ? 0.07 + h * 0.05 : 0) + (v.um == 1 ? 0.03 : 0.014) * q);
      to(E.iF, (500 + h * 1900) * T9, 0.4);
      to(E.ig, (0.05 + th * 0.22) * (v.ut ? 0.55 : 1) * s7 * (1 + (v.t8 - 5) * 0.03), 0.3);
      to(E.lg, (0.08 + th * 0.3) * (v.ut ? 0.6 : 1) * gros ** 0.4 * (v.t7 == 2 ? 1 + th * 1.6 : s7) * [1, 0.9, 1.12][v.t2], 0.3);
      to(E.rg, (v.ut ? 0.008 : 0.02 + th * 0.03) * (v.t7 == 2 ? 1 + th * 1.5 : s7));
      if (E.w) {
        to(E.o4, 46 + h * 30);
        to(E.w, 0.05 + th * 0.05);
      }
      return;
    }
    if (v.ux == 4) {
      const pr = 0.55 + v.vj * 0.09,
        c = Math.max(0.35, (rpm / 60) * (v.uv ? 2 : 1) * (v.v3 ? 2 : 1)),
        on = rpm > 12 ? 1 : 0,
        ch = th * 0.85 + 0.15;
      to(E.g.gain, 0.85, 0.08);
      to(E.lf, c, 0.05);
      to(E.F1, (190 + v.vj * 17 + th * 90) * T9 * (v.uv == 2 ? 0.82 : 1));
      to(E.F2, (1300 + v.vj * 190 + th * 500) * [1, 1.1, 1.3][v.v1] * [1, 1.08, 1.18][v.v2]);
      to(E.cG.gain, on * [1.9, 1.35, 0.85][v.vy] * ch * (0.55 + pr * 0.5) * (0.75 + v.vx * 0.05) * (v.uv == 2 ? 0.72 : 1) * gros ** 0.25, 0.08);
      to(E.tF, 58 * T9);
      to(E.tp, on * ch * 0.22 * pr * (v.vy == 2 ? 0.6 : 1) * (v.uv == 2 ? 1.25 : 1));
      to(E.kF, 640 * T9);
      to(E.kn, on * (0.035 + wear * 0.16 + (v.uv == 2 ? 0.02 : 0) + [0, 0, 0.028][v.v1]) * (1 + q) * (1.3 - v.v8 * 0.06));
      to(
        E.fg,
        ([0.05, 0.07, 0.2][v.uf] + (v.vy ? 0 : th * 0.07) + [0, 0.05, 0.1][v.v4]) *
          (0.6 + v.be * 0.08) *
          [1, 0.86, 0.7][v.v6] *
          (v.vz == 2 ? 1.25 : 1),
        0.3,
      );
      /* au repos, la chaudière pleine crache par sa soupape */ E.re = cl(E.re + (th < 0.05 ? dt : -dt * 3), 0, 4);
      to(
        E.hs,
        (v.vz < 2 && E.re > 2 ? 0.03 + v.vj * 0.008 : 0.004 + v.vj * 0.001) + wear * 0.02 + (v.vz == 0 ? 0.003 : 0) + [0, 0.012, 0.004][v.v7],
        0.15,
      );
      if (E.pL) {
        to(E.pL, 1.6 + th * 3.2);
        to(E.pO, 170);
      }
      return;
    }
    const n9 = v.ua == 1 ? 6 : v.a3 ? 5 : 3,
      c = Math.max(0.8, (rpm / 60) * n9 * (v.ua == 1 ? 1 : 0.5));
    to(E.g.gain, 0.8, 0.08);
    to(E.lf, c, 0.08);
    to(E.cG.gain, (rpm > 25 ? 0.5 + th * 1.3 : 0) * [1, 0.8, 0.75][v.ua] * (v.uh == 0 ? 1.1 : 0.92) * gros ** 0.25 * (0.8 + v.a7 * 0.04), 0.08);
    to(E.iF, ([1200, 1700, 820][v.ua] + q * 1400) * T9 * (v.uh == 0 ? 0.86 : 1) * [1, 1.15, 1.4][v.a6] * (1.12 - v.a7 * 0.024));
    to(E.kO, (v.ua == 1 ? 60 + (rpm / 60) * 6 : 26 + c * 5) * T9);
    to(E.kg, rpm > 25 ? (v.ua == 1 ? 0.09 * (0.3 + q) : 0.05) + wear * 0.1 : 0);
    to(E.hs, 0.015 * [1.5, 1, 0.7][v.a8] + th * (v.uh == 0 ? 0.05 : 0.025) * [1, 0.8, 0.6][v.a4] + v.be * 0.0008 + v.a1 * 0.0012);
    if (E.bg) {
      to(E.bg, v.uh == 2 ? 0.1 + th * 0.16 : 0.035 + th * 0.02);
      to(E.bF, v.uh == 2 ? 190 : 560 + th * 160);
    }
  }
  function monteE(X, sortie, v, bruit) {
    if (v.ux) return monteU(X, sortie, v, bruit);
    const N = [],
      G = (val, dst) => {
        const g = X.createGain();
        g.gain.value = val;
        g.connect(dst);
        return g;
      },
      g = G(0, sortie),
      osc = (type, dst) => {
        const o = X.createOscillator();
        o.type = type;
        o.connect(dst);
        o.start();
        N.push(o);
        return o.frequency;
      },
      F = X.createBiquadFilter();
    F.type = 'lowpass';
    F.frequency.value = 3000;
    F.connect(g);
    const a = G(0, F),
      b = G(0, F),
      c = G(0, F),
      d = G(0, g),
      i = X.createBufferSource(),
      iF = X.createBiquadFilter(),
      ig = G(0, g);
    i.buffer = bruit;
    i.loop = true;
    iF.type = 'bandpass';
    iF.frequency.value = 900;
    iF.Q.value = 0.8;
    i.connect(iF);
    iF.connect(ig);
    i.start();
    N.push(i);
    return {
      g,
      N,
      v,
      F: F.frequency,
      a: a.gain,
      b: b.gain,
      c: c.gain,
      d: d.gain,
      ig: ig.gain,
      iF: iF.frequency,
      o1: osc('sawtooth', a),
      o2: osc('triangle', b),
      o3: osc('sine', c),
      o4: osc('sine', d),
      ...(v.pile || v.eo || v.ey == 2 || v.ez == 2
        ? (() => {
            const p = G(0, g);
            return { o5: osc(v.pile ? 'sine' : 'triangle', p), p5: p.gain };
          })()
        : {}),
      tb: 0,
      th: 0,
    };
  }
  function regleE(X, E, rpm, th, wear, dt) {
    if (E.U) return regleU(X, E, rpm, th, wear, dt);
    const v = E.v,
      to = (p, x, q = 0.05) => p.setTargetAtTime(x, X.currentTime, q),
      rs = rpm / 60,
      q = cl(rpm / v.r, 0, 1.1),
      em = v.em,
      po = 0.7 + v.ec * 0.06,
      T9 = (v.big * (0.7 + v.pe * 0.06)) ** -0.2,
      br = [1, 0.72, 1.12][v.ew] * (1 + (5 - v.ea) * 0.07) * [1.12, 1, 0.85][v.e1] * [1, 0.72, 1][v.e6],
      ond = [1, 1.55, 2.1][v.eu],
      doux = [1, 0.6, 0.4][v.eu];
    /* les pôles donnent la note, le bobinage et l'entrefer la grossissent, l'onduleur siffle par-dessus, les pignons selon la démultiplication */
    to(E.o1, 30 + rs * [8, 4, 6, 10][em] * po * T9);
    to(E.o2, 60 + rs * [24, 11, 16, 24][em] * po * (1 + v.g * 0.012) * T9);
    to(E.o3, 120 + rs * [31, 23, 33, 41][em] * po * (v.ez == 1 ? 1.22 : 1));
    to(E.o4, em ? [0, 2600, 5600, 4200][em] * ond * (rpm < v.r * 0.12 ? 0.55 + q * 2 : 1) : 90);
    to(E.F, 900 + rpm * 0.35);
    to(E.g.gain, 0.75 * [1.25, 0.9, 0.75, 0.85][em] * (0.8 + v.pe * 0.04), 0.06);
    to(E.a, (0.05 + th * 0.1) * Math.min(1, q * 3) * [1.4, 0.7, 0.5, 1][em] * br * [1.45, 0.7, 1][v.e3] * [1, 0.85, 1.15][v.e5]);
    to(E.b, (0.02 + th * 0.12) * Math.min(1, q * 2.2) * br * (1 + v.g * 0.01));
    to(E.c, (0.015 + th * 0.05) * q * (v.ez == 2 ? 1.5 : v.ez == 1 ? 1.25 : 1));
    to(E.d, em ? (th * 0.012 * (1 - q * 0.8) + 0.0012) * doux : 0);
    to(E.iF, 500 + rpm * 0.25 + v.eo * 160);
    to(
      E.ig,
      (em ? 0.02 : 0.13) * q +
        wear * 0.25 * q +
        [0.02, 0.012, 0][v.e2] * q +
        (v.eo == 0 ? 0.02 * q : 0) +
        (v.pile ? [0.02, 0.06, 0.09][v.p2] + th * [0.05, 0.16, 0.22][v.p2] : 0) +
        (v.ey == 2 ? 0.012 : 0) +
        v.rg * 0.004 * (th < 0.05 ? q : 0),
    );
    if (E.p5) {
      to(
        E.o5,
        v.pile
          ? [700, 1500, 2600][v.p2] + th * [500, 2300, 4200][v.p2]
          : v.ez == 2
            ? 90 + rs * 19
            : v.eo == 2
              ? 240 + th * 90
              : 118 + (v.ey == 2 ? 34 : 0),
      );
      to(E.p5, v.pile ? [0.003, 0.012, 0.016][v.p2] + th * [0.006, 0.03, 0.045][v.p2] : v.ez == 2 ? 0.03 * q : 0.016 + th * 0.012);
    }
  }
  function monte(X, sortie, v, bruit) {
    if (v.en) return monteE(X, sortie, v, bruit);
    const N = [],
      n = X.sampleRate,
      G = (val, dst) => {
        const g = X.createGain();
        g.gain.value = val;
        if (dst) g.connect(dst);
        return g;
      },
      BQ = (t, f, q, dst) => {
        const b = X.createBiquadFilter();
        b.type = t;
        b.frequency.value = f;
        b.Q.value = q;
        b.connect(dst);
        return b;
      },
      src = (d, rate, dst) => {
        const b = X.createBuffer(1, d.length, n);
        b.copyToChannel(d, 0);
        const s = X.createBufferSource();
        s.buffer = b;
        s.loop = true;
        s.playbackRate.value = rate;
        s.connect(dst);
        N.push(s);
        return s;
      },
      g = G(0, sortie);
    const F = BQ('lowpass', v.cut * 1.6, 0.8, g),
      P = BQ('peaking', v.pf, v.pq, F);
    P.gain.value = v.pg;
    const sh = X.createWaveShaper();
    sh.curve = DOUX;
    sh.connect(P);
    const Z = X.createWaveShaper();
    Z.curve = DUR;
    const W = G(v.sat, g),
      Y = BQ('bandpass', Sim.tt({ velo: 1250, mob: 1400, moto: 900, auto: 720 }, v.type, '1'), 0.55, W);
    Z.connect(Y);
    const ent = G(1, sh);
    ent.connect(Z);
    const met = G(0, g),
      mB = BQ('highpass', 420, 0.5, met),
      bs = [];
    const debut = X.currentTime + 0.02;
    for (const base of BASES) {
      const [d, m] = onde(v, base, n),
        a = G(0, ent),
        c = G(0, mB),
        o = { base, a: a.gain, c: c.gain, L: [src(d, 1, a), src(m, 1, c)] };
      if (v.dort) {
        const [d2] = onde(v, base, n, 1),
          h = G(0, ent);
        o.h = h.gain;
        o.L.push(src(d2, 1, h));
      }
      bs.push(o);
    }
    for (const s of N) s.start(debut);
    const i = X.createBufferSource(),
      ig = G(0, g),
      iF = BQ('bandpass', 400, v.admQ, ig);
    i.buffer = bruit;
    i.loop = true;
    i.connect(iF);
    i.start();
    N.push(i);
    const osc = (type, dst) => {
        const o = X.createOscillator();
        o.type = type;
        o.connect(dst);
        o.start();
        N.push(o);
        return o.frequency;
      },
      E = { g, N, bs, F: F.frequency, W: W.gain, met: met.gain, iF: iF.frequency, ig: ig.gain, v, tb: 0, th: 0, r0: 0 };
    if (v.tu) {
      E.sg = G(0, g);
      if (v.kb == 1) {
        const b = BQ('bandpass', 1400, 1.2, E.sg);
        E.sF = b.frequency;
        E.s1 = osc('sawtooth', b);
        E.s2 = osc('triangle', b);
      } else {
        E.s1 = osc('sine', E.sg);
        if (v.kb == 3) E.s2 = osc('sine', E.sg);
        const sb = X.createBufferSource(),
          b = BQ('bandpass', 3000, 5, E.sg);
        sb.buffer = bruit;
        sb.loop = true;
        E.sF = b.frequency;
        sb.connect(b);
        sb.start();
        N.push(sb);
      }
    }
    {
      E.tg = G(0, g);
      const b = BQ('bandpass', 1200, 2, E.tg);
      E.tF = b.frequency;
      E.t1 = osc('sawtooth', b);
    }
    if (v.fan) {
      E.fg = G(0, g);
      E.f1 = osc('triangle', E.fg);
      E.f2 = osc('sine', E.fg);
    }
    if (v.hy) {
      E.hg = G(0, g);
      E.h1 = osc('triangle', E.hg);
      E.h2 = osc('sine', E.hg);
    }
    return E;
  }
  function regle(X, E, rpm, th, wear, dt, k = 1) {
    if (E.v.en) return regleE(X, E, rpm, th, wear, dt);
    const v = E.v,
      to = (p, x, q = 0.05) => p.setTargetAtTime(x, X.currentTime, q * k),
      rs = Math.max(2.4, rpm / 60),
      jit = 1 + (Math.random() - 0.5) * 0.03 * (1 + wear * 3) * (0.6 + v.rough * 2.4) * (rpm < 2500 ? 1.4 : 1),
      x = Math.log(rs / BASES[0]) / Math.log(BASES[1] / BASES[0]),
      y = Math.log(rs / BASES[1]) / Math.log(BASES[2] / BASES[1]),
      W = [1 - cl(x, 0, 1), cl(x, 0, 1) * (1 - cl(y, 0, 1)), cl(y, 0, 1)],
      dort = v.dort && th < 0.4 && rpm > 1300 ? 1 : 0;
    E.bs.forEach((b, i) => {
      for (const s of b.L) to(s.playbackRate, (rs / b.base) * jit, 0.03);
      const w = Math.sqrt(W[i]);
      to(b.a, w * (1 - dort), 0.06);
      if (b.h) to(b.h, w * dort, 0.06);
      to(b.c, w, 0.06);
    });
    const hau = v.lev == 2 && rpm > v.r * 0.62 ? 1 : v.lev == 1 ? cl((rpm / v.r - 0.5) * 0.6, 0, 0.3) : 0;
    to(E.F, v.cut * (0.55 + th * 1.4) * (1 + hau * 0.45) + rpm * 0.1, 0.07);
    to(E.g.gain, rpm > 100 ? (0.075 + th * 0.11) * v.gain * (1 + hau * 0.12) : 0, 0.05);
    to(E.W, v.sat * (0.55 + th * 0.7), 0.08);
    to(E.met, (0.85 + 0.75 * cl(rpm / 6000, 0, 1)) * v.meca * (1.5 - th * 0.5) * (1 + wear * 1.6), 0.08);
    to(E.iF, (300 + rpm * 0.22) * v.admF, 0.05);
    to(E.ig, (th * 0.35 * v.adm + 0.02 * v.adm) * (1 + hau * 0.5) + wear * 0.3, 0.08);
    const q = cl(rpm / v.r, 0, 1.1);
    if (v.tu) {
      if (v.kb == 1) {
        E.tb = q;
        to(E.s1, rs * 11);
        to(E.s2, rs * 22);
        to(E.sF, 500 + rs * 26);
        to(E.sg.gain, 0.16 * q * (0.35 + th) * Math.sqrt(v.tu));
      } else {
        const but = th * cl((q - (v.kb == 2 ? 0.12 : v.kb == 3 ? 0.35 : 0.25)) * 2, 0, 1);
        E.tb += (but - E.tb) * Math.min(1, dt * (but > E.tb ? (v.kb == 2 ? 3 : 1.6) : 2.4));
        const f = 1500 + E.tb * (v.kb == 2 ? 6200 : v.kb == 3 ? 6800 : 4900);
        to(E.s1, f);
        if (E.s2) to(E.s2, f * 1.06);
        to(E.sF, f * 0.7);
        to(E.sg.gain, 0.2 * E.tb * E.tb * Math.sqrt(v.tu) * (v.kr ? (v.kr == 2 ? 0.5 : 0.7) : 1));
      }
    }
    to(E.t1, rs * 6.5 * v.transF);
    to(E.tF, 700 + rs * 9 * v.transF);
    to(E.tg.gain, (v.trans * 5.6 + v.pompe * 8) * (0.25 + 0.75 * q));
    if (v.fan) {
      const f = v.fanB == 1 ? 90 + rs * 15 : v.fanB ? 60 + rs * 7 : 410;
      to(E.f1, f);
      to(E.f2, f * 2.02);
      to(E.fg.gain, v.fan * (v.fanB == 1 ? 0.2 + 0.8 * q : v.fanB ? 0.3 + 0.7 * q : 1));
    }
    if (v.hy) {
      {
        const m9 = [1, 1.45, 0.8, 1.12][v.hm];
        to(E.h1, (180 + rs * 21) * m9);
        to(E.h2, (360 + rs * 43) * m9 * (v.hm == 1 ? 1.5 : 1));
      }
      to(E.hg.gain, 0.05 * v.hy * th * (1 - q * 0.5));
    }
    if (E.th - th > 0.35 * dt * 12 && E.tb > 0.45 && v.tu && v.kb != 1 && !E.po) {
      E.po = 0.5;
      return 'soup';
    }
    E.po = Math.max(0, (E.po || 0) - dt);
    E.th += (th - E.th) * Math.min(1, dt * 12);
    if (th < 0.12 && q > 0.5 && v.ouvert && Math.random() < dt * (5 + v.late * 7) * v.ouvert) return 'pet';
  }
  function engine(type, rpm, th, kn, wear, dt, set) {
    if (!X) return;
    if (!eng || eType != type || eng.set !== set || (eng.nx -= dt) < 0) {
      const k = type + JSON.stringify(set || {});
      if (!eng || eng.k != k) {
        if (eng) {
          const o = eng;
          to(o.g.gain, 0, 0.02);
          setTimeout(() => {
            for (const s of o.N)
              try {
                s.stop();
              } catch {}
            o.g.disconnect();
          }, 160);
        }
        eng = monte(X, out, voix(type, set), noiseB);
        eng.k = k;
      }
      eType = type;
      eng.set = set;
      eng.nx = 0.4;
    }
    const ev = regle(X, eng, rpm, th, wear, dt);
    if (ev == 'soup') {
      burst(2600, 0.16, 0.28, 0.8, 'highpass');
      burst(900, 0.08, 0.2, 2);
    } else if (ev == 'pet') {
      burst(rnd(220, 420), 0.5, 0.07, 0.8, 'lowpass');
      burst(1300, 0.14, 0.03, 0.8);
    }
    if (kn > 0.08) {
      ping -= dt;
      if (ping < 0) {
        tone(rnd(2300, 3200), 0.05 + kn * 0.1, 0.035, 'square');
        ping = rnd(0.03, 0.1) / Math.sqrt(kn);
      }
    }
  }
  /* rendu hors temps réel, pour mesurer */
  function rendu(type, set, rpm, th, sec = 1.2) {
    const n = 32000,
      O = new OfflineAudioContext(1, (n * sec) | 0, n),
      b = O.createBuffer(1, n * 2, n),
      d = b.getChannelData(0);
    let q = 0;
    for (let i = 0; i < d.length; i++) {
      const w = ((i * 7919 + ((i * i) % 104729)) % 20011) / 10005 - 1;
      q = q * 0.97 + w * 0.03;
      d[i] = w * 0.5 + q * 3;
    }
    const E = monte(O, O.destination, voix(type, set), b);
    E.tb = 1;
    const R0 = Math.random;
    Math.random = () => 0.5;
    try {
      regle(O, E, rpm, th, 0, 0, 0.01);
    } finally {
      Math.random = R0;
    }
    return O.startRendering().then((r) => r.getChannelData(0));
  }
  function stop() {
    if (eng && X) to(eng.g.gain, 0, 0.06);
  }
  let GV = 1;
  function tone(f, v = 0.15, l = 0.08, type = 'triangle', f2 = f * 0.55, at = 0) {
    if (!X || !on) return;
    v *= GV;
    const t = X.currentTime + at,
      o = X.createOscillator(),
      g = X.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0008, t + l);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + l + 0.02);
  }
  function burst(f, v, l, q = 1, type = 'bandpass', at = 0) {
    if (!X || !on) return;
    v *= GV;
    const t = X.currentTime + at,
      s = X.createBufferSource(),
      F = X.createBiquadFilter(),
      g = X.createGain();
    s.buffer = noiseB;
    F.type = type;
    F.frequency.value = f;
    F.Q.value = q;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + l);
    s.connect(F).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + l + 0.02);
  }
  const metal = (f, v, l, at = 0) => {
    for (const [m, a] of [
      [1, 1],
      [2.76, 0.5],
      [5.4, 0.28],
      [8.9, 0.12],
    ])
      tone(f * m, v * a, l / Math.sqrt(m), 'sine', f * m * 0.995, at);
  };
  const FX = {
    wash: () => {
      for (let i = 0; i < 9; i++) burst(rnd(2600, 4800), 0.12, 0.2, 0.7, 'highpass', i * 0.1);
    },
    tick: () => tone(1500, 0.012, 0.016),
    nos: () => {
      for (let i = 0; i < 5; i++) burst(0.22, 5200 - i * 500, 0.16, i * 0.09);
    },
    sonne: () => {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 9; i++) {
          metal(i % 2 ? 1320 : 1580, 0.05, 0.07, j * 0.5 + i * 0.04);
        }
    },
    step: () => burst(rnd(260, 420), 0.07, 0.05, 0.8, 'lowpass'),
    tap: () => tone(620, 0.05, 0.03),
    clunk: () => {
      metal(rnd(210, 290), 0.16, 0.16);
      burst(1400, 0.14, 0.05, 0.8);
    },
    mount: () => {
      FX.clunk();
      for (let i = 0; i < 5; i++) burst(3300, 0.09, 0.018, 4, 'bandpass', 0.12 + i * 0.045);
    },
    done: () => {
      metal(392, 0.1, 0.5);
      metal(587, 0.1, 0.6, 0.12);
    },
    coin: () => {
      metal(1480, 0.07, 0.25);
      metal(1960, 0.07, 0.4, 0.08);
    },
    forge: () => {
      burst(500, 0.3, 0.25, 0.7);
      metal(150, 0.25, 0.3);
      for (let i = 0; i < 3; i++) metal(rnd(480, 560), 0.15, 0.2, 0.28 + i * 0.2);
    },
    bad: () => {
      tone(190, 0.16, 0.22, 'sawtooth', 120);
    },
    paper: () => {
      burst(4200, 0.12, 0.09, 0.7, 'highpass');
      burst(2600, 0.08, 0.12, 0.7, 'bandpass', 0.06);
    },
    crash: () => {
      burst(300, 0.6, 0.5, 0.6, 'lowpass');
      metal(170, 0.35, 0.6);
      metal(1240, 0.2, 0.4, 0.03);
      metal(2100, 0.12, 0.5, 0.1);
    },
    skid: () => burst(1500, 0.1, 0.12, 5),
    gear: () => {
      burst(900, 0.1, 0.05);
      tone(150, 0.1, 0.06);
    },
    hammer: () => {
      for (let i = 0; i < 3; i++) {
        metal(rnd(700, 900), 0.12, 0.12, i * 0.28);
        burst(1900, 0.2, 0.04, 1, 'bandpass', i * 0.28);
      }
    },
    truck: () => {
      burst(520, 0.2, 0.9, 0.6);
      burst(1500, 0.1, 0.5, 1, 'bandpass', 0.5);
    },
    horn: () => {
      tone(440, 0.1, 0.5, 'square', 438);
      tone(554, 0.08, 0.5, 'square', 552);
    },
    press: () => {
      burst(420, 0.32, 0.16, 0.8);
      metal(310, 0.12, 0.2);
    },
    lathe: () => burst(2400, 0.05, 0.5, 7),
    cast: () => burst(700, 0.09, 0.6, 0.7),
    weld: () => {
      for (let i = 0; i < 5; i++) burst(5200, 0.05, 0.04, 2, 'bandpass', i * 0.07);
    },
    saw: () => tone(330, 0.05, 0.3, 'sawtooth', 270),
    beep: (i) => tone(i ? 880 : 440, 0.12, i ? 0.5 : 0.16, 'square', i ? 880 : 440),
  };
  /* niveaux mesurés puis ramenés chacun à sa place : les gestes discrets, les événements nets */
  const LV = {
      'tap': 5.56,
      'tick': 14,
      'clunk': 2.09,
      'mount': 2.09,
      'done': 0.74,
      'coin': 1.4,
      'forge': 0.72,
      'bad': 3.31,
      'paper': 3.47,
      'crash': 1.24,
      'skid': 14,
      'gear': 14,
      'press': 1.45,
      'lathe': 14,
      'cast': 3.02,
      'weld': 10.0,
      'wash': 1.12,
      'hammer': 0.62,
      'truck': 1.32,
      'beep': 1.16,
    },
    fx = (k, a) => {
      GV = LV[k] || 1;
      FX[k]?.(a);
      GV = 1;
    };
  function setPlace(p) {
    place = p;
    if (!X) return;
    to(amb.hum.g, p == 'usine' ? 0.13 : p == 'garage' ? 0.07 : 0);
    to(amb.mains.g, p == 'usine' ? 0.03 : p == 'garage' ? 0.008 : 0);
    to(amb.belt.g, 0);
    to(amb.wind.g, p == 'route' ? 0.02 : 0);
    to(amb.road.g, 0);
    if (p != 'route') to(amb.rain.g, 0);
  }
  function drive(v, grass, slip) {
    if (!X) return;
    const k = Math.min(1, v / 26);
    to(amb.wind.g, 0.015 + k * k * 0.3, 0.15);
    to(amb.wind.f, 420 + v * 34, 0.2);
    to(amb.road.g, (grass ? 0.5 : 0.16) * Math.min(1, v / 14), 0.08);
    if (slip && Math.random() < 0.3) FX.skid();
  }
  const rain = (r) => X && to(amb.rain.g, r * 0.16, 0.6);
  const belts = (n) => X && to(amb.belt.g, Math.min(0.1, n * 0.003));
  /* radio du garage : cordes pincées, tirées au hasard dans une grille d'accords */
  function pluck(f, v, at) {
    const n = X.sampleRate,
      N = Math.round(n / f),
      L = Math.floor(n * 1.5),
      b = X.createBuffer(1, L, n),
      d = b.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    for (let i = N + 1; i < L; i++) d[i] = (d[i - N] + d[i - N - 1]) * 0.4975;
    const s = X.createBufferSource(),
      F = X.createBiquadFilter(),
      g = X.createGain();
    s.buffer = b;
    F.type = 'bandpass';
    F.frequency.value = 900;
    F.Q.value = 0.5;
    g.gain.value = v;
    s.connect(F).connect(g).connect(out);
    s.start(at);
  }
  const CH = [
      [110, 164.8, 220, 261.6, 329.6],
      [146.8, 220, 293.7, 349.2, 440],
      [98, 146.8, 196, 246.9, 392],
      [130.8, 196, 261.6, 329.6, 392],
      [87.3, 130.8, 174.6, 220, 349.2],
      [82.4, 123.5, 164.8, 207.7, 329.6],
    ],
    SEQ = [0, 0, 1, 1, 4, 5, 0, 5, 3, 2, 4, 0, 1, 5, 0, 0];
  function tick() {
    if (!X || !on) return;
    const t = X.currentTime;
    if (radioOn && place != 'route') {
      if (nextNote < t) nextNote = t + 0.1;
      while (nextNote < t + 0.25) {
        const c = CH[SEQ[(bar >> 3) % 16]],
          b = bar % 8;
        if (b == 0) pluck(c[0], 0.5, nextNote);
        if (b == 4) pluck(c[1], 0.35, nextNote);
        if (b % 2 == 0 ? Math.random() < 0.85 : Math.random() < 0.45)
          pluck(c[2 + ((Math.random() * 3) | 0)] * (Math.random() < 0.12 ? 2 : 1), rnd(0.14, 0.28), nextNote + (b % 2 ? 0.035 : 0));
        bar++;
        nextNote += 0.235;
      }
    }
    if (place == 'route' && t > nextBird) {
      nextBird = t + rnd(1.5, 6);
      const f = rnd(2300, 4200),
        n = (2 + Math.random() * 4) | 0;
      for (let i = 0; i < n; i++) tone(f * rnd(0.9, 1.15), 0.018, 0.09, 'sine', f * rnd(0.8, 1.3), i * 0.13);
    }
  }
  return {
    pause(h) {
      if (X) h ? X.suspend() : X.resume();
    },
    init,
    engine,
    rendu,
    voix,
    stop,
    fx,
    setPlace,
    rain,
    drive,
    belts,
    tick,
    tone,
    get on() {
      return on;
    },
    set(v) {
      on = v;
      if (X) to(out.gain, v ? 0.9 : 0, 0.05);
    },
    radio(v) {
      radioOn = v;
    },
    get radioOn() {
      return radioOn;
    },
  };
})();
