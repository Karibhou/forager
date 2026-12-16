### Milestone 1 tasks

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

### Milestone 2 tasks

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

Start and supervise the relay through hivectl with the contributor's quota reserve, turn relay status into Forager's state and reasons, never start with an unreadable quota, and refuse hives below the minimum version.

*Technical detail:* [context.md#task-run-the-relay-within-the-quota-reserve](./context.md#task-run-the-relay-within-the-quota-reserve)

**Acceptance criteria**:
- [ ] At the reserve no new task starts and "quota reserve reached" is shown; work resumes after the reset.
- [ ] With an unreadable quota no task starts and the reason says why.
- [ ] Every relay started runs in a container and its isolation is shown.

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

### Milestone 3 tasks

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

### Milestone 4 tasks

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
