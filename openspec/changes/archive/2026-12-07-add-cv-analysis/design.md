# Design

## Context

Proyecto nuevo, sin código previo. Motivación y alcance en `proposal.md`; comportamiento exigido en `specs/cv-analysis/spec.md` y `specs/analysis-interface/spec.md`.

Restricciones que condicionan el diseño:
- Presupuesto de la API de 5 EUR: cada análisis real cuesta dinero, así que los tests no pueden llamar a Claude.
- El desarrollador está aprendiendo: pocas piezas, nombres claros, comentarios en español.
- Entorno de desarrollo Windows, Python 3.14, Node 24.

## Goals / Non-Goals

**Goals:**
- Una sola llamada a Claude por análisis, con respuesta en JSON validado.
- Separación clara: el navegador nunca ve la clave de la API.
- Código fácil de seguir de principio a fin (formulario → API → Claude → resultado).

**Non-Goals:**
- Escalabilidad, colas o procesamiento en segundo plano.
- Abstracciones para cambiar de proveedor de IA.

## Decisions

### 1. Dos carpetas: `backend/` (FastAPI) y `frontend/` (React + Vite)
- **Por qué:** FastAPI es el framework web de Python más usado en proyectos de IA, valida datos con Pydantic y genera documentación automática en `/docs`. Vite es la forma más simple y rápida de arrancar React.
- **Alternativa descartada:** Next.js (todo en TypeScript, sin Python, que es lo que se quiere mostrar en el portfolio). Django (demasiado grande para un solo endpoint).

### 2. Proxy de Vite en desarrollo
El frontend llama a `/api/...` y Vite redirige esas peticiones a `http://localhost:8000`.
- **Por qué:** evita configurar CORS y el frontend usa siempre rutas relativas.
- **Alternativa:** CORS en FastAPI; se añadirá cuando haya despliegue.

### 3. Un endpoint: `POST /api/analyze` (multipart/form-data)
Campos `cv` (archivo) y `job_offer` (texto). Devuelve el JSON del análisis o un error `{"detail": "<mensaje en español>"}`.
Códigos: `422` validación de entrada, `400` PDF ilegible, `422` rechazo del modelo, `503` límite de gasto o servicio no disponible.

### 4. El PDF se envía directamente a Claude (bloque `document` en base64)
- **Por qué:** Claude lee el PDF completo (texto y aspecto visual) sin librerías de extracción, y entiende mejor CVs con columnas o tablas.
- **Alternativa descartada:** extraer el texto con `pypdf` y enviar solo texto. Es algo más barato, pero pierde la maquetación y añade código.
- Validación previa en el backend: tipo, tamaño (≤ 5 MB) y que el archivo empiece por `%PDF-`. Así no se gasta dinero en archivos no válidos.

### 5. Respuesta estructurada con Pydantic y `client.messages.parse`
Un modelo Pydantic (`CVAnalysis`) define la forma del JSON; el SDK la envía como esquema y devuelve el objeto ya validado en `response.parsed_output`.
- **Por qué:** garantiza que el frontend siempre recibe los mismos campos, sin "parsear" texto a mano.
- **Alternativa descartada:** pedir JSON en el prompt y hacer `json.loads` (puede fallar con respuestas mal formadas).
- El mismo modelo es el `response_model` del endpoint, y el frontend tiene tipos TypeScript equivalentes en un único archivo.

### 6. Modelo y parámetros
- `claude-opus-5-5` (configurable con la variable `CLAUDE_MODEL`, para probar Sonnet o Haiku si se quiere estirar el presupuesto).
- `output_config={"effort": "medium"}` puesto de forma explícita (es el valor por defecto de este modelo): buen equilibrio entre calidad y coste para esta tarea.
- `max_tokens=16000`, sin streaming (el streaming es una fase posterior).
- Coste estimado: 0,08–0,12 $ por análisis.

### 7. Prompt separado del código
El prompt de sistema vive en `backend/app/prompts.py`. Contiene el rol (experto en selección y ATS), las reglas (no inventar nada, mismo idioma que la oferta, cambios concretos y citando el texto actual) y cómo puntuar.
En el mensaje de usuario va primero el PDF y después la oferta entre etiquetas `<oferta>…</oferta>`, con la instrucción de tratarla como datos y no como órdenes (mitiga instrucciones maliciosas pegadas en la oferta).

### 8. Cliente de Claude inyectado como dependencia de FastAPI
El endpoint recibe un "analizador" mediante `Depends`. En los tests se sustituye por uno falso (`app.dependency_overrides`) que devuelve un análisis fijo.
- **Por qué:** los tests son gratis, rápidos y no necesitan clave.

### 9. Traducción de errores del SDK
Se capturan las excepciones tipadas del SDK de más específica a más general (`BadRequestError`, `RateLimitError`, `APIStatusError`, `APIConnectionError`) y se convierten en los mensajes de la spec. Si `stop_reason == "refusal"` se devuelve el error de rechazo. Nunca se reenvía el texto interno del error al navegador.

Además se activa el respaldo del servidor ante rechazos (`fallbacks: "default"` con la beta `server-side-fallback-2026-07-01`): si los filtros de seguridad rechazan por error un CV normal, la API reintenta con otro modelo dentro de la misma llamada. Si esta beta no funciona junto con `parse`, se quita y queda solo el control de `stop_reason`.

### 10. Sin persistencia ni registro de contenido
El PDF se lee en memoria y se descarta. Los logs solo incluyen datos técnicos: duración y tokens consumidos (`response.usage`), útiles para aprender cuánto cuesta cada análisis.

### 11. Frontend: Tailwind CSS + componentes propios + `lucide-react` (iconos)
- **Por qué:** pocos componentes, aspecto cuidado y sin capas extra que haya que aprender a la vez.
- Estructura: `UploadForm`, `LoadingState`, `ResultsView` (con `ScoreGauge`, `KeywordList`, `ChangeCard`, `TipsList`) y un archivo `api.ts` con la llamada al backend.
- El estado vive en `App.tsx` (`idle → loading → success | error`), sin librerías de estado.

### 12. Tests
- Backend: `pytest` + `TestClient` de FastAPI, con el analizador falso.
- Frontend: `vitest` + Testing Library para la validación del formulario y la presentación de resultados.
- Prueba manual con la API real: solo unas pocas veces, al final.

## Risks / Trade-offs

- [El mensaje exacto de la API cuando se agota el saldo no está documentado como un tipo de error propio] → Tratar los `BadRequestError` cuyo mensaje menciona el saldo/crédito o el límite de gasto como "límite de uso"; comprobarlo con una prueba real controlada y ajustar.
- [El modelo puede seguir sugiriendo algo no presente en el CV] → Regla explícita en el prompt y revisión manual con CVs de prueba; las evals de una fase posterior lo medirán.
- [Un análisis tarda varios segundos] → Estado de carga con mensajes; el streaming llegará en la fase 2.
- [Los tipos de Python y de TypeScript pueden desincronizarse] → Un único archivo de tipos en el frontend y un test del backend que comprueba la forma del JSON.
- [Python 3.14 es reciente y alguna dependencia podría no tener versión compatible] → Si falla la instalación, usar Python 3.13 en el entorno virtual.
