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
    DECO = s.deco || { pared: 'menta', piso: 'mosaico', letrero: 'verde' };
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
  // Congelador de tapa de vidrio, a la derecha del mostrador.
  function congelador(s) {
    const x = 5.08, y = 2.45, w = .78, d = 1.3, h = .74; let t = '';
    for (const i of [0, 1]) { const id = s.lugar[15 + i], v = visibles(s.inv[id].q, PRODUCTOS[id].ini, 4); let u = ''; for (let j = 0; j < v; j++) u += pr(id, x + .24 + (j % 2) * .3, y + .2 + i * .6 + (j > 1 ? .2 : 0), h - .1, .3);
      t += toca(id, u + poly([P(x, y + i * .65, h), P(x + w, y + i * .65, h), P(x + w, y + .65 + i * .65, h), P(x, y + .65 + i * .65, h)], '#fff', 'opacity="0"')); }
    return g('Congelador', sh(x, y, w + .12, d + .1) + box(x, y, .05, w, d, h, '#EDF3F2', { t: '#BFDCE6' }) + fy(y + d, x, h, rc(6, 10, 66, 16, 3, C.azul) + T(39, 23, 13, 'BIEN FRÍO', { a: 'middle', w: 900, f: '#fff' }) + rc(8, 52, 62, 4, 2, '#A9BDC2') + rc(8, 59, 62, 4, 2, '#A9BDC2')) + t +
      '<g pointer-events="none">' + poly([P(x + .03, y + .03, h + .24), P(x + w - .03, y + .03, h + .24), P(x + w - .03, y + d - .03, h + .16), P(x + .03, y + d - .03, h + .16)], '#DFF4F7', 'fill-opacity=".28" stroke="#fff" stroke-width="3" stroke-linejoin="round"') + '</g>');
  }
  // Exhibidor de dos tramos junto a la pared izquierda.
  function exhibidor(s) {
    const x = .08, y = 2.78, w = .5, d = .72; let r = sh(x, y, w + .1, d + .08) + box(x, y, 0, w, d, .1, C.verde);
    for (const i of [0, 1]) { // tramo de abajo y tramo de arriba
      const id = s.lugar[18 - i], z = .1 + i * .58, v = visibles(s.inv[id].q, PRODUCTOS[id].ini, 3); let t = '';
      for (let u = 0; u < v; u++) t += pr(id, x + .3, y + .14 + u * .22, z + .06, .36);
      r += box(x, y, z, w, d, .06, C.ama) + box(x, y, z + .06, .05, d, .52, dk(C.verde, .1)) + toca(id, t + poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + .55), P(x + w, y, z + .55)], '#fff', 'opacity="0"'));
    }
    return g('Exhibidor', r + box(x, y, 1.26, w * .5, d, .06, C.verde));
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
    const f = JSON.stringify([Object.values(s.inv).map(i => i.q), s.lugar, s.mejoras, noche, s.avatar, s.piel, s.camisa, s.deco, s.vecinos.milagros.h > 2]);
    if (f === firma && modo === 'local') return;
    firma = f; modo = 'local'; avatar(s); est = s;
    const pz = (base, x, y, z) => { const i = LUGARES.indexOf(base); return suelto(s, s.lugar[i], x, y, z, i >= 10); };
    $('fondo').innerHTML = vecindario() + interior({
      cli: null, fila: [], dep: 1, noche, n2: s.mejoras.nevera, inv: s.mejoras.inversor, est2: s.mejoras.estante, sinref: 1, pz, fello: s.vecinos.milagros.h > 2,
      nevera: () => nevera(s), estante: () => estante(s), estante2: () => estante2(s), exhibidor: () => exhibidor(s), congelador: () => congelador(s)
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
    if (i < 15) return [1.3, 1.75];
    return i < 17 ? [5.45, 2.1] : [.88, 2.35];
  }
  const enNevera = id => { const i = est.lugar.indexOf(id); return i >= 12 && i < 15; };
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
    puerta(dep.espera > 0 && enNevera(dep.tareas[0].id));
  }
  const busca = (id, alTraer, de) => { vuelve = !lateral(); dep.tareas.push({ id, alTraer, de }); };
  function suelta(yaEnCasa, de) { // de = solo lo que se buscaba para ese pedido
    const queda = t => de && t.de !== de, va = dep.tareas[0];
    dep.tareas = dep.tareas.filter(queda); dep.lleva = dep.lleva.filter(queda); if (dep.tareas[0] !== va) dep.espera = 0; if (yaEnCasa) { [dep.x, dep.y] = CASA; dep.dir = -1; dep.anda = false; } pintaDep(); }
  function trabaja(dt, calma) {
    if (calma && dep.tareas.length) { const l = dep.tareas; suelta(true); for (const t of l) t.alTraer(); return; } // sin movimiento: al momento
    if (dep.espera > 0) { dep.espera -= dt; if (dep.espera <= 0) { dep.espera = 0; dep.lleva.push(dep.tareas.shift()); } return pintaDep(); }
    const [tx, ty] = dep.tareas.length ? sitio(dep.tareas[0].id) : CASA, dx = tx - dep.x, dy = ty - dep.y, d = Math.hypot(dx, dy), v = 3.4 * dt;
    if (d > v) { dep.x += dx / d * v; dep.y += dy / d * v; dep.anda = true; dep.reloj += dt; dep.dir = dx - dy < 0 ? -1 : 1; return pintaDep(); }
    if (!d && !dep.anda && !dep.tareas.length && !dep.lleva.length) return;
    dep.x = tx; dep.y = ty; dep.anda = false;
    if (dep.tareas.length) { dep.espera = .35; dep.dir = enNevera(dep.tareas[0].id) || est.lugar.indexOf(dep.tareas[0].id) > 16 ? -1 : 1; } else { const l = dep.lleva; dep.lleva = []; dep.dir = -1; for (const t of l) t.alTraer(); }
    pintaDep();
  }
  // Todo pisa el mismo suelo. Las casas de la derecha van donde x − (y + fondo) > 6,4: así ni tapan el colmado ni quedan debajo.
  const solar = (x, y, w, d) => poly([P(x - .3, y - .3), P(x + w + .5, y - .3), P(x + w + .5, y + d + .4), P(x - .3, y + d + .4)], '#A9A078', 'opacity=".55"');
  const vecindario = () => poly([P(-14, -14), P(18, -14), P(18, 5.1), P(-14, 5.1)], '#CFC9A0') + [[-4.4, -.6, 2.9, 2.5], [-4.4, 2.6, 2.9, 2.2], [1, -4.6, 2.8, 3], [4.4, -4.2, 3, 2.8], [8.2, -1.2, 2.8, 2.8], [11.2, 2.2, 2.6, 2.4]].map(c => solar(...c)).join('') + casa(-4.4, -.6, 2.9, 2.5, 2.4, '#E9A06B', '#B9C2C0') + casa(-4.4, 2.6, 2.9, 2.2, 2.3, '#7FA9C9', '#C97B5C') + casa(1, -4.6, 2.8, 3, 2.4, '#D98A9A', '#B9C2C0') + casa(4.4, -4.2, 3, 2.8, 2.6, '#E8C766', '#C97B5C') + casa(8.2, -1.2, 2.8, 2.8, 2.3, '#8FBF92', '#B9C2C0') + casa(11.2, 2.2, 2.6, 2.4, 2.4, '#C9A2CF', '#C97B5C');
  function calle(s) {
    avatar(s); modo = 'calle'; firma = '';
    $('gente').innerHTML = $('vida').innerHTML = $('trafico').innerHTML = ''; vid.f = ''; vid.motos = []; vid.w.el = null;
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
    if (enCalle && !lado) { // en el celular, el colmado entero cabe encima del panel, con la acera a la vista
      const libre = $('panel').getBoundingClientRect().top - 8, z = Math.max(.36, Math.min(w / 740, libre / 712));
      base = { k: z, x: w / 2 - 20 * z, y: libre - 438 * z };
    }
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
    const moja = lloviendo && c.y > 5.2, ps = c.anda ? (c.paso ? 'anda' : 'idle') : c.pose || 'idle', f = ps + c.ex + (c.anda && c.sale) + moja;
    if (c.f !== f) { c.f = f; const s = ch(PJ[c.k], { pose: ps, ex: c.ex }) + (moja ? paraguas(SOMBRILLAS[Object.keys(CLIENTES).indexOf(c.k)]) : ''); c.el.innerHTML = c.anda && c.sale && c.k !== 'ramon' ? `<g transform="scale(-1 1)">${s}</g>` : s; refrescaDefs(); }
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
    $('noche').style.opacity = sinLuz ? .58 : Math.max(t * .34, lloviendo ? .17 : 0);
    $('mundo').classList.toggle('oscuro', sinLuz || t > .5);
  }
  /* ---------- el barrio: motores, dominó, perro y lluvia ---------- */
  const SOMBRILLAS = ['#8E4B78', '#2F5F8F', '#D85C3D', '#5F7F4C', '#F4C34F', '#E9842B', '#E88BA5', '#2F9C95'], NS = 'http://www.w3.org/2000/svg';
  const vid = { f: '', prox: 4, golpe: 3, quien: 0, alza: 0, perro: 0, motos: [], w: { x: 1.5, el: null, f: '' } };
  let lloviendo = false, fuerza = 0; const gotas = [];
  function ponMotor(m, y, color, quien, dir, caja) {
    if (!m.el) { m.el = document.createElementNS(NS, 'g'); m.f = ''; $('trafico').append(m.el); }
    if (m.f !== dir) { m.f = dir; m.el.innerHTML = motor(color, quien, dir, caja); refrescaDefs(); }
    const p = P(m.x, y); m.el.setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1])})`);
  }
  // Mueve lo que pasa afuera y devuelve los sonidos que tocan.
  function vida(dt, o) {
    const suena = []; if (modo !== 'local') return suena;
    if (lloviendo !== o.lluvia) lloviendo = o.lluvia;
    const juegan = o.minuto >= 840 && o.minuto < 1230 && !o.lluvia; // el dominó es de la tarde
    if (vid.perro > 0) vid.perro -= dt;
    if (juegan && !o.calma) {
      vid.golpe -= dt; if (vid.golpe <= 0) { if (vid.alza) { vid.alza = 0; vid.golpe = 3 + Math.random() * 5; vid.quien = 1 - vid.quien; suena.push('domino'); } else { vid.alza = 1; vid.golpe = .4; } }
    }
    const f = [juegan, juegan && vid.alza && vid.quien + 1, o.lluvia, vid.perro > 0].join();
    if (vid.f !== f) {
      vid.f = f; const p = o.lluvia ? P(1.4, 4.5) : P(2.0, 5.42), pose = i => ({ pose: vid.alza && vid.quien === i ? 'golpea' : 'sienta', ex: vid.quien === i ? 'feliz' : 'normal' });
      $('vida').innerHTML = (o.lluvia ? charco(1, 7.6, 1.2) + charco(4.6, 7.4, 1) + charco(6.4, 6.3, .7) + charco(-1.4, 6.2, .8) : '') + at(p[0], p[1], .8, perro(vid.perro > 0)) + (juegan ? pj('domi1', 4.73, 5.5, pose(0)) + mesaDomino() + pj('domi2', 5.75, 6.08, { ...pose(1), m: 1 }) : '');
      refrescaDefs();
    }
    if (!o.calma) {
      vid.prox -= dt * (o.lluvia ? .5 : 1);
      if (vid.prox <= 0) { vid.prox = 9 + Math.random() * 12; const d = Math.random() < .5 ? 1 : -1; vid.motos.push({ x: d > 0 ? -9 : 17, d, q: 'moto' + (1 + (Math.random() * 2 | 0)), c: [C.rojo, C.azul, '#4A4F5C'][Math.random() * 3 | 0] }); suena.push('motor'); }
    }
    vid.motos = vid.motos.filter(m => { m.x += m.d * 5.5 * dt; if (m.x < -10 || m.x > 18 || o.calma) { if (m.el) m.el.remove(); return false; } ponMotor(m, m.d > 0 ? 9 : 8.2, m.c, m.q, m.d); return true; });
    // Wandy espera junto a la acera, sale con el pedido y vuelve
    const w = vid.w, meta = o.fuera ? 16 : 1.5;
    if (!o.wandy) { if (w.el) { w.el.remove(); w.el = null; } w.x = 1.5; }
    else if (!w.el || w.x !== meta || w.f !== 1) {
      if (o.fuera && w.x === 1.5) suena.push('motor');
      const d = meta - w.x, v = 5.5 * dt; w.x = o.calma || Math.abs(d) <= v ? meta : w.x + Math.sign(d) * v;
      ponMotor(w, 6.75 + .95 * Math.min(1, (w.x - 1.5) / 1.5), C.ama, 'wandy', w.x === meta || d > 0 ? 1 : -1, 1);
    }
    const tel = $('Telefono'); if (tel) tel.classList.toggle('suena', !!o.telefono);
    return suena;
  }
  const acaricia = () => { vid.perro = 2.5; };
  // La lluvia va en su propio lienzo y no cae dentro del colmado.
  function clima(dt, llueve, calma) {
    const cv = $('clima'); fuerza += ((llueve ? 1 : 0) - fuerza) * Math.min(1, dt * 1.5);
    if (modo !== 'local' || (fuerza < .02 && !llueve)) { fuerza = 0; if (!cv.hidden) cv.hidden = true; return; }
    const W = innerWidth, H = innerHeight, c = cv.getContext('2d'), k = cam.k * zoom, n = Math.min(240, Math.round(W * H / 4200)); cv.hidden = false;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gotas.length = 0; }
    while (gotas.length < n) gotas.push({ x: Math.random() * W * 1.2, y: Math.random() * H, fin: H * (.2 + Math.random() * .85), l: 12 + Math.random() * 14 });
    c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, H);
    [[0, 5, 0], [0, 5, 2.98], [0, 0, 2.98], [6.1, 0, 2.98], [6.1, 0, .32], [6.1, 5.1, .32], [6.1, 5.1, 0]].forEach((q, i) => { const p = P(...q); c[i ? 'lineTo' : 'moveTo'](p[0] * k + cam.x + panX, p[1] * k + cam.y + panY); }); c.closePath(); c.clip('evenodd');
    c.globalAlpha = fuerza * .75; c.strokeStyle = '#EAF4F8'; c.lineWidth = 1.6; c.beginPath();
    for (const g of gotas) {
      if (!calma) { g.y += 900 * dt; g.x -= 160 * dt; }
      if (g.y > g.fin) { c.moveTo(g.x + 5, g.fin); c.ellipse(g.x, g.fin, 5, 2, 0, 0, 6.3); g.y = -30 - Math.random() * 120; g.x = Math.random() * W * 1.2; g.fin = H * (.2 + Math.random() * .85); }
      else { c.moveTo(g.x, g.y); c.lineTo(g.x + g.l * .18, g.y - g.l); }
    }
    c.stroke(); c.restore();
  }
  return { vida, clima, acaricia, camara, panelEn, mira, busca, suelta, trabaja, producto, retrato, figura, icono, logotipo, pieza, local, calle, encuadra, acerca, controles, mueve, quita, luz, lateral, refrescaDefs };
})();
