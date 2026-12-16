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
