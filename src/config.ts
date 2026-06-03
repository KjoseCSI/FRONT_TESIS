/**
 * URL base del backend FastAPI (AWS).
 * Sobrescribir en `.env`: EXPO_PUBLIC_API_URL=http://tu-servidor:8000
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ??
  'http://18.119.120.50:8000';

/** Espera fija entre la 1.ª y la 2.ª GET a /resultados/{id} (flujo doble consulta). */
export const DOUBLE_POLL_GAP_MS = 5000;

/** @deprecated Flujo antiguo; conservado por si algún script lo importa. */
export const POLL_INTERVAL_MS = DOUBLE_POLL_GAP_MS;

/**
 * Tiempo máximo de espera legacy (ya no usado por el flujo de dos consultas).
 */
export const POLL_TIMEOUT_MS = 20000;
