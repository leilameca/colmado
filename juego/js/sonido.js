// Sonido sintetizado en el momento: composición propia, sin grabaciones de terceros.
const Sonido = (() => {
  let ctx, mus, efe, timer, paso = 0, prox = 0, vol = { musica: 4, efectos: 7 };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function inicia() { // el navegador exige un toque antes de sonar
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      mus = ctx.createGain(); efe = ctx.createGain(); mus.connect(ctx.destination); efe.connect(ctx.destination); ajusta(vol);
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (!timer) { prox = ctx.currentTime + .1; timer = setInterval(agenda, 60); }
  }
  function ajusta(a) { vol = a; if (ctx) { mus.gain.value = (a.musica / 10) ** 2 * .5; efe.gain.value = (a.efectos / 10) ** 2 * .8; } }
  function nota(sal, f, t, d, tipo, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g).connect(sal); o.start(t); o.stop(t + d + .02); return o;
  }
  let ruido;
  function roce(sal, t, d, v, f) {
    if (!ruido) { ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; b.type = 'highpass'; b.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(sal); s.start(t); s.stop(t + d);
  }
  // Güira, tambora, bajo y melodía en 4 compases que varían.
  const ACORDES = [[48, 64, 67, 72], [53, 65, 69, 72], [55, 62, 67, 71], [48, 64, 67, 76]];
  const MELO = [0, null, 2, 3, null, 2, 1, null, 3, null, 2, null, 1, 2, null, null];
  function agenda() {
    if (!ctx || document.hidden || !vol.musica) { if (ctx) prox = Math.max(prox, ctx.currentTime + .1); return; }
    const c = 60 / 132 / 4;
    while (prox < ctx.currentTime + .2) {
      const i = paso % 16, a = ACORDES[Math.floor(paso / 16) % 4], vuelta = Math.floor(paso / 64) % 4;
      roce(mus, prox, i % 4 ? .035 : .08, i % 4 ? .1 : .18, 6000);
      if ([0, 6, 8, 12, 14].includes(i)) nota(mus, i === 8 ? 150 : 105, prox, .13, 'sine', .4);
      if (i % 8 === 0 || i === 6) nota(mus, hz(a[0] + (i === 6 ? 7 : 0)), prox, .24, 'triangle', .45);
      const m = MELO[(i + vuelta * 3) % 16]; if (m !== null && vuelta !== 3) nota(mus, hz(a[m || 1] + (vuelta === 2 ? 12 : 0)), prox, .18, 'triangle', .2);
      prox += c; paso++;
    }
  }
  function moto(t) { // se acerca y se aleja
    const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; b.type = 'lowpass'; b.frequency.value = 420;
    o.frequency.setValueAtTime(74, t); o.frequency.linearRampToValueAtTime(98, t + 1); o.frequency.linearRampToValueAtTime(62, t + 2.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + 1); g.gain.linearRampToValueAtTime(0, t + 2.4); o.connect(b).connect(g).connect(efe); o.start(t); o.stop(t + 2.5);
  }
  let agua, moja = false;
  function lluvia(si) { // aguacero sobre el zinc
    if (!ctx || si === moja) return; moja = si;
    if (!agua) {
      const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (Math.random() < .004 ? 1 : .35);
      const o = ctx.createBufferSource(), f = ctx.createBiquadFilter(); agua = ctx.createGain(); agua.gain.value = 0; o.buffer = b; o.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .4; o.connect(f).connect(agua).connect(efe); o.start();
    }
    agua.gain.setTargetAtTime(si ? .22 : 0, ctx.currentTime, .6);
  }
  const S = {
    motor: moto, tel: t => { for (const d of [0, .55]) for (let i = 0; i < 7; i++) nota(efe, i % 2 ? 1319 : 1047, t + d + i * .055, .07, 'triangle', .22); },
    domino: t => { roce(efe, t, .05, .25, 2200); nota(efe, 1180, t, .04, 'triangle', .16); }, perro: t => { for (const d of [0, .2]) nota(efe, 400, t + d, .13, 'sawtooth', .13).frequency.exponentialRampToValueAtTime(180, t + d + .12); },
    toque: t => nota(efe, 520, t, .06, 'triangle', .3), pone: t => { nota(efe, 392, t, .08, 'triangle', .4); nota(efe, 587, t + .05, .09, 'triangle', .35); },
    moneda: t => { nota(efe, 1568, t, .12, 'triangle', .28); nota(efe, 2093, t + .04, .16, 'sine', .2); },
    caja: t => { roce(efe, t, .06, .4, 2500); [1047, 1319, 1568].forEach((f, i) => nota(efe, f, t + .06 + i * .05, .3, 'triangle', .3)); },
    error: t => { nota(efe, 196, t, .14, 'square', .14); nota(efe, 156, t + .11, .2, 'square', .14); },
    llega: t => { nota(efe, 880, t, .2, 'sine', .25); nota(efe, 659, t + .13, .28, 'sine', .25); },
    apagon: t => { const o = nota(efe, 320, t, .8, 'sawtooth', .2); o.frequency.exponentialRampToValueAtTime(40, t + .75); },
    logro: t => [523, 659, 784, 1047].forEach((f, i) => nota(efe, f, t + i * .09, .34, 'triangle', .32))
  };
  return { inicia, ajusta, lluvia, toca: n => { if (ctx && vol.efectos) S[n](ctx.currentTime); } };
})();
