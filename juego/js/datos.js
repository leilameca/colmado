// Datos y balance. Todo lo ajustable del juego vive aquí.
const PRODUCTOS = {
  arroz:       { n: 'Arroz',       costo: 25, venta: 35,  uni: 'lb', granel: 1, lote: 25, ini: 40, cap: 80, alt: ['habichuelas', 'espaguetis'] },
  habichuelas: { n: 'Habichuelas', costo: 45, venta: 60,  uni: 'lb', granel: 1, lote: 20, ini: 20, cap: 60, alt: ['arroz'] },
  azucar:      { n: 'Azúcar',      costo: 25, venta: 35,  uni: 'lb', granel: 1, lote: 20, ini: 25, cap: 60, alt: ['cafe'] },
  huevo:       { n: 'Huevo',       costo: 7,  venta: 10,  uni: '',   lote: 30, ini: 30, cap: 90, alt: ['salami'] },
  aceite:      { n: 'Aceite',      costo: 50, venta: 65,  uni: '',   lote: 12, ini: 10, cap: 30, alt: [] },
  salami:      { n: 'Salami',      costo: 75, venta: 100, uni: '',   lote: 8,  ini: 8,  cap: 24, alt: ['huevo'] },
  platano:     { n: 'Plátano',     costo: 15, venta: 25,  uni: '',   lote: 20, ini: 18, cap: 50, alt: ['pan'] },
  refresco:    { n: 'Refresco',    costo: 22, venta: 30,  uni: '',   frio: 1, lote: 12, ini: 10, cap: 24, alt: ['agua'] },
  pan:         { n: 'Pan',         costo: 5,  venta: 8,   uni: '',   lote: 20, ini: 16, cap: 50, alt: ['platano'] },
  leche:       { n: 'Leche',       costo: 55, venta: 70,  uni: '',   frio: 1, dana: 1, lote: 8, ini: 6, cap: 16, alt: ['agua'] },
  papitas:     { n: 'Papitas',     costo: 17, venta: 25,  uni: '',   lote: 15, ini: 15, cap: 40, alt: ['pan'] },
  cafe:        { n: 'Café',        costo: 40, venta: 55,  uni: '',   lote: 12, ini: 10, cap: 30, alt: ['leche'] },
  agua:        { n: 'Agua',        costo: 10, venta: 15,  uni: '',   frio: 1, lote: 12, ini: 14, cap: 24, alt: ['refresco'] },
  espaguetis:  { n: 'Espaguetis',  costo: 30, venta: 45,  uni: '',   lote: 12, ini: 12, cap: 30, alt: ['arroz'] },
  jabon:       { n: 'Jabón',       costo: 30, venta: 45,  uni: '',   lote: 12, ini: 10, cap: 30, alt: [] }
};

// Lugares del local, en orden: 6 del estante, 4 del depósito, 2 del mostrador y 3 de la nevera.
const LUGARES = ['jabon', 'aceite', 'cafe', 'espaguetis', 'papitas', 'salami', 'platano', 'arroz', 'habichuelas', 'azucar', 'pan', 'huevo', 'refresco', 'agua', 'leche'];
const ZONAS = [['Estante', 0, 6], ['Depósito', 6, 10], ['Mostrador', 10, 12], ['Nevera', 12, 15]];

const CLIENTES = {
  milagros: { n: 'Doña Milagros', saldo: 450, conf: 95, fia: .35, max: 3, gusta: ['arroz', 'habichuelas', 'huevo', 'aceite', 'azucar', 'cafe', 'platano'],
    hola: ['«Mi amor, ¿tú me tienes eso?»', '«Buen día, mi vida. Mira lo que necesito».'], fiado: '«Apúntame eso ahí, que el quince te resuelvo».', gracias: '«¡Dios te lo pague!»', no: '«Ay, ¿y esa desconfianza?»' },
  ramon: { n: 'Don Ramón', saldo: 220, conf: 85, fia: .15, max: 3, gusta: ['refresco', 'papitas', 'agua', 'salami', 'pan', 'platano'],
    hola: ['«Dame algo pa’ ver el juego».', '«¡Hoy sí ganamos! Ponme esto».'], fiado: '«Apúntamelo, que si ganamos te pago doble».', gracias: '«¡Tamo’ en eso!»', no: '«Bueno, me quedo con hambre».' },
  camila: { n: 'Camila', saldo: 0, conf: 80, fia: 0, max: 2, presupuesto: 60, gusta: ['pan', 'papitas', 'refresco', 'agua', 'huevo', 'platano'],
    hola: ['«¿Qué me da con lo que tengo?»', '«Rápido, que entro a clase».'], fiado: '', gracias: '«¡Gracias, nos vemos!»', no: '' },
  jose: { n: 'El vecino José', saldo: 1250, conf: 35, fia: .55, max: 3, gusta: ['salami', 'refresco', 'platano', 'huevo', 'espaguetis', 'pan'],
    hola: ['«¿Qué lo qué? Dame esto ahí».', '«Hoy te pago, no te apures».'], fiado: '«Fíame eso ahí, que paso mañana».', gracias: '«¡Tú sí eres gente!»', no: '«Ta bien, yo resuelvo y vuelvo».' },
  maritza: { n: 'Maritza', saldo: 180, conf: 100, fia: .1, max: 4, gusta: ['jabon', 'arroz', 'leche', 'aceite', 'cafe', 'azucar', 'espaguetis'],
    hola: ['«Vine a hacer la comprita».', '«¿Me tienes todo esto?»'], fiado: '«Apúntame esto y te lo saldo ahorita».', gracias: '«Siempre bien atendida».', no: '«Ah, pues yo traigo el dinero luego».' }
};

const MEJORAS = {
  estante:  { n: 'Estante adicional', d: '40 % más de espacio para secos', precio: 1500, valor: 1000, rep: 0,  dia: 1 },
  nevera:   { n: 'Nevera mejorada',   d: 'El doble de fríos y aguanta más sin luz', precio: 3200, valor: 2200, rep: 60, dia: 2 },
  inversor: { n: 'Inversor',          d: 'Los apagones no dañan nada', precio: 4800, valor: 3400, rep: 65, dia: 3 }
};

const LOGROS = {
  venta: 'Mis primeros cuartos', fiado: 'Fíame ahí', inversor: 'Aquí no se va la luz', pelota: 'Noche de pelota'
};

const BALANCE = {
  version: 1, cajaInicial: 5000, repInicial: 70, abre: 420, cierra: 1260,
  minPorSeg: 2, minPorSegVacio: 12,      // reloj con cliente y sin cliente
  paciencia: 75, pacienciaTranquila: 200, // segundos
  gastoDia: 120, equipoInicial: 2500, quincenaCada: 5,
  aguanteNevera: 120, aguanteNevera2: 260, descuento: .12,
  billetes: [50, 100, 200, 500, 1000], monedas: [1, 5, 10, 25, 50, 100, 200, 500],
  nivel2: { patrimonio: 25000, rep: 80, mejoras: 2 },
  dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
};
