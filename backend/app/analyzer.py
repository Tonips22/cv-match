"""
El "analizador": la pieza que habla con Claude.

Flujo de analyze():
  1. Convierte el PDF a base64 (texto) para poder enviarlo dentro del JSON.
  2. Construye el mensaje: primero el PDF y después la oferta.
  3. Llama a Claude con client.beta.messages.parse(), pasándole el modelo
     Pydantic CVAnalysis -> Claude responde con ESE formato y el SDK nos
     devuelve ya un objeto CVAnalysis validado (response.parsed_output).
  4. Si algo falla, traduce el error a un AnalysisError con mensaje en español.
"""

import base64
import logging
import os
import time

import anthropic
from dotenv import load_dotenv
from pydantic import ValidationError

from app.errors import AnalysisError
from app.prompts import SYSTEM_PROMPT, build_user_text
from app.schemas import CVAnalysis

logger = logging.getLogger("cv_match")

DEFAULT_MODEL = "claude-opus-5-5"

# Beta del "respaldo del servidor": si los filtros de seguridad rechazan por
# error un CV normal, la API reintenta automáticamente con otro modelo.
FALLBACK_BETA = "server-side-fallback-2026-07-01"
# Solo estos modelos admiten ese respaldo. Con otros (p. ej. Haiku 5.5) la
# petición fallaría si lo enviamos, así que no se incluye.
MODELS_WITH_FALLBACK = {"claude-opus-5-5", "claude-sonnet-5-5"}

# --- Mensajes para el usuario (los de la spec) ---
MSG_BUDGET = "El servicio no está disponible temporalmente por límite de uso. Inténtalo más tarde."
MSG_UNAVAILABLE = "El servicio de análisis no está disponible ahora mismo. Inténtalo de nuevo en unos minutos."
MSG_BAD_PDF = "No hemos podido leer el PDF. Comprueba que no está dañado ni protegido con contraseña, o sube otro."
MSG_REFUSAL = "No se ha podido analizar este contenido. Prueba con otro CV u otra oferta."


class ClaudeAnalyzer:
    def __init__(self, client: anthropic.Anthropic | None = None, model: str | None = None):
        # Carga las variables de backend/.env (ANTHROPIC_API_KEY, CLAUDE_MODEL)
        load_dotenv()
        # El SDK lee ANTHROPIC_API_KEY por sí solo. Permitimos pasar otro
        # cliente para los tests (un cliente falso que no llama a la API).
        self.client = client or anthropic.Anthropic()
        self.model = model or os.getenv("CLAUDE_MODEL", DEFAULT_MODEL)

    def analyze(self, pdf_bytes: bytes, job_offer: str, language: str = "es") -> CVAnalysis:
        pdf_base64 = base64.standard_b64encode(pdf_bytes).decode("utf-8")

        messages = [
            {
                "role": "user",
                "content": [
                    # 1) El PDF va primero: Claude lee texto Y aspecto de cada página
                    {
                        "type": "document",
                        "source": {
                            "type": "base64",
                            "media_type": "application/pdf",
                            "data": pdf_base64,
                        },
                    },
                    # 2) Después, la oferta entre etiquetas <oferta> y el idioma elegido
                    {"type": "text", "text": build_user_text(job_offer, language)},
                ],
            }
        ]

        # Parámetros opcionales según el modelo
        extra = {}
        if self.model in MODELS_WITH_FALLBACK:
            extra = {"betas": [FALLBACK_BETA], "fallbacks": "default"}

        start = time.perf_counter()
        try:
            response = self.client.beta.messages.parse(
                model=self.model,
                max_tokens=16000,
                system=SYSTEM_PROMPT,
                messages=messages,
                # El formato de salida: Claude DEBE responder con esta estructura
                output_format=CVAnalysis,
                # "effort" controla cuánto "piensa" el modelo (y cuánto cuesta)
                output_config={"effort": "medium"},
                **extra,  # "desempaqueta" el diccionario como argumentos con nombre
            )
        except anthropic.AnthropicError as error:
            # Cualquier error del SDK: de la API, de red o de configuración (sin clave)
            raise _translate_error(error) from error
        except ValidationError as error:
            # La respuesta no encaja con CVAnalysis (muy raro con structured outputs)
            logger.warning("Respuesta de Claude con formato inválido")
            raise AnalysisError(503, MSG_UNAVAILABLE) from error

        # Registro técnico (sin contenido del CV ni de la oferta): útil para
        # aprender cuánto tarda y cuántos tokens gasta cada análisis.
        usage = response.usage
        logger.info(
            "Análisis con %s en %.1fs | tokens entrada=%s salida=%s | stop_reason=%s",
            response.model,
            time.perf_counter() - start,
            usage.input_tokens,
            usage.output_tokens,
            response.stop_reason,
        )

        # Claude puede negarse a responder (filtros de seguridad)
        if response.stop_reason == "refusal":
            raise AnalysisError(422, MSG_REFUSAL)

        # Si la respuesta se cortó o no encaja con el esquema, no hay análisis
        if response.parsed_output is None:
            logger.warning("Respuesta sin análisis válido (stop_reason=%s)", response.stop_reason)
            raise AnalysisError(503, MSG_UNAVAILABLE)

        return response.parsed_output


def _translate_error(error: anthropic.AnthropicError) -> AnalysisError:
    """
    Convierte los errores del SDK en mensajes para el usuario.
    Orden: del error más específico al más general.
    Nunca devolvemos el mensaje interno de la API al navegador.
    """
    text = str(error).lower()

    if isinstance(error, anthropic.BadRequestError):
        # Saldo agotado o límite de gasto alcanzado
        if "credit balance" in text or "spend" in text or "usage limit" in text:
            logger.error("Límite de gasto de la API alcanzado")
            return AnalysisError(503, MSG_BUDGET)
        # Claude no puede procesar el PDF
        if "pdf" in text or "document" in text:
            return AnalysisError(400, MSG_BAD_PDF)
        logger.error("Petición rechazada por la API: %s", error)
        return AnalysisError(503, MSG_UNAVAILABLE)

    if isinstance(error, (anthropic.AuthenticationError, anthropic.PermissionDeniedError)):
        logger.error("Clave de API no válida o sin permisos: revisa ANTHROPIC_API_KEY en backend/.env")
        return AnalysisError(503, MSG_UNAVAILABLE)

    if isinstance(error, anthropic.RateLimitError):
        # El SDK ya ha reintentado 2 veces antes de llegar aquí
        logger.warning("Límite de peticiones de la API tras los reintentos")
        return AnalysisError(503, MSG_UNAVAILABLE)

    # Errores de red, tiempo de espera, errores 5xx de la API, falta de clave...
    logger.error("Error al llamar a Claude: %s", type(error).__name__)
    return AnalysisError(503, MSG_UNAVAILABLE)
