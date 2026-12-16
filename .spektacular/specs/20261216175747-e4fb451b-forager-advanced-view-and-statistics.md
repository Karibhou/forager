---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
designs:
    - source: design
      path: forager/decisions-and-research.md
epic: 20261216171142-5c47cf1c-forager
---

# Feature: 20261216175747-e4fb451b-forager-advanced-view-and-statistics

<!--
  OVERVIEW
  A concise 2-3 sentence summary of the feature. Answer three questions:
    1. What is being built?
    2. What problem does it solve?
    3. Who benefits and why does it matter?
  Avoid implementation details — this should be readable by any stakeholder.
-->
## Overview

Gives Forager contributors who want detail an Advanced View alongside the Simple View, with tabs for hives, tasks, relays, statistics and the event log, so they can see the history of what their relays did and their tasks, pull requests, trust tier (the level of trust a hive has given them) and standing.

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

- [ ] **Advanced View**
  Users can switch to a view with separate tabs for hives, tasks, relays, statistics and the event log.
- [ ] **Event log**
  Users can read a history of what their relays did.
- [ ] **Statistics**
  Users can see their tasks completed, pull requests opened and merged, their trust tier (the level of trust a hive has given them, which sets what they may do) and what it takes to reach the next one, and their standing (their rank on the hive's leaderboard).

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

- [ ] **Advanced View tabs**
  The Advanced View has tabs for hives (the joined hives and their state), tasks (current and recent tasks), relays (each relay's AI tool, model, effort and state), statistics and the event log.
- [ ] **Event log shows relay history**
  After a task completes and another fails, the event log lists both with their hive, repository, outcome and time.
- [ ] **Statistics match the hive**
  The statistics shown for tasks completed, pull requests opened and merged, trust tier, the requirement for the next tier, and standing match what the hive reports for the same contributor.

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

- **Reach hive through hivectl and hive's public API.** Drive hivectl for everything local (profiles, relays, their status and control) and call hive's public HTTP endpoints for discovery (a hub's hives, a hive's repositories and status) and for model and effort checks. Avoid importing hive's Go packages (not importable cleanly today, and an older copy would silently drop newer profile fields) and avoid reading or writing hive's files directly.
- **Hive changes this depends on** (detail in the linked design document):
    - statistics readable with contributor credentials.

<!--
  SUCCESS METRICS
  How you will know the feature is working well after delivery. Be specific:
    - Quantitative: "p99 latency < 200ms", "error rate < 0.1%"
    - Behavioural: "users complete the flow without support intervention"
  Format: one bullet point per metric.
  Leave blank if not applicable.
-->
## Success Metrics

- Zero tokens or keys found in Forager's logs, diagnostics or screens by the automated credential scan run on every release.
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
