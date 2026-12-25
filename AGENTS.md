# Coding agent instructions

These instructions apply to the whole repository and are intended for any coding agent.

## Project overview

- This is a Next.js 16 App Router application using React 19, TypeScript, Tailwind CSS 4, and Zustand.
- Use Yarn Classic. The required Node.js version is 24.x.
- Keep changes focused on the requested task and follow the existing patterns in nearby files.
- Do not commit or push unless the user explicitly asks.

## Useful commands

```bash
yarn install --frozen-lockfile
yarn dev
yarn lint
yarn test:journey
yarn test:adrs
yarn build
```

Use the relevant checks for the files changed. Report checks that were not run and any known environment limitation. Do not add tests unless the user asks for tests or verification.

## Repository conventions

- Keep the existing `src/app`, `src/components`, `src/services`, `src/store`, and `src/types` boundaries. Prefer extending a nearby module over introducing a parallel abstraction.
- Preserve existing `src/components/dark-factory/`, `/dark-factory` route, and `/api/dark-factory` route names. Existing imports and integrations depend on these paths.
- Do not reintroduce the removed agent portfolio or industry-specific functionality, routes, components, database fields, migrations, or feature flags.
- Database changes belong in a new numbered SQL file under `migrations/`; keep `scripts/migrate.mjs` compatible with the migration naming and ordering convention. Never edit an already-applied migration to change deployed schema history.
- Keep credentials and machine-specific configuration out of source control. `.env.example` may contain variable names and blank or generic placeholder values only. Local `.env*` files, Auth0 MCP state, dependency directories, and build output must remain untracked.

## Authentication and configuration

- Authentication uses `@auth0/nextjs-auth0`. The shared SDK client is in `src/lib/auth0.ts`; request interception is handled by `src/proxy.ts`.
- Do not place tenant secrets, client secrets, API keys, or session secrets in source, tests, documentation, or workflow files. CI should use clearly fake values only when a build requires configuration.
- Keep Auth0 domain and callback behavior consistent with the SDK routes and deployment configuration. Never weaken route protection as a shortcut for local or CI builds.
- Read only the configuration needed for the task. Do not print or copy secret values into logs, reports, or generated files.

## Before finishing

- Review the diff for unrelated changes, accidental credentials, generated files, and stale references.
- Summarize the files changed and the checks run. Do not claim a check passed unless it completed successfully.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
