---
title: Detect hosts in the managed install and add --only and --list
type: feature
status: open
source: multi-agent-installs
---

## Context

From the multi-agent install research (`docs/research/multi-agent-installs.md`). Area: `scripts/install.mjs` (`plan` at `:70-79`, `runHookSteps` at `:198-204`), `scripts/install-hooks.mjs`, `scripts/lib/host-bin.mjs`, `scripts/doctor.mjs`.

## Problem

The managed install writes host-specific targets whether or not the host exists: Claude agents to `~/.claude/agents`, OpenCode commands and agents to `$XDG_CONFIG_HOME/opencode/*`, and it registers hooks for both `claude` and `opencode` unconditionally. On a Codex-only or Claude-only machine this leaves files and config for a host that is not there. There is no way to pick hosts or list what would be installed. caveman's installer and the skills CLI both detect hosts (binary or config dir probe) and offer `--only`.

## Acceptance

- `~/.agents/skills` is always written (five hosts read it).
- Claude-only targets (`~/.claude/skills`, `~/.claude/agents`, Claude hooks) are written only when Claude Code is detected; OpenCode targets and hooks only when OpenCode is detected. A skipped host is printed in one line.
- `--only <host>[,<host>]` forces the named hosts and skips detection; `--list` prints detected hosts and planned targets and changes nothing.
- `--uninstall` and `doctor.mjs` behave the same for entries already recorded in `install.json`, whatever detection says now.
- Tests cover: no host detected, one host, `--only` overriding detection, `--list` writing nothing.

## Notes

- Detection must fail open: a probe that errors counts as "not detected" with a printed note, never a crash.
- Research Inference 5; caveman `installer/install.js` `PROVIDERS` (Apache-2.0, idea only).
