# Tasks

## 1. Backend: entrada, esquema y prompt

- [x] 1.1 Añadir el campo `language` (`es` | `en`, por defecto `es`) a `POST /api/analyze`, validarlo antes de llamar a Claude y pasarlo al analizador; verificar con tests los escenarios "Idioma no indicado" e "Idioma no admitido" (el analizador falso no se llama) y que `en` llega al analizador
- [x] 1.2 Añadir `cv_language` y `offer_language` al principio de `CVAnalysis`; verificar con un test que el ejemplo válido los incluye y que el endpoint los devuelve
- [x] 1.3 Cambiar la regla de idioma del prompt de sistema y añadir a `build_user_text` la sección de idioma (explicaciones en el idioma elegido; `proposed_text` y `missing_keywords` en el idioma del CV); verificar con tests que el texto para `es` y para `en` contiene las instrucciones correctas y que el prompt de sistema no depende del idioma
- [x] 1.4 Pasar `language` desde `ClaudeAnalyzer.analyze` al mensaje y enviar `fallbacks` solo a los modelos que lo admiten; verificar con el cliente falso que la petición incluye la instrucción del idioma, que con Haiku no se envían `betas` ni `fallbacks`, y que todos los tests del backend pasan

## 2. Frontend: selector y aviso

- [x] 2.1 Añadir el tipo `Language` y los campos de idioma a `CVAnalysis`, y enviar `language` en `analyzeCV`; verificar con un test que el `FormData` incluye el idioma
- [x] 2.2 Crear el selector "Español / English" (`radiogroup`) en `UploadForm`, con el estado en `App.tsx` y sin reiniciarlo en "Nuevo análisis"; verificar con tests los escenarios "Valor por defecto", "Elegir inglés", "Se conserva tras un error" y "Nuevo análisis"
- [x] 2.3 Crear `LanguageNotice` y mostrarlo en `ResultsView`; verificar con tests los escenarios "CV y oferta en idiomas distintos" y "Mismo idioma"
- [x] 2.4 Comprobar el diseño del selector y del aviso a 375 px y en escritorio, sin desplazamiento horizontal, y actualizar las capturas de `docs/`

## 3. Verificación real y documentación

- [ ] 3.1 Prueba real con los 4 casos (CV en español y en inglés × análisis en español y en inglés); verificar en cada uno el idioma de las explicaciones, de `proposed_text` y de `missing_keywords`, y el aviso cuando los idiomas no coinciden
- [x] 3.2 Actualizar `README.md` (selector de idioma, campo `language`, campos de idioma de la respuesta y cambio de modelo) y verificar que la descripción coincide con el comportamiento

### Pendiente de la tarea 3.1 (anotado el 2026-12-07)

- Probado con Sonnet 5.5: CV en inglés + oferta en inglés + análisis en español → correcto (20 s, ≈ 0,04 $).
- Falta probar: CV en español + oferta en inglés + análisis en English (explicaciones en inglés; propuestas y palabras clave en español; debe salir el aviso de idiomas distintos).
- Falta probar: CV en inglés + oferta en español + análisis en Español (propuestas y palabras clave en inglés; debe salir el aviso).
- Opcional: CV en español + análisis en español (todo en español).

## Workflow follow-up

- Archivar el cambio con `/openspec-archive-change` tras la revisión.
