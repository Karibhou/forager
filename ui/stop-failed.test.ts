import assert from "node:assert/strict";
import { test } from "node:test";
import { afterTaskText, quitBlocked, reasonText } from "./relay-status.ts";
import type { RelayState } from "./relay-status.ts";

// State as the service serializes it.
const state = (json: string): RelayState => JSON.parse(json);

test("a relay that could not be stopped says so and how to go on", () => {
  const reason = JSON.parse(
    '{"RelayStopFailed":{"action":"Choose Stop contributing to try again"}}',
  );
  assert.equal(
    reasonText(reason),
    "The relay could not be stopped; it may still take work. Choose Stop contributing to try again.",
  );
});

test("a quit of Forager that a relay holds up is known by the warning about that relay", () => {
  const warning = '{"RelayStopFailed":{"action":"Choose Stop to try again"}}';
  const own = state(
    `{"mode":"NeedsAttention","after_task":"Quit","reason":${warning},"relay":null}`,
  );
  const named = state(
    `{"mode":"Idle","after_task":"Quit","reason":null,"relay":null,"relays":[{"mode":"NeedsAttention","reason":${warning}}]}`,
  );
  for (const blocked of [own, named]) {
    assert.equal(quitBlocked(blocked), true);
    assert.match(afterTaskText(blocked) ?? "", /^Forager cannot quit: a relay did not stop/);
  }
});
