// The top card for a hive opened from its page. Only its explicit actions
// can change the hive selection, agree to HTTP or start work.
import { foundNotes, hubOrigin, openWorkText } from "./hive-choice.js";
import type { FoundHive } from "./hive-choice.js";
import { linkedHive, linkedProfile } from "./linked-hive.js";
import { invoke } from "./tauri.js";
import { showToolTiles } from "./tool-tiles.js";
import { toolInfo } from "./ai-tool.js";
import { HIVECTL_LIMITS } from "./limits.js";
import type { RelayLimits } from "./limits.js";

interface LinkedHiveSetup {
  tool: string;
  default_tool: string;
  model: { model: string; effort: string } | null;
  limits: RelayLimits;
  role: string | null;
}

import {
  accessHub,
  byId,
  chip,
  isListed,
  joinParts,
  joinedHives,
  openHiveList,
  page,
  pushButton,
  renderSetup,
  start,
  textLine,
} from "./choose-hive.js";

let opened: FoundHive | null = null;
let linkedCardKey = "";

export async function openLinkedHive(): Promise<void> {
  const hive = linkedHive(window.location.search);
  if (hive === null) return;
  try {
    opened = await invoke<FoundHive>("find_hive", { address: hive });
    renderSetup();
    const card = byId("linked-setup").hidden ? byId("setup") : byId("linked-setup");
    const title = card.querySelector<HTMLElement>("h2");
    if (title) {
      title.tabIndex = -1;
      title.focus();
    }
  } catch (err) {
    const note = byId("address-note");
    note.textContent = `The link did not lead to a hive: ${err}`;
    note.classList.add("text-danger");
    byId("address-note").scrollIntoView({ block: "center" });
  }
}

export function clearLinkedHive(): void {
  if (!opened) return;
  opened = null;
  linkedCardKey = "";
  byId("linked-card").replaceChildren();
  byId("linked-note").textContent = "";
  const url = new URL(window.location.href);
  url.searchParams.delete("hive");
  history.replaceState(null, "", url);
}

function backToHives(): void {
  clearLinkedHive();
  renderSetup();
  const heading = byId(byId("setup").hidden ? "joined-heading" : "setup-heading");
  heading.tabIndex = -1;
  heading.focus();
}

async function showLinkedSettings(
  target: HTMLElement,
  name: string,
  saved?: string[],
): Promise<void> {
  const setup = await invoke<LinkedHiveSetup>("linked_hive_setup", { hive: name }).catch(
    () => null,
  );
  if (!setup || !target.isConnected) return;
  const tiles = document.createElement("div");
  tiles.className = "tool-tiles";
  tiles.setAttribute("role", "radiogroup");
  tiles.setAttribute("aria-label", "AI tool");
  showToolTiles(tiles, {
    chosen: setup.tool,
    defaultTool: setup.default_tool,
    locked: true,
    saved,
  });
  const details = document.createElement("dl");
  details.className = "linked-settings";
  const { choosesModel, ownEffort } = toolInfo(setup.tool);
  const fields = [
    ["Model", setup.model?.model || (choosesModel ? "Chosen by the AI tool" : "Choose a model")],
    ["Effort", ownEffort ? "Chosen by the AI tool" : setup.model?.effort || "Default"],
    ["Memory limit", `${setup.limits.memory_gb ?? HIVECTL_LIMITS.memory_gb} GB`],
    ["CPU limit", String(setup.limits.cpus ?? HIVECTL_LIMITS.cpus)],
    ["Agent role", setup.role || "General work"],
  ];
  for (const [label, value] of fields) {
    const pair = document.createElement("div");
    pair.append(
      Object.assign(document.createElement("dt"), { textContent: label }),
      Object.assign(document.createElement("dd"), { textContent: value }),
    );
    details.append(pair);
  }
  target.append(textLine("AI tool", "label"), tiles, details);
}

// True when the linked hive needs its own card before the regular controls.
export function renderLinkedHive(): boolean {
  const section = byId("linked-setup");
  const chosen = page.state?.hive;
  const found = opened;
  const back = byId("linked-back");
  const badge = byId("chosen-badge");
  if (!found) {
    section.hidden = true;
    badge.textContent = "Chosen";
    if (back.firstChild) back.replaceChildren();
    return false;
  }

  const profile = linkedProfile(joinedHives(), found.address, chosen?.hive_name);
  const name = profile?.name ?? found.name;
  const backLabel = chosen ? `Back to ${chosen.hive_name}` : "Back to Hives";
  if (
    found.joined &&
    name === chosen?.hive_name &&
    hubOrigin(chosen.hub_url) === hubOrigin(found.address)
  ) {
    section.hidden = true;
    badge.textContent = "Opened from its page";
    if (!back.firstChild) back.append(pushButton(backLabel, "", backToHives));
    return false;
  }

  section.hidden = false;
  const running = Boolean(
    page.state?.starting ||
    page.starting ||
    (page.state?.relay && page.state.relay.status !== "stopped") ||
    page.state?.relays?.some(({ relay }) => relay && relay.status !== "stopped"),
  );
  const request = found.joined ? null : accessHub(found.address);
  const key = JSON.stringify([found, name, backLabel, running, request]);
  if (key === linkedCardKey) return true;
  linkedCardKey = key;
  const card = document.createElement("div");
  card.className = "card";
  const header = document.createElement("div");
  header.className = "card-header";
  header.append(
    textLine(name, "card-title"),
    chip("Opened from its page"),
    textLine(openWorkText(found.open_work), "card-meta"),
  );
  card.append(header, textLine(found.shown, "card-text"));
  if (found.description) card.append(textLine(found.description, "card-text"));
  if (running) {
    const status = Object.assign(document.createElement("a"), {
      href: "simple-view.html",
      textContent: "Go to Status",
    });
    card.append(
      textLine("A relay is working for another hive. It will keep working there.", "card-text"),
      status,
      pushButton(backLabel, "", backToHives),
    );
  } else if (request) {
    card.append(
      textLine("This hive asks you to request access before joining.", "card-text"),
      pushButton("Request access in the browser", "btn-primary", () => void openHiveList(request)),
      pushButton(backLabel, "", backToHives),
    );
  } else {
    if (found.joined && chosen) {
      card.append(
        textLine(
          `Your chosen hive stays ${chosen.hive_name} until you press Start or Work for ${name}.`,
          "card-text",
        ),
      );
    }
    if (found.joined) {
      const setup = document.createElement("div");
      card.append(setup);
      void showLinkedSettings(setup, name, profile?.own_tools);
    }
    if (!found.joined) {
      card.append(
        ...foundNotes(found, isListed(found.address)).map((text) => textLine(text, "card-text")),
      );
    }
    card.append(
      ...joinParts({
        name,
        address: profile?.hub ?? found.address,
        asks: found.http && (!found.accepted || name !== found.name),
        label: found.joined ? "Start" : "Join",
        note: (text, failed = false) => {
          byId("linked-note").textContent = text;
          byId("linked-note").classList.toggle("text-danger", failed);
        },
        cancel: backToHives,
        cancelLabel: backLabel,
        done: () => {},
        ready: found.joined
          ? async () => {
              const selected = page.state?.hive;
              if (
                selected?.hive_name === name &&
                hubOrigin(selected.hub_url) === hubOrigin(found.address) &&
                !byId<HTMLButtonElement>("btn-start").disabled
              )
                await start();
            }
          : undefined,
      }),
    );
  }
  byId("linked-card").replaceChildren(card);
  return true;
}
