# Configuration

`.env.example` lists the standard environment variables intended for local setup. Copy it to `.env` and set only the integrations you use. Never commit secrets. The Model Settings panel can also hold supported provider credentials for the current browser session or, when `API_KEY_ENCRYPTION_KEY` is set, encrypted in the user's account.

## Authentication

```dotenv
APP_BASE_URL=http://localhost:3000   # application URL
AUTH0_DOMAIN=                        # Auth0 tenant domain
AUTH0_CLIENT_ID=                     # Regular Web Application client ID
AUTH0_CLIENT_SECRET=                 # client secret
AUTH0_SECRET=                        # long random value that encrypts the session cookie
```

`AUTH0_DOMAIN` can also be the full issuer URL of another OpenID Connect provider. It must use HTTPS unless it is on `localhost`.

Set Auth0 callback, logout, and web-origin URLs to match the application URL. The SDK provides `/auth/login`, `/auth/logout`, and `/auth/callback`; `src/proxy.ts` protects application and API routes.

## Google Analytics (optional)

```dotenv
GA_MEASUREMENT_ID=            # GA4 measurement ID, G-XXXXXXXXXX
```

Analytics is off while this is blank, and the code ships with no ID, so your deployment never reports to anyone else's property. When set, each browser is asked to allow or decline, nothing is requested from Google before it is allowed, and the Privacy Policy gains a matching disclosure with a button to change the choice. The value is read at runtime, so no rebuild is needed; on Vercel, redeploy for a new variable to take effect. After turning it on for an existing deployment, bump `TERMS_VERSION` in `src/lib/legal.ts` if your users should accept the updated policy again.

Workspace tabs and guided journey steps share one address, so each is also reported as a page view under `/workspace/tab/<id>`, `/workspace/journey/step-<1-6>` or `/workspace/inputs`. In GA4, open Reports → Engagement → Pages and screens and search for `/workspace/`.

## AI model providers

Set `AI_PROVIDER` to `openai`, `gemini`, `azure-openai`, `bedrock`, `groq`, or `openrouter`.

```dotenv
# OpenAI
OPENAI_API_KEY=
OPENAI_MODEL_ID=              # optional
OPENAI_COMPATIBLE_BASE_URL=   # optional, another OpenAI-compatible server

# Gemini
GOOGLE_GENERATIVE_AI_API_KEY=
GEMINI_MODEL_ID=              # optional

# Azure OpenAI
AZURE_OPENAI_API_KEY=
AZURE_OPENAI_ENDPOINT=
AZURE_OPENAI_DEPLOYMENT=
AZURE_OPENAI_API_VERSION=     # optional

# Amazon Bedrock (AWS credentials or a bearer token)
AWS_REGION=                   # or AWS_DEFAULT_REGION
BEDROCK_MODEL_ID=             # a model ID is required
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_BEARER_TOKEN_BEDROCK=

# Groq
GROQ_API_KEY=
GROQ_MODEL_ID=                # optional, default openai/gpt-oss-120b

# OpenRouter
OPENROUTER_API_KEY=
OPENROUTER_MODEL_ID=          # optional, default openai/gpt-4.1-mini
```

`OPENAI_COMPATIBLE_BASE_URL` sends requests made with the server's key to a server such as Ollama (`http://localhost:11434/v1`, or see [[Docker]] when the app runs in a container; set `OPENAI_API_KEY` to any value if it needs none). A key that a user enters still goes to OpenAI, with `gpt-4.1-mini` unless the user picks another model. The server's key is then not used for OpenAI decision models.

A server key for Groq or OpenRouter is shared by all signed-in users: the app labels it experimental, free and limited, encourages users to add their own key, and fixes the model. With `AI_PROVIDER` blank, one of them is used when no OpenAI, Azure OpenAI or Gemini key is set. The app does not meter usage, so set spend or rate limits in the provider's console.

When `AI_PROVIDER` is blank, provider resolution selects a configured provider; OpenAI is the fallback when available. Provider settings and readiness logic live in `src/services/provider-config.ts` and `src/services/chat-provider.ts`.

## Decision models

Decision models power ranking and contextual guidance. Choose one with `DECISION_PROVIDER` or in Settings.

```dotenv
# DECISION_PROVIDER=jev
TYPESAFE_API_KEY=

# DECISION_PROVIDER=microsoft-decision-1
MICROSOFT_DECISION_API_KEY=
MICROSOFT_DECISION_ENDPOINT=
MICROSOFT_DECISION_DEPLOYMENT=

# DECISION_PROVIDER=openrouter (default model perplexity/pplx-decider-v1.3:free)
OPENROUTER_API_KEY=

# DECISION_PROVIDER=openai (gpt-6-luna)
OPENAI_API_KEY=

# DECISION_PROVIDER=perplexity
PERPLEXITY_API_KEY=

# DECISION_PROVIDER=cloudflare (Clef)
CLOUDFLARE_AI_API_TOKEN=
CLOUDFLARE_ACCOUNT_ID=

# DECISION_PROVIDER=vercel (liquid/d1)
AI_GATEWAY_API_KEY=
```

OpenRouter's `:free` endpoints have daily request caps and are not meant for heavy production traffic.

## Saved user API keys

Keys that users enter in Settings stay in their browser session and are cleared on reload. To let users also save keys to their account, set `DATABASE_URL` and `API_KEY_ENCRYPTION_KEY` (generate with `openssl rand -base64 32`), then run `yarn db:migrate`.

Users opt in from Settings after reading a security notice. Keys are encrypted with AES-256-GCM, under a key derived for each user, and stored in `user_api_keys`. They are never returned to the browser: the server fills them in when a request needs them, with the provider and endpoint they were saved for. Neon connection URLs are never saved. Users can remove saved keys in Settings, and deleting account data removes them too.

Keep `API_KEY_ENCRYPTION_KEY` in your host's secret store, not beside the database backups: whoever holds both can read every saved key. If it is lost, users must enter their keys again. To rotate it, put the new key first and keep the old one after a comma; a saved key moves to the new one the next time its user saves Settings.

## Data and optional services

```dotenv
# Neon or any PostgreSQL: workspace snapshots and conversation persistence
DATABASE_URL=

# Lets users save their own API keys, encrypted (needs DATABASE_URL); base64 of 32 random bytes
API_KEY_ENCRYPTION_KEY=

# Assistant memory
MEM0_API_KEY=
MEM0_BASE_URL=
MEM0_PROJECT_ID=

# Organization research
TAVILY_API_KEY=

# Set to true to show technical integration details
NEXT_PUBLIC_ENABLE_TECHNICAL_DETAILS=
```

For a PostgreSQL server other than Neon, the end of `DATABASE_URL` decides how the connection is protected:

| Server | Add to the URL |
| --- | --- |
| Remote, certificate from a public authority | `?sslmode=verify-full` |
| Remote, certificate from a private authority (such as Amazon RDS) | `?sslmode=verify-full&sslrootcert=/path/to/ca.pem` |
| Remote, encrypted without checking the certificate | `?uselibpqcompat=true&sslmode=require` |
| Same computer or private container network | nothing |

Without `sslmode` the connection is **not encrypted**. `sslmode=require` alone also checks the certificate, unlike in `psql`, so it fails with a private authority.

## Enterprise context graph

Graph connections are optional and are not all listed in `.env.example`. Configure one provider in the deployment environment:

- **Graphify MCP:** `ECG_PROVIDER=graphify`, `ECG_MCP_TOKEN`, and `ECG_GRAPHIFY_REPOSITORY`. `ECG_MCP_URL` and `ECG_MCP_TOOL` can override the server MCP connection/tool.
- **Agentic Knowledge Base:** `GRAPHIFY_API_KEY`, a Graphify Cloud token that can read `ankurkumarz/agentic-ai-knowledge-base`. It powers VC Advisor's home page "Search Agentic Knowledge Base" option (on by default) for all signed-in users. Article text comes from up to three wiki pages read from the public GitHub repository, matched by MkDocs page title and path; Graphify graph results are added only when they name a wiki page. It is separate from the Enterprise Context Graph settings below.
  To search a downloaded copy instead, with no key or network access, set `KNOWLEDGE_BASE_INDEX` to the path of the wiki's [`search_index.json`](https://agentic-ai.readthedocs.io/en/latest/search/search_index.json). `compose.local.yaml` does this.
- **Neo4j:** `ECG_PROVIDER=neo4j`, `NEO4J_URI`, `NEO4J_USERNAME`, and `NEO4J_PASSWORD`. `NEO4J_DATABASE` is optional and defaults to `neo4j`.
- **FalkorDB:** `ECG_PROVIDER=falkordb`, `FALKORDB_URL`, and `FALKORDB_GRAPH`.
- **Links to a published wiki:** for a Neo4j or FalkorDB graph that Graphify built from a MkDocs site, set `ECG_DOCS_URL` to the site's address. Results then link to the public page instead of naming a file.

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

```dotenv
# Neon Marketplace integration (do not use a custom prefix)
DATABASE_URL=
DATABASE_URL_UNPOOLED=

# Mem0 Marketplace integration, plus related MEM0_* variables
# (do not overwrite MEM0_PROJECT_ID with the .env.example placeholder)
MEM0_API_KEY=

# Add by hand (every page requires sign-in)
APP_BASE_URL=
AUTH0_DOMAIN=
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
AUTH0_SECRET=

# Add by hand, with that provider's credentials
AI_PROVIDER=
```

In the Auth0 application, register `<APP_BASE_URL>/auth/callback` as an allowed callback URL and `<APP_BASE_URL>` as an allowed logout URL.
