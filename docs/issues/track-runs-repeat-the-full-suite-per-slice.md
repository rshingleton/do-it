---
title: Track runs repeat the full suite four to six times per slice
type: bug
status: open
source: finish-it run rift-delver-bug-backlog (project-delver, 2026-11-24)
---

## Context

A `--tracks 5` finish-it run in project-delver (Godot, a 15 to 20 minute `--all` suite). The user asked why slices "doubled up on testing" and approved a leaner scheme mid-run, then said it should be the rule from now on.

## Problem

Per slice the run ran the full suite on: each builder phase, the track before the audit, the track after each audit fix, the track again before the merge (often the same tree), and the merged tree. Only the merged run is the one the slice ships on. With five tracks the concurrent Godot suites also timed each other out (240 s fast-suite cap) and caused FLAKY reruns, so the duplication fed itself.

- `TRACKS.md` separates `<checks>` (track) from `<suite>` (merged) but never says the track checks should be the fast loop, so the coordinator passed `--all` to both.
- Lane M wants a recorded verify per phase even when every phase runs on one tree, so a finished track pays N suite runs for one tree.
- The builder brief does not say "fast loop only; the coordinator runs the suite once".

## Acceptance

- `TRACKS.md` and the `run tracks` brief: builders and track checks run the fast loop plus the slice's own tests; the full suite runs once, on the merged tree.
- A track verify is skipped when the track tree's fingerprint already has a passing record.
- Lane M phase records may name each phase's own test files; one full-suite record covers the final tree.
- Near the end of a run (few slices left), the merged check may be the fast suite plus the slice's touched long tests, with one full suite at the last slice; the digest names the deferral.
- The coordinator runs heavy suites one at a time (the check slot already queues them; say so in TRACKS.md).
