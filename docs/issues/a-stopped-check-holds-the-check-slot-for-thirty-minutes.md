---
title: A stopped check holds the check slot for thirty minutes
type: bug
status: open
source: finish-it run rift-delver-bug-backlog (project-delver, 2026-11-24)
---

## Context

`scripts/check-slot.mjs` frees a dead holder's `checks.lock` only when its mtime is older than `STALE_MS` (30 min); its own `shortcut:` comment names the upgrade (a pid liveness check).

## Problem

The coordinator stopped a `run verify` (TaskStop) to re-run it after a doc fix. The killed process (pid 37744) left `checks.lock`; the next `run verify` sat with no child process for five minutes and would have waited up to thirty, until the coordinator found and removed the lock by hand.

## Acceptance

- `lockChecks` takes over a lock whose recorded pid is not alive (the pid is already written into the file), and says so in `note`.
- A test kills a holder and shows the next caller takes the slot at once.
