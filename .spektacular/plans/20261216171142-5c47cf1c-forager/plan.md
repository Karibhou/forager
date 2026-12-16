---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
---

# Plan: 20261216171142-5c47cf1c-forager

<!-- Metadata -->
<!-- Created: 2026-12-16T18:05:10Z -->
<!-- Commit: ac260dc8d4942fed2fd1e6723eeb390459d1c8f4 -->
<!-- Branch: hive-session/43be56f3b6e1 -->
<!-- Repository: hivecommons/forager -->

## Overview

Forager core: the first, smallest useful version of Forager, a Linux desktop app inspired by BOINC that lends a contributor's Claude Code to one hive in the background, shows what it is doing, and pauses or stops it safely, without a terminal. It opens hive contribution to people who do not live in a terminal, while keeping their quota limits, credentials and hive's container isolation intact. This plan builds the Flatpak app, its background service and window, and the written hive change proposals it depends on.

## Conventions

No project conventions apply to this feature: the forager knowledge base holds no entries yet. The binding rules come instead from the spec's constraints and the referenced design document `design:forager/decisions-and-research.md`.

## Architecture & Design Decisions

Forager is built to the settled design in `design:forager/decisions-and-research.md` (source `design`): one program with two modes inside one Linux Flatpak. The **service** mode starts at login, owns all policy (quota reserve, pause and its hold timer, "no new tasks", idle reasons, notifications) and is the only part that drives hive. The **window** mode is a client of the service over an authenticated local socket in the user's runtime directory; it sends commands and renders the state the service streams to it, so closing or crashing the window never touches work. Everything lives in the forager repository (the only registered repo) as a Rust workspace: a core library (state model, policy, hive client, local protocol), the service, and a Tauri 2 window with a plain HTML and TypeScript interface, following quorum-companion's layout, diagnostics log and release pipeline.

![Forager's parts and how they reach hive](images/forager-components.svg)

Hive is reached in exactly two ways, both read-only toward hive's files: the service runs **hivectl** for everything local (joining a hive, starting, pausing, draining, handing back and stopping the relay, reading relay status) and calls hive's **public HTTP** endpoints for the hub's hive list, open work and the model and effort check. Forager never opens `~/.config/hive` itself, never imports hive's code and never touches the container runtime directly: the relay keeps running in hive's own container isolation, and Forager only reports the isolation hivectl tells it. Every hivectl and hive capability Forager uses is detected at start-up; below the minimum, Forager refuses with a plain reason, and a missing optional capability switches to the documented fallback (for pause, handing back before the 30-minute lease ends). The hive changes this needs are written up as proposals for hive, not worked around.

Pause is a freeze with a hold limit, as the flow below shows. The service asks hivectl to freeze the relay's task and, where hive supports it, to report the task as paused; it then runs its own hold timer and hands the task back about five minutes before the hive's limit. "No new tasks" is a drain. Quitting asks finish-or-hand-back and does not exit the service until hive holds no task for the contributor. The quota reserve is passed to the relay's existing quota guard, and any tool whose quota cannot be read is never started.

![Pause, hold limit and hand-back](images/pause-and-hand-back-flow.svg)

The window opens on the Simple View: the current task, its hive and repository, how long it has run, the AI tool and its acceptance by the hive, the isolation, the quota left against the reserve, one large Pause control, "No new tasks", and a plain-language line saying why nothing is running when that is the case. State is mirrored in a tray icon where the desktop offers one and in the window title and notifications where it does not. Every control is reachable by keyboard and labelled for screen readers from the first screen built, with the Orca pass as the gate that decides whether the web view toolkit stays.

![Simple View mock-up](images/simple-view-mockup.svg)

This beats the alternatives because it keeps limits enforced with the window closed, leaves every piece of relay behaviour and every shared file in hive's hands, and reuses a stack and release process hivecommons already runs. Rejected options and their evidence are in `research.md#alternatives-considered-and-rejected`.

## Component Breakdown

All components are new; the forager repository holds no code yet. Hive's hivectl, contributor relay and public API are reused unchanged by Forager and extended only through the hive change proposals below.

- **Core library.** Owns the shared state model (hive joined, relay state, current task, idle reason, quota left, hold deadline), the plain-language reason catalogue, and the local protocol's message types and version. Used by both the service and the window; has no user interface and no direct access to hive.
- **Hive client.** Part of the core library. Runs hivectl with machine-readable output and parses it, calls the hub listing, open-work and model-check endpoints over HTTPS without following redirects, and negotiates versions and capabilities with both. The only code that talks to hive; it never passes tokens on a command line or into logs.
- **Service.** The long-running background mode. Owns policy: the quota reserve, pause and resume, the hold timer and hand-back, "no new tasks", quitting, the never-run-an-unmeasured-tool rule, and turning relay status into a reason. Starts at login when the contributor chooses, keeps a single instance, serves the local socket, and raises desktop notifications (expired login, handed back). Drives the relay only through the hive client.
- **Local channel.** A per-user socket that only the contributor's processes can open, with a token the service writes for the window. Carries commands from the window and a stream of state changes to it; versioned so window and service from different builds refuse each other plainly.
- **Window.** The Tauri 2 mode with the web interface: first-run checks and fixes, GitHub and Claude Code sign-in, the consent statement, choosing and joining a hive with its model rules shown, the Simple View, Pause, "No new tasks", quit choice, and the permissions screen. Holds no policy; everything it shows comes from the service.
- **Status surfaces.** A tray icon where the desktop has one, and otherwise the window title and notifications, showing working, paused, idle or needs-attention.
- **Diagnostics.** A bounded, local log free of personal data and secrets, readable from the window, as in quorum-companion; plus the credential scan the release runs over logs and screens.
- **Flatpak package.** The manifest, its listed permissions with reasons, and the host-access route the feasibility spike settles; desktop entry, icons and autostart.
- **Build, test and release pipeline.** A pinned container image for builds and tests, CI that runs unit, interface, accessibility and end-to-end tests against hive's fake hub, a scheduled run against real hive releases, and a tagged release that publishes the Flatpak.
- **Hive change proposals.** Written proposals, one per hive change the design document lists (with pause, resume and hand-back added to the hivectl relay commands), each giving the contract Forager relies on and its fallback, for filing with hive.

## Data Structures & Interfaces

- **`ForagerState`** — the single snapshot the service owns and streams to the window; the window renders only this.
  ```
  ForagerState { protocol: u32, mode: Working|Paused|Draining|Idle|NeedsAttention,
                 hive: Option<HiveRef>, relay: Option<RelayView>, task: Option<TaskView>,
                 reason: Option<Reason>, quota: Option<QuotaView>, hold_deadline: Option<Instant>,
                 setup: SetupChecks, capabilities: Capabilities }
  ```
- **`Reason`** — a stable code plus plain-language text and an optional action (`Paused`, `NoWork`, `QuotaReserveReached`, `QuotaUnmeasurable`, `LoginExpired{which}`, `ModelNotAccepted`, `HiveTooOld`, `FeatureMissing{what}`, `RuntimeMissing`, `ConsentNeeded`). Codes are what tests assert; text is for people and screen readers.
- **`SetupChecks`** — the first-run checklist: container runtime, hivectl and its version, GitHub sign-in, Claude Code sign-in, consent given (per hive and tool), each `Ok | Missing{fix}`.
- **`Capabilities`** — what hivectl and the joined hive offer (relay control verbs, paused state and max hold, hand-back, machine-readable output version, hub description); drives fallbacks.
- **Local protocol** — newline-delimited JSON over the local socket, first message a hello carrying the protocol version and the token.
  ```
  Command: Hello{version, token} | Pause | Resume | NoNewTasks | Quit{finish_first: bool}
         | JoinHive{hub, hive} | SetReserve{percent} | GiveConsent{hive, tool} | StartSignIn{which}
  Event:   State(ForagerState) | Notice{reason} | Error{code, text}
  ```
- **Hive client interface** — the only boundary to hive.
  ```
  trait Hive {
    fn capabilities() -> Capabilities
    fn hubs_hives(hub) -> [HiveListing{name, description, open_work}]
    fn check_model(hive, tool, model, effort) -> Admission{allowed, reason, accepted_models, min_effort}
    fn join(hub, hive); fn relay_start(profile, reserve); fn relay_status() -> RelayStatus
    fn relay_pause(); fn relay_resume(); fn relay_drain(); fn relay_hand_back(); fn relay_stop()
    fn github_sign_in(token_via_stdin)
  }
  ```
  `RelayStatus`, `HiveListing` and `Admission` mirror hive's versioned machine-readable output; unknown fields are ignored and missing required fields raise `FeatureMissing`.
- **Forager settings** — Forager's own small settings file in its config directory (start at login, quota reserve, consent records per hive and tool). It never stores tokens and never duplicates hive's profiles.

## Implementation Detail

- **A new repository shape, copied from quorum-companion.** A Rust workspace with a core library crate and the Tauri application crate, a framework-free HTML and TypeScript interface, per-platform Tauri configuration (Linux only for now), and build scripts that run inside the pinned container image. A developer who knows quorum-companion finds the same layout, diagnostics log and release workflow.
- **One binary, two modes.** The entry point chooses service or window mode from its arguments; the window, when started without a running service, starts the service first and then connects. Only the service holds the single-instance lock.
- **A state machine owned by the service.** Relay status from hivectl, timers (hold deadline, reconnect back-off) and user commands are the only inputs; each produces a new `ForagerState`, which is pushed to every connected window. Policy rules (reserve, unmeasured tool, consent, capability fallbacks) are pure functions over that state, so they are unit-tested without hive.
- **A single hive boundary.** All hivectl invocations and HTTP calls sit behind the hive client interface, with a fake implementation for unit tests and the real hivectl plus hive's fake hub for end-to-end tests. Nothing else in the code base starts a process or opens a network connection.
- **Reasons as data.** Every idle or blocked state maps to one `Reason` code with fixed text, so the window, tray, notifications and tests share one catalogue, and screen readers announce the same words that are shown.
- **Accessibility built in from the first screen.** Semantic HTML controls, visible focus, a live region for state changes, and an automated accessibility check in the interface tests, with the manual Orca pass as a release gate.
- **Secrets never leave their owners.** Tokens are handed to hivectl over standard input and never held in Forager's state, settings, logs or protocol; the diagnostics log redacts anything token-shaped, and a release check scans logs and screenshots for secrets.
- **Feasibility first.** Before the interface is built, two short spikes settle the riskiest assumptions: whether the Flatpak can drive host hivectl and the container runtime with acceptable permissions, and whether the web view passes the Orca and keyboard gate.

## Dependencies

- **Design documents this plan was built on:** `forager/decisions-and-research.md` from the `design` design source — the settled product decisions, the BOINC mapping and the hive-change table this plan implements.
- **hivecommons/hive (hivectl, contributor relay, public contributor API)** — used as-is for joining hives, relay status and the model check; **needs changes** for checkout-free relay start, stop, pause, resume, drain, hand-back and status with versioned machine-readable output, a version and capabilities command, the paused task state with a maximum hold, an explicit hand-back message, reporting expired logins, holding work when quota is unreadable, a GitHub sign-in input, a profiles schema policy, hub descriptions with open work, recording the registering client, and the published fake hub and fake AI tool. Forager ships with fallbacks where the design gives one; the relay-control and fake-hub changes must land before the end-to-end tests and the release.
- **hive's contributor container image** — runs the relay and Claude Code; may need Claude Code sign-in with a browser link from inside the container (to verify).
- **A container runtime on the host (podman or docker)** — required, detected, not installed by Forager.
- **Claude Code** — the one AI tool supported; its quota is read by hive's existing quota guard.
- **Tauri 2 and the Rust toolchain** — the application framework and its tray, autostart and notification support; no changes.
- **Flatpak, the freedesktop runtime and portals (background, notifications, status notifier)** — packaging and desktop integration; Flathub, or a hivecommons-hosted repository if Flathub refuses the needed permission.
- **A hivecommons GitHub OAuth app** — needed for Forager's own browser sign-in when no GitHub CLI sign-in exists; must be registered by a hivecommons owner before that path can ship.
- **quorum-companion** — reference for layout, diagnostics log, release workflow and release-tag rules; nothing is imported from it.
- **Upstream specs and plans** — none: this is the first spec of epic `20261216171142-5c47cf1c-forager`; its nine sibling specs depend on this one, not the other way round.

## Testing Approach

Three layers, as the design sets out; the project has no existing test conventions, so this plan establishes them, following quorum-companion's split between Rust tests and interface tests.

- **Unit tests (most coverage: the service's policy and the hive client).** The state machine and policy rules are tested against a fake hive client: the reserve stops new work; an unreadable quota never starts a task; pause freezes and hand-back fires about five minutes before the hive's limit, or before 25 minutes when the paused state is missing; "no new tasks" drains; quit never exits while hive still holds a task; consent is required per hive and tool; every idle cause yields its reason. The hive client is tested on recorded hivectl and HTTP outputs, including older and newer versions, missing capabilities, unknown fields and refused redirects.
- **Interface tests.** Each screen (first run, sign-in, consent, hive choice with model rules, Simple View, quit choice, permissions) is driven against a scripted service, with an automated accessibility check on every screen and keyboard-only navigation through every flow.
- **End-to-end tests on every pull request.** The real Forager service, real hivectl and the real relay in its container run against hive's published fake hub and fake AI tool: first run to a running task, pause and resume, long pause hand-back, "no new tasks", quit both ways, quota reserve hold, expired login, model refused, hive below the minimum version and hive without the paused state. These are the load-bearing guarantees: no task starts past a limit, and no task is left held after a pause or quit.
- **Scheduled compatibility run** against the oldest and newest supported real hive releases, with the fake AI tool.
- **Deliberate gap:** no tests against a live AI provider; hive's own backend smoke covers that seam.

Success metrics:
- 9 of 10 non-terminal users reach a running task unaided, median 15 minutes or less — **Manual — captured in the implementation test plan**.
- Zero tasks started past a limit or with an unmeasurable budget — **Behavioural test** in the unit and end-to-end layers, plus the moderated studies (**Manual — captured in the implementation test plan**).
- Zero tasks left held after pause or quit — **Behavioural test**: the end-to-end layer asserts the fake hub holds no task for the contributor after each pause, hand-back and quit path; the hive-records check after release is **Manual — captured in the implementation test plan**.
- Zero tokens or keys in logs, diagnostics or screens — **Behavioural test**: a credential scan over test logs, diagnostics and interface snapshots, run in CI and on every release.
- Every release passes the keyboard-only and Orca pass — **Manual — captured in the implementation test plan**.
- 25% of new contributors on adopting hives join through Forager within three months — **Manual — captured in the implementation test plan** (read from hive's record of the registering client).

Manual reviews:
- Orca screen-reader and keyboard-only pass on Project Bluefin, Ubuntu LTS and Fedora Workstation — **Manual — captured in the implementation test plan**.
- Plain-language review of the consent statement and every reason text — **Manual — captured in the implementation test plan**.
- Review of the Flatpak's permission list and reasons before the first release — **Manual — captured in the implementation test plan**.

## Milestones & Tasks

### Milestone 1: Forager installs as a Flatpak and checks your machine

**What changes**: A contributor on Linux can install a Forager Flatpak, open it, and see a first-run screen that checks for a container runtime, hivectl, a GitHub sign-in and a Claude Code sign-in, saying in plain language what is missing and how to fix it, and listing every extra permission the app takes and why. Behind this, the two riskiest assumptions are settled first (that the sandboxed app can reach the host's hivectl and container runtime, and that its screens pass the Orca and keyboard gate), the build and test pipeline runs from a pinned image, and the hive changes Forager needs are written up for hive.

**Validation point**: On Bluefin, Ubuntu LTS and Fedora Workstation the Flatpak installs without a terminal, the checks report each missing prerequisite correctly, the spike results are recorded, and the first screens pass a keyboard-only and Orca check.

#### - [ ] Task: Scaffold the workspace and build pipeline
**Id:** a48c6785-9ba2-4f08-b2ac-4023e74dbc2f
**Repo:** forager
**Depends on:** none
**Execution:** agent

Create the Rust workspace (core library and Tauri app), the plain HTML and TypeScript interface skeleton, a pinned container image for builds and tests, and CI that builds and tests inside it, following quorum-companion's layout.

*Technical detail:* [context.md#task-scaffold-the-workspace-and-build-pipeline](./context.md#task-scaffold-the-workspace-and-build-pipeline)

**Acceptance criteria**:
- [ ] A pull request builds the app and runs the (initially empty) test suites inside the pinned image.
- [ ] The same image builds the app on a contributor's machine with one documented command.

#### - [ ] Task: Flatpak package with host access
**Id:** d44db59a-1f11-4782-98d7-1f4f4b935b6a
**Repo:** forager
**Depends on:**
- a48c6785-9ba2-4f08-b2ac-4023e74dbc2f — Scaffold the workspace and build pipeline
**Execution:** agent

Prove, as the first spike, that the sandboxed app can run the host's hivectl and see the host container runtime and hive's config, then write the Flatpak manifest with only the permissions that needs and a permissions document giving each one's reason. If no acceptable route exists, stop and ask: the fallback is Homebrew.

*Technical detail:* [context.md#task-flatpak-package-with-host-access](./context.md#task-flatpak-package-with-host-access)

**Acceptance criteria**:
- [ ] From inside the installed Flatpak, the app reads hivectl's version and detects podman or docker on Bluefin, Ubuntu LTS and Fedora Workstation.
- [ ] The permissions document lists every permission beyond the sandbox defaults with its reason, and the manifest requests nothing else.
- [ ] The spike's finding (route chosen, Flathub or own repository) is recorded in the repository.

#### - [ ] Task: Accessibility gate prototype
**Id:** f0105187-cc86-4725-930b-14ee11dd4373
**Repo:** forager
**Depends on:**
- a48c6785-9ba2-4f08-b2ac-4023e74dbc2f — Scaffold the workspace and build pipeline
**Execution:** agent

Build a throwaway screen with the controls Forager needs (buttons, a status line that changes, a dialog) and an automated accessibility check in the interface tests, so the manual Orca pass can decide early whether the web view stays.

*Technical detail:* [context.md#task-accessibility-gate-prototype](./context.md#task-accessibility-gate-prototype)

**Acceptance criteria**:
- [ ] The prototype is fully operable by keyboard, and its state change is announced through a live region.
- [ ] The automated accessibility check runs in CI and fails on an unlabelled control.

#### - [ ] Task: Write the hive change proposals
**Id:** 5645242a-afe7-458a-ba1a-85493376673c
**Repo:** forager
**Depends on:** none
**Execution:** agent

Write one proposal per hive change in the design document's table (adding pause, resume and hand-back to the hivectl relay commands), each stating the contract Forager relies on, why, and Forager's fallback until it lands.

*Technical detail:* [context.md#task-write-the-hive-change-proposals](./context.md#task-write-the-hive-change-proposals)

**Acceptance criteria**:
- [ ] Every "Forager core" row of the design document's hive-change table has a proposal with its contract and fallback.
- [ ] Each proposal can be filed with hive as it stands, without reading Forager's code.

#### - [ ] Task: File the hive change proposals with hive
**Id:** 57b67fbc-c20a-4dc4-9f23-31ddd8b0cef7
**Repo:** forager
**Depends on:**
- 5645242a-afe7-458a-ba1a-85493376673c — Write the hive change proposals
**Execution:** human — action outside the repo: filing issues or RFCs in hivecommons/hive

File each proposal with hive and link the resulting issues from the proposals.

*Technical detail:* [context.md#task-file-the-hive-change-proposals-with-hive](./context.md#task-file-the-hive-change-proposals-with-hive)

**Acceptance criteria**:
- [ ] Each proposal links to its hive issue.

#### - [ ] Task: Core state model and local protocol
**Id:** 8d7b188c-d84a-42bd-91ad-0bfd1adfd583
**Repo:** forager
**Depends on:**
- a48c6785-9ba2-4f08-b2ac-4023e74dbc2f — Scaffold the workspace and build pipeline
**Execution:** agent

Add the shared state snapshot, the catalogue of plain-language reasons with stable codes, and the versioned local protocol messages, as the plan's Data Structures section describes.

*Technical detail:* [context.md#task-core-state-model-and-local-protocol](./context.md#task-core-state-model-and-local-protocol)

**Acceptance criteria**:
- [ ] Every idle cause in the spec has exactly one reason code with plain-language text and, where possible, an action.
- [ ] A window and service with different protocol versions refuse each other with a clear message.

#### - [ ] Task: Hive client with capability checks
**Id:** 604375d4-0d45-4b68-916a-6c3d31084acf
**Repo:** forager
**Depends on:**
- 8d7b188c-d84a-42bd-91ad-0bfd1adfd583 — Core state model and local protocol
**Execution:** agent

Implement the single boundary to hive: running hivectl with machine-readable output, the hub listing, open work and model check over HTTPS without following redirects, and version and capability detection with the design's fallbacks, plus a fake client for tests.

*Technical detail:* [context.md#task-hive-client-with-capability-checks](./context.md#task-hive-client-with-capability-checks)

**Acceptance criteria**:
- [ ] A hivectl or hive below the minimum is reported as too old; a missing optional capability is reported with its fallback.
- [ ] No token appears in any command line, log line or error the client produces.

#### - [ ] Task: First-run checks and permissions screen
**Id:** 3661c0ad-550e-45d9-97df-e02cec2a833f
**Repo:** forager
**Depends on:**
- d44db59a-1f11-4782-98d7-1f4f4b935b6a — Flatpak package with host access
- f0105187-cc86-4725-930b-14ee11dd4373 — Accessibility gate prototype
- 604375d4-0d45-4b68-916a-6c3d31084acf — Hive client with capability checks
**Execution:** agent

Build the first-run screen that checks for a container runtime, hivectl, a GitHub sign-in and a Claude Code sign-in, explaining each missing item and how to fix it, and the screen listing the app's extra permissions with their reasons.

*Technical detail:* [context.md#task-first-run-checks-and-permissions-screen](./context.md#task-first-run-checks-and-permissions-screen)

**Acceptance criteria**:
- [ ] With each prerequisite removed in turn, the screen names it and how to fix it, and offers no way to start.
- [ ] The permissions screen matches the permissions document.

### Milestone 2: Join a hive and contribute in the background

**What changes**: The contributor signs in to GitHub and Claude Code from the app, confirms the consent statement, picks a hive from the hub's list with its description, open work and model rules shown before starting, sets a quota reserve, and starts. Forager then keeps working with the window closed, can start at login, shows the current task in the Simple View and its state in the tray or window, explains in plain language why nothing is running, never starts a task past the reserve or with an unreadable quota, refuses hives too old to support it, and shares its hive setup with hive's own command-line tools.

**Validation point**: Against hive's fake hub, a tester goes from first run to a running task without a terminal, closes the window and sees the task finish, and every idle cause shows its reason.

#### - [ ] Task: Background service and local channel
**Id:** 95b74fc7-f5ff-451e-83f6-7a7347e8bebb
**Repo:** forager
**Depends on:**
- 604375d4-0d45-4b68-916a-6c3d31084acf — Hive client with capability checks
**Execution:** agent

Add the service mode: one instance per user, optional start at login, the authenticated local socket, and the state stream to windows; the window starts the service when it is not running and reconnects after a restart.

*Technical detail:* [context.md#task-background-service-and-local-channel](./context.md#task-background-service-and-local-channel)

**Acceptance criteria**:
- [ ] Closing or killing the window leaves the service and any task running; reopening shows the live state.
- [ ] Another user's process cannot connect to the service.
- [ ] With start at login on, logging in starts the service without opening the window; with it off, nothing starts.

#### - [ ] Task: GitHub and Claude Code sign-in
**Id:** a7d71396-5f30-4c4b-94bd-b603911aec61
**Repo:** forager
**Depends on:**
- 95b74fc7-f5ff-451e-83f6-7a7347e8bebb — Background service and local channel
**Execution:** agent

Reuse an existing GitHub command-line sign-in, otherwise run the browser sign-in through the hivecommons OAuth app and hand the result to hivectl; show Claude Code's sign-in state and start its sign-in without a terminal.

*Technical detail:* [context.md#task-github-and-claude-code-sign-in](./context.md#task-github-and-claude-code-sign-in)

**Acceptance criteria**:
- [ ] On a machine signed in with the GitHub command-line tool, no further GitHub sign-in is asked for.
- [ ] Without one, signing in completes in the browser and hivectl holds the result; Forager stores no token.
- [ ] A signed-out Claude Code shows as signed out and can be signed in from the app.

#### - [ ] Task: Register the hivecommons GitHub OAuth app
**Id:** ebf88208-ef90-4aef-8ab6-17bf49f93de6
**Repo:** forager
**Depends on:**
- a7d71396-5f30-4c4b-94bd-b603911aec61 — GitHub and Claude Code sign-in
**Execution:** human — needs owner access to the hivecommons GitHub organization

Register the OAuth app Forager's browser sign-in uses, with the scopes the sign-in task documents, and record its public client ID where the build reads it.

*Technical detail:* [context.md#task-register-the-hivecommons-github-oauth-app](./context.md#task-register-the-hivecommons-github-oauth-app)

**Acceptance criteria**:
- [ ] A release build signs in through the hivecommons OAuth app.

#### - [ ] Task: Consent and joining a hive
**Id:** 0c381678-8a19-46e0-a9e4-ab88537c36a2
**Repo:** forager
**Depends on:**
- 95b74fc7-f5ff-451e-83f6-7a7347e8bebb — Background service and local channel
**Execution:** agent

Show the hub's hives with description and open work, show the chosen hive's accepted models and minimum effort against the contributor's choice, require the consent statement, and join through hivectl.

*Technical detail:* [context.md#task-consent-and-joining-a-hive](./context.md#task-consent-and-joining-a-hive)

**Acceptance criteria**:
- [ ] No task is taken before the consent statement is confirmed.
- [ ] A model or effort the hive refuses shows why and cannot be started.
- [ ] A hive joined in Forager appears in hivectl's list, and a change made with hivectl appears in Forager.

#### - [ ] Task: Run the relay within the quota reserve
**Id:** efacd18c-476d-454b-b482-536c1cb42bb7
**Repo:** forager
**Depends on:**
- 0c381678-8a19-46e0-a9e4-ab88537c36a2 — Consent and joining a hive
**Execution:** agent

Start and supervise the relay through hivectl with the contributor's quota reserve, turn relay status into Forager's state and reasons, never start with an unreadable quota, refuse hives below the minimum version, and say when a newer Forager release exists.

*Technical detail:* [context.md#task-run-the-relay-within-the-quota-reserve](./context.md#task-run-the-relay-within-the-quota-reserve)

**Acceptance criteria**:
- [ ] At the reserve no new task starts and "quota reserve reached" is shown; work resumes after the reset.
- [ ] With an unreadable quota no task starts and the reason says why.
- [ ] Every relay started runs in a container and its isolation is shown.
- [ ] When a newer Forager release is published, the window says so.

#### - [ ] Task: Simple View and status surfaces
**Id:** 87896515-77f8-4f73-8b12-feebf3bc9acf
**Repo:** forager
**Depends on:**
- efacd18c-476d-454b-b482-536c1cb42bb7 — Run the relay within the quota reserve
**Execution:** agent

Build the Simple View as in the plan's mock-up, the tray icon where the desktop offers one, and the window-title and notification fallback where it does not.

*Technical detail:* [context.md#task-simple-view-and-status-surfaces](./context.md#task-simple-view-and-status-surfaces)

**Acceptance criteria**:
- [ ] While a task runs, the Simple View shows its hive, repository, issue or pull request, elapsed time and progress.
- [ ] Working, paused, idle and needs-attention can each be told apart with and without a tray.

### Milestone 3: Pause, stop safely, and hear when you are needed

**What changes**: One Pause control freezes the current task and resumes it unchanged; a long pause hands the task back to the hive before its hold limit and says so; "No new tasks" lets the current task finish and takes nothing new; quitting asks whether to finish first or hand back now; and an expired GitHub or Claude Code login raises a desktop notification with how to sign in again.

**Validation point**: End-to-end tests show that after every pause, hand-back and quit path the hive holds no task for the contributor, both with and without hive's paused state.

#### - [ ] Task: Pause and safe stopping
**Id:** f496d386-c57f-4420-af52-3cebed50ae7e
**Repo:** forager
**Depends on:**
- efacd18c-476d-454b-b482-536c1cb42bb7 — Run the relay within the quota reserve
**Execution:** agent

Implement pause and resume through hivectl, the hold timer that hands the task back before the hive's limit (or before 25 minutes without the paused state), "no new tasks", and the quit choice, as in the plan's pause flow.

*Technical detail:* [context.md#task-pause-and-safe-stopping](./context.md#task-pause-and-safe-stopping)

**Acceptance criteria**:
- [ ] Pause stops agent activity within 10 seconds and resume continues the same task.
- [ ] A pause left near the hold limit hands the task back before it, and the contributor is told.
- [ ] After either quit choice, the hive holds no task for the contributor.

#### - [ ] Task: Expired-login notification
**Id:** 37965528-780b-4733-8bcf-b1e2323eaefc
**Repo:** forager
**Depends on:**
- efacd18c-476d-454b-b482-536c1cb42bb7 — Run the relay within the quota reserve
**Execution:** agent

When the relay reports an expired GitHub or Claude Code login, raise a desktop notification naming the login and how to sign in again, and show "login expired" until fixed.

*Technical detail:* [context.md#task-expired-login-notification](./context.md#task-expired-login-notification)

**Acceptance criteria**:
- [ ] An expired login produces one notification and the "login expired" reason; signing in again clears both.

### Milestone 4: First Linux release

**What changes**: Forager is published as a Flatpak release from the pinned build image, after the full end-to-end suite, the scheduled compatibility run against real hive releases, the credential scan and the manual accessibility and wording reviews have passed.

**Validation point**: A tagged release produces the Flatpak, its permission list matches the documented one, and the release checks are green.

#### - [ ] Task: End-to-end and credential checks
**Id:** 3c0a4a07-8568-4b2f-b526-38c5534b872b
**Repo:** forager
**Depends on:**
- 87896515-77f8-4f73-8b12-feebf3bc9acf — Simple View and status surfaces
- f496d386-c57f-4420-af52-3cebed50ae7e — Pause and safe stopping
- 37965528-780b-4733-8bcf-b1e2323eaefc — Expired-login notification
- a7d71396-5f30-4c4b-94bd-b603911aec61 — GitHub and Claude Code sign-in
**Execution:** agent

Add the pull-request end-to-end suite running real hivectl and relay against hive's published fake hub and fake AI tool, the scheduled run against the oldest and newest supported hive releases, and the credential scan over logs, diagnostics and screens.

*Technical detail:* [context.md#task-end-to-end-and-credential-checks](./context.md#task-end-to-end-and-credential-checks)

**Acceptance criteria**:
- [ ] Every scenario in the plan's Testing Approach runs on each pull request.
- [ ] The suite fails if any task is left held after a pause or quit, or starts past a limit.
- [ ] The credential scan fails the build on a planted test token.

#### - [ ] Task: Flatpak release workflow
**Id:** 52c8dc0a-aa81-4218-bd3e-20e4c3f181ea
**Repo:** forager
**Depends on:**
- 3c0a4a07-8568-4b2f-b526-38c5534b872b — End-to-end and credential checks
**Execution:** agent

Add the tagged release workflow that builds the Flatpak from the pinned image after all checks pass, with quorum-companion's rule of never reusing or deleting a release tag.

*Technical detail:* [context.md#task-flatpak-release-workflow](./context.md#task-flatpak-release-workflow)

**Acceptance criteria**:
- [ ] A test tag produces a Flatpak bundle and checksums only when every check is green.

#### - [ ] Task: Publish the first release
**Id:** 184e87f0-aae8-4249-899d-4b684941915d
**Repo:** forager
**Depends on:**
- 52c8dc0a-aa81-4218-bd3e-20e4c3f181ea — Flatpak release workflow
**Execution:** human — action outside the repo: Flathub submission or repository hosting, and release signing keys

Submit Forager to Flathub, or set up the hivecommons-hosted Flatpak repository the spike chose, add the signing key the release needs, and cut the first release.

*Technical detail:* [context.md#task-publish-the-first-release](./context.md#task-publish-the-first-release)

**Acceptance criteria**:
- [ ] Forager installs from the chosen Flatpak source on the three reference desktops without a terminal.

## Open Questions

- **Can the Flatpak reach the host's hivectl and container runtime with permissions Flathub accepts?** Depends on the Flatpak spike. If neither route works acceptably, STOP and ask the user: the spec's fallback is Homebrew from the hivecommons tap.
- **Does the Linux web view pass the Orca and keyboard-only gate?** Depends on the manual pass over the accessibility prototype. If it fails, STOP and ask the user before building further screens: the design calls for a toolkit switch.
- **Does a frozen task survive a long pause?** Depends on how Claude Code and the provider's connection behave when the relay is frozen and resumed. If resume fails, STOP and ask the user; do not shorten the hold limit on your own.
- **Will hive accept each proposed change, and in what form?** Depends on hive's maintainers. Where a change lands in a different shape, adapt the hive client; where one is refused and the design gives no fallback (relay control without a checkout, the fake hub fixture), STOP and ask the user.
- **Can hive's contributor image run Claude Code's sign-in with a browser link?** Depends on the image and Claude Code's login flow. If not and hive declines the change, STOP and ask the user.

## Out of Scope

- Implementing the hive changes themselves: this plan writes the proposals; hive's maintainers implement them in hivecommons/hive.
- Several hives, leaving a hive, choosing repositories and sharing work: epic spec `20261216175747-d26dc98f-forager-several-hives`.
- Working hours, idle and battery rules, several relays and per-hive overrides: `20261216175747-75bced83-forager-working-hours-and-relay-limits`.
- Snooze and per-hive or per-task controls: `20261216175747-27f203a2-forager-snooze-and-fine-grained-controls`.
- Advanced View, event log and statistics: `20261216175747-e4fb451b-forager-advanced-view-and-statistics`.
- Notifications for questions and reviews (only expired logins are notified here): `20261216175747-fa85783f-forager-task-needs-you-notifications`.
- Spending caps and local models: `20261216175747-9f4a5ebb-forager-spending-caps-and-local-models`.
- AI tools other than Claude Code: `20261216175747-d6fbd0fa-forager-more-ai-tools`.
- macOS and Windows: `20261216175747-3d7e6f47-forager-macos` and `20261216175747-b3f6c72e-forager-windows`.
- From the spec's non-goals: running or administering a hive, replacing hivectl or the relay, changing how hives schedule work, BOINC compatibility, managing another machine, installing a container runtime or AI tool, other Linux packages, self-updating, and usage telemetry.
