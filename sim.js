/* Simulation commune à tous les véhicules. Aucune « bonne valeur » n'est écrite :
   couple, chaleur, adhérence, traînée et usure sont calculés, et l'usage décide. */
const Sim = (() => {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  /* m = masse à vide avec pilote, cx = traînée (N par (m/s)²), R = rayon de roue, vd = vitesse prudente en descente */
  /* modèles de pièces : [nom, ce que ça change, savoir à dépenser pour le mettre au point (0 : acquis), effets].
     g force, pk régime du pic, wd largeur de plage, m kilos, ht refroidissement, kn marge avant cliquetis, wp wk wb wh usure piston, vilebrequin, bougie, transmission, fr rendement, vib vibrations, co consommation, cold gêne à froid, cut coupure de boîte */
  const MOD = {
    kh: [['À chambre plate', 'La plus simple. Aucun défaut marqué, aucun talent non plus.', 0, {}], ['Hémisphérique', 'Respire fort à haut régime. Plus lourde, et elle garde la chaleur.', 0, { g: 1.05, pk: .03, m: .9, ht: .95 }], ['Haute à ailettes', 'Reste fraîche dans les cols. Du poids en hauteur, et des démarrages froids plus longs.', 0, { ht: 1.13, m: 1.3, cold: 1.25 }], ['En toit', 'Très vive en haut, creuse en bas.', 12, { g: 1.06, pk: .05, wd: .92 }], ['À chasse', 'Repousse le cliquetis : tu peux comprimer davantage. Le piston chauffe plus.', 18, { kn: .75, ht: .95, wp: 1.15 }]],
    kc: [['Ailettes carrées', 'Le cylindre de tout le monde.', 0, {}], ['Ailettes rondes', 'Plus léger, un peu moins bien refroidi.', 0, { m: -.8, ht: .94 }], ['En soleil', 'De grandes ailettes debout. Très frais, plus lourd, long à chauffer.', 0, { ht: 1.14, m: 1.4, cold: 1.2 }], ['À chemise acier', 'Le piston dure longtemps. Lourd, et la chaleur sort mal.', 10, { wp: .72, ht: .93, m: 1 }], ['Revêtu', 'Léger et glissant. Déteste le cliquetis.', 22, { wp: .85, g: 1.015, m: -.5, kn: -.35 }]],
    kp: [['Plat', 'Neutre et solide.', 0, {}], ['Bombé', 'Pousse plus, mais cliquette plus tôt.', 0, { g: 1.035, kn: -.4 }], ['Creux', 'Tolère un mauvais réglage, au prix d\'un peu de force.', 0, { g: .975, kn: .5 }], ['À jupe courte', 'Glisse mieux et monte plus haut. Il bat dans le cylindre et s\'use.', 14, { fr: 1.02, pk: .03, wp: 1.3 }], ['À segments larges', 'Étanche et endurant, il frotte davantage.', 9, { wp: .72, fr: .98 }]],
    kk: [['Assemblé', 'Trois morceaux emmanchés. Ça fait le travail.', 0, {}], ['À volants pleins', 'Tourne rond et tire à bas régime. Lourd, monte lentement.', 0, { wd: 1.1, pk: -.05, m: 2, vib: .88 }], ['Ajouré', 'Léger et vif. Il vibre plus et fatigue.', 0, { pk: .05, wd: .94, m: -1.1, wk: 1.25, vib: 1.05 }], ['Forgé d\'un bloc', 'Très solide, plus lourd, plus dur à lancer à froid.', 20, { wk: .68, m: 1.1, cold: 1.15 }], ['Équilibré', 'Des masses rapportées avalent les vibrations. Perd un peu de nervosité.', 26, { vib: .76, m: .7, g: .985 }]],
    ki: [['À filtre rond', 'Simple et propre.', 0, {}], ['Cornet ouvert', 'Aucun filtre : plus d\'air en haut, et la poussière use le piston.', 0, { g: 1.035, pk: .05, wd: .95, wp: 1.3 }], ['Pipe longue', 'Remplit bien à bas régime, s\'essouffle en haut.', 0, { g: 1.02, pk: -.07 }], ['Double corps', 'Beaucoup d\'air partout. Boit et pèse.', 16, { g: 1.06, co: 1.12, m: .8 }], ['Boîte à air', 'Protège le moteur, l\'étouffe un peu.', 8, { wp: .74, g: .975, m: .6 }]],
    ke: [['Petit silencieux', 'Discret, sans surprise.', 0, {}], ['Tube droit', 'Léger et bruyant. Un peu plus de force, un peu plus de soif.', 0, { g: 1.025, pk: .03, m: -.9, co: 1.04 }], ['Grand silencieux', 'Coupleux et sobre. Il est lourd et bride le haut.', 0, { pk: -.05, wd: 1.05, g: .985, co: .95, m: 1.4 }], ['Mégaphone', 'Une vraie claque en haut du compte-tours, rien en dessous.', 14, { g: 1.06, pk: .07, wd: .88 }], ['Relevé', 'Passe loin de la boue et de l\'eau, dégage la chaleur. Du poids en hauteur.', 9, { ht: 1.05, m: .7, g: .99 }]],
    ko: [['Moyenne', 'Un indice passe-partout.', 0, {}], ['Froide', 'Évacue la chaleur et retarde le cliquetis. S\'encrasse si le moteur ne chauffe pas.', 0, { kn: .4, wb: 1.35, cold: 1.2 }], ['Chaude', 'Démarre bien et reste propre. Cliquette plus tôt.', 0, { kn: -.4, wb: .7, cold: .75 }], ['À pointe fine', 'Dure très longtemps. Fragile au cliquetis.', 12, { wb: .4, kn: -.15 }]],
    ka: [['Volant magnétique', 'Sans batterie, léger. Étincelle faible à froid.', 0, {}], ['Batterie et bobine', 'Démarre au quart de tour. Du poids en plus.', 0, { cold: .65, m: 1.6 }], ['Double allumage', 'Deux bougies par cylindre : brûle mieux, cliquette moins. Deux fois plus de bougies à user.', 15, { kn: .55, g: 1.015, wb: 1.5, m: .6 }], ['À masselottes', 'L\'avance suit le régime : plage plus large. Mécanique délicate.', 12, { wd: 1.07, wk: 1.08 }], ['Électronique', 'Précis et sobre. Craint la chaleur.', 28, { co: .94, wb: .7, ht: .97 }]],
    kg: [['Chaîne', 'Bon rendement, à surveiller.', 0, {}], ['Courroie', 'Silencieuse et légère. Elle patine un peu.', 0, { fr: .98, wh: .7, m: -.5 }], ['Chaîne fine', 'De course : presque aucune perte, elle s\'use vite.', 0, { fr: 1.018, wh: 1.7, m: -.4 }], ['Chaîne à joints', 'Graissée à vie, un peu plus dure à entraîner.', 10, { fr: .988, wh: .5, m: .3 }], ['Arbre et cardan', 'Presque inusable. Lourd, et il mange de la force.', 24, { fr: .945, wh: .2, m: 3.5 }]],
    kl: [['Lisse', 'Un carter simple.', 0, {}], ['Nervuré', 'Refroidit l\'huile, pèse un peu.', 0, { ht: 1.05, m: .8 }], ['Ajouré', 'Allégé au maximum. Il plie, et le vilebrequin le sent.', 0, { m: -1.5, wk: 1.18 }], ['Grande réserve d\'huile', 'Tout baigne, tout dure. Lourd et long à chauffer.', 9, { wp: .88, wk: .86, m: 1.9, cold: 1.2 }], ['Carter sec', 'L\'huile est dans un bidon à part : frais et sûr en haut régime. Lourd.', 24, { ht: 1.06, wk: .84, m: 1.5 }]],
    kx: [['À baladeurs', 'Les pignons glissent. Une petite coupure à chaque passage.', 0, {}], ['À crabots', 'Passe en un éclair, et casse ses dents.', 0, { cut: .14, wh: 1.35 }], ['Synchronisée', 'Douce avec la mécanique, plus lente.', 0, { cut: .38, wh: .72, m: .9 }], ['À poulies', 'Ne coupe jamais la force. La courroie en perd en route.', 18, { cut: 0, fr: .94, m: 1.2 }]],
  };
  const MK = Object.keys(MOD), XC = new Map(), XS = ['pk', 'm', 'kn'];
  const fx = s => { let h = 0; for (const k of MK) h = h * 5 + (s[k] | 0); let x = XC.get(h); if (!x) { x = { g: 1, pk: 0, wd: 1, m: 0, ht: 1, kn: 0, wp: 1, wk: 1, wb: 1, wh: 1, fr: 1, vib: 1, co: 1, cold: 1, cut: .28 }; for (const k of MK) { const q = (MOD[k][s[k] | 0] || MOD[k][0])[3]; for (const i in q) i == 'cut' ? x.cut = q.cut : XS.includes(i) ? x[i] += q[i] : x[i] *= q[i]; } if (XC.size > 400) XC.clear(); XC.set(h, x); } return x; };
  const TYPES = {
    velo: { n: 'Vélo à moteur', m: 116, cx: .33, R: .33, vd: 11, wl: 1, va: 10, rng: { cy: [1, 2, 1], g: [8, 24, .5] }, def: { cc: 49, c: 7, r: 4500, f: 4, n: 1, e: 1.5, g: 13, d: 4, z: 3, y: 0 } },
    mob: { n: 'Mobylette', m: 134, cx: .34, R: .28, vd: 14, wl: .8, va: 12, rng: { cy: [1, 2, 1], cc: [49, 125, 1], n: [1, 4, 1], g: [6, 24, .5] }, def: { cc: 65, c: 7, r: 5000, f: 4, n: 2, e: 1.5, g: 11, d: 4, z: 4, y: 0 } },
    moto: { n: 'Moto', m: 182, cx: .37, R: .31, vd: 21, wl: .55, va: 17, rng: { cy: [1, 6, 1], cc: [125, 500, 5], n: [2, 5, 1], g: [4, 14, .25] }, def: { cc: 200, c: 7.5, r: 5500, f: 5, n: 4, e: 1.4, g: 8, d: 4, z: 5, y: 2 } },
    auto: { n: 'Voiture', m: 470, cx: .5, R: .29, vd: 25, wl: .36, va: 22, rng: { cc: [350, 1600, 10], n: [3, 5, 1], g: [3.5, 14, .25] }, def: { cc: 650, c: 7.5, r: 5000, f: 5, n: 4, e: 1.45, g: 6.5, d: 5, z: 5, y: 0, gr: .5, th: .9, p: [.72, .86, 1.32, 1.36, .9, .84, .62] } },
  };
  const RANGE = { cc: [49, 49, 1], c: [5, 11, .1], r: [3000, 8000, 100], f: [1, 10, 1], n: [1, 5, 1], e: [1.2, 1.9, .05], g: [8, 24, .5], d: [1, 10, .5], z: [1, 10, 1], a: [.1, 1.4, .05], q: [0, 8, .5], si: [2, 20, .5], y: [0, 10, 1], mb: [0, 2, 1], mf: [0, 2, 1], mc: [0, 2, 1], ep: [.8, 3, .1], su: [1, 8, .5], nc: [10, 90, 5], re: [22, 62, 2], sp: [1, 10, .5], am: [1, 10, .5], lw: [1, 10, 1], jp: [.02, .12, .005], tw: [0, 1, 1], hy: [0, 10, 1], ar: [0, 1, 1], po: [2, 4, 2], cy: [1, 8, 1], tu: [0, 1.2, .1], lg: [1.3, 1.74, .02], wf: [0, 10, 1], wr: [0, 10, 1], mt: [0, 2, 1], ph: [0, 2, 1], ja: [0, 2, 1], ds: [0, 3, 1], dt: [0, 2, 1], ca: [0, 2, 1], ro: [0, 1, 1], al: [0, 1, 1], cf: [0, 3, 1], av: [0, 10, 1], bi: [0, 2, 1], zm: [0, 2, 1], tr: [0, 2, 1], wi: [0, 10, 1], cb: [0, 1, 1], gd: [0, 10, 1], rv: [0, 10, 1], se: [0, 10, 1], fo: [0, 10, 1], qu: [0, 10, 1], dl: [0, 10, 1], df: [0, 2, 1], il: [0, 8, 1], ...Object.fromEntries(MK.map(k => [k, [0, MOD[k].length - 1, 1]])), gr: [.1, 1, .05], th: [.5, 1.8, .1] };
  /* matières et pièces : les valeurs de départ sont neutres, un ancien véhicule garde son comportement */
  const MAT = { a: .4, q: 3, si: 8, mb: 1, mf: 0, mc: 0, ep: 1.6, re: 40, sp: 4, am: 4, lw: 4, jp: .05, tw: 0, hy: 0, ar: 0, po: 2, cy: 1, tu: 0, lg: 1.48, wf: 3, wr: 3, mt: 1, ph: 0, ja: 0, ds: 0, dt: 0, ca: 0, ro: 0, al: 0, cf: 0, av: 5, bi: 0, zm: 0, tr: 1, wi: 0, cb: 0, dl: 5, df: 0, gd: 5, rv: 5, se: 5, fo: 5, qu: 5, il: 0, kh: 0, kc: 0, kp: 0, kk: 0, ki: 0, ke: 0, ko: 0, ka: 0, kg: 0, kl: 0, kx: 0 };
  /* chaque technique déplace le caractère du moteur : pic de couple, largeur, force, frottements */
  const DS = [[.62, .42, 1], [.655, .43, 1.06], [.7, .42, 1.12], [.75, .4, 1.19]], WL = [.5, .3, .2], SL = [.72, .55, .3], GL = [.42, .55, .74];
  const char = s => { const t2 = s.dt | 0, X = fx(s), d = DS[t2 ? 0 : s.ds | 0], di = s.ca == 1; return { pk: d[0] + [0, .1, .17][t2] - (di ? .19 : 0) + X.pk, wd: d[1] * [1, .7, .92][t2] * (s.al ? 1.05 : 1) * (di ? .92 : 1) * X.wd, g: X.g * d[2] * [1, 1.38, 1.26][t2] * (di ? .98 * clamp((s.c - 5.5) / 4.5, .3, 1) : s.ca == 2 ? 1.03 : 1) * (1 + .013 * ((s.av ?? 5) - 5)) }; };
  /* adhérence restante sous la pluie et sur la neige, selon la sculpture du pneu */
  const grip = (s, wet, sn = 0) => (1 - WL[s.tr ?? 1] * wet) * (1 - SL[s.tr ?? 1] * sn);
  const hard = (su, nc) => +(.6 * su + .049 * nc).toFixed(2), black = (d, su) => clamp(Math.round((d - .6 * su) / .049), 10, 100); // dureté du caoutchouc selon soufre et noir de carbone
  const FM = { velo: 14, mob: 26, moto: 48, auto: 150 }, RHO = [1, .68, .5], comp = re => ({ m: 1 + (re - 40) * .013, k: clamp(1.05 - ((re - 44) / 20) ** 2 * .75, .25, 1.05) });
  const range = (t, k) => TYPES[t].rng[k] || RANGE[k];
  const full = (t, s) => { const o = { ...TYPES[t].def, ...MAT, ...s, p: s?.p ? [...s.p] : TYPES[t].def.p ? [...TYPES[t].def.p] : undefined }; if (o.su === undefined) { o.su = clamp(o.d * .75, 1, 8); o.nc = black(o.d, o.su); } return o; };
  const fresh = () => ({ p: 0, k: 0, b: 0, h: 0, t: 0, s: 0 }); // piston, vilebrequin, bougie, chaîne/transmission, pneus, structure
  const start = () => ({ sn: 0, Tb: 20, sp: 0, wet: 0, fuel: 0, bat: 1, T: 20, rpm: 0, knock: 0, F: 0, gear: 0, cut: 0 });
  /* carrosserie : traînée et masse déduites de la silhouette dessinée */
  function body(s) {
    const p = s.p; if (!p) return { cx: 1, m: 0 };
    const H = Math.max(...p), ws = (p[3] - p[4]) / .57, tail = Math.max(0, p[2] - p[1]) / .55, nose = Math.max(0, p[6] - .45), bump = Math.abs(p[5] - (p[4] + p[6]) / 2);
    const Cd = .27 + .11 * clamp(ws - .35, 0, 2) + .1 * clamp(tail - .45, 0, 2) + .16 * nose + .12 * bump + .09 * s.gr + .0035 * (s.wf - 3) + .0025 * (s.wr - 3) + (s.mt === 0 ? .045 : s.mt === 2 ? -.012 : 0) + (H - p[0] > .55 ? .05 : 0);
    const area = 1.42 * (s.lg / 1.48) * (H - .22) * .9 * (1 + .006 * (s.wf + s.wr - 6)), len = p.reduce((a, y) => a + y, 0) / 7;
    return { cx: .6 * Cd * area, Cd, area, m: s.th * (75 + len * 90) * (.55 + .45 * s.lg / 1.48) * (1 + .008 * (s.wf + s.wr - 6)) };
  }
  function prep(t, s, load = 0) { // constantes d'un véhicule, calculées une fois par charge
    const L0 = load; if (s._t === t && s._l === load) return s._k; const V = TYPES[t], K = s.cc / 49, b = body(s), cp = comp(s.re ?? 40), mf = s.mf | 0, mc = s.mc | 0, rf = RHO[mf] * (mf == 2 ? cp.m : 1), rc = RHO[mc] * (mc == 2 ? cp.m : 1), sf = [1, .74, 1.05 * cp.k][mf], sc = [1, .72, .95 * cp.k][mc], sz = V.m / 130;
    const X = fx(s), k0 = Math.min(1.6, K ** .3), k = { V, K, X, R: V.R, m0: V.m + X.m * k0 + s.f * .9 * K ** .55 + (K - 1) * 2.2 + (s.n - 1) * 1.6 * K ** .35 + s.z * .5 * sz + s.y * 1.1 * rc + b.m * rc - (t == 'velo' ? 1.5 : 0) + (s.mb === 0 ? s.cc * .026 : 0) + FM[t] * (s.ep / 1.6 * rf - 1) + (s.lw - 4) * .6 * sz + (s.tw ? V.m * .08 : 0) + s.hy * 9 + (s.cy - 1) * (1.6 + s.cc * .011) + s.tu * (3 + s.cc * .006) + [0, 1.2, 2.4, 4.2][s.dt ? 0 : s.ds] * K ** .4 - (s.dt ? 1.6 * K ** .5 : 0) + (s.ca == 1 ? 4 + s.cc * .035 : 0) + (s.ro ? 3 + 2.6 * K ** .45 - s.f * .5 * K ** .55 : 0) + (s.al ? 1.8 : 0) + (s.cy > 1 ? [0, 1.1, 1.9, 1.5][s.cf] * s.cy : 0) - (s.bi ? [0, .5, .9][s.bi] * K ** .5 : 0) + (s.zm == 1 ? s.z * .22 * sz : s.zm == 2 ? -s.z * .25 * sz : 0) + s.wi * .5 * sz - (s.mb === 2 ? s.cc * .006 : 0) - (s.cb ? 22 : 0),
      cx: (t == 'auto' ? b.cx * (s.cb ? 1.13 : 1) : V.cx * (1 - .032 * s.y + .0008 * s.y * s.y)) * (s.ro ? 1.035 : 1) + s.wi * (t == 'auto' ? .0032 : .0021), dn: s.wi * (t == 'auto' ? .085 : .026), air: t == 'auto' ? .45 + s.gr * 1.1 : 1 - .035 * s.y, ref: 110 * V.m / 120 * (t == 'auto' ? 1.5 : t == 'moto' ? 1.7 : 1),
      tk: (s.lg / 1.48) ** .5, mu: 1.12 - .055 * s.d + .022 * (s.lw - 4) + [.07, 0, -.1][s.tr] + (s.cf == 2 && s.cy > 1 ? .02 : 0) + (s.il || 0) * .0025, roll: [-.0008, 0, .0032][s.tr] + .0165 - .0011 * s.d + .0006 * (s.lw - 4) + Math.max(0, s.nc - 60) * .00006, sf, sc, vib: X.vib * (s.dt == 2 ? .5 : 1) * s.cy ** -.4 * (s.cy > 1 ? [1, .92, .8, .85][s.cf] : 1) * (s.ca == 1 ? 1.12 : 1), kf: X.wk * [1, 1.1, .66][s.bi], kr: [3.2, 2.5, 1.9][s.bi], tim: X.wh * [1, 1.08, 1.2, 1.42][s.dt ? 0 : s.ds], fr: 1 - .03 * (s.cy - 1), tl: .6 + .37 * s.tw, eff: (.85 - .045 * s.tw) * X.fr, tw: (45 / Math.max(10, s.nc)) ** .4 * (4 / s.lw) ** .35 * (1 + Math.max(0, s.su - 5) * .1), hf: X.ht * (1 + (s.il || 0) * .009) * (s.dt == 2 ? .9 : 1) * (s.mb === 0 ? .84 : s.mb === 2 ? 1.1 : 1) * (s.cy > 1 ? [1, .93, 1.1, .96][s.cf] : 1), pf: X.wp * (1 + (s.il || 0) * .022) * (s.mb === 0 ? .76 : s.mb === 2 ? 1.5 : 1) * [1, 1.6, 1.45][s.dt] * (s.ca == 1 ? .72 : 1), H: 20 + s.a * 45 + s.q * 6 };
    k.sw = (s.cb ? 1.35 : 1) * (t == 'auto' ? 1 + (s.dl - 5) * .045 : 1); if (t != 'auto') { const gd = s.gd - 5, rv = s.rv - 5, se = s.se - 5, fo = s.fo - 5, qu = s.qu - 5; k.m0 += (rv * .55 + qu * .35) * sz; k.cx *= 1 + gd * .016 + se * .009 - Math.max(0, qu) * .004; k.mu *= 1 - Math.abs(se) * .004 + (se > 0 ? se * .006 : 0); k.sw *= 1 + Math.max(0, fo) * .035 + Math.max(0, qu) * .02; k.ag = 1 - fo * .035 + gd * .02; k.st = 1 + fo * .05 - gd * .015; k.cf = 1 + gd * .03 + rv * .01 - Math.abs(se) * .02; load *= 1 - qu * .025; } k.sway = 0; if (t != 'velo') { // suspension : talonne si trop molle pour le poids, sautille si trop dure, tangue si mal amortie
      const q = (k.m0 + load) / (V.m * 1.16 + (t == 'auto' ? 130 : 10)) * 4 / s.sp, z = s.am / (2 * Math.sqrt(s.sp)), bot = Math.max(0, q - 1.35), hop = Math.max(0, .72 - q), osc = Math.max(0, .65 - z), dm = Math.max(0, z - 1.6); k.mu *= Math.max(.45, 1 - .22 * bot - .28 * hop - .32 * osc - .12 * dm); k.sw *= 1 + 1.5 * bot + .9 * hop + .8 * osc; k.mu *= t == 'auto' ? k.tk : 1; k.sway = osc; k.bot = bot; k.hop = hop; }
    Object.defineProperty(s, '_l', { value: L0, enumerable: false, writable: true }); Object.defineProperty(s, '_t', { value: t, enumerable: false, writable: true }); Object.defineProperty(s, '_k', { value: k, enumerable: false, writable: true }); return k;
  }
  const boost = (s, rpm) => s.tu ? s.tu * clamp((rpm / s.r - .32) / .3, 0, 1) : 0;
  function torque(s, w, rpm, sp = boost(s, rpm)) {
    const top = 3.3 * s.cc / 49 * (1 - s.c ** -.3) / (1 - 7 ** -.3) * (1 - .28 * w.p) * (1 - .1 * w.b), Q = char(s), x = (rpm - Q.pk * s.r) / (Q.wd * s.r);
    return top * Q.g * (1 - .03 * ((s.cy || 1) - 1)) * (1 + .6 * sp) * Math.exp(-x * x) * clamp((1.08 * s.r - rpm) / (.08 * s.r), 0, 1);
  }
  const ratio = (s, i) => s.g * s.e ** (s.n - 1 - i);
  const broken = w => w.p >= 1 ? 'p' : w.k >= 1 ? 'k' : w.h >= 1 ? 'h' : w.t >= 1 ? 't' : w.s >= 1 ? 's' : null;
  const PED = { velo: 75, mob: 55, moto: 0, auto: 0 };

  function step(t, s, w, e, v, slope, load, th, brake, dt, grass) {
    const k = prep(t, s, load), m = k.m0 + load, dead = !!broken(w), G = 9.81;
    if (s.n > 1 && !dead) { // boîte : cherche le rapport qui pousse le plus, avec une coupure à chaque passage
      e.cut = Math.max(0, e.cut - dt); if (!e.cut) { const f = i => { const r = Math.max(v * ratio(s, i) / k.R * 9.549, 2000); return torque(s, w, r) * ratio(s, i); }; const here = f(e.gear) * 1.06; if (e.gear < s.n - 1 && (f(e.gear + 1) > here || v * ratio(s, e.gear) / k.R * 9.549 > s.r * (th ? 1.04 : .6))) { e.gear++; e.cut = k.X.cut; } else if (e.gear > 0 && f(e.gear - 1) > here) { e.gear--; e.cut = k.X.cut; } }
    }
    const rat = ratio(s, s.n > 1 ? e.gear : 0), wheel = v * rat / k.R * 9.549;
    e.rpm = dead ? 0 : Math.max(wheel, 1200 + 1000 * th);
    const bo = boost(s, e.rpm) * th; e.sp += (bo - e.sp) * Math.min(1, dt * (bo > e.sp ? 1.6 : 5)); let q0 = dead ? 0 : torque(s, w, e.rpm, e.sp) * th;
    if (e.T < 95) q0 *= 1 - k.X.cold * (s.al ? .08 : s.ca == 2 ? .36 : .2) * (95 - e.T) / 75;
    if (e.T > 215) q0 *= clamp(1 - (e.T - 215) / 90, .35, 1);
    const kn = s.c * (1 + .24 * e.sp) * (1 + (e.T - 140) / 420) * th * (1.08 - .16 * e.rpm / s.r) * (1 + .02 * (s.av - 5)) - (s.ca == 2 ? 1.7 : 0) - (s.ro ? .25 : 0) - k.X.kn;
    e.knock = dead || s.ca == 1 ? 0 : clamp((kn - 9.2) / 1.2, 0, 1); q0 *= 1 - .18 * e.knock; if (e.cut > .02) q0 *= .1;
    if (s.jp > .05) q0 *= 1 - (s.jp - .05) * 2.4; let F = q0 * rat * k.eff / k.R; e.el = 0;
    if (s.hy > 0 && !dead) { const cap = s.hy * 430; if (th > .1 && e.bat > .02 && (v < 14 || slope > .03)) { const Pw = s.hy * 1500; const Fe = Math.min(Pw / Math.max(3, v), s.hy * 130); F += Fe; e.bat -= Fe * v * dt / 1000 / cap; e.el = 1; } else if ((brake || th < .05 || slope < -.02) && v > 2) e.bat = Math.min(1, e.bat + m * Math.min(2.2, brake ? 2.2 : .5) * v * dt * .6 / 1000 / cap); else e.bat = Math.min(1, e.bat + .8 * dt / cap); }
    const gw = grip(s, e.wet, e.sn), lim = k.mu * (m * G + k.dn * v * v) * k.tl * (grass ? GL[s.tr] : 1) * gw; e.slip = F > lim; if (e.slip) F = lim;
    const P = q0 * e.rpm / 9549 / k.K, q = dead ? 0 : P * 1.1 * (s.ca ? [1, .8, .88][s.ca] : 1) * (s.dt ? 1.12 : 1) * (1 + Math.max(0, 5 - s.av) * .035) * (1 + (s.c - 7) * .05) + .25 * e.rpm / 5000 + .5 * e.knock, h = (s.ro ? (e.T < 92 ? .3 : e.T < 150 ? .85 : 1.75) : .3 + s.f * .12) * (1 + .06 * (s.cy - 1)) * (.35 + v / k.V.va) / 100 * k.air * k.hf;
    e.T = Math.max(20, e.T + (q - h * (e.T - 20)) / .3 * dt);
    const ped = PED[t]; if (ped && v < 4 && th > 0) F += Math.min(ped, ped * 1.45 / Math.max(.8, v)); e.F = F;
    // freins : ils chauffent, et trop chauds ils ne mordent plus
    e.fade = s.zm == 2 ? clamp(.55 + (e.Tb - 20) / 330, .55, 1.15) * clamp(1 - (e.Tb - 760) / 400, .4, 1) : clamp(1 - (e.Tb - (s.zm ? 370 : 330)) / 320, .3, 1); const bk = brake ? m * Math.min((1.6 + s.z * .75) * (130 / m) ** .22 * e.fade, (k.mu * G + k.dn * v * v / m) * .85 * (grass ? GL[s.tr] * .91 : 1) * gw) : 0;
    e.Tb = Math.max(20, e.Tb + (bk * v / (m * (1.1 + s.z * .32)) * .7 - (e.Tb - 20) * (.012 + v * .0011) * (s.zm == 1 ? 1.75 : 1)) * dt);
    e.fuel += (P * k.K / (.17 + .012 * s.c) * (1 + .1 * e.sp) + .12 * k.K ** .5 * e.rpm / 2000) * [1, .6, 1.36][s.ca] * [1, 1.5, 1.34][s.dt] * k.X.co * (s.al ? .87 : 1) * dt / 32000;  // litres
    const res = m * G * (Math.sin(Math.atan(slope)) + (grass ? .09 : k.roll)) + k.cx * v * v + bk + (th < .05 && !dead ? 18 * k.K ** .6 : 0);
    v = Math.max(0, v + (F - res) / m * dt); if (!brake && th > 0) v = Math.max(v, t == 'auto' ? .9 : 1.3);
    const km = v * dt / 1000 * k.V.wl;
    if (!dead) {
      const ts = 195 + (s.si - 8) * 3.2 + (s.jp - .05) * 650, over = Math.max(0, e.T - ts) / 22, cold = Math.max(0, 100 - e.T) / 20, hh = k.H / 56, x = e.rpm / 6500;
      w.p += km * k.pf * (.0007 * (1 + Math.max(0, s.jp - .065) * 26) * (1 + over * over) * (1 + Math.max(0, 5 - s.si) * .3) + .0009 * cold + .03 * e.knock * (s.si / 8) ** 1.5) + (e.T > 262 + (s.si - 8) * 2 ? .06 * dt : 0);
      w.k += km * k.vib * k.kf * .0010 * (e.rpm / 4600 * k.vib ** .3) ** k.kr * (1 + .5 * e.sp) * (.65 / hh + .35 * hh ** 3 * x * x * 2) / .825;
      w.b += km * k.X.wb * (.0008 + .0012 * cold * k.X.cold + .001 * over); w.h += km * .0009 * (Math.max(0, F) / k.ref) ** 2 * (1 + (s.n - 1) * .1) * k.tim;
      w.t += km * k.tw * [1.3, 1, 1.15][s.tr] * .0021 / s.d * (m / 130) ** .25 * (1 + (e.slip ? 6 : 0)) * (1 + (v / 25) ** 2 * .5);
      w.s += km * k.sw * (grass ? 2.2 : 1) * (t == 'auto' ? .00045 * (.9 / s.th) ** 2.6 / k.sc * (1 + (v / 30) ** 2) * (m / 700) * (.6 + .4 * (1.6 / s.ep) ** 2.2 / k.sf) : .00018 * (1.6 / s.ep) ** 2.6 / k.sf * (m / k.V.m) ** 2);
      for (const i in w) w[i] = Math.min(1, w[i]);
    }
    return v;
  }
  /* une simulation de centaines de kilomètres se découpe en petits morceaux pour ne jamais bloquer l'image */
  function use(...a) { const g = useG(...a); let q; do q = g.next(); while (!q.done); return q.value; }
  function* useG(t, s, w0, route, load, km, wx) {
    s = { ...s }; const w = { ...fresh(), ...w0 }, e = Object.assign(start(), wx), dt = .5, vd = TYPES[t].vd; let v = 0, d = 0, i = 0, left = route[0][1], day = 0, hv = 0, skip = 0;
    const o = { flat: 0, hill: 99, Tmax: 0, knock: 0, cold: 0, n: 0 };
    while (d < km * 1000 && !broken(w) && o.n < 3e6) {
      const sl = route[i][0], gr = !!route[i][2], down = sl < -.02; v = step(t, s, w, e, v, sl, load, down && v > vd ? 0 : 1, down && v > vd * 1.27, dt, gr);
      const x = v * dt; d += x; left -= x; day += x; o.n++; if (!(o.n & 511)) yield; if (e.T > o.Tmax) o.Tmax = e.T; if (e.knock > .1) o.knock++; if (e.T < 100 && day > 1500) o.cold++;
      if (sl === 0 && v > o.flat) o.flat = v; if (sl > .03) hv = v;
      if (left <= 0) { if (sl > .03 && d < 40000 && !skip) o.hill = Math.min(o.hill, hv); i = (i + 1) % route.length; left = route[i][1]; if (route[i][3]) v = 0; if (!i) skip = 0; }
      if (day > 14000) { day = 0; e.Tb = 20; e.T = 20; v = 0; e.gear = 0; skip = 1; }
    }
    o.km = d / 1000; o.conso = e.fuel / Math.max(1, o.km) * 100; o.w = w; o.broken = broken(w); o.flat *= 3.6; o.hill = o.hill > 90 ? 0 : o.hill * 3.6; o.knock /= o.n; o.cold /= o.n; return o;
  }
  const ROUTE = { mixte: [[0, 1200], [.08, 350], [0, 500], [-.06, 450], [0, 900]], plat: [[0, 3000], [.02, 300], [0, 2500], [-.02, 300]], cote: [[0, 500], [.08, 500], [.03, 300], [-.07, 650]], chemin: [[0, 400, 1], [.21, 160, 1], [0, 300], [-.12, 220, 1]], ville: [[0, 450, 0, 1], [.05, 220, 0, 1], [0, 380, 0, 1], [-.05, 220, 0, 1]], col: [[0, 900], [.09, 1400], [0, 300], [-.08, 1500]], nationale: [[0, 6000], [.04, 500], [0, 4000], [-.04, 500]] };
  return { MOD, MK, fx, char, grip, boost, hard, black, comp, TYPES, RANGE, range, full, fresh, start, body, prep, torque, ratio, step, broken, use, useG, ROUTE, clamp };
})();
if (typeof module !== 'undefined') module.exports = Sim;
