# Design

## Context

Motivación en `proposal.md`; comportamiento en los deltas de `specs/`. Hoy la regla de idioma vive en el prompt de sistema (regla 5: "mismo idioma que la oferta") y el endpoint solo recibe `cv` y `job_offer`. El analizador envía siempre `fallbacks="default"`, que solo admiten algunos modelos.

## Goals / Non-Goals

**Goals:**
- Que el idioma de las explicaciones y el de los textos para el CV se controlen por separado.
- Mantener el prompt de sistema fijo, para poder usar prompt caching más adelante.
- Poder cambiar de modelo solo con `CLAUDE_MODEL`.

**Non-Goals:**
- Traducir la interfaz.
- Detectar idiomas con código: lo hace Claude, que ya lee el CV y la oferta.

## Decisions

### 1. Campo `language` en el formulario multipart (`es` | `en`, por defecto `es`)
Se valida en `main.py` igual que el resto de la entrada, antes de llamar a Claude (error 422 con mensaje en español).
- **Alternativa descartada:** un parámetro en la URL (`?language=en`). Mezcla dos formas de enviar datos en la misma petición.

### 2. La instrucción de idioma va en el mensaje del usuario, no en el prompt de sistema
`build_user_text(job_offer, language)` añade una sección "Idioma de la respuesta": explicaciones en el idioma elegido; `proposed_text` y `missing_keywords` en el idioma principal del CV. La regla de idioma del prompt de sistema remite a esa sección.
- **Por qué:** el prompt de sistema sigue idéntico en todas las peticiones (requisito para el prompt caching) y lo que cambia en cada petición está en el mensaje.
- **Alternativa descartada:** dos prompts de sistema, uno por idioma. Duplica texto y rompe la caché entre idiomas.

### 3. Claude detecta los idiomas y los devuelve en el JSON
Dos campos nuevos en `CVAnalysis`: `cv_language` y `offer_language` (código ISO 639-1). Los campos de idioma van **al principio** del esquema: así el modelo decide los idiomas antes de escribir el resto, y eso le ayuda a escribir las propuestas en el idioma correcto.
- **Por qué devolver los dos códigos y no un booleano "coinciden":** el frontend puede nombrar los idiomas en el aviso ("tu CV está en español y la oferta en inglés").
- **Alternativa descartada:** una librería de detección (`langdetect`) sobre el texto extraído del PDF. Obligaría a extraer el texto, que en la fase 1 decidimos no hacer.

### 4. Nombres de idioma completos para el modelo
El backend traduce `es` → "español" y `en` → "inglés (English)" antes de escribir la instrucción. Los códigos de dos letras son para la API; el modelo entiende mejor el nombre completo.

### 5. Respaldo ante rechazos solo en los modelos que lo admiten
Un conjunto `MODELS_WITH_FALLBACK` (Opus 5.5 y Sonnet 5.5). Para el resto, la petición se envía sin `betas` ni `fallbacks`. La comprobación de `stop_reason == "refusal"` se mantiene para todos.

### 6. Selector como control segmentado accesible
Dos botones tipo pastilla dentro de un `radiogroup` ("Español" / "English"), en la zona del botón de analizar. El estado `language` vive en `App.tsx`; `handleReset` no lo reinicia.
- **Alternativa descartada:** un `<select>`. Para solo dos opciones, ver ambas a la vez es más rápido y más claro.

### 7. Aviso de idiomas distintos en los resultados
`LanguageNotice` compara `cv_language` y `offer_language` (en minúsculas). Si son distintos, muestra un aviso ámbar encima del resumen con los nombres de ambos idiomas (`Intl.DisplayNames` en español) y la recomendación.

## Risks / Trade-offs

- [El modelo podría escribir alguna propuesta o palabra clave en el idioma equivocado, sobre todo con CVs bilingües] → Instrucción explícita con un ejemplo; se revisa en la prueba real.
- [Con CV en español, la palabra clave traducida puede no coincidir con la palabra exacta que busca el ATS] → Es la decisión del usuario; el aviso de idiomas distintos recomienda adjuntar el CV en el idioma de la oferta.
- [Con la interfaz en español y el análisis en inglés, los títulos de las secciones quedan en español] → Aceptado por ahora (fuera de alcance).
- [La prueba real cuesta dinero] → 4 análisis ≈ 0,45 $ con Opus (≈ 0,20 $ con Sonnet); se hace una sola vez al final.
