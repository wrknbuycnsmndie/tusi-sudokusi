import type { Difficulty, Grid81, HistoryEntry, NotesMaskByCell } from "@sudoku/domain";

export type GameRecord = {
  id: string;
  difficulty: Difficulty;
  puzzle81: Grid81;
  solution81: Grid81;
  current81: Grid81;
  notesMaskByCell: NotesMaskByCell;
  elapsedMs: number;
  mistakes: number;
  history: HistoryEntry[];
  future: HistoryEntry[];
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
  isActive: boolean;
};

export interface StorageAdapter {
  saveGame(game: GameRecord): Promise<void>;
  loadGame(id: string): Promise<GameRecord | null>;
  loadLastActiveGame(): Promise<GameRecord | null>;
  listGames(): Promise<GameRecord[]>;
  deleteGame(id: string): Promise<void>;
  markCompleted(id: string, completedAt: number): Promise<void>;
}
