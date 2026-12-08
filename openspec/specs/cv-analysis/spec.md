# cv-analysis Specification

## Purpose

Analiza un currículum en PDF frente al texto de una oferta de trabajo y devuelve un análisis estructurado con la compatibilidad y los cambios recomendados para adaptar el CV a esa oferta.

## Requirements

### Requirement: Recepción del CV y la oferta
El sistema SHALL aceptar en una misma petición un archivo PDF con el currículum y el texto de la oferta de trabajo.

#### Scenario: Petición válida
- **WHEN** el cliente envía un PDF válido de hasta 5 MB y una oferta de entre 50 y 15.000 caracteres
- **THEN** el sistema responde con éxito y devuelve un análisis

### Requirement: Validación del archivo
El sistema SHALL rechazar archivos que no sean PDF o que superen 5 MB, con un mensaje de error en español y sin llamar a Claude.

#### Scenario: Archivo que no es PDF
- **WHEN** el cliente envía un archivo de imagen o de texto en lugar de un PDF
- **THEN** el sistema responde con un error de validación que indica que solo se aceptan PDF
- **AND** no se realiza ninguna llamada a Claude

#### Scenario: Archivo demasiado grande
- **WHEN** el cliente envía un PDF de más de 5 MB
- **THEN** el sistema responde con un error de validación que indica el tamaño máximo permitido

### Requirement: Validación de la oferta
El sistema SHALL rechazar ofertas vacías, de menos de 50 caracteres o de más de 15.000 caracteres, con un mensaje de error en español y sin llamar a Claude.

#### Scenario: Oferta vacía o demasiado corta
- **WHEN** el cliente envía una oferta vacía o con menos de 50 caracteres
- **THEN** el sistema responde con un error de validación que pide pegar la oferta completa

#### Scenario: Oferta demasiado larga
- **WHEN** el cliente envía una oferta de más de 15.000 caracteres
- **THEN** el sistema responde con un error de validación que indica la longitud máxima

### Requirement: Estructura del análisis
El sistema SHALL devolver el análisis con una estructura fija: puntuación de compatibilidad entera de 0 a 100, resumen, puntos fuertes, palabras clave que faltan, cambios sugeridos, consejos ATS y los idiomas detectados del CV y de la oferta.

#### Scenario: Análisis completo
- **WHEN** el análisis termina correctamente
- **THEN** la respuesta contiene `score` (entero 0-100), `summary`, `strengths`, `missing_keywords`, `suggested_changes`, `ats_tips`, `cv_language` y `offer_language`
- **AND** cada elemento de `suggested_changes` incluye `section`, `current_text`, `proposed_text` y `reason`

### Requirement: Idioma del análisis
El sistema SHALL redactar las explicaciones del análisis (resumen, puntos fuertes, nombres de sección, motivos y consejos ATS) en el idioma elegido por el usuario, independientemente del idioma de la oferta y del CV.

#### Scenario: CV en inglés y análisis en inglés
- **WHEN** el CV está en inglés y el usuario elige inglés
- **THEN** todos los textos del análisis están en inglés

#### Scenario: CV en inglés y análisis en español
- **WHEN** el CV está en inglés y el usuario elige español
- **THEN** las explicaciones están en español
- **AND** cada `proposed_text` y cada palabra clave de `missing_keywords` están en inglés

#### Scenario: CV en español y análisis en español
- **WHEN** el CV está en español y el usuario elige español
- **THEN** todos los textos del análisis están en español

#### Scenario: CV en español y análisis en inglés
- **WHEN** el CV está en español y el usuario elige inglés
- **THEN** las explicaciones están en inglés
- **AND** cada `proposed_text` y cada palabra clave de `missing_keywords` están en español

#### Scenario: Oferta en inglés
- **WHEN** la oferta está escrita en inglés y el usuario elige español
- **THEN** las explicaciones están en español, no en el idioma de la oferta

### Requirement: Fidelidad al CV original
El sistema MUST NOT proponer cambios que añadan experiencia, títulos, certificaciones, empresas, fechas o cifras que no aparezcan en el CV original.

#### Scenario: Requisito de la oferta que el candidato no cumple
- **WHEN** la oferta pide una tecnología que no aparece en el CV
- **THEN** el análisis la incluye en `missing_keywords`
- **AND** ningún `proposed_text` afirma que el candidato tiene experiencia en ella

### Requirement: Privacidad de los datos
El sistema MUST NOT guardar el CV, la oferta ni el análisis en disco, base de datos ni registros (logs).

#### Scenario: Análisis terminado
- **WHEN** el sistema devuelve un análisis
- **THEN** no queda ninguna copia del CV, la oferta ni el resultado en el servidor

### Requirement: Errores del servicio de IA
El sistema SHALL traducir los fallos del servicio de IA a mensajes en español comprensibles, sin exponer detalles internos ni la clave de la API.

#### Scenario: Saldo de la API agotado
- **WHEN** Claude rechaza la petición porque se ha alcanzado el límite de gasto
- **THEN** el sistema responde con un error que indica que el servicio no está disponible temporalmente por límite de uso

#### Scenario: Servicio no disponible
- **WHEN** Claude no responde, hay un error de red o se supera el límite de peticiones tras los reintentos
- **THEN** el sistema responde con un error que invita a intentarlo de nuevo más tarde

#### Scenario: PDF ilegible
- **WHEN** Claude no puede leer el PDF (dañado, protegido o sin contenido)
- **THEN** el sistema responde con un error que pide subir otro PDF

#### Scenario: Petición rechazada por el modelo
- **WHEN** Claude rechaza generar el análisis
- **THEN** el sistema responde con un error que indica que no se ha podido analizar ese contenido

### Requirement: Idioma de las propuestas y palabras clave
El sistema SHALL escribir cada texto propuesto (`proposed_text`) y cada palabra clave que falta (`missing_keywords`) en el idioma principal del CV, para que puedan incorporarse al CV sin traducirlos. Los nombres propios de tecnologías y productos no se traducen.

#### Scenario: CV en español con oferta en inglés
- **WHEN** el CV está en español y la oferta pide "Cloud infrastructure" y "Docker"
- **THEN** `missing_keywords` contiene "Infraestructura en la nube" y "Docker"
- **AND** cada `proposed_text` está en español

### Requirement: Idiomas detectados
El sistema SHALL indicar el idioma principal del CV (`cv_language`) y el de la oferta (`offer_language`) como códigos ISO 639-1 en minúsculas, para que el cliente pueda avisar cuando no coinciden.

#### Scenario: Idiomas distintos
- **WHEN** el CV está en español y la oferta en inglés
- **THEN** la respuesta contiene `cv_language` igual a `es` y `offer_language` igual a `en`

### Requirement: Selección del idioma del análisis
El sistema SHALL aceptar en la petición el idioma del análisis con los valores `es` o `en`, usar `es` cuando no se indique y rechazar cualquier otro valor sin llamar a Claude.

#### Scenario: Idioma no indicado
- **WHEN** el cliente no envía el idioma
- **THEN** el análisis se redacta en español

#### Scenario: Idioma no admitido
- **WHEN** el cliente envía un idioma distinto de `es` o `en`
- **THEN** el sistema responde con un error de validación en español que indica los idiomas disponibles
- **AND** no se realiza ninguna llamada a Claude

### Requirement: Compatibilidad con el modelo configurado
El sistema SHALL funcionar con cualquiera de los modelos admitidos en la configuración (Opus 5.5, Sonnet 5.5 y Haiku 5.5), usando solo las funciones que cada modelo admite.

#### Scenario: Modelo sin respaldo ante rechazos
- **WHEN** el modelo configurado es Haiku 5.5
- **THEN** la petición a Claude no incluye el respaldo ante rechazos y el análisis se completa
