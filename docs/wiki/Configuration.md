# Configuration

`.env.example` lists the standard environment variables intended for local setup. Copy it to `.env` and set only the integrations you use. Never commit secrets. The Model Settings panel can also hold supported provider credentials for the current browser session or, when `API_KEY_ENCRYPTION_KEY` is set, encrypted in the user's account.

## Authentication

- `APP_BASE_URL`: Application URL, normally `http://localhost:3000` locally
- `AUTH0_DOMAIN`: Auth0 tenant domain
- `AUTH0_CLIENT_ID`: Auth0 Regular Web Application client ID
- `AUTH0_CLIENT_SECRET`: Auth0 client secret
- `AUTH0_SECRET`: Long random secret used to encrypt the session cookie

Set Auth0 callback, logout, and web-origin URLs to match the application URL. The SDK provides `/auth/login`, `/auth/logout`, and `/auth/callback`; `src/proxy.ts` protects application and API routes.

## AI model providers

Set `AI_PROVIDER` to `openai`, `gemini`, `azure-openai`, `bedrock`, `groq`, or `openrouter`.

- **OpenAI:** `OPENAI_API_KEY`. Optional: `OPENAI_MODEL_ID`
- **Gemini:** `GOOGLE_GENERATIVE_AI_API_KEY`. Optional: `GEMINI_MODEL_ID`
- **Azure OpenAI:** `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT`. Optional: `AZURE_OPENAI_API_VERSION`
- **Amazon Bedrock:** `AWS_REGION` or `AWS_DEFAULT_REGION`, a model ID, and AWS credentials or a Bedrock bearer token. Optional: `BEDROCK_MODEL_ID`
- **Groq:** `GROQ_API_KEY`. Optional: `GROQ_MODEL_ID` (default `openai/gpt-oss-120b`)
- **OpenRouter:** `OPENROUTER_API_KEY`. Optional: `OPENROUTER_MODEL_ID` (default `openai/gpt-4.1-mini`)

A server key for Groq or OpenRouter is shared by all signed-in users: the app labels it experimental, free and limited, encourages users to add their own key, and fixes the model. With `AI_PROVIDER` blank, one of them is used when no OpenAI, Azure OpenAI or Gemini key is set. The app does not meter usage, so set spend or rate limits in the provider's console.

When `AI_PROVIDER` is blank, provider resolution selects a configured provider; OpenAI is the fallback when available. Provider settings and readiness logic live in `src/services/provider-config.ts` and `src/services/chat-provider.ts`.

## Decision models

Decision models power ranking and contextual guidance. Choose one with `DECISION_PROVIDER` or in Settings.

- `jev`: `TYPESAFE_API_KEY`
- `microsoft-decision-1`: `MICROSOFT_DECISION_API_KEY`, `MICROSOFT_DECISION_ENDPOINT`, `MICROSOFT_DECISION_DEPLOYMENT`
- `openrouter` (default model `perplexity/pplx-decider-v1.3:free`): `OPENROUTER_API_KEY`
- `openai` (`gpt-6-luna`): `OPENAI_API_KEY`
- `perplexity`: `PERPLEXITY_API_KEY`
- `cloudflare` (Clef): `CLOUDFLARE_AI_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- `vercel` (`liquid/d1`): `AI_GATEWAY_API_KEY`

OpenRouter's `:free` endpoints have daily request caps and are not meant for heavy production traffic.

## Saved user API keys

Keys that users enter in Settings stay in their browser session and are cleared on reload. To let users also save keys to their account, set `DATABASE_URL` and `API_KEY_ENCRYPTION_KEY` (generate with `openssl rand -base64 32`), then run `yarn db:migrate`.

Users opt in from Settings after reading a security notice. Keys are encrypted with AES-256-GCM, under a key derived for each user, and stored in `user_api_keys`. They are never returned to the browser: the server fills them in when a request needs them, with the provider and endpoint they were saved for. Neon connection URLs are never saved. Users can remove saved keys in Settings, and deleting account data removes them too.

Keep `API_KEY_ENCRYPTION_KEY` in your host's secret store, not beside the database backups: whoever holds both can read every saved key. If it is lost, users must enter their keys again. To rotate it, put the new key first and keep the old one after a comma; a saved key moves to the new one the next time its user saves Settings.

## Data and optional services

- `DATABASE_URL`: Neon/PostgreSQL workspace snapshots and conversation persistence
- `API_KEY_ENCRYPTION_KEY`: Optional, with `DATABASE_URL`: lets users save their own API keys, encrypted, to their account. Base64 of 32 random bytes
- `MEM0_API_KEY`, `MEM0_BASE_URL`, `MEM0_PROJECT_ID`: Optional assistant memory
- `TAVILY_API_KEY`: Optional organization research
- `NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS`: Set to `true` to expose technical integration details in the application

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

- `DATABASE_URL`, `DATABASE_URL_UNPOOLED`: Neon Marketplace integration. Do not use a custom prefix.
- `MEM0_API_KEY` and related `MEM0_*`: Mem0 Marketplace integration. Do not overwrite `MEM0_PROJECT_ID` with the `.env.example` placeholder.
- `APP_BASE_URL`, `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_SECRET`: Add by hand. Every page requires sign-in.
- `AI_PROVIDER` and that provider's credentials: Add by hand.

In the Auth0 application, register `<APP_BASE_URL>/auth/callback` as an allowed callback URL and `<APP_BASE_URL>` as an allowed logout URL.
