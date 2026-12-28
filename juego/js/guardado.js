// Guardado local con versión y copia de respaldo. Nada sale del equipo.
const Guardado = (() => {
  const K = 'mi-colmadito-rd', KR = K + '-respaldo', KA = K + '-ajustes';
  const lee = k => { try { const d = JSON.parse(localStorage.getItem(k)); return k === KA ? d : Reglas.completa(d); } catch { return null; } };
  const base = { musica: 4, efectos: 7, tranquilo: false, calma: matchMedia('(prefers-reduced-motion: reduce)').matches, grande: false };
  return {
    guardar(s) {
      try {
        const antes = localStorage.getItem(K);
        if (antes && Reglas.valido(lee(K))) localStorage.setItem(KR, antes);
        localStorage.setItem(K, JSON.stringify(s)); return true;
      } catch { return false; }
    },
    cargar() {
      const a = lee(K); if (Reglas.valido(a)) return { s: a };
      const b = lee(KR); if (Reglas.valido(b)) return { s: b, respaldo: true };
      return { s: null };
    },
    ajustes: () => ({ ...base, ...(lee(KA) || {}) }),
    guardarAjustes(a) { try { localStorage.setItem(KA, JSON.stringify(a)); } catch { /* sin espacio: se usan en esta sesión */ } }
  };
})();
