// Your relays: the relays of the chosen hive, each with its role, state and
// task, and adding, starting, pausing, stopping and removing the named ones.

import { EFFORT_LEVELS, cleanRole, rulesSummary } from "./hive-choice.js";
import type { JoinedHive, RulesCheck } from "./hive-choice.js";
import { actionLabel, hasTask, relayPageRows } from "./relays-model.js";
import type { RelayAction, RelaysPageState } from "./relays-model.js";
import { invoke, listen } from "./tauri.js";

const byId = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element: ${id}`);
  return el as T;
};

let state: RelaysPageState | null = null;
let joined: JoinedHive[] = [];
// One request at a time: a start takes a while, and the service refuses
// other changes meanwhile. Buttons stay enabled, so none loses the focus.
let busy = false;
// What the list shows, so it is rebuilt only when that changes.
let shown = "";
// The hive the rules under the form are for.
let rulesFor: string | null = null;

const say = (text: string): void => {
  byId("status").textContent = text;
};

const fail = (text: string): void => {
  byId("error").textContent = text;
};

function renderList(): void {
  if (!state) return;
  const current = state;
  const rows = relayPageRows(current, joined).map((row) => ({
    ...row,
    labels: row.actions.map((action) => actionLabel(action, hasTask(current, row.name))),
  }));
  const next = JSON.stringify(rows);
  if (next === shown) return;
  shown = next;

  const list = byId("relays");
  const active = document.activeElement;
  const focused = list.contains(active) ? (active as HTMLElement) : null;
  const focusedRow = focused?.closest<HTMLElement>("li")?.dataset.relay;
  const focusedAction = focused?.dataset.action;
  let target: HTMLElement | null = focused ? byId("list-heading") : null;

  list.replaceChildren(
    ...rows.map((row) => {
      const item = document.createElement("li");
      item.dataset.relay = row.name;
      const name = document.createElement("h3");
      name.textContent = row.name;
      name.tabIndex = -1;
      const text = document.createElement("p");
      text.textContent = row.text;
      item.append(name, text);
      if (row.name === focusedRow) target = name;
      if (row.own) {
        const note = document.createElement("p");
        note.className = "hint";
        note.textContent =
          "The hive's own relay. Start it on the Choose a hive page; pause it, or stop it with Quit Forager, on the page that shows what Forager is doing.";
        item.append(note);
        return item;
      }
      const actions = document.createElement("div");
      actions.className = "actions";
      row.actions.forEach((action, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn";
        button.dataset.action = action;
        button.textContent = row.labels[i];
        // The rows have the same buttons: say which relay each one is for.
        button.setAttribute("aria-label", `${row.labels[i]}: ${row.name}`);
        button.addEventListener("click", () => act(action, row.name));
        if (row.name === focusedRow && action === focusedAction) target = button;
        actions.append(button);
      });
      item.append(actions);
      return item;
    }),
  );
  target?.focus();
}

function render(): void {
  const hive = state?.hive?.hive_name ?? null;
  byId("no-hive").hidden = state === null || hive !== null;
  byId("list-section").hidden = hive === null;
  byId("add-section").hidden = hive === null;
  renderList();
  if (hive !== null && hive !== rulesFor) void showRules(hive);
}

async function refreshJoined(): Promise<void> {
  try {
    joined = await invoke<JoinedHive[]>("joined_hives");
  } catch (err) {
    fail(`Could not read your relays from hivectl: ${err}`);
  }
}

// What the hive accepts, asked with no model, and the model and effort saved
// for the hive's own relay as the ones to begin with.
async function showRules(hive: string): Promise<void> {
  rulesFor = hive;
  const saved = state?.relay_model;
  const model = byId<HTMLInputElement>("model");
  if (saved && model.value === "") {
    model.value = saved.model;
    byId<HTMLSelectElement>("effort").value = saved.effort;
  }
  const answer = await invoke<RulesCheck>("check_hive_rules", {
    hive,
    model: "",
    effort: "",
  }).catch(() => null);
  if (rulesFor !== hive) return;
  byId("rules").textContent = answer ? rulesSummary(answer) : "";
  const models = answer && !answer.accepted_models_are_patterns ? answer.accepted_models : [];
  byId("accepted-models").replaceChildren(
    ...models.map((value) => Object.assign(document.createElement("option"), { value })),
  );
}

// Run one request and show what came of it. Says whether it went through.
async function run(
  doing: string,
  done: string,
  failed: string,
  request: () => Promise<RelaysPageState>,
): Promise<boolean> {
  if (busy) return false;
  busy = true;
  fail("");
  say(doing);
  let ok = true;
  try {
    state = await request();
    say(done);
  } catch (err) {
    ok = false;
    say("");
    fail(`${failed}: ${err}`);
    // A request that failed may have changed the state too.
    state = await invoke<RelaysPageState>("get_state").catch(() => state);
  }
  await refreshJoined();
  busy = false;
  render();
  return ok;
}

function act(action: RelayAction, relay: string): void {
  if (action === "remove") {
    if (!busy) askRemove(relay);
    return;
  }
  const send = (command: string, args = {}) => invoke<RelaysPageState>(command, { relay, ...args });
  switch (action) {
    case "start":
      void run(`Starting ${relay}…`, `Started ${relay}.`, `Could not start ${relay}`, () =>
        send("start_contributing"),
      );
      break;
    case "pause":
      void run(`Pausing ${relay}…`, `Paused ${relay}.`, `Could not pause ${relay}`, () =>
        send("pause"),
      );
      break;
    case "resume":
      void run(`Resuming ${relay}…`, `Resumed ${relay}.`, `Could not resume ${relay}`, () =>
        send("resume"),
      );
      break;
    case "finish":
      void run(
        `Asking ${relay} to finish…`,
        `${relay} stops when its task is done.`,
        `Could not stop ${relay}`,
        () => send("quit", { finishFirst: true }),
      );
      break;
    case "stop":
      void run(`Stopping ${relay}…`, `Stopped ${relay}.`, `Could not stop ${relay}`, () =>
        send("quit", { finishFirst: false }),
      );
      break;
  }
}

let removing: string | null = null;

function askRemove(relay: string): void {
  removing = relay;
  byId("remove-what").textContent =
    `Forager forgets ${relay} and its role, model and effort. The hive and your other relays stay. You can add it again later.`;
  byId<HTMLDialogElement>("remove-dialog").showModal();
}

async function add(): Promise<void> {
  const hive = state?.hive?.hive_name;
  if (!hive) return;
  const box = byId<HTMLInputElement>("name");
  const name = box.value.trim();
  const role = cleanRole(byId<HTMLInputElement>("role").value);
  const model = byId<HTMLInputElement>("model").value.trim();
  const effort = byId<HTMLSelectElement>("effort").value;
  const added = await run(
    `Adding ${name}…`,
    `Added ${name}. Choose Start to run it.`,
    `Could not add ${name}`,
    async () => {
      // hivectl keeps the model with the relay, so one the hive would
      // refuse is not saved.
      const check = await invoke<RulesCheck>("check_hive_rules", { hive, model, effort });
      if (!check.can_start) throw check.why ?? "This hive does not accept this setup.";
      return invoke<RelaysPageState>("add_relay", { name, role, model, effort });
    },
  );
  if (added) {
    box.value = "";
    byId<HTMLInputElement>("role").value = "";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const effort = byId<HTMLSelectElement>("effort");
  for (const level of EFFORT_LEVELS)
    effort.append(Object.assign(document.createElement("option"), { value: level, text: level }));
  effort.value = "high";

  byId("add-form").addEventListener("submit", (event) => {
    event.preventDefault();
    void add();
  });
  const dialog = byId<HTMLDialogElement>("remove-dialog");
  byId("remove-cancel").addEventListener("click", () => dialog.close());
  byId("remove-confirm").addEventListener("click", () => {
    dialog.close();
    const name = removing;
    if (name === null) return;
    void run(`Removing ${name}…`, `Removed ${name}.`, `Could not remove ${name}`, () =>
      invoke<RelaysPageState>("remove_relay", { name }),
    );
  });
  // A relay added or removed with hivectl while Forager was in the background.
  window.addEventListener("focus", async () => {
    await refreshJoined();
    render();
  });

  void listen<RelaysPageState>("forager://state", (next) => {
    state = next;
    render();
  });
  await refreshJoined();
  try {
    state = await invoke<RelaysPageState>("get_state");
  } catch (err) {
    fail(`Forager's background service is not answering: ${err}`);
  }
  render();
});
