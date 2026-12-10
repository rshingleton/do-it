# How do other agent-skills repos install their skills across hosts, and where does do-it differ?

Answer: Most repos give a Claude Code plugin marketplace route plus `npx skills add` for everything else; the more careful ones add a native Codex/Copilot plugin route off the same manifests. The convergent file path is `~/.agents/skills` (plus `.agents/skills` per project), which Codex, Gemini CLI, Copilot, Cursor and OpenCode all document reading. do-it manages only Claude Code and OpenCode and does not detect hosts. Confidence: medium (repo and host-doc claims are traced to sources; Amp's own doc was not readable, and no host was run by me).
Versions: repos at the commit shas listed per repo; vercel-labs/skills v1.10.1 (docs/agents.md at 2e23a46); host docs as served 2026-12-10; do-it 0.3.9 at cf0eac9. Checked: 2026-12-10.

## Findings

Sources are GitHub contents via `gh api` at the HEAD sha noted. "Doc" means the repo's own README or setup file; it is a claim by that repo, not a host's behaviour.

### 1. mattpocock/skills (MIT) @ de544d8, release v1.3.2

- Licence: MIT (GitHub licence API and `LICENSE`).
- Mechanism: per-host managed plugin routes first, `npx skills` as manual fallback. README "Installation" gives:
  - Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official` (listed in Anthropic's official marketplace; ADR 0002 "Update, 2026-08-05"). Self-updating.
  - Codex: `codex plugin marketplace add mattpocock/skills`, then `codex plugin add mattpocock-skills@mattpocock`. Updates at startup.
  - Copilot CLI: `copilot plugin marketplace add ...` then `copilot plugin install ...`, plus a one-time `autoUpdate` entry in `~/.copilot/settings.json`. VS Code: "Chat: Install Plugin From Source".
  - Gemini CLI: `gemini skills install <git url> --path skills/<bucket>`, one command per bucket; re-run to update.
  - Others: `npx skills@latest add mattpocock/skills -a <agent>` (names cursor, opencode, devin, windsurf, amp, pi); `npx skills@latest update`.
  - README warns to pick one route per agent or every skill appears twice.
- Manifests: `.claude-plugin/plugin.json` (explicit `skills` array of directories, version 1.3.2) and `.claude-plugin/marketplace.json` (single plugin, `source: ./`). No `.codex-plugin/` directory.
- Host dirs: plugin routes leave placement to the host. The dev-only `scripts/link-skills.sh` symlinks into `~/.claude/skills` and `~/.agents/skills`; its header says it is not a supported installer.
- Hooks/agents/commands: none shipped; the repo is skills only.
- Update/uninstall: plugin hosts auto-update; `npx skills update` for the CLI route. No uninstall instructions in the README.
- Host facts it records (ADR 0002 and `.agents/adr`, updates 2026-10-07/08, secondary evidence from the repo's own testing): Codex `main` accepts a `skills` string array and falls back to `.claude-plugin/` when there is no `.codex-plugin/`; Codex copies a plugin into its cache and drops symlinks; Copilot CLI reads the same manifests. `.agents/install-block.md` is the repo's canonical install wording and says every other managed route installs from the repo's own `.claude-plugin/marketplace.json` and `plugin.json`.
- Plugin version gate: `plugin.json` version tracks `package.json`; ADR says Claude uses that string to decide when users see an update (same rule do-it's ADR 0020 and `version-gate.mjs` enforce).

### 2. addyosmani/agent-skills (MIT) @ 57d90c8, version 0.6.19

- Licence: MIT.
- Mechanism: lead with `npx skills add addyosmani/agent-skills` ("70+ agents", `--list`, `--skill`), then a native route per host, each with its own `docs/*-setup.md`:
  - Claude Code: `/plugin marketplace add addyosmani/agent-skills`, `/plugin install agent-skills@addy-agent-skills`; `claude --plugin-dir` for local use. Ships `.claude/commands/` (10) and `hooks/`.
  - Codex (CLI 0.122+): `codex plugin marketplace add addyosmani/agent-skills`, `codex plugin add agent-skills@agent-skills`. Manifest `.codex-plugin/plugin.json` points `skills` at `./skills/`; marketplace entry in `.agents/plugins/marketplace.json`.
  - Copilot CLI: `copilot plugin marketplace add ...`, `copilot plugin install agent-skills@addy-agent-skills`, or `copilot plugin install addyosmani/agent-skills`. Root `plugin.json` with an Agent Plugins `$schema`; the repo's doc says it takes precedence over `.claude-plugin/plugin.json` and that commands are not carried.
  - Gemini CLI: `gemini skills install <git url> --path skills` (or a local dir; `--scope workspace`). Also `.gemini/commands/*.toml` wrappers.
  - Antigravity: `agy plugin install <git url>`. OpenCode: copy to `.opencode/skills/` or `~/.config/opencode/skills/`, or `npx skills`. Cursor: copy into `.cursor/skills/` or `~/.cursor/skills/` by hand. Windsurf: paste into rules. Copilot in VS Code: `.github/copilot-instructions.md`. Kiro: `.kiro/skills/`. Command Code: `cmd skills add`.
  - `docs/other-hosts.md` lists untested hosts with one-liners (git clone and cp, `pi install`, `omp plugin`).
- Hooks/agents: `agents/` (5 personas) are Claude-oriented and Copilot-as-persona; `hooks/session-start.sh` is deliberately not wired by any plugin because Claude Code and Codex already route skills; commands are Claude Code only. README "Project Structure" table lays out which directory is which host's adapter.
- Update/uninstall: no dedicated section; relies on each host's plugin updater or re-running the CLI.
- Primary-source note: the Gemini doc here says skills are read from `.gemini/skills/` or `.agents/skills/`; Gemini's own doc confirms (below).

### 3. dietrichgebert/ponytail (MIT) @ 025dd5e, v5.3.3

- Licence: MIT.
- Mechanism: `INSTALL.md` is a per-host list of about 20 routes. Native plugin where the host has one: Claude Code (`/plugin marketplace add`, `/plugin install ponytail@ponytail`, two separate prompts), Codex, Copilot CLI (same two-step as Codex), Pi, Kimi, Oh My Pi, OpenCode (npm package `@dietrichgebert/ponytail` via `opencode plugin add`, or a path in `opencode.json`), Gemini CLI (`gemini extensions install <url>`, `gemini-extension.json`), Antigravity, Hermes, Devin, OpenClaw (`clawhub install`), Grok, Goose, Qoder. Cursor: git clone then `node scripts/cursor-hooks.js install` which merges two hooks into `~/.cursor/hooks.json` (`--project` for per-project) and has an `uninstall`. `npx skills add DietrichGebert/ponytail` for skills only. Rules-file copy for Windsurf, Cline, Copilot Chat, Kiro, Zed, Aider, Amp, Junie.
- Manifests in repo: `.claude-plugin`, `.codex-plugin`, `.github/plugin`, `.devin-plugin`, `.grok-plugin`, `.kimi-plugin`, `.qoder-plugin`, `.agents/plugins/marketplace.json`, `gemini-extension.json`, `plugin.json`, `plugin.yaml`, `package.json`, plus rule files `.cursor/rules`, `.windsurf/rules`, `.clinerules`, `.kiro/steering`.
- Hooks/agents: two Node lifecycle hooks for Claude/Codex/Cursor/Qoder; the doc says Gemini's auto-loaded `hooks/hooks.json` path is intentionally not shipped because event names differ; several hosts get no hooks ("levels don't persist"). Codex plugin needs the user to open `/hooks` and trust them.
- Update/uninstall: delegated to each host; explicit uninstall only for the Cursor hook script.
- Detection: none; the user picks their host section.

### 4. juliusbrussee/caveman (Apache-2.0) @ c5fea1e, v5.1.0

- Licence: Apache-2.0 (GitHub licence API, root `LICENSE`). `LICENSING.md` says the whole repo is Apache-2.0 from 3.0.0 and root `LICENSE-MIT` keeps the older MIT text; also `NOTICE`, `TRADEMARKS.md`. Check before borrowing code (we only take ideas).
- Mechanism: the closest peer to do-it's installer. A release-pinned one-liner (`install.sh` and `install.ps1`, a thin shim) delegates to a Node installer `installer/install.js` (about 3000 lines). Also `npx -y github:JuliusBrussee/caveman -- --only <id>`. Flags include `--only`, `--list`, `--dry-run`, `--with-init`, `--no-hooks`, `--uninstall` (INSTALL.md flag table).
- Detection: yes. `PROVIDERS` array in `installer/install.js` (line 255 on) gives each agent an id, a mechanism and a `detect` rule: `command:claude`, `command:codex`, `command:cursor||macapp:Cursor`, Copilot as `command:copilot&&dir:$HOME/.copilot` or a VS Code extension id, `command:amp`. Hosts with no reliable signal are "soft probe" and need an explicit `--only`.
- Per-host mechanism (INSTALL.md table): Claude Code `claude plugin marketplace add` then install; Gemini `gemini extensions install`; opencode native plugin; Codex and Cursor and Copilot and Windsurf and most others via `npx skills add ... -a <agent> -g` (the installer calls the skills CLI), user scope by default (`-g`), project scope only for Replit. Continue gets real directory copies because its loader skips symlinks (doc claim).
- Hooks/agents: per host and optional. Claude hooks plus statusline; a Codex SessionStart hook written to `$CODEX_HOME/hooks.json` with files in `~/.codex/caveman/` (user must trust via `/hooks`); Cursor hooks in `~/.cursor/hooks.json` and agents in `~/.cursor/agents/`; "Cavecrew" subagent presets installed where the host has native subagents; always-on rule files only with `--with-init`. `--no-hooks` gives skills-only.
- Update: Claude `claude plugin update caveman@caveman` (full `name@marketplace` form needed); `npx skills add` re-run overwrites; installer is idempotent for what it owns; Gemini owns its own updater.
- Uninstall: `--uninstall`; removes only entries the installer owns (ownership journal, `installer/lib/owned-install.js`), hook entries matched by substring, and hands native routing back to its CLI first.

### 5. shinpr/claude-code-workflows (MIT) @ afd9226, v0.32.12

- Licence: MIT.
- Mechanism: Claude Code only. `/plugin marketplace add shinpr/claude-code-workflows`, then one of `dev-workflows`, `dev-workflows-frontend`, `dev-workflows-fullstack` or `dev-skills` via `/plugin install <name>@claude-code-workflows`; project scope with `claude plugin ... --scope project` committing `.claude/settings.json`. Multi-plugin marketplace; each plugin lists its `agents` in `marketplace.json`. README says install only one and not `dev-skills` alongside a workflow plugin (duplicate skills overflow the skills budget); switching means uninstall then install.
- Other hosts: a separate repo, shinpr/codex-workflows (MIT per GitHub licence API): `npx codex-workflows install` writes `.agents/skills/` and `.codex/agents/*.toml` (project), or with `--user` `$CODEX_HOME/skills/` and `$CODEX_HOME/agents/` (default `~/.codex`).
- Hooks: none seen. Agents: Claude agents as plugin entries; Codex agents as TOML. Update: host's plugin updater; the Codex package presumably by re-running (not stated in the lines read).

### 6. glebis/claude-skills (MIT) @ 6445d58

- Licence: MIT.
- Mechanism: README "Install": `claude plugin marketplace add glebis/claude-skills` and `claude plugin install tdd@glebis-skills` (one plugin per skill, each a marketplace entry with `source: ./<skill>`); `npx skills add glebis/claude-skills --skill tdd`; manual `cp -r <skill> ~/.claude/skills/`. Per-skill setup is in each SKILL.md; `BUNDLES.md` groups skills. Claude Code oriented; other hosts only through the skills CLI. No hooks or installer script; update and uninstall are not described.

### 7. chinmaypandya/noman (MIT) @ eb4fac9

- Licence: MIT.
- Mechanism: single skill, `curl -fsSL .../install.sh | bash` from the project root; about 47 lines; copies to `./.claude/skills/noman` (project scope only), replaces any older copy, touches nothing else; optional `NOMAN_REF`. Claude Code only; no host detection. Update: re-run. Uninstall: delete `.claude/skills/noman` by hand (README "Recruit him"). No hooks.

### 8. rshingleton/skills (MIT) @ 7197b06, v1.3.2

- Licence: MIT. A personal fork of mattpocock/skills (README line 3).
- Mechanism: `bash <(curl -fsSL .../scripts/skills.sh)` clones into `~/.local/share/ai-skills` and symlinks into both `~/.agents/skills` and `~/.claude/skills`; re-running pulls and prunes stale links; `CLEANUP_LEGACY=1` removes older skill names. Also `.claude-plugin/` manifests (Claude plugin described in `docs/AGENT-PLATFORMS.md` as for agents, hooks, MCP, not skill discovery), `opencode.json` (instructions), `.cursor/rules/`, a Copilot instructions file. `AGENTS.md` is the cross-host file. Its docs record per-host skill paths including Antigravity (`<project>/.agents/skills`, `~/.gemini/antigravity-cli/skills`, `~/.gemini/skills`) and say Copilot does not load SKILL.md (superseded: GitHub's current doc below does).
- Hooks/agents: none. Uninstall: no dedicated script found; prune on re-run only removes stale links.

### 9. multica-ai/andrej-karpathy-skills

- Licence: no licence file in the tree and the GitHub licence API returns null; `.claude-plugin/plugin.json` declares `"license": "MIT"` in its own manifest. SPDX id per file: none; per manifest claim: MIT. The README install commands name `forrestchang/andrej-karpathy-skills` (also licence null), while the repo checked is `multica-ai/...` (not a GitHub fork per the API). Treat licence as unresolved.
- Mechanism: Claude plugin (`/plugin marketplace add forrestchang/andrej-karpathy-skills`, `/plugin install andrej-karpathy-skills@karpathy-skills`), or `curl -o CLAUDE.md` per project; Cursor by copying a committed `.cursor/rules/*.mdc` (CURSOR.md); optional copy or symlink of the SKILL.md into `~/.cursor/skills`. CURSOR.md states Cursor does not read `.claude-plugin/` or `CLAUDE.md` by default. No hooks, update or uninstall steps. Last push 2026-04-20.

### 10. vercel-labs/skills, the `skills` CLI (MIT) @ 2e23a46, v1.10.1

- Licence: MIT.
- Mechanism: `npx skills add <source>` with `-a/--agent`, `-g/--global`, `--skill`, `-y`, `--copy` (default is a symlink to one canonical copy per interactive menu: "Symlink (Recommended)" or "Copy"). Also `check`, `update` (`--prune`), `remove`, `list`, `find`, `install --frozen-lockfile`, `sync`. Project installs write `skills-lock.json` (content hash, git commit); global lock is separate. Requires Node 22.20+ (README).
- Detection: "automatically detects which coding agents you have installed", else prompts (docs/agents.md).
- Hooks/agents/commands: skills only. Its compatibility table lists hooks as unsupported for Codex, Cursor, OpenCode and Copilot and supported for Claude Code, Cline, Kiro (this disagrees with caveman and ponytail, which write Codex hooks outside the skills CLI; the CLI table concerns skill frontmatter features, not host hook systems).
- Path table (docs/agents.md, project / global):

| Host | `--agent` | Project | Global |
|---|---|---|---|
| Claude Code | claude-code | `.claude/skills/` | `~/.claude/skills/` |
| Codex (with Cline, Pi, Warp, Zed and others) | codex | `.agents/skills/` | `~/.agents/skills/` |
| Gemini CLI | gemini-cli | `.agents/skills/` | `~/.gemini/skills/` |
| GitHub Copilot | github-copilot | `.agents/skills/` | `~/.copilot/skills/` |
| Cursor | cursor | `.agents/skills/` | `~/.cursor/skills/` |
| OpenCode | opencode | `.agents/skills/` | `~/.config/opencode/skills/` |
| Windsurf | windsurf | `.windsurf/skills/` | `~/.codeium/windsurf/skills/` |
| Amp, Replit, Universal | amp | `.agents/skills/` | `~/.config/agents/skills/` |
| Antigravity | antigravity | `.agents/skills/` | `~/.gemini/config/skills/` |

- Disagreement worth knowing: do-it's own probe (docs/reference/install-routes.md, "The CLI route, probed on macOS", skills CLI 1.9.0, 2026-11-16) observed `-a opencode -g` writing `~/.agents/skills`, not `~/.config/opencode/skills` as the 1.10.1 table says. Either the CLI changed between 1.9.0 and 1.10.1 or the table lags the behaviour; I did not re-run it.

### Official host docs (the only sources I treat as settling a path claim)

All fetched 2026-12-10. Hosts differ in whether they document a path I looked for; "silent" means the page text had no mention.

| Host | Project path | User path | Source |
|---|---|---|---|
| Codex | `.agents/skills` in every directory from the cwd up to the repo root | `$HOME/.agents/skills`; admin `/etc/codex/skills` | https://developers.openai.com/codex/skills ("Where to save skills"). The page never mentions `~/.codex/skills`. It says Codex follows symlinked skill folders. |
| GitHub Copilot | `.github/skills`, `.claude/skills`, `.agents/skills` | `~/.copilot/skills`, `~/.agents/skills` | https://docs.github.com/en/copilot/concepts/agents/about-agent-skills |
| Gemini CLI | `.gemini/skills/` or `.agents/skills/` (alias wins on a tie) | `~/.gemini/skills/` or `~/.agents/skills/` | https://geminicli.com/docs/cli/skills/ . Commands: `gemini skills install|uninstall`, `/skills link`. |
| Cursor | `.agents/skills/`, `.cursor/skills/` | `~/.agents/skills/`, `~/.cursor/skills/` | https://cursor.com/docs/context/skills . It also notes `~/.agents/skills/` is the one folder that both its Agents window and terminal UI read. |
| OpenCode | `.opencode/skills`, `.claude/skills`, `.agents/skills` (searches up to the filesystem root) | `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills` | https://opencode.ai/docs/skills/ |
| Windsurf | `.devin/skills/`; `.agents/skills/` and legacy `.windsurf/skills/` also read | `~/.config/devin/skills/`; `~/.agents/skills/` also read | https://docs.windsurf.com/windsurf/cascade/skills . This contradicts the skills CLI table (`.windsurf/skills`, `~/.codeium/windsurf/skills`); the doc page itself is the newer-looking primary source. |
| Amp | not verified | not verified | https://ampcode.com/manual returned no skills text to a plain fetch (likely script-rendered). Only the skills CLI table backs `.agents/skills` and `~/.config/agents/skills`. |

Official hooks and agents (relevant to what an installer can carry):

- Codex hooks: `hooks.json` at `/etc/codex/hooks.json`, `$CODEX_HOME/hooks.json` (default `~/.codex/hooks.json`) or a trusted project's `.codex/hooks.json`; enabled plugins can supply hooks through `hooks/hooks.json` in the plugin root (https://developers.openai.com/codex/hooks).
- Codex custom agents: TOML files under `~/.codex/agents/` or `.codex/agents/` (https://developers.openai.com/codex/subagents).
- Codex plugins: https://developers.openai.com/codex/plugins/build says to put `plugin.json` at the plugin root declaring the Agent Plugins schema, keeps `.codex-plugin/plugin.json` as a compatibility fallback, and lists marketplaces at `$REPO_ROOT/.agents/plugins/marketplace.json`, `~/.agents/plugins/marketplace.json` and a legacy `$REPO_ROOT/.claude-plugin/marketplace.json` (the sentence names the ChatGPT desktop app as the reader; whether `codex plugin marketplace add` also reads the legacy file is stated only by mattpocock/skills' ADR, not by this page). `codex plugin marketplace add owner/repo` appears on that page.

### Comparison: repo by host (what each repo documents; "-" means not documented)

| Repo | Claude Code | Codex | Copilot | Gemini CLI | OpenCode | Cursor | Windsurf | Amp | Other |
|---|---|---|---|---|---|---|---|---|---|
| mattpocock/skills | official plugin | plugin marketplace | plugin marketplace | `gemini skills install` | skills CLI | skills CLI | skills CLI | skills CLI | Devin, Pi via CLI |
| addyosmani/agent-skills | plugin + commands + hooks | plugin (`.codex-plugin`) | plugin (root `plugin.json`) | `gemini skills install` + TOML commands | copy to `~/.config/opencode/skills` or CLI | manual copy to `.cursor/skills` | paste into rules | - | Antigravity, Kiro, Command Code, Pi |
| ponytail | plugin | plugin + hooks | plugin | extension | npm plugin | hook script, or rules | rules file | `AGENTS.md` | about 12 more |
| caveman | plugin | installer: skills CLI + SessionStart hook | installer or skills CLI | extension | native plugin | installer: skills + hooks + agents | skills CLI | skills CLI | 30+ via CLI/installer |
| shinpr/claude-code-workflows | plugin (4 variants) | separate repo, npm installer | - | - | - | - | - | - | - |
| glebis/claude-skills | plugin per skill, or cp | CLI | CLI | CLI | CLI | CLI | CLI | CLI | via skills CLI only |
| noman | curl script, project scope | - | - | - | - | - | - | - | - |
| rshingleton/skills | symlinks + plugin manifest | symlinks to `~/.agents/skills` | instructions pointer | symlinks | symlinks | rules + symlinks | - | - | Antigravity |
| karpathy-skills | plugin, CLAUDE.md | - | - | - | - | rules file | - | - | - |
| skills CLI | claude-code | codex | github-copilot | gemini-cli | opencode | cursor | windsurf | amp | 80+ agents |

Rough tally across the eight skills repos (README claims): Claude plugin marketplace route in 6 (not noman, not rshingleton's primary); `npx skills add` in 5 (mattpocock, addy, ponytail, caveman, glebis); native Codex plugin in 3 (mattpocock, addy, ponytail); curl or bash script in 3 (caveman, noman, rshingleton); npm package in 2 (ponytail for OpenCode, shinpr's separate Codex repo).

## How do-it compares

Facts from /Users/shingler/prod/do-it at cf0eac9, version 0.3.9.

- Hosts supported: Claude Code and OpenCode by the managed install (`scripts/install.mjs:2`, `scripts/install.sh:2`); Claude Code through the plugin (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`); any skills CLI host as a reported, unmanaged route (`docs/reference/install-routes.md:22-26`). The README says the `~/.agents/skills` folder also serves Gemini CLI, Copilot and Antigravity (README "Install"; `install-routes.md:114-120`). Codex, Cursor, Windsurf and Amp are not named in `install.mjs`, `install-routes.md` or the README Install section (grep of "codex" finds nothing in the README, install-routes.md or `scripts/*.mjs`).
- Mechanisms: bootstrap pipe-to-bash (`scripts/install.sh:5`, pulls or clones to `~/.local/share/do-it` at `install.sh:37-55`, then `exec node install.mjs` at `:58`); plugin; skills CLI. No npm package, no Codex or Copilot marketplace manifest (`.claude-plugin/` only).
- Target paths: skills to `~/.claude/skills` and `~/.agents/skills`; role agents to `~/.claude/agents`; OpenCode commands and agents to `$XDG_CONFIG_HOME/opencode/{command,commands,agents}` (`scripts/install.mjs:74-78`). Copies by default, symlinks with `--link` (`install.mjs:17-20`, `place()` at `:87`).
- Detection: none for the file placement. It writes into every target directory whether or not the host exists (`install.mjs:74-78`). The only host probing is `opencode --version` to choose the OpenCode config form (`scripts/install-hooks.mjs:105-136`) and `hostBin` (`scripts/lib/host-bin.mjs`) for Windows shims. The hook step runs for both hosts unconditionally (`install.mjs:202`).
- Hooks: registered by absolute path from the checkout into `~/.claude/settings.json` and `~/.config/opencode/opencode.json` with `*.bak-do-it` backups (`install-hooks.mjs:5-9`; README Install). The plugin route carries hooks through `hooks/hooks.json` (`plugin.json` `hooks`). No Codex, Gemini or Cursor hook wiring. Agents: five Claude-format agents, plus generated OpenCode agents; no Codex TOML agents.
- Update: managed route re-run pulls with `git pull --ff-only` and re-copies changed entries (`install.sh:45`; README); plugin `/plugin marketplace update do-it`; CLI `npx skills@latest update`. Plugin version moves only with `plugin.json` (ADR 0020, `install-routes.md:108-112`).
- Uninstall: `--uninstall` removes only entries listed in `~/.claude/do-it/install.json` and de-registers hooks (`install.mjs:25-28`, `uninstall()` at `:321`). Cleaner than every repo above except caveman's journal approach, which is the same idea.
- Coexistence guard: a copy recorded in `~/.agents/.skill-lock.json` is treated as the CLI's and never touched, even with `--force` (`install.mjs:375-386`; README). None of the repos studied do this.
- Doctor: `scripts/doctor.mjs` reads back every planned entry (ok, missing, foreign, orphan, stale copy, edited copy), the ref footer, the plugin state through `claude plugin list --json`, and the CLI lock; it runs no fix. No peer repo ships a read-back check like it.
- Licence: do-it is MIT (`LICENSE`, `package.json`, `plugin.json`).

Where do-it diverges from common practice: (a) no Codex route though Codex reads exactly the folder do-it already fills, (b) no host detection (caveman, the skills CLI do it), (c) no native Codex/Copilot plugin manifest (three peers ship one), (d) a single pipe-to-bash route rather than `--only <host>` selection, (e) agents and hooks are carried only for Claude Code and OpenCode.

## Inferences

These are my readings, not source claims.

1. Codex needs no new file placement for skills. Codex's official doc reads `~/.agents/skills` and follows symlinks, and do-it already writes that folder (`install.mjs:74`). So skills reach Codex today. The gap is documentation and the doctor, not code. Evidence: Codex skills doc, `install-routes.md:114-120`. Contradicting note: shinpr's codex-workflows installs to `$CODEX_HOME/skills`, which the Codex page does not list; I would not copy that path.
2. Codex agents and hooks are a separate, optional decision. Codex custom agents are TOML (`~/.codex/agents/`) and hooks use `~/.codex/hooks.json` with user trust; do-it's five agents are Claude Markdown, and the OpenCode agents are already a generated variant (`AGENTS.md` layout section), so a third generated form would follow the same pattern. Caveman and ponytail show the cost: a trust step in `/hooks` and per-host event names. Peers that ship little (mattpocock, addy's skills core) simply omit hooks for Codex. Skipping is the lower-cost option consistent with "Hooks fail open" in AGENTS.md.
3. A Codex plugin route may be cheap. Codex's plugin doc names a legacy-compatible `.claude-plugin/marketplace.json` and mattpocock's ADR says Codex falls back to `.claude-plugin/` manifests. If that holds for `codex plugin marketplace add`, `codex plugin marketplace add rshingleton/do-it` could already work with the current manifests. This is unverified; test it on a Codex install before promising it. do-it's `plugin.json` also sets `skills` and `hooks` paths, and the hooks file uses Claude event names, so a Codex install might load hooks it cannot run (ponytail and addy deal with this by not wiring them or by gating).
4. Defer to the skills CLI for hosts do-it does not manage, but say so per host. Four of eight peers do exactly that (mattpocock, addy, glebis, caveman for most hosts). do-it already lists the route (`install-routes.md:26`); the missing piece is a per-host table (Codex, Cursor, Windsurf, Amp, Copilot, Gemini) naming the `-a` id and its global path, from the CLI's `docs/agents.md`.
5. Detection is worth a small version. Caveman's `command:<bin>` probes and the CLI's auto-detect show the common shape: check for the binary or the config dir, skip silently, print what was skipped. For do-it this would stop writing `~/.config/opencode/*` and `~/.claude/agents` on a machine that lacks that host. It conflicts with today's "one install serves four hosts" idea only if the shared `~/.agents/skills` write were made conditional; keep that write unconditional because five hosts read it.
6. Path drift argues for pointing at the shared folder rather than per-host folders. Windsurf's own doc now names `.devin/skills` first while the CLI table still names `.codeium/windsurf/skills`; the CLI's `-a opencode -g` result differs between do-it's 1.9.0 probe and the 1.10.1 table. `~/.agents/skills` is the one path every official doc above lists (Codex, Copilot, Gemini, Cursor, OpenCode, Windsurf). Writing it, and not per-host folders, is the stable choice; this supports the current design.
7. Do not copy Cursor hooks or rules logic. Cursor reads `~/.agents/skills` and `~/.cursor/skills` per its own doc, so skills already reach it; the peers that ship Cursor hooks or rules do it for always-on posture, which do-it carries through its own hooks and `it-core`, not through Cursor rules.
8. Small, cheap improvements with direct peer precedent: `--only <host>` and `--list` flags (caveman); a pinned release tag in the one-liner rather than `main` (caveman pins to a tag and checks hook hashes; do-it's one-liner follows `main`); a note that `claude plugin update` needs `name@marketplace` (caveman's INSTALL.md; do-it's own doctor already prints `do-it@do-it`).

## Open

- Amp's primary skills doc was not readable; `.agents/skills` and `~/.config/agents/skills` rest on the skills CLI table only.
- Whether `codex plugin marketplace add` reads `.claude-plugin/marketplace.json` is claimed by mattpocock's ADR (tested on Codex 0.161.0 per that ADR) and by a Codex doc sentence about the desktop app; no Codex doc sentence about the CLI. Not run by me.
- Whether Codex loads a plugin's `hooks/hooks.json` for a marketplace install (as opposed to "manually installed Codex desktop plugins only", per the plugin doc) is not settled for the CLI.
- Copilot's older claim in rshingleton/skills ("does not load SKILL.md") conflicts with GitHub's current doc; I trust the GitHub doc, dated by fetch only (no page date).
- The skills CLI's global path for `-a opencode` (1.9.0 observed vs 1.10.1 table) is unresolved without a re-run.
- Gemini: official doc covers `gemini skills install` and `.agents/skills`; whether Gemini extensions can carry do-it's hooks, agents or commands was not researched.
- Karpathy-skills licence: no licence file; manifest claim only.
- No source states how many users each route has, so "common practice" here means the eight repos plus the CLI, a small sample dominated by Claude-first projects.
