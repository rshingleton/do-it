---
title: Check whether OpenCode and Copilot list do-it skills twice
type: bug
status: open
source: multi-agent-installs
---

## Context

From the multi-agent install research (`docs/research/multi-agent-installs.md`). Area: `scripts/install.mjs` plan (`:74`), `docs/reference/install-routes.md`.

## Problem

The managed install copies every skill into both `~/.claude/skills` and `~/.agents/skills`. OpenCode (opencode.ai/docs/skills) and GitHub Copilot (docs.github.com, about-agent-skills) both document reading `~/.claude/skills` and `~/.agents/skills`. If either host does not dedupe by skill name, each do-it skill is listed twice, which costs context and may confuse routing. Not verified on a real install; our docs do not mention it.

## Acceptance

- On a machine with the managed install, OpenCode's and Copilot CLI's skill listings are checked and the result (duplicated or not, which copy wins) is recorded in `install-routes.md` with host versions and the date.
- If either duplicates, a follow-up issue names the fix (for example, skip `~/.claude/skills` when only that host is present, or rely on `~/.agents/skills` alone where Claude Code also reads it).

## Notes

- mattpocock/skills' README warns that two routes per agent make every skill appear twice; same symptom, different cause.
