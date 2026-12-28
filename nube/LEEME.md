# Cuentas opcionales con Supabase

El juego funciona sin esto. Las cuentas aparecen cuando `juego/js/cuenta-config.js` tiene la dirección y la clave pública.

1. En https://supabase.com crea un proyecto en el plan gratis.
2. En **SQL Editor**, pega y ejecuta `supabase.sql`.
3. En **Authentication**, dentro del proveedor **Email**, apaga la confirmación de correo. El correo incluido en
   Supabase solo escribe a miembros del equipo del proyecto, así que con ella encendida nadie más podría registrarse.
4. Copia la dirección del proyecto y la clave **publishable** (`sb_publishable_…`) en `juego/js/cuenta-config.js`.
   Esa clave es pública. La que empieza por `sb_secret_` nunca va en el juego ni en este repositorio.

Límites a tener presentes:

- Sin confirmación, el juego no comprueba que el correo sea de quien lo escribe.
- «Olvidé mi contraseña» necesita un servicio de correo propio (SMTP). Al tenerlo, pon `correo: true` y agrega la
  dirección del juego en las direcciones de regreso permitidas de **Authentication**.
- El plan gratis pausa el proyecto tras una semana sin uso. El juego sigue guardando en el equipo y sube al volver.

Se guarda el correo, la contraseña (cifrada por Supabase) y la partida. Nada más.