---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
designs:
    - source: design
      path: forager/decisions-and-research.md
epic: 20261216171142-5c47cf1c-forager
---

# Feature: 20261216175747-75bced83-forager-working-hours-and-relay-limits

<!--
  OVERVIEW
  A concise 2-3 sentence summary of the feature. Answer three questions:
    1. What is being built?
    2. What problem does it solve?
    3. Who benefits and why does it matter?
  Avoid implementation details — this should be readable by any stakeholder.
-->
## Overview

Gives Forager contributors BOINC-style control over when and how much Forager works: the days and hours it may work, only when the computer is idle, not on battery, how many relays run at once, and preferences set once for all hives with per-hive overrides.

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

- [ ] **Working hours**
  Users can set the days and hours Forager may work; when working hours end, the current task finishes and no new task starts until they begin again.
- [ ] **Idle and battery**
  Users can choose to work only when the computer is idle (no keyboard or mouse input for a period they set, 3 minutes by default), and not while it runs on battery. When the user returns to the computer, the current task carries on and only new tasks wait; when the computer switches to battery, the current task finishes and no new task starts.
- [ ] **Several relays**
  Users can run more than one relay (a background worker that takes tasks from a hive) at once, each with its own model and effort (and AI tool, once more than one is available), up to a number they set.
- [ ] **Global settings with per-hive overrides**
  Users can set working hours, idle, battery and quota-reserve preferences once for all hives and override any of them for a single hive.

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
- Forager's build and tests run from a pinned container image, and releases are built only from that image.
- Forager is built to the decisions recorded in the `design` design source at `forager/decisions-and-research.md`, which settles the BOINC mapping, the twelve product decisions and the list of hive changes Forager depends on.
- On Linux, Forager ships as a Flatpak, not an AppImage; Homebrew, from the hivecommons tap, is the fallback only if a Flatpak cannot be made to work.
- The reference Linux desktops are Project Bluefin, the current Ubuntu LTS and the current Fedora Workstation.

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

- [ ] **Working hours are respected**
  Outside the days and hours set, no new task starts and Forager shows "outside working hours"; a task running when working hours end completes, and no further task starts.
- [ ] **Idle and battery settings are respected**
  With "only when idle" on and the idle period set to P minutes, no new task starts until there has been no keyboard or mouse input for P minutes, a running task continues when input resumes, and Forager shows "waiting for the computer to be idle". With "not on battery" on, no new task starts on battery power, a running task completes, and Forager shows "on battery".
- [ ] **Several relays up to a limit**
  With the relay limit set to N, the tester can run N relays at once, each with its own model and effort, and Forager will not start an (N+1)th.
- [ ] **Per-hive override wins**
  For each of working hours, idle, battery and quota reserve, a value overridden for one hive applies to that hive while every other hive follows the global setting.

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
- **Testing in three layers.** Unit and interface tests with automated accessibility checks; end-to-end tests on every pull request running the real hivectl and relay against hive's fake hub with a scripted fake AI tool; a scheduled run against the oldest and newest supported real hive releases.

<!--
  SUCCESS METRICS
  How you will know the feature is working well after delivery. Be specific:
    - Quantitative: "p99 latency < 200ms", "error rate < 0.1%"
    - Behavioural: "users complete the flow without support intervention"
  Format: one bullet point per metric.
  Leave blank if not applicable.
-->
## Success Metrics

- Zero tasks started while a contributor's limit was reached or could not be measured, across every release's end-to-end tests and every moderated user study.
- Every release passes the keyboard-only and Orca screen-reader pass with no blocking issue.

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
- Managing Forager on another machine from this one's window; an open question for the epic.
- Installing a container runtime or AI tool for the contributor; Forager detects what is missing and explains how to get it.
- Other Linux packages, such as .rpm or .deb.
- Forager updating itself; updates arrive through the channel it was installed from, and Forager only says when a newer release exists.
- Sending usage telemetry from Forager; success is measured from tests, hive's own records and user studies.
