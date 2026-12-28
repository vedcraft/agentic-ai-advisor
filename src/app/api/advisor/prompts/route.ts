// SPDX-License-Identifier: Apache-2.0
// /api/advisor/prompts: saves the signed-in user's prompt edits. The system defaults cannot be changed here.
import { NextRequest, NextResponse } from 'next/server';
import { auth0 } from '@/lib/auth0';
import { isDemoSession } from '@/services/demo/session';
import { PROMPT_IDS, PROMPT_SLOTS, promptProblems, type PromptChanges, type PromptId } from '@/services/prompts';
import { savedPromptsAvailable, updateSavedPrompts } from '@/services/saved-prompts';

export const runtime = 'nodejs';

/** The body maps a prompt to its new template, or to null to go back to the default. */
export async function PUT(request: NextRequest) {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!savedPromptsAvailable()) return NextResponse.json({ error: 'Saving prompts is not available on this deployment.' }, { status: 503 });
  const body = await request.json().catch(() => null) as unknown;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const changes: PromptChanges = {};
  for (const [key, template] of Object.entries(body)) {
    if (!PROMPT_IDS.includes(key as PromptId) || (template !== null && typeof template !== 'string')) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    const id = key as PromptId;
    const problem = template === null ? undefined : promptProblems(id, template)[0];
    if (problem) return NextResponse.json({ error: `${PROMPT_SLOTS[id].name}: ${problem}` }, { status: 400 });
    changes[id] = template === PROMPT_SLOTS[id].template ? null : template;
  }
  // Many people share a demo account, so one of them must not change it for the rest.
  if (await isDemoSession()) return NextResponse.json({ error: 'Saving prompts is off in demo mode.' }, { status: 403 });
  try {
    await updateSavedPrompts(session.user.sub, changes);
    return NextResponse.json({ saved: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Could not save prompts.', error instanceof Error ? error.message : '');
    return NextResponse.json({ error: 'Your prompts could not be saved. Nothing was changed.' }, { status: 503 });
  }
}
