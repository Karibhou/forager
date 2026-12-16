---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
designs:
    - source: design
      path: forager/decisions-and-research.md
epic: 20261216171142-5c47cf1c-forager
---

# Feature: 20261216175747-27f203a2-forager-snooze-and-fine-grained-controls

<!--
  OVERVIEW
  A concise 2-3 sentence summary of the feature. Answer three questions:
    1. What is being built?
    2. What problem does it solve?
    3. Who benefits and why does it matter?
  Avoid implementation details — this should be readable by any stakeholder.
-->
## Overview

Adds BOINC's finer controls to Forager: snooze everything for an hour, and apply pause, resume, snooze and "no new tasks" to a single hive or a single task while the rest keeps working.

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

- [ ] **Snooze**
  Users can snooze for one hour: the current task is frozen as with pause and no new work is taken, and when the hour ends work resumes on its own and the same task continues.
- [ ] **Per-hive and per-task controls**
  Pause, resume, snooze and "no new tasks" can each be applied to a single hive or a single task as well as to everything.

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

- [ ] **Snooze lasts one hour**
  After snoozing, no work happens for one hour and then work resumes without any action from the tester.
- [ ] **Snooze keeps the same task**
  Snoozing during a task freezes it; when the hour ends the same task continues and completes, without being handed back.
- [ ] **Controls per hive and per task**
  With two hives joined, pausing, resuming, snoozing or choosing "no new tasks" for one hive changes only that hive while the other keeps working; doing the same for one task changes only that task while other relays keep working.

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

- **Pause is a freeze with a hold limit; "no new tasks" is a drain.** Pause freezes the task in place and tells the hive it is paused; the hive keeps the task for up to its own maximum hold, which we propose defaults to 60 minutes and can be raised by an operator up to the existing 4-hour backstop. Forager hands the task back about 5 minutes before that limit, or before the ordinary 30-minute lease ends on a hive that cannot hold paused tasks.
- **Hive changes this depends on** (detail in the linked design document):
    - a hive-set maximum hold for paused tasks of at least 65 minutes, since Forager hands a task back about 5 minutes before the limit and a one-hour snooze must not force a hand-back.

<!--
  SUCCESS METRICS
  How you will know the feature is working well after delivery. Be specific:
    - Quantitative: "p99 latency < 200ms", "error rate < 0.1%"
    - Behavioural: "users complete the flow without support intervention"
  Format: one bullet point per metric.
  Leave blank if not applicable.
-->
## Success Metrics

- Zero tasks left held on a hive past its hold limit or lease after a Forager pause or quit, as shown by hive's records of tasks released only by lease expiry.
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
