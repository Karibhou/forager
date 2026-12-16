---
created_date: "2026-12-16"
document_status: final
closed_date: "2026-12-16"
designs:
    - source: design
      path: forager/decisions-and-research.md
epic: 20261216171142-5c47cf1c-forager
---

# Feature: 20261216175747-d6fbd0fa-forager-more-ai-tools

<!--
  OVERVIEW
  A concise 2-3 sentence summary of the feature. Answer three questions:
    1. What is being built?
    2. What problem does it solve?
    3. Who benefits and why does it matter?
  Avoid implementation details — this should be readable by any stakeholder.
-->
## Overview

Lets Forager contributors lend AI tools other than Claude Code: Codex, Gemini, Kiro and agy, the tools whose remaining quota hive can read, each with the same sign-in, hive-rule checks and expired-login handling as Claude Code.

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

- [ ] **More AI tools**
  Users can contribute with each other AI tool whose quota Forager can measure: Codex, Gemini, Kiro and agy.
- [ ] **Sign-in for each tool**
  Users can see whether each additional AI tool is signed in, and sign in to it, without a terminal.
- [ ] **Hive rules for each tool**
  Before a relay with an additional AI tool starts, users see the hive's accepted models and minimum effort and whether their choice meets them; a setup the hive would refuse cannot be started.
- [ ] **Expired login for each tool**
  Users are notified when an additional AI tool's login has expired and work has stopped because of it, with how to sign in again.
- [ ] **Consent when changing AI tool**
  When users change a relay's AI tool, they must confirm the consent statement again before any task runs with it.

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

- [ ] **Each additional AI tool works end to end**
  For each of Codex, Gemini, Kiro and agy, a tester signed in to it can complete a task for a hive through Forager.
- [ ] **Each tool's sign-in state is shown and fixable**
  For each of Codex, Gemini, Kiro and agy, signed out, Forager shows it as signed out and lets the tester sign in without a terminal; afterwards it shows signed in.
- [ ] **Each tool's hive rules are shown**
  For each additional tool, choosing a model or effort the hive refuses shows why and leaves the start control unavailable.
- [ ] **Each tool's expired login notifies**
  For each additional tool, when its login expires during contribution the tester receives a desktop notification saying how to sign in again.
- [ ] **Changing tool asks for consent again**
  After changing a relay's AI tool, no task is taken with it until the tester confirms the consent statement.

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

- **Follow the Claude Code pattern.** Each tool gets the same sign-in without a terminal, hive rules shown before starting, and expired-login notice that the first spec gives Claude Code; these are the tools hive can read quota for.
- **Budgets by how the tool is paid for.** Subscription tools use hive's existing quota guard with a contributor-set reserve; pay-per-use tools get a spending cap checked between tasks, with an optional hard stop; local models come last.
- **Hive changes this depends on** (detail in the linked design document):
    - AI tool sign-in from inside the contributor container with a browser link, for each tool that cannot already do this.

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
- Zero tokens or keys found in Forager's logs, diagnostics or screens by the automated credential scan run on every release.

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
