import { IndexedDbStorageAdapter } from "./indexeddb-adapter";
import { MemoryStorageAdapter } from "./memory-adapter";
import { StorageError } from "./errors";
import type { GameRecord, StorageAdapter } from "./types";

let activeAdapter: StorageAdapter | null = null;

/**
 * Initializes storage adapter. Falls back to in-memory storage when IndexedDB is unavailable.
 */
export async function initStorage(): Promise<StorageAdapter> {
  if (activeAdapter) {
    return activeAdapter;
  }

  try {
    activeAdapter = await IndexedDbStorageAdapter.create();
  } catch {
    activeAdapter = new MemoryStorageAdapter();
  }
  return activeAdapter;
}

async function getAdapter(): Promise<StorageAdapter> {
  return initStorage();
}

/**
 * Saves full game record.
 */
export async function saveGame(game: GameRecord): Promise<void> {
  const adapter = await getAdapter();
  await adapter.saveGame(game);
}

/**
 * Loads game by ID.
 */
export async function loadGame(id: string): Promise<GameRecord | null> {
  const adapter = await getAdapter();
  return adapter.loadGame(id);
}

/**
 * Loads last active game based on latest update timestamp.
 */
export async function loadLastActiveGame(): Promise<GameRecord | null> {
  const adapter = await getAdapter();
  return adapter.loadLastActiveGame();
}

/**
 * Lists all games.
 */
export async function listGames(): Promise<GameRecord[]> {
  const adapter = await getAdapter();
  return adapter.listGames();
}

/**
 * Deletes game by ID.
 */
export async function deleteGame(id: string): Promise<void> {
  const adapter = await getAdapter();
  await adapter.deleteGame(id);
}

/**
 * Marks game completed.
 */
export async function markCompleted(id: string, completedAt: number): Promise<void> {
  const adapter = await getAdapter();
  await adapter.markCompleted(id, completedAt);
}

export type { GameRecord, StorageAdapter };
export { IndexedDbStorageAdapter, MemoryStorageAdapter, StorageError };
