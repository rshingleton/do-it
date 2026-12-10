# Services and related repos

For a repo with more than one deployable, and for sibling repos the map
reaches. Facts only: two writers to one store is written down, not judged
(that is `sweep-it`'s), and service boundaries are never proposed (that is
`deepen-it`'s).

## When a repo has services

Any of: more than one Dockerfile or compose service, a `services/` or
`apps/` folder whose children have their own manifests, more than one
deployable entry point (two `main`s each with its own pipeline or image).

## services.md

One row per service, then the data ownership table. Each fact has one home:
what a service is and exposes, here; who writes and reads each store, the
ownership table; direct calls, the Edges table of `module-map.md`, whose
event and shared-store rows are drawn from the ownership table
([LAYOUT.md](LAYOUT.md)).

```markdown
| Service | Repo | Path | Runs as | Exposes |
|---------|------|------|---------|---------|
| Checkout | this | `services/checkout/` | container `checkout` | HTTP `/orders` |
| Fulfilment | `../fulfilment` | `/` | container, cron `0 * * * *` | none |
```

**Data ownership:** one row per store (table, topic, queue, bucket, shared
file), from writes and reads found in the code, migrations and config. A
store with one writer is owned by it; more than one writer is listed as is.

```markdown
| Store | Kind | Writers | Readers |
|-------|------|---------|---------|
| `orders` | table | Checkout | Fulfilment, Reporting |
| `OrderPaid` | topic | Checkout | Fulfilment |
```

## Related repos

A sibling repo joins the map only on a definitive reference:

- the user named its path ("map this with `../fulfilment`");
- `.gitmodules`;
- a local path in a manifest: `file:../x` in `package.json`, `replace => ../x`
  in `go.mod`, `<module>../x</module>` in a Maven pom, `includeBuild` in
  Gradle settings, `build: ../x` in a compose file;
- the other side's `Repo:` path in a link-it contract for this repo. The
  contracts sit in the directory [link-it](../link-it/SKILL.md) §3 names, as
  `<a>--<b>.md`; list it for files with this repo's directory name as `<a>`
  or `<b>`. Skip a file whose name has `--` more than once (link-it refuses
  those names); an unfilled `<path>` is not one;
- a `CONTEXT-MAP.md` row whose Location is outside this repo.

The path must exist locally and be a git repo. Not definitive, so never
followed: a hostname, an image name, a client library, a remote URL with no
local checkout, a name that only looks alike. Each of those goes in
`external-systems.md` as "repo not located", for the user to give a path.

In a sibling repo:

- read only: never clone, fetch, pull, check out or write there;
- map at service level only: its `services.md` rows, entry points, what it
  exposes and calls, its stores;
- link its own `docs/reference/` when it has one instead of re-mapping it;
- name the reference that brought it in, on one line after the data
  ownership table: `Related repos: ../fulfilment (go.mod replace)`.
