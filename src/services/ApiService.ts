import { API_BASE_URL, DOUBLE_POLL_GAP_MS } from '../config';
import type { ObjetoDetectado, ResultadosResponse, UploadResponse } from '../types/api';

function log(...args: unknown[]) {
  console.log('[API]', ...args);
}

function logError(...args: unknown[]) {
  console.error('[API]', ...args);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Solicitud cancelada'));
      return;
    }

    const t = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(t);
      cleanup();
      reject(new Error('Solicitud cancelada'));
    };

    function cleanup() {
      signal?.removeEventListener('abort', onAbort);
    }

    signal?.addEventListener('abort', onAbort);
  });
}

function formatNetworkHint(): void {
  if (API_BASE_URL.includes('localhost') || API_BASE_URL.includes('127.0.0.1')) {
    logError(
      'La URL usa localhost/127.0.0.1. Desde un dispositivo físico eso apunta al teléfono, no al servidor. Usa la IP pública del backend (ej. http://18.119.120.50:8000).'
    );
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function toFiniteNumber(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function toImagenId(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && v.trim() !== '') {
    const n = parseInt(v, 10);
    if (!Number.isNaN(n)) return n;
  }
  return null;
}

/**
 * Extrae confianza + bbox desde el shape real del backend (`etiqueta`, `total_suerox`, etc. se ignoran salvo etiqueta opcional para UI).
 */
function normalizeObjeto(raw: unknown): ObjetoDetectado | null {
  if (!isRecord(raw)) return null;
  const confianza = toFiniteNumber(raw.confianza);
  const bbox = raw.bbox;
  if (confianza === null) return null;
  if (!Array.isArray(bbox) || bbox.length !== 4) return null;
  const xs = bbox.map(toFiniteNumber);
  if (xs.some((x) => x === null)) return null;
  const out: ObjetoDetectado = {
    confianza,
    bbox: [xs[0]!, xs[1]!, xs[2]!, xs[3]!],
  };
  const etiqueta = raw.etiqueta;
  if (typeof etiqueta === 'string' && etiqueta.length > 0) {
    out.etiqueta = etiqueta;
  }
  return out;
}

function stringifyDebug(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * Log útil para depuración: cuerpo completo del backend + recuento + detalle por objeto (misma respuesta).
 */
export function logRespuestaBackendYObjetos(
  parsed: unknown,
  context: { attempt: number; url: string }
): void {
  const { attempt, url } = context;
  console.log(
    `[API DEBUG] intento=${attempt} GET ${url}\n[API DEBUG] respuesta backend (JSON completo):\n${stringifyDebug(parsed)}`
  );

  if (!isRecord(parsed)) {
    console.warn('[API DEBUG] recuento objetos: no es un objeto JSON');
    return;
  }

  const rawObjetos = parsed.objetos;
  if (!Array.isArray(rawObjetos)) {
    console.log(
      '[API DEBUG] recuento objetos: (campo "objetos" ausente o no es array — aún no hay lista para contar)'
    );
    return;
  }

  const n = rawObjetos.length;
  console.log(`[API DEBUG] recuento objetos en esta respuesta: ${n}`);

  for (let i = 0; i < n; i += 1) {
    const item = rawObjetos[i];
    console.log(
      `[API DEBUG] objeto #${i + 1} de ${n} (raw del backend):\n${stringifyDebug(item)}`
    );
    const norm = normalizeObjeto(item);
    if (norm) {
      console.log(`[API DEBUG] objeto #${i + 1} normalizado (UI):`, {
        confianza: norm.confianza,
        bbox: norm.bbox,
        etiqueta: norm.etiqueta ?? '(sin etiqueta)',
      });
    } else {
      console.warn(`[API DEBUG] objeto #${i + 1}: no se pudo normalizar (revisar confianza/bbox)`);
    }
  }
}

/**
 * Si el backend devuelve `objetos` como array, el procesamiento se considera listo.
 * `total_productos = objetos.length` tras normalizar cada ítem.
 */
export function mapBackendResultadosToResponse(data: unknown): ResultadosResponse | null {
  if (!isRecord(data)) return null;

  if (!Array.isArray(data.objetos)) return null;

  const imagen_id = toImagenId(data.imagen_id);
  if (imagen_id === null) return null;

  const rawList = data.objetos;
  const objetos: ObjetoDetectado[] = [];
  for (let i = 0; i < rawList.length; i += 1) {
    const o = normalizeObjeto(rawList[i]);
    if (o) {
      objetos.push(o);
    } else {
      log('[API] objeto ignorado (índice): formato confianza/bbox inválido', i);
    }
  }

  log('[API] mapBackend: elementos en lista', rawList.length, 'parseados para UI', objetos.length);

  return {
    imagen_id,
    total_productos: rawList.length,
    objetos,
  };
}

/**
 * Útil si copias un JSON desde los logs de Metro/Chrome y quieres validarlo en consola:
 * `parseResultadosJsonDesdeTexto('...')` → mismo resultado que tras el GET.
 */
export function parseResultadosJsonDesdeTexto(raw: string): ResultadosResponse | null {
  let t = raw.trim();
  const fence = /^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/im.exec(t);
  if (fence) t = fence[1].trim();
  const brace = t.indexOf('{');
  if (brace > 0) t = t.slice(brace);
  try {
    const data = JSON.parse(t) as unknown;
    return mapBackendResultadosToResponse(data);
  } catch {
    logError('[API] parseResultadosJsonDesdeTexto: JSON inválido');
    return null;
  }
}

/**
 * Sube la imagen (multipart/form-data, campo "file").
 */
export async function subirImagen(
  uri: string,
  options?: {
    mimeType?: string | null;
    fileName?: string | null;
    signal?: AbortSignal;
  }
): Promise<UploadResponse> {
  const fileName = options?.fileName ?? 'captura.jpg';
  const mimeType = options?.mimeType ?? 'image/jpeg';

  log('subirImagen: selección recibida', {
    uriPreview: uri.slice(0, 96) + (uri.length > 96 ? '…' : ''),
    fileName,
    mimeType,
    apiBase: API_BASE_URL,
  });

  const formData = new FormData();
  const filePayload = {
    uri,
    name: fileName,
    type: mimeType,
  } as unknown as Blob;

  formData.append('file', filePayload);

  const url = `${API_BASE_URL}/subir-imagen/`;
  log('subirImagen: enviando POST', url);

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
      signal: options?.signal,
    });

    log('subirImagen: respuesta HTTP', {
      status: response.status,
      ok: response.ok,
    });

    const rawText = await response.text();

    if (!response.ok) {
      throw new Error(
        `Error al subir imagen (${response.status}). ${rawText || response.statusText}`
      );
    }

    let data: UploadResponse;
    try {
      data = JSON.parse(rawText) as UploadResponse;
    } catch {
      throw new Error('El servidor no devolvió JSON válido tras la subida.');
    }

    if (typeof data.id !== 'number') {
      throw new Error('Respuesta de subida sin "id" numérico.');
    }

    return data;
  } catch (e) {
    logError('subirImagen: error', e);
    formatNetworkHint();

    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error('Solicitud cancelada');
    }

    if (e instanceof Error) {
      if (e.message.includes('Network request failed')) {
        throw new Error(
          'Sin conexión con el servidor (Network request failed). Revisa que el backend en AWS esté activo, el puerto 8000 abierto en el security group y tu conexión a internet.'
        );
      }
      throw e;
    }
    throw new Error(String(e));
  }
}

export type ResultadosDobleConsulta = {
  firstResponse: unknown;
  secondResponse: unknown;
  resultados: ResultadosResponse;
};

/**
 * Dos GET consecutivos: inmediato + otro tras DOUBLE_POLL_GAP_MS (5 s).
 * No usa `status`. El conteo final usa `data.objetos.length` de la **segunda** respuesta.
 */
export async function consultarResultadosDosPeticiones(
  imagenId: number,
  signal?: AbortSignal
): Promise<ResultadosDobleConsulta> {
  const url = `${API_BASE_URL}/resultados/${imagenId}`;

  const getOnce = async (): Promise<{ ok: boolean; status: number; parsed: unknown }> => {
    if (signal?.aborted) throw new Error('Solicitud cancelada');
    const response = await fetch(url, { signal });
    const rawText = await response.text();
    let parsed: unknown = rawText;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      /* texto plano / HTML */
    }
    return { ok: response.ok, status: response.status, parsed };
  };

  console.log('[Polling] Primera petición iniciada');
  const r1 = await getOnce();
  console.log('[Polling] Primera respuesta:\n' + stringifyDebug(r1.parsed));
  if (!r1.ok) {
    throw new Error(
      `Primera petición falló (HTTP ${r1.status}). Revisa URL y backend.`
    );
  }

  console.log('[Polling] Esperando 5 segundos...');
  await sleep(DOUBLE_POLL_GAP_MS, signal);

  console.log('[Polling] Segunda petición iniciada');
  const r2 = await getOnce();
  console.log('[Polling] Segunda respuesta:\n' + stringifyDebug(r2.parsed));
  if (!r2.ok) {
    throw new Error(
      `Segunda petición falló (HTTP ${r2.status}). Revisa URL y backend.`
    );
  }

  const second = r2.parsed;
  if (!isRecord(second) || !Array.isArray(second.objetos)) {
    throw new Error(
      'La segunda respuesta no incluye un array "objetos". No se puede calcular totalProductos.'
    );
  }

  const totalProductos = second.objetos.length;
  console.log(`[Polling] Total productos detectados: ${totalProductos}`);

  const mapped = mapBackendResultadosToResponse(second);
  if (!mapped) {
    throw new Error(
      'La segunda respuesta tiene "objetos" pero no se pudo mapear (revisa imagen_id y formato de cada objeto).'
    );
  }

  return {
    firstResponse: r1.parsed,
    secondResponse: r2.parsed,
    resultados: mapped,
  };
}
