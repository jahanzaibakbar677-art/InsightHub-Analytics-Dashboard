import { generateMockDatabase, type MockDatabase } from "./generate";

const SEED = 20_261_031;

let database: MockDatabase | null = null;

/**
 * Server-side, in-memory mock database. It is generated once per server
 * process from a fixed seed, so every request sees identical, consistent data.
 * Replace this module with a real data source when a backend is introduced.
 */
export function getDatabase(): MockDatabase {
  if (database === null) database = generateMockDatabase(SEED);
  return database;
}

export type { MockDatabase } from "./generate";
export { isPayingAt } from "./generate";
export { PLANS } from "./catalog";
