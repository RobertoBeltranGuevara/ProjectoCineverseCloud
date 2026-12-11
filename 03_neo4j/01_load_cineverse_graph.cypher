// ============================================================================
// Módulo 3: Grafo Social y Catálogo en Neo4j (cineverse_graph)
// DDL (Constraints) + DML Idempotente (MERGE)
// Carga: 8 Usuarios, 8 Películas, Directores (:Person), Géneros (:Genre)
// ============================================================================

// 1. Restricciones de Unicidad (DDL)
CREATE CONSTRAINT user_id_unique IF NOT EXISTS
FOR (u:User) REQUIRE u.userId IS UNIQUE;

CREATE CONSTRAINT movie_id_unique IF NOT EXISTS
FOR (m:Movie) REQUIRE m.movieId IS UNIQUE;

CREATE CONSTRAINT person_name_unique IF NOT EXISTS
FOR (p:Person) REQUIRE p.name IS UNIQUE;

CREATE CONSTRAINT genre_name_unique IF NOT EXISTS
FOR (g:Genre) REQUIRE g.name IS UNIQUE;

// 2. Nodos :User (8 usuarios)
UNWIND [
  { userId: "USR-001", username: "roberto_dev", country: "MX" },
  { userId: "USR-002", username: "ana_cinema", country: "MX" },
  { userId: "USR-003", username: "carlos_fx", country: "CO" },
  { userId: "USR-004", username: "valeria_m", country: "AR" },
  { userId: "USR-005", username: "diego_stream", country: "MX" },
  { userId: "USR-006", username: "lucia_n", country: "ES" },
  { userId: "USR-007", username: "mateo_r", country: "CL" },
  { userId: "USR-008", username: "sofia_v", country: "MX" }
] AS row
MERGE (u:User { userId: row.userId })
SET u.username = row.username,
    u.country = row.country;

// 3. Nodos :Movie (8 películas)
UNWIND [
  { movieId: "MOV-001", title: "Horizonte Cuántico", releaseYear: 2024 },
  { movieId: "MOV-002", title: "Ecos de Nebulosa", releaseYear: 2023 },
  { movieId: "MOV-003", title: "Órbita Silenciosa", releaseYear: 2021 },
  { movieId: "MOV-004", title: "Código Carmesí", releaseYear: 2025 },
  { movieId: "MOV-005", title: "Crónicas del Pacífico", releaseYear: 2020 },
  { movieId: "MOV-006", title: "El Último Algoritmo", releaseYear: 2024 },
  { movieId: "MOV-007", title: "Cenizas de Marte", releaseYear: 2022 },
  { movieId: "MOV-008", title: "Sombras en Veracruz", releaseYear: 2023 }
] AS row
MERGE (m:Movie { movieId: row.movieId })
SET m.title = row.title,
    m.releaseYear = row.releaseYear;

// 4. Nodos :Person (Directores) y relación [:DIRECTED]
UNWIND [
  { director: "Alejandro Mendoza", country: "MX", movieId: "MOV-001" },
  { director: "Clara Vance", country: "CA", movieId: "MOV-002" },
  { director: "Javier Soler", country: "ES", movieId: "MOV-003" },
  { director: "Martín Salgado", country: "AR", movieId: "MOV-004" },
  { director: "Andrea Paredes", country: "CL", movieId: "MOV-005" },
  { director: "Alejandro Mendoza", country: "MX", movieId: "MOV-006" },
  { director: "Marcus Chen", country: "US", movieId: "MOV-007" },
  { director: "Renata Domínguez", country: "MX", movieId: "MOV-008" }
] AS row
MERGE (p:Person { name: row.director })
SET p.country = row.country
WITH p, row
MATCH (m:Movie { movieId: row.movieId })
MERGE (p)-[:DIRECTED]->(m);

// 5. Nodos :Genre y relación [:IN_GENRE]
UNWIND [
  { movieId: "MOV-001", genres: ["Sci-Fi", "Thriller"] },
  { movieId: "MOV-002", genres: ["Sci-Fi", "Drama"] },
  { movieId: "MOV-003", genres: ["Sci-Fi", "Mystery"] },
  { movieId: "MOV-004", genres: ["Crime", "Drama"] },
  { movieId: "MOV-005", genres: ["Documentary", "History"] },
  { movieId: "MOV-006", genres: ["Thriller", "Drama"] },
  { movieId: "MOV-007", genres: ["Sci-Fi", "Action"] },
  { movieId: "MOV-008", genres: ["Mystery", "Crime"] }
] AS row
MATCH (m:Movie { movieId: row.movieId })
UNWIND row.genres AS gName
MERGE (g:Genre { name: gName })
MERGE (m)-[:IN_GENRE]->(g);

// 6. Red Social [:FOLLOWS]
UNWIND [
  { from: "USR-001", to: "USR-002", since: "2025-05-01" },
  { from: "USR-001", to: "USR-003", since: "2025-06-12" },
  { from: "USR-002", to: "USR-004", since: "2025-07-01" },
  { from: "USR-003", to: "USR-005", since: "2025-08-19" },
  { from: "USR-004", to: "USR-006", since: "2025-09-10" },
  { from: "USR-005", to: "USR-007", since: "2025-10-03" },
  { from: "USR-006", to: "USR-008", since: "2025-11-15" },
  { from: "USR-002", to: "USR-008", since: "2025-11-20" },
  { from: "USR-007", to: "USR-001", since: "2025-12-01" }
] AS row
MATCH (u1:User { userId: row.from }), (u2:User { userId: row.to })
MERGE (u1)-[f:FOLLOWS]->(u2)
SET f.since = row.since;

// 7. Interacciones [:WATCHED] y [:RATED {score}]
UNWIND [
  { userId: "USR-001", movieId: "MOV-001", minutes: 138, score: 5 },
  { userId: "USR-001", movieId: "MOV-002", minutes: 124, score: 4 },
  { userId: "USR-002", movieId: "MOV-001", minutes: 138, score: 5 },
  { userId: "USR-002", movieId: "MOV-004", minutes: 119, score: 5 },
  { userId: "USR-002", movieId: "MOV-008", minutes: 112, score: 4 },
  { userId: "USR-003", movieId: "MOV-004", minutes: 119, score: 4 },
  { userId: "USR-003", movieId: "MOV-006", minutes: 131, score: 5 },
  { userId: "USR-003", movieId: "MOV-003", minutes: 105, score: 3 },
  { userId: "USR-004", movieId: "MOV-002", minutes: 124, score: 4 },
  { userId: "USR-004", movieId: "MOV-007", minutes: 145, score: 5 },
  { userId: "USR-006", movieId: "MOV-006", minutes: 131, score: 5 },
  { userId: "USR-008", movieId: "MOV-008", minutes: 112, score: 5 }
] AS row
MATCH (u:User { userId: row.userId }), (m:Movie { movieId: row.movieId })
MERGE (u)-[w:WATCHED]->(m)
SET w.minutes = row.minutes
MERGE (u)-[r:RATED]->(m)
SET r.score = row.score;
