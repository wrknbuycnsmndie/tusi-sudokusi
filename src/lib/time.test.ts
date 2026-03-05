import { expect, test } from "bun:test";
import { formatElapsed } from "./time";

test("formatElapsed returns mm:ss", () => {
  expect(formatElapsed(0)).toBe("00:00");
  expect(formatElapsed(65_000)).toBe("01:05");
});
