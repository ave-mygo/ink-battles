import assert from "node:assert/strict";
import { test } from "bun:test";
import { getAnalysisArticleLimit } from "./analysis.ts";

// Catch granting unlimited article length to a free account with bonus calls,
// ignoring per-account configured caps, or treating guests as paid members.
for (const [name, limits, loggedIn, hasConsumption, expected] of [
  ["guest default", undefined, false, false, 60_000],
  ["free account default", undefined, true, false, 60_000],
  ["configured guest", { guestPerRequestChars: 12_000, loggedPerRequestChars: 24_000 }, false, false, 12_000],
  ["configured free account", { guestPerRequestChars: 12_000, loggedPerRequestChars: 24_000 }, true, false, 24_000],
  ["paid account", { loggedPerRequestChars: 24_000 }, true, true, null],
  ["guest cannot inherit paid privileges", undefined, false, true, 60_000],
]) {
  test(`${name} article length cap`, () => {
    assert.equal(getAnalysisArticleLimit(limits, loggedIn, hasConsumption), expected);
  });
}
