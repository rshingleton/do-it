---
title: The gate goes stale after a post-merge doc edit to a slice file
type: bug
status: open
source: finish-it run rift-delver-bug-backlog (project-delver, 2026-11-24)
---

## Problem

`run gate` compares the slice's files against `merged_fingerprint`. Small coordinator edits after the merge (a `.uid` sidecar, a doc comment a merge reviewer asked for) made the gate `STALE_VERIFY`, and the only way back was the reaudit, replan, approve, start, verify, build-done, audit-pass chain, plus another suite run. Several slices paid that.

## Acceptance

- TRACKS.md says merge-review fixes go to the track builder before the merge, never to the merged tree.
- Or the gate accepts a post-merge change limited to comments, docs or sidecars when a fast check records it, without a full replan.
