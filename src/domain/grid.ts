import type { Grid81 } from "./types";

const GRID_SIZE = 9;
const GRID_CELLS = 81;

/**
 * Converts a 9x9 numeric grid into compact 81-char string form.
 */
export function serializeGrid(grid: number[][]): Grid81 {
  if (grid.length !== GRID_SIZE || grid.some((row) => row.length !== GRID_SIZE)) {
    throw new Error("Grid must be 9x9.");
  }

  const output = new Array<string>(GRID_CELLS);
  let index = 0;
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const value = grid[row][col];
      if (!Number.isInteger(value) || value < 0 || value > 9) {
        throw new Error("Grid values must be integers from 0 to 9.");
      }
      output[index] = value.toString();
      index += 1;
    }
  }

  return output.join("");
}

/**
 * Parses compact 81-char grid into a 9x9 matrix.
 */
export function parseGrid(grid81: Grid81): number[][] {
  assertGrid81(grid81);

  const matrix: number[][] = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    const rowData: number[] = [];
    for (let col = 0; col < GRID_SIZE; col += 1) {
      rowData.push(Number(grid81[row * GRID_SIZE + col]));
    }
    matrix.push(rowData);
  }
  return matrix;
}

export function assertGrid81(grid81: Grid81): void {
  if (grid81.length !== GRID_CELLS) {
    throw new Error("Grid81 must be exactly 81 chars.");
  }
  if (!/^[0-9]{81}$/.test(grid81)) {
    throw new Error("Grid81 must only contain digits from 0 to 9.");
  }
}

export function getCellIndex(row: number, col: number): number {
  return row * GRID_SIZE + col;
}

export function getCellValue(grid81: Grid81, row: number, col: number): number {
  return Number(grid81[getCellIndex(row, col)]);
}

export function setCellValue(grid81: Grid81, row: number, col: number, value: number): Grid81 {
  if (!Number.isInteger(value) || value < 0 || value > 9) {
    throw new Error("Cell value must be integer from 0 to 9.");
  }
  const index = getCellIndex(row, col);
  return `${grid81.slice(0, index)}${value}${grid81.slice(index + 1)}`;
}

export function countGivens(grid81: Grid81): number {
  assertGrid81(grid81);
  let count = 0;
  for (let i = 0; i < grid81.length; i += 1) {
    if (grid81[i] !== "0") {
      count += 1;
    }
  }
  return count;
}
