# Módulo 4: Análisis Técnico de Distribución, Escalabilidad y Teorema CAP

---

## 1. Selección de Shard Key para `playback_sessions`

La colección `playback_sessions` registra millones de eventos diarios de telemetría de reproducción. Se comparan dos candidatas de *Shard Key* para distribuir esta colección en un clúster particionado (*Sharded Cluster*) de MongoDB:

| Criterio | Candidata A: Clave Monótona (`started_at` o `_id`) | Candidata B: Clave Compuesta Zonal (`{ country: 1, user_id: "hashed" }`) |
| :--- | :--- | :--- |
| **Distribución de escrituras** | **Desbalanceada (*Hotspotting*):** Todos los valores nuevos crecen en una sola dirección, por lo que el 100 % de las inserciones recae en el *chunk* superior de un único shard. | **Uniforme:** El prefijo `country` agrupa por región (habilitando *Zone Sharding*) y el sufijo `user_id: "hashed"` dispersa aleatoriamente las inserciones entre todos los shards de esa zona. |
| **Cuellos de botella** | Saturación de CPU/IOPS en el último shard mientras los demás shards permanecen ociosos; riesgo de *jumbo chunks* indivisibles. | **Evita cuellos de botella de escritura:** Múltiples `mongos` escriben en paralelo hacia distintos shards sin saturar uno solo. |
| **Localidad y cumplimiento** | Nula; datos de usuarios de cualquier país se mezclan en el último rango temporal. | Alta; permite anclar shards por región geográfica (`MX`, `US`, `ES`, etc.) reduciendo latencia de lectura/escritura y cumpliendo soberanía de datos. |
| **Consultas por rango/usuario** | Buena para rangos globales de fecha, pero costosa para historial por usuario (*scatter-gather*). | Muy eficiente para consultar historial de sesiones por país y usuario (`targeted query`). |

### Conclusión Arquitectónica
Se elige la clave compuesta zonal **`{ country: 1, user_id: "hashed" }`** porque resuelve el problema crítico de escalabilidad horizontal en cargas *write-heavy* de telemetría: elimina el *hotspotting* de las claves monótonas, mantiene alta cardinalidad mediante el hash de `user_id` y habilita segmentación geográfica por `country`.

---

## 2. Replica Set de 3 Nodos, `writeConcern` y Elección Automática

Para garantizar alta disponibilidad y tolerancia a fallos en cada shard (o base principal), se despliega un **Replica Set de 3 nodos**: **1 Primario** y **2 Secundarios**.

```mermaid
flowchart LR
    App["Aplicación / mongos"] -->|"Escritura con writeConcern: { w: 'majority' }"| P["Nodo Primario (R/W)"]
    P -->|"Replicación asíncrona de Oplog"| S1["Secundario 1 (R/O)"]
    P -->|"Replicación asíncrona de Oplog"| S2["Secundario 2 (R/O)"]
    S1 -.->|"Heartbeat cada 2s"| P
    S2 -.->|"Heartbeat cada 2s"| P
    S1 -.->|"Heartbeat / Voto"| S2
```

### Papel de `writeConcern: { w: 'majority' }`
- El cliente recibe confirmación de éxito **únicamente cuando la escritura ha sido aplicada en el Primario y replicada al menos a la mayoría de los nodos con derecho a voto** (en un clúster de 3 nodos, mayoría = **2 de 3 nodos**).
- **Garantía:** Si el Primario cae inmediatamente después de confirmar la operación al cliente, al menos uno de los Secundarios sobrevivientes ya conserva el registro en su *oplog*, evitando pérdida de datos (*rollback*) durante una elección.

### Proceso de Elección Automática (*Failover*) ante caída del Primario
1. **Detección por *Heartbeats*:** Los nodos intercambian latidos (*heartbeats*) cada 2 segundos. Si el Primario deja de responder durante el tiempo límite de elección (*electionTimeoutMillis*, por defecto 10 segundos), los Secundarios lo declaran inalcanzable.
2. **Convocatoria de Elección:** El Secundario elegible con el *oplog* más reciente solicita votos a los demás miembros del Replica Set.
3. **Consenso y Promoción:** Para ganar la elección se requiere **mayoría de votos** (2 de 3). Si un nodo resulta elegido, se promueve automáticamente a **nuevo Primario** y comienza a aceptar escrituras; los clientes con drivers compatibles redirigen sus operaciones tras una breve pausa (usualmente < 12 segundos).
4. **Reintegración:** Cuando el antiguo Primario se recupera, vuelve a unirse al Replica Set en rol de **Secundario** y sincroniza su *oplog* con el nuevo Primario.

---

## 3. Matriz CAP Simplificada por Dominio de Negocio

Ante una partición de red (**P**), un sistema distribuido debe priorizar **Consistencia (C)** o **Disponibilidad (A)**:

| Dominio en Cineverse Cloud | Clasificación CAP | Modelo de Consistencia | Comportamiento ante Partición de Red (P) | Justificación de Negocio |
| :--- | :---: | :---: | :--- | :--- |
| **Catálogo y Streaming Multimedia** (`media_catalog`, `playback_sessions`, recomendaciones) | **AP** | **BASE** (*Basically Available, Soft state, Eventual consistency*) | Mantiene el servicio **disponible** sirviendo catálogo desde réplicas secundarias o nodos locales, aceptando propagación eventual de cambios menores (ej. nuevas calificaciones o descripciones). | En streaming, la prioridad absoluta es evitar caídas de reproducción y mantener baja latencia; que una nueva reseña tarde pocos segundos en reflejarse es aceptable. |
| **Facturación, Pagos y Licencias DRM** (`billing`, `subscriptions`, `rights`) | **CP** | **ACID** (*Atomicity, Consistency, Isolation, Durability*) | Rechaza o bloquea escrituras en el lado aislado si no logra consenso mayoritario (`w: 'majority'`), evitando lecturas/escrituras obsoletas o conflictivas. | No se puede tolerar doble cobro, renovación inconsistente de suscripciones o emisión de licencias de contenido fuera de contrato; la integridad financiera y legal prima sobre la disponibilidad temporal. |
