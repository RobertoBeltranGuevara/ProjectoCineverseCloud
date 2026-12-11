"""Módulo 5: Script Integrador End-to-End (XML -> MongoDB -> Neo4j -> Recomendación).

Flujo:
1. Lee una película desde 01_xml_xquery/syndication_feed.xml (por defecto MOV-011).
2. La inserta/actualiza en MongoDB (cineverse_db.media_catalog).
3. Crea su nodo (:Movie) y relaciones [:DIRECTED] / [:IN_GENRE] en Neo4j.
4. Ejecuta la consulta de recomendación social colaborativa en Neo4j e imprime resultados.
"""

from __future__ import annotations

import argparse
import os
import xml.etree.ElementTree as ET
from pathlib import Path

from dotenv import load_dotenv
from neo4j import GraphDatabase
from pymongo import MongoClient

ROOT_DIR = Path(__file__).resolve().parent.parent
XML_PATH = ROOT_DIR / "01_xml_xquery" / "syndication_feed.xml"


def parse_movie_from_xml(xml_path: Path, movie_id: str) -> dict:
    """Extrae y normaliza una película del feed XML heterogéneo."""
    tree = ET.parse(xml_path)
    root = tree.getroot()

    movie_el = root.find(f"./movie[@id='{movie_id}']")
    if movie_el is None:
        raise ValueError(f"No se encontró la película '{movie_id}' en {xml_path}")

    director_el = movie_el.find("director")
    director_doc = {
        "name": director_el.text.strip() if director_el is not None and director_el.text else "Desconocido",
        "country": director_el.attrib.get("country", "N/A") if director_el is not None else "N/A",
    }
    if director_el is not None and "award" in director_el.attrib:
        director_doc["award"] = director_el.attrib["award"]

    specs_el = movie_el.find("technicalSpecs")
    if specs_el is None:
        specs_el = movie_el.find("streamProfile")

    subtitles_text = specs_el.findtext("subtitles", default="") if specs_el is not None else ""
    subtitles = [s.strip() for s in subtitles_text.split(",") if s.strip()]

    return {
        "_id": movie_el.attrib["id"],
        "title": movie_el.findtext("title", default="").strip(),
        "release_year": int(movie_el.attrib["releaseYear"]),
        "genres": [g.text.strip() for g in movie_el.findall("genres/genre") if g.text],
        "critic_rating": float(movie_el.findtext("criticRating", default="0")),
        "distributor": movie_el.attrib.get("distributor", "Unknown"),
        "director": director_doc,
        "cast": [
            {"actor": a.text.strip(), "role": a.attrib.get("role", "Cast")}
            for a in movie_el.findall("castList/actor")
            if a.text
        ],
        "technical_specs": {
            "resolution": specs_el.findtext("resolution", default="1080p") if specs_el is not None else "1080p",
            "duration_minutes": int(specs_el.findtext("durationMinutes", default="0") if specs_el is not None else 0),
            "audio_tracks": [
                {"lang": t.attrib.get("lang"), "format": t.attrib.get("format")}
                for t in (specs_el.findall("audioTracks/track") if specs_el is not None else [])
            ],
            "subtitles": subtitles,
        },
    }


def upsert_movie_mongodb(movie_doc: dict, mongo_uri: str, db_name: str) -> None:
    """Inserta o actualiza el documento de la película en MongoDB."""
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
    try:
        db = client[db_name]
        result = db.media_catalog.replace_one({"_id": movie_doc["_id"]}, movie_doc, upsert=True)
        action = "actualizada" if result.matched_count else "insertada"
        print(f"[MongoDB] Película {movie_doc['_id']} ('{movie_doc['title']}') {action} en {db_name}.media_catalog.")
    finally:
        client.close()


def sync_and_recommend_neo4j(
    movie_doc: dict,
    user_id: str,
    neo4j_uri: str,
    neo4j_user: str,
    neo4j_password: str,
    neo4j_database: str,
) -> None:
    """Crea nodo/relaciones de la película en Neo4j y consulta recomendaciones sociales."""
    driver = GraphDatabase.driver(neo4j_uri, auth=(neo4j_user, neo4j_password))
    try:
        driver.verify_connectivity()
        with driver.session(database=neo4j_database) as session:
            # 1. Crear/actualizar nodo :Movie, :Person (director) y :Genre
            session.run(
                """
                MERGE (m:Movie { movieId: $movie_id })
                SET m.title = $title,
                    m.releaseYear = $release_year
                MERGE (p:Person { name: $director_name })
                SET p.country = $director_country
                MERGE (p)-[:DIRECTED]->(m)
                WITH m
                UNWIND $genres AS genreName
                MERGE (g:Genre { name: genreName })
                MERGE (m)-[:IN_GENRE]->(g)
                """,
                movie_id=movie_doc["_id"],
                title=movie_doc["title"],
                release_year=movie_doc["release_year"],
                director_name=movie_doc["director"]["name"],
                director_country=movie_doc["director"]["country"],
                genres=movie_doc["genres"],
            )
            print(
                f"[Neo4j] Nodo (:Movie '{movie_doc['_id']}') y relaciones [:DIRECTED], [:IN_GENRE] sincronizados."
            )

            # 2. Ejecutar consulta de recomendación social colaborativa
            records = session.run(
                """
                MATCH (me:User { userId: $user_id })-[:FOLLOWS]->(friend:User)-[r:RATED]->(rec:Movie)
                WHERE r.score >= 4
                  AND NOT (me)-[:WATCHED]->(rec)
                RETURN rec.movieId AS movieId,
                       rec.title AS title,
                       collect(DISTINCT friend.username) AS recommendedBy,
                       round(avg(r.score), 2) AS avgFriendScore
                ORDER BY avgFriendScore DESC
                """,
                user_id=user_id,
            ).data()

            print(f"\n[Neo4j] Recomendaciones sociales para {user_id} (calificadas >= 4 por amigos):")
            if not records:
                print("  (Sin recomendaciones nuevas; verifica que el grafo base esté cargado.)")
            for idx, rec in enumerate(records, start=1):
                friends = ", ".join(rec["recommendedBy"])
                print(f"  {idx}. {rec['title']} ({rec['movieId']}) | Promedio amigos: {rec['avgFriendScore']} | Por: {friends}")
    finally:
        driver.close()


def main() -> None:
    load_dotenv(Path(__file__).parent / ".env")

    parser = argparse.ArgumentParser(description="Integración End-to-End Cineverse Cloud")
    parser.add_argument("--movie-id", default="MOV-011", help="ID de película en syndication_feed.xml")
    parser.add_argument("--user-id", default="USR-001", help="ID de usuario para recomendación social")
    args = parser.parse_args()

    mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    mongo_db = os.getenv("MONGO_DB", "cineverse_db")
    neo4j_uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    neo4j_user = os.getenv("NEO4J_USER", "neo4j")
    neo4j_password = os.getenv("NEO4J_PASSWORD", "cineverse123")
    neo4j_database = os.getenv("NEO4J_DATABASE", "neo4j")

    print(f"=== Cineverse Cloud | Flujo End-to-End ({args.movie_id}) ===")
    movie_doc = parse_movie_from_xml(XML_PATH, args.movie_id)
    print(f"[XML] Película leída: {movie_doc['title']} ({movie_doc['release_year']}) - Rating {movie_doc['critic_rating']}")

    upsert_movie_mongodb(movie_doc, mongo_uri, mongo_db)
    sync_and_recommend_neo4j(movie_doc, args.user_id, neo4j_uri, neo4j_user, neo4j_password, neo4j_database)


if __name__ == "__main__":
    main()
