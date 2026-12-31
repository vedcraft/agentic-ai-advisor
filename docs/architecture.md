# Architecture

This document describes the main runtime paths and the boundaries between UI, application state, integrations, and persistence.

## Runtime map

```text
src/app                  Routes, layouts, and HTTP handlers
src/components           Interactive pages and reusable UI
src/store                Client state for advisor, architecture, factory, and settings
src/services             Calculations, provider adapters, persistence, and domain logic
src/data                 Built-in catalogs, presets, and reference material
src/types                Shared domain types
migrations               Ordered PostgreSQL schema changes
tests                    Node test runner suites for domain behavior
```

The app uses the Next.js App Router. `src/app/layout.tsx` reads the Auth0 session, sets the account identity used by browser storage, and renders the shared signed-in header. `src/proxy.ts` handles Auth0 SDK request integration and protects application routes. Route handlers live under `src/app/api` and should validate request input, return bounded error responses, and avoid logging credentials or user content.

```mermaid
flowchart TB
  Browser[Browser]
  Proxy[src/proxy.ts<br/>Auth0 request handling]
  RootLayout[src/app/layout.tsx<br/>Session and shared header]
  Dashboard["/dashboard"]
  Workspace["/workspace"]
  Advisor[AdvisorShell and GuidedJourney]
  Factory["/software-ai-factory"]
  Platform["/agent-platform"]
  API[Route handlers<br/>src/app/api]
  Services[Domain and provider services<br/>src/services]
  Stores[Zustand stores<br/>src/store]
  BrowserData[(Account-scoped browser storage)]
  Database[(Optional PostgreSQL / Neon)]
  Providers[AI, graph, research,<br/>memory, observability services]

  Browser --> Proxy --> RootLayout
  RootLayout --> Dashboard
  RootLayout --> Workspace
  RootLayout --> Factory
  RootLayout --> Platform
  Workspace --> Advisor
  Advisor <--> Stores
  Factory <--> Stores
  Advisor --> BrowserData
  Factory --> BrowserData
  Advisor --> API
  Factory --> API
  API --> Services
  Services --> Database
  Services --> Providers
```

`src/app` owns route composition. Feature components own interaction and presentation. Stores hold client state. Services own calculations and integration behavior so route handlers and UI components do not each implement provider protocols.

## Advisor request flow

The dashboard links to the workspace. `AdvisorShell` chooses the guided journey or tabbed advisor experience. Zustand stores hold editable state. Components call pure domain services for calculations and call API routes for operations that need server credentials or external services.

Typical recommendation flow:

1. The intake UI gathers organization context and planning assumptions.
2. `src/services/portfolio-input.ts` and `src/services/recommendation-state.ts` normalize inputs and state transitions.
3. `/api/advisor/recommend` validates and generates tailored recommendations when an AI provider is configured.
4. `src/services/calculations.ts` derives portfolio metrics from the selected use cases and assumptions.
5. Workspace persistence stores drafts locally and can sync snapshots through `/api/workspaces/[workspaceId]`.

The reference catalog and deterministic calculations work without provider credentials. AI-backed operations report unavailable configuration through API responses and UI state.

```mermaid
sequenceDiagram
  actor User
  participant UI as IntakeWizard / AdvisorCopilot
  participant State as Zustand stores
  participant Route as Next.js API route
  participant Service as Domain service
  participant Provider as Configured provider
  User->>UI: Enter assumptions or ask a question
  UI->>State: Update local workspace state
  UI->>Route: Send bounded request and optional session credentials
  Route->>Service: Validate and normalize input
  Service->>Provider: Call configured endpoint with matching credential
  Provider-->>Service: Result and usage metadata
  Service-->>Route: Domain result
  Route-->>UI: JSON response
  UI->>State: Store result and trace summary
```

The details differ by route. Recommendation generation is implemented in `src/app/api/advisor/recommend/route.ts`; the conversational agent is in `src/app/api/advisor/chat/route.ts`. Both should resolve provider settings close to the outbound call. Do not trust a browser-provided `scope`, `owner`, or authenticated subject.

### Prompts

`src/services/prompts.ts` holds the default template and placeholders of every prompt the app sends to a language model. Users can edit them in Settings. The defaults are the system prompts and only change with a deploy. An edit is a row in `user_prompts` for that user, so other and new users keep the defaults.

`src/services/saved-prompts.ts` reads those rows through the Next.js data cache, under one tag per user. The first read happens when the app opens (`/api/advisor/provider-config`). Saving in Settings (`PUT /api/advisor/prompts`) writes the database and then expires the tag, so the next request reads the new text. When self-hosting several instances without a shared Next.js cache, another instance can keep the old text for up to a minute. Model routes load prompts by the signed-in session, never from the request body, and use the defaults if the database cannot be read.

The browser and the server run the same check, `promptProblems`. A template with an unknown, missing, repeated or malformed placeholder cannot be saved, and one already stored is ignored in favor of the default, for example after a deploy changes the placeholders. Text the code depends on, such as the JSON contract and the safety and approval rules, is supplied through required placeholders, so an edit cannot remove it. Demo accounts always use the defaults. Decision-model criteria and tool descriptions stay in code because they are tied to typed results.

## Authentication and account scoping

Auth0 is configured through `src/lib/auth0.ts` and `src/proxy.ts`. The SDK provides `/auth/login`, `/auth/logout`, and `/auth/callback`. The callback and logout URLs must match the app URL configured in the Auth0 application.

Server-side account identity comes from the Auth0 session through `src/lib/account-scope.ts`. It derives stable, separate identifiers for an account and that account's resources. Workspace API handlers use these identifiers so a client-provided workspace ID cannot select another account's database rows. Mem0 scopes are derived on the server as well.

Browser data keys use `src/lib/account-storage.ts`, which prefixes keys with the account subject placed on the document by the server layout. Do not use origin-wide workspace prefixes for account data. Theme preference is not account data and can remain browser-wide.

```mermaid
flowchart LR
  Auth0[Auth0 session subject]
  Layout[Server layout]
  DOM[html data-account]
  BrowserKey[accountStorageKey]
  ClientId[Client workspace UUID]
  Scope[accountScope]
  ResourceId[Derived account and resource IDs]
  Rows[(Workspace and chat rows)]
  Memory[(Mem0 user_id)]

  Auth0 --> Layout --> DOM --> BrowserKey
  Auth0 --> Scope
  ClientId --> Scope
  Scope --> ResourceId --> Rows
  Scope --> Memory
```

The browser workspace UUID is an untrusted resource label. The server combines it with the Auth0 subject and resource kind to derive the database identity. This makes the same client UUID resolve to different database rows for different accounts. Each row is keyed by the account-derived workspace ID and also stores the account owner ID. Legacy records created without an Auth0 subject are not assigned to a user based on a client-supplied ID.

## State and persistence

The stores are independent client-side domains:

- `advisor-store.ts` contains intake, use case, maturity, planning, and journey state.
- `architecture-store.ts` contains architecture selections.
- `dark-factory-store.ts` contains software factory workflow state.
- `model-settings-store.ts` contains provider selection, session-only integration overrides and the user's edited prompts.

`WorkspacePersistence` saves advisor and architecture drafts locally immediately, then debounces optional remote writes. `DarkFactoryPersistence` handles factory state. `AdvisorCopilot` and `DarkFactoryCopilot` persist conversation history. Browser writes must continue to work when remote storage is unavailable.

The numbered SQL migrations define the PostgreSQL schema. `scripts/migrate.mjs` applies unapplied files in numeric order. Neon is reached with its serverless driver and any other PostgreSQL server with `pg`; `src/lib/sql.ts` makes the same choice for the app. Runtime request handlers must not create or alter schema. A schema change gets a new migration file. Do not edit migrations that may already have been applied.

### Database schema

| Group | Tables | Purpose |
| --- | --- | --- |
| Identity | `users` | One row per account, keyed by an ID derived from the Auth0 subject |
| Workspaces | `workspaces`, `workspace_conversations`, `workspace_events` | Current workspace document, its chat, and an append-only history of AI runs and journey steps |
| Account records | `terms_acceptances`, `data_deletion_requests`, `user_memory_scopes`, `user_api_keys`, `user_prompts` | Consent, deletion log, memory identities, encrypted keys, and edited prompts |
| Tooling | `schema_migrations` | Applied migration versions |

Migration `0008` copies data into the workspace tables, and `0009` drops the tables it replaced.

```mermaid
erDiagram
  users ||--o{ workspaces : owns
  users ||--o{ workspace_conversations : owns
  workspaces ||--o{ workspace_events : records
```

Account records have no foreign key to `users`: some must outlive the account's data, and others can be written before its `users` row exists.

Rules for changing the schema:

1. **Store workspace content once.** The snapshot in `workspaces.snapshot` is the only copy. A new field in the store needs no migration. Do not copy parts of it into other tables.
2. **Add a column when SQL needs it.** To filter, sort, or join on a snapshot field, add a generated column or an expression index. Add a table only for data with its own lifecycle, such as a workspace shared by several users.
3. **Separate products by `kind`, not by table.** To add one, extend the `kind` check constraints.
4. **Put history in `workspace_events`.** Use a new `event_type` rather than a new table.
5. **Give user content an owner.** Reference `users` with `ON DELETE CASCADE`, so account deletion reaches it, and index the foreign key.
6. **Use plain types.** Use `text` with a `CHECK` rather than an enum, `timestamptz` for times, and `jsonb` for documents.

`src/services/workspace-snapshots.ts` contains all workspace and conversation queries.

```mermaid
sequenceDiagram
  participant Store as Zustand store
  participant Local as Account-scoped localStorage
  participant Persistence as WorkspacePersistence
  participant Route as /api/workspaces/[workspaceId]
  participant Snapshot as workspaces table
  participant Events as workspace_events table

  Store->>Persistence: State subscription fires
  Persistence->>Local: Save draft immediately and mark pending
  Persistence->>Persistence: Debounce network synchronization
  Persistence->>Route: GET snapshot during hydration
  Route->>Snapshot: Read account-derived snapshot ID
  Snapshot-->>Route: JSON snapshot or not found
  Route-->>Persistence: Remote snapshot
  Persistence->>Store: Hydrate remote state when available
  Persistence->>Route: PUT pending local snapshot
  Route->>Snapshot: Upsert owner-scoped snapshot
  Route->>Events: Append step or AI run, in the same transaction
  Route-->>Persistence: Save result
```

Local storage is the immediate draft layer and supports use without a database. Remote persistence is optional. A failed remote save leaves a pending marker beside the account-scoped local snapshot so the client can retry on a later visit. The server reads Auth0 identity for every workspace request. API request parameters select the kind of experience, not the account owner.

Migration files are applied in lexicographic order by four-digit version. `scripts/migrate.mjs` creates a migration ledger, skips applied versions, and executes each pending SQL file in a transaction. The migration runner requires a PostgreSQL `DATABASE_URL` and uses `DATABASE_URL_UNPOOLED` instead when it is set. It redacts the database URL and password from reported errors.

## External integrations

Provider selection and public status are centralized in `src/services/provider-config.ts`. Request-specific credential parsing is in `src/services/request-ai-keys.ts` and `src/services/session-ai-keys.ts`.

- `chat-provider.ts` resolves chat model, destination, and request headers.
- `decision-model.ts` configures Jev or Microsoft Decision-1.
- `enterprise-context-graph.ts` connects to Graphify MCP, Neo4j, or FalkorDB.
- `advisor-memory.ts` scopes retrieval and writes through Mem0.
- `organization-research.ts` handles public web research through Tavily.
- `observability.ts` emits traces to Langfuse or Braintrust.

Server credentials stay tied to their configured remote destinations. If a request can select a different host, it must provide its own credential. Preserve HTTPS validation for caller-supplied database and service endpoints. Never pass a server secret to a request-selected destination.

```mermaid
flowchart TD
  Settings[Settings panel]
  Session[Session credential and endpoint]
  Saved[Saved credential and endpoint<br/>encrypted in Postgres]
  Env[Server environment]
  Resolve[Provider resolver]
  Match{Credential and destination<br/>come from same source?}
  Outbound[Outbound request]
  Reject[Configuration error]

  Settings --> Session --> Resolve
  Settings -->|opt-in| Saved --> Resolve
  Env --> Resolve
  Resolve --> Match
  Match -->|yes| Outbound
  Match -->|no| Reject
```

`provider-config.ts` reports which integrations are configured and provides safe model metadata to the UI. It does not return secret values. Session keys are sent in request headers or payloads for the specific operation and are held by the client settings store for the current browser session. Server environment values are the fallback only for the server-configured destination.

Users can opt in to saving keys. `connections.ts` defines what can be saved and which settings fix a key's destination. The browser then sends only connection names in `x-saved-keys`, and `withSavedKeys` in `saved-keys.ts` decrypts them and replaces everything the request said about those connections. A saved key therefore cannot be pointed at another endpoint. Wrap any new route that reads user credentials in `withSavedKeys`.

### API route map

| Route | Responsibility | Main service or state |
| --- | --- | --- |
| `/api/advisor/chat` | Stream an advisor response and expose agent tools | `advisor-memory`, `enterprise-context-graph`, provider adapters |
| `/api/advisor/recommend` | Generate and validate a tailored use-case portfolio | recommendation state and provider SDKs |
| `/api/advisor/organization-context` | Normalize intake context and optionally research an organization | `organization-research`, TypeSafe |
| `/api/advisor/intake-normalize` | Normalize user-provided intake | TypeSafe advisor service |
| `/api/advisor/architecture-fit` | Evaluate architecture choices | architecture gap service |
| `/api/advisor/reference-architecture` | Generate architecture guidance | TypeSafe advisor service |
| `/api/advisor/agent-search` | Search agent platform references | TypeSafe opportunities service |
| `/api/advisor/memory` | Check Mem0 configuration, retrieve or save memory | `advisor-memory` |
| `/api/advisor/graphify-repositories` | List Graphify repositories for the selected integration | `enterprise-context-graph` |
| `/api/advisor/provider-config` | Return safe provider readiness metadata | `provider-config` |
| `/api/advisor/saved-keys` | Save or remove the user's encrypted keys; never returns one | `saved-keys` |
| `/api/advisor/integration-status` | Return non-secret integration status | provider and graph configuration |
| `/api/workspaces` | List the account's saved advisor workspaces | `workspace-snapshots` |
| `/api/workspaces/[workspaceId]` | Load and save advisor or factory snapshots, and delete an advisor workspace with its chat, history and memory | `workspace-snapshots` and `account-data` |
| `/api/workspaces/[workspaceId]/chat` | Load and save chat histories | `conversation-history` and `workspace-snapshots` |
| `/api/software-ai-factory/*` | Run factory charter, memory, and POD operations | dark factory services |

## Adding an API route

Use a route handler under the closest existing feature path. Keep request and response types explicit. Validate shape and size before calling a provider. Use the Auth0 session for account identity and derive resource scope on the server. For provider calls, resolve endpoint and credential as one configuration. Return an actionable, non-sensitive error status without including provider credentials, raw request headers, or secrets.

For an example of the JSON contract used for recommendation output, see [`contracts/workflow-advisor-recommendation.schema.json`](contracts/workflow-advisor-recommendation.schema.json).

## Checks

```bash
yarn lint
yarn test:journey
yarn test:adrs
yarn build
```

The test files use Node's built-in test runner. Add or extend focused tests for domain logic and security-sensitive endpoint selection. `yarn build` uses Next.js defaults and may require the host to allow Turbopack worker processes. The CI runner executes the default build on GitHub-hosted Ubuntu.
