# Proposal

## Why

Adaptar un currículum a cada oferta de trabajo lleva tiempo, y muchos CVs se descartan en los filtros automáticos (ATS) porque no usan las palabras clave de la oferta. Esta primera fase crea el núcleo de la aplicación: el usuario sube su CV en PDF, pega una oferta y recibe un análisis claro y accionable generado por Claude. Es además la base de aprendizaje del proyecto (prompts, entrada de PDF y respuesta estructurada en JSON).

## What Changes

- Nuevo backend que recibe un CV en PDF y el texto de una oferta, valida la entrada y pide a Claude un análisis con un formato fijo (JSON validado).
- El análisis incluye: puntuación de compatibilidad (0-100), resumen, puntos fuertes, palabras clave que faltan, cambios concretos sugeridos (sección, texto actual, propuesta y motivo) y consejos para pasar filtros ATS.
- Las sugerencias nunca inventan experiencia, títulos ni datos que no estén en el CV.
- Errores comprensibles para el usuario: archivo no válido, demasiado grande, oferta vacía, saldo de la API agotado o servicio no disponible.
- Nueva interfaz web con formulario (subida de PDF + texto de la oferta), estado de carga y presentación visual de los resultados.
- Los CVs se procesan en memoria y no se guardan.

**Fuera de alcance (fases posteriores):**
- Ver la respuesta mientras se genera (streaming).
- Investigar la empresa en la web (tool use).
- Conjunto de evaluaciones (evals) para medir la calidad del prompt.
- Generar carta de presentación o descargar un CV reescrito.
- Despliegue público, límite de uso por visitante y modo demo.
- Cuentas de usuario, historial o almacenamiento de análisis.
- Formatos distintos de PDF (DOCX, imágenes).

## Capabilities

### New Capabilities
- `cv-analysis`: recibir un CV en PDF y una oferta, validar la entrada y devolver un análisis estructurado de compatibilidad y mejoras, con sus errores.
- `analysis-interface`: la experiencia web para enviar el CV y la oferta, esperar el resultado y leer el análisis.

### Modified Capabilities
<!-- Ninguna: es la primera fase del proyecto. -->

## Impact

- Código nuevo: `/backend` (API en Python) y `/frontend` (aplicación web).
- Dependencias nuevas: SDK `anthropic`, FastAPI y su servidor, librerías de React/Vite/Tailwind.
- Sistema externo: Claude API (coste real por análisis, presupuesto de 5 EUR).
- Configuración: variable `ANTHROPIC_API_KEY` en `backend/.env` (excluida de git).
