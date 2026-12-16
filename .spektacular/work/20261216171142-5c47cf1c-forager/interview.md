# Interview synthesis: Forager

(Research facts with citations: research.md in this folder. Decisions log: .spektacular/working-context.md.)

## What it is and who it is for
Forager is "BOINC for Hive": a standalone desktop app (repo hivecommons/forager, released separately from hive) that lets a person lend their AI coding tool to open-source hives in the background. Install, sign in, pick a hive, set limits, and it works quietly; a tray icon and a window show what it is doing; one control pauses it. Users: people who would donate AI time but don't live in a terminal (today contributing needs a hive checkout, just, env files, tmux, a container runtime). BOINC is the model for feel and function; it is inspiration, not a dependency.

## BOINC mapping (kept short in spec; full comparison -> design doc)
hive = project; hub = account manager (one sign-in, many hives); task = issue/PR the hive assigns; relay = BOINC client's worker; Forager service = BOINC client daemon; Forager window = BOINC Manager; Simple/Advanced views; computing prefs -> when to work, relays, quota; Suspend/Resume/Snooze/No new tasks; credit -> PRs merged, trust tier, leaderboard; event log -> relay log + audit history.

## Where BOINC doesn't fit (must be handled)
- AI quota/money isn't free -> spending limits central; never run on an unmeasurable budget.
- Agent runs commands and opens PUBLIC PRs under contributor's name -> explicit consent, container isolation always.
- Tasks sometimes need the human (question, review, expired login) -> notifications + plain-language status.
- Needs a supported AI tool, login, and a model/effort the hive accepts -> shown before start.

## Agreed decisions
1. Split: per-user Forager background service (starts at login) owns policy (schedule, idle, battery, caps, pause) and supervises relays only via hive's interfaces; window is a separate client over an authenticated local channel. One install/executable, two modes. Closing window never stops work. Remote/headless manager = later.
2. Talking to hive: drive hivectl for all local state/relays; hive HTTP for discovery (hub hive list, repos, status) and model checks (/api/contribute/check). No Go import, no direct reads/writes of hive files.
3. Suspend: two verbs. "No new tasks" = finish current, take nothing new. Suspend/Snooze/Pause = freeze in place, hive told "paused", lease held up to hive's max hold (default 60 min, operator-configurable up to 4h backstop); Forager hands back ~5 min before the limit, or ~25 min against a hive without paused support; snooze longer than hold -> task handed back, snooze continues. Quit asks: finish current task or hand back now.
4. Spare capacity: per-tool budget by how you pay. First spec: subscription-window reserve (existing quota guard). Never use a tool whose budget can't be measured (unlike relay's "unprovisioned admits with warning"). Later: $ caps for pay-per-use (stop between tasks; optional hard stop); local models where hive rules accept them.
5. Platforms: Linux first; macOS after Apple Developer ID (own spec); Windows own spec (needs hivectl Windows support). Long-term: all platforms.
6. Toolkit: Tauri 2 (Rust), service in same binary; reuse quorum-companion pipeline/lessons. Gate: real Orca + keyboard-only pass on target Linux desktops; switch if WebKitGTK fails. State visible without a tray (stock GNOME lacks tray).
7. Packaging: Flatpak first (Bluefin is a reference distro; no AppImage). Early plan spike proves Flatpak can reach host podman/hivectl/creds; aim Flathub, fallback hivecommons-hosted Flatpak repo; fallback channel Homebrew (hivecommons/homebrew-hive) if Flatpak can't work. Forager doesn't install a container runtime; first run detects and explains.
8. Containerized means all three: relays only in hive's container isolation (never unconfined local mode; isolation shown per relay); app in Flatpak sandbox with every extra permission listed with a reason (docs + first run); build/tests from a pinned container image, releases built only from it.
9. Versions: capability negotiation + minimum floor with hivectl and each hive; below floor refuse in plain language; features gated per capability with stated degradation; never modify shared profiles via an older hivectl than last writer; newer hive OK + "update available".
10. Testing: hive publishes its fake hub + fake AI tool as a versioned test fixture; Forager CI: unit/UI + automated a11y; every-PR e2e with real hivectl+relay vs fake hub; scheduled run vs oldest/newest supported real hive releases; manual Orca+keyboard pass is a release gate.
11. Sign-in: reuse existing gh sign-in if present, else Forager's own GitHub browser/device sign-in (hivecommons OAuth app) handed to hivectl (hive change). Consent step before first task and on joining another hive or changing tool: commands run in a container on your machine; public PRs/comments under your name; which creds stay local; how to stop.
12. AI tools: first spec Claude Code only; later spec adds Codex, Gemini, Kiro, agy (the tools with quota readers).

## Starting scope (full Forager), to be split into an epic
1 first run (checks installed, GitHub sign-in, consent, pick hive, pick tool/model, start; no terminal); 2 projects: browse hub's hives with short description, join/leave, choose repos; 3 Simple View (current task, which hive, progress, big pause); 4 Advanced View (hives, tasks, relays, statistics, event log); 5 preferences (days/hours, only when idle, not on battery, max relays, quota/$ cap, share between hives; global + per-hive overrides); 6 controls (suspend, resume, snooze 1h, no new tasks; per task/hive/all); 7 background running, start at login, tray with state; 8 plain-language status (why nothing runs + what to do; accepted models/min effort before start); 9 statistics (tasks, PRs opened/merged, trust tier + how to move up, standings); 10 notifications when a task needs me.

## First spec (smallest useful version) per user
Join one hive, run one relay (Claude Code) in the background, see what it is doing, pause it. Linux/Flatpak.

## Constraints (user's, verbatim where key)
- Provider credentials stay on the machine. "Never send, display or log tokens or keys."
- "Respect the limits I set, always. When unsure whether a limit is reached, stop taking work."
- "Suspending or quitting must not lose work in progress or leave a task stuck on the hive."
- Work alongside existing CLI and TUI, same profiles and state.
- Don't fork the relay or copy its logic; missing hive capability -> listed hive change.
- Don't weaken container isolation.
- Accessible: keyboard and screen reader from the start.
- Publish budget: RFC body + plan ≤ 45 KiB target (hard 60 KiB); long material in linked design docs.

## Non-goals
Running/administering a hive (dashboard's job); replacing hivectl or relay; changing how a hive schedules work; running BOINC projects or BOINC protocol compatibility. Also not in first spec: macOS, Windows, remote manager, $ caps, local models, other AI tools.

## Hive changes identified so far
- hivectl: relay start/stop/status/drain without a hive checkout, JSON output on mutating commands, relays in list JSON, versioned output contract, version/capabilities command, token input for Forager's sign-in, quota overrides via hivectl.
- Relay/hive protocol: "paused" progress state extending lease up to hive max hold; explicit hand-back frame; login-hold reported to hive; unprovisioned quota = hold (or configurable).
- Hub registry/contribute API: short per-hive description (and model rules) in hub listing.
- profiles.yml: schema bump policy / refuse to save unknown fields.
- Test fixture: fake hub + fake AI tool published and versioned.
- Possibly: AI tool login inside contributor image with a browser link.
- Windows support in hivectl (Windows spec).
- Stats endpoints usable with contributor credentials (registration token), for Forager statistics (later spec).
