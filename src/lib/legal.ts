// SPDX-License-Identifier: Apache-2.0
// Bump TERMS_VERSION whenever the Terms or Privacy Policy change materially: every user is asked to accept again.
export const TERMS_VERSION = '2026-12-27';
/** Set on API responses refused for lack of acceptance, so that an open tab can ask again. */
export const TERMS_REQUIRED_HEADER = 'x-terms-required';
export const LEGAL_ENTITY = 'Vedcraft LLC';
export const PRIVACY_EMAIL = process.env.NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL?.trim() || '';

/** Third parties that can receive user data, depending on how a deployment and its user configure the app. */
export const THIRD_PARTY_PROVIDERS = [
  ['Auth0 (Okta) and Google', 'Sign-in and account identity'],
  ['Vercel', 'Application hosting and server logs'],
  ['Neon', 'Database storage of workspaces and conversations'],
  ['Mem0', 'Workspace memory'],
  ['OpenAI, Google Gemini, Microsoft Azure OpenAI, Amazon Bedrock, Groq, OpenRouter (and the model providers it routes to)', 'AI model responses'],
  ['Tavily', 'Organization research and assistant web search'],
  ['Exa, Parallel, Firecrawl', 'Assistant web search, when chosen'],
  ['TypeSafe, Microsoft, OpenAI, Perplexity, Cloudflare, Vercel and OpenRouter decision services', 'Decision assessments'],
  ['Neo4j, FalkorDB, Graphify', 'Enterprise context graph queries and assistant knowledge base search'],
  ['Langfuse, Braintrust', 'Tracing, which may include prompts and responses'],
] as const;
