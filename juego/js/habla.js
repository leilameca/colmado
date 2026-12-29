// Pedidos hablados: convierte la lista del pedido en una frase del cliente. Solo texto; no toca cuentas.
const Habla = (() => {
  const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  // [singular con artículo, plural]
  const COSA = {
    arroz: ['una libra de arroz', 'libras de arroz'], habichuelas: ['una libra de habichuelas', 'libras de habichuelas'], azucar: ['una libra de azúcar', 'libras de azúcar'],
    huevo: ['un huevo', 'huevos'], aceite: ['un aceite', 'aceites'], salami: ['un salami', 'salamis'], platano: ['un plátano', 'plátanos'], refresco: ['un refresco', 'refrescos'],
    pan: ['un pan', 'panes'], leche: ['una leche', 'leches'], papitas: ['una funda de papitas', 'fundas de papitas'], cafe: ['un paquete de café', 'paquetes de café'],
    agua: ['una botella de agua', 'botellas de agua'], espaguetis: ['un paquete de espaguetis', 'paquetes de espaguetis'], jabon: ['un jabón', 'jabones'],
    queso: ['una libra de queso', 'libras de queso'], hielo: ['una funda de hielo', 'fundas de hielo'], sazon: ['un sobre de sazón', 'sobres de sazón'], mentas: ['una menta', 'mentas']
  };
  // A veces no dicen el nombre, sino para qué lo quieren. Cada pista sirve para un solo producto.
  const PISTA = { jabon: 'algo para lavar la ropa', cafe: 'lo de colar por la mañana', aceite: 'algo para freír los tostones', refresco: 'algo frío con gas', papitas: 'algo crujiente para picar', hielo: 'algo para enfriar la neverita' };
  const DICE = {
    milagros: ['«Mi amor, dame {p}, si eres tan amable».', '«Mi vida, búscame {p}».'], ramon: ['«Compadre, dame {p}, que ya va a empezar el juego».', '«Ponme {p} ahí».'],
    camila: ['«Rápido, porfa: {p}».', '«Me da {p}, que voy tarde».'], jose: ['«Pásame {p}, vecino».', '«¿Qué lo qué? Dame {p}».'],
    maritza: ['«Necesito {p}, por favor».', '«Hoy me llevo {p}».'], kelvin: ['«Dale, dame {p}, que dejé el motor prendido».', '«Dame {p}, rapidito».'],
    lucia: ['«Mi abuela dijo… {p}. ¡Creo que era eso!»', '«Me mandaron a buscar {p}».'], erik: ['«Hola, ¿me das… {p}, por favor?»', '«Yo quiero {p}. ¿Lo dije bien?»']
  };
  const cuanto = (id, q) => {
    const [una, varias] = COSA[id]; if (q === 1) return una;
    if (id === 'huevo' && q === 6) return 'media docena de huevos';
    if (q === 2 && ['huevo', 'platano', 'mentas'].includes(id)) return 'un par de ' + varias;
    return (NUM[q] || q) + ' ' + varias;
  };
  // m (la hora de la visita) fija las variantes: la frase no cambia al recargar ni al repintar.
  function partes(items, m, dia) {
    let pista = false;
    return items.map(i => { const usa = !pista && dia > 2 && i.q === 1 && PISTA[i.id] && (m * 7 + i.id.length * 13) % 10 < 4; if (usa) pista = true; return usa ? PISTA[i.id] : cuanto(i.id, i.q); });
  }
  const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  return {
    pedido: (k, items, m, dia) => DICE[k][m % DICE[k].length].replace('{p}', junta(partes(items, m, dia))),
    parte: (items, id, m, dia) => partes(items, m, dia)[items.findIndex(i => i.id === id)],
    COSA, PISTA, DICE
  };
})();
