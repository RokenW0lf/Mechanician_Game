/* Les threads du jeu : la page garde l'écran, le toucher et la conduite.
   Deux ateliers de calcul font les simulations d'essai et d'usure, un troisième fabrique les véhicules et moteurs en 3D.
   Si le navigateur refuse, ou si un atelier tombe, tout repasse par la page, en petites tranches. */
const Threads = (() => {
  /* ce qui tourne dans l'atelier ; ce texte part tel quel dans le Worker */
  const CORE = `
  const F3 = { position: 1, quaternion: 1, scale: 1, rotation: 1, up: 1, parent: 1, children: 1, matrix: 1, matrixWorld: 1, modelViewMatrix: 1, normalMatrix: 1, layers: 1, animations: 1, geometry: 1, material: 1, uuid: 1, id: 1, type: 1, list: 1 };
  function emballe(root, copie) {
    const ids = new Map(), N = [], T = new Set(), base = new THREE.Group(); root.traverse(o => ids.set(o, ids.size));
    const val = v => { if (v == null || typeof v != 'object') { if (typeof v == 'function') throw Error('fonction'); return v; } if (v.isObject3D) { if (!ids.has(v)) throw Error('hors du modèle'); return { $o: ids.get(v) }; } if (v.isVector3) return { $v: [v.x, v.y, v.z] }; if (v.isMatrix4) return { $m: [...v.elements] }; if (Array.isArray(v)) return v.map(val); if (Object.getPrototypeOf(v) !== Object.prototype) throw Error('type inconnu'); const o = {}; for (const k in v) o[k] = val(v[k]); return o; };
    root.traverse(o => { if (o.isInstancedMesh) throw Error('instances'); const e = {}; for (const k of Object.keys(o)) if (!F3[k] && (!(k in base) || o[k] !== base[k])) if (k != 'isMesh' && (typeof o[k] != 'function' || (k == 'tk' && (e.tk9 = 1), 0))) e[k] = val(o[k]);
      const n = { a: o === root ? -1 : ids.get(o.parent), p: o.position.toArray(), q: o.quaternion.toArray(), s: o.scale.toArray(), e };
      if (o.isMesh) { const g = o.geometry; g.computeBoundingSphere(); n.m = o.userData.r; n.b = [...g.boundingSphere.center.toArray(), g.boundingSphere.radius]; n.g = Object.entries(g.attributes).map(([k, a]) => { const t = copie ? a.array.slice() : a.array; T.add(t.buffer); return [k, a.itemSize, t]; }); if (g.index) throw Error('index'); if (n.m == null) throw Error('matière'); }
      N.push(n); }); return [N, [...T]]; }
  self.onmessage = e => { const { id, k, a } = e.data; try {
    if (k == 'sim') return postMessage({ id, r: Sim.use(...a) });
    if (k == 'veh') { const q = World.fabrique(...a); if (q.d) { const { T, fin, ...r } = q; if (r.sub) r.sub = r.sub.map(g => { if (!g) return null; const [N, t] = emballe(g); T.push(...t); return N; }); postMessage({ id, r }, T); fin?.(); return; } const [N, T] = emballe(q.o, q.copie); q.fin?.(); return postMessage({ id, r: N }, T); }
    if (k == 'png') { const [w, h, px] = a, G = self.GM9 ??= Uint8Array.from({ length: 256 }, (_, i) => 255 * Math.pow(i / 255, 1 / 2.2)), c = new OffscreenCanvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) { let s = (h - 1 - y) * w * 4, t = y * w * 4; for (let i = 0; i < w; i++, s += 4, t += 4) { d[t] = G[px[s]]; d[t + 1] = G[px[s + 1]]; d[t + 2] = G[px[s + 2]]; d[t + 3] = px[s + 3]; } } x.putImageData(im, 0, 0); c.convertToBlob({ type: 'image/png' }).then(b => postMessage({ id, r: new FileReaderSync().readAsDataURL(b) })).catch(() => postMessage({ id, r: null })); return; }
    const g = new THREE.Group(), o = k == 'peau' ? World.peauF(...a) : k == 'rem' ? World.stored(...a) : World.bake(World.engine(g, new THREE.Matrix4().fromArray(a[1]), a[0])), [N, T] = emballe(o); postMessage({ id, r: N }, T);
  } catch (x) { postMessage({ id, ko: String(x) }); } };
  postMessage({ pret: 1 });`;
  /* un atelier n'a pas de page : les textures dessinées au canvas n'y servent à rien */
  const FAUX = `self.window = self; self.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (t, k) => k == 'createImageData' || k == 'getImageData' ? (w, h) => ({ data: { set() {}, length: 0 } }) : t[k] ?? (() => ({ addColorStop() {} })), set: (t, k, v) => (t[k] = v, true) }) }) };`;
  const src = (n) => {
    const d = document.querySelector(`script[data-f="${n}"]`);
    if (d) return d.textContent + '\n';
    const s = [...document.scripts].find((s) => s.src.split('?')[0].endsWith('/' + n));
    if (!s) throw Error(n);
    return `importScripts(${JSON.stringify(s.src)});\n`;
  };
  const st = { sim: 0, geo: 0, n: 0, fait: 0, ms: 0, pose: 0, posem: 0, ko: '' },
    W = [];
  let nid = 0;
  function ouvre(kind, files) {
    try {
      const u = URL.createObjectURL(new Blob([(kind == 'geo' ? FAUX : '') + files.map(src).join('') + CORE], { type: 'text/javascript' })),
        w = { w: new Worker(u), kind, q: new Map(), on: false };
      const mort = (x) => {
        if (w.mort) return;
        w.mort = 1;
        w.on = false;
        st.ko = String(x?.message || x || 'refus');
        W.splice(W.indexOf(w), 1);
        st[kind] = W.filter((v) => v.kind == kind && v.on).length;
        try {
          w.w.terminate();
        } catch {}
        for (const j of w.q.values()) j.cb(null);
        w.q.clear();
      };
      w.w.onerror = (e) => {
        e.preventDefault?.();
        mort(e);
      };
      w.w.onmessageerror = mort;
      w.mort = 0;
      W.push(w);
      w.w.onmessage = ({ data: d }) => {
        if (d.pret) {
          w.on = true;
          st[kind]++;
          URL.revokeObjectURL(u);
          return;
        }
        const j = w.q.get(d.id);
        if (!j) return;
        w.q.delete(d.id);
        st.fait++;
        st.ms += performance.now() - j.t;
        if (d.ko) {
          console.warn('atelier', d.ko);
          if (kind == 'geo' && !/fonction/.test(d.ko)) mort(d.ko);
          else st.doux = d.ko;
        }
        const t = performance.now();
        j.cb(d.ko ? null : d.r);
        st.pose += performance.now() - t;
        st.posem = Math.max(st.posem, performance.now() - t);
      };
    } catch (x) {
      st.ko = String(x);
    }
  }
  const envoie = (kind, a, cb, k = kind) => {
    let b = null;
    for (const w of W) if (w.kind == kind && w.on && (!b || w.q.size < b.q.size)) b = w;
    if (!b) return false;
    const id = ++nid;
    try {
      b.w.postMessage({ id, k, a });
    } catch (x) {
      st.ko = String(x);
      return false;
    }
    b.q.set(id, { cb, t: performance.now() });
    return true;
  };
  /* remonte l'objet 3D : les points arrivent tout prêts, il ne reste qu'à poser les matières de la page */
  function deballe(N) {
    const O = N.map((n) => (n.m == null ? new THREE.Group() : new THREE.Mesh(new THREE.BufferGeometry(), World.mats[n.m])));
    const val = (v) =>
      v == null || typeof v != 'object'
        ? v
        : v.$o != null
          ? O[v.$o]
          : v.$v
            ? new THREE.Vector3(...v.$v)
            : v.$m
              ? new THREE.Matrix4().fromArray(v.$m)
              : Array.isArray(v)
                ? v.map(val)
                : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)]));
    N.forEach((n, i) => {
      const o = O[i];
      o.position.fromArray(n.p);
      o.quaternion.fromArray(n.q);
      o.scale.fromArray(n.s);
      for (const k in n.e) o[k] = val(n.e[k]);
      if (n.g) {
        for (const [k, s, a] of n.g) o.geometry.setAttribute(k, new THREE.BufferAttribute(a, s));
        o.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(n.b[0], n.b[1], n.b[2]), n.b[3]);
      }
      if (n.a >= 0) O[n.a].add(o);
    });
    if (O[0].mo9) O[0].O9 = O;
    return O[0];
  }
  /* une demande par canal : si le doigt va plus vite que l'atelier, seule la dernière valeur est fabriquée */
  const CH = new Map();
  function build(ch, k, a, cb) {
    if (!st.geo) return false;
    const c = CH.get(ch);
    if (c) {
      c.next = [k, a, cb];
      return true;
    }
    const q = { next: null };
    CH.set(ch, q);
    const ok = envoie(
      'geo',
      typeof a == 'function' ? a() : a,
      (r) => {
        CH.delete(ch);
        const n = q.next;
        if (r?.sub) r.sub = r.sub.map((q) => q && deballe(q));
        cb(r && (r.d ? r : deballe(r)));
        if (n && !build(ch, ...n)) n[2](null);
      },
      k,
    );
    if (!ok) CH.delete(ch);
    return ok;
  }
  function start() {
    if (st.go || typeof Worker == 'undefined') return;
    st.go = 1;
    const c = navigator.hardwareConcurrency || 4;
    for (let i = 0; i < (c > 3 ? 2 : 1); i++) ouvre('sim', ['sim.js']);
    if (c > 1) ouvre('geo', ['three.min.js', 'sim.js', 'carrosserie.js', 'creation.js', 'world.js']);
  }
  /* toute simulation demandée par « yield* Sim.useG » part dans un atelier ; sinon elle continue ici, en tranches */
  const G0 = Sim.useG;
  Sim.useG = function* (...a) {
    if (st.sim) {
      const r = yield { sim: a };
      if (r) return r;
    }
    return yield* G0(...a);
  };
  return {
    start,
    build,
    png: (a, cb) => typeof OffscreenCanvas != 'undefined' && envoie('geo', a, cb, 'png'),
    sim: (a, cb) => envoie('sim', a, cb),
    st,
    get on() {
      return st.sim + st.geo;
    },
    stop() {
      for (const w of [...W]) {
        w.on = false;
        w.w.terminate();
      }
      W.length = 0;
      st.sim = st.geo = 0;
    },
    W,
  };
})();
