---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
---

# Research: 20261216171142-5c47cf1c-forager

## Alternatives considered and rejected

- **App supervises relays itself, no separate service.** Rejected: limits and work die with the window; the spec requires work to continue with the window closed and limits to hold always. See design `design:forager/decisions-and-research.md` §1.
- **Supervisor inside hive (Forager as pure window).** Rejected: puts Forager's policy (schedule, limits, pause) into hive's release cycle. Design §1.
- **Import hive's Go packages.** Rejected: `hive:src/go.mod` declares `github.com/hivecommons/hive` without `/v6` and needs a placeholder `crux` via local replace; `src/pkg/hivectl` uses Unix-only `syscall.Flock`/`Kill`; non-strict YAML load drops unknown fields (`hive:src/pkg/hivectl/profiles.go`). Design §2.
- **Read/write `~/.config/hive/profiles.yml` directly.** Rejected: copies hivectl logic and bypasses its lock + revision check (`hive:src/pkg/hivectl/profiles_lock.go`). Spec constraint forbids copying hivectl's logic.
- **Freeze-only or hand-back-only pause.** Rejected in favour of freeze with a hold limit plus a "no new tasks" drain. Design §3.
- **AppImage / .deb.** Rejected by the user for Linux (Bluefin); Flatpak first, Homebrew fallback. Design §7.
- **Go + Wails, Electron, native GTK.** Rejected in favour of Tauri 2, reusing quorum-companion. Design §6.
- **Forager writes its own fake hive.** Rejected: would copy hive's protocol; hive publishes its fake hub instead. Design §10.

## Chosen approach — evidence

- Relay status/control surface today: `relay-status.json` (pid, per-hive readiness, current task, idle_reason), `relay-activity.jsonl`, `contributor-relay.log`; control by SIGUSR1 reload and SIGTERM stop only; no local socket (`hive:src/docs/contributor-relay.md:1124-1194`, `hive:src/pkg/hivectl/relay_status.go:17-92`, `relay_control.go:153-246`).
- Relays are launched by the TUI through `just contribute-hive-instance <name>` needing a checkout (`hive:src/pkg/tui/hives_relays.go:102-155`) → hive change: checkout-free `hivectl relay start/stop/status/drain`.
- Per-hive drain exists: `hivectl hives disable` applies via SIGUSR1 without interrupting the current task (`hive:src/docs/hivectl.md:1603-1616`).
- Model/effort pre-check: `GET <hub>/api/contribute/check?backend=&model=&effort=` returns allowed, reason, accepted_models, min_reasoning_effort (`hive:src/pkg/hivectl/relays.go:271-360`).
- Hub listing `GET /api/hives` (`hive:src/pkg/hivectl/hub_discovery.go:41-122`); open work via `GET /api/contribute/status` (`hive:src/pkg/dashboard/api_contribute.go:782+`).
- Quota guard: subscription-window percentages, 20% default reserve, readers for claude/codex/agy/gemini/kiro; unprovisioned admits with warning (`hive:src/docs/contributor-relay.md:406-423, 2860-2907`).
- Lease 30 min from last progress, 4 h backstop; SIGTERM kills agent immediately (`hive:src/docs/contributor-relay.md:2541-2606`, `hive:bin/contributor-relay.js:16037-16106`).
- Fake hub: an inline Node WebSocket hub speaking the five message types the relay needs, generated inside `hive:bin/test_backend_smoke.sh:236-290`; ported from `hive:src/deploy/test_contribute_move.sh`'s fakehub.py → hive change: publish as a versioned fixture.
- Tauri 2 precedent: `quorum-companion:src-tauri/` (tauri.linux.conf.json, capabilities/, src/diagnostics.rs, src/hive.rs, src/settings.rs), `scripts/build-linux.sh`, `.github/workflows/ci-linux.yml`, `release.yml`.

## Files examined

- forager:README.md, LICENSE — repository is empty apart from these and the design document; all code is new.
- forager:docs/design/forager/decisions-and-research.md — binding design (12 decisions, hive-change table).
- hive:src/docs/contributor-relay.md — relay modes, isolation, profiles, quota guard, lifecycle, wire protocol, audit.
- hive:src/docs/hivectl.md:1299-2085 — profiles, hubs, presets, disable/enable, storage contracts.
- hive:src/docs/api-reference/contribute.md — contributor endpoints (no `/check`).
- hive:src/docs/contributor-trust-and-roles.md:14-35 — tiers.
- hive:src/docs/backend-smoke.md — fake-hub smoke tiers.
- hive:src/pkg/hivectl/{profiles.go, profiles_lock.go, profiles_ops.go, relays.go, relay_control.go, relay_status.go, relay_activity.go, hub_discovery.go, contribute.go, login.go} — local state, control, checks, sign-in.
- hive:src/pkg/hivectl/commands/root.go:18-22 — exit codes 0–5; `-o json` global flag.
- hive:src/pkg/tui/hives_relays.go — TUI relay launch/stop.
- hive:bin/contributor-relay.js:1964-1981 — protocol 1.4 and capability tokens.
- hive:bin/test_backend_smoke.sh:236-290 — fake hub.
- quorum-companion:docs/design.md, README.md, CHANGELOG.md, runbooks/release-rollback.md, .github/workflows/*, src-tauri/* — stack, signing, diagnostics, release rules.
- homebrew-hive:Formula/contribute.rb, scripts/contribute-wrapper.sh.in, Casks/quorum-companion.rb — container run flags, runtime choice, cask precedent.

## External references

- BOINC wiki (BOINC-Manager, GuiRpcProtocol, Simple-view, Advanced-view, Computing-preferences) — model for the service/window split, views, status reasons.
- brew.sh release notes 4.5.0, 5.0.0, 6.0.0 and Cask Cookbook — Linux cask support (fallback channel).
- Flatpak `flatpak-spawn --host` / portals (background, notifications, status notifier) — host access and autostart from a sandbox; feasibility to be proven by the spike (not verified here).

## Prior plans / specs consulted

- None: this is the project's first plan. The epic `20261216171142-5c47cf1c-forager` and its nine sibling specs define what later plans will cover; this plan must not build their features.

## Open assumptions

- A Flatpak can reach the host container runtime, hivectl and the AI tool's credentials with permissions Flathub (or a self-hosted repo) accepts. If the spike fails: STOP and ask (fallback is Homebrew).
- WebKitGTK passes the Orca and keyboard-only gate. If not: STOP and ask (toolkit switch).
- Hive accepts the listed hive changes; until each lands, Forager uses the stated fallbacks (e.g. hand back by ~25 min). If hive rejects one with no fallback: STOP and ask.
- Freezing the relay container (podman pause) keeps the task resumable; untested.
- hive's contributor image can run Claude Code's sign-in with a browser link, or hive adds it.

## Drafting assumptions

### Chosen direction (architecture)
- **Decision**: One Rust workspace, one binary with service and window modes; service is the sole driver of hive (hivectl subprocesses + public HTTP); window talks to the service over an authenticated Unix socket in the user's runtime directory; Tauri 2 window with plain HTML/TypeScript, modelled on quorum-companion.
- **Rationale**: Implements design §1, §2 and §6 directly; keeps policy in one place; reuses hivecommons' existing stack.
- **Rejected**: separate service binary in another language (two toolchains); window drives hivectl directly (limits would depend on the window); D-Bus as the local channel (heavier, Flatpak policy work for no gain at this stage).

### Pause, resume and hand-back go through hivectl (architecture)
- **Decision**: Forager asks hivectl to pause, resume and hand back a relay's task; it never freezes containers itself. This extends the design's first hive change ("relay start, stop, status and drain") with pause, resume and hand back.
- **Rationale**: How a relay runs is hive's (design §1); only the relay can tell the hive a task is paused or released.
- **Rejected**: Forager calling `podman pause` directly (bypasses hive and copies relay logic, which the spec forbids).

### Quota reserve passed through hivectl (architecture)
- **Decision**: The contributor's reserve is handed to the relay's existing quota guard through hivectl when the relay starts, and quota readings are read back through hivectl.
- **Rationale**: The guard already enforces reserves; Forager must not copy it.
- **Rejected**: Forager reading quota files itself (reads hive's files directly).

### Images (architecture)
- **Decision**: Three images: component diagram, pause/hand-back flow chart, Simple View mock-up.
- **Rationale**: More than two parties hand work to one another; the pause flow branches; the Simple View is a new screen.
- **Rejected**: First-run wizard mock-up (its steps are a list, text suffices).

### Task count and grouping (tasks)
- **Decision**: 19 tasks in 4 milestones; Flatpak spike and manifest in one task; three human tasks (file hive proposals, register OAuth app, publish first release).
- **Rationale**: Hive's 20-task limit and the 45 KB publish budget; human work split from agent work as required.
- **Rejected**: one task per hive change (too many tasks); separate spike and manifest tasks (budget).

### App ID (tasks)
- **Decision**: `io.github.hivecommons.Forager`.
- **Rationale**: Flathub's convention for projects hosted on GitHub without their own domain.
- **Rejected**: `org.hivecommons.Forager` (needs a verified domain the plan cannot confirm).

## Rehydration cues

- `spektacular spec file read 20261216171142-5c47cf1c-forager`; `spektacular epic read 20261216171142-5c47cf1c-forager`.
- `spektacular design read --data '{"source":"design","path":"forager/decisions-and-research.md"}'`.
- Shallow clones used: `git clone --depth 1 -b v6 https://github.com/hivecommons/hive`, `hivecommons/quorum-companion`, `hivecommons/homebrew-hive` (read-only; run nothing inside them).
