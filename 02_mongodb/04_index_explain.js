// Módulo 2 - Optimización con Índice Compuesto y explain('executionStats')
use("cineverse_db");

// Asegurar estado limpio sin el índice compuesto para demostrar COLLSCAN
db.playback_sessions.dropIndexes();

const queryFilter = { country: "MX", started_at: { $gte: ISODate("2026-11-01T00:00:00Z") } };

print("=== ANTES DEL ÍNDICE (COLLSCAN esperado) ===");
const beforeExplain = db.playback_sessions
  .find(queryFilter)
  .sort({ started_at: -1 })
  .explain("executionStats");

print("WinningPlan stage:", beforeExplain.queryPlanner.winningPlan.stage);
print("totalDocsExamined:", beforeExplain.executionStats.totalDocsExamined);
print("nReturned:", beforeExplain.executionStats.nReturned);

// Crear índice compuesto acorde a filtro + ordenamiento
print("\n=== Creando índice compuesto { country: 1, started_at: -1 } ===");
db.playback_sessions.createIndex({ country: 1, started_at: -1 }, { name: "idx_country_startedAt" });

print("\n=== DESPUÉS DEL ÍNDICE (IXSCAN esperado) ===");
const afterExplain = db.playback_sessions
  .find(queryFilter)
  .sort({ started_at: -1 })
  .explain("executionStats");

print("WinningPlan stage:", afterExplain.queryPlanner.winningPlan.stage);
print("InputStage (si aplica):", JSON.stringify(afterExplain.queryPlanner.winningPlan.inputStage));
print("totalDocsExamined:", afterExplain.executionStats.totalDocsExamined);
print("totalKeysExamined:", afterExplain.executionStats.totalKeysExamined);
print("nReturned:", afterExplain.executionStats.nReturned);
