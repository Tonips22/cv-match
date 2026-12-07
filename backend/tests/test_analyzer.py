"""
Tests del analizador real (analyzer.py) SIN llamar a la API.

Truco: en lugar del cliente de Anthropic usamos un "cliente falso" que imita
client.beta.messages.parse(). Así comprobamos:
  - que construimos bien la petición (PDF, oferta, modelo, formato...),
  - que traducimos bien cada tipo de error a un mensaje en español.
"""

import base64
import logging
from types import SimpleNamespace

import anthropic
import httpx
import pytest

from app.analyzer import (
    MSG_BAD_PDF,
    MSG_BUDGET,
    MSG_REFUSAL,
    MSG_UNAVAILABLE,
    ClaudeAnalyzer,
)
from app.errors import AnalysisError
from app.schemas import CVAnalysis
from tests.conftest import FAKE_ANALYSIS, FAKE_PDF, VALID_OFFER


# ---------- Cliente falso ----------

def fake_response(stop_reason="end_turn", parsed=FAKE_ANALYSIS):
    """Imita la respuesta del SDK con los campos que usa el analizador."""
    return SimpleNamespace(
        model="claude-opus-5-5",
        stop_reason=stop_reason,
        parsed_output=parsed,
        usage=SimpleNamespace(input_tokens=3000, output_tokens=900),
    )


class FakeClient:
    """Imita anthropic.Anthropic(): solo tiene client.beta.messages.parse()."""

    def __init__(self, response=None, error=None):
        self.kwargs = None  # aquí guardamos lo que se envió
        self._response = response or fake_response()
        self._error = error
        self.beta = SimpleNamespace(messages=SimpleNamespace(parse=self._parse))

    def _parse(self, **kwargs):
        self.kwargs = kwargs
        if self._error:
            raise self._error
        return self._response


def api_error(cls, status: int, message: str):
    """Crea un error del SDK como los que lanzaría la API real."""
    request = httpx.Request("POST", "https://api.anthropic.com/v1/messages")
    response = httpx.Response(status, request=request)
    return cls(message, response=response, body=None)


def analyze_with(client, model="claude-opus-5-5", language="es"):
    return ClaudeAnalyzer(client=client, model=model).analyze(FAKE_PDF, VALID_OFFER, language)


# ---------- Construcción de la petición (tarea 3.2) ----------

def test_construye_la_peticion_correcta():
    client = FakeClient()
    result = analyze_with(client)

    assert result == FAKE_ANALYSIS
    kw = client.kwargs
    assert kw["model"] == "claude-opus-5-5"
    assert kw["output_format"] is CVAnalysis
    assert kw["output_config"] == {"effort": "medium"}
    assert kw["fallbacks"] == "default"

    document, text = kw["messages"][0]["content"]
    # El PDF va primero, en base64
    assert document["type"] == "document"
    assert document["source"]["media_type"] == "application/pdf"
    assert base64.b64decode(document["source"]["data"]) == FAKE_PDF
    # Después la oferta, entre etiquetas <oferta>
    assert text["type"] == "text"
    assert f"<oferta>\n{VALID_OFFER}\n</oferta>" in text["text"]


# ---------- Idioma y modelos ----------

def user_text(client) -> str:
    """Texto que acompaña al PDF en la última petición enviada."""
    return client.kwargs["messages"][0]["content"][1]["text"]


def test_la_peticion_incluye_el_idioma_elegido():
    client_es, client_en = FakeClient(), FakeClient()
    analyze_with(client_es, language="es")
    analyze_with(client_en, language="en")

    assert "en español." in user_text(client_es)
    assert "en inglés (English)." in user_text(client_en)
    # En ambos casos, propuestas y palabras clave en el idioma del CV
    for client in (client_es, client_en):
        assert "proposed_text y missing_keywords en el idioma principal de mi currículum" in user_text(client)


def test_el_prompt_de_sistema_no_depende_del_idioma():
    client_es, client_en = FakeClient(), FakeClient()
    analyze_with(client_es, language="es")
    analyze_with(client_en, language="en")
    assert client_es.kwargs["system"] == client_en.kwargs["system"]


@pytest.mark.parametrize("model", ["claude-opus-5-5", "claude-sonnet-5-5"])
def test_modelos_con_respaldo_ante_rechazos(model):
    client = FakeClient()
    analyze_with(client, model=model)
    assert client.kwargs["fallbacks"] == "default"
    assert client.kwargs["betas"] == ["server-side-fallback-2026-07-01"]


def test_haiku_no_envia_respaldo_ante_rechazos():
    client = FakeClient()
    result = analyze_with(client, model="claude-haiku-5-5")
    assert result == FAKE_ANALYSIS
    assert "fallbacks" not in client.kwargs
    assert "betas" not in client.kwargs


# ---------- Traducción de errores (tarea 3.3) ----------

@pytest.mark.parametrize(
    "error, status, message",
    [
        # Saldo agotado
        (api_error(anthropic.BadRequestError, 400,
                   "Your credit balance is too low to access the Anthropic API."), 503, MSG_BUDGET),
        # PDF ilegible
        (api_error(anthropic.BadRequestError, 400,
                   "The PDF specified could not be processed."), 400, MSG_BAD_PDF),
        # Límite de peticiones tras reintentos
        (api_error(anthropic.RateLimitError, 429, "rate_limit_error"), 503, MSG_UNAVAILABLE),
        # Clave no válida
        (api_error(anthropic.AuthenticationError, 401, "invalid x-api-key"), 503, MSG_UNAVAILABLE),
        # API caída
        (api_error(anthropic.InternalServerError, 529, "overloaded_error"), 503, MSG_UNAVAILABLE),
        # Sin conexión
        (anthropic.APIConnectionError(request=httpx.Request("POST", "https://x")), 503, MSG_UNAVAILABLE),
        # Sin clave configurada
        (anthropic.AnthropicError("Could not resolve authentication method"), 503, MSG_UNAVAILABLE),
    ],
)
def test_traduce_errores_de_la_api(error, status, message):
    with pytest.raises(AnalysisError) as exc:
        analyze_with(FakeClient(error=error))
    assert exc.value.status_code == status
    assert exc.value.message == message


def test_rechazo_del_modelo():
    client = FakeClient(response=fake_response(stop_reason="refusal", parsed=None))
    with pytest.raises(AnalysisError) as exc:
        analyze_with(client)
    assert exc.value.status_code == 422
    assert exc.value.message == MSG_REFUSAL


def test_respuesta_cortada_sin_analisis():
    client = FakeClient(response=fake_response(stop_reason="max_tokens", parsed=None))
    with pytest.raises(AnalysisError) as exc:
        analyze_with(client)
    assert exc.value.message == MSG_UNAVAILABLE


def test_el_error_no_expone_detalles_internos(fake_analyzer):
    """A través de la API, el navegador solo ve el mensaje en español."""
    from fastapi.testclient import TestClient

    from app.main import app, get_analyzer

    secreto = "sk-ant-api03-SECRETO internal error trace"
    analyzer = ClaudeAnalyzer(
        client=FakeClient(error=api_error(anthropic.BadRequestError, 400, secreto)),
        model="claude-opus-5-5",
    )
    app.dependency_overrides[get_analyzer] = lambda: analyzer

    response = TestClient(app).post(
        "/api/analyze",
        files={"cv": ("cv.pdf", FAKE_PDF, "application/pdf")},
        data={"job_offer": VALID_OFFER},
    )
    assert response.status_code == 503
    assert "SECRETO" not in response.text
    assert "sk-ant" not in response.text
    assert response.json() == {"detail": MSG_UNAVAILABLE}


# ---------- Privacidad en los logs (tarea 3.4) ----------

def test_los_logs_no_contienen_el_cv_ni_la_oferta(caplog):
    with caplog.at_level(logging.DEBUG):
        analyze_with(FakeClient())

    assert "tokens entrada=3000" in caplog.text  # sí registra datos técnicos
    assert VALID_OFFER[:30] not in caplog.text
    assert "fake pdf" not in caplog.text
    assert base64.b64encode(FAKE_PDF).decode()[:20] not in caplog.text
