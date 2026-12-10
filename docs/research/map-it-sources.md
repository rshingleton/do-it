# map-it: what similar tools do, and what to take

Checked 2026-12-10. Question: what can `map-it` (and the session code map in
`hooks/lib/codemap.mjs`) borrow from other codebase-mapping tools to make a
repo, or a set of microservices, easier to understand, without adding
runtime dependencies or a second pipeline.

## Where map-it stands

- Before this change, `skills/map-it/SKILL.md` (92 lines) and `LAYOUT.md`
  (34): one scout pass,
  then Markdown tables under `docs/reference/` (README, overview, module map,
  entry points, domains, test landscape; data flow, external systems, build
  and deploy when they apply). `--chat` gives the same thing without files.
  Area runs also write the area's `CONTEXT.md` and its context-map row.
- Drift check: `CONTEXT.md` files missing from the map, map rows whose file
  is gone. Staleness is only the index date.
- `hooks/lib/codemap.mjs` puts up to 1,500 chars into every session and
  subagent start: the context map, else `module-map.md`, else a
  `git ls-files` directory summary.
- Strong points to keep: facts only (judgement goes to `sweep-it`, design to
  `deepen-it`), `*(unverified)*` marking, a path for every module, no
  dependencies.
- Gaps: nothing ranks which files matter most; nothing says when the map
  stopped matching the code beyond a date; no suggested reading order; one
  repo, many services is covered only by a "when non-trivial" `data-flow.md`.

## Sources

| Source | Licence | What it is |
|--------|---------|------------|
| [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | MIT | Plugin that builds a JSON knowledge graph (`.ua/knowledge-graph.json`) with 12 agents, tree-sitter scripts and a web dashboard |
| [JordanCoin/codemap](https://github.com/JordanCoin/codemap) | MIT | Go CLI plus hooks and MCP server: tree with hub files, import graph, blast radius |
| [IBM/ai-assisted-modernization `skills-microservices-architect`](https://github.com/IBM/ai-assisted-modernization/blob/main/skills/skills-microservices-architect/SKILL.md) | Apache-2.0 | Monolith-to-microservices skill over a Neo4j discovery graph |
| [Reddit: 2 free skills for old Spring apps](https://www.reddit.com/r/GithubCopilot/comments/1yexwgm/i_built_2_free_ai_skills_that_make_old_spring/) | n/a | Not read: reddit.com refuses the fetcher. Paste the post or the repo URL to include it |

### Understand-Anything

- Splits deterministic from semantic: scripts enumerate files, imports and
  symbols; LLM agents only write summaries, layers and tours.
- Stores the commit hash in `meta.json`; the next run diffs from it and
  re-analyses only changed files (skip, partial, architecture or full
  update).
- `tour-builder`: an ordered walk through the code for onboarding.
  `/understand-onboard`, `/understand-explain <file>`, `/understand-diff`.
- Layers (API, service, data, UI, utility) and named groups of files.
- Entry points found by name pattern (`src/index.ts`, `main.py`,
  `manage.py`, `cmd/*/main.go`, `src/main.rs`, `Program.cs`, ...).
- Non-code files as first-class: OpenAPI endpoints, compose services,
  Dockerfile stages, CI steps, Terraform resources, SQL/Prisma schemas.
- Treats README and manifest text as untrusted project data.
- Cost: Node 22, pnpm, Python, tree-sitter, a heavy LLM first run.

### codemap

- **Hubs:** files imported by 3+ non-test files, starred in the tree with
  the importer count; listed top 10.
- **Coverage contract:** each dependency answer is `complete`, `partial` or
  `unavailable`, so "nothing imports this" and "could not tell" never look
  the same.
- Per-ecosystem import resolution (go.mod, cargo metadata, package.json
  exports, tsconfig paths) via ast-grep.
- Blast radius for a diff (diff, deps, importers in one bundle); pre-edit
  hook warns when the file is a hub.
- Session start fitted to a byte budget by dropping tree depth; a smaller
  orientation for subagents.
- Cost: Go binary plus ast-grep.

### IBM microservices architect

- Evidence first: "Never make architectural decisions without graph
  evidence."
- Facts it gathers that map-it could gather without a graph: which service
  owns which tables; tables read or written by more than one service;
  API-to-table paths; external integrations; transaction boundaries (one
  method writing 2+ tables); shared util classes with 5+ consumers.
- Context-map relationships: upstream/downstream, shared kernel,
  anti-corruption layer, published language.
- Outputs: service catalog (CSV), data-ownership matrix (READ/WRITE per
  service per table), bounded-context diagram (Mermaid or PlantUML), a page
  per service, a strangler-fig migration roadmap.
- Most of it is design (service boundaries, extraction order). That is not
  map-it's job.
- Cost: Neo4j, MinIO, their MCP servers, an earlier discovery skill.

## Recommendations

Ranked by value over weight. All are `idea-only`; none needs a dependency.

| # | Change | Where | Size | Take? |
|---|--------|-------|------|-------|
| 1 | **Mapped at a commit.** Index records `<date> at <short sha>`. A refresh runs `git diff --name-only <sha>..HEAD`, maps changed paths to module rows and refreshes only those areas; `--chat` and the drift check report "N commits and these areas changed since the map". | SKILL.md §1 and Drift, LAYOUT.md index | ~8 lines | Yes |
| 2 | **Services page** for a repo with more than one deployable (several manifests, Dockerfiles, compose services or `services/*`): `services.md`, one row per service with path, runs as, exposes (APIs, topics), calls (sync), publishes / consumes (async), owns data. Plus a **data ownership** table: store (table, topic, bucket) → writers, readers. Two writers is stated as a fact; judging it is `sweep-it`'s. | LAYOUT.md page row and row shapes; SKILL.md §2 find list | ~15 lines | Yes |
| 3 | **Reading order.** 5 to 8 files in order with one line each ("start here, then..."), in `README.md` and in `--chat`. Replaces the vague "where to start reading". | LAYOUT.md README row, SKILL.md `--chat` | ~4 lines | Yes |
| 4 | **Hubs** in `module-map.md`: the 10 files most imported by non-test code, with counts, found by the scout's search. Each count says how it was found and is marked `*(partial)*` when imports are dynamic or aliased (codemap's coverage idea, folded into our `*(unverified)*` rule). | LAYOUT.md, SKILL.md §2 | ~6 lines | Yes |
| 5 | **Edges table plus a host-aware diagram.** Every edge lives in a table (From, To, How: call, import, event, shared store); a diagram only draws it. Format from `git remote get-url origin`: GitHub, GitLab or Azure DevOps get a Mermaid block; Bitbucket or an unknown host gets a plain-text box diagram, only up to ~10 nodes; larger graphs get the table alone. No image files. Bitbucket Cloud renders Mermaid only through Marketplace apps, and Data Center not at all (its documented route is PlantUML with a separate server), so a Mermaid block there shows as code text. | LAYOUT.md, SKILL.md §3 | ~6 lines | Yes |
| 6 | **Entry-point name patterns** as a scout checklist (the list above, plus Spring `@SpringBootApplication`, `Main` classes, cron/job config), and non-code sources of facts: OpenAPI, compose, Dockerfiles, CI, IaC, migrations. | SKILL.md §2 | ~4 lines | Yes |
| 7 | Stale-map notice in the session code map: when `module-map.md` is used, append "mapped at <sha>, N commits ago" when N is large. One bounded `git rev-list --count`. | `hooks/lib/codemap.mjs` + test | ~15 lines code | Maybe, after 1 |
| 8 | Hub warning before an edit (codemap's PreToolUse). | hooks | Medium | No: needs an import graph per edit; review-it already reads "Used by" |
| 9 | Blast radius of a diff. | review-it | Medium | No for map-it; a possible `review-it` input from the module map's "Used by" column, worth a `log-it` item |
| 10 | JSON graph, dashboard, tree-sitter or ast-grep parsing, MCP server. | n/a | Large | No: runtime dependencies, a second source of truth beside `docs/reference/` |
| 11 | Decomposition proposals, migration roadmap, spec-review rules per service. | n/a | Large | No: design and planning, owned by `deepen-it` and `roadmap-it` |
| 12 | **Related repos, only on a definitive reference.** A sibling repo joins the map only when the user names its path, or this repo points at a local checkout without guessing: `.gitmodules`; a manifest path (`file:../x`, go.mod `replace => ../x`, Maven `<module>../x`, Gradle `includeBuild`, compose `build: ../x`); a `Repo:` path in a link-it contract for this repo; a context-map row outside the repo. A hostname, image name, client library or remote URL with no local checkout is not one: it goes in `external-systems.md` as "repo not located", for the user to give a path. Sibling repos are read only, mapped at service level (one row per service in `services.md` with a Repo column, connections in the edges table), never cloned, never written to; their own `docs/reference/` is linked when it exists rather than re-mapped. | SKILL.md §1 and Modes, LAYOUT.md | ~10 lines | Yes (user decision 2026-12-10) |

Taking 1 to 6 and 12 adds roughly 50 lines across `SKILL.md` and
`LAYOUT.md`; if `SKILL.md` passes its line budget, the service and
related-repo rules move to a sibling `SERVICES.md`.

As built, after review: the services row keeps only what a service is and
exposes; calls go in the Edges table and store writers and readers in the
ownership table, each fact in one place. A sibling repo is named in the
request, not with a flag. The `Mapped:` line keeps one entry per scope, and
only a `(whole repo)` entry is the base a refresh diffs from. D3's rules go
under a `### Seam rules` subsection, last in Design notes, which map-it never
edits and review-it reads as binding. They keep map-it facts-only and keep
`docs/reference/` the one source.

## For deepen-it

The IBM skill splits monoliths into services; deepen-it deepens modules. The
process does not transfer, but several of its evidence checks are friction
signals at any scale, and deepen-it today finds candidates from churn and
the reviewer's reading alone, with no rule behind its strength badge.

| # | Change | Where | Size | Take? |
|---|--------|-------|------|-------|
| D1 | **Three more friction prompts** for the explore pass: one operation writes stores that different modules own (IBM's transaction-boundary and cross-context checks); two modules write the same table, topic or file (shared-table check; reads map-it's data ownership table when it exists); the same rule (validate, calculate, convert, format) written in 3+ places (duplicate business-logic check). | SKILL.md §2 | ~4 lines | Yes |
| D2 | **Evidence behind the strength badge.** Signals: churn hot spot, duplicate count 3+, 5+ callers or 3+ calling modules, writes across a seam, fails the deletion test. `Strong` needs two independent signals, `Worth exploring` one, `Speculative` none (reasoning only). Each card names its signals. Adapted from the IBM shared-service rule (extract only when 3 of 6 criteria hold) and its "no decision without evidence" rule. | SKILL.md §3, HTML-REPORT.md | ~4 lines | Yes |
| D3 | **Record the settled seam as rules that can be checked.** When step 4 settles, write its invariants to the area's `CONTEXT.md` Design notes, one line each with the failure it prevents ("only `orders/` writes the orders table; a second writer brings back the coupling just removed"). review-it's Standards axis and sweep-it then catch regressions. From the IBM per-service review rules (Must be true / Failure / Why), cut down to one line each. | SKILL.md §4 | ~3 lines | Yes |
| D4 | **Services are modules too.** Allow a service or a set of services as the area: a service is a module, its API is the interface, and a network call is a seam. Chatty call chains and services that always change or deploy together count as friction (IBM's chatty-service and distributed-monolith anti-patterns, in design-it's terms). | SKILL.md §1 to §2 | ~3 lines | Yes, with map-it 2 and 12 |
| D5 | Strangler-fig ordering (lowest coupling first, rollback per step) for a large deepening. | roadmap-it | n/a | No: roadmap-it already phases work; note it only if a real run needs it |
| D6 | Service catalog CSV, a page per service, a migration roadmap document, Neo4j/MinIO, Cypher queries, tech-agnostic specs. | n/a | Large | No: tooling and planning artifacts deepen-it does not own |

Ideas only; the IBM repo is Apache-2.0 and needs one `idea-only` row in
`docs/SOURCES.md` covering both map-it and deepen-it.

## Before building

- Add the three MIT/Apache rows to `docs/SOURCES.md` and the README Credits
  as `idea-only` (licences read from the GitHub licence API on 2026-12-10).
- Routing eval: no new skill, so no new prompts are required; a positive
  prompt for "map how these services talk to each other" would guard 2.
- Check `npm run check`'s line budget for `SKILL.md` after the edit.
