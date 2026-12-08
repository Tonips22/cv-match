# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
