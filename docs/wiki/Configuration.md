# Configuration

`.env.example` lists the standard environment variables intended for local setup. Copy it to `.env` and set only the integrations you use. Never commit secrets. The Model Settings panel can also hold supported provider credentials for the current browser session or, when `API_KEY_ENCRYPTION_KEY` is set, encrypted in the user's account.

## Authentication

| Variable | Purpose |
| --- | --- |
| `APP_BASE_URL` | Application URL, normally `http://localhost:3000` locally |
| `AUTH0_DOMAIN` | Auth0 tenant domain |
| `AUTH0_CLIENT_ID` | Auth0 Regular Web Application client ID |
| `AUTH0_CLIENT_SECRET` | Auth0 client secret |
| `AUTH0_SECRET` | Long random secret used to encrypt the session cookie |

Set Auth0 callback, logout, and web-origin URLs to match the application URL. The SDK provides `/auth/login`, `/auth/logout`, and `/auth/callback`; `src/proxy.ts` protects application and API routes.

## AI model providers

Set `AI_PROVIDER` to `openai`, `gemini`, `azure-openai`, or `bedrock`.

| Provider | Required configuration | Optional model setting |
| --- | --- | --- |
| OpenAI | `OPENAI_API_KEY` | `OPENAI_MODEL_ID` |
| Gemini | `GOOGLE_GENERATIVE_AI_API_KEY` | `GEMINI_MODEL_ID` |
| Azure OpenAI | `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT` | `AZURE_OPENAI_API_VERSION` |
| Amazon Bedrock | `AWS_REGION` or `AWS_DEFAULT_REGION`, a model ID, and AWS credentials or a Bedrock bearer token | `BEDROCK_MODEL_ID` |

When `AI_PROVIDER` is blank, provider resolution selects a configured provider; OpenAI is the fallback when available. Provider settings and readiness logic live in `src/services/provider-config.ts` and `src/services/chat-provider.ts`.

## Data and optional services

| Variables | Capability |
| --- | --- |
| `DATABASE_URL` | Neon/PostgreSQL workspace snapshots and conversation persistence |
| `API_KEY_ENCRYPTION_KEY` | Optional, with `DATABASE_URL`: lets users save their own API keys, encrypted, to their account. Base64 of 32 random bytes |
| `MEM0_API_KEY`, `MEM0_BASE_URL`, `MEM0_PROJECT_ID` | Optional assistant memory |
| `TAVILY_API_KEY` | Optional organization research |
| `TYPESAFE_API_KEY` | Optional TypeSafe/Jev guidance |
| `MICROSOFT_DECISION_API_KEY`, `MICROSOFT_DECISION_ENDPOINT`, `MICROSOFT_DECISION_DEPLOYMENT` | Optional Microsoft Decision-1 integration |
| `NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS` | Set to `true` to expose technical integration details in the application |

## Enterprise context graph

Graph connections are optional and are not all listed in `.env.example`. Configure one provider in the deployment environment:

- **Graphify MCP:** `ECG_PROVIDER=graphify`, `ECG_MCP_TOKEN`, and `ECG_GRAPHIFY_REPOSITORY`. `ECG_MCP_URL` and `ECG_MCP_TOOL` can override the server MCP connection/tool.
- **Agentic Knowledge Base:** `GRAPHIFY_API_KEY`, a Graphify Cloud token that can read `ankurkumarz/agentic-ai-knowledge-base`. It powers VC Advisor's home page "Search Agentic Knowledge Base" option (on by default) for all signed-in users. Article text comes from up to three wiki pages read from the public GitHub repository, matched by MkDocs page title and path; Graphify graph results are added only when they name a wiki page. It is separate from the Enterprise Context Graph settings below.
- **Neo4j:** `ECG_PROVIDER=neo4j`, `NEO4J_URI`, `NEO4J_USERNAME`, and `NEO4J_PASSWORD`. `NEO4J_DATABASE` is optional and defaults to `neo4j`.
- **FalkorDB:** `ECG_PROVIDER=falkordb`, `FALKORDB_URL`, and `FALKORDB_GRAPH`.

Graph provider configuration and query behavior are implemented in `src/services/enterprise-context-graph.ts`. The integration status route returns configuration metadata, not credential values.

## Observability

Tracing is optional. Set `OBSERVABILITY_PROVIDER` to `langfuse`, `braintrust`, or `none`.

- Langfuse: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`; optional `LANGFUSE_BASE_URL`.
- Braintrust: `BRAINTRUST_API_KEY`, `BRAINTRUST_PROJECT_ID`.
- `OBSERVABILITY_CAPTURE_CONTENT=true` opts in to capturing request/response content in traces. Review data-handling requirements before enabling it.

The provider can also be configured through the in-app model settings. Observability configuration is in `src/services/observability.ts`.

## Configuration safety

Provider credentials and their destination are resolved together. Do not reuse a server secret with a browser-selected endpoint. Keep `.env` local, avoid logging credential-bearing URLs or headers, and use deployment secret storage for hosted environments.

## Vercel deployment

`vercel.json` runs `scripts/migrate.mjs` after a successful `yarn build` on **production** deploys when `DATABASE_URL` is set, so a failed build leaves the database unchanged. A failed migration fails the deployment. Preview deploys never migrate. To turn automatic migration off, set `buildCommand` to `yarn build`.

Environment variables, set in the Vercel project:

| Variables | Source |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon Marketplace integration. Do not use a custom prefix. |
| `MEM0_API_KEY` and related `MEM0_*` | Mem0 Marketplace integration. Do not overwrite `MEM0_PROJECT_ID` with the `.env.example` placeholder. |
| `APP_BASE_URL`, `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_SECRET` | Add by hand. Every page requires sign-in. |
| `AI_PROVIDER` and that provider's credentials | Add by hand. |

In the Auth0 application, register `<APP_BASE_URL>/auth/callback` as an allowed callback URL and `<APP_BASE_URL>` as an allowed logout URL.
