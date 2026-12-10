---
title: run tracks pairs against stale bases and ignores slices already in flight
type: bug
status: open
source: finish-it run rift-delver-bug-backlog (project-delver, 2026-11-24)
---

## Problem

Three things the coordinator had to correct by hand in a five-track run:

- `run tracks` offered R6 and R11 as new tracks while R10, which shares a file with both, was built and in audit; R10 went to `waiting` with `SHARED_FILE` instead of the new ones. The pairing does not treat a dispatched slice as holding its files.
- The `base` it prints for a track is the plan's old `base_ref` (88595c8, 0c88878), not the run branch's HEAD, so a track built from it starts behind every merge since and meets conflicts at merge time. The coordinator created worktrees from HEAD instead.
- `event <id> audit-fail` is refused while a track slice is `building` (tracks fire `build-done` only after the merge), so a failed track round has no event to file its claims; `run audit` counts the round but the claims go nowhere.

## Acceptance

- A dispatched, unmerged slice holds its `## Files` in pairing; a new slice that shares one waits.
- `run tracks` prints the run branch's HEAD as `base` for a new track and sets the plan's `base_ref` to it.
- A track's failed round can file its claims (an `audit-fail` allowed from `building` for track slices, or a `run audit --claims`).
