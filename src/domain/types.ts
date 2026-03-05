export type Difficulty = "easy" | "normal" | "hard" | "expert" | "insane";

export type Grid81 = string;

export type CellPos = {
  row: number;
  col: number;
};

export type NotesMaskByCell = Record<number, number>;

export type Move = {
  row: number;
  col: number;
  value: number;
  notesMode?: boolean;
};

export type HistoryEntry = {
  current81: Grid81;
  notesMaskByCell: NotesMaskByCell;
  mistakes: number;
  elapsedMs: number;
  status: "active" | "completed";
};

export type GameState = {
  id?: string;
  createdAt?: number;
  difficulty: Difficulty;
  puzzle81: Grid81;
  solution81: Grid81;
  current81: Grid81;
  notesMaskByCell: NotesMaskByCell;
  mistakes: number;
  elapsedMs: number;
  history: HistoryEntry[];
  future: HistoryEntry[];
  status: "active" | "completed";
};
