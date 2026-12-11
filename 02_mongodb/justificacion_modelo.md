# Justificación del Modelo Documental en MongoDB (`cineverse_db`)

## Decisión: Documentos Embebidos vs. Referencias

### 1. Datos Embebidos en `media_catalog` (`cast`, `technical_specs`, `director`)
- **Patrón aplicado:** Embebido (desnormalización controlada).
- **Razón técnica:** Al renderizar la ficha de una película en la aplicación de streaming, se requieren simultáneamente título, géneros, reparto (`cast`) y especificaciones técnicas (`technical_specs` con resolución y pistas de audio).
- **Beneficio:**
  - Elimina los `JOIN` múltiples que saturaban la base relacional monolítica, permitiendo leer toda la ficha en **una sola operación I/O atómica**.
  - Son subdocumentos de **cardinalidad acotada** (un reparto principal o una lista de pistas de audio no crece indefinidamente, por lo que no hay riesgo de superar el límite BSON de 16 MB por documento).

### 2. Datos Embebidos en `users` (`recent_searches`)
- **Patrón aplicado:** Arreglo embebido acotado (`Bounded Array`).
- **Razón técnica:** El historial de últimas 5 búsquedas pertenece exclusivamente al usuario y se consulta junto con su perfil. Mediante `$push` + `$each` + `$slice: -5`, el tamaño del arreglo permanece constante y predecible.

### 3. Referencias en `playback_sessions` (`user_id`, `movie_id`)
- **Patrón aplicado:** Referencia manual (Normalización).
- **Razón técnica:** La telemetría de reproducción genera **millones de eventos históricos** de forma continua (cardinalidad no acotada / relación 1:N masiva).
- **Beneficio:**
  - Embeber sesiones dentro de `users` o `media_catalog` provocaría crecimiento ilimitado de documentos, fragmentación en disco y eventual violación del límite de 16 MB.
  - Al almacenarse en su propia colección referenciando `user_id` y `movie_id`, las escrituras de telemetría son rápidas (inserciones *append-only*) y permiten agregaciones analíticas bajo demanda con `$lookup`.
