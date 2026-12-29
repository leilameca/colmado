// Juega partidas reales en Edge sin ventana, con clics de verdad. Sin dependencias.
// Uso (con el servidor local encendido): node jugar.js ANCHOxALTO DIAS CARPETA [movil] [velocidad] [semilla]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [tam, dias, carpeta, movil, vel = 5, semilla = 7, extra] = process.argv.slice(2), [W, H] = tam.split('x').map(Number), esMovil = movil === 'movil';
fs.mkdirSync(carpeta, { recursive: true });
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'colmadito-'));
const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', ['--headless=new', '--no-first-run', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
const errores = [], notas = []; let n = 0, ws; const pend = new Map();
const cdp = (method, params = {}) => new Promise((ok, mal) => { const id = ++n; pend.set(id, [ok, mal]); ws.send(JSON.stringify({ id, method, params })); });
const js = async e => { const r = await cdp('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error(e + ': ' + r.exceptionDetails.exception?.description); return r.result.value; };
const ver = () => js('verJuego()');
async function foto(nombre) { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(carpeta, nombre + '.png'), Buffer.from(r.data, 'base64')); }
async function toque(x, y) {
  if (esMovil) { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
}
// Pulsa el centro visible; si algo lo tapa, es un fallo del juego y se anota.
async function pulsa(sel) {
  const p = await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;if(e.disabled)return{off:1};e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,w:b.width,h:b.height,ok:!!t&&(e===t||e.contains(t))}})()`);
  if (!p) throw Error('No existe ' + sel); if (p.off) throw Error('Desactivado ' + sel);
  if (!p.ok) { notas.push('TAPADO ' + sel); throw Error('Tapado ' + sel); }
  await toque(p.x, p.y); await espera(25);
}
async function aTiempo(f, ms = 60000) { const t = Date.now(); while (Date.now() - t < ms) { const v = await f(); if (v) return v; await espera(40); } await foto('atasco'); throw Error('Atascado: ' + JSON.stringify({ ...(await ver()), s: undefined })); }
async function chequea(nombre) { // tamaños, texto cortado y desbordes en la pantalla actual
  const r = await js(`(()=>{const m=[];for(const e of document.querySelectorAll('button,input')){const b=e.getBoundingClientRect();if(b.width&&(b.height<43.5||b.width<43.5)&&e.type!=='checkbox')m.push((e.dataset.a||e.id)+' '+Math.round(b.width)+'x'+Math.round(b.height));}const p=document.getElementById('panel');if(p.scrollWidth>p.clientWidth+1)m.push('panel desborda '+p.scrollWidth+'>'+p.clientWidth);const b=p.getBoundingClientRect();if(b.top<-1||b.left<-1||b.right>innerWidth+1||b.bottom>innerHeight+1)m.push('panel fuera');for(const e of p.querySelectorAll('button,span,b,h2')){if(e.scrollWidth>e.clientWidth+2&&e.clientWidth)m.push('corta: '+e.textContent.slice(0,30));}const h=document.getElementById('hud');if(!h.hidden&&(h.scrollWidth>h.clientWidth+1||h.getBoundingClientRect().right>innerWidth))m.push('hud desborda');return m})()`);
  if (r.length) notas.push(nombre + ': ' + [...new Set(r)].join(' | '));
}
const vistas = new Set();
async function mira(nombre) { if (vistas.has(nombre)) return; vistas.add(nombre); await espera(60); await chequea(nombre); await foto(String(vistas.size).padStart(2, '0') + '_' + nombre); }

let llamadas = 0, lluvia = 0, dobles = 0, cuentos = 0, seguidos = 0, fuera = 0, escenaClics = 0, puertas = 0, escritas = 0;
async function atiende() { // resuelve el estado actual del mostrador con lo que ve un jugador
  const v = await ver(), a = v.act; if (await js('Reglas.llueve(verJuego().s)')) { lluvia++; if (!vistas.has('lluvia')) { await espera(300); await mira('lluvia'); } }
  if (v.vista === 'llamada') { await mira('llamada'); llamadas++; return pulsa('[data-a=acepta]'); }
  if (v.ll?.est === 'suena') { await mira('suena'); return pulsa('[data-a=contestar]'); }
  if (!a) return; if (v.otro) dobles++;
  if (v.env && !a.envio && a.pac > .4) { await mira('delivery_espera'); return pulsa('[data-a="verEnvio:1"]'); }
  if (a.envio && v.otro && !a.pesa && a.pac > .6 && dobles % 7 === 3) { await mira('dos_pedidos'); await pulsa('[data-a="verEnvio"]'); return; }
  if (a.etapa === 'lista') { await mira('envio_listo'); await pulsa('[data-a=mandar]'); await espera(120); return mira('wandy_sale'); }
  const f = v.s.fiados[a.k];
  if (a.etapa === 'historia') { cuentos++; await mira('historia'); return pulsa(await js(`document.querySelector('[data-a="decide:0"]').disabled`) ? '[data-a="decide:1"]' : '[data-a="decide:0"]'); }
  if (a.etapa === 'abono') { await mira('abono'); return pulsa('[data-a=abono]'); }
  if (a.etapa === 'busca') {
    if (a.pesa) {
      const pide = a.items.find(i => i.id === a.pesa.id).q; await mira(['arroz', 'habichuelas', 'azucar', 'queso'].includes(a.pesa.id) ? 'pesa' : 'cuenta');
      if (pide > 1 && ++escritas % 2) { await js(`(()=>{const c=document.getElementById('cant');c.focus();c.select()})()`); await cdp('Input.insertText', { text: String(pide) }); await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); return espera(25); }
      while ((await ver()).act?.pesa?.lb < pide) await pulsa('[data-a="libra:1"]');
      return pulsa('[data-a=pesaSi]');
    }
    const i = a.items.find(x => x.h < x.q && !x.b); await mira('pedido');
    if (!i) { const c = await js(`(()=>{if(innerWidth>799)return null;const b=document.getElementById('dep').getBoundingClientRect(),p=document.getElementById('panel').getBoundingClientRect().top;return b.left>-8&&b.right<innerWidth+8&&b.top+b.height*.45<p&&b.top>40})()`); if (c !== null) c ? seguidos++ : fuera++;
      const f = a.items.some(x => x.b && ['agua', 'refresco', 'leche'].includes(x.id)); if (await js(`document.getElementById('puerta_abierta').style.display===''`)) { puertas++; await mira('nevera_abierta'); } else if (!f) await mira('buscando'); return espera(20); }
    if (i.hay < i.q) { await mira('falta'); const o = await js(`document.querySelector('.fila.falta .bot').dataset.a`); return pulsa(`[data-a="${o}"]`); }
    // primero intenta en el propio local; si no se ve, usa la lista
    const enEscena = await js(`(()=>{const e=document.querySelector('#fondo [data-p="${i.id}"]');if(!e)return null;const b=e.getBoundingClientRect();for(const [u,w] of [[.5,.5],[.3,.5],[.7,.5],[.5,.7]]){const x=b.x+b.width*u,y=b.y+b.height*w,t=document.elementFromPoint(x,y);if(t&&t.closest('[data-p]')===e)return{x,y}}return null})()`);
    if (enEscena) { escenaClics++; await toque(enEscena.x, enEscena.y); return espera(25); }
    if (!await js(`!!document.querySelector('[data-a="toma:${i.id}"]')`)) await pulsa('[data-a=lista]');
    await mira('lista'); return pulsa(`[data-a="toma:${i.id}"]`);
  }
  if (a.etapa === 'paga') {
    let dev = a.paga - a.total - await js(`[...document.querySelectorAll('.moneda')].reduce((s,e)=>s+(+e.dataset.a.split(':')[1])*(+(e.querySelector('i')?.textContent||0)),0)`);
    await mira('cobro');
    if (dev && !vistas.has('devuelta_mal')) { for (let k = 0; k < 2; k++) await pulsa(`[data-a="moneda:${Math.max(...await js(`[...document.querySelectorAll('.moneda')].map(e=>+e.dataset.a.split(':')[1])`))}"]`); await mira('devuelta_mal'); if (!await js(`document.querySelector('[data-a=cobrar]').disabled`)) throw Error('Cobra con devuelta incorrecta'); return pulsa('[data-a=borrar]'); }
    const ms = (await js(`[...document.querySelectorAll('.moneda')].map(e=>+e.dataset.a.split(':')[1])`)).sort((x, y) => y - x);
    for (const m of ms) while (dev >= m) { await pulsa(`[data-a="moneda:${m}"]`); dev -= m; }
    return pulsa('[data-a=cobrar]');
  }
  if (a.etapa === 'fiado') { await mira('fiado'); if (await js(`!!document.querySelector('[data-a=parte]')`) && f.conf < 80) return pulsa('[data-a=parte]'); return pulsa(f.conf > 60 ? '[data-a=fiar]' : '[data-a=nofiar]'); }
  if (a.etapa === 'parte') { await mira('parte'); return pulsa('[data-a=confirmaParte]'); }
}
(async () => {
  const puerto = await aTiempo0(() => { try { return fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { return 0; } });
  const t = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find(x => x.type === 'page');
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, mal] = pend.get(m.id); pend.delete(m.id); m.error ? mal(Error(m.error.message)) : ok(m.result); } else if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push(m.params.entry.text + ' ' + m.params.entry.url); };
  for (const d of ['Runtime', 'Page', 'Log']) await cdp(d + '.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: esMovil });
  if (esMovil) await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*${vel}));}` }); // acelera el reloj, no las reglas
  await cdp('Page.navigate', { url: 'http://127.0.0.1:5180/?semilla=' + semilla }); await aTiempo(() => js(`document.readyState==='complete'&&!!window.verJuego`));
  await mira('menu'); await pulsa('[data-a=crear]'); await mira('crear'); await pulsa('[data-a="avatar:dueno"]'); await pulsa('[data-a="tono:piel,3"]'); await pulsa('[data-a="tono:camisa,2"]'); await mira('crear_elegido');
  await pulsa('[data-a=empezar]'); await mira('manana');
  for (let d = 1; d <= +dias; d++) {
    if (d > 1) {
      await pulsa('[data-a="abre:suplidores"]'); await mira('suplidores');
      for (const id of await js(`Reglas.porReponer(verJuego().s)`)) if (!await js(`document.querySelector('[data-a="comprar:${id},1"]').disabled`)) await pulsa(`[data-a="comprar:${id},1"]`);
      await pulsa('#panel .x'); await mira('manana_dia2');
    }
    await pulsa('[data-a=abrir]');
    for (let vuelta = 0; ; vuelta++) {
      const v = await aTiempo(async () => { const v = await ver(); return v.act || v.ll?.est === 'suena' || v.vista === 'cierre' ? v : 0; });
      if (v.vista === 'cierre') break;
      if (d === 1 && v.s.plan.hechas === 3 && !vistas.has('inventario')) {
        await pulsa('[data-a="abre:inventario"]'); await mira('inventario'); await pulsa('[data-a="abre:fiados"]'); await mira('fiados'); await pulsa('[data-a="historia:jose"]'); await mira('historial');
        await pulsa('[data-a="abre:finanzas"]'); await mira('finanzas'); await pulsa('[data-a="abre:mejoras"]'); await mira('mejoras'); await pulsa('[data-a="elige:estante"]'); await pulsa('[data-a=mejorar]'); await mira('mejora_hecha');
        const m0 = (await ver()).s.minuto; await espera(500); if ((await ver()).s.minuto !== m0) throw Error('El tiempo corre en los paneles');
        await pulsa('#panel .x'); await pulsa('[data-a="abre:pausa"]'); await mira('pausa'); await pulsa('[data-a="abre:ajustes"]'); await mira('ajustes'); await pulsa('#panel .x'); await pulsa('[data-a=cierra]'); await mira('local_con_estante'); continue;
      }
      if (await js(`Reglas.sinLuz(verJuego().s)`)) await mira('apagon');
      if (v.s.minuto > 1190) await mira('noche');
      await atiende().catch(async e => { if (/No existe|Desactivado/.test(e.message)) return espera(60); await foto('error'); throw e; }); // el cliente pudo irse entre medio
    }
    await mira('cierre'); await mira('cierre' + d); const s = (await ver()).s;
    if (!await js(`Reglas.valido(verJuego().s)`)) throw Error('Las cuentas no cuadran');
    console.log(`día ${d}: atendidos ${s.hoy.atendidos}, idos ${s.hoy.idos} (${s.hoy.cansados} cansados), meta ${s.meta.t} ${s.meta.ok ? "cumplida" : "no"}, ventas ${s.hoy.ventas}, fiado ${s.hoy.fiado}, abonos ${s.hoy.abonos}, delivery ${s.hoy.viajes} (RD$${s.hoy.envios}), pérdidas ${s.hoy.perdidas}, caja ${s.caja}, rep ${s.rep}`);
    if (d === 1) { // recarga y compara
      await cdp('Page.reload'); await espera(700); await aTiempo(() => js(`!!document.querySelector('[data-a=continuar]')`)); await mira('menu_continuar'); await pulsa('[data-a=continuar]');
      const b = (await ver()).s; if (JSON.stringify(b) !== JSON.stringify(s)) throw Error('La recarga cambió la partida'); console.log('recarga: idéntica');
    }
    if (d < +dias) { await pulsa('[data-a=siguiente]'); }
  }
  if (!process.env.SIN_ORDEN) await ordenar(); if (extra) await dificiles();
  if (esMovil && H > W) console.log(`cámara: se le ve ${seguidos} de ${seguidos + fuera} veces`); console.log('historias:', cuentos, '· llamadas:', llamadas, '· turnos con dos pedidos:', dobles, '· lluvia:', lluvia ? 'sí' : 'no');
  console.log('nevera abierta vista:', puertas, '· cantidades escritas:', Math.ceil(escritas / 2));
  console.log('toques en productos del local:', escenaClics); fin(0);
})().catch(e => { console.log('FALLA', e.message); fin(1); });
async function ordenar() { // cambia productos de lugar, llena el estante nuevo y abre una partida vieja
  await pulsa('[data-a=siguiente]'); await pulsa('[data-a="abre:inventario"]'); await pulsa('[data-a="abre:ordenar"]'); await mira('ordenar');
  await pulsa('[data-a="mueve:arroz"]'); await mira('ordenar_marcado'); await pulsa('[data-a="mueve:cafe"]');
  const l = (await ver()).s.lugar; console.log('ordenar:', l[2] === 'arroz' && l[7] === 'cafe' ? 'cambia y se guarda' : 'FALLA');
  await mira('ordenado');
  await pulsa('[data-a="abre:mejoras"]'); await pulsa('[data-a="abre:decorar"]'); await mira('decorar'); const c0 = (await ver()).s.caja; let gasto = 0;
  for (const [d, p] of [['pared,coral', 300], ['extra,banderitas', 150], ['extra,matas', 200], ['extra,radio', 450], ['letrero,rojo', 250], ['piso,marino', 500]]) {
    await pulsa(`[data-a="deco:${d}"]`); await mira('decorar_prueba'); if ((await ver()).s.caja !== c0 - gasto) throw Error('Probar cobra'); if (await js(`document.querySelector('[data-a=compraDeco]').disabled`)) continue; await pulsa('[data-a=compraDeco]'); gasto += p;
  }
  await espera(1200); await mira('decorado'); const dc = (await ver()).s; console.log('decorar:', dc.caja === c0 - gasto && dc.deco.pared === 'coral' && await js('Reglas.valido(verJuego().s)') ? 'cobra bien, RD$' + gasto : 'FALLA');
  for (const id of ['cafe', 'espaguetis', 'jabon', 'papitas']) { await pulsa('[data-a="abre:suplidores"]'); if (!await js(`document.querySelector('[data-a="comprar:${id},1"]').disabled`)) await pulsa(`[data-a="comprar:${id},1"]`); }
  await pulsa('#panel .x'); await espera(1200); await mira('vista_general'); await espera(2200); await mira('estante_nuevo_lleno'); console.log('unidades en el estante nuevo:', await js(`document.querySelectorAll('#Estante_nuevo [data-p]').length`));
  const s = (await ver()).s; await pulsa('[data-a="abre:pausa"]'); await pulsa('[data-a=salir]');
  await js(`(()=>{const k='mi-colmadito-rd',d=JSON.parse(localStorage.getItem(k));for(const x of ['lugar','vecinos','meta','deco','precio'])delete d[x];delete d.plan.llamadas;delete d.plan.lluvia;for(const i of ['queso','hielo','sazon','mentas'])delete d.inv[i];for(const k of ['kelvin','lucia','erik'])delete d.fiados[k];delete d.hoy.envios;delete d.hoy.viajes;for(const x of ['premio','cansados','cuento','unid','din','gente'])delete d.hoy[x];localStorage.setItem(k,JSON.stringify(d))})()`); await cdp('Page.reload'); await espera(500);
  await aTiempo(() => js(`!!document.querySelector('[data-a=continuar]')`)); await pulsa('[data-a=continuar]'); const v = (await ver()).s;
  console.log('partida vieja:', v.caja === s.caja && v.dia === s.dia && ['arroz', 'cafe', 'agua', 'jabon'].every(i => v.inv[i].q === s.inv[i].q) && v.inv.queso.q === 6 ? 'conserva todo' : 'FALLA'); await pulsa('[data-a=abrir]');
  for (;;) { const w = await aTiempo(async () => { const w = await ver(); return w.act || w.ll?.est === 'suena' || w.vista === 'cierre' ? w : 0; }); if (w.vista === 'cierre') break; await atiende().catch(e => { if (!/No existe|Desactivado/.test(e.message)) throw e; }); }
  if (!await js('Reglas.valido(verJuego().s)')) throw Error('Las cuentas no cuadran');
}
async function dificiles() {
  // mantener Enter pulsado cuenta una sola vez
  await pulsa('[data-a=siguiente]'); await pulsa('[data-a=abrir]');
  await aTiempo(async () => { const v = await ver(); if (v.act?.etapa === 'paga' && v.act.paga > v.act.total) return 1; await atiende().catch(() => {}); return 0; });
  await js(`document.querySelector('.moneda').focus()`); const llevas = () => js(`document.querySelector('.moneda i')?.textContent||'0'`), a0 = +await llevas();
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  for (let i = 0; i < 6; i++) await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', autoRepeat: true });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  const a1 = +await llevas(); console.log('Enter mantenido:', a1 - a0 === 1 ? 'cuenta una vez' : 'FALLA ' + (a1 - a0));
  // doble clic en cobrar no cobra dos veces
  await pulsa('[data-a=borrar]').catch(() => {}); const antes = (await ver()).s, t = (await ver()).act.total;
  let dev = (await ver()).act.paga - t; for (const m of (await js(`[...document.querySelectorAll('.moneda')].map(e=>+e.dataset.a.split(':')[1])`)).sort((x, y) => y - x)) while (dev >= m) { await pulsa(`[data-a="moneda:${m}"]`); dev -= m; }
  await js(`(()=>{const b=document.querySelector('[data-a=cobrar]');b.click();b.click()})()`); const d2 = (await ver()).s; console.log('doble cobro:', d2.caja - antes.caja === t && d2.tx === antes.tx + 1 ? 'una sola venta' : 'FALLA');
  // cliente que se cansa
  await aTiempo(async () => (await ver()).s.hoy.idos > 0, 60000); await foto('90_cansado'); const c = (await ver()).s; console.log('cliente impaciente: se va, inventario intacto', JSON.stringify(c.inv) === JSON.stringify(d2.inv), 'cuentas', await js(`Reglas.valido(verJuego().s)`));
  // salir a mitad del día, dañar el guardado y recuperar la copia
  await js(`document.querySelector('[data-a="abre:pausa"]').click()`); await pulsa('[data-a=salir]'); await js(`localStorage.setItem('mi-colmadito-rd','{roto')`); await cdp('Page.reload'); await espera(700);
  await aTiempo(() => js(`!!document.querySelector('[data-a=continuar]')`)); await foto('91_recuperado'); console.log('guardado roto:', (await js(`document.getElementById('panel').innerText.includes('copia anterior')`)) ? 'recupera la copia' : 'FALLA');
  // texto grande
  await pulsa('[data-a="abre:ajustes"]'); await pulsa('[data-j=grande]'); await pulsa('#panel .x'); await pulsa('[data-a=continuar]');
  for (const v of ['inventario', 'suplidores', 'fiados', 'finanzas', 'mejoras', 'decorar']) { await pulsa(`[data-a="abre:${v}"]`); await mira('grande_' + v); }
}
async function aTiempo0(f) { for (let i = 0; i < 200; i++) { const v = f(); if (v) return v; await espera(100); } throw Error('Edge no abrió'); }
function fin(c) { console.log('errores del navegador:', errores.length ? errores : 'ninguno'); console.log('avisos de pantalla:', notas.length ? '\n  ' + notas.join('\n  ') : 'ninguno'); if (ws) cdp('Browser.close').catch(() => {}); setTimeout(() => { try { edge.kill(); } catch {} setTimeout(() => { try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {} process.exit(c); }, 500); }, 600); }
