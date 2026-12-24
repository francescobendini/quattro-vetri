/* Il finale: due sciatori sulle Dolomiti, una caduta, un salto e una piscina calda.
   Unità di misura: un'unità = 1 pixel su uno schermo largo 390. */
Scenes.neve = (() => {
  const { layer, grad, glow, sprite, ell, smooth, hill, seeded, frond, R } = Scenes.tools;
  const { sin, cos, min, max, abs, floor, PI, sqrt } = Math, TAU = PI * 2;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x)), ease = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

  /* ----- tempi del racconto, in secondi dalla partenza ----- */
  const CADE = 3.6, SEDUTO = 4.7, RISATA = 5.2, ALZA = 8.2, RIPARTE = 9.4, SALTO = 13, VOLO = 2.1, FINE = SALTO + VOLO + 4.6;
  const curve = pts => t => { let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++; const [a, p] = pts[i], [b, q] = pts[i + 1]; return mix(p, q, ease((t - a) / (b - a))); };
  const vLui = curve([[0, 0], [1.4, 270], [CADE, 270], [SEDUTO, 0], [RIPARTE, 0], [RIPARTE + 1.2, 317], [12.2, 317], [12.8, 300], [99, 300]]);
  const vLei = curve([[0, 0], [1.4, 270], [CADE + .1, 270], [SEDUTO, 0], [RIPARTE - .15, 0], [RIPARTE + 1.15, 300], [99, 300]]);
  const DT = 1 / 60, path = (v, x) => { const a = [x]; for (let i = 1; i < 60 * 20; i++) a.push(x += v(i * DT) * DT); return a; };
  const X1 = path(vLui, -34), X2 = path(vLei, 40), at = (a, t) => { const i = cl(t / DT, 0, a.length - 2), k = floor(i); return mix(a[k], a[k + 1], i - k); };
  const LIP = at(X1, SALTO), T2 = (() => { let t = 0; while (at(X2, t) < LIP) t += DT; return t; })();
  const PEND = .36, G0 = x => { if (x < -80) { const k = -80 - x; return k * k * .004 + k * .5; } if (x < 60) return 0; const k = x - 60; return PEND * k * min(1, k / 260) + 9 * sin(k / 95) * min(1, k / 200); };
  const KICK = 170, G = x => { const k = cl((x - (LIP - KICK)) / KICK); return G0(x) - 50 * k * k; };
  const YL = G(LIP), YW = YL + 430, P0 = LIP + 330, P1 = LIP + 980, VY = -210, GR = 2 * (430 - VY * VOLO) / (VOLO * VOLO);
  const ground = x => x <= LIP ? G(x) : x < P0 ? YL + 14 + 402 * ease((x - LIP) / 120) : x < P1 ? YW + 400 : YW - 14;

  const LUI = { suit: '#1f6f8f', pants: '#173b52', hat: '#e2a32e', scarf: '#e2a32e', ski: '#f2c23a', skin: '#eebd98' };
  const LEI = { suit: '#d8433b', pants: '#5a2340', hat: '#f4efe6', scarf: '#f4efe6', ski: '#e86a8a', skin: '#f3c6a4' };

  function line(g, w, col, ...p) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
  function ski(g, x, y, a, col) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = col; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-32, 0); g.lineTo(27, 0); g.quadraticCurveTo(35, 0, 38, -7); g.stroke(); g.restore(); }
  function capo(g, x, y, c, o) { // testa: o.mouth 0..1, o.eyes 'felice' | 'aperti'
    g.save(); g.translate(x, y); g.rotate(o.head || 0);
    if (c === LEI) { g.fillStyle = '#6b4028'; g.beginPath(); smooth(g, [[-10, -4], [-15, 6], [-14, 17], [-7, 16], [-3, 8], [-4, -4]], true); g.fill(); }
    g.fillStyle = c.skin; ell(g, 0, 0, 10.5, 11); ell(g, 10.5, 1.5, 2.3, 2);
    if (c === LUI) { g.fillStyle = '#4c3324'; g.beginPath(); g.moveTo(-9, -1); g.lineTo(-8, 5); g.lineTo(-4, 3); g.lineTo(-4, -4); g.fill(); }
    g.fillStyle = 'rgba(226,90,80,.4)'; ell(g, 3.5, 4, 2.8, 2);
    g.strokeStyle = '#2b2422'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); if (o.eyes === 'felice') g.arc(5.5, -.5, 2, PI, TAU); else { g.moveTo(5.5, -2.2); g.lineTo(5.5, -.6); g.lineWidth = 2.4; } g.stroke();
    const m = o.mouth || 0; g.fillStyle = '#8e2b2c'; g.beginPath(); if (m > .1) { g.arc(6, 4.5, 3.6, 0, PI); g.closePath(); g.save(); g.fill(); g.restore(); g.fillStyle = '#fff'; g.fillRect(3.2, 4.5, 5.6, 1.1); } else { g.lineWidth = 1.4; g.arc(5.5, 4, 2.8, .2, 2.3); g.stroke(); }
    // berretto, pompon e maschera
    g.fillStyle = c.hat; g.beginPath(); g.moveTo(-11, -3.5); g.bezierCurveTo(-12, -17, 11, -18, 11, -4.5); g.closePath(); g.fill(); ell(g, -2, -16.5, 4.6, 4.4);
    line(g, 3.6, '#22343d', [-10.5, -5], [10.5, -6]); g.fillStyle = '#ff9d5c'; g.strokeStyle = '#22343d'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(6, -7.5, 6, 4, -.05, 0, TAU); g.fill(); g.stroke();
    g.restore();
  }
  function sciarpa(g, x, y, c, t, wind) { line(g, 6, c.scarf, [x - 6, y], [x + 6, y + 1]); g.strokeStyle = c.scarf; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x - 14 - wind * 6, y + 7 - wind * 10 + sin(t * 9) * 2 * wind, x - 14 - wind * 17, y + 17 - wind * 15 + sin(t * 9 + 1) * 4 * wind); g.stroke(); }
  // in piedi sugli sci, guarda a destra; o: crouch, lean, arm, wind, tilt, scale
  function sciatore(g, x, y, a, c, t, o = {}) {
    const k = o.crouch ?? .3, l = o.lean ?? .25, w = o.wind || 0, hip = [-5 - k * 9, -34 + k * 10], knee = [6 + k * 5, -19 + k * 2], sh = [hip[0] + sin(l) * 27, hip[1] - cos(l) * 27];
    g.save(); g.translate(x, y); g.rotate(a); if (o.dir === -1) g.scale(-1, 1);
    ski(g, 5, -2, o.skiA || 0, c.ski); ski(g, -1, 0, (o.skiA || 0) * .6, c.ski);
    const hand = o.ridi ? [sh[0] + 13, sh[1] + 19] : [sh[0] + 17 + (o.arm || 0) * 4, sh[1] + 15 - (o.arm || 0) * 40];
    if (!o.ridi) line(g, 1.7, '#d7dde0', [hand[0] + 2, hand[1] - 5], [hand[0] - 20 - w * 16, hand[1] + 34 - w * 10]);
    line(g, 10.5, c.pants, hip, knee, [0, -6]); line(g, 8.5, '#2a3238', [-1, -6], [4, -5]);
    line(g, 17, c.suit, [hip[0], hip[1] - 1], [sh[0], sh[1] + 5]);
    sciarpa(g, sh[0] + 1, sh[1] - 2, c, t, w); capo(g, sh[0] + 3, sh[1] - 14, c, o);
    const el = o.ridi ? [sh[0] + 2, sh[1] + 19] : [(sh[0] + hand[0]) / 2 - 3, (sh[1] + hand[1]) / 2 + 5];
    line(g, 7.5, 'rgba(0,0,0,.16)', [sh[0], sh[1] + 5], el, hand); line(g, 6.6, c.suit, [sh[0], sh[1] + 4], el, hand); g.fillStyle = '#26323a'; ell(g, hand[0], hand[1], 4.3, 4.3);
    g.restore();
  }
  function seduto(g, x, y, a, c, t, o) { // dopo la caduta, sci all'aria
    g.save(); g.translate(x, y); g.rotate(a);
    ski(g, 30, -17, -1.15, c.ski); line(g, 10, c.pants, [-4, -8], [14, -17], [27, -9]); ski(g, 34, -12, -.65, c.ski); line(g, 10, c.pants, [-4, -7], [16, -12], [29, -6]); line(g, 8, '#2a3238', [28, -6], [31, -11]);
    line(g, 17, c.suit, [-5, -10], [-9, -28]); line(g, 6.6, c.suit, [-10, -28], [-19, -16], [-21, -3]); g.fillStyle = '#26323a'; ell(g, -21, -3, 4.3, 4);
    sciarpa(g, -8, -34, c, t, .1); capo(g, -6, -46, c, o); g.fillStyle = '#fff'; ell(g, -9, -62, 10, 4.5); ell(g, -14, -30, 5, 3.5); ell(g, 15, -17, 6, 3); ell(g, -2, -59, 6, 4);
    g.restore();
  }

  /* ----- montagne ----- */
  function cime(g, W, y, h, seed, tint) { // pareti dolomitiche: massicci larghi, verticali e frastagliati, luce da sinistra
    const r = seeded(seed), M = []; let x = -W * .08;
    while (x < W * 1.05) { const w = W * (.13 + r() * .15); M.push({ x, w, k: h * (.5 + .5 * r()) }); x += w * (.62 + r() * .3); }
    M.sort((a, b) => b.k - a.k).forEach(({ x, w, k }) => {
      // profilo a gradoni: ogni torre ha una cima quasi piatta e fianchi ripidi
      const n = 4 + floor(r() * 3), top = [], peak = r() * .5 + .25; let q = x + w * .1;
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, z = k * (1 - 1.05 * Math.pow(abs(u - peak), 1.25)) * (.9 + r() * .12), tw = w * .8 / n; top.push([q + tw * .08, y - z * .93], [q + tw * (.25 + r() * .2), y - z], [q + tw * .72, y - z * (.96 + r() * .03)], [q + tw * .9, y - z * .86]); q += tw; }
      const p = [[x - w * .1, y + h * .1], [x + w * .05, y - k * .3], ...top, [x + w * .97, y - k * .28], [x + w * 1.12, y + h * .1]], trace = () => { g.beginPath(); p.forEach((c, i) => i ? g.lineTo(...c) : g.moveTo(...c)); };
      g.fillStyle = grad(g, x, 0, x + w, 0, tint[0], tint[1], tint[2]); trace(); g.closePath(); g.fill(); g.save(); g.clip();
      for (let i = 0; i < 24; i++) { const c = x + w * r(), z = y - k * (.35 + r() * .6), l = k * (.15 + r() * .4); g.fillStyle = i % 2 ? tint[3] : tint[4]; g.beginPath(); g.moveTo(c, z); g.lineTo(c + w * (.015 + r() * .03), z + l * .1); g.lineTo(c + w * .02 * (r() - .2), z + l); g.fill(); }
      // cenge innevate, quasi orizzontali
      g.fillStyle = 'rgba(255,250,250,.88)'; for (let i = 0; i < 11; i++) { const c = x + w * r() * .9, z = y - k * (.12 + r() * .7), l = w * (.06 + r() * .16); g.beginPath(); g.moveTo(c, z); g.lineTo(c + l * .5, z - k * .018); g.lineTo(c + l, z + k * .006); g.lineTo(c + l * .4, z + k * .014); g.fill(); }
      // neve sulle cime
      g.beginPath(); top.forEach((c, i) => i ? g.lineTo(...c) : g.moveTo(...c)); for (let i = top.length - 1; i >= 0; i--) g.lineTo(top[i][0], top[i][1] + k * (i % 2 ? .035 : .075)); g.fill(); g.restore();
    });
    // ghiaioni innevati ai piedi delle pareti
    const f = []; for (let i = 0; i <= 26; i++) f.push([W * (i / 24 - .04), y - h * (.13 + .07 * r())]);
    g.fillStyle = grad(g, 0, y - h * .28, 0, y + h * .3, '#fdf3f0', '#d3ddef'); g.beginPath(); smooth(g, f); g.lineTo(W * 1.1, y + h); g.lineTo(-W * .1, y + h); g.fill();
  }
  function pino(g, x, y, h, c) { g.fillStyle = '#4a3630'; g.fillRect(x - h * .03, y - h * .15, h * .06, h * .17); for (let i = 0; i < 4; i++) { const b = y - h * (.1 + i * .2), w = h * (.27 - i * .055), t = b - h * .34; g.fillStyle = c; g.beginPath(); g.moveTo(x, t); g.lineTo(x + w, b); g.quadraticCurveTo(x, b + h * .05, x - w, b); g.fill(); g.fillStyle = '#f7fafc'; g.beginPath(); g.moveTo(x, t); g.lineTo(x - w * .75, b - h * .075); g.quadraticCurveTo(x - w * .4, b - h * .1, x - w * .25, b - h * .05); g.quadraticCurveTo(x, b - h * .13, x + w * .22, b - h * .12); g.fill(); } }

  /* ----- stato, conservato anche se lo schermo cambia misura ----- */
  let S; const reset = () => { S = { t: 0, go: false, tap: [0, 0], cam: null, parts: [], fired: {}, drops: [] }; }; reset();

  function scene(W, H) {
    const U = min(W, H * .62) / 390, vw = W / U, vh = H / U; // vista in unità
    const PW = W * 1.5, sky = layer(W, H, g => { g.fillStyle = grad(g, 0, 0, 0, H * .75, '#4f7fb5', '#a9c3de', '#f7cdbd', '#fbe4d2'); g.fillRect(0, 0, W, H); glow(g, W * .2, H * .5, W * .8, '255,225,190', .6); });
    const far = layer(PW, H * .6, g => { cime(g, PW, H * .43, H * .2, 7, ['#dba39a', '#c08a93', '#94799a', 'rgba(255,225,205,.3)', 'rgba(90,70,110,.2)']); });
    const near = layer(PW, H * 1.3, g => { g.fillStyle = grad(g, 0, H * .55, 0, H * 1.3, '#dfe7f4', '#eef4fb'); g.fillRect(0, H * .6, PW, H * .7); cime(g, PW, H * .5, H * .31, 1234, ['#f3b08a', '#d98873', '#8d6683', 'rgba(255,232,205,.42)', 'rgba(85,50,85,.26)']); hill(g, PW, H * 1.3, H * .56, H * .02, 15, '#dfe7f4'); const r = seeded(77); for (let i = 0; i < 90; i++) { const x = PW * r(); pino(g, x, H * (.57 + .06 * r()), H * (.03 + r() * .025), '#3f6470'); } });
    const pine = ['#234e50', '#2e5f5a'].map(c => layer(90, 130, g => pino(g, 45, 124, 118, c)));
    const r = seeded(5), trees = []; for (let x = 190; x < LIP - 30; x += 50 + r() * 130) trees.push({ x, h: 70 + r() * 75, k: r() > .5 ? 1 : 0 }); const low = []; for (let x = 260; x < LIP - 260; x += 230 + r() * 260) low.push({ x, dy: 120 + r() * 90, h: 120 + r() * 60, k: r() > .5 ? 1 : 0 });
    const puff = sprite('255,255,255', .9), steam = sprite('255,255,255', .5), lamp = sprite('255,190,100', .9);
    const flakes = Array.from({ length: 60 }, () => ({ x: R(0, W), y: R(0, H), v: R(18, 55), s: R(1, 2.8), p: R(0, 6) }));
    let last = null;
    const fire = n => { if (!S.fired[n]) { S.fired[n] = 1; scene.on && scene.on(n); } };
    const snow = (x, y, n, p = 1) => { for (let i = 0; i < n && S.parts.length < 170; i++) S.parts.push({ x, y, vx: R(-90, 40) * p, vy: R(-110, -10) * p, r: R(4, 13), a: 0, l: R(.4, 1) }); };

    function posa(who, t) { // posizione e assetto di uno dei due
      const X = who ? X2 : X1, tj = who ? T2 : SALTO, x = at(X, t);
      if (t < tj) return { x, y: G(x), a: Math.atan2(G(x + 14) - G(x - 14), 28), v: (who ? vLei : vLui)(t) };
      const u = min(t - tj, VOLO), vx = who ? 338 : 298; return { x: LIP + vx * u, y: YL + VY * u + .5 * GR * u * u, a: 0, air: t - tj, v: 300 };
    }
    function disegna(g, who, p, t, T) {
      const c = who ? LEI : LUI;
      if (!S.go) { const k = S.tap[who], j = k ? abs(sin((T - k) * 9)) * 9 * max(0, 1 - (T - k) / .7) : 0; return sciatore(g, p.x, p.y - j, 0, c, T, { crouch: .12 + .04 * sin(T * 2 + who), lean: .08, arm: k ? .9 : 0, dir: k ? 1 : who ? -1 : 1, mouth: k ? 1 : 0, eyes: k ? 'felice' : '', wind: .25 }); }
      if (p.air !== undefined) {
        const u = p.air; if (u < VOLO) { const s = sin(min(1, u / VOLO) * PI); return sciatore(g, p.x, p.y, (who ? 1 : -1) * .3 * s + (u / VOLO) * (who ? .35 : -.5), c, T, { crouch: .55 - .4 * s, lean: .2, arm: .5 + .7 * s + .12 * sin(T * 22), skiA: -.35 * s, mouth: 1, eyes: who ? 'felice' : '', wind: 1 }); }
        const k = u - VOLO, up = ease((k - .75) / .7), bob = sin(T * 2.1 + who * 2) * 2.5; if (up <= 0) return;
        g.save(); g.translate(p.x, YW + 44 - 48 * up + bob); if (who) g.scale(-1, 1); line(g, 21, c.suit, [-1, 4], [-2, 30]); line(g, 7, c.suit, [4, 8], [18, 13 + sin(T * 5) * 2], [27, 7]); sciarpa(g, 0, -4, c, T, 0); capo(g, 2, -17, c, { mouth: 1, eyes: 'felice', head: .05 * sin(T * 3) }); return g.restore();
      }
      if (!who && t > CADE && t < ALZA + .9) {
        if (t < SEDUTO) { const u = (t - CADE) / (SEDUTO - CADE); g.save(); g.translate(p.x, p.y - 20 - 34 * sin(u * PI)); g.rotate(p.a + u * TAU); sciatore(g, 0, 26, 0, c, T, { crouch: .5, arm: 1.1, skiA: -.5 * sin(u * 9), mouth: 1, wind: .8 }); return g.restore(); }
        if (t < ALZA) return seduto(g, p.x, p.y + 4, p.a * .6, c, T, { head: t > RISATA + .8 ? .12 * sin(T * 6) : -.15, mouth: t > RISATA + 1.3 ? 1 : 0, eyes: t > RISATA + 1.3 ? 'felice' : '' });
        const u = (t - ALZA) / .9; return sciatore(g, p.x + sin(T * 40) * 1.6 * (1 - u), p.y, p.a, c, T, { crouch: .95 - .65 * ease(u), lean: .7 - .4 * u, arm: 0 });
      }
      if (who && t > RISATA - .1 && t < RIPARTE - .5) { const h = abs(sin(T * 13)); return sciatore(g, p.x, p.y - h * 1.5, p.a, c, T, { dir: -1, crouch: .22 + .1 * h, lean: -.12 + .3 * sin(T * 2.1), ridi: true, mouth: 1, eyes: 'felice', head: -.22 + .12 * h }); }
      const fast = p.v / 300, turn = sin(t * 3.1 + who * 1.4); sciatore(g, p.x, p.y, p.a, c, T, { crouch: .3 + .22 * fast + .12 * turn, lean: .25 + .35 * fast, arm: .06 * turn, wind: fast, mouth: fast > .5 ? 1 : 0, eyes: who ? 'felice' : '' });
      if (fast > .3) snow(p.x - 24, p.y, 1, .9);
    }

    function piscina(g, T) {
      // chalet con le finestre accese
      const bx = P1 - 330, by = YW - 14; g.fillStyle = '#6a4532'; g.fillRect(bx, by - 128, 280, 130); g.strokeStyle = 'rgba(40,20,14,.35)'; g.lineWidth = 1.5; for (let i = 1; i < 11; i++) { g.beginPath(); g.moveTo(bx, by - i * 12); g.lineTo(bx + 280, by - i * 12); g.stroke(); }
      g.fillStyle = '#4b2f25'; g.beginPath(); g.moveTo(bx - 34, by - 118); g.lineTo(bx + 140, by - 208); g.lineTo(bx + 314, by - 118); g.fill(); g.fillStyle = '#fbfdff'; g.beginPath(); g.moveTo(bx - 42, by - 120); g.quadraticCurveTo(bx + 50, by - 180, bx + 140, by - 228); g.quadraticCurveTo(bx + 230, by - 180, bx + 322, by - 120); g.lineTo(bx + 300, by - 122); g.lineTo(bx + 140, by - 204); g.lineTo(bx - 20, by - 122); g.fill();
      [18, 84, 150, 216].forEach(q => { g.fillStyle = '#ffd487'; g.fillRect(bx + q, by - 86, 46, 62); g.fillStyle = '#6a4532'; g.fillRect(bx + q + 21, by - 86, 4, 62); g.fillRect(bx + q, by - 58, 46, 4); g.fillStyle = '#fbfdff'; g.fillRect(bx + q - 4, by - 25, 54, 6); });
      // acqua, dietro ai personaggi
      g.fillStyle = grad(g, 0, YW - 16, 0, YW + 10, '#c7f3ee', '#58c6c6'); g.fillRect(P0, YW - 14, P1 - P0, 30);
    }
    function acqua(g, T, bottom) { // davanti ai personaggi
      g.fillStyle = grad(g, 0, YW, 0, YW + 330, 'rgba(70,192,196,.84)', 'rgba(22,130,146,.95)', '#0b5566'); g.beginPath(); g.moveTo(P0, YW + 3); for (let x = P0; x <= P1; x += 12) g.lineTo(x, YW + 3 + sin(x * .05 + T * 2.2) * 2.2 + sin(x * .021 - T * 1.4) * 2); g.lineTo(P1, bottom); g.lineTo(P0, bottom); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let x = P0; x <= P1; x += 12) { const y = YW + 3 + sin(x * .05 + T * 2.2) * 2.2 + sin(x * .021 - T * 1.4) * 2; x === P0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      for (let i = 0; i < 34; i++) { const u = (i * .618) % 1, y = YW + 18 + 250 * ((i * .377) % 1), x = P0 + (P1 - P0) * u + sin(T * .7 + i) * 9; g.strokeStyle = `rgba(215,255,250,${.13 + .13 * sin(T * 1.6 + i * 2)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x, y + 7 * sin(T + i), x + 24, y); g.stroke(); }
    }

    function draw(g, now) {
      if (last === null) last = now; const dt = cl(now - last, 0, .05); last = now; const T = now; if (S.go) S.t += dt; const t = S.t;
      const a = posa(0, t), b = posa(1, t), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, fly = ease((t - SALTO + .3) / 1), pool = ease((t - SALTO - VOLO + .5) / 1.2);
      const z = mix(mix(1.5, 1.3, ease(t / 1.6)) + .16 * ease((t - SEDUTO) / .8) * (1 - ease((t - ALZA) / .9)), mix(.85, 1.55, pool), fly), want = [mix(mx + 46 * ease(t / 2) * (1 - fly) * (1 - .8 * ease((t - CADE) / .9) * (1 - ease((t - RIPARTE) / 1.2))), LIP + 318 * VOLO, pool), mix(my, YW, pool) - 26 - 18 * pool + 70 * fly * (1 - pool)];
      if (!S.cam) S.cam = want.slice(); const f = 1 - Math.exp(-dt * 7); S.cam[0] += (want[0] - S.cam[0]) * f; S.cam[1] += (want[1] - S.cam[1]) * f;
      const cx = S.cam[0], cy = S.cam[1], K = U * z, fy = .56; S.view = { K, cx, cy, fy };
      g.drawImage(sky, 0, 0, W, H); const px = cl(cx / (LIP + 900)), sh = cl(cy / YW) * H * .06; g.drawImage(far, -px * W * .16, H * .06 - sh, PW, H * .6); g.drawImage(near, -px * W * .45, H * .08 - sh * 1.6, PW, H * 1.3);
      g.save(); g.translate(W / 2, H * fy); g.scale(K, K); g.translate(-cx, -cy);
      const x0 = cx - W / 2 / K - 40, x1 = cx + W / 2 / K + 40, bottom = cy + H * (1 - fy) / K + 10;
      trees.forEach(q => { if (q.x > x0 && q.x < x1) g.drawImage(pine[q.k], q.x - q.h * .38, G(q.x) + 5 - q.h * 1.05, q.h * .76, q.h * 1.1); });
      if (x0 < 130) { // croce di vetta
        line(g, 6, '#5b4336', [-104, 14], [-104, -92]); line(g, 6, '#5b4336', [-126, -68], [-82, -68]); line(g, 2.5, '#fff', [-126, -71.5], [-82, -71.5]);
      }
      if (x1 > P0 - 60) piscina(g, T);
      // neve
      const land = (from, to) => { from = max(from, x0); to = min(to, x1); if (from >= to) return; g.fillStyle = grad(g, 0, cy - 120, 0, bottom, '#ffffff', '#e3edf8', '#aebfdd'); g.beginPath(); g.moveTo(from, bottom + 5); for (let x = from; x < to; x += 7) g.lineTo(x, ground(x)); g.lineTo(to, ground(to - .01)); g.lineTo(to, bottom + 5); g.fill(); };
      if (S.t && S.t > SALTO + VOLO) { /* gli sci galleggiano */ const q = min(1, (t - SALTO - VOLO) / .8); [[LUI, -96, .1], [LEI, 100, -.14], [LUI, -128, -.08]].forEach(([c, d, r], i) => ski(g, LIP + 318 * VOLO + d * .85, YW + 3 - 60 * sin(q * PI) + sin(T * 1.8 + i) * 2, r + (1 - q) * 6, c.ski)); }
      if (t < SALTO + VOLO) { land(-9999, LIP); land(LIP, P0); land(P1, 99999); }
      disegna(g, 0, a, t, T); disegna(g, 1, b, t, T);
      if (x1 > P0) acqua(g, T, bottom + 5);
      if (t >= SALTO + VOLO) { land(LIP, P0); land(P1, 99999); }
      if (x1 > P0) { // bordo innevato in primo piano, con le lanterne
        const e = YW + 118; g.fillStyle = grad(g, 0, e - 10, 0, e + 170, '#ffffff', '#c3d1ea'); g.beginPath(); g.moveTo(P0 - 20, bottom + 5); for (let x = P0 - 20; x <= P1 + 20; x += 14) g.lineTo(x, e + 9 * sin(x / 47) + 5 * sin(x / 19)); g.lineTo(P1 + 20, bottom + 5); g.fill();
        [-78, 6, 92].forEach((d, i) => { const X = LIP + 318 * VOLO + d, Y = e + 22 + i % 2 * 12; g.globalAlpha = .55 + .12 * sin(T * 7 + i * 2); g.drawImage(lamp, X - 38, Y - 48, 76, 76); g.globalAlpha = 1; g.fillStyle = '#3b2a25'; g.fillRect(X - 8, Y - 20, 16, 23); g.fillStyle = '#ffd98a'; g.fillRect(X - 5.5, Y - 17, 11, 17); g.fillStyle = '#fff'; g.fillRect(X - 9, Y - 23, 18, 4); });
      }
      // solchi e pendio in primo piano
      if (x0 < LIP) { g.strokeStyle = 'rgba(120,150,195,.3)'; g.lineWidth = 2.5; [26, 58, 104].forEach((d, i) => { g.beginPath(); let on = false; for (let x = max(x0, 60); x < min(x1, LIP - 10); x += 12) { const y = G(x) + d + 7 * sin(x / 60 + i * 2); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } g.stroke(); }); }
      if (x0 < 0) { g.fillStyle = '#8d7b8d'; [[-150, 62, 26], [-60, 46, 20], [18, 74, 30], [110, 92, 24], [-20, 130, 34]].forEach(([x, d, s]) => { const y = G(x) + d; g.beginPath(); g.moveTo(x - s, y + s * .5); g.lineTo(x - s * .5, y - s * .4); g.lineTo(x + s * .2, y - s * .55); g.lineTo(x + s * .9, y + s * .1); g.lineTo(x + s * .7, y + s * .5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * .55, y - s * .36); g.lineTo(x + s * .2, y - s * .62); g.lineTo(x + s * .75, y - s * .08); g.lineTo(x + s * .1, y - s * .2); g.fill(); g.fillStyle = '#8d7b8d'; }); }
      low.forEach(q => { if (q.x > x0 - 60 && q.x < x1 + 60) g.drawImage(pine[q.k], q.x - q.h * .38, G(q.x) + q.dy - q.h * .3, q.h * .76, q.h * 1.1); });
      // sbuffi di neve e schizzi
      S.parts = S.parts.filter(p => { p.a += dt; if (p.a > p.l) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; const s = p.r * (1 + p.a * 2); g.globalAlpha = (1 - p.a / p.l) * .85; g.drawImage(puff, p.x - s, p.y - s, s * 2, s * 2); return true; }); g.globalAlpha = 1;
      S.drops = S.drops.filter(p => { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > YW + 6 && p.vy > 0) return false; g.fillStyle = p.c; ell(g, p.x, p.y, p.r, p.r * 1.25); return true; });
      if (x1 > P0) for (let i = 0; i < 12; i++) { const u = (T * .11 + i / 12) % 1, s = 90 + u * 130; g.globalAlpha = sin(u * PI) * .62; g.drawImage(steam, P0 + (P1 - P0) * ((i * .377) % 1) + sin(T * .4 + i) * 20 - s / 2, YW - 10 - u * 190 - s / 2, s, s); } g.globalAlpha = 1;
      if (x1 > P1 - 340) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; g.drawImage(lamp, P1 - 370, YW - 190, 360, 200); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      // cuore tra i due, alla fine
      const hk = ease((t - SALTO - VOLO - 2) / .7); if (hk > 0) { const hx = LIP + 318 * VOLO, hy = YW - 84 - 12 * hk + sin(T * 2) * 3, s = 15 * hk * (1 + .1 * abs(sin(T * 3.2))); g.fillStyle = '#e0383e'; g.beginPath(); g.moveTo(hx, hy + s); g.bezierCurveTo(hx - s * 2, hy - s * .2, hx - s, hy - s * 1.5, hx, hy - s * .5); g.bezierCurveTo(hx + s, hy - s * 1.5, hx + s * 2, hy - s * .2, hx, hy + s); g.fill(); }
      g.restore();
      const wf = 1 - pool * .5; g.fillStyle = 'rgba(255,255,255,.9)'; flakes.forEach(q => { q.y += q.v * dt; q.x -= (S.go && t < SALTO ? 150 * vLui(t) / 270 : 14) * dt; if (q.y > H) { q.y = -5; } if (q.x < -5) q.x += W + 10; ell(g, q.x + sin(T + q.p) * 8, q.y, q.s * wf, q.s * wf); });
      if (!S.go) return;
      fire('via'); if (t > CADE) fire('cade'); if (t > SEDUTO - .25 && !S.fired.tonfo) { fire('tonfo'); snow(a.x + 5, a.y - 8, 45, 1.7); } if (t > RISATA) fire('ride'); if (t > RIPARTE) fire('riparte'); if (t > T2) fire('salto');
      [[1, T2, b], [0, SALTO, a]].forEach(([w, s, p]) => { if (t > s + VOLO && !S.fired['tuffo' + w]) { fire('tuffo' + w); for (let i = 0; i < 75; i++) S.drops.push({ x: p.x + R(-22, 22), y: YW, vx: R(-150, 150), vy: R(-480, -120), r: R(2, 6.5), c: ['#e9fffc', '#8fe0de', '#c9f5f1'][i % 3] }); } });
      if (t > FINE) fire('fine');
    }
    draw.start = () => { S.go = true; };
    draw.tap = i => { if (!S.tap[i]) S.tap[i] = last || .001; return S.tap[0] && S.tap[1]; };
    draw.where = i => { const v = S.view || { K: U * 1.5, cx: 3, cy: -26, fy: .56 }, x = i ? 40 : -34; return [W / 2 + (x - v.cx) * v.K, H * v.fy + (-34 - v.cy) * v.K, 74 * v.K, 104 * v.K]; };
    draw.end = () => { S.go = true; S.t = FINE + 1; S.cam = null; ['via', 'cade', 'tonfo', 'ride', 'riparte', 'salto', 'tuffo0', 'tuffo1', 'fine'].forEach(k => S.fired[k] = 1); };
    draw.debug = t => { S.go = true; S.t = t; S.cam = null; };
    return draw;
  }
  scene.reset = reset; return scene;
})();
