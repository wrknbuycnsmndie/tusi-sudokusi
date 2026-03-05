import type { GameRecord, StorageAdapter } from "./types";
import { StorageError } from "./errors";

const DB_NAME = "sudoku_pwa";
const DB_VERSION = 1;
const GAMES_STORE = "games";

function wrapRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    throw new StorageError("IndexedDB is not available in this environment.");
  }

  const request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = () => {
    const db = request.result;
    if (!db.objectStoreNames.contains(GAMES_STORE)) {
      const store = db.createObjectStore(GAMES_STORE, { keyPath: "id" });
      store.createIndex("updatedAt", "updatedAt", { unique: false });
      store.createIndex("isActive", "isActive", { unique: false });
      store.createIndex("completedAt", "completedAt", { unique: false });
    }
  };

  return new Promise<IDBDatabase>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new StorageError("Failed to open IndexedDB.", request.error));
  });
}

export class IndexedDbStorageAdapter implements StorageAdapter {
  constructor(private readonly db: IDBDatabase) {}

  static async create(): Promise<IndexedDbStorageAdapter> {
    const db = await openDatabase();
    return new IndexedDbStorageAdapter(db);
  }

  async saveGame(game: GameRecord): Promise<void> {
    const transaction = this.db.transaction(GAMES_STORE, "readwrite");
    transaction.objectStore(GAMES_STORE).put(game);
    await waitTransaction(transaction);
  }

  async loadGame(id: string): Promise<GameRecord | null> {
    const transaction = this.db.transaction(GAMES_STORE, "readonly");
    const request = transaction.objectStore(GAMES_STORE).get(id);
    const result = await wrapRequest(request);
    await waitTransaction(transaction);
    return (result ?? null) as GameRecord | null;
  }

  async loadLastActiveGame(): Promise<GameRecord | null> {
    const transaction = this.db.transaction(GAMES_STORE, "readonly");
    const request = transaction.objectStore(GAMES_STORE).getAll();
    const all = (await wrapRequest(request)) as GameRecord[];
    await waitTransaction(transaction);
    const active = all.filter((record) => record.isActive).sort((a, b) => b.updatedAt - a.updatedAt);
    return active[0] ?? null;
  }

  async listGames(): Promise<GameRecord[]> {
    const transaction = this.db.transaction(GAMES_STORE, "readonly");
    const request = transaction.objectStore(GAMES_STORE).getAll();
    const all = (await wrapRequest(request)) as GameRecord[];
    await waitTransaction(transaction);
    return all.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async deleteGame(id: string): Promise<void> {
    const transaction = this.db.transaction(GAMES_STORE, "readwrite");
    transaction.objectStore(GAMES_STORE).delete(id);
    await waitTransaction(transaction);
  }

  async markCompleted(id: string, completedAt: number): Promise<void> {
    const transaction = this.db.transaction(GAMES_STORE, "readwrite");
    const store = transaction.objectStore(GAMES_STORE);
    const existing = (await wrapRequest(store.get(id))) as GameRecord | undefined;
    if (existing) {
      store.put({
        ...existing,
        completedAt,
        updatedAt: completedAt,
        isActive: false
      });
    }
    await waitTransaction(transaction);
  }
}
