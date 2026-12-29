# Proyecto: Mi Colmadito RD

Juego web isométrico 2.5D de atención y administración de un colmado. Dirección y aprobación: Leilany Morán.
Documento base: `Mi_Colmadito_RD_GDD.md` (en Descargas de la PC de Leilany; no está en el repositorio). Responder en español.

## Reglas vigentes

- Fase actual: C, desarrollo. Leilany lo autorizó el 2026-12-28 ("olvida figma inicia el desarrollo").
- Repositorio autorizado: https://github.com/leilameca/colmado (público).
- Sin permiso expreso de Leilany: no crear otros repositorios, publicar, desplegar, contratar servicios
  ni agregar dependencias. Leilany pidió las cuentas opcionales el 2026-12-28; se eligió Supabase y Vercel ya publica.
- 100 % gratuito: sin anuncios, compras, monedas premium ni bloqueos por pago.
- Alcance: el MVP del GDD, más lo que Leilany adelanta expresamente (delivery, lluvia y cuentas).
- Arte original, humor respetuoso; la confianza de pago nunca se liga al aspecto de un personaje.
- Dirección artística aprobada: `Direccion_Artistica_v1.md` y `arte/`. Pantallas de referencia: `prototipo/`.

## El juego (`juego/`)

- HTML, CSS y JS sin dependencias ni compilación (el GDD sugería Phaser, TypeScript y Vite).
- `js/datos.js` balance y textos de clientes; `js/reglas.js` economía, sin pantalla; `js/guardado.js`;
  `js/arte.js` dibujos; `js/escena.js` local y clientes; `js/juego.js` interfaz y reloj.
- `s.lugar` guarda qué producto ocupa cada sitio (orden de `LUGARES`). Todo campo nuevo del guardado se rellena en
  `Reglas.completa`: ya hay partidas de jugadores publicadas y no se pueden perder.
- Toda venta pasa por `Reglas.vender` con su número `tx`; no tocar caja ni inventario fuera de `reglas.js`.
- Probar reglas: abrir `juego/pruebas/pruebas.html`. Jugar partidas reales: `node servidor-local.js` y
  `node juego/pruebas/jugar.js 1440x900 2 CARPETA` (celular: `390x844 ... movil`).
- `js/historias.js` capítulos de los vecinos; `DECORA` y `ENVIO` (en `datos.js`) decoración y delivery.
- Dos pedidos a la vez: `act` es el del mostrador y `env` el de delivery; `cur()` da el que se ve en pantalla.
- `js/nube.js` cuenta opcional y copia de la partida (`nube/supabase.sql`); `js/cuenta-config.js` vacío = sin cuentas. El guardado
  del equipo manda y ante dos avances distintos se pregunta. Solo la clave pública va en el código. Probar: `node juego/pruebas/cuentas.js 1440x900 CARPETA 5181`.
- `s.historial` guarda 30 días; `Reglas.semana` arma el resumen de lunes a domingo. Los días viejos solo traen ventas, neto y caja.
- `js/habla.js` vuelve frase el pedido (se apaga en Ajustes); un producto o cliente nuevo necesita su texto ahí. Los deliverys siguen con lista.
- `s.precio` guarda solo los precios cambiados; usar siempre `Reglas.precio(s, id)` y `Reglas.total(s, items)`, nunca `PRODUCTOS[id].venta`. Se cambian con el colmado cerrado. Balance en `PRECIOS`.
- «Olvidé mi contraseña» está hecho, pero apagado (`correo: false`) hasta que Leilany conecte un correo (SMTP): pasos en `nube/LEEME.md`.
- Productos y clientes nuevos van al final de `PRODUCTOS` y `LUGARES`.
- El barrio (motores, dominó, perro, lluvia) está en `Escena.vida` y `Escena.clima`. No cambia cuentas.

## Ideas (de las diez propuestas el 2026-12-28)

- Hechas: cámara del celular (1), meta del día (3), vecinos con historia (4), decorar (6), más clientes y productos (7), barrio vivo con lluvia (8), resumen semanal (9) y delivery (10), pedidos hablados (2) y precios del jugador (5). Las diez están hechas.
- Leilany pidió la 6, la 8 y la 10 el 2026-12-28: con eso adelantó el delivery y la lluvia, que el GDD dejaba para después.

## Skills del proyecto (`.claude/skills/`)

- Para elegir la skill adecuada: `router`. Las de Godot, Unity, Unreal, Roblox,
  otros motores y `steam-publish` que menciona no están instaladas a propósito.
- Arte y pantallas: `create-game-assets`, `game-visuals`, `game-ui-ux`.
- Niveles, ritmo y progresión: `level-design`. Sus ejemplos son de Godot.
- `phaser-core` cubre Phaser 4 y 3.90, solo si algún día se cambia de motor.
- Probar el juego en el navegador: `web-game-playtest`.

Orígenes: https://github.com/gamedev-skills/awesome-gamedev-agent-skills y
https://github.com/emalorenzo/three-agent-skills (copiadas el 2026-12-28).
