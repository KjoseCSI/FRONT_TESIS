import type { ResultadosResponse } from './api';

export type RootStackParamList = {
  Home: undefined;
  Results: {
    imageUri: string;
    naturalWidth: number;
    naturalHeight: number;
    resultados: ResultadosResponse;
    caras: number;
    bandejas: number;
    /** Respuestas crudas de la 1.ª y 2.ª GET (solo depuración). */
    firstResponseDebug?: unknown;
    secondResponseDebug?: unknown;
  };
};
