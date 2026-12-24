/* Scene disegnate su canvas. Ogni scena: (W,H) => (ctx,t) => void */
const Scenes = (() => {
  const TAU = Math.PI * 2, { sin, cos, random, min, max, floor, abs, PI } = Math;
  const R = (a, b) => a + random() * (b - a);
  const DPR = min(window.devicePixelRatio || 1, 2);
  // casualità ripetibile per gli sfondi
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function layer(W, H, fn) {
    const c = document.createElement('canvas'); c.width = Math.ceil(W * DPR); c.height = Math.ceil(H * DPR);
    const g = c.getContext('2d'); g.scale(DPR, DPR); fn(g); return c;
  }
  function grad(g, x0, y0, x1, y1, ...st) { const l = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? l.addColorStop(s[0], s[1]) : l.addColorStop(i / (st.length - 1), s)); return l; }
  function glow(g, x, y, r, col, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(.4, `rgba(${col},${a * .35})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const sprite = (col, a) => layer(64, 64, g => glow(g, 32, 32, 32, col, a));
  function ell(g, x, y, a, b, rot = 0) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); }
  function smooth(g, p, close) {
    const n = p.length, at = i => close ? p[(i + n) % n] : p[max(0, min(n - 1, i))];
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  }
  function hill(g, W, H, y, amp, seed, fill) { const r = seeded(seed), p = []; for (let i = -1; i <= 7; i++) p.push([W * i / 6, y + (r() - .5) * 2 * amp]); g.fillStyle = fill; g.beginPath(); smooth(g, p); g.lineTo(W * 1.3, H); g.lineTo(-W * .3, H); g.fill(); }

  /* ---------- 0. Luci di Natale ---------- */
  function lights(W, H) {
    const cols = ['255,196,110', '232,92,60', '95,190,180', '255,226,170'], sp = cols.map(c => layer(80, 80, g => { g.fillStyle = `rgba(${c},.5)`; ell(g, 40, 40, 34, 34); g.strokeStyle = `rgba(${c},.55)`; g.lineWidth = 2.5; g.stroke(); }));
    const bs = Array.from({ length: 34 }, (_, i) => ({ x: random(), y: random() * .85, r: R(14, 52), k: i % 4, p: R(0, TAU), v: R(.3, 1) }));
    const bg = layer(W, H, g => { g.fillStyle = grad(g, 0, 0, 0, H, '#0a2a3a', '#12343d', '#0b1e26'); g.fillRect(0, 0, W, H); });
    return (g, t) => {
      g.drawImage(bg, 0, 0, W, H); g.globalCompositeOperation = 'lighter';
      bs.forEach(b => { g.globalAlpha = .45 + .4 * sin(t * b.v + b.p); g.drawImage(sp[b.k], b.x * W - b.r + sin(t * .2 + b.p) * 10, b.y * H - b.r, b.r * 2, b.r * 2); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- 1. Uccellini ---------- */
  function bird(g, x, y, s, dir, c, open, hop, blink, tilt) {
    g.save(); g.translate(x, y - hop * s * .5); g.scale(dir * s, s);
    // zampe
    g.strokeStyle = '#5a3b2a'; g.lineWidth = .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.05, -.2); g.lineTo(-.08, .02); g.moveTo(.13, -.2); g.lineTo(.11, .02); g.stroke();
    g.rotate(tilt);
    // coda
    g.fillStyle = c.wing; g.beginPath(); g.moveTo(-.38, -.5); g.lineTo(-1.12, -.2); g.lineTo(-1.04, -.06); g.lineTo(-.3, -.24); g.fill();
    // corpo
    g.fillStyle = c.back; g.beginPath(); smooth(g, [[-.5, -.42], [-.3, -.72], [.02, -.93], [.2, -1.18], [.46, -1.22], [.62, -1.03], [.58, -.8], [.52, -.52], [.3, -.22], [-.05, -.13], [-.36, -.22]], true); g.fill();
    g.save(); g.clip();
    g.fillStyle = c.belly; ell(g, .36, -.4, .42, .42, -.3);
    g.fillStyle = c.breast; ell(g, .5, -.68, .34, .33, 0);
    if (c.mask) { g.fillStyle = c.mask; ell(g, .5, -.93, .2, .12, .1); }
    if (c.cap) { g.fillStyle = c.cap; ell(g, .36, -1.2, .26, .13, .15); }
    g.fillStyle = 'rgba(20,40,50,.14)'; ell(g, 0, -.1, .7, .16);
    g.restore();
    // ala
    g.fillStyle = c.wing; g.beginPath(); smooth(g, [[.12, -.72], [.2, -.5], [.0, -.3], [-.4, -.2], [-.72, -.16], [-.45, -.45], [-.15, -.72]], true); g.fill();
    g.strokeStyle = c.back; g.lineWidth = .03; g.beginPath(); g.moveTo(-.55, -.22); g.quadraticCurveTo(-.15, -.3, .06, -.5); g.moveTo(-.48, -.31); g.quadraticCurveTo(-.2, -.4, 0, -.58); g.stroke();
    // becco
    g.fillStyle = c.beak; const o = open * .15;
    g.beginPath(); g.moveTo(.58, -1.1); g.lineTo(.86, -1.02 - o); g.lineTo(.6, -.99); g.fill();
    g.beginPath(); g.moveTo(.59, -1.01); g.lineTo(.82, -.99 + o); g.lineTo(.57, -.93); g.fill();
    // occhio
    g.fillStyle = '#14191c'; ell(g, .45, -1.06, .052, blink ? .01 : .056); g.fillStyle = '#fff'; if (!blink) ell(g, .468, -1.08, .018, .018);
    g.restore();
  }
  function birds(W, H) {
    const s = min(W * .155, H * .085), by = H * .4;
    const bg = layer(W, H, g => {
      g.fillStyle = grad(g, 0, 0, 0, H * .8, '#7fc0cc', '#c5dfd3', '#fbd9ae', '#f7b98c'); g.fillRect(0, 0, W, H);
      glow(g, W * .74, H * .37, W * .8, '255,240,200', .95);
      hill(g, W, H, H * .47, H * .03, 11, '#a9c4b4'); hill(g, W, H, H * .53, H * .035, 29, '#7fa898'); hill(g, W, H, H * .6, H * .03, 77, '#527f73'); hill(g, W, H, H * .68, H * .025, 5, '#2f5f58');
      const r = seeded(9); g.fillStyle = '#2a564f'; for (let i = 0; i < 16; i++) { const x = W * r(), h = H * (.05 + r() * .06), y = H * .69; g.beginPath(); smooth(g, [[x, y - h], [x + h * .14, y - h * .4], [x + h * .1, y], [x - h * .1, y], [x - h * .14, y - h * .4]], true); g.fill(); }
    });
    const bez = (p, u) => { const v = 1 - u; return [v * v * v * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u * u * u * p[6], v * v * v * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u * u * u * p[7]]; };
    const br = [-20, by + H * .11, W * .3, by + H * .03, W * .6, by + H * .08, W + 20, by - H * .03], tw = [W * 1.05, H * .13, W * .8, H * .2, W * .62, H * .15, W * .4, H * .215];
    const leaf = (g, x, y, a, l, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .42, l, 0); g.quadraticCurveTo(l * .5, l * .42, 0, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .85, 0); g.stroke(); g.restore(); };
    const lr = seeded(41), leaves = [];
    for (let i = 0; i < 26; i++) { const b = i % 2 ? br : tw, u = lr(); leaves.push({ q: bez(b, u), a: lr() * TAU, l: 13 + lr() * 15, c: ['#4d8a62', '#74a35d', '#35705a', '#9dbb68'][i % 4], p: lr() * 6 }); }
    const branch = (g, b, w0, w1) => { g.fillStyle = '#5b4034'; const up = [], dn = []; for (let i = 0; i <= 20; i++) { const u = i / 20, p = bez(b, u), w = w0 + (w1 - w0) * u; up.push([p[0], p[1] - w]); dn.unshift([p[0], p[1] + w]); } g.beginPath(); up.concat(dn).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); g.strokeStyle = 'rgba(255,220,180,.25)'; g.lineWidth = 1.5; g.beginPath(); up.forEach((p, i) => i ? g.lineTo(p[0], p[1] + 1.5) : g.moveTo(p[0], p[1] + 1.5)); g.stroke(); };
    const wood = layer(W, H, g => { branch(g, br, 9, 4.5); branch(g, tw, 5, 1.5); });
    const C = [
      { back: '#8a6a4f', wing: '#6d513d', breast: '#e2642f', belly: '#f3e6d3', beak: '#40362f', mask: '#e2642f' },
      { back: '#4f8fb8', wing: '#2f6a96', breast: '#f4cf57', belly: '#f7e08d', beak: '#33383c', cap: '#2b5f8c', mask: '#f3f6f4' },
      { back: '#7a9a4a', wing: '#55753a', breast: '#c7cf62', belly: '#e9e6a6', beak: '#d9a07a' },
      { back: '#b9a48e', wing: '#5c4a43', breast: '#e59b8d', belly: '#f3d9ce', beak: '#4a4745', cap: '#6f86a0' }];
    const put = [[br, .17, 1, 1.08], [br, .8, -1, 1.05], [br, .47, 1, .95], [tw, .42, -1, .86]].map(([b, u, d, k], i) => { const p = bez(b, u); return { x: p[0], y: p[1] - (b === br ? 7 : 2), d, s: s * k, c: C[i], until: 0, hop: -9, p: i * 1.7 }; });
    const far = Array.from({ length: 6 }, (_, i) => ({ y: H * R(.07, .32), v: R(18, 34), o: R(0, W * 1.6), s: R(6, 11), p: R(0, 6) }));
    let now = 0;
    const draw = (g, t) => {
      now = t; g.drawImage(bg, 0, 0, W, H);
      g.strokeStyle = '#35545a'; g.lineCap = 'round';
      far.forEach(b => { const x = (b.o + t * b.v) % (W * 1.4) - W * .2, y = b.y + sin(t * .8 + b.p) * 8, f = sin(t * 9 + b.p) * b.s * .7; g.lineWidth = b.s * .2; g.beginPath(); g.moveTo(x - b.s, y - f); g.quadraticCurveTo(x - b.s * .4, y - f * .5 - 2, x, y); g.quadraticCurveTo(x + b.s * .4, y - f * .5 - 2, x + b.s, y - f); g.stroke(); });
      g.drawImage(wood, 0, 0, W, H);
      leaves.forEach(l => leaf(g, l.q[0], l.q[1], l.a + sin(t * 1.3 + l.p) * .12, l.l, l.c));
      put.forEach(b => { const on = t < b.until, h = t - b.hop, hop = h < .32 ? sin(h / .32 * PI) : 0; bird(g, b.x, b.y, b.s, b.d, b.c, on ? .35 + .65 * abs(sin(t * 24)) : 0, hop, (t + b.p) % 3.7 < .12, on ? -.13 : sin(t * .9 + b.p) * .035); });
    };
    draw.sing = (i, d) => { put[i].until = now + d; put[i].hop = now; };
    draw.hit = (x, y) => put.findIndex(b => Math.hypot(x - b.x, y - b.y + b.s * .6) < b.s * .95);
    return draw;
  }

  /* ---------- 2. Pioggia tropicale ---------- */
  function palmLeaf(g, l, w, col, rib) { // foglia di banano, lungo +x
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .2, -w, l * .75, -w * .9, l, l * .12); g.bezierCurveTo(l * .7, w * .75, l * .25, w * .8, 0, 0); g.fill();
    g.strokeStyle = rib; g.lineWidth = max(1, l * .012); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w * .12, l, l * .12); g.stroke();
    g.lineWidth = 1; g.globalAlpha = .45; g.beginPath(); for (let i = 1; i < 10; i++) { const u = i / 10, x = l * u, y = -w * .1 * sin(u * PI) + l * .12 * u * u; g.moveTo(x, y); g.lineTo(x + l * .07, y - w * .6 * sin(u * PI)); g.moveTo(x, y); g.lineTo(x + l * .07, y + w * .55 * sin(u * PI)); } g.stroke(); g.globalAlpha = 1;
  }
  function frond(g, l, col) { // fronda di palma
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = max(1.5, l * .014); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .16, l, l * .16); g.stroke();
    g.lineWidth = max(1.5, l * .021); g.beginPath();
    for (let i = 2; i < 26; i++) { const u = i / 26, v = 1 - u, x = 2 * v * u * l * .5 + u * u * l, y = -2 * v * u * l * .16 + u * u * l * .16, k = l * .27 * sin(u * PI * .86 + .3); g.moveTo(x, y); g.lineTo(x + k * .55, y - k * .55); g.moveTo(x, y); g.lineTo(x + k * .42, y + k * .8); } g.stroke();
  }
  function monstera(g, l, col, rib) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
    const pts = 6; for (const sd of [-1, 1]) { g.moveTo(0, 0); g.quadraticCurveTo(-l * .12, sd * l * .3, l * .08, sd * l * .46); for (let i = 0; i < pts; i++) { const a = i / pts, b = (i + .72) / pts, e = u => [l * (.08 + u * .92), sd * l * .5 * Math.sqrt(max(0, 1 - Math.pow(u, 2.1)))]; const p = e(a), q = e(b), r = e(min(1, (i + 1) / pts)); g.lineTo(...p); g.quadraticCurveTo((p[0] + q[0]) / 2 + l * .03, (p[1] + q[1]) / 2 + sd * l * .035, ...q); if (i < pts - 1) g.quadraticCurveTo(q[0] - l * .1, q[1] * .42, r[0] - l * .015, r[1] * .9); } g.lineTo(l, 0); g.lineTo(0, 0); } g.fill();
    g.strokeStyle = rib; g.lineWidth = max(1, l * .014); g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .97, 0); for (let i = 0; i < 5; i++) { const x = l * (.06 + i * .17); for (const sd of [-1, 1]) { g.moveTo(x, 0); g.quadraticCurveTo(x + l * .1, sd * l * .14, x + l * .16, sd * l * .3 * (1 - i * .13)); } } g.stroke();
  }
  function rain(W, H) {
    const U = min(W, H * .6);
    const bg = layer(W, H, g => {
      g.fillStyle = grad(g, 0, 0, 0, H, '#b8d9b4', '#6ea98a', '#2c6a5a', '#0f3d3a'); g.fillRect(0, 0, W, H);
      glow(g, W * .55, H * .1, W * .9, '240,255,215', .9);
      const r = seeded(31);
      [['#74ab8d', .33], ['#4c8b74', .38], ['#2e6c5b', .45]].forEach(([c, y], k) => {
        for (let i = 0; i < 7; i++) { const x = W * (i / 6 + (r() - .5) * .12), w = U * (.015 + k * .008); g.fillStyle = c; g.fillRect(x - w / 2, 0, w, H * .7); for (let j = 0; j < 6; j++) { g.save(); g.translate(x, H * (y - .16 + r() * .3)); g.rotate(-PI / 2 + (r() - .5) * 3.6); r() > .5 ? palmLeaf(g, U * (.16 + r() * .14), U * .05, c, 'rgba(255,255,255,.12)') : frond(g, U * (.2 + r() * .14), c); g.restore(); } }
        g.fillStyle = `rgba(190,225,200,${.2 - k * .05})`; g.fillRect(0, 0, W, H);
      });
      // specchio d'acqua
      g.fillStyle = grad(g, 0, H * .56, 0, H, '#6fb3a2', '#1f6460', '#0c3a3c'); g.beginPath(); g.moveTo(0, H * .585); g.quadraticCurveTo(W * .5, H * .545, W, H * .58); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter';[.28, .46, .62, .8].forEach((x, i) => { g.fillStyle = grad(g, 0, 0, 0, H * .62, 'rgba(235,255,205,.27)', 'rgba(235,255,205,0)'); g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * (x + .07), 0); g.lineTo(W * (x - .12 + i * .01), H * .62); g.lineTo(W * (x - .3), H * .62); g.fill(); }); g.restore();
    });
    const L = [ // foglie in primo piano: x,y,angolo,lunghezza,tipo,colore
      [-.04, .02, .55, .72, 'f', '#1f6a50'], [1.04, -.01, 2.55, .75, 'f', '#1a5f4b'], [.3, -.05, 1.35, .38, 'f', '#2c7d5a'], [1.06, .24, 2.95, .52, 'b', '#2f8a58'], [-.06, .3, .1, .5, 'b', '#3a9660'],
      [1.05, .45, 3.35, .42, 'm', '#17604c'], [-.05, .5, -.3, .4, 'm', '#1c6d51'], [1.05, .62, 3.6, .56, 'b', '#0f4a40'], [-.05, .68, -.55, .56, 'f', '#0e4a3e'], [.98, .74, 3.9, .5, 'm', '#0b3d37']
    ].map(a => { const l = a[3] * U; const c = layer(l * 1.2, l * 1.4, g => { g.translate(l * .1, l * .7); a[4] === 'f' ? frond(g, l, a[5]) : a[4] === 'b' ? palmLeaf(g, l, l * .24, a[5], '#9ed08f') : monstera(g, l, a[5], '#6fb68a'); }); return { x: a[0] * W, y: a[1] * H, a: a[2], l, c, p: random() * 6, k: 0 }; });
    const drops = Array.from({ length: 170 }, (_, i) => ({ x: R(-.1, 1.1) * W, y: R(0, H), z: i % 3, v: 0 }));
    const rings = []; let last = 0;
    return (g, t) => {
      const dt = min(.05, max(0, t - last)); last = t;
      g.drawImage(bg, 0, 0, W, H);
      if (rings.length < 26 && random() < .6) rings.push({ x: R(0, W), y: H * R(.585, .95), t });
      g.lineWidth = 1.2; for (let i = rings.length; i--;) { const r = rings[i], a = (t - r.t) / .9, q = .35 + (r.y / H - .56) * 1.8; if (a > 1 || a < 0) { rings.splice(i, 1); continue; } g.strokeStyle = `rgba(225,250,235,${(1 - a) * .6})`; g.beginPath(); g.ellipse(r.x, r.y, 30 * a * q, 9 * a * q, 0, 0, TAU); g.stroke(); if (a < .25) { g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x, r.y - 9 * q * sin(a * 4 * PI)); g.stroke(); } }
      const streak = z => { g.strokeStyle = ['rgba(235,252,245,.4)', 'rgba(240,255,250,.6)', 'rgba(248,255,252,.8)'][z]; g.lineWidth = [1, 1.5, 2.2][z]; g.beginPath(); drops.forEach(d => { if (d.z !== z) return; const v = H * (1.1 + z * .45); d.y += v * dt; d.x -= v * dt * .07; const ln = 18 + z * 15; if (d.y > H * (z ? 1.05 : .62)) { d.y = R(-60, 0); d.x = R(0, 1.1) * W; } g.moveTo(d.x, d.y); g.lineTo(d.x + ln * .07, d.y - ln); }); g.stroke(); };
      streak(0); streak(1);
      L.forEach(l => { if (random() < .025) l.k = 1; l.k *= .93; g.save(); g.translate(l.x, l.y); g.rotate(l.a + sin(t * .9 + l.p) * .025 + (l.a > PI / 2 ? -1 : 1) * l.k * .035); g.drawImage(l.c, -l.l * .1, -l.l * .7, l.l * 1.2, l.l * 1.4); g.restore(); });
      streak(2);
    };
  }

  /* ---------- 3. Calore ---------- */
  function lava(W, H) {
    const cx = W * .5, top = H * .24, base = H * .56, cr = W * .085;
    const side = (s, u) => cx + s * (cr + (W * .52) * Math.pow(u, 1.55));
    const flows = [[0, .02, .16, 7], [-.35, -.2, -.42, 5], [.4, .3, .46, 5.5]].map(([a, b, c, w], k) => { const p = []; for (let i = 0; i <= 9; i++) { const u = i / 9, sx = a + (b - a) * u * 2 * (1 - u) + (c - a) * u * u; p.push([cx + sx * (cr + W * .52 * Math.pow(u, 1.55)) + sin(i * 1.9 + k * 2) * W * .016 * u, top + 3 + (base - top) * u]); } return { p, w }; });
    const bg = layer(W, H, g => {
      g.fillStyle = grad(g, 0, 0, 0, base, '#1d0f24', '#5a1a2b', '#b83a24', '#f59142'); g.fillRect(0, 0, W, H);
      const r = seeded(17); g.fillStyle = '#ffdcae'; for (let i = 0; i < 40; i++) { g.globalAlpha = r() * .6; g.fillRect(r() * W, r() * H * .2, 1.5, 1.5); } g.globalAlpha = 1;
      glow(g, cx, top, W * .75, '255,120,50', .75);
      hill(g, W, H, H * .5, H * .02, 23, '#8a2c25');
      g.beginPath(); g.moveTo(cx - cr, top); for (let i = 0; i <= 14; i++) g.lineTo(side(1, i / 14) + sin(i * 2.3) * 3, top + (base + 20 - top) * i / 14); for (let i = 14; i >= 0; i--) g.lineTo(side(-1, i / 14) + sin(i * 1.7) * 3, top + (base + 20 - top) * i / 14);
      g.fillStyle = grad(g, 0, top, 0, base, '#5a2023', '#2e141c'); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(12,4,12,.38)'; g.beginPath(); g.moveTo(cx + cr * .3, top); g.lineTo(W * .72, base + 30); g.lineTo(W * 1.2, base + 30); g.lineTo(cx + cr, top); g.fill(); g.strokeStyle = 'rgba(255,130,70,.13)'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { const s = r() * 2 - 1, u = r() * .7; g.beginPath(); g.moveTo(cx + s * (cr + W * .52 * Math.pow(u, 1.55)), top + (base - top) * u); g.lineTo(cx + s * (cr + W * .52 * Math.pow(u + .2, 1.55)), top + (base - top) * (u + .2)); g.stroke(); } g.restore();
      g.fillStyle = '#ffb14d'; ell(g, cx, top + 1, cr, cr * .2);
      // lago di lava
      g.fillStyle = grad(g, 0, base - 8, 0, H, '#ffc35a', '#f4641f', '#a3200f', '#4c0d12'); g.fillRect(0, base, W, H - base);
    });
    const dunes = layer(W, H, g => { [[.6, -.2, .42, '#7c2a1d', '#4a1518'], [.63, 1.2, .5, '#5e1f1c', '#320e15']].forEach(([y, x, w, a, b]) => { g.fillStyle = grad(g, 0, H * y - 30, 0, H * y + H * .2, a, b); g.beginPath(); const dir = x < .5 ? 1 : -1; g.moveTo(W * x, H * (y - .05)); g.bezierCurveTo(W * (x + dir * w * .6), H * (y - .06), W * (x + dir * w), H * (y + .02), W * (x + dir * w * 1.5), H * (y + .16)); g.lineTo(W * x, H * 1.1); g.fill(); }); });
    const hot = sprite('255,150,60', 1), smoke = [sprite('70,28,34', .7), sprite('170,62,42', .45)];
    const r = seeded(3), crust = Array.from({ length: 26 }, () => ({ x: r(), y: .02 + r() * .98, w: .06 + r() * .13, p: r() * 6 }));
    const em = Array.from({ length: 70 }, () => ({ t0: -R(0, 3) })), puffs = Array.from({ length: 16 }, (_, i) => ({ o: i / 16, p: R(0, 6) }));
    return (g, t) => {
      g.drawImage(bg, 0, 0, W, H);
      puffs.forEach((p, i) => { const u = (t * .055 + p.o) % 1, s = W * (.14 + u * .5); g.globalAlpha = sin(u * PI) * .8; g.drawImage(smoke[i % 3 ? 0 : 1], cx + sin(p.p + u * 3) * W * .07 + u * W * .16 - s / 2, top - u * H * .27 - s / 2, s, s); }); g.globalAlpha = 1;
      g.globalCompositeOperation = 'lighter'; const pu = .75 + .25 * sin(t * 2.1) * sin(t * 3.7); g.globalAlpha = pu; g.drawImage(hot, cx - W * .24, top - W * .24, W * .48, W * .48); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.lineCap = g.lineJoin = 'round';
      flows.forEach(f => { const path = () => { g.beginPath(); smooth(g, f.p); }; path(); g.strokeStyle = 'rgba(255,90,20,.3)'; g.lineWidth = f.w * 3; g.stroke(); path(); g.strokeStyle = '#f2541b'; g.lineWidth = f.w * 1.4; g.stroke(); path(); g.setLineDash([26, 18]); g.lineDashOffset = -t * 26; g.strokeStyle = '#ffcf6a'; g.lineWidth = f.w * .6; g.stroke(); g.setLineDash([]); });
      crust.forEach(c => { const y = base + (H - base) * c.y * c.y, k = .35 + c.y * 1.4, x = ((c.x + t * .008 * k) % 1.3 - .15) * W, w = c.w * W * k; g.fillStyle = `rgba(66,14,18,${.45 + .2 * sin(t + c.p)})`; ell(g, x, y + sin(t * 1.2 + c.p) * 2, w, w * .17); });
      g.globalCompositeOperation = 'lighter';
      em.forEach(e => { let a = t - e.t0; if (!e.vx || a > e.l) { e.t0 = e.vx ? t : e.t0; a = t - e.t0; e.vx = R(-.2, .2) * W; e.vy = R(.25, .55) * H; e.l = R(1.1, 2.3); e.s = R(3, 9); if (a > e.l) a = 0; } const x = cx + e.vx * a, y = top - e.vy * a + .32 * H * a * a, s = e.s * (1 - a / e.l * .6); g.globalAlpha = 1 - a / e.l; g.drawImage(hot, x - s, y - s, s * 2, s * 2); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // tremolio dell'aria calda
      const y0 = floor(H * .43), hh = 4, cv = g.canvas, kx = cv.width / W, ky = cv.height / H;
      for (let y = y0; y < base + 26; y += hh) { const o = sin(y * .16 - t * 6) * 2.2 * sin((y - y0) / (base + 26 - y0) * PI); g.drawImage(cv, 0, floor(y * ky), cv.width, Math.ceil(hh * ky), o, floor(y * ky) / ky, W, Math.ceil(hh * ky) / ky); }
      g.drawImage(dunes, 0, 0, W, H);
    };
  }

  /* ---------- Firenze ---------- */
  function duomo(g, x, y, s, c) { // y = linea di terra
    const { roof, rib, wall, dark, line } = c;
    g.save(); g.translate(x, y); g.scale(s, s);
    // navata
    g.fillStyle = wall; g.fillRect(-1.5, -.5, 1.2, .5); g.fillStyle = roof; g.beginPath(); g.moveTo(-1.55, -.5); g.lineTo(-.4, -.5); g.lineTo(-.4, -.64); g.lineTo(-1.45, -.64); g.fill();
    // campanile
    g.fillStyle = wall; g.fillRect(-1.78, -1.45, .3, 1.45); g.fillStyle = line; g.fillRect(-1.81, -1.49, .36, .06); [-1.05, -.72, -.4].forEach(q => g.fillRect(-1.78, q, .3, .025)); g.fillStyle = dark; g.fillRect(-1.68, -1.36, .1, .25); g.fillRect(-1.7, -.98, .05, .18); g.fillRect(-1.61, -.98, .05, .18); g.fillRect(-1.7, -.65, .05, .18); g.fillRect(-1.61, -.65, .05, .18);
    // tribune
    g.fillStyle = wall; g.fillRect(-.68, -.42, 1.36, .42); g.fillStyle = roof;[-.45, .45].forEach(q => { g.beginPath(); g.ellipse(q, -.42, .27, .17, 0, PI, TAU); g.fill(); });
    // tamburo
    g.fillStyle = wall; g.fillRect(-.53, -.82, 1.06, .42); g.fillStyle = line; g.fillRect(-.56, -.85, 1.12, .05); g.fillStyle = dark;[-.35, 0, .35].forEach(q => ell(g, q, -.62, q ? .06 : .08, .08));
    // cupola
    const dome = k => { g.moveTo(-.53 * k, -.85); g.bezierCurveTo(-.52 * k, -1.24, -.27 * k, -1.52, -.08 * k, -1.62); };
    g.fillStyle = roof; g.beginPath(); dome(1); g.lineTo(.08, -1.62); g.bezierCurveTo(.27, -1.52, .52, -1.24, .53, -.85); g.fill();
    g.strokeStyle = rib; g.lineWidth = .03;[1, .42, -.42, -1].forEach(k => { g.beginPath(); dome(k); g.stroke(); });
    // lanterna
    g.fillStyle = wall; g.fillRect(-.075, -1.79, .15, .18); g.fillStyle = roof; g.beginPath(); g.moveTo(-.09, -1.79); g.lineTo(0, -1.96); g.lineTo(.09, -1.79); g.fill(); g.fillStyle = '#f3c766'; ell(g, 0, -1.98, .028, .028);
    g.restore();
  }

  /* ---------- 4. Galleria ---------- */
  const M = { l: '#f4ede2', m: '#cfc5ba', d: '#857b79' };
  function limb(g, x1, y1, r1, x2, y2, r2) { // forma rastremata con ombra di marmo
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -sin(a), ny = cos(a), r = max(r1, r2), sg = nx > 0 ? 1 : -1, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    g.fillStyle = abs(nx) > .25 ? grad(g, mx - nx * r * sg, my - ny * r * sg, mx + nx * r * sg, my + ny * r * sg, [0, M.m], [.3, M.l], [.62, M.m], [1, M.d]) : grad(g, 0, my - r, 0, my + r, M.l, M.m, M.d);
    g.beginPath(); g.arc(x1, y1, r1, a + PI / 2, a - PI / 2); g.arc(x2, y2, r2, a - PI / 2, a + PI / 2); g.fill();
  }
  function shape(g, pts, x0, x1) { g.fillStyle = grad(g, x0, 0, x1, 0, [0, M.m], [.3, M.l], [.65, M.m], [1, M.d]); g.beginPath(); smooth(g, pts, true); g.fill(); }
  function head(g, x, y, s, turn) {
    g.save(); g.translate(x, y); g.scale(s * turn, s);
    g.fillStyle = grad(g, -1 * turn, 0, 1 * turn, 0, [0, M.m], [.35, M.l], [.7, M.m], [1, M.d]); g.beginPath(); smooth(g, [[-.62, -.5], [0, -1.05], [.6, -.6], [.66, -.1], [.52, .55], [.2, .98], [-.12, .95], [-.5, .5], [-.66, 0]], true); g.fill();
    g.strokeStyle = 'rgba(90,80,80,.65)'; g.lineWidth = .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.02, -.18); g.lineTo(.08, .3); g.lineTo(-.04, .34); g.moveTo(-.4, -.2); g.quadraticCurveTo(-.25, -.3, -.1, -.2); g.moveTo(.18, -.2); g.quadraticCurveTo(.32, -.3, .46, -.18); g.moveTo(-.12, .58); g.quadraticCurveTo(.05, .64, .2, .57); g.stroke();
    g.fillStyle = 'rgba(90,80,80,.4)'; ell(g, -.25, -.08, .12, .06); ell(g, .32, -.08, .12, .06);
    const r = seeded(7); for (let i = 0; i < 26; i++) { const a = PI + (i % 13) / 12 * PI + (r() - .5) * .2, q = i < 13 ? .98 : .74, X = cos(a) * .74 * q, Y = -.42 + sin(a) * .74 * q; g.fillStyle = i % 2 ? M.l : M.m; ell(g, X, Y, .2, .17); g.strokeStyle = 'rgba(110,100,98,.5)'; g.lineWidth = .045; g.beginPath(); g.arc(X, Y, .09, a, a + 4.2); g.stroke(); }
    g.restore();
  }
  function david(g) { // alto 100, piedi a y=0
    limb(g, 8, -47, 7.6, 13, -25, 4.7); limb(g, 13, -25, 4.7, 17, -5, 2.6); limb(g, 17, -3, 2.4, 22, -1.6, 1.7); // gamba libera
    limb(g, -5, -47, 7.9, -5, -25, 5); limb(g, -5, -25, 5, -4, -5, 2.8); limb(g, -4, -3, 2.6, -8, -1.6, 1.8); // gamba portante
    limb(g, -16, -76, 4.6, -20, -60, 3.6); limb(g, -20, -60, 3.5, -19, -45, 2.4); limb(g, -19, -44, 2.7, -17, -39.5, 2.1); // braccio lungo il fianco
    shape(g, [[-17, -80], [-6, -84], [8, -84], [17, -79], [15, -68], [11.5, -58], [13, -48], [8, -42], [-2, -41], [-11, -46], [-11, -57], [-14, -67]], -17, 17);
    limb(g, -1, -90, 4, 0, -82, 4.8); // collo
    g.strokeStyle = 'rgba(110,98,96,.55)'; g.lineWidth = .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, -71); g.quadraticCurveTo(-7, -67.5, -.5, -71); g.quadraticCurveTo(7, -67.5, 13, -71.5); g.moveTo(-.5, -80); g.quadraticCurveTo(-1.5, -64, 0, -52); g.moveTo(-6, -62); g.quadraticCurveTo(-.5, -60.5, 6, -62); g.moveTo(-6, -57); g.quadraticCurveTo(0, -55.5, 7, -57); g.moveTo(-11, -51); g.quadraticCurveTo(-5, -46, -1.5, -43); g.moveTo(12.5, -52); g.quadraticCurveTo(7, -46, 2, -43); g.stroke();
    // drappo della fionda
    limb(g, 16, -77, 4.8, 22, -63, 3.7); limb(g, 22, -63, 3.4, 15, -79, 2.4); limb(g, 14, -80, 2.7, 11, -83, 2.2);
    g.strokeStyle = M.m; g.lineWidth = 2; g.beginPath(); g.moveTo(11, -83); g.quadraticCurveTo(-6, -84, -15, -72); g.stroke();
    // foglia di fico
    g.fillStyle = M.l; g.strokeStyle = 'rgba(110,98,96,.6)'; g.lineWidth = .6; g.beginPath(); smooth(g, [[1, -47], [5, -45.5], [4, -42], [6, -40], [1.5, -36], [-3, -40], [-1, -42], [-3, -45.5]], true); g.fill(); g.stroke();
    head(g, -1.5, -94, 6.2, -1);
  }
  function venere(g) { // figura drappeggiata, alta 96
    limb(g, -10, -72, 3.9, -14, -62, 3.3); limb(g, 11, -73, 3.9, 14, -67, 3.4);
    shape(g, [[-11, -76], [-4, -79], [5, -79], [12, -76], [10, -66], [7.5, -58], [11, -48], [-12, -48], [-8.5, -58], [-9.5, -66]], -12, 12);
    shape(g, [[-12, -53], [-3, -50], [6, -53], [13, -56], [15, -42], [13, -20], [15, 0], [-15, 0], [-12, -20], [-14, -40]], -15, 15);
    // chitone sul busto
    shape(g, [[-10, -75], [-5, -77], [0, -70], [5, -77], [10, -75], [9, -62], [11, -54], [-10, -54], [-8, -62]], -11, 11);
    g.strokeStyle = 'rgba(110,98,96,.5)'; g.lineWidth = .9; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = i / 8; g.beginPath(); g.moveTo(-10 + u * 20, -51 - sin(u * PI) * -2); g.bezierCurveTo(-13 + u * 22, -35, -7 + u * 18, -20, -13 + u * 26, -1); g.stroke(); }
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-8 + i * 3.2, -73); g.quadraticCurveTo(-5 + i * 2, -64, -8 + i * 3.4, -55); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = M.l; g.beginPath(); g.moveTo(-12, -52); g.quadraticCurveTo(0, -46, 13, -55); g.stroke();
    limb(g, 0, -84, 3, 0, -77, 3.6); head(g, 0, -88.5, 5.4, 1);
  }
  function busto(g) { limb(g, 0, -20, 5, 0, -11, 6.5); shape(g, [[-17, -8], [-9, -13], [0, -11], [9, -13], [17, -8], [14, 2], [6, 8], [-6, 8], [-14, 2]], -17, 17); limb(g, 0, 7, 4, 0, 12, 6); head(g, 0, -27, 9.5, 1); }

  function gallery(W, H) {
    const vx = W * .5, vy = H * .37, F = H * .56;
    const bg = layer(W, H, g => {
      const P = (x, y, z) => [vx + (x * W) / z, vy + (y * H) / z]; // proiezione
      const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
      const X = .62, T = -.52, B = .33, Z = 3.6;
      g.fillStyle = '#8b4a40'; g.fillRect(0, 0, W, H);
      // cielo e Firenze oltre l'arco
      const a = P(-X, T, Z), b = P(X, B, Z);
      g.fillStyle = grad(g, 0, a[1], 0, b[1], '#7fb6cf', '#cfe3dd', '#fbe3bd'); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      hill(g, W, H, b[1] - H * .035, H * .008, 13, '#9db59c');
      duomo(g, vx + W * .035, b[1] - H * .006, W * .108, { roof: '#c25a36', rib: '#fbf3e6', wall: '#efe4d3', dark: '#7d6a62', line: '#5f8a78' });
      g.fillStyle = '#c98f62'; for (let i = 0; i < 9; i++) g.fillRect(a[0] + i * W * .043, b[1] - H * (.012 + (i * 7 % 5) * .003), W * .045, H * .03);
      // parete di fondo con arco
      const ew = b[0] - a[0], ar = ew * .4, ay = vy - H * .012; g.fillStyle = '#e9d9bd'; g.beginPath(); g.rect(a[0] - 1, a[1] - 1, ew + 2, b[1] - a[1] + 2); g.moveTo(vx + ar, b[1] + 2); g.lineTo(vx + ar, ay); g.arc(vx, ay, ar, 0, PI, true); g.lineTo(vx - ar, b[1] + 2); g.closePath(); g.fill('evenodd');
      g.strokeStyle = '#8f8a80'; g.lineWidth = 3; g.beginPath(); g.moveTo(vx + ar, b[1]); g.lineTo(vx + ar, ay); g.arc(vx, ay, ar, 0, PI, true); g.lineTo(vx - ar, b[1]); g.stroke();
      // volta e lucernario
      poly('#f1e5cd', P(-X, T, .5), P(X, T, .5), P(X, T, Z), P(-X, T, Z)); poly('#d5ecf0', P(-.2, T, .5), P(.2, T, .5), P(.2, T, Z), P(-.2, T, Z));
      g.strokeStyle = '#b9a98c'; g.lineWidth = 2; for (let z = .8; z < Z; z += .35) { const p = P(-X, T, z), q = P(X, T, z); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
      // pavimento a scacchi
      for (let i = 0; i < 8; i++) for (let k = 0; k < 14; k++) { const x0 = -X + i * X / 4, z0 = .5 + k * .2214; poly((i + k) % 2 ? '#e6d8c4' : '#a7604c', P(x0, B, z0), P(x0 + X / 4, B, z0), P(x0 + X / 4, B, z0 + .2214), P(x0, B, z0 + .2214)); }
      g.fillStyle = grad(g, 0, b[1], 0, H, 'rgba(255,240,210,.35)', 'rgba(60,20,20,.4)'); g.fillRect(0, b[1], W, H - b[1]);
      // pareti rosse con cornici
      for (const s of [-1, 1]) {
        const q = P(s * X, T, Z)[0], e = P(s * X, T, .5)[0]; g.fillStyle = grad(g, e, 0, q, 0, '#7a2f33', s < 0 ? '#b4544a' : '#9a4040'); g.beginPath(); [P(s * X, T, .5), P(s * X, T, Z), P(s * X, B, Z), P(s * X, B, .5)].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill();
        poly('#e9d9bd', P(s * X, T, .5), P(s * X, T, Z), P(s * X, T + .06, Z), P(s * X, T + .06, .5)); poly('#5b2428', P(s * X, B - .05, .5), P(s * X, B - .05, Z), P(s * X, B, Z), P(s * X, B, .5));
        [[1.62, 1.98, '#33584f'], [2.14, 2.5, '#b98a4c'], [2.68, 3.1, '#4a5f7a']].forEach(([z0, z1, c]) => { poly('#d9a94e', P(s * X, -.3, z0), P(s * X, -.3, z1), P(s * X, .04, z1), P(s * X, .04, z0)); const m = .045; poly(c, P(s * X, -.27, z0 + m), P(s * X, -.27, z1 - m), P(s * X, .01, z1 - m), P(s * X, .01, z0 + m)); poly('rgba(255,235,200,.28)', P(s * X, -.12, z0 + m), P(s * X, -.2, z1 - m), P(s * X, .01, z1 - m), P(s * X, .01, z0 + m)); });
      }
    });
    const statue = (fn, h, box) => layer(box[0] * h, box[1] * h, g => { g.translate(box[0] * h / 2, box[2] * h); g.scale(h / 100, h / 100); fn(g); });
    const ped = (g, x, y, w, h) => { g.fillStyle = 'rgba(40,14,16,.35)'; ell(g, x + w * .15, y + h, w * .85, w * .16); g.fillStyle = grad(g, x - w / 2, 0, x + w / 2, 0, '#e8e0d4', '#cbbfb0', '#8e8078'); g.fillRect(x - w * .43, y, w * .86, h); g.fillStyle = '#f3ece1'; g.fillRect(x - w / 2, y - 2, w, h * .1 + 3); g.fillStyle = '#a3968b'; g.fillRect(x - w / 2, y + h * .92, w, h * .1); };
    const hd = min(H * .385, W * .86), fg = layer(W, H, g => {
      const h2 = hd * .8, hb = hd * .62;
      ped(g, W * .665, F - H * .075, W * .1, H * .075); g.drawImage(statue(busto, hb * .55, [.6, .7, .5]), W * .665 - hb * .165, F - H * .075 - hb * .55 * .62, hb * .33, hb * .385);
      ped(g, W * .85, F - H * .035, W * .24, H * .13); g.drawImage(statue(venere, h2, [.5, 1.05, 1]), W * .85 - h2 * .25, F - H * .037 - h2, h2 * .5, h2 * 1.05);
      ped(g, W * .22, F - H * .01, W * .33, H * .16); g.drawImage(statue(david, hd, [.7, 1.1, 1.05]), W * .22 - hd * .35, F - H * .012 - hd * 1.05, hd * .7, hd * 1.1);
    });
    const beam = layer(W, H, g => { g.fillStyle = grad(g, 0, 0, 0, H * .75, 'rgba(255,244,214,.5)', 'rgba(255,244,214,0)'); g.beginPath(); g.moveTo(W * .3, 0); g.lineTo(W * .52, 0); g.lineTo(W * .42, H * .75); g.lineTo(-W * .12, H * .75); g.fill(); });
    const mote = sprite('255,246,220', 1), ms = Array.from({ length: 38 }, () => ({ x: random(), y: random() * .65, p: R(0, 6), s: R(1.5, 4.5), v: R(.004, .014) }));
    return (g, t) => {
      g.drawImage(bg, 0, 0, W, H); g.drawImage(fg, 0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .26 + .1 * sin(t * .5); g.drawImage(beam, sin(t * .16) * W * .1, 0, W, H); g.globalAlpha = .13 + .07 * sin(t * .4 + 2); g.drawImage(beam, W * .38 + sin(t * .13) * W * .06, 0, W, H);
      ms.forEach(m => { const y = ((m.y - t * m.v) % .65 + .65) % .65; g.globalAlpha = .35 + .35 * sin(t * 1.3 + m.p); g.drawImage(mote, m.x * W + sin(t * .3 + m.p) * 18, y * H, m.s * 2, m.s * 2); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    };
  }

  /* ---------- 5. La vasca al tramonto ---------- */
  function pool(W, H) {
    const y0 = H * .27, U = min(W, H * .6);
    const bg = layer(W, H, g => {
      g.fillStyle = grad(g, 0, 0, 0, y0, '#1b3d5c', '#7a6a8a', '#f0a378', '#fbd29a'); g.fillRect(0, 0, W, H);
      const r = seeded(19); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = r() * .8; ell(g, r() * W, r() * H * .12, .9, .9); } g.globalAlpha = 1;
      hill(g, W, H, y0 - H * .035, H * .008, 21, '#8a6f86'); duomo(g, W * .53, y0 - H * .008, U * .19, { roof: '#a34a37', rib: '#f6d9bf', wall: '#d9b6a0', dark: '#5b4150', line: '#6d6a72' });
      g.fillStyle = '#6a4f64'; for (let i = 0; i < 16; i++) { const h = H * (.012 + (i * 7 % 5) * .0035); g.fillRect(i * W / 15 - 6, y0 - h, W / 14, h + 4); g.fillStyle = i % 2 ? '#5a4259' : '#6a4f64'; }
      g.fillStyle = grad(g, 0, y0, 0, H, '#f2c59d', [.08, '#69b8b4'], [.35, '#1b8288'], [1, '#08363f']); g.fillRect(0, y0, W, H - y0);
    });
    const palms = layer(W, H, g => { [[-.02, .02, 1], [1.02, .0, -1]].forEach(([x, y, d]) => { const X = W * x, Y = H * (.1 + y); g.strokeStyle = '#12303a'; g.lineWidth = U * .03; g.beginPath(); g.moveTo(X - d * U * .03, H); g.quadraticCurveTo(X + d * U * .05, H * .4, X + d * U * .02, Y); g.stroke(); for (let i = 0; i < 9; i++) { g.save(); g.translate(X + d * U * .02, Y); g.scale(d, 1); g.rotate(-1.9 + i * .42); frond(g, U * (.36 + (i % 3) * .05), i % 2 ? '#12303a' : '#1b4a4c'); g.restore(); } }); });
    const st = sprite('235,246,244', .42), ps = Array.from({ length: 16 }, (_, i) => ({ x: R(-.1, 1), o: i / 16, p: R(0, 6) }));
    return (g, t) => {
      g.drawImage(bg, 0, 0, W, H); g.lineCap = 'round';
      for (let i = 0; i < 60; i++) { const u = i / 60, y = y0 + 6 + (H - y0) * u * u, w = W * (.03 + u * .16), x = ((i * .618) % 1 + sin(t * .35 + i) * .035) * W; g.strokeStyle = `rgba(225,250,240,${(.2 + .2 * sin(t * 1.5 + i * 2)) * (1 - u * .5)})`; g.lineWidth = 1 + u * 2.5; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + sin(t + i) * 5 * (u + .3), x + w, y); g.stroke(); }
      ps.forEach(p => { const u = (t * .05 + p.o) % 1, s = W * (.3 + u * .5); g.globalAlpha = sin(u * PI) * .75; g.drawImage(st, p.x * W + sin(t * .2 + p.p) * 24 - s / 4, H * (.62 - u * .5), s, s); }); g.globalAlpha = 1;
      g.drawImage(palms, 0, 0, W, H);
    };
  }
  return { lights, birds, rain, lava, gallery, pool, DPR };
})();
