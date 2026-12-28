import assert from "node:assert/strict";
import { test } from "node:test";
import { copiesSum, copyOf, knownNames, shownName, withCopies } from "./relay-copies.ts";

test("a copy has the name of its relay and a number", () => {
  assert.deepEqual(copyOf("docs.2"), { relay: "docs", number: 2 });
  assert.deepEqual(copyOf("docs.32"), { relay: "docs", number: 32 });
  for (const name of ["docs", "docs.1", "docs.33", "docs.02", "docs.x", ".2"])
    assert.deepEqual(copyOf(name), { relay: name, number: 1 });
  assert.equal(shownName("docs.2"), "docs 2");
  assert.equal(shownName("docs"), "docs");
});

test("a hive or saved relay whose own name ends in a number is no copy", () => {
  const known = knownNames("hive-v1.2", [{ name: "wasps", relays: ["Docs.3"] }]);
  assert.deepEqual(known, ["hive-v1.2", "wasps", "Docs.3"]);
  assert.deepEqual(knownNames(null), []);
  assert.deepEqual(copyOf("hive-v1.2", known), { relay: "hive-v1.2", number: 1 });
  assert.equal(shownName("Hive-V1.2", known), "Hive-V1.2");
  assert.equal(shownName("docs.3", known), "docs.3");
  assert.equal(shownName("docs.2", known), "docs 2");
  assert.deepEqual(copyOf("hive-v1.2.2", known), { relay: "hive-v1.2", number: 2 });
  const rows = ["hive-v1.2", "hive-v1", "hive-v1.2.2"].map((name) => ({ name }));
  assert.deepEqual(
    withCopies(rows, known).map((row) => row.name),
    ["hive-v1.2", "hive-v1.2.2", "hive-v1"],
  );
});

test("the copies stand behind their relay", () => {
  const rows = ["bees", "docs", "docs.3", "bees.10", "docs.2", "bees.2"].map((name) => ({ name }));
  assert.deepEqual(
    withCopies(rows).map((row) => row.name),
    ["bees", "bees.2", "bees.10", "docs", "docs.2", "docs.3"],
  );
});

test("the sum says what the copies need and how many fit", () => {
  assert.deepEqual(copiesSum(2, 7, 24, 0), {
    text: "2 copies × 7 GB = 14 GB. This computer has room for 24 GB.",
    tooMany: false,
  });
  assert.deepEqual(copiesSum(5, 7, 24, 0), {
    text: "5 copies × 7 GB = 35 GB. This computer has room for 24 GB. Only 3 would start.",
    tooMany: true,
  });
  // The running ones have their memory already.
  assert.deepEqual(copiesSum(3, 7, 15, 1), {
    text: "3 copies × 7 GB = 21 GB. This computer has room for 15 GB more.",
    tooMany: false,
  });
  assert.match(copiesSum(4, 7, 15, 1).text, / Only 3 would run\.$/);
  assert.equal(copiesSum(1, 4, null, 0).text, "1 copy × 4 GB = 4 GB.");
});
