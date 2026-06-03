import { useCallback } from 'react';

import { consultarResultadosDosPeticiones } from '../services/ApiService';
import type { ResultadosDobleConsulta } from '../services/ApiService';

/**
 * Dos consultas GET a /resultados/{id}: inmediata y otra a los 5 s.
 * Sin `status`; el resultado final viene de la segunda respuesta.
 */
export function usePolling() {
  const pollForResults = useCallback(
    async (
      imagenId: number,
      signal?: AbortSignal
    ): Promise<ResultadosDobleConsulta> => {
      console.log('[usePolling] inicio flujo doble GET', { imagenId });
      const bundle = await consultarResultadosDosPeticiones(imagenId, signal);
      console.log(
        '[usePolling] primera respuesta (debug):\n',
        JSON.stringify(bundle.firstResponse, null, 2)
      );
      console.log(
        '[usePolling] segunda respuesta (debug):\n',
        JSON.stringify(bundle.secondResponse, null, 2)
      );
      console.log('[usePolling] polling completado', {
        total_productos: bundle.resultados.total_productos,
      });
      return bundle;
    },
    []
  );

  return { pollForResults };
}
