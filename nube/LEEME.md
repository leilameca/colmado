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
- «Olvidé mi contraseña» necesita un servicio de correo propio (SMTP); ver abajo.
- El plan gratis pausa el proyecto tras una semana sin uso. El juego sigue guardando en el equipo y sube al volver.

Se guarda el correo, la contraseña (cifrada por Supabase) y la partida. Nada más.

## Encender «Olvidé mi contraseña»

El juego ya trae las pantallas. Falta quién envíe el correo:

1. Ten listo un correo que pueda enviar por SMTP: servidor, puerto, usuario, contraseña y dirección remitente.
2. En Supabase, dentro de **Authentication**, activa **Custom SMTP** y escribe esos datos. La contraseña del correo se
   escribe solo ahí: nunca en el juego ni en este repositorio.
3. En la configuración de direcciones (**URL Configuration**), pon la dirección del juego como **Site URL** y agrégala en **Redirect URLs**.
4. Pon `correo: true` en `juego/js/cuenta-config.js` y publica.
5. Pide un enlace con una cuenta propia y comprueba que llega y que deja entrar con la contraseña nueva.
