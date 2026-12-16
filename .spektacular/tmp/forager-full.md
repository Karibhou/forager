---
created_date: "2026-12-16"
document_status: draft
designs:
    - source: design
      path: forager/decisions-and-research.md
---

# Feature: 20261216171142-5c47cf1c-forager

<!--
  OVERVIEW
  A concise 2-3 sentence summary of the feature. Answer three questions:
    1. What is being built?
    2. What problem does it solve?
    3. Who benefits and why does it matter?
  Avoid implementation details — this should be readable by any stakeholder.
-->
## Overview

Forager is a desktop app, inspired by BOINC, that lets people lend their AI coding tool to open-source projects run on hive, a platform where AI agents and people work on open-source projects together. Today contributing means working in a terminal with a source checkout, several setup steps and a container runtime, which shuts out people who would gladly donate AI time but don't live in a terminal. With Forager, they install one app, sign in, choose a hive, set how much of their AI quota to give and when, and it works quietly in the background, showing what it is doing, telling them when a task needs them, and pausing with one control.

<!--
  REQUIREMENTS
  Specific, testable behaviours the feature must deliver.
  Format: bold title on the checkbox line, detail indented below.
  Rules:
    - Use active voice: "Users can...", "The system must..."
    - Each requirement should be independently verifiable
    - Focus on WHAT, not HOW — avoid prescribing implementation
    - Keep each item atomic — one behaviour per line
-->
## Requirements

### Getting started

- [ ] **First run without a terminal**
  Users can go from a freshly installed Forager to a running contribution entirely in the app: it checks what is needed (a container runtime, a GitHub sign-in, a signed-in AI tool), and for anything missing it says in plain language what is wrong and how to fix it.
- [ ] **GitHub sign-in**
  Users can sign in to GitHub from Forager; an existing GitHub command-line sign-in on the machine is reused when present, and otherwise sign-in happens in the browser. One sign-in serves every hive on a hub (a directory of hives that share one sign-in).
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
  Users can join several hives and give each a share number; each hive's portion of the tasks taken is its share divided by the total of all shares.

### Running in the background

- [ ] **Keeps working with the window closed**
  Contribution continues when the window is closed; reopening the window shows the live state.
- [ ] **Start at login**
  Users can choose whether Forager starts working when they log in.
- [ ] **State at a glance**
  Users can see at a glance whether Forager is working, paused, idle or needs them, from a tray icon where the desktop has one, and still see it where the desktop has no tray.
- [ ] **Isolation is visible**
  Users can see how each task is isolated from their computer.
- [ ] **Several relays**
  Users can run more than one relay (a background worker that takes tasks from a hive) at once, each with its own AI tool, model and effort, up to a number they set.

### Seeing what it is doing

- [ ] **Simple View**
  Users can see in one screen what Forager is working on right now: the hive, the repository, the issue or pull request, how long it has been running and how it is going, with one large pause control.
- [ ] **Why nothing is running**
  Whenever no task is running, users see the reason in plain language (for example paused, no work available, quota reserve reached, outside working hours, login expired, model not accepted, hive version not supported) and what, if anything, they can do about it.
- [ ] **Advanced View**
  Users can switch to a view with separate tabs for hives, tasks, relays, statistics and the event log.
- [ ] **Event log**
  Users can read a history of what their relays did.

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
  Users can choose to work only when the computer is idle (no keyboard or mouse input for a period they set, 3 minutes by default), and not while it runs on battery.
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
  Users can see their tasks completed, pull requests opened and merged, their trust tier (the level of trust a hive has given them, which sets what they may do) and what it takes to reach the next one, and their standing among contributors.

### Compatibility and platforms

- [ ] **Works alongside hive's command-line and terminal tools**
  Hives, relays and settings changed in Forager are seen by hive's command-line and terminal tools, and changes made there are seen in Forager, without either losing the other's changes.
- [ ] **Hive version differences**
  When a hive is too old for Forager, users are told in plain language and Forager does not work with it; when a hive lacks a feature Forager uses, users are told what works differently; when a newer Forager is available, users are told.
- [ ] **Linux install**
  Users of mainstream Linux desktops, Project Bluefin among them, can install Forager from its supported Linux package without a terminal.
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

<!--
  CONSTRAINTS
  Hard boundaries the solution must operate within. These are non-negotiable.
  Format: one bullet point per constraint.
  Examples:
    - Must integrate with the existing authentication system
    - Cannot introduce breaking changes to the public API
    - Must support the current minimum supported runtime versions
  Leave blank if there are no constraints.
-->
## Constraints

- Provider credentials stay on the contributor's machine; Forager must never send, display or log tokens or keys.
- Forager must respect the limits the contributor sets, always; when it is unsure whether a limit has been reached, it must stop taking work.
- Suspending or quitting must not lose work in progress or leave a task stuck on the hive.
- Forager must use the same profiles and state as hive's command-line and terminal tools, and must never change shared profiles through an older hive tool than the one that last wrote them.
- Forager must not fork the contributor relay (hive's program that takes and runs tasks) or copy its logic, or that of hivectl (hive's command-line tool); anything Forager needs that hive does not expose is delivered as a change to hive, listed under Technical Approach and in the linked design document.
- Forager must not weaken the container isolation the contributor relay uses today: every task Forager starts must run inside a container, and Forager must offer no way to run a task unconfined on the host.
- Forager must support keyboard-only use and screen readers from its first release.
- Forager lives in its own repository (hivecommons/forager) and is tested, packaged and released separately from hive.
- The first release supports Linux only; macOS follows only once hivecommons has an Apple Developer ID; Windows is its own later spec.
- On Linux, Forager ships as a Flatpak, not an AppImage; Homebrew, from the hivecommons tap, is the fallback only if a Flatpak cannot be made to work.
- The reference Linux desktops are Project Bluefin, the current Ubuntu LTS and the current Fedora Workstation.
- Forager's build and tests run from a pinned container image, and releases are built only from that image.
- Forager is built to the decisions recorded in the `design` design source at `forager/decisions-and-research.md`, which settles the BOINC mapping, the twelve product decisions and the list of hive changes Forager depends on.

<!--
  ACCEPTANCE CRITERIA
  The specific, binary conditions that define "done".
  Format: bold title on the checkbox line, verifiable detail indented below.
  Each criterion must be:
    - Independently verifiable (pass/fail, not subjective)
    - Traceable back to a requirement above
    - Testable by someone who didn't write the code
-->
## Acceptance Criteria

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
  With two hives joined, both with open work, and shares set, over 20 tasks each hive's portion of the tasks is within 10 percentage points of its share divided by the total of shares.

### Running in the background

- [ ] **Work survives closing the window**
  With a task running, closing the window leaves the task running to completion; reopening the window shows the same task with its current state.
- [ ] **Start at login is the tester's choice**
  With start at login on, logging out and in resumes contribution without opening Forager; with it off, nothing runs after logging in until Forager is opened.
- [ ] **State is visible with and without a tray**
  On a desktop with a tray, the tray icon changes for working, paused, idle and needs-attention; on a desktop without a tray, the same four states can still be seen without a terminal.
- [ ] **Isolation is shown**
  For every running relay, Forager shows how its tasks are isolated, and every relay Forager starts runs in a container.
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
  With two hives joined, pausing, resuming, snoozing or choosing "no new tasks" for one hive changes only that hive while the other keeps working; doing the same for one task changes only that task while other relays keep working.
- [ ] **Long pauses hand the task back**
  Leaving a task paused until it nears the hive's hold limit results in the task being released on the hive before the limit expires (it is no longer held for this contributor), and Forager tells the tester it was handed back.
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
  With "only when idle" on and the idle period set to P minutes, no new task starts until there has been no keyboard or mouse input for P minutes; with "not on battery" on, no new task starts while on battery power.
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
- [ ] **Linux install without a terminal**
  On the reference Linux desktops, Project Bluefin among them, Forager installs from its supported Linux package without a terminal and passes the first-run criterion above.
- [ ] **Permissions are listed with reasons**
  Every permission Forager's package requests beyond the standard sandbox appears, with its reason, in the documentation and on a first-run screen, and no unlisted permission is requested.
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

<!--
  TECHNICAL APPROACH
  High-level technical direction to guide the planning agent. Include:
    - Key architectural decisions already made
    - Preferred patterns or technologies if known
    - Integration points with existing systems
    - Known risks or areas of uncertainty
  Format: one bullet point per direction/steer.
  Leave blank if you want the planner to propose the approach.
-->
## Technical Approach

- **Background service and window, as in BOINC.** A per-user Forager service, started at login if the contributor chooses, owns policy (when to work, limits, pause) and supervises relays; the window is a separate client of it over an authenticated local channel. Both ship in one install, as one program with two modes.
- **Reach hive through hivectl and hive's public API.** Drive hivectl for everything local (profiles, relays, their status and control) and call hive's public HTTP endpoints for discovery (a hub's hives, a hive's repositories and status) and for model and effort checks. Avoid importing hive's Go packages (not importable cleanly today, and an older copy would silently drop newer profile fields) and avoid reading or writing hive's files directly.
- **Pause is a freeze with a hold limit; "no new tasks" is a drain.** Pause freezes the task in place and tells the hive it is paused; the hive keeps the task for up to its own maximum hold, which we propose defaults to 60 minutes and can be raised by an operator up to the existing 4-hour backstop. Forager hands the task back about 5 minutes before that limit, or before the ordinary 30-minute lease ends on a hive that cannot hold paused tasks.
- **Budgets by how the tool is paid for.** Subscription tools use hive's existing quota guard with a contributor-set reserve; pay-per-use tools get a spending cap checked between tasks, with an optional hard stop; local models come last.
- **Version handling by capabilities.** Ask hivectl and each hive for their version and capabilities, refuse below a published minimum, and turn each feature on only when its capability is present, with a stated fallback.
- **Toolkit: Tauri 2 (Rust), reusing quorum-companion's lessons.** Reuse its release pipeline and practices (it never reuses or deletes a release tag; show errors in the window and keep a bounded diagnostics log, since a packaged app has no terminal). Gate: if the Linux web view fails the Orca and keyboard-only pass, switch toolkit before building further.
- **Flatpak feasibility first.** The plan's first spike proves a Flatpak can reach the host's container runtime, hivectl and credentials (by running host commands or through the container runtime's socket), names the permissions this takes, and settles Flathub versus a hivecommons-hosted Flatpak repository.
- **Sign-in.** Forager's own GitHub browser sign-in goes through a hivecommons OAuth app and hands the result to hivectl to store where hive already keeps it.
- **Testing in three layers.** Unit and interface tests with automated accessibility checks; end-to-end tests on every pull request running the real hivectl and relay against hive's fake hub with a scripted fake AI tool; a scheduled run against the oldest and newest supported real hive releases.
- **Hive changes this depends on** (detail in the linked design document):
  - hivectl relay start, stop, status and drain that work without a hive checkout, with versioned machine-readable output;
  - machine-readable output from hivectl's commands that change things, relays included in its listings, and a version and capabilities command;
  - a "paused" task state that keeps the lease up to a hive-set maximum hold, and an explicit message to hand a running task back;
  - the relay reporting an expired login to the hive, and holding work by default when no quota reading is available;
  - a short description of each hive, and its model rules, in the hub's listing;
  - a profiles schema policy so an older hive tool never silently drops newer fields;
  - a hivectl input for a GitHub sign-in made by Forager;
  - AI tool sign-in from inside the contributor container with a browser link, if it cannot already do this;
  - hive's fake hub and a fake AI tool published as a supported, versioned test fixture;
  - hive recording which client a contributor registered through, so adoption can be measured;
  - later: statistics readable with contributor credentials, and Windows support in hivectl.
- **Known risks.** The Flatpak sandbox may need host access that Flathub refuses; the Linux web view's screen-reader support is unproven; the AI provider's connection may not survive a long freeze, so resume may need the agent to retry (untested).

<!--
  SUCCESS METRICS
  How you will know the feature is working well after delivery. Be specific:
    - Quantitative: "p99 latency < 200ms", "error rate < 0.1%"
    - Behavioural: "users complete the flow without support intervention"
  Format: one bullet point per metric.
  Leave blank if not applicable.
-->
## Success Metrics

- In moderated tests with people who do not use a terminal day to day, at least 9 of 10 get from a fresh install to a running task with no terminal and no outside help, in a median of 15 minutes or less.
- Zero tasks started while a contributor's limit was reached or could not be measured, across every release's end-to-end tests and every moderated user study.
- Zero tasks left held on a hive past its hold limit or lease after a Forager pause or quit, as shown by hive's records of tasks released only by lease expiry.
- Zero tokens or keys found in Forager's logs, diagnostics or screens by the automated credential scan run on every release.
- Every release passes the keyboard-only and Orca screen-reader pass with no blocking issue.
- Within three months of the first Linux release, at least 25% of newly registered contributors on the hives that adopt it join through Forager.

<!--
  NON-GOALS
  Explicitly state what this spec does NOT cover. This is as important as
  the requirements — it prevents scope creep and sets clear expectations.
  Format: one bullet point per exclusion.
  Examples:
    - "Mobile support is out of scope (tracked in #456)"
    - "Internationalisation will be addressed in a follow-up spec"
  Leave blank if there are no explicit exclusions to call out.
-->
## Non-Goals

- Running or administering a hive; that is the hive dashboard's job.
- Replacing hivectl or the contributor relay.
- Changing how a hive schedules or assigns work.
- Running BOINC projects, or compatibility with BOINC's protocol; BOINC is the inspiration, not a dependency.
- Managing Forager on another machine from this one's window; left for a later spec.
- Installing a container runtime or AI tool for the contributor; Forager detects what is missing and explains how to get it.
- Other Linux packages, such as .rpm or .deb.
- Forager updating itself; updates arrive through the channel it was installed from, and Forager only says when a newer release exists.
- Sending usage telemetry from Forager; success is measured from tests, hive's own records and user studies.
