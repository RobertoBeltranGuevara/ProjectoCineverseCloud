// Módulo 2 - Pipelines en Aggregation Framework
use("cineverse_db");

// Pipeline 1: Top 5 de contenidos por minutos totales reproducidos uniendo ($lookup) sesiones y catálogo
print("=== AGGREGATION 1: Top 5 contenidos por minutos reproducidos ===");
const top5Movies = db.playback_sessions.aggregate([
  {
    $group: {
      _id: "$movie_id",
      total_minutes: { $sum: "$minutes_watched" },
      total_sessions: { $sum: 1 }
    }
  },
  { $sort: { total_minutes: -1 } },
  { $limit: 5 },
  {
    $lookup: {
      from: "media_catalog",
      localField: "_id",
      foreignField: "_id",
      as: "movie_info"
    }
  },
  { $unwind: "$movie_info" },
  {
    $project: {
      _id: 0,
      movie_id: "$_id",
      title: "$movie_info.title",
      genres: "$movie_info.genres",
      total_minutes: 1,
      total_sessions: 1
    }
  }
]).toArray();
printjson(top5Movies);

// Pipeline 2: Conteo y calificación promedio por género desarmando arreglos con $unwind
print("\n=== AGGREGATION 2: Conteo y calificación promedio por género ===");
const genreStats = db.media_catalog.aggregate([
  { $unwind: "$genres" },
  {
    $group: {
      _id: "$genres",
      movie_count: { $sum: 1 },
      avg_critic_rating: { $avg: "$critic_rating" }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      movie_count: 1,
      avg_critic_rating: { $round: ["$avg_critic_rating", 2] }
    }
  },
  { $sort: { avg_critic_rating: -1, movie_count: -1 } }
]).toArray();
printjson(genreStats);
