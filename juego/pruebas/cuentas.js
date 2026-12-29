// Prueba las cuentas con un Supabase de mentira en memoria. No usa internet ni cuentas reales.
// Uso: node cuentas.js ANCHOxALTO CARPETA PUERTO [movil]
// Dos equipos = dos orígenes (127.0.0.1 y localhost), cada uno con su propio guardado.
const http = require('http'), { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [tam, carpeta, puerto = 5181, movil] = process.argv.slice(2), [W, H] = tam.split('x').map(Number), raiz = path.join(__dirname, '..');
fs.mkdirSync(carpeta, { recursive: true });

/* ---------- Supabase de mentira ---------- */
const N = { gente: {}, filas: {}, llaves: {}, vuelve: {}, caida: false, pierde: false, dura: 3600, sube: 0, mal: [], correos: [] }; let serie = 0;
const da = u => { const at = 'at' + ++serie, rt = 'rt' + serie; N.llaves[at] = { id: u.id, fin: Date.now() + N.dura * 1000 }; N.vuelve[rt] = u.id; return { access_token: at, refresh_token: rt, token_type: 'bearer', expires_in: N.dura, user: { id: u.id, email: u.email } }; };
const porId = id => Object.values(N.gente).find(u => u.id === id);
function api(q, u, c) {
  const p = u.pathname, no = (e, error_code) => [e, { code: e, error_code, msg: error_code }];
  if (q.headers.apikey !== 'sb_publishable_prueba') { N.mal.push('sin apikey ' + p); return no(401, 'no_api_key'); }
  if (q.method !== (p === '/rest/v1/partidas' ? 'GET' : p === '/auth/v1/user' ? (c.password ? 'PUT' : 'GET') : 'POST')) { N.mal.push(q.method + ' ' + p); return no(400, 'PGRST102'); } // como el verdadero
  if (p === '/auth/v1/signup') { if (N.gente[c.email]) return no(422, 'user_already_exists'); if (c.password.length < 6) return no(422, 'weak_password'); return [200, da(N.gente[c.email] = { id: 'u' + ++serie, email: c.email, clave: c.password })]; }
  if (p === '/auth/v1/token' && u.searchParams.get('grant_type') === 'password') { const g = N.gente[c.email]; return g && g.clave === c.password ? [200, da(g)] : no(400, 'invalid_credentials'); }
  if (p === '/auth/v1/token') { const id = N.vuelve[c.refresh_token]; delete N.vuelve[c.refresh_token]; return id && porId(id) ? [200, da(porId(id))] : no(400, 'refresh_token_not_found'); }
  if (p === '/auth/v1/recover') { if (N.gente[c.email]) N.correos.push({ a: c.email, vuelve: u.searchParams.get('redirect_to') }); return [200, {}]; } // nunca dice si existe
  const l = N.llaves[(q.headers.authorization || '').slice(7)]; if (!l || l.fin < Date.now()) return no(401, 'PGRST301');
  if (p === '/auth/v1/user') { const g = porId(l.id); if (c.password) { if (c.password === g.clave) return no(422, 'same_password'); g.clave = c.password; } return [200, { id: g.id, email: g.email }]; }
  if (p === '/auth/v1/logout') return [204];
  if (p === '/rest/v1/partidas') return [200, N.filas[l.id] ? [N.filas[l.id]] : []];
  if (p === '/rest/v1/rpc/guardar_partida') { const f = N.filas[l.id]; if (c.p_base === 0 ? f : !f || f.version !== c.p_base) return [200, 0]; N.sube++; N.filas[l.id] = { datos: c.p_datos, version: c.p_base === 0 ? 1 : f.version + 1, equipos: { ...(f ? f.equipos : {}), [c.p_equipo]: c.p_marca } }; return [200, N.filas[l.id].version]; }
  if (p === '/rest/v1/rpc/borrar_cuenta') { delete N.filas[l.id]; delete N.gente[porId(l.id).email]; return [204]; }
  return no(404, 'no_existe');
}
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const servidor = (q, r) => { // la API responde en otro puerto, como otro dominio
  r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', 'apikey,authorization,content-type'); r.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT'); if (q.method === 'OPTIONS') return r.writeHead(204).end();
  const u = new URL(q.url, 'http://x'); let b = ''; q.on('data', d => b += d); q.on('end', () => {
    if (/^\/(auth|rest)\//.test(u.pathname)) {
      if (N.caida) return q.socket.destroy();
      const [e, d] = api(q, u, b ? JSON.parse(b) : {}); if (N.pierde && u.pathname.includes('guardar')) return q.socket.destroy();
      r.writeHead(e, { 'Content-Type': 'application/json' }); return r.end(d === undefined ? '' : JSON.stringify(d));
    }
    if (u.pathname === '/js/cuenta-config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end("const NUBE = { url: 'http://127.0.0.1:" + (+puerto + 1000) + "', clave: 'sb_publishable_prueba', correo: true };"); }
    const f = path.join(raiz, u.pathname === '/' ? 'index.html' : u.pathname); if (!f.startsWith(raiz + path.sep)) return r.writeHead(403).end();
    fs.readFile(f, (e, d) => { if (e) return r.writeHead(404).end(); r.writeHead(200, { 'Content-Type': (tipos[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(d); });
  });
};
http.createServer(servidor).listen(+puerto); http.createServer(servidor).listen(+puerto + 1000);

/* ---------- navegador ---------- */
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'colmadito-')), espera = ms => new Promise(r => setTimeout(r, ms));
const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', ['--headless=new', '--no-first-run', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
let ws, n = 0, fotos = 0, fallas = 0; const pend = new Map(), errores = [];
const cdp = (method, params = {}) => new Promise((ok, mal) => { const id = ++n; pend.set(id, [ok, mal]); ws.send(JSON.stringify({ id, method, params })); });
const js = async e => { const r = await cdp('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(e + ': ' + r.exceptionDetails.exception?.description); return r.result.value; };
const ver = () => js('verJuego()'), texto = () => js("document.getElementById('panel').innerText"), avisos = () => js("document.getElementById('avisos').innerText");
async function hasta(f, que, ms = 8000) { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return; await espera(40); } await foto('atasco'); throw Error('No llegó: ' + que + ' · ' + (await texto()).slice(0, 200)); }
async function foto(x) { await espera(80); const m = await js("(()=>{const m=[],p=document.getElementById('panel');if(p.scrollWidth>p.clientWidth+1)m.push('desborda');const b=p.getBoundingClientRect();if(b.top<-1||b.bottom>innerHeight+1)m.push('panel fuera');for(const e of p.querySelectorAll('button,input'))if(e.getBoundingClientRect().height<43.5&&e.type!=='checkbox')m.push('pequeño '+(e.id||e.textContent));return m.join()})()"); if (m) { fallas++; console.log('PANTALLA', x, m); } const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(carpeta, String(++fotos).padStart(2, '0') + '_' + x + '.png'), Buffer.from(r.data, 'base64')); }
async function pulsa(sel) {
  await hasta(() => js(`!!document.querySelector(${JSON.stringify(sel)})`), sel);
  const p = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:!!t&&(e===t||e.contains(t))}})()`); if (!p.ok) throw Error('Tapado ' + sel);
  if (movil) { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
  await espera(40);
}
async function escribe(id, t) { await js(`(()=>{const e=document.getElementById('${id}');e.focus();e.select()})()`); await cdp('Input.insertText', { text: t }); }
const dice = (t, ok) => { if (!ok) fallas++; console.log(ok ? 'bien  ' : 'FALLA ', t); };
const ir = async (equipo, limpio) => { await cdp('Page.navigate', { url: 'about:blank' }); await espera(250); await cdp('Page.navigate', { url: `http://${equipo === 1 ? '127.0.0.1' : 'localhost'}:${puerto}/?semilla=7` }); await hasta(() => js("document.readyState==='complete'&&!!window.verJuego"), 'abrir'); await espera(limpio ? 50 : 350); };
const fila = () => { const f = Object.values(N.filas)[0]; return f && { v: f.version, s: JSON.parse(f.datos) }; };
const nueva = async () => { await pulsa('[data-a=crear]'); await pulsa('[data-a=empezar]'); };
const llena = async (c, k, enter) => { await escribe('correo', c); await escribe('clave', k); if (enter) { await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); } else await pulsa('[type=submit]'); };
const compra = async id => { await pulsa('[data-a="abre:suplidores"]'); await pulsa(`[data-a="comprar:${id},1"]`); await pulsa('#panel .x'); };
const aPausa = async () => { await pulsa('[data-a="abre:pausa"]'); await pulsa('[data-a=cuenta]'); };

(async () => {
  let p; for (let i = 0; i < 200 && !p; i++) { try { p = fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await espera(100); } }
  const t = (await (await fetch(`http://127.0.0.1:${p}/json`)).json()).find(x => x.type === 'page'); ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, mal] = pend.get(m.id); pend.delete(m.id); m.error ? mal(Error(m.error.message)) : ok(m.result); } else if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  for (const d of ['Runtime', 'Page']) await cdp(d + '.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: !!movil }); if (movil) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });

  await ir(1); await foto('menu'); await nueva(); await compra('arroz'); let s = (await ver()).s;
  dice('jugar sin cuenta no manda nada', !N.sube && !Object.keys(N.gente).length);
  await aPausa(); await foto('crear'); await llena('yo@ejemplo.test', 'corta'); dice('no acepta una contraseña corta', !Object.keys(N.gente).length);
  await llena('yo@ejemplo.test', 'clave-de-prueba', true); await hasta(() => fila(), 'subir al crear'); await hasta(async () => (await texto()).includes('guardado en tu cuenta'), 'aviso de guardado'); await foto('mi_cuenta');
  dice('crear cuenta sube la partida que ya tenía', fila().s.caja === s.caja && fila().s.inv.arroz.q === s.inv.arroz.q);
  await pulsa('#panel .x');

  await ir(2); await pulsa('[data-a=cuenta]'); await llena('yo@ejemplo.test', 'otra-clave'); await hasta(async () => (await texto()).includes('no coinciden'), 'aviso de cuenta').catch(() => {});
  dice('crear con un correo ya usado lo explica', (await texto()).includes('ya tiene cuenta')); await foto('ya_existe');
  await pulsa('[data-a="modo:entrar"]'); await llena('yo@ejemplo.test', 'otra-clave'); await hasta(async () => (await texto()).includes('no coinciden'), 'clave mala'); await foto('entrar_mal'); dice('una contraseña equivocada no entra', !(await js("Nube.correo()")));
  await escribe('clave', 'clave-de-prueba'); await pulsa('[type=submit]'); await hasta(() => js("!!document.querySelector('[data-a=continuar]')"), 'traer partida'); await foto('menu_con_cuenta');
  await pulsa('[data-a=continuar]'); dice('otro equipo recibe la misma partida', JSON.stringify((await ver()).s) === JSON.stringify(s));
  await compra('cafe'); s = (await ver()).s; await ir(1); dice('al salir de la página sube lo último', fila().s.caja === s.caja);
  await pulsa('[data-a=continuar]'); dice('el primer equipo sigue donde quedó el segundo', (await ver()).s.caja === s.caja);

  N.caida = true; await compra('pan'); const uno = (await ver()).s; await ir(1); await pulsa('[data-a=continuar]'); dice('sin conexión se juega y no se pierde nada', (await ver()).s.caja === uno.caja);
  await aPausa(); await pulsa('[data-a=sal]'); await hasta(async () => (await texto()).includes('Falta subir'), 'aviso al salir'); await foto('falta_subir'); dice('no deja salir en silencio si falta subir', (await ver()).s.caja === uno.caja); await pulsa('[data-a="modo:"]'); await pulsa('#panel .x');
  await cdp('Page.navigate', { url: 'about:blank' }); await espera(250); N.caida = false;
  await ir(2); await pulsa('[data-a=continuar]'); await compra('huevo'); await compra('huevo'); const dos = (await ver()).s; const v = fila().v;
  await ir(1); await hasta(async () => (await ver()).vista === 'dos', 'elegir'); await foto('dos_partidas'); dice('dos avances distintos: pregunta y no borra', fila().s.caja === dos.caja && fila().v > v && JSON.parse(await js("localStorage.getItem('mi-colmadito-rd')")).caja === uno.caja);
  await pulsa('[data-a="elegir:equipo"]'); await hasta(() => fila().s.caja === uno.caja, 'subir la elegida'); dice('elegir la de este equipo la sube', true);
  await ir(2); await pulsa('[data-a=continuar]'); dice('y el otro equipo la recibe', (await ver()).s.caja === uno.caja);

  N.pierde = true; await compra('jabon'); s = (await ver()).s; await ir(2); N.pierde = false; await ir(2); await pulsa('[data-a=continuar]'); dice('una respuesta perdida no inventa un choque', (await ver()).vista !== 'dos' && (await ver()).s.caja === s.caja);
  await ir(1); await pulsa('[data-a=continuar]'); await js("(()=>{const k='mi-colmadito-rd-cuenta',c=JSON.parse(localStorage.getItem(k));c.exp=0;localStorage.setItem(k,JSON.stringify(c))})()"); await compra('azucar'); s = (await ver()).s; await aPausa(); await pulsa('[data-a=subir]'); await hasta(() => fila().s.caja === s.caja, 'renovar'); dice('la sesión se renueva sola', true);
  await js("(()=>{const k='mi-colmadito-rd-cuenta',c=JSON.parse(localStorage.getItem(k));c.exp=0;c.rt='gastada';localStorage.setItem(k,JSON.stringify(c))})()"); await pulsa('[data-a=subir]'); await hasta(async () => (await texto()).includes('Entra otra vez'), 'vencida'); await foto('vencida'); dice('una sesión vencida conserva la partida', (await ver()).s.caja === s.caja);
  await escribe('clave', 'clave-de-prueba'); await pulsa('[type=submit]'); await hasta(async () => (await texto()).includes('guardado en tu cuenta'), 'volver a entrar');
  await pulsa('[data-a=sal]'); await hasta(() => js("!Nube.correo()&&verJuego().vista==='menu'"), 'salir'); dice('cerrar sesión quita la partida de este equipo y queda en la cuenta', !(await js("localStorage.getItem('mi-colmadito-rd')")) && fila().s.caja === s.caja);

  await nueva(); await pulsa('[data-a="abre:pausa"]'); await pulsa('[data-a=salir]'); await pulsa('[data-a=cuenta]'); await pulsa('[data-a="modo:entrar"]'); await llena('yo@ejemplo.test', 'clave-de-prueba'); await hasta(async () => (await ver()).vista === 'dos', 'partida de invitado'); dice('entrar con otra partida en el equipo pregunta', fila().s.caja === s.caja);
  await pulsa('[data-a="elegir:nube"]'); await hasta(() => js("!!document.querySelector('[data-a=continuar]')"), 'traer'); await pulsa('[data-a=continuar]'); dice('elegir la de la cuenta la trae', (await ver()).s.caja === s.caja);
  Object.values(N.filas)[0].datos = '{"v":99}'; Object.values(N.filas)[0].version++; await ir(1); await pulsa('[data-a=continuar]'); await compra('pan'); await aPausa(); await pulsa('[data-a=subir]'); await espera(300); dice('una partida que no entiende no se pisa ni dice que guardó', Object.values(N.filas)[0].datos === '{"v":99}' && !(await avisos()).includes('Guardado en') && (await texto()).includes('versión más nueva'));
  await pulsa('[data-a="modo:borrar"]'); await foto('borrar'); s = (await ver()).s; await pulsa('[data-a=borraCuenta]'); await hasta(() => !Object.keys(N.gente).length, 'borrar'); await espera(100); dice('borrar la cuenta deja la partida en el equipo', !Object.keys(N.filas).length && !(await js('Nube.correo()')) && (await ver()).s.caja === s.caja);
  // recuperar la contraseña desde el correo y cambiarla estando dentro
  await ir(1); await pulsa('[data-a=cuenta]'); await llena('ella@ejemplo.test', 'clave-olvidada'); await hasta(() => fila(), 'segunda cuenta'); s = fila().s; await pulsa('[data-a=sal]'); await hasta(() => js("!Nube.correo()"), 'salir');
  await pulsa('[data-a=cuenta]'); await pulsa('[data-a="modo:entrar"]'); await escribe('correo', 'ella@ejemplo.test'); await pulsa('[data-a="modo:olvide"]'); await foto('olvide'); await pulsa('[type=submit]'); await hasta(async () => (await texto()).includes('te llegará un enlace'), 'pedir enlace'); await foto('olvide_enviado');
  dice('el enlace vuelve a este mismo juego', N.correos.length === 1 && N.correos[0].a === 'ella@ejemplo.test' && N.correos[0].vuelve === `http://127.0.0.1:${puerto}/`);
  await escribe('correo', 'nadie@ejemplo.test'); await pulsa('[type=submit]'); await espera(250); dice('no revela si un correo tiene cuenta', (await texto()).includes('te llegará un enlace') && N.correos.length === 1);
  await ir(2); await js('localStorage.clear()');
  const d = da(N.gente['ella@ejemplo.test']), enlace = async h => { await cdp('Page.navigate', { url: 'about:blank' }); await espera(200); await cdp('Page.navigate', { url: `http://localhost:${puerto}/#${h}` }); await hasta(() => js("document.readyState==='complete'&&!!window.verJuego"), 'enlace'); };
  await enlace('error=access_denied&error_code=otp_expired&error_description=x'); await hasta(async () => (await texto()).includes('venció'), 'enlace vencido'); await foto('enlace_vencido'); dice('un enlace vencido lo explica y deja pedir otro', !(await js('location.hash')));
  await enlace(`access_token=${d.access_token}&refresh_token=${d.refresh_token}&expires_in=3600&token_type=bearer&type=recovery`); await hasta(async () => (await texto()).includes('Nueva contraseña'), 'nueva clave'); await foto('nueva_clave'); dice('el enlace no deja la llave en la dirección', !(await js('location.hash')));
  await escribe('clave', 'clave-recuperada'); await pulsa('[type=submit]'); await hasta(() => js("!!localStorage.getItem('mi-colmadito-rd')"), 'traer al recuperar'); await espera(150); dice('la contraseña nueva queda puesta y trae la partida', N.gente['ella@ejemplo.test'].clave === 'clave-recuperada' && JSON.parse(await js("localStorage.getItem('mi-colmadito-rd')")).caja === s.caja);
  if ((await ver()).vista === 'menu') await pulsa('[data-a=cuenta]'); await foto('cuenta_dentro'); await pulsa('[data-a="modo:clave"]'); await escribe('clave', 'clave-cambiada-2'); await pulsa('[type=submit]'); await hasta(() => N.gente['ella@ejemplo.test'].clave === 'clave-cambiada-2', 'cambiar dentro'); dice('estando dentro también se puede cambiar', true);
  dice('la contraseña no queda guardada en el equipo', !(await js('JSON.stringify(localStorage)')).includes('clave-')); dice('todas las llamadas llevan la clave pública', !N.mal.length);
  fin();
})().catch(e => { fallas++; console.log('FALLA', e.message); fin(); });
function fin() { console.log('errores del navegador:', errores.length ? errores : 'ninguno'); console.log(fallas ? fallas + ' FALLAS' : 'TODO BIEN'); if (ws) cdp('Browser.close').catch(() => {}); setTimeout(() => { try { edge.kill(); } catch {} setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} process.exit(fallas ? 1 : 0); }, 500); }, 600); }