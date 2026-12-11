# Cineverse Cloud — Plataforma Políglota NoSQL

Prototipo funcional basado en **Persistencia Políglota NoSQL** para streaming multimedia y grafo social, integrando **XML/XPath/XQuery**, **MongoDB**, **Neo4j**, análisis de **Sharding / Replica Sets / Teorema CAP** y un script integrador en **Python**.

---

## Estructura del Repositorio

```text
cineverse-cloud/
├── docker-compose.yml                      # Contenedores locales para MongoDB 7 y Neo4j 5
├── README.md                               # Guía de ejecución y arquitectura
├── 01_xml_xquery/
│   ├── syndication_feed.xml                # Feed heterogéneo con 6 películas y distintas distribuidoras
│   ├── xpath_1_4k_esmx.xq                  # XPath 1: títulos 4K-HDR con audio es-MX
│   ├── xpath_2_scifi_directors.xq          # XPath 2: directores premiados en Sci-Fi
│   ├── transform_flwor.xq                  # XQuery FLWOR -> JSON (BaseX)
│   ├── transform_flwor_xml.xq              # XQuery FLWOR -> XML estándar (BaseX / Saxon)
│   └── verify_xml.py                       # Validación rápida en Python sin dependencias externas
├── 02_mongodb/
│   ├── justificacion_modelo.md             # Embebido vs. Referencia
│   ├── 01_seed_cineverse_db.js             # Carga inicial (10 users, 10 media_catalog, 15 playback_sessions)
│   ├── 02_crud_operaciones.js              # $elemMatch + $push/$each/$slice (-5)
│   ├── 03_aggregations.js                  # Top 5 con $lookup + conteo/promedio por género con $unwind
│   └── 04_index_explain.js                 # Índice compuesto y comparativa COLLSCAN -> IXSCAN
├── 03_neo4j/
│   ├── 01_load_cineverse_graph.cypher      # Constraints + MERGE (8 usuarios, 8 películas, relaciones)
│   └── 02_queries_profile.cypher           # Recomendación social + shortestPath() con PROFILE
├── 04_arquitectura_cap/
│   └── analisis_distribucion_cap.md        # Shard Key, Replica Set (3 nodos, w: 'majority') y Matriz CAP
├── 05_integracion/
│   ├── .env.example                        # Variables de conexión (local o Atlas/AuraDB)
│   ├── requirements.txt                    # Dependencias Python (pymongo, neo4j, python-dotenv)
│   ├── integrate_cineverse.py              # Script End-to-End: XML -> MongoDB -> Neo4j -> Recomendación
│   └── bootstrap_databases.py              # Carga Neo4j y verifica explain() desde Python
└── evidencias/                             # Carpeta sugerida para capturas de explain() y PROFILE
```

---

## Guía de Ejecución Rápida (Local con Docker)

### 1. Levantar MongoDB y Neo4j
Desde `cineverse-cloud/`:
```powershell
docker compose up -d
```
- **MongoDB:** `mongodb://localhost:27017`
- **Neo4j Browser:** `http://localhost:7474` (Usuario: `neo4j` / Contraseña: `cineverse123`)
- Para cambiar la contraseña local de Neo4j, configura `NEO4J_PASSWORD` antes de iniciar Docker Compose. La contraseña predeterminada es solo para desarrollo local.

*(Si usas **MongoDB Atlas** y **Neo4j AuraDB**, copia `05_integracion/.env.example` a `05_integracion/.env` con tus credenciales en la nube).*

---

### 2. Ejecutar Módulo 1 (XML, XPath y XQuery)
- **Validación rápida en Python:**
  ```powershell
  python 01_xml_xquery/verify_xml.py
  ```
- **En BaseX (GUI o CLI):** abre `01_xml_xquery/syndication_feed.xml` y ejecuta:
  - `xpath_1_4k_esmx.xq`
  - `xpath_2_scifi_directors.xq`
  - `transform_flwor.xq` (salida JSON) o `transform_flwor_xml.xq` (salida XML estándar)

---

### 3. Ejecutar Módulo 2 (MongoDB)
Con `mongosh` local o dentro del contenedor Docker (`cineverse-mongodb`):
```powershell
Get-Content 02_mongodb/01_seed_cineverse_db.js | docker exec -i cineverse-mongodb mongosh
Get-Content 02_mongodb/02_crud_operaciones.js | docker exec -i cineverse-mongodb mongosh
Get-Content 02_mongodb/03_aggregations.js | docker exec -i cineverse-mongodb mongosh
Get-Content 02_mongodb/04_index_explain.js | docker exec -i cineverse-mongodb mongosh
```
Guarda la salida o captura de `04_index_explain.js` en `evidencias/` mostrando el cambio de **`COLLSCAN` a `IXSCAN`**.

---

### 4. Ejecutar Módulo 3 (Neo4j)
1. Abre **Neo4j Browser** (`http://localhost:7474`) o ejecuta con `cypher-shell` / `bootstrap_databases.py`.
2. Carga `03_neo4j/01_load_cineverse_graph.cypher`.
3. Ejecuta las consultas de `03_neo4j/02_queries_profile.cypher` en Neo4j Browser y guarda las capturas del plan **`PROFILE`** en `evidencias/`.

---

### 5. Ejecutar Módulo 5 (Script End-to-End en Python)
Instala dependencias y ejecuta el flujo completo:
```powershell
python -m pip install -r 05_integracion/requirements.txt
python 05_integracion/bootstrap_databases.py
python 05_integracion/integrate_cineverse.py --movie-id MOV-011 --user-id USR-001
```
Esto leerá **`MOV-011` (Singularidad Cero)** desde `syndication_feed.xml`, la insertará en `cineverse_db.media_catalog`, creará su nodo y relaciones en Neo4j y mostrará en consola las recomendaciones sociales colaborativas para `USR-001`.
