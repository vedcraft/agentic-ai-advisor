// SPDX-License-Identifier: Apache-2.0
// /api/advisor/provider-config: which providers are ready and which keys the user has saved. Returns no secrets.
import { NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { publicProviderConfig, type PublicProviderConfig } from '@/services/provider-config';
import { listSavedKeys, savedKeysAvailable } from '@/services/saved-keys';
import { listSavedPrompts, savedPromptsAvailable } from '@/services/saved-prompts';
import { isDemoSession } from '@/services/demo/session';
import { DEMO_MODEL } from '@/services/demo/mock';

export const runtime = 'nodejs';

/** `keys` is left out when saved keys exist in principle but could not be read. */
async function savedKeys(): Promise<PublicProviderConfig['savedKeys']> {
  if (!savedKeysAvailable()) return { available: false, keys: { saved: [], unreadable: [] } };
  try {
    const subject = (await auth0.getSession())?.user.sub;
    return { available: true, keys: subject ? await listSavedKeys(subject) : undefined };
  } catch (error) {
    console.error('Could not list saved keys.', error instanceof Error ? error.message : '');
    return { available: true };
  }
}

/** Read when the app opens, which also fills the cache that model requests use. */
async function savedPrompts(): Promise<PublicProviderConfig['prompts']> {
  if (!savedPromptsAvailable()) return { available: false, edited: {} };
  try {
    const subject = (await auth0.getSession())?.user.sub;
    return { available: true, edited: subject ? await listSavedPrompts(subject) : undefined };
  } catch (error) {
    console.error('Could not load saved prompts.', error instanceof Error ? error.message : '');
    return { available: true };
  }
}

export async function GET() {
  if (await isDemoSession()) {
    const demo: PublicProviderConfig = { configured: true, provider: 'openai', modelId: DEMO_MODEL, serverProviders: { openai: { modelId: DEMO_MODEL } }, decisionServerKeys: ['jev'], decisionDefault: 'jev', integrations: { tavily: true, exa: false, parallel: false, firecrawl: false, typesafe: true, mem0: true, neon: true, decision: true, neo4j: false, falkordb: false, graphify: false }, savedKeys: await savedKeys(), prompts: { available: false, edited: {} }, observability: { provider: 'none', langfuse: false, braintrust: false, captureContent: false } };
    return NextResponse.json(demo, { headers: { 'Cache-Control': 'no-store' } });
  }
  const [keys, prompts] = await Promise.all([savedKeys(), savedPrompts()]);
  return NextResponse.json({ ...publicProviderConfig(process.env), savedKeys: keys, prompts }, { headers: { 'Cache-Control': 'no-store' } });
}
