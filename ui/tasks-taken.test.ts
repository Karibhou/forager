import assert from "node:assert/strict";
import { test } from "node:test";
import { reasonText } from "./relay-status.ts";

test("a relay that took its tasks says how many", () => {
  const taken = (tasks: number) => ({ TasksTaken: { tasks, action: "Do this" } });
  assert.equal(reasonText(taken(3)), "Took its 3 new tasks. Do this.");
  assert.equal(reasonText(taken(1)), "Took its 1 new task. Do this.");
});
