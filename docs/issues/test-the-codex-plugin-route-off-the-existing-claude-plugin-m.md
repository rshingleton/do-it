---
title: Test the Codex plugin route off the existing .claude-plugin manifests
type: feature
status: open
source: multi-agent-installs
---

## Context

From the multi-agent install research (`docs/research/multi-agent-installs.md`). Area: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `hooks/hooks.json`.

## Problem

Codex's plugin doc (developers.openai.com/codex/plugins/build) lists `$REPO_ROOT/.claude-plugin/marketplace.json` as a legacy marketplace location, and mattpocock/skills' ADR 0002 says Codex CLI falls back to `.claude-plugin/` manifests (tested on Codex 0.161.0). If so, `codex plugin marketplace add rshingleton/do-it` may already work. Unknown: whether the CLI (not just the desktop app) reads it, and what Codex does with `hooks/hooks.json`, whose events are Claude Code names and whose commands run `hooks/claude.mjs`.

## Acceptance

- On a current Codex CLI, `codex plugin marketplace add rshingleton/do-it` and the plugin add are run; the result (works, fails, partial) is recorded in `install-routes.md` with the Codex version and date.
- If it installs, it is recorded whether Codex loads, ignores or errors on do-it's hooks, and whether skills appear once or twice next to a managed install.
- A decision is written: offer the Codex plugin route (and what, if anything, must change to keep hooks from firing wrongly) or state that Codex is served by `~/.agents/skills` only.

## Notes

- Research Inference 3 and Open items 2-3.
- Codex hooks need user trust through `/hooks`; ponytail and caveman show the cost.
