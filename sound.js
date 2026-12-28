/* Tous les sons sont calculés, aucun fichier audio. */
const Snd = (() => {
  let X = null, out, on = true, radioOn = false, eng = null, eType = '', place = '', amb = {}, ping = 0, nextNote = 0, bar = 0, nextBird = 0, noiseB = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function init() {
    if (X) { if (X.state == 'suspended') X.resume(); return; }
    try {
      X = new (window.AudioContext || window.webkitAudioContext)(); const c = X.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; out = X.createGain(); out.gain.value = on ? .9 : 0; out.connect(c).connect(X.destination);
      const n = X.sampleRate; noiseB = X.createBuffer(1, n * 2, n); const d = noiseB.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 3; }
      for (const [k, f, t, q] of [['hum', 110, 'lowpass', 1], ['wind', 620, 'bandpass', .6], ['road', 260, 'lowpass', .7], ['belt', 380, 'bandpass', 2.5], ['rain', 3200, 'highpass', .5]]) { const s = X.createBufferSource(), F = X.createBiquadFilter(), g = X.createGain(); s.buffer = noiseB; s.loop = true; s.playbackRate.value = rnd(.8, 1.1); F.type = t; F.frequency.value = f; F.Q.value = q; g.gain.value = 0; s.connect(F).connect(g).connect(out); s.start(); amb[k] = { g: g.gain, f: F.frequency }; }
      const o = X.createOscillator(), og = X.createGain(); o.type = 'sawtooth'; o.frequency.value = 50; og.gain.value = 0; const of = X.createBiquadFilter(); of.type = 'lowpass'; of.frequency.value = 160; o.connect(of).connect(og).connect(out); o.start(); amb.mains = { g: og.gain };
      setPlace(place || 'garage');
    } catch { X = null; }
  }
  const to = (p, v, k = .25) => p.setTargetAtTime(v, X.currentTime, k);
  /* moteur : huit explosions inégales, échappement résonant, souffle d'admission */
  const VOICE = Sim.TT({ velo: [96, 62, 880, 20], mob: [118, 56, 1050, 20], moto: [74, 40, 640, 22], auto: [58, 30, 420, 34] }, '1');
  for (const [t, a, b, c] of [['trac', 44, 21, 330], ['cam', 40, 19, 300], ['bus', 43, 20, 320], ['util', 54, 28, 380], ['sup', 80, 42, 900], ['mono', 92, 50, 1300], ['tond', 104, 50, 700], ['quad', 82, 44, 760], ['scoot', 112, 54, 900]]) VOICE[t] = [a, b, c, VOICE[t][3]];
  function engine(type, rpm, th, kn, wear, dt, set) {
    if (!X) return;
    const cr = Sim.crank(set || {}), ek = type + cr.fire.join() + cr.cyc; if (!eng || eType != ek) {
      if (eng) { try { eng.s.stop(); eng.i.stop(); } catch { } eng.g.disconnect(); }
      eType = ek; const [f0, dec, cut, base] = VOICE[type], n = X.sampleRate, L = Math.floor(n * 8 / base), b = X.createBuffer(1, L, n), d = b.getChannelData(0);
      /* huit tours de vilebrequin : une explosion par cylindre, à l'angle exact où ce moteur allume */
      const F9 = []; for (let c = 0; c < Math.round(16 * Math.PI / cr.cyc); c++) for (const f of cr.fire) F9.push((c * cr.cyc + f % cr.cyc) / (16 * Math.PI)); const dn = dec * (1 + Math.max(0, F9.length - 8) * .02);
      for (const q of F9) { const o = Math.floor(q * L), g = .78 + Math.random() * .4, len = Math.min(L, Math.floor(n * 5 / dn)); let lp = 0; for (let i = 0; i < len; i++) { const t = i / n; lp += ((Math.random() * 2 - 1) - lp) * .22; const fade = Math.min(1, (len - i) / 90, i / 12 + .2); d[(o + i) % L] += g * fade * (Math.sin(t * 6.283 * f0 * Math.exp(-t * 11)) * Math.exp(-t * dn) + .45 * Math.sin(t * 6.283 * f0 * 2.7) * Math.exp(-t * dn * 1.7) + lp * .8 * Math.exp(-t * dn * 1.5)); } }
      { let m = 0, e = 0; for (let i = 0; i < L; i++) { m = Math.max(m, Math.abs(d[i])); e += d[i] * d[i]; } const k = Math.min(1.7 / m, .42 / Math.sqrt(e / L)); for (let i = 0; i < L; i++) d[i] *= k; }
      const s = X.createBufferSource(), sh = X.createWaveShaper(), F = X.createBiquadFilter(), P = X.createBiquadFilter(), g = X.createGain(), cv = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.2); } sh.curve = cv; s.buffer = b; s.loop = true; F.type = 'lowpass'; F.frequency.value = cut * 1.6; P.type = 'peaking'; P.frequency.value = f0 * 2.4; P.gain.value = 7; P.Q.value = 1.4; g.gain.value = 0; s.connect(sh).connect(P).connect(F).connect(g).connect(out); { const Z = X.createWaveShaper(), Y = X.createBiquadFilter(), W = X.createGain(), c2 = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c2[i] = Math.tanh(x * 7) * (x > 0 ? 1 : .7) - x * .3; } Z.curve = c2; Y.type = 'bandpass'; Y.frequency.value = Sim.tt({ velo: 1250, mob: 1400, moto: 900, auto: 720 }, type, '1'); Y.Q.value = .55; W.gain.value = 1.5; s.connect(Z).connect(Y).connect(W).connect(g); } s.start();
      const i = X.createBufferSource(), iF = X.createBiquadFilter(), ig = X.createGain(); i.buffer = noiseB; i.loop = true; iF.type = 'bandpass'; iF.Q.value = 3; ig.gain.value = 0; i.connect(iF).connect(ig).connect(g); i.start(); eng = { s, F, g, i, iF: iF.frequency, ig: ig.gain, cut, base };
    }
    const r = Math.max(.15, rpm / 60 / eng.base * (Sim.car(type) ? 1 : 1)); to(eng.s.playbackRate, r * (1 + (Math.random() - .5) * .03 * (1 + wear * 3)), .03); to(eng.F.frequency, eng.cut * (.55 + th * 1.4) + rpm * .1, .07); to(eng.g.gain, rpm > 100 ? .075 + th * .11 : 0, .05); to(eng.iF, 300 + rpm * .22, .05); to(eng.ig, th * .35 + wear * .3, .08);
    if (kn > .08) { ping -= dt; if (ping < 0) { tone(rnd(2300, 3200), .05 + kn * .1, .035, 'square'); ping = rnd(.03, .1) / Math.sqrt(kn); } }
  }
  function stop() { if (eng && X) to(eng.g.gain, 0, .06); }
  let GV = 1; function tone(f, v = .15, l = .08, type = 'triangle', f2 = f * .55, at = 0) { if (!X || !on) return; v *= GV; const t = X.currentTime + at, o = X.createOscillator(), g = X.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g).connect(out); o.start(t); o.stop(t + l + .02); }
  function burst(f, v, l, q = 1, type = 'bandpass', at = 0) { if (!X || !on) return; v *= GV; const t = X.currentTime + at, s = X.createBufferSource(), F = X.createBiquadFilter(), g = X.createGain(); s.buffer = noiseB; F.type = type; F.frequency.value = f; F.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(F).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + l + .02); }
  const metal = (f, v, l, at = 0) => { for (const [m, a] of [[1, 1], [2.76, .5], [5.4, .28], [8.9, .12]]) tone(f * m, v * a, l / Math.sqrt(m), 'sine', f * m * .995, at); };
  const FX = {
    wash: () => { for (let i = 0; i < 9; i++) burst(rnd(2600, 4800), .12, .2, .7, 'highpass', i * .1); },
    tick: () => tone(1500, .012, .016),
    nos: () => { for (let i = 0; i < 5; i++) burst(.22, 5200 - i * 500, .16, i * .09); }, sonne: () => { for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { metal(i % 2 ? 1320 : 1580, .05, .07, j * .5 + i * .04); } }, step: () => burst(rnd(260, 420), .07, .05, .8, 'lowpass'), tap: () => tone(620, .05, .03), clunk: () => { metal(rnd(210, 290), .16, .16); burst(1400, .14, .05, .8); }, mount: () => { FX.clunk(); for (let i = 0; i < 5; i++) burst(3300, .09, .018, 4, 'bandpass', .12 + i * .045); }, done: () => { metal(392, .1, .5); metal(587, .1, .6, .12); }, coin: () => { metal(1480, .07, .25); metal(1960, .07, .4, .08); }, forge: () => { burst(500, .3, .25, .7); metal(150, .25, .3); for (let i = 0; i < 3; i++) metal(rnd(480, 560), .15, .2, .28 + i * .2); }, bad: () => { tone(190, .16, .22, 'sawtooth', 120); }, paper: () => { burst(4200, .12, .09, .7, 'highpass'); burst(2600, .08, .12, .7, 'bandpass', .06); }, crash: () => { burst(300, .6, .5, .6, 'lowpass'); metal(170, .35, .6); metal(1240, .2, .4, .03); metal(2100, .12, .5, .1); },
    skid: () => burst(1500, .1, .12, 5), gear: () => { burst(900, .1, .05); tone(150, .1, .06); }, hammer: () => { for (let i = 0; i < 3; i++) { metal(rnd(700, 900), .12, .12, i * .28); burst(1900, .2, .04, 1, 'bandpass', i * .28); } }, truck: () => { burst(520, .2, .9, .6); burst(1500, .1, .5, 1, 'bandpass', .5); }, horn: () => { tone(440, .1, .5, 'square', 438); tone(554, .08, .5, 'square', 552); }, press: () => { burst(420, .32, .16, .8); metal(310, .12, .2); }, lathe: () => burst(2400, .05, .5, 7), cast: () => burst(700, .09, .6, .7), weld: () => { for (let i = 0; i < 5; i++) burst(5200, .05, .04, 2, 'bandpass', i * .07); }, saw: () => tone(330, .05, .3, 'sawtooth', 270), beep: i => tone(i ? 880 : 440, .12, i ? .5 : .16, 'square', i ? 880 : 440),
  };
  /* niveaux mesurés puis ramenés chacun à sa place : les gestes discrets, les événements nets */
  const LV = {"tap": 5.56, "tick": 14, "clunk": 2.09, "mount": 2.09, "done": 0.74, "coin": 1.4, "forge": 0.72, "bad": 3.31, "paper": 3.47, "crash": 1.24, "skid": 14, "gear": 14, "press": 1.45, "lathe": 14, "cast": 3.02, "weld": 10.0, "wash": 1.12, "hammer": 0.62, "truck": 1.32, "beep": 1.16}, fx = (k, a) => { GV = LV[k] || 1; FX[k]?.(a); GV = 1; };
  function setPlace(p) { place = p; if (!X) return; to(amb.hum.g, p == 'usine' ? .13 : p == 'garage' ? .07 : 0); to(amb.mains.g, p == 'usine' ? .03 : p == 'garage' ? .008 : 0); to(amb.belt.g, 0); to(amb.wind.g, p == 'route' ? .02 : 0); to(amb.road.g, 0); if (p != 'route') to(amb.rain.g, 0); }
  function drive(v, grass, slip) { if (!X) return; const k = Math.min(1, v / 26); to(amb.wind.g, .015 + k * k * .3, .15); to(amb.wind.f, 420 + v * 34, .2); to(amb.road.g, (grass ? .5 : .16) * Math.min(1, v / 14), .08); if (slip && Math.random() < .3) FX.skid(); }
  const rain = r => X && to(amb.rain.g, r * .16, .6);
  const belts = n => X && to(amb.belt.g, Math.min(.1, n * .003));
  /* radio du garage : cordes pincées, tirées au hasard dans une grille d'accords */
  function pluck(f, v, at) { const n = X.sampleRate, N = Math.round(n / f), L = Math.floor(n * 1.5), b = X.createBuffer(1, L, n), d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1); for (let i = N + 1; i < L; i++) d[i] = (d[i - N] + d[i - N - 1]) * .4975; const s = X.createBufferSource(), F = X.createBiquadFilter(), g = X.createGain(); s.buffer = b; F.type = 'bandpass'; F.frequency.value = 900; F.Q.value = .5; g.gain.value = v; s.connect(F).connect(g).connect(out); s.start(at); }
  const CH = [[110, 164.8, 220, 261.6, 329.6], [146.8, 220, 293.7, 349.2, 440], [98, 146.8, 196, 246.9, 392], [130.8, 196, 261.6, 329.6, 392], [87.3, 130.8, 174.6, 220, 349.2], [82.4, 123.5, 164.8, 207.7, 329.6]], SEQ = [0, 0, 1, 1, 4, 5, 0, 5, 3, 2, 4, 0, 1, 5, 0, 0];
  function tick() {
    if (!X || !on) return; const t = X.currentTime;
    if (radioOn && place != 'route') { if (nextNote < t) nextNote = t + .1; while (nextNote < t + .25) { const c = CH[SEQ[(bar >> 3) % 16]], b = bar % 8; if (b == 0) pluck(c[0] , .5, nextNote); if (b == 4) pluck(c[1], .35, nextNote); if (b % 2 == 0 ? Math.random() < .85 : Math.random() < .45) pluck(c[2 + (Math.random() * 3 | 0)] * (Math.random() < .12 ? 2 : 1), rnd(.14, .28), nextNote + (b % 2 ? .035 : 0)); bar++; nextNote += .235; } }
    if (place == 'route' && t > nextBird) { nextBird = t + rnd(1.5, 6); const f = rnd(2300, 4200), n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) tone(f * rnd(.9, 1.15), .018, .09, 'sine', f * rnd(.8, 1.3), i * .13); }
  }
  return { pause(h) { if (X) h ? X.suspend() : X.resume(); }, init, engine, stop, fx, setPlace, rain, drive, belts, tick, tone, get on() { return on; }, set(v) { on = v; if (X) to(out.gain, v ? .9 : 0, .05); }, radio(v) { radioOn = v; }, get radioOn() { return radioOn; } };
})();
