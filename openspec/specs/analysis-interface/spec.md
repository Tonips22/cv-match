# analysis-interface Specification

## Purpose

Ofrece la experiencia web con la que el usuario envía su CV y una oferta, espera el resultado y lee el análisis de forma clara y visual.

## Requirements

### Requirement: Formulario de entrada
La interfaz SHALL ofrecer una zona para subir el CV en PDF (arrastrando o seleccionando el archivo) y un campo de texto para pegar la oferta.

#### Scenario: Archivo seleccionado
- **WHEN** el usuario arrastra o selecciona un PDF
- **THEN** la interfaz muestra el nombre y el tamaño del archivo y permite quitarlo

### Requirement: Validación en el navegador
La interfaz SHALL impedir el envío y mostrar el motivo cuando el archivo no es PDF, supera 5 MB o la oferta tiene menos de 50 caracteres.

#### Scenario: Formulario incompleto
- **WHEN** falta el PDF o la oferta es demasiado corta
- **THEN** el botón de analizar está desactivado y se indica qué falta

#### Scenario: Archivo no válido
- **WHEN** el usuario selecciona un archivo que no es PDF o supera 5 MB
- **THEN** la interfaz muestra un mensaje de error junto a la zona de subida y no acepta el archivo

### Requirement: Estado de carga
La interfaz SHALL indicar que el análisis está en curso y evitar envíos duplicados mientras tanto.

#### Scenario: Análisis en curso
- **WHEN** el usuario pulsa analizar
- **THEN** se muestra un indicador de progreso con un mensaje de espera
- **AND** el botón de analizar queda desactivado hasta recibir la respuesta

### Requirement: Presentación de resultados
La interfaz SHALL mostrar la puntuación de forma visual y presentar en bloques separados el resumen, los puntos fuertes, las palabras clave que faltan, los cambios sugeridos y los consejos ATS.

#### Scenario: Resultado recibido
- **WHEN** llega un análisis correcto
- **THEN** se muestra la puntuación como indicador visual con color según el rango (baja, media, alta)
- **AND** cada cambio sugerido muestra el texto actual y el propuesto uno junto al otro, con el motivo

### Requirement: Copiar texto propuesto
La interfaz SHALL permitir copiar al portapapeles el texto propuesto de cada cambio sugerido.

#### Scenario: Copiar una sugerencia
- **WHEN** el usuario pulsa el botón de copiar de un cambio sugerido
- **THEN** el texto propuesto se copia al portapapeles y se confirma visualmente

### Requirement: Mostrar errores
La interfaz SHALL mostrar en español los errores devueltos por el sistema y permitir reintentar sin perder el archivo ni la oferta introducidos.

#### Scenario: Error del servidor
- **WHEN** el análisis falla
- **THEN** se muestra el mensaje de error recibido
- **AND** el formulario conserva el PDF y la oferta para volver a intentarlo

### Requirement: Nuevo análisis
La interfaz SHALL permitir empezar un análisis nuevo desde la pantalla de resultados.

#### Scenario: Empezar de nuevo
- **WHEN** el usuario pulsa "Nuevo análisis"
- **THEN** se vuelve al formulario vacío

### Requirement: Diseño adaptable
La interfaz SHALL poder usarse en pantallas de escritorio y de móvil sin desplazamiento horizontal.

#### Scenario: Pantalla de móvil
- **WHEN** la aplicación se abre en una pantalla de 375 px de ancho
- **THEN** todos los elementos se muestran en una columna, legibles y sin desplazamiento horizontal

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
