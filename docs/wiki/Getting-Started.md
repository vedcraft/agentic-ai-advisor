# Getting Started

To run the app without installing Node.js or creating any account, see [[Docker]].

## Prerequisites

- Node.js 24.x.
- Yarn Classic (the CI workflow uses Yarn 1.22.22).
- An Auth0 Regular Web Application for local sign-in.
- A Neon or other PostgreSQL database only if you plan to run database migrations.

## Install and configure

```bash
git clone https://github.com/vedcraft/agentic-ai-advisor.git
cd agentic-ai-advisor
cp .env.example .env
yarn install --frozen-lockfile
```

Edit `.env` and configure Auth0:

```dotenv
APP_BASE_URL=http://localhost:3000
AUTH0_DOMAIN=your-tenant.us.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret
AUTH0_SECRET=use-a-long-random-secret
```

In the Auth0 application settings, allow these local URLs:

- Callback: `http://localhost:3000/auth/callback`
- Logout: `http://localhost:3000`
- Web origin: `http://localhost:3000`

Keep real credentials in the untracked `.env` file. Never add them to source control.

## Run the app

```bash
yarn dev
```

Open <http://localhost:3000> and sign in. The root route enters the authenticated experience.

## Enable AI features (optional)

Choose a provider and configure its server-side credential. For example:

```dotenv
AI_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL_ID=gpt-4.1-mini
```

The supported portfolio/chat providers are OpenAI, Gemini, Azure OpenAI, Amazon Bedrock, Groq, and OpenRouter. See [[Configuration]] for the corresponding environment variables and optional integrations. Without a model provider, deterministic calculations and built-in reference content remain available, while provider-backed features cannot generate responses.

Credentials may also be supplied through the in-app model settings for the current browser session. Session-only credentials are sent to first-party routes for the operation that needs them; do not treat them as persistent deployment configuration. If the deployment allows it, users can instead save keys, encrypted, to their account.

## Add database-backed persistence (optional)

Without `DATABASE_URL`, advisor and factory drafts use account-scoped browser storage. To enable remote workspace and conversation persistence, configure a Neon or other PostgreSQL URL, then run:

```bash
yarn db:migrate
```

The migration script reads `.env`, requires `DATABASE_URL`, applies unapplied numbered files from `migrations/`, and records them in `schema_migrations`. Runtime requests do not create or alter schema. Use a new migration file for future schema changes; do not edit migrations that may already have been applied.

## Production build

```bash
yarn build
yarn start
```

The CI workflow runs lint, journey tests, ADR tests, and a production build with Node.js 24.
