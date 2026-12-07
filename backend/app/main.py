"""
Punto de entrada de la API (FastAPI).

Arrancar en desarrollo (desde la carpeta backend, con el venv activado):
    uvicorn app.main:app --reload

Documentación interactiva automática: http://localhost:8000/docs
"""

import logging
from functools import lru_cache

from fastapi import Depends, FastAPI, File, Form, Request, UploadFile
from fastapi.responses import JSONResponse

from app.analyzer import ClaudeAnalyzer
from app.errors import AnalysisError
from app.schemas import CVAnalysis

# --- Límites de entrada (los mismos que en la spec) ---
MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB
MIN_OFFER_CHARS = 50
MAX_OFFER_CHARS = 15_000
SUPPORTED_LANGUAGES = ("es", "en")  # idiomas en los que se puede pedir el análisis

# Muestra en la consola los mensajes de log de la app (duración, tokens, errores)
logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(name)s: %(message)s")

app = FastAPI(title="CV Match API")


# Convierte cualquier AnalysisError en una respuesta JSON {"detail": "..."}
@app.exception_handler(AnalysisError)
async def handle_analysis_error(request: Request, error: AnalysisError):
    return JSONResponse(status_code=error.status_code, content={"detail": error.message})


# --- Inyección de dependencias ---
# El endpoint no crea el analizador: lo "pide" con Depends(get_analyzer).
# Ventaja: en los tests podemos sustituirlo por uno falso que no gasta dinero.
# @lru_cache hace que solo se cree UNA vez y se reutilice en cada petición.
@lru_cache
def get_analyzer() -> ClaudeAnalyzer:
    return ClaudeAnalyzer()


@app.get("/api/health")
def health():
    """Comprobación rápida de que el servidor está vivo."""
    return {"status": "ok"}


@app.post("/api/analyze", response_model=CVAnalysis)
async def analyze(
    # Los dos campos son opcionales A PROPÓSITO: así validamos nosotros y
    # devolvemos mensajes en español en vez de los errores genéricos de FastAPI.
    cv: UploadFile | None = File(None),
    job_offer: str = Form(""),
    # Idioma de las explicaciones del análisis. Si no se envía, español.
    language: str = Form("es"),
    analyzer: ClaudeAnalyzer = Depends(get_analyzer),
):
    pdf_bytes = await _read_valid_pdf(cv)
    offer = _validate_offer(job_offer)
    lang = _validate_language(language)

    # Todo correcto: ahora sí, pedimos el análisis (esto es lo que cuesta dinero)
    return analyzer.analyze(pdf_bytes, offer, lang)


# --- Validaciones (se ejecutan ANTES de llamar a Claude, así no gastamos) ---

async def _read_valid_pdf(cv: UploadFile | None) -> bytes:
    if cv is None or not cv.filename:
        raise AnalysisError(422, "Sube tu currículum en formato PDF.")

    # Leemos como máximo 5 MB + 1 byte: si leemos más de 5 MB, es demasiado grande
    data = await cv.read(MAX_PDF_BYTES + 1)

    if len(data) > MAX_PDF_BYTES:
        raise AnalysisError(422, "El PDF es demasiado grande. El tamaño máximo es 5 MB.")

    # Todo PDF de verdad empieza por los bytes "%PDF-". Comprobarlo evita que
    # alguien renombre una imagen a .pdf y nos la cuele.
    if not data.startswith(b"%PDF-"):
        raise AnalysisError(422, "Solo se aceptan archivos PDF.")

    return data


def _validate_offer(job_offer: str) -> str:
    offer = job_offer.strip()
    if len(offer) < MIN_OFFER_CHARS:
        raise AnalysisError(
            422,
            f"Pega la oferta de trabajo completa (mínimo {MIN_OFFER_CHARS} caracteres).",
        )
    if len(offer) > MAX_OFFER_CHARS:
        raise AnalysisError(
            422,
            f"La oferta es demasiado larga (máximo {MAX_OFFER_CHARS:,} caracteres).".replace(",", "."),
        )
    return offer


def _validate_language(language: str) -> str:
    lang = language.strip().lower()
    if lang not in SUPPORTED_LANGUAGES:
        raise AnalysisError(422, "Idioma no disponible. Elige español (es) o inglés (en).")
    return lang
