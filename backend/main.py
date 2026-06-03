"""
API FastAPI para subida de imágenes y detección YOLO en segundo plano.

GET /resultados/{id} distingue procesamiento pendiente vs completado mediante `status`.
"""

from __future__ import annotations

import logging
import os
import threading
import uuid
from pathlib import Path
from typing import Any

from fastapi import BackgroundTasks, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

MODEL_PATH = os.environ.get("YOLO_MODEL_PATH", "yolo11n.pt")
UPLOAD_DIR = Path(os.environ.get("SUEROX_UPLOAD_DIR", Path(__file__).resolve().parent / "uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("suero_backend")

app = FastAPI(title="SueroX Detector API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_lock = threading.Lock()
_next_id = 1

# Registro en memoria: { id: { procesada, path, objetos, total_productos } }
_records: dict[int, dict[str, Any]] = {}


class UploadOk(BaseModel):
    id: int
    mensaje: str


def _alloc_id() -> int:
    global _next_id
    with _lock:
        i = _next_id
        _next_id += 1
        return i


def _ejecutar_yolo(image_path: Path) -> tuple[list[dict[str, Any]], int]:
    """Devuelve (lista de objetos serializables, total_productos)."""
    from ultralytics import YOLO

    model = YOLO(MODEL_PATH)
    results = model.predict(source=str(image_path), verbose=False)

    objetos: list[dict[str, Any]] = []
    total_productos = 0

    if not results:
        return objetos, total_productos

    boxes = results[0].boxes
    if boxes is None or len(boxes) == 0:
        return objetos, total_productos

    for i in range(len(boxes)):
        box = boxes[i]
        conf = float(box.conf.item())
        xyxy = box.xyxy[0].tolist()
        bbox = (float(xyxy[0]), float(xyxy[1]), float(xyxy[2]), float(xyxy[3]))
        objetos.append(
            {
                "confianza": conf,
                "bbox": list(bbox),
            }
        )
    total_productos = len(objetos)

    logger.info(
        "YOLO: %s detecciones (total_productos=%d) en %s",
        len(objetos),
        total_productos,
        image_path.name,
    )
    return objetos, total_productos


def procesar_imagen_en_fondo(imagen_id: int) -> None:
    """BackgroundTasks: siempre marca procesada=True al terminar (éxito o error)."""
    with _lock:
        rec = _records.get(imagen_id)
        path_str = rec.get("path") if rec else None

    if not rec or not path_str:
        logger.error("procesar_imagen_en_fondo: registro %s no encontrado", imagen_id)
        return

    path = Path(path_str)
    objetos: list[dict[str, Any]] = []
    total_productos = 0

    try:
        objetos, total_productos = _ejecutar_yolo(path)
    except Exception:
        logger.exception("Fallo YOLO para imagen_id=%s", imagen_id)
    finally:
        with _lock:
            r = _records.get(imagen_id)
            if r:
                r["objetos"] = objetos
                r["total_productos"] = total_productos
                r["procesada"] = True
                logger.info(
                    "Job completado imagen_id=%s procesada=%s objetos=%d",
                    imagen_id,
                    r["procesada"],
                    len(objetos),
                )


@app.post("/subir-imagen/", response_model=UploadOk)
async def subir_imagen(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    ext = Path(file.filename or "img.jpg").suffix or ".jpg"
    safe_name = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / safe_name

    imagen_id = _alloc_id()
    with _lock:
        _records[imagen_id] = {
            "procesada": False,
            "path": str(dest),
            "objetos": [],
            "total_productos": 0,
        }

    content = await file.read()
    dest.write_bytes(content)
    logger.info("Imagen guardada id=%s path=%s bytes=%d", imagen_id, dest, len(content))

    background_tasks.add_task(procesar_imagen_en_fondo, imagen_id)

    return UploadOk(id=imagen_id, mensaje="Imagen recibida; procesamiento en curso.")


@app.get("/resultados/{imagen_id}")
async def resultados(imagen_id: int):
    with _lock:
        rec = _records.get(imagen_id)

    if rec is None:
        raise HTTPException(status_code=404, detail="Imagen no encontrada.")

    if not rec["procesada"]:
        return {"status": "procesando"}

    return {
        "status": "completado",
        "imagen_id": imagen_id,
        "total_productos": rec["total_productos"],
        "objetos": rec["objetos"],
    }
