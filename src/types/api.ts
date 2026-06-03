/** Respuesta de POST /subir-imagen/ */
export interface UploadResponse {
  id: number;
  mensaje: string;
}

/**
 * Detección normalizada para dibujar en pantalla.
 * `etiqueta` es opcional (viene del backend YOLO); no se usa para el conteo.
 */
export interface ObjetoDetectado {
  confianza: number;
  bbox: [number, number, number, number];
  etiqueta?: string;
}

/**
 * Resultado normalizado para navegación/UI.
 * `total_productos` siempre es `objetos.length` (no se usa total_suerox del backend).
 */
export interface ResultadosResponse {
  imagen_id: number;
  total_productos: number;
  objetos: ObjetoDetectado[];
}
