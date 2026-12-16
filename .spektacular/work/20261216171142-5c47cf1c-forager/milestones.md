### Milestone 1: Forager installs as a Flatpak and checks your machine

**What changes**: A contributor on Linux can install a Forager Flatpak, open it, and see a first-run screen that checks for a container runtime, hivectl, a GitHub sign-in and a Claude Code sign-in, saying in plain language what is missing and how to fix it, and listing every extra permission the app takes and why. Behind this, the two riskiest assumptions are settled first (that the sandboxed app can reach the host's hivectl and container runtime, and that its screens pass the Orca and keyboard gate), the build and test pipeline runs from a pinned image, and the hive changes Forager needs are written up for hive.

**Validation point**: On Bluefin, Ubuntu LTS and Fedora Workstation the Flatpak installs without a terminal, the checks report each missing prerequisite correctly, the spike results are recorded, and the first screens pass a keyboard-only and Orca check.

### Milestone 2: Join a hive and contribute in the background

**What changes**: The contributor signs in to GitHub and Claude Code from the app, confirms the consent statement, picks a hive from the hub's list with its description, open work and model rules shown before starting, sets a quota reserve, and starts. Forager then keeps working with the window closed, can start at login, shows the current task in the Simple View and its state in the tray or window, explains in plain language why nothing is running, never starts a task past the reserve or with an unreadable quota, refuses hives too old to support it, and shares its hive setup with hive's own command-line tools.

**Validation point**: Against hive's fake hub, a tester goes from first run to a running task without a terminal, closes the window and sees the task finish, and every idle cause shows its reason.

### Milestone 3: Pause, stop safely, and hear when you are needed

**What changes**: One Pause control freezes the current task and resumes it unchanged; a long pause hands the task back to the hive before its hold limit and says so; "No new tasks" lets the current task finish and takes nothing new; quitting asks whether to finish first or hand back now; and an expired GitHub or Claude Code login raises a desktop notification with how to sign in again.

**Validation point**: End-to-end tests show that after every pause, hand-back and quit path the hive holds no task for the contributor, both with and without hive's paused state.

### Milestone 4: First Linux release

**What changes**: Forager is published as a Flatpak release from the pinned build image, after the full end-to-end suite, the scheduled compatibility run against real hive releases, the credential scan and the manual accessibility and wording reviews have passed.

**Validation point**: A tagged release produces the Flatpak, its permission list matches the documented one, and the release checks are green.
