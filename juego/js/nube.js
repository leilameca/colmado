// Cuenta opcional y copia de la partida en Supabase, con fetch y sin dependencias.
// El guardado del equipo manda: sin conexión se sigue jugando y se sube después.
// La nube guarda un número de versión; si otro equipo guardó antes, no se pisa: el jugador elige.
const Nube = (() => {
  const K = 'mi-colmadito-rd-cuenta', activa = !!(NUBE.url && NUBE.clave);
  const lee = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
  const pon = c => { try { c ? localStorage.setItem(K, JSON.stringify(c)) : localStorage.removeItem(K); return true; } catch { return false; } };
  const cambia = x => { const c = lee(); if (c) pon({ ...c, ...x }); };
  const marca = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  let otra = null, turno = Promise.resolve(), reloj = 0, avisa = () => {}, fallo = false, cerrando = false, ocupado = 0, rara = false;

  async function pide(ruta, { metodo = 'POST', cuerpo, token, sigue = false } = {}) {
    const corta = new AbortController(), t = setTimeout(() => corta.abort(), 12000);
    try {
      const r = await fetch(NUBE.url + ruta, { method: metodo, keepalive: sigue, signal: corta.signal, headers: { apikey: NUBE.clave, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
      const x = await r.text(); let d = null; try { d = x ? JSON.parse(x) : null; } catch { /* respuesta sin JSON */ }
      return { ok: r.ok, est: r.status, d, cod: (d && (d.error_code || d.error || d.code)) || '' };
    } catch { return { ok: false, est: 0, d: null, cod: 'red' }; } finally { clearTimeout(t); }
  }
  const sesion = d => ({ at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000 });
  async function renueva(forzar) { // devuelve la llave de entrada vigente, o '' si no se pudo
    const hazlo = async () => { // otra pestaña pudo renovarla mientras esperábamos turno
      const c = lee(); if (!c || !c.rt) return '';
      if (c.exp > Date.now() + 60000 && forzar !== c.at) return c.at;
      const r = await pide('/auth/v1/token?grant_type=refresh_token', { cuerpo: { refresh_token: c.rt } });
      if (r.ok && r.d.access_token) { cambia(sesion(r.d)); return r.d.access_token; }
      if ([400, 401, 403].includes(r.est)) cambia({ at: '', rt: '' }); // sesión vencida: la partida sigue en el equipo
      return '';
    };
    return navigator.locks ? navigator.locks.request(K, hazlo) : hazlo();
  }
  async function datos(ruta, o = {}) {
    let t = await renueva(); if (!t) return { ok: false, est: 0, cod: 'red' };
    let r = await pide(ruta, { ...o, token: t });
    if (r.est === 401 && (t = await renueva(t))) r = await pide(ruta, { ...o, token: t });
    return r;
  }
  const enFila = f => { ocupado++; const p = turno.then(f, f).finally(() => ocupado--); turno = p.catch(() => {}); return p; }; // una operación a la vez
  const fin = r => { fallo = r === 'red'; rara = r === 'rara'; clearTimeout(reloj); reloj = 0; const c = lee(); if (c && c.rt && c.sucio && !otra) programa(fallo ? 45000 : 15000); avisa(estado()); return r; };
  const programa = ms => { if (!reloj) reloj = setTimeout(() => { reloj = 0; sube(); }, ms); };

  // Si la respuesta se pierde, la marca de este equipo dice después si la subida llegó.
  function envio(c, x) { const m = marca(); cambia({ env: x, marca: m }); return { p_datos: x, p_base: c.base || 0, p_equipo: c.equipo, p_marca: m }; }
  async function subeYa() {
    const c = lee(), x = Guardado.crudo(); if (!c || !c.rt || otra) return 'nada';
    if (!c.sucio || !Guardado.lee(x)) return 'igual'; // una partida dañada nunca se sube
    const r = await datos('/rest/v1/rpc/guardar_partida', { cuerpo: envio(c, x) });
    return trasSubir(r, x);
  }
  function trasSubir(r, x) {
    if (!r.ok) return 'red';
    if (!r.d) return 'choque';
    cambia({ base: r.d, env: '', sucio: Guardado.crudo() === x ? 0 : 1 }); return 'subida';
  }
  async function revisaYa(vuelta = 0) {
    const c = lee(); if (!c || !c.rt) return 'nada';
    const r = await datos('/rest/v1/partidas?select=datos,version,equipos', { metodo: 'GET' }); if (!r.ok || !Array.isArray(r.d)) return 'red';
    const f = r.d[0], x = Guardado.crudo(), hay = !!Guardado.cargar().s, llego = !!f && !!c.marca && (f.equipos || {})[c.equipo] === c.marca, sucio = (lee() || {}).sucio && !(llego && x === c.env); otra = null;
    let sale = 'igual';
    if (!f) { cambia({ base: 0, sucio: hay ? 1 : 0 }); }
    else if (f.version === c.base) { if (!hay) return baja(f); }
    else if (f.datos === x) cambia({ base: f.version, sucio: 0, env: '' });
    else if (c.env && f.datos === c.env) cambia({ base: f.version, sucio: 1, env: '' });
    else if (!hay || !sucio) return baja(f);
    else { const s = Guardado.lee(f.datos); if (!s) return 'rara'; otra = { s, f }; return 'elegir'; }
    if ((lee() || {}).sucio) { sale = await subeYa(); if (sale === 'choque') return vuelta < 2 ? revisaYa(vuelta + 1) : 'red'; }
    return sale;
  }
  function baja(f) {
    if (!Guardado.lee(f.datos)) return 'rara'; // la guardó una versión más nueva del juego: no se toca
    if (!Guardado.poner(f.datos)) return 'red';
    cambia({ base: f.version, sucio: 0, env: '' }); otra = null; return 'bajada';
  }
  const revisa = () => enFila(async () => fin(await revisaYa()));
  const sube = () => enFila(async () => { let r = await subeYa(); if (r === 'choque') r = await revisaYa(); return fin(r); });

  // Al cerrar o esconder la página no hay tiempo de esperar turno: la petición sale en el acto.
  function alSalir() {
    const c = lee(), x = Guardado.crudo(); if (ocupado || !c || !c.sucio || !c.at || c.exp < Date.now() || otra || !Guardado.lee(x)) return;
    const p = pide('/rest/v1/rpc/guardar_partida', { cuerpo: envio(c, x), token: c.at, sigue: x.length < 50000 });
    enFila(async () => { let r = trasSubir(await p, x); if (r === 'choque') r = await revisaYa(); return fin(r); });
  }

  function estado() {
    const c = lee(); if (!activa) return 'apagada'; if (!c) return 'fuera'; if (!c.rt) return 'vencida';
    return otra ? 'elegir' : rara ? 'rara' : fallo ? 'red' : c.sucio ? 'pendiente' : 'lista';
  }
  const MSG = {
    red: 'No hay conexión. Tu partida sigue segura en este equipo.', invalid_credentials: 'El correo o la contraseña no coinciden.',
    user_already_exists: 'Ese correo ya tiene cuenta. Prueba «Ya tengo cuenta».', email_exists: 'Ese correo ya tiene cuenta. Prueba «Ya tengo cuenta».',
    weak_password: 'Esa contraseña es muy fácil. Prueba una más larga.', email_not_confirmed: 'Falta confirmar tu correo. Busca el mensaje que te enviamos.',
    email_address_invalid: 'Ese correo no parece válido.', validation_failed: 'Ese correo no parece válido.', signup_disabled: 'Ahora mismo no se pueden crear cuentas.', same_password: 'Esa es la contraseña que ya tenías.', reauthentication_needed: 'Por seguridad, cierra sesión, entra otra vez y cámbiala.'
  };
  const dice = r => r.est === 429 ? 'Demasiados intentos. Espera unos minutos.' : MSG[r.cod] || 'No se pudo. Inténtalo otra vez en un momento.';
  function abreSesion(d, u) {
    const c = lee(), mismo = c && c.uid === u.id;
    if (c && !mismo) return { ok: false, msg: 'Primero cierra la otra cuenta.' };
    otra = null; fallo = rara = false;
    if (!pon({ uid: u.id, correo: u.email, base: mismo ? c.base : 0, sucio: mismo ? c.sucio : Guardado.crudo() ? 1 : 0, env: mismo ? c.env : '', marca: mismo ? c.marca : '', equipo: mismo ? c.equipo : marca(), ...sesion(d) })) return { ok: false, msg: 'Este navegador no deja guardar la sesión.' };
    return { ok: true };
  }
  async function entra(correo, clave, nueva) {
    const r = await pide(nueva ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password', { cuerpo: { email: correo, password: clave } });
    if (!r.ok) return { ok: false, msg: dice(r) };
    if (!r.d || !r.d.access_token) return { ok: false, espera: 1, msg: 'Te enviamos un correo. Ábrelo para confirmar y luego entra aquí.' };
    const a = abreSesion(r.d, r.d.user); if (!a.ok) return a;
    return { ok: true, r: await revisa() };
  }
  function cierra() { const c = lee(); clearTimeout(reloj); reloj = 0; otra = null; fallo = rara = false; pon(null); if (c && c.at) pide('/auth/v1/logout?scope=local', { token: c.at }); avisa(estado()); }
  // Sale solo si todo está subido; con «dejar» la partida se queda en este equipo.
  async function sal(dejar) {
    if (dejar) { cierra(); return { ok: true }; }
    cerrando = true;
    try { const r = await sube(); const e = estado(); if (e !== 'lista' || r === 'rara') return { ok: false }; Guardado.vacia(); cierra(); return { ok: true }; } finally { cerrando = false; }
  }
  async function borra() { const r = await enFila(() => datos('/rest/v1/rpc/borrar_cuenta', { cuerpo: {} })); if (!r.ok) return { ok: false, msg: MSG.red }; cierra(); return { ok: true }; }
  function elige(cual) { // 'equipo' conserva la de aquí; 'nube' trae la otra
    if (!otra) return Promise.resolve('nada'); const f = otra.f;
    if (cual === 'nube') return enFila(() => fin(baja(f)));
    otra = null; cambia({ base: f.version, sucio: 1, env: '' }); return sube();
  }
  // Enlaces del correo: vuelven con la sesión detrás de «#».
  async function delEnlace() {
    const h = new URLSearchParams(location.hash.slice(1)); if (!activa || !NUBE.correo || !h.get('access_token') && !h.get('error_code')) return '';
    history.replaceState(null, '', location.pathname + location.search);
    if (!h.get('access_token')) return 'vencio'; // el enlace ya se usó o pasó su hora
    const d = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') };
    const u = await pide('/auth/v1/user', { metodo: 'GET', token: d.access_token }); if (!u.ok) return 'vencio';
    return abreSesion(d, u.d).ok ? h.get('type') === 'recovery' ? 'clave' : 'entro' : 'otra';
  }
  const olvide = async correo => { const r = await pide('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { cuerpo: { email: correo } }); return r.ok ? { ok: true, msg: 'Si ese correo tiene cuenta, te llegará un enlace. Mira también en correo no deseado.' } : { ok: false, msg: dice(r) }; };
  const cambiaClave = async clave => { const r = await datos('/auth/v1/user', { metodo: 'PUT', cuerpo: { password: clave } }); return r.ok ? { ok: true } : { ok: false, msg: dice(r) }; };

  if (activa) {
    Guardado.alGuardar = () => { const c = lee(); if (!c || cerrando) return; if (!c.sucio) cambia({ sucio: 1 }); if (c.rt && !otra) programa(15000); };
    addEventListener('online', () => lee() && revisa());
  }
  return { activa, estado, entra, sal, borra, elige, revisa, sube, alSalir, olvide, cambiaClave, delEnlace, correo: () => (lee() || {}).correo || '', otra: () => otra && otra.s, alCambiar: f => { avisa = f; } };
})();