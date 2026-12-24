(() => {
  const $ = s => document.getElementById(s), show = (id, on = true) => { $(id).hidden = !on; };
  const sc = $('scene'), fc = $('fog'), g = sc.getContext('2d'), f = fc.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const STEPS = [
    { scene: 'birds', piece: 'NA', q: 'Non ho spartito e non ho maestro, eppure ogni mattina apro il concerto. Chi sono?', o: ['Il vento tra i rami', 'Il canto degli uccellini', 'Una campana lontana'], ok: 1, hint: 'Ascolta bene, e tocca chi sta sul ramo.', win: 'Il canto degli uccellini' },
    { scene: 'rain', piece: 'S', q: 'Cado dal cielo ma sono calda. Dove passo io la foresta diventa più verde. Chi sono?', o: ['La pioggia tropicale', 'La rugiada', 'Una cascata di montagna'], ok: 0, hint: 'Guarda da dove arrivano le gocce.', win: 'La pioggia tropicale' },
    { scene: 'lava', piece: 'MA', q: 'Non mi vedi, ma ti faccio sudare. Vivo nella lava, nel deserto e in una stanza di legno. Chi sono?', o: ['La sete', 'La sabbia', 'Il calore'], ok: 2, hint: 'In una stanza di legno si sta seduti, in silenzio, con un asciugamano.', win: 'Il calore' },
    { scene: 'gallery', piece: 'A', q: 'Stiamo ferme da secoli e tutti vengono a guardarci. Siamo di marmo e a Firenze siamo di casa. Chi siamo?', o: ['Le guardie', 'Le sculture', 'Le colonne'], ok: 1, hint: 'Una di noi ha sfidato Golia.', win: 'Le sculture' }
  ];
  let W, H, draw, name = 'birds', t = 0, prev = 0, step = -1, fogOn = true, fade = 0, onClear = null, wiping = false, fadeLen = 1.1;
  let cells, need, runs = [];

  function size() {
    W = innerWidth; H = innerHeight;
    for (const c of [sc, fc]) { c.width = Math.round(W * Scenes.DPR); c.height = Math.round(H * Scenes.DPR); }
    draw = Scenes[name](W, H);
  }
  function setScene(n) { name = n; draw = Scenes[n](W, H); }

  /* ----- vapore sul vetro ----- */
  function mist() {
    fogOn = true; fade = 0; runs = []; fc.style.opacity = 1; fc.style.pointerEvents = 'auto';
    g.setTransform(Scenes.DPR, 0, 0, Scenes.DPR, 0, 0); draw(g, t);
    const s = document.createElement('canvas'); s.width = 14; s.height = Math.max(14, Math.round(14 * H / W)); const q = s.getContext('2d'); q.imageSmoothingQuality = 'high';
    // riduzione a passi: sfocatura che funziona anche su Safari
    let src = sc; for (const w of [224, 56]) { const m = document.createElement('canvas'); m.width = w; m.height = Math.round(w * H / W); m.getContext('2d').drawImage(src, 0, 0, m.width, m.height); src = m; }
    q.drawImage(src, 0, 0, s.width, s.height);
    f.setTransform(Scenes.DPR, 0, 0, Scenes.DPR, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, W, H); f.imageSmoothingQuality = 'high'; f.drawImage(s, 0, 0, W, H);
    f.fillStyle = 'rgba(214,229,228,.72)'; f.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 260; i++) { const r = Math.random() * 1.1 + .3; f.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(40,80,88,.13)'; f.beginPath(); f.arc(Math.random() * W, Math.random() * H, r, 0, 7); f.fill(); }
    cells = new Set();
  }
  const CW = 12, CH = 18;
  function rub(x, y, r) {
    f.globalCompositeOperation = 'destination-out';
    const q = f.createRadialGradient(x, y, r * .45, x, y, r); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = q; f.beginPath(); f.arc(x, y, r, 0, 7); f.fill();
    const cw = W / CW, ch = H / CH, k = r * .75;
    for (let i = Math.max(0, x - k) / cw | 0; i <= Math.min(CW - 1, (x + k) / cw); i++) for (let j = Math.max(0, y - k) / ch | 0; j <= Math.min(CH - 1, (y + k) / ch); j++) cells.add(i * 100 + j);
  }
  function drip(x, y) { runs.push({ x, y, v: 20 + Math.random() * 70, r: 1.8 + Math.random() * 2, end: y + 50 + Math.random() * H * .35 }); }
  function runDrips(dt) {
    f.globalCompositeOperation = 'destination-out'; f.fillStyle = 'rgba(0,0,0,.8)';
    runs = runs.filter(d => { const s = d.v * dt * (.4 + Math.random() * 1.2); f.beginPath(); f.arc(d.x += (Math.random() - .5) * .5, d.y += s, d.r, 0, 7); f.fill(); return d.y < d.end; });
  }
  function clearFog() { if (!fogOn || fade) return; fade = .001; fc.style.pointerEvents = 'none'; show('wipe', false); }
  let last = null;
  fc.addEventListener('pointerdown', e => { if (!wiping || fade) return; last = [e.clientX, e.clientY]; rub(...last, 44); try { fc.setPointerCapture(e.pointerId); } catch (_) {} });
  fc.addEventListener('pointermove', e => {
    if (!last || fade) return;
    const x = e.clientX, y = e.clientY, d = Math.hypot(x - last[0], y - last[1]), n = Math.ceil(d / 12);
    for (let i = 1; i <= n; i++) rub(last[0] + (x - last[0]) * i / n, last[1] + (y - last[1]) * i / n, 44);
    if (d > 6 && Math.random() < .16 && runs.length < 14) drip(x + (Math.random() - .5) * 50, y + 36);
    last = [x, y];
    if (cells.size > CW * CH * .4) clearFog();
  });
  for (const ev of ['pointerup', 'pointercancel']) fc.addEventListener(ev, () => last = null);
  $('wipe').addEventListener('click', clearFog);

  /* ----- prologo ----- */
  const PROLOGO = [
    { p: [['Ciao Bebi', 'mano saluto']], cuore: true, hold: 2600 },
    { p: [['Eccoci al secondo episodio di:']], hold: 1500 },
    { p: [['Regali digitali da parte del tuo fidanzato.', 'mano']], hold: 2800, boom: true },
    { p: [['Siccome il tuo fidanzato è molto fissato con l’intelligenza artificiale']], hold: 2000 },
    { p: [['e ogni tanto parla più con Claude che con te,']], hold: 2400, boom: true },
    { p: [['si farà perdonare con un bel regalo.', 'mano']], hold: 2600, riser: true }
  ];
  const PASSO = 330; // millisecondi tra una parola e l'altra
  const SCHERZO = [
    { p: [['Naaah…', 'mano saluto']], hold: 900, fx: 'naah' },
    { p: [['Asmana l’abbiamo già vissuta.', 'mano']], hold: 1500 },
    { p: [['Andiamo alla ricerca di altri posti stupendi.', 'mano']], hold: 1900 }
  ];
  let beat = -1, timer = 0, copione = PROLOGO, palco = 'frase', dopo = null;
  function prologo() {
    beat = -1; copione = PROLOGO; palco = 'frase'; dopo = viaPrologo; clearTimeout(timer); $('frase').replaceChildren(); $('frase').className = 'frase'; $('prologo').className = 'prologo'; $('start').hidden = true; show('prologo');
    Sound.play('suspense'); timer = setTimeout(avanti, calm ? 300 : 2200);
  }
  function avanti() {
    clearTimeout(timer); const b = copione[++beat], box = $(palco);
    if (!b) return dopo();
    box.classList.add('esce');
    timer = setTimeout(() => {
      box.replaceChildren(); box.classList.remove('esce'); let n = 0;
      b.p.forEach(([txt, cls]) => { const p = el('p', cls); txt.split(' ').forEach(w => { const s = el('span', '', w); s.style.animationDelay = n++ * PASSO + 'ms'; p.append(s, ' '); }); box.append(p); });
      if (b.cuore) { const s = el('span', 'cuore'); s.style.animationDelay = n++ * PASSO + 500 + 'ms'; s.append(el('i', '', '❤️')); box.lastChild.append(s); }
      if (b.boom) Sound.boom(); if (b.fx) Sound.fx(b.fx);
      const len = n * PASSO + 900 + b.hold; if (b.riser) Sound.riser(len / 1000);
      timer = setTimeout(avanti, len);
    }, beat ? 950 : 0);
  }
  function viaPrologo() {
    Sound.stop(); $('frase').classList.add('esce');
    timer = setTimeout(() => { go(0); $('prologo').classList.add('via'); timer = setTimeout(() => show('prologo', false), 2300); }, 1100);
  }

  /* ----- finale: scherzetto, neve, piscina ----- */
  function scherzetto() {
    // per un attimo sembra che il regalo si apra davvero...
    show('final', false); fadeLen = 1.1; clearFog(); Sound.fx('stupore');
    timer = setTimeout(() => {
      Sound.stop(); mist(); fc.style.pointerEvents = 'none'; if (fc.animate) fc.animate([{ opacity: 0 }, { opacity: 1 }], 700);
      $('scherzo').replaceChildren(); $('scherzo').className = 'frase scherzo'; show('scherzo'); beat = -1; copione = SCHERZO; palco = 'scherzo'; dopo = vetta; timer = setTimeout(avanti, 500);
    }, 2300);
  }
  function vetta() {
    $('scherzo').classList.add('esce');
    timer = setTimeout(() => {
      show('scherzo', false); Scenes.neve.reset(); setScene('neve'); mist(); fc.style.pointerEvents = 'none'; Sound.play('vetta'); fadeLen = 3.2;
      onClear = () => { fadeLen = 1.1; posaTocchi(); tocchi.forEach(b => b.disabled = false); show('vetta'); }; clearFog();
    }, 1000);
  }
  const tocchi = [...document.querySelectorAll('.tocca')];
  function posaTocchi() { if (name === 'neve') tocchi.forEach((b, i) => { const [x, y, w, h] = draw.where(i); b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; }); }
  tocchi.forEach((b, i) => b.addEventListener('click', () => {
    b.disabled = true; Sound.chime();
    if (draw.tap(i)) timer = setTimeout(() => { show('vetta', false); if (calm) { draw.end(); logo(); } else draw.start(); }, 900);
  }));
  Scenes.neve.on = n => {
    if (n === 'via' || n === 'riparte') Sound.play('discesa');
    if (n === 'cade') { Sound.play('vetta'); Sound.fx('capriola'); }
    if (n === 'tonfo') Sound.fx('tonfo');
    if (n === 'ride') { Sound.fx('risata'); setTimeout(() => Sound.fx('risataLui'), 1500); }
    if (n === 'salto') { Sound.stop(); Sound.fx('salto'); }
    if (n === 'tuffo1' || n === 'tuffo0') Sound.fx('tuffo');
    if (n === 'tuffo0') Sound.play('pool');
    if (n === 'fine') logo();
  };
  function logo() {
    save(1); $('logo').className = 'logo'; show('logo');
    timer = setTimeout(() => { Sound.chime(); biglietto(); $('logo').classList.add('via'); timer = setTimeout(() => show('logo', false), 1200); }, 4600);
  }
  function biglietto() { show('voucher'); $('voucher').scrollTop = 0; document.querySelector('.ticket').focus({ preventScroll: true }); }

  /* ----- ciclo ----- */
  function frame(ms) {
    const dt = Math.min(.05, (ms - prev) / 1000 || 0); prev = ms; t += calm && name !== 'neve' ? dt * .3 : dt;
    g.setTransform(Scenes.DPR, 0, 0, Scenes.DPR, 0, 0); draw(g, t);
    if (fogOn) {
      if (runs.length) runDrips(dt);
      if (fade) { fade += dt / fadeLen; fc.style.opacity = Math.max(0, 1 - fade); if (fade >= 1) { fogOn = false; const cb = onClear; onClear = null; cb && cb(); } }
    }
    requestAnimationFrame(frame);
  }

  /* ----- percorso ----- */
  function go(i) {
    step = i; show('sheet', false); $('sheet').replaceChildren();
    if (i >= STEPS.length) return last_();
    const s = STEPS[i]; setScene(s.scene); mist(); wiping = true; Sound.play(s.scene);
    $('wipe').textContent = i ? 'Pulisci anche questo' : 'Passa il dito sul vetro'; show('wipe');
    onClear = () => { wiping = false; ask(s); };
  }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  function ask(s) {
    const b = $('sheet'), opts = el('div', 'opts'), hint = el('p', 'hint'); b.replaceChildren(el('p', 'riddle', s.q), opts, hint);
    s.o.forEach((o, i) => { const k = el('button', '', o); k.type = 'button'; k.onclick = () => { if (i === s.ok) return won(s); Sound.nope(); k.disabled = true; hint.textContent = s.hint; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }; opts.append(k); });
    b.classList.remove('shake'); show('sheet');
  }
  function won(s) {
    Sound.chime(); const r = el('div', 'right'), n = el('button', 'btn', step < 3 ? 'Vai al prossimo vetro' : 'Vai all’ultimo vetro'); n.type = 'button';
    r.append(el('h2', '', s.win), el('p', '', step ? 'Ecco un altro pezzo di parola.' : 'Sul vetro è rimasto un pezzo di parola. Tienilo a mente.'), el('div', 'piece', s.piece), n); n.onclick = () => go(step + 1);
    $('sheet').classList.remove('shake'); $('sheet').replaceChildren(r); n.focus({ preventScroll: true });
  }
  let tries = 0;
  function last_() {
    setScene('pool'); mist(); wiping = false; fc.style.pointerEvents = 'none'; Sound.play('pool'); tries = 0; $('msg').textContent = ''; $('word').value = '';
    $('pieces').replaceChildren(...STEPS.map(s => el('span', '', s.piece))); show('final');
  }
  $('form').addEventListener('submit', e => {
    e.preventDefault(); const w = $('word').value.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
    if (/asman/.test(w)) { $('word').blur(); Sound.chime(); return scherzetto(); }
    if (!w) { $('msg').textContent = 'Scrivi la parola sulla riga.'; return; }
    Sound.nope(); $('msg').textContent = ['Non è questa. Usa tutti e quattro i pezzi.', 'Quasi. Comincia con A.', 'Comincia con A, poi S. In fondo c’è NA.'][Math.min(tries++, 2)];
    $('form').classList.remove('shake'); void $('form').offsetWidth; $('form').classList.add('shake');
  });
  const save = v => { try { v ? localStorage.setItem('regalo-neve', '1') : localStorage.removeItem('regalo-neve'); } catch (_) {} }, saved = () => { try { return localStorage.getItem('regalo-neve'); } catch (_) { return null; } };

  function sound() { Sound.start(); show('sound'); }
  $('start').onclick = e => { e.stopPropagation(); sound(); prologo(); };
  // un tocco passa alla frase successiva
  $('prologo').onclick = () => { if (beat >= 0 && beat < PROLOGO.length && !$('frase').classList.contains('esce')) avanti(); };
  $('again').onclick = () => { save(0); show('voucher', false); sound(); prologo(); };
  $('sound').onclick = e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); Sound.mute(!on); };
  Sound.onSing = (i, d) => { if (draw.sing) draw.sing(i, d); };
  // tocca un uccellino e lui canta
  sc.addEventListener('pointerdown', e => { if (!draw.hit) return; const i = draw.hit(e.clientX, e.clientY); if (i >= 0) draw.sing(i, Sound.sing(i) || .8); });

  let lw = innerWidth;
  addEventListener('resize', () => { // la tastiera cambia solo l'altezza: in quel caso non si ridisegna
    if (innerWidth === lw && document.activeElement === $('word')) return; lw = innerWidth; const was = fogOn; size(); posaTocchi(); if (was) { mist(); if (step >= 4) fc.style.pointerEvents = 'none'; }
  });

  size();
  if (saved()) { step = 5; setScene('neve'); draw.end(); fogOn = false; fc.style.opacity = 0; fc.style.pointerEvents = 'none'; show('prologo', false); show('voucher'); }
  else mist();
  requestAnimationFrame(frame);
})();
