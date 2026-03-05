import { describe, expect, test } from "bun:test";
import type { GameRecord } from "../src/types";
import { MemoryStorageAdapter } from "../src/memory-adapter";
import { initStorage } from "../src/index";

function createRecord(id: string, updatedAt: number, isActive = true): GameRecord {
  return {
    id,
    difficulty: "easy",
    puzzle81: "0".repeat(81),
    solution81: "1".repeat(81),
    current81: "0".repeat(81),
    notesMaskByCell: {},
    elapsedMs: 1200,
    mistakes: 0,
    history: [],
    future: [],
    createdAt: updatedAt - 10,
    updatedAt,
    completedAt: null,
    isActive
  };
}

describe("memory storage adapter", () => {
  test("save/load/delete lifecycle", async () => {
    const adapter = new MemoryStorageAdapter();
    const record = createRecord("game-1", Date.now());
    await adapter.saveGame(record);

    const loaded = await adapter.loadGame("game-1");
    expect(loaded?.id).toBe("game-1");

    await adapter.deleteGame("game-1");
    const deleted = await adapter.loadGame("game-1");
    expect(deleted).toBeNull();
  });

  test("returns latest active game", async () => {
    const adapter = new MemoryStorageAdapter();
    await adapter.saveGame(createRecord("old", 100, true));
    await adapter.saveGame(createRecord("new", 200, true));
    await adapter.saveGame(createRecord("done", 300, false));

    const latest = await adapter.loadLastActiveGame();
    expect(latest?.id).toBe("new");
  });
});

describe("initStorage fallback", () => {
  test("creates adapter in non-browser environment", async () => {
    const adapter = await initStorage();
    expect(adapter).toBeDefined();
  });
});
