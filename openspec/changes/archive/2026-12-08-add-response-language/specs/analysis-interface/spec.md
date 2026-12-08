# Spec Delta

## ADDED Requirements

### Requirement: Selector de idioma del análisis
La interfaz SHALL ofrecer en el formulario un selector con las opciones "Español" e "English" para elegir el idioma del análisis, con "Español" seleccionado por defecto, y enviar la opción elegida junto con el CV y la oferta.

#### Scenario: Valor por defecto
- **WHEN** el usuario abre el formulario
- **THEN** la opción "Español" está seleccionada

#### Scenario: Elegir inglés
- **WHEN** el usuario selecciona "English" y pulsa analizar
- **THEN** la petición se envía con el idioma `en`

#### Scenario: Se conserva tras un error
- **WHEN** el análisis falla después de elegir "English"
- **THEN** el selector sigue en "English" para volver a intentarlo

#### Scenario: Nuevo análisis
- **WHEN** el usuario ha elegido "English" y pulsa "Nuevo análisis"
- **THEN** el formulario se vacía pero el selector sigue en "English"

### Requirement: Aviso de idiomas distintos
La interfaz SHALL mostrar en los resultados un aviso cuando el idioma del CV y el de la oferta no coinciden, recomendando adjuntar el CV en el idioma de la oferta.

#### Scenario: CV y oferta en idiomas distintos
- **WHEN** el análisis indica que el CV está en español y la oferta en inglés
- **THEN** se muestra un aviso que nombra ambos idiomas y recomienda adjuntar el CV en inglés

#### Scenario: Mismo idioma
- **WHEN** el CV y la oferta están en el mismo idioma
- **THEN** no se muestra ningún aviso de idioma
