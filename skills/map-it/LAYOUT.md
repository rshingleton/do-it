# docs/reference/ layout

Precise, navigable, grepable: faster than searching the code, never a
substitute for it. Each page answers what lives here, where its boundaries
are, and how data moves through it. Tables and maps over prose; present
tense; a path for every module named.

## Pages

| Page | Required | Contents |
|------|----------|----------|
| `README.md` | yes | Index of pages, the `Mapped:` line, scope mapped, **Reading order**, how to run build/test/lint |
| `overview.md` | yes | What the system is for, its major parts, how it is deployed (if inferable), the diagram |
| `module-map.md` | yes | Module table, then **Hubs**, then **Edges** |
| `entry-points.md` | yes | Routes, CLIs, jobs, workers, public APIs, with paths |
| `domains.md` | yes | Domain areas → code locations, a link to each area's `CONTEXT.md`, **Term gaps** |
| `test-landscape.md` | yes | Test kinds, where they live, how to run them, what each covers (facts only) |
| `services.md` | more than one deployable, or a related repo | Per [SERVICES.md](SERVICES.md) |
| `data-flow.md` | when non-trivial | Persistence, queues, cross-service calls |
| `external-systems.md` | when present | Third-party services and the config that points at them (names, never values); repos not located |
| `build-and-deploy.md` | when non-obvious | Pipelines, environments, release steps |

## Index

The `Mapped:` line holds one entry per scope, each the date, the short sha
of `HEAD` when it was written, and the scope:

`Mapped: 2026-10-01 at 9f8e7d6 (whole repo); 2026-10-19 at 1a2b3c4 (src/auth/)`

- **Scopes.** Only a run that mapped or refreshed every area writes
  `(whole repo)`. A huge repo mapped at the top level only writes
  `(top level)`; an area run writes `(<area path>)`. A new entry replaces the
  older one for the same scope.
- **Base.** The `(whole repo)` entry's sha. There is none when that entry is
  missing (an older date-only index, a map of areas or the top level only)
  or its sha has left history after a rebase or squash
  (`git cat-file -e <sha>^{commit}` fails).
- **Changed paths.** With a base: `git diff --name-only <base>..HEAD` plus
  `git status --porcelain` (uncommitted work counts). Each path refreshes the
  area that holds it ([CONTEXT-FORMAT.md](../name-it/CONTEXT-FORMAT.md),
  "The area for a path"); a path in no area, such as a root `README.md` or
  manifest, refreshes the top-level pages (`overview.md`, `module-map.md`,
  `entry-points.md`, `build-and-deploy.md`).
- **Moving the base.** A `/map-it` run that refreshed every changed path
  moves `(whole repo)` to the current `HEAD` and drops the area entries older
  than it. A run that skipped any keeps the old base.
- **No base.** `/map-it` maps the whole repo and writes `(whole repo)`. An
  area run maps its area and writes only its own entry.

**Reading order:** 5 to 8 files, in the order a newcomer should open them,
one line each on what that file shows ("`src/server.ts`: wires every route;
start here").

## module-map.md

The module table comes first and stays one table: the session code map
reads only the first table of this page.

```markdown
| Module | Path | Responsibility | Depends on | Used by |
|--------|------|----------------|------------|---------|
| Order intake | `src/orders/` | Validates and stores incoming orders | Pricing, Inventory | API routes, import job |
```

**Hubs:** the up to 10 files imported by the most non-test files, counted
by searching for import lines that name them. A count from a search that
misses dynamic loading, path aliases or reflection is marked `*(partial)*`.

```markdown
| File | Importers | How counted |
|------|-----------|-------------|
| `src/db/client.ts` | 23 | import search *(partial: tsconfig paths)* |
```

**Edges:** every connection the diagram draws, and any it leaves out.

```markdown
| From | To | How |
|------|----|-----|
| Order intake | Pricing | call |
| Order intake | Fulfilment | event `OrderPaid` |
```

How is one of: call, import, HTTP `<route>`, event `<name>`, shared store
`<name>`. With services, event and shared-store rows are drawn from the data
ownership table in `services.md` (writer to reader), where those facts are
kept; when a store's row changes, only that store's Edges rows are rewritten.

## Entry points

Find them by role, then confirm in the code: `main` files (`main.py`,
`src/main.rs`, `cmd/*/main.go`, `Program.cs`, a `Main` class or
`@SpringBootApplication`), `src/index.*` and the `bin`/`main` fields of a
manifest, `manage.py`, `config.ru`, route registrations, scheduled jobs (cron
config, `@Scheduled`), queue consumers. Non-code files are sources of fact
too: OpenAPI and proto files, compose files, Dockerfiles, CI pipelines,
infrastructure code, database migrations.

## Diagram

The Edges table is the source; the diagram only draws it and adds nothing.
Pick the form from `git remote get-url origin`:

- `github.com`, `gitlab`, `dev.azure.com` or `visualstudio.com`: a Mermaid
  `flowchart` block, at most 15 nodes.
- Anything else (Bitbucket, no remote, an unknown host): a plain-text box
  diagram in a `text` block, only at 10 nodes or fewer.
- Too many nodes for either: no diagram; the Edges table stands alone.

Never an image file.

## Area refresh

`/map-it <area>` updates only the rows and sections for that area, the
area's `CONTEXT.md` and map row. It sets that area's entry in the index's
`Mapped:` line and leaves `(whole repo)`, the base, as it is.
