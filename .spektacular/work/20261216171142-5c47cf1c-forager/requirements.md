### Getting started

- [ ] **First run without a terminal**
  Users can go from a freshly installed Forager to a running contribution entirely in the app: it checks what is needed (a container runtime, a GitHub sign-in, a signed-in AI tool), and for anything missing it says in plain language what is wrong and how to fix it.
- [ ] **GitHub sign-in**
  Users can sign in to GitHub from Forager; an existing GitHub command-line sign-in on the machine is reused when present, and otherwise sign-in happens in the browser. One sign-in serves every hive on a hub.
- [ ] **Consent before work starts**
  Before the first task runs, users must confirm, by an explicit action, a plain-language statement that an AI agent will run commands on their machine inside a container, that it opens public pull requests and comments under their GitHub name, which credentials stay on the machine, and how to stop it. The confirmation is asked again when they join another hive or change AI tool.
- [ ] **AI tool sign-in**
  Users can see whether their AI tool is signed in, and sign in to it, without a terminal.
- [ ] **Hive requirements shown up front**
  Before anything starts, users see the hive's accepted models and minimum effort, and whether their chosen tool, model and effort meet them; a setup the hive would refuse cannot be started.

### Hives

- [ ] **Join a hive**
  Users can browse the hives on a hub, each with a short description and how much work it has open, and join one.
- [ ] **Leave a hive**
  Users can leave a hive; any task in progress for it is finished or handed back first, as they choose.
- [ ] **Choose repositories**
  Users can choose which of a hive's repositories they work on.
- [ ] **Several hives**
  Users can join several hives and set how work is shared between them.

### Running in the background

- [ ] **Keeps working with the window closed**
  Contribution continues when the window is closed; reopening the window shows the live state.
- [ ] **Start at login**
  Users can choose whether Forager starts working when they log in.
- [ ] **State at a glance**
  Users can see at a glance whether Forager is working, paused, idle or needs them, from a tray icon where the desktop has one, and still see it where the desktop has no tray.
- [ ] **Isolated work only**
  Every task Forager starts runs inside a container, and users can see which isolation each relay uses; Forager offers no way to run a task unconfined on the host.
- [ ] **Several relays**
  Users can run more than one relay at once, each with its own AI tool, model and effort, up to a number they set.

### Seeing what it is doing

- [ ] **Simple View**
  Users can see in one screen what Forager is working on right now: the hive, the repository, the issue or pull request, how long it has been running and how it is going, with one large pause control.
- [ ] **Why nothing is running**
  Whenever no task is running, users see the reason in plain language (for example paused, no work available, quota reserve reached, outside working hours, login expired, model not accepted, hive version not supported) and what, if anything, they can do about it.
- [ ] **Advanced View**
  Users can switch to a view with separate tabs for hives, tasks, relays, statistics and the event log.
- [ ] **Event log**
  Users can read a history of what their relays did, drawn from the relay log and audit history.

### Controls

- [ ] **Pause and resume**
  Users can pause everything with one control: the current task is frozen where it is and no new work is taken; resuming continues the same task.
- [ ] **Snooze**
  Users can snooze for one hour, after which work resumes on its own.
- [ ] **No new tasks**
  Users can choose "no new tasks": the current task finishes and nothing new is taken.
- [ ] **Per-hive and per-task controls**
  Pause, resume, snooze and "no new tasks" can each be applied to a single hive or a single task as well as to everything.
- [ ] **Paused tasks are not held too long**
  A paused task is handed back to the hive before the hive's limit for holding a paused task is reached, and users are told it was handed back.
- [ ] **Quitting**
  Closing the window never stops work; quitting Forager asks whether to finish the current task first or hand it back now, and does what was chosen.

### Limits

- [ ] **Quota reserve**
  Users can set how much of their AI subscription quota to keep for themselves; Forager takes no new work once the reserve is reached and resumes when the quota resets.
- [ ] **No unmeasured spending**
  Forager does not run an AI tool whose remaining quota or spend it cannot measure, and tells users why.
- [ ] **Working hours**
  Users can set the days and hours Forager may work.
- [ ] **Idle and battery**
  Users can choose to work only when the computer is idle, and not while it runs on battery.
- [ ] **Spending cap**
  Users of pay-per-use AI tools can set a spending cap per day and per month; Forager takes no new work once a cap is reached.
- [ ] **Global settings with per-hive overrides**
  Users can set preferences once for all hives and override them for a single hive.
- [ ] **Local models**
  Users can contribute with a local model on their own hardware, offered only for hives whose model rules accept it.

### When a task needs you

- [ ] **Expired login notification**
  Users are notified when their AI tool or GitHub login has expired and work has stopped because of it, with how to sign in again.
- [ ] **Task needs you notifications**
  Users are notified when a task needs them for a question or a review, with what is needed and how to act on it.

### Statistics

- [ ] **Statistics**
  Users can see their tasks completed, pull requests opened and merged, their trust tier and what it takes to reach the next one, and their standing among contributors.

### Compatibility and platforms

- [ ] **Works alongside the CLI and TUI**
  Hives, relays and settings changed in Forager are seen by hive's command-line and terminal tools, and changes made there are seen in Forager, without either losing the other's changes.
- [ ] **Hive version differences**
  When a hive is too old for Forager, users are told in plain language and Forager does not work with it; when a hive lacks a feature Forager uses, users are told what works differently; when a newer Forager is available, users are told.
- [ ] **Linux install**
  Users of mainstream Linux desktops, Project Bluefin among them, can install Forager as a Flatpak without a terminal.
- [ ] **Sandbox permissions explained**
  Users can see every permission Forager needs beyond the standard app sandbox, each with the reason, both in its documentation and during first run.
- [ ] **Claude Code**
  Users can contribute with Claude Code.
- [ ] **More AI tools**
  Users can contribute with each other AI tool whose quota Forager can measure: Codex, Gemini, Kiro and agy.
- [ ] **macOS**
  Users of macOS can install and run Forager without bypassing the system's security warnings.
- [ ] **Windows**
  Users of Windows can install and run Forager.

### Accessibility

- [ ] **Keyboard and screen reader**
  Every action in Forager can be done with the keyboard alone, and every piece of state and every control is announced correctly by a screen reader.
