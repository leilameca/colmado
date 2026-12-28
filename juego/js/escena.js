// Dibuja el colmado y mueve a los clientes. No conoce las reglas: recibe el estado y lo pinta.
const Escena = (() => {
  const $ = id => document.getElementById(id);
  let zoom = 1, panX = 0, panY = 0, firma = '', modo = '', nDefs = 0, base = { k: 1, x: 0, y: 0 }, cam = base, ped = { general: true, foco: null }, borde = 0, vuelve = false, miraS = 0;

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

  /* ---------- mercancía a la vista ---------- */
  const K = { huevo: .26, pan: .3, jabon: .34, platano: .32 }, k0 = id => K[id] || .38;
  const visibles = (q, lleno, n) => q ? Math.min(n, Math.max(1, Math.ceil(q / lleno * n))) : 0;
  const toca = (id, s) => `<g data-p="${id}" class="toca">${s}</g>`;
  function armazon(x, w, filas) { // tabla del fondo; las repisas van con su mercancía
    const h = filas * .6;
    return [box(x, .02, 0, w, .05, h + .1, dk(C.mad, .18)), box(x + w - .05, .02, 0, .07, .5, h + .12, C.mad) + box(x - .02, .47, 0, .06, .05, h + .12, lt(C.mad, .12))];
  }
  const hueco = (x0, x1, z) => poly([P(x0, .5, z), P(x1, .5, z), P(x1, .3, z + .55), P(x0, .3, z + .55)], '#fff', 'opacity="0"');
  function estante(s) {
    const x = .95, w = 3.1, [fondo, lados] = armazon(x, w, 3); let r = fondo;
    for (let i = 0; i < 3; i++) {
      const z = i * .6; r += box(x, .07, z, w, .45, .07, C.mad);
      for (const j of [0, 1]) {
        const id = s.lugar[i * 2 + j], n = j ? 3 : 4, a = j ? 4 : 0, v = visibles(s.inv[id].q, PRODUCTOS[id].ini, n * 2); let t = '';
        for (let u = v - 1; u >= 0; u--) t += pr(id, x + (a + u % n + .5) * w / 7, u >= n ? .2 : .38, z + .07, k0(id)); // primero los de atrás
        r += toca(id, t + hueco(x + a * w / 7, x + (a + n) * w / 7, z));
      }
    }
    return g('Estante', r + lados);
  }
  // El estante nuevo muestra lo que no cabe en su sitio: un lote de más llena una repisa.
  function deMas(s) {
    const l = s.lugar.slice(0, 12).map(id => [id, Math.min(6, Math.ceil(Math.max(0, s.inv[id].q - PRODUCTOS[id].ini) / PRODUCTOS[id].lote * 6))]).filter(e => e[1]);
    while (l.reduce((a, e) => a + e[1], 0) > 18) l.reduce((a, e) => e[1] > a[1] ? e : a)[1]--;
    return l.flatMap(([id, n]) => Array(n).fill(id));
  }
  function estante2(s) {
    const x = 4.12, w = 1.35, [fondo, lados] = armazon(x, w, 3), l = deMas(s); let r = fondo;
    for (let i = 0; i < 3; i++) {
      const z = (2 - i) * .6; let t = '';
      for (let u = 5; u >= 0; u--) { const id = l[i * 6 + u]; if (id) t += toca(id, pr(id, x + (u % 3 + .5) * w / 3, u >= 3 ? .2 : .38, z + .07, k0(id))); }
      r = r + box(x, .07, z, w, .45, .07, C.mad) + t;
    }
    return g('Estante_nuevo', r + lados);
  }
  function nevera(s) {
    const n2 = s.mejoras.nevera, y = n2 ? .85 : 1, w = n2 ? .8 : .75, d = n2 ? 1.3 : .9, h = n2 ? 2.2 : 1.95, zt = h + .06, L = d * 100, col = n2 ? C.azul : '#D6E0DA', n = n2 ? 6 : 4;
    const alto = (zt - .5) * 100, t0 = n2 ? 34 : 7; let f = rc(4, t0 - 4, L - 8, alto - t0 + 4, 4, '#7FA9B5') + rc(7, t0 - 1, L - 14, alto - t0 - 2, 3, '#E6F5F8') + rc(7, t0 - 1, L - 14, 5, 2, '#fff');
    if (n2) f += rc(4, 4, L - 8, 23, 4, C.ama) + T(L / 2, 21, 16, 'BIEN FRÍA', { a: 'middle', w: 900, f: C.verde });
    f += [0, 1, 2].map(i => rc(10, alto + 10 + i * 9, L - 20, 4, 2, dk(col, .3))).join('');
    for (let i = 0; i < 3; i++) {
      const id = s.lugar[12 + i], yy = (zt - .58 - (2 - i) * .44) * 100, m = id === 'leche' ? n - 1 : n, v = visibles(s.inv[id].q, PRODUCTOS[id].ini * (n2 ? 1.6 : 1), m), a = (L - 18) / m; let t = '';
      for (let u = 0; u < v; u++) t += at(9 + (u + .5) * a, yy, id === 'leche' ? .37 : .42, PR[id]());
      f += rc(7, yy, L - 14, 3.5, 0, '#8FB9C6') + toca(id, t + rc(7, yy - 41, L - 14, 44, 0, '#fff', 'opacity="0"'));
    }
    const vidrio = (x0, x1) => rc(x0, t0 - 3, x1 - x0, alto - t0 + 2, 3, '#DFF4F7', 'fill-opacity=".16" stroke="#F4FAFA" stroke-width="3.5"') + pa(`M${x0 + 6} ${t0 + 4} H${x0 + 20} L${x0 + 6} ${t0 + 46}Z`, '#fff', 'opacity=".5"');
    const medio = n2 ? L / 2 : 5, hoja = n2 ? .6 : .82, tira = x => rc(x, alto * .42, 4, 34, 2, n2 ? C.crema : '#7D8B88');
    return g('Nevera', sh(0, y, w + .25, d + .05) + box(0, y, .06, w, d, h, col) + fx(w, y + d, zt, f +
      '<g pointer-events="none">' + (n2 ? vidrio(5, medio) + tira(medio - 8) : '') + g('puerta_cerrada', vidrio(medio, L - 5) + tira(medio + 5)) + '</g>') +
      `<g id="puerta_abierta" pointer-events="none" style="display:none">${fy(y + .02, w, zt, rc(0, t0 - 4, hoja * 100, alto - t0 + 4, 3, '#CFE9EF', `fill-opacity=".72" stroke="${n2 ? '#377490' : '#AEBDB8'}" stroke-width="4"`) + rc(hoja * 100 - 10, alto * .42, 4, 34, 2, '#7D8B88') + pa(`M10 ${t0 + 6} H34 L10 ${t0 + 70}Z`, '#fff', 'opacity=".55"'))}</g>`);
  }
  const SOLOS = { huevo: 1, pan: 1, platano: 1, arroz: 1, habichuelas: 1, azucar: 1 };
  function suelto(s, id, x, y, z, mostrador) { // piso, caja de cartón o mostrador
    const q = s.inv[id].q, p = P(x, y, z); let t = '';
    if (q && SOLOS[id]) t = pr(id, x, y, z, PRODUCTOS[id].granel ? (mostrador ? .36 : .6) : id === 'huevo' ? (mostrador ? .34 : .42) : .46);
    else if (mostrador) for (let u = visibles(q, PRODUCTOS[id].ini, 2) - 1; u >= 0; u--) t += pr(id, x + u * .24 - .12, y, z, .36);
    else for (let u = visibles(q, PRODUCTOS[id].ini, 4) - 1; u >= 0; u--) t = pr(id, x + (u % 2 ? .13 : -.13), y + (u > 1 ? -.13 : .1), z, .38) + t;
    return toca(id, t + el(f1(p[0]), f1(p[1] - 16), 27, 24, '#fff', 'opacity="0"'));
  }

  // Redibuja el local solo cuando cambia algo que se ve.
  function local(s, noche) {
    const f = JSON.stringify([Object.values(s.inv).map(i => i.q), s.lugar, s.mejoras, noche, s.avatar, s.piel, s.camisa]);
    if (f === firma && modo === 'local') return;
    firma = f; modo = 'local'; avatar(s); est = s;
    const pz = (base, x, y, z) => { const i = LUGARES.indexOf(base); return suelto(s, s.lugar[i], x, y, z, i >= 10); };
    $('fondo').innerHTML = vecindario() + interior({
      cli: null, fila: [], dep: 1, noche, n2: s.mejoras.nevera, inv: s.mejoras.inversor, est2: s.mejoras.estante, sinref: 1, pz,
      nevera: () => nevera(s), estante: () => estante(s), estante2: () => estante2(s)
    }) + mata(7, 5.8, 1.2) + poste(-1.6, 6.6, 4.4);
    dep.f = ''; pintaDep(); refrescaDefs();
  }

  /* ---------- quien atiende: va, coge y vuelve ---------- */
  const CASA = [2.75, 2.1], dep = { x: 2.75, y: 2.1, tareas: [], lleva: [], espera: 0, reloj: 0, dir: -1, f: '' };
  let est = null;
  function sitio(id) { // dónde se para para alcanzar cada lugar
    const i = est.lugar.indexOf(id), n = est.mejoras.estante;
    if (i < 6) return [i % 2 ? 3.4 : 1.95, .95];
    if (i < 10) return n ? [4.15, [1.45, 1.6, 2, 2.1][i - 6]] : [[4.5, 5.3, 4.95, 5.5][i - 6], 1.6];
    if (i < 12) return i === 10 ? [1.5, 2.3] : [4.15, 2.3];
    return [1.3, 1.75];
  }
  function puerta(abierta) { const a = $('puerta_abierta'), c = $('puerta_cerrada'); if (a) { a.style.display = abierta ? '' : 'none'; c.style.display = abierta ? 'none' : ''; } }
  function pintaDep() {
    const e = $('dep'); if (!e) return;
    const anda = dep.anda && Math.floor(dep.reloj * 7) % 2, f = [anda, dep.dir, dep.lleva.map(t => t.id), dep.espera > 0].join();
    if (dep.f !== f) {
      dep.f = f;
      const carga = dep.lleva.slice(-3).map((t, i) => at(2 + i * 9, -38 - i * 5, .3, PR[t.id]())).join('');
      const s = ch(PJ.yo, { ex: 'feliz', pose: dep.espera > 0 ? 'saluda' : anda ? 'anda' : carga ? 'cruza' : 'idle', lleva: carga });
      e.innerHTML = dep.dir < 0 ? `<g transform="scale(-1 1)">${s}</g>` : s; refrescaDefs();
    }
    const p = P(dep.x, dep.y); e.setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1] - (anda ? 2 : 0))}) scale(.86)`);
    puerta(dep.espera > 0 && !!PRODUCTOS[dep.tareas[0].id].frio);
  }
  const busca = (id, alTraer) => { vuelve = !lateral(); dep.tareas.push({ id, alTraer }); };
  function suelta(yaEnCasa) { dep.tareas = []; dep.lleva = []; dep.espera = 0; if (yaEnCasa) { [dep.x, dep.y] = CASA; dep.dir = -1; dep.anda = false; } pintaDep(); }
  function trabaja(dt, calma) {
    if (calma && dep.tareas.length) { const l = dep.tareas; suelta(true); for (const t of l) t.alTraer(); return; } // sin movimiento: al momento
    if (dep.espera > 0) { dep.espera -= dt; if (dep.espera <= 0) { dep.espera = 0; dep.lleva.push(dep.tareas.shift()); } return pintaDep(); }
    const [tx, ty] = dep.tareas.length ? sitio(dep.tareas[0].id) : CASA, dx = tx - dep.x, dy = ty - dep.y, d = Math.hypot(dx, dy), v = 3.4 * dt;
    if (d > v) { dep.x += dx / d * v; dep.y += dy / d * v; dep.anda = true; dep.reloj += dt; dep.dir = dx - dy < 0 ? -1 : 1; return pintaDep(); }
    if (!d && !dep.anda && !dep.tareas.length && !dep.lleva.length) return;
    dep.x = tx; dep.y = ty; dep.anda = false;
    if (dep.tareas.length) { dep.espera = .35; dep.dir = PRODUCTOS[dep.tareas[0].id].frio ? -1 : 1; } else { const l = dep.lleva; dep.lleva = []; dep.dir = -1; for (const t of l) t.alTraer(); }
    pintaDep();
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
    cam = objetivo(); aplica();
  }
  // En vertical el local no cabe: la cámara sigue a quien atiende y a lo que toca buscar.
  function objetivo() {
    if (modo !== 'local' || lateral()) return base;
    const w = innerWidth, T = 78, B = Math.max(T + 150, borde || innerHeight * .5);
    if (ped.general && miraS <= 0) { const k = Math.max(.4, Math.min(w / 750, (B - T) / 590)); return { k, x: w / 2 - 32 * k, y: (T + B) / 2 - 63 * k }; }
    const k = base.k, ocupado = dep.tareas.length || dep.lleva.length || dep.anda;
    const [px, py] = miraS > 0 ? P(4.8, .9) : ocupado || !ped.foco ? P(dep.x, dep.y) : P(...sitio(ped.foco)), o = { ...base };
    const sx = o.x + px * k, sy = o.y + py * k;
    o.x += Math.max(w * .3 - sx, 0) + Math.min(w * .68 - sx, 0); // solo se mueve lo necesario
    o.y += Math.max(T + 125 * k - sy, 0); if (o.y + py * k > B - 14) o.y = B - 14 - py * k;
    return o;
  }
  function camara(dt, calma, general, foco) { // general null = deja la cámara quieta
    if (modo !== 'local' || lateral() || general === null) return;
    if (general !== ped.general) vuelve = true;
    ped = { general, foco }; if (miraS > 0) miraS -= dt;
    const o = objetivo(), f = calma ? 1 : 1 - Math.exp(-dt * 5), m = (a, b) => Math.abs(b - a) < .002 ? b : a + (b - a) * f;
    if (vuelve) { panX = Math.abs(panX) < 1 ? 0 : panX * (1 - f); panY = Math.abs(panY) < 1 ? 0 : panY * (1 - f); if (!panX && !panY) vuelve = false; }
    if (!vuelve && o.k === cam.k && Math.abs(o.x - cam.x) < .2 && Math.abs(o.y - cam.y) < .2) return;
    cam = { k: m(cam.k, o.k), x: m(cam.x, o.x), y: m(cam.y, o.y) }; aplica();
  }
  const panelEn = y => { borde = y; };
  const mira = () => { miraS = 2.2; vuelve = true; }; // enseña el estante nuevo
  function aplica() {
    const lim = 320 * base.k * zoom; panX = Math.max(-lim, Math.min(lim, panX)); panY = Math.max(-lim, Math.min(lim, panY));
    if (modo === 'calle') { panX = panY = 0; zoom = 1; }
    $('camara').setAttribute('transform', `translate(${f1(cam.x + panX)} ${f1(cam.y + panY)}) scale(${(cam.k * zoom).toFixed(3)})`);
  }
  const acerca = f => { zoom = Math.max(.8, Math.min(1.4, zoom * f)); aplica(); };
  function controles() {
    const m = $('mundo'), dedos = new Map(); let sep = 0, movio = 0;
    m.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 1) movio = 0; sep = 0; });
    addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a) return;
      if (dedos.size === 1) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; movio += Math.abs(dx) + Math.abs(dy); if (movio > 8) { vuelve = false; panX += dx; panY += dy; aplica(); } }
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
  return { camara, panelEn, mira, busca, suelta, trabaja, producto, retrato, figura, icono, logotipo, pieza, local, calle, encuadra, acerca, controles, mueve, quita, luz, lateral, refrescaDefs };
})();
