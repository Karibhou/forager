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
