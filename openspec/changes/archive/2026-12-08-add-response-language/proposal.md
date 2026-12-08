# Proposal

## Why

Ahora el análisis sale en el idioma de la oferta. Eso no siempre conviene. Un candidato puede querer leer las explicaciones en su idioma aunque la oferta esté en otro. Y, sobre todo, los textos propuestos y las palabras clave deben estar en el idioma del propio CV: si no, no se pueden incorporar sin traducirlos. Además, el candidato debería saber cuándo su CV y la oferta están en idiomas distintos, porque eso perjudica en los filtros ATS.

## What Changes

- **BREAKING (comportamiento):** el idioma de las explicaciones ya no depende de la oferta. Lo elige el usuario: español o inglés.
- Los textos propuestos (`proposed_text`) y las palabras clave que faltan (`missing_keywords`) se escriben en el idioma principal del CV.
- El análisis devuelve el idioma detectado del CV y de la oferta (`cv_language`, `offer_language`).
- Nuevo selector en el formulario para elegir el idioma del análisis, con español por defecto. Se mantiene al empezar un análisis nuevo.
- Aviso en los resultados cuando el CV y la oferta están en idiomas distintos.
- El backend acepta el idioma elegido y rechaza valores no admitidos sin llamar a Claude.
- Corrección: el analizador solo envía el respaldo ante rechazos a los modelos que lo admiten, para que `CLAUDE_MODEL` pueda ser Opus, Sonnet o Haiku.

Qué idioma usa cada campo:

| Campo | Idioma |
|---|---|
| `summary`, `strengths`, `reason`, `ats_tips`, `section` | El elegido por el usuario |
| `proposed_text`, `missing_keywords` | El del CV (los nombres de tecnologías no se traducen) |
| `current_text` | Cita literal del CV (sin cambios) |

**Fuera de alcance:**
- Traducir la interfaz (títulos, botones, mensajes de error), que sigue en español.
- Otros idiomas aparte de español e inglés.
- Recordar la elección entre visitas.
- Cambiar el modelo por defecto (se decide midiendo, en la fase de evals).

## Capabilities

### New Capabilities
<!-- Ninguna -->

### Modified Capabilities
- `cv-analysis`: cambian "Estructura del análisis" (dos campos nuevos) e "Idioma del análisis"; se añaden el idioma de propuestas y palabras clave, los idiomas detectados, la selección del idioma y la compatibilidad con los modelos.
- `analysis-interface`: se añaden el selector de idioma y el aviso de idiomas distintos.

## Impact

- Backend: `POST /api/analyze` recibe el campo nuevo `language` (`es` o `en`; si no se envía, `es`). La respuesta incluye `cv_language` y `offer_language`. Cambian el prompt y el esquema.
- Frontend: nuevo selector en `UploadForm`, envío del idioma en `api.ts` y aviso en `ResultsView`.
- Compatibilidad: los clientes que no envían `language` siguen funcionando y reciben el análisis en español.
- Coste: sin cambios apreciables.
