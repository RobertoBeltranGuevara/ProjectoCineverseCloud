// ============================================================================
// Módulo 3: Consultas Cypher y Profiling (ejecutar en Neo4j Browser para capturar PROFILE)
// ============================================================================

// Consulta 1: Recomendación social colaborativa
// Películas calificadas con 4 o más por amigos que sigo (USR-001) y aún no he visto.
PROFILE
MATCH (me:User { userId: "USR-001" })-[:FOLLOWS]->(friend:User)-[r:RATED]->(rec:Movie)
WHERE r.score >= 4
  AND NOT (me)-[:WATCHED]->(rec)
RETURN rec.movieId AS movieId,
       rec.title AS title,
       collect(DISTINCT friend.username) AS recommendedBy,
       round(avg(r.score), 2) AS avgFriendScore,
       count(DISTINCT friend) AS friendVotes
ORDER BY avgFriendScore DESC, friendVotes DESC;

// Consulta 2: Cálculo de camino mínimo con shortestPath()
// Camino más corto en la red social entre USR-001 y USR-007 (o entre un usuario y una película).
PROFILE
MATCH (start:User { userId: "USR-001" }), (target:User { userId: "USR-007" }),
      p = shortestPath((start)-[:FOLLOWS*..6]->(target))
RETURN p, length(p) AS hops, [n IN nodes(p) | n.username] AS pathUsers;

// Variante adicional: Camino mínimo entre un usuario (USR-001) y una película (MOV-007)
PROFILE
MATCH (u:User { userId: "USR-001" }), (m:Movie { movieId: "MOV-007" }),
      p = shortestPath((u)-[:FOLLOWS|WATCHED|RATED*..6]-(m))
RETURN p, length(p) AS hops;
