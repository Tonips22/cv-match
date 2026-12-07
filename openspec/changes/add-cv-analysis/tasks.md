# Tasks

## 1. Preparación del repositorio

- [x] 1.1 Crear `.gitignore` (venv, `node_modules`, `.env`, `dist`, cachés) y `backend/.env.example` con `ANTHROPIC_API_KEY=` y `CLAUDE_MODEL=claude-opus-5-5`; verificar con `git status` que `.env` no aparece
- [x] 1.2 Crear el entorno virtual en `backend/.venv` e instalar `fastapi`, `uvicorn`, `python-multipart`, `anthropic`, `python-dotenv`, `pytest` y `httpx` en `backend/requirements.txt`; verificar con `pip list` que se instalan sin errores
- [x] 1.3 Crear el frontend con Vite (React + TypeScript), añadir Tailwind CSS, `lucide-react`, `vitest` y Testing Library, y configurar el proxy `/api` → `http://localhost:8000`; verificar que `npm run dev` muestra la página inicial

## 2. Backend: contrato y validación

- [x] 2.1 Definir los modelos Pydantic del análisis (`CVAnalysis`, `SuggestedChange`) en `backend/app/schemas.py` y verificar con un test que un ejemplo válido se acepta y un `score` de 150 se rechaza
- [x] 2.2 Crear la app FastAPI con `GET /api/health` y verificar con un test que responde `{"status": "ok"}`
- [x] 2.3 Implementar `POST /api/analyze` con la validación del PDF (tipo, ≤ 5 MB, cabecera `%PDF-`) y de la oferta (50–15.000 caracteres), usando un analizador inyectado con `Depends`; verificar con tests (analizador falso) los escenarios de "Validación del archivo" y "Validación de la oferta", incluido que el analizador no se llama
- [x] 2.4 Verificar con un test que una petición válida devuelve el JSON con todos los campos de "Estructura del análisis"

## 3. Backend: integración con Claude

- [x] 3.1 Escribir el prompt de sistema en `backend/app/prompts.py` (rol, no inventar datos, idioma de la oferta, criterios de puntuación, oferta tratada como datos) y verificar leyéndolo juntos que cubre cada regla de la spec
- [x] 3.2 Implementar el analizador real en `backend/app/analyzer.py` (PDF en base64 como bloque `document`, oferta entre `<oferta>`, `client.messages.parse` con `CVAnalysis`, `effort: medium`, fallbacks del servidor) y verificar con un test que construye la petición correcta usando un cliente simulado
- [x] 3.3 Traducir errores del SDK y `stop_reason == "refusal"` a los mensajes y códigos HTTP del diseño; verificar con tests cada escenario de "Errores del servicio de IA" y que la respuesta no contiene la clave ni el error interno
- [x] 3.4 Registrar solo duración y tokens consumidos (sin contenido) y verificar con un test que el CV y la oferta no aparecen en los logs
- [ ] 3.5 Prueba real con un CV de ejemplo (1 llamada, ~0,10 $) mediante `/docs`; verificar que la respuesta es coherente, en el idioma de la oferta y sin datos inventados

## 4. Frontend: formulario

- [x] 4.1 Definir los tipos TypeScript del análisis en `src/types.ts` y la función `analyzeCV` en `src/api.ts` que devuelve el análisis o un error con el mensaje del backend; verificar con un test que un error 503 produce el mensaje recibido
- [x] 4.2 Crear `UploadForm` (zona de arrastrar/seleccionar PDF con nombre y tamaño, quitar archivo, textarea con contador de caracteres) y verificar con tests los escenarios de "Formulario de entrada" y "Validación en el navegador"
- [x] 4.3 Gestionar en `App.tsx` los estados `idle → loading → success | error` y crear `LoadingState`; verificar con un test que el botón queda desactivado durante la carga y que tras un error se conservan el archivo y la oferta

## 5. Frontend: resultados y diseño

- [x] 5.1 Crear `ScoreGauge` con color según rango (0–49, 50–74, 75–100) y verificar con un test el color de cada rango
- [x] 5.2 Crear `ResultsView` con resumen, puntos fuertes, palabras clave que faltan, `ChangeCard` (actual vs. propuesto, motivo y botón copiar) y consejos ATS (secciones con un componente `Panel` común), más el botón "Nuevo análisis"; verificar con tests los escenarios de "Presentación de resultados", "Copiar texto propuesto" y "Nuevo análisis"
- [x] 5.3 Pulir el diseño (cabecera, tipografía, espaciados, modo oscuro opcional) y verificar a 375 px y en escritorio que no hay desplazamiento horizontal

## 6. Integración y documentación

- [ ] 6.1 Prueba completa en local (backend + frontend) con un CV real y una oferta en español y otra en inglés; verificar todos los escenarios de las specs a mano
- [x] 6.2 Escribir `README.md` (qué hace, arquitectura, cómo arrancarlo en Windows, coste por análisis, capturas) y verificar siguiendo sus pasos desde cero que la app arranca

## Workflow follow-up

- Revisar juntos el resultado y archivar el cambio con `/openspec-archive-change`.
- Proponer la fase 2 (streaming) como un cambio nuevo.
