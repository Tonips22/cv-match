"""Tests del contrato de datos (schemas.py)."""

import pytest
from pydantic import ValidationError

from app.schemas import CVAnalysis


def ejemplo_valido() -> dict:
    """Un análisis de ejemplo con todos los campos correctos."""
    return {
        "cv_language": "es",
        "offer_language": "en",
        "score": 72,
        "summary": "Buen encaje técnico; falta experiencia en la nube.",
        "strengths": ["5 años con Python"],
        "missing_keywords": ["AWS"],
        "suggested_changes": [
            {
                "section": "Perfil",
                "current_text": "Desarrollador con experiencia.",
                "proposed_text": "Desarrollador backend con 5 años en Python y APIs REST.",
                "reason": "Incluye las palabras clave de la oferta.",
            }
        ],
        "ats_tips": ["Usa un formato de una sola columna."],
    }


def test_acepta_un_analisis_valido():
    analisis = CVAnalysis.model_validate(ejemplo_valido())
    assert analisis.score == 72
    assert analisis.suggested_changes[0].section == "Perfil"


@pytest.mark.parametrize("score", [150, -1])
def test_rechaza_puntuacion_fuera_de_rango(score):
    datos = ejemplo_valido()
    datos["score"] = score
    with pytest.raises(ValidationError):
        CVAnalysis.model_validate(datos)


def test_rechaza_si_falta_un_campo():
    datos = ejemplo_valido()
    del datos["ats_tips"]
    with pytest.raises(ValidationError):
        CVAnalysis.model_validate(datos)
