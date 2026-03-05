import type { CellPos, Grid81 } from "./types";
import { assertGrid81, getCellValue } from "./grid";

function pushConflict(conflicts: CellPos[], row: number, col: number): void {
  if (!conflicts.some((entry) => entry.row === row && entry.col === col)) {
    conflicts.push({ row, col });
  }
}

/**
 * Validates a candidate move against puzzle constraints and current board state.
 */
export function validateMove(
  puzzle81: Grid81,
  current81: Grid81,
  row: number,
  col: number,
  value: number
): { ok: boolean; conflicts: CellPos[] } {
  assertGrid81(puzzle81);
  assertGrid81(current81);

  if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || row > 8 || col < 0 || col > 8) {
    return { ok: false, conflicts: [] };
  }
  if (!Number.isInteger(value) || value < 1 || value > 9) {
    return { ok: false, conflicts: [] };
  }
  if (getCellValue(puzzle81, row, col) !== 0) {
    return { ok: false, conflicts: [{ row, col }] };
  }

  const conflicts: CellPos[] = [];

  for (let checkCol = 0; checkCol < 9; checkCol += 1) {
    if (checkCol === col) {
      continue;
    }
    if (getCellValue(current81, row, checkCol) === value) {
      pushConflict(conflicts, row, checkCol);
    }
  }

  for (let checkRow = 0; checkRow < 9; checkRow += 1) {
    if (checkRow === row) {
      continue;
    }
    if (getCellValue(current81, checkRow, col) === value) {
      pushConflict(conflicts, checkRow, col);
    }
  }

  const rowBase = Math.floor(row / 3) * 3;
  const colBase = Math.floor(col / 3) * 3;
  for (let r = rowBase; r < rowBase + 3; r += 1) {
    for (let c = colBase; c < colBase + 3; c += 1) {
      if (r === row && c === col) {
        continue;
      }
      if (getCellValue(current81, r, c) === value) {
        pushConflict(conflicts, r, c);
      }
    }
  }

  if (conflicts.length > 0) {
    pushConflict(conflicts, row, col);
  }

  return { ok: conflicts.length === 0, conflicts };
}

/**
 * Returns true when current board exactly equals solved board.
 */
export function isSolved(current81: Grid81, solution81: Grid81): boolean {
  assertGrid81(current81);
  assertGrid81(solution81);
  return current81 === solution81;
}
