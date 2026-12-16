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
