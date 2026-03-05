import { create } from "zustand";
import {
  applyMove,
  generatePuzzle,
  redoMove,
  undoMove,
  validateMove,
  type CellPos,
  type Difficulty,
  type GameState
} from "@sudoku/domain";
import {
  initStorage,
  loadLastActiveGame,
  saveGame,
  type GameRecord
} from "@sudoku/storage";
import { applyTheme, loadSettings, saveSettings, type UserSettings } from "../lib/settings";

type Screen = "home" | "game";

type SelectedCell = { row: number; col: number } | null;

type GameStore = {
  initialized: boolean;
  screen: Screen;
  game: GameState | null;
  selectedCell: SelectedCell;
  notesMode: boolean;
  conflicts: CellPos[];
  settings: UserSettings;
  settingsOpen: boolean;
  storageWarning: boolean;
  saveState: "idle" | "saving" | "error";
  initApp: () => Promise<void>;
  startNewGame: (difficulty: Difficulty) => void;
  setScreen: (screen: Screen) => void;
  setSettingsOpen: (open: boolean) => void;
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  selectCell: (row: number, col: number) => void;
  inputValue: (value: number) => void;
  eraseValue: () => void;
  toggleNotesMode: () => void;
  undo: () => void;
  redo: () => void;
  tick: (deltaMs: number) => void;
  saveNow: () => Promise<void>;
};

let saveTimer: ReturnType<typeof window.setTimeout> | null = null;

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `game_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

function fromRecord(record: GameRecord): GameState {
  return {
    id: record.id,
    difficulty: record.difficulty,
    puzzle81: record.puzzle81,
    solution81: record.solution81,
    current81: record.current81,
    notesMaskByCell: record.notesMaskByCell,
    mistakes: record.mistakes,
    elapsedMs: record.elapsedMs,
    history: record.history,
    future: record.future,
    status: record.completedAt ? "completed" : "active"
  };
}

function toRecord(game: GameState): GameRecord {
  const now = Date.now();
  return {
    id: game.id ?? newId(),
    difficulty: game.difficulty,
    puzzle81: game.puzzle81,
    solution81: game.solution81,
    current81: game.current81,
    notesMaskByCell: game.notesMaskByCell,
    elapsedMs: game.elapsedMs,
    mistakes: game.mistakes,
    history: game.history,
    future: game.future,
    createdAt: now,
    updatedAt: now,
    completedAt: game.status === "completed" ? now : null,
    isActive: game.status !== "completed"
  };
}

async function persistGame(game: GameState, set: (partial: Partial<GameStore>) => void): Promise<void> {
  set({ saveState: "saving" });
  try {
    await saveGame(toRecord(game));
    set({ saveState: "idle" });
  } catch {
    set({ saveState: "error" });
  }
}

function schedulePersist(game: GameState, set: (partial: Partial<GameStore>) => void): void {
  if (saveTimer) {
    window.clearTimeout(saveTimer);
  }
  saveTimer = window.setTimeout(() => {
    void persistGame(game, set);
  }, 350);
}

function vibrateIfEnabled(settings: UserSettings): void {
  if (!settings.haptics) {
    return;
  }
  if ("vibrate" in navigator) {
    navigator.vibrate(10);
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  initialized: false,
  screen: "home",
  game: null,
  selectedCell: null,
  notesMode: false,
  conflicts: [],
  settings: loadSettings(),
  settingsOpen: false,
  storageWarning: false,
  saveState: "idle",

  initApp: async () => {
    const settings = loadSettings();
    applyTheme(settings.theme);

    let storageWarning = false;
    try {
      await initStorage();
    } catch {
      storageWarning = true;
    }

    const last = await loadLastActiveGame();
    const game = last ? fromRecord(last) : null;
    set({
      initialized: true,
      settings,
      screen: game ? "game" : "home",
      game,
      storageWarning
    });
  },

  startNewGame: (difficulty) => {
    const { puzzle81, solution81 } = generatePuzzle(difficulty);
    const game: GameState = {
      id: newId(),
      difficulty,
      puzzle81,
      solution81,
      current81: puzzle81,
      notesMaskByCell: {},
      mistakes: 0,
      elapsedMs: 0,
      history: [],
      future: [],
      status: "active"
    };
    set({
      game,
      screen: "game",
      selectedCell: null,
      notesMode: false,
      conflicts: []
    });
    schedulePersist(game, set);
  },

  setScreen: (screen) => set({ screen }),

  setSettingsOpen: (open) => set({ settingsOpen: open }),

  updateSetting: (key, value) => {
    const next = { ...get().settings, [key]: value };
    saveSettings(next);
    if (key === "theme") {
      applyTheme(next.theme);
    }
    set({ settings: next });
  },

  selectCell: (row, col) => set({ selectedCell: { row, col } }),

  inputValue: (value) => {
    const state = get();
    if (!state.game || !state.selectedCell) {
      return;
    }

    const { row, col } = state.selectedCell;
    const validation =
      value > 0 ? validateMove(state.game.puzzle81, state.game.current81, row, col, value) : { ok: true, conflicts: [] };

    if (!validation.ok && state.settings.highlightConflicts) {
      set({ conflicts: validation.conflicts });
      vibrateIfEnabled(state.settings);
    } else {
      set({ conflicts: [] });
    }

    const updated = applyMove(state.game, {
      row,
      col,
      value,
      notesMode: state.notesMode
    });

    if (updated === state.game) {
      return;
    }

    set({ game: updated });
    schedulePersist(updated, set);
  },

  eraseValue: () => get().inputValue(0),

  toggleNotesMode: () => set((state) => ({ notesMode: !state.notesMode })),

  undo: () => {
    const state = get();
    if (!state.game) {
      return;
    }
    const updated = undoMove(state.game);
    set({ game: updated, conflicts: [] });
    schedulePersist(updated, set);
  },

  redo: () => {
    const state = get();
    if (!state.game) {
      return;
    }
    const updated = redoMove(state.game);
    set({ game: updated, conflicts: [] });
    schedulePersist(updated, set);
  },

  tick: (deltaMs) => {
    const state = get();
    if (!state.game || state.game.status !== "active") {
      return;
    }
    const updated = {
      ...state.game,
      elapsedMs: state.game.elapsedMs + deltaMs
    };
    set({ game: updated });
    schedulePersist(updated, set);
  },

  saveNow: async () => {
    const state = get();
    if (!state.game) {
      return;
    }
    if (saveTimer) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    await persistGame(state.game, set);
  }
}));
