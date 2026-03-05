import type { GameRecord, StorageAdapter } from "./types";

export class MemoryStorageAdapter implements StorageAdapter {
  private readonly records = new Map<string, GameRecord>();

  async saveGame(game: GameRecord): Promise<void> {
    this.records.set(game.id, { ...game, notesMaskByCell: { ...game.notesMaskByCell } });
  }

  async loadGame(id: string): Promise<GameRecord | null> {
    const record = this.records.get(id);
    return record ? { ...record, notesMaskByCell: { ...record.notesMaskByCell } } : null;
  }

  async loadLastActiveGame(): Promise<GameRecord | null> {
    const values = [...this.records.values()].filter((record) => record.isActive);
    values.sort((a, b) => b.updatedAt - a.updatedAt);
    const latest = values[0];
    return latest ? { ...latest, notesMaskByCell: { ...latest.notesMaskByCell } } : null;
  }

  async listGames(): Promise<GameRecord[]> {
    return [...this.records.values()]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((record) => ({ ...record, notesMaskByCell: { ...record.notesMaskByCell } }));
  }

  async deleteGame(id: string): Promise<void> {
    this.records.delete(id);
  }

  async markCompleted(id: string, completedAt: number): Promise<void> {
    const record = this.records.get(id);
    if (!record) {
      return;
    }
    this.records.set(id, {
      ...record,
      completedAt,
      updatedAt: completedAt,
      isActive: false
    });
  }
}
