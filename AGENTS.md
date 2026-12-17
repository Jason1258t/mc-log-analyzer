# mc-log-analyzer — agent notes

This repository is the destination for the independent package `@jason1258t/mc-log-analyzer`.

## Workflow

- Preparation: [#887](https://tfc-plans-fd2c.web.app/dev?task=887); publication: [#888](https://tfc-plans-fd2c.web.app/dev?task=888); consumer integration: [#889](https://tfc-plans-fd2c.web.app/dev?task=889).
- Work in an isolated branch/worktree. The main checkout stays on main. Keep code, documentation and package metadata consistent.
- Bootstrap is not publication. Keep `private: true` until the implementation, build, exports, tarball contents and publication prerequisites are verified. Do not create placeholder npm releases.
- Use MIT for our own code. Preserve third-party licenses and notices, and verify provenance before release. Do not distribute game/mod assets.
- This package must install and build from its own repository; no required TFC checkout, sibling source directory, Firebase instance or undeclared workspace dependency.
- Each implementation has one canonical source. Consumer changes belong to their own repositories and follow the package release.
- Agent documentation is English. User-facing replies, project descriptions, comments, commit messages and reports are Russian.
- Version and publish this package independently. GitHub/npm publication and credentials are handled by the dedicated publication task.

## Structure

- `src/` — library core: log/crash/stack parsing, heuristics, masking, optional JVM/class index integration.
- `cli/mcp-format.mjs` — optional Russian MCP-formatting layer (separate from the core).
- `scripts/build.mjs` — build step producing `dist/`.
- `dist/` — built output (gitignored, produced by `npm run build`).
- `fixtures/` — anonymized log/crash/gz fixtures for acceptance checks (not published).
