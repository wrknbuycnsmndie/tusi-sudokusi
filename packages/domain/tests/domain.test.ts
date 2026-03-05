import { describe, expect, test } from "bun:test";
import {
  applyMove,
  countGivens,
  countSolutions,
  generatePuzzle,
  getDifficultyBand,
  isConsistent,
  isSolved,
  parseGrid,
  serializeGrid,
  validateMove,
  type Difficulty,
  type GameState
} from "../src/index";

function assertSolvedGrid(solution81: string): void {
  expect(solution81).toHaveLength(81);
  const grid = parseGrid(solution81);

  for (let i = 0; i < 9; i += 1) {
    const rowSet = new Set(grid[i]);
    expect(rowSet.size).toBe(9);

    const colSet = new Set(grid.map((row) => row[i]));
    expect(colSet.size).toBe(9);
  }

  for (let row = 0; row < 9; row += 3) {
    for (let col = 0; col < 9; col += 3) {
      const boxValues: number[] = [];
      for (let r = row; r < row + 3; r += 1) {
        for (let c = col; c < col + 3; c += 1) {
          boxValues.push(grid[r][c]);
        }
      }
      expect(new Set(boxValues).size).toBe(9);
    }
  }
}

describe("serialization", () => {
  test("roundtrips 9x9 grid", () => {
    const source = [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [4, 5, 6, 7, 8, 9, 1, 2, 3],
      [7, 8, 9, 1, 2, 3, 4, 5, 6],
      [2, 3, 4, 5, 6, 7, 8, 9, 1],
      [5, 6, 7, 8, 9, 1, 2, 3, 4],
      [8, 9, 1, 2, 3, 4, 5, 6, 7],
      [3, 4, 5, 6, 7, 8, 9, 1, 2],
      [6, 7, 8, 9, 1, 2, 3, 4, 5],
      [9, 1, 2, 3, 4, 5, 6, 7, 8]
    ];
    const serialized = serializeGrid(source);
    const parsed = parseGrid(serialized);
    expect(parsed).toEqual(source);
  });
});

describe("generator and uniqueness", () => {
  const difficulties: Difficulty[] = ["easy", "medium", "hard"];

  for (const difficulty of difficulties) {
    test(`generates valid ${difficulty} puzzle with unique solution`, () => {
      const { puzzle81, solution81 } = generatePuzzle(difficulty);
      assertSolvedGrid(solution81);
      expect(isConsistent(puzzle81)).toBe(true);
      expect(countSolutions(puzzle81, 2)).toBe(1);
      const givens = countGivens(puzzle81);
      const band = getDifficultyBand(difficulty);
      expect(givens).toBeGreaterThanOrEqual(band.min);
      expect(givens).toBeLessThanOrEqual(band.max);
    });

    test(`checks uniqueness across 10 samples for ${difficulty}`, () => {
      for (let i = 0; i < 10; i += 1) {
        const { puzzle81 } = generatePuzzle(difficulty);
        expect(countSolutions(puzzle81, 2)).toBe(1);
      }
    });
  }
});

describe("move validation", () => {
  test("detects row conflicts", () => {
    const puzzle81 =
      "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
    const current81 = puzzle81;
    const result = validateMove(puzzle81, current81, 0, 2, 5);
    expect(result.ok).toBe(false);
    expect(result.conflicts.length).toBeGreaterThan(0);
  });
});

describe("state transitions", () => {
  test("applies valid move and solved state", () => {
    const solution81 =
      "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
    const puzzle81 =
      "034678912672195348198342567859761423426853791713924856961537284287419635345286179";

    const initial: GameState = {
      difficulty: "easy",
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

    const updated = applyMove(initial, { row: 0, col: 0, value: 5 });
    expect(updated.current81[0]).toBe("5");
    expect(isSolved(updated.current81, solution81)).toBe(true);
    expect(updated.status).toBe("completed");
  });
});
