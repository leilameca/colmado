// Une reglas, escena e interfaz.
(() => {
  const $ = id => document.getElementById(id), R = Reglas, E = Escena, ico = E.icono;
  const din = n => (n < 0 ? '− ' : '') + 'RD$' + Math.abs(n).toLocaleString('en-US');
  const limpio = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const COLA = [4.05, 5.35, 6.55];
  let s = null, vista = 'menu', gente = [], sig = 0, act = null, aj = Guardado.ajustes(), luzFuera = false, previa = null, borrador = null, elegida = 'estante', historia = null, marca = null, guardadoHace = 0, guardaMal = false;

  /* ---------- piezas de pantalla ---------- */
  const bot = (t, a, c = '', off = false) => `<button class="bot ${c}" data-a="${a}" ${off ? 'disabled' : ''}>${t}</button>`;
  const bots = (...b) => `<div class="bots">${b.join('')}</div>`;
  const tit = (t, a) => `<div class="tit"><h2>${t}</h2>${a ? `<button class="x" data-a="${a}" aria-label="Cerrar">${ico('x', 2.8)}</button>` : ''}</div>`;
  const kv = f => `<div class="kv">${f.filter(Boolean).map(r => `<div class="${r[2] || ''}"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
  const av = (i, t, c = '') => `<div class="av ${c}">${ico(i)}<span>${t}</span></div>`;
  const quien = (k, ex, d) => `<div class="quien">${E.retrato(k, ex)}<div><h2>${CLIENTES[k].n}</h2><p class="nota">${d}</p></div></div>`;
  const cant = (id, q) => PRODUCTOS[id].granel ? `${q} lb` : `×${q}`;
  const tuto = (id, n, t) => s.dia === 1 && !s.tuto[id] ? av('estrella', `<b>Paso ${n} de 6.</b> ${t}`) : '';
  const confianza = c => c >= 90 ? 'Muy alta' : c >= 70 ? 'Alta' : c >= 45 ? 'Media' : 'Baja';
  const fama = r => r >= 85 ? 'Excelente' : r >= 65 ? 'Buena' : r >= 40 ? 'Regular' : 'Baja';
  const hora = m => { m = Math.floor(m / 5) * 5; const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
  const diaSemana = d => BALANCE.dias[(d - 1) % 7];

  function aviso(t, c = '') {
    const p = document.createElement('p'); p.className = c; p.textContent = t; $('avisos').append(p);
    while ($('avisos').children.length > 2) $('avisos').firstChild.remove();
    setTimeout(() => p.remove(), 3200);
  }
  function guarda() {
    if (!s) return; guardadoHace = 0;
    const ok = Guardado.guardar(s);
    if (!ok && !guardaMal) aviso('No se pudo guardar en este navegador.', 'mal');
    guardaMal = !ok;
  }
  const logro = antes => { for (const l in s.logros) if (!antes[l]) { aviso('Logro: ' + LOGROS[l], 'bien'); Sonido.toca('logro'); } };

  /* ---------- meta y vecinos ---------- */
  const textoMeta = m => ({ atiende: `Atiende a ${m.n} clientes`, ventas: `Vende ${din(m.n)}`, vende: `Vende ${m.n}${m.id && PRODUCTOS[m.id].granel ? ' lb' : ''} de ${m.id ? PRODUCTOS[m.id].n.toLowerCase() : ''}`, abonos: `Cobra ${din(m.n)} en fiados`, espera: 'Que nadie se canse de esperar' })[m.t];
  const cuentaMeta = m => m.ok ? 'Cumplida' : m.falla ? 'No se logró' : m.t === 'espera' ? 'Vas bien' : `${m.v.toLocaleString('en-US')} de ${m.n.toLocaleString('en-US')}`;
  function verMeta() {
    const m = R.avance(s); if (!m) return '';
    return `<div class="meta ${m.ok ? 'ok' : m.falla ? 'mal' : ''}"><div><b>${textoMeta(m)}</b><span>${cuentaMeta(m)}</span></div>${m.t === 'espera' ? '' : `<div class="barra"><i style="width:${m.v / m.n * 100}%"></i></div>`}<small>Meta de hoy · Premio ${din(m.premio)}</small></div>`;
  }
  function premia(n = R.revisaMeta(s)) { if (n) { aviso(`¡Meta cumplida! + ${din(n)}`, 'bien'); Sonido.toca('logro'); } }
  const carino = a => a >= 76 ? 'Como familia' : a >= 50 ? 'Te aprecia' : a >= 25 ? 'Te conoce' : 'Está distante';
  function saludo(k) {
    const v = s.vecinos[k];
    if (v.u === 'espero') return '«Hoy no me dejes esperando, ¿eh?»';
    if (v.u === 'nego') return '«La otra vez no me fiaste, pero aquí estoy».';
    if (v.u === 'fio' && deuda(k)) return '«No se me olvida que me fiaste».';
    return R.amigo(s, k) ? HISTORIAS[k].carino : CLIENTES[k].hola[(s.dia + sig) % 2];
  }

  /* ---------- atención ---------- */
  const trasSaludo = v => v.abono && deuda(v.k) ? 'abono' : 'busca';
  function llegaAlMostrador(c) {
    const v = c.v;
    act = { c, v, k: c.k, items: v.items.map(i => ({ ...i, h: 0 })), etapa: R.capitulo(s, c.k) ? 'historia' : trasSaludo(v), pac: 1, cambio: {}, frase: saludo(c.k) };
    Sonido.toca('llega'); pinta();
  }
  const libre = i => i.h >= i.q, deuda = k => s.fiados[k].saldo;
  function pagaAhora() { // el billete se ajusta si el pedido cambió
    const t = R.total(act.items); let p = act.v.paga;
    if (p < t) p = BALANCE.billetes.find(b => b >= t) || Math.ceil(t / 1000) * 1000;
    return p;
  }
  const suma = () => Object.entries(act.cambio).reduce((a, [d, n]) => a + d * n, 0);
  function molesta(n) { act.pac = Math.max(.02, act.pac - n); }
  function avanza() { // ¿ya está todo el pedido?
    if (!act.items.length) { R.cambiaRep(s, -1); aviso(`${CLIENTES[act.k].n} se fue sin nada.`, 'mal'); return despide('vacio', 'sorpresa'); }
    if (act.items.every(libre)) {
      s.tuto.busca = 1; act.etapa = act.v.modo === 'fiado' ? 'fiado' : 'paga'; act.cambio = {};
      if (act.etapa === 'paga') act.c.pose = 'paga';
    }
    pinta();
  }
  function toma(id) {
    if (vista === 'ordenar') return A.mueve(id);
    if (!act || vista || act.etapa !== 'busca') return;
    const it = act.items.find(i => i.id === id), p = PRODUCTOS[id];
    if (!it) { molesta(.04); Sonido.toca('error'); return aviso(`${p.n}: eso no lo pidió.`); }
    if (libre(it)) return aviso(`${p.n} ya está listo.`);
    if (it.b) return;
    if (s.inv[id].q < it.q) { Sonido.toca('error'); return aviso(`No alcanza: ${p.n}.`, 'mal'); }
    Sonido.toca('toque');
    if (!p.granel && it.q === 1) return manda(it);
    if (act.pesa && act.pesa.id === id) act.pesa.lb++; else act.pesa = { id, lb: p.granel ? 0 : 1 }; // tocarlo otra vez suma uno
    pinta(); const c = $('cant'); if (c && matchMedia('(pointer: fine)').matches) { c.focus({ preventScroll: true }); c.select(); }
  }
  function manda(it) { // quien atiende lo busca; queda listo cuando vuelve
    const a = act; it.b = 1; a.pesa = null;
    E.busca(it.id, () => { if (act !== a || !a.items.includes(it)) return; it.b = 0; it.h = it.q; Sonido.toca('pone'); avanza(); });
    pinta();
  }
  const dibujo = () => { const { id, lb } = act.pesa; return PRODUCTOS[id].granel ? E.pieza(balanza(-.2, -.2, 0) + (lb ? pr(id, 0, 0, .5, .3 + Math.min(lb, 5) * .08) : ''), '-55 -100 110 125') : E.pieza(Array.from({ length: Math.min(9, Math.ceil(lb)) }, (_, i) => at((i % 3) * 46 - 46, Math.floor(i / 3) * 40 - 30, .42, PR[id]())).join(''), '-80 -85 160 150'); };
  function cobra(efectivo) {
    const antes = { ...s.logros }, k = act.k;
    const r = R.vender(s, { tx: s.tx + 1, cli: k, items: act.items.map(({ id, q }) => ({ id, q })), efectivo });
    if (!r.ok) { Sonido.toca('error'); return aviso(r.msg, 'mal'); }
    if (act.pac > .35 && s.hoy.atendidos % 3 === 1) R.cambiaRep(s, 1); // la fama se gana poco a poco
    if (r.fiado) s.tuto.fiado = 1; else s.tuto.paga = 1;
    Sonido.toca('caja');
    aviso(r.fiado ? `Caja + ${din(efectivo)} · Libreta + ${din(r.fiado)}` : `Venta cobrada: + ${din(r.total)}`, 'bien');
    aviso(CLIENTES[k].gracias); logro(antes); act.como = !r.fiado ? 'bien' : efectivo ? 'parte' : 'fio'; despide('atendido', 'feliz');
  }
  function despide(resultado, ex) {
    const c = act.c; R.recuerda(s, act.k, { atendido: act.como, impaciente: 'espero', rechazado: 'nego' }[resultado]); act = null; E.suelta(); c.ex = ex; c.sale = true; c.pose = 'idle'; c.tx = 3.55; c.ty = 5.2;
    R.siguienteVisita(s, resultado); premia(); guarda(); pinta();
  }

  /* ---------- reloj ---------- */
  function paso(dt) {
    const enPausa = vista || !s || s.fase !== 'abierto';
    if (enPausa) return;
    const plan = s.plan, fila = gente.filter(c => !c.sale);
    const falta = sig < plan.visitas.length;
    s.minuto = Math.min(BALANCE.cierra, s.minuto + dt * (fila.length ? BALANCE.minPorSeg : BALANCE.minPorSegVacio));
    if (falta && fila.length < 3) {
      const v = plan.visitas[sig];
      if ((v.m <= s.minuto || s.minuto >= BALANCE.cierra) && !gente.some(c => c.k === v.k)) { gente.push({ k: v.k, v, x: 2.9, y: 9, ex: 'normal' }); sig++; }
    }
    gente.filter(c => !c.sale).forEach((c, i) => { c.tx = 2.9; c.ty = COLA[i]; });
    for (const c of gente) if (c.sale && !c.anda && c.y > 5 && c.ty < 9) c.ty = 9.4;
    E.mueve(gente, dt, aj.calma);
    gente = gente.filter(c => { if (c.sale && c.y > 9.3) { E.quita(c); return false; } return true; });
    E.trabaja(dt, aj.calma);
    const uno = gente.find(c => !c.sale);
    if (uno && !act && !uno.anda && uno.y === COLA[0]) llegaAlMostrador(uno);

    if (act) {
      const primera = s.dia === 1 && s.plan.hechas < 2; // las dos primeras ventas enseñan, sin prisa
      if (!primera && act.etapa !== 'historia') act.pac -= dt / (aj.tranquilo ? BALANCE.pacienciaTranquila : BALANCE.paciencia) / (R.amigo(s, 'maritza') ? 1.25 : 1);
      const ex = act.pac < .3 ? 'impaciente' : 'normal'; if (act.c.ex !== ex) act.c.ex = ex;
      muestraPaciencia();
      if (act.pac <= 0) { R.cambiaRep(s, -3); Sonido.toca('error'); aviso(`${CLIENTES[act.k].n} se cansó de esperar.`, 'mal'); despide('impaciente', 'impaciente'); }
    }
    const ahora = R.sinLuz(s);
    if (ahora !== luzFuera) {
      luzFuera = ahora; Sonido.toca(ahora ? 'apagon' : 'logro');
      aviso(ahora ? (s.mejoras.inversor ? 'Se fue la luz, pero tu inversor aguanta.' : `Se fue la luz. La leche aguanta ${R.aguante(s) / 60 | 0} h${R.aguante(s) % 60 ? ' y media' : ''}.`) : '¡Llegó la luz!', ahora ? 'mal' : 'bien'); pinta();
    }
    const d = R.revisaNevera(s); if (d) { aviso(`Se dañaron ${d} leches por el apagón.`, 'mal'); pinta(); }
    escenario(); hudHora();
    if ((guardadoHace += dt) > 10) guarda();
    if (s.minuto >= BALANCE.cierra && sig >= plan.visitas.length && !gente.length && !act) {
      const antes = { ...s.logros }, r = R.cerrar(s); luzFuera = false; guarda(); logro(antes); if (r.premioAhora) premia(r.premioAhora); if (s.hoy.sube) Sonido.toca('logro'); abre('cierre');
    }
  }
  function muestraPaciencia() {
    const b = $('pac'); if (!b) return; const p = Math.max(0, act.pac), n = p < .3 ? 2 : p < .65 ? 1 : 0;
    b.style.width = p * 100 + '%'; b.style.background = ['#4F9650', '#C98F2C', '#D85C3D'][n];
    if (b.dataset.n !== String(n)) { b.dataset.n = n; $('pact').textContent = ['Con calma', 'Se inquieta', 'Se va pronto'][n]; $('paci').innerHTML = ico(['cara', 'serio', 'triste'][n]); }
  }
  function enfoca(dt) {
    const general = ['manana', 'cierre', 'ordenar'].includes(vista) || !vista && !act && !gente.some(c => !c.sale);
    const it = !vista && act && act.etapa === 'busca' && (act.pesa || act.items.find(i => !libre(i) && !i.b));
    E.camara(dt, aj.calma, vista && !general ? null : general, it ? it.id : null);
  }
  let antesT = 0;
  function cuadro(t) { const dt = Math.min(.1, (t - antesT) / 1000 || 0); antesT = t; paso(dt); if (s) enfoca(dt); requestAnimationFrame(cuadro); }

  /* ---------- pantallas ---------- */
  const paneles = {
    menu() {
      const c = previa && previa.s;
      return E.logotipo() + `<p style="text-align:center">De un colmadito a un imperio de barrio</p>` +
        (previa && previa.respaldo ? av('alerta', 'La última partida estaba dañada. Recuperamos la copia anterior.', 'er') : '') +
        (c ? bots(bot(`Continuar · Día ${c.dia}`, 'continuar', 'p')) + bots(bot('Nueva partida', 'confirmar')) : bots(bot('Nueva partida', 'crear', 'p'))) +
        bots(bot('Ajustes', 'abre:ajustes')) + '<p class="nota" style="text-align:center">Gratis de verdad: sin anuncios ni compras.</p>';
    },
    confirma: () => tit('¿Empezar de nuevo?') + av('alerta', `Se borrará tu partida del día ${previa.s.dia}. No se puede recuperar.`, 'er') + bots(bot('Volver', 'abre:menu', 'p'), bot('Borrar y empezar', 'crear')),
    crear() {
      const b = borrador, base = PJ[b.avatar];
      const tonos = (t, c, l) => `<div class="tonos"><span>${t}</span>${l.map((x, i) => `<button class="tono ${(b[c] || (c === 'piel' ? base.skin : base.top)) === x ? 'on' : ''}" style="background:${x}" data-a="tono:${c},${i}" aria-label="${t} ${i + 1}" aria-pressed="${(b[c] || (c === 'piel' ? base.skin : base.top)) === x}"></button>`).join('')}</div>`;
      return tit('Tu colmado', 'abre:menu') + `<div class="avs">${['duena', 'dueno'].map((k, i) => `<button data-a="avatar:${k}" class="${b.avatar === k ? 'on' : ''}" aria-pressed="${b.avatar === k}" aria-label="Personaje ${i + 1}">${E.figura({ ...PJ[k], ...(b.avatar === k ? { skin: b.piel || PJ[k].skin, top: b.camisa || PJ[k].top } : {}) })}</button>`).join('')}</div>` +
        tonos('Piel', 'piel', PIELES) + tonos('Camisa', 'camisa', CAMISAS) +
        `<label class="campo"><span class="nota">Nombre del colmado</span><input type="text" id="nombre" maxlength="18" autocomplete="off" value="${limpio(b.nombre)}"></label>` + bots(bot('Empezar', 'empezar', 'p'));
    },
    manana() {
      const p = s.plan, baja = R.porReponer(s), n = [];
      if (s.hoy.aporte) n.push(av('caja', `La familia te ayudó con ${din(s.hoy.aporte)} para levantar el negocio.`, 'si'));
      if (p.quincena) n.push(av('caja', 'Es quincena: vienen a comprar y a abonar.', 'si'));
      if (p.pelota) n.push(av('estrella', 'Hoy hay juego de pelota. Se venderán refrescos y papitas.'));
      if (p.oferta) n.push(av('sup', `Víctor rebaja ${PRODUCTOS[p.oferta].n.toLowerCase()} un ${BALANCE.descuento * 100} % si llevas dos lotes.`));
      if (baja.length) n.push(av('inv', 'Queda poco: ' + baja.map(i => PRODUCTOS[i].n.toLowerCase()).join(', ') + '.', 'er'));
      return tit(`Día ${s.dia} · ${diaSemana(s.dia)}`) + (s.dia === 1 ? tuto('abre', 1, 'Arriba ves la hora, la caja y tu reputación. Abajo están el inventario y los fiados.') : n.join('') || '<p>Un día tranquilo en el barrio.</p>') + verMeta() +
        bots(bot('Abrir el colmado', 'abrir', 'p')) + (baja.length ? bots(bot('Reponer primero', 'abre:suplidores', 's')) : '');
    },
    atender() {
      if (!act) return `<h2>${gente.some(c => !c.sale) ? 'Viene un cliente' : 'Todo tranquilo'}</h2><p class="nota">${R.porReponer(s).length ? 'Buen momento para reponer mercancía.' : 'El reloj corre más rápido mientras esperas.'}</p>${verMeta()}`;
      const a = act, c = CLIENTES[a.k], t = R.total(a.items);
      const cab = (ex, d) => quien(a.k, ex, d) + `<div class="pac"><span id="paci">${ico('cara')}</span><div class="barra"><i id="pac"></i></div><span id="pact">Con calma</span></div>`;
      if (a.pesa) {
        const it = a.items.find(i => i.id === a.pesa.id), p = PRODUCTOS[it.id], u = p.granel ? 'lb' : 'unid.';
        return tit((p.granel ? 'Pesa: ' : 'Cuenta: ') + p.n.toLowerCase(), 'pesaNo') + `<div class="pesa"><div id="dibujo">${dibujo()}</div><div><label class="cant"><input type="text" id="cant" inputmode="decimal" autocomplete="off" maxlength="4" value="${a.pesa.lb}" aria-label="Cantidad de ${p.n.toLowerCase()}"> ${u}</label>Pidió <b>${it.q}</b></div></div>` +
          (p.granel ? bots(bot('− ½', 'libra:-0.5'), bot('+ ½', 'libra:0.5'), bot('+ 1', 'libra:1')) : bots(bot('− 1', 'libra:-1'), bot('+ 1', 'libra:1'), bot('+ 5', 'libra:5'))) + bots(bot('Buscar', 'pesaSi', 'p'));
      }
      const lista = a.items.map(i => {
        const p = PRODUCTOS[i.id], hay = s.inv[i.id].q;
        if (!libre(i) && hay < i.q) {
          const otro = p.alt.find(x => s.inv[x].q >= i.q && !a.items.some(y => y.id === x));
          return `<div class="fila falta">${E.producto(i.id)}<span>${p.n} <em>${hay ? `Pide ${i.q}, quedan ${hay}` : 'Agotado'}</em></span>${hay ? bot('Dar ' + hay, 'dar:' + i.id, 's') : ''}${otro ? bot('Ofrecer ' + PRODUCTOS[otro].n.toLowerCase(), `ofrecer:${i.id},${otro}`, 's') : ''}${bot('Quitar', 'quitar:' + i.id)}</div>`;
        }
        return `<div class="fila ${libre(i) ? 'ok' : ''}">${E.producto(i.id)}<span>${p.n} <em>${cant(i.id, i.q)}</em></span><b>${a.etapa === 'busca' ? (libre(i) ? 'Listo' : i.b ? 'Voy…' : 'Falta') : din(p.venta * i.q)}</b></div>`;
      }).join('');
      const pedido = `<div class="pedido">${lista}</div>`;
      if (a.etapa === 'historia') {
        const h = R.capitulo(s, a.k); if (!h) { a.etapa = trasSaludo(a.v); return paneles.atender(); }
        return quien(a.k, 'normal', carino(s.vecinos[a.k].a)) + `<p class="cuento">${h.t}</p>` + h.op.map((o, i) => bots(bot(o.t + (R.alcanza(s, o) ? '' : ' (no te queda)'), 'decide:' + i, i ? '' : 'p', !R.alcanza(s, o)))).join('');
      }
      if (a.etapa === 'abono') return cab('feliz', a.k === 'maritza' ? '«Hoy vine a saldar lo mío».' : '«Llegó la quincena, mira lo tuyo».') + kv([['Te debe', din(deuda(a.k))], ['Abona hoy', din(Math.min(a.v.abono, deuda(a.k))), 'fin']]) + bots(bot('Recibir abono', 'abono', 'p'));
      if (a.etapa === 'busca') return tuto('busca', 2, 'Toca en el local lo que pide el cliente, o búscalo en la lista.') + cab('normal', a.frase) + pedido + (a.lista ? `<div class="rej">${Object.keys(PRODUCTOS).filter(i => a.lista !== 'frio' || PRODUCTOS[i].frio).map(i => `<button class="prod" data-a="toma:${i}">${E.producto(i)}<span><b>${PRODUCTOS[i].n}</b><small>${s.inv[i].q || 'Agotado'}</small></span></button>`).join('')}</div>` : '') + bots(bot(a.lista ? 'Cerrar la lista' : 'Buscar en la lista', 'lista'));
      if (a.etapa === 'paga') {
        const p = pagaAhora(), dev = p - t, x = suma();
        return tuto('paga', 3, 'Entrega la devuelta exacta tocando monedas y billetes.') + cab('feliz', a.frase) + pedido + kv([['Total', din(t)], ['Paga con', din(p)], ['Devuelta', din(dev), 'fin']]) +
          (dev ? `<div class="monedas">${BALANCE.monedas.filter(m => m <= Math.max(50, dev)).map(m => `<button class="moneda ${m >= 50 ? 'bil' : ''} ${a.cambio[m] ? 'on' : ''}" data-a="moneda:${m}" aria-label="Dar ${m} pesos${a.cambio[m] ? ', llevas ' + a.cambio[m] : ''}">${m}${a.cambio[m] ? `<i>${a.cambio[m]}</i>` : ''}</button>`).join('')}</div>` : '') +
          (dev === x ? av('ok', dev ? 'Devuelta correcta' : 'Trajo el dinero exacto', 'si') : x > dev ? av('alerta', `Te sobran ${din(x - dev)}. Corregir no cuesta reputación.`, 'er') : av('caja', `Llevas ${din(x)}. Faltan ${din(dev - x)}.`, 'in')) +
          bots(bot('Cobrar y entregar', 'cobrar', 'p', dev !== x), x ? bot('Borrar', 'borrar') : '');
      }
      const f = s.fiados[a.k], puede = Math.min(a.v.parte, t - 5);
      if (a.etapa === 'fiado') return tuto('fiado', 4, 'Decide si le fías. Lo que fíes queda en la libreta y no entra a la caja.') + cab('normal', c.fiado || c.hola[0]) + pedido + kv([['Total', din(t)], ['Ya debe', din(f.saldo), f.saldo > 500 ? 'al' : ''], ['Confianza', `${confianza(f.conf)} · ${f.conf} %`]]) +
        (puede > 0 ? bots(bot('Que pague una parte', 'parte', 'p')) : '') + bots(bot('Fiar todo', 'fiar', 's'), bot('No fiar', 'nofiar'));
      if (a.etapa === 'parte') return tit('Paga una parte', 'etapa:fiado') + `<p class="nota">${c.n} puede pagar hasta ${din(puede)} ahora.</p><input type="range" id="parte" min="5" max="${puede}" step="5" value="${a.parte}" aria-label="Cuánto paga ahora">` + kv([['Entra a la caja', din(a.parte)], ['Va a la libreta', din(t - a.parte)], ['Nuevo saldo', din(f.saldo + t - a.parte), 'al']]) + bots(bot('Confirmar', 'confirmaParte', 'p'));
      return '';
    },
    inventario: () => tit('Inventario', 'cierra') + `<div class="rej">${Object.keys(PRODUCTOS).map(id => { const q = s.inv[id].q, b = R.porReponer(s).includes(id); return `<div class="prod ${b ? 'bajo' : ''}">${E.producto(id)}<span><b>${PRODUCTOS[id].n}</b><small>${q ? (b ? 'Quedan ' : '') + q + ' de ' + R.capacidad(s, id) : 'Agotado'}</small></span></div>`; }).join('')}</div>` + kv([['Valor al costo', din(R.valorInventario(s))]]) + bots(bot('Reponer con Víctor', 'abre:suplidores', 'p'), bot('Ordenar el local', 'abre:ordenar')),
    ordenar: () => tit('Ordenar el local', 'cierra') + av('inv', marca ? `${PRODUCTOS[marca].n}: ahora toca con cuál lo cambias.` : 'Toca un producto, aquí o en el local, y luego otro para cambiarlos de lugar.', 'in') +
      ZONAS.map(([n, a, b]) => `<h3>${n}</h3><div class="rej">${s.lugar.slice(a, b).map(id => `<button class="prod ${marca === id ? 'on' : ''}" data-a="mueve:${id}" aria-pressed="${marca === id}" ${marca && !!PRODUCTOS[marca].frio !== !!PRODUCTOS[id].frio ? 'disabled' : ''}>${E.producto(id)}<span><b>${PRODUCTOS[id].n}</b></span></button>`).join('')}</div>`).join('') + bots(bot('Listo', 'cierra', 'p')),
    suplidores() {
      const ids = Object.keys(PRODUCTOS).sort((a, b) => s.inv[a].q / PRODUCTOS[a].ini - s.inv[b].q / PRODUCTOS[b].ini);
      const of = s.plan.oferta;
      return tit('Suplidores', 'cierra') + `<div class="quien">${E.retrato('victor', 'feliz')}<div><h2>Víctor</h2><p class="nota">${of ? `«Dos lotes de ${PRODUCTOS[of].n.toLowerCase()} y te mejoro el precio».` : '«Dime qué te falta, que lo traigo ahora».'}</p></div></div>` + tuto('repone', 5, 'Compra lo que falte. Pagas de la caja y la mercancía llega al momento.') +
        ids.map(id => { const p = PRODUCTOS[id], c = R.precioCompra(s, id, 1), d = R.precioCompra(s, id, 2), cap = R.capacidad(s, id), q = s.inv[id].q; const b = (x, n) => bot(`+${x.n}<br>${din(x.total)}`, `comprar:${id},${n}`, x.oferta ? 's' : '', x.total > s.caja || q + x.n > cap); return `<div class="fila compra">${E.producto(id)}<span>${p.n} <em>${q} de ${cap}</em></span>${b(c, 1)}${b(d, 2)}</div>`; }).join('');
    },
    fiados() {
      if (historia) { const f = s.fiados[historia]; return tit(CLIENTES[historia].n, 'historia:') + kv([['Debe', din(f.saldo), 'al'], ['Confianza de pago', `${confianza(f.conf)} · ${f.conf} %`], ['Cariño', carino(s.vecinos[historia].a)]]) + '<h3>Su historia</h3>' + suHistoria(historia) + '<h3>Cuenta</h3>' + (f.hist.length ? kv(f.hist.slice(-10).reverse().map(h => [`${h.d ? 'Día ' + h.d : 'Antes'} · ${h.t}`, (h.m > 0 ? '+ ' : '') + din(h.m)])) : '<p class="nota">Sin movimientos.</p>'); }
      const falta = (BALANCE.quincenaCada - s.dia % BALANCE.quincenaCada) % BALANCE.quincenaCada;
      return tit('Libreta del fiado', 'cierra') + Object.keys(CLIENTES).map(k => { const f = s.fiados[k]; return `<div class="fila" style="flex-wrap:wrap">${E.retrato(k).replace('class="cara"', 'class="cara" style="width:42px;height:42px"')}<span>${CLIENTES[k].n}<br><em>Confianza ${confianza(f.conf).toLowerCase()} · ${f.conf} %</em></span><b>${din(f.saldo)}</b><div class="bots" style="width:100%">${bot('Ver a fondo', 'historia:' + k)}${bot(f.pidio === s.dia ? 'Ya le pediste hoy' : 'Pedir un abono', 'pedir:' + k, 's', !f.saldo || f.pidio === s.dia)}</div></div>`; }).join('') +
        kv([['Te deben en total', din(R.porCobrar(s)), 'al'], ['Próxima quincena', falta ? `En ${falta} día${falta > 1 ? 's' : ''}` : 'Hoy']]);
    },
    finanzas() {
      const h = R.resumen(s), n = BALANCE.nivel2;
      return tit('Finanzas', 'cierra') + '<h3>Caja de hoy</h3>' + kv([['Al abrir', din(h.cajaInicio)], ['Ventas cobradas', '+ ' + din(h.cobrado)], ['Abonos', '+ ' + din(h.abonos)], h.aporte && ['Ayuda familiar', '+ ' + din(h.aporte)], h.premio && ['Premio de la meta', '+ ' + din(h.premio)], ['Mercancía', din(-h.compras)], h.mejoras && ['Mejoras', din(-h.mejoras)], ['Gastos', din(-h.gastos)], ['En caja', din(s.caja), 'fin']]) +
        '<h3>Lo que vale tu negocio</h3>' + kv([['Caja', din(s.caja)], ['Mercancía', din(R.valorInventario(s))], ['Equipos', din(R.equipos(s))], ['Fiados por cobrar', din(R.porCobrar(s))], ['Patrimonio', din(R.patrimonio(s)), 'fin']]) +
        (s.nivel === 1 ? `<p class="nota">Para llegar a «Mi colmadito»: patrimonio de ${din(n.patrimonio)}, reputación ${n.rep} y ${n.mejoras} mejoras.</p>` : '') +
        `<h3>Logros</h3><p class="nota">${Object.keys(LOGROS).map(l => (s.logros[l] ? '✓ ' : '○ ') + LOGROS[l]).join(' · ')}</p>`;
    },
    mejoras() {
      const dib = { estante: [shelf(-.7, -.2, 1.35, [['jabon', 'cafe', 'aceite'], ['papitas', 'leche', 'cafe'], ['cafe', 'aceite', 'jabon']]), '-90 -175 160 220'], nevera: [fridge2(-.65), '-70 -205 180 260'], inversor: [inversor(-.5, -.2), '-50 -100 110 125'] };
      const r = R.puedeMejora(s, elegida);
      return tit('Mejoras', 'cierra') + tuto('mejora', 6, 'Una mejora cambia tu local. No hay prisa: puedes ahorrar.') + Object.keys(MEJORAS).map(m => { const x = MEJORAS[m], p = R.puedeMejora(s, m); return `<button class="mejora ${elegida === m ? 'on' : ''}" data-a="elige:${m}" aria-pressed="${elegida === m}">${E.pieza(...dib[m])}<span><b>${x.n}</b><small>${x.d}</small><strong>${s.mejoras[m] ? 'Instalada' : din(x.precio)}</strong>${p.ok || s.mejoras[m] ? '' : `<em>${p.msg}</em>`}</span></button>`; }).join('') +
        bots(bot(s.mejoras[elegida] ? 'Ya instalada' : 'Comprar ' + MEJORAS[elegida].n.toLowerCase(), 'mejorar', 'p', !r.ok));
    },
    pausa: () => tit('Pausa') + av('pausa', 'El tiempo está detenido. Todo sigue donde lo dejaste.', 'in') + verMeta() + bots(bot('Seguir', 'cierra', 'p')) + bots(bot('Ajustes', 'abre:ajustes'), bot('Guardar', 'guardar')) + bots(bot('Salir al menú', 'salir')),
    ajustes() {
      const rango = (t, k) => `<label class="ajuste">${t}<input type="range" min="0" max="10" value="${aj[k]}" data-j="${k}"></label>`, chk = (t, k) => `<label class="ajuste">${t}<input type="checkbox" ${aj[k] ? 'checked' : ''} data-j="${k}"></label>`;
      return tit('Ajustes', 'abre:' + (s ? 'pausa' : 'menu')) + rango('Música', 'musica') + rango('Efectos', 'efectos') + chk('Modo tranquilo', 'tranquilo') + chk('Reducir movimiento', 'calma') + chk('Texto grande', 'grande') + '<p class="nota">En modo tranquilo los clientes esperan mucho más. Tu partida se guarda solo en este equipo.</p>';
    },
    cierre() {
      const h = R.resumen(s), baja = R.porReponer(s);
      return tit(`Cierre del día ${s.dia}`) + (h.sube ? av('estrella', '¡Subiste de nivel! Ahora eres «Mi colmadito».', 'si') : '') + kv([['Clientes atendidos', `${h.atendidos} de ${h.atendidos + h.idos}`], ['Ventas', din(h.ventas)], ['Costo de lo vendido', din(-h.costo)], ['Gastos del local', din(-h.gastos)], h.perdidas && ['Mercancía dañada o regalada', din(-h.perdidas), 'al'], [h.neto < 0 ? 'Pérdida del día' : 'Ganancia del día', din(h.neto), h.neto < 0 ? 'al' : 'fin']]) +
        kv([['Fiado hoy', din(h.fiado)], h.abonos && ['Abonos recibidos', din(h.abonos)], ['Reputación', `${fama(s.rep)} · ${s.rep}`], ['Caja', din(s.caja)]]) + verMeta() + (baja.length ? av('inv', 'Mañana repón: ' + baja.map(i => PRODUCTOS[i].n.toLowerCase()).join(', ') + '.', 'in') : '') +
        bots(bot('Día siguiente', 'siguiente', 'p')) + bots(bot('Reponer', 'abre:suplidores', baja.length ? 's' : ''), bot('Ver mejoras', 'abre:mejoras'));
    }
  };
  function suHistoria(k) {
    const v = s.vecinos[k], h = HISTORIAS[k], l = h.cap.slice(0, v.h).map(c => `<li>${c.r}</li>`).join('');
    return (l ? `<ul class="recuerdos">${l}</ul>` : '') + (R.amigo(s, k) ? av('estrella', h.premio, 'si') : `<p class="nota">${v.h ? 'Aún tiene algo que contarte.' : 'Trátale bien y te irá contando su vida.'}</p>`);
  }
  const PIELES = ['#5C3626', '#7C4A31', '#A56A45', '#C98F64', '#E0B08A'], CAMISAS = ['#F4C34F', '#F6E8CE', '#D85C3D', '#468EAD', '#8E4B78'];
  const INICIO = ['menu', 'crear', 'confirma'], NAV = [['inventario', 'inv', 'Inventario'], ['suplidores', 'sup', 'Suplidores'], ['fiados', 'fiado', 'Fiados'], ['finanzas', 'fin', 'Finanzas'], ['mejoras', 'mej', 'Mejoras']];

  function hudHora() { const h = $('hora'), t = hora(s.minuto); if (h && h.textContent !== t) h.textContent = t; }
  function escenario() {
    const mal = s.fase === 'abierto' && R.sinLuz(s) && !s.mejoras.inversor;
    E.local(s, s.minuto > 1110 || mal); E.luz(s.fase === 'preparar' ? BALANCE.abre : s.minuto, mal);
  }
  function pinta() {
    const p = $('panel'), foco = document.activeElement, da = p.contains(foco) || $('nav').contains(foco) ? foco.dataset.a || foco.id : null, antes = p.dataset.v, v = vista || 'atender';
    const jugando = !!s, y = p.scrollTop;
    $('hud').hidden = $('nav').hidden = $('zoom').hidden = !jugando;
    p.className = INICIO.includes(v) || !s ? 'inicio' : v === 'atender' || v === 'manana' || v === 'ordenar' ? (act && !vista && act.etapa === 'paga' ? 'cobro' : '') : 'amplio';
    p.innerHTML = paneles[v](); p.dataset.v = v; p.scrollTop = antes === v ? y : 0;
    if (jugando) {
      $('hud').innerHTML = `<div><small>Día ${s.dia} · ${diaSemana(s.dia)}</small><b id="hora">${hora(s.minuto)}</b></div><div class="caja"><small>Caja</small><b>${din(s.caja)}</b></div><div><small>Reputación</small><b>${fama(s.rep)} · ${s.rep}</b></div><div class="nivel"><small>Nivel ${s.nivel}</small><b>${s.nivel === 1 ? 'El ventorrillo' : 'Mi colmadito'}</b></div>${s.meta ? `<div class="hmeta"><small>Meta</small><b>${cuentaMeta(R.avance(s))}</b></div>` : ''}<button class="redondo" data-a="abre:pausa" aria-label="Pausa">${ico('pausa', 3)}</button>`;
      const baja = R.porReponer(s).length;
      $('nav').innerHTML = NAV.map(([a, i, t]) => `<button data-a="abre:${a}" class="${vista === a ? 'on' : ''}" ${vista === a ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${a === 'inventario' && baja ? `<i aria-label="${baja} por reponer">${baja}</i>` : ''}</button>`).join('');
      escenario();
      for (const e of document.querySelectorAll('#fondo [data-p]')) e.classList.toggle('busca', !vista && !!act && act.etapa === 'busca' && !act.pesa && s.dia === 1 && s.plan.hechas < 3 && act.items.some(i => i.id === e.dataset.p && !libre(i) && !i.b) || vista === 'ordenar' && e.dataset.p === marca);
    }
    if (jugando) E.panelEn(p.getBoundingClientRect().top);
    if (act && !vista) muestraPaciencia();
    if (da) { const n = [...document.querySelectorAll('[data-a],#parte,#nombre,#cant')].find(e => (e.dataset.a || e.id) === da && !e.disabled); (n || p).focus({ preventScroll: true }); }
    E.refrescaDefs();
  }
  function abre(v) { vista = v; marca = null; if (v !== 'fiados') historia = null; pinta(); }
  function cierra() { vista = !s ? 'menu' : s.fase === 'preparar' ? 'manana' : s.fase === 'cerrado' ? 'cierre' : null; historia = marca = null; pinta(); }
  function entra(nuevo) { E.suelta(true); for (const c of gente) E.quita(c); s = nuevo; gente = []; act = null; sig = s.plan.hechas; luzFuera = R.sinLuz(s); cierra(); E.encuadra(); }
  function alMenu() { for (const c of gente) E.quita(c); gente = []; act = null; s = null; previa = Guardado.cargar(); vista = 'menu'; E.calle(previa.s || { avatar: 'duena' }); E.luz(480, false); pinta(); E.encuadra(); }

  const A = {
    abre, cierra, zoom: f => E.acerca(+f),
    continuar: () => entra(previa.s), confirmar: () => abre('confirma'),
    crear() { borrador = { avatar: 'duena', piel: null, camisa: null, nombre: 'Mi Colmadito' }; abre('crear'); },
    avatar(k) { borrador.nombre = $('nombre').value; borrador.avatar = k; borrador.piel = borrador.camisa = null; pinta(); },
    tono(c, i) { borrador.nombre = $('nombre').value; borrador[c] = (c === 'piel' ? PIELES : CAMISAS)[i]; pinta(); },
    empezar() { borrador.nombre = $('nombre').value.trim() || 'Mi Colmadito'; entra(R.nueva({ ...borrador, semilla: SEMILLA || Date.now() | 0 })); guarda(); },
    abrir() { s.tuto.abre = 1; R.abrir(s); sig = 0; vista = null; Sonido.toca('llega'); guarda(); pinta(); },
    siguiente() { if (s.dia === 1) s.tuto.mejora = s.tuto.repone = 1; R.nuevoDia(s); sig = 0; guarda(); cierra(); },
    guardar() { guarda(); if (!guardaMal) aviso('Partida guardada.', 'bien'); }, salir() { guarda(); alMenu(); },
    toma, lista() { act.lista = act.lista ? '' : 'todo'; pinta(); },
    libra(n) { act.pesa.lb = Math.max(0, Math.min(99, act.pesa.lb + +n)); Sonido.toca('pone'); pinta(); }, pesaNo() { act.pesa = null; pinta(); },
    pesaSi() {
      const it = act.items.find(i => i.id === act.pesa.id), u = PRODUCTOS[it.id].granel ? ' lb' : '';
      if (act.pesa.lb !== it.q) { molesta(.03); Sonido.toca('error'); return aviso(`Pidió ${it.q}${u} y pusiste ${act.pesa.lb}${u}.`, 'mal'); }
      Sonido.toca('toque'); manda(it);
    },
    mueve(id) {
      if (!marca || marca === id) { marca = marca ? null : id; Sonido.toca('toque'); return pinta(); }
      const r = R.mover(s, marca, id); if (!r.ok) { Sonido.toca('error'); return aviso(r.msg, 'mal'); }
      marca = null; Sonido.toca('pone'); guarda(); pinta();
    },
    quitar(id) { act.items = act.items.filter(i => i.id !== id); act.corto = 1; avanza(); },
    dar(id) { const i = act.items.find(x => x.id === id); i.q = s.inv[id].q; i.h = Math.min(i.h, i.q); avanza(); },
    ofrecer(id, otro) { const i = act.items.find(x => x.id === id); if (R.azar(s) < .8) { i.id = otro; i.h = 0; aviso(`Aceptó ${PRODUCTOS[otro].n.toLowerCase()}.`, 'bien'); } else { act.items = act.items.filter(x => x !== i); aviso(`No quiso ${PRODUCTOS[otro].n.toLowerCase()}.`); } avanza(); },
    abono() { const antes = { ...s.logros }, m = Math.min(act.v.abono, deuda(act.k)); if (m) { R.abonar(s, act.k, m); aviso(`Abono recibido: + ${din(m)}`, 'bien'); Sonido.toca('caja'); logro(antes); } act.v.abono = 0; act.etapa = 'busca'; premia(); guarda(); pinta(); },
    decide(i) {
      const antes = { ...s.logros }, k = act.k, r = R.decide(s, k, +i); if (!r.ok) { Sonido.toca('error'); return aviso(r.msg, 'mal'); }
      act.frase = r.dice; act.etapa = trasSaludo(act.v); Sonido.toca('logro');
      if (r.monto) aviso(`Abono recibido: + ${din(r.monto)}`, 'bien'); if (r.amigo) aviso(`${CLIENTES[k].n}: ${HISTORIAS[k].premio}`, 'bien');
      logro(antes); premia(); guarda(); pinta();
    },
    moneda(m) { act.cambio[m] = (act.cambio[m] || 0) + 1; Sonido.toca('moneda'); pinta(); }, borrar() { act.cambio = {}; pinta(); },
    cobrar() { const t = R.total(act.items); if (suma() !== pagaAhora() - t) return; cobra(t); },
    etapa(e) { act.etapa = e; pinta(); }, parte() { act.parte = Math.min(act.v.parte, R.total(act.items) - 5); act.etapa = 'parte'; pinta(); },
    confirmaParte: () => cobra(act.parte), fiar: () => cobra(0),
    nofiar() { const k = act.k; s.tuto.fiado = 1; if (s.fiados[k].conf >= 80) { R.cambiaRep(s, -2); aviso('Le dolió la desconfianza: reputación − 2.', 'mal'); } aviso(CLIENTES[k].no || 'Se fue sin comprar.'); despide('rechazado', 'normal'); },
    comprar(id, n) { const r = R.comprar(s, id, +n); if (!r.ok) return aviso(r.msg, 'mal'); s.tuto.repone = 1; Sonido.toca('caja'); aviso(`Llegó: ${r.n} de ${PRODUCTOS[id].n.toLowerCase()}`, 'bien'); if (s.mejoras.estante) E.mira(); guarda(); pinta(); },
    historia(k) { historia = k || null; pinta(); },
    pedir(k) { const antes = { ...s.logros }, r = R.pedirAbono(s, k); if (!r.ok) return aviso(r.msg); aviso(r.monto ? `${CLIENTES[k].n} abonó ${din(r.monto)}.` : `${CLIENTES[k].n}: «Dame un chancecito».`, r.monto ? 'bien' : ''); if (r.monto) Sonido.toca('caja'); logro(antes); premia(); guarda(); pinta(); },
    elige(m) { elegida = m; pinta(); },
    mejorar() { const antes = { ...s.logros }, r = R.comprarMejora(s, elegida); if (!r.ok) return aviso(r.msg, 'mal'); s.tuto.mejora = 1; Sonido.toca('logro'); aviso(`${MEJORAS[elegida].n}: ¡instalado en tu colmado!`, 'bien'); if (elegida === 'estante') E.mira(); logro(antes); guarda(); pinta(); }
  };

  /* ---------- entrada ---------- */
  document.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const [a, r = ''] = b.dataset.a.split(':'); if (!['cobrar', 'moneda', 'comprar', 'mejorar', 'libra', 'toma', 'fiar', 'confirmaParte'].includes(a)) Sonido.toca('toque'); A[a](...(r ? r.split(',') : [])); });
  addEventListener('keydown', e => { // mantener la tecla no repite acciones
    if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'BUTTON') e.preventDefault();
    if (e.key === 'Enter' && e.target.id === 'cant' && !e.repeat) return A.pesaSi();
    if (e.key === 'Escape' && s && act && !vista && act.pesa) return A.pesaNo();
    if (e.key === 'Escape' && s) vista && !['manana', 'cierre'].includes(vista) ? cierra() : !vista && abre('pausa');
  });
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, Sonido.inicia);
  document.addEventListener('input', e => {
    if (e.target.id === 'parte') { act.parte = +e.target.value; pinta(); }
    if (e.target.id === 'cant' && act && act.pesa) { const n = parseFloat(e.target.value.replace(',', '.')); act.pesa.lb = n > 0 ? Math.min(99, n) : 0; $('dibujo').innerHTML = dibujo(); E.refrescaDefs(); }
    const j = e.target.dataset.j; if (j) { aj[j] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; Guardado.guardarAjustes(aj); aplicaAjustes(); if (j === 'efectos') Sonido.toca('moneda'); }
  });
  const arrastro = E.controles();
  $('mundo').addEventListener('click', e => { if (arrastro() || !s) return; const p = e.target.closest('[data-p]'); if (p) return toma(p.dataset.p); if (e.target.closest('[id^=Nevera_nivel]') && act && !vista && act.etapa === 'busca' && !act.pesa) { act.lista = 'frio'; pinta(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && s) { guarda(); if (!vista) abre('pausa'); } });
  addEventListener('pagehide', () => s && guarda());
  function aplicaAjustes() { document.documentElement.classList.toggle('calma', aj.calma); document.documentElement.classList.toggle('grande', aj.grande); Sonido.ajusta(aj); }

  const SEMILLA = +new URLSearchParams(location.search).get('semilla') || 0; // para repetir una partida en pruebas
  window.verJuego = () => JSON.parse(JSON.stringify({ s, vista, fila: gente.map(c => [c.k, c.sale ? 'sale' : 'fila', +c.y.toFixed(1)]), act: act && { k: act.k, etapa: act.etapa, items: act.items, pac: act.pac, pesa: act.pesa, paga: act.items.length ? pagaAhora() : 0, total: R.total(act.items) } })); // solo lectura
  aplicaAjustes(); alMenu(); requestAnimationFrame(cuadro);
})();
