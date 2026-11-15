import assert from "node:assert/strict";
import { test } from "bun:test";
import { calculateAnalysisCalls } from "./billing.ts";

// Catch off-by-one tier changes and rounding up incomplete 20,000-character increments.
for (const [characters, calls] of [
  [0, 0],
  [1, 1],
  [9_999, 1],
  [10_000, 1],
  [10_001, 2],
  [29_999, 2],
  [30_000, 2],
  [30_001, 4],
  [59_999, 4],
  [60_000, 4],
  [60_001, 6],
  [79_999, 6],
  [80_000, 7],
  [80_001, 7],
  [99_999, 7],
  [100_000, 8],
  [120_000, 9],
  [1_000_000, 53],
]) {
  test(`${characters} characters consume ${calls} calls`, () => {
    assert.equal(calculateAnalysisCalls(characters), calls);
  });
}
