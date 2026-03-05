import type { GameState, HistoryEntry, Move, NotesMaskByCell } from "./types";
import { getCellIndex, setCellValue } from "./grid";
import { isSolved, validateMove } from "./validation";

function cloneNotes(notes: NotesMaskByCell): NotesMaskByCell {
  return { ...notes };
}

function snapshot(state: GameState): HistoryEntry {
  return {
    current81: state.current81,
    notesMaskByCell: cloneNotes(state.notesMaskByCell),
    mistakes: state.mistakes,
    elapsedMs: state.elapsedMs,
    status: state.status
  };
}

function toggleNote(notes: NotesMaskByCell, index: number, value: number): NotesMaskByCell {
  const bit = 1 << (value - 1);
  const existing = notes[index] ?? 0;
  const next = existing ^ bit;
  const result = cloneNotes(notes);

  if (next === 0) {
    delete result[index];
  } else {
    result[index] = next;
  }

  return result;
}

/**
 * Applies a move and returns the next immutable state.
 */
export function applyMove(state: GameState, move: Move): GameState {
  const { row, col, value, notesMode } = move;
  if (
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    !Number.isInteger(value) ||
    row < 0 ||
    row > 8 ||
    col < 0 ||
    col > 8 ||
    value < 0 ||
    value > 9
  ) {
    return state;
  }

  const index = getCellIndex(row, col);
  const currentValue = Number(state.current81[index]);
  const fixedValue = Number(state.puzzle81[index]);
  if (fixedValue !== 0) {
    return state;
  }

  const previous = snapshot(state);

  if (notesMode) {
    if (value < 1 || value > 9 || currentValue !== 0) {
      return state;
    }
    return {
      ...state,
      notesMaskByCell: toggleNote(state.notesMaskByCell, index, value),
      history: [...state.history, previous],
      future: []
    };
  }

  if (value === 0) {
    if (currentValue === 0) {
      return state;
    }
    const nextCurrent81 = setCellValue(state.current81, row, col, 0);
    const nextNotes = cloneNotes(state.notesMaskByCell);
    delete nextNotes[index];
    return {
      ...state,
      current81: nextCurrent81,
      notesMaskByCell: nextNotes,
      history: [...state.history, previous],
      future: [],
      status: "active"
    };
  }

  if (value === currentValue) {
    return state;
  }

  const correctValue = Number(state.solution81[index]);
  if (value !== correctValue) {
    return {
      ...state,
      mistakes: state.mistakes + 1,
      history: [...state.history, previous],
      future: []
    };
  }

  const validation = validateMove(state.puzzle81, state.current81, row, col, value);
  if (!validation.ok) {
    return {
      ...state,
      mistakes: state.mistakes + 1,
      history: [...state.history, previous],
      future: []
    };
  }

  const nextCurrent81 = setCellValue(state.current81, row, col, value);
  const nextNotes = cloneNotes(state.notesMaskByCell);
  delete nextNotes[index];
  const solved = isSolved(nextCurrent81, state.solution81);
  return {
    ...state,
    current81: nextCurrent81,
    notesMaskByCell: nextNotes,
    history: [...state.history, previous],
    future: [],
    status: solved ? "completed" : "active"
  };
}

/**
 * Undo one move from history.
 */
export function undoMove(state: GameState): GameState {
  if (state.history.length === 0) {
    return state;
  }

  const previous = state.history[state.history.length - 1];
  const remaining = state.history.slice(0, -1);
  const futureEntry = snapshot(state);
  return {
    ...state,
    current81: previous.current81,
    notesMaskByCell: cloneNotes(previous.notesMaskByCell),
    mistakes: previous.mistakes,
    elapsedMs: previous.elapsedMs,
    status: previous.status,
    history: remaining,
    future: [futureEntry, ...state.future]
  };
}

/**
 * Redo one move from future stack.
 */
export function redoMove(state: GameState): GameState {
  if (state.future.length === 0) {
    return state;
  }

  const [next, ...rest] = state.future;
  const historyEntry = snapshot(state);
  return {
    ...state,
    current81: next.current81,
    notesMaskByCell: cloneNotes(next.notesMaskByCell),
    mistakes: next.mistakes,
    elapsedMs: next.elapsedMs,
    status: next.status,
    history: [...state.history, historyEntry],
    future: rest
  };
}
