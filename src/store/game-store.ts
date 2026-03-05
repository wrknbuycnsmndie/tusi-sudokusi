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
} from "../domain";
import {
  deleteGame,
  initStorage,
  listGames,
  loadGame,
  loadLastActiveGame,
  saveGame,
  type GameRecord
} from "../storage";
import { applyTheme, loadSettings, saveSettings, type UserSettings } from "../lib/settings";

type Screen = "home" | "game";

type SelectedCell = { row: number; col: number } | null;

type GameStore = {
  initialized: boolean;
  screen: Screen;
  generating: boolean;
  game: GameState | null;
  games: GameRecord[];
  selectedCell: SelectedCell;
  selectedDigit: number | null;
  conflicts: CellPos[];
  settings: UserSettings;
  settingsOpen: boolean;
  storageWarning: boolean;
  saveState: "idle" | "saving" | "error";
  bootstrap: () => void;
  refreshGames: () => Promise<void>;
  startNewGame: (difficulty: Difficulty) => Promise<void>;
  loadGameById: (gameId: string) => Promise<void>;
  removeGameById: (gameId: string) => Promise<void>;
  setScreen: (screen: Screen) => void;
  toggleThemeQuick: () => void;
  setSettingsOpen: (open: boolean) => void;
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => void;
  selectCell: (row: number, col: number) => void;
  inputValue: (value: number) => void;
  eraseValue: () => void;
  undo: () => void;
  redo: () => void;
  tick: (deltaMs: number) => void;
  saveNow: () => Promise<void>;
};

let saveTimer: ReturnType<typeof window.setTimeout> | null = null;
let runtimeBootstrapped = false;

function selectedDigitAtCell(game: GameState | null, selectedCell: SelectedCell): number | null {
  if (!game || !selectedCell) {
    return null;
  }
  const value = Number(game.current81[selectedCell.row * 9 + selectedCell.col]);
  return value >= 1 && value <= 9 ? value : null;
}

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `game_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

function fromRecord(record: GameRecord): GameState {
  return {
    id: record.id,
    createdAt: record.createdAt,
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
    createdAt: game.createdAt ?? now,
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
  generating: false,
  game: null,
  games: [],
  selectedCell: null,
  selectedDigit: null,
  conflicts: [],
  settings: loadSettings(),
  settingsOpen: false,
  storageWarning: false,
  saveState: "idle",

  bootstrap: () => {
    if (runtimeBootstrapped) {
      return;
    }
    runtimeBootstrapped = true;

    const initialize = async (): Promise<void> => {
      const settings = loadSettings();
      applyTheme(settings.theme);

      let storageWarning = false;
      try {
        await initStorage();
      } catch {
        storageWarning = true;
      }

      const last = await loadLastActiveGame();
      const games = await listGames();
      const game = last ? fromRecord(last) : null;
      set({
        initialized: true,
        settings,
        screen: game ? "game" : "home",
        game,
        games,
        selectedDigit: selectedDigitAtCell(game, null),
        storageWarning
      });
    };

    const onHiddenSave = (): void => {
      void get().saveNow();
    };

    window.setInterval(() => {
      get().tick(1000);
    }, 1000);
    document.addEventListener("visibilitychange", onHiddenSave);
    window.addEventListener("pagehide", onHiddenSave);

    void initialize();
  },

  refreshGames: async () => {
    const games = await listGames();
    set({ games });
  },

  startNewGame: async (difficulty) => {
    if (get().generating) {
      return;
    }
    set({ generating: true, selectedDigit: null });
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 0);
    });

    try {
      const { puzzle81, solution81 } = generatePuzzle(difficulty);
      const createdAt = Date.now();
      const game: GameState = {
        id: newId(),
        createdAt,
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
        selectedDigit: null,
        conflicts: [],
        generating: false
      });
      schedulePersist(game, set);
    } catch {
      set({ generating: false });
    }
  },

  loadGameById: async (gameId) => {
    const record = await loadGame(gameId);
    if (!record) {
      return;
    }
    const game = fromRecord(record);
    set({
      game,
      screen: "game",
      selectedCell: null,
      selectedDigit: null,
      conflicts: []
    });
  },

  removeGameById: async (gameId) => {
    const current = get().game;
    await deleteGame(gameId);
    const games = await listGames();
    set({
      games,
      game: current?.id === gameId ? null : current
    });
  },

  setScreen: (screen) => {
    set({ screen });
    if (screen === "home") {
      void get().refreshGames();
    }
  },

  toggleThemeQuick: () => {
    const currentTheme = get().settings.theme;
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    get().updateSetting("theme", nextTheme);
  },

  setSettingsOpen: (open) => set({ settingsOpen: open }),

  updateSetting: (key, value) => {
    const next = { ...get().settings, [key]: value };
    saveSettings(next);
    if (key === "theme") {
      applyTheme(next.theme);
    }
    set({ settings: next });
  },

  selectCell: (row, col) => {
    const game = get().game;
    const value = game ? Number(game.current81[row * 9 + col]) : 0;
    set({
      selectedCell: { row, col },
      selectedDigit: value >= 1 && value <= 9 ? value : null
    });
  },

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
    set({ selectedDigit: value >= 1 && value <= 9 ? value : null });

    const updated = applyMove(state.game, {
      row,
      col,
      value
    });

    if (updated === state.game) {
      return;
    }

    set({ game: updated });
    schedulePersist(updated, set);
  },

  eraseValue: () => get().inputValue(0),

  undo: () => {
    const state = get();
    if (!state.game) {
      return;
    }
    const updated = undoMove(state.game);
    set({ game: updated, conflicts: [], selectedDigit: selectedDigitAtCell(updated, state.selectedCell) });
    schedulePersist(updated, set);
  },

  redo: () => {
    const state = get();
    if (!state.game) {
      return;
    }
    const updated = redoMove(state.game);
    set({ game: updated, conflicts: [], selectedDigit: selectedDigitAtCell(updated, state.selectedCell) });
    schedulePersist(updated, set);
  },

  tick: (deltaMs) => {
    const state = get();
    if (!state.game || state.game.status !== "active" || state.screen !== "game") {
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
