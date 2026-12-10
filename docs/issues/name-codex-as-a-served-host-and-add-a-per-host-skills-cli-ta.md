---
title: Name Codex as a served host and add a per-host skills CLI table
type: feature
status: open
source: multi-agent-installs
---

## Context

From the multi-agent install research (`docs/research/multi-agent-installs.md`). Area: `README.md` Install, `docs/reference/install-routes.md`, `scripts/doctor.mjs`.

## Problem

Codex's own skills doc (developers.openai.com/codex/skills) reads `~/.agents/skills` and follows symlinks. The managed install already fills that folder (`scripts/install.mjs:74`), so Codex gets do-it's skills today, but Codex is not named anywhere: grep for "codex" finds nothing in the README, `install-routes.md` or `scripts/*.mjs`. Users on Codex, Cursor, Windsurf or Amp have no stated route, and the skills CLI route has no per-host table naming its `-a` id and global path.

## Acceptance

- README Install and `install-routes.md` name Codex as served by the managed install through `~/.agents/skills` (skills only: no hooks, no agents).
- `install-routes.md` has a per-host table for the skills CLI route: host, `-a` id, global path, citing the CLI's `docs/agents.md` and each host's own doc where it differs (Windsurf, OpenCode).
- `doctor.mjs` reports Codex coverage (skills present in `~/.agents/skills`) when `codex` is on PATH, and stays silent otherwise.
- The eight peer repos used for this are recorded in `docs/SOURCES.md` if any idea from them lands.

## Notes

- Research: `docs/research/multi-agent-installs.md` (Findings: official host docs; Inferences 1, 4, 6).
- Do not copy `$CODEX_HOME/skills` from shinpr/codex-workflows; the Codex doc does not list it.
