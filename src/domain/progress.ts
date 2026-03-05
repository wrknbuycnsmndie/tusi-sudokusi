import type { Grid81 } from "./types";
import { assertGrid81 } from "./grid";

/**
 * Returns digits that are correctly placed in all 9 positions.
 */
export function getCompletedDigits(current81: Grid81, solution81: Grid81): number[] {
  assertGrid81(current81);
  assertGrid81(solution81);

  const correctCounts = new Array<number>(10).fill(0);
  for (let index = 0; index < 81; index += 1) {
    const current = Number(current81[index]);
    const solution = Number(solution81[index]);
    if (current > 0 && current === solution) {
      correctCounts[current] += 1;
    }
  }

  const completed: number[] = [];
  for (let digit = 1; digit <= 9; digit += 1) {
    if (correctCounts[digit] === 9) {
      completed.push(digit);
    }
  }
  return completed;
}
