---
name: map-it
description: Map an existing codebase or one area of it, as reference docs under docs/reference/ or as a map in chat, so later planning and review start from facts. Use when onboarding to an unfamiliar repo, when asked how something is structured or fits together or where something lives, before planning work in an area nobody has mapped, or when docs/reference/ is stale.
argument-hint: "[path or area] [--chat]"
---

# map-it

Read-only for code. Describes what is, not what should be: judgement
(debt, gaps, risks) belongs to `sweep-it`; structural proposals belong to
`deepen-it`.

## Modes

| Invocation | Writes | Use for |
|------------|--------|---------|
| `/map-it` | `docs/reference/` for the whole repo | First map of a repo, or a full refresh |
| `/map-it <path or area>` | The area's `CONTEXT.md` and map row, and only the pages and sections that area touches | Before planning in that area; after it changed |
| `/map-it <area> --chat` | Nothing; the map goes in chat | A quick zoom-out: how does this fit together |

A model-invoked run (someone asked "how does X work?") defaults to `--chat`.
Write files only when the user asked for docs or ran `/map-it` directly.

## 1. Scope

- Read the context map (`CONTEXT-MAP.md`), then the area's `CONTEXT.md` (the
  area for a path is found as [CONTEXT-FORMAT.md](../name-it/CONTEXT-FORMAT.md)
  says), then `docs/adr/` and any existing `docs/reference/`. Refresh, do not
  rewrite, what is still true.
- An existing map: refresh what changed since its base, or with no base map
  the scope, both per the Index rules in [LAYOUT.md](LAYOUT.md).
- Huge repo, no area named: map the top level only, indexed `(top level)`,
  and say which areas deserve their own `/map-it <area>` run.
- Services, or a sibling repo the user named by path or a definitive
  reference points to: also follow [SERVICES.md](SERVICES.md).

## 2. Explore

With a host that has an exploring subagent, send the `it-scout` agent (cheap
tier) with the scope and [LAYOUT.md](LAYOUT.md) as the brief, very thorough,
cap its summary at 300 words, and work from its findings; otherwise explore in
the main context. Find:

- modules and what each is responsible for, with paths;
- entry points (where to look: LAYOUT.md), hubs, edges, a reading order;
- how data flows in, where it is stored, what goes out; with services, the
  services and their data owners, per [SERVICES.md](SERVICES.md);
- where tests live, what kinds exist, how they are run;
- the build, lint, format, type-check and test commands: take them from the
  `Commands:` line in `AGENTS.md` (setup-it writes it) and only discover
  them when it is missing.

Confirm in the code anything a doc or comment claims. Mark what could not be
confirmed `*(unverified)*`.

## 3. Write

Follow [LAYOUT.md](LAYOUT.md), including the diagram, whose form comes from
the git remote. Use the terms in the area's context; list domain words the
code uses that it lacks under **Term gaps** in `domains.md` (offer them to
`name-it`, do not add them here). Write the index
(`docs/reference/README.md`) last, with its `Mapped:` line and reading order.

With an area named, also write the area's `CONTEXT.md` per
[CONTEXT-FORMAT.md](../name-it/CONTEXT-FORMAT.md): Identity, Key
relationships, Key files and Design notes, from what the explore pass
confirmed. Terms belong to `name-it` and `### Seam rules` to `deepen-it`:
keep those as they are. An existing file is refreshed section by section; a
new one is created with its map row (and the map itself when this is the
first area below the root). Update the row's Location and Scope when they
changed.

### Drift

Every run, `--chat` included, compares the map with the files on disk: the
`CONTEXT.md` files the map does not list, and the rows whose file is
missing. A write-mode run adds the missing rows (Scope from the file's
Identity, else its first paragraph, after this run's writes); it never
deletes a row. With a base (the `(whole repo)` entry), add the commits since
it and the areas they touched. Report all of it under Not checked.

`--chat`: the same content, condensed: a module table with paths, the main
flow in a few lines, the reading order. No files.

## 4. Close

> Mapped <scope> (<N> pages). **Next:** `/sweep-it <scope>` to look for
> problems, or `/do-it "<change>"` to build in it.

Skipped / Not checked: the areas not read, anything marked unverified, and the
drift lists (rows added; rows whose file is missing, for the user to decide).

## Rules

- `--chat` writes nothing, not even a context file or a map row.
- No code edits, no judgement words ("messy", "should"), no findings.
- Never paste secrets, tokens or `.env` values into a map.
- Never clone, fetch or write in another repo.
- Every section that names a module gives at least one path.
