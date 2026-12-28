// Datos públicos del proyecto de Supabase. Vacío = el juego funciona sin cuentas.
// Aquí va solo la clave pública (sb_publishable_…). La secreta (sb_secret_…) nunca se escribe en el juego.
// correo: true solo cuando Supabase pueda enviar correos a cualquiera (SMTP propio); activa «Olvidé mi contraseña».
const NUBE = { url: '', clave: '', correo: false };