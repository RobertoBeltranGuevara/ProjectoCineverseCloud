// Módulo 2 - Operaciones CRUD Avanzadas (MQL)
use("cineverse_db");

// 1. Consulta con $elemMatch sobre arreglos internos:
// Buscar películas que tengan en un MISMO elemento de technical_specs.audio_tracks
// el idioma "es-MX" y formato "Dolby Atmos".
print("=== CRUD 1: Consulta con $elemMatch (pista es-MX en Dolby Atmos) ===");
const atmosMxMovies = db.media_catalog.find(
  {
    "technical_specs.audio_tracks": {
      $elemMatch: { lang: "es-MX", format: "Dolby Atmos" }
    }
  },
  { _id: 1, title: 1, "technical_specs.audio_tracks": 1 }
).toArray();
printjson(atmosMxMovies);

// 2. Actualización controlada con $push, $each y $slice:
// Mantener únicamente las últimas 5 búsquedas del usuario USR-001.
print("\n=== CRUD 2: Actualización con $push, $each y $slice (-5) ===");
db.users.updateOne(
  { _id: "USR-001" },
  {
    $push: {
      recent_searches: {
        $each: ["Dolby Atmos", "Alejandro Mendoza", "Cyberpunk", "Singularidad Cero"],
        $slice: -5
      }
    }
  }
);

const updatedUser = db.users.findOne(
  { _id: "USR-001" },
  { _id: 1, username: 1, recent_searches: 1 }
);
printjson(updatedUser);
