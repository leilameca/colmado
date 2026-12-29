// Guardado local con versión y copia de respaldo. La copia en la nube, opcional, está en nube.js.
const Guardado = (() => {
  const K = 'mi-colmadito-rd', KR = K + '-respaldo', KA = K + '-ajustes';
  const crudo = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const abre = x => { try { return Reglas.completa(JSON.parse(x)); } catch { return null; } };
  const base = { musica: 4, efectos: 7, tranquilo: false, hablados: true, calma: matchMedia('(prefers-reduced-motion: reduce)').matches, grande: false };
  const G = {
    alGuardar: null,
    crudo: () => crudo(K),
    lee(x) { const s = abre(x); return Reglas.valido(s) ? s : null; },
    guardar(s) {
      try {
        const antes = crudo(K), x = JSON.stringify(s); if (x === antes) return true;
        if (antes && Reglas.valido(abre(antes))) localStorage.setItem(KR, antes);
        localStorage.setItem(K, x); if (G.alGuardar) G.alGuardar(); return true;
      } catch { return false; }
    },
    poner(x) { try { localStorage.setItem(K, x); localStorage.setItem(KR, x); return true; } catch { return false; } }, // la que llega de la nube
    vacia() { try { localStorage.removeItem(K); localStorage.removeItem(KR); } catch { /* nada que quitar */ } },
    cargar() {
      const a = G.lee(crudo(K)); if (a) return { s: a };
      const b = G.lee(crudo(KR)); if (b) return { s: b, respaldo: true };
      return { s: null };
    },
    ajustes() { try { return { ...base, ...(JSON.parse(crudo(KA)) || {}) }; } catch { return { ...base }; } },
    guardarAjustes(a) { try { localStorage.setItem(KA, JSON.stringify(a)); } catch { /* sin espacio: se usan en esta sesión */ } }
  };
  return G;
})();