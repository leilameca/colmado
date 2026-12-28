// Dibuja el colmado y mueve a los clientes. No conoce las reglas: recibe el estado y lo pinta.
const Escena = (() => {
  const $ = id => document.getElementById(id);
  let zoom = 1, panX = 0, panY = 0, firma = '', modo = '', nDefs = 0, base = { k: 1, x: 0, y: 0 };

  function refrescaDefs() { // los degradados se registran al dibujar
    const n = Object.keys(defs).length;
    if (n !== nDefs) { nDefs = n; $('defs').innerHTML = Object.values(defs).join(''); }
  }
  const producto = id => { const s = `<svg class="pic" viewBox="-54 -108 108 120" aria-hidden="true">${PR[id]()}</svg>`; refrescaDefs(); return s; };
  const retrato = (k, ex = 'normal') => { const s = `<svg class="cara" viewBox="-40 -154 80 80" aria-hidden="true">${ch({ ...PJ[k], k: 1, lleva: '' }, { v: 'q', ex })}</svg>`; refrescaDefs(); return s; };
  const figura = c => { const s = `<svg class="figura" viewBox="-46 -160 92 172" aria-hidden="true">${ch(c, { v: 'f' })}</svg>`; refrescaDefs(); return s; };
  const icono = (n, w = 2.4) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const logotipo = () => { const s = `<svg class="logo" viewBox="0 -6 770 460" role="img" aria-label="Mi Colmadito RD">${logo()}</svg>`; refrescaDefs(); return s; };
  const pieza = (s, vb) => { const r = `<svg class="pieza" viewBox="${vb}" aria-hidden="true">${s}</svg>`; refrescaDefs(); return r; };

  function avatar(s) {
    const b = PJ[s.avatar];
    PJ.yo = { ...b, skin: s.piel || b.skin, top: s.camisa || b.top };
    LETRERO = (s.nombre || 'Mi Colmadito').toUpperCase().replace(/[<>&"]/g, '');
  }

  const cuantos = (s, id, n) => s.inv[id].q ? Math.max(1, Math.min(n, Math.round(s.inv[id].q / PRODUCTOS[id].cap * n * 1.6))) : 0;
  function estante(s, x, w, filas, nm, minimo = 0) {
    const d = .45, gp = .6, alto = filas.length * gp;
    let r = box(x, .02, 0, w, .05, alto + .1, dk(C.mad, .18));
    filas.forEach((f, i) => {
      const z = i * gp, n = f.reduce((a, c) => a + c[1], 0); let c = 0;
      r += box(x, .07, z, w, d, .07, C.mad);
      for (const [id, hueco] of f) {
        const v = minimo && s.inv[id].q <= PRODUCTOS[id].cap * minimo ? 0 : cuantos(s, id, hueco), x0 = x + c / n * w, x1 = x + (c + hueco) / n * w; let t = '';
        for (let j = 0; j < v; j++) t += pr(id, x + (c + j + .5) * w / n, .34, z + .07, .38);
        t += poly([P(x0, .5, z), P(x1, .5, z), P(x1, .3, z + .55), P(x0, .3, z + .55)], '#fff', 'opacity="0"');
        r += `<g data-p="${id}" class="toca">${t}</g>`; c += hueco;
      }
    });
    r += box(x + w - .05, .02, 0, .07, d + .05, alto + .12, C.mad) + box(x - .02, .02 + d, 0, .06, .05, alto + .12, lt(C.mad, .12));
    return g(nm, r);
  }

  // Redibuja el local solo cuando cambia algo que se ve.
  function local(s, noche) {
    const f = JSON.stringify([Object.keys(PRODUCTOS).map(id => cuantos(s, id, 4)), s.mejoras, noche, s.avatar, s.piel, s.camisa]);
    if (f === firma && modo === 'local') return;
    firma = f; modo = 'local'; avatar(s);
    const pz = (id, x, y, z, k) => {
      const p = P(x, y, z);
      return `<g data-p="${id}" class="toca">${s.inv[id].q ? at(p[0], p[1], k, PR[id]()) : ''}<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 16)}" rx="27" ry="24" fill="#fff" opacity="0"/></g>`;
    };
    $('fondo').innerHTML = vecindario() + interior({
      cli: null, fila: [], av: 'yo', noche, n2: s.mejoras.nevera, inv: s.mejoras.inversor, est2: s.mejoras.estante, sinref: !s.inv.refresco.q, pz,
      estante: () => estante(s, .95, 3.1, [[['jabon', 4], ['aceite', 3]], [['cafe', 4], ['espaguetis', 3]], [['papitas', 4], ['salami', 3]]], 'Estante'),
      estante2: () => estante(s, 4.12, 1.35, [[['aceite', 3]], [['cafe', 3]], [['papitas', 3]]], 'Estante_nuevo', .5)
    }) + mata(7, 5.8, 1.2) + poste(-1.6, 6.6, 4.4);
    refrescaDefs();
  }
  const vecindario = () => casa(-4.4, -.6, 2.9, 2.5, 2.4, '#E9A06B', '#B9C2C0') + casa(-4.4, 2.6, 2.9, 2.2, 2.3, '#7FA9C9', '#C97B5C') + casa(1, -4.6, 2.8, 3, 2.4, '#D98A9A', '#B9C2C0') + casa(4.4, -4.2, 3, 2.8, 2.6, '#E8C766', '#C97B5C') + casa(7.6, -1.2, 2.8, 2.8, 2.3, '#8FBF92', '#B9C2C0') + casa(7.6, 2.2, 2.6, 2.4, 2.4, '#C9A2CF', '#C97B5C');
  function calle(s) {
    avatar(s); modo = 'calle'; firma = '';
    $('gente').innerHTML = '';
    $('fondo').innerHTML = poly([P(-14, 6.9), P(18, 6.9), P(18, 10), P(-14, 10)], '#6D6A75') + poly([P(-14, 8.4), P(18, 8.4), P(18, 8.5), P(-14, 8.5)], '#E8D9A8', 'opacity=".5"') + box(-14, 5.05, -.12, 32, 1.85, .1, '#C9BDA9') + vecindario() + fachada();
    refrescaDefs();
  }

  /* ---------- cámara ---------- */
  const lateral = () => innerWidth >= 800 || innerWidth > innerHeight;
  function encuadra() {
    const w = innerWidth, h = innerHeight, lado = lateral(), enCalle = modo === 'calle';
    const ancho = lado ? w - Math.min(400, w * .42) : w, alto = lado ? h - 60 : h * .56;
    let k = lado ? Math.min(ancho / 880, alto / 650) : Math.max(w / 527, .6);
    if (enCalle) k = lado ? Math.min(ancho / 950, h / 780) : w / 640;
    base = { k, x: enCalle && lado ? w - ancho / 2 - 10 : ancho * (lado ? .5 : .525), y: enCalle ? (lado ? h * .45 : 330 * k + 130) : lado ? 66 + 236 * k + Math.max(0, (alto - 610 * k) / 2) : 70 + 236 * k };
    aplica();
  }
  function aplica() {
    const lim = 320 * base.k * zoom; panX = Math.max(-lim, Math.min(lim, panX)); panY = Math.max(-lim, Math.min(lim, panY));
    if (modo === 'calle') { panX = panY = 0; zoom = 1; }
    $('camara').setAttribute('transform', `translate(${f1(base.x + panX)} ${f1(base.y + panY)}) scale(${(base.k * zoom).toFixed(3)})`);
  }
  const acerca = f => { zoom = Math.max(.8, Math.min(1.4, zoom * f)); aplica(); };
  function controles() {
    const m = $('mundo'), dedos = new Map(); let sep = 0, movio = 0;
    m.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movio = 0; sep = 0; });
    addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a) return;
      if (dedos.size === 1) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; movio += Math.abs(dx) + Math.abs(dy); if (movio > 8) { panX += dx; panY += dy; aplica(); } }
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sep) acerca(d / sep); sep = d; movio = 99; }
    });
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { dedos.delete(e.pointerId); sep = 0; });
    m.addEventListener('wheel', e => { e.preventDefault(); acerca(e.deltaY < 0 ? 1.06 : .94); }, { passive: false });
    addEventListener('resize', encuadra);
    return () => movio > 8; // ¿fue arrastre y no toque?
  }

  /* ---------- clientes ---------- */
  function pintaCliente(c) {
    if (!c.el) { c.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); c.el.dataset.cli = c.k; $('gente').appendChild(c.el); }
    const ps = c.anda ? (c.paso ? 'anda' : 'idle') : c.pose || 'idle', f = ps + c.ex + (c.anda && c.sale);
    if (c.f !== f) { c.f = f; const s = ch(PJ[c.k], { pose: ps, ex: c.ex }); c.el.innerHTML = c.anda && c.sale && c.k !== 'ramon' ? `<g transform="scale(-1 1)">${s}</g>` : s; refrescaDefs(); }
    const p = P(c.x, c.y); c.el.setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1] - (c.anda && c.paso ? 2 : 0))}) scale(.86)`);
  }
  function mueve(gente, dt, calma) {
    for (const c of gente) {
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), v = 1.9 * dt;
      if (calma || d <= v) { c.x = c.tx; c.y = c.ty; c.anda = false; } else { c.x += dx / d * v; c.y += dy / d * v; c.anda = true; c.reloj = (c.reloj || 0) + dt; c.paso = Math.floor(c.reloj * 6) % 2; }
      pintaCliente(c);
    }
    const capa = $('gente'), orden = [...gente].sort((a, b) => a.y - b.y); // el de adelante tapa al de atrás
    orden.forEach((c, i) => { if (capa.children[i] !== c.el) capa.insertBefore(c.el, capa.children[i] || null); });
  }
  const quita = c => { if (c.el) c.el.remove(); c.el = null; };
  function luz(minuto, sinLuz) {
    const t = Math.max(0, Math.min(1, (minuto - 1050) / 150));
    $('noche').style.opacity = sinLuz ? .58 : t * .34;
    $('mundo').classList.toggle('oscuro', sinLuz || t > .5);
  }
  return { producto, retrato, figura, icono, logotipo, pieza, local, calle, encuadra, acerca, controles, mueve, quita, luz, lateral, refrescaDefs };
})();
