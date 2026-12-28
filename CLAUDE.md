# Proyecto: Mi Colmadito RD

Juego web isométrico 2.5D de atención y administración de un colmado. Dirección y aprobación: Leilany Morán.
Documento base: `Mi_Colmadito_RD_GDD.md` (en Descargas de la PC de Leilany; no está en el repositorio). Responder en español.

## Reglas vigentes

- Fase actual: C, desarrollo. Leilany lo autorizó el 2026-12-28 ("olvida figma inicia el desarrollo").
- Repositorio autorizado: https://github.com/leilameca/colmado (público).
- Sin permiso expreso de Leilany: no crear otros repositorios, publicar, desplegar, contratar servicios
  ni agregar dependencias. Plan futuro: Firebase o Supabase, y Vercel.
- 100 % gratuito: sin anuncios, compras, monedas premium ni bloqueos por pago.
- Alcance: solo el MVP del GDD.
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
## Ideas pendientes (de las diez propuestas el 2026-12-28)

Leilany aprobó la 1, la 3 y la 4 (cámara del celular, meta del día y vecinos con historia). Quedan pendientes, sin
aprobar todavía: pedidos hablados, precios puestos por el jugador, decorar el colmado, más clientes y productos,
ambiente del barrio con lluvia, resumen semanal y delivery (fase futura del GDD). Las historias están en `juego/js/historias.js`.

## Skills del proyecto (`.claude/skills/`)

- Para elegir la skill adecuada: `router`. Las de Godot, Unity, Unreal, Roblox,
  otros motores y `steam-publish` que menciona no están instaladas a propósito.
- Arte y pantallas: `create-game-assets`, `game-visuals`, `game-ui-ux`.
- Niveles, ritmo y progresión: `level-design`. Sus ejemplos son de Godot.
- `phaser-core` cubre Phaser 4 y 3.90, solo si algún día se cambia de motor.
- Probar el juego en el navegador: `web-game-playtest`.

Orígenes: https://github.com/gamedev-skills/awesome-gamedev-agent-skills y
https://github.com/emalorenzo/three-agent-skills (copiadas el 2026-12-28).
