// Une reglas, escena e interfaz.
(() => {
  const $ = id => document.getElementById(id), R = Reglas, E = Escena, ico = E.icono;
  const din = n => (n < 0 ? '− ' : '') + 'RD$' + Math.abs(n).toLocaleString('en-US');
  const limpio = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const COLA = [4.05, 5.35, 6.55];
  let s = null, vista = 'menu', gente = [], sig = 0, act = null, aj = Guardado.ajustes(), luzFuera = false, previa = null, borrador = null, elegida = 'estante', historia = null, marca = null, prueba = null, env = null, verEnv = false, timbre = 0, mojado = false, guardadoHace = 0, guardaMal = false, cta = { modo: 'crear', correo: '' }, buscando = false, diaVe = 0;

  /* ---------- piezas de pantalla ---------- */
  const bot = (t, a, c = '', off = false) => `<button class="bot ${c}" data-a="${a}" ${off ? 'disabled' : ''}>${t}</button>`;
  const bots = (...b) => `<div class="bots">${b.join('')}</div>`;
  const tit = (t, a) => `<div class="tit"><h2>${t}</h2>${a ? `<button class="x" data-a="${a}" aria-label="Cerrar">${ico('x', 2.8)}</button>` : ''}</div>`;
  const kv = f => `<div class="kv">${f.filter(Boolean).map(r => `<div class="${r[2] || ''}"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
  const av = (i, t, c = '') => `<div class="av ${c}">${ico(i)}<span>${t}</span></div>`;
  const quien = (k, ex, d) => `<div class="quien">${E.retrato(k, ex)}<div><h2>${CLIENTES[k].n}</h2><p class="nota">${d}</p></div></div>`;
  const del = k => ('de ' + CLIENTES[k].n).replace('de El ', 'del ');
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
    const v = c.v; R.llega(s, v);
    act = { c, v, k: c.k, items: v.items.map(i => ({ ...i, h: 0 })), etapa: R.capitulo(s, c.k) ? 'historia' : trasSaludo(v), pac: 1, cambio: {}, frase: v.queja && v.items.length ? `«¿${din(R.precio(s, v.queja.id))} por ${PRODUCTOS[v.queja.id].n.toLowerCase()}? ${v.queja.deja ? 'Eso lo dejo' : 'Entonces dame menos'}».` : saludo(c.k) };
    if (!v.items.length) { R.cambiaRep(s, -1); Sonido.toca('error'); aviso(`${CLIENTES[c.k].n}: «¡Qué caro está todo!»`, 'mal'); return despide('vacio', 'sorpresa'); }
    Sonido.toca('llega'); pinta();
  }
  // act = pedido del mostrador; env = pedido de delivery. La pantalla muestra uno a la vez.
  const cur = () => env && (verEnv || !act) ? env : act;
  const hay = (id, a = cur()) => Math.max(0, s.inv[id].q - [act, env].filter(o => o && o !== a).flatMap(o => o.items).filter(i => i.id === id && (i.b || i.h)).reduce((t, i) => t + i.q, 0)); // lo apartado para el otro pedido no se toca
  const preparaEnvio = l => { env = { k: l.k, items: l.items.map(i => ({ ...i, h: 0 })), etapa: 'busca', pac: l.t / ENVIO.prepara, cambio: {}, frase: 'Pedido por teléfono' }; };
  // El cliente lo dice con sus palabras; los tres primeros enseñan con la lista escrita.
  const hablado = a => !!a && a === act && aj.hablados && !a.ve && a.etapa === 'busca' && !(s.dia === 1 && s.plan.hechas < 3);
  const libre = i => i.h >= i.q, deuda = k => s.fiados[k].saldo;
  function pagaAhora() { // el billete se ajusta si el pedido cambió
    const t = R.total(s, act.items); let p = act.v.paga;
    if (p < t) p = BALANCE.billetes.find(b => b >= t) || Math.ceil(t / 1000) * 1000;
    return p;
  }
  const suma = () => Object.entries(act.cambio).reduce((a, [d, n]) => a + d * n, 0);
  function molesta(n) { if (cur() === act) act.pac = Math.max(.02, act.pac - n); }
  function avanza(a = cur()) { // ¿ya está todo el pedido?
    if (a === env) {
      if (!a.items.length) { aviso(`${CLIENTES[a.k].n} dejó el pedido para otro día.`, 'mal'); return cancelaEnvio(); }
      if (a.items.every(libre)) a.etapa = 'lista';
      return pinta();
    }
    if (!act.items.length) { R.cambiaRep(s, -1); aviso(`${CLIENTES[act.k].n} se fue sin nada.`, 'mal'); return despide('vacio', 'sorpresa'); }
    if (act.items.every(libre)) {
      if (hablado(act)) { s.tuto.habla = 1; if (!act.fallo) { R.recuerda(s, act.k, 'oido'); act.pac = Math.min(1, act.pac + .15); act.frase = '«¡Eso mismo! Me entendiste a la primera».'; } }
      s.tuto.busca = 1; act.etapa = act.v.modo === 'fiado' ? 'fiado' : 'paga'; act.cambio = {};
      if (act.etapa === 'paga') act.c.pose = 'paga';
    }
    pinta();
  }
  function toma(id) {
    if (vista === 'ordenar') return A.mueve(id);
    const a = cur(); if (!a || vista || a.etapa !== 'busca') return;
    const it = a.items.find(i => i.id === id), p = PRODUCTOS[id];
    if (!it) { a.fallo = 1; molesta(.04); Sonido.toca('error'); return aviso(`${p.n}: eso no lo pidió.`); }
    if (libre(it)) return aviso(`${p.n} ya está listo.`);
    if (it.b) return;
    if (hay(id) < it.q) { Sonido.toca('error'); return aviso(`No alcanza: ${p.n}.`, 'mal'); }
    Sonido.toca('toque');
    if (!p.granel && it.q === 1) return manda(it);
    if (a.pesa && a.pesa.id === id) a.pesa.lb++; else a.pesa = { id, lb: p.granel ? 0 : 1 }; // tocarlo otra vez suma uno
    pinta(); const c = $('cant'); if (c && matchMedia('(pointer: fine)').matches) { c.focus({ preventScroll: true }); c.select(); }
  }
  function manda(it) { // quien atiende lo busca; queda listo cuando vuelve
    const a = cur(); it.b = 1; a.pesa = null;
    E.busca(it.id, () => { if (act !== a && env !== a || !a.items.includes(it)) return; it.b = 0; it.h = it.q; Sonido.toca('pone'); avanza(a); }, a);
    pinta();
  }
  const dibujo = () => { const { id, lb } = cur().pesa; return PRODUCTOS[id].granel ? E.pieza(balanza(-.2, -.2, 0) + (lb ? pr(id, 0, 0, .5, .3 + Math.min(lb, 5) * .08) : ''), '-55 -100 110 125') : E.pieza(Array.from({ length: Math.min(9, Math.ceil(lb)) }, (_, i) => at((i % 3) * 46 - 46, Math.floor(i / 3) * 40 - 30, .42, PR[id]())).join(''), '-80 -85 160 150'); };
  function cobra(efectivo) {
    const antes = { ...s.logros }, k = act.k;
    const r = R.vender(s, { tx: s.tx + 1, cli: k, items: act.items.map(({ id, q }) => ({ id, q })), efectivo });
    if (!r.ok) { faltaron(act); act.c.pose = 'idle'; return aviso(r.msg, 'mal'); }
    if (act.pac > .35 && s.hoy.atendidos % 3 === 1) R.cambiaRep(s, 1); // la fama se gana poco a poco
    if (r.fiado) s.tuto.fiado = 1; else s.tuto.paga = 1;
    Sonido.toca('caja');
    aviso(r.fiado ? `Caja + ${din(efectivo)} · Libreta + ${din(r.fiado)}` : `Venta cobrada: + ${din(r.total)}`, 'bien');
    aviso(CLIENTES[k].gracias); logro(antes); act.como = !r.fiado ? 'bien' : efectivo ? 'parte' : 'fio'; despide('atendido', 'feliz');
  }
  function faltaron(a) { // algo se dañó o se regaló mientras tanto: vuelve a la lista
    Sonido.toca('error'); for (const i of a.items) if (hay(i.id, a) < i.q) i.h = 0; a.etapa = 'busca'; pinta();
  }

  /* ---------- teléfono y delivery ---------- */
  function cancelaEnvio() { R.pierdeLlamada(s); E.suelta(false, env); env = null; verEnv = false; guarda(); pinta(); }
  function telefono(dt) {
    let l = R.llamada(s);
    if (!l) { l = R.tocaLlamar(s, gente.map(c => c.k)); if (!l) return; timbre = 0; pinta(); }
    if (l.est === 'suena' && (timbre -= dt) <= 0) { timbre = 3; Sonido.toca('tel'); }
    l.t -= dt / (aj.tranquilo && l.est !== 'camino' ? 2.5 : 1);
    if (env) env.pac = Math.max(0, l.t / ENVIO.prepara);
    if (l.t > 0) return;
    const n = CLIENTES[l.k].n;
    if (l.est === 'suena') { R.pierdeLlamada(s); aviso(`${n} colgó. Otro día será.`); }
    else if (l.est === 'prepara') { Sonido.toca('error'); aviso(`${n} canceló: el pedido tardó mucho.`, 'mal'); return cancelaEnvio(); }
    else { const r = R.regresa(s); Sonido.toca('caja'); aviso(`Wandy volvió: envío + ${din(r.gana)}${r.propina ? ', con propina' : ''}`, 'bien'); premia(); }
    guarda(); pinta();
  }
  function franja() { // lo que pasa con el otro pedido, siempre arriba
    const l = R.llamada(s), a = cur(), fila = (i, t, b, ac, c = '') => `<button class="franja ${c}" data-a="${ac}">${ico(i)}<span>${t}</span><b>${b}</b></button>`;
    if (env && a === env) return act ? fila('cara', `${CLIENTES[act.k].n} espera en el mostrador`, 'Atender', 'verEnvio') : '';
    if (env) return fila('sup', `Delivery ${del(env.k)}`, env.etapa === 'lista' ? 'Mandar' : `${env.items.filter(libre).length} de ${env.items.length}`, 'verEnvio:1');
    if (l && l.est === 'suena') return fila('tel', 'Suena el teléfono', 'Contestar', 'contestar', 'tel');
    return l && !a ? av('sup', `Wandy lleva el pedido ${del(l.k)}.`, 'in') : '';
  }
  function ambiente(dt) {
    const l = R.llamada(s), moja = R.llueve(s);
    if (moja !== mojado) { mojado = moja; aviso(moja ? 'Se soltó un aguacero. Aquí nadie tiene prisa.' : 'Escampó.'); }
    if (vista !== 'pausa' && vista !== 'ajustes') for (const x of E.vida(dt, { calma: aj.calma, lluvia: moja, minuto: s.fase === 'abierto' ? s.minuto : 0, wandy: s.dia > 1, fuera: !!l && l.est === 'camino' && l.t > 2.6, telefono: !!l && l.est === 'suena' })) Sonido.toca(x);
    E.clima(dt, moja, aj.calma); Sonido.lluvia(moja);
  }

  function despide(resultado, ex) {
    const c = act.c; R.recuerda(s, act.k, { atendido: act.como, impaciente: 'espero', rechazado: 'nego' }[resultado]); E.suelta(false, act); act = null; c.ex = ex; c.sale = true; c.pose = 'idle'; c.tx = 3.55; c.ty = 5.2;
    R.siguienteVisita(s, resultado); premia(); guarda(); pinta();
  }

  /* ---------- reloj ---------- */
  function paso(dt) {
    const enPausa = vista || !s || s.fase !== 'abierto';
    if (enPausa) return;
    const plan = s.plan, fila = gente.filter(c => !c.sale);
    const falta = sig < plan.visitas.length;
    s.minuto = Math.min(BALANCE.cierra, s.minuto + dt * (fila.length || env || (R.llamada(s) || {}).est === 'suena' ? BALANCE.minPorSeg : BALANCE.minPorSegVacio));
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
      if (!primera && act.etapa !== 'historia') act.pac -= dt / (aj.tranquilo ? BALANCE.pacienciaTranquila : BALANCE.paciencia) / (R.amigo(s, 'maritza') ? 1.25 : 1) / (R.llueve(s) ? 1.25 : 1);
      const ex = act.pac < .3 ? 'impaciente' : 'normal'; if (act.c.ex !== ex) act.c.ex = ex;
      if (act.pac <= 0) { R.cambiaRep(s, -3); Sonido.toca('error'); aviso(`${CLIENTES[act.k].n} se cansó de esperar.`, 'mal'); despide('impaciente', 'impaciente'); }
    }
    telefono(dt); if (cur()) muestraPaciencia();
    const ahora = R.sinLuz(s);
    if (ahora !== luzFuera) {
      luzFuera = ahora; Sonido.toca(ahora ? 'apagon' : 'logro');
      aviso(ahora ? (s.mejoras.inversor ? 'Se fue la luz, pero tu inversor aguanta.' : `Se fue la luz. Lo frío aguanta ${R.aguante(s) / 60 | 0} h${R.aguante(s) % 60 ? ' y media' : ''}.`) : '¡Llegó la luz!', ahora ? 'mal' : 'bien'); pinta();
    }
    const d = R.revisaNevera(s); if (d) { aviso('El apagón duró mucho: se perdió lo que no aguanta sin frío.', 'mal'); pinta(); }
    escenario(); hudHora();
    if ((guardadoHace += dt) > 10) guarda();
    if (s.minuto >= BALANCE.cierra && sig >= plan.visitas.length && !gente.length && !act && !R.llamada(s)) {
      const antes = { ...s.logros }, r = R.cerrar(s); luzFuera = false; guarda(); logro(antes); if (r.premioAhora) premia(r.premioAhora); if (s.hoy.sube) Sonido.toca('logro'); abre('cierre'); if (Nube.correo()) Nube.sube();
    }
  }
  function muestraPaciencia() {
    const b = $('pac'); if (!b) return; const p = Math.max(0, cur().pac), n = p < .3 ? 2 : p < .65 ? 1 : 0;
    b.style.width = p * 100 + '%'; b.style.background = ['#4F9650', '#C98F2C', '#D85C3D'][n];
    if (b.dataset.n !== String(n)) { b.dataset.n = n; $('pact').textContent = (cur() === env ? ['Hay tiempo', 'Apúrate', 'Casi es tarde'] : ['Con calma', 'Se inquieta', 'Se va pronto'])[n]; $('paci').innerHTML = ico(['cara', 'serio', 'triste'][n]); }
  }
  function enfoca(dt) {
    const general = ['manana', 'cierre', 'ordenar', 'decorar'].includes(vista) || !vista && !act && !env && !gente.some(c => !c.sale);
    const a = cur(), oye = !vista && hablado(a) && !a.pesa, it = !vista && !oye && a && a.etapa === 'busca' && (a.pesa || a.items.find(i => !libre(i) && !i.b));
    E.camara(dt, aj.calma, vista && vista !== 'llamada' && !general ? null : general || oye, it ? it.id : null);
  }
  let antesT = 0;
  function cuadro(t) { const dt = Math.min(.1, (t - antesT) / 1000 || 0); antesT = t; paso(dt); if (s) { enfoca(dt); ambiente(dt); } requestAnimationFrame(cuadro); }

  /* ---------- pantallas ---------- */
  const paneles = {
    menu() {
      const c = previa && previa.s;
      return E.logotipo() + `<p style="text-align:center">De un colmadito a un imperio de barrio</p>` +
        (previa && previa.respaldo ? av('alerta', 'La última partida estaba dañada. Recuperamos la copia anterior.', 'er') : '') +
        (c ? bots(bot(`Continuar · Día ${c.dia}`, 'continuar', 'p')) + bots(bot('Nueva partida', 'confirmar')) : bots(bot('Nueva partida', 'crear', 'p'))) +
        bots(bot('Ajustes', 'abre:ajustes'), Nube.activa ? bot(Nube.correo() ? 'Mi cuenta' : 'Entrar o crear cuenta', 'cuenta') : '') + (Nube.activa ? `<p class="nota" style="text-align:center" id="nube">${textoNube()}</p>` : '') + '<p class="nota" style="text-align:center">Gratis de verdad: sin anuncios ni compras.</p>';
    },
    confirma: () => tit('¿Empezar de nuevo?') + av('alerta', `Se borrará tu partida del día ${previa.s.dia}. No se puede recuperar.${Nube.correo() ? ' También se reemplaza en tu cuenta.' : ''}`, 'er') + bots(bot('Volver', 'abre:menu', 'p'), bot('Borrar y empezar', 'crear')),
    cuenta() {
      const e = Nube.estado(), campo = (t, id, tipo, ac, v = '') => `<label class="campo"><span class="nota">${t}</span><input type="${tipo}" id="${id}" autocomplete="${ac}" value="${limpio(v)}" maxlength="${tipo === 'email' ? 120 : 72}" required ${ac === 'new-password' ? 'minlength="8"' : ''} ${e === 'vencida' && tipo === 'email' ? 'readonly' : ''}></label>`;
      const enviar = t => '<div id="ctaMsg" role="alert"></div>' + bots(`<button class="bot p" type="submit">${t}</button>`);
      if (cta.modo === 'clave' && Nube.correo()) return tit('Nueva contraseña', 'modo:') + `<form id="cuenta">${campo('Contraseña nueva, de 8 letras o más', 'clave', 'password', 'new-password')}${enviar('Guardar contraseña')}</form>`;
      if (cta.modo === 'olvide') return tit('Olvidé mi contraseña', 'modo:entrar') + (cta.vencio ? av('alerta', 'Ese enlace ya se usó o venció. Pide otro.', 'er') : '<p class="nota">Te enviamos un enlace para poner una contraseña nueva. Tu partida no cambia.</p>') + `<form id="cuenta">${campo('Tu correo', 'correo', 'email', 'username', cta.correo)}${enviar('Enviarme un enlace')}</form>`;
      if (cta.modo === 'borrar') return tit('¿Borrar tu cuenta?', 'modo:') + av('alerta', 'Se borran tu correo y la copia en la nube. No se puede recuperar. La partida de este equipo se queda.', 'er') + bots(bot('Volver', 'modo:', 'p'), bot('Borrar mi cuenta', 'borraCuenta'));
      if (cta.modo === 'salir') return tit('Falta subir tu avance', 'modo:') + av('alerta', 'Tu cuenta no tiene lo último que jugaste. Si sales ahora, la partida se queda en este equipo.', 'er') + bots(bot('Volver', 'modo:', 'p'), bot('Salir y dejarla aquí', 'sal:1'));
      if (e === 'fuera' || e === 'vencida') {
        const nueva = e === 'fuera' && cta.modo !== 'entrar';
        return tit(e === 'vencida' ? 'Entra otra vez' : nueva ? 'Crear cuenta' : 'Entrar', 'cierra') + (e === 'vencida' ? av('alerta', 'Tu sesión se cerró. Tu partida sigue en este equipo.') : '<p class="nota">Es opcional y gratis. Sirve para seguir tu partida en otro celular o computadora.</p>') +
          `<form id="cuenta">${campo('Correo', 'correo', 'email', 'username', e === 'vencida' ? Nube.correo() : cta.correo)}${campo(nueva ? 'Contraseña, de 8 letras o más' : 'Contraseña', 'clave', 'password', nueva ? 'new-password' : 'current-password')}${enviar(nueva ? 'Crear mi cuenta' : 'Entrar')}</form>` +
          bots(e === 'vencida' ? bot('Usar otra cuenta', 'modo:salir') : bot(nueva ? 'Ya tengo cuenta' : 'Crear una cuenta', 'modo:' + (nueva ? 'entrar' : 'crear')), !nueva && NUBE.correo ? bot('Olvidé mi contraseña', 'modo:olvide') : '') +
          (nueva ? `<p class="nota">${NUBE.correo ? '' : 'Anota tu contraseña: todavía no podemos recuperarla. '}Guardamos solo tu correo y tu partida. Si eres menor, pídele permiso a un adulto.</p>` : '');
      }
      return tit('Mi cuenta', 'cierra') + kv([['Correo', limpio(Nube.correo())]]) + av(e === 'lista' ? 'ok' : e === 'red' || e === 'rara' ? 'alerta' : 'caja', `<span id="nube">${textoNube()}</span>`, e === 'lista' ? 'si' : e === 'red' || e === 'rara' ? 'er' : 'in') +
        (e === 'elegir' ? bots(bot('Elegir partida', 'abre:dos', 'p')) : bots(bot('Guardar ahora en la nube', 'subir', 'p'))) + bots(bot('Cambiar contraseña', 'modo:clave'), bot('Cerrar sesión', 'sal')) + bots(bot('Borrar cuenta', 'modo:borrar'));
    },
    dos() { // dos equipos avanzaron por separado
      const n = Nube.otra(), a = s || Guardado.cargar().s; if (!n || !a) return tit('Tu partida', 'cierra') + '<p>Ya está al día.</p>';
      const una = (t, x, q) => `<div><h3>${t}</h3>${kv([['Día', x.dia], ['Caja', din(x.caja)], ['Reputación', x.rep]])}${bot('Seguir con esta', 'elegir:' + q, 'p')}</div>`;
      return tit('Hay dos partidas') + '<p class="nota">Jugaste en dos equipos por separado. Elige con cuál sigues; la otra se borra.</p>' + `<div class="dos">${una('En este equipo', a, 'equipo')}${una('En tu cuenta', n, 'nube')}</div>`;
    },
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
      if (s.tuto.nuevos === 0) n.push(av('estrella', 'Víctor trajo productos nuevos: queso, hielo, sazón y mentas. Y hay caras nuevas en el barrio.', 'si'));
      if (p.quincena) n.push(av('caja', 'Es quincena: vienen a comprar y a abonar.', 'si'));
      if (p.pelota) n.push(av('estrella', 'Hoy hay juego de pelota. Se venderán refrescos y papitas.'));
      if (p.oferta) n.push(av('sup', `Víctor rebaja ${PRODUCTOS[p.oferta].n.toLowerCase()} un ${BALANCE.descuento * 100} % si llevas dos lotes.`));
      if (p.gente) n.push(p.gente > 0 ? av('cara', 'Se regó la voz de tus rebajas: hoy viene más gente.', 'si') : av('triste', 'En el barrio dicen que estás caro: hoy viene menos gente.', 'er'));
      if (s.dia > 1 && !s.tuto.precios) n.push(av('caja', 'Ahora tú pones los precios. Están en Inventario, «Poner precios».', 'si'));
      if (p.lluvia) n.push(av('lluvia', 'Está nublado: puede caer un aguacero y llamarán más.', 'in'));
      if (s.dia > 1 && !s.tuto.envio && p.llamadas.length) n.push(av('tel', 'Wandy tiene su motor listo para hacer delivery. Cuando suene el teléfono, contesta.', 'si'));
      if (baja.length) n.push(av('inv', 'Queda poco: ' + baja.map(i => PRODUCTOS[i].n.toLowerCase()).join(', ') + '.', 'er'));
      return tit(`Día ${s.dia} · ${diaSemana(s.dia)}`) + (s.dia === 1 ? tuto('abre', 1, 'Arriba ves la hora, la caja y tu reputación. Abajo están el inventario y los fiados.') : n.join('') || '<p>Un día tranquilo en el barrio.</p>') + verMeta() +
        bots(bot('Abrir el colmado', 'abrir', 'p')) + (baja.length ? bots(bot('Reponer primero', 'abre:suplidores', 's')) : '');
    },
    atender: () => franja() + atencion(),
    llamada() {
      const l = R.llamada(s); if (!l || l.est !== 'suena') return tit('Al teléfono', 'cierra') + '<p>Ya colgaron.</p>';
      return tit('Al teléfono', 'cierra') + quien(l.k, 'feliz', R.llueve(s) ? LLAMAN_LLUVIA : LLAMAN[l.m % 3]) + `<div class="pedido">${l.items.map(i => `<div class="fila ${s.inv[i.id].q < i.q ? 'falta' : ''}">${E.producto(i.id)}<span>${PRODUCTOS[i.id].n} <em>${cant(i.id, i.q)}</em></span></div>`).join('')}</div>` +
        kv([['Pedido', din(R.total(s, l.items))], ['Te queda del envío', din(ENVIO.cobra - ENVIO.wandy)]]) + bots(bot('Se lo mando', 'acepta', 'p'), bot('Ahora no puedo', 'rechaza')) + (s.tuto.envio ? '' : av('sup', 'Prepara el pedido como siempre y mándalo con Wandy. Si sale rápido, hay propina.'));
    },
    decorar() {
      const dib = { matas: [mata(0, 0), '-52 -84 104 96'], banderitas: [[C.rojo, C.ama, C.azul].map((c, i) => pa(`M${i * 30 - 45} -60 h26 l-13 34Z`, c)).join('') + st('M-50 -60 H50', '#4A3F4F', 3), '-54 -80 108 74'], radio: [radio(-.1, -.3, 0), '-46 -62 92 84'] };
      return tit('Decorar', 'abre:mejoras') + '<p class="nota">Toca para probarlo en tu local. Cada compra suma 1 de reputación.</p>' + Object.entries(DECORA).map(([t, g]) => {
        const x = prueba && prueba[0] === t && g.op[prueba[1]];
        return `<h3>${g.n}</h3><div class="rej deco">${Object.entries(g.op).map(([o, d]) => { const mio = R.tieneDeco(s, t, o), va = t === 'extra' ? s.deco[o] : s.deco[t] === o, on = x ? prueba[1] === o : t !== 'extra' && va; return `<button class="prod ${on ? 'on' : ''}" data-a="deco:${t},${o}" aria-pressed="${!!on || !!va}">${d.c ? `<i class="muestra" style="background:linear-gradient(135deg, ${d.c[0]} 55%, ${d.c[t === 'pared' ? 2 : 1]} 55%)"></i>` : E.pieza(...dib[o])}<span><b>${d.n}</b><small>${va ? 'Puesto' : mio ? 'Tuyo' : din(d.precio)}</small></span></button>`; }).join('')}</div>` + (x ? bots(bot(s.caja < x.precio ? `Te faltan ${din(x.precio - s.caja)}` : `Comprar por ${din(x.precio)}`, 'compraDeco', 'p', s.caja < x.precio)) : '');
      }).join('');
    },
    atencion() {
      if (!cur()) return `<h2>${gente.some(c => !c.sale) ? 'Viene un cliente' : 'Todo tranquilo'}</h2><p class="nota">${R.porReponer(s).length ? 'Buen momento para reponer mercancía.' : 'El reloj corre más rápido mientras esperas.'}</p>${verMeta()}`;
      const a = cur(), c = CLIENTES[a.k], t = R.total(s, a.items);
      const cab = (ex, d) => quien(a.k, ex, d) + `<div class="pac"><span id="paci">${ico('cara')}</span><div class="barra"><i id="pac"></i></div><span id="pact">Con calma</span></div>`;
      if (a.pesa) {
        const it = a.items.find(i => i.id === a.pesa.id), p = PRODUCTOS[it.id], u = p.granel ? 'lb' : 'unid.';
        return tit((p.granel ? 'Pesa: ' : 'Cuenta: ') + p.n.toLowerCase(), 'pesaNo') + `<div class="pesa"><div id="dibujo">${dibujo()}</div><div><label class="cant"><input type="text" id="cant" inputmode="decimal" autocomplete="off" maxlength="4" value="${a.pesa.lb}" aria-label="Cantidad de ${p.n.toLowerCase()}"> ${u}</label>${hablado(a) ? `Dijo <b>«${Habla.parte(a.items, it.id, a.v.m, s.dia)}»</b>` : `Pidió <b>${it.q}</b>`}</div></div>` +
          (p.granel ? bots(bot('− ½', 'libra:-0.5'), bot('+ ½', 'libra:0.5'), bot('+ 1', 'libra:1')) : bots(bot('− 1', 'libra:-1'), bot('+ 1', 'libra:1'), bot('+ 5', 'libra:5'))) + bots(bot('Buscar', 'pesaSi', 'p'));
      }
      const lista = a.items.filter(i => !hablado(a) || i.b || libre(i) || hay(i.id) < i.q).map(i => {
        const p = PRODUCTOS[i.id], q = hay(i.id);
        if (!libre(i) && !i.b && q < i.q) {
          const otro = p.alt.find(x => hay(x) >= i.q && !a.items.some(y => y.id === x));
          return `<div class="fila falta">${E.producto(i.id)}<span>${p.n} <em>${q ? `Pide ${i.q}, quedan ${q}` : 'Agotado'}</em></span>${q ? bot('Dar ' + q, 'dar:' + i.id, 's') : ''}${otro ? bot('Ofrecer ' + PRODUCTOS[otro].n.toLowerCase(), `ofrecer:${i.id},${otro}`, 's') : ''}${bot('Quitar', 'quitar:' + i.id)}</div>`;
        }
        return `<div class="fila ${libre(i) ? 'ok' : ''}">${E.producto(i.id)}<span>${p.n} <em>${cant(i.id, i.q)}</em></span><b>${a.etapa === 'busca' ? (libre(i) ? 'Listo' : i.b ? 'Voy…' : 'Falta') : din(R.precio(s, i.id) * i.q)}</b></div>`;
      }).join('');
      const pedido = `<div class="pedido">${lista}</div>`, oye = hablado(a);
      if (a.etapa === 'historia') {
        const h = R.capitulo(s, a.k); if (!h) { a.etapa = trasSaludo(a.v); return atencion(); }
        return quien(a.k, 'normal', carino(s.vecinos[a.k].a)) + `<p class="cuento">${h.t}</p>` + h.op.map((o, i) => bots(bot(o.t + (R.alcanza(s, o) ? '' : ' (no te queda)'), 'decide:' + i, i ? '' : 'p', !R.alcanza(s, o)))).join('');
      }
      if (a.etapa === 'abono') return cab('feliz', a.k === 'maritza' ? '«Hoy vine a saldar lo mío».' : '«Llegó la quincena, mira lo tuyo».') + kv([['Te debe', din(deuda(a.k))], ['Abona hoy', din(Math.min(a.v.abono, deuda(a.k))), 'fin']]) + bots(bot('Recibir abono', 'abono', 'p'));
      if (a.etapa === 'busca') return tuto('busca', 2, 'Toca en el local lo que pide el cliente, o búscalo en la lista.') + cab('normal', oye && c.hola.includes(a.frase) ? carino(s.vecinos[a.k].a) : a.frase) + (oye ? `<p class="cuento" id="dice">${Habla.pedido(a.k, a.items, a.v.m, s.dia)}</p>` + (s.tuto.habla ? '' : '<p class="nota">Toca en el local lo que pidió. Si no lo captas, toca «¿Qué pidió?».</p>') : '') + pedido + (a.lista ? `<div class="rej">${Object.keys(PRODUCTOS).filter(i => a.lista !== 'frio' || PRODUCTOS[i].frio).map(i => `<button class="prod" data-a="toma:${i}">${E.producto(i)}<span><b>${PRODUCTOS[i].n}</b><small>${s.inv[i].q || 'Agotado'}</small></span></button>`).join('')}</div>` : '') + bots(bot(a.lista ? 'Cerrar la lista' : 'Buscar en la lista', 'lista'), oye ? bot('¿Qué pidió?', 'anota') : '');
      if (a.etapa === 'lista') return cab('feliz', 'El pedido está completo.') + pedido + bots(bot('Mandar con Wandy', 'mandar', 'p')) + kv([['Pedido', din(t)], ['Te queda del envío', din(ENVIO.cobra - ENVIO.wandy)]]);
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
    inventario: () => tit('Inventario', 'cierra') + `<div class="rej">${Object.keys(PRODUCTOS).map(id => { const q = s.inv[id].q, b = R.porReponer(s).includes(id); return `<div class="prod ${b ? 'bajo' : ''}">${E.producto(id)}<span><b>${PRODUCTOS[id].n}</b><small>${q ? (b ? 'Quedan ' : '') + q + ' de ' + R.capacidad(s, id) : 'Agotado'}</small></span></div>`; }).join('')}</div>` + kv([['Valor al costo', din(R.valorInventario(s))]]) + bots(bot('Reponer con Víctor', 'abre:suplidores', 'p')) + bots(bot('Poner precios', 'abre:precios', 's'), bot('Ordenar el local', 'abre:ordenar')),
    precios() {
      const r = R.puedePrecio(s), a = R.atrae(s), son = n => `${n} cliente${n > 1 ? 's' : ''}`;
      const como = id => { const x = R.subida(s, id); return x < 1 ? ['Rebajado', 'baja'] : x === 1 ? ['', ''] : x < PRECIOS.muyCaro ? ['Algo caro', 'algo'] : ['Muy caro', 'caro']; };
      return tit('Tus precios', 'abre:inventario') + (r.ok ? av(a.gente < 0 ? 'alerta' : 'cara', a.gente ? `Con estos precios vendrá${Math.abs(a.gente) > 1 ? 'n' : ''} ${son(Math.abs(a.gente))} ${a.gente > 0 ? 'más' : 'menos'} al día siguiente.` : 'Si subes mucho, se quejan y compran menos. Si rebajas, viene más gente al día siguiente.', a.gente < 0 ? 'er' : a.gente ? 'si' : 'in') : av('pausa', r.msg)) +
        Object.keys(PRODUCTOS).map(id => { const [t, c] = como(id), g = R.rango(id), p = R.precio(s, id), n = PRODUCTOS[id].n.toLowerCase(); return `<div class="fila precio ${c}">${E.producto(id)}<span>${PRODUCTOS[id].n} <em>Costo ${din(PRODUCTOS[id].costo)}</em>${t ? `<em class="como">${t}</em>` : ''}</span><button class="bot" data-a="precio:${id},-1" aria-label="Bajar ${n}" ${!r.ok || p <= g.min ? 'disabled' : ''}>−</button><b>${din(p)}</b><button class="bot" data-a="precio:${id},1" aria-label="Subir ${n}" ${!r.ok || p >= g.max ? 'disabled' : ''}>+</button></div>`; }).join('') +
        (r.ok && Object.keys(s.precio).length ? bots(bot('Volver a los precios del barrio', 'precios0')) : '');
    },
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
      return tit('Finanzas', 'cierra') + (s.historial.length ? `<button class="franja" data-a="abre:semana">${ico('fin')}<span>${s.historial[s.historial.length - 1].dia < 7 ? 'Cómo va tu primera semana' : 'Tu última semana completa'}</span><b>Ver</b></button>` : '') + '<h3>Caja de hoy</h3>' + kv([['Al abrir', din(h.cajaInicio)], ['Ventas cobradas', '+ ' + din(h.cobrado)], ['Abonos', '+ ' + din(h.abonos)], h.aporte && ['Ayuda familiar', '+ ' + din(h.aporte)], h.premio && ['Premio de la meta', '+ ' + din(h.premio)], h.envios && ['Envíos y propinas', '+ ' + din(h.envios)], ['Mercancía', din(-h.compras)], h.mejoras && ['Mejoras y decoración', din(-h.mejoras)], ['Gastos', din(-h.gastos)], ['En caja', din(s.caja), 'fin']]) +
        '<h3>Lo que vale tu negocio</h3>' + kv([['Caja', din(s.caja)], ['Mercancía', din(R.valorInventario(s))], ['Equipos', din(R.equipos(s))], ['Fiados por cobrar', din(R.porCobrar(s))], ['Patrimonio', din(R.patrimonio(s)), 'fin']]) +
        (s.nivel === 1 ? `<p class="nota">Para llegar a «Mi colmadito»: patrimonio de ${din(n.patrimonio)}, reputación ${n.rep} y ${n.mejoras} mejoras.</p>` : '') +
        `<h3>Logros</h3><p class="nota">${Object.keys(LOGROS).map(l => (s.logros[l] ? '✓ ' : '○ ') + LOGROS[l]).join(' · ')}</p>`;
    },
    mejoras() {
      const dib = { estante: [shelf(-.7, -.2, 1.35, [['jabon', 'cafe', 'aceite'], ['papitas', 'leche', 'cafe'], ['cafe', 'aceite', 'jabon']]), '-90 -175 160 220'], nevera: [fridge2(-.65), '-70 -205 180 260'], inversor: [inversor(-.5, -.2), '-50 -100 110 125'] };
      const r = R.puedeMejora(s, elegida);
      return tit('Mejoras', 'cierra') + `<button class="franja" data-a="abre:decorar">${ico('casa')}<span>Paredes, piso, letrero y detalles</span><b>Decorar</b></button>` + tuto('mejora', 6, 'Una mejora cambia tu local. No hay prisa: puedes ahorrar.') + Object.keys(MEJORAS).map(m => { const x = MEJORAS[m], p = R.puedeMejora(s, m); return `<button class="mejora ${elegida === m ? 'on' : ''}" data-a="elige:${m}" aria-pressed="${elegida === m}">${E.pieza(...dib[m])}<span><b>${x.n}</b><small>${x.d}</small><strong>${s.mejoras[m] ? 'Instalada' : din(x.precio)}</strong>${p.ok || s.mejoras[m] ? '' : `<em>${p.msg}</em>`}</span></button>`; }).join('') +
        bots(bot(s.mejoras[elegida] ? 'Ya instalada' : 'Comprar ' + MEJORAS[elegida].n.toLowerCase(), 'mejorar', 'p', !r.ok));
    },
    pausa: () => tit('Pausa') + av('pausa', 'El tiempo está detenido. Todo sigue donde lo dejaste.', 'in') + verMeta() + bots(bot('Seguir', 'cierra', 'p')) + bots(bot('Ajustes', 'abre:ajustes'), bot('Guardar', 'guardar')) + (Nube.activa ? bots(bot(Nube.correo() ? 'Mi cuenta' : 'Entrar o crear cuenta', 'cuenta')) : '') + bots(bot('Salir al menú', 'salir')),
    ajustes() {
      const rango = (t, k) => `<label class="ajuste">${t}<input type="range" min="0" max="10" value="${aj[k]}" data-j="${k}"></label>`, chk = (t, k) => `<label class="ajuste">${t}<input type="checkbox" ${aj[k] ? 'checked' : ''} data-j="${k}"></label>`;
      return tit('Ajustes', 'abre:' + (s ? 'pausa' : 'menu')) + rango('Música', 'musica') + rango('Efectos', 'efectos') + chk('Modo tranquilo', 'tranquilo') + chk('Pedidos hablados', 'hablados') + chk('Reducir movimiento', 'calma') + chk('Texto grande', 'grande') + '<p class="nota">En modo tranquilo los clientes esperan mucho más. ' + (Nube.correo() ? 'Tu partida se guarda en este equipo y en tu cuenta.' : 'Tu partida se guarda solo en este equipo.') + '</p>';
    },
    semana() {
      const w = R.semana(s); if (!w) return tit('Tu semana', 'cierra') + '<p>Cierra tu primer día y aquí verás cómo va la semana.</p>';
      const tope = Math.max(1, ...w.dias.map(d => d.ventas)), ve = w.dias.find(d => d.dia === diaVe) || w.mejor;
      const compara = (a, b) => { const p = b > 0 ? Math.round((a - b) / b * 100) : a > b ? 1 : a < b ? -1 : 0; return p ? `${b > 0 ? Math.abs(p) + ' % ' : ''}${p > 0 ? 'más' : 'menos'} que la semana pasada` : 'Igual que la semana pasada'; };
      const linea = (t, v, d, c) => [t + (d ? `<small>${d}</small>` : ''), v, c], rep = w.rep === undefined || w.repAntes === undefined ? '' : w.rep === w.repAntes ? 'Igual que al empezar' : `${w.rep > w.repAntes ? 'Subió' : 'Bajó'} ${Math.abs(w.rep - w.repAntes)}`;
      const deben = Object.keys(CLIENTES).filter(k => deuda(k)).sort((a, b) => deuda(b) - deuda(a)), desde = w.desde > 1 ? `<p class="nota">Contado desde el día ${w.desde}.</p>` : '';
      return tit(`Tu semana ${w.n}`, 'cierra') + (w.completa ? '' : `<p class="nota">Llevas ${w.dias.length} de 7 días. El domingo verás el resumen completo.</p>`) + '<h3>Ventas de cada día</h3>' +
        `<div class="semana">${diasBarra(w, tope, ve)}</div><p class="nota" id="diaVe"><b>${diaSemana(ve.dia)}${ve === w.mejor ? ', tu mejor día' : ''}:</b> vendiste ${din(ve.ventas)} y ${ve.neto < 0 ? 'perdiste' : 'ganaste'} ${din(Math.abs(ve.neto))}.</p>` +
        kv([linea('Vendiste', din(w.ventas), w.antes && compara(w.ventas, w.antes.ventas)), linea(w.neto < 0 ? 'Perdiste' : 'Ganaste', din(Math.abs(w.neto)), w.antes && compara(w.neto, w.antes.neto), w.neto < 0 ? 'al' : 'fin'), w.rep !== undefined && linea('Reputación', `${fama(w.rep)} · ${w.rep}`, rep)]) +
        (w.mas.length ? '<h3>Lo que más dinero movió</h3>' + desde + w.mas.map(x => `<div class="fila">${E.producto(x.id)}<span>${PRODUCTOS[x.id].n} <em>${cant(x.id, x.q)}</em></span><b>${din(x.din)}</b></div>`).join('') : '') +
        (w.desde ? '<h3>Clientes y fiados</h3>' + desde + kv([['Clientes atendidos', w.atendidos], w.viajes && ['Viajes de delivery', w.viajes], ['Fiaste', din(w.fiado)], ['Te abonaron', din(w.abonos)]]) : '') +
        '<h3>Quién te debe ahora</h3>' + (deben.length ? kv([...deben.slice(0, 3).map(k => [CLIENTES[k].n, din(deuda(k))]), ['En total', din(R.porCobrar(s)), 'al']]) : '<p class="nota">Nadie te debe. ¡Libreta limpia!</p>') +
        (s.fase === 'cerrado' ? bots(bot('Día siguiente', 'siguiente', 'p')) : '');
    },
    cierre() {
      const h = R.resumen(s), baja = R.porReponer(s);
      return tit(`Cierre del día ${s.dia}`) + (h.sube ? av('estrella', '¡Subiste de nivel! Ahora eres «Mi colmadito».', 'si') : '') + kv([['Clientes atendidos', `${h.atendidos} de ${h.atendidos + h.idos}`], ['Ventas', din(h.ventas)], ['Costo de lo vendido', din(-h.costo)], h.envios && [`Delivery (${h.viajes} viaje${h.viajes > 1 ? 's' : ''})`, '+ ' + din(h.envios)], ['Gastos del local', din(-h.gastos)], h.perdidas && ['Mercancía dañada o regalada', din(-h.perdidas), 'al'], [h.neto < 0 ? 'Pérdida del día' : 'Ganancia del día', din(h.neto), h.neto < 0 ? 'al' : 'fin']]) +
        kv([['Fiado hoy', din(h.fiado)], h.abonos && ['Abonos recibidos', din(h.abonos)], ['Reputación', `${fama(s.rep)} · ${s.rep}`], ['Caja', din(s.caja)]]) + verMeta() + (baja.length ? av('inv', 'Mañana repón: ' + baja.map(i => PRODUCTOS[i].n.toLowerCase()).join(', ') + '.', 'in') : '') +
        (s.dia % 7 ? '' : bots(bot('Ver cómo fue tu semana', 'abre:semana', 's'))) + bots(bot('Día siguiente', 'siguiente', 'p')) + bots(bot('Reponer', 'abre:suplidores', baja.length ? 's' : ''), bot('Ver mejoras', 'abre:mejoras')) +
        (Nube.estado() === 'fuera' && (s.dia === 1 || s.dia % 5 === 0) ? `<button class="franja" data-a="cuenta">${ico('ok')}<span>¿Quieres seguir en otro equipo?</span><b>Crear cuenta</b></button>` : '');
    }
  };
  const atencion = paneles.atencion; delete paneles.atencion;
  function suHistoria(k) {
    const v = s.vecinos[k], h = HISTORIAS[k], l = h.cap.slice(0, v.h).map(c => `<li>${c.r}</li>`).join('');
    return (l ? `<ul class="recuerdos">${l}</ul>` : '') + (R.amigo(s, k) ? av('estrella', h.premio, 'si') : `<p class="nota">${v.h ? 'Aún tiene algo que contarte.' : 'Trátale bien y te irá contando su vida.'}</p>`);
  }
  function textoNube() {
    return ({ fuera: 'Juegas sin cuenta: tu partida está solo en este equipo.', vencida: 'Tu sesión se cerró. Entra otra vez para subir tu avance.', elegir: 'Hay dos partidas distintas. Elige con cuál sigues.', rara: 'Tu cuenta tiene una partida de una versión más nueva. Actualiza la página.', red: 'Sin conexión con tu cuenta. Se sube sola después.', pendiente: 'Tu avance se sube solo en un momento.', lista: 'Tu avance está guardado en tu cuenta.' })[Nube.estado()] || '';
  }
  // Lo que la nube respondió: a veces hay que cambiar de partida o preguntar.
  function trasNube(r) {
    if (r === 'elegir') { if (vista !== 'dos') abre('dos'); return true; }
    if (r === 'rara') { aviso('La partida de tu cuenta es de una versión más nueva. Actualiza la página.', 'mal'); if (vista === 'cuenta') pinta(); return true; }
    if (r === 'bajada') { aviso('Trajimos la partida de tu cuenta.', 'bien'); if (s) { entra(Guardado.cargar().s); if (!vista) abre('pausa'); } else alMenu(); return true; }
    return false;
  }
  // Barras de ventas: cada una se toca para ver su día; los días que faltan quedan vacíos.
  const diasBarra = (w, tope, ve) => Array.from({ length: 7 }, (_, i) => (w.n - 1) * 7 + i + 1).map(n => { const d = w.dias.find(x => x.dia === n), t = diaSemana(n); return d ? `<button data-a="verDia:${n}" class="${d === ve ? 'on' : ''}" aria-pressed="${d === ve}" aria-label="${t}: ventas ${din(d.ventas)}" title="${t}: ${din(d.ventas)}"><i style="height:${Math.max(3, d.ventas / tope * 100)}%"></i><span>${t.slice(0, 3)}</span></button>` : `<div><span>${t.slice(0, 3)}</span></div>`; }).join('');
  const PIELES = ['#5C3626', '#7C4A31', '#A56A45', '#C98F64', '#E0B08A'], CAMISAS = ['#F4C34F', '#F6E8CE', '#D85C3D', '#468EAD', '#8E4B78'];
  const INICIO = ['menu', 'crear', 'confirma', 'dos'], NAV = [['inventario', 'inv', 'Inventario'], ['suplidores', 'sup', 'Suplidores'], ['fiados', 'fiado', 'Fiados'], ['finanzas', 'fin', 'Finanzas'], ['mejoras', 'mej', 'Mejoras']];

  function hudHora() { const h = $('hora'), t = hora(s.minuto); if (h && h.textContent !== t) h.textContent = t; }
  function escenario() {
    const mal = s.fase === 'abierto' && R.sinLuz(s) && !s.mejoras.inversor;
    E.local(prueba ? { ...s, deco: { ...s.deco, [prueba[0] === 'extra' ? prueba[1] : prueba[0]]: prueba[0] === 'extra' ? 1 : prueba[1] } } : s, s.minuto > 1110 || mal); E.luz(s.fase === 'preparar' ? BALANCE.abre : s.minuto, mal);
  }
  function pinta() {
    const p = $('panel'), foco = document.activeElement, da = p.contains(foco) || $('nav').contains(foco) ? foco.dataset.a || foco.id : null, antes = p.dataset.v, v = vista || 'atender';
    const jugando = !!s, y = p.scrollTop;
    $('hud').hidden = $('nav').hidden = $('zoom').hidden = !jugando;
    p.className = INICIO.includes(v) || !s ? 'inicio' : v === 'atender' || ['manana', 'ordenar', 'llamada', 'decorar'].includes(v) ? (act && !vista && cur() === act && act.etapa === 'paga' ? 'cobro' : '') : 'amplio';
    p.innerHTML = paneles[v](); p.dataset.v = v; p.scrollTop = antes === v ? y : 0;
    if (jugando) {
      $('hud').innerHTML = `<div><small>Día ${s.dia} · ${innerWidth < 800 ? diaSemana(s.dia).slice(0, 3) : diaSemana(s.dia)}</small><b id="hora">${hora(s.minuto)}</b></div><div class="caja"><small>Caja</small><b>${din(s.caja)}</b></div><div><small>Reputación</small><b>${fama(s.rep)} · ${s.rep}</b></div><div class="nivel"><small>Nivel ${s.nivel}</small><b>${s.nivel === 1 ? 'El ventorrillo' : 'Mi colmadito'}</b></div>${s.meta ? `<div class="hmeta"><small>Meta</small><b>${cuentaMeta(R.avance(s))}</b></div>` : ''}<button class="redondo" data-a="abre:pausa" aria-label="Pausa">${ico('pausa', 3)}</button>`;
      const baja = R.porReponer(s).length;
      $('nav').innerHTML = NAV.map(([a, i, t]) => `<button data-a="abre:${a}" class="${vista === a ? 'on' : ''}" ${vista === a ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span>${a === 'inventario' && baja ? `<i aria-label="${baja} por reponer">${baja}</i>` : ''}</button>`).join('');
      escenario();
      for (const e of document.querySelectorAll('#fondo [data-p]')) e.classList.toggle('busca', !vista && !!act && cur() === act && act.etapa === 'busca' && !act.pesa && s.dia === 1 && s.plan.hechas < 3 && act.items.some(i => i.id === e.dataset.p && !libre(i) && !i.b) || vista === 'ordenar' && e.dataset.p === marca);
    }
    if (jugando) E.panelEn(p.getBoundingClientRect().top);
    if (jugando && cur() && !vista) muestraPaciencia();
    if (da) { const n = [...document.querySelectorAll('[data-a],#parte,#nombre,#cant')].find(e => (e.dataset.a || e.id) === da && !e.disabled); (n || p).focus({ preventScroll: true }); }
    E.refrescaDefs();
  }
  function abre(v) { vista = v; marca = prueba = null; diaVe = 0; if (v === 'semana' || v === 'precios') $('avisos').textContent = ''; if (v !== 'fiados') historia = null; pinta(); }
  function cierra() { vista = !s ? 'menu' : s.fase === 'preparar' ? 'manana' : s.fase === 'cerrado' ? 'cierre' : null; historia = marca = prueba = null; pinta(); }
  function entra(nuevo) { E.suelta(true); for (const c of gente) E.quita(c); s = nuevo; gente = []; act = null; sig = s.plan.hechas; luzFuera = R.sinLuz(s); mojado = R.llueve(s); env = null; verEnv = false; const l = R.llamada(s); if (l && l.est === 'prepara') preparaEnvio(l); cierra(); E.encuadra(); }
  function alMenu() { for (const c of gente) E.quita(c); gente = []; act = env = null; s = null; mojado = false; E.clima(0, false); Sonido.lluvia(false); previa = Guardado.cargar(); vista = 'menu'; E.calle(previa.s || { avatar: 'duena' }); E.luz(480, false); pinta(); E.encuadra(); }

  const A = {
    abre, cierra, zoom: f => E.acerca(+f),
    async continuar() { // si la cuenta aún responde, espera un poco para no seguir una partida vieja
      if (buscando) { aviso('Buscando tu partida…'); await Promise.race([buscando, new Promise(r => setTimeout(r, 4000))]); if (s || vista !== 'menu') return; }
      entra(previa.s);
    },
    cuenta() { if (s) guarda(); cta.modo = Nube.estado() === 'vencida' ? 'entrar' : ''; abre('cuenta'); }, modo(m) { const c = $('correo'); if (c) cta.correo = c.value; cta.modo = m || ''; abre('cuenta'); },
    async subir() { if (s) guarda(); const r = await Nube.revisa(); if (trasNube(r)) return; if (vista === 'cuenta') pinta(); if (Nube.estado() === 'lista') aviso('Guardado en tu cuenta.', 'bien'); },
    async sal(dejar) { if (s) guarda(); const r = await Nube.sal(dejar); if (r.ok) { alMenu(); return aviso(dejar ? 'Saliste. La partida se quedó en este equipo.' : 'Saliste. Tu partida te espera en tu cuenta.', 'bien'); } if (Nube.estado() === 'elegir') return abre('dos'); cta.modo = 'salir'; abre('cuenta'); },
    async borraCuenta() { const r = await Nube.borra(); if (!r.ok) return aviso(r.msg, 'mal'); cta = { modo: 'crear', correo: '' }; aviso('Tu cuenta se borró. La partida sigue en este equipo.', 'bien'); s ? cierra() : alMenu(); },
    async elegir(q) { if (s && q === 'equipo') guarda(); const r = await Nube.elige(q); if (r === 'red' || r === 'nada') { aviso('No hay conexión. Se intentará después.', 'mal'); return cierra(); } if (!trasNube(r)) { aviso('Listo: sigues con esta partida.', 'bien'); s ? cierra() : alMenu(); } }, confirmar: () => abre('confirma'),
    crear() { borrador = { avatar: 'duena', piel: null, camisa: null, nombre: 'Mi Colmadito' }; abre('crear'); },
    avatar(k) { borrador.nombre = $('nombre').value; borrador.avatar = k; borrador.piel = borrador.camisa = null; pinta(); },
    tono(c, i) { borrador.nombre = $('nombre').value; borrador[c] = (c === 'piel' ? PIELES : CAMISAS)[i]; pinta(); },
    empezar() { borrador.nombre = $('nombre').value.trim() || 'Mi Colmadito'; entra(R.nueva({ ...borrador, semilla: SEMILLA || Date.now() | 0 })); guarda(); },
    abrir() { s.tuto.abre = s.tuto.nuevos = 1; if (s.dia > 1) s.tuto.precios = 1; R.abrir(s); sig = 0; vista = null; Sonido.toca('llega'); guarda(); pinta(); },
    siguiente() { if (s.dia === 1) s.tuto.mejora = s.tuto.repone = 1; R.nuevoDia(s); sig = 0; guarda(); cierra(); },
    guardar() { guarda(); if (!guardaMal) aviso('Partida guardada.', 'bien'); }, salir() { guarda(); alMenu(); },
    anota() { if (act) act.ve = 1; pinta(); },
    toma, lista() { const act = cur(); act.lista = act.lista ? '' : 'todo'; pinta(); },
    libra(n) { const o = cur().pesa; o.lb = Math.max(0, Math.min(99, o.lb + +n)); Sonido.toca('pone'); pinta(); }, pesaNo() { cur().pesa = null; pinta(); },
    pesaSi() {
      const act = cur(), it = act.items.find(i => i.id === act.pesa.id), u = PRODUCTOS[it.id].granel ? ' lb' : '';
      if (act.pesa.lb !== it.q) { const h = hablado(act); act.fallo = 1; molesta(.03); Sonido.toca('error'); return aviso(h ? 'Esa no es la cantidad. Fíjate en cómo lo dijo.' : `Pidió ${it.q}${u} y pusiste ${act.pesa.lb}${u}.`, 'mal'); }
      Sonido.toca('toque'); manda(it);
    },
    mueve(id) {
      if (!marca || marca === id) { marca = marca ? null : id; Sonido.toca('toque'); return pinta(); }
      const r = R.mover(s, marca, id); if (!r.ok) { Sonido.toca('error'); return aviso(r.msg, 'mal'); }
      marca = null; Sonido.toca('pone'); guarda(); pinta();
    },
    quitar(id) { const a = cur(); a.items = a.items.filter(i => i.id !== id); avanza(); },
    dar(id) { const i = cur().items.find(x => x.id === id); i.q = hay(id) || i.q; i.h = Math.min(i.h, i.q); avanza(); },
    ofrecer(id, otro) { const act = cur(), i = act.items.find(x => x.id === id); if (R.azar(s) < .8) { i.id = otro; i.h = 0; aviso(`Aceptó ${PRODUCTOS[otro].n.toLowerCase()}.`, 'bien'); } else { act.items = act.items.filter(x => x !== i); aviso(`No quiso ${PRODUCTOS[otro].n.toLowerCase()}.`); } avanza(); },
    abono() { const antes = { ...s.logros }, m = Math.min(act.v.abono, deuda(act.k)); if (m) { R.abonar(s, act.k, m); aviso(`Abono recibido: + ${din(m)}`, 'bien'); Sonido.toca('caja'); logro(antes); } act.v.abono = 0; act.etapa = 'busca'; premia(); guarda(); pinta(); },
    decide(i) {
      const antes = { ...s.logros }, k = act.k, r = R.decide(s, k, +i); if (!r.ok) { Sonido.toca('error'); return aviso(r.msg, 'mal'); }
      act.frase = r.dice; act.etapa = trasSaludo(act.v); Sonido.toca('logro');
      if (r.monto) aviso(`Abono recibido: + ${din(r.monto)}`, 'bien'); if (r.amigo) aviso(`${CLIENTES[k].n}: ${HISTORIAS[k].premio}`, 'bien');
      logro(antes); premia(); guarda(); pinta();
    },
    moneda(m) { act.cambio[m] = (act.cambio[m] || 0) + 1; Sonido.toca('moneda'); pinta(); }, borrar() { act.cambio = {}; pinta(); },
    cobrar() { const t = R.total(s, act.items); if (suma() !== pagaAhora() - t) return; cobra(t); },
    etapa(e) { act.etapa = e; pinta(); }, parte() { act.parte = Math.min(act.v.parte, R.total(s, act.items) - 5); act.etapa = 'parte'; pinta(); },
    confirmaParte: () => cobra(act.parte), fiar: () => cobra(0),
    nofiar() { const k = act.k; s.tuto.fiado = 1; if (s.fiados[k].conf >= 80) { R.cambiaRep(s, -2); aviso('Le dolió la desconfianza: reputación − 2.', 'mal'); } aviso(CLIENTES[k].no || 'Se fue sin comprar.'); despide('rechazado', 'normal'); },
    comprar(id, n) { const r = R.comprar(s, id, +n); if (!r.ok) return aviso(r.msg, 'mal'); s.tuto.repone = 1; Sonido.toca('caja'); aviso(`Llegó: ${r.n} de ${PRODUCTOS[id].n.toLowerCase()}`, 'bien'); if (s.mejoras.estante) E.mira(); guarda(); pinta(); },
    contestar() { const l = R.llamada(s); if (l && l.est === 'suena') abre('llamada'); },
    acepta() { const l = R.llamada(s); vista = null; if (R.contesta(s, true).ok) { s.tuto.envio = 1; preparaEnvio(l); verEnv = !act; } guarda(); pinta(); },
    rechaza() { R.contesta(s, false); guarda(); cierra(); },
    verEnvio(x) { if (act) act.pesa = null; if (env) env.pesa = null; verEnv = !!x; pinta(); },
    mandar() {
      if (!env) return; const antes = { ...s.logros }, r = R.mandar(s, env.items.map(({ id, q }) => ({ id, q }))); if (!r.ok) { faltaron(env); return aviso(r.msg, 'mal'); }
      Sonido.toca('caja'); aviso(`Wandy salió con el pedido: + ${din(r.total)}`, 'bien'); env = null; verEnv = false; logro(antes); premia(); guarda(); pinta();
    },
    deco(t, o) { if (R.tieneDeco(s, t, o)) { R.decorar(s, t, o); prueba = null; guarda(); } else prueba = prueba && prueba[0] === t && prueba[1] === o ? null : [t, o]; pinta(); },
    compraDeco() { if (!prueba) return; const [t, o] = prueba, r = R.decorar(s, t, o); if (!r.ok) return aviso(r.msg, 'mal'); prueba = null; Sonido.toca('logro'); aviso(`${DECORA[t].n}: ${DECORA[t].op[o].n.toLowerCase()}. ¡Quedó bonito!`, 'bien'); guarda(); pinta(); },
    precio(id, n) { const r = R.ponPrecio(s, id, +n); if (!r.ok) return aviso(r.msg, 'mal'); guarda(); pinta(); },
    precios0() { for (const id of Object.keys(s.precio)) R.ponPrecio(s, id, 0); guarda(); pinta(); },
    verDia(n) { diaVe = +n; pinta(); },
    historia(k) { historia = k || null; pinta(); },
    pedir(k) { const antes = { ...s.logros }, r = R.pedirAbono(s, k); if (!r.ok) return aviso(r.msg); aviso(r.monto ? `${CLIENTES[k].n} abonó ${din(r.monto)}.` : `${CLIENTES[k].n}: «Dame un chancecito».`, r.monto ? 'bien' : ''); if (r.monto) Sonido.toca('caja'); logro(antes); premia(); guarda(); pinta(); },
    elige(m) { elegida = m; pinta(); },
    mejorar() { const antes = { ...s.logros }, r = R.comprarMejora(s, elegida); if (!r.ok) return aviso(r.msg, 'mal'); s.tuto.mejora = 1; Sonido.toca('logro'); aviso(`${MEJORAS[elegida].n}: ¡instalado en tu colmado!`, 'bien'); if (elegida === 'estante') E.mira(); logro(antes); guarda(); pinta(); }
  };

  /* ---------- entrada ---------- */
  document.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; const [a, r = ''] = b.dataset.a.split(':'); if (!['cobrar', 'moneda', 'comprar', 'mejorar', 'libra', 'toma', 'fiar', 'confirmaParte', 'mandar', 'compraDeco'].includes(a)) Sonido.toca('toque'); A[a](...(r ? r.split(',') : [])); });
  addEventListener('keydown', e => { // mantener la tecla no repite acciones
    if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'BUTTON') e.preventDefault();
    if (e.key === 'Enter' && e.target.id === 'cant' && !e.repeat) return A.pesaSi();
    if (e.key === 'Escape' && s && !vista && cur() && cur().pesa) return A.pesaNo();
    if (e.key === 'Escape' && s) vista && !['manana', 'cierre', 'dos'].includes(vista) ? cierra() : !vista && abre('pausa');
  });
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, Sonido.inicia);
  document.addEventListener('input', e => {
    if (e.target.id === 'parte') { act.parte = +e.target.value; pinta(); }
    if (e.target.id === 'cant' && cur() && cur().pesa) { const n = parseFloat(e.target.value.replace(',', '.')); cur().pesa.lb = n > 0 ? Math.min(99, n) : 0; $('dibujo').innerHTML = dibujo(); E.refrescaDefs(); }
    const j = e.target.dataset.j; if (j) { aj[j] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; Guardado.guardarAjustes(aj); aplicaAjustes(); if (j === 'efectos') Sonido.toca('moneda'); }
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); if (e.target.id !== 'cuenta') return;
    const b = e.target.querySelector('[type=submit]'), msg = (t, c = 'er') => { const m = $('ctaMsg'); if (m) m.innerHTML = av(c === 'er' ? 'alerta' : 'ok', t, c); }; if (b.disabled) return;
    const correo = $('correo') ? $('correo').value.trim() : '', clave = $('clave') ? $('clave').value : '', nueva = !!$('clave') && $('clave').autocomplete === 'new-password'; cta.correo = correo; b.disabled = true;
    let r;
    if (cta.modo === 'olvide') { cta.vencio = false; r = await Nube.olvide(correo); msg(r.msg, r.ok ? 'si' : 'er'); b.disabled = false; return; }
    if (cta.modo === 'clave') { r = await Nube.cambiaClave(clave); if (r.ok) { cta.modo = ''; aviso('Contraseña cambiada.', 'bien'); abre('cuenta'); return trasNube(await Nube.revisa()); } msg(r.msg); b.disabled = false; return; }
    if (s) guarda();
    r = await Nube.entra(correo, clave, nueva); b.disabled = false;
    if (!r.ok) return msg(r.msg, r.espera ? 'si' : 'er');
    cta.modo = ''; if (trasNube(r.r)) return; aviso(nueva ? '¡Cuenta creada!' : 'Entraste a tu cuenta.', 'bien'); if (vista === 'cuenta') abre('cuenta');
  });
  const arrastro = E.controles();
  $('mundo').addEventListener('click', e => { if (arrastro() || !s) return; if (e.target.closest('[data-tel]') && !vista) return A.contestar(); if (e.target.closest('#Perro')) { E.acaricia(); return Sonido.toca('perro'); } const p = e.target.closest('[data-p]'); if (p) return toma(p.dataset.p); if (e.target.closest('[id^=Nevera_nivel]') && !vista && cur() && cur().etapa === 'busca' && !cur().pesa) { cur().lista = 'frio'; pinta(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && s) { Sonido.lluvia(false); guarda(); if (!vista) abre('pausa'); } if (Nube.correo()) document.hidden ? Nube.alSalir() : Nube.revisa().then(trasNube); });
  addEventListener('pagehide', () => { if (s) guarda(); Nube.alSalir(); });
  Nube.alCambiar(e => { const n = $('nube'); if (n) n.textContent = textoNube(); if (e === 'elegir' && s && vista !== 'dos') abre('dos'); });
  function aplicaAjustes() { document.documentElement.classList.toggle('calma', aj.calma); document.documentElement.classList.toggle('grande', aj.grande); Sonido.ajusta(aj); }

  const SEMILLA = +new URLSearchParams(location.search).get('semilla') || 0; // para repetir una partida en pruebas
  window.verJuego = () => JSON.parse(JSON.stringify({ s, vista, fila: gente.map(c => [c.k, c.sale ? 'sale' : 'fila', +c.y.toFixed(1)]), ll: s && R.llamada(s), env: !!env, otro: !!act && cur() === env, act: s && cur() && (a => ({ k: a.k, etapa: a.etapa, envio: a === env, items: a.items.map(i => ({ ...i, hay: hay(i.id) })), pac: a.pac, pesa: a.pesa, paga: a === act && a.items.length ? pagaAhora() : 0, total: R.total(s, a.items), habla: hablado(a) }))(cur()) })); // solo lectura
  aplicaAjustes(); alMenu(); requestAnimationFrame(cuadro);
  if (Nube.activa) (async () => {
    const e = await Nube.delEnlace(); if (e === 'clave') { cta.modo = 'clave'; return abre('cuenta'); }
    if (e === 'vencio' && !Nube.correo()) { cta.modo = 'olvide'; cta.vencio = true; return abre('cuenta'); }
    if (e === 'vencio') aviso('Ese enlace ya se usó o venció.', 'mal'); if (e === 'otra') aviso('Ese enlace es de otra cuenta. Cierra sesión y ábrelo de nuevo.', 'mal');
    if (!Nube.correo()) return; buscando = Nube.revisa(); const r = await buscando; buscando = false; trasNube(r);
  })();
})();
