"""
Tests del endpoint /api/analyze.
Cada test corresponde a un escenario de specs/cv-analysis/spec.md.
"""

from tests.conftest import FAKE_PDF, VALID_OFFER


def post(client, pdf=FAKE_PDF, offer=VALID_OFFER, filename="cv.pdf", language=None):
    """Atajo para enviar el formulario como lo haría el navegador."""
    files = {"cv": (filename, pdf, "application/pdf")} if pdf is not None else None
    data = {"job_offer": offer}
    if language is not None:
        data["language"] = language
    return client.post("/api/analyze", files=files, data=data)


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


# --- Requisito: Recepción del CV y la oferta / Estructura del análisis ---

def test_peticion_valida_devuelve_analisis_completo(client, fake_analyzer):
    response = post(client)

    assert response.status_code == 200
    body = response.json()
    for campo in ["cv_language", "offer_language", "score", "summary", "strengths",
                  "missing_keywords", "suggested_changes", "ats_tips"]:
        assert campo in body
    assert 0 <= body["score"] <= 100
    cambio = body["suggested_changes"][0]
    assert set(cambio) == {"section", "current_text", "proposed_text", "reason"}
    assert fake_analyzer.calls == 1


# --- Requisito: Validación del archivo ---

def test_sin_pdf(client, fake_analyzer):
    response = post(client, pdf=None)
    assert response.status_code == 422
    assert "PDF" in response.json()["detail"]
    assert fake_analyzer.calls == 0


def test_archivo_que_no_es_pdf(client, fake_analyzer):
    imagen_png = b"\x89PNG\r\n\x1a\n datos de imagen"
    response = post(client, pdf=imagen_png, filename="foto.pdf")
    assert response.status_code == 422
    assert response.json()["detail"] == "Solo se aceptan archivos PDF."
    assert fake_analyzer.calls == 0


def test_archivo_demasiado_grande(client, fake_analyzer):
    pdf_grande = FAKE_PDF + b"0" * (5 * 1024 * 1024)
    response = post(client, pdf=pdf_grande)
    assert response.status_code == 422
    assert "5 MB" in response.json()["detail"]
    assert fake_analyzer.calls == 0


# --- Requisito: Validación de la oferta ---

def test_oferta_vacia(client, fake_analyzer):
    response = post(client, offer="   ")
    assert response.status_code == 422
    assert "oferta" in response.json()["detail"]
    assert fake_analyzer.calls == 0


def test_oferta_demasiado_corta(client, fake_analyzer):
    response = post(client, offer="Se busca programador.")
    assert response.status_code == 422
    assert "mínimo 50" in response.json()["detail"]
    assert fake_analyzer.calls == 0


def test_oferta_demasiado_larga(client, fake_analyzer):
    response = post(client, offer="a" * 15_001)
    assert response.status_code == 422
    assert "15.000" in response.json()["detail"]
    assert fake_analyzer.calls == 0


def test_oferta_en_el_limite_se_acepta(client, fake_analyzer):
    assert post(client, offer="a" * 50).status_code == 200
    assert post(client, offer="a" * 15_000).status_code == 200


# --- Requisito: Selección del idioma del análisis ---

def test_idioma_no_indicado_usa_espanol(client, fake_analyzer):
    assert post(client).status_code == 200
    assert fake_analyzer.language == "es"


def test_idioma_ingles_llega_al_analizador(client, fake_analyzer):
    assert post(client, language="en").status_code == 200
    assert fake_analyzer.language == "en"


def test_idioma_no_admitido(client, fake_analyzer):
    response = post(client, language="fr")
    assert response.status_code == 422
    assert response.json()["detail"] == "Idioma no disponible. Elige español (es) o inglés (en)."
    assert fake_analyzer.calls == 0
