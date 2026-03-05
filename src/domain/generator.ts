import type { Difficulty, Grid81 } from "./types";
import { countGivens, setCellValue } from "./grid";
import { countSolutions, solveGrid } from "./solver";

const DIFFICULTY_GIVENS: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 40, max: 50 },
  normal: { min: 34, max: 39 },
  hard: { min: 28, max: 33 },
  expert: { min: 24, max: 27 },
  insane: { min: 17, max: 23 }
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffledIndices(): number[] {
  const indices = Array.from({ length: 81 }, (_, index) => index);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

function generateSolvedGrid(): Grid81 {
  const emptyGrid = "0".repeat(81);
  const solved = solveGrid(emptyGrid, Math.random);
  if (!solved) {
    throw new Error("Failed to generate solved Sudoku grid.");
  }
  return solved;
}

function carvePuzzle(solution81: Grid81, targetGivens: number): Grid81 {
  let puzzle = solution81;
  const indices = shuffledIndices();

  for (const index of indices) {
    if (countGivens(puzzle) <= targetGivens) {
      break;
    }

    const row = Math.floor(index / 9);
    const col = index % 9;
    if (puzzle[index] === "0") {
      continue;
    }

    const candidate = setCellValue(puzzle, row, col, 0);
    const solutionCount = countSolutions(candidate, 2);
    if (solutionCount === 1) {
      puzzle = candidate;
    }
  }

  return puzzle;
}

/**
 * Generates puzzle+solution pair with unique solution in requested difficulty band.
 */
export function generatePuzzle(difficulty: Difficulty): { puzzle81: Grid81; solution81: Grid81 } {
  const band = DIFFICULTY_GIVENS[difficulty];
  const attemptLimit = difficulty === "insane" ? 120 : 60;

  for (let attempt = 0; attempt < attemptLimit; attempt += 1) {
    const solution81 = generateSolvedGrid();
    const targetGivens = randomInt(band.min, band.max);
    const puzzle81 = carvePuzzle(solution81, targetGivens);
    const givens = countGivens(puzzle81);

    if (givens >= band.min && givens <= band.max && countSolutions(puzzle81, 2) === 1) {
      return { puzzle81, solution81 };
    }
  }

  throw new Error(`Could not generate a unique ${difficulty} puzzle in time.`);
}

export function getDifficultyBand(difficulty: Difficulty): { min: number; max: number } {
  return DIFFICULTY_GIVENS[difficulty];
}
