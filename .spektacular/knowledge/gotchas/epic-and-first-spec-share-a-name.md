---
tags: [spektacular, publish, epic, hive]
---

# An epic and its first spec share a name, so `publish` picks the epic

When a spec is split with `spektacular epic split`, the epic it creates takes the split spec's name, and the narrowed spec keeps that same name. In this project the epic and the Forager core spec are both `20261216171142-5c47cf1c-forager`.

`spektacular publish <that name>` (including `--dry-run`) resolves the name to the **epic**, not the spec. It then refuses because the epic is a draft, or with `--allow-draft` previews the epic with every spec as a child.

To hand one spec of the epic to the hive as an RFC, write the hive handover file `.hive/outbound/publish-<spec name>.json` by hand. Use the spec body as `rfc.body`, and end it with the umbrella marker for the **spec**: `<!-- spek:publish name=<spec name> artifact_id=forager/spec/<spec name> target=github -->`. The project prefix is `forager`. Do not use the `forager/epic/<name>` marker that the dry run prints.
