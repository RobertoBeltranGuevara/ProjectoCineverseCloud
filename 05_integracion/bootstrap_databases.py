"""Script opcional de inicialización y verificación rápida desde Python.

Útil en Windows cuando no se tiene mongosh o cypher-shell en el PATH:
- Carga el grafo de Neo4j desde 03_neo4j/01_load_cineverse_graph.cypher.
- Verifica conexión a MongoDB y ejecuta la comparativa explain('executionStats')
  antes (COLLSCAN) y después (IXSCAN) si ya existen documentos en playback_sessions.
"""

from __future__ import annotations

import os
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from neo4j import GraphDatabase
from pymongo import MongoClient

ROOT_DIR = Path(__file__).resolve().parent.parent
CYPHER_LOAD_PATH = ROOT_DIR / "03_neo4j" / "01_load_cineverse_graph.cypher"


def load_neo4j_script(uri: str, user: str, password: str, database: str) -> None:
    raw = CYPHER_LOAD_PATH.read_text(encoding="utf-8")
    lines = [line for line in raw.splitlines() if not line.strip().startswith("//")]
    statements = [stmt.strip() for stmt in "\n".join(lines).split(";") if stmt.strip()]

    driver = GraphDatabase.driver(uri, auth=(user, password))
    try:
        driver.verify_connectivity()
        with driver.session(database=database) as session:
            for stmt in statements:
                session.run(stmt)
        print(f"[Neo4j] {len(statements)} sentencias Cypher ejecutadas correctamente.")
    finally:
        driver.close()


def verify_mongodb_explain(mongo_uri: str, db_name: str) -> None:
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
    try:
        db = client[db_name]
        count = db.playback_sessions.count_documents({})
        print(f"[MongoDB] Documentos actuales en playback_sessions: {count}")
        if count == 0:
            print("[MongoDB] Carga primero 02_mongodb/01_seed_cineverse_db.js con mongosh o Compass.")
            return

        db.playback_sessions.drop_indexes()
        query = {"country": "MX", "started_at": {"$gte": datetime(2026, 11, 1, tzinfo=timezone.utc)}}
        before = db.playback_sessions.find(query).sort("started_at", -1).explain()
        print("[MongoDB] Antes del índice -> stage:", before["queryPlanner"]["winningPlan"]["stage"])

        db.playback_sessions.create_index([("country", 1), ("started_at", -1)], name="idx_country_startedAt")
        after = db.playback_sessions.find(query).sort("started_at", -1).explain()
        print("[MongoDB] Después del índice -> stage:", after["queryPlanner"]["winningPlan"]["stage"])
    finally:
        client.close()


def main() -> None:
    load_dotenv(Path(__file__).parent / ".env")
    load_neo4j_script(
        os.getenv("NEO4J_URI", "bolt://localhost:7687"),
        os.getenv("NEO4J_USER", "neo4j"),
        os.getenv("NEO4J_PASSWORD", "cineverse123"),
        os.getenv("NEO4J_DATABASE", "neo4j"),
    )
    verify_mongodb_explain(
        os.getenv("MONGO_URI", "mongodb://localhost:27017"),
        os.getenv("MONGO_DB", "cineverse_db"),
    )


if __name__ == "__main__":
    main()
