---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
---

# Context: 20261216171142-5c47cf1c-forager

## Current State Analysis

The forager repository holds only a README, a licence and the design document `docs/design/forager/decisions-and-research.md`; there is no code, build or test setup yet. Hive v6 offers everything Forager drives today except checkout-free relay control and the other changes listed in the design document: hivectl manages shared profiles under a lock (`hive:src/pkg/hivectl/profiles_lock.go`), the relay exposes status only through files and signals (`hive:src/pkg/hivectl/relay_status.go:17-92`, `relay_control.go:153-246`), and the public contributor API serves the hub listing, open work and the model check (`hive:src/pkg/hivectl/hub_discovery.go`, `relays.go:324-360`). quorum-companion (`quorum-companion:src-tauri/`, `ui/`, `.github/workflows/`) is the stack and release precedent.

## Per-Task Technical Notes

All paths are new files in the `forager` repository unless prefixed with another repository's name. Reference repositories (read-only): `hive` = hivecommons/hive branch v6, `quorum-companion` = hivecommons/quorum-companion.

### Task: Scaffold the workspace and build pipeline
- `Cargo.toml` — workspace with `crates/forager-core` and `src-tauri`.
- `crates/forager-core/Cargo.toml`, `crates/forager-core/src/lib.rs` — empty core library.
- `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/tauri.linux.conf.json`, `src-tauri/src/main.rs`, `src-tauri/capabilities/default.json` — modelled on `quorum-companion:src-tauri/` (same files); capabilities start at `core:default` only.
- `ui/index.html`, `ui/main.ts`, `ui/styles.css` — framework-free, as `quorum-companion:ui/`.
- `ci/Containerfile` — pinned by digest: Rust toolchain, Node, WebKitGTK and Tauri build dependencies, flatpak-builder.
- `scripts/build-linux.sh` — builds inside the image (pattern: `quorum-companion:scripts/build-linux.sh`).
- `.github/workflows/ci.yml` — build and test in the image on every pull request (pattern: `quorum-companion:.github/workflows/ci-linux.yml`).
- `README.md` — build instructions.
- Complexity: Low. Token estimate: ~30k. Agent strategy: single agent, sequential.

### Task: Flatpak package with host access
- `flatpak/io.github.hivecommons.Forager.yml` — manifest; candidate routes: `--talk-name=org.freedesktop.Flatpak` with `flatpak-spawn --host hivectl …`, or `--filesystem=xdg-run/podman` plus a bundled hivectl; `--filesystem=~/.config/hive` only if hivectl must run inside the sandbox.
- `flatpak/io.github.hivecommons.Forager.desktop`, `flatpak/io.github.hivecommons.Forager.metainfo.xml`, icons.
- `docs/permissions.md` — each permission beyond defaults with its reason.
- `docs/spikes/flatpak-host-access.md` — route chosen, permissions, Flathub stance; if no route works: STOP and ask (Homebrew fallback, spec constraint).
- Evidence for host needs: relay runs in podman/docker (`hive:src/docs/contributor-relay.md:88-111`), state in `~/.config/hive` (`hive:src/pkg/hivectl/profiles.go:52-62`).
- Complexity: High. Token estimate: ~60k. Agent strategy: parallel analysis of the two routes, sequential integration.

### Task: Accessibility gate prototype
- `ui/prototype/a11y-gate.html` — buttons, a changing status line with `aria-live`, a modal dialog with focus trap.
- `tests/ui/a11y.spec.ts` — automated accessibility check (axe-core under a WebKit test runner) and keyboard traversal.
- `.github/workflows/ci.yml` — add the interface test job.
- `docs/spikes/a11y-gate.md` — where the manual Orca result is recorded; if WebKitGTK fails it: STOP and ask (toolkit switch).
- Complexity: Medium. Token estimate: ~25k. Agent strategy: single agent.

### Task: Write the hive change proposals
- `docs/hive-changes/README.md` — index linking each proposal to its row in `docs/design/forager/decisions-and-research.md` (table "Hive changes Forager depends on").
- `docs/hive-changes/hivectl-relay-control.md` — `hivectl relay start|stop|pause|resume|drain|hand-back|status -o json` without a checkout; today launch needs `just contribute-hive-instance` (`hive:src/pkg/tui/hives_relays.go:102-155`), control is SIGUSR1/SIGTERM only (`hive:src/pkg/hivectl/relay_control.go:153-246`).
- `docs/hive-changes/hivectl-json-and-capabilities.md` — JSON for mutating commands, relays in `hives list -o json` (`hive:src/pkg/hivectl/commands/hives.go:279-298`), version/capabilities command.
- `docs/hive-changes/paused-state-and-hand-back.md` — paused progress state with hive max hold (default 60 min); explicit release frame; lease today 30 min (`hive:src/docs/contributor-relay.md:2541-2606`); fallback hand back by ~25 min.
- `docs/hive-changes/login-and-quota-holds.md` — report login hold to hive (`hive:bin/contributor-relay.js:3292-3330`); hold when quota unprovisioned (`hive:src/docs/contributor-relay.md:416-420`).
- `docs/hive-changes/github-sign-in-input.md`, `docs/hive-changes/profiles-schema-policy.md` (`hive:src/pkg/hivectl/profiles.go:528,777`), `docs/hive-changes/hub-descriptions.md` (`hive:src/pkg/hivectl/hub_discovery.go:41-48`), `docs/hive-changes/registering-client.md`, `docs/hive-changes/fake-hub-fixture.md` (`hive:bin/test_backend_smoke.sh:236-290`), `docs/hive-changes/claude-sign-in-in-container.md`.
- `docs/design/forager/decisions-and-research.md` — row 1 updated to include pause, resume and hand-back (through `spektacular design author`, never by hand).
- Complexity: Medium. Token estimate: ~40k. Agent strategy: 2-3 parallel agents, one per group of proposals.

### Task: File the hive change proposals with hive
- Person files each `docs/hive-changes/*.md` as an issue or RFC in hivecommons/hive and adds the link at the top of the proposal.
- Checked by: every proposal file carries a hive issue link.

### Task: Core state model and local protocol
- `crates/forager-core/src/state.rs` — `ForagerState`, `SetupChecks`, `Capabilities`.
- `crates/forager-core/src/reason.rs` — `Reason` codes and text, one per spec idle cause.
- `crates/forager-core/src/protocol.rs` — `Command`, `Event`, hello with version and token; newline-delimited JSON.
- `crates/forager-core/tests/protocol.rs`, `crates/forager-core/tests/reasons.rs`.
- Complexity: Low. Token estimate: ~25k. Agent strategy: single agent.

### Task: Hive client with capability checks
- `crates/forager-core/src/hive/mod.rs` — `Hive` trait as in the plan's Data Structures section.
- `crates/forager-core/src/hive/hivectl.rs` — runs hivectl with `-o json`, maps exit codes 0-5 (`hive:src/pkg/hivectl/commands/root.go:18-22`), passes secrets on stdin only.
- `crates/forager-core/src/hive/http.rs` — `GET /api/hives` (`hive:src/pkg/hivectl/hub_discovery.go:55-122`), `GET /api/contribute/status`, `GET /api/contribute/check` (`hive:src/pkg/hivectl/relays.go:324-360`); HTTPS, no redirects (lesson: `quorum-companion:CHANGELOG.md` #32).
- `crates/forager-core/src/hive/fake.rs` — scripted fake for tests.
- `crates/forager-core/tests/hive_fixtures/` — recorded outputs: current, older, newer, missing capability.
- Complexity: Medium. Token estimate: ~45k. Agent strategy: 2 parallel agents (hivectl runner, HTTP), then integrate capabilities.

### Task: First-run checks and permissions screen
- `ui/first-run.html`, `ui/first-run.ts` — checklist from `SetupChecks`, fix text per `Reason`.
- `ui/permissions.html` — rendered from `docs/permissions.md`.
- `src-tauri/src/setup.rs` — detection of runtime, hivectl, GitHub and Claude Code sign-in through the hive client.
- `tests/ui/first-run.spec.ts`.
- Complexity: Medium. Token estimate: ~35k. Agent strategy: single agent.

### Task: Background service and local channel
- `src-tauri/src/main.rs` — `--service` mode; window mode starts the service if absent.
- `crates/forager-core/src/service/mod.rs` — state machine, single-instance lock.
- `crates/forager-core/src/service/socket.rs` — Unix socket in `$XDG_RUNTIME_DIR/forager/` (directory 0700) with a token file 0600.
- `src-tauri/src/autostart.rs` — XDG autostart or the Flatpak Background portal, per the spike.
- `crates/forager-core/src/settings.rs` — Forager's own settings (start at login, reserve, consent records); no tokens.
- Complexity: High. Token estimate: ~60k. Agent strategy: parallel analysis, sequential integration.

### Task: GitHub and Claude Code sign-in
- `crates/forager-core/src/signin/github.rs` — reuse `gh auth token` when present (hivectl already does: `hive:src/pkg/hivectl/contribute.go:178-236`); otherwise GitHub device flow with the hivecommons OAuth client ID; token piped to the new hivectl sign-in input; scopes as hive's setup (`repo`, `read:org`, `workflow`, `hive:Justfile:682-697`).
- `crates/forager-core/src/signin/claude.rs` — sign-in state and browser sign-in through hivectl or the contributor image (per proposal `claude-sign-in-in-container`).
- `ui/sign-in.html`, `ui/sign-in.ts`; `tests/ui/sign-in.spec.ts`.
- Complexity: Medium. Token estimate: ~40k. Agent strategy: 2 parallel agents (GitHub, Claude Code).

### Task: Register the hivecommons GitHub OAuth app
- Person with hivecommons owner rights registers the OAuth app (device flow enabled) and records the public client ID in `src-tauri/build.rs` configuration or CI variables as documented by the sign-in task.
- Checked by: a release build completes GitHub sign-in through it.

### Task: Consent and joining a hive
- `ui/choose-hive.html`, `ui/choose-hive.ts` — hub listing with description and open work; model rules from the check endpoint.
- `ui/consent.html` — the spec's consent statement; confirmation recorded per hive and tool in Forager's settings.
- `crates/forager-core/src/service/join.rs` — join through hivectl (profiles stay hivectl's: `hive:src/pkg/hivectl/profiles_ops.go`).
- `tests/ui/consent.spec.ts`, `crates/forager-core/tests/join.rs`.
- Complexity: Medium. Token estimate: ~40k. Agent strategy: single agent.

### Task: Run the relay within the quota reserve
- `crates/forager-core/src/service/relay.rs` — start with reserve, poll or watch `hivectl relay status -o json`, map readiness and `idle_reason` (`hive:src/pkg/hivectl/relay_status.go:17-92`) to `Reason`.
- `crates/forager-core/src/service/policy.rs` — unmeasured-quota rule (stricter than the relay's admit-with-warning, `hive:src/docs/contributor-relay.md:416-420`), version floor, isolation from the relay record (`hive:src/pkg/hivectl/relay_control.go:32-44`).
- `crates/forager-core/src/service/update_check.rs` — compares the running version with the latest hivecommons/forager release (HTTPS, no redirects, no identifying data sent); shows a notice only, never updates itself (spec non-goal).
- `crates/forager-core/tests/policy.rs`.
- Complexity: High. Token estimate: ~55k. Agent strategy: parallel analysis, sequential integration.

### Task: Simple View and status surfaces
- `ui/simple-view.html`, `ui/simple-view.ts` — per the plan's Simple View mock-up; live region for state changes.
- `src-tauri/src/tray.rs` — status notifier icon per mode; window-title and notification fallback when no tray.
- `tests/ui/simple-view.spec.ts`.
- Complexity: Medium. Token estimate: ~35k. Agent strategy: single agent.

### Task: Pause and safe stopping
- `crates/forager-core/src/service/pause.rs` — pause and resume through hivectl; hold deadline = hive max hold − 5 min, or last progress + 25 min without the paused capability; hand-back on deadline.
- `crates/forager-core/src/service/quit.rs` — finish-first (drain, then stop) or hand-back-now; the service exits only when hivectl reports no held task.
- `ui/quit-dialog.html`; `crates/forager-core/tests/pause.rs`, `crates/forager-core/tests/quit.rs`.
- Complexity: High. Token estimate: ~50k. Agent strategy: parallel analysis, sequential integration.

### Task: Expired-login notification
- `crates/forager-core/src/service/notify.rs` — desktop notification through the portal; one per expiry.
- `crates/forager-core/src/service/relay.rs` — map the relay's login hold (`hive:bin/contributor-relay.js:3292-3330`) to `LoginExpired{which}`.
- `crates/forager-core/tests/notify.rs`.
- Complexity: Low. Token estimate: ~20k. Agent strategy: single agent.

### Task: End-to-end and credential checks
- `tests/e2e/` — scenarios from the plan's Testing Approach; real hivectl and relay containers against hive's published fake hub and fake AI tool.
- `.github/workflows/ci.yml` — e2e job on pull requests.
- `.github/workflows/compat.yml` — scheduled run against oldest and newest supported hive releases.
- `scripts/credential-scan.sh` — scans test logs, diagnostics and interface snapshots; a planted token must fail it.
- Complexity: High. Token estimate: ~60k. Agent strategy: parallel scenario authoring, sequential CI integration.

### Task: Flatpak release workflow
- `.github/workflows/release.yml` — on a version tag: all checks, build the Flatpak in the pinned image, publish bundle and checksums; never reuse or delete a tag (`quorum-companion:runbooks/release-rollback.md`).
- `docs/releasing.md`.
- Complexity: Medium. Token estimate: ~25k. Agent strategy: single agent.

### Task: Publish the first release
- Person submits the manifest to Flathub or sets up the hivecommons Flatpak repository the spike chose, adds the signing key as a repository secret, and pushes the first tag.
- Checked by: installing from that source on Bluefin, Ubuntu LTS and Fedora Workstation without a terminal.

## Testing Strategy

- Core library tasks (state, protocol, hive client, policy, pause, quit, notify): Rust unit and integration tests in `crates/forager-core/tests/`, using the fake hive client and recorded hivectl and HTTP fixtures.
- Window tasks (first run, sign-in, consent, choose hive, Simple View, quit dialog, prototype): interface tests in `tests/ui/` with an automated accessibility check per screen and keyboard-only traversal.
- Service, relay, pause and quit tasks: end-to-end scenarios in `tests/e2e/` against hive's published fake hub and fake AI tool, run on every pull request; scheduled compatibility run in `.github/workflows/compat.yml`.
- Credential scan (`scripts/credential-scan.sh`) over test logs, diagnostics and interface snapshots in CI and release.
- Manual items (Orca and keyboard pass, wording review, permission review, user studies, post-release hive-records checks) go to the implementation test plan, as plan.md's Testing Approach lists.

## Project References

- Spec: `20261216171142-5c47cf1c-forager` (Forager core), first spec of epic `20261216171142-5c47cf1c-forager`.
- Design: `forager/decisions-and-research.md` from the `design` design source (`docs/design/` in the forager repo).
- Knowledge: none (the forager knowledge base is empty).
- Repo roots: `forager` at the project root (only registered repo). Reference repositories read via shallow clones: hivecommons/hive branch v6, hivecommons/quorum-companion, hivecommons/homebrew-hive.

## Token Management Strategy

| Tier | Token Budget | Agent Strategy |
|------|-------------|----------------|
| Low | ~10k | Single agent, sequential |
| Medium | ~25k | 2-3 parallel agents |
| High | ~50k+ | Parallel analysis, sequential integration |

## Migration Notes

None: this is new code in an empty repository. Forager writes nothing into hive's files, so contributors' existing hivectl profiles are untouched.

## Performance Considerations

The service must stay light while idle: it watches relay status rather than polling hivectl tightly, and the window holds no work. Pause must take effect within 10 seconds.
