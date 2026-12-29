// Reglas del negocio. Sin pantalla ni guardado: solo reciben y cambian el estado.
const Reglas = (() => {
  const no = msg => ({ ok: false, msg });
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const entero = v => Number.isInteger(v);

  // Azar reproducible: la semilla vive en el estado guardado.
  function azar(s) {
    s.semilla = (s.semilla + 0x6D2B79F5) | 0;
    let t = Math.imul(s.semilla ^ (s.semilla >>> 15), 1 | s.semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const entre = (s, a, b) => a + Math.floor(azar(s) * (b - a + 1));
  const elige = (s, l) => l[Math.floor(azar(s) * l.length)];

  const hoyVacio = () => ({ ventas: 0, costo: 0, gastos: 0, perdidas: 0, atendidos: 0, idos: 0, fiado: 0, cobrado: 0, compras: 0, abonos: 0, mejoras: 0, aporte: 0, cajaInicio: 0, premio: 0, cansados: 0, cuento: 0, envios: 0, viajes: 0, gente: 0, unid: {}, din: {} });
  const decoNueva = () => ({ pared: 'menta', piso: 'mosaico', letrero: 'verde', matas: 0, banderitas: 0, radio: 0, tiene: {} });
  const vecinosNuevos = () => Object.fromEntries(Object.keys(CLIENTES).map(k => [k, { a: 30, h: 0, u: '' }]));

  function nueva(o = {}) {
    const s = {
      v: BALANCE.version, semilla: o.semilla ?? 1, dia: 1, minuto: BALANCE.abre, fase: 'preparar',
      caja: BALANCE.cajaInicial, rep: BALANCE.repInicial, nivel: 1, tx: 0,
      nombre: o.nombre || 'Mi Colmadito', avatar: o.avatar || 'duena', piel: o.piel || null, camisa: o.camisa || null,
      lugar: [...LUGARES], vecinos: vecinosNuevos(), deco: decoNueva(), precio: {}, meta: null, inv: {}, fiados: {}, mejoras: {}, logros: {}, tuto: {}, hoy: hoyVacio(), plan: null, historial: []
    };
    for (const id in PRODUCTOS) { const p = PRODUCTOS[id]; s.inv[id] = { q: p.ini, v: p.ini * p.costo }; }
    for (const k in CLIENTES) s.fiados[k] = { saldo: CLIENTES[k].saldo, conf: CLIENTES[k].conf, pidio: 0, hist: CLIENTES[k].saldo ? [{ d: 0, t: 'Cuenta anterior', m: CLIENTES[k].saldo }] : [] };
    s.hoy.cajaInicio = s.caja;
    planear(s);
    return s;
  }

  const precio = (s, id) => s.precio[id] || PRODUCTOS[id].venta; // s.precio solo guarda lo que el jugador cambió
  const total = (s, items) => items.reduce((a, i) => a + precio(s, i.id) * i.q, 0);
  const capacidad = (s, id) => { const p = PRODUCTOS[id]; return Math.round(p.cap * (p.frio ? (s.mejoras.nevera ? 2 : 1) : (s.mejoras.estante ? 1.4 : 1))); };
  const valorInventario = s => Object.values(s.inv).reduce((a, i) => a + i.v, 0);
  const porCobrar = s => Object.values(s.fiados).reduce((a, f) => a + f.saldo, 0);
  const equipos = s => BALANCE.equipoInicial + Object.keys(s.mejoras).reduce((a, m) => a + MEJORAS[m].valor, 0);
  const patrimonio = s => s.caja + valorInventario(s) + equipos(s) + porCobrar(s);
  const cambiaRep = (s, n) => { s.rep = limita(s.rep + n, 0, 100); };
  const esQuincena = dia => dia % BALANCE.quincenaCada === 0;

  function saca(s, id, q) { // retira mercancía al costo promedio
    const i = s.inv[id], c = q === i.q ? i.v : Math.round(i.v * q / i.q);
    i.q -= q; i.v -= c; return c;
  }

  // tx evita cobrar dos veces la misma venta.
  function vender(s, { tx, cli, items, efectivo }) {
    if (tx !== s.tx + 1) return no('Esta venta ya se registró.');
    if (!items.length) return no('El pedido está vacío.');
    const junto = {};
    for (const i of items) {
      if (!PRODUCTOS[i.id] || !entero(i.q) || i.q <= 0) return no('Cantidad no válida.');
      junto[i.id] = (junto[i.id] || 0) + i.q;
    }
    for (const id in junto) if (junto[id] > s.inv[id].q) return no(`No alcanza: ${PRODUCTOS[id].n}.`);
    const t = total(s, items);
    if (!entero(efectivo) || efectivo < 0 || efectivo > t) return no('El pago no es válido.');
    const f = t - efectivo;
    if (f && !s.fiados[cli]) return no('Falta el nombre para apuntar.');
    let costo = 0;
    for (const id in junto) costo += saca(s, id, junto[id]);
    s.tx = tx; s.caja += efectivo;
    s.hoy.ventas += t; s.hoy.costo += costo; s.hoy.cobrado += efectivo; s.hoy.fiado += f; s.hoy.atendidos++;
    for (const id in junto) { s.hoy.unid[id] = (s.hoy.unid[id] || 0) + junto[id]; s.hoy.din[id] = (s.hoy.din[id] || 0) + junto[id] * precio(s, id); }
    if (f) { s.fiados[cli].saldo += f; anota(s, cli, 'Fiado', f); }
    s.logros.venta = 1;
    return { ok: true, total: t, fiado: f, costo };
  }

  function anota(s, cli, t, m) { const h = s.fiados[cli].hist; h.push({ d: s.dia, t, m }); if (h.length > 40) h.shift(); }

  function abonar(s, cli, monto) {
    const f = s.fiados[cli];
    if (!f || !entero(monto) || monto <= 0) return no('Abono no válido.');
    if (monto > f.saldo) return no('El abono pasa de lo que debe.');
    f.saldo -= monto; s.caja += monto; s.hoy.abonos += monto; anota(s, cli, 'Abono', -monto);
    f.conf = limita(f.conf + 3, 5, 100);
    if (!f.saldo) s.logros.fiado = 1;
    return { ok: true };
  }

  function pedirAbono(s, cli) {
    const f = s.fiados[cli];
    if (!f.saldo) return no('No debe nada.');
    if (f.pidio === s.dia) return no('Ya le pediste hoy.');
    f.pidio = s.dia;
    if (azar(s) * 100 > f.conf * .7) return { ok: true, monto: 0 };
    const m = Math.min(f.saldo, Math.max(5, Math.round(f.saldo * (.2 + azar(s) * .3) / 5) * 5));
    abonar(s, cli, m); return { ok: true, monto: m };
  }

  function precioCompra(s, id, lotes) {
    const p = PRODUCTOS[id], n = p.lote * lotes, base = n * p.costo;
    const oferta = s.plan && s.plan.oferta === id && lotes >= 2;
    return { n, base, total: oferta ? Math.round(base * (1 - BALANCE.descuento)) : base, oferta };
  }
  function comprar(s, id, lotes) {
    if (!PRODUCTOS[id] || !entero(lotes) || lotes < 1) return no('Compra no válida.');
    const c = precioCompra(s, id, lotes), i = s.inv[id];
    if (i.q + c.n > capacidad(s, id)) return no('No te cabe más.');
    if (c.total > s.caja) return no('No te alcanza la caja.');
    s.caja -= c.total; s.hoy.compras += c.total; i.q += c.n; i.v += c.total;
    return { ok: true, ...c };
  }

  function puedeMejora(s, m) {
    const x = MEJORAS[m];
    if (s.mejoras[m]) return no('Ya la tienes.');
    if (s.dia < x.dia) return no(`Disponible desde el día ${x.dia}.`);
    if (s.rep < x.rep) return no(`Pide reputación ${x.rep}.`);
    if (s.caja < x.precio) return no(`Te faltan RD$${(x.precio - s.caja).toLocaleString('en-US')}.`);
    return { ok: true };
  }
  function comprarMejora(s, m) {
    const r = puedeMejora(s, m); if (!r.ok) return r;
    s.caja -= MEJORAS[m].precio; s.hoy.mejoras += MEJORAS[m].precio; s.mejoras[m] = 1;
    if (m === 'inversor') s.logros.inversor = 1;
    subirNivel(s); return { ok: true };
  }
  function subirNivel(s) {
    const n = BALANCE.nivel2;
    if (s.nivel === 1 && patrimonio(s) >= n.patrimonio && s.rep >= n.rep && Object.keys(s.mejoras).length >= n.mejoras) { s.nivel = 2; return true; }
    return false;
  }

  /* ---------- precios ---------- */
  function rango(id) { // de cuánto en cuánto sube y sus límites
    const p = PRODUCTOS[id], paso = p.venta >= 100 ? 10 : p.venta >= 20 ? 5 : 1;
    return { paso, min: p.venta - Math.floor((p.venta - p.costo) / paso) * paso, max: p.venta + Math.floor(p.venta * PRECIOS.tope / paso) * paso };
  }
  const puedePrecio = s => s.fase === 'abierto' ? no('Los precios se cambian antes de abrir o después de cerrar.') : s.dia === 1 && s.fase === 'preparar' ? no('Hoy vende con los precios del barrio. Al cerrar podrás cambiarlos.') : { ok: true };
  function ponPrecio(s, id, n) { // n = pasos hacia arriba o hacia abajo; 0 vuelve al del barrio
    const r = puedePrecio(s); if (!r.ok) return r; if (!PRODUCTOS[id] || !entero(n)) return no('Precio no válido.');
    const g = rango(id), v = n ? limita(precio(s, id) + n * g.paso, g.min, g.max) : PRODUCTOS[id].venta;
    if (v === PRODUCTOS[id].venta) delete s.precio[id]; else s.precio[id] = v;
    return { ok: true, precio: v };
  }
  const subida = (s, id) => precio(s, id) / PRODUCTOS[id].venta;
  function atrae(s) { // cuántos clientes más o menos vendrán mañana por los precios
    let rebaja = 0, caros = 0; for (const id in s.precio) { rebaja += Math.max(0, PRODUCTOS[id].venta - s.precio[id]); if (subida(s, id) >= PRECIOS.muyCaro) caros++; }
    return { rebaja, caros, gente: Math.min(PRECIOS.masGente, Math.floor(rebaja / PRECIOS.rebaja)) - Math.min(PRECIOS.menosGente, caros) };
  }
  // Al ver un precio alto, el cliente deja eso o lleva menos. Con «alguno» siempre se queda con algo.
  function regatea(s, k, items, alguno) {
    if (!items.some(i => subida(s, i.id) > 1)) return { items, queja: null };
    let queja = null; const van = [], tope = CLIENTES[k].presupuesto;
    for (const i of items) {
      const r = subida(s, i.id) - 1; let q = i.q;
      if (r > 0 && azar(s) < Math.min(.9, r * PRECIOS.caro)) { q = q > 1 && azar(s) < .5 ? Math.floor(q / 2) : 0; queja = queja || { id: i.id, deja: !q }; }
      if (q) van.push({ ...i, q });
    }
    while (tope && van.length && total(s, van) > tope) { const u = van[van.length - 1]; queja = queja || { id: u.id, deja: u.q < 2 }; if (!--u.q) van.pop(); }
    if (!van.length && alguno) van.push({ ...items.reduce((a, i) => subida(s, i.id) < subida(s, a.id) ? i : a), q: 1 });
    return { items: van, queja };
  }
  function llega(s, v) { // una sola vez por visita: recargar no cambia lo que decidió
    if (v.visto) return; v.visto = 1; const r = regatea(s, v.k, v.items, !!v.abono || !!capitulo(s, v.k)); v.items = r.items; v.queja = r.queja;
  }

  /* ---------- el día ---------- */
  function pedido(s, k, pelota) {
    const c = CLIENTES[k], n = entre(s, 1, c.max), items = [], usados = {};
    let gasto = 0;
    for (let i = 0; i < n; i++) {
      let id = elige(s, c.gusta);
      if (pelota && azar(s) < .5) id = elige(s, ['refresco', 'papitas', 'agua']);
      if (usados[id]) continue;
      const p = PRODUCTOS[id];
      let q = id === 'queso' ? 1 : p.granel ? entre(s, 1, 3) : id === 'sazon' || id === 'mentas' ? entre(s, 2, 5) : id === 'huevo' ? entre(s, 2, 6) : id === 'pan' || id === 'platano' ? entre(s, 1, 4) : p.venta >= 55 ? 1 : entre(s, 1, 2);
      if (c.presupuesto) q = Math.min(q, Math.floor((c.presupuesto - gasto) / precio(s, id)));
      if (q < 1) continue;
      usados[id] = 1; gasto += q * precio(s, id); items.push({ id, q });
    }
    return items.length ? items : [{ id: 'pan', q: 2 }];
  }
  function pagaCon(s, t, grande) { // billete con que paga; a veces trae el dinero exacto
    if (grande) return [500, 1000].find(b => b >= t) || Math.ceil(t / 1000) * 1000;
    if (azar(s) < .2) return t;
    const b = BALANCE.billetes.filter(x => x >= t);
    if (!b.length) return Math.ceil(t / 1000) * 1000;
    return b[azar(s) < .75 || b.length < 2 ? 0 : 1];
  }

  function planear(s, gente = 0) {
    const d = s.dia, quincena = esQuincena(d), pelota = d % 4 === 3;
    const visitas = [], horas = [];
    const bloques = [[450, 640, 4], [660, 820, 3], [840, 1000, 2], [1020, 1130, 3 + (pelota ? 2 : 0)], [1140, 1230, 2 + (pelota ? 1 : 0)]];
    for (const [a, b, n] of bloques) for (let i = 0; i < n; i++) horas.push(entre(s, a, b));
    const amigos = amigo(s, 'milagros') + amigo(s, 'camila') + (pelota ? 2 * amigo(s, 'ramon') : 0);
    const extra = Math.floor((s.rep - 60) / 15) + (quincena ? 3 : 0) + amigos;
    for (let i = 0; i < extra; i++) horas.push(entre(s, 460, 1220));
    for (let i = 0; i < gente; i++) horas.push(entre(s, 460, 1220));
    for (let i = 0; i > gente; i--) horas.splice(entre(s, 0, horas.length - 1), 1);
    horas.sort((a, b) => a - b);
    if (d === 1) horas.splice(8);
    const claves = Object.keys(CLIENTES);
    const deudores = quincena ? claves.filter(k => s.fiados[k].saldo > 0) : [];
    let previo = '', antes = '';
    horas.forEach((m, i) => {
      let k = deudores.length ? deudores.shift() : elige(s, claves.filter(c => c !== previo && c !== antes));
      const v = { m, k, items: pedido(s, k, pelota && m > 1000), modo: azar(s) < CLIENTES[k].fia ? 'fiado' : 'efectivo', abono: 0 };
      if (quincena && !visitas.some(x => x.k === k) && s.fiados[k].saldo) {
        const f = s.fiados[k], cumple = azar(s) * 100 < f.conf;
        v.abono = Math.min(f.saldo, Math.max(5, Math.round(f.saldo * (cumple ? .6 + azar(s) * .4 : .1) / 5) * 5));
        if (cumple && f.saldo - v.abono < 50) v.abono = f.saldo;
        v.modo = 'efectivo';
      }
      if (d === 1 && i === 0) Object.assign(v, { k: 'milagros', modo: 'efectivo', paga: 200, items: [{ id: 'arroz', q: 2 }, { id: 'huevo', q: 3 }, { id: 'aceite', q: 1 }] });
      if (d === 1 && i === 1) Object.assign(v, { k: 'jose', modo: 'fiado', items: [{ id: 'salami', q: 1 }, { id: 'refresco', q: 2 }] });
      if (d === 1 && i === 2 && (v.k === 'jose' || v.k === 'milagros')) Object.assign(v, { k: 'camila', modo: 'efectivo', items: [{ id: 'pan', q: 2 }, { id: 'agua', q: 1 }] });
      v.paga = v.paga || pagaCon(s, total(s, v.items), CLIENTES[v.k].grande);
      v.parte = Math.round(total(s, v.items) * (.4 + azar(s) * .4) / 5) * 5; // lo más que puede pagar hoy si pide fiado
      visitas.push(v); antes = previo; previo = v.k;
    });
    const apagon = d > 1 && azar(s) < .4 ? { ini: entre(s, 780, 1080), dur: entre(s, 90, 240) } : null;
    if (apagon) apagon.fin = apagon.ini + apagon.dur;
    s.plan = { visitas, hechas: 0, gente, quincena, pelota, apagon, danado: false, oferta: d > 1 && azar(s) < .5 ? elige(s, Object.keys(PRODUCTOS)) : null, lluvia: null, llamadas: [] };
    if (d > 1 && azar(s) < .35) { const ini = entre(s, 560, 1000); s.plan.lluvia = { ini, fin: ini + entre(s, 120, 260) }; }
    if (d > 1) for (let i = entre(s, 1, 2) + (s.plan.lluvia ? 1 : 0) + amigo(s, 'lucia'); i > 0; i--) { // cuando llueve llaman más
      const m = s.plan.lluvia && i === 1 ? s.plan.lluvia.ini + 20 : entre(s, 500, 1150), tel = claves.filter(c => !CLIENTES[c].sinTel), libres = tel.filter(c => !visitas.some(v => v.k === c && Math.abs(v.m - m) < 90));
      const k = elige(s, libres.length ? libres : tel); s.plan.llamadas.push({ m, k, items: pedido(s, k, false), est: 'espera', t: 0 });
    }
    s.plan.llamadas.sort((a, b) => a.m - b.m);
    ponerMeta(s);
  }

  /* ---------- meta del día ---------- */
  function ponerMeta(s) {
    const v = s.plan.visitas, todo = v.reduce((a, x) => a + total(s, x.items), 0), debe = porCobrar(s), unid = {};
    for (const x of v) for (const i of x.items) unid[i.id] = (unid[i.id] || 0) + i.q;
    const mas = Object.keys(unid).sort((a, b) => unid[b] - unid[a]).slice(0, 4), id = elige(s, mas);
    const op = [{ t: 'atiende', n: Math.ceil(v.length * .8), premio: 80 }, { t: 'ventas', n: Math.round(todo * .7 / 50) * 50, premio: 100 }, { t: 'vende', id, n: Math.ceil(unid[id] * .7), premio: 80 }, { t: 'espera', n: 1, premio: 100 }];
    if (debe >= 600) op.push({ t: 'abonos', n: Math.max(50, Math.round(debe * (s.plan.quincena ? .25 : .06) / 10) * 10), premio: 90 });
    s.meta = { ...(s.dia === 1 ? { t: 'atiende', n: 6, premio: 60 } : elige(s, op.filter(o => !s.meta || o.t !== s.meta.t))), ok: 0 };
  }
  function avance(s) {
    const m = s.meta, h = s.hoy; if (!m) return null;
    const v = { atiende: h.atendidos, ventas: h.ventas, vende: h.unid[m.id] || 0, abonos: h.abonos, espera: h.cansados ? 0 : 1 }[m.t];
    const falla = !m.ok && (m.t === 'espera' ? h.cansados > 0 : s.fase === 'cerrado');
    return { ...m, v: Math.min(v, m.n), falla };
  }
  function revisaMeta(s) { // paga el premio una sola vez
    const m = s.meta; if (!m || m.ok) return 0;
    if (m.t === 'espera' ? s.fase !== 'cerrado' || s.hoy.cansados : avance(s).v < m.n) return 0;
    m.ok = 1; s.caja += m.premio; s.hoy.premio += m.premio; cambiaRep(s, 1); return m.premio;
  }

  /* ---------- vecinos: recuerdan cómo los tratas ---------- */
  const amigo = (s, k) => s.vecinos[k].h >= HISTORIAS[k].cap.length ? 1 : 0;
  function recuerda(s, k, como) { // bien | fio | parte | espero | nego
    const v = s.vecinos[k], d = { bien: 4, fio: 6, parte: 4, espero: -8, nego: s.fiados[k].conf >= 80 ? -8 : -2, oido: 1 }[como];
    if (d === undefined) return;
    v.a = limita(v.a + d, 0, 100); v.u = como;
  }
  function capitulo(s, k) { // uno al día y nunca durante el tutorial
    const v = s.vecinos[k], c = HISTORIAS[k].cap[v.h];
    return c && s.dia > 1 && !s.hoy.cuento && v.a >= c.a ? c : null;
  }
  const alcanza = (s, o) => !o.da || s.inv[o.da[0]].q >= o.da[1];
  function decide(s, k, i) {
    const c = capitulo(s, k), o = c && c.op[i], v = s.vecinos[k], f = s.fiados[k];
    if (!o) return no('Esa historia ya pasó.');
    if (!alcanza(s, o)) return no(`No alcanza: ${PRODUCTOS[o.da[0]].n}.`);
    if (o.da) s.hoy.perdidas += saca(s, ...o.da);
    if (o.trae) s.inv[o.trae[0]].q += o.trae[1];
    f.conf = limita(f.conf + (o.conf || 0), 5, 100); cambiaRep(s, o.rep || 0); v.a = limita(v.a + (o.a || 0), 0, 100);
    const monto = o.abona ? Math.min(f.saldo, Math.ceil(f.saldo * o.abona / 5) * 5) : 0;
    if (monto) abonar(s, k, monto);
    v.h++; s.hoy.cuento = 1; return { ok: true, dice: o.d, monto, amigo: amigo(s, k) };
  }

  /* ---------- decoración ---------- */
  const tieneDeco = (s, t, o) => !DECORA[t].op[o].precio || !!s.deco.tiene[t + '_' + o];
  function decorar(s, t, o) { // compra si hace falta y lo pone; los detalles se quitan y se ponen
    const x = DECORA[t] && DECORA[t].op[o]; if (!x) return no('Eso no existe.');
    const nuevo = !tieneDeco(s, t, o);
    if (nuevo) {
      if (s.caja < x.precio) return no(`Te faltan RD$${(x.precio - s.caja).toLocaleString('en-US')}.`);
      s.caja -= x.precio; s.hoy.mejoras += x.precio; s.deco.tiene[t + '_' + o] = 1; cambiaRep(s, 1);
    }
    if (t === 'extra') s.deco[o] = nuevo || !s.deco[o] ? 1 : 0; else s.deco[t] = o;
    return { ok: true, nuevo };
  }

  /* ---------- lluvia y delivery ---------- */
  const llueve = s => { const a = s.plan.lluvia; return !!a && s.fase === 'abierto' && s.minuto >= a.ini && s.minuto < a.fin; };
  const llamada = s => s.plan.llamadas.find(l => ['suena', 'prepara', 'camino'].includes(l.est)); // solo una a la vez
  function tocaLlamar(s, presentes = []) {
    if (s.fase !== 'abierto' || s.minuto >= BALANCE.cierra || llamada(s)) return null;
    const l = s.plan.llamadas.find(x => x.est === 'espera' && x.m <= s.minuto && !presentes.includes(x.k));
    if (l) { l.est = 'suena'; l.t = ENVIO.suena; l.items = regatea(s, l.k, l.items, true).items; } return l || null;
  }
  function contesta(s, si) {
    const l = llamada(s); if (!l || l.est !== 'suena') return no('Ya colgaron.');
    l.est = si ? 'prepara' : 'perdida'; l.t = si ? ENVIO.prepara : 0; return { ok: true };
  }
  function pierdeLlamada(s) { // no contestar no castiga; quedar mal con un pedido aceptado, sí
    const l = llamada(s); if (!l || l.est === 'camino') return no('No hay pedido que cancelar.');
    const fallo = l.est === 'prepara'; l.est = 'perdida'; l.t = 0;
    if (fallo) { cambiaRep(s, -2); recuerda(s, l.k, 'espero'); } return { ok: true, fallo };
  }
  function mandar(s, items) { // la venta se registra al salir: Wandy deja el dinero y lo cobra en la puerta
    const l = llamada(s); if (!l || l.est !== 'prepara') return no('Ese pedido ya salió.');
    const r = vender(s, { tx: s.tx + 1, cli: l.k, items, efectivo: total(s, items) }); if (!r.ok) return r;
    l.rapido = l.t > ENVIO.prepara * .35 ? 1 : 0; l.est = 'camino'; l.t = ENVIO.viaje * (amigo(s, 'kelvin') ? .6 : 1); recuerda(s, l.k, 'bien'); return r;
  }
  function regresa(s) {
    const l = llamada(s); if (!l || l.est !== 'camino') return no('Wandy no está de viaje.');
    const propina = l.rapido ? entre(s, 1, 4) * 5 : 0, gana = ENVIO.cobra - ENVIO.wandy + propina;
    l.est = 'hecho'; l.t = 0; s.caja += gana; s.hoy.envios += gana; if (l.rapido && !s.hoy.viajes) cambiaRep(s, 1); s.hoy.viajes++;
    return { ok: true, gana, propina };
  }

  function abrir(s) {
    if (s.fase !== 'preparar') return no('El colmado ya abrió.');
    s.fase = 'abierto'; return { ok: true };
  }
  function siguienteVisita(s, resultado) { if (resultado === 'impaciente') s.hoy.cansados++; // atendido | rechazado | impaciente | vacio
    s.plan.hechas++;
    if (resultado !== 'atendido') s.hoy.idos++;
  }

  const aguante = s => s.mejoras.inversor ? Infinity : s.mejoras.nevera ? BALANCE.aguanteNevera2 : BALANCE.aguanteNevera;
  const sinLuz = s => { const a = s.plan.apagon; return !!a && s.fase === 'abierto' && s.minuto >= a.ini && s.minuto < a.fin; };
  function revisaNevera(s) { // la leche se daña si el apagón supera el aguante
    const a = s.plan.apagon;
    if (!a || s.plan.danado || s.minuto < a.ini || a.dur <= aguante(s) || s.minuto - a.ini < aguante(s)) return 0;
    s.plan.danado = true;
    let t = 0; // la leche se daña y el hielo se derrite
    for (const id in PRODUCTOS) if (PRODUCTOS[id].dana && s.inv[id].q) { const q = s.inv[id].q; s.hoy.perdidas += saca(s, id, q); t += q; }
    return t;
  }

  function cerrar(s) {
    if (s.fase !== 'abierto') return no('El día ya se cerró.');
    s.fase = 'cerrado'; s.minuto = BALANCE.cierra;
    const g = Math.min(s.caja, BALANCE.gastoDia); s.caja -= g; s.hoy.gastos += g;
    if (s.plan.pelota) s.logros.pelota = 1;
    const premio = revisaMeta(s); s.hoy.gente = atrae(s).gente; // cuentan los precios con que se vendió hoy
    s.hoy.sube = subirNivel(s);
    const r = resumen(s); s.historial.push(delDia(s)); if (s.historial.length > 30) s.historial.shift();
    return { ok: true, ...r, premioAhora: premio };
  }
  // Lo que se recuerda de cada día. Las partidas viejas solo traen ventas, neto y caja.
  const delDia = s => { const r = resumen(s); return { dia: s.dia, ventas: r.ventas, neto: r.neto, caja: s.caja, rep: s.rep, atendidos: r.atendidos, idos: r.idos, fiado: r.fiado, abonos: r.abonos, viajes: r.viajes, unid: { ...r.unid }, din: { ...r.din } }; };
  const semanaDe = dia => Math.ceil(dia / 7);
  // La última semana terminada; si todavía no hay ninguna, lo que va de la primera.
  function semana(s) {
    const ult = s.historial[s.historial.length - 1]; if (!ult) return null;
    const n = Math.max(1, Math.floor(ult.dia / 7)), de = x => s.historial.filter(d => semanaDe(d.dia) === x), dias = de(n), previa = de(n - 1), det = dias.filter(d => d.unid), pesos = {};
    const suma = (l, c) => l.reduce((a, d) => a + (d[c] || 0), 0), unid = {};
    if (!dias.length) return null;
    for (const d of det) for (const id in d.unid) if (PRODUCTOS[id]) { unid[id] = (unid[id] || 0) + d.unid[id]; pesos[id] = (pesos[id] || 0) + (d.din ? d.din[id] : d.unid[id] * PRODUCTOS[id].venta); } // antes no se podían cambiar los precios
    const mas = Object.keys(unid).map(id => ({ id, q: unid[id], din: pesos[id] })).sort((a, b) => b.din - a.din).slice(0, 3);
    const fin = dias[dias.length - 1], repAntes = n === 1 ? BALANCE.repInicial : previa.length ? previa[previa.length - 1].rep : undefined;
    return { n, dias, completa: dias.length === 7, desde: det.length < dias.length ? (det[0] || {}).dia || 0 : 1, ventas: suma(dias, 'ventas'), neto: suma(dias, 'neto'), atendidos: suma(det, 'atendidos'), fiado: suma(det, 'fiado'), abonos: suma(det, 'abonos'), viajes: suma(det, 'viajes'), mas,
      mejor: dias.reduce((a, d) => d.ventas > a.ventas ? d : a), rep: fin.rep, repAntes, antes: previa.length === 7 ? { ventas: suma(previa, 'ventas'), neto: suma(previa, 'neto') } : null };
  }
  function resumen(s) {
    const h = s.hoy, bruto = h.ventas - h.costo;
    return { ...h, bruto, neto: bruto + h.envios - h.gastos - h.perdidas, esperado: h.cajaInicio + h.cobrado + h.abonos + h.aporte + h.premio + h.envios - h.compras - h.gastos - h.mejoras };
  }
  function nuevoDia(s) {
    if (s.fase !== 'cerrado') return no('Primero cierra el día.');
    const gente = s.hoy.gente || 0; s.dia++; s.minuto = BALANCE.abre; s.fase = 'preparar'; s.hoy = hoyVacio(); s.hoy.cajaInicio = s.caja;
    if (s.caja + valorInventario(s) < 400) { s.caja += 600; s.hoy.aporte = 600; } // nunca queda bloqueado
    if (amigo(s, 'erik')) cambiaRep(s, 1);
    planear(s, gente); return { ok: true };
  }
  const porReponer = s => Object.keys(PRODUCTOS).filter(id => s.inv[id].q < PRODUCTOS[id].ini * .35);

  // Cambia dos productos de sitio. Lo frío solo va en la nevera.
  function mover(s, a, b) {
    const i = s.lugar.indexOf(a), j = s.lugar.indexOf(b);
    if (i < 0 || j < 0 || i === j) return no('Elige dos productos distintos.');
    if (!!PRODUCTOS[a].frio !== !!PRODUCTOS[b].frio) return no('Lo frío va en la nevera y lo seco fuera.');
    s.lugar[i] = b; s.lugar[j] = a; return { ok: true };
  }
  // Las partidas guardadas antes de esta mejora no traen los lugares.
  function completa(s) {
    if (!s || typeof s !== 'object' || !s.hoy) return s;
    if (s.lugar === undefined) s.lugar = [...LUGARES];
    if (Array.isArray(s.lugar)) for (const id of LUGARES.slice(s.lugar.length)) if (!s.lugar.includes(id)) s.lugar.push(id); // productos nuevos, al final
    if (s.inv && s.tuto) for (const id in PRODUCTOS) if (!s.inv[id]) { const p = PRODUCTOS[id]; s.inv[id] = { q: p.ini, v: p.ini * p.costo }; s.tuto.nuevos = 0; } // Víctor deja la primera tanda
    if (s.vecinos === undefined) s.vecinos = vecinosNuevos();
    for (const k in CLIENTES) { if (!s.vecinos[k]) s.vecinos[k] = { a: 30, h: 0, u: '' }; if (s.fiados && !s.fiados[k]) s.fiados[k] = { saldo: 0, conf: CLIENTES[k].conf, pidio: 0, hist: [] }; }
    if (s.deco === undefined) s.deco = decoNueva();
    if (s.plan) { if (s.plan.llamadas === undefined) s.plan.llamadas = []; if (s.plan.lluvia === undefined) s.plan.lluvia = null; }
    if (s.meta === undefined) s.meta = null; // la primera meta llega al día siguiente
    if (s.precio === undefined) s.precio = {};
    if (s.hoy.din === undefined) s.hoy.din = Object.fromEntries(Object.entries(s.hoy.unid || {}).map(([id, q]) => [id, q * PRODUCTOS[id].venta])); // lo vendido hoy con los precios de siempre
    for (const [k, v] of Object.entries(hoyVacio())) if (s.hoy[k] === undefined) s.hoy[k] = v;
    const h = Array.isArray(s.historial) && s.historial[s.historial.length - 1]; if (h && s.fase === 'cerrado' && h.dia === s.dia && !h.unid) s.historial[s.historial.length - 1] = delDia(s);
    return s;
  }

  // Comprueba que las cuentas cuadran; se usa en pruebas y al cargar.
  function valido(s) {
    try {
      if (!s || s.v !== BALANCE.version || !entero(s.dia) || s.dia < 1 || !['preparar', 'abierto', 'cerrado'].includes(s.fase)) return false;
      if (!entero(s.caja) || s.caja < 0 || !(s.rep >= 0 && s.rep <= 100) || !Number.isFinite(s.minuto) || !entero(s.semilla) || !entero(s.tx)) return false;
      for (const id in PRODUCTOS) { const i = s.inv[id]; if (!i || !entero(i.q) || i.q < 0 || !entero(i.v) || i.v < 0) return false; }
      for (const k in CLIENTES) { const f = s.fiados[k]; if (!f || !entero(f.saldo) || f.saldo < 0 || !Array.isArray(f.hist)) return false; }
      if (!Array.isArray(s.lugar) || s.lugar.length !== LUGARES.length || new Set(s.lugar).size !== LUGARES.length || !s.lugar.every((id, i) => PRODUCTOS[id] && !!PRODUCTOS[id].frio === esFrio(i))) return false;
      for (const k in CLIENTES) { const v = s.vecinos[k]; if (!v || !(v.a >= 0 && v.a <= 100) || !entero(v.h) || v.h < 0 || v.h > 3) return false; }
      if (!s.precio || !Object.entries(s.precio).every(([id, v]) => PRODUCTOS[id] && entero(v) && v >= rango(id).min && v <= rango(id).max)) return false;
      if (s.meta && !(entero(s.meta.n) && entero(s.meta.premio))) return false;
      if (!s.plan || !Array.isArray(s.plan.visitas) || !entero(s.plan.hechas)) return false;
      if (!s.plan.visitas.every(v => CLIENTES[v.k] && v.items.every(i => PRODUCTOS[i.id]))) return false;
      if (!['pared', 'piso', 'letrero'].every(t => DECORA[t].op[s.deco[t]]) || !s.deco.tiene) return false;
      if (!s.plan.llamadas.every(l => CLIENTES[l.k] && Number.isFinite(l.t) && l.items.every(i => PRODUCTOS[i.id]))) return false;
      return !!(s.hoy && s.mejoras && s.logros && s.tuto && Array.isArray(s.historial)) && resumen(s).esperado === s.caja;
    } catch { return false; }
  }

  return { nueva, total, precio, rango, puedePrecio, ponPrecio, subida, atrae, regatea, llega, capacidad, valorInventario, porCobrar, equipos, patrimonio, cambiaRep, esQuincena, vender, abonar, pedirAbono, precioCompra, comprar, puedeMejora, comprarMejora, planear, abrir, siguienteVisita, sinLuz, aguante, revisaNevera, cerrar, resumen, semana, nuevoDia, porReponer, avance, revisaMeta, amigo, recuerda, capitulo, alcanza, decide, tieneDeco, decorar, llueve, llamada, tocaLlamar, contesta, pierdeLlamada, mandar, regresa, mover, completa, valido, azar };
})();
