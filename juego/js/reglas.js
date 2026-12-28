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

  const hoyVacio = () => ({ ventas: 0, costo: 0, gastos: 0, perdidas: 0, atendidos: 0, idos: 0, fiado: 0, cobrado: 0, compras: 0, abonos: 0, mejoras: 0, aporte: 0, cajaInicio: 0 });

  function nueva(o = {}) {
    const s = {
      v: BALANCE.version, semilla: o.semilla ?? 1, dia: 1, minuto: BALANCE.abre, fase: 'preparar',
      caja: BALANCE.cajaInicial, rep: BALANCE.repInicial, nivel: 1, tx: 0,
      nombre: o.nombre || 'Mi Colmadito', avatar: o.avatar || 'duena', piel: o.piel || null, camisa: o.camisa || null,
      lugar: [...LUGARES], inv: {}, fiados: {}, mejoras: {}, logros: {}, tuto: {}, hoy: hoyVacio(), plan: null, historial: []
    };
    for (const id in PRODUCTOS) { const p = PRODUCTOS[id]; s.inv[id] = { q: p.ini, v: p.ini * p.costo }; }
    for (const k in CLIENTES) s.fiados[k] = { saldo: CLIENTES[k].saldo, conf: CLIENTES[k].conf, pidio: 0, hist: CLIENTES[k].saldo ? [{ d: 0, t: 'Cuenta anterior', m: CLIENTES[k].saldo }] : [] };
    s.hoy.cajaInicio = s.caja;
    planear(s);
    return s;
  }

  const total = items => items.reduce((a, i) => a + PRODUCTOS[i.id].venta * i.q, 0);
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
    const t = total(items);
    if (!entero(efectivo) || efectivo < 0 || efectivo > t) return no('El pago no es válido.');
    const f = t - efectivo;
    if (f && !s.fiados[cli]) return no('Falta el nombre para apuntar.');
    let costo = 0;
    for (const id in junto) costo += saca(s, id, junto[id]);
    s.tx = tx; s.caja += efectivo;
    s.hoy.ventas += t; s.hoy.costo += costo; s.hoy.cobrado += efectivo; s.hoy.fiado += f; s.hoy.atendidos++;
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

  /* ---------- el día ---------- */
  function pedido(s, k, pelota) {
    const c = CLIENTES[k], n = entre(s, 1, c.max), items = [], usados = {};
    let gasto = 0;
    for (let i = 0; i < n; i++) {
      let id = elige(s, c.gusta);
      if (pelota && azar(s) < .5) id = elige(s, ['refresco', 'papitas', 'agua']);
      if (usados[id]) continue;
      const p = PRODUCTOS[id];
      let q = p.granel ? entre(s, 1, 3) : id === 'huevo' ? entre(s, 2, 6) : id === 'pan' || id === 'platano' ? entre(s, 1, 4) : p.venta >= 55 ? 1 : entre(s, 1, 2);
      if (c.presupuesto) q = Math.min(q, Math.floor((c.presupuesto - gasto) / p.venta));
      if (q < 1) continue;
      usados[id] = 1; gasto += q * p.venta; items.push({ id, q });
    }
    return items.length ? items : [{ id: 'pan', q: 2 }];
  }
  function pagaCon(s, t) { // billete con que paga; a veces trae el dinero exacto
    if (azar(s) < .2) return t;
    const b = BALANCE.billetes.filter(x => x >= t);
    if (!b.length) return Math.ceil(t / 1000) * 1000;
    return b[azar(s) < .75 || b.length < 2 ? 0 : 1];
  }

  function planear(s) {
    const d = s.dia, quincena = esQuincena(d), pelota = d % 4 === 3;
    const visitas = [], horas = [];
    const bloques = [[450, 640, 4], [660, 820, 3], [840, 1000, 2], [1020, 1130, 3 + (pelota ? 2 : 0)], [1140, 1230, 2 + (pelota ? 1 : 0)]];
    for (const [a, b, n] of bloques) for (let i = 0; i < n; i++) horas.push(entre(s, a, b));
    const extra = Math.floor((s.rep - 60) / 15) + (quincena ? 3 : 0);
    for (let i = 0; i < extra; i++) horas.push(entre(s, 460, 1220));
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
      v.paga = v.paga || pagaCon(s, total(v.items));
      v.parte = Math.round(total(v.items) * (.4 + azar(s) * .4) / 5) * 5; // lo más que puede pagar hoy si pide fiado
      visitas.push(v); antes = previo; previo = v.k;
    });
    const apagon = d > 1 && azar(s) < .4 ? { ini: entre(s, 780, 1080), dur: entre(s, 90, 240) } : null;
    if (apagon) apagon.fin = apagon.ini + apagon.dur;
    s.plan = { visitas, hechas: 0, quincena, pelota, apagon, danado: false, oferta: d > 1 && azar(s) < .5 ? elige(s, Object.keys(PRODUCTOS)) : null };
  }

  function abrir(s) {
    if (s.fase !== 'preparar') return no('El colmado ya abrió.');
    s.fase = 'abierto'; return { ok: true };
  }
  function siguienteVisita(s, resultado) { // atendido | rechazado | impaciente | vacio
    s.plan.hechas++;
    if (resultado !== 'atendido') s.hoy.idos++;
  }

  const aguante = s => s.mejoras.inversor ? Infinity : s.mejoras.nevera ? BALANCE.aguanteNevera2 : BALANCE.aguanteNevera;
  const sinLuz = s => { const a = s.plan.apagon; return !!a && s.fase === 'abierto' && s.minuto >= a.ini && s.minuto < a.fin; };
  function revisaNevera(s) { // la leche se daña si el apagón supera el aguante
    const a = s.plan.apagon;
    if (!a || s.plan.danado || s.minuto < a.ini || a.dur <= aguante(s) || s.minuto - a.ini < aguante(s)) return 0;
    s.plan.danado = true;
    const i = s.inv.leche, q = i.q; if (!q) return 0;
    s.hoy.perdidas += saca(s, 'leche', q); return q;
  }

  function cerrar(s) {
    if (s.fase !== 'abierto') return no('El día ya se cerró.');
    s.fase = 'cerrado'; s.minuto = BALANCE.cierra;
    const g = Math.min(s.caja, BALANCE.gastoDia); s.caja -= g; s.hoy.gastos += g;
    if (s.plan.pelota) s.logros.pelota = 1;
    s.hoy.sube = subirNivel(s);
    const r = resumen(s); s.historial.push({ dia: s.dia, ventas: r.ventas, neto: r.neto, caja: s.caja }); if (s.historial.length > 30) s.historial.shift();
    return { ok: true, ...r };
  }
  function resumen(s) {
    const h = s.hoy, bruto = h.ventas - h.costo;
    return { ...h, bruto, neto: bruto - h.gastos - h.perdidas, esperado: h.cajaInicio + h.cobrado + h.abonos + h.aporte - h.compras - h.gastos - h.mejoras };
  }
  function nuevoDia(s) {
    if (s.fase !== 'cerrado') return no('Primero cierra el día.');
    s.dia++; s.minuto = BALANCE.abre; s.fase = 'preparar'; s.hoy = hoyVacio(); s.hoy.cajaInicio = s.caja;
    if (s.caja + valorInventario(s) < 400) { s.caja += 600; s.hoy.aporte = 600; } // nunca queda bloqueado
    planear(s); return { ok: true };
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
  const completa = s => { if (s && typeof s === 'object' && s.lugar === undefined) s.lugar = [...LUGARES]; return s; };

  // Comprueba que las cuentas cuadran; se usa en pruebas y al cargar.
  function valido(s) {
    try {
      if (!s || s.v !== BALANCE.version || !entero(s.dia) || s.dia < 1 || !['preparar', 'abierto', 'cerrado'].includes(s.fase)) return false;
      if (!entero(s.caja) || s.caja < 0 || !(s.rep >= 0 && s.rep <= 100) || !Number.isFinite(s.minuto) || !entero(s.semilla) || !entero(s.tx)) return false;
      for (const id in PRODUCTOS) { const i = s.inv[id]; if (!i || !entero(i.q) || i.q < 0 || !entero(i.v) || i.v < 0) return false; }
      for (const k in CLIENTES) { const f = s.fiados[k]; if (!f || !entero(f.saldo) || f.saldo < 0 || !Array.isArray(f.hist)) return false; }
      if (!Array.isArray(s.lugar) || s.lugar.length !== LUGARES.length || new Set(s.lugar).size !== LUGARES.length || !s.lugar.every((id, i) => PRODUCTOS[id] && !!PRODUCTOS[id].frio === i >= 12)) return false;
      if (!s.plan || !Array.isArray(s.plan.visitas) || !entero(s.plan.hechas)) return false;
      if (!s.plan.visitas.every(v => CLIENTES[v.k] && v.items.every(i => PRODUCTOS[i.id]))) return false;
      return !!(s.hoy && s.mejoras && s.logros && s.tuto && Array.isArray(s.historial)) && resumen(s).esperado === s.caja;
    } catch { return false; }
  }

  return { nueva, total, capacidad, valorInventario, porCobrar, equipos, patrimonio, cambiaRep, esQuincena, vender, abonar, pedirAbono, precioCompra, comprar, puedeMejora, comprarMejora, planear, abrir, siguienteVisita, sinLuz, aguante, revisaNevera, cerrar, resumen, nuevoDia, porReponer, mover, completa, valido, azar };
})();
