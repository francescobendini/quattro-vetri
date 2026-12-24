/* Tutti i suoni sono generati dal telefono: nessun file da scaricare. */
const Sound = (() => {
  let ac, master, verb, current = null, muted = false, noiseBuf, brownBuf;
  const R = (a, b) => a + Math.random() * (b - a);

  function noise(brown) {
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0);
    let l = 0, pk = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      d[i] = brown ? (l = (l + 0.02 * w) / 1.02) * 3.5 : w;
      pk = Math.max(pk, Math.abs(d[i]));
    }
    // giunta morbida per il loop
    const n = 4000;
    for (let i = 0; i < n; i++) { const k = i / n; d[d.length - n + i] = d[d.length - n + i] * (1 - k) + d[i] * k; }
    return b;
  }
  function setup(ctx) {
    ac = ctx;
    const comp = ac.createDynamicsCompressor();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.9;
    master.connect(comp).connect(ac.destination);
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = ac.createConvolver(); verb.buffer = ir;
    const vg = ac.createGain(); vg.gain.value = 0.5; verb.connect(vg).connect(master);
    noiseBuf = noise(false); brownBuf = noise(true);
  }
  function start() {
    // iPhone: suona anche con l'interruttore laterale su silenzioso
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; setup(new C()); }
    ac.resume();
  }
  function bed(out, buf, type, f, q, g) {
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gn = ac.createGain(); gn.gain.value = g;
    s.connect(fl).connect(gn).connect(out); s.start();
    return { s, fl, gn };
  }
  function tone(out, t, dur, f0, f1, g, type = 'sine', a = 0.006) {
    const o = ac.createOscillator(), e = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e).connect(out); o.start(t); o.stop(t + dur + 0.02);
  }

  // Quattro cantori con voci diverse; restituisce le durate per muovere i becchi
  const songs = [
    (o, t) => { const f = R(3600, 4000), n = 9 + (Math.random() * 6 | 0); for (let i = 0; i < n; i++) tone(o, t + i * .075, .06, f * 1.3, f * .92, .13); return n * .075; },
    (o, t) => { const f = R(2500, 2800); [[1, 1.06], [1.26, 1.2], [1.05, .94], [1.5, 1.3]].forEach((p, i) => tone(o, t + i * .19, .17, f * p[0], f * p[1], .15, 'sine', .03)); return .76; },
    (o, t) => { const f = R(4300, 4900); for (let i = 0; i < 4; i++) { tone(o, t + i * .24, .1, f, f * 1.12, .1); tone(o, t + i * .24 + .11, .1, f * .76, f * .74, .11); } return .96; },
    (o, t) => { let x = t; for (let i = 0; i < 7; i++) { const f = R(2300, 4800), d = R(.05, .16); tone(o, x, d, f, f * R(.7, 1.4), .12, 'sine', .012); x += d + .025; } return x - t; }
  ];
  function sing(i, out, t) {
    out = out || (current && current.g); if (!ac || !out) return 0;
    const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    if (p.pan) p.pan.value = [-.6, .45, -.1, .7][i];
    const wet = ac.createGain(); wet.gain.value = .28;
    p.connect(out); p.connect(wet).connect(verb);
    return songs[i](p, t || ac.currentTime + .02);
  }

  // colpo grave con armonici udibili anche dall'altoparlante del telefono
  function thump(out, g, f = 95) { const t = ac.currentTime + .01; tone(out, t, .24, f, f * .45, g, 'sine', .004); tone(out, t, .13, f * 2.4, f * 1.1, g * .5, 'triangle', .003); }
  function boom() { if (!ac || !current) return; const o = current.g, t = ac.currentTime + .01; tone(o, t, 1.8, 120, 38, .5, 'sine', .006); tone(o, t, 1.1, 262, 82, .2, 'triangle', .006); tone(verb, t, 1.4, 196, 98, .3, 'triangle', .01); }
  // salita di tensione di `s` secondi, poi silenzio
  function riser(s) {
    if (!ac || !current) return; const o = current.g, t = ac.currentTime + .01, e = ac.createGain(), f = ac.createBiquadFilter(), n = ac.createBufferSource();
    e.gain.setValueAtTime(.001, t); e.gain.exponentialRampToValueAtTime(.3, t + s); e.gain.linearRampToValueAtTime(0, t + s + .06); e.connect(o); e.connect(verb);
    n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(4200, t + s); n.connect(f).connect(e); n.start(t); n.stop(t + s + .1);
    [220, 233.1, 329.6].forEach(q => { const w = ac.createOscillator(), wg = ac.createGain(); w.type = 'triangle'; w.frequency.setValueAtTime(q, t); w.frequency.exponentialRampToValueAtTime(q * 2, t + s); wg.gain.value = .3; w.connect(wg).connect(e); w.start(t); w.stop(t + s + .1); });
  }

  const scenes = {
    suspense(g, every) {
      bed(g, brownBuf, 'lowpass', 220, .5, .22);
      // archi bassi, dissonanti e tremolanti
      [110, 116.5, 164.8].forEach((f, i) => {
        const o = ac.createOscillator(), l = ac.createBiquadFilter(), e = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 480; e.gain.value = .045; v.frequency.value = 5.2 + i * .7; vg.gain.value = .022;
        v.connect(vg).connect(e.gain); o.connect(l).connect(e); e.connect(g); o.start(); v.start(); g.parts = (g.parts || []).concat(o, v);
      });
      let k = 0;
      every(() => { const p = k++ % 2; thump(g, p ? .34 : .5, p ? 84 : 98); return p ? Math.max(430, 980 - k * 9) : 250; });
    },
    birds(g, every) {
      bed(g, noiseBuf, 'bandpass', 700, .4, .012);
      let k = 0;
      every(() => { const i = k++ % 4, d = sing(i, g); if (Sound.onSing) Sound.onSing(i, d); return R(500, 1300); });
    },
    rain(g, every) {
      bed(g, noiseBuf, 'bandpass', 2600, .35, .13);
      bed(g, noiseBuf, 'lowpass', 420, .3, .16);
      const hi = bed(g, noiseBuf, 'highpass', 6000, .2, .02);
      hi.s.playbackRate.value = .8;
      every(() => { const f = R(700, 2100), t = ac.currentTime + .01; tone(g, t, R(.05, .12), f, f * R(1.15, 1.5), R(.03, .09), 'sine', .002); return R(40, 190); });
    },
    lava(g, every) {
      bed(g, brownBuf, 'lowpass', 170, .6, .75);
      bed(g, brownBuf, 'bandpass', 420, .5, .28);
      every(() => {
        const t = ac.currentTime + .01, s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
        s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = R(900, 4200); f.Q.value = 1.4;
        e.gain.setValueAtTime(R(.08, .4), t); e.gain.exponentialRampToValueAtTime(.0001, t + R(.012, .06));
        s.connect(f).connect(e).connect(g); s.start(t, R(0, 3), .08); return R(30, 260);
      });
      every(() => { const t = ac.currentTime + .01, f = R(70, 130); tone(g, t, .22, f, f * 2.1, .32, 'sine', .03); return R(350, 1100); });
    },
    gallery(g, every) {
      bed(g, brownBuf, 'lowpass', 260, .3, .05);
      const wet = ac.createGain(); wet.gain.value = .9; wet.connect(verb);
      const mel = [0, 7, 12, 15, 14, 10, 7, 5, 0, 5, 9, 12, 10, 7, 3, 2]; let i = 0;
      every(() => {
        const f = 146.83 * Math.pow(2, mel[i++ % 16] / 12), t = ac.currentTime + .02;
        [[1, .16, 1.9], [2, .07, 1.1], [3, .035, .7], [4, .018, .4]].forEach(h => { tone(g, t, h[2], f * h[0], f * h[0] * .999, h[1], 'triangle', .004); tone(wet, t, h[2], f * h[0], f * h[0] * .999, h[1] * .7, 'triangle', .004); });
        return i % 4 ? 560 : 1120;
      });
    },
    pool(g, every) {
      const w = bed(g, noiseBuf, 'lowpass', 620, .4, .06), l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = .16; lg.gain.value = .035; l.connect(lg).connect(w.gn.gain); l.start();
      const wet = ac.createGain(); wet.connect(verb);
      const ch = [[0, 7, 12, 16, 19, 24], [-3, 4, 9, 12, 16, 21], [-7, 0, 9, 12, 17, 21], [-5, 2, 7, 11, 14, 19]]; let k = 0;
      every(() => { const c = ch[k >> 1 & 3], up = k++ % 2; c.forEach((n, i) => tone(i % 2 ? wet : g, ac.currentTime + .02 + (up ? 5 - i : i) * .3, 2.2, 261.63 * Math.pow(2, n / 12), 261.63 * Math.pow(2, n / 12), .06, 'sine', .02)); return 1900; });
    }
  };
  function play(name) {
    if (!ac) return;
    stop();
    const g = ac.createGain(), me = { g, alive: true };
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + 1.2); g.connect(master);
    current = me;
    const every = fn => { const tick = () => { if (!me.alive) return; const w = document.hidden ? 500 : fn(); setTimeout(tick, w); }; tick(); };
    if (scenes[name]) scenes[name](g, every);
  }
  function stop() {
    if (!current) return;
    const c = current; c.alive = false; current = null;
    c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setTargetAtTime(0, ac.currentTime, .25);
    setTimeout(() => { c.g.disconnect(); (c.g.parts || []).forEach(o => o.stop()); }, 1800);
  }
  function chime() { if (!ac) return; [659.3, 987.8, 1318.5].forEach((f, i) => { tone(master, ac.currentTime + i * .11, 1.3, f, f, .11); tone(verb, ac.currentTime + i * .11, 1.3, f, f, .08); }); }
  function nope() { if (!ac) return; tone(master, ac.currentTime, .22, 210, 150, .2, 'triangle'); }
  function mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : .9, ac.currentTime, .05); }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  // dopo una chiamata o un blocco schermo iOS può sospendere l'audio: il tocco lo riattiva
  document.addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') ac.resume(); });
  return { start, play, stop, boom, riser, sing, chime, nope, mute, onSing: null, _setup: setup, _scenes: scenes };
})();
