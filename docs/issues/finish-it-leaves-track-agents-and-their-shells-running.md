---
title: finish-it leaves track agents and their shells running after the slice merges
type: bug
status: open
source: finish-it run rift-delver-bug-backlog (project-delver, 2026-11-24)
---

## Context

Track builders are background `it-builder` agents. A builder that started a background job of its own reports, then stays alive waiting on that job.

## Problem

The user asked why an R6 agent still had shells open after R6 shipped. The builder had reported and was waiting on its own background job; nothing in TRACKS.md stops it. A search for stray processes also found a single-file GUT run hung for five hours from an earlier slice, holding two Godot processes and likely feeding the suite timeouts.

## Acceptance

- TRACKS.md (Merge): once a slice merges, stop its builder agent (TaskStop) and confirm none of its shells remain.
- Before each merged suite, check for stray engine or test processes from finished tracks and stop them.
- The builder brief says: run checks in the foreground, or stop every background job before reporting.
