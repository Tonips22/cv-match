"""
Modelos de datos (el "contrato" del análisis).

Usamos Pydantic: defines una clase con sus campos y tipos, y Pydantic se
encarga de validar que los datos cumplen esa forma.

Estos modelos se usan en DOS sitios:
  1. Se envían a Claude como esquema JSON -> Claude está obligado a responder
     exactamente con esta estructura (structured outputs).
  2. FastAPI los usa como formato de respuesta del endpoint -> el frontend
     siempre recibe los mismos campos.

Las descripciones (description=...) no son solo documentación: Claude las lee
y le ayudan a entender qué debe poner en cada campo.
"""

from pydantic import BaseModel, Field


class SuggestedChange(BaseModel):
    """Un cambio concreto que el candidato debería hacer en su CV."""

    section: str = Field(
        description="Sección del CV afectada, p. ej. 'Perfil', 'Experiencia - Empresa X', 'Habilidades'."
    )
    current_text: str = Field(
        description="Texto actual del CV citado literalmente. Cadena vacía si se propone añadir algo nuevo."
    )
    proposed_text: str = Field(
        description="Texto propuesto, en el idioma del CV, listo para copiar y pegar en el CV."
    )
    reason: str = Field(
        description="Por qué este cambio mejora el encaje con la oferta o con los filtros ATS."
    )


class CVAnalysis(BaseModel):
    """Resultado completo del análisis de un CV frente a una oferta."""

    # Los idiomas van PRIMERO a propósito: Claude genera los campos en este
    # orden, así que decide los idiomas antes de escribir el resto. Eso le
    # ayuda a escribir las propuestas en el idioma correcto.
    cv_language: str = Field(
        description="Idioma principal del currículum, código ISO 639-1 en minúsculas (p. ej. 'es', 'en')."
    )
    offer_language: str = Field(
        description="Idioma principal de la oferta, código ISO 639-1 en minúsculas (p. ej. 'es', 'en')."
    )

    # ge = "greater or equal" (>=), le = "less or equal" (<=)
    score: int = Field(
        ge=0,
        le=100,
        description="Compatibilidad del CV con la oferta, de 0 a 100.",
    )
    summary: str = Field(
        description="Resumen de 2-4 frases sobre el encaje del candidato con la oferta."
    )
    strengths: list[str] = Field(
        description="Puntos fuertes del CV para esta oferta."
    )
    missing_keywords: list[str] = Field(
        description="Palabras clave, tecnologías o requisitos de la oferta que no aparecen en el CV, "
        "escritos en el idioma del CV."
    )
    suggested_changes: list[SuggestedChange] = Field(
        description="Cambios concretos recomendados, de mayor a menor impacto."
    )
    ats_tips: list[str] = Field(
        description="Consejos para pasar los filtros automáticos (ATS)."
    )
