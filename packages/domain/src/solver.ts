import type { Grid81 } from "./types";
import { assertGrid81 } from "./grid";

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function toCells(grid81: Grid81): number[] {
  return grid81.split("").map((char) => Number(char));
}

function fromCells(cells: number[]): Grid81 {
  return cells.join("");
}

function boxStart(index: number): number {
  return Math.floor(index / 3) * 3;
}

function isAllowed(cells: number[], row: number, col: number, value: number): boolean {
  for (let i = 0; i < 9; i += 1) {
    if (cells[row * 9 + i] === value) {
      return false;
    }
    if (cells[i * 9 + col] === value) {
      return false;
    }
  }

  const rowBase = boxStart(row);
  const colBase = boxStart(col);
  for (let r = rowBase; r < rowBase + 3; r += 1) {
    for (let c = colBase; c < colBase + 3; c += 1) {
      if (cells[r * 9 + c] === value) {
        return false;
      }
    }
  }

  return true;
}

function shuffledDigits(random: () => number): number[] {
  const values = [...DIGITS];
  for (let i = values.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function findBestCell(cells: number[]): { index: number; candidates: number[] } | null {
  let bestIndex = -1;
  let bestCandidates: number[] | null = null;

  for (let index = 0; index < 81; index += 1) {
    if (cells[index] !== 0) {
      continue;
    }
    const row = Math.floor(index / 9);
    const col = index % 9;
    const candidates = DIGITS.filter((digit) => isAllowed(cells, row, col, digit));
    if (candidates.length === 0) {
      return { index, candidates: [] };
    }
    if (bestCandidates === null || candidates.length < bestCandidates.length) {
      bestCandidates = candidates;
      bestIndex = index;
      if (candidates.length === 1) {
        break;
      }
    }
  }

  if (bestIndex === -1 || bestCandidates === null) {
    return null;
  }

  return { index: bestIndex, candidates: bestCandidates };
}

function solveBacktrack(cells: number[], random?: () => number): boolean {
  const choice = findBestCell(cells);
  if (choice === null) {
    return true;
  }
  if (choice.candidates.length === 0) {
    return false;
  }

  const row = Math.floor(choice.index / 9);
  const col = choice.index % 9;
  const sequence = random
    ? shuffledDigits(random).filter((digit) => choice.candidates.includes(digit))
    : choice.candidates;

  for (const value of sequence) {
    if (!isAllowed(cells, row, col, value)) {
      continue;
    }
    cells[choice.index] = value;
    if (solveBacktrack(cells, random)) {
      return true;
    }
    cells[choice.index] = 0;
  }

  return false;
}

function countBacktrack(cells: number[], limit: number, counter: { value: number }): void {
  if (counter.value >= limit) {
    return;
  }

  const choice = findBestCell(cells);
  if (choice === null) {
    counter.value += 1;
    return;
  }
  if (choice.candidates.length === 0) {
    return;
  }

  const row = Math.floor(choice.index / 9);
  const col = choice.index % 9;
  for (const value of choice.candidates) {
    if (!isAllowed(cells, row, col, value)) {
      continue;
    }
    cells[choice.index] = value;
    countBacktrack(cells, limit, counter);
    cells[choice.index] = 0;
    if (counter.value >= limit) {
      return;
    }
  }
}

/**
 * Solves a puzzle and returns a solved grid, or null if unsolvable.
 */
export function solveGrid(grid81: Grid81, random?: () => number): Grid81 | null {
  assertGrid81(grid81);
  const cells = toCells(grid81);
  if (solveBacktrack(cells, random)) {
    return fromCells(cells);
  }
  return null;
}

/**
 * Counts number of valid solutions up to the specified limit.
 */
export function countSolutions(grid81: Grid81, limit = 2): number {
  assertGrid81(grid81);
  const cells = toCells(grid81);
  const counter = { value: 0 };
  countBacktrack(cells, limit, counter);
  return counter.value;
}

/**
 * Returns true when grid has no rule violations for existing digits.
 */
export function isConsistent(grid81: Grid81): boolean {
  assertGrid81(grid81);
  const cells = toCells(grid81);

  for (let row = 0; row < 9; row += 1) {
    const seen = new Set<number>();
    for (let col = 0; col < 9; col += 1) {
      const value = cells[row * 9 + col];
      if (value === 0) {
        continue;
      }
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
    }
  }

  for (let col = 0; col < 9; col += 1) {
    const seen = new Set<number>();
    for (let row = 0; row < 9; row += 1) {
      const value = cells[row * 9 + col];
      if (value === 0) {
        continue;
      }
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
    }
  }

  for (let rowBase = 0; rowBase < 9; rowBase += 3) {
    for (let colBase = 0; colBase < 9; colBase += 3) {
      const seen = new Set<number>();
      for (let row = rowBase; row < rowBase + 3; row += 1) {
        for (let col = colBase; col < colBase + 3; col += 1) {
          const value = cells[row * 9 + col];
          if (value === 0) {
            continue;
          }
          if (seen.has(value)) {
            return false;
          }
          seen.add(value);
        }
      }
    }
  }

  return true;
}
