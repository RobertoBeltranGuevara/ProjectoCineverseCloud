// Script de inicialización para MongoDB (mongosh)
// Base de datos: cineverse_db
// Carga >= 10 documentos por colección: users, media_catalog, playback_sessions

use("cineverse_db");

db.users.drop();
db.media_catalog.drop();
db.playback_sessions.drop();

// 1. Colección users (10 documentos)
db.users.insertMany([
  { _id: "USR-001", username: "roberto_dev", email: "roberto@cineverse.cloud", country: "MX", subscription_plan: "4K-Ultra", recent_searches: ["Sci-Fi", "4K-HDR"], created_at: ISODate("2026-01-10T10:00:00Z") },
  { _id: "USR-002", username: "ana_cinema", email: "ana@cineverse.cloud", country: "MX", subscription_plan: "4K-Ultra", recent_searches: ["Horizonte Cuántico", "Thriller"], created_at: ISODate("2026-01-12T14:20:00Z") },
  { _id: "USR-003", username: "carlos_fx", email: "carlos@cineverse.cloud", country: "CO", subscription_plan: "Standard", recent_searches: ["Crime", "Drama"], created_at: ISODate("2026-01-18T09:15:00Z") },
  { _id: "USR-004", username: "valeria_m", email: "valeria@cineverse.cloud", country: "AR", subscription_plan: "4K-Ultra", recent_searches: ["Dolby Atmos"], created_at: ISODate("2026-02-01T18:30:00Z") },
  { _id: "USR-005", username: "diego_stream", email: "diego@cineverse.cloud", country: "MX", subscription_plan: "Standard", recent_searches: ["Documentary", "History"], created_at: ISODate("2026-02-05T11:45:00Z") },
  { _id: "USR-006", username: "lucia_n", email: "lucia@cineverse.cloud", country: "ES", subscription_plan: "4K-Ultra", recent_searches: ["Sci-Fi", "Mystery"], created_at: ISODate("2026-02-14T20:00:00Z") },
  { _id: "USR-007", username: "mateo_r", email: "mateo@cineverse.cloud", country: "CL", subscription_plan: "Basic", recent_searches: ["Action"], created_at: ISODate("2026-02-20T08:10:00Z") },
  { _id: "USR-008", username: "sofia_v", email: "sofia@cineverse.cloud", country: "MX", subscription_plan: "4K-Ultra", recent_searches: ["Alejandro Mendoza", "Oscar"], created_at: ISODate("2026-03-01T16:40:00Z") },
  { _id: "USR-009", username: "hector_j", email: "hector@cineverse.cloud", country: "PE", subscription_plan: "Standard", recent_searches: ["Animation", "Family"], created_at: ISODate("2026-03-10T12:00:00Z") },
  { _id: "USR-010", username: "camila_t", email: "camila@cineverse.cloud", country: "US", subscription_plan: "4K-Ultra", recent_searches: ["es-MX", "Thriller"], created_at: ISODate("2026-03-15T21:10:00Z") }
]);

// 2. Colección media_catalog (10 documentos iniciales; MOV-011 se ingesta en Módulo 5)
db.media_catalog.insertMany([
  {
    _id: "MOV-001",
    title: "Horizonte Cuántico",
    release_year: 2024,
    genres: ["Sci-Fi", "Thriller"],
    critic_rating: 8.7,
    distributor: "Apex Pictures",
    director: { name: "Alejandro Mendoza", country: "MX", award: "Oscar" },
    cast: [
      { actor: "Sofía Navarro", role: "Protagonist" },
      { actor: "Mateo Ríos", role: "Antagonist" }
    ],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 138,
      audio_tracks: [
        { lang: "es-MX", format: "Dolby Atmos" },
        { lang: "en-US", format: "Dolby Digital 5.1" }
      ],
      subtitles: ["es-MX", "en-US", "fr-FR"]
    }
  },
  {
    _id: "MOV-002",
    title: "Ecos de Nebulosa",
    release_year: 2023,
    genres: ["Sci-Fi", "Drama"],
    critic_rating: 8.2,
    distributor: "Lumina Studios",
    director: { name: "Clara Vance", country: "CA", award: "Hugo Award" },
    cast: [
      { actor: "Elena Rostova", role: "Lead" },
      { actor: "Daniel Ortiz", role: "Supporting" }
    ],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 124,
      audio_tracks: [
        { lang: "en-US", format: "Dolby Atmos" },
        { lang: "es-MX", format: "AAC 5.1" }
      ],
      subtitles: ["es-MX", "en-US"]
    }
  },
  {
    _id: "MOV-003",
    title: "Órbita Silenciosa",
    release_year: 2021,
    genres: ["Sci-Fi", "Mystery"],
    critic_rating: 6.9,
    distributor: "Nova Indie",
    director: { name: "Javier Soler", country: "ES" },
    cast: [{ actor: "Lucía Méndez", role: "Lead" }],
    technical_specs: {
      resolution: "1080p",
      duration_minutes: 105,
      audio_tracks: [
        { lang: "es-ES", format: "Stereo" },
        { lang: "en-US", format: "Stereo" }
      ],
      subtitles: ["es-ES", "en-US"]
    }
  },
  {
    _id: "MOV-004",
    title: "Código Carmesí",
    release_year: 2025,
    genres: ["Crime", "Drama"],
    critic_rating: 7.9,
    distributor: "Solaris Films",
    director: { name: "Martín Salgado", country: "AR", award: "Goya" },
    cast: [
      { actor: "Valentina Cruz", role: "Protagonist" },
      { actor: "Tomás Herrera", role: "Supporting" }
    ],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 119,
      audio_tracks: [
        { lang: "es-AR", format: "DTS-HD" },
        { lang: "en-US", format: "AAC 5.1" }
      ],
      subtitles: ["es-MX", "en-US"]
    }
  },
  {
    _id: "MOV-005",
    title: "Crónicas del Pacífico",
    release_year: 2020,
    genres: ["Documentary", "History"],
    critic_rating: 7.3,
    distributor: "Horizon Media",
    director: { name: "Andrea Paredes", country: "CL" },
    cast: [{ actor: "Gabriel Torres", role: "Narrator" }],
    technical_specs: {
      resolution: "1080p",
      duration_minutes: 92,
      audio_tracks: [{ lang: "es-MX", format: "Stereo" }],
      subtitles: ["es-MX"]
    }
  },
  {
    _id: "MOV-006",
    title: "El Último Algoritmo",
    release_year: 2024,
    genres: ["Thriller", "Drama"],
    critic_rating: 8.4,
    distributor: "Apex Pictures",
    director: { name: "Alejandro Mendoza", country: "MX", award: "Oscar" },
    cast: [
      { actor: "Sofía Navarro", role: "Protagonist" },
      { actor: "Diego Morales", role: "Supporting" }
    ],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 131,
      audio_tracks: [
        { lang: "es-MX", format: "Dolby Atmos" },
        { lang: "en-US", format: "Dolby Atmos" }
      ],
      subtitles: ["es-MX", "en-US"]
    }
  },
  {
    _id: "MOV-007",
    title: "Cenizas de Marte",
    release_year: 2022,
    genres: ["Sci-Fi", "Action"],
    critic_rating: 7.8,
    distributor: "Lumina Studios",
    director: { name: "Marcus Chen", country: "US" },
    cast: [
      { actor: "Liam Brooks", role: "Lead" },
      { actor: "Maya Lin", role: "Supporting" }
    ],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 145,
      audio_tracks: [
        { lang: "en-US", format: "Dolby Atmos" },
        { lang: "es-MX", format: "Dolby Digital 5.1" }
      ],
      subtitles: ["es-MX", "en-US"]
    }
  },
  {
    _id: "MOV-008",
    title: "Sombras en Veracruz",
    release_year: 2023,
    genres: ["Mystery", "Crime"],
    critic_rating: 8.1,
    distributor: "Solaris Films",
    director: { name: "Renata Domínguez", country: "MX", award: "Ariel" },
    cast: [
      { actor: "Camila Vega", role: "Protagonist" },
      { actor: "Mateo Ríos", role: "Supporting" }
    ],
    technical_specs: {
      resolution: "1080p",
      duration_minutes: 112,
      audio_tracks: [{ lang: "es-MX", format: "Dolby Digital 5.1" }],
      subtitles: ["es-MX", "en-US"]
    }
  },
  {
    _id: "MOV-009",
    title: "Luz de Invierno",
    release_year: 2021,
    genres: ["Drama"],
    critic_rating: 7.4,
    distributor: "Nova Indie",
    director: { name: "Clara Vance", country: "CA", award: "Hugo Award" },
    cast: [{ actor: "Elena Rostova", role: "Lead" }],
    technical_specs: {
      resolution: "1080p",
      duration_minutes: 98,
      audio_tracks: [{ lang: "en-US", format: "Stereo" }],
      subtitles: ["en-US", "es-MX"]
    }
  },
  {
    _id: "MOV-010",
    title: "Guardianes del Arrecife",
    release_year: 2025,
    genres: ["Animation", "Family", "Documentary"],
    critic_rating: 8.6,
    distributor: "Horizon Media",
    director: { name: "Andrea Paredes", country: "CL" },
    cast: [{ actor: "Gabriel Torres", role: "Voice Lead" }],
    technical_specs: {
      resolution: "4K-HDR",
      duration_minutes: 101,
      audio_tracks: [
        { lang: "es-MX", format: "Dolby Atmos" },
        { lang: "en-US", format: "AAC 5.1" }
      ],
      subtitles: ["es-MX", "en-US", "pt-BR"]
    }
  }
]);

// 3. Colección playback_sessions (15 documentos)
db.playback_sessions.insertMany([
  { _id: "SES-001", user_id: "USR-001", movie_id: "MOV-001", country: "MX", started_at: ISODate("2026-11-01T20:00:00Z"), minutes_watched: 138, device: "SmartTV", completed: true },
  { _id: "SES-002", user_id: "USR-002", movie_id: "MOV-001", country: "MX", started_at: ISODate("2026-11-02T21:15:00Z"), minutes_watched: 138, device: "AppleTV", completed: true },
  { _id: "SES-003", user_id: "USR-003", movie_id: "MOV-004", country: "CO", started_at: ISODate("2026-11-03T19:30:00Z"), minutes_watched: 119, device: "Web", completed: true },
  { _id: "SES-004", user_id: "USR-004", movie_id: "MOV-002", country: "AR", started_at: ISODate("2026-11-04T22:00:00Z"), minutes_watched: 124, device: "SmartTV", completed: true },
  { _id: "SES-005", user_id: "USR-005", movie_id: "MOV-007", country: "MX", started_at: ISODate("2026-11-05T18:10:00Z"), minutes_watched: 145, device: "Console", completed: true },
  { _id: "SES-006", user_id: "USR-006", movie_id: "MOV-006", country: "ES", started_at: ISODate("2026-11-06T20:45:00Z"), minutes_watched: 131, device: "Web", completed: true },
  { _id: "SES-007", user_id: "USR-007", movie_id: "MOV-007", country: "CL", started_at: ISODate("2026-11-07T23:00:00Z"), minutes_watched: 110, device: "Mobile", completed: false },
  { _id: "SES-008", user_id: "USR-008", movie_id: "MOV-001", country: "MX", started_at: ISODate("2026-11-08T19:00:00Z"), minutes_watched: 138, device: "SmartTV", completed: true },
  { _id: "SES-009", user_id: "USR-009", movie_id: "MOV-010", country: "PE", started_at: ISODate("2026-11-09T17:30:00Z"), minutes_watched: 101, device: "Tablet", completed: true },
  { _id: "SES-010", user_id: "USR-010", movie_id: "MOV-006", country: "US", started_at: ISODate("2026-11-10T21:00:00Z"), minutes_watched: 131, device: "SmartTV", completed: true },
  { _id: "SES-011", user_id: "USR-001", movie_id: "MOV-006", country: "MX", started_at: ISODate("2026-11-12T22:10:00Z"), minutes_watched: 95, device: "Mobile", completed: false },
  { _id: "SES-012", user_id: "USR-002", movie_id: "MOV-008", country: "MX", started_at: ISODate("2026-11-14T20:20:00Z"), minutes_watched: 112, device: "Web", completed: true },
  { _id: "SES-013", user_id: "USR-004", movie_id: "MOV-004", country: "AR", started_at: ISODate("2026-11-16T21:40:00Z"), minutes_watched: 80, device: "Web", completed: false },
  { _id: "SES-014", user_id: "USR-008", movie_id: "MOV-010", country: "MX", started_at: ISODate("2026-11-18T16:00:00Z"), minutes_watched: 101, device: "SmartTV", completed: true },
  { _id: "SES-015", user_id: "USR-001", movie_id: "MOV-002", country: "MX", started_at: ISODate("2026-11-20T20:30:00Z"), minutes_watched: 124, device: "SmartTV", completed: true }
]);

print("Seed completado:");
print("users:", db.users.countDocuments());
print("media_catalog:", db.media_catalog.countDocuments());
print("playback_sessions:", db.playback_sessions.countDocuments());
