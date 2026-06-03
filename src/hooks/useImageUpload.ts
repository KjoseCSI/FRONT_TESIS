import { useCallback, useRef, useState } from 'react';

import type { PickedImage } from '../components/ImagePickerComponent';
import { subirImagen, type ResultadosDobleConsulta } from '../services/ApiService';
import type { ResultadosResponse } from '../types/api';

import { usePolling } from './usePolling';

export type UploadPollResult = {
  resultados: ResultadosResponse;
  firstResponse: unknown;
  secondResponse: unknown;
};

export function useImageUpload() {
  const { pollForResults } = usePolling();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstResponse, setFirstResponse] = useState<unknown>(null);
  const [secondResponse, setSecondResponse] = useState<unknown>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    console.log('[useImageUpload] cancel');
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const uploadAndPoll = useCallback(
    async (picked: PickedImage): Promise<UploadPollResult | null> => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;

      setLoading(true);
      setError(null);
      setFirstResponse(null);
      setSecondResponse(null);

      console.log('[useImageUpload] uploadAndPoll: inicio (subida + 2× GET resultados)');

      try {
        const upload = await subirImagen(picked.uri, {
          mimeType: picked.mimeType,
          fileName: picked.fileName,
          signal: ac.signal,
        });

        console.log('[useImageUpload] subida OK, imagen_id=', upload.id, '→ doble consulta');

        const bundle: ResultadosDobleConsulta = await pollForResults(
          upload.id,
          ac.signal
        );

        setFirstResponse(bundle.firstResponse);
        setSecondResponse(bundle.secondResponse);

        console.log(
          '[useImageUpload] firstResponse guardado en estado:\n',
          JSON.stringify(bundle.firstResponse, null, 2)
        );
        console.log(
          '[useImageUpload] secondResponse guardado en estado:\n',
          JSON.stringify(bundle.secondResponse, null, 2)
        );

        return {
          resultados: bundle.resultados,
          firstResponse: bundle.firstResponse,
          secondResponse: bundle.secondResponse,
        };
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.error('[useImageUpload] error en subida o consultas', e);
        if (msg !== 'Solicitud cancelada') {
          setError(msg);
        }
        return null;
      } finally {
        setLoading(false);
        abortRef.current = null;
        console.log('[useImageUpload] uploadAndPoll end');
      }
    },
    [pollForResults]
  );

  return {
    uploadAndPoll,
    loading,
    error,
    firstResponse,
    secondResponse,
    cancel,
    clearError,
    setError,
  };
}
