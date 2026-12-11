"""Script auxiliar en Python para validar el XML del Módulo 1
y previsualizar los resultados equivalentes a XPath 1, XPath 2 y XQuery FLWOR.
"""

import json
import xml.etree.ElementTree as ET
from pathlib import Path

XML_PATH = Path(__file__).parent / "syndication_feed.xml"


def main() -> None:
    tree = ET.parse(XML_PATH)
    root = tree.getroot()

    # Equivalente XPath 1: títulos en 4K-HDR con pista de audio es-MX
    xpath_1 = [
        m.findtext("title")
        for m in root.findall("movie")
        if (m.findtext("technicalSpecs/resolution") or m.findtext("streamProfile/resolution")) == "4K-HDR"
        and any(t.attrib.get("lang") == "es-MX" for t in m.findall(".//audioTracks/track"))
    ]
    print("XPath 1 (4K-HDR + es-MX):", xpath_1)

    # Equivalente XPath 2: directores con atributo @award en películas Sci-Fi
    xpath_2 = [
        m.findtext("director")
        for m in root.findall("movie")
        if any(g.text == "Sci-Fi" for g in m.findall("genres/genre"))
        and m.find("director") is not None
        and "award" in m.find("director").attrib
    ]
    print("XPath 2 (Directores con premio en Sci-Fi):", xpath_2)

    # Equivalente FLWOR: criticRating > 7.5, orden descendente por releaseYear
    flwor_movies = []
    for m in root.findall("movie"):
        rating = float(m.findtext("criticRating", "0"))
        if rating > 7.5:
            specs = m.find("technicalSpecs")
            if specs is None:
                specs = m.find("streamProfile")
            director_el = m.find("director")
            flwor_movies.append(
                {
                    "_id": m.attrib["id"],
                    "title": m.findtext("title"),
                    "release_year": int(m.attrib["releaseYear"]),
                    "distributor": m.attrib["distributor"],
                    "critic_rating": rating,
                    "genres": [g.text for g in m.findall("genres/genre")],
                    "director": {
                        "name": director_el.text,
                        "country": director_el.attrib.get("country"),
                        **({"award": director_el.attrib["award"]} if "award" in director_el.attrib else {}),
                    },
                    "cast": [
                        {"actor": a.text, "role": a.attrib.get("role")}
                        for a in m.findall("castList/actor")
                    ],
                    "technical_specs": {
                        "resolution": specs.findtext("resolution"),
                        "duration_minutes": int(specs.findtext("durationMinutes", "0")),
                        "audio_tracks": [
                            {"lang": t.attrib.get("lang"), "format": t.attrib.get("format")}
                            for t in specs.findall("audioTracks/track")
                        ],
                    },
                }
            )

    flwor_movies.sort(key=lambda item: item["release_year"], reverse=True)
    print("\nFLWOR (rating > 7.5 ordenado desc por año):")
    print(json.dumps(flwor_movies, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
