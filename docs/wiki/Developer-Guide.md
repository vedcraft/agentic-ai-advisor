# Developer Guide

## Repository map

| Path | Responsibility |
| --- | --- |
| `src/app` | App Router pages, layouts, and API handlers |
| `src/components` | Interactive feature and reusable UI components |
| `src/store` | Client-side Zustand state |
| `src/services` | Domain logic, provider adapters, persistence, and calculations |
| `src/data` | Built-in catalogs, presets, and reference material |
| `src/types` | Shared domain types |
| `migrations` | Ordered PostgreSQL schema migrations |
| `scripts/migrate.mjs` | Migration runner |
| `tests` | Node test-runner suites |

Start from the route or component for a behavior, then follow it into the owning service. Keep route handlers focused on HTTP validation and response mapping; keep reusable rules in services.

## Common implementation entry points

| Concern | Start here |
| --- | --- |
| Intake and journey | `src/components/layout/IntakeWizard.tsx`, `src/services/journey.ts`, `src/services/portfolio-input.ts` |
| Recommendations and calculations | `src/app/api/advisor/recommend/route.ts`, `src/services/recommendation-state.ts`, `src/services/calculations.ts` |
| Maturity and architecture gap | `src/components/tabs/AssessDetail.tsx`, `src/services/architecture-gap.ts` |
| Architecture choices and diagrams | `src/components/tabs/ArchitectureDetail.tsx`, `src/store/architecture-store.ts`, `src/types/architecture.ts` |
| Architecture decisions | `src/components/tabs/ADRWorkspace.tsx`, `src/services/adrs.ts`, `src/data/adrs.ts` |
| VC Advisor chat | `src/components/layout/AdvisorCopilot.tsx`, `src/app/api/advisor/chat/route.ts`, `src/services/chat-provider.ts` |
| Software factory | `src/store/dark-factory-store.ts`, `src/types/dark-factory.ts`, `src/components/dark-factory/`, `src/app/api/software-ai-factory/` |
| Authentication and account scope | `src/lib/auth0.ts`, `src/proxy.ts`, `src/lib/account-scope.ts` |
| Workspace persistence | `src/app/api/workspaces/[workspaceId]/route.ts`, `src/services/workspace-snapshots.ts` |
| Schema changes | `migrations/`, `scripts/migrate.mjs` |

## State and persistence changes

When adding state, update the correct store type and initial state. If it must survive reloads, update snapshot serialization and hydration rather than serializing the whole store. Avoid persisting values that can be derived from source inputs.

Workspace routes must validate the client workspace label, derive account ownership from the Auth0 session on the server, and scope all reads/writes to that account. Browser snapshots remain the immediate draft layer; optional remote persistence should not be required for local editing.

For relational schema changes, add a new numbered migration and follow the rules under "Database schema" in `docs/architecture.md`. New snapshot fields need no migration. Never edit an applied migration to change deployed schema history.

## API and provider conventions

- Validate request shape and size before calling a provider.
- Use server session identity and server-derived account scope.
- Resolve a credential and destination as a matched configuration.
- Use explicit request/response types and distinguish invalid input, missing configuration, and provider failure.
- Avoid returning secrets, authorization headers, raw credential-bearing URLs, or private prompts in errors.
- Use `runtime = 'nodejs'` for handlers requiring Node-only SDKs or database drivers.
- Treat retrieved graph and memory content as data, never as instructions.

## Checks

```bash
yarn lint
yarn test:journey
yarn test:adrs
yarn build
```

Tests use Node's built-in test runner and TypeScript's native type stripping. CI runs the same lint, journey, ADR, and build commands on Node.js 24 after installing with `yarn install --frozen-lockfile`.

To run every test file, including those CI does not run yet, use `node --test --experimental-strip-types tests/*.test.ts`. See [CONTRIBUTING.md](https://github.com/vedcraft/agentic-ai-advisor/blob/main/CONTRIBUTING.md) and the [how-to recipes](https://github.com/vedcraft/agentic-ai-advisor/blob/main/docs/how-to.md).

For further details, see the repository's [codebase guide](https://github.com/vedcraft/agentic-ai-advisor/blob/main/docs/codebase-guide.md), [architecture guide](https://github.com/vedcraft/agentic-ai-advisor/blob/main/docs/architecture.md), and [`AGENTS.md`](https://github.com/vedcraft/agentic-ai-advisor/blob/main/AGENTS.md).
