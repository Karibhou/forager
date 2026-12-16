### Getting started

- [ ] **First run reaches a running task with no terminal**
  On a supported Linux desktop with a container runtime and a signed-in AI tool, a tester who installs Forager and follows only on-screen steps has a task running for a hive without opening a terminal.
- [ ] **Each missing prerequisite is named with a fix**
  With the container runtime absent, the AI tool signed out, or GitHub signed out (one at a time), first run names the missing item in plain language with how to fix it, and starts no relay until it is fixed.
- [ ] **Existing GitHub sign-in is reused**
  On a machine already signed in with the GitHub command-line tool, first run completes the GitHub step without asking the tester to sign in again; on a machine without one, sign-in completes in the browser.
- [ ] **One GitHub sign-in serves a hub's hives**
  After signing in once and joining a hive, joining a second hive on the same hub asks for no further GitHub sign-in.
- [ ] **No task starts without consent**
  Until the tester confirms the consent statement, no task is taken; the statement shown covers commands run in a container, public pull requests and comments under the tester's GitHub name, which credentials stay local, and how to stop. Joining another hive, or changing AI tool, shows it again and takes no task until confirmed.
- [ ] **AI tool sign-in state is shown and fixable**
  With the AI tool signed out, Forager shows it as signed out and lets the tester sign in without a terminal; afterwards it shows signed in.
- [ ] **Hive rules shown before starting**
  Before starting, Forager shows the chosen hive's accepted models and minimum effort; choosing a model or effort the hive refuses shows why and leaves the start control unavailable.

### Hives

- [ ] **Browse and join**
  Forager lists the hives a hub offers, each with a short description and its amount of open work, and the tester can join one; the joined hive then appears as joined in Forager and in hive's command-line tool.
- [ ] **Leave a hive**
  Leaving a hive with a task in progress asks whether to finish or hand back the task, does that, and then the hive no longer appears as joined and receives no further work from this machine.
- [ ] **Repository choice is respected**
  After the tester limits a hive to chosen repositories, every task this machine takes for that hive is from one of them.
- [ ] **Work is shared between hives**
  With two hives joined and a sharing setting chosen, tasks over time are taken from both hives in line with that setting.

### Running in the background

- [ ] **Work survives closing the window**
  With a task running, closing the window leaves the task running to completion; reopening the window shows the same task with its current state.
- [ ] **Start at login is the tester's choice**
  With start at login on, logging out and in resumes contribution without opening Forager; with it off, nothing runs after logging in until Forager is opened.
- [ ] **State is visible with and without a tray**
  On a desktop with a tray, the tray icon changes for working, paused, idle and needs-attention; on a desktop without a tray, the same four states can still be seen without a terminal.
- [ ] **Tasks only run isolated**
  Every relay Forager starts runs in a container and Forager shows its isolation; Forager offers no setting that runs a task unconfined on the host.
- [ ] **Several relays up to a limit**
  With the relay limit set to N, the tester can run N relays at once, each with its own tool, model and effort, and Forager will not start an (N+1)th.

### Seeing what it is doing

- [ ] **Simple View shows the current task**
  While a task runs, the Simple View shows its hive, repository, issue or pull request, elapsed time and progress, and a large pause control.
- [ ] **Idle always has a reason**
  For each idle cause (paused, no work available, quota reserve reached, outside working hours, login expired, model not accepted, hive version not supported) brought about in a test, Forager shows that cause in plain language and the action the tester can take, if any.
- [ ] **Advanced View tabs**
  The Advanced View has tabs for hives, tasks, relays, statistics and the event log, each showing that subject.
- [ ] **Event log shows relay history**
  After a task completes and another fails, the event log lists both with their hive, repository, outcome and time.

### Controls

- [ ] **Pause freezes and resume continues**
  Pausing during a task stops all agent activity and new work within 10 seconds; resuming before the hold limit continues the same task, which then completes.
- [ ] **No new tasks lets the current task finish**
  Choosing "no new tasks" during a task lets that task complete, and no further task is taken afterwards until the tester resumes.
- [ ] **Snooze lasts one hour**
  After snoozing, no work happens for one hour and then work resumes without any action from the tester.
- [ ] **Controls per hive and per task**
  With two hives joined, pausing one hive leaves the other working; pausing one task leaves other relays working.
- [ ] **Long pauses hand the task back**
  Keeping a task paused past the hive's hold limit results in the task being released on the hive before the limit expires (it is no longer held for this contributor), and Forager tells the tester it was handed back.
- [ ] **Quitting never strands work**
  Closing the window leaves work running. Quitting with a task running asks finish-or-hand-back: choosing finish completes the task and then stops; choosing hand back releases the task on the hive straight away. In both cases the hive no longer holds a task for this contributor once Forager has stopped.

### Limits

- [ ] **Quota reserve stops new work**
  With the reserve set to R%, once remaining quota falls to R% Forager takes no new task and shows "quota reserve reached"; after the quota resets, work resumes.
- [ ] **Unmeasurable budget means no work**
  With an AI tool whose remaining quota cannot be read, or whose reading is stale or missing, Forager takes no task with it and says why.
- [ ] **Working hours are respected**
  Outside the days and hours set, no new task starts, and Forager shows "outside working hours".
- [ ] **Idle and battery settings are respected**
  With "only when idle" on, no new task starts while the tester is using the computer; with "not on battery" on, no new task starts while on battery power.
- [ ] **Spending caps stop new work**
  With a daily or monthly cap set for a pay-per-use tool, once spending reaches the cap no new task starts and Forager shows "spending cap reached".
- [ ] **Per-hive override wins**
  A preference overridden for one hive applies to that hive while every other hive follows the global setting.
- [ ] **Local models only where accepted**
  The local-model option is offered for a hive whose model rules accept it and is not offered for a hive whose rules refuse it.

### When a task needs you

- [ ] **Expired login notifies**
  When the AI tool's or GitHub login expires during contribution, the tester receives a desktop notification saying which login and how to sign in again, and Forager shows "login expired" until it is fixed.
- [ ] **Question or review notifies**
  When a task is waiting on the tester for a question or a review, the tester receives a desktop notification saying what is needed with a way to act on it.

### Statistics

- [ ] **Statistics match the hive**
  The statistics shown for tasks completed, pull requests opened and merged, trust tier, the requirement for the next tier, and standing match what the hive reports for the same contributor.

### Compatibility and platforms

- [ ] **Changes are shared with hive's tools**
  A hive joined or changed in Forager is shown by hive's command-line tool, and a change made with hive's command-line or terminal tool is shown in Forager; a change made in one while the other is open is not lost.
- [ ] **Old, partial and newer hives handled**
  Against a test hive below Forager's minimum version, Forager refuses to work with it and says why; against a test hive lacking a feature Forager uses, Forager says what works differently and keeps working; when a newer Forager release exists, Forager says so.
- [ ] **Flatpak install on Linux**
  On the reference Linux desktops, Project Bluefin among them, Forager installs as a Flatpak from a software centre or a downloaded file without a terminal and passes the first-run criterion above.
- [ ] **Permissions are listed with reasons**
  Every permission the Flatpak requests beyond the standard sandbox appears, with its reason, in the documentation and on a first-run screen, and no unlisted permission is requested.
- [ ] **Claude Code works end to end**
  A tester signed in to Claude Code can complete a task for a hive through Forager.
- [ ] **Each additional AI tool works end to end**
  For each of Codex, Gemini, Kiro and agy, a tester signed in to it can complete a task for a hive through Forager.
- [ ] **macOS without security bypass**
  On a supported Mac, Forager installs and opens without the tester overriding a system security warning.
- [ ] **Windows install**
  On a supported Windows version, Forager installs, opens and completes a task.

### Accessibility

- [ ] **Keyboard-only and screen reader pass**
  A tester using only the keyboard can carry out every requirement above that is in the release, and a tester using the platform screen reader (Orca on Linux) hears every control and every state change described correctly; this manual pass is done before each release.
