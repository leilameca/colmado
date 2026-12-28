# Mi Colmadito RD

Juego web isométrico de atención y administración de un colmado de barrio dominicano.
Gratis, sin anuncios ni compras. Dirección: Leilany Morán.

## Jugar

Abre `juego/index.html` en el navegador. No hay que instalar ni compilar nada.
La partida se guarda sola en ese navegador. La cuenta es opcional y sirve para seguir en otro equipo.

Con Node.js también puedes usar `node servidor-local.js` y entrar a http://127.0.0.1:5180.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `juego/` | El juego. El balance está en `js/datos.js` y las reglas en `js/reglas.js` |
| `juego/pruebas/` | `pruebas.html` revisa las reglas; `jugar.js` juega partidas completas y `cuentas.js` prueba las cuentas en Edge (Windows) |
| `nube/` | Pasos y base de datos para activar las cuentas con Supabase |
| `arte/` | Láminas de la dirección artística |
| `prototipo/` | Pantallas de referencia para computadora y celular |
| `.claude/` | Guías de desarrollo de terceros; su licencia está en `.claude/licenses/` |

El arte y la música son originales, hechos con código.
