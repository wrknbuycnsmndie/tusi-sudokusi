import { expect, test } from "bun:test";
import { cn } from "../src/index";

test("cn merges classes", () => {
  expect(cn("p-2", "p-4", "text-sm")).toBe("p-4 text-sm");
});
