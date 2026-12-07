"""
Piezas compartidas por los tests (pytest carga este archivo automáticamente).

La clave: FakeAnalyzer sustituye al analizador real. Devuelve siempre el mismo
análisis y apunta cuántas veces se le ha llamado. Así los tests son gratis y
podemos comprobar que, con datos no válidos, NO se llega a llamar a Claude.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app, get_analyzer
from app.schemas import CVAnalysis

# Un PDF mínimo: basta con que empiece por "%PDF-" para pasar la validación
FAKE_PDF = b"%PDF-1.4\n%fake pdf para tests\n"
VALID_OFFER = "Buscamos desarrollador backend con Python, FastAPI y experiencia en AWS. " * 2

FAKE_ANALYSIS = CVAnalysis(
    cv_language="es",
    offer_language="es",
    score=80,
    summary="Encaje alto.",
    strengths=["Python"],
    missing_keywords=["AWS"],
    suggested_changes=[
        {
            "section": "Perfil",
            "current_text": "Desarrollador.",
            "proposed_text": "Desarrollador backend con Python y FastAPI.",
            "reason": "Añade palabras clave de la oferta.",
        }
    ],
    ats_tips=["Usa títulos de sección estándar."],
)


class FakeAnalyzer:
    def __init__(self):
        self.calls = 0
        self.language = None  # último idioma recibido

    def analyze(self, pdf_bytes: bytes, job_offer: str, language: str = "es") -> CVAnalysis:
        self.calls += 1
        self.language = language
        return FAKE_ANALYSIS


@pytest.fixture
def fake_analyzer():
    fake = FakeAnalyzer()
    app.dependency_overrides[get_analyzer] = lambda: fake
    yield fake
    app.dependency_overrides.clear()


@pytest.fixture
def client(fake_analyzer):
    return TestClient(app)
